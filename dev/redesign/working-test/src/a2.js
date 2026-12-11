/* ---------- a plant's page ---------- */
const row0 = (k, v, small) => v || small ? `<dt>${k}</dt><dd>${v || ''}${small ? `<small>${small}</small>` : ''}</dd>` : '';
const row = (k, v, small) => { if (!v) return row0(unitLabel(k), v, small); const p = unitPair(k, String(v)); return row0(p[0], p[1], small); };      /* a fact whose label carries °F or inches follows Display's units */
const ul = s => { const l = lines(s); return l.length ? `<ul>${l.map(x => `<li>${h(x)}</li>`).join('')}</ul>` : ''; };
function feedWords(p, noStrength) {
  const bits = [];
  if (p.fert_strength && !noStrength) bits.push(p.fert_strength_to === 'None' || p.fert_strength_from === 'None' && !p.fert_strength_to ? 'None needed' : `${strengthMark(p)} strength`);
  if (p.fert_every_days) bits.push(p.fert_every_days % 7 === 0 ? `every ${p.fert_every_days / 7 === 1 ? 'week' : p.fert_every_days / 7 + ' weeks'}` : `every ${p.fert_every_days} days`);
  if (p.fert_from_month && p.fert_to_month) bits.push(`${MONTHS[p.fert_from_month - 1]} to ${MONTHS[p.fert_to_month - 1]}`);
  const s = bits.join(', '); return s ? s[0].toUpperCase() + s.slice(1) : '';
}
function ctx(p) { let list = rows().map(x => x.code); if (!list.includes(p.code)) list = all().slice().sort((a, b) => (a.common_name || '').localeCompare(b.common_name || '')).map(x => x.code); return list; }
function plantHead(p, editing) {
  const w = waterInfo(p), tn = tonight(p), ph = p.photos || [], i = Math.min(S.photo, Math.max(ph.length - 1, 0));
  const wl = w.k === 'none' ? `none logged yet. About every ${w.every} days at this time of year.` : w.k === 'over' ? `<strong class="late">${w.t}</strong>, due ${fmtDay(w.next)}. About every ${w.every} days.` : w.k === 'today' ? `<strong>due today.</strong> About every ${w.every} days.` : `next check ${fmtDay(w.next)}. About every ${w.every} days.`;
  const dmg = p.temp_damage_below;
  const tl = p.site === 'Indoors' ? `it is indoors, so ${UI.low}°F outside does not reach it.` : tn.k === 'risk' ? `<strong>${UI.low}°F. ${tn.t === 'Move in' ? 'Move it in' : tn.t === 'Cover' ? 'Cover it' : 'Cover or move it'}.</strong> It is damaged below ${dmg}°F${p.temp_lethal_below != null ? ` and may die below ${p.temp_lethal_below}°F` : ''}.` : `fine at ${UI.low}°F.${dmg != null ? ` Damaged below ${dmg}°F.` : ''}`;
  if (editing) return `<div class="hero mini"><div class="pics">${ph.length ? `<img class="big" src="${h(src(ph[0]))}" alt="">` : '<span class="noimg"></span>'}</div><div class="info"><h1>${h(p.common_name)}</h1>${p.scientific_name ? `<span class="sci">${h(p.scientific_name)}</span>` : ''}<div class="tags">${hmark(p.health_rating)}${p.winter_plan ? `<span class="tag">${h(p.winter_plan)}</span>` : ''}${p.plant_type ? `<span class="tag">${h(p.plant_type)}</span>` : ''}<span class="tag">${h(p.code)}</span></div></div></div>`;
  return `<div class="hero"><div class="pics">${ph.length ? `<img class="big" src="${h(src(ph[i]))}" alt="${h(ph[i].cap || p.common_name)}">` : '<span class="noimg"></span>'}
${ph.length > 1 ? `<div class="strip">${ph.slice(0, 6).map((x, j) => `<button type="button" data-photo="${j}" aria-pressed="${j === i}" aria-label="Show photo ${j + 1}"><img loading="lazy" src="${h(src(x))}" alt=""></button>`).join('')}</div>` : ''}</div>
<div class="info"><h1>${h(p.common_name)}</h1>${p.scientific_name ? `<span class="sci">${h(p.scientific_name)}</span>` : ''}
<div class="tags">${hmark(p.health_rating)}${p.winter_plan ? `<span class="tag">${h(p.winter_plan)}</span>` : ''}${p.plant_type ? `<span class="tag">${h(p.plant_type)}</span>` : ''}<span class="tag">${h(p.code)}</span></div>
${editing ? '' : `<div class="statusrow"><p class="status">Water: ${wl}</p><p class="status${tn.k === 'risk' ? ' bad' : ''}">${tn.k === 'risk' ? svg(IC.warn, 18) + ' ' : ''}Tonight: ${tl}</p></div>
<div class="acts"><button type="button" class="btn pri" data-pa="water">Watered today</button><button type="button" class="btn" data-pa="moist">Still moist</button><button type="button" class="btn" data-pa="feed">Log feeding</button>
<label class="btn">Add photos<input type="file" accept="image/*" multiple data-addphotos hidden></label><button type="button" class="btn" data-pa="edit">Edit details</button>
<span class="popwrap"><button type="button" class="btn" data-pop="more" aria-expanded="${S.pop === 'more'}">More</button>${S.pop === 'more' ? `<div class="pop"><button type="button" class="mi" data-pa="looked">Looked over today</button><button type="button" class="mi" data-pa="move">Move it</button><button type="button" class="mi" data-pa="group">Add to a group</button><button type="button" class="mi" data-pa="other">Log other care</button><button type="button" class="mi" data-x="lbone">Print its label</button><button type="button" class="mi warn" data-pa="archive">Archive this plant</button></div>` : ''}</span></div>`}</div></div>`;
}
function plantPage() {
  const p = plant(S.code); if (!p) return `<header class="head">${openBtn()}<div class="t"><h1>Plant not found</h1></div><button type="button" class="btn" data-go="plants">Back to Plants</button></header>`;
  const list = ctx(p), i = list.indexOf(p.code), prev = list[i - 1], next = list[i + 1], ph = p.photos || [];
  const tabs = [['overview', 'Overview'], ['care', 'Care and history'], ['about', 'About'], ['photos', 'Photos · ' + ph.length]];
  const sortName = UI.sort === 'plant' ? 'name' : COLS[UI.sort][0].toLowerCase();
  return `<div class="crumb">${openBtn()}<a class="back" href="#" data-go="plants">${svg(IC.back, 20)}Plants</a><span class="muted">${i + 1} of ${list.length}, by ${sortName}</span><span class="gap"></span>
<button type="button" class="btn" data-open="${prev || ''}"${prev ? '' : ' disabled'}>Previous</button><button type="button" class="btn" data-open="${next || ''}"${next ? '' : ' disabled'}>${next ? 'Next: ' + h(plant(next).common_name) : 'Next'}</button></div>
${plantHead(p)}
<div class="tabs" role="tablist">${tabs.map(([k, l]) => `<button type="button" role="tab" data-tab="${k}" aria-selected="${S.tab === k}">${l}</button>`).join('')}</div>
${S.tab === 'care' ? tabCare(p) : S.tab === 'about' ? tabAbout(p) : S.tab === 'photos' ? tabPhotos(p) : tabOverview(p)}`;
}
function tabOverview(p) {
  const a = areaOf(p), w = waterInfo(p), rq = openReqs(p);
  const missing = [['pot_size', 'pot size'], ['height_in', 'height'], ['soil_medium', 'potting mix'], ['acquired_on', 'date acquired'], ['container', 'container'], ['winter_plan', 'winter plan']].filter(([k]) => k === 'container' ? !p.container && !p.container_note : p[k] == null || p[k] === '').map(x => x[1]);
  return `<div class="cols">
${rq.length ? `<section class="panel" style="border-color:var(--ochre);background:var(--ochre-soft)"><h2>Needed from you</h2>${rq.map(r => `<p>${h(r.text)}</p><div><button type="button" class="btn" data-req="${r.id}">Mark as done</button></div>`).join('')}</section>` : ''}
<section class="panel"><h2>Health</h2><div>${hmark(p.health_rating)}${P.looked[p.code] ? ` <span class="muted">Looked over ${fmtShort(P.looked[p.code])}</span>` : ''}</div>${p.health_summary ? `<p>${h(p.health_summary)}</p>` : '<p class="muted">Nothing written yet.</p>'}${p.health_steps ? `<h3>What to do</h3>${ul(p.health_steps)}` : ''}</section>
<section class="panel"><h2>What it wants</h2><dl class="facts">
${row('Light', lightHtml(p), withNote(h(p.light_notes || ''), fromNote(p, 'light_from', 'light_to')))}${row('Hours of light', hoursHtml(p), fromNote(p, 'light_h_from', 'light_h_to'))}
${row('Water', `About every ${w.every} days at this time of year`, h(lines(p.water_notes)[0] || ''))}
${row('Temperature (°F)', rangeHtml(p.temp_ideal_low, p.temp_ideal_high, 'degrees Fahrenheit'), withNote(p.temp_damage_below != null ? `Damaged below ${p.temp_damage_below}°F.` : '', fromNote(p, 'temp_ideal_low', 'temp_ideal_high', 'temp_damage_below')))}
${row('Feeding', h(feedWords(p)), fertOf(p) ? h(fertLabel(fertOf(p))) : '')}</dl></section>
<section class="panel"><h2>Where it is</h2><dl class="facts">
${row('Where', h(whereText(p)), h(p.location || ''))}${row('Home', h(homeName(p)))}${row('Container', potOf(p) ? supLink('pots', potOf(p)) : '', h(p.container_note || ''))}${row('Group', h(groupsOf(p).join(', ')))}${row('Winter plan', h(p.winter_plan || ''))}</dl>
${missing.length ? `<p class="muted">Missing: ${missing.join(', ')}.</p><div><button type="button" class="btn" data-pa="edit">Fill them in</button></div>` : ''}</section></div>`;
}
function timeline(p) {
  const KW = { water: 'Watered', moist: 'Checked: still moist', feed: 'Fed', looked: 'Looked over', other: 'Care' };
  let ev = (P.care[p.code] || []).map(c => ({ at: c.at, t: (KW[c.kind] || 'Care') + (c.note ? ': ' + c.note : ''), k: 'care' }))
    .concat((p.events || []).map(e => ({ at: e.at, t: e.title, k: /photo/i.test(e.title) ? 'photos' : 'changes' })));
  if (S.tl !== 'all') ev = ev.filter(e => e.k === S.tl);
  ev.sort((a, b) => a.at < b.at ? 1 : -1);
  return `<section class="panel"><h2>Timeline</h2><div class="bar">${[['care', 'Care'], ['changes', 'Changes'], ['photos', 'Photos'], ['all', 'Everything']].map(([k, l]) => `<button type="button" class="btn" data-tl="${k}" aria-pressed="${S.tl === k}">${l}</button>`).join('')}<span class="gap"></span><button type="button" class="btn" data-pa="other">Log other care</button></div>
${ev.length ? `<div class="tl">${ev.map(e => `<div><b>${fmtShort(e.at)}</b><span>${h(e.t)}</span></div>`).join('')}</div>` : `<p class="muted">${S.tl === 'care' ? 'No watering or feeding logged yet. The buttons above the tabs log it here.' : 'Nothing here yet.'}</p>`}</section>`;
}
function tabCare(p) {
  const w = waterInfo(p), log = P.care[p.code] || [], lastFed = log.filter(c => c.kind === 'feed').pop(), lastW = log.filter(c => c.kind === 'water').pop(), ws = lines(p.winter_steps);
  return `<div class="cols"><section class="panel"><h2>Water and soil</h2><dl class="facts">
${row('Next check', w.next ? fmtDay(w.next) : 'None logged yet')}${row('How often', `About every ${w.every} days at this time of year`, h((p.water || {}).why || ''))}${row('Last watered', lastW ? fmtDay(lastW.at) : 'None logged yet')}
${row('Potting mix', mixOf(p) ? supLink('recipes', mixOf(p)) + `<br><small class="muted">${h(mixParts(mixOf(p)))}</small>` : '', withNote(h(p.mix_note || ''), fromNote(p, 'mix_id')))}${row('Moisture (%)', rangeHtml(p.soil_moisture_low, p.soil_moisture_high, 'percent'), fromNote(p, 'soil_moisture_low', 'soil_moisture_high'))}${row('Soil pH', rangeHtml(p.soil_ph_low, p.soil_ph_high, ''), fromNote(p, 'soil_ph_low', 'soil_ph_high'))}</dl>${p.water_notes ? `<p class="muted">${h(p.water_notes)}</p>` : ''}</section>
<section class="panel"><h2>Feeding</h2><dl class="facts">${row('What', fertOf(p) ? h(fertLabel(fertOf(p))) : '', fromNote(p, 'fert_id'))}${row('N-P-K', h(p.npk_ratio || ''), fromNote(p, 'npk_n', 'npk_p', 'npk_k'))}${row('Strength', strengthHtml(p), fromNote(p, 'fert_strength_from', 'fert_strength_to'))}${row('When', h(feedWords(p, true)))}${row('Last fed', lastFed ? fmtDay(lastFed.at) + (lastFed.note ? ': ' + h(lastFed.note) : '') : 'None logged yet')}</dl>${p.nutrients ? `<p class="muted">${h(p.nutrients)}</p>` : ''}</section>
<section class="panel"><h2>Winter here</h2><div>${p.winter_plan ? `<span class="tag">${h(p.winter_plan)}</span>` : '<span class="muted">No winter plan set</span>'}</div>${ws.length ? `<ul>${(S.allSteps ? ws : ws.slice(0, 3)).map(x => `<li>${h(x)}</li>`).join('')}</ul>${ws.length > 3 ? `<div><button type="button" class="btn" data-pa="steps">${S.allSteps ? 'Show fewer' : `Show all ${ws.length} steps`}</button></div>` : ''}` : ''}</section>
<section class="panel"><h2>Pests to watch</h2>${ul(p.pests_watch) || '<p class="muted">Nothing listed.</p>'}${p.pests_current ? `<p class="muted">${h(p.pests_current)}</p>` : ''}</section>
${timeline(p)}</div>`;
}
function tabAbout(p) {
  const srcs = lines(p.sources).map(l => { const [t, u] = l.split(' | '); return u && /^https?:/.test(u) ? `<li><a href="${h(u)}" target="_blank" rel="noopener">${h(t)}</a></li>` : `<li>${h(t)}</li>`; });
  const size = k => { const a = rangeHtml(p[`height_${k}_from`], p[`height_${k}_to`], 'inches tall'), b = rangeHtml(p[`width_${k}_from`], p[`width_${k}_to`], 'inches wide'); return [a && `<span class="rng">${a} tall</span>`, b && `<span class="rng">${b} wide</span>`].filter(Boolean).join(', '); };      /* the label carries the unit; "tall" and "wide" say which is which */
  const k = knowOf(p), tx = taxOf(p.genus, p.family), cls = [p.kingdom, p.taxon_order, p.family, p.genus && `<i>${h(p.genus)}</i>`].filter(Boolean).map((x, i, a) => i === a.length - 1 && /^<i>/.test(x) ? x : h(x)).join(' › ');
  const yours = x => { const o = all().filter(q => q.code !== p.code && (findSpecies(q.scientific_name) || {}).s === x.s); return o.length ? ` · yours: ${o.map(q => `<a href="#" data-go="plant" data-code="${q.code}">${q.code}</a>`).join(', ')}` : ''; };
  const around = !k.main ? `<p class="muted">The lists for ${h(k.home.name)} are not in this test copy's sample.</p>` : `${k.sp ? '' : `<p class="muted">Its name is not a species in the list, so the lists about ${k.region} and near home cannot be checked for it.</p>`}<dl class="facts">${k.sp ? row(`Grows wild in ${k.region}`, k.wild ? (k.tx === 'native' ? 'Yes, native' : 'Yes, introduced') : 'No') + row('Recorded wild near home', k.near ? 'Yes, within 50 km' : 'No') + row('Flowering near home this month', k.bloom ? 'Yes' : 'No') : ''}${row(`${k.region} noxious and invasive list`, k.invasive ? `<span class="tag bad">On the list</span> as ${h(k.invasive)}` : 'Not on it', k.invasive ? 'It may not be sold, given away or brought into the state.' : '')}${k.alike.length ? row('Look-alikes', k.alike.map(x => `${spLink(x)} (${h(x.c)})${yours(x)}`).join('; ')) : ''}</dl>`;
  return `<div class="cols"><section class="panel"><h2>Identification</h2>${p.id_confidence != null ? `<div><b style="font-family:var(--serif);font-size:34px;color:var(--cyan)">${p.id_confidence}%</b> sure of the name</div>` : '<p class="muted">No name check recorded.</p>'}${p.id_basis ? `<p>${h(p.id_basis)}</p>` : ''}
${p.id_alternatives ? `<h3>It could also be</h3>${ul(p.id_alternatives)}` : ''}${p.id_improve ? `<h3>To be surer</h3>${ul(p.id_improve)}` : ''}<div><button type="button" class="btn" data-x="pident">Identify from a photo</button></div></section>
<section class="panel"><h2>About this plant</h2><dl class="facts">${row('Also called', h(p.aliases || ''))}${row('Type', h(p.plant_type || ''), fromNote(p, 'plant_type'))}${row('Growth cycle', h(p.growth_cycle || ''), fromNote(p, 'growth_cycle'))}${row('Classification', cls, cls ? (tx.genusListed ? 'Kingdom, order and family follow its genus in the species list.' : p.genus ? 'Its genus is not in the species list, so these are as typed.' : '') : '')}${row('Kind', h(KINDW[p.bot_kind] || ''))}${row('From', h(p.native_range || ''), fromNote(p, 'native_range'))}${row('In a pot (in)', size('pot'), withNote(h(p.size_note || ''), fromNote(p, 'height_pot_from', 'height_pot_to', 'width_pot_from', 'width_pot_to')))}${row('In the ground (in)', size('ground'), withNote(h(p.ground_note || ''), fromNote(p, 'height_ground_from', 'height_ground_to', 'width_ground_from', 'width_ground_to')))}${row('Pot size', h(p.pot_size || ''))}${row('Growth', h(p.growth_rate || ''), withNote(h(p.growth_note || ''), fromNote(p, 'growth_rate')))}${row('Lifespan', h(p.lifespan || ''), fromNote(p, 'lifespan'))}
${row('Cold zones (USDA)', zoneHtml(p), fromNote(p, 'zone_low', 'zone_high'))}${row('Heat zones (AHS)', rangeHtml(p.heat_zone_low, p.heat_zone_high, 'AHS heat zones'), fromNote(p, 'heat_zone_low', 'heat_zone_high'))}${row('Flowers', h(p.bloom || ''), fromNote(p, 'bloom'))}${row('Pets', h(p.pet_safety || ''), withNote(withNote(k.pets ? `ASPCA lists ${h(k.pets.genus)} as ${k.pets.listed === 'toxic' ? 'toxic' : 'non-toxic'} to pets.` : 'Not on the ASPCA lists.', fromNote(p, 'pet_safety')), h(p.danger_animals || '')))}${row('People', h(p.danger_humans || ''))}</dl></section>
<section class="panel" id="around"><h2>In ${k.main ? k.region : h(k.home.name)} and near home</h2>${around}<p class="muted" style="font-size:15px">Working test: these answers, the look-alikes and the species list are a sample of ${SPECIES.length} species, standing in for the lists the app holds. Only the Texas noxious list is the app's own.</p></section>
${p.propagation ? `<section class="panel"><h2>Propagation</h2><p>${h(p.propagation)}</p></section>` : ''}
${srcs.length ? `<section class="panel"><h2>Sources</h2><ul>${srcs.join('')}</ul></section>` : ''}</div>`;
}
function tabPhotos(p) {
  const ph = p.photos || [], i = Math.min(S.photo, Math.max(ph.length - 1, 0)), cur = ph[i];
  if (!ph.length) return `<section class="panel"><p class="muted">No photos yet.</p><div><label class="btn pri">Add photos<input type="file" accept="image/*" multiple data-addphotos hidden></label></div></section>`;
  return `<div class="bar"><label class="btn pri">Add photos<input type="file" accept="image/*" multiple data-addphotos hidden></label><button type="button" class="btn" data-pa="main"${i === 0 ? ' disabled' : ''}>Make the chosen one the main photo</button><button type="button" class="btn" data-x="phcompare"${ph.length > 1 ? '' : ' disabled'}>Compare two</button><button type="button" class="btn" data-x="lbone">Print its label</button></div>
<div class="cols" style="grid-template-columns:minmax(320px,1fr) minmax(420px,1.3fr)"><div class="gal">${ph.map((x, j) => `<button type="button" data-photo="${j}" aria-pressed="${j === i}"><img loading="lazy" src="${h(src(x))}" alt="${h(x.cap || 'Photo ' + (j + 1))}"><span>${h(x.cap || 'No caption')}${j === 0 ? ' · <b>Main photo</b>' : ''}</span></button>`).join('')}</div>
<section class="panel viewer"><img src="${h(src(cur))}" alt="${h(cur.cap || p.common_name)}"><label class="fl">Caption<input class="inp" type="text" data-cap value="${h(cur.cap || '')}" placeholder="What the photo shows"></label>
<div class="bar"><span class="muted">Photo ${i + 1} of ${ph.length}${i === 0 ? ' · Main photo' : ''}${cur.at ? ' · added ' + fmtShort(cur.at) : ''}</span><span class="gap"></span><button type="button" class="btn" data-photo="${i - 1}"${i ? '' : ' disabled'}>Previous photo</button><button type="button" class="btn" data-photo="${i + 1}"${i < ph.length - 1 ? '' : ' disabled'}>Next photo</button><button type="button" class="btn warn" data-pa="rmphoto">Remove</button></div></section></div>`;
}

