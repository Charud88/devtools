/* SQL Formatter — format or minify SQL for many dialects (vendor/sql-formatter). */
D88.defineTool('sql-formatter', function (kit) {
  var ui = kit.ui;
  var mode = kit.seg([{ value: 'format', label: 'Format' }, { value: 'minify', label: 'Minify' }], 'format', run, 'Action');
  var dialect = kit.select('Dialect', [
    ['sql', 'Standard SQL'], ['postgresql', 'PostgreSQL'], ['mysql', 'MySQL'], ['mariadb', 'MariaDB'], ['tsql', 'SQL Server (T-SQL)'], ['plsql', 'Oracle PL/SQL'],
    ['sqlite', 'SQLite'], ['bigquery', 'BigQuery'], ['snowflake', 'Snowflake'], ['redshift', 'Redshift'], ['spark', 'Spark SQL'], ['trino', 'Trino / Presto'], ['db2', 'Db2'], ['clickhouse', 'ClickHouse'], ['duckdb', 'DuckDB']
  ].map(function (d) { return { value: d[0], label: d[1] }; }), 'postgresql', run);
  var kwCase = kit.select('Keywords', [{ value: 'upper', label: 'UPPERCASE' }, { value: 'lower', label: 'lowercase' }, { value: 'preserve', label: 'As typed' }], 'upper', run);
  var indent = kit.select('Indent', [{ value: '2', label: '2 spaces' }, { value: '4', label: '4 spaces' }, { value: 'tab', label: 'Tabs' }], '2', run);
  var sample = kit.button('Sample', 'file', function () {
    input.set("select o.id, o.created_at, c.name as customer, sum(i.qty * i.price) as total from orders o join customers c on c.id = o.customer_id left join order_items i on i.order_id = o.id where o.status in ('open','paid') and o.created_at >= now() - interval '30 days' group by o.id, c.name having sum(i.qty * i.price) > 1000 order by total desc limit 50;");
    run();
  }, 'ghost');
  kit.add(kit.toolbar(mode, kit.divider(), dialect, kwCase, indent, kit.spacer(), sample));

  var input = kit.editor({ title: 'SQL', placeholder: 'Paste a query, or drop a .sql file.', accept: '.sql,text/plain', onInput: ui.debounce(run, 200) });
  var output = kit.editor({ title: 'Formatted', readonly: true, downloadName: 'query.sql' });
  kit.add(kit.panes(input, output));
  input.focus();

  function minify(sql) {
    // Remove comments and collapse whitespace outside string literals and quoted identifiers.
    var out = '', i = 0, n = sql.length;
    while (i < n) {
      var c = sql[i], d = sql[i + 1];
      if (c === "'" || c === '"' || c === '`') { var q = c, j = i + 1; while (j < n && !(sql[j] === q && sql[j + 1] !== q)) { if (sql[j] === q) j++; j++; } out += sql.slice(i, j + 1); i = j + 1; continue; }
      if (c === '-' && d === '-') { while (i < n && sql[i] !== '\n') i++; out += ' '; continue; }
      if (c === '/' && d === '*') { var e = sql.indexOf('*/', i + 2); i = e === -1 ? n : e + 2; out += ' '; continue; }
      if (/\s/.test(c)) { while (i < n && /\s/.test(sql[i])) i++; out += ' '; continue; }
      out += c; i++;
    }
    return out.replace(/\s*([(),;=<>+*\/-])\s*/g, '$1').replace(/\s+/g, ' ').trim();
  }
  function run() {
    var src = input.get();
    output.head.querySelector('.pane__title').textContent = mode.value === 'minify' ? 'Minified' : 'Formatted';
    if (!src.trim()) { output.set(''); output.setStatus(''); return; }
    try {
      if (mode.value === 'minify') { var m = minify(src); output.set(m); output.setStatus('<span class="ok">' + src.length + ' → ' + m.length + ' characters</span>'); return; }
      var res = sqlFormatter.format(src, { language: dialect.value, keywordCase: kwCase.value, tabWidth: indent.value === 'tab' ? 2 : +indent.value, useTabs: indent.value === 'tab', linesBetweenQueries: 2 });
      output.set(res); output.setStatus('<span class="ok">✓ Formatted as ' + ui.esc(dialect.input.selectedOptions[0].textContent) + '</span>');
    } catch (e) { output.set(''); output.setStatus('<span class="err">' + ui.esc(e.message.split('\n')[0]) + '</span>'); }
  }
});
