/* ---------- Places: rooms and spots, homes ---------- */
const wh = () => P.wh || META.places;
function whMut() { if (!P.wh) P.wh = JSON.parse(JSON.stringify(META.places)); return P.wh; }
function loadWhere() {
  HOMES.length = 0; for (const k in AREAS) delete AREAS[k];
  for (const hm of wh().homes.slice().sort((a, b) => (b.main ? 1 : 0) - (a.main ? 1 : 0))) { HOMES.push({ id: hm.id, name: hm.name });
    for (const ar of hm.areas) AREAS[ar.id] = { id: ar.id, name: ar.name, site: ar.site, side: ar.side, sheltered: ar.sheltered, home: hm.name, homeId: hm.id, spots: ar.spots.map(s => ({ id: s.id, name: s.name, sheet: s.sheet || '', m: s.m || parseSheet(s.sheet) })) }; }
}
S.pl = null; S.pt2 = new Set(); UI.tree = UI.tree !== false;
const inArea = id => all().filter(p => p.area_id === id), inSpot = id => all().filter(p => p.spot_id === id), inHome = id => all().filter(p => (areaOf(p) ? areaOf(p).homeId : HOMES[0].id) === id);
const noSpot = a => inArea(a.id).filter(p => !a.spots.some(s => s.id === p.spot_id));
const sideWord = a => a.side === 'in' ? 'Inside' : 'Outside';
const sheetShort = s => (s || '').replace(/\s*Nothing above the top\.?/, '').replace(/\.\s+/g, ' · ').replace(/\.$/, '').replace(/(\d+(?:\.\d+)?) in\b/g, (m, n) => LEN(n));      /* the page's own measurement words follow Display's units */
const nextId = list => Math.max(0, ...list) + 1;
const areaIds = () => wh().homes.flatMap(h => h.areas.map(a => a.id)), spotIds = () => wh().homes.flatMap(h => h.areas.flatMap(a => a.spots.map(s => s.id)));
function placeSel() {
  const s = S.pl;
  if (s && s.kind === 'home' && HOMES.some(h => h.id === s.id)) return s;
  if (s && s.kind === 'area' && AREAS[s.id]) return s;
  if (s && s.kind === 'spot' && Object.values(AREAS).some(a => a.spots.some(x => x.id === s.id))) return s;
  const withPlants = Object.values(AREAS).flatMap(a => a.spots.map(x => [x, inSpot(x.id).length])).find(x => x[1]);
  return S.pl = withPlants ? { kind: 'spot', id: withPlants[0].id } : { kind: 'home', id: HOMES[0].id };
}
const spotArea = id => Object.values(AREAS).find(a => a.spots.some(s => s.id === id));
function treeHtml() {
  const sel = placeSel(), selArea = sel.kind === 'area' ? sel.id : sel.kind === 'spot' ? spotArea(sel.id).id : null, selHome = sel.kind === 'home' ? sel.id : AREAS[selArea].homeId;
  const node = (kind, id, label, n, lvl, on, bold) => `<button type="button" class="tn" data-x="psel2" data-kind="${kind}" data-id="${id}" style="padding-left:${8 + lvl * 16}px"${on ? ' aria-current="true"' : ''}><span${bold ? ' style="font-weight:700"' : ''}>${h(label)}</span><em>${n}</em></button>`;
  let out = '';
  for (const hm of HOMES) {
    out += node('home', hm.id, hm.name, inHome(hm.id).length, 0, sel.kind === 'home' && sel.id === hm.id, true);
    if (hm.id !== selHome) continue;
    const areas = Object.values(AREAS).filter(a => a.homeId === hm.id);
    for (const side of ['out', 'in']) { const L = areas.filter(a => a.side === side); if (!L.length) continue; out += `<div class="tlabel">${side === 'in' ? 'Inside' : 'Outside'}</div>`;
      for (const a of L) { out += node('area', a.id, a.name, inArea(a.id).length, 1, sel.kind === 'area' && sel.id === a.id);
        if (a.id === selArea && a.spots.length) { for (const s of a.spots) out += node('spot', s.id, s.name, inSpot(s.id).length, 2, sel.kind === 'spot' && sel.id === s.id); out += `<div class="tn plain" style="padding-left:40px"><span>No spot yet</span><em>${noSpot(a).length}</em></div>`; } } }
  }
  return `<aside class="filters" aria-label="Places"><div class="top"><h2>Places</h2><button type="button" class="icon lt" data-x="tree" aria-label="Tuck the list of places away${KP('filters')}" title="Tuck the list of places away${KP('filters')}">${svg(IC.panel)}</button></div>
<div class="tree">${out}</div></aside>`;
}
const treeBtn = () => UI.tree ? '' : `<button type="button" class="btn" data-x="tree" aria-label="Open the list of places${KP('filters')}">${svg(IC.places, 20)}Places</button>`;
const crumbs = parts => `<div class="crumb">${openBtn()}${treeBtn()}<span class="muted">${parts.join(' › ')}</span></div>`;
function placesPage() { const s = placeSel(); return s.kind === 'spot' ? spotView(spotArea(s.id), spotArea(s.id).spots.find(x => x.id === s.id)) : s.kind === 'area' ? areaView(AREAS[s.id]) : homeView(HOMES.find(x => x.id === s.id)); }
const moreMenu = (key, items) => `<span class="popwrap"><button type="button" class="btn big" data-pop="${key}" aria-expanded="${S.pop === key}">More</button>${S.pop === key ? `<div class="pop">${items.map(([x, l]) => `<button type="button" class="mi${/^(Delete|Remove|Archive)/.test(l) ? ' warn' : ''}" data-x="${x}">${l}</button>`).join('')}</div>` : ''}</span>`;      /* anything that deletes looks the same wherever it is */
function spotView(a, s) {
  const ps = inSpot(s.id), L = layoutFor(s.id), F = L ? lyFindings(L) : null, lit = spotLit(s.id);
  const itOf = p => L ? L.items.find(i => i.plant === p.code) : null;
  const lightWord = p => { const it = itOf(p), d = lit.per.get(p.code);      /* from the layout where the plant is drawn on it; from the spot's plainly stated light otherwise */
    if (it && F && !lit.pl) { const x = F.light.get(it.id); return !x || x.verdict === 'none' ? '– No light reaches it' : x.verdict === 'good' ? '✓ Good' : x.verdict === 'unknown' ? 'Needs not set' : `<strong class="late">${/dim/.test(x.verdict) ? '▼' : '▲'} ${VERDICT[x.verdict]}</strong>`; }
    if (d == null) return `<span class="muted">${L && !it ? 'Not on the layout' : 'No grow light here'}</span>`; const v = verdictOf(d, ...needOf(p)); return v[0] === 'good' ? '✓ Good' : v[0] === '' ? 'Needs not set' : `<strong class="late">${/dim/i.test(v[1]) ? '▼' : '▲'} ${v[1]}</strong>`; };
  const cols = [{ k: 'plant', l: 'Plant', h: plink, s: p => p.common_name.toLowerCase() }, { k: 'level', l: 'Level', h: p => { const it = itOf(p); return it ? h(lyLevelName(L, it)) : ''; }, s: p => { const it = itOf(p); return it ? -it.z : 1; } },
    { k: 'health', off: 1, l: 'Health', h: COLS.health[1], s: COLS.health[2] }, { k: 'water', l: 'Water', h: COLS.water[1], s: COLS.water[2] }, { k: 'light', l: 'Light here', h: lightWord, s: p => lit.per.get(p.code) ?? -1 }];
  const hard = F ? F.filter(f => f.hard).length : 0, soft = F ? F.length - hard : 0;
  const tk = cTicked(ps).length;
  return crumbs([h(a.home), sideWord(a), `<a href="#" data-x="psel2" data-kind="area" data-id="${a.id}">${h(a.name)}</a>`])
    + `<header class="head"><div class="t"><h1>${h(s.name)}</h1><span>A spot in ${h(a.name)}${s.sheet ? ' · ' + h(sheetShort(s.sheet)) : ''}</span></div>${moreMenu('spotmore', [['spotrename', 'Edit its name'], ['spotdelete', 'Delete this spot']])}</header>
<div class="two"><section class="box" style="flex:1 1 0;min-width:0" aria-label="Plants here"><div class="tools"><strong>Plants here · ${ps.length}</strong><button type="button" class="btn" data-x="spotadd">Add plants here</button>${tacts(tk, tbtn('Watered', 'data-x="spotwater"', tk))}<span class="gap"></span>${tbtn('Open in Plants', 'data-x="spotplants"', ps.length)}</div>
${tbl('spot', cols, ps, { tick: ctick, tickAll: ctickAll(ps), row: p => S.ct.has(p.code) ? 'class="on"' : '' }, 'No plants on this spot yet.')}</section>
<div style="width:340px;flex-shrink:0;display:flex;flex-direction:column;gap:14px">${sheetPanel(s)}${spotLightPanel(s)}
<section class="panel"><h2>Its layout</h2>${L ? `<a href="#" data-x="layopen" data-v="${s.id}" aria-label="Open the layout" style="align-self:center">${lySvg(L, 'front', { F, px: 220 })}</a><p>${hard || soft ? `${hard ? `<strong class="late">✗ ${plural(hard, 'problem')}</strong>` : ''}${hard && soft ? ' · ' : ''}${soft ? `! ${plural(soft, 'warning')}` : ''}` : '✓ Nothing to look at'}</p>` : '<p class="muted">No layout yet. A layout starts from its measurements and the plants already here.</p>'}<div><button type="button" class="btn" data-x="layopen" data-v="${s.id}">${L ? 'Open the layout' : 'Lay it out'}</button></div></section></div></div>`;
}
function areaView(a) {
  const ps = inArea(a.id), loose = noSpot(a), L = layoutFor(-a.id); for (const c of [...S.pt2]) if (!loose.some(p => p.code === c)) S.pt2.delete(c);
  const cols = [{ k: 'plant', l: 'Plant', h: plink, s: p => p.common_name.toLowerCase() }, { k: 'code', l: 'Code', h: COLS.code[1], s: COLS.code[2] }, { k: 'health', l: 'Health', h: COLS.health[1], s: COLS.health[2] }, { k: 'water', l: 'Water', h: COLS.water[1], s: COLS.water[2] }, { k: 'tonight', l: 'Tonight', h: COLS.tonight[1], s: COLS.tonight[2] }];
  const card = (s, i) => { const SL = layoutFor(s.id), F = SL ? lyFindings(SL) : null, hard = F ? F.filter(f => f.hard).length : 0;
    return `<div class="scard"><div style="display:flex;align-items:baseline;gap:8px"><a href="#" data-x="psel2" data-kind="spot" data-id="${s.id}" style="font-weight:700;flex-grow:1">${h(s.name)}</a><b>${inSpot(s.id).length}</b></div><span class="muted">${h(sheetShort(s.sheet)) || 'No measurements yet'}</span>${spotHasLight(s.id) ? '<span><span class="tag">Grow light</span></span>' : ''}<span>${SL ? (hard ? `<strong class="late">✗ ${plural(hard, 'problem')} on its layout</strong>` : F.length ? `! ${plural(F.length, 'warning')} on its layout` : '✓ Its layout is fine') : '<span class="muted">No layout yet</span>'}</span>
<div class="bar"><button type="button" class="btn" data-x="spotmove" data-id="${s.id}" data-v="-1"${i ? '' : ' disabled'} aria-label="Move ${h(s.name)} up">Move up</button><button type="button" class="btn" data-x="spotmove" data-id="${s.id}" data-v="1"${i < a.spots.length - 1 ? '' : ' disabled'} aria-label="Move ${h(s.name)} down">Move down</button></div></div>`; };
  return crumbs([h(a.home), sideWord(a)])
    + `<header class="head"><div class="t"><h1>${h(a.name)}</h1><span>${a.side === 'in' ? 'A room inside' : a.sheltered ? 'An area outside, sheltered' : 'An area outside'} at ${h(a.home)}</span></div><button type="button" class="btn big" data-x="layopen" data-v="${-a.id}">${L ? 'Open its layout' : a.side === 'in' ? 'Lay the room out' : 'Lay it out'}</button><button type="button" class="btn big" data-x="addspot">Add a spot</button>${moreMenu('areamore', [['arearename', 'Edit its name'], ['areadelete', 'Delete this room']])}</header>
${a.spots.length ? `<section class="panel"><h2>Spots · ${a.spots.length}</h2><div class="scards">${a.spots.map(card).join('')}</div></section>` : ''}
<section class="box" aria-label="${a.spots.length ? 'No spot yet' : 'Plants here'}"><div class="tools"><strong>${a.spots.length ? 'No spot yet' : 'Plants here'} · ${loose.length}</strong>${a.spots.length ? tacts(S.pt2.size, tbtn('Put on a spot', 'data-x="tospot"', S.pt2.size)) : ''}<span class="gap"></span></div>
${tbl('area', cols, loose, a.spots.length ? { tick: p => `<input type="checkbox" data-xc="ptick2" data-code="${p.code}" aria-label="Choose ${h(p.common_name)}"${S.pt2.has(p.code) ? ' checked' : ''}>`, tickAll: `<input type="checkbox" data-xc="ptickall2" aria-label="Choose every plant in this table"${loose.every(p => S.pt2.has(p.code)) ? ' checked' : ''}>`, row: p => S.pt2.has(p.code) ? 'class="on"' : '' } : {}, `${ps.length ? 'Every plant here is on a spot.' : 'No plants here yet.'}`)}</section>`;
}
function homeView(hm) {
  const areas = Object.values(AREAS).filter(a => a.homeId === hm.id), n = inHome(hm.id).length, H = wh().homes.find(x => x.id === hm.id) || hm; S.hsel = hm.id;
  return crumbs(['<a href="#" data-go="places" data-sub="Homes">Homes</a>'])
    + `<header class="head"><div class="t"><h1>${h(hm.name)}</h1><span>${H.main ? 'Your main home' : 'A home'}, with its own weather</span></div><button type="button" class="btn big" data-x="addroom">Add a room</button><button type="button" class="btn big" data-x="addspot">Add a spot</button><button type="button" class="btn big" data-x="hweather" data-id="${hm.id}">Open its weather</button>${moreMenu('homemore', [['hedit', 'Edit it']].concat(H.main ? [] : [['hmain', 'Make it the main home']]))}</header>
<div class="two"><section class="panel" style="flex:1 1 0;min-width:0"><h2>Rooms and areas · ${areas.length}</h2><div class="scards">${areas.map(a => `<div class="scard"><div style="display:flex;align-items:baseline;gap:8px"><a href="#" data-x="psel2" data-kind="area" data-id="${a.id}" style="font-weight:700;flex-grow:1">${h(a.name)}</a><b>${inArea(a.id).length}</b></div><span class="muted">${sideWord(a)} · ${h(a.site)}</span><span>${plural(a.spots.length, 'spot')}</span></div>`).join('')}</div></section>
<section class="panel" style="width:400px;flex-shrink:0"><h2>About this home</h2><dl class="facts">${row('Plants', n)}${row('Rooms', `${plural(areas.filter(a => a.side === 'out').length, 'outside area')}, ${plural(areas.filter(a => a.side === 'in').length, 'room')}, ${plural(areas.reduce((t, a) => t + a.spots.length, 0), 'spot')}`)}${row('Country', h(H.country === 'US' ? 'United States' : H.country || ''))}${row('Time zone', h(H.tz || ''))}${row('Seasons', H.season === 'temperate' ? 'Temperate: the cold-night and winter pages are on' : 'No cold season: the cold-night and winter pages are off')}</dl></section></div>`;
}
X.tree = () => { UI.tree = !UI.tree; saveUi(); render(); };
X.psel2 = el => { S.pl = { kind: el.dataset.kind, id: +el.dataset.id }; S.pt2.clear(); S.toTop = true; S.sub = null; S.page = 'places'; S.pop = null; render(); };
XC.ptickall2 = el => { for (const p of noSpot(AREAS[curArea()])) if (tfound(el, p.code)) el.checked ? S.pt2.add(p.code) : S.pt2.delete(p.code); render(); };
XC.ptick2 = el => { el.checked ? S.pt2.add(el.dataset.code) : S.pt2.delete(el.dataset.code); render(); };
const curSpot = () => { const s = placeSel(); return s.kind === 'spot' ? s.id : null; }, curArea = () => { const s = placeSel(); return s.kind === 'area' ? s.id : s.kind === 'spot' ? spotArea(s.id).id : null; };
const whArea = id => whMut().homes.flatMap(hm => hm.areas).find(a => a.id === id), whSpot = id => whMut().homes.flatMap(hm => hm.areas.flatMap(a => a.spots)).find(s => s.id === id);
X.spotwater = () => { const codes = [...S.ct]; if (!codes.length) return; logCare(codes, 'water'); S.ct.clear(); render(); toast(`${plural(codes.length, 'plant')} marked as watered today.`, true); };
X.spotplants = () => { const s = spotArea(curSpot()).spots.find(x => x.id === curSpot()); S.f = blankF(); S.tile = 'all'; S.q = s.name; go('plants'); };
X.spotadd = () => { const id = curSpot(), a = spotArea(id), s = a.spots.find(x => x.id === id), out = all().filter(p => p.spot_id !== id).sort((x, y) => (y.area_id === a.id) - (x.area_id === a.id) || x.common_name.localeCompare(y.common_name));
  dialog('Add plants to ' + h(s.name), pickList(out, p => `${p.code} · ${whereText(p)}`, a.id), 'Put them here', fd => {
    const codes = fd.getAll('c'); if (!codes.length) { toast('Tick at least one plant.'); return false; }
    snap(); for (const c of codes) setF(c, { area_id: a.id, spot_id: id, site: a.site, home_id: a.homeId, updated_at: TODAY }, true); render(); toast(`${plural(codes.length, 'plant')} put on ${s.name}.`, true); });
  pickWire(); };
