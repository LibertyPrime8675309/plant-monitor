import asyncio
from playwright.async_api import async_playwright
from navfix import subnav
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(); c = await b.new_context(viewport={'width': 1440, 'height': 900}); pg = await c.new_page()
        errs = []; pg.on('console', lambda m: errs.append(m.text) if m.type == 'error' else None); pg.on('pageerror', lambda e: errs.append('PAGEERROR ' + str(e)))
        await pg.goto('http://127.0.0.1:8811/index.html'); await pg.wait_for_selector('table.grid')
        E = pg.evaluate; T = lambda s: E(f"(document.querySelector({s!r})?.innerText || '').replace(/\\n+/g, ' | ')"); S = lambda n: pg.screenshot(path=f'/home/claude/work/shots/{n}.png')
        sub = lambda name: subnav(pg, name)
        # groups
        await sub('Groups'); print('groups', (await T('main'))[:230]); await pg.click('[data-x=gopen][data-v="Porch shelf"]'); await pg.wait_for_timeout(300); await S('40-group'); print('group head', await T('.head'), '| suits', (await T('.two .panel'))[:330])
        await pg.locator('[data-xc=gtick]').nth(0).click(); await pg.locator('[data-xc=gtick]').nth(1).click(); print('tools', (await T('.tools'))[:120]); await pg.click('[data-x=gdo][data-v=water]'); print('toast', await T('#toast'), '| water col', await E("[...document.querySelectorAll('table.grid tbody tr')].slice(0, 3).map(r => r.cells[6].innerText)"))
        await pg.locator('[data-xc=gtick]').nth(0).click(); await pg.click('[data-x=gdo][data-v=remove]'); print('after remove', await T('.head .t'))
        await pg.click('[data-x=gadd]'); await pg.fill('#gfind', 'aloe'); print('add list shown', await E("[...document.querySelectorAll('#glist label')].filter(l => l.style.display !== 'none').length")); await pg.locator('#glist label:visible input').first.check(); await pg.click('dialog button[type=submit]'); print('after add', await T('.head .t'))
        await pg.check('[data-xc=gtickall]'); await pg.click('[data-x=gdo][data-v=set]'); await pg.select_option('dialog [name=k]', 'water_every_days'); await pg.fill('dialog [name=v]', '9'); await pg.click('dialog button[type=submit]'); print('set', await T('#toast'))
        await pg.click('[data-x=grename]'); await pg.fill('dialog [name=name]', 'Porch shelf two'); await pg.click('dialog button[type=submit]'); print('renamed', await T('.head h1'))
        await pg.click('[data-pop=gmore]'); await pg.click('[data-x=gdelete]'); await pg.click('dialog button[type=submit]'); print('deleted', (await T('main'))[:120]); await pg.click('#toast [data-act=undo]'); print('undo', (await T('main'))[:140])
        await pg.click('[data-x=gnew]'); await pg.fill('dialog [name=name]', 'Bedroom'); await pg.click('dialog button[type=submit]'); print('new group', await T('.head .t'))
        # mushrooms
        await sub('Mushrooms'); await pg.wait_for_timeout(200); await S('41-mush'); print('mush', (await T('#mbox'))[:260]); print('filters closed at start', await E("document.querySelectorAll('.filters details[open]').length"))
        await pg.click('[data-x=fnew]'); await pg.fill('dialog [name=name]', 'Ink cap'); await pg.select_option('dialog [name=substrate]', 'Mulch or wood chips'); await S('42-find-dialog'); await pg.click('dialog button[type=submit]'); await pg.wait_for_timeout(300); print('added find', (await T('#mbox .note')), '|', await T('#toast'))
        await pg.fill('main [data-xi=tfind]', 'ink'); print('find', await T('main .tools strong'), '| focus', await E("document.activeElement.dataset.xi")); await pg.fill('main [data-xi=tfind]', ''); await pg.click('details[data-fk=m-sub] summary'); await pg.check('[data-xc=mf][value="Potting mix"]'); print('two filters', await T('#mbox .note')); await pg.click('.filters [data-x=mclear]')
        await pg.click('[data-x=fopen][data-v="F-002"]'); await pg.click('[data-x=fdelete]'); print('deleted', await T('#mbox .note'))
        # propagation
        await sub('Propagation'); await pg.wait_for_timeout(200); await S('43-prop'); print('prop', (await T('main .seg.row')), '|', (await T('.two .panel'))[:260])
        await pg.click('[data-x=pmark][data-v="Roots seen"]'); print('marked', await T('#toast')); await pg.click('[data-x=plost]'); print('lost', (await T('.two .panel dl')))
        await pg.click('[data-x=pnew]'); await pg.select_option('dialog [name=parent]', 'P-003'); await pg.select_option('dialog [name=method]', 'seed'); print('every auto', await pg.input_value('dialog [name=every]')); await pg.fill('dialog [name=count]', '4'); await pg.click('dialog button[type=submit]'); print('started', await T('main .seg.row'), '|', (await T('.two .panel h2')))
        await pg.click('[data-x=psel][data-v="PR-001"]'); await pg.click('[data-x=pplant]'); await pg.click('dialog button[type=submit]'); print('plant made', await T('#toast'), '|', (await T('.two .panel dl'))[:160])
        # photos
        await sub('Photos'); await pg.wait_for_timeout(600); await S('44-photos'); print('photos', (await T('main h2')), '| todo', (await T('.todo'))[:160])
        await pg.locator('[data-x=lassign]').first.click(); await pg.select_option('dialog [name=code]', 'P-003'); await pg.click('dialog button[type=submit]'); await pg.wait_for_timeout(500); print('assigned', await T('#toast'), '|', await T('main h2'))
        await pg.locator('[data-xc=tdone]').first.click(); print('todo ticked', await E("document.querySelectorAll('.panel h2')[1].innerText"), await T('#toast')); await pg.fill('#tnew', 'Roots of the orchid'); await pg.click('[data-x=tadd]'); print('todo added', (await T('.todo'))[:60])
        await pg.set_input_files('[data-xc=lup]', '/home/claude/work/data/photos/img_b9_p012_3.jpg'); await pg.wait_for_timeout(500); print('uploaded', await T('main h2'))
        # labels
        await sub('Labels'); await pg.wait_for_timeout(300); await S('45-labels'); print('labels', (await T('.two .panel'))[:200], '| qr svgs', await E("document.querySelectorAll('.label .qr svg').length"), '| qr modules', await E("document.querySelector('.label .qr svg path')?.getAttribute('d').length"))
        await pg.check('[data-xc=lb][value=card]'); await pg.wait_for_timeout(200); await S('46-cards'); await pg.check('[data-xc=lb][value=group]'); await pg.select_option('[data-xc=lbgroup]', 'Kitchen window'); print('group labels', await T('[data-x=lbprint]')); await pg.check('[data-xc=lb][value=place]'); print('place labels', await T('[data-x=lbprint]'), '|', (await T('.labels'))[:90]); await pg.click('[data-x=lbprint]'); print('print', await T('#toast'))
        await pg.click('[data-x=lbaddr]'); await pg.fill('dialog [name=addr]', 'http://plants.local:8080/'); await pg.click('dialog button[type=submit]'); print('addr', (await T('.two .panel dl')))
        # year in review
        await sub('Year in review'); await pg.wait_for_timeout(200); await S('47-review'); print('review', (await T('main .seg.row')), '|', (await T('.box .foot'))[:40])
        await pg.click('[data-x=rtile][data-v=hard]'); print('hard', await T('.tools .note'), '|', (await T('table.grid tbody tr'))[:120]); await pg.click('[data-x=rtile][data-v=all]'); await pg.click('main .find input'); await pg.keyboard.type('fig'); print('search', await T('.tools .note'), '| value', await pg.input_value('main .find input'), '| focus', await E("document.activeElement.id")); await pg.click('[data-x=sort][data-sk=photos]'); await pg.click('[data-x=rprint]')
        # table still fine, labels 'ticked', reload keeps
        await pg.click('.nav [data-go=plants]:not([data-sub])'); await pg.wait_for_selector('#grid table'); print('plants', await T('#tools strong')); await pg.reload(); await pg.wait_for_selector('#grid table'); await sub('Groups'); print('groups after reload', (await T('main table'))[:160])
        print('ERRORS', errs); await b.close()
asyncio.run(main())
