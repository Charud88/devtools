/* ==========================================================================
   Tool kit — the template every tool plugs into.

   A tool file looks like:

     D88.defineTool('my-tool', function (kit) {
       var input  = kit.editor({ title: 'Input',  placeholder: '…', onInput: run });
       var output = kit.editor({ title: 'Output', readonly: true });
       kit.add(kit.panes(input, output));
       function run() { output.set(input.get().toUpperCase()); }
     });

   The router builds the page header (name, description, favourite) and calls
   the tool with a fresh kit each time the page opens.
   ========================================================================== */
(function () {
  var h = function () { return D88.ui.h.apply(null, arguments); };
  D88._impl = D88._impl || {};

  D88.defineTool = function (id, setup) { D88._impl[id] = setup; };

  D88.makeKit = function (root, tool) {
    var cleanups = [], keys = [], primaryOutput = null, primaryInput = null;

    var kit = {
      tool: tool,
      root: root,
      h: h,
      ui: D88.ui,
      icon: D88.icon,

      add: function () { for (var i = 0; i < arguments.length; i++) if (arguments[i]) root.appendChild(arguments[i].el || arguments[i]); },
      onDestroy: function (fn) { cleanups.push(fn); },

      /* Keyboard shortcut scoped to this tool page. combo like 'mod+enter', 'mod+shift+c' */
      key: function (combo, fn) { keys.push({ combo: combo, fn: fn }); },

      toolbar: function () {
        var bar = h('div.toolbar', { role: 'toolbar', 'aria-label': tool.name + ' options' });
        Array.prototype.slice.call(arguments).forEach(function (c) { if (c) bar.appendChild(c.el || c); });
        return bar;
      },
      spacer: function () { return h('div.spacer'); },
      divider: function () { return h('div.divider', { 'aria-hidden': 'true' }); },

      /* Segmented control: options = [{value, label}] */
      seg: function (options, value, onChange, label) {
        var wrap = h('div.seg', { role: 'group', 'aria-label': label || 'Mode' });
        var api = { el: wrap, value: value, set: set };
        function set(v, silent) {
          api.value = v;
          Array.prototype.forEach.call(wrap.children, function (b) { b.setAttribute('aria-pressed', b.dataset.v === v ? 'true' : 'false'); });
          if (!silent && onChange) onChange(v);
        }
        options.forEach(function (o) {
          wrap.appendChild(h('button', { type: 'button', 'data-v': o.value, title: o.title || null, onclick: function () { set(o.value); } }, o.label));
        });
        set(value, true);
        return api;
      },

      check: function (label, checked, onChange) {
        var inp = h('input', { type: 'checkbox' });
        inp.checked = !!checked;
        inp.addEventListener('change', function () { onChange && onChange(inp.checked); });
        var el = h('label.check', inp, label);
        return { el: el, input: inp, get value() { return inp.checked; }, set: function (v) { inp.checked = v; } };
      },

      select: function (label, options, value, onChange) {
        var sel = h('select.select', { 'aria-label': label, onchange: function () { onChange && onChange(sel.value); } });
        options.forEach(function (o) {
          var opt = h('option', { value: o.value }, o.label); if (o.value === value) opt.selected = true; sel.appendChild(opt);
        });
        var el = h('label.check', h('span', label), sel);
        return { el: el, input: sel, get value() { return sel.value; } };
      },

      button: function (label, icon, onclick, variant) {
        return h('button.btn.btn--sm' + (variant ? '.btn--' + variant : ''), { type: 'button', onclick: onclick, html: (icon ? D88.icon(icon) : '') + D88.ui.esc(label) });
      },

      /* Editor pane with standard actions.
         opts: title, placeholder, readonly, onInput, wrap, drop (bool), accept, fileAs ('text'|'bytes'), onFile(file),
               downloadName, actions (extra header nodes), minHeight */
      editor: function (opts) {
        opts = opts || {};
        var ta = h('textarea.editor', {
          spellcheck: 'false', autocomplete: 'off', autocapitalize: 'off',
          placeholder: opts.placeholder || '', 'aria-label': opts.title || 'Editor'
        });
        if (opts.readonly) ta.readOnly = true;
        if (opts.wrap || D88.store.get('wrap')) ta.classList.add('editor--wrap');
        if (opts.minHeight) ta.style.minHeight = opts.minHeight + 'px';

        var foot = h('div.pane__foot');
        var head = h('div.pane__head', h('span.pane__title', opts.title || ''), h('div.spacer'));
        var body = h('div.pane__body', ta);
        var pane = h('section.pane', { 'aria-label': opts.title || null }, head, body, foot);

        var api = {
          el: pane, textarea: ta, head: head, body: body,
          get: function () { return ta.value; },
          set: function (v) { ta.value = v == null ? '' : v; updateFoot(); },
          focus: function () { ta.focus(); },
          setStatus: function (html) { statusEl.innerHTML = html || ''; },
          clear: function () { ta.value = ''; updateFoot(); if (opts.onInput) opts.onInput(''); }
        };
        var statsEl = h('span'), statusEl = h('span');
        foot.appendChild(statsEl); foot.appendChild(h('span.spacer')); foot.appendChild(statusEl);

        function updateFoot() {
          var v = ta.value;
          var lines = v ? v.split('\n').length : 0;
          var bytes = new TextEncoder().encode(v).length;
          statsEl.textContent = v.length.toLocaleString() + ' chars · ' + lines.toLocaleString() + (lines === 1 ? ' line · ' : ' lines · ') + D88.ui.formatBytes(bytes);
        }
        updateFoot();

        (opts.actions || []).forEach(function (a) { head.appendChild(a); });

        if (!opts.readonly) {
          ta.addEventListener('input', function () { updateFoot(); if (opts.onInput) opts.onInput(ta.value); });
          ta.addEventListener('keydown', function (e) {
            if (e.key === 'Tab' && !e.shiftKey && !e.ctrlKey && !e.metaKey && !e.altKey && opts.tabs !== false) {
              e.preventDefault();
              var s = ta.selectionStart, en = ta.selectionEnd;
              ta.setRangeText('  ', s, en, 'end');
              ta.dispatchEvent(new Event('input'));
            }
          });
          head.appendChild(D88.ui.iconBtn('paste', 'Paste from clipboard', function () {
            D88.ui.paste().then(function (t) { if (t != null) { ta.value = t; ta.dispatchEvent(new Event('input')); } });
          }));
          if (opts.drop !== false) {
            head.appendChild(D88.ui.iconBtn('upload', 'Open a file', function () {
              D88.ui.pickFile(opts.accept).then(handleFile);
            }));
          }
          head.appendChild(D88.ui.iconBtn('trash', 'Clear', function () { api.clear(); ta.focus(); }));
          primaryInput = primaryInput || api;
        } else {
          head.appendChild(D88.ui.iconBtn('copy', 'Copy output', function () { D88.ui.copy(ta.value); }));
          head.appendChild(D88.ui.iconBtn('download', 'Download output', function () {
            if (!ta.value) return D88.ui.toast('Nothing to download', 'error');
            D88.ui.download(ta.value, (typeof opts.downloadName === 'function' ? opts.downloadName() : opts.downloadName) || (tool.id + '-output.txt'));
          }));
          primaryOutput = primaryOutput || api;
        }

        function handleFile(file) {
          if (!file) return;
          if (opts.onFile) return opts.onFile(file);
          D88.ui.readText(file).then(function (t) { ta.value = t; ta.dispatchEvent(new Event('input')); D88.ui.toast('Opened ' + file.name); });
        }
        if (!opts.readonly && opts.drop !== false) {
          body.appendChild(h('div.drop-hint', 'Drop a file to open it — it stays on your device'));
          var depth = 0;
          pane.addEventListener('dragenter', function (e) { e.preventDefault(); depth++; pane.classList.add('is-drag'); });
          pane.addEventListener('dragover', function (e) { e.preventDefault(); });
          pane.addEventListener('dragleave', function () { if (--depth <= 0) { depth = 0; pane.classList.remove('is-drag'); } });
          pane.addEventListener('drop', function (e) {
            e.preventDefault(); depth = 0; pane.classList.remove('is-drag');
            var f = e.dataTransfer.files && e.dataTransfer.files[0];
            if (f) handleFile(f);
            else { var txt = e.dataTransfer.getData('text'); if (txt) { ta.value = txt; ta.dispatchEvent(new Event('input')); } }
          });
        }
        return api;
      },

      /* Generic pane wrapper around any content node */
      pane: function (title, content, actions) {
        var head = h('div.pane__head', h('span.pane__title', title), h('div.spacer'));
        (actions || []).forEach(function (a) { head.appendChild(a); });
        return h('section.pane', { 'aria-label': title }, head, h('div.pane__body', content));
      },

      panes: function () {
        var wrap = h('div.panes');
        Array.prototype.slice.call(arguments).forEach(function (p) { if (p) wrap.appendChild(p.el || p); });
        return wrap;
      },

      notes: function (list) {
        var wrap = h('div.tool-notes');
        list.forEach(function (n) { wrap.appendChild(h('div.note', h('h4', n.title), h('div', { html: n.html }))); });
        return wrap;
      },

      errorBox: function (msg) { return h('div.err-box', { role: 'alert' }, msg); },

      /* Single-line text field. opts: label, placeholder, value, mono, width, onInput, type */
      field: function (opts) {
        var inp = h('input.input' + (opts.mono ? '.input--mono' : ''), { type: opts.type || 'text', placeholder: opts.placeholder || '',
          spellcheck: 'false', autocomplete: 'off', 'aria-label': opts.label || opts.placeholder || '' });
        if (opts.value != null) inp.value = opts.value;
        if (opts.width) inp.style.width = opts.width;
        if (opts.min != null) inp.min = opts.min;
        if (opts.max != null) inp.max = opts.max;
        if (opts.onInput) inp.addEventListener('input', function () { opts.onInput(inp.value); });
        var el = opts.label ? h('label.check', h('span', opts.label), inp) : inp;
        return { el: el, input: inp, get value() { return inp.value; }, set: function (v) { inp.value = v; } };
      },

      /* Read-only output pane holding HTML (tables, highlights, lists). */
      outPane: function (title, opts) {
        opts = opts || {};
        var box = h('div.out' + (opts.mono ? '.out--mono' : ''), { tabindex: '0', 'aria-label': title, 'aria-live': opts.live ? 'polite' : null });
        if (opts.minHeight) box.style.minHeight = opts.minHeight + 'px';
        var foot = h('div.pane__foot');
        var pane = h('section.pane', { 'aria-label': title },
          h('div.pane__head', h('span.pane__title', title), h('div.spacer'), opts.actions || []),
          h('div.pane__body', box), foot);
        return {
          el: pane, box: box, foot: foot, head: pane.firstChild,
          html: function (s) { box.innerHTML = s; },
          node: function (n) { box.innerHTML = ''; if (n) box.appendChild(n); },
          setStatus: function (s) { foot.innerHTML = s || ''; }
        };
      },

      /* Parse a regex from a pattern + flags field, returning {re} or {error}. */
      regex: function (pattern, flags) {
        if (!pattern) return { re: null };
        try { return { re: new RegExp(pattern, flags) }; } catch (e) { return { error: e.message.replace(/^Invalid regular expression: /, '') }; }
      },

      /* "/ pattern / flags" input used by the regex tools. */
      patternBar: function (opts) {
        var pat = h('input', { type: 'text', placeholder: opts.placeholder || 'Regular expression', 'aria-label': 'Regular expression', spellcheck: 'false', autocomplete: 'off' });
        var fl = h('input.flags', { type: 'text', 'aria-label': 'Flags', title: 'Flags: g global · i ignore case · m multiline · s dot matches newline · u unicode · y sticky', spellcheck: 'false' });
        pat.value = opts.pattern || ''; fl.value = opts.flags == null ? 'g' : opts.flags;
        var bar = h('div.patbar', h('span.slash', '/'), pat, h('span.slash', '/'), fl);
        function fire() { if (opts.onInput) opts.onInput(); }
        pat.addEventListener('input', fire);
        fl.addEventListener('input', function () { fl.value = fl.value.replace(/[^dgimsuvy]/g, ''); fire(); });
        return {
          el: bar, input: pat, flagsInput: fl,
          get pattern() { return pat.value; },
          get flags() { return fl.value; },
          set: function (p, f) { pat.value = p; if (f != null) fl.value = f; },
          parse: function (forceGlobal) {
            var f = fl.value; if (forceGlobal && f.indexOf('g') === -1) f += 'g';
            var r = kit.regex(pat.value, f);
            bar.classList.toggle('is-error', !!r.error);
            bar.title = r.error || '';
            return r;
          }
        };
      },

      /* Row of options under the toolbar for secondary settings */
      row: function () {
        var r = h('div.toolrow');
        Array.prototype.slice.call(arguments).forEach(function (c) { if (c) r.appendChild(c.el || c); });
        return r;
      }
    };

    /* Standard shortcuts on every tool */
    kit.key('mod+shift+c', function () { if (primaryOutput) D88.ui.copy(primaryOutput.get()); });
    kit.key('mod+shift+x', function () { if (primaryInput) primaryInput.clear(); });

    function match(e, combo) {
      var parts = combo.toLowerCase().split('+'), k = parts.pop();
      var mod = parts.indexOf('mod') !== -1, shift = parts.indexOf('shift') !== -1, alt = parts.indexOf('alt') !== -1;
      var key = (e.key || '').toLowerCase();
      return key === k && (mod === (e.metaKey || e.ctrlKey)) && shift === e.shiftKey && alt === e.altKey;
    }
    function onKey(e) {
      // Later registrations win, so a tool can override the standard shortcuts.
      for (var i = keys.length - 1; i >= 0; i--) if (match(e, keys[i].combo)) { e.preventDefault(); keys[i].fn(e); return; }
    }
    document.addEventListener('keydown', onKey);
    cleanups.push(function () { document.removeEventListener('keydown', onKey); });

    kit._destroy = function () { cleanups.forEach(function (fn) { try { fn(); } catch (e) {} }); };
    return kit;
  };
})();
