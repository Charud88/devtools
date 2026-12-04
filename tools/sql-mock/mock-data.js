/* Mock Data Generator — realistic test records as JSON, CSV, SQL or TypeScript, from a field list. Reproducible with a seed. */
D88.defineTool('mock-data', function (kit) {
  var h = kit.h, ui = kit.ui;
  var fmt = kit.seg([{ value: 'json', label: 'JSON' }, { value: 'csv', label: 'CSV' }, { value: 'sql', label: 'SQL' }, { value: 'ts', label: 'TypeScript' }, { value: 'ndjson', label: 'NDJSON' }], 'json', run, 'Format');
  var count = kit.field({ label: 'Rows', type: 'number', value: '25', width: '80px', min: 1, max: 10000, onInput: ui.debounce(run, 200) });
  var seed = kit.field({ label: 'Seed', value: 'digit88', width: '110px', onInput: ui.debounce(run, 200) });
  var table = kit.field({ label: 'Table', value: 'users', width: '110px', onInput: ui.debounce(run, 200) });
  var regen = kit.button('New seed', 'bolt', function () { seed.set(Math.random().toString(36).slice(2, 8)); run(); }, 'ghost');
  kit.add(kit.toolbar(fmt, count, seed, table, kit.spacer(), regen));

  var TYPES = [['id', 'Sequential ID'], ['uuid', 'UUID'], ['firstName', 'First name'], ['lastName', 'Last name'], ['fullName', 'Full name'], ['email', 'Email'], ['username', 'Username'],
    ['phone', 'Phone'], ['company', 'Company'], ['jobTitle', 'Job title'], ['department', 'Department'], ['street', 'Street address'], ['city', 'City'], ['country', 'Country'], ['zip', 'Postal code'],
    ['date', 'Date (past 2 years)'], ['datetime', 'Date-time (ISO)'], ['bool', 'Boolean'], ['int', 'Integer 1–1000'], ['age', 'Age 18–70'], ['price', 'Price'], ['percent', 'Percentage'],
    ['status', 'Status'], ['sentence', 'Sentence'], ['paragraph', 'Paragraph'], ['url', 'URL'], ['ipv4', 'IPv4'], ['color', 'Hex colour'], ['currency', 'Currency code'], ['sku', 'SKU']];
  var rowsEl = h('div', { style: 'display:grid;gap:8px;padding:14px;width:100%;align-content:start' });
  function addField(name, type) {
    var n = h('input.input.input--mono', { value: name, 'aria-label': 'Field name', oninput: ui.debounce(run, 200) });
    var t = h('select.select', { 'aria-label': 'Field type', onchange: run });
    TYPES.forEach(function (x) { var o = h('option', { value: x[0] }, x[1]); if (x[0] === type) o.selected = true; t.appendChild(o); });
    var r = h('div', { style: 'display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1.2fr) auto;gap:8px' }, n, t, ui.iconBtn('trash', 'Remove field', function () { r.remove(); run(); }));
    rowsEl.appendChild(r);
  }
  var fieldsPane = kit.pane('Fields', h('div', { style: 'width:100%' }, rowsEl, h('div', { style: 'padding:0 14px 14px' }, kit.button('Add field', 'arrow-right', function () { addField('field_' + (rowsEl.children.length + 1), 'sentence'); run(); }, 'ghost'))));
  var output = kit.editor({ title: 'Data', readonly: true, downloadName: function () { return table.value + '.' + { json: 'json', csv: 'csv', sql: 'sql', ts: 'ts', ndjson: 'ndjson' }[fmt.value]; } });
  kit.add(kit.panes(fieldsPane, output));
  [['id', 'id'], ['name', 'fullName'], ['email', 'email'], ['phone', 'phone'], ['company', 'company'], ['city', 'city'], ['signup_date', 'date'], ['active', 'bool'], ['plan_price', 'price'], ['status', 'status']].forEach(function (f) { addField(f[0], f[1]); });

  var FIRST = 'Aarav Priya Rohan Ananya Vikram Isha Arjun Kavya Rahul Sneha Liam Olivia Noah Emma Ethan Ava Lucas Mia Omar Fatima Yusuf Layla Hassan Aisha Chen Mei Hiroshi Yuki Diego Sofia Mateo Lucia Lars Ingrid Kwame Amara Tariq Zara Arnav Diya Kabir Meera Sam Grace Leo Chloe'.split(' ');
  var LAST = 'Sharma Iyer Reddy Nair Patel Gupta Rao Menon Kapoor Singh Smith Johnson Brown Garcia Miller Davis Wilson Taylor Al-Mansoori Haddad Khan Rahman Wang Li Tanaka Sato Silva Costa Fernandes Okafor Mensah Andersen Novak Murphy Kelly Chatterjee Bose Desai Joshi Pillai'.split(' ');
  var CITY = [['Bengaluru', 'India'], ['Hyderabad', 'India'], ['Pune', 'India'], ['Chennai', 'India'], ['Mumbai', 'India'], ['Dubai', 'United Arab Emirates'], ['Abu Dhabi', 'United Arab Emirates'], ['Boston', 'United States'], ['Austin', 'United States'], ['Seattle', 'United States'], ['London', 'United Kingdom'], ['Berlin', 'Germany'], ['Singapore', 'Singapore'], ['Sydney', 'Australia'], ['Toronto', 'Canada'], ['São Paulo', 'Brazil'], ['Tokyo', 'Japan'], ['Amsterdam', 'Netherlands']];
  var COMP1 = 'Blue North Bright Quantum Silver Apex Nimbus Coral Vertex Atlas Lumen Orbit Cedar Harbor Pixel Summit Nova Granite'.split(' ');
  var COMP2 = 'Labs Systems Analytics Cloud Works Health Logistics Payments Robotics Studios Networks Foods Energy Learning'.split(' ');
  var JOBS = 'Software Engineer|Senior Engineer|Engineering Manager|Product Manager|Designer|Data Scientist|QA Engineer|DevOps Engineer|Solutions Architect|Technical Writer|Customer Success Lead|Sales Executive|HR Partner|Finance Analyst'.split('|');
  var DEPT = 'Engineering Product Design Data Operations Sales Marketing Finance People Support Legal'.split(' ');
  var STREETS = 'MG Road|Residency Road|Brigade Road|Sheikh Zayed Road|Main Street|Oak Avenue|Park Lane|Church Street|Lake View Road|Station Road|Market Street|Elm Street'.split('|');
  var WORDS = 'the quick brown fox build ship test deploy review merge plan design measure learn improve customer value release feature service data team product secure fast simple reliable scale cloud update report insight'.split(' ');
  var STATUS = ['active', 'active', 'active', 'pending', 'suspended', 'trial'];
  var CUR = ['INR', 'USD', 'AED', 'EUR', 'GBP', 'SGD'];

  function mulberry(a) { return function () { a |= 0; a = a + 0x6D2B79F5 | 0; var t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
  function hashSeed(s) { var x = 2166136261; for (var i = 0; i < s.length; i++) { x ^= s.charCodeAt(i); x = Math.imul(x, 16777619); } return x >>> 0; }

  function gen(rnd, type, i, ctx) {
    function pick(a) { return a[Math.floor(rnd() * a.length)]; }
    function int(a, b) { return a + Math.floor(rnd() * (b - a + 1)); }
    switch (type) {
      case 'id': return i + 1;
      case 'uuid': var hx = ''; for (var k = 0; k < 32; k++) hx += Math.floor(rnd() * 16).toString(16); return hx.slice(0, 8) + '-' + hx.slice(8, 12) + '-4' + hx.slice(13, 16) + '-' + '89ab'[int(0, 3)] + hx.slice(17, 20) + '-' + hx.slice(20);
      case 'firstName': return ctx.first;
      case 'lastName': return ctx.last;
      case 'fullName': return ctx.first + ' ' + ctx.last;
      case 'email': return (ctx.first + '.' + ctx.last).toLowerCase().replace(/[^a-z.]/g, '') + (rnd() < 0.3 ? int(1, 99) : '') + '@' + pick(['example.com', 'example.org', 'mail.test', 'company.test']);
      case 'username': return (ctx.first[0] + ctx.last).toLowerCase().replace(/[^a-z]/g, '') + int(10, 999);
      case 'phone': return ctx.country === 'India' ? '+91 ' + int(6, 9) + String(int(100000000, 999999999)).slice(0, 9) : ctx.country === 'United Arab Emirates' ? '+971 5' + int(0, 9) + ' ' + int(100, 999) + ' ' + int(1000, 9999) : '+1 ' + int(201, 989) + '-555-' + String(int(0, 9999)).padStart(4, '0');
      case 'company': return pick(COMP1) + ' ' + pick(COMP2);
      case 'jobTitle': return pick(JOBS);
      case 'department': return pick(DEPT);
      case 'street': return int(1, 480) + ' ' + pick(STREETS);
      case 'city': return ctx.city;
      case 'country': return ctx.country;
      case 'zip': return ctx.country === 'India' ? String(int(110001, 855999)) : ctx.country === 'United States' ? String(int(10000, 99999)) : String(int(1000, 99999));
      case 'date': return new Date(Date.UTC(2025, 0, 1) + Math.floor(rnd() * 700) * 86400000).toISOString().slice(0, 10);
      case 'datetime': return new Date(Date.UTC(2025, 0, 1) + Math.floor(rnd() * 700 * 86400) * 1000).toISOString().replace('.000', '');
      case 'bool': return rnd() < 0.7;
      case 'int': return int(1, 1000);
      case 'age': return int(18, 70);
      case 'price': return Math.round((rnd() * 990 + 9) * 100) / 100;
      case 'percent': return Math.round(rnd() * 1000) / 10;
      case 'status': return pick(STATUS);
      case 'sentence': var n = int(6, 12), w = []; for (var a = 0; a < n; a++) w.push(pick(WORDS)); var s = w.join(' '); return s[0].toUpperCase() + s.slice(1) + '.';
      case 'paragraph': var p = []; for (var b = 0; b < int(3, 5); b++) p.push(gen(rnd, 'sentence')); return p.join(' ');
      case 'url': return 'https://' + pick(['example.com', 'example.org', 'docs.test']) + '/' + pick(WORDS) + '/' + int(1, 999);
      case 'ipv4': return [int(10, 223), int(0, 255), int(0, 255), int(1, 254)].join('.');
      case 'color': return '#' + Math.floor(rnd() * 16777215).toString(16).padStart(6, '0');
      case 'currency': return pick(CUR);
      case 'sku': return pick(['A', 'B', 'C', 'K', 'X']) + '-' + int(100, 999) + '-' + pick(['S', 'M', 'L', 'XL']);
    }
  }
  function fields() { return Array.prototype.map.call(rowsEl.children, function (r) { return [r.querySelector('input').value.trim() || 'field', r.querySelector('select').value]; }); }
  function run() {
    var F = fields(), n = Math.min(10000, Math.max(1, parseInt(count.value, 10) || 25)), rnd = mulberry(hashSeed(seed.value || 'x')), data = [];
    for (var i = 0; i < n; i++) {
      var c = CITY[Math.floor(rnd() * CITY.length)];
      var ctx = { first: FIRST[Math.floor(rnd() * FIRST.length)], last: LAST[Math.floor(rnd() * LAST.length)], city: c[0], country: c[1] };
      var o = {}; F.forEach(function (f) { o[f[0]] = gen(rnd, f[1], i, ctx); }); data.push(o);
    }
    var out, names = F.map(function (f) { return f[0]; });
    if (fmt.value === 'json') out = JSON.stringify(data, null, 2);
    else if (fmt.value === 'ndjson') out = data.map(function (d) { return JSON.stringify(d); }).join('\n');
    else if (fmt.value === 'csv') out = [names.join(',')].concat(data.map(function (d) { return names.map(function (k) { var v = String(d[k]); return /[",\n]/.test(v) ? '"' + v.replace(/"/g, '""') + '"' : v; }).join(','); })).join('\n');
    else if (fmt.value === 'sql') out = 'INSERT INTO ' + (table.value || 'my_table') + ' (' + names.join(', ') + ') VALUES\n' + data.map(function (d) { return '  (' + names.map(function (k) { var v = d[k]; return typeof v === 'number' ? v : typeof v === 'boolean' ? (v ? 'TRUE' : 'FALSE') : "'" + String(v).replace(/'/g, "''") + "'"; }).join(', ') + ')'; }).join(',\n') + ';';
    else {
      var iface = (table.value || 'Item').replace(/(^|_)(\w)/g, function (m, a, b) { return b.toUpperCase(); }).replace(/s$/, '');
      out = 'export interface ' + iface + ' {\n' + F.map(function (f) { var t = typeof data[0][f[0]]; return '  ' + f[0] + ': ' + (t === 'number' ? 'number' : t === 'boolean' ? 'boolean' : 'string') + ';'; }).join('\n') + '\n}\n\nexport const ' + (table.value || 'items').replace(/\W/g, '_') + ': ' + iface + '[] = ' + JSON.stringify(data, null, 2) + ';\n';
    }
    output.set(out);
    output.setStatus('<span class="ok">' + n + ' rows · ' + F.length + ' fields · seed “' + ui.esc(seed.value) + '” gives the same data every time</span>');
  }
  run();
});
