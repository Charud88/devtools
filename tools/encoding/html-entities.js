/* HTML Entities Encode / Decode. */
D88.defineTool('html-entities', function (kit) {
  var NAMED = { 160: 'nbsp', 169: 'copy', 174: 'reg', 8482: 'trade', 8364: 'euro', 163: 'pound', 165: 'yen', 8377: '#8377', 8211: 'ndash', 8212: 'mdash',
    8216: 'lsquo', 8217: 'rsquo', 8220: 'ldquo', 8221: 'rdquo', 8226: 'bull', 8230: 'hellip', 176: 'deg', 215: 'times', 247: 'divide', 177: 'plusmn',
    8592: 'larr', 8594: 'rarr', 8593: 'uarr', 8595: 'darr', 8800: 'ne', 8804: 'le', 8805: 'ge', 189: 'frac12', 188: 'frac14', 190: 'frac34', 167: 'sect', 182: 'para', 183: 'middot' };

  var mode = kit.seg([{ value: 'encode', label: 'Encode' }, { value: 'decode', label: 'Decode' }], 'encode', function () { labels(); run(); }, 'Direction');
  var level = kit.seg([
    { value: 'basic', label: 'Only & < > " \'' },
    { value: 'nonascii', label: '+ all non-ASCII' }
  ], 'basic', run, 'What to encode');
  var style = kit.seg([{ value: 'named', label: 'Named where possible' }, { value: 'numeric', label: 'Numeric (&#x…;)' }], 'named', run, 'Entity style');
  var swapBtn = kit.button('Swap', 'swap', function () { var o = output.get(); mode.set(mode.value === 'encode' ? 'decode' : 'encode', true); labels(); input.set(o); run(); }, 'ghost');
  kit.add(kit.toolbar(mode, kit.divider(), level, style, kit.spacer(), swapBtn));

  var input = kit.editor({ title: 'Text', placeholder: '<p class="note">Fish & Chips — ₹250 “special”</p>', wrap: true, onInput: run });
  var output = kit.editor({ title: 'Encoded HTML', readonly: true, wrap: true, downloadName: 'entities.txt' });
  kit.add(kit.panes(input, output));
  input.focus();

  function labels() {
    var enc = mode.value === 'encode';
    level.el.hidden = !enc; style.el.hidden = !enc;
    input.head.querySelector('.pane__title').textContent = enc ? 'Text' : 'HTML with entities';
    output.head.querySelector('.pane__title').textContent = enc ? 'Encoded HTML' : 'Decoded text';
  }
  function ent(cp) {
    if (style.value === 'named' && NAMED[cp]) return '&' + NAMED[cp] + ';';
    return '&#x' + cp.toString(16).toUpperCase() + ';';
  }
  function encode(s) {
    var out = '';
    for (var ch of s) {
      var cp = ch.codePointAt(0);
      if (ch === '&') out += '&amp;'; else if (ch === '<') out += '&lt;'; else if (ch === '>') out += '&gt;';
      else if (ch === '"') out += '&quot;'; else if (ch === "'") out += '&#39;';
      else if (level.value === 'nonascii' && cp > 126) out += ent(cp);
      else out += ch;
    }
    return out;
  }
  function decode(s) {
    // DOMParser builds an inert document: nothing runs, nothing loads.
    var doc = new DOMParser().parseFromString('<!doctype html><body><textarea>' + s.replace(/<\/textarea/gi, '&lt;/textarea') + '</textarea>', 'text/html');
    return doc.querySelector('textarea').value;
  }
  function run() {
    var src = input.get();
    output.set(src ? (mode.value === 'encode' ? encode(src) : decode(src)) : '');
  }
  labels();
});
