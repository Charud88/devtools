/* Image to Base64 — image → data URI (plus CSS/HTML snippets), or data URI → image. */
D88.defineTool('image-base64', function (kit) {
  var h = kit.h, ui = kit.ui;
  var dataUri = '', meta = null;

  var mode = kit.seg([{ value: 'enc', label: 'Image → Base64' }, { value: 'dec', label: 'Base64 → Image' }], 'enc', layout, 'Direction');
  var fmt = kit.seg([{ value: 'uri', label: 'Data URI' }, { value: 'b64', label: 'Base64 only' }, { value: 'css', label: 'CSS background' }, { value: 'html', label: 'HTML <img>' }, { value: 'md', label: 'Markdown' }], 'uri', render, 'Output format');
  kit.add(kit.toolbar(mode, kit.divider(), fmt));

  /* Encode side */
  var drop = h('div.dropzone', { role: 'button', tabindex: '0', html: kit.icon('upload') + '<strong>Drop an image here, or click to choose</strong><span>PNG, JPEG, GIF, WebP, SVG, ICO — read on your device</span>' });
  var prev = h('div.img-prev', { hidden: true });
  var info = h('dl.kv');
  var left = kit.pane('Image', h('div', { style: 'width:100%' }, drop, prev, info));
  var output = kit.editor({ title: 'Data URI', readonly: true, wrap: true, downloadName: 'image-base64.txt' });
  var encPanes = kit.panes(left, output);

  /* Decode side */
  var dIn = kit.editor({ title: 'Base64 or data URI', placeholder: 'data:image/png;base64,iVBORw0KGgo…', wrap: true, onInput: ui.debounce(decode, 150), drop: false });
  var dPrev = h('div.img-prev');
  var dInfo = h('dl.kv');
  var dlBtn = ui.iconBtn('download', 'Download image', function () {
    if (!dPrev.querySelector('img')) return ui.toast('Nothing to download', 'error');
    fetch(dPrev.querySelector('img').src).then(function (r) { return r.blob(); }).then(function (b) { ui.download(b, 'image.' + (b.type.split('/')[1] || 'bin').replace('svg+xml', 'svg')); });
  });
  var decPanes = kit.panes(dIn, kit.pane('Preview', h('div', { style: 'width:100%' }, dPrev, dInfo), [dlBtn]));
  kit.add(encPanes, decPanes);

  drop.addEventListener('click', function () { ui.pickFile('image/*').then(load); });
  drop.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); drop.click(); } });
  ['dragenter', 'dragover'].forEach(function (ev) { left.addEventListener(ev, function (e) { e.preventDefault(); drop.classList.add('is-drag'); }); });
  left.addEventListener('dragleave', function () { drop.classList.remove('is-drag'); });
  left.addEventListener('drop', function (e) { e.preventDefault(); drop.classList.remove('is-drag'); if (e.dataTransfer.files[0]) load(e.dataTransfer.files[0]); });
  function onPaste(e) {
    if (mode.value !== 'enc') return;
    var item = Array.prototype.find.call((e.clipboardData || {}).items || [], function (i) { return i.type.indexOf('image/') === 0; });
    if (item) { load(item.getAsFile()); e.preventDefault(); }
  }
  document.addEventListener('paste', onPaste);
  kit.onDestroy(function () { document.removeEventListener('paste', onPaste); });

  function load(file) {
    if (!file) return;
    if (file.type && file.type.indexOf('image/') !== 0) return ui.toast('That file is not an image', 'error');
    var r = new FileReader();
    r.onload = function () {
      dataUri = r.result;
      meta = { name: file.name || 'pasted-image', type: file.type || 'image', size: file.size };
      var img = new Image();
      img.onload = function () { meta.w = img.naturalWidth; meta.h = img.naturalHeight; render(); };
      img.src = dataUri;
      prev.innerHTML = ''; prev.appendChild(img); prev.hidden = false;
      render();
    };
    r.readAsDataURL(file);
  }
  function render() {
    if (!dataUri) { output.set(''); return; }
    var b64 = dataUri.slice(dataUri.indexOf(',') + 1);
    var out = { uri: dataUri, b64: b64, css: 'background-image: url("' + dataUri + '");', html: '<img src="' + dataUri + '" alt=""' + (meta.w ? ' width="' + meta.w + '" height="' + meta.h + '"' : '') + '>', md: '![](' + dataUri + ')' }[fmt.value];
    output.set(out);
    info.innerHTML = '';
    [['File', meta.name], ['Type', meta.type], ['Size', ui.formatBytes(meta.size) + ' → ' + ui.formatBytes(b64.length) + ' as Base64 (+' + Math.round((b64.length / meta.size - 1) * 100) + '%)'], ['Dimensions', meta.w ? meta.w + ' × ' + meta.h + ' px' : '…']]
      .forEach(function (p) { info.appendChild(h('dt', p[0])); info.appendChild(h('dd', p[1])); });
    output.setStatus(b64.length > 100000 ? '<span class="err">Large — consider a normal image file instead of inlining</span>' : '<span class="ok">Ready to paste</span>');
  }

  function decode() {
    var s = dIn.get().trim().replace(/^url\(["']?|["']?\);?$/g, '').replace(/^background-image:\s*/i, '');
    dPrev.innerHTML = ''; dInfo.innerHTML = '';
    if (!s) { dPrev.innerHTML = '<span class="placeholder">Paste a data URI or raw Base64 to preview the image.</span>'; return; }
    if (!/^data:/.test(s)) {
      var raw = s.replace(/\s+/g, ''), type = 'image/png';
      if (/^\/9j\//.test(raw)) type = 'image/jpeg'; else if (/^R0lGOD/.test(raw)) type = 'image/gif'; else if (/^UklGR/.test(raw)) type = 'image/webp'; else if (/^PHN2Z|^PD94/.test(raw)) type = 'image/svg+xml';
      s = 'data:' + type + ';base64,' + raw;
    }
    var img = new Image();
    img.onload = function () {
      var bytes = Math.floor((s.length - s.indexOf(',') - 1) * 3 / 4);
      [['Type', s.slice(5, s.indexOf(';'))], ['Dimensions', img.naturalWidth + ' × ' + img.naturalHeight + ' px'], ['Approx. size', ui.formatBytes(bytes)]]
        .forEach(function (p) { dInfo.appendChild(h('dt', p[0])); dInfo.appendChild(h('dd', p[1])); });
    };
    img.onerror = function () { dPrev.innerHTML = '<div class="err-box">This does not decode to an image.</div>'; };
    img.src = s;
    dPrev.appendChild(img);
  }
  function layout() {
    var enc = mode.value === 'enc';
    encPanes.hidden = !enc; decPanes.hidden = enc; fmt.el.hidden = !enc;
    if (!enc) decode();
  }
  layout();
});
