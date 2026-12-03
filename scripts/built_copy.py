"""Serves dist/client under the base path its index.html was built with.

The browser scripts take a BASE_URL, but their default has to work on a clean
clone, so the built copy is mounted on a free loopback port instead of asking
for `bun run preview` or a VITE_BASE build. GitHub Pages answers under
/Aethera-Academy/, so both do, and a script pointed at the deployed URL measures
the same paths. Run `bun run build` first.
"""

from __future__ import annotations

import http.server
import re
import threading
from functools import partial
from pathlib import Path

DIST = Path(__file__).resolve().parent.parent / "dist" / "client"
ASSET_PREFIX = re.compile(r'(?:src|href)="([^"]*/)assets/')


class BuiltCopy(http.server.SimpleHTTPRequestHandler):
    """Serves dist/client under the base path it was built with, like Pages."""

    base = "/"

    def do_GET(self) -> None:  # noqa: N802 - the name http.server looks for
        path, _, query = self.path.partition("?")
        if not path.startswith(self.base):
            self.send_error(404)
            return
        self.path = "/" + path[len(self.base) :].lstrip("/")
        if query:
            self.path += f"?{query}"
        super().do_GET()

    def log_message(self, *args: object) -> None:
        pass


def serve_built_copy() -> tuple[str, http.server.ThreadingHTTPServer]:
    index = DIST / "index.html"
    if not index.exists():
        raise SystemExit(f"no built copy at {DIST}. Run `bun run build` first, or set BASE_URL.")
    match = ASSET_PREFIX.search(index.read_text(encoding="utf-8"))
    prefix = match.group(1) if match else "/"
    BuiltCopy.base = prefix
    server = http.server.ThreadingHTTPServer(("127.0.0.1", 0), partial(BuiltCopy, directory=str(DIST)))
    threading.Thread(target=server.serve_forever, daemon=True).start()
    host, port = server.server_address[:2]
    return f"http://{host}:{port}{prefix.rstrip('/')}", server
