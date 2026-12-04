/* ROT13 / Caesar shift — letters rotated by any amount; ROT5 for digits optional. */
D88.defineTool('rot13', function (kit) {
  var mode = kit.seg([{ value: 'enc', label: 'Encode' }, { value: 'dec', label: 'Decode' }], 'enc', run, 'Direction');
  var shift = kit.field({ label: 'Shift', type: 'number', value: '13', width: '72px', min: 1, max: 25, onInput: run });
  var digits = kit.check('Rotate digits by 5 (ROT5 / ROT18)', false, run);
  kit.add(kit.toolbar(mode, kit.divider(), shift, digits));

  var input = kit.editor({ title: 'Text', placeholder: 'Why did the chicken cross the road?', wrap: true, onInput: run });
  var output = kit.editor({ title: 'Result', readonly: true, wrap: true, downloadName: 'rot.txt' });
  kit.add(kit.panes(input, output));
  input.focus();

  function run() {
    var n = ((parseInt(shift.value, 10) || 13) % 26 + 26) % 26;
    if (mode.value === 'dec') n = (26 - n) % 26;
    var d = mode.value === 'dec' ? 5 : 5;
    output.set(input.get().replace(/[a-z]/gi, function (c) {
      var b = c <= 'Z' ? 65 : 97; return String.fromCharCode((c.charCodeAt(0) - b + n) % 26 + b);
    }).replace(/\d/g, function (c) { return digits.value ? String((+c + d) % 10) : c; }));
    output.setStatus(n === 13 && !digits.value ? 'ROT13 is its own inverse — run it again to decode' : '');
  }
});
