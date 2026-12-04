/* ==========================================================================
   Digit88 DevTools — tool registry
   The single source of truth: the sidebar, home page, category pages, search
   and counts are all generated from this file.

   To add a tool:
     1. Create tools/<category-folder>/<id>.js  (see README.md)
     2. Add an entry below with  built: true
   ========================================================================== */
(function () {
  window.D88 = window.D88 || {};

  var CATEGORIES = [
    { id: 'text-regex',     name: 'Text & Regex',            icon: 'cat-text',     tone: 1, stage: 2,
      desc: 'Test patterns, compare text and convert between naming conventions.' },
    { id: 'encoding',       name: 'Encoding & Decoding',     icon: 'cat-encoding', tone: 2, stage: 2,
      desc: 'Base64, URL, HTML entities, bytes, Unicode and more — both directions.' },
    { id: 'json-yaml-xml',  name: 'JSON, YAML & XML',        icon: 'cat-json',     tone: 3, stage: 2,
      desc: 'Format, validate, explore, query and convert structured data.' },
    { id: 'web-http',       name: 'Web, URL & HTTP',         icon: 'cat-web',      tone: 4, stage: 3,
      desc: 'Build and inspect URLs, requests, headers and browser details.' },
    { id: 'security',       name: 'Security, Keys & IDs',    icon: 'cat-security', tone: 1, stage: 3,
      desc: 'JWTs, hashes, keys, 2FA codes and unique IDs — generated on your machine.' },
    { id: 'design-ui',      name: 'Design & UI',             icon: 'cat-design',   tone: 2, stage: 4,
      desc: 'Colours, contrast, CSS units and the icons and images a product needs.' },
    { id: 'system-network', name: 'System, Network & Time',  icon: 'cat-system',   tone: 3, stage: 4,
      desc: 'Timestamps, cron, subnets, IP addresses, permissions and raw bytes.' },
    { id: 'sql-mock',       name: 'SQL & Mock Data',         icon: 'cat-sql',      tone: 4, stage: 3,
      desc: 'Format SQL, generate INSERTs and create realistic test data.' },
    { id: 'frontend',       name: 'Frontend Code',           icon: 'cat-frontend', tone: 1, stage: 4,
      desc: 'Format and minify HTML and CSS, run snippets, and export code as images.' },
    { id: 'git',            name: 'Git & Versioning',        icon: 'cat-git',      tone: 2, stage: 4,
      desc: 'Commit messages, branch names, .gitignore files and semantic versions.' }
  ];

  // t(id, name, category, description, keywords, replaces[])
  function t(id, name, cat, desc, kw, replaces, built) {
    return { id: id, name: name, cat: cat, desc: desc, kw: kw || '', replaces: replaces || [], built: !!built };
  }

  var TOOLS = [
    /* ---- Text & Regex (9) ---- */
    t('regex-tester', 'Regex Tester', 'text-regex', 'Live matching with flags, capture groups and replace preview.', 'regexp pattern match test replace'),
    t('regex-library', 'Regex Patterns', 'text-regex', 'Ready-made patterns for emails, URLs, dates, IPs and more.', 'regex cheatsheet common patterns', ['Regex Patterns']),
    t('regex-escape', 'Regex Escape', 'text-regex', 'Escape special characters so text matches literally.', 'escape regexp literal'),
    t('regex-splitter', 'Regex Splitter', 'text-regex', 'Split text into a list on any regular expression.', 'split regexp delimiter'),
    t('regex-extractor', 'Regex Match Extractor', 'text-regex', 'Pull every match or capture group into a clean list.', 'extract matches groups'),
    t('diff-checker', 'Diff Checker', 'text-regex', 'Side-by-side and inline differences between two texts.', 'compare diff text code changes'),
    t('case-converter', 'Case Converter', 'text-regex', 'Every naming case at once: camel, Pascal, snake, kebab, constant and more.',
      'camelcase pascalcase snake_case kebab-case constant_case dot.case path/case lowercase uppercase title case sentence case naming',
      ['camelCase', 'PascalCase', 'snake_case', 'kebab-case', 'CONSTANT_CASE', 'dot.case', 'path/case', 'lowercase', 'UPPERCASE', 'Title Case', 'Sentence case'], true),
    t('slug-generator', 'Slug Generator', 'text-regex', 'Turn titles into clean, URL-safe slugs.', 'slugify url permalink'),
    t('whitespace-visualizer', 'Whitespace Visualizer', 'text-regex', 'Reveal tabs, non-breaking spaces and invisible characters.', 'invisible zero width nbsp tabs'),

    /* ---- Encoding & Decoding (10) ---- */
    t('base64', 'Base64 Encode / Decode', 'encoding', 'Encode or decode text and files, including data URLs and URL-safe Base64.',
      'base64 encoder decoder atob btoa data uri', ['Base64 Encoder', 'Base64 Decoder'], true),
    t('url-codec', 'URL Encode / Decode', 'encoding', 'Percent-encode or decode text, components and full URLs.', 'urlencode urldecode percent encoding', ['URL Encoder', 'URL Decoder']),
    t('html-entities', 'HTML Entities Encode / Decode', 'encoding', 'Escape text into HTML entities and back again.', 'html escape unescape entities', ['HTML Encoder', 'HTML Decoder']),
    t('text-bytes', 'Text ⇄ Bytes', 'encoding', 'Text as UTF-8 bytes in hex, binary, octal or decimal — and back.', 'hex binary octal ascii decimal bytes utf-8',
      ['Hex Encoder', 'Hex Decoder', 'Text ⇄ Binary', 'Text ⇄ ASCII Codes', 'Text ⇄ Octal']),
    t('unicode-escape', 'Unicode Escape Converter', 'encoding', 'Convert between text, \\u escapes and U+ code points.', 'unicode escape code points u+', ['Unicode Escape Converter', 'Text ⇄ Unicode Code Points']),
    t('base32', 'Base32 Encode / Decode', 'encoding', 'RFC 4648 Base32, as used for TOTP secrets.', 'base32 rfc4648 totp secret'),
    t('rot13', 'ROT13', 'encoding', 'Rotate letters by 13 (or any amount) — reversible.', 'caesar cipher rot'),
    t('morse', 'Morse Code Translator', 'encoding', 'Translate text to Morse code and back.', 'morse code dots dashes'),
    t('unicode-inspector', 'Unicode Character Inspector', 'encoding', 'Code point, category, escapes and UTF-8/16 bytes of every character.', 'unicode inspect emoji code point utf-16'),
    t('image-base64', 'Image to Base64', 'encoding', 'Turn an image into a Base64 data URI for CSS or HTML.', 'image data uri embed'),

    /* ---- JSON, YAML & XML (9) ---- */
    t('json-studio', 'JSON Studio', 'json-yaml-xml', 'Format, minify, validate, sort keys and explore JSON as a tree.',
      'json formatter beautify minify validate viewer tree lint pretty print sort keys',
      ['JSON Studio', 'JSON Formatter', 'JSON Minifier', 'JSON Validator', 'JSON Viewer', 'JSON Sort Keys'], true),
    t('json-diff', 'JSON Diff', 'json-yaml-xml', 'Compare two JSON documents, ignoring key order.', 'json compare diff'),
    t('json-schema', 'JSON Schema Generator', 'json-yaml-xml', 'Infer a JSON Schema from sample data.', 'json schema infer'),
    t('json-flatten', 'JSON Flatten / Unflatten', 'json-yaml-xml', 'Nested objects to dot-path keys and back.', 'flatten unflatten dot path', ['JSON Flatten', 'JSON Unflatten']),
    t('json-escape', 'JSON Escape / Unescape', 'json-yaml-xml', 'Turn text into a JSON string literal and back.', 'json string escape stringify', ['JSON Escape', 'JSON Unescape']),
    t('jsonpath', 'JSONPath Tester', 'json-yaml-xml', 'Query JSON with JSONPath expressions and filters.', 'jsonpath query'),
    t('json-to-ts', 'JSON to TypeScript', 'json-yaml-xml', 'Generate TypeScript interfaces from a JSON sample.', 'typescript interface types'),
    t('yaml-json', 'YAML Formatter & Converter', 'json-yaml-xml', 'Validate and format YAML, and convert YAML ⇄ JSON.', 'yaml yml json convert format', ['YAML Formatter', 'YAML ⇄ JSON']),
    t('xml-formatter', 'XML Formatter & Validator', 'json-yaml-xml', 'Pretty-print, minify and check XML is well-formed.', 'xml beautify minify validate', ['XML Formatter', 'XML Validator']),

    /* ---- Web, URL & HTTP (13) ---- */
    t('url-parser', 'URL Parser', 'web-http', 'Split a URL into its parts and decode every query parameter.', 'url parse query string params', ['URL Parser', 'Query String Parser']),
    t('query-builder', 'Query String Builder', 'web-http', 'Build a correctly encoded query string from key–value pairs.', 'query string build params'),
    t('url-cleaner', 'URL Cleaner', 'web-http', 'Strip UTM and other tracking parameters from links.', 'utm tracking clean link fbclid gclid', ['URL Cleaner', 'UTM Cleaner']),
    t('utm-builder', 'UTM Link Builder', 'web-http', 'Build campaign URLs with UTM parameters.', 'utm campaign marketing link'),
    t('http-client', 'HTTP Client', 'web-http', 'Send HTTP requests from the browser (needs a connection).', 'rest api request postman'),
    t('curl-converter', 'cURL Converter', 'web-http', 'Turn a cURL command into fetch, Axios, Python or Go code.', 'curl convert code'),
    t('request-codegen', 'Request Code Generator', 'web-http', 'Build a request in a form and get cURL, fetch, Axios or HTTPie.', 'curl fetch axios httpie generate',
      ['cURL Generator', 'fetch() Code Generator', 'Axios Code Generator', 'HTTPie Command Generator']),
    t('http-status', 'HTTP Status Codes', 'web-http', 'Every status code with its meaning and when to use it.', 'status codes 404 500 reference'),
    t('http-headers', 'HTTP Headers Reference', 'web-http', 'What common request and response headers do.', 'headers reference cors cache'),
    t('mime-lookup', 'MIME Type Lookup', 'web-http', 'Find a MIME type by extension, or the reverse.', 'mime content-type extension'),
    t('user-agent', 'User-Agent Inspector', 'web-http', 'Parse a user-agent into browser, engine, OS and device.', 'user agent ua parse'),
    t('browser-info', 'Browser Info', 'web-http', 'Screen, features and capabilities of this browser.', 'browser screen viewport features'),
    t('keyboard-inspector', 'Keyboard Inspector', 'web-http', 'See key, code and modifiers for any key press.', 'keycode keyboard event'),

    /* ---- Security, Keys & IDs (7) ---- */
    t('jwt-decoder', 'JWT Decoder', 'security', 'Read JWT headers and claims and verify HMAC signatures.', 'jwt decode token verify'),
    t('jwt-generator', 'JWT Generator / Signer', 'security', 'Sign JWTs with HMAC, RSA or ECDSA keys.', 'jwt sign create token'),
    t('hash-generator', 'Hash Generator', 'security', 'SHA-1/256/384/512 and HMAC of text or files, for checksums.', 'sha256 hash hmac checksum file md5', ['Hash Generator', 'File Hash / Checksum']),
    t('random-secret', 'Random String & Secret Key', 'security', 'Random strings and 256-bit secrets from a secure source.', 'random password secret key generator', ['Random String Generator', 'Secret Key Generator']),
    t('totp', '2FA Code Generator (TOTP)', 'security', 'Live authenticator codes and setup QR codes.', 'totp 2fa otp authenticator'),
    t('key-generator', 'Key Pair Generator', 'security', 'RSA, Ed25519 and ECDSA keys in PEM or OpenSSH format.', 'ssh rsa ed25519 ecdsa pem keypair', ['Key Pair Generator', 'SSH Key Generator', 'RSA Key Generator']),
    t('id-generator', 'UUID & Nano ID Generator', 'security', 'UUID v4, time-ordered v7 and short URL-safe Nano IDs.', 'uuid guid nanoid unique id', ['UUID Generator', 'Nano ID Generator']),

    /* ---- Design & UI (10) ---- */
    t('color-picker', 'Color Converter', 'design-ui', 'Pick and convert HEX, RGB, HSL, HSV and OKLCH.', 'color colour hex rgb hsl oklch picker', ['Color Picker']),
    t('contrast-checker', 'Contrast Checker', 'design-ui', 'WCAG contrast ratio and pass/fail for text sizes.', 'wcag accessibility a11y contrast'),
    t('css-clamp', 'CSS clamp() Generator', 'design-ui', 'Fluid sizes that scale between two viewport widths.', 'clamp fluid typography responsive'),
    t('css-units', 'CSS Unit Converter', 'design-ui', 'Convert px, rem, em, vw, vh, vmin and vmax.', 'px rem em vw vh units', ['px ⇄ rem / em Converter', 'Viewport Unit Calculator']),
    t('grid-calculator', '8px Grid Calculator', 'design-ui', 'Snap sizes and spacing to a grid.', 'spacing grid 8pt'),
    t('golden-ratio', 'Golden Ratio Calculator', 'design-ui', 'Split sizes by φ and build a type scale.', 'golden ratio phi type scale'),
    t('icon-generator', 'Favicon & App Icon Generator', 'design-ui', 'Favicons and iOS/Android icon sets from one image or letter.', 'favicon app icon ios android', ['Favicon Generator', 'App Icon Generator']),
    t('sprite-sheet', 'Image Sprite Sheet Generator', 'design-ui', 'Pack images into one PNG with CSS and JSON coordinates.', 'sprite css atlas'),
    t('placeholder-image', 'Placeholder Image Generator', 'design-ui', 'Dummy images in any size and format.', 'placeholder dummy image'),
    t('og-image', 'Open Graph Image', 'design-ui', '1200×630 link-preview images for sharing.', 'og image social preview', ['Open Graph Image (1200×630)']),

    /* ---- System, Network & Time (10) ---- */
    t('timestamp', 'Timestamp Converter', 'system-network', 'Unix time, ISO 8601 and time zones — with the live current time.', 'unix epoch time date iso', ['Timestamp Converter', 'Unix Timestamp']),
    t('cron', 'Cron Expression Helper', 'system-network', 'Explain cron schedules in plain words and preview the next runs.', 'cron schedule crontab'),
    t('subnet', 'Subnet / CIDR Calculator', 'system-network', 'Network, broadcast, host range and mask — and split into subnets.', 'cidr subnet ipv4 mask', ['Subnet / CIDR Calculator', 'Subnet Splitter']),
    t('ip-range-cidr', 'IP Range to CIDR', 'system-network', 'Smallest set of CIDR blocks covering an IP range.', 'ip range cidr'),
    t('ipv6', 'IPv6 Calculator', 'system-network', 'Compress, expand and analyse IPv6 addresses.', 'ipv6 address'),
    t('ip-converter', 'IP Address Converter', 'system-network', 'IPv4 as integer, hex, binary and mapped IPv6.', 'ip integer hex convert'),
    t('chmod', 'chmod Calculator', 'system-network', 'Unix permissions as checkboxes, octal, symbolic and umask.', 'chmod permissions unix octal'),
    t('number-base', 'Number Base Converter', 'system-network', 'Convert numbers between any bases from 2 to 36.', 'binary hex octal decimal radix'),
    t('ascii-table', 'ASCII Table', 'system-network', 'All 128 ASCII characters in decimal, hex, octal and binary.', 'ascii chart reference'),
    t('hex-viewer', 'Hex Viewer', 'system-network', 'Raw file bytes in hex and ASCII, with search.', 'hexdump binary file bytes'),

    /* ---- SQL & Mock Data (4) ---- */
    t('sql-formatter', 'SQL Formatter', 'sql-mock', 'Format or minify SQL for Postgres, MySQL, SQL Server and more.', 'sql beautify minify', ['SQL Formatter', 'SQL Minifier']),
    t('sql-insert', 'SQL INSERT Generator', 'sql-mock', 'INSERT and CREATE TABLE statements from CSV, JSON or a form.', 'csv json sql insert create table', ['CSV to SQL INSERT', 'JSON to SQL INSERT', 'SQL INSERT Generator']),
    t('sql-in-clause', 'SQL IN Clause Generator', 'sql-mock', 'Turn a list of values into a quoted IN (…) clause.', 'sql in list'),
    t('mock-data', 'Mock Data Generator', 'sql-mock', 'Realistic test data as JSON, CSV, SQL or TypeScript.', 'fake data faker test fixtures', ['Mock Data Generator', 'Mock JSON Generator', 'Mock CSV Generator']),

    /* ---- Frontend Code (5) ---- */
    t('html-formatter', 'HTML Formatter & Minifier', 'frontend', 'Indent HTML consistently, or strip whitespace and comments.', 'html beautify minify', ['HTML Formatter', 'HTML Minifier']),
    t('css-formatter', 'CSS Formatter & Minifier', 'frontend', 'Format CSS rules and media queries, or minify safely.', 'css beautify minify', ['CSS Formatter', 'CSS Minifier']),
    t('code-playground', 'Code Playground', 'frontend', 'Run HTML, CSS and JavaScript in a sandbox with a console.', 'html css js playground sandbox', ['HTML / CSS / JS Playground', 'CSS Playground', 'JavaScript Playground']),
    t('code-to-image', 'Code to Image', 'frontend', 'Syntax-highlighted code screenshots for docs and slides.', 'code screenshot image'),
    t('html-to-pdf', 'HTML to PDF', 'frontend', 'Print sanitised HTML to a PDF.', 'html pdf print'),

    /* ---- Git & Versioning (6) ---- */
    t('git-reference', 'Git Command Reference', 'git', 'Everyday git commands and "how do I undo…" recipes.', 'git cheatsheet undo'),
    t('gitignore', '.gitignore Generator', 'git', 'Combine templates for languages, frameworks and editors.', 'gitignore ignore'),
    t('commit-builder', 'Conventional Commit Builder', 'git', 'Commit messages with type, scope and breaking changes.', 'conventional commits message'),
    t('branch-name', 'Git Branch Name Generator', 'git', 'Clean branch names from a ticket ID and description.', 'branch naming'),
    t('semver', 'SemVer Calculator', 'git', 'Parse, compare and bump versions, and test npm ranges.', 'semver version npm range', ['SemVer Calculator', 'SemVer Parser']),
    t('github-url', 'GitHub URL Parser', 'git', 'Owner, repo, branch, path and raw/download links from any GitHub URL.', 'github url raw')
  ];

  /* Featured: the 3 tools each category leads with (shown as cards and in the sidebar). */
  var FEATURED = {
    'text-regex': ['regex-tester', 'diff-checker', 'case-converter'],
    'encoding': ['base64', 'url-codec', 'text-bytes'],
    'json-yaml-xml': ['json-studio', 'yaml-json', 'jsonpath'],
    'web-http': ['url-parser', 'http-client', 'curl-converter'],
    'security': ['jwt-decoder', 'hash-generator', 'id-generator'],
    'design-ui': ['color-picker', 'contrast-checker', 'css-units'],
    'system-network': ['timestamp', 'cron', 'subnet'],
    'sql-mock': ['sql-formatter', 'sql-insert', 'mock-data'],
    'frontend': ['code-playground', 'html-formatter', 'css-formatter'],
    'git': ['commit-builder', 'gitignore', 'semver']
  };

  /* Commonly used: a curated order (not usage data — nothing is tracked). Unlisted tools follow. */
  var COMMON = ['json-studio', 'base64', 'regex-tester', 'timestamp', 'id-generator', 'jwt-decoder', 'url-codec', 'diff-checker',
    'case-converter', 'hash-generator', 'color-picker', 'sql-formatter', 'cron', 'url-parser', 'yaml-json', 'mock-data',
    'contrast-checker', 'url-cleaner', 'curl-converter', 'http-status', 'subnet', 'commit-builder', 'json-diff', 'css-units',
    'number-base', 'html-entities', 'jsonpath', 'json-to-ts', 'random-secret', 'request-codegen', 'semver', 'gitignore',
    'xml-formatter', 'sql-insert', 'text-bytes', 'code-playground', 'chmod', 'html-formatter', 'css-formatter', 'unicode-escape'];

  /* Works with: what each tool takes in (first tag is shown as its type label). */
  var WORKS = {
    'regex-tester': 'Text', 'regex-library': 'Text', 'regex-escape': 'Text', 'regex-splitter': 'Text', 'regex-extractor': 'Text',
    'diff-checker': 'Text', 'case-converter': 'Text', 'slug-generator': 'Text URL', 'whitespace-visualizer': 'Text',
    'base64': 'Text File', 'url-codec': 'URL Text', 'html-entities': 'HTML Text', 'text-bytes': 'Text', 'unicode-escape': 'Text',
    'base32': 'Text', 'rot13': 'Text', 'morse': 'Text', 'unicode-inspector': 'Text', 'image-base64': 'Image',
    'json-studio': 'JSON', 'json-diff': 'JSON', 'json-schema': 'JSON', 'json-flatten': 'JSON', 'json-escape': 'JSON Text',
    'jsonpath': 'JSON', 'json-to-ts': 'JSON', 'yaml-json': 'YAML JSON', 'xml-formatter': 'XML',
    'url-parser': 'URL', 'query-builder': 'URL', 'url-cleaner': 'URL', 'utm-builder': 'URL', 'http-client': 'HTTP',
    'curl-converter': 'HTTP', 'request-codegen': 'HTTP', 'http-status': 'HTTP', 'http-headers': 'HTTP', 'mime-lookup': 'File',
    'user-agent': 'Text', 'browser-info': 'Browser', 'keyboard-inspector': 'Browser',
    'jwt-decoder': 'Token', 'jwt-generator': 'Token JSON', 'hash-generator': 'Text File', 'random-secret': 'Key', 'totp': 'Token',
    'key-generator': 'Key', 'id-generator': 'Key',
    'color-picker': 'Color', 'contrast-checker': 'Color', 'css-clamp': 'CSS', 'css-units': 'CSS', 'grid-calculator': 'Number',
    'golden-ratio': 'Number', 'icon-generator': 'Image', 'sprite-sheet': 'Image', 'placeholder-image': 'Image', 'og-image': 'Image',
    'timestamp': 'Time', 'cron': 'Time', 'subnet': 'Network', 'ip-range-cidr': 'Network', 'ipv6': 'Network', 'ip-converter': 'Network',
    'chmod': 'Number', 'number-base': 'Number', 'ascii-table': 'Text', 'hex-viewer': 'File',
    'sql-formatter': 'SQL', 'sql-insert': 'SQL CSV JSON', 'sql-in-clause': 'SQL Text', 'mock-data': 'JSON CSV SQL',
    'html-formatter': 'HTML', 'css-formatter': 'CSS', 'code-playground': 'HTML CSS JS', 'code-to-image': 'Code', 'html-to-pdf': 'HTML',
    'git-reference': 'Git', 'gitignore': 'Git', 'commit-builder': 'Git', 'branch-name': 'Git', 'semver': 'Git', 'github-url': 'URL'
  };

  var catById = {};
  CATEGORIES.forEach(function (c, i) { c.n = i + 1; catById[c.id] = c; c.tools = []; });
  TOOLS.forEach(function (tool) {
    var c = catById[tool.cat];
    if (!c) throw new Error('Unknown category for ' + tool.id);
    c.tools.push(tool);
    tool.stage = c.stage;
    tool.works = (WORKS[tool.id] || 'Text').split(' ');
    var r = COMMON.indexOf(tool.id);
    tool.common = r === -1 ? 999 : r;
  });

  D88.categories = CATEGORIES;
  D88.tools = TOOLS;
  D88.cat = function (id) { return catById[id]; };
  D88.toolById = function (id) { for (var i = 0; i < TOOLS.length; i++) if (TOOLS[i].id === id) return TOOLS[i]; return null; };
  D88.toolPath = function (tool) { return 'tools/' + tool.cat + '/' + tool.id + '.js'; };
  /* Local libraries (in vendor/) a tool needs before it loads. All 83 tools are built. */
  var VENDOR = { 'diff-checker': ['diff.min.js'], 'jsonpath': ['jsonpath-plus.min.js'], 'yaml-json': ['js-yaml.min.js'],
    'sql-formatter': ['sql-formatter.min.js'], 'totp': ['qrcode.js'],
    'curl-converter': ['d88-httpgen.js'], 'request-codegen': ['d88-httpgen.js'],
    'jwt-decoder': ['d88-jwt.js'], 'jwt-generator': ['d88-jwt.js'],
    'color-picker': ['d88-color.js'], 'contrast-checker': ['d88-color.js'], 'og-image': ['d88-color.js'], 'placeholder-image': ['d88-color.js'] };
  TOOLS.forEach(function (tool) { tool.built = true; tool.vendor = VENDOR[tool.id] || []; });

  CATEGORIES.forEach(function (c) {
    c.featured = (FEATURED[c.id] || []).map(D88.toolById).filter(Boolean);
  });
  D88.originalCount = 134; // tools in the original list before duplicates were merged
})();
