"""Records the README walkthrough: one pass across the academy, in a browser.

The tour seeds one learner (Maya, grades 6-8, the same record as the gallery),
loads the built copy and moves through Home, today's three, a real mission and
its reason, the review queue, mastery, the 20-minute block, a printable sheet,
the game room, the parent corner and the certificate, then ends on a card.

It records 1920x1080 at 25 fps into a WebM. Convert it to the README GIF with
the ffmpeg that ships inside imageio-ffmpeg:

    python -c "import imageio_ffmpeg,subprocess,sys; \
      subprocess.run([imageio_ffmpeg.get_ffmpeg_exe(),'-y','-i','RECORDED.webm', \
      '-vf','fps=12,scale=1100:-1:flags=lanczos,split[a][b];[a]palettegen=max_colors=160[p];[b][p]paletteuse=dither=bayer:bayer_scale=3', \
      '-loop','0','docs/walkthrough.gif'])"

Keep the GIF under roughly 8 MB: GitHub loads it inline.

Requires Python 3 with Playwright. Run `bun run build` first, with the same
sub-path base the site is published under.

    MSYS2_ENV_CONV_EXCL='VITE_BASE' VITE_BASE=/Aethera-Academy/ bun run build
    python scripts/shoot-walkthrough.py

Options (environment variables):
    BASE_URL  app root to tour instead of the local dist/client copy
"""

from __future__ import annotations

import os
import re
import tempfile

from playwright.sync_api import sync_playwright

from built_copy import serve_built_copy
from claims import fields

# The numbers on the end card and in the captions are read from the bank, so a
# recording made after a bank change cannot print an old count.
NUMBERS = fields()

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

# A caption bar sits over the page for each scene, so the video says what the
# viewer is looking at. It is decoration for the recording only: the app itself
# is never changed and the overlay is removed with the browser.
CAPTION = """(text) => {
  let el = document.getElementById('tour-caption')
  if (!el) {
    el = document.createElement('div')
    el.id = 'tour-caption'
    document.body.appendChild(el)
  }
  el.textContent = text
  Object.assign(el.style, {
    position: 'fixed',
    left: '50%',
    bottom: '30px',
    transform: 'translateX(-50%)',
    background: 'rgba(21, 22, 26, 0.94)',
    color: '#fffdf6',
    padding: '13px 26px',
    borderRadius: '999px',
    border: '2px solid rgba(255, 253, 246, 0.22)',
    fontFamily: '"Plus Jakarta Sans Variable", "Segoe UI", system-ui, sans-serif',
    fontSize: '21px',
    fontWeight: '800',
    letterSpacing: '-0.01em',
    lineHeight: '1.2',
    whiteSpace: 'nowrap',
    zIndex: '2147483646',
    pointerEvents: 'none',
    boxShadow: '0 10px 30px rgba(21, 22, 26, 0.25)',
    opacity: '1',
    transition: 'opacity 220ms ease',
  })
}"""

