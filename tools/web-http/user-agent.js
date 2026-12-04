/* User-Agent Inspector — browser, engine, OS and device from a user-agent string. */
D88.defineTool('user-agent', function (kit) {
  var ui = kit.ui, esc = ui.esc;
  var mine = kit.button('Use my browser', 'bolt', function () { input.set(navigator.userAgent); run(); }, 'ghost');
  kit.add(kit.toolbar(kit.spacer(), mine));
  var input = kit.editor({ title: 'User-agent string', wrap: true, minHeight: 120, onInput: run, drop: false });
  var out = kit.outPane('Parsed', { minHeight: 260 });
  kit.add(kit.panes(input, out));
  input.set(navigator.userAgent);

  function first(ua, list) {
    for (var i = 0; i < list.length; i++) { var m = list[i][1].exec(ua); if (m) return { name: list[i][0], version: (m[1] || '').replace(/_/g, '.') }; }
    return null;
  }
  var BROWSERS = [
    ['Edge', /Edg(?:e|A|iOS)?\/([\d.]+)/], ['Opera', /(?:OPR|Opera)\/([\d.]+)/], ['Samsung Internet', /SamsungBrowser\/([\d.]+)/], ['UC Browser', /UCBrowser\/([\d.]+)/],
    ['Brave', /Brave\/([\d.]+)/], ['Vivaldi', /Vivaldi\/([\d.]+)/], ['Yandex', /YaBrowser\/([\d.]+)/], ['Firefox', /(?:Firefox|FxiOS)\/([\d.]+)/],
    ['Chrome', /(?:Chrome|CriOS)\/([\d.]+)/], ['Safari', /Version\/([\d.]+).*Safari/], ['Internet Explorer', /(?:MSIE |Trident\/.*rv:)([\d.]+)/],
    ['curl', /curl\/([\d.]+)/], ['Postman', /PostmanRuntime\/([\d.]+)/], ['Python requests', /python-requests\/([\d.]+)/], ['Go HTTP client', /Go-http-client\/([\d.]+)/],
    ['Node fetch', /node-fetch\/([\d.]+)|undici/], ['okhttp', /okhttp\/([\d.]+)/], ['Googlebot', /Googlebot\/([\d.]+)/], ['Bingbot', /bingbot\/([\d.]+)/]
  ];
  var OS = [
    ['Windows', /Windows NT ([\d.]+)/], ['iOS', /(?:iPhone|iPad|iPod).*? OS ([\d_]+)/], ['Android', /Android ([\d.]+)/], ['macOS', /Mac OS X ([\d_.]+)/],
    ['ChromeOS', /CrOS [\w]+ ([\d.]+)/], ['Linux', /Linux()/], ['FreeBSD', /FreeBSD()/]
  ];
  var WIN = { '10.0': '10 / 11', '6.3': '8.1', '6.2': '8', '6.1': '7', '6.0': 'Vista', '5.1': 'XP' };
  var ENG = [['Blink', /Chrome\/|CriOS|Edg\//], ['Gecko', /Gecko\/\d/], ['WebKit', /AppleWebKit/], ['Trident', /Trident/], ['Presto', /Presto/]];
  function run() {
    var ua = input.get().trim();
    if (!ua) { out.html('<span class="placeholder">Paste a user-agent string.</span>'); return; }
    var b = first(ua, BROWSERS) || { name: 'Unknown', version: '' };
    var o = first(ua, OS) || { name: 'Unknown', version: '' };
    if (o.name === 'Windows') o.version = WIN[o.version] || o.version;
    if (o.name === 'macOS' && /iPad|Macintosh/.test(ua) && navigator.maxTouchPoints > 1 && ua === navigator.userAgent) o.name = 'iPadOS (desktop mode)';
    var eng = (ENG.find(function (e) { return e[1].test(ua); }) || ['Unknown'])[0];
    if (/iPhone|iPad|iPod/.test(ua)) eng = 'WebKit (all iOS browsers)';
    var device = /bot|crawl|spider|slurp/i.test(ua) ? 'Bot / crawler' : /iPad|Tablet|Tab|SM-T/i.test(ua) ? 'Tablet' : /Mobi|iPhone|Android.*Mobile/i.test(ua) ? 'Phone' : /curl|python|Go-http|okhttp|Postman|node/i.test(ua) ? 'Script / tool' : 'Desktop';
    var model = (/\(Linux; Android [\d.]+; ([^;)]+)/.exec(ua) || [])[1] || (/(iPhone|iPad|iPod)/.exec(ua) || [])[1] || '';
    function r(k, v) { return '<tr><td class="txt" style="width:140px;color:var(--text-3)">' + k + '</td><td class="txt"><strong>' + esc(v || '—') + '</strong></td></tr>'; }
    out.html('<table class="tbl"><tbody>' + r('Browser', b.name + (b.version ? ' ' + b.version : '')) + r('Engine', eng) + r('Operating system', o.name + (o.version ? ' ' + o.version : '')) +
      r('Device type', device) + r('Device model', model) + r('Mobile', /Mobi|iPhone|Android.*Mobile/i.test(ua) ? 'Yes' : 'No') + '</tbody></table>' +
      '<p class="small muted" style="margin-top:14px">User-agent strings can be faked and are being frozen by browsers — use feature detection, not UA sniffing, for logic.</p>');
  }
  run();
});
