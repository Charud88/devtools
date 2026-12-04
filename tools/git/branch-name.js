/* Git Branch Name Generator — clean branch names from a ticket ID and description, in common conventions. */
D88.defineTool('branch-name', function (kit) {
  var h = kit.h, ui = kit.ui, esc = ui.esc;
  var type = kit.select('Type', ['feature', 'fix', 'bugfix', 'hotfix', 'chore', 'docs', 'refactor', 'test', 'release', 'spike'].map(function (t) { return { value: t, label: t }; }), 'feature', run);
  var ticket = kit.field({ label: 'Ticket', placeholder: 'PAY-142', value: 'PAY-142', width: '120px', onInput: run });
  var desc = kit.field({ label: 'Description', placeholder: 'Add partial refunds for support agents', value: 'Add partial refunds for support agents', onInput: run }); desc.input.style.width = '340px';
  var user = kit.field({ label: 'Your handle', placeholder: 'priya', width: '110px', onInput: run });
  var max = kit.field({ label: 'Max length', type: 'number', value: '60', width: '70px', onInput: run });
  kit.add(kit.toolbar(type, ticket, desc), kit.row(user, max));
  var out = kit.outPane('Branch names — click to copy', { minHeight: 280 });
  kit.add(out);
  out.box.addEventListener('click', function (e) { var b = e.target.closest('[data-copy]'); if (b) ui.copy(b.dataset.copy, 'Branch name'); });

  var STOP = /^(a|an|the|for|of|to|and|in|on|with|from|by|at|is)$/i;
  function slug(s, keepStop) {
    var w = s.normalize('NFKD').replace(/[̀-ͯ]/g, '').toLowerCase().split(/[^a-z0-9]+/).filter(Boolean);
    if (!keepStop && w.length > 3) w = w.filter(function (x) { return !STOP.test(x); });
    return w.join('-');
  }
  function cut(s, n) { if (s.length <= n) return s; s = s.slice(0, n); var i = s.lastIndexOf('-'); return i > n * 0.6 ? s.slice(0, i) : s; }
  function run() {
    var t = type.value, k = ticket.value.trim().toUpperCase().replace(/\s+/g, '-'), kl = k.toLowerCase(), d = slug(desc.value), u = slug(user.value, true), n = Math.max(20, parseInt(max.value, 10) || 60);
    var opts = [
      ['Type / ticket-description', t + '/' + (k ? k + '-' : '') + d, 'Jira, GitHub and GitLab link the ticket automatically'],
      ['Type / ticket', t + '/' + (k || d), 'Shortest'],
      ['Lowercase ticket', t + '/' + (kl ? kl + '-' : '') + d, 'If your team prefers all-lowercase'],
      ['User / type / description', (u || 'you') + '/' + t + '/' + (k ? k + '-' : '') + d, 'Personal namespaces'],
      ['Ticket only + description', (k ? k + '-' : '') + d, 'No type prefix'],
      ['Underscores', (t + '/' + (k ? k + '_' : '') + d.replace(/-/g, '_')), 'Some CI tools prefer underscores']
    ];
    out.html('<table class="tbl"><tbody>' + opts.map(function (o) {
      var v = cut(o[1], n), bad = /\.\.|[~^:?*\[\\\s]|@\{|\/$|\.lock$|^-/.test(v);
      return '<tr><td class="txt" style="width:220px"><strong>' + o[0] + '</strong><div class="small muted">' + o[2] + '</div></td><td style="font-size:14.5px">' + esc(v) + (bad ? ' <span class="stat-bad">invalid</span>' : '') + '</td><td style="width:44px"><button class="icon-btn" type="button" data-copy="' + esc(v) + '" title="Copy">' + kit.icon('copy') + '</button></td></tr>';
    }).join('') + '</tbody></table><p class="small muted" style="margin-top:12px">Create it: <code>git switch -c ' + esc(cut(opts[0][1], n)) + '</code></p>');
  }
  run();
});
