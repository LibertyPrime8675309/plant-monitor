/* ---------- dialogs, toast, test controls ---------- */
function dialog(title, inner, ok, onOk, onChange) {
  const d = $('#dlg'); d.classList.remove('wide');
  d.innerHTML = `<form method="dialog"><h2>${title}</h2><div id="dbody" style="display:flex;flex-direction:column;gap:12px">${inner}</div><div class="bar"><button type="button" class="btn" data-close>Cancel</button><button type="submit" class="btn pri">${ok}</button></div></form>`;
  const f = $('form', d);
  f.onsubmit = e => { e.preventDefault(); if (onOk(new FormData(f)) !== false) d.close(); };
  f.onchange = e => { if (onChange) onChange(e, f); };
  $('[data-close]', d).onclick = () => d.close();
  if (!d.open) d.showModal();
}
let toastT = null;
function toast(msg, undoable) {
  const t = $('#toast'); t.innerHTML = `<span>${h(msg)}</span>${undoable ? '<button type="button" data-act="undo">Undo</button>' : ''}<button type="button" data-act="hidetoast" aria-label="Close this message">×</button>`;
  t.classList.add('show'); clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove('show'), 7000);
}
const soon = () => toast('That part is not in this test copy yet.');
function renderTest() {
  $('#test').innerHTML = (S.test ? `<div class="card"><strong>Test controls</strong><span class="muted">Not part of the design. Today here is always Saturday, Nov 21, 2026.</span>
<label class="fl">Tonight's low<select class="inp" data-low>${LOWS.map(([v, l]) => `<option value="${v}"${UI.low === v ? ' selected' : ''}>${l}</option>`).join('')}</select></label>
<label style="display:flex;gap:10px;align-items:center"><input type="checkbox" data-xc="twxsample"${UI.wxsample ? ' checked' : ''}><span>Sample weather for the other homes, for Weather › History › Compare places</span></label>
<label style="display:flex;gap:10px;align-items:center"><input type="checkbox" data-xc="tsample"${UI.sample ? ' checked' : ''}>Sample watering history, for Care › Water › How often you water</label>
<label style="display:flex;gap:10px;align-items:center"><input type="checkbox" data-xc="tstarter"${UI.starter ? ' checked' : ''}><span>The "Start here" list on Plants, as a new record would show it</span></label>
<span class="muted">${saveOk ? 'Your changes are kept in this browser only.' : 'This browser is not keeping changes: they last until the page closes.'}</span>
<button type="button" class="btn warn" data-act="reset">Start over: forget my changes</button></div>` : '') + `<button type="button" data-act="test" aria-expanded="${S.test}">Test controls</button>`;
}
function placeFields(m) {
  const areas = Object.values(AREAS).filter(x => x.homeId === +m.home), ar = AREAS[m.area] && AREAS[m.area].homeId === +m.home ? AREAS[m.area] : areas[0];
  m.area = ar.id; if (!ar.spots.some(s => String(s.id) === String(m.spot))) m.spot = '';
  const opt = (v, l, cur) => `<option value="${h(v)}"${String(v) === String(cur) ? ' selected' : ''}>${h(l)}</option>`;
  return `<label class="fl">Home<select class="inp" name="home">${HOMES.map(x => opt(x.id, x.name, m.home)).join('')}</select></label>
<label class="fl">Area or room<select class="inp" name="area">${areas.map(x => opt(x.id, `${x.name} (${x.site})`, ar.id)).join('')}</select></label>
<label class="fl">Spot<select class="inp" name="spot">${opt('', ar.spots.length ? 'No spot' : 'This place has no spots', m.spot)}${ar.spots.map(x => opt(x.id, x.name, m.spot)).join('')}</select></label>`;
}
function moveDialog(codes) {
  const first = plant(codes[0]), a = areaOf(first), m = { home: a ? a.homeId : HOMES[0].id, area: a ? a.id : '', spot: first.spot_id || '' };
  const risk = codes.filter(c => tonight(plant(c)).k === 'risk').length;
  const body = () => `<p>${codes.length === 1 ? h(first.common_name) : plural(codes.length, 'plant')}${risk ? `, ${risk} at risk tonight` : ''}. Choose where ${codes.length === 1 ? 'it goes' : 'they go'}.</p>${placeFields(m)}`;
  dialog(codes.length === 1 ? 'Move this plant' : 'Move the chosen plants', body(), 'Move', fd => {
    const ar = AREAS[fd.get('area')]; snap();
    for (const c of codes) setF(c, { area_id: ar.id, site: ar.site, home_id: ar.homeId, spot_id: fd.get('spot') ? +fd.get('spot') : null, updated_at: TODAY }, true);
    S.ticked.clear(); render(); toast(`${plural(codes.length, 'plant')} moved to ${ar.name}.`, true);
  }, (e, f) => { if (['home', 'area'].includes(e.target.name)) { m.home = f.home.value; m.area = e.target.name === 'home' ? '' : f.area.value; m.spot = ''; $('#dbody').innerHTML = body(); } });
}
function groupDialog(codes) {
  const names = groupNames();
  dialog('Add to a group', `<p>${plural(codes.length, 'plant')}.</p>${names.map((n, i) => `<label style="display:flex;gap:10px;align-items:center;min-height:36px"><input type="radio" name="g" value="${h(n)}"${i === 0 ? ' checked' : ''}>${h(n)}</label>`).join('')}
<label style="display:flex;gap:10px;align-items:center;min-height:36px"><input type="radio" name="g" value=""${names.length ? '' : ' checked'}>A new group</label><label class="fl">Name of the new group<input class="inp" name="newg" type="text" placeholder="Such as: Bedroom shelf"></label>`, 'Add', fd => {
    const name = (fd.get('g') || fd.get('newg') || '').trim(); if (!name) { toast('Choose a group, or name a new one.'); return false; }
    snap(); const L = gsMut(); let g = L.find(x => x.name === name); if (!g) L.push(g = { name, codes: [] });
    for (const c of codes) if (!g.codes.includes(c)) g.codes.push(c);
    save(); S.ticked.clear(); render(); toast(`${plural(codes.length, 'plant')} added to ${name}.`, true);
  });
}
function careDialog(p, kind) {
  const feed = kind === 'feed';
  dialog(feed ? 'Log feeding' : 'Log other care', (feed ? '' : `<label class="fl">What you did<select class="inp" name="what"><option>Repotted</option><option>Pruned</option><option>Treated for pests</option><option>Something else</option></select></label>`)
    + `<label class="fl">${feed ? 'What you fed it' : 'Note'}<input class="inp" name="note" type="text" value="${feed ? h(fertOf(p) ? fertLabel(fertOf(p)) : '') : ''}" placeholder="${feed ? 'Fertilizer and strength' : 'Optional'}"></label><p class="muted">Logged for today, ${fmtDay(TODAY)}.</p>`, 'Log it', fd => {
    logCare([p.code], feed ? 'feed' : 'other', feed ? fd.get('note') : [fd.get('what'), fd.get('note')].filter(Boolean).join(': '));
    S.tab = 'care'; S.tl = 'care'; render(); toast(feed ? 'Feeding logged.' : 'Care logged.', true);
  });
}

