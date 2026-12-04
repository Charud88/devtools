/* JSON Schema Generator — infer a schema (draft 2020-12 or 07) from sample JSON. */
D88.defineTool('json-schema', function (kit) {
  var draft = kit.seg([{ value: '2020-12', label: 'Draft 2020-12' }, { value: '07', label: 'Draft 07' }], '2020-12', run, 'Draft');
  var required = kit.check('Mark keys required', true, run);
  var formats = kit.check('Detect formats (email, date-time, uri, uuid…)', true, run);
  var noExtra = kit.check('No additional properties', false, run);
  var examples = kit.check('Include examples', false, run);
  var sample = kit.button('Sample', 'file', function () {
    input.set(JSON.stringify({ id: '3f2b8c1e-9d4a-4c7b-a1e2-6f0d9b3c5a71', email: 'priya@digit88.com', createdAt: '2026-12-04T10:30:00Z', age: 31, active: true,
      tags: ['admin', 'dev'], address: { city: 'Bengaluru', pin: '560037' }, projects: [{ name: 'Atlas', hours: 12.5 }, { name: 'Nova', hours: 4, lead: true }] }, null, 2));
    run();
  }, 'ghost');
  kit.add(kit.toolbar(draft, kit.divider(), required, formats, kit.spacer(), sample), kit.row(noExtra, examples));

  var input = kit.editor({ title: 'Sample JSON', placeholder: 'Paste one or more representative JSON documents (an array of objects works well).', accept: '.json', onInput: kit.ui.debounce(run, 150) });
  var output = kit.editor({ title: 'JSON Schema', readonly: true, downloadName: 'schema.json' });
  kit.add(kit.panes(input, output));
  input.focus();

  var FMT = [
    [/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}(:\d{2}(\.\d+)?)?(Z|[+-]\d{2}:?\d{2})$/, 'date-time'], [/^\d{4}-\d{2}-\d{2}$/, 'date'], [/^\d{2}:\d{2}(:\d{2})?$/, 'time'],
    [/^[^@\s]+@[^@\s]+\.[^@\s]+$/, 'email'], [/^https?:\/\/\S+$/, 'uri'], [/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i, 'uuid'],
    [/^(\d{1,3}\.){3}\d{1,3}$/, 'ipv4'], [/^[0-9a-f:]+:[0-9a-f:]*$/i, 'ipv6']
  ];
  function infer(v) {
    if (v === null) return { type: 'null' };
    if (Array.isArray(v)) {
      var s = { type: 'array' };
      if (v.length) s.items = v.map(infer).reduce(merge);
      return s;
    }
    if (typeof v === 'object') {
      var o = { type: 'object', properties: {} };
      Object.keys(v).forEach(function (k) { o.properties[k] = infer(v[k]); });
      if (required.value) o.required = Object.keys(v);
      if (noExtra.value) o.additionalProperties = false;
      return o;
    }
    if (typeof v === 'number') { var n = { type: Number.isInteger(v) ? 'integer' : 'number' }; if (examples.value) n.examples = [v]; return n; }
    if (typeof v === 'boolean') return { type: 'boolean' };
    var st = { type: 'string' };
    if (formats.value) { var f = FMT.find(function (x) { return x[0].test(v); }); if (f) st.format = f[1]; }
    if (examples.value) st.examples = [v];
    return st;
  }
  function types(s) { return Array.isArray(s.type) ? s.type : [s.type]; }
  function merge(a, b) {
    if (a.type === 'object' && b.type === 'object') {
      var o = { type: 'object', properties: {} };
      var keys = Object.keys(a.properties).concat(Object.keys(b.properties).filter(function (k) { return !(k in a.properties); }));
      keys.forEach(function (k) { o.properties[k] = a.properties[k] && b.properties[k] ? merge(a.properties[k], b.properties[k]) : (a.properties[k] || b.properties[k]); });
      if (a.required && b.required) o.required = a.required.filter(function (k) { return b.required.indexOf(k) !== -1; });
      if (noExtra.value) o.additionalProperties = false;
      return o;
    }
    if (a.type === 'array' && b.type === 'array') { var r = { type: 'array' }; if (a.items || b.items) r.items = a.items && b.items ? merge(a.items, b.items) : (a.items || b.items); return r; }
    var ta = types(a), tb = types(b);
    if (ta.length === 1 && tb.length === 1 && ta[0] === tb[0]) {
      var m = Object.assign({}, a); if (a.format !== b.format) delete m.format;
      if (a.examples && b.examples) m.examples = a.examples.concat(b.examples).filter(function (x, i, arr) { return arr.indexOf(x) === i; }).slice(0, 3);
      return m;
    }
    if ((ta[0] === 'integer' && tb[0] === 'number') || (ta[0] === 'number' && tb[0] === 'integer')) return { type: 'number' };
    var all = ta.concat(tb).filter(function (x, i, arr) { return arr.indexOf(x) === i; });
    if (all.every(function (t) { return ['string', 'number', 'integer', 'boolean', 'null'].indexOf(t) !== -1; })) return { type: all };
    return { anyOf: [a, b] };
  }
  function run() {
    var src = input.get().trim();
    if (!src) { output.set(''); output.setStatus(''); return; }
    try {
      var v = JSON.parse(src);
      var s = infer(v);
      var schema = Object.assign({ $schema: draft.value === '07' ? 'http://json-schema.org/draft-07/schema#' : 'https://json-schema.org/draft/2020-12/schema', title: 'Generated schema' }, s);
      output.set(JSON.stringify(schema, null, 2));
      output.setStatus('<span class="ok">✓ Schema inferred from the sample — review before relying on it</span>');
    } catch (e) { output.set(''); output.setStatus('<span class="err">Invalid JSON: ' + kit.ui.esc(e.message) + '</span>'); }
  }
});
