"""Fails when a README gallery picture carries a bank size the bank has left.

A screenshot is a picture: nothing in it can be corrected by a later build, and
no reader can tell that "22,455 questions" was true the day it was taken.
`shoot-readme.py` therefore writes the numbers it shot against into each PNG
that prints the count, as tEXt metadata. This gate reads those stamps back and
compares them with the bank now:

- every count shot in `claims.COUNT_SHOTS` must exist, carry a stamp, and match
  the current questions, labs and projects;
- any other gallery picture that carries a stamp must match too, so a future
  stamp cannot rot unnoticed;
- a missing stamp is a failure, not a pass: an unstamped picture proves nothing.

    python scripts/check-screens.py
"""

from __future__ import annotations

import os
import sys

from claims import COUNT_SHOTS, fields, stamps

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
GALLERY = os.path.join(ROOT, "docs", "screenshots")
SOURCES = {"scripts/shoot-readme.py", "scripts/capture-academy-gallery.cjs"}
SHOOT = "re-run python scripts/shoot-readme.py"

values = fields()
failures: list[str] = []


def relative(path: str) -> str:
    return os.path.relpath(path, ROOT).replace(os.sep, "/")


counted: dict[str, str] = {}
for key, path in COUNT_SHOTS.items():
    full = os.path.join(ROOT, path)
    if not os.path.exists(full):
        failures.append(f"{path} is missing: {key} prints the bank size and must be shot and stamped")
    else:
        counted[os.path.abspath(full)] = key

stamped = 0
for name in sorted(os.listdir(GALLERY)):
    if not name.endswith(".png"):
        continue
    path = os.path.join(GALLERY, name)
    key = counted.get(os.path.abspath(path))
    marks = stamps(path)
    if key and not marks:
        failures.append(f"{relative(path)} carries no claim stamp: {SHOOT}")
        continue
    if not marks:
        continue
    stamped += 1
    if marks.get("source") not in SOURCES:
        failures.append(f"{relative(path)} was stamped by {marks.get('source')!r}, want one of {sorted(SOURCES)!r}")
    for mark, claim in (("bank", "QUESTIONS"), ("labs", "LABS"), ("projects", "PROJECTS")):
        if marks.get(mark) != values[claim]:
            failures.append(
                f"{relative(path)} was shot against {mark}={marks.get(mark)!r}, "
                f"the bank now says {values[claim]!r}: {SHOOT}"
            )

if failures:
    for line in failures:
        print(f"FAIL {line}")
    sys.exit(1)

print(
    f"gallery: {len(COUNT_SHOTS)} count shots stamped with {values['QUESTIONS']} questions, "
    f"{values['LABS']} labs and {values['PROJECTS']} projects ({stamped} stamped pictures current)"
)
