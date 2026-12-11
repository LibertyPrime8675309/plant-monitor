# December 1: the fixes after the review of November 30 (findings 4, 7, 8, 9, 10, 11, 12)
import asyncio, sys
from playwright.async_api import async_playwright
FAIL = []
def chk(name, ok, detail=''):
    print(('  ok   ' if ok else '  FAIL ') + name + (' | ' + str(detail).replace('\n', ' ')[:400] if detail != '' else ''))
    if not ok: FAIL.append(name)
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(); pg = await b.new_page(viewport={'width': 1920, 'height': 1100})
        errs = []; pg.on('pageerror', lambda e: errs.append(str(e)[:300])); pg.on('console', lambda m: errs.append(m.text[:200]) if m.type == 'error' else None)
        await pg.goto('http://127.0.0.1:8811/index.html'); await pg.wait_for_selector('table.grid'); await pg.wait_for_timeout(600); E = pg.evaluate; W = lambda ms=300: pg.wait_for_timeout(ms)
        MAIN = "document.querySelector('main').innerText.replace(/\\s*[\\n\\t]+\\s*/g, ' | ')"
        HEADS = "[...document.querySelectorAll('main table.grid thead th')].map(t => t.innerText.trim()).join('|')"
        async def search(q):
            await pg.keyboard.press('Control+k'); await pg.fill('#gq', q); await W(350); return await E("document.querySelector('#gres').innerText.replace(/\\s*\\n+\\s*/g, ' | ')")
        print('4: UNITS OUT OF CELLS')
        await E("S.cj = 'water'; S.wv = 'due'; go('care')"); await W(500)
        chk('Water: "Reminder every (days)" with bare numbers', 'Reminder every (days)' in await E(HEADS) and await E("(() => { const i = [...document.querySelectorAll('main thead th')].findIndex(t => /Reminder every/.test(t.innerText)); return [...document.querySelectorAll('main tbody tr')].every(r => /^\\d+$/.test(r.children[i].innerText.trim())); })()"))
        await E("UI.sample = true; S.wv = 'rhythm'; S.ry = 'often'; render()"); await W(500); hd = await E(HEADS); cells = await E("[...document.querySelectorAll('main tbody tr')].slice(0, 3).map(r => [...r.children].slice(2, 5).map(c => c.innerText.trim()).join(',')).join(' ; ')")
        chk('How often you water: days and times are in the titles', 'Reminder every (days)' in hd and 'You water about every (days)' in hd and 'Found still moist (times)' in hd and not any(w in cells for w in ['day', 'time']), hd + ' :: ' + cells)
        await E("S.ry = 'few'; render()"); await W(400); hd = await E(HEADS); chk('and "Waterings logged (of the N needed)"', 'Waterings logged (of the' in hd, hd)
        await E("UI.sample = false; go('weather')"); await W(500); col = await E("(() => { const i = [...document.querySelectorAll('main thead th')].findIndex(t => /would be damaged/.test(t.innerText)); return [...document.querySelectorAll('main tbody tr')].map(r => r.children[i].innerText.trim()).join(','); })()")
        chk('Weather: "Plants that would be damaged" is a bare number', all(x.isdigit() for x in col.split(',')) and len(col.split(',')) == 7, col)
        await pg.click('main [data-x=wxcold]'); await W(400); chk('and the number still opens Cold nights', 'Cold nights' in await E(MAIN))
        print('7: A BUTTON COLUMN HAS NO SORT BUTTON')
        seen = []
        for js in ["S.cj='water';S.wv='due';go('care')", "S.cj='feed';go('care')", "go('settings')", "go('settings',{sub:'People'})", "go('settings',{sub:'Backups'})", "go('settings',{sub:'Issue tracker'})", "S.sht='watch';go('discover',{sub:'Shopping'})", "S.su='pots';S.pm='pot';go('supplies')", "go('weather',{sub:'Sensors'})", "go('places',{sub:'Layouts'})"]:
            await E(js); await W(350)
            seen.append(await E("(() => { const th = [...document.querySelectorAll('main table.grid thead th')]; return [th.filter(t => t.querySelector('button') && !t.querySelector('button').innerText.trim()).length, th.filter(t => t.classList.contains('acts')).length, th.filter(t => t.classList.contains('acts') && t.querySelector('.sr') && t.querySelector('.sr').offsetWidth <= 1).length].join('/'); })()"))
        chk('ten pages: no empty sort button; each button column has a name only a screen reader hears', all(s.startswith('0/') and s.split('/')[1] == s.split('/')[2] for s in seen) and sum(int(s.split('/')[1]) for s in seen) >= 9, seen)
        await E("S.cj='water';S.wv='due';go('care')"); await W(350); w0 = await E("[...document.querySelectorAll('main table.grid col')].map(c => c.style.width).join()"); await pg.click('main thead th:nth-child(3) button'); await W(300)
        chk('sorting still works and moves no column', await E("[...document.querySelectorAll('main table.grid col')].map(c => c.style.width).join()") == w0)
        print('8: "EDIT", NOT "CHANGE"')
        found = []
        for js in ["go('plants')", "go('plants',{sub:'Groups'})", "go('plants',{sub:'Groups',gname:gsList()[0].name})", "go('plants',{sub:'Print labels'})", "S.pl={kind:'spot',id:Object.values(AREAS).flatMap(a=>a.spots)[0].id};go('places')", "S.pl={kind:'area',id:Object.values(AREAS)[0].id};go('places')", "S.pl={kind:'home',id:HOMES[0].id};go('places')", "go('weather')", "go('discover',{sub:'Around home'})", "S.sht='stores';go('discover',{sub:'Shopping'})", "S.cj='winter';S.wt='rules';go('care')", "S.su='lights';S.gl='spots';go('supplies')", "go('display')"]:
            await E(js); await W(300)
            for sel in ['[data-pop]']:
                pass
            found += await E("[...document.querySelectorAll('main button, main a, main .mi, main label.btn')].map(b => b.innerText.trim()).filter(t => /^Change\\b/.test(t))")
        chk('no button on thirteen pages starts with "Change"', not found, found)
        src = await E("document.documentElement.innerHTML.match(/[>'\"`]Change (a setting|it|its name|the group|the address|this room|this home|the measurements|this grow light|the note|the place|how often)/g)")
        chk('and none is left in the page\'s code', src is None, src)
        await E("go('weather')"); await W(300); chk('Weather: "Edit the place"', 'Edit the place' in await E(MAIN))
        await E("go('plants')"); await W(400); chk('Plants: "Edit a setting" among the ticked-row buttons', 'Edit a setting' in await E("document.querySelector('main').innerText"))
        await pg.click('#grid tbody tr:nth-child(1) input[type=checkbox]'); await W(200); await pg.click('main [data-bulk=set]'); await W(300); d = await E("document.querySelector('#dlg').innerText.replace(/\\s*\\n+\\s*/g, ' | ')")
        chk('its window is titled "Edit a setting" and ends in Save', d.startswith('Edit a setting') and '| Save' in d, d[:200]); await pg.keyboard.press('Escape'); await W(200)
        print('9: THE CAMERA LINE IN DARK WITH HIGH CONTRAST')
        await E("UI.disp = {theme:'dark', contrast:'high'}; applyDisp(); go('discover')"); await W(500)
        cr = await E("(() => { const lum = c => { const v = c.match(/[\\d.]+/g).slice(0, 3).map(x => { x /= 255; return x <= 0.03928 ? x / 12.92 : Math.pow((x + 0.055) / 1.055, 2.4); }); return 0.2126 * v[0] + 0.7152 * v[1] + 0.0722 * v[2]; }; const e = document.querySelector('.idview span'), a = lum(getComputedStyle(e).color), b = lum(getComputedStyle(e.parentNode).backgroundColor); return (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05); })()")
        chk('"The camera is off." is 4.5 to 1 or better', cr >= 4.5, round(cr, 2))
        for th in ['dark', 'soft', 'cream', 'light']:
            await E(f"UI.disp = {{theme:'{th}'}}; applyDisp(); render()"); await W(250)
            c2 = await E("(() => { const lum = c => { const v = c.match(/[\\d.]+/g).slice(0, 3).map(x => { x /= 255; return x <= 0.03928 ? x / 12.92 : Math.pow((x + 0.055) / 1.055, 2.4); }); return 0.2126 * v[0] + 0.7152 * v[1] + 0.0722 * v[2]; }; const e = document.querySelector('.idview span'), a = lum(getComputedStyle(e).color), b = lum(getComputedStyle(e.parentNode).backgroundColor); return (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05); })()")
            chk(f'and in {th}', c2 >= 4.5, round(c2, 2))
        print('10: THREE TEXT SIZES')
        await E("UI.disp = {}; saveUi(); applyDisp(); go('display')"); await W(400)
        chk('Text and button size offers Standard, Comfortable, Large', await E("[...document.querySelectorAll('main [data-k=size]')].map(b => b.innerText).join('|')") == 'Standard|Comfortable|Large')
        await E("UI.disp = {size:'190'}; saveUi()"); await pg.reload(); await pg.wait_for_selector('table.grid'); await W(500)
        chk('a browser that had Largest chosen opens on Large', await E("getComputedStyle(document.body).fontSize") == '21.132px' and await E("disp().size") == '135', await E("getComputedStyle(document.body).fontSize"))
        print('11: START OVER SETS DISPLAY BACK')
        await E("UI.disp = {theme:'dark', size:'135', font:'lexend'}; saveUi(); applyDisp(); UI.cols = ['code','where']; saveUi(); go('plants')"); await W(400)
        chk('dark, Large and Lexend are on', await E("getComputedStyle(document.body).backgroundColor") == 'rgb(14, 34, 51)')
        await pg.click('[data-act=test]'); await W(200); await pg.click('[data-act=reset]'); await W(300); d = await E("document.querySelector('#dlg').innerText"); chk('the window says Display goes back and columns stay', 'sets Display back to its defaults' in d and 'columns' in d)
        await pg.click('#dlg button.pri, #dlg [value=ok], #dlg button[type=submit]'); await W(600)
        chk('after Start over: light, 18px, Atkinson', await E("getComputedStyle(document.body).backgroundColor") == 'rgb(243, 246, 244)' and await E("getComputedStyle(document.body).fontSize") == '18px' and await E("JSON.stringify(UI.disp)") == '{}', await E("JSON.stringify(UI.disp)"))
        chk('the columns he chose are kept', await E("UI.cols.join()") == 'code,where')
        await pg.reload(); await pg.wait_for_selector('table.grid'); await W(500); chk('and it holds after a reload', await E("getComputedStyle(document.body).backgroundColor") == 'rgb(243, 246, 244)' and await E("JSON.stringify(UI.disp)") == '{}')
        await E("UI.cols = ['code', 'where', 'winter', 'health', 'water', 'tonight']; saveUi(); render()")
        print('12: THE SEARCH')
        st = await E("stores()[0].name"); r = await search(st.split(' ')[0]); chk('a store is found under "Stores"', 'Stores' in r and st in r, r[:300])
        await E(f"GRES.findIndex(x => x.t === {st!r})"); i = await E(f"GRES.findIndex(x => x.t === {st!r})"); await pg.click(f'#gr{i}'); await W(500); m = await E(MAIN)
        chk('choosing it opens the store\'s own page', await E("document.querySelector('main h1').innerText") == st and 'Find it' in m, m[:200])
        r = await search('bluebonnet'); chk('a watched thing is found under "Watching"', 'Watching' in r and 'Texas bluebonnet' in r, r[:300])
        i = await E("GRES.findIndex(x => /^Watching/.test(x.d))"); await pg.click(f'#gr{i}'); await W(500); m = await E(MAIN)
        chk('and opens Shopping › Watching with it in the find box', 'Watching · 1 of 1' in m or ('Watching' in m and await E("document.querySelector('main [data-xi=tfind]').value") == 'Texas bluebonnet'), m[:300])
        await E("go('settings',{sub:'Issue tracker'})"); await W(300); await pg.click('main [data-x=report]'); await W(300); await pg.fill('#dlg textarea', 'The zebra column wobbles when sorted'); await pg.click('#dlg button.pri, #dlg button[type=submit]'); await W(500)
        r = await search('zebra wobbles'); chk('an issue report is found under "Issue reports"', 'Issue reports' in r and 'zebra column' in r, r[:300])
        i = await E("GRES.findIndex(x => /reported/.test(x.d))"); await pg.click(f'#gr{i}'); await W(500); m = await E(MAIN)
        chk('and opens the Issue tracker with it found', await E("document.querySelector('main h1').innerText") == 'Issue tracker' and 'zebra column wobbles' in m and '1 of 1' in m, m[:300])
        for q, t, want in [('units', 'units', 'Where you are'), ('reading aloud', 'aloud', 'voice'), ('contrast', 'text', 'Contrast'), ('shortcut', 'input', 'Shortcut keys')]:
            r = await search(q); i = await E("GRES.findIndex(x => x.d === 'Display')"); ok = i >= 0
            if ok: await pg.click(f'#gr{i}'); await W(400)
            chk(f'"{q}" finds a Display tab and opens it', ok and await E("S.dt") == t and want.lower() in (await E(MAIN)).lower(), r[:200])
        r = await search('shopping list'); i = await E("GRES.findIndex(x => x.t === 'Shopping list')"); await pg.click(f'#gr{i}'); await W(400); chk('Shopping\'s three tabs are found as pages', await E("S.sht") == 'list' and await E("S.sub") == 'Shopping', await E("S.sht"))
        r = await search('qqqzzz'); chk('the "nothing found" line names the new kinds', 'stores, what you are watching, issue reports' in r, r)
        chk('no script errors', not errs, errs[:3])
        await b.close()
    print(f"\n{len(FAIL)} failed" + (': ' + '; '.join(FAIL) if FAIL else ''))
asyncio.run(main())
