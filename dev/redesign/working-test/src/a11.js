/* ---------- Discover: Identify (its own link), Library, a species, Around home, Shopping (Watching, Stores, a store, Shopping list) ----------
   His word, November 28: "Next section please!". Mushrooms was built earlier (a4).
   What the working test cannot do is said on the page where it matters: it cannot look at a picture, it cannot reach iNaturalist, Wikipedia or a store,
   and its Library is the SAMPLE of species in a0.js. No count of records, no price and no percentage is made up. */
const KIND1 = { dicot: 'Flowering plant', monocot: 'Flowering plant (monocot)', fern: 'Fern', conifer: 'Conifer' };
const MONTH = new Date(TODAY + 'T12:00:00').toLocaleDateString('en-US', { month: 'long' });
const blankLF = () => ({ kind: [], tx: [], near: [], pets: [], yours: [], fam: [] });
Object.assign(S, { lf: blankLF(), sp: null, spt: 'overview', at: 'bloom', sht: 'watch', store: null, snear: 'all', scar: '', wk: '', wnear: '', lstore: null, idf: { mode: 'mine', scope: 'common', src: null, from: '', res: false, no: [] } });
const ID_SCOPES = [['common', 'Plants with a common name, and all US plants'], ['state', 'Texas plants'], ['us', 'US plants'], ['world', 'All plants worldwide'], ['fungi', 'Fungi worldwide: mushrooms, lichens and moulds']];

function discPage() {
  return S.sub === 'Mushrooms' ? mushPage() : S.sub === 'Library' ? (S.sp && SP_BY[S.sp.toLowerCase()] ? speciesPage() : libraryPage()) : S.sub === 'Around home' ? aroundPage() : S.sub === 'Shopping' ? (S.store && storeOf(S.store) ? storePage() : shopPage()) : identifyPage();
}
const spLink = (x, label) => `<a href="#" data-x="spopen" data-v="${h(x.s)}">${label || `<i>${h(x.s)}</i>`}</a>`;
const codeLinks = (ps, n = 2) => ps.slice(0, n).map(p => `<a href="#" data-open="${p.code}">${p.code}</a>`).join(', ') + (ps.length > n ? ` and ${ps.length - n} more` : '');
X.spopen = el => { S.gt && S.gt.clear(); go('discover', { sub: 'Library', sp: el.dataset.v, spt: 'overview' }); };

/* ----- the Library's rows: one for each species of the sample, with what the lists say and what is his ----- */
let LIBC = null, LIBFOR = null;
function lib() {
  const a = all(); if (LIBC && LIBFOR === a) return LIBC;
  const bySp = {}, byG = {}, A = aspcaList();
  for (const p of a) { const sp = findSpecies(p.scientific_name); if (sp) (bySp[sp.s] = bySp[sp.s] || []).push(p); const g = (p.genus || '').toLowerCase(); if (g) (byG[g] = byG[g] || []).push(p); }
  LIBFOR = a;
  return (LIBC = SPECIES.map(x => { const yours = bySp[x.s] || []; return { code: x.s, x, s: x.s, c: x.c, f: x.f, g: x.g, o: x.o, kind: x.kind,
    tx: L_NATIVE.includes(x.s) ? 'native' : L_INTRO.includes(x.s) ? 'introduced' : null, near: L_NEAR.includes(x.s), bloom: L_BLOOM.includes(x.s), nox: txNoxious(x.s),
    pets: A[x.g.toLowerCase()] || null, yours, genus: (byG[x.g.toLowerCase()] || []).filter(p => !yours.includes(p)) }; }));
}
const libOf = s => lib().find(r => r.s.toLowerCase() === String(s || '').toLowerCase());
const txWord = r => r.tx === 'native' ? 'Native' : r.tx === 'introduced' ? 'Introduced' : 'Not wild here';
const petWord = r => r.pets === 'toxic' ? 'Toxic' : r.pets === 'nontoxic' ? 'Safe' : 'Not listed';
const yoursKey = r => r.yours.length ? 'have' : r.genus.length ? 'genus' : wishOf(r.s) ? 'wish' : 'none';
const yoursHtml = r => [r.yours.length ? `You have ${r.yours.length}: ${codeLinks(r.yours)}` : r.genus.length ? `Same genus as ${codeLinks(r.genus, 1)}` : '', wishOf(r.s) ? 'On your wishlist' : ''].filter(Boolean).join(' · ');
const LFK = {      /* each filter: its title, its choices, and what a row must be to match a choice */
  kind: ['Kind', () => Object.keys(KIND1).map(k => [k, KIND1[k]]), (r, v) => r.kind === v],
  tx: ['In Texas', () => [['native', 'Native'], ['introduced', 'Introduced'], ['none', 'Not wild here'], ['nox', 'On the invasive list']], (r, v) => v === 'nox' ? !!r.nox : v === 'none' ? !r.tx : r.tx === v],
  near: ['Near home', () => [['wild', 'Recorded wild near home'], ['bloom', `Flowering in ${MONTH}`], ['no', 'Not recorded near home']], (r, v) => v === 'wild' ? r.near : v === 'bloom' ? r.bloom : !r.near],
  pets: ['Dogs and cats', () => [['nontoxic', 'Safe'], ['toxic', 'Toxic'], ['', 'Not listed']], (r, v) => (r.pets || '') === v],
  yours: ['Yours', () => [['have', 'You have it'], ['genus', 'Same genus as one of yours'], ['wish', 'On your wishlist'], ['none', 'None of these']], (r, v) => v === 'wish' ? !!wishOf(r.s) : v === 'none' ? yoursKey(r) === 'none' : v === 'have' ? r.yours.length > 0 : !r.yours.length && r.genus.length > 0],
  fam: ['Family', () => Object.keys(FAMS).sort().map(f => [f, f]), (r, v) => r.f === v] };
