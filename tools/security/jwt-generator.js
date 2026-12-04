/* JWT Generator / Signer — build header + payload, sign with HMAC, RSA, RSA-PSS, ECDSA or Ed25519. */
D88.defineTool('jwt-generator', function (kit) {
  var h = kit.h, ui = kit.ui;
  var alg = kit.select('Algorithm', D88.jwt.algs.map(function (a) { return { value: a, label: a }; }), 'HS256', function () { syncHeader(); run(); });
  var exp = kit.select('Expires in', [{ value: '0', label: 'No exp' }, { value: '900', label: '15 minutes' }, { value: '3600', label: '1 hour' }, { value: '86400', label: '1 day' }, { value: '604800', label: '7 days' }, { value: '2592000', label: '30 days' }], '3600', function () { stamp(); run(); });
  var genKey = kit.button('Generate a test key', 'bolt', makeKey, 'ghost');
  kit.add(kit.toolbar(alg, exp, kit.spacer(), genKey));

  var header = kit.editor({ title: 'Header', minHeight: 110, onInput: ui.debounce(run, 200), drop: false });
  var payload = kit.editor({ title: 'Payload', minHeight: 220, onInput: ui.debounce(run, 200), drop: false });
  var key = kit.editor({ title: 'Secret (HS*) or private key — PKCS#8 PEM or JWK', minHeight: 140, onInput: ui.debounce(run, 250) });
  var b64 = kit.check('Secret is base64url-encoded', false, run);
  var left = h('div', { style: 'display:grid;gap:14px;min-width:0' }, header.el, payload.el, key.el, b64.el);
  var out = kit.editor({ title: 'Signed token', readonly: true, wrap: true, downloadName: 'token.jwt' });
  var pubOut = kit.editor({ title: 'Matching public key (for verifying)', readonly: true, minHeight: 120, downloadName: 'public.pem' });
  pubOut.el.hidden = true;
  var right = h('div', { style: 'display:grid;gap:14px;min-width:0;align-content:start' }, out.el, pubOut.el);
  kit.add(kit.panes(left, right));

  header.set(JSON.stringify({ alg: 'HS256', typ: 'JWT' }, null, 2));
  payload.set(JSON.stringify({ sub: 'user_8812', name: 'Priya Sharma', roles: ['dev'], iss: 'https://auth.digit88.com' }, null, 2));
  key.set(ui.b64url(ui.rand(32)));
  b64.set(true);
  stamp();

  function syncHeader() {
    try { var hd = JSON.parse(header.get()); hd.alg = alg.value; header.set(JSON.stringify(hd, null, 2)); } catch (e) {}
    var hs = /^HS/.test(alg.value);
    b64.el.hidden = !hs;
    if (hs && /-----BEGIN/.test(key.get())) { key.set(ui.b64url(ui.rand(32))); b64.set(true); pubOut.el.hidden = true; }
    if (!hs && !/-----BEGIN|^\s*\{/.test(key.get())) { key.set(''); out.setStatus('<span class="err">Paste a private key, or press “Generate a test key”</span>'); }
  }
  function stamp() {
    try {
      var p = JSON.parse(payload.get()), now = Math.floor(Date.now() / 1000);
      p.iat = now; if (+exp.value) p.exp = now + +exp.value; else delete p.exp;
      payload.set(JSON.stringify(p, null, 2));
    } catch (e) {}
  }
  function makeKey() {
    var a = alg.value;
    if (/^HS/.test(a)) { key.set(ui.b64url(ui.rand(+a.slice(2) / 8))); b64.set(true); pubOut.el.hidden = true; run(); return; }
    var P = D88.jwt.algParams(a), params = P.imp;
    if (P.kind === 'rsa') params = Object.assign({}, P.imp, { modulusLength: 2048, publicExponent: new Uint8Array([1, 0, 1]) });
    crypto.subtle.generateKey(params, true, ['sign', 'verify']).then(function (kp) {
      return Promise.all([crypto.subtle.exportKey('pkcs8', kp.privateKey), crypto.subtle.exportKey('spki', kp.publicKey)]);
    }).then(function (r) {
      key.set(ui.pem('PRIVATE KEY', r[0])); pubOut.set(ui.pem('PUBLIC KEY', r[1])); pubOut.el.hidden = false; run();
      ui.toast('Test key pair generated — for testing only');
    }).catch(function (e) { ui.toast('This browser cannot generate ' + a + ' keys: ' + e.message, 'error'); });
  }
  function run() {
    var hd, pl;
    try { hd = JSON.parse(header.get()); } catch (e) { out.set(''); out.setStatus('<span class="err">Header is not valid JSON</span>'); return; }
    try { pl = JSON.parse(payload.get()); } catch (e) { out.set(''); out.setStatus('<span class="err">Payload is not valid JSON</span>'); return; }
    if (hd.alg !== alg.value) { hd.alg = alg.value; }
    D88.jwt.sign(hd, pl, key.get(), b64.value && /^HS/.test(alg.value)).then(function (t) {
      out.set(t); out.setStatus('<span class="ok">✓ Signed with ' + alg.value + '</span>');
    }).catch(function (e) { out.set(''); out.setStatus('<span class="err">' + ui.esc(e.message || 'Could not sign with this key') + '</span>'); });
  }
  run();
});
