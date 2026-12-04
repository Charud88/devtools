/* SQL INSERT Generator — INSERT (and CREATE TABLE) statements from CSV or JSON. */
D88.defineTool('sql-insert', function (kit) {
  var ui = kit.ui;
  var src = kit.seg([{ value: 'csv', label: 'From CSV' }, { value: 'json', label: 'From JSON' }], 'csv', function () { sample(); run(); }, 'Source');
  var table = kit.field({ label: 'Table', value: 'customers', width: '160px', onInput: run });
  var dialect = kit.select('Dialect', [{ value: 'pg', label: 'PostgreSQL' }, { value: 'mysql', label: 'MySQL' }, { value: 'mssql', label: 'SQL Server' }, { value: 'sqlite', label: 'SQLite' }, { value: 'oracle', label: 'Oracle' }], 'pg', run);
  kit.add(kit.toolbar(src, table, dialect));
  var create = kit.check('CREATE TABLE', true, run);
  var batch = kit.field({ label: 'Rows per INSERT', type: 'number', value: '100', width: '80px', min: 1, onInput: run });
  var emptyNull = kit.check('Empty → NULL', true, run);
  var upsert = kit.check('Upsert on first column', false, run);
  kit.add(kit.row(create, batch, emptyNull, upsert));

  var input = kit.editor({ title: 'CSV (first row = column names)', accept: '.csv,.json,.tsv,text/plain', onInput: ui.debounce(run, 200) });
  var output = kit.editor({ title: 'SQL', readonly: true, downloadName: 'insert.sql' });
  kit.add(kit.panes(input, output));

  function sample() {
    input.head.querySelector('.pane__title').textContent = src.value === 'csv' ? 'CSV (first row = column names)' : 'JSON (array of objects)';
    if (input.get() && !/^(id,name|\[\s*\{\s*"id": 1)/.test(input.get())) return;
    input.set(src.value === 'csv'
      ? 'id,name,email,city,signup_date,active,score\n1,Priya Sharma,priya@example.com,Bengaluru,2026-03-14,true,92.5\n2,"O\'Brien, Liam",liam@example.com,Dubai,2026-05-02,false,\n3,Ana Souza,ana@example.com,Boston,2026-11-20,true,78'
      : JSON.stringify([{ id: 1, name: 'Priya Sharma', email: 'priya@example.com', tags: ['admin'], active: true }, { id: 2, name: "Liam O'Brien", email: null, tags: [], active: false }], null, 2));
  }
  function parseCsv(text) {
    var rows = [], row = [], f = '', q = false, delim = (text.split('\n')[0].match(/\t/g) || []).length > (text.split('\n')[0].match(/,/g) || []).length ? '\t' : ',';
    for (var i = 0; i < text.length; i++) {
      var c = text[i];
      if (q) { if (c === '"') { if (text[i + 1] === '"') { f += '"'; i++; } else q = false; } else f += c; }
      else if (c === '"') q = true;
      else if (c === delim) { row.push(f); f = ''; }
      else if (c === '\n' || c === '\r') { if (c === '\r' && text[i + 1] === '\n') i++; row.push(f); rows.push(row); row = []; f = ''; }
      else f += c;
    }
    if (f !== '' || row.length) { row.push(f); rows.push(row); }
    return rows.filter(function (r) { return r.length > 1 || r[0] !== ''; });
  }
  function qi(n) { var d = dialect.value; return d === 'mysql' ? '`' + n.replace(/`/g, '``') + '`' : d === 'mssql' ? '[' + n.replace(/]/g, ']]') + ']' : /^[a-z_][a-z0-9_]*$/.test(n) ? n : '"' + n.replace(/"/g, '""') + '"'; }
  function infer(vals) {
    var v = vals.filter(function (x) { return x !== null && x !== '' && x !== undefined; });
    if (!v.length) return 'text';
    if (v.every(function (x) { return typeof x === 'boolean' || /^(true|false)$/i.test(x); })) return 'bool';
    if (v.every(function (x) { return typeof x === 'number' ? Number.isInteger(x) : /^-?\d{1,18}$/.test(x); })) return 'int';
    if (v.every(function (x) { return typeof x === 'number' || /^-?\d*\.?\d+(e[+-]?\d+)?$/i.test(x); })) return 'num';
    if (v.every(function (x) { return /^\d{4}-\d{2}-\d{2}$/.test(x); })) return 'date';
    if (v.every(function (x) { return /^\d{4}-\d{2}-\d{2}[T ]\d{2}:\d{2}/.test(x); })) return 'ts';
    if (v.some(function (x) { return typeof x === 'object'; })) return 'json';
    return 'text';
  }
  var TYPES = { pg: { int: 'BIGINT', num: 'NUMERIC', bool: 'BOOLEAN', date: 'DATE', ts: 'TIMESTAMP', json: 'JSONB', text: 'TEXT' },
    mysql: { int: 'BIGINT', num: 'DECIMAL(18,4)', bool: 'BOOLEAN', date: 'DATE', ts: 'DATETIME', json: 'JSON', text: 'TEXT' },
    mssql: { int: 'BIGINT', num: 'DECIMAL(18,4)', bool: 'BIT', date: 'DATE', ts: 'DATETIME2', json: 'NVARCHAR(MAX)', text: 'NVARCHAR(MAX)' },
    sqlite: { int: 'INTEGER', num: 'REAL', bool: 'INTEGER', date: 'TEXT', ts: 'TEXT', json: 'TEXT', text: 'TEXT' },
    oracle: { int: 'NUMBER(19)', num: 'NUMBER', bool: 'NUMBER(1)', date: 'DATE', ts: 'TIMESTAMP', json: 'CLOB', text: 'VARCHAR2(4000)' } };
  function lit(v, t) {
    if (v === null || v === undefined || (v === '' && emptyNull.value)) return 'NULL';
    if (t === 'bool') { var b = v === true || /^true$/i.test(v); return dialect.value === 'pg' || dialect.value === 'mysql' ? (b ? 'TRUE' : 'FALSE') : (b ? '1' : '0'); }
    if ((t === 'int' || t === 'num') && v !== '') return String(v);
    if (typeof v === 'object') v = JSON.stringify(v);
    var s = "'" + String(v).replace(/'/g, "''") + "'";
    if (dialect.value === 'mssql' && /[^\x00-\x7f]/.test(v)) s = 'N' + s;
    if (dialect.value === 'oracle' && t === 'date') s = 'DATE ' + s;
    return s;
  }
  function run() {
    var text = input.get().trim();
    if (!text) { output.set(''); output.setStatus(''); return; }
    var cols, rows;
    try {
      if (src.value === 'csv') { var all = parseCsv(text); cols = all[0].map(function (c) { return c.trim(); }); rows = all.slice(1); }
      else {
        var j = JSON.parse(text); if (!Array.isArray(j)) j = [j];
        cols = []; j.forEach(function (o) { Object.keys(o || {}).forEach(function (k) { if (cols.indexOf(k) === -1) cols.push(k); }); });
        rows = j.map(function (o) { return cols.map(function (k) { return o[k] === undefined ? null : o[k]; }); });
      }
    } catch (e) { output.set(''); output.setStatus('<span class="err">' + ui.esc(e.message) + '</span>'); return; }
    if (!cols.length || !rows.length) { output.set(''); output.setStatus('<span class="err">Need a header row and at least one data row</span>'); return; }
    var types = cols.map(function (c, i) { return infer(rows.map(function (r) { return r[i]; })); });
    var t = qi(table.value || 'my_table'), out = [];
    if (create.value) out.push('CREATE TABLE ' + t + ' (\n' + cols.map(function (c, i) { return '  ' + qi(c) + ' ' + TYPES[dialect.value][types[i]] + (i === 0 && upsert.value ? ' PRIMARY KEY' : ''); }).join(',\n') + '\n);\n');
    var size = Math.max(1, parseInt(batch.value, 10) || 100), colList = '(' + cols.map(qi).join(', ') + ')';
    for (var s = 0; s < rows.length; s += size) {
      var chunk = rows.slice(s, s + size).map(function (r) { return '  (' + cols.map(function (c, i) { return lit(r[i] === undefined ? null : r[i], types[i]); }).join(', ') + ')'; });
      if (dialect.value === 'oracle') { out.push('INSERT ALL\n' + chunk.map(function (v) { return '  INTO ' + t + ' ' + colList + ' VALUES ' + v.trim(); }).join('\n') + '\nSELECT 1 FROM DUAL;'); continue; }
      var stmt = 'INSERT INTO ' + t + ' ' + colList + ' VALUES\n' + chunk.join(',\n');
      if (upsert.value) {
        var rest = cols.slice(1).map(qi);
        if (dialect.value === 'pg' || dialect.value === 'sqlite') stmt += '\nON CONFLICT (' + qi(cols[0]) + ') DO UPDATE SET ' + rest.map(function (c) { return c + ' = EXCLUDED.' + c; }).join(', ');
        else if (dialect.value === 'mysql') stmt += '\nON DUPLICATE KEY UPDATE ' + rest.map(function (c) { return c + ' = VALUES(' + c + ')'; }).join(', ');
      }
      out.push(stmt + ';');
    }
    output.set(out.join('\n\n') + '\n');
    output.setStatus('<span class="ok">' + rows.length + ' rows · ' + cols.length + ' columns</span>' + (upsert.value && /mssql|oracle/.test(dialect.value) ? ' · use MERGE for upserts in this dialect' : ''));
  }
  sample(); run();
});
