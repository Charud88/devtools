/* Regex Match Extractor — pull every match or one capture group into a list. */
D88.defineTool('regex-extractor', function (kit) {
  var pb = kit.patternBar({ pattern: '[\\w.+-]+@[\\w-]+\\.[\\w.]+', flags: 'gi', onInput: run });
  var presets = kit.select('Extract', [
    { value: '', label: 'Common extracts…' },
    { value: '[\\w.+-]+@[\\w-]+\\.[\\w.]+', label: 'Email addresses' },
    { value: 'https?:\\/\\/[^\\s"\'<>)]+', label: 'URLs' },
    { value: '\\b(?:\\d{1,3}\\.){3}\\d{1,3}\\b', label: 'IPv4 addresses' },
    { value: '-?\\d+(?:\\.\\d+)?', label: 'Numbers' },
    { value: '#[A-Za-z]\\w*', label: 'Hashtags' },
    { value: '\\b[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}\\b', label: 'UUIDs' },
    { value: '\\b[A-Z][A-Z0-9]+-\\d+\\b', label: 'Ticket IDs (ABC-123)' }
  ], '', function (v) { if (v) { pb.set(v, 'gi'); run(); } });
  kit.add(kit.toolbar(pb, presets));

  var group = kit.field({ label: 'Group', type: 'number', value: '0', width: '72px', min: 0, onInput: run });
  var unique = kit.check('Unique', true, run);
  var sort = kit.check('Sort A–Z', false, run);
  var fmt = kit.seg([{ value: 'lines', label: 'Lines' }, { value: 'json', label: 'JSON' }, { value: 'csv', label: 'Comma-separated' }], 'lines', run, 'Output');
  kit.add(kit.row(group, unique, sort, kit.spacer(), fmt));

  var input = kit.editor({ title: 'Source text', placeholder: 'Paste logs, emails, HTML, anything…', wrap: true, onInput: kit.ui.debounce(run, 100) });
  var output = kit.editor({ title: 'Extracted', readonly: true, wrap: true, downloadName: 'extracted.txt' });
  kit.add(kit.panes(input, output));
  input.focus();

  function run() {
    var src = input.get();
    var r = pb.parse(true);
    if (r.error) { output.set(''); output.setStatus('<span class="err">' + kit.ui.esc(r.error) + '</span>'); return; }
    if (!src || !r.re) { output.set(''); output.setStatus(''); return; }
    var g = Math.max(0, parseInt(group.value, 10) || 0), items = [], m, n = 0;
    while ((m = r.re.exec(src)) && n++ < 100000) {
      if (m[0] === '') r.re.lastIndex++;
      if (g >= m.length) { output.set(''); output.setStatus('<span class="err">The pattern has only ' + (m.length - 1) + ' capture group(s)</span>'); return; }
      if (m[g] != null) items.push(m[g]);
    }
    var total = items.length;
    if (unique.value) items = items.filter(function (x, i, a) { return a.indexOf(x) === i; });
    if (sort.value) items.sort(function (a, b) { return a.localeCompare(b); });
    output.set(fmt.value === 'json' ? JSON.stringify(items, null, 2) : items.join(fmt.value === 'csv' ? ', ' : '\n'));
    output.setStatus(total ? '<span class="ok">' + total + ' found' + (unique.value ? ' · ' + items.length + ' unique' : '') + '</span>' : '<span class="err">No matches</span>');
  }
});