/* ---------- edit details ---------- */
const T = (k, l, t, o) => ({ k, l, t: t || 'text', o });
const GROUPS = [
  ['Names and place', [T('common_name', 'Common name'), T('scientific_name', 'Scientific name', 'pick'), T('genus', 'Genus', 'pick'), T('family', 'Family', 'pick'), T('taxon_order', 'Order', 'pick'), T('kingdom', 'Kingdom', 'pick'), T('aliases', 'Other names or cultivar'), T('plant_type', 'Type', 'type'), T('growth_cycle', 'Growth cycle', 'sel', CYCLES), T('_home', 'Home', 'home'), T('_area', 'Area or room', 'areasel'), T('_spot', 'Spot', 'spot'), T('location', 'Where exactly'), T('pot_id', 'Container (a pot in Supplies)', 'sel', p => (P.pots || []).filter(x => x.kind !== 'tray').slice().sort((a, b) => a.name.localeCompare(b.name) || a.id - b.id).map(x => [x.id, potLabel(x, p)])), T('container_note', 'Container note'), T('pot_size', 'Pot size', 'sel', POTSIZES), T('height_in', 'Height now (in)', 'num'), T('acquired_on', 'Date acquired', 'date')]],
  ['Identification', [T('id_confidence', 'How sure of the name (%)', 'num'), T('id_basis', 'Why this name', 'long'), T('id_alternatives', 'It could also be (one a line)', 'long'), T('id_improve', 'To be surer (one a line)', 'long')]],
  ['About this plant', [T('native_range', 'Where it is from'), T('growth_habit', 'Shape'), T('growth_rate', 'Growth', 'sel', GROWTHS), T('growth_note', 'Growth note'), T('lifespan', 'Lifespan'), T('bloom', 'Flowers'), T('fruit', 'Fruit'), T('height_pot_from', 'Height in a pot, from (in)', 'num'), T('height_pot_to', 'Height in a pot, up to (in)', 'num'), T('width_pot_from', 'Width in a pot, from (in)', 'num'), T('width_pot_to', 'Width in a pot, up to (in)', 'num'), T('size_note', 'Size note, in a pot'), T('height_ground_from', 'Height in the ground, from (in)', 'num'), T('height_ground_to', 'Height in the ground, up to (in)', 'num'), T('width_ground_from', 'Width in the ground, from (in)', 'num'), T('width_ground_to', 'Width in the ground, up to (in)', 'num'), T('ground_note', 'Size note, in the ground'), T('zone_low', 'Coldest zone (USDA)', 'sel', ZONES), T('zone_high', 'Warmest zone (USDA)', 'sel', ZONES), T('heat_zone_low', 'Heat zone, from (AHS)', 'num'), T('heat_zone_high', 'Heat zone, up to (AHS)', 'num'), T('propagation', 'Propagation', 'long'), T('sources', 'Sources (name | address, one a line)', 'long')]],
  ['Temperature', [T('temp_ideal_low', 'Best from (°F)', 'num'), T('temp_ideal_high', 'Best up to (°F)', 'num'), T('temp_damage_below', 'Damaged below (°F)', 'num'), T('temp_lethal_below', 'May die below (°F)', 'num'), T('temp_damage_above', 'Damaged above (°F)', 'num'), T('temp_notes', 'Notes', 'long')]],
  ['Humidity', [T('humidity_low', 'Humidity from (%)', 'num'), T('humidity_high', 'Humidity up to (%)', 'num'), T('humidity_notes', 'Notes', 'long')]],
  ['Sunlight', [T('light_from', 'Light it wants, from', 'sel', LIGHTS), T('light_to', 'Light it wants, up to', 'sel', LIGHTS), T('light_h_from', 'Hours of light, from', 'num'), T('light_h_to', 'Hours of light, up to', 'num'), T('dli_low', 'Daily light from (mol/m²/day)', 'num'), T('dli_high', 'Daily light up to', 'num'), T('light_notes', 'Notes', 'long'), T('indoor_setup', 'If it comes indoors', 'long')]],
  ['Water and soil', [T('water_every_days', 'Water about every (days)', 'num'), T('mix_id', 'Potting mix (a recipe in Supplies)', 'sel', () => (P.recipes || []).slice().sort((a, b) => a.name.localeCompare(b.name)).map(r => [r.id, r.name])), T('mix_note', 'Mix note'), T('soil_moisture_low', 'Moisture from (%)', 'num'), T('soil_moisture_high', 'Moisture up to (%)', 'num'), T('soil_ph_low', 'Soil pH from', 'num'), T('soil_ph_high', 'Soil pH up to', 'num'), T('water_notes', 'How to water it', 'long')]],
  ['Nutrients', [T('fert_id', 'Fertilizer (one of yours)', 'sel', () => (P.ferts || []).slice().sort((a, b) => a.name.localeCompare(b.name)).map(f => [f.id, fertLabel(f)])), T('npk_n', 'N-P-K: nitrogen (N)', 'num'), T('npk_p', 'N-P-K: phosphorus (P)', 'num'), T('npk_k', 'N-P-K: potassium (K)', 'num'), T('fert_strength_from', 'Strength, from', 'sel', STRENGTHS), T('fert_strength_to', 'Strength, up to', 'sel', STRENGTHS), T('fert_every_days', 'Feed every (days)', 'num'), T('fert_from_month', 'Feed from', 'sel', MONTHS.map((m, i) => [i + 1, m])), T('fert_to_month', 'Feed until', 'sel', MONTHS.map((m, i) => [i + 1, m])), T('nutrients', 'Notes', 'long')]],
  ['Winter', [T('winter_plan', 'Winter plan', 'sel', WINTER), T('winter_steps', 'Steps (one a line)', 'long')]],
  ['Health', [T('health_rating', 'Health', 'sel', HEALTH), T('health_summary', 'How it looks', 'long'), T('health_observations', 'What you see (one a line)', 'long'), T('health_steps', 'What to do (one a line)', 'long')]],
  ['Pests and diseases', [T('pests_watch', 'Pests to watch (one a line)', 'long'), T('pests_current', 'Pests now', 'long'), T('pest_steps', 'What to do (one a line)', 'long'), T('pet_safety', 'Safety for pets', 'sel', PETS), T('danger_animals', 'Danger to animals'), T('danger_humans', 'Danger to people')]]
];
const isEmpty = v => v == null || v === '';
/* Names chosen from the species list (his word, November 27). Each box searches the list as he types and still takes a name the list lacks:
   find() says whether what is typed is in the list, options() are its suggestions, and the line under the box says which it is. */
