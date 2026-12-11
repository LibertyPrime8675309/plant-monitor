'use strict';
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const h = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const svg = (b, n = 22) => `<svg width="${n}" height="${n}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${b}</svg>`;
const IC = {
  plants: '<path d="M12 21V11"></path><path d="M12 11C12 6 8 4 4 4c0 5 3 8 8 7z"></path><path d="M12 14c0-4 3-6 8-6 0 5-3 7-8 6z"></path>',
  places: '<rect x="3" y="3" width="7" height="7"></rect><rect x="14" y="3" width="7" height="7"></rect><rect x="3" y="14" width="7" height="7"></rect><rect x="14" y="14" width="7" height="7"></rect>',
  care: '<path d="M12 3s6 6.5 6 11a6 6 0 01-12 0c0-4.5 6-11 6-11z"></path>',
  weather: '<circle cx="12" cy="12" r="4"></circle><path d="M12 2v3M12 19v3M2 12h3M19 12h3M5 5l2 2M17 17l2 2M19 5l-2 2M7 17l-2 2"></path>',
  discover: '<circle cx="12" cy="12" r="9"></circle><path d="M15.5 8.5l-2 5-5 2 2-5z"></path>',
  settings: '<path d="M4 6h8M18 6h2M4 12h2M12 12h8M4 18h10"></path><circle cx="15" cy="6" r="2"></circle><circle cx="9" cy="12" r="2"></circle><circle cx="17" cy="18" r="2"></circle>',
  search: '<circle cx="11" cy="11" r="7"></circle><path d="M21 21l-4.3-4.3"></path>', filter: '<path d="M4 6h16M7 12h10M10 18h4"></path>',
  panel: '<rect x="3" y="4" width="18" height="16" rx="2"></rect><path d="M9 4v16"></path>', warn: '<path d="M12 3l10 18H2z"></path><path d="M12 10v5M12 18h.01"></path>',
  supplies: '<path d="M3 8l9-5 9 5v8l-9 5-9-5z"></path><path d="M3 8l9 5 9-5M12 13v8"></path>', display: '<path d="M4 7V5h16v2M12 5v14M9 19h6"></path>', down: '<path d="M6 9l6 6 6-6"></path>',
  back: '<path d="M15 6l-6 6 6 6"></path>', plus: '<path d="M12 5v14M5 12h14"></path>'
};
const TODAY = '2026-11-21';
const MAIN = [['plants', 'Plants', ['Groups', 'Propagation', 'Unsorted photos', 'Print labels', 'Year in review']],
  ['places', 'Places', ['Layouts', 'Homes']],
  ['care', 'Care', []],
  ['supplies', 'Supplies', []],
  ['weather', 'Weather', ['History', 'Climate', 'Sensors']],
  ['discover', 'Discover', ['Library', 'Around home', 'Mushrooms', 'Shopping']],
  ['settings', 'Settings', ['People', 'Notifications', 'Offline', 'Backups', 'Logs', 'Issue tracker', 'Words']],
  ['display', 'Display', []]];
const WINTER = ['Move indoors', 'Protect outside', 'Hardy outside', 'Seasonal die-back', 'Annual'];
const HEALTH = ['Good', 'Fair', 'Poor', 'Critical'];
const PETS = ['Safe for pets (ASPCA)', 'Not known to be toxic', 'Mildly toxic to pets', 'Toxic to pets'];
const LOWS = [[61, '61°F, a mild night'], [47, '47°F, a cool night'], [40, '40°F, a cold night'], [32, '32°F, a frost'], [28, '28°F, a hard freeze']];

/* ---------- data ---------- */
let BASE = [], META = {}, AREAS = {}, HOMES = [];
const KEY = 'plantrecord.test.v1';
const fresh = () => ({ edits: {}, added: [], care: {}, looked: {}, done: [], groups: [], ui: {} });
let P = fresh();
try { const s = localStorage.getItem(KEY); if (s) P = Object.assign(fresh(), JSON.parse(s)); } catch (e) { /* storage may be missing */ }
let saveOk = true;
function save() { try { localStorage.setItem(KEY, JSON.stringify(P)); saveOk = true; } catch (e) { saveOk = false; } }
const UI = Object.assign({ side: true, filters: true, view: 'table', cols: ['code', 'where', 'winter', 'health', 'water', 'tonight'], sort: 'plant', dir: 1, low: 47 }, P.ui);
/* on a screen wider than a table needs, the table stops at its own width (his choice of November 24): every column on one line, a little air, and the box as wide as that or as its title row needs to stay on one line, whichever is more */
const AIR = 24;
const toolsNeed = t => { if (!t) return 0; const k = [...t.children].filter(x => !x.classList.contains('gap') && (x.offsetWidth || x.classList.contains('chosen'))); return k.reduce((a, x) => a + Math.max(x.offsetWidth, +x.dataset.reserve || 0, x.classList.contains('chosen') ? 92 : 0), 0) + 8 * (k.length - 1) + 22 + 24; };      /* the width a title row needs to stay on one line, with room kept for "101 chosen" and for the title's longest count, so the box does not change width as rows are ticked or found */
const reserveTitle = (st, widest) => { if (!st) return; const now = st.textContent; st.textContent = widest; st.dataset.reserve = st.offsetWidth; st.textContent = now; };
function saveUi() { P.ui = { disp: UI.disp, side: UI.side, filters: UI.filters, view: UI.view, cols: UI.cols, sort: UI.sort, dir: UI.dir, low: UI.low, tree: UI.tree, addr: UI.addr, lysizes: UI.lysizes, sample: UI.sample, pic: UI.pic, cw: UI.cw, colset: UI.colset, wxp: UI.wxp, wxm: UI.wxm, wxcmp: UI.wxcmp, wxplant: UI.wxplant, wxsample: UI.wxsample, starter: UI.starter, pickby: UI.pickby, dbg: UI.dbg, keys: UI.keys }; save(); }
const S = { page: 'plants', sub: null, code: null, tab: 'overview', group: 0, tile: 'all', q: '', f: blankF(), ticked: new Set(), shown: 25, fopen: new Set(), resetScroll: false, peek: false, pop: null, photo: 0, tl: 'all', test: false, add: null, undo: [], navopen: {} };
function blankF() { return { home: '', plant: '', sci: '', code: '', where: [], winter: [], health: [], water: [], tonight: [], pets: [], sure: '', type: [], cycle: [], group: '' }; }

/* His word, November 26: "Can the Type items become a standardized list rather than typed freely?", "Able to update the list with new types", and
   "separate perennial and annual into its own column ... that denotes their typical growth cycle more than the type of plant it is."
   So Type is a plant's form, chosen from a list he can add to, and Growth cycle (annual, biennial, perennial) is a field of its own.
   The record's 43 free wordings are read into the list here; the old wording itself is dropped at his word (Shape, Lifespan and "Where it is from" already hold its detail). */
const TYPES0 = ['Foliage plant', 'Succulent', 'Vine or climber', 'Flowering plant', 'Shrub', 'Orchid', 'Tree', 'Cactus', 'Palm', 'Fern', 'Grass'], CYCLES = ['Annual', 'Biennial', 'Perennial'];
const typeList = () => TYPES0.concat(P.types || [], ['Other']);
const TYPEMAP = [[/orchid/, 'Orchid'], [/cactus/, 'Cactus'], [/succulent/, 'Succulent'], [/fern/, 'Fern'], [/palm/, 'Palm'], [/grass/, 'Grass'], [/vine|climb/, 'Vine or climber'], [/shrub|^herb \/ perennial$/, 'Shrub'], [/tree/, 'Tree'], [/foliage|aroid|gesneriad|trailing|^tender perennial$/, 'Foliage plant'], [/annual|perennial|flower|herb/, 'Flowering plant']];
function stdType(t) { if (!t) return null; const hit = typeList().find(x => x.toLowerCase() === String(t).toLowerCase()); if (hit) return hit; const s = String(t).toLowerCase(), m = TYPEMAP.find(x => x[0].test(s)); return m ? m[1] : 'Other'; }
function stdCycle(p) {      /* from what the record says of the plant's shape and lifespan: "Tender perennial grown as an annual" is a perennial */
  if (CYCLES.includes(p.growth_cycle)) return p.growth_cycle; const shape = p.growth_habit || '', life = p.lifespan || '', type = p.plant_type || ''; if (!shape && !life && !type) return null;      /* nothing known: not set, not guessed */
  if (/biennial/i.test(shape + life + type)) return 'Biennial'; if (/perennial/i.test(shape)) return 'Perennial'; if (/\bannual/i.test(shape) || /\(annual\)/i.test(life)) return 'Annual'; if (/\bannual/i.test(type) && !/perennial/i.test(type)) return 'Annual'; return 'Perennial';
}
/* Growth (his word, November 26: five steps, the remark kept in a "Growth note" box, no filter): the record's free wording is split into the step and what was said after it.
   "Very fast" has no step of its own, so it is kept as the note. */
const GROWTHS = ['Slow', 'Slow to moderate', 'Moderate', 'Moderate to fast', 'Fast'];
function stdGrowth(t) {
  if (!t) return [null, null]; const hit = GROWTHS.find(x => x.toLowerCase() === String(t).toLowerCase()); if (hit) return [hit, null];
  const s = String(t).trim(), m = /^(very fast|slow to moderate|moderate to fast|slow|moderate|fast)\b/i.exec(s); if (!m) return [null, s];
  const head = m[1].toLowerCase(), rate = head === 'very fast' ? 'Fast' : GROWTHS.find(x => x.toLowerCase() === head);
  let note = (head === 'very fast' ? s : s.slice(m[1].length)).replace(/^[\s;:,]+/, '').replace(/^\((.*)\)$/, '$1').trim(); return [rate, note ? note[0].toUpperCase() + note.slice(1) : null];
}
/* Light it wants (his word, November 26: "Lets go with the from/up-to pair"): a five-step scale, and a plant holds the dimmest and the brightest it wants,
   as its temperature, humidity and daily light already do. The record's 36 free wordings are read here: [from, up to, any remark]. A remark goes to the front of
   the Sunlight group's own Notes, unless those notes already say it. */