X.tospot = () => { const a = AREAS[curArea()], codes = [...S.pt2];
  dialog('Put them on a spot', `<p>${plural(codes.length, 'plant')} in ${h(a.name)}.</p><label class="fl">Which spot<select class="inp" name="s">${opts(a.spots.map(s => [s.id, s.name]))}</select></label>`, 'Put them there', fd => { const sid = +fd.get('s'); snap(); for (const c of codes) setF(c, { spot_id: sid, updated_at: TODAY }, true); S.pt2.clear(); render(); toast(`${plural(codes.length, 'plant')} put on ${a.spots.find(s => s.id === sid).name}.`, true); }); };
X.spotmove = el => { const a0 = AREAS[curArea()]; snap(); const a = whArea(a0.id), i = a.spots.findIndex(s => s.id === +el.dataset.id), j = i + +el.dataset.v; if (j < 0 || j >= a.spots.length) return; [a.spots[i], a.spots[j]] = [a.spots[j], a.spots[i]]; save(); render(); };
X.addroom = () => { const s = placeSel(), hid = s.kind === 'home' ? s.id : AREAS[curArea()].homeId;
  dialog('Add a room', `<label class="fl">Name<input class="inp" name="name" type="text" placeholder="Such as: Kitchen" required></label><label class="fl">Home<select class="inp" name="home">${opts(HOMES.map(x => [x.id, x.name]), hid)}</select></label><label class="fl">What kind of place<select class="inp" name="site">${opts([['Indoors', 'Inside: a room'], ['Garage or shed', 'Inside: a garage or shed'], ['Covered porch', 'Outside, sheltered: a covered porch'], ['Outdoors', 'Outside: a yard or bed']])}</select></label>`, 'Add the room', fd => {
    const name = (fd.get('name') || '').trim(), site = fd.get('site'); if (!name) return false;
    snap(); const id = nextId(areaIds()); whMut().homes.find(x => x.id === +fd.get('home')).areas.push({ id, name, site, side: site === 'Indoors' || site === 'Garage or shed' ? 'in' : 'out', sheltered: site !== 'Outdoors', spots: [] }); save(); S.pl = { kind: 'area', id }; S.sub = null; S.page = 'places'; render(); toast(`${name} added.`, true); }); };
