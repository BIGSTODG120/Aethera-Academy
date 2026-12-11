"""The one place the drawing scripts read the numbers they print.

The infographic and the link card print the bank's size, the lab count and the
project count. Typing those into the HTML means a bank change leaves a false
number in a picture that is already published, so both pages carry tokens
instead and this module fills them from `scripts/print-claims.ts`, which reads
BANK_SIZE, SUBJECTS and PROJECT_COUNT from the app itself.

A picture has no text layer, so a PNG that was drawn before a bank change looks
correct forever. `stamp()` writes the numbers into the file's own metadata and
`stamps()` reads them back; `scripts/check-social.py` compares them with the
bank, so a stale picture fails instead of shipping.

    from claims import claims, fields, serve_page, stamp, stamps
"""

from __future__ import annotations

import functools
import http.server
import json
import os
import re
import struct
import subprocess
import threading
import zlib

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
PNG = b"\x89PNG\r\n\x1a\n"

# Token -> the claim it is filled from, in the order the page prints them.
TOKENS = {
    "QUESTIONS": "questions",
    "LABS": "labs",
    "PROJECTS": "projects",
    "ACCOUNTS": "accounts",
}

# The gallery shots a family can read the published count from, by the key
# `shoot-readme.py` writes them under. The shoot script checks each one still
# shows the current number and stamps the PNG with the bank it was shot
# against; `check-screens.py` fails when a bank change leaves an old stamp in
# one, because a picture has no text layer a reader could correct.
COUNT_SHOTS = {
    "home": "docs/screenshots/home.png",
    "mobile": "docs/screenshots/mobile-home.png",
    "map": "docs/screenshots/curriculum-map.png",
    "progress": "docs/screenshots/progress.png",
    "parent": "docs/screenshots/parent.png",
    "services": "docs/screenshots/services.png",
    "one-academy": "docs/screenshots/one-academy.png",
    "worksheet": "docs/screenshots/worksheet-studio.png",
    "practice-print": "docs/screenshots/practice-print.png",
}

_cache: dict[str, int] | None = None


def claims() -> dict[str, int]:
    """The numbers as the app holds them, asked of bun once per run."""
    global _cache
    if _cache is None:
        result = subprocess.run(
            ["bun", "run", "scripts/print-claims.ts"],
            cwd=ROOT,
            capture_output=True,
            text=True,
        )
        if result.returncode != 0:
            raise SystemExit(f"print-claims.ts failed: {result.stderr.strip()}")
        line = result.stdout.strip().splitlines()[-1]
        _cache = json.loads(line)
    return _cache


def fields() -> dict[str, str]:
    """The same numbers as the page should print them: 22,455 not 22455."""
    values = claims()
    return {
        "QUESTIONS": f"{values['questions']:,}",
        "LABS": str(values["labs"]),
        "PROJECTS": str(values["projects"]),
        "ACCOUNTS": str(values["accounts"]),
    }


def fill(html: str) -> str:
    """Replace every token, and refuse a page that still holds one."""
    for token, claim in TOKENS.items():
        html = html.replace("{{" + token + "}}", fields()[token])
    left = sorted(set(re.findall(r"\{\{[A-Z_]+\}\}", html)))
    if left:
        raise SystemExit(f"unknown token(s) in the page: {left}")
    return html


class _Handler(http.server.SimpleHTTPRequestHandler):
    """Serves the repo, filling the tokens of one page as it is requested."""

    page = ""

    def do_GET(self) -> None:  # noqa: N802 - the name http.server looks for
        path = self.path.partition("?")[0]
        if path.lstrip("/") == self.page:
            body = fill(open(os.path.join(ROOT, self.page), encoding="utf-8").read()).encode("utf-8")
            self.send_response(200)
            self.send_header("Content-Type", "text/html; charset=utf-8")
            self.send_header("Content-Length", str(len(body)))
            self.end_headers()
            self.wfile.write(body)
            return
        super().do_GET()

    def log_message(self, *args: object) -> None:  # keep the output to the results
        pass


def serve_page(page: str) -> tuple[str, http.server.ThreadingHTTPServer]:
    """Serve `page` from the repo root with its tokens filled."""
    handler = type("FilledPage", (_Handler,), {"page": page})
    server = http.server.ThreadingHTTPServer(
        ("127.0.0.1", 0), functools.partial(handler, directory=ROOT)
    )
    threading.Thread(target=server.serve_forever, daemon=True).start()
    port = server.server_address[1]
    return f"http://127.0.0.1:{port}/{page}", server


def stamp(path: str, source: str) -> dict[str, str]:
    """Write the claim values into the PNG as tEXt metadata, in place.

    The chunk goes right after IHDR, which the PNG spec allows, so the picture
    bytes are untouched and every viewer still reads the same image.
    """
    values = fields()
    data = open(path, "rb").read()
    if data[:8] != PNG:
        raise SystemExit(f"{path} is not a PNG")
    pos = 8
    length = struct.unpack(">I", data[pos : pos + 4])[0]
    pos += 12 + length  # past the IHDR chunk
    out = bytearray(data[:pos])
    for key, value in [("bank", values["QUESTIONS"]), ("labs", values["LABS"]), ("projects", values["PROJECTS"]), ("source", source)]:
        body = key.encode("latin-1") + b"\x00" + value.encode("latin-1")
        out += struct.pack(">I", len(body)) + b"tEXt" + body
        out += struct.pack(">I", zlib.crc32(b"tEXt" + body) & 0xFFFFFFFF)
    out += data[pos:]
    open(path, "wb").write(out)
    return {"bank": values["QUESTIONS"], "labs": values["LABS"], "projects": values["PROJECTS"], "source": source}


def stamps(path: str) -> dict[str, str]:
    """Read the claim values back out of a PNG."""
    data = open(path, "rb").read()
    out: dict[str, str] = {}
    pos = 8
    while pos + 8 <= len(data):
        length = struct.unpack(">I", data[pos : pos + 4])[0]
        kind = data[pos + 4 : pos + 8]
        body = data[pos + 8 : pos + 8 + length]
        if kind == b"tEXt":
            key, _, value = body.partition(b"\x00")
            out[key.decode("latin-1")] = value.decode("latin-1")
        if kind == b"IEND":
            break
        pos += 12 + length
    return out
