/* Hash Generator — MD5, SHA-1/256/384/512 and HMAC for text or files; compare against an expected checksum. */
D88.defineTool('hash-generator', function (kit) {
  var h = kit.h, ui = kit.ui, esc = ui.esc;
  var hmac = kit.check('HMAC with key', false, function () { keyField.el.hidden = !hmac.value; run(); });
  var keyField = kit.field({ placeholder: 'HMAC secret key', mono: true, width: '260px', onInput: ui.debounce(run, 150) }); keyField.el.hidden = true;
  var upper = kit.check('Uppercase', false, run);
  var b64 = kit.check('Base64 output', false, run);
  kit.add(kit.toolbar(hmac, keyField, kit.divider(), upper, b64));

  var bytes = null, fileName = '';
  var input = kit.editor({ title: 'Text — or drop a file', placeholder: 'Type text, or drop any file to hash its exact bytes (it is read locally, never uploaded).', wrap: true, minHeight: 200,
    onInput: function () { bytes = null; fileName = ''; run(); },
    onFile: function (f) { ui.readBytes(f).then(function (b) { bytes = b; fileName = f.name; input.set(''); input.textarea.placeholder = 'File: ' + f.name + ' (' + ui.formatBytes(f.size) + '). Type here to hash text instead.'; run(); }); } });
  var expect = kit.field({ label: 'Compare with', placeholder: 'Paste an expected checksum to check it', mono: true, onInput: paint });
  expect.input.style.width = '100%';
  var out = kit.outPane('Hashes', { minHeight: 200 });
  var right = h('div', { style: 'display:grid;gap:14px;min-width:0;align-content:start' }, expect.el, out.el);
  kit.add(kit.panes(input, right));
  input.focus();
  var results = [];

  function enc(buf) { return b64.value ? ui.b64(buf) : (upper.value ? ui.hex(buf).toUpperCase() : ui.hex(buf)); }
  function run() {
    var data = bytes || new TextEncoder().encode(input.get());
    if (!bytes && !input.get()) { results = []; paint(); return; }
    var algs = ['SHA-1', 'SHA-256', 'SHA-384', 'SHA-512'];
    var jobs = algs.map(function (a) {
      if (hmac.value) {
        if (!keyField.value) return Promise.resolve(null);
        return crypto.subtle.importKey('raw', new TextEncoder().encode(keyField.value), { name: 'HMAC', hash: a }, false, ['sign']).then(function (k) { return crypto.subtle.sign('HMAC', k, data); });
      }
      return crypto.subtle.digest(a, data);
    });
    Promise.all(jobs).then(function (r) {
      results = r.map(function (buf, i) { return [(hmac.value ? 'HMAC-' : '') + algs[i], buf ? enc(buf) : '']; });
      if (!hmac.value) {
        var m = ui.md5(data);
        results.unshift(['MD5', b64.value ? ui.b64(new Uint8Array(m.match(/../g).map(function (x) { return parseInt(x, 16); }))) : (upper.value ? m.toUpperCase() : m)]);
      }
      paint();
      out.setStatus((fileName ? esc(fileName) + ' · ' : '') + ui.formatBytes(data.length) + (hmac.value ? '' : ' · MD5 and SHA-1 are for checksums only, not security'));
    });
  }
  function paint() {
    if (!results.length) { out.html('<span class="placeholder">Hashes appear here as you type or drop a file.</span>'); return; }
    var want = expect.value.trim().toLowerCase().replace(/\s+/g, '');
    out.html('<table class="tbl"><tbody>' + results.map(function (r) {
      var match = want && r[1] && r[1].toLowerCase() === want;
      return '<tr><td class="txt" style="width:120px"><strong>' + r[0] + '</strong>' + (match ? ' <span class="stat-ok">✓ match</span>' : '') + '</td><td style="word-break:break-all">' + (r[1] ? esc(r[1]) : '<span class="placeholder">enter a key</span>') + '</td><td style="width:44px"><button class="icon-btn" type="button" title="Copy" data-copy="' + esc(r[1]) + '">' + kit.icon('copy') + '</button></td></tr>';
    }).join('') + '</tbody></table>' + (want && !results.some(function (r) { return r[1].toLowerCase() === want; }) ? '<div class="err-box">✕ No hash matches the expected value</div>' : ''));
  }
  out.box.addEventListener('click', function (e) { var b = e.target.closest('[data-copy]'); if (b) ui.copy(b.dataset.copy, 'Hash'); });
  paint();
});
