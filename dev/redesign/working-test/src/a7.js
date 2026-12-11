/* ---------- Care: what is due, Winter and Feeding ---------- */
const CARE = () => META.care, CZ = (k, d) => (P[k] === undefined ? (P[k] = d) : P[k]);
S.ct = new Set(); S.cshown = 25; S.wt = 'cold'; S.wplan = 'all'; S.wprep = 'todo'; S.wsel = null; S.wout = 'all'; S.ft = 'due'; S.fm = TODAY.slice(0, 7); S.fday = TODAY; S.flist = false;
const ctab = (x, cur, list) => `<div class="tabs" role="tablist">${list.map(it => it === null ? '<span class="tabgap" aria-hidden="true"></span>' : `<button type="button" role="tab" aria-selected="${cur === it[0]}" data-x="${x}" data-v="${it[0]}">${it[1]}</button>`).join('')}</div>`;   /* null in the list sets what follows apart: a tab with no number beside numbered ones */
const ctick = p => `<input type="checkbox" data-xc="ctick" data-code="${p.code}" aria-label="Choose ${h(p.common_name)}"${S.ct.has(p.code) ? ' checked' : ''}>`;
const ctickAll = ps => `<input type="checkbox" data-xc="ctickall" aria-label="Choose every plant in this list"${ps.length && ps.every(p => S.ct.has(p.code)) ? ' checked' : ''}>`;
let CTLIST = [];
const cTicked = ps => { CTLIST = ps; for (const c of [...S.ct]) if (!ps.some(p => p.code === c)) S.ct.delete(c); return ps.filter(p => S.ct.has(p.code)); };
XC.ctick = el => { el.checked ? S.ct.add(el.dataset.code) : S.ct.delete(el.dataset.code); render(); };
XC.ctickall = el => { for (const p of CTLIST) if (tfound(el, p.code)) el.checked ? S.ct.add(p.code) : S.ct.delete(p.code); render(); };
const cfoot = (n, note, extra) => `<div class="foot"><span>${note || ''}</span>${extra || ''}</div>`;
const pcol = { k: 'plant', l: 'Plant', h: p => plink(p), s: p => (p.common_name || '').toLowerCase() }, ccol = { k: 'code', l: 'Code', h: p => p.code, s: p => +p.code.slice(2) || 0 };
const wcol = { k: 'where', l: 'Where', h: p => h(whereText(p)), s: p => whereText(p) };
const deg = v => v == null ? '<span class="muted">Not known</span>' : String(v);      /* a bare number: the unit is in the column's heading */

/* the nights ahead: tonight's low is the one chosen in the test controls */
const nightsAhead = () => META.nights.map((n, i) => ({ date: n.date, low: i === 0 ? UI.low : n.low, high: n.high, i }));
const isIn = p => p.site === 'Indoors' || p.site === 'Garage or shed';
const atHome = p => !areaOf(p) || areaOf(p).homeId === HOMES[0].id;      /* the forecast and the rounds are for the main home; a plant kept at another home is left out, as the app does */
const hurtAt = (p, low) => atHome(p) && !isIn(p) && p.temp_damage_below != null && low <= p.temp_damage_below;
const coveredNow = p => CZ('cover', {})[p.code] === TODAY;
function coldInfo(p) {                         /* the nights in the forecast that would hurt this plant where it stands */
  const ns = nightsAhead().filter(n => hurtAt(p, n.low)); if (!ns.length) return null;
  const worst = ns.reduce((a, b) => b.low < a.low ? b : a), die = p.temp_lethal_below != null && worst.low <= p.temp_lethal_below;
  return { first: ns[0], worst, count: ns.length, die };
}
const nightWord = n => n.i === 0 ? 'Tonight' : n.i === 1 ? 'Tomorrow, ' + fmtShort(n.date) : fmtDay(n.date);
const coldPlants = () => all().map(p => [p, coldInfo(p)]).filter(x => x[1]).sort((a, b) => a[1].first.i - b[1].first.i || (b[1].die ? 1 : 0) - (a[1].die ? 1 : 0) || b[0].temp_damage_below - a[0].temp_damage_below).map(x => x[0]);
function nightsPanel() {
  const ns = nightsAhead(), cnt = n => all().filter(p => hurtAt(p, n.low)).length, cold = ns.filter(n => cnt(n)), worst = ns.reduce((a, b) => b.low < a.low ? b : a);
  return `<section class="box" style="width:330px;flex-shrink:0" aria-label="The next 7 nights"><div class="tools"><strong>The next 7 nights</strong></div>
<table class="grid" style="width:100%"><thead><tr><th scope="col" style="padding:8px 10px;text-align:left">Night</th><th scope="col" style="padding:8px 10px;text-align:left">Low (°F)</th><th scope="col" style="padding:8px 10px;text-align:left">Plants hurt</th></tr></thead><tbody>${ns.map(n => { const c = cnt(n); return `<tr><td><div class="c">${nightWord(n)}</div></td><td${c ? ' style="background:var(--madder-soft)"' : ''}><div class="c"><strong${c ? ' class="late"' : ''}>${n.low}</strong></div></td><td><div class="c">${c || '–'}</div></td></tr>`; }).join('')}</tbody></table>
<p style="margin:0;padding:10px 12px;font-size:16px">Coldest: <strong>${worst.low}°F, ${nightWord(worst).toLowerCase().replace(/^tomorrow, /, 'tomorrow, ')}.</strong> ${worst.low > 36 ? 'No frost expected.' : worst.low > 32 ? 'Frost is possible in low spots.' : 'A freeze.'}${cold.length ? '' : ' No plant would be hurt.'}</p></section>`;
}

