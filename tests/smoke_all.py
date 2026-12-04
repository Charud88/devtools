"""Smoke test: opens every tool (desktop + phone size) from disk, offline,
and reports script errors or anything wider than the screen.

    pip install playwright && playwright install chromium
    python tests/smoke_all.py
"""
import json, pathlib, subprocess
from playwright.sync_api import sync_playwright

ROOT = pathlib.Path(__file__).resolve().parent.parent
INDEX = (ROOT / 'index.html').as_uri()
ids = json.loads(subprocess.check_output(['node', '-e',
    "global.window=global;require(process.argv[1]);console.log(JSON.stringify(D88.tools.map(t=>t.id)))", str(ROOT / 'js' / 'registry.js')]))
problems = []
with sync_playwright() as p:
    browser = p.chromium.launch()
    for (w, h), mobile in [((1440, 1000), False), ((390, 844), True)]:
        page = browser.new_context(viewport={'width': w, 'height': h}, offline=True, is_mobile=mobile).new_page()
        errors = []
        page.on('pageerror', lambda e: errors.append(str(e)))
        page.on('console', lambda m: m.type == 'error' and errors.append(m.text))
        for tool in ids:
            errors.clear()
            page.goto(INDEX + '#/tool/' + tool)
            page.wait_for_timeout(400)
            built = page.evaluate("(document.querySelector('.tool-body')||{children:[]}).children.length")
            width = page.evaluate('document.documentElement.scrollWidth')
            if not built or errors or width > w:
                problems.append({'viewport': w, 'tool': tool, 'rendered': built, 'scrollWidth': width, 'errors': errors[:2]})
    browser.close()
print(f'Checked {len(ids)} tools at 2 screen sizes.')
print('All good.' if not problems else json.dumps(problems, indent=2))