X.addspot = () => { const cur = curArea();
  dialog('Add a spot', `<label class="fl">Name<input class="inp" name="name" type="text" placeholder="Such as: Window shelf" required></label><label class="fl">In which room or area<select class="inp" name="area">${opts(Object.values(AREAS).map(a => [a.id, `${a.name} (${a.home})`]), cur)}</select></label><p class="muted">Its measurements are added on its own page.</p>`, 'Add the spot', fd => {
    const name = (fd.get('name') || '').trim(); if (!name) return false;
    snap(); const id = nextId(spotIds()); whArea(+fd.get('area')).spots.push({ id, name, sheet: '' }); save(); S.pl = { kind: 'spot', id }; S.sub = null; S.page = 'places'; render(); toast(`${name} added.`, true); }); };
X.spotrename = () => { const id = curSpot(), s = spotArea(id).spots.find(x => x.id === id); S.pop = null;
  dialog('Edit its name', `<label class="fl">Name<input class="inp" name="name" type="text" value="${h(s.name)}" required></label>`, 'Save', fd => { const name = (fd.get('name') || '').trim(); if (!name) return false; snap(); whSpot(id).name = name; save(); render(); toast('Spot renamed.', true); }); };
X.spotdelete = () => { const id = curSpot(), a = spotArea(id), s = a.spots.find(x => x.id === id), n = inSpot(id).length; S.pop = null;
  dialog('Delete this spot?', `<p>${h(s.name)} goes.${n ? ` Its ${plural(n, 'plant')} stay in ${h(a.name)} with no spot.` : ''} Undo brings it back.</p>`, 'Delete the spot', () => { snap(); for (const p of inSpot(id)) setF(p.code, { spot_id: null }, true); const wa = whArea(a.id); wa.spots = wa.spots.filter(x => x.id !== id); if (P.lays || layoutFor(id)) P.lays = laysMut().filter(L => L.pid !== id); delete slights()[id]; save(); S.pl = { kind: 'area', id: a.id }; render(); toast('Spot deleted.', true); }); };
