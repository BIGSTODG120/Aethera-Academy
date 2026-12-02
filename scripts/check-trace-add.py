"""Browser regression check for the Trace lab's checked-number correction flow.

Requires Python 3 with Playwright and Chromium:
    python -m pip install playwright
    python -m playwright install chromium

Starts its own Vite dev server on 127.0.0.1:4173 unless TRACE_CHECK_URL is set.
Run with: bun run check:trace
"""

from __future__ import annotations

import json
import os
import shutil
import signal
import subprocess
import sys
import time
import urllib.request
from pathlib import Path

from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parent.parent
PORT = os.environ.get("TRACE_CHECK_PORT", "4173")
EXISTING_URL = os.environ.get("TRACE_CHECK_URL", "").rstrip("/")
CHECKS: list[tuple[str, bool, str]] = []


def check(name: str, condition: bool, detail: str = "") -> None:
    CHECKS.append((name, bool(condition), detail))
    print(("PASS" if condition else "FAIL"), name, detail)


def wait_for(url: str, seconds: float = 40.0) -> bool:
    deadline = time.time() + seconds
    while time.time() < deadline:
        try:
            with urllib.request.urlopen(url, timeout=1) as response:
                if response.status < 500:
                    return True
        except Exception:
            time.sleep(0.4)
    return False


def start_server() -> tuple[subprocess.Popen[bytes] | None, str]:
    if EXISTING_URL:
        if not wait_for(EXISTING_URL + "/welcome", 5):
            sys.exit(f"No app responding at {EXISTING_URL}")
        return None, EXISTING_URL

    bun = os.environ.get("BUN") or os.environ.get("FREEBUFF_BUN") or shutil.which("bun")
    if not bun:
        sys.exit("Bun was not found. Start the app yourself and set TRACE_CHECK_URL.")
    if not (ROOT / "node_modules" / "vite").exists():
        sys.exit("Vite is not installed. Run bun install first.")

    base = f"http://127.0.0.1:{PORT}"
    process = subprocess.Popen(
        [bun, "run", "dev", "--", "--port", PORT, "--strictPort"],
        cwd=ROOT,
        stdout=subprocess.DEVNULL,
        stderr=subprocess.DEVNULL,
        start_new_session=True,
    )
    if not wait_for(base + "/welcome"):
        stop_server(process)
        sys.exit(f"Vite did not answer on {base}")
    return process, base


def stop_server(process: subprocess.Popen[bytes] | None) -> None:
    if not process:
        return
    if os.name == "nt":
        subprocess.run(
            ["taskkill", "/PID", str(process.pid), "/T", "/F"],
            capture_output=True,
            check=False,
        )
        return
    try:
        os.killpg(os.getpgid(process.pid), signal.SIGTERM)
    except ProcessLookupError:
        return
    try:
        process.wait(timeout=5)
    except subprocess.TimeoutExpired:
        os.killpg(os.getpgid(process.pid), signal.SIGKILL)


def seed(page, base: str, now: int) -> None:
    vault = {
        "version": 5,
        "learners": [{
            "id": "learner-test",
            "profile": {"explorer": "Ada", "ageBand": "K-2", "stateCode": "US", "createdAt": now},
            "xp": 840, "streak": 3, "longestStreak": 3, "lastDay": None,
            "sessions": 0, "sessionLog": [], "answers": [], "unlocked": [],
            "equipped": None, "avatar": None, "nameStyle": None,
            "traces": [], "artworks": [], "built": [], "buildNotes": {},
        }],
        "activeId": "learner-test", "pin": "2026", "dailyGoal": 10, "sound": False, "volume": 0.5,
    }
    page.goto(base + "/welcome", wait_until="domcontentloaded")
    page.evaluate("value => localStorage.setItem('aethera-academy/v5', value)", json.dumps(vault))


