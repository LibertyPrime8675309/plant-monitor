import asyncio, json
from playwright.async_api import async_playwright
from navfix import subnav
# per table: box width, table width, then per column [heading, width, most lines, cells on 2 lines, cells on 3+, cells broken inside a word]
LINES = """(() => { const out = []; for (const sc of document.querySelectorAll('.tscroll[data-fit]')) { const t = sc.querySelector('table'), ths = [...t.querySelectorAll('thead th')]; const cols = [];
  ths.forEach((th, i) => { if (th.classList.contains('ck')) return; let mx = 0, n2 = 0, n3 = 0, brk = 0, clip = 0;
    for (const tr of t.tBodies[0].rows) { const c = tr.cells[i]; if (!c) continue; const el = c.querySelector('.pl strong') || c.querySelector('.c'); const txt = el.innerText.trim(); if (!txt) continue;
      const lh = parseFloat(getComputedStyle(el).lineHeight) || 20, r = document.createRange(); r.selectNodeContents(el); const hh = r.getBoundingClientRect().height, l = Math.max(1, Math.round(hh / lh)), want = (el.innerHTML.match(/<br/g) || []).length + 1;
      mx = Math.max(mx, l); if (l === 2 && want < 2) n2++; if (l >= 3 && l > want) n3++; if (!/[\\s]/.test(txt) && l > 1) brk++; if (c.scrollWidth > c.clientWidth + 1) clip++; }
    const hb = th.querySelector('button'), hl = hb ? Math.round(hb.scrollHeight) : 0;
    cols.push([th.innerText.trim().replace(/\\s*[▲▼]$/, '') || '(button)', Math.round(th.getBoundingClientRect().width), mx, n2, n3, brk, clip]); });
  out.push({ id: sc.dataset.fit, box: sc.clientWidth, table: sc.scrollWidth, rows: t.tBodies[0].rows.length, cols }); } return out; })()"""
W = "[...document.querySelectorAll('.tscroll[data-fit] col')].map(c => c.style.width).join(',')"
def show(name, r):
    for t in r:
        bad = [c for c in t['cols'] if c[4] or c[5] or c[6]]
        print(f"  {name:<34} {t['id']:<7} rows {t['rows']:<3} box {t['box']} table {t['table']}{'  SCROLLS' if t['table'] > t['box'] + 1 else ''}")
        print('     ' + '  '.join(f"{c[0]} {c[1]}" + (f" [2 lines: {c[3]}]" if c[3] else '') + (f" [3+: {c[4]}]" if c[4] else '') + (f" [BROKEN WORD: {c[5]}]" if c[5] else '') + (f" [CLIPPED: {c[6]}]" if c[6] else '') for c in t['cols']))
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(); errs = []
        for vw in (1440, 1920, 1280):
            c = await b.new_context(viewport={'width': vw, 'height': 900}); pg = await c.new_page(); pg.on('pageerror', lambda e: errs.append(str(e))); pg.on('console', lambda m: errs.append(m.text) if m.type == 'error' else None)
            await pg.goto('http://127.0.0.1:8811/index.html'); await pg.wait_for_selector('table.grid'); await pg.wait_for_timeout(700); E = pg.evaluate
            print(f'=== window {vw}')
            async def sub(page, name):
                await pg.click(f'.nav [data-go={page}]'); await pg.wait_for_timeout(80)
                if name: await subnav(pg, name); await pg.wait_for_timeout(120)
            await sub('plants', 'Groups'); show('Groups', await E(LINES))
            await pg.click('[data-x=gopen]'); await pg.wait_for_timeout(120); show('A group', await E(LINES))
            await sub('plants', 'Mushrooms'); show('Mushrooms, filters open', await E(LINES))
            if vw == 1440: await pg.screenshot(path='/home/claude/work/shots/80-mush.png')
            await sub('plants', 'Propagation'); show('Propagation', await E(LINES))
            if vw == 1440: await pg.screenshot(path='/home/claude/work/shots/81-prop.png')
            await sub('plants', 'Year in review'); show('Year in review', await E(LINES)); w0 = await E(W)
            if vw == 1440:
                await pg.screenshot(path='/home/claude/work/shots/82-review.png'); same = []
                for k in ['water', 'plant', 'moves']: await pg.click(f'[data-t=review][data-sk={k}]'); same.append(await E(W) == w0)
                await pg.fill('main .find input', 'al'); await pg.wait_for_timeout(150); same.append(await E(W) == w0); await pg.fill('main .find input', ''); await pg.wait_for_timeout(150)
                await pg.click('[data-x=rtile][data-v=hard]'); same.append(await E(W) == w0); await pg.click('[data-x=rtile][data-v=all]')
                await pg.click('main .foot [data-x=pgmore]'); same.append(await E(W) == w0); print('  review widths same after 3 sorts, a search, a count and Show more:', same)
                await pg.keyboard.press('Control+Backslash'); await pg.wait_for_timeout(150); show('Year in review, sidebar tucked', await E(LINES)); await pg.keyboard.press('Control+Backslash'); await pg.wait_for_timeout(150)
                await pg.set_viewport_size({'width': 1100, 'height': 900}); await pg.wait_for_timeout(400); show('Year in review, window 1100', await E(LINES)); await pg.set_viewport_size({'width': vw, 'height': 900}); await pg.wait_for_timeout(400)
                print('  back to the same widths after the window changed size and back:', await E(W) == w0)
            await sub('places', None); 
            spot = await E("(() => { const a = [...document.querySelectorAll('.tree [data-x]')].find(x => /Tall Black Shelf/.test(x.innerText)); if (a) a.click(); return !!a; })()"); await pg.wait_for_timeout(150); show('A spot (Tall Black Shelf)', await E(LINES))
            if vw == 1440: await pg.screenshot(path='/home/claude/work/shots/83-spot.png')
            yard = await E("(() => { const a = [...document.querySelectorAll('.tree [data-x]')].find(x => /^Yard/.test(x.innerText.trim())); if (a) a.click(); return !!a; })()"); await pg.wait_for_timeout(200); show('A room (Yard), no spot yet', await E(LINES))
            if vw == 1440: await pg.screenshot(path='/home/claude/work/shots/84-area.png')
            await sub('places', 'Layouts'); show('Layouts', await E(LINES))
            if vw == 1440: await pg.screenshot(path='/home/claude/work/shots/85-lays.png')
            await sub('places', 'Homes'); show('Homes', await E(LINES))
            if vw == 1440: await pg.screenshot(path='/home/claude/work/shots/86-homes.png')
            await c.close()
        print('ERRORS', errs); await b.close()
asyncio.run(main())
