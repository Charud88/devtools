/* URL Cleaner — strip tracking parameters (UTM, click IDs, email trackers) from one or many links. */
D88.defineTool('url-cleaner', function (kit) {
  var ui = kit.ui;
  var TRACKERS = /^(utm_[a-z_]+|gclid|gclsrc|dclid|gbraid|wbraid|fbclid|msclkid|mc_cid|mc_eid|_hsenc|_hsmi|__hssc|__hstc|__hsfp|hsCtaTracking|mkt_tok|yclid|igshid|igsh|si|twclid|ttclid|li_fat_id|trk|trkCampaign|ref_src|ref_url|s_cid|vero_id|vero_conv|oly_anon_id|oly_enc_id|_openstat|rb_clickid|wickedid|ScCid|epik|srsltid|_ga|_gl|spm|scm|ns_[a-z]+|cmpid|campaign_id|ad_id|adset_id)$/i;
  var onlyUtm = kit.check('Only remove utm_* (keep other parameters)', false, run);
  var dropHash = kit.check('Remove #fragment', false, run);
  var extra = kit.field({ label: 'Also remove', placeholder: 'ref, source', width: '200px', onInput: run });
  kit.add(kit.toolbar(onlyUtm, dropHash, extra));

  var input = kit.editor({ title: 'Links (one per line, or any text)', placeholder: 'https://shop.example.com/item/42?utm_source=newsletter&utm_medium=email&color=blue&fbclid=IwAR0abc', wrap: true, onInput: run });
  var output = kit.editor({ title: 'Clean links', readonly: true, wrap: true, downloadName: 'clean-links.txt' });
  kit.add(kit.panes(input, output));
  input.focus();

  function run() {
    var src = input.get(), removed = 0, links = 0;
    var extras = extra.value.split(/[\s,]+/).filter(Boolean).map(function (x) { return x.toLowerCase(); });
    var out = src.replace(/https?:\/\/[^\s"'<>]+/g, function (m) {
      var u; try { u = new URL(m); } catch (e) { return m; }
      links++;
      Array.from(u.searchParams.keys()).forEach(function (k) {
        var hit = onlyUtm.value ? /^utm_/i.test(k) : TRACKERS.test(k);
        if (hit || extras.indexOf(k.toLowerCase()) !== -1) { u.searchParams.delete(k); removed++; }
      });
      if (dropHash.value) u.hash = '';
      return u.toString().replace(/\?$/, '');
    });
    output.set(out);
    output.setStatus(links ? '<span class="ok">' + links + ' link' + (links === 1 ? '' : 's') + ' · ' + removed + ' tracking parameter' + (removed === 1 ? '' : 's') + ' removed</span>' : '');
  }
});