const pickOpts = L => L.map(([v, l]) => `<option value="${h(v)}"${l ? ` label="${h(l)}"` : ''}></option>`).join('');
const PICKS = {
  scientific_name: { find: v => findSpecies(v) || (findGenus(sciGenus(v)) ? { genusOnly: findGenus(sciGenus(v)) } : null), options: () => pickOpts(SPECIES.map(x => [x.s, `${x.c} · ${x.f}`])),
    says: r => r.genusOnly ? `Its genus, ${r.genusOnly.name}, is in the species list; this cultivar or name is not.` : `In the species list: ${r.c}, ${r.f}.` },
  genus: { find: findGenus, options: () => pickOpts(GENERA.map(g => [g.name, g.f])), says: (g, p) => { const sp = findSpecies(p.scientific_name); return sp && sp.g !== g.name ? `In the species list, but the list has this plant's species, ${sp.s}, under the genus ${sp.g}.` : `In the species list: family ${g.f}.`; } },
  family: { find: findFamily, options: () => pickOpts(Object.keys(FAMS).sort().map(f => [f, FAMS[f][0]])), says: f => `In the species list: order ${FAMS[f][0]}.` },
  taxon_order: { find: v => ORDERS.find(o => o.toLowerCase() === String(v || '').trim().toLowerCase()), options: () => pickOpts(ORDERS.map(o => [o])), says: () => 'In the species list.' },
  kingdom: { find: v => ['Plantae', 'Fungi'].find(o => o.toLowerCase() === String(v || '').trim().toLowerCase()), options: () => pickOpts([['Plantae', 'Plants'], ['Fungi', 'Fungi']]), says: () => 'In the species list.' } };
