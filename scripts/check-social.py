"""Checks that a shared link shows the card, and that both pictures tell the truth.

Reads the built copy in dist/client (run `bun run build` first) and requires:

- every Open Graph and Twitter tag a preview card needs, filled in;
- an absolute https og:image, so a crawler that never loads the page scripts
  still finds the picture;
- that picture on disk, exactly 1200x630, not over the 5 MB crawler limit;
- the picture listed in the service worker's precache list;
- the same numbers the app prints in the tags, on the card and on the
  infographic, read from the bank itself (`scripts/print-claims.ts`);
- both drawn pages carrying tokens instead of typed numbers, so the next render
  cannot copy a number that has moved;
- the numbers stamped into both PNGs when they were drawn matching the bank
  now: a picture drawn before a bank change fails here instead of shipping.

It reads files and asks bun for the bank size: no network, no account, no
browser.

    python scripts/check-social.py
"""

from __future__ import annotations

import os
import re
import struct
import sys

from claims import claims, fields, stamps

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
DIST = os.path.join(ROOT, "dist", "client")
HTML = os.path.join(DIST, "index.html")

SITE = "https://bigstodg120.github.io/Aethera-Academy/"
IMAGE = "og-card-2.png"
CARD = (1200, 630)
MAX_BYTES = 5 * 1024 * 1024

# The pages that draw a picture of the numbers, and the picture each one makes.
DRAWN = [
    ("docs/social-card.html", os.path.join(DIST, IMAGE), CARD),
    ("docs/infographic.html", os.path.join(ROOT, "docs", "infographic.png"), (2400, 3000)),
]

values = fields()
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


# tag name -> what the tag must say; a URL must match exactly, other text is
# searched, so a description may be reworded as long as it still carries the
# bank's numbers.
REQUIRED = {
    ("property", "og:type"): "website",
    ("property", "og:site_name"): "Aethera Academy",
    ("property", "og:title"): "never asks for your email",
    ("property", "og:description"): values["QUESTIONS"],
    ("property", "og:url"): SITE,
    ("property", "og:image"): SITE + IMAGE,
    ("property", "og:image:width"): str(CARD[0]),
    ("property", "og:image:height"): str(CARD[1]),
    ("property", "og:image:alt"): values["QUESTIONS"],
    ("name", "twitter:card"): "summary_large_image",
    ("name", "twitter:title"): "never asks for your email",
    ("name", "twitter:description"): values["QUESTIONS"],
    ("name", "twitter:image"): SITE + IMAGE,
    ("name", "twitter:image:alt"): values["QUESTIONS"],
}

for (kind, key), want in REQUIRED.items():
    found = tag(kind, key)
    if found is None:
        failures.append(f"missing {kind}={key}")
        continue
    if want in (SITE, SITE + IMAGE):
        if found != want:
            failures.append(f"{kind}={key} is {found!r}, want {want!r}")
    elif want not in found:
        failures.append(f"{kind}={key} does not say {want!r}: {found!r}")

canonical = re.search(r'<link\s+rel="canonical"\s+href="([^"]*)"', html)
if not canonical:
    failures.append("missing rel=canonical")
elif canonical.group(1) != SITE:
    failures.append(f"canonical is {canonical.group(1)!r}, want {SITE!r}")

for page, picture, size in DRAWN:
    # The source must ask for the numbers, not carry a copy of them.
    path = os.path.join(ROOT, page)
    if not os.path.exists(path):
        failures.append(f"{page} is missing")
    else:
        source = open(path, encoding="utf-8").read()
        for token in ("{{QUESTIONS}}", "{{LABS}}", "{{PROJECTS}}"):
            if token not in source:
                failures.append(f"{page} does not carry {token}")
        if values["QUESTIONS"] in source:
            failures.append(f"{page} types {values['QUESTIONS']}; use the token instead")

    if not os.path.exists(picture):
        failures.append(f"{os.path.relpath(picture, ROOT)} is missing")
        continue
    with open(picture, "rb") as handle:
        header = handle.read(24)
    if header[:8] != b"\x89PNG\r\n\x1a\n":
        failures.append(f"{os.path.relpath(picture, ROOT)} is not a PNG")
        continue
    drawn = struct.unpack(">II", header[16:24])
    if drawn != size:
        failures.append(f"{os.path.relpath(picture, ROOT)} is {drawn[0]}x{drawn[1]}, want {size[0]}x{size[1]}")
    on_disk = os.path.getsize(picture)
    if on_disk > MAX_BYTES:
        failures.append(f"{os.path.relpath(picture, ROOT)} is {on_disk:,} bytes, over the 5 MB limit")

    # The picture cannot be read for its number, so it records the number it was
    # drawn with. A mismatch is a picture older than the bank.
    marks = stamps(picture)
    if not marks:
        failures.append(f"{os.path.relpath(picture, ROOT)} carries no claim stamp: re-run its shoot script")
    else:
        for key, claim in (("bank", "QUESTIONS"), ("labs", "LABS"), ("projects", "PROJECTS")):
            if marks.get(key) != values[claim]:
                failures.append(
                    f"{os.path.relpath(picture, ROOT)} was drawn with {key}={marks.get(key)!r}, "
                    f"the bank now says {values[claim]!r}: re-run its shoot script"
                )
        if marks.get("source") != page:
            failures.append(f"{os.path.relpath(picture, ROOT)} was stamped by {marks.get('source')!r}, want {page!r}")

    print(f"{os.path.relpath(picture, ROOT)}: {drawn[0]}x{drawn[1]}, {on_disk:,} bytes, stamped {marks.get('bank')}")

    if picture.endswith(IMAGE):
        sw = os.path.join(DIST, "sw.js")
        if os.path.exists(sw) and IMAGE not in open(sw, encoding="utf-8").read():
            failures.append(f"{IMAGE} is not in the service worker precache")

# The card is a picture, so the words on it are read from the page that drew it.
words = open(os.path.join(ROOT, "docs", "social-card.html"), encoding="utf-8").read()
for token, value in values.items():
    words = words.replace("{{" + token + "}}", value)
plain = re.sub(r"<[^>]+>", " ", words)
plain = plain.replace("&ndash;", "-").replace("&middot;", "·")
plain = re.sub(r"\s+", " ", plain)
for claim in (
    values["QUESTIONS"],
    values["LABS"],
    values["PROJECTS"],
    f"{values['ACCOUNTS']} accounts",
    "never asks",
    "bigstodg120.github.io/Aethera-Academy",
):
    if claim not in plain:
        failures.append(f"the card does not say {claim!r}")

if failures:
    for line in failures:
        print(f"FAIL {line}")
    sys.exit(1)

print(f"link card: {claims()['questions']} questions from the bank, every tag filled, both pictures stamped and current")
