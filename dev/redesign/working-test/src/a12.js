/* ---------- Settings: its own page (Health of the app), People, Notifications, Offline, Backups, Logs, Issue tracker, Words ----------
   His word, November 28: "Once complete, please continue on to the next section :]". From the eight Settings drawings and the table standard.
   The lists (audit log, backups, jobs, kinds of message, short forms) are the app's own, from its test server on a fresh record (export9.py);
   what the working test cannot do (send a message, save a file, restore, reach another computer) is said where the button is. */
const SET = () => META.set;
const me = () => P.me || 'Ethan';
const mb = b => { const m = b / 1048576; return m >= 100 ? num(Math.round(m)) : m.toFixed(1); };
const gb = b => (b / 1073741824).toFixed(1);
const DT = s => new Date(s);
const fmtAt = s => s ? DT(s).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }) + ', ' + DT(s).toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' }) : '';
const hourWord = hh => (hh % 12 || 12) + ':00 ' + (hh < 12 ? 'AM' : 'PM');
const FREQW = { '6h': 'Every 6 hours', '12h': 'Every 12 hours', daily: 'Every day', '3d': 'Every 3 days', weekly: 'Every week' };
Object.assign(S, { bkt: 'list', lgt: 'audit', oft: 'device', ist: 'all', af: { when: [], rec: [], who: [], kind: [], field: [] } });
const SETPAGES = { Settings: settingsPage, People: peoplePage, Notifications: notifPage, Offline: offlinePage, Backups: backupsPage, Logs: logsPage, 'Issue tracker': issuesPage, Words: wordsPage };
const setPage = () => (SETPAGES[S.sub || 'Settings'] || settingsPage)();
const NOSAVE = 'An Artifact cannot save a file to your computer.';

/* ----- Settings: the health of the app ----- */
const backupsAll = () => (P.backups || []).concat(SET().backups.filter(b => !(P.bkGone || []).includes(b.file))).sort((a, b) => b.created_at.localeCompare(a.created_at));
const bkSet = () => Object.assign({}, SET().bk.settings, P.bkSet);
function healthRows() {
  const H = SET().health, B = backupsAll(), s = bkSet(), ph = all().reduce((t, p) => t + (p.photos || []).length, 0);
  return [{ what: 'The app', ok: 1, now: `Version ${H.version}, running. ${num(all().length)} plants, ${num(ph)} photos, ${num(wxHours().length)} hourly weather readings.` },
    { what: 'Backups', ok: s.enabled && B.length ? 1 : 0, now: (B.length ? `Last backup ${fmtAt(B[0].created_at)}.` : 'No backup yet.') + (s.enabled ? ` Automatic: ${FREQW[s.freq].toLowerCase()}${/h$/.test(s.freq) ? '' : ' at about ' + hourWord(s.hour)}.` : ' Automatic backups are off.'), go: ['Backups', 'Open Backups', 'data-go="settings" data-sub="Backups"'] },
    { what: 'Backup drive', ok: 0, now: 'Every backup is on the same drive as the plant record itself. If that drive fails, the record and all of its backups go together.', go: ['Backups', 'Open Second copy', 'data-x="bkcopy"'] },
    { what: 'Weather', ok: 1, now: `${cap(histLine())}. Updated automatically.`, go: ['Weather', 'Open Weather', 'data-go="weather"'] },
    { what: 'Stores', ok: 1, now: 'Not checked yet (only when you ask).', go: ['Shopping', 'Open Shopping', 'data-go="discover" data-sub="Shopping"'] },
    { what: 'Problems', ok: 1, now: 'No problems.', go: ['Logs', 'Open Logs', 'data-x="lgopen" data-v="problems"'] },
    { what: 'Disk', ok: 1, now: `Data folder ${mb(H.data_bytes)} MB (database ${mb(H.db_bytes)} MB). ${gb(H.free_bytes)} GB free of ${gb(H.disk_bytes)} GB.` }];
}
const cap = s => s.replace(/^./, c => c.toUpperCase());
function settingsPage() {
  const rows = healthRows(), need = rows.filter(r => !r.ok).length;
  const cols = [{ k: 'what', l: 'What', h: r => `<strong>${r.what}</strong>`, s: r => rows.indexOf(r) }, { k: 'state', l: 'State', h: r => r.ok ? '<span class="tag good">Fine</span>' : '<span class="tag bad">Needs you</span>', s: r => r.ok },
    { k: 'now', l: 'Now', h: r => h(r.now), s: r => r.now }, { k: 'go', l: '', h: r => r.go ? `<button type="button" class="btn" ${r.go[2]}>${r.go[1]}</button>` : '', s: () => 0 }];
  const else_ = [['Text size, colours, reading helps and picture size', 'Open Display', 'data-go="display"'], ['Homes and the places whose weather is tracked', 'Open Homes', 'data-go="places" data-sub="Homes"'], ['The stores Shopping checks', 'Open Stores', 'data-x="setstores"'], ['The Pl@ntNet and Claude keys, for second opinions', 'Open Discover', 'data-go="discover"']];
  return pageHead('Settings', `Plant record version ${SET().health.version}`, '<button type="button" class="btn big" data-x="updcheck">Check for updates</button><button type="button" class="btn big" data-x="report">Report a problem</button>')
    + `<div class="two"><section class="box" style="flex:1 1 0;min-width:0" aria-label="Health of the app"><div class="tools"><strong>Health of the app · ${rows.length}</strong><span class="gap"></span></div>
${tbl('health', cols, rows, { sort: 'state' })}<div class="foot"><span>${need ? `${plural(need, 'thing')} ${need === 1 ? 'needs' : 'need'} you.` : 'Everything is fine.'} Checked each time this page opens.</span></div></section>
<section class="panel" style="width:460px;flex-shrink:0"><h2>Kept elsewhere</h2><div class="elsew">${else_.map(([t, b, a]) => `<div><span>${t}</span><button type="button" class="btn" ${a}>${b}</button></div>`).join('')}</div></section></div>`;
}
X.setstores = () => { S.sht = 'stores'; go('discover', { sub: 'Shopping' }); };
X.updcheck = () => toast(`The working test cannot look for updates. It shows version ${SET().health.version}.`);
X.bkcopy = () => { S.bkt = 'copy'; go('settings', { sub: 'Backups' }); };
X.lgopen = el => { S.lgt = el.dataset.v; go('settings', { sub: 'Logs' }); };

