"""Takes the README screenshots for Home, /mastery and /challenge.

The README says the gallery is the running build, not a mockup. These three
screens changed (Home gained the daily board, and the two pages are new), so
this script seeds one learner, loads the built copy and writes the three PNGs
at the same width as the rest of the gallery.

The learner is a local seed: 120 answers this week across five labs, 106 of them
right, nine misses in the queue, six 20-minute blocks and 6,925 XP. Every number
on the screens comes from that record, and nothing leaves the device.

Requires Python 3 with Playwright. Run `bun run build` first, with the sub-path
base the site is published under:

    MSYS2_ENV_CONV_EXCL='VITE_BASE' VITE_BASE=/Aethera-Academy/ bun run build
    python scripts/shoot-readme.py

Options (environment variables):
    BASE_URL  app root to shoot instead of the local dist/client copy
"""

from __future__ import annotations

import os
import re

from playwright.sync_api import sync_playwright

from built_copy import serve_built_copy

SHOTS = {
    "home": "docs/screenshots/home.png",
    "mastery": "docs/screenshots/mastery.png",
    "challenge": "docs/screenshots/challenge.png",
}

# Maya, grades 6-8, the same learner the rest of the gallery shows: 120 answers
# this week (106 right) across five labs, nine misses queued, six blocks.
SEED = """(() => {
  const now = Date.now()
  const day = 86400000
  const plans = [
    ['math', ['frac', 'mul', 'pct', 'place', 'dec'], 30, 24],
    ['reading', ['main', 'infer', 'idiom', 'syn'], 25, 23],
    ['science', ['force', 'spd', 'earth', 'chem'], 22, 19],
    ['social', ['cap', 'region', 'pres'], 25, 22],
    ['money', ['int', 'disc', 'unit'], 18, 18],
  ]
  const answers = []
  let n = 0
  for (const [subject, families, total, correct] of plans) {
    for (let i = 0; i < total; i += 1) {
      const at = now - (i % 6) * day - 3600000 - i * 60000
      answers.push({
        id: `seed-${subject}-${i}`,
        subject,
        family: families[i % families.length],
        standard: 'Seed',
        prompt: 'Seed answer',
        correct: i < correct,
        xp: 5,
        at,
      })
      n += 1
    }
  }
  const review = [
    ['math', 2], ['science', 2], ['social', 2], ['money', 2], ['reading', 1],
  ].flatMap(([subject, count]) =>
    Array.from({ length: count }, (_, i) => ({
      id: `seed-miss-${subject}-${i}`,
      subject,
      at: now - (i + 1) * 3600000,
    })),
  )
  const sessionLog = Array.from({ length: 6 }, (_, i) => ({
    at: now - i * day - 7200000,
    seconds: 1650,
    subject: ['math', 'reading', 'science', 'social', 'money', 'math'][i],
    score: 8,
    total: 10,
  }))
  localStorage.setItem('aethera-academy/v5', JSON.stringify({
    version: 5,
    pin: '2026',
    learners: [{
      id: 'l1',
      profile: { explorer: 'Maya', ageBand: '6-8', stateCode: 'US', createdAt: 1 },
      xp: 6925,
      streak: 6,
      longestStreak: 6,
      lastDay: new Date().toISOString().slice(0, 10),
      sessions: 12,
      sessionLog,
      answers,
      review,
      voice: { autoRead: false },
    }],
    activeId: 'l1',
    voice: { autoRead: false },
  }))
  window.__seedCount = n
})()"""

server = None
BASE = os.environ.get("BASE_URL", "").rstrip("/")
if not BASE:
    BASE, server = serve_built_copy()
    print(f"serving dist/client at {BASE}")

errors: list[str] = []
problems: list[str] = []

