"""Plays the game room in a real browser: the hub, one move in each game, and 360 px.

The features doc claims the hub lists three cards, that chess played e2-e4 and
Kip replied, that checkers moved a red man and Kip replied, that pool counted a
drag as a shot, that the hub and all three boards measured 0 px of horizontal
overflow at 360, and that the run logged no console or page error. This is the
script that makes those claims checkable again, against the built copy or
against what Pages actually serves.

Each game is entered from the hub (a direct navigation, so the deep-link
fallback is exercised too), played once, and must come back to the child's turn
before the next one. The boards are measured at 360 CSS pixels wide, the
narrowest phone width the layout claims to fit.

Requires Python 3 with Playwright:
    python -m pip install playwright
    python -m playwright install chromium
Edge is used when installed (channel "msedge"), otherwise bundled Chromium.

With no BASE_URL it serves the built copy in dist/client itself, on a free
loopback port, under the asset prefix that copy's index.html was built with, so
a VITE_BASE=/Aethera-Academy/ build answers at /Aethera-Academy/ the way Pages
does. Run `bun run build` first.

Options (environment variables):
    BASE_URL  app root to play instead of the local dist/client copy: the
              deployed build, or `bun run dev` on http://127.0.0.1:5173

Run with: bun run replay:games
    BASE_URL=https://bigstodg120.github.io/Aethera-Academy bun run replay:games

Exits 1 if a card, a move or a reply is missing, a board spills at 360, or the
run logs any console or page error.
"""

from __future__ import annotations

import os

from playwright.sync_api import sync_playwright

from academy_vault import SEED
from built_copy import serve_built_copy

GAMES = ("chess", "checkers", "pool")

# A direct navigation to a game is answered by 404.html, so the document itself
# carries a 404 status by design; only a missing asset is a real error. Chromium
# also logs a generic "Failed to load resource" console line for that document,
# so that one line is ignored: the response listener below names the URL of
# every load that actually failed, including any asset the console line covers.
def watch(page, errors: list[str]) -> None:
    page.on("pageerror", lambda error: errors.append(f"pageerror: {error}"))
    page.on(
        "console",
        lambda message: errors.append(f"console: {message.text}") if message.type == "error" and "Failed to load resource" not in message.text else None,
    )
    page.on(
        "response",
        lambda response: errors.append(f"{response.status} {response.url}")
        if response.status >= 400 and response.request.resource_type != "document"
        else None,
    )


def overflow(page) -> int:
    return page.evaluate("document.documentElement.scrollWidth")


def widened(page) -> None:
    page.set_viewport_size({"width": 1000, "height": 1000})


def narrow(page) -> None:
    page.set_viewport_size({"width": 360, "height": 900})


server = None
BASE = os.environ.get("BASE_URL", "").rstrip("/")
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

    # The hub: one card per game, and no spill at 360.
    narrow(page)
    page.goto(f"{BASE}/games", wait_until="load")
    page.wait_for_selector('a[href$="/games/chess"]', timeout=30000)
    for game in GAMES:
        if page.locator(f'a[href$="/games/{game}"]').count() != 1:
            problems.append(f"the hub has no single {game} card")
    steps.append("hub: three cards")
    width = overflow(page)
    steps.append(f"hub @360: scrollWidth {width}")
    if width > 360:
        problems.append(f"the hub spills at 360 ({width})")

    widened(page)
    # Chess: e2-e4 must land, and Kip must answer it.
    page.goto(f"{BASE}/games/chess", wait_until="load")
    page.wait_for_selector('[aria-label^="e2,"]', timeout=30000)
    page.locator('[aria-label^="e2,"]').click()
    page.locator('[aria-label^="e4,"]').click()
    page.wait_for_function(
        "() => /your move/i.test(document.body.innerText)",
        timeout=15000,
    )
    if page.locator('[aria-label^="e4, white pawn"]').count() != 1:
        problems.append("chess: the pawn did not land on e4")
    steps.append("chess: e2-e4 played and Kip replied")
    narrow(page)
    page.reload(wait_until="load")
    page.wait_for_selector('[aria-label^="e2,"]', timeout=30000)
    width = overflow(page)
    steps.append(f"chess @360: scrollWidth {width}")
    if width > 360:
        problems.append(f"chess spills at 360 ({width})")

    widened(page)
    # Checkers: a red man moves, and Kip answers with a move of his own.
    page.goto(f"{BASE}/games/checkers", wait_until="load")
    page.wait_for_selector('[aria-label*="red man"]', timeout=30000)
    page.locator('[aria-label*="red man"]').first.click()
    page.locator('[aria-label*="legal move"]').first.click()
    page.wait_for_function(
        "() => /your move/i.test(document.body.innerText)",
        timeout=20000,
    )
    if page.locator('[aria-label*="red man"]').count() != 12:
        problems.append("checkers: red did not keep all twelve men after one quiet move")
    steps.append("checkers: a red man moved and Kip replied")
    narrow(page)
    page.reload(wait_until="load")
    page.wait_for_selector('[aria-label*="red man"]', timeout=30000)
    width = overflow(page)
    steps.append(f"checkers @360: scrollWidth {width}")
    if width > 360:
        problems.append(f"checkers spills at 360 ({width})")

    widened(page)
    # Pool: a drag from the cue ball is a shot.
    page.goto(f"{BASE}/games/pool", wait_until="load")
    canvas = page.locator('canvas[aria-label*="Pool"]')
    canvas.wait_for(timeout=30000)
    box = canvas.bounding_box()
    if not box:
        problems.append("pool: the table has no box to drag in")
    else:
        page.mouse.move(box["x"] + box["width"] * 0.27, box["y"] + box["height"] * 0.5)
        page.mouse.down()
        page.mouse.move(box["x"] + box["width"] * 0.15, box["y"] + box["height"] * 0.62, steps=8)
        page.mouse.up()
        page.wait_for_timeout(1200)
        if not page.evaluate("() => /1 shot/i.test(document.body.innerText)"):
            problems.append("pool: the drag was not counted as a shot")
        steps.append("pool: a drag was counted as one shot")
    narrow(page)
    page.reload(wait_until="load")
    canvas.wait_for(timeout=30000)
    width = overflow(page)
    steps.append(f"pool @360: scrollWidth {width}")
    if width > 360:
        problems.append(f"pool spills at 360 ({width})")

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
print("the game room played through")
