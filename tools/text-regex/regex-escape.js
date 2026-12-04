/* Regex Escape — make text match literally, or reverse it. */
D88.defineTool('regex-escape', function (kit) {
  var mode = kit.seg([{ value: 'escape', label: 'Escape' }, { value: 'unescape', label: 'Unescape' }], 'escape', run, 'Direction');
  var asString = kit.check('Also escape for a JS/JSON string literal (\\\\ → \\\\\\\\)', false, run);
  var perLine = kit.check('Each line separately, joined with |', false, run);
  kit.add(kit.toolbar(mode, kit.divider(), asString, perLine));

  var input = kit.editor({ title: 'Text', placeholder: 'e.g. price (USD): $1.50 + tax?', wrap: true, onInput: run });
  var output = kit.editor({ title: 'Escaped pattern', readonly: true, wrap: true, downloadName: 'pattern.txt' });
  kit.add(kit.panes(input, output));
  input.focus();

  var SPECIAL = /[.*+?^${}()|[\]\\\/-]/g;
  function run() {
    var src = input.get(), out;
    var esc = mode.value === 'escape';
    output.head.querySelector('.pane__title').textContent = esc ? 'Escaped pattern' : 'Plain text';
    perLine.el.hidden = !esc;
    if (esc) {
      var parts = perLine.value ? src.split('\n').filter(function (l) { return l !== ''; }) : [src];
      out = parts.map(function (p) { return p.replace(SPECIAL, '\\$&'); }).join(perLine.value ? '|' : '');
      if (asString.value) out = out.replace(/\\/g, '\\\\').replace(/"/g, '\\"');
    } else {
      out = src;
      if (asString.value) out = out.replace(/\\\\/g, '\\');
      out = out.replace(/\\([.*+?^${}()|[\]\\\/-])/g, '$1');
    }
    output.set(out);
    if (src && esc) {
      try { new RegExp(asString.value ? out.replace(/\\\\/g, '\\') : out); output.setStatus('<span class="ok">✓ Valid pattern</span>'); }
      catch (e) { output.setStatus('<span class="err">' + kit.ui.esc(e.message) + '</span>'); }
    } else output.setStatus('');
  }
});
