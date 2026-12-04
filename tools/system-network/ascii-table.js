/* ASCII Table — all 128 ASCII characters (and optionally Latin-1) in decimal, hex, octal, binary and HTML. */
D88.defineTool('ascii-table', function (kit) {
  var ui = kit.ui, esc = ui.esc;
  var CTRL = ['NUL Null', 'SOH Start of heading', 'STX Start of text', 'ETX End of text', 'EOT End of transmission', 'ENQ Enquiry', 'ACK Acknowledge', 'BEL Bell', 'BS Backspace', 'HT Horizontal tab', 'LF Line feed (\\n)', 'VT Vertical tab', 'FF Form feed', 'CR Carriage return (\\r)', 'SO Shift out', 'SI Shift in', 'DLE Data link escape', 'DC1 Device control 1 (XON)', 'DC2 Device control 2', 'DC3 Device control 3 (XOFF)', 'DC4 Device control 4', 'NAK Negative acknowledge', 'SYN Synchronous idle', 'ETB End of block', 'CAN Cancel', 'EM End of medium', 'SUB Substitute', 'ESC Escape', 'FS File separator', 'GS Group separator', 'RS Record separator', 'US Unit separator'];
  var q = '';
  var filter = kit.field({ placeholder: 'Search — 65, 0x41, A, tab, escape…', width: '320px', onInput: function (v) { q = v.trim().toLowerCase(); draw(); } });
  var range = kit.seg([{ value: '128', label: 'ASCII 0–127' }, { value: '256', label: '+ Latin-1 128–255' }], '128', draw, 'Range');
  var show = kit.seg([{ value: 'all', label: 'All' }, { value: 'ctrl', label: 'Control' }, { value: 'print', label: 'Printable' }], 'all', draw, 'Show');
  kit.add(kit.toolbar(filter, range, show));
  var out = kit.outPane('Characters', { minHeight: 420 });
  kit.add(out);
  out.box.addEventListener('click', function (e) { var r = e.target.closest('[data-ch]'); if (r) ui.copy(r.dataset.ch, 'Character'); });
  filter.input.focus();

  function draw() {
    var rows = '', n = 0;
    for (var i = 0; i < +range.value; i++) {
      var ctrl = i < 32 || i === 127 || (i >= 128 && i < 160);
      if (show.value === 'ctrl' && !ctrl) continue; if (show.value === 'print' && ctrl) continue;
      var name = i < 32 ? CTRL[i] : i === 127 ? 'DEL Delete' : i === 32 ? 'SP Space' : i >= 128 && i < 160 ? 'C1 control' : i === 160 ? 'NBSP No-break space' : '';
      var ch = ctrl ? '' : String.fromCharCode(i);
      var hay = [i, '0x' + i.toString(16), i.toString(16), name, ch].join(' ').toLowerCase();
      if (q && hay.indexOf(q) === -1 && !(q.length === 1 && ch === q)) continue;
      n++;
      rows += '<tr' + (ch ? ' data-ch="' + esc(ch) + '" style="cursor:pointer" title="Click to copy"' : '') + '><td class="num">' + i + '</td><td>0x' + i.toString(16).toUpperCase().padStart(2, '0') + '</td><td>' + i.toString(8).padStart(3, '0') + '</td><td>' + i.toString(2).padStart(8, '0') + '</td><td class="big">' + (ch ? esc(ch) : '<span class="ws-bad">' + esc(name.split(' ')[0]) + '</span>') + '</td><td>&amp;#' + i + ';</td><td class="txt">' + esc(name) + '</td></tr>';
    }
    out.html('<table class="tbl"><thead><tr><th>Dec</th><th>Hex</th><th>Oct</th><th>Binary</th><th>Char</th><th>HTML</th><th>Name</th></tr></thead><tbody>' + rows + '</tbody></table>');
    out.setStatus(n + ' characters · click a printable row to copy it');
  }
  draw();
});
