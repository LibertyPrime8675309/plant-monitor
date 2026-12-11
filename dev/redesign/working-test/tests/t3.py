import asyncio
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(); c = await b.new_context(viewport={'width': 1440, 'height': 900}, color_scheme='dark'); pg = await c.new_page()
        errs = []; pg.on('console', lambda m: errs.append(m.text) if m.type == 'error' else None); pg.on('pageerror', lambda e: errs.append('PAGEERROR ' + str(e)))
        await pg.goto('http://127.0.0.1:8811/index.html'); await pg.wait_for_selector('table.grid')
        E = pg.evaluate; S = lambda n: pg.screenshot(path=f'/home/claude/work/shots/{n}.png')
        # 4 filters closed at start
        print('4 open filter groups at start:', await E("document.querySelectorAll('.filters details[open]').length"))
        # 1 checkbox centred: offset of checkbox centre from cell centre, both sidebars open
        ctr = "(() => [...document.querySelectorAll('td.ck, th.ck')].slice(0, 3).map(c => { const a = c.getBoundingClientRect(), b = c.querySelector('input').getBoundingClientRect(); return Math.round((b.left + b.width / 2) - (a.left + a.width / 2)) + '/' + Math.round((b.top + b.height / 2) - (a.top + a.height / 2)); }))()"
        print('1 checkbox off-centre (x/y px), sidebars open:', await E(ctr))
        await pg.keyboard.press('Control+Backslash'); await pg.keyboard.press('Control+Shift+Backslash'); print('1 sidebars closed:', await E(ctr)); await pg.keyboard.press('Control+Backslash'); await pg.keyboard.press('Control+Shift+Backslash')
        # 2 columns popover keeps scroll; 3 table inside its box
        await pg.click('[data-pop=cols]'); box = await E("(() => { const a = document.querySelector('[data-pop=cols]').getBoundingClientRect(), b = document.querySelector('#tools .pop').getBoundingClientRect(); return [Math.round(a.left), Math.round(b.left), Math.round(a.bottom), Math.round(b.top)]; })()"); print('columns button left / menu left / button bottom / menu top:', box)
        for col in ['sci', 'home', 'type', 'family', 'group', 'pets', 'sure', 'light', 'photos']: await pg.click(f'[data-col={col}]')
        await E("document.querySelector('#tools .pop').scrollTop = 200"); await pg.click('[data-col=changed]'); print('2 menu scroll after choosing (was 200):', await E("document.querySelector('#tools .pop').scrollTop"))
        await pg.keyboard.press('Escape')
        print('3 table wider than its box:', await E("(() => { const g = document.querySelector('#grid'), b = document.querySelector('.tbox').getBoundingClientRect(), t = document.querySelector('table.grid').getBoundingClientRect(); return { boxW: Math.round(b.width), gridClient: g.clientWidth, gridScrollW: g.scrollWidth, pageScrollW: document.querySelector('main').scrollWidth, mainClient: document.querySelector('main').clientWidth, boxBottom: Math.round(b.bottom), win: innerHeight }; })()"))
        await E("document.querySelector('#grid').scrollLeft = 500; document.querySelector('#grid').scrollTop = 300"); await pg.wait_for_timeout(200); await S('30-allcols-scrolled')
        print('3 frozen: plant cell left / header top:', await E("(() => { const g = document.querySelector('#grid').getBoundingClientRect(), p = document.querySelector('td.pc').getBoundingClientRect(), h = document.querySelector('th.pc').getBoundingClientRect(); return [Math.round(document.querySelectorAll('td.pc')[8].getBoundingClientRect().left - g.left), Math.round(h.top - g.top)]; })()"))
        await pg.locator('[data-tick]').nth(8).click(); print('3 scroll kept after ticking:', await E("[document.querySelector('#grid').scrollLeft, document.querySelector('#grid').scrollTop]"))
        # plant page: 5 More under its button, 6 dialog colours, 7 scroll kept
        await E("document.querySelector('#grid').scrollTo(0, 0)"); await pg.click('[data-open="P-012"]'); await pg.wait_for_selector('.hero'); await pg.click('[data-pop=more]')
        print('5 More button left / menu left / button bottom / menu top:', await E("(() => { const a = document.querySelector('[data-pop=more]').getBoundingClientRect(), b = document.querySelector('.acts .pop').getBoundingClientRect(); return [Math.round(a.left), Math.round(b.left), Math.round(a.bottom), Math.round(b.top)]; })()")); await S('31-more'); await pg.keyboard.press('Escape')
        await pg.click('[data-pa=feed]'); print('6 dialog colours (dark device):', await E("(() => { const d = document.querySelector('#dlg'), s = getComputedStyle(d), i = getComputedStyle(d.querySelector('input')), p = getComputedStyle(d.querySelector('p')); return { bg: s.backgroundColor, text: s.color, inputBg: i.backgroundColor, inputText: i.color, note: p.color }; })()")); await S('32-feed-dialog'); await pg.click('dialog [data-close]')
        await pg.click('[data-tab=care]'); await E("document.querySelector('main').scrollTop = 600"); await pg.click('[data-tl=changes]'); a = await E("document.querySelector('main').scrollTop"); await pg.click('[data-pa=steps]'); b2 = await E("document.querySelector('main').scrollTop"); await pg.click('[data-tab=about]'); c2 = await E("document.querySelector('main').scrollTop"); await pg.click('[data-tab=photos]'); d2 = await E("document.querySelector('main').scrollTop")
        print('7 scroll after Changes / Show all steps / About tab / Photos tab (was 600):', a, b2, c2, d2)
        await pg.keyboard.press(']'); print('7 next plant starts at top:', await E("document.querySelector('main').scrollTop"))
        print('ERRORS', errs); await b.close()
asyncio.run(main())
