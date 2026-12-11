import asyncio
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(); c = await b.new_context(viewport={'width': 1440, 'height': 900}); pg = await c.new_page()
        errs = []; pg.on('console', lambda m: errs.append(m.text) if m.type == 'error' else None); pg.on('pageerror', lambda e: errs.append('PAGEERROR ' + str(e)))
        await pg.goto('http://127.0.0.1:8811/index.html'); await pg.wait_for_selector('table.grid')
        E = pg.evaluate; T = lambda s: E(f"(document.querySelector({s!r})?.innerText || '').replace(/\\n+/g, ' | ')"); S = lambda n: pg.screenshot(path=f'/home/claude/work/shots/{n}.png')
        # Groups: right-hand alignment and steady widths
        await pg.click('.nav [data-sub="Groups"]'); await pg.wait_for_timeout(200)
        gap = "(() => [...document.querySelectorAll('table.grid tbody tr')].map(r => { const c = r.cells[3], d = c.querySelector('.c'), rg = document.createRange(); rg.selectNodeContents(d); const a = c.getBoundingClientRect(), b = rg.getBoundingClientRect(); return Math.round(a.right - b.right); }))()"
        print('1 space right of the value in "Cover or move tonight", each row:', await E(gap), '| heading right gap', await E("(() => { const t = document.querySelectorAll('table.grid th')[3], b = t.querySelector('button'), r = document.createRange(); r.selectNodeContents(b); return Math.round(t.getBoundingClientRect().right - r.getBoundingClientRect().right); })()"))
        widths = "[...document.querySelectorAll('table.grid th')].map(t => Math.round(t.getBoundingClientRect().width))"
        w0 = await E(widths); out = []
        for k in ['n', 'water', 'risk', 'kind', 'name', 'name']: await pg.click(f'[data-x=sort][data-sk={k}]'); out.append(await E(widths) == w0)
        print('2 groups column widths', w0, 'same after each sort:', out); await S('60-groups')
        await pg.click('.nav [data-go=plants]:not([data-sub])'); await pg.wait_for_selector('#grid table'); w0 = await E(widths); out = []
        for k in ['code', 'where', 'health', 'water', 'tonight', 'plant', 'plant']: await pg.click(f'[data-sort={k}]'); out.append(await E(widths) == w0)
        print('2 plants table widths same after each sort:', out)
        # Places menu and buttons
        await pg.click('.nav [data-go=places]:not([data-sub])'); await pg.wait_for_timeout(200); print('3 sub-links', await E("[...document.querySelectorAll('.nav a.s')].map(a => a.innerText)"), '| page', await T('.head h1'), '| current', await E("document.querySelector('.nav a.m[aria-current]').getAttribute('aria-current')"))
        print('4 buttons in the side list', await E("document.querySelectorAll('.filters .btn').length"), '| 6 spot head buttons', await E("[...document.querySelectorAll('.head .btn')].map(b => b.innerText)"))
        await pg.click('.tree [data-kind=home][data-id="1"]'); print('4 home head buttons', await E("[...document.querySelectorAll('.head .btn')].map(b => b.innerText)")); await pg.click('.tree [data-kind=area][data-id="7"]'); await pg.click('.tree [data-kind=spot][data-id="1"]')
        # the pick list
        await pg.click('[data-x=spotadd]'); await pg.wait_for_timeout(200); print('5 list rows', await E("document.querySelectorAll('#glist label').length"), '| heights of first five', await E("[...document.querySelectorAll('#glist label')].slice(0, 5).map(l => Math.round(l.getBoundingClientRect().height))"), '| list scrolls', await E("(() => { const g = document.querySelector('#glist'); return [g.clientHeight, g.scrollHeight]; })()")); await S('61-picklist'); await pg.click('dialog [data-close]')
        await pg.click('.nav [data-go=plants]:not([data-sub])'); await pg.click('.nav [data-sub="Groups"]'); await pg.click('[data-x=gopen] >> nth=0'); await pg.click('[data-x=gadd]'); print('5 groups list heights', await E("[...document.querySelectorAll('#glist label')].slice(0, 3).map(l => Math.round(l.getBoundingClientRect().height))")); await pg.click('dialog [data-close]')
        # measurements
        await pg.click('.nav [data-go=places]:not([data-sub])'); await pg.wait_for_timeout(200); await S('62-spot'); print('7 panel', (await T('.two > div .panel')))
        boards = "JSON.stringify((P.lays || META.layouts)[0].items.filter(i => i.kind === 'shelf').map(i => [i.name, i.z, i.w, i.d]))"; plants = "JSON.stringify((P.lays || META.layouts)[0].items.filter(i => i.kind === 'plant').map(i => [i.name.slice(0, 12), i.z]))"
        print('before', await E(boards), await E(plants), await E("JSON.stringify((({w, d, h}) => [w, d, h])((P.lays || META.layouts)[0]))"))
        await pg.click('[data-x=spotsheet]'); await S('63-measure'); await pg.fill('dialog [name=levels]', '4'); await pg.keyboard.press('Tab'); print('gap boxes after 4 levels', await E("document.querySelectorAll('dialog [name=gap]').length")); await pg.fill('dialog [name=w]', '30'); gaps = pg.locator('dialog [name=gap]'); await gaps.nth(0).fill('14'); await gaps.nth(1).fill('14'); await gaps.nth(2).fill('16'); await pg.click('dialog button[type=submit]'); await pg.wait_for_timeout(200)
        print('after', await E(boards), await E(plants), await E("JSON.stringify((({w, d, h}) => [w, d, h])((P.lays || META.layouts)[0]))")); print('7 head', await T('.head .t'), '| panel', (await T('.two > div .panel')), '| toast', await T('#toast')); await S('64-spot-after')
        await pg.click('#toast [data-act=undo]'); print('undo', await T('.head .t span'))
        await pg.click('.tree [data-kind=spot][data-id="2"]'); await pg.click('[data-x=spotsheet]'); print('uneven spot gaps', await E("[...document.querySelectorAll('dialog [name=gap]')].map(i => i.value)")); await pg.click('dialog [data-close]'); await pg.click('.two [data-x=layopen]'); print('layout from measurements', await T('.crumb'), '|', (await T('.lywork > div:last-child .panel:last-child'))[:200])
        await pg.click('[data-x=lyback]'); await pg.locator('[data-x=layopen] >> text=Lay it out').first.click(); await pg.fill('[data-xc=lysize][data-key=w]', '200'); await pg.keyboard.press('Tab'); await pg.wait_for_timeout(100); print('room size', await T('#lydraw figcaption'), '| focus', await E("document.activeElement.dataset.key"))
        print('ERRORS', errs); await b.close()
asyncio.run(main())
