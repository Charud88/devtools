/* Key Pair Generator — Ed25519, RSA and ECDSA keys in OpenSSH, PEM (PKCS#8 / SPKI) or JWK format. */
D88.defineTool('key-generator', function (kit) {
  var h = kit.h, ui = kit.ui;
  var type = kit.seg([{ value: 'ed25519', label: 'Ed25519' }, { value: 'rsa', label: 'RSA' }, { value: 'ecdsa', label: 'ECDSA' }], 'ed25519', run, 'Key type');
  var rsaBits = kit.select('RSA size', [{ value: '2048', label: '2048-bit' }, { value: '3072', label: '3072-bit' }, { value: '4096', label: '4096-bit' }], '3072', run);
  var curve = kit.select('Curve', [{ value: 'P-256', label: 'P-256' }, { value: 'P-384', label: 'P-384' }, { value: 'P-521', label: 'P-521' }], 'P-256', run);
  var fmt = kit.seg([{ value: 'ssh', label: 'OpenSSH' }, { value: 'pem', label: 'PEM' }, { value: 'jwk', label: 'JWK' }], 'ssh', run, 'Format');
  var comment = kit.field({ label: 'Comment', value: 'dev@digit88', width: '180px', onInput: ui.debounce(run, 300) });
  var gen = kit.button('Generate', 'bolt', run);
  kit.add(kit.toolbar(type, rsaBits, curve, kit.divider(), fmt, comment, kit.spacer(), gen));

  var priv = kit.editor({ title: 'Private key — keep secret', readonly: true, minHeight: 280, downloadName: function () { return fmt.value === 'ssh' ? 'id_' + type.value : fmt.value === 'jwk' ? 'private.jwk.json' : 'private.pem'; } });
  var pub = kit.editor({ title: 'Public key — share this', readonly: true, wrap: true, minHeight: 280, downloadName: function () { return fmt.value === 'ssh' ? 'id_' + type.value + '.pub' : fmt.value === 'jwk' ? 'public.jwk.json' : 'public.pem'; } });
  kit.add(kit.panes(priv, pub));
  var tip = h('div.note', { style: 'margin-top:14px' });
  kit.add(tip);
  kit.key('mod+enter', run);

  var enc = new TextEncoder();
  function u32(n) { return new Uint8Array([(n >>> 24) & 255, (n >>> 16) & 255, (n >>> 8) & 255, n & 255]); }
  function cat(list) { var len = list.reduce(function (s, a) { return s + a.length; }, 0), o = new Uint8Array(len), p = 0; list.forEach(function (a) { o.set(a, p); p += a.length; }); return o; }
  function str(b) { if (typeof b === 'string') b = enc.encode(b); return cat([u32(b.length), b]); }
  function mpint(b) { var i = 0; while (i < b.length - 1 && b[i] === 0) i++; b = b.subarray(i); if (b[0] & 0x80) b = cat([new Uint8Array([0]), b]); return str(b); }
  function jb(s) { return ui.b64urlDecode(s); }
  var SSH_EC = { 'P-256': ['ecdsa-sha2-nistp256', 'nistp256'], 'P-384': ['ecdsa-sha2-nistp384', 'nistp384'], 'P-521': ['ecdsa-sha2-nistp521', 'nistp521'] };

  function sshParts(jwk) {
    if (jwk.kty === 'OKP') {
      var x = jb(jwk.x);
      return { name: 'ssh-ed25519', pubBlob: cat([str('ssh-ed25519'), str(x)]), privBody: cat([str('ssh-ed25519'), str(x), str(cat([jb(jwk.d), x]))]) };
    }
    if (jwk.kty === 'RSA') {
      return { name: 'ssh-rsa', pubBlob: cat([str('ssh-rsa'), mpint(jb(jwk.e)), mpint(jb(jwk.n))]),
        privBody: cat([str('ssh-rsa'), mpint(jb(jwk.n)), mpint(jb(jwk.e)), mpint(jb(jwk.d)), mpint(jb(jwk.qi)), mpint(jb(jwk.p)), mpint(jb(jwk.q))]) };
    }
    var n = SSH_EC[jwk.crv], Q = cat([new Uint8Array([4]), jb(jwk.x), jb(jwk.y)]);
    return { name: n[0], pubBlob: cat([str(n[0]), str(n[1]), str(Q)]), privBody: cat([str(n[0]), str(n[1]), str(Q), mpint(jb(jwk.d))]) };
  }
  function opensshPrivate(parts, cmt) {
    var check = ui.rand(4);
    var sec = cat([check, check, parts.privBody, str(cmt)]);
    var pad = []; for (var i = 1; (sec.length + pad.length) % 8; i++) pad.push(i);
    sec = cat([sec, new Uint8Array(pad)]);
    var blob = cat([enc.encode('openssh-key-v1\0'), str('none'), str('none'), str(''), u32(1), str(parts.pubBlob), str(sec)]);
    return '-----BEGIN OPENSSH PRIVATE KEY-----\n' + ui.b64(blob).replace(/(.{70})/g, '$1\n').replace(/\n$/, '') + '\n-----END OPENSSH PRIVATE KEY-----\n';
  }

  function run() {
    rsaBits.el.hidden = type.value !== 'rsa'; curve.el.hidden = type.value !== 'ecdsa';
    var params = type.value === 'ed25519' ? { name: 'Ed25519' }
      : type.value === 'rsa' ? { name: 'RSASSA-PKCS1-v1_5', modulusLength: +rsaBits.value, publicExponent: new Uint8Array([1, 0, 1]), hash: 'SHA-256' }
      : { name: 'ECDSA', namedCurve: curve.value };
    priv.set(''); pub.set(''); priv.setStatus(type.value === 'rsa' && +rsaBits.value >= 4096 ? 'Generating… large RSA keys can take a few seconds' : 'Generating…');
    crypto.subtle.generateKey(params, true, ['sign', 'verify']).then(function (kp) {
      return Promise.all([crypto.subtle.exportKey('jwk', kp.privateKey), crypto.subtle.exportKey('pkcs8', kp.privateKey), crypto.subtle.exportKey('spki', kp.publicKey)]);
    }).then(function (r) {
      var jwk = r[0], parts = sshParts(jwk);
      return crypto.subtle.digest('SHA-256', parts.pubBlob).then(function (fp) {
        var fingerprint = 'SHA256:' + ui.b64(fp).replace(/=+$/, '');
        if (fmt.value === 'ssh') {
          priv.set(opensshPrivate(parts, comment.value));
          pub.set(parts.name + ' ' + ui.b64(parts.pubBlob) + (comment.value ? ' ' + comment.value : ''));
        } else if (fmt.value === 'pem') {
          priv.set(ui.pem('PRIVATE KEY', r[1])); pub.set(ui.pem('PUBLIC KEY', r[2]));
        } else {
          var pubJwk = Object.assign({}, jwk); ['d', 'p', 'q', 'dp', 'dq', 'qi'].forEach(function (k) { delete pubJwk[k]; }); delete pubJwk.key_ops; delete pubJwk.ext;
          var privJwk = Object.assign({}, jwk); delete privJwk.key_ops; delete privJwk.ext;
          priv.set(JSON.stringify(privJwk, null, 2)); pub.set(JSON.stringify(pubJwk, null, 2));
        }
        priv.setStatus('<span class="ok">✓ Generated on this device</span>');
        pub.setStatus(fingerprint);
      });
    }).catch(function (e) {
      priv.setStatus('<span class="err">' + (type.value === 'ed25519' ? 'This browser cannot generate Ed25519 keys yet — update it, or choose ECDSA/RSA' : ui.esc(e.message)) + '</span>');
    });
    tip.innerHTML = '<h4>Using the keys</h4>' + (fmt.value === 'ssh'
      ? 'Save the private key as <code>~/.ssh/id_' + type.value + '</code> and run <code>chmod 600</code> on it. Add the public key to GitHub (Settings → SSH keys) or to <code>~/.ssh/authorized_keys</code> on a server. The private key is unencrypted — add a passphrase with <code>ssh-keygen -p -f ~/.ssh/id_' + type.value + '</code>.'
      : fmt.value === 'pem' ? 'PKCS#8 private key and SPKI public key — the format OpenSSL, Node.js, Java and most JWT libraries expect.'
      : 'JSON Web Keys — for JWKS endpoints and JOSE libraries. Publish only the public JWK.');
  }
  run();
});
