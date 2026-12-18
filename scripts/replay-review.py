"""Plays a round in two labs, then the cross-lab review round, in a real browser.

The features record claims a wrong answer from any lab joins one queue, Home
shows that queue, and /review deals a mixed round whose right answers clear
their cards. This is the script that makes the claim checkable again, against
the built copy or against what Pages actually serves: it plays Math and Reading
with the keyboard until both rounds reach their results screen, keeps the answer
each wrong card revealed, reads the queue straight out of the vault, opens the
review card on Home, answers every card with that known answer, and requires the
card to clear and the results screen, the vault and Home to agree.

The learner band is 9-12 because that is the only band where all fourteen labs
are open, and a second lab is played so the round has two labs to mix.

Requires Python 3 with Playwright:
    python -m pip install playwright
    python -m playwright install chromium
Edge is used when installed (channel "msedge"), otherwise bundled Chromium.

With no BASE_URL it serves the built copy in dist/client itself, on a free
loopback port, under the asset prefix that copy's index.html was built with, so
a VITE_BASE=/Aethera-Academy/ build answers at /Aethera-Academy/ the way Pages
does. Run `bun run build` first.

Options (environment variables):
    BASE_URL  app root to play instead of the local dist/client copy: the
              deployed build, or `bun run dev` on http://127.0.0.1:5173

Run with: bun run replay:review
    BASE_URL=https://bigstodg120.github.io/Aethera-Academy bun run replay:review

Exits 1 if a screen is missed, a card does not clear when answered right, the
queue disagrees with the vault, or the run logs any error.
"""

from __future__ import annotations

import json
import os
import re

from playwright.sync_api import sync_playwright

from academy_vault import SEED
from built_copy import serve_built_copy

# The queue length as the vault actually stores it, so the check compares the
# screens against the data instead of against another screen.
QUEUE = """
() => {
  const raw = localStorage.getItem('aethera-academy/v5')
  if (!raw) return null
  const vault = JSON.parse(raw)
  const learner = (vault.learners || []).find((entry) => entry.id === vault.activeId)
  return learner && Array.isArray(learner.review) ? learner.review.length : null
}
"""


def on_home(page) -> None:
    page.wait_for_selector('a[href$="/quest/math"]', timeout=20000)


def pick_answer(page, answer: str) -> None:
    """Press the number key for the option whose text is `answer`."""
    key = page.evaluate(
        """(answer) => {
          for (const button of document.querySelectorAll('button')) {
            if (button.disabled) continue;
            const lines = button.innerText.split('\\n').map((line) => line.trim()).filter(Boolean);
            if (lines.length >= 2 && lines.slice(1).join(' ') === answer) return lines[0];
          }
          return null;
        }""",
        answer,
    )
    page.keyboard.press(key if key in {"1", "2", "3", "4"} else "1")


def play_lab(page, lab: str, learned: dict[str, str]) -> None:
    """One ten-question round answered with the keyboard, to its results screen.

    A wrong answer reveals the right one, and that reveal is kept: the review
    round then answers those same questions with the answer this run saw, so the
    check exercises a card clearing instead of repeating the same wrong pick.
    """
    page.locator(f'a[href$="/quest/{lab}"]').first.click()
    page.wait_for_function("() => document.body.innerText.includes('Question 1 of 10')", timeout=25000)
    page.evaluate("document.activeElement && document.activeElement.blur()")
    for i in range(10):
        prompt = " ".join(page.inner_text("h1").split())
        page.keyboard.press("1")
        page.wait_for_function("() => /correct|not quite/i.test(document.body.innerText)", timeout=10000)
        revealed = re.search(r"Answer: (.+)", page.inner_text("body"))
        if revealed:
            learned[prompt] = revealed.group(1).strip()
        page.evaluate("document.activeElement && document.activeElement.blur()")
        page.keyboard.press("Enter")
        if i < 9:
            page.wait_for_function(
                f"() => document.body.innerText.includes('Question {i + 2} of 10')",
                timeout=10000,
            )
            page.evaluate("document.activeElement && document.activeElement.blur()")
    page.wait_for_function("() => document.body.innerText.toLowerCase().includes('quest complete')", timeout=15000)
    page.locator('a:has-text("Back to academy")').first.click()
    on_home(page)


def read_queue(page) -> int:
    value = page.evaluate(QUEUE)
    if not isinstance(value, int):
        raise AssertionError(f"the vault has no review queue: {value!r}")
    return value


failures: list[str] = []
errors: list[str] = []


def wait_for_card(page, attempts: int = 4, pause_ms: int = 5000) -> bool:
    """Wait for the queue card, reloading while Pages still serves the old shell."""
    for attempt in range(attempts):
        if "review queue" in page.inner_text("body").lower():
            return True
        if attempt + 1 < attempts:
            page.wait_for_timeout(pause_ms)
            page.reload(wait_until="load")
            on_home(page)
    return False


