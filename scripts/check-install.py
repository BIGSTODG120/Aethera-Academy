"""Checks that the academy can actually be put on a home screen.

An iPhone installs from Safari's Share sheet and reads `apple-touch-icon`, not
the manifest. A missing 180x180 icon, a link that points at the wrong file, or
no launch tags still shows the menu item but gives a blank tile or a page in a
browser chrome. None of that fails a build, so this gate reads both sides:

- `public/manifest.webmanifest` against the files that ship beside it: name,
  short name, id, start URL, scope, standalone display, and a square, opaque
  PNG for every declared size;
- the built `index.html`: an absolute 180x180 touch icon that exists, the
  manifest link, and the three Apple launch tags;
- the app itself in a browser: the iPhone card names Share then Add to Home
  Screen, a browser offer opens the real prompt, an installed launch says it is
  on the home screen, and the service worker is registered.

Runs against `dist/client` (run `bun run build` first). No network.

    python scripts/check-install.py
"""

from __future__ import annotations

import json
import os
import re
import struct
import sys

from built_copy import serve_built_copy, DIST
from playwright.sync_api import sync_playwright

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
BASE_PATH = ""


def fail(message: str) -> None:
    failures.append(message)


def png_size(path: str) -> tuple[int, int, int]:
    """Width, height and colour type, from the PNG header."""
    with open(path, "rb") as handle:
        header = handle.read(26)
    if header[:8] != b"\x89PNG\r\n\x1a\n" or header[12:16] != b"IHDR":
        raise ValueError("not a PNG")
    width, height = struct.unpack(">II", header[16:24])
    return width, height, header[25]


failures: list[str] = []

if not os.path.exists(os.path.join(DIST, "index.html")):
    sys.exit("no dist/client/index.html — run `bun run build` first")

manifest_path = os.path.join(ROOT, "public", "manifest.webmanifest")
manifest = json.load(open(manifest_path, encoding="utf-8"))

for field in ("name", "short_name", "id", "start_url", "scope", "display", "theme_color", "background_color", "lang"):
    if not manifest.get(field):
        fail(f"manifest has no {field}")
if manifest.get("display") != "standalone":
    fail(f"manifest display is {manifest.get('display')!r}, want 'standalone'")
if "standalone" not in manifest.get("display_override", []):
    fail("manifest display_override does not keep standalone")
if manifest.get("prefer_related_applications") is not False:
    fail("manifest does not set prefer_related_applications to false")
if not isinstance(manifest.get("icons"), list) or not manifest["icons"]:
    fail("manifest has no icons")
else:
    declared = {(icon.get("sizes"), icon.get("purpose", "any")) for icon in manifest["icons"]}
    for size, purpose in (("180x180", "any"), ("192x192", "any"), ("512x512", "any"), ("512x512", "maskable")):
        if (size, purpose) not in declared:
            fail(f"manifest has no {size} {purpose} icon")
    for icon in manifest["icons"]:
        source = icon.get("src", "")
        path = os.path.join(ROOT, "public", os.path.basename(source))
        if not os.path.exists(path):
            fail(f"manifest icon {source} is missing from public/")
            continue
        try:
            width, height, colour = png_size(path)
        except ValueError:
            fail(f"{source} is not a PNG")
            continue
        want = icon.get("sizes", "")
        if f"{width}x{height}" != want:
            fail(f"{source} is {width}x{height}, the manifest says {want}")
        if colour in (4, 6):
            fail(f"{source} has an alpha channel; a home-screen tile needs an opaque PNG")
        shipped = os.path.join(DIST, os.path.basename(source))
        if not os.path.exists(shipped):
            fail(f"{source} is not in the built copy")

html = open(os.path.join(DIST, "index.html"), encoding="utf-8").read()

touch = re.findall(r'<link\s+rel="apple-touch-icon"[^>]*>', html)
if not touch:
    fail("built index.html has no apple-touch-icon")
else:
    wanted = next((tag for tag in touch if 'sizes="180x180"' in tag), None)
    if wanted is None:
        fail(f"apple-touch-icon is not declared at 180x180: {touch}")
    else:
        href = re.search(r'href="([^"]*)"', wanted)
        if not href or not href.group(1).endswith("icon-180.png"):
            fail(f"the 180x180 touch icon points at {href.group(1) if href else 'nothing'}")
        elif not os.path.exists(os.path.join(DIST, "icon-180.png")):
            fail("icon-180.png is not in the built copy")

for pattern, label in (
    (r'<link\s+rel="manifest"\s+href="[^"]*manifest\.webmanifest"', "manifest link"),
    (r'<meta\s+name="apple-mobile-web-app-capable"\s+content="yes"', "apple-mobile-web-app-capable"),
    (r'<meta\s+name="apple-mobile-web-app-title"\s+content="[^"]+"', "apple-mobile-web-app-title"),
    (r'<meta\s+name="apple-mobile-web-app-status-bar-style"\s+content="[^"]+"', "apple-mobile-web-app-status-bar-style"),
    (r'<meta\s+name="theme-color"\s+content="[^"]+"', "theme-color"),
):
    if not re.search(pattern, html):
        fail(f"built index.html has no {label}")

