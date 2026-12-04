/* Case Converter — one input, every naming convention at once. */
D88.defineTool('case-converter', function (kit) {
  var h = kit.h, ui = kit.ui;

  var perLine = kit.check('Convert each line separately', true, run);
  var keepNums = kit.check('Keep numbers attached (v2Beta → v2_beta)', true, run);
  var sampleBtn = kit.button('Sample', 'file', function () { input.set('XMLHttpRequest handler\nuser_account-id\nget the API v2 response'); run(); }, 'ghost');
  kit.add(kit.toolbar(perLine, keepNums, kit.spacer(), sampleBtn));

  var input = kit.editor({ title: 'Text', placeholder: 'Type a name, phrase or identifier — e.g. “user account id” or “XMLHttpRequest”.', wrap: true, minHeight: 300, onInput: run });

  var SMALL = /^(a|an|and|as|at|but|by|for|in|nor|of|on|or|per|the|to|vs|via)$/i;
  function words(s) {
    var re = keepNums.value
      ? /\p{Lu}+(?=\p{Lu}\p{Ll})|\p{Lu}?\p{Ll}+\d*|\p{Lu}+\d*|\d+\p{Ll}*|\p{L}+/gu
      : /\p{Lu}+(?=\p{Lu}\p{Ll})|\p{Lu}?\p{Ll}+|\p{Lu}+|\d+|\p{L}+/gu;
    return (s.match(re) || []);
  }
  var cap = function (w) { return w.charAt(0).toUpperCase() + w.slice(1).toLowerCase(); };
  var lower = function (w) { return w.toLowerCase(); };

  var CASES = [
    { name: 'camelCase', fn: function (s) { var w = words(s); return w.map(function (x, i) { return i ? cap(x) : lower(x); }).join(''); } },
    { name: 'PascalCase', fn: function (s) { return words(s).map(cap).join(''); } },
    { name: 'snake_case', fn: function (s) { return words(s).map(lower).join('_'); } },
    { name: 'kebab-case', fn: function (s) { return words(s).map(lower).join('-'); } },
    { name: 'CONSTANT_CASE', fn: function (s) { return words(s).map(function (x) { return x.toUpperCase(); }).join('_'); } },
    { name: 'dot.case', fn: function (s) { return words(s).map(lower).join('.'); } },
    { name: 'path/case', fn: function (s) { return words(s).map(lower).join('/'); } },
    { name: 'Title Case', fn: function (s) {
      var i = 0; return s.replace(/[\p{L}\d][\p{L}\d'’]*/gu, function (w) { var first = i++ === 0; return (!first && SMALL.test(w)) ? w.toLowerCase() : (w.charAt(0).toUpperCase() + w.slice(1)); });
    } },
    { name: 'Sentence case', fn: function (s) {
      return s.toLowerCase().replace(/(^\s*|[.!?]\s+)(\p{L})/gu, function (m, pre, ch) { return pre + ch.toUpperCase(); });
    } },
    { name: 'lowercase', fn: function (s) { return s.toLowerCase(); } },
    { name: 'UPPERCASE', fn: function (s) { return s.toUpperCase(); } }
  ];

  var rowsWrap = h('div.rows', { style: 'padding:14px; width:100%; align-content:start' });
  var valueEls = CASES.map(function (c) {
    var val = h('div.row__value', { tabindex: '0', 'aria-label': c.name + ' result' });
    var btn = ui.iconBtn('copy', 'Copy ' + c.name, function () { ui.copy(val.textContent, c.name); });
    rowsWrap.appendChild(h('div.row', h('span.row__label', c.name), val, btn));
    return val;
  });
  var copyAll = ui.iconBtn('download', 'Download all as text', function () {
    var txt = CASES.map(function (c, i) { return c.name + ': ' + valueEls[i].textContent; }).join('\n');
    ui.download(txt, 'case-conversions.txt');
  });
  var resultsPane = kit.pane('Results', rowsWrap, [copyAll]);
  resultsPane.querySelector('.pane__body').style.background = 'var(--bg-alt)';
  kit.add(kit.panes(input, resultsPane));
  input.focus();

  function run() {
    var src = input.get();
    CASES.forEach(function (c, i) {
      var out = perLine.value ? src.split('\n').map(c.fn).join('\n') : c.fn(src.replace(/\n+/g, ' '));
      valueEls[i].textContent = src.trim() ? out : '';
    });
  }
  kit.key('mod+shift+c', function () { ui.copy(valueEls[0].textContent, 'camelCase'); });
});
