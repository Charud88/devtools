/* JSON Flatten / Unflatten — nested objects ⇄ dot-path keys. */
D88.defineTool('json-flatten', function (kit) {
  var mode = kit.seg([{ value: 'flat', label: 'Flatten' }, { value: 'unflat', label: 'Unflatten' }], 'flat', function () { labels(); run(); }, 'Direction');
  var sep = kit.field({ label: 'Separator', value: '.', width: '56px', onInput: run });
  var arr = kit.seg([{ value: 'dot', label: 'a.0.b' }, { value: 'bracket', label: 'a[0].b' }], 'dot', run, 'Array style');
  var keepEmpty = kit.check('Keep empty {} and []', true, run);
  var swapBtn = kit.button('Swap', 'swap', function () { var o = output.get(); mode.set(mode.value === 'flat' ? 'unflat' : 'flat', true); labels(); input.set(o); run(); }, 'ghost');
  kit.add(kit.toolbar(mode, kit.divider(), sep, arr, keepEmpty, kit.spacer(), swapBtn));

  var input = kit.editor({ title: 'Nested JSON', placeholder: '{ "user": { "name": "Priya", "roles": ["admin", "dev"] } }', accept: '.json', onInput: kit.ui.debounce(run, 120) });
  var output = kit.editor({ title: 'Flat JSON', readonly: true, downloadName: 'flat.json' });
  kit.add(kit.panes(input, output));
  input.focus();

  function labels() {
    var f = mode.value === 'flat';
    input.head.querySelector('.pane__title').textContent = f ? 'Nested JSON' : 'Flat JSON';
    output.head.querySelector('.pane__title').textContent = f ? 'Flat JSON' : 'Nested JSON';
  }
  function flatten(v) {
    var out = {}, s = sep.value || '.';
    (function walk(x, p) {
      if (x && typeof x === 'object') {
        var keys = Object.keys(x);
        if (!keys.length) { if (keepEmpty.value && p) out[p] = Array.isArray(x) ? [] : {}; return; }
        keys.forEach(function (k) {
          var np = Array.isArray(x) && arr.value === 'bracket' ? p + '[' + k + ']' : (p ? p + s : '') + k;
          walk(x[k], np);
        });
      } else out[p] = x;
    })(v, '');
    return out;
  }
  function unflatten(o) {
    if (!o || typeof o !== 'object' || Array.isArray(o)) throw new Error('Unflatten needs a flat JSON object');
    var s = sep.value || '.', root = {};
    Object.keys(o).forEach(function (path) {
      var parts = path.replace(/\[(\d+)\]/g, s + '$1').split(s).filter(function (x) { return x !== ''; });
      var cur = root;
      parts.forEach(function (part, i) {
        if (i === parts.length - 1) { cur[part] = o[path]; return; }
        if (cur[part] == null || typeof cur[part] !== 'object') cur[part] = /^\d+$/.test(parts[i + 1]) ? [] : {};
        cur = cur[part];
      });
    });
    return root;
  }
  function run() {
    var src = input.get().trim();
    if (!src) { output.set(''); output.setStatus(''); return; }
    try {
      var v = JSON.parse(src);
      var r = mode.value === 'flat' ? flatten(v) : unflatten(v);
      output.set(JSON.stringify(r, null, 2));
      output.setStatus(mode.value === 'flat' ? '<span class="ok">' + Object.keys(r).length + ' keys</span>' : '');
    } catch (e) { output.set(''); output.setStatus('<span class="err">' + kit.ui.esc(e.message) + '</span>'); }
  }
});
