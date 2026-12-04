/* JSON to TypeScript — interfaces (or types) inferred from a JSON sample. */
D88.defineTool('json-to-ts', function (kit) {
  var rootName = kit.field({ label: 'Root name', value: 'Root', width: '140px', onInput: run });
  var kind = kit.seg([{ value: 'interface', label: 'interface' }, { value: 'type', label: 'type' }], 'interface', run, 'Declaration');
  var exp = kit.check('export', true, run);
  var ro = kit.check('readonly', false, run);
  var optNull = kit.check('null → optional (?)', false, run);
  var sample = kit.button('Sample', 'file', function () {
    input.set(JSON.stringify({ id: 42, name: 'Atlas', active: true, owner: { name: 'Priya', email: 'priya@digit88.com' }, tags: ['ai', 'saas'],
      milestones: [{ title: 'MVP', due: '2026-12-20', done: false }, { title: 'GA', due: '2027-03-01', done: false, notes: 'Needs SOC2' }], budget: null }, null, 2));
    run();
  }, 'ghost');
  kit.add(kit.toolbar(rootName, kind, exp, ro, optNull, kit.spacer(), sample));

  var input = kit.editor({ title: 'JSON', accept: '.json', onInput: kit.ui.debounce(run, 150) });
  var output = kit.editor({ title: 'TypeScript', readonly: true, downloadName: 'types.ts' });
  kit.add(kit.panes(input, output));
  input.focus();

  function pascal(s) {
    var w = String(s).replace(/[^A-Za-z0-9]+/g, ' ').trim().split(/\s+|(?=[A-Z])/).filter(Boolean);
    var r = w.map(function (x) { return x[0].toUpperCase() + x.slice(1); }).join('') || 'Item';
    return /^\d/.test(r) ? 'T' + r : r;
  }
  function singular(s) { return s.replace(/ies$/, 'y').replace(/(ss)$/, '$1').replace(/([^s])s$/, '$1'); }
  function safeKey(k) { return /^[A-Za-z_$][\w$]*$/.test(k) ? k : JSON.stringify(k); }

  function run() {
    var src = input.get().trim();
    if (!src) { output.set(''); output.setStatus(''); return; }
    var data;
    try { data = JSON.parse(src); } catch (e) { output.set(''); output.setStatus('<span class="err">Invalid JSON: ' + kit.ui.esc(e.message) + '</span>'); return; }

    var decls = [], names = {};
    function uniqueName(n) { var b = n, i = 2; while (names[n]) n = b + i++; names[n] = 1; return n; }

    function typeOf(v, nameHint) {
      if (v === null) return 'null';
      if (Array.isArray(v)) return arrayType(v, nameHint);
      if (typeof v === 'object') return objectType([v], nameHint);
      return typeof v;
    }
    function arrayType(arr, nameHint) {
      if (!arr.length) return 'unknown[]';
      var objs = arr.filter(function (x) { return x && typeof x === 'object' && !Array.isArray(x); });
      var others = arr.filter(function (x) { return !(x && typeof x === 'object' && !Array.isArray(x)); });
      var parts = [];
      if (objs.length) parts.push(objectType(objs, singular(nameHint)));
      others.forEach(function (x) { var t = typeOf(x, singular(nameHint)); if (parts.indexOf(t) === -1) parts.push(t); });
      var inner = parts.join(' | ');
      return parts.length > 1 ? '(' + inner + ')[]' : inner + '[]';
    }
    function objectType(objs, nameHint) {
      var name = uniqueName(pascal(nameHint));
      var keys = [];
      objs.forEach(function (o) { Object.keys(o).forEach(function (k) { if (keys.indexOf(k) === -1) keys.push(k); }); });
      var lines = keys.map(function (k) {
        var present = objs.filter(function (o) { return k in o; });
        var vals = present.map(function (o) { return o[k]; });
        var opt = present.length < objs.length;
        var nonNull = vals.filter(function (v) { return v !== null; });
        var hasNull = nonNull.length > 0 && nonNull.length < vals.length;
        var t;
        if (!nonNull.length) t = 'null';
        else if (nonNull.every(function (v) { return v && typeof v === 'object' && !Array.isArray(v); })) t = objectType(nonNull, k);
        else if (nonNull.every(Array.isArray)) t = arrayType([].concat.apply([], nonNull), k);
        else t = nonNull.map(function (v) { return typeOf(v, k); }).filter(function (x, i, a) { return a.indexOf(x) === i; }).join(' | ');
        if (hasNull) { if (optNull.value) opt = true; else t += ' | null'; }
        return '  ' + (ro.value ? 'readonly ' : '') + safeKey(k) + (opt ? '?' : '') + ': ' + (t === 'null' && optNull.value ? 'unknown' : t) + ';';
      });
      var pre = exp.value ? 'export ' : '';
      decls.push(kind.value === 'interface' ? pre + 'interface ' + name + ' {\n' + lines.join('\n') + '\n}' : pre + 'type ' + name + ' = {\n' + lines.join('\n') + '\n};');
      return name;
    }

    var root = pascal(rootName.value || 'Root');
    var t = Array.isArray(data) ? arrayType(data, root + 'Item') : typeOf(data, root);
    if (t !== root) decls.push((exp.value ? 'export ' : '') + 'type ' + uniqueName(root) + ' = ' + t + ';');
    output.set(decls.reverse().join('\n\n') + '\n');
    output.setStatus('<span class="ok">' + decls.length + (decls.length === 1 ? ' declaration' : ' declarations') + '</span>');
  }
});
