"""Checks that every call to action is one link and one keyboard stop.

A button inside a link is invalid markup: a screen reader announces two
controls for one action and the keyboard needs two Tab presses. This walks the
pages the Play and Services tabs lead to, requires no such nesting anywhere,
then proves on Play that the primary call to action is reached by Tab as a
link, opens on Enter, and kept the height the button used to have.

With no BASE_URL it serves the built copy in dist/client itself, on a free
loopback port, under the asset prefix that copy's index.html was built with.
Run `bun run build` first.

Options (environment variables):
    BASE_URL  app root to check instead of the local dist/client copy

Run with: bun run replay:cta
    BASE_URL=https://bigstodg120.github.io/Aethera-Academy bun run replay:cta

Exits 1 on a button inside a link, a call to action that is not a link, a lost
size, a page that spills at 360, or any console or page error.
"""

from __future__ import annotations

import os
import re

from playwright.sync_api import TimeoutError as PlaywrightTimeoutError, sync_playwright

from academy_vault import SEED
from built_copy import serve_built_copy

# Every page the Play and Services tabs lead to; /welcome is public, the rest
# render for the seeded learner.
ROUTES = (
    "/",
    "/play",
    "/services",
    "/games",
    "/trace",
    "/art",
    "/music",
    "/flashcards",
    "/builder",
    "/projects",
    "/worksheet",
    "/coach",
    "/parent",
    "/plan",
    "/rewards",
    "/progress",
    "/certificate",
    "/welcome",
)


def watch(page, errors: list[str]) -> None:
    page.on("pageerror", lambda error: errors.append(f"pageerror: {error}"))
    page.on(
        "console",
        lambda message: errors.append(f"console: {message.text}")
        if message.type == "error" and "Failed to load resource" not in message.text
        else None,
    )
    page.on(
        "response",
        lambda response: errors.append(f"{response.status} {response.url}")
        if response.status >= 400 and response.request.resource_type != "document"
        else None,
    )


def check(label: str, condition: bool, detail: str = "") -> None:
    if condition:
        steps.append(label)
    else:
        problems.append(f"{label} — {detail}")


BASE = os.environ.get("BASE_URL", "").rstrip("/")
server = None
if not BASE:
    BASE, server = serve_built_copy()
    print(f"serving dist/client at {BASE}")

problems: list[str] = []
errors: list[str] = []
steps: list[str] = []

with sync_playwright() as p:
    try:
        browser = p.chromium.launch(channel="msedge", headless=True)
    except Exception as error:  # Edge may not be installed on the machine
        print(f"note: Edge unavailable ({error}); checking bundled Chromium instead")
        browser = p.chromium.launch(headless=True)
    context = browser.new_context(viewport={"width": 1000, "height": 1000})
    context.add_init_script(SEED)
    page = context.new_page()
    watch(page, errors)

    try:
        # 1. No page nests an interactive control inside another.
        for route in ROUTES:
            page.goto(f"{BASE}{route}", wait_until="load")
            # A page that never painted would pass a nesting check by being empty.
            try:
                page.wait_for_function("() => (document.querySelector('main')?.innerText.trim().length ?? 0) > 40", timeout=20000)
            except PlaywrightTimeoutError:
                problems.append(f"{route}: never rendered any content")
                continue
            nested = page.evaluate("() => document.querySelectorAll('a button, button a').length")
            check(f"{route}: no button inside a link", nested == 0, f"{nested} nested")

        # 2. The primary CTA on Play is a link, one Tab stop, and Enter opens it.
        page.goto(f"{BASE}/play", wait_until="load")
        page.wait_for_selector("text=Practice without", timeout=30000)
        check("play: Start 20 minutes is a link", page.get_by_role("link", name="Start 20 minutes").count() == 1)
        check("play: Start 20 minutes is not a button", page.get_by_role("button", name="Start 20 minutes").count() == 0)
        box = page.get_by_role("link", name="Start 20 minutes").bounding_box()
        check("play: the large CTA kept its height", box is not None and 48 <= box["height"] <= 56, f"{box and box['height']}")
        reached = False
        for _ in range(40):
            page.keyboard.press("Tab")
            focused = page.evaluate(
                "() => ({ tag: document.activeElement?.tagName ?? '', text: document.activeElement?.textContent?.trim() ?? '' })"
            )
            if "Start 20 minutes" in focused["text"]:
                reached = True
                check("play: the CTA is reached by Tab as a link", focused["tag"] == "A", f"focused {focused['tag']}")
                break
        check("play: the CTA is in the tab order", reached, "never focused within 40 tabs")
        if reached:
            page.keyboard.press("Enter")
            page.wait_for_url(re.compile(r"/session$"), timeout=15000)
            check("play: Enter opens the block", True)

        # 3. Services and Home answer to the link role only, at the old sizes.
        page.goto(f"{BASE}/services", wait_until="load")
        page.wait_for_selector("text=One academy for", timeout=30000)
        check("services: Open the academy is a link", page.get_by_role("link", name="Open the academy").count() == 1)
        check("services: Open the academy is not a button", page.get_by_role("button", name="Open the academy").count() == 0)
        box = page.get_by_role("link", name="Open the academy").bounding_box()
        check("services: the medium CTA kept its height", box is not None and 40 <= box["height"] <= 48, f"{box and box['height']}")

        page.goto(f"{BASE}/", wait_until="load")
        page.wait_for_selector("text=Welcome back", timeout=30000)
        for name in ("Grade plan", "Parent corner", "Worksheet", "Progress"):
            check(f"home: {name} is a link", page.get_by_role("link", name=name).count() >= 1)
            check(f"home: {name} is not a button", page.get_by_role("button", name=name).count() == 0)
        box = page.get_by_role("link", name=re.compile(r"Continue with")).bounding_box()
        check("home: the large CTA kept its height", box is not None and 48 <= box["height"] <= 56, f"{box and box['height']}")

        # 4. The three busiest pages still fit the narrowest claimed width.
        page.set_viewport_size({"width": 360, "height": 900})
        for route in ("/play", "/services", "/"):
            page.goto(f"{BASE}{route}", wait_until="load")
            page.wait_for_timeout(300)
            width = page.evaluate("() => document.documentElement.scrollWidth")
            steps.append(f"{route} @360: scrollWidth {width}")
            check(f"{route}: fits 360", width <= 360, f"{width}")
    except Exception as error:  # a missing screen must fail the run, not traceback
        problems.append(f"the run stopped: {str(error).splitlines()[0][:200]}")

    context.close()
    browser.close()

if server:
    server.shutdown()

for step in steps:
    print(step)
print(f"base: {BASE}")
print(f"console and page errors: {errors[:8] if errors else 'none'}")
problems.extend(errors)

if problems:
    print("FAILED:")
    for problem in problems:
        print(f"  {problem}")
    raise SystemExit(1)
print("every call to action is one link and one tab stop")
