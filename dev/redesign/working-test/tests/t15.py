import asyncio
from playwright.async_api import async_playwright
from navfix import subnav
TABLES = "() => [...document.querySelectorAll('.tscroll[data-fit]')].map(sc => { const sec = sc.closest('section'), t = sec.querySelector('.tools'); return { id: sc.dataset.fit, title: t ? (t.querySelector('strong') || {innerText: ''}).innerText : 'NO TITLE ROW', cols: !!sec.querySelector('[data-colsfor]'), pics: !!sec.querySelector('[data-picfor]'), handles: sc.querySelectorAll('.rz').length, heads: sc.querySelectorAll('thead th:not(.ck)').length, fits: sc.scrollWidth <= sc.clientWidth + 1 }; })"
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(); errs = []
        c = await b.new_context(viewport={'width': 1440, 'height': 1000}); pg = await c.new_page(); pg.on('pageerror', lambda e: errs.append(str(e)[:300])); pg.on('console', lambda m: errs.append(m.text[:300]) if m.type == 'error' else None)
        await pg.goto('http://127.0.0.1:8811/index.html'); await pg.wait_for_selector('table.grid'); await pg.wait_for_timeout(600); E = pg.evaluate
        async def nav(page, sub=None):
            await pg.click(f'.nav [data-go={page}]'); await pg.wait_for_timeout(60)
            if sub: await subnav(pg, sub); await pg.wait_for_timeout(120)
        def show(name, ts):
            for t in ts: print(f"   {name:<28} {t['id']:<11} title: {t['title'][:34]:<34} Columns {'yes' if t['cols'] else 'NO '}  Pictures {'yes' if t['pics'] else '-  '} handles {t['handles']}/{t['heads']}{'' if t['fits'] else '  SCROLLS'}")
        print('1 EVERY TABLE HAS THE BUTTON AND THE HANDLES')
        for page, sub, clicks in [('plants', 'Groups', []), ('plants', 'Groups', ['[data-x=gopen]']), ('plants', 'Mushrooms', []), ('plants', 'Propagation', []), ('plants', 'Year in review', []), ('places', None, []), ('places', 'Layouts', []), ('places', 'Homes', []),
                                  ('care', None, ['[data-x=cjtab][data-v=water]']), ('care', None, ['[data-x=wview][data-v=rhythm]']), ('care', None, ['[data-x=cjtab][data-v=feed]']), ('care', None, ['[data-x=cjtab][data-v=winter]', '[data-x=wtab][data-v=cold]']), ('care', None, ['[data-x=wtab][data-v=prep]']), ('care', None, ['[data-x=wtab][data-v=out]']),
                                  ('care', None, ['[data-x=cjtab][data-v=repot]']), ('care', None, ['[data-x=cjtab][data-v=rem]']), ('care', 'Grow lights', []), ('care', 'Grow lights', ['[data-x=gltab][data-v=plan]']), ('care', 'Pots and mixes', [])]:
            await nav(page, sub)
            for k in clicks: await pg.click(k); await pg.wait_for_timeout(120)
            show((sub or page) + ' ' + (clicks[-1].split('=')[-1].strip(']') if clicks else ''), await E(TABLES))
        print('2 WINTER: Plan detached?', await E("(() => { document.querySelector('[data-x=cjtab][data-v=winter]') ; const b = [...document.querySelectorAll('main .bar > *')]; return b.map(x => x.className + ': ' + x.innerText.replace(/\\n+/g, ' | ')); })()"))
        await nav('care'); await pg.click('[data-x=cjtab][data-v=winter]'); await pg.wait_for_timeout(100); print('   ', await E("[...document.querySelector('main .bar').children].map(x => x.className + ': ' + x.innerText.replace(/\\n+/g, ' | '))"))
        print('3 PICTURE SIZE'); await pg.click('[data-x=cjtab][data-v=water]'); await pg.wait_for_timeout(100)
        m = "() => { const i = document.querySelector('.tscroll .pl img'), r = document.querySelector('.tscroll tbody tr'), th = document.querySelector('.tscroll thead th:not(.ck)'); return { pic: Math.round(i.getBoundingClientRect().width) + 'x' + Math.round(i.getBoundingClientRect().height), file: i.getAttribute('src').slice(0, 12), row: Math.round(r.getBoundingClientRect().height), plantCol: Math.round(th.getBoundingClientRect().width), fits: document.querySelector('.tscroll').scrollWidth <= document.querySelector('.tscroll').clientWidth + 1 }; }"
        print('   options:', await E("PICS.map(x => x[1])"))
        for v in ['40', '60', '80']: await pg.evaluate(f"X.picset({{dataset:{{v:'{v}'}}}})"); await pg.wait_for_timeout(150); print('   ', v, await E(m))
        await pg.evaluate("X.picset({dataset:{v:'60'}})"); await pg.wait_for_timeout(100); await nav('plants'); await pg.wait_for_timeout(200); print('   Plants page at 60:', await E("(() => { const i = document.querySelector('#grid .pl img'); return [Math.round(i.getBoundingClientRect().width), i.getAttribute('src').slice(0, 8), document.querySelector('#grid').scrollWidth <= document.querySelector('#grid').clientWidth + 1]; })()"))
        await pg.reload(); await pg.wait_for_selector('table.grid'); await pg.wait_for_timeout(400); print('   after reload:', await E("[picSize(), getComputedStyle(document.documentElement).getPropertyValue('--pic')]"))
        await pg.evaluate("X.picset({dataset:{v:'40'}})"); await pg.wait_for_timeout(150); print('   back to 40 from the Plants table:', await E("picSize()"))
        print('4 DRAG A COLUMN EDGE (Plants table)')
        W = "() => [...document.querySelectorAll('#grid thead th')].map(t => Math.round(t.getBoundingClientRect().width))"
        async def drag(sel, dx):
            bb = await pg.locator(sel).bounding_box(); x, y = bb['x'] + bb['width'] / 2, bb['y'] + bb['height'] / 2
            await pg.mouse.move(x, y); await pg.mouse.down(); await pg.mouse.move(x + dx / 2, y); await pg.mouse.move(x + dx, y); await pg.mouse.up(); await pg.wait_for_timeout(150)
        w0 = await E(W); await drag('#grid .rz[data-k=where]', 60); w1 = await E(W); await drag('#grid .rz[data-k=where]', -400); w2 = await E(W)
        print('   before', w0, '\n   Where +60', w1, '\n   Where -400 (stops at its minimum', await E("rzMin('plants', 'where')"), ')', w2, '| saved:', await E("UI.cw"), '| sorted, still:', await E("(() => { document.querySelector('#grid [data-sort=code]').click(); return [...document.querySelectorAll('#grid thead th')].map(t => Math.round(t.getBoundingClientRect().width))[3]; })()"))
        await drag('#grid .rz[data-k=plant]', 150); w3 = await E(W); print('   Plant +150', w3, 'table', await E("[document.querySelector('#grid table').offsetWidth, document.querySelector('#grid').clientWidth]"))
        await pg.dblclick('#grid .rz[data-k=plant]'); await pg.wait_for_timeout(150); print('   double-click Plant edge ->', await E(W), await E("UI.cw.plants"))
        await pg.click('[data-pop=cols]'); await pg.click('[data-x=tauto]'); await pg.wait_for_timeout(150); print('   Automatic widths ->', await E(W) == w0, await E("UI.cw"))
        print('5 PLANTS: buttons for ticked rows'); btn = "() => [...document.querySelectorAll('#tools [data-bulk]')].map(b => b.innerText + (b.disabled ? ' (faded)' : ''))"
        print('   none ticked:', await E(btn)); await pg.locator('#grid [data-tick]').first.check(); await pg.wait_for_timeout(100); print('   one ticked:', await E(btn), await E("document.querySelector('#tools strong').innerText"))
        await pg.click('#tools [data-x=tclear]'); await pg.wait_for_timeout(100)
        print('6 GENERIC TABLE: Columns and drag (Care, Winter, Cold nights)'); await nav('care'); await pg.click('[data-x=cjtab][data-v=winter]'); await pg.click('[data-x=wtab][data-v=cold]'); await pg.wait_for_timeout(150)
        H = "() => [...document.querySelectorAll('.tscroll[data-fit=cold] thead th:not(.ck)')].map(t => t.innerText.trim().replace(/\\s*[▲▼]$/, '') + ' ' + Math.round(t.getBoundingClientRect().width))"
        print('   ', await E(H)); await pg.click('[data-pop="cols:cold"], [data-pop="topt:cold"]'); print('   menu:', await E("[...document.querySelectorAll('.pop label')].map(l => l.innerText + (l.querySelector('input').checked ? ' ✓' : '') + (l.querySelector('input').disabled ? ' (locked)' : ''))"))
        await pg.check('.pop [data-v=where]'); await pg.wait_for_timeout(120); await pg.uncheck('.pop [data-v=code]'); await pg.wait_for_timeout(120); print('   Where on, Code off; menu still open:', await E("!!document.querySelector('.pop')"), await E(H), 'fits:', (await E(TABLES))[0]['fits'])
        await pg.keyboard.press('Escape'); await drag('.tscroll[data-fit=cold] .rz[data-k=do]', 80); print('   What to do +80:', await E(H), '| saved', await E("UI.cw.cold")); await drag('.tscroll[data-fit=cold] .rz[data-k=do]', -500); print('   -500:', await E(H), 'min', await E("rzMin('cold', 'do')"))
        await pg.reload(); await pg.wait_for_selector('table.grid'); await pg.wait_for_timeout(400); await nav('care'); await pg.click('[data-x=cjtab][data-v=winter]'); await pg.wait_for_timeout(150); print('   after reload:', await E(H))
        await pg.click('[data-pop="cols:cold"], [data-pop="topt:cold"]'); await pg.click('.pop [data-x=tauto]'); await pg.wait_for_timeout(150); print('   automatic:', await E(H))
        await nav('care', 'Grow lights'); await pg.click('[data-pop="cols:lamps"]'); print('7 LIGHTS menu:', await E("[...document.querySelectorAll('.pop label')].map(l => l.innerText + (l.querySelector('input').checked ? ' ✓' : ''))")); await pg.check('.pop [data-v=par]'); await pg.wait_for_timeout(120); print('   PAR on:', await E("[...document.querySelectorAll('.tscroll thead th')].map(t => t.innerText.trim())"))
        await nav('plants', 'Groups'); await pg.click('[data-x=gopen]'); await pg.wait_for_timeout(120); print('8 GROUP: ', await E("[...document.querySelectorAll('main .tools button')].map(b => b.innerText + (b.disabled ? ' (faded)' : ''))"))
        print('ERRORS', errs); await b.close()
asyncio.run(main())