/* ----- People ----- */
function peoplePage() {
  const ppl = P.people || [], roles = SET().roles, can = { viewer: 'Sees everything, changes nothing', editor: 'Also changes plants, care, photos and answers', owner: 'Also backups, settings and this list' };
  const cols = [{ k: 'name', l: 'Person', h: r => `<strong>${h(r.name)}</strong>${testTag({ seed: 1 })}`, s: r => r.name }, { k: 'login', l: 'Signs in as', h: r => h(r.login), s: r => r.login },
    { k: 'can', l: 'Can', h: r => `<select class="inp" data-xc="pplrole" data-v="${r.id}" aria-label="What ${h(r.name)} can do" style="width:auto;min-height:38px">${opts(roles.slice().reverse().map(x => [x.key, x.label]), r.role)}</select>`, s: r => ['viewer', 'editor', 'owner'].indexOf(r.role) },
    { k: 'first', l: 'First opened', h: r => fmtShort(r.first), s: r => r.first }, { k: 'last', l: 'Last opened', h: r => fmtShort(r.last), s: r => r.last }, { k: 'act', l: '', h: r => `<button type="button" class="btn warn" data-x="ppldel" data-v="${r.id}">Remove</button>`, s: () => 0 }];
  return pageHead('People', 'Your name in the audit log, and who can view, edit or own the app')
    + `<div class="two" style="align-items:flex-start"><div style="flex:1 1 0;min-width:0;display:flex;flex-direction:column;gap:20px"><section class="panel"><h2>Your name</h2><p class="muted">On this computer you have full access. Your name goes into the audit log next to every change; it is typed in, not checked.</p>
<div class="addline" style="border:0;padding:0"><label class="fl" style="flex:0 1 360px">Your name<input class="inp" id="myname" type="text" value="${h(me())}" autocomplete="off"></label><button type="button" class="btn" data-x="mename">Save name</button></div></section>
<section class="box" aria-label="People who can use the app"><div class="tools"><strong>People who can use the app · ${ppl.length}</strong><span class="gap"></span></div>
${tbl('people', cols, ppl, {}, 'Nobody has opened the app through Tailscale yet. To let someone in from outside your home, share the plants device with them in Tailscale. They appear here the first time they open the app, as "Can view only".')}
<div class="foot"><span>Working test: nobody can open it but you, so a sample person can be added to try "Can".</span><span class="gap"></span><button type="button" class="btn" data-x="ppladd">Add a sample person</button></div></section></div>
<section class="panel" style="width:460px;flex-shrink:0"><h2>What each can do</h2><dl class="facts">${roles.slice().reverse().map(x => row(x.label, can[x.key])).join('')}</dl></section></div>`;
}
X.mename = () => { const v = $('#myname').value.trim(); if (!v) return toast('Type a name first.'); snap(); P.me = v; save(); render(); toast(`Your name is now ${v}.`, true); };
X.ppladd = () => { snap(); P.people = P.people || []; const n = P.people.length + 1; P.people.push({ id: Math.max(0, ...P.people.map(x => x.id)) + 1, name: 'Sample person' + (n > 1 ? ' ' + n : ''), login: `sample${n > 1 ? n : ''}@example.com`, role: 'viewer', first: '2026-11-14', last: '2026-11-20' }); save(); render(); toast('A sample person is added, as "Can view only".', true); };
XC.pplrole = el => { snap(); const r = P.people.find(x => x.id === +el.dataset.v); r.role = el.value; save(); keepFocus(render); toast(`${r.name}: ${SET().roles.find(x => x.key === r.role).label}.`, true); };
X.ppldel = el => { snap(); const r = P.people.find(x => x.id === +el.dataset.v); P.people = P.people.filter(x => x !== r); save(); render(); toast(`${r.name} can no longer open the app.`, true); };

/* ----- Notifications ----- */
function notifPage() {
  const dev = P.pushDev || [], off = P.pushOff || {}, kinds = SET().push;
  const dcols = [{ k: 'name', l: 'Device', h: d => `<strong>${h(d.name)}</strong>`, s: d => d.name }, { k: 'on', l: 'Turned on', h: d => fmtShort(d.on), s: d => d.on }, { k: 'last', l: 'Last message', h: () => 'None yet', s: () => 0 },
    { k: 'act', l: '', h: d => `<span class="bar" style="flex-wrap:nowrap;gap:6px"><button type="button" class="btn" data-x="pushtest">Send a test message</button><button type="button" class="btn warn" data-x="pushoff" data-v="${d.id}">Turn off</button></span>`, s: () => 0 }];
  const kcols = [{ k: 'send', l: 'Send', h: k => `<input type="checkbox" data-xc="pushkind" value="${k.key}"${off[k.key] ? '' : ' checked'} aria-label="Send: ${h(k.label)}">`, s: k => off[k.key] ? 1 : 0 }, { k: 'msg', l: 'Message', h: k => `<strong>${h(k.label)}</strong>`, s: k => kinds.indexOf(k) },
    { k: 'when', l: 'When', h: k => h(k.help.replace(/ \([a-z_]+\.py\)/, '')), s: k => k.help }];
  const here = dev.some(d => d.here);
  return pageHead('Notifications', 'Messages on a lock screen or desktop, even when the app is closed')
    + `<div class="two" style="align-items:flex-start"><div style="width:520px;flex-shrink:0;display:flex;flex-direction:column;gap:20px"><section class="panel"><h2>This device</h2><div><button type="button" class="btn${here ? '' : ' pri'}" data-x="pushon"${here ? ' disabled' : ''}>Turn on for this device</button></div>
<p class="muted">${here ? 'Turned on for this device.' : 'Not turned on for this device.'} <strong>Working test: nothing is really sent.</strong> An Artifact cannot send a notification, so turning it on only lists this device below.</p></section>
<section class="box" aria-label="Your devices"><div class="tools"><strong>Your devices · ${dev.length}</strong><span class="gap"></span></div>${tbl('pushdev', dcols, dev, {}, 'None yet. Each device you turn on is listed here, with a button to turn it off.')}</section></div>
<section class="box" style="flex:1 1 0;min-width:0" aria-label="What reaches you"><div class="tools"><strong>What reaches you · ${kinds.filter(k => !off[k.key]).length} of ${kinds.length}</strong><span class="gap"></span></div>
${tbl('pushkinds', kcols, kinds, { sort: 'msg' })}<div class="foot"><span>On every device you turned on. Your own choices, saved for your sign-in. Cold nights and what is due are for the home you start on.</span></div></section></div>`;
}
X.pushon = () => { snap(); P.pushDev = (P.pushDev || []).concat({ id: Date.now(), name: 'This browser (working test)', on: TODAY, here: 1 }); save(); render(); toast('This device is listed. The working test sends nothing.', true); };
X.pushoff = el => { snap(); P.pushDev = (P.pushDev || []).filter(d => d.id !== +el.dataset.v); save(); render(); toast('Turned off for that device.', true); };
X.pushtest = () => toast('An Artifact cannot send a notification. In the app a test message arrives within a few seconds.');
XC.pushkind = el => { snap(); P.pushOff = Object.assign({}, P.pushOff); if (el.checked) delete P.pushOff[el.value]; else P.pushOff[el.value] = 1; save(); keepFocus(render); toast(`${SET().push.find(k => k.key === el.value).label}: ${el.checked ? 'sent' : 'not sent'}.`, true); };

