"""Renders docs/social-card.html to public/og-card.png at 1200x630.

This is the picture a shared link shows: the headline, the four numbers and the
URL, in the same look as the infographic. It is HTML so the words and numbers
stay exact, and this script refuses to write the file unless every claim is on
the page and the PNG is exactly 1200x630 (the size the big preview cards want).

    python scripts/shoot-social.py

Then run `bun run build` so the picture lands in dist/client/ with the meta tags
that point at it.
"""

from __future__ import annotations

import functools
import http.server
import os
import socketserver
import struct
import threading

from playwright.sync_api import sync_playwright

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(ROOT, "public", "og-card.png")
WIDTH, HEIGHT = 1200, 630

# The same four numbers the infographic and the README print.
CLAIMS = [
    ("22,455", "questions"),
    ("14", "labs"),
    ("36", "things to build"),
    ("0", "accounts"),
]

# A shared-card picture has to stay small enough for every crawler to fetch it.
MAX_BYTES = 5 * 1024 * 1024


def png_size(path: str) -> tuple[int, int]:
    """Read width and height from the PNG header, with no image library."""
    with open(path, "rb") as handle:
        header = handle.read(24)
    if header[:8] != b"\x89PNG\r\n\x1a\n":
        raise SystemExit(f"{path} is not a PNG")
    return struct.unpack(">II", header[16:24])


class Quiet(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *args) -> None:  # keep the output to the result lines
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
        page = browser.new_page(viewport={"width": WIDTH, "height": HEIGHT}, device_scale_factor=1)
        errors: list[str] = []
        page.on("pageerror", lambda e: errors.append(str(e)))
        page.goto(f"http://127.0.0.1:{port}/docs/social-card.html", wait_until="load")
        page.evaluate("() => document.fonts.ready")
        page.wait_for_timeout(400)

        # inner_text uppercases the labels through text-transform, and puts a
        # newline between a number and its label, so the two are read apart.
        text = page.inner_text("body").lower()
        missing = [f"{n} {w}" for n, w in CLAIMS if n.lower() not in text or w.lower() not in text]
        # The scroll width catches a headline that spills past the card edge.
        spill = page.evaluate(
            "() => ({ w: document.documentElement.scrollWidth, h: document.documentElement.scrollHeight })"
        )
        if missing or spill["w"] > WIDTH or spill["h"] > HEIGHT:
            browser.close()
            raise SystemExit(
                f"social card problem: missing={missing} size={spill['w']}x{spill['h']} (want {WIDTH}x{HEIGHT})"
            )

        page.screenshot(path=OUT)
        browser.close()

server.shutdown()

size = png_size(OUT)
if size != (WIDTH, HEIGHT):
    raise SystemExit(f"{OUT} is {size[0]}x{size[1]}, want {WIDTH}x{HEIGHT}")
bytes_on_disk = os.path.getsize(OUT)
if bytes_on_disk > MAX_BYTES:
    raise SystemExit(f"{OUT} is {bytes_on_disk:,} bytes, over the {MAX_BYTES:,} limit")

print(f"wrote {OUT} ({bytes_on_disk:,} bytes, {size[0]}x{size[1]})")
if errors:
    raise SystemExit(f"page errors: {errors}")
print("social card rendered with every claim on the page")
