/* 8px Grid Calculator — snap values to a spacing grid and build a spacing scale. */
D88.defineTool('grid-calculator', function (kit) {
  var h = kit.h, ui = kit.ui;
  var base = kit.seg([{ value: '4', label: '4px' }, { value: '8', label: '8px' }, { value: '5', label: '5px' }, { value: '6', label: '6px' }, { value: '10', label: '10px' }], '8', run, 'Grid');
  var mode = kit.seg([{ value: 'nearest', label: 'Nearest' }, { value: 'up', label: 'Round up' }, { value: 'down', label: 'Round down' }], 'nearest', run, 'Rounding');
  kit.add(kit.toolbar(base, kit.divider(), mode));
  var input = kit.editor({ title: 'Values to snap (any separators)', placeholder: '13 22 37 50 75 101', minHeight: 160, onInput: run, wrap: true });
  var out = kit.outPane('Snapped', { minHeight: 160 });
  kit.add(kit.panes(input, out));
  var scale = kit.outPane('Spacing scale', { minHeight: 0 }); scale.el.style.marginTop = '14px';
  var tokens = kit.editor({ title: 'CSS tokens', readonly: true, minHeight: 200, downloadName: 'spacing.css' }); tokens.el.style.marginTop = '14px';
  kit.add(scale, tokens);
  input.set('13 22 37 50 75 101');

  function snap(v, g) { return mode.value === 'up' ? Math.ceil(v / g) * g : mode.value === 'down' ? Math.floor(v / g) * g : Math.round(v / g) * g; }
  function run() {
    var g = +base.value, vals = (input.get().match(/-?\d+(\.\d+)?/g) || []).map(Number);
    out.html(vals.length ? '<table class="tbl"><thead><tr><th>Value</th><th>Snapped</th><th>Change</th><th>Grid units</th></tr></thead><tbody>' + vals.map(function (v) {
      var s = snap(v, g); return '<tr><td>' + v + 'px</td><td><strong>' + s + 'px</strong></td><td class="num">' + (s - v > 0 ? '+' : '') + +(s - v).toFixed(2) + '</td><td class="num">' + s / g + '×</td></tr>';
    }).join('') + '</tbody></table>' : '<span class="placeholder">Enter some pixel values.</span>');
    var steps = [0.5, 1, 1.5, 2, 3, 4, 5, 6, 8, 10, 12, 16].map(function (m) { return Math.round(g * m); }).filter(function (x, i, a) { return x > 0 && a.indexOf(x) === i; });
    scale.html('<div style="display:grid;gap:8px">' + steps.map(function (s, i) {
      return '<div style="display:grid;grid-template-columns:90px 70px 1fr;align-items:center;gap:12px;font-family:var(--font-mono);font-size:13px"><span>space-' + (i + 1) + '</span><span>' + s + 'px</span><span style="height:14px;width:' + s + 'px;max-width:100%;background:var(--accent-display);border-radius:3px"></span></div>';
    }).join('') + '</div>');
    tokens.set(':root {\n' + steps.map(function (s, i) { return '  --space-' + (i + 1) + ': ' + (s / 16) + 'rem; /* ' + s + 'px */'; }).join('\n') + '\n}');
  }
  run();
});
