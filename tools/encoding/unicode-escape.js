/* Unicode Escape Converter — text ⇄ \u escapes, \u{…}, U+ code points, HTML/CSS/Python forms. */
D88.defineTool('unicode-escape', function (kit) {
  var mode = kit.seg([{ value: 'encode', label: 'Text → Escapes' }, { value: 'decode', label: 'Escapes → Text' }], 'encode', function () { labels(); run(); }, 'Direction');
  var style = kit.select('Style', [
    { value: 'js', label: '\\uXXXX (JavaScript, JSON, Java)' },
    { value: 'es6', label: '\\u{XXXXX} (modern JS, Rust, Swift)' },
    { value: 'py', label: '\\uXXXX / \\UXXXXXXXX (Python, C)' },
    { value: 'uplus', label: 'U+XXXX (code points)' },
    { value: 'html', label: '&#xXXXX; (HTML)' },
    { value: 'css', label: '\\XXXX (CSS)' }
  ], 'js', run);
  var ascii = kit.check('Escape ASCII too', false, run);
  var swapBtn = kit.button('Swap', 'swap', function () { var o = output.get(); mode.set(mode.value === 'encode' ? 'decode' : 'encode', true); labels(); input.set(o); run(); }, 'ghost');
  kit.add(kit.toolbar(mode, kit.divider(), style, ascii, kit.spacer(), swapBtn));

  var input = kit.editor({ title: 'Text', placeholder: 'Bengaluru → ಬೆಂಗಳೂರು 🚀', wrap: true, onInput: run });
  var output = kit.editor({ title: 'Escaped', readonly: true, wrap: true, downloadName: 'escaped.txt' });
  kit.add(kit.panes(input, output));
  input.focus();

  function hex(n, w) { return n.toString(16).toUpperCase().padStart(w, '0'); }
  function labels() {
    var enc = mode.value === 'encode';
    style.el.hidden = !enc; ascii.el.hidden = !enc;
    input.head.querySelector('.pane__title').textContent = enc ? 'Text' : 'Escaped text';
    output.head.querySelector('.pane__title').textContent = enc ? 'Escaped' : 'Text';
    input.textarea.placeholder = enc ? 'Bengaluru → ಬೆಂಗಳೂರು 🚀' : 'Any mix: \\u0048\\u{1F680} U+00E9 &#x20B9; &#8377; \\U0001F600';
  }
  function encode(s) {
    var out = [], st = style.value;
    for (var ch of s) {
      var cp = ch.codePointAt(0);
      if (!ascii.value && cp >= 0x20 && cp < 0x7f && st !== 'uplus') { out.push(ch); continue; }
      if (st === 'js') { for (var i = 0; i < ch.length; i++) out.push('\\u' + hex(ch.charCodeAt(i), 4)); }
      else if (st === 'es6') out.push('\\u{' + hex(cp, 1) + '}');
      else if (st === 'py') out.push(cp > 0xFFFF ? '\\U' + hex(cp, 8) : '\\u' + hex(cp, 4));
      else if (st === 'uplus') out.push('U+' + hex(cp, 4));
      else if (st === 'html') out.push('&#x' + hex(cp, 1) + ';');
      else out.push('\\' + hex(cp, 1) + ' ');
    }
    return st === 'uplus' ? out.join(' ') : out.join('');
  }
  function decode(s) {
    return s
      .replace(/\\u\{([0-9a-f]{1,6})\}/gi, function (_, h) { return String.fromCodePoint(parseInt(h, 16)); })
      .replace(/\\U([0-9a-f]{8})/g, function (_, h) { return String.fromCodePoint(parseInt(h, 16)); })
      .replace(/(?:\\u[0-9a-f]{4})+/gi, function (m) { return m.split('\\u').slice(1).map(function (h) { return String.fromCharCode(parseInt(h, 16)); }).join(''); })
      .replace(/U\+([0-9a-f]{4,6})\s?/gi, function (_, h) { return String.fromCodePoint(parseInt(h, 16)); })
      .replace(/&#x([0-9a-f]+);/gi, function (_, h) { return String.fromCodePoint(parseInt(h, 16)); })
      .replace(/&#(\d+);/g, function (_, d) { return String.fromCodePoint(parseInt(d, 10)); })
      .replace(/\\x([0-9a-f]{2})/gi, function (_, h) { return String.fromCharCode(parseInt(h, 16)); });
  }
  function run() {
    var src = input.get();
    if (!src) { output.set(''); output.setStatus(''); return; }
    try { output.set(mode.value === 'encode' ? encode(src) : decode(src)); output.setStatus(''); }
    catch (e) { output.set(''); output.setStatus('<span class="err">Invalid code point — above U+10FFFF</span>'); }
  }
  labels();
});
