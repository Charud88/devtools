/* Digit88 DevTools — JWT signing and verification with the browser's Web Crypto API
   (written for this project, not third-party). Supports HS*, RS*, PS*, ES* and EdDSA (Ed25519). */
(function () {
  window.D88 = window.D88 || {};
  var ui = function () { return D88.ui; };
  var HASH = { 256: 'SHA-256', 384: 'SHA-384', 512: 'SHA-512' };

  function algParams(alg) {
    var m = /^(HS|RS|PS|ES)(256|384|512)$/.exec(alg);
    if (alg === 'EdDSA' || alg === 'Ed25519') return { kind: 'ed', imp: { name: 'Ed25519' }, sig: { name: 'Ed25519' } };
    if (!m) throw new Error('Unsupported algorithm “' + alg + '”');
    var hash = HASH[m[2]];
    if (m[1] === 'HS') return { kind: 'hmac', imp: { name: 'HMAC', hash: hash }, sig: { name: 'HMAC' } };
    if (m[1] === 'RS') return { kind: 'rsa', imp: { name: 'RSASSA-PKCS1-v1_5', hash: hash }, sig: { name: 'RSASSA-PKCS1-v1_5' } };
    if (m[1] === 'PS') return { kind: 'rsa', imp: { name: 'RSA-PSS', hash: hash }, sig: { name: 'RSA-PSS', saltLength: +m[2] / 8 } };
    var curve = { 256: 'P-256', 384: 'P-384', 512: 'P-521' }[m[2]];
    return { kind: 'ec', imp: { name: 'ECDSA', namedCurve: curve }, sig: { name: 'ECDSA', hash: hash } };
  }

  /* key: for HMAC a secret string (or base64url with secretIsB64); otherwise PEM or a JWK JSON string. */
  function importKey(alg, key, usage, secretIsB64) {
    var p = algParams(alg);
    if (p.kind === 'hmac') {
      var raw = secretIsB64 ? ui().b64urlDecode(key.trim()) : new TextEncoder().encode(key);
      if (!raw.length) return Promise.reject(new Error('Enter the shared secret'));
      return crypto.subtle.importKey('raw', raw, p.imp, false, [usage]).then(function (k) { return { key: k, p: p }; });
    }
    var t = key.trim();
    if (!t) return Promise.reject(new Error('Enter a ' + (usage === 'sign' ? 'private' : 'public') + ' key (PEM or JWK)'));
    var fmt, data;
    if (t[0] === '{') { fmt = 'jwk'; data = JSON.parse(t); }
    else {
      if (/BEGIN RSA PRIVATE KEY|BEGIN EC PRIVATE KEY/.test(t)) return Promise.reject(new Error('This is a PKCS#1/SEC1 key. Convert it to PKCS#8: openssl pkcs8 -topk8 -nocrypt -in key.pem'));
      if (/BEGIN RSA PUBLIC KEY/.test(t)) return Promise.reject(new Error('This is a PKCS#1 public key. Convert it: openssl rsa -RSAPublicKey_in -in key.pem -pubout'));
      if (/BEGIN CERTIFICATE/.test(t)) return Promise.reject(new Error('Paste the public key, not the certificate: openssl x509 -pubkey -noout -in cert.pem'));
      fmt = /PRIVATE KEY/.test(t) ? 'pkcs8' : 'spki';
      if ((usage === 'sign') !== (fmt === 'pkcs8')) return Promise.reject(new Error(usage === 'sign' ? 'Signing needs a PRIVATE key' : 'Verifying needs the PUBLIC key'));
      data = ui().unpem(t);
    }
    return crypto.subtle.importKey(fmt, data, p.imp, false, [usage]).then(function (k) { return { key: k, p: p }; });
  }

  function sign(header, payload, key, secretIsB64) {
    var enc = new TextEncoder();
    var input = ui().b64url(enc.encode(JSON.stringify(header))) + '.' + ui().b64url(enc.encode(JSON.stringify(payload)));
    return importKey(header.alg, key, 'sign', secretIsB64).then(function (k) {
      return crypto.subtle.sign(k.p.sig, k.key, enc.encode(input));
    }).then(function (sig) { return input + '.' + ui().b64url(sig); });
  }

  function verify(token, key, secretIsB64) {
    var parts = token.split('.'), header = JSON.parse(new TextDecoder().decode(ui().b64urlDecode(parts[0])));
    if (header.alg === 'none') return Promise.resolve(false);
    return importKey(header.alg, key, 'verify', secretIsB64).then(function (k) {
      return crypto.subtle.verify(k.p.sig, k.key, ui().b64urlDecode(parts[2]), new TextEncoder().encode(parts[0] + '.' + parts[1]));
    });
  }

  D88.jwt = { sign: sign, verify: verify, algParams: algParams,
    algs: ['HS256', 'HS384', 'HS512', 'RS256', 'RS384', 'RS512', 'PS256', 'PS384', 'PS512', 'ES256', 'ES384', 'ES512', 'EdDSA'] };
})();
