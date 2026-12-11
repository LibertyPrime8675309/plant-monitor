# December 1: every column of numbers on the left (his word: "Make every column of numbers left-aligned please")
import asyncio
from playwright.async_api import async_playwright
FAIL = []
def chk(name, ok, detail=''):
    print(('  ok   ' if ok else '  FAIL ') + name + (' | ' + str(detail).replace('\n', ' ')[:420] if detail != '' else ''))
    if not ok: FAIL.append(name)
PAGES = ["go('plants')", "go('plants',{sub:'Groups'})", "go('plants',{sub:'Groups',gname:gsList()[0].name})", "go('plants',{sub:'Year in review'})", "go('plants',{sub:'Propagation'})", "S.cj='water';S.wv='due';go('care')", "UI.sample=true;S.cj='water';S.wv='rhythm';S.ry='often';go('care')", "S.cj='feed';go('care')", "S.cj='winter';S.wt='cold';go('care')", "S.cj='winter';S.wt='out';go('care')", "S.cj='repot';go('care')",
         "S.su='lights';S.gl='yours';go('supplies')", "S.su='lights';S.gl='spots';go('supplies')", "S.su='pots';S.pm='pot';go('supplies')", "S.su='pots';S.pm='amend';go('supplies')", "go('weather')", "S.wh='hours';go('weather',{sub:'History'})", "S.wh='days';go('weather',{sub:'History'})", "go('weather',{sub:'Climate'})", "go('weather',{sub:'Sensors'})",
         "go('discover',{sub:'Library'})", "S.sht='watch';go('discover',{sub:'Shopping'})", "S.sht='stores';go('discover',{sub:'Shopping'})", "go('settings')", "go('settings',{sub:'Backups'})", "go('settings',{sub:'Logs'})", "go('places',{sub:'Layouts'})", "go('places',{sub:'Homes'})", "S.pl={kind:'spot',id:Object.values(AREAS).flatMap(a=>a.spots)[0].id};go('places')"]
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(); pg = await b.new_page(viewport={'width': 1920, 'height': 1100})
        errs = []; pg.on('pageerror', lambda e: errs.append(str(e)[:300]))
        await pg.goto('http://127.0.0.1:8811/index.html'); await pg.wait_for_selector('table.grid'); await pg.wait_for_timeout(600); E = pg.evaluate
        bad = []; nums = 0; gaps = []
        for js in PAGES:
            await E(js); await pg.wait_for_timeout(380)
            r = await E("""(() => { const out = { right: [], nums: 0, gap: [] };
              for (const t of document.querySelectorAll('main table')) { const ths = [...t.querySelectorAll('thead th')];
                ths.forEach((th, i) => { const cells = [...t.querySelectorAll('tbody tr')].map(r => r.children[i]).filter(Boolean); if (!cells.length) return; const name = th.innerText.trim();
                  const btn = th.querySelector('button'); if (btn && getComputedStyle(btn).justifyContent === 'flex-end') out.right.push('heading ' + name);
                  if (getComputedStyle(th).textAlign === 'right') out.right.push('th ' + name);
                  for (const c of cells) { const cs = getComputedStyle(c), inner = c.querySelector('.c'); if (cs.textAlign === 'right' || (inner && (getComputedStyle(inner).textAlign === 'right' || getComputedStyle(inner).marginLeft !== '0px' && inner.getBoundingClientRect().left - c.getBoundingClientRect().left > 40))) { out.right.push('cell ' + name); break; } }
                  const isNum = cells.slice(0, 12).every(c => /^[\\s≤≥<>–-]*[\\d,.]*(\\s*→\\s*[\\d,.]+)?\\s*$/.test(c.innerText)) && cells.some(c => /\\d/.test(c.innerText));
                  if (isNum) { out.nums++; const c = cells.find(c => /\\d/.test(c.innerText)), rg = document.createRange(); rg.selectNodeContents(c); const g = rg.getBoundingClientRect().left - c.getBoundingClientRect().left, hg = (() => { const r2 = document.createRange(); r2.selectNodeContents(btn || th); return r2.getBoundingClientRect().left - th.getBoundingClientRect().left; })(); if (g > 30 || Math.abs(g - hg) > 6) out.gap.push(name + ' ' + Math.round(g) + '/' + Math.round(hg)); } }); }
              return out; })()""")
            nums += r['nums']; bad += [js[:40] + ': ' + x for x in r['right']]; gaps += [js[:40] + ': ' + x for x in r['gap']]
        chk(f'on {len(PAGES)} pages no heading and no cell is set to the right', not bad, bad[:6])
        chk(f'every column of numbers ({nums} of them) starts at the left of its cell, in line with its heading', nums > 30 and not gaps, gaps[:8])
        await E("S.cj='water';S.wv='due';go('care')"); await pg.wait_for_timeout(400); await pg.click('main thead th:nth-child(4) button'); await pg.wait_for_timeout(300)
        chk('the sort arrow follows the title, as on the columns of words', await E("(() => { const b = document.querySelector('main thead th:nth-child(4) button'); return b.lastElementChild && b.lastElementChild.classList.contains('ar') && /[▲▼]/.test(b.lastElementChild.textContent); })()"))
        chk('no script errors', not errs, errs[:2])
        await b.close()
    print(f"\n{len(FAIL)} failed" + (': ' + '; '.join(FAIL) if FAIL else ''))
asyncio.run(main())
