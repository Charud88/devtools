/* Contrast Checker — WCAG 2.x contrast ratio with AA/AAA results, live preview and a fix suggestion. */
D88.defineTool('contrast-checker', function (kit) {
  var h = kit.h, ui = kit.ui, C = D88.color;
  function colorInput(label, val) {
    var pick = h('input', { type: 'color', value: val, 'aria-label': label + ' picker', style: 'width:44px;height:40px;border:1px solid var(--border-strong);border-radius:10px;padding:3px;background:var(--surface)' });
    var f = kit.field({ label: label, value: val.toUpperCase(), mono: true, width: '150px', onInput: run });
    pick.addEventListener('input', function () { f.set(pick.value.toUpperCase()); run(); });
    return { el: h('div', { style: 'display:flex;gap:8px;align-items:center' }, f.el, pick), f: f, pick: pick };
  }
  var fg = colorInput('Text', '#35555E'), bg = colorInput('Background', '#FFFFFF');
  var swap = kit.button('Swap', 'swap', function () { var a = fg.f.value; fg.f.set(bg.f.value); bg.f.set(a); run(); }, 'ghost');
  kit.add(kit.toolbar(fg.el, bg.el, swap));

  var preview = h('div', { style: 'border-radius:8px 8px 40px 8px;padding:28px;margin:16px;min-height:260px' });
  var left = kit.pane('Preview', h('div', { style: 'width:100%' }, preview));
  var res = kit.outPane('WCAG results', { minHeight: 300 });
  kit.add(kit.panes(left, res));

  function suggest(f, b, target) {
    var hs = C.hsl(f), bl = C.luminance(b) > 0.5;
    for (var step = 0; step <= 100; step++) {
      var L = bl ? hs.l - step : hs.l + step; if (L < 0 || L > 100) break;
      var c = C.fromHsl(hs.h, hs.s, L); if (C.contrast(c, b) >= target) return C.hex(c).toUpperCase();
    }
    return null;
  }
  function run() {
    var f = C.parse(fg.f.value), b = C.parse(bg.f.value);
    fg.f.input.style.borderColor = f ? '' : 'var(--danger)'; bg.f.input.style.borderColor = b ? '' : 'var(--danger)';
    if (!f || !b) return;
    fg.pick.value = C.hex({ r: f.r, g: f.g, b: f.b, a: 1 }); bg.pick.value = C.hex({ r: b.r, g: b.g, b: b.b, a: 1 });
    var fb = f.a < 1 ? C.blend(f, b) : f, r = C.contrast(fb, b);
    preview.style.background = C.hex(b); preview.style.color = C.hex(f);
    preview.innerHTML = '<div style="font-size:13px;font-weight:700;text-transform:uppercase;font-family:var(--font-display)">Eyebrow · 14px bold</div><div style="font-size:36px;font-weight:500;line-height:1.2;margin:8px 0 12px">Large heading text</div><p style="font-size:16px;line-height:1.6;margin:0">Body text at 16 pixels. Every developer tool, offline and private — nothing you paste ever leaves your machine.</p><p style="font-size:13px;margin-top:10px">Small print at 13 pixels.</p>';
    function row(name, need, desc) { var ok = r >= need; return '<tr><td class="txt"><strong>' + name + '</strong><div class="small muted">' + desc + '</div></td><td class="num">' + need + ':1</td><td class="txt ' + (ok ? 'stat-ok' : 'stat-bad') + '" style="font-weight:700">' + (ok ? '✓ Pass' : '✕ Fail') + '</td></tr>'; }
    var fix = r < 4.5 ? suggest(f, b, 4.5) : null;
    res.html('<div style="font-family:var(--font-display);font-size:56px;line-height:1;font-weight:600;color:' + (r >= 4.5 ? 'var(--success)' : r >= 3 ? 'var(--text)' : 'var(--danger)') + '">' + (Math.floor(r * 100) / 100).toFixed(2) + '<span style="font-size:24px;color:var(--text-3)">:1</span></div>' +
      '<table class="tbl" style="margin-top:14px"><thead><tr><th>Level</th><th>Needs</th><th>Result</th></tr></thead><tbody>' +
      row('AA — normal text', 4.5, 'Body text under 24px (or under 18.66px bold)') + row('AA — large text', 3, '24px+, or 18.66px+ bold') + row('AA — UI & graphics', 3, 'Icons, borders, focus rings, chart lines') +
      row('AAA — normal text', 7, 'Enhanced') + row('AAA — large text', 4.5, 'Enhanced') + '</tbody></table>' +
      (fix ? '<div class="note" style="margin-top:14px"><h4>Suggested fix</h4>Use <button class="btn btn--sm btn--ghost" type="button" data-fix="' + fix + '">' + fix + '</button> for the text to reach 4.5:1 with the same hue.</div>' : ''));
    res.setStatus(f.a < 1 ? 'Text has transparency — blended over the background before measuring' : 'WCAG 2.2 relative-luminance formula');
  }
  res.box.addEventListener('click', function (e) { var b = e.target.closest('[data-fix]'); if (b) { fg.f.set(b.dataset.fix); run(); } });
  run();
});
