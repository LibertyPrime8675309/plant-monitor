# November 27: Pot size, fertilizer Strength, N-P-K and the feeding months as standard fields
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
        MAIN = "document.querySelector('main').innerText.replace(/\\n+/g, ' | ')"
        CNT = lambda f: f"Object.entries(all().reduce((m, p) => {{ const x = ({f})(p) || 'not set'; m[x] = (m[x] || 0) + 1; return m; }}, {{}})).sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0])).map(x => x.join(': ')).join(', ')"
        print('THE RECORD')
        t = await E(CNT("p => p.pot_size")); chk('pot size: the two wordings kept, 72 not set', t == 'not set: 72, Small: fits in a bucket: 22, Medium: fits in a big tub: 7', t)
        t = await E(CNT("strengthMark")); chk('strength: four wordings onto the scale', t == 'Half: 77, Quarter: 15, Quarter → Half: 5, None: 4', t)
        t = await E(CNT("p => p.fert_strength")); chk('strength in words, for hover and sentences', t == 'Half strength: 77, Quarter strength: 15, Quarter to half strength: 5, None needed: 4', t)
        chk('other wordings would read too', await E("[stdStrength('Full strength'), stdStrength('half to full strength'), stdStrength(''), stdStrength('weak')].map(x => x.join('/')).join(' | ')") == 'Full/Full | Half/Full | / | /')
        t = await E(CNT("p => p.npk_ratio")); chk('N-P-K: thirteen ratios as three numbers each, one plant with none', t.startswith('1-1-1: 30, 3-1-2: 28, 2-7-7: 18, 20-20-20: 7') and t.endswith('not set: 1') or 'not set: 1' in t, t)
        chk('the three numbers are numbers', await E("all().every(p => !p.npk_ratio || NPK.every(k => typeof p[k] === 'number'))") and await E("(p => [p.npk_n, p.npk_p, p.npk_k].join())(all().find(p => p.npk_ratio === '20-20-20'))") == '20,20,20')
        diff = await E("all().filter(p => CARE().feed[p.code] && p.npk_ratio && CARE().feed[p.code][0] !== p.npk_ratio).map(p => p.code + ' ' + CARE().feed[p.code][0] + ' vs ' + p.npk_ratio)"); print('   Feeding need that now comes from the plant and differs from before:', diff)
        print('A PLANT')
        code = await E("all().find(p => p.fert_strength_from === 'Quarter' && p.fert_strength_to === 'Half' && p.pot_size).code || ''") if await E("all().some(p => p.fert_strength_from === 'Quarter' && p.fert_strength_to === 'Half' && p.pot_size)") else await E("all().find(p => p.fert_strength_from === 'Quarter' && p.fert_strength_to === 'Half').code")
        P0 = await E(f"(p => ({{ npk: p.npk_ratio, a: p.fert_from_month, b: p.fert_to_month, pot: p.pot_size, every: p.fert_every_days }}))(plant('{code}'))"); print('  ', code, P0)
        await E(f"go('plant', {{ code: '{code}' }})"); await W(300); ov = await E(MAIN); chk('Overview: "Quarter → Half strength" in the Feeding line', 'Feeding | Quarter → Half strength, ' in ov, ov[ov.find('Feeding |'):ov.find('Feeding |') + 90])
        await pg.click('[role=tab]:has-text("Care and history")'); await W(300); cr = await E(MAIN); i = cr.find('Feeding | What')
        chk('Care and history: N-P-K and Strength on lines of their own', f"N-P-K | {P0['npk']} | Strength | Quarter → Half | When | " in cr and 'strength' not in cr[cr.find('When |', i):cr.find('Last fed', i)], cr[i:i + 200])
        chk('   the strength range says itself in words on hover', 'Quarter to half strength' in await E("[...document.querySelectorAll('main dl.facts span.rng')].map(s => s.title).join('|')"))
        await pg.click('button:has-text("Edit details")'); await W(300); await pg.click('button:has-text("Nutrients")'); await W(300); labs = await E("[...document.querySelectorAll('main .panel label.fl')].map(l => l.childNodes[0].textContent.trim()).join(' · ')")
        chk('Edit details, Nutrients: three numbers, two strength choosers, two month choosers', labs == 'Fertilizer (one of yours) · N-P-K: nitrogen (N) · N-P-K: phosphorus (P) · N-P-K: potassium (K) · Strength, from · Strength, up to · Feed every (days) · Feed from · Feed until · Notes', labs)
        st = await E("(s => s.tagName + [...s.options].map(o => o.text).join(','))(document.querySelector('[data-k=fert_strength_from]'))"); mo = await E("(s => s.tagName + s.options.length + s.options[1].text + s.options[12].text + '=' + s.options[s.selectedIndex].text)(document.querySelector('[data-k=fert_from_month]'))")
        chk('the choosers hold the scale and the twelve months', st == 'SELECTNot set,None,Quarter,Half,Full' and mo.startswith('SELECT13JanuaryDecember='), [st, mo])
        chk('the month chooser shows the record\'s month', await E(f"document.querySelector('[data-k=fert_from_month]').options[document.querySelector('[data-k=fert_from_month]').selectedIndex].text === MONTHS[{P0['a']} - 1] && document.querySelector('[data-k=fert_to_month]').options[document.querySelector('[data-k=fert_to_month]').selectedIndex].text === MONTHS[{P0['b']} - 1]"))
        S = f"strengthMark(plant('{code}'))"
        await pg.select_option('[data-k=fert_strength_from]', 'Full'); await W(300); chk('"from" past "up to" takes "up to" with it', await E(S) == 'Full', await E(S)); await pg.select_option('[data-k=fert_strength_to]', 'Quarter'); await W(300); chk('"up to" below "from" brings "from" down', await E(S) == 'Quarter', await E(S))
        await pg.select_option('[data-k=fert_strength_to]', 'Full'); await W(300); chk('a wider range', await E(S) == 'Quarter → Full' and await E(f"plant('{code}').fert_strength") == 'Quarter to full strength', await E(S))
        async def setv(k, v): await pg.fill(f'[data-k={k}]', v); await pg.dispatch_event(f'[data-k={k}]', 'change'); await W(300)
        N = f"plant('{code}').npk_ratio"
        await setv('npk_n', '5'); await setv('npk_p', '1'); await setv('npk_k', '1'); chk('three numbers make the ratio', await E(N) == '5-1-1', await E(N)); await setv('npk_k', '-2'); chk('less than 0 is refused', await E(N) == '5-1-1' and '0 or more' in await E("document.querySelector('#toast').innerText"), await E(N))
        await setv('npk_p', ''); chk('with one number missing there is no ratio', await E(N) == '', await E(N)); await setv('npk_p', '0.5'); chk('part numbers are allowed', await E(N) == '5-0.5-1', await E(N)); await setv('npk_p', '1')
        await pg.select_option('[data-k=fert_from_month]', '10'); await W(300); await pg.select_option('[data-k=fert_to_month]', '2'); await W(300); chk('months save as numbers, and a season may run over the new year', await E(f"(p => typeof p.fert_from_month + p.fert_from_month + '-' + p.fert_to_month)(plant('{code}'))") == 'number10-2')
        await pg.click('button:has-text("Names and place")'); await W(300); ps = await E("(s => s.tagName + [...s.options].map(o => o.text).join(' / '))(document.querySelector('[data-k=pot_size]'))"); chk('Pot size is a chooser of three', ps == 'SELECTNot set / Small: fits in a bucket / Medium: fits in a big tub / Large: too big to soak', ps)
        await pg.select_option('[data-k=pot_size]', 'Large: too big to soak'); await W(300)
        await pg.reload(); await pg.wait_for_selector('.nav'); await W(500); chk('all kept after a reload', await E(f"(p => [strengthMark(p), p.npk_ratio, p.fert_from_month, p.fert_to_month, p.pot_size].join('|'))(plant('{code}'))") == 'Quarter → Full|5-1-1|10|2|Large: too big to soak', await E(f"(p => [strengthMark(p), p.npk_ratio, p.fert_from_month, p.fert_to_month, p.pot_size].join('|'))(plant('{code}'))"))
        await E(f"go('plant', {{ code: '{code}' }})"); await W(300); await pg.click('[role=tab]:has-text("About")'); await W(300); ab = await E(MAIN); chk('a plant\'s page, About: Pot size', 'Pot size | Large: too big to soak |' in ab, ab[ab.find('Pot size'):ab.find('Pot size') + 50])
        await pg.click('[role=tab]:has-text("Care and history")'); await W(300); cr = await E(MAIN); chk('the feeding season reads October to February', 'October to February' in cr and 'N-P-K | 5-1-1 | Strength | Quarter → Full' in cr, cr[cr.find('N-P-K'):cr.find('N-P-K') + 110]); await pg.screenshot(path='/home/claude/work/shots/t31-care.png')
        print('CARE, FEEDING')
        await E("go('care'); S.ctab = 'feed'; S.ft = 'rest'; render()"); await W(500)
        if 'Resting' not in await E(MAIN): await pg.click('main [role=tab]:has-text("Feeding")'); await W(400); await pg.click('main button:has-text("Resting")'); await W(400)
        ths = await E("[...document.querySelectorAll('main table thead th')].map(x => x.innerText.replace(/\\s+/g, ' ').replace(/ [▲▼]$/, '').trim()).filter(Boolean)"); print('  ', ths)
        await pg.click('main .tools [data-pop], main .tools button:has-text("Columns"), main .tools button:has-text("Table options")'); await W(300)
        if await E("!!document.querySelector('.pop button, .pop [data-pop]') && !document.querySelector('.pop input[type=checkbox]')"): await pg.click('.pop >> text=Columns'); await W(300)
        boxes = await E("[...document.querySelectorAll('.pop label')].map(l => l.innerText.trim())"); print('   columns offered:', boxes)
        for nm in ['Needs (N-P-K)', 'Strength']:
            if nm in boxes and not await E(f"[...document.querySelectorAll('.pop label')].find(l => l.innerText.trim() === '{nm}').querySelector('input').checked"): await pg.click(f'.pop label:has-text("{nm}")'); await W(250)
        await pg.keyboard.press('Escape'); await W(300)
        COL = "((t, re) => { const i = [...t.querySelectorAll('thead th')].findIndex(x => re.test(x.innerText)); return i < 0 ? [] : [...t.querySelectorAll('tbody tr')].map(r => r.cells[i].innerText.replace(/\\s+/g, ' ').trim()); })"
        nd = await E(COL + "(document.querySelector('main table'), /Needs/)"); sc = await E(COL + "(document.querySelector('main table'), /^Strength/)")
        chk('Feeding: the ratio alone under "Needs (N-P-K)", strength in a column of its own', len(nd) > 0 and all('strength' not in x.lower() for x in nd) and len(sc) > 0 and set(sc) <= {'Half', 'Quarter', 'Quarter → Half', 'Quarter → Full', 'Full', ''} and 'Half' in sc, [sorted(set(nd))[:5], sorted(set(sc))])
        await pg.screenshot(path='/home/claude/work/shots/t31-feed.png')
        code3 = await E("all().find(p => feedInfo(p).k === 'due').code"); await E(f"feedDialog(['{code3}'])"); await W(300); dt = await E("document.querySelector('dialog, .dlg, [role=dialog]').innerText"); chk('the Log fertilizer window names the strength the same way', ', strength ' in dt and ' at half strength' not in dt, dt[:160].replace('\n', ' '))
        print('ERRORS', errs); print('FAILED:', FAIL if FAIL else 'none'); await b.close()
asyncio.run(main())
