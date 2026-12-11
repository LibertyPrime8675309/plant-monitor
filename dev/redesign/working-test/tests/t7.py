import asyncio
from playwright.async_api import async_playwright
LINES = """(() => { const out = {}, heads = [...document.querySelectorAll('table.grid thead th')].slice(1).map(t => t.innerText.trim().replace(/\\s*[▲▼]$/, ''));
  const lines = el => { const lh = parseFloat(getComputedStyle(el).lineHeight); const r = document.createRange(); r.selectNodeContents(el); return Math.round(r.getBoundingClientRect().height / lh); };
  heads.forEach((hd, i) => { let mx = 0, n2 = 0, n3 = 0; for (const tr of document.querySelectorAll('table.grid tbody tr')) { const c = tr.cells[i + 1], el = c.querySelector('strong') && i === 0 ? c.querySelector('strong') : (c.querySelector('.c') || c); if (!el.innerText.trim()) continue; const l = lines(el); mx = Math.max(mx, l); if (l === 2) n2++; if (l >= 3) n3++; }
    const th = document.querySelectorAll('table.grid thead th')[i + 1]; out[hd] = [Math.round(th.getBoundingClientRect().width), mx, n2, n3]; });
  const g = document.querySelector('#grid'); out._fit = [g.clientWidth, g.scrollWidth]; return out; })()"""
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(); errs = []
        for vw in (1440, 1280, 1920):
            c = await b.new_context(viewport={'width': vw, 'height': 900}); pg = await c.new_page(); pg.on('pageerror', lambda e: errs.append(str(e))); pg.on('console', lambda m: errs.append(m.text) if m.type == 'error' else None)
            await pg.goto('http://127.0.0.1:8811/index.html'); await pg.wait_for_selector('table.grid'); await pg.wait_for_timeout(700); await pg.click('[data-act=showall]'); E = pg.evaluate
            print(f'--- window {vw}: [width, most lines, cells on 2 lines, cells on 3+] per column, 101 rows')
            print(' both sidebars open ', await E(LINES)); 
            if vw == 1440: await pg.screenshot(path='/home/claude/work/shots/70-table.png')
            await pg.keyboard.press('Control+Shift+Backslash'); print(' filters closed      ', await E(LINES))
            if vw == 1440:
                await pg.screenshot(path='/home/claude/work/shots/71-table-wide.png')
                await pg.click('[data-pop=cols]'); 
                for col in ['sci', 'family', 'type', 'pets', 'light', 'group', 'sure', 'photos', 'changed', 'home']: await pg.click(f'[data-col={col}]')
                await pg.keyboard.press('Escape'); r = await E(LINES); print(' every column        ', r)
                print(' family cells broken inside a word:', await E("(() => { const i = [...document.querySelectorAll('table.grid thead th')].findIndex(t => t.innerText.trim().startsWith('Family')); let n = 0; for (const tr of document.querySelectorAll('table.grid tbody tr')) { const el = tr.cells[i].querySelector('.c'), lh = parseFloat(getComputedStyle(el).lineHeight); if (el.innerText.trim() && !el.innerText.includes(' ') && el.getBoundingClientRect().height > lh * 1.5) n++; } return n; })()"))
                w = "[...document.querySelectorAll('table.grid th')].map(t => Math.round(t.getBoundingClientRect().width))"; w0 = await E(w); out = []
                for k in ['family', 'code', 'plant']: await pg.click(f'[data-sort={k}]'); out.append(await E(w) == w0)
                await pg.fill('#q', 'al'); out.append(await E(w) == w0); print(' widths same after sorts and a search:', out); await pg.screenshot(path='/home/claude/work/shots/72-table-all.png')
                await pg.click('.nav [data-go=discover]'); print(' discover', await E("[...document.querySelectorAll('.nav a.s')].map(a => a.innerText)"), '|', await E("document.querySelector('main h1').innerText"), '|', await E("document.querySelector('main .head .t span').innerText"))
            await c.close()
        print('ERRORS', errs); await b.close()
asyncio.run(main())
