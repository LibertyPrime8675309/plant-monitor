/* ---------- the twelve parts that used to answer "That part is not in this test copy yet" (his word of November 30, after the review: "Lets fix this") ----------
   Print its label · Care cards · Compare two · Several at once · Plant-sitter sheet · the Propagation and breeding guide and "How to" · Edit how often · Set up the keys ·
   Watch changes live · a layout's 3D view and Light map. Each says, where it matters, what the working test cannot do that the app does. */

/* ----- 1 and 2. Print its label, and a group's care cards: Print labels, opened on that plant or that group ----- */
X.lbone = () => { const p = plant(S.code); if (!p) return; S.lb = Object.assign({}, S.lb, { what: 'plant', which: 'one', code: p.code, shown: 6 }); go('plants', { sub: 'Print labels', gname: null }); };
X.lbcards = () => { const g = curGroup(); if (!g) return; S.lb = Object.assign({}, S.lb, { what: 'card', which: 'group', group: g.name, shown: 6 }); go('plants', { sub: 'Print labels', gname: null }); };

/* ----- 3. Compare two photos of one plant, side by side ----- */
X.phcompare = () => {
  const p = plant(S.code), ph = (p && p.photos) || []; if (ph.length < 2) return toast('This plant has one photo. Add another to compare two.');
  const name = (x, j) => `${j + 1}. ${x.cap || 'No caption'}${x.at ? ' · ' + fmtShort(x.at) : ''}${j === 0 ? ' · main photo' : ''}`, b0 = Math.min(S.photo, ph.length - 1) || ph.length - 1;
  const side = (k, label, cur) => `<div style="flex:1 1 0;min-width:0;display:flex;flex-direction:column;gap:8px"><label class="fl">${label}<select class="inp" name="${k}">${ph.map((x, j) => `<option value="${j}"${j === cur ? ' selected' : ''}>${h(name(x, j))}</option>`).join('')}</select></label><img data-cmp="${k}" src="${h(src(ph[cur]))}" alt="${h(name(ph[cur], cur))}" style="width:100%;height:min(58vh,560px);object-fit:contain;background:var(--blank);border:1px solid var(--line);border-radius:6px"></div>`;
  dialog(`Compare two photos of ${h(p.common_name)}`, `<div style="display:flex;gap:16px">${side('a', 'On the left', 0)}${side('b', 'On the right', b0)}</div>`, 'Done', () => {}, (e, f) => { for (const k of ['a', 'b']) { const j = +f.elements[k].value, im = f.querySelector(`[data-cmp=${k}]`); im.src = src(ph[j]); im.alt = name(ph[j], j); } });
  $('#dlg').classList.add('wide');
};

