/* CSS clamp() Generator — fluid values that scale linearly between two viewport widths. */
D88.defineTool('css-clamp', function (kit) {
  var h = kit.h, ui = kit.ui;
  function num(label, v, w) { return kit.field({ label: label, type: 'number', value: v, width: w || '84px', onInput: run }); }
  var minV = num('Min size (px)', '28'), maxV = num('Max size (px)', '52'), minW = num('From viewport (px)', '375', '92px'), maxW = num('To viewport (px)', '1440', '92px');
  var unit = kit.seg([{ value: 'rem', label: 'rem' }, { value: 'px', label: 'px' }], 'rem', run, 'Output unit');
  var root = num('1rem =', '16', '64px');
  kit.add(kit.toolbar(minV, maxV, minW, maxW), kit.row(unit, root));

  var output = kit.editor({ title: 'CSS', readonly: true, minHeight: 150, downloadName: 'clamp.css' });
  var vw = h('input', { type: 'range', min: '320', max: '1920', value: '800', 'aria-label': 'Preview viewport width', style: 'width:100%;accent-color:var(--d88-orange-700)' });
  var sample = h('div', { style: 'font-family:var(--font-display);font-weight:500;line-height:1.15;color:var(--heading);overflow:hidden;white-space:nowrap;text-overflow:ellipsis' }, 'Every developer tool');
  var label = h('div.small.muted', { style: 'font-family:var(--font-mono)' });
  var chart = h('div', { style: 'height:120px;position:relative;margin-top:8px' });
  var prevPane = kit.pane('Preview', h('div', { style: 'width:100%;padding:16px;display:grid;gap:12px' }, vw, label, sample, chart));
  kit.add(kit.panes(output, prevPane));
  vw.addEventListener('input', preview);

  var calc;
  function run() {
    var a = +minV.value, b = +maxV.value, w1 = +minW.value, w2 = +maxW.value, r = +root.value || 16;
    if (!(w2 > w1)) { output.set(''); output.setStatus('<span class="err">“To viewport” must be larger than “From viewport”</span>'); return; }
    var slope = (b - a) / (w2 - w1), intercept = a - slope * w1;
    calc = function (x) { return Math.min(Math.max(a, b), Math.max(Math.min(a, b), intercept + slope * x)); };
    var R = function (x, d) { return +x.toFixed(d == null ? 4 : d); };
    var lo = Math.min(a, b), hi = Math.max(a, b), u = unit.value;
    var f = function (px) { return u === 'rem' ? R(px / r) + 'rem' : R(px, 2) + 'px'; };
    var mid = (u === 'rem' ? R(intercept / r) + 'rem' : R(intercept, 2) + 'px') + ' + ' + R(slope * 100, 4) + 'vw';
    var value = 'clamp(' + f(lo) + ', ' + mid + ', ' + f(hi) + ')';
    output.set('font-size: ' + value + ';\n\n/* ' + a + 'px at ' + w1 + 'px wide → ' + b + 'px at ' + w2 + 'px wide */\n\n/* As a custom property */\n:root {\n  --fluid-size: ' + value + ';\n}');
    output.setStatus(u === 'rem' ? '<span class="ok">rem endpoints respect the user’s browser font size</span>' : '');
    sample.style.fontSize = value; preview();
  }
  function preview() {
    if (!calc) return;
    var x = +vw.value, px = calc(x);
    label.textContent = 'At ' + x + 'px wide → ' + px.toFixed(1) + 'px';
    sample.style.fontSize = px + 'px';
    var w1 = 320, w2 = 1920, a = Math.min(+minV.value, +maxV.value), b = Math.max(+minV.value, +maxV.value), pts = [];
    for (var i = 0; i <= 40; i++) { var X = w1 + (w2 - w1) * i / 40; pts.push((i / 40 * 100).toFixed(2) + ',' + (100 - (calc(X) - a) / Math.max(1, b - a) * 90 - 5).toFixed(2)); }
    var cx = ((x - w1) / (w2 - w1) * 100).toFixed(2), cy = (100 - (px - a) / Math.max(1, b - a) * 90 - 5).toFixed(2);
    chart.innerHTML = '<svg viewBox="0 0 100 100" preserveAspectRatio="none" style="width:100%;height:100%;display:block"><polyline points="' + pts.join(' ') + '" fill="none" stroke="var(--accent-display)" stroke-width="2" vector-effect="non-scaling-stroke"/><circle cx="' + cx + '" cy="' + cy + '" r="2.2" fill="var(--heading)"/></svg>';
  }
  run();
});
