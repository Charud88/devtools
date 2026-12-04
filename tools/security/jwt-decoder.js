/* JWT Decoder — header, claims with readable dates, expiry status, and signature verification. */
D88.defineTool('jwt-decoder', function (kit) {
  var h = kit.h, ui = kit.ui, esc = ui.esc;
  var sample = kit.button('Sample', 'file', function () {
    D88.jwt.sign({ alg: 'HS256', typ: 'JWT' }, { sub: 'user_8812', name: 'Priya Sharma', roles: ['admin', 'dev'], iss: 'https://auth.digit88.com', iat: Math.floor(Date.now() / 1000), exp: Math.floor(Date.now() / 1000) + 3600 }, 'digit88-demo-secret')
      .then(function (t) { input.set(t); secret.set('digit88-demo-secret'); run(); });
  }, 'ghost');
  kit.add(kit.toolbar(h('span.small.muted', 'Tokens are decoded and verified in this tab only. Never paste production tokens into online decoders.'), kit.spacer(), sample));

  var input = kit.editor({ title: 'Encoded token', placeholder: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiIxMjM0In0.…', wrap: true, minHeight: 180, onInput: ui.debounce(run, 100), drop: false });
  var headerOut = kit.editor({ title: 'Header', readonly: true, minHeight: 120 });
  var payloadOut = kit.editor({ title: 'Payload', readonly: true, minHeight: 220 });
  var right = h('div', { style: 'display:grid;gap:14px;min-width:0' }, headerOut.el, payloadOut.el);
  kit.add(kit.panes(input, right));

  var claims = kit.outPane('Claims', { minHeight: 140 });
  var secret = kit.field({ placeholder: 'Secret (HS*) or public key PEM / JWK (RS*, PS*, ES*, EdDSA)', mono: true, onInput: ui.debounce(verify, 200) });
  secret.input.style.width = '100%';
  var b64 = kit.check('Secret is base64url-encoded', false, verify);
  var status = h('div', { style: 'margin-top:10px;font-family:var(--font-text);font-weight:700' });
  var verifyPane = kit.pane('Verify signature', h('div', { style: 'padding:16px;width:100%;display:grid;gap:10px;align-content:start' }, secret.el, b64.el, status));
  var lower = kit.panes(claims, verifyPane); lower.style.marginTop = '14px';
  kit.add(lower);
  input.focus();

  var NAMES = { iss: 'Issuer', sub: 'Subject', aud: 'Audience', exp: 'Expires', nbf: 'Not before', iat: 'Issued at', jti: 'Token ID', azp: 'Authorized party', scope: 'Scope', sid: 'Session ID', nonce: 'Nonce', email: 'Email', name: 'Name' };
  function when(sec) {
    var d = new Date(sec * 1000), diff = Math.round((d - Date.now()) / 1000), a = Math.abs(diff);
    var rel = a < 60 ? a + 's' : a < 3600 ? Math.round(a / 60) + ' min' : a < 86400 ? (a / 3600).toFixed(1) + ' h' : Math.round(a / 86400) + ' days';
    return d.toLocaleString() + ' (' + (diff >= 0 ? 'in ' + rel : rel + ' ago') + ')';
  }
  function run() {
    var t = input.get().trim().replace(/^Bearer\s+/i, '');
    status.textContent = '';
    if (!t) { headerOut.set(''); payloadOut.set(''); claims.html('<span class="placeholder">Paste a JWT to decode it.</span>'); return; }
    var p = t.split('.');
    if (p.length !== 3 && p.length !== 5) { headerOut.set(''); payloadOut.set(''); claims.html('<div class="err-box">A JWT has three parts separated by dots (this has ' + p.length + ').</div>'); return; }
    if (p.length === 5) { claims.html('<div class="err-box">This looks like an encrypted token (JWE). Its payload cannot be read without the decryption key.</div>'); return; }
    try {
      var hd = JSON.parse(new TextDecoder().decode(ui.b64urlDecode(p[0])));
      var pl = JSON.parse(new TextDecoder().decode(ui.b64urlDecode(p[1])));
      headerOut.set(JSON.stringify(hd, null, 2)); payloadOut.set(JSON.stringify(pl, null, 2));
      headerOut.setStatus('<span class="ok">' + esc(hd.alg || '?') + '</span>' + (hd.kid ? ' · kid ' + esc(hd.kid) : ''));
      var now = Date.now() / 1000, state;
      if (pl.exp && pl.exp < now) state = '<span class="stat-bad">✕ Expired</span>';
      else if (pl.nbf && pl.nbf > now) state = '<span class="stat-bad">Not valid yet</span>';
      else state = pl.exp ? '<span class="stat-ok">✓ Not expired</span>' : '<span class="muted">No expiry (exp) claim</span>';
      claims.html('<table class="tbl"><tbody>' + Object.keys(pl).map(function (k) {
        var v = pl[k], shown = (k === 'exp' || k === 'iat' || k === 'nbf' || k === 'auth_time') && typeof v === 'number' ? when(v) : (typeof v === 'object' ? JSON.stringify(v) : String(v));
        return '<tr><td style="width:120px">' + esc(k) + '</td><td class="txt muted" style="width:130px">' + (NAMES[k] || '') + '</td><td class="txt">' + esc(shown) + '</td></tr>';
      }).join('') + '</tbody></table>');
      claims.setStatus(state);
      if (hd.alg === 'none') status.innerHTML = '<span class="stat-bad">⚠ alg “none” — this token is unsigned and must never be trusted</span>';
      verify();
    } catch (e) { headerOut.set(''); payloadOut.set(''); claims.html('<div class="err-box">Could not decode: ' + esc(e.message) + '</div>'); }
  }
  function verify() {
    var t = input.get().trim().replace(/^Bearer\s+/i, '');
    if (!t || t.split('.').length !== 3) return;
    if (!secret.value.trim()) { if (!/none/.test(status.textContent)) status.innerHTML = '<span class="muted" style="font-weight:500">Enter the secret or public key to check the signature.</span>'; return; }
    D88.jwt.verify(t, secret.value, b64.value).then(function (ok) {
      status.innerHTML = ok ? '<span class="stat-ok">✓ Signature verified</span>' : '<span class="stat-bad">✕ Invalid signature</span>';
    }).catch(function (e) { status.innerHTML = '<span class="stat-bad">' + esc(e.message) + '</span>'; });
  }
  run();
});
