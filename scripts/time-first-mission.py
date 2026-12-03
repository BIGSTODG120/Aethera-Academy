"""Times the first mission in a real browser, from a cold profile on Home.

Each run opens the app in a fresh browser context, so the one-time 20,000
question bank is built from scratch, then clicks the Math card and measures,
relative to that click: when the "Preparing 10 questions" shell paints, how long
the bank build blocks the main thread (longtask), and when "Question 1 of 10" is
on screen. A final run opens the Math lab first, walks back to Home and times a
second lab, which deals from the bank already in memory.

Requires Python 3 with Playwright:
    python -m pip install playwright
    python -m playwright install chromium
Edge is used when installed (channel "msedge"), otherwise bundled Chromium.

With no BASE_URL it serves the built copy in dist/client itself, on a free
loopback port, under the asset prefix that copy's index.html was built with, so a
VITE_BASE=/Aethera-Academy/ build answers at /Aethera-Academy/ the way Pages
does. Run `bun run build` first.

Options (environment variables):
    BASE_URL  app root to time instead of the local dist/client copy: the
              deployed build, or `bun run dev` on http://127.0.0.1:5173
    RUNS      cold profiles to time before the warm run (default 3)

Run with: bun run time:mission
"""

from __future__ import annotations

import http.server
import json
import os
import re
import threading
from functools import partial
from pathlib import Path
from statistics import median

from playwright.sync_api import sync_playwright

from academy_vault import SEED

ROOT = Path(__file__).resolve().parent.parent
DIST = ROOT / "dist" / "client"
ASSET_PREFIX = re.compile(r'(?:src|href)="([^"]*/)assets/')

RUNS = int(os.environ.get("RUNS", "3"))

PROBE = """
(() => {
  window.__p = { click: null, frames: [], long: [], questionAt: null, shellAt: null };
  try {
    new PerformanceObserver((list) => {
      for (const e of list.getEntries()) window.__p.long.push([Math.round(e.startTime), Math.round(e.duration)]);
    }).observe({ entryTypes: ['longtask'] });
  } catch (e) {}
  window.addEventListener('click', () => {
    if (window.__p.click !== null) return;
    const t = performance.now();
    window.__p.click = t;
    const tick = (f) => {
      window.__p.frames.push(Math.round(f - t));
      if (window.__p.frames.length < 10) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  }, true);
  const poll = (f) => {
    const text = document.body.innerText;
    if (window.__p.shellAt === null && text.includes('Preparing 10 questions')) {
      window.__p.shellAt = Math.round(f - window.__p.click);
    }
    if (window.__p.questionAt === null && text.includes('Question 1 of 10')) {
      window.__p.questionAt = Math.round(f - window.__p.click);
    }
    requestAnimationFrame(poll);
  };
  requestAnimationFrame(poll);
})()
"""


class BuiltCopy(http.server.SimpleHTTPRequestHandler):
    """Serves dist/client under the base path it was built with, like Pages."""

    base = "/"

    def do_GET(self) -> None:  # noqa: N802 - the name http.server looks for
        path, _, query = self.path.partition("?")
        if not path.startswith(self.base):
            self.send_error(404)
            return
        self.path = "/" + path[len(self.base) :].lstrip("/")
        if query:
            self.path += f"?{query}"
        super().do_GET()

    def log_message(self, *args: object) -> None:
        pass


def serve_built_copy() -> tuple[str, http.server.ThreadingHTTPServer]:
    index = DIST / "index.html"
    if not index.exists():
        raise SystemExit(f"no built copy at {DIST}. Run `bun run build` first, or set BASE_URL.")
    match = ASSET_PREFIX.search(index.read_text(encoding="utf-8"))
    prefix = match.group(1) if match else "/"
    BuiltCopy.base = prefix
    server = http.server.ThreadingHTTPServer(("127.0.0.1", 0), partial(BuiltCopy, directory=str(DIST)))
    threading.Thread(target=server.serve_forever, daemon=True).start()
    host, port = server.server_address[:2]
    return f"http://{host}:{port}{prefix.rstrip('/')}", server


def enter_lab(page, target):
    page.locator(f'a[href$="/quest/{target}"]').first.click()
    page.wait_for_function(
        "() => document.body.innerText.includes('Question 1 of 10') || document.body.innerText.includes('Quest complete')",
        timeout=20000,
    )


def run(browser, target, label, warm=False):
    context = browser.new_context(viewport={"width": 1280, "height": 900})
    context.add_init_script(SEED)
    page = context.new_page()
    errors = []
    page.on("pageerror", lambda e: errors.append(str(e)))
    page.on("console", lambda m: errors.append(m.text) if m.type == "error" else None)
    page.goto(f"{BASE}/", wait_until="load")
    page.wait_for_selector('a[href$="/quest/math"]', timeout=15000)
    if warm:
        # Build the bank on one lab, walk back to home inside the app, then
        # time a click on a different lab: the bank is already in memory.
        enter_lab(page, "math")
        page.locator('a:has-text("Exit")').first.click()
        page.wait_for_selector('a[href$="/quest/reading"]', timeout=20000)
    page.wait_for_timeout(500)
    page.evaluate(PROBE)
    page.locator(f'a[href$="/quest/{target}"]').first.click()
    page.wait_for_function("() => window.__p.questionAt !== null", timeout=20000)
    page.wait_for_timeout(400)
    probe = page.evaluate("window.__p")
    options = page.locator("main button").count()
    context.close()
    return {
        "label": label,
        "shellMs": probe["shellAt"],
        "clickToQuestionMs": probe["questionAt"],
        "framesAfterClickMs": probe["frames"][:4],
        "longTasks": probe["long"],
        "mainButtons": options,
        "errors": errors[:3],
    }


server = None
BASE = os.environ.get("BASE_URL", "").rstrip("/")
if not BASE:
    BASE, server = serve_built_copy()
    print(f"serving {DIST} at {BASE}")

results = []
with sync_playwright() as p:
    try:
        browser = p.chromium.launch(channel="msedge", headless=True)
    except Exception as error:  # Edge is the browser used for the recorded numbers
        print(f"note: Edge unavailable ({error}); timing bundled Chromium instead")
        browser = p.chromium.launch(headless=True)
    for i in range(RUNS):
        results.append(run(browser, "math", f"cold math #{i + 1}"))
    results.append(run(browser, "reading", "warm reading", warm=True))
    browser.close()
if server:
    server.shutdown()

for r in results:
    print(json.dumps(r, ensure_ascii=False))

cold = [r for r in results if r["label"].startswith("cold")]
warm = [r for r in results if not r["label"].startswith("cold")]
print()
print(f"base: {BASE}")
print(f"cold shell paint: {median([r['shellMs'] for r in cold])} ms ({[r['shellMs'] for r in cold]})")
print(f"cold click->question: {median([r['clickToQuestionMs'] for r in cold])} ms ({[r['clickToQuestionMs'] for r in cold]})")
print(f"cold first frame after click: {[r['framesAfterClickMs'][0] for r in cold]}")
print(f"cold build task: {[r['longTasks'][-1][1] for r in cold]} ms")
print(f"cold shell->question: {[r['clickToQuestionMs'] - r['shellMs'] for r in cold]} ms")
for w in warm:
    print(f"{w['label']}: shell {w['shellMs']} ms, click->question {w['clickToQuestionMs']} ms, errors {len(w['errors'])}")