/* ----- moving plants in and out ----- */
function movedIn(codes, done) {
  const first = plant(codes[0]), hid = (areaOf(first) || {}).homeId || HOMES[0].id, rooms = Object.values(AREAS).filter(a => a.homeId === hid && a.side === 'in'), here = codes.filter(c => ((areaOf(plant(c)) || {}).homeId || HOMES[0].id) === hid);
  if (!rooms.length) return toast('This home has no room inside yet. Add one under Places.');
  dialog(codes.length === 1 ? 'Moved indoors' : `Moved ${here.length} plants indoors`, `<p>${codes.length === 1 ? h(first.common_name) : plural(here.length, 'plant')}. Which room ${here.length === 1 ? 'is it' : 'are they'} in now?</p><label class="fl">Room<select class="inp" name="area">${opts(rooms.map(a => [a.id, a.name]))}</select></label>
<p class="muted">Each one is kept apart from your other houseplants for ${CARE().prep.keep_days} days, and shows under Coming inside as "Inside, kept apart".${here.length < codes.length ? ` ${plural(codes.length - here.length, 'plant')} at another home ${codes.length - here.length === 1 ? 'is' : 'are'} left as ${codes.length - here.length === 1 ? 'it is' : 'they are'}.` : ''}</p>`, 'Moved indoors', fd => {
    const ar = AREAS[fd.get('area')]; snap(); const pm = CZ('prep', {});
    for (const c of here) { setF(c, { area_id: ar.id, site: ar.site, home_id: ar.homeId, spot_id: null, updated_at: TODAY }, true); pm[c] = Object.assign(pm[c] || {}, { moved_in: TODAY, keep_until: addDays(TODAY, CARE().prep.keep_days), settled: false }); }
    save(); S.ct.clear(); if (done) done(); render(); toast(`${plural(here.length, 'plant')} moved to ${ar.name}.`, true);
  });
}
function movedOut(codes, site) {
  snap(); let n = 0;
  for (const c of codes) { const p = plant(c), hid = (areaOf(p) || {}).homeId || HOMES[0].id, ar = Object.values(AREAS).find(a => a.homeId === hid && a.site === site) || Object.values(AREAS).find(a => a.homeId === hid && a.side === 'out'); if (!ar) continue; setF(c, { area_id: ar.id, site: ar.site, home_id: ar.homeId, spot_id: null, updated_at: TODAY }, true); n++; }
  S.ct.clear(); render(); toast(n ? `${plural(n, 'plant')} moved to the ${site === 'Covered porch' ? 'porch' : 'yard'}.${site === 'Covered porch' ? ' After a week there, move ' + (n === 1 ? 'it' : 'them') + ' to the summer spot.' : ''}` : 'That home has nowhere outside yet. Add an area under Places.', !!n);
}

/* ----- getting ready to come inside ----- */
function prepInfo(p) {
  const PR = CARE().prep, base = PR.plants[p.code], mine = CZ('prep', {})[p.code] || {}, done = mine.done || {};
  const rate = PR.methods.map((m, i) => base ? PR.ratings[base.rate[i]] : i < 3 ? 'Best' : 'Good'), best = PR.methods.filter((m, i) => rate[i] === 'Best'), bd = best.filter(m => done[m.key]).length;
  const moved = mine.moved_in || (base && base.moved_in) || null, keep = mine.keep_until !== undefined ? mine.keep_until : base ? base.keep_until : null, next = best.find(m => !done[m.key]);
  const status = isIn(p) ? (!mine.settled && keep && keep > TODAY ? 'apart' : 'settled') : best.length && bd === best.length ? 'ready' : Object.keys(done).length ? 'doing' : 'todo';
  const words = status === 'apart' ? `Keep it apart until ${fmtDay(keep)}, and check it at every watering.` : status === 'settled' ? 'With your other houseplants.' : status === 'ready' ? 'Ready: bring it inside.' : next ? (next.key === 'inspect' ? 'Start by inspecting it for pests.' : 'Next: ' + next.title.toLowerCase() + '.') : 'Bring it inside.';
  return { status, rate, best, bd, done, moved, keep, words, base };
}
const prepPlants = () => all().filter(p => p.winter_plan === 'Move indoors' || (atHome(p) && isIn(p)));
const PREPTAG = { todo: '', doing: 'fair', ready: 'good', apart: 'fair', settled: 'good' };

/* ----- going back outside ----- */
function outInfo(p) {
  const ns = nightsAhead(), worst = ns.reduce((a, b) => b.low < a.low ? b : a), dmg = p.temp_damage_below, like = p.temp_ideal_low, m = META.margin || 3;
  if (dmg == null) return { k: 'unknown', t: 'Not known', worst, cool: 0 };
  const cool = like != null ? ns.filter(n => n.low < like).length : 0;
  return worst.low < dmg + m ? { k: 'wait', t: 'Not yet', worst, cool, need: dmg + m } : cool ? { k: 'safe', t: 'Safe, but cool', worst, cool, need: dmg + m } : { k: 'ready', t: 'Ready', worst, cool, need: dmg + m };
}

