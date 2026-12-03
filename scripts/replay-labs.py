"""Plays every lab to its results screen, in one profile, in a real browser.

The features doc claims all fourteen labs play through to the results screen
with ten of ten answered and no console or page error. This is the script that
made that claim checkable again, against the built copy or against what Pages
actually serves. Each lab is entered from Home, answered ten times with the
keyboard (1 then Enter), and must reach "Quest complete" before the next lab,
so a lab that hangs or errors is named in the output instead of passing.

The learner band is 9-12 because that is the only band where all fourteen labs
are open: Trades, Construction and Logistics are gated at younger bands by
design.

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

Run with: bun run replay:labs
    BASE_URL=https://bigstodg120.github.io/Aethera-Academy bun run replay:labs

Exits 1 if a lab fails to reach its results screen or the run logs any error.
"""

from __future__ import annotations

import json
import os
import time

from playwright.sync_api import sync_playwright

from academy_vault import SEED
from built_copy import serve_built_copy

LABS = [
    "math",
    "reading",
    "science",
    "social",
    "health",
    "money",
    "cyber",
    "ai",
    "engineering",
    "trades",
    "debate",
    "construction",
    "logistics",
    "music",
]

TIMING = """
(() => {
  window.__click = null;
  window.addEventListener('click', () => { if (window.__click === null) window.__click = performance.now() }, true);
})()
"""


def on_home(page) -> None:
    page.wait_for_selector('a[href$="/quest/math"]', timeout=20000)


def play_lab(page, lab: str) -> dict:
    started = time.perf_counter()
    page.evaluate(TIMING)
    page.locator(f'a[href$="/quest/{lab}"]').first.click()
    page.wait_for_function("() => document.body.innerText.includes('Question 1 of 10')", timeout=25000)
    first_question_ms = page.evaluate("Math.round(performance.now() - window.__click)")
    page.evaluate("document.activeElement && document.activeElement.blur()")

    answered = 0
    for i in range(10):
        page.keyboard.press("1")
        page.wait_for_function(
            "() => /correct|not quite/i.test(document.body.innerText)",
            timeout=10000,
        )
        page.evaluate("document.activeElement && document.activeElement.blur()")
        page.keyboard.press("Enter")
        if i < 9:
            page.wait_for_function(
                f"() => document.body.innerText.includes('Question {i + 2} of 10')",
                timeout=10000,
            )
            page.evaluate("document.activeElement && document.activeElement.blur()")
        answered += 1

    page.wait_for_function("() => document.body.innerText.toLowerCase().includes('quest complete')", timeout=15000)
    text = page.inner_text("body")
    score = page.evaluate(
        "() => { const h = document.querySelector('h1'); return h ? h.innerText.replace(/\\s+/g, ' ') : null }"
    )
    return {
        "lab": lab,
        "firstQuestionMs": first_question_ms,
        "answered": answered,
        "results": "quest complete" in text.lower(),
        "score": score,
        "ms": round((time.perf_counter() - started) * 1000),
    }


server = None
BASE = os.environ.get("BASE_URL", "").rstrip("/")
if not BASE:
    BASE, server = serve_built_copy()
    print(f"serving dist/client at {BASE}")

results: list[dict] = []
errors: list[str] = []
with sync_playwright() as p:
    try:
        browser = p.chromium.launch(channel="msedge", headless=True)
    except Exception as error:  # Edge is the browser used for the recorded run
        print(f"note: Edge unavailable ({error}); checking bundled Chromium instead")
        browser = p.chromium.launch(headless=True)
    context = browser.new_context(viewport={"width": 1280, "height": 900})
    context.add_init_script(SEED)
    page = context.new_page()
    page.on("pageerror", lambda e: errors.append(f"pageerror: {e}"))
    page.on("console", lambda m: errors.append(f"console: {m.text}") if m.type == "error" else None)

    page.goto(f"{BASE}/", wait_until="load")
    on_home(page)
    for lab in LABS:
        try:
            results.append(play_lab(page, lab))
        except Exception as exc:  # noqa: BLE001 - name the lab that failed
            results.append({"lab": lab, "error": str(exc).split("\n")[0][:200]})
            page.goto(f"{BASE}/", wait_until="load")
            on_home(page)
            continue
        page.locator('a:has-text("Back to academy")').first.click()
        on_home(page)
    context.close()
    browser.close()
if server:
    server.shutdown()

for result in results:
    print(json.dumps(result, ensure_ascii=False))

played = sum(1 for result in results if result.get("results"))
print()
print(f"base: {BASE}")
print(f"played: {played} / {len(LABS)} labs reached the results screen")
print(f"first question: {[r.get('firstQuestionMs') for r in results]}")
print(f"console and page errors: {errors[:8] if errors else 'none'}")

if played < len(LABS) or errors:
    failed = [r["lab"] for r in results if not r.get("results")]
    print("FAILED:", ", ".join(failed) if failed else "the run", "logged an error" if errors else "did not finish")
    raise SystemExit(1)
print("all labs played to completion")
