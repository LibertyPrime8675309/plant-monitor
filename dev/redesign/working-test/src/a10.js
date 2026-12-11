/* ---------- Weather: the forecast, History, Climate and Sensors. Separate pages under Weather, not tabs (his answer of November 24). ---------- */
const WX = () => META.wx;
S.wh = 'charts'; S.wper = 7; S.wpick = null; S.whr = 7; S.wdr = 0; S.wct = {};
const wxHome = () => HOMES.find(x => x.id === UI.wxp) || HOMES[0];      /* the main home comes first in the list */
const wxEntry = hm => WX().places.find(p => p.name === hm.name) || { name: hm.name, count: 0, daily_count: 0 };
const wxReal = hm => wxEntry(hm).count > 0;
const wxSampled = hm => !wxReal(hm) && !!UI.wxsample;      /* Test controls can fill the other homes with made-up weather, so that comparing places can be tried */
const wxHasHome = hm => wxReal(hm) || wxSampled(hm), wxHas = () => wxHasHome(wxHome());
const wxShift = hm => [0, -26, -13, -19, -7][HOMES.findIndex(x => x.id === hm.id) % 5] || -10;
const homeIdOf = p => (areaOf(p) || {}).homeId || HOMES[0].id;
const num = n => Number(n).toLocaleString('en-US'), one = n => (Math.round(n * 10) / 10).toLocaleString('en-US');
const wxWhen = iso => new Date(iso).toLocaleString('en-US', { timeZone: 'America/Chicago', month: 'short', day: 'numeric', year: 'numeric', hour: 'numeric', minute: '2-digit' });
const wxLong = day => D(day).toLocaleDateString('en-US', { weekday: 'long', month: 'short', day: 'numeric' });
const wxYear = day => D(day).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
const hour12 = hr => `${hr % 12 || 12} ${hr < 12 ? 'AM' : 'PM'}`;
const wxHourName = r => `${D(r.day).toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' })}, ${hour12(r.hr)}`;

/* the hours the record keeps, and each day worked out from them */
let WXB = null; const WXHM = new Map(), WXDM = new Map();
function wxBase() {
  if (WXB) return WXB; const H = WX().hourly, t0 = Date.parse(H.t0.replace(' ', 'T') + ':00Z');      /* the record's local times, counted as if they were world time, so a day is always 24 steps */
  return WXB = H.temp.map((t, i) => { const d = new Date(t0 + (H.off ? H.off[i] : i) * 36e5); return { i, ms: d.getTime(), day: d.toISOString().slice(0, 10), hr: d.getUTCHours(), temp: t, rh: H.rh ? H.rh[i] : t, par: H.par[i], rain: H.rain ? H.rain[i] : 0 }; });
}
function wxHours(hm = wxHome()) {
  if (wxReal(hm)) return wxBase(); if (!wxSampled(hm)) return [];
  if (!WXHM.has(hm.id)) { const B = wxBase(), d = wxShift(hm), ix = HOMES.findIndex(x => x.id === hm.id) % 5, dh = [0, 6, -5, 3, -8][ix], fp = [1, 0.7, 0.85, 0.75, 0.9][ix], r1 = v => Math.round(v * 10) / 10; WXHM.set(hm.id, B.map((r, i) => { const s = B[Math.min(B.length - 1, i + 3)]; return Object.assign({}, r, { temp: r1(s.temp + d * (0.3 + 0.7 * i / (B.length - 1))), rh: r1(Math.max(5, Math.min(100, s.rh + dh))), par: r1(s.par * fp) }); })); }      /* colder as the season goes on, so that the first freeze comes in autumn and not in August */
  return WXHM.get(hm.id);
}
function wxDaily(hm = wxHome()) {
  const key = hm.id + (wxReal(hm) ? '' : ':s'); if (!wxHasHome(hm)) return [];
  if (!WXDM.has(key)) { const by = new Map(); for (const r of wxHours(hm)) { if (!by.has(r.day)) by.set(r.day, []); by.get(r.day).push(r); }
    const st = (rs, f) => { const v = rs.map(f); return { lo: Math.min(...v), hi: Math.max(...v), mean: v.reduce((a, b) => a + b, 0) / v.length, sum: v.reduce((a, b) => a + b, 0) }; };
    WXDM.set(key, [...by].map(([day, rs], i) => ({ i, day, ms: Date.parse(day + 'T12:00:00Z'), n: rs.length, rs, memo: {}, temp: st(rs, r => r.temp), dli: rs.reduce((a, r) => a + r.par, 0) * 3600 / 1e6, rain: rs.reduce((a, r) => a + r.rain, 0), stat(m) { return this.memo[m.k] || (this.memo[m.k] = st(rs, m.get)); } }))); }
  return WXDM.get(key);
}
const wxLastMs = () => { const B = wxBase(); return B[B.length - 1].ms; };
const wxSince = (rows, days) => days ? rows.filter(r => r.ms > wxLastMs() - days * 864e5) : rows;
const wxHurt = (hm, low) => all().filter(p => homeIdOf(p) === hm.id && !isIn(p) && p.temp_damage_below != null && low <= p.temp_damage_below).length;
const wxDays = hm => { const real = wxReal(hm), d = real ? 0 : wxShift(hm); return WX().days.map((x, i) => { const low = real && i === 0 ? UI.low : x.low + d; return Object.assign({}, x, { i, low, high: x.high + d, dli: real ? x.dli : Math.round(x.dli * 8) / 10, hurt: wxHurt(hm, low) }); }); };      /* tonight's low at the main home is the one chosen under Test controls, as on Care */
const WXRANGE = [[1, 'Last 24 hours'], [3, 'Last 3 days'], [7, 'Last 7 days'], [14, 'Last 14 days'], [30, 'Last 30 days'], [90, 'Last 90 days'], [0, 'Everything kept']];
const noReach = what => toast(`The test copy cannot reach the weather service. In the app, ${what}`);
const wxNone = () => `<section class="box"><p class="empty">Nothing is stored for ${h(wxHome().name)} yet. <strong>Update now</strong> on the Weather page fetches its forecast and its first hours.</p></section>`;
const wxSampleNote = () => wxSampled(wxHome()) ? `<p class="status" style="background:var(--ochre-soft);border-color:var(--ochre)"><strong>Sample weather for ${h(wxHome().name)}, made up for the test copy.</strong> It is ${h(HOMES[0].name)}'s, made colder (by ${-wxShift(wxHome())}°F at the newest hour) and three hours ahead. Switch it off under Test controls.</p>` : '';
const histLine = (hm = wxHome()) => wxHasHome(hm) ? `${num(wxHours(hm).length)} hourly readings from ${wxYear(wxHours(hm)[0].day)}` : 'nothing stored yet';

