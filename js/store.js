/* Favorites, recent tools and settings — saved in this browser only (localStorage).
   Every access is guarded: storage can be unavailable (private modes, some file:// setups). */
(function () {
  var KEY = 'd88-devtools:v1';
  var mem = { favorites: [], recent: [], settings: { theme: 'system', wrap: false } };

  function load() {
    try {
      var raw = window.localStorage.getItem(KEY);
      if (raw) {
        var data = JSON.parse(raw);
        mem.favorites = Array.isArray(data.favorites) ? data.favorites : [];
        mem.recent = Array.isArray(data.recent) ? data.recent : [];
        mem.settings = Object.assign(mem.settings, data.settings || {});
      }
    } catch (e) { /* storage unavailable: keep in-memory defaults */ }
  }
  function save() {
    try { window.localStorage.setItem(KEY, JSON.stringify(mem)); } catch (e) { /* ignore */ }
    listeners.forEach(function (fn) { try { fn(); } catch (e) {} });
  }
  var listeners = [];
  load();

  D88.store = {
    onChange: function (fn) { listeners.push(fn); },
    isFavorite: function (id) { return mem.favorites.indexOf(id) !== -1; },
    toggleFavorite: function (id) {
      var i = mem.favorites.indexOf(id);
      if (i === -1) mem.favorites.unshift(id); else mem.favorites.splice(i, 1);
      save();
      return i === -1;
    },
    favorites: function () { return mem.favorites.slice(); },
    pushRecent: function (id) {
      mem.recent = [id].concat(mem.recent.filter(function (x) { return x !== id; })).slice(0, 12);
      save();
    },
    recent: function () { return mem.recent.slice(); },
    clearHistory: function () { mem.recent = []; save(); },
    clearAll: function () { mem.favorites = []; mem.recent = []; save(); },
    get: function (k) { return mem.settings[k]; },
    set: function (k, v) { mem.settings[k] = v; save(); }
  };
})();
