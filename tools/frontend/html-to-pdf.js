/* HTML to PDF — sanitise HTML (no scripts), preview it, then print it to a PDF with the browser's print dialog. */
D88.defineTool('html-to-pdf', function (kit) {
  var h = kit.h, ui = kit.ui;
  var size = kit.select('Page', [{ value: 'A4', label: 'A4' }, { value: 'Letter', label: 'US Letter' }, { value: 'Legal', label: 'Legal' }, { value: 'A3', label: 'A3' }], 'A4', render);
  var orient = kit.seg([{ value: 'portrait', label: 'Portrait' }, { value: 'landscape', label: 'Landscape' }], 'portrait', render, 'Orientation');
  var margin = kit.select('Margins', [{ value: '20mm', label: 'Normal (20 mm)' }, { value: '12mm', label: 'Narrow (12 mm)' }, { value: '0', label: 'None' }], '20mm', render);
  var baseCss = kit.check('Readable default styles', true, render);
  kit.add(kit.toolbar(size, orient, margin, baseCss, kit.spacer(), kit.button('Save as PDF', 'download', print)));
  var input = kit.editor({ title: 'HTML', accept: '.html,.htm,text/html', onInput: ui.debounce(render, 300) });
  var frame = h('iframe', { title: 'Print preview', sandbox: 'allow-same-origin allow-modals', style: 'width:100%;height:100%;min-height:520px;border:0;background:#fff' });
  kit.add(kit.panes(input, kit.pane('Preview', frame)));
  var note = h('p.small.muted', { style: 'margin-top:12px' }, 'In the print dialog, choose “Save as PDF” as the destination. Scripts, event handlers, iframes and remote resources are removed before preview, so pasted HTML cannot run code. Images must be embedded (data: URLs) to appear offline.');
  kit.add(note);
  input.set('<h1>Quarterly Engineering Report</h1>\n<p><strong>Team:</strong> Payments platform · <strong>Period:</strong> Q4 2026</p>\n<h2>Highlights</h2>\n<ul>\n  <li>Checkout latency down 38% (p95 182 ms)</li>\n  <li>Zero Sev-1 incidents</li>\n  <li>Migrated 14 services to the new cluster</li>\n</ul>\n<h2>Delivery</h2>\n<table>\n  <tr><th>Epic</th><th>Status</th><th>Owner</th></tr>\n  <tr><td>Refund automation</td><td>Done</td><td>Priya</td></tr>\n  <tr><td>Multi-currency</td><td>In progress</td><td>Omar</td></tr>\n</table>\n<p style="page-break-before:always">Appendix starts on a new page.</p>');

  function sanitize(html) {
    var doc = new DOMParser().parseFromString(html, 'text/html');
    doc.querySelectorAll('script,iframe,object,embed,frame,frameset,applet,base,meta[http-equiv],link[rel="import"],form').forEach(function (n) { n.remove(); });
    doc.querySelectorAll('*').forEach(function (el) {
      Array.prototype.slice.call(el.attributes).forEach(function (a) {
        var n = a.name.toLowerCase(), v = a.value.trim().toLowerCase();
        if (n.indexOf('on') === 0) el.removeAttribute(a.name);
        else if ((n === 'href' || n === 'src' || n === 'xlink:href' || n === 'action' || n === 'formaction' || n === 'srcset') && /^(javascript|vbscript):/.test(v.replace(/\s/g, ''))) el.removeAttribute(a.name);
        else if ((n === 'src' || n === 'srcset' || n === 'poster') && !/^(data|blob):/.test(v)) el.removeAttribute(a.name);
      });
    });
    doc.querySelectorAll('link[rel=stylesheet]').forEach(function (n) { n.remove(); });
    return { head: Array.prototype.map.call(doc.head.querySelectorAll('style,title'), function (n) { return n.outerHTML; }).join(''), body: doc.body.innerHTML };
  }
  function render() {
    var s = sanitize(input.get());
    var page = '@page { size: ' + size.value + ' ' + orient.value + '; margin: ' + margin.value + '; }';
    var base = baseCss.value ? 'body{font-family:"Red Hat Display",system-ui,-apple-system,"Segoe UI",sans-serif;font-size:11pt;line-height:1.55;color:#060606;margin:0;padding:16px}h1{font-size:22pt;font-weight:500;margin:0 0 8pt}h2{font-size:15pt;font-weight:500;margin:16pt 0 6pt;color:#09201a}table{border-collapse:collapse;width:100%;margin:8pt 0}th,td{border:1px solid #d6dbe1;padding:5pt 8pt;text-align:left}th{background:#f5f6f8}img{max-width:100%}pre,code{font-family:ui-monospace,monospace;font-size:9.5pt}pre{background:#f7f8fa;padding:8pt;white-space:pre-wrap}@media print{body{padding:0}}' : '';
    frame.srcdoc = '<!DOCTYPE html><html><head><meta charset="utf-8"><meta http-equiv="Content-Security-Policy" content="default-src \'none\'; style-src \'unsafe-inline\'; img-src data: blob:; font-src data:">' + '<style>' + page + base + '</style>' + s.head + '</head><body>' + s.body + '</body></html>';
  }
  function print() {
    try { frame.contentWindow.focus(); frame.contentWindow.print(); }
    catch (e) { ui.toast('Printing is blocked in this view — open the offline copy to save PDFs', 'error'); }
  }
  render();
});