/* ----- Weather: the next 7 days ----- */
function weatherPage() {
  const hm = wxHome(), W = WX(), real = wxReal(hm), main = hm.id === HOMES[0].id, head = pageHead('Weather', `${h(hm.name)} · the next 7 days`, `<button type="button" class="btn big" data-x="wxplace">Edit the place</button>`);
  const upd = `<section class="panel" style="width:330px;flex-shrink:0" aria-label="Updates"><h2>Updates</h2><dl class="facts">
<dt>Last update</dt><dd>${real ? `${wxWhen(W.fetched)}. It worked.` : wxHas() ? 'Sample weather' : 'Not yet'}</dd><dt>Automatic</dt><dd>${W.info.background ? 'Every hour' : 'Switched off for this server'}</dd>
<dt>History kept</dt><dd>${wxHas() ? `${histLine()}; ${num(real ? wxEntry(hm).daily_count : wxDaily(hm).length)} daily summaries` : 'Nothing yet'}</dd><dt>Disk used</dt><dd>${W.info.db_mb} MB</dd></dl>
<div class="bar"><button type="button" class="btn pri" data-x="wxupdate">Update now</button><button type="button" class="btn" data-x="wxload">Load history</button></div></section>`;
  if (!wxHas()) return head + `<div class="two"><div style="flex:1 1 0;min-width:0">${wxNone()}</div>${upd}</div>`;
  const days = wxDays(hm), worst = days.reduce((a, b) => b.low < a.low ? b : a), out = all().filter(p => homeIdOf(p) === hm.id && !isIn(p)).length, bad = worst.hurt > 0;
  const cols = [{ k: 'day', l: 'Day', h: d => `<strong>${wxLong(d.date)}</strong>${d.i === 0 && d.hours < 20 ? '<br><span class="muted">rest of the day</span>' : ''}`, s: d => d.date },
    { k: 'low', l: 'Low (°F)', r: 1, h: d => `<strong${d.hurt ? ' class="late"' : ''}>${d.low}</strong>`, s: d => d.low }, { k: 'high', l: 'High (°F)', r: 1, h: d => String(d.high), s: d => d.high },
    { k: 'rh', l: 'Humidity (%)', r: 1, h: d => String(d.rh), s: d => d.rh }, { k: 'dli', l: 'Daylight (mol/m²)', r: 1, h: d => String(d.dli), s: d => d.dli },
    { k: 'hurt', l: 'Plants that would be damaged', h: d => !d.hurt ? '0' : main ? `<a href="#" class="late" data-x="wxcold" title="${plural(d.hurt, 'plant')}: open Cold nights">${svg(IC.warn, 18)} ${d.hurt}</a>` : `<span class="late" title="${plural(d.hurt, 'plant')}">${svg(IC.warn, 18)} ${d.hurt}</span>`, s: d => d.hurt }];
  return head + wxSampleNote() + `<p class="status${bad ? ' bad' : ''}"><strong>Coldest night in the forecast: ${worst.low}°F ${worst.i === 0 ? 'tonight' : 'on ' + wxLong(worst.date)}.</strong> ${worst.low > 36 ? 'No frost expected.' : worst.low > 32 ? 'Frost is possible in low spots.' : 'That is a freeze.'} ${bad ? `${worst.hurt} of ${plural(out, 'plant')} outside would be damaged by that if ${out === 1 ? 'it was' : 'they were'} left outside uncovered.` : 'None of your plants would be damaged by that.'}</p>
<div class="two"><section class="box" style="flex:1 1 0;min-width:0" aria-label="The next 7 days"><div class="tools"><strong>The next 7 days</strong><span class="gap"></span>${main ? '<button type="button" class="btn" data-x="wxcold">Open Winter</button>' : ''}</div>
${tbl('wxdays', cols, days, { sort: 'day' })}<div class="foot"><span>A night's low usually comes just before sunrise, on the next calendar day.</span></div></section>${upd}</div>`;
}
X.wxcold = () => { S.cj = 'winter'; S.wt = 'cold'; go('care', { sub: null }); };
X.wxupdate = () => noReach('this fetches the newest forecast and the hours since the last update.');
X.wxload = () => { const first = wxHas() ? wxHours()[0].day : TODAY; dialog('Load history', `<p>The app fetches every hour of weather for ${h(wxHome().name)} back to the day you choose${wxHas() ? `. It has them from ${wxYear(first)} now` : ''}. Three whole years fill in the climate zones and the frost dates from this place's own weather.</p><label class="fl">Back to<input class="inp" type="date" name="from" value="${addDays(TODAY, -1096)}" max="${first}" required></label>`, 'Load history', () => { noReach('this loads the hours back to that day, which can take a few minutes.'); }); };
X.wxplace = () => dialog('Edit the place', `<p>The place this browser uses for weather. Each home keeps its own forecast and history.</p>${HOMES.map(x => `<label style="display:flex;gap:10px;align-items:flex-start"><input type="radio" name="home" value="${x.id}"${x.id === wxHome().id ? ' checked' : ''}><span><strong>${h(x.name)}</strong>${x.id === HOMES[0].id ? ' · main home' : ''}<br><span class="muted">${wxHasHome(x) ? histLine(x) + (wxSampled(x) ? ' (sample weather)' : '') : 'Nothing stored yet'}</span></span></label>`).join('')}`, 'Use this place', fd => { const m = HOMES.find(x => String(x.id) === String(fd.get('home'))); if (m) UI.wxp = m.id; saveUi(); render(); });
X.hweather = el => { const m = HOMES.find(x => String(x.id) === el.dataset.id); if (m) { UI.wxp = m.id; saveUi(); } go('weather', { sub: null }); };
XC.twxsample = el => { UI.wxsample = el.checked; saveUi(); render(); };

/* ----- History: Charts, Every hour, Daily summaries ----- */
/* every measurement the app keeps for an hour. In the test record each one other than light and the four rain ones repeats the temperature's figure (data/extra6.json says which). */
let WXMS = null;
const wxMeasures = () => WXMS || (WXMS = wxUnits([{ k: 'temp', l: 'Temperature', u: '°F', g: 'Air', get: r => r.temp }, { k: 'rh', l: 'Humidity', u: '%', g: 'Air', get: r => r.rh }, { k: 'par', l: 'Light plants can use (PAR)', t: 'Light plants can use (PAR, µmol/m²/s)', c: 'Plant light (PAR, µmol/m²/s)', u: '', g: 'Sunlight', get: r => r.par }]
  .concat((META.wxcat || []).filter(c => !['temperature_2m', 'relative_humidity_2m', 'par'].includes(c.k)).map(c => ({ k: c.k, l: c.l, u: c.u === 'inch' ? ' in' : c.u, g: c.g, sum: c.how === 'r', get: c.how === 'r' ? r => r.rain : c.how === 'p' ? r => r.par : r => r.temp })))));
