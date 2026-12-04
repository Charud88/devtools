/* Digit88 DevTools — colour maths shared by the design tools (written for this project).
   Parse any CSS colour, convert between RGB/HSL/HSV/OKLCH/CMYK, and compute WCAG contrast. */
(function () {
  window.D88 = window.D88 || {};
  var ctx = null;
  function clamp(x, a, b) { return Math.min(b, Math.max(a, x)); }

  /* Parse via the browser's own CSS parser (canvas), so every CSS colour form works. */
  function parse(str) {
    str = String(str || '').trim();
    if (!str) return null;
    if (/^[0-9a-f]{3,8}$/i.test(str)) str = '#' + str;
    if (!ctx) ctx = document.createElement('canvas').getContext('2d', { willReadFrequently: true });
    ctx.fillStyle = '#010203'; ctx.fillStyle = str;
    var a = ctx.fillStyle;
    ctx.fillStyle = '#040506'; ctx.fillStyle = str;
    if (ctx.fillStyle !== a) return null; // invalid — both fallbacks survived
    ctx.clearRect(0, 0, 1, 1); ctx.fillRect(0, 0, 1, 1);
    var d = ctx.getImageData(0, 0, 1, 1).data;
    var alpha = 1, m = /rgba?\([^)]*,\s*([\d.]+)\)/.exec(a);
    if (m) alpha = +m[1];
    if (alpha < 1 && d[3]) return { r: Math.round(d[0] * 255 / d[3]), g: Math.round(d[1] * 255 / d[3]), b: Math.round(d[2] * 255 / d[3]), a: alpha };
    return { r: d[0], g: d[1], b: d[2], a: alpha };
  }
  function hex(c) { var s = '#' + [c.r, c.g, c.b].map(function (x) { return x.toString(16).padStart(2, '0'); }).join(''); return c.a < 1 ? s + Math.round(c.a * 255).toString(16).padStart(2, '0') : s; }
  function hsl(c) {
    var r = c.r / 255, g = c.g / 255, b = c.b / 255, mx = Math.max(r, g, b), mn = Math.min(r, g, b), l = (mx + mn) / 2, h = 0, s = 0, d = mx - mn;
    if (d) { s = l > 0.5 ? d / (2 - mx - mn) : d / (mx + mn); h = mx === r ? (g - b) / d + (g < b ? 6 : 0) : mx === g ? (b - r) / d + 2 : (r - g) / d + 4; h *= 60; }
    return { h: h, s: s * 100, l: l * 100 };
  }
  function fromHsl(h, s, l, a) {
    s /= 100; l /= 100;
    var k = function (n) { return (n + h / 30) % 12; }, A = s * Math.min(l, 1 - l);
    var f = function (n) { return l - A * Math.max(-1, Math.min(k(n) - 3, Math.min(9 - k(n), 1))); };
    return { r: Math.round(f(0) * 255), g: Math.round(f(8) * 255), b: Math.round(f(4) * 255), a: a == null ? 1 : a };
  }
  function hsv(c) {
    var r = c.r / 255, g = c.g / 255, b = c.b / 255, mx = Math.max(r, g, b), mn = Math.min(r, g, b), d = mx - mn, h = hsl(c).h;
    return { h: h, s: mx ? d / mx * 100 : 0, v: mx * 100 };
  }
  function lin(x) { x /= 255; return x <= 0.04045 ? x / 12.92 : Math.pow((x + 0.055) / 1.055, 2.4); }
  function oklch(c) {
    var r = lin(c.r), g = lin(c.g), b = lin(c.b);
    var l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b);
    var m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b);
    var s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b);
    var L = 0.2104542553 * l + 0.7936177850 * m - 0.0040720468 * s;
    var A = 1.9779984951 * l - 2.4285922050 * m + 0.4505937099 * s;
    var B = 0.0259040371 * l + 0.7827717662 * m - 0.8086757660 * s;
    var C = Math.sqrt(A * A + B * B), H = Math.atan2(B, A) * 180 / Math.PI; if (H < 0) H += 360;
    return { l: L * 100, c: C, h: C < 0.0001 ? 0 : H };
  }
  function cmyk(c) {
    var r = c.r / 255, g = c.g / 255, b = c.b / 255, k = 1 - Math.max(r, g, b);
    if (k === 1) return { c: 0, m: 0, y: 0, k: 100 };
    return { c: (1 - r - k) / (1 - k) * 100, m: (1 - g - k) / (1 - k) * 100, y: (1 - b - k) / (1 - k) * 100, k: k * 100 };
  }
  function luminance(c) { return 0.2126 * lin(c.r) + 0.7152 * lin(c.g) + 0.0722 * lin(c.b); }
  function contrast(a, b) { var x = luminance(a), y = luminance(b); return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05); }
  function blend(fg, bg) { var a = fg.a == null ? 1 : fg.a; return { r: Math.round(fg.r * a + bg.r * (1 - a)), g: Math.round(fg.g * a + bg.g * (1 - a)), b: Math.round(fg.b * a + bg.b * (1 - a)), a: 1 }; }
  function r1(x, d) { var p = Math.pow(10, d || 0); return Math.round(x * p) / p; }
  function formats(c) {
    var H = hsl(c), V = hsv(c), O = oklch(c), K = cmyk(c), al = c.a < 1 ? ' / ' + r1(c.a, 2) : '';
    return [
      ['HEX', hex(c)], ['RGB', 'rgb(' + c.r + ' ' + c.g + ' ' + c.b + al + ')'], ['RGB (legacy)', c.a < 1 ? 'rgba(' + c.r + ', ' + c.g + ', ' + c.b + ', ' + r1(c.a, 2) + ')' : 'rgb(' + c.r + ', ' + c.g + ', ' + c.b + ')'],
      ['HSL', 'hsl(' + r1(H.h) + ' ' + r1(H.s) + '% ' + r1(H.l) + '%' + al + ')'], ['HSV / HSB', 'hsv(' + r1(V.h) + ', ' + r1(V.s) + '%, ' + r1(V.v) + '%)'],
      ['OKLCH', 'oklch(' + r1(O.l, 1) + '% ' + r1(O.c, 3) + ' ' + r1(O.h, 1) + al + ')'], ['CMYK', 'cmyk(' + r1(K.c) + '%, ' + r1(K.m) + '%, ' + r1(K.y) + '%, ' + r1(K.k) + '%)'],
      ['Android ARGB', '0x' + (Math.round(c.a * 255).toString(16).padStart(2, '0') + hex({ r: c.r, g: c.g, b: c.b, a: 1 }).slice(1)).toUpperCase()],
      ['Swift', 'UIColor(red: ' + r1(c.r / 255, 3) + ', green: ' + r1(c.g / 255, 3) + ', blue: ' + r1(c.b / 255, 3) + ', alpha: ' + r1(c.a, 2) + ')'],
      ['Flutter', 'Color(0x' + (Math.round(c.a * 255).toString(16).padStart(2, '0') + hex({ r: c.r, g: c.g, b: c.b, a: 1 }).slice(1)).toUpperCase() + ')']
    ];
  }
  D88.color = { parse: parse, hex: hex, hsl: hsl, fromHsl: fromHsl, hsv: hsv, oklch: oklch, cmyk: cmyk, luminance: luminance, contrast: contrast, blend: blend, formats: formats, clamp: clamp };
})();
