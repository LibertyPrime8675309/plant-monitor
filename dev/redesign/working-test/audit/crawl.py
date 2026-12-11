# Read-only audit of the published build: walks every page, tab and part and records what it finds. Changes nothing.
import asyncio, sys, json
from playwright.async_api import async_playwright
W = int(sys.argv[1]); LOOK = json.loads(sys.argv[2]) if len(sys.argv) > 2 else {}; TAG = sys.argv[3] if len(sys.argv) > 3 else 'default'
PROBE = r"""(full) => {
  const out = { h1: (document.querySelector('main h1') || {}).innerText || '', overflowX: document.documentElement.scrollWidth - innerWidth, tables: [], words: [], units: [], soon: [], clipped: [], unlabeled: [], lowc: [], broken: [], btns: [], dupIds: [], small: [] };
  const main = document.querySelector('main'); if (!main) return out;
  out.mainOver = main.scrollWidth - main.clientWidth;
  for (const box of main.querySelectorAll('section.box')) { const t = box.querySelector('table.grid'); if (!t) continue; const tools = box.querySelector('.tools'), foot = box.querySelector('.foot'), sc = box.querySelector('.tscroll') || t.parentElement, strong = tools && tools.querySelector('strong');
    const notes = foot ? [...foot.children].filter(x => x.tagName === 'SPAN' && !x.dataset.dress && !x.classList.contains('gap') && x.textContent.trim()) : [];
    out.tables.push({ title: strong ? strong.innerText : null, find: !!box.querySelector('[data-xi=tfind]') || !!box.querySelector('[data-pop*=topt], .topt'), cols: [...box.querySelectorAll('.tools button')].some(b => /Columns|Table options/.test(b.innerText)), foot: foot ? foot.innerText.replace(/\s+/g, ' ').slice(0, 60) : null,
      side: sc.scrollWidth - sc.clientWidth, toolsH: tools ? tools.offsetHeight : 0, rows: t.querySelectorAll('tbody tr').length, squeezed: foot && !foot.classList.contains('stack') && notes.some(n => n.offsetHeight > 56), boxOver: box.scrollWidth - box.clientWidth,
      thLeftNum: [...t.querySelectorAll('thead th')].map((th, i) => { const cells = [...t.querySelectorAll('tbody tr')].slice(0, 12).map(r => r.children[i]).filter(Boolean); const num = cells.length && cells.every(c => /^[\s≤≥<>]*[\d,.]+(\s*→\s*[\d,.]+)?\s*$/.test(c.innerText)) && cells.some(c => /\d/.test(c.innerText)); return num && getComputedStyle(cells[0]).textAlign !== 'right' && getComputedStyle(cells[0]).textAlign !== 'end' ? th.innerText.replace(/[▲▼\s]+/g, ' ').trim() : null; }).filter(Boolean) }); }
  if (full) {
    for (const el of main.querySelectorAll('td, dd, .tile, .tag')) { const s = el.innerText || ''; const m = s.match(/\b\d[\d,.]*\s?(?:°F|%|in|ft|h|MB|GB|mol)?\s+to\s+\d[\d,.]*\b[^.]{0,18}/); if (m && !/Rows|Nov|Oct|Dec|Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|zone|20\d\d/.test(m[0])) out.words.push(el.tagName + ': ' + s.replace(/\s+/g, ' ').slice(Math.max(0, m.index - 30), m.index + 50)); }
    for (const el of main.querySelectorAll('table.grid tbody td')) { const s = (el.innerText || '').trim(); if (/^[≤≥<>]?\s*[\d,.]+(\s*→\s*[\d,.]+)?\s?(°F|°C|%|in|ft|cm|mm|MB|GB|h|hours|mol\/m²|lb|oz|W)$/.test(s)) out.units.push(s + ' @ ' + ((el.closest('section') || {}).getAttribute ? el.closest('section').getAttribute('aria-label') : '')); }
    for (const b of main.querySelectorAll('[data-soon]')) out.soon.push(b.innerText.trim());
    out.navbtn = [...main.querySelectorAll('button[data-go], a.btn[data-go]')].map(b => b.innerText.trim()).filter(t => t && !/^Open\b/.test(t));
    out.addbtn = [...main.querySelectorAll('.head button, .tools button, .foot button')].map(b => b.innerText.trim()).filter(t => /^(New|Create|Start|Set up|Make|Log a|Record)\b/.test(t));
    out.findPlants = !!document.querySelector('main input[type=search], main [data-xi]');
    for (const b of main.querySelectorAll('button, a.btn')) { const s = b.innerText.trim(); if (s && !b.closest('table.grid tbody')) out.btns.push(s.slice(0, 60)); if (!s && !b.getAttribute('aria-label') && !b.title) out.unlabeled.push(b.dataset.x === 'sort' ? 'sort button of an untitled column, table ' + b.dataset.t : 'button ' + b.outerHTML.slice(0, 90)); }
    for (const i of main.querySelectorAll('input:not([type=hidden]), select, textarea')) { const lab = i.getAttribute('aria-label') || i.closest('label') || (i.id && document.querySelector('label[for="' + i.id + '"]')) || i.title || i.getAttribute('aria-labelledby'); if (!lab) out.unlabeled.push(i.tagName + ' ' + i.outerHTML.slice(0, 110)); }
    const ids = {}; for (const e of document.querySelectorAll('[id]')) ids[e.id] = (ids[e.id] || 0) + 1; out.dupIds = Object.keys(ids).filter(k => ids[k] > 1);
    for (const im of main.querySelectorAll('img')) if (im.complete && !im.naturalWidth) out.broken.push(im.getAttribute('src'));
    for (const b of main.querySelectorAll('button, a.btn, select, input[type=text], input[type=number], input[type=search]')) { if (!b.offsetParent || b.closest('.lydraw') || b.closest('svg')) continue; const r = b.getBoundingClientRect(); if (r.height && r.height < 30) out.small.push((b.innerText || b.getAttribute('aria-label') || b.tagName).trim().slice(0, 30) + ' ' + Math.round(r.width) + 'x' + Math.round(r.height)); }
  }
  for (const el of main.querySelectorAll('button, .tag, th, .tile, .tabs button, h1, h2, dt, summary')) { if (!el.offsetParent) continue; const cs = getComputedStyle(el); if ((cs.overflow === 'hidden' || cs.overflowX === 'hidden' || cs.textOverflow === 'ellipsis') && el.scrollWidth > el.clientWidth + 2) out.clipped.push(el.tagName + ' "' + el.innerText.trim().slice(0, 40) + '" ' + el.scrollWidth + '>' + el.clientWidth); }
  for (const el of main.querySelectorAll('button, a.btn, .tools > *, .head > *')) { if (!el.offsetParent) continue; const r = el.getBoundingClientRect(); if (r.right > innerWidth + 2 && !el.closest('.tscroll') && !el.closest('.lywrap') && !el.closest('[style*="overflow"]')) out.clipped.push('OFFSCREEN ' + el.tagName + ' "' + (el.innerText || '').trim().slice(0, 30) + '" right=' + Math.round(r.right)); }
  const lum = c => { const m = c.match(/[\d.]+/g).map(Number); if (m.length > 3 && m[3] < 0.6) return null; const f = v => { v /= 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); }; return 0.2126 * f(m[0]) + 0.7152 * f(m[1]) + 0.0722 * f(m[2]); };
  const bgOf = el => { for (let e = el; e; e = e.parentElement) { const l = lum(getComputedStyle(e).backgroundColor); if (l != null) return l; } return 1; }; const seen = new Set();
  for (const el of document.querySelectorAll('main :is(p,span,td,th,dd,dt,button,a,strong,h1,h2,label,li,summary,small), .nav :is(a,span,button)')) { if (!el.offsetParent || ![...el.childNodes].some(n => n.nodeType === 3 && n.nodeValue.trim())) continue; if (el.disabled || el.closest('[disabled]') || el.closest('svg') || el.closest('.lydraw') || el.closest('.label') || el.closest('.labelsheet') || el.closest('.cards')) continue; const cs = getComputedStyle(el); if (+cs.opacity < 1) continue; const a = lum(cs.color), b = bgOf(el); if (a == null) continue; const r = (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05); const big = parseFloat(cs.fontSize) >= 24 || (parseFloat(cs.fontSize) >= 18.66 && +cs.fontWeight >= 700); if (r < (big ? 3 : 4.5)) { const k = el.tagName + '.' + el.className + ' ' + r.toFixed(1); if (!seen.has(k)) { seen.add(k); out.lowc.push(k + ' "' + el.innerText.trim().slice(0, 26) + '"'); } } }
  { const tx = main.innerText, re = /-?\d+(?:\.\d+)?\s?°F|\((?:°F|in)\)|\b\d+(?:\.\d+)? in (?:wide|deep|high|thick|tall|by|between|above|from|across|apart|under|off)\b|\b\d+(?:\.\d+)? in[.,;)]|\b\d+(?:\.\d+)? in$/gm; out.left = [...new Set((tx.match(re) || []).map(m => { const i = tx.indexOf(m); return tx.slice(Math.max(0, i - 40), i + m.length + 20).replace(/\s+/g, ' '); }))].slice(0, 6); }
  out.cols = [...main.querySelectorAll('.tscroll[data-fit]')].map(sc => { const id = sc.dataset.fit, T = TREG[id]; if (!T) return null; const box = sc.closest('section'), st = box && box.querySelector('.tools strong'); return { id, title: st ? st.innerText : (box && box.getAttribute('aria-label')) || '', main: T.main, cols: T.menu.map(c => [String(c.l).replace(/<[^>]*>/g, ''), !!colOn(id, c)]) }; }).filter(Boolean);
  return out; }"""
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(); pg = await b.new_page(viewport={'width': W, 'height': 1000})
        errs = []; pg.on('pageerror', lambda e: errs.append(str(e)[:300])); pg.on('console', lambda m: errs.append('console: ' + m.text[:200]) if m.type == 'error' else None)
        await pg.goto('http://127.0.0.1:8811/index.html'); await pg.wait_for_selector('table.grid'); await pg.wait_for_timeout(600); E = pg.evaluate
        if LOOK: await E("v => { UI.disp = v; saveUi(); applyDisp(); render(); }", LOOK); await pg.wait_for_timeout(900)
        full = TAG == 'default'; res = {}
        async def look(name):
            await pg.wait_for_timeout(260); n0 = len(errs); r = await E(PROBE, full); r['errs'] = errs[n0:] if False else []; res[name] = r
        async def walk(name):
            await look(name)
            n1 = await E("document.querySelectorAll('main .tabs button, main .tabs a').length")
            for i in range(n1):
                await E("i => { const b = document.querySelectorAll('main .tabs button, main .tabs a')[i]; b && b.click(); }", i); t1 = await E("i => ((document.querySelectorAll('main .tabs button, main .tabs a')[i] || {}).innerText || '').replace(/ · .*/, '')", i); await look(name + ' › ' + t1)
                n2 = await E("document.querySelectorAll('main .seg button').length")
                for j in range(min(n2, 9)):
                    lab = await E("j => { const b = document.querySelectorAll('main .seg button')[j]; if (!b || b.disabled || b.closest('.lybar') || b.closest('.choices')) return null; b.click(); return b.innerText.replace(/ · .*/, ''); }", j)
                    if lab: await look(name + ' › ' + t1 + ' › ' + lab)
            if not n1:
                n2 = await E("document.querySelectorAll('main .seg button').length")
                for j in range(min(n2, 9)):
                    lab = await E("j => { const b = document.querySelectorAll('main .seg button')[j]; if (!b || b.disabled || b.closest('.lybar') || b.closest('.choices')) return null; b.click(); return b.innerText.replace(/ · .*/, ''); }", j)
                    if lab: await look(name + ' › ' + lab)
        pages = await E("MAIN.flatMap(m => [[m[0], null]].concat((m[2] || []).map(s => [m[0], s])))")
        for pgn, sub in pages:
            await E("([p, s]) => go(p, { sub: s })", [pgn, sub]); await walk(pgn + (' › ' + sub if sub else ''))
        extra = [("go('plant', { code: 'P-049' })", 'a plant'), ("go('edit', { code: 'P-049' })", 'edit details'), ("startAdd()", 'add a plant'), ("UI.view = 'pictures'; go('plants')", 'plants as pictures'), ("UI.view = 'table'; UI.filters = true; go('plants')", 'plants with filters'),
                 ("go('discover', { sub: 'Library', sp: 'Monstera deliciosa' })", 'a species'), ("S.sht = 'stores'; go('discover', { sub: 'Shopping', store: 'roundrockgc' })", 'a store'), ("S.lgt = 'audit'; UI.filters = true; go('settings', { sub: 'Logs' })", 'audit log with filters'), ("UI.filters = true; go('discover', { sub: 'Library' })", 'library with filters')]
        for js, n in extra:
            try: await E(js); await walk(n)
            except Exception as e: res[n] = {'fail': str(e)[:200]}
        # a group, a spot, a room, a home, a layout: opened the way he would, by their links
        for js, n in [("go('plants', { sub: 'Groups' })", 'a group'), ("go('places')", 'a spot (the first in the tree)'), ("go('places', { sub: 'Layouts' })", 'a layout'), ("go('places', { sub: 'Homes' })", 'a home')]:
            try:
                await E(js); await pg.wait_for_timeout(250)
                if n == 'a spot (the first in the tree)':
                    await look(n)
                    await E("(() => { const a = [...document.querySelectorAll('.tree a, .tree button')].find(x => /room|Room|Living|Bed|Office|Kitchen/.test(x.innerText)); a && a.click(); })()"); await look('a room (from the tree)')
                else:
                    await pg.click('main tbody a >> nth=0', timeout=3000); await walk(n)
            except Exception as e: res[n] = {'fail': str(e)[:200]}
        res['_errors'] = errs
        json.dump(res, open(f'/home/claude/work/audit/{TAG}-{W}.json', 'w'), indent=1); print(TAG, W, len(res) - 1, 'views', len(errs), 'errors')
asyncio.run(main())