X.arearename = () => { const a = AREAS[curArea()]; S.pop = null; dialog('Edit this room', `<label class="fl">Name<input class="inp" name="name" type="text" value="${h(a.name)}" required></label>`, 'Save', fd => { const name = (fd.get('name') || '').trim(); if (!name) return false; snap(); whArea(a.id).name = name; save(); render(); toast('Room renamed.', true); }); };
X.areadelete = () => { const a = AREAS[curArea()], n = inArea(a.id).length; S.pop = null; if (n) return toast(`${a.name} still has ${plural(n, 'plant')}. Move them first.`);
  dialog('Delete this room?', `<p>${h(a.name)} and its ${plural(a.spots.length, 'spot')} go. Undo brings them back.</p>`, 'Delete the room', () => { snap(); const hm = whMut().homes.find(x => x.id === a.homeId); hm.areas = hm.areas.filter(x => x.id !== a.id); save(); S.pl = { kind: 'home', id: a.homeId }; render(); toast('Room deleted.', true); }); };

/* ----- homes ----- */
const SEASON = { temperate: 'Temperate: four seasons', tropical: 'No cold season' };
function homesPage() {      /* the table alone (C5): choosing a home opens its own page in Places, which holds what the panel here used to */
  const hs = wh().homes;
  const cols = [{ k: 'name', l: 'Home', h: x => `<a href="#" data-x="psel2" data-kind="home" data-id="${x.id}" style="font-weight:700">${h(x.name)}</a>${x.main ? ' <span class="tag">Main home</span>' : ''}`, s: x => x.name.toLowerCase() }, { k: 'country', l: 'Country', h: x => h(x.country === 'US' ? 'United States' : x.country), s: x => x.country },
    { k: 'tz', l: 'Time zone', h: x => h(x.tz), s: x => x.tz }, { k: 'season', l: 'Seasons', h: x => h(SEASON[x.season] || x.season), s: x => x.season }, { k: 'rooms', l: 'Rooms and areas', r: 1, h: x => Object.values(AREAS).filter(a => a.homeId === x.id).length, s: x => Object.values(AREAS).filter(a => a.homeId === x.id).length }, { k: 'n', l: 'Plants', r: 1, h: x => inHome(x.id).length, s: x => inHome(x.id).length }];
  return pageHead('Homes', 'Each address your plants live at, with its own weather', `<button type="button" class="btn pri big" data-x="hadd">${svg(IC.plus, 20)}Add a home</button>`)
    + `<section class="box" aria-label="Homes">${tbl('homes', cols, hs, { sort: 'n', dir: -1 })}<div class="foot"><span>Choose a home to open its page. Each plant belongs to one home; weather, cold nights and watering follow the home a plant is at.</span></div></section>`;
}
const homeForm = x => `<label class="fl">Name<input class="inp" name="name" type="text" value="${h(x.name || '')}" placeholder="Town and state, such as: Austin, TX" required></label><label class="fl">Country<input class="inp" name="country" type="text" value="${h(x.country || 'US')}"></label><label class="fl">Time zone<select class="inp" name="tz">${opts(['America/New_York', 'America/Chicago', 'America/Denver', 'America/Los_Angeles', 'America/Anchorage', 'Pacific/Honolulu', 'Europe/London', 'Europe/Berlin'], x.tz || 'America/Chicago')}</select></label><label class="fl">Seasons<select class="inp" name="season">${opts(Object.entries(SEASON), x.season || 'temperate')}</select></label>`;
X.hadd = () => dialog('Add a home', homeForm({}) + '<p class="muted">It starts with a yard, a covered porch and a living room, which you can edit.</p>', 'Add the home', fd => { const name = (fd.get('name') || '').trim(); if (!name) return false; snap(); const W = whMut(), id = nextId(W.homes.map(x => x.id)); let a = nextId(areaIds());
  W.homes.push({ id, name, country: (fd.get('country') || 'US').trim(), tz: fd.get('tz'), season: fd.get('season'), main: false, areas: [{ id: a++, name: 'Yard', site: 'Outdoors', side: 'out', sheltered: false, spots: [] }, { id: a++, name: 'Covered porch', site: 'Covered porch', side: 'out', sheltered: true, spots: [] }, { id: a++, name: 'Living room', site: 'Indoors', side: 'in', sheltered: true, spots: [] }] }); save(); S.hsel = id; S.pop = null; render(); toast(`${name} added.`, true); });