const libRows = () => lib().filter(r => Object.keys(LFK).every(k => !S.lf[k].length || S.lf[k].some(v => LFK[k][2](r, v))));
const libChosen = () => Object.keys(LFK).filter(k => S.lf[k].length).length;
function libFilters() {
  const L = lib(), m = S.lf, box = (key, v, l) => `<label><input type="checkbox" data-xc="lf" data-key="${key}" value="${h(v)}"${m[key].includes(v) ? ' checked' : ''}>${h(l)}<span>${L.filter(r => LFK[key][2](r, v)).length}</span></label>`;
  const fold = (key, inner) => `<details data-fk="l-${key}" class="${m[key].length ? 'on' : ''}"${S.fopen.has('l-' + key) ? ' open' : ''}><summary>${LFK[key][0]}${m[key].length ? ` <em>${m[key].length} chosen</em>` : ''}</summary><div class="opts">${inner}</div></details>`;
  /* the category rule: a list of more than ten in more than one category has each category's title as a tick box for all of it, with a count */
  const fams = Object.keys(KIND1).map(k => { const mine = Object.keys(FAMS).filter(f => FAMS[f][1] === k).sort(), n = mine.filter(f => m.fam.includes(f)).length; return mine.length ? `<label class="fgrp"><input type="checkbox" data-xc="lfgroup" data-g="${k}"${n === mine.length ? ' checked' : ''}${n && n < mine.length ? ' data-some="1"' : ''} aria-label="${h(KIND1[k])}: all ${mine.length} families">${h(KIND1[k])}<span>${n} of ${mine.length}</span></label>` + mine.map(f => box('fam', f, f)).join('').replace(/<label>/g, '<label class="fsub">') : ''; }).join('');
  return `<aside class="filters" aria-label="Filters"><div class="top"><h2>Filters</h2><button type="button" class="btn" data-x="lclear">Clear</button><button type="button" class="icon lt" data-act="filters" aria-label="Tuck the filters away${KP('filters')}" title="Tuck the filters away${KP('filters')}">${svg(IC.panel)}</button></div>
${['kind', 'tx', 'near', 'pets', 'yours'].map(k => fold(k, LFK[k][1]().map(([v, l]) => box(k, v, l)).join(''))).join('')}${fold('fam', fams)}</aside>`;
}
function libBox() {
  const r = libRows(), af = libChosen();
  const cols = [{ k: 'name', l: 'Plant', h: x => `<a href="#" data-x="spopen" data-v="${h(x.s)}"><strong>${h(x.c || x.s)}</strong></a>`, s: x => (x.c || x.s).toLowerCase() },
    { k: 'sci', l: 'Scientific name', h: x => `<span class="sci">${h(x.s)}</span>`, s: x => x.s.toLowerCase() }, { k: 'fam', l: 'Family', h: x => h(x.f), s: x => x.f },
    { k: 'kind', l: 'Kind', h: x => KIND1[x.kind], s: x => Object.keys(KIND1).indexOf(x.kind) },
    { k: 'tx', l: 'In Texas', h: x => `<span class="rng">${txWord(x)}${x.nox ? ' <span class="tag bad">Invasive list</span>' : ''}</span>`, s: x => (x.nox ? 0 : 4) + ['native', 'introduced', null].indexOf(x.tx) },
    { k: 'near', l: 'Near home', h: x => x.near ? (x.bloom ? 'Wild, flowering now' : 'Wild') : x.bloom ? 'Flowering now' : '', s: x => (x.near ? 0 : 2) + (x.bloom ? 0 : 1) },
    { k: 'pets', l: 'Dogs and cats', h: x => petWord(x), s: x => ['toxic', 'nontoxic', null].indexOf(x.pets) }, { k: 'yours', l: 'Yours', h: yoursHtml, s: x => ['have', 'genus', 'wish', 'none'].indexOf(yoursKey(x)) * 1000 - x.yours.length },
    { k: 'genus', l: 'Genus', off: 1, h: x => `<i>${h(x.g)}</i>`, s: x => x.g }, { k: 'order', l: 'Order', off: 1, h: x => h(x.o), s: x => x.o }];
  return `<div class="tools"><strong>Species · ${r.length}</strong><span class="gap"></span>${tbtn('Show every species', 'data-x="lclear"', af)}${UI.filters ? '' : `<button type="button" class="btn" data-act="filters" aria-label="Open the filters${KP('filters')}">${svg(IC.filter, 20)}Filters${af ? ' · ' + af : ''}</button>`}</div>
${tbl('lib', cols, r, { all: lib() }, 'No species matches the filters.')}
<div class="foot"><span>Choose a name to open its page. Working test: a sample of ${SPECIES.length} species, not the app's whole list.</span></div>`;
}
function libraryPage() {
  if (S.gd) return guidePage();
  return pageHead('Library', `${SPECIES.length} plant species in the working test's sample`, '<button type="button" class="btn big" data-x="gdopen">Propagation and breeding guide</button>')
    + `<section class="box" id="lbox" aria-label="Species">${libBox()}</section>`;
}
const someMarks = () => { for (const b of $$('.filters input[data-some]')) b.indeterminate = true; };
function libRedraw(side) { keepFocus(() => { const fa = $('.filters'); if (side && fa) { const st = fa.scrollTop; fa.outerHTML = libFilters(); $('.filters').scrollTop = st; someMarks(); } const b = $('#lbox'); if (b) { b.innerHTML = libBox(); dressTables(); fitTables(); } }); }
XC.lf = el => { const k = el.dataset.key; S.lf[k] = el.checked ? [...S.lf[k], el.value] : S.lf[k].filter(x => x !== el.value); delete S.pgs.lib; libRedraw(true); };
XC.lfgroup = el => { const mine = Object.keys(FAMS).filter(f => FAMS[f][1] === el.dataset.g); S.lf.fam = S.lf.fam.filter(f => !mine.includes(f)).concat(el.checked ? mine : []); delete S.pgs.lib; libRedraw(true); };
X.lclear = () => { S.lf = blankLF(); delete S.find.lib; render(); };

