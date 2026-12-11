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
from claims import COUNT_SHOTS, fields, stamp

SHOTS = {
    "home": "docs/screenshots/home.png",
    "mastery": "docs/screenshots/mastery.png",
    "challenge": "docs/screenshots/challenge.png",
    "review": "docs/screenshots/review-queue.png",
    "quest": "docs/screenshots/quest.png",
    "question": "docs/screenshots/question.png",
    "session": "docs/screenshots/session-block.png",
    "progress": "docs/screenshots/progress.png",
    "parent": "docs/screenshots/parent.png",
    "certificate": "docs/screenshots/certificate.png",
    "map": "docs/screenshots/curriculum-map.png",
    "services": "docs/screenshots/services.png",
    "one-academy": "docs/screenshots/one-academy.png",
    "worksheet": "docs/screenshots/worksheet-studio.png",
    "practice-print": "docs/screenshots/practice-print.png",
    "mobile": "docs/screenshots/mobile-home.png",
    "art": "docs/screenshots/art-studio.png",
    "music": "docs/screenshots/music-lab.png",
    "trace": "docs/screenshots/trace-lab.png",
    "missions": "docs/screenshots/missions.png",
    "plan": "docs/screenshots/grade-plans.png",
    "spotlight": "docs/screenshots/project-spotlight.png",
    "games": "docs/screenshots/games-hub.png",
    "core": "docs/screenshots/core-skills.png",
    "build-shelf": "docs/screenshots/learn-build.png",
    "word-builder": "docs/screenshots/word-builder.png",
    "rewards": "docs/screenshots/rewards.png",
    "coach": "docs/screenshots/coach-personal.png",
}

