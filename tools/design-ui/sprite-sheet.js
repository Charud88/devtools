/* Image Sprite Sheet Generator — pack images into one PNG with CSS classes and JSON coordinates. */
D88.defineTool('sprite-sheet', function (kit) {
  var h = kit.h, ui = kit.ui;
  var layoutSel = kit.seg([{ value: 'grid', label: 'Grid' }, { value: 'row', label: 'Row' }, { value: 'col', label: 'Column' }, { value: 'pack', label: 'Packed' }], 'grid', build, 'Layout');
  var gap = kit.field({ label: 'Gap (px)', type: 'number', value: '2', width: '64px', min: 0, onInput: build });
  var prefix = kit.field({ label: 'CSS prefix', value: 'icon', width: '100px', onInput: build });
  var add = kit.button('Add images', 'upload', function () {
    var inp = h('input', { type: 'file', accept: 'image/*', multiple: true, style: 'display:none' });
    inp.addEventListener('change', function () { loadAll(inp.files); inp.remove(); }); document.body.appendChild(inp); inp.click();
  });
  var clear = kit.button('Clear', 'trash', function () { items = []; build(); }, 'ghost');
  var dl = kit.button('Download PNG', 'download', function () { if (!items.length) return ui.toast('Add images first', 'error'); ui.downloadCanvas(canvas, 'sprite.png'); }, 'ghost');
  kit.add(kit.toolbar(add, layoutSel, gap, prefix, kit.spacer(), clear, dl));

  var canvas = h('canvas', { width: 1, height: 1, style: 'max-width:100%;image-rendering:pixelated;background:repeating-conic-gradient(var(--surface-2) 0 25%, var(--surface) 0 50%) 0 0/16px 16px' });
  var drop = h('div.dropzone', { html: kit.icon('upload') + '<strong>Drop several images here</strong><span>PNG, SVG, JPEG, WebP — packed in your browser</span>' });
  var prevBody = h('div', { style: 'width:100%;padding:14px;display:grid;gap:10px;justify-items:center' }, drop, canvas);
  var prev = kit.pane('Sprite sheet', prevBody);
  var css = kit.editor({ title: 'CSS', readonly: true, minHeight: 260, downloadName: 'sprite.css' });
  kit.add(kit.panes(prev, css));
  var json = kit.editor({ title: 'JSON coordinates', readonly: true, minHeight: 160, downloadName: 'sprite.json' }); json.el.style.marginTop = '14px';
  kit.add(json);

  var items = [];
  drop.addEventListener('click', function () { add.click(); });
  ['dragenter', 'dragover'].forEach(function (ev) { prev.addEventListener(ev, function (e) { e.preventDefault(); drop.classList.add('is-drag'); }); });
  prev.addEventListener('dragleave', function () { drop.classList.remove('is-drag'); });
  prev.addEventListener('drop', function (e) { e.preventDefault(); drop.classList.remove('is-drag'); loadAll(e.dataTransfer.files); });

  function loadAll(files) {
    var list = Array.prototype.filter.call(files, function (f) { return /^image\//.test(f.type); });
    Promise.all(list.map(function (f) { return new Promise(function (res) { var i = new Image(); i.onload = function () { res({ name: f.name.replace(/\.[^.]+$/, '').toLowerCase().replace(/[^a-z0-9-]+/g, '-'), img: i, w: i.naturalWidth || 64, h: i.naturalHeight || 64 }); }; i.onerror = function () { res(null); }; i.src = URL.createObjectURL(f); }); }))
      .then(function (r) { items = items.concat(r.filter(Boolean)); build(); });
  }
  function build() {
    drop.hidden = !!items.length;
    if (!items.length) { canvas.width = canvas.height = 1; css.set(''); json.set(''); css.setStatus(''); return; }
    var g = Math.max(0, +gap.value || 0), pos = [], W = 0, H = 0;
    if (layoutSel.value === 'row') { var x = 0; items.forEach(function (it) { pos.push([x, 0]); x += it.w + g; H = Math.max(H, it.h); }); W = x - g; }
    else if (layoutSel.value === 'col') { var y = 0; items.forEach(function (it) { pos.push([0, y]); y += it.h + g; W = Math.max(W, it.w); }); H = y - g; }
    else if (layoutSel.value === 'grid') {
      var cols = Math.ceil(Math.sqrt(items.length)), cw = Math.max.apply(null, items.map(function (i) { return i.w; })), ch = Math.max.apply(null, items.map(function (i) { return i.h; }));
      items.forEach(function (it, i) { pos.push([(i % cols) * (cw + g), Math.floor(i / cols) * (ch + g)]); });
      W = cols * (cw + g) - g; H = Math.ceil(items.length / cols) * (ch + g) - g;
    } else { // shelf packing, tallest first
      var order = items.map(function (it, i) { return i; }).sort(function (a, b) { return items[b].h - items[a].h; });
      var maxW = Math.max(Math.max.apply(null, items.map(function (i) { return i.w; })), Math.ceil(Math.sqrt(items.reduce(function (s, i) { return s + (i.w + g) * (i.h + g); }, 0)) * 1.1));
      var sx = 0, sy = 0, sh = 0; pos = new Array(items.length);
      order.forEach(function (i) { var it = items[i]; if (sx + it.w > maxW) { sx = 0; sy += sh + g; sh = 0; } pos[i] = [sx, sy]; sx += it.w + g; sh = Math.max(sh, it.h); W = Math.max(W, sx - g); });
      H = sy + sh;
    }
    canvas.width = Math.max(1, W); canvas.height = Math.max(1, H);
    var c = canvas.getContext('2d'); c.clearRect(0, 0, W, H);
    items.forEach(function (it, i) { c.drawImage(it.img, pos[i][0], pos[i][1], it.w, it.h); });
    var p = prefix.value || 'icon';
    css.set('.' + p + ' {\n  display: inline-block;\n  background-image: url("sprite.png");\n  background-repeat: no-repeat;\n}\n\n' + items.map(function (it, i) {
      return '.' + p + '-' + it.name + ' { width: ' + it.w + 'px; height: ' + it.h + 'px; background-position: ' + (-pos[i][0]) + 'px ' + (-pos[i][1]) + 'px; }';
    }).join('\n'));
    var frames = {}; items.forEach(function (it, i) { frames[it.name] = { x: pos[i][0], y: pos[i][1], w: it.w, h: it.h }; });
    json.set(JSON.stringify({ image: 'sprite.png', size: { w: W, h: H }, frames: frames }, null, 2));
    css.setStatus('<span class="ok">' + items.length + ' images · ' + W + ' × ' + H + ' px</span>');
  }
  build();
});
