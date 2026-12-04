/* URL Encode / Decode — component, full URL or form encoding. */
D88.defineTool('url-codec', function (kit) {
  var mode = kit.seg([{ value: 'encode', label: 'Encode' }, { value: 'decode', label: 'Decode' }], 'encode', function () { labels(); run(); }, 'Direction');
  var kind = kit.seg([
    { value: 'component', label: 'Component', title: 'encodeURIComponent — for a single query value or path segment' },
    { value: 'full', label: 'Full URL', title: 'encodeURI — keeps : / ? & = # intact' },
    { value: 'form', label: 'Form (+ for spaces)', title: 'application/x-www-form-urlencoded' }
  ], 'component', run, 'Encoding type');
  var perLine = kit.check('Each line separately', false, run);
  var swapBtn = kit.button('Swap', 'swap', function () { var o = output.get(); mode.set(mode.value === 'encode' ? 'decode' : 'encode', true); labels(); input.set(o); run(); }, 'ghost');
  kit.add(kit.toolbar(mode, kit.divider(), kind, perLine, kit.spacer(), swapBtn));

  var input = kit.editor({ title: 'Text to encode', placeholder: 'name=Priya Sharma & team/role: dev?', wrap: true, onInput: run });
  var output = kit.editor({ title: 'Encoded', readonly: true, wrap: true, downloadName: 'url.txt' });
  kit.add(kit.panes(input, output));
  kit.key('mod+enter', function () { swapBtn.click(); });
  input.focus();

  function labels() {
    var enc = mode.value === 'encode';
    input.head.querySelector('.pane__title').textContent = enc ? 'Text to encode' : 'Encoded text';
    output.head.querySelector('.pane__title').textContent = enc ? 'Encoded' : 'Decoded';
  }
  function one(s) {
    if (mode.value === 'encode') {
      if (kind.value === 'full') return encodeURI(s);
      var e = encodeURIComponent(s).replace(/[!'()*]/g, function (c) { return '%' + c.charCodeAt(0).toString(16).toUpperCase(); });
      return kind.value === 'form' ? e.replace(/%20/g, '+') : e;
    }
    if (kind.value === 'form') s = s.replace(/\+/g, ' ');
    return kind.value === 'full' ? decodeURI(s) : decodeURIComponent(s);
  }
  function run() {
    var src = input.get();
    if (!src) { output.set(''); output.setStatus(''); return; }
    try {
      output.set(perLine.value ? src.split('\n').map(one).join('\n') : one(src));
      output.setStatus('<span class="ok">' + (mode.value === 'encode' ? 'Encoded' : 'Decoded') + '</span>');
    } catch (e) {
      output.set('');
      output.setStatus('<span class="err">Malformed percent-encoding — check for a lone % or an incomplete %XX sequence</span>');
    }
  }
});