/* ----- a species' page ----- */
const wishOf = s => watch().find(w => w.kind === 'plant' && !w.got && (w.sci || '').toLowerCase() === String(s).toLowerCase());
/* a fact of the species as his plants of it hold it: the one value where they agree; where they differ, each value with how many plants hold it (when short enough to read), or a plain line saying so */
const agreed = (ps, fn) => { const all0 = ps.map(fn).filter(Boolean), v = [...new Set(all0)]; return v.length === 1 ? v[0] : !v.length ? '' : v.length <= 3 && v.every(x => plainText(x).length <= 34) ? v.map(x => `${x} <span class="muted">(${all0.filter(y => y === x).length} of yours)</span>`).join('; ') : '<span class="muted">Your plants of it differ.</span>'; };
function speciesPage() {
  const r = libOf(S.sp), x = r.x, w = wishOf(x.s), ps = r.yours, tab = S.spt;
  const tags = [r.tx === 'native' ? 'Native to Texas' : r.tx === 'introduced' ? 'Introduced in Texas' : '', r.nox ? '<span class="tag bad">On the Texas invasive list</span>' : '', r.near ? 'Recorded wild near home' : '', r.bloom ? 'Flowering near home now' : '',
    r.pets === 'nontoxic' ? 'Safe for dogs and cats' : r.pets === 'toxic' ? 'Toxic to dogs and cats' : '', ps.length ? `You have ${ps.length}` : '', w ? 'On your wishlist' : ''].filter(Boolean).map(t => /^</.test(t) ? t : `<span class="tag">${t}</span>`).join(' ');
  const syn = Object.keys(SP_SYN).filter(k => SP_SYN[k] === x.s).map(k => k[0].toUpperCase() + k.slice(1)), gen = SPECIES.filter(y => y.g === x.g && y !== x);
  const home = `<section class="panel"><h2>Here at home</h2><dl class="facts">${row('In Texas', txWord(r))}${row('Texas noxious and invasive list', r.nox ? `<span class="tag bad">On the list</span> as ${h(r.nox)}` : 'Not on it', r.nox ? 'It may not be sold, given away or brought into the state.' : '')}
${row('Near home', r.near ? `Recorded growing wild near ${h(META.place)}` : 'Not recorded growing wild near home', r.bloom ? `Seen flowering there in ${MONTH}.` : '')}${r.near ? row('Outside all year', 'Likely', 'It grows wild near you, so it copes with the weather here.') : ''}
${row('Dogs and cats', r.pets ? `ASPCA lists <i>${h(x.g)}</i> as ${r.pets === 'toxic' ? 'toxic' : 'non-toxic'}` : 'Not on the ASPCA lists', 'If a pet may have eaten a plant, call your vet or ASPCA Animal Poison Control at (888) 426-4435.')}</dl>
<p class="muted" style="font-size:15px">Working test: these answers are a sample standing in for the USDA lists, iNaturalist and the ASPCA lists. Only the Texas noxious list is the app's own.</p></section>`;
  const mine = `<section class="panel"><h2>Yours · ${ps.length}</h2>${ps.length ? `<div class="splist">${ps.map(p => `<div>${plink(p)}<span class="muted">${p.code} · ${h(whereText(p))}</span></div>`).join('')}</div>` : `<p class="muted">You have no plant of this species.${r.genus.length ? ` Same genus: ${codeLinks(r.genus, 6)}.` : ''}</p>`}</section>`;
  const wish = w ? `<section class="panel"><h2>Your wishlist</h2><p>Added by ${h(w.by)} on ${fmtShort(w.added)}, ${w.added.slice(0, 4)}.${w.where ? ` Where to find it: ${h(w.where)}.` : ''}</p><div><button type="button" class="btn" data-go="discover" data-sub="Shopping">Open Shopping</button></div></section>` : '';
  const about = `<section class="panel"><h2>About</h2><p class="muted">In the app, photos from iNaturalist (each with the photographer's name and licence) and the description from Wikipedia show here, with a link to read more. The working test cannot reach either, so it shows none.</p></section>`;
  let body;
  if (tab === 'care') {
    const f = (l, fn, small) => row(l, agreed(ps, fn), small);
    body = ps.length ? `<section class="panel" style="max-width:900px"><h2>Care and facts</h2><dl class="facts">${f('Light', lightHtml)}${f('Hours of light', hoursHtml)}${f('Temperature (°F)', p => rangeHtml(p.temp_ideal_low, p.temp_ideal_high, 'degrees Fahrenheit'))}${f('Humidity (%)', p => rangeHtml(p.humidity_low, p.humidity_high, 'percent'))}${f('Soil pH', p => rangeHtml(p.soil_ph_low, p.soil_ph_high, 'pH'))}
${f('Cold zones (USDA)', zoneHtml)}${f('Heat zones (AHS)', p => rangeHtml(p.heat_zone_low, p.heat_zone_high, 'AHS heat zones'))}${f('Type', p => h(p.plant_type || ''))}${f('Growth cycle', p => h(p.growth_cycle || ''))}${f('Growth', p => h(p.growth_rate || ''))}${f('Lifespan', p => h(p.lifespan || ''))}${f('From', p => h(p.native_range || ''))}${f('Flowers', p => h(p.bloom || ''))}${f('Pets', p => h(p.pet_safety || ''))}</dl>
<p class="muted" style="font-size:15px">From ${ps.length === 1 ? 'your plant' : `your ${ps.length} plants`} of this species (${codeLinks(ps, 6)}): ${ps.length === 1 ? 'the facts on its record' : 'where they differ, each value is shown with how many of them hold it'}. A new plant of this species starts with ${ps.length === 1 ? 'these' : 'the values they agree on'}.</p></section>`
      : `<section class="panel" style="max-width:900px"><h2>Care and facts</h2><p class="muted">No plant of yours is this species, so the record holds no facts for it yet. The facts kept for a species come from the plants of it in the record; add one and what you enter shows here.</p></section>`;
  } else if (tab === 'names') {
    body = `<div class="cols"><section class="panel"><h2>Names</h2><dl class="facts">${row('Scientific name', `<i>${h(x.s)}</i>`)}${row('Common name', h(x.c))}${row('Also written as', syn.map(s => `<i>${h(s)}</i>`).join(', '), syn.length ? 'An older or other name the species list knows it by.' : '')}${row('Genus', `<i>${h(x.g)}</i>`, gen.length ? `Also in the sample: ${gen.map(y => spLink(y)).join(', ')}.` : 'The only species of its genus in the sample.')}${row('Family', h(x.f))}${row('Order', h(x.o))}${row('Kingdom', h(x.kd))}${row('Kind', h(KINDW[x.kind]))}</dl></section>
<section class="panel"><h2>Range</h2><dl class="facts">${row('In Texas', txWord(r), r.tx ? 'From the USDA list for the state (a sample here).' : 'Not on the USDA list for the state (a sample here).')}${row('Near home', r.near ? 'Recorded growing wild' : 'Not recorded growing wild')}${row('From', agreed(ps, p => h(p.native_range || '')), ps.length ? 'As your own record of it says.' : '')}</dl><p class="muted" style="font-size:15px">In the app the US states it grows wild in are listed here, from the USDA lists. The working test's sample holds only the answer for Texas.</p></section></div>`;
  } else if (tab === 'alike') {
    const al = lookAlikes(x, 8).map(y => libOf(y.s));
    const cols = [{ k: 'name', l: 'Plant', h: y => `<a href="#" data-x="spopen" data-v="${h(y.s)}"><strong>${h(y.c || y.s)}</strong></a>`, s: y => (y.c || y.s).toLowerCase() }, { k: 'sci', l: 'Scientific name', h: y => `<span class="sci">${h(y.s)}</span>`, s: y => y.s },
      { k: 'fam', l: 'Family', h: y => h(y.f), s: y => y.f }, { k: 'why', l: 'Why it is here', h: y => y.g === x.g ? 'Same genus' : 'Same family', s: y => y.g === x.g ? 0 : 1 }, { k: 'yours', l: 'Yours', h: yoursHtml, s: y => -y.yours.length }];
    body = `<section class="box" aria-label="Looks like">${tbl('alike', cols, al, { sort: 'why' }, 'No other species of its genus or family is in the sample.')}<div class="foot"><span>The app takes look-alikes from the picture checker: species whose pictures sit close together. The working test offers the others of its genus, then of its family.</span></div></section>`;
  } else body = `<div class="two"><div style="flex:1 1 0;min-width:0;display:flex;flex-direction:column;gap:20px">${mine}${wish}${about}</div><div style="width:520px;flex-shrink:0">${home}</div></div>`;
  return crumbs(['<a href="#" data-go="discover" data-sub="Library">Library</a>'])
    + `<header class="head"><div class="t"><h1>${h(x.c || x.s)}</h1><span><i>${h(x.s)}</i> · ${h(x.f)}</span></div><button type="button" class="btn big" data-x="spadd">Add to my plants</button><button type="button" class="btn big${w ? '' : ' pri'}" data-x="spwish">${w ? 'Take off the wishlist' : 'Add to the wishlist'}</button></header>
${tags ? `<div class="soonlist">${tags}</div>` : ''}${ctab('sptab', tab, [['overview', 'Overview'], ['care', 'Care and facts'], ['names', 'Names and range'], ['alike', 'Looks like']])}${body}`;
}
X.sptab = el => { S.spt = el.dataset.v; render(); };
X.spadd = () => { const x = SP_BY[S.sp.toLowerCase()]; startAddQuiet(); S.add.name = x.c || ''; S.add.sci = x.s; go('add'); };
X.spwish = () => { const x = SP_BY[S.sp.toLowerCase()], w = wishOf(x.s); snap(); const W = watchMut();
  if (w) { P.watch = W.filter(i => i.id !== w.id); save(); render(); return toast(`${x.c || x.s} is off the wishlist.`, true); }
  W.push({ id: Math.max(0, ...W.map(i => i.id)) + 1, what: x.c || x.s, sci: x.s, kind: 'plant', max: '', stock: false, where: '', notes: '', added: TODAY, by: me(), got: null }); save(); render(); toast(`${x.c || x.s} is on the wishlist. Shopping watches the stores for it.`, true); };

