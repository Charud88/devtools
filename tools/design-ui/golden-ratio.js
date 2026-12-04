/* Golden Ratio Calculator — split a size by φ and build a modular type scale (any ratio). */
D88.defineTool('golden-ratio', function (kit) {
  var h = kit.h, PHI = (1 + Math.sqrt(5)) / 2;
  var size = kit.field({ label: 'Size (px)', type: 'number', value: '1200', width: '90px', onInput: run });
  var base = kit.field({ label: 'Base font (px)', type: 'number', value: '16', width: '72px', onInput: run });
  var ratio = kit.select('Scale ratio', [
    { value: String(PHI), label: 'Golden ratio — 1.618' }, { value: '1.5', label: 'Perfect fifth — 1.5' }, { value: '1.414', label: 'Augmented fourth — 1.414' },
    { value: '1.333', label: 'Perfect fourth — 1.333' }, { value: '1.25', label: 'Major third — 1.25' }, { value: '1.2', label: 'Minor third — 1.2' }, { value: '1.125', label: 'Major second — 1.125' }
  ], String(PHI), run);
  kit.add(kit.toolbar(size, kit.divider(), base, ratio));
  var split = kit.outPane('Golden split', { minHeight: 240 });
  var scale = kit.outPane('Type scale', { minHeight: 240 });
  kit.add(kit.panes(split, scale));
  var css = kit.editor({ title: 'CSS', readonly: true, minHeight: 200, downloadName: 'type-scale.css' }); css.el.style.marginTop = '14px';
  kit.add(css);

  function R(x) { return +x.toFixed(2); }
  function run() {
    var s = +size.value || 0, a = s / PHI, b = s - a;
    split.html('<div style="display:flex;height:70px;border-radius:8px;overflow:hidden;margin-bottom:16px"><div style="flex:' + a + ';background:var(--d88-forest-950);color:#fff;display:grid;place-items:center;font-family:var(--font-mono)">' + R(a) + '</div><div style="flex:' + b + ';background:var(--d88-orange-500);color:#060606;display:grid;place-items:center;font-family:var(--font-mono)">' + R(b) + '</div></div>' +
      '<table class="tbl"><tbody><tr><td class="txt">Larger part (÷ φ)</td><td>' + R(a) + 'px</td></tr><tr><td class="txt">Smaller part</td><td>' + R(b) + 'px</td></tr><tr><td class="txt">Size × φ</td><td>' + R(s * PHI) + 'px</td></tr><tr><td class="txt">Sidebar / content (e.g. 1200px)</td><td>' + R(b) + ' / ' + R(a) + '</td></tr><tr><td class="txt">φ</td><td>' + PHI.toFixed(6) + '</td></tr></tbody></table>');
    var bf = +base.value || 16, r = +ratio.value, names = ['xs', 'sm', 'base', 'lg', 'xl', '2xl', '3xl', '4xl', '5xl'], rows = '', vars = [];
    for (var i = -2; i <= 6; i++) {
      var px = bf * Math.pow(r, i), n = names[i + 2];
      rows += '<div style="display:grid;grid-template-columns:52px 74px 1fr;gap:10px;align-items:baseline;padding:4px 0;border-bottom:1px solid var(--border)"><span class="small muted mono">' + n + '</span><span class="small mono">' + R(px) + 'px</span><span style="font-size:' + Math.min(px, 72) + 'px;line-height:1.15;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;color:var(--heading)">Digit88</span></div>';
      vars.push('  --text-' + n + ': ' + R(px / 16) + 'rem; /* ' + R(px) + 'px */');
    }
    scale.html(rows);
    css.set(':root {\n' + vars.join('\n') + '\n}\n\n/* Ratio ' + (+r).toFixed(3) + ', base ' + bf + 'px */');
  }
  run();
});
