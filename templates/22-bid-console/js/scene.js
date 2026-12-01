/* 本地矢量场景：层叠山脊与溪岸，以及按词意绘制的八张照明场景。 */
const Art = (() => {
  function ridge(w, h, base, amp, phase) {
    let d = "M-5 " + h;
    for (let x = -5; x <= w + 5; x += 5) {
      let y =
        base +
        amp *
          (0.58 * Math.sin(x * 0.013 + phase) +
            0.29 * Math.sin(x * 0.031 - phase) +
            0.13 * Math.cos(x * 0.063 + phase));
      d += " L" + x + " " + y.toFixed(1);
    }
    return d + "V" + h + "Z";
  }
  function landscape() {
    let layers = ["#a7b6af", "#8caaa1", "#78998e", "#65867b", "#4b7167"];
    let hills = layers
      .map(
        (v, i) =>
          '<path fill="' +
          v +
          '" d="' +
          ridge(360, 800, 415 + i * 38, 32 + i * 5, i * 1.67) +
          '"/>',
      )
      .join("");
    let trees = Array.from({ length: 130 }, (_, i) => {
      let x = i * 3 - 12,
        y = 575 + 26 * Math.sin(x * 0.015),
        s = 0.46 + 0.7 * Math.abs(Math.sin(i * 2.81));
      return (
        '<path transform="translate(' +
        x +
        " " +
        y +
        ") scale(" +
        s +
        ')" d="M0 0l4-16 3 9-1-2 4 11z" fill="#3c6358" opacity=".8"/>'
      );
    }).join("");
    return (
      '<svg viewBox="0 0 360 800" preserveAspectRatio="xMidYMid slice"><defs><linearGradient id="sky" x2=".8" y2="1"><stop stop-color="#e5e5d8"/><stop offset=".4" stop-color="#e7ece3"/><stop offset=".67" stop-color="#b1c4c6"/><stop offset="1" stop-color="#d5ddc9"/></linearGradient><radialGradient id="sun"><stop stop-color="#fff8df"/><stop offset="1" stop-color="#fff4d600"/></radialGradient><linearGradient id="veil" x2="0" y2="1"><stop stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#d7e3d5"/></linearGradient></defs><rect width="360" height="800" fill="url(#sky)"/><ellipse class="sun" cx="270" cy="280" rx="145" ry="157" fill="url(#sun)"/>' +
      hills +
      trees +
      '<path d="M265 508q-88 50-4 68t-77 57q-76 20-166 30 256-17 278-55 8-18-31-28-83-24 0-72z" fill="#c5d7ce"/><rect y="490" width="360" height="310" fill="url(#veil)"/></svg>'
    );
  }
  function card(k, i) {
    let lamp =
      i % 3 === 0
        ? '<g stroke-linecap="round"><path d="M113 215l-14-69 42-51" stroke="#2d3936" stroke-width="9" fill="none"/><path d="M112 213l-15-69 42-51" stroke="#c1cfbb" stroke-width="4" fill="none"/><circle cx="99" cy="145" r="6" fill="#cad4c3" stroke="#34423c"/><path d="M133 91l45 16" stroke="#3d5148" stroke-width="12"/><path d="M133 96l43 15" stroke="#f4eac6" stroke-width="3"/><ellipse cx="111" cy="217" rx="28" ry="5" fill="#506159"/></g>'
        : i % 3 === 1
          ? '<path d="M122 209v-71" stroke="#5d5142" stroke-width="5"/><ellipse cx="122" cy="211" rx="28" ry="4" fill="#6d604f"/><path d="M77 143q9-51 45-51t46 51z" fill="#efe1c4"/><ellipse cx="122" cy="143" rx="46" ry="6" fill="#c6b496"/><ellipse cx="122" cy="144" rx="33" ry="3" fill="#fff3d5"/>'
          : '<path d="M116 210q-12-78 18-100" fill="none" stroke="#36414b" stroke-width="6"/><path d="M128 104q17-13 36 15l-7 8-32-17z" fill="#45505d"/><path d="M128 110l29 16" stroke="#fff1c7" stroke-width="4"/><ellipse cx="112" cy="211" rx="26" ry="4" fill="#4c565b"/>';
    let room =
      i % 2
        ? '<rect x="8" y="36" width="79" height="104" fill="#dedccf" opacity=".75"/><path d="M48 36v104m-40-49h79" stroke="' +
          k.hue +
          '" stroke-width="5"/>'
        : '<path d="M-30 165V96a74 74 0 1 1 148 0v53z" fill="#eaecd9" opacity=".52"/><path d="M-30 145q46-42 80-27t66-19v55l-146 21" fill="' +
          k.hue +
          '" opacity=".6"/>';
    let detail =
      i % 2
        ? '<path d="M180 175h27l-5 24h-16z" fill="#aa937c"/><path d="M193 175v-29m0 18q-19-4-15-16 13 2 15 16m0-7q3-19 16-18 2 12-16 18" fill="#526a52" stroke="#526a52" stroke-width="2"/>'
        : '<path d="M15 205l44-5 21 8-47 8z" fill="#6b7367"/><path d="M15 201l44-5 20 7-46 7z" fill="#dfdac8"/>';
    return (
      '<svg viewBox="0 0 240 310" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><defs><linearGradient id="c' +
      i +
      '" x2="1" y2=".8"><stop stop-color="' +
      k.hue +
      '"/><stop offset="1" stop-color="#c0b9a4"/></linearGradient></defs><rect width="240" height="310" fill="url(#c' +
      i +
      ')"/>' +
      room +
      '<path d="M0 193l240-18v135H0z" fill="#a39881"/><path d="M0 227l240-24v107H0z" fill="#6c7468" opacity=".48"/>' +
      detail +
      lamp +
      "</svg>"
    );
  }
  return { landscape, card };
})();
