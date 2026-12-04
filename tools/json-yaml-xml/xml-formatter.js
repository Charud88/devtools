/* XML Formatter & Validator — pretty-print, minify, and check well-formedness. */
D88.defineTool('xml-formatter', function (kit) {
  var ui = kit.ui;
  var mode = kit.seg([{ value: 'format', label: 'Format' }, { value: 'minify', label: 'Minify' }], 'format', run, 'Action');
  var indent = kit.select('Indent', [{ value: '2', label: '2 spaces' }, { value: '4', label: '4 spaces' }, { value: 'tab', label: 'Tabs' }], '2', run);
  var keepComments = kit.check('Keep comments', true, run);
  var sample = kit.button('Sample', 'file', function () {
    input.set('<?xml version="1.0" encoding="UTF-8"?><!-- Build config --><project xmlns="http://maven.apache.org/POM/4.0.0"><groupId>com.digit88</groupId><artifactId>payments-api</artifactId><version>2.4.1</version><dependencies><dependency><groupId>org.slf4j</groupId><artifactId>slf4j-api</artifactId><version>2.0.13</version><scope>compile</scope></dependency><dependency><groupId>junit</groupId><artifactId>junit</artifactId><version>4.13.2</version><scope>test</scope></dependency></dependencies><description><![CDATA[Handles <charges> & refunds]]></description></project>');
    run();
  }, 'ghost');
  kit.add(kit.toolbar(mode, indent, keepComments, kit.spacer(), sample));

  var input = kit.editor({ title: 'XML', placeholder: 'Paste XML, or drop a .xml / .svg / .plist file.', accept: '.xml,.svg,.plist,.xsd,.wsdl,text/xml', onInput: ui.debounce(run, 150) });
  var output = kit.editor({ title: 'Formatted', readonly: true, downloadName: 'formatted.xml' });
  kit.add(kit.panes(input, output));
  input.focus();

  function escText(s) { return s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;'); }
  function escAttr(s) { return escText(s).replace(/"/g, '&quot;'); }

  function serialize(doc) {
    var ind = indent.value === 'tab' ? '\t' : ' '.repeat(+indent.value), min = mode.value === 'minify';
    var nl = min ? '' : '\n', out = [];
    var decl = /^\s*(<\?xml[^?]*\?>)/.exec(input.get());
    if (decl) out.push(decl[1]);
    function pad(d) { return min ? '' : ind.repeat(d); }
    function node(n, d) {
      switch (n.nodeType) {
        case 1: {
          var attrs = Array.prototype.map.call(n.attributes, function (a) { return ' ' + a.name + '="' + escAttr(a.value) + '"'; }).join('');
          var kids = Array.prototype.filter.call(n.childNodes, function (c) {
            return !(c.nodeType === 3 && !c.nodeValue.trim()) && !(c.nodeType === 8 && !keepComments.value);
          });
          if (!kids.length) { out.push(pad(d) + '<' + n.nodeName + attrs + '/>'); return; }
          if (kids.length === 1 && kids[0].nodeType === 3) { out.push(pad(d) + '<' + n.nodeName + attrs + '>' + escText(min ? kids[0].nodeValue.trim() : kids[0].nodeValue.trim()) + '</' + n.nodeName + '>'); return; }
          out.push(pad(d) + '<' + n.nodeName + attrs + '>');
          kids.forEach(function (c) { node(c, d + 1); });
          out.push(pad(d) + '</' + n.nodeName + '>');
          return;
        }
        case 3: out.push(pad(d) + escText(n.nodeValue.trim())); return;
        case 4: out.push(pad(d) + '<![CDATA[' + n.nodeValue + ']]>'); return;
        case 7: out.push(pad(d) + '<?' + n.target + ' ' + n.data + '?>'); return;
        case 8: if (keepComments.value) out.push(pad(d) + '<!--' + n.nodeValue + '-->'); return;
        case 10: out.push('<!DOCTYPE ' + n.name + (n.publicId ? ' PUBLIC "' + n.publicId + '"' : '') + (n.systemId ? (n.publicId ? '' : ' SYSTEM') + ' "' + n.systemId + '"' : '') + '>'); return;
      }
    }
    Array.prototype.forEach.call(doc.childNodes, function (c) { node(c, 0); });
    return out.join(nl);
  }

  function run() {
    var src = input.get().trim();
    if (!src) { output.set(''); output.setStatus(''); return; }
    var doc = new DOMParser().parseFromString(src, 'application/xml');
    var err = doc.getElementsByTagName('parsererror')[0];
    if (err) {
      var msg = (err.textContent || 'Not well-formed XML').replace(/\s+/g, ' ').replace(/^.*?error on /i, 'Error on ').replace(/Below is a rendering.*$/i, '').trim();
      output.set('');
      output.setStatus('<span class="err">✕ ' + ui.esc(msg.slice(0, 220)) + '</span>');
      return;
    }
    output.set(serialize(doc));
    var count = doc.getElementsByTagName('*').length;
    output.setStatus('<span class="ok">✓ Well-formed XML</span> · ' + count + ' elements · root &lt;' + ui.esc(doc.documentElement.nodeName) + '&gt;');
  }
});
