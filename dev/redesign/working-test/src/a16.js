/* ---------- shortcut keys he can change (his words of December 6: "I like having shortcut keys available. I would prefer being able to customize the available keybinds as well.") ----------
   Seven things have a key of their own, each of which can be given other keys, no key, or its usual keys back. The choice is kept for each device on its own (UI.keys), like the rest of Display.
   A key is matched by where it sits on the keyboard (event.code) with Ctrl, Alt and Shift, so it does not move when Shift changes the letter. */
const KEYS = [
  ['search', 'Search everything, from any page', { ctrl: 1, code: 'KeyK' }],
  ['side', 'Tuck the sidebar away, or keep it open', { ctrl: 1, code: 'Backslash' }],
  ['filters', 'Show or hide the second sidebar: the filters on Plants, Mushrooms, the Library and the Audit log, and the list of places on Places', { ctrl: 1, shift: 1, code: 'Backslash' }],
  ['prev', 'On a plant\'s page: the plant before', { code: 'BracketLeft' }],
  ['next', 'On a plant\'s page: the plant after', { code: 'BracketRight' }],
  ['read', 'Read the page aloud; the same key or Esc stops it', { code: 'KeyR' }],
  ['keys', 'List these keys', { shift: 1, code: 'Slash' }]];
const KEYS_FIXED = [['Esc', 'Close a menu, a window or the search results'], ['Left and Right arrows', 'On the edge of a column: make it narrower or wider. Enter sets it back'], ['Arrow keys', 'On a layout: move the chosen thing']];
const KEYDEF = Object.fromEntries(KEYS.map(k => [k[0], k[2]])), KEYWHAT = Object.fromEntries(KEYS.map(k => [k[0], k[1]]));
const keyOf = a => { const u = (UI.keys || {})[a]; return u === null ? null : u || KEYDEF[a]; };      /* null: he chose "no key" */
const CODE_NAME = { Backslash: '\\', BracketLeft: '[', BracketRight: ']', Slash: '/', Period: '.', Comma: ',', Semicolon: ';', Quote: '\'', Backquote: '`', Minus: '-', Equal: '=', Space: 'Space', ArrowLeft: 'Left arrow', ArrowRight: 'Right arrow', ArrowUp: 'Up arrow', ArrowDown: 'Down arrow' };
const codeName = c => CODE_NAME[c] || (/^Key[A-Z]$/.test(c) ? c.slice(3) : /^Digit\d$/.test(c) ? c.slice(5) : /^Numpad/.test(c) ? 'Numpad ' + c.slice(6) : String(c).replace(/([a-z])([A-Z])/g, '$1 $2'));
const keyLabel = b => !b ? 'No key' : !b.ctrl && !b.alt && b.shift && b.code === 'Slash' ? '?' : [b.ctrl ? 'Ctrl' : '', b.alt ? 'Alt' : '', b.shift ? 'Shift' : '', codeName(b.code)].filter(Boolean).join(' + ');
const KN = a => { const b = keyOf(a); return b ? keyLabel(b).replace(/ \+ /g, '+') : ''; }, KP = a => KN(a) ? ` (${KN(a)})` : '';      /* for a button's hover words: " (Ctrl+K)", or nothing when it has no key */
const sameKey = (a, b) => !!a && !!b && a.code === b.code && !!a.ctrl === !!b.ctrl && !!a.alt === !!b.alt && !!a.shift === !!b.shift;
const evKey = e => ({ code: e.code, ctrl: e.ctrlKey || e.metaKey ? 1 : 0, alt: e.altKey ? 1 : 0, shift: e.shiftKey ? 1 : 0 });
function keyIs(e, a) {
  const b = keyOf(a); if (!b) return false;
  if (!sameKey(b, evKey(e)) && !(a === 'keys' && sameKey(b, KEYDEF.keys) && e.key === '?' && !e.ctrlKey && !e.metaKey && !e.altKey)) return false;      /* the usual "?" also answers on a keyboard where ? is not Shift+/ */
  return b.ctrl || b.alt || !(/INPUT|TEXTAREA|SELECT/.test(e.target.tagName) || e.target.isContentEditable);      /* a key with no Ctrl or Alt does nothing while he is typing in a box */
}
const KEY_BROWSER = new Set(['KeyW', 'KeyT', 'KeyN', 'KeyC', 'KeyV', 'KeyX', 'KeyA', 'KeyZ', 'KeyY', 'KeyF', 'KeyP', 'KeyS', 'KeyL', 'KeyR', 'KeyQ', 'KeyH', 'KeyJ', 'KeyD', 'KeyO', 'KeyU', 'Tab']);
function keyBad(b, a) {                       /* why these keys cannot be used for this, or '' when they can */
  if (!b || !b.code) return 'Press the keys you want.';
  if (/^(Escape|Tab|Enter|NumpadEnter)$/.test(b.code)) return `${codeName(b.code) === 'Escape' ? 'Esc' : codeName(b.code)} always does its own job and cannot be given away.`;
  if (!b.ctrl && !b.alt && /^(Arrow|Page|Home|End|Space|Backspace|Delete)/.test(b.code)) return `${keyLabel(b)} by itself moves about the page. Hold Ctrl or Alt with it.`;
  if (b.ctrl && !b.alt && KEY_BROWSER.has(b.code)) return `The browser keeps ${keyLabel(b)} for itself, so it would never reach the page.`;
  if (/^F(1|3|5|6|7|11|12)$/.test(b.code) && !b.ctrl && !b.alt) return `The browser keeps ${keyLabel(b)} for itself.`;
  if (b.alt && !b.ctrl && b.code === 'F4') return 'Alt + F4 closes the window.';
  const clash = KEYS.find(k => k[0] !== a && sameKey(keyOf(k[0]), b)); if (clash) return `${keyLabel(b)} is already the key for "${clash[1]}". Give that one other keys first, or choose different keys here.`;
  return '';
}
const keysChanged = () => Object.keys(UI.keys || {}).length > 0;
const keysHtml = () => `<dl class="keys">${KEYS.map(([a, t]) => `<dt><kbd>${h(keyLabel(keyOf(a)))}</kbd></dt><dd>${t}</dd>`).join('')}${KEYS_FIXED.map(([k, t]) => `<dt><kbd>${k}</kbd></dt><dd>${t}</dd>`).join('')}</dl>`;
function keysPanel() {
  const on = disp().keys === 'on';
  return `<section class="panel" style="max-width:1100px" aria-label="Shortcut keys"><h2>Shortcut keys</h2>
<table class="settab keytab"><thead><tr><th>What it does</th><th>Its keys</th><th><span class="sr">Buttons for the row</span></th></tr></thead><tbody>
${KEYS.map(([a, t]) => { const b = keyOf(a), own = a in (UI.keys || {}); return `<tr><td class="sn">${t}</td><td><kbd${b ? '' : ' class="none"'}>${h(keyLabel(b))}</kbd>${own ? ` <span class="muted">usual: ${h(keyLabel(KEYDEF[a]))}</span>` : ''}</td><td><div class="bar" style="flex-wrap:nowrap"><button type="button" class="btn" data-x="kedit" data-v="${a}">Edit</button><button type="button" class="btn" data-x="kreset" data-v="${a}"${own ? '' : ' disabled'}>Usual keys</button></div></td></tr>`; }).join('')}
${KEYS_FIXED.map(([k, t]) => `<tr><td class="sn">${t}</td><td><kbd>${k}</kbd></td><td><span class="muted">Always the same</span></td></tr>`).join('')}</tbody></table>
<div class="dfoot"><button type="button" class="btn" data-x="kresetall"${keysChanged() ? '' : ' disabled'}>Usual keys for all</button><span>Kept for each device on its own. A key with no Ctrl or Alt does nothing while you are typing in a box.${on ? '' : ' <strong>Keyboard shortcuts are off</strong>, so only Esc and the search key work until you turn them on above.'}</span></div></section>`;
}
X.kedit = el => { const a = el.dataset.v, cur = keyOf(a); S.kcap = { a, b: null };
  dialog('Edit its keys', `<p style="margin:0"><strong>${h(KEYWHAT[a])}</strong></p><p class="muted" style="margin:0">Press the keys you want, together. Now: ${h(keyLabel(cur))}. Usual: ${h(keyLabel(KEYDEF[a]))}.</p>
<div id="kcap" class="kcap" tabindex="0" role="status" aria-live="polite" aria-label="The keys pressed">Press the keys</div><p id="kmsg" class="muted" style="margin:0;min-height:52px">Esc cancels. Tab and Enter work as usual here.</p>
<label style="display:flex;gap:10px;align-items:center;min-height:36px"><input type="checkbox" name="none">Give it no key</label>`, 'Save', fd => {
    const k = S.kcap; if (!k) return; const none = !!fd.get('none');
    if (!none) { const bad = keyBad(k.b, a); if (bad) { $('#kmsg').textContent = bad; $('#kcap').focus(); return false; } }
    const was = Object.assign({}, UI.keys), n = Object.assign({}, UI.keys); if (none) n[a] = null; else if (sameKey(k.b, KEYDEF[a])) delete n[a]; else n[a] = k.b;
    UI.keys = n; S.kwas = was; S.kcap = null; saveUi(); render(); toastKeys(none ? 'It has no key now.' : `Its keys are ${keyLabel(keyOf(a))}.`); });
  setTimeout(() => { const c = $('#kcap'); if (c) c.focus(); }, 0); };
