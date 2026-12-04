/* MIME Type Lookup — by extension, by type, or by dropping a file (detected from its first bytes). */
D88.defineTool('mime-lookup', function (kit) {
  var ui = kit.ui, esc = ui.esc;
  var M = ('aac audio/aac|abw application/x-abiword|apng image/apng|arc application/x-freearc|avif image/avif|avi video/x-msvideo|azw application/vnd.amazon.ebook|bin application/octet-stream|bmp image/bmp|bz application/x-bzip|bz2 application/x-bzip2|cda application/x-cdf|csh application/x-csh|css text/css|csv text/csv|doc application/msword|docx application/vnd.openxmlformats-officedocument.wordprocessingml.document|eot application/vnd.ms-fontobject|epub application/epub+zip|gz application/gzip|gif image/gif|htm text/html|html text/html|ico image/vnd.microsoft.icon|ics text/calendar|jar application/java-archive|jpeg image/jpeg|jpg image/jpeg|js text/javascript|mjs text/javascript|cjs text/javascript|json application/json|jsonld application/ld+json|map application/json|mid audio/midi|midi audio/midi|mp3 audio/mpeg|mp4 video/mp4|m4a audio/mp4|m4v video/mp4|mpeg video/mpeg|mpkg application/vnd.apple.installer+xml|odp application/vnd.oasis.opendocument.presentation|ods application/vnd.oasis.opendocument.spreadsheet|odt application/vnd.oasis.opendocument.text|oga audio/ogg|ogv video/ogg|ogx application/ogg|opus audio/ogg|otf font/otf|png image/png|pdf application/pdf|php application/x-httpd-php|ppt application/vnd.ms-powerpoint|pptx application/vnd.openxmlformats-officedocument.presentationml.presentation|rar application/vnd.rar|rtf application/rtf|sh application/x-sh|svg image/svg+xml|tar application/x-tar|tif image/tiff|tiff image/tiff|ts video/mp2t|ttf font/ttf|txt text/plain|vsd application/vnd.visio|wav audio/wav|weba audio/webm|webm video/webm|webp image/webp|woff font/woff|woff2 font/woff2|xhtml application/xhtml+xml|xls application/vnd.ms-excel|xlsx application/vnd.openxmlformats-officedocument.spreadsheetml.sheet|xml application/xml|xul application/vnd.mozilla.xul+xml|zip application/zip|7z application/x-7z-compressed|md text/markdown|markdown text/markdown|yaml application/yaml|yml application/yaml|toml application/toml|wasm application/wasm|webmanifest application/manifest+json|heic image/heic|heif image/heif|jxl image/jxl|flac audio/flac|mkv video/x-matroska|mov video/quicktime|3gp video/3gpp|apk application/vnd.android.package-archive|ipa application/octet-stream|dmg application/x-apple-diskimage|exe application/vnd.microsoft.portable-executable|msi application/x-msi|deb application/vnd.debian.binary-package|rpm application/x-rpm|iso application/x-iso9660-image|sql application/sql|graphql application/graphql|proto text/plain|vcf text/vcard|eml message/rfc822|psd image/vnd.adobe.photoshop|ai application/postscript|eps application/postscript|xz application/x-xz|zst application/zstd|parquet application/vnd.apache.parquet|avro application/avro|pem application/x-pem-file|crt application/x-x509-ca-cert|cer application/pkix-cert|p12 application/x-pkcs12|ndjson application/x-ndjson|tsx text/tsx|jsx text/jsx|py text/x-python|java text/x-java-source|c text/x-c|cpp text/x-c++|go text/x-go|rs text/x-rust|rb text/x-ruby|swift text/x-swift|kt text/x-kotlin')
    .split('|').map(function (p) { var s = p.split(' '); return [s[0], s[1]]; });
  var q = '';
  var filter = kit.field({ placeholder: '.png, pdf, application/json, video…', width: '360px', onInput: function (v) { q = v.toLowerCase().replace(/^\./, '').trim(); draw(); } });
  var pick = kit.button('Detect a file', 'upload', function () { ui.pickFile('').then(detect); }, 'ghost');
  kit.add(kit.toolbar(filter, kit.spacer(), pick));
  var det = kit.outPane('File detection', { minHeight: 0 }); det.el.hidden = true; det.el.style.marginBottom = '14px';
  kit.add(det);
  var out = kit.outPane('MIME types', { minHeight: 380 });
  kit.add(out);
  filter.input.focus();

  function draw() {
    var list = M.filter(function (m) { return !q || m[0].indexOf(q) !== -1 || m[1].indexOf(q) !== -1; });
    out.html('<table class="tbl"><thead><tr><th>Extension</th><th>MIME type</th><th></th></tr></thead><tbody>' + list.map(function (m) {
      return '<tr><td>.' + esc(m[0]) + '</td><td>' + esc(m[1]) + '</td><td class="num"><button class="btn btn--sm btn--ghost" type="button" data-copy="' + esc(m[1]) + '">Copy</button></td></tr>';
    }).join('') + '</tbody></table>');
    out.setStatus(list.length + ' of ' + M.length + ' types');
  }
  out.box.addEventListener('click', function (e) { var b = e.target.closest('[data-copy]'); if (b) ui.copy(b.dataset.copy, 'MIME type'); });

  var SIG = [[[0x89, 0x50, 0x4e, 0x47], 'image/png'], [[0xff, 0xd8, 0xff], 'image/jpeg'], [[0x47, 0x49, 0x46, 0x38], 'image/gif'], [[0x25, 0x50, 0x44, 0x46], 'application/pdf'],
    [[0x50, 0x4b, 0x03, 0x04], 'application/zip (or docx/xlsx/jar)'], [[0x1f, 0x8b], 'application/gzip'], [[0x42, 0x5a, 0x68], 'application/x-bzip2'], [[0x37, 0x7a, 0xbc, 0xaf], 'application/x-7z-compressed'],
    [[0x52, 0x61, 0x72, 0x21], 'application/vnd.rar'], [[0x49, 0x44, 0x33], 'audio/mpeg'], [[0x66, 0x4c, 0x61, 0x43], 'audio/flac'], [[0x4f, 0x67, 0x67, 0x53], 'audio/ogg'],
    [[0x1a, 0x45, 0xdf, 0xa3], 'video/webm (or mkv)'], [[0x00, 0x61, 0x73, 0x6d], 'application/wasm'], [[0x77, 0x4f, 0x46, 0x32], 'font/woff2'], [[0x77, 0x4f, 0x46, 0x46], 'font/woff'],
    [[0x4d, 0x5a], 'application/vnd.microsoft.portable-executable'], [[0x7f, 0x45, 0x4c, 0x46], 'application/x-elf'], [[0x42, 0x4d], 'image/bmp'], [[0x00, 0x00, 0x01, 0x00], 'image/x-icon']];
  function detect(file) {
    if (!file) return;
    file.slice(0, 32).arrayBuffer().then(function (buf) {
      var b = new Uint8Array(buf), found = '';
      SIG.forEach(function (s) { if (!found && s[0].every(function (x, i) { return b[i] === x; })) found = s[1]; });
      if (!found && b[8] === 0x57 && b[9] === 0x45 && b[10] === 0x42 && b[11] === 0x50) found = 'image/webp';
      if (!found && b[4] === 0x66 && b[5] === 0x74 && b[6] === 0x79 && b[7] === 0x70) found = 'video/mp4 (ISO media / mov / heic)';
      var ext = (file.name.match(/\.([^.]+)$/) || [])[1] || '';
      var byExt = (M.find(function (m) { return m[0] === ext.toLowerCase(); }) || [])[1];
      det.el.hidden = false;
      det.html('<table class="tbl"><tbody><tr><td class="txt" style="width:220px">File</td><td>' + esc(file.name) + ' · ' + ui.formatBytes(file.size) + '</td></tr>' +
        '<tr><td class="txt">From content (magic bytes)</td><td>' + (found || '<span class="placeholder">Not recognised — probably text</span>') + '</td></tr>' +
        '<tr><td class="txt">From extension</td><td>' + (byExt || '<span class="placeholder">Unknown extension</span>') + '</td></tr>' +
        '<tr><td class="txt">Browser says</td><td>' + (file.type || '<span class="placeholder">(empty)</span>') + '</td></tr>' +
        '<tr><td class="txt">First bytes</td><td>' + Array.prototype.map.call(b.subarray(0, 16), function (x) { return x.toString(16).padStart(2, '0'); }).join(' ') + '</td></tr></tbody></table>');
    });
  }
  draw();
});
