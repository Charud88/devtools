/* Timestamp Converter — Unix seconds/ms/µs/ns ⇄ ISO 8601, local time, other time zones and relative time. Live clock. */
D88.defineTool('timestamp', function (kit) {
  var h = kit.h, ui = kit.ui, esc = ui.esc;
  var clock = h('div', { style: 'font-family:var(--font-mono);font-size:30px;color:var(--heading);line-height:1.2' });
  var clockMs = h('div.small.muted.mono');
  var copyNow = kit.button('Copy now', 'copy', function () { ui.copy(String(Math.floor(Date.now() / 1000)), 'Unix time'); }, 'ghost');
  var useNow = kit.button('Use now', 'clock', function () { input.set(String(Math.floor(Date.now() / 1000))); run(); }, 'ghost');
  kit.add(kit.toolbar(h('div', clock, clockMs), kit.spacer(), copyNow, useNow));

  var input = kit.field({ placeholder: '1733300000 · 1733300000000 · 2026-12-04T10:30:00Z · Dec 4 2026 4pm', mono: true, onInput: run });
  input.input.style.width = '100%'; input.input.style.height = '46px'; input.input.style.fontSize = '16px';
  var zones = (Intl.supportedValuesOf ? Intl.supportedValuesOf('timeZone') : ['UTC', 'Asia/Kolkata', 'Asia/Dubai', 'America/New_York', 'Europe/London']);
  var here = Intl.DateTimeFormat().resolvedOptions().timeZone;
  var inZone = kit.select('Read dates without a zone as', [{ value: 'local', label: 'Local (' + here + ')' }, { value: 'UTC', label: 'UTC' }], 'local', run);
  kit.add(kit.row(input.el), kit.row(inZone));

  var out = kit.outPane('Converted', { minHeight: 320 });
  var tz = kit.outPane('Around the world', { minHeight: 320 });
  kit.add(kit.panes(out, tz));
  out.box.addEventListener('click', function (e) { var b = e.target.closest('[data-copy]'); if (b) ui.copy(b.dataset.copy); });
  var WORLD = ['UTC', 'Asia/Kolkata', 'Asia/Dubai', 'America/New_York', 'America/Los_Angeles', 'Europe/London', 'Europe/Berlin', 'Asia/Singapore', 'Asia/Tokyo', 'Australia/Sydney'];
  if (WORLD.indexOf(here) === -1) WORLD.splice(1, 0, here);

  function parse(s) {
    s = s.trim(); if (!s) return null;
    if (/^-?\d+(\.\d+)?$/.test(s)) {
      var n = parseFloat(s), digits = s.replace(/^-/, '').split('.')[0].length;
      if (digits <= 11) return { ms: n * 1000, unit: 'seconds' };
      if (digits <= 14) return { ms: n, unit: 'milliseconds' };
      if (digits <= 17) return { ms: n / 1000, unit: 'microseconds' };
      return { ms: n / 1e6, unit: 'nanoseconds' };
    }
    var t = s;
    if (inZone.value === 'UTC' && /^\d{4}-\d{2}-\d{2}([ T]\d{2}:\d{2}(:\d{2}(\.\d+)?)?)?$/.test(s)) t = s.replace(' ', 'T') + (s.length === 10 ? 'T00:00:00Z' : 'Z');
    else if (/^\d{4}-\d{2}-\d{2}$/.test(s)) t = s + 'T00:00:00';
    var d = Date.parse(t);
    return isNaN(d) ? null : { ms: d, unit: 'date text' };
  }
  function rel(ms) {
    var d = (ms - Date.now()) / 1000, a = Math.abs(d), rtf = new Intl.RelativeTimeFormat('en', { numeric: 'auto' });
    var u = a < 60 ? ['second', d] : a < 3600 ? ['minute', d / 60] : a < 86400 ? ['hour', d / 3600] : a < 2592000 ? ['day', d / 86400] : a < 31536000 ? ['month', d / 2592000] : ['year', d / 31536000];
    return rtf.format(Math.round(u[1]), u[0]);
  }
  function row(k, v) { return '<tr><td class="txt" style="width:170px;color:var(--text-3)">' + k + '</td><td>' + esc(v) + '</td><td style="width:44px"><button class="icon-btn" type="button" title="Copy" data-copy="' + esc(v) + '">' + kit.icon('copy') + '</button></td></tr>'; }
  function run() {
    var p = parse(input.value);
    if (!input.value.trim()) { out.html('<span class="placeholder">Type a Unix timestamp (seconds, ms, µs or ns) or any date.</span>'); tz.html(''); out.setStatus(''); return; }
    if (!p) { out.html('<div class="err-box">Could not read that as a timestamp or date.</div>'); tz.html(''); return; }
    var d = new Date(p.ms);
    if (isNaN(d)) { out.html('<div class="err-box">Out of range.</div>'); return; }
    var wk = (function () { var t = new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate())); var day = t.getUTCDay() || 7; t.setUTCDate(t.getUTCDate() + 4 - day); var y = new Date(Date.UTC(t.getUTCFullYear(), 0, 1)); return Math.ceil(((t - y) / 86400000 + 1) / 7); })();
    out.html('<table class="tbl"><tbody>' + row('Unix seconds', String(Math.floor(p.ms / 1000))) + row('Unix milliseconds', String(Math.round(p.ms))) +
      row('ISO 8601 (UTC)', d.toISOString()) + row('ISO 8601 (local)', localIso(d)) + row('RFC 2822 / HTTP', d.toUTCString()) +
      row('Local', d.toLocaleString(undefined, { dateStyle: 'full', timeStyle: 'long' })) + row('Relative', rel(p.ms)) +
      row('Day of year', String(Math.floor((Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate()) - Date.UTC(d.getUTCFullYear(), 0, 0)) / 86400000))) + row('ISO week', d.getUTCFullYear() + '-W' + String(wk).padStart(2, '0')) + '</tbody></table>');
    out.setStatus('Read as ' + p.unit);
    tz.html('<table class="tbl"><tbody>' + WORLD.map(function (z) {
      var s; try { s = d.toLocaleString('en-GB', { timeZone: z, weekday: 'short', day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit', timeZoneName: 'shortOffset' }); } catch (e) { s = '—'; }
      return '<tr><td class="txt" style="width:190px">' + esc(z.replace(/_/g, ' ')) + (z === here ? ' <span class="pill">you</span>' : '') + '</td><td>' + esc(s) + '</td></tr>';
    }).join('') + '</tbody></table>');
  }
  function localIso(d) { var o = -d.getTimezoneOffset(), s = o >= 0 ? '+' : '-', a = Math.abs(o); var p2 = function (n) { return String(n).padStart(2, '0'); }; return d.getFullYear() + '-' + p2(d.getMonth() + 1) + '-' + p2(d.getDate()) + 'T' + p2(d.getHours()) + ':' + p2(d.getMinutes()) + ':' + p2(d.getSeconds()) + s + p2(Math.floor(a / 60)) + ':' + p2(a % 60); }
  function tick() { var n = Date.now(); clock.textContent = Math.floor(n / 1000); clockMs.textContent = n + ' ms · ' + new Date(n).toISOString(); }
  var t = setInterval(tick, 250); kit.onDestroy(function () { clearInterval(t); });
  tick(); input.set(String(Math.floor(Date.now() / 1000))); run();
});
