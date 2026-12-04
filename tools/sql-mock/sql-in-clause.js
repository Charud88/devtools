/* SQL IN Clause Generator — turn a pasted list into a quoted IN (…) clause. */
D88.defineTool('sql-in-clause', function (kit) {
  var quote = kit.seg([{ value: 'auto', label: 'Auto' }, { value: 'str', label: "'Strings'" }, { value: 'num', label: 'Numbers' }], 'auto', run, 'Quoting');
  var col = kit.field({ label: 'Column', value: 'id', width: '140px', onInput: run });
  var neg = kit.check('NOT IN', false, run);
  var uniq = kit.check('Remove duplicates', true, run);
  var trim = kit.check('Trim', true, run);
  var perLine = kit.field({ label: 'Values per line', type: 'number', value: '10', width: '72px', min: 1, onInput: run });
  var chunk = kit.field({ label: 'Split every', type: 'number', value: '1000', width: '84px', min: 1, onInput: run });
  kit.add(kit.toolbar(quote, col, neg), kit.row(uniq, trim, perLine, chunk));

  var input = kit.editor({ title: 'Values (one per line, or comma/space/tab separated)', placeholder: 'ORD-1001\nORD-1002\nORD-1007', onInput: run });
  var output = kit.editor({ title: 'SQL', readonly: true, wrap: true, downloadName: 'in-clause.sql' });
  kit.add(kit.panes(input, output));
  input.focus();

  function run() {
    var src = input.get();
    var vals = src.split(/[\n,\t;]+/);
    if (vals.length === 1) vals = src.split(/\s+/);
    if (trim.value) vals = vals.map(function (v) { return v.trim().replace(/^['"]|['"]$/g, ''); });
    vals = vals.filter(function (v) { return v !== ''; });
    var total = vals.length;
    if (uniq.value) vals = vals.filter(function (v, i, a) { return a.indexOf(v) === i; });
    if (!vals.length) { output.set(''); output.setStatus(''); return; }
    var numeric = quote.value === 'num' || (quote.value === 'auto' && vals.every(function (v) { return /^-?\d+(\.\d+)?$/.test(v); }));
    var lits = vals.map(function (v) { return numeric ? v : "'" + v.replace(/'/g, "''") + "'"; });
    var per = Math.max(1, parseInt(perLine.value, 10) || 10), max = Math.max(1, parseInt(chunk.value, 10) || 1000);
    var parts = [];
    for (var s = 0; s < lits.length; s += max) {
      var group = lits.slice(s, s + max), lines = [];
      for (var i = 0; i < group.length; i += per) lines.push('  ' + group.slice(i, i + per).join(', '));
      parts.push((col.value || 'id') + (neg.value ? ' NOT IN (\n' : ' IN (\n') + lines.join(',\n') + '\n)');
    }
    output.set(parts.join(neg.value ? '\nAND ' : '\nOR '));
    output.setStatus('<span class="ok">' + vals.length + ' values' + (total !== vals.length ? ' (' + (total - vals.length) + ' duplicates removed)' : '') + (numeric ? ' · numeric' : ' · quoted') + (parts.length > 1 ? ' · split into ' + parts.length + ' lists (Oracle allows 1,000 per IN)' : '') + '</span>');
  }
});
