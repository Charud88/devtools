/* HTTP Status Codes — every common code, what it means and when to use it. */
D88.defineTool('http-status', function (kit) {
  var h = kit.h, ui = kit.ui, esc = ui.esc;
  var C = [
    [100, 'Continue', 'The server got the request headers; the client should send the body.', 'Large uploads with Expect: 100-continue.'],
    [101, 'Switching Protocols', 'The server is switching protocols as asked in the Upgrade header.', 'WebSocket handshakes.'],
    [103, 'Early Hints', 'Preload hints sent before the final response.', 'Let browsers start fetching CSS/JS early.'],
    [200, 'OK', 'The request succeeded.', 'Default success for GET, and PUT/PATCH that return a body.'],
    [201, 'Created', 'A new resource was created.', 'POST that creates something; include a Location header.'],
    [202, 'Accepted', 'Accepted for processing, not finished yet.', 'Async jobs and queues; return a status URL.'],
    [203, 'Non-Authoritative Information', 'The response was modified by a proxy.', 'Rare; transforming proxies.'],
    [204, 'No Content', 'Success with no body.', 'DELETE, or PUT/PATCH that returns nothing.'],
    [205, 'Reset Content', 'Success; the client should reset its view.', 'Clearing a form after submit.'],
    [206, 'Partial Content', 'Only part of the resource, as asked by Range.', 'Resumable downloads, video seeking.'],
    [207, 'Multi-Status', 'Several status codes for several operations (WebDAV).', 'Batch operations.'],
    [300, 'Multiple Choices', 'Several representations are available.', 'Rarely used.'],
    [301, 'Moved Permanently', 'The resource has a new permanent URL.', 'Permanent redirects; clients may change POST to GET.'],
    [302, 'Found', 'Temporarily at another URL.', 'Temporary redirects (prefer 303 or 307 for clarity).'],
    [303, 'See Other', 'See another URL with GET.', 'Redirect after a POST form submission.'],
    [304, 'Not Modified', 'The cached copy is still valid.', 'Conditional GET with ETag or If-Modified-Since.'],
    [307, 'Temporary Redirect', 'Temporarily elsewhere; keep the same method.', 'Temporary redirect that must keep POST.'],
    [308, 'Permanent Redirect', 'Permanently elsewhere; keep the same method.', 'Permanent redirect for APIs.'],
    [400, 'Bad Request', 'The request is malformed or invalid.', 'Validation errors, bad JSON.'],
    [401, 'Unauthorized', 'Authentication is missing or invalid.', 'No or expired token; include WWW-Authenticate.'],
    [402, 'Payment Required', 'Reserved; sometimes used for billing limits.', 'Plan or quota exhausted.'],
    [403, 'Forbidden', 'Authenticated, but not allowed.', 'Valid user without permission.'],
    [404, 'Not Found', 'No resource at this URL.', 'Unknown IDs; also to hide existence from unauthorised users.'],
    [405, 'Method Not Allowed', 'The method is not supported here.', 'POST to a read-only endpoint; include Allow.'],
    [406, 'Not Acceptable', 'Cannot produce a format the client accepts.', 'Accept header mismatch.'],
    [407, 'Proxy Authentication Required', 'The proxy needs credentials.', 'Corporate proxies.'],
    [408, 'Request Timeout', 'The client took too long to send the request.', 'Slow or stalled uploads.'],
    [409, 'Conflict', 'Conflicts with the current state.', 'Duplicate keys, version conflicts.'],
    [410, 'Gone', 'Permanently removed, with no forwarding address.', 'Deleted content, retired API versions.'],
    [411, 'Length Required', 'Content-Length header is required.', 'Servers that refuse chunked bodies.'],
    [412, 'Precondition Failed', 'An If-* precondition was false.', 'Optimistic locking with If-Match.'],
    [413, 'Content Too Large', 'The body is larger than allowed.', 'Upload size limits.'],
    [414, 'URI Too Long', 'The URL is longer than the server allows.', 'Huge query strings — use POST.'],
    [415, 'Unsupported Media Type', 'The body format is not supported.', 'Wrong Content-Type.'],
    [416, 'Range Not Satisfiable', 'The requested range cannot be served.', 'Range beyond file size.'],
    [417, 'Expectation Failed', 'The Expect header cannot be met.', 'Rare.'],
    [418, "I'm a teapot", 'An April Fools’ joke from RFC 2324.', 'Easter eggs only.'],
    [421, 'Misdirected Request', 'Sent to a server that cannot answer for this host.', 'HTTP/2 connection reuse issues.'],
    [422, 'Unprocessable Content', 'Well-formed, but semantically invalid.', 'Field-level validation errors in APIs.'],
    [423, 'Locked', 'The resource is locked (WebDAV).', 'Locked files or records.'],
    [424, 'Failed Dependency', 'Failed because another request failed.', 'Batch operations.'],
    [425, 'Too Early', 'Risky to process a possibly replayed request.', 'TLS 0-RTT early data.'],
    [426, 'Upgrade Required', 'Switch to a different protocol.', 'Forcing TLS or a newer protocol.'],
    [428, 'Precondition Required', 'A conditional request is required.', 'Force If-Match to prevent lost updates.'],
    [429, 'Too Many Requests', 'Rate limit exceeded.', 'Throttling; include Retry-After.'],
    [431, 'Request Header Fields Too Large', 'Headers are too big.', 'Oversized cookies.'],
    [451, 'Unavailable For Legal Reasons', 'Blocked for legal reasons.', 'Court orders, geo restrictions.'],
    [500, 'Internal Server Error', 'Unexpected server failure.', 'Unhandled exceptions.'],
    [501, 'Not Implemented', 'The server does not support this functionality.', 'Unknown methods, unfinished features.'],
    [502, 'Bad Gateway', 'An upstream server returned an invalid response.', 'Proxy or load balancer cannot reach the app.'],
    [503, 'Service Unavailable', 'Temporarily overloaded or down.', 'Maintenance; include Retry-After.'],
    [504, 'Gateway Timeout', 'An upstream server did not answer in time.', 'Slow backends behind a proxy.'],
    [505, 'HTTP Version Not Supported', 'The HTTP version is not supported.', 'Rare.'],
    [507, 'Insufficient Storage', 'The server cannot store the representation.', 'Disk full (WebDAV).'],
    [508, 'Loop Detected', 'Infinite loop while processing (WebDAV).', 'Rare.'],
    [511, 'Network Authentication Required', 'Sign in to the network first.', 'Captive portals (hotel, airport Wi-Fi).']
  ];
  var CLS = { 1: 'Informational', 2: 'Success', 3: 'Redirection', 4: 'Client error', 5: 'Server error' };
  var q = '', cls = 'all';
  var filter = kit.field({ placeholder: 'Search — 404, timeout, redirect, rate limit…', width: '360px', onInput: function (v) { q = v.toLowerCase(); draw(); } });
  var seg = kit.seg([{ value: 'all', label: 'All' }].concat([1, 2, 3, 4, 5].map(function (n) { return { value: String(n), label: n + 'xx ' + CLS[n] }; })), 'all', function (v) { cls = v; draw(); }, 'Class');
  kit.add(kit.toolbar(filter), kit.row(seg));
  var out = kit.outPane('Status codes', { minHeight: 400 });
  kit.add(out);
  filter.input.focus();
  function draw() {
    var list = C.filter(function (c) { return (cls === 'all' || String(c[0])[0] === cls) && (!q || (c.join(' ')).toLowerCase().indexOf(q) !== -1); });
    out.html(list.length ? '<table class="tbl"><thead><tr><th>Code</th><th>Name</th><th>Meaning</th><th>Typical use</th></tr></thead><tbody>' + list.map(function (c) {
      var col = { 1: 'var(--text-3)', 2: 'var(--success)', 3: 'var(--d88-teal-700)', 4: 'var(--accent-text)', 5: 'var(--danger)' }[String(c[0])[0]];
      return '<tr><td style="color:' + col + ';font-weight:500">' + c[0] + '</td><td class="txt"><strong>' + esc(c[1]) + '</strong></td><td class="txt">' + esc(c[2]) + '</td><td class="txt muted">' + esc(c[3]) + '</td></tr>';
    }).join('') + '</tbody></table>' : '<span class="placeholder">No status codes match.</span>');
    out.setStatus(list.length + ' codes');
  }
  draw();
});
