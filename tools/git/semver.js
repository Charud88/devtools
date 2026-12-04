/* SemVer Calculator — parse, compare, sort and bump versions, and test npm-style ranges (^ ~ x - || >= <). */
D88.defineTool('semver', function (kit) {
  var h = kit.h, ui = kit.ui, esc = ui.esc;
  var RE = /^v?(0|[1-9]\d*)\.(0|[1-9]\d*)\.(0|[1-9]\d*)(?:-((?:0|[1-9]\d*|\d*[a-zA-Z-][0-9a-zA-Z-]*)(?:\.(?:0|[1-9]\d*|\d*[a-zA-Z-][0-9a-zA-Z-]*))*))?(?:\+([0-9a-zA-Z-]+(?:\.[0-9a-zA-Z-]+)*))?$/;
  function parse(s) { var m = RE.exec(String(s).trim()); if (!m) return null; return { major: +m[1], minor: +m[2], patch: +m[3], pre: m[4] ? m[4].split('.') : [], build: m[5] || '', raw: s.trim() }; }
  function str(v) { return v.major + '.' + v.minor + '.' + v.patch + (v.pre.length ? '-' + v.pre.join('.') : ''); }
  function cmp(a, b) {
    var d = a.major - b.major || a.minor - b.minor || a.patch - b.patch; if (d) return d < 0 ? -1 : 1;
    if (!a.pre.length && b.pre.length) return 1; if (a.pre.length && !b.pre.length) return -1;
    for (var i = 0; i < Math.max(a.pre.length, b.pre.length); i++) {
      var x = a.pre[i], y = b.pre[i]; if (x === undefined) return -1; if (y === undefined) return 1;
      var nx = /^\d+$/.test(x), ny = /^\d+$/.test(y);
      if (nx && ny) { if (+x !== +y) return +x < +y ? -1 : 1; } else if (nx) return -1; else if (ny) return 1; else if (x !== y) return x < y ? -1 : 1;
    }
    return 0;
  }
  function bump(v, kind, id) {
    var n = { major: v.major, minor: v.minor, patch: v.patch, pre: [], build: '' }; id = id || 'beta';
    if (kind === 'major') { if (!(v.pre.length && v.minor === 0 && v.patch === 0)) n.major++; n.minor = 0; n.patch = 0; }
    else if (kind === 'minor') { if (!(v.pre.length && v.patch === 0)) n.minor++; n.patch = 0; }
    else if (kind === 'patch') { if (!v.pre.length) n.patch++; }
    else if (kind === 'prerelease') { if (v.pre.length && v.pre[0] === id) { var last = v.pre[v.pre.length - 1]; n.pre = v.pre.slice(); if (/^\d+$/.test(last)) n.pre[n.pre.length - 1] = String(+last + 1); else n.pre.push('0'); } else { n.patch = v.pre.length ? v.patch : v.patch + 1; n.pre = [id, '0']; } }
    else { n[kind.replace('pre', '')]++; if (kind === 'premajor') { n.minor = 0; n.patch = 0; } if (kind === 'preminor') n.patch = 0; n.pre = [id, '0']; }
    return n;
  }
  /* npm range → list of comparator sets */
  function xr(s) { var m = /^v?(\d+|[xX*])?(?:\.(\d+|[xX*]))?(?:\.(\d+|[xX*]))?(?:-([\w.-]+))?$/.exec(s); if (!m) throw new Error('Bad version in range: ' + s); var w = function (p) { return p === undefined || /[xX*]/.test(p); }; return { M: w(m[1]) ? null : +m[1], m: w(m[2]) ? null : +m[2], p: w(m[3]) ? null : +m[3], pre: m[4] || '' }; }
  function V(M, m, p, pre) { return parse(M + '.' + m + '.' + p + (pre ? '-' + pre : '')); }
  function desugar(range) {
    return range.split('||').map(function (part) {
      part = part.trim().replace(/\s+-\s+/, ' - ');
      if (!part || part === '*' || /^x$/i.test(part)) return [['>=', V(0, 0, 0)]];
      var hy = /^(\S+) - (\S+)$/.exec(part);
      if (hy) { var a = xr(hy[1]), b = xr(hy[2]), out = [['>=', V(a.M || 0, a.m || 0, a.p || 0, a.pre)]];
        if (b.M == null) return out; if (b.m == null) out.push(['<', V(b.M + 1, 0, 0)]); else if (b.p == null) out.push(['<', V(b.M, b.m + 1, 0)]); else out.push(['<=', V(b.M, b.m, b.p, b.pre)]); return out; }
      var set = [];
      part.replace(/(>=|<=|>|<|=|\^|~>?)\s+/g, '$1').split(/\s+/).forEach(function (c) {
        var m = /^(>=|<=|>|<|=|\^|~>?)?(.*)$/.exec(c), op = m[1] || '', x = xr(m[2]);
        var M = x.M, mi = x.m, p = x.p;
        if (op === '^') {
          if (M == null) { set.push(['>=', V(0, 0, 0)]); return; }
          set.push(['>=', V(M, mi || 0, p || 0, x.pre)]);
          set.push(['<', M > 0 || mi == null ? V(M + 1, 0, 0) : mi > 0 || p == null ? V(0, mi + 1, 0) : V(0, 0, p + 1)]);
        } else if (op === '~' || op === '~>') {
          set.push(['>=', V(M || 0, mi || 0, p || 0, x.pre)]); set.push(['<', mi == null ? V(M + 1, 0, 0) : V(M, mi + 1, 0)]);
        } else if (M == null || mi == null || p == null) { // x-ranges
          if (M == null) { set.push(['>=', V(0, 0, 0)]); return; }
          var lo = V(M, mi || 0, 0), hi = mi == null ? V(M + 1, 0, 0) : V(M, mi + 1, 0);
          if (op === '' || op === '=') { set.push(['>=', lo]); set.push(['<', hi]); }
          else if (op === '>') set.push(['>=', hi]); else if (op === '>=') set.push(['>=', lo]); else if (op === '<') set.push(['<', lo]); else if (op === '<=') set.push(['<', hi]);
        } else set.push([op || '=', V(M, mi, p, x.pre)]);
      });
      return set;
    });
  }
  function satisfies(v, sets) {
    return sets.some(function (set) {
      var ok = set.every(function (c) { var r = cmp(v, c[1]); return { '>': r > 0, '>=': r >= 0, '<': r < 0, '<=': r <= 0, '=': r === 0 }[c[0]]; });
      if (!ok || !v.pre.length) return ok;
      return set.some(function (c) { return c[1].pre.length && c[1].major === v.major && c[1].minor === v.minor && c[1].patch === v.patch; }); // npm: prereleases only match on the same tuple
    });
  }

  var ver = kit.field({ label: 'Version', value: '2.4.1', mono: true, width: '160px', onInput: run }); ver.input.style.fontSize = '17px';
  var pre = kit.field({ label: 'Pre-release id', value: 'beta', width: '90px', onInput: run });
  kit.add(kit.toolbar(ver, pre));
  var info = kit.outPane('Parsed & next versions', { minHeight: 260 });
  var range = kit.field({ label: 'Range', value: '^2.3.0', mono: true, width: '100%', onInput: run }); range.el.style.display = 'grid';
  var list = kit.editor({ title: 'Versions to test / sort (one per line)', minHeight: 170, onInput: run, drop: false });
  list.set('2.3.0\n2.4.1\n2.10.0\n3.0.0-beta.2\n3.0.0\n1.9.9\n2.4.1-rc.1');
  var rangeOut = kit.outPane('Range result', { minHeight: 140 });
  var right = h('div', { style: 'display:grid;gap:12px;min-width:0;align-content:start' }, range.el, list.el, rangeOut.el);
  kit.add(kit.panes(info, right));
  info.box.addEventListener('click', function (e) { var b = e.target.closest('[data-copy]'); if (b) ui.copy(b.dataset.copy, 'Version'); });

  function run() {
    var v = parse(ver.value);
    if (!v) info.html('<div class="err-box">“' + esc(ver.value) + '” is not a valid semantic version (MAJOR.MINOR.PATCH[-pre][+build]).</div>');
    else {
      var rows = [['Major', v.major], ['Minor', v.minor], ['Patch', v.patch], ['Pre-release', v.pre.join('.') || '—'], ['Build metadata', v.build || '—'], ['Stable', v.major > 0 && !v.pre.length ? 'Yes' : v.major === 0 ? 'No — 0.x means anything may change' : 'No — pre-release']];
      var nexts = ['major', 'minor', 'patch', 'premajor', 'preminor', 'prepatch', 'prerelease'].map(function (k) { return [k, str(bump(v, k, pre.value || 'beta'))]; });
      info.html('<table class="tbl"><tbody>' + rows.map(function (r) { return '<tr><td class="txt" style="width:140px;color:var(--text-3)">' + r[0] + '</td><td>' + esc(String(r[1])) + '</td></tr>'; }).join('') + '</tbody></table>' +
        '<h4 style="margin:16px 0 8px;font-size:13px;font-family:var(--font-text);text-transform:uppercase;color:var(--text-3)">Bump to</h4><div style="display:flex;flex-wrap:wrap;gap:8px">' +
        nexts.map(function (n) { return '<button class="chip chip--sm" type="button" data-copy="' + n[1] + '" title="Copy">' + n[0] + ' <span class="n">' + n[1] + '</span></button>'; }).join('') + '</div>');
    }
    var vs = list.get().split('\n').map(function (l) { return l.trim(); }).filter(Boolean), sets = null, err = '';
    try { sets = range.value.trim() ? desugar(range.value) : null; } catch (e) { err = e.message; }
    var parsed = vs.map(function (s) { return { s: s, v: parse(s) }; });
    var sorted = parsed.filter(function (p) { return p.v; }).sort(function (a, b) { return cmp(a.v, b.v); });
    var bad = parsed.filter(function (p) { return !p.v; });
    var max = sets ? sorted.filter(function (p) { return satisfies(p.v, sets); }).pop() : null;
    rangeOut.html((err ? '<div class="err-box">' + esc(err) + '</div>' : '') + '<table class="tbl"><thead><tr><th>Version (sorted)</th><th>In range?</th></tr></thead><tbody>' + sorted.map(function (p) {
      var ok = sets && satisfies(p.v, sets);
      return '<tr><td>' + esc(p.s) + (max && p === max ? ' <span class="pill pill--ok">highest match</span>' : '') + '</td><td class="txt ' + (sets ? (ok ? 'stat-ok' : 'stat-bad') : '') + '">' + (sets ? (ok ? '✓ yes' : '✕ no') : '—') + '</td></tr>';
    }).join('') + bad.map(function (p) { return '<tr><td>' + esc(p.s) + '</td><td class="stat-bad">invalid</td></tr>'; }).join('') + '</tbody></table>');
    rangeOut.setStatus(sets && !err ? 'Range means: ' + esc(sets.map(function (s) { return s.map(function (c) { return c[0] + str(c[1]); }).join(' '); }).join(' || ')) : '');
  }
  run();
});
