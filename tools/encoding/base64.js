/* Base64 Encode / Decode — text or files, standard or URL-safe, optional data URL. */
D88.defineTool('base64', function (kit) {
  var h = kit.h, ui = kit.ui;
  var fileBytes = null, fileInfo = null;   // set when a file is loaded for encoding
  var lastDecoded = null;                  // Uint8Array of the last decode

  var mode = kit.seg([{ value: 'encode', label: 'Encode' }, { value: 'decode', label: 'Decode' }], 'encode', function () {
    fileBytes = null; fileInfo = null; refreshLabels(); run();
  }, 'Direction');
  var urlSafe = kit.check('URL-safe (- _ no padding)', false, run);
  var dataUrl = kit.check('Data URL for files', true, run);
  var wrap76 = kit.check('Wrap at 76 chars', false, run);
  var swapBtn = kit.button('Swap', 'swap', swap, 'ghost');

  kit.add(kit.toolbar(mode, kit.divider(), urlSafe, wrap76, dataUrl, kit.spacer(), swapBtn));

  var input = kit.editor({
    title: 'Text to encode', placeholder: 'Type or paste text — or drop any file to encode its bytes', wrap: true,
    onInput: function () { fileBytes = null; fileInfo = null; run(); },
    onFile: onFile
  });
  var downloadBin = kit.h('button.icon-btn', { type: 'button', title: 'Download decoded file', 'aria-label': 'Download decoded file', html: kit.icon('file'), hidden: true,
    onclick: function () { if (lastDecoded) ui.download(new Blob([lastDecoded], { type: sniff(lastDecoded).mime }), 'decoded.' + sniff(lastDecoded).ext); } });
  var output = kit.editor({ title: 'Base64', readonly: true, wrap: true, actions: [downloadBin],
    downloadName: function () { return mode.value === 'encode' ? (fileInfo ? fileInfo.name + '.b64.txt' : 'base64.txt') : 'decoded.txt'; } });
  kit.add(kit.panes(input, output));
  input.focus();

  kit.key('mod+enter', swap);

  function refreshLabels() {
    var enc = mode.value === 'encode';
    input.head.querySelector('.pane__title').textContent = enc ? 'Text to encode' : 'Base64 to decode';
    output.head.querySelector('.pane__title').textContent = enc ? 'Base64' : 'Decoded';
    input.textarea.placeholder = enc ? 'Type or paste text — or drop any file to encode its bytes' : 'Paste Base64 or a data: URL. Whitespace and URL-safe characters are handled.';
    dataUrl.el.hidden = !enc; wrap76.el.hidden = !enc;
  }

  function onFile(file) {
    if (mode.value === 'decode') {
      ui.readText(file).then(function (t) { input.set(t); run(); });
      return;
    }
    ui.readBytes(file).then(function (bytes) {
      fileBytes = bytes; fileInfo = { name: file.name, type: file.type || 'application/octet-stream', size: file.size };
      input.set('');
      input.textarea.placeholder = 'File loaded: ' + file.name + ' (' + ui.formatBytes(file.size) + '). Type here to encode text instead.';
      run();
      ui.toast('Encoded ' + file.name);
    });
  }

  function bytesToB64(bytes) {
    var bin = '', chunk = 0x8000;
    for (var i = 0; i < bytes.length; i += chunk) bin += String.fromCharCode.apply(null, bytes.subarray(i, i + chunk));
    return btoa(bin);
  }
  function b64ToBytes(s) {
    var bin = atob(s), out = new Uint8Array(bin.length);
    for (var i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
    return out;
  }

  function encode() {
    var bytes = fileBytes || new TextEncoder().encode(input.get());
    if (!bytes.length) return '';
    var b64 = bytesToB64(bytes);
    if (urlSafe.value) b64 = b64.replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
    if (wrap76.value) b64 = b64.replace(/(.{76})/g, '$1\n').replace(/\n$/, '');
    if (fileBytes && dataUrl.value && !urlSafe.value) b64 = 'data:' + fileInfo.type + ';base64,' + b64.replace(/\n/g, '');
    return b64;
  }

  function decode(src) {
    var s = src.trim();
    var m = /^data:([^;,]*)(;[^,]*)?,/i.exec(s);
    if (m) s = s.slice(m[0].length);
    s = s.replace(/\s+/g, '').replace(/-/g, '+').replace(/_/g, '/');
    if (/[^A-Za-z0-9+/=]/.test(s)) {
      var bad = s.match(/[^A-Za-z0-9+/=]/)[0];
      throw new Error('Not valid Base64: unexpected character “' + bad + '”.');
    }
    s = s.replace(/=+$/, '');
    if (s.length % 4 === 1) throw new Error('Not valid Base64: the length is wrong (one character too many or too few).');
    while (s.length % 4) s += '=';
    return b64ToBytes(s);
  }

  function run() {
    output.setStatus(''); downloadBin.hidden = true; lastDecoded = null;
    try {
      if (mode.value === 'encode') {
        var out = encode();
        output.set(out);
        if (out) output.setStatus('<span class="ok">Encoded' + (fileInfo ? ' ' + ui.esc(fileInfo.name) : '') + '</span>');
      } else {
        if (!input.get().trim()) { output.set(''); return; }
        var bytes = decode(input.get());
        lastDecoded = bytes;
        var text = null;
        try { text = new TextDecoder('utf-8', { fatal: true }).decode(bytes); } catch (e) { text = null; }
        var printable = text != null && !/[\x00-\x08\x0E-\x1F]/.test(text);
        if (printable) {
          output.set(text);
          output.setStatus('<span class="ok">Decoded · UTF-8 text</span>');
        } else {
          var info = sniff(bytes);
          output.set('Binary data — ' + bytes.length.toLocaleString() + ' bytes' + (info.label ? ' (looks like ' + info.label + ')' : '') + '.\nUse the file button above to download it.\n\nHex preview:\n' + hexPreview(bytes));
          output.setStatus('<span class="ok">Decoded · binary</span>');
          downloadBin.hidden = false;
        }
      }
    } catch (err) {
      output.set('');
      output.setStatus('<span class="err">' + ui.esc(err.message) + '</span>');
    }
  }

  function swap() {
    var out = output.get();
    if (fileBytes || downloadBin.hidden === false) { ui.toast('Swap works with text only', 'error'); return; }
    mode.set(mode.value === 'encode' ? 'decode' : 'encode', true);
    refreshLabels();
    input.set(out); run(); input.focus();
  }

  function hexPreview(b) {
    var lines = [];
    for (var i = 0; i < Math.min(b.length, 128); i += 16) {
      var row = Array.prototype.slice.call(b.subarray(i, i + 16)).map(function (x) { return (x < 16 ? '0' : '') + x.toString(16); });
      lines.push(('0000' + i.toString(16)).slice(-4) + '  ' + row.join(' '));
    }
    if (b.length > 128) lines.push('…');
    return lines.join('\n');
  }

  function sniff(b) {
    function at(sig, off) { off = off || 0; for (var i = 0; i < sig.length; i++) if (b[off + i] !== sig[i]) return false; return true; }
    if (at([0x89, 0x50, 0x4e, 0x47])) return { label: 'a PNG image', ext: 'png', mime: 'image/png' };
    if (at([0xff, 0xd8, 0xff])) return { label: 'a JPEG image', ext: 'jpg', mime: 'image/jpeg' };
    if (at([0x47, 0x49, 0x46, 0x38])) return { label: 'a GIF image', ext: 'gif', mime: 'image/gif' };
    if (at([0x52, 0x49, 0x46, 0x46]) && at([0x57, 0x45, 0x42, 0x50], 8)) return { label: 'a WebP image', ext: 'webp', mime: 'image/webp' };
    if (at([0x25, 0x50, 0x44, 0x46])) return { label: 'a PDF', ext: 'pdf', mime: 'application/pdf' };
    if (at([0x50, 0x4b, 0x03, 0x04])) return { label: 'a ZIP archive', ext: 'zip', mime: 'application/zip' };
    if (at([0x1f, 0x8b])) return { label: 'gzip data', ext: 'gz', mime: 'application/gzip' };
    return { label: '', ext: 'bin', mime: 'application/octet-stream' };
  }

  refreshLabels();
});
