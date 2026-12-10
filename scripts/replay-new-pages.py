"""Plays the two pages added with the follow-up batch: /mastery and /challenge.

The mastery page claims it reads the answer log already on the device, names a
due skill and can deal a mission from it. The household challenge claims five
questions, one try each, a finished tick for every learner on the device and no
second try after the fifth answer.

This checks both against the built copy or the live one:

1. /mastery lists the seeded skills, says which are due, and its Practise link
   opens a mission that deals question 1.
2. /challenge deals five questions, records a score, shows a chart with the
   second learner on the device, and a reload shows the finished round with no
   "Start today's five" button.
3. Neither page scrolls sideways at 360 px, and neither logs an error.

Requires Python 3 with Playwright:
    python -m pip install playwright
    python -m playwright install chromium
Edge is used when installed (channel "msedge"), otherwise bundled Chromium.

With no BASE_URL it serves the built copy in dist/client itself. Run
`bun run build` first.

Options (environment variables):
    BASE_URL  app root to play instead of the local dist/client copy

Run with: bun run replay:new
Exits 1 if a page, a link or a claim fails.
"""

from __future__ import annotations

import os
import re

from playwright.sync_api import sync_playwright

from built_copy import serve_built_copy

# Two learners at 9-12: Sam has a right and a wrong logged two days ago, which
# is a due skill; Ada has no answers, so the chart has one finished tick and one
# "Not started".
SEED = """(() => {
  const at = Date.now() - 2 * 86400000
  const answer = (id, family, correct) => ({
    id,
    subject: 'math',
    family,
    standard: 'Seed',
    prompt: 'Seed answer',
    correct,
    xp: 0,
    at,
  })
  localStorage.setItem('aethera-academy/v5', JSON.stringify({
    version: 5,
    learners: [
      {
        id: 'l1',
        profile: { explorer: 'Sam', ageBand: '9-12', stateCode: 'US', createdAt: 1 },
        answers: [
          answer('a1', 'add', true),
          answer('a2', 'add', true),
          answer('a3', 'mul', false),
          answer('a4', 'mul', false),
        ],
      },
      { id: 'l2', profile: { explorer: 'Ada', ageBand: '9-12', stateCode: 'US', createdAt: 2 } },
    ],
    activeId: 'l1',
    voice: { autoRead: false },
  }))
})()"""

server = None
BASE = os.environ.get("BASE_URL", "").rstrip("/")
if not BASE:
    BASE, server = serve_built_copy()
    print(f"serving dist/client at {BASE}")

problems: list[str] = []
errors: list[str] = []

with sync_playwright() as p:
    try:
        browser = p.chromium.launch(channel="msedge", headless=True)
    except Exception as error:  # Edge may not be installed
        print(f"note: Edge unavailable ({error}); checking bundled Chromium instead")
        browser = p.chromium.launch(headless=True)
    context = browser.new_context(viewport={"width": 1280, "height": 900})
    context.add_init_script(SEED)
    page = context.new_page()
    page.on("pageerror", lambda e: errors.append(f"pageerror: {e}"))
    page.on(
        "console",
        lambda m: errors.append(f"console: {m.text}")
        if m.type == "error" and "Failed to load resource" not in m.text
        else None,
    )

    # 1: mastery reads the log and its Practise link deals a mission.
    page.goto(f"{BASE}/mastery", wait_until="load")
    page.wait_for_function("() => /What you can do/.test(document.body.innerText)", timeout=20000)
    body = page.inner_text("body")
    for skill in ["adding", "multiplication"]:
        if skill not in body.lower():
            problems.append(f"mastery does not list the seeded skill: {skill}")
    if "due" not in body.lower():
        problems.append("mastery names no due skill")
    if "practice score on this device" not in body:
        problems.append("mastery does not say the score is a practice score on this device")
    print(f"mastery: {page.locator('li').count()} rows, due text present")

    practise = page.get_by_role("link", name="Practise").first
    if practise.count() == 0:
        problems.append("mastery has no Practise link")
    else:
        practise.click()
        try:
            page.wait_for_function("() => document.body.innerText.includes('Question 1 of 10')", timeout=25000)
            print(f"practise link: opens {page.url.split('/Aethera-Academy')[-1]}")
        except Exception as exc:  # noqa: BLE001
            problems.append(f"the Practise link did not open a mission: {str(exc).splitlines()[0][:160]}")

    # 2: the household challenge deals five and finishes once.
    page.goto(f"{BASE}/challenge", wait_until="load")
    page.wait_for_function("() => /Household challenge/i.test(document.body.innerText)", timeout=20000)
    start = page.get_by_role("button", name=re.compile(r"^Start today.s five$"))
    if start.count() == 0:
        problems.append("the challenge has no start button")
    else:
        start.first.click()
        page.wait_for_function("() => /Household challenge/i.test(document.body.innerText) && /1\\/5/.test(document.body.innerText)", timeout=20000)
        for index in range(5):
            page.keyboard.press("1")
            page.wait_for_function("() => /Correct|Not quite/.test(document.body.innerText)", timeout=15000)
            if index < 4:
                page.get_by_role("button", name="Next question").first.click()
                page.wait_for_function(f"() => document.body.innerText.includes('{index + 2}/5')", timeout=15000)
            else:
                page.get_by_role("button", name="See the result").first.click()
        # innerText returns style-transformed text, so the heading reads
        # "FINISHED FOR TODAY": match without case.
        page.wait_for_function("() => /finished for today/i.test(document.body.innerText)", timeout=20000)
        result = page.inner_text("body").lower()
        if "/5" not in result:
            problems.append("the finished round prints no score out of five")
        if "ada" not in result:
            problems.append("the chart does not list the second learner on the device")
        if "not started" not in result:
            problems.append("the chart does not tell an unfinished learner apart")
        if "does not change xp, rank or the streak" not in result:
            problems.append("the finished round does not say what it leaves unchanged")
        print("challenge: five questions, score shown, chart lists both learners")

        page.reload(wait_until="load")
        page.wait_for_function("() => /finished for today/i.test(document.body.innerText)", timeout=20000)
        if page.get_by_role("button", name=re.compile(r"^Start today.s five$")).count():
            problems.append("a finished challenge offers a second try")

    # 3: nothing scrolls sideways at 360 px.
    page.set_viewport_size({"width": 360, "height": 800})
    for route in ["/mastery", "/challenge"]:
        page.goto(f"{BASE}{route}", wait_until="load")
        page.wait_for_timeout(400)
        overflow = page.evaluate("() => document.documentElement.scrollWidth - document.documentElement.clientWidth")
        print(f"{route} at 360 px: {overflow} px sideways")
        if overflow > 1:
            problems.append(f"{route} scrolls {overflow} px sideways at 360 px")

    context.close()
    browser.close()

if server:
    server.shutdown()

print()
print(f"base: {BASE}")
print(f"console and page errors: {errors[:6] if errors else 'none'}")
if problems or errors:
    for problem in problems:
        print("FAIL:", problem)
    raise SystemExit(1)
print("mastery and the household challenge hold up")
