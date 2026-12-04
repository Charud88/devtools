/* Slug Generator — titles to clean, URL-safe slugs (one per line). */
D88.defineTool('slug-generator', function (kit) {
  var sep = kit.seg([{ value: '-', label: 'hyphen-case' }, { value: '_', label: 'under_score' }, { value: '.', label: 'dot.case' }], '-', run, 'Separator');
  var lower = kit.check('Lowercase', true, run);
  var stop = kit.check('Drop small words (a, the, of…)', false, run);
  var max = kit.field({ label: 'Max length', type: 'number', value: '80', width: '80px', min: 1, onInput: run });
  kit.add(kit.toolbar(sep, kit.divider(), lower, stop, max));

  var input = kit.editor({ title: 'Titles (one per line)', placeholder: 'Ünïcode & Émoji 🚀 Handling in 2026: A How-To Guide', wrap: true, onInput: run });
  var output = kit.editor({ title: 'Slugs', readonly: true, wrap: true, downloadName: 'slugs.txt' });
  kit.add(kit.panes(input, output));
  input.focus();

  var SMALL = /^(a|an|and|as|at|but|by|for|from|in|into|nor|of|on|or|the|to|vs|via|with)$/i;
  var MAP = { 'ß': 'ss', 'æ': 'ae', 'Æ': 'AE', 'ø': 'o', 'Ø': 'O', 'œ': 'oe', 'Œ': 'OE', 'ł': 'l', 'Ł': 'L', 'đ': 'd', 'Đ': 'D', 'þ': 'th', '&': ' and ', '@': ' at ', '%': ' percent ', '+': ' plus ' };
  function slug(s) {
    var n = parseInt(max.value, 10) || 80;
    s = s.replace(/[ßæÆøØœŒłŁđĐþ&@%+]/g, function (c) { return MAP[c]; }).normalize('NFKD').replace(/[̀-ͯ]/g, '');
    var words = s.split(/[^\p{L}\p{N}]+/u).filter(Boolean);
    if (stop.value && words.length > 2) words = words.filter(function (w, i) { return i === 0 || !SMALL.test(w); });
    var out = words.join(sep.value);
    if (lower.value) out = out.toLowerCase();
    if (out.length > n) { out = out.slice(0, n); var cut = out.lastIndexOf(sep.value); if (cut > n * 0.5) out = out.slice(0, cut); }
    return out;
  }
  function run() {
    var src = input.get();
    output.set(src ? src.split('\n').map(slug).join('\n') : '');
  }
});