const sciGenus = v => String(v || '').replace(/^[×x]\s*(?=[A-Z])/, '').trim().split(/[\s,]+/)[0];
/* what choosing or typing one of those names saves, and what to tell him: a name in the list brings what follows from it */
function pickFill(p, k, v) {
  const vals = { [k]: v }, tax = g => Object.assign(vals, { genus: g.name, family: g.f, taxon_order: g.o, kingdom: g.kd }); let msg;
  if (k === 'scientific_name') { const sp = findSpecies(v), g = sp ? GEN_BY[sp.g.toLowerCase()] : findGenus(sciGenus(v)); if (g) tax(g); if (sp && blank(p.common_name)) vals.common_name = sp.c;
    const bad = v && txNoxious(sp ? sp.s : v);
    msg = (sp ? `From the species list: genus ${g.name}, family ${g.f}, order ${g.o}, kingdom ${g.kd}.` : g ? `Not a species in the list, but its genus is: ${g.name}, family ${g.f}, order ${g.o}, kingdom ${g.kd}.` : v ? 'Not in the species list: kept as you typed it. Genus, family, order and kingdom are as they were.' : 'Scientific name cleared.') + (bad ? ` It is on the Texas noxious and invasive list (${bad}).` : ''); }
  else if (k === 'genus') { const g = findGenus(v); if (g) tax(g); msg = g ? `From the species list: family ${g.f}, order ${g.o}, kingdom ${g.kd}.` : v ? 'Not in the species list: kept as you typed it. Family, order and kingdom are as they were; check them.' : 'Genus cleared.'; }
  else if (k === 'family') { const f = findFamily(v); if (f) Object.assign(vals, { family: f, taxon_order: FAMS[f][0], kingdom: 'Plantae' }); msg = f ? `From the species list: order ${FAMS[f][0]}, kingdom Plantae.` : v ? 'Not in the species list: kept as you typed it.' : 'Family cleared.'; }
  else { const c = PICKS[k].find(v); if (c) vals[k] = c; msg = c || !v ? 'Saved.' : 'Not in the species list: kept as you typed it.'; }
  return { vals, msg };
}
/* a field with no value of the plant's own, filled from its species or from a list: say so wherever it shows */
const fromWhere = (p, k) => p.from_species && p.from_species[k] ? 'From its species' : p.from_list && p.from_list[k] ? 'From the ASPCA list' : '';
const fromNote = (p, ...ks) => { const w = [...new Set(ks.map(k => fromWhere(p, k)).filter(Boolean))]; return w.length ? `<span class="fromsp">${w.join(', ')}.</span>` : ''; };
const withNote = (text, note) => [text, note].filter(Boolean).join(' ');
/* what a plant points at in the app's own lists, as it reads in a chooser and on its page */
const fertLabel = f => `${f.name} (${f.n}-${f.p}-${f.k})`;
const mixParts = r => { const A = amends(); return r.parts.map(([id, n]) => [A.find(a => a.id === id), n]).filter(x => x[0]).map(([a, n]) => `${n} ${n === 1 ? 'part' : 'parts'} ${a.name.toLowerCase()}`).join(', '); };
const potLabel = (x, p) => { const o = usedBy('pot_id', x.id).filter(q => !p || q.code !== p.code); return `${x.name}${o.length ? ` · holds ${o.slice(0, 2).map(q => `${q.common_name} (${q.code})`).join(', ')}${o.length > 2 ? ` and ${o.length - 2} more` : ''}` : p && p.pot_id === x.id ? '' : ' · empty'}`; };
const supLink = (k, x) => `<a href="#" data-x="supopen" data-k="${k}" data-v="${h(x.name)}">${h(x.name)}</a>`;
const SELPAIRS = [['light_from', 'light_to', LIGHTS, true], ['zone_low', 'zone_high', ZONES, false], ['fert_strength_from', 'fert_strength_to', STRENGTHS, true]];      /* from / up-to chooser pairs: the fields, their scale, and whether choosing one fills an empty other */
const PAIRS = [['light_h_from', 'light_h_to', 24, 'Hours in a day run from 0 to 24.'], ['heat_zone_low', 'heat_zone_high', 12, 'Heat zones run from 1 to 12.', 1]].concat(SIZES.flatMap(([k]) => [[`height_${k}_from`, `height_${k}_to`], [`width_${k}_from`, `width_${k}_to`]]));      /* from / up-to number pairs */
const emptyCount = (p, g) => GROUPS[g][1].filter(f => f.k[0] !== '_' && isEmpty(p[f.k])).length;
function fieldHtml(p, f) {
  const fw = fromWhere(p, f.k), shown = p[f.k], v = fw ? null : shown, e = isEmpty(v) ? ' blank' : '',      /* a value that came from its species shows as the box's grey words, not as the plant's own */ a = areaOf(p), hid = a ? a.homeId : HOMES[0].id;
  const opt = (val, label, cur) => `<option value="${h(val)}"${String(val) === String(cur ?? '') ? ' selected' : ''}>${h(label)}</option>`;
  let c;
  if (f.t === 'home') c = `<select class="inp" data-k="_home">${HOMES.map(x => opt(x.id, x.name, hid)).join('')}</select>`;
  else if (f.t === 'areasel') c = `<select class="inp${a ? '' : ' blank'}" data-k="_area">${a ? '' : opt('', 'Not set', '')}${Object.values(AREAS).filter(x => x.homeId === hid).map(x => opt(x.id, `${x.name} (${x.site})`, p.area_id)).join('')}</select>`;
  else if (f.t === 'spot') c = `<select class="inp${p.spot_id ? '' : ' blank'}" data-k="_spot">${opt('', a && a.spots.length ? 'No spot set' : 'This place has no spots', '')}${a ? a.spots.map(x => opt(x.id, x.name, p.spot_id)).join('') : ''}</select>`;
  else if (f.t === 'type') c = `<select class="inp${e}" data-k="plant_type">${opt('', 'Not set', v)}${typeList().map(x => opt(x, x, v)).join('')}<option value="__add">Add a type…</option></select>`;      /* a standard list he can add to */
  else if (f.t === 'sel') { const o = typeof f.o === 'function' ? f.o(p) : f.o, num = typeof f.o === 'function' || (Array.isArray(o[0]) && typeof o[0][0] === 'number'); const lab = fw ? (o.map(x => Array.isArray(x) ? x : [x, x]).find(x => String(x[0]) === String(shown)) || [])[1] : null; c = `<select class="inp${e}" data-k="${f.k}"${num ? ' data-num' : ''}>${opt('', lab ? `${fw}: ${lab}` : 'Not set', o.some(x => String(Array.isArray(x) ? x[0] : x) === String(v ?? '')) ? v : '')}${o.map(x => Array.isArray(x) ? opt(x[0], x[1], v) : opt(x, x, v)).join('')}</select>`; }      /* a list of words, or of [value, word] pairs */
  else if (f.t === 'pick') { const K = PICKS[f.k], r = isEmpty(v) ? null : K.find(v); c = `<input class="inp${e}" data-k="${f.k}" type="text" list="pick-${f.k}" autocomplete="off" value="${h(v ?? '')}"${isEmpty(v) ? ' placeholder="Type to search the species list"' : ''}><datalist id="pick-${f.k}">${K.options()}</datalist>${isEmpty(v) ? '' : `<small class="pickst${r ? '' : ' no'}">${h(r ? K.says(r, p) : 'Not in the species list: kept as you typed it.')}</small>`}`; }
  else if (f.t === 'long') c = `<textarea class="inp${e}" data-k="${f.k}" rows="4"${fw ? ` placeholder="${h(fw + ': ' + shown)}"` : ''}>${h(v ?? '')}</textarea>`;
  else c = `<input class="inp${e}" data-k="${f.k}" type="${f.t === 'num' ? 'number' : f.t === 'date' ? 'date' : 'text'}"${f.t === 'num' ? ' step="any" data-num' : ''} value="${h(v ?? '')}"${isEmpty(v) ? ` placeholder="${fw ? h(fw + ': ' + shown) : PAIRS.some(x => x[1] === f.k && p[x[0]] != null) ? 'Empty: or more' : 'Not filled in'}"` : ''}>`;
  return `<label class="fl${f.t === 'long' ? ' wide' : ''}">${f.l}${c}</label>`;
}
function editPage() {
  const p = plant(S.code); if (!p) return plantPage();
  const g = S.group, next = GROUPS[g + 1];
  return `<div class="crumb">${openBtn()}<a class="back" href="#" data-open="${p.code}">${svg(IC.back, 20)}Back to the plant</a><span class="muted">Editing ${h(p.code)}</span></div>
${plantHead(p, true)}
<div class="edit"><nav aria-label="Groups of details">${GROUPS.map(([n], j) => { const c = emptyCount(p, j); return `<button type="button" data-group="${j}"${j === g ? ' aria-current="true"' : ''}>${n}<small id="gc-${j}">${c ? c + ' empty' : ''}</small></button>`; }).join('')}</nav>
<section class="panel form"><h2>${GROUPS[g][0]}</h2><div class="fields">${GROUPS[g][1].map(f => fieldHtml(p, f)).join('')}</div>
<p class="muted">A box with a dashed edge is empty. Each box saves when you leave it, and Undo takes the last change back.</p>
<div class="bar"><span class="saved" id="saved">${saveOk ? 'All changes saved' : 'Could not save in this browser'}</span><span class="gap"></span><button type="button" class="btn" data-act="undo"${S.undo.length ? '' : ' disabled'}>Undo</button>${next ? `<button type="button" class="btn" data-group="${g + 1}">Next group: ${next[0]}</button>` : ''}<button type="button" class="btn pri" data-open="${p.code}">Done</button></div></section></div>`;
}
function addType(then) {      /* a new type joins the list for every plant; one that is already there, in any letter case, is simply chosen */
  dialog('Add a type', `<label class="fl">Name of the type<input class="inp" name="name" type="text" placeholder="Such as: Bulb" required></label><p class="muted">Types now: ${typeList().map(h).join(', ')}.</p>`, 'Add it', fd => { const name = (fd.get('name') || '').trim().replace(/\s+/g, ' '); if (!name) return false;
    const have = typeList().find(x => x.toLowerCase() === name.toLowerCase()); snap(); if (!have) { P.types = (P.types || []).concat([name]); CACHE = null; save(); } then(have || name, !have); });      /* one Undo takes back both the new type and its use */
}
function editChange(el) {
  const p = plant(S.code), k = el.dataset.k; if (!p) return;
  if (k === '_home') { const a = Object.values(AREAS).find(x => x.homeId === +el.value); setF(p.code, { home_id: +el.value, area_id: a ? a.id : null, spot_id: null, site: a ? a.site : p.site }); return render(); }
  if (k === '_area') { const a = AREAS[el.value]; setF(p.code, { area_id: a ? a.id : null, spot_id: null, site: a ? a.site : p.site }); return render(); }
  if (k === '_spot') { setF(p.code, { spot_id: el.value ? +el.value : null }); return render(); }
  if (k === 'plant_type' && el.value === '__add') { el.value = p.plant_type || ''; return addType(name => { setF(p.code, { plant_type: name, updated_at: TODAY }, true); render(); toast(`"${name}" added to the list of types, and chosen for this plant.`, true); }); }
  if (PICKS[k]) { const v = el.value.trim() || null; if ((p[k] ?? null) === v) return; const r = pickFill(p, k, v); setF(p.code, Object.assign(r.vals, { updated_at: TODAY })); render(); return toast(r.msg, true); }
  const sp = SELPAIRS.find(x => x[0] === k || x[1] === k);
  if (sp) {      /* two choices on one scale; the pair stays in order: raising "from" past "up to", or lowering "up to" past "from", moves the other with it */
    const v = el.value || null, lo = sp[0] === k, o = lo ? sp[1] : sp[0], L = sp[2], vals = { [k]: v, updated_at: TODAY }; if ((p[k] ?? null) === v) return;
    if (v && p[o] && (lo ? L.indexOf(v) > L.indexOf(p[o]) : L.indexOf(v) < L.indexOf(p[o]))) vals[o] = v; if (v && !p[o] && sp[3]) vals[o] = v;
    setF(p.code, vals); return render(); }
  const pr = PAIRS.find(x => x[0] === k || x[1] === k);
  if (pr) {      /* two numbers that stay in order; an empty "up to" means "or more" */
    const v = el.value === '' ? null : +el.value, o = pr[0] === k ? pr[1] : pr[0], vals = { [k]: v, updated_at: TODAY }; if ((p[k] ?? null) === v) return; if (v != null && !(v >= (pr[4] || 0) && (pr[2] == null || v <= pr[2]))) { toast(pr[2] != null ? pr[3] : 'That needs a number, 0 or more.'); el.value = p[k] ?? ''; return; }
    if (v != null && p[o] != null && (pr[0] === k ? v > p[o] : v < p[o])) vals[o] = v; setF(p.code, vals); return render(); }
  let v = el.value; if (el.dataset.num != null) v = v === '' ? null : +v; else if (v === '') v = null;
  if ((p[k] ?? null) === v || (v == null && fromWhere(p, k))) return;      /* an empty box over a value from its species is no change */
  if (NPK.includes(k) && v != null && !(v >= 0)) { toast('That needs a number, 0 or more.'); el.value = p[k] ?? ''; return; }
  setF(p.code, { [k]: v, updated_at: TODAY }); if (k === 'health_rating') { P.looked[p.code] = TODAY; save(); }
  if (v == null && fromWhere(plant(p.code), k)) return render();      /* emptied, and its species or a list has a value: show where it now comes from */
  el.classList.toggle('blank', isEmpty(v));
  const hero = $('.hero'); if (hero) hero.outerHTML = plantHead(plant(S.code), true);
  const s = $('#saved'); if (s) s.textContent = saveOk ? 'Saved just now' : 'Could not save in this browser';
  const c = emptyCount(plant(S.code), S.group), gc = $('#gc-' + S.group); if (gc) gc.textContent = c ? c + ' empty' : '';
  const u = $('[data-act=undo]'); if (u) u.disabled = false;
}

