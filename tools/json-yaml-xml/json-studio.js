/* JSON Studio — format, minify, validate (with line/column), sort keys, tree view. */
D88.defineTool('json-studio', function (kit) {
  var h = kit.h, ui = kit.ui;
  var parsed, parseOk = false;

  var action = kit.seg([{ value: 'format', label: 'Format' }, { value: 'minify', label: 'Minify' }], 'format', run, 'Action');
  var indent = kit.select('Indent', [{ value: '2', label: '2 spaces' }, { value: '4', label: '4 spaces' }, { value: 'tab', label: 'Tabs' }], '2', run);
  var sortKeys = kit.check('Sort keys A–Z', false, run);
  var viewSeg = kit.seg([{ value: 'text', label: 'Text' }, { value: 'tree', label: 'Tree' }], 'text', showView, 'Output view');
  var sampleBtn = kit.button('Sample', 'file', function () { input.set(SAMPLE); run(); }, 'ghost');

  kit.add(kit.toolbar(action, indent, sortKeys, kit.divider(), viewSeg, kit.spacer(), sampleBtn));

  var input = kit.editor({ title: 'JSON input', placeholder: 'Paste JSON here, drop a .json file, or press “Sample”.', accept: '.json,application/json,text/plain', onInput: ui.debounce(run, 120) });
  var output = kit.editor({ title: 'Formatted', readonly: true,
    downloadName: function () { return action.value === 'minify' ? 'data.min.json' : 'data.json'; } });

  var treeEl = h('div.tree', { role: 'tree', 'aria-label': 'JSON tree' });
  var expandBtn = ui.iconBtn('expand', 'Expand all', function () { setAll(true); });
  var collapseBtn = ui.iconBtn('compress', 'Collapse all', function () { setAll(false); });
  var treePane = kit.pane('Tree', treeEl, [expandBtn, collapseBtn,
    ui.iconBtn('copy', 'Copy formatted JSON', function () { ui.copy(parseOk ? stringify(parsed) : ''); })]);
  treePane.hidden = true;

  var errBox = h('div');
  output.body.appendChild(errBox);

  kit.add(kit.panes(input, output, treePane));
  kit.key('mod+enter', function () { action.set('format'); });
  kit.key('mod+shift+m', function () { action.set('minify'); });
  input.focus();

  function sortDeep(v) {
    if (Array.isArray(v)) return v.map(sortDeep);
    if (v && typeof v === 'object') {
      var o = {}; Object.keys(v).sort(function (a, b) { return a.localeCompare(b); }).forEach(function (k) { o[k] = sortDeep(v[k]); }); return o;
    }
    return v;
  }
  function stringify(v) {
    if (sortKeys.value) v = sortDeep(v);
    if (action.value === 'minify') return JSON.stringify(v);
    var ind = indent.value === 'tab' ? '\t' : Number(indent.value);
    return JSON.stringify(v, null, ind);
  }

  /* Strict JSON scanner: finds the first error's position and a plain-English reason.
     (Browsers word and position JSON.parse errors differently, so we don't rely on them.) */
  function scan(s) {
    var i = 0;
    function fail(msg) { var e = new Error(msg); e.pos = i; throw e; }
    function ws() { while (i < s.length && ' \t\n\r'.indexOf(s[i]) !== -1) i++; }
    function desc(c) { return c === undefined ? 'end of input' : '“' + c + '”'; }
    function value() {
      ws();
      var c = s[i];
      if (c === '{') return obj();
      if (c === '[') return arr();
      if (c === '"') return str();
      if (c === '-' || (c >= '0' && c <= '9')) return num();
      if (s.startsWith('true', i)) { i += 4; return; }
      if (s.startsWith('false', i)) { i += 5; return; }
      if (s.startsWith('null', i)) { i += 4; return; }
      if (c === "'") fail('Strings must use double quotes, not single quotes');
      fail(c === undefined ? 'Unexpected end of input — a value is missing' : 'Unexpected ' + desc(c) + ' — expected a value');
    }
    function obj() {
      i++; ws();
      if (s[i] === '}') { i++; return; }
      for (;;) {
        ws();
        if (s[i] === '}') fail('Trailing comma before “}” is not allowed in JSON');
        if (s[i] !== '"') fail(s[i] === "'" ? 'Keys must use double quotes, not single quotes' : 'Expected a key in double quotes, found ' + desc(s[i]));
        str(); ws();
        if (s[i] !== ':') fail('Expected “:” after the key, found ' + desc(s[i]));
        i++; value(); ws();
        if (s[i] === ',') { i++; continue; }
        if (s[i] === '}') { i++; return; }
        fail('Expected “,” or “}” after a value, found ' + desc(s[i]));
      }
    }
    function arr() {
      i++; ws();
      if (s[i] === ']') { i++; return; }
      for (;;) {
        ws();
        if (s[i] === ']') fail('Trailing comma before “]” is not allowed in JSON');
        value(); ws();
        if (s[i] === ',') { i++; continue; }
        if (s[i] === ']') { i++; return; }
        fail('Expected “,” or “]” after an item, found ' + desc(s[i]));
      }
    }
    function str() {
      i++;
      while (i < s.length) {
        var c = s[i];
        if (c === '"') { i++; return; }
        if (c === '\\') {
          var n = s[i + 1];
          if (n === 'u') { if (!/^[0-9a-fA-F]{4}$/.test(s.substr(i + 2, 4))) fail('Invalid \\u escape — needs 4 hex digits'); i += 6; continue; }
          if ('"\\/bfnrt'.indexOf(n) === -1) fail('Invalid escape “\\' + (n || '') + '”');
          i += 2; continue;
        }
        if (c < ' ') fail(c === '\n' ? 'Line break inside a string — use \\n instead' : 'Control character inside a string');
        i++;
      }
      fail('String is never closed — missing a closing double quote');
    }
    function num() {
      var m = /^-?(0|[1-9]\d*)(\.\d+)?([eE][+-]?\d+)?/.exec(s.slice(i));
      if (!m || !m[0] || m[0] === '-') fail('Invalid number');
      i += m[0].length;
      if (/[0-9.]/.test(s[i] || '')) fail('Invalid number (leading zeros and trailing dots are not allowed)');
    }
    value(); ws();
    if (i < s.length) fail('Unexpected ' + desc(s[i]) + ' after the end of the JSON value');
  }

  function locate(src, err) {
    var msg = String(err.message || err), p = null;
    try { scan(src); } catch (e) { msg = e.message; p = e.pos; }
    var line, col;
    if (p != null) { var before = src.slice(0, p).split('\n'); line = before.length; col = before[before.length - 1].length + 1; }
    var out = { msg: msg, line: line, col: col };
    if (line) {
      var lines = src.split('\n'), l = lines[line - 1] || '';
      out.snippet = (line > 1 ? (line - 1) + ' │ ' + lines[line - 2] + '\n' : '') + line + ' │ ' + l + '\n' + ' '.repeat(String(line).length) + ' │ ' + ' '.repeat(Math.max(0, col - 1)) + '^';
    }
    return out;
  }

  function stats(v) {
    var keys = 0, depth = 0, nodes = 0;
    (function walk(x, d) {
      nodes++; if (d > depth) depth = d;
      if (Array.isArray(x)) x.forEach(function (y) { walk(y, d + 1); });
      else if (x && typeof x === 'object') Object.keys(x).forEach(function (k) { keys++; walk(x[k], d + 1); });
    })(v, 0);
    return { keys: keys, depth: depth, nodes: nodes };
  }

  function run() {
    var src = input.get();
    errBox.innerHTML = '';
    output.head.querySelector('.pane__title').textContent = action.value === 'minify' ? 'Minified' : 'Formatted';
    if (!src.trim()) { parseOk = false; output.set(''); output.setStatus(''); treeEl.innerHTML = ''; return; }
    try {
      parsed = JSON.parse(src); parseOk = true;
      output.textarea.hidden = false;
      output.set(stringify(parsed));
      var s = stats(parsed);
      output.setStatus('<span class="ok">✓ Valid JSON</span> · ' + s.keys.toLocaleString() + ' keys · depth ' + s.depth);
      if (viewSeg.value === 'tree') renderTree();
    } catch (err) {
      parseOk = false;
      var e = locate(src, err);
      output.set('');
      output.textarea.hidden = true;
      errBox.appendChild(kit.errorBox((e.line ? 'Line ' + e.line + ', column ' + e.col + ': ' : '') + e.msg + (e.snippet ? '\n\n' + e.snippet : '')));
      output.setStatus('<span class="err">✕ Invalid JSON' + (e.line ? ' at ' + e.line + ':' + e.col : '') + '</span>');
      treeEl.innerHTML = '';
      if (e.line) {
        var lines = src.split('\n'), start = 0;
        for (var i = 0; i < e.line - 1; i++) start += lines[i].length + 1;
        errBox.firstChild.appendChild(h('div', { style: 'margin-top:10px' },
          h('button.btn.btn--sm.btn--ghost', { type: 'button', onclick: function () {
            input.textarea.focus(); input.textarea.setSelectionRange(start + e.col - 1, start + e.col);
          } }, 'Jump to error')));
      }
    }
  }

  /* ---- Tree view (children render lazily when opened) ---- */
  function typeOf(v) { return v === null ? 'z' : Array.isArray(v) ? 'arr' : typeof v === 'object' ? 'obj' : typeof v === 'string' ? 's' : typeof v === 'number' ? 'n' : 'b'; }
  function leafHtml(v) {
    var t = typeOf(v);
    return '<span class="' + t + '">' + ui.esc(t === 's' ? JSON.stringify(v) : String(v)) + '</span>';
  }
  function node(key, v, open) {
    var t = typeOf(v);
    var keyHtml = key == null ? '' : '<span class="k">' + ui.esc(typeof key === 'number' ? key : JSON.stringify(key)) + '</span>: ';
    if (t !== 'obj' && t !== 'arr') return h('div.leaf', { role: 'treeitem', html: keyHtml + leafHtml(v) });
    var n = t === 'arr' ? v.length : Object.keys(v).length;
    var d = h('details', { role: 'treeitem' });
    d.appendChild(h('summary', { html: keyHtml + (t === 'arr' ? '[' : '{') + '<span class="meta">' + n + (t === 'arr' ? (n === 1 ? ' item' : ' items') : (n === 1 ? ' key' : ' keys')) + '</span>' + (n ? '' : (t === 'arr' ? ']' : '}')) }));
    var filled = false;
    function fill() {
      if (filled) return; filled = true;
      var frag = document.createDocumentFragment();
      if (t === 'arr') v.forEach(function (x, i) { frag.appendChild(node(i, x, false)); });
      else Object.keys(v).forEach(function (k) { frag.appendChild(node(k, v[k], false)); });
      d.appendChild(frag);
      d.appendChild(h('div', { html: t === 'arr' ? ']' : '}' }));
    }
    d.addEventListener('toggle', function () { if (d.open) fill(); });
    if (open) { d.open = true; fill(); }
    return d;
  }
  function renderTree() {
    treeEl.innerHTML = '';
    if (parseOk) treeEl.appendChild(node(null, parsed, true));
  }
  function setAll(open) {
    if (open && stats(parsed).nodes > 5000) { ui.toast('Too large to expand everything', 'error'); return; }
    var guard = 0, changed = true;
    while (changed && guard++ < 60) {
      changed = false;
      treeEl.querySelectorAll('details').forEach(function (d) { if (d.open !== open) { d.open = open; changed = true; } });
      if (!open) break;
    }
  }
  function showView(v) {
    var tree = v === 'tree';
    output.el.hidden = tree; treePane.hidden = !tree;
    if (tree) renderTree();
  }

  var SAMPLE = JSON.stringify({
    service: 'payments-api', version: '2.4.1', healthy: true, uptimeHours: 1342.5, owner: null,
    regions: ['ap-south-1', 'me-central-1', 'us-east-1'],
    limits: { requestsPerMinute: 1200, burst: 200, retry: { attempts: 3, backoffMs: [100, 400, 1600] } },
    endpoints: [
      { method: 'POST', path: '/v1/charges', auth: 'jwt', p95Ms: 182 },
      { method: 'GET', path: '/v1/charges/{id}', auth: 'jwt', p95Ms: 41 }
    ]
  });
});
