/* ---------- Places: layouts ---------- */
const VERDICT = { bright: 'A bit bright', dim: 'A bit dim', good: 'Good', too_bright: 'Too bright', too_dim: 'Too dim', unknown: 'Needs not set' };
const lays = () => P.lays || META.layouts;
function laysMut() { if (!P.lays) P.lays = JSON.parse(JSON.stringify(META.layouts)); return P.lays; }
const layoutFor = pid => lays().find(L => L.pid === pid);
const LE = 0.01, r1 = n => Math.round(n * 10) / 10, r2 = n => Math.round(n * 100) / 100, inch = n => `${LEN(r1(n))}`, isRound = it => it.shape === 'round', solid = it => it.kind === 'shelf' || it.kind === 'plant' || it.kind === 'light' || it.kind === 'other';
function lyPlan(a, b) {
  if (isRound(a) && isRound(b)) return Math.hypot(a.x + a.w / 2 - b.x - b.w / 2, a.y + a.d / 2 - b.y - b.d / 2) - (a.w + b.w) / 2;
  const dx = Math.max(a.x - (b.x + b.w), b.x - (a.x + a.w)), dy = Math.max(a.y - (b.y + b.d), b.y - (a.y + a.d));
  return dx < 0 && dy < 0 ? Math.max(dx, dy) : Math.hypot(Math.max(dx, 0), Math.max(dy, 0));
}
const lyUp = (a, b) => Math.max(a.z - (b.z + b.h), b.z - (a.z + a.h));
const lyShelves = L => L.items.filter(i => i.kind === 'shelf').sort((a, b) => a.z - b.z);
function lyUnder(L, it) { let best = null; for (const b of L.items) if (b !== it && b.kind === 'shelf' && lyPlan(it, b) < -LE && b.z + b.h <= it.z + 0.3 && (!best || b.z + b.h > best.z + best.h)) best = b; return best; }
function lyLevelName(L, it) { const u = lyUnder(L, it); return u && Math.abs(u.z + u.h - it.z) < 0.3 ? u.name.replace(/ \((bottom|top)\)/, '') : it.z < 0.3 ? 'The floor' : 'Hanging'; }
function lyPar(pts, d) {
  const p = (pts || []).filter(q => q[0] > 0 && q[1] > 0); if (!p.length) return null;
  if (p.length === 1) return p[0][1] * (p[0][0] / d) ** 1.6;
  let a, b; if (d <= p[0][0]) [a, b] = [p[0], p[1]]; else if (d >= p[p.length - 1][0]) [a, b] = [p[p.length - 2], p[p.length - 1]]; else { const i = p.findIndex(q => q[0] >= d); [a, b] = [p[i - 1], p[i]]; }
  return b[0] === a[0] ? a[1] : a[1] * (d / a[0]) ** (Math.log(b[1] / a[1]) / Math.log(b[0] / a[0]));
}
function lyLightOn(L, pl, li) {
  const top = pl.z + pl.h, hangs = !L.items.some(b => b !== li && solid(b) && b.kind !== 'light' && lyPlan(li, b) < -LE && Math.abs(b.z + b.h - li.z) < 0.3) && li.z > 0.3, src = hangs ? li.z : li.z + li.h, up = src - top;
  if (up <= LE) return null;
  const cx = pl.x + pl.w / 2, cy = pl.y + pl.d / 2, sx = Math.min(Math.max(cx, li.x), li.x + li.w), sy = Math.min(Math.max(cy, li.y), li.y + li.d), side = Math.hypot(cx - sx, cy - sy), dist = Math.hypot(up, side), out = { side, dli: 0, by: null };
  if (!(li.pts || []).length) return Object.assign(out, { nofig: true });
  const near = li.near_in || 3; out.dli = lyPar(li.pts, Math.max(dist, near)) * (up / dist) ** 2 * (li.dim_pct == null ? 100 : li.dim_pct) / 100 * (li.hours == null ? 12 : li.hours) * 0.0036;
  out.by = L.items.find(b => { if (b === li || b === pl || (b.kind !== 'shelf' && b.kind !== 'other')) return false; const lo = Math.max(b.z, top), hi = Math.min(b.z + b.h, src); if (hi - lo < LE) return false; const t = ((lo + hi) / 2 - top) / up, x = cx + (sx - cx) * t, y = cy + (sy - cy) * t; return x >= b.x - LE && x <= b.x + b.w + LE && y >= b.y - LE && y <= b.y + b.d + LE; }) || null;
  return out;
}
function lyVerdict(dli, need) { if (!need) return 'unknown'; if (dli < need.lo) return dli < need.lo * 0.8 ? 'too_dim' : 'dim'; if (dli > need.hi) return dli > need.hi * 1.3 ? 'too_bright' : 'bright'; return 'good'; }
function lyLight(L) {
  const m = new Map(), lights = L.items.filter(b => b.kind === 'light');
  for (const pl of L.items) { if (pl.kind !== 'plant' || !lights.length) continue;
    const on = lights.map(li => lyLightOn(L, pl, li)).filter(x => x && !x.nofig && !x.by && x.dli >= 0.05), sum = r1(on.reduce((t, x) => t + x.dli, 0)), reached = sum >= 1 || on.some(x => x.side < 0.05);
    m.set(pl.id, { dli: sum, need: pl.need || null, verdict: reached ? lyVerdict(sum, pl.need) : 'none' }); }
  return m;
}
/* The floor around a shelf. A shelf's layout used to be the shelf's own footprint and nothing else, so a thing on the floor either overlapped the bottom board or "stuck out".
   Now the spot's measurements can say how much open floor is in front and to either side (blank: not measured, so no limit; 0: a wall); the back is taken to be a wall. */
