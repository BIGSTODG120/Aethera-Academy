"""Checks every page the app can show for a word that is not US English.

The bank and the written content are checked in tests/english.test.ts. This
walks the built copy in a browser, so it also reads labels, buttons, aria
labels, alt text, page titles and the document title -- the words a screen
tester never sees in the source.

Words come from scripts/british-spellings.json, the same list the test reads,
so one edit covers both gates.

Runs against dist/client (run `bun run build` first). No network.

    python scripts/check-english.py
"""

from __future__ import annotations

import json
import os
import re
import sys

from built_copy import serve_built_copy, DIST
from playwright.sync_api import sync_playwright

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
PATTERNS = json.load(open(os.path.join(ROOT, "scripts", "british-spellings.json"), encoding="utf-8"))
BAD = re.compile(r"\b(?:" + "|".join(PATTERNS) + r")\b", re.IGNORECASE)

# Every route in src/app/App.tsx that renders without a click.
ROUTES = [
    "/",
    "/welcome",
    "/quest/math",
    "/quest/science",
    "/quest/reading",
    "/quest/social",
    "/quest/money",
    "/quest/cyber",
    "/quest/ai",
    "/quest/health",
    "/quest/engineering",
    "/quest/trades",
    "/quest/debate",
    "/quest/construction",
    "/quest/logistics",
    "/review",
    "/progress",
    "/mastery",
    "/challenge",
    "/play",
    "/services",
    "/curriculum",
    "/flashcards",
    "/games",
    "/games/chess",
    "/builder",
    "/coach",
    "/rewards",
    "/plan",
    "/certificate",
    "/worksheet",
    "/trace",
    "/art",
    "/music",
    "/projects",
    "/session",
    "/parent",
]

SEED = """(() => {
  if (localStorage.getItem('aethera-academy/v5')) return
  localStorage.setItem('aethera-academy/v5', JSON.stringify({
    version: 5,
    pin: '2026',
    activeId: 'l1',
    learners: [{
      id: 'l1',
      profile: { explorer: 'Maya', ageBand: '6-8', stateCode: 'US', createdAt: 1 },
      xp: 6925, streak: 6, longestStreak: 6, lastDay: '', sessions: 12,
      sessionLog: [], answers: [], review: [], voice: { autoRead: false },
    }],
    voice: { autoRead: false },
  }))
})()"""

failures: list[str] = []

if not os.path.exists(os.path.join(DIST, "index.html")):
    sys.exit("no dist/client/index.html — run `bun run build` first")


def where(text: str, match: re.Match[str]) -> str:
    """The word with the ten characters either side, so a fix is obvious."""
    start = max(0, match.start() - 30)
    end = min(len(text), match.end() + 30)
    return " ".join(text[start:end].split())


# The built shell and the manifest are read as text: they are not part of a
# rendered page, and a stale word there is still the first thing a family sees.
for name in ("index.html", "manifest.webmanifest"):
    path = os.path.join(DIST, name)
    if not os.path.exists(path):
        failures.append(f"{name} is missing from the built copy")
        continue
    text = open(path, encoding="utf-8").read()
    for match in BAD.finditer(text):
        failures.append(f"{name}: {match.group(0)!r} — {where(text, match)}")

base, server = serve_built_copy()

with sync_playwright() as p:
    try:
        browser = p.chromium.launch(channel="msedge", headless=True)
    except Exception as error:  # Edge may not be installed
        print(f"note: Edge unavailable ({error}); checking bundled Chromium instead")
        browser = p.chromium.launch(headless=True)
    context = browser.new_context(viewport={"width": 1440, "height": 900})
    context.add_init_script(SEED)
    page = context.new_page()
    # A page that throws is an error a family would also see, so the walk fails
    # on it instead of only reading the words that did render.
    errors: list[str] = []
    page.on("pageerror", lambda error: errors.append(f"pageerror: {error}"))
    page.on(
        "console",
        lambda message: errors.append(f"console: {message.text}")
        if message.type == "error" and "Failed to load resource" not in message.text
        else None,
    )

    for route in ROUTES:
        page.goto(f"{base}{route}", wait_until="load")
        page.wait_for_timeout(500 if route == "/" else 350)
        read = page.evaluate(
            """() => {
                const attributes = []
                for (const node of document.querySelectorAll('[aria-label],[title],[alt],[placeholder],meta[content]')) {
                    for (const name of ['aria-label', 'title', 'alt', 'placeholder', 'content']) {
                        const value = node.getAttribute(name)
                        if (value) attributes.push(value)
                    }
                }
                return { title: document.title, text: document.body.innerText, attributes }
            }"""
        )
        seen: set[str] = set()
        for chunk in [read["title"], read["text"], *read["attributes"]]:
            for match in BAD.finditer(chunk):
                word = match.group(0)
                if word in seen:
                    continue
                seen.add(word)
                failures.append(f"{route}: {word!r} — {where(chunk, match)}")

    browser.close()

if errors:
    for error in errors[:10]:
        failures.append(f"page error: {error}")

server.shutdown()

if failures:
    for line in failures[:40]:
        print(f"FAIL {line}")
    if len(failures) > 40:
        print(f"... and {len(failures) - 40} more")
    sys.exit(1)

print(
    f"english: {len(ROUTES)} pages read clean against {len(PATTERNS)} patterns, "
    "with no page error; the shell and the manifest match"
)
