/* Color Converter — pick or paste any colour; get HEX, RGB, HSL, HSV, OKLCH, CMYK and code snippets, plus tints and shades. */
D88.defineTool('color-picker', function (kit) {
  var h = kit.h, ui = kit.ui, esc = ui.esc, C = D88.color;
  var picker = h('input', { type: 'color', value: '#ff5519', 'aria-label': 'Pick a colour', style: 'width:52px;height:44px;border:1px solid var(--border-strong);border-radius:12px;padding:3px;background:var(--surface);cursor:pointer' });
  var text = kit.field({ placeholder: '#FF5519, rgb(…), hsl(…), oklch(…), tomato…', mono: true, value: '#FF5519', onInput: function () { from(text.value, true); } });
  text.input.style.width = '320px'; text.input.style.height = '44px';
  var eyedrop = window.EyeDropper ? kit.button('Pick from screen', 'search', function () { new EyeDropper().open().then(function (r) { from(r.sRGBHex); }).catch(function () {}); }, 'ghost') : null;
  var brand = h('div', { style: 'display:flex;gap:6px;flex-wrap:wrap;align-items:center' }, h('span.small.muted', 'Digit88:'));
  [['Forest', '#09201A'], ['Signal', '#CF3403'], ['Flame', '#FF5519'], ['Sage', '#4C956C'], ['Sand', '#E3E0D2'], ['Mint', '#B7D5C4']].forEach(function (b) {
    brand.appendChild(h('button', { type: 'button', title: b[0] + ' ' + b[1], 'aria-label': b[0], style: 'width:26px;height:26px;border-radius:8px 8px 12px 8px;border:1px solid var(--border-strong);background:' + b[1], onclick: function () { from(b[1]); } }));
  });
  kit.add(kit.toolbar(picker, text, eyedrop, kit.spacer(), brand));
  picker.addEventListener('input', function () { from(picker.value); });

  var swatch = h('div', { style: 'height:190px;border-radius:8px 8px 48px 8px;margin:16px;display:grid;place-items:end start;padding:16px;font-family:var(--font-mono);font-size:15px' });
  var info = h('div', { style: 'padding:0 16px 16px' });
  var left = kit.pane('Colour', h('div', { style: 'width:100%' }, swatch, info));
  var fmts = kit.outPane('Formats', { minHeight: 300 });
  kit.add(kit.panes(left, fmts));
  var scale = kit.outPane('Tints & shades — click to use', { minHeight: 0 }); scale.el.style.marginTop = '14px';
  kit.add(scale);
  fmts.box.addEventListener('click', function (e) { var b = e.target.closest('[data-copy]'); if (b) ui.copy(b.dataset.copy, b.dataset.name); });
  scale.box.addEventListener('click', function (e) { var b = e.target.closest('[data-hex]'); if (b) from(b.dataset.hex); });

  function from(v, typing) {
    var c = C.parse(v);
    text.input.style.borderColor = c ? '' : 'var(--danger)';
    if (!c) return;
    if (!typing) text.set(C.hex(c).toUpperCase());
    picker.value = C.hex({ r: c.r, g: c.g, b: c.b, a: 1 });
    var white = C.contrast(c, { r: 255, g: 255, b: 255 }), black = C.contrast(c, { r: 0, g: 0, b: 0 });
    swatch.style.background = 'linear-gradient(' + C.hex(c) + ',' + C.hex(c) + '), repeating-conic-gradient(#ddd 0 25%, #fff 0 50%) 0 0/16px 16px';
    swatch.style.color = white >= black ? '#fff' : '#000';
    swatch.textContent = C.hex(c).toUpperCase();
    info.innerHTML = '<dl class="kv" style="padding:0"><dt>On white</dt><dd>' + white.toFixed(2) + ':1 ' + grade(white) + '</dd><dt>On black</dt><dd>' + black.toFixed(2) + ':1 ' + grade(black) + '</dd><dt>Luminance</dt><dd>' + C.luminance(c).toFixed(4) + '</dd></dl>';
    fmts.html('<table class="tbl"><tbody>' + C.formats(c).map(function (f) {
      return '<tr><td class="txt" style="width:130px;color:var(--text-3)">' + f[0] + '</td><td>' + esc(f[1]) + '</td><td style="width:44px"><button class="icon-btn" type="button" data-copy="' + esc(f[1]) + '" data-name="' + f[0] + '" title="Copy ' + f[0] + '">' + kit.icon('copy') + '</button></td></tr>';
    }).join('') + '</tbody></table>');
    var hs = C.hsl(c), cells = '';
    [95, 90, 80, 70, 60, 50, 40, 30, 20, 10, 5].forEach(function (L) {
      var x = C.fromHsl(hs.h, hs.s, L), hx = C.hex(x).toUpperCase(), fg = C.contrast(x, { r: 255, g: 255, b: 255 }) >= 4.5 ? '#fff' : '#000';
      cells += '<button type="button" data-hex="' + hx + '" title="' + hx + '" style="flex:1;min-width:64px;height:68px;border:0;border-radius:8px;background:' + hx + ';color:' + fg + ';font-family:var(--font-mono);font-size:11px;cursor:pointer">' + (100 - L) * 10 + '<br>' + hx + '</button>';
    });
    scale.html('<div style="display:flex;gap:6px;flex-wrap:wrap">' + cells + '</div>');
  }
  function grade(r) { return r >= 7 ? '<span class="stat-ok">AAA</span>' : r >= 4.5 ? '<span class="stat-ok">AA</span>' : r >= 3 ? '<span class="muted">AA large</span>' : '<span class="stat-bad">fail</span>'; }
  from('#FF5519');
});
