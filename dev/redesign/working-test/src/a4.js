/* ---------- the rest of Plants: Groups, Mushrooms, Propagation, Photos, Labels, Year in review ---------- */
const X = {}, XC = {}, XI = {};
document.addEventListener('click', e => { const el = e.target.closest('[data-x]'); if (el && X[el.dataset.x]) { if (el.tagName === 'A') e.preventDefault(); X[el.dataset.x](el, e); } });
document.addEventListener('change', e => { const el = e.target; if (el.dataset && el.dataset.xc && XC[el.dataset.xc]) XC[el.dataset.xc](el, e); });
document.addEventListener('input', e => { const el = e.target; if (el.dataset && el.dataset.xi && XI[el.dataset.xi]) XI[el.dataset.xi](el, e); });
S.st = {}; S.gt = new Set(); S.gname = null; S.mf = { name: '', sure: [], where: [], sub: [] }; S.pt = 'active'; S.pr = null; S.rv = 'all'; S.rq = ''; S.rshown = 25; S.lb = { what: 'plant', which: 'all', group: '', shown: 6 }; S.tshown = 10; S.pgs = {}; S.find = {};
/* Every table but the Plants one: each cell is measured as it is drawn (its one-line width and its narrowest width), over all of the table's rows and not only those shown,
   and the columns are then given the same widths rule as the Plants table once the page knows how much room the table has. */