/* ----- Offline ----- */
function offlinePage() {
  const t = S.oft, O = P.off || {};
  const tabs = ctab('oftab', t, [['device', 'This device'], null, ['wait', 'Waiting to be sent · 0'], ['decide', 'Needs your decision · 0']]);
  const head = pageHead('Offline', 'Using the app without a connection', '<button type="button" class="btn big" data-x="offtry">Try to connect now</button>') + tabs;
  if (t === 'wait') return head + `<section class="box" aria-label="Waiting to be sent"><div class="tools"><strong>Waiting to be sent · 0</strong><span class="gap"></span></div>${tbl('offwait', [{ k: 'what', l: 'Change', h: () => '', s: () => 0 }, { k: 'about', l: 'About', h: () => '', s: () => 0 }, { k: 'made', l: 'Made', h: () => '', s: () => 0 }, { k: 'dev', l: 'On', h: () => '', s: () => 0 }], [], {}, 'Nothing is waiting. A change made without a connection waits here until the plant record can be reached, then is sent by itself.')}</section>`;
  if (t === 'decide') return head + `<section class="box" aria-label="Needs your decision"><div class="tools"><strong>Needs your decision · 0</strong><span class="gap"></span></div>${tbl('offdec', [{ k: 'what', l: 'What', h: () => '', s: () => 0 }, { k: 'yours', l: 'This device\'s', h: () => '', s: () => 0 }, { k: 'theirs', l: 'The record\'s', h: () => '', s: () => 0 }, { k: 'when', l: 'When', h: () => '', s: () => 0 }], [], {}, 'No decisions. When the same thing was changed on two devices while one was offline, both versions show here for you to choose between.')}</section>`;
  return head + `<p class="status good">This device is connected to the plant server. Changes you make without a connection are kept on this device and sent as soon as the plant record can be reached again.</p>
<div class="cols"><section class="panel"><h2>Keep a copy on this device</h2><div class="ticks" style="grid-template-columns:1fr"><label><input type="checkbox" data-xc="offset" value="keep"${O.keep ? ' checked' : ''}>Keep every plant, mushroom find, care log and photo (full size) on this device, so it works without a connection</label>
<label><input type="checkbox" data-xc="offset" value="lib"${O.lib ? ' checked' : ''}>Also keep the library's download areas (their plant lists and photos)</label></div>
<p class="muted">${O.keep ? 'Chosen.' : 'Not saved on this device yet.'} The browser may clear a saved copy if the device runs short of space. <strong>Working test: nothing more is saved.</strong> It already keeps everything in this page, and your changes in this browser.</p></section>
<section class="panel"><h2>This device's name</h2><div class="addline" style="border:0;padding:0"><label class="fl" style="flex:1 1 0">Name<input class="inp" id="devname" type="text" value="${h(O.name || '')}" placeholder="Such as: Desk computer" autocomplete="off"></label><button type="button" class="btn" data-x="offname">Save</button></div><p class="muted">Shown in the audit log and on decisions, so you know where a change came from.</p></section>
<section class="panel"><h2>Saved pages</h2><p class="muted">Pages you have opened show straight away from what was saved last time, then are checked again. They are kept 15 minutes.</p><div><button type="button" class="btn" data-x="offclear">Clear the saved pages</button></div></section>
<section class="panel"><h2>Pictures to identify</h2><p class="muted">None. Pictures taken for Identify without a connection wait here and are checked when you are back online.</p></section></div>`;
}
X.oftab = el => { S.oft = el.dataset.v; render(); };
X.offtry = () => toast('Connected. Nothing is waiting to be sent.');
X.offclear = () => toast('The working test keeps no saved pages, so there is nothing to clear.');
X.offname = () => { snap(); P.off = Object.assign({}, P.off, { name: $('#devname').value.trim() }); save(); render(); toast(P.off.name ? `This device is named ${P.off.name}.` : 'This device has no name now.', true); };
XC.offset = el => { snap(); P.off = Object.assign({}, P.off, { [el.value]: el.checked }); save(); keepFocus(render); toast(el.checked ? 'Chosen. The working test saves nothing more.' : 'No longer chosen.', true); };

