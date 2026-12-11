import asyncio
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(); c = await b.new_context(viewport={'width': 1440, 'height': 900}); pg = await c.new_page()
        errs = []; pg.on('console', lambda m: errs.append(m.text) if m.type == 'error' else None); pg.on('pageerror', lambda e: errs.append('PAGEERROR ' + str(e)))
        await pg.goto('http://127.0.0.1:8811/index.html'); await pg.wait_for_selector('table.grid')
        E = pg.evaluate; T = lambda s: E(f"(document.querySelector({s!r})?.innerText || '').replace(/\\n+/g, ' | ')"); S = lambda n: pg.screenshot(path=f'/home/claude/work/shots/{n}.png')
        await pg.click('.nav [data-go=places]:not([data-sub])'); await pg.wait_for_timeout(300); await S('50-spot')
        print('tree', (await T('.tree'))[:330]); print('spot head', await T('.head .t'), '| crumb', await T('.crumb')); print('spot table', (await T('main table tbody'))[:330]); print('side', (await T('.two > div'))[:260])
        await pg.check('main [data-xc=ctickall]'); await pg.click('[data-x=spotwater]'); print('watered', await T('#toast')); await pg.click('#toast [data-act=undo]')
        await pg.click('.tree [data-kind=area][data-id="7"]'); await pg.wait_for_timeout(200); await S('51-room'); print('room head', await T('.head .t'), '| cards', (await T('.scards'))[:260])
        await pg.locator('[data-xc=ptick2]').nth(0).click(); await pg.locator('[data-xc=ptick2]').nth(1).click(); await pg.click('[data-x=tospot]'); await pg.select_option('dialog [name=s]', label='Side Table'); await pg.click('dialog button[type=submit]'); print('to spot', await T('#toast'), '| tree', (await T('.tree'))[190:330])
        await pg.locator('[data-x=spotmove][data-v="1"]').first.click(); print('moved order', await E("[...document.querySelectorAll('.scard a')].map(a => a.innerText)"))
        await pg.click('.head [data-x=addspot]'); await pg.fill('dialog [name=name]', 'Window ledge'); await pg.click('dialog button[type=submit]'); print('new spot', await T('.head .t'))
        await pg.click('[data-x=spotadd]'); await pg.fill('#gfind', 'fig'); await pg.locator('#glist label:visible input').first.check(); await pg.click('dialog button[type=submit]'); print('added here', await T('.head .t'), '|', await T('#toast'))
        await pg.click('[data-pop=spotmore]'); await pg.click('[data-x=spotdelete]'); await pg.click('dialog button[type=submit]'); print('deleted spot', await T('.head .t'))
        await pg.click('.tree [data-kind=home][data-id="1"]'); await pg.click('.head [data-x=addroom]'); await pg.fill('dialog [name=name]', 'Kitchen'); await pg.click('dialog button[type=submit]'); print('new room', await T('.head .t'), '| crumb', await T('.crumb'))
        await pg.click('[data-pop=areamore]'); await pg.click('[data-x=areadelete]'); await pg.click('dialog button[type=submit]'); print('deleted room ->', await T('.head .t'))
        await pg.keyboard.press('Control+Shift+Backslash'); print('tree tucked', await E("!document.querySelector('.filters')"), await T('.crumb')); await pg.keyboard.press('Control+Shift+Backslash')
        # layouts
        await pg.click('.nav [data-sub="Layouts"]'); await pg.wait_for_timeout(200); await S('52-layouts'); print('layouts', (await T('main'))[:420])
        await pg.click('[data-x=layopen][data-v="1"]'); await pg.wait_for_timeout(300); await S('53-layout'); print('layout', await T('.crumb'), '| look', (await T('.lyf'))[:420])
        await pg.click('.lyf button >> nth=0'); print('sel', (await T('.lywork > div:last-child .panel:last-child'))[:300])
        # drag plant 6 (Birkin) down in front view by one level gap
        box = await pg.locator('#lydraw svg[data-lyview=front] g[data-it="6"]').bounding_box(); s = float(await E("document.querySelector('#lydraw svg[data-lyview=front]').dataset.s"))
        await pg.mouse.move(box['x'] + box['width'] / 2, box['y'] + box['height'] / 2); await pg.mouse.down(); await pg.mouse.move(box['x'] + box['width'] / 2 + 3 * s, box['y'] + box['height'] / 2 + 23.5 * s, steps=6); await pg.mouse.up(); await pg.wait_for_timeout(200)
        print('after drag item6', await E("JSON.stringify((P.lays || META.layouts)[0].items.find(i => i.id === 6))"), '| head', await T('.crumb'))
        await S('54-layout-dragged'); await pg.click('[data-x=lyundo]'); print('undo z', await E("(P.lays || META.layouts)[0].items.find(i => i.id === 6).z")); await pg.click('[data-x=lyredo]'); print('redo z', await E("(P.lays || META.layouts)[0].items.find(i => i.id === 6).z"))
        await pg.fill('[data-xc=lynum][data-key=h]', '9'); await pg.keyboard.press('Tab'); print('h set', await T('.crumb'), '| focus', await E("document.activeElement.dataset.key"))
        await pg.keyboard.press('Escape'); await pg.locator('#lydraw svg[data-lyview=front] g[data-it="7"]').click(); await E("document.activeElement.blur()"); await pg.keyboard.press('ArrowRight'); print('arrow x', await E("(P.lays || META.layouts)[0].items.find(i => i.id === 7).x"))
        await pg.select_option('[data-xc=lyon]', label='Level 2'); print('on level 2 z', await E("(P.lays || META.layouts)[0].items.find(i => i.id === 7).z"))
        await pg.click('[data-x=lyaddlight]'); await pg.click('dialog button[type=submit]'); print('light added', await T('[data-x=lythings]')); await pg.click('[data-x=lyremove]'); print('removed', await T('[data-x=lythings]'))
        await pg.click('[data-x=lyaddplant]'); await pg.click('dialog button[type=submit]'); print('plant added', await T('[data-x=lythings]')); await pg.click('[data-x=lythings]'); await pg.click('[data-x=lyview][data-v=top]'); await pg.click('[data-x=lyzoom][data-v="1.25"]'); await S('55-layout-top')
        await pg.click('[data-x=lyback]'); await pg.locator('[data-x=layopen] >> text=Lay it out').first.click(); await pg.wait_for_timeout(300); await S('56-yard'); print('yard layout', await T('.crumb'), await T('[data-x=lythings]'), '|', await T('#toast'))
        # homes
        await pg.click('.nav [data-sub="Homes"]'); await pg.wait_for_timeout(200); await S('57-homes'); print('homes', (await T('main'))[:520])
        await pg.click('[data-x=hadd]'); await pg.fill('dialog [name=name]', 'Austin, TX'); await pg.click('dialog button[type=submit]'); await pg.click('main [data-x=psel2][data-kind=home]:has-text("Austin, TX")'); print('home added', await T('main h1'), '|', (await T('.two .panel dl'))[:160]); await pg.click('[data-pop=homemore]'); await pg.click('[data-x=hmain]'); print('main', await T('#toast')); await pg.click('#toast [data-act=undo]')
        await pg.click('.two .panel [data-x=psel2]'); print('to rooms', await T('.head .t'))
        # plants still ok + reload keeps
        await pg.click('.nav [data-go=plants]:not([data-sub])'); await pg.wait_for_selector('#grid table'); print('plants', await T('#tools strong')); await pg.reload(); await pg.wait_for_selector('#grid table'); await pg.click('.nav [data-go=places]:not([data-sub])'); await pg.click('.nav [data-sub="Layouts"]'); print('layouts after reload', (await T('main table'))[:200])
        print('ERRORS', errs); await b.close()
asyncio.run(main())