/* ---------- add a plant ---------- */
function startAdd() { S.add = { photos: [], name: '', sci: '', aliases: '', home: HOMES[0].id, area: Object.values(AREAS).find(a => a.homeId === HOMES[0].id).id, spot: '', container: '' }; go('add'); }
function addPage() {
  if (S.addm === 'several') return severalPage();
  const a = S.add || (startAddQuiet(), S.add), areas = Object.values(AREAS).filter(x => x.homeId === +a.home), ar = AREAS[a.area] || areas[0];
  const opt = (v, l, cur) => `<option value="${h(v)}"${String(v) === String(cur) ? ' selected' : ''}>${h(l)}</option>`;
  return `<header class="head">${openBtn()}<div class="t"><h1>Add a plant</h1><span>Three steps on one page</span></div>${addModeSeg('one')}</header>
<section class="panel"><div class="step"><b>1</b><div><h2>Photos</h2><div class="drop" data-drop><span>Drop photos here, or press Ctrl+V to paste one</span><label class="btn">Choose photos<input type="file" accept="image/*" multiple data-newphotos hidden></label></div>
${a.photos.length ? `<div class="prev">${a.photos.map((x, i) => `<figure><img src="${x.src}" alt="Photo ${i + 1}"><button type="button" data-rmnew="${i}" aria-label="Remove photo ${i + 1}">×</button><figcaption>${i === 0 ? 'Main photo' : 'Photo ' + (i + 1)}</figcaption></figure>`).join('')}</div>` : ''}
<p class="muted">The first photo is its main photo. One of the whole plant and one close-up make the name surer. Photos are optional here.</p></div></div></section>
<section class="panel"><div class="step"><b>2</b><div><h2>Name</h2><p class="muted">In the app, names are suggested from your photos, which needs the app's own server. Here, choose the scientific name from a sample of the species list, or type it.</p>
<div class="fields"><label class="fl">Common name<input class="inp" data-add="name" type="text" value="${h(a.name)}" placeholder="Such as: Jade plant" required></label><label class="fl">Scientific name<input class="inp" data-add="sci" type="text" list="pick-addsci" autocomplete="off" value="${h(a.sci)}" placeholder="Type to search the species list"><datalist id="pick-addsci">${PICKS.scientific_name.options()}</datalist>${a.sci.trim() ? `<small class="pickst${PICKS.scientific_name.find(a.sci) ? '' : ' no'}">${h(addSciSays(a.sci))}</small>` : ''}</label><label class="fl">Other names or cultivar<input class="inp" data-add="aliases" type="text" value="${h(a.aliases)}" placeholder="If its tag says one"></label></div></div></div></section>
<section class="panel"><div class="step"><b>3</b><div><h2>Where</h2><div class="fields"><label class="fl">Home<select class="inp" data-add="home">${HOMES.map(x => opt(x.id, x.name, a.home)).join('')}</select></label>
<label class="fl">Area or room<select class="inp" data-add="area">${areas.map(x => opt(x.id, `${x.name} (${x.site})`, ar.id)).join('')}</select></label>
<label class="fl">Spot<select class="inp" data-add="spot">${opt('', ar.spots.length ? 'No spot yet' : 'This place has no spots', a.spot)}${ar.spots.map(x => opt(x.id, x.name, a.spot)).join('')}</select></label>
<label class="fl">Container (a pot in Supplies)<select class="inp" data-add="container">${opt('', 'Not set yet', a.container)}${(P.pots || []).filter(x => x.kind !== 'tray').slice().sort((x, y) => x.name.localeCompare(y.name) || x.id - y.id).map(x => opt(x.id, potLabel(x), a.container)).join('')}</select></label></div>
<p class="muted">Care details are filled in on its page afterwards. Nothing else is needed to add it.</p></div></div></section>
<div class="bar"><span class="gap"></span><button type="button" class="btn" data-go="plants">Cancel</button><button type="button" class="btn" data-act="addmore">Add and add another</button><button type="button" class="btn pri" data-act="addopen">Add the plant and open its page</button></div>`;
}
function addSciSays(v) { const sp = findSpecies(v), g = sp ? GEN_BY[sp.g.toLowerCase()] : findGenus(sciGenus(v)), n = sp ? all().filter(q => (findSpecies(q.scientific_name) || {}).s === sp.s).length : 0, bad = txNoxious(sp ? sp.s : v);
  return (sp ? `In the species list: ${sp.c}. Its genus, family (${g.f}), order and kingdom will be filled in${n ? `, and care details from the ${n === 1 ? 'one plant' : n + ' plants'} of this species you have` : ''}.` : g ? `Its genus, ${g.name}, is in the species list: family ${g.f}, order and kingdom will be filled in.` : 'Not in the species list: kept as you typed it.') + (bad ? ` It is on the Texas noxious and invasive list (${bad}).` : ''); }
