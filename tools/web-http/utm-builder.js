/* UTM Link Builder — campaign URLs with UTM parameters. */
D88.defineTool('utm-builder', function (kit) {
  var h = kit.h, ui = kit.ui;
  var F = [
    ['url', 'Website URL', 'https://digit88.com/careers', true],
    ['utm_source', 'Campaign source', 'linkedin, newsletter, google', true],
    ['utm_medium', 'Campaign medium', 'social, email, cpc', true],
    ['utm_campaign', 'Campaign name', 'q1_hiring_drive', true],
    ['utm_term', 'Campaign term', 'paid keywords (optional)', false],
    ['utm_content', 'Campaign content', 'banner_a, text_link (optional)', false],
    ['utm_id', 'Campaign ID', 'optional', false]
  ];
  var lowercase = kit.check('Lowercase values', true, run);
  var underscores = kit.check('Spaces → underscores', true, run);
  kit.add(kit.toolbar(lowercase, underscores));

  var inputs = {};
  var form = h('div', { style: 'display:grid;gap:12px;padding:16px;width:100%;align-content:start' });
  F.forEach(function (f) {
    var inp = h('input.input' + (f[0] === 'url' ? '.input--mono' : ''), { placeholder: f[2], oninput: run, 'aria-label': f[1] });
    inputs[f[0]] = inp;
    form.appendChild(h('label.field', h('span', f[1] + (f[3] ? ' *' : '') + (f[0] !== 'url' ? '  ·  ' + f[0] : '')), inp));
  });
  var output = kit.editor({ title: 'Campaign URL', readonly: true, wrap: true, minHeight: 160, downloadName: 'campaign-url.txt' });
  kit.add(kit.panes(kit.pane('Campaign details', form), output));
  inputs.url.value = 'https://digit88.com/careers'; inputs.utm_source.value = 'linkedin'; inputs.utm_medium.value = 'social'; inputs.utm_campaign.value = 'Q1 Hiring Drive';
  inputs.url.focus();

  function clean(v) { v = v.trim(); if (underscores.value) v = v.replace(/\s+/g, '_'); if (lowercase.value) v = v.toLowerCase(); return v; }
  function run() {
    var raw = inputs.url.value.trim();
    if (!raw) { output.set(''); output.setStatus(''); return; }
    var u; try { u = new URL(/^https?:\/\//.test(raw) ? raw : 'https://' + raw); } catch (e) { output.set(''); output.setStatus('<span class="err">Website URL is not valid</span>'); return; }
    F.slice(1).forEach(function (f) { var v = clean(inputs[f[0]].value); if (v) u.searchParams.set(f[0], v); else u.searchParams.delete(f[0]); });
    output.set(u.toString());
    var missing = F.filter(function (f) { return f[3] && !inputs[f[0]].value.trim(); }).map(function (f) { return f[0]; });
    output.setStatus(missing.length ? '<span class="err">Recommended: ' + missing.join(', ') + '</span>' : '<span class="ok">✓ Ready to share</span>');
  }
  run();
});
