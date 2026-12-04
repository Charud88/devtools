/* JSON Diff — structural comparison of two JSON documents (key order ignored). */
D88.defineTool('json-diff', function (kit) {
  var ui = kit.ui, esc = ui.esc;
  var arrOrder = kit.check('Ignore array order', false, run);
  var showSame = kit.check('Show unchanged values', false, run);
  var sample = kit.button('Sample', 'file', function () {
    left.set(JSON.stringify({ name: 'payments-api', version: '2.4.1', replicas: 3, regions: ['ap-south-1', 'us-east-1'], limits: { rpm: 1200, burst: 200 }, owner: 'platform' }, null, 2));
    right.set(JSON.stringify({ version: '2.5.0', name: 'payments-api', replicas: 4, regions: ['ap-south-1', 'me-central-1', 'us-east-1'], limits: { rpm: 1200 }, tls: true }, null, 2));
    run();
  }, 'ghost');
  var swapBtn = kit.button('Swap', 'swap', function () { var a = left.get(); left.set(right.get()); right.set(a); run(); }, 'ghost');
  kit.add(kit.toolbar(arrOrder, showSame, kit.spacer(), swapBtn, sample));

  var left = kit.editor({ title: 'Original JSON', placeholder: '{ "a": 1 }', minHeight: 240, accept: '.json', onInput: ui.debounce(run, 150) });
  var right = kit.editor({ title: 'Changed JSON', placeholder: '{ "a": 2 }', minHeight: 240, accept: '.json', onInput: ui.debounce(run, 150) });
  kit.add(kit.panes(left, right));
  var out = kit.outPane('Changes', { minHeight: 220, actions: [ui.iconBtn('copy', 'Copy changes as JSON', function () { ui.copy(JSON.stringify(last, null, 2)); })] });
  out.el.style.marginTop = '14px';
  kit.add(out);
  left.focus();
  var last = [];

  function type(v) { return v === null ? 'null' : Array.isArray(v) ? 'array' : typeof v; }
  function canon(v) {
    if (Array.isArray(v)) { var a = v.map(canon); return arrOrder.value ? a.sort() : a; }
    if (v && typeof v === 'object') return '{' + Object.keys(v).sort().map(function (k) { return JSON.stringify(k) + ':' + canon(v[k]); }).join(',') + '}';
    return JSON.stringify(v);
  }
  function key(path, k) { return typeof k === 'number' ? path + '[' + k + ']' : (/^[A-Za-z_$][\w$]*$/.test(k) ? (path ? path + '.' : '') + k : path + '[' + JSON.stringify(k) + ']'); }
  function walk(a, b, path, acc) {
    var ta = type(a), tb = type(b);
    if (ta !== tb) { acc.push({ op: 'changed', path: path || '(root)', from: a, to: b }); return; }
    if (ta === 'object') {
      Object.keys(a).forEach(function (k) { if (!(k in b)) acc.push({ op: 'removed', path: key(path, k), from: a[k] }); else walk(a[k], b[k], key(path, k), acc); });
      Object.keys(b).forEach(function (k) { if (!(k in a)) acc.push({ op: 'added', path: key(path, k), to: b[k] }); });
    } else if (ta === 'array') {
      if (arrOrder.value) {
        var ca = a.map(canon), cb = b.map(canon), used = {};
        a.forEach(function (x, i) { var j = cb.findIndex(function (c, jj) { return !used[jj] && c === ca[i]; }); if (j === -1) acc.push({ op: 'removed', path: key(path, i), from: x }); else used[j] = 1; });
        b.forEach(function (x, j) { if (!used[j]) acc.push({ op: 'added', path: key(path, j), to: x }); });
      } else {
        for (var i = 0; i < Math.max(a.length, b.length); i++) {
          if (i >= a.length) acc.push({ op: 'added', path: key(path, i), to: b[i] });
          else if (i >= b.length) acc.push({ op: 'removed', path: key(path, i), from: a[i] });
          else walk(a[i], b[i], key(path, i), acc);
        }
      }
    } else if (a !== b) acc.push({ op: 'changed', path: path || '(root)', from: a, to: b });
    else if (showSame.value) acc.push({ op: 'same', path: path || '(root)', to: a });
  }
  function short(v) { var s = JSON.stringify(v); return s && s.length > 140 ? s.slice(0, 137) + '…' : s; }
  function parse(ed, name) {
    try { return { v: JSON.parse(ed.get()) }; } catch (e) { return { err: name + ': ' + e.message }; }
  }
  function run() {
    if (!left.get().trim() || !right.get().trim()) { out.html('<span class="placeholder">Paste JSON on both sides to compare them.</span>'); out.setStatus(''); return; }
    var a = parse(left, 'Original'), b = parse(right, 'Changed');
    if (a.err || b.err) { out.html('<div class="err-box">' + esc(a.err || b.err) + '</div>'); out.setStatus('<span class="stat-bad">Invalid JSON</span>'); return; }
    var acc = []; walk(a.v, b.v, '', acc); last = acc.filter(function (c) { return c.op !== 'same'; });
    var n = { added: 0, removed: 0, changed: 0 };
    last.forEach(function (c) { n[c.op]++; });
    if (!acc.length) { out.html('<span class="stat-ok">✓ The documents are equivalent' + (arrOrder.value ? ' (ignoring array order)' : '') + '.</span>'); out.setStatus(''); return; }
    out.html('<table class="tbl"><thead><tr><th>Change</th><th>Path</th><th>Before</th><th>After</th></tr></thead><tbody>' + acc.map(function (c) {
      var cls = c.op === 'added' ? 'd-add' : c.op === 'removed' ? 'd-del' : '';
      return '<tr><td class="txt"><span class="' + cls + '">' + c.op + '</span></td><td>' + esc(c.path) + '</td><td>' + ('from' in c ? esc(short(c.from)) : '') + '</td><td>' + ('to' in c ? esc(short(c.to)) : '') + '</td></tr>';
    }).join('') + '</tbody></table>');
    out.setStatus('<span class="stat-ok">+' + n.added + ' added</span> · <span class="stat-bad">−' + n.removed + ' removed</span> · ' + n.changed + ' changed');
  }
  run();
});
