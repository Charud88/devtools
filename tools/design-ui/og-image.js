/* Open Graph Image — 1200×630 link-preview images with title, subtitle, colours and an optional logo. */
D88.defineTool('og-image', function (kit) {
  var h = kit.h, ui = kit.ui;
  var THEMES = { forest: ['#09201a', '#fffefa', '#ff5519'], sand: ['#e3e0d2', '#09201a', '#cf3403'], ink: ['#121212', '#ffffff', '#4c956c'], white: ['#ffffff', '#060606', '#cf3403'], mint: ['#b7d5c4', '#09201a', '#cf3403'] };
  var theme = kit.select('Theme', [{ value: 'forest', label: 'Digit88 forest' }, { value: 'sand', label: 'Sand' }, { value: 'mint', label: 'Mint' }, { value: 'ink', label: 'Ink' }, { value: 'white', label: 'White' }], 'forest', render);
  var layout = kit.seg([{ value: 'left', label: 'Left aligned' }, { value: 'center', label: 'Centred' }], 'left', render, 'Layout');
  var logoBtn = kit.button('Add logo', 'upload', function () { ui.pickFile('image/*').then(function (f) { if (!f) return; var i = new Image(); i.onload = function () { logo = i; render(); }; i.src = URL.createObjectURL(f); }); }, 'ghost');
  kit.add(kit.toolbar(theme, layout, logoBtn, kit.spacer(), kit.button('Download PNG', 'download', function () { ui.downloadCanvas(canvas, 'og-image.png'); })));

  var eyebrow = kit.field({ label: 'Eyebrow', value: 'DIGIT88 ENGINEERING', onInput: render });
  var title = kit.field({ label: 'Title', value: 'Building Software Teams That Deliver', onInput: render });
  var sub = kit.field({ label: 'Subtitle', value: 'Product engineering, GenAI and platform teams since 2014', onInput: render });
  var foot = kit.field({ label: 'Footer', value: 'digit88.com', onInput: render });
  [eyebrow, title, sub, foot].forEach(function (f) { f.input.style.width = '100%'; f.el.style.display = 'grid'; });
  var form = h('div', { style: 'display:grid;gap:12px;padding:16px;width:100%;align-content:start' }, eyebrow.el, title.el, sub.el, foot.el);
  var canvas = h('canvas', { width: 1200, height: 630, style: 'width:100%;height:auto;border-radius:10px;box-shadow:0 0 0 1px var(--border)' });
  kit.add(kit.panes(kit.pane('Text', form), kit.pane('Preview · 1200 × 630', h('div', { style: 'width:100%;padding:16px' }, canvas))));
  var meta = kit.editor({ title: 'Meta tags', readonly: true, minHeight: 150, downloadName: 'og-tags.html' }); meta.el.style.marginTop = '14px';
  kit.add(meta);
  var logo = null;

  function wrap(c, text, maxW, maxLines) {
    var words = text.split(/\s+/), lines = [], line = '';
    words.forEach(function (w) { var t = line ? line + ' ' + w : w; if (c.measureText(t).width > maxW && line) { lines.push(line); line = w; } else line = t; });
    if (line) lines.push(line);
    if (lines.length > maxLines) { lines = lines.slice(0, maxLines); lines[maxLines - 1] += '…'; }
    return lines;
  }
  function render() {
    var t = THEMES[theme.value], c = canvas.getContext('2d'), W = 1200, H = 630, P = 88, centre = layout.value === 'center';
    c.fillStyle = t[0]; c.fillRect(0, 0, W, H);
    c.globalAlpha = 0.9; c.fillStyle = t[2];
    // Signature one-big-corner block
    c.beginPath(); var bx = W - 250, by = H - 250, r = 12, R = 110; c.moveTo(bx + r, by); c.lineTo(W - 60 - r, by); c.quadraticCurveTo(W - 60, by, W - 60, by + r); c.lineTo(W - 60, H - 60 - R); c.quadraticCurveTo(W - 60, H - 60, W - 60 - R, H - 60); c.lineTo(bx + r, H - 60); c.quadraticCurveTo(bx, H - 60, bx, H - 60 - r); c.lineTo(bx, by + r); c.quadraticCurveTo(bx, by, bx + r, by); c.fill();
    c.globalAlpha = 1;
    c.textAlign = centre ? 'center' : 'left'; c.textBaseline = 'alphabetic';
    var x = centre ? W / 2 : P, y = 150, maxW = centre ? W - 2 * P : W - P - 300;
    if (logo) { var lh = 56, lw = logo.width * lh / logo.height; c.drawImage(logo, centre ? (W - lw) / 2 : P, 60, lw, lh); y = 180; }
    c.fillStyle = t[2]; c.font = '700 24px "Red Hat Display", system-ui, sans-serif'; c.fillText(eyebrow.value.toUpperCase(), x, y);
    c.fillStyle = t[1]; c.font = '500 64px "Red Hat Display", system-ui, sans-serif';
    var lines = wrap(c, title.value, maxW, 3); lines.forEach(function (l, i) { c.fillText(l, x, y + 80 + i * 76); });
    var yy = y + 80 + lines.length * 76 + 10;
    c.globalAlpha = 0.82; c.font = '400 30px "Red Hat Display", system-ui, sans-serif';
    wrap(c, sub.value, maxW, 2).forEach(function (l, i) { c.fillText(l, x, yy + i * 42); });
    c.globalAlpha = 0.7; c.font = '600 24px "Red Hat Text", system-ui, sans-serif'; c.fillText(foot.value, x, H - 70); c.globalAlpha = 1;
    meta.set('<meta property="og:title" content="' + ui.esc(title.value) + '">\n<meta property="og:description" content="' + ui.esc(sub.value) + '">\n<meta property="og:image" content="https://' + ui.esc(foot.value || 'example.com') + '/og-image.png">\n<meta property="og:image:width" content="1200">\n<meta property="og:image:height" content="630">\n<meta name="twitter:card" content="summary_large_image">');
  }
  render();
  if (document.fonts) Promise.all([document.fonts.load('500 64px "Red Hat Display"'), document.fonts.load('700 24px "Red Hat Display"'), document.fonts.load('600 24px "Red Hat Text"')]).then(render);
});