const LIGHTS = ['Low light', 'Medium indirect', 'Bright indirect', 'Part sun', 'Full sun'];
const LIGHTMAP = { 'full sun': [4, 4], 'bright indirect light': [2, 2], 'bright indirect': [2, 2], 'bright, indirect light': [2, 2], 'bright light, morning sun': [3, 3], 'full sun to bright shade': [2, 4], 'full sun to part shade': [3, 4], 'full sun to very bright light': [4, 4, 'Or very bright light'],
  'low to bright indirect': [0, 2], 'low to medium indirect': [0, 1], 'low to medium indirect light': [0, 1], 'part sun': [3, 3], 'bright filtered light': [2, 2], 'bright filtered shade': [2, 2], 'bright, filtered light': [2, 2], 'bright indirect / morning sun': [2, 3], 'bright indirect light, morning sun': [2, 3],
  'bright indirect light / open shade': [2, 2, 'Or open shade'], 'bright indirect light; tolerates shade. no direct afternoon sun.': [1, 2, 'No direct afternoon sun'], 'bright light / full sun': [4, 4, 'Or bright light'], 'bright light / morning sun': [3, 3], 'bright light with gentle sun': [3, 3], 'bright light, afternoon shade': [3, 3],
  'bright light, some direct morning sun': [3, 3], 'bright light, some direct sun': [3, 3], 'bright light, some direct sun outdoors': [3, 3, 'Outdoors'], 'full sun once acclimated': [4, 4, 'Once acclimated'], 'full sun to light afternoon shade': [3, 4], 'full sun to part sun': [3, 4], 'medium to bright indirect light': [1, 2], 'morning sun, afternoon shade': [3, 3] };
function stdLight(t) {
  if (!t) return [null, null, null]; let s = String(t).trim(), rem = null; const par = /^(.*?)\s*\((.*)\)\s*$/.exec(s); if (par) { s = par[1]; rem = par[2]; }
  let m = LIGHTMAP[s.toLowerCase()];
  if (!m) { const l = s.toLowerCase(), hit = []; if (/full sun/.test(l)) hit.push(4); if (/part sun|part shade|morning sun|some direct|gentle sun|afternoon shade/.test(l)) hit.push(3); if (/bright|filtered/.test(l)) hit.push(/indirect|filtered|shade/.test(l) || !hit.length ? 2 : 3); if (/medium/.test(l)) hit.push(1); if (/\blow\b/.test(l)) hit.push(0);      /* a wording the list above does not have: read the levels it names */
    m = hit.length ? [Math.min(...hit), Math.max(...hit)] : [null, null, s]; }
  m = m.slice(); if (rem && /^tolerates medium$/i.test(rem)) { m[0] = Math.min(m[0], 1); rem = null; }      /* "(tolerates medium)" is said by the range itself */
  rem = [m[2], rem].filter(Boolean).join('. ') || null;
  return [m[0] == null ? null : LIGHTS[m[0]], m[1] == null ? null : LIGHTS[m[1]], rem ? rem[0].toUpperCase() + rem.slice(1) : null];
}
/* One way to write a range, everywhere (his rule, November 26: "symbols rather than words", "the unit of measurement in the column title"; made a rule for the whole app the same day).
   "3 → 6" from 3 up to 6; "≥4" 4 or more; "≤6" up to 6; "4" exactly that. The unit is in the title or label, never beside the number.
   Wherever a range is shown, the same thing in words goes along as its hover text and for a screen reader, since symbols read aloud badly. */
const rn = v => typeof v === 'number' && Math.abs(v) >= 1000 ? v.toLocaleString('en-US') : String(v);
const rangeMark = (a, b) => a == null && b == null ? '' : b == null ? `≥${rn(a)}` : a == null ? `≤${rn(b)}` : a === b ? rn(a) : `${rn(a)} → ${rn(b)}`;
const rangeWords = (a, b) => a == null && b == null ? '' : b == null ? `${rn(a)} or more` : a == null ? `up to ${rn(b)}` : a === b ? rn(a) : `${rn(a)} to ${rn(b)}`;
const rangeHtml = (a, b, unit) => { const m = rangeMark(a, b), w = rangeWords(a, b) + (unit ? ' ' + unit : ''); return m ? `<span class="rng" title="${h(w)}" aria-label="${h(w)}">${h(m)}</span>` : ''; };      /* a range never breaks across two lines */
const rangeOne = (a, b) => rangeMark(a, b).replace(/ /g, '\u00a0');      /* for measuring a column: one unbreakable word */
const rangeKey = (a, b) => (a ?? b ?? -1) * 1e5 + (b ?? 99999);      /* sorts lowest first; an open end above a closed one */
const lightPhrase = p => { const a = p.light_from, b = p.light_to; return !a && !b ? '' : !a || !b || a === b ? (b || a) : `${a === 'Low light' ? 'Low' : / indirect$/.test(a) && / indirect$/.test(b) ? a.replace(/ indirect$/, '') : a} to ${b}`; };      /* in words: "Low to Bright indirect", "Part sun to Full sun", "Full sun" */
const lightMark = p => { const a = p.light_from, b = p.light_to; return !a && !b ? '' : !a || !b || a === b ? (b || a) : `${a} → ${b}`; };      /* as shown: the two steps by their full names, joined by the arrow */
const lightHtml = p => { const m = lightMark(p); return !m ? '' : m.includes('→') ? `<span title="${h(p.light_summary)}" aria-label="${h(p.light_summary)}">${h(m)}</span>` : h(m); };
/* Hours of light (his word, November 26: symbols, not words, and the unit in the title: "3 → 6", "≥4" under "Hours of light").
   Two numbers, from and up to; an empty "up to" means "or more". The record's free wording ("4-6 h bright indirect, or a grow light 12 h") is read here:
   the leading number or range, then what follows it, less the words that only repeat the light level (the light pair holds those). */
function stdHours(t) {
  if (!t) return [null, null, null]; const s = String(t).trim(), m = /^(?:at least\s+)?(\d+(?:\.\d+)?)\s*(?:(?:-|–|to)\s*(\d+(?:\.\d+)?))?\s*(\+)?\s*(?:hours?|h)?\b/i.exec(s);
  const level = x => /^(of\s+)?((very\s+)?bright|indirect|filtered|direct|morning|light|sun|\s|,)+$/i.test(x);
  const rest = (m ? s.slice(m[0].length) : s.replace(/^several hours/i, '')).split(/[,;(]|\s+(?=for |with |or )/).map(x => x.replace(/\)$/, '').trim()).filter(x => x && !level(x));
  let rem = (m ? [] : /^several hours/i.test(s) ? ['Several hours a day'] : []).concat(rest).join(', ') || null; if (rem) rem = rem[0].toUpperCase() + rem.slice(1);
  if (!m) return [null, null, rem]; const a = +m[1], b = m[2] != null ? +m[2] : null, atLeast = /^at least/i.test(s) || (m[3] && b == null), to = atLeast ? null : b ?? a;
  /* a remark has to stand as a sentence of its own once the number has left it */
  if (rem) rem = rem.replace(/^Or a grow light (.+)$/, 'Under a grow light, $1').replace(/^From the tag$/, 'Hours of light from the tag').replace(/^(For|With) /, (x, w) => `${hoursWords({ light_h_from: a, light_h_to: to })} hours${w === 'With' ? ',' : ''} ${w.toLowerCase()} `);
  return [a, to, rem];
}
const hoursWords = p => rangeWords(p.light_h_from, p.light_h_to), hoursMark = p => rangeMark(p.light_h_from, p.light_h_to), hoursHtml = p => rangeHtml(p.light_h_from, p.light_h_to, 'hours');
/* Sizes (his go, November 26: "all 5 of your suggestions look good"). Height and width, in a pot and in the ground, are each two numbers in inches, from and up to,
   with one free note for a pot and one for the ground. The record's free wording ("3 to 6 ft on a pole", "8 in to 2 ft", "Climbs 40 ft or more into trees") is read here:
   the first number or range, turned to inches, and what is left as the remark. The wordings a rule cannot read well are in SIZEMAP. */
const SIZEMAP = {
  '6 to 12 in of leaves; a flower spike to 2 ft': [6, 12, 'Height of the leaves; a flower spike to 2 ft'], '2 to 3 ft now; 6 ft and more on a pole': [24, 36, 'Now; 6 ft and more on a pole'],
  'Needs a trellis; 6 to 10 ft in a big container': [72, 120, 'Needs a trellis; that tall in a big container'], 'Needs a 6 ft or taller support': [72, null, 'Needs a support 6 ft or taller'],
  'Climbs its support: 2 to 3 ft on this pole, 10 ft and more given room': [24, 36, 'Climbs its support: that tall on this pole, 10 ft and more given room'],
  'Not grown in the ground here; 2 to 4 ft where it is': [24, 48, 'Not grown in the ground here; that tall where it is'], 'Climbs 10 to 20 ft or more on trees': [120, 240, 'Climbs on trees, and can go higher'],
  'Up to about 100 ft in the wild': [null, 1200, 'About that, in the wild'], '2 to 6 ft (Cosmos bipinnatus); 1 to 4 ft (Cosmos sulphureus)': [12, 72, 'Cosmos bipinnatus 2 to 6 ft; Cosmos sulphureus 1 to 4 ft'],
  'Leaves 6 to 12 in; flower spikes 1 to 3 ft': [6, 12, 'Height of the leaves; flower spikes 1 to 3 ft'], 'The pair is usually 3 to 8 in': [3, 8, 'The usual height of the pair'],
  'The species reaches 13 to 16 ft; this slow cultivar much less': [156, 192, 'For the species; this slow cultivar much less'] };
function stdSize(t) {
  if (!t) return [null, null, null]; const s = String(t).trim(); if (SIZEMAP[s]) return SIZEMAP[s];
  const m = /(\d+(?:\.\d+)?)(?:\s*(ft|in))?(?:\s+to\s+(\d+(?:\.\d+)?))?\s*(ft|in)\b(\s+(?:or|and) more)?/i.exec(s); if (!m) return [null, null, s];
  const inch = (v, u) => Math.round(+v * (u.toLowerCase() === 'ft' ? 12 : 1) * 10) / 10, a = inch(m[1], m[2] || m[4]), b = m[3] != null ? inch(m[3], m[4]) : m[5] ? null : a;
  const rem = (s.slice(0, m.index) + ' ' + s.slice(m.index + m[0].length)).replace(/[()]/g, ' ').replace(/\bacross\b/i, '').replace(/\s+/g, ' ').replace(/\s+([,;.])/g, '$1').replace(/^[\s,;:.]+|[\s,;:.]+$/g, '');
  return [a, b, rem ? rem[0].toUpperCase() + rem.slice(1) : null];
}
const sizeNote = (a, b) => { const low = x => /^Cosmos/.test(x) ? x : x[0].toLowerCase() + x.slice(1); return !a && !b ? null : !a || !b || a.toLowerCase() === b.toLowerCase() ? a || b : `Height: ${low(a)}. Width: ${low(b)}.`; };
const SIZES = [['pot', 'size_note', 'in a pot'], ['ground', 'ground_note', 'in the ground']];
/* Zones (his go, November 27: "Go ahead with your proposal"). Coldest and warmest USDA zone are each one of the 26 half zones, 1a to 13b.
   The record mixes whole zones and half zones; a whole zone becomes its colder half as a coldest zone ("10" is 10a) and its warmer half as a warmest zone ("12" is 12b).
   Heat zones (AHS, 1 to 12) are two numbers, lowest first. */
