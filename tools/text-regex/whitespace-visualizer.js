/* Whitespace Visualizer — reveal tabs, non-breaking and zero-width characters, and clean them up. */
D88.defineTool('whitespace-visualizer', function (kit) {
  var h = kit.h, ui = kit.ui, esc = ui.esc;

  var NAMES = {
    0x09: ['TAB', '→'], 0x0A: ['LF', '¶'], 0x0D: ['CR', '␍'], 0x20: ['SPACE', '·'], 0xA0: ['NBSP', '⍽'],
    0x200B: ['ZWSP', null], 0x200C: ['ZWNJ', null], 0x200D: ['ZWJ', null], 0x2060: ['WJ', null], 0xFEFF: ['BOM', null],
    0x00AD: ['SHY', null], 0x2028: ['LSEP', null], 0x2029: ['PSEP', null], 0x202F: ['NNBSP', null], 0x2007: ['FIGSP', null],
    0x2002: ['ENSP', null], 0x2003: ['EMSP', null], 0x2009: ['THSP', null], 0x200A: ['HAIRSP', null], 0x3000: ['IDSP', null],
    0x200E: ['LRM', null], 0x200F: ['RLM', null], 0x202A: ['LRE', null], 0x202B: ['RLE', null], 0x202C: ['PDF', null], 0x202D: ['LRO', null], 0x202E: ['RLO', null]
  };

  var showSpaces = kit.check('Show ordinary spaces', true, run);
  var cleanNbsp = kit.check('Clean: NBSP → space', true, run);
  var cleanZw = kit.check('Clean: remove zero-width & bidi marks', true, run);
  var cleanTrail = kit.check('Clean: trim line ends', true, run);
  var cleanTabs = kit.check('Clean: tabs → 2 spaces', false, run);
  kit.add(kit.toolbar(showSpaces), kit.row(cleanNbsp, cleanZw, cleanTrail, cleanTabs));

  var input = kit.editor({ title: 'Text', placeholder: 'Paste text that behaves strangely — copied from Word, Slack, PDFs or the web.', wrap: true, minHeight: 240, onInput: ui.debounce(run, 80) });
  var vis = kit.outPane('Revealed', { mono: true, minHeight: 240 });
  kit.add(kit.panes(input, vis));
  var counts = kit.outPane('Found', { minHeight: 160 });
  var cleaned = kit.editor({ title: 'Cleaned text', readonly: true, wrap: true, minHeight: 160, downloadName: 'cleaned.txt' });
  var lower = kit.panes(counts, cleaned); lower.style.marginTop = '14px';
  kit.add(lower);
  input.focus();

  function run() {
    var src = input.get();
    if (!src) { vis.html('<span class="placeholder">Spaces show as ·, tabs as →, line ends as ¶. Hidden characters are flagged in red.</span>'); counts.html(''); cleaned.set(''); return; }
    var out = '', tally = {};
    for (var ch of src) {
      var cp = ch.codePointAt(0), n = NAMES[cp];
      var isOddSpace = /\s/.test(ch) && !n;
      var isCtrl = cp < 0x20 && !n;
      if (n || isOddSpace || isCtrl) {
        var name = n ? n[0] : (isCtrl ? 'CTRL' : 'SPACE?') + ' U+' + cp.toString(16).toUpperCase().padStart(4, '0');
        if (cp !== 0x0A && (cp !== 0x20 || showSpaces.value)) tally[name] = (tally[name] || 0) + 1;
        if (cp === 0x0A) out += '<span class="ws">¶</span>\n';
        else if (cp === 0x20) out += showSpaces.value ? '<span class="ws">·</span>' : ' ';
        else if (cp === 0x09) out += '<span class="ws">→</span>\t';
        else if (n && n[1]) out += '<span class="ws-bad" title="' + name + '">' + n[1] + '</span>';
        else out += '<span class="ws-bad" title="U+' + cp.toString(16).toUpperCase().padStart(4, '0') + '">' + esc(name) + '</span>';
      } else out += esc(ch);
    }
    vis.html(out);
    var lines = src.split('\n'), trailing = lines.filter(function (l) { return /[ \t]+$/.test(l); }).length;
    var keys = Object.keys(tally).sort(function (a, b) { return tally[b] - tally[a]; });
    var bad = keys.filter(function (k) { return k !== 'SPACE' && k !== 'TAB'; }).reduce(function (s, k) { return s + tally[k]; }, 0);
    counts.html('<table class="tbl"><thead><tr><th>Character</th><th>Count</th></tr></thead><tbody>' +
      keys.map(function (k) { return '<tr><td>' + esc(k) + '</td><td class="num">' + tally[k] + '</td></tr>'; }).join('') +
      '<tr><td>Lines with trailing whitespace</td><td class="num">' + trailing + '</td></tr></tbody></table>');
    counts.setStatus(bad ? '<span class="stat-bad">' + bad + ' hidden or unusual characters</span>' : '<span class="stat-ok">✓ No hidden characters</span>');

    var c = src;
    if (cleanNbsp.value) c = c.replace(/[       　]/g, ' ');
    if (cleanZw.value) c = c.replace(/[​-‏⁠﻿­‪-‮]/g, '');
    if (cleanTabs.value) c = c.replace(/\t/g, '  ');
    if (cleanTrail.value) c = c.replace(/[ \t]+$/gm, '');
    c = c.replace(/\r\n?/g, '\n');
    cleaned.set(c);
  }
  run();
});
