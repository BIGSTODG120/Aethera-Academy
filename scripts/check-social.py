"""Checks that a shared link from the built site shows the card, not a bare URL.

Reads the built copy in dist/client (run `bun run build` first) and requires:

- every Open Graph and Twitter tag a preview card needs, filled in;
- an absolute https og:image, so a crawler that never loads the page scripts
  still finds the picture;
- that picture on disk, exactly 1200x630, not over the 5 MB crawler limit;
- the picture listed in the service worker's precache list, so an install keeps
  the old card if the file name is ever changed;
- the same four numbers the site prints, and the live URL, on the card itself.

It reads files only: no network, no account, no browser.

    python scripts/check-social.py
"""

from __future__ import annotations

import os
import re
import struct
import sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
DIST = os.path.join(ROOT, "dist", "client")
HTML = os.path.join(DIST, "index.html")

SITE = "https://bigstodg120.github.io/Aethera-Academy/"
IMAGE = "og-card.png"
WIDTH, HEIGHT = 1200, 630
MAX_BYTES = 5 * 1024 * 1024

# tag name -> what the tag must contain, when the value is not a URL
REQUIRED = {
    ("property", "og:type"): "website",
    ("property", "og:site_name"): "Aethera Academy",
    ("property", "og:title"): "never asks for your email",
    ("property", "og:description"): "22,455",
    ("property", "og:url"): SITE,
    ("property", "og:image"): SITE + IMAGE,
    ("property", "og:image:width"): str(WIDTH),
    ("property", "og:image:height"): str(HEIGHT),
    ("property", "og:image:alt"): "questions",
    ("name", "twitter:card"): "summary_large_image",
    ("name", "twitter:title"): "never asks for your email",
    ("name", "twitter:description"): "22,455",
    ("name", "twitter:image"): SITE + IMAGE,
    ("name", "twitter:image:alt"): "questions",
}

failures: list[str] = []

if not os.path.exists(HTML):
    sys.exit("no dist/client/index.html — run `bun run build` first")

html = open(HTML, encoding="utf-8").read()


def tag(kind: str, key: str) -> str | None:
    match = re.search(
        rf'<meta\s+{kind}="{re.escape(key)}"\s+content="([^"]*)"', html
    ) or re.search(
        rf'<meta\s+content="([^"]*)"\s+{kind}="{re.escape(key)}"', html
    )
    return match.group(1) if match else None


for (kind, key), want in REQUIRED.items():
    found = tag(kind, key)
    if found is None:
        failures.append(f"missing {kind}={key}")
        continue
    if kind == "property" and key == "og:image" and not found.startswith("https://"):
        failures.append(f"og:image is not absolute: {found}")
    if want == SITE or want == SITE + IMAGE:
        if found != want:
            failures.append(f"{kind}={key} is {found!r}, want {want!r}")
    elif want not in found:
        failures.append(f"{kind}={key} does not say {want!r}: {found!r}")

canonical = re.search(r'<link\s+rel="canonical"\s+href="([^"]*)"', html)
if not canonical:
    failures.append("missing rel=canonical")
elif canonical.group(1) != SITE:
    failures.append(f"canonical is {canonical.group(1)!r}, want {SITE!r}")

png = os.path.join(DIST, IMAGE)
if not os.path.exists(png):
    failures.append(f"{IMAGE} is not in the build")
else:
    with open(png, "rb") as handle:
        header = handle.read(24)
    if header[:8] != b"\x89PNG\r\n\x1a\n":
        failures.append(f"{IMAGE} is not a PNG")
    else:
        size = struct.unpack(">II", header[16:24])
        if size != (WIDTH, HEIGHT):
            failures.append(f"{IMAGE} is {size[0]}x{size[1]}, want {WIDTH}x{HEIGHT}")
    on_disk = os.path.getsize(png)
    if on_disk > MAX_BYTES:
        failures.append(f"{IMAGE} is {on_disk:,} bytes, over the 5 MB limit")
    print(f"{IMAGE}: {size[0]}x{size[1]}, {on_disk:,} bytes")

    sw = os.path.join(DIST, "sw.js")
    if os.path.exists(sw):
        precache = open(sw, encoding="utf-8").read()
        if IMAGE not in precache:
            failures.append(f"{IMAGE} is not in the service worker precache")

# The card is a picture, so its words are read from the source that drew it.
source = os.path.join(ROOT, "docs", "social-card.html")
if not os.path.exists(source):
    failures.append("docs/social-card.html is missing")
else:
    words = open(source, encoding="utf-8").read()
    plain = re.sub(r"<[^>]+>", " ", words)
    plain = plain.replace("&ndash;", "-").replace("&middot;", "·")
    # Tags sit between a number and its label, so runs of space are collapsed
    # before the words are looked for.
    plain = re.sub(r"\s+", " ", plain)
    for claim in ("22,455", "14", "36", "0 accounts", "never asks", "bigstodg120.github.io/Aethera-Academy"):
        if claim not in plain:
            failures.append(f"the card does not say {claim!r}")

if failures:
    for line in failures:
        print(f"FAIL {line}")
    sys.exit(1)

print("link card: every tag filled, picture 1200x630, precached, claims on the card")