const wxTitle = m => m.t || (m.u ? `${m.l} (${m.u.trim()})` : m.l), wxMeasure = k => wxMeasures().find(m => m.k === k);
const wxCharted = () => { const keep = (UI.wxm || ['temp', 'rh', 'par']).filter(k => wxMeasure(k)); return wxMeasures().filter(m => keep.includes(m.k)); };
const WXCOL = ['var(--s1)', 'var(--s2)', 'var(--s3)', 'var(--s4)'];   /* was fixed colours; now the page's own four chart colours, which Display's Colours and Colour vision change */      /* one colour a place, in the homes' own order, so a place keeps its colour whatever it is compared with; checked for colour-blind separation and 3:1 contrast on white */
const wxColour = hm => WXCOL[HOMES.findIndex(x => x.id === hm.id) % WXCOL.length];
const wxCompared = () => [wxHome()].concat(HOMES.slice(0, WXCOL.length).filter(x => x.id !== wxHome().id && (UI.wxcmp || []).includes(x.id) && wxHasHome(x)));
function wxWindow() {                             /* the stretch of time the charts cover: a preset back from the newest hour, or the two dates picked */
  if (S.wpick) { const a = Date.parse(S.wpick.from + 'T00:00:00Z'), b = Date.parse(S.wpick.to + 'T23:59:59Z'); return { a, b, days: Math.round((b - a) / 864e5) }; }
  const per = +S.wper; return { a: per ? wxLastMs() - per * 864e5 + 1 : -Infinity, b: Infinity, days: per || 9999 };
}
const wxStep = () => wxWindow().days <= 10 ? 'hour' : 'day';      /* hours for up to 10 days; beyond that one point a day */
function wxSeries(hm, m) {
  const w = wxWindow();
  if (wxStep() === 'hour') return wxHours(hm).filter(r => r.ms >= w.a && r.ms <= w.b).map(r => ({ ms: r.ms, label: wxHourName(r), day: r.day, hr: r.hr, v: m.get(r) }));
  return wxDaily(hm).filter(d => d.ms >= w.a && d.ms <= w.b).map(d => { const st = d.stat(m); return m.sum ? { ms: d.ms, label: wxLong(d.day), day: d.day, v: st.sum } : { ms: d.ms, label: wxLong(d.day), day: d.day, v: st.mean, lo: st.lo, hi: st.hi }; });
}
function wxBand(m) {                              /* the chosen plant's comfortable range, for the three measures a plant has one for */
  const p = plant(UI.wxplant); if (!p) return null; const f = { temp: ['temp_ideal_low', 'temp_ideal_high'], rh: ['humidity_low', 'humidity_high'], par: ['par_low', 'par_high'] }[m.k]; if (!f || p[f[0]] == null || p[f[1]] == null) return null;
  const tv = m.k === 'temp' ? TV : v => v; return { lo: tv(p[f[0]]), hi: tv(p[f[1]]), name: p.common_name };
}
function chartFilters() {
  const B = wxBase(), first = B[0].day, last = B[B.length - 1].day, ms = wxMeasures(), on = wxCharted().map(m => m.k), groups = [...new Set(ms.map(m => m.g))], cmp = UI.wxcmp || [], others = HOMES.filter(x => x.id !== wxHome().id);
  return `<div class="wxfilters"><div class="seg row" role="group" aria-label="Period">${WXRANGE.map(([v, l]) => segBtn('wxper', v, l.replace(/^Last /, ''), !S.wpick && +S.wper === v)).join('')}</div>
<button type="button" class="btn" data-x="wxpick" aria-pressed="${!!S.wpick}">Pick dates</button>${S.wpick ? `<label class="wxdate">From<input class="inp" type="date" data-xc="wxfrom" value="${S.wpick.from}" min="${first}" max="${last}"></label><label class="wxdate">To<input class="inp" type="date" data-xc="wxto" value="${S.wpick.to}" min="${first}" max="${last}"></label>` : ''}
<span class="popwrap"><button type="button" class="btn" data-pop="wxm" aria-expanded="${S.pop === 'wxm'}">Measurements</button>${S.pop === 'wxm' ? `<div class="pop" style="min-width:340px"><strong>What to chart, one chart each</strong>${groups.map(g => popGroup(g, ms.filter(m => m.g === g && on.includes(m.k)).length, ms.filter(m => m.g === g).length, 'data-xc="wxmgroup"') + ms.filter(m => m.g === g).map(m => `<label class="popi"><input type="checkbox" data-xc="wxmset" data-v="${m.k}"${on.includes(m.k) ? ' checked' : ''}${on.length === 1 && on[0] === m.k ? ' disabled' : ''}>${h(wxTitle(m))}</label>`).join('')).join('')}</div>` : ''}</span>
<span class="popwrap"><button type="button" class="btn" data-pop="wxcmp" aria-expanded="${S.pop === 'wxcmp'}">Compare places</button>${S.pop === 'wxcmp' ? `<div class="pop" style="min-width:320px"><strong>Draw these beside ${h(wxHome().name)}</strong>${others.map((x, i) => { const ok = wxHasHome(x) && HOMES.indexOf(x) < WXCOL.length; return `<label${ok ? '' : ' class="muted"'}><input type="checkbox" data-xc="wxcmpset" data-v="${x.id}"${cmp.includes(x.id) && ok ? ' checked' : ''}${ok ? '' : ' disabled'}><span>${h(x.name)}${wxHasHome(x) ? (wxSampled(x) ? ' (sample weather)' : '') : ': nothing stored yet'}</span></label>`; }).join('')}${others.some(wxHasHome) ? '' : '<span class="muted" style="padding:6px 0">Only one home has weather stored. To try this, switch on “Sample weather for the other homes” under Test controls.</span>'}</div>` : ''}</span>
<label class="wxdate">Plant range<select class="inp" data-xc="wxplant" style="width:230px"><option value="">None</option>${opts(all().slice().sort((a, b) => a.common_name.localeCompare(b.common_name)).map(p => [p.code, `${p.common_name} (${p.code})`]), UI.wxplant || '')}</select></label></div>`;
}
function historyPage() {
  const hm = wxHome(), tabs = ctab('whtab', S.wh, [['charts', 'Charts'], ['hours', 'Every hour'], ['days', 'Daily summaries']]);      /* sensor readings live on the Sensors page (C3): History is the weather only */
  const head = pageHead('History', `${h(hm.name)} · ${histLine()}`) + tabs; if (S.wh === 'sensor') S.wh = 'charts';      /* "Load history" is in one place, Weather's Updates (C2) */
  if (!wxHas()) return head + wxNone();
  const rangeSel = (x, cur, list) => `<label style="display:flex;align-items:center;gap:8px;font-size:16px">Show<select class="inp" data-xc="${x}" style="width:auto">${opts(list, cur)}</select></label>`;
  if (S.wh === 'charts') { const ms = wxCharted(), pts = wxSeries(hm, ms[0]), places = wxCompared(), pl = plant(UI.wxplant);
    const range = pl ? [['Temperature (°F)', rangeHtml(pl.temp_ideal_low, pl.temp_ideal_high, 'degrees Fahrenheit')], ['Humidity (%)', rangeHtml(pl.humidity_low, pl.humidity_high, 'percent')], ['Light (PAR)', rangeHtml(pl.par_low, pl.par_high, 'PAR')], ['Damaged below (°F)', pl.temp_damage_below != null ? String(pl.temp_damage_below) : '']].filter(x => x[1]).map(x => unitPair(x[0], x[1])).map(x => `<span class="rng">${x[0]} ${x[1]}</span>`).join(' · ') : '';      /* each figure under a label that carries its unit */
    return head + wxSampleNote() + chartFilters() + (pts.length < 2 ? '<section class="box"><p class="empty">No readings are kept between those two dates.</p></section>' : `<p class="muted" style="margin:0">${wxYear(pts[0].day)} to ${wxYear(pts[pts.length - 1].day)} · ${wxStep() === 'hour' ? 'one point an hour' : places.length > 1 ? 'one point a day, the day\'s average' : 'one point a day: the line is the day\'s average, the band its lowest to its highest'} · online weather${places.length > 1 ? ' for ' + places.map(x => h(x.name)).join(', ') : ''}. No sensor readings in this period.</p>${pl && range ? `<p class="muted wxrange" style="margin:0"><strong>${h(pl.common_name)}</strong>, what it wants: ${range}</p>` : ''}
${ms.map(m => `<section class="box wxbox" aria-label="${h(wxTitle(m))}"><div class="tools"><strong>${h(wxTitle(m))}</strong><span class="gap"></span><button type="button" class="btn" data-x="wxctoggle" data-v="${m.k}" aria-pressed="${!!S.wct[m.k]}">${S.wct[m.k] ? 'Show as a chart' : 'Show as a table'}</button></div>
${S.wct[m.k] ? chartTable(m, places) : `<div class="wxchart" data-ch="${m.k}"></div>`}</section>`).join('')}
<p class="muted" style="margin:0">In the test record every measurement but light and rain repeats the temperature's figure, and light follows it too: the record's own doing, not the chart's.</p>`); }
  if (S.wh === 'hours') { const rows = wxSince(wxHours(hm), +S.whr), shown = ['temp', 'par', 'rain'];
    const cols = [{ k: 'when', l: 'Local time', h: r => wxHourName(r), s: r => r.i }].concat(wxMeasures().slice().sort((a, b) => (shown.indexOf(a.k) + 1 || 99) - (shown.indexOf(b.k) + 1 || 99)).map(m => ({ k: m.k, l: m.c || wxTitle(m), g: m.g, o: wxMeasures().indexOf(m), r: 1, off: shown.includes(m.k) ? 0 : 1, h: r => one(m.get(r)), s: r => m.get(r) })));
    return head + wxSampleNote() + `<section class="box" aria-label="Hourly weather"><div class="tools"><strong>Hourly weather · ${num(rows.length)}</strong><span class="gap"></span>${rangeSel('wxhr', +S.whr, WXRANGE)}<button type="button" class="btn" data-x="wxdl">Download as a file</button></div>
${tbl('wxhours', cols, rows, { sort: 'when', dir: -1, all: rows.slice(-200) })}<div class="foot"><span>Times are for ${h(wxEntry(hm).tz || 'the place')}. Columns has all ${wxMeasures().length} measurements, in the same groups as on Charts; in the test record most repeat the temperature's figure.</span></div></section>`; }
  const rows = wxSince(wxDaily(hm), +S.wdr);
  const cols = [{ k: 'day', l: 'Day', h: d => `<strong>${wxLong(d.day)}</strong>`, s: d => d.day }, { k: 'low', l: 'Low (°F)', r: 1, h: d => one(d.temp.lo), s: d => d.temp.lo }, { k: 'high', l: 'High (°F)', r: 1, h: d => one(d.temp.hi), s: d => d.temp.hi }, { k: 'mean', l: 'Average (°F)', r: 1, h: d => one(d.temp.mean), s: d => d.temp.mean },
    { k: 'dli', l: 'Daylight (mol/m²)', r: 1, h: d => one(d.dli), s: d => d.dli }, { k: 'rain', l: 'Rain (in)', r: 1, h: d => one(d.rain), s: d => d.rain }, { k: 'n', l: 'Readings', r: 1, off: 1, h: d => d.n < 12 ? `<span class="late">${d.n}</span>` : String(d.n), s: d => d.n }];
  return head + wxSampleNote() + `<section class="box" aria-label="Daily summaries"><div class="tools"><strong>Daily summaries · ${num(rows.length)}</strong><span class="gap"></span>${rangeSel('wxdr', +S.wdr, WXRANGE.filter(x => x[0] !== 1 && x[0] !== 3))}<button type="button" class="btn" data-x="wxdl">Download as a file</button></div>
${tbl('wxdaily', cols, rows, { sort: 'day', dir: -1 })}<div class="foot"><span>Worked out from the hourly readings.</span></div></section>`;
}
function chartTable(m, places) {
  const hour = wxStep() === 'hour', f = v => v == null ? '' : one(v) + m.u, S0 = places.map(hm => wxSeries(hm, m)), rows = S0[0].map((p, i) => Object.assign({ all: S0.map(s => s[i]) }, p));
  const cols = [{ k: 'when', l: hour ? 'Local time' : 'Day', h: p => hour ? p.label : `<strong>${p.label}</strong>`, s: p => p.ms }].concat(places.length > 1 ? places.map((hm, j) => ({ k: 'p' + j, l: h(hm.name), r: 1, h: p => f((p.all[j] || {}).v), s: p => (p.all[j] || {}).v ?? -1e9 }))
    : hour || m.sum ? [{ k: 'v', l: m.sum && !hour ? 'Total' : 'Value', r: 1, h: p => f(p.v), s: p => p.v }] : [{ k: 'lo', l: 'Lowest', r: 1, h: p => f(p.lo), s: p => p.lo }, { k: 'v', l: 'Average', r: 1, h: p => f(p.v), s: p => p.v }, { k: 'hi', l: 'Highest', r: 1, h: p => f(p.hi), s: p => p.hi }]);
  return tbl(`wxc${m.k}${hour ? 'h' : 'd'}${places.length}`, cols, rows, { sort: 'when', dir: -1, all: rows.slice(-200) }) + '<div class="foot"><span>The same numbers as the chart.</span></div>';
}
X.whtab = el => { S.wh = el.dataset.v; render(); };
X.wxper = el => { S.wper = +el.dataset.v; S.wpick = null; render(); };
X.wxpick = () => { const B = wxBase(), last = B[B.length - 1].day; S.wpick = S.wpick ? null : { from: addDays(last, -(Math.min(+S.wper || 7, 90) - 1)), to: last }; render(); };
const wxPickSet = (k, v) => { const B = wxBase(), first = B[0].day, last = B[B.length - 1].day; if (!v) return; S.wpick[k] = v < first ? first : v > last ? last : v; if (S.wpick.from > S.wpick.to) S.wpick[k === 'from' ? 'to' : 'from'] = S.wpick[k]; render(); };
XC.wxfrom = el => wxPickSet('from', el.value); XC.wxto = el => wxPickSet('to', el.value);
XC.wxmgroup = el => { const mine = wxMeasures().filter(m => m.g === el.dataset.g).map(m => m.k), on = wxCharted().map(m => m.k), allOn = mine.every(k => on.includes(k)); UI.wxm = allOn ? on.filter(k => !mine.includes(k)) : on.concat(mine.filter(k => !on.includes(k))); if (!UI.wxm.length) UI.wxm = [mine[0]]; saveUi(); render(); };      /* at least one measurement stays charted */
XC.wxmset = el => { const on = wxCharted().map(m => m.k), k = el.dataset.v; UI.wxm = el.checked ? on.concat(k) : on.filter(x => x !== k); if (!UI.wxm.length) UI.wxm = on; saveUi(); render(); };
XC.wxcmpset = el => { const id = HOMES.find(x => String(x.id) === el.dataset.v).id, cur = (UI.wxcmp || []).filter(x => x !== id); UI.wxcmp = el.checked ? cur.concat(id) : cur; saveUi(); render(); };
XC.wxplant = el => { UI.wxplant = el.value || null; saveUi(); render(); };
X.wxctoggle = el => { S.wct[el.dataset.v] = !S.wct[el.dataset.v]; render(); };
XC.wxhr = el => { S.whr = +el.value; delete S.pgs.wxhours; render(); };
XC.wxdr = el => { S.wdr = +el.value; delete S.pgs.wxdaily; render(); };
X.wxdl = () => toast('An Artifact cannot save a file to your computer. In the app this downloads every column as a spreadsheet file.');