function toastKeys(msg) { toast(msg); const t = $('#toast'); if (t && S.kwas && !t.querySelector('[data-x=kundo]')) { const b = document.createElement('button'); b.type = 'button'; b.className = 'btn'; b.dataset.x = 'kundo'; b.textContent = 'Undo'; t.insertBefore(b, t.lastElementChild); } }
X.kundo = () => { if (!S.kwas) return; UI.keys = S.kwas; S.kwas = null; saveUi(); render(); toast('Your keys are back as they were.'); };
X.kreset = el => { const a = el.dataset.v, was = Object.assign({}, UI.keys), n = Object.assign({}, UI.keys); delete n[a];
  const clash = KEYS.find(k => k[0] !== a && sameKey(k[0] in n ? n[k[0]] : KEYDEF[k[0]], KEYDEF[a])); if (clash) return toast(`${keyLabel(KEYDEF[a])} is now the key for "${clash[1]}". Give that one other keys first.`);
  UI.keys = n; S.kwas = was; saveUi(); render(); toastKeys(`Its keys are ${keyLabel(KEYDEF[a])} again.`); };
X.kresetall = () => { if (!keysChanged()) return; S.kwas = Object.assign({}, UI.keys); UI.keys = {}; saveUi(); render(); toastKeys('Every key is back to its usual one.'); };
/* while the window is open, the keys pressed are shown in it and go no further */
document.addEventListener('keydown', e => {
  const c = S.kcap && $('#dlg').open && $('#kcap'); if (!c) { if (S.kcap && !$('#dlg').open) S.kcap = null; return; }
  if (/^(Escape|Tab|Enter|NumpadEnter)$/.test(e.code) && !e.ctrlKey && !e.altKey && !e.metaKey) return;
  if (/^(Control|Shift|Alt|Meta|OS)/.test(e.code) || !e.code) return;
  if (e.target.type === 'checkbox' && e.code === 'Space') return;
  e.preventDefault(); e.stopPropagation(); const b = evKey(e); S.kcap.b = b; c.textContent = keyLabel(b); const bad = keyBad(b, S.kcap.a); c.classList.toggle('bad', !!bad); $('#kmsg').textContent = bad || 'These keys are free. Press Save, or press other keys.'; const box = $('#dlg input[name=none]'); if (box) box.checked = false;
}, true);
