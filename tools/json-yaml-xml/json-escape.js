/* JSON Escape / Unescape — text ⇄ JSON string literal. */
D88.defineTool('json-escape', function (kit) {
  var mode = kit.seg([{ value: 'esc', label: 'Escape' }, { value: 'unesc', label: 'Unescape' }], 'esc', function () { labels(); run(); }, 'Direction');
  var quotes = kit.check('Wrap in double quotes', true, run);
  var ascii = kit.check('Escape non-ASCII as \\uXXXX', false, run);
  var swapBtn = kit.button('Swap', 'swap', function () { var o = output.get(); mode.set(mode.value === 'esc' ? 'unesc' : 'esc', true); labels(); input.set(o); run(); }, 'ghost');
  kit.add(kit.toolbar(mode, kit.divider(), quotes, ascii, kit.spacer(), swapBtn));

  var input = kit.editor({ title: 'Text', placeholder: 'Line one\n\tIndented "quoted" — line two', wrap: true, onInput: run });
  var output = kit.editor({ title: 'JSON string', readonly: true, wrap: true, downloadName: 'string.json' });
  kit.add(kit.panes(input, output));
  input.focus();

  function labels() {
    var e = mode.value === 'esc';
    quotes.el.hidden = !e; ascii.el.hidden = !e;
    input.head.querySelector('.pane__title').textContent = e ? 'Text' : 'JSON string';
    output.head.querySelector('.pane__title').textContent = e ? 'JSON string' : 'Text';
  }
  function run() {
    var src = input.get();
    if (!src) { output.set(''); output.setStatus(''); return; }
    if (mode.value === 'esc') {
      var s = JSON.stringify(src);
      if (ascii.value) s = s.replace(/[\u007f-￿]/g, function (c) { return '\\u' + c.charCodeAt(0).toString(16).padStart(4, '0'); });
      output.set(quotes.value ? s : s.slice(1, -1)); output.setStatus('');
      return;
    }
    var t = src.trim();
    if (!(t[0] === '"' && t[t.length - 1] === '"')) t = '"' + t.replace(/(^|[^\\])"/g, '$1\\"') + '"';
    try { var v = JSON.parse(t); output.set(typeof v === 'string' ? v : JSON.stringify(v, null, 2)); output.setStatus('<span class="ok">✓ Valid string literal</span>'); }
    catch (e) { output.set(''); output.setStatus('<span class="err">Not a valid JSON string: ' + kit.ui.esc(e.message) + '</span>'); }
  }
  labels();
});