/* ----- 4. Add several plants at once. The app checks each photo, groups the photos of one plant and fills the names in; the working test cannot look at pictures, so each photo starts as one plant and the names are typed. Nothing is added until "Add them". ----- */
const addModeSeg = cur => `<span class="seg"><button type="button" class="btn" data-x="addmode" data-v="one" aria-pressed="${cur === 'one'}">One plant</button><button type="button" class="btn" data-x="addmode" data-v="several" aria-pressed="${cur === 'several'}">Several at once</button></span>`;
X.addmode = el => { S.addm = el.dataset.v; render(); };
const sevState = () => S.sev || (S.sev = { rows: [], home: HOMES[0].id, area: Object.values(AREAS).find(a => a.homeId === HOMES[0].id).id, spot: '' });
function severalPage() {
  const v = sevState(), areas = Object.values(AREAS).filter(x => x.homeId === +v.home), ar = AREAS[v.area] && AREAS[v.area].homeId === +v.home ? AREAS[v.area] : areas[0]; v.area = ar.id; if (!ar.spots.some(s => String(s.id) === String(v.spot))) v.spot = '';
  const opt = (val, l, cur) => `<option value="${h(val)}"${String(val) === String(cur) ? ' selected' : ''}>${h(l)}</option>`;
  return `<header class="head">${openBtn()}<div class="t"><h1>Add a plant</h1><span>Several at once, checked before any is added</span></div>${addModeSeg('several')}</header>
<section class="panel"><div class="step"><b>1</b><div><h2>Photos</h2><div class="bar"><label class="btn pri">Choose photos<input type="file" accept="image/*" multiple data-xc="sevfiles" hidden></label><button type="button" class="btn" data-x="sevrow">Add a plant with no photo</button></div>
<p class="muted">In the app each photo is checked, the photos of one plant are grouped, and the names are filled in from the likeliest species. The working test cannot look at pictures: each photo starts as a plant of its own, and you type the names. Nothing is added until you press "Add them".</p></div></div></section>
<section class="panel"><div class="step"><b>2</b><div><h2>Check them · ${v.rows.length}</h2>${v.rows.length ? `<table class="sevtab"><thead><tr><th scope="col">Photos</th><th scope="col">Common name</th><th scope="col">Scientific name</th><th scope="col"><span class="sr">Buttons for the row</span></th></tr></thead><tbody>${v.rows.map((r, i) => `<tr><td><div class="prev">${r.photos.length ? r.photos.map((x, j) => `<figure><img src="${x.src}" alt="Photo ${j + 1} of plant ${i + 1}"></figure>`).join('') : '<span class="muted">No photo</span>'}</div></td>
<td><input class="inp" type="text" data-xi="sevset" data-i="${i}" data-k="name" value="${h(r.name)}" placeholder="Such as: Jade plant" aria-label="Common name of plant ${i + 1}"></td>
<td><input class="inp" type="text" list="pick-addsci" autocomplete="off" data-xi="sevset" data-i="${i}" data-k="sci" value="${h(r.sci)}" placeholder="Type to search the species list" aria-label="Scientific name of plant ${i + 1}"></td>
<td><div class="bar" style="flex-wrap:nowrap"><button type="button" class="btn" data-x="sevjoin" data-v="${i}"${i ? '' : ' disabled'} title="These photos are of the plant in the row above">Same plant as the row above</button><button type="button" class="btn warn" data-x="sevrm" data-v="${i}">Remove</button></div></td></tr>`).join('')}</tbody></table><datalist id="pick-addsci">${PICKS.scientific_name.options()}</datalist>` : '<p class="muted">No plants yet. Choose photos, or add a plant with no photo.</p>'}</div></div></section>
<section class="panel"><div class="step"><b>3</b><div><h2>Where they all go</h2><div class="fields"><label class="fl">Home<select class="inp" data-xc="sevwhere" data-k="home">${HOMES.map(x => opt(x.id, x.name, v.home)).join('')}</select></label><label class="fl">Room or area<select class="inp" data-xc="sevwhere" data-k="area">${areas.map(x => opt(x.id, x.name, ar.id)).join('')}</select></label><label class="fl">Spot<select class="inp" data-xc="sevwhere" data-k="spot">${opt('', 'No spot yet', v.spot)}${ar.spots.map(x => opt(x.id, x.name, v.spot)).join('')}</select></label></div>
<p class="muted">Each plant can be moved afterwards on its own page.</p></div></div></section>
<div class="bar"><button type="button" class="btn pri big" data-x="sevadd"${v.rows.length ? '' : ' disabled'}>Add them</button><button type="button" class="btn big" data-x="sevclear"${v.rows.length ? '' : ' disabled'}>Start again</button></div>`;
}
XC.sevfiles = async el => { const got = await takeFiles(el.files), v = sevState(); for (const x of got) v.rows.push({ photos: [x], name: '', sci: '' }); render(); if (!got.length) toast('None of those files is a picture.'); };
X.sevrow = () => { sevState().rows.push({ photos: [], name: '', sci: '' }); render(); };
XI.sevset = el => { const r = sevState().rows[+el.dataset.i]; if (r) r[el.dataset.k] = el.value; };
X.sevjoin = el => { const v = sevState(), i = +el.dataset.v; if (i < 1) return; const r = v.rows[i], up = v.rows[i - 1]; up.photos.push(...r.photos); if (!up.name.trim()) up.name = r.name; if (!up.sci.trim()) up.sci = r.sci; v.rows.splice(i, 1); render(); };
X.sevrm = el => { sevState().rows.splice(+el.dataset.v, 1); render(); };
X.sevclear = () => { S.sev = null; render(); };
XC.sevwhere = el => { const v = sevState(); v[el.dataset.k] = el.value; if (el.dataset.k !== 'spot') v.spot = ''; render(); };
X.sevadd = () => {
  const v = sevState(), miss = v.rows.findIndex(r => !r.name.trim());
  if (miss >= 0) { toast(`Give plant ${miss + 1} a common name first, or remove its row.`); const el = $(`[data-xi=sevset][data-i="${miss}"][data-k=name]`); if (el) el.focus(); return; }
  const ar = AREAS[v.area]; let max = Math.max(...BASE.concat(P.added).map(p => +p.code.slice(2))); const codes = [];
  snap();
  for (const r of v.rows) { const code = 'P-' + String(++max).padStart(3, '0'), sp = findSpecies(r.sci), gx = sp ? GEN_BY[sp.g.toLowerCase()] : findGenus(sciGenus(r.sci)); codes.push(code);
    P.added.push({ code, common_name: r.name.trim(), scientific_name: r.sci.trim() || null, genus: gx ? gx.name : null, family: gx ? gx.f : null, aliases: null, status: 'active', site: ar.site, area_id: ar.id, spot_id: v.spot ? +v.spot : null, home_id: ar.homeId, pot_id: null,
      photos: r.photos.map(x => ({ src: x.src, cap: '', at: TODAY })), thumb: r.photos[0] ? r.photos[0].thumb : null, water: {}, events: [{ at: TODAY, title: 'Record created', by: me(), kind: 'change' }], groups: [], requests: [], created_at: TODAY, updated_at: TODAY }); }
  CACHE = null; save(); S.sev = null; S.addm = 'one'; go('plants');
  toast(`${plural(codes.length, 'plant')} added: ${codes.length > 1 ? codes[0] + ' to ' + codes[codes.length - 1] : codes[0]}.` + (saveOk ? '' : ' This browser could not keep them.'), true);
};

