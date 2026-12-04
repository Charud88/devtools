/* CSS Unit Converter — px, rem, em, %, pt, vw, vh, vmin, vmax, cm, mm, in. Type in any box. */
D88.defineTool('css-units', function (kit) {
  var h = kit.h, ui = kit.ui;
  var root = kit.field({ label: 'Root font size (px)', type: 'number', value: '16', width: '72px', onInput: function () { recalc(); } });
  var parent = kit.field({ label: 'Parent font size (px)', type: 'number', value: '16', width: '72px', onInput: function () { recalc(); } });
  var vpw = kit.field({ label: 'Viewport width', type: 'number', value: '1440', width: '84px', onInput: function () { recalc(); } });
  var vph = kit.field({ label: 'Viewport height', type: 'number', value: '900', width: '84px', onInput: function () { recalc(); } });
  var mine = kit.button('Use this window', 'expand', function () { vpw.set(String(window.innerWidth)); vph.set(String(window.innerHeight)); recalc(); }, 'ghost');
  kit.add(kit.toolbar(root, parent, vpw, vph, mine));

  var U = [['px', 'Pixels'], ['rem', 'Root em'], ['em', 'Em (parent font)'], ['%', 'Percent of parent font'], ['pt', 'Points'], ['vw', 'Viewport width'], ['vh', 'Viewport height'], ['vmin', 'Viewport min'], ['vmax', 'Viewport max'], ['in', 'Inches'], ['cm', 'Centimetres'], ['mm', 'Millimetres']];
  function toPx(u, v) {
    var r = +root.value || 16, p = +parent.value || 16, W = +vpw.value || 1440, H = +vph.value || 900;
    return { px: v, rem: v * r, em: v * p, '%': v / 100 * p, pt: v * 96 / 72, vw: v * W / 100, vh: v * H / 100, vmin: v * Math.min(W, H) / 100, vmax: v * Math.max(W, H) / 100, in: v * 96, cm: v * 96 / 2.54, mm: v * 96 / 25.4 }[u];
  }
  function fromPx(u, px) { return px / toPx(u, 1); }
  var inputs = {}, grid = h('div', { style: 'display:grid;grid-template-columns:repeat(auto-fill,minmax(220px,1fr));gap:12px;padding:16px;width:100%' });
  var last = { u: 'px', v: 24 };
  U.forEach(function (u) {
    var inp = h('input.input.input--mono', { type: 'number', step: 'any', 'aria-label': u[1], style: 'width:100%;height:46px;font-size:17px' });
    inp.addEventListener('input', function () { if (inp.value === '') return; last = { u: u[0], v: +inp.value }; recalc(u[0]); });
    inputs[u[0]] = inp;
    grid.appendChild(h('label.field', h('span', u[1] + ' (' + u[0] + ')'), inp));
  });
  kit.add(kit.pane('Values', grid));
  var css = kit.editor({ title: 'Quick reference', readonly: true, minHeight: 160 });
  css.el.style.marginTop = '14px';
  kit.add(css);

  function fmt(x) { return String(+x.toFixed(4)); }
  function recalc(skip) {
    var px = toPx(last.u, last.v);
    U.forEach(function (u) { if (u[0] !== skip) inputs[u[0]].value = fmt(fromPx(u[0], px)); });
    var r = +root.value || 16, rows = [];
    [4, 8, 12, 14, 16, 18, 20, 24, 32, 40, 48, 64].forEach(function (p) { rows.push((p + 'px').padEnd(6) + ' = ' + fmt(p / r) + 'rem'); });
    css.set('/* px → rem at ' + r + 'px root */\n' + rows.join('\n'));
  }
  inputs.px.value = 24; recalc();
});
