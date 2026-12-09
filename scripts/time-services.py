"""Times the Services page under a cheap-tablet profile: 4x CPU, Fast 3G.

The Services page carries the try-a-question demo. Until this pass the demo
built its question with `buildQuest`, so opening the page downloaded the whole
~390 kB question bank first; the documented cost was 4.46 s to ready.

Each run is a fresh browser context (cold cache) and measures, from navigation:

  heading  the Services heading is painted;
  demo     the demo question is on screen;
  js       JavaScript bytes the page downloaded (resource timing);
  long     main-thread tasks over 50 ms while it loads.

The size of dist/client/assets/services-*.js is printed too, because that chunk
is the one that either carries the bank or does not.

Requires Python 3 with Playwright:
    python -m pip install playwright
    python -m playwright install chromium
Edge is used when installed (channel "msedge"), otherwise bundled Chromium.

With no BASE_URL it serves the built copy in dist/client itself, on a free
loopback port, under the asset prefix that copy's index.html was built with.
Run `bun run build` first.

Options (environment variables):
    BASE_URL  app root to time instead of the local dist/client copy
    RUNS      cold profiles to time (default 3)
    CPU       CPU throttling rate (default 4)
    NET       "fast3g" (default) or "none" for an unthrottled run

Run with: bun run time:services
"""

from __future__ import annotations

import json
import os
from pathlib import Path
from statistics import median

from playwright.sync_api import sync_playwright

from academy_vault import SEED
from built_copy import DIST, serve_built_copy

RUNS = int(os.environ.get("RUNS", "3"))
CPU = int(os.environ.get("CPU", "4"))
NET = os.environ.get("NET", "fast3g").lower()

# Chrome's "Fast 3G" preset, in bytes per second.
FAST_3G = {
    "offline": False,
    "latency": 150,
    "downloadThroughput": int(1.6 * 1024 * 1024 / 8),
    "uploadThroughput": int(750 * 1024 / 8),
}

PROBE = """
(() => {
  window.__s = { heading: null, demo: null, long: [] };
  try {
    new PerformanceObserver((list) => {
      for (const e of list.getEntries()) window.__s.long.push(Math.round(e.duration));
    }).observe({ entryTypes: ['longtask'] });
  } catch (e) {}
  const poll = () => {
    // Lower case, because the demo's chips are styled uppercase and innerText
    // reports the rendered text.
    const text = (document.body ? document.body.innerText : '').toLowerCase();
    if (window.__s.heading === null && text.includes('one academy for')) {
      window.__s.heading = Math.round(performance.now());
    }
    if (window.__s.demo === null && text.includes('how this works')) {
      window.__s.demo = Math.round(performance.now());
    }
    requestAnimationFrame(poll);
  };
  requestAnimationFrame(poll);
})();
"""

RESOURCES = """
() => performance
  .getEntriesByType('resource')
  .map((entry) => ({ name: entry.name, bytes: entry.transferSize || 0 }))
"""


def run(browser, base, label):
    context = browser.new_context(viewport={"width": 1280, "height": 900})
    page = context.new_page()
    errors = []
    scripts = []
    failed = []
    page.on("pageerror", lambda e: errors.append(str(e)))
    page.on("console", lambda m: errors.append(m.text) if m.type == "error" else None)

    def on_response(response):
        name = response.url.split("/")[-1].split("?")[0]
        if response.request.resource_type == "script" and name.endswith(".js"):
            scripts.append((name, int(response.headers.get("content-length") or 0)))
        if response.status >= 400:
            failed.append(f"{response.status} {name}")

    page.on("response", on_response)

    session = context.new_cdp_session(page)
    session.send("Emulation.setCPUThrottlingRate", {"rate": CPU})
    if NET == "fast3g":
        session.send("Network.enable")
        session.send("Network.emulateNetworkConditions", FAST_3G)

    # The shell asks for a learner, so seed the vault the app writes on first run.
    context.add_init_script(SEED)
    page.add_init_script(PROBE)
    page.goto(f"{base}/services", wait_until="domcontentloaded")
    page.wait_for_function("() => window.__s.demo !== null", timeout=90000)
    page.wait_for_timeout(300)
    probe = page.evaluate("window.__s")
    options = page.locator("main button").count()
    context.close()

    js = sum(size for _, size in scripts)
    return {
        "label": label,
        "headingMs": probe["heading"],
        "demoMs": probe["demo"],
        "jsKb": round(js / 1024),
        "scripts": [name for name, _ in scripts],
        "longTasks": probe["long"],
        "mainButtons": options,
        "failed": failed[:3],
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
        results.append(run(browser, BASE, f"cold services #{i + 1}"))
    browser.close()
if server:
    server.shutdown()

for row in results:
    print(json.dumps(row, ensure_ascii=False))

print()
print(f"base: {BASE}")
print(f"profile: {CPU}x CPU, {NET}")
print(f"services heading: {median([r['headingMs'] for r in results])} ms ({[r['headingMs'] for r in results]})")
print(f"demo on screen: {median([r['demoMs'] for r in results])} ms ({[r['demoMs'] for r in results]})")
print(f"JavaScript downloaded: {median([r['jsKb'] for r in results])} kB ({[r['jsKb'] for r in results]})")
print(f"scripts fetched: {sorted(set(sum((r['scripts'] for r in results), [])))}")
print(f"failed requests: {[r['failed'] for r in results]}")
print(f"long tasks: {[len(r['longTasks']) for r in results]} ({[r['longTasks'] for r in results]})")
print(f"errors: {sum(len(r['errors']) for r in results)}")

assets = Path(DIST, "assets")
for chunk in sorted(assets.glob("*ervices-*.js")):
    print(f"chunk {chunk.name}: {chunk.stat().st_size:,} bytes")

runner = Path(DIST, "assets")
biggest = sorted(runner.glob("*.js"), key=lambda item: item.stat().st_size, reverse=True)[:3]
for chunk in biggest:
    print(f"largest chunk {chunk.name}: {chunk.stat().st_size:,} bytes")
