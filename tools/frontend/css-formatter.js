/* CSS Formatter & Minifier — readable CSS with nested @media blocks, or safe minification. */
D88.defineTool('css-formatter', function (kit) {
  var ui = kit.ui;
  var mode = kit.seg([{ value: 'format', label: 'Format' }, { value: 'minify', label: 'Minify' }], 'format', run, 'Action');
  var indent = kit.select('Indent', [{ value: '2', label: '2 spaces' }, { value: '4', label: '4 spaces' }, { value: 'tab', label: 'Tabs' }], '2', run);
  var sortProps = kit.check('Sort properties A–Z', false, run);
  var keepComments = kit.check('Keep comments', true, run);
  var sample = kit.button('Sample', 'file', function () {
    input.set('/* Digit88 tokens */:root{--forest:#09201A;--flame:#FF5519}.btn{display:inline-flex;padding:0 22px;border-radius:20px;background:var(--forest);color:#fff;font:700 16px/1 "Red Hat Display",sans-serif}.btn:hover,.btn:focus-visible{transform:translateY(-1px)}@media (max-width:640px){.btn{width:100%;justify-content:center}.hero h1{font-size:36px}}.icon{background:url("data:image/svg+xml;utf8,<svg xmlns=\'http://www.w3.org/2000/svg\'/>")}');
    run();
  }, 'ghost');
  kit.add(kit.toolbar(mode, indent, sortProps, keepComments, kit.spacer(), sample));
  var input = kit.editor({ title: 'CSS', accept: '.css,.scss,.less,text/css', onInput: ui.debounce(run, 150) });
  var output = kit.editor({ title: 'Formatted', readonly: true, downloadName: function () { return mode.value === 'minify' ? 'styles.min.css' : 'styles.css'; } });
  kit.add(kit.panes(input, output));
  input.focus();

  /* Split into tokens while protecting strings, url(...) and comments. */
  function tokens(css) {
    var out = [], i = 0, buf = '';
    function push() { if (buf.trim()) out.push({ t: 'text', v: buf.trim() }); buf = ''; }
    while (i < css.length) {
      var c = css[i];
      if (c === '/' && css[i + 1] === '*') { var e = css.indexOf('*/', i + 2); e = e === -1 ? css.length : e + 2; push(); out.push({ t: 'comment', v: css.slice(i, e) }); i = e; continue; }
      if (c === '"' || c === "'") { var j = i + 1; while (j < css.length && css[j] !== c) { if (css[j] === '\\') j++; j++; } buf += css.slice(i, j + 1); i = j + 1; continue; }
      if (/url\(/i.test(css.substr(i, 4))) { var k = css.indexOf(')', i); k = k === -1 ? css.length : k + 1; buf += css.slice(i, k); i = k; continue; }
      if (c === '{' || c === '}' || c === ';') { push(); out.push({ t: c }); i++; continue; }
      buf += c; i++;
    }
    push();
    return out;
  }
  function decl(s) { var i = s.indexOf(':'); if (i < 0) return s; return s.slice(0, i).trim() + ': ' + s.slice(i + 1).trim().replace(/\s*!\s*important/i, ' !important'); }
  function format(css) {
    var ind = indent.value === 'tab' ? '\t' : ' '.repeat(+indent.value), d = 0, out = [], pending = [];
    function flushDecls() { if (sortProps.value) pending.sort(); pending.forEach(function (p) { out.push(ind.repeat(d) + decl(p) + ';'); }); pending = []; }
    var tk = tokens(css);
    for (var i = 0; i < tk.length; i++) {
      var t = tk[i];
      if (t.t === 'comment') { if (keepComments.value) { flushDecls(); out.push(ind.repeat(d) + t.v); } continue; }
      if (t.t === 'text') {
        var next = tk[i + 1];
        if (next && next.t === '{') { flushDecls(); if (d === 0 && out.length && out[out.length - 1] !== '') out.push(''); out.push(ind.repeat(d) + t.v.replace(/\s*,\s*/g, ',\n' + ind.repeat(d)).replace(/\s+/g, function (m) { return m.indexOf('\n') !== -1 ? m : ' '; }) + ' {'); d++; i++; continue; }
        if (/^@(import|charset|use|forward|namespace)/i.test(t.v)) { out.push(ind.repeat(d) + t.v.replace(/\s+/g, ' ') + ';'); if (next && next.t === ';') i++; continue; }
        pending.push(t.v.replace(/\s+/g, ' ')); if (next && next.t === ';') i++; continue;
      }
      if (t.t === '}') { flushDecls(); d = Math.max(0, d - 1); out.push(ind.repeat(d) + '}'); }
    }
    flushDecls();
    return out.join('\n').replace(/\n{3,}/g, '\n\n').trim() + '\n';
  }
  function minify(css) {
    return tokens(css).map(function (t) {
      if (t.t === 'comment') return /^\/\*!/.test(t.v) ? t.v : '';
      if (t.t === 'text') return t.v.replace(/\s+/g, ' ').replace(/\s*([>+~,:])\s*/g, function (m, c, off, s) { return c === ':' && /^[^{]*\(/.test(s) ? c : c; }).replace(/:\s+/g, ':').replace(/\s*!important/g, '!important').replace(/(^|[^\d])0\.(\d)/g, '$1.$2').replace(/(\s|:)0(px|em|rem|%|vh|vw)\b/g, '$10');
      return t.t;
    }).join('').replace(/;}/g, '}').replace(/\s+/g, ' ').trim();
  }
  function run() {
    var src = input.get();
    output.head.querySelector('.pane__title').textContent = mode.value === 'minify' ? 'Minified' : 'Formatted';
    if (!src.trim()) { output.set(''); output.setStatus(''); return; }
    var opens = (src.replace(/"[^"]*"|'[^']*'|\/\*[\s\S]*?\*\//g, '').match(/{/g) || []).length, closes = (src.replace(/"[^"]*"|'[^']*'|\/\*[\s\S]*?\*\//g, '').match(/}/g) || []).length;
    var out = mode.value === 'minify' ? minify(src) : format(src);
    output.set(out);
    output.setStatus(opens !== closes ? '<span class="err">Unbalanced braces: ' + opens + ' { vs ' + closes + ' }</span>' : mode.value === 'minify' ? '<span class="ok">' + ui.formatBytes(src.length) + ' → ' + ui.formatBytes(out.length) + '</span>' : '<span class="ok">✓ Formatted</span>');
  }
});
