/* IP Address Converter — IPv4 as dotted, integer, hex, octal, binary and IPv4-mapped IPv6. Accepts any of them as input. */
D88.defineTool('ip-converter', function (kit) {
  var ui = kit.ui, esc = ui.esc;
  var input = kit.editor({ title: 'Addresses (one per line, any format)', placeholder: '192.168.1.10\n3232235786\n0xC0A8010A\n::ffff:192.168.1.10', minHeight: 200, onInput: run, drop: false });
  var out = kit.outPane('Conversions', { minHeight: 200 });
  kit.add(kit.panes(input, out));
  input.set('192.168.1.10\n3232235786\n0xC0A8010A');
  out.box.addEventListener('click', function (e) { var b = e.target.closest('[data-copy]'); if (b) ui.copy(b.dataset.copy); });

  function parse(s) {
    s = s.trim();
    var m = /^::ffff:(\d+\.\d+\.\d+\.\d+)$/i.exec(s); if (m) s = m[1];
    if (/^0x[0-9a-f]{1,8}$/i.test(s)) return parseInt(s, 16);
    if (/^0b[01]{1,32}$/i.test(s)) return parseInt(s.slice(2), 2);
    if (/^[01]{8}(\.[01]{8}){3}$/.test(s)) return parseInt(s.replace(/\./g, ''), 2);
    if (/^\d+$/.test(s)) { var n = +s; if (n > 4294967295) throw new Error(s + ' is larger than the IPv4 range'); return n; }
    var p = s.split('.');
    if (p.length === 4 && p.every(function (x) { return /^\d{1,3}$/.test(x) && +x <= 255; })) return ((+p[0] << 24) >>> 0) + (+p[1] << 16) + (+p[2] << 8) + +p[3];
    throw new Error('“' + s + '” is not an IPv4 address in a known format');
  }
  function run() {
    var lines = input.get().split('\n').filter(function (l) { return l.trim(); });
    if (!lines.length) { out.html('<span class="placeholder">Enter an IPv4 address in any form.</span>'); return; }
    out.html(lines.map(function (l) {
      try {
        var n = parse(l) >>> 0, o = [n >>> 24, (n >>> 16) & 255, (n >>> 8) & 255, n & 255], dotted = o.join('.');
        var rows = [['Dotted decimal', dotted], ['Integer', String(n)], ['Hex', '0x' + n.toString(16).toUpperCase().padStart(8, '0')], ['Dotted hex', o.map(function (x) { return '0x' + x.toString(16).toUpperCase().padStart(2, '0'); }).join('.')],
          ['Octal', '0' + n.toString(8)], ['Binary', o.map(function (x) { return x.toString(2).padStart(8, '0'); }).join('.')], ['IPv4-mapped IPv6', '::ffff:' + dotted], ['IPv6 (hex form)', '::ffff:' + ((o[0] << 8) | o[1]).toString(16) + ':' + ((o[2] << 8) | o[3]).toString(16)], ['Reverse DNS', o.slice().reverse().join('.') + '.in-addr.arpa']];
        return '<h3 style="font-size:16px;margin:6px 0 8px;font-family:var(--font-mono)">' + esc(l.trim()) + '</h3><table class="tbl" style="margin-bottom:18px"><tbody>' + rows.map(function (r) { return '<tr><td class="txt" style="width:160px;color:var(--text-3)">' + r[0] + '</td><td>' + esc(r[1]) + '</td><td style="width:44px"><button class="icon-btn" type="button" title="Copy" data-copy="' + esc(r[1]) + '">' + kit.icon('copy') + '</button></td></tr>'; }).join('') + '</tbody></table>';
      } catch (e) { return '<div class="err-box">' + esc(e.message) + '</div>'; }
    }).join(''));
  }
  run();
});
