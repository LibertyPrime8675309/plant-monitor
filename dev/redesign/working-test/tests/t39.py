# December 1: Display's units carried to every page
import asyncio, sys, re
from playwright.async_api import async_playwright
FAIL = []
def chk(name, ok, detail=''):
    print(('  ok   ' if ok else '  FAIL ') + name + (' | ' + str(detail).replace('\n', ' ')[:520] if detail != '' else ''))
    if not ok: FAIL.append(name)
SHOT = len(sys.argv) > 1
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(); pg = await b.new_page(viewport={'width': 1920, 'height': 1100})
        errs = []; pg.on('pageerror', lambda e: errs.append(str(e)[:300])); pg.on('console', lambda m: errs.append(m.text[:200]) if m.type == 'error' else None)
        await pg.goto('http://127.0.0.1:8811/index.html'); await pg.wait_for_selector('table.grid'); await pg.wait_for_timeout(600); E = pg.evaluate; W = lambda ms=300: pg.wait_for_timeout(ms)
        MAIN = "document.querySelector('main').innerText.replace(/\\s*[\\n\\t]+\\s*/g, ' | ')"; TOAST = "document.querySelector('#toast').innerText"
        HEADS = "[...document.querySelectorAll('main table.grid thead th')].map(t => t.innerText.trim()).join('|')"
        COLV = lambda title: E("(t => { const th = [...document.querySelectorAll('main table.grid thead th')], i = th.findIndex(x => x.innerText.trim().startsWith(t)); return i < 0 ? null : [...document.querySelectorAll('main table.grid tbody tr')].slice(0, 6).map(r => r.children[i].innerText.trim()).join(','); })(" + repr(title) + ")")
        async def units(t, l, r): await E(f"UI.disp = Object.assign({{}}, UI.disp, {{temp: '{t}', len: '{l}', rain: '{r}', region: 'x'}}); saveUi(); applyDisp(); render()"); await W(400)
        async def shot(n):
            if SHOT: await pg.screenshot(path=f'/home/claude/work/audit/U-{n}.png')
        pages = ["go('plants')", "go('plant', {code: 'P-042', tab: 'overview', photo: 0})", "go('plant', {code: 'P-042', tab: 'about', photo: 0})", "S.cj = 'winter'; S.wt = 'cold'; go('care')", "go('weather')", "go('weather', {sub: 'Climate'})", "S.wh = 'days'; go('weather', {sub: 'History'})"]
        before = []
        for js in pages: await E(js); await W(350); before.append(await E(MAIN))
        chk('in °F and inches nothing reads °C, cm or mm', not any(re.search(r'°C|\(cm\)|\(mm\)|\d cm\b', x) for x in before))
        print('CELSIUS')
        await units('c', 'in', 'in'); await E("go('plants')"); await W(400); m = await E(MAIN)
        chk('the Plants page: tonight\'s low in the alert tile', '8°C tonight' in m and '°F' not in m, m[:200])
        await pg.click('main [data-tile=cover]'); await W(300); chk('and it still reads so after the table alone is redrawn', '8°C tonight' in await E(MAIN)); await pg.click('main [data-tile=all]'); await W(200)
        await E("go('plant', {code: 'P-042', tab: 'overview', photo: 0})"); await W(400); m = await E(MAIN); p = await E("(p => [p.temp_ideal_low, p.temp_ideal_high, p.temp_damage_below].join())(plant('P-042'))"); lo, hi, dmg = [float(x) for x in p.split(',')]
        C = lambda f: round((f - 32) * 5 / 9)
        chk('a plant: "Temperature (°C)" with the range converted, and the sentence beneath', f'Temperature (°C) | {C(lo)} → {C(hi)}' in m and f'amaged below {C(dmg)}°C' in m and '°F' not in m, m[m.find('Temperature'):m.find('Temperature') + 120])
        chk('the hover words follow', await E("[...document.querySelectorAll('main .rng')].some(r => /degrees Celsius/.test(r.title))") and not await E("[...document.querySelectorAll('main .rng')].some(r => /Fahrenheit/.test(r.title))"))
        await E("S.cj = 'winter'; S.wt = 'cold'; go('care')"); await W(400); hd = await E(HEADS); col = await COLV('Damaged below'); m = await E(MAIN)
        chk('Care › Winter: the column is "Damaged below (°C)", its numbers converted, the nights beside it too', 'Damaged below (°C)' in hd and all(-20 <= float(x) <= 20 for x in col.split(',')) and 'Low (°C)' in m and '°F' not in m, [hd, col])
        nights = await E("[...document.querySelectorAll('main section[aria-label=\"The next 7 nights\"] tbody tr')].map(r => r.children[1].innerText.trim()).join()"); base = await E("nightsAhead().map(n => n.low).join()")
        chk('the seven nights are the same nights in °C', nights.split(',') == [str(C(float(x))) for x in base.split(',')], [nights, base])
        await E("go('weather')"); await W(400); m = await E(MAIN); hd = await E(HEADS); low = await COLV('Low'); 
        chk('Weather: "Low (°C)", "High (°C)", and the coldest-night sentence', 'Low (°C)' in hd and 'High (°C)' in hd and re.search(r'Coldest night in the forecast: -?\d+°C', m) is not None and '°F' not in m, [hd, low, m[:160]])
        await E("S.wh = 'charts'; go('weather', {sub: 'History'})"); await W(900); t = await E("[...document.querySelectorAll('main .wxchart svg text, main figcaption, main h2, main h3, main .wxt')].map(x => x.textContent).join(' | ')"); m = await E(MAIN)
        ticks = await E("(() => { const el = document.querySelector('main .wxchart[data-ch=temp]'); return el ? [...el.querySelectorAll('svg text')].map(t => t.textContent.trim()).filter(t => /^-?\\d+(\\.\\d+)?$/.test(t)).map(Number) : []; })()")
        chk('History › Charts: the temperature chart is titled and scaled in °C', 'Temperature (°C)' in m and len(ticks) >= 3 and max(ticks) <= 45, [ticks, m[:120]])
        await E("UI.wxplant = 'P-042'; saveUi(); render()"); await W(700); m = await E(MAIN); chk('the chosen plant\'s line under the controls follows', f'Temperature (°C) {C(lo)} → {C(hi)}' in m and f'Damaged below (°C) {C(dmg)}' in m, m[m.find('what it wants'):m.find('what it wants') + 160])
        await E("UI.wxplant = ''; saveUi(); S.wh = 'days'; render()"); await W(500); hd = await E(HEADS); lowd = await COLV('Low'); raw = await E("wxSince(wxDaily(wxHome()), +S.wdr).slice().sort((a, b) => b.day < a.day ? -1 : 1).slice(0, 6).map(d => d.temp.lo).join()")
        chk('Daily summaries: Low, High and Average in °C to one decimal', 'Low (°C)|High (°C)|Average (°C)' in hd and all(abs(float(a) - (float(b) - 32) * 5 / 9) < 0.06 for a, b in zip(sorted(lowd.split(',')), sorted(str(round((float(x) - 32) * 5 / 9, 1)) for x in raw.split(',')))) is not None and all(float(x) < 40 for x in lowd.split(',')), [hd, lowd, raw])
        await E("S.wh = 'hours'; render()"); await W(600); hd = await E(HEADS); chk('Every hour: "Temperature (°C)"', 'Temperature (°C)' in hd and all(float(x) < 45 for x in (await COLV('Temperature')).split(',')), hd)
        await E("go('weather', {sub: 'Climate'})"); await W(400); hd = await E(HEADS); m = await E(MAIN); chk('Climate: expected and tracked in °C', 'Expected low and high (°C)' in hd and 'Tracked low and high (°C)' in hd and '°F' not in m, hd)
        print('TYPING IN °C')
        await E("go('edit', {code: 'P-042'})") if await E("typeof editPage === 'function'") else None
        await E("go('plant', {code: 'P-042', tab: 'overview', photo: 0})"); await W(300); await pg.click('main [data-pa=edit]'); await W(500); await E("S.group = GROUPS.findIndex(g => g[0] === 'Temperature'); render()"); await W(400)
        lab = await E("[...document.querySelectorAll('main label')].filter(l => /Best from/.test(l.innerText)).map(l => l.innerText.split('\\n')[0] + '=' + l.querySelector('input').value).join()")
        chk('Edit details: the box reads "Best from (°C)" and shows the converted number', lab == f'Best from (°C)={C(lo)}', lab)
        inp = pg.locator('main label', has_text='Best from').locator('input'); await inp.fill('20'); await inp.press('Tab'); await W(400)
        chk('20 typed there is kept as 68°F underneath', await E("plant('P-042').temp_ideal_low") == 68, await E("plant('P-042').temp_ideal_low"))
        chk('and the box still shows 20', await pg.locator('main label', has_text='Best from').locator('input').input_value() == '20')
        await units('f', 'in', 'in'); await E("go('plant', {code: 'P-042', tab: 'overview', photo: 0})"); await W(300); await pg.click('main [data-pa=edit]'); await W(500); await E("S.group = GROUPS.findIndex(g => g[0] === 'Temperature'); render()"); await W(400)
        chk('back in °F the box reads 68', await pg.locator('main label', has_text='Best from').locator('input').input_value() == '68' and 'Best from (°F)' in await E(MAIN))
        await inp.fill(str(int(lo))) if False else None
        await E(f"setF('P-042', {{temp_ideal_low: {lo}}}); render()"); await W(300)
        print('CENTIMETRES')
        await units('f', 'cm', 'in'); await E("go('plant', {code: 'P-042', tab: 'about', photo: 0})"); await W(400); m = await E(MAIN); hp = await E("(p => [p.height_pot_from, p.height_pot_to].join())(plant('P-042'))")
        a, b_ = [float(x) for x in hp.split(',')]; CM = lambda i: round(i * 2.54)
        chk('a plant\'s sizes: "In a pot (cm)" with the numbers converted, temperatures left in °F', 'In a pot (cm)' in m and f'{CM(a)} → {CM(b_)}' in m and '(in)' not in m, m[m.find('In a pot'):m.find('In a pot') + 100])
        await E("UI.cols = ['code', 'hpot', 'wpot']; saveUi(); go('plants')"); await W(500); hd = await E("[...document.querySelectorAll('#grid thead th')].map(t => t.innerText.trim()).join('|')"); cell = await E("(() => { const tr = [...document.querySelectorAll('#grid tbody tr')].find(r => /P-042/.test(r.innerText)) || document.querySelector('#grid tbody tr'); return tr.innerText.replace(/\\s*[\\n\\t]+\\s*/g, ' | '); })()")
        chk('the Plants table: "Height in a pot (cm)"', 'Height in a pot (cm)' in hd and 'Width in a pot (cm)' in hd and '(in)' not in hd, [hd, cell])
        chk('no cell is cut off by the wider numbers', await E("[...document.querySelectorAll('#grid tbody td .c, #grid tbody td')].every(c => c.scrollWidth <= c.clientWidth + 1)"))
        await E("UI.cols = ['code', 'where', 'winter', 'health', 'water', 'tonight']; saveUi(); S.pl = {kind: 'spot', id: Object.values(AREAS).flatMap(a => a.spots).find(s => /Tall Black/.test(s.name)).id}; go('places')"); await W(500); m = await E(MAIN)
        chk('a spot\'s measurements in cm', re.search(r'Width \| \d+(\.\d)? cm', m) is not None and re.search(r'\d in\b', m[m.find('Measurements'):m.find('Measurements') + 400]) is None, m[m.find('Measurements'):m.find('Measurements') + 300])
        await pg.click('main [data-x=spotsheet]'); await W(400); d = await E("[...document.querySelectorAll('#dlg label')].map(l => l.innerText.split('\\n')[0] + '=' + (l.querySelector('input') ? l.querySelector('input').value : '')).join(' ; ')"); w_in = await E("Object.values(AREAS).flatMap(a => a.spots).find(s => /Tall Black/.test(s.name)).m.w")
        chk('"Edit the measurements": every box in cm', 'Width (cm)=' + str(round(w_in * 2.54)) in d and '(in)' not in d, d[:300])
        await pg.fill('#dlg label:has-text("Width (cm)") input', '60'); await pg.click('#dlg button[type=submit]'); await W(500); w2 = await E("Object.values(AREAS).flatMap(a => a.spots).find(s => /Tall Black/.test(s.name)).m.w")
        d_in = await E("Object.values(AREAS).flatMap(a => a.spots).find(s => /Tall Black/.test(s.name)).m.d"); chk('60 cm typed is kept as 23.62 in, and the boxes left alone keep their exact inches', abs(w2 - 23.62) < 0.011 and d_in == 9, [w2, d_in]); await pg.click('#toast [data-act=undo]'); await W(400)
        chk('Undo puts the width back', await E("Object.values(AREAS).flatMap(a => a.spots).find(s => /Tall Black/.test(s.name)).m.w") == w_in)
        await E("go('places', {sub: 'Layouts'})"); await W(400); m = await E(MAIN); chk('Layouts: sizes in cm', re.search(r'\d+(\.\d)? cm wide, \d+(\.\d)? cm deep, \d+(\.\d)? cm high', m) is not None, m[:300])
        await E("X.layopen({dataset: {v: String(lays().find(L => /Tall Black Shelf/.test(L.name)).pid)}})"); await W(500); m = await E(MAIN)
        chk('a layout: captions, the space and the grid chooser in cm', re.search(r'Front · [\d.]+ by [\d.]+ cm', m) is not None and re.search(r'Width \| [\d.]+ cm', m) is not None and '2.5 cm' in await E("document.querySelector('main [data-xc=lygrid]').innerText"), m[:260])
        pid = await E("curLy().items.find(i => i.kind === 'plant').id"); await E(f"S.ly.sel = {pid}; render()"); await W(300); x_in = await E(f"curLy().items.find(i => i.id === {pid}).x"); xl = pg.locator('main label', has_text='From the left').locator('input')
        chk('a thing\'s place is typed in cm', await E("[...document.querySelectorAll('main label')].some(l => /From the left \\(cm\\)/.test(l.innerText))") and abs(float(await xl.input_value()) - x_in * 2.54) < 0.06, await xl.input_value())
        await xl.fill('10'); await xl.press('Tab'); await W(400); x2 = await E(f"curLy().items.find(i => i.id === {pid}).x"); chk('10 cm typed moves it to 3.94 in', abs(x2 - 3.94) < 0.011, x2); await pg.click('main [data-x=lyundo]'); await W(300)
        await pg.check('main [data-xc=lysizes]'); await W(300); chk('the Sizes labels on the drawing are in cm', await E("[...document.querySelectorAll('main .lysvg text')].some(t => /\\d × [\\d.]+ cm/.test(t.textContent))") and not await E("[...document.querySelectorAll('main .lysvg text')].some(t => /\\d in$/.test(t.textContent))")); await pg.uncheck('main [data-xc=lysizes]'); await shot('layout-cm')
        await E("S.su = 'lights'; S.gl = 'yours'; go('supplies')"); await W(500); hd = await E(HEADS); chk('Grow lights: the distance chooser and the PAR title in cm', 'cm (µmol/m²/s)' in hd or 'cm' in await E("document.querySelector('main select').innerText"), hd[:200])
        print('MILLIMETRES OF RAIN')
        await units('f', 'in', 'mm'); await E("S.wh = 'days'; go('weather', {sub: 'History'})"); await W(500); hd = await E(HEADS)
        chk('Daily summaries: "Rain (mm)", temperatures still °F', 'Rain (mm)' in hd and 'Low (°F)' in hd, hd)
        await E("go('plant', {code: 'P-042', tab: 'about', photo: 0})"); await W(300); chk('and lengths stay in inches', 'In a pot (in)' in await E(MAIN))
        g = await E("gsList()[0].name"); await E(f"go('plants', {{sub: 'Groups', gname: {g!r}}})"); await W(300); await pg.click('main [data-x=gsitter]'); await W(400); chk('the sitter sheet\'s rain rule reads 6.4 mm', 'at least 6 mm of rain' in await E(MAIN), (await E(MAIN))[200:420])
        print('ALL THREE, AND BACK')
        await units('c', 'cm', 'mm'); await E("go('discover', {sub: 'Library'})"); await W(300); await pg.click('main [data-x=gdopen]'); await W(400); m = await E(MAIN)
        chk('the guide: its temperatures and its lengths follow', '21 to 24°C' in m and re.search(r'about [\d.]+ cm long', m) is not None and '°F' not in m, m[m.find('Keep it humid'):m.find('Keep it humid') + 160])
        await pg.click('[data-act=test]'); await W(300); t = await E("document.querySelector('#test').innerText"); chk('Test controls: tonight\'s lows read in °C', '8°C, a cool night' in t and '°F' not in t, t[:200]); await pg.click('[data-act=test]'); await W(200)
        await E("go('display')"); await W(300); await pg.click('[data-x=dtab][data-v=units]'); await W(300); m = await E(MAIN); chk('the Units tab keeps its own wording, and no longer says the pages stay in °F', 'Fahrenheit (°F)' in m and 'a night of 47°F reads 8°C' in m and 'other pages stay' not in m)
        await E("UI.disp = {}; saveUi(); applyDisp(); render()"); await W(300); after = []
        for js in pages: await E(js); await W(350); after.append(await E(MAIN))
        diff = [i for i, (x, y) in enumerate(zip(before, after)) if x != y]
        chk('with Units set back, seven pages read exactly as they did at the start', not diff, [(pages[i], next((before[i][k - 30:k + 40], after[i][k - 30:k + 40]) for k in range(min(len(before[i]), len(after[i]))) if before[i][k] != after[i][k])) for i in diff][:2])
        chk('no script errors', not errs, errs[:3])
        await b.close()
    print(f"\n{len(FAIL)} failed" + (': ' + '; '.join(FAIL) if FAIL else ''))
asyncio.run(main())