/* ---------- events ---------- */
function setPhotos(p, photos, extra) { setF(p.code, Object.assign({ photos, updated_at: TODAY }, extra || {})); }
async function plantAct(a) {
  const p = plant(S.code); if (!p) return;
  S.pop = null;
  if (a === 'water') { logCare([p.code], 'water'); render(); toast('Watered today. Next check ' + fmtDay(waterInfo(plant(p.code)).next) + '.', true); }
  else if (a === 'moist') { logCare([p.code], 'moist'); render(); toast('Still moist. It will ask again in 2 days.', true); }
  else if (a === 'feed' || a === 'other') careDialog(p, a);
  else if (a === 'edit') go('edit', { code: p.code, group: 0 });
  else if (a === 'looked') { snap(); P.looked[p.code] = TODAY; (P.care[p.code] = P.care[p.code] || []).push({ at: TODAY, kind: 'looked', note: '' }); save(); render(); toast('Marked as looked over today.', true); }
  else if (a === 'move') moveDialog([p.code]);
  else if (a === 'group') groupDialog([p.code]);
  else if (a === 'archive') { setF(p.code, { status: 'archived' }); go('plants'); toast(`${p.common_name} archived.`, true); }
  else if (a === 'steps') { S.allSteps = !S.allSteps; render(); }
  else if (a === 'rmphoto') { const ph = (p.photos || []).slice(), i = Math.min(S.photo, ph.length - 1); ph.splice(i, 1); const t = i === 0 && ph[0] ? await thumbFrom(src(ph[0])) : undefined; setPhotos(p, ph, i === 0 ? { thumb: t || null } : null); S.photo = Math.max(0, i - 1); render(); toast('Photo removed.', true); }
  else if (a === 'main') { const ph = (p.photos || []).slice(), [x] = ph.splice(S.photo, 1); ph.unshift(x); const t = await thumbFrom(src(x)); setPhotos(p, ph, t ? { thumb: t } : null); S.photo = 0; render(); toast('Main photo changed.', true); }
}
function bulk(b) {
  const codes = [...S.ticked];
  if (b === 'clear') { S.ticked.clear(); return refreshTable(); }
  if (!codes.length) return;
  if (b === 'water') { logCare(codes, 'water'); S.ticked.clear(); refreshAll(); toast(`${plural(codes.length, 'plant')} marked as watered today.`, true); }
  else if (b === 'move') moveDialog(codes); else if (b === 'group') groupDialog(codes); else if (b === 'set') settingDialog(codes, () => S.ticked.clear());
}
function redraw() { S.page === 'plants' && !S.sub ? refreshTable() : render(); }
function refreshAll() { if (S.page === 'plants' && !S.sub) { const fa = $('.filters'); if (fa) { const st = fa.scrollTop; fa.outerHTML = filtersHtml(); $('.filters').scrollTop = st; } refreshTable(); } else render(); }
document.addEventListener('click', async e => {
  const t = e.target, q = s => t.closest(s);
  let el;
  if (S.pop && !q('.pop') && !q('[data-pop]')) { S.pop = null; redraw(); }
  if ((el = q('[data-go]'))) { e.preventDefault(); const k = el.dataset.go, sub = el.dataset.sub; if (k === 'add' || sub === 'Add a plant') return startAdd(); if (k === 'plants' && !sub) { S.shown = Math.max(S.shown, 25); } S.gt.clear(); return go(k, { sub: sub || null, gname: null, ly: null }); }
  if ((el = q('[data-open]'))) { e.preventDefault(); if (!el.dataset.open) return; return go('plant', { code: el.dataset.open, tab: S.page === 'plant' ? S.tab : 'overview', photo: 0 }); }
  if (q('[data-soon]')) return soon();
  if ((el = q('[data-tile]'))) { S.tile = S.tile === el.dataset.tile ? 'all' : el.dataset.tile; S.shown = 25; S.resetScroll = true; return refreshTable(); }
  if ((el = q('[data-sort]'))) { const k = el.dataset.sort; if (UI.sort === k) UI.dir = -UI.dir; else { UI.sort = k; UI.dir = 1; } saveUi(); S.resetScroll = true; return refreshTable(); }
  if ((el = q('[data-view]'))) { UI.view = el.dataset.view; saveUi(); return refreshTable(); }
  if ((el = q('[data-pop]'))) { S.pop = S.pop === el.dataset.pop ? null : el.dataset.pop; return redraw(); }
  if ((el = q('[data-bulk]'))) return bulk(el.dataset.bulk);
  if ((el = q('[data-tab]'))) { S.tab = el.dataset.tab; return render(); }
  if ((el = q('[data-tl]'))) { S.tl = el.dataset.tl; return render(); }
  if ((el = q('[data-photo]'))) { S.photo = +el.dataset.photo; return render(); }
  if ((el = q('[data-pa]'))) return plantAct(el.dataset.pa);
  if ((el = q('[data-group]'))) { S.group = +el.dataset.group; render(); const f = $('.form .inp'); return; }
  if ((el = q('[data-req]'))) { snap(); P.done.push(+el.dataset.req); save(); render(); return toast('Marked as done.', true); }
  if ((el = q('[data-rmnew]'))) { S.add.photos.splice(+el.dataset.rmnew, 1); return render(); }
  if ((el = q('[data-act]'))) {
    const a = el.dataset.act;
    if (a === 'gsearch') return gFocus();
    if (a === 'navtog') { const k = el.dataset.k, cur = ['plant', 'edit', 'add'].includes(S.page) ? 'plants' : S.page, was = S.navopen[k] !== undefined ? S.navopen[k] : cur === k; S.navopen[k] = !was; return render(); }
    if (a === 'side') { UI.side = !UI.side; S.peek = false; saveUi(); return render(); }
    if (a === 'filters') { UI.filters = !UI.filters; saveUi(); return render(); }
    if (a === 'clearf') { S.f = blankF(); return render(); }
    if (a === 'clearall') { S.f = blankF(); S.q = ''; S.tile = 'all'; return render(); }
    if (a === 'more') { S.shown += 25; return refreshTable(); }
    if (a === 'showall') { S.shown = 9999; return refreshTable(); }
    if (a === 'undo') { $('#toast').classList.remove('show'); return undo(); }
    if (a === 'hidetoast') return $('#toast').classList.remove('show');
    if (a === 'test') { S.test = !S.test; return renderTest(); }
    if (a === 'reset') return dialog('Start over?', '<p>This forgets every change you made in this test copy: edits, added plants, care you logged and photos you added, and sets Display back to its defaults, shortcut keys included. Your columns, widths and sidebars stay as they are. It cannot be undone.</p>', 'Start over', () => { const ui = P.ui; P = fresh(); P.ui = ui; UI.disp = {}; UI.keys = {}; saveUi(); applyDisp(); CACHE = null; S.undo = []; S.ticked.clear(); S.q = ''; S.f = blankF(); S.tile = 'all'; S.test = false; S.gname = null; S.gt.clear(); S.pr = null; S.pt = 'active'; S.ly = null; S.pl = null; S.hsel = null; save(); go('plants'); toast('Back to the test record as it was.'); });
    if (a === 'addopen') return addPlant(true);
    if (a === 'addmore') return addPlant(false);
  }
});
document.addEventListener('change', async e => {
  const t = e.target;
  const syncAll = () => { const a = $('[data-act=tickall]'), r = rows().slice(0, S.shown); if (a) a.checked = r.length > 0 && r.every(p => S.ticked.has(p.code)); };
  if (t.dataset.tick) { t.checked ? S.ticked.add(t.dataset.tick) : S.ticked.delete(t.dataset.tick); t.closest('tr').classList.toggle('on', t.checked); syncAll(); return keepFocus(drawTools); }
  if (t.dataset.act === 'tickall') { for (const p of rows().slice(0, S.shown)) t.checked ? S.ticked.add(p.code) : S.ticked.delete(p.code); for (const b of $$('[data-tick]')) { b.checked = t.checked; b.closest('tr').classList.toggle('on', t.checked); } return keepFocus(drawTools); }
  if (t.dataset.col) { UI.cols = COLORDER.filter(c => c === t.dataset.col ? t.checked : UI.cols.includes(c)); if (!UI.cols.includes(UI.sort) && UI.sort !== 'plant') { UI.sort = 'plant'; UI.dir = 1; } saveUi(); return refreshTable(); }
  if (t.dataset.f) { const k = t.dataset.f, v = t.value; S.f[k] = t.checked ? [...S.f[k], v] : S.f[k].filter(x => x !== v); S.shown = 25; const d = t.closest('details'); d.classList.toggle('on', S.f[k].length > 0); let em = $('summary em', d); if (!em) { em = document.createElement('em'); $('summary', d).append(' ', em); } em.textContent = S.f[k].length ? S.f[k].length + ' chosen' : ''; return refreshTable(); }
  if (t.dataset.fs) { S.f[t.dataset.fs] = t.value; S.shown = 25; t.closest('.ft').classList.toggle('on', !!t.value); return refreshTable(); }
  if (t.dataset.k) return editChange(t);
  if (t.dataset.low != null) { UI.low = +t.value; saveUi(); return render(); }
  if (t.dataset.cap != null) { const p = plant(S.code), ph = (p.photos || []).map((x, j) => j === S.photo ? Object.assign({}, x, { cap: t.value }) : x); setPhotos(p, ph); return setTimeout(() => { render(); toast('Caption saved.', true); }, 0); }
  if (t.dataset.add) { S.add[t.dataset.add] = t.value; if (t.dataset.add === 'sci') { const sp = findSpecies(t.value); if (sp && !S.add.name.trim()) S.add.name = sp.c; return render(); } if (['home', 'area'].includes(t.dataset.add)) { if (t.dataset.add === 'home') S.add.area = (Object.values(AREAS).find(a => a.homeId === +t.value) || {}).id; S.add.spot = ''; render(); } return; }
  if (t.dataset.addphotos != null) { const p = plant(S.code), got = await takeFiles(t.files); if (!got.length) return; const had = (p.photos || []).length; setPhotos(p, (p.photos || []).concat(got.map(x => ({ src: x.src, cap: '', at: TODAY }))), had ? null : { thumb: got[0].thumb }); S.tab = 'photos'; S.photo = had; render(); return toast(plural(got.length, 'photo') + ' added.' + (saveOk ? '' : ' This browser could not keep them.'), true); }
  if (t.dataset.newphotos != null) { S.add.photos.push(...await takeFiles(t.files)); return render(); }
});
document.addEventListener('input', e => {
  const t = e.target;
  if (t.id === 'q') { S.q = t.value; S.shown = 25; S.resetScroll = true; return refreshTable(); }
  if (t.dataset.ft) { S.f[t.dataset.ft] = t.value; S.shown = 25; t.closest('.ft').classList.toggle('on', !!t.value); return refreshTable(); }
  if (t.dataset.add && t.tagName === 'INPUT') S.add[t.dataset.add] = t.value;
});
document.addEventListener('keydown', e => {
  const typing = /INPUT|TEXTAREA|SELECT/.test(e.target.tagName), dlg = $('#dlg').open;
  const kFil = keyIs(e, 'filters'), kSide = !kFil && keyIs(e, 'side');
  if (kFil || kSide) { if (!keysOn()) return; e.preventDefault(); if (dlg) return; if (kFil) { if ((S.page === 'plants' && !S.sub) || (S.page === 'discover' && (S.sub === 'Mushrooms' || (S.sub === 'Library' && !S.sp))) || (S.page === 'settings' && S.sub === 'Logs' && S.lgt === 'audit')) { UI.filters = !UI.filters; saveUi(); render(); } else if (S.page === 'places' && !S.sub) { UI.tree = !UI.tree; saveUi(); render(); } } else { UI.side = !UI.side; S.peek = false; saveUi(); render(); } return; }
  if (keyIs(e, 'search')) { e.preventDefault(); if (dlg) return; return gFocus(); }
  if (e.key === 'Escape' && S.pop) { S.pop = null; return redraw(); }
  if (e.key === 'Escape' && S.test) { S.test = false; return renderTest(); }
  if (keysOn() && !dlg && S.page === 'plant' && (keyIs(e, 'prev') || keyIs(e, 'next'))) { e.preventDefault(); const p = plant(S.code); if (!p) return; const l = ctx(p), c = l[l.indexOf(p.code) + (keyIs(e, 'next') ? 1 : -1)]; if (c) go('plant', { code: c, tab: S.tab, photo: 0 }); }
});
/* the tucked sidebar shows on hover and hides when the pointer leaves it */
let peekT = null;
document.addEventListener('mouseover', e => {
  if (UI.side || disp().hover === 'off') return;
  if (e.target.closest('[data-edge]')) { clearTimeout(peekT); S.peek = true; $('#app').classList.add('peek'); }
  else if (e.target.closest('.nav')) clearTimeout(peekT);
  else if (S.peek && document.activeElement.id !== 'gq') { clearTimeout(peekT); peekT = setTimeout(() => { S.peek = false; $('#app').classList.remove('peek'); }, 350); }
});
document.addEventListener('dragover', e => { const d = e.target.closest && e.target.closest('[data-drop]'); if (d) { e.preventDefault(); d.classList.add('over'); } });
document.addEventListener('dragleave', e => { const d = e.target.closest && e.target.closest('[data-drop]'); if (d) d.classList.remove('over'); });
document.addEventListener('drop', async e => { const d = e.target.closest && e.target.closest('[data-drop]'); if (!d) return; e.preventDefault(); S.add.photos.push(...await takeFiles(e.dataTransfer.files)); render(); });
document.addEventListener('paste', async e => { if (S.page !== 'add' || !e.clipboardData || !e.clipboardData.files.length) return; e.preventDefault(); S.add.photos.push(...await takeFiles(e.clipboardData.files)); render(); });

