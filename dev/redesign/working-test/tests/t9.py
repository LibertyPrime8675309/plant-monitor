import asyncio, json
from playwright.async_api import async_playwright
GRID = """(() => { const sv = document.querySelector('svg.lysvg[data-lyview=front]'), s = +sv.dataset.s, gs = sv.querySelectorAll(':scope > g[stroke]'); const ys = g => [...new Set([...g.querySelectorAll('line')].filter(l => l.getAttribute('y1') === l.getAttribute('y2')).map(l => +l.getAttribute('y1')))].sort((a, b) => a - b);
  const a = ys(gs[0]), b = ys(gs[1]), all = a.concat(b).sort((x, y) => x - y), gaps = all.slice(1).map((v, i) => +((v - all[i]) / s).toFixed(3)); return { fine: a.length, heavy: b.length, inchesBetweenLines: [...new Set(gaps)], pxBetween: +((all[1] - all[0])).toFixed(2), note: (document.querySelector('.tools .note') || {}).innerText || '' }; })()"""
IT = "id => { const it = curLy().items.find(i => i.id === id); return { x: it.x, y: it.y, z: it.z, w: it.w, d: it.d, h: it.h }; }"
FIND = "() => lyFindings(curLy()).map(f => (f.hard ? 'X ' : '! ') + f.text)"
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(); errs = []
        c = await b.new_context(viewport={'width': 1440, 'height': 1000}); pg = await c.new_page(); pg.on('pageerror', lambda e: errs.append(str(e))); pg.on('console', lambda m: errs.append(m.text) if m.type == 'error' else None)
        await pg.goto('http://127.0.0.1:8811/index.html'); await pg.wait_for_selector('table.grid'); await pg.wait_for_timeout(600); E = pg.evaluate
        await pg.click('.nav [data-go=places]'); await pg.click('.nav a.s:has-text("Layouts")'); await pg.click('[data-x=layopen][data-v="1"]'); await pg.wait_for_selector('svg.lysvg')
        print('1 GRID')
        for g in ['12', '6', '3', '2', '1', '0.5']:
            await pg.select_option('[data-xc=lygrid]', g); await pg.wait_for_timeout(80); print('   chosen', g, await E(GRID))
        await pg.click('[data-x=lyzoom][data-v="0.8"]'); await pg.click('[data-x=lyzoom][data-v="0.8"]'); print('   1/2 in, made smaller twice', await E(GRID)); await pg.click('[data-x=lyzoom][data-v="1.25"]'); await pg.click('[data-x=lyzoom][data-v="1.25"]')
        await pg.screenshot(path='/home/claude/work/shots/90-grid-half.png'); await pg.select_option('[data-xc=lygrid]', '1'); await pg.wait_for_timeout(80)
        print('2 SIZES'); n = "document.querySelectorAll('svg.lysvg text[paint-order]:not([data-floor])').length"
        print('   off', await E(n)); await pg.check('[data-xc=lysizes]'); await pg.wait_for_timeout(80); print('   on', await E(n), await E("[...document.querySelectorAll('svg.lysvg[data-lyview=front] text[paint-order]:not([data-floor])')].map(t => t.textContent)"), '| captions:', await E("[...document.querySelectorAll('.lydraw figcaption .muted')].map(x => x.innerText)"))
        await pg.screenshot(path='/home/claude/work/shots/91-sizes.png')
        await pg.reload(); await pg.wait_for_selector('table.grid'); await pg.wait_for_timeout(400); await pg.click('.nav [data-go=places]'); await pg.click('.nav a.s:has-text("Layouts")'); await pg.click('[data-x=layopen][data-v="1"]'); await pg.wait_for_selector('svg.lysvg'); print('   still on after a reload', await E(n))
        print('3 SNAP TO A LEVEL (light 9 is 1.5 in thick; Level 5 underside is at 47 in, so it should sit at 45.5; Level 4 underside 35.25, so 33.75)')
        print('   start', await E(IT, 9))
        g = pg.locator('svg.lysvg[data-lyview=front] g[data-it="9"] rect'); bb = await g.bounding_box(); s = await E("+document.querySelector('svg.lysvg').dataset.s"); cx, cy = bb['x'] + bb['width'] / 2, bb['y'] + bb['height'] / 2
        await pg.mouse.move(cx, cy); await pg.mouse.down(); seen = []
        for px in range(1, 14): await pg.mouse.move(cx, cy - px); seen.append((await E(IT, 9))['z'])
        await pg.mouse.up(); print('   dragged up a pixel at a time, heights passed through:', seen, '| scale', round(s, 2), 'px per in')
        await pg.select_option('[data-xc=lyhang]', label='Level 5'); await pg.wait_for_timeout(80); print('   Fixed under Level 5 ->', await E(IT, 9), '| select shows', await E("document.querySelector('[data-xc=lyhang]').selectedOptions[0].text"))
        print('   problems naming the light:', [f for f in await E(FIND) if 'Barrina' in f and ('verlap' in f or 'sticks' in f)])
        await pg.select_option('[data-xc=lyhang]', label='Level 4'); await pg.wait_for_timeout(80); print('   Fixed under Level 4 ->', (await E(IT, 9))['z'])
        await pg.fill('[data-xc=lynum][data-key=z]', '44'); await pg.keyboard.press('Tab'); await pg.wait_for_timeout(120); await pg.click('svg.lysvg[data-lyview=front] g[data-it="9"] rect'); keys = []
        for k in ['ArrowUp', 'ArrowUp', 'ArrowUp', 'ArrowDown', 'ArrowDown', 'ArrowDown']: await pg.keyboard.press(k); await pg.wait_for_timeout(50); keys.append((await E(IT, 9))['z'])
        print('   from 44, arrow up x3 then down x3 (grid 1 in):', keys, '| select after:', await E("document.querySelector('[data-xc=lyhang]').selectedOptions[0].text"))
        await pg.select_option('[data-xc=lyhang]', label='Level 5'); await pg.wait_for_timeout(80)
        print('   plant 8 dragged in the front view: '); g = pg.locator('svg.lysvg[data-lyview=front] g[data-it="8"] rect'); bb = await g.bounding_box(); cx, cy = bb['x'] + bb['width'] / 2, bb['y'] + bb['height'] / 2
        await pg.mouse.move(cx, cy); await pg.mouse.down(); await pg.mouse.move(cx, cy - 10); await pg.mouse.move(cx, cy - 70); z_mid = (await E(IT, 8))['z']; await pg.mouse.up(); print('      mid-drag', z_mid, 'after letting go', (await E(IT, 8))['z'], '(Level 3 top is 24.25)')
        await pg.click('[data-x=lyundo]'); print('      undo ->', (await E(IT, 8))['z'])
        print('4 THE FLOOR'); await pg.click('svg.lysvg[data-lyview=front] g[data-it="8"] rect'); await pg.wait_for_timeout(80)
        print('   before: ', await E(IT, 8), '| problems', len(await E(FIND)))
        await pg.select_option('[data-xc=lyon]', '0'); await pg.wait_for_timeout(150); print('   On: The floor ->', await E(IT, 8), '| toast:', await E("(document.querySelector('#toast, .toast, [role=status]') || {}).innerText"))
        mine = lambda fs: [f for f in fs if 'Dieffenbachia' in f and not ('mol/m' in f)]
        print('   problems naming it (light apart):', mine(await E(FIND)))
        async def setn(k, v): await pg.fill(f'[data-xc=lynum][data-key={k}]', str(v)); await pg.keyboard.press('Tab'); await pg.wait_for_timeout(150)
        await setn('x', -10); await setn('y', 0); print('   left of the shelf, x -10 y 0:', mine(await E(FIND)))
        await setn('x', 25); print('   right of the shelf, x 25:', mine(await E(FIND)))
        await setn('x', 5); await setn('y', 2); print('   inside the shelf footprint, x 5 y 2:', mine(await E(FIND)))
        await setn('x', 20); await setn('y', 5); print('   half in, half out (x 20 y 5):', mine(await E(FIND)))
        await setn('x', 7); await setn('y', 9); print('   in front, y 9:', mine(await E(FIND)), '| space panel:', None)
        await pg.screenshot(path='/home/claude/work/shots/92-floor-unmeasured.png')
        await pg.keyboard.press('Escape'); await pg.click('svg.lysvg[data-lyview=front]', position={'x': 3, 'y': 3}); await pg.wait_for_timeout(100)
        sp = await E("(() => { S.ly.sel = null; render(); return document.querySelector('.lywork .panel:last-child').innerText.replace(/\\n+/g, ' | '); })()"); print('   The space:', sp[:400])
        await pg.click('[data-x=spotsheet]'); await pg.wait_for_selector('#dlg[open]'); await pg.fill('[name=fl_front]', '6'); await pg.fill('[name=fl_left]', '0'); await pg.fill('[name=fl_right]', '18'); await pg.click('#dlg button[type=submit], #dlg .btn.pri, #dlg form button:last-of-type'); await pg.wait_for_timeout(250)
        print('   measured: front 6, left 0, right 18 ->', await E("spotArea(1).spots.find(x => x.id === 1).m.floor"), '| item kept', await E(IT, 8))
        print('   in front, 8 deep in 6 of floor:', mine(await E(FIND)))
        await E("(() => { S.ly.sel = 8; render(); })()"); await setn('x', -3); await setn('y', 0); print('   left (a wall, 0), x -3:', mine(await E(FIND)))
        await setn('x', 25); print('   right, x 25 (25+8-23 = 10 of 18):', mine(await E(FIND))); await setn('x', 36); print('   right, x 36 (21 of 18):', mine(await E(FIND)))
        await setn('x', 25); await pg.screenshot(path='/home/claude/work/shots/93-floor-measured.png')
        print('   top view level shown:', await E("document.querySelector('[data-xc=lylevel]').selectedOptions[0].text"), '| floor labels:', await E("[...document.querySelectorAll('svg.lysvg[data-lyview=top] text[data-floor]')].map(t => t.textContent)"))
        print('   whole list now:', await E(FIND))
        await pg.click('[data-x=lyback]'); await pg.click('.nav [data-go=places]'); await pg.wait_for_timeout(150)
        await E("(() => { const a = [...document.querySelectorAll('.tree [data-x]')].find(x => /Tall Black Shelf/.test(x.innerText)); a.click(); })()"); await pg.wait_for_timeout(200)
        print('5 SPOT PAGE measurements:', await E("[...document.querySelectorAll('main .panel')].find(p => /Measurements/.test(p.innerText)).innerText.replace(/\\n+/g, ' | ')"))
        print('   mini drawing size', await E("(() => { const s = document.querySelector('main svg.lysvg'); return [s.getAttribute('width'), s.getAttribute('height'), s.querySelectorAll('g[data-it]').length]; })()"), '| plants table rows', await E("document.querySelectorAll('.tscroll[data-fit=spot] tbody tr').length"), await E("[...document.querySelectorAll('.tscroll[data-fit=spot] tbody tr')].map(r => r.cells[1].innerText)"))
        await pg.screenshot(path='/home/claude/work/shots/94-spot.png')
        # a room's layout is unchanged: no floor zone
        print('ERRORS', errs); await b.close()
asyncio.run(main())