X.hedit = () => { S.pop = null; const hs = wh().homes, sel = hs.find(x => x.id === S.hsel) || hs.find(x => x.main) || hs[0]; dialog('Edit this home', homeForm(sel), 'Save', fd => { const name = (fd.get('name') || '').trim(); if (!name) return false; snap(); Object.assign(whMut().homes.find(x => x.id === sel.id), { name, country: (fd.get('country') || '').trim(), tz: fd.get('tz'), season: fd.get('season') }); save(); render(); toast('Home changed.', true); }); };
X.hmain = () => { const id = S.hsel; S.pop = null; snap(); for (const x of whMut().homes) x.main = x.id === id; save(); render(); toast('Main home changed.', true); };

/* ----- a spot's measurements: shown on its page, changed in boxes, and drawn on its layout ----- */
const BOARD = 0.75, ABOVE = 24;
function parseSheet(w) {
  if (!w) return null; const size = w.match(/([\d.]+) in by ([\d.]+) in \(width by depth\)/); if (!size) return null;
  const lv = /^one level/i.test(w) ? 1 : +(w.match(/^(\d+) levels?/) || [])[1] || 1, same = w.match(/([\d.]+) in between them/), list = w.match(/levels?, (.+?) clear from the bottom up/), top = w.match(/([\d.]+) in above the top/);
  let gaps = same ? Array(Math.max(0, lv - 1)).fill(+same[1]) : list ? (list[1].match(/[\d.]+/g) || []).map(Number) : []; while (gaps.length < lv - 1) gaps.push(gaps[gaps.length - 1] || 12);
  return { levels: lv, w: +size[1], d: +size[2], gaps: gaps.slice(0, Math.max(0, lv - 1)), top: top ? +top[1] : null };
}
const gapWords = m => !m.gaps.length ? '' : m.gaps.every(g => g === m.gaps[0]) ? `${LEN(m.gaps[0])} between them` : m.gaps.map(g => LEN(g)).join(', ').replace(/, ([^,]*)$/, ' and $1') + ' clear from the bottom up';
const sheetWords = m => `${m.levels === 1 ? 'one level' : m.levels + ' levels'}${m.gaps.length ? ', ' + gapWords(m) : ''}. ${LEN(m.w)} by ${LEN(m.d)} (width by depth). ${m.top == null ? 'Nothing above the top' : LEN(m.top) + ' above the top'}`;
function sheetBoards(m) { let z = 0; return Array.from({ length: m.levels }, (_, i) => { const b = { kind: 'shelf', name: `Level ${i + 1}${m.levels > 1 && i === 0 ? ' (bottom)' : m.levels > 1 && i === m.levels - 1 ? ' (top)' : ''}`, shape: 'box', x: 0, y: 0, z, w: m.w, d: m.d, h: BOARD, locked: true }; z += BOARD + (m.gaps[i] || 0); return b; }); }
const sheetSpace = m => { const b = sheetBoards(m), t = b[b.length - 1]; return { w: m.w, d: m.d, h: t.z + BOARD + (m.top == null ? ABOVE : m.top) }; };
const floorWords = f => { const k = ['front', 'left', 'right'].filter(x => f && f[x] != null); return !k.length ? 'Not measured' : ['front', 'left', 'right'].map(x => f[x] == null ? `${x === 'front' ? 'in front' : 'to the ' + x} not measured` : f[x] === 0 ? `none ${x === 'front' ? 'in front' : 'to the ' + x}` : `${LEN(f[x])} ${x === 'front' ? 'in front' : 'to the ' + x}`).join(', '); };
function sheetPanel(s) {
  const m = s.m;
  return `<section class="panel"><h2>Measurements</h2>${m ? `<dl class="facts" style="grid-template-columns:130px 1fr">${row('Levels', String(m.levels))}${row('Width', LEN(m.w))}${row('Depth', LEN(m.d))}${m.gaps.length ? row('Between levels', h(gapWords(m).replace(' between them', '').replace(' clear from the bottom up', ', from the bottom up'))) : ''}${row('Above the top', m.top == null ? 'Nothing' : LEN(m.top))}${row('Open floor', h(floorWords(m.floor)))}</dl>` : '<p class="muted">None yet. With its width, depth and levels, its layout can be drawn.</p>'}<div><button type="button" class="btn" data-x="spotsheet" data-v="${s.id}">${m ? 'Edit the measurements' : 'Add its measurements'}</button></div></section>`;
}
X.spotsheet = el => { const id = +el.dataset.v, s = spotArea(id).spots.find(x => x.id === id), m0 = s.m || { levels: 1, w: 36, d: 12, gaps: [], top: null }, has = !!layoutFor(id);
  const gapsHtml = (n, vals) => n > 1 ? `<div class="fields" style="grid-template-columns:1fr 1fr">${Array.from({ length: n - 1 }, (_, i) => `<label class="fl">Level ${i + 1} to level ${i + 2} (in)<input class="inp" name="gap" type="number" min="1" step="0.25" value="${vals[i] ?? vals[vals.length - 1] ?? 12}" required></label>`).join('')}</div>` : '<p class="muted">One level has nothing between levels.</p>';
  dialog('Measurements of ' + h(s.name), `<div class="fields" style="grid-template-columns:1fr 1fr 1fr"><label class="fl">Levels<input class="inp" name="levels" type="number" min="1" max="12" step="1" value="${m0.levels}" required></label><label class="fl">Width (in)<input class="inp" name="w" type="number" min="1" step="0.25" value="${m0.w}" required></label><label class="fl">Depth (in)<input class="inp" name="d" type="number" min="1" step="0.25" value="${m0.d}" required></label></div>
<h3>Clear room between levels</h3><div id="sgaps">${gapsHtml(m0.levels, m0.gaps)}</div>
<h3>Above the top level</h3><label style="display:flex;gap:10px;align-items:center;min-height:36px"><input type="checkbox" name="hastop"${m0.top != null ? ' checked' : ''}>Something is above it, such as a ceiling or a cupboard</label><label class="fl">Clear room above the top level (in)<input class="inp" name="top" type="number" min="1" step="0.25" value="${m0.top ?? 12}"${m0.top != null ? '' : ' disabled'}></label>
<h3>Open floor around it</h3><div class="fields" style="grid-template-columns:1fr 1fr 1fr">${[['front', 'In front (in)'], ['left', 'To the left (in)'], ['right', 'To the right (in)']].map(([k, l]) => `<label class="fl">${l}<input class="inp" name="fl_${k}" type="number" min="0" step="0.25" value="${(m0.floor || {})[k] ?? ''}" placeholder="Not measured"></label>`).join('')}</div><p class="muted">How far a pot or a stand on the floor may reach past the shelf. Leave a box empty if you have not measured it (nothing is flagged on that side); type 0 where a wall or furniture is right against it. The back is taken to be a wall.</p>
<p class="muted">${has ? 'Its layout is redrawn to match, and each plant stays on its level.' : 'A layout started later is drawn from these.'}</p>`, 'Save the measurements', fd => {
    const lv = Math.round(+fd.get('levels')), w = +fd.get('w'), d = +fd.get('d'), gaps = fd.getAll('gap').map(Number), top = fd.get('hastop') ? +fd.get('top') : null;
    if (!(lv >= 1 && lv <= 12) || !(w > 0) || !(d > 0) || gaps.some(g => !(g > 0)) || (top != null && !(top > 0))) { toast('Every measurement needs a number above zero.'); return false; }
    const floor = {}; for (const k of ['front', 'left', 'right']) { const v = fd.get('fl_' + k); if (v !== '' && v != null) { if (!(+v >= 0)) { toast('Open floor needs a number, 0 or more, or an empty box.'); return false; } floor[k] = +v; } }
    const m = { levels: lv, w, d, gaps: gaps.slice(0, lv - 1), top, floor }; while (m.gaps.length < lv - 1) m.gaps.push(m.gaps[m.gaps.length - 1] || 12);
    snap(); Object.assign(whSpot(id), { m, sheet: sheetWords(m) });
    if (has) { const L = laysMut().find(x => x.pid === id), old = L.items.filter(i => i.kind === 'shelf' && i.locked).sort((a, b) => a.z - b.z), rest = L.items.filter(i => !old.includes(i));
      const on = rest.map(i => old.findIndex(b => Math.abs(b.z + b.h - i.z) < 0.3)), nb = sheetBoards(m); let nid = nextId(L.items.map(i => i.id));
      nb.forEach((b, i) => { b.id = old[i] ? old[i].id : nid++; }); rest.forEach((it, i) => { if (on[i] >= 0 && nb[on[i]]) it.z = nb[on[i]].z + BOARD; });
      L.items = nb.concat(rest); Object.assign(L, sheetSpace(m), { changed: TODAY }); }
    save(); render(); toast(`Measurements saved.${has ? ' Its layout was redrawn.' : ''}`, true);
  }, (e, f) => { if (e.target.name === 'levels') { const n = Math.min(12, Math.max(1, Math.round(+e.target.value) || 1)), vals = [...f.querySelectorAll('[name=gap]')].map(i => +i.value); $('#sgaps').innerHTML = gapsHtml(n, vals.length ? vals : m0.gaps); } if (e.target.name === 'hastop') f.top.disabled = !e.target.checked; });
  const dl = $('#dlg'); dl.style.width = 'min(640px,94vw)'; dl.addEventListener('close', () => { dl.style.width = ''; }, { once: true }); };