/* ----- 5. A group's plant-sitter sheet: what to water on which day while he is away, and the cold nights in the forecast ----- */
X.gsitter = () => { const g = curGroup(); if (!g) return; S.gsit = { g: g.name, from: addDays(TODAY, 1), to: addDays(TODAY, 7), photos: true, note: '' }; S.toTop = true; render(); };
X.sitback = () => { S.gsit = null; S.toTop = true; render(); };
XC.sitset = el => { const v = S.gsit; if (!v) return; const k = el.dataset.k; v[k] = el.type === 'checkbox' ? el.checked : el.value; if (v.from && v.to && v.to < v.from) v[k === 'from' ? 'to' : 'from'] = v[k]; render(); };
const SIT_RAIN_IN = 0.25;
function sitterPage(g) {
  const v = S.gsit, ps = members(g), from = v.from || addDays(TODAY, 1), to = v.to || from, days = []; for (let d = from; d <= to && days.length < 31; d = addDays(d, 1)) days.push(d);
  const long = s => D(s).toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' }), box = '<span class="psbox" aria-hidden="true"></span>';
  const nights = nightsAhead().filter(n => n.date >= from && n.date <= to), lastNight = nightsAhead().slice(-1)[0];
  const cold = ps.map(p => [p, nights.filter(n => hurtAt(p, n.low))]).filter(x => x[1].length);
  const due = {}; for (const d of days) due[d] = [];
  for (const p of ps) { const w = waterInfo(p); let d = !w.next || w.next < from ? from : w.next; while (d <= to) { if (due[d]) due[d].push(p); d = addDays(d, Math.max(1, w.every)); } }
  const line = (p, extra) => `<li>${box}${v.photos ? (p.thumb ? `<img class="pspic" src="${h(p.thumb)}" alt="">` : '<span class="pspic"></span>') : ''}<span><strong>${h(p.common_name)}</strong> <span class="muted">${p.code}</span><small>${h(whereText(p))}${extra ? ' · ' + extra : ''}</small></span></li>`;
  const jobs = days.reduce((t, d) => t + due[d].length, 0);
  const sheet = `<article class="pssheet" aria-label="The sheet as it would print"><h2>Plant-sitter sheet</h2><p><strong>${long(from)}${to > from ? ' to ' + long(to) : ''}</strong> · group “${h(g.name)}” · ${plural(ps.length, 'plant')}</p>
${v.note.trim() ? `<p class="psmsg">${h(v.note.trim())}</p>` : ''}
<ul class="psintro"><li>Tick each box as you go. Water a plant on its day unless its soil is still wet a finger deep.</li><li>If at least ${RAIN(SIT_RAIN_IN)} of rain fell, the plants that are <strong>Outdoors</strong> (not on the porch) do not need watering that day.</li></ul>
<section><h3>Cold nights in the forecast</h3>${cold.length ? `<p>Before dark on the nights listed, move these plants inside or cover them.</p><ul class="pslist">${cold.map(([p, ns]) => line(p, `${ns.map(n => `${fmtDay(n.date)} (${n.low}°F)`).join(', ')} · harmed below ${p.temp_damage_below}°F${p.temp_lethal_below != null ? `, killed below ${p.temp_lethal_below}°F` : ''}`)).join('')}</ul>` : `<p class="muted">${nights.length ? `No cold nights for these plants in the forecast up to ${lastNight ? long(lastNight.date) : 'its last day'}.` : 'There is no forecast for these days yet.'}</p>`}${lastNight && to > lastNight.date ? `<p class="muted">The forecast ends on ${long(lastNight.date)}; later nights are not checked.</p>` : ''}</section>
${days.map(d => `<section class="psday"><h3>${long(d)}</h3>${due[d].length ? `<ul class="pslist">${due[d].map(p => { const w = waterInfo(p), why = (p.water || {}).why; return line(p, `water${why ? ': ' + h(why) : ''} · every ${plural(w.every, 'day')}`); }).join('')}</ul>` : '<p class="muted">Nothing to check today.</p>'}</section>`).join('')}</article>`;
  return `<div class="crumb">${openBtn()}${backLink(h(g.name), 'sitback')}<h1 style="font-size:30px">Plant-sitter sheet</h1><span>${jobs} ${jobs === 1 ? 'watering' : 'waterings'} over ${plural(days.length, 'day')}</span><span class="gap"></span><button type="button" class="btn big" data-x="sitshare">Share it by a link</button><button type="button" class="btn pri big" data-x="lbprint">Print</button></div>
<div class="two" style="align-items:flex-start"><section class="panel" style="width:360px;flex-shrink:0"><h2>What is on it</h2><label class="fl">Away from<input class="inp" type="date" data-xc="sitset" data-k="from" value="${from}" min="${TODAY}"></label><label class="fl">Back on<input class="inp" type="date" data-xc="sitset" data-k="to" value="${to}" min="${from}"></label>
<label style="display:flex;gap:10px;align-items:center;min-height:36px"><input type="checkbox" data-xc="sitset" data-k="photos"${v.photos ? ' checked' : ''}>A picture of each plant</label>
<label class="fl">A note for the sitter<textarea class="inp" rows="3" data-xc="sitset" data-k="note" placeholder="Such as: the hose is by the back door">${h(v.note)}</textarea></label>
<p class="muted">A day's waterings come from each plant's reminder and its last watering. The cold nights are the forecast's, for the plants that stand outside. In the app the sitter can open the sheet by a link and tick the boxes there; the working test shows how it prints. At most 31 days.</p></section>
<div style="flex:1 1 0;min-width:0">${sheet}</div></div>`;
}
X.sitshare = () => toast('The working test cannot make a link for someone else to open. In the app the link opens this sheet, and the sitter\'s ticks come back to you.');

