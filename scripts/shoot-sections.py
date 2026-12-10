"""Takes the three close-ups the README uses inside its sections.

The gallery shows whole screens. These are the three cards that carry the
promise, cropped from the same seeded build, so a reader who scrolls the prose
sees the actual thing being described rather than a second full page:

    docs/sections/today.png      today's three tasks, ticked from the record
    docs/sections/session.png    the 20-minute block and its four parts
    docs/sections/worksheet.png  a printable practice sheet, answer key on page 2

Run `bun run build` first, with the sub-path base the site is published under:

    MSYS2_ENV_CONV_EXCL='VITE_BASE' VITE_BASE=/Aethera-Academy/ bun run build
    python scripts/shoot-sections.py
"""

from __future__ import annotations

import os

from PIL import Image
from playwright.sync_api import sync_playwright

from built_copy import serve_built_copy

OUT = {
    "today": "docs/sections/today.png",
    "session": "docs/sections/session.png",
    "worksheet": "docs/sections/worksheet.png",
}

# Maya, grades 6-8: the same seed the gallery and the walkthrough use, so the
# crops agree with every full screen beside them.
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
  const review = ['math', 'science', 'social', 'money', 'reading'].flatMap((subject, k) =>
    Array.from({ length: k < 4 ? 2 : 1 }, (_, i) => ({ id: `seed-miss-${subject}-${i}`, subject, at: now - (i + 1) * 3600000 })),
  )
  localStorage.setItem('aethera-academy/v5', JSON.stringify({
    version: 5,
    pin: '2026',
    learners: [{
      id: 'l1',
      profile: { explorer: 'Maya', ageBand: '6-8', stateCode: 'US', createdAt: 1 },
      xp: 6925,
      streak: 6,
      longestStreak: 6,
      lastDay: `${new Date().getFullYear()}-${String(new Date().getMonth() + 1).padStart(2, '0')}-${String(new Date().getDate()).padStart(2, '0')}`,
      sessions: 12,
      answers,
      review,
    }],
    activeId: 'l1',
    voice: { autoRead: false },
  }))
})()"""

BASE = os.environ.get("BASE_URL", "").rstrip("/")
server = None
if not BASE:
    BASE, server = serve_built_copy()
    print(f"serving dist/client at {BASE}")

problems: list[str] = []

with sync_playwright() as p:
    try:
        browser = p.chromium.launch(channel="msedge", headless=True)
    except Exception:
        browser = p.chromium.launch(headless=True)
    context = browser.new_context(viewport={"width": 1440, "height": 900}, device_scale_factor=2)
    context.add_init_script(SEED)
    page = context.new_page()
    errors: list[str] = []
    page.on("pageerror", lambda e: errors.append(str(e)))
    page.on(
        "console",
        lambda m: errors.append(m.text)
        if m.type == "error" and "Failed to load resource" not in m.text
        else None,
    )

    # One real mission first, so the board shows a finished task instead of an
    # untouched day.
    page.goto(f"{BASE}/quest/math", wait_until="load")
    page.wait_for_function("() => document.body.innerText.includes('Question 1 of 10')", timeout=30000)
    for index in range(10):
        page.evaluate("document.activeElement && document.activeElement.blur()")
        page.keyboard.press("1")
        page.wait_for_function("() => /correct|not quite/i.test(document.body.innerText)", timeout=20000)
        page.evaluate("document.activeElement && document.activeElement.blur()")
        page.keyboard.press("Enter")
        if index < 9:
            page.wait_for_function(
                f"() => document.body.innerText.includes('Question {index + 2} of 10')", timeout=20000
            )

    page.goto(f"{BASE}/", wait_until="load")
    page.wait_for_function("() => /Welcome back/.test(document.body.innerText)", timeout=30000)
    page.wait_for_timeout(1400)
    card = page.locator('[aria-labelledby="today-three"]').first
    card.scroll_into_view_if_needed()
    page.wait_for_timeout(500)
    card.screenshot(path=OUT["today"])
    print(f"today: {card.bounding_box()}")

    page.goto(f"{BASE}/session", wait_until="load")
    page.wait_for_function("() => /Four parts/.test(document.body.innerText)", timeout=30000)
    page.wait_for_timeout(1200)
    parts = page.locator("div.grid.gap-3", has_text="Warm up").first
    parts.scroll_into_view_if_needed()
    page.wait_for_timeout(500)
    parts.screenshot(path=OUT["session"])
    if page.locator("div.grid.gap-3", has_text="Warm up").count() == 0:
        problems.append("the session page has no four-part grid")
    print(f"session: {parts.bounding_box()}")

    page.goto(f"{BASE}/worksheet", wait_until="load")
    page.wait_for_function("() => /answer key/i.test(document.body.innerText)", timeout=30000)
    page.wait_for_timeout(1600)
    page.evaluate("window.scrollTo(0, 0)")
    page.wait_for_timeout(500)
    rect = page.evaluate(
        """() => {
            const r = document.querySelector('article.print-sheet').getBoundingClientRect()
            return { x: r.x + window.scrollX, y: r.y + window.scrollY, w: r.width }
        }"""
    )
    if not rect or not rect["w"]:
        problems.append("the worksheet has no printable sheet")
        raise SystemExit("no printable sheet")
    # The top of page 1 only: the sheet runs 1,368 px, and a five-foot crop in
    # the README would push the next section off the screen. A whole-page shot
    # is cropped with PIL, because an element shot on a tall page can capture the
    # scrolled viewport instead of the element.
    raw = os.path.join(os.path.dirname(OUT["worksheet"]), "worksheet-full.png")
    page.screenshot(path=raw, full_page=True)
    # The sheet is the only pure-white block on the cream page, so its side edges
    # are measured from the pixels rather than trusted to a layout box.
    def white_edges(image, near_x: int, near_y: int) -> tuple[int, int, int]:
        """Find the white sheet around a point, ignoring the text on it."""
        rgb = image.convert("RGB")
        px = rgb.load()
        w, h = rgb.size
        band = 500
        rows = range(near_y, min(h, near_y + band), 6)

        def column_white(x: int) -> float:
            hits = 0
            for y in rows:
                r, g, b = px[x, y]
                hits += r > 248 and g > 248 and b > 248
            return hits / max(1, len(list(rows)))

        left = near_x
        while left > 0 and column_white(left) > 0.5:
            left -= 2
        right = near_x
        while right < w - 1 and column_white(right) > 0.5:
            right += 2

        return left + 2, right, near_y

    with Image.open(raw) as full:
        scale = full.width / 1440  # the page is shot at the context's 2x
        probe_y = min(full.height - 200, round((rect["y"] + 300) * scale))
        left, right, _ = white_edges(full, round((rect["x"] + rect["w"] / 2) * scale), probe_y)
        top = round(rect["y"] * scale)
        full.crop((left, top, right, min(full.height, top + round(940 * scale)))).save(OUT["worksheet"])
    os.remove(raw)
    with Image.open(OUT["worksheet"]) as crop:
        print(f"worksheet: {crop.width} x {crop.height} from the top of page 1")

    context.close()
    browser.close()

if server:
    server.shutdown()

print()
for key, path in OUT.items():
    if not os.path.exists(path):
        problems.append(f"{key} was not written")
    else:
        print(f"wrote {path} ({os.path.getsize(path)} bytes)")
print(f"console and page errors: {errors[:4] if errors else 'none'}")
if problems or errors:
    for problem in problems:
        print("FAIL:", problem)
    raise SystemExit(1)
print("the three section close-ups match the current build")