/* ----- Backups ----- */
const BKKIND = { auto: 'Automatic', manual: 'Yours', update: 'Before an update' };
function backupsPage() {
  const B = backupsAll(), K = SET().bk, s = bkSet(), t = S.bkt, W = Object.assign({}, SET().wx.settings, P.wxSet), C = P.copy || {};
  const tabs = ctab('bktab', t, [['list', `Your backups · ${B.length}`], null, ['auto', 'Automatic'], ['wx', 'Weather history'], ['copy', 'Second copy'], ['hand', 'Restoring by hand']]);
  const head = pageHead('Backups', `A complete copy of the record as a zip${B.length ? ' · latest ' + fmtAt(B[0].created_at) : ''}`, '<button type="button" class="btn pri big" data-x="bknow">Back up now</button>')
    + `<p class="status bad">${svg(IC.warn, 18)} <span>Every backup is on the same drive as the plant record itself. If that drive fails, or the plant-database folder is deleted by mistake, the record and all of its backups go together.</span>${t === 'copy' ? '' : ' <button type="button" class="btn" data-x="bktab" data-v="copy">Open Second copy</button>'}</p>` + tabs;
  const hours = [...Array(24).keys()].map(x => [x, hourWord(x)]), tick = (name, on, label, xc = 'bkset') => `<label><input type="checkbox" data-xc="${xc}" data-k="${name}"${on ? ' checked' : ''}>${label}</label>`;
  if (t === 'auto') return head + `<section class="panel" style="max-width:900px"><h2>Automatic backups</h2><div class="ticks" style="grid-template-columns:1fr">${tick('enabled', s.enabled, 'Make backups automatically')}${tick('photos', s.photos, `Include the photos in automatic backups (about ${mb(K.photo_bytes)} MB in each)`)}</div>
<div class="fields" style="grid-template-columns:repeat(3,minmax(0,1fr))"><label class="fl">How often<select class="inp" data-xc="bkset" data-k="freq">${opts(K.freqs.map(f => [f, FREQW[f]]), s.freq)}</select></label><label class="fl">At about<select class="inp" data-xc="bkset" data-k="hour" data-num="1"${/h$/.test(s.freq) ? ' disabled' : ''}>${opts(hours, s.hour)}</select></label><label class="fl">Keep this many automatic backups<input class="inp" type="number" min="1" max="99" step="1" data-xc="bkset" data-k="keep" data-num="1" value="${s.keep}"></label></div>
<p class="muted">"At about" is for daily, 3-day and weekly backups. Older automatic ones are deleted. Of the backups made before an update, the newest ${K.keep_updates} are kept. Your own backups are never deleted automatically. The database is ${mb(K.db_bytes)} MB, and most of it is weather history; these backups leave the weather out, because it has its own. The app must be running for automatic backups; a missed one runs when it next starts. Each choice is saved as you make it.</p></section>`;
  if (t === 'wx') return head + `<section class="panel" style="max-width:900px"><h2>Weather history</h2><p class="muted">The weather history is most of the database. It changes little from day to day, so it has a backup of its own, in pieces, saved in the weather folder inside the backups folder. The first piece holds everything. Each later piece holds only the days that are new or have changed. All the pieces together are the whole history.</p>
<div class="ticks" style="grid-template-columns:1fr">${tick('enabled', W.enabled, 'Back up the weather history by itself', 'wxset')}</div>
<div class="fields" style="grid-template-columns:repeat(3,minmax(0,1fr))"><label class="fl">How often<select class="inp" data-xc="wxset" data-k="freq">${opts(SET().wx.freqs.map(f => [f, FREQW[f]]), W.freq)}</select></label><label class="fl">At about<select class="inp" data-xc="wxset" data-k="hour" data-num="1">${opts(hours, W.hour)}</select></label></div>
<p class="muted">A run with nothing new makes no file. Past ${SET().wx.combine_at} pieces they are combined into one by themselves. If you turn this off, the other backups carry the whole weather history again, in every one.</p>
<div class="bar"><button type="button" class="btn" data-x="wxnow">Back up the weather now</button><button type="button" class="btn" data-x="wxnow">Combine the pieces into one</button></div><p class="muted">No weather backup yet in the test record. The working test cannot make one.</p></section>`;
  if (t === 'copy') return head + `<div class="cols"><section class="panel"><h2>Another drive</h2><p class="muted">Backups are on this PC's drive. A second copy of each new backup can go to another drive, as soon as the backup is made. The newest ${SET().copy_keep} are kept in the folder.</p>
<p><strong>No folder on another drive is set.</strong> To send them to another drive:</p><ol class="steps"><li>Make a folder on that drive. It can be a drive inside the computer or a USB one.</li><li>Open the file named <code>.env</code> in Notepad. It is next to <code>docker-compose.yml</code>. Make it if it is not there.</li><li>Add the line <code>PLANTDB_COPY_DIR=D:\\PlantBackups</code>, with your own folder in place of <code>D:\\PlantBackups</code>.</li><li>Save the file.</li><li>Run <code>Update Plant Database.cmd</code>, or <code>docker compose up -d</code> (the same in cmd.exe and bash).</li></ol>
<p class="muted">These are the app's own steps; the README has them under "A second copy of each backup". The folder is set in that file, not on this page.</p></section>
<section class="panel"><h2>Another computer</h2><p class="muted">A second copy can also go to another computer over Tailscale, such as a family member's PC. The newest 20 are kept there.</p>
<label class="fl">Receiver address<input class="inp" id="cpurl" type="text" value="${h(C.url || '')}" placeholder="The other computer's Tailscale address and port" autocomplete="off"></label><label class="fl">Token<input class="inp" id="cptok" type="password" value="" placeholder="${C.tok ? 'Saved. Type a new one to change it.' : 'The BACKUP_TOKEN from the receiver\'s .env file'}" autocomplete="off"></label>
<div class="bar"><button type="button" class="btn" data-x="cpsave">Save</button><button type="button" class="btn" data-x="cpnow"${C.url ? '' : ' disabled'}>Copy the newest backup now</button></div><p class="muted">${C.url ? `Other computer: ${h(C.url)}. No copy has gone yet.` : 'Not set up.'} Working test: it cannot reach another computer, so the warning above stays.</p></section></div>`;
  if (t === 'hand') return head + `<section class="panel" style="max-width:900px"><h2>Restoring a backup by hand</h2><ol class="steps"><li>Stop the app (in the plant-database folder): <code>docker compose down</code></li><li>Rename the current <code>data\\plants.db</code> to <code>plants-old.db</code> (keep it until you are sure).</li><li>Open the backup zip and copy <code>plants.db</code> into the <code>data</code> folder. If the backup has a <code>photos</code> folder, copy its files into <code>data\\photos</code>.</li><li>Start the app: <code>docker compose up -d</code></li></ol>
<p class="muted">The two commands are the same in cmd.exe and in bash. A backup that says "without the weather history" has none in it. Restored by hand like this, the app puts the weather back from its own pieces a few minutes after it starts. The Restore button in the list keeps your weather as it is. These are the app's own steps; the README has them as cmd.exe, PowerShell and bash commands.</p></section>`;
  const cols = [{ k: 'made', l: 'Made', h: b => fmtAt(b.created_at), s: b => b.created_at }, { k: 'kind', l: 'Type', h: b => BKKIND[b.kind] + (b.mine ? testTag({ seed: 1 }) : ''), s: b => b.kind }, { k: 'size', l: 'Size (MB)', r: 1, h: b => mb(b.bytes), s: b => b.bytes },
    { k: 'has', l: 'Contents', h: b => `Database${b.photos ? ' and photos' : ''}${b.weather === false ? ', without the weather history' : ''}${b.plants != null ? `, ${b.plants} plants` : ''}`, s: b => b.photos ? 0 : 1 },
    { k: 'note', l: 'Note', h: b => h(b.kind === 'auto' ? '' : b.note || ''), s: b => b.note || '~' }, { k: 'by', l: 'Made by', off: 1, h: b => h(b.by || ''), s: b => b.by || '' }, { k: 'ver', l: 'App version', h: b => h(b.version || ''), s: b => b.version || '' }, { k: 'file', l: 'File', off: 1, h: b => `<code>${h(b.file)}</code>`, s: b => b.file },
    { k: 'act', l: '', h: b => `<span class="bar" style="flex-wrap:nowrap;gap:6px"><button type="button" class="btn" data-x="bkdl">Download</button><button type="button" class="btn" data-x="bkrestore" data-v="${h(b.file)}">Restore</button><button type="button" class="btn warn" data-x="bkdel" data-v="${h(b.file)}">Delete</button></span>`, s: () => 0 }];
  const total = B.reduce((a, b) => a + b.bytes, 0);
  return head + `<section class="box" aria-label="Your backups"><div class="tools"><strong>Your backups · ${B.length}</strong><label class="showsel" style="gap:10px"><input type="checkbox" data-xc="bkph"${P.bkPhotos === false ? '' : ' checked'}>Include the photos in "Back up now" (adds about ${mb(K.photo_bytes)} MB)</label><span class="gap"></span></div>
${tbl('backups', cols, B, { sort: 'made', dir: -1 }, 'No backups yet. Press "Back up now", or turn automatic backups on.')}
<div class="foot"><span>Automatic backups: ${s.enabled ? `${FREQW[s.freq].toLowerCase()}${/h$/.test(s.freq) ? '' : ' at about ' + hourWord(s.hour)}, ${s.photos ? 'with' : 'without'} the photos` : 'off'}. Backups now use ${mb(total)} MB, with ${gb(K.free_bytes)} GB free. Your own backups are never deleted automatically.</span></div></section>`;
}
X.bktab = el => { S.bkt = el.dataset.v; render(); };
XC.bkph = el => { P.bkPhotos = el.checked; save(); };
X.bknow = () => dialog('Back up now', `<label class="fl">Note (optional)<input class="inp" name="note" type="text" placeholder="Such as: before repotting weekend" autocomplete="off"></label><p class="muted" style="margin:0">${P.bkPhotos === false ? 'Without the photos.' : 'With the photos.'} Working test: this adds a row to the list, marked "Test value"; no file is made.</p>`, 'Back up now', fd => {
  snap(); const K = SET().bk, ph = P.bkPhotos !== false, n = (P.backups || []).length, at = `${TODAY}T${String(15 + Math.floor(n / 60)).padStart(2, '0')}:${String(n % 60).padStart(2, '0')}:00Z`;
  P.backups = (P.backups || []).concat({ file: `plantdb-backup-${at.replace(/[-:TZ]/g, '').replace(/^(\d{8})/, '$1-')}-manual${ph ? '-photos' : ''}.zip`, bytes: Math.round(K.db_bytes * 0.14 + (ph ? K.photo_bytes : 0)), kind: 'manual', photos: ph, weather: false, created_at: at, version: SET().health.version, note: fd.get('note').trim(), by: me(), plants: all().length, mine: 1 });
  save(); S.bkt = 'list'; render(); toast('Backup made (a row only, in the working test).', true); });
