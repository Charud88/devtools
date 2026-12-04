/* Regex Patterns — a searchable library of tested patterns, each with a live "try it" box. */
D88.defineTool('regex-library', function (kit) {
  var h = kit.h, ui = kit.ui;

  var P = [
    ['Email address', 'Practical check for user@domain.tld (not full RFC 5322).', '^[\\w.!#$%&\'*+/=?^`{|}~-]+@[A-Za-z0-9](?:[A-Za-z0-9-]{0,61}[A-Za-z0-9])?(?:\\.[A-Za-z0-9](?:[A-Za-z0-9-]{0,61}[A-Za-z0-9])?)+$', 'priya@digit88.com', 'Web'],
    ['URL (http/https)', 'Absolute web address with optional path, query and fragment.', '^https?:\\/\\/[\\w.-]+(?:\\.[\\w-]+)+(?::\\d{1,5})?(?:[\\/?#][^\\s]*)?$', 'https://digit88.com/careers?x=1', 'Web'],
    ['Domain name', 'Hostname with at least one dot, labels up to 63 characters.', '^(?=.{1,253}$)(?:[A-Za-z0-9](?:[A-Za-z0-9-]{0,61}[A-Za-z0-9])?\\.)+[A-Za-z]{2,63}$', 'api.digit88.com', 'Web'],
    ['Slug', 'Lowercase words joined by single hyphens.', '^[a-z0-9]+(?:-[a-z0-9]+)*$', 'my-blog-post-2026', 'Web'],
    ['IPv4 address', 'Four octets, each 0–255.', '^(?:(?:25[0-5]|2[0-4]\\d|1\\d\\d|[1-9]?\\d)\\.){3}(?:25[0-5]|2[0-4]\\d|1\\d\\d|[1-9]?\\d)$', '192.168.10.254', 'Network'],
    ['IPv6 address', 'Full or compressed form (no zone index).', '^(?:(?:[0-9A-Fa-f]{1,4}:){7}[0-9A-Fa-f]{1,4}|(?:[0-9A-Fa-f]{1,4}:){1,7}:|(?:[0-9A-Fa-f]{1,4}:){1,6}:[0-9A-Fa-f]{1,4}|(?:[0-9A-Fa-f]{1,4}:){1,5}(?::[0-9A-Fa-f]{1,4}){1,2}|(?:[0-9A-Fa-f]{1,4}:){1,4}(?::[0-9A-Fa-f]{1,4}){1,3}|(?:[0-9A-Fa-f]{1,4}:){1,3}(?::[0-9A-Fa-f]{1,4}){1,4}|(?:[0-9A-Fa-f]{1,4}:){1,2}(?::[0-9A-Fa-f]{1,4}){1,5}|[0-9A-Fa-f]{1,4}:(?::[0-9A-Fa-f]{1,4}){1,6}|:(?:(?::[0-9A-Fa-f]{1,4}){1,7}|:))$', '2001:db8::8a2e:370:7334', 'Network'],
    ['CIDR block (IPv4)', 'IPv4 address with a /0–/32 prefix.', '^(?:(?:25[0-5]|2[0-4]\\d|1\\d\\d|[1-9]?\\d)\\.){3}(?:25[0-5]|2[0-4]\\d|1\\d\\d|[1-9]?\\d)\\/(?:3[0-2]|[12]?\\d)$', '10.0.0.0/16', 'Network'],
    ['MAC address', 'Six hex pairs separated by : or -.', '^(?:[0-9A-Fa-f]{2}[:-]){5}[0-9A-Fa-f]{2}$', '3C:22:FB:9A:01:7E', 'Network'],
    ['UUID', 'Any version, 8-4-4-4-12 hex.', '^[0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{12}$', '3f2b8c1e-9d4a-4c7b-a1e2-6f0d9b3c5a71', 'Code'],
    ['Semantic version', 'MAJOR.MINOR.PATCH with optional pre-release and build (semver.org).', '^(0|[1-9]\\d*)\\.(0|[1-9]\\d*)\\.(0|[1-9]\\d*)(?:-((?:0|[1-9]\\d*|\\d*[a-zA-Z-][0-9a-zA-Z-]*)(?:\\.(?:0|[1-9]\\d*|\\d*[a-zA-Z-][0-9a-zA-Z-]*))*))?(?:\\+([0-9a-zA-Z-]+(?:\\.[0-9a-zA-Z-]+)*))?$', '2.4.1-beta.3+build.77', 'Code'],
    ['Hex colour', '#RGB, #RGBA, #RRGGBB or #RRGGBBAA.', '^#(?:[0-9a-fA-F]{3,4}|[0-9a-fA-F]{6}|[0-9a-fA-F]{8})$', '#FF5519', 'Code'],
    ['JWT', 'Three Base64URL segments separated by dots.', '^[A-Za-z0-9_-]+\\.[A-Za-z0-9_-]+\\.[A-Za-z0-9_-]*$', 'eyJhbGciOiJIUzI1NiJ9.eyJzdWIiOiIxIn0.sig', 'Code'],
    ['Variable name (JS)', 'Valid JavaScript identifier (ASCII).', '^[A-Za-z_$][\\w$]*$', 'userAccount_2', 'Code'],
    ['Git commit SHA', 'Short (7) to full (40) hex hash.', '^[0-9a-f]{7,40}$', '9fceb02', 'Code'],
    ['ISO 8601 date', 'YYYY-MM-DD with valid month and day ranges.', '^\\d{4}-(?:0[1-9]|1[0-2])-(?:0[1-9]|[12]\\d|3[01])$', '2026-12-04', 'Date & time'],
    ['ISO 8601 date-time', 'Date, time, optional fractions and zone.', '^\\d{4}-\\d{2}-\\d{2}T\\d{2}:\\d{2}(?::\\d{2}(?:\\.\\d+)?)?(?:Z|[+-]\\d{2}:?\\d{2})?$', '2026-12-04T10:30:00+05:30', 'Date & time'],
    ['Time (24-hour)', 'HH:MM or HH:MM:SS.', '^(?:[01]\\d|2[0-3]):[0-5]\\d(?::[0-5]\\d)?$', '23:59:07', 'Date & time'],
    ['Date (DD/MM/YYYY)', 'Day first, / or - separators.', '^(?:0[1-9]|[12]\\d|3[01])[\\/-](?:0[1-9]|1[0-2])[\\/-]\\d{4}$', '04/12/2026', 'Date & time'],
    ['Strong password', '8+ chars with upper, lower, digit and symbol.', '^(?=.*[a-z])(?=.*[A-Z])(?=.*\\d)(?=.*[^\\w\\s]).{8,}$', 'Tr0ub4dor&3', 'Security'],
    ['Credit card number', '13–19 digits, spaces or dashes allowed (format only, no Luhn check).', '^(?:\\d[ -]?){12,18}\\d$', '4111 1111 1111 1111', 'Security'],
    ['Phone (E.164)', 'International format: + then up to 15 digits.', '^\\+[1-9]\\d{6,14}$', '+919876543210', 'Phone & ID'],
    ['Indian mobile number', 'Optional +91/0 prefix, 10 digits starting 6–9.', '^(?:\\+91[\\s-]?|0)?[6-9]\\d{9}$', '+91 9876543210', 'Phone & ID'],
    ['Indian PIN code', 'Six digits, first digit 1–9.', '^[1-9]\\d{5}$', '560037', 'Phone & ID'],
    ['PAN (India)', 'Five letters, four digits, one letter.', '^[A-Z]{5}\\d{4}[A-Z]$', 'ABCDE1234F', 'Phone & ID'],
    ['GSTIN (India)', '15-character GST identification number.', '^\\d{2}[A-Z]{5}\\d{4}[A-Z][1-9A-Z]Z[0-9A-Z]$', '29ABCDE1234F1Z5', 'Phone & ID'],
    ['IFSC code', 'Bank branch code: 4 letters, 0, 6 alphanumerics.', '^[A-Z]{4}0[A-Z0-9]{6}$', 'HDFC0001234', 'Phone & ID'],
    ['US ZIP code', '5 digits, optional +4.', '^\\d{5}(?:-\\d{4})?$', '02139-4307', 'Phone & ID'],
    ['UAE mobile number', '+971 or 0, then 5x and 7 digits.', '^(?:\\+971|0)5\\d{8}$', '+971501234567', 'Phone & ID'],
    ['Whitespace at line ends', 'Find trailing spaces or tabs (use with m flag).', '[ \\t]+$', 'line with trailing   ', 'Text'],
    ['Duplicate word', 'The same word twice in a row.', '\\b(\\w+)\\s+\\1\\b', 'this is is a test', 'Text'],
    ['HTML tag', 'Opening, closing or self-closing tag (not for parsing HTML).', '<\\/?[A-Za-z][\\w-]*(?:\\s+[^<>]*)?\\/?>', '<div class="x">', 'Text'],
    ['Number (int or decimal)', 'Optional sign, thousands not allowed.', '^-?\\d+(?:\\.\\d+)?$', '-1342.5', 'Text']
  ];

  var groups = ['All'].concat(P.map(function (p) { return p[4]; }).filter(function (g, i, a) { return a.indexOf(g) === i; }));
  var current = 'All', q = '';
  var filter = kit.field({ placeholder: 'Search patterns — e.g. ip, date, pan', width: '300px', onInput: function (v) { q = v.toLowerCase(); draw(); } });
  var seg = kit.seg(groups.map(function (g) { return { value: g, label: g }; }), 'All', function (v) { current = v; draw(); }, 'Group');
  kit.add(kit.toolbar(filter, kit.spacer()), kit.row(seg));
  var listEl = h('div.pat-list');
  kit.add(listEl);
  filter.input.focus();

  function card(p) {
    var re = new RegExp(p[2]);
    var res = h('span.res');
    var inp = h('input.input.input--mono', { type: 'text', value: p[3], 'aria-label': 'Try ' + p[0], spellcheck: 'false' });
    function test() {
      var ok = re.test(inp.value);
      res.textContent = inp.value === '' ? '' : ok ? '✓ Matches' : '✕ No match';
      res.className = 'res ' + (ok ? 'stat-ok' : 'stat-bad');
    }
    inp.addEventListener('input', test); test();
    return h('article.pat',
      h('div', h('h3', p[0]), h('p', p[1])),
      h('div', { style: 'display:flex;gap:4px' },
        ui.iconBtn('copy', 'Copy pattern', function () { ui.copy(p[2], 'Pattern'); }),
        h('a.btn.btn--sm.btn--ghost', { href: '#/tool/regex-tester', onclick: function () { try { sessionStorage.setItem('d88-regex', JSON.stringify([p[2], ''])); } catch (e) {} } }, 'Test')),
      h('code', p[2]),
      h('div.try', inp, res));
  }
  function draw() {
    listEl.innerHTML = '';
    var shown = P.filter(function (p) {
      return (current === 'All' || p[4] === current) && (!q || (p[0] + ' ' + p[1] + ' ' + p[4]).toLowerCase().indexOf(q) !== -1);
    });
    if (!shown.length) listEl.appendChild(h('div.empty', 'No patterns match “' + q + '”.'));
    shown.forEach(function (p) { listEl.appendChild(card(p)); });
  }
  draw();
});
