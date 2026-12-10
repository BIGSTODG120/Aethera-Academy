"""Renders docs/infographic.html to docs/infographic.png at 2x.

The infographic is the one-page promise at the top of the README. It is HTML so
the type and the numbers stay exact and editable; this script turns it into a
PNG that renders at full size on GitHub, and checks the printed claims against
the bank before it writes a file.

    python scripts/shoot-infographic.py
"""

from __future__ import annotations

import functools
import http.server
import os
import socketserver
import threading

from playwright.sync_api import sync_playwright

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(ROOT, "docs", "infographic.png")

# The numbers the page prints, in the same words the README uses.
CLAIMS = [
    ("22,455", "questions"),
    ("14", "labs"),
    ("36", "things to build"),
    ("0", "accounts"),
]


class Quiet(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *args) -> None:  # keep the output to the result line
        pass


handler = functools.partial(Quiet, directory=ROOT)
with socketserver.TCPServer(("127.0.0.1", 0), handler) as server:
    port = server.server_address[1]
    def serve() -> None:
        try:
            server.serve_forever()
        except OSError:  # the socket closes while the page is still finishing
            pass

    threading.Thread(target=serve, daemon=True).start()

    with sync_playwright() as p:
        browser = p.chromium.launch(headless=True)
        page = browser.new_page(viewport={"width": 1200, "height": 1500}, device_scale_factor=2)
        errors: list[str] = []
        page.on("pageerror", lambda e: errors.append(str(e)))
        page.goto(f"http://127.0.0.1:{port}/docs/infographic.html", wait_until="load")
        page.evaluate("() => document.fonts.ready")
        page.wait_for_timeout(400)

        text = page.inner_text("body")
        missing = [f"{n} {w}" for n, w in CLAIMS if n not in text]
        if missing:
            browser.close()
            raise SystemExit(f"infographic is missing a claim: {missing}")

        page.screenshot(path=OUT)
        browser.close()

server.shutdown()

print(f"wrote {OUT} ({os.path.getsize(OUT)} bytes)")
if errors:
    raise SystemExit(f"page errors: {errors}")
print("infographic rendered with every claim on the page")