def model_paths(page) -> list[list[list[float]]]:
    surface = page.locator('svg[role="application"]')
    surface.scroll_into_view_if_needed()
    page.wait_for_timeout(100)
    return page.evaluate("""() => {
      const svg = document.querySelector('svg[role="application"]');
      const rect = svg.getBoundingClientRect();
      return [...svg.querySelectorAll('path')].map((path) => {
        const length = path.getTotalLength();
        const step = Math.max(1.5, length / 100);
        const points = [];
        for (let distance = 0; distance <= length; distance += step) {
          const point = path.getPointAtLength(distance);
          points.push([rect.left + (point.x / 100) * rect.width, rect.top + (point.y / 100) * rect.height]);
        }
        return points;
      });
    }""")


def line_count(page) -> int:
    return page.locator('svg g[stroke-linecap="round"] line').count()


def run_flow(page, base: str, touch: bool, cdp=None) -> None:
    label = "touch" if touch else "mouse"
    page.goto(base + "/trace", wait_until="networkidle")
    page.get_by_role("button", name="Numbers", exact=True).click()
    page.wait_for_timeout(250)

    surface = page.locator('svg[role="application"]')
    paths = model_paths(page)
    check(f"{label}: 10 has three digit paths", len(paths) == 3, str(len(paths)))

    def begin(point):
        if touch:
            cdp.send("Input.dispatchTouchEvent", {
                "type": "touchStart",
                "touchPoints": [{"x": point[0], "y": point[1]}],
            })
        else:
            page.mouse.move(point[0], point[1])
            page.mouse.down()
        page.wait_for_timeout(60)

    def move(points):
        for x, y in points:
            if touch:
                cdp.send("Input.dispatchTouchEvent", {
                    "type": "touchMove",
                    "touchPoints": [{"x": x, "y": y}],
                })
            else:
                page.mouse.move(x, y, steps=1)

    def end():
        if touch:
            cdp.send("Input.dispatchTouchEvent", {"type": "touchEnd", "touchPoints": []})
        else:
            page.mouse.up()
        page.wait_for_timeout(60)

    # Trace only the digit 1, then check the incomplete number.
    for path in paths[:2]:
        begin(path[0])
        move(path[1:])
        end()
    page.get_by_role("button", name="Check my number", exact=True).click()
    page.wait_for_timeout(250)
    first = page.locator('[aria-live="polite"]').inner_text().replace("\n", " ")
    check(f"{label}: incomplete number scores below 100", "%" in first and "100%" not in first, first)
    before = line_count(page)
    check(f"{label}: checked strokes stay on the surface", before > 0, f"{before} lines")

    # Touch the surface again and add the missing 0 without losing the 1.
    paths = model_paths(page)
    begin(paths[2][0])
    after_touch = line_count(page)
    check(f"{label}: touching keeps the checked strokes", after_touch >= before, f"{before} -> {after_touch}")
    move(paths[2][1:])
    end()
    after = line_count(page)
    check(f"{label}: the added digit draws on top", after > before, f"{before} -> {after}")

    page.get_by_role("button", name="Check my number", exact=True).click()
    page.wait_for_timeout(250)
    second = page.locator('[aria-live="polite"]').inner_text().replace("\n", " ")
    check(f"{label}: the completed number scores 100%", "100%" in second, second)
    check(f"{label}: the correction is the second try", page.get_by_text("2 of 3", exact=False).count() == 1)
    surface.scroll_into_view_if_needed()


def main() -> int:
    process, base = start_server()
    errors: list[str] = []
    try:
        with sync_playwright() as playwright:
            browser = playwright.chromium.launch()
            context = browser.new_context(viewport={"width": 1280, "height": 1000}, has_touch=True)
            page = context.new_page()
            page.on("pageerror", lambda error: errors.append(str(error)))
            page.on("console", lambda message: errors.append(f"console.{message.type}: {message.text}") if message.type == "error" else None)
            seed(page, base, int(time.time() * 1000))

            run_flow(page, base, touch=False)
            page.set_viewport_size({"width": 390, "height": 900})
            cdp = context.new_cdp_session(page)
            run_flow(page, base, touch=True, cdp=cdp)

            check("no page or console errors", not errors, "; ".join(errors[:5]))
            browser.close()
    finally:
        stop_server(process)

    passed = sum(1 for _, ok, _ in CHECKS if ok)
    print(f"\n{passed} of {len(CHECKS)} checks passed")
    return 0 if passed == len(CHECKS) else 1


if __name__ == "__main__":
    raise SystemExit(main())
