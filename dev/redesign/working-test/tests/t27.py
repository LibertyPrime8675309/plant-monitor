# November 26: "Light it wants" as a from / up-to pair on a five-step scale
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
        t = await E("Object.entries(all().reduce((m, p) => (m[p.light_summary] = (m[p.light_summary] || 0) + 1, m), {})).sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0])).map(x => x.join(': ')).join(', ')")
        chk('the 36 wordings read into nine ranges', t == 'Bright indirect: 40, Full sun: 27, Part sun: 15, Part sun to Full sun: 5, Medium to Bright indirect: 4, Bright indirect to Full sun: 3, Low to Medium indirect: 3, Bright indirect to Part sun: 2, Low to Bright indirect: 2', t)
        chk('every plant has both ends, in order', await E("all().every(p => LIGHTS.includes(p.light_from) && LIGHTS.includes(p.light_to) && LIGHTS.indexOf(p.light_from) <= LIGHTS.indexOf(p.light_to))"))
        rem = await E("all().filter(p => BASE.find(b => b.code === p.code) && stdLight(BASE.find(b => b.code === p.code).light_summary)[2] && p.light_notes !== BASE.find(b => b.code === p.code).light_notes).map(p => p.light_summary + ' <- ' + BASE.find(b => b.code === p.code).light_summary + ' => ' + p.light_notes.slice(0, 70))")
        for x in rem: print('  note:', x[:230])
        chk('remarks moved to the front of the Sunlight notes', len(rem) == 16, len(rem))
        chk('a remark the notes already make is not added twice', await E("all().filter(p => /tolerates medium/i.test(BASE.find(b => b.code === p.code).light_summary || '')).every(p => p.light_from === 'Medium indirect' && p.light_notes.endsWith(BASE.find(b => b.code === p.code).light_notes) && p.light_notes.toLowerCase().split('tolerates medium').length === 2)"))
        await pg.click('#tools [data-pop=cols]'); await W(); await pg.locator('.pop input[data-col=light]').check(); await W(300); await pg.keyboard.press('Escape'); await pg.click('#grid thead th:has-text("Light")'); await W(300); lo = await E("document.querySelector('#grid tbody tr').cells[document.querySelector('#grid tbody tr').cells.length - 1].innerText.trim()"); await pg.click('#grid thead th:has-text("Light")'); await W(300); hi = await E("document.querySelector('#grid tbody tr').cells[document.querySelector('#grid tbody tr').cells.length - 1].innerText.trim()")
        chk('the Light column shows the phrase and sorts dimmest to brightest', lo == 'Low light → Medium indirect' and hi == 'Full sun', [lo, hi]); await E("UI.cols = ['code','where','winter','health','water','tonight']; UI.sort = 'plant'; UI.dir = 1; saveUi(); refreshTable()")
        code = await E("all().find(p => p.light_summary === 'Part sun to Full sun').code"); await E(f"go('plant', {{ code: '{code}' }})"); await W(300); ov = await E("document.querySelector('main').innerText.replace(/\\n+/g, ' | ')"); chk('a plant\'s page: Light as one phrase, hours on their own line', 'Light | Part sun → Full sun | ' in ov and 'Hours of light | ' in ov, ov[ov.find('Light |'):ov.find('Light |') + 80])
        await pg.click('button:has-text("Edit details")'); await W(300); await pg.click('button:has-text("Sunlight")'); await W(300)
        chk('Edit details, Sunlight: two choosers of the five steps, dimmest first', await E("[...document.querySelector('[data-k=light_from]').options].map(o => o.text).join()") == 'Not set,Low light,Medium indirect,Bright indirect,Part sun,Full sun' and await E("document.querySelector('[data-k=light_from]').value + '|' + document.querySelector('[data-k=light_to]').value") == 'Part sun|Full sun' and await E("!document.querySelector('[data-k=light_summary]')"), await E("[...document.querySelectorAll('main .panel label.fl')].map(l => l.childNodes[0].textContent.trim()).join(' · ')"))
        await pg.select_option('[data-k=light_to]', 'Bright indirect'); await W(300); chk('lowering "up to" below "from" brings "from" down with it', await E(f"plant('{code}').light_from + '|' + plant('{code}').light_to + '|' + plant('{code}').light_summary") == 'Bright indirect|Bright indirect|Bright indirect', await E(f"plant('{code}').light_summary"))
        await pg.select_option('[data-k=light_from]', 'Low light'); await W(300); chk('a range again', await E(f"plant('{code}').light_summary") == 'Low to Bright indirect'); await pg.select_option('[data-k=light_from]', 'Full sun'); await W(300); chk('raising "from" above "up to" takes "up to" with it', await E(f"plant('{code}').light_summary") == 'Full sun')
        await pg.reload(); await pg.wait_for_selector('.nav'); await W(500); chk('kept after a reload', await E(f"plant('{code}').light_from + '|' + plant('{code}').light_to") == 'Full sun|Full sun')
        print('ERRORS', errs); print('FAILED:', FAIL if FAIL else 'none'); await b.close()
asyncio.run(main())