/* ---------- start ---------- */
const _render = render;
render = function () {
  loadWhere();
  const pos = sel => { const n = $(sel); return n ? n.scrollTop : 0; }, m = S.toTop ? 0 : pos('main'), n = pos('.nav'), f = pos('.filters'), popKey = S.pop, popTop = pos('.pop'); S.toTop = false;
  keepFocus(() => { _render(); if (S.page === 'plants' && !S.sub) drawTable(); dispPass(); fitTables(); });
  const put = (sel, v) => { const x = $(sel); if (x) x.scrollTop = v; }; put('main', m); put('.nav', n); put('.filters', f); fitPops();
  if (popKey && S.pop === popKey) put('.pop', popTop);      /* a menu that stays open keeps its own scroll place when something in it is chosen (his rule of November 21) */
};
function fitPops() { for (const b of $$('.pop input[data-some], .filters input[data-some]')) b.indeterminate = true; for (const p of $$('.popwrap .pop')) { p.parentNode.classList.remove('end'); if (p.getBoundingClientRect().right > innerWidth - 8) p.parentNode.classList.add('end'); } }
document.addEventListener('toggle', e => { const d = e.target; if (d.dataset && d.dataset.fk) d.open ? S.fopen.add(d.dataset.fk) : S.fopen.delete(d.dataset.fk); }, true);
(async function () {
  try {
    const [a, b] = await Promise.all([fetch('data/plants.json').then(r => r.json()), fetch('data/meta.json').then(r => r.json())]);
    BASE = a; META = b;
    loadWhere();
    render();
  } catch (err) { $('#app').innerHTML = '<p class="loading">The test record could not be loaded. Reload the page to try again.</p>'; }
})();