/* ----- Around home ----- */
function aroundRows(t) {
  if (t === 'fungi') return finds().filter(f => (f.found_on || '').slice(0, 7) === TODAY.slice(0, 7)).map(f => ({ code: f.code, c: f.name || 'Not named yet', s: f.scientific_name || '', f: '', kindW: 'Fungus', open: `data-x="fopen" data-v="${f.code}"`, notes: [`Your find ${f.code}, ${fmtShort(f.found_on)}`, h(f.id_status)] }));
  return lib().filter(r => t === 'bloom' ? r.bloom : r.near).map(r => ({ code: r.s, c: r.c || r.s, s: r.s, f: r.f, kindW: KIND1[r.kind], open: `data-x="spopen" data-v="${h(r.s)}"`,
    notes: [r.tx === 'native' ? 'Native' : r.tx === 'introduced' ? 'Introduced' : '', r.nox ? '<span class="tag bad">Invasive list</span>' : '', t !== 'bloom' && r.bloom ? 'Flowering now' : '', r.pets === 'toxic' ? 'Toxic to dogs and cats' : '', r.yours.length ? `You have ${r.yours.length}` : '', wishOf(r.s) ? 'On your wishlist' : ''].filter(Boolean) }));
}
function aroundPage() {
  const t = S.at, n = k => aroundRows(k).length, rows = aroundRows(t);
  const cols = [{ k: 'name', l: 'Plant or fungus', h: x => `<a href="#" ${x.open}><strong>${h(x.c)}</strong></a>`, s: x => x.c.toLowerCase() }, { k: 'sci', l: 'Scientific name', h: x => `<span class="sci">${h(x.s)}</span>`, s: x => x.s.toLowerCase() },
    { k: 'fam', l: 'Family', h: x => h(x.f), s: x => x.f }, { k: 'kind', l: 'Kind', h: x => x.kindW, s: x => x.kindW }, { k: 'note', l: 'Good to know', h: x => x.notes.join(' · '), s: x => -x.notes.length }];
  const title = t === 'bloom' ? `Flowering in ${MONTH}` : t === 'fungi' ? `Fungi in ${MONTH}` : 'Recorded wild near home';
  return pageHead('Around home', `Growing wild near ${h(META.place)}`, '<button type="button" class="btn big" data-go="places" data-sub="Homes">Edit the place</button>')
    + `<p class="status bad">${svg(IC.warn, 18)} <strong>Never eat a wild mushroom because of an app, a photo, or this record.</strong> Deadly mushrooms look like edible ones, and photo IDs are often wrong.</p>
${ctab('attab', t, [['bloom', `Flowering in ${MONTH} · ${n('bloom')}`], ['fungi', `Fungi in ${MONTH} · ${n('fungi')}`], ['near', `Recorded wild near home · ${n('near')}`]])}
<section class="box" aria-label="${title}"><div class="tools"><strong>${title} · ${rows.length}</strong><span class="gap"></span></div>${tbl('around-' + t, cols, rows, {}, t === 'fungi' ? `No find of yours is dated ${MONTH}. In the app, the fungi others recorded near home this month are listed here too.` : 'Nothing in the sample.')}
<div class="foot"><span>${t === 'fungi' ? 'Your own finds this month, from Mushrooms. The working test cannot reach iNaturalist for the fungi others recorded.' : 'Choose a name to open its page in the library. Working test: a sample stands in for iNaturalist, so there is no count of records.'}</span><span class="gap"></span><button type="button" class="btn" data-go="discover" data-sub="${t === 'fungi' ? 'Mushrooms' : 'Library'}">${t === 'fungi' ? 'Open Mushrooms' : 'See them in the library'}</button></div></section>`;
}
X.attab = el => { S.at = el.dataset.v; render(); };

