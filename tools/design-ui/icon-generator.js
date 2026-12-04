/* Favicon & App Icon Generator — favicon.ico, PNG favicons, Apple touch, Android/PWA icons and an iOS set, from an image or a letter. Downloads as one ZIP. */
D88.defineTool('icon-generator', function (kit) {
  var h = kit.h, ui = kit.ui;
  var src = kit.seg([{ value: 'text', label: 'Letter / emoji' }, { value: 'image', label: 'Image' }], 'text', function () { layout(); render(); }, 'Source');
  var txt = kit.field({ label: 'Text', value: 'D', width: '70px', onInput: render });
  var fg = h('input', { type: 'color', value: '#ffffff', 'aria-label': 'Text colour', oninput: render });
  var bg = h('input', { type: 'color', value: '#09201a', 'aria-label': 'Background colour', oninput: render });
  var shape = kit.select('Shape', [{ value: 'square', label: 'Square' }, { value: 'rounded', label: 'Rounded' }, { value: 'circle', label: 'Circle' }, { value: 'd88', label: 'Digit88 corner' }], 'd88', render);
  var pad = kit.field({ label: 'Padding %', type: 'number', value: '12', width: '64px', min: 0, max: 40, onInput: render });
  var pick = kit.button('Choose image', 'upload', function () { ui.pickFile('image/*').then(load); }, 'ghost');
  var colors = h('label.check', h('span', 'Colours'), fg, bg);
  kit.add(kit.toolbar(src, txt, pick, colors, shape, pad, kit.spacer(), kit.button('Download all (.zip)', 'download', zipAll)));

  var big = h('canvas', { width: 512, height: 512, style: 'width:256px;height:256px;border-radius:12px;background:repeating-conic-gradient(var(--surface-2) 0 25%, var(--surface) 0 50%) 0 0/16px 16px' });
  var left = kit.pane('Master 512 × 512', h('div', { style: 'width:100%;display:grid;place-items:center;padding:20px' }, big));
  var list = kit.outPane('Sizes in the pack', { minHeight: 300 });
  kit.add(kit.panes(left, list));
  var snippet = kit.editor({ title: 'Add to your <head>', readonly: true, minHeight: 170, downloadName: 'head-snippet.html' }); snippet.el.style.marginTop = '14px';
  kit.add(snippet);

  var img = null;
  var SIZES = [
    ['favicon-16x16.png', 16], ['favicon-32x32.png', 32], ['favicon-48x48.png', 48], ['apple-touch-icon.png', 180], ['android-chrome-192x192.png', 192], ['android-chrome-512x512.png', 512],
    ['mstile-150x150.png', 150], ['ios/icon-20@2x.png', 40], ['ios/icon-20@3x.png', 60], ['ios/icon-29@2x.png', 58], ['ios/icon-29@3x.png', 87], ['ios/icon-40@2x.png', 80], ['ios/icon-40@3x.png', 120],
    ['ios/icon-60@2x.png', 120], ['ios/icon-60@3x.png', 180], ['ios/icon-76@2x.png', 152], ['ios/icon-83.5@2x.png', 167], ['ios/icon-1024.png', 1024],
    ['android/mipmap-mdpi.png', 48], ['android/mipmap-hdpi.png', 72], ['android/mipmap-xhdpi.png', 96], ['android/mipmap-xxhdpi.png', 144], ['android/mipmap-xxxhdpi.png', 192], ['android/play-store-512.png', 512]];

  function load(f) { if (!f) return; var u = URL.createObjectURL(f); var i = new Image(); i.onload = function () { img = i; src.set('image', true); layout(); render(); }; i.src = u; }
  function layout() { txt.el.hidden = src.value !== 'text'; pick.hidden = src.value !== 'image'; fg.hidden = src.value !== 'text'; }
  function path(c, s, kind) {
    c.beginPath();
    if (kind === 'circle') c.arc(s / 2, s / 2, s / 2, 0, Math.PI * 2);
    else if (kind === 'rounded' || kind === 'd88') {
      var r = s * 0.18, rb = kind === 'd88' ? s * 0.42 : r;
      c.moveTo(r, 0); c.lineTo(s - r, 0); c.quadraticCurveTo(s, 0, s, r); c.lineTo(s, s - rb); c.quadraticCurveTo(s, s, s - rb, s); c.lineTo(r, s); c.quadraticCurveTo(0, s, 0, s - r); c.lineTo(0, r); c.quadraticCurveTo(0, 0, r, 0);
    } else c.rect(0, 0, s, s);
  }
  function draw(canvas, s, forceSquare) {
    canvas.width = s; canvas.height = s;
    var c = canvas.getContext('2d'); c.clearRect(0, 0, s, s);
    c.save(); path(c, s, forceSquare ? 'square' : shape.value); c.clip();
    c.fillStyle = bg.value; c.fillRect(0, 0, s, s);
    var p = s * Math.min(40, Math.max(0, +pad.value || 0)) / 100;
    if (src.value === 'image' && img) {
      var k = Math.min((s - 2 * p) / img.width, (s - 2 * p) / img.height), w = img.width * k, hh = img.height * k;
      c.imageSmoothingQuality = 'high'; c.drawImage(img, (s - w) / 2, (s - hh) / 2, w, hh);
    } else {
      var t = (txt.value || 'D').slice(0, 3), fs = (s - 2 * p) * (t.length > 1 ? 0.62 / Math.sqrt(t.length) * 1.3 : 0.78);
      c.fillStyle = fg.value; c.textAlign = 'center'; c.textBaseline = 'middle';
      c.font = '600 ' + fs + 'px "Red Hat Display", system-ui, sans-serif';
      c.fillText(t, s / 2, s / 2 + fs * 0.04);
    }
    c.restore();
    return canvas;
  }
  function render() {
    draw(big, 512);
    list.html('<div style="display:flex;flex-wrap:wrap;gap:14px;align-items:flex-end">' + [16, 32, 48, 180, 192].map(function (s) {
      var cv = draw(document.createElement('canvas'), s), u = cv.toDataURL();
      return '<figure style="margin:0;text-align:center"><img src="' + u + '" width="' + Math.min(s, 96) + '" height="' + Math.min(s, 96) + '" alt=""><figcaption class="small muted mono">' + s + 'px</figcaption></figure>';
    }).join('') + '</div><p class="small muted" style="margin-top:14px">The ZIP has ' + (SIZES.length + 3) + ' files: favicon.ico (16/32/48), ' + SIZES.length + ' PNGs for web, iOS and Android, and site.webmanifest.</p>');
    snippet.set('<link rel="icon" href="/favicon.ico" sizes="any">\n<link rel="icon" type="image/png" sizes="32x32" href="/favicon-32x32.png">\n<link rel="icon" type="image/png" sizes="16x16" href="/favicon-16x16.png">\n<link rel="apple-touch-icon" sizes="180x180" href="/apple-touch-icon.png">\n<link rel="manifest" href="/site.webmanifest">\n<meta name="theme-color" content="' + bg.value + '">');
  }
  function ico(pngs) { // ICO container holding PNG images
    var n = pngs.length, head = 6 + 16 * n, total = head + pngs.reduce(function (s, p) { return s + p.bytes.length; }, 0), out = new Uint8Array(total), dv = new DataView(out.buffer), off = head;
    dv.setUint16(2, 1, true); dv.setUint16(4, n, true);
    pngs.forEach(function (p, i) {
      var e = 6 + i * 16; out[e] = p.size >= 256 ? 0 : p.size; out[e + 1] = p.size >= 256 ? 0 : p.size;
      dv.setUint16(e + 4, 1, true); dv.setUint16(e + 6, 32, true); dv.setUint32(e + 8, p.bytes.length, true); dv.setUint32(e + 12, off, true);
      out.set(p.bytes, off); off += p.bytes.length;
    });
    return out;
  }
  function zipAll() {
    var jobs = SIZES.map(function (s) { var square = /^ios\//.test(s[0]) || /play-store/.test(s[0]); return ui.canvasBytes(draw(document.createElement('canvas'), s[1], square)).then(function (b) { return { name: s[0], bytes: b }; }); });
    var icoJobs = [16, 32, 48].map(function (s) { return ui.canvasBytes(draw(document.createElement('canvas'), s)).then(function (b) { return { size: s, bytes: b }; }); });
    Promise.all([Promise.all(jobs), Promise.all(icoJobs)]).then(function (r) {
      var files = r[0];
      files.push({ name: 'favicon.ico', bytes: ico(r[1]) });
      files.push({ name: 'site.webmanifest', bytes: new TextEncoder().encode(JSON.stringify({ name: 'My App', short_name: 'App', icons: [{ src: '/android-chrome-192x192.png', sizes: '192x192', type: 'image/png' }, { src: '/android-chrome-512x512.png', sizes: '512x512', type: 'image/png' }], theme_color: bg.value, background_color: bg.value, display: 'standalone' }, null, 2)) });
      files.push({ name: 'head-snippet.html', bytes: new TextEncoder().encode(snippet.get() + '\n') });
      ui.download(ui.zip(files), 'icons.zip');
      ui.toast('icons.zip — ' + files.length + ' files');
    });
  }
  layout(); render();
  if (document.fonts) document.fonts.load('600 40px "Red Hat Display"').then(render);
});
