"""Times the curriculum map's first paint on a throttled profile.

The map reads its counts from the lab pools, so opening it can build and band
sixteen thousand questions before a card can be drawn. That work is invisible on
a laptop and very visible on a cheap tablet, which is the machine this academy is
meant to run on. This script puts the real build on a 4x CPU throttle and a Fast
3G link (the same profile used for the first-mission numbers) and reports:

    first contentful paint   when anything is on screen
    map ready                when the band heading and the first lab card exist
    band switch              how long K-2 exchanges for 9-12
    long tasks               every main-thread block over 50 ms

Each run uses a fresh browser context, so the pool cache starts empty.

Requires Python 3 with Playwright:
    python -m pip install playwright
    python -m playwright install chromium
Edge is used when installed (channel "msedge"), otherwise bundled Chromium.

With no BASE_URL it serves the built copy in dist/client itself, under the
prefix that copy was built with. Run `bun run build` first.

Options (environment variables):
    BASE_URL  app root to time instead of the local dist/client copy
    RUNS      cold profiles to time (default 3)

Run with: bun run time:curriculum
"""

from __future__ import annotations

import json
import os
from statistics import median

from playwright.sync_api import sync_playwright

from academy_vault import SEED_K2
from built_copy import DIST, serve_built_copy

RUNS = int(os.environ.get("RUNS", "3"))

# Fast 3G, as Chrome's DevTools preset defines it.
FAST_3G = {
    "offline": False,
    "latency": 150,
    "downloadThroughput": int(1.6 * 1024 * 1024 / 8),
    "uploadThroughput": int(750 * 1024 / 8),
    "connectionType": "cellular3g",
}

PROBE = """
(() => {
  window.__m = { mapAt: null, long: [], frames: 0 };
  try {
    new PerformanceObserver((list) => {
      for (const entry of list.getEntries()) {
        window.__m.long.push([Math.round(entry.startTime), Math.round(entry.duration)]);
      }
    }).observe({ entryTypes: ['longtask'] });
  } catch (error) {}
  const poll = () => {
    window.__m.frames += 1;
    if (window.__m.mapAt === null) {
      const cards = document.querySelectorAll('article').length;
      if (cards > 0 && /what grades\\s+k-2\\s+covers/i.test(document.body.innerText)) {
        window.__m.mapAt = Math.round(performance.now());
      }
    }
    requestAnimationFrame(poll);
  };
  requestAnimationFrame(poll);
})()
"""

SWITCH = """
() => {
  window.__switch = { start: performance.now(), at: null };
  const tick = () => {
    if (document.querySelectorAll('article').length === 14) {
      window.__switch.at = Math.round(performance.now() - window.__switch.start);
      return;
    }
    requestAnimationFrame(tick);
  };
  requestAnimationFrame(tick);
}
"""


def run(browser, base: str) -> dict:
    context = browser.new_context(viewport={"width": 1280, "height": 900})
    context.add_init_script(SEED_K2)
    page = context.new_page()
    errors: list[str] = []
    page.on("pageerror", lambda e: errors.append(str(e)))
    # A deep link is answered with the app shell and a 404 status on a host like
    # Pages; that document 404 is expected, a missing asset is not.
    page.on(
        "console",
        lambda m: errors.append(m.text)
        if m.type == "error" and "Failed to load resource" not in m.text
        else None,
    )

    client = context.new_cdp_session(page)
    client.send("Network.enable")
    client.send("Network.emulateNetworkConditions", FAST_3G)
    client.send("Emulation.setCPUThrottlingRate", {"rate": 4})

    page.add_init_script(PROBE)
    page.goto(f"{base}/curriculum", wait_until="load")
    page.wait_for_function("() => window.__m.mapAt !== null", timeout=30000)

    probe = page.evaluate("window.__m")
    paints = page.evaluate(
        """() => Object.fromEntries(performance.getEntriesByType('paint').map((p) => [p.name, Math.round(p.startTime)]))"""
    )
    navigation = page.evaluate(
        """() => { const n = performance.getEntriesByType('navigation')[0]; return { dom: Math.round(n.domContentLoadedEventEnd), load: Math.round(n.loadEventEnd) }; }"""
    )

    page.evaluate(SWITCH)
    page.get_by_role("button", name="Grades 9–12").first.click()
    page.wait_for_function("() => window.__switch.at !== null", timeout=30000)
    switch_ms = page.evaluate("window.__switch.at")
    cards = page.locator("article").count()

    context.close()
    long_tasks = probe["long"]
    return {
        "fcpMs": paints.get("first-contentful-paint", paints.get("first-paint")),
        "mapReadyMs": probe["mapAt"],
        "domMs": navigation["dom"],
        "loadMs": navigation["load"],
        "bandSwitchMs": switch_ms,
        "cardsAfterSwitch": cards,
        "longTasks": len(long_tasks),
        "longestTaskMs": max((task[1] for task in long_tasks), default=0),
        "longTaskTotalMs": sum(task[1] for task in long_tasks),
        "errors": errors[:3],
    }


server = None
BASE = os.environ.get("BASE_URL", "").rstrip("/")
if not BASE:
    BASE, server = serve_built_copy()
    print(f"serving {DIST} at {BASE}")
print("profile: 4x CPU throttle, Fast 3G (150 ms RTT, 1.6 Mbps)")

results: list[dict] = []
with sync_playwright() as p:
    try:
        browser = p.chromium.launch(channel="msedge", headless=True)
    except Exception as error:  # Edge may not be installed
        print(f"note: Edge unavailable ({error}); timing bundled Chromium instead")
        browser = p.chromium.launch(headless=True)
    for _ in range(RUNS):
        results.append(run(browser, BASE))
    browser.close()
if server:
    server.shutdown()

for result in results:
    print(json.dumps(result, ensure_ascii=False))

print()
print(f"first contentful paint: {median([r['fcpMs'] or 0 for r in results])} ms ({[r['fcpMs'] for r in results]})")
print(f"map ready:              {median([r['mapReadyMs'] for r in results])} ms ({[r['mapReadyMs'] for r in results]})")
print(f"band switch K-2 -> 9-12: {median([r['bandSwitchMs'] for r in results])} ms ({[r['bandSwitchMs'] for r in results]})")
print(f"longest main-thread task: {max(r['longestTaskMs'] for r in results)} ms")
print(f"blocked time in long tasks: {median([r['longTaskTotalMs'] for r in results])} ms")
failed = [r for r in results if r["errors"] or r["cardsAfterSwitch"] != 14]
if failed:
    print("FAILED:", failed)
    raise SystemExit(1)
