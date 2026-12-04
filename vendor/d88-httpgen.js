/* Digit88 DevTools — shared HTTP request helpers (written for this project, not third-party).
   D88.httpgen.parseCurl(cmd) → { method, url, headers: [[k,v]], body, user, insecure, compressed }
   D88.httpgen.generate(req, lang) → code string for: curl, fetch, axios, httpie, python, go, node, php */
(function () {
  window.D88 = window.D88 || {};

  /* Shell-like tokenizer: quotes, escapes and line continuations */
  function tokenize(s) {
    s = s.replace(/\\\r?\n/g, ' ').replace(/\^\r?\n/g, ' ');
    var out = [], cur = '', i = 0, q = null, has = false;
    while (i < s.length) {
      var c = s[i];
      if (q === "'") { if (c === "'") q = null; else cur += c; i++; continue; }
      if (q === '"') {
        if (c === '"') q = null;
        else if (c === '\\' && i + 1 < s.length && '"\\$`'.indexOf(s[i + 1]) !== -1) { cur += s[i + 1]; i++; }
        else cur += c;
        i++; continue;
      }
      if (c === '$' && s[i + 1] === "'") { // $'...' ANSI-C quoting
        i += 2; has = true;
        while (i < s.length && s[i] !== "'") {
          if (s[i] === '\\' && i + 1 < s.length) { var n = s[i + 1]; cur += n === 'n' ? '\n' : n === 't' ? '\t' : n === 'r' ? '\r' : n; i += 2; }
          else cur += s[i++];
        }
        i++; continue;
      }
      if (c === "'" || c === '"') { q = c; has = true; i++; continue; }
      if (c === '\\' && i + 1 < s.length) { cur += s[i + 1]; has = true; i += 2; continue; }
      if (/\s/.test(c)) { if (cur || has) { out.push(cur); cur = ''; has = false; } i++; continue; }
      cur += c; has = true; i++;
    }
    if (q) throw new Error('Unclosed ' + (q === '"' ? 'double' : 'single') + ' quote');
    if (cur || has) out.push(cur);
    return out;
  }

  function parseCurl(cmd) {
    var t = tokenize(cmd.trim());
    if (!t.length || !/^curl(\.exe)?$/i.test(t[0])) throw new Error('The command should start with “curl”');
    var req = { method: null, url: '', headers: [], body: null, user: null, insecure: false, compressed: false, form: [] }, data = [], get = false;
    for (var i = 1; i < t.length; i++) {
      var a = t[i], v = function () { if (i + 1 >= t.length) throw new Error(a + ' needs a value'); return t[++i]; };
      var m = /^(--[a-z-]+)=(.*)$/.exec(a); if (m) { t.splice(i + 1, 0, m[2]); a = m[1]; }
      switch (a) {
        case '-X': case '--request': req.method = v().toUpperCase(); break;
        case '-H': case '--header': var hv = v(), ci = hv.indexOf(':'); if (ci > 0) req.headers.push([hv.slice(0, ci).trim(), hv.slice(ci + 1).trim()]); break;
        case '-d': case '--data': case '--data-raw': case '--data-ascii': case '--data-binary': data.push(v()); break;
        case '--data-urlencode': var du = v(), ei = du.indexOf('='); data.push(ei > 0 ? du.slice(0, ei + 1) + encodeURIComponent(du.slice(ei + 1)) : encodeURIComponent(du)); break;
        case '--json': data.push(v()); req.headers.push(['Content-Type', 'application/json']); req.headers.push(['Accept', 'application/json']); break;
        case '-F': case '--form': req.form.push(v()); break;
        case '-u': case '--user': req.user = v(); break;
        case '-A': case '--user-agent': req.headers.push(['User-Agent', v()]); break;
        case '-e': case '--referer': req.headers.push(['Referer', v()]); break;
        case '-b': case '--cookie': req.headers.push(['Cookie', v()]); break;
        case '-G': case '--get': get = true; break;
        case '-I': case '--head': req.method = 'HEAD'; break;
        case '-k': case '--insecure': req.insecure = true; break;
        case '--compressed': req.compressed = true; break;
        case '--url': req.url = v(); break;
        case '-o': case '--output': case '-m': case '--max-time': case '--connect-timeout': case '-w': case '--write-out': case '--retry': case '-x': case '--proxy': v(); break;
        default:
          if (a[0] === '-') break; // flags without values (-s, -v, -L, -i …)
          if (!req.url) req.url = a;
      }
    }
    if (!req.url) throw new Error('No URL found in the command');
    if (!/^[a-z]+:\/\//i.test(req.url)) req.url = 'http://' + req.url;
    if (data.length) {
      if (get) { req.url += (req.url.indexOf('?') === -1 ? '?' : '&') + data.join('&'); }
      else { req.body = data.join('&'); if (!req.headers.some(function (h) { return /^content-type$/i.test(h[0]); })) req.headers.push(['Content-Type', 'application/x-www-form-urlencoded']); }
    }
    req.method = req.method || (req.body || req.form.length ? 'POST' : 'GET');
    return req;
  }

  function sq(s) { return "'" + String(s).replace(/'/g, "'\\''") + "'"; }
  function js(s) { return JSON.stringify(s); }
  function py(s) { return JSON.stringify(s); }
  function isJson(req) { return req.body && req.headers.some(function (h) { return /^content-type$/i.test(h[0]) && /json/i.test(h[1]); }); }
  function jsonBody(req) { try { return JSON.parse(req.body); } catch (e) { return null; } }
  function indent(s, n) { return s.split('\n').join('\n' + ' '.repeat(n)); }
  function authHeader(req) { return req.user ? [['Authorization', 'Basic ' + btoa(req.user)]] : []; }

  var GEN = {
    curl: function (r) {
      var p = ['curl'];
      if (r.method !== 'GET' || (r.method === 'GET' && r.body)) p.push('-X ' + r.method);
      p.push(sq(r.url));
      r.headers.forEach(function (h) { p.push('-H ' + sq(h[0] + ': ' + h[1])); });
      if (r.user) p.push('-u ' + sq(r.user));
      if (r.body) p.push('--data-raw ' + sq(r.body));
      r.form.forEach(function (f) { p.push('-F ' + sq(f)); });
      if (r.insecure) p.push('--insecure');
      if (r.compressed) p.push('--compressed');
      return p.join(' \\\n  ');
    },
    fetch: function (r) {
      var hs = r.headers.concat(authHeader(r)), o = ['  method: ' + js(r.method)];
      if (hs.length) o.push('  headers: {\n' + hs.map(function (h) { return '    ' + js(h[0]) + ': ' + js(h[1]); }).join(',\n') + '\n  }');
      var jb = isJson(r) && jsonBody(r);
      if (r.body) o.push('  body: ' + (jb ? 'JSON.stringify(' + indent(JSON.stringify(jb, null, 2), 2) + ')' : js(r.body)));
      if (r.form.length) o.push('  body: form');
      var pre = r.form.length ? 'const form = new FormData();\n' + r.form.map(function (f) { var i = f.indexOf('='); return 'form.append(' + js(f.slice(0, i)) + ', ' + js(f.slice(i + 1).replace(/^@/, '/* file: */ ')) + ');'; }).join('\n') + '\n\n' : '';
      return pre + 'const response = await fetch(' + js(r.url) + ', {\n' + o.join(',\n') + '\n});\n\nconst data = await response.' + (jb || /json/i.test(JSON.stringify(r.headers)) ? 'json' : 'text') + '();\nconsole.log(response.status, data);';
    },
    axios: function (r) {
      var o = ['  method: ' + js(r.method.toLowerCase()), '  url: ' + js(r.url)];
      if (r.headers.length) o.push('  headers: {\n' + r.headers.map(function (h) { return '    ' + js(h[0]) + ': ' + js(h[1]); }).join(',\n') + '\n  }');
      if (r.user) { var i = r.user.indexOf(':'); o.push('  auth: { username: ' + js(r.user.slice(0, i)) + ', password: ' + js(r.user.slice(i + 1)) + ' }'); }
      var jb = isJson(r) && jsonBody(r);
      if (r.body) o.push('  data: ' + (jb ? indent(JSON.stringify(jb, null, 2), 2) : js(r.body)));
      return "import axios from 'axios';\n\nconst response = await axios({\n" + o.join(',\n') + '\n});\n\nconsole.log(response.status, response.data);';
    },
    httpie: function (r) {
      var jb = isJson(r) && jsonBody(r), p = ['http'];
      if (r.form.length) p.push('--form');
      p.push(r.method, sq(r.url));
      r.headers.filter(function (h) { return !(jb && /^(content-type|accept)$/i.test(h[0])); }).forEach(function (h) { p.push(sq(h[0] + ':' + h[1])); });
      if (r.user) p.push('-a ' + sq(r.user));
      if (r.insecure) p.push('--verify=no');
      r.form.forEach(function (f) { p.push(sq(f)); });
      var cmd = p.join(' \\\n  ');
      if (jb && typeof jb === 'object' && !Array.isArray(jb)) return cmd + ' \\\n  ' + Object.keys(jb).map(function (k) { var v = jb[k]; return typeof v === 'string' ? sq(k + '=' + v) : sq(k + ':=' + JSON.stringify(v)); }).join(' \\\n  ');
      if (r.body) return 'echo ' + sq(r.body) + ' | ' + cmd;
      return cmd;
    },
    python: function (r) {
      var l = ['import requests', ''], args = [py(r.url)];
      if (r.headers.length) { l.push('headers = {\n' + r.headers.map(function (h) { return '    ' + py(h[0]) + ': ' + py(h[1]) + ','; }).join('\n') + '\n}'); args.push('headers=headers'); }
      var jb = isJson(r) && jsonBody(r);
      if (jb) { l.push('payload = ' + JSON.stringify(jb, null, 4).replace(/\btrue\b/g, 'True').replace(/\bfalse\b/g, 'False').replace(/\bnull\b/g, 'None')); args.push('json=payload'); }
      else if (r.body) { l.push('data = ' + py(r.body)); args.push('data=data'); }
      if (r.user) { var i = r.user.indexOf(':'); args.push('auth=(' + py(r.user.slice(0, i)) + ', ' + py(r.user.slice(i + 1)) + ')'); }
      if (r.insecure) args.push('verify=False');
      if (l[l.length - 1] !== '') l.push('');
      l.push('response = requests.' + (['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'HEAD', 'OPTIONS'].indexOf(r.method) !== -1 ? r.method.toLowerCase() + '(' : 'request(' + py(r.method) + ', ') + args.join(', ') + ')');
      l.push('print(response.status_code)', 'print(response.text)');
      return l.join('\n');
    },
    go: function (r) {
      var b = r.body ? 'strings.NewReader(' + '`' + r.body.replace(/`/g, '` + "`" + `') + '`' + ')' : 'nil';
      var l = ['package main', '', 'import (', '\t"fmt"', '\t"io"', '\t"net/http"'];
      if (r.body) l.push('\t"strings"');
      l.push(')', '', 'func main() {', '\treq, err := http.NewRequest(' + js(r.method) + ', ' + js(r.url) + ', ' + b + ')', '\tif err != nil {', '\t\tpanic(err)', '\t}');
      r.headers.forEach(function (h) { l.push('\treq.Header.Set(' + js(h[0]) + ', ' + js(h[1]) + ')'); });
      if (r.user) { var i = r.user.indexOf(':'); l.push('\treq.SetBasicAuth(' + js(r.user.slice(0, i)) + ', ' + js(r.user.slice(i + 1)) + ')'); }
      l.push('', '\tresp, err := http.DefaultClient.Do(req)', '\tif err != nil {', '\t\tpanic(err)', '\t}', '\tdefer resp.Body.Close()', '', '\tbody, _ := io.ReadAll(resp.Body)', '\tfmt.Println(resp.Status)', '\tfmt.Println(string(body))', '}');
      return l.join('\n');
    },
    node: function (r) {
      return '// Node.js 18+ has fetch built in\n' + GEN.fetch(r);
    },
    php: function (r) {
      var l = ['<?php', '', '$ch = curl_init(' + js(r.url) + ');', 'curl_setopt($ch, CURLOPT_RETURNTRANSFER, true);', 'curl_setopt($ch, CURLOPT_CUSTOMREQUEST, ' + js(r.method) + ');'];
      if (r.headers.length) l.push('curl_setopt($ch, CURLOPT_HTTPHEADER, [\n' + r.headers.map(function (h) { return '    ' + js(h[0] + ': ' + h[1]) + ','; }).join('\n') + '\n]);');
      if (r.body) l.push('curl_setopt($ch, CURLOPT_POSTFIELDS, ' + "'" + r.body.replace(/\\/g, '\\\\').replace(/'/g, "\\'") + "'" + ');');
      if (r.user) l.push('curl_setopt($ch, CURLOPT_USERPWD, ' + js(r.user) + ');');
      if (r.insecure) l.push('curl_setopt($ch, CURLOPT_SSL_VERIFYPEER, false);');
      l.push('', '$response = curl_exec($ch);', '$status = curl_getinfo($ch, CURLINFO_HTTP_CODE);', 'curl_close($ch);', '', 'echo $status . PHP_EOL . $response;');
      return l.join('\n');
    }
  };

  D88.httpgen = {
    tokenize: tokenize,
    parseCurl: parseCurl,
    languages: [['fetch', 'JavaScript fetch'], ['axios', 'Axios'], ['python', 'Python requests'], ['go', 'Go net/http'], ['httpie', 'HTTPie'], ['php', 'PHP cURL'], ['node', 'Node.js'], ['curl', 'cURL']],
    generate: function (req, lang) { return GEN[lang](req); }
  };
})();
