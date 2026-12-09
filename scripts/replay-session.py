"""Plays the 20-minute block in a real browser: a reload, two learners, the close.

The features doc claims a paused block comes back on a reload, that a second
learner on the device opens their own block instead of inheriting the first
learner's, and that tapping how the close felt banks the close's own seconds in
the record. This is the script that makes those claims checkable again, against
the built copy or against what Pages actually serves.

It seeds the shared vault, starts a block, reloads mid-block, switches the
active learner to a second one and back, then seeds a learner already at the
close, taps a feeling and reads the vault's session log.

With no BASE_URL it serves the built copy in dist/client itself, on a free
loopback port, under the asset prefix that copy's index.html was built with.
Run `bun run build` first.

Options (environment variables):
    BASE_URL  app root to play instead of the local dist/client copy: the
              deployed build, or `bun run dev` on http://127.0.0.1:5173

Run with: bun run replay:session
    BASE_URL=https://bigstodg120.github.io/Aethera-Academy bun run replay:session

Exits 1 if the reload loses the block, a learner inherits another's block, the
close is missing from the record, or the run logs any console or page error.
"""

from __future__ import annotations

import os
import re

from playwright.sync_api import sync_playwright

from academy_vault import SEED
from built_copy import serve_built_copy

# Two learners on one device: the shared seed only writes one. The placeholder
# is the learner to make active.
TWO_LEARNERS = """(() => {
  const raw = localStorage.getItem('aethera-academy/v5')
  if (!raw) return
  const vault = JSON.parse(raw)
  vault.learners = [
    vault.learners[0],
    { id: 'l2', profile: { explorer: 'Ada', ageBand: '9-12', stateCode: 'US', createdAt: 2 } },
  ]
  vault.activeId = '%s'
  localStorage.setItem('aethera-academy/v5', JSON.stringify(vault))
})()"""

# A learner who has finished every block before the close.
AT_THE_CLOSE = """localStorage.setItem('aethera-academy/session', JSON.stringify({
  version: 2,
  by: { l1: {
    blockIndex: 3, blockStartedAt: Date.now(), remainingMs: null,
    completed: ['warm', 'mission', 'make'],
    blockSeconds: { warm: 180, mission: 600, make: 240 },
    missionScore: 7, missionTotal: 10, picked: null, deckBlock: null,
    deckIds: [], questionIndex: 0, blockScore: 0, subject: 'math', feel: null,
  } },
}))"""


def watch(page, errors: list[str]) -> None:
    page.on("pageerror", lambda error: errors.append(f"pageerror: {error}"))
    page.on(
        "console",
        lambda message: errors.append(f"console: {message.text}")
        if message.type == "error" and "Failed to load resource" not in message.text
        else None,
    )
    page.on(
        "response",
        lambda response: errors.append(f"{response.status} {response.url}")
        if response.status >= 400 and response.request.resource_type != "document"
        else None,
    )


def saved(page, learner: str):
    """The stored block for one learner, or None."""
    return page.evaluate(
        """(learner) => {
          const raw = localStorage.getItem('aethera-academy/session')
          if (!raw) return null
          const store = JSON.parse(raw)
          return store.by ? store.by[learner] ?? null : null
        }""",
        learner,
    )


def check(page, label: str, condition: bool, detail: str = "") -> None:
    if condition:
        steps.append(label)
    else:
        problems.append(f"{label} — {detail}")


BASE = os.environ.get("BASE_URL", "").rstrip("/")
server = None
if not BASE:
    BASE, server = serve_built_copy()
    print(f"serving dist/client at {BASE}")

problems: list[str] = []
errors: list[str] = []
steps: list[str] = []

