import asyncio
from playwright.async_api import async_playwright
from navfix import subnav
LINES = """(() => { const out = []; for (const sc of document.querySelectorAll('.tscroll[data-fit]')) { const t = sc.querySelector('table'), ths = [...t.querySelectorAll('thead th')]; const cols = [];
  ths.forEach((th, i) => { if (th.classList.contains('ck')) return; let mx = 0, n2 = 0, n3 = 0, brk = 0, clip = 0;
    for (const tr of t.tBodies[0].rows) { const c = tr.cells[i]; if (!c) continue; const el = c.querySelector('.pl strong') || c.querySelector('.c'); const txt = el.innerText.trim(); if (!txt) continue;
      const lh = parseFloat(getComputedStyle(el).lineHeight) || 20, r = document.createRange(); r.selectNodeContents(el); const hh = r.getBoundingClientRect().height, l = Math.max(1, Math.round(hh / lh)), want = (el.innerHTML.match(/<br/g) || []).length + 1;
      mx = Math.max(mx, l); if (l === 2 && want < 2) n2++; if (l >= 3 && l > want) n3++; if (!/[\\s]/.test(txt) && l > 1) brk++; if (c.scrollWidth > c.clientWidth + 1) clip++; }
    const hb = th.querySelector('button'), hl = hb ? Math.round(hb.scrollHeight) : 0;
    cols.push([th.innerText.trim().replace(/\\s*[▲▼]$/, '') || '(button)', Math.round(th.getBoundingClientRect().width), mx, n2, n3, brk, clip]); });
  out.push({ id: sc.dataset.fit, box: sc.clientWidth, table: sc.scrollWidth, rows: t.tBodies[0].rows.length, cols }); } return out; })()"""

VISITS = [('water', []), ('water', ['[data-x=wview][data-v=none]']), ('water', ['[data-x=wview][data-v=rhythm]']), ('winter', ['[data-x=wtab][data-v=cold]']), ('winter', ['[data-x=wtab][data-v=prep]']), ('winter', ['[data-x=wtab][data-v=prep]', 'JS:XC.wprep({value:"apart"})']), ('winter', ['[data-x=wtab][data-v=out]']),
  ('feed', []), ('feed', ['[data-x=ftile][data-v=rest]']), ('Grow lights', []), ('Grow lights', ['[data-x=gltab][data-v=spots]']), ('Grow lights', ['[data-x=gltab][data-v=plan]']), ('Pots and mixes', []), ('repot', []), ('repot', ['[data-x=rptile][data-v=left]'])]
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(); errs = []
        for vw in (1440, 1920, 1280):
            c = await b.new_context(viewport={'width': vw, 'height': 1000}); pg = await c.new_page(); pg.on('pageerror', lambda e: errs.append(str(e)[:200]))
            await pg.goto('http://127.0.0.1:8811/index.html'); await pg.wait_for_selector('table.grid'); await pg.wait_for_timeout(600); print('=== window', vw)
            for sub, clicks in VISITS:
                await pg.click('.nav [data-go=care]'); await pg.wait_for_timeout(50)
                if ' ' in sub: await subnav(pg, sub); await pg.wait_for_timeout(100)
                else: await pg.click(f'[data-x=cjtab][data-v={sub}]'); await pg.wait_for_timeout(100)
                for k in clicks:
                    if k.startswith('JS:'): await pg.evaluate(k[3:])
                    else: await pg.click(k)
                    await pg.wait_for_timeout(120)
                for t in await pg.evaluate(LINES):
                    flags = [f"{c[0]} {c[1]}" + (f" [2 lines: {c[3]}]" if c[3] else '') + (f" [3+: {c[4]}]" if c[4] else '') + (f" [BROKEN: {c[5]}]" if c[5] else '') + (f" [CLIPPED: {c[6]}]" if c[6] else '') for c in t['cols']]
                    bad = t['table'] > t['box'] + 1 or any(c[4] or c[5] or c[6] for c in t['cols'])
                    print(f"  {(sub or 'Care') + ' ' + (clicks[-1].split('=')[-1].strip(']') if clicks else ''):<34} {t['id']:<10} rows {t['rows']:<3} box {t['box']} table {t['table']}{'  SCROLLS' if t['table'] > t['box'] + 1 else ''}" + ('\n      ' + '  '.join(flags) if bad or vw == 1440 else ''))
                if vw == 1440: await pg.screenshot(path=f"/home/claude/work/shots/d-{(sub or 'care').split()[0]}-{(clicks[-1].split('=')[-1].strip(']') if clicks else '0')}.png")
            await c.close()
        print('ERRORS', errs); await b.close()
asyncio.run(main())
