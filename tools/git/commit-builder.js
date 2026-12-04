/* Conventional Commit Builder — type, scope, description, body, breaking change and footers, with live checks. */
D88.defineTool('commit-builder', function (kit) {
  var h = kit.h, ui = kit.ui;
  var TYPES = [['feat', 'A new feature'], ['fix', 'A bug fix'], ['docs', 'Documentation only'], ['style', 'Formatting, no code change'], ['refactor', 'Code change that is neither fix nor feature'], ['perf', 'Performance improvement'], ['test', 'Adding or fixing tests'], ['build', 'Build system or dependencies'], ['ci', 'CI configuration'], ['chore', 'Other maintenance'], ['revert', 'Reverts a previous commit']];
  var type = kit.select('Type', TYPES.map(function (t) { return { value: t[0], label: t[0] + ' — ' + t[1] }; }), 'feat', run);
  var scope = kit.field({ label: 'Scope', placeholder: 'api, auth, ui…', value: 'payments', width: '140px', onInput: run });
  var breaking = kit.check('Breaking change', false, function () { bDesc.el.hidden = !breaking.value; run(); });
  var emoji = kit.check('Gitmoji', false, run);
  kit.add(kit.toolbar(type, scope, breaking, emoji));

  var subject = kit.field({ label: 'Description', placeholder: 'add refund endpoint for partial refunds', value: 'add partial refund endpoint', onInput: run }); subject.input.style.width = '100%'; subject.el.style.display = 'grid';
  var body = kit.editor({ title: 'Body (optional) — what and why', minHeight: 110, onInput: run, drop: false, wrap: true });
  var bDesc = kit.field({ label: 'What breaks', placeholder: 'refund amount is now in minor units', onInput: run }); bDesc.input.style.width = '100%'; bDesc.el.style.display = 'grid'; bDesc.el.hidden = true;
  var issues = kit.field({ label: 'Closes issues', placeholder: 'PAY-142, #87', value: 'PAY-142', onInput: run }); issues.input.style.width = '100%'; issues.el.style.display = 'grid';
  var coauth = kit.field({ label: 'Co-authored-by', placeholder: 'Omar Haddad <omar@digit88.com>', onInput: run }); coauth.input.style.width = '100%'; coauth.el.style.display = 'grid';
  var left = h('div', { style: 'display:grid;gap:12px;min-width:0;align-content:start' }, subject.el, body.el, bDesc.el, issues.el, coauth.el);
  var output = kit.editor({ title: 'Commit message', readonly: true, minHeight: 220, downloadName: 'COMMIT_MSG.txt' });
  var cmd = kit.editor({ title: 'Command', readonly: true, wrap: true, minHeight: 90 });
  var checks = h('div', { style: 'display:grid;gap:4px;font-size:14px' });
  var right = h('div', { style: 'display:grid;gap:14px;min-width:0;align-content:start' }, output.el, cmd.el, h('div.note', h('h4', 'Checks'), checks));
  kit.add(kit.panes(left, right));
  body.set('Lets support agents refund part of an order instead of the full amount.\nAmounts are validated against the captured total.');

  var GM = { feat: '✨', fix: '🐛', docs: '📝', style: '🎨', refactor: '♻️', perf: '⚡️', test: '✅', build: '📦', ci: '👷', chore: '🔧', revert: '⏪' };
  function wrap72(t) { return t.split('\n').map(function (p) { var out = [], line = ''; p.split(' ').forEach(function (w) { if ((line + ' ' + w).trim().length > 72 && line) { out.push(line); line = w; } else line = (line ? line + ' ' : '') + w; }); out.push(line); return out.join('\n'); }).join('\n'); }
  function run() {
    var d = subject.value.trim().replace(/\.$/, ''); if (d) d = d[0].toLowerCase() + d.slice(1);
    var head = (emoji.value ? GM[type.value] + ' ' : '') + type.value + (scope.value.trim() ? '(' + scope.value.trim() + ')' : '') + (breaking.value ? '!' : '') + ': ' + d;
    var parts = [head];
    if (body.get().trim()) parts.push(wrap72(body.get().trim()));
    var foot = [];
    if (breaking.value && bDesc.value.trim()) foot.push('BREAKING CHANGE: ' + bDesc.value.trim());
    issues.value.split(/[,\s]+/).filter(Boolean).forEach(function (i) { foot.push('Closes ' + i); });
    if (coauth.value.trim()) foot.push('Co-authored-by: ' + coauth.value.trim());
    if (foot.length) parts.push(foot.join('\n'));
    var msg = parts.join('\n\n');
    output.set(msg);
    cmd.set('git commit ' + parts.map(function (p) { return '-m ' + "'" + p.replace(/'/g, "'\\''") + "'"; }).join(' '));
    var c = [[head.length <= 72, 'Header is ' + head.length + '/72 characters'], [!!d, 'Has a description'], [!/^[A-Z]/.test(subject.value.trim()), 'Description starts lowercase'], [!/\.$/.test(subject.value.trim()), 'No trailing full stop'],
      [!/^(added|fixed|updated|changed|removed)\b/i.test(subject.value.trim()), 'Imperative mood (“add”, not “added”)'], [!breaking.value || !!bDesc.value.trim(), 'Breaking change is explained']];
    checks.innerHTML = c.map(function (x) { return '<div class="' + (x[0] ? 'stat-ok' : 'stat-bad') + '">' + (x[0] ? '✓ ' : '✕ ') + x[1] + '</div>'; }).join('');
    output.setStatus(type.value === 'feat' ? (breaking.value ? 'Bumps MAJOR version' : 'Bumps MINOR version') : type.value === 'fix' || type.value === 'perf' ? (breaking.value ? 'Bumps MAJOR version' : 'Bumps PATCH version') : (breaking.value ? 'Bumps MAJOR version' : 'No release'));
  }
  run();
});
