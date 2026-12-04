/* cURL Converter — paste a cURL command, get fetch, Axios, Python, Go, HTTPie, PHP or Node code. */
D88.defineTool('curl-converter', function (kit) {
  var G = D88.httpgen;
  var lang = kit.seg(G.languages.filter(function (l) { return l[0] !== 'curl'; }).map(function (l) { return { value: l[0], label: l[1] }; }), 'fetch', run, 'Language');
  var sample = kit.button('Sample', 'file', function () {
    input.set("curl -X POST 'https://api.digit88.com/v2/orders' \\\n  -H 'Content-Type: application/json' \\\n  -H 'Authorization: Bearer eyJhbGciOi...' \\\n  --data-raw '{\"customer\":\"Priya\",\"items\":[{\"sku\":\"A-1\",\"qty\":2}],\"express\":true}'");
    run();
  }, 'ghost');
  kit.add(kit.toolbar(lang, kit.spacer(), sample));

  var input = kit.editor({ title: 'cURL command', placeholder: "curl 'https://api.example.com/items' -H 'Accept: application/json'\n\nTip: in browser DevTools, right-click a request → Copy → Copy as cURL.", wrap: true, onInput: kit.ui.debounce(run, 120) });
  var output = kit.editor({ title: 'Code', readonly: true, downloadName: function () { return 'request.' + ({ fetch: 'js', axios: 'js', node: 'js', python: 'py', go: 'go', php: 'php', httpie: 'sh' }[lang.value]); } });
  kit.add(kit.panes(input, output));
  input.focus();

  function run() {
    var src = input.get().trim();
    if (!src) { output.set(''); output.setStatus(''); return; }
    try {
      var req = G.parseCurl(src);
      output.set(G.generate(req, lang.value));
      output.setStatus('<span class="ok">' + req.method + ' · ' + req.headers.length + ' header' + (req.headers.length === 1 ? '' : 's') + (req.body ? ' · body' : '') + '</span>');
    } catch (e) { output.set(''); output.setStatus('<span class="err">' + kit.ui.esc(e.message) + '</span>'); }
  }
});