SEED = """(() => {
  if (localStorage.getItem('aethera-academy/v5')) return
  localStorage.setItem('aethera-academy/v5', JSON.stringify({
    version: 5,
    pin: '2026',
    activeId: 'l1',
    learners: [{
      id: 'l1',
      profile: { explorer: 'Maya', ageBand: '6-8', stateCode: 'US', createdAt: 1 },
      xp: 0, streak: 0, longestStreak: 0, lastDay: '', sessions: 0,
      sessionLog: [], answers: [], review: [], voice: { autoRead: false },
    }],
    voice: { autoRead: false },
  }))
})()"""

base, server = serve_built_copy()
BASE_PATH = base
seen: list[str] = []

with sync_playwright() as p:
    try:
        browser = p.chromium.launch(channel="msedge", headless=True)
    except Exception as error:  # Edge may not be installed
        print(f"note: Edge unavailable ({error}); checking bundled Chromium instead")
        browser = p.chromium.launch(headless=True)

    # A phone: the card must name the two taps, because iOS has no prompt.
    phone = p.devices["iPhone 13"]
    iphone = browser.new_context(**phone)
    iphone.add_init_script(SEED)
    page = iphone.new_page()
    page.goto(f"{base}/", wait_until="load")
    page.wait_for_function("() => /Welcome back/.test(document.body.innerText)", timeout=25000)
    # innerText reports the rendered case, and the label is styled uppercase.
    text = page.inner_text("body").lower()
    for line in ("take it with you", "add it to your home screen", "tap share, then add to home screen"):
        if line not in text:
            fail(f"the iPhone home screen does not say {line!r}")
    if page.get_by_role("button", name="Put it on the home screen").count():
        fail("the iPhone card offers a button Safari cannot open")
    seen.append("iPhone: Share then Add to Home Screen")
    iphone.close()

    # Launched from the icon: it must say so, not keep asking.
    installed = browser.new_context(**phone)
    installed.add_init_script(SEED)
    installed.add_init_script("Object.defineProperty(navigator, 'standalone', { get: () => true })")
    page = installed.new_page()
    page.goto(f"{base}/", wait_until="load")
    page.wait_for_function("() => /Welcome back/.test(document.body.innerText)", timeout=25000)
    if "It is on your home screen." not in page.inner_text("body"):
        fail("an installed launch does not say it is on the home screen")
    seen.append("installed launch: says it is on the home screen")
    installed.close()

    # A browser with a real install offer: the button must open that prompt.
    desktop = browser.new_context(viewport={"width": 1440, "height": 900})
    desktop.add_init_script(SEED)
    page = desktop.new_page()
    page.goto(f"{base}/", wait_until="load")
    page.wait_for_function("() => /Welcome back/.test(document.body.innerText)", timeout=25000)
    page.evaluate(
        """() => {
            window.__prompted = false
            const event = new Event('beforeinstallprompt')
            event.prompt = () => { window.__prompted = true; return Promise.resolve() }
            event.userChoice = Promise.resolve({ outcome: 'accepted', platform: 'test' })
            window.dispatchEvent(event)
        }"""
    )
    button = page.get_by_role("button", name="Put it on the home screen")
    button.wait_for(timeout=5000)
    button.click()
    page.wait_for_function("() => window.__prompted === true", timeout=5000)
    seen.append("browser offer: the button opened the install prompt")

    # Installable means registered and in control: Chrome only offers the
    # install button when the worker answers the page's own requests.
    page.wait_for_function(
        "async () => Boolean(await navigator.serviceWorker.getRegistration())", timeout=20000
    )
    page.reload(wait_until="load")
    page.wait_for_function("() => Boolean(navigator.serviceWorker.controller)", timeout=20000)
    response = page.request.get(f"{base}/manifest.webmanifest")
    if response.status != 200:
        fail(f"manifest is served with status {response.status}")
    landed = json.loads(response.text())
    if landed.get("display") != "standalone":
        fail(f"served manifest display is {landed.get('display')!r}")
    start = landed.get("start_url", "")
    scope = landed.get("scope", "")
    shell = page.request.get(f"{base}/{start.lstrip('./')}")
    if shell.status != 200:
        fail(f"start_url {start!r} answers {shell.status}")
    if scope and not scope.startswith("./"):
        fail(f"scope {scope!r} is not relative to the manifest")
    seen.append("service worker in control, manifest served, start_url opens the shell")

    # A small Android phone: the same card must fit and the button must be
    # tappable without a sideways scroll.
    small = browser.new_context(viewport={"width": 360, "height": 640}, is_mobile=True, has_touch=True)
    small.add_init_script(SEED)
    page = small.new_page()
    page.goto(f"{base}/", wait_until="load")
    page.wait_for_function("() => /Welcome back/.test(document.body.innerText)", timeout=25000)
    page.evaluate(
        """() => {
            const event = new Event('beforeinstallprompt')
            event.prompt = () => Promise.resolve()
            event.userChoice = Promise.resolve({ outcome: 'accepted', platform: 'test' })
            window.dispatchEvent(event)
        }"""
    )
    page.get_by_role("button", name="Put it on the home screen").wait_for(timeout=5000)
    wide = page.evaluate("() => document.documentElement.scrollWidth > document.documentElement.clientWidth + 1")
    if wide:
        fail("a 360 px Android phone scrolls sideways with the install card on Home")
    seen.append("360 px Android: card fits, install button is there")
    small.close()

    desktop.close()
    browser.close()

server.shutdown()

for line in seen:
    print(f"ok {line}")

if failures:
    for line in failures:
        print(f"FAIL {line}")
    sys.exit(1)

print(f"install: iPhone steps, one prompt, launch tags and a registered worker at {BASE_PATH}")