/* ----- feeding ----- */
const MON = MONTHS.map(m => m.slice(0, 3));
function feedInfo(p) {
  const a = p.fert_from_month, b = p.fert_to_month, every = p.fert_every_days || 30, need = p.npk_ratio || (CARE().feed[p.code] || [''])[0], strength = p.fert_strength || '';      /* the plant's own three numbers first */
  const fed = (P.care[p.code] || []).filter(c => c.kind === 'feed'), last = fed.length ? fed[fed.length - 1] : null;
  const inSeason = d => { const m = +d.slice(5, 7); return a && b ? (a <= b ? m >= a && m <= b : m >= a || m <= b) : false; };
  if (!a || !b || /none needed/i.test(strength)) return { k: 'rest', none: true, t: 'No feeding needed', need, strength, every, last, season: 'None', next: null };
  const season = `${MON[a - 1]} to ${MON[b - 1]}`; let next = last ? addDays(last.at, every) : TODAY;
  if (!inSeason(next)) { let y = +next.slice(0, 4), m0 = +next.slice(5, 7); if (m0 > a || (a <= b && m0 > b)) y++; next = `${y}-${String(a).padStart(2, '0')}-01`; if (next < TODAY) next = `${y + 1}-${String(a).padStart(2, '0')}-01`; }
  if (!inSeason(TODAY)) return { k: 'rest', t: 'Resting', need, strength, every, last, season, next };
  return next <= TODAY ? { k: 'due', t: 'Due', need, strength, every, last, season, next: TODAY } : { k: 'recent', t: 'Fed', need, strength, every, last, season, next };
}
const ferts = () => CZ('ferts', []);
function fertMatch(need) {                     /* the fertilizer of yours whose N-P-K is closest in proportion to what the plant needs */
  const v = String(need || '').split('-').map(Number); if (v.length !== 3 || v.some(isNaN) || !ferts().length) return null;
  const unit = x => { const t = x[0] + x[1] + x[2] || 1; return x.map(n => n / t); }, a = unit(v), dist = f => { const b = unit([f.n, f.p, f.k]); return Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]); };
  return ferts().slice().sort((x, y) => dist(x) - dist(y))[0];
}
const fertName = f => `${f.name} (${f.n}-${f.p}-${f.k})`;
function feedDialog(codes) {
  const ps = codes.map(plant), fs = ferts(), m = codes.length === 1 ? fertOf(ps[0]) || fertMatch(feedInfo(ps[0]).need) : null;      /* the plant's own fertilizer is offered first; without one, the closest of yours */
  dialog(codes.length === 1 ? 'Log fertilizer' : `Log fertilizer for ${codes.length} plants`, `<p>${codes.length === 1 ? `${h(ps[0].common_name)}. It needs N-P-K ${h(feedInfo(ps[0]).need)}, strength ${h(strengthMark(ps[0]) || 'Half')}.` : ps.slice(0, 4).map(p => h(p.common_name)).join(', ') + (ps.length > 4 ? ` and ${ps.length - 4} more` : '') + '.'}</p>
${fs.length ? `<label class="fl">Which fertilizer<select class="inp" name="f">${opts(fs.map(f => [f.id, fertName(f)]), m ? m.id : '')}<option value="">Something else</option></select></label>` : ''}<label class="fl">${fs.length ? 'Or type what you used' : 'What you used'}<input class="inp" name="other" type="text" placeholder="Such as: fish emulsion 5-1-1"></label>
<label class="fl">Strength<select class="inp" name="st">${opts(['Full strength', 'Half strength', 'Quarter strength'], codes.length === 1 && /quarter/i.test(feedInfo(ps[0]).strength) ? 'Quarter strength' : 'Half strength')}</select></label><p class="muted">Logged for today, ${fmtDay(TODAY)}. ${fs.length ? '' : 'Add the ones you have under "Your fertilizers" and the closest one is offered here.'}</p>`, 'Log it', fd => {
    const f = fs.find(x => String(x.id) === fd.get('f')), what = (fd.get('other') || '').trim() || (f ? fertName(f) : ''); if (!what) { toast('Say which fertilizer you used.'); return false; }
    logCare(codes, 'feed', `${what}, ${fd.get('st').toLowerCase()}`); S.ct.clear(); render(); toast(`Feeding logged for ${plural(codes.length, 'plant')}.`, true);
  });
}

