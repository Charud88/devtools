/* chmod Calculator — Unix permissions as checkboxes, octal and symbolic; special bits; umask. */
D88.defineTool('chmod', function (kit) {
  var h = kit.h, ui = kit.ui;
  var octal = kit.field({ label: 'Octal', value: '755', mono: true, width: '90px', onInput: function () { fromOctal(octal.value); } });
  octal.input.style.fontSize = '18px'; octal.input.style.height = '44px';
  var sym = kit.field({ label: 'Symbolic', value: 'rwxr-xr-x', mono: true, width: '150px', onInput: function () { fromSym(sym.value); } });
  sym.input.style.fontSize = '18px'; sym.input.style.height = '44px';
  var presets = kit.select('Common', [{ value: '', label: 'Presets…' }, { value: '644', label: '644 — files' }, { value: '755', label: '755 — folders, scripts' }, { value: '600', label: '600 — private keys' }, { value: '700', label: '700 — private folder' }, { value: '400', label: '400 — read-only secret' }, { value: '664', label: '664 — group-writable file' }, { value: '775', label: '775 — shared folder' }, { value: '1777', label: '1777 — /tmp (sticky)' }, { value: '2775', label: '2775 — setgid shared dir' }], '', function (v) { if (v) fromOctal(v); });
  kit.add(kit.toolbar(octal, sym, presets));

  var W = ['Owner', 'Group', 'Others'], P = [['r', 'Read', 4], ['w', 'Write', 2], ['x', 'Execute', 1]], boxes = [], special = [];
  var grid = h('table.tbl', { style: 'max-width:560px' });
  grid.innerHTML = '<thead><tr><th></th>' + P.map(function (p) { return '<th style="text-align:center">' + p[1] + ' (' + p[0] + ')</th>'; }).join('') + '</tr></thead>';
  var tb = h('tbody'); grid.appendChild(tb);
  W.forEach(function (w, wi) {
    var tr = h('tr', h('td.txt', h('strong', w)));
    P.forEach(function (p, pi) { var cb = h('input', { type: 'checkbox', 'aria-label': w + ' ' + p[1], style: 'width:20px;height:20px;accent-color:var(--d88-orange-700)', onchange: fromBoxes }); boxes.push(cb); tr.appendChild(h('td', { style: 'text-align:center' }, cb)); });
    tb.appendChild(tr);
  });
  var sp = h('div', { style: 'display:flex;gap:18px;flex-wrap:wrap;margin-top:14px' });
  [['setuid', 4, 'Run as file owner'], ['setgid', 2, 'Run as group / inherit group'], ['sticky', 1, 'Only owners can delete (dirs)']].forEach(function (s) {
    var cb = h('input', { type: 'checkbox', style: 'accent-color:var(--d88-orange-700)', onchange: fromBoxes }); special.push([cb, s[1]]);
    sp.appendChild(h('label.check', { title: s[2] }, cb, s[0]));
  });
  var left = kit.pane('Permissions', h('div', { style: 'padding:16px;width:100%' }, grid, sp));
  var out = kit.outPane('Commands & meaning', { minHeight: 260 });
  kit.add(kit.panes(left, out));
  var um = kit.field({ label: 'umask', value: '022', mono: true, width: '80px', onInput: umask });
  var umOut = kit.h('div.small', { style: 'font-family:var(--font-mono)' });
  var umRow = kit.row(um, umOut); umRow.style.marginTop = '14px'; kit.add(umRow);

  function value() { var v = 0; boxes.forEach(function (b, i) { if (b.checked) v |= P[i % 3][2] << (3 * (2 - Math.floor(i / 3))); }); var s = 0; special.forEach(function (x) { if (x[0].checked) s |= x[1]; }); return { perm: v, special: s }; }
  function symbolic(v) {
    var s = '', chars = 'rwxrwxrwx';
    for (var i = 0; i < 9; i++) s += v.perm & (1 << (8 - i)) ? chars[i] : '-';
    s = s.split('');
    if (v.special & 4) s[2] = s[2] === 'x' ? 's' : 'S';
    if (v.special & 2) s[5] = s[5] === 'x' ? 's' : 'S';
    if (v.special & 1) s[8] = s[8] === 'x' ? 't' : 'T';
    return s.join('');
  }
  function paint(v, skip) {
    var oct = (v.special ? String(v.special) : '') + v.perm.toString(8).padStart(3, '0');
    if (skip !== 'oct') octal.set(oct);
    if (skip !== 'sym') sym.set(symbolic(v));
    var who = ['u', 'g', 'o'].map(function (u, i) { var b = (v.perm >> (3 * (2 - i))) & 7; return u + '=' + (b & 4 ? 'r' : '') + (b & 2 ? 'w' : '') + (b & 1 ? 'x' : ''); }).join(',');
    var desc = W.map(function (w, i) { var b = (v.perm >> (3 * (2 - i))) & 7; var a = []; if (b & 4) a.push('read'); if (b & 2) a.push('write'); if (b & 1) a.push('execute'); return '<strong>' + w + '</strong> can ' + (a.length ? a.join(', ') : 'do nothing'); }).join('<br>');
    var warn = (v.perm & 2) ? '<div class="err-box">⚠ Others can write — avoid this except for shared temp folders with the sticky bit.</div>' : '';
    out.html('<table class="tbl"><tbody><tr><td class="txt" style="width:130px;color:var(--text-3)">Octal</td><td>chmod ' + oct + ' file</td></tr><tr><td class="txt" style="color:var(--text-3)">Symbolic</td><td>chmod ' + who + ' file</td></tr><tr><td class="txt" style="color:var(--text-3)">ls -l shows</td><td>-' + symbolic(v) + '</td></tr><tr><td class="txt" style="color:var(--text-3)">Recursive</td><td>chmod -R ' + oct + ' folder/</td></tr></tbody></table><p style="margin-top:14px;line-height:1.8">' + desc + '</p>' + warn);
  }
  function setBoxes(v) { boxes.forEach(function (b, i) { b.checked = !!(v.perm & (P[i % 3][2] << (3 * (2 - Math.floor(i / 3))))); }); special.forEach(function (x) { x[0].checked = !!(v.special & x[1]); }); }
  function fromBoxes() { paint(value()); }
  function fromOctal(s) {
    s = s.trim(); if (!/^[0-7]{3,4}$/.test(s)) { octal.input.style.borderColor = 'var(--danger)'; return; }
    octal.input.style.borderColor = '';
    var v = { perm: parseInt(s.slice(-3), 8), special: s.length === 4 ? +s[0] : 0 }; setBoxes(v); paint(v, 'oct');
  }
  function fromSym(s) {
    s = s.trim().replace(/^[-dl]/, s.length === 10 ? '' : s[0]);
    if (!/^[r-][w-][xsS-][r-][w-][xsS-][r-][w-][xtT-]$/.test(s)) { sym.input.style.borderColor = 'var(--danger)'; return; }
    sym.input.style.borderColor = '';
    var perm = 0, special = 0;
    for (var i = 0; i < 9; i++) { var c = s[i]; if (c !== '-' && c !== 'S' && c !== 'T') perm |= 1 << (8 - i); }
    if (/[sS]/.test(s[2])) special |= 4; if (/[sS]/.test(s[5])) special |= 2; if (/[tT]/.test(s[8])) special |= 1;
    var v = { perm: perm, special: special }; setBoxes(v); paint(v, 'sym');
  }
  function umask() {
    var m = um.value.trim(); if (!/^[0-7]{3,4}$/.test(m)) { umOut.textContent = 'Enter an octal umask like 022'; return; }
    var u = parseInt(m.slice(-3), 8), f = (0o666 & ~u).toString(8).padStart(3, '0'), d = (0o777 & ~u).toString(8).padStart(3, '0');
    umOut.textContent = 'New files get ' + f + ', new folders get ' + d;
  }
  fromOctal('755'); umask();
});
