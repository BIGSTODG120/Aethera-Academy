"""Run an existing Python browser check with an explicitly selected browser.

CHROME_PATH overrides browser launch only; the original check is unchanged.
Without it, the original script chooses its usual Edge/Chromium runtime.
Example: python scripts/run-browser-check.py replay-review.py
"""
import os
from pathlib import Path
import runpy
import sys

scripts = Path(__file__).resolve().parent
if len(sys.argv) != 2 or Path(sys.argv[1]).name != sys.argv[1]:
    raise SystemExit('Pass one existing check filename in scripts/.')
target = scripts / sys.argv[1]
if not target.is_file() or target.suffix != '.py' or target == Path(__file__).resolve():
    raise SystemExit('Unknown Python check.')
executable = os.environ.get('CHROME_PATH')
if executable:
    if not Path(executable).is_file():
        raise SystemExit('CHROME_PATH does not identify a browser executable.')
    from playwright.sync_api import BrowserType
    original = BrowserType.launch
    def launch(self, *args, **kwargs):
        kwargs.pop('channel', None)
        kwargs['executable_path'] = executable
        return original(self, *args, **kwargs)
    BrowserType.launch = launch
    print(f'Browser override: {executable}', flush=True)
sys.path.insert(0, str(scripts))
sys.argv = [str(target)]
runpy.run_path(str(target), run_name='__main__')
