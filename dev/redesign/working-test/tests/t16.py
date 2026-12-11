import asyncio
from playwright.async_api import async_playwright
from navfix import subnav
ROW = """() => [...document.querySelectorAll('.tscroll[data-fit]')].map(sc => { const sec = sc.closest('section'), t = [...sec.children].find(x => x.classList.contains('tools')) || sec.querySelector('.tools'), f = [...sec.children].find(x => x.classList.contains('foot'));
  const kids = t ? [...t.children] : [], gap = kids.findIndex(k => k.classList.contains('gap')), say = k => k.matches('.gap') ? '|' : k.matches('.tend') ? '[' + [...k.children].map(c => c.innerText.split('\\n')[0].trim()).join(', ') + ']' : (k.innerText.split('\\n')[0].trim() || (k.matches('.chosen') ? '(chosen)' : k.tagName)) + (k.disabled ? '°' : '');
  return { id: sc.dataset.fit, row: kids.map(say).join('  '), ticks: sc.querySelectorAll('tbody [type=checkbox]').length, tickAll: !!sc.querySelector('thead [type=checkbox]'), foot: f ? [...f.children].filter(k => k.tagName === 'BUTTON').map(b => b.innerText + (b.disabled ? '°' : '')).join(', ') + ' / ' + (f.querySelector('[data-dress]') || {innerText: 'NO ROWS TEXT'}).innerText : 'NO FOOT', wraps: t ? Math.round(t.getBoundingClientRect().height) : 0, fits: sc.scrollWidth <= sc.clientWidth + 1 }; })"""
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(); errs = []
        c = await b.new_context(viewport={'width': 1440, 'height': 1000}); pg = await c.new_page(); pg.on('pageerror', lambda e: errs.append(str(e)[:300])); pg.on('console', lambda m: errs.append(m.text[:300]) if m.type == 'error' else None)
        await pg.goto('http://127.0.0.1:8811/index.html'); await pg.wait_for_selector('table.grid'); await pg.wait_for_timeout(600); E = pg.evaluate
        async def nav(page, sub=None):
            await pg.click(f'.nav [data-go={page}]'); await pg.wait_for_timeout(60)
            if sub: await subnav(pg, sub); await pg.wait_for_timeout(120)
        print('PLANTS', await E("[...document.querySelector('#tools').children].map(k => k.matches('.gap') ? '|' : (k.innerText.replace(/\\n+/g, ' ').trim() || '(chosen)') + (k.disabled ? '°' : '')).join('  ')"), '| foot:', await E("[...document.querySelectorAll('#tfoot button')].map(b => b.innerText + (b.disabled ? '°' : '')).join(', ')"))
        print('(° = faded; | = the gap between left and right; [ ] = the right-hand end)')
        for page, sub, clicks in [('plants', 'Groups', []), ('plants', 'Groups', ['[data-x=gopen]']), ('plants', 'Mushrooms', []), ('plants', 'Propagation', []), ('plants', 'Year in review', []), ('places', None, []), ('places', None, ['YARD']), ('places', 'Layouts', []), ('places', 'Homes', []),
                                  ('care', None, ['[data-x=cjtab][data-v=water]']), ('care', None, ['[data-x=wview][data-v=rhythm]']), ('care', None, ['[data-x=cjtab][data-v=feed]']), ('care', None, ['[data-x=ftile][data-v=rest]']), ('care', None, ['[data-x=cjtab][data-v=winter]', '[data-x=wtab][data-v=cold]']), ('care', None, ['[data-x=wtab][data-v=prep]']), ('care', None, ['[data-x=wtab][data-v=out]']),
                                  ('care', None, ['[data-x=cjtab][data-v=repot]']), ('care', 'Grow lights', []), ('care', 'Grow lights', ['[data-x=gltab][data-v=plan]']), ('care', 'Pots and mixes', [])]:
            await nav(page, sub)
            for k in clicks:
                if k == 'YARD': await E("(() => { const a = [...document.querySelectorAll('.tree [data-x]')].find(x => /^Yard/.test(x.innerText.trim())); a.click(); })()")
                else: await pg.click(k)
                await pg.wait_for_timeout(130)
            for t in await E(ROW): print(f"  {(sub or page)[:11]:<11} {t['id']:<10} {t['row'][:190]}\n{'':<25}ticks {t['ticks']}{' +all' if t['tickAll'] else ''} · foot: {t['foot']}{' · TITLE ROW WRAPS' if t['wraps'] > 70 else ''}{'' if t['fits'] else ' · SCROLLS'}")
        print('STATUS BUTTONS'); await nav('care'); await pg.click('[data-x=cjtab][data-v=feed]'); await pg.wait_for_timeout(100)
        print('  feeding:', await E("[...document.querySelectorAll('main .seg.row .btn')].map(b => b.innerText)"), '| corners of the middle one:', await E("getComputedStyle(document.querySelectorAll('main .seg.row .btn')[1]).borderRadius"), '| height', await E("Math.round(document.querySelector('main .seg.row .btn').getBoundingClientRect().height)"))
        await pg.click('[data-x=cjtab][data-v=water]'); print('  water:  ', await E("[...document.querySelectorAll('main .seg .btn')].map(b => b.innerText + ' r=' + getComputedStyle(b).borderRadius)"))
        await pg.click('[data-x=cjtab][data-v=look]'); print('  walk:', await E("[...document.querySelector('main .panel .bar').children].map(k => k.className + ': ' + k.innerText.replace(/\\n+/g, ' | '))"))
        await nav('care', 'Grow lights'); print('  lights tabs:', await E("[...document.querySelector('main .tabs').children].map(k => k.className === 'tabgap' ? '<set apart>' : k.innerText)"))
        print('TICKS AND FEET'); await nav('care'); await pg.click('[data-x=cjtab][data-v=water]'); await pg.wait_for_timeout(100); await pg.click('[data-x=wview][data-v=due]'); await pg.wait_for_timeout(100)
        T = "() => [document.querySelector('main .tools strong').innerText, document.querySelector('main .tools .chosen').innerText, [...document.querySelectorAll('main .tools button')].map(b => b.innerText + (b.disabled ? '°' : '')).join(', '), document.querySelectorAll('.tscroll tbody tr').length, [...document.querySelectorAll('main .foot button')].map(b => b.innerText + (b.disabled ? '°' : '')).join(', ')]"
        print('  water start:', await E(T)); await pg.check('.tscroll thead [type=checkbox]'); await pg.wait_for_timeout(120); print('  tick-all:   ', await E(T)); await pg.click('main .tools [data-x=tclear]'); await pg.wait_for_timeout(120); print('  Clear:      ', await E(T))
        await pg.click('main .foot [data-x=pgmore]'); await pg.wait_for_timeout(120); print('  Show more:  ', await E(T)); await pg.click('main .foot [data-x=pgall]'); await pg.wait_for_timeout(120); print('  Show all:   ', await E(T))
        await pg.check('.tscroll thead [type=checkbox]'); await pg.click('main .tools [data-x=wlogt][data-k=water]'); await pg.wait_for_timeout(150); print('  tick-all then Watered:', await E("[...document.querySelectorAll('main .tabs button')].map(b => b.innerText)[0]"), await E("[...document.querySelectorAll('main .seg .btn')].map(b => b.innerText)")); await pg.click('#toast [data-act=undo]'); await pg.wait_for_timeout(150)
        await pg.click('[data-x=cjtab][data-v=winter]'); await pg.click('[data-x=wtab][data-v=out]'); await pg.wait_for_timeout(120); print('  back outside: rows', await E("document.querySelectorAll('.tscroll tbody tr').length"), 'tick boxes', await E("document.querySelectorAll('.tscroll tbody [type=checkbox]').length")); await pg.check('.tscroll thead [type=checkbox]'); await pg.wait_for_timeout(120); print('    tick-all ->', await E(T))
        await nav('plants'); P = "() => [document.querySelector('#tools strong').innerText, document.querySelector('#tools .chosen').innerText, document.querySelectorAll('#grid tbody tr').length, [...document.querySelectorAll('#tfoot button')].map(b => b.innerText + (b.disabled ? '°' : '')).join(', ')]"
        await pg.check('#grid thead [type=checkbox]'); await pg.wait_for_timeout(120); print('  Plants tick-all:', await E(P)); await pg.click('#tools [data-x=tclear]'); await pg.wait_for_timeout(120); print('  Clear:', await E(P)); await pg.click('[data-act=showall]'); await pg.wait_for_timeout(200); print('  Show all:', await E(P))
        print('PICTURES'); print('  options:', await E("PICS.map(x => x[1])")); await pg.evaluate("X.picset({dataset:{v:'60'}})"); await pg.wait_for_timeout(200)
        out = [await E("Math.round(document.querySelector('#grid .pl img').getBoundingClientRect().width)")]
        for page, sub in [('plants', 'Groups'), ('places', None), ('care', None)]:
            await nav(page, sub)
            if sub == 'Groups': await pg.click('[data-x=gopen]'); await pg.wait_for_timeout(100)
            await pg.wait_for_timeout(120); out.append([sub or page, await E("picSize()"), await E("Math.round(document.querySelector('.tscroll .pl img').getBoundingClientRect().width)")])
        print('  set Medium on Plants ->', out); await pg.evaluate("X.picset({dataset:{v:'40'}})")
        await pg.screenshot(path='/home/claude/work/shots/g-water.png'); await pg.click('[data-x=cjtab][data-v=winter]'); await pg.click('[data-x=wtab][data-v=prep]'); await pg.wait_for_timeout(150); await pg.screenshot(path='/home/claude/work/shots/g-prep.png'); await nav('plants'); await pg.wait_for_timeout(200); await pg.screenshot(path='/home/claude/work/shots/g-plants.png')
        print('ERRORS', errs); await b.close()
asyncio.run(main())
