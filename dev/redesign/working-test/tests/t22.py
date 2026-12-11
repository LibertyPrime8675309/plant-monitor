import asyncio
from playwright.async_api import async_playwright
from navfix import subnav
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(); errs = []; pg = await b.new_page(viewport={'width': 1920, 'height': 1100}); pg.on('pageerror', lambda e: errs.append(str(e)[:200]))
        await pg.goto('http://127.0.0.1:8811/index.html'); await pg.wait_for_selector('table.grid'); await pg.wait_for_timeout(500); E = pg.evaluate
        lay = "[...document.querySelector('.pop').children].map(x => x.matches('.popg') ? '## ' + x.innerText : x.matches('label') ? x.innerText.trim() + (x.querySelector('input').checked ? '*' : '') : '(' + x.innerText.trim() + ')')"
        await pg.click('.nav a.m[data-go=weather]'); await pg.click('.nav a.s:has-text("History")'); await pg.wait_for_timeout(300); await pg.click('[data-pop=wxm]'); await pg.wait_for_timeout(150); m = await E(lay); await pg.mouse.click(900, 40)
        await pg.click('.tabs button:has-text("Every hour")'); await pg.wait_for_timeout(300); await pg.click('main .tools [data-pop^=cols]'); await pg.wait_for_timeout(150); c = await E(lay); await pg.screenshot(path='/home/claude/work/shots/n-cols.png')
        m = [x.split('\n')[0] if x.startswith('## ') else x for x in m]; c = [x.split('\n')[0] if x.startswith('## ') else x for x in c]
        gm = [x.split('\n')[0] for x in m if x.startswith('## ')]; gc = [x.split('\n')[0] for x in c if x.startswith('## ')]; print('groups, Measurements:', gm); print('groups, Columns:     ', gc, '| same order:', gm == gc)
        cnt = lambda L: {g: sum(1 for y in L[L.index(g) + 1:(L.index(gs[i + 1]) if i + 1 < len(gs) else len(L))] if not y.startswith('(')) for i, g in enumerate(gs)}
        gs = gm; a = cnt(m); gs = gc; bb = cnt(c); print('boxes a group, Measurements:', a); print('boxes a group, Columns:     ', bb, '| same:', a == bb)
        print('Columns menu, first lines:', c[:9]); print('last lines:', c[-4:])
        box = pg.locator('.pop label:has-text("Wind gusts") input').first; await box.scroll_into_view_if_needed(); t0 = await E("Math.round(document.querySelector('.pop').scrollTop)"); await box.click(); await pg.wait_for_timeout(200); print('tick Wind gusts: scroll', t0, '->', await E("Math.round(document.querySelector('.pop').scrollTop)"), '| heads:', await E("[...document.querySelectorAll('main .tscroll thead th')].map(x => x.innerText.trim().split('\\n')[0])")); await box.click() if False else await pg.locator('.pop label:has-text("Wind gusts") input').first.click(); await pg.mouse.click(900, 40)
        await pg.click('.nav a.m[data-go=care]'); await subnav(pg, 'Grow lights'); await pg.wait_for_timeout(300); await pg.click('main .tools [data-pop^=cols]'); await pg.wait_for_timeout(150); print('another table stays a plain list:', (await E(lay))[:5])
        print('ERRORS', errs); await b.close()
asyncio.run(main())
