"""Renders docs/infographic.html to docs/infographic.png at 2x.

The infographic is the one-page promise at the top of the README. The page
carries tokens, not typed numbers, and `claims.py` fills them from the bank when
the picture is drawn, so a bank change cannot leave a false count on the page
that carries the promise. The numbers are written into the PNG's metadata too,
so a picture drawn before a bank change is caught rather than trusted.

    python scripts/shoot-infographic.py

Then run `bun run build` if the site also carries the picture.
"""

from __future__ import annotations

import os
import struct

from playwright.sync_api import sync_playwright

from claims import claims, fields, serve_page, stamp

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
PAGE = "docs/infographic.html"
OUT = os.path.join(ROOT, "docs", "infographic.png")
WIDTH, HEIGHT = 1200, 1500
SCALE = 2


def png_size(path: str) -> tuple[int, int]:
    """Read width and height from the PNG header, with no image library."""
    with open(path, "rb") as handle:
        header = handle.read(24)
    if header[:8] != b"\x89PNG\r\n\x1a\n":
        raise SystemExit(f"{path} is not a PNG")
    return struct.unpack(">II", header[16:24])


numbers = fields()
print(
    f"claims from the bank: {numbers['QUESTIONS']} questions, {numbers['LABS']} labs, "
    f"{numbers['PROJECTS']} things to build, {numbers['ACCOUNTS']} accounts"
)

url, server = serve_page(PAGE)
with sync_playwright() as p:
    browser = p.chromium.launch(headless=True)
    page = browser.new_page(viewport={"width": WIDTH, "height": HEIGHT}, device_scale_factor=SCALE)
    errors: list[str] = []
    page.on("pageerror", lambda e: errors.append(str(e)))
    page.goto(url, wait_until="load")
    page.evaluate("() => document.fonts.ready")
    page.wait_for_timeout(400)

    text = page.inner_text("body").lower()
    missing = [
        claim
        for claim in (numbers["QUESTIONS"], numbers["LABS"], numbers["PROJECTS"])
        if claim.lower() not in text
    ]
    if missing:
        browser.close()
        raise SystemExit(f"infographic is missing a claim: {missing}")

    page.screenshot(path=OUT)
    browser.close()

server.shutdown()

stamp(OUT, PAGE)
drawn = png_size(OUT)
if drawn != (WIDTH * SCALE, HEIGHT * SCALE):
    raise SystemExit(f"{OUT} is {drawn[0]}x{drawn[1]}, want {WIDTH * SCALE}x{HEIGHT * SCALE}")

print(f"wrote {OUT} ({os.path.getsize(OUT):,} bytes, {drawn[0]}x{drawn[1]})")
if errors:
    raise SystemExit(f"page errors: {errors}")
print(f"infographic drawn from the bank: {claims()['questions']} questions on the page and in the file")
