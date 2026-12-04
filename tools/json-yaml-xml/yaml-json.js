/* YAML Formatter & Converter — YAML → JSON, JSON → YAML, and YAML formatting (vendor/js-yaml). */
D88.defineTool('yaml-json', function (kit) {
  var ui = kit.ui;
  var mode = kit.seg([{ value: 'y2j', label: 'YAML → JSON' }, { value: 'j2y', label: 'JSON → YAML' }, { value: 'fmt', label: 'Format YAML' }], 'y2j', function () { labels(); run(); }, 'Mode');
  var indent = kit.select('Indent', [{ value: '2', label: '2 spaces' }, { value: '4', label: '4 spaces' }], '2', run);
  var sortKeys = kit.check('Sort keys', false, run);
  var multi = kit.check('Multiple documents (---)', false, run);
  var swapBtn = kit.button('Swap', 'swap', function () {
    var o = output.get(); if (mode.value === 'fmt') return;
    mode.set(mode.value === 'y2j' ? 'j2y' : 'y2j', true); labels(); input.set(o); run();
  }, 'ghost');
  var sample = kit.button('Sample', 'file', function () {
    mode.set('y2j', true); labels();
    input.set('# Deployment settings\nservice: payments-api\nversion: "2.4.1"\nreplicas: 3\nenv:\n  - name: LOG_LEVEL\n    value: info\n  - name: REGION\n    value: ap-south-1\nlimits: {cpu: 500m, memory: 512Mi}\nnotes: |\n  Rolled out in phases.\n  Watch error rates.\n');
    run();
  }, 'ghost');
  kit.add(kit.toolbar(mode, kit.divider(), indent, sortKeys, multi, kit.spacer(), swapBtn, sample));

  var input = kit.editor({ title: 'YAML', accept: '.yaml,.yml,.json,text/plain', onInput: ui.debounce(run, 150) });
  var output = kit.editor({ title: 'JSON', readonly: true, downloadName: function () { return mode.value === 'y2j' ? 'data.json' : 'data.yaml'; } });
  kit.add(kit.panes(input, output));
  input.focus();

  function labels() {
    input.head.querySelector('.pane__title').textContent = mode.value === 'j2y' ? 'JSON' : 'YAML';
    output.head.querySelector('.pane__title').textContent = mode.value === 'y2j' ? 'JSON' : 'YAML';
  }
  function dumpOpts() { return { indent: +indent.value, sortKeys: sortKeys.value, lineWidth: 120, noRefs: true }; }
  function run() {
    var src = input.get();
    if (!src.trim()) { output.set(''); output.setStatus(''); return; }
    try {
      if (mode.value === 'j2y') {
        var j = JSON.parse(src);
        output.set(jsyaml.dump(j, dumpOpts()));
      } else {
        var docs = multi.value ? jsyaml.loadAll(src) : [jsyaml.load(src)];
        if (mode.value === 'y2j') {
          var v = multi.value ? docs : docs[0];
          if (sortKeys.value) v = sortDeep(v);
          output.set(JSON.stringify(v, null, +indent.value));
        } else output.set(docs.map(function (d) { return jsyaml.dump(d, dumpOpts()); }).join('---\n'));
      }
      output.setStatus('<span class="ok">✓ Valid ' + (mode.value === 'j2y' ? 'JSON' : 'YAML') + '</span>');
    } catch (e) {
      output.set('');
      var where = e.mark ? 'Line ' + (e.mark.line + 1) + ', column ' + (e.mark.column + 1) + ': ' : '';
      output.setStatus('<span class="err">' + ui.esc(where + (e.reason || e.message.split('\n')[0])) + '</span>');
    }
  }
  function sortDeep(v) {
    if (Array.isArray(v)) return v.map(sortDeep);
    if (v && typeof v === 'object' && !(v instanceof Date)) { var o = {}; Object.keys(v).sort().forEach(function (k) { o[k] = sortDeep(v[k]); }); return o; }
    return v;
  }
  labels();
});
