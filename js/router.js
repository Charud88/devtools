/* ==========================================================================
   Router + views. Hash routes work when the page is opened straight from disk.
     #/                 home
     #/all              every tool
     #/category/<id>    one category
     #/tool/<id>        one tool
     #/favorites  #/recent  #/settings
   ========================================================================== */
(function () {
  var h = function () { return D88.ui.h.apply(null, arguments); };
  var icon = function (n) { return D88.icon(n); };
  var view, crumbs, currentKit = null;
  var pad2 = function (n) { return (n < 10 ? '0' : '') + n; };

  /* ---------- shared pieces ---------- */
  function toolCard(tool) {
    var c = D88.cat(tool.cat);
    var fav = D88.store.isFavorite(tool.id);
    var favBtn = h('button.tool-card__fav', {
      type: 'button', 'aria-pressed': fav ? 'true' : 'false',
      'aria-label': (fav ? 'Remove ' : 'Add ') + tool.name + (fav ? ' from' : ' to') + ' favorites',
      html: icon(fav ? 'star-fill' : 'star'),
      onclick: function (e) {
        e.preventDefault(); e.stopPropagation();
        var on = D88.store.toggleFavorite(tool.id);
        favBtn.setAttribute('aria-pressed', on ? 'true' : 'false');
        favBtn.innerHTML = icon(on ? 'star-fill' : 'star');
        D88.ui.toast(on ? 'Added to favorites' : 'Removed from favorites');
      }
    });
    return h('a.tool-card' + (tool.built ? '' : '.tool-card--soon'), { href: '#/tool/' + tool.id },
      h('div.tool-card__head',
        h('span.tool-card__icon', { html: icon(c.icon) }),
        h('span.tool-card__name', tool.name)),
      h('p.tool-card__desc', tool.desc),
      h('div.tool-card__foot',
        h('span.tool-card__cat', c.name),
        tool.built ? null : h('span.pill.pill--soon', { style: 'margin-left:auto' }, 'Stage ' + tool.stage)),
      favBtn
    );
  }
  function toolGrid(tools) { var g = h('div.tool-grid'); tools.forEach(function (t) { g.appendChild(toolCard(t)); }); return g; }

  function sectionHead(eyebrow, title, moreHref, moreLabel) {
    return h('div.section__head',
      h('div', h('div.eyebrow', eyebrow), h('h2.h2', title)),
      moreHref ? h('a.more', { href: moreHref, html: D88.ui.esc(moreLabel) + icon('arrow-right') }) : null);
  }

  function setCrumbs(list) {
    crumbs = h('nav.crumbs', { 'aria-label': 'Breadcrumb' });
    view.insertBefore(crumbs, view.firstChild);
    list.forEach(function (c, i) {
      if (i) crumbs.appendChild(h('span.sep', { 'aria-hidden': 'true' }, '/'));
      crumbs.appendChild(c.href && i < list.length - 1 ? h('a', { href: c.href }, c.label) : h('span.current', { 'aria-current': 'page' }, c.label));
    });
  }

  function setNav(key, toolId) { if (D88.nav) D88.nav.update(key, toolId); }

  /* Flowing-line hero art (abstract, in the spirit of the brand's hero imagery) */
  function heroLines() {
    var paths = '';
    for (var i = 0; i < 14; i++) {
      var y = 40 + i * 26, a = 0.10 + (i % 5) * 0.05;
      paths += '<path d="M -40 ' + (y + 160) + ' C 260 ' + (y - 120) + ', 520 ' + (y + 260) + ', 860 ' + (y + 30) + ' S 1240 ' + (y - 140) + ', 1340 ' + (y - 40) + '" stroke="url(#hl' + (i % 3) + ')" stroke-opacity="' + a.toFixed(2) + '" stroke-width="' + (i % 4 === 0 ? 2 : 1.2) + '" fill="none"/>';
    }
    return '<svg class="hero__lines" viewBox="0 0 1300 520" preserveAspectRatio="xMidYMid slice" aria-hidden="true">' +
      '<defs>' +
      '<linearGradient id="hl0" x1="0" x2="1"><stop offset="0" stop-color="#1fa38a"/><stop offset=".6" stop-color="#4c956c"/><stop offset="1" stop-color="#ff5519"/></linearGradient>' +
      '<linearGradient id="hl1" x1="0" x2="1"><stop offset="0" stop-color="#ff5519"/><stop offset="1" stop-color="#c2366f"/></linearGradient>' +
      '<linearGradient id="hl2" x1="0" x2="1"><stop offset="0" stop-color="#2bb3a0"/><stop offset="1" stop-color="#b7d5c4"/></linearGradient>' +
      '<radialGradient id="hglow" cx=".85" cy=".2" r=".6"><stop offset="0" stop-color="#ff5519" stop-opacity=".22"/><stop offset="1" stop-color="#ff5519" stop-opacity="0"/></radialGradient>' +
      '</defs><rect width="1300" height="520" fill="url(#hglow)"/>' + paths + '</svg>';
  }

  /* ---------- views ---------- */
  function viewHome() {
    document.title = 'Digit88 DevTools';
    setNav('home');
    var total = D88.tools.length, built = D88.tools.filter(function (t) { return t.built; });

    var hero = h('section.hero', { 'aria-labelledby': 'hero-title', html: heroLines() },
      h('div.eyebrow', 'Digit88 DevTools'),
      h('h1.h-hero#hero-title', { html: 'Every Developer Tool. <em>Offline.</em> Private.' }),
      h('p.lead', total + ' everyday engineering utilities for encoding, data, web, security and more — running entirely in your browser. Nothing you paste or drop ever leaves your machine.'),
      h('button.hero__search', { type: 'button', onclick: function () { D88.search.open(); }, html: icon('search') },
        h('span.ph', 'Search tools — try “json”, “base64” or “cron”'),
        h('span.kbd', D88.ui.mod + ' K')),
      h('div.hero__meta',
        h('span', { html: icon('shield') + 'Runs on your device' }),
        h('span', { html: icon('offline') + 'Works offline' }),
        h('span', { html: icon('bolt') + 'No sign-in, no tracking' }))
    );

    var stats = h('div.stats',
      stat(total, 'Developer tools in ' + D88.categories.length + ' categories'),
      stat(D88.categories.length, 'Categories, one per kind of job'),
      stat('0', 'Bytes uploaded — processing stays local'),
      stat('100%', 'Usable offline once you have the folder'));
    function stat(n, label) { return h('div.stat', h('div.stat__num', String(n)), h('div.stat__label', label)); }

    var favIds = D88.store.favorites(), recIds = D88.store.recent();
    var mine = h('section.section');
    if (favIds.length) {
      mine.appendChild(sectionHead('Your shortlist', 'Favorites', '#/favorites', 'All favorites'));
      mine.appendChild(toolGrid(favIds.map(D88.toolById).filter(Boolean).slice(0, 6)));
    }
    if (recIds.length) {
      var recSec = h('div', { style: favIds.length ? 'margin-top:40px' : '' });
      recSec.appendChild(sectionHead('Pick up where you left off', 'Recently Used', '#/recent', 'All recent'));
      recSec.appendChild(toolGrid(recIds.map(D88.toolById).filter(Boolean).slice(0, 6)));
      mine.appendChild(recSec);
    }
    if (!favIds.length && !recIds.length) {
      mine.appendChild(sectionHead('Your shortlist', 'Favorites & Recent'));
      mine.appendChild(h('div.empty', { html: icon('star') + '<span>Star a tool to pin it here. Tools you open also appear here — saved in this browser only.</span>' }));
    }

    var cats = h('div.cat-grid');
    D88.categories.forEach(function (c) {
      var ready = c.tools.filter(function (t) { return t.built; }).length;
      cats.appendChild(h('a.cat-tile', { href: '#/category/' + c.id, 'data-tone': c.tone },
        h('div.cat-tile__top', h('span.cat-tile__num', pad2(c.n)), h('span.cat-tile__icon', { html: icon(c.icon) })),
        h('h3', c.name),
        h('p', c.desc),
        h('div.cat-tile__foot', { html: c.tools.length + ' tools' + (ready && ready < c.tools.length ? ' · ' + ready + ' ready' : '') + icon('arrow-right') })
      ));
    });

    view.append(
      hero, stats, mine,
      h('section.section', sectionHead('Browse', 'Tools by Category', '#/all', 'See all ' + total), cats),
      h('section.section', sectionHead('Most used', 'Start Here', '#/all', 'All ' + total + ' tools'), toolGrid(D88.tools.slice().sort(function (a, b) { return a.common - b.common; }).slice(0, 9)))
    );
  }

  function pageHead(iconName, eyebrow, title, lead, tone, meta) {
    var ic = h('div.page-head__icon', { html: icon(iconName) });
    if (tone && tone !== 1) ic.style.background = 'var(--tile-' + tone + ')';
    return h('header.page-head', ic,
      h('div', h('div.eyebrow', eyebrow), h('h1.h1', title), lead ? h('p.lead', lead) : null, meta ? h('div.page-head__meta', meta) : null));
  }

  /* ---------- Category / All tools page (Jellykit Developer-page pattern) ----------
     position label · category chips · title + count + "runs locally" badge
     · Featured (3 cards) · Commonly used (list) · All tools (sort + Works-with filter + rows) */
  function typeLabel(tool) { return tool.works[0]; }

  function listRow(tool, showCat) {
    var fav = D88.store.isFavorite(tool.id);
    var favBtn = h('button.tool-card__fav', {
      type: 'button', 'aria-pressed': fav ? 'true' : 'false', html: icon(fav ? 'star-fill' : 'star'),
      'aria-label': (fav ? 'Remove ' : 'Add ') + tool.name + (fav ? ' from' : ' to') + ' favorites',
      onclick: function (e) {
        e.preventDefault(); e.stopPropagation();
        var on = D88.store.toggleFavorite(tool.id);
        favBtn.setAttribute('aria-pressed', on ? 'true' : 'false'); favBtn.innerHTML = icon(on ? 'star-fill' : 'star');
        D88.ui.toast(on ? 'Added to favorites' : 'Removed from favorites');
      }
    });
    return h('a.list-row', { href: '#/tool/' + tool.id },
      h('span.list-row__type', typeLabel(tool)),
      h('span.list-row__text', h('span.list-row__name', tool.name), h('span.list-row__desc', tool.desc)),
      h('span.list-row__status',
        showCat ? h('span.list-row__cat', D88.cat(tool.cat).name) : null,
        tool.built ? null : h('span.pill.pill--soon', 'Stage ' + tool.stage),
        favBtn),
      h('span', { html: icon('arrow-right').replace('class=""', 'class="list-row__go"') })
    );
  }

  function featCard(tool, i) {
    return h('a.feat', { href: '#/tool/' + tool.id },
      h('div.feat__top', h('span.feat__num', pad2(i + 1)), h('span.feat__type', typeLabel(tool))),
      h('h3', tool.name),
      h('p', tool.desc),
      h('div.feat__foot',
        h('span.feat__open', { html: 'Open' + icon('arrow-right') }),
        tool.built ? null : h('span.pill', 'Stage ' + tool.stage)));
  }

  function viewListing(id) {
    var c = id ? D88.cat(id) : null;
    if (id && !c) return viewNotFound();
    var tools = c ? c.tools : D88.tools;
    var name = c ? c.name : 'All';
    document.title = (c ? c.name + ' tools' : 'All tools') + ' · Digit88 DevTools';
    setCrumbs([{ label: 'Home', href: '#/' }, { label: c ? c.name : 'All tools' }]);
    setNav(c ? 'cat:' + c.id : 'all');

    /* Position label + chip row */
    var position = h('div.position', { html: c
      ? '<b>' + pad2(c.n) + '</b> / ' + pad2(D88.categories.length) + ' · ' + D88.ui.esc(c.name)
      : '<b>' + D88.tools.length + '</b> tools · ' + D88.categories.length + ' categories' });
    var chips = h('nav.chips', { 'aria-label': 'Categories' },
      h('a.chip', { href: '#/all', 'aria-current': c ? null : 'page' }, 'All', h('span.n', String(D88.tools.length))));
    D88.categories.forEach(function (k) {
      chips.appendChild(h('a.chip', { href: '#/category/' + k.id, 'aria-current': c === k ? 'page' : null }, k.name, h('span.n', String(k.tools.length))));
    });

    var ready = tools.filter(function (t) { return t.built; }).length;
    var ic = h('div.page-head__icon', { html: icon(c ? c.icon : 'grid') });
    if (c && c.tone !== 1) ic.style.background = 'var(--tile-' + c.tone + ')';
    var title = h('div.cat-title', ic, h('div',
      h('h1.h1', c ? c.name + ' tools' : 'All developer tools'),
      h('p', c ? c.desc : 'Every tool in one place. Duplicates from the original list of ' + D88.originalCount + ' were merged — search and the filter still find them by their old names.'),
      h('div.meta',
        h('span.pill', tools.length + ' tools'),
        h('span.badge-local', { html: icon('shield') + 'Everything runs locally' }),
        ready < tools.length ? h('span.pill.pill--soon', (tools.length - ready) + ' coming soon') : null)));

    view.appendChild(h('header.cat-head', position, chips, title));

    /* Featured */
    var featured = c ? c.featured : D88.tools.slice().sort(function (a, b) { return a.common - b.common; }).slice(0, 3);
    var featGrid = h('div.featured');
    featured.forEach(function (t, i) { featGrid.appendChild(featCard(t, i)); });
    view.appendChild(h('section.section', { style: 'margin-top:8px' }, sectionHead('Featured', 'Start With These'), featGrid));

    /* Commonly used (curated order) */
    var common = tools.filter(function (t) { return featured.indexOf(t) === -1 && t.common < 999; })
      .sort(function (a, b) { return a.common - b.common; }).slice(0, c ? 5 : 8);
    if (common.length >= 2 && tools.length > 6) {
      var cl = h('div.list');
      common.forEach(function (t) { cl.appendChild(listRow(t, !c)); });
      view.appendChild(h('section.section', sectionHead('Popular', 'Commonly Used'), cl));
    }

    /* All tools: sort + works-with filter + text filter */
    var state = { sort: 'recommended', works: 'all', q: '' };
    var listEl = h('div.list');
    var heading = h('h2.h2');

    var sortChips = h('div.chips', { role: 'group', 'aria-label': 'Sort' });
    [['recommended', 'Recommended'], ['common', 'Commonly used'], ['recent', 'Recently used'], ['az', 'A–Z']].forEach(function (s) {
      sortChips.appendChild(h('button.chip.chip--sm', { type: 'button', 'data-v': s[0], onclick: function () { state.sort = s[0]; draw(); } }, s[1]));
    });
    var counts = {};
    tools.forEach(function (t) { t.works.forEach(function (w) { counts[w] = (counts[w] || 0) + 1; }); });
    var tags = Object.keys(counts).sort(function (a, b) { return counts[b] - counts[a] || a.localeCompare(b); });
    var worksChips = h('div.chips', { role: 'group', 'aria-label': 'Works with' });
    [['all', 'All', tools.length]].concat(tags.map(function (t) { return [t, t, counts[t]]; })).forEach(function (w) {
      worksChips.appendChild(h('button.chip.chip--sm', { type: 'button', 'data-v': w[0], onclick: function () { state.works = w[0]; draw(); } }, w[1], h('span.n', String(w[2]))));
    });
    var filterInput = h('input.input', { type: 'search', placeholder: 'Filter ' + (c ? 'these' : 'all') + ' tools', 'aria-label': 'Filter tools',
      oninput: function () { state.q = filterInput.value.trim().toLowerCase(); draw(); } });

    var controls = h('div', { style: 'display:grid;grid-template-columns:minmax(0,1fr);gap:10px;margin-bottom:14px' },
      h('div.list-controls', { style: 'margin:0' },
        h('div.group', h('span.lbl', 'Sort'), sortChips),
        h('span.spacer'),
        h('label.list-filter', { html: icon('search') }, filterInput)),
      h('div.list-controls', { style: 'margin:0' }, h('div.group', { style: 'flex:1' }, h('span.lbl', { style: 'white-space:nowrap' }, 'Works with'), worksChips)));

    view.appendChild(h('section.section', h('div.section__head', h('div', h('div.eyebrow', 'Directory'), heading)), controls, listEl));

    function draw() {
      sortChips.querySelectorAll('button').forEach(function (b) { b.setAttribute('aria-pressed', b.dataset.v === state.sort ? 'true' : 'false'); });
      worksChips.querySelectorAll('button').forEach(function (b) { b.setAttribute('aria-pressed', b.dataset.v === state.works ? 'true' : 'false'); });
      var rec = D88.store.recent();
      var order = tools.slice();
      if (state.sort === 'common') order.sort(function (a, b) { return a.common - b.common; });
      else if (state.sort === 'az') order.sort(function (a, b) { return a.name.localeCompare(b.name); });
      else if (state.sort === 'recent') order.sort(function (a, b) {
        var ra = rec.indexOf(a.id), rb = rec.indexOf(b.id); return (ra === -1 ? 999 : ra) - (rb === -1 ? 999 : rb);
      });
      var shown = order.filter(function (t) {
        if (state.works !== 'all' && t.works.indexOf(state.works) === -1) return false;
        if (state.q) return (t.name + ' ' + t.desc + ' ' + t.kw + ' ' + t.replaces.join(' ')).toLowerCase().indexOf(state.q) !== -1;
        return true;
      });
      heading.textContent = (shown.length === tools.length ? 'All ' : shown.length + ' of ') + tools.length + ' ' + (c ? c.name : 'Developer') + ' Tools';
      listEl.innerHTML = '';
      if (!shown.length) listEl.appendChild(h('div.list-empty', 'No tools match. Try another filter.'));
      shown.forEach(function (t) { listEl.appendChild(listRow(t, !c)); });
    }
    draw();
  }

  function viewList(kind) {
    var isFav = kind === 'favorites';
    document.title = (isFav ? 'Favorites' : 'Recent') + ' · Digit88 DevTools';
    setCrumbs([{ label: 'Home', href: '#/' }, { label: isFav ? 'Favorites' : 'Recent' }]);
    setNav(kind);
    var ids = isFav ? D88.store.favorites() : D88.store.recent();
    view.appendChild(pageHead(isFav ? 'star' : 'clock', 'Saved in this browser', isFav ? 'Favorites' : 'Recently Used',
      isFav ? 'Tools you have starred. Use the star on any tool card or tool page.' : 'The last tools you opened, newest first.'));
    if (!ids.length) {
      view.appendChild(h('div.empty', { html: icon(isFav ? 'star' : 'clock') + '<span>' + (isFav ? 'No favorites yet. Star a tool to pin it here.' : 'Nothing yet. Tools you open will appear here.') + '</span>' }));
    } else {
      view.appendChild(toolGrid(ids.map(D88.toolById).filter(Boolean)));
      if (!isFav) view.appendChild(h('div', { style: 'margin-top:18px' }, h('button.btn.btn--ghost.btn--sm', { type: 'button', onclick: function () { D88.store.clearHistory(); route(); } }, 'Clear history')));
    }
  }

  function viewSettings() {
    document.title = 'Settings · Digit88 DevTools';
    setCrumbs([{ label: 'Home', href: '#/' }, { label: 'Settings' }]);
    setNav('settings');
    var themeSeg = D88.makeKit(h('div'), { id: 'settings', name: 'Settings' });
    themeSeg._destroy();
    var seg = themeSeg.seg([{ value: 'system', label: 'System' }, { value: 'light', label: 'Light' }, { value: 'dark', label: 'Dark' }],
      D88.store.get('theme') || 'system', function (v) { D88.store.set('theme', v); D88.ui.applyTheme(); }, 'Theme');
    var wrap = themeSeg.check('Wrap long lines', !!D88.store.get('wrap'), function (v) { D88.store.set('wrap', v); D88.ui.toast('Saved — applies when you open a tool'); });

    view.append(
      pageHead('settings', 'Preferences', 'Settings', 'Stored in this browser only. Nothing is sent anywhere.'),
      h('div.settings',
        h('div.setting', h('div', h('h3', 'Theme'), h('p', 'Follow your system, or always use light or dark.')), seg.el),
        h('div.setting', h('div', h('h3', 'Editors'), h('p', 'Wrap long lines in tool editors instead of scrolling sideways.')), wrap.el),
        h('div.setting', h('div', h('h3', 'History'), h('p', 'Clear the list of recently used tools.')),
          h('button.btn.btn--ghost.btn--sm', { type: 'button', onclick: function () { D88.store.clearHistory(); D88.ui.toast('History cleared'); } }, 'Clear history')),
        h('div.setting', h('div', h('h3', 'Reset'), h('p', 'Remove all favorites and history from this browser.')),
          h('button.btn.btn--ghost.btn--sm', { type: 'button', onclick: function () { D88.store.clearAll(); D88.ui.toast('Favorites and history removed'); } }, 'Reset')),
        h('div.setting', h('div', h('h3', 'Keyboard shortcuts'),
          h('p', { html: '<kbd>' + D88.ui.mod + '</kbd> <kbd>K</kbd> or <kbd>/</kbd> search · <kbd>' + D88.ui.mod + '</kbd> <kbd>Shift</kbd> <kbd>C</kbd> copy output · <kbd>' + D88.ui.mod + '</kbd> <kbd>Shift</kbd> <kbd>X</kbd> clear input' }))),
        h('div.setting', h('div', h('h3', 'About'),
          h('p', 'Digit88 DevTools v1.0 · ' + D88.tools.length + ' tools in ' + D88.categories.length + ' categories, all running locally. Fonts: Red Hat (SIL Open Font License). Third-party libraries are listed in LICENSE-THIRD-PARTY.md.'))))
    );
  }

  function toolHeader(tool) {
    var c = D88.cat(tool.cat);
    var fav = D88.store.isFavorite(tool.id);
    var favBtn = D88.ui.iconBtn(fav ? 'star-fill' : 'star', fav ? 'Remove from favorites' : 'Add to favorites', function () {
      var on = D88.store.toggleFavorite(tool.id);
      favBtn.innerHTML = icon(on ? 'star-fill' : 'star');
      favBtn.setAttribute('aria-pressed', on ? 'true' : 'false');
      favBtn.setAttribute('aria-label', on ? 'Remove from favorites' : 'Add to favorites');
      D88.ui.toast(on ? 'Added to favorites' : 'Removed from favorites');
    }, { 'aria-pressed': fav ? 'true' : 'false' });
    var ic = h('div.tool-head__icon', { html: icon(c.icon) });
    if (c.tone !== 1) ic.style.background = 'var(--tile-' + c.tone + ')';
    return h('header.tool-head', ic,
      h('div.tool-head__text', h('a.eyebrow', { href: '#/category/' + c.id }, c.name), h('h1', tool.name), h('p', tool.desc)),
      h('div.tool-head__actions', favBtn));
  }

  function related(tool) {
    var others = D88.cat(tool.cat).tools.filter(function (t) { return t.id !== tool.id; })
      .sort(function (a, b) { return (b.built - a.built); }).slice(0, 4);
    if (!others.length) return null;
    return h('section.related', h('h2', 'More in ' + D88.cat(tool.cat).name), toolGrid(others));
  }

  function viewTool(id) {
    var tool = D88.toolById(id);
    if (!tool) return viewNotFound();
    var c = D88.cat(tool.cat);
    document.title = tool.name + ' · Digit88 DevTools';
    setCrumbs([{ label: 'Home', href: '#/' }, { label: c.name, href: '#/category/' + c.id }, { label: tool.name }]);
    setNav('cat:' + c.id, id);
    D88.store.pushRecent(id);
    view.appendChild(toolHeader(tool));

    if (!tool.built) {
      view.appendChild(h('section.soon',
        h('div',
          h('div.eyebrow', 'Planned'),
          h('h2.h2', 'Arrives in stage ' + tool.stage),
          h('p', tool.desc),
          tool.replaces.length > 1 ? h('p.small', { style: 'margin-top:10px' }, 'Combines: ' + tool.replaces.filter(function (r) { return r !== tool.name; }).join(' · ')) : null),
        h('div.stage', pad2(tool.stage))));
      return;
    }

    var root = h('div.tool-body');
    view.appendChild(root);
    var token = {};
    viewTool._token = token;
    loadTool(tool).then(function () {
      if (viewTool._token !== token) return; // navigated away meanwhile
      var setup = D88._impl[tool.id];
      if (!setup) throw new Error('Tool script did not register: ' + tool.id);
      currentKit = D88.makeKit(root, tool);
      setup(currentKit);
      var notes = [
        { title: 'Private by design', html: 'Everything runs in this browser tab. Nothing you paste, type or drop is uploaded.' },
        { title: 'Shortcuts', html: '<kbd>' + D88.ui.mod + '</kbd> <kbd>Shift</kbd> <kbd>C</kbd> copy output<br><kbd>' + D88.ui.mod + '</kbd> <kbd>Shift</kbd> <kbd>X</kbd> clear input<br><kbd>' + D88.ui.mod + '</kbd> <kbd>K</kbd> search tools' }
      ];
      if (tool.replaces.length > 1) notes.push({ title: 'One tool, many jobs', html: 'Replaces ' + tool.replaces.filter(function (r) { return r !== tool.name; }).map(D88.ui.esc).join(', ') + '.' });
      else notes.push({ title: 'Files', html: 'Drop a file on the input, or use the open button. Files are read locally.' });
      view.appendChild(currentKit.notes(notes));
    }).catch(function (err) {
      root.appendChild(h('div.err-box', 'This tool could not load: ' + err.message));
    });
  }

  var loaded = {};
  function loadScript(src) {
    if (loaded[src]) return loaded[src];
    loaded[src] = new Promise(function (resolve, reject) {
      var s = document.createElement('script');
      s.src = src;
      s.onload = function () { resolve(); };
      s.onerror = function () { delete loaded[src]; reject(new Error('missing file ' + src)); };
      document.head.appendChild(s);
    });
    return loaded[src];
  }
  /* Libraries load from vendor/ (offline). If a copy isn't there — the hosted preview ships
     without some of them — the same pinned version loads from jsDelivr instead. */
  var CDN = {
    'diff.min.js': 'https://cdn.jsdelivr.net/npm/diff@9.0.0/dist/diff.min.js',
    'js-yaml.min.js': 'https://cdn.jsdelivr.net/npm/js-yaml@5.5.0/dist/browser/js-yaml.umd.min.js',
    'sql-formatter.min.js': 'https://cdn.jsdelivr.net/npm/sql-formatter@15.10.0/dist/sql-formatter.min.js',
    'qrcode.js': 'https://cdn.jsdelivr.net/npm/qrcode-generator@2.0.4/dist/qrcode.js'
  };
  function loadVendor(v) {
    return loadScript('vendor/' + v).catch(function (e) { if (CDN[v]) return loadScript(CDN[v]); throw e; });
  }
  /* Load the tool's libraries, then the tool itself. */
  function loadTool(tool) {
    if (D88._impl[tool.id]) return Promise.resolve();
    return tool.vendor.reduce(function (p, v) { return p.then(function () { return loadVendor(v); }); }, Promise.resolve())
      .then(function () { return loadScript(D88.toolPath(tool)); });
  }

  function viewNotFound() {
    document.title = 'Not found · Digit88 DevTools';
    setCrumbs([{ label: 'Home', href: '#/' }, { label: 'Not found' }]);
    setNav('');
    view.append(pageHead('alert', 'Error 404', 'Page Not Found', 'That link does not match a tool or category.'),
      h('a.btn', { href: '#/', html: icon('home') + 'Back to Home' }));
  }

  /* ---------- dispatch ---------- */
  function route() {
    if (currentKit) { currentKit._destroy(); currentKit = null; }
    crumbs = null;
    viewTool._token = null;
    document.body.classList.remove('nav-open');
    var parts = (location.hash.replace(/^#\/?/, '') || '').split('/');
    view.innerHTML = '';
    view.classList.toggle('content--tool', parts[0] === 'tool');
    switch (parts[0]) {
      case '': viewHome(); break;
      case 'all': viewListing(null); break;
      case 'category': viewListing(parts[1]); break;
      case 'tool': viewTool(parts[1]); break;
      case 'favorites': case 'recent': viewList(parts[0]); break;
      case 'settings': viewSettings(); break;
      default: viewNotFound();
    }
    window.scrollTo(0, 0);
    var mainEl = document.getElementById('main');
    if (mainEl && route._started) mainEl.focus({ preventScroll: true });
    route._started = true;
  }

  D88.router = {
    start: function (viewEl) {
      view = viewEl;
      window.addEventListener('hashchange', route);
      route();
    },
    refresh: route
  };
})();
