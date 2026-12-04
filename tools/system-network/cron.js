/* Cron Expression Helper — explain a cron schedule in plain English and list the next runs. */
D88.defineTool('cron', function (kit) {
  var h = kit.h, ui = kit.ui, esc = ui.esc;
  var expr = kit.field({ placeholder: '*/15 9-18 * * 1-5', mono: true, value: '30 9 * * 1-5', onInput: run });
  expr.input.style.width = '320px'; expr.input.style.height = '46px'; expr.input.style.fontSize = '18px';
  var zone = kit.seg([{ value: 'local', label: 'Local time' }, { value: 'utc', label: 'UTC' }], 'local', run, 'Time zone');
  kit.add(kit.toolbar(expr, zone));
  var EX = [['* * * * *', 'Every minute'], ['*/5 * * * *', 'Every 5 min'], ['0 * * * *', 'Hourly'], ['0 0 * * *', 'Daily at midnight'], ['30 9 * * 1-5', 'Weekdays 9:30'], ['0 9 * * MON', 'Mondays 9:00'], ['0 0 1 * *', 'Monthly'], ['0 0 1 1 *', 'Yearly'], ['@daily', '@daily'], ['0 */6 * * *', 'Every 6 hours']];
  var chips = h('div', { style: 'display:flex;flex-wrap:wrap;gap:8px' });
  EX.forEach(function (e) { chips.appendChild(h('button.chip.chip--sm', { type: 'button', onclick: function () { expr.set(e[0]); run(); } }, e[1])); });
  kit.add(kit.row(chips));

  var desc = h('div', { style: 'font-family:var(--font-display);font-size:24px;line-height:1.4;color:var(--heading);padding:18px 18px 6px' });
  var fieldsEl = h('div', { style: 'padding:0 18px 18px' });
  var left = kit.pane('Meaning', h('div', { style: 'width:100%' }, desc, fieldsEl));
  var next = kit.outPane('Next 10 runs', { minHeight: 280 });
  kit.add(kit.panes(left, next));
  kit.add(h('p.small.muted', { style: 'margin-top:12px' }, 'Standard 5-field cron (minute hour day-of-month month day-of-week). Also accepts a leading seconds field (6 fields, Quartz/Spring style), names like MON or JAN, and @hourly/@daily/@weekly/@monthly/@yearly. When both day fields are set, a run happens if either matches — the classic cron rule.'));

  var MACROS = { '@yearly': '0 0 1 1 *', '@annually': '0 0 1 1 *', '@monthly': '0 0 1 * *', '@weekly': '0 0 * * 0', '@daily': '0 0 * * *', '@midnight': '0 0 * * *', '@hourly': '0 * * * *' };
  var MON = ['JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN', 'JUL', 'AUG', 'SEP', 'OCT', 'NOV', 'DEC'], DOW = ['SUN', 'MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT'];
  var MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
  var DAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
  var SPEC = [['second', 0, 59], ['minute', 0, 59], ['hour', 0, 23], ['day of month', 1, 31], ['month', 1, 12], ['day of week', 0, 7]];

  function field(str, idx) {
    var lo = SPEC[idx][1], hi = SPEC[idx][2], set = {};
    str = str.toUpperCase().replace(/[A-Z]{3}/g, function (n) { var i = idx === 4 ? MON.indexOf(n) : idx === 5 ? DOW.indexOf(n) : -1; if (i < 0) throw new Error('Unknown name “' + n + '” in the ' + SPEC[idx][0] + ' field'); return String(idx === 4 ? i + 1 : i); });
    str.split(',').forEach(function (part) {
      var m = /^(\*|\?|(\d+)(?:-(\d+))?)(?:\/(\d+))?$/.exec(part);
      if (!m) throw new Error('“' + part + '” is not valid in the ' + SPEC[idx][0] + ' field');
      var a = m[1] === '*' || m[1] === '?' ? lo : +m[2], b = m[1] === '*' || m[1] === '?' ? hi : (m[3] != null ? +m[3] : (m[4] ? hi : a)), step = m[4] ? +m[4] : 1;
      if (a < lo || b > hi || a > b) throw new Error(SPEC[idx][0] + ' must be ' + lo + '–' + hi + ' (got ' + part + ')');
      if (step < 1) throw new Error('Step must be at least 1');
      for (var v = a; v <= b; v += step) set[idx === 5 && v === 7 ? 0 : v] = true;
    });
    return { set: set, star: str === '*' || str === '?', raw: str };
  }
  function parse(e) {
    e = e.trim(); if (MACROS[e.toLowerCase()]) e = MACROS[e.toLowerCase()];
    var p = e.split(/\s+/);
    if (p.length === 5) p.unshift('0');
    if (p.length !== 6) throw new Error('Cron needs 5 fields (or 6 with seconds) — this has ' + e.split(/\s+/).length);
    return p.map(field);
  }
  function list(f, names, unit) {
    var k = Object.keys(f.set).map(Number).sort(function (a, b) { return a - b; });
    if (f.star) return null;
    var m = /^\*\/(\d+)$/.exec(f.raw); if (m) return 'every ' + m[1] + ' ' + unit + 's';
    var r = /^(\d+)-(\d+)$/.exec(f.raw); if (r) return (names ? names[+r[1] % names.length] : r[1]) + ' through ' + (names ? names[+r[2] % names.length] : r[2]);
    return k.map(function (v) { return names ? names[v % names.length] : v; }).join(', ').replace(/, ([^,]*)$/, ' and $1');
  }
  function describe(F) {
    var sec = F[0], min = F[1], hr = F[2], dom = F[3], mon = F[4], dow = F[5], out;
    var ks = function (f) { return Object.keys(f.set).map(Number); };
    var p2 = function (n) { return String(n).padStart(2, '0'); };
    if (min.star && hr.star) out = 'Every minute';
    else if (/^\*\/\d+$/.test(min.raw) && hr.star) out = 'Every ' + min.raw.slice(2) + ' minutes';
    else if (/^\*\/\d+$/.test(min.raw) && /^\d+-\d+$/.test(hr.raw)) out = 'Every ' + min.raw.slice(2) + ' minutes, from ' + p2(+hr.raw.split('-')[0]) + ':00 to ' + p2(+hr.raw.split('-')[1]) + ':59';
    else if (/^\*\/\d+$/.test(min.raw)) out = 'Every ' + min.raw.slice(2) + ' minutes during hour ' + list(hr, null, 'hour');
    else if (min.star && /^\d+-\d+$/.test(hr.raw)) out = 'Every minute from ' + p2(+hr.raw.split('-')[0]) + ':00 to ' + p2(+hr.raw.split('-')[1]) + ':59';
    else if (ks(min).length === 1 && ks(hr).length === 1) out = 'At ' + p2(ks(hr)[0]) + ':' + p2(ks(min)[0]);
    else if (ks(min).length === 1 && hr.star) out = 'At minute ' + ks(min)[0] + ' of every hour';
    else if (ks(min).length === 1) out = 'At minute ' + ks(min)[0] + ' past hour ' + list(hr, null, 'hour');
    else out = 'At minute ' + list(min, null, 'minute') + (hr.star ? '' : ' past hour ' + list(hr, null, 'hour'));
    if (!sec.star && !(ks(sec).length === 1 && ks(sec)[0] === 0)) out = 'At second ' + list(sec, null, 'second') + ', ' + out[0].toLowerCase() + out.slice(1);
    if (!dom.star) out += ', on day ' + list(dom, null, 'day') + ' of the month';
    if (!dow.star) out += (dom.star ? ', on ' : ', or on ') + list(dow, DAYS, 'day');
    if (!mon.star) out += ', in ' + list(mon, ['', 'January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'], 'month');
    return out + '.';
  }
  function nextRuns(F, n) {
    var utc = zone.value === 'utc', d = new Date(Date.now() + 1000); d.setMilliseconds(0);
    var g = function (k) { return utc ? d['getUTC' + k]() : d['get' + k](); }, s = function (k, v) { utc ? d['setUTC' + k](v) : d['set' + k](v); };
    var res = [], guard = 0;
    while (res.length < n && guard++ < 500000) {
      if (!F[4].set[g('Month') + 1]) { s('Date', 1); s('Month', g('Month') + 1); s('Hours', 0); s('Minutes', 0); s('Seconds', 0); continue; }
      var domOk = F[3].set[g('Date')], dowOk = F[5].set[g('Day')];
      var dayOk = F[3].star && F[5].star ? true : F[3].star ? dowOk : F[5].star ? domOk : (domOk || dowOk);
      if (!dayOk) { s('Date', g('Date') + 1); s('Hours', 0); s('Minutes', 0); s('Seconds', 0); continue; }
      if (!F[2].set[g('Hours')]) { s('Hours', g('Hours') + 1); s('Minutes', 0); s('Seconds', 0); continue; }
      if (!F[1].set[g('Minutes')]) { s('Minutes', g('Minutes') + 1); s('Seconds', 0); continue; }
      if (!F[0].set[g('Seconds')]) { s('Seconds', g('Seconds') + 1); continue; }
      res.push(new Date(d)); s('Seconds', g('Seconds') + 1);
    }
    return res;
  }
  function run() {
    var F;
    try { F = parse(expr.value); } catch (e) { desc.innerHTML = '<span class="stat-bad">' + esc(e.message) + '</span>'; fieldsEl.innerHTML = ''; next.html(''); return; }
    desc.textContent = describe(F);
    var parts = expr.value.trim().split(/\s+/); var labels = parts.length === 6 ? SPEC.map(function (x) { return x[0]; }) : SPEC.slice(1).map(function (x) { return x[0]; });
    fieldsEl.innerHTML = MACROS[expr.value.trim().toLowerCase()] ? '<p class="small muted">' + esc(expr.value.trim()) + ' = <code>' + MACROS[expr.value.trim().toLowerCase()] + '</code></p>' :
      '<table class="tbl"><tbody>' + parts.map(function (p, i) { return '<tr><td style="width:60px;font-size:16px">' + esc(p) + '</td><td class="txt muted">' + labels[i] + '</td></tr>'; }).join('') + '</tbody></table>';
    var runs = nextRuns(F, 10);
    next.html(runs.length ? '<table class="tbl"><tbody>' + runs.map(function (d, i) {
      var s = zone.value === 'utc' ? d.toISOString().replace('T', ' ').replace('.000Z', ' UTC') : d.toLocaleString(undefined, { weekday: 'short', year: 'numeric', month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit', second: F[0].star || Object.keys(F[0].set).length > 1 ? '2-digit' : undefined });
      return '<tr><td class="num" style="width:30px">' + (i + 1) + '</td><td>' + esc(s) + '</td></tr>';
    }).join('') + '</tbody></table>' : '<span class="placeholder">No runs found in the next few years — check the day/month combination.</span>');
  }
  run();
});
