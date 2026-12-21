"""Walks the whole built app and reports how many checks pass.

What it checks, on every route in scripts/routes.py:

- the page loads, with no page error and no console error;
- it has one main heading and a title;
- it does not scroll sideways at 1440 px or at 390 px;
- every button, link and field has an accessible name.

Then it plays two full ten-question missions in the built app: no prompt may
appear twice inside a turn, and the second turn may not reuse the first turn.
That is the failure a parent report showed, so it is checked through the UI and
not only in the bank.

The score is the share of these checks that pass. It says nothing about a real
iPhone, paper out of a printer or a screen-reader listening pass; those are
named as not covered at the end.

    python scripts/audit-app.py
"""

from __future__ import annotations

import os
import re
import sys

from built_copy import serve_built_copy, DIST
from playwright.sync_api import sync_playwright
from routes import ROUTES

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SEED = """(() => {
  if (localStorage.getItem('aethera-academy/v5')) return
  localStorage.setItem('aethera-academy/v5', JSON.stringify({
    version: 5,
    pin: '2026',
    activeId: 'l1',
    learners: [{
      id: 'l1',
      profile: { explorer: 'Maya', ageBand: 'K-2', stateCode: 'US', createdAt: 1 },
      xp: 240, streak: 2, longestStreak: 2, lastDay: '', sessions: 2,
      sessionLog: [], answers: [], review: [], voice: { autoRead: false },
    }],
    voice: { autoRead: false },
  }))
})()"""

if not os.path.exists(os.path.join(DIST, "index.html")):
    sys.exit("no dist/client/index.html — run `bun run build` first")

passed = 0
failed = 0
failures: list[str] = []


def check(ok: bool, label: str) -> None:
    global passed, failed
    if ok:
        passed += 1
        return
    failed += 1
    failures.append(label)
    if len(failures) <= 25:
        print(f"FAIL {label}")


def norm(text: str) -> str:
    return " ".join(text.lower().split())


base, server = serve_built_copy()

with sync_playwright() as p:
    try:
        browser = p.chromium.launch(channel="msedge", headless=True)
    except Exception as error:  # Edge may not be installed
        print(f"note: Edge unavailable ({error}); checking bundled Chromium instead")
        browser = p.chromium.launch(headless=True)

    context = browser.new_context(viewport={"width": 1440, "height": 900})
    context.add_init_script(SEED)
    page = context.new_page()
    errors: list[str] = []
    page.on("pageerror", lambda error: errors.append(f"pageerror: {error}"))
    page.on("console", lambda m: errors.append(f"console: {m.text}") if m.type == "error" and "Failed to load resource" not in m.text else None)

    for route in ROUTES:
        errors.clear()
        page.set_viewport_size({"width": 1440, "height": 900})
        page.goto(f"{base}{route}", wait_until="load")
        # Lazy routes and the full library can finish after a fixed 350 ms,
        # especially during concurrent QA. Wait for actual route content;
        # still require exactly one heading and all the same checks below.
        page.wait_for_selector("main h1", state="visible", timeout=15000)
        check(not errors, f"{route}: page error — {errors[0] if errors else ''}")
        headings = page.evaluate("() => document.querySelectorAll('h1').length")
        check(headings == 1, f"{route}: {headings} h1 headings, want 1")
        title = page.evaluate("() => document.title")
        check(bool(title and title.strip()), f"{route}: empty page title")
        overflow = page.evaluate("() => document.documentElement.scrollWidth > window.innerWidth + 1")
        check(not overflow, f"{route}: scrolls sideways at 1440 px")
        unnamed = page.evaluate(
            """() => {
                const name = (el) =>
                    (el.getAttribute('aria-label') || el.getAttribute('title') ||
                     (el.labels && [...el.labels].map((l) => l.innerText).join(' ')) ||
                     el.innerText || el.value || '').trim()
                return [...document.querySelectorAll('button, a[href], input, select, textarea')]
                    .filter((el) => !el.hasAttribute('disabled') && !name(el))
                    .slice(0, 3)
                    .map((el) => el.outerHTML.slice(0, 90))
            }"""
        )
        check(not unnamed, f"{route}: control with no name — {unnamed[0] if unnamed else ''}")

        page.set_viewport_size({"width": 390, "height": 844})
        page.wait_for_timeout(150)
        narrow = page.evaluate("() => document.documentElement.scrollWidth > window.innerWidth + 1")
        check(not narrow, f"{route}: scrolls sideways at 390 px")

    # Two turns through the real UI: the mission, its reasons, and the button
    # that starts another. The pair must not share a prompt.
    page.set_viewport_size({"width": 1440, "height": 900})
    page.goto(f"{base}/quest/math", wait_until="load")
    page.wait_for_function("() => document.body.innerText.includes('Question 1 of 10')", timeout=30000)

    def play_turn() -> list[str]:
        prompts: list[str] = []
        for index in range(10):
            prompts.append(norm(page.locator("h1").first.inner_text()))
            page.evaluate("document.activeElement && document.activeElement.blur()")
            page.keyboard.press("1")
            page.wait_for_function("() => /Correct|Not quite/.test(document.body.innerText)", timeout=20000)
            page.evaluate("document.activeElement && document.activeElement.blur()")
            page.keyboard.press("Enter")
            if index < 9:
                page.wait_for_function(
                    f"() => document.body.innerText.includes('Question {index + 2} of 10')", timeout=20000
                )
        return prompts

    # Six turns is 60 cards out of 257 in this band. Random dealing would
    # repeat one almost at once; a real rotation cannot repeat any.
    seen: dict[str, int] = {}
    for turn in range(1, 7):
        label = ["first", "second", "third", "fourth", "fifth", "sixth"][turn - 1]
        deck = play_turn()
        check(len(deck) == 10, f"{label} turn: {len(deck)} questions")
        check(
            len(set(deck)) == 10,
            f"{label} turn: repeated prompt — {next((p for p in deck if deck.count(p) > 1), '')}",
        )
        repeated = sorted({prompt for prompt in deck if prompt in seen})
        reused = f"{label} turn reused an earlier turn: {repeated[:2]}" if repeated else "no reuse"
        check(not repeated, reused)
        for prompt in deck:
            seen.setdefault(prompt, turn)
        # The tenth answer ends the turn on its results screen, without a reload.
        check(
            "quest complete" in page.inner_text("body").lower(),
            f"the {label} turn did not reach its results screen",
        )
        if turn < 6:
            page.get_by_role("button", name=re.compile(r"^Another math quest$")).first.click()
            page.wait_for_function("() => document.body.innerText.includes('Question 1 of 10')", timeout=30000)

    browser.close()

server.shutdown()

total = passed + failed
share = 100 * passed / total if total else 0
print()
print(f"audit: {passed} of {total} checks passed ({share:.1f}%) across {len(ROUTES)} routes and 6 live turns")
if failed:
    print(f"failed: {failed}")
    sys.exit(1)
print("not covered here: a real iPhone or Android phone, paper out of a printer, a screen-reader listening pass")