def check(page) -> dict[str, object]:
    """The whole run: two lab rounds, then the review round they feed."""
    learned: dict[str, str] = {}
    page.goto(f"{BASE}/", wait_until="load")
    on_home(page)
    # A publish can leave the previous shell up for a moment. The card only
    # exists in the build that ships the queue, so wait for it before the lab
    # rounds write into a vault that predates the queue.
    if not wait_for_card(page):
        failures.append("the deployed page never showed the review queue card")
        return {"error": "no review queue card"}
    play_lab(page, "math", learned)
    play_lab(page, "reading", learned)

    queued = read_queue(page)
    if queued < 1:
        failures.append("two played rounds left no miss in the review queue")
    if f"review queue · {queued}" not in page.inner_text("body").lower():
        failures.append(f"Home did not show the queue of {queued}")

    page.locator('a[href$="/review"]').first.click()
    page.wait_for_function("() => document.body.innerText.toLowerCase().includes('cross-lab review')", timeout=25000)
    strip = re.search(r"(\d+) cards? from (\d+) labs?", page.inner_text("body").lower())
    cards, labs = (int(strip.group(1)), int(strip.group(2))) if strip else (0, 0)
    if cards < 1:
        failures.append("the round dealt no cards")
    if labs < 2:
        failures.append(f"the round never mixed labs (dealt from {labs})")

    # Every card comes from a question this run already missed, so its answer is
    # known: answer it right and require the card to clear. A card that does not
    # clear is a real failure, not an unlucky guess.
    cleared = 0
    for i in range(cards):
        page.wait_for_function(f"() => document.body.innerText.includes('{i + 1}/{cards}')", timeout=20000)
        prompt = " ".join(page.inner_text("h1").split())
        page.evaluate("document.activeElement && document.activeElement.blur()")
        pick_answer(page, learned.get(prompt, ""))
        page.wait_for_function(
            "() => /cleared from the queue|stays in the queue/i.test(document.body.innerText)",
            timeout=10000,
        )
        if "cleared from the queue" in page.inner_text("body").lower():
            cleared += 1
        page.evaluate("document.activeElement && document.activeElement.blur()")
        page.keyboard.press("Enter")

    page.wait_for_function("() => document.body.innerText.toLowerCase().includes('review complete')", timeout=20000)
    done = page.inner_text("body").lower()
    left = re.search(r"(\d+) miss(?:es)? still queued", done)
    left_count = int(left.group(1)) if left else -1
    score_text = page.evaluate(
        "() => { const h = document.querySelector('h1'); return h ? h.innerText.replace(/\\s+/g, '') : '' }"
    )
    if cleared != cards:
        failures.append(f"{cards - cleared} of {cards} cards did not clear when answered right")
    if score_text != f"{cards}/{cards}":
        failures.append(f"the results screen read {score_text!r}, expected {cards}/{cards}")
    if left_count != queued - cleared:
        failures.append(f"the results screen said {left_count} queued, expected {queued - cleared}")
    if read_queue(page) != left_count:
        failures.append("the vault and the results screen disagree on the queue")

    page.locator('a:has-text("Back to the academy")').first.click()
    on_home(page)
    want = f"review queue · {left_count} {'miss' if left_count == 1 else 'misses'}"
    if want not in page.inner_text("body").lower():
        failures.append(f"Home did not show {want!r} after the round")

    return {"known": len(learned), "queued": queued, "cards": cards, "labs": labs, "cleared": cleared, "score": score_text, "left": left_count}


server = None
BASE = os.environ.get("BASE_URL", "").rstrip("/")
if not BASE:
    BASE, server = serve_built_copy()
    print(f"serving dist/client at {BASE}")

summary: dict[str, object] = {}
with sync_playwright() as p:
    try:
        browser = p.chromium.launch(channel="msedge", headless=True)
    except Exception as error:  # Edge is the browser used for the recorded run
        print(f"note: Edge unavailable ({error}); checking bundled Chromium instead")
        browser = p.chromium.launch(headless=True)
    context = browser.new_context(viewport={"width": 1280, "height": 900})
    context.add_init_script(SEED)
    page = context.new_page()
    page.on("pageerror", lambda e: errors.append(f"pageerror: {e}"))
    page.on("console", lambda m: errors.append(f"console: {m.text}") if m.type == "error" else None)
    try:
        summary = check(page)
    except Exception as error:  # a missing screen must fail the run, not traceback
        failures.append(f"the run stopped: {str(error).splitlines()[0][:200]}")
    finally:
        context.close()
        browser.close()

if server:
    server.shutdown()

print(json.dumps(summary, ensure_ascii=False))
print(f"base: {BASE}")
print(f"console and page errors: {errors[:8] if errors else 'none'}")

if failures or errors:
    print("FAILED:", *failures, sep="\n  ")
    raise SystemExit(1)
print("cross-lab review round played to its results screen")