X.bkdl = () => toast(NOSAVE + ' In the app this downloads the backup zip.');
X.bkrestore = el => { const b = backupsAll().find(x => x.file === el.dataset.v); dialog('Restore this backup?', `<p style="margin:0">The record goes back to how it was on <strong>${fmtAt(b.created_at)}</strong> (${b.plants} plants${b.photos ? ', with its photos' : ', photos left as they are'}). The app makes a backup of today's record first, and keeps your weather history as it is.</p><p class="muted" style="margin:0">Working test: nothing is restored; there is no file behind the row.</p>`, 'Restore', () => { toast('Nothing was restored: the working test has no backup files.'); }); };
X.bkdel = el => { snap(); const f = el.dataset.v; if ((P.backups || []).some(b => b.file === f)) P.backups = P.backups.filter(b => b.file !== f); else P.bkGone = (P.bkGone || []).concat(f); save(); render(); toast('Backup deleted.', true); };
const setInto = key => el => { snap(); const v = el.type === 'checkbox' ? el.checked : el.dataset.num ? Math.max(el.type === 'number' ? 1 : 0, Math.round(+el.value) || 0) : el.value; P[key] = Object.assign({}, P[key], { [el.dataset.k]: v }); save(); keepFocus(render); toast('Saved.', true); };
XC.bkset = setInto('bkSet'); XC.wxset = setInto('wxSet');
X.wxnow = () => toast('The working test cannot make a weather backup.');
X.cpsave = () => { snap(); const tok = $('#cptok').value; P.copy = { url: $('#cpurl').value.trim(), tok: tok ? 1 : (P.copy || {}).tok }; save(); render(); toast(P.copy.url ? 'Saved. The working test cannot reach it.' : 'The other computer is no longer set.', true); };
X.cpnow = () => toast('The working test cannot reach another computer, so no copy was sent.');