# Maya, grades 6-8, the same learner the rest of the gallery shows: 120 answers
# this week (106 right) across five labs, nine misses queued, six blocks.
SEED = """(() => {
  // An init script runs on every navigation. Seed once, so the missions played
  // for the review shot are still in the vault when the queue is opened.
  if (localStorage.getItem('aethera-academy/v5')) return
  const now = Date.now()
  const day = 86400000
  // Real-looking prompts, so the parent corner's "missed lately" list does not
  // show placeholder text in a screenshot.
  const prompts = {
    math: 'What is the perimeter of a rectangle 15 m by 18 m?',
    reading: 'Which word means the same as "brief"?',
    science: 'A train moves at 110 km/h for 6 hours. How far does it travel?',
    social: 'Which of these states is in the West region?',
    money: 'What is 15% of $60?',
  }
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
        prompt: prompts[subject],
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
      // The app counts days on the local clock, so the streak day must be local
      // too, or a UTC evening reads as yesterday and the streak drops to 1.
      lastDay: `${new Date().getFullYear()}-${String(new Date().getMonth() + 1).padStart(2, '0')}-${String(new Date().getDate()).padStart(2, '0')}`,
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

# Each count shot is checked for the current number as it is taken, then
# stamped with the bank it was shot against.
PRINTS_COUNT = set(COUNT_SHOTS)
printed: dict[str, bool] = {}


def shoot(page, key: str, **kwargs) -> None:
    """Take one gallery shot, and note whether it prints the bank size."""
    page.screenshot(path=SHOTS[key], **kwargs)
    printed[key] = fields()["QUESTIONS"] in page.inner_text("body")


def play_mission(page, lab: str) -> None:
    """Answer a ten-question mission, first option each time."""
    page.goto(f"{BASE}/quest/{lab}", wait_until="load")
    page.wait_for_function("() => document.body.innerText.includes('Question 1 of 10')", timeout=25000)
    for index in range(10):
        # A key press goes to whatever has focus; a leftover control from the
        # previous page would swallow it, so drop focus first.
        page.evaluate("document.activeElement && document.activeElement.blur()")
        page.keyboard.press("1")
        page.wait_for_function("() => /correct|not quite/i.test(document.body.innerText)", timeout=20000)
        print(f"  {lab}: answered {index + 1}/10")
        page.evaluate("document.activeElement && document.activeElement.blur()")
        page.keyboard.press("Enter")
        if index < 9:
            page.wait_for_function(f"() => document.body.innerText.includes('Question {index + 2} of 10')", timeout=20000)
            page.evaluate("document.activeElement && document.activeElement.blur()")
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
    if fields()["QUESTIONS"] not in home:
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
    shoot(page, "home", full_page=True, clip={"x": 0, "y": 0, "width": 1440, "height": height})
    print(f"home: board {('TODAY' in home.upper())}, cropped to {height} px")

    # Challenge: a real question from today's five, unanswered.
    page.goto(f"{BASE}/challenge", wait_until="load")
    page.wait_for_function("() => /Household challenge/i.test(document.body.innerText)", timeout=25000)
    page.get_by_role("button", name=re.compile(r"^Start today.s five$")).first.click()
    page.wait_for_function("() => /1\\/5/.test(document.body.innerText)", timeout=20000)
    # The pointer rests where the start button was, and that sits over option 1:
    # its hover style would look like a chosen answer in a still image.
    page.mouse.move(4, 4)
    page.wait_for_timeout(600)
    shoot(page, "challenge")
    print("challenge: question 1 on screen")

    # The review queue, a mission, a real answer and the 20-minute block: the
    # screens a child is actually in the middle of.
    page.set_viewport_size({"width": 1440, "height": 900})
    page.goto(f"{BASE}/quest/math", wait_until="load")
    page.wait_for_function("() => document.body.innerText.includes('Question 1 of 10')", timeout=25000)
    page.wait_for_timeout(700)
    shoot(page, "quest")
    page.keyboard.press("1")
    page.wait_for_function("() => /correct|not quite/i.test(document.body.innerText)", timeout=15000)
    page.evaluate("document.activeElement && document.activeElement.blur()")
    page.mouse.move(4, 4)
    page.wait_for_timeout(500)
    shoot(page, "question")

    # Mastery: the list of skills, their score and the due day. Shot after the
    # one math answer above, so its answer count agrees with the certificate
    # (both read data.answers.length); shooting it before left 120 on one screen
    # and 121 on the other.
    page.set_viewport_size({"width": 1440, "height": 900})
    page.goto(f"{BASE}/mastery", wait_until="load")
    page.wait_for_function("() => /What you can do/.test(document.body.innerText)", timeout=25000)
    page.wait_for_timeout(1200)
    mastery = page.inner_text("body")
    if "practice score on this device" not in mastery:
        problems.append("mastery does not say what the score is")
    if page.get_by_role("link", name="Practice").count() == 0:
        problems.append("mastery shows no Practice link")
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
    shoot(page, "mastery", full_page=True, clip={"x": 0, "y": 0, "width": 1440, "height": height})
    print(f"mastery: {page.get_by_role('link', name='Practice').count()} skills listed, {height} px")

    # Every other screen in the gallery, from the same seeded build, so no
    # image keeps an old XP count or a bank size the app no longer prints.
    page.goto(f"{BASE}/quest/science", wait_until="load")
    page.wait_for_function("() => document.body.innerText.includes('Question 1 of 10')", timeout=25000)
    page.wait_for_timeout(700)
    page.mouse.move(4, 4)
    shoot(page, "missions")

    page.goto(f"{BASE}/art", wait_until="load")
    page.wait_for_function("() => /Pick a tool/i.test(document.body.innerText)", timeout=25000)
    page.wait_for_timeout(1200)
    shoot(page, "art")

    page.goto(f"{BASE}/music", wait_until="load")
    page.wait_for_function("() => /Hear the beat/i.test(document.body.innerText)", timeout=25000)
    page.wait_for_timeout(1200)
    shoot(page, "music")

    page.goto(f"{BASE}/trace", wait_until="load")
    page.wait_for_function("() => /Trace it until/i.test(document.body.innerText)", timeout=25000)
    page.wait_for_timeout(1200)
    shoot(page, "trace")

    page.goto(f"{BASE}/plan", wait_until="load")
    page.wait_for_function("() => /Twelve weeks/i.test(document.body.innerText)", timeout=25000)
    page.wait_for_timeout(1200)
    shoot(page, "plan")

    page.goto(f"{BASE}/projects", wait_until="load")
    page.wait_for_function("() => /Build something/i.test(document.body.innerText)", timeout=25000)
    page.wait_for_timeout(900)
    shoot(page, "build-shelf")
    # The shelf, starting on a whole project card instead of the hero again.
    page.evaluate(
        """() => {
            const name = [...document.querySelectorAll('h2, h3, p')].find((n) => n.textContent.trim() === 'Sink or float tank')
            const card = name ? name.closest('button, article, div') : null
            if (card) card.scrollIntoView({ block: 'start' })
            window.scrollBy(0, -110)
        }"""
    )
    page.wait_for_timeout(600)
    shoot(page, "spotlight")

    page.goto(f"{BASE}/games", wait_until="load")
    page.wait_for_function("() => /Sharpen up/i.test(document.body.innerText)", timeout=25000)
    page.wait_for_timeout(1200)
    shoot(page, "games")

    page.goto(f"{BASE}/builder", wait_until="load")
    page.wait_for_function("() => /Build the word/i.test(document.body.innerText)", timeout=25000)
    page.wait_for_timeout(900)
    page.mouse.move(4, 4)
    shoot(page, "word-builder")

    # The lab cards on Home, where the page names every lab and its grade span.
    page.goto(f"{BASE}/", wait_until="load")
    page.wait_for_function("() => /Welcome back/.test(document.body.innerText)", timeout=25000)
    page.evaluate(
        """() => {
            // Land on the top edge of the first card row, not on the label: a
            // card cut by the sticky header reads as a broken page.
            const card = [...document.querySelectorAll('a')].find((n) => n.textContent.includes('Money & Ownership'))
            if (card) window.scrollTo(0, card.getBoundingClientRect().top + window.scrollY - 140)
        }"""
    )
    page.wait_for_timeout(900)
    shoot(page, "core")

    page.goto(f"{BASE}/session", wait_until="load")
    page.wait_for_timeout(1500)
    shoot(page, "session")

    # The map counts the bank, so it is re-shot whenever the bank grows.
    page.goto(f"{BASE}/curriculum", wait_until="load")
    page.wait_for_timeout(1300)
    shoot(page, "map")

    page.goto(f"{BASE}/progress", wait_until="load")
    page.wait_for_timeout(1300)
    shoot(page, "progress")

    page.goto(f"{BASE}/parent", wait_until="load")
    page.wait_for_timeout(600)
    page.fill("#parent-pin", "2026")
    page.get_by_role("button", name=re.compile(r"^Unlock$")).first.click()
    page.wait_for_timeout(1300)
    shoot(page, "parent")

    page.goto(f"{BASE}/certificate", wait_until="load")
    page.wait_for_timeout(1500)
    shoot(page, "certificate")

    # The two gallery screens the first pass shot by hand: the tutor and the
    # field kit. Both read the same seeded record, so their XP and tokens agree
    # with every other shot.
    page.goto(f"{BASE}/coach", wait_until="load")
    page.wait_for_function("() => /Kip Coach/.test(document.body.innerText)", timeout=25000)
    page.wait_for_timeout(1400)
    page.mouse.move(4, 4)
    shoot(page, "coach")

    page.goto(f"{BASE}/rewards", wait_until="load")
    page.wait_for_function("() => /What XP is for/.test(document.body.innerText)", timeout=25000)
    page.wait_for_timeout(1200)
    page.mouse.move(4, 4)
    shoot(page, "rewards")

    # Every page that prints the bank size, so no gallery image can keep an old
    # count after the bank grows.
    page.goto(f"{BASE}/services", wait_until="load")
    page.wait_for_timeout(1300)
    shoot(page, "services")
    page.evaluate("window.scrollTo(0, document.body.scrollHeight * 0.42)")
    page.wait_for_timeout(700)
    shoot(page, "one-academy")

    page.goto(f"{BASE}/worksheet", wait_until="load")
    page.wait_for_timeout(1600)
    shoot(page, "worksheet")
    page.evaluate("window.scrollTo(0, document.body.scrollHeight * 0.3)")
    page.wait_for_timeout(700)
    shoot(page, "practice-print")

    page.set_viewport_size({"width": 390, "height": 844})
    page.goto(f"{BASE}/", wait_until="load")
    page.wait_for_timeout(1400)
    shoot(page, "mobile")
    page.set_viewport_size({"width": 1440, "height": 900})

    # The queue only keeps ids this build can deal, so a seeded id would be
    # dropped. Play two real missions and take the queue those misses make.
    play_mission(page, "reading")
    play_mission(page, "science")
    page.goto(f"{BASE}/review", wait_until="load")
    page.wait_for_function("() => /review/i.test(document.body.innerText)", timeout=25000)
    page.wait_for_timeout(900)
    shoot(page, "review")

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

# A page that stops printing the published count makes this baseline a lie, so
# the shoot fails instead of quietly stamping a picture that carries no number.
quiet = sorted(key for key in PRINTS_COUNT if not printed.get(key))
if quiet:
    problems.append(f"these shots no longer print the bank size {fields()['QUESTIONS']}: {quiet}")
else:
    for key in sorted(PRINTS_COUNT):
        if os.path.exists(SHOTS[key]):
            stamp(SHOTS[key], "scripts/shoot-readme.py")
    print(f"stamped {len(PRINTS_COUNT)} gallery pictures with the bank size {fields()['QUESTIONS']}")
print(f"console and page errors: {errors[:6] if errors else 'none'}")
if problems or errors:
    for problem in problems:
        print("FAIL:", problem)
    raise SystemExit(1)
print("every README shot matches the current build")
