"""Records the README walkthrough: one pass across the academy, in a browser.

The tour seeds one learner (Maya, grades 6-8, the same record as the gallery),
loads the built copy and moves through Home, Play, a real mission, Trace, Art,
Music, the 20-minute block, Progress, the parent corner and the certificate.
Playwright writes a 1440x900 WebM; convert it to the README GIF with ffmpeg:

    ffmpeg -y -i <recorded.webm> \
      -vf "fps=12,scale=1200:-1:flags=lanczos,split[a][b];[a]palettegen=max_colors=160[p];[b][p]paletteuse=dither=bayer:bayer_scale=2" \
      -loop 0 docs/walkthrough.gif

Then check the file size: a GIF over roughly 8 MB loads slowly on GitHub.

Requires Python 3 with Playwright. Run `bun run build` first, with the same
sub-path base the site is published under.

    MSYS2_ENV_CONV_EXCL='VITE_BASE' VITE_BASE=/Aethera-Academy/ bun run build
    python scripts/shoot-walkthrough.py

Options (environment variables):
    BASE_URL  app root to tour instead of the local dist/client copy

The script prints the recorded file's path, then exits. It writes no other file.
"""

from __future__ import annotations

import os
import re
import tempfile

from playwright.sync_api import sync_playwright

from built_copy import serve_built_copy

SEED = """(() => {
  if (localStorage.getItem('aethera-academy/v5')) return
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
  for (const [subject, families, total, correct] of plans) {
    for (let i = 0; i < total; i += 1) {
      answers.push({
        id: `seed-${subject}-${i}`,
        subject,
        family: families[i % families.length],
        standard: 'Seed',
        prompt: 'Seed answer',
        correct: i < correct,
        xp: 5,
        at: now - (i % 6) * day - 3600000 - i * 60000,
      })
    }
  }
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
      traces: [{ letter: 'A', accuracy: 92, reps: 3, at: now - 3600000 }],
    }],
    activeId: 'l1',
    voice: { autoRead: false },
  }))
})()"""

server = None
BASE = os.environ.get("BASE_URL", "").rstrip("/")
if not BASE:
    BASE, server = serve_built_copy()
    print(f"serving dist/client at {BASE}")

video_dir = tempfile.mkdtemp(prefix="aethera-walkthrough-")
errors: list[str] = []

with sync_playwright() as p:
    try:
        browser = p.chromium.launch(channel="msedge", headless=True)
    except Exception as error:  # Edge may not be installed
        print(f"note: Edge unavailable ({error}); recording bundled Chromium instead")
        browser = p.chromium.launch(headless=True)
    context = browser.new_context(
        viewport={"width": 1440, "height": 900},
        record_video_dir=video_dir,
        record_video_size={"width": 1440, "height": 900},
        device_scale_factor=1,
    )
    context.add_init_script(SEED)
    page = context.new_page()
    page.on("pageerror", lambda e: errors.append(f"pageerror: {e}"))
    page.on(
        "console",
        lambda m: errors.append(f"console: {m.text}")
        if m.type == "error" and "Failed to load resource" not in m.text
        else None,
    )

    def glide(pixels: int) -> None:
        """Scroll like a hand on a trackpad, not a jump."""
        page.evaluate(
            """(px) => window.scrollTo({ top: px, behavior: 'smooth' })""",
            pixels,
        )
        page.wait_for_timeout(900)

    # Home.
    page.goto(f"{BASE}/", wait_until="load")
    page.wait_for_function("() => /Welcome back/.test(document.body.innerText)", timeout=30000)
    page.wait_for_timeout(2200)
    glide(520)

    # Play.
    page.goto(f"{BASE}/play", wait_until="load")
    page.wait_for_timeout(1800)
    glide(420)

    # A real mission: one answer, the reason, then the next question.
    page.goto(f"{BASE}/quest/math", wait_until="load")
    page.wait_for_function("() => document.body.innerText.includes('Question 1 of 10')", timeout=25000)
    page.wait_for_timeout(1600)
    page.evaluate("document.activeElement && document.activeElement.blur()")
    page.keyboard.press("1")
    page.wait_for_function("() => /correct|not quite/i.test(document.body.innerText)", timeout=20000)
    page.mouse.move(4, 4)
    page.wait_for_timeout(2000)
    page.evaluate("document.activeElement && document.activeElement.blur()")
    page.keyboard.press("Enter")
    page.wait_for_timeout(1400)

    # Trace, with a real stroke.
    page.goto(f"{BASE}/trace", wait_until="load")
    page.wait_for_timeout(1500)
    try:
        box = page.locator("canvas").first.bounding_box(timeout=3000)
    except Exception:  # the lab may draw with SVG instead
        box = None
    if box:
        x0 = box["x"] + box["width"] * 0.3
        y0 = box["y"] + box["height"] * 0.3
        page.mouse.move(x0, y0)
        page.mouse.down()
        for step in range(1, 24):
            page.mouse.move(x0 + step * 6, y0 + (step % 6) * 8)
            page.wait_for_timeout(18)
        page.mouse.up()
        page.wait_for_timeout(1200)

    # Art.
    page.goto(f"{BASE}/art", wait_until="load")
    page.wait_for_timeout(1500)

    # Music.
    page.goto(f"{BASE}/music", wait_until="load")
    page.wait_for_timeout(1500)

    # The 20-minute block.
    page.goto(f"{BASE}/session", wait_until="load")
    page.wait_for_timeout(1600)

    # Progress.
    page.goto(f"{BASE}/progress", wait_until="load")
    page.wait_for_timeout(1500)
    glide(460)

    # The parent corner, behind its PIN.
    page.goto(f"{BASE}/parent", wait_until="load")
    page.wait_for_timeout(700)
    page.fill("#parent-pin", "2026")
    page.get_by_role("button", name=re.compile(r"^Unlock$")).first.click()
    page.wait_for_timeout(2000)
    glide(360)

    # The certificate.
    page.goto(f"{BASE}/certificate", wait_until="load")
    page.wait_for_timeout(2000)

    video = page.video
    context.close()
    # The path has to be read while the recorder is still alive.
    path = video.path() if video else ""
    browser.close()

if server:
    server.shutdown()

if errors:
    for error in errors[:6]:
        print("ERROR:", error)

print()
print(f"recorded: {path}")
if not path or not os.path.exists(path):
    raise SystemExit("no video was written")
print(f"size: {os.path.getsize(path)} bytes")
if errors:
    raise SystemExit(1)
print("walkthrough recorded with no page error")
