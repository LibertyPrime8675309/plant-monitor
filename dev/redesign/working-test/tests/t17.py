import asyncio
from playwright.async_api import async_playwright
from navfix import subnav
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(); errs = []
        c = await b.new_context(viewport={'width': 1440, 'height': 1000}); pg = await c.new_page(); pg.on('pageerror', lambda e: errs.append(str(e)[:300])); pg.on('console', lambda m: errs.append(m.text[:300]) if m.type == 'error' else None)
        await pg.goto('http://127.0.0.1:8811/index.html'); await pg.wait_for_selector('table.grid'); await pg.wait_for_timeout(600); E = pg.evaluate
        S = lambda n: pg.screenshot(path=f'/home/claude/work/shots/i-{n}.png')
        box = "(() => { const r = document.querySelector('#gq').getBoundingClientRect(); return [Math.round(r.left), Math.round(r.top), Math.round(r.width)]; })()"
        res = "(() => document.querySelector('#gres').hidden ? 'CLOSED' : [...document.querySelectorAll('#gres .gh, #gres .gr')].map(x => x.className === 'gh' ? '## ' + x.innerText : (x.getAttribute('aria-selected') === 'true' ? '>' : ' ') + x.innerText.replace(/\\n+/g, ' / ')))()"
        head = "(document.querySelector('main h1') || {}).innerText"
        print('1 SAME SPOT ON EVERY PAGE')
        spots = {}
        for go, sub in [('plants', None), ('plants', 'Groups'), ('plants', 'Year in review'), ('places', None), ('places', 'Layouts'), ('care', None), ('care', 'Grow lights'), ('weather', None), ('settings', None)]:
            await pg.click(f'.nav a.m[data-go={go}]'); await pg.wait_for_timeout(80)
            if sub: await subnav(pg, sub); await pg.wait_for_timeout(120)
            spots[f'{go}/{sub}'] = await E(box)
        await pg.click('.nav a.m[data-go=plants]'); await pg.wait_for_timeout(100); await pg.locator('#grid [data-open]').first.click(); await pg.wait_for_timeout(150); spots['a plant'] = await E(box)
        print('  ', set(map(tuple, spots.values())), len(spots), 'pages')
        print('2 TYPE AND OPEN')
        await pg.keyboard.press('Control+k'); print('   Ctrl+K focuses:', await E("document.activeElement.id")); await pg.keyboard.type('aloe', delay=30); await pg.wait_for_timeout(100); r = await E(res); print('   aloe ->'); [print('     ', x) for x in r]; await S('gsearch')
        await pg.keyboard.press('ArrowDown'); print('   down ->', [x for x in await E(res) if x.startswith('>')]); await pg.keyboard.press('Enter'); await pg.wait_for_timeout(200); print('   Enter opens:', await E(head), '| box now:', repr(await E("document.querySelector('#gq').value")), await E("document.querySelector('#gres').hidden"))
        for q, n in [('tall black', 0), ('porch shelf', None), ('cold', None), ('amend', 0), ('how often', 0), ('baraboo', 0), ('zzzz', None)]:
            await pg.keyboard.press('Control+k'); await pg.keyboard.type(q, delay=20); await pg.wait_for_timeout(100); r = await E(res); print(f'   {q} ->', r if isinstance(r, str) else [x.strip() for x in r][:9])
            if n is not None: await pg.keyboard.press('Enter'); await pg.wait_for_timeout(200); print('      opens:', await E(head), '|', await E("(document.querySelector('.tabs [aria-selected=true]') || {}).innerText"), '|', await E("[...document.querySelectorAll('main .seg.row [aria-pressed=true]')].map(x => x.innerText)"), '| crumb:', await E("(document.querySelector('.crumb') || {}).innerText"))
            else: await pg.keyboard.press('Escape'); await pg.keyboard.press('Escape')
        await pg.keyboard.press('Control+k'); await pg.keyboard.type('porch shelf', delay=20); await pg.wait_for_timeout(80); await pg.locator('#gres .gr:has-text("Porch shelf")').first.click(); await pg.wait_for_timeout(200); print('   click a group ->', await E(head), '| focus left the box:', await E("document.activeElement.id !== 'gq'"))
        await pg.keyboard.press('Control+k'); await pg.keyboard.type('philo', delay=20); await pg.wait_for_timeout(80); r = await E(res); print('   philo ->', [x.strip() for x in r if 'Plants' in x or 'All ' in x]); await pg.locator('#gres .gr:has-text("plants that match")').click(); await pg.wait_for_timeout(250)
        print('   "All N" opens:', await E(head), '| find box:', await E("document.querySelector('#q').value"), '| title:', await E("document.querySelector('#tools strong').innerText"), '| rows', await E("document.querySelectorAll('#grid tbody tr').length"))
        print('3 SIDEBAR TUCKED')
        await pg.keyboard.press('Control+\\'); await pg.wait_for_timeout(250); print('   tucked; head buttons:', await E("[...document.querySelectorAll('main .head .icon')].map(x => x.getAttribute('aria-label'))"))
        await pg.keyboard.press('Control+k'); await pg.wait_for_timeout(300); print('   Ctrl+K: sidebar out', await E("document.querySelector('#app').classList.contains('peek')"), 'focus', await E("document.activeElement.id")); await pg.keyboard.type('fig', delay=20); await pg.wait_for_timeout(120); print('   fig ->', [x.strip() for x in await E(res)][:4]); await S('gsearch-tucked')
        await pg.mouse.move(900, 500); await pg.wait_for_timeout(500); print('   pointer moved away while typing: still out', await E("document.querySelector('#app').classList.contains('peek')")); await pg.keyboard.press('Enter'); await pg.wait_for_timeout(300); print('   Enter opens:', await E(head), '| sidebar away again:', await E("!document.querySelector('#app').classList.contains('peek')"))
        await pg.click('main [data-act=gsearch]'); await pg.wait_for_timeout(300); print('   magnifier button: focus', await E("document.activeElement.id")); await pg.keyboard.press('Escape'); await pg.keyboard.press('Control+\\'); await pg.wait_for_timeout(200)
        print('4 FIND IN THIS TABLE (Care, Water)')
        await pg.click('.nav a.m[data-go=care]'); await pg.wait_for_timeout(200); await pg.click('[data-x=wview][data-v=due]'); await pg.wait_for_timeout(150)
        st = "(() => { const sc = document.querySelector('main .tscroll[data-fit]'), sec = sc.closest('section'); return { title: sec.querySelector('.tools strong').innerText, chosen: (sec.querySelector('.chosen') || {}).innerText, rows: sc.querySelectorAll('tbody tr').length, foot: sec.querySelector('.foot').innerText.replace(/\\n+/g, ' | '), all: sc.querySelector('thead [type=checkbox]').checked, w: [...sc.querySelectorAll('col')].map(x => x.style.width).join(' '), tabs: [...document.querySelectorAll('main .seg.row .btn')].map(x => x.innerText).slice(0, 3) }; })()"
        s0 = await E(st); print('   before:', s0); f = pg.locator('main .tools .find input'); await f.click(); await pg.keyboard.type('palm', delay=40); await pg.wait_for_timeout(150); s1 = await E(st); print('   palm:', s1, '| typed without losing the box:', await f.input_value(), await E("document.activeElement.dataset.xi"), '| widths same:', s0['w'] == s1['w']); await S('find')
        await pg.check('main thead [data-xc=ctickall]'); await pg.wait_for_timeout(120); print('   tick-all:', (await E(st))['chosen'], (await E(st))['all']); await f.fill(''); await pg.wait_for_timeout(150); s2 = await E(st); print('   find emptied:', s2['title'], s2['chosen'], 'tick-all', s2['all'], 'rows', s2['rows'])
        await f.click(); await pg.keyboard.type('p-0 10 days', delay=30); await pg.wait_for_timeout(150); print('   two words "p-0 10 days":', (await E(st))['title']); await f.fill('qqq'); await pg.wait_for_timeout(150); print('   no match:', await E("document.querySelector('main .nofind').innerText"), '|', (await E(st))['foot']); await S('find-none'); await pg.click('[data-x=tfindclear]'); await pg.wait_for_timeout(150); print('   Show every row:', (await E(st))['title'])
        await f.fill('palm'); await pg.wait_for_timeout(100); await pg.click('[data-x=tclear]'); await pg.click('.tabs button:has-text("Feeding")'); await pg.wait_for_timeout(150); await pg.click('.tabs button:has-text("Water")'); await pg.wait_for_timeout(150); print('   other tab and back keeps it:', await f.input_value(), '| another page and back keeps it too:', end=' '); await pg.click('.nav a.m[data-go=plants]'); await pg.click('.nav a.m[data-go=care]'); await pg.wait_for_timeout(150); print(repr(await f.input_value()))
        print('5 EVERY TABLE HAS THE SAME BOX')
        out = []
        async def chk(name):
            out.append((name, await E("[...document.querySelectorAll('main .tscroll[data-fit]')].map(sc => { const sec = sc.closest('section'), fb = sec.querySelector('.tools .tend .find input'); return sc.dataset.fit + ':' + (fb ? fb.placeholder === 'Find in this table' && fb.closest('.tend').firstElementChild === fb.parentNode : false); })"), await E("document.querySelector('#grid') ? !!document.querySelector('#tools .tend .find #q') : null"), await E("document.querySelectorAll('main .search').length")))
        await pg.click('.nav a.m[data-go=plants]'); await pg.wait_for_timeout(150); await chk('Plants')
        for sub in ['Groups', 'Mushrooms', 'Propagation', 'Year in review']: await subnav(pg, sub); await pg.wait_for_timeout(150); await chk(sub)
        await pg.click('.nav a.s:has-text("Groups")'); await pg.locator('[data-x=gopen]').first.click(); await pg.wait_for_timeout(150); await chk('a group')
        await pg.click('.nav a.m[data-go=places]'); await pg.wait_for_timeout(150); await chk('a spot')
        for sub in ['Layouts', 'Homes']: await subnav(pg, sub); await pg.wait_for_timeout(150); await chk(sub)
        await pg.click('.nav a.m[data-go=care]'); await pg.wait_for_timeout(150); await chk('Water')
        for tab in ['Feeding', 'Winter', 'Repotting', 'Reminders']: await pg.click(f'.tabs button:has-text("{tab}")'); await pg.wait_for_timeout(150); await chk(tab)
        for sub in ['Grow lights', 'Pots and mixes']: await subnav(pg, sub); await pg.wait_for_timeout(150); await chk(sub)
        for o in out: print('  ', o)
        print('6 PLANTS TABLE AND YEAR IN REVIEW')
        await pg.click('.nav a.m[data-go=plants]'); await pg.wait_for_timeout(150); print('   header:', await E("[...document.querySelector('main .head').children].map(x => x.tagName + ':' + x.innerText.replace(/\\n+/g, ' ').slice(0, 30))")); await pg.fill('#q', ''); await pg.click('#q'); await pg.keyboard.type('monstera', delay=40); await pg.wait_for_timeout(200); print('   monstera:', await E("document.querySelector('#tools strong').innerText"), '| box kept:', await pg.input_value('#q'), await E("document.activeElement.id")); await pg.check('[data-act=tickall]'); print('   tick-all:', await E("document.querySelector('#tools .chosen').innerText")); await pg.click('#tools [data-x=tclear]'); await pg.fill('#q', ''); await S('plants-find')
        await pg.click('.nav a.s:has-text("Year in review")'); await pg.wait_for_timeout(150); await pg.click('main .find input'); await pg.keyboard.type('fig', delay=40); await pg.wait_for_timeout(150); print('   review fig:', await E("document.querySelector('main .box .tools strong').innerText"), '|', await E("[...document.querySelectorAll('main .tscroll tbody tr')].map(r => r.cells[1].innerText)"))
        await pg.click('.nav a.s:has-text("Groups")'); await pg.locator('[data-x=gopen]').first.click(); await pg.wait_for_timeout(150); n0 = await E("document.querySelectorAll('main .tscroll tbody tr').length"); await pg.click('main .find input'); await pg.keyboard.type('p-0', delay=40); await pg.wait_for_timeout(120); await pg.check('[data-xc=gtickall]'); await pg.wait_for_timeout(100); print('   group: rows', n0, '->', await E("document.querySelectorAll('main .tscroll tbody tr').length"), '| tick-all:', await E("document.querySelector('main .chosen').innerText"), '| title:', await E("document.querySelector('main .box .tools strong').innerText"))
        print('ERRORS', errs); await b.close()
asyncio.run(main())
