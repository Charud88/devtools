/* GitHub URL Parser — owner, repo, branch, path from any GitHub URL, plus raw, API, clone and download links. */
D88.defineTool('github-url', function (kit) {
  var ui = kit.ui, esc = ui.esc;
  var url = kit.field({ placeholder: 'https://github.com/owner/repo/blob/main/src/index.ts#L10-L20', mono: true, value: 'https://github.com/nodeca/js-yaml/blob/master/lib/loader.js#L120-L140', onInput: run });
  url.input.style.flex = '1 1 600px'; url.input.style.height = '44px';
  kit.add(kit.toolbar(url));
  var parts = kit.outPane('Parts', { minHeight: 240 });
  var links = kit.outPane('Links', { minHeight: 240 });
  kit.add(kit.panes(parts, links));
  links.box.addEventListener('click', function (e) { var b = e.target.closest('[data-copy]'); if (b) ui.copy(b.dataset.copy); });

  function parse(s) {
    s = s.trim();
    var ssh = /^git@github\.com:([^/]+)\/(.+?)(?:\.git)?$/.exec(s);
    if (ssh) return { owner: ssh[1], repo: ssh[2], kind: 'repo' };
    var raw = /^https?:\/\/raw\.githubusercontent\.com\/([^/]+)\/([^/]+)\/([^/]+)\/(.*)$/.exec(s);
    if (raw) return { owner: raw[1], repo: raw[2], ref: raw[3], path: raw[4], kind: 'blob' };
    var u; try { u = new URL(/^https?:/.test(s) ? s : 'https://' + s); } catch (e) { return null; }
    if (!/(^|\.)github\.com$/.test(u.hostname)) return null;
    var p = u.pathname.replace(/\.git$/, '').split('/').filter(Boolean);
    if (p.length < 2) return p.length === 1 ? { owner: p[0], kind: 'user' } : null;
    var r = { owner: p[0], repo: p[1], kind: 'repo', hash: u.hash };
    var k = p[2];
    if (k === 'blob' || k === 'tree' || k === 'raw' || k === 'edit' || k === 'blame') { r.kind = k === 'tree' ? 'tree' : 'blob'; r.ref = p[3]; r.path = p.slice(4).join('/'); }
    else if (k === 'commit') { r.kind = 'commit'; r.sha = p[3]; }
    else if (k === 'pull' || k === 'issues') { r.kind = k === 'pull' ? 'pull request' : 'issue'; r.number = p[3]; }
    else if (k === 'releases' && p[3] === 'tag') { r.kind = 'release'; r.ref = p[4]; }
    else if (k === 'compare') { r.kind = 'compare'; r.compare = p.slice(3).join('/'); }
    else if (k) r.kind = k;
    var lines = /^#L(\d+)(?:-L(\d+))?$/.exec(u.hash); if (lines) { r.lineStart = +lines[1]; r.lineEnd = lines[2] ? +lines[2] : null; }
    return r;
  }
  function run() {
    var r = parse(url.value);
    if (!url.value.trim()) { parts.html('<span class="placeholder">Paste any GitHub URL — repo, file, folder, commit, PR, issue, release, raw or SSH.</span>'); links.html(''); return; }
    if (!r) { parts.html('<div class="err-box">Not a GitHub URL</div>'); links.html(''); return; }
    function row(k, v) { return v == null || v === '' ? '' : '<tr><td class="txt" style="width:130px;color:var(--text-3)">' + k + '</td><td>' + esc(String(v)) + '</td></tr>'; }
    parts.html('<table class="tbl"><tbody>' + row('Points to', r.kind) + row('Owner', r.owner) + row('Repository', r.repo) + row('Branch / tag', r.ref) + row('Path', r.path) + row('Commit', r.sha) + row('Number', r.number) + row('Compare', r.compare) +
      row('Lines', r.lineStart ? r.lineStart + (r.lineEnd ? '–' + r.lineEnd : '') : '') + '</tbody></table>' + (r.ref && /\//.test(r.ref) ? '' : (r.ref ? '' : '')) );
    if (!r.repo) { links.html('<table class="tbl"><tbody>' + link('Profile', 'https://github.com/' + r.owner) + link('API', 'https://api.github.com/users/' + r.owner) + '</tbody></table>'); return; }
    var base = 'https://github.com/' + r.owner + '/' + r.repo, ref = r.ref || 'HEAD';
    var L = [['Repository', base], ['Clone (HTTPS)', base + '.git'], ['Clone (SSH)', 'git@github.com:' + r.owner + '/' + r.repo + '.git'], ['GitHub CLI', 'gh repo clone ' + r.owner + '/' + r.repo],
      ['Download ZIP', base + '/archive/' + (r.ref ? 'refs/heads/' + r.ref : 'HEAD') + '.zip'], ['Repo API', 'https://api.github.com/repos/' + r.owner + '/' + r.repo]];
    if (r.kind === 'blob' && r.path) L.push(['Raw file', 'https://raw.githubusercontent.com/' + r.owner + '/' + r.repo + '/' + ref + '/' + r.path], ['Contents API', 'https://api.github.com/repos/' + r.owner + '/' + r.repo + '/contents/' + r.path + '?ref=' + ref], ['Blame', base + '/blame/' + ref + '/' + r.path], ['History', base + '/commits/' + ref + '/' + r.path], ['curl download', 'curl -L -o ' + r.path.split('/').pop() + ' https://raw.githubusercontent.com/' + r.owner + '/' + r.repo + '/' + ref + '/' + r.path]);
    if (r.kind === 'tree' && r.path) L.push(['Sparse checkout', 'git clone --filter=blob:none --sparse ' + base + '.git && cd ' + r.repo + ' && git sparse-checkout set ' + r.path]);
    if (r.sha) L.push(['Patch', base + '/commit/' + r.sha + '.patch'], ['Diff', base + '/commit/' + r.sha + '.diff']);
    if (r.kind === 'pull request') L.push(['Patch', base + '/pull/' + r.number + '.patch'], ['Checkout (gh)', 'gh pr checkout ' + r.number + ' -R ' + r.owner + '/' + r.repo], ['Checkout (git)', 'git fetch origin pull/' + r.number + '/head:pr-' + r.number + ' && git switch pr-' + r.number]);
    links.html('<table class="tbl"><tbody>' + L.map(function (l) { return link(l[0], l[1]); }).join('') + '</tbody></table>');
  }
  function link(k, v) { return '<tr><td class="txt" style="width:140px;color:var(--text-3)">' + k + '</td><td style="word-break:break-all">' + esc(v) + '</td><td style="width:44px"><button class="icon-btn" type="button" title="Copy" data-copy="' + esc(v) + '">' + kit.icon('copy') + '</button></td></tr>'; }
  run();
});
