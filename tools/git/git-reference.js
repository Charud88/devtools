/* Git Command Reference — everyday commands and "how do I undo…" recipes, searchable. */
D88.defineTool('git-reference', function (kit) {
  var ui = kit.ui, esc = ui.esc;
  var R = [
    ['Setup', 'Set your name and email', 'git config --global user.name "Priya Sharma"\ngit config --global user.email "priya@digit88.com"'],
    ['Setup', 'Use main as the default branch', 'git config --global init.defaultBranch main'],
    ['Setup', 'Rebase instead of merge on pull', 'git config --global pull.rebase true'],
    ['Setup', 'Clone a repository', 'git clone git@github.com:org/repo.git'],
    ['Setup', 'Shallow clone (latest commit only)', 'git clone --depth 1 <url>'],
    ['Daily', 'See what changed', 'git status\ngit diff            # unstaged\ngit diff --staged   # staged'],
    ['Daily', 'Stage part of a file interactively', 'git add -p <file>'],
    ['Daily', 'Commit', 'git commit -m "feat(api): add refunds endpoint"'],
    ['Daily', 'Pull with rebase', 'git pull --rebase'],
    ['Daily', 'Push a new branch and track it', 'git push -u origin feature/PAY-142-refunds'],
    ['Daily', 'Compact history graph', 'git log --oneline --graph --decorate --all'],
    ['Daily', 'Who changed each line', 'git blame -w -C <file>'],
    ['Branches', 'Create and switch to a branch', 'git switch -c feature/PAY-142-refunds'],
    ['Branches', 'Switch branch', 'git switch main'],
    ['Branches', 'List branches by recent activity', 'git branch --sort=-committerdate'],
    ['Branches', 'Rename the current branch', 'git branch -m new-name'],
    ['Branches', 'Delete a merged branch (local + remote)', 'git branch -d feature/x\ngit push origin --delete feature/x'],
    ['Branches', 'Remove local refs to deleted remote branches', 'git fetch --prune'],
    ['Branches', 'Update your branch with main', 'git fetch origin\ngit rebase origin/main'],
    ['Undo', 'Unstage a file (keep changes)', 'git restore --staged <file>'],
    ['Undo', 'Discard local changes to a file', 'git restore <file>'],
    ['Undo', 'Fix the last commit message', 'git commit --amend -m "Better message"'],
    ['Undo', 'Add forgotten files to the last commit', 'git add <file>\ngit commit --amend --no-edit'],
    ['Undo', 'Undo the last commit, keep changes staged', 'git reset --soft HEAD~1'],
    ['Undo', 'Undo the last commit, keep changes unstaged', 'git reset HEAD~1'],
    ['Undo', 'Throw away the last commit entirely', 'git reset --hard HEAD~1   # ⚠ destroys work'],
    ['Undo', 'Revert a pushed commit safely', 'git revert <sha>'],
    ['Undo', 'Recover a "lost" commit or branch', 'git reflog\ngit switch -c rescued <sha>'],
    ['Undo', 'Abort a merge or rebase in progress', 'git merge --abort\ngit rebase --abort'],
    ['Undo', 'Committed to the wrong branch', 'git switch -c right-branch\ngit switch -\ngit reset --hard HEAD~1'],
    ['Undo', 'Remove a file from Git but keep it on disk', 'git rm --cached <file>   # then add it to .gitignore'],
    ['Stash', 'Stash work in progress (with untracked)', 'git stash push -u -m "wip: refunds"'],
    ['Stash', 'List / apply / drop stashes', 'git stash list\ngit stash pop\ngit stash drop stash@{0}'],
    ['History', 'Squash the last 3 commits', 'git rebase -i HEAD~3   # change pick → squash'],
    ['History', 'Apply one commit from another branch', 'git cherry-pick <sha>'],
    ['History', 'Find the commit that introduced a bug', 'git bisect start\ngit bisect bad\ngit bisect good <sha>\n# test, then mark good/bad until found\ngit bisect reset'],
    ['History', 'Search all commits for a string', 'git log -S "functionName" --oneline'],
    ['History', 'Show a file at an older commit', 'git show <sha>:path/to/file'],
    ['History', 'Force-push safely after a rebase', 'git push --force-with-lease'],
    ['Tags', 'Create and push an annotated tag', 'git tag -a v2.4.1 -m "Release 2.4.1"\ngit push origin v2.4.1'],
    ['Tags', 'Delete a tag (local + remote)', 'git tag -d v2.4.1\ngit push origin :refs/tags/v2.4.1'],
    ['Remotes', 'Show remotes / change URL', 'git remote -v\ngit remote set-url origin git@github.com:org/repo.git'],
    ['Remotes', 'Sync a fork with upstream', 'git remote add upstream <url>\ngit fetch upstream\ngit rebase upstream/main'],
    ['Advanced', 'Work on two branches at once', 'git worktree add ../repo-hotfix hotfix/login'],
    ['Advanced', 'Clean untracked files (preview first)', 'git clean -nd   # preview\ngit clean -fd   # ⚠ delete'],
    ['Advanced', 'Sign commits with your SSH key', 'git config --global gpg.format ssh\ngit config --global user.signingkey ~/.ssh/id_ed25519.pub\ngit config --global commit.gpgsign true']
  ];
  var cats = ['All'].concat(R.map(function (r) { return r[0]; }).filter(function (c, i, a) { return a.indexOf(c) === i; }));
  var q = '', cat = 'All';
  var filter = kit.field({ placeholder: 'Search — undo, stash, rename branch, squash…', width: '360px', onInput: function (v) { q = v.toLowerCase(); draw(); } });
  var seg = kit.seg(cats.map(function (c) { return { value: c, label: c }; }), 'All', function (v) { cat = v; draw(); }, 'Topic');
  kit.add(kit.toolbar(filter), kit.row(seg));
  var out = kit.outPane('Commands', { minHeight: 400 });
  kit.add(out);
  out.box.addEventListener('click', function (e) { var b = e.target.closest('[data-copy]'); if (b) ui.copy(b.dataset.copy.replace(/\s+#.*$/gm, ''), 'Command'); });
  filter.input.focus();
  function draw() {
    var list = R.filter(function (r) { return (cat === 'All' || r[0] === cat) && (!q || r.join(' ').toLowerCase().indexOf(q) !== -1); });
    out.html(list.length ? '<div class="pat-list">' + list.map(function (r) {
      return '<article class="pat"><div><h3>' + esc(r[1]) + '</h3><p>' + r[0] + '</p></div><button class="icon-btn" type="button" title="Copy" data-copy="' + esc(r[2]) + '">' + kit.icon('copy') + '</button><code style="white-space:pre-wrap">' + esc(r[2]) + '</code></article>';
    }).join('') + '</div>' : '<span class="placeholder">Nothing matches “' + esc(q) + '”.</span>');
    out.setStatus(list.length + ' recipes');
  }
  draw();
});
