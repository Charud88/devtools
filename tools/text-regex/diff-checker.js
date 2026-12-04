/* Diff Checker — side-by-side or inline differences (lines, words or characters). Uses vendor/diff.min.js */
D88.defineTool('diff-checker', function (kit) {
  var h = kit.h, ui = kit.ui, esc = ui.esc;

  var unit = kit.seg([{ value: 'lines', label: 'Lines' }, { value: 'words', label: 'Words' }, { value: 'chars', label: 'Characters' }], 'lines', run, 'Compare by');
  var view = kit.seg([{ value: 'split', label: 'Side by side' }, { value: 'inline', label: 'Inline' }], 'split', run, 'View');
  var ignWs = kit.check('Ignore whitespace', false, run);
  var ignCase = kit.check('Ignore case', false, run);
  var swapBtn = kit.button('Swap', 'swap', function () { var a = left.get(); left.set(right.get()); right.set(a); run(); }, 'ghost');
  var sample = kit.button('Sample', 'file', function () {
    left.set('server:\n  port: 8080\n  host: 0.0.0.0\nlogging:\n  level: info\nfeatures:\n  - search\n  - export');
    right.set('server:\n  port: 9090\n  host: 0.0.0.0\n  tls: true\nlogging:\n  level: debug\nfeatures:\n  - search');
    run();
  }, 'ghost');
  kit.add(kit.toolbar(unit, view, kit.divider(), ignWs, ignCase, kit.spacer(), swapBtn, sample));

  var left = kit.editor({ title: 'Original', placeholder: 'Paste the original text', minHeight: 220, onInput: ui.debounce(run, 150) });
  var right = kit.editor({ title: 'Changed', placeholder: 'Paste the changed text', minHeight: 220, onInput: ui.debounce(run, 150) });
  kit.add(kit.panes(left, right));

  var result = kit.outPane('Differences', { minHeight: 240, actions: [ui.iconBtn('copy', 'Copy as unified diff', function () { ui.copy(unified()); })] });
  result.el.style.marginTop = '14px';
  kit.add(result);
  left.focus();

  function unified() {
    if (!left.get() && !right.get()) return '';
    return Diff.createTwoFilesPatch('original', 'changed', left.get(), right.get(), '', '', { ignoreWhitespace: ignWs.value, ignoreCase: ignCase.value });
  }

  function run() {
    var a = left.get(), b = right.get();
    if (!a && !b) { result.html('<span class="placeholder">Paste text on both sides to compare.</span>'); result.setStatus(''); return; }
    var opts = { ignoreCase: ignCase.value, ignoreWhitespace: ignWs.value };
    var parts;
    if (unit.value === 'lines') parts = Diff.diffLines(a, b, { ignoreWhitespace: ignWs.value, ignoreCase: ignCase.value, newlineIsToken: false });
    else if (unit.value === 'words') parts = ignWs.value ? Diff.diffWords(a, b, opts) : Diff.diffWordsWithSpace(a, b, opts);
    else parts = Diff.diffChars(a, b, opts);

    var added = 0, removed = 0;
    parts.forEach(function (p) {
      var n = unit.value === 'lines' ? (p.count || 0) : (unit.value === 'words' ? (p.value.match(/\S+/g) || []).length : p.value.length);
      if (p.added) added += n; else if (p.removed) removed += n;
    });
    var label = unit.value === 'lines' ? 'lines' : unit.value === 'words' ? 'words' : 'characters';
    result.setStatus(added || removed
      ? '<span class="stat-ok">+' + added + '</span> · <span class="stat-bad">−' + removed + '</span> ' + label
      : '<span class="stat-ok">✓ No differences</span>');

    if (unit.value === 'lines' && view.value === 'split') result.html(splitView(parts));
    else if (unit.value === 'lines') result.html(inlineLines(parts));
    else result.html('<div class="diff">' + parts.map(function (p) {
      return p.added ? '<ins>' + esc(p.value) + '</ins>' : p.removed ? '<del>' + esc(p.value) + '</del>' : esc(p.value);
    }).join('') + '</div>');
  }

  function lines(v) { var l = v.split('\n'); if (l[l.length - 1] === '') l.pop(); return l; }

  function inlineLines(parts) {
    var out = '';
    parts.forEach(function (p) {
      var cls = p.added ? 'ad' : p.removed ? 'rm' : '', sg = p.added ? '+' : p.removed ? '−' : ' ';
      lines(p.value).forEach(function (l) { out += '<div class="dline ' + cls + '"><span class="sg">' + sg + '</span><span>' + (esc(l) || ' ') + '</span></div>'; });
    });
    return '<div class="diff">' + out + '</div>';
  }

  function splitView(parts) {
    var rows = [], ln = 0, rn = 0;
    for (var i = 0; i < parts.length; i++) {
      var p = parts[i];
      if (!p.added && !p.removed) {
        lines(p.value).forEach(function (l) { ln++; rn++; rows.push([ln, l, '', rn, l, '']); });
      } else if (p.removed) {
        var rem = lines(p.value), add = (parts[i + 1] && parts[i + 1].added) ? lines(parts[++i].value) : [];
        for (var k = 0; k < Math.max(rem.length, add.length); k++) {
          var L = k < rem.length, R = k < add.length;
          if (L) ln++; if (R) rn++;
          var lt = L ? rem[k] : '', rt = R ? add[k] : '';
          if (L && R) { var w = Diff.diffWordsWithSpace(lt, rt); lt = w.filter(function (x) { return !x.added; }).map(function (x) { return x.removed ? '<del>' + esc(x.value) + '</del>' : esc(x.value); }).join(''); rt = w.filter(function (x) { return !x.removed; }).map(function (x) { return x.added ? '<ins>' + esc(x.value) + '</ins>' : esc(x.value); }).join(''); rows.push([ln, lt, 'rm', rn, rt, 'ad', true]); }
          else rows.push([L ? ln : '', lt, L ? 'rm' : '', R ? rn : '', rt, R ? 'ad' : '']);
        }
      } else {
        lines(p.value).forEach(function (l) { rn++; rows.push(['', '', '', rn, l, 'ad']); });
      }
    }
    return '<div class="dgrid diff">' + rows.map(function (r) {
      var lt = r[6] ? r[1] : esc(r[1]), rt = r[6] ? r[4] : esc(r[4]);
      return '<div class="ln">' + r[0] + '</div><div class="' + r[2] + '">' + lt + '</div><div class="ln">' + r[3] + '</div><div class="' + r[5] + '">' + rt + '</div>';
    }).join('') + '</div>';
  }
  run();
});
