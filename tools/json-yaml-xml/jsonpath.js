/* JSONPath Tester — query JSON with JSONPath (vendor/jsonpath-plus, safe evaluation). */
D88.defineTool('jsonpath', function (kit) {
  var h = kit.h, ui = kit.ui;
  var expr = kit.field({ placeholder: '$.store.book[?(@.price < 10)].title', mono: true, value: '$.store.book[*].author', onInput: ui.debounce(run, 120) });
  expr.input.style.flex = '1 1 420px'; expr.input.style.height = '44px'; expr.input.style.fontSize = '15px';
  var show = kit.seg([{ value: 'value', label: 'Values' }, { value: 'path', label: 'Paths' }, { value: 'both', label: 'Both' }], 'value', run, 'Show');
  kit.add(kit.toolbar(expr, show));

  var EX = [['$.store.book[*].author', 'All authors'], ['$..price', 'Every price'], ['$.store.book[?(@.price < 10)]', 'Books under 10'],
    ['$.store.book[-1:]', 'Last book'], ['$.store.book[0,1]', 'First two'], ['$..book[?(@.isbn)].title', 'Books with ISBN'], ['$.store.*', 'Everything in store'], ['$..*', 'All nodes']];
  var chips = h('div', { style: 'display:flex;flex-wrap:wrap;gap:8px' });
  EX.forEach(function (e) { chips.appendChild(h('button.chip.chip--sm', { type: 'button', title: e[0], onclick: function () { expr.set(e[0]); run(); } }, e[1])); });
  kit.add(kit.row(h('span.lbl', { style: 'font-family:var(--font-text);font-size:13px;font-weight:700;text-transform:uppercase;color:var(--text-3)' }, 'Examples'), chips));

  var input = kit.editor({ title: 'JSON', accept: '.json', onInput: ui.debounce(run, 150) });
  var output = kit.editor({ title: 'Result', readonly: true, downloadName: 'jsonpath-result.json' });
  kit.add(kit.panes(input, output));
  input.set(JSON.stringify({ store: { book: [
    { category: 'reference', author: 'Nigel Rees', title: 'Sayings of the Century', price: 8.95 },
    { category: 'fiction', author: 'Evelyn Waugh', title: 'Sword of Honour', price: 12.99 },
    { category: 'fiction', author: 'Herman Melville', title: 'Moby Dick', isbn: '0-553-21311-3', price: 8.99 },
    { category: 'fiction', author: 'J. R. R. Tolkien', title: 'The Lord of the Rings', isbn: '0-395-19395-8', price: 22.99 }
  ], bicycle: { color: 'red', price: 19.95 } } }, null, 2));
  input.setStatus('Sample data (Goessner\'s classic store example) — replace with your own');
  expr.input.focus();

  function run() {
    var src = input.get().trim(), path = expr.value.trim();
    if (!src || !path) { output.set(''); output.setStatus(''); return; }
    var json;
    try { json = JSON.parse(src); } catch (e) { output.set(''); output.setStatus('<span class="err">Invalid JSON: ' + ui.esc(e.message) + '</span>'); return; }
    try {
      var res = JSONPath.JSONPath({ path: path, json: json, resultType: 'all', eval: 'safe' });
      var out = show.value === 'value' ? res.map(function (r) { return r.value; })
        : show.value === 'path' ? res.map(function (r) { return r.path; })
        : res.map(function (r) { return { path: r.path, value: r.value }; });
      output.set(JSON.stringify(out, null, 2));
      output.setStatus(res.length ? '<span class="ok">' + res.length + (res.length === 1 ? ' match' : ' matches') + '</span>' : '<span class="err">No matches</span>');
    } catch (e) { output.set(''); output.setStatus('<span class="err">' + ui.esc(e.message) + '</span>'); }
  }
  run();
});
