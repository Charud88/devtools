/* 2FA Code Generator (TOTP, RFC 6238) — live codes from a secret, plus an otpauth:// setup QR code. */
D88.defineTool('totp', function (kit) {
  var h = kit.h, ui = kit.ui, esc = ui.esc;
  var A = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ234567';
  var secret = kit.field({ label: 'Secret (Base32)', placeholder: 'JBSWY3DPEHPK3PXP', mono: true, onInput: ui.debounce(refresh, 150) });
  secret.input.style.width = '300px';
  var newBtn = kit.button('New secret', 'bolt', function () { var b = ui.rand(20), s = '', bits = 0, v = 0; for (var i = 0; i < b.length; i++) { v = (v << 8) | b[i]; bits += 8; while (bits >= 5) { s += A[(v >>> (bits - 5)) & 31]; bits -= 5; } } secret.set(s); refresh(); }, 'ghost');
  var paste = kit.button('Read otpauth:// URI', 'paste', function () {
    var s = uriField.value.trim(); if (!s) return ui.toast('Paste an otpauth:// URI in the field below first', 'error');
    try { var u = new URL(s); var q = u.searchParams; if (q.get('secret')) secret.set(q.get('secret')); if (q.get('issuer')) issuer.set(q.get('issuer')); account.set(decodeURIComponent(u.pathname.replace(/^\/+/, '').split(':').pop()));
      if (q.get('digits')) digits.input.value = q.get('digits'); if (q.get('period')) period.input.value = q.get('period'); if (q.get('algorithm')) algo.input.value = q.get('algorithm').toUpperCase(); refresh(); }
    catch (e) { ui.toast('Not a valid otpauth:// URI', 'error'); }
  }, 'ghost');
  kit.add(kit.toolbar(secret, newBtn, kit.spacer(), paste));
  var issuer = kit.field({ label: 'Issuer', value: 'Digit88', width: '140px', onInput: ui.debounce(refresh, 200) });
  var account = kit.field({ label: 'Account', value: 'priya@digit88.com', width: '200px', onInput: ui.debounce(refresh, 200) });
  var digits = kit.select('Digits', [{ value: '6', label: '6' }, { value: '8', label: '8' }], '6', refresh);
  var period = kit.select('Period', [{ value: '30', label: '30 s' }, { value: '60', label: '60 s' }], '30', refresh);
  var algo = kit.select('Algorithm', [{ value: 'SHA1', label: 'SHA-1 (standard)' }, { value: 'SHA256', label: 'SHA-256' }, { value: 'SHA512', label: 'SHA-512' }], 'SHA1', refresh);
  kit.add(kit.row(issuer, account, digits, period, algo));

  var code = h('div', { style: 'font-family:var(--font-mono);font-size:56px;letter-spacing:0;color:var(--heading);text-align:center;cursor:pointer', title: 'Click to copy' }, '—');
  var bar = h('div', { style: 'height:6px;border-radius:6px;background:var(--accent-display);width:100%;transition:width 1s linear' });
  var meta = h('div.small.muted', { style: 'text-align:center;margin-top:8px' });
  var next = h('div.small.muted', { style: 'text-align:center;margin-top:4px;font-family:var(--font-mono)' });
  code.addEventListener('click', function () { ui.copy(code.textContent.replace(/\s/g, ''), 'Code'); });
  var left = kit.pane('Current code', h('div', { style: 'width:100%;padding:28px 22px;display:grid;gap:12px;align-content:center' }, code, h('div', { style: 'background:var(--surface-sunken);border-radius:6px;overflow:hidden' }, bar), meta, next));
  var qrBox = h('div', { style: 'display:grid;place-items:center;padding:18px;background:#fff;border-radius:12px;margin:16px auto 0;width:max-content' });
  var uriField = kit.field({ placeholder: 'otpauth://totp/…', mono: true });
  uriField.input.style.width = '100%';
  var right = kit.pane('Setup QR code', h('div', { style: 'width:100%;padding:0 16px 16px;display:grid;gap:10px' }, qrBox, h('div.small.muted', { style: 'text-align:center' }, 'Scan with Google Authenticator, Microsoft Authenticator, 1Password, Authy…'), uriField.el));
  kit.add(kit.panes(left, right));
  kit.add(h('p.small.muted', { style: 'margin-top:12px' }, 'Use this to test your 2FA implementation or set up test accounts. For your own accounts, keep secrets in an authenticator app — anyone with the secret can generate your codes.'));

  function decode32(s) {
    s = s.toUpperCase().replace(/[\s=-]/g, '');
    var out = [], bits = 0, v = 0;
    for (var i = 0; i < s.length; i++) { var x = A.indexOf(s[i]); if (x < 0) throw new Error('“' + s[i] + '” is not a Base32 character'); v = (v << 5) | x; bits += 5; if (bits >= 8) { out.push((v >>> (bits - 8)) & 255); bits -= 8; } }
    return new Uint8Array(out);
  }
  function hotp(key, counter) {
    var msg = new Uint8Array(8), c = counter;
    for (var i = 7; i >= 0; i--) { msg[i] = c & 255; c = Math.floor(c / 256); }
    var hash = { SHA1: 'SHA-1', SHA256: 'SHA-256', SHA512: 'SHA-512' }[algo.value];
    return crypto.subtle.importKey('raw', key, { name: 'HMAC', hash: hash }, false, ['sign']).then(function (k) { return crypto.subtle.sign('HMAC', k, msg); }).then(function (sig) {
      var b = new Uint8Array(sig), o = b[b.length - 1] & 15;
      var bin = ((b[o] & 127) << 24) | (b[o + 1] << 16) | (b[o + 2] << 8) | b[o + 3];
      var d = +digits.value; return String(bin % Math.pow(10, d)).padStart(d, '0');
    });
  }
  function fmt(c) { return c.length === 6 ? c.slice(0, 3) + ' ' + c.slice(3) : c.slice(0, 4) + ' ' + c.slice(4); }
  var lastStep = -1, key = null;
  function tick() {
    var p = +period.value, now = Date.now() / 1000, step = Math.floor(now / p), left = p - (now % p);
    bar.style.width = (left / p * 100) + '%';
    meta.textContent = Math.ceil(left) + ' s left';
    if (key && step !== lastStep) {
      lastStep = step;
      Promise.all([hotp(key, step), hotp(key, step + 1)]).then(function (r) { code.textContent = fmt(r[0]); next.textContent = 'Next: ' + fmt(r[1]); });
    }
  }
  function refresh() {
    lastStep = -1;
    try { key = decode32(secret.value); if (key.length < 10) throw new Error('Secret is short — use at least 16 Base32 characters (80 bits)'); }
    catch (e) { key = null; code.textContent = '—'; next.textContent = ''; meta.innerHTML = '<span class="stat-bad">' + esc(e.message) + '</span>'; qrBox.innerHTML = ''; return; }
    var label = encodeURIComponent(issuer.value) + ':' + encodeURIComponent(account.value);
    var uri = 'otpauth://totp/' + label + '?secret=' + secret.value.toUpperCase().replace(/[\s=]/g, '') + '&issuer=' + encodeURIComponent(issuer.value) +
      (algo.value !== 'SHA1' ? '&algorithm=' + algo.value : '') + (digits.value !== '6' ? '&digits=' + digits.value : '') + (period.value !== '30' ? '&period=' + period.value : '');
    uriField.set(uri);
    var qr = qrcode(0, 'M'); qr.addData(uri); qr.make();
    qrBox.innerHTML = qr.createSvgTag({ cellSize: 5, margin: 2, scalable: false });
    tick();
  }
  var timer = setInterval(tick, 250);
  kit.onDestroy(function () { clearInterval(timer); });
  secret.set('JBSWY3DPEHPK3PXP');
  refresh();
});