function startAddQuiet() { S.add = { photos: [], name: '', sci: '', aliases: '', home: HOMES[0].id, area: Object.values(AREAS).find(a => a.homeId === HOMES[0].id).id, spot: '', container: '' }; }
function addPlant(open) {
  const a = S.add, name = a.name.trim();
  if (!name) { toast('Give the plant a common name first.'); const el = $('[data-add=name]'); if (el) el.focus(); return; }
  const max = Math.max(...BASE.concat(P.added).map(p => +p.code.slice(2))), code = 'P-' + String(max + 1).padStart(3, '0'), ar = AREAS[a.area];
  snap();
  const sp = findSpecies(a.sci), gx = sp ? GEN_BY[sp.g.toLowerCase()] : findGenus(sciGenus(a.sci));
  P.added.push({ code, common_name: name, scientific_name: a.sci.trim() || null, genus: gx ? gx.name : null, family: gx ? gx.f : null, aliases: a.aliases.trim() || null, status: 'active', site: ar.site, area_id: ar.id, spot_id: a.spot ? +a.spot : null, home_id: ar.homeId, pot_id: a.container ? +a.container : null,
    photos: a.photos.map(x => ({ src: x.src, cap: '', at: TODAY })), thumb: a.photos[0] ? a.photos[0].thumb : null, water: {}, events: [{ at: TODAY, title: 'Record created', by: 'Ethan', kind: 'change' }], groups: [], requests: [], created_at: TODAY, updated_at: TODAY });
  CACHE = null; save(); startAddQuiet();
  if (open) go('plant', { code, tab: 'overview', photo: 0 }); else render();
  toast(`${name} added as ${code}.` + (saveOk ? '' : ' This browser could not keep it: it will be gone when the page closes.'), true);
}
function readImage(file) {
  return new Promise(res => {
    const img = new Image(), url = URL.createObjectURL(file);
    img.onload = () => {
      const draw = (w, hh, sq) => { const c = document.createElement('canvas'); let sx = 0, sy = 0, sw = img.width, sh = img.height; if (sq) { const m = Math.min(sw, sh); sx = (sw - m) / 2; sy = (sh - m) / 2; sw = sh = m; } c.width = w; c.height = hh; c.getContext('2d').drawImage(img, sx, sy, sw, sh, 0, 0, w, hh); return c.toDataURL('image/jpeg', sq ? 0.6 : 0.72); };
      const k = Math.min(1, 800 / Math.max(img.width, img.height)); const out = { src: draw(Math.round(img.width * k), Math.round(img.height * k)), thumb: draw(80, 80, true) }; URL.revokeObjectURL(url); res(out);
    };
    img.onerror = () => { URL.revokeObjectURL(url); res(null); };
    img.src = url;
  });
}
async function takeFiles(files) { const out = []; for (const f of [...files]) if (f.type.startsWith('image/')) { const r = await readImage(f); if (r) out.push(r); } return out; }
function thumbFrom(srcUrl) { return new Promise(res => { const img = new Image(); img.onload = () => { try { const c = document.createElement('canvas'), m = Math.min(img.width, img.height); c.width = c.height = 80; c.getContext('2d').drawImage(img, (img.width - m) / 2, (img.height - m) / 2, m, m, 0, 0, 80, 80); res(c.toDataURL('image/jpeg', 0.6)); } catch (e) { res(null); } }; img.onerror = () => res(null); img.src = srcUrl; }); }

/* ---------- pages not built yet ---------- */
function soonPage() {
  const m = MAIN.find(x => x[0] === S.page), title = S.sub || (m ? m[1] : '');      /* the heading is the name of the link that opened the page */
  const where = m[1] + ' · Desktop';
  return `<header class="head">${openBtn()}<div class="t"><h1>${h(title)}</h1><span>Drawn, not built yet</span></div></header>
<section class="panel" style="max-width:760px"><p><strong>This page is in the drawings but not in this test copy yet.</strong> The test copy covers Plants, Places, Care, Supplies, Weather, Discover and Settings, with a first part of Display.</p>
<p class="muted">Its drawing is in the "${where}" row of the design sheet.</p>
${m && m[2].length ? `<h3>Pages in ${m[1]}</h3><div class="soonlist">${(S.page === 'discover' ? ['Identify'] : [m[1]]).concat(m[2]).map(s => `<span class="tag">${h(s)}</span>`).join('')}</div>` : ''}
<div><button type="button" class="btn pri" data-go="plants">Back to Plants</button></div></section>`;
}