/* ----- 6. The Propagation and breeding guide (the app's own words, from its guide.js), and "How to" on a propagation attempt ----- */
const GD = () => META.guide, GD_OF = { airlayer: 'gd-air-layering', bulb: 'gd-bulbs', division: 'gd-division', graft: 'gd-grafting', layer: 'gd-layering', leaf: 'gd-leaf', offset: 'gd-offsets', root: 'gd-root', seed: 'gd-seed', spores: 'gd-spores', stem: 'gd-stem', tissue: 'gd-tissue' };
function gdKeys(line) {                       /* which ways a plant's own propagation line is about: the app's own matching */
  let s = ' ' + String(line || '').toLowerCase() + ' '; const out = [], take = (id, re) => { if (re.test(s)) { out.push(id); s = s.replace(new RegExp(re.source, 'g'), ' '); } };
  take('gd-air-layering', /air[- ]?layer\w*/); take('gd-layering', /\blayer\w*/); take('gd-leaf', /\bleaf[- ]?cuttings?|\bleaves? (?:cuttings?|pieces?|sections?)/); take('gd-root', /\broot[- ]?cuttings?|\broot pieces?/);
  take('gd-tissue', /tissue culture|micropropagat\w*|\bin vitro\b/); take('gd-spores', /\bspores?\b/); take('gd-grafting', /\bgraft\w*|\bbudding\b/); take('gd-bulbs', /\b(?:bulbs?|bulbils?|bulblets?|corms?|tubers?|scaling|scales)\b/);
  take('gd-division', /\bdivi(?:sion|ding|de|ded)\b|\bsplit(?:ting)?\b|\bclumps?\b|\brhizomes?\b/); take('gd-offsets', /\b(?:offsets?|offshoots?|pups?|keikis?|plantlets?|runners?|stolons?|suckers?|slips?|babies|baby)\b/);
  take('gd-stem', /\bcuttings?\b|\bstem\b|\bnodes?\b/); take('gd-seed', /\bseeds?\b|\bsow\w*|\bseedlings?\b/); return out;
}
const gdText = t => h(t).replace(/\[\[(.+?)\]\]/g, (m, x) => typeof lenWords === 'function' ? lenWords(x) : x);      /* lengths are written [[2 to 4 in]] in the app's words */
let GDY = null;
const gdYours = () => { if (GDY && GDY.c === CACHE) return GDY.m; const m = {}; for (const p of all()) for (const ln of lines(p.propagation)) for (const k of gdKeys(ln)) (m[k] = m[k] || []).push([p, ln]); GDY = { c: CACHE, m }; return m; };
X.gdopen = () => go('discover', { sub: 'Library', gd: { tab: 'ways', sel: 'gd-stem', bsel: 'gd-genetics', from: 'lib' } });
X.gdhow = el => go('discover', { sub: 'Library', gd: { tab: 'ways', sel: GD_OF[el.dataset.v] || 'gd-stem', bsel: 'gd-genetics', from: 'prop' } });
X.gdback = () => { const f = S.gd && S.gd.from; if (f === 'prop') return go('plants', { sub: 'Propagation' }); S.gd = null; S.toTop = true; render(); };
X.gdtab = el => { S.gd.tab = el.dataset.v; render(); };
X.gdsel = el => { if (GD().titles[el.dataset.v] && !GD().methods.some(m => m.id === el.dataset.v)) { S.gd.tab = 'breed'; S.gd.bsel = el.dataset.v; } else { S.gd.tab = 'ways'; S.gd.sel = el.dataset.v; } render(); };
function guidePage() {
  const G = GD(), v = S.gd, t = v.tab, Y = gdYours();
  const head = pageHead('Propagation and breeding guide', 'How new plants are made, step by step', '', backLink(v.from === 'prop' ? 'Propagation' : 'Library', 'gdback'))
    + ctab('gdtab', t, [['ways', `Ways to propagate · ${G.methods.length}`], ['breed', `Breeding · ${G.breeding.length}`], null, ['choose', 'Which way to choose'], ['rules', 'Ground rules'], ['mother', 'A mother plant']]);
  const steps = m => `<${m.ordered ? 'ol' : 'ul'} class="gdsteps">${m.steps.map(s => `<li>${gdText(s)}</li>`).join('')}</${m.ordered ? 'ol' : 'ul'}>`;
  if (t === 'ways' || t === 'breed') {
    const list = t === 'ways' ? G.methods : G.breeding, key = t === 'ways' ? 'sel' : 'bsel', sel = list.find(m => m.id === v[key]) || list[0], yours = Y[sel.id] || [];
    const cols = [{ k: 'title', l: t === 'ways' ? 'Way' : 'Subject', h: m => `<a href="#" data-x="gdsel" data-v="${m.id}"><strong>${h(m.title)}</strong></a>`, s: m => list.indexOf(m) }]
      .concat(t === 'ways' ? [{ k: 'good', l: 'Good for', h: m => gdText(m.good || ''), s: m => (m.good || '').toLowerCase() }, { k: 'yours', l: 'Your plants that name it', h: m => String((Y[m.id] || []).length), s: m => (Y[m.id] || []).length }] : [{ k: 'n', l: 'Points', h: m => String(m.steps.length), s: m => m.steps.length }]);
    return head + `<div class="two"><section class="box" style="flex:1 1 0;min-width:0" aria-label="${t === 'ways' ? 'Ways to propagate' : 'Breeding'}">${tbl('gd' + t, cols, list, { row: m => m.id === sel.id ? 'class="on"' : '' })}<div class="foot"><span>The words are the app's own guide. ${t === 'ways' ? '"Your plants that name it" counts the plants whose own Propagation line names that way.' : ''}</span></div></section>
<section class="panel" style="width:min(620px,46%);flex-shrink:0"><h2>${h(sel.title)}</h2>${sel.what ? `<p>${gdText(sel.what)}</p>` : ''}${sel.good ? `<dl class="facts">${row('Good for', gdText(sel.good))}</dl>` : ''}<h3 class="gdh">${sel.ordered ? 'Step by step' : 'What to know'}</h3>${steps(sel)}${(sel.tips || []).length ? `<h3 class="gdh">Tips</h3><ul class="gdsteps">${sel.tips.map(x => `<li>${gdText(x)}</li>`).join('')}</ul>` : ''}
${t === 'ways' ? `<h3 class="gdh">Your plants that name it · ${yours.length}</h3>${yours.length ? `<ul class="gdyours">${yours.slice(0, 12).map(([p, ln]) => `<li><a href="#" data-open="${p.code}"><strong>${h(p.common_name)}</strong></a> <span class="muted">${p.code}</span><small>${h(ln)}</small></li>`).join('')}</ul>${yours.length > 12 ? `<p class="muted">And ${yours.length - 12} more.</p>` : ''}` : '<p class="muted">None of your plants names this way in its Propagation line.</p>'}` : ''}</section></div>`;
  }
  if (t === 'choose') {
    const cols = [{ k: 'goal', l: 'What you want', h: g => `<strong>${gdText(g[0])}</strong>`, s: g => G.goals.indexOf(g) }, { k: 'ways', l: 'Ways that suit', h: g => g[1].map(id => `<a href="#" data-x="gdsel" data-v="${id}">${h(G.titles[id] || id)}</a>`).join(', '), s: g => g[1].length }];
    return head + `<section class="box" aria-label="Which way to choose">${tbl('gdchoose', cols, G.goals, {})}<div class="foot"><span>A way's name opens its steps.</span></div></section>`;
  }
  const items = t === 'rules' ? G.rules : G.mother;
  return head + `<section class="panel" style="max-width:900px"><h2>${t === 'rules' ? 'Ground rules for every way' : 'Keeping a mother plant'}</h2><ul class="gdsteps">${items.map(x => `<li>${gdText(x)}</li>`).join('')}</ul></section>`;
}

