"""Plays the game room in a real browser: the hub, one move in each game, a resume, and 360 px.

The features doc claims the hub retains the three original game cards, that chess played e2-e4 and
Kip replied, that checkers moved a red man and Kip replied, that pool counted a
drag as a shot, that a game left mid-play comes back where it stopped, including after a full
page reload, that the hub and all three boards measured 0 px of horizontal overflow at 360, that a
second learner on the device opens a fresh board while the first learner's board
comes back when they switch back, and that the run logged no console or page error. This is the script that makes those
claims checkable again, against the built copy or against what Pages actually
serves.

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

Exits 1 if a card, a move or a reply is missing, a board spills at 360, a saved
board leaks to the other learner, or the run logs any console or page error.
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

# Two learners on one device, so the run can prove each child keeps their own
# board: the shared seed only writes one. The placeholder is the active id.
TWO_LEARNERS = """localStorage.setItem('aethera-academy/v5', JSON.stringify({
  version: 5,
  learners: [
    { id: 'l1', profile: { explorer: 'Sam', ageBand: '9-12', stateCode: 'US', createdAt: 1 } },
    { id: 'l2', profile: { explorer: 'Ada', ageBand: '9-12', stateCode: 'US', createdAt: 2 } },
  ],
  activeId: '%s',
  voice: { autoRead: false },
}))"""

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


def ready(page, selector: str, quiet: bool = False) -> bool:
    """Wait for a board or card; a silent miss is not reported."""
    try:
        page.wait_for_selector(selector, timeout=30000)
        return True
    except PlaywrightTimeoutError:
        if not quiet:
            problems.append(f"the page never showed anything matching {selector}")
        return False


def visit(page, url: str, selector: str, quiet: bool = False) -> bool:
    """Open one page and wait for its board or cards."""
    page.goto(url, wait_until="load")
    if ready(page, selector, quiet=True):
        return True
    if not quiet:
        problems.append(f"{url} never showed anything matching {selector}")
    return False


def board(page) -> list[str]:
    """Every board square's label, so a resumed board can be compared to the one left."""
    return page.evaluate(
        """() => [...document.querySelectorAll('[aria-label]')]
            .map((element) => element.getAttribute('aria-label') || '')
            .filter((label) => /^[a-h][1-8], /.test(label))"""
    )


def resumed(page, labels: list[str], timeout: int = 15000) -> bool:
    """Wait for the board to be exactly the one that was left."""
    try:
        page.wait_for_function(
            """(labels) => {
              const now = [...document.querySelectorAll('[aria-label]')]
                .map((element) => element.getAttribute('aria-label') || '')
                .filter((label) => /^[a-h][1-8], /.test(label));
              return now.length === labels.length && now.every((label, index) => label === labels[index]);
            }""",
            arg=labels,
            timeout=timeout,
        )
        return True
    except PlaywrightTimeoutError:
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
    """e2-e4 must land, Kip must answer it, and the board must survive leaving."""
    if not visit(page, f"{BASE}/games/chess", CHESS):
        return
    page.locator(CHESS).click()
    page.locator('[aria-label^="e4,"]').click()
    if not replied(page):
        problems.append("chess: Kip never answered e2-e4")
        return
    if page.locator('[aria-label^="e4, white pawn"]').count() != 1:
        problems.append("chess: the pawn did not land on e4")
        return
    steps.append("chess: e2-e4 played and Kip replied")

    # The room's own claim: leave the page mid-game and the board comes back.
    left = board(page)
    if not visit(page, f"{BASE}/games", 'a[href$="/games/chess"]'):
        return
    page.locator('a[href$="/games/chess"]').first.click()
    if not ready(page, CHESS) or not resumed(page, left):
        problems.append("chess: leaving the room and coming back reset the board")
        return
    steps.append("chess: the board survived leaving the room")

    # A reload is the harsher version of the same claim: nothing in memory
    # survives it, so only the stored board can bring the game back.
    page.reload(wait_until="load")
    if not ready(page, CHESS) or not resumed(page, left):
        problems.append("chess: a full page reload reset the board")
        return
    steps.append("chess: the board survived a full page reload")
    saved_board.extend(left)


def checkers(page) -> None:
    """A red man must move, Kip must answer, and the board must survive leaving."""
    if not visit(page, f"{BASE}/games/checkers", CHECKERS):
        return
    page.locator(CHECKERS).first.click()
    page.locator('[aria-label*="legal move"]').first.click()
    if not replied(page, 20000):
        problems.append("checkers: Kip never answered the red man's move")
        return
    if page.locator(CHECKERS).count() != 12:
        problems.append("checkers: red did not keep all twelve men after one quiet move")
        return
    steps.append("checkers: a red man moved and Kip replied")

    left = board(page)
    if not visit(page, f"{BASE}/games", 'a[href$="/games/checkers"]'):
        return
    page.locator('a[href$="/games/checkers"]').first.click()
    if not ready(page, CHECKERS) or not resumed(page, left):
        problems.append("checkers: leaving the room and coming back reset the board")
        return
    steps.append("checkers: the board survived leaving the room")


def pool(page) -> None:
    """A drag must count as one shot, and the rack must survive leaving."""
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

    if not visit(page, f"{BASE}/games", 'a[href$="/games/pool"]'):
        return
    page.locator('a[href$="/games/pool"]').first.click()
    if not ready(page, POOL):
        problems.append("pool: the table did not come back after leaving the room")
        return
    try:
        page.wait_for_function("() => /1 shot/i.test(document.body.innerText)", timeout=10000)
    except PlaywrightTimeoutError:
        problems.append("pool: leaving the room and coming back lost the shot count")
        return
    steps.append("pool: the shot count survived leaving the room")


def scoped(page) -> None:
    """Each learner on the device must come back to their own chess board.

    The chess step left a board saved under l1 with a pawn on e4. A full page
    load with l2 active must open the opening position, not that board, and a
    load back as l1 must bring the e4 board back, so the save is per learner
    rather than one board the second child overwrites.
    """
    if not saved_board:
        return  # the chess step already failed and said why
    page.add_init_script(TWO_LEARNERS % "l2")
    if not visit(page, f"{BASE}/games/chess", CHESS):
        return
    if page.locator('[aria-label^="e2, white pawn"]').count() != 1:
        problems.append("chess: a second learner opened the first learner's board")
        return
    steps.append("chess: a second learner opened a fresh board")

    page.add_init_script(TWO_LEARNERS % "l1")
    if not visit(page, f"{BASE}/games/chess", CHESS) or not resumed(page, saved_board):
        problems.append("chess: switching back did not restore the first learner's board")
        return
    steps.append("chess: switching back restored the first learner's board")


def check(page) -> None:
    """The whole run: the hub, one move in each game, the 360 px fit, then two learners."""
    narrow(page)
    if not hub(page):
        problems.append("the deployed page never showed the game room's original cards")
        return

    cards = True
    for game in GAMES:
        if page.locator(f'a[href$="/games/{game}"]').count() != 1:
            problems.append(f"the hub has no single {game} card")
            cards = False
    if cards:
        steps.append("hub: three original cards retained; expanded games are checked by test-games-expanded.cjs")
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

    wide(page)
    scoped(page)


server = None
BASE = os.environ.get("BASE_URL", "").rstrip("/")
if not BASE:
    BASE, server = serve_built_copy()
    print(f"serving dist/client at {BASE}")

problems: list[str] = []
errors: list[str] = []
steps: list[str] = []
saved_board: list[str] = []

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
