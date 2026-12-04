/* HTTP Client — send real requests from the browser (needs a network connection; subject to CORS). */
D88.defineTool('http-client', function (kit) {
  var h = kit.h, ui = kit.ui, esc = ui.esc;
  var method = kit.select('Method', ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'HEAD', 'OPTIONS'].map(function (m) { return { value: m, label: m }; }), 'GET');
  var url = kit.field({ placeholder: 'https://httpbin.org/anything', mono: true, value: 'https://httpbin.org/anything?hello=digit88' });
  url.input.style.flex = '1 1 460px'; url.input.style.height = '44px';
  var send = kit.button('Send', 'arrow-right', go);
  kit.add(kit.toolbar(method, url, send));

  var headers = kit.editor({ title: 'Headers (Name: value per line)', placeholder: 'Accept: application/json\nAuthorization: Bearer …', minHeight: 120, drop: false });
  headers.set('Accept: application/json');
  var body = kit.editor({ title: 'Body', placeholder: '{ "name": "Priya" }', minHeight: 120 });
  kit.add(kit.panes(headers, body));

  var resHead = kit.outPane('Response headers', { minHeight: 220 });
  var resBody = kit.editor({ title: 'Response body', readonly: true, minHeight: 220, downloadName: 'response.txt' });
  var lower = kit.panes(resHead, resBody); lower.style.marginTop = '14px';
  kit.add(lower);
  kit.add(h('p.small.muted', { style: 'margin-top:12px' }, 'Requests go straight from your browser to the server you enter — nothing passes through Digit88. Browsers block responses from servers that do not allow cross-origin (CORS) requests; use cURL for those. This tool is the one exception to “works offline”.'));
  kit.key('mod+enter', go);

  var ctrl = null;
  kit.onDestroy(function () { if (ctrl) ctrl.abort(); });
  function go() {
    var u = url.value.trim();
    if (!/^https?:\/\//i.test(u)) return ui.toast('Enter a full http(s):// URL', 'error');
    var hdrs = {};
    headers.get().split('\n').forEach(function (l) { var i = l.indexOf(':'); if (i > 0) hdrs[l.slice(0, i).trim()] = l.slice(i + 1).trim(); });
    var m = method.value, opts = { method: m, headers: hdrs };
    if (['GET', 'HEAD'].indexOf(m) === -1 && body.get()) opts.body = body.get();
    if (ctrl) ctrl.abort();
    ctrl = new AbortController(); opts.signal = ctrl.signal;
    var t0 = performance.now();
    resHead.html('<span class="placeholder">Sending…</span>'); resBody.set(''); resHead.setStatus('');
    fetch(u, opts).then(function (r) {
      var ms = Math.round(performance.now() - t0), rows = '';
      r.headers.forEach(function (v, k) { rows += '<tr><td>' + esc(k) + '</td><td>' + esc(v) + '</td></tr>'; });
      resHead.html('<table class="tbl"><tbody>' + (rows || '<tr><td class="txt">No headers exposed (CORS limits which headers a page can read)</td></tr>') + '</tbody></table>');
      resHead.setStatus('<span class="' + (r.ok ? 'stat-ok' : 'stat-bad') + '">' + r.status + ' ' + esc(r.statusText) + '</span> · ' + ms + ' ms');
      return r.text().then(function (t) {
        var ct = r.headers.get('content-type') || '';
        if (/json/.test(ct)) { try { t = JSON.stringify(JSON.parse(t), null, 2); } catch (e) {} }
        resBody.set(t);
      });
    }).catch(function (e) {
      if (e.name === 'AbortError') return;
      resHead.html('<div class="err-box">' + esc(navigator.onLine === false ? 'You are offline — this tool needs a network connection.' : 'Request failed: ' + e.message + '\n\nCommon causes: the server does not allow cross-origin requests (CORS), the address is wrong, or the network blocks it.') + '</div>');
    });
  }
});
