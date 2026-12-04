/* Query String Builder — key/value rows → correctly encoded query string and full URL. */
D88.defineTool('query-builder', function (kit) {
  var h = kit.h, ui = kit.ui;
  var base = kit.field({ label: 'Base URL', placeholder: 'https://api.example.com/search', mono: true, value: 'https://api.digit88.com/v2/orders', onInput: run });
  base.input.style.width = '420px';
  var spaces = kit.seg([{ value: '%20', label: 'Spaces as %20' }, { value: '+', label: 'Spaces as +' }], '%20', run, 'Space encoding');
  var skipEmpty = kit.check('Skip empty values', true, run);
  kit.add(kit.toolbar(base, kit.divider(), spaces, skipEmpty));

  var rowsEl = h('div', { style: 'display:grid;gap:8px;padding:14px;width:100%;align-content:start' });
  var addBtn = kit.button('Add parameter', 'arrow-right', function () { addRow('', ''); }, 'ghost');
  var importBtn = kit.button('Import from URL', 'paste', function () {
    try { var u = new URL(base.value); rowsEl.innerHTML = ''; u.searchParams.forEach(function (v, k) { addRow(k, v); }); base.set(u.origin + u.pathname); run(); ui.toast('Imported parameters from the base URL'); }
    catch (e) { ui.toast('Put a full URL with ?query in Base URL first', 'error'); }
  }, 'ghost');
  var left = kit.pane('Parameters', h('div', { style: 'width:100%' }, rowsEl, h('div', { style: 'display:flex;gap:8px;padding:0 14px 14px' }, addBtn, importBtn)));
  var output = kit.editor({ title: 'Result', readonly: true, wrap: true, minHeight: 200, downloadName: 'url.txt' });
  kit.add(kit.panes(left, output));

  function addRow(k, v) {
    var key = h('input.input.input--mono', { placeholder: 'key', value: k, oninput: run, 'aria-label': 'Key' });
    var val = h('input.input.input--mono', { placeholder: 'value', value: v, oninput: run, 'aria-label': 'Value' });
    var r = h('div', { style: 'display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1.4fr) auto;gap:8px' }, key, val,
      ui.iconBtn('trash', 'Remove', function () { r.remove(); run(); }));
    rowsEl.appendChild(r); run(); key.focus();
  }
  function enc(s) {
    var e = encodeURIComponent(s).replace(/[!'()*]/g, function (c) { return '%' + c.charCodeAt(0).toString(16).toUpperCase(); });
    return spaces.value === '+' ? e.replace(/%20/g, '+') : e;
  }
  function run() {
    var pairs = [];
    rowsEl.querySelectorAll('div').forEach(function (r) {
      var i = r.querySelectorAll('input'); if (!i.length) return;
      var k = i[0].value, v = i[1].value;
      if (!k || (skipEmpty.value && v === '')) return;
      pairs.push(enc(k) + '=' + enc(v));
    });
    var qs = pairs.join('&'), b = base.value.trim();
    output.set(qs ? (b ? b + (b.indexOf('?') === -1 ? '?' : '&') + qs : qs) + '\n\nQuery string only:\n' + qs : '');
    output.setStatus(pairs.length + ' parameter' + (pairs.length === 1 ? '' : 's'));
  }
  addRow('status', 'open'); addRow('customer', 'Priya Sharma & Co'); addRow('created_after', '2026-12-01');
});
