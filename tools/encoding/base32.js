/* Base32 Encode / Decode — RFC 4648 standard and extended-hex alphabets. */
D88.defineTool('base32', function (kit) {
  var ALPHA = { std: 'ABCDEFGHIJKLMNOPQRSTUVWXYZ234567', hex: '0123456789ABCDEFGHIJKLMNOPQRSTUV' };
  var mode = kit.seg([{ value: 'encode', label: 'Encode' }, { value: 'decode', label: 'Decode' }], 'encode', function () { labels(); run(); }, 'Direction');
  var alpha = kit.seg([{ value: 'std', label: 'Standard (A–Z 2–7)' }, { value: 'hex', label: 'Base32hex (0–9 A–V)' }], 'std', run, 'Alphabet');
  var pad = kit.check('Padding (=)', true, run);
  var swapBtn = kit.button('Swap', 'swap', function () { var o = output.get(); mode.set(mode.value === 'encode' ? 'decode' : 'encode', true); labels(); input.set(o); run(); }, 'ghost');
  kit.add(kit.toolbar(mode, kit.divider(), alpha, pad, kit.spacer(), swapBtn));

  var input = kit.editor({ title: 'Text', placeholder: 'Text to encode — e.g. a TOTP secret seed', wrap: true, onInput: run });
  var output = kit.editor({ title: 'Base32', readonly: true, wrap: true, downloadName: 'base32.txt' });
  kit.add(kit.panes(input, output));
  input.focus();

  function labels() {
    var enc = mode.value === 'encode';
    input.head.querySelector('.pane__title').textContent = enc ? 'Text' : 'Base32';
    output.head.querySelector('.pane__title').textContent = enc ? 'Base32' : 'Decoded';
    pad.el.hidden = !enc;
  }
  function encode(bytes) {
    var A = ALPHA[alpha.value], out = '', bits = 0, val = 0;
    for (var i = 0; i < bytes.length; i++) {
      val = (val << 8) | bytes[i]; bits += 8;
      while (bits >= 5) { out += A[(val >>> (bits - 5)) & 31]; bits -= 5; }
    }
    if (bits > 0) out += A[(val << (5 - bits)) & 31];
    if (pad.value) while (out.length % 8) out += '=';
    return out;
  }
  function decode(s) {
    var A = ALPHA[alpha.value], clean = s.toUpperCase().replace(/[\s=-]/g, ''), out = [], bits = 0, val = 0;
    for (var i = 0; i < clean.length; i++) {
      var idx = A.indexOf(clean[i]);
      if (idx === -1) throw new Error('“' + clean[i] + '” is not in the ' + (alpha.value === 'std' ? 'standard' : 'Base32hex') + ' alphabet');
      val = (val << 5) | idx; bits += 5;
      if (bits >= 8) { out.push((val >>> (bits - 8)) & 255); bits -= 8; }
    }
    return new Uint8Array(out);
  }
  function run() {
    var src = input.get();
    if (!src) { output.set(''); output.setStatus(''); return; }
    try {
      if (mode.value === 'encode') { output.set(encode(new TextEncoder().encode(src))); output.setStatus(''); }
      else {
        var b = decode(src), t;
        try { t = new TextDecoder('utf-8', { fatal: true }).decode(b); output.set(t); output.setStatus('<span class="ok">' + b.length + ' bytes · UTF-8 text</span>'); }
        catch (e) { output.set(Array.prototype.map.call(b, function (x) { return x.toString(16).padStart(2, '0'); }).join(' ')); output.setStatus('<span class="ok">' + b.length + ' bytes · binary, shown as hex</span>'); }
      }
    } catch (e) { output.set(''); output.setStatus('<span class="err">' + kit.ui.esc(e.message) + '</span>'); }
  }
  labels();
});
