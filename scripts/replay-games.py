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

.github/workflows/pages.yml runs this against the published build after the
review replay, gated on the checked-out source still shipping the page and its
route, so a deploy that breaks the game room turns the run red without a revert
of the feature leaving every later deploy red.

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

from playwright.sync_api import TimeoutError as PlaywrightTimeoutError, sync_playwright

from academy_vault import SEED
from built_copy import serve_built_copy

GAMES = ("chess", "checkers", "pool")
CHESS = '[aria-label^="e2,"]'
CHECKERS = '[aria-label*="red man"]'
POOL = 'canvas[aria-label*="Pool"]'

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


def narrow(page) -> None:
    page.set_viewport_size({"width": 360, "height": 900})


def wide(page) -> None:
    page.set_viewport_size({"width": 1000, "height": 1000})


def visit(page, url: str, selector: str, quiet: bool = False) -> bool:
    """Open one page and wait for its board or cards; a silent miss is a failure."""
    page.goto(url, wait_until="load")
    try:
        page.wait_for_selector(selector, timeout=30000)
        return True
    except PlaywrightTimeoutError:
        if not quiet:
            problems.append(f"{url} never showed anything matching {selector}")
        return False


def replied(page, timeout: int = 15000) -> bool:
    """Wait for the board to hand the turn back after Kip's move."""
    try:
        page.wait_for_function("() => /your move/i.test(document.body.innerText)", timeout=timeout)
        return True
    except PlaywrightTimeoutError:
        return False


def hub(page, attempts: int = 4, pause_ms: int = 5000) -> bool:
    """Open the hub, reloading while Pages still serves the previous shell.

    A publish can leave the build before this one up for a moment, and a build
    from before the game room has no /games route at all, so the hub is worth a
    few reloads before the run calls the deploy broken.
    """
    for attempt in range(attempts):
        if visit(page, f"{BASE}/games", 'a[href$="/games/chess"]', quiet=True):
            return True
        if attempt + 1 < attempts:
            page.wait_for_timeout(pause_ms)
    return False


def fit(page, url: str, selector: str, name: str) -> None:
    """Reload one page at 360 px and require no horizontal overflow."""
    narrow(page)
    if not visit(page, url, selector):
        return
    width = overflow(page)
    steps.append(f"{name} @360: scrollWidth {width}")
    if width > 360:
        problems.append(f"{name} spills at 360 ({width})")


def chess(page) -> None:
    """e2-e4 must land, and Kip must answer it."""
    if not visit(page, f"{BASE}/games/chess", CHESS):
        return
    page.locator(CHESS).click()
    page.locator('[aria-label^="e4,"]').click()
    if not replied(page):
        problems.append("chess: Kip never answered e2-e4")
    elif page.locator('[aria-label^="e4, white pawn"]').count() != 1:
        problems.append("chess: the pawn did not land on e4")
    else:
        steps.append("chess: e2-e4 played and Kip replied")


def checkers(page) -> None:
    """A red man must move, and Kip must answer with a move of his own."""
    if not visit(page, f"{BASE}/games/checkers", CHECKERS):
        return
    page.locator(CHECKERS).first.click()
    page.locator('[aria-label*="legal move"]').first.click()
    if not replied(page, 20000):
        problems.append("checkers: Kip never answered the red man's move")
    elif page.locator(CHECKERS).count() != 12:
        problems.append("checkers: red did not keep all twelve men after one quiet move")
    else:
        steps.append("checkers: a red man moved and Kip replied")


def pool(page) -> None:
    """A drag from the cue ball must be counted as one shot."""
    if not visit(page, f"{BASE}/games/pool", POOL):
        return
    box = page.locator(POOL).bounding_box()
    if not box:
        problems.append("pool: the table has no box to drag in")
        return
    page.mouse.move(box["x"] + box["width"] * 0.27, box["y"] + box["height"] * 0.5)
    page.mouse.down()
    page.mouse.move(box["x"] + box["width"] * 0.15, box["y"] + box["height"] * 0.62, steps=8)
    page.mouse.up()
    page.wait_for_timeout(1200)
    if not page.evaluate("() => /1 shot/i.test(document.body.innerText)"):
        problems.append("pool: the drag was not counted as a shot")
        return
    steps.append("pool: a drag was counted as one shot")


def check(page) -> None:
    """The whole run: the hub, one move in each game, then the 360 px fit."""
    narrow(page)
    if not hub(page):
        problems.append("the deployed page never showed the game room's three cards")
        return

    cards = True
    for game in GAMES:
        if page.locator(f'a[href$="/games/{game}"]').count() != 1:
            problems.append(f"the hub has no single {game} card")
            cards = False
    if cards:
        steps.append("hub: three cards")
    fit(page, f"{BASE}/games", 'a[href$="/games/chess"]', "hub")

    wide(page)
    chess(page)
    fit(page, f"{BASE}/games/chess", CHESS, "chess")

    wide(page)
    checkers(page)
    fit(page, f"{BASE}/games/checkers", CHECKERS, "checkers")

    wide(page)
    pool(page)
    fit(page, f"{BASE}/games/pool", POOL, "pool")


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
    try:
        check(page)
    except Exception as error:  # a missing screen must fail the run, not traceback
        problems.append(f"the run stopped: {str(error).splitlines()[0][:200]}")
    finally:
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