const lyFloor = L => { if (!(L.pid > 0)) return null; const a = spotArea(L.pid), sp = a && a.spots.find(x => x.id === L.pid); return (sp && sp.m && sp.m.floor) || {}; };
const onFloor = it => it.kind !== 'shelf' && it.z < 0.05;
function lyExt(L, mini) {                    /* how far the drawing reaches past the shelf: left, right and in front */
  const fl = lyFloor(L), e = { l: 0, r: 0, f: 0 }; if (!fl) return e;
  for (const it of L.items) if (onFloor(it)) { e.l = Math.max(e.l, -it.x); e.r = Math.max(e.r, it.x + it.w - L.w); e.f = Math.max(e.f, it.y + it.d - L.d); }
  const side = (set, used) => mini ? (used > 0 ? Math.ceil(used) + 1 : 0) : Math.max(Math.min(set != null ? set : 12, 36), used > 0 ? Math.ceil(used) + 2 : 0);
  return { l: side(fl.left, e.l), r: side(fl.right, e.r), f: side(fl.front, e.f) };
}
function lyStops(L, it) {                     /* heights at which a thing rests on a level or the floor, or (a light or furniture) hangs right under a level */
  const out = [0]; for (const b of L.items) if (b.kind === 'shelf' && b !== it && lyPlan(it, b) < -LE) { out.push(b.z + b.h); if (it.kind !== 'plant' && b.z - it.h > 0) out.push(b.z - it.h); } return out;
}
function lyGrid(L, s) {                       /* the grid he chose is the grid drawn, with a heavier line every so often; only lines under 3 pixels apart are thinned out */
  const minor = L.grid * s >= 3 ? L.grid : [1, 2, 3, 6, 12, 24, 48].find(g => g > L.grid && g * s >= 3) || 48, major = [6, 12, 24, 48, 96].find(g => g > minor && g * s >= 24) || 0; return [minor, major];
}
function lyFindings(L) {
  const out = [], items = L.items, clear = +L.clear || 0, nm = it => it.name.replace(/ \((bottom|top)\)/, '');
  const fl = lyFloor(L), lim = k => fl && fl[k] != null ? +fl[k] : Infinity;
  for (const a of items) { const s = [];
    if (fl && onFloor(a)) {                    /* on the floor: it may stand in the open floor around the shelf, as far as that has been measured */
      const side = (k, over, wall) => { if (over > lim(k) + LE) s.push([lim(k) > 0 ? `the open floor ${k === 'front' ? 'in front' : 'on the ' + k}` : wall, over - lim(k)]); };
      side('left', -a.x, 'the left side'); side('right', a.x + a.w - L.w, 'the right side'); if (a.y < -LE) s.push(['the back', -a.y]); side('front', a.y + a.d - L.d, 'the front');
      if (a.x < L.w - LE && a.x + a.w > LE && a.y < L.d - LE && a.z + a.h > L.h + LE) s.push(['the top', a.z + a.h - L.h]);
    } else { if (a.x < -LE) s.push(['the left side', -a.x]); if (a.x + a.w > L.w + LE) s.push(['the right side', a.x + a.w - L.w]); if (a.y < -LE) s.push(['the back', -a.y]); if (a.y + a.d > L.d + LE) s.push(['the front', a.y + a.d - L.d]); if (a.z < -LE) s.push(['the floor', -a.z]); if (a.z + a.h > L.h + LE) s.push(['the top', a.z + a.h - L.h]); }
    if (s.length) out.push({ hard: true, ids: [a.id], text: `${nm(a)} sticks out past ${s.map(([side, n]) => `${side} by ${inch(n)}`).join(' and ')}.` }); }
  for (let i = 0; i < items.length; i++) for (let j = i + 1; j < items.length; j++) { const a = items[i], b = items[j], p = lyPlan(a, b), v = lyUp(a, b);
    if (a.kind === 'shelf' && b.kind === 'shelf') continue;
    if (p < -LE && v < -LE) { out.push({ hard: true, ids: [a.id, b.id], text: `Overlap: ${nm(a)} and ${nm(b)} overlap by ${inch(Math.min(-p, -v))}.` }); continue; }
    const [pl, li] = a.kind === 'plant' && b.kind === 'light' ? [a, b] : b.kind === 'plant' && a.kind === 'light' ? [b, a] : [null, null];
    if (pl && p < LE && li.z >= pl.z + pl.h - LE) { const gap = li.z - pl.z - pl.h, near = li.near_in || 3; if (gap < near - LE) out.push({ ids: [pl.id, li.id], text: `Close to a light: the top of ${nm(pl)} is ${inch(gap)} under ${nm(li)}. Leaves that close can scorch.` }); continue; }
    if (clear && (a.kind === 'plant' || b.kind === 'plant') && v < -LE && p < clear - LE && !(fl && (a.kind === 'shelf' && onFloor(b) || b.kind === 'shelf' && onFloor(a)))) out.push({ ids: [a.id, b.id], text: p < 0.05 ? `Tight: ${nm(a)} and ${nm(b)} touch.` : `Tight: ${nm(a)} and ${nm(b)} are ${inch(p)} apart.` }); }
  const stuck = new Set(out.filter(f => f.hard).flatMap(f => f.ids));
  for (const a of items) { if (a.kind !== 'plant' || a.z < 0.05 || stuck.has(a.id)) continue; let at = 0, under = null; for (const b of items) if (b !== a && solid(b) && lyPlan(a, b) < -LE && b.z + b.h <= a.z + 0.05 && b.z + b.h > at) { at = b.z + b.h; under = b; }
    if (a.z - at > 0.05) out.push({ ids: [a.id], text: `Nothing under it: ${nm(a)} is ${inch(a.z - at)} above ${under ? nm(under) : 'the floor'}.` }); }
  const light = lyLight(L);
  for (const [id, x] of light) if (['dim', 'too_dim', 'bright', 'too_bright'].includes(x.verdict)) out.push({ ids: [id], text: `${VERDICT[x.verdict]}: ${nm(items.find(a => a.id === id))} gets about ${x.dli} mol/m² a day from the lights drawn here, and needs ${rangeMark(x.need.lo, x.need.hi)}.` });
  const drawn = {}; for (const a of items) if (a.kind === 'light' && a.light_id) (drawn[a.light_id] = drawn[a.light_id] || []).push(a);
  for (const list of Object.values(drawn)) if (list[0].owned != null && list.length > list[0].owned) out.push({ ids: list.map(x => x.id), text: `${list[0].name}: ${list.length} are drawn and you own ${list[0].owned}.` });
  const F = out.filter(f => f.hard).concat(out.filter(f => !f.hard)); F.light = light; return F;
}
const lyNo = (L, it) => L.items.indexOf(it) + 1;
function lyScale(L, o) { const E = lyExt(L, !!o.px), w = L.w + E.l + E.r; return o.px ? Math.min(o.px / L.h, o.px / w) : Math.min(470 / L.h, 600 / w) * (S.ly ? S.ly.zoom : 1); }
function lySvg(L, view, o = {}) {
  const s = lyScale(L, o), F = o.F || lyFindings(L), live = S.ly && !o.px, fl = lyFloor(L), E = lyExt(L, !!o.px), top = view === 'top', X0 = -E.l * s, W = L.w * s, WW = (L.w + E.l + E.r) * s, H = (top ? L.d : L.h) * s, HH = top ? (L.d + E.f) * s : H, pad = o.px ? 2 : 16, state = new Map();
  for (const f of F) for (const id of f.ids) if (state.get(id) !== 'hard') state.set(id, f.hard ? 'hard' : 'soft');
  let grid = '', grid2 = '';
  if (live) { const [minor, major] = lyGrid(L, s), on = v => major && Math.abs(v / major - Math.round(v / major)) < 1e-6, yMax = top ? L.d + E.f : L.h;
    for (let k = Math.ceil((-E.l + LE) / minor); k * minor < L.w + E.r - LE; k++) { const x = k * minor, ln = `<line x1="${x * s}" y1="0" x2="${x * s}" y2="${HH}"/>`; if (on(x)) grid2 += ln; else grid += ln; }
    for (let k = 1; k * minor < yMax - LE; k++) { const y = k * minor, py = top ? y * s : H - y * s, ln = `<line x1="${X0}" y1="${py}" x2="${X0 + WW}" y2="${py}"/>`; if (on(y)) grid2 += ln; else grid += ln; } }
  let floor = '', flab = '';                 /* the open floor: shaded, with a line where a measured side ends and none where it was not measured */
  if (fl && (E.l || E.r || E.f)) { const edge = (x1, y1, x2, y2) => `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="#3b4b54" stroke-width="1.5"/>`, lab = (x, y, t, turn) => live ? `<text x="${x}" y="${y}" text-anchor="middle" font-size="13" fill="#15222b" stroke="#f1f4f2" stroke-width="4" paint-order="stroke" data-floor="1"${turn ? ` transform="rotate(-90 ${x} ${y})"` : ''} style="pointer-events:none">${t}</text>` : '', say = k => fl[k] != null ? inch(fl[k]) : 'not measured';
    floor = `<rect x="${X0}" y="0" width="${WW}" height="${HH}" fill="#f1f4f2"/>`;
    if (fl.left != null && fl.left <= E.l) floor += edge(-fl.left * s, 0, -fl.left * s, HH); if (fl.right != null && fl.right <= E.r) floor += edge(W + fl.right * s, 0, W + fl.right * s, HH);
    if (top) { floor += edge(X0, 0, X0 + WW, 0); if (fl.front != null && fl.front <= E.f) floor += edge(X0, H + fl.front * s, X0 + WW, H + fl.front * s);
      if (E.f * s >= 20) flab += lab(X0 + WW / 2, HH - 6, 'Open floor in front: ' + say('front')); if (E.l * s >= 20 && HH >= 90) flab += lab(X0 + 15, HH / 2, 'Left: ' + say('left'), 1); if (E.r * s >= 20 && HH >= 90) flab += lab(X0 + WW - 7, HH / 2, 'Right: ' + say('right'), 1); }
    else floor += edge(X0, H, X0 + WW, H); }
  let list = L.items.slice(); const lvl = o.level;
  if (top && lvl !== undefined) list = list.filter(it => it.kind === 'light' ? true : it.kind === 'shelf' ? it.id === lvl : (lyUnder(L, it) ? lyUnder(L, it).id : 0) === (lvl || 0));
  const draw = it => { const x = it.x * s, w = it.w * s, y = top ? it.y * s : (L.h - it.z - it.h) * s, hh = (top ? it.d : it.h) * s, st = state.get(it.id), sel = S.ly && S.ly.sel === it.id && !o.px;
    const fill = it.kind === 'shelf' ? (top ? '#eef2f0' : '#9aa9a3') : it.kind === 'plant' ? '#cfe6d5' : it.kind === 'light' ? '#f3dfae' : '#dde5e1', stroke = sel ? '#1b4b72' : st === 'hard' ? '#87291e' : st === 'soft' ? '#6a4600' : '#3b4b54';
    const shape = top && isRound(it) ? `<ellipse cx="${x + w / 2}" cy="${y + hh / 2}" rx="${w / 2}" ry="${hh / 2}"` : `<rect x="${x}" y="${y}" width="${w}" height="${Math.max(hh, 1.5)}" rx="${it.kind === 'plant' ? Math.min(6, w / 4) : 1}"`;
    const light = top && it.kind === 'light', above = it.kind === 'light' ? top : !top;      /* a size sits above a plant seen from the front and below it seen from above; a light's the other way, clear of the level it hangs from */
    const size = live && UI.lysizes && it.kind !== 'shelf' ? `<text x="${x + w / 2}" y="${above ? y - 5 : y + Math.max(hh, 1.5) + 14}" text-anchor="middle" font-size="13" fill="#15222b" stroke="#fff" stroke-width="3.5" paint-order="stroke" style="pointer-events:none">${LENN(r1(it.w))} × ${LEN(r1(top ? it.d : it.h))}</text>` : '';
    return `<g data-it="${it.id}" data-view="${view}"${o.px ? '' : ` tabindex="0" role="button" aria-label="${h(it.name)}" style="cursor:${it.locked ? 'pointer' : 'move'}"`}>${shape} fill="${light ? 'none' : fill}" stroke="${stroke}" stroke-width="${sel ? 3 : st ? 2.2 : 1}"${st === 'soft' && !sel || light ? ' stroke-dasharray="5 3"' : ''}/>${!o.px && it.kind !== 'shelf' && w > 12 && hh > 12 ? `<text x="${x + w / 2}" y="${y + hh / 2 + 5}" text-anchor="middle" font-size="14" font-weight="700" fill="#15222b" style="pointer-events:none">${lyNo(L, it)}${st === 'hard' ? ' ✗' : st === 'soft' ? ' !' : ''}</text>` : ''}${size}</g>`; };
  list.sort((a, b) => (a.kind === 'shelf' ? 0 : 1) - (b.kind === 'shelf' ? 0 : 1) || (S.ly && S.ly.sel === a.id ? 1 : 0) - (S.ly && S.ly.sel === b.id ? 1 : 0));
  return `<svg class="lysvg" data-lyview="${view}" data-s="${s}" width="${WW + pad * 2}" height="${HH + pad * 2}" viewBox="${X0 - pad} ${-pad} ${WW + pad * 2} ${HH + pad * 2}" role="img" aria-label="${top ? 'From above' : 'From the front'}">${floor}<rect x="0" y="0" width="${W}" height="${H}" fill="#fff" stroke="#3b4b54" stroke-width="1.5"/>${top && o.lmap ? lyLmap(L, s, o.level).g : ''}<g stroke="#e6ebe8" stroke-width="1">${grid}</g><g stroke="#c3cdc8" stroke-width="1">${grid2}</g>${flab}${list.map(draw).join('')}</svg>`;
}
/* the list of layouts */
const layKind = L => L.pid > 0 ? 'Shelf' : AREAS[-L.pid] && AREAS[-L.pid].side === 'in' ? 'Room' : 'Area';
const placeLabel = pid => { if (pid > 0) { const a = Object.values(AREAS).find(x => x.spots.some(s => s.id === pid)); return a ? `${a.name}, ${a.spots.find(s => s.id === pid).name}` : null; } const a = AREAS[-pid]; return a ? a.name + (a.homeId !== HOMES[0].id ? ` (${a.home})` : '') : null; };
function layoutsPage() {
  if (S.ly && lays().some(L => L.id === S.ly.id)) return layoutPage(lays().find(L => L.id === S.ly.id));
  const Ls = lays().filter(L => placeLabel(L.pid)), without = Object.values(AREAS).flatMap(a => [-a.id].concat(a.spots.map(s => s.id))).filter(pid => !layoutFor(pid));
  const cnt = L => { const k = n => L.items.filter(i => i.kind === n).length, parts = [[k('shelf'), 'level'], [k('plant'), 'plant'], [k('light'), 'light']].filter(x => x[0]).map(x => plural(x[0], x[1])); return `${plural(L.items.length, 'thing')}${parts.length ? ': ' + parts.join(', ') : ''}`; };
  const look = L => { const F = lyFindings(L), hard = F.filter(f => f.hard).length, soft = F.length - hard; return hard || soft ? `${hard ? `<strong class="late">✗ ${plural(hard, 'problem')}</strong>` : ''}${hard && soft ? ' · ' : ''}${soft ? `! ${plural(soft, 'warning')}` : ''}` : '✓ Nothing'; };
  const cols = [{ k: 'name', l: 'Layout', h: L => `<a href="#" data-x="layopen" data-v="${L.pid}" style="font-weight:700">${h(placeLabel(L.pid))}</a>`, s: L => placeLabel(L.pid).toLowerCase() }, { k: 'kind', l: 'Kind', h: layKind, s: layKind }, { k: 'size', l: 'Size', h: L => `${LEN(r2(L.w))} wide, ${LEN(r2(L.d))} deep, ${LEN(r2(L.h))} high`, s: L => L.w * L.d },
    { k: 'on', l: 'On it', h: cnt, s: L => L.items.length }, { k: 'look', l: 'To look at', h: look, s: L => -lyFindings(L).length }, { k: 'changed', l: 'Changed', h: L => fmtDay(L.changed), s: L => L.changed }];
  const wcols = [{ k: 'place', l: 'Place', h: pid => h(placeLabel(pid)), s: pid => placeLabel(pid).toLowerCase() }, { k: 'kind', l: 'Kind', h: pid => layKind({ pid }), s: pid => layKind({ pid }) }, { k: 'n', l: 'Plants there', r: 1, h: pid => (pid > 0 ? inSpot(pid) : inArea(-pid)).length, s: pid => (pid > 0 ? inSpot(pid) : inArea(-pid)).length }, { k: 'go', l: '', h: pid => `<button type="button" class="btn" data-x="layopen" data-v="${pid}">Lay it out</button>`, s: () => 0 }];
  return pageHead('Layouts', 'Drawings of your shelves and rooms, with the plants and lights on them') + `
<section class="box" aria-label="Layouts">${tbl('lays', cols, Ls, {}, 'No layouts yet.')}</section>
<section class="box" aria-label="Places without a layout"><div class="tools"><strong>Without a layout yet · ${without.length}</strong><span class="gap"></span></div>${tbl('nolay', wcols, without, { sort: 'n', dir: -1 }, 'Every place has a layout.')}<div class="foot"><span>A new layout starts from the place's measurements and the plants already there.</span></div></section>`;
}
X.layopen = el => { const pid = +el.dataset.v; let L = layoutFor(pid);
  if (!L) { snap(); const st = META.layplaces.find(p => p.pid === pid), isSpot = pid > 0, sm = isSpot ? spotArea(pid).spots.find(x => x.id === pid).m : null, base = sm ? Object.assign(sheetSpace(sm), { items: sheetBoards(sm) }) : st || (isSpot ? { w: 36, d: 12, h: 24, items: [] } : { w: 144, d: 120, h: 96, items: [] }); let id = 0;
    L = { id: nextId(lays().map(x => x.id)), name: placeLabel(pid), pid, w: base.w, d: base.d, h: base.h, grid: 1, snap: true, clear: 1, changed: TODAY, items: base.items.map(i => Object.assign({}, i, { id: ++id, locked: isSpot })) };
    const here = (isSpot ? inSpot(pid) : noSpot(AREAS[-pid])).slice(0, 60), boards = L.items.filter(i => i.kind === 'shelf').sort((a, b) => a.z - b.z); let x = 1, y = 1, lv = 0;
    for (const p of here) { const w = 8, hh = p.height_in || 12; if (x + w > L.w) { x = 1; if (isSpot && boards.length > 1) lv = Math.min(lv + 1, boards.length - 1); else y += w + 2; }
      L.items.push({ id: ++id, kind: 'plant', name: p.common_name, plant: p.code, shape: 'round', x, y: Math.min(y, Math.max(0, L.d - w)), z: isSpot && boards[lv] ? boards[lv].z + boards[lv].h : 0, w, d: w, h: hh, need: p.dli_low != null ? { lo: p.dli_low, hi: p.dli_high ?? p.dli_low * 2 } : null }); x += w + 1; }
    const carried = isSpot ? carryLights(L) : 0;      /* a light stated plainly for the spot is drawn on its new layout */
    laysMut().push(L); save(); toast(`Layout started for ${L.name}${here.length ? `, with the ${plural(here.length, 'plant')} already there` : ''}${carried ? `${here.length ? ' and' : ', with'} its ${carried > 1 ? carried + ' grow lights' : 'grow light'} hung near the top: drag ${carried > 1 ? 'them' : 'it'} into place` : ''}.`, true); }
  S.ly = { id: L.id, sel: null, view: 'both', zoom: 1, level: undefined, hist: [], redo: [], things: false }; S.page = 'places'; S.sub = 'Layouts'; S.toTop = true; render(); };