/* ---------- the Care page: one tab for each job, with the number of plants it is due for (his notes of November 22: "have each job be a tab on the Care page") ---------- */
S.cj = 'water'; S.wv = 'due';
const CJ = [['water', 'Water'], ['feed', 'Feeding'], ['winter', 'Winter'], ['look', 'Look over'], ['repot', 'Repotting'], ['rem', 'Reminders']];
function careCounts() { const a = all(); return { water: a.filter(p => ['over', 'today'].includes(waterInfo(p).k)).length, feed: a.filter(p => feedInfo(p).k === 'due').length, winter: coldPlants().length, look: a.filter(p => atHome(p) && lookDue(p)).length, repot: a.filter(p => atHome(p) && repotInfo(p).k === 'due').length, rem: remList().filter(r => !r.done && r.on <= TODAY).length }; }
const careHead = (meta, buttons) => { const n = careCounts(); return pageHead('Care', meta, buttons) + ctab('cjtab', S.cj, CJ.map(([k, l]) => [k, `${l} · ${n[k]}`])); };
function carePage() { return ({ water: waterTab, feed: feedPage, winter: winterPage, look: walkPage, repot: repotPage, rem: remPage }[S.cj] || waterTab)(); }
X.cjtab = el => { S.cj = el.dataset.v; S.ct.clear(); S.cshown = 25; S.pop = null; render(); };
const segBtn = (x, v, l, on) => `<button type="button" class="btn" data-x="${x}" data-v="${v}" aria-pressed="${on}">${l}</button>`;
/* ----- Water: the plants due, and inside it how often you water ----- */
function waterTab() {
  const a = all(), info = new Map(a.map(p => [p.code, waterInfo(p)])), by = ks => a.filter(p => ks.includes(info.get(p.code).k)), due = by(['over', 'today']), later = by(['later']), none = by(['none']);
  const seg = `<div class="bar"><span class="seg" role="group" aria-label="Water">${segBtn('wview', 'due', `Due · ${due.length}`, S.wv === 'due')}${segBtn('wview', 'later', `Coming up · ${later.length}`, S.wv === 'later')}${segBtn('wview', 'none', `Nothing logged yet · ${none.length}`, S.wv === 'none')}</span>${segBtn('wview', 'rhythm', 'How often you water', S.wv === 'rhythm')}</div>`;
  if (S.wv === 'rhythm') return careHead(`Your own rhythm against the reminder, from the last ${CARE().rhythm.window} days`) + seg + rhythmBody();
  const r = S.wv === 'later' ? later : S.wv === 'none' ? none : due, tk = cTicked(r), label = { due: 'Due today or overdue', later: 'Coming up', none: 'Nothing logged yet' }[S.wv];
  const cols = [pcol, ccol, { k: 'when', l: S.wv === 'later' ? 'Next check' : 'Water', h: p => { const i = info.get(p.code); return i.k === 'over' ? `<strong class="late">${i.t}</strong>` : i.k === 'today' ? '<strong>Due today</strong>' : i.k === 'later' ? fmtDay(i.next) : '<span class="muted">None logged yet</span>'; }, s: p => -info.get(p.code).od },
    { k: 'every', l: 'Reminder every (days)', r: 1, h: p => String(info.get(p.code).every), s: p => info.get(p.code).every }, { k: 'last', l: 'Last', h: p => { const l = info.get(p.code).last; return l ? `${l.kind === 'moist' ? 'Still moist' : 'Watered'} ${fmtDay(l.at)}` : ''; }, s: p => (info.get(p.code).last || {}).at || '' }].concat(optCols([wcol]))
    .concat([{ k: 'go', l: '', h: p => `<button type="button" class="btn" data-x="wlog" data-k="water" data-v="${p.code}">Watered</button> <button type="button" class="btn" data-x="wlog" data-k="moist" data-v="${p.code}">Still moist</button>`, s: p => p.code }]);
  return careHead('The plants due a drink, by each one\'s own reminder') + seg + `<section class="box" aria-label="${label}"><div class="tools"><strong>${label} · ${r.length}</strong>${tacts(tk.length, tbtn('Watered', 'data-x="wlogt" data-k="water"', tk.length) + tbtn('Still moist', 'data-x="wlogt" data-k="moist"', tk.length))}<span class="gap"></span><button type="button" class="btn" data-x="cwater">Open in Plants</button></div>
${tbl('water' + S.wv, cols, r, { tick: ctick, tickAll: ctickAll(r), sort: 'when' }, `${{ due: 'Nothing is due a drink today.', later: 'Nothing coming up: a plant shows here once it has been watered or found still moist.', none: 'Every plant has a watering logged.' }[S.wv]}`)}
${cfoot(r.length, 'Watered sets the next check by the plant\'s own reminder; Still moist checks again in 2 days.')}</section>`;
}
const waterLog = (codes, kind) => { if (!codes.length) return; logCare(codes, kind); S.ct.clear(); render(); toast(kind === 'moist' ? `${plural(codes.length, 'plant')} still moist: checked again in 2 days.` : `${plural(codes.length, 'plant')} watered.`, true); };
X.wview = el => { S.wv = el.dataset.v; S.ct.clear(); S.cshown = 25; render(); };
X.wlog = el => waterLog([el.dataset.v], el.dataset.k); X.wlogt = el => waterLog([...S.ct], el.dataset.k); X.wlogall = () => waterLog(all().filter(p => ['over', 'today'].includes(waterInfo(p).k)).map(p => p.code), 'water');
X.cwater = () => { S.tile = 'water'; S.shown = 25; go('plants'); };