/* ----- 7. Shopping › Stores: how often the stores are checked ----- */
const shopHours = () => P.shopHours != null ? +P.shopHours : META.shop.hours;
const SHOP_EVERY = [[0, 'Never by itself'], [6, 'Every 6 hours'], [12, 'Every 12 hours'], [24, 'Once a day'], [72, 'Every 3 days'], [168, 'Once a week']];
const shopEveryWords = () => { const n = shopHours(); return !n ? 'In the app they would not be checked by themselves (you chose "Never by itself")' : `In the app they are checked ${(SHOP_EVERY.find(x => x[0] === n) || [0, 'every ' + n + ' hours'])[1].toLowerCase()}`; };
X.shophours = () => dialog('Edit how often the stores are checked', `<label class="fl">Check the stores<select class="inp" name="n">${opts(SHOP_EVERY, shopHours())}</select></label><p class="muted" style="margin:0">Each check asks every store that is switched on for the things you are watching. "Check the stores now" still works when this is off. The working test keeps your choice but checks no store.</p>`, 'Save', fd => { snap(); P.shopHours = +fd.get('n'); save(); render(); toast('Saved.', true); });

/* ----- 8. Identify › Second opinions: the two keys ----- */
const idKeys = () => P.idkeys || {};
const idKeyRows = () => { const k = idKeys(); return row('Pl@ntNet', k.plantnet ? `Set up (key ending ${h(k.plantnet)})` : 'Not set up', 'Free for up to 500 pictures a day.') + row('Claude', k.claude ? `Set up (key ending ${h(k.claude)})` : 'Not set up', 'About a cent or two per picture.'); };
X.idkeys = () => { const k = idKeys(); dialog('Set up the keys', `<label class="fl">Pl@ntNet API key<input class="inp" type="password" name="plantnet" autocomplete="off" spellcheck="false" placeholder="${k.plantnet ? 'Saved, ending ' + h(k.plantnet) + '. Leave empty to keep it.' : ''}"><small class="muted">Free: sign in at my.plantnet.org, open "My account", then "Settings", and copy the API key.</small></label>
<label class="fl">Claude API key<input class="inp" type="password" name="claude" autocomplete="off" spellcheck="false" placeholder="${k.claude ? 'Saved, ending ' + h(k.claude) + '. Leave empty to keep it.' : ''}"><small class="muted">From console.anthropic.com, under "API keys". Each picture sent costs about a cent or two.</small></label>
${k.plantnet || k.claude ? '<label style="display:flex;gap:10px;align-items:center;min-height:36px"><input type="checkbox" name="forget">Forget the saved keys</label>' : ''}
<p class="muted" style="margin:0"><strong>Working test:</strong> only the last four characters of a key are kept, to show it as set up. No picture is ever sent anywhere from here, so type any made-up key to try it.</p>`, 'Save', fd => {
    const pn = String(fd.get('plantnet') || '').trim(), cl = String(fd.get('claude') || '').trim(), n = Object.assign({}, idKeys()); if (fd.get('forget')) { delete n.plantnet; delete n.claude; }
    if (pn) n.plantnet = pn.slice(-4); if (cl) n.claude = cl.slice(-4); snap(); P.idkeys = n; save(); render(); toast(n.plantnet || n.claude ? 'Keys saved.' : 'No key is set up.', true); }); };

