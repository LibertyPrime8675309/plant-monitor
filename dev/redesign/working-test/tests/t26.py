# November 26: Growth as five steps with a Growth note
import asyncio
from playwright.async_api import async_playwright
FAIL = []
def chk(name, ok, detail=''):
    print(('  ok   ' if ok else '  FAIL ') + name + (' | ' + str(detail) if detail != '' else ''))
    if not ok: FAIL.append(name)
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(); pg = await b.new_page(viewport={'width': 1920, 'height': 1100})
        errs = []; pg.on('pageerror', lambda e: errs.append(str(e)[:300])); pg.on('console', lambda m: errs.append(m.text[:200]) if m.type == 'error' else None)
        await pg.goto('http://127.0.0.1:8811/index.html'); await pg.wait_for_selector('table.grid'); await pg.wait_for_timeout(500); E = pg.evaluate; W = lambda ms=250: pg.wait_for_timeout(ms)
        t = await E("GROWTHS.map(g => g + ' ' + all().filter(p => p.growth_rate === g).length).join(', ') + ', none ' + all().filter(p => !p.growth_rate).length")
        chk('the 24 wordings read into five steps', t == 'Slow 19, Slow to moderate 9, Moderate 25, Moderate to fast 18, Fast 29, none 1', t)
        n = await E("all().filter(p => p.growth_note).length"); notes = await E("[...new Set(all().filter(p => p.growth_note).map(p => p.growth_rate + ' | ' + p.growth_note))].sort()"); chk('every remark kept as a note', n == 34 and len(notes) == 19, [n, len(notes)])
        for x in notes: print('  note:', x)
        chk('no note is lost or left half-cut', all(x.split(' | ')[1][0].isupper() and not x.split(' | ')[1].startswith(('(', ';', ':')) for x in notes))
        await pg.click('#tools [data-pop=cols]'); await W(); g = await E("[...document.querySelectorAll('.pop label.popg')].map(x => x.innerText.replace(/\\s+/g, ' '))"); chk('Columns: Growth is in About the plant (thirteen there), off to start with', g[0] == 'About the plant 1 of 13' and not await E("document.querySelector('.pop input[data-col=growth]').checked"), g[0])
        await pg.locator('.pop input[data-col=growth]').check(); await W(300); await pg.keyboard.press('Escape'); await pg.click('#grid thead th:has-text("Growth")'); await W(300); f = await E("[...document.querySelectorAll('#grid tbody tr')].slice(0, 2).map(r => r.cells[r.cells.length - 1].innerText.trim())"); await pg.click('#grid thead th:has-text("Growth")'); await W(300); l = await E("[...document.querySelectorAll('#grid tbody tr')].slice(0, 1).map(r => r.cells[r.cells.length - 1].innerText.trim())")
        chk('the column sorts by the scale, not the alphabet', f[1] == 'Slow' and l == ['Fast'], [f, l]); await E("UI.cols = ['code','where','winter','health','water','tonight']; UI.sort = 'plant'; UI.dir = 1; saveUi(); refreshTable()")
        chk('no Growth filter was added', await E("[...document.querySelectorAll('.filters details')].map(d => d.querySelector('summary').innerText.trim()).join()") == 'Where,Winter plan,Health,Water,Tonight,Pets,Type,Growth cycle')
        code = await E("all().find(p => p.growth_note === 'Faster when it can climb').code"); await E(f"S.code = '{code}'; S.tab = 'about'; go('plant', {{ code: '{code}' }})"); await W(300); await pg.click('[data-tab=about]'); await W()
        chk('a plant\'s page: the step, with the note under it', 'Growth | Moderate | Faster when it can climb' in (await E("document.querySelector('main dl.facts').innerText.replace(/\\n+/g, ' | ')")), (await E("document.querySelector('main dl.facts').innerText.replace(/\\n+/g, ' | ')"))[-220:])
        await pg.click('button:has-text("Edit details")'); await W(300); await pg.click('.egroups button:has-text("About this plant"), button:has-text("About this plant")'); await W(300)
        chk('Edit details: Growth is a chooser of the five, Growth note a box beside it', await E("[...document.querySelector('[data-k=growth_rate]').options].map(o => o.text).join()") == 'Not set,Slow,Slow to moderate,Moderate,Moderate to fast,Fast' and await E("document.querySelector('[data-k=growth_rate]').value") == 'Moderate' and await E("document.querySelector('[data-k=growth_note]').value") == 'Faster when it can climb')
        await pg.select_option('[data-k=growth_rate]', 'Fast'); await W(); chk('changing the step keeps the note', await E(f"plant('{code}').growth_rate + '|' + plant('{code}').growth_note") == 'Fast|Faster when it can climb')
        await pg.fill('[data-k=growth_note]', ''); await pg.locator('[data-k=growth_note]').blur(); await W(); chk('the note can be emptied, and stays empty', await E(f"plant('{code}').growth_note") is None)
        await pg.fill('[data-k=growth_note]', 'Stalls in winter'); await pg.locator('[data-k=growth_note]').blur(); await W(); await pg.reload(); await pg.wait_for_selector('.nav'); await W(500); chk('kept after a reload', await E(f"plant('{code}').growth_rate + '|' + plant('{code}').growth_note") == 'Fast|Stalls in winter')
        print('ERRORS', errs); print('FAILED:', FAIL if FAIL else 'none'); await b.close()
asyncio.run(main())