/* ----- Shopping: what is watched, the stores, one store, the list for a visit ----- */
const SEEDW = [{ id: 1, what: 'Texas bluebonnet', sci: 'Lupinus texensis', kind: 'plant', max: '', stock: false, where: 'Wildseed Farms', notes: '', added: '2026-11-18', by: 'Ethan', got: null, seed: 1 }];
const watch = () => P.watch || SEEDW;
function watchMut() { if (!P.watch) P.watch = JSON.parse(JSON.stringify(SEEDW)); return P.watch; }
const SK = () => META.shop.kinds, kindLabel = k => (SK().find(x => x.key === k) || {}).label || k, kind1 = k => k === 'plant' ? 'Wishlist plant' : kindLabel(k);
const stores = () => META.shop.stores.concat(P.shopsAdded || []).map(s => Object.assign({}, s, (P.shopEdits || {})[s.key]));
const storeOf = k => stores().find(s => s.key === k);
const nearWord = s => s.local ? h(s.home_name) + (s.online ? ', and online' : '') : 'Online';
const howWord = s => s.kind === 'api' ? 'Searches its listings' : s.kind === 'page' ? 'Call or visit' : 'Finds out on the first check';
const carriesIt = (s, k) => s.carries.length ? s.carries.includes(k) : !!s.online;      /* an online store with nothing set is searched for everything */
const storesFor = (k, home) => stores().filter(s => s.enabled && s.local && carriesIt(s, k) && (!home || s.home_name === home));
const money = v => Number.isInteger(+v) ? String(+v) : (+v).toFixed(2);
const NOCHECK = 'The working test cannot reach the stores, so nothing is checked and no price is shown.';
const storeHomes = () => [...new Set(stores().filter(s => s.local).map(s => s.home_name))];
function shopPage() {
  const W = watch(), want = W.filter(w => !w.got), t = S.sht, st = stores();
  const tabs = ctab('shtab', t, [['watch', `Watching · ${want.length}`], ['stores', `Stores · ${st.length}`], null, ['list', 'Shopping list']]);
  if (t === 'stores') {
    const rows = st.filter(s => (S.snear === 'all' || (S.snear === 'online' ? s.online : s.local && s.home_name === S.snear)) && (!S.scar || s.carries.includes(S.scar)));
    const cols = [{ k: 'name', l: 'Store', h: s => `<a href="#" data-x="stopen" data-v="${h(s.key)}"><strong>${h(s.name)}</strong></a>`, s: s => s.name.toLowerCase() },
      { k: 'near', l: 'Near', h: nearWord, s: s => (s.local ? '0' + (HOMES.findIndex(x => x.name === s.home_name) + 1 || 9) : '1') + String(100 + s.sort) }, { k: 'car', l: 'Carries', h: s => s.carries.length ? h(s.carries.map(kindLabel).join(', ').replace(/^./, c => c.toUpperCase()).replace(/, ./g, c => c.toLowerCase())) : '<span class="muted">Not set</span>', s: s => -s.carries.length },
      { k: 'how', l: 'How it is checked', h: howWord, s: howWord }, { k: 'phone', l: 'Phone', h: s => h((s.phone || '').split(';')[0]), s: s => s.phone || '~' }, { k: 'last', l: 'Last check', h: () => 'Not checked', s: () => 0 },
      { k: 'on', l: 'Check it', h: s => `<label class="onoff"><input type="checkbox" data-xc="ston" value="${h(s.key)}"${s.enabled ? ' checked' : ''} aria-label="Check ${h(s.name)}">${s.enabled ? 'On' : 'Off'}</label>`, s: s => s.enabled ? 0 : 1 },
      { k: 'web', l: 'Website', off: 1, h: s => `<a href="${h(s.website || s.url)}" target="_blank" rel="noopener">${h((s.website || s.url).replace(/^https?:\/\/(www\.)?/, '').replace(/\/.*$/, ''))}</a>`, s: s => s.website || s.url }, { k: 'addr', l: 'Address', off: 1, h: s => h(s.address), s: s => s.address || '~' }];
    const cnt = v => st.filter(s => v === 'online' ? s.online : s.local && s.home_name === v).length, hs = storeHomes();
    return pageHead('Shopping', 'Every store Shopping checks or lists', '<button type="button" class="btn pri big" data-x="stadd">' + svg(IC.plus, 20) + 'Add a store</button>') + tabs
      + `<section class="box" aria-label="Stores"><div class="tools"><strong>Stores · ${rows.length}</strong><span class="seg" role="group" aria-label="Near">${segBtn('snear', 'all', `All · ${st.length}`, S.snear === 'all')}${hs.map(x => segBtn('snear', h(x), `${h(x)} · ${cnt(x)}`, S.snear === x)).join('')}${segBtn('snear', 'online', `Online · ${cnt('online')}`, S.snear === 'online')}</span>
<label class="showsel">Carries<select class="inp" data-xc="scar" style="width:auto">${opts(SK().map(k => [k.key, k.label]), S.scar, 'Anything')}</select></label><span class="gap"></span></div>
${tbl('stores', cols, rows, { all: st, sort: 'near' }, 'No store matches.')}<div class="foot"><span>${hs.map(x => `${cnt(x)} near ${h(x)}`).join(', ')}${HOMES.filter(x => !hs.includes(x.name)).map(x => `, none near ${h(x.name)}`).join('')}, and ${cnt('online')} online. ${shopEveryWords()}; the working test checks none.</span><span class="gap"></span><button type="button" class="btn" data-x="shophours">Edit how often</button></div></section>`;
  }
  if (t === 'list') return listPage(tabs);
  const rows = (S.wk === 'got' ? W.filter(w => w.got) : want.filter(w => !S.wk || w.kind === S.wk));
  const cols = [{ k: 'what', l: 'What', h: w => (w.sci && SP_BY[w.sci.toLowerCase()] ? `<a href="#" data-x="spopen" data-v="${h(w.sci)}"><strong>${h(w.what)}</strong></a>` : `<strong>${h(w.what)}</strong>`) + testTag(w), s: w => w.what.toLowerCase() },
    { k: 'sci', l: 'Scientific name', off: 1, h: w => `<span class="sci">${h(w.sci || '')}</span>`, s: w => w.sci || '~' }, { k: 'kind', l: 'Kind', h: w => h(kind1(w.kind)), s: w => SK().findIndex(x => x.key === w.kind) },
    { k: 'price', l: 'Best price ($)', h: w => w.got ? `Got ${fmtShort(w.got)}` : 'Not checked', s: () => 0 }, { k: 'n', l: 'Listings', r: 1, h: () => '0', s: () => 0 },
    /* the range rule: the symbol and the number in the cell, the unit in the column's title; so the price alert and the in-stock alert are a column each */
    { k: 'alert', l: 'Price alert ($)', h: w => w.max !== '' && w.max != null ? `<span class="rng" title="${money(w.max)} dollars or less" aria-label="${money(w.max)} dollars or less">≤${money(w.max)}</span>` : '', s: w => (w.max === '' || w.max == null ? 1e9 : +w.max) }, { k: 'stock', l: 'In-stock alert', h: w => w.stock ? 'On' : '', s: w => w.stock ? 0 : 1 },
    { k: 'where', l: 'Where to find it', h: w => { const n = storesFor(w.kind, S.wnear).length; return [h(w.where), n ? `${plural(n, 'store')} ${S.wnear ? 'near ' + h(S.wnear) : 'you can visit'} that carry ${h(kindLabel(w.kind).toLowerCase())}` : ''].filter(Boolean).join(', and ') || `No store ${S.wnear ? 'near ' + h(S.wnear) : 'you can visit'} is set to carry ${h(kindLabel(w.kind).toLowerCase())}`; }, s: w => w.where || '~' },
    { k: 'added', l: 'Added', h: w => `${h(w.by)}, ${fmtShort(w.added)}`, s: w => w.added },
    { k: 'act', l: '', h: w => `<span class="bar" style="flex-wrap:nowrap;gap:6px">${w.got ? `<button type="button" class="btn" data-x="wgot" data-v="${w.id}">Want it again</button>` : `<button type="button" class="btn" data-x="wgot" data-v="${w.id}">Got it</button>`}<button type="button" class="btn" data-x="wedit" data-v="${w.id}">Edit</button><button type="button" class="btn warn" data-x="wdel" data-v="${w.id}">Remove</button></span>`, s: () => 0 }];
  const by = SK().map(k => [k, want.filter(w => w.kind === k.key).length]), has = by.filter(x => x[1]), not = by.filter(x => !x[1]), got = W.filter(w => w.got).length;
  const sum = want.length ? `${plural(want.length, 'thing')} watched: ${has.map(([k, n]) => `${n} ${n === 1 && k.key === 'plant' ? 'wishlist plant' : k.label.toLowerCase()}`).join(', ')}${not.length ? `, and no ${not.map(([k]) => k.label.toLowerCase()).join(', ').replace(/, ([^,]*)$/, ' or $1')} yet` : ''}.` : 'Nothing is watched yet.';
  return pageHead('Shopping', `Wishlist plants and supplies you are watching for`, '<button type="button" class="btn pri big" data-x="wnew">' + svg(IC.plus, 20) + 'Add something to watch</button>') + tabs
    + `<section class="box" aria-label="Watching"><div class="tools"><strong>${S.wk === 'got' ? 'Got' : 'Watching'} · ${rows.length}</strong>${showSel('wk', S.wk, [['', 'Everything wanted', want.length]].concat(has.map(([k, n]) => [k.key, k.label, n])).concat(got ? [['got', 'Got', got]] : []))}
<label class="showsel">Stores near<select class="inp" data-xc="wnear" style="width:auto">${opts(storeHomes(), S.wnear, 'Every home')}</select></label><span class="gap"></span><button type="button" class="btn" data-x="wcheck">Check the stores now</button></div>
${tbl('watch', cols, rows, { all: W }, S.wk === 'got' ? 'Nothing is marked as got.' : 'Nothing is watched yet. Add a plant from its page in the library, or a supply with "Add something to watch".')}
<div class="foot"><span>${sum} A plant is added from its page in the library. Working test: no store is checked.</span><span class="gap"></span><button type="button" class="btn" data-go="discover" data-sub="Library">Open the library</button></div></section>`;
}
X.shtab = el => { S.sht = el.dataset.v; S.store = null; render(); };
X.snear = el => { S.snear = el.dataset.v; delete S.pgs.stores; render(); };
XC.scar = el => { S.scar = el.value; delete S.pgs.stores; render(); };
XC.wk = el => { S.wk = el.value; render(); };
XC.wnear = el => { S.wnear = el.value; render(); };
X.wcheck = () => toast(NOCHECK);
X.stopen = el => { S.store = el.dataset.v; S.sht = 'stores'; S.resetScroll = true; S.pop = null; if (S.page !== 'discover' || S.sub !== 'Shopping') return go('discover', { sub: 'Shopping', store: el.dataset.v }); render(); };
const shopEdit = (key, vals) => { P.shopEdits = P.shopEdits || {}; P.shopEdits[key] = Object.assign({}, P.shopEdits[key], vals); save(); };
XC.ston = el => { snap(); shopEdit(el.value, { enabled: el.checked ? 1 : 0 }); render(); toast(`${storeOf(el.value).name} is ${el.checked ? 'checked again' : 'no longer checked'}.`, true); };
function watchDialog(w) {
  const isNew = !w; w = w || { what: '', sci: '', kind: 'plant', max: '', stock: false, where: '', notes: '' };
  dialog(isNew ? 'Add something to watch' : `Edit: ${h(w.what)}`, `<div class="fields" style="grid-template-columns:1fr 1fr"><label class="fl">What<input class="inp" name="what" type="text" value="${h(w.what)}" placeholder="A plant, a pot, a mix" required></label><label class="fl">Kind<select class="inp" name="kind">${opts(SK().map(k => [k.key, k.key === 'plant' ? 'Wishlist plant' : k.label]), w.kind)}</select></label>
<label class="fl">Scientific name<input class="inp" name="sci" type="text" list="wsp" value="${h(w.sci || '')}" placeholder="For a plant"><datalist id="wsp">${SPECIES.map(x => `<option value="${h(x.s)}">${h(x.c)}</option>`).join('')}</datalist></label><label class="fl">Where to find it<input class="inp" name="where" type="text" value="${h(w.where || '')}" placeholder="A nursery, a website"></label>
<label class="fl">Alert at or under ($)<input class="inp" name="max" type="number" min="0.01" step="0.01" inputmode="decimal" value="${h(w.max)}" placeholder="No price alert"></label><label class="fl" style="justify-content:flex-end"><span style="display:flex;align-items:center;gap:10px;min-height:44px;font-weight:400"><input type="checkbox" name="stock"${w.stock ? ' checked' : ''}>Alert me when a store has it in stock</span></label></div>
<label class="fl">Notes<textarea class="inp" name="notes" rows="3">${h(w.notes || '')}</textarea></label><p class="muted" style="margin:0">Shipping is not in a price alert. The working test checks no store, so no alert will come.</p>`, isNew ? 'Add it' : 'Save', fd => {
    const what = fd.get('what').trim(); if (!what) return false; const sp = findSpecies(fd.get('sci'));
    const v = { what, sci: sp ? sp.s : fd.get('sci').trim(), kind: fd.get('kind'), max: fd.get('max') === '' ? '' : Math.max(0.01, +fd.get('max')), stock: !!fd.get('stock'), where: fd.get('where').trim(), notes: fd.get('notes').trim() };
    snap(); const W = watchMut(); if (isNew) W.push(Object.assign({ id: Math.max(0, ...W.map(i => i.id)) + 1, added: TODAY, by: me(), got: null }, v)); else Object.assign(W.find(i => i.id === w.id), v, { seed: undefined });
    save(); render(); toast(isNew ? `Watching for ${what}.` : 'Saved.', true); });
}
X.wnew = () => watchDialog(null);
X.wedit = el => watchDialog(watch().find(w => w.id === +el.dataset.v));
X.wgot = el => { snap(); const w = watchMut().find(i => i.id === +el.dataset.v); w.got = w.got ? null : TODAY; save(); render(); toast(w.got ? `${w.what}: marked as got.${w.kind === 'plant' ? ' Add it to your plants from its page in the library.' : ''}` : `${w.what} is wanted again.`, true); };
X.wdel = el => { snap(); const W = watchMut(), w = W.find(i => i.id === +el.dataset.v); P.watch = W.filter(i => i !== w); save(); render(); toast(`${w.what} is no longer watched.`, true); };
function storeDialog(s) {
  const isNew = !s; s = s || { name: '', website: '', url: '', local: 1, online: 0, home_name: HOMES[0].name, address: '', phone: '', hours: '', email: '', carries: [] };
  dialog(isNew ? 'Add a store' : `Edit: ${h(s.name)}`, `<div class="fields" style="grid-template-columns:1fr 1fr"><label class="fl">Name<input class="inp" name="name" type="text" value="${h(s.name)}" required></label><label class="fl">Website<input class="inp" name="website" type="url" value="${h(s.website || s.url || '')}" placeholder="https://"></label>
<label class="fl">Near<select class="inp" name="near">${opts([...new Set(HOMES.map(x => x.name).concat(storeHomes()))], s.local ? s.home_name : '', 'Online only')}</select></label><label class="fl" style="justify-content:flex-end"><span style="display:flex;align-items:center;gap:10px;min-height:44px;font-weight:400"><input type="checkbox" name="online"${s.online ? ' checked' : ''}>It also sells online</span></label>
<label class="fl">Address<input class="inp" name="address" type="text" value="${h(s.address || '')}"></label><label class="fl">Phone<input class="inp" name="phone" type="text" value="${h(s.phone || '')}"></label>
<label class="fl">Hours<input class="inp" name="hours" type="text" value="${h(s.hours || '')}"></label><label class="fl">Email<input class="inp" name="email" type="email" value="${h(s.email || '')}"></label></div>`, isNew ? 'Add it' : 'Save', fd => {
    const name = fd.get('name').trim(); if (!name) return false; const near = fd.get('near'), web = fd.get('website').trim();
    const v = { name, website: web, url: web || s.url || '', local: near ? 1 : 0, online: near ? (fd.get('online') ? 1 : 0) : 1, home_name: near, address: fd.get('address').trim(), phone: fd.get('phone').trim(), hours: fd.get('hours').trim(), email: fd.get('email').trim() };
    snap(); if (isNew) { P.shopsAdded = P.shopsAdded || []; const key = 'own' + (P.shopsAdded.length + 1) + '-' + Date.now().toString(36); P.shopsAdded.push(Object.assign({ key, kind: near ? 'page' : 'auto', platform: null, carries: [], maps: '', enabled: 1, sort: 100 + P.shopsAdded.length, own: 1 }, v)); save(); S.store = key; S.sht = 'stores'; } else shopEdit(s.key, v);
    render(); toast(isNew ? `${name} is added. Say what it carries on its page.` : 'Saved.', true); });
}
X.stadd = () => storeDialog(null);
X.stedit = () => storeDialog(storeOf(S.store));
const findIt = s => `<dl class="facts">${row('Kind', s.local ? (s.online ? 'A store you can visit, which also sells online' : 'A store you can visit') : 'An online store')}${row('Address', h(s.address))}${row('Phone', h(s.phone))}${row('Hours', h(s.hours))}${row('Email', s.email ? `<a href="mailto:${h(s.email)}">${h(s.email)}</a>` : '')}${row('Website', s.website || s.url ? `<a href="${h(s.website || s.url)}" target="_blank" rel="noopener">${h((s.website || s.url).replace(/^https?:\/\/(www\.)?/, '').replace(/\/$/, ''))}</a>` : '')}</dl>`;
function storePage() {
  const s = storeOf(S.store), W = watch().filter(w => !w.got && carriesIt(s, w.kind)), notes = (P.shopNotes || {})[s.key] || [];
  const cols = [{ k: 'what', l: 'What', h: w => `<strong>${h(w.what)}</strong>`, s: w => w.what.toLowerCase() }, { k: 'kind', l: 'Kind', h: w => h(kind1(w.kind)), s: w => w.kind }, { k: 'list', l: 'Listing', h: () => 'Not checked', s: () => 0 }, { k: 'price', l: 'Price ($)', h: () => '', s: () => 0 }];
  return crumbs(['<a href="#" data-x="shtab" data-v="watch">Shopping</a>', '<a href="#" data-x="shtab" data-v="stores">Stores</a>'])
    + `<header class="head"><div class="t"><h1>${h(s.name)}</h1><span>${s.local ? 'Near ' + nearWord(s) : 'Online'}${s.enabled ? '' : ' · not checked'}</span></div><button type="button" class="btn big" data-x="wcheck">Check this store</button><button type="button" class="btn big" data-x="stedit">Edit details</button></header>
<div class="two"><section class="panel" style="width:520px;flex-shrink:0"><h2>Find it</h2>${findIt(s)}<p class="muted" style="font-size:15px">${s.own ? 'As you entered it.' : 'From the store\'s own website.'} Hours and phone numbers change: call before a long drive.</p>${s.maps ? `<div><a class="btn" href="${h(s.maps)}" target="_blank" rel="noopener">Open in a map</a></div>` : ''}</section>
<div style="flex:1 1 0;min-width:0;display:flex;flex-direction:column;gap:20px"><section class="panel"><h2>What it carries</h2><div class="ticks">${SK().map(k => `<label><input type="checkbox" data-xc="stcar" value="${k.key}"${s.carries.includes(k.key) ? ' checked' : ''}>${h(k.label)}</label>`).join('')}</div>
<p class="muted" style="font-size:15px">${s.carries.length ? '' : s.online ? 'Nothing is set, so it is searched for everything you watch. ' : 'Nothing is set, so it is on no shopping list. '}${s.kind === 'page' ? 'Its pages are read for the names you watch, with a price if the page shows one. Call to be sure. ' : ''}Last check: not checked. ${NOCHECK}</p></section>
<section class="box" aria-label="What you are watching that it could have"><div class="tools"><strong>What you are watching that it could have · ${W.length}</strong><span class="gap"></span></div>${tbl('storew', cols, W, {}, 'Nothing you are watching is of a kind this store carries.')}<div class="foot"><span>In the app this lists what was found here at the last check, with its price.</span></div></section>
<section class="panel"><h2>What they had</h2>${notes.length ? `<ul class="notes">${notes.map((n, i) => `<li><span>${h(n.text)}</span><small>${h(n.by)}, ${fmtShort(n.at)}</small><button type="button" class="btn" data-x="stnotedel" data-v="${i}">Remove</button></li>`).join('')}</ul>` : '<p class="muted">Notes after you call or visit. Everyone who can open the plant record sees them. No notes yet.</p>'}
<label class="fl">A note<textarea class="inp" id="stnote" rows="2" placeholder="What they had, what it cost, who you spoke to"></textarea></label><div><button type="button" class="btn" data-x="stnote">Save the note</button></div></section></div></div>`;
}
XC.stcar = el => { const s = storeOf(S.store); snap(); shopEdit(s.key, { carries: SK().map(k => k.key).filter(k => k === el.value ? el.checked : s.carries.includes(k)) }); keepFocus(render); toast(`${s.name}: ${el.checked ? 'carries' : 'does not carry'} ${kindLabel(el.value).toLowerCase()}.`, true); };
X.stnote = () => { const t = $('#stnote').value.trim(); if (!t) return toast('Write the note first.'); snap(); P.shopNotes = P.shopNotes || {}; (P.shopNotes[S.store] = P.shopNotes[S.store] || []).unshift({ text: t, by: me(), at: TODAY }); save(); render(); toast('Note saved.', true); };
X.stnotedel = el => { snap(); P.shopNotes[S.store].splice(+el.dataset.v, 1); save(); render(); toast('Note removed.', true); };

