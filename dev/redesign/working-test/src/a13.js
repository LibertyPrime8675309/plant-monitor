/* ---------- Display: Text and colours, Reading, Reading aloud, Layout, Units, Keyboard, voice and touch ----------
   His word, November 30: "Go ahead with Display". From the six Display drawings. The colour sets, spacing figures, short-form pass and default choices are the app's own
   (00-core.css, 01-reading.css, words.js, prefs.js). The choices are kept in this browser (UI.disp), as everything in the working test is.
   Four of the app's usual choices are not the working test's, so that nothing changed under him when this was published: Colours "Light" (the app: Match my device),
   Line length "Use the full width" (the app: Shorter lines), Page width "Use the full width" (the app: Normal) and Short forms "Leave them as they are" (the app: explain them). */
const DDEF = { size: '115', contrast: 'normal', theme: 'light', cvd: 'none', font: 'atkinson', plain: '0', space: 'normal', line: 'full', abbr: 'leave', guide: 'off', tint: 'none',
  aloud: 'show', rate: 'normal', voice: '', width: 'full', notes: 'show', plantcol: 'side', cards: 'smart', navside: 'left', navstart: 'open', hover: 'on',
  region: '', temp: 'f', len: 'in', rain: 'in', keys: 'on', vsearch: 'speak', swipe: 'on', idhere: 'ask', idadd: 'ask', idplant: 'ask', sync: false };
const disp = () => { const d = Object.assign({}, DDEF, UI.disp); if (!DSIZES[d.size]) d.size = +d.size > 135 ? '135' : DDEF.size; return d; };      /* a browser that had Larger or Largest chosen gets Large */
const DSIZES = { 100: 0.87, 115: 1, 135: 1.174 };       /* three of the app's five sizes, as a share of its usual one (115%); Larger (160%) and Largest (190%) were taken out at his word, November 30 */
const FAMS_ = { atkinson: '"Atkinson Hyperlegible", Verdana, sans-serif', lexend: '"Lexend", "Atkinson Hyperlegible", Verdana, sans-serif', dyslexic: '"OpenDyslexic", "Atkinson Hyperlegible", Verdana, sans-serif' };
const SPACE = { normal: [0, 0], roomy: [0.02, 0.12], widest: [0.12, 0.16] };
const mq = q => { try { return matchMedia(q).matches; } catch (e) { return false; } };
function applyDisp(quiet) {
  const d = disp(), R = document.documentElement, theme = d.theme === 'auto' ? (mq('(prefers-color-scheme: dark)') ? 'dark' : 'light') : d.theme, dark = theme === 'dark' || theme === 'soft';
  const set = (k, v) => { if (v) R.dataset[k] = v; else delete R.dataset[k]; };
  set('mode', dark ? 'dark' : 'light'); set('tone', theme === 'cream' ? 'cream' : theme === 'soft' ? 'soft' : ''); set('contrast', d.contrast === 'high' || (d.contrast === 'auto' && mq('(prefers-contrast: more)')) ? 'high' : '');
  set('cvd', d.cvd === 'none' ? '' : d.cvd); set('font', d.font === 'atkinson' ? '' : d.font); set('plain', d.plain === '1' ? '1' : ''); set('space', d.space === 'normal' ? '' : d.space); set('line', d.line === 'short' ? 'short' : '');
  set('tint', d.tint === 'none' ? '' : d.tint); set('width', d.width === 'normal' ? 'normal' : ''); set('navside', d.navside === 'right' ? 'right' : ''); set('plantcol', d.plantcol === 'one' ? '1' : ''); set('cards', d.cards);
  R.style.setProperty('--fs', DSIZES[d.size] || 1);
  const meta = document.querySelector('meta[name=color-scheme]'); if (meta) meta.content = dark ? 'dark' : 'light';
  DFS = DSIZES[d.size] || 1; DFAM = FAMS_[d.font] || FAMS_.atkinson; [DLS, DWS] = SPACE[d.space] || SPACE.normal;                    /* what the Plants table measures its words with (a1.js) */
  for (const k in MEAS) delete MEAS[k]; if (typeof CELLW !== 'undefined') CELLW.clear();
  guideSet(d.guide === 'on');
  if (!quiet && document.fonts && d.font !== 'atkinson') document.fonts.load(`15px ${d.font === 'lexend' ? 'Lexend' : 'OpenDyslexic'}`).then(() => { for (const k in MEAS) delete MEAS[k]; CELLW.clear(); render(); }, () => {});
}
function setDisp(vals) { UI.disp = Object.assign({}, UI.disp, vals); saveUi(); applyDisp(); }
const applyDisp0 = applyDisp; applyDisp = function (quiet) { applyDisp0(quiet); if (window.unitsApply) unitsApply(); };
try { matchMedia('(prefers-color-scheme: dark)').addEventListener('change', () => { if (disp().theme === 'auto') { applyDisp(); render(); } }); } catch (e) {}