const ZONES = Array.from({ length: 13 }, (x, i) => [`${i + 1}a`, `${i + 1}b`]).flat();
function stdZone(v, warm) { if (v == null || v === '') return null; const m = /^\s*(\d{1,2})\s*([ab])?\s*$/i.exec(String(v)); if (!m || +m[1] < 1 || +m[1] > 13) return null; return m[1] + (m[2] ? m[2].toLowerCase() : warm ? 'b' : 'a'); }
const zoneHtml = p => rangeHtml(p.zone_low, p.zone_high, 'USDA zones'), zoneKey = p => p.zone_low || p.zone_high ? ZONES.indexOf(p.zone_low || p.zone_high) * 100 + (p.zone_high ? ZONES.indexOf(p.zone_high) : 99) : -1;
/* Pot size, fertilizer strength, N-P-K and the feeding months (his go, November 27: "All 4 of your suggestions for the next round of changes look good").
   Pot size: one of three, each with its test in words. Strength: a from / up-to pair on the scale None, Quarter, Half, Full, shown by the range rule ("Quarter → Half").
   N-P-K: three numbers, shown "3-1-2"; the hyphen is the ratio's own notation, not a range. The months are choosers, January to December. */
const POTSIZES = ['Small: fits in a bucket', 'Medium: fits in a big tub', 'Large: too big to soak'];      /* the live app's own three (POT_SIZES); the third was first guessed here as "too big for a tub" */
const STRENGTHS = ['None', 'Quarter', 'Half', 'Full'];
function stdStrength(t) { if (!t) return [null, null]; const s = String(t).toLowerCase(); if (/none/.test(s)) return ['None', 'None']; const f = STRENGTHS.filter(x => x !== 'None' && s.includes(x.toLowerCase())); return f.length ? [f[0], f[f.length - 1]] : [null, null]; }
const strengthMark = p => { const a = p.fert_strength_from, b = p.fert_strength_to; return !a && !b ? '' : !a || !b || a === b ? (b || a) : `${a} → ${b}`; };
const strengthWords = p => { const a = p.fert_strength_from, b = p.fert_strength_to, one = b || a; return !one ? '' : !a || !b || a === b ? (one === 'None' ? 'None needed' : `${one} strength`) : `${a} to ${b.toLowerCase()} strength`; };      /* in words: "Half strength", "Quarter to half strength", "None needed" */
const strengthHtml = p => { const m = strengthMark(p); return !m ? '' : m.includes('→') ? `<span class="rng" title="${h(p.fert_strength)}" aria-label="${h(p.fert_strength)}">${h(m)}</span>` : h(m); };
const strengthKey = p => p.fert_strength_to || p.fert_strength_from ? STRENGTHS.indexOf(p.fert_strength_to || p.fert_strength_from) * 10 + STRENGTHS.indexOf(p.fert_strength_from || p.fert_strength_to) : -1;
const NPK = ['npk_n', 'npk_p', 'npk_k'];
/* Potting mix, Fertilizer and Container point at the app's own lists (his word, November 27: "Lets point to each field at the app's own lists.
   Can you add test values into the three lists so you can convert the existing text?"). A plant's potting mix is a recipe in Supplies, its fertilizer one of
   "Your fertilizers", its container a pot in Supplies. The three lists were empty in the test record, so test values are put into them once (each marked `seed`,
   shown as "Test value"), and each plant's free wording is read into a pointer at one of them, with what the list cannot say kept as a note. */
const SEED_RECIPES = [      /* parts by volume, from the record's own wordings; amendments by their ids in the test record */
  [9001, 'Chunky aroid mix', [[11, 4], [1, 3], [6, 2], [2, 1]]], [9002, 'Chunky aroid mix, extra perlite', [[11, 4], [6, 3], [1, 2], [2, 1]]], [9003, 'Gritty succulent mix', [[11, 1], [4, 1]]],
  [9004, 'Very gritty mineral mix', [[4, 2], [11, 1]]], [9005, 'Lean, fast-draining mix', [[11, 2], [14, 1]]], [9006, 'Potting mix with perlite', [[11, 4], [6, 1]]],
  [9007, 'Potting mix with perlite and bark', [[11, 3], [6, 1], [1, 1]]], [9008, 'Rich mix with compost', [[11, 4], [19, 1]]], [9009, 'Rich mix with compost and perlite', [[11, 4], [19, 1], [6, 1]]],
  [9010, 'Moisture-holding mix', [[11, 2], [2, 2], [6, 1]]], [9011, 'Light, airy mix', [[11, 2], [6, 1]]], [9012, 'Orchid bark mix', [[1, 4], [3, 1], [6, 1]]],
  [9013, 'African violet mix', [[10, 1], [6, 1], [7, 1]]], [9014, 'Acidic mix', [[10, 3], [11, 2], [6, 1]]], [9015, 'Clay pebbles (LECA), semi-hydro', [[8, 1]]]].map(([id, name, parts]) => ({ id, name, parts }));
const SEED_FERTS = [[9001, 'Balanced liquid, foliage', 3, 1, 2], [9002, 'Balanced liquid, all-purpose', 20, 20, 20], [9003, 'Balanced liquid, mild', 10, 10, 10], [9004, 'Cactus and succulent fertilizer', 2, 7, 7], [9005, 'Orchid fertilizer', 20, 20, 20],
  [9006, 'Rose fertilizer', 4, 6, 4], [9007, 'Palm fertilizer', 8, 2, 12], [9008, 'Bloom food', 5, 15, 10], [9009, 'African violet feed', 7, 9, 5], [9010, 'Acid-loving plant food', 30, 10, 10], [9011, 'Slow-release balanced', 8, 8, 8]].map(([id, name, n, p, k]) => ({ id, name, n, p, k }));
