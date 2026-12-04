/* Code Playground — HTML, CSS and JavaScript running in a sandboxed frame, with a console. No network by default. */
D88.defineTool('code-playground', function (kit) {
  var h = kit.h, ui = kit.ui, esc = ui.esc;
  var auto = kit.check('Auto-run', true);
  var allowNet = kit.check('Allow network requests', false, run);
  var runBtn = kit.button('Run', 'bolt', run);
  var layout = kit.seg([{ value: 'side', label: 'Side by side' }, { value: 'stack', label: 'Stacked' }], 'side', function () { wrap.className = layout.value === 'side' ? 'panes' : 'panes panes--stack'; }, 'Layout');
  var reset = kit.button('Example', 'file', function () { load(EX); run(); }, 'ghost');
  kit.add(kit.toolbar(runBtn, auto, allowNet, kit.spacer(), layout, reset));

  var htmlEd = kit.editor({ title: 'HTML', minHeight: 150, onInput: ui.debounce(maybe, 500), drop: false });
  var cssEd = kit.editor({ title: 'CSS', minHeight: 130, onInput: ui.debounce(maybe, 500), drop: false });
  var jsEd = kit.editor({ title: 'JavaScript', minHeight: 150, onInput: ui.debounce(maybe, 700), drop: false });
  var frame = h('iframe', { title: 'Result', sandbox: 'allow-scripts allow-modals allow-forms', style: 'width:100%;height:100%;min-height:360px;border:0;background:#fff;border-radius:0 0 16px 16px' });
  var con = h('div', { style: 'font-family:var(--font-mono);font-size:12.5px;line-height:1.6;max-height:200px;min-height:90px;overflow:auto;padding:8px 14px;background:var(--code-bg);border-top:1px solid var(--border)' });
  var clearCon = ui.iconBtn('trash', 'Clear console', function () { con.innerHTML = ''; });
  var result = kit.pane('Result', h('div', { style: 'width:100%;display:flex;flex-direction:column' }, frame, h('div', { style: 'display:flex;align-items:center;padding:4px 8px 4px 14px;border-top:1px solid var(--border)' }, h('span.pane__title', 'Console'), h('div.spacer', { style: 'flex:1' }), clearCon), con));
  var editors = h('div', { style: 'display:grid;gap:14px;min-width:0' }, htmlEd.el, cssEd.el, jsEd.el);
  var wrap = kit.panes(editors, result);
  kit.add(wrap);
  kit.key('mod+enter', run);
  kit.key('mod+s', run);

  var EX = { html: '<main class="card">\n  <h1>Hello, Digit88 👋</h1>\n  <p>Edit the HTML, CSS or JS — the result updates as you type.</p>\n  <button id="btn">Click me</button>\n  <p id="out"></p>\n</main>',
    css: 'body { font-family: system-ui, sans-serif; margin: 0; display: grid; place-items: center; min-height: 100vh; background: #f5f6f8; }\n.card { background: #fff; padding: 32px; border-radius: 8px 8px 48px 8px; max-width: 360px; }\nh1 { color: #09201a; margin-top: 0; }\nbutton { background: #121212; color: #fff; border: 0; border-radius: 20px; padding: 12px 22px; font-weight: 700; cursor: pointer; }',
    js: 'let clicks = 0;\ndocument.getElementById("btn").addEventListener("click", () => {\n  clicks++;\n  document.getElementById("out").textContent = `Clicked ${clicks} time${clicks === 1 ? "" : "s"}`;\n  console.log("click", clicks, { at: new Date().toISOString() });\n});\nconsole.info("Ready");' };
  function load(e) { htmlEd.set(e.html); cssEd.set(e.css); jsEd.set(e.js); }

  var token = Math.random().toString(36).slice(2);
  function onMsg(e) {
    var d = e.data; if (!d || d.__pg !== token || e.source !== frame.contentWindow) return;
    var colour = { error: 'var(--danger)', warn: 'var(--accent-text)', info: 'var(--d88-teal-700)' }[d.level] || 'var(--text)';
    con.appendChild(h('div', { style: 'color:' + colour + ';border-bottom:1px solid var(--border);padding:2px 0;white-space:pre-wrap;word-break:break-word' }, (d.level === 'log' ? '' : d.level + ': ') + d.text));
    con.scrollTop = con.scrollHeight;
  }
  window.addEventListener('message', onMsg);
  kit.onDestroy(function () { window.removeEventListener('message', onMsg); });

  function maybe() { if (auto.value) run(); }
  function run() {
    con.innerHTML = '';
    var csp = allowNet.value ? '' : '<meta http-equiv="Content-Security-Policy" content="default-src \'none\'; script-src \'unsafe-inline\'; style-src \'unsafe-inline\'; img-src data: blob:; font-src data:; media-src data: blob:">';
    var bridge = '<script>(function(){var T=' + JSON.stringify(token) + ';function f(a){return Array.prototype.map.call(a,function(x){if(x instanceof Error)return x.name+": "+x.message;if(typeof x==="object"){try{return JSON.stringify(x,null,2)}catch(e){return String(x)}}return String(x)}).join(" ")}' +
      '["log","info","warn","error","debug"].forEach(function(l){var o=console[l];console[l]=function(){parent.postMessage({__pg:T,level:l==="debug"?"log":l,text:f(arguments)},"*");o.apply(console,arguments)}});' +
      'window.addEventListener("error",function(e){parent.postMessage({__pg:T,level:"error",text:e.message+(e.lineno?" (line "+e.lineno+")":"")},"*")});' +
      'window.addEventListener("unhandledrejection",function(e){parent.postMessage({__pg:T,level:"error",text:"Unhandled promise rejection: "+(e.reason&&e.reason.message||e.reason)},"*")});})();<\/script>';
    var js = jsEd.get().replace(/<\/script/gi, '<\\/script');
    frame.srcdoc = '<!DOCTYPE html><html><head><meta charset="utf-8">' + csp + bridge + '<style>' + cssEd.get() + '</style></head><body>' + htmlEd.get() + '<script>' + js + '\n<\/script></body></html>';
  }
  load(EX); run();
});
