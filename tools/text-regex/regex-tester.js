/* Regex Tester — live highlighting, match list with capture groups, replace preview. */
D88.defineTool('regex-tester', function (kit) {
  var h = kit.h, ui = kit.ui, esc = ui.esc;

  var pb = kit.patternBar({ pattern: '(\\w+)@(\\w+)\\.com', flags: 'gi', onInput: run });
  var sample = kit.button('Sample', 'file', function () {
    pb.set('(?<user>[\\w.+-]+)@(?<domain>[\\w-]+\\.[\\w.]+)', 'gi');
    input.set('Contact priya.sharma@digit88.com or the team at dev-ops@example.co.in.\nInvalid: someone@ and @nowhere.');
    replace.set('$<user> at $<domain>'); run();
  }, 'ghost');
  kit.add(kit.toolbar(pb, kit.spacer(), sample));

  var input = kit.editor({ title: 'Test text', placeholder: 'Paste the text to test the expression against.', wrap: true, minHeight: 260, onInput: run });
  var hl = kit.outPane('Matches', { mono: true, minHeight: 260 });
  kit.add(kit.panes(input, hl));

  var list = kit.outPane('Match details', { minHeight: 180 });
  var replace = kit.field({ label: 'Replace with', placeholder: '$1, $<name>, $& …', mono: true, width: '320px', onInput: run });
  var replaced = kit.editor({ title: 'Replace result', readonly: true, wrap: true, minHeight: 180, downloadName: 'replaced.txt' });
  var replaceWrap = h('div', { style: 'display:flex;flex-direction:column;gap:10px;min-width:0' }, replace.el, replaced.el);
  replaceWrap.style.marginTop = '0';
  var lower = kit.panes(list, replaceWrap);
  lower.style.marginTop = '14px';
  kit.add(lower);
  pb.input.focus();
  // A pattern sent from Regex Patterns ("Test" button)
  try {
    var sent = sessionStorage.getItem('d88-regex');
    if (sent) { sessionStorage.removeItem('d88-regex'); sent = JSON.parse(sent); pb.set(sent[0], 'gm'); }
  } catch (e) {}

  function run() {
    var text = input.get();
    var r = pb.parse(false);
    if (r.error) { hl.html('<div class="err-box">' + esc(r.error) + '</div>'); list.html(''); replaced.set(''); hl.setStatus('<span class="stat-bad">Invalid expression</span>'); return; }
    if (!r.re || !text) { hl.html('<span class="placeholder">Matches are highlighted here as you type.</span>'); list.html(''); replaced.set(text); hl.setStatus(''); return; }

    var global = r.re.flags.indexOf('g') !== -1 || r.re.flags.indexOf('y') !== -1;
    var re = new RegExp(r.re.source, global ? r.re.flags : r.re.flags + 'g');
    var matches = [], m, guard = 0;
    while ((m = re.exec(text)) && guard++ < 5000) {
      matches.push(m);
      if (m[0] === '') re.lastIndex++;
      if (!global) break;
    }
    // Highlight
    var out = '', last = 0;
    matches.forEach(function (mm, i) {
      out += esc(text.slice(last, mm.index));
      out += mm[0] === '' ? '<mark class="hl" title="Empty match at ' + mm.index + '">​</mark>' : '<mark class="hl" title="Match ' + (i + 1) + '">' + esc(mm[0]) + '</mark>';
      last = mm.index + mm[0].length;
    });
    out += esc(text.slice(last));
    hl.html(out);
    hl.setStatus(matches.length ? '<span class="stat-ok">' + matches.length + (matches.length === 1 ? ' match' : ' matches') + '</span>' + (guard > 5000 ? ' · stopped at 5,000' : '') : '<span class="stat-bad">No matches</span>');

    // Details table
    if (!matches.length) list.html('<span class="placeholder">No matches.</span>');
    else {
      var names = matches[0].groups ? Object.keys(matches[0].groups) : [];
      var nGroups = matches[0].length - 1;
      var head = '<tr><th>#</th><th>Index</th><th>Match</th>';
      for (var g = 1; g <= nGroups; g++) head += '<th>' + (names[g - 1] ? esc(names[g - 1]) : 'Group ' + g) + '</th>';
      var rows = matches.slice(0, 500).map(function (mm, i) {
        var tr = '<tr><td class="num">' + (i + 1) + '</td><td class="num">' + mm.index + '</td><td>' + esc(mm[0]) + '</td>';
        for (var g = 1; g <= nGroups; g++) tr += '<td>' + (mm[g] == null ? '<span class="placeholder">—</span>' : esc(mm[g])) + '</td>';
        return tr + '</tr>';
      }).join('');
      list.html('<table class="tbl"><thead>' + head + '</tr></thead><tbody>' + rows + '</tbody></table>');
      list.setStatus(nGroups + (nGroups === 1 ? ' capture group' : ' capture groups'));
    }
    // Replace
    try { replaced.set(replace.value === '' ? '' : text.replace(r.re, replace.value)); } catch (e) { replaced.set(''); }
    if (replace.value === '') replaced.setStatus('<span class="placeholder" style="font-size:12px">Type a replacement to preview it</span>');
    else replaced.setStatus('');
  }
  run();
});