with sync_playwright() as p:
    try:
        browser = p.chromium.launch(channel="msedge", headless=True)
    except Exception as error:  # Edge may not be installed on the machine
        print(f"note: Edge unavailable ({error}); checking bundled Chromium instead")
        browser = p.chromium.launch(headless=True)
    context = browser.new_context(viewport={"width": 1000, "height": 1000})
    context.add_init_script(SEED)
    page = context.new_page()
    watch(page, errors)

    try:
        # 1. A started block survives a full reload, still filed under l1.
        page.goto(f"{BASE}/session", wait_until="load")
        page.wait_for_selector("text=One block.", timeout=30000)
        page.get_by_role("button", name="Start the 20").click()
        page.wait_for_function("() => /warm up/i.test(document.body.innerText)", timeout=20000)
        # Wait for the block to be saved *and* for its deck to be dealt: the
        # block is persisted one render before the cards, so a snapshot taken on
        # the first save is an empty deck and the comparison is a race, not a
        # defect. The assertion below is unchanged.
        page.wait_for_function(
            """() => {
              const raw = localStorage.getItem('aethera-academy/session')
              if (!raw) return false
              const block = JSON.parse(raw).by?.l1
              return !!block && Array.isArray(block.deckIds) && block.deckIds.length > 0
            }""",
            timeout=20000,
        )
        before = saved(page, "l1")
        page.reload(wait_until="load")
        page.wait_for_function("() => /warm up/i.test(document.body.innerText)", timeout=30000)
        check(page, "a reload lands back in the same block", page.locator("text=One block.").count() == 0, "the intro came back")
        after = saved(page, "l1")
        check(
            page,
            "the deck and the card are the same after the reload",
            bool(before and after) and before["deckIds"] == after["deckIds"] and before["questionIndex"] == after["questionIndex"],
            f"{before and before['deckIds'][:2]} vs {after and after['deckIds'][:2]}",
        )

        # 2. A second learner opens a fresh block; l1's block comes back after.
        page.add_init_script(TWO_LEARNERS % "l2")
        page.goto(f"{BASE}/session", wait_until="load")
        page.wait_for_selector("text=One block.", timeout=30000)
        check(page, "a second learner opens a fresh block", saved(page, "l2") is None, "l2 inherited a stored block")
        page.add_init_script(TWO_LEARNERS % "l1")
        page.goto(f"{BASE}/session", wait_until="load")
        page.wait_for_function("() => /warm up/i.test(document.body.innerText)", timeout=30000)
        check(page, "switching back restores the first learner's block", page.locator("text=One block.").count() == 0, "the intro came back")

        # 3. Tapping how the close felt banks the close in the record.
        close_page = context.new_page()
        watch(close_page, errors)
        close_page.add_init_script(AT_THE_CLOSE)
        close_page.goto(f"{BASE}/session", wait_until="load")
        close_page.get_by_role("button", name="About right").click(timeout=30000)
        close_page.wait_for_selector("text=Where the minutes went", timeout=20000)
        close_page.wait_for_timeout(400)
        log = close_page.evaluate(
            """() => {
              const vault = JSON.parse(localStorage.getItem('aethera-academy/v5'))
              const learner = vault.learners.find((entry) => entry.id === vault.activeId)
              return learner.sessionLog[learner.sessionLog.length - 1]
            }"""
        )
        blocks = {block["block"]: block["seconds"] for block in log["blocks"]}
        check(close_page, "the close block is banked with real seconds", blocks.get("close", 0) > 0, f"close was {blocks.get('close')}s")
        check(close_page, "all four blocks are in the record", len(blocks) == 4, f"{sorted(blocks)}")
        check(
            close_page,
            "the earlier blocks keep their minutes",
            blocks.get("warm") == 180 and blocks.get("mission") == 600 and blocks.get("make") == 240,
            f"{blocks}",
        )
        # The summary rounds to whole minutes, so its seconds are minutes x 60.
        minutes = round(sum(blocks.values()) / 60)
        check(close_page, "the report keeps the block's minutes", log["seconds"] == minutes * 60, f"{log['seconds']}s vs {minutes} min")
        check(close_page, "the results screen shows the same minutes", close_page.locator(f"text={minutes} min").count() >= 1, f"no {minutes} min on screen")
        check(close_page, "the mission score reaches the record", log["score"] == 7 and log["total"] == 10, f"{log['score']}/{log['total']}")
    except Exception as error:  # a missing screen must fail the run, not traceback
        problems.append(f"the run stopped: {str(error).splitlines()[0][:200]}")

    context.close()
    browser.close()

if server:
    server.shutdown()

for step in steps:
    print(step)
print(f"base: {BASE}")
print(f"console and page errors: {errors[:8] if errors else 'none'}")
problems.extend(errors)

if problems:
    print("FAILED:")
    for problem in problems:
        print(f"  {problem}")
    raise SystemExit(1)
print("the 20-minute block behaved")