/* the list for one visit: everything wanted, with a tick for each, and anything else typed in */
const visitable = () => stores().filter(s => s.local && s.enabled);
function listPage(tabs) {
  const vs = visitable(), s = vs.find(x => x.key === S.lstore) || vs[0], T = P.listTicks || {}, big = !!UI.biglist;
  const want = watch().filter(w => !w.got), items = want.map(w => ({ id: 'w' + w.id, w, what: w.what, sci: w.sci, kindW: kind1(w.kind), ok: s ? carriesIt(s, w.kind) : false, note: [s && !carriesIt(s, w.kind) ? `Not a kind ${h(s.name)} is set to carry` : '', w.where && (!s || w.where !== s.name) ? `Also at ${h(w.where)}` : ''].filter(Boolean).join(' · ') }))
    .concat((P.listExtra || []).map(x => ({ id: 'x' + x.id, x, what: x.text, sci: '', kindW: 'Anything else', ok: true, note: '' })));
  const n = items.filter(i => T[i.id]).length, carries = sx => want.filter(w => carriesIt(sx, w.kind)).length;
  const cols = [{ k: 'what', l: 'What', h: i => `<strong>${h(i.what)}</strong>${i.sci ? ` <span class="sci">${h(i.sci)}</span>` : ''}`, s: i => (i.ok ? '0' : '1') + i.what.toLowerCase() }, { k: 'kind', l: 'Kind', h: i => h(i.kindW), s: i => i.kindW }, { k: 'note', l: 'Good to know', h: i => i.note, s: i => i.note },
    { k: 'act', l: '', h: i => i.x ? `<button type="button" class="btn" data-x="lxdel" data-v="${i.x.id}">Take off the list</button>` : '', s: () => 0 }];
  const hs = [...new Set(vs.map(x => x.home_name))];
  return pageHead('Shopping', 'What to look for on a visit, from everything you are watching', `<button type="button" class="btn big" data-x="lbig" aria-pressed="${big}">Large print</button><button type="button" class="btn big" data-x="lprint">Print</button>`) + tabs
    + (s ? `<div class="two"><section class="box${big ? ' bigprint' : ''}" style="flex:1 1 0;min-width:0" aria-label="Shopping list"><div class="tools"><strong>Shopping list · ${items.length}</strong><label class="showsel">Store<select class="inp" data-xc="lstore" style="width:auto">${hs.map(hn => `<optgroup label="Near ${h(hn)}">${opts(vs.filter(x => x.home_name === hn).map(x => [x.key, `${x.name} (carries ${carries(x)} of these)`]), s.key)}</optgroup>`).join('')}</select></label>${tbtn('Clear the ticks', 'data-x="lclearticks"', n)}<span class="gap"></span></div>
${tbl('slist', cols, items, { tick: i => `<input type="checkbox" data-xc="ltick" value="${i.id}" aria-label="Got ${h(i.what)}"${T[i.id] ? ' checked' : ''}>`, row: i => T[i.id] ? 'class="on"' : '' }, 'Nothing is on the list. It fills from what you are watching; anything else can be typed below.')}
<div class="addline"><label class="fl" style="flex:1 1 0">Anything else<input class="inp" id="lxnew" type="text" placeholder="Twine, a bag of perlite, a gift"></label><button type="button" class="btn" data-x="lxadd">Add to the list</button></div>
<div class="foot"><span>Tick what you got first. Done shopping then marks the ticked ones as got.</span><span class="gap"></span><button type="button" class="btn pri" data-x="ldone"${n ? '' : ' disabled'}>Done shopping: mark the ${n} ticked as got</button></div></section>
<section class="panel" style="width:420px;flex-shrink:0"><h2>${h(s.name)}</h2><dl class="facts">${row('Address', h(s.address))}${row('Phone', h(s.phone))}${row('Hours', h(s.hours))}</dl><div class="bar">${s.maps ? `<a class="btn" href="${h(s.maps)}" target="_blank" rel="noopener">Open in a map</a>` : ''}<button type="button" class="btn" data-x="stopen" data-v="${h(s.key)}">Open the store</button></div></section></div>`
      : '<section class="panel" style="max-width:760px"><p>No store you can visit is switched on. Turn one on under Stores.</p></section>');
}
XC.lstore = el => { S.lstore = el.value; render(); };
XC.ltick = el => { P.listTicks = P.listTicks || {}; if (el.checked) P.listTicks[el.value] = 1; else delete P.listTicks[el.value]; save(); keepFocus(render); };
X.lclearticks = () => { snap(); P.listTicks = {}; save(); render(); toast('Ticks cleared.', true); };
X.lbig = () => { UI.biglist = !UI.biglist; render(); };
X.lprint = () => noPrint();
X.lxadd = () => { const el = $('#lxnew'), t = el.value.trim(); if (!t) return toast('Type what to add first.'); snap(); P.listExtra = P.listExtra || []; P.listExtra.push({ id: Math.max(0, ...P.listExtra.map(x => x.id)) + 1, text: t }); save(); render(); const n = $('#lxnew'); if (n) n.focus(); toast(`${t} is on the list.`, true); };
X.lxdel = el => { snap(); P.listExtra = (P.listExtra || []).filter(x => x.id !== +el.dataset.v); if (P.listTicks) delete P.listTicks['x' + el.dataset.v]; save(); render(); toast('Taken off the list.', true); };
X.ldone = () => { const T = P.listTicks || {}, ids = Object.keys(T); if (!ids.length) return; snap(); const W = watchMut(); let n = 0;
  for (const id of ids) { if (id[0] === 'w') { const w = W.find(i => i.id === +id.slice(1)); if (w && !w.got) { w.got = TODAY; n++; } } else { const k = (P.listExtra || []).length; P.listExtra = (P.listExtra || []).filter(x => x.id !== +id.slice(1)); n += k - P.listExtra.length; } }
  P.listTicks = {}; save(); render(); toast(`${plural(n, 'thing')} marked as got.`, true); };

