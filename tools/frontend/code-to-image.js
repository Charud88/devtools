/* Code to Image — syntax-highlighted code screenshots (PNG) for docs, slides and posts. */
D88.defineTool('code-to-image', function (kit) {
  var h = kit.h, ui = kit.ui;
  var lang = kit.select('Language', ['javascript', 'typescript', 'python', 'java', 'go', 'rust', 'sql', 'bash', 'json', 'html', 'css', 'yaml', 'plain'].map(function (l) { return { value: l, label: l === 'plain' ? 'Plain text' : l[0].toUpperCase() + l.slice(1) }; }), 'typescript', render);
  var theme = kit.select('Theme', [{ value: 'forest', label: 'Digit88 Forest' }, { value: 'ink', label: 'Ink' }, { value: 'paper', label: 'Paper (light)' }, { value: 'sand', label: 'Sand (light)' }], 'forest', render);
  var bgSel = kit.select('Backdrop', [{ value: 'flame', label: 'Flame gradient' }, { value: 'sage', label: 'Sage gradient' }, { value: 'sand', label: 'Sand' }, { value: 'none', label: 'None (transparent)' }], 'flame', render);
  var title = kit.field({ label: 'Title', value: 'orders.ts', width: '150px', onInput: render });
  var lines = kit.check('Line numbers', true, render);
  var scale = kit.select('Scale', [{ value: '1', label: '1×' }, { value: '2', label: '2× (retina)' }, { value: '3', label: '3×' }], '2', render);
  kit.add(kit.toolbar(lang, theme, bgSel, title), kit.row(lines, scale, kit.spacer(), kit.button('Copy image', 'copy', copyImg, 'ghost'), kit.button('Download PNG', 'download', function () { ui.downloadCanvas(canvas, (title.value || 'code').replace(/[^\w.-]+/g, '-') + '.png'); })));
  var input = kit.editor({ title: 'Code', minHeight: 260, onInput: ui.debounce(render, 200) });
  var canvas = h('canvas', { style: 'max-width:100%;height:auto;display:block;margin:auto' });
  var prev = kit.pane('Image', h('div', { style: 'width:100%;padding:16px;background:repeating-conic-gradient(var(--surface-2) 0 25%, var(--surface) 0 50%) 0 0/16px 16px' }, canvas));
  kit.add(kit.panes(input, prev));
  input.set("type Order = { id: string; total: number; status: 'open' | 'paid' };\n\n// Sum paid orders — runs entirely offline\nexport function revenue(orders: Order[]): number {\n  return orders\n    .filter((o) => o.status === 'paid')\n    .reduce((sum, o) => sum + o.total, 0);\n}\n\nconsole.log(revenue([{ id: 'A-1', total: 1200, status: 'paid' }]));");

  var THEMES = {
    forest: { bg: '#09201a', fg: '#e6efe9', kw: '#ff7a45', str: '#9fd3bd', num: '#f3c969', com: '#6f8d84', fn: '#ffd8b0', ln: '#3d5f56', bar: '#0f2a23' },
    ink: { bg: '#121212', fg: '#f2f2f2', kw: '#ff5519', str: '#8fdca6', num: '#f9c74f', com: '#7c7c7c', fn: '#9cc7ff', ln: '#4a4a4a', bar: '#1c1a1a' },
    paper: { bg: '#ffffff', fg: '#1e293b', kw: '#cf3403', str: '#1d7a39', num: '#8a5a00', com: '#7a8797', fn: '#35555e', ln: '#b6bec9', bar: '#f5f6f8' },
    sand: { bg: '#fffefa', fg: '#09201a', kw: '#cf3403', str: '#2f6f4e', num: '#8a5a00', com: '#8b8b7a', fn: '#35555e', ln: '#cfcbb8', bar: '#efe7c5' }
  };
  var KW = {
    javascript: 'const let var function return if else for while do switch case break continue new class extends import from export default async await try catch finally throw typeof instanceof in of this null undefined true false yield',
    python: 'def return if elif else for while in not and or is import from as class try except finally raise with lambda None True False pass break continue yield async await global nonlocal self print',
    java: 'public private protected class interface extends implements static final void int long double float boolean char new return if else for while switch case break continue try catch finally throw throws import package this null true false var record',
    go: 'package import func return if else for range switch case break continue go defer chan map struct interface type var const nil true false select fallthrough',
    rust: 'fn let mut pub use mod struct enum impl trait for in if else match loop while return self Self crate super as where async await move ref true false Some None Ok Err',
    sql: 'select from where join left right inner outer on group by order having limit offset insert into values update set delete create table alter drop index as and or not null is in between like distinct union all case when then else end with count sum avg min max',
    bash: 'if then else elif fi for do done while case esac function return in export local echo cd sudo set unset source exit',
    css: '', html: '', json: 'true false null', yaml: 'true false null yes no'
  };
  KW.typescript = KW.javascript + ' type interface enum implements private public readonly as keyof never unknown any number string boolean void';
  function tokens(line, l) {
    var out = [], re;
    var kw = (KW[l] || '').split(' ').filter(Boolean), kwRe = kw.length ? new RegExp('^(?:' + kw.join('|') + ')\\b', l === 'sql' ? 'i' : '') : null;
    var com = l === 'python' || l === 'bash' || l === 'yaml' ? /^#.*/ : l === 'sql' ? /^--.*/ : l === 'html' ? /^<!--.*?-->/ : l === 'css' ? /^\/\*.*?\*\// : /^\/\/.*/;
    var i = 0;
    while (i < line.length) {
      var rest = line.slice(i), m;
      if (l !== 'plain' && l !== 'json' && (m = com.exec(rest))) { out.push(['com', m[0]]); i += m[0].length; continue; }
      if (l !== 'plain' && (m = /^("(?:\\.|[^"\\])*"?|'(?:\\.|[^'\\])*'?|`(?:\\.|[^`\\])*`?)/.exec(rest))) { out.push([l === 'json' && /^\s*:/.test(line.slice(i + m[0].length)) ? 'fn' : 'str', m[0]]); i += m[0].length; continue; }
      if (l === 'html' && (m = /^<\/?[\w-]+|^\/?>/.exec(rest))) { out.push(['kw', m[0]]); i += m[0].length; continue; }
      if (l === 'css' && (m = /^[\w-]+(?=\s*:)/.exec(rest))) { out.push(['fn', m[0]]); i += m[0].length; continue; }
      if (l === 'yaml' && (m = /^[\w-]+(?=\s*:)/.exec(rest))) { out.push(['fn', m[0]]); i += m[0].length; continue; }
      if (l !== 'plain' && (m = /^(0x[\da-f]+|\d[\d_]*\.?\d*(e[+-]?\d+)?)\b/i.exec(rest))) { out.push(['num', m[0]]); i += m[0].length; continue; }
      if (kwRe && (m = kwRe.exec(rest)) && !/[\w$]/.test(line[i - 1] || '')) { out.push(['kw', m[0]]); i += m[0].length; continue; }
      if (l !== 'plain' && (m = /^[A-Za-z_$][\w$]*(?=\s*\()/.exec(rest))) { out.push(['fn', m[0]]); i += m[0].length; continue; }
      if ((m = /^[A-Za-z_$][\w$]*|^\s+|^./.exec(rest))) { out.push(['fg', m[0]]); i += m[0].length; }
    }
    return out;
  }
  function render() {
    var t = THEMES[theme.value], S = +scale.value, code = input.get().replace(/\t/g, '  ').split('\n');
    while (code.length > 1 && !code[code.length - 1].trim()) code.pop();
    var ctx = canvas.getContext('2d'), fs = 15, lh = 24, font = '400 ' + fs + 'px "Red Hat Mono", ui-monospace, monospace';
    ctx.font = font;
    var gutter = lines.value ? ctx.measureText(String(code.length)).width + 28 : 0;
    var codeW = Math.max.apply(null, code.map(function (l) { return ctx.measureText(l).width; }).concat([320]));
    var pad = bgSel.value === 'none' ? 0 : 56, winW = Math.min(1400, codeW + gutter + 56), winH = 44 + code.length * lh + 36;
    canvas.width = (winW + pad * 2) * S; canvas.height = (winH + pad * 2) * S;
    ctx.setTransform(S, 0, 0, S, 0, 0);
    if (bgSel.value !== 'none') {
      var g = ctx.createLinearGradient(0, 0, winW + pad * 2, winH + pad * 2);
      if (bgSel.value === 'flame') { g.addColorStop(0, '#ff5519'); g.addColorStop(1, '#cf3403'); }
      else if (bgSel.value === 'sage') { g.addColorStop(0, '#b7d5c4'); g.addColorStop(1, '#4c956c'); }
      else { g.addColorStop(0, '#e3e0d2'); g.addColorStop(1, '#ded5c9'); }
      ctx.fillStyle = g; ctx.fillRect(0, 0, winW + pad * 2, winH + pad * 2);
    }
    ctx.save(); ctx.translate(pad, pad);
    ctx.shadowColor = 'rgba(0,0,0,.28)'; ctx.shadowBlur = bgSel.value === 'none' ? 0 : 40; ctx.shadowOffsetY = 14;
    ctx.fillStyle = t.bg; roundRect(ctx, 0, 0, winW, winH, 14); ctx.fill(); ctx.shadowColor = 'transparent';
    ctx.fillStyle = t.bar; roundRect(ctx, 0, 0, winW, 40, { tl: 14, tr: 14, br: 0, bl: 0 }); ctx.fill();
    ['#ff5f57', '#febc2e', '#28c840'].forEach(function (c, i) { ctx.fillStyle = c; ctx.beginPath(); ctx.arc(22 + i * 20, 20, 6, 0, Math.PI * 2); ctx.fill(); });
    ctx.fillStyle = t.com; ctx.font = '600 13px "Red Hat Text", system-ui, sans-serif'; ctx.textAlign = 'center'; ctx.fillText(title.value, winW / 2, 25); ctx.textAlign = 'left';
    ctx.font = font; ctx.textBaseline = 'middle';
    code.forEach(function (line, i) {
      var y = 44 + 18 + i * lh, x = 28;
      if (lines.value) { ctx.fillStyle = t.ln; ctx.textAlign = 'right'; ctx.fillText(String(i + 1), 20 + gutter - 14, y); ctx.textAlign = 'left'; x = 20 + gutter; }
      tokens(line, lang.value).forEach(function (tk) { ctx.fillStyle = t[tk[0]] || t.fg; ctx.fillText(tk[1], x, y); x += ctx.measureText(tk[1]).width; });
    });
    ctx.restore();
  }
  function roundRect(c, x, y, w, hh, r) {
    if (typeof r === 'number') r = { tl: r, tr: r, br: r, bl: r };
    c.beginPath(); c.moveTo(x + r.tl, y); c.lineTo(x + w - r.tr, y); c.quadraticCurveTo(x + w, y, x + w, y + r.tr); c.lineTo(x + w, y + hh - r.br); c.quadraticCurveTo(x + w, y + hh, x + w - r.br, y + hh);
    c.lineTo(x + r.bl, y + hh); c.quadraticCurveTo(x, y + hh, x, y + hh - r.bl); c.lineTo(x, y + r.tl); c.quadraticCurveTo(x, y, x + r.tl, y); c.closePath();
  }
  function copyImg() {
    if (!(navigator.clipboard && window.ClipboardItem)) return ui.toast('Copying images is not supported here — use Download', 'error');
    canvas.toBlob(function (b) { navigator.clipboard.write([new ClipboardItem({ 'image/png': b })]).then(function () { ui.toast('Image copied'); }, function () { ui.toast('Copy blocked — use Download', 'error'); }); });
  }
  render();
  if (document.fonts) Promise.all([document.fonts.load('400 15px "Red Hat Mono"'), document.fonts.load('600 13px "Red Hat Text"')]).then(render);
});