/* ---------- Winter: the plan, cold nights, coming inside, back outside ---------- */
function winterPage() {
  const a = all(), cold = coldPlants(), pp = prepPlants(), coming = pp.filter(p => !isIn(p)).length, ins = a.filter(p => atHome(p) && isIn(p)), outOk = ins.filter(p => ['safe', 'ready'].includes(outInfo(p).k)).length;
  const body = S.wt === 'rules' ? winterRules() : S.wt === 'prep' ? winterPrep(pp) : S.wt === 'out' ? winterOut(ins) : winterCold(cold);
  return careHead(`Winter at ${h(META.place)}, October to March`) + `<div class="bar"><span class="seg" role="group" aria-label="Winter">${segBtn('wtab', 'cold', `Cold nights · ${cold.length}`, S.wt === 'cold')}${segBtn('wtab', 'prep', `Coming inside · ${coming}`, S.wt === 'prep')}${segBtn('wtab', 'out', `Back outside · ${outOk}`, S.wt === 'out')}</span>${segBtn('wtab', 'rules', 'Winter rules', S.wt === 'rules')}</div>` + body;
}
X.wtab = el => { S.wt = el.dataset.v; S.ct.clear(); S.cshown = 25; S.wsel = null; render(); };
function winterCold(cold) {
  const tk = cTicked(cold), moveAll = cold.filter(p => p.winter_plan === 'Move indoors'), first = cold.length ? coldInfo(cold[0]).first : null, ns = nightsAhead(), worst = ns.reduce((x, y) => y.low < x.low ? y : x);
  const todo = p => p.winter_plan === 'Move indoors' ? 'Bring it inside' : p.winter_plan === 'Protect outside' ? 'Cover it, or move it under the roof' : 'Cover it';
  const cols = [pcol, ccol, { k: 'do', l: 'What to do', h: p => coveredNow(p) ? `<span class="tag good">✓ Covered today</span>${coldInfo(p).count > 1 ? ' <span class="muted">cold again later</span>' : ''}` : todo(p), s: p => (coveredNow(p) ? 'z' : '') + todo(p) },
    { k: 'first', l: 'First cold night', h: p => { const c = coldInfo(p); return `${nightWord(c.first)}, ${c.first.low}°F`; }, s: p => coldInfo(p).first.i },
    { k: 'dmg', l: 'Damaged below (°F)', h: p => `${deg(p.temp_damage_below)}${coldInfo(p).die ? ' <span class="tag poor">! Could die</span>' : ''}`, s: p => (coldInfo(p).die ? -1000 : 0) - p.temp_damage_below }]
    .concat(optCols([{ k: 'nights', l: 'Cold nights', r: 1, h: p => `${coldInfo(p).count} of 7`, s: p => -coldInfo(p).count }, wcol]));
  return (first ? `<p class="status" style="background:var(--madder-soft);border-color:var(--madder)"><strong>Next cold night: ${nightWord(first).toLowerCase()}, ${first.low}°F.</strong> Coldest in the forecast: ${nightWord(worst).toLowerCase()}, ${worst.low}°F.</p>` : '<p class="status"><strong>No night in the forecast would hurt a plant where it stands.</strong> Set tonight\'s low under Test controls to see a cold night.</p>')
    + `<div class="two"><section class="box" style="flex:1 1 0;min-width:0" aria-label="Plants to bring inside or cover"><div class="tools"><strong>Bring inside or cover · ${cold.length}</strong>${tacts(tk.length, tbtn('Moved → Indoors', 'data-x="wmoved"', tk.length) + tbtn('Covered today', 'data-x="wcover"', tk.length))}<span class="gap"></span></div>
${tbl('cold', cols, cold, { tick: ctick, tickAll: ctickAll(cold), sort: 'first' }, 'Nothing to bring in or cover.')}${cfoot(cold.length, 'Most urgent first. A plant shows here when a night in the next 7 is at or below its own "damaged below" temperature. The low usually comes just before dawn, so act the evening before; check a plant for pests before it comes inside (see Coming inside).')}</section>${nightsPanel()}</div>`;
}
X.wmoved = () => S.ct.size && movedIn([...S.ct]);
X.wmoveall = () => movedIn(coldPlants().filter(p => p.winter_plan === 'Move indoors').map(p => p.code));
X.wcover = () => { if (!S.ct.size) return; snap(); const c = CZ('cover', {}), n = S.ct.size; for (const k of S.ct) c[k] = TODAY; save(); S.ct.clear(); render(); toast(`${plural(n, 'plant')} marked as covered for today.`, true); };
/* Winter's "Plan" table was the Plants table by another route (C7): the Plants table's own "Edit a setting" does its job, and what stays here is the advice that sat beside it */
function winterRules() {
  const W = CARE().winter, a = all();
  return `<div class="two"><section class="panel" style="flex:1 1 0;min-width:0;max-width:640px"><h2>When to act</h2><dl class="facts" style="grid-template-columns:1fr">${W.act.map(x => `<dt>${h(x[0])}</dt><dd>${h(x[1])}</dd>`).join('')}</dl></section><section class="panel" style="flex:1 1 0;min-width:0;max-width:640px"><h2>Ground rules</h2><ul>${W.rules.map(x => `<li>${h(x)}</li>`).join('')}</ul></section></div>
<section class="panel" style="max-width:1294px"><h2>Each plant's winter plan</h2><p>${WINTER.map(w => `${h(w)}: ${a.filter(p => p.winter_plan === w).length}`).join(' · ')}</p><p class="muted">A plant's winter plan is one of its settings. To edit it for many plants at once, tick them in the Plants table and choose "Edit a setting".</p><div><button type="button" class="btn" data-x="wplants">Open in Plants</button></div></section>`;
}
X.wplants = () => { S.tile = 'all'; S.shown = 25; go('plants'); };
function winterPrep(pp) {
  const PR = CARE().prep, info = new Map(pp.map(p => [p.code, prepInfo(p)])), cnt = k => pp.filter(p => info.get(p.code).status === k).length, r = pp.filter(p => info.get(p.code).status === S.wprep);
  const cols = [{ k: 'plant', l: 'Plant', h: p => `<a class="pl" href="#" data-x="wsel" data-v="${p.code}">${thumb(p)}<strong>${h(p.common_name)}</strong></a>`, s: p => (p.common_name || '').toLowerCase() }, ccol, { k: 'next', l: 'What is next', h: p => h(info.get(p.code).words), s: p => info.get(p.code).words },
    { k: 'steps', l: 'Recommended steps done', r: 1, h: p => { const i = info.get(p.code); return `${i.bd} of ${i.best.length}`; }, s: p => info.get(p.code).bd }].concat(optCols([wcol]));
  const sel = r.find(p => p.code === S.wsel) || tblOrder('prep', cols, r)[0]; S.wsel = sel ? sel.code : null;      /* the panel starts on the first row of the table as it is sorted, not on a row out of sight */
  const empty = { todo: 'Every plant that is coming inside has been started.', doing: 'Nothing is part-way through.', ready: 'Nothing is ready yet: a plant is ready when its recommended steps are done.', apart: 'Nothing is being kept apart.', settled: 'Nothing has settled in yet.' };
  return `<p class="status"><strong>${plural(pp.length, 'plant')} coming inside or already in:</strong> ${cnt('todo')} not started, ${cnt('doing')} in progress, ${cnt('ready')} ready, ${cnt('apart')} inside and kept apart, ${cnt('settled')} inside and settled.</p>
<div class="two"><section class="box" style="flex:1 1 0;min-width:0" aria-label="${PR.words[S.wprep]}"><div class="tools"><strong>${PR.words[S.wprep]} · ${r.length}</strong><span class="gap"></span>${showSel('wprep', S.wprep, ['todo', 'doing', 'ready', 'apart', 'settled'].map(k => [k, PR.words[k], cnt(k)]))}</div>${tbl('prep', cols, r, { row: p => sel && p.code === sel.code ? 'class="on"' : '' }, `${empty[S.wprep]}`)}${cfoot(r.length, `Choose a plant to see its steps and tick them off. Start outdoors a week or two before the move: inspect, clean the pot, do the steps rated Best, bring it in, then keep it apart for ${PR.keep_days} days.`)}</section>${sel ? prepDetail(sel, info.get(sel.code)) : ''}</div>`;
}
function prepDetail(p, i) {
  const PR = CARE().prep, order = ['Best', 'Good', 'Use with care', 'Not needed', 'Not for this plant'], ms = PR.methods.map((m, n) => ({ m, n, rate: i.rate[n] })).sort((x, y) => order.indexOf(x.rate) - order.indexOf(y.rate) || x.n - y.n);
  const why = (m, n) => i.base && i.base.why[n] >= 0 ? PR.whys[i.base.why[n]] : '';
  return `<section class="panel" style="width:420px;flex-shrink:0" aria-label="${h(p.common_name)}"><div style="display:flex;gap:12px;align-items:center">${thumb(p).replace('<img', '<img style="width:56px;height:56px;border-radius:6px;object-fit:cover"')}<div><span class="muted">${p.code} · ${h(whereText(p))}</span><h2>${h(p.common_name)}</h2></div></div>
<p><span class="tag ${PREPTAG[i.status]}">${PR.words[i.status]}</span> ${h(i.words)}</p>
<div class="bar">${isIn(p) ? (i.status === 'apart' ? '<button type="button" class="btn pri" data-x="wsettled">It has settled: join the others</button>' : '') : '<button type="button" class="btn pri" data-x="wmoved1">Moved indoors</button>'}<button type="button" class="btn" data-open="${p.code}">Open its page</button></div>
<h3>Its steps</h3>${ms.map(({ m, n, rate }) => { const d = i.done[m.key], off = rate === 'Not needed' || rate === 'Not for this plant'; return `<details class="pstep"${rate === 'Best' && !d && m === i.best.find(b => !i.done[b.key]) ? ' open' : ''}><summary><input type="checkbox" data-xc="wstep" data-key="${m.key}" aria-label="${h(m.title)} done"${d ? ' checked' : ''}${off && !d ? ' disabled' : ''}><span style="flex-grow:1${off ? ';color:var(--ink2)' : ''}">${h(m.title)}${d ? ` <span class="muted">· done ${fmtShort(d)}</span>` : ''}</span><span class="tag ${rate === 'Best' ? 'good' : rate === 'Use with care' ? 'fair' : ''}">${rate}</span></summary>${why(m, n) ? `<p class="muted">${h(why(m, n))}</p>` : ''}<ol>${m.steps.map(s => `<li>${h(s)}</li>`).join('')}</ol></details>`; }).join('')}</section>`;
}
XC.wprep = el => { S.wprep = el.value; S.wsel = null; S.cshown = 25; render(); };
X.wsel = el => { S.wsel = el.dataset.v; render(); };
const prepSel = () => { const pp = prepPlants(), r = pp.filter(p => prepInfo(p).status === S.wprep); return r.find(p => p.code === S.wsel) || r[0]; };
X.wmoved1 = () => { const p = prepSel(); if (p) movedIn([p.code], () => { S.wprep = 'apart'; S.wsel = p.code; }); };
X.wsettled = () => { const p = prepSel(); if (!p) return; snap(); const pm = CZ('prep', {}); pm[p.code] = Object.assign(pm[p.code] || {}, { settled: true }); save(); S.wprep = 'settled'; S.wsel = p.code; render(); toast(`${p.common_name} has joined your other houseplants.`, true); };
XC.wstep = el => { const p = prepSel(); if (!p) return; const before = prepInfo(p).status; snap(); const pm = CZ('prep', {}), m = pm[p.code] = Object.assign({ done: {} }, pm[p.code] || {}); m.done = Object.assign({}, m.done); if (el.checked) m.done[el.dataset.key] = TODAY; else delete m.done[el.dataset.key]; save();
  const after = prepInfo(p).status; S.wsel = p.code; if (after !== before) { S.wprep = after; toast(`${p.common_name} is now under "${CARE().prep.words[after]}".`, true); } render(); };
