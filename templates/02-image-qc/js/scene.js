/* ==========================================================================
   02 · 商品图质检与返修台 —— 演示素材（原创 SVG，无外部图片）
   QCScene.render(prefix, { mode: 'ref' | 'ai', fixed: { hole, brand, port, color } })
     → 800×800 画布的 SVG 内容字符串
   - ref：白底实拍参考图（全部正确）
   - ai ：AI 换背景后的场景图，带 4 处瑕疵；fixed 里为 true 的项按原样恢复
   换成真实图片时，把 viewer 里的 <svg> 换成 <image href="..."> 即可，
   坐标仍按 800×800 计算。License: MIT
   ========================================================================== */
(function (global) {
  'use strict';

  function render(p, opt) {
    var ai = opt.mode === 'ai';
    var f = opt.fixed || {};
    var holeOK = !ai || f.hole;
    var brandOK = !ai || f.brand;
    var portOK = !ai || f.port;
    var colorOK = !ai || f.color;

    var head = colorOK ? '#8da889' : '#4f9dbd';
    var headHi = colorOK ? '#a9c2a4' : '#79bcd6';

    var defs =
      '<defs>' +
        '<linearGradient id="' + p + 'bg" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="0" y2="800">' +
          (ai
            ? '<stop offset="0" stop-color="#f3dcc6"/><stop offset=".62" stop-color="#ecc9aa"/><stop offset=".62" stop-color="#c99772"/><stop offset="1" stop-color="#b8835d"/>'
            : '<stop offset="0" stop-color="#f7f6f3"/><stop offset="1" stop-color="#e7e4de"/>') +
        '</linearGradient>' +
        '<radialGradient id="' + p + 'glow" cx="620" cy="160" r="420" gradientUnits="userSpaceOnUse">' +
          '<stop offset="0" stop-color="#ffd2a8" stop-opacity=".9"/><stop offset="1" stop-color="#ffd2a8" stop-opacity="0"/>' +
        '</radialGradient>' +
        '<linearGradient id="' + p + 'gloss" x1="0" y1="0" x2="1" y2="1">' +
          '<stop offset="0" stop-color="#fff" stop-opacity=".75"/><stop offset=".35" stop-color="#fff" stop-opacity="0"/>' +
        '</linearGradient>' +
        '<radialGradient id="' + p + 'cone" cx=".5" cy="0" r="1">' +
          '<stop offset="0" stop-color="#ffe6b0" stop-opacity=".75"/><stop offset="1" stop-color="#ffe6b0" stop-opacity="0"/>' +
        '</radialGradient>' +
        '<filter id="' + p + 'soft" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="14"/></filter>' +
        '<clipPath id="' + p + 'card"><rect x="210" y="90" width="380" height="600" rx="24"/></clipPath>' +
      '</defs>';

    // 背景
    var bg = '<rect width="800" height="800" fill="url(#' + p + 'bg)"/>';
    if (ai) {
      bg += '<rect width="800" height="800" fill="url(#' + p + 'glow)"/>' +
        // 窗光斜纹
        '<g opacity=".22" fill="#fff"><path d="M520 0h70L380 496h-70z"/><path d="M640 0h40L470 496h-40z"/></g>' +
        // 绿植
        '<g transform="translate(92 300)"><rect x="-26" y="150" width="52" height="46" rx="8" fill="#e7d3bd"/>' +
          '<path d="M0 152C-30 90-58 70-70 20 -30 40-6 80 0 152z" fill="#6f8f62"/>' +
          '<path d="M2 152C16 80 44 50 66 10 70 70 40 110 2 152z" fill="#7d9c6d"/>' +
          '<path d="M0 152C-6 100 -2 60 8 0 30 60 20 110 0 152z" fill="#5f7f55"/></g>';
    }
    // 投影
    var shadow = '<ellipse cx="' + (ai ? 430 : 400) + '" cy="706" rx="200" ry="22" fill="#3b2a1f" opacity="' + (ai ? .32 : .16) + '" filter="url(#' + p + 'soft)"/>';

    // 包装卡
    var card =
      '<g>' +
        '<rect x="210" y="90" width="380" height="600" rx="24" fill="#fbfaf7" stroke="#e2ddd3" stroke-width="2"/>' +
        '<g clip-path="url(#' + p + 'card)"><rect x="210" y="90" width="380" height="176" fill="#23384f"/>' +
        '<rect x="210" y="262" width="380" height="4" fill="#8da889"/></g>';

    // 挂孔（欧式挂孔：中间圆孔 + 两侧长条）
    var slot = 'M362 133a9 9 0 0 1 9-9h12.6a17 17 0 0 1 32.8 0H429a9 9 0 0 1 0 18h-12.6a17 17 0 0 1-32.8 0H371a9 9 0 0 1-9-9z';
    if (holeOK) {
      card += '<path d="' + slot + '" fill="url(#' + p + 'bg)"/>' +
              '<path d="' + slot + '" fill="none" stroke="#0f1b28" stroke-opacity=".55" stroke-width="2.4"/>';
    } else {
      card += '<path d="' + slot + '" fill="#2b4561"/>' +
              '<path d="' + slot + '" fill="none" stroke="#3a5776" stroke-width="1.2" stroke-dasharray="3 3" opacity=".7"/>';
    }

    // 品牌字
    if (brandOK) {
      card += '<text x="400" y="222" text-anchor="middle" font-family="Arial Black, Arial, sans-serif" font-weight="900" font-size="58" letter-spacing="8" fill="#ffffff">LUMO</text>';
    } else {
      card += '<text x="400" y="222" text-anchor="middle" font-family="Arial Black, Arial, sans-serif" font-weight="900" font-size="58" letter-spacing="5" fill="#f2f2f2" transform="skewX(-9) translate(34 0)">LUNO</text>';
    }
    card += '<text x="400" y="250" text-anchor="middle" font-family="Arial, sans-serif" font-size="13" letter-spacing="5" fill="#ffffff" fill-opacity=".72">FOLDING DESK LAMP</text>';

    // 透明吸塑窗
    card += '<rect x="250" y="286" width="300" height="330" rx="20" fill="#eef1ee" stroke="#d6dad5" stroke-width="2"/>';

    // 台灯
    card +=
      '<path d="M455 352 L300 560 L500 560 Z" fill="url(#' + p + 'cone)" opacity=".7"/>' +
      '<rect x="300" y="556" width="200" height="36" rx="12" fill="#ece8e1" stroke="#cbc5b9" stroke-width="2"/>' +
      '<line x1="336" y1="556" x2="384" y2="420" stroke="#bfb9ad" stroke-width="13" stroke-linecap="round"/>' +
      '<line x1="384" y1="420" x2="448" y2="338" stroke="#bfb9ad" stroke-width="11" stroke-linecap="round"/>' +
      '<circle cx="384" cy="420" r="11" fill="#d8d2c6" stroke="#b5aea1" stroke-width="2"/>' +
      '<circle cx="336" cy="556" r="10" fill="#d8d2c6"/>' +
      '<g transform="rotate(-24 452 318)"><rect x="392" y="296" width="124" height="42" rx="21" fill="' + head + '"/>' +
        '<rect x="402" y="300" width="96" height="10" rx="5" fill="' + headHi + '" opacity=".8"/>' +
        '<rect x="404" y="330" width="100" height="6" rx="3" fill="#fff6d8" opacity=".9"/></g>';
    if (portOK) {
      card += '<rect x="477" y="567" width="17" height="9" rx="4.5" fill="#3a3a3a"/>' +
              '<rect x="480" y="570" width="11" height="3" rx="1.5" fill="#777"/>';
    }

    // 吸塑高光
    card += '<rect x="250" y="286" width="300" height="330" rx="20" fill="url(#' + p + 'gloss)"/>';

    // 卖点文案与条码
    card += '<text x="242" y="652" font-family="system-ui, PingFang SC, Noto Sans CJK SC, sans-serif" font-size="15" fill="#6b6458">3 档色温 · USB-C · 12h 续航</text>';
    var bars = '';
    var xs = [0, 4, 7, 12, 14, 19, 23, 26, 30, 35, 37, 42, 46, 49, 53, 57, 60, 64, 68, 71];
    for (var i = 0; i < xs.length; i++) bars += '<rect x="' + (486 + xs[i]) + '" y="638" width="' + (i % 3 === 0 ? 2.6 : 1.4) + '" height="26" fill="#333"/>';
    card += bars + '</g>';

    return defs + bg + shadow + card;
  }

  global.QCScene = { render: render };
})(window);
