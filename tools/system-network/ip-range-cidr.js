/* IP Range to CIDR — the smallest set of CIDR blocks covering an IPv4 range (and CIDR → range). */
D88.defineTool('ip-range-cidr', function (kit) {
  var ui = kit.ui, esc = ui.esc;
  var input = kit.editor({ title: 'Ranges (one per line)', placeholder: '192.168.0.10 - 192.168.0.200\n10.0.0.0-10.0.3.255\n172.16.5.0/22', minHeight: 220, onInput: run });
  var output = kit.editor({ title: 'CIDR blocks', readonly: true, minHeight: 220, downloadName: 'cidr.txt' });
  kit.add(kit.panes(input, output));
  var detail = kit.outPane('Details', { minHeight: 0 }); detail.el.style.marginTop = '14px';
  kit.add(detail);
  input.set('192.168.0.10 - 192.168.0.200\n10.0.0.0 - 10.0.3.255');

  function ip2n(s) { var p = s.trim().split('.'); if (p.length !== 4 || p.some(function (x) { return !/^\d{1,3}$/.test(x) || +x > 255; })) throw new Error('“' + s.trim() + '” is not a valid IPv4 address'); return ((+p[0] << 24) >>> 0) + (+p[1] << 16) + (+p[2] << 8) + +p[3]; }
  function n2ip(n) { return [n >>> 24, (n >>> 16) & 255, (n >>> 8) & 255, n & 255].join('.'); }
  function toCidrs(a, b) {
    var out = [];
    while (a <= b) {
      var size = 32; while (size > 0) { var block = Math.pow(2, 32 - (size - 1)); if (a % block !== 0 || a + block - 1 > b) break; size--; }
      out.push(n2ip(a) + '/' + size); a += Math.pow(2, 32 - size);
    }
    return out;
  }
  function run() {
    var lines = input.get().split('\n').filter(function (l) { return l.trim(); }), all = [], rows = '';
    try {
      lines.forEach(function (l) {
        var c = /^\s*([\d.]+)\s*\/\s*(\d{1,2})\s*$/.exec(l);
        if (c) {
          var p = +c[2], mask = p ? (0xFFFFFFFF << (32 - p)) >>> 0 : 0, net = (ip2n(c[1]) & mask) >>> 0, bc = (net | ~mask) >>> 0;
          all.push(n2ip(net) + ' - ' + n2ip(bc)); rows += '<tr><td>' + esc(l.trim()) + '</td><td>' + n2ip(net) + ' – ' + n2ip(bc) + '</td><td class="num">' + (bc - net + 1).toLocaleString() + '</td></tr>'; return;
        }
        var parts = l.split(/\s*(?:-|–|to)\s*/);
        if (parts.length !== 2) throw new Error('Write each range as “start - end” or as a CIDR block: ' + l.trim());
        var a = ip2n(parts[0]), b = ip2n(parts[1]); if (a > b) { var t = a; a = b; b = t; }
        var cs = toCidrs(a, b); all = all.concat(cs);
        rows += '<tr><td>' + esc(l.trim()) + '</td><td>' + cs.length + (cs.length === 1 ? ' block' : ' blocks') + '</td><td class="num">' + (b - a + 1).toLocaleString() + '</td></tr>';
      });
    } catch (e) { output.set(''); output.setStatus('<span class="err">' + esc(e.message) + '</span>'); detail.html(''); return; }
    output.set(all.join('\n')); output.setStatus(all.length ? '<span class="ok">' + all.length + ' lines</span>' : '');
    detail.html(rows ? '<table class="tbl"><thead><tr><th>Input</th><th>Result</th><th>Addresses</th></tr></thead><tbody>' + rows + '</tbody></table>' : '');
  }
  run();
});