function winterOut(ins) {
  const info = new Map(ins.map(p => [p.code, outInfo(p)])), cnt = k => ins.filter(p => info.get(p.code).k === k).length, r = ins.filter(p => S.wout === 'all' || info.get(p.code).k === S.wout), tk = cTicked(r.filter(p => ['safe', 'ready'].includes(info.get(p.code).k)));
  const cols = [pcol, ccol, { k: 'v', l: 'Can it go out?', h: p => { const i = info.get(p.code); return `<span class="tag ${i.k === 'ready' ? 'good' : i.k === 'safe' ? 'fair' : i.k === 'wait' ? 'poor' : ''}">${i.k === 'ready' ? '✓' : i.k === 'safe' ? '~' : '!'} ${i.t}</span>`; }, s: p => ['ready', 'safe', 'wait', 'unknown'].indexOf(info.get(p.code).k) },
    { k: 'need', l: 'Safe at or above (°F)', r: 1, h: p => info.get(p.code).need != null ? String(info.get(p.code).need) : '', s: p => info.get(p.code).need ?? 99 }, { k: 'like', l: 'Likes nights at or above (°F)', r: 1, h: p => p.temp_ideal_low != null ? String(p.temp_ideal_low) : '', s: p => p.temp_ideal_low ?? 99 },
    ].concat(optCols([{ k: 'dmg', l: 'Damaged below (°F)', r: 1, h: p => deg(p.temp_damage_below), s: p => p.temp_damage_below ?? 99 }, { k: 'cool', l: 'Cool nights', r: 1, h: p => `${info.get(p.code).cool} of 7`, s: p => info.get(p.code).cool }, wcol]));
  const worst = nightsAhead().reduce((x, y) => y.low < x.low ? y : x), canTick = p => ['safe', 'ready'].includes(info.get(p.code).k);
  return `<p class="status"><strong>${cnt('ready') + cnt('safe')} of ${ins.length} plants inside can go back out now.</strong> Coldest night in the forecast: ${nightWord(worst).toLowerCase()}, ${worst.low}°F.</p>
<div class="two"><section class="box" style="flex:1 1 0;min-width:0" aria-label="Plants inside"><div class="tools"><strong>Plants inside · ${r.length}</strong>${tacts(tk.length, tbtn('Moved → Porch', 'data-x="woutmove" data-v="Covered porch"', tk.length) + tbtn('Moved → Outside', 'data-x="woutmove" data-v="Outdoors"', tk.length))}<span class="gap"></span>${showSel('wout', S.wout, [['all', 'Inside now', ins.length], ['ready', 'Ready', cnt('ready')], ['safe', 'Safe, but the nights are cool', cnt('safe')], ['wait', 'Not yet', cnt('wait')]])}</div>
${tbl('wout', cols, r, { tick: p => canTick(p) ? ctick(p) : '', tickAll: ctickAll(r.filter(canTick)), sort: 'v' }, 'No plant inside is in this list.')}${cfoot(r.length, `Only a plant that is safe to go out can be ticked: safe means no night comes within ${META.margin || 3}°F of its damage point. Porch first, for a week. In autumn most plants that came inside stay in until spring.`)}</section>${nightsPanel()}</div>`;
}
XC.wout = el => { S.wout = el.value; S.ct.clear(); S.cshown = 25; render(); };
X.woutmove = el => S.ct.size && movedOut([...S.ct], el.dataset.v);

