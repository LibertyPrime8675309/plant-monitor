/* ---------- Units, carried to every page (his word of November 30, after the review: "Lets fix this") ----------
   The record keeps °F and inches underneath, as the app does; Display › Units changes what is shown and what is typed.
   How it is done here:
   - a table column, a fact line or a box whose title carries "(°F)" or "(in)" has its title and its numbers converted (his rule keeps the unit in the title, so the title says what the numbers are);
   - a temperature written in a sentence ("47°F", "65 to 80°F") is converted wherever it stands, notes included, as the app does;
   - a length the page itself writes ("23 in wide") goes through LEN(); a length typed in a note is left as typed, as in the app;
   - a number box is shown in the chosen unit and turned back before it is saved;
   - Weather's measurements are converted where they are read, so charts, their tables and the hourly table agree. */
const UN = () => { const d = disp(); return { c: d.temp === 'c', cm: d.len === 'cm', mm: d.rain === 'mm' }; };
const dp = s => { const m = String(s).match(/\.(\d+)/); return m ? m[1].length : 0; }, rnd = (v, n) => { const k = 10 ** n, r = Math.round(v * k) / k; return String(Object.is(r, -0) ? 0 : r); };
const U_OUT = {      /* from the record's unit to the one shown: [value, the text it was written as] => text */
  t: (v, s) => rnd((v - 32) * 5 / 9, dp(s) ? 1 : 0), d: (v, s) => rnd(v * 5 / 9, dp(s) ? 1 : 0),      /* d: a difference between two temperatures */
  l: (v, s) => { const c = v * 2.54; return rnd(c, dp(s) || c < 10 ? 1 : 0); }, r: v => { const m = v * 25.4; return rnd(m, m < 5 ? 1 : 0); } };
