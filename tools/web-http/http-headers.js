/* HTTP Headers Reference — what common request and response headers do. */
D88.defineTool('http-headers', function (kit) {
  var esc = kit.ui.esc;
  var H = [
    ['Accept', 'Request', 'Content', 'Formats the client can handle.', 'Accept: application/json'],
    ['Accept-Encoding', 'Request', 'Content', 'Compression the client supports.', 'Accept-Encoding: gzip, br'],
    ['Accept-Language', 'Request', 'Content', 'Preferred human languages.', 'Accept-Language: en-IN, en;q=0.9'],
    ['Authorization', 'Request', 'Auth', 'Credentials for the request.', 'Authorization: Bearer eyJhbGci…'],
    ['Cache-Control', 'Both', 'Caching', 'Caching rules for browsers, proxies and CDNs.', 'Cache-Control: public, max-age=31536000, immutable'],
    ['Connection', 'Both', 'Connection', 'Whether to keep the connection open (HTTP/1.1).', 'Connection: keep-alive'],
    ['Content-Disposition', 'Response', 'Content', 'Show inline or download as a file.', 'Content-Disposition: attachment; filename="report.csv"'],
    ['Content-Encoding', 'Response', 'Content', 'Compression applied to the body.', 'Content-Encoding: br'],
    ['Content-Length', 'Both', 'Content', 'Body size in bytes.', 'Content-Length: 348'],
    ['Content-Security-Policy', 'Response', 'Security', 'Which sources may load scripts, styles, images…', "Content-Security-Policy: default-src 'self'"],
    ['Content-Type', 'Both', 'Content', 'Media type of the body.', 'Content-Type: application/json; charset=utf-8'],
    ['Cookie', 'Request', 'State', 'Cookies previously set by the server.', 'Cookie: session=abc123'],
    ['Cross-Origin-Opener-Policy', 'Response', 'Security', 'Isolate the window from cross-origin popups.', 'Cross-Origin-Opener-Policy: same-origin'],
    ['Cross-Origin-Resource-Policy', 'Response', 'Security', 'Who may embed this resource.', 'Cross-Origin-Resource-Policy: same-site'],
    ['Access-Control-Allow-Origin', 'Response', 'CORS', 'Which origins may read the response.', 'Access-Control-Allow-Origin: https://app.digit88.com'],
    ['Access-Control-Allow-Methods', 'Response', 'CORS', 'Methods allowed in cross-origin requests.', 'Access-Control-Allow-Methods: GET, POST, PATCH'],
    ['Access-Control-Allow-Headers', 'Response', 'CORS', 'Request headers allowed cross-origin.', 'Access-Control-Allow-Headers: Authorization, Content-Type'],
    ['Access-Control-Allow-Credentials', 'Response', 'CORS', 'Allow cookies/auth on cross-origin requests.', 'Access-Control-Allow-Credentials: true'],
    ['Access-Control-Expose-Headers', 'Response', 'CORS', 'Response headers the page may read.', 'Access-Control-Expose-Headers: X-Request-Id'],
    ['Access-Control-Max-Age', 'Response', 'CORS', 'How long a preflight result is cached.', 'Access-Control-Max-Age: 600'],
    ['Origin', 'Request', 'CORS', 'Where a cross-origin request came from.', 'Origin: https://app.digit88.com'],
    ['ETag', 'Response', 'Caching', 'Version identifier for conditional requests.', 'ETag: "33a64df5"'],
    ['If-None-Match', 'Request', 'Caching', 'Return 304 if the ETag still matches.', 'If-None-Match: "33a64df5"'],
    ['If-Match', 'Request', 'Caching', 'Only update if the ETag matches (optimistic locking).', 'If-Match: "33a64df5"'],
    ['If-Modified-Since', 'Request', 'Caching', 'Return 304 if unchanged since this date.', 'If-Modified-Since: Wed, 03 Dec 2026 10:00:00 GMT'],
    ['Last-Modified', 'Response', 'Caching', 'When the resource last changed.', 'Last-Modified: Wed, 03 Dec 2026 10:00:00 GMT'],
    ['Expires', 'Response', 'Caching', 'Old-style absolute expiry (Cache-Control wins).', 'Expires: Thu, 04 Dec 2026 10:00:00 GMT'],
    ['Vary', 'Response', 'Caching', 'Which request headers change the response.', 'Vary: Accept-Encoding, Origin'],
    ['Age', 'Response', 'Caching', 'Seconds the response has been in a cache.', 'Age: 120'],
    ['Host', 'Request', 'Routing', 'Domain (and port) being requested.', 'Host: api.digit88.com'],
    ['Location', 'Response', 'Routing', 'Redirect target, or URL of a created resource.', 'Location: /v2/orders/42'],
    ['Referer', 'Request', 'Routing', 'The page that linked here.', 'Referer: https://digit88.com/'],
    ['Referrer-Policy', 'Response', 'Security', 'How much of the referrer to send.', 'Referrer-Policy: strict-origin-when-cross-origin'],
    ['Retry-After', 'Response', 'Rate limiting', 'When to try again (429/503).', 'Retry-After: 30'],
    ['RateLimit-Limit', 'Response', 'Rate limiting', 'Requests allowed in the window (IETF draft; often X-RateLimit-Limit).', 'RateLimit-Limit: 1200'],
    ['RateLimit-Remaining', 'Response', 'Rate limiting', 'Requests left in the window.', 'RateLimit-Remaining: 1185'],
    ['Range', 'Request', 'Content', 'Ask for part of a resource.', 'Range: bytes=0-1023'],
    ['Server', 'Response', 'Info', 'Server software (often hidden for security).', 'Server: nginx'],
    ['Set-Cookie', 'Response', 'State', 'Store a cookie on the client.', 'Set-Cookie: session=abc; HttpOnly; Secure; SameSite=Lax'],
    ['Strict-Transport-Security', 'Response', 'Security', 'Always use HTTPS for this domain (HSTS).', 'Strict-Transport-Security: max-age=63072000; includeSubDomains; preload'],
    ['Transfer-Encoding', 'Response', 'Connection', 'How the body is framed (HTTP/1.1).', 'Transfer-Encoding: chunked'],
    ['Upgrade', 'Request', 'Connection', 'Switch protocol on this connection.', 'Upgrade: websocket'],
    ['User-Agent', 'Request', 'Info', 'Client software identification.', 'User-Agent: Mozilla/5.0 …'],
    ['WWW-Authenticate', 'Response', 'Auth', 'How to authenticate (with 401).', 'WWW-Authenticate: Bearer realm="api"'],
    ['X-Content-Type-Options', 'Response', 'Security', 'Stop MIME sniffing.', 'X-Content-Type-Options: nosniff'],
    ['X-Frame-Options', 'Response', 'Security', 'Old clickjacking defence (use CSP frame-ancestors).', 'X-Frame-Options: DENY'],
    ['Permissions-Policy', 'Response', 'Security', 'Which browser features the page may use.', 'Permissions-Policy: camera=(), geolocation=()'],
    ['X-Forwarded-For', 'Request', 'Routing', 'Original client IP behind proxies (standard: Forwarded).', 'X-Forwarded-For: 203.0.113.7'],
    ['X-Request-Id', 'Both', 'Info', 'Correlation ID for tracing (convention).', 'X-Request-Id: 7f3c9a…'],
    ['Idempotency-Key', 'Request', 'Info', 'Make a retried POST safe (draft standard).', 'Idempotency-Key: 4f9c-…'],
    ['Content-Language', 'Response', 'Content', 'Language of the body.', 'Content-Language: en-IN'],
    ['Link', 'Response', 'Content', 'Related resources — pagination, preload.', 'Link: </v2/orders?page=2>; rel="next"']
  ];
  var q = '', dir = 'all';
  var filter = kit.field({ placeholder: 'Search headers — cache, cors, cookie…', width: '320px', onInput: function (v) { q = v.toLowerCase(); draw(); } });
  var seg = kit.seg([{ value: 'all', label: 'All' }, { value: 'Request', label: 'Request' }, { value: 'Response', label: 'Response' }], 'all', function (v) { dir = v; draw(); }, 'Direction');
  kit.add(kit.toolbar(filter, seg));
  var out = kit.outPane('Headers', { minHeight: 400 });
  kit.add(out);
  filter.input.focus();
  function draw() {
    var list = H.filter(function (x) { return (dir === 'all' || x[1] === dir || x[1] === 'Both') && (!q || x.join(' ').toLowerCase().indexOf(q) !== -1); })
      .sort(function (a, b) { return a[2].localeCompare(b[2]) || a[0].localeCompare(b[0]); });
    out.html('<table class="tbl"><thead><tr><th>Header</th><th>Sent in</th><th>Group</th><th>What it does</th><th>Example</th></tr></thead><tbody>' + list.map(function (x) {
      return '<tr><td><strong>' + esc(x[0]) + '</strong></td><td class="txt">' + x[1] + '</td><td class="txt">' + x[2] + '</td><td class="txt">' + esc(x[3]) + '</td><td>' + esc(x[4]) + '</td></tr>';
    }).join('') + '</tbody></table>');
    out.setStatus(list.length + ' headers');
  }
  draw();
});