/* ----- Logs: Audit log (with its filters sidebar), Jobs, Problems, Recent messages ----- */
const audRec = a => a.plant_code ? 'plant' : ({ setting: 'Setting', backup: 'Backup', request: 'General request', todo: '"Still to photograph" list', photo_add: 'Photos page', photo_remove: 'Photos page', photo_caption: 'Photos page', note: 'Update' }[a.action] || 'Not about one plant');
const audKind = a => (SET().aud.kinds.find(k => k.actions.includes(a.action)) || { key: 'other', label: 'Other' });
const audWhen = a => { const d = Math.floor((D(TODAY) - DT(a.changed_at)) / 864e5); return d <= 7 ? 'week' : d <= 30 ? 'month' : 'older'; };
const whoGroup = w => /^Claude/.test(w) ? 'Claude' : 'People';
const AFK = {
  when: ['When', () => [['week', 'In the last 7 days'], ['month', '8 to 30 days ago'], ['older', 'Earlier']], audWhen],
  rec: ['Record', () => [['plant', 'A plant']].concat([...new Set(SET().audit.map(audRec))].filter(x => x !== 'plant').sort().map(x => [x, x])), audRec],
  kind: ['What', () => SET().aud.kinds.map(k => [k.key, k.label]), a => audKind(a).key],
  field: ['Field', () => [...new Set(SET().audit.map(a => a.label || ''))].filter(Boolean).sort().map(x => [x, x]), a => a.label || ''],
  who: ['Who', () => [...new Set(SET().audit.map(a => a.changed_by))].sort().map(x => [x, x]), a => a.changed_by] };
