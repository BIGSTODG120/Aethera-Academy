"""Answers a mission twice and checks the verdict is said once, not twice.

The screen-reader checklist names one risk above the others: with a narrator on,
the verdict sits in an aria-live region and the device also speaks the same
sentence, so a listener can hear it twice. Listening needs a person; the wiring
does not. This script proves which channel speaks:

- narrator off: the live region carries the verdict, so a screen reader hears it;
- narrator on: the device voice carries it, and the live region stays empty;
- in both runs the result is really spoken in the second case, so the empty
  region is not hiding a page where nothing is said at all.

It stubs speechSynthesis to record what would be spoken, so no sound plays.

Requires Python 3 with Playwright. With no BASE_URL it serves the built copy in
dist/client. Run `bun run build` first, then: bun run check:announce
"""

from __future__ import annotations

import os
import sys

from playwright.sync_api import sync_playwright

from academy_vault import SEED
from built_copy import serve_built_copy

# Record every utterance instead of speaking it, and finish it at once so the
# queue drains. Supply an explicitly local voice: the app does not hand child
# text to an unspecified browser default or an online voice.
RECORD_SPEECH = """
(() => {
  window.__said = [];
  window.SpeechSynthesisUtterance = class { constructor(text) { this.text = text; } };
  const synth = window.speechSynthesis;
  if (!synth) return;
  synth.speak = (utterance) => {
    window.__said.push(utterance.text);
    if (utterance.onend) setTimeout(utterance.onend, 0);
  };
  synth.cancel = () => {};
  synth.getVoices = () => [{name:'Local test voice',voiceURI:'local-test',lang:'en-US',localService:true,default:true}];
  synth.addEventListener = () => {};
  synth.removeEventListener = () => {};
})()
"""


def seed(auto_read: bool) -> str:
    return SEED.replace("voice: { autoRead: false }", f"voice: {{ autoRead: {'true' if auto_read else 'false'} }}")


failures: list[str] = []

BASE = os.environ.get("BASE_URL", "").rstrip("/")
server = None
if not BASE:
    BASE, server = serve_built_copy()
    print(f"serving {BASE}")

with sync_playwright() as p:
    try:
        browser = p.chromium.launch(channel="msedge", headless=True)
    except Exception as error:  # the browser the recorded checks used
        print(f"note: Edge unavailable ({error}); using bundled Chromium")
        browser = p.chromium.launch(headless=True)

    for auto_read in (False, True):
        context = browser.new_context()
        context.add_init_script(seed(auto_read))
        context.add_init_script(RECORD_SPEECH)
        page = context.new_page()
        errors: list[str] = []
        page.on("pageerror", lambda e: errors.append(str(e)))
        page.goto(BASE + "/quest/math", wait_until="load")
        page.wait_for_selector("h1", timeout=20000)
        page.wait_for_timeout(900)
        page.keyboard.press("1")
        page.wait_for_timeout(1200)

        announced = page.locator(".sr-only[role='status']").inner_text().strip()
        said = " ".join(page.evaluate("() => window.__said || []"))
        label = "narrator on" if auto_read else "narrator off"
        print(
            f"{label}: live region {len(announced)} chars, "
            f"spoken {len(said)} chars, verdict in live region: {bool(announced)}"
        )

        if not (announced.startswith("Correct.") or announced.startswith("Not quite.")):
            if not auto_read:
                failures.append(f"{label}: the verdict is not in the live region ({announced!r})")
        if auto_read:
            if announced:
                failures.append(f"{label}: the live region repeats the spoken verdict ({announced[:60]!r})")
            if "Correct" not in said and "Not quite" not in said:
                failures.append(f"{label}: nothing was spoken, so an empty region loses the verdict")
        if errors:
            failures.append(f"{label}: {errors[0]}")
        context.close()

    browser.close()

if server:
    server.shutdown()

if failures:
    for line in failures:
        print(f"FAIL {line}")
    sys.exit(1)

print("verdict: announced once — live region with the narrator off, the voice with it on")