/* ----- 9. Logs: watch changes live. The app shows each audit-log line at the foot of the screen as it is written; the working test shows the changes made in this page, as they are made. ----- */
S.dbgl = [];
const dbgBox = document.createElement('div'); dbgBox.id = 'dbg'; dbgBox.hidden = true; dbgBox.setAttribute('role', 'log'); dbgBox.setAttribute('aria-label', 'Changes as they happen'); document.body.appendChild(dbgBox);
function dbgDraw() {
  dbgBox.hidden = !UI.dbg; if (!UI.dbg) return;
  const L = S.dbgl, show = L.slice(-4).reverse();
  dbgBox.innerHTML = `<div class="dbgh"><strong>Changes as they happen · ${L.length}</strong><span class="muted">The working test shows the changes made in this page; the app shows every audit-log line.</span><span class="gap"></span><button type="button" class="btn" data-x="dbgclear"${L.length ? '' : ' disabled'}>Clear</button><button type="button" class="btn" data-x="dbgtoggle">Close</button></div>`
    + (show.length ? `<ol reversed>${show.map(x => `<li><span class="muted">${x.t}</span> <strong>${h(x.who)}</strong> · ${h(x.page)} · ${h(x.msg)}</li>`).join('')}</ol>` : '<p class="muted">Nothing yet. Water a plant, edit a detail or move something, and its line appears here.</p>');
}
X.dbgtoggle = () => { UI.dbg = !UI.dbg; saveUi(); dbgDraw(); render(); };
X.dbgclear = () => { S.dbgl = []; dbgDraw(); };
{ const toast0 = toast; toast = function (msg, undoable) { if (undoable) { S.dbgl.push({ t: new Date().toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit', second: '2-digit' }), who: me(), page: pageName(), msg: String(msg) }); if (S.dbgl.length > 200) S.dbgl.shift(); if (UI.dbg) dbgDraw(); } return toast0(msg, undoable); }; }

/* ----- 10. A layout in three dimensions: drawn from a corner above, each thing a box (a round pot a drum), the levels as boards on four posts, the floor and the two walls behind. Turned and tilted with the buttons; things are chosen here and moved in the other views. ----- */
const LY3 = { az: -35, el: 30 };
const lyAzWord = az => az <= -50 ? 'the left' : az <= -15 ? 'the front left' : az < 15 ? 'the front' : az < 50 ? 'the front right' : 'the right';
X.ly3turn = el => { const st = S.ly; st.az = Math.max(-75, Math.min(75, (st.az == null ? LY3.az : st.az) + +el.dataset.v)); render(); };
X.ly3tilt = el => { const st = S.ly; st.el = Math.max(10, Math.min(80, (st.el == null ? LY3.el : st.el) + +el.dataset.v)); render(); };
function ly3d(L) {
  const st = S.ly, azd = st.az == null ? LY3.az : st.az, eld = st.el == null ? LY3.el : st.el, az = azd * Math.PI / 180, el = eld * Math.PI / 180, ca = Math.cos(az), sa = Math.sin(az), se = Math.sin(el), ce = Math.cos(el);
  const E = lyExt(L, false), cx = L.w / 2, cy = L.d / 2, F = lyFindings(L), state = new Map(); for (const f of F) for (const id of f.ids) if (state.get(id) !== 'hard') state.set(id, f.hard ? 'hard' : 'soft');
  const pr = (x, y, z) => { const X1 = (x - cx) * ca - (y - cy) * sa, Y1 = (x - cx) * sa + (y - cy) * ca; return [X1, Y1 * se - z * ce]; };      /* y runs from the back wall toward you; z is up */
  const x0 = -E.l, x1 = L.w + E.r, y1 = L.d + E.f, corners = []; for (const x of [x0, x1]) for (const y of [0, y1]) for (const z of [0, L.h]) corners.push(pr(x, y, z));
  const minX = Math.min(...corners.map(c => c[0])), maxX = Math.max(...corners.map(c => c[0])), minY = Math.min(...corners.map(c => c[1])), maxY = Math.max(...corners.map(c => c[1]));
  const s = Math.min(700 / (maxX - minX), 520 / (maxY - minY)) * st.zoom, pad = 26, W = (maxX - minX) * s + pad * 2, H = (maxY - minY) * s + pad * 2;
  const pt = (x, y, z) => { const p = pr(x, y, z); return `${r1((p[0] - minX) * s + pad)},${r1((p[1] - minY) * s + pad)}`; }, poly = (pts, attrs) => `<polygon points="${pts.join(' ')}" ${attrs}/>`;
  const farX = sa > 0 ? x0 : x1;               /* the side wall that is behind everything from where you look */
  let out = poly([pt(x0, 0, 0), pt(x1, 0, 0), pt(x1, y1, 0), pt(x0, y1, 0)], 'fill="#eef2f0" stroke="#7b8d97" stroke-width="1.2"')
    + poly([pt(x0, 0, 0), pt(x1, 0, 0), pt(x1, 0, L.h), pt(x0, 0, L.h)], 'fill="#f7f9f8" stroke="#7b8d97" stroke-width="1.2"') + poly([pt(farX, 0, 0), pt(farX, y1, 0), pt(farX, y1, L.h), pt(farX, 0, L.h)], 'fill="#f1f4f2" stroke="#7b8d97" stroke-width="1.2"');
  const items = L.items.slice(), n = items.length, before = items.map(() => new Set()), sepd = (a, b) => {      /* is a behind b? any flat gap between two boxes settles it: the one on the far side of the gap is drawn first */
    if (a.y + a.d <= b.y + LE) return 1; if (b.y + b.d <= a.y + LE) return -1; if (a.z + a.h <= b.z + LE) return 1; if (b.z + b.h <= a.z + LE) return -1;
    if (a.x + a.w <= b.x + LE) return sa > 0 ? 1 : -1; if (b.x + b.w <= a.x + LE) return sa > 0 ? -1 : 1; return 0; };
  for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) { const r = sepd(items[i], items[j]); if (r > 0) before[j].add(i); else if (r < 0) before[i].add(j); }
  const depth = it => (it.x + it.w / 2 - cx) * sa * ce + (it.y + it.d / 2 - cy) * ca * ce + (it.z + it.h / 2) * se, order = [], left = new Set(items.map((_, i) => i));
  while (left.size) { let pick = [...left].filter(i => ![...before[i]].some(j => left.has(j))); if (!pick.length) pick = [...left]; pick.sort((a, b) => depth(items[a]) - depth(items[b])); order.push(pick[0]); left.delete(pick[0]); }
  const boards = items.filter(i => i.kind === 'shelf'), posts = boards.length && L.pid > 0 ? (() => { const bx0 = Math.min(...boards.map(b => b.x)), bx1 = Math.max(...boards.map(b => b.x + b.w)), by0 = Math.min(...boards.map(b => b.y)), by1 = Math.max(...boards.map(b => b.y + b.d)), top = Math.max(...boards.map(b => b.z + b.h)); return [[bx0, by0], [bx1, by0], [bx0, by1], [bx1, by1]].map(([x, y]) => ({ x, y, top, back: y === by0 })); })() : [];
  const post = p => `<line x1="${pt(p.x, p.y, 0).split(',')[0]}" y1="${pt(p.x, p.y, 0).split(',')[1]}" x2="${pt(p.x, p.y, p.top).split(',')[0]}" y2="${pt(p.x, p.y, p.top).split(',')[1]}" stroke="#3b4b54" stroke-width="3" stroke-linecap="round"/>`;
  out += posts.filter(p => p.back).map(post).join('');
  const shade = { shelf: ['#c9d3ce', '#9aa9a3', '#84958e'], plant: ['#dff0e3', '#b9dcc3', '#9fcbac'], light: ['#f8ebc6', '#f3dfae', '#e6cc8a'], other: ['#edf1ef', '#dde5e1', '#c8d2cd'] };
  let label = '';
  for (const i of order) { const it = items[i], c = shade[it.kind] || shade.other, sel = st.sel === it.id, fs = state.get(it.id), stroke = sel ? '#1b4b72' : fs === 'hard' ? '#87291e' : fs === 'soft' ? '#6a4600' : '#3b4b54', sw = sel ? 3 : fs ? 2 : 1, a = `stroke="${stroke}" stroke-width="${sw}" stroke-linejoin="round"`;
    const X0 = it.x, X1 = it.x + it.w, Y0 = it.y, Y1 = it.y + it.d, Z0 = it.z, Z1 = it.z + Math.max(it.h, 0.2); let g = '';
    if (isRound(it) && it.kind !== 'shelf') { const r = Math.min(it.w, it.d) / 2 * s, [bx, by] = pt(it.x + it.w / 2, it.y + it.d / 2, Z0).split(',').map(Number), ty = +pt(it.x + it.w / 2, it.y + it.d / 2, Z1).split(',')[1], ry = r1(r * se);
      g = `<path d="M${r1(bx - r)},${ty} L${r1(bx - r)},${by} A${r1(r)},${ry} 0 0 0 ${r1(bx + r)},${by} L${r1(bx + r)},${ty} Z" fill="${c[1]}" ${a}/><ellipse cx="${bx}" cy="${ty}" rx="${r1(r)}" ry="${ry}" fill="${c[0]}" ${a}/>`; }
    else { const sx = sa > 0 ? X1 : X0;
      g = poly([pt(sx, Y0, Z0), pt(sx, Y1, Z0), pt(sx, Y1, Z1), pt(sx, Y0, Z1)], `fill="${c[2]}" ${a}`) + poly([pt(X0, Y1, Z0), pt(X1, Y1, Z0), pt(X1, Y1, Z1), pt(X0, Y1, Z1)], `fill="${c[1]}" ${a}`) + poly([pt(X0, Y0, Z1), pt(X1, Y0, Z1), pt(X1, Y1, Z1), pt(X0, Y1, Z1)], `fill="${c[0]}" ${a}`); }
    const [lx, ly] = pt(it.x + it.w / 2, it.y + it.d / 2, Z1).split(',').map(Number);
    if (it.kind !== 'shelf') g += `<text x="${lx}" y="${ly + 5}" text-anchor="middle" font-size="13" font-weight="700" fill="#15222b" style="pointer-events:none">${lyNo(L, it)}${fs === 'hard' ? ' ✗' : fs === 'soft' ? ' !' : ''}</text>`;
    if (sel) label = `<text x="${lx}" y="${ly - 12}" text-anchor="middle" font-size="15" font-weight="700" fill="#15222b" stroke="#fff" stroke-width="4" paint-order="stroke" style="pointer-events:none">${h(it.name)}</text>`;
    out += `<g data-x="lysel" data-v="${it.id}" tabindex="0" role="button" aria-label="${h(it.name)}" style="cursor:pointer">${g}</g>`; }
  out += posts.filter(p => !p.back).map(post).join('') + label;
  return `<figure><figcaption>3D · seen from ${lyAzWord(azd)}, ${eld >= 55 ? 'from high above' : eld <= 20 ? 'from low down' : 'from above'}</figcaption><div class="bar"><button type="button" class="btn" data-x="ly3turn" data-v="-15"${azd <= -75 ? ' disabled' : ''}>Look from further left</button><button type="button" class="btn" data-x="ly3turn" data-v="15"${azd >= 75 ? ' disabled' : ''}>Look from further right</button><button type="button" class="btn" data-x="ly3tilt" data-v="10"${eld >= 80 ? ' disabled' : ''}>Look from higher</button><button type="button" class="btn" data-x="ly3tilt" data-v="-10"${eld <= 10 ? ' disabled' : ''}>Look from lower</button></div>
<svg class="lysvg" data-lyview="3d" width="${r1(W)}" height="${r1(H)}" viewBox="0 0 ${r1(W)} ${r1(H)}" role="img" aria-label="The layout in three dimensions, seen from ${lyAzWord(azd)}">${out}</svg><span class="muted">Choose a thing to see what it is. Things are moved in Front and Top. The numbers are the ones in the Things list.</span></figure>`;
}

/* ----- 11. A layout's light map: the daily light a plant would get with its top at one height, as yellow squares with numbers over the Top view ----- */
const LY_LBANDS = [[0, 'under 1'], [1, '1 → 3'], [3, '3 → 6'], [6, '6 → 12'], [12, '12 → 20'], [20, '≥20']], LY_LCOL = ['#fbf8ea', '#f8efc4', '#f3e195', '#ecd067', '#e2bb3a', '#d3a512'];
const lyLband = v => { let b = 0; LY_LBANDS.forEach(([lo], i) => { if (v >= lo) b = i; }); return b; };
const lyHasLight = L => L.items.some(b => b.kind === 'light' && (b.pts || []).length);
function lyLightAt(L, x, y, z) { const probe = { id: null, kind: 'probe', x, y, z, w: 0, d: 0, h: 0 }; let t = 0; for (const li of L.items) if (li.kind === 'light') { const o = lyLightOn(L, probe, li); if (o && !o.nofig && !o.by) t += o.dli; } return t; }
function lyLmapZ(L, lvl) {                    /* the height it is worked out at: the chosen plant's top; else the height typed; else the average top of the plants on the level shown; else 6 in above it */
  const sel = S.ly && L.items.find(i => i.id === S.ly.sel); if (sel && sel.kind === 'plant') return { z: sel.z + sel.h, why: `the top of ${sel.name}` };
  if (S.ly && S.ly.lmz > 0) return { z: +S.ly.lmz, why: 'the height you typed' };
  const b = lvl ? L.items.find(i => i.id === lvl) : null, base = b ? b.z + b.h : 0, nm = b ? b.name.replace(/ \((bottom|top)\)/, '') : 'the floor', on = L.items.filter(i => i.kind === 'plant' && ((lyUnder(L, i) || { id: 0 }).id === (lvl || 0)));
  return on.length ? { z: r1(on.reduce((t, i) => t + i.z + i.h, 0) / on.length), why: `the average top of the ${on.length === 1 ? 'plant' : on.length + ' plants'} on ${nm}` } : { z: base + 6, why: `${LEN(6)} above ${nm}` };
}
function lyLmap(L, s, lvl) {                  /* squares about 28 pixels across, so each can hold its number; a larger drawing has finer squares */
  const { z } = lyLmapZ(L, lvl), cell = Math.max(1, Math.ceil(28 / s)), nx = Math.ceil(L.w / cell), ny = Math.ceil(L.d / cell); let g = '', max = 0;
  for (let i = 0; i < nx; i++) for (let j = 0; j < ny; j++) { const x = i * cell, y = j * cell, w = Math.min(cell, L.w - x), d = Math.min(cell, L.d - y), v = lyLightAt(L, x + w / 2, y + d / 2, z); max = Math.max(max, v);
    g += `<rect x="${r1(x * s)}" y="${r1(y * s)}" width="${r1(w * s)}" height="${r1(d * s)}" fill="${LY_LCOL[lyLband(v)]}"/>${w * s >= 22 && d * s >= 16 ? `<text x="${r1((x + w / 2) * s)}" y="${r1((y + d / 2) * s + 4)}" text-anchor="middle" font-size="12" fill="#3b4b54">${v >= 10 ? Math.round(v) : r1(v)}</text>` : ''}`; }
  return { g: `<g class="lmap" style="pointer-events:none">${g}</g>`, max, cell };
}
function lyLmapKey(L, lvl, s) {
  const { z, why } = lyLmapZ(L, lvl), M = lyLmap(L, s, lvl);
  return `<div class="lmkey"><p><strong>The light map</strong> is the daily light (mol/m² a day) a plant would get with its top ${LEN(r1(z))} off the floor: ${h(why)}. Each square is ${LEN(M.cell)} across. Deeper yellow is more light, and the numbers say how much. The most here is about ${r1(M.max)}.${lyHasLight(L) ? '' : ' <strong>No light with maker\'s figures is drawn on this layout, so the map is empty.</strong>'} Daylight from windows is not counted in the working test.</p>
<label class="fl" style="max-width:340px">Height of the map, off the floor (in)<input class="inp" type="number" min="0" step="0.5" data-xc="lylmz" value="${S.ly.lmz > 0 ? S.ly.lmz : ''}" placeholder="Automatic: ${r1(z)}"></label><ul>${LY_LBANDS.map(([, w], i) => `<li><span style="background:${LY_LCOL[i]}"></span>${w}</li>`).join('')}</ul></div>`;
}
XC.lylmz = el => { S.ly.lmz = +el.value > 0 ? +el.value : null; render(); };
XC.lylmap = el => { S.ly.lmap = el.checked; if (el.checked && S.ly.view === 'front') S.ly.view = 'both'; render(); };
dbgDraw();      /* open again after a reload, if it was left open */
