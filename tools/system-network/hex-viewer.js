/* Hex Viewer — any file as a hex dump with ASCII, offsets, paging and search (hex bytes or text). */
D88.defineTool('hex-viewer', function (kit) {
  var h = kit.h, ui = kit.ui, esc = ui.esc;
  var pick = kit.button('Open a file', 'upload', function () { ui.pickFile('').then(load); });
  var width = kit.seg([{ value: '16', label: '16 bytes/row' }, { value: '8', label: '8' }, { value: '32', label: '32' }], '16', function () { page = 0; draw(); }, 'Row width');
  var find = kit.field({ placeholder: 'Find text, or hex like 89 50 4E 47', mono: true, width: '260px', onInput: ui.debounce(search, 250) });
  var go = kit.field({ placeholder: 'Go to offset (0x1F0)', mono: true, width: '170px' });
  go.input.addEventListener('keydown', function (e) { if (e.key === 'Enter') { var o = parseInt(go.value, /^0x/i.test(go.value) ? 16 : 10); if (!isNaN(o) && bytes) { page = Math.floor(o / perPage()); hit = o; draw(); } } });
  kit.add(kit.toolbar(pick, width, find, go));

  var drop = h('div.dropzone', { html: kit.icon('upload') + '<strong>Drop any file to view its bytes</strong><span>Read locally — nothing is uploaded</span>' });
  var dump = h('pre', { style: 'margin:0;font-family:var(--font-mono);font-size:13px;line-height:1.7;white-space:pre;overflow:auto;padding:14px 16px' });
  var nav = h('div', { style: 'display:flex;gap:8px;align-items:center;padding:10px 16px;border-top:1px solid var(--border)' });
  var pane = kit.pane('Bytes', h('div', { style: 'width:100%' }, drop, dump, nav));
  kit.add(pane);
  var meta = h('div.small.muted', { style: 'margin-top:10px;font-family:var(--font-mono)' }); kit.add(meta);

  var bytes = null, name = '', page = 0, hit = -1, hits = [], hitLen = 0;
  drop.addEventListener('click', function () { pick.click(); });
  ['dragenter', 'dragover'].forEach(function (ev) { pane.addEventListener(ev, function (e) { e.preventDefault(); drop.classList.add('is-drag'); }); });
  pane.addEventListener('drop', function (e) { e.preventDefault(); drop.classList.remove('is-drag'); if (e.dataTransfer.files[0]) load(e.dataTransfer.files[0]); });

  function perRow() { return +width.value; }
  function perPage() { return perRow() * 64; }
  function load(f) {
    if (!f) return;
    if (f.size > 200 * 1048576) return ui.toast('Files up to 200 MB', 'error');
    ui.readBytes(f).then(function (b) { bytes = b; name = f.name; page = 0; hit = -1; hits = []; drop.hidden = true; draw(); search(); });
  }
  function draw() {
    if (!bytes) { dump.textContent = ''; nav.innerHTML = ''; return; }
    var R = perRow(), start = page * perPage(), end = Math.min(bytes.length, start + perPage()), lines = [], hex = function (n, w) { return n.toString(16).padStart(w, '0'); };
    for (var off = start; off < end; off += R) {
      var hx = '', as = '';
      for (var i = 0; i < R; i++) {
        var p = off + i, inHit = hits.some(function (x) { return p >= x && p < x + hitLen; });
        if (p < end) { var b = bytes[p], cell = hex(b, 2), ch = b >= 32 && b < 127 ? esc(String.fromCharCode(b)) : '<span style="color:var(--text-3)">.</span>';
          hx += (inHit ? '<mark class="hl0">' + cell + '</mark>' : (b === 0 ? '<span style="color:var(--text-3)">' + cell + '</span>' : cell)) + (i === R / 2 - 1 ? '  ' : ' ');
          as += inHit ? '<mark class="hl0">' + ch + '</mark>' : ch; }
        else { hx += '   ' + (i === R / 2 - 1 ? ' ' : ''); }
      }
      lines.push('<span style="color:var(--accent-text)">' + hex(off, 8) + '</span>  ' + hx + ' │' + as + '│');
    }
    dump.innerHTML = lines.join('\n');
    var pages = Math.ceil(bytes.length / perPage());
    nav.innerHTML = '';
    nav.append(kit.button('Previous', null, function () { if (page > 0) { page--; draw(); } }, 'ghost'), h('span.small.muted', { style: 'font-family:var(--font-mono)' }, 'Page ' + (page + 1) + ' / ' + pages + ' · bytes ' + start + '–' + (end - 1)), kit.button('Next', null, function () { if (page < pages - 1) { page++; draw(); } }, 'ghost'));
    meta.textContent = name + ' · ' + bytes.length.toLocaleString() + ' bytes (' + ui.formatBytes(bytes.length) + ')' + (hits.length ? ' · ' + hits.length + (hits.length >= 1000 ? '+' : '') + ' matches' : '');
  }
  function search() {
    hits = []; hitLen = 0;
    var q = find.value.trim(); if (!bytes || !q) { draw(); return; }
    var needle = /^([0-9a-f]{2}\s*)+$/i.test(q) && /\s/.test(q) || /^[0-9a-f]{2}$/i.test(q) ? q.split(/\s+/).map(function (x) { return parseInt(x, 16); }) : Array.from(new TextEncoder().encode(q));
    hitLen = needle.length;
    outer: for (var i = 0; i <= bytes.length - needle.length && hits.length < 1000; i++) { for (var j = 0; j < needle.length; j++) if (bytes[i + j] !== needle[j]) continue outer; hits.push(i); }
    if (hits.length) page = Math.floor(hits[0] / perPage());
    draw();
  }
});