/* ----- Identify: Discover's own page ----- */
const idPlant = () => S.idf.from ? plant(S.idf.from) : null;
function idFound() {
  const I = S.idf, p = idPlant();
  if (!I.src) return '<p class="muted">Start the camera or choose a photo. The closest of your plants shows here with how sure it is, then the species it could be.</p>';
  if (!I.res) return '<p class="muted">Press "Check this picture".</p>';
  if (!p) return '<p><strong>The working test cannot look at a picture</strong>, so there is no answer for a photo of your own. Choose a photo from the record to see how an answer looks.</p>';
  const sp = findSpecies(p.scientific_name), cand = (sp ? [sp].concat(lookAlikes(sp, 3)) : []).filter(x => !I.no.includes(x.s)), mine = I.mode === 'mine' && !I.no.includes('#' + p.code);
  return `<p class="muted" style="font-size:15px"><span class="tag">Sample answer</span> The picture is ${p.code}'s own photo, so the test copy answers with that plant and the species nearest it in its sample. It has not looked at the picture.</p>
${mine ? `<h3>Closest of your plants</h3><div class="idrow"><div>${plink(p)}</div><span class="muted">${p.code}${p.id_confidence != null ? ` · the record is ${p.id_confidence}% sure of its name` : ''}</span><div class="bar"><button type="button" class="btn" data-open="${p.code}">Yes, open it</button><button type="button" class="btn" data-x="idno" data-v="#${p.code}">Not this</button></div></div>` : ''}
<h3>${I.mode === 'mine' ? 'The species it could be' : 'What it could be'}</h3>${cand.length ? cand.map((x, i) => `<div class="idrow"><span><a href="#" data-x="spopen" data-v="${h(x.s)}"><strong>${h(x.c || x.s)}</strong></a> <span class="sci">${h(x.s)}</span>${i === 0 && x === sp ? ' <span class="muted">· the name on its record</span>' : ''}</span><div class="bar"><button type="button" class="btn" data-x="idadd" data-v="${h(x.s)}">Add as a new plant</button><button type="button" class="btn" data-x="idno" data-v="${h(x.s)}">Not this</button></div></div>`).join('') : `<p class="muted">${sp ? 'Nothing is left. Check the picture again to start over.' : 'Its name is not a species in the sample, so there is nothing to suggest.'}</p>`}`;
}
function identifyPage() {
  const I = S.idf, withPh = all().filter(p => mainPhoto(p)), nph = all().reduce((t, p) => t + (p.photos || []).length, 0);
  return pageHead('Discover', 'Point the camera at a plant, or choose a photo')
    + `<div class="two"><section class="panel" style="flex:1 1 0;min-width:0"><div class="idview">${I.src ? `<img src="${h(I.src)}" alt="The picture to check">` : '<span>The camera is off.</span>'}</div>
<div class="bar"><button type="button" class="btn big" data-x="idcam">Start camera</button><label class="btn big">Choose a photo<input type="file" accept="image/*" data-xc="idfile" hidden></label>
<label class="showsel">Or a photo in the record<select class="inp" data-xc="idplant" style="width:auto;max-width:300px"><option value="">Choose a plant</option>${withPh.map(p => `<option value="${p.code}"${I.from === p.code ? ' selected' : ''}>${p.code} ${h(p.common_name)}</option>`).join('')}</select></label>
<span class="gap" style="flex-grow:1"></span><button type="button" class="btn pri big" data-x="idcheck"${I.src ? '' : ' disabled'}>Check this picture</button></div>
<p class="muted">In the app it compares a picture with the ${nph} photos of your plants and with every species in its list, and while the camera is on it checks about once a second and reads plant label QR codes. Nothing is saved unless you choose to save it. <strong>The working test has no camera and cannot look at a picture</strong>; a photo from the record gets a sample answer.</p></section>
<div style="width:500px;flex-shrink:0;display:flex;flex-direction:column;gap:20px"><section class="panel"><h2>What you are looking at</h2><span class="seg" role="group" aria-label="What you are looking at">${segBtn('idmode', 'mine', 'One of my plants', I.mode === 'mine')}${segBtn('idmode', 'new', 'A new find', I.mode === 'new')}</span>
<label class="fl">If it is not one of yours, suggest names from<select class="inp" data-xc="idscope">${opts(ID_SCOPES, I.scope)}</select></label></section>
<section class="panel" id="idfound"><h2>What it found</h2>${idFound()}</section>
<section class="panel"><h2>Second opinions</h2><p class="muted">For when this computer is unsure. They only see a picture when you press their button.</p><dl class="facts">${idKeyRows()}</dl><div><button type="button" class="btn" data-x="idkeys">Set up the keys</button></div></section></div></div>`;
}
X.idcam = () => toast('The working test has no camera. Choose a photo instead.');
X.idmode = el => { S.idf.mode = el.dataset.v; render(); };
XC.idscope = el => { S.idf.scope = el.value; };
XC.idplant = el => { const p = plant(el.value); Object.assign(S.idf, p ? { src: src(mainPhoto(p)), from: p.code, res: false, no: [] } : { src: null, from: '', res: false, no: [] }); render(); };
XC.idfile = el => { const f = el.files && el.files[0]; if (!f) return; const rd = new FileReader(); rd.onload = () => { Object.assign(S.idf, { src: rd.result, from: '', res: false, no: [] }); render(); }; rd.readAsDataURL(f); };
X.idcheck = () => { S.idf.res = true; S.idf.no = []; render(); };
X.idno = el => { S.idf.no.push(el.dataset.v); render(); };
X.idadd = el => { const x = SP_BY[el.dataset.v.toLowerCase()]; startAddQuiet(); S.add.name = x.c || ''; S.add.sci = x.s; if (S.idf.src && !S.idf.from) S.add.photos = [{ src: S.idf.src, thumb: null }]; go('add'); };
X.pident = () => { const p = plant(S.code), m = p && mainPhoto(p); if (disp().idplant !== 'ask') S.idf.mode = disp().idplant; Object.assign(S.idf, m ? { src: src(m), from: p.code, res: false, no: [] } : { src: null, from: '', res: false, no: [] }); go('discover'); };
