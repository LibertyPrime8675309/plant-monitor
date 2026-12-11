import asyncio
from playwright.async_api import async_playwright
SUBS = [None, 'Winter', 'Feeding', 'Grow lights', 'Pots and mixes', 'Turn the pots', 'Health walk-through', 'Repotting', 'Reminders', 'How often you water']
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(); errs = []
        c = await b.new_context(viewport={'width': 1440, 'height': 1000}); pg = await c.new_page(); pg.on('pageerror', lambda e: errs.append(str(e)[:300])); pg.on('console', lambda m: errs.append(m.text[:300]) if m.type == 'error' else None)
        await pg.goto('http://127.0.0.1:8811/index.html'); await pg.wait_for_selector('table.grid'); await pg.wait_for_timeout(600)
        for i, s in enumerate(SUBS):
            await pg.click('.nav [data-go=care]'); await pg.wait_for_timeout(80)
            if s: await pg.click(f'.nav a.s:has-text("{s}")'); await pg.wait_for_timeout(150)
            t = await pg.evaluate("document.querySelector('main').innerText.replace(/\\n+/g, ' | ').slice(0, 520)"); print('==', s or 'Care', '::', t)
            await pg.screenshot(path=f'/home/claude/work/shots/c{i}.png')
        print('ERRORS', errs); await b.close()
asyncio.run(main())