const CELLW = new Map(), FIT = {};
function cellMeasure(htmls) {
  const need = [...new Set(htmls)].filter(x => !CELLW.has(x)); if (!need.length) return;
  const box = document.createElement('div'); box.style.cssText = 'position:absolute;left:-99999px;top:0;visibility:hidden;width:6000px';
  box.innerHTML = `<table class="grid" style="width:auto;min-width:0"><tbody>${need.map(x => { const y = x.replace(/<img [^>]*>/g, '<img alt="">').replace(/ data-[a-z]+="[^"]*"/g, ''); return `<tr><td><div class="c" style="max-width:none;width:max-content">${y}</div></td><td><div class="c" style="max-width:none;width:min-content">${y}</div></td></tr>`; }).join('')}</tbody></table>`;
  document.body.appendChild(box); const cs = box.querySelectorAll('td > .c');
  need.forEach((x, i) => { const w1 = cs[2 * i].getBoundingClientRect().width, wm = cs[2 * i + 1].getBoundingClientRect().width; let w2 = w1, w3 = w1;
    if (wm < w1 - 1) {      /* its words can wrap: how narrow can it go and stay on two lines, or three (a cell written as several lines: each of its lines) */
      const segs = x.split(/<br\s*\/?>/i).map(sg => [sg.replace(/<[^>]*>/g, ' ').replace(/&#?\w+;/g, 'x').replace(/\s+/g, ' ').trim(), /<strong|font-weight:700|class="(risk|tag)/.test(sg)]).filter(sg => sg[0]);
      const most = n => Math.max(0, ...segs.map(([t, b]) => n === 1 ? tw(t, b) : twLines(t, b, n))), ex = Math.max(0, w1 - most(1));
      w2 = Math.min(w1, Math.max(wm, most(2) + ex)); w3 = Math.min(w2, Math.max(wm, most(3) + ex)); }
    CELLW.set(x, [w1, w2, w3]); });
  box.remove();
}
function colMetric(label, htmls) {
  const PADW = PADW0 * DFS, CP = 22 * DFS, hOne = Math.ceil(tw(label, true) + 20 * DFS) + PADW, hTwo = Math.ceil(twLines(label, true, 2) + 20 * DFS) + PADW; let one = hOne, two = hTwo, three = hTwo; const ws = [hOne], ws2 = [hTwo];
  for (const x of htmls) { const [w1, w2, w3] = CELLW.get(x); if (!w1) continue; const a = Math.ceil(w1) + CP; ws.push(a); ws2.push(Math.ceil(w2) + CP); one = Math.max(one, a); two = Math.max(two, Math.ceil(w2) + CP); three = Math.max(three, Math.ceil(w3) + CP); }
  return { max: one, min: two, min3: one >= 200 ? three : two, ws: ws.sort((a, b) => a - b), ws2: ws2.sort((a, b) => a - b) };   /* only a long-text column may take a third line */
}
const TREG = {};
const plainText = x => x.replace(/<[^>]*>/g, ' ').replace(/&amp;/g, '&').replace(/&[#\w]+;/g, ' ').replace(/\s+/g, ' ').toLowerCase();
const findWords = id => (S.find[id] || '').trim().toLowerCase().split(/\s+/).filter(Boolean);
const tfound = (el, code) => { const sc = el.closest('.tscroll'), T = sc && TREG[sc.dataset.fit]; return !T || !T.vis || T.vis.has(code); };      /* is this row in view? The tick-all box takes the rows in view, and no others */
function tbl(id, all0, rows0, o = {}, empty) {      /* empty: the sentence shown where the rows would be when there are none, so an empty table keeps its title row and foot */
  if (empty) o = Object.assign({}, o, { empty });
  all0 = all0.map(unitCol).map(col => col.r ? Object.assign({}, col, { r: 0 }) : col);      /* his word of December 1: "Make every column of numbers left-aligned", so a column's r flag (numbers on the right, his note of November 22) no longer moves anything */
  //      /* a column whose title carries °F or inches is shown in the unit chosen on Display */
  const mainK = o.main || all0[0].k, cols = all0.filter(col => col.k === mainK || !col.l || colOn(id, col));      /* the name column and the button columns always show; the rest by the Columns menu */
  /* Find in this table: every word typed must be in what the row shows (its button columns aside), or in a plant's code, scientific name or other names */
  const cell = new Map(), every = o.all || rows0; for (const r of new Set(every.concat(rows0))) cell.set(r, cols.map(col => String(col.h(r) ?? '')));
  const words = findWords(id), rowText = r => plainText(cols.map((col, i) => col.l ? cell.get(r)[i] : '').join(' ') + (r && r.common_name ? ' ' + [r.code, r.scientific_name, r.aliases].filter(Boolean).join(' ') : ''));
  const rows = words.length ? rows0.filter(r => { const t = rowText(r); return words.every(w => t.includes(w)); }) : rows0;
  TREG[id] = { menu: all0.filter(col => col.k !== mainK && col.l), main: (all0.find(col => col.k === mainK) || all0[0]).l, n: rows.length, of: rows0.length, q: words.join(' '), codes: words.length ? new Set(rows.map(r => r && r.code)) : null };
  const st = S.st[id] || (S.st[id] = { k: o.sort || cols[0].k, dir: o.dir || 1 }), c = cols.find(x => x.k === st.k) || all0.find(x => x.k === st.k) || cols[0];
  const sorted = rows.slice().sort((a, b) => { const x = c.s(a), y = c.s(b); return (x < y ? -1 : x > y ? 1 : 0) * st.dir; }), vis = sorted.slice(0, S.pgs[id] || 25); TREG[id].shown = vis.length; TREG[id].vis = new Set(vis.map(r => r && r.code));
  cellMeasure([].concat(...every.map(r => cell.get(r))));
  FIT[id] = { m: cols.map((col, i) => colMetric(col.l, every.map(r => cell.get(r)[i]))), tick: !!o.tick, main: Math.max(0, cols.findIndex(x => x.k === mainK)), keys: cols.map(col => col.k) };
  let tickAll = o.tickAll || ''; if (o.tick && tickAll) { const ts = vis.map(o.tick).filter(Boolean); tickAll = tickAll.replace(' checked', ''); if (ts.length && ts.every(x => / checked/.test(x))) tickAll = tickAll.replace(/>$/, ' checked>'); }      /* the tick-all box speaks for the rows in view, and only those with a box */
  return `<div class="tscroll" data-fit="${id}"><table class="grid fixed"><colgroup>${o.tick ? `<col style="width:${TICKW()}px">` : ''}${cols.map(() => '<col>').join('')}</colgroup><thead><tr>${o.tick ? `<th class="ck" scope="col">${tickAll}</th>` : ''}${cols.map(col => !col.l ? `<th scope="col" class="acts"><span class="sr">Buttons for the row</span>${rzHandle(id, col.k, 'the buttons column')}</th>` : `<th scope="col" aria-sort="${st.k === col.k ? (st.dir > 0 ? 'ascending' : 'descending') : 'none'}"><button type="button"${col.r ? ' class="r"' : ''} data-x="sort" data-t="${id}" data-sk="${col.k}">${col.r ? `<span class="ar">${st.k === col.k ? (st.dir > 0 ? '▲' : '▼') : ''}</span>${col.l}` : `${col.l}<span class="ar">${st.k === col.k ? (st.dir > 0 ? '▲' : '▼') : ''}</span>`}</button>${rzHandle(id, col.k, col.l)}</th>`).join('')}</tr></thead>
<tbody>${!rows0.length && o.empty ? `<tr><td colspan="${cols.length + (o.tick ? 1 : 0)}"><div class="c nofind none">${o.empty}</div></td></tr>` : ''}${rows.length || !words.length ? '' : `<tr><td colspan="${cols.length + (o.tick ? 1 : 0)}"><div class="c nofind">Nothing in this table matches “${h((S.find[id] || '').trim())}”. <button type="button" class="btn" data-x="tfindclear" data-t="${id}">Show every row</button></div></td></tr>`}${vis.map(r => `<tr${o.row ? ' ' + o.row(r) : ''}>${o.tick ? `<td class="ck">${o.tick(r)}</td>` : ''}${cols.map((col, i) => `<td${col.r ? ' class="r"' : ''}><div class="c">${cell.get(r)[i]}</div></td>`).join('')}</tr>`).join('')}</tbody></table></div>`;
}
const showSel = (x, cur, list) => `<label class="showsel">Show<select class="inp" data-xc="${x}" style="width:auto">${list.map(([v, l, n]) => `<option value="${h(v)}"${cur === v ? ' selected' : ''}>${h(l)}${n === undefined ? '' : ' · ' + n}</option>`).join('')}</select></label>`;      /* a third choice above a table is a chooser in its title row: tabs, one joined row, then this */
const tblOrder = (id, cols, rows, o = {}) => { const st = S.st[id] || { k: o.sort || cols[0].k, dir: o.dir || 1 }, c = cols.find(x => x.k === st.k) || cols[0]; return rows.slice().sort((a, b) => { const x = c.s(a), y = c.s(b); return (x < y ? -1 : x > y ? 1 : 0) * st.dir; }); };
const optCols = cols => cols.map(col => Object.assign({ off: 1 }, col));      /* columns that start hidden and can be turned on under Columns */
function colsMenu(id) {      /* what a table's Columns menu holds; a long list comes in named groups, each title a tick box for its group */
  const T = TREG[id], cw = Object.keys(cwOf(id)).length, box = col => `<label><input type="checkbox" data-xc="tcol" data-t="${id}" data-v="${col.k}"${colOn(id, col) ? ' checked' : ''}>${col.l}</label>`;
  const list = T.menu.slice().sort((a, b) => (a.o ?? 0) - (b.o ?? 0)), items = !T.menu.some(col => col.g) ? T.menu.map(box).join('') : [...new Set(list.map(col => col.g || 'Other'))].map(g => { const mine = list.filter(col => (col.g || 'Other') === g), n = mine.filter(col => colOn(id, col)).length; return popGroup(g, n, mine.length, `data-xc="tcolgroup" data-t="${id}"`) + mine.map(box).join('').replace(/<label>/g, '<label class="popi">'); }).join('');
  return `<strong>Columns to show</strong><label><input type="checkbox" checked disabled>${h(T.main)}</label>${items}${cw ? `<button type="button" class="btn" data-x="tauto" data-t="${id}">Automatic widths</button>` : ''}`;
}
function dressTables() {                     /* every table is finished the same way: a title row (made where a table had none) ending with Find in this table and Columns; and a foot with the rows shown, Show more and Show all */
  for (const sc of $$('.tscroll[data-fit]')) { const id = sc.dataset.fit, T = TREG[id], sec = sc.closest('section'); if (!T || !sec) continue;
    for (const old of sec.querySelectorAll(`[data-dress="${id}"]`)) old.remove();
    let tools = [...sec.children].find(x => x.classList.contains('tools')) || (sc.parentNode.previousElementSibling && sc.parentNode.previousElementSibling.classList.contains('tools') ? sc.parentNode.previousElementSibling : null);
    if (!tools) { tools = document.createElement('div'); tools.className = 'tools'; tools.innerHTML = `<strong>${h(sec.getAttribute('aria-label') || '')} · ${T.n}</strong><span class="gap"></span>`; sec.insertBefore(tools, sec.firstChild); }
    if (!tools.querySelector('.gap')) tools.insertAdjacentHTML('beforeend', '<span class="gap"></span>');
    const open = S.pop === 'cols:' + id, cw = Object.keys(cwOf(id)).length;
    { const st = tools.querySelector('strong'); if (st && /· [\d,]+\s*$/.test(st.textContent)) { reserveTitle(st, st.textContent.replace(/· [\d,]+\s*$/, `· ${T.of.toLocaleString('en-US')} of ${T.of.toLocaleString('en-US')}`)); if (T.q) st.textContent = st.textContent.replace(/· [\d,]+\s*$/, `· ${T.n.toLocaleString('en-US')} of ${T.of.toLocaleString('en-US')}`); } }
    tools.insertAdjacentHTML('beforeend', `<span class="tend" data-dress="${id}">` + findBox(`data-xi="tfind" data-t="${id}"`, S.find[id])
      + `<span class="popwrap" data-colsfor="${id}"><button type="button" class="btn" data-pop="cols:${id}" aria-expanded="${open}">Columns</button>${open ? `<div class="pop"${T.menu.some(col => col.g) ? ' style="min-width:340px"' : ''}>${colsMenu(id)}</div>` : ''}</span></span>`);
    let foot = [...sec.children].find(x => x.classList.contains('foot')); if (!foot) { foot = document.createElement('div'); foot.className = 'foot'; sec.appendChild(foot); }
    const more = T.shown < T.n;
    foot.insertAdjacentHTML('afterbegin', `<span data-dress="${id}" style="white-space:nowrap">${T.n ? `Rows 1 to ${T.shown} of ${T.n}${T.q ? ' found' : ''}.` : T.of ? 'No rows found.' : 'No rows yet.'}</span>`);
    foot.insertAdjacentHTML('beforeend', `<span class="gap" data-dress="${id}"></span><button type="button" class="btn" data-dress="${id}" data-x="pgmore" data-t="${id}"${more ? '' : ' disabled'}>Show more</button><button type="button" class="btn" data-dress="${id}" data-x="pgall" data-t="${id}"${more ? '' : ' disabled'}>Show all ${T.n}</button>`); }
}
XI.tfind = el => { S.find[el.dataset.t] = el.value; delete S.pgs[el.dataset.t]; render(); };
X.tfindclear = el => { delete S.find[el.dataset.t]; render(); };
X.pgmore = el => { S.pgs[el.dataset.t] = (S.pgs[el.dataset.t] || 25) + 25; render(); };
X.pgall = el => { S.pgs[el.dataset.t] = 1e9; render(); };
X.tclear = () => { S.ct.clear(); S.gt.clear(); S.pt2.clear(); S.ticked.clear(); redraw(); };
function fitTables() {                       /* after a page is drawn, and when the window changes size */
  dressTables();
  for (let pass = 0; pass < 2; pass++) for (const sc of $$('.tscroll[data-fit]')) { const id = sc.dataset.fit, f = FIT[id], t = sc.firstElementChild, sec = sc.closest('section'); if (!f || !t) continue;
    if (sec) sec.style.maxWidth = '';
    const tick = f.tick ? TICKW() : 0; let room = sc.clientWidth;
    const cw = cwOf(id), fixed = f.keys.map((k, i) => cw[k] != null ? Math.max(f.m[i].min, cw[k]) : null), one = i => fixed[i] != null ? fixed[i] : f.m[i].max;
    if (sec) {                               /* the box is as wide as the table or its title row needs, whichever is more, and never wider than the room there is */
      const nat = tick + f.m.reduce((a, c, i) => a + one(i), 0) + AIR, edge = sec.offsetWidth - room, tools = [...sec.children].find(x => x.classList.contains('tools')), want = Math.min(room, Math.max(nat, toolsNeed(tools) - edge));
      if (want < room) { sec.style.maxWidth = (want + edge) + 'px'; room = want; } }
    const w = (tick ? [tick] : []).concat(allot(f.m, room - tick, f.main, fixed)), sum = w.reduce((a, b) => a + b, 0);
    t.style.width = t.style.minWidth = sum + 'px'; [...t.querySelectorAll('col')].forEach((x, i) => { x.style.width = w[i] + 'px'; }); }
  foldTools(); fitFoots(); drawCharts();
}
/* his note of November 28: a foot's note squeezed into a narrow column beside the buttons "seems formatted weirdly". A note that would run past two lines there gets a line of its own under the buttons, the full width of the box; the rows count and the buttons stay where they are on every table. */
const FOOTS_EVERYWHERE = true;       /* his word, November 28: "Yes, please", to the rule going on every table */
function fitFoots() {
  for (const f of $$('main .foot')) { f.classList.remove('stack');
    const notes = [...f.children].filter(x => x.tagName === 'SPAN' && !x.dataset.dress && !x.classList.contains('gap') && x.textContent.trim()); if (!notes.length) continue;
    const lh = parseFloat(getComputedStyle(f).lineHeight) || 24;
    if (!notes.some(n => n.offsetHeight > lh * 2 + 4)) { delete f.dataset.long; continue; }
    f.dataset.long = 1;
    if (FOOTS_EVERYWHERE || (S.page === 'discover' && S.sub !== 'Mushrooms')) { f.classList.add('stack'); for (const n of notes) n.classList.add('note'); } }
}
const refit = id => { if (id === 'plants') return refreshTable(); for (const sc of $$('.tscroll[data-fit]')) delete sc.dataset.room; fitTables(); };
XC.tcol = el => { const id = el.dataset.t, T = TREG[id]; if (!T) return; UI.colset = UI.colset || {}; const cs = UI.colset[id] = Object.assign({}, UI.colset[id]); cs[el.dataset.v] = el.checked; saveUi(); const top = (el.closest('.pop') || {}).scrollTop || 0; render(); const p = $(`[data-colsfor="${id}"] .pop`); if (p) p.scrollTop = top; };
X.tauto = el => { const id = el.dataset.t; if (UI.cw) delete UI.cw[id]; saveUi(); S.pop = null; if (id === 'plants') { drawTools(); refreshTable(); } else render(); toast('Column widths are automatic again.'); };
/* his rule of November 25: a list of more than 10 items in more than one category is shown in its categories, and each category's title is a tick box for all of its items, with how many are on (his option D) */
const popGroup = (g, n, of, attrs) => `<label class="popg"><input type="checkbox" ${attrs} data-g="${h(g)}"${n === of ? ' checked' : ''}${n && n < of ? ' data-some="1"' : ''} aria-label="${h(g)}: all ${of}">${h(g)}<span class="popn">${n} of ${of}</span></label>`;
XC.pcolgroup = el => { const mine = (PCOLG.find(x => x[0] === el.dataset.g) || [0, []])[1], on = !mine.every(c => UI.cols.includes(c)); UI.cols = COLORDER.filter(c => mine.includes(c) ? on : UI.cols.includes(c)); if (!UI.cols.includes(UI.sort) && UI.sort !== 'plant') { UI.sort = 'plant'; UI.dir = 1; } saveUi(); refreshTable(); };
XC.tcolgroup = el => { const id = el.dataset.t, T = TREG[id]; if (!T) return; const mine = T.menu.filter(col => (col.g || 'Other') === el.dataset.g), on = !mine.every(col => colOn(id, col)); UI.colset = UI.colset || {}; const cs = UI.colset[id] = Object.assign({}, UI.colset[id]); for (const col of mine) cs[col.k] = on; saveUi(); render(); };
X.picset = el => { UI.pic = +el.dataset.v; saveUi(); setPic(); CELLW.clear(); render(); };
/* ----- Display: how the record looks on this device. Picture size lives here now, not in every table's title row ----- */
XC.picsize = el => { UI.pic = +el.value; saveUi(); setPic(); CELLW.clear(); render(); };
/* dragging a column's right edge: wider or narrower, never under the width that keeps its longest value to two lines */
let RZ = null;
const rzMin = (id, k) => { const f = id === 'plants' ? PMET : FIT[id]; if (!f) return 60; const i = f.keys.indexOf(k); return i < 0 ? 60 : f.m[i].min; };
document.addEventListener('pointerdown', e => { const hd = e.target.closest && e.target.closest('.rz'); if (!hd) return; e.preventDefault(); const th = hd.parentNode, table = th.closest('table'), col = table.querySelectorAll('col')[[...th.parentNode.children].indexOf(th)];
  RZ = { id: hd.dataset.rz, k: hd.dataset.k, col, table, x: e.clientX, w: Math.round(th.getBoundingClientRect().width), tw: parseFloat(table.style.width) || table.getBoundingClientRect().width, min: rzMin(hd.dataset.rz, hd.dataset.k), cur: null }; try { hd.setPointerCapture(e.pointerId); } catch (x) {} document.body.classList.add('resizing'); });
document.addEventListener('pointermove', e => { if (!RZ) return; const w = Math.max(RZ.min, Math.round(RZ.w + e.clientX - RZ.x)); if (w === RZ.cur) return; RZ.cur = w; RZ.col.style.width = w + 'px'; RZ.table.style.width = RZ.table.style.minWidth = (RZ.tw + w - RZ.w) + 'px'; });
const rzEnd = () => { if (!RZ) return; const r = RZ; RZ = null; document.body.classList.remove('resizing'); if (r.cur == null || r.cur === r.w) return; UI.cw = UI.cw || {}; (UI.cw[r.id] = Object.assign({}, UI.cw[r.id]))[r.k] = r.cur; saveUi(); refit(r.id); };
document.addEventListener('pointerup', rzEnd); document.addEventListener('pointercancel', rzEnd);
document.addEventListener('dblclick', e => { const hd = e.target.closest && e.target.closest('.rz'); if (!hd || !UI.cw || !UI.cw[hd.dataset.rz]) return; delete UI.cw[hd.dataset.rz][hd.dataset.k]; saveUi(); refit(hd.dataset.rz); });
/* the same by keyboard (O3): Tab reaches a column's edge, the Left and Right arrows move it 16 px a press, Enter gives the column back its automatic width */
document.addEventListener('keydown', e => { const hd = e.target.closest && e.target.closest('.rz'); if (!hd) return; const id = hd.dataset.rz, k = hd.dataset.k, back = () => { const n = document.querySelector(`.rz[data-rz="${id}"][data-k="${k}"]`); if (n) n.focus(); };
  if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') { e.preventDefault(); e.stopPropagation(); const w = Math.max(rzMin(id, k), Math.round(hd.parentNode.getBoundingClientRect().width) + (e.key === 'ArrowRight' ? 16 : -16)); UI.cw = UI.cw || {}; (UI.cw[id] = Object.assign({}, UI.cw[id]))[k] = w; saveUi(); refit(id); back(); }
  else if (e.key === 'Enter') { e.preventDefault(); e.stopPropagation(); if (UI.cw && UI.cw[id]) { delete UI.cw[id][k]; saveUi(); refit(id); back(); } } }, true);
X.sort = el => { const st = S.st[el.dataset.t]; if (st.k === el.dataset.sk) st.dir = -st.dir; else { st.k = el.dataset.sk; st.dir = 1; } render(); };
const plink = p => `<a class="pl" href="#" data-open="${p.code}">${thumb(p)}<strong>${h(p.common_name)}</strong></a>`;
const PCOLS = () => [{ k: 'plant', l: 'Plant', h: plink, s: p => (p.common_name || '').toLowerCase() }].concat(['code', 'where', 'winter', 'health', 'water', 'tonight'].map(k => ({ k, l: COLS[k][0], h: COLS[k][1], s: COLS[k][2] })));
const pageHead = (title, meta, buttons, back) => `<header class="head">${openBtn()}${back || ''}<div class="t"><h1>${title}</h1><span>${meta}</span></div>${buttons || ''}</header>`;
const backLink = (label, x) => `<a class="back" href="#" data-x="${x}" style="display:inline-flex;align-items:center;gap:4px;min-height:44px;padding:0 10px 0 4px;font-weight:700;text-decoration:none;white-space:nowrap">${svg(IC.back, 20)}${label}</a>`;
/* the buttons that choose which rows a table shows, each with its count: one joined row, name then number, on every page (his notes of November 23; the Plants page keeps its own larger row, where the cold-night alert lives) */
const tileBtn = (x, v, n, label, on) => `<button type="button" class="btn" data-x="${x}" data-v="${v}" aria-pressed="${on}">${label} · ${n}</button>`;
const opts = (list, cur, blank) => (blank != null ? `<option value="">${h(blank)}</option>` : '') + list.map(v => { const [val, lab] = Array.isArray(v) ? v : [v, v]; return `<option value="${h(val)}"${String(val) === String(cur ?? '') ? ' selected' : ''}>${h(lab)}</option>`; }).join('');
const plantOpts = cur => opts(all().slice().sort((a, b) => a.common_name.localeCompare(b.common_name)).map(p => [p.code, `${p.common_name} (${p.code})`]), cur);
/* his choice K4 (November 26): a "Group by" chooser above the list (Room, Winter plan, Type, A to Z). In categories, each title is a tick box for its plants, with a count; like tick-all it takes the rows in view, so it works with the search box. A list of 10 or fewer, or all in one category, stays plain (his rule's own threshold). */
const PICKBY = [['room', 'Room'], ['winter', 'Winter plan'], ['type', 'Type'], ['cycle', 'Growth cycle'], ['az', 'A to Z']];
let PICK = null;
const pickList = (list, sub, firstArea) => { PICK = { list, sub, firstArea, on: new Set() }; const by = PICKBY.some(x => x[0] === UI.pickby) ? UI.pickby : 'room';
  return `<div class="pickbar"><input class="inp" type="search" id="gfind" placeholder="Search plants" aria-label="Search plants"><label class="showsel">Group by<select class="inp" id="gby" style="width:auto">${PICKBY.map(([v, l]) => `<option value="${v}"${by === v ? ' selected' : ''}>${l}</option>`).join('')}</select></label></div><div id="glist" class="pick">${pickRows(by)}</div>`; };
function pickCats(by) {      /* the list's categories, in a sensible order: the rooms as the tree has them (the spot's own room first), the winter plans, types and growth cycles in their lists' own order */
  const L = PICK.list.slice().sort((a, b) => a.common_name.localeCompare(b.common_name)); if (by === 'az') return [['', L]];
  const key = p => by === 'winter' ? (p.winter_plan || 'No winter plan') : by === 'type' ? (p.plant_type || 'Type not set') : by === 'cycle' ? p.growth_cycle : areaOf(p) ? areaOf(p).name + (HOMES.length > 1 && areaOf(p).homeId !== HOMES[0].id ? ` (${areaOf(p).home})` : '') : 'No room set';
  const m = new Map(); for (const p of L) { const k = key(p); m.set(k, (m.get(k) || []).concat([p])); }
  const rank = k => by === 'winter' ? (WINTER.indexOf(k) + 1 || 99) : by === 'type' ? (typeList().indexOf(k) + 1 || 999) : by === 'cycle' ? CYCLES.indexOf(k) : (() => { const a = Object.values(AREAS).find(x => m.get(k)[0].area_id === x.id); return !a ? 9999 : a.id === PICK.firstArea ? -1 : Object.values(AREAS).indexOf(a); })();
  const cats = [...m].sort((x, y) => rank(x[0]) - rank(y[0]) || x[0].localeCompare(y[0])); return cats.length > 1 && L.length > 10 ? cats : [['', L]];
}
const pickRows = by => pickCats(by).map(([g, ps]) => (g ? `<label class="pickg"><input type="checkbox" data-pg="${h(g)}" aria-label="${h(g)}: all in view">${h(g)}<span class="popn"></span></label>` : '') + ps.map(p => `<label class="pickr${g ? ' in' : ''}" data-g="${h(g)}"><input type="checkbox" name="c" value="${p.code}"${PICK.on.has(p.code) ? ' checked' : ''}><span>${h(p.common_name)}<small>${h(PICK.sub(p))}</small></span></label>`).join('')).join('');
function pickCount() {      /* each title's tick and count follow its rows in view */
  for (const t of $$('#glist .pickg')) { const rows = $$('#glist .pickr').filter(r => r.dataset.g === t.querySelector('input').dataset.pg && r.style.display !== 'none'), n = rows.filter(r => r.querySelector('input').checked).length, box = t.querySelector('input');
    t.style.display = rows.length ? '' : 'none'; box.checked = n > 0 && n === rows.length; box.indeterminate = n > 0 && n < rows.length; t.querySelector('.popn').textContent = `${n} of ${rows.length}`; }
}
const pickWire = () => { const find = () => { const q = $('#gfind').value.toLowerCase().trim(); for (const l of $$('#glist .pickr')) l.style.display = l.textContent.toLowerCase().includes(q) ? '' : 'none'; pickCount(); };
  $('#gfind').oninput = find;
  $('#gby').onchange = e => { UI.pickby = e.target.value; saveUi(); $('#glist').innerHTML = pickRows(UI.pickby); $('#glist').scrollTop = 0; find(); };
  $('#glist').onchange = e => { const t = e.target; if (t.dataset.pg !== undefined) { for (const r of $$('#glist .pickr')) if (r.dataset.g === t.dataset.pg && r.style.display !== 'none') { const b = r.querySelector('input'); b.checked = t.checked; PICK.on[t.checked ? 'add' : 'delete'](b.value); } } else PICK.on[t.checked ? 'add' : 'delete'](t.value); pickCount(); };
  pickCount(); };
const noPrint = () => toast('Printing is not possible inside an Artifact. The preview shows how it would print.');

/* ----- groups ----- */
function gsList() {
  if (P.gs) return P.gs;
  const m = META.groups.map(g => ({ name: g.name, codes: g.codes.slice() }));
  for (const g of P.groups || []) { const e = m.find(x => x.name === g.name); if (e) { for (const c of g.codes) if (!e.codes.includes(c)) e.codes.push(c); } else m.push({ name: g.name, codes: g.codes.slice() }); }
  return m;
}
function gsMut() { if (!P.gs) { P.gs = gsList(); P.groups = []; } return P.gs; }
const members = g => g.codes.map(plant).filter(Boolean);
function groupsPage() {
  if (S.gname && gsList().some(g => g.name === S.gname)) return groupPage(gsList().find(g => g.name === S.gname));
  const gs = gsList();
  const cols = [{ k: 'name', l: 'Group', h: g => `<a href="#" data-x="gopen" data-v="${h(g.name)}" style="font-weight:700">${h(g.name)}</a>`, s: g => g.name.toLowerCase() },
    { k: 'n', l: 'Plants', r: 1, h: g => members(g).length, s: g => members(g).length },
    { k: 'water', l: 'To water', r: 1, h: g => members(g).filter(p => ['over', 'today'].includes(waterInfo(p).k)).length, s: g => members(g).filter(p => ['over', 'today'].includes(waterInfo(p).k)).length },
    { k: 'risk', l: 'Cover or move tonight', r: 1, h: g => { const n = members(g).filter(p => tonight(p).k === 'risk').length; return n ? `<span class="risk">${svg(IC.warn, 16)} ${n}</span>` : '0'; }, s: g => members(g).filter(p => tonight(p).k === 'risk').length },
    { k: 'kind', l: 'Kind', h: () => 'Hand-picked', s: () => 0 }];
  return pageHead('Groups', 'Sets of plants you see and care for together', `<button type="button" class="btn pri big" data-x="gnew">${svg(IC.plus, 20)}Add a group</button>`)
    + `<section class="box" aria-label="Groups">${tbl('groups', cols, gs, {}, 'No groups yet. A group is any set of plants you want to see and care for together.')}<div class="foot"><span>${gs.length ? 'Choose a group to see its plants.' : ''}</span></div></section>`;
}
function suits(ps, lo, hi, unit) {
  const r = ps.filter(p => p[lo] != null || p[hi] != null).map(p => [p[lo] ?? -1e9, p[hi] ?? 1e9]); if (!r.length) return null;
  let best = null;
  for (const pt of [...new Set(r.flat())].filter(v => Math.abs(v) < 1e8)) { const cov = r.filter(([a, b]) => a <= pt && pt <= b); if (!best || cov.length > best.n) best = { n: cov.length, a: Math.max(...cov.map(x => x[0])), b: Math.min(...cov.map(x => x[1])) }; }
  if (!best) return null;
  return [rangeHtml(best.a < -1e8 ? null : best.a, best.b > 1e8 ? null : best.b, unit), best.n];      /* the label carries the unit; `unit` here is its name in words, for hover and a screen reader */
}
function groupPage(g) {
  if (S.gsit && S.gsit.g === g.name) return sitterPage(g);
  const ps = members(g), n = ps.length; for (const c of [...S.gt]) if (!g.codes.includes(c)) S.gt.delete(c);
  const t = S.gt.size, allOn = n > 0 && ps.every(p => S.gt.has(p.code));
  const rows = [['Comfortable temperature (°F)', 'temp_ideal_low', 'temp_ideal_high', 'degrees Fahrenheit'], ['Comfortable humidity (%)', 'humidity_low', 'humidity_high', 'percent'], ['Soil pH', 'soil_ph_low', 'soil_ph_high', ''], ['Soil moisture, by probe (%)', 'soil_moisture_low', 'soil_moisture_high', 'percent'], ['Light at the leaves (PAR)', 'par_low', 'par_high', 'PAR'], ['Daily light (mol/m² a day)', 'dli_low', 'dli_high', 'mol per square metre a day']]
    .map(([label, lo, hi, u]) => { const s = suits(ps, lo, hi, u); return s ? row(label, s[0], s[1] === n ? `✓ suits all ${n}` : `▲ suits ${s[1]} of ${n}`) : ''; }).join('');
  const dm = ps.map(p => p.temp_damage_below).filter(v => v != null), warm = dm.length ? Math.max(...dm) : null;
  return `<div class="crumb">${openBtn()}${backLink('Groups', 'gback')}</div>`
    + `<header class="head"><div class="t"><h1>${h(g.name)}</h1><span>Hand-picked group</span></div><button type="button" class="btn big" data-x="grename">Edit it</button><button type="button" class="btn big" data-x="gsitter">Plant-sitter sheet</button><button type="button" class="btn big" data-x="lbcards">Care cards</button>
<span class="popwrap"><button type="button" class="btn big" data-pop="gmore" aria-expanded="${S.pop === 'gmore'}">More</button>${S.pop === 'gmore' ? '<div class="pop"><button type="button" class="mi warn" data-x="gdelete">Delete this group</button></div>' : ''}</span></header>
<div class="two"><section class="box" style="flex:1 1 0;min-width:0" aria-label="Plants in this group"><div class="tools"><strong>Plants in this group · ${n}</strong><button type="button" class="btn" data-x="gadd">Add plants</button>${tacts(t, tbtn('Watered', 'data-x="gdo" data-v="water"', t) + tbtn('Fed', 'data-x="gdo" data-v="feed"', t) + tbtn('Move', 'data-x="gdo" data-v="move"', t) + tbtn('Edit a setting', 'data-x="gdo" data-v="set"', t) + tbtn('Take out', 'data-x="gdo" data-v="remove"', t))}<span class="gap"></span></div>
${tbl('group', PCOLS(), ps, { tick: p => `<input type="checkbox" data-xc="gtick" data-code="${p.code}" aria-label="Choose ${h(p.common_name)}"${S.gt.has(p.code) ? ' checked' : ''}>`, tickAll: `<input type="checkbox" data-xc="gtickall" aria-label="Choose every plant in the group"${allOn ? ' checked' : ''}>`, row: p => S.gt.has(p.code) ? 'class="on"' : '' }, 'No plants in this group yet.')}
<div class="foot"><span></span></div></section>
<section class="panel" style="width:360px;flex-shrink:0"><h2>What suits all of them</h2>${n ? `<dl class="facts" style="grid-template-columns:190px 1fr">${rows}${warm != null ? row('Keep warmer than (°F)', String(warm)) : ''}</dl><p class="muted">From each plant's own page. ▲ marks a figure some of them do not share.</p>` : '<p class="muted">Add plants to see what they share.</p>'}</section></div>`;
}
const curGroup = () => gsList().find(g => g.name === S.gname);
X.gopen = el => { S.gname = el.dataset.v; S.gt.clear(); S.toTop = true; render(); };
X.gback = () => { S.gname = null; S.toTop = true; render(); };
X.gnew = () => dialog('Add a group', '<label class="fl">Name of the group<input class="inp" name="name" type="text" placeholder="Such as: Bedroom shelf" required></label>', 'Add the group', fd => {
  const name = (fd.get('name') || '').trim(); if (!name) return false; if (gsList().some(g => g.name === name)) { toast('There is already a group with that name.'); return false; }
  snap(); gsMut().push({ name, codes: [] }); save(); S.gname = name; S.gt.clear(); render(); toast(`${name} made. Add plants to it.`, true);
});
X.grename = () => { const g = curGroup(); dialog('Edit the group', `<label class="fl">Name<input class="inp" name="name" type="text" value="${h(g.name)}" required></label>`, 'Save', fd => {
  const name = (fd.get('name') || '').trim(); if (!name) return false; if (name !== g.name && gsList().some(x => x.name === name)) { toast('There is already a group with that name.'); return false; }
  snap(); gsMut().find(x => x.name === g.name).name = name; save(); S.gname = name; render(); toast('Group renamed.', true); }); };
X.gdelete = () => { const g = curGroup(); S.pop = null; dialog('Delete this group?', `<p>${h(g.name)} goes, and its ${plural(members(g).length, 'plant')} stay in the record. Undo brings it back.</p>`, 'Delete the group', () => { snap(); P.gs = gsMut().filter(x => x.name !== g.name); save(); S.gname = null; render(); toast('Group deleted.', true); }); };
function settingDialog(codes, after) {      /* one window for changing a setting on many plants: the group page and the Plants table both open it */
  dialog('Edit a setting', `<p>${plural(codes.length, 'plant')}.</p><label class="fl">Setting<select class="inp" name="k"><option value="winter_plan">Winter plan</option><option value="water_every_days">Water about every (days)</option><option value="health_rating">Health</option></select></label><div id="gset"><label class="fl">New value<select class="inp" name="v">${opts(WINTER)}</select></label></div>`, 'Save', fd => {
    const k = fd.get('k'); let val = fd.get('v'); if (k === 'water_every_days') { val = +val; if (!(val > 0)) { toast('Give a number of days.'); return false; } }
    snap(); for (const c of codes) setF(c, { [k]: val, updated_at: TODAY }, true); if (after) after(); render(); toast(`Changed for ${plural(codes.length, 'plant')}.`, true);
  }, (e, f) => { if (e.target.name === 'k') $('#gset').innerHTML = `<label class="fl">New value${e.target.value === 'water_every_days' ? '<input class="inp" name="v" type="number" min="1" value="7">' : `<select class="inp" name="v">${opts(e.target.value === 'winter_plan' ? WINTER : HEALTH)}</select>`}</label>`; });
}
X.gdo = el => {
  const g = curGroup(), codes = S.gt.size ? [...S.gt] : g.codes.filter(plant), v = el.dataset.v; if (!codes.length) return toast('This group has no plants yet.');
  if (v === 'water') { logCare(codes, 'water'); render(); toast(`${plural(codes.length, 'plant')} marked as watered today.`, true); }
  else if (v === 'feed') { logCare(codes, 'feed', 'Fed with the group'); render(); toast(`${plural(codes.length, 'plant')} marked as fed today.`, true); }
  else if (v === 'move') moveDialog(codes);
  else if (v === 'remove') { snap(); const m = gsMut().find(x => x.name === g.name); m.codes = m.codes.filter(c => !S.gt.has(c)); S.gt.clear(); save(); render(); toast(`${plural(codes.length, 'plant')} taken out of ${g.name}.`, true); }
  else if (v === 'set') settingDialog(codes);
};
X.gadd = () => { const g = curGroup(), out = all().filter(p => !g.codes.includes(p.code)).sort((a, b) => a.common_name.localeCompare(b.common_name));
  dialog('Add plants to ' + h(g.name), pickList(out, p => p.code), 'Add them', fd => {
    const codes = fd.getAll('c'); if (!codes.length) { toast('Tick at least one plant.'); return false; }
    snap(); gsMut().find(x => x.name === g.name).codes.push(...codes); save(); render(); toast(`${plural(codes.length, 'plant')} added to ${g.name}.`, true); });
  pickWire();
};
XC.gtick = el => { el.checked ? S.gt.add(el.dataset.code) : S.gt.delete(el.dataset.code); render(); };
XC.gtickall = el => { const g = curGroup(); for (const c of g.codes) if (tfound(el, c)) el.checked ? S.gt.add(c) : S.gt.delete(c); render(); };

/* ----- mushrooms ----- */
const finds = () => P.finds || META.fungi.finds;
function findsMut() { if (!P.finds) P.finds = JSON.parse(JSON.stringify(META.fungi.finds)); return P.finds; }
const findWhere = f => f.place_kind === 'In a plant pot' && f.plant_code ? 'In a plant pot: ' + f.plant_code : [f.place_kind, f.place].filter(Boolean).join(': ');
function mushRows() { const m = S.mf, q = m.name.trim().toLowerCase(); return finds().filter(f => (!q || (f.name + ' ' + f.scientific_name + ' ' + f.code).toLowerCase().includes(q)) && (!m.sure.length || m.sure.includes(f.id_status)) && (!m.where.length || m.where.includes(f.place_kind)) && (!m.sub.length || m.sub.includes(f.substrate))); }
function mushFilters() {
  const E = META.fungi.enums, m = S.mf, fs = finds();
  const fold = (key, title, list, get) => `<details data-fk="m-${key}" class="${m[key].length ? 'on' : ''}"${S.fopen.has('m-' + key) ? ' open' : ''}><summary>${title}${m[key].length ? ` <em>${m[key].length} chosen</em>` : ''}</summary><div class="opts">${list.map(v => `<label><input type="checkbox" data-xc="mf" data-key="${key}" value="${h(v)}"${m[key].includes(v) ? ' checked' : ''}>${h(v)}<span>${fs.filter(f => get(f) === v).length}</span></label>`).join('')}</div></details>`;
  return `<aside class="filters" aria-label="Filters"><div class="top"><h2>Filters</h2><button type="button" class="btn" data-x="mclear">Clear</button><button type="button" class="icon lt" data-act="filters" aria-label="Tuck the filters away${KP('filters')}" title="Tuck the filters away${KP('filters')}">${svg(IC.panel)}</button></div>
${fold('sure', 'How sure', E.id_status, f => f.id_status)}${fold('where', 'Where', E.place_kind, f => f.place_kind)}${fold('sub', 'Grew on', E.substrate, f => f.substrate)}</aside>`;
}
function mushBox() {
  const r = mushRows(), af = (S.mf.name ? 1 : 0) + ['sure', 'where', 'sub'].filter(k => S.mf[k].length).length;
  const cols = [{ k: 'name', l: 'Find', h: f => `<a class="pl" href="#" data-x="fopen" data-v="${f.code}">${f.photo ? `<img src="${f.photo}" alt="">` : '<span class="noimg" title="No photo"></span>'}<strong>${h(f.name || 'Not named yet')}</strong></a>`, s: f => (f.name || '').toLowerCase() },
    { k: 'sci', l: 'Scientific name', h: f => `<span class="sci">${h(f.scientific_name)}</span>`, s: f => f.scientific_name.toLowerCase() }, { k: 'code', l: 'Code', h: f => f.code, s: f => +f.code.slice(2) },
    { k: 'found', l: 'Found', h: f => f.found_on ? fmtDay(f.found_on) + ', ' + f.found_on.slice(0, 4) : '', s: f => f.found_on }, { k: 'where', l: 'Where', h: f => h(findWhere(f)), s: f => findWhere(f) },
    { k: 'sub', l: 'Grew on', h: f => h(f.substrate), s: f => f.substrate }, { k: 'under', l: 'Underside', h: f => h(f.underside), s: f => f.underside }, { k: 'sure', l: 'How sure', h: f => h(f.id_status), s: f => META.fungi.enums.id_status.indexOf(f.id_status) }];
  return `<div class="tools"><strong>Finds · ${r.length}</strong><span class="gap"></span>${tbtn('Show every find', 'data-x="mclear"', af)}${UI.filters ? '' : `<button type="button" class="btn" data-act="filters" aria-label="Open the filters${KP('filters')}">${svg(IC.filter, 20)}Filters${af ? ' · ' + af : ''}</button>`}</div>
${tbl('finds', cols, r, { all: finds() }, `${finds().length ? 'No find matches.' : 'No finds yet. Add one when a mushroom comes up in a pot or the yard.'}`)}
<div class="foot"><span>Fungi found near home this month, and every mushroom by name, are in the library.</span><span class="gap"></span><button type="button" class="btn" data-go="discover" data-sub="Library">Open the library</button></div>`;
}
function mushPage() {
  return pageHead('Mushrooms', 'Mushrooms found in pots and around the yard', `<button type="button" class="btn big" data-go="discover">Identify from a photo</button><button type="button" class="btn pri big" data-x="fnew">${svg(IC.plus, 20)}Add a find</button>`)
    + `<p class="status bad">${svg(IC.warn, 18)} <strong>Never eat a wild mushroom because of an app, a photo, or this record.</strong> Deadly mushrooms look like edible ones, and photo IDs are often wrong.</p><section class="box" id="mbox" aria-label="Finds">${mushBox()}</section>`;
}
const mushRedraw = () => { const b = $('#mbox'); if (b) keepFocus(() => { b.innerHTML = mushBox(); fitTables(); }); };
XI.mfname = el => { S.mf.name = el.value; el.closest('.ft').classList.toggle('on', !!el.value); mushRedraw(); };
XC.mf = el => { const k = el.dataset.key; S.mf[k] = el.checked ? [...S.mf[k], el.value] : S.mf[k].filter(x => x !== el.value); const d = el.closest('details'); d.classList.toggle('on', S.mf[k].length > 0); let em = $('summary em', d); if (!em) { em = document.createElement('em'); $('summary', d).append(' ', em); } em.textContent = S.mf[k].length ? S.mf[k].length + ' chosen' : ''; mushRedraw(); };
X.mclear = () => { S.mf = { name: '', sure: [], where: [], sub: [] }; render(); };
function findDialog(f) {
  const E = META.fungi.enums, isNew = !f; f = f || { name: '', scientific_name: '', id_status: 'Not identified yet', found_on: TODAY, place_kind: 'In the yard', plant_code: '', place: '', substrate: '', underside: '', notes: '' };
  dialog(isNew ? 'Add a find' : `${h(f.code)}: ${h(f.name || 'a find')}`, `<div class="fields" style="grid-template-columns:1fr 1fr"><label class="fl">Name<input class="inp" name="name" type="text" value="${h(f.name)}" placeholder="What you call it"></label><label class="fl">Scientific name<input class="inp" name="scientific_name" type="text" value="${h(f.scientific_name)}"></label>
<label class="fl">How sure is the name?<select class="inp" name="id_status">${opts(E.id_status, f.id_status)}</select></label><label class="fl">Found on<input class="inp" name="found_on" type="date" value="${h(f.found_on)}"></label>
<label class="fl">Where<select class="inp" name="place_kind">${opts(E.place_kind, f.place_kind)}</select></label><label class="fl">Which plant pot<select class="inp" name="plant_code">${plantOpts(f.plant_code).replace('<option', '<option value="">Not in a pot</option><option')}</select></label>
<label class="fl">Growing on<select class="inp" name="substrate">${opts(E.substrate, f.substrate, 'Not noted')}</select></label><label class="fl">Underside<select class="inp" name="underside">${opts(E.underside, f.underside, 'Not noted')}</select></label>
<label class="fl wide">Notes<input class="inp" name="notes" type="text" value="${h(f.notes)}"></label><label class="fl wide">Photo<input class="inp" name="photo" type="file" accept="image/*" style="padding:8px"></label></div>${isNew ? '' : `<div><button type="button" class="btn warn" data-x="fdelete" data-v="${f.code}">Delete this find</button></div>`}`, isNew ? 'Add the find' : 'Save', fd => {
    const vals = {}; for (const k of ['name', 'scientific_name', 'id_status', 'found_on', 'place_kind', 'plant_code', 'substrate', 'underside', 'notes']) vals[k] = (fd.get(k) || '').trim();
    if (!vals.name && !vals.scientific_name) { toast('Give it a name, even a rough one.'); return false; }
    const file = fd.get('photo');
    (async () => { const got = file && file.size ? await takeFiles([file]) : []; snap(); const L = findsMut();
      if (isNew) { const n = Math.max(0, ...L.map(x => +x.code.slice(2))) + 1; L.push(Object.assign({ code: 'F-' + String(n).padStart(3, '0'), place: '' }, vals, got[0] ? { photo: got[0].thumb, big: got[0].src } : {})); }
      else Object.assign(L.find(x => x.code === f.code), vals, got[0] ? { photo: got[0].thumb, big: got[0].src } : {});
      save(); render(); toast(isNew ? 'Find added.' : 'Find saved.', true); })();
  });
  const d = $('#dlg'); d.style.width = 'min(680px,94vw)'; d.addEventListener('close', () => { d.style.width = ''; }, { once: true });
}
X.fnew = () => findDialog(null);
X.fopen = el => findDialog(finds().find(f => f.code === el.dataset.v));
X.fdelete = el => { snap(); P.finds = findsMut().filter(f => f.code !== el.dataset.v); save(); $('#dlg').close(); render(); toast('Find deleted.', true); };

/* ----- propagation ----- */
const props = () => P.props || META.props.items;
function propsMut() { if (!P.props) P.props = JSON.parse(JSON.stringify(META.props.items)); return P.props; }
const pActive = a => a.status === 'active', pNext = a => addDays(a.seen || a.started, a.every), pDue = a => pActive(a) && diff(TODAY, pNext(a)) >= 0;
const pMethod = a => META.props.methods[a.method] || { label: a.method, marks: [], ready: '' };
function propPage() {
  const L = props(), going = L.filter(pActive), due = L.filter(pDue), fin = L.filter(a => !pActive(a));
  const r = S.pt === 'due' ? due : S.pt === 'done' ? fin : going, sel = r.find(a => a.code === S.pr) || r[0];
  const cols = [{ k: 'title', l: 'Attempt', h: a => { const p = plant(a.parent); return `<a class="pl" href="#" data-x="psel" data-v="${a.code}">${p ? thumb(p) : '<span class="noimg"></span>'}<strong>${h(a.title)}</strong></a>`; }, s: a => a.title.toLowerCase() },
    { k: 'code', l: 'Code', h: a => a.code, s: a => +a.code.slice(3) }, { k: 'way', l: 'Way', h: a => h(pMethod(a).label), s: a => pMethod(a).label }, { k: 'started', l: 'Started', h: a => fmtDay(a.started), s: a => a.started },
    { k: 'pieces', l: 'Pieces', h: a => `${a.left} of ${a.count} left`, s: a => a.left }, { k: 'next', l: pActive(sel || {}) || S.pt !== 'done' ? 'Next look' : 'Ended', h: a => pActive(a) ? (pDue(a) ? `<strong class="late">${diff(TODAY, pNext(a)) ? 'Was due ' : 'Today, '}${fmtDay(pNext(a))}</strong>` : fmtDay(pNext(a))) : h(a.ended ? fmtDay(a.ended) : ''), s: a => pActive(a) ? pNext(a) : a.ended || '' },
    { k: 'ready', l: S.pt === 'done' ? 'How it ended' : 'Ready when', h: a => pActive(a) ? h(pMethod(a).ready) : h(a.status === 'done' ? (a.child ? 'Became ' + a.child : 'Finished') : 'Did not work'), s: a => a.status }];
  return pageHead('Propagation', 'Cuttings, layers, grafts, divisions, offsets and seeds', `<button type="button" class="btn pri big" data-x="pnew">${svg(IC.plus, 20)}Add an attempt</button>`)
    + `<div class="seg row" role="group">${tileBtn('ptile', 'active', going.length, 'Going', S.pt === 'active')}${tileBtn('ptile', 'due', due.length, 'To look at today', S.pt === 'due')}${tileBtn('ptile', 'done', fin.length, 'Finished', S.pt === 'done')}</div>
<div class="two"><section class="box" style="flex:1 1 0;min-width:0" aria-label="Attempts">${tbl('props', cols, r, { all: L, row: a => sel && a.code === sel.code ? 'class="on"' : '' }, `${S.pt === 'active' ? 'Nothing going. Add an attempt from a cutting, a division or seed.' : S.pt === 'due' ? 'Nothing to look at today.' : 'Nothing finished yet.'}`)}
<div class="foot"><span>${fin.length ? `What your attempts show: ${fin.filter(a => a.status === 'done').length} of ${fin.length} finished ones worked.` : 'What your attempts show: nothing yet. Results build up as attempts finish.'}</span></div></section>
${sel ? propDetail(sel) : ''}</div>`;
}
function propDetail(a) {
  const m = pMethod(a), p = plant(a.parent), days = diff(TODAY, a.started), act = pActive(a);
  return `<section class="panel" style="width:400px;flex-shrink:0"><span class="tag" style="align-self:flex-start">${a.code}</span><h2>${h(a.title)}</h2><p class="muted">From ${p ? `<a href="#" data-open="${p.code}">${p.code}</a>` : h(a.parent)}${a.species ? ' · <span class="sci">' + h(a.species) + '</span>' : ''}</p>
<dl class="facts">${row(act ? 'Going for' : 'Ran for', days ? plural(act ? days : diff(a.ended || TODAY, a.started), 'day') : 'Started today')}${row('Pieces', `${a.count} tried, ${a.left} left, ${a.lost} lost`)}${act ? row('Look every', `${plural(a.every, 'day')}. Next: ${fmtDay(pNext(a))}`) : row('Ended', a.status === 'done' ? (a.child ? `It became <a href="#" data-open="${a.child}">${a.child}</a>` : 'Finished') : 'Did not work')}${row('Ready when', h(m.ready))}${row('Note', h(a.notes || ''))}</dl>
${act ? `<h3>Mark what you see</h3><div class="bar"><button type="button" class="btn" data-x="pmark" data-v="Looked, no change">Looked, no change</button>${m.marks.map(w => `<button type="button" class="btn" data-x="pmark" data-v="${h(w)}">${h(w)}</button>`).join('')}<button type="button" class="btn warn" data-x="plost">Lost one</button></div>
<div class="bar"><button type="button" class="btn pri" data-x="pplant">It is a plant now</button><button type="button" class="btn" data-x="gdhow" data-v="${h(a.method)}">How to: ${h(m.label.toLowerCase())}</button><label class="btn">Add a photo<input type="file" accept="image/*" data-xc="pphoto" hidden></label></div>` : ''}
${a.photos.length ? `<div class="strip">${a.photos.map(x => `<img src="${x}" alt="Photo of the attempt" style="width:84px;height:84px">`).join('')}</div>` : ''}
${a.events.length ? `<h3>What you have marked</h3><div class="tl">${a.events.slice().reverse().map(e => `<div><b>${fmtShort(e.at)}</b><span>${h(e.word)}</span></div>`).join('')}</div>` : ''}</section>`;
}
const curProp = () => { const L = props(), r = S.pt === 'due' ? L.filter(pDue) : S.pt === 'done' ? L.filter(a => !pActive(a)) : L.filter(pActive); return r.find(a => a.code === S.pr) || r[0]; };
const propEdit = fn => { const c = curProp().code; snap(); const a = propsMut().find(x => x.code === c); S.pr = c; fn(a); save(); render(); };
X.ptile = el => { S.pt = el.dataset.v; S.pr = null; render(); };
X.psel = el => { S.pr = el.dataset.v; render(); };
X.pmark = el => { propEdit(a => { a.events.push({ at: TODAY, word: el.dataset.v }); a.seen = TODAY; }); toast(`Marked: ${el.dataset.v}. Next look ${fmtDay(pNext(curProp()))}.`, true); };
X.plost = () => { let gone = false; propEdit(a => { a.left = Math.max(0, a.left - 1); a.lost++; a.events.push({ at: TODAY, word: 'Lost one' }); a.seen = TODAY; if (!a.left) { a.status = 'failed'; a.ended = TODAY; gone = true; } }); if (gone) { S.pt = 'done'; render(); } toast(gone ? 'That was the last piece, so the attempt is marked as not having worked.' : 'One piece marked as lost.', true); };
X.pplant = () => { const a0 = curProp(), par = plant(a0.parent);
  dialog('It is a plant now', `<p>This makes a new plant with its own code, with the care details copied from ${par ? h(par.common_name) : 'its parent'}.</p><label class="fl">Name of the new plant<input class="inp" name="name" type="text" value="${h((par ? par.common_name : a0.title) + ', from ' + a0.code)}" required></label>`, 'Make the plant', fd => {
    const name = (fd.get('name') || '').trim(); if (!name) return false;
    const max = Math.max(...BASE.concat(P.added).map(p => +p.code.slice(2))), code = 'P-' + String(max + 1).padStart(3, '0'), c = a0.code;
    snap(); const base = par ? JSON.parse(JSON.stringify(par)) : {};
    P.added.push(Object.assign(base, { code, common_name: name, status: 'active', photos: [], thumb: null, water: {}, events: [{ at: TODAY, title: 'Grown from ' + c, by: 'Ethan', kind: 'change' }], groups: [], requests: [], health_rating: 'Good', health_summary: null, health_steps: null, acquired_on: TODAY, created_at: TODAY, updated_at: TODAY }));
    const a = propsMut().find(x => x.code === c); a.left = Math.max(0, a.left - 1); a.events.push({ at: TODAY, word: 'Became ' + code }); a.child = code; if (!a.left) { a.status = 'done'; a.ended = TODAY; S.pt = 'done'; }
    CACHE = null; save(); S.pr = c; render(); toast(`${name} made as ${code}.`, true); }); };
XC.pphoto = async el => { const got = await takeFiles(el.files); if (!got.length) return; propEdit(a => { a.photos.push(got[0].thumb); a.events.push({ at: TODAY, word: 'Photo added' }); }); toast('Photo added.', true); };
X.pnew = () => { const M = META.props.methods;
  dialog('Add an attempt', `<label class="fl">From which plant<select class="inp" name="parent">${plantOpts('')}</select></label><label class="fl">Way<select class="inp" name="method">${opts(Object.entries(M).map(([k, v]) => [k, v.label]), 'stem')}</select></label>
<div class="fields" style="grid-template-columns:1fr 1fr"><label class="fl">How many pieces<input class="inp" name="count" type="number" min="1" value="1"></label><label class="fl">Look every (days)<input class="inp" name="every" type="number" min="1" value="${M.stem.check}"></label></div><label class="fl">Note<input class="inp" name="notes" type="text" placeholder="Optional: where it is, what it is in"></label>`, 'Add it', fd => {
    const p = plant(fd.get('parent')), m = M[fd.get('method')], count = Math.max(1, +fd.get('count') || 1);
    snap(); const L = propsMut(), n = Math.max(0, ...L.map(x => +x.code.slice(3))) + 1, code = 'PR-' + String(n).padStart(3, '0');
    L.push({ code, parent: p.code, title: `${p.common_name}: ${m.label.toLowerCase()}`, species: p.scientific_name || '', method: fd.get('method'), count, left: count, lost: 0, started: TODAY, every: Math.max(1, +fd.get('every') || m.check), seen: TODAY, status: 'active', events: [], photos: [], notes: (fd.get('notes') || '').trim() });
    save(); S.pt = 'active'; S.pr = code; render(); toast(`${code} started.`, true);
  }, (e, f) => { if (e.target.name === 'method') f.every.value = M[e.target.value].check; }); };

/* ----- photos ----- */
const loose = () => P.loose || META.loose, todoList = () => P.todo || META.todo;
function looseMut() { if (!P.loose) P.loose = JSON.parse(JSON.stringify(META.loose)); return P.loose; }
function todoMut() { if (!P.todo) P.todo = JSON.parse(JSON.stringify(META.todo)); return P.todo; }
const lsrc = x => x.src || `u/${x.u}.jpg`;
function photosPage() {
  const L = loose(), T = todoList(), left = T.filter(t => !t.done).length;
  return pageHead('Unsorted photos', 'Photos without a plant, and what is still to photograph', `<label class="btn pri big">Upload photos<input type="file" accept="image/*" multiple data-xc="lup" hidden></label>`)
    + `<section class="panel"><h2>Without a plant · ${L.length}</h2>${L.length ? `<div class="lgrid">${L.map((x, i) => `<figure><img loading="lazy" src="${h(lsrc(x))}" alt="${h(x.cap || 'Photo without a plant')}"><figcaption>${h(x.cap || 'No caption')}</figcaption><div class="bar"><button type="button" class="btn" data-x="lassign" data-v="${i}">Assign to a plant</button><button type="button" class="btn warn" data-x="lremove" data-v="${i}">Remove</button></div></figure>`).join('')}</div>` : '<p class="muted">Every photo is assigned to a plant.</p>'}</section>
<section class="panel"><h2>Still to photograph · ${left}</h2><p class="muted">Plants and places where one more picture would help name or assess them. Tick one when it is done.</p>
<div class="todo">${T.slice(0, S.tshown).map(t => `<label class="${t.done ? 'done' : ''}"><input type="checkbox" data-xc="tdone" data-id="${t.id}"${t.done ? ' checked' : ''}><span><strong>${h(t.label)}</strong>${t.note ? `<small>${h(t.note)}</small>` : ''}</span></label>`).join('') || '<p class="muted">Nothing on the list.</p>'}</div>
<div class="bar">${T.length > S.tshown ? '<button type="button" class="btn" data-x="tmore">Show more</button>' : ''}<input class="inp" id="tnew" type="text" placeholder="For example: tag on the maroon pot" aria-label="What to photograph" style="flex:1 1 260px;width:auto"><button type="button" class="btn" data-x="tadd">Add a photo to take</button></div></section>`;
}
XC.lup = async el => { const got = await takeFiles(el.files); if (!got.length) return; snap(); looseMut().push(...got.map(x => ({ src: x.src, cap: '', at: TODAY }))); save(); render(); toast(plural(got.length, 'photo') + ' uploaded.' + (saveOk ? '' : ' This browser could not keep them.'), true); };
X.lremove = el => { snap(); looseMut().splice(+el.dataset.v, 1); save(); render(); toast('Photo removed.', true); };
X.lassign = el => { const i = +el.dataset.v, x = loose()[i];
  dialog('Assign to a plant', `<img src="${h(lsrc(x))}" alt="" style="max-height:200px;object-fit:contain;border-radius:6px"><label class="fl">Which plant<select class="inp" name="code">${plantOpts('')}</select></label><label class="fl">Caption<input class="inp" name="cap" type="text" value="${h(x.cap)}"></label>`, 'Assign it', async fd => {
    const p = plant(fd.get('code')); snap(); const had = (p.photos || []).length, t = had ? null : await thumbFrom(lsrc(x));
    setF(p.code, Object.assign({ photos: (p.photos || []).concat([{ src: lsrc(x), cap: (fd.get('cap') || '').trim(), at: x.at }]) }, t ? { thumb: t } : {}), true); looseMut().splice(i, 1); save(); render(); toast(`Photo assigned to ${p.common_name}.`, true); }); };
XC.tdone = el => { snap(); const t = todoMut().find(x => String(x.id) === el.dataset.id); t.done = el.checked; save(); render(); if (el.checked) toast('Ticked as photographed.', true); };
X.tmore = () => { S.tshown += 10; render(); };
X.tadd = () => { const el = $('#tnew'), v = el.value.trim(); if (!v) { toast('Write what to photograph first.'); return el.focus(); } snap(); const L = todoMut(); L.unshift({ id: Date.now(), label: v, note: '' }); save(); render(); toast('Added to the list.', true); };

/* ----- labels ----- */
function qrSvg(text) { try { const q = qrcode(0, 'M'); q.addData(text); q.make(); return q.createSvgTag({ cellSize: 2, margin: 2, scalable: true }); } catch (e) { return '<span class="muted">QR</span>'; } }
function labelsPage() {
  const b = S.lb, addr = UI.addr || 'http://127.0.0.1:8080', gs = gsList();
  let ps = b.which === 'one' ? [plant(b.code)].filter(Boolean) : b.which === 'ticked' ? all().filter(p => S.ticked.has(p.code)) : b.which === 'group' ? members(gs.find(g => g.name === b.group) || { codes: [] }) : all();
  ps = ps.slice().sort((x, y) => +x.code.slice(2) - +y.code.slice(2));
  const places = Object.values(AREAS).flatMap(a => [{ name: a.name, sub: a.home, id: 'area/' + a.id }].concat(a.spots.map(s => ({ name: s.name, sub: a.name + ', ' + a.home, id: 'spot/' + s.id }))));
  const items = b.what === 'place' ? places : ps, n = items.length, word = b.what === 'place' ? 'label' : b.what === 'card' ? 'care card' : 'label';
  const radio = (name, v, cur, label, note) => `<label style="display:flex;gap:10px;align-items:flex-start;min-height:36px;cursor:pointer"><input type="radio" name="${name}" data-xc="lb" data-key="${name}" value="${v}"${cur === v ? ' checked' : ''} style="margin-top:2px"><span><strong>${label}</strong>${note ? `<small class="muted" style="display:block">${note}</small>` : ''}</span></label>`;
  const one = it => b.what === 'place' ? `<div class="label"><div class="qr">${qrSvg(addr + '/#/where/' + it.id)}</div><div><strong>${h(it.name)}</strong><span>${h(it.sub)}</span></div></div>`
    : b.what === 'card' ? `<div class="label card"><div><strong>${h(it.common_name)}</strong>${it.scientific_name ? `<span class="sci">${h(it.scientific_name)}</span>` : ''}<dl>${row('Light', lightHtml(it))}${row('Water', `About every ${waterInfo(it).every} days`)}${row('Winter', h(it.winter_plan || ''))}${row('Cold', it.temp_damage_below != null ? `Damaged below ${it.temp_damage_below}°F` : '')}</dl></div><div class="qr">${qrSvg(addr + '/#/plant/' + it.code)}<span>${it.code}</span></div></div>`
    : `<div class="label"><div class="qr">${qrSvg(addr + '/#/plant/' + it.code)}</div><div><strong>${h(it.common_name)}</strong><span>${it.code}</span></div></div>`;
  return pageHead('Print labels', 'Print, cut out and stick one on each pot')
    + `<div class="two"><section class="panel" style="width:380px;flex-shrink:0"><h2>What to print</h2>${radio('what', 'plant', b.what, 'Plant labels', 'One for each pot. Its code opens the plant\'s page.')}${radio('what', 'place', b.what, 'Room and spot labels', 'One for each room, area and spot.')}${radio('what', 'card', b.what, 'Care cards', `${UN().cm ? '10 × 15 cm' : '4 × 6 in'}, or a full page, for each plant.`)}
${b.what === 'place' ? '' : `<h2>Which plants</h2>${radio('which', 'all', b.which, `All ${all().length} plants`)}${b.code && plant(b.code) ? radio('which', 'one', b.which, `Only ${h(plant(b.code).common_name)}`, b.code) : ''}${radio('which', 'ticked', b.which, `Only the ticked ones · ${S.ticked.size}`, S.ticked.size ? '' : 'Tick plants in the Plants table first.')}${radio('which', 'group', b.which, 'A group')}${b.which === 'group' ? `<select class="inp" data-xc="lbgroup" aria-label="Which group">${opts(gs.map(g => g.name), b.group, 'Choose a group')}</select>` : ''}`}
<dl class="facts" style="grid-template-columns:120px 1fr">${row('The codes open', h(addr))}</dl><div class="bar"><button type="button" class="btn" data-x="lbaddr">Edit the address</button></div>
<div><button type="button" class="btn pri big" data-x="lbprint"${n ? '' : ' disabled'}>Print ${plural(n, word)}</button></div></section>
<section class="panel" style="flex:1 1 0;min-width:0"><h2>How they will print</h2><p class="muted">${n ? `Showing ${Math.min(b.shown, n)} of ${n}` : 'Nothing to print with this choice.'}</p><div class="labels">${items.slice(0, b.shown).map(one).join('')}</div>${n > b.shown ? '<div><button type="button" class="btn" data-x="lbmore">Show more</button></div>' : ''}</section></div>`;
}
XC.lb = el => { S.lb[el.dataset.key] = el.value; S.lb.shown = 6; render(); };
XC.lbgroup = el => { S.lb.group = el.value; S.lb.shown = 6; render(); };
X.lbmore = () => { S.lb.shown += 12; render(); };
X.lbprint = noPrint;
X.lbaddr = () => dialog('Edit the address', `<p>The address a phone opens when it reads a label's code: where the plant record is reached on your network.</p><label class="fl">Address<input class="inp" name="addr" type="text" value="${h(UI.addr || 'http://127.0.0.1:8080')}" required></label>`, 'Save', fd => { const v = (fd.get('addr') || '').trim().replace(/\/+$/, ''); if (!/^https?:\/\/\S+$/.test(v)) { toast('Start the address with http:// or https://'); return false; } UI.addr = v; saveUi(); render(); toast('Address changed. The codes now open it.'); });

/* ----- year in review ----- */
function reviewPage() {
  const R = META.review, t = R.totals, w = R.weather, L = R.plants, hard = p => p.trend === 'worse' || p.cold >= 3;
  const r = L.filter(p => S.rv === 'hard' ? hard(p) : S.rv === 'better' ? p.trend === 'better' : S.rv === 'new' ? p.new : S.rv === 'arch' ? p.archived : true);
  const mark = p => hard(p) ? '<span class="tag poor">Hard year</span>' : p.trend === 'better' ? '<span class="tag good">Got better</span>' : '<span class="tag" style="color:var(--ink2)">Steady</span>';
  const cols = [{ k: 'year', l: 'Year', h: mark, s: p => hard(p) ? 0 : p.trend === 'better' ? 2 : 1 }, { k: 'plant', l: 'Plant', h: p => plant(p.code) ? `<a href="#" data-open="${p.code}" style="font-weight:700">${h(p.name)}</a>` : `<strong>${h(p.name)}</strong>`, s: p => p.name.toLowerCase() }, { k: 'code', l: 'Code', h: p => p.code, s: p => +p.code.slice(2) },
    { k: 'health', l: 'Health over the year', h: p => (p.hs === p.he ? `${h(p.he)} all year` : `<strong class="${p.trend === 'worse' ? 'late' : ''}">${h(p.hs)} → ${h(p.he)}</strong>`) + (p.archived ? ' · archived' : ''), s: p => (HO[p.he] ?? 9) - (HO[p.hs] ?? 9) },
    { k: 'photos', l: 'Photos', r: 1, h: p => p.photos, s: p => p.photos }, { k: 'water', l: 'Waterings', r: 1, h: p => p.water, s: p => p.water }, { k: 'fed', l: 'Feedings', r: 1, h: p => p.fed, s: p => p.fed },
    { k: 'moves', l: 'Moves', h: p => p.moves.map(m => `${h(m.from)} → ${h(m.to)}, ${fmtShort(m.at)}`).join('<br>'), s: p => p.moves.length }, { k: 'req', l: 'Requests answered', r: 1, h: p => p.asked ? `${p.ans} of ${p.asked}` : '', s: p => p.ans }];
  return pageHead('Year in review', `How each plant's year went in ${R.year}, from everything the app logged`, `<select class="inp" aria-label="Year" style="width:auto"><option>Year: ${R.year}</option></select><button type="button" class="btn big" data-x="rprint">Print this review</button>`)
    + `<p class="status"><strong>${t.plants} plants in ${R.year}:</strong> ${t.new} new, ${t.archived} archived, ${t.better} got better, ${t.worse} got worse.</p>
<div class="seg row" role="group">${tileBtn('rtile', 'all', L.length, 'Every plant', S.rv === 'all')}${tileBtn('rtile', 'hard', L.filter(hard).length, 'Had a hard year', S.rv === 'hard')}${tileBtn('rtile', 'better', L.filter(p => p.trend === 'better').length, 'Got better', S.rv === 'better')}${tileBtn('rtile', 'new', L.filter(p => p.new).length, 'New this year', S.rv === 'new')}${tileBtn('rtile', 'arch', L.filter(p => p.archived).length, 'Archived', S.rv === 'arch')}</div>
<section class="box" aria-label="Each plant's year"><div class="tools"><strong>Each plant's year · ${r.length}</strong><span class="gap"></span></div>
<div id="rvt">${tbl('review', cols, r, { main: 'plant', all: L }, 'No plant matches.')}</div>
<div class="foot"><span>A hard year: health got worse, or 3 or more cold nights outside below its damage point. These figures are the test record's own and do not change with what you do in this test copy.</span></div></section>
<section class="panel" style="max-width:760px" aria-label="The year in numbers"><h2>The year in numbers</h2><dl class="facts">${row('Logged', `${t.photos} photos, ${plural(t.water, 'watering')}, ${plural(t.fed, 'feeding')}, ${t.moves} moves and ${t.answered} requests answered`)}${row('Weather at ' + h(R.place), `${plural(w.cold_nights, 'night')} at or below 32°F and ${plural(w.hot_days, 'day')} above 86°F, over ${w.days} days of weather history`)}</dl></section>`;
}
X.rtile = el => { S.rv = el.dataset.v; S.rshown = 25; render(); };
X.rprint = noPrint;
const SUBPAGES = { 'Groups': groupsPage, 'Propagation': propPage, 'Unsorted photos': photosPage, 'Print labels': labelsPage, 'Year in review': reviewPage };
XC.tstarter = el => { UI.starter = el.checked; saveUi(); if (S.page !== 'plants' || S.sub) go('plants'); else render(); };
X.starthide = () => { UI.starter = false; saveUi(); render(); toast('The list is hidden. It can be shown again under Test controls.'); };
