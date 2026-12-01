/* 03 · 演示用商品插画（原创几何 SVG，无外部图片）
   SwipeArt.svg(art, hue, uid) → 420×360 的 SVG 字符串
   换成真实商品图：在 app.js 的 fillCard() 里把 SwipeArt.svg(...) 换成 <img> 即可。 */
(function () {
  var PAL = {
    pink:   { a: '#FFE6F4', b: '#FFC4E4', c: '#FF8FC8', d: '#D9579B', e: '#FFF4FA' },
    green:  { a: '#E6F5EA', b: '#BDE5C9', c: '#69C189', d: '#2E8F55', e: '#F3FBF5' },
    yellow: { a: '#FFF7D4', b: '#FFE28A', c: '#FFC53D', d: '#D99A00', e: '#FFFBEA' },
    blue:   { a: '#E5EFFF', b: '#BCD3FF', c: '#6F9DFF', d: '#3A68DB', e: '#F3F7FF' },
    lilac:  { a: '#EFEAFF', b: '#D4C8FF', c: '#9A84FF', d: '#6A50E0', e: '#F7F4FF' },
    peach:  { a: '#FFEDE0', b: '#FFCDAA', c: '#FF9859', d: '#DD6527', e: '#FFF6EF' }
  };

  function defs(u, p) {
    return '<defs>' +
      '<radialGradient id="' + u + 'bg" cx="28%" cy="18%" r="95%"><stop offset="0" stop-color="' + p.e + '"/><stop offset=".55" stop-color="' + p.a + '"/><stop offset="1" stop-color="' + p.b + '"/></radialGradient>' +
      '<radialGradient id="' + u + 'orb" cx="38%" cy="32%" r="70%"><stop offset="0" stop-color="#fff" stop-opacity=".95"/><stop offset=".6" stop-color="' + p.a + '" stop-opacity=".7"/><stop offset="1" stop-color="' + p.b + '" stop-opacity="0"/></radialGradient>' +
      '<linearGradient id="' + u + 'body" x1="0" x2="1"><stop offset="0" stop-color="' + p.d + '"/><stop offset=".28" stop-color="' + p.c + '"/><stop offset=".62" stop-color="' + p.c + '"/><stop offset="1" stop-color="' + p.d + '"/></linearGradient>' +
      '<linearGradient id="' + u + 'white" x1="0" x2="1"><stop offset="0" stop-color="#e9e6ef"/><stop offset=".35" stop-color="#ffffff"/><stop offset=".7" stop-color="#fbfaff"/><stop offset="1" stop-color="#d9d5e2"/></linearGradient>' +
      '<linearGradient id="' + u + 'ink" x1="0" x2="1"><stop offset="0" stop-color="#151515"/><stop offset=".4" stop-color="#3a3a3a"/><stop offset="1" stop-color="#0d0d0d"/></linearGradient>' +
      '<radialGradient id="' + u + 'ball" cx="35%" cy="30%" r="70%"><stop offset="0" stop-color="#fff"/><stop offset=".45" stop-color="' + p.c + '"/><stop offset="1" stop-color="' + p.d + '"/></radialGradient>' +
      '<radialGradient id="' + u + 'glow" cx="50%" cy="0%" r="100%"><stop offset="0" stop-color="#FFF3B0" stop-opacity=".95"/><stop offset="1" stop-color="#FFF3B0" stop-opacity="0"/></radialGradient>' +
      '<filter id="' + u + 'soft" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="9"/></filter>' +
      '</defs>';
  }

  function backdrop(u, p) {
    return '<rect width="420" height="360" fill="url(#' + u + 'bg)"/>' +
      '<circle cx="214" cy="176" r="132" fill="url(#' + u + 'orb)"/>' +
      '<circle cx="62" cy="76" r="15" fill="url(#' + u + 'ball)" class="float f1"/>' +
      '<circle cx="356" cy="250" r="10" fill="url(#' + u + 'ball)" class="float f2"/>' +
      '<path d="M352 78 l5 13 13 5 -13 5 -5 13 -5 -13 -13 -5 13 -5z" fill="#fff" opacity=".9" class="twinkle"/>' +
      '<path d="M86 262 l3 8 8 3 -8 3 -3 8 -3 -8 -8 -3 8 -3z" fill="' + p.c + '" opacity=".7" class="twinkle t2"/>' +
      '<ellipse cx="212" cy="314" rx="104" ry="14" fill="' + p.d + '" opacity=".22" filter="url(#' + u + 'soft)"/>';
  }

  var ART = {
    cup: function (u, p) {
      var s = '';
      var bands = [[124, 168, 150], [130, 162, 186], [136, 156, 222], [142, 150, 258]];
      for (var i = bands.length - 1; i >= 0; i--) {
        var b = bands[i], x1 = 210 - b[0] / 2 - 18, w = b[0] + 36, y = b[2];
        s += '<rect x="' + x1 + '" y="' + y + '" width="' + w + '" height="40" rx="18" fill="url(#' + u + 'body)"/>';
        s += '<rect x="' + (x1 + 16) + '" y="' + (y + 7) + '" width="10" height="24" rx="5" fill="#fff" opacity=".45"/>';
      }
      s += '<rect x="158" y="292" width="104" height="18" rx="9" fill="' + p.d + '"/>';
      s += '<ellipse cx="210" cy="148" rx="80" ry="20" fill="url(#' + u + 'white)"/>';
      s += '<ellipse cx="210" cy="142" rx="80" ry="20" fill="#fff"/>';
      s += '<ellipse cx="210" cy="142" rx="56" ry="11" fill="' + p.a + '"/>';
      s += '<rect x="228" y="112" width="34" height="22" rx="11" fill="none" stroke="#fff" stroke-width="9"/>';
      s += '<rect x="192" y="128" width="34" height="12" rx="6" fill="' + p.c + '"/>';
      return s;
    },
    lamp: function (u, p) {
      return '<path d="M248 140 L330 300 L170 300 Z" fill="url(#' + u + 'glow)" opacity=".75" class="beam"/>' +
        '<ellipse cx="170" cy="300" rx="66" ry="16" fill="url(#' + u + 'ink)"/>' +
        '<rect x="104" y="284" width="132" height="16" rx="8" fill="url(#' + u + 'ink)"/>' +
        '<path d="M170 286 L148 190 L238 118" fill="none" stroke="url(#' + u + 'ink)" stroke-width="14" stroke-linecap="round" stroke-linejoin="round"/>' +
        '<circle cx="148" cy="190" r="13" fill="' + p.c + '"/><circle cx="148" cy="190" r="5" fill="#fff"/>' +
        '<g transform="rotate(32 246 122)"><path d="M206 104 h80 l-14 44 h-52 z" fill="url(#' + u + 'body)"/>' +
        '<rect x="218" y="146" width="56" height="8" rx="4" fill="#FFF7C2"/></g>' +
        '<circle cx="238" cy="118" r="11" fill="#1b1b1b"/>';
    },
    fan: function (u, p) {
      var cage = '';
      for (var i = 0; i < 12; i++) {
        var a = i * Math.PI / 6;
        cage += '<line x1="210" y1="160" x2="' + (210 + Math.cos(a) * 82).toFixed(1) + '" y2="' + (160 + Math.sin(a) * 82).toFixed(1) + '" stroke="#fff" stroke-width="2.4" opacity=".85"/>';
      }
      return '<rect x="192" y="226" width="36" height="92" rx="18" fill="url(#' + u + 'body)"/>' +
        '<rect x="200" y="252" width="20" height="8" rx="4" fill="#fff" opacity=".8"/>' +
        '<circle cx="210" cy="292" r="5" fill="#fff" opacity=".8"/>' +
        '<circle cx="210" cy="160" r="92" fill="url(#' + u + 'body)"/>' +
        '<circle cx="210" cy="160" r="80" fill="' + p.a + '"/>' +
        '<g class="spin" style="transform-origin:210px 160px">' +
        [0, 120, 240].map(function (r) {
          return '<path d="M210 160 C 236 112, 286 128, 270 156 C 258 176, 228 170, 210 160Z" fill="' + p.c + '" opacity=".92" transform="rotate(' + r + ' 210 160)"/>';
        }).join('') + '</g>' +
        cage +
        '<circle cx="210" cy="160" r="82" fill="none" stroke="#fff" stroke-width="5"/>' +
        '<circle cx="210" cy="160" r="16" fill="#fff"/><circle cx="210" cy="160" r="6" fill="' + p.d + '"/>';
    },
    bag: function (u, p) {
      return '<path d="M168 150 C 168 88, 252 88, 252 150" fill="none" stroke="' + p.d + '" stroke-width="11" stroke-linecap="round"/>' +
        '<path d="M140 150 h140 l22 158 a10 10 0 0 1 -10 11 H128 a10 10 0 0 1 -10 -11 Z" fill="url(#' + u + 'body)"/>' +
        '<path d="M140 150 h140 l4 30 H136 Z" fill="#000" opacity=".08"/>' +
        '<path d="M176 150 C 176 104, 244 104, 244 150" fill="none" stroke="' + p.c + '" stroke-width="10" stroke-linecap="round"/>' +
        '<rect x="160" y="208" width="100" height="66" rx="12" fill="#fff" opacity=".9"/>' +
        '<rect x="174" y="226" width="52" height="7" rx="3.5" fill="' + p.d + '"/>' +
        '<rect x="174" y="242" width="72" height="7" rx="3.5" fill="' + p.b + '"/>' +
        '<path d="M276 170 l26 16 -8 30 -24 -8 z" fill="#fff"/><circle cx="286" cy="184" r="3.5" fill="' + p.d + '"/>';
    },
    bottle: function (u, p) {
      var ticks = '';
      for (var i = 0; i < 5; i++) ticks += '<rect x="234" y="' + (176 + i * 24) + '" width="' + (i % 2 ? 10 : 18) + '" height="4" rx="2" fill="#fff" opacity=".8"/>';
      return '<rect x="170" y="128" width="80" height="188" rx="30" fill="url(#' + u + 'body)"/>' +
        '<rect x="170" y="226" width="80" height="90" rx="30" fill="' + p.d + '" opacity=".35"/>' +
        '<rect x="182" y="142" width="12" height="150" rx="6" fill="#fff" opacity=".42"/>' + ticks +
        '<rect x="176" y="98" width="68" height="40" rx="14" fill="url(#' + u + 'ink)"/>' +
        '<rect x="200" y="70" width="14" height="34" rx="7" fill="#1b1b1b"/>' +
        '<path d="M244 108 C 290 108, 292 166, 250 170" fill="none" stroke="url(#' + u + 'ink)" stroke-width="10" stroke-linecap="round"/>';
    },
    towel: function (u, p) {
      function roll(x, y, w, tone) {
        return '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="62" rx="12" fill="' + tone + '"/>' +
          '<rect x="' + (x + 10) + '" y="' + (y + 8) + '" width="' + (w - 46) + '" height="8" rx="4" fill="#fff" opacity=".45"/>' +
          '<circle cx="' + (x + w) + '" cy="' + (y + 31) + '" r="31" fill="' + tone + '"/>' +
          '<circle cx="' + (x + w) + '" cy="' + (y + 31) + '" r="22" fill="#fff" opacity=".55"/>' +
          '<path d="M' + (x + w) + ' ' + (y + 31) + ' m-12 0 a12 12 0 1 1 12 12 a7 7 0 1 1 -7 -7" fill="none" stroke="' + tone + '" stroke-width="4" stroke-linecap="round"/>';
      }
      return roll(104, 248, 170, p.d) + roll(128, 186, 150, p.c) + roll(150, 124, 128, '#ffffff') +
        '<path d="M250 132 l4 10 10 4 -10 4 -4 10 -4 -10 -10 -4 10 -4z" fill="' + p.c + '"/>';
    }
  };

  var n = 0;
  window.SwipeArt = {
    palette: PAL,
    svg: function (art, hue, uid) {
      var p = PAL[hue] || PAL.pink;
      var u = 'a' + (uid || ++n) + '-';
      return '<svg viewBox="0 0 420 360" preserveAspectRatio="xMidYMid slice" aria-hidden="true">' +
        defs(u, p) + backdrop(u, p) + '<g class="prod">' + (ART[art] || ART.cup)(u, p) + '</g></svg>';
    },
    thumb: function (art, hue, uid) {
      var p = PAL[hue] || PAL.pink;
      var u = 't' + (uid || ++n) + '-';
      return '<svg viewBox="90 60 240 270" preserveAspectRatio="xMidYMid slice" aria-hidden="true">' +
        defs(u, p) + '<rect x="0" y="0" width="420" height="360" fill="url(#' + u + 'bg)"/>' + (ART[art] || ART.cup)(u, p) + '</svg>';
    }
  };
})();