const cap1 = x => x ? x[0].toUpperCase() + x.slice(1) : x, afterFirst = t => { const i = t.indexOf('. '); return i < 0 ? null : t.slice(i + 2).trim() || null; };
/* a mix wording -> [recipe id, note]. The note is what the recipe does not already say: nothing, the sentences after the first, or the whole wording where its own proportions differ from the recipe's. */
function stdMix(t) {
  if (!t) return [null, null]; const w = String(t).trim(), s = w.toLowerCase(), rest = afterFirst(w);
  if (/leca|semi-hydro/.test(s)) return [9015, w]; if (/african-violet/.test(s)) return [9013, null]; if (/acidic/.test(s)) return [9014, w];
  if (/orchid bark with a little charcoal|orchid-type|^sphagnum moss/.test(s)) return [9012, w];
  if (/aroid mix with extra perlite/.test(s)) return [9002, rest]; if (/aroid/.test(s)) return [9001, /^chunky, fast-draining aroid mix: about 40%/.test(s) ? rest : w];
  if (/mostly mineral|very gritty/.test(s)) return [9004, /two parts/.test(s) ? rest : w];
  if (/gritty succulent|cactus mix with extra|^gritty mix|^fast-draining mix: half/.test(s)) return [9003, /^gritty succulent mix/.test(s) ? rest : w];
  if (/lean, fast|a third grit|gritty, fast-draining|some grit|20% grit/.test(s)) return [9005, w];
  if (/60% potting soil, 20% perlite/.test(s)) return [9007, /^well-draining potting mix: about 60%/.test(s) ? rest : w];
  if (/moisture-holding mix|light, moisture-holding|peat- or coir-based/.test(s)) return [9010, w]; if (/light, airy/.test(s)) return [9011, w];
  if (/compost/.test(s)) return /perlite/.test(s) ? [9009, /^rich potting mix with compost and about 15% perlite/.test(s) ? rest : w] : [9008, /^well-draining potting mix with (a handful of )?compost\.?$/.test(s) ? null : w];
  if (/perlite/.test(s)) return [9006, w]; return [null, w];
}
/* a fertilizer wording -> [fertilizer id, remark]. The strength it names is dropped (the Strength field holds it); a plain name of the kind leaves no remark. */
function stdFert(t, npk) {
  if (!t) return [null, null]; const w = String(t).trim(), s = w.toLowerCase();
  const id = /^almost none/.test(s) ? 9004 : /^(none|little or none)/.test(s) ? null : /orchid/.test(s) ? 9005 : /african-violet/.test(s) ? 9009 : /rose/.test(s) ? 9006 : /palm/.test(s) ? 9007 : /^acid-loving/.test(s) ? 9010 : /cactus|succulent/.test(s) ? 9004
    : /^balanced 3-1-2 liquid/.test(s) ? 9001 : /slow-release/.test(s) ? 9011 : /10-10-10/.test(s) ? 9003 : /^(low-salt )?balanced/.test(s) ? (npk === '3-1-2' || /3-1-2/.test(s) ? 9001 : 9002) : /bloom|^low-nitrogen fertilizer/.test(s) ? 9008 : null;
  let r = w.replace(/,?\s*at (a )?(quarter to half|half|quarter)( of the label)? strength/i, '').replace(/, quarter to half strength/i, '').trim();
  if (/^(balanced( 3-1-2| 10-10-10)? liquid(, such as [\d\- or]+)?|low-nitrogen (cactus or succulent|cactus|succulent) fertilizer(, about 2-7-7)?|orchid fertilizer|low-nitrogen bloom food|slow-release balanced fertilizer)$/i.test(r)) r = null;
  else { const m = /^(?:balanced )?(?:orchid|african-violet) feed\s+(with .+)$/i.exec(r); if (m) r = cap1(m[1]); }
  return [id, r ? r.replace(/\.$/, '') : null];
}
/* the pots, worked out once from each plant's container wording: one pot a plant, except where the wording says a pot is shared. The pot's name is the wording up to its first comma, semicolon or bracket; the rest is the plant's container note. */
let SEEDPOTS = null;
function seedPots() {
  if (SEEDPOTS) return SEEDPOTS; const pots = [], of = {}, note = {}, name1 = t => t.split(/, |; | \(/)[0].trim();
  BASE.forEach((b, i) => { const t = (b.container || '').trim(); if (!t) return; note[b.code] = null;
    if (/^in (the )?ground$/i.test(t)) { note[b.code] = 'In the ground'; return; }
    const same = /^same .* as (P-\d+)\b\s*(?:\((.+)\))?/i.exec(t) || /\(shared with (P-\d+)\)/i.exec(t); let nm = name1(t);
    const rest0 = t.slice(nm.length).trim(), rest = cap1((rest0[0] === '(' ? rest0.slice(1).replace(')', '') : rest0).replace(/^[,;\s]+/, '').trim()) || null;
    if (same && of[same[1]]) { of[b.code] = of[same[1]]; note[b.code] = /^same/i.test(t) ? cap1(same[2] || '') || null : rest; return; }
    const twin = /shared/i.test(t) ? pots.find(x => x.shared && (x.name.startsWith(nm) || nm.startsWith(x.name))) : null; if (twin) { of[b.code] = twin.id; note[b.code] = rest; return; }
    const n = nm.toLowerCase(), size = /^(\d+(?:\.\d+)?) in\b/.exec(n);
    pots.push({ id: 9000 + i + 1, kind: 'pot', name: nm, material: /bucket|\btub\b/.test(n) ? 'Thick plastic' : /nursery pot|plastic|\bcups?\b/.test(n) ? 'Thin plastic' : /ceramic/.test(n) ? 'Glazed ceramic' : /terracotta (pots?|bowl)/.test(n) ? 'Terracotta' : /glass/.test(n) ? 'Something else' : null,
      shape: /planter box/.test(n) ? 'rectangle' : null, w: size ? +size[1] : null, d: null, h: null, holes: /no (visible )?drainage/i.test(t) ? false : /with drainage holes/i.test(t) ? true : null, shared: /shared/i.test(t) });
    of[b.code] = 9000 + i + 1; note[b.code] = rest; });
  pots.forEach(x => delete x.shared); return (SEEDPOTS = { pots, of, note });
}
function seedLists() {      /* once for each browser; "Start over" brings them back */
  if (P.seed3 || !BASE.length) return; P.seed3 = 1;
  const put = (k, L) => { const cur = P[k] || (P[k] = []); for (const x of L) if (!cur.some(y => y.id === x.id)) cur.push(Object.assign({}, x, { seed: true })); };
  put('recipes', SEED_RECIPES); put('ferts', SEED_FERTS); put('pots', seedPots().pots);
  for (const x of P.pots) if ('plant' in x) { if (x.plant) { const a = P.added.find(p => p.code === x.plant); if (a) a.pot_id = x.id; else (P.edits[x.plant] = P.edits[x.plant] || {}).pot_id = x.id; } delete x.plant; }      /* a pot used to name the one plant in it; now each plant names its pot, so a pot can hold several */
}
const mixOf = p => (P.recipes || []).find(r => r.id === p.mix_id) || null, fertOf = p => (P.ferts || []).find(f => f.id === p.fert_id) || null, potOf = p => (P.pots || []).find(x => x.id === p.pot_id && x.kind !== 'tray') || null;
const usedBy = (k, id) => all().filter(p => p[k] === id), testTag = x => x.seed ? ' <span class="tag" title="Put in so the record\'s wording had something to point at. Edit or remove it freely.">Test value</span>' : '';
/* The ASPCA lists, as a SAMPLE worked out from the test record itself: a genus the record calls safe "(ASPCA)" is taken as listed non-toxic, one it calls toxic or mildly toxic as listed toxic, and the rest as not listed. */
let ASPCA = null;
function aspcaList() { if (ASPCA) return ASPCA; const m = {}; for (const b of BASE) { const g = (stdGenus(b.genus)[0] || '').toLowerCase(), v = /^Safe/.test(b.pet_safety || '') ? 'nontoxic' : /toxic to pets$/i.test(b.pet_safety || '') && !/^Not known/.test(b.pet_safety) ? 'toxic' : null; if (g && v) (m[g] = m[g] || {})[v] = (m[g][v] || 0) + 1; }
  return (ASPCA = Object.fromEntries(Object.entries(m).map(([g, c]) => [g, (c.toxic || 0) >= (c.nontoxic || 0) ? 'toxic' : 'nontoxic']))); }
const petsFor = p => { const g = (p.genus || binomial(p.scientific_name).split(' ')[0] || '').toLowerCase(), v = aspcaList()[g]; return v ? { listed: v, genus: g[0].toUpperCase() + g.slice(1) } : null; };
/* what the lists say about a plant where it lives (the app's know_of): only the main home's lists are in the sample */
function knowOf(p) {
  const hm = HOMES.find(x => x.id === (p.home_id || HOMES[0].id)) || HOMES[0], sp = findSpecies(p.scientific_name), main = hm.id === HOMES[0].id, has = L => !!sp && L.includes(sp.s);
  return { home: hm, main, sp, region: 'Texas', tx: !main ? null : has(L_NATIVE) ? 'native' : has(L_INTRO) ? 'introduced' : null, wild: main && (has(L_NATIVE) || has(L_INTRO)), near: main && has(L_NEAR), bloom: main && has(L_BLOOM),
    invasive: main ? txNoxious(sp ? sp.s : p.scientific_name) : null, pets: petsFor(p), alike: lookAlikes(sp) };
}
/* the words and names that are worked out from a plant's other fields; run again after its species has filled any gaps */
function derive(p) {
  p.fert_strength = strengthWords(p); p.npk_ratio = NPK.every(k => p[k] != null) ? NPK.map(k => p[k]).join('-') : '';
  p.soil_medium = (mixOf(p) || {}).name || ''; p.fertilizer = (fertOf(p) || {}).name || ''; p.container = (potOf(p) || {}).name || '';      /* the old fields read the name of what is pointed at */
  p.light_summary = lightPhrase(p); return p;
}
/* a plant with no value of its own for a field takes its species' value, where every other plant of the species that has one agrees (the app's species facts, species_fill) */
function speciesFill(list) {
  const own = {}, snap = {}; for (const p of list) { p.from_species = {}; snap[p.code] = Object.fromEntries(FACTK.map(f => [f, p[f] ?? null])); const k = (p.fact_key = factKey(p)); if (k) (own[k] = own[k] || []).push(p); }
  /* a from / up-to pair, a low / high pair and the three N-P-K numbers are each taken whole or not at all: an empty "up to" beside a "from" means "or more", not a gap */
  const mates = f => NPK.includes(f) ? NPK : [...new Set([f, f.replace(/_from$/, '_to'), f.replace(/_to$/, '_from'), f.replace(/_low$/, '_high'), f.replace(/_high$/, '_low'), f.replace(/_from_month$/, '_to_month'), f.replace(/_to_month$/, '_from_month')])].filter(x => FACTK.includes(x)).sort();
  const sets = Object.values(Object.fromEntries(FACTK.map(f => [mates(f).join(), mates(f)])));
  for (const p of list) { const others = p.fact_key ? own[p.fact_key].filter(q => q !== p) : []; if (!others.length) continue; let any = false;
    for (const G of sets) { if (!G.every(f => blank(snap[p.code][f]))) continue;      /* it has some of this of its own: left alone */
      const say = [...new Set(others.filter(q => G.some(f => !blank(snap[q.code][f]))).map(q => JSON.stringify(G.map(f => snap[q.code][f]))))]; if (say.length !== 1) continue;      /* nobody says, or they disagree */
      JSON.parse(say[0]).forEach((v, i) => { if (!blank(v)) { p[G[i]] = v; p.from_species[G[i]] = 1; any = true; } }); }
    if (any) derive(p); }
  return list;
}
let CACHE = null;
function all() {
  if (CACHE) return CACHE;
  seedLists(); const SP = seedPots();
  CACHE = BASE.concat(P.added).map(b => { const e = P.edits[b.code] || {}, p = Object.assign({}, b, e); p.growth_cycle = stdCycle(Object.assign({}, b, { growth_cycle: p.growth_cycle })); p.plant_type = stdType(p.plant_type); const gr = stdGrowth(p.growth_rate), g0 = stdGrowth(b.growth_rate); p.growth_rate = gr[0]; if (!('growth_note' in p)) p.growth_note = gr[1] ?? g0[1];
    const lt = stdLight(p.light_summary); if (!('light_from' in p)) p.light_from = lt[0]; if (!('light_to' in p)) p.light_to = lt[1]; if (!LIGHTS.includes(p.light_from)) p.light_from = null; if (!LIGHTS.includes(p.light_to)) p.light_to = null;
    const lh = stdHours(p.light_hours); if (!('light_h_from' in p)) p.light_h_from = lh[0]; if (!('light_h_to' in p)) p.light_h_to = lh[1];
    if (!('light_notes' in e)) for (const r of [lh[2], lt[2]]) if (r && !(p.light_notes || '').toLowerCase().includes(r.toLowerCase())) p.light_notes = r + '. ' + (p.light_notes || '');      /* remarks go to the front of the Sunlight notes, unless the notes already say them */
    for (const [k, nk] of SIZES) { const hh = stdSize(b[`height_${k}`]), ww = stdSize(b[`width_${k}`]); for (const [d, r] of [['height', hh], ['width', ww]]) { if (!(`${d}_${k}_from` in p)) p[`${d}_${k}_from`] = r[0]; if (!(`${d}_${k}_to` in p)) p[`${d}_${k}_to`] = r[1]; } if (!(nk in p)) p[nk] = sizeNote(hh[2], ww[2]); }
    p.zone_low = stdZone(p.zone_low, 0); p.zone_high = stdZone(p.zone_high, 1);
    const st = stdStrength(p.fert_strength); if (!('fert_strength_from' in p)) p.fert_strength_from = st[0]; if (!('fert_strength_to' in p)) p.fert_strength_to = st[1];
    const nk = /^\s*(\d+(?:\.\d+)?)\s*-\s*(\d+(?:\.\d+)?)\s*-\s*(\d+(?:\.\d+)?)\s*$/.exec(p.npk_ratio || ''); NPK.forEach((k, i) => { if (!(k in p)) p[k] = nk ? +nk[i + 1] : null; });
    if (p.pot_size && !POTSIZES.includes(p.pot_size)) p.pot_size = POTSIZES.find(x => x.toLowerCase().startsWith(String(p.pot_size).trim().toLowerCase().slice(0, 5))) || null;
    const mx = stdMix(p.soil_medium); if (!('mix_id' in p)) p.mix_id = mx[0]; if (!('mix_note' in p)) p.mix_note = mx[1];
    const ft = stdFert(p.fertilizer, NPK.every(k => p[k] != null) ? NPK.map(k => p[k]).join('-') : ''); if (!('fert_id' in p)) p.fert_id = ft[0]; if (ft[1] && !('nutrients' in e) && !(p.nutrients || '').toLowerCase().includes(ft[1].toLowerCase())) p.nutrients = ft[1] + '. ' + (p.nutrients || '');
    if (!('pot_id' in p)) p.pot_id = SP.of[p.code] ?? null; if (!('container_note' in p)) p.container_note = p.code in SP.note ? SP.note[p.code] : p.container || null;
    /* names and what follows from them: the genus alone (the words beside it go to "Why this name"), then family, order, kingdom and kind from the species list */
    const gn = stdGenus(p.genus); p.genus = gn[0]; if (gn[1] && !('id_basis' in e) && !(p.id_basis || '').toLowerCase().includes(gn[1].toLowerCase())) p.id_basis = gn[1] + '. ' + (p.id_basis || '');
    const tx = taxOf(p.genus, p.family); if (blank(p.family) && tx.family) p.family = tx.family; if (!('taxon_order' in e) && blank(b.taxon_order)) p.taxon_order = tx.order; if (!('kingdom' in e) && blank(b.kingdom)) p.kingdom = tx.kingdom;
    p.bot_kind = tx.kind; p.from_list = {}; if (blank(p.pet_safety)) { const a = petsFor(p); if (a) { p.pet_safety = a.listed === 'toxic' ? 'Toxic to pets' : 'Safe for pets (ASPCA)'; p.from_list.pet_safety = 1; } }
    return derive(p); }).filter(p => p.status !== 'archived');
  speciesFill(CACHE);
  return CACHE;
}
const plant = c => all().find(p => p.code === c);
function snap() { S.undo.push(JSON.stringify(P)); if (S.undo.length > 12) S.undo.shift(); }
function undo() { const s = S.undo.pop(); if (!s) return toast('Nothing to undo.'); const ui = P.ui; P = JSON.parse(s); P.ui = ui; CACHE = null; save(); render(); toast('Undone.'); }
function setF(code, vals, keep) {
  if (!keep) snap();
  const a = P.added.find(p => p.code === code);
  if (a) Object.assign(a, vals); else P.edits[code] = Object.assign(P.edits[code] || {}, vals);
  CACHE = null; save();
}
function logCare(codes, kind, note) { snap(); for (const c of codes) (P.care[c] = P.care[c] || []).push({ at: TODAY, kind, note: note || '' }); save(); }

/* ---------- dates and words ---------- */
const D = s => new Date(s + 'T12:00:00');
const addDays = (s, n) => { const d = D(s); d.setDate(d.getDate() + n); return d.toISOString().slice(0, 10); };
const diff = (a, b) => Math.round((D(a) - D(b)) / 864e5);
const fmtDay = s => D(s).toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' });
const fmtShort = s => D(s).toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
const lines = s => String(s || '').split('\n').map(x => x.trim()).filter(Boolean);
const plural = (n, w) => `${n} ${w}${n === 1 ? '' : 's'}`;

function areaOf(p) { return AREAS[p.area_id]; }
function homeName(p) { const a = areaOf(p); return a ? a.home : (HOMES[0] || {}).name || ''; }
function whereText(p) { const a = areaOf(p); if (!a) return p.site || 'Not set'; const s = a.spots.find(x => x.id === p.spot_id); return a.name + (s ? ' · ' + s.name : ''); }
function waterInfo(p) {
  const w = p.water || {}, every = p.water_every_days || w.every || 7;
  const log = (P.care[p.code] || []).filter(c => c.kind === 'water' || c.kind === 'moist');
  let next = null, last = null;
  if (log.length) { const l = log[log.length - 1]; last = l; next = addDays(l.at, l.kind === 'moist' ? 2 : every); }
  else if (w.state && w.state !== 'unknown' && w.next) next = w.next;
  if (!next) return { k: 'none', t: 'None logged yet', od: -999, every, last };
  const od = diff(TODAY, next);
  if (od > 0) return { k: 'over', t: plural(od, 'day') + ' overdue', od, every, next, last };
  if (od === 0) return { k: 'today', t: 'Due today', od, every, next, last };
  return { k: 'later', t: 'Check ' + fmtDay(next), od, every, next, last };
}
function tonight(p) {
  const low = UI.low, dmg = p.temp_damage_below, leth = p.temp_lethal_below;
  if (p.site === 'Indoors' || dmg == null) return { k: 'fine', t: 'Fine', r: 0 };
  if (low <= dmg) {
    if (P.cover && P.cover[p.code] === TODAY) return { k: 'covered', t: 'Covered', r: 0 };      /* covered for today on Care, Winter */
    const t = p.winter_plan === 'Move indoors' ? 'Move in' : p.winter_plan === 'Protect outside' ? 'Cover' : 'Cover or move';
    return { k: 'risk', t, r: leth != null && low <= leth ? 3 : 2 };
  }
  if (low <= dmg + 3) return { k: 'watch', t: 'Watch', r: 1 };
  return { k: 'fine', t: 'Fine', r: 0 };
}
const hmark = r => r ? `<span class="tag ${r === 'Good' ? 'good' : r === 'Fair' ? 'fair' : 'poor'}">${r === 'Good' ? '✓' : r === 'Fair' ? '~' : '!'} ${h(r)}</span>` : '<span class="muted">Not set</span>';
const openReqs = p => (p.requests || []).filter(r => !P.done.includes(r.id));
const lookDue = p => !P.looked[p.code];
function groupsOf(p) { return gsList().filter(g => g.codes.includes(p.code)).map(g => g.name); }
function groupNames() { return gsList().map(g => g.name); }
const mainPhoto = p => (p.photos && p.photos[0]) || null;
const src = ph => ph.src || `p/${ph.n}.jpg`;
const PICS = [[40, 'Small [40 px]'], [60, 'Medium [60 px]'], [80, 'Large [80 px]']], picSize = () => { const v = +UI.pic || 40; return v >= 70 ? 80 : v >= 50 ? 60 : 40; };
const picSel = () => `<label style="display:flex;align-items:center;gap:6px;font-size:16px">Picture size<select class="inp" data-xc="picsize" style="width:auto">${opts(PICS, picSize())}</select></label>`;
/* one format for every table's title row: its title and count, then the buttons for ticked rows (faded while nothing is ticked) with Clear, then the rest at the right, ending with Pictures and Columns */
const findBox = (attrs, v) => `<label class="find">${svg(IC.search, 20)}<input class="inp" type="search" ${attrs} placeholder="Find in this table" aria-label="Find in this table" value="${h(v || '')}"></label>`;      /* the same box in every table's title row */
const tbtn = (label, attrs, on) => `<button type="button" class="btn" ${attrs}${on ? '' : ' disabled'}>${label}</button>`;
const tacts = (n, html) => `${html}${tbtn('Clear', 'data-x="tclear"', n)}<span class="chosen" aria-live="polite">${n ? `${n} chosen` : ''}</span>`;
const setPic = () => document.documentElement.style.setProperty('--pic', picSize() + 'px'); setPic();
/* a table's picture of a plant: the small one kept with the record is 80 dots square, so above the first size the plant's own photo is used and stays sharp */
const thumb = p => { const m = picSize() > 40 && p.thumb ? mainPhoto(p) : null; return m ? `<img loading="lazy" src="${h(src(m))}" alt="">` : p.thumb ? `<img src="${p.thumb}" alt="">` : '<span class="noimg"></span>'; };
/* each table's own settings: a width typed in by dragging a column's edge, and columns shown or hidden */
const cwOf = id => (UI.cw && UI.cw[id]) || {}, colOn = (id, col) => { const v = UI.colset && UI.colset[id] ? UI.colset[id][col.k] : undefined; return v === undefined ? !col.off : v; };
const rzHandle = (id, k, label) => `<span class="rz" data-rz="${id}" data-k="${k}" title="Drag, or press the Left and Right arrow keys, to make this column narrower or wider. Double-click or press Enter for its automatic width." role="separator" tabindex="0" aria-orientation="vertical" aria-label="Width of ${h(label || 'this column')}: Left and Right arrows change it, Enter sets it back"></span>`;

/* ---------- columns ---------- */
const HO = { Critical: 0, Poor: 1, Fair: 2, Good: 3 };
const COLS = {
  sci: ['Scientific name', p => `<span class="sci">${h(p.scientific_name || '')}</span>`, p => (p.scientific_name || '').toLowerCase()],
  code: ['Code', p => `<span style="white-space:nowrap">${h(p.code)}</span>`, p => +p.code.slice(2)],
  where: ['Where', p => h(whereText(p)), p => whereText(p).toLowerCase()],
  home: ['Home', p => h(homeName(p)), p => homeName(p)],
  winter: ['Winter plan', p => h(p.winter_plan || 'Not set'), p => WINTER.indexOf(p.winter_plan)],
  health: ['Health', p => hmark(p.health_rating), p => HO[p.health_rating] ?? 9],
  water: ['Water', p => { const w = waterInfo(p); return `<span class="${w.k === 'over' ? 'late' : ''}">${h(w.t)}</span>`; }, p => -waterInfo(p).od],
  tonight: ['Tonight', p => { const t = tonight(p); return t.k === 'risk' ? `<span class="risk">${svg(IC.warn, 16)} ${t.t}</span>` : t.t; }, p => -tonight(p).r],
  type: ['Type', p => h(p.plant_type || ''), p => (p.plant_type || '').toLowerCase()], cycle: ['Growth cycle', p => h(p.growth_cycle || ''), p => CYCLES.indexOf(p.growth_cycle)], growth: ['Growth', p => h(p.growth_rate || ''), p => GROWTHS.indexOf(p.growth_rate)],
  family: ['Family', p => h(p.family || ''), p => (p.family || '').toLowerCase()],
  group: ['Group', p => h(groupsOf(p).join(', ')), p => groupsOf(p).join(', ').toLowerCase() || 'zzz'],
  pets: ['Pets', p => h(p.pet_safety || 'Not set'), p => PETS.indexOf(p.pet_safety)],
  sure: ['Name sure (%)', p => p.id_confidence != null ? String(p.id_confidence) : '', p => p.id_confidence ?? -1],      /* the unit in the title, the bare number in the cell */
  zones: ['Cold zones (USDA)', zoneHtml, zoneKey],
  light: ['Light', lightHtml, p => LIGHTS.indexOf(p.light_to) * 10 + LIGHTS.indexOf(p.light_from)], hours: ['Hours of light', hoursHtml, p => rangeKey(p.light_h_from, p.light_h_to)],
  hpot: ['Height in a pot (in)', p => rangeHtml(p.height_pot_from, p.height_pot_to, 'inches'), p => rangeKey(p.height_pot_from, p.height_pot_to)], wpot: ['Width in a pot (in)', p => rangeHtml(p.width_pot_from, p.width_pot_to, 'inches'), p => rangeKey(p.width_pot_from, p.width_pot_to)],
  hground: ['Height in the ground (in)', p => rangeHtml(p.height_ground_from, p.height_ground_to, 'inches'), p => rangeKey(p.height_ground_from, p.height_ground_to)], wground: ['Width in the ground (in)', p => rangeHtml(p.width_ground_from, p.width_ground_to, 'inches'), p => rangeKey(p.width_ground_from, p.width_ground_to)],
  photos: ['Photos', p => (p.photos || []).length, p => (p.photos || []).length],
  changed: ['Last changed', p => p.updated_at ? fmtShort(p.updated_at.slice(0, 10)) : '', p => p.updated_at || '']
};
const COLORDER = ['sci', 'code', 'where', 'home', 'winter', 'health', 'water', 'tonight', 'type', 'cycle', 'growth', 'hpot', 'wpot', 'hground', 'wground', 'zones', 'family', 'group', 'pets', 'sure', 'light', 'hours', 'photos', 'changed'];

/* ---------- column widths: as wide as the heading and every plant's value need, and no wider ---------- */
/* Display's text size, letter shapes and spacing change how wide words are: DFS, DFAM, DLS and DWS are set by applyDisp() (a13.js), which also empties MEAS */
let DFS = 1, DFAM = '"Atkinson Hyperlegible", Verdana, sans-serif', DLS = 0, DWS = 0;
const TICKW = () => Math.round(44 * DFS);        /* the tick column, which the styles hold the name column 44px (times the text size) clear of */
const MEAS = {}, mctx = document.createElement('canvas').getContext('2d'), PADW0 = 24;
function tw(s, bold) { const k = (bold ? 'b' : 'n') + s; if (MEAS[k] == null) { const px = 15 * DFS; mctx.font = `${bold ? '700 ' : ''}${px}px ${DFAM}`; let w = mctx.measureText(s).width; if (DLS || DWS) w += s.length * DLS * px + (s.split(' ').length - 1) * DWS * px; MEAS[k] = w; } return MEAS[k]; }
function twLines(s, bold, n) {            /* the narrowest width at which s fits on n lines, breaking only between words */
  const w = String(s).split(' ').filter(Boolean); if (w.length <= 1 || n <= 1) return tw(String(s), bold);
  let best = Infinity; for (let i = 1; i < w.length; i++) best = Math.min(best, Math.max(tw(w.slice(0, i).join(' '), bold), twLines(w.slice(i).join(' '), bold, n - 1)));
  return n > 2 ? Math.min(best, twLines(s, bold, 2)) : best;
}
const CTXT = {                              /* each column's words, whether they are bold, and what else sits in the cell */
  plant: p => [p.common_name || '', true, picSize() + 10], sci: p => [p.scientific_name || '', false, 0], code: p => [p.code, false, 0], where: p => [whereText(p), false, 0], home: p => [homeName(p), false, 0],
  winter: p => [p.winter_plan || 'Not set', false, 0], health: p => [p.health_rating ? '✓ ' + p.health_rating : 'Not set', true, p.health_rating ? 20 : 0], water: p => { const w = waterInfo(p); return [w.t, w.k === 'over', 0]; },
  tonight: p => { const t = tonight(p); return [t.t, t.k === 'risk', t.k === 'risk' ? 22 : 0]; }, type: p => [p.plant_type || '', false, 0], cycle: p => [p.growth_cycle || '', false, 0], growth: p => [p.growth_rate || '', false, 0], hours: p => [rangeOne(p.light_h_from, p.light_h_to), false, 0], hpot: p => [rangeOne(p.height_pot_from, p.height_pot_to), false, 0], wpot: p => [rangeOne(p.width_pot_from, p.width_pot_to), false, 0], hground: p => [rangeOne(p.height_ground_from, p.height_ground_to), false, 0], wground: p => [rangeOne(p.width_ground_from, p.width_ground_to), false, 0], family: p => [p.family || '', false, 0], group: p => [groupsOf(p).join(', '), false, 0],
  pets: p => [p.pet_safety || 'Not set', false, 0], sure: p => [p.id_confidence != null ? String(p.id_confidence) : '', false, 0], zones: p => [rangeOne(p.zone_low, p.zone_high), false, 0], light: p => [lightMark(p), false, 0], photos: p => [String((p.photos || []).length), false, 0],
  changed: p => [p.updated_at ? fmtShort(p.updated_at.slice(0, 10)) : '', false, 0]
};
const LONGCOL = ['plant', 'where', 'sci', 'group', 'pets', 'light'];
function colWidths(cols, avail) {
  const keys = ['plant'].concat(cols), ps = all(), PADW = PADW0 * DFS, CT = k => p => { const r = CTXT[k](p); return [r[0], r[1], r[2] * DFS]; };
  const m = keys.map(k => { const label = k === 'plant' ? 'Plant' : COLS[k][0]; let one = tw(label, true) + 20 * DFS, two = twLines(label, true, 2) + 20 * DFS, three = two; const ws = [Math.ceil(one) + PADW], ws2 = [Math.ceil(two) + PADW];
    for (const p of ps) { const [t, b, x] = CT(k)(p); if (t) { ws.push(Math.ceil(tw(t, b) + x) + PADW); ws2.push(Math.ceil(twLines(t, b, 2) + x) + PADW); } one = Math.max(one, tw(t, b) + x); two = Math.max(two, twLines(t, b, 2) + x); if (LONGCOL.includes(k)) three = Math.max(three, twLines(t, b, 3) + x); }
    if (!LONGCOL.includes(k)) three = two;
    return { max: Math.ceil(one) + PADW, min: Math.ceil(two) + PADW, min3: Math.ceil(three) + PADW, ws: ws.sort((a, b) => a - b), ws2: ws2.sort((a, b) => a - b) }; });
  PMET = { keys, m }; const cw = cwOf('plants');
  return allot(m, avail, 0, keys.map((k, i) => cw[k] != null ? Math.max(m[i].min, cw[k]) : null));
}
let PMET = null;
function spend(m, w, left, key) {            /* widen columns a step at a time, each time the step that fixes the most cells for each pixel; returns what is left over */
  for (;;) { let best = null;
    m.forEach((c, i) => { const ws = c[key]; let n = 0; for (let j = 0; j < ws.length; j++) { if (ws[j] <= w[i]) continue; n++; if (ws[j + 1] === ws[j]) continue; const cost = ws[j] - w[i]; if (cost > left) break; if (!best || n / cost > best.r) best = { i, to: ws[j], r: n / cost, cost }; } });
    if (!best) return left; left -= best.cost; w[best.i] = best.to; }
}
function allot(m, avail, main, fixed) {      /* shared by every table: m holds each column's one-line, two-line and three-line widths; main is the name column; fixed holds the widths he set by dragging */
  if (fixed && fixed.some(v => v != null)) {   /* a column he sized keeps that size; the others share what is left by the usual rule */
    const free = m.map((c, i) => i).filter(i => fixed[i] == null), used = fixed.reduce((t, v) => t + (v || 0), 0), sub = free.length ? allot(free.map(i => m[i]), Math.max(0, avail - used), Math.max(0, free.indexOf(main))) : [];
    return m.map((c, i) => fixed[i] != null ? fixed[i] : sub[free.indexOf(i)]); }
  const sum = f => m.reduce((t, c) => t + c[f], 0), sMax = sum('max'), sMin = sum('min'), sMin3 = sum('min3');
  let w;
  if (sMax <= avail) { w = m.map(c => c.max); w[main] += avail - sMax; }                    /* room to spare: one line each, and the rest to the name column */
  else if (sMin <= avail) { w = m.map(c => c.min); const left = spend(m, w, avail - sMin, 'ws'); w[main] += left; }       /* tight: nothing over two lines, and the spare width goes where it puts the most cells back on one line for each pixel spent */
  else if (sMin3 <= avail) { w = m.map(c => c.min3); const left = spend(m, w, avail - sMin3, 'ws2'); w[main] += left; }   /* tighter still: the long-text columns may take a third line, and the spare width goes where it brings the most cells back to two */
  else w = m.map(c => c.min);                /* no room even then: keep two lines and let the table scroll sideways inside its box */
  return w;
}
if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => { for (const k in MEAS) delete MEAS[k]; if (typeof CELLW !== 'undefined') CELLW.clear(); if (S.page === 'plants' && !S.sub && $('#grid table')) refreshTable(); else if ($('.tscroll[data-fit]')) render(); });
let rsT = null; window.addEventListener('resize', () => { clearTimeout(rsT); rsT = setTimeout(() => { if (S.page === 'plants' && !S.sub && UI.view === 'table') { refreshTable(); fitFoots(); } else fitTables(); }, 120); });

