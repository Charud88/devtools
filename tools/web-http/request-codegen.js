/* Request Code Generator — build a request in a form; get cURL, fetch, Axios, HTTPie, Python, Go, PHP. */
D88.defineTool('request-codegen', function (kit) {
  var h = kit.h, ui = kit.ui, G = D88.httpgen;
  var method = kit.select('Method', ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'HEAD', 'OPTIONS'].map(function (m) { return { value: m, label: m }; }), 'POST', run);
  var url = kit.field({ placeholder: 'https://api.example.com/items', mono: true, value: 'https://api.digit88.com/v2/orders', onInput: run });
  url.input.style.flex = '1 1 460px';
  kit.add(kit.toolbar(method, url));
  var lang = kit.seg(G.languages.map(function (l) { return { value: l[0], label: l[1] }; }), 'curl', run, 'Language');
  kit.add(kit.row(lang));

  var headers = kit.editor({ title: 'Headers (Name: value per line)', minHeight: 110, drop: false, onInput: run });
  headers.set('Content-Type: application/json\nAuthorization: Bearer <token>');
  var body = kit.editor({ title: 'Body', minHeight: 150, onInput: run });
  body.set('{\n  "customer": "Priya",\n  "items": [{ "sku": "A-1", "qty": 2 }]\n}');
  var left = h('div', { style: 'display:grid;gap:14px;min-width:0' }, headers.el, body.el);
  var output = kit.editor({ title: 'Code', readonly: true, downloadName: 'request.txt' });
  kit.add(kit.panes(left, output));
  url.input.focus();

  function run() {
    var hs = [];
    headers.get().split('\n').forEach(function (l) { var i = l.indexOf(':'); if (i > 0) hs.push([l.slice(0, i).trim(), l.slice(i + 1).trim()]); });
    var u = url.value.trim();
    if (!u) { output.set(''); return; }
    var req = { method: method.value, url: u, headers: hs, body: ['GET', 'HEAD'].indexOf(method.value) === -1 && body.get().trim() ? body.get() : null, user: null, insecure: false, compressed: false, form: [] };
    output.set(G.generate(req, lang.value));
    var jb = req.body && /json/i.test(headers.get());
    if (jb) { try { JSON.parse(req.body); output.setStatus(''); } catch (e) { output.setStatus('<span class="err">Body is not valid JSON</span>'); } }
    else output.setStatus('');
  }
  run();
});
