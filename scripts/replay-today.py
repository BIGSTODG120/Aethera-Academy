"""Checks Today's Three on Home, in a real browser.

The claim: Home shows the day's small board, a task opens the route it names,
a finished mission ticks its row, the tick survives a reload, and a second
learner on the same device gets their own board. This script makes that
checkable again, against the built copy or against what Pages serves.

A fresh learner has no review queue, so the board has two rows: a mission in
Math (the first lab the band opens) and one right answer in Reading (the first
lab never opened). The mission is played to its results screen, because a
mission counts when it is finished, not when it is started.

A third learner opened every lab this week, so there is no lab a week away:
their board must still hold two rows, name Music (the lab with the fewest
answers this week) and say that is why, not that it was never opened.

Requires Python 3 with Playwright:
    python -m pip install playwright
    python -m playwright install chromium
Edge is used when installed (channel "msedge"), otherwise bundled Chromium.

With no BASE_URL it serves the built copy in dist/client itself, on a free
loopback port, under the asset prefix that copy was built with. Run
`bun run build` first.

Options (environment variables):
    BASE_URL  app root to play instead of the local dist/client copy.

Run with: bun run replay:today
    BASE_URL=https://bigstodg120.github.io/Aethera-Academy bun run replay:today

Exits 1 if the board is missing, a row does not tick, the tick is lost on a
reload, the second learner inherits the first learner's work, the page scrolls
sideways at 360 px, or the run logs any page or console error.
"""

from __future__ import annotations

import json
import os

from playwright.sync_api import sync_playwright

from academy_vault import SEED_THREE
from built_copy import serve_built_copy

BOARD = 'section[aria-labelledby="today-three"]'
# The vault is written once, on the first load only: an init script that always
# writes would wipe the day's progress on the reload this check depends on.
SEED_ONCE = "if (!localStorage.getItem('aethera-academy/v5')) { " + SEED_THREE + " }"

failures: list[str] = []
errors: list[str] = []


def on_home(page) -> None:
    page.wait_for_selector('a[href$="/quest/math"]', timeout=20000)
    page.wait_for_selector(BOARD, timeout=15000)


def board_text(page) -> str:
    return " ".join(page.inner_text(BOARD).split()).lower()


def mission_row(page) -> str:
    return " ".join(page.locator(f'{BOARD} a[href$="/quest/math"]').first.inner_text().split()).lower()


def play_mission(page, lab: str = "math") -> None:
    """One ten-question round from the board's mission row, to its results."""
    page.locator(f'{BOARD} a[href$="/quest/{lab}"]').first.click()
    page.wait_for_function("() => document.body.innerText.includes('Question 1 of 10')", timeout=25000)
    page.evaluate("document.activeElement && document.activeElement.blur()")
    for i in range(10):
        page.keyboard.press("1")
        page.wait_for_function("() => /correct|not quite/i.test(document.body.innerText)", timeout=10000)
        page.evaluate("document.activeElement && document.activeElement.blur()")
        page.keyboard.press("Enter")
        if i < 9:
            page.wait_for_function(
                f"() => document.body.innerText.includes('Question {i + 2} of 10')",
                timeout=10000,
            )
            page.evaluate("document.activeElement && document.activeElement.blur()")
    page.wait_for_function("() => document.body.innerText.toLowerCase().includes('quest complete')", timeout=15000)
    page.locator('a:has-text("Back to academy")').first.click()
    on_home(page)


def check(page) -> dict[str, object]:
    page.goto(f"{BASE}/", wait_until="load")
    on_home(page)

    text = board_text(page)
    if "today's three" not in text:
        failures.append("Home has no Today's Three heading")
    if "one mission in math" not in text:
        failures.append(f"the board did not name the Math mission: {text!r}")
    if "one right answer in reading" not in text:
        failures.append(f"the board did not name the Reading question: {text!r}")
    if "0 of 2 done" not in text:
        failures.append(f"a fresh board did not read 0 of 2 done: {text!r}")

    play_mission(page)
    if "done" not in mission_row(page):
        failures.append(f"the mission row did not tick: {mission_row(page)!r}")
    if "1 of 2 done" not in board_text(page):
        failures.append(f"the board did not count one done task: {board_text(page)!r}")

    page.reload(wait_until="load")
    on_home(page)
    if "done" not in mission_row(page):
        failures.append("the tick did not survive a reload")

    # A second learner on the same device has their own board and their own day.
    page.locator("select").first.select_option("l2")
    page.wait_for_function("() => document.querySelector('select') && document.querySelector('select').value === 'l2'")
    page.wait_for_timeout(500)
    text = board_text(page)
    if "done" in mission_row(page):
        failures.append(f"the second learner inherited the first learner's tick: {text!r}")
    if "0 of 2 done" not in text:
        failures.append(f"the second learner's board did not start at zero: {text!r}")
    if "one mission in math" not in text:
        failures.append("the second learner's board named no mission")

    page.locator("select").first.select_option("l1")
    page.wait_for_timeout(500)
    if "done" not in mission_row(page):
        failures.append("switching back lost the first learner's tick")

    # A learner who opened every lab this week keeps two rows, and the second
    # says what was counted instead of claiming a week away.
    page.locator("select").first.select_option("l3")
    page.wait_for_timeout(500)
    text = board_text(page)
    if "one right answer in music" not in text:
        failures.append(f"the quiet-lab board did not name Music: {text!r}")
    if "one of your quietest labs this week" not in text:
        failures.append(f"the quiet-lab board did not say why: {text!r}")
    if "0 of 2 done" not in text:
        failures.append(f"the quiet-lab board did not read 0 of 2 done: {text!r}")
    if "not opened this lab" in text:
        failures.append(f"the quiet-lab board claimed a lab was not opened: {text!r}")

    # 360 px: the board must fit like every other card.
    page.set_viewport_size({"width": 360, "height": 800})
    page.wait_for_timeout(250)
    overflow = page.evaluate("() => document.documentElement.scrollWidth - document.documentElement.clientWidth")
    if overflow > 0:
        failures.append(f"the page scrolls sideways at 360 px by {overflow} px")

    return {"board": board_text(page)[:120]}


server = None
BASE = os.environ.get("BASE_URL", "").rstrip("/")
if not BASE:
    BASE, server = serve_built_copy()
    print(f"serving dist/client at {BASE}")

summary: dict[str, object] = {}
with sync_playwright() as p:
    try:
        browser = p.chromium.launch(channel="msedge", headless=True)
    except Exception as error:  # Edge is the browser used for the recorded run
        print(f"note: Edge unavailable ({error}); checking bundled Chromium instead")
        browser = p.chromium.launch(headless=True)
    context = browser.new_context(viewport={"width": 1280, "height": 900})
    context.add_init_script(SEED_ONCE)
    page = context.new_page()
    page.on("pageerror", lambda e: errors.append(f"pageerror: {e}"))
    page.on("console", lambda m: errors.append(f"console: {m.text}") if m.type == "error" else None)
    try:
        summary = check(page)
    except Exception as error:  # a missing screen must fail the run, not traceback
        failures.append(f"the run stopped: {str(error).splitlines()[0][:200]}")
    finally:
        context.close()
        browser.close()

if server:
    server.shutdown()

print(json.dumps(summary, ensure_ascii=False))
print(f"base: {BASE}")
print(f"console and page errors: {errors[:8] if errors else 'none'}")

if failures or errors:
    print("FAILED:", *failures, sep="\n  ")
    raise SystemExit(1)
print("today's board drew, ticked, survived a reload and stayed per learner")
