/* URL Parser — every part of a URL, plus each query parameter decoded. */
D88.defineTool('url-parser', function (kit) {
  var ui = kit.ui, esc = ui.esc;
  var url = kit.field({ placeholder: 'https://user:pass@api.digit88.com:8443/v2/orders/42?status=open&tag=a%20b&tag=c#items', mono: true, onInput: run });
  url.input.style.flex = '1 1 600px'; url.input.style.height = '44px';
  kit.add(kit.toolbar(url));
  var parts = kit.outPane('Parts', { minHeight: 300 });
  var params = kit.outPane('Query parameters', { minHeight: 300, actions: [ui.iconBtn('copy', 'Copy parameters as JSON', function () { ui.copy(JSON.stringify(lastParams, null, 2)); })] });
  kit.add(kit.panes(parts, params));
  url.input.focus();
  var lastParams = {};

  function row(k, v, mono) { return '<tr><td class="txt" style="width:150px;color:var(--text-3)">' + k + '</td><td' + (mono === false ? ' class="txt"' : '') + '>' + (v === '' || v == null ? '<span class="placeholder">—</span>' : esc(v)) + '</td></tr>'; }
  function run() {
    var s = url.value.trim();
    if (!s) { parts.html('<span class="placeholder">Paste a URL above.</span>'); params.html(''); parts.setStatus(''); return; }
    var u;
    try { u = new URL(s); } catch (e) {
      try { u = new URL('https://' + s); parts.setStatus('No scheme given — read as https://'); } catch (e2) { parts.html('<div class="err-box">Not a valid URL</div>'); params.html(''); return; }
    }
    if (u.href === s || s.indexOf('://') !== -1) parts.setStatus('');
    var segs = u.pathname.split('/').filter(Boolean).map(function (p) { try { return decodeURIComponent(p); } catch (e) { return p; } });
    parts.html('<table class="tbl"><tbody>' +
      row('Protocol', u.protocol.replace(':', '')) + row('Username', u.username) + row('Password', u.password ? '••••••' : '') +
      row('Host', u.hostname) + row('Port', u.port || '(default ' + ({ 'http:': 80, 'https:': 443, 'ftp:': 21, 'ws:': 80, 'wss:': 443 }[u.protocol] || '—') + ')') +
      row('Origin', u.origin) + row('Path', u.pathname) + row('Path segments', segs.length ? segs.join('  ›  ') : '') +
      row('Query string', u.search) + row('Fragment', u.hash) +
      row('TLD', (u.hostname.match(/\.([a-z]{2,})$/i) || [])[1] || '') + '</tbody></table>');
    lastParams = {};
    var list = [];
    u.searchParams.forEach(function (v, k) {
      list.push([k, v]);
      if (k in lastParams) lastParams[k] = [].concat(lastParams[k], v); else lastParams[k] = v;
    });
    params.html(list.length ? '<table class="tbl"><thead><tr><th>Key</th><th>Value (decoded)</th></tr></thead><tbody>' +
      list.map(function (p) { return '<tr><td>' + esc(p[0]) + '</td><td>' + (p[1] ? esc(p[1]) : '<span class="placeholder">(empty)</span>') + '</td></tr>'; }).join('') + '</tbody></table>'
      : '<span class="placeholder">No query parameters.</span>');
    params.setStatus(list.length + (list.length === 1 ? ' parameter' : ' parameters'));
  }
  url.set('https://user:pass@api.digit88.com:8443/v2/orders/42?status=open&tag=a%20b&tag=c#items');
  run();
});