/* the charts: one measure each, a line a place, drawn to the width there is */
const niceTicks = (lo, hi, n) => { const raw = ((hi - lo) || 1) / n, mag = 10 ** Math.floor(Math.log10(raw)), f = raw / mag, step = (f < 1.5 ? 1 : f < 3 ? 2 : f < 7 ? 5 : 10) * mag, t = []; for (let v = Math.floor(lo / step) * step; v <= Math.ceil(hi / step) * step + step / 2; v += step) t.push(+v.toFixed(6)); return t; };
function drawCharts() {
  const els = $$('.wxchart[data-ch]'); if (!els.length) return; const places = wxCompared(), hourStep = wxStep() === 'hour', pl = plant(UI.wxplant);
  for (const el of els) { const m = wxMeasure(el.dataset.ch), unit = m.u, title = wxTitle(m), SS = places.map(hm => ({ hm, name: hm.name, short: hm.name.split(',')[0], col: wxColour(hm), pts: wxSeries(hm, m) })).filter(s => s.pts.length > 1); if (!SS.length) { el.innerHTML = ''; continue; }
    const many = SS.length > 1, P0 = SS[0].pts, W = Math.max(480, el.clientWidth), Hh = 230, ML = 54, MR = many ? 150 : 76, MT = 14, MB = 30, band = !many && !hourStep && P0[0].lo != null;
    const vals = [].concat(...SS.map(s => [].concat(...s.pts.map(p => band ? [p.lo, p.hi] : [p.v])))); let lo = Math.min(...vals), hi = Math.max(...vals); const dlo = lo, dhi = hi, span = (hi - lo) || 1;
    if (hi - lo < 1e-9) hi = lo + 1;               /* a flat line (no rain all week) still needs a scale */
    const freeze = m.k === 'temp' && lo <= TV(45); if (freeze) lo = Math.min(lo, TV(30));
    const pb = wxBand(m), pbOff = pb && (pb.lo > dhi + span * 1.5 ? 'above' : pb.hi < dlo - span * 1.5 ? 'below' : ''); if (pb && !pbOff) { lo = Math.min(lo, pb.lo); hi = Math.max(hi, pb.hi); }
    const dmg0 = m.k === 'temp' && pl && pl.temp_damage_below != null ? TV(pl.temp_damage_below) : null, dmg = dmg0 != null && dmg0 >= dlo - TVD(20) && dmg0 <= dhi ? dmg0 : null; if (dmg != null) lo = Math.min(lo, dmg - 2);
    const ticks = niceTicks(lo, hi, 5), y0 = ticks[0], y1 = ticks[ticks.length - 1], x0 = P0[0].ms, x1 = P0[P0.length - 1].ms;
    const X_ = ms => ML + (ms - x0) / (x1 - x0) * (W - ML - MR), Y_ = v => MT + (y1 - v) / (y1 - y0) * (Hh - MT - MB), f1 = n => n.toFixed(1);
    let xt = [];                                  /* labels along the bottom: hours within a day, else days, never crowded */
    if (hourStep && P0.length <= 30) xt = P0.filter(p => p.hr % 3 === 0).map(p => [p.ms, hour12(p.hr)]);
    else if (hourStep) xt = P0.filter(p => p.hr === 0).map(p => [p.ms, `${D(p.day).toLocaleDateString('en-US', { weekday: 'short' })} ${+p.day.slice(8)}`]);
    else { const every = P0.length > 60 ? 14 : P0.length > 20 ? 7 : 2; xt = P0.filter((p, i) => (P0.length - 1 - i) % every === 0).map(p => [p.ms, fmtShort(p.day)]); }
    const room = (W - ML - MR) / Math.max(1, xt.length); if (room < 64) { const skip = Math.ceil(64 / room); xt = xt.filter((t, i) => (xt.length - 1 - i) % skip === 0); }
    const path = s => s.pts.map((p, i) => `${i ? 'L' : 'M'}${f1(X_(p.ms))} ${f1(Y_(p.v))}`).join('');
    const area = band ? P0.map((p, i) => `${i ? 'L' : 'M'}${f1(X_(p.ms))} ${f1(Y_(p.hi))}`).join('') + P0.slice().reverse().map(p => `L${f1(X_(p.ms))} ${f1(Y_(p.lo))}`).join('') + 'Z' : '';
    const ends = SS.map(s => { const p = s.pts[s.pts.length - 1]; return { s, x: X_(p.ms), y: Y_(p.v), v: p.v }; }), clash = many && ends.some((a, i) => ends.some((b, j) => j > i && Math.abs(a.y - b.y) < 18));      /* end labels that would sit on each other are left to the key and the pointer */
    const last = P0[P0.length - 1];
    el.innerHTML = (many ? `<div class="wxlegend">${SS.map(s => `<span><i style="background:${s.col}"></i>${h(s.name)}</span>`).join('')}</div>` : '') + `<svg width="${W}" height="${Hh}" viewBox="0 0 ${W} ${Hh}" role="img" tabindex="0" aria-label="${h(title)}, a line chart${many ? ' with a line for each of ' + h(SS.map(s => s.name).join(', ')) : ''}, ${h(P0[0].label)} to ${h(last.label)}. Lowest ${one(dlo)}${unit}, highest ${one(dhi)}${unit}. The arrow keys step through the points; the same numbers are in the table.">
${ticks.map(t => `<line x1="${ML}" x2="${W - MR}" y1="${f1(Y_(t))}" y2="${f1(Y_(t))}" stroke="var(--line2)" stroke-width="1"/><text x="${ML - 8}" y="${f1(Y_(t) + 5)}" text-anchor="end" font-size="14" fill="var(--ink2)">${num(t)}</text>`).join('')}
${xt.map(([ms, l]) => `<line x1="${f1(X_(ms))}" x2="${f1(X_(ms))}" y1="${Hh - MB}" y2="${Hh - MB + 5}" stroke="var(--line)" stroke-width="1"/><text x="${f1(X_(ms))}" y="${Hh - 8}" text-anchor="middle" font-size="14" fill="var(--ink2)">${l}</text>`).join('')}
${pb && !pbOff ? `<rect class="wxband" x="${ML}" width="${W - ML - MR}" y="${f1(Y_(pb.hi))}" height="${f1(Y_(pb.lo) - Y_(pb.hi))}" fill="var(--ink)" fill-opacity=".07"/><line x1="${ML}" x2="${W - MR}" y1="${f1(Y_(pb.hi))}" y2="${f1(Y_(pb.hi))}" stroke="var(--ink2)" stroke-width="1"/><line x1="${ML}" x2="${W - MR}" y1="${f1(Y_(pb.lo))}" y2="${f1(Y_(pb.lo))}" stroke="var(--ink2)" stroke-width="1"/><text class="wxbandl wxlab" x="${ML + 6}" y="${f1(Y_(pb.hi) + 17)}" font-size="14" fill="var(--ink2)">${h(pb.name)}: comfortable, ${rangeMark(pb.lo, pb.hi)}</text>` : ''}
${pb && pbOff ? `<text class="wxbandl wxlab" x="${ML + 6}" y="${pbOff === 'above' ? MT + 14 : Hh - MB - 8}" font-size="14" fill="var(--ink2)">${pbOff === 'above' ? '↑' : '↓'} ${h(pb.name)} is comfortable at ${rangeMark(pb.lo, pb.hi)}, far ${pbOff} this chart</text>` : ''}
${freeze ? `<line x1="${ML}" x2="${W - MR}" y1="${f1(Y_(TV(32)))}" y2="${f1(Y_(TV(32)))}" stroke="var(--ink2)" stroke-width="1"/><text class="wxlab" x="${W - MR - 6}" y="${f1(Y_(TV(32)) - 6)}" text-anchor="end" font-size="14" fill="var(--ink2)">Freezing, ${TEMP(32)}</text>` : ''}
${dmg != null ? `<line class="wxdmg" x1="${ML}" x2="${W - MR}" y1="${f1(Y_(dmg))}" y2="${f1(Y_(dmg))}" stroke="var(--madder)" stroke-width="1"/><text class="wxlab" x="${ML + 6}" y="${f1(Y_(dmg) + 17)}" font-size="14" fill="var(--ink2)">${h(pl.common_name)}: damaged below ${dmg}${TDEG()}</text>` : ''}
${area ? `<path d="${area}" fill="${SS[0].col}" fill-opacity=".1"/>` : ''}${SS.map(s => `<path class="wxline" d="${path(s)}" fill="none" stroke="${s.col}" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"/>`).join('')}
${ends.map(e => `<circle cx="${f1(e.x)}" cy="${f1(e.y)}" r="5" fill="${e.s.col}" stroke="var(--sheet)" stroke-width="2"/>` + (clash ? '' : `<text class="wxend" x="${f1(e.x + 10)}" y="${f1(e.y + 5)}" font-size="15" font-weight="700" fill="var(--ink)">${many ? h(e.s.short) + ' ' : ''}${one(e.v)}${unit}</text>`)).join('')}
<g class="xh" visibility="hidden"><line y1="${MT}" y2="${Hh - MB}" stroke="var(--ink2)" stroke-width="1"/>${SS.map(s => `<circle r="5" fill="${s.col}" stroke="var(--sheet)" stroke-width="2"/>`).join('')}</g>
<rect x="${ML}" y="${MT}" width="${W - ML - MR}" height="${Hh - MT - MB}" fill="transparent"/></svg><div class="wxtip" hidden></div>`;
    const svgEl = $('svg', el), xh = $('.xh', el), tip = $('.wxtip', el); let cur = -1;
    const show = i => { cur = Math.max(0, Math.min(P0.length - 1, i)); const p = P0[cur], x = X_(p.ms); xh.setAttribute('visibility', 'visible'); xh.firstElementChild.setAttribute('x1', x); xh.firstElementChild.setAttribute('x2', x); tip.textContent = '';
      SS.forEach((s, j) => { const q = s.pts[cur]; if (!q) return; const c = xh.children[j + 1]; c.setAttribute('cx', x); c.setAttribute('cy', Y_(q.v)); const row = document.createElement('div'), b = document.createElement('strong'); row.className = 'r';
        if (many) { const key = document.createElement('i'); key.style.background = s.col; row.appendChild(key); } b.textContent = one(q.v) + unit + (band ? ' average' : ''); row.appendChild(b); if (many) { const nm = document.createElement('span'); nm.textContent = s.name; row.appendChild(nm); } tip.appendChild(row);
        if (band) { const r2 = document.createElement('span'); r2.textContent = `Lowest ${one(q.lo)}${unit}, highest ${one(q.hi)}${unit}`; tip.appendChild(r2); } });
      const when = document.createElement('small'); when.textContent = p.label; tip.appendChild(when); tip.hidden = false;
      const tw = tip.offsetWidth, y = Y_(SS[0].pts[cur].v), top = svgEl.getBoundingClientRect().top - el.getBoundingClientRect().top;      /* the key above the drawing, when places are compared, pushes it down */ tip.style.left = Math.round(x + 14 + tw > W - 4 ? x - 14 - tw : x + 14) + 'px'; tip.style.top = Math.round(top + Math.max(4, Math.min(Hh - tip.offsetHeight - 4, y - tip.offsetHeight / 2))) + 'px'; };
    const hide = () => { cur = -1; xh.setAttribute('visibility', 'hidden'); tip.hidden = true; };
    const near = e => { const r = svgEl.getBoundingClientRect(), ms = x0 + (e.clientX - r.left - ML) / (W - ML - MR) * (x1 - x0); let b = 0; for (let i = 1; i < P0.length; i++) if (Math.abs(P0[i].ms - ms) < Math.abs(P0[b].ms - ms)) b = i; return b; };
    svgEl.addEventListener('pointermove', e => show(near(e))); svgEl.addEventListener('pointerleave', () => { if (document.activeElement !== svgEl) hide(); });
    svgEl.addEventListener('focus', () => { if (cur < 0) show(P0.length - 1); }); svgEl.addEventListener('blur', hide);
    svgEl.addEventListener('keydown', e => { const d = { ArrowLeft: -1, ArrowRight: 1 }[e.key]; if (d) { e.preventDefault(); show((cur < 0 ? P0.length - 1 : cur) + d); } else if (e.key === 'Home') { e.preventDefault(); show(0); } else if (e.key === 'End') { e.preventDefault(); show(P0.length - 1); } else if (e.key === 'Escape') hide(); });
  }
}

/* ----- Climate ----- */
function climatePage() {
  const hm = wxHome(), W = WX(), real = wxReal(hm), head = pageHead('Climate', `${h(hm.name)} · what to expect, and what has been tracked`);
  if (!wxHas()) return head + wxNone();
  const yr = +TODAY.slice(0, 4), mon = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'], days = wxDaily(hm).filter(d => d.n >= 12), avg = v => v.reduce((a, b) => a + b, 0) / v.length;
  const tracked = real ? W.monthly : [...new Set(days.map(d => d.day.slice(0, 7)))].map(mo => { const ds = days.filter(d => d.day.startsWith(mo)); return { month: mo, days: ds.length, low: avg(ds.map(d => d.temp.lo)), high: avg(ds.map(d => d.temp.hi)), freeze_nights: ds.filter(d => d.temp.lo <= 32).length, rh: avg(ds.map(d => d.stat(wxMeasure('rh')).mean)) }; });
  const obs = Object.fromEntries(tracked.map(m => [m.month, m]));
  const rows = W.expected.map(([m, lo, hi, fr, am, pm], i) => { const mi = mon.indexOf(m) + 1, key = `${mi >= 7 ? yr : yr + 1}-${String(mi).padStart(2, '0')}`; return { i, m, lo, hi, fr, am, pm, o: obs[key] || null }; });
  const nk = '<span class="muted">Not known yet</span>';
  const cols = [{ k: 'm', l: 'Month', h: r => `<strong>${r.m}</strong>`, s: r => r.i }, { k: 'exp', l: 'Expected low and high (°F)', h: r => real ? rangeHtml(r.lo, r.hi, 'degrees Fahrenheit') : nk, s: r => r.lo },
    { k: 'trk', l: 'Tracked low and high (°F)', h: r => r.o ? `${rangeHtml(one(r.o.low), one(r.o.high), 'degrees Fahrenheit')}${r.o.days < 28 ? `<br><span class="muted">${r.o.days} days so far</span>` : ''}` : '<span class="muted">Not tracked yet</span>', s: r => r.o ? r.o.low : 999 },
    { k: 'fexp', l: 'Freezing nights expected', r: 1, h: r => real ? String(r.fr) : '', s: r => r.fr }, { k: 'ftrk', l: 'Tracked', r: 1, h: r => r.o ? r.o.freeze_nights + (r.o.days < 28 ? ' so far' : '') : '', s: r => r.o ? r.o.freeze_nights : -1 },
    { k: 'hexp', l: 'Expected humidity', off: 1, h: r => real ? `${r.am}% morning, ${r.pm}% afternoon` : nk, s: r => r.am }, { k: 'htrk', l: 'Tracked humidity', off: 1, h: r => r.o && r.o.rh != null ? Math.round(r.o.rh) + '% average' : '', s: r => r.o ? r.o.rh : -1 }];
  const Z = real ? (W.zone || {}) : {}, cold = days.reduce((a, b) => b.temp.lo < a.temp.lo ? b : a), fz = days.filter(d => d.temp.lo <= 32);
  return head + wxSampleNote() + `<div class="two"><section class="box" style="flex:1 1 0;min-width:0" aria-label="This season"><div class="tools"><strong>This season: expected and tracked</strong><span class="gap"></span></div>
${tbl('season', cols, rows, { sort: 'm' })}<div class="foot"><span>${real ? `Expected: 30-year averages for ${h(hm.name)}.` : `There is not enough weather history for ${h(hm.name)} yet to fill in what to expect.`} Tracked: from the hours under History.</span></div></section>
<div style="width:400px;flex-shrink:0;display:flex;flex-direction:column;gap:20px">
<section class="panel" aria-label="Your climate"><h2>Your climate</h2><div style="display:flex;align-items:baseline;gap:10px;flex-wrap:wrap"><span style="font-family:var(--serif);font-weight:600;font-size:40px;line-height:1;color:var(--cyan)">${h(Z.zone || Z.map_zone || 'Not known yet')}</span>${Z.zone || Z.map_zone ? `<span>winter zone, ${Z.zone ? 'from your own weather' : '2023 USDA map'}</span>` : ''}</div>
${Z.map_note ? `<p style="margin:0">${h(Z.map_note)}</p>` : ''}<p class="muted" style="margin:0">The winter zone and the summer heat zone from your own weather appear after 3 whole years of history here.</p></section>
<section class="panel" aria-label="Frost dates"><h2>Frost dates</h2><p style="margin:0"><strong>${fz.length ? `${plural(fz.length, 'freezing night')} so far this winter. The first was ${wxLong(fz[0].day)}.` : 'No freeze yet this winter.'}</strong> The coldest night so far was ${one(cold.temp.lo)}°F on ${fmtShort(cold.day)}.</p>
<p class="muted" style="margin:0">Usual first and last frost dates appear after ${W.frost.need} whole winters of weather history here. More can be loaded under Updates on the Weather page.</p><div class="bar"><button type="button" class="btn" data-go="weather">Open Weather</button></div></section></div></div>`;
}

/* ----- Sensors ----- */
const sensors = () => CZ('sensors', []);
const snOn = s => s.on && s.on.kind === 'plant' && plant(s.on.id) ? plink(plant(s.on.id)) : s.on && s.on.kind === 'spot' ? (() => { for (const a of Object.values(AREAS)) { const sp = a.spots.find(x => x.id === s.on.id); if (sp) return `${h(sp.name)}<br><span class="muted">${h(a.name)}</span>`; } return ''; })() || '<span class="muted">Not placed yet</span>' : '<span class="muted">Not placed yet</span>';
const snWords = r => [r.temp != null ? one(r.temp) + '°F' : '', r.rh != null ? Math.round(r.rh) + '% humidity' : '', r.soil != null ? 'soil ' + Math.round(r.soil) + '%' : '', r.par != null ? Math.round(r.par) + ' PAR' : ''].filter(Boolean).join(' · ');
const stepsHtml = () => `<p>Any device that can make a web request can send readings. The easiest is an ESP32 or ESP8266 running ESPHome: no code, just a short text file, and a ready one comes with the app in its <code>sensors</code> folder.</p>
<ol style="margin:0;padding-left:22px;display:flex;flex-direction:column;gap:6px"><li>Open the sensor port: put the line <code>PLANTDB_SENSOR_BIND=0.0.0.0</code> in the file named <code>.env</code> beside <code>docker-compose.yml</code>, then start the app again.</li>
<li>Point the device at this computer's address on your network, port 8082, at <code>/api/readings</code>.</li><li>Give it the token from the app's own Sensors page, in the header <code>X-Ingest-Token</code>. Anyone with the token can add readings, so keep it private.</li>
<li>Each reading names its device. A new name shows in Your sensors on its first reading; then say which plant or spot it is on.</li></ol>`;
function sensorsPage() {
  const L = sensors(), M = WX().sensors.metrics;
  const cols = [{ k: 'name', l: 'Sensor', h: s => `<strong>${h(s.name)}</strong>`, s: s => s.name.toLowerCase() }, { k: 'on', l: 'On', h: snOn, s: s => s.on ? 0 : 1 }, { k: 'new', l: 'Newest reading', h: s => snWords(s.readings[s.readings.length - 1]), s: s => s.readings.length },
    { k: 'heard', l: 'Last heard', h: s => `Today, ${hour12(s.readings[s.readings.length - 1].hr)}`, s: s => s.readings[s.readings.length - 1].n }, { k: 'n', l: 'Readings', r: 1, off: 1, h: s => String(s.readings.length), s: s => s.readings.length },
    { k: 'do', l: '', h: s => `<button type="button" class="btn" data-x="snplace" data-v="${s.id}">${s.on ? 'Move it' : 'Place it'}</button> <button type="button" class="btn" data-x="snname" data-v="${s.id}">Rename</button> <button type="button" class="btn warn" data-x="sndel" data-v="${s.id}">Remove</button>`, s: s => s.id }];
  return pageHead('Sensors', 'Every sensor that sends readings, and its newest values', `<button type="button" class="btn pri big" data-x="snsteps">${svg(IC.plus, 20)}Add a sensor</button>`)
    + `<div class="two"><section class="box" style="flex:1 1 0;min-width:0" aria-label="Your sensors"><div class="tools"><strong>Your sensors · ${L.length}</strong><span class="gap"></span></div>
${tbl('sensors', cols, L, {}, 'No sensor has sent a reading yet. When one does, it shows here with its plant or spot, and its readings are listed below.')}<div class="foot"><span>${L.length ? 'Every reading they have sent is in the table below.' : ''}</span></div></section>
<section class="panel" style="width:420px;flex-shrink:0" aria-label="Setting up a sensor"><h2>Setting up a sensor</h2><p style="margin:0">Any device that can make a web request can send readings. The easiest is an ESP32 or ESP8266 running ESPHome: no code, just a short text file, and a ready one comes with the app.</p>
<strong>A sensor can send</strong><ul>${M.map(m => `<li>${h(m.label)}</li>`).join('')}</ul><div class="bar"><button type="button" class="btn" data-x="snsteps">Show the steps</button></div></section></div>` + sensorReadings();
}
X.snsteps = () => dialog('Add a sensor', stepsHtml() + `<hr style="width:100%;border:0;border-top:1.5px solid var(--line);margin:4px 0"><p style="margin:0"><strong>Try it here.</strong> No real sensor can reach the test copy, so this sends one made-up reading under the name you give, as a device would.</p><label class="fl">Device name<input class="inp" name="name" type="text" value="${h((sensors()[0] || {}).name || 'porch')}" required></label>`, 'Send a test reading', fd => {
  const name = String(fd.get('name')).trim(); if (!name) return false; snap(); const L = sensors(); let s = L.find(x => x.name.toLowerCase() === name.toLowerCase()), fresh = !s;
  if (!s) { s = { id: nextId(L.map(x => x.id)), name, on: null, readings: [] }; L.push(s); }
  const n = s.readings.length, base = wxBase()[wxBase().length - 1]; s.readings.push({ n, hr: (base.hr + n) % 24, temp: Math.round((base.temp + 2.5 - (n % 4) * 0.7) * 10) / 10, rh: 52 + (n * 3) % 9, soil: Math.max(18, 46 - n * 2), par: Math.round(base.par * (0.6 + (n % 3) * 0.05)) });
  save(); render(); toast(fresh ? `${name} sent its first reading. Say which plant or spot it is on.` : `${name} sent a reading.`, true); });
X.snplace = el => { const s = sensors().find(x => x.id === +el.dataset.v), spots = [].concat(...Object.values(AREAS).map(a => a.spots.map(sp => [`spot:${sp.id}`, `${sp.name} (${a.name})`]))), cur = s.on ? `${s.on.kind}:${s.on.id}` : '';
  dialog(`Where is ${h(s.name)}?`, `<label class="fl">On a plant or a spot<select class="inp" name="on"><option value="">Not placed yet</option><optgroup label="Spots">${opts(spots, cur)}</optgroup><optgroup label="Plants">${opts(all().map(p => [`plant:${p.code}`, `${p.common_name} (${p.code})`]), cur)}</optgroup></select></label>`, 'Save', fd => { snap(); const v = String(fd.get('on')), i = v.indexOf(':'); s.on = v ? { kind: v.slice(0, i), id: v.slice(0, i) === 'spot' ? (isNaN(+v.slice(i + 1)) ? v.slice(i + 1) : +v.slice(i + 1)) : v.slice(i + 1) } : null; save(); render(); toast('Saved.', true); }); };
X.snname = el => { const s = sensors().find(x => x.id === +el.dataset.v); dialog('Rename this sensor', `<label class="fl">Name<input class="inp" name="name" type="text" value="${h(s.name)}" required></label>`, 'Save', fd => { const v = String(fd.get('name')).trim(); if (!v) return false; snap(); s.name = v; save(); render(); toast('Renamed.', true); }); };
X.sndel = el => { snap(); const s = sensors().find(x => x.id === +el.dataset.v); P.sensors = sensors().filter(x => x.id !== s.id); save(); render(); toast(`${s.name} and its readings removed.`, true); };
function sensorReadings() {
  const rows = [].concat(...sensors().map(s => s.readings.map(r => Object.assign({ s }, r)))).map((r, i) => Object.assign(r, { k: i }));
  const f = v => v == null ? '' : one(v), cols = [{ k: 'when', l: 'Local time', h: r => `Today, ${hour12(r.hr)}`, s: r => r.n }, { k: 'sensor', l: 'Sensor', h: r => `<strong>${h(r.s.name)}</strong>`, s: r => r.s.name.toLowerCase() }, { k: 'temp', l: 'Air temperature (°F)', r: 1, h: r => f(r.temp), s: r => r.temp },
    { k: 'rh', l: 'Humidity (%)', r: 1, h: r => f(r.rh), s: r => r.rh }, { k: 'soil', l: 'Soil moisture (%)', r: 1, h: r => f(r.soil), s: r => r.soil }, { k: 'par', l: 'Light now (PAR)', r: 1, h: r => f(r.par), s: r => r.par }];
  return `<section class="box" aria-label="Sensor readings"><div class="tools"><strong>Sensor readings · ${rows.length}</strong><span class="gap"></span></div>${tbl('snread', cols, rows, { sort: 'when', dir: -1 }, 'No sensor has sent a reading yet.')}<div class="foot"><span>Every reading your sensors have sent.</span></div></section>`;
}
const WXPAGES = { 'Weather': weatherPage, 'History': historyPage, 'Climate': climatePage, 'Sensors': sensorsPage };
