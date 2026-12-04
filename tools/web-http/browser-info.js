/* Browser Info — screen, viewport, locale and supported features of this browser. Live-updating. */
D88.defineTool('browser-info', function (kit) {
  var ui = kit.ui, esc = ui.esc;
  var copyBtn = kit.button('Copy as text', 'copy', function () { ui.copy(asText()); }, 'ghost');
  kit.add(kit.toolbar(kit.h('span.small.muted', 'Everything below is read from this browser tab — nothing is sent anywhere.'), kit.spacer(), copyBtn));
  var a = kit.outPane('Device & display', { minHeight: 320 });
  var b = kit.outPane('Supported features', { minHeight: 320 });
  kit.add(kit.panes(a, b));
  var rowsA = [], rowsB = [];

  function feats() {
    var c = document.createElement('canvas');
    var gl = null; try { gl = c.getContext('webgl2') || c.getContext('webgl'); } catch (e) {}
    function css(p) { return window.CSS && CSS.supports(p); }
    return [
      ['Cookies enabled', navigator.cookieEnabled], ['localStorage', (function () { try { localStorage.setItem('_t', '1'); localStorage.removeItem('_t'); return true; } catch (e) { return false; } })()],
      ['IndexedDB', !!window.indexedDB], ['Service workers', 'serviceWorker' in navigator], ['Web Workers', !!window.Worker], ['WebAssembly', typeof WebAssembly === 'object'],
      ['WebGL', !!gl], ['WebGPU', 'gpu' in navigator], ['Web Crypto', !!(window.crypto && crypto.subtle)], ['Clipboard API', !!navigator.clipboard],
      ['Web Share', !!navigator.share], ['Notifications', 'Notification' in window], ['Geolocation', 'geolocation' in navigator], ['WebRTC', !!window.RTCPeerConnection],
      ['WebSockets', !!window.WebSocket], ['Bluetooth', 'bluetooth' in navigator], ['USB', 'usb' in navigator], ['Gamepad', 'getGamepads' in navigator],
      ['CSS :has()', css('selector(:has(a))')], ['CSS container queries', css('container-type: inline-size')], ['CSS nesting', css('selector(&)')], ['View Transitions', 'startViewTransition' in document],
      ['Popover API', 'popover' in HTMLElement.prototype], ['Intl.Segmenter', !!(window.Intl && Intl.Segmenter)], ['Secure context', window.isSecureContext]
    ];
  }
  function info() {
    var conn = navigator.connection || {};
    return [
      ['Viewport', window.innerWidth + ' × ' + window.innerHeight + ' px'], ['Screen', screen.width + ' × ' + screen.height + ' px'],
      ['Available screen', screen.availWidth + ' × ' + screen.availHeight + ' px'], ['Device pixel ratio', String(window.devicePixelRatio)],
      ['Colour depth', screen.colorDepth + '-bit'], ['Orientation', (screen.orientation && screen.orientation.type) || '—'],
      ['Colour scheme', matchMedia('(prefers-color-scheme: dark)').matches ? 'Dark' : 'Light'], ['Reduced motion', matchMedia('(prefers-reduced-motion: reduce)').matches ? 'Yes' : 'No'],
      ['Touch points', String(navigator.maxTouchPoints || 0)], ['CPU threads', String(navigator.hardwareConcurrency || '—')], ['Memory (approx.)', navigator.deviceMemory ? navigator.deviceMemory + ' GB' : '—'],
      ['Language', navigator.language + (navigator.languages ? ' (' + navigator.languages.join(', ') + ')' : '')], ['Time zone', Intl.DateTimeFormat().resolvedOptions().timeZone],
      ['Online', navigator.onLine ? 'Yes' : 'No'], ['Connection', conn.effectiveType ? conn.effectiveType + (conn.downlink ? ' · ~' + conn.downlink + ' Mbps' : '') : '—'],
      ['Platform', (navigator.userAgentData && navigator.userAgentData.platform) || navigator.platform || '—'], ['User agent', navigator.userAgent]
    ];
  }
  function draw() {
    rowsA = info(); rowsB = feats();
    a.html('<table class="tbl"><tbody>' + rowsA.map(function (r) { return '<tr><td class="txt" style="width:170px;color:var(--text-3)">' + r[0] + '</td><td>' + esc(r[1]) + '</td></tr>'; }).join('') + '</tbody></table>');
    b.html('<table class="tbl"><tbody>' + rowsB.map(function (r) { return '<tr><td class="txt">' + r[0] + '</td><td class="txt ' + (r[1] ? 'stat-ok' : 'stat-bad') + '">' + (r[1] ? '✓ Yes' : '✕ No') + '</td></tr>'; }).join('') + '</tbody></table>');
    b.setStatus(rowsB.filter(function (r) { return r[1]; }).length + ' of ' + rowsB.length + ' supported');
  }
  function asText() { return rowsA.map(function (r) { return r[0] + ': ' + r[1]; }).concat(rowsB.map(function (r) { return r[0] + ': ' + (r[1] ? 'yes' : 'no'); })).join('\n'); }
  var onResize = ui.debounce(draw, 100);
  window.addEventListener('resize', onResize);
  kit.onDestroy(function () { window.removeEventListener('resize', onResize); });
  draw();
});
