/* Unicode Character Inspector — every character with code point, category, escapes and bytes. */
D88.defineTool('unicode-inspector', function (kit) {
  var ui = kit.ui, esc = ui.esc;
  var CATS = [
    [/\p{Lu}/u, 'Uppercase letter'], [/\p{Ll}/u, 'Lowercase letter'], [/\p{Lt}|\p{Lm}|\p{Lo}/u, 'Letter'],
    [/\p{Mn}|\p{Mc}|\p{Me}/u, 'Combining mark'], [/\p{Nd}/u, 'Digit'], [/\p{N}/u, 'Number'],
    [/\p{Extended_Pictographic}/u, 'Emoji / pictograph'], [/\p{Pc}|\p{Pd}|\p{Ps}|\p{Pe}|\p{Pi}|\p{Pf}|\p{Po}/u, 'Punctuation'],
    [/\p{Sc}/u, 'Currency symbol'], [/\p{Sm}/u, 'Math symbol'], [/\p{S}/u, 'Symbol'],
    [/\p{Zs}/u, 'Space'], [/\p{Zl}|\p{Zp}/u, 'Line/paragraph separator'], [/\p{Cc}/u, 'Control'], [/\p{Cf}/u, 'Format (invisible)'],
    [/\p{Co}/u, 'Private use'], [/\p{Cs}/u, 'Surrogate'], [/\p{Cn}/u, 'Unassigned']
  ];
  var SCRIPTS = ['Latin', 'Greek', 'Cyrillic', 'Arabic', 'Hebrew', 'Devanagari', 'Bengali', 'Gurmukhi', 'Gujarati', 'Tamil', 'Telugu', 'Kannada', 'Malayalam', 'Han', 'Hiragana', 'Katakana', 'Hangul', 'Thai'];
  var SCRIPT_RE = SCRIPTS.map(function (s) { return [new RegExp('\\p{Script=' + s + '}', 'u'), s]; });

  var input = kit.editor({ title: 'Text', placeholder: 'Paste anything: café, ಕನ್ನಡ, 👩🏽‍💻, a hidden ​ zero-width space…', wrap: true, minHeight: 160, onInput: ui.debounce(run, 100) });
  kit.add(input);
  var out = kit.outPane('Characters', { minHeight: 300 });
  out.el.style.marginTop = '14px';
  kit.add(out);
  input.focus();

  function hex(n, w) { return n.toString(16).toUpperCase().padStart(w, '0'); }
  function run() {
    var src = input.get();
    if (!src) { out.html('<span class="placeholder">Each character appears here with its code point, category and encodings.</span>'); out.setStatus(''); return; }
    var chars = Array.from(src), total = chars.length, rows = '';
    chars.slice(0, 1000).forEach(function (ch, i) {
      var cp = ch.codePointAt(0);
      var cat = (CATS.find(function (c) { return c[0].test(ch); }) || [0, 'Other'])[1];
      var script = (SCRIPT_RE.find(function (s) { return s[0].test(ch); }) || [0, ''])[1];
      var u8 = Array.prototype.map.call(new TextEncoder().encode(ch), function (b) { return hex(b, 2); }).join(' ');
      var u16 = []; for (var k = 0; k < ch.length; k++) u16.push(hex(ch.charCodeAt(k), 4));
      var invisible = /\p{C}|\p{Z}/u.test(ch) && cp !== 0x20;
      var shown = cp === 0x20 ? '<span class="ws">␠</span>' : invisible ? '<span class="ws-bad">U+' + hex(cp, 4) + '</span>' : esc(ch);
      rows += '<tr><td class="num">' + (i + 1) + '</td><td class="big">' + shown + '</td><td>U+' + hex(cp, 4) + '</td><td class="num">' + cp +
        '</td><td class="txt">' + cat + (script ? ' · ' + script : '') + '</td><td>' + u8 + '</td><td>' + u16.join(' ') +
        '</td><td>' + (cp > 0xFFFF ? '\\u{' + hex(cp, 1) + '}' : '\\u' + hex(cp, 4)) + '</td><td>&amp;#x' + hex(cp, 1) + ';</td></tr>';
    });
    out.html('<table class="tbl"><thead><tr><th>#</th><th>Char</th><th>Code point</th><th>Dec</th><th>Category</th><th>UTF-8</th><th>UTF-16</th><th>JS</th><th>HTML</th></tr></thead><tbody>' + rows + '</tbody></table>');
    var bytes = new TextEncoder().encode(src).length;
    var graphemes = window.Intl && Intl.Segmenter ? Array.from(new Intl.Segmenter().segment(src)).length : null;
    out.setStatus(total + ' code points' + (graphemes != null ? ' · ' + graphemes + ' visible characters' : '') + ' · ' + src.length + ' UTF-16 units · ' + bytes + ' UTF-8 bytes' + (total > 1000 ? ' · first 1,000 shown' : ''));
  }
  run();
});
