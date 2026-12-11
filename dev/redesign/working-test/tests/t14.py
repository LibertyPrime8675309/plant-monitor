import asyncio
from playwright.async_api import async_playwright
ROW = "(() => { const t = document.querySelector('main .box .tools'); return { text: [...t.children].map(c => c.innerText.trim()).filter(Boolean), height: Math.round(t.getBoundingClientRect().height), head: [...document.querySelectorAll('main .head button')].map(b => b.innerText.trim()).filter(Boolean) }; })()"
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(); errs = []
        for vw in (1440, 1280, 1920):
            c = await b.new_context(viewport={'width': vw, 'height': 1000}); pg = await c.new_page(); pg.on('pageerror', lambda e: errs.append(str(e)[:200]))
            await pg.goto('http://127.0.0.1:8811/index.html'); await pg.wait_for_selector('table.grid'); await pg.wait_for_timeout(500); E = pg.evaluate
            await pg.click('.nav [data-go=care]'); print(vw, 'WATER  ', await E(ROW)); await pg.click('[data-x=cjtab][data-v=feed]'); await pg.wait_for_timeout(120); print(vw, 'FEEDING', await E(ROW))
            if vw == 1440:
                await pg.screenshot(path='/home/claude/work/shots/e-feed.png')
                await pg.click('[data-x=ftile][data-v=rest]'); print('   resting:', await E(ROW)); await pg.click('[data-x=ftile][data-v=due]')
                await pg.check('main [data-xc=ctickall]'); await pg.click('main .box .tools [data-x=flogticked]'); await pg.wait_for_selector('#dlg[open]'); await pg.fill('#dlg [name=other]', 'Fish emulsion'); await pg.click('#dlg button[type=submit]'); await pg.wait_for_timeout(200)
                print('   after logging for the 3 due:', await E(ROW), await E("[...document.querySelectorAll('main .seg.row .btn')].map(t => t.innerText.replace(/\\n+/g, ' '))"), await E("[...document.querySelectorAll('main .tabs button')].map(t => t.innerText)[1]"))
            await c.close()
        print('ERRORS', errs); await b.close()
asyncio.run(main())
