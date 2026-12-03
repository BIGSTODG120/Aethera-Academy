"""Confirms the deployed Pages build renders and serves the bundle just built.

Runs in the Pages workflow after the deploy step. It loads APP_URL in Chromium,
checks a first visit renders, then seeds a learner (the app otherwise opens on
its first-run screen), waits for Home's lab cards and hashes the index-*.js the
page actually loaded. That hash must equal the one the build job wrote to
BUNDLE_HASH_FILE, so a stale edge cache, a wrong base path or a half-uploaded
deploy fails the job instead of quietly serving an older site. Without
BUNDLE_HASH_FILE, as in a direct run against a site this machine did not just
build, the render checks still run and the hash comparison is reported as
skipped rather than failed.

Requires Python 3 with Playwright:
    python -m pip install playwright
    python -m playwright install chromium
Run with: python scripts/verify-live.py

Environment:
    APP_URL            page to check (default https://bigstodg120.github.io/Aethera-Academy/)
    BUNDLE_HASH_FILE   file holding the sha256 of dist/client/assets/index-*.js;
                       only the first field of the first line is read, so both
                       `sha256sum ... | cut -d' ' -f1` and full `sha256sum` output work.
                       Optional: unset means the hash check is skipped
    ATTEMPTS           checks to make while a fresh deploy propagates (default 10)
"""

from __future__ import annotations

import hashlib
import os
import sys
import time

from playwright.sync_api import sync_playwright

from academy_vault import SEED

APP_URL = os.environ.get("APP_URL", "https://bigstodg120.github.io/Aethera-Academy/").rstrip("/")
HASH_FILE = os.environ.get("BUNDLE_HASH_FILE", "")
ATTEMPTS = int(os.environ.get("ATTEMPTS", "10"))
FAILED: list[str] = []


def check(name: str, ok: bool, detail: str = "") -> None:
    print(("PASS" if ok else "FAIL"), name, detail)
    if not ok:
        FAILED.append(name)


def skip(name: str, detail: str = "") -> None:
    print("SKIP", name, detail)


def wanted_hash() -> str:
    if not HASH_FILE:
        return ""
    try:
        with open(HASH_FILE, encoding="utf-8") as handle:
            text = handle.read().strip()
    except OSError as error:
        raise SystemExit(f"cannot read BUNDLE_HASH_FILE {HASH_FILE}: {error}") from error
    return text.split()[0].lower() if text else ""


def main() -> int:
    want = wanted_hash()
    if HASH_FILE and not want:
        raise SystemExit(f"BUNDLE_HASH_FILE {HASH_FILE} is empty")
    print(f"checking {APP_URL}")
    print(f"expected bundle sha256: {want or '(not given)'}")

    with sync_playwright() as p:
        try:
            browser = p.chromium.launch(channel="msedge", headless=True)
        except Exception:
            browser = p.chromium.launch(headless=True)
        context = browser.new_context(viewport={"width": 1280, "height": 900})
        page = context.new_page()
        errors: list[str] = []
        refused: list[str] = []
        page.on("pageerror", lambda e: errors.append(str(e)))
        page.on("console", lambda m: errors.append(m.text) if m.type == "error" else None)
        page.on(
            "response",
            lambda r: refused.append(f"{r.status} {r.url}") if r.status >= 400 and "favicon" not in r.url else None,
        )

        # The query string gives the CDN a cache key no earlier deploy used, so
        # every load below reads the copy this deployment uploaded.
        cache_bust = (want or "check")[:12]

        status = 0
        first_run_text = 0
        try:
            response = page.goto(f"{APP_URL}/?build={cache_bust}", wait_until="load", timeout=30000)
            status = response.status if response else 0
            # Wait for painted text, not just a mounted root: reading innerText
            # the moment React inserts its first node returns nothing on a fast
            # machine and made this check fail while the app was fine.
            page.wait_for_function("() => document.body.innerText.trim().length > 100", timeout=20000)
            first_run_text = page.evaluate("document.body.innerText.trim().length")
        except Exception as error:
            print(f"first visit did not render: {error}")
        check("page responds 200", status == 200, f"status {status}")
        check("a first visit renders", first_run_text > 100, f"{first_run_text} characters of text")

        context.add_init_script(SEED)
        labs = 0
        got = ""
        for attempt in range(1, ATTEMPTS + 1):
            try:
                page.goto(f"{APP_URL}/?build={cache_bust}", wait_until="load", timeout=30000)
                page.wait_for_selector('a[href$="/quest/math"]', timeout=15000)
            except Exception as error:
                print(f"attempt {attempt}: home did not render yet ({error})")
                time.sleep(10)
                continue
            labs = page.locator('main a[href*="/quest/"]').count()
            src = page.eval_on_selector('script[src*="assets/index-"]', "el => el.src")
            got = hashlib.sha256(page.request.get(src).body()).hexdigest()
            if not want or got == want:
                break
            print(f"attempt {attempt}: live bundle {got[:16]} is not the built one yet")
            time.sleep(10)

        check("home renders the lab cards", labs >= 10, f"{labs} lab links")
        if want:
            check(
                "bundle hash matches the build",
                bool(got) and got == want,
                f"live {got[:16]} vs built {want[:16]}" if got else "no bundle found",
            )
        else:
            skip("bundle hash matches the build", f"live {got[:16]}, set BUNDLE_HASH_FILE to compare" if got else "no bundle found")
        check("no console or page errors", not errors, "; ".join(errors[:5]))
        check("no failed requests", not refused, "; ".join(refused[:5]))
        context.close()
        browser.close()

    print()
    if FAILED:
        print("FAILED:", ", ".join(FAILED))
        return 1
    print("live build verified" if want else "live page verified (bundle hash not compared)")
    return 0


if __name__ == "__main__":
    sys.exit(main())
