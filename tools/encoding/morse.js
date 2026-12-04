/* Morse Code Translator — text ⇄ International Morse, with audio playback. */
D88.defineTool('morse', function (kit) {
  var ui = kit.ui;
  var M = { A: '.-', B: '-...', C: '-.-.', D: '-..', E: '.', F: '..-.', G: '--.', H: '....', I: '..', J: '.---', K: '-.-', L: '.-..', M: '--',
    N: '-.', O: '---', P: '.--.', Q: '--.-', R: '.-.', S: '...', T: '-', U: '..-', V: '...-', W: '.--', X: '-..-', Y: '-.--', Z: '--..',
    0: '-----', 1: '.----', 2: '..---', 3: '...--', 4: '....-', 5: '.....', 6: '-....', 7: '--...', 8: '---..', 9: '----.',
    '.': '.-.-.-', ',': '--..--', '?': '..--..', "'": '.----.', '!': '-.-.--', '/': '-..-.', '(': '-.--.', ')': '-.--.-', '&': '.-...',
    ':': '---...', ';': '-.-.-.', '=': '-...-', '+': '.-.-.', '-': '-....-', '_': '..--.-', '"': '.-..-.', '$': '...-..-', '@': '.--.-.' };
  var R = {}; Object.keys(M).forEach(function (k) { R[M[k]] = k; });

  var mode = kit.seg([{ value: 'enc', label: 'Text → Morse' }, { value: 'dec', label: 'Morse → Text' }], 'enc', function () { labels(); run(); }, 'Direction');
  var wpm = kit.field({ label: 'Speed (WPM)', type: 'number', value: '18', width: '72px', min: 5, max: 40 });
  var playBtn = kit.button('Play', 'bolt', play, 'ghost');
  var stopBtn = kit.button('Stop', 'x', stop, 'ghost'); stopBtn.hidden = true;
  var swapBtn = kit.button('Swap', 'swap', function () { var o = output.get(); mode.set(mode.value === 'enc' ? 'dec' : 'enc', true); labels(); input.set(o); run(); }, 'ghost');
  kit.add(kit.toolbar(mode, kit.divider(), wpm, playBtn, stopBtn, kit.spacer(), swapBtn));

  var input = kit.editor({ title: 'Text', placeholder: 'SOS Digit88', wrap: true, onInput: run });
  var output = kit.editor({ title: 'Morse code', readonly: true, wrap: true, downloadName: 'morse.txt' });
  kit.add(kit.panes(input, output));
  input.focus();

  function labels() {
    var enc = mode.value === 'enc';
    input.head.querySelector('.pane__title').textContent = enc ? 'Text' : 'Morse code';
    output.head.querySelector('.pane__title').textContent = enc ? 'Morse code' : 'Text';
    input.textarea.placeholder = enc ? 'SOS Digit88' : '... --- ...   (letters split by spaces, words by / )';
  }
  function run() {
    var src = input.get(), bad = 0, out;
    if (mode.value === 'enc') {
      out = src.toUpperCase().split(/\s+/).filter(Boolean).map(function (w) {
        return Array.from(w).map(function (c) { if (M[c]) return M[c]; bad++; return '#'; }).join(' ');
      }).join(' / ');
    } else {
      out = src.trim().replace(/[•·]/g, '.').replace(/[–—_]/g, '-').split(/\s*(?:\/|\|| {3,}|\n)\s*/).map(function (w) {
        return w.split(/\s+/).filter(Boolean).map(function (c) { if (R[c]) return R[c]; bad++; return '#'; }).join('');
      }).join(' ');
    }
    output.set(out);
    output.setStatus(bad ? '<span class="err">' + bad + ' character(s) have no Morse equivalent (shown as #)</span>' : '');
  }

  var ctx = null, timer = null;
  function play() {
    var code = mode.value === 'enc' ? output.get() : input.get();
    if (!code.trim()) return ui.toast('Nothing to play', 'error');
    stop();
    try { ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { return ui.toast('Audio is not available here', 'error'); }
    var unit = 1.2 / Math.min(40, Math.max(5, parseInt(wpm.value, 10) || 18)), t = ctx.currentTime + 0.05;
    var osc = ctx.createOscillator(), gain = ctx.createGain();
    osc.frequency.value = 650; gain.gain.value = 0; osc.connect(gain); gain.connect(ctx.destination); osc.start();
    function beep(len) { gain.gain.setValueAtTime(0.25, t); t += len * unit; gain.gain.setValueAtTime(0, t); t += unit; }
    for (var i = 0; i < code.length; i++) {
      var c = code[i];
      if (c === '.') beep(1); else if (c === '-') beep(3); else if (c === ' ') t += 2 * unit; else if (c === '/') t += 2 * unit;
    }
    osc.stop(t + 0.05);
    playBtn.hidden = true; stopBtn.hidden = false;
    timer = setTimeout(stop, (t - ctx.currentTime) * 1000 + 200);
  }
  function stop() {
    clearTimeout(timer);
    if (ctx) { try { ctx.close(); } catch (e) {} ctx = null; }
    playBtn.hidden = false; stopBtn.hidden = true;
  }
  kit.onDestroy(stop);
  labels();
});
