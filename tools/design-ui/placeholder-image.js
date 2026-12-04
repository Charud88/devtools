/* Placeholder Image Generator — dummy images of any size, as PNG, JPEG, WebP, SVG or a data URI. */
D88.defineTool('placeholder-image', function (kit) {
  var h = kit.h, ui = kit.ui;
  var w = kit.field({ label: 'Width', type: 'number', value: '1200', width: '84px', min: 1, max: 4000, onInput: render });
  var hh = kit.field({ label: 'Height', type: 'number', value: '630', width: '84px', min: 1, max: 4000, onInput: render });
  var presets = kit.select('Preset', [{ value: '', label: 'Common sizes…' }, { value: '1200x630', label: 'Open Graph 1200×630' }, { value: '1920x1080', label: 'Full HD 1920×1080' }, { value: '1080x1080', label: 'Square post 1080' }, { value: '1080x1920', label: 'Story 1080×1920' }, { value: '300x250', label: 'Ad 300×250' }, { value: '728x90', label: 'Leaderboard 728×90' }, { value: '150x150', label: 'Avatar 150' }, { value: '640x480', label: 'VGA 640×480' }], '', function (v) { if (v) { var p = v.split('x'); w.set(p[0]); hh.set(p[1]); render(); } });
  var label = kit.field({ label: 'Text', placeholder: 'defaults to the size', width: '180px', onInput: render });
  var bg = h('input', { type: 'color', value: '#e3e0d2', 'aria-label': 'Background', oninput: render });
  var fg = h('input', { type: 'color', value: '#09201a', 'aria-label': 'Text colour', oninput: render });
  var fmt = kit.select('Format', [{ value: 'png', label: 'PNG' }, { value: 'jpeg', label: 'JPEG' }, { value: 'webp', label: 'WebP' }, { value: 'svg', label: 'SVG' }], 'png', render);
  kit.add(kit.toolbar(w, hh, presets, label), kit.row(h('label.check', h('span', 'Colours'), bg, fg), fmt, kit.spacer(), kit.button('Download', 'download', dl)));

  var canvas = h('canvas', { style: 'max-width:100%;max-height:420px;border-radius:8px;box-shadow:0 0 0 1px var(--border)' });
  var prev = kit.pane('Preview', h('div', { style: 'width:100%;display:grid;place-items:center;padding:18px' }, canvas));
  var uri = kit.editor({ title: 'Data URI / SVG', readonly: true, wrap: true, minHeight: 240, downloadName: 'placeholder.txt' });
  kit.add(kit.panes(prev, uri));

  function dims() { return [Math.min(4000, Math.max(1, parseInt(w.value, 10) || 1)), Math.min(4000, Math.max(1, parseInt(hh.value, 10) || 1))]; }
  function svg() {
    var d = dims(), t = ui.esc(label.value || d[0] + ' × ' + d[1]), fs = Math.max(10, Math.min(d[0], d[1]) / 7);
    return '<svg xmlns="http://www.w3.org/2000/svg" width="' + d[0] + '" height="' + d[1] + '" viewBox="0 0 ' + d[0] + ' ' + d[1] + '"><rect width="100%" height="100%" fill="' + bg.value + '"/><text x="50%" y="50%" dominant-baseline="middle" text-anchor="middle" font-family="Red Hat Display, system-ui, sans-serif" font-weight="600" font-size="' + fs.toFixed(0) + '" fill="' + fg.value + '">' + t + '</text></svg>';
  }
  function render() {
    var d = dims(); canvas.width = d[0]; canvas.height = d[1];
    var c = canvas.getContext('2d'); c.fillStyle = bg.value; c.fillRect(0, 0, d[0], d[1]);
    c.strokeStyle = fg.value; c.globalAlpha = 0.12; c.lineWidth = Math.max(1, Math.min(d[0], d[1]) / 200);
    c.beginPath(); c.moveTo(0, 0); c.lineTo(d[0], d[1]); c.moveTo(d[0], 0); c.lineTo(0, d[1]); c.stroke(); c.globalAlpha = 1;
    var fs = Math.max(10, Math.min(d[0], d[1]) / 7);
    c.fillStyle = fg.value; c.font = '600 ' + fs + 'px "Red Hat Display", system-ui, sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle';
    c.fillText(label.value || d[0] + ' × ' + d[1], d[0] / 2, d[1] / 2);
    if (fmt.value === 'svg') uri.set(svg() + '\n\n' + 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg()));
    else { var u = canvas.toDataURL('image/' + fmt.value, 0.9); uri.set(u); uri.setStatus(ui.formatBytes(Math.floor(u.length * 0.75)) + ' as ' + fmt.value.toUpperCase()); }
  }
  function dl() {
    var d = dims();
    if (fmt.value === 'svg') ui.download(svg(), 'placeholder-' + d[0] + 'x' + d[1] + '.svg', 'image/svg+xml');
    else ui.downloadCanvas(canvas, 'placeholder-' + d[0] + 'x' + d[1] + '.' + (fmt.value === 'jpeg' ? 'jpg' : fmt.value), 'image/' + fmt.value);
  }
  render();
  if (document.fonts) document.fonts.load('600 40px "Red Hat Display"').then(render);
});
