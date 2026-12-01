"use strict";
const StudioArt = (() => {
  let seq = 0;
  function object(kind = "lamp", color = "#9aa9a1") {
    let id = "metal" + ++seq,
      metal = "url(#" + id + ")",
      edge = "#262c32";
    const defs =
      '<defs><linearGradient id="' +
      id +
      '" x1="0" x2=".82" y2="1"><stop stop-color="#f7f1dc"/><stop offset=".22" stop-color="' +
      color +
      '"/><stop offset=".66" stop-color="' +
      color +
      '"/><stop offset="1" stop-color="#394347"/></linearGradient></defs>';
    let art;
    if (kind === "lamp")
      art =
        '<ellipse cx="166" cy="259" rx="82" ry="11" fill="#151c2430"/><path d="M89 246q45-14 119-3l6 9q-57 16-127 0z" fill="' +
        metal +
        '" stroke="' +
        edge +
        '" stroke-width="3"/><path d="m146 243-20-101 63-65" stroke="' +
        edge +
        '" stroke-width="14" fill="none" stroke-linejoin="round"/><path d="m143 239-21-98 63-65" stroke="' +
        metal +
        '" stroke-width="8" fill="none"/><circle cx="126" cy="140" r="10" fill="' +
        metal +
        '" stroke="' +
        edge +
        '" stroke-width="3"/><circle cx="126" cy="140" r="3" fill="' +
        edge +
        '"/><g transform="rotate(22 185 77)"><rect x="151" y="63" width="99" height="19" rx="9" fill="' +
        metal +
        '" stroke="' +
        edge +
        '" stroke-width="3"/><rect x="158" y="78" width="86" height="5" rx="2" fill="#ffefc1"/></g>';
    else if (kind === "speaker")
      art =
        '<g transform="rotate(-9 160 150)"><rect x="83" y="58" width="153" height="197" rx="42" fill="' +
        metal +
        '" stroke="' +
        edge +
        '" stroke-width="3"/><rect x="94" y="74" width="129" height="150" rx="31" fill="#283043"/>' +
        Array.from(
          { length: 14 },
          (_, i) =>
            '<path d="M107 ' +
            (88 + i * 9) +
            'h102" stroke="#93a5bb" stroke-dasharray="2 4" stroke-width="3"/>',
        ).join("") +
        '<circle cx="163" cy="238" r="5" fill="#30384d"/></g>';
    else if (kind === "pot")
      art =
        '<path d="M194 108q85-20 52 68l-35 10" fill="none" stroke="' +
        edge +
        '" stroke-width="16"/><path d="M96 105h107l21 122q-49 36-135 4l9-49-42-60-16-28 18-2 47 54z" fill="' +
        metal +
        '" stroke="' +
        edge +
        '" stroke-width="4"/><ellipse cx="149" cy="104" rx="54" ry="13" fill="' +
        edge +
        '"/><ellipse cx="149" cy="100" rx="46" ry="9" fill="' +
        metal +
        '"/><circle cx="149" cy="89" r="9" fill="' +
        edge +
        '"/>';
    else if (kind === "bottle")
      art =
        '<g transform="rotate(12 160 150)"><rect x="135" y="31" width="52" height="40" rx="16" fill="none" stroke="' +
        edge +
        '" stroke-width="10"/><path d="M127 68h64v24q25 17 25 41v98q0 22-24 24h-66q-24-2-24-25v-96q0-29 25-43z" fill="' +
        metal +
        '" stroke="' +
        edge +
        '" stroke-width="4"/><rect x="121" y="64" width="76" height="27" rx="8" fill="' +
        edge +
        '"/><path d="M121 124v85" stroke="#fff" opacity=".45" stroke-width="7" stroke-linecap="round"/></g>';
    else
      art =
        '<path d="M157 166v71m-46 9h95" stroke="' +
        edge +
        '" stroke-width="14" stroke-linecap="round"/><circle cx="158" cy="127" r="82" fill="' +
        metal +
        '" stroke="' +
        edge +
        '" stroke-width="4"/>' +
        [0, 120, 240]
          .map(
            (a) =>
              '<path transform="rotate(' +
              a +
              ' 158 127)" d="M158 127q-68-61-18-68 42-4 30 59z" fill="' +
              edge +
              '" opacity=".74"/>',
          )
          .join("") +
        [22, 36, 50, 65, 77]
          .map(
            (r) =>
              '<circle cx="158" cy="127" r="' +
              r +
              '" fill="none" stroke="#ebe5cf" stroke-width="2"/>',
          )
          .join("") +
        '<circle cx="158" cy="127" r="13" fill="' +
        metal +
        '"/>';
    return defs + art;
  }
  function svg(body, view = "0 0 320 300") {
    return (
      '<svg viewBox="' +
      view +
      '" aria-hidden="true" xmlns="http://www.w3.org/2000/svg">' +
      body +
      "</svg>"
    );
  }
  function scene(key, n = 0, product = "", variant = 0) {
    let palettes = {
        desk: ["#b5ced1", "#e8d3ae"],
        garden: ["#8ba989", "#c1c79b"],
        bedroom: ["#bdb4ca", "#dabdb1"],
        kitchen: ["#9fbdb8", "#efe2ca"],
        holiday: ["#cea398", "#ecc799"],
      },
      [wall, table] = palettes[key] || palettes.desk;
    let offs = (n * 29 + variant * 13) % 75;
    let bg =
      '<rect width="320" height="300" fill="' +
      wall +
      '"/><path d="M' +
      (20 + offs) +
      " 0h94L" +
      (110 + offs) +
      " 196H" +
      (offs - 34) +
      'z" fill="#fff" opacity=".41"/><path d="M0 202l320-29v127H0z" fill="' +
      table +
      '"/><path d="M0 244l320-41" stroke="#594e3e" opacity=".16"/>';
    let details =
      key === "garden"
        ? '<g fill="#536e50" opacity=".65">' +
          [0, 24, 48, 72]
            .map(
              (x) =>
                '<ellipse cx="' +
                (246 + x) +
                '" cy="' +
                (95 - x / 3) +
                '" rx="13" ry="42" transform="rotate(25 ' +
                (246 + x) +
                ' 95)"/>',
            )
            .join("") +
          "</g>"
        : key === "bedroom"
          ? '<path d="M0 158q54-48 90-5v65H0z" fill="#e9d6d1"/>'
          : key === "holiday"
            ? '<g fill="#fff3c2">' +
              [20, 60, 100, 141, 184, 221, 260, 300]
                .map(
                  (x, i) =>
                    '<circle cx="' +
                    x +
                    '" cy="' +
                    (24 + 12 * Math.sin(i / 2)) +
                    '" r="4"/>',
                )
                .join("") +
              "</g>"
            : key === "kitchen"
              ? '<path d="M0 85h320M0 129h320M60 45v130m60-130v130m60-130v130m60-130v130" stroke="#f6f5e5" opacity=".5"/>'
              : '<g fill="#ece1cb"><rect x="9" y="180" width="64" height="13" rx="2"/><rect x="14" y="168" width="50" height="12" rx="2"/></g>';
    let obj = product
      ? '<image href="' +
        esc(product) +
        '" x="75" y="53" width="193" height="191" preserveAspectRatio="xMidYMid meet"/>'
      : '<g transform="translate(' +
        ((n % 3) * 4 - 5) +
        " " +
        (n % 2) * 5 +
        ')">' +
        object("lamp", "#b3c0aa") +
        "</g>";
    let tones = [
        "#faf0d0",
        "#e1c7b2",
        "#a7bbc9",
        "#dbb48f",
        "#a1b9b1",
        "#d7d3bd",
      ],
      idx = (n + variant) % 6;
    let props = [
      '<path d="M0 248l63-7 28 8-65 11z" fill="#a3886e"/><path d="M0 243l64-7 29 8-67 9z" fill="#e3d6bc"/>',
      '<path d="M241 177h34l-5 26h-23z" fill="#a77558"/><g stroke="#5d7362" stroke-width="3" fill="#88977c"><path d="M256 177v-40m0 22q-22-3-19-20 20 3 19 20m0-7q6-23 21-21-1 14-21 21"/></g>',
      '<g stroke="#fff" opacity=".66" stroke-width="4"><path d="M0 42h320M32 0v168m60-168v171"/></g>',
      '<path d="M235 199l66-10 15 11-63 12z" fill="#6b7980"/><path d="M240 196l59-8 11 7-58 10z" fill="#d5dddc"/>',
      '<rect x="26" y="52" width="70" height="77" fill="#a98469"/><rect x="30" y="56" width="62" height="69" fill="#ddd1af"/><circle cx="61" cy="86" r="21" fill="#a8b4a5"/>',
      '<path d="M209 225l100-12 7 17-101 11z" fill="#b99a79"/><path d="M215 215l91-10 7 9-99 12z" fill="#f6ead6"/>',
    ][idx];
    return svg(
      bg +
        details +
        props +
        '<rect width="320" height="300" fill="' +
        tones[idx] +
        '" opacity=".13"/>' +
        obj,
    );
  }
  return { svg, object, scene };
})();