/* ---------- Feeding ---------- */
function feedPage() {
  const a = all(), info = new Map(a.map(p => [p.code, feedInfo(p)])), by = k => a.filter(p => info.get(p.code).k === k), due = by('due'), r = by(S.ft), tk = cTicked(S.ft === 'due' ? r : []);
  const lastCol = { k: 'last', l: 'Last fed', h: p => { const l = info.get(p.code).last; return l ? `${fmtDay(l.at)}${l.note ? `<br><span class="muted">${h(l.note)}</span>` : ''}` : '<span class="muted">Never logged</span>'; }, s: p => (info.get(p.code).last || {}).at || '' };
  const needCol = { k: 'need', l: 'Needs (N-P-K)', h: p => { const i = info.get(p.code), own = fertOf(p), m = own || fertMatch(i.need); return i.none ? '<span class="muted">None needed</span>' : `<strong>${h(i.need)}</strong>${m ? `<br><span class="muted">${own ? 'Its fertilizer' : 'Closest of yours'}: ${h(fertName(m))}</span>` : ''}`; }, s: p => info.get(p.code).need };
  const strengthCol = { k: 'strength', l: 'Strength', h: p => info.get(p.code).none ? '' : strengthHtml(p), s: strengthKey };      /* its own column, so a range of strengths reads by the rule: "Quarter → Half" */
  const seasonCol = { k: 'season', l: 'Season', h: p => info.get(p.code).season, s: p => p.fert_from_month || 0 }, everyCol = { k: 'every', l: 'Every (days)', r: 1, h: p => info.get(p.code).none ? '' : info.get(p.code).every, s: p => info.get(p.code).every }, nextCol = { k: 'next', l: 'Next feeding', h: p => info.get(p.code).next ? fmtDay(info.get(p.code).next) + (info.get(p.code).next.slice(0, 4) !== TODAY.slice(0, 4) ? ', ' + info.get(p.code).next.slice(0, 4) : '') : '', s: p => info.get(p.code).next || '9' };
  const cols = S.ft === 'due' ? [pcol, ccol, needCol, strengthCol, lastCol, { k: 'log', l: '', h: p => `<button type="button" class="btn" data-x="flog" data-v="${p.code}">Log</button>`, s: p => p.code }] : S.ft === 'recent' ? [pcol, ccol, lastCol, nextCol, needCol, strengthCol] : [pcol, ccol, seasonCol, everyCol, nextCol].concat(optCols([lastCol, needCol, strengthCol]));
  const label = { due: 'Due for fertilizer', recent: 'Fed recently', rest: 'Resting, out of season' }[S.ft];
  return careHead('When to feed each plant, and what you used', `<button type="button" class="btn big" data-x="fyours">Your fertilizers · ${ferts().length}</button>`)
    + `<div class="seg row" role="group">${tileBtn('ftile', 'due', due.length, 'Due', S.ft === 'due')}${tileBtn('ftile', 'recent', by('recent').length, 'Fed recently', S.ft === 'recent')}${tileBtn('ftile', 'rest', by('rest').length, 'Resting, out of season', S.ft === 'rest')}</div>
<div class="two"><section class="box" style="flex:1 1 0;min-width:0" aria-label="${label}"><div class="tools"><strong>${label} · ${r.length}</strong>${S.ft === 'due' ? tacts(tk.length, tbtn('Log fertilizer', 'data-x="flogticked"', tk.length)) : ''}<span class="gap"></span></div>
${tbl('feed' + S.ft, cols, r, S.ft === 'due' ? { tick: ctick, tickAll: ctickAll(r) } : { sort: S.ft === 'rest' ? 'next' : 'plant' }, `${S.ft === 'due' ? 'Nothing is due for fertilizer today.' : S.ft === 'recent' ? 'Nothing has been fed lately. A plant shows here from the day it is fed until its next feeding is due.' : 'Every plant is in its feeding season.'}`)}
${cfoot(r.length, S.ft === 'rest' ? 'A plant rests outside the months it grows; feeding it then does more harm than good.' : 'Each plant has its own season, its own gap between feedings and the N-P-K it needs.')}</section>${feedCal(a, info)}</div>`;
}
function feedCal(a, info) {
  const y = +S.fm.slice(0, 4), m = +S.fm.slice(5, 7), days = new Date(y, m, 0).getDate(), first = new Date(y, m - 1, 1).getDay(), dkey = d => `${S.fm}-${String(d).padStart(2, '0')}`;
  const dueOn = {}, fedOn = {}; for (const p of a) { const i = info.get(p.code); if (i.next && !i.none) (dueOn[i.next] = dueOn[i.next] || []).push(p); for (const c of P.care[p.code] || []) if (c.kind === 'feed') (fedOn[c.at] = fedOn[c.at] || []).push(p); }
  const grid = Array.from({ length: first }, () => '<span></span>').concat(Array.from({ length: days }, (_, k) => { const d = dkey(k + 1), nd = (dueOn[d] || []).length, nf = (fedOn[d] || []).length; return `<button type="button" class="cday${d === TODAY ? ' today' : ''}" data-x="fday" data-v="${d}" aria-pressed="${S.fday === d}" aria-label="${fmtDay(d)}${nd ? `, ${nd} due` : ''}${nf ? `, ${nf} fed` : ''}">${k + 1}${nd ? `<small>${nd} due</small>` : ''}${nf ? `<small>${nf} fed</small>` : ''}</button>`; })).join('');
  const dates = Object.keys(dueOn).sort().filter(d => d >= TODAY).slice(0, 10), list = `<dl class="facts" style="grid-template-columns:150px 1fr">${dates.map(d => `<dt>${fmtDay(d)}${d.slice(0, 4) !== TODAY.slice(0, 4) ? ', ' + d.slice(0, 4) : ''}</dt><dd>${plural(dueOn[d].length, 'plant')} due</dd>`).join('')}</dl>`;
  const dd = dueOn[S.fday] || [], df = fedOn[S.fday] || [], names = ps => ps.slice(0, 6).map(p => `<a href="#" data-open="${p.code}">${h(p.common_name)}</a>`).join(', ') + (ps.length > 6 ? ` and ${ps.length - 6} more` : '');
  return `<section class="panel" style="width:430px;flex-shrink:0" aria-label="Feeding calendar"><div style="display:flex;align-items:center;gap:8px"><h2 style="flex-grow:1">${S.flist ? 'Feedings coming up' : `${MONTHS[m - 1]} ${y}`}</h2>${S.flist ? '' : '<button type="button" class="btn" data-x="fmon" data-v="-1">Previous</button><button type="button" class="btn" data-x="fmon" data-v="1">Next</button>'}</div>
${S.flist ? (dates.length ? list : '<p class="muted">No feeding is due.</p>') : `<div class="cal head">${['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map(d => `<span>${d}</span>`).join('')}</div><div class="cal">${grid}</div>
<div><strong>${fmtDay(S.fday)}</strong><p style="margin:4px 0 0">${dd.length ? `Due: ${names(dd)}.` : 'Nothing is due on this day.'}${df.length ? ` Fed: ${names(df)}.` : ''}</p></div>`}
<div class="bar"><button type="button" class="btn" data-x="flist">${S.flist ? 'Show as a calendar' : 'Show as a list'}</button>${S.flist || S.fm === TODAY.slice(0, 7) ? '' : '<button type="button" class="btn" data-x="fmon" data-v="0">Today</button>'}</div></section>`;
}
X.ftile = el => { S.ft = el.dataset.v; S.ct.clear(); S.cshown = 25; render(); };
X.flog = el => feedDialog([el.dataset.v]);
X.flogdue = () => { const d = all().filter(p => feedInfo(p).k === 'due').map(p => p.code); if (d.length) feedDialog(d); };
X.flogticked = () => S.ct.size && feedDialog([...S.ct]);
X.fday = el => { S.fday = el.dataset.v; render(); };
X.flist = () => { S.flist = !S.flist; render(); };
X.fmon = el => { const v = +el.dataset.v; if (!v) { S.fm = TODAY.slice(0, 7); S.fday = TODAY; return render(); } const d = new Date(+S.fm.slice(0, 4), +S.fm.slice(5, 7) - 1 + v, 1); S.fm = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`; render(); };
X.fyours = () => { const body = () => `${ferts().length ? `<table class="grid" style="width:100%"><thead><tr><th scope="col" style="padding:8px 10px;text-align:left">Fertilizer</th><th scope="col" style="padding:8px 10px;text-align:left">N-P-K</th><th scope="col" style="padding:8px 10px;text-align:left">Plants on it</th><th scope="col"></th></tr></thead><tbody>${ferts().map(f => `<tr><td><div class="c"><strong>${h(f.name)}</strong>${testTag(f)}</div></td><td><div class="c">${f.n}-${f.p}-${f.k}</div></td><td><div class="c" style="text-align:left">${usedBy('fert_id', f.id).length}</div></td><td><div class="c"><button type="button" class="btn warn" data-x="fdel" data-v="${f.id}">Remove</button></div></td></tr>`).join('')}</tbody></table>` : '<p class="muted">None yet. Add the ones in your shed even before you use them.</p>'}
<h3>Add a fertilizer you have</h3><label class="fl">Its name<input class="inp" name="name" type="text" placeholder="Such as: Dyna-Gro Foliage-Pro"></label><div class="fields" style="grid-template-columns:1fr 1fr 1fr"><label class="fl">N (nitrogen)<input class="inp" name="n" type="number" min="0" step="0.1" placeholder="9"></label><label class="fl">P (phosphorus)<input class="inp" name="p" type="number" min="0" step="0.1" placeholder="3"></label><label class="fl">K (potassium)<input class="inp" name="k" type="number" min="0" step="0.1" placeholder="6"></label></div><p class="muted">Each plant is matched to the one whose N-P-K is closest in proportion to what it needs.</p>`;
  dialog('Your fertilizers', body(), 'Add it', fd => { const name = (fd.get('name') || '').trim(), n = +fd.get('n'), p = +fd.get('p'), k = +fd.get('k'); if (!name || [fd.get('n'), fd.get('p'), fd.get('k')].some(v => v === '') || [n, p, k].some(v => !(v >= 0))) { toast('It needs a name and its three N-P-K numbers.'); return false; }
    snap(); const L = ferts(); L.push({ id: nextId(L.map(f => f.id).filter(i => i < 9000)), name, n, p, k }); CACHE = null; save(); render(); toast(`${name} added to your fertilizers.`, true); }); };
X.fdel = el => { const n = usedBy('fert_id', +el.dataset.v).length; snap(); P.ferts = ferts().filter(f => f.id !== +el.dataset.v); CACHE = null; save(); $('#dlg').close(); render(); toast(n ? `Fertilizer removed. ${plural(n, 'plant')} now ${n === 1 ? 'has' : 'have'} no fertilizer set.` : 'Fertilizer removed.', true); };
