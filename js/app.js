/* App start: theme, header, expandable sidebar, bottom bar and footer (all generated
   from the registry), then the router. D88.nav.update() marks the current page. */
(function () {
  var h = function () { return D88.ui.h.apply(null, arguments); };
  var expanded = {};          // category id -> true/false chosen by the user
  var groups = {};            // category id -> { wrap, toggle, sub }

  D88.ui.applyTheme();

  function navLink(href, key, iconName, label, count, cls) {
    return h('a.nav-link' + (cls || ''), { href: href, 'data-nav': key,
      html: D88.icon(iconName) + '<span>' + D88.ui.esc(label) + '</span>' + (count != null ? '<span class="count">' + count + '</span>' : '') });
  }

  function buildSidebar() {
    var nav = document.getElementById('sidebar-nav');
    nav.appendChild(h('div.sidebar__label', 'Tools'));
    nav.appendChild(navLink('#/all', 'all', 'grid', 'All tools', D88.tools.length));
    D88.categories.forEach(function (c) {
      var subId = 'sub-' + c.id;
      var toggle = h('button.navgroup__toggle', { type: 'button', 'aria-expanded': 'false', 'aria-controls': subId,
        'aria-label': 'Show ' + c.name + ' tools', html: D88.icon('chevron-right'),
        onclick: function () { expanded[c.id] = toggle.getAttribute('aria-expanded') !== 'true'; setOpen(c.id, expanded[c.id]); } });
      var sub = h('div.navgroup__sub#' + subId, { hidden: true });
      var wrap = h('div.navgroup', h('div.navgroup__row', navLink('#/category/' + c.id, 'cat:' + c.id, c.icon, c.name, c.tools.length), toggle), sub);
      groups[c.id] = { wrap: wrap, toggle: toggle, sub: sub, cat: c };
      nav.appendChild(wrap);
    });

    var foot = document.getElementById('sidebar-foot');
    foot.append(
      navLink('#/settings', 'settings', 'settings', 'Settings'),
      h('div.note-line', 'Digit88 Technologies · Internal')
    );
  }

  /* Sub-links: the category's 3 featured tools, plus the current tool if it isn't one, plus "All N →" */
  function fillSub(catId, currentToolId) {
    var g = groups[catId], c = g.cat;
    var list = c.featured.slice();
    var cur = currentToolId && D88.toolById(currentToolId);
    if (cur && cur.cat === catId && list.indexOf(cur) === -1) list.push(cur);
    g.sub.innerHTML = '';
    list.forEach(function (t) {
      g.sub.appendChild(h('a.nav-sub', { href: '#/tool/' + t.id, 'aria-current': t.id === currentToolId ? 'page' : null }, t.name));
    });
    g.sub.appendChild(h('a.nav-sub.nav-sub--all', { href: '#/category/' + c.id }, 'All ' + c.tools.length + ' →'));
  }
  function setOpen(catId, open) {
    var g = groups[catId];
    if (open && !g.sub.childNodes.length) fillSub(catId, null);
    g.sub.hidden = !open;
    g.toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
    g.toggle.setAttribute('aria-label', (open ? 'Hide ' : 'Show ') + g.cat.name + ' tools');
  }

  function buildHeader() {
    document.getElementById('topsearch-icon').innerHTML = D88.icon('search');
    document.getElementById('topsearch-kbd').textContent = D88.ui.mod + ' K';
    document.getElementById('topsearch').addEventListener('click', function () { D88.search.open(); });
    var top = document.getElementById('topnav');
    [['#/', 'home', 'home', 'Home'], ['#/recent', 'recent', 'clock', 'Recent'], ['#/favorites', 'favorites', 'star', 'Favorites']].forEach(function (l) {
      top.appendChild(h('a', { href: l[0], 'data-nav': l[1], html: D88.icon(l[2]) + '<span>' + l[3] + '</span>' }));
    });
    document.getElementById('settings-btn').innerHTML = D88.icon('settings');
    document.getElementById('theme-btn').addEventListener('click', function () {
      var dark = document.documentElement.getAttribute('data-theme') === 'dark';
      D88.store.set('theme', dark ? 'light' : 'dark');
      D88.ui.applyTheme();
    });
    D88.ui.applyTheme();
  }

  function buildBottomBar() {
    var bar = document.getElementById('bottombar');
    bar.append(
      h('a', { href: '#/', 'data-nav': 'home', html: D88.icon('home') + 'Home' }),
      h('button', { type: 'button', 'data-nav': 'browse', html: D88.icon('grid') + 'Browse', onclick: function () { document.body.classList.toggle('nav-open'); } }),
      h('button', { type: 'button', html: D88.icon('search') + 'Search', onclick: function () { D88.search.open(); } }),
      h('a', { href: '#/recent', 'data-nav': 'recent', html: D88.icon('clock') + 'Recent' }),
      h('a', { href: '#/settings', 'data-nav': 'settings', html: D88.icon('settings') + 'Settings' })
    );
  }

  function buildFooter() {
    var foot = document.getElementById('site-foot');
    var links = h('nav.foot-links', { 'aria-label': 'Categories' });
    D88.categories.forEach(function (c) { links.appendChild(h('a', { href: '#/category/' + c.id }, c.name)); });
    links.append(h('a', { href: '#/all' }, 'All tools'), h('a', { href: '#/settings' }, 'Settings'));
    foot.append(links, h('div.foot-meta',
      h('span', '© Digit88 Technologies · Internal developer toolkit'),
      h('span', 'Everything runs in your browser — nothing is uploaded.'),
      h('span.spacer'),
      h('span', 'v1.0')));
  }

  D88.nav = {
    /* key: 'home' | 'all' | 'recent' | 'favorites' | 'settings' | 'cat:<id>' ; toolId when on a tool page */
    update: function (key, toolId) {
      document.querySelectorAll('[data-nav]').forEach(function (a) {
        var on = a.dataset.nav === key;
        if (on) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current');
      });
      var activeCat = key && key.indexOf('cat:') === 0 ? key.slice(4) : null;
      Object.keys(groups).forEach(function (id) {
        if (id === activeCat) { fillSub(id, toolId || null); setOpen(id, expanded[id] !== false); }
        else { if (groups[id].sub.childNodes.length) fillSub(id, null); setOpen(id, expanded[id] === true); }
      });
      // Keep the active category visible inside the sidebar without scrolling the page.
      var g = activeCat && groups[activeCat].wrap, nav = document.getElementById('sidebar-nav');
      if (g && nav) {
        var top = g.offsetTop - nav.offsetTop, bottom = top + g.offsetHeight;
        if (top < nav.scrollTop) nav.scrollTop = top - 8;
        else if (bottom > nav.scrollTop + nav.clientHeight) nav.scrollTop = bottom - nav.clientHeight + 8;
      }
    }
  };

  document.addEventListener('DOMContentLoaded', function () {
    buildSidebar(); buildHeader(); buildBottomBar(); buildFooter();
    document.getElementById('scrim').addEventListener('click', function () { document.body.classList.remove('nav-open'); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') document.body.classList.remove('nav-open'); });
    D88.router.start(document.getElementById('view'));
  });
})();