/* ---------- filtering ---------- */
function tileCount(k) { const a = all(); return k === 'all' ? a.length : k === 'cover' ? a.filter(p => tonight(p).k === 'risk').length : k === 'water' ? a.filter(p => ['over', 'today'].includes(waterInfo(p).k)).length : k === 'needed' ? a.filter(p => openReqs(p).length).length : a.filter(lookDue).length; }
const plantHay = p => [p.common_name, p.scientific_name, p.code, p.aliases, p.location, whereText(p), p.plant_type].filter(Boolean).join(' ').toLowerCase();      /* what a search looks through for a plant */
function rows() {
  const f = S.f, qw = S.q.trim().toLowerCase().split(/\s+/).filter(Boolean);
  const has = (v, s) => String(v || '').toLowerCase().includes(s.trim().toLowerCase());
  let r = all().filter(p => {
    if (S.tile === 'cover' && tonight(p).k !== 'risk') return false;
    if (S.tile === 'water' && !['over', 'today'].includes(waterInfo(p).k)) return false;
    if (S.tile === 'needed' && !openReqs(p).length) return false;
    if (S.tile === 'look' && !lookDue(p)) return false;
    if (qw.length) { const t = plantHay(p); if (!qw.every(w => t.includes(w))) return false; }      /* Find in this table: every word typed */
    if (f.home && homeName(p) !== f.home) return false;
    if (f.plant && !has(p.common_name, f.plant) && !has(p.aliases, f.plant)) return false;
    if (f.sci && !has(p.scientific_name, f.sci)) return false;
    if (f.code && !has(p.code, f.code)) return false;
    if (f.where.length && !f.where.includes(whereText(p).split(' · ')[0] + '|' + homeName(p))) return false;
    if (f.winter.length && !f.winter.includes(p.winter_plan)) return false;
    if (f.health.length && !f.health.includes(p.health_rating)) return false;
    if (f.water.length && !f.water.includes(waterInfo(p).k)) return false;
    if (f.tonight.length && !f.tonight.includes(tonight(p).k === 'risk' ? 'risk' : 'fine')) return false;
    if (f.pets.length && !f.pets.includes(p.pet_safety)) return false;
    if (f.sure) { const c = p.id_confidence ?? 0; if (f.sure === 'low' && c >= 70) return false; if (f.sure === 'mid' && (c < 70 || c >= 90)) return false; if (f.sure === 'high' && c < 90) return false; }
    if (f.type.length && !f.type.includes(p.plant_type || '')) return false;
    if (f.cycle.length && !f.cycle.includes(p.growth_cycle)) return false;
    if (f.group && !groupsOf(p).includes(f.group)) return false;
    return true;
  });
  const key = UI.sort === 'plant' ? (p => (p.common_name || '').toLowerCase()) : COLS[UI.sort][2];
  r.sort((a, b) => { const x = key(a), y = key(b); return (x < y ? -1 : x > y ? 1 : (a.common_name || '').localeCompare(b.common_name || '')) * UI.dir; });
  return r;
}
const activeFilters = () => { const f = S.f; return Object.values(f).filter(v => Array.isArray(v) ? v.length : v).length; };

