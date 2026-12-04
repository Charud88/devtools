/* Shared UI helpers: element builder, toasts, clipboard, downloads, files, theme. */
(function () {
  var ui = {};

  ui.esc = function (s) {
    return String(s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  };

  /* h('div.cls#id', {attr}, children...) — tiny element builder */
  ui.h = function (sel, attrs) {
    var m = sel.split(/(?=[.#])/), el = document.createElement(m[0] || 'div');
    for (var i = 1; i < m.length; i++) {
      if (m[i][0] === '.') el.classList.add(m[i].slice(1)); else el.id = m[i].slice(1);
    }
    var kids = Array.prototype.slice.call(arguments, 2);
    if (attrs && (typeof attrs !== 'object' || attrs instanceof Node || Array.isArray(attrs))) { kids.unshift(attrs); attrs = null; }
    if (attrs) Object.keys(attrs).forEach(function (k) {
      var v = attrs[k];
      if (v == null || v === false) return;
      if (k === 'html') el.innerHTML = v;
      else if (k === 'text') el.textContent = v;
      else if (k.slice(0, 2) === 'on') el.addEventListener(k.slice(2), v);
      else if (k === 'value') el.value = v;
      else el.setAttribute(k, v === true ? '' : v);
    });
    (function add(list) {
      list.forEach(function (c) {
        if (c == null || c === false) return;
        if (Array.isArray(c)) return add(c);
        el.appendChild(c instanceof Node ? c : document.createTextNode(String(c)));
      });
    })(kids);
    return el;
  };

  ui.iconBtn = function (icon, label, onclick, extra) {
    var b = ui.h('button.icon-btn', Object.assign({ type: 'button', 'aria-label': label, title: label, onclick: onclick, html: D88.icon(icon) }, extra || {}));
    return b;
  };

  /* Toasts */
  var toastHost;
  ui.toast = function (msg, kind) {
    if (!toastHost) { toastHost = ui.h('div.toasts', { role: 'status', 'aria-live': 'polite' }); document.body.appendChild(toastHost); }
    var t = ui.h('div.toast' + (kind === 'error' ? '.toast--error' : ''), { html: D88.icon(kind === 'error' ? 'alert' : 'check') });
    t.appendChild(document.createTextNode(msg));
    toastHost.appendChild(t);
    setTimeout(function () { t.style.opacity = '0'; t.style.transition = 'opacity .25s'; }, 1700);
    setTimeout(function () { t.remove(); }, 2000);
  };

  /* Clipboard (with a fallback for browsers that block the async API) */
  ui.copy = function (text, what) {
    function fallback() {
      var ta = ui.h('textarea', { style: 'position:fixed;left:-9999px;top:0', readonly: true });
      ta.value = text; document.body.appendChild(ta); ta.select();
      var ok = false; try { ok = document.execCommand('copy'); } catch (e) {}
      ta.remove();
      ok ? ui.toast((what || 'Copied') + ' to clipboard') : ui.toast('Copy failed — select and copy manually', 'error');
    }
    if (!text) { ui.toast('Nothing to copy', 'error'); return; }
    if (navigator.clipboard && window.isSecureContext) {
      navigator.clipboard.writeText(text).then(function () { ui.toast((what || 'Copied') + ' to clipboard'); }, fallback);
    } else fallback();
  };
  ui.paste = function () {
    if (navigator.clipboard && navigator.clipboard.readText) {
      return navigator.clipboard.readText().catch(function () {
        ui.toast('Clipboard blocked — press Ctrl/⌘ + V instead', 'error'); return null;
      });
    }
    ui.toast('Clipboard blocked — press Ctrl/⌘ + V instead', 'error');
    return Promise.resolve(null);
  };

  /* Downloads */
  ui.download = function (data, filename, type) {
    var blob = data instanceof Blob ? data : new Blob([data], { type: type || 'text/plain;charset=utf-8' });
    var url = URL.createObjectURL(blob);
    var a = ui.h('a', { href: url, download: filename });
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(function () { URL.revokeObjectURL(url); }, 1500);
  };

  /* Files */
  ui.pickFile = function (accept) {
    return new Promise(function (resolve) {
      var inp = ui.h('input', { type: 'file', accept: accept || '', style: 'display:none' });
      inp.addEventListener('change', function () { resolve(inp.files[0] || null); inp.remove(); });
      document.body.appendChild(inp); inp.click();
    });
  };
  ui.readText = function (file) { return file.text ? file.text() : new Response(file).text(); };
  ui.readBytes = function (file) { return file.arrayBuffer().then(function (b) { return new Uint8Array(b); }); };
  ui.formatBytes = function (n) {
    if (n < 1024) return n + ' B';
    if (n < 1048576) return (n / 1024).toFixed(1) + ' KB';
    return (n / 1048576).toFixed(2) + ' MB';
  };
  ui.debounce = function (fn, ms) {
    var t; return function () { var a = arguments, s = this; clearTimeout(t); t = setTimeout(function () { fn.apply(s, a); }, ms); };
  };

  /* Theme */
  var mq = window.matchMedia ? window.matchMedia('(prefers-color-scheme: dark)') : null;
  ui.applyTheme = function () {
    var pref = D88.store.get('theme') || 'system';
    var dark = pref === 'dark' || (pref === 'system' && mq && mq.matches);
    document.documentElement.setAttribute('data-theme', dark ? 'dark' : 'light');
    var btn = document.getElementById('theme-btn');
    if (btn) {
      btn.innerHTML = D88.icon(dark ? 'sun' : 'moon');
      btn.setAttribute('aria-label', dark ? 'Switch to light theme' : 'Switch to dark theme');
      btn.title = btn.getAttribute('aria-label');
    }
  };
  if (mq && mq.addEventListener) mq.addEventListener('change', function () { ui.applyTheme(); });

  /* CRC-32 and a minimal ZIP writer (stored, no compression) for multi-file downloads. */
  var CRC_T = (function () { var t = new Uint32Array(256); for (var n = 0; n < 256; n++) { var c = n; for (var k = 0; k < 8; k++) c = c & 1 ? 0xEDB88320 ^ (c >>> 1) : c >>> 1; t[n] = c >>> 0; } return t; })();
  ui.crc32 = function (bytes) { var c = 0xFFFFFFFF; for (var i = 0; i < bytes.length; i++) c = CRC_T[(c ^ bytes[i]) & 255] ^ (c >>> 8); return (c ^ 0xFFFFFFFF) >>> 0; };
  ui.zip = function (files) { // files: [{ name, bytes: Uint8Array }]
    var enc = new TextEncoder(), parts = [], central = [], offset = 0;
    function u16(v) { return [v & 255, (v >>> 8) & 255]; }
    function u32(v) { return [v & 255, (v >>> 8) & 255, (v >>> 16) & 255, (v >>> 24) & 255]; }
    files.forEach(function (f) {
      var name = enc.encode(f.name), crc = ui.crc32(f.bytes), size = f.bytes.length;
      var local = [].concat([0x50, 0x4b, 0x03, 0x04], u16(20), u16(0x0800), u16(0), u16(0), u16(0x21), u32(crc), u32(size), u32(size), u16(name.length), u16(0));
      parts.push(new Uint8Array(local), name, f.bytes);
      central.push(new Uint8Array([].concat([0x50, 0x4b, 0x01, 0x02], u16(20), u16(20), u16(0x0800), u16(0), u16(0), u16(0x21), u32(crc), u32(size), u32(size), u16(name.length), u16(0), u16(0), u16(0), u16(0), u32(0), u32(offset))), name);
      offset += local.length + name.length + size;
    });
    var cdSize = central.reduce(function (s, p) { return s + p.length; }, 0);
    var end = new Uint8Array([].concat([0x50, 0x4b, 0x05, 0x06], u16(0), u16(0), u16(files.length), u16(files.length), u32(cdSize), u32(offset), u16(0)));
    return new Blob(parts.concat(central, [end]), { type: 'application/zip' });
  };
  ui.canvasBytes = function (canvas, type) {
    return new Promise(function (res) { canvas.toBlob(function (b) { b.arrayBuffer().then(function (a) { res(new Uint8Array(a)); }); }, type || 'image/png'); });
  };
  ui.downloadCanvas = function (canvas, name, type) { canvas.toBlob(function (b) { ui.download(b, name); }, type || 'image/png', 0.92); };

  /* MD5 (legacy checksums only — not for security). Compact RFC 1321 implementation. */
  ui.md5 = function (bytes) {
    var K = [], S = [7, 12, 17, 22, 5, 9, 14, 20, 4, 11, 16, 23, 6, 10, 15, 21];
    for (var i = 0; i < 64; i++) K[i] = Math.floor(Math.abs(Math.sin(i + 1)) * 4294967296) >>> 0;
    var len = bytes.length, nBlk = ((len + 8) >>> 6) + 1, words = new Uint32Array(nBlk * 16);
    for (i = 0; i < len; i++) words[i >> 2] |= bytes[i] << ((i % 4) * 8);
    words[len >> 2] |= 0x80 << ((len % 4) * 8);
    words[nBlk * 16 - 2] = (len * 8) >>> 0; words[nBlk * 16 - 1] = Math.floor(len / 536870912);
    var a0 = 0x67452301, b0 = 0xefcdab89, c0 = 0x98badcfe, d0 = 0x10325476;
    for (var blk = 0; blk < nBlk; blk++) {
      var A = a0, B = b0, C = c0, D = d0;
      for (i = 0; i < 64; i++) {
        var F, g, r = Math.floor(i / 16);
        if (r === 0) { F = (B & C) | (~B & D); g = i; }
        else if (r === 1) { F = (D & B) | (~D & C); g = (5 * i + 1) % 16; }
        else if (r === 2) { F = B ^ C ^ D; g = (3 * i + 5) % 16; }
        else { F = C ^ (B | ~D); g = (7 * i) % 16; }
        F = (F + A + K[i] + words[blk * 16 + g]) >>> 0;
        A = D; D = C; C = B;
        var s = S[r * 4 + (i % 4)];
        B = (B + ((F << s) | (F >>> (32 - s)))) >>> 0;
      }
      a0 = (a0 + A) >>> 0; b0 = (b0 + B) >>> 0; c0 = (c0 + C) >>> 0; d0 = (d0 + D) >>> 0;
    }
    return [a0, b0, c0, d0].map(function (v) { var h = ''; for (var j = 0; j < 4; j++) h += ((v >>> (j * 8)) & 255).toString(16).padStart(2, '0'); return h; }).join('');
  };
  ui.hex = function (buf) { return Array.prototype.map.call(new Uint8Array(buf), function (b) { return b.toString(16).padStart(2, '0'); }).join(''); };
  ui.b64url = function (bytes) { var s = ''; bytes = new Uint8Array(bytes); for (var i = 0; i < bytes.length; i++) s += String.fromCharCode(bytes[i]); return btoa(s).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, ''); };
  ui.b64urlDecode = function (s) { s = s.replace(/-/g, '+').replace(/_/g, '/'); while (s.length % 4) s += '='; var bin = atob(s), out = new Uint8Array(bin.length); for (var i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i); return out; };
  ui.b64 = function (bytes) { var s = ''; bytes = new Uint8Array(bytes); for (var i = 0; i < bytes.length; i += 0x8000) s += String.fromCharCode.apply(null, bytes.subarray(i, i + 0x8000)); return btoa(s); };
  ui.pem = function (label, bytes) { return '-----BEGIN ' + label + '-----\n' + ui.b64(bytes).replace(/(.{64})/g, '$1\n').replace(/\n$/, '') + '\n-----END ' + label + '-----\n'; };
  ui.unpem = function (pem) { var b = pem.replace(/-----[^-]+-----/g, '').replace(/\s+/g, ''); var bin = atob(b), out = new Uint8Array(bin.length); for (var i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i); return out; };
  ui.rand = function (n) { var a = new Uint8Array(n); crypto.getRandomValues(a); return a; };
  /* Unbiased random integer in [0, max) */
  ui.randInt = function (max) { var lim = Math.floor(4294967296 / max) * max, v = new Uint32Array(1); do { crypto.getRandomValues(v); } while (v[0] >= lim); return v[0] % max; };

  ui.isMac = /Mac|iPhone|iPad/.test(navigator.platform || navigator.userAgent);
  ui.mod = ui.isMac ? '⌘' : 'Ctrl';

  D88.ui = ui;
})();
