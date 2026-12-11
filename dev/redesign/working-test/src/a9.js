/* ---------- the search in the sidebar: one box, in the same place on every page, that finds plants, places, groups, mushroom finds, propagation attempts, grow lights, pots and mixes, reminders, Library species and pages, and opens the one chosen ---------- */
S.gq = ''; S.gi = 0; let GRES = [];
const gbox = document.createElement('div'); gbox.id = 'gres'; gbox.setAttribute('role', 'listbox'); gbox.setAttribute('aria-label', 'Search results'); gbox.hidden = true; document.body.appendChild(gbox);
const gNav = (k, sub, o) => { S.gt.clear(); S.ct.clear(); go(k, Object.assign({ sub: sub || null, gname: null, ly: null }, o)); };
function gPages() {
  const out = [], add = (t, d, run, k) => out.push({ t, d, run, k: k || '' });
  for (const [k, label, subs] of MAIN) { add(label, 'Page', () => gNav(k), { display: 'picture size shortcut keys text colours reading units', supplies: 'equipment grow lights pots mixes' }[k]); for (const s of subs) add(s, label, () => gNav(k, s), { 'Unsorted photos': 'photos pictures', 'Print labels': 'labels QR', 'Mushrooms': 'fungi finds' }[s]); }
  add('Add a plant', 'Plants', () => startAdd(), 'new');      /* no longer a sidebar link (his note of November 25); the Plants page's button and this search reach it */
  for (const [v, t, k] of [['charts', 'Charts', 'temperature humidity light graph'], ['hours', 'Every hour', 'hourly readings'], ['days', 'Daily summaries', 'lows highs']]) add(t, 'Weather › History', () => { S.wh = v; gNav('weather', 'History'); }, k);
  for (const [v, t, k] of [['list', 'Your backups', 'restore download'], ['auto', 'Automatic backups', 'how often'], ['wx', 'Weather history backup', ''], ['copy', 'Second copy', 'another drive computer'], ['hand', 'Restoring by hand', 'restore']]) add(t, 'Settings › Backups', () => { S.bkt = v; gNav('settings', 'Backups'); }, k);
  for (const [v, t, k] of [['audit', 'Audit log', 'changes history who'], ['jobs', 'Jobs', 'schedule'], ['problems', 'Problems', 'errors'], ['msgs', 'Recent messages', 'server log']]) add(t, 'Settings › Logs', () => { S.lgt = v; gNav('settings', 'Logs'); }, k);
  for (const [v, t] of [['wait', 'Waiting to be sent'], ['decide', 'Needs your decision']]) add(t, 'Settings › Offline', () => { S.oft = v; gNav('settings', 'Offline'); }, 'offline');
  const care = (t, d, set, k) => add(t, d, () => { set(); gNav('care'); }, k);
  care('Water', 'Care', () => { S.cj = 'water'; S.wv = 'due'; }, 'watering due');
  care('How often you water', 'Care › Water', () => { S.cj = 'water'; S.wv = 'rhythm'; }, 'rhythm reminder');
  care('Feeding', 'Care', () => { S.cj = 'feed'; }, 'fertilizer feed');
  care('Winter', 'Care', () => { S.cj = 'winter'; }, 'cold frost');
  care('Cold nights', 'Care › Winter', () => { S.cj = 'winter'; S.wt = 'cold'; }, 'cover move frost');
  care('Coming inside', 'Care › Winter', () => { S.cj = 'winter'; S.wt = 'prep'; }, 'bring in prepare pests');
  care('Back outside', 'Care › Winter', () => { S.cj = 'winter'; S.wt = 'out'; }, 'spring porch');
  care('Winter rules', 'Care › Winter', () => { S.cj = 'winter'; S.wt = 'rules'; }, 'plan when to act ground rules');
  care('Look over', 'Care', () => { S.cj = 'look'; }, 'health walk-through check');
  care('Repotting', 'Care', () => { S.cj = 'repot'; }, 'repot');
  care('Reminders', 'Care', () => { S.cj = 'rem'; });
  add('Grow lights', 'Supplies', () => { S.su = 'lights'; gNav('supplies'); }, 'lamps'); add('Pots and mixes', 'Supplies', () => { S.su = 'pots'; gNav('supplies'); }, 'soil');
  for (const [v, t] of [['yours', 'Your lights'], ['spots', 'Light spots'], ['plan', 'Suggested layout']]) add(t, 'Supplies › Grow lights', () => { S.su = 'lights'; S.gl = v; gNav('supplies'); });
  for (const [v, t, k] of [['pot', 'Pots and trays', 'catch saucer'], ['recipe', 'Recipes', 'soil mix'], ['amend', 'Amendments', 'soil mix']]) add(t, 'Supplies › Pots and mixes', () => { S.su = 'pots'; S.pm = v; gNav('supplies'); }, k);
  for (const [v, t, k] of [['text', 'Text and colours', 'text size contrast dark light cream colour vision theme'], ['read', 'Reading', 'easier reading letter shapes font dyslexia spacing line length short forms reading guide tint'], ['aloud', 'Reading aloud', 'voice speed speak'], ['layout', 'Layout', 'picture size page width notes sidebar side photos cards'], ['units', 'Units', 'celsius fahrenheit inches centimetres metric temperature rain'], ['input', 'Keyboard, voice and touch', 'shortcut keys swipe identify']]) add(t, 'Display', () => { S.dt = v; gNav('display'); }, k);
  for (const [v, t, k] of [['watch', 'Watching', 'wishlist wanted price alert'], ['stores', 'Stores', 'shops nurseries garden centres'], ['list', 'Shopping list', 'store visit']]) add(t, 'Discover › Shopping', () => { S.sht = v; gNav('discover', 'Shopping'); S.sht = v; render(); }, k);
  return out;
}
function gFind(q) {
  const words = q.toLowerCase().split(/\s+/).filter(Boolean), ql = words.join(' ');
  const score = (name, extra) => { const n = name.toLowerCase(), all = n + ' ' + (extra || '').toLowerCase(); if (!words.every(w => all.includes(w))) return -1;
    return n.startsWith(ql) ? 0 : words.every(w => (' ' + n).includes(' ' + w) || n.includes('(' + w) || n.includes("'" + w)) ? 1 : words.every(w => n.includes(w)) ? 2 : 3; };
  const pick = (items, max) => { const hit = items.filter(x => x.sc >= 0).sort((a, b) => a.sc - b.sc || a.t.localeCompare(b.t)); return { n: hit.length, list: hit.slice(0, max) }; };
  const plants = pick(all().map(p => ({ t: p.common_name || p.code, d: `${p.code} · ${whereText(p)}`, img: p.thumb || '', pic: 1, sc: score(p.common_name || '', plantHay(p)), run: () => go('plant', { code: p.code, tab: 'overview', photo: 0 }) })), 7);
  const place = (kind, id, t, d) => ({ t, d, sc: score(t), run: () => { S.pl = { kind, id }; S.pt2.clear(); gNav('places'); } }), pl = [];
  for (const hm of HOMES) pl.push(place('home', hm.id, hm.name, 'Home'));
  for (const a of Object.values(AREAS)) { pl.push(place('area', a.id, a.name, (a.side === 'in' ? 'Room' : 'Area outside') + (HOMES.length > 1 ? ' · ' + a.home : ''))); for (const s of a.spots) pl.push(place('spot', s.id, s.name, 'Spot · ' + a.name)); }
  const places = pick(pl, 5);
  const groups = pick(gsList().map(g => ({ t: g.name, d: plural(g.codes.length, 'plant'), sc: score(g.name), run: () => gNav('plants', 'Groups', { gname: g.name }) })), 4);
  const pages = pick(gPages().map(x => Object.assign(x, { sc: score(x.t, x.k) })), 6);
  /* the other things the record holds: each opens where it lives; where that is a table, with its name in the table's find box */
  const inTable = (id, name, set, k, sub) => () => { set(); S.find[id] = name; gNav(k, sub); };
  const fungi = pick(finds().map(f => ({ t: f.name, d: `${f.code} · ${f.scientific_name || 'Mushroom find'}`, sc: score(f.name, [f.code, f.scientific_name, f.place, f.substrate].filter(Boolean).join(' ')), run: () => { gNav('discover', 'Mushrooms'); findDialog(finds().find(x => x.code === f.code)); } })), 3);
  const propg = pick(props().map(a => ({ t: a.title, d: `${a.code} · ${pMethod(a).label}${pActive(a) ? '' : ' · finished'}`, sc: score(a.title, [a.code, a.species, pMethod(a).label].filter(Boolean).join(' ')), run: () => { S.pt = pActive(a) ? 'active' : 'done'; S.pr = a.code; gNav('plants', 'Propagation'); } })), 3);
  const lights = pick(lamps().map(l => ({ t: l.name, d: l.status === 'considering' ? 'Grow light you are considering' : `Grow light · you have ${l.count}`, sc: score(l.name, [l.brand, l.kind].filter(Boolean).join(' ')), run: inTable('lamps', l.name, () => { S.su = 'lights'; S.gl = 'yours'; }, 'supplies') })), 4);
  const potsEtc = pick(CZ('pots', []).map(x => ({ t: x.name, d: x.kind === 'tray' ? 'Catch tray' : 'Pot', sc: score(x.name, x.material || ''), run: inTable('pots', x.name, () => { S.su = 'pots'; S.pm = 'pot'; }, 'supplies') }))
    .concat(CZ('recipes', []).map(x => ({ t: x.name, d: 'Potting mix recipe', sc: score(x.name), run: inTable('recipes', x.name, () => { S.su = 'pots'; S.pm = 'recipe'; }, 'supplies') })))
    .concat(amends().map(x => ({ t: x.name, d: 'Amendment', sc: score(x.name, roleWord(x.role)), run: inTable('amend', x.name, () => { S.su = 'pots'; S.pm = 'amend'; }, 'supplies') }))), 4);
  const rems = pick(remList().map(x => { const v = x.done ? 'done' : x.on <= TODAY ? 'due' : 'later'; return { t: x.text, d: 'Reminder · ' + (x.done ? 'done ' + fmtDay(x.done) : 'due ' + fmtDay(x.on)) + (x.about ? ' · ' + x.about : ''), sc: score(x.text, x.about || ''), run: inTable('rems' + v, x.text, () => { S.cj = 'rem'; S.rt = v; }, 'care') }; }), 3);
  const lib = pick(SPECIES.map(x => ({ t: x.c || x.s, d: [x.c ? x.s : '', x.f].filter(Boolean).join(' · '), sc: score(x.c || x.s, x.s + ' ' + x.f), run: () => { S.gt.clear(); S.ct.clear(); go('discover', { sub: 'Library', sp: x.s, spt: 'overview', gname: null, ly: null }); } })), 4);
  /* stores, what is watched and the issue reports (his word of November 30, after the review) */
  const shops = pick(stores().map(x => ({ t: x.name, d: 'Store · ' + (x.local ? x.home_name + (x.online ? ', and online' : '') : 'Online'), sc: score(x.name, [x.address, x.home_name].filter(Boolean).join(' '))      /* by its name and where it is; what it carries is left out, or every store would answer "pots" */, run: () => gNav('discover', 'Shopping', { store: x.key }) })), 4);
  const wants = pick(watch().map(w => ({ t: w.what, d: (w.got ? 'Got · ' : 'Watching · ') + kind1(w.kind), sc: score(w.what, [w.sci, w.where, w.notes].filter(Boolean).join(' ')), run: () => { S.find.watch = w.what; gNav('discover', 'Shopping'); S.sht = 'watch'; S.wk = w.got ? 'got' : ''; render(); } })), 3);
  const reps = pick(issues().map(i => ({ t: i.text.length > 70 ? i.text.slice(0, 68).trimEnd() + '…' : i.text, d: `${i.kind === 'idea' ? 'Idea' : 'Problem'} reported · ${i.page}`, sc: score(i.text, [i.page, i.by].filter(Boolean).join(' ')), run: () => { S.ist = 'all'; S.find.issues = i.text.split(/\s+/).slice(0, 6).join(' '); gNav('settings', 'Issue tracker'); } })), 3);
  const secs = [['Plants', plants], ['Places', places], ['Groups', groups], ['Mushroom finds', fungi], ['Propagation', propg], ['Grow lights', lights], ['Pots and mixes', potsEtc], ['Reminders', rems], ['Library', lib], ['Stores', shops], ['Watching', wants], ['Issue reports', reps], ['Pages', pages]].filter(s => s[1].n);
  if (plants.n > plants.list.length) plants.list.push({ t: `All ${plants.n} plants that match`, d: 'Opens the Plants table with this in its find box', more: 1, run: () => { S.f = blankF(); S.tile = 'all'; S.q = q.trim(); S.shown = 25; gNav('plants'); } });
  return secs;
}
function gDraw() {
  const inp = $('#gq'), q = (S.gq || '').trim(); if (!inp || !q || document.activeElement !== inp) return gClose();
  const secs = gFind(q); GRES = [].concat(...secs.map(s => s[1].list)); S.gi = Math.min(S.gi, Math.max(0, GRES.length - 1)); let i = 0;
  gbox.innerHTML = GRES.length ? secs.map(([name, s]) => `<div class="gh">${name}${s.n > s.list.filter(x => !x.more).length ? ` · ${s.list.filter(x => !x.more).length} of ${s.n}` : ''}</div>` + s.list.map(x => { const k = i++; return `<button type="button" class="gr" role="option" id="gr${k}" data-gi="${k}" aria-selected="${k === S.gi}">${x.pic ? (x.img ? `<img src="${x.img}" alt="">` : '<span class="noimg"></span>') : ''}<span><strong>${h(x.t)}</strong><small>${h(x.d)}</small></span></button>`; }).join('')).join('') + '<div class="gfoot">↑ and ↓ to move, Enter to open, Esc to close.</div>'
    : `<div class="gfoot" style="border:0;margin:0">Nothing found for “${h(q)}”. It looks at plants, places, groups, mushroom finds, propagation, grow lights, pots and mixes, reminders, the Library, stores, what you are watching, issue reports and pages.</div>`;
  const r = inp.getBoundingClientRect(); gbox.style.left = Math.max(8, r.left) + 'px'; gbox.style.top = (r.bottom + 6) + 'px'; gbox.style.maxHeight = Math.max(160, innerHeight - r.bottom - 22) + 'px'; gbox.hidden = false;
  inp.setAttribute('aria-expanded', 'true'); inp.setAttribute('aria-activedescendant', GRES.length ? 'gr' + S.gi : '');
  const cur = $('#gr' + S.gi); if (cur) cur.scrollIntoView({ block: 'nearest' });
}
function gClose() { gbox.hidden = true; const inp = $('#gq'); if (inp) { inp.setAttribute('aria-expanded', 'false'); inp.removeAttribute('aria-activedescendant'); } }
function gRun(i) { const x = GRES[i]; if (!x) return; S.gq = ''; gClose(); const inp = $('#gq'); if (inp) { inp.value = ''; inp.blur(); } x.run(); }
function gFocus() { if (!UI.side) { S.peek = true; $('#app').classList.add('peek'); } const inp = $('#gq'); if (!inp) return; inp.focus(); inp.select(); setTimeout(gDraw, UI.side ? 0 : 190); }
document.addEventListener('input', e => { if (e.target.id === 'gq') { S.gq = e.target.value; S.gi = 0; gDraw(); } });
document.addEventListener('focusin', e => { if (e.target.id === 'gq') gDraw(); });
document.addEventListener('focusout', e => { if (e.target.id !== 'gq') return; gClose(); if (!UI.side && S.peek) setTimeout(() => { if (document.activeElement.id !== 'gq' && !$('.nav:hover')) { S.peek = false; $('#app').classList.remove('peek'); } }, 250); });
document.addEventListener('keydown', e => { if (e.target.id !== 'gq') return;
  if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { if (gbox.hidden || !GRES.length) return; e.preventDefault(); S.gi = (S.gi + (e.key === 'ArrowDown' ? 1 : GRES.length - 1)) % GRES.length; gDraw(); }
  else if (e.key === 'Enter') { e.preventDefault(); if (!gbox.hidden) gRun(S.gi); }
  else if (e.key === 'Escape') { e.stopPropagation(); if (S.gq) { S.gq = ''; e.target.value = ''; gClose(); } else e.target.blur(); } });
gbox.addEventListener('pointerdown', e => e.preventDefault());      /* a press on a result must not take the typing place out of the box first */
gbox.addEventListener('click', e => { const b = e.target.closest('[data-gi]'); if (b) gRun(+b.dataset.gi); });
window.addEventListener('resize', () => { if (!gbox.hidden) gDraw(); });

/* from a plant's page to the recipe or pot it points at: Supplies, with the name in that table's find box */
X.supopen = el => { S.su = 'pots'; S.pm = el.dataset.k === 'recipes' ? 'recipe' : 'pot'; S.find[el.dataset.k] = el.dataset.v; S.cshown = 25; gNav('supplies'); };