/* ---------- shell ---------- */
function go(page, o = {}) { if (S.navopen) delete S.navopen[['plant', 'edit', 'add'].includes(page) ? 'plants' : page]; Object.assign(S, { page, sub: null, pop: null, peek: false, resetScroll: true, toTop: true, sp: null, store: null, gsit: null, gd: null }, o); render(); }
function navHtml() {
  const cur = ['plant', 'edit', 'add'].includes(S.page) ? 'plants' : S.page;
  let out = `<nav class="nav" aria-label="Main"><div class="brand"><div style="flex-grow:1"><b>Plant record</b><small>Version ${h(META.version)}</small></div>
<button type="button" class="icon" data-act="side" aria-label="${UI.side ? 'Tuck the sidebar away' : 'Keep the sidebar open'}${KP('side')}" title="${UI.side ? 'Tuck the sidebar away' : 'Keep the sidebar open'}${KP('side')}">${svg(IC.panel)}</button></div>
<label class="gsearch">${svg(IC.search, 20)}<input class="inp" id="gq" type="search" placeholder="Plants, places, pages" title="Search everything in the record${KP('search')}" aria-label="Search everything in the record${KP('search')}" autocomplete="off" role="combobox" aria-expanded="false" aria-controls="gres" value="${h(S.gq || '')}"></label>`;
  const urgent = all().filter(p => tonight(p).k === 'risk').length;      /* the same count as the Plants page's "Cover or move": on a cold night it follows you to every page */
  for (const [k, label, subs] of MAIN) {
    const open = subs.length && (S.navopen[k] !== undefined ? S.navopen[k] : cur === k);
    out += `<div class="mrow"><a class="m" href="#" data-go="${k}"${cur === k && !S.sub && S.page !== 'add' ? ' aria-current="page"' : cur === k ? ' aria-current="true"' : ''}>${svg(IC[k])}<span>${label}</span></a>${k === 'care' && urgent ? `<button type="button" class="nbadge" data-x="wxcold" title="${plural(urgent, 'plant')} to cover or move tonight" aria-label="${plural(urgent, 'plant')} to cover or move tonight: open Cold nights">${svg(IC.warn, 16)}${urgent}</button>` : ''}${subs.length ? `<button type="button" class="mtog" data-act="navtog" data-k="${k}" aria-expanded="${!!open}" aria-label="${open ? 'Hide' : 'Show'} the pages in ${label}" title="${open ? 'Hide' : 'Show'} the pages in ${label}">${svg(IC.down, 20)}</button>` : ''}</div>`;
    if (open) for (const s of subs) out += `<a class="s" href="#" data-go="${k}" data-sub="${h(s)}"${cur === k && S.sub === s ? ' aria-current="page"' : ''}>${h(s)}</a>`;
  }
  return out + `<div class="navfoot"><span>Online · Editing as ${h(me())}</span></div></nav>`;
}
const openBtn = () => UI.side ? '' : `<button type="button" class="icon lt" data-act="side" aria-label="Keep the sidebar open${KP('side')}" title="Open the sidebar${KP('side')}">${svg(IC.panel)}</button><button type="button" class="icon lt" data-act="gsearch" aria-label="Search everything${KP('search')}" title="Search everything${KP('search')}">${svg(IC.search)}</button>`;
function render() {
  const app = $('#app'); app.className = (UI.side ? '' : 'tucked') + (S.peek ? ' peek' : '');
  const body = S.page === 'plants' && !S.sub ? plantsPage() : S.page === 'plants' && SUBPAGES[S.sub] ? SUBPAGES[S.sub]() : S.page === 'discover' ? discPage() : S.page === 'places' ? PLACEPAGES[S.sub || 'Rooms and spots']() : S.page === 'care' ? carePage() : S.page === 'supplies' ? suppliesPage() : S.page === 'display' ? displayPage() : S.page === 'weather' ? WXPAGES[S.sub || 'Weather']() : S.page === 'plant' ? plantPage() : S.page === 'edit' ? editPage() : S.page === 'add' ? addPage() : S.page === 'settings' ? setPage() : soonPage();
  app.innerHTML = navHtml() + '<div class="edge" data-edge></div>' + (S.page === 'plants' && !S.sub && UI.filters ? filtersHtml() : S.page === 'discover' && S.sub === 'Mushrooms' && UI.filters ? mushFilters() : S.page === 'discover' && S.sub === 'Library' && !S.sp && !S.gd && UI.filters ? libFilters() : S.page === 'settings' && S.sub === 'Logs' && S.lgt === 'audit' && UI.filters ? audFilters() : S.page === 'places' && (!S.sub || S.sub === 'Rooms and spots') && UI.tree ? treeHtml() : '') + `<main>${body}</main>`;
  renderTest();
}

