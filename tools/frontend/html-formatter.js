/* HTML Formatter & Minifier — consistent indentation, or strip whitespace and comments. Keeps <pre>, <textarea>, <script> and <style> content intact. */
D88.defineTool('html-formatter', function (kit) {
  var ui = kit.ui;
  var mode = kit.seg([{ value: 'format', label: 'Format' }, { value: 'minify', label: 'Minify' }], 'format', run, 'Action');
  var indent = kit.select('Indent', [{ value: '2', label: '2 spaces' }, { value: '4', label: '4 spaces' }, { value: 'tab', label: 'Tabs' }], '2', run);
  var comments = kit.check('Keep comments', true, run);
  var sample = kit.button('Sample', 'file', function () {
    input.set('<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><title>Digit88</title><style>body{margin:0;font-family:"Red Hat Display"}</style></head><body><!-- hero --><header class="hero"><h1>Every Developer Tool. <em>Offline.</em></h1><p>Private by design.<br>Nothing leaves your device.</p><a class="btn" href="#/all">Browse tools</a></header><ul><li>JSON</li><li>Base64</li></ul><pre>  keep   this\n    spacing</pre><script>console.log("hello");</script></body></html>');
    run();
  }, 'ghost');
  kit.add(kit.toolbar(mode, indent, comments, kit.spacer(), sample));
  var input = kit.editor({ title: 'HTML', accept: '.html,.htm,.xhtml,.vue,.svelte,text/html', onInput: ui.debounce(run, 150) });
  var output = kit.editor({ title: 'Formatted', readonly: true, downloadName: 'formatted.html' });
  kit.add(kit.panes(input, output));
  input.focus();

  var VOID = /^(area|base|br|col|embed|hr|img|input|link|meta|param|source|track|wbr|!doctype)$/i;
  var INLINE = /^(a|abbr|b|bdi|bdo|cite|code|data|dfn|em|i|kbd|mark|q|s|samp|small|span|strong|sub|sup|time|u|var|label|button|select|option|img|br|wbr)$/i;
  var RAW = /^(pre|textarea|script|style)$/i;

  function tokenize(src) {
    var re = /<!--[\s\S]*?-->|<!\[CDATA\[[\s\S]*?\]\]>|<![^>]*>|<\/?[a-zA-Z][^>]*?\/?>|[^<]+|</g, out = [], m;
    while ((m = re.exec(src))) {
      var t = m[0];
      var open = /^<([a-zA-Z][\w:-]*)/.exec(t);
      if (open && RAW.test(open[1]) && !/\/>$/.test(t)) {
        var close = new RegExp('</' + open[1] + '\\s*>', 'i'), rest = src.slice(re.lastIndex), ci = rest.search(close);
        var inner = ci === -1 ? rest : rest.slice(0, ci), closeTag = ci === -1 ? '' : rest.slice(ci).match(close)[0];
        out.push({ t: 'raw', tag: open[1].toLowerCase(), open: t, inner: inner, close: closeTag });
        re.lastIndex += inner.length + closeTag.length; continue;
      }
      out.push({ t: /^<!--/.test(t) ? 'comment' : /^<!/.test(t) ? 'decl' : /^<\//.test(t) ? 'close' : /^</.test(t) && t.length > 1 ? 'open' : 'text', v: t,
        name: (/^<\/?([a-zA-Z][\w:-]*)/.exec(t) || [])[1] });
    }
    return out;
  }
  function format(src) {
    var ind = indent.value === 'tab' ? '\t' : ' '.repeat(+indent.value), d = 0, lines = [], line = '';
    function flush() { if (line.trim()) lines.push(ind.repeat(d) + line.trim()); line = ''; }
    tokenize(src).forEach(function (tk, i, all) {
      if (tk.t === 'comment') { if (!comments.value) return; flush(); lines.push(ind.repeat(d) + tk.v); return; }
      if (tk.t === 'decl') { flush(); lines.push(tk.v); return; }
      if (tk.t === 'raw') {
        flush();
        if (tk.tag === 'pre' || tk.tag === 'textarea') { lines.push(ind.repeat(d) + tk.open + tk.inner + tk.close); return; }
        var body = tk.inner.replace(/^\s*\n|\s+$/g, '');
        if (!body.trim()) { lines.push(ind.repeat(d) + tk.open + tk.close); return; }
        var base = Math.min.apply(null, body.split('\n').filter(function (l) { return l.trim(); }).map(function (l) { return l.match(/^\s*/)[0].length; }));
        lines.push(ind.repeat(d) + tk.open);
        body.split('\n').forEach(function (l) { lines.push(l.trim() ? ind.repeat(d + 1) + l.slice(base) : ''); });
        lines.push(ind.repeat(d) + tk.close); return;
      }
      if (tk.t === 'text') { var txt = tk.v.replace(/\s+/g, ' '); if (txt.trim()) line += (line && /\S$/.test(line) && /^\s/.test(tk.v) ? ' ' : '') + txt.trim(); else if (line) line += ' '; return; }
      var inline = INLINE.test(tk.name);
      if (tk.t === 'open') {
        if (inline) { line += (line && /\s$/.test(line) ? '' : '') + tk.v; return; }
        flush(); lines.push(ind.repeat(d) + tk.v);
        if (!VOID.test(tk.name) && !/\/>$/.test(tk.v)) d++;
        return;
      }
      if (tk.t === 'close') {
        if (inline) { line += tk.v; return; }
        flush(); d = Math.max(0, d - 1);
        lines.push(ind.repeat(d) + tk.v);
      }
    });
    flush();
    // Keep short elements on one line: <h1>Title</h1> rather than three lines.
    for (var i = 0; i < lines.length - 2; i++) {
      var o = lines[i].trim(), m = /^<([a-zA-Z][\w:-]*)[^>]*>$/.exec(o), mid = lines[i + 1].trim(), c = lines[i + 2].trim();
      if (m && c === '</' + m[1] + '>' && !/^<[a-zA-Z!\/]/.test(mid) && (o + mid + c).length <= 100) { lines.splice(i, 3, lines[i] + mid + c); }
      else if (m && mid === '</' + m[1] + '>') { lines.splice(i, 2, lines[i] + mid); }
    }
    return lines.join('\n');
  }
  function minify(src) {
    return tokenize(src).map(function (tk) {
      if (tk.t === 'comment') return /^<!--\s*\[if/.test(tk.v) ? tk.v : '';
      if (tk.t === 'raw') return tk.tag === 'pre' || tk.tag === 'textarea' ? tk.open + tk.inner + tk.close : tk.open + tk.inner.trim().replace(/\n\s+/g, '\n') + tk.close;
      if (tk.t === 'text') return tk.v.replace(/\s+/g, ' ');
      return tk.v.replace(/\s+/g, ' ').replace(/\s*(\/?>)$/, '$1');
    }).join('').replace(/>\s+</g, function (m, off, s) { return '> <'; }).replace(/>\s(<\/?(?:html|head|body|div|section|header|footer|main|nav|ul|ol|li|p|h[1-6]|meta|link|title|table|tr|td|th|thead|tbody|script|style)\b)/gi, '>$1').trim();
  }
  function run() {
    var src = input.get();
    output.head.querySelector('.pane__title').textContent = mode.value === 'minify' ? 'Minified' : 'Formatted';
    if (!src.trim()) { output.set(''); output.setStatus(''); return; }
    var out = mode.value === 'minify' ? minify(src) : format(src);
    output.set(out);
    output.setStatus(mode.value === 'minify' ? '<span class="ok">' + ui.formatBytes(src.length) + ' → ' + ui.formatBytes(out.length) + ' (' + Math.round((1 - out.length / src.length) * 100) + '% smaller)</span>' : '');
  }
});
