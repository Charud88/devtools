/* Text ⇄ Bytes — UTF-8 bytes as hex, binary, octal or decimal, and back. */
D88.defineTool('text-bytes', function (kit) {
  var ui = kit.ui;
  var mode = kit.seg([{ value: 'encode', label: 'Text → Bytes' }, { value: 'decode', label: 'Bytes → Text' }], 'encode', function () { labels(); run(); }, 'Direction');
  var base = kit.seg([{ value: '16', label: 'Hex' }, { value: '2', label: 'Binary' }, { value: '8', label: 'Octal' }, { value: '10', label: 'Decimal' }], '16', run, 'Number base');
  var sep = kit.select('Separator', [{ value: ' ', label: 'Space' }, { value: '', label: 'None' }, { value: ', ', label: 'Comma' }, { value: '\n', label: 'New line' }], ' ', run);
  var prefix = kit.check('Prefix (0x / 0b / 0o)', false, run);
  var upper = kit.check('Uppercase hex', false, run);
  var swapBtn = kit.button('Swap', 'swap', function () { var o = output.get(); mode.set(mode.value === 'encode' ? 'decode' : 'encode', true); labels(); input.set(o); run(); }, 'ghost');
  kit.add(kit.toolbar(mode, kit.divider(), base, kit.spacer(), swapBtn), kit.row(sep, prefix, upper));

  var input = kit.editor({ title: 'Text', placeholder: 'Hello ₹', wrap: true, onInput: run });
  var output = kit.editor({ title: 'Bytes', readonly: true, wrap: true, downloadName: 'bytes.txt' });
  kit.add(kit.panes(input, output));
  input.focus();

  var PFX = { 16: '0x', 2: '0b', 8: '0o', 10: '' };
  var WIDTH = { 16: 2, 2: 8, 8: 3, 10: 0 };
  function labels() {
    var enc = mode.value === 'encode';
    input.head.querySelector('.pane__title').textContent = enc ? 'Text' : 'Bytes';
    output.head.querySelector('.pane__title').textContent = enc ? 'Bytes' : 'Text';
    sep.el.hidden = !enc; prefix.el.hidden = !enc; upper.el.hidden = !enc;
    input.textarea.placeholder = enc ? 'Hello ₹' : 'e.g. 48 65 6c 6c 6f — separators and 0x prefixes are ignored';
  }
  function run() {
    var src = input.get(), b = +base.value;
    if (!src) { output.set(''); output.setStatus(''); return; }
    if (mode.value === 'encode') {
      var bytes = new TextEncoder().encode(src);
      var out = Array.prototype.map.call(bytes, function (x) {
        var s = x.toString(b); if (WIDTH[b]) s = s.padStart(WIDTH[b], '0');
        if (b === 16 && upper.value) s = s.toUpperCase();
        return (prefix.value ? PFX[b] : '') + s;
      }).join(sep.value);
      output.set(out);
      output.setStatus('<span class="ok">' + bytes.length + (bytes.length === 1 ? ' byte' : ' bytes') + '</span>');
      return;
    }
    try {
      var tokens = src.replace(/0x|0b|0o|\\x/gi, ' ').split(/[\s,;:]+/).filter(Boolean);
      if (b === 16 && tokens.length === 1 && tokens[0].length > 2) tokens = tokens[0].match(/.{1,2}/g);
      if (b === 2 && tokens.length === 1 && tokens[0].length > 8) tokens = tokens[0].match(/.{1,8}/g);
      var valid = { 16: /^[0-9a-f]{1,2}$/i, 2: /^[01]{1,8}$/, 8: /^[0-7]{1,3}$/, 10: /^\d{1,3}$/ }[b];
      var arr = tokens.map(function (t) {
        if (!valid.test(t)) throw new Error('“' + t + '” is not a valid ' + { 16: 'hex', 2: 'binary', 8: 'octal', 10: 'decimal' }[b] + ' byte');
        var v = parseInt(t, b); if (v > 255) throw new Error('“' + t + '” is larger than one byte (255)'); return v;
      });
      var text = new TextDecoder('utf-8', { fatal: false }).decode(new Uint8Array(arr));
      output.set(text);
      output.setStatus(text.indexOf('�') !== -1 ? '<span class="err">Some bytes are not valid UTF-8 (shown as �)</span>' : '<span class="ok">' + arr.length + ' bytes decoded</span>');
    } catch (e) { output.set(''); output.setStatus('<span class="err">' + ui.esc(e.message) + '</span>'); }
  }
  labels();
});