/* the reading guide: a band across the page that follows the pointer, a finger, or the box the keyboard is on; it never takes a click */
let GUIDE = null;
const guideAt = y => { if (GUIDE) GUIDE.style.top = y + 'px'; };
function guideSet(on) { if (on && !GUIDE) { GUIDE = document.createElement('div'); GUIDE.className = 'rguide'; GUIDE.setAttribute('aria-hidden', 'true'); GUIDE.style.top = '-100px'; document.body.appendChild(GUIDE); } else if (!on && GUIDE) { GUIDE.remove(); GUIDE = null; } }
document.addEventListener('pointermove', e => guideAt(e.clientY), { passive: true });
document.addEventListener('focusin', e => { if (GUIDE && e.target.getBoundingClientRect) { const r = e.target.getBoundingClientRect(); guideAt(r.top + r.height / 2); } });

/* short forms: the first time each appears on a page its plain words follow it in brackets (the app's own pass, words.js) */
const WDS = () => SET().words.filter(w => w[1]), WORD_SKIP = 'button,a,h1,h2,h3,h4,legend,label,select,option,input,textarea,th,dt,code,pre,kbd,.tag,svg,script,style,.abx,[data-noabbr],summary,.nav,#grid,.choices,.tools,.tabs,.seg,.sn';
let WORD_RE = null, WORD_MAP = null;
function abbrPass() {
  const app = $('main'); if (!app || disp().abbr !== 'explain' || (S.page === 'settings' && S.sub === 'Words')) return;
  if (!WORD_RE) { const W = WDS(); WORD_MAP = Object.fromEntries(W.map(w => [w[0], w[1]])); WORD_RE = new RegExp('(^|[^A-Za-z0-9-])(' + W.map(w => w[0].replace(/[-.*+?^${}()|[\]\\]/g, '\\$&')).sort((a, b) => b.length - a.length).join('|') + ')(?![A-Za-z0-9-])'); }
  const seen = new Set(), walker = document.createTreeWalker(app, NodeFilter.SHOW_TEXT, { acceptNode: n => n.parentElement && !n.parentElement.closest(WORD_SKIP) ? NodeFilter.FILTER_ACCEPT : NodeFilter.FILTER_REJECT }), todo = [];
  while (walker.nextNode()) todo.push(walker.currentNode);
  for (let node of todo) for (let guard = 0; guard < 6 && node; guard++) {
    const t = node.nodeValue, m = WORD_RE.exec(t); if (!m) break;
    const word = m[2], at = m.index + m[1].length, end = at + word.length, rest = t.slice(end), before = t.slice(0, at), around = (node.parentElement.textContent || '').toLowerCase();
    /* said already on this page; already explained in brackets; itself in brackets after its long name; or its plain words are there already */
    if (seen.has(WORD_MAP[word]) || /^\s*\(/.test(rest) || /\(\s*$/.test(before) || around.includes(WORD_MAP[word].toLowerCase())) { if (/^\s*\(/.test(rest)) seen.add(WORD_MAP[word]); node = node.splitText(end); continue; }
    seen.add(WORD_MAP[word]); const after = node.splitText(end), x = document.createElement('span'); x.className = 'abx'; x.textContent = ` (${WORD_MAP[word]})`; after.parentNode.insertBefore(x, after); node = after;
  }
}
/* "Notes under buttons and boxes: show them when I ask": each small note folds into a Note button; the words are still in the page for a screen reader that opens it */
function notesPass() { if (disp().notes !== 'ask' || S.page === 'display') return; for (const p of $$('main p.muted')) { if (p.closest('details.fnote') || p.closest('table')) continue; const d = document.createElement('details'); d.className = 'fnote'; d.innerHTML = '<summary>Note</summary>'; p.parentNode.insertBefore(d, p); d.appendChild(p); } }
/* "Photos on cards": a wide photo is shown whole on a tall card unless he chose to fill the card */
document.addEventListener('load', e => { const i = e.target; if (i.tagName === 'IMG' && i.closest && i.closest('.cardp')) i.classList.toggle('wide', i.naturalWidth > i.naturalHeight * 1.15); }, true);
function dispPass() { if (window.unitsRun) unitsRun(); abbrPass(); notesPass(); for (const i of $$('.cardp img')) if (i.complete && i.naturalWidth) i.classList.toggle('wide', i.naturalWidth > i.naturalHeight * 1.15); }

/* reading aloud: the browser's own voices */
const canSpeak = () => 'speechSynthesis' in window && 'SpeechSynthesisUtterance' in window;
const RATES = { slower: 0.8, normal: 1, faster: 1.25, fastest: 1.5 };
const enVoices = () => { try { return canSpeak() ? speechSynthesis.getVoices().filter(v => /^en/i.test(v.lang)) : []; } catch (e) { return []; } };
const pickVoice = () => { const vs = enVoices(), d = disp(); return vs.find(v => v.name === d.voice) || vs.find(v => /natural|online/i.test(v.name)) || vs.find(v => v.default) || vs[0] || null; };
let SPEAKING = false;
function speak(text) {
  if (!canSpeak()) return toast('This browser has no voices to read aloud with.');
  try { speechSynthesis.cancel(); const u = new SpeechSynthesisUtterance(text.slice(0, 4000)), v = pickVoice(); if (v) u.voice = v; u.rate = RATES[disp().rate] || 1; u.onend = u.onerror = () => { SPEAKING = false; }; SPEAKING = true; speechSynthesis.speak(u); toast('Reading aloud. Press R or Esc to stop.'); }
  catch (e) { SPEAKING = false; toast('This page is not allowed to read aloud here.'); }
}
const hush = () => { if (SPEAKING) { try { speechSynthesis.cancel(); } catch (e) {} SPEAKING = false; toast('Stopped reading.'); return true; } return false; };
try { if (canSpeak()) speechSynthesis.addEventListener('voiceschanged', () => { if (S.page === 'display' && S.dt === 'aloud') render(); }); } catch (e) {}

/* ----- the page ----- */
const TESTONLY = t => ` <strong>Working test:</strong> ${t}`;
function displayPage() {
  const d = disp(), t = S.dt || 'text', homeMain = (HOMES.find(x => x.main) || HOMES[0] || {}).name || 'your home';
  const row = (k, label, choices, help, o = {}) => `<tr><td class="sn">${label}</td><td><div class="choices" role="group" aria-label="${h(label)}">${choices.map(([v, l, st]) => `<button type="button" class="btn" data-x="${o.x || 'dset'}" data-k="${k}" data-v="${v}" aria-pressed="${String((o.cur != null ? o.cur : d[k])) === String(v)}"${st ? ` style="${st}"` : ''}>${l}</button>`).join('')}</div>${o.extra || ''}</td><td class="sh">${help}</td></tr>`;
  const table = rows => `<table class="settab"><thead><tr><th>Setting</th><th>Your choice</th><th>What it does</th></tr></thead><tbody>${rows.join('')}</tbody></table>`;
  const foot = t === 'units' ? '<div class="dfoot"><span>Units apply on every device you sign in on, unlike the other parts of Display.</span></div>'
    : `<div class="dfoot"><label style="display:flex;align-items:center;gap:10px;cursor:pointer;color:var(--ink)"><input type="checkbox" data-xc="dsync"${d.sync ? ' checked' : ''}>Use these on every device I sign in on</label><span>Off (the usual): only this device. Working test: kept in this browser either way.</span></div>`;
  let body;
  if (t === 'read') {
    const fl = (f, name, note) => [f, `<span style="font-family:${FAMS_[f].replace(/"/g, '\'')};font-weight:400;display:block">${name}</span>`, 'flex-direction:column;align-items:flex-start;padding-top:6px;padding-bottom:6px'];
    body = `<section class="panel"><p>Easier reading sets the letter shapes to Lexend, one plain font, Roomy spacing, shorter lines and Cream paper, all at once. You can edit any of them after.</p><div><button type="button" class="btn pri" data-x="deasy">Use easier reading</button></div></section>
<section class="box" aria-label="Reading">${table([
      row('font', 'Letter shapes', [fl('atkinson', 'Atkinson Hyperlegible (the usual)'), fl('lexend', 'Lexend'), fl('dyslexic', 'OpenDyslexic')], 'Atkinson makes similar letters, like b and d, look different. Lexend is wide and evenly spaced. OpenDyslexic is heavier at the bottom. Try each one for a page or two.'),
      row('plain', 'Headings and plant names', [['0', 'Usual: headings in a book font, Latin names in italics'], ['1', 'One plain font: no italics and no capitals']], 'Slanted and all-capital words are harder to read with dyslexia. Latin names stay in the same place, just upright.'),
      row('space', 'Spacing', [['normal', 'Normal'], ['roomy', 'Roomy'], ['widest', 'Widest']], 'Roomy adds space between lines, letters and words. Widest adds more again.'),
      row('line', 'Line length', [['full', 'Use the full width'], ['short', 'Shorter lines (about 70 letters)']], 'Shorter lines can be easier to follow from one line to the next.'),
      row('abbr', 'Short forms', [['explain', 'Explain them in brackets the first time on each page'], ['leave', 'Leave them as they are']], 'Such as "PAR (light plants can use)". All of them are explained on Settings › Words.'),
      row('guide', 'Reading guide', [['off', 'Off'], ['on', 'On: a band across the page that follows the line you read']], 'The band follows the mouse pointer, your finger, or the box the keyboard is on. It never gets in the way of a click or tap.'),
      row('tint', 'Page tint', [['none', 'None'], ['blue', 'Soft blue'], ['green', 'Soft green'], ['peach', 'Soft peach']], 'A pale colour behind the page instead of white, for light pages.')])}${foot}</section>`;
  } else if (t === 'aloud') {
    const vs = enVoices();
    body = `<section class="box" aria-label="Reading aloud">${table([
      row('aloud', 'Read aloud buttons', [['show', 'Show them on each section'], ['hide', 'Hide them']], 'Your browser reads the section aloud with its own voices. The R key reads the whole page either way.' + TESTONLY('the choice is kept, but the sections have no Read aloud buttons here; the R key works.')),
      row('rate', 'Reading speed', [['slower', 'Slower'], ['normal', 'Normal'], ['faster', 'Faster'], ['fastest', 'Fastest']], 'How fast the voice reads.'),
      `<tr><td class="sn">Voice</td><td><div class="choices"><select class="inp" data-xc="dvoice" aria-label="Voice" style="width:auto;max-width:420px">${opts(vs.map(v => [v.name, `${v.name} (${v.lang})`]), d.voice, 'Best English voice on this computer')}</select><button type="button" class="btn" data-x="dtry">Try this voice</button></div></td><td class="sh">"Natural" or "Online" voices in Microsoft Edge sound the most human.${canSpeak() ? (vs.length ? '' : ' This browser has not listed its voices yet; the best one is used.') : ' This browser has no voices, so nothing can be read aloud.'}</td></tr>`])}${foot}</section>`;
  } else if (t === 'layout') {
    body = `<section class="box" aria-label="Layout">${table([
      row('pic', 'Picture size in tables', PICS.map(([v, l]) => [v, l]), 'One size for the plant pictures in every table.', { x: 'picset', cur: picSize(), extra: `<div class="picdemo" data-noabbr>${all().slice(0, 3).map(p => `<span class="pl">${thumb(p)}<span>${h(p.common_name)}</span></span>`).join('')}</div>` }),
      row('width', 'Page width', [['normal', 'Normal'], ['full', 'Use the full width of the window']], 'Full width gives charts and tables more room on a wide screen. A table still stops at its own width.'),
      row('notes', 'Notes under buttons and boxes', [['show', 'Always show them'], ['ask', 'Show them when I ask']], '"When I ask" folds each note into a Note button. Screen readers still read every note.'),
      row('plantcol', 'Plant pages', [['side', 'Photos and details side by side'], ['one', 'One column']], 'One column stacks the photos above the details.'),
      row('cards', 'Photos on cards', [['smart', 'Show wide photos whole, fill the card with tall ones'], ['fill', 'Fill the card (wide photos lose their sides)'], ['whole', 'Always show the whole photo']], 'A wide photo cut down to fit a tall card loses its sides. Shown whole, it has a plain band above and below. Cards are the Plants page\'s Pictures view.'),
      row('navside', 'Sidebar side', [['left', 'Left'], ['right', 'Right']], 'Where the app sidebar sits. A filters sidebar sits beside it.'),
      row('navstart', 'Sidebar', [['open', 'Open'], ['tucked', 'Tucked away']], 'How it starts. The button at its top, or its key' + KP('side') + ', tucks it away and brings it back. On narrow windows and phones it starts tucked away.'),
      row('hover', 'Show a tucked sidebar on hover', [['on', 'On'], ['off', 'Off']], 'Point at the edge of the window and the app sidebar slides out for your next click. A filters sidebar opens by its button only.')])}${foot}</section>`;
  } else if (t === 'units') {
    const reg = d.region || 'us', tf = d.temp === 'c', lc = d.len === 'cm', rm = d.rain === 'mm';
    body = `<section class="box" aria-label="Units">${table([
      row('region', 'Where you are', [['us', 'United States (°F, inches)'], ['ca', 'Canada (°C, inches, mm of rain)'], ['world', 'Everywhere else (°C, cm, mm)']], `Sets the three below at once. ${d.region ? '' : `Following the home you are looking at (${h(homeMain)}) until you choose.`}`, { cur: reg }),
      row('temp', 'Temperature', [['f', 'Fahrenheit (°F)'], ['c', 'Celsius (°C)']], 'On every page and in push messages.' + TESTONLY('on every page; it sends no push messages.')),
      row('len', 'Lengths', [['in', 'Inches'], ['cm', 'Centimetres']], 'Pots and distances.'),
      row('rain', 'Rain and water', [['in', 'Inches'], ['mm', 'Millimetres']], 'The record keeps everything in °F and inches underneath; this changes what you see and type.')])}
<div class="dsample" data-noabbr><strong>With these choices:</strong><span>a night of 47°F reads <strong>${tf ? '8°C' : '47°F'}</strong></span><span>a range of 65 → 85 under "Temperature (°F)" reads <strong>${tf ? '18 → 29 under "Temperature (°C)"' : '65 → 85'}</strong></span><span>a 6 in pot reads <strong>${lc ? '15 cm' : '6 in'}</strong></span><span>0.25 in of rain reads <strong>${rm ? '6 mm' : '0.25 in'}</strong></span></div>
<p class="muted" style="padding:0 16px 12px">Every page follows these: titles that carry a unit, the numbers under them, temperatures in sentences and notes, the boxes you type in, the charts and the layouts. A length typed in a note stays as it was typed. <strong>Working test:</strong> a layout\'s grid stays in whole inches underneath, so in centimetres its steps read 1.3, 2.5, 5.1 and so on; areas (sq ft) and light figures are not converted.</p>${foot}</section>`;
  } else if (t === 'input') {
    const idc = [['ask', 'Ask each time'], ['mine', 'One of my plants'], ['new', 'A new find']];
    body = `<section class="box" aria-label="Keyboard, voice and touch">${table([
      row('keys', 'Keyboard shortcuts', [['on', 'On'], ['off', 'Off']], 'Each key below can be given other keys. Off leaves only Esc and the search key.', { extra: '<div style="margin-top:8px"><button type="button" class="btn" data-x="dkeys">List them all</button></div>' }),
      row('vsearch', 'Search by voice', [['speak', 'Show the buttons, and say what was heard aloud'], ['quiet', 'Show the buttons, but do not speak'], ['hide', 'Hide the buttons (the V key is off too)']], 'What you say is turned into words on this computer, and is not saved. With a screen reader, choose "do not speak".' + TESTONLY('kept only; it has no search by voice.')),
      row('swipe', 'Swipe between plants', [['on', 'On'], ['off', 'Off']], 'On a phone or tablet, swipe left on a plant page for the next plant, or right for the previous one.' + TESTONLY('kept only; it is for a desktop.')),
      row('idhere', 'Identify: on Identify', idc, '"One of my plants" puts the names you already have first. "A new find" puts the plants recorded in this home\'s country first. "Ask each time" offers your last answer first.'),
      row('idadd', 'Identify: when adding plants', idc, 'The same choice, for a photo taken while adding a plant.' + TESTONLY('kept only; Add a plant does not check photos here.')),
      row('idplant', 'Identify: on a plant\'s own page', idc, 'The same choice, for a photo taken from a plant\'s page.')])}${foot}</section>`;
  } else {
    const th = d.theme === 'auto' ? (mq('(prefers-color-scheme: dark)') ? 'dark' : 'light') : d.theme;
    body = `<section class="box" aria-label="Text and colours"><div class="dsample" data-noabbr><span class="muted">Sample</span><span class="nm">Philodendron 'Birkin'</span><span class="sci">Philodendron erubescens</span><span>Water weekly, bright light</span><span class="tag good">✓ Health: Good</span><span class="tag fair">~ Health: Fair</span><span class="tag poor">! Health: Poor</span></div>
${table([
      row('size', 'Text and button size', [['100', 'Standard'], ['115', 'Comfortable'], ['135', 'Large']], 'Everything scales together, including buttons, bars and charts.' + TESTONLY('text, buttons, boxes, bars and the sidebar scale; the weather charts and the layout drawings keep their size.')),
      row('contrast', 'Contrast', [['auto', 'Match my device'], ['normal', 'Normal'], ['high', 'High']], 'High contrast uses black and white, stronger lines and heavier outlines. "Match my device" turns it on when your phone or computer is set to more contrast.'),
      row('theme', 'Colours', [['auto', 'Match my device'], ['light', 'Light'], ['cream', 'Cream paper'], ['dark', 'Dark'], ['soft', 'Soft dark']], `Cream paper is a warm, less glaring page. Soft dark is grey with off-white letters, gentler than Dark for light-sensitive eyes.${d.theme === 'auto' ? ` Your device asks for ${th}.` : ''}`),
      row('cvd', 'Colour vision', [['none', 'Usual colours'], ['rg', 'Red-green colour blindness'], ['by', 'Blue-yellow colour blindness']], 'Changes the colours for good, fair and poor, chart lines and calendar marks so they stay apart. Words and symbols always say the same thing as the colour.')])}${foot}</section>`;
  }
  return pageHead('Display', 'Changes apply right away', '<button type="button" class="btn big" data-x="dreset">Reset to defaults</button>')
    + ctab('dtab', t, [['text', 'Text and colours'], ['read', 'Reading'], ['aloud', 'Reading aloud'], ['layout', 'Layout'], ['units', 'Units'], ['input', 'Keyboard, voice and touch']]) + body
    + (t === 'input' ? keysPanel() : '');
}
X.dtab = el => { S.dt = el.dataset.v; render(); };
const REGION = { us: { temp: 'f', len: 'in', rain: 'in' }, ca: { temp: 'c', len: 'in', rain: 'mm' }, world: { temp: 'c', len: 'cm', rain: 'mm' } };
X.dset = el => { const k = el.dataset.k, v = el.dataset.v, vals = { [k]: v };
  if (k === 'region') Object.assign(vals, REGION[v]);
  if (['temp', 'len', 'rain'].includes(k)) { const n = Object.assign({}, disp(), vals), m = Object.keys(REGION).find(r => ['temp', 'len', 'rain'].every(x => REGION[r][x] === n[x])); vals.region = m || 'own'; }
  if (k === 'navstart') { UI.side = v === 'open'; S.peek = false; }
  if (k === 'hover' && v === 'off') S.peek = false;
  if (k === 'idhere' && v !== 'ask') S.idf.mode = v;
  setDisp(vals); render(); };
XC.dsync = el => { setDisp({ sync: el.checked }); toast(el.checked ? 'Chosen. The working test keeps them in this browser only.' : 'Only this device.'); };
XC.dvoice = el => { setDisp({ voice: el.value }); };
X.dtry = () => speak('This is how the plant record sounds. Philodendron Birkin: water weekly, bright light.');
X.deasy = () => { setDisp({ font: 'lexend', plain: '1', space: 'roomy', line: 'short', theme: 'cream' }); render(); toast('Easier reading is on. Edit any part of it below, or on Text and colours.'); };
X.dkeys = () => dialog('Shortcut keys', keysHtml() + `<p class="muted" style="margin:0">${disp().keys === 'on' ? 'They are on.' : 'They are off: only Esc and the search key work.'}</p>`, 'Close', () => {});
X.dreset = () => { const was = UI.disp, wasSide = UI.side, wasKeys = UI.keys || {}; if ((!was || !Object.keys(was).length) && !Object.keys(wasKeys).length) return toast('Display is already at its defaults.'); UI.disp = {}; UI.keys = {}; S.dwasKeys = wasKeys; UI.side = true; saveUi(); applyDisp(); render();
  const t = $('#toast'); t.innerHTML = '<span>Display is back to its defaults.</span><button type="button" data-x="dunreset">Undo</button><button type="button" data-act="hidetoast" aria-label="Close this message">×</button>'; t.classList.add('show'); clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove('show'), 9000);
  S.dwas = { was, wasSide }; };
X.dunreset = () => { if (!S.dwas) return; UI.keys = S.dwasKeys || {}; UI.disp = S.dwas.was; UI.side = S.dwas.wasSide; S.dwas = null; saveUi(); applyDisp(); render(); toast('Your choices are back.'); };

/* keys that Display governs: R reads the page, ? lists the keys; "Keyboard shortcuts: Off" leaves only Esc and Ctrl+K (a1/a3 ask keysOn()) */
const keysOn = () => disp().keys === 'on';
document.addEventListener('keydown', e => {
  if (e.key === 'Escape' && hush()) return;
  if (!keysOn() || $('#dlg').open) return;
  if (keyIs(e, 'read')) { e.preventDefault(); if (!hush()) { const m = $('main'); speak(m ? m.innerText : ''); } }
  else if (keyIs(e, 'keys')) { e.preventDefault(); X.dkeys(); }
});
if (UI.disp && UI.disp.navstart) UI.side = UI.disp.navstart === 'open';       /* "Sidebar: how it starts", once he has chosen */
applyDisp(true);
if (disp().idhere !== 'ask') S.idf.mode = disp().idhere;