const U_IN = { t: v => Math.round((v * 9 / 5 + 32) * 10) / 10, l: v => Math.round(v / 2.54 * 100) / 100, r: v => Math.round(v / 25.4 * 1000) / 1000 };
const U_ON = k => { const u = UN(); return k === 't' || k === 'd' ? u.c : k === 'l' ? u.cm : k === 'r' ? u.mm : false; };
const U_WORD = { t: '°C', l: 'cm', r: 'mm' };
const RAINY = /rain|precip|snow|shower/i;
const unitOf = label => { const s = String(label || ''); const k = /\(°F\)/.test(s) ? 't' : /\(in\)/.test(s) ? (RAINY.test(s) ? 'r' : 'l') : null; return k && U_ON(k) ? k : null; };
const unitLabel = (label, k = unitOf(label)) => !k ? label : String(label).replace(k === 't' ? '(°F)' : '(in)', `(${U_WORD[k]})`);
const NUM = /(?<![\w.#&])-?\d[\d,]*(?:\.\d+)?/g;
const unitText = (text, k) => !k ? text : String(text).replace(NUM, s => U_OUT[k](+s.replace(/,/g, ''), s));
const unitWords = (text, k) => unitText(text, k).replace(/degrees Fahrenheit/g, 'degrees Celsius').replace(/\binches\b/g, k === 'r' ? 'millimetres' : 'centimetres');
const unitHtml = (html, k) => !k ? html : String(html).replace(/(^|>)([^<]+)/g, (m, a, t) => a + unitText(t, k)).replace(/\b(title|aria-label)="([^"]*)"/g, (m, a, t) => `${a}="${unitWords(t, k)}"`);
const unitCol = col => { const k = col && col.l && unitOf(col.l); return !k ? col : Object.assign({}, col, { l: unitLabel(col.l, k), h: r => unitHtml(String(col.h(r) ?? ''), k) }); };
const unitPair = (label, html) => { const k = unitOf(label); return k ? [unitLabel(label, k), unitHtml(html, k)] : [label, html]; };

/* a length the page writes itself. LEN(23) is "23 in" or "58 cm"; LENN gives the number alone; LENU the unit; RAIN(0.25) is "0.25 in" or "6 mm"; TEMP(47) is "47°F" or "8°C" */
const LENN = n => n == null || n === '' || isNaN(+n) ? String(n ?? '') : UN().cm ? U_OUT.l(+n, String(n)) : String(n), LENU = () => UN().cm ? 'cm' : 'in', LEN = n => `${LENN(n)} ${LENU()}`;
const RAIN = n => UN().mm ? `${U_OUT.r(+n)} mm` : `${n} in`;
const TV = f => f == null ? f : UN().c ? +U_OUT.t(+f, String(f)) : f, TVD = f => UN().c ? f * 5 / 9 : f, TDEG = () => UN().c ? '°C' : '°F', TEMP = f => `${TV(f)}${TDEG()}`;
const lenWords = t => UN().cm ? unitText(t, 'l').replace(/\bin\b/, 'cm') : t;      /* "2 to 4 in", as the guide writes its lengths */

/* temperatures in running text: "47°F", "65 to 80°F", "65-80°F"; and differences ("by 26°F", "within 3°F") */
const T_RUN = /((?:\d+(?:\.\d+)?\s?(?:to|or|and|–|-|→|,)\s?)*)(-?\d+(?:\.\d+)?)\s?°F/g, T_DIFF = /\b(by|within|of) (\d+(?:\.\d+)?)\s?°F/g;
const tempRun = text => text.replace(T_DIFF, (m, w, n) => `${w} ${U_OUT.d(+n, n)}°C`).replace(T_RUN, (m, pre, last) => pre.replace(/\d+(?:\.\d+)?/g, s => U_OUT.t(+s, s)) + U_OUT.t(+last, last) + '°C');

function unitsPass(root) {
  const u = UN(); if (!root || (!u.c && !u.cm && !u.mm)) return;
  if (root.closest && root.closest('[data-nounit]')) return;
  /* 1. number boxes: shown in the chosen unit, turned back to the record's unit as they are saved (the listeners below) */
  for (const el of root.querySelectorAll('input[type=number]:not([data-u])')) {
    const lab = el.closest('label'), own = lab ? [...lab.childNodes].filter(n => n.nodeType === 3).map(n => n.nodeValue).join(' ') : '', k = unitOf(own) || unitOf(el.getAttribute('aria-label')); if (!k || el.closest('[data-nounit]')) continue;
    el.dataset.u = k; if (el.value !== '') { el.dataset.ubase = el.value; el.value = U_OUT[k](+el.value, el.value); el.dataset.ushown = el.value; } for (const a of ['min', 'max']) if (el.hasAttribute(a)) el.setAttribute(a, k === 't' ? U_OUT.t(+el.getAttribute(a), '') : U_OUT[k](+el.getAttribute(a), '1.0'));
    el.step = 'any'; if (el.placeholder) el.placeholder = unitText(el.placeholder, k); if (el.getAttribute('aria-label')) el.setAttribute('aria-label', unitLabel(el.getAttribute('aria-label'), k)); }
  /* 2. tables the page builds by hand (the seven-nights panel and the like): a column whose title carries the unit */
  for (const tb of root.querySelectorAll('table:not(.fixed):not([data-ud])')) { tb.dataset.ud = 1; const ths = [...tb.querySelectorAll('thead th')];
    ths.forEach((th, i) => { const k = unitOf(th.textContent); if (!k) return; for (const tr of tb.querySelectorAll('tbody tr')) { const td = tr.children[i]; if (td) for (const n of textNodes(td)) n.nodeValue = unitText(n.nodeValue, k); } }); }
  /* 3. every piece of text: titles that carry a unit, and temperatures in sentences */
  for (const n of textNodes(root)) { let t = n.nodeValue; if (t.length < 3) continue;
    if (u.c && t.includes('°F')) t = t.replace(/\(°F\)/g, '(°C)'), t = tempRun(t);
    if (t.includes('(in)') && (u.cm || u.mm)) { const k = RAINY.test(t) || RAINY.test((n.parentNode.closest('label, th, dt, figcaption') || n.parentNode).textContent) ? (u.mm ? 'r' : null) : (u.cm ? 'l' : null); if (k) t = t.replace(/\(in\)/g, `(${U_WORD[k]})`); }
    if (t !== n.nodeValue) n.nodeValue = t; }
}
function textNodes(root) { const out = [], w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, { acceptNode: n => { const p = n.parentNode; return !p || /^(TEXTAREA|SCRIPT|STYLE)$/.test(p.nodeName) || (p.closest && p.closest('[data-nounit]')) ? NodeFilter.FILTER_REJECT : NodeFilter.FILTER_ACCEPT; } }); while (w.nextNode()) out.push(w.currentNode); return out; }