/* ---------- Plants: the table ---------- */
/* N8: what someone with an empty record would see first. The test record is full, so it shows only when switched on under Test controls; each step is ticked once the record has what it asks for */
function startHere() {
  const rooms = Object.values(AREAS), spots = rooms.reduce((t, a) => t + a.spots.length, 0), n = all().length;
  const step = (done, title, text, btn) => `<li class="${done ? 'done' : ''}"><span class="sdot" aria-hidden="true">${done ? '✓' : ''}</span><div><strong>${title}</strong><span>${text}</span></div>${btn}</li>`;
  return `<section class="panel starter" aria-label="Start here"><div style="display:flex;align-items:center;gap:12px"><h2 style="flex-grow:1">Start here</h2><button type="button" class="btn" data-x="starthide">Hide this list</button></div><ol>
${step(HOMES.length > 0, 'Add your home', `Its town gives the record its weather and its cold-night warnings.${HOMES.length ? ` You have ${HOMES.length}.` : ''}`, '<button type="button" class="btn" data-go="places" data-sub="Homes">Open Homes</button>')}
${step(rooms.length > 0 && spots > 0, 'Add a room and a spot', `Where plants stand: a room or an outside area, then a shelf, a sill or a bed in it.${rooms.length ? ` You have ${rooms.length} rooms and areas and ${spots} spots.` : ''}`, '<button type="button" class="btn" data-go="places">Open Places</button>')}
${step(n > 0, 'Add your first plant', `A name and a photo are enough; the rest can wait.${n ? ` You have ${n}.` : ''}`, '<button type="button" class="btn" data-go="add">Add a plant</button>')}
${step(false, 'See what needs doing', 'Care lists what is due: watering, feeding, a cold night, a look over.', '<button type="button" class="btn" data-go="care">Open Care</button>')}</ol></section>`;
}
function plantsPage() {
  return `<header class="head">${openBtn()}<div class="t"><h1>Plants</h1><span>Every plant in the record</span></div>
<button type="button" class="btn pri big" data-go="add">${svg(IC.plus, 20)}Add a plant</button></header>
${UI.starter ? startHere() : ''}<div id="tiles" class="tiles" role="group" aria-label="What needs you"></div>
<section class="box tbox" aria-label="Plants"><div id="tools" class="tools"></div><div id="grid"></div><div id="tfoot" class="foot"></div></section>`;
}
function keepFocus(fn) {
  const a = document.activeElement, d = a && a.dataset ? a.dataset : {}, keys = Object.keys(d); let sel = a && a.id ? '#' + CSS.escape(a.id) : null, caret = null;
  if (!sel && keys.length) sel = keys.map(k => `[data-${k.replace(/[A-Z]/g, c => '-' + c.toLowerCase())}="${CSS.escape(d[k])}"]`).join('') + (a.type === 'checkbox' || a.type === 'radio' ? `[value="${CSS.escape(a.value)}"]` : '');
  try { if (a && a.tagName === 'INPUT' && a.selectionStart != null) caret = [a.selectionStart, a.selectionEnd]; } catch (e) { /* not a text box */ }
  fn();
  if (sel && document.activeElement !== a) { const n = $(sel); if (n && !n.disabled) { n.focus({ preventScroll: true }); if (caret) try { n.setSelectionRange(caret[0], caret[1]); } catch (e) { /* not a text box */ } } }
}
function refreshTable() { keepFocus(drawTable); }
/* his choice P1 (November 26): the Plants table's sixteen columns in four categories by subject, each title a tick box for its columns */
const PCOLG = [['About the plant', ['sci', 'code', 'type', 'cycle', 'growth', 'hpot', 'wpot', 'hground', 'wground', 'zones', 'family', 'sure', 'pets']], ['Where it is', ['where', 'home', 'group']], ['Care', ['winter', 'water', 'tonight', 'light', 'hours']], ['Condition and record', ['health', 'photos', 'changed']]];
const plantColsMenu = () => `<strong>Columns to show</strong><label><input type="checkbox" checked disabled>Plant</label>${PCOLG.map(([g, ks]) => popGroup(g, ks.filter(c => UI.cols.includes(c)).length, ks.length, 'data-xc="pcolgroup"') + ks.map(c => `<label class="popi"><input type="checkbox" data-col="${c}"${UI.cols.includes(c) ? ' checked' : ''}>${COLS[c][0]}</label>`).join('')).join('')}${Object.keys(cwOf('plants')).length ? '<button type="button" class="btn" data-x="tauto" data-t="plants">Automatic widths</button>' : ''}`;
/* O5: a title row that will not fit on one line folds its find box and Columns into one "Table options" button, so the row never runs to three lines beside a panel or on a narrow screen */
function foldTools() {
  const lines = tools => new Set([...tools.children].filter(x => x.offsetWidth && !x.classList.contains('gap')).map(x => Math.round(x.offsetTop / 14))).size;
  for (const tend of $$('.tools .tend')) { const tools = tend.parentNode; if (!tend.querySelector('.find') || tend.querySelector('[data-pop^="topt:"]')) continue;
    const st = tools.querySelector('strong'), keep = st ? st.textContent : ''; if (st) st.textContent = keep.replace(/· [\d,]+ of ([\d,]+)\s*$/, '· $1');      /* judged with the title as it reads when nothing is being found ("· 23", not "· 4 of 23"), so the row does not fold and unfold as you type in the find box */
    const id = tend.dataset.dress || 'plants', key = 'topt:' + id, colsKey = id === 'plants' ? 'cols' : 'cols:' + id, before = lines(tools), was = tend.innerHTML;
    let fold = before > 1;
    if (fold) { tend.innerHTML = '<button type="button" class="btn">Table options</button>'; fold = lines(tools) < before; }      /* folding is only worth it when it saves a line */
    if (st) st.textContent = keep;
    if (!fold) { tend.innerHTML = was; if (S.pop === key) { S.pop = colsKey; const b = tend.querySelector('[data-pop]'); if (b) { b.setAttribute('aria-expanded', 'true'); b.insertAdjacentHTML('afterend', `<div class="pop">${id === 'plants' ? plantColsMenu() : colsMenu(id)}</div>`); } } continue; }
    if (S.pop === colsKey) S.pop = key;
    const open = S.pop === key, box = document.createElement('div'); box.innerHTML = was; const find = box.querySelector('.find').outerHTML;
    tend.innerHTML = `<span class="popwrap" data-colsfor="${id}"><button type="button" class="btn" data-pop="${key}" aria-expanded="${open}">Table options</button>${open ? `<div class="pop" style="min-width:${id !== 'plants' && TREG[id].menu.some(col => col.g) ? 340 : 280}px"><strong>Find in this table</strong>${find}${id === 'plants' ? plantColsMenu() : colsMenu(id)}</div>` : ''}</span>`; }
}
let PLPOP = 0;
function drawTools() {
  const t = S.ticked.size, af = activeFilters(), oldPop = $('#tools .pop'), popTop = oldPop ? oldPop.scrollTop : 0;
  $('#tools').innerHTML = `<strong>Plants · ${rows().length}</strong>` + tacts(t, tbtn('Watered', 'data-bulk="water"', t) + tbtn('Move', 'data-bulk="move"', t) + tbtn('Add to group', 'data-bulk="group"', t) + tbtn('Edit a setting', 'data-bulk="set"', t))
    + `<span class="gap"></span>` + tbtn('Show every plant', 'data-act="clearall"', af || S.q || S.tile !== 'all')
    + (UI.filters ? '' : `<button type="button" class="btn" data-act="filters" aria-label="Open the filters${KP('filters')}">${svg(IC.filter, 20)}Filters${af ? ' · ' + af : ''}</button>`)
    + `<span class="seg"><button type="button" class="btn" data-view="table" aria-pressed="${UI.view === 'table'}">Table</button><button type="button" class="btn" data-view="pictures" aria-pressed="${UI.view === 'pictures'}">Pictures</button></span>`
    + `<span class="tend">${findBox('id="q"', S.q)}<span class="popwrap"><button type="button" class="btn" data-pop="cols" aria-expanded="${S.pop === 'cols'}">Columns</button>`
    + (S.pop === 'cols' ? `<div class="pop">${plantColsMenu()}</div>` : '') + '</span></span>';
  PLPOP = popTop; const newPop = $('#tools .pop'); if (newPop) newPop.scrollTop = popTop; fitPops();
}
function drawTable() {
  const g0 = $('#grid'); if (!g0) return;
  const keepTop = S.resetScroll ? 0 : g0.scrollTop, keepLeft = g0.scrollLeft; S.resetScroll = false;
  const r = rows(), n = all().length, cover = tileCount('cover');
  const tile = (k, label) => `<button type="button" class="tile" data-tile="${k}" aria-pressed="${S.tile === k}"><b>${tileCount(k)}</b><strong>${label}</strong></button>`;
  $('#tiles').innerHTML = tile('all', 'All') + (cover
    ? `<button type="button" class="tile alert" data-tile="cover" aria-pressed="${S.tile === 'cover'}">${svg(IC.warn, 28)}<b>${cover}</b><span class="two"><strong>Cover or move</strong><small>${TEMP(UI.low)} tonight</small></span></button>`
    : `<button type="button" class="tile" data-tile="cover" aria-pressed="${S.tile === 'cover'}"><b>0</b><span class="two"><strong>Cover or move</strong><small>${TEMP(UI.low)} tonight</small></span></button>`)
    + tile('water', 'Water') + tile('needed', 'Needed from you') + tile('look', 'Look over');
  for (const c of [...S.ticked]) if (!plant(c)) S.ticked.delete(c);
  drawTools(); reserveTitle($('#tools strong'), `Plants · ${n}`);
  const vis = r.slice(0, S.shown);
  if (!r.length || UI.view === 'pictures') { const bx = $('.tbox'); if (bx) bx.style.maxWidth = ''; }
  if (!r.length) $('#grid').innerHTML = `<p class="empty">No plant matches. <button type="button" class="btn" data-act="clearall">Show every plant</button></p>`;
  else if (UI.view === 'pictures') $('#grid').innerHTML = `<div class="cards">${vis.map(p => { const m = mainPhoto(p), w = waterInfo(p), tn = tonight(p); return `<a class="cardp" href="#" data-open="${p.code}">${m ? `<img loading="lazy" src="${h(src(m))}" alt="">` : '<span class="noimg"></span>'}<div><strong>${h(p.common_name)}</strong><span>${h(p.code)} · ${h(whereText(p))}</span><span>${hmark(p.health_rating)} ${tn.k === 'risk' ? `<span class="risk">${svg(IC.warn, 16)} ${tn.t}</span>` : ''}</span><span class="${w.k === 'over' ? 'late' : ''}">${h(w.t)}</span></div></a>`; }).join('')}</div>`;
  else {
    const box = $('.tbox'); box.style.maxWidth = ''; let room = $('#grid').clientWidth; const cols = COLORDER.filter(c => UI.cols.includes(c)); const fx = () => { const cw = cwOf('plants'); return PMET.keys.map((k, i) => cw[k] != null ? Math.max(PMET.m[i].min, cw[k]) : PMET.m[i].max); };
    { colWidths(cols, room - TICKW()); const nat = TICKW() + fx().reduce((a, b) => a + b, 0) + AIR, edge = box.offsetWidth - room, want = Math.min(room, Math.max(nat, toolsNeed($('#tools')) - edge)); if (want < room) { box.style.maxWidth = (want + edge) + 'px'; room = want; } }      /* the box is as wide as the table or its title row needs, whichever is more */
    const vcodes = vis.map(p => p.code), allOn = vcodes.length && vcodes.every(c => S.ticked.has(c));
    const th = (k, label) => `<th scope="col"${k === 'plant' ? ' class="pc"' : ''} aria-sort="${UI.sort === k ? (UI.dir > 0 ? 'ascending' : 'descending') : 'none'}"><button type="button" data-sort="${k}">${label}<span class="ar">${UI.sort === k ? (UI.dir > 0 ? '▲' : '▼') : ''}</span></button>${rzHandle('plants', k, label)}</th>`;
    const cw = [TICKW()].concat(colWidths(cols, room - TICKW()));
    $('#grid').innerHTML = `<table class="grid fixed" style="width:${cw.reduce((a, b) => a + b, 0)}px;min-width:${cw.reduce((a, b) => a + b, 0)}px"><colgroup>${cw.map(w => `<col style="width:${w}px">`).join('')}</colgroup><thead><tr><th class="ck" scope="col"><input type="checkbox" data-act="tickall" aria-label="Choose every plant in this table"${allOn ? ' checked' : ''}></th>${th('plant', 'Plant')}${cols.map(c => th(c, COLS[c][0])).join('')}</tr></thead><tbody>${vis.map(p => `<tr class="${S.ticked.has(p.code) ? 'on' : ''}"><td class="ck"><input type="checkbox" data-tick="${p.code}" aria-label="Choose ${h(p.common_name)}"${S.ticked.has(p.code) ? ' checked' : ''}></td><td class="pc"><a class="pl" href="#" data-open="${p.code}">${thumb(p)}<strong>${h(p.common_name)}</strong></a></td>${cols.map(c => `<td><div class="c">${COLS[c][1](p)}</div></td>`).join('')}</tr>`).join('')}</tbody></table>`;
  }
  $('#tfoot').innerHTML = r.length ? `<span>Rows 1 to ${vis.length} of ${r.length}</span><span class="gap"></span><button type="button" class="btn" data-act="more"${vis.length < r.length ? '' : ' disabled'}>Show more</button><button type="button" class="btn" data-act="showall"${vis.length < r.length ? '' : ' disabled'}>Show all ${r.length}</button>` : '';
  g0.scrollTop = keepTop; g0.scrollLeft = keepLeft;
  foldTools(); { const np = $('#tools .pop'); if (np) { np.scrollTop = PLPOP; fitPops(); } }      /* once the box has its width: does the title row fit on one line? */
}
function filtersHtml() {
  const f = S.f, a = all();
  const cnt = (fn) => a.filter(fn).length;
  const fold = (key, title, opts) => `<details data-fk="${key}" class="${f[key].length ? 'on' : ''}"${S.fopen.has(key) ? ' open' : ''}><summary>${title}${f[key].length ? ` <em>${f[key].length} chosen</em>` : ''}</summary><div class="opts">${opts.map(([v, label, n]) => `<label><input type="checkbox" data-f="${key}" value="${h(v)}"${f[key].includes(v) ? ' checked' : ''}>${h(label)}<span>${n}</span></label>`).join('')}</div></details>`;
  const text = (key, title, ph) => `<div class="ft${f[key] ? ' on' : ''}"><label for="f-${key}">${title}</label><input class="inp" id="f-${key}" data-ft="${key}" type="text" placeholder="${ph}" value="${h(f[key])}"></div>`;
  const sel = (key, title, opts, any) => `<div class="ft${f[key] ? ' on' : ''}"><label for="f-${key}">${title}</label><select class="inp" id="f-${key}" data-fs="${key}"><option value="">${any}</option>${opts.map(([v, l, say]) => `<option value="${h(v)}"${say ? ` aria-label="${h(say)}"` : ''}${f[key] === v ? ' selected' : ''}>${h(l)}</option>`).join('')}</select></div>`;
  const wheres = [...new Set(a.map(p => whereText(p).split(' · ')[0] + '|' + homeName(p)))].sort();
  return `<aside class="filters" aria-label="Filters"><div class="top"><h2>Filters</h2><button type="button" class="btn" data-act="clearf">Clear</button>
<button type="button" class="icon lt" data-act="filters" aria-label="Tuck the filters away${KP('filters')}" title="Tuck the filters away${KP('filters')}">${svg(IC.panel)}</button></div>
${sel('home', 'Home', HOMES.map(x => [x.name, x.name]), 'All homes')}
${fold('where', 'Where', wheres.map(w => [w, w.split('|')[0] + (HOMES.length > 1 && w.split('|')[1] !== HOMES[0].name ? ' (' + w.split('|')[1] + ')' : ''), cnt(p => whereText(p).split(' · ')[0] + '|' + homeName(p) === w)]))}
${fold('winter', 'Winter plan', WINTER.map(w => [w, w, cnt(p => p.winter_plan === w)]))}
${fold('health', 'Health', HEALTH.slice(0, 3).map(x => [x, x, cnt(p => p.health_rating === x)]))}
${fold('water', 'Water', [['over', 'Overdue'], ['today', 'Due today'], ['later', 'Not due yet'], ['none', 'None logged yet']].map(([k, l]) => [k, l, cnt(p => waterInfo(p).k === k)]))}
${fold('tonight', 'Tonight', [['risk', 'Cover or move', cnt(p => tonight(p).k === 'risk')], ['fine', 'Fine', cnt(p => tonight(p).k !== 'risk')]])}
${fold('pets', 'Pets', PETS.map(x => [x, x, cnt(p => p.pet_safety === x)]))}
${sel('sure', 'Name sure (%)', [['low', '<70', 'under 70 percent'], ['mid', '70 → 89', '70 to 89 percent'], ['high', '≥90', '90 percent or more']], 'Any')}
${fold('type', 'Type', typeList().map(t => [t, t, cnt(p => p.plant_type === t)]).concat([['', 'Not set', cnt(p => !p.plant_type)]]).filter(x => x[2] || f.type.includes(x[0])))}
${fold('cycle', 'Growth cycle', CYCLES.map(c => [c, c, cnt(p => p.growth_cycle === c)]).filter(x => x[2] || f.cycle.includes(x[0])))}
${sel('group', 'Group', groupNames().map(g => [g, g]), 'Any group')}
</aside>`;
}
