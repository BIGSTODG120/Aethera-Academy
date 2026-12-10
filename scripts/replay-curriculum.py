"""Walks the curriculum map, then plays a K-2 mission in every lab that opens there.

Two claims are checked. First, the map: each grade band button opens a view with
at least one lab card, and the "Questions in band" tile matches a positive
number that the page read from the bank. Second, the K-2 bank as a child
actually meets it: every lab that opens in K-2 is dealt ten questions whose
on-screen band label is K-2, whose prompt stays inside the K-2 rules the bank
enforces (numbers at most 20, no arithmetic symbols, and no sum whose operands
are over ten), and which plays through to the results screen.

The band rules live in src/app/academy/bank/band-rules.ts and are enforced by
tests and the audit. This script does not re-implement them; it checks the DOM
a learner sees, which is the one place a labelling bug would be invisible to a
unit test.

Requires Python 3 with Playwright:
    python -m pip install playwright
    python -m playwright install chromium
Edge is used when installed (channel "msedge"), otherwise bundled Chromium.

With no BASE_URL it serves the built copy in dist/client itself, under the
prefix that copy was built with. Run `bun run build` first.

Options (environment variables):
    BASE_URL  app root to play instead of the local dist/client copy

Run with: bun run replay:curriculum
Exits 1 if a band, a link, a lab or a K-2 rule check fails.
"""

from __future__ import annotations

import json
import os
import re

from playwright.sync_api import sync_playwright

from academy_vault import SEED_K2
from built_copy import serve_built_copy

# Every lab that opens in K-2 (see curriculum.ts: grades starting at K).
K2_LABS = ["math", "reading", "science", "social", "health", "money", "engineering", "debate", "music"]

BANDS = ["K-2", "3-5", "6-8", "9-12"]
# The line under the tiles reconciles a band with the whole bank.
SENTENCE = re.compile(r"holding ([\d,]+) questions")
LATER = re.compile(r"open later hold ([\d,]+) more")
ALL_LABS = re.compile(r"All 14 labs hold ([\d,]+) questions")
BANK = re.compile(r"bank publishes ([\d,]+)")

# The buttons print the band with an en dash; the section heading uses the id.
BAND_LABELS = {"K-2": "K–2", "3-5": "3–5", "6-8": "6–8", "9-12": "9–12"}

ARITHMETIC = re.compile(r"[=×÷%]")
SUM = re.compile(r"(\d{1,3})\s*([+−-])\s*(\d{1,3})")
NUMBERS = re.compile(r"\d+(?:\.\d+)?")
# A coin's value is a name, not an operand: band-rules.ts keeps K-2 money at or
# below 25 cents, so a money prompt may name a quarter where arithmetic may not.
CENTS = re.compile(r"(\d+(?:\.\d+)?)\s*cents?\b", re.IGNORECASE)


def band_sentence(page) -> str:
    """The line under the tiles that names the band and both totals."""
    return page.evaluate(
        """() => {
            const p = [...document.querySelectorAll('p')].find((node) =>
                /^Grades .* open \\d+ of the 14 labs/.test(node.textContent.replace(/\\s+/g, ' ').trim()),
            );
            return p ? p.textContent.replace(/\\s+/g, ' ').trim() : '';
        }"""
    )


def card_counts(page) -> list[int]:
    """The question count each lab card prints in its header."""
    return page.evaluate(
        """() => [...document.querySelectorAll('article')].map((card) => {
            const match = card.innerText.match(/([\\d,]+)\\s*\\n?\\s*questions/);
            return match ? Number(match[1].replace(/,/g, '')) : -1;
        })"""
    )


def tile_value(page, label: str) -> int:
    found = page.evaluate(
        """(label) => {
            const p = [...document.querySelectorAll('p')].find(
                (node) => node.textContent.trim() === label,
            );
            if (!p) return -1;
            const value = p.parentElement.querySelector('p').textContent.replace(/[^0-9]/g, '');
            return Number(value);
        }""",
        label,
    )
    return found


def check_prompt(lab: str, prompt: str) -> list[str]:
    """The K-2 rules as a child would meet them, read off the screen."""
    problems: list[str] = []
    if ARITHMETIC.search(prompt):
        problems.append(f"arithmetic symbol in prompt: {prompt}")
    cents = [float(value) for value in CENTS.findall(prompt)] if lab == "money" else []
    rest = CENTS.sub(" ", prompt) if lab == "money" else prompt
    numbers = [float(value) for value in NUMBERS.findall(rest)]
    if numbers and max(numbers) > 20:
        problems.append(f"number over 20 in prompt: {prompt}")
    if cents and max(cents) > 25:
        problems.append(f"amount over 25 cents in a K-2 money prompt: {prompt}")
    if lab == "math":
        for left, _, right in SUM.findall(prompt):
            if int(left) > 10 or int(right) > 10:
                problems.append(f"K-2 sum with an operand over ten: {prompt}")
    if len(prompt.split()) > 18:
        problems.append(f"prompt over eighteen words: {prompt}")
    return problems


