/* IPv6 Calculator — expand, compress, classify, prefix range and reverse-DNS name. */
D88.defineTool('ipv6', function (kit) {
  var ui = kit.ui, esc = ui.esc;
  var input = kit.field({ placeholder: '2001:db8::8a2e:370:7334/64', mono: true, value: '2001:db8:85a3::8a2e:370:7334/64', onInput: run });
  input.input.style.width = '440px'; input.input.style.height = '46px'; input.input.style.fontSize = '16px';
  kit.add(kit.toolbar(input));
  var out = kit.outPane('Result', { minHeight: 360 });
  kit.add(out);
  out.box.addEventListener('click', function (e) { var b = e.target.closest('[data-copy]'); if (b) ui.copy(b.dataset.copy); });

  function parse(s) {
    var v4 = /(\d+\.\d+\.\d+\.\d+)$/.exec(s);
    if (v4) { var o = v4[1].split('.').map(Number); if (o.some(function (x) { return x > 255; })) throw new Error('Invalid embedded IPv4'); s = s.slice(0, -v4[1].length) + ((o[0] << 8) | o[1]).toString(16) + ':' + ((o[2] << 8) | o[3]).toString(16); }
    if (!/^[0-9a-f:]+$/i.test(s)) throw new Error('Only hex digits and colons are allowed');
    var dbl = s.split('::'); if (dbl.length > 2) throw new Error('“::” can appear only once');
    var head = dbl[0] ? dbl[0].split(':') : [], tail = dbl.length === 2 && dbl[1] ? dbl[1].split(':') : [];
    var fill = dbl.length === 2 ? 8 - head.length - tail.length : 0;
    if (dbl.length === 1 && head.length !== 8) throw new Error('A full address has 8 groups (this has ' + head.length + ')');
    if (fill < 0 || (dbl.length === 2 && fill < 1)) throw new Error('Too many groups');
    var groups = head.concat(new Array(fill).fill('0'), tail);
    groups.forEach(function (g) { if (!/^[0-9a-f]{1,4}$/i.test(g)) throw new Error('“' + g + '” is not a valid group'); });
    return groups.map(function (g) { return parseInt(g, 16); });
  }
  function full(g) { return g.map(function (x) { return x.toString(16).padStart(4, '0'); }).join(':'); }
  function compress(g) {
    var best = -1, len = 0;
    for (var i = 0; i < 8; i++) { if (g[i] !== 0) continue; var j = i; while (j < 8 && g[j] === 0) j++; if (j - i > len && j - i > 1) { best = i; len = j - i; } i = j; }
    var p = g.map(function (x) { return x.toString(16); });
    if (best < 0) return p.join(':');
    return p.slice(0, best).join(':') + '::' + p.slice(best + len).join(':');
  }
  function type(g) {
    var f = g[0];
    if (g.every(function (x) { return !x; })) return 'Unspecified (::)';
    if (g.slice(0, 7).every(function (x) { return !x; }) && g[7] === 1) return 'Loopback (::1)';
    if (g.slice(0, 5).every(function (x) { return !x; }) && g[5] === 0xffff) return 'IPv4-mapped';
    if ((f & 0xffc0) === 0xfe80) return 'Link-local (fe80::/10)';
    if ((f & 0xfe00) === 0xfc00) return 'Unique local (fc00::/7) — private';
    if ((f & 0xff00) === 0xff00) return 'Multicast (ff00::/8)';
    if (f === 0x2001 && g[1] === 0x0db8) return 'Documentation (2001:db8::/32)';
    if (f === 0x2002) return '6to4 (2002::/16)';
    if (f === 0x2001 && g[1] === 0) return 'Teredo (2001::/32)';
    if (f === 0x64 && g[1] === 0xff9b) return 'NAT64 (64:ff9b::/96)';
    if ((f & 0xe000) === 0x2000) return 'Global unicast (2000::/3)';
    return 'Reserved / other';
  }
  function run() {
    var s = input.value.trim(), pre = null, m = /^(.*)\/(\d{1,3})$/.exec(s);
    if (m) { s = m[1]; pre = +m[2]; }
    if (!s) { out.html('<span class="placeholder">Enter an IPv6 address, optionally with /prefix.</span>'); return; }
    var g;
    try { g = parse(s.replace(/^\[|\]$/g, '').replace(/%.*$/, '')); if (pre != null && pre > 128) throw new Error('Prefix must be 0–128'); }
    catch (e) { out.html('<div class="err-box">' + esc(e.message) + '</div>'); return; }
    var hex = full(g).replace(/:/g, ''), rows = [['Compressed', compress(g)], ['Expanded', full(g)], ['Type', type(g)], ['Reverse DNS', hex.split('').reverse().join('.') + '.ip6.arpa'], ['Binary', g.map(function (x) { return x.toString(2).padStart(16, '0'); }).join(':')]];
    if (g.slice(0, 5).every(function (x) { return !x; }) && g[5] === 0xffff) rows.push(['IPv4', [g[6] >> 8, g[6] & 255, g[7] >> 8, g[7] & 255].join('.')]);
    if (pre != null) {
      var bitsArr = []; g.forEach(function (x) { for (var i = 15; i >= 0; i--) bitsArr.push((x >> i) & 1); });
      var lo = bitsArr.map(function (b, i) { return i < pre ? b : 0; }), hi = bitsArr.map(function (b, i) { return i < pre ? b : 1; });
      var toG = function (arr) { var r = []; for (var i = 0; i < 8; i++) r.push(parseInt(arr.slice(i * 16, i * 16 + 16).join(''), 2)); return r; };
      rows.push(['Network', compress(toG(lo)) + '/' + pre], ['First address', compress(toG(lo))], ['Last address', compress(toG(hi))], ['Addresses', '2^' + (128 - pre) + (128 - pre <= 64 ? ' = ' + (BigInt(2) ** BigInt(128 - pre)).toLocaleString() : '')]);
      if (pre === 64) rows.push(['Note', 'A /64 is the standard size for one LAN segment (SLAAC needs it)']);
    }
    out.html('<table class="tbl"><tbody>' + rows.map(function (r) { return '<tr><td class="txt" style="width:150px;color:var(--text-3)">' + r[0] + '</td><td style="word-break:break-all">' + esc(r[1]) + '</td><td style="width:44px"><button class="icon-btn" type="button" title="Copy" data-copy="' + esc(r[1]) + '">' + kit.icon('copy') + '</button></td></tr>'; }).join('') + '</tbody></table>');
  }
  run();
});