END_CARD = """() => {
  const el = document.createElement('div')
  el.id = 'tour-end'
  Object.assign(el.style, {
    position: 'fixed',
    inset: '0',
    zIndex: '2147483647',
    background: '#f6f2e7',
    backgroundImage:
      'radial-gradient(52rem 38rem at -6% -10%, rgba(185,239,82,0.95), transparent 58%),' +
      'radial-gradient(48rem 36rem at 106% 8%, rgba(246,168,182,0.85), transparent 60%),' +
      'radial-gradient(46rem 36rem at 96% 104%, rgba(53,216,240,0.55), transparent 62%)',
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    gap: '18px',
    fontFamily: '"Plus Jakarta Sans Variable", "Segoe UI", system-ui, sans-serif',
    color: '#15161a',
    textAlign: 'center',
    padding: '40px',
  })
  el.innerHTML = `
    <img src="${location.pathname.replace(/\\/[^/]*$/, '')}/icon-192.png" alt="" style="width:96px;height:96px;border-radius:24px;border:3px solid #15161a" />
    <div style="font-size:20px;font-weight:800;letter-spacing:0.16em;text-transform:uppercase;color:#454a53">Aethera Academy</div>
    <div style="font-size:76px;font-weight:800;line-height:0.98;letter-spacing:-0.045em;max-width:960px">Start with<br />one question.</div>
    <div style="font-size:24px;font-weight:700;color:#454a53">__BANK__ questions &middot; __LABS__ labs &middot; 0 accounts</div>
    <div style="margin-top:10px;font-size:22px;font-weight:800;background:#15161a;color:#fffdf6;padding:16px 30px;border-radius:999px">bigstodg120.github.io/Aethera-Academy</div>
  `
  document.body.appendChild(el)
}"""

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
        viewport={"width": 1920, "height": 1080},
        record_video_dir=video_dir,
        record_video_size={"width": 1920, "height": 1080},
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

    def glide(pixels: int, wait: int = 1100) -> None:
        """Scroll like a hand on a trackpad, not a jump."""
        page.evaluate(
            """(px) => window.scrollTo({ top: px, behavior: 'smooth' })""",
            pixels,
        )
        page.wait_for_timeout(wait)

    def caption(text: str) -> None:
        page.evaluate(CAPTION, text)
        page.wait_for_timeout(320)

    # Home.
    page.goto(f"{BASE}/", wait_until="load")
    page.wait_for_function("() => /Welcome back/.test(document.body.innerText)", timeout=30000)
    page.wait_for_timeout(1600)
    caption("Pick a name. That is the whole sign-up.")
    page.wait_for_timeout(1400)
    glide(300, 900)
    caption(f"{NUMBERS['QUESTIONS']} questions. No email, no account.")
    page.wait_for_timeout(1200)

    # Today's Three.
    page.evaluate(
        """() => {
            const card = document.querySelector('[aria-labelledby="today-three"]')
            if (card) window.scrollTo({ top: card.getBoundingClientRect().top + window.scrollY - 150, behavior: 'smooth' })
        }"""
    )
    page.wait_for_timeout(1200)
    caption("Three small things for today. Then stop.")
    page.wait_for_timeout(1800)

    # A real mission: one answer, the reason, then the next question.
    page.goto(f"{BASE}/quest/math", wait_until="load")
    page.wait_for_function("() => document.body.innerText.includes('Question 1 of 10')", timeout=25000)
    page.wait_for_timeout(1200)
    caption("A ten-question mission, four options, no timer.")
    page.wait_for_timeout(900)
    page.evaluate("document.activeElement && document.activeElement.blur()")
    page.keyboard.press("1")
    page.wait_for_function("() => /correct|not quite/i.test(document.body.innerText)", timeout=20000)
    page.mouse.move(4, 4)
    page.wait_for_timeout(600)
    caption("Every answer comes with the reason, written out in full.")
    page.wait_for_timeout(2400)
    page.evaluate("document.activeElement && document.activeElement.blur()")
    page.keyboard.press("Enter")
    page.wait_for_timeout(1400)

    # The review queue: every miss comes back.
    page.goto(f"{BASE}/review", wait_until="load")
    page.wait_for_timeout(1500)
    caption("A wrong answer lands in one queue, whatever lab it came from.")
    page.wait_for_timeout(1900)

    # Mastery: a score per skill, from the record on this device.
    page.goto(f"{BASE}/mastery", wait_until="load")
    page.wait_for_function("() => /What you can do/.test(document.body.innerText)", timeout=25000)
    page.wait_for_timeout(1200)
    caption("A practice score for every skill. Not a grade.")
    page.wait_for_timeout(1700)
    glide(300, 900)
    page.wait_for_timeout(900)

    # The 20-minute block.
    page.goto(f"{BASE}/session", wait_until="load")
    page.wait_for_timeout(1600)
    caption("Twenty minutes: warm up, mission, make, close.")
    page.wait_for_timeout(2000)

    # A printable sheet: the same questions, on paper.
    page.goto(f"{BASE}/worksheet", wait_until="load")
    page.wait_for_timeout(1900)
    caption("Screen to paper in one click. Answer key on page two.")
    page.wait_for_timeout(2200)
    glide(320, 900)
    page.wait_for_timeout(700)

    # The game room: a break that touches nothing.
    page.goto(f"{BASE}/games", wait_until="load")
    page.wait_for_timeout(1600)
    caption("Chess, checkers and a solo pool table. No XP, no streak.")
    page.wait_for_timeout(1800)

    # The parent corner, behind its PIN.
    page.goto(f"{BASE}/parent", wait_until="load")
    page.wait_for_timeout(700)
    page.fill("#parent-pin", "2026")
    page.get_by_role("button", name=re.compile(r"^Unlock$")).first.click()
    page.wait_for_timeout(1700)
    caption("A parent report built from the child's own work.")
    page.wait_for_timeout(1700)
    glide(280, 900)
    page.wait_for_timeout(600)

    # The certificate.
    page.goto(f"{BASE}/certificate", wait_until="load")
    page.wait_for_timeout(1800)
    caption("And a certificate you can print and keep.")
    page.wait_for_timeout(1900)

    # End card.
    page.evaluate(END_CARD.replace("__BANK__", NUMBERS["QUESTIONS"]).replace("__LABS__", NUMBERS["LABS"]))
    page.wait_for_timeout(3000)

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
