/* UUID & Nano ID Generator — UUID v4, time-ordered v7, Nano ID, ULID; plus a UUID inspector. */
D88.defineTool('id-generator', function (kit) {
  var h = kit.h, ui = kit.ui, esc = ui.esc;
  var kind = kit.seg([{ value: 'v4', label: 'UUID v4' }, { value: 'v7', label: 'UUID v7' }, { value: 'nano', label: 'Nano ID' }, { value: 'ulid', label: 'ULID' }], 'v4', run, 'ID type');
  var count = kit.field({ label: 'How many', type: 'number', value: '10', width: '80px', min: 1, max: 1000, onInput: run });
  var gen = kit.button('Generate', 'bolt', run);
  kit.add(kit.toolbar(kind, count, kit.spacer(), gen));
  var upper = kit.check('Uppercase', false, run), noDash = kit.check('No hyphens', false, run), braces = kit.check('{braces}', false, run);
  var nanoLen = kit.field({ label: 'Length', type: 'number', value: '21', width: '72px', min: 4, max: 64, onInput: run });
  var nanoAlpha = kit.select('Alphabet', [{ value: 'A-Za-z0-9_-', label: 'URL-safe (default)' }, { value: '0-9a-z', label: 'Lowercase + digits' }, { value: '0-9A-Z', label: 'Uppercase + digits' }, { value: '0-9', label: 'Digits only' }, { value: 'nolook', label: 'No look-alikes' }], 'A-Za-z0-9_-', run);
  var rowU = kit.row(upper, noDash, braces), rowN = kit.row(nanoLen, nanoAlpha);
  kit.add(rowU, rowN);

  var out = kit.editor({ title: 'IDs', readonly: true, minHeight: 280, downloadName: 'ids.txt' });
  var insp = kit.field({ placeholder: 'Paste a UUID or ULID to inspect it', mono: true, onInput: inspect });
  insp.input.style.width = '100%';
  var inspOut = kit.outPane('Inspect', { minHeight: 200 });
  var right = h('div', { style: 'display:grid;gap:10px;min-width:0;align-content:start' }, insp.el, inspOut.el);
  kit.add(kit.panes(out, right));
  kit.key('mod+enter', run);

  var ALPHA = { 'A-Za-z0-9_-': 'useandom-26T198340PX75pxJACKVERYMINDBUSHWOLF_GQZbfghjklqvwyzrict', '0-9a-z': '0123456789abcdefghijklmnopqrstuvwxyz', '0-9A-Z': '0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ', '0-9': '0123456789', nolook: '346789ABCDEFGHJKLMNPQRTUVWXYabcdefghijkmnpqrtwxyz' };
  var CROCK = '0123456789ABCDEFGHJKMNPQRSTVWXYZ';
  function fmtUuid(b) {
    var x = ui.hex(b); x = x.slice(0, 8) + '-' + x.slice(8, 12) + '-' + x.slice(12, 16) + '-' + x.slice(16, 20) + '-' + x.slice(20);
    if (noDash.value) x = x.replace(/-/g, ''); if (upper.value) x = x.toUpperCase(); if (braces.value) x = '{' + x + '}'; return x;
  }
  function v4() { var b = ui.rand(16); b[6] = (b[6] & 0x0f) | 0x40; b[8] = (b[8] & 0x3f) | 0x80; return fmtUuid(b); }
  var lastMs = 0, seq = 0;
  function v7() {
    var b = ui.rand(16), ms = Date.now();
    if (ms <= lastMs) { ms = lastMs; seq++; } else { seq = 0; lastMs = ms; }
    for (var i = 5; i >= 0; i--) { b[i] = ms % 256; ms = Math.floor(ms / 256); }
    b[6] = 0x70 | ((seq >> 8) & 0x0f); b[7] = seq & 0xff; // monotonic counter in rand_a
    b[8] = (b[8] & 0x3f) | 0x80; return fmtUuid(b);
  }
  function nano() { var a = ALPHA[nanoAlpha.value], n = Math.min(64, Math.max(4, parseInt(nanoLen.value, 10) || 21)), s = ''; for (var i = 0; i < n; i++) s += a[ui.randInt(a.length)]; return s; }
  function ulid() {
    var ms = Date.now(), t = '';
    for (var i = 0; i < 10; i++) { t = CROCK[ms % 32] + t; ms = Math.floor(ms / 32); }
    for (var j = 0; j < 16; j++) t += CROCK[ui.randInt(32)];
    return t;
  }
  function run() {
    rowU.hidden = !/^v/.test(kind.value); rowN.hidden = kind.value !== 'nano';
    var n = Math.min(1000, Math.max(1, parseInt(count.value, 10) || 10)), f = { v4: v4, v7: v7, nano: nano, ulid: ulid }[kind.value], list = [];
    for (var i = 0; i < n; i++) list.push(f());
    out.set(list.join('\n'));
    var note = { v4: 'Random (122 bits)', v7: 'Time-ordered — sorts by creation time; good for database keys', nano: 'Random, URL-safe', ulid: 'Time-ordered, 26 chars, Crockford Base32' }[kind.value];
    out.setStatus('<span class="ok">' + n + ' generated</span> · ' + note);
  }
  function inspect() {
    var s = insp.value.trim().replace(/[{}]/g, '');
    if (!s) { inspOut.html('<span class="placeholder">Shows the version, variant and embedded time of a UUID or ULID.</span>'); return; }
    var rows = [];
    if (/^[0-9a-f]{8}-?[0-9a-f]{4}-?[0-9a-f]{4}-?[0-9a-f]{4}-?[0-9a-f]{12}$/i.test(s)) {
      var x = s.replace(/-/g, '').toLowerCase(), ver = parseInt(x[12], 16), vr = parseInt(x[16], 16);
      rows.push(['Type', 'UUID'], ['Version', ver + ({ 1: ' — time + MAC', 3: ' — MD5 name-based', 4: ' — random', 5: ' — SHA-1 name-based', 6: ' — reordered time', 7: ' — Unix-time ordered', 8: ' — custom' }[ver] || '')],
        ['Variant', vr >= 8 && vr < 12 ? 'RFC 9562 (standard)' : vr < 8 ? 'NCS (legacy)' : vr < 14 ? 'Microsoft (legacy)' : 'Reserved']);
      if (x === '00000000000000000000000000000000') rows.push(['Note', 'Nil UUID']);
      if (ver === 7) { var ms = parseInt(x.slice(0, 12), 16); rows.push(['Created', new Date(ms).toISOString() + ' (' + new Date(ms).toLocaleString() + ')']); }
      if (ver === 1) { var ts = BigInt('0x' + x.slice(13, 16) + x.slice(8, 12) + x.slice(0, 8)); var msv = Number((ts - 122192928000000000n) / 10000n); rows.push(['Created', new Date(msv).toISOString()]); }
    } else if (/^[0-9A-HJKMNP-TV-Z]{26}$/i.test(s)) {
      var t = 0; for (var i = 0; i < 10; i++) t = t * 32 + CROCK.indexOf(s[i].toUpperCase());
      rows.push(['Type', 'ULID'], ['Created', new Date(t).toISOString() + ' (' + new Date(t).toLocaleString() + ')']);
    } else { inspOut.html('<div class="err-box">Not a valid UUID or ULID</div>'); return; }
    inspOut.html('<table class="tbl"><tbody>' + rows.map(function (r) { return '<tr><td class="txt" style="width:110px;color:var(--text-3)">' + r[0] + '</td><td>' + esc(r[1]) + '</td></tr>'; }).join('') + '</tbody></table>');
  }
  run(); inspect();
});