/* one layout: the workspace */
const curLy = () => lays().find(L => L.id === S.ly.id);
function lyEdit(fn) { const L0 = curLy(); S.ly.hist.push(JSON.stringify(L0)); if (S.ly.hist.length > 40) S.ly.hist.shift(); S.ly.redo = []; const L = laysMut().find(x => x.id === L0.id); fn(L); L.changed = TODAY; save(); render(); }
function layoutPage(L) {
  const st = S.ly, F = lyFindings(L), hard = F.filter(f => f.hard).length, soft = F.length - hard, sel = L.items.find(i => i.id === st.sel), shelves = lyShelves(L);
  const lvl = st.level !== undefined ? st.level : sel && sel.kind !== 'light' ? (sel.kind === 'shelf' ? sel.id : (lyUnder(L, sel) || { id: 0 }).id) : (shelves.slice().reverse().find(b => L.items.some(i => i.kind === 'plant' && lyUnder(L, i) === b)) || { id: 0 }).id;
  const lvName = lvl ? shelves.find(b => b.id === lvl).name : 'The floor', vb = (v, l) => `<button type="button" class="btn" data-x="lyview" data-v="${v}" aria-pressed="${st.view === v}">${l}</button>`;
  const fl = lyFloor(L), sc = lyScale(L, {}), drawn = lyGrid(L, sc)[0], gword = g => g === 0.5 ? (UN().cm ? LEN(0.5) : '1/2 in') : LEN(g);
  const front = `<figure><figcaption>Front · ${LENN(r2(L.w))} by ${LEN(r2(L.h))}${UI.lysizes ? '<span class="muted" style="font-weight:400">· sizes are across by tall</span>' : ''}</figcaption>${lySvg(L, 'front', { F })}</figure>`, top = `<figure><figcaption>Top · <select class="inp" data-xc="lylevel" aria-label="Which level to show from above" style="width:auto;height:36px">${opts([[0, 'The floor']].concat(shelves.map(b => [b.id, b.name])), lvl)}</select> · ${LENN(r1(L.w))} by ${LEN(r1(L.d))}${UI.lysizes ? '<span class="muted" style="font-weight:400">· sizes are across by deep</span>' : ''}</figcaption>${lySvg(L, 'top', { F, level: lvl, lmap: st.lmap })}<span class="muted">Dashed outlines are lights above.${fl ? ' Shaded is the open floor around the shelf; a side with no line has not been measured.' : ''}</span>${st.lmap ? lyLmapKey(L, lvl, sc) : ''}</figure>`;
  return `<div class="crumb">${openBtn()}${backLink('Layouts', 'lyback')}<h1 style="font-size:30px">${h(L.name.split(', ').pop())}</h1><span>${hard ? `<strong class="late">✗ ${hard}</strong>` : ''}${hard && soft ? ' · ' : ''}${soft ? `! ${soft}` : ''}${!hard && !soft ? '✓ Nothing to look at' : ''}</span><span class="gap"></span><button type="button" class="btn" data-x="lyundo"${st.hist.length ? '' : ' disabled'}>Undo</button><button type="button" class="btn" data-x="lyredo"${st.redo.length ? '' : ' disabled'}>Redo</button></div>
<div class="tools" style="border:1.5px solid var(--line);border-radius:8px;background:var(--sheet)"><button type="button" class="btn" data-x="lythings" aria-pressed="${st.things}">Things · ${L.items.length}</button><span class="seg">${vb('front', 'Front')}${vb('top', 'Top')}${vb('both', 'Both')}${vb('3d', '3D')}</span><label style="display:flex;align-items:center;gap:6px;font-size:16px"><input type="checkbox" data-xc="lylmap"${st.lmap ? ' checked' : ''}${st.view === '3d' ? ' disabled' : ''}>Light map</label>
<label style="display:flex;align-items:center;gap:6px;font-size:16px">Grid<select class="inp" data-xc="lygrid" style="width:auto">${opts(META.grids.map(g => [g, g === 0.5 ? (UN().cm ? LEN(0.5) : '1/2 in') : LEN(g)]), L.grid)}</select></label><label style="display:flex;align-items:center;gap:6px;font-size:16px"><input type="checkbox" data-xc="lysnap"${L.snap ? ' checked' : ''}>Snap</label><label style="display:flex;align-items:center;gap:6px;font-size:16px"><input type="checkbox" data-xc="lysizes"${UI.lysizes ? ' checked' : ''}>Sizes</label>${drawn !== L.grid ? `<span class="note">Lines are drawn every ${gword(drawn)} at this size; press Larger to see ${gword(L.grid)}. Things still move by ${gword(L.grid)}.</span>` : ''}
<button type="button" class="btn" data-x="lyzoom" data-v="0.8">Smaller</button><button type="button" class="btn" data-x="lyzoom" data-v="1.25">Larger</button><span class="gap"></span><button type="button" class="btn" data-x="lyaddplant">Add a plant</button><button type="button" class="btn" data-x="lyaddlight">Add a light</button></div>
<div class="lywork">${st.things ? `<section class="panel" style="width:250px;flex-shrink:0;gap:2px"><h2>Things</h2>${L.items.map(i => `<button type="button" class="tn" data-x="lysel" data-v="${i.id}"${st.sel === i.id ? ' aria-current="true"' : ''}><span>${lyNo(L, i)} · ${h(i.name)}</span></button>`).join('')}</section>` : ''}
<div class="lydraw" id="lydraw">${st.view === '3d' ? ly3d(L) : (st.view !== 'top' ? front : '') + (st.view !== 'front' ? top : '')}</div>
<div style="width:380px;flex-shrink:0;display:flex;flex-direction:column;gap:14px"><section class="panel"><h2>To look at · ${F.length}</h2>${F.length ? `<div class="lyf">${F.map(f => `<button type="button" data-x="lysel" data-v="${f.ids[0]}" class="${f.hard ? 'hard' : ''}"><b>${f.hard ? '✗' : '!'}</b><span>${h(f.text)}</span></button>`).join('')}</div>` : '<p class="muted">Nothing overlaps, sticks out or sits in the wrong light.</p>'}</section>${sel ? lyInspect(L, sel, F) : lySpace(L)}</div></div>`;
}
function lyInspect(L, it, F) {
  const p = it.plant ? plant(it.plant) : null, num = (k, label, v, dis) => `<label class="fl">${label}<input class="inp" type="number" step="${L.grid}" data-xc="lynum" data-key="${k}" value="${r2(v)}"${dis ? ' disabled' : ''}></label>`, shelves = lyShelves(L), under = lyUnder(L, it), lt = F.light.get(it.id);
  const mine = F.filter(f => f.ids.includes(it.id));
  return `<section class="panel"><div style="display:flex;gap:12px;align-items:center">${p ? thumb(p).replace('<img', '<img style="width:56px;height:56px;border-radius:6px;object-fit:cover"') : ''}<div><span class="muted">${lyNo(L, it)} · ${it.kind === 'plant' ? 'Plant' + (it.plant ? ' · ' + it.plant : '') : it.kind === 'light' ? 'Grow light' : 'Shelf or furniture'}</span><h2>${h(it.name)}</h2></div></div>
${it.locked ? `<dl class="facts">${row('From the floor', LEN(r2(it.z)))}${row('Size', `${LEN(r2(it.w))} wide, ${LEN(r2(it.d))} deep, ${LEN(r2(it.h))} thick`)}</dl><p class="muted">Its boards come from the spot's measurements, so they stay where they are.</p>` : `<div class="fields" style="grid-template-columns:1fr 1fr">${it.kind === 'light' ? `<label class="fl">Fixed under<select class="inp" data-xc="lyhang">${opts(shelves.filter(b => b.z - it.h > 0).map(b => [b.id, b.name.replace(/ \((bottom|top)\)/, '')]), (shelves.find(b => Math.abs(b.z - it.z - it.h) < 0.05) || {}).id, shelves.some(b => Math.abs(b.z - it.z - it.h) < 0.05) ? null : 'Not fixed to a level')}</select></label>` + num('z', 'Up from the floor (in)', it.z) : `<label class="fl">On<select class="inp" data-xc="lyon">${opts([[0, 'The floor']].concat(shelves.map(b => [b.id, b.name])), under && Math.abs(under.z + under.h - it.z) < 0.3 ? under.id : it.z < 0.3 ? 0 : '', under && Math.abs(under.z + under.h - it.z) < 0.3 || it.z < 0.3 ? null : 'In the air')}</select></label>`}${num('x', 'From the left (in)', it.x)}${num('y', 'From the back (in)', it.y)}${num('w', 'Across (in)', it.w)}${isRound(it) ? '' : num('d', 'Deep (in)', it.d)}${num('h', it.kind === 'plant' ? 'Tall, with its pot (in)' : 'Tall (in)', it.h)}${it.kind === 'light' ? num('hours', 'Hours a day', it.hours ?? 12) + num('dim_pct', 'Brightness (%)', it.dim_pct ?? 100) : ''}</div>`}
${p && p.height_in == null ? `<p class="muted">Its size is a guess: its page has none.</p><div><button type="button" class="btn" data-x="lysaveh">Save this height on its page</button></div>` : ''}
${mine.map(f => `<p class="${f.hard ? 'late' : ''}">${f.hard ? '✗' : '!'} ${h(f.text)}</p>`).join('')}${lt && lt.verdict === 'none' ? '<p class="muted">– No light drawn here reaches it.</p>' : lt && lt.verdict === 'good' ? `<p>✓ Good light: about ${lt.dli} mol/m² a day from the lights drawn here.</p>` : ''}
<div class="bar">${p ? `<button type="button" class="btn" data-open="${p.code}">Open its page</button>` : ''}${it.locked ? '' : '<button type="button" class="btn warn" data-x="lyremove">Take it off</button>'}</div></section>`;
}
function lySpace(L) {
  const fl0 = lyFloor(L);
  const num = (k, label) => `<label class="fl">${label}<input class="inp" type="number" min="1" step="${L.grid}" data-xc="lysize" data-key="${k}" value="${r2(L[k])}"></label>`;
  return `<section class="panel"><h2>The space</h2>${L.pid > 0 ? `<dl class="facts">${row('Width', LEN(r2(L.w)))}${row('Depth', LEN(r2(L.d)))}${row('Height', LEN(r2(L.h)))}${row('Open floor', h(floorWords(fl0)))}</dl><p class="muted">A shelf's size, its levels and the open floor around it come from its measurements. A thing on the floor may stand anywhere in the open floor, and is a problem only where it overlaps the shelf or passes a measured side.</p><div><button type="button" class="btn" data-x="spotsheet" data-v="${L.pid}">Edit the measurements</button></div>` : `<div class="fields" style="grid-template-columns:1fr 1fr 1fr">${num('w', 'Width (in)')}${num('d', 'Depth (in)')}${num('h', 'Height (in)')}</div><p class="muted">A room starts as a guess of 12 by 10 ft. Type its real size.</p>`}<p class="muted">Choose a thing on the drawing to move it or change its size. Drag it, or use the arrow keys.</p></section>`;
}
XC.lysize = el => { const k = el.dataset.key, v = +el.value; setTimeout(() => { if (!S.ly) return; if (!(v > 0)) return render(); lyEdit(L => { L[k] = v; }); }, 0); };
X.lyback = () => { S.ly = null; S.toTop = true; render(); };
X.lyview = el => { S.ly.view = el.dataset.v; render(); };
X.lythings = () => { S.ly.things = !S.ly.things; render(); };
X.lyzoom = el => { S.ly.zoom = Math.min(3, Math.max(0.4, S.ly.zoom * +el.dataset.v)); render(); };
X.lysel = el => { S.ly.sel = +el.dataset.v; S.ly.level = undefined; render(); };
X.lyundo = () => { const s = S.ly.hist.pop(); if (!s) return; S.ly.redo.push(JSON.stringify(curLy())); const Ls = laysMut(); Ls[Ls.findIndex(x => x.id === S.ly.id)] = JSON.parse(s); save(); render(); };
X.lyredo = () => { const s = S.ly.redo.pop(); if (!s) return; S.ly.hist.push(JSON.stringify(curLy())); const Ls = laysMut(); Ls[Ls.findIndex(x => x.id === S.ly.id)] = JSON.parse(s); save(); render(); };
X.lyremove = () => { const id = S.ly.sel; lyEdit(L => { L.items = L.items.filter(i => i.id !== id); }); S.ly.sel = null; render(); toast('Taken off the layout. Undo, at the top, brings it back.'); };
X.lysaveh = () => { const it = curLy().items.find(i => i.id === S.ly.sel); setF(it.plant, { height_in: it.h, updated_at: TODAY }); render(); toast(`Height of ${inch(it.h)} saved on its page.`, true); };
XC.lylevel = el => { S.ly.level = +el.value; render(); };
XC.lygrid = el => lyEdit(L => { L.grid = +el.value; });
XC.lysnap = el => lyEdit(L => { L.snap = el.checked; });
XC.lysizes = el => { UI.lysizes = el.checked; saveUi(); render(); };
XC.lyhang = el => { const id = S.ly.sel; if (el.value === '') return; lyEdit(L => { const it = L.items.find(i => i.id === id), b = L.items.find(i => i.id === +el.value); it.z = Math.max(0, b.z - it.h); }); };
XC.lynum = el => { const k = el.dataset.key, v = +el.value, id = S.ly.sel; setTimeout(() => { if (!S.ly || S.ly.sel !== id) return; if (!isFinite(v) || el.value === '' || (['w', 'd', 'h'].includes(k) && v <= 0)) return render(); lyEdit(L => { const it = L.items.find(i => i.id === id); it[k] = v; if (k === 'w' && isRound(it)) it.d = v; }); }, 0); };
XC.lyon = el => { const id = S.ly.sel; if (el.value === '') return; let moved = false;
  lyEdit(L => { const it = L.items.find(i => i.id === id), b = L.items.find(i => i.id === +el.value); it.z = b ? b.z + b.h : 0;
    if (!b && lyFloor(L) && L.items.some(x => x.kind === 'shelf' && x.z < it.h && lyPlan(it, x) < -LE)) { it.y = L.d; moved = true; } });      /* the floor under a shelf is taken by the shelf: stand it in front */
  S.ly.level = undefined; render(); if (moved) toast('It now stands on the floor in front of the shelf. Drag it to either side if that is where it is.'); };
X.lyaddplant = () => { const L = curLy(), onIt = new Set(L.items.map(i => i.plant).filter(Boolean)), here = new Set((L.pid > 0 ? inSpot(L.pid) : inArea(-L.pid)).map(p => p.code));
  const list = all().filter(p => !onIt.has(p.code)).sort((a, b) => (here.has(b.code) - here.has(a.code)) || a.common_name.localeCompare(b.common_name));
  dialog('Add a plant to the layout', `<label class="fl">Which plant<select class="inp" name="code">${opts(list.map(p => [p.code, `${here.has(p.code) ? 'Here: ' : ''}${p.common_name} (${p.code})`]))}</select></label><p class="muted">Plants already at this place are listed first. It lands on the lowest level; drag it to where it stands.</p>`, 'Add it', fd => { const p = plant(fd.get('code')); let nid;
    lyEdit(Lm => { const b = lyShelves(Lm)[0]; nid = nextId(Lm.items.map(i => i.id)); Lm.items.push({ id: nid, kind: 'plant', name: p.common_name, plant: p.code, shape: 'round', x: 0, y: Math.max(0, (Lm.d - 8) / 2), z: b ? b.z + b.h : 0, w: 8, d: 8, h: p.height_in || 12, need: p.dli_low != null ? { lo: p.dli_low, hi: p.dli_high ?? p.dli_low * 2 } : null }); }); S.ly.sel = nid; S.ly.level = undefined; render(); }); };
X.lyaddlight = () => dialog('Add a grow light', `<label class="fl">Which light<select class="inp" name="id">${opts(META.lamps.map(l => [l.id, l.name + (l.owned ? ` (you own ${l.owned})` : '')]))}</select></label><label class="fl">Hours a day<input class="inp" name="hours" type="number" min="0" max="24" value="12"></label><p class="muted">It hangs near the top; drag it or type its height.</p>`, 'Add it', fd => { const l = META.lamps.find(x => x.id === +fd.get('id')); let nid;
  lyEdit(L => { nid = nextId(L.items.map(i => i.id)); L.items.push({ id: nid, kind: 'light', name: l.name, shape: 'box', light_id: l.id, owned: l.owned, x: Math.max(0, (L.w - l.w) / 2), y: Math.max(0, (L.d - l.d) / 2), z: Math.max(0, L.h - l.h - 1), w: l.w, d: l.d, h: l.h, hours: +fd.get('hours') || 12, dim_pct: 100, near_in: l.near_in, far_in: l.far_in, pts: l.pts }); }); S.ly.sel = nid; render(); });
/* dragging and arrow keys */
let lyDrag = null;
document.addEventListener('pointerdown', e => { const g = e.target.closest && e.target.closest('g[data-it]'); if (!g || !S.ly || !g.closest('#lydraw')) return; const L = curLy(), it = L.items.find(i => i.id === +g.dataset.it); if (!it) return;
  const ae = document.activeElement; if (ae && /INPUT|SELECT/.test(ae.tagName) && ae.closest('.lywork')) ae.blur();
  if (S.ly.sel !== it.id) { S.ly.sel = it.id; if (g.dataset.view === 'front') S.ly.level = undefined; }
  if (!it.locked) { lyDrag = { id: it.id, view: g.dataset.view, x0: e.clientX, y0: e.clientY, s: +g.closest('svg').dataset.s, was: { x: it.x, y: it.y, z: it.z }, moved: false, before: JSON.stringify(L) }; e.preventDefault(); }
  render(); });
document.addEventListener('pointermove', e => { if (!lyDrag) return; const dx = (e.clientX - lyDrag.x0) / lyDrag.s, dy = (e.clientY - lyDrag.y0) / lyDrag.s; if (!lyDrag.moved && Math.hypot(e.clientX - lyDrag.x0, e.clientY - lyDrag.y0) < 4) return;
  const L = laysMut().find(x => x.id === S.ly.id), it = L.items.find(i => i.id === lyDrag.id), g = L.snap ? L.grid : 0.1, sn = v => Math.round(v / g) * g; lyDrag.moved = true;
  it.x = sn(lyDrag.was.x + dx); if (lyDrag.view === 'top') it.y = sn(lyDrag.was.y + dy);
  else { const raw = Math.max(0, lyDrag.was.z - dy), pull = L.snap ? Math.max(2, Math.min(4, 0.35 * L.grid * lyDrag.s)) / lyDrag.s : 0, stop = lyStops(L, it).filter(z => Math.abs(z - raw) <= pull).sort((a, b) => Math.abs(a - raw) - Math.abs(b - raw))[0];
    it.z = stop != null ? stop : Math.max(0, sn(raw)); }      /* with Snap on, the top of a level, the floor and the underside of a level each pull a thing in when it comes close, grid or no grid */
  const d = $('#lydraw'); if (d) { const F = lyFindings(L); for (const sv of $$('svg.lysvg', d)) { const v = sv.dataset.lyview, sel = sv.parentNode.querySelector('select'); sv.outerHTML = lySvg(L, v, { F, level: v === 'top' ? (sel ? +sel.value : 0) : undefined }); } } });
document.addEventListener('pointerup', () => { if (!lyDrag) return; const dr = lyDrag; lyDrag = null; if (!dr.moved) return; const L = laysMut().find(x => x.id === S.ly.id), it = L.items.find(i => i.id === dr.id);
  if (dr.view === 'front' && it.kind !== 'light') { const tops = [0].concat(L.items.filter(b => b.kind === 'shelf' && b !== it && lyPlan(it, b) < -LE).map(b => b.z + b.h)), near = tops.reduce((a, b) => Math.abs(b - it.z) < Math.abs(a - it.z) ? b : a, 0); if (Math.abs(near - it.z) <= 3) it.z = near; }
  S.ly.hist.push(dr.before); S.ly.redo = []; L.changed = TODAY; save(); render(); });
document.addEventListener('keydown', e => { if (!S.ly || S.ly.sel == null || S.sub !== 'Layouts' || /INPUT|TEXTAREA|SELECT/.test(e.target.tagName) || $('#dlg').open || !e.key.startsWith('Arrow')) return; const it0 = curLy().items.find(i => i.id === S.ly.sel); if (!it0 || it0.locked) return; e.preventDefault();
  const dir = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, 1], ArrowDown: [0, -1] }[e.key], id = it0.id;
  lyEdit(L => { const it = L.items.find(i => i.id === id); it.x += dir[0] * L.grid; if (S.ly.view === 'top') it.y -= dir[1] * L.grid;
    else if (dir[1]) { const g = L.grid, up = dir[1] > 0, z0 = it.z, z1 = Math.max(0, !L.snap ? z0 + dir[1] * g : up ? (Math.floor(z0 / g + 1e-6) + 1) * g : (Math.ceil(z0 / g - 1e-6) - 1) * g);
      const stop = L.snap ? lyStops(L, it).filter(z => up ? z > z0 + LE && z <= z1 + LE : z < z0 - LE && z >= z1 - LE).sort((a, b) => up ? a - b : b - a)[0] : null; it.z = stop != null ? stop : z1; } }); });
document.addEventListener('keydown', e => { const g = e.target.closest && e.target.closest('#lydraw g[data-it]'); if (g && S.ly && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); S.ly.sel = +g.dataset.it; S.ly.level = undefined; render(); } });
const PLACEPAGES = { 'Rooms and spots': placesPage, 'Layouts': layoutsPage, 'Homes': homesPage };
