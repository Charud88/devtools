/* Keyboard Inspector — key, code, legacy keyCode, location and modifiers for every key press. */
D88.defineTool('keyboard-inspector', function (kit) {
  var h = kit.h, ui = kit.ui, esc = ui.esc;
  var prevent = kit.check('Block browser shortcuts while focused', true);
  kit.add(kit.toolbar(prevent, kit.spacer(), kit.button('Clear log', 'trash', function () { log = []; drawLog(); }, 'ghost')));

  var pad = h('div', { tabindex: '0', role: 'textbox', 'aria-label': 'Press any key here', style: 'outline:none;width:100%;min-height:320px;display:grid;place-items:center;text-align:center;padding:24px;cursor:text' });
  var big = h('div', { style: 'font-family:var(--font-mono);font-size:72px;line-height:1.1;color:var(--accent-display);word-break:break-all' }, '⌨');
  var sub = h('div.lead', { style: 'margin-top:10px' }, 'Click here, then press any key');
  pad.append(h('div', big, sub));
  var padPane = kit.pane('Press a key', pad);
  var details = kit.outPane('Event details', { minHeight: 320 });
  kit.add(kit.panes(padPane, details));
  var history = kit.outPane('Recent keys', { minHeight: 120 }); history.el.style.marginTop = '14px';
  kit.add(history);
  setTimeout(function () { pad.focus(); }, 50);
  var log = [];
  var LOC = ['Standard', 'Left', 'Right', 'Numpad'];

  pad.addEventListener('focus', function () { padPane.style.borderColor = 'var(--accent-display)'; sub.textContent = 'Listening — press any key'; });
  pad.addEventListener('blur', function () { padPane.style.borderColor = ''; sub.textContent = 'Click here, then press any key'; });
  pad.addEventListener('keydown', function (e) {
    if (prevent.value && !(e.key === 'Tab' && !e.ctrlKey && !e.metaKey)) e.preventDefault();
    e.stopPropagation();
    var label = e.key === ' ' ? 'Space' : e.key;
    big.textContent = label.length > 12 ? label.slice(0, 12) + '…' : label;
    var mods = ['ctrlKey', 'shiftKey', 'altKey', 'metaKey'].filter(function (m) { return e[m]; }).map(function (m) { return { ctrlKey: 'Ctrl', shiftKey: 'Shift', altKey: 'Alt', metaKey: ui.isMac ? '⌘ Cmd' : 'Meta / Win' }[m]; });
    var rows = [['event.key', JSON.stringify(e.key)], ['event.code', JSON.stringify(e.code)], ['event.keyCode (legacy)', e.keyCode], ['event.which (legacy)', e.which],
      ['event.location', e.location + ' — ' + LOC[e.location]], ['Modifiers', mods.join(' + ') || 'none'], ['event.repeat', e.repeat], ['event.isComposing', e.isComposing],
      ['Combo', mods.concat(e.key.length === 1 ? e.key.toUpperCase() : e.key).filter(function (x, i, a) { return a.indexOf(x) === i; }).join(' + ')]];
    details.html('<table class="tbl"><tbody>' + rows.map(function (r) { return '<tr><td class="txt" style="width:190px;color:var(--text-3)">' + r[0] + '</td><td>' + esc(String(r[1])) + '</td></tr>'; }).join('') + '</tbody></table>');
    if (!e.repeat) { log.unshift(rows[8][1] + '  (' + e.code + ')'); log = log.slice(0, 30); drawLog(); }
  });
  function drawLog() { history.html(log.length ? log.map(function (l) { return '<span class="kbd" style="margin:0 6px 6px 0">' + esc(l) + '</span>'; }).join('') : '<span class="placeholder">Keys you press appear here.</span>'); }
  details.html('<span class="placeholder">Key details appear here.</span>');
  drawLog();
});
