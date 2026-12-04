/* Number Base Converter — binary, octal, decimal, hex and any base 2–36, with arbitrary precision (BigInt). */
D88.defineTool('number-base', function (kit) {
  var h = kit.h, ui = kit.ui;
  var custom = kit.field({ label: 'Custom base', type: 'number', value: '36', width: '72px', min: 2, max: 36, onInput: function () { refresh(); } });
  var group = kit.check('Group digits', true, function () { refresh(); });
  var signed = kit.select('Two’s complement', [{ value: '0', label: 'Off' }, { value: '8', label: '8-bit' }, { value: '16', label: '16-bit' }, { value: '32', label: '32-bit' }, { value: '64', label: '64-bit' }], '0', function () { refresh(); });
  kit.add(kit.toolbar(custom, group, signed));

  var B = [['2', 'Binary', '0b'], ['8', 'Octal', '0o'], ['10', 'Decimal', ''], ['16', 'Hexadecimal', '0x'], ['c', 'Custom', '']];
  var inputs = {}, grid = h('div', { style: 'display:grid;gap:12px;padding:16px;width:100%' }), last = { base: 10, val: 255n };
  B.forEach(function (b) {
    var inp = h('input.input.input--mono', { 'aria-label': b[1], spellcheck: 'false', style: 'width:100%;height:48px;font-size:17px' });
    inp.addEventListener('input', function () { from(b[0], inp.value); });
    inputs[b[0]] = inp;
    grid.appendChild(h('label.field', h('span', { 'data-label': b[0] }, b[1]), inp));
  });
  kit.add(kit.pane('Values', grid));
  var info = kit.outPane('Details', { minHeight: 0 }); info.el.style.marginTop = '14px'; kit.add(info);
  var DIG = '0123456789abcdefghijklmnopqrstuvwxyz';

  function baseOf(k) { return k === 'c' ? Math.min(36, Math.max(2, parseInt(custom.value, 10) || 36)) : +k; }
  function parseBig(s, base) {
    s = s.trim().toLowerCase().replace(/[\s_,']/g, '').replace(/^(0x|0b|0o)/, '');
    var neg = s[0] === '-'; if (neg) s = s.slice(1);
    if (!s) return null;
    var v = 0n, B = BigInt(base);
    for (var i = 0; i < s.length; i++) { var d = DIG.indexOf(s[i]); if (d < 0 || d >= base) throw new Error('“' + s[i] + '” is not a base-' + base + ' digit'); v = v * B + BigInt(d); }
    return neg ? -v : v;
  }
  function fmt(v, base) {
    var bits = +signed.value, s;
    if (v < 0n && bits && base !== 10) { v = (1n << BigInt(bits)) + v; if (v < 0n) return 'overflow'; }
    s = (v < 0n ? '-' : '') + (v < 0n ? -v : v).toString(base);
    if (group.value) { var neg = s[0] === '-', body = neg ? s.slice(1) : s, n = base === 2 ? 4 : base === 16 ? 4 : base === 10 ? 3 : 0;
      if (n) body = body.replace(new RegExp('\\B(?=(\\w{' + n + '})+(?!\\w))', 'g'), base === 10 ? ',' : ' ');
      s = (neg ? '-' : '') + body; }
    return base === 16 ? s.toUpperCase() : s;
  }
  function from(k, text) {
    try { var v = parseBig(text, baseOf(k)); if (v == null) return; last = { val: v }; inputs[k].style.borderColor = ''; refresh(k); }
    catch (e) { inputs[k].style.borderColor = 'var(--danger)'; info.html('<div class="err-box">' + ui.esc(e.message) + '</div>'); }
  }
  function refresh(skip) {
    document.querySelector('[data-label="c"]').textContent = 'Base ' + baseOf('c');
    B.forEach(function (b) { if (b[0] !== skip) inputs[b[0]].value = fmt(last.val, baseOf(b[0])); });
    var v = last.val, abs = v < 0n ? -v : v, bitLen = abs.toString(2).length;
    var rows = [['Bits needed', String(bitLen)], ['Bytes', String(Math.ceil(bitLen / 8))]];
    if (abs < 0x110000n && v >= 0n) rows.push(['As character', abs >= 32n && abs !== 127n ? String.fromCodePoint(Number(abs)) + '  (U+' + abs.toString(16).toUpperCase().padStart(4, '0') + ')' : 'control character']);
    if (abs <= 0xFFFFFFFFn) rows.push(['As IPv4', [24, 16, 8, 0].map(function (s) { return Number((abs >> BigInt(s)) & 255n); }).join('.')]);
    if (abs < 8640000000000n) rows.push(['As Unix time', new Date(Number(abs) * 1000).toISOString()]);
    info.html('<table class="tbl"><tbody>' + rows.map(function (r) { return '<tr><td class="txt" style="width:150px;color:var(--text-3)">' + r[0] + '</td><td>' + ui.esc(r[1]) + '</td></tr>'; }).join('') + '</tbody></table>');
  }
  inputs['10'].value = '255'; refresh('10');
});
