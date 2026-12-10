"""Checks that a refused save is announced, and that the record file still saves.

A browser can refuse the vault write: a full store, a private window, a locked
profile. The app used to swallow that and keep working in memory, so a child's
work vanished with the tab and nothing said so. This script makes the browser
refuse the write, then checks three things on the built copy or on the live one:

1. The warning shows, with the words "This device is not saving new work".
2. Its button downloads a record file whose JSON holds the learners.
3. A page with storage that accepts writes shows no warning at all, so the
   strip cannot become permanent noise.

The work must also stay playable after a refused write, so the run opens a
mission and requires question 1.

Requires Python 3 with Playwright:
    python -m pip install playwright
    python -m playwright install chromium
Edge is used when installed (channel "msedge"), otherwise bundled Chromium.

With no BASE_URL it serves the built copy in dist/client itself. Run
`bun run build` first.

Options (environment variables):
    BASE_URL  app root to check instead of the local dist/client copy

Run with: bun run replay:save
Exits 1 if the warning is missing when the write fails, appears when it does
not, the file does not save, or the mission stops working.
"""

from __future__ import annotations

import json
import os

from playwright.sync_api import sync_playwright

from academy_vault import SEED
from built_copy import serve_built_copy

WARNING = "This device is not saving new work."
BUTTON = "Save a record file"

# Seed a learner, then make only the vault write fail, the way a full store
# does. Other keys keep working so the rest of the app behaves normally.
SEED_THEN_REFUSE = (
    SEED
    + """
;(() => {
  // Wrap the instance, not the prototype: a prototype write is not reliable
  // in every Chromium build, and only the vault key has to fail.
  const real = window.localStorage
  const proxy = new Proxy(real, {
    get(target, prop) {
      if (prop === 'setItem') {
        return (key, value) => {
          if (key === 'aethera-academy/v5') throw new DOMException('Quota exceeded', 'QuotaExceededError')
          return target.setItem(key, value)
        }
      }
      const value = target[prop]
      return typeof value === 'function' ? value.bind(target) : value
    },
  })
  Object.defineProperty(window, 'localStorage', { configurable: true, get: () => proxy })
})()
"""
)

server = None
BASE = os.environ.get("BASE_URL", "").rstrip("/")
if not BASE:
    BASE, server = serve_built_copy()
    print(f"serving dist/client at {BASE}")

problems: list[str] = []
errors: list[str] = []

with sync_playwright() as p:
    try:
        browser = p.chromium.launch(channel="msedge", headless=True)
    except Exception as error:  # Edge may not be installed
        print(f"note: Edge unavailable ({error}); checking bundled Chromium instead")
        browser = p.chromium.launch(headless=True)

    # 1-3: a refused write must be announced and still hand over a file.
    context = browser.new_context(viewport={"width": 1280, "height": 900}, accept_downloads=True)
    context.add_init_script(SEED_THEN_REFUSE)
    page = context.new_page()
    page.on("pageerror", lambda e: errors.append(f"pageerror: {e}"))
    page.goto(f"{BASE}/", wait_until="load")
    page.wait_for_function("() => /Aethera/.test(document.body.innerText)", timeout=20000)

    alert = page.get_by_role("alert")
    if alert.count() == 0:
        problems.append("no warning shown after the browser refused the write")
    else:
        text = alert.first.inner_text()
        print(f"warning: {text.splitlines()[0]}")
        if WARNING not in text:
            problems.append(f"the warning does not say what happened: {text[:160]!r}")
        if "record file" not in text.lower():
            problems.append("the warning does not offer a record file")
        try:
            with page.expect_download(timeout=15000) as download_info:
                page.get_by_role("button", name=BUTTON).first.click()
            download = download_info.value
            name = download.suggested_filename
            path = download.path()
            content = path.read_text(encoding="utf-8") if path else ""
            file = json.loads(content)
            records = file.get("records", []) if isinstance(file, dict) else []
            if not name.startswith("aethera-records-"):
                problems.append(f"the file has an unexpected name: {name}")
            if file.get("kind") != "aethera-record-set":
                problems.append(f"the file is not a record set: {str(file)[:120]}")
            if len(records) != 1:
                problems.append(f"the saved file holds {len(records)} record(s), not 1")
            elif records[0].get("profile", {}).get("explorer") != "Sam":
                problems.append("the saved record is not the learner on the device")
            print(f"file: {name}, {len(records)} record(s), kind {file.get('kind')}")
        except Exception as exc:  # noqa: BLE001 - name the failure
            problems.append(f"the record file did not save: {str(exc).splitlines()[0][:160]}")

        # The work must stay playable while the save is refused.
        page.goto(f"{BASE}/quest/math", wait_until="load")
        try:
            page.wait_for_function("() => document.body.innerText.includes('Question 1 of 10')", timeout=25000)
            print("mission after a refused save: question 1 dealt")
        except Exception as exc:  # noqa: BLE001
            problems.append(f"the mission stopped working: {str(exc).splitlines()[0][:160]}")

        # 360 px: the strip must not push the page sideways.
        page.set_viewport_size({"width": 360, "height": 800})
        page.wait_for_timeout(300)
        overflow = page.evaluate("() => document.documentElement.scrollWidth - document.documentElement.clientWidth")
        print(f"sideways scroll at 360 px: {overflow} px")
        if overflow > 1:
            problems.append(f"the warning pushes the page {overflow} px sideways at 360 px")
    context.close()

    # 4: a storage that accepts writes must show no warning.
    context = browser.new_context(viewport={"width": 1280, "height": 900})
    context.add_init_script(SEED)
    page = context.new_page()
    page.on("pageerror", lambda e: errors.append(f"pageerror: {e}"))
    page.goto(f"{BASE}/", wait_until="load")
    page.wait_for_function("() => /Aethera/.test(document.body.innerText)", timeout=20000)
    page.wait_for_timeout(400)
    if page.get_by_role("alert").count():
        problems.append("the warning shows even though the write succeeded")
    else:
        print("normal load: no warning")
    context.close()
    browser.close()

if server:
    server.shutdown()

print()
print(f"base: {BASE}")
print(f"console and page errors: {errors[:6] if errors else 'none'}")
if problems or errors:
    for problem in problems:
        print("FAIL:", problem)
    raise SystemExit(1)
print("a refused save is announced, the record file saves, and the mission still plays")
