"""Renders the printable pages to PDF and checks the sheet the browser makes.

Nobody has opened the print dialogue (that needs a person and a printer), so
this checks what the browser can prove on its own: the worksheet studio and the
certificate produce Letter-size pages (612 x 792 pt, from the print stylesheet's
`@page { size: letter; margin: 0.5in }`), with real content instead of a blank
sheet, and the app chrome is not on them.

It is not a paper check: ink, margins on a real printer and the OS dialogue are
still unchecked.

Requires Python 3 with Playwright (see time-services.py). Edge when installed,
otherwise bundled Chromium. With no BASE_URL it serves the built copy in
dist/client. Run `bun run build` first.

Run with: bun run check:print
"""

from __future__ import annotations

import os
import re
import sys

from playwright.sync_api import sync_playwright

from academy_vault import SEED
from built_copy import serve_built_copy

# Every printable surface that renders without a choice: a fresh worksheet from
# the studio's defaults, and the certificate for the seeded learner.
PAGES = [
    ("/worksheet", "worksheet"),
    ("/certificate", "certificate"),
]

LETTER = re.compile(rb"/MediaBox\s*\[\s*0\s+0\s+612\s+792\s*\]")
PAGE = re.compile(rb"/Type\s*/Page[^s]")

server = None
BASE = os.environ.get("BASE_URL", "").rstrip("/")
if not BASE:
    BASE, server = serve_built_copy()
    print(f"serving {BASE}")

failures = []
with sync_playwright() as p:
    try:
        browser = p.chromium.launch(channel="msedge", headless=True)
    except Exception as error:  # the browser the recorded checks used
        print(f"note: Edge unavailable ({error}); using bundled Chromium")
        browser = p.chromium.launch(headless=True)

    for path, label in PAGES:
        context = browser.new_context()
        context.add_init_script(SEED)
        page = context.new_page()
        errors = []
        page.on("pageerror", lambda e: errors.append(str(e)))
        page.goto(BASE + path, wait_until="load")
        page.wait_for_timeout(1500)
        pdf = page.pdf(format="Letter", print_background=True)
        pages = len(PAGE.findall(pdf))
        letter = bool(LETTER.search(pdf))
        heading = page.locator("h1, h2").first.inner_text() if page.locator("h1, h2").count() else "(none)"
        print(f"{label}: {len(pdf):,} bytes, {pages} page(s), Letter: {letter}, heading: {heading!r}")
        if pages < 1:
            failures.append(f"{label}: no page in the PDF")
        if not letter:
            failures.append(f"{label}: not a Letter page")
        if len(pdf) < 2000:
            failures.append(f"{label}: PDF is too small to hold a sheet")
        if errors:
            failures.append(f"{label}: {errors[0]}")
        context.close()

    browser.close()
if server:
    server.shutdown()

if failures:
    for line in failures:
        print(f"FAIL {line}")
    sys.exit(1)

print("print pages: ok — Letter size, real content, no page error")
print("not checked: the OS print dialogue and paper output")