const audRows = () => SET().audit.filter(a => Object.keys(AFK).every(k => !S.af[k].length || S.af[k].includes(AFK[k][2](a))));
function audFilters() {
  const A = SET().audit, m = S.af, n = (key, v) => A.filter(a => AFK[key][2](a) === v).length;
  const box = (key, v, l, cls) => { const c = n(key, v); return c || m[key].includes(v) ? `<label${cls ? ` class="${cls}"` : ''}><input type="checkbox" data-xc="af" data-key="${key}" value="${h(v)}"${m[key].includes(v) ? ' checked' : ''}><b class="ftxt" title="${h(l)}">${h(l)}</b><span>${c}</span></label>` : ''; };
  const fold = (key, inner) => `<details data-fk="a-${key}" class="${m[key].length ? 'on' : ''}"${S.fopen.has('a-' + key) ? ' open' : ''}><summary>${AFK[key][0]}${m[key].length ? ` <em>${m[key].length} chosen</em>` : ''}</summary><div class="opts">${inner}</div></details>`;
  const whos = AFK.who[1]().map(x => x[0]), grp = g => { const mine = whos.filter(w => whoGroup(w) === g), k = mine.filter(w => m.who.includes(w)).length; return mine.length ? `<label class="fgrp"><input type="checkbox" data-xc="afgroup" data-g="${g}"${k === mine.length ? ' checked' : ''}${k && k < mine.length ? ' data-some="1"' : ''} aria-label="${g}: all ${mine.length}">${g}<span>${k} of ${mine.length}</span></label>` + mine.map(w => box('who', w, w, 'fsub')).join('') : ''; };
  const plain = key => AFK[key][1]().map(([v, l]) => box(key, v, l)).join('');
  return `<aside class="filters" aria-label="Filters"><div class="top"><h2>Filters</h2><button type="button" class="btn" data-x="afclear">Clear</button><button type="button" class="icon lt" data-act="filters" aria-label="Tuck the filters away${KP('filters')}" title="Tuck the filters away${KP('filters')}">${svg(IC.panel)}</button></div>
${['when', 'rec', 'kind', 'field'].map(k => fold(k, plain(k))).join('')}${fold('who', whos.length > 10 && new Set(whos.map(whoGroup)).size > 1 ? grp('People') + grp('Claude') : plain('who'))}</aside>`;
}
function audBox() {
  const A = SET().audit, r = audRows(), af = Object.keys(AFK).filter(k => S.af[k].length).length, clip = (v, n = 90) => { v = String(v); return v.length > n ? `<span title="${h(v)}">${h(v.slice(0, n).trimEnd())}…</span>` : h(v); }, val = v => v == null || v === '' ? '<span class="muted">Not set</span>' : clip(v);
  const cols = [{ k: 'when', l: 'When', h: a => `<span class="rng">${fmtAt(a.changed_at).replace(/, 20\d\d/, '')}</span>`, s: a => a.changed_at + String(1e6 + a.id) },
    { k: 'rec', l: 'Record', h: a => a.plant_code ? (plant(a.plant_code) ? `<a href="#" data-open="${a.plant_code}">${a.plant_code}</a>` : a.plant_code) + ` <span class="muted">${clip(a.plant_name || '', 40)}</span>` : h(audRec(a)), s: a => a.plant_code || '~' + audRec(a) },
    { k: 'who', l: 'Who', h: a => clip(a.changed_by, 60), s: a => a.changed_by }, { k: 'what', l: 'What', h: a => `<strong>${h(cap(a.action_word))}</strong>${a.label && a.label !== a.action_word ? ': ' + h(a.label) : ''}`, s: a => a.action_word + (a.label || '') }, { k: 'note', l: 'Note', h: a => a.note && a.note !== a.action_word ? clip(a.note) : '', s: a => a.note || '~' },
    { k: 'old', l: 'Before', h: a => a.old_value == null && a.new_value == null ? '' : val(a.old_value), s: a => a.old_value || '' }, { k: 'new', l: 'After', h: a => a.old_value == null && a.new_value == null ? '' : val(a.new_value), s: a => a.new_value || '' },
    { k: 'ver', l: 'Version', off: 1, r: 1, h: a => a.version == null ? '' : a.version, s: a => a.version == null ? -1 : a.version }, { k: 'kind', l: 'Kind', off: 1, h: a => h(audKind(a).label), s: a => audKind(a).label }];
  return `<div class="tools"><strong>Audit log · ${num(r.length)}</strong><span class="gap"></span>${tbtn('Show every change', 'data-x="afclear"', af)}<button type="button" class="btn" data-x="auddl">Download</button>${UI.filters ? '' : `<button type="button" class="btn" data-act="filters" aria-label="Open the filters${KP('filters')}">${svg(IC.filter, 20)}Filters${af ? ' · ' + af : ''}</button>`}</div>
${tbl('audit', cols, r, { all: A, sort: 'when', dir: -1 }, 'No changes match these filters.')}
<div class="foot"><span>Working test: the newest ${num(A.length)} of the record's ${num(SET().aud.total)} changes since ${fmtAt(SET().aud.first).replace(/,[^,]*$/, '')}. Times are in your time zone. Long values are cut short here; point at one to read more. Download gives the plants (CSV), the weather and sensor readings (CSV), or all data (JSON).</span></div>`;
}
function logsPage() {
  const t = S.lgt, J = SET().schedule, done = SET().done;
  const tabs = ctab('lgtab', t, [['audit', `Audit log · ${num(SET().audit.length)}`], ['jobs', `Jobs · ${J.length}`], ['problems', 'Problems · 0'], ['msgs', 'Recent messages · 0']]);
  const head = pageHead('Logs', 'What the app and its people have done', `<button type="button" class="btn big" data-x="dbgtoggle" aria-pressed="${!!UI.dbg}">Watch changes live</button>`) + tabs;
  if (t === 'jobs') {
    const last = k => done.find(d => d.kind === k);
    const c1 = [{ k: 'job', l: 'Job', h: j => `<strong>${h(j.word)}</strong>`, s: j => j.word }, { k: 'every', l: 'How often', h: j => cap(j.every), s: j => j.every }, { k: 'last', l: 'Last run', h: j => last(j.kind) ? fmtAt(last(j.kind).finished) : 'Not yet', s: j => last(j.kind) ? last(j.kind).finished : '' },
      { k: 'next', l: 'Next', h: j => j.kind === 'shops' ? '' : cap(j.next || 'when due'), s: j => j.next }, { k: 'act', l: '', h: () => '<button type="button" class="btn" data-x="jobrun">Run now</button>', s: () => 0 }];
    const c2 = [{ k: 'job', l: 'Job', h: d => `<strong>${h(d.word)}</strong>`, s: d => d.word }, { k: 'what', l: 'What', h: d => h(d.label || ''), s: d => d.label || '' }, { k: 'end', l: 'Finished', h: d => fmtAt(d.finished), s: d => d.finished },
      { k: 'sec', l: 'Took (seconds)', r: 1, h: d => d.seconds, s: d => d.seconds }, { k: 'res', l: 'Result', h: d => (d.ok ? '<span class="tag good">Done</span> ' : '<span class="tag bad">Failed</span> ') + h(d.text || ''), s: d => d.ok ? 1 : 0 }];
    return head + `<section class="box" aria-label="Jobs"><div class="tools"><strong>Jobs · ${J.length}</strong><span class="gap"></span></div>${tbl('jobs', c1, J, {})}<div class="foot"><span>What the app does by itself, and when. Working test: nothing runs.</span></div></section>
<section class="box" style="margin-top:20px" aria-label="Finished lately"><div class="tools"><strong>Finished lately · ${done.length}</strong><span class="gap"></span></div>${tbl('jobsdone', c2, done, { sort: 'end', dir: -1 }, 'Nothing has run yet.')}</section>`;
  }
  if (t === 'problems') return head + `<section class="box" aria-label="Problems"><div class="tools"><strong>Problems · 0</strong><span class="gap"></span></div>${tbl('problems', [{ k: 'when', l: 'When', h: () => '', s: () => 0 }, { k: 'where', l: 'Where', h: () => '', s: () => 0 }, { k: 'what', l: 'What went wrong', h: () => '', s: () => 0 }, { k: 'n', l: 'Times', r: 1, h: () => '', s: () => 0 }], [], {}, 'No problems. When a job fails or a page hits an error, it is listed here until it is cleared.')}</section>`;
  if (t === 'msgs') return head + `<section class="box" aria-label="Recent messages"><div class="tools"><strong>Recent messages · 0</strong><span class="gap"></span></div>${tbl('msgs', [{ k: 'when', l: 'When', h: () => '', s: () => 0 }, { k: 'lvl', l: 'Kind', h: () => '', s: () => 0 }, { k: 'msg', l: 'Message', h: () => '', s: () => 0 }], [], {}, 'None. In the app these are the newest lines the server wrote; the working test has no server.')}</section>`;
  return head + `<section class="box" id="abox" aria-label="Audit log">${audBox()}</section>`;
}
X.lgtab = el => { S.lgt = el.dataset.v; render(); };
X.jobrun = () => toast('The working test cannot run a job.');
X.auddl = () => toast(NOSAVE + ' In the app this downloads the plants (CSV), the readings (CSV) or all data (JSON).');
function audRedraw() { keepFocus(() => { const fa = $('.filters'); if (fa) { const st = fa.scrollTop; fa.outerHTML = audFilters(); $('.filters').scrollTop = st; someMarks(); } const b = $('#abox'); if (b) { b.innerHTML = audBox(); dressTables(); fitTables(); } }); }
XC.af = el => { const k = el.dataset.key; S.af[k] = el.checked ? [...S.af[k], el.value] : S.af[k].filter(x => x !== el.value); delete S.pgs.audit; audRedraw(); };
XC.afgroup = el => { const mine = AFK.who[1]().map(x => x[0]).filter(w => whoGroup(w) === el.dataset.g); S.af.who = S.af.who.filter(w => !mine.includes(w)).concat(el.checked ? mine : []); delete S.pgs.audit; audRedraw(); };
X.afclear = () => { S.af = { when: [], rec: [], who: [], kind: [], field: [] }; delete S.find.audit; render(); };