def play_k2_lab(page, base: str, lab: str) -> dict:
    page.goto(f"{base}/quest/{lab}", wait_until="load")
    page.wait_for_function("() => document.body.innerText.includes('Question 1 of 10')", timeout=25000)

    problems: list[str] = []
    samples: list[str] = []
    for index in range(10):
        if "grade k-2" not in page.inner_text("body").lower():
            problems.append(f"question {index + 1} is not labelled Grade K-2")
        prompt = page.inner_text("h1").strip()
        samples.append(prompt)
        problems.extend(check_prompt(lab, prompt))
        page.keyboard.press("1")
        page.wait_for_function("() => /correct|not quite/i.test(document.body.innerText)", timeout=10000)
        page.evaluate("document.activeElement && document.activeElement.blur()")
        page.keyboard.press("Enter")
        if index < 9:
            page.wait_for_function(
                f"() => document.body.innerText.includes('Question {index + 2} of 10')",
                timeout=10000,
            )
            page.evaluate("document.activeElement && document.activeElement.blur()")

    page.wait_for_function("() => document.body.innerText.toLowerCase().includes('quest complete')", timeout=15000)
    return {"lab": lab, "questions": len(samples), "first": samples[0], "problems": problems}


server = None
BASE = os.environ.get("BASE_URL", "").rstrip("/")
if not BASE:
    BASE, server = serve_built_copy()
    print(f"serving dist/client at {BASE}")

report: dict = {"bands": [], "links": [], "labs": [], "problems": []}
errors: list[str] = []
# A deep link is answered with the app shell and a 404 status on a host like
# Pages. That document 404 is expected; a missing script or stylesheet is not.
asset_404: list[str] = []

with sync_playwright() as p:
    try:
        browser = p.chromium.launch(channel="msedge", headless=True)
    except Exception as error:  # Edge may not be installed
        print(f"note: Edge unavailable ({error}); checking bundled Chromium instead")
        browser = p.chromium.launch(headless=True)
    context = browser.new_context(viewport={"width": 1280, "height": 900})
    context.add_init_script(SEED_K2)
    page = context.new_page()
    page.on("pageerror", lambda e: errors.append(f"pageerror: {e}"))
    page.on(
        "console",
        lambda m: errors.append(f"console: {m.text}")
        if m.type == "error" and "Failed to load resource" not in m.text
        else None,
    )
    page.on(
        "response",
        lambda r: asset_404.append(r.url)
        if r.status == 404 and "/assets/" in r.url
        else None,
    )

    # A deep link to the map, through the host's 404 fallback, as Pages serves it.
    page.goto(f"{BASE}/curriculum", wait_until="load")
    page.wait_for_function("() => /Every band, every lab/i.test(document.body.innerText)", timeout=20000)

    for band in BANDS:
        page.get_by_role("button", name=re.compile(rf"^Grades {re.escape(BAND_LABELS[band])}$")).first.click()
        page.wait_for_function(
            "(band) => document.body.innerText.toLowerCase().includes(('what grades ' + band + ' covers').toLowerCase())",
            arg=band,
            timeout=15000,
        )
        labs = page.locator("article").count()
        band_questions = tile_value(page, "Questions open now")
        band_labs = tile_value(page, "Labs in band")
        skills = tile_value(page, "Skills in band")
        cards = card_counts(page)
        if labs == 0:
            report["problems"].append(f"{band}: the map lists no labs")
        if labs != band_labs:
            report["problems"].append(f"{band}: {labs} cards but the tile says {band_labs} labs")
        if band_questions < 1 or skills < 1:
            report["problems"].append(f"{band}: questions={band_questions}, skills={skills}")
        # The tile has to be the cards added up, not a separate number.
        if -1 in cards:
            report["problems"].append(f"{band}: a card header prints no question count {cards}")
        elif sum(cards) != band_questions:
            report["problems"].append(f"{band}: cards add to {sum(cards)} but the tile says {band_questions}")

        # The line under the tiles must reconcile the band with the whole bank.
        sentence = band_sentence(page)
        held = SENTENCE.search(sentence)
        later = LATER.search(sentence)
        all_labs = ALL_LABS.search(sentence)
        bank = BANK.search(sentence)
        if not (held and all_labs and bank):
            report["problems"].append(f"{band}: the totals line is missing or incomplete: {sentence[:160]!r}")
            closed = 0
        else:
            closed = int(later.group(1).replace(",", "")) if later else 0
            if int(held.group(1).replace(",", "")) != band_questions:
                report["problems"].append(f"{band}: the totals line says {held.group(1)} but the tile says {band_questions}")
            report["all_labs"] = int(all_labs.group(1).replace(",", ""))
            report["bank"] = int(bank.group(1).replace(",", ""))

        report["bands"].append(
            {
                "band": band,
                "cards": labs,
                "questions": band_questions,
                "closed": closed,
                "skills": skills,
            }
        )

    # The map's own call to action has to open a real mission.
    page.get_by_role("button", name=re.compile(rf"^Grades {re.escape(BAND_LABELS['K-2'])}$")).first.click()
    page.wait_for_timeout(200)
    page.locator('a[href$="/quest/math"]').first.click()
    page.wait_for_function("() => document.body.innerText.includes('Question 1 of 10')", timeout=25000)
    report["links"].append({"from": "curriculum card", "to": page.url.split("/Aethera-Academy")[-1]})

    # Home and Services both link to the map.
    for origin in ["/", "/services"]:
        page.goto(f"{BASE}{origin}", wait_until="load")
        link = page.locator('a[href$="/curriculum"]').first
        link.wait_for(timeout=15000)
        link.click()
        page.wait_for_function("() => /Every band, every lab/i.test(document.body.innerText)", timeout=20000)
        report["links"].append({"from": origin, "to": page.url.split("/Aethera-Academy")[-1]})

    for lab in K2_LABS:
        try:
            report["labs"].append(play_k2_lab(page, BASE, lab))
        except Exception as exc:  # noqa: BLE001 - name the lab that failed
            report["labs"].append({"lab": lab, "error": str(exc).split("\n")[0][:200]})

    context.close()
    browser.close()

