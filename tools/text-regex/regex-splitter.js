/* Regex Splitter — split text on a regular expression into a clean list. */
D88.defineTool('regex-splitter', function (kit) {
  var pb = kit.patternBar({ pattern: '[,;]\\s*|\\s+and\\s+', flags: 'i', placeholder: 'Delimiter as a regex, e.g. [,;]\\s*', onInput: run });
  var presets = kit.select('Preset', [
    { value: '', label: 'Choose a preset…' },
    { value: '[,;]\\s*', label: 'Comma or semicolon' },
    { value: '\\s+', label: 'Any whitespace' },
    { value: '\\r?\\n', label: 'New lines' },
    { value: '\\|', label: 'Pipe |' },
    { value: '\\t', label: 'Tab' },
    { value: '(?<=[.!?])\\s+', label: 'Sentences' }
  ], '', function (v) { if (v) { pb.set(v, ''); run(); } });
  kit.add(kit.toolbar(pb, presets));

  var trim = kit.check('Trim items', true, run);
  var dropEmpty = kit.check('Remove empty items', true, run);
  var unique = kit.check('Unique only', false, run);
  var fmt = kit.seg([{ value: 'lines', label: 'Lines' }, { value: 'json', label: 'JSON array' }, { value: 'csv', label: 'CSV' }], 'lines', run, 'Output format');
  kit.add(kit.row(trim, dropEmpty, unique, kit.spacer(), fmt));

  var input = kit.editor({ title: 'Text to split', placeholder: 'apples, pears; plums and cherries', wrap: true, onInput: run });
  var output = kit.editor({ title: 'Items', readonly: true, wrap: true, downloadName: function () { return fmt.value === 'json' ? 'items.json' : fmt.value === 'csv' ? 'items.csv' : 'items.txt'; } });
  kit.add(kit.panes(input, output));
  input.focus();

  function run() {
    var src = input.get();
    var r = pb.parse(false);
    if (r.error) { output.set(''); output.setStatus('<span class="err">' + kit.ui.esc(r.error) + '</span>'); return; }
    if (!src) { output.set(''); output.setStatus(''); return; }
    var items = r.re ? src.split(r.re) : [src];
    items = items.filter(function (x) { return x !== undefined; });
    if (trim.value) items = items.map(function (x) { return x.trim(); });
    if (dropEmpty.value) items = items.filter(function (x) { return x !== ''; });
    if (unique.value) items = items.filter(function (x, i, a) { return a.indexOf(x) === i; });
    var out = fmt.value === 'json' ? JSON.stringify(items, null, 2)
      : fmt.value === 'csv' ? items.map(function (x) { return /[",\n]/.test(x) ? '"' + x.replace(/"/g, '""') + '"' : x; }).join(',')
      : items.join('\n');
    output.set(out);
    output.setStatus('<span class="ok">' + items.length + (items.length === 1 ? ' item' : ' items') + '</span>');
  }
  run();
});
