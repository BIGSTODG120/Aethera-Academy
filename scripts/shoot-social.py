"""Renders docs/social-card.html to public/og-card-2.png at 1200x630.

This is the picture a shared link shows. The page carries tokens, not typed
numbers, and `claims.py` fills them from the bank when the picture is drawn, so
a bank change cannot leave a false count in a published card. The numbers are
also written into the PNG's own metadata, so a card drawn before a bank change
can be caught instead of trusted (`scripts/check-social.py` does the catching).

    python scripts/shoot-social.py

Then run `bun run build` so the picture lands in dist/client/ with the meta tags
that point at it.

When the card is redrawn, give the file a new name and point the tags at it.
Facebook, LinkedIn and X cache a picture by its address, so a new drawing at
the old address never reaches the people who see a shared link.
"""

from __future__ import annotations

import os
import struct

from playwright.sync_api import sync_playwright

from claims import claims, fields, serve_page, stamp

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
PAGE = "docs/social-card.html"
OUT = os.path.join(ROOT, "public", "og-card-2.png")
WIDTH, HEIGHT = 1200, 630

# A shared-card picture has to stay small enough for every crawler to fetch it.
MAX_BYTES = 5 * 1024 * 1024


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
    page = browser.new_page(viewport={"width": WIDTH, "height": HEIGHT}, device_scale_factor=1)
    errors: list[str] = []
    page.on("pageerror", lambda e: errors.append(str(e)))
    page.goto(url, wait_until="load")
    page.evaluate("() => document.fonts.ready")
    page.wait_for_timeout(400)

    # inner_text upper-cases the labels through text-transform and puts a
    # newline between a number and its label, so each number is looked for on
    # its own, and the bank's own count must be the one on the page.
    text = page.inner_text("body").lower()
    missing = [
        claim
        for claim in (numbers["QUESTIONS"], numbers["LABS"], numbers["PROJECTS"])
        if claim.lower() not in text
    ]
    # The scroll width catches a headline that spills past the card edge.
    size = page.evaluate(
        "() => ({ w: document.documentElement.scrollWidth, h: document.documentElement.scrollHeight })"
    )
    if missing or size["w"] > WIDTH or size["h"] > HEIGHT:
        browser.close()
        raise SystemExit(
            f"social card problem: missing={missing} size={size['w']}x{size['h']} (want {WIDTH}x{HEIGHT})"
        )

    page.screenshot(path=OUT)
    browser.close()

server.shutdown()

stamp(OUT, PAGE)
drawn = png_size(OUT)
if drawn != (WIDTH, HEIGHT):
    raise SystemExit(f"{OUT} is {drawn[0]}x{drawn[1]}, want {WIDTH}x{HEIGHT}")
bytes_on_disk = os.path.getsize(OUT)
if bytes_on_disk > MAX_BYTES:
    raise SystemExit(f"{OUT} is {bytes_on_disk:,} bytes, over the {MAX_BYTES:,} limit")

print(f"wrote {OUT} ({bytes_on_disk:,} bytes, {drawn[0]}x{drawn[1]})")
if errors:
    raise SystemExit(f"page errors: {errors}")
print(f"social card drawn from the bank: {claims()['questions']} questions on the page and in the file")