/* a number typed in the chosen unit is turned back to the record's unit before the page's own handlers read it, and shown again as typed if the page did not redraw */
function unitBack(el) {      /* a box left as it was shown goes back as exactly the number the record had, so saving a window changes nothing that was not typed */
  if (!el.dataset || !el.dataset.u || el.value === '' || isNaN(+el.value) || el.dataset.uraw === el.value) return null;
  const shown = el.value, base = shown === el.dataset.ushown ? el.dataset.ubase : String(U_IN[el.dataset.u](+shown)); el.value = base; el.dataset.uraw = base; return { el, shown, base }; }
for (const ev of ['change', 'input']) document.addEventListener(ev, e => { const r = e.target && e.target.matches && e.target.matches('input[data-u]') ? unitBack(e.target) : null; if (r) setTimeout(() => { { if (r.el.isConnected && r.el.value === r.base) r.el.value = r.shown; delete r.el.dataset.uraw; } }, 0); }, true);
document.addEventListener('submit', e => { const rs = [...e.target.querySelectorAll('input[data-u]')].map(unitBack).filter(Boolean); if (rs.length) setTimeout(() => { for (const r of rs) { if (r.el.isConnected && r.el.value === r.base) r.el.value = r.shown; delete r.el.dataset.uraw; } }, 0); }, true);

/* the Plants table's own columns and Weather's measurements are converted where they are made */
{ const sized = ['hpot', 'wpot', 'hground', 'wground'], L0 = {};
  for (const k of sized) { const c = COLS[k], h0 = c[1], m0 = CTXT[k]; L0[k] = c[0]; c[1] = p => unitHtml(String(h0(p) ?? ''), unitOf(L0[k])); CTXT[k] = p => { const r = m0(p); return [unitText(r[0], unitOf(L0[k])), r[1], r[2]]; }; }
  window.unitsApply = () => { for (const k of sized) COLS[k][0] = unitLabel(L0[k]); WXMS = null; if (typeof WXDM !== 'undefined' && WXDM.clear) WXDM.clear(); for (const k in MEAS) delete MEAS[k]; if (typeof CELLW !== 'undefined') CELLW.clear(); }; }
function wxUnits(list) { const u = UN(); return list.map(m => m.u === '°F' && u.c ? Object.assign({}, m, { u: '°C', get: r => { const v = m.get(r); return v == null ? v : Math.round((v - 32) * 50 / 9) / 10; } }) : m.u === ' in' && u.mm ? Object.assign({}, m, { u: ' mm', get: r => { const v = m.get(r); return v == null ? v : Math.round(v * 254) / 10; } }) : m); }

/* run after each redraw, and whenever a window, a message or the test controls change */
{ let busy = false; const run = el => { if (busy) return; busy = true; try { unitsPass(el); } finally { busy = false; } };
  for (const id of ['dlg', 'toast', 'test', 'gres', 'dbg']) { const el = document.getElementById(id); if (el) new MutationObserver(() => run(el)).observe(el, { childList: true, subtree: true }); }
  window.unitsRun = () => { if (S.page === 'display') return; const m = document.querySelector('main'); if (m) run(m); }; }
unitsApply();
