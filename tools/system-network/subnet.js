/* Subnet / CIDR Calculator — network, broadcast, host range and mask; split into smaller subnets. */
D88.defineTool('subnet', function (kit) {
  var h = kit.h, ui = kit.ui, esc = ui.esc;
  var cidr = kit.field({ placeholder: '10.20.0.0/16  or  192.168.1.77 255.255.255.0', mono: true, value: '10.20.0.0/16', onInput: run });
  cidr.input.style.width = '340px'; cidr.input.style.height = '46px'; cidr.input.style.fontSize = '17px';
  var split = kit.select('Split into', [{ value: '', label: 'Don’t split' }].concat([17, 18, 19, 20, 21, 22, 23, 24, 25, 26, 27, 28].map(function (p) { return { value: String(p), label: '/' + p + ' subnets' }; })), '24', run);
  kit.add(kit.toolbar(cidr, split));
  var info = kit.outPane('Network', { minHeight: 300 });
  var bits = kit.outPane('Binary', { minHeight: 300 });
  kit.add(kit.panes(info, bits));
  var subs = kit.outPane('Subnets', { minHeight: 0, actions: [ui.iconBtn('copy', 'Copy subnet list', function () { ui.copy(subList.join('\n')); })] }); subs.el.style.marginTop = '14px';
  kit.add(subs);
  var subList = [];

  function ip2n(s) { var p = s.split('.'); if (p.length !== 4 || p.some(function (x) { return !/^\d{1,3}$/.test(x) || +x > 255; })) throw new Error('“' + s + '” is not a valid IPv4 address'); return ((+p[0] << 24) >>> 0) + (+p[1] << 16) + (+p[2] << 8) + +p[3]; }
  function n2ip(n) { return [n >>> 24, (n >>> 16) & 255, (n >>> 8) & 255, n & 255].join('.'); }
  function maskN(p) { return p === 0 ? 0 : (0xFFFFFFFF << (32 - p)) >>> 0; }
  function bin(n) { return [n >>> 24, (n >>> 16) & 255, (n >>> 8) & 255, n & 255].map(function (o) { return o.toString(2).padStart(8, '0'); }).join('.'); }
  function cls(n) { var a = n >>> 24; if (a >= 224 && a < 240) return 'Multicast'; if (a === 10 || (a === 172 && ((n >>> 16) & 255) >= 16 && ((n >>> 16) & 255) < 32) || (a === 192 && ((n >>> 16) & 255) === 168)) return 'Private (RFC 1918)'; if (a === 127) return 'Loopback'; if (a === 169 && ((n >>> 16) & 255) === 254) return 'Link-local'; if (a === 100 && ((n >>> 16) & 255) >= 64 && ((n >>> 16) & 255) < 128) return 'Carrier-grade NAT (RFC 6598)'; if (a === 0) return '“This network”'; if (a >= 240) return 'Reserved'; return 'Public'; }
  function run() {
    var s = cidr.value.trim(), ip, pre;
    try {
      var m = /^([\d.]+)\s*(?:\/\s*(\d{1,2})|\s+([\d.]+))?$/.exec(s);
      if (!m) throw new Error('Use CIDR notation like 10.0.0.0/16, or an address and mask');
      ip = ip2n(m[1]);
      if (m[3]) { var mk = ip2n(m[3]), inv = (~mk) >>> 0; if ((inv & (inv + 1)) !== 0) throw new Error('That subnet mask is not contiguous'); pre = 32 - Math.log2(inv + 1); }
      else pre = m[2] == null ? 32 : +m[2];
      if (pre > 32) throw new Error('Prefix must be 0–32');
    } catch (e) { info.html('<div class="err-box">' + esc(e.message) + '</div>'); bits.html(''); subs.html(''); return; }
    var mask = maskN(pre), net = (ip & mask) >>> 0, bc = (net | (~mask >>> 0)) >>> 0, size = Math.pow(2, 32 - pre);
    var first = pre >= 31 ? net : net + 1, last = pre >= 31 ? bc : bc - 1, hosts = pre === 32 ? 1 : pre === 31 ? 2 : size - 2;
    function r(k, v) { return '<tr><td class="txt" style="width:170px;color:var(--text-3)">' + k + '</td><td>' + esc(v) + '</td></tr>'; }
    info.html('<table class="tbl"><tbody>' + r('CIDR', n2ip(net) + '/' + pre) + r('Network address', n2ip(net)) + r('Broadcast', pre >= 31 ? '— (none for /' + pre + ')' : n2ip(bc)) + r('Subnet mask', n2ip(mask)) + r('Wildcard mask', n2ip((~mask) >>> 0)) +
      r('First usable host', n2ip(first)) + r('Last usable host', n2ip(last)) + r('Usable hosts', hosts.toLocaleString()) + r('Total addresses', size.toLocaleString()) + r('Type', cls(net)) + (ip !== net ? r('Your address', n2ip(ip) + ' (host in this network)') : '') + '</tbody></table>');
    bits.html('<table class="tbl"><tbody>' + [['Address', ip], ['Mask', mask], ['Network', net], ['Broadcast', bc]].map(function (x) { return '<tr><td class="txt" style="width:100px;color:var(--text-3)">' + x[0] + '</td><td style="letter-spacing:0">' + bin(x[1]).split('').map(function (c, i) { var bitIdx = i - Math.floor(i / 9); return c === '.' ? '.' : '<span style="color:' + (bitIdx < pre ? 'var(--accent-text)' : 'var(--text-3)') + '">' + c + '</span>'; }).join('') + '</td></tr>'; }).join('') + '</tbody></table><p class="small muted" style="margin-top:10px">Orange bits are the network part (/' + pre + ').</p>');
    subList = [];
    var sp = +split.value;
    if (!sp || sp <= pre) { subs.html('<span class="placeholder">' + (sp && sp <= pre ? 'Choose a prefix longer than /' + pre + ' to split.' : 'Choose “Split into” to divide this network.') + '</span>'); subs.setStatus(''); return; }
    var count = Math.pow(2, sp - pre), step = Math.pow(2, 32 - sp), shown = Math.min(count, 512), rows = '';
    for (var i = 0; i < shown; i++) {
      var n = net + i * step, b = n + step - 1;
      subList.push(n2ip(n) + '/' + sp);
      rows += '<tr><td class="num">' + (i + 1) + '</td><td>' + n2ip(n) + '/' + sp + '</td><td>' + (sp >= 31 ? n2ip(n) : n2ip(n + 1)) + ' – ' + (sp >= 31 ? n2ip(b) : n2ip(b - 1)) + '</td><td>' + (sp >= 31 ? '—' : n2ip(b)) + '</td></tr>';
    }
    subs.html('<table class="tbl"><thead><tr><th>#</th><th>Subnet</th><th>Usable range</th><th>Broadcast</th></tr></thead><tbody>' + rows + '</tbody></table>');
    subs.setStatus(count.toLocaleString() + ' subnets of ' + (sp >= 31 ? Math.pow(2, 32 - sp) : Math.pow(2, 32 - sp) - 2).toLocaleString() + ' usable hosts' + (count > shown ? ' · first ' + shown + ' shown' : ''));
  }
  run();
});
