/* Random String & Secret Key — cryptographically secure random strings, passwords and keys. */
D88.defineTool('random-secret', function (kit) {
  var h = kit.h, ui = kit.ui, esc = ui.esc;
  var SETS = { lower: 'abcdefghijklmnopqrstuvwxyz', upper: 'ABCDEFGHIJKLMNOPQRSTUVWXYZ', digits: '0123456789', symbols: '!@#$%^&*()-_=+[]{};:,.?/~' };
  var mode = kit.seg([{ value: 'string', label: 'Random string' }, { value: 'key', label: 'Secret key' }, { value: 'pass', label: 'Passphrase' }], 'string', layout, 'Kind');
  var regen = kit.button('Generate', 'bolt', run);
  kit.add(kit.toolbar(mode, kit.spacer(), regen));

  var len = kit.field({ label: 'Length', type: 'number', value: '24', width: '80px', min: 4, max: 512, onInput: run });
  var count = kit.field({ label: 'How many', type: 'number', value: '5', width: '72px', min: 1, max: 500, onInput: run });
  var lower = kit.check('a–z', true, run), upper = kit.check('A–Z', true, run), digits = kit.check('0–9', true, run), symbols = kit.check('Symbols', false, run);
  var noAmb = kit.check('No look-alikes (0 O l 1 I)', false, run);
  var bits = kit.select('Key size', [{ value: '128', label: '128-bit' }, { value: '256', label: '256-bit' }, { value: '384', label: '384-bit' }, { value: '512', label: '512-bit' }], '256', run);
  var kfmt = kit.seg([{ value: 'hex', label: 'Hex' }, { value: 'b64', label: 'Base64' }, { value: 'b64url', label: 'Base64url' }], 'hex', run, 'Format');
  var words = kit.field({ label: 'Words', type: 'number', value: '5', width: '72px', min: 3, max: 12, onInput: run });
  var sep = kit.select('Separator', [{ value: '-', label: 'hyphen' }, { value: ' ', label: 'space' }, { value: '.', label: 'dot' }, { value: '_', label: 'underscore' }], '-', run);
  var capW = kit.check('Capitalise', true, run), addNum = kit.check('Add a number', true, run);
  var rowS = kit.row(len, count, lower, upper, digits, symbols, noAmb);
  var rowK = kit.row(bits, kfmt);
  var rowP = kit.row(words, sep, capW, addNum);
  kit.add(rowS, rowK, rowP);

  var out = kit.editor({ title: 'Generated', readonly: true, minHeight: 220, downloadName: 'secrets.txt' });
  kit.add(out);
  kit.add(h('p.small.muted', { style: 'margin-top:12px' }, 'Uses crypto.getRandomValues — the browser’s cryptographically secure generator — with unbiased selection. Nothing is stored or sent.'));
  kit.key('mod+enter', run);

  var WORDS = 'able acid aged also area army away baby back ball band bank base bath bear beat bell belt best bird blow blue boat body bold bone book boom born boss both bowl brave bread brick brief bright bring broad brown build burn bush busy cake calm camp card care cargo carry cash cast cave chain chair chalk chart check chief child city civil claim class clean clear climb clock close cloud coach coast coin cold color comet coral corn cost cotton couch count cover craft crane crisp crowd crown curve cycle daily dance dark dawn deal dear deep delta desk dial diet dish dock door draft drama dream dress drift drink drive drum dune eagle early earth easy echo edge eight elbow elder empty enjoy entry equal event exact extra fable faith false fancy farm fast fault feast fence ferry fever field final first flag flame flash fleet float flood floor flour fluid focus forest forge fork fort forty frame fresh front frost fruit fuel game garden gate gentle giant glad glass globe glory glove goal gold grain grand grape grass gravel great green grid grove guard guide habit hammer happy harbor hawk heart heavy hedge hello hero hill honey hope horse hotel house humble humor hunt idea image index inner iron island ivory jacket jelly jewel joint jolly judge juice jungle karma kayak kernel kettle kind king kite knee label ladder lake lamp large laser later lava lawn layer leaf lemon level light lily limit linen lion liquid lobby local logic lotus lucky lunar lunch magic major mango maple marble march market mask meadow medal melon metal meter middle mild mint mirror model molly money month moral motor mountain mouse music naval nectar needle nest never noble north novel oasis ocean olive omega onion opera orange orbit order otter outer oxygen paddle palm panda panel paper parade park patch peach pearl pencil pepper piano pilot pine pixel plain planet plaza pocket poem polar pond popcorn portal power prism proud pulse pupil puzzle quartz queen quick quiet quilt rabbit radar radio rain ranch rapid raven ready rebel reef relax remote ribbon rider ridge river robin rocket rose royal ruby rural saddle safe salad salt sand satin scale scout season seed shadow shark shell shore silent silk silver simple sketch skill slate smile smooth snow solar solid sonic spark spice spider spirit spoon spring square stable star steady steam steel stone storm story sugar summer sunny super swift table talent tango teal tempo tender thunder tiger timber toast topaz torch tower trail train travel tribe tulip tunnel turtle union unity urban valley velvet vessel violet vivid voice wagon walnut water wave wheat whale wild willow window winter wise wolf wonder wood world yacht yellow young zebra zero zest'.split(' ');

  function layout() { rowS.hidden = mode.value !== 'string'; rowK.hidden = mode.value !== 'key'; rowP.hidden = mode.value !== 'pass'; run(); }
  function n(f, d, lo, hi) { var v = parseInt(f.value, 10); return Math.min(hi, Math.max(lo, isNaN(v) ? d : v)); }
  function run() {
    var c = n(count, 5, 1, 500), lines = [], entropy = 0;
    if (mode.value === 'string') {
      var pool = (lower.value ? SETS.lower : '') + (upper.value ? SETS.upper : '') + (digits.value ? SETS.digits : '') + (symbols.value ? SETS.symbols : '');
      if (noAmb.value) pool = pool.replace(/[0Ol1I|]/g, '');
      if (!pool) { out.set(''); out.setStatus('<span class="err">Pick at least one character set</span>'); return; }
      var L = n(len, 24, 4, 512);
      for (var i = 0; i < c; i++) { var s = ''; for (var j = 0; j < L; j++) s += pool[ui.randInt(pool.length)]; lines.push(s); }
      entropy = Math.round(L * Math.log2(pool.length));
    } else if (mode.value === 'key') {
      var b = +bits.value / 8;
      for (var k = 0; k < c; k++) { var r = ui.rand(b); lines.push(kfmt.value === 'hex' ? ui.hex(r) : kfmt.value === 'b64' ? ui.b64(r) : ui.b64url(r)); }
      entropy = +bits.value;
    } else {
      var W = n(words, 5, 3, 12);
      for (var p = 0; p < c; p++) {
        var ws = []; for (var q = 0; q < W; q++) { var w = WORDS[ui.randInt(WORDS.length)]; ws.push(capW.value ? w[0].toUpperCase() + w.slice(1) : w); }
        if (addNum.value) ws.push(String(ui.randInt(100)));
        lines.push(ws.join(sep.value));
      }
      entropy = Math.round(W * Math.log2(WORDS.length) + (addNum.value ? Math.log2(100) : 0));
    }
    out.set(lines.join('\n'));
    var strength = entropy >= 128 ? 'excellent' : entropy >= 80 ? 'strong' : entropy >= 60 ? 'good' : 'weak';
    out.setStatus('<span class="' + (entropy >= 60 ? 'ok' : 'err') + '">≈ ' + entropy + ' bits of entropy each · ' + strength + '</span>');
  }
  layout();
});
