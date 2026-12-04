"""Restores a real exported record: export, clear, load it back, and check it arrived.

The parent corner writes the active learner as JSON. This exports one from the
built copy or from Pages, wipes the browser, loads that exact file back on the
welcome screen, and requires the learner, their answers and their XP to be on
the report again. It also checks that a file which is not an Aethera record is
refused rather than half-imported, and that restoring the same name a second
time is offered as a replacement, not a duplicate.

With no BASE_URL it serves the built copy in dist/client itself, on a free
loopback port, under the asset prefix that copy's index.html was built with.
Run `bun run build` first.

Options (environment variables):
    BASE_URL  app root to check instead of the local dist/client copy

Run with: bun run replay:restore
    BASE_URL=https://bigstodg120.github.io/Aethera-Academy bun run replay:restore

Exits 1 if the export cannot be downloaded, the restored learner is missing or
short of answers or XP, a foreign file is accepted, or the run logs any console
or page error.
"""

from __future__ import annotations

import json
import os
import tempfile
from pathlib import Path

from playwright.sync_api import TimeoutError as PlaywrightTimeoutError, sync_playwright

from built_copy import serve_built_copy

# One learner with a worked history, so the exported file has something to lose.
RECORD_SEED = """localStorage.setItem('aethera-academy/v5', JSON.stringify({
  version: 5,
  learners: [{
    id: 'l1',
    profile: { explorer: 'Nova', ageBand: '6-8', stateCode: 'US', createdAt: 1 },
    xp: 30,
    streak: 2,
    longestStreak: 3,
    lastDay: null,
    sessions: 1,
    sessionLog: [{ at: 2, seconds: 600, subject: 'math', score: 2, total: 2 }],
    answers: [
      { id: 'x1', subject: 'math', standard: 'CCSS · Number sense', prompt: 'What is 6 x 7?', correct: true, xp: 15, at: 1 },
      { id: 'x2', subject: 'reading', standard: 'CCSS · Reading', prompt: 'Which word is a noun?', correct: true, xp: 15, at: 2 }
    ],
    review: []
  }],
  activeId: 'l1',
  pin: '2026',
  dailyGoal: 10
}))"""


def watch(page, errors: list[str]) -> None:
    page.on("pageerror", lambda error: errors.append(f"pageerror: {error}"))
    page.on(
        "console",
        lambda message: errors.append(f"console: {message.text}")
        if message.type == "error" and "Failed to load resource" not in message.text
        else None,
    )


def unlock(page) -> None:
    """Open the parent corner with the seeded PIN."""
    page.goto(f"{BASE}/parent", wait_until="load")
    page.get_by_label("Parent PIN").fill("2026")
    page.get_by_role("button", name="Unlock").click()
    page.get_by_role("heading", name="Nova's record").wait_for(timeout=15000)


def export_json(page, path: Path) -> bool:
    """Download the record the way a parent would, through the Record tab."""
    unlock(page)
    page.get_by_role("button", name="Record").click()
    try:
        with page.expect_download(timeout=15000) as download:
            page.get_by_role("button", name="JSON").click()
        download.value.save_as(path)
        return True
    except PlaywrightTimeoutError:
        problems.append("the parent corner never downloaded a JSON record")
        return False


def restore(page, file: Path) -> None:
    page.get_by_role("button", name="Choose a record file").click()
    page.set_input_files('input[type="file"]', str(file))
    page.get_by_role("button", name="Restore", exact=True).click()


def check(page, workdir: Path) -> None:
    record = workdir / "aethera-record.json"
    foreign = workdir / "not-a-record.json"
    foreign.write_text(json.dumps({"version": 4, "profile": {"explorer": "Nobody"}}), encoding="utf-8")

    if not export_json(page, record):
        return
    saved = json.loads(record.read_text(encoding="utf-8"))
    if saved.get("profile", {}).get("explorer") != "Nova" or len(saved.get("answers", [])) != 2:
        problems.append("the downloaded file was not Nova's record")
        return
    steps.append("exported Nova's record from the parent corner")

    # A wiped browser: the vault is gone, so the first-run screen must offer a
    # way back in without making the parent re-enter six weeks of work.
    page.evaluate("localStorage.clear()")
    page.goto(f"{BASE}/welcome", wait_until="load")
    page.get_by_text("Restore a saved record").wait_for(timeout=15000)
    if page.get_by_text("Welcome back").count():
        problems.append("the cleared browser still showed a learner")
        return
    steps.append("cleared the browser and found the restore panel")

    # A foreign file is refused, and refused before anything is written.
    page.get_by_role("button", name="Choose a record file").click()
    page.set_input_files('input[type="file"]', str(foreign))
    page.get_by_text("That file is not an Aethera record").wait_for(timeout=10000)
    if page.get_by_role("button", name="Restore", exact=True).count():
        problems.append("a foreign file still offered a Restore button")
        return
    steps.append("refused a file that is not an Aethera record")

    restore(page, record)
    page.get_by_text("record restored").wait_for(timeout=15000)

    page.goto(f"{BASE}/", wait_until="load")
    page.get_by_text("Welcome back").wait_for(timeout=15000)
    if "Nova" not in page.locator("body").inner_text():
        problems.append("the restored learner's name did not reach Home")
        return
    steps.append("Home greets the restored learner")

    # The work itself, not just the name: both answers are on the report and
    # the XP came back. The same name is then offered as a replacement.
    unlock(page)
    page.get_by_role("button", name="Record").click()
    body = page.locator("body").inner_text()
    if "2 entries" not in body:
        problems.append("the restored report did not have both answers")
    if "30" not in body:
        problems.append("the restored report did not show the saved XP")
    steps.append("report shows 2 answers and 30 XP")

    page.get_by_role("button", name="Settings").click()
    page.get_by_role("button", name="Choose a record file").click()
    page.set_input_files('input[type="file"]', str(record))
    page.get_by_text("Replaces Nova's record").wait_for(timeout=10000)
    steps.append("a second restore of the same name is a replacement, not a duplicate")


server = None
BASE = os.environ.get("BASE_URL", "").rstrip("/")
if not BASE:
    BASE, server = serve_built_copy()
    print(f"serving dist/client at {BASE}")

problems: list[str] = []
errors: list[str] = []
steps: list[str] = []

with tempfile.TemporaryDirectory() as folder:
    workdir = Path(folder)
    with sync_playwright() as p:
        try:
            browser = p.chromium.launch(channel="msedge", headless=True)
        except Exception as error:  # Edge may not be installed on the machine
            print(f"note: Edge unavailable ({error}); checking bundled Chromium instead")
            browser = p.chromium.launch(headless=True)
        context = browser.new_context(viewport={"width": 1100, "height": 1000}, accept_downloads=True)
        context.add_init_script(RECORD_SEED)
        page = context.new_page()
        watch(page, errors)
        try:
            check(page, workdir)
        except Exception as error:  # a missing screen must fail the run, not traceback
            problems.append(f"the run stopped: {str(error).splitlines()[0][:200]}")
        finally:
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
print("an exported record restored on a cleared browser")