with sync_playwright() as p:
    try:
        browser = p.chromium.launch(channel="msedge", headless=True)
    except Exception as error:  # Edge may not be installed
        print(f"note: Edge unavailable ({error}); checking bundled Chromium instead")
        browser = p.chromium.launch(headless=True)
    context = browser.new_context(viewport={"width": 1440, "height": 939}, device_scale_factor=1)
    context.add_init_script(SEED)
    page = context.new_page()
    page.on("pageerror", lambda e: errors.append(f"pageerror: {e}"))
    page.on(
        "console",
        lambda m: errors.append(f"console: {m.text}")
        if m.type == "error" and "Failed to load resource" not in m.text
        else None,
    )

    # Home: the daily board and the review queue, at the gallery's height.
    page.goto(f"{BASE}/", wait_until="load")
    page.wait_for_function("() => /Welcome back/.test(document.body.innerText)", timeout=25000)
    page.wait_for_timeout(1500)
    home = page.inner_text("body")
    if "22,026" not in home:
        problems.append("Home does not print the current bank size")
    if "Today's three" not in home and "TODAY'S THREE" not in home:
        problems.append("Home does not show the daily board")
    # Crop just under the review card: the board pushed the footer of that card
    # past the old 939 px height, and a card cut in half reads as a broken page.
    review = page.get_by_role("link", name=re.compile(r"^Review \d+ misses?$"))
    if review.count():
        box = review.first.bounding_box()
        height = int(box["y"] + box["height"] + 28) if box else 939
    else:
        height = 939
    # full_page plus a clip crops past the viewport height, which a plain clip
    # does not: the card below the fold would otherwise be cut off.
    page.screenshot(path=SHOTS["home"], full_page=True, clip={"x": 0, "y": 0, "width": 1440, "height": height})
    print(f"home: board {('TODAY' in home.upper())}, cropped to {height} px")

    # Mastery: the list of skills, their score and the due day.
    page.set_viewport_size({"width": 1440, "height": 900})
    page.goto(f"{BASE}/mastery", wait_until="load")
    page.wait_for_function("() => /What you can do/.test(document.body.innerText)", timeout=25000)
    page.wait_for_timeout(1200)
    mastery = page.inner_text("body")
    if "practice score on this device" not in mastery:
        problems.append("mastery does not say what the score is")
    if page.get_by_role("link", name="Practise").count() == 0:
        problems.append("mastery shows no Practise link")
    # End on a whole skill row, never halfway through one. Measured in the page,
    # because a row that sits below the fold still has a real bottom edge.
    height = int(
        page.evaluate(
            """() => {
                const rows = [...document.querySelectorAll('main li')];
                const row = rows[3] || rows[rows.length - 1];
                if (!row) return 900;
                return Math.round(row.getBoundingClientRect().bottom + window.scrollY + 12);
            }"""
        )
    )
    page.screenshot(path=SHOTS["mastery"], full_page=True, clip={"x": 0, "y": 0, "width": 1440, "height": height})
    print(f"mastery: {page.get_by_role('link', name='Practise').count()} skills listed, {height} px")

    # Challenge: a real question from today's five, unanswered.
    page.goto(f"{BASE}/challenge", wait_until="load")
    page.wait_for_function("() => /Household challenge/i.test(document.body.innerText)", timeout=25000)
    page.get_by_role("button", name=re.compile(r"^Start today.s five$")).first.click()
    page.wait_for_function("() => /1\\/5/.test(document.body.innerText)", timeout=20000)
    # The pointer rests where the start button was, and that sits over option 1:
    # its hover style would look like a chosen answer in a still image.
    page.mouse.move(4, 4)
    page.wait_for_timeout(600)
    page.screenshot(path=SHOTS["challenge"])
    print("challenge: question 1 on screen")

    context.close()
    browser.close()

if server:
    server.shutdown()

print()
for key, path in SHOTS.items():
    if not os.path.exists(path):
        problems.append(f"{key} was not written")
    else:
        print(f"wrote {path} ({os.path.getsize(path)} bytes)")
print(f"console and page errors: {errors[:6] if errors else 'none'}")
if problems or errors:
    for problem in problems:
        print("FAIL:", problem)
    raise SystemExit(1)
print("the three README shots match the current build")