if server:
    server.shutdown()

# Every band total plus the questions in labs that open later must reach the
# number the page prints for all 14 labs, and the bank must be that minus the
# repeats it counts once.
band_totals = [row["questions"] + row["closed"] for row in report["bands"]]
if len(band_totals) == len(BANDS):
    reported_all = report.get("all_labs", 0)
    if sum(band_totals) != reported_all:
        report["problems"].append(f"the four bands add to {sum(band_totals)} but the page says {reported_all} in all 14 labs")
    # The bank drops only a prompt another lab already teaches, so it is never
    # bigger than the pools and never far smaller. A number that was capped to a
    # target fails here with a gap of thousands.
    gap = reported_all - report.get("bank", 0)
    if gap < 0 or gap > 300:
        report["problems"].append(f"the bank is {report.get('bank')} but the 14 labs hold {reported_all}: {gap} repeats is out of range")

for row in report["bands"]:
    print(json.dumps(row))
print(json.dumps({"all_labs": report.get("all_labs"), "bank": report.get("bank"), "band_totals": band_totals}))
for row in report["links"]:
    print(json.dumps(row))
for row in report["labs"]:
    print(json.dumps({**row, "problems": row.get("problems", [])[:4]}))

played = [row for row in report["labs"] if row.get("questions") == 10 and not row.get("error")]
prompt_problems = [problem for row in report["labs"] for problem in row.get("problems", [])]
failed = [row["lab"] for row in report["labs"] if row.get("questions") != 10 or row.get("error")]

print()
print(f"base: {BASE}")
print(f"bands checked: {len(report['bands'])} / {len(BANDS)}")
print(f"links checked: {len(report['links'])} (curriculum card, Home, Services)")
print(f"labs played to completion in K-2: {len(played)} / {len(K2_LABS)}")
print(f"K-2 prompt problems: {len(prompt_problems)}")
print(f"missing assets: {asset_404[:4] if asset_404 else 'none'}")
print(f"console and page errors: {errors[:8] if errors else 'none'}")

if report["problems"] or failed or prompt_problems or errors or asset_404:
    for problem in report["problems"][:10]:
        print("MAP:", problem)
    for problem in prompt_problems[:10]:
        print("PROMPT:", problem)
    if failed:
        print("FAILED LABS:", ", ".join(failed))
    raise SystemExit(1)
print("curriculum map and K-2 bank hold up")