/* ----- Issue tracker, and "Report a problem" from anywhere in Settings ----- */
const ISW = () => { const w = SET().issue_words; return Object.fromEntries(['open', 'looking', 'fixed', 'closed'].filter(k => w[k]).map(k => [k, w[k]])); }, issues = () => P.issues || [];
const pageName = () => { const m = MAIN.find(x => x[0] === S.page); return m ? m[1] + (S.sub ? ' › ' + S.sub : '') : S.page === 'plant' ? 'A plant\'s page' : cap(S.page); };
function issuesPage() {
  const I = issues(), t = S.ist, rows = I.filter(i => t === 'all' || i.state === t), n = k => I.filter(i => i.state === k).length;
  const cols = [{ k: 'text', l: 'Report', h: i => `<span class="tag">${i.kind === 'idea' ? 'Idea' : 'Problem'}</span> ${h(i.text)}`, s: i => i.text.toLowerCase() }, { k: 'page', l: 'Page', h: i => h(i.page), s: i => i.page }, { k: 'ver', l: 'Version', h: i => h(i.version), s: i => i.version },
    { k: 'dev', l: 'Device', h: i => h(i.device), s: i => i.device }, { k: 'who', l: 'Who', h: i => h(i.by), s: i => i.by }, { k: 'when', l: 'When', h: i => fmtShort(i.at), s: i => i.at + String(1e6 + i.id) },
    { k: 'state', l: 'State', h: i => `<select class="inp" data-xc="isstate" data-v="${i.id}" aria-label="State of this report" style="width:auto;min-height:38px">${opts(Object.entries(ISW()), i.state)}</select>`, s: i => Object.keys(ISW()).indexOf(i.state) },
    { k: 'act', l: '', h: i => `<button type="button" class="btn warn" data-x="isdel" data-v="${i.id}">Remove</button>`, s: () => 0 }];
  return pageHead('Issue tracker', 'Problems and ideas sent with Report a problem', '<button type="button" class="btn big" data-x="iscopy">Copy the ones shown for Claude</button><button type="button" class="btn pri big" data-x="report">' + svg(IC.plus, 20) + 'Report a problem</button>')
    + `<section class="box" aria-label="Reports"><div class="tools"><strong>${t === 'all' ? 'Reports' : ISW()[t]} · ${rows.length}</strong><span class="seg" role="group" aria-label="State">${segBtn('istab', 'all', `All · ${I.length}`, t === 'all')}${Object.entries(ISW()).map(([k, l]) => segBtn('istab', k, `${l} · ${n(k)}`, t === k)).join('')}</span><span class="gap"></span></div>
${tbl('issues', cols, rows, { all: I, sort: 'when', dir: -1 }, I.length ? 'No reports in this state.' : 'No reports yet. They arrive here when someone presses Report a problem. Each carries the page, the version, the device and its settings.')}
<div class="foot"><span>Working test: reports are kept in this browser only and reach nobody.</span></div></section>`;
}
X.istab = el => { S.ist = el.dataset.v; delete S.pgs.issues; render(); };
X.report = () => { const from = pageName(); dialog('Report a problem', `<label class="fl">What happened, or what would be better<textarea class="inp" name="text" rows="4" required></textarea></label><label class="fl">Kind<select class="inp" name="kind"><option value="problem">A problem</option><option value="idea">An idea</option></select></label>
<p class="muted" style="margin:0">Sent with it: the page (${h(from)}), version ${SET().health.version}, and this device (${innerWidth} × ${innerHeight}). Working test: it is kept in this browser only.</p>`, 'Send the report', fd => {
  const text = fd.get('text').trim(); if (!text) return false; snap(); P.issues = issues().concat({ id: Math.max(0, ...issues().map(i => i.id)) + 1, text, kind: fd.get('kind'), page: from, version: SET().health.version, device: `Desktop browser, ${innerWidth} × ${innerHeight}`, by: me(), at: TODAY, state: 'open' });
  save(); S.ist = 'all'; go('settings', { sub: 'Issue tracker' }); toast('Report added to the Issue tracker.', true); }); };
XC.isstate = el => { snap(); const i = P.issues.find(x => x.id === +el.dataset.v); i.state = el.value; save(); keepFocus(render); toast(`Marked: ${ISW()[i.state]}.`, true); };
X.isdel = el => { snap(); P.issues = P.issues.filter(i => i.id !== +el.dataset.v); save(); render(); toast('Report removed.', true); };
X.iscopy = () => { const t = S.ist, rows = issues().filter(i => t === 'all' || i.state === t); if (!rows.length) return toast('There are no reports to copy.');
  const txt = rows.map(i => `[${ISW()[i.state]}] ${i.kind === 'idea' ? 'Idea' : 'Problem'}: ${i.text}\n  Page: ${i.page} · Version ${i.version} · ${i.device} · ${i.by}, ${i.at}`).join('\n\n');
  const done = () => toast(`${plural(rows.length, 'report')} copied.`), no = () => toast('This browser would not let the page copy. Select the rows and copy them by hand.');
  try { navigator.clipboard.writeText(txt).then(done, no); } catch (e) { no(); } };

/* ----- Words ----- */
function wordsPage() {
  const W = SET().words.filter(w => w[2]).filter((w, i, a) => a.findIndex(x => x[0] === w[0]) === i).map((w, i) => ({ code: w[0], i, s: w[0], p: w[1], t: w[2] }));
  const cols = [{ k: 'short', l: 'Short form', h: w => `<strong>${h(w.s)}</strong>`, s: w => w.s }, { k: 'plain', l: 'Plain words', h: w => h(cap(w.p)), s: w => w.p.toLowerCase() }, { k: 'means', l: 'What it means', h: w => h(w.t), s: w => w.t }, { k: 'n', l: 'Order met', off: 1, r: 1, h: w => w.i + 1, s: w => w.i }];
  return pageHead('Words', 'The short forms the app uses, in plain words')
    + `<section class="box" aria-label="Short forms"><div class="tools"><strong>Short forms · ${W.length}</strong><span class="gap"></span></div>${tbl('words', cols, W, { sort: 'n' })}
<div class="foot"><span>In the order you meet them. In the app, the first time a short form appears on a page its plain words follow it in brackets; Display › Reading › Short forms turns that off. The working test does not add the brackets.</span></div></section>`;
}
