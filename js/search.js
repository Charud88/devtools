/* ⌘K / Ctrl+K command palette: searches tool names, descriptions, keywords
   and the names of tools that were merged into another. */
(function () {
  var h = function () { return D88.ui.h.apply(null, arguments); };
  var open = false, backdrop, input, list, items = [], sel = 0, lastFocus;

  function norm(s) { return String(s || '').toLowerCase(); }

  function score(tool, q) {
    var name = norm(tool.name), terms = q.split(/\s+/).filter(Boolean), total = 0;
    var hay = name + ' ' + norm(tool.desc) + ' ' + norm(tool.kw) + ' ' + norm(tool.replaces.join(' ')) + ' ' + norm(D88.cat(tool.cat).name);
    for (var i = 0; i < terms.length; i++) {
      var t = terms[i], s = 0;
      if (name === t) s = 120;
      else if (name.indexOf(t) === 0) s = 90;
      else if (new RegExp('(^|[^a-z0-9])' + t.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).test(name)) s = 70;
      else if (name.indexOf(t) !== -1) s = 55;
      else if (norm(tool.replaces.join(' ')).indexOf(t) !== -1) s = 45;
      else if (norm(tool.kw).indexOf(t) !== -1) s = 35;
      else if (hay.indexOf(t) !== -1) s = 20;
      if (!s) return 0;
      total += s;
    }
    return total + (tool.built ? 5 : 0);
  }

  function highlight(text, q) {
    var esc = D88.ui.esc(text);
    var terms = q.split(/\s+/).filter(function (t) { return t.length > 0; });
    terms.forEach(function (t) {
      var re = new RegExp('(' + D88.ui.esc(t).replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + ')', 'ig');
      esc = esc.replace(re, '<mark>$1</mark>');
    });
    return esc;
  }

  function results(q) {
    q = norm(q).trim();
    if (!q) {
      var rec = D88.store.recent().map(D88.toolById).filter(Boolean);
      var fav = D88.store.favorites().map(D88.toolById).filter(Boolean);
      var groups = [];
      if (fav.length) groups.push({ label: 'Favorites', tools: fav.slice(0, 5) });
      if (rec.length) groups.push({ label: 'Recent', tools: rec.filter(function (t) { return fav.indexOf(t) === -1; }).slice(0, 5) });
      groups.push({ label: 'Most used', tools: D88.tools.slice().sort(function (a, b) { return a.common - b.common; }).slice(0, 8) });
      return groups.filter(function (g) { return g.tools.length; });
    }
    var scored = D88.tools.map(function (t) { return { t: t, s: score(t, q) }; })
      .filter(function (x) { return x.s > 0; })
      .sort(function (a, b) { return b.s - a.s || a.t.name.localeCompare(b.t.name); })
      .map(function (x) { return x.t; });
    return scored.length ? [{ label: scored.length + (scored.length === 1 ? ' tool' : ' tools'), tools: scored.slice(0, 40) }] : [];
  }

  function render() {
    var q = input.value;
    var groups = results(q);
    list.innerHTML = '';
    items = [];
    if (!groups.length) {
      list.appendChild(h('div.palette__none', 'No tools match “' + q + '”. Try a format name like json, base64 or cron.'));
    }
    groups.forEach(function (g) {
      list.appendChild(h('div.palette__group', g.label));
      g.tools.forEach(function (t) {
        var idx = items.length;
        var btn = h('button.palette__item', {
          type: 'button', role: 'option', id: 'pi-' + idx, 'aria-selected': 'false',
          onclick: function () { go(t); },
          onmousemove: function () { if (sel !== idx) select(idx); }
        },
          h('span.tool-card__icon', { html: D88.icon(D88.cat(t.cat).icon) }),
          h('span.txt', h('div.t', { html: highlight(t.name, q) }), h('div.d', t.desc)),
          h('span.cat', D88.cat(t.cat).name)
        );
        items.push({ el: btn, tool: t });
        list.appendChild(btn);
      });
    });
    select(0);
  }

  function select(i) {
    if (!items.length) return;
    sel = (i + items.length) % items.length;
    items.forEach(function (it, j) { it.el.setAttribute('aria-selected', j === sel ? 'true' : 'false'); });
    input.setAttribute('aria-activedescendant', 'pi-' + sel);
    items[sel].el.scrollIntoView({ block: 'nearest' });
  }

  function go(tool) { close(); location.hash = '#/tool/' + tool.id; }

  function openPalette(prefill) {
    if (open) return;
    open = true; lastFocus = document.activeElement;
    input = h('input', {
      type: 'text', placeholder: 'Search ' + D88.tools.length + ' tools…', 'aria-label': 'Search tools',
      role: 'combobox', 'aria-expanded': 'true', 'aria-controls': 'palette-list', autocomplete: 'off', spellcheck: 'false'
    });
    list = h('div.palette__list#palette-list', { role: 'listbox', 'aria-label': 'Tools' });
    var box = h('div.palette', { role: 'dialog', 'aria-modal': 'true', 'aria-label': 'Search tools' },
      h('div.palette__input', { html: D88.icon('search') }, input, h('kbd', 'Esc')),
      list,
      h('div.palette__foot',
        h('span', h('kbd', '↑'), h('kbd', '↓'), ' to move'),
        h('span', h('kbd', 'Enter'), ' to open'),
        h('span', h('kbd', 'Esc'), ' to close'))
    );
    backdrop = h('div.palette-backdrop', { onmousedown: function (e) { if (e.target === backdrop) close(); } }, box);
    document.body.appendChild(backdrop);
    input.addEventListener('input', render);
    input.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowDown') { e.preventDefault(); select(sel + 1); }
      else if (e.key === 'ArrowUp') { e.preventDefault(); select(sel - 1); }
      else if (e.key === 'Enter') { e.preventDefault(); if (items[sel]) go(items[sel].tool); }
      else if (e.key === 'Escape') { e.preventDefault(); close(); }
      else if (e.key === 'Tab') { e.preventDefault(); }
    });
    if (prefill) input.value = prefill;
    render();
    input.focus();
  }

  function close() {
    if (!open) return;
    open = false; backdrop.remove();
    if (lastFocus && lastFocus.focus) lastFocus.focus();
  }

  document.addEventListener('keydown', function (e) {
    var k = (e.key || '').toLowerCase();
    if ((e.metaKey || e.ctrlKey) && k === 'k') { e.preventDefault(); open ? close() : openPalette(); return; }
    var tag = (document.activeElement && document.activeElement.tagName) || '';
    if (k === '/' && !open && !/INPUT|TEXTAREA|SELECT/.test(tag) && !document.activeElement.isContentEditable) {
      e.preventDefault(); openPalette();
    }
  });

  D88.search = { open: openPalette, close: close, score: score };
})();
