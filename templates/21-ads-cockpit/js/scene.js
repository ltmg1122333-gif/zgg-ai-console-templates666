/* 原创雾港天际线。远近建筑共享确定性布局，刷新后场景保持一致。 */
(() => {
  function skyline(baseline, step, minHeight, range, fill, windows) {
    let shapes = "";
    for (let x = -8, i = 0; x < 640; x += step, i++) {
      const h =
        minHeight +
        Math.abs(Math.sin(i * 4.17 + step) * Math.cos(i * 0.73)) * range;
      const y = baseline - h,
        width = step * 0.86;
      shapes +=
        '<path d="M' +
        x +
        " " +
        baseline +
        "v-" +
        h +
        "h" +
        width +
        "v" +
        h +
        'z" fill="' +
        fill +
        '"/>';
      if (i % 5 === 1)
        shapes +=
          '<path d="M' +
          (x + width * 0.45) +
          " " +
          y +
          'v-8" stroke="' +
          fill +
          '" stroke-width="2"/>';
      if (windows)
        for (let col = 0; col < 3; col++)
          for (let row = 0; row < Math.floor(h / 8) - 1; row++) {
            if (Math.sin(i * 13 + row * 3 + col) > 0.22)
              shapes +=
                '<rect x="' +
                (x + 2 + col * 3.2) +
                '" y="' +
                (y + 4 + row * 7) +
                '" width="1.8" height="2.2" fill="#f6d8a9" opacity=".62"/>';
          }
    }
    return shapes;
  }
  document.getElementById("city").innerHTML =
    '<svg viewBox="0 0 640 520" preserveAspectRatio="xMidYMid slice" xmlns="http://www.w3.org/2000/svg"><defs><linearGradient id="sky" x2=".25" y2="1"><stop stop-color="#374f72"/><stop offset=".36" stop-color="#69839b"/><stop offset=".68" stop-color="#b0a99f"/><stop offset="1" stop-color="#536c80"/></linearGradient><radialGradient id="light"><stop stop-color="#f4cb9b" stop-opacity=".94"/><stop offset=".4" stop-color="#e7ae96" stop-opacity=".56"/><stop offset="1" stop-color="#c69e94" stop-opacity="0"/></radialGradient><linearGradient id="water" x2=".4" y2="1"><stop stop-color="#83929d"/><stop offset=".6" stop-color="#4b677f"/><stop offset="1" stop-color="#2e4e68"/></linearGradient><filter id="mist"><feGaussianBlur stdDeviation="3"/></filter></defs><rect width="640" height="520" fill="url(#sky)"/><ellipse cx="505" cy="260" rx="280" ry="155" fill="url(#light)"/><g filter="url(#mist)"><path d="M0 330 Q90 287 153 300T301 273T449 289T640 255V369H0Z" fill="#758696"/>' +
    skyline(346, 12, 18, 73, "#6d8090", false) +
    "</g>" +
    skyline(368, 17, 16, 78, "#536b7c", true) +
    '<path d="M0 373 Q124 353 219 368T434 360T640 350V520H0Z" fill="url(#water)"/><g stroke="#f7e3c7" opacity=".37">' +
    Array.from({ length: 48 }, (_, i) => {
      let x = (i * 139) % 638,
        y = 374 + ((i * 17) % 108);
      return '<path d="M' + x + " " + y + "h" + (3 + (i % 18)) + '"/>';
    }).join("") +
    '</g><path d="M0 414Q116 387 182 398T320 388L357 392Q207 416 118 414T0 445Z" fill="#334d60"/><g stroke="#bec7c9" stroke-width="1" opacity=".7"><path d="M-15 396Q97 384 193 387M33 388v20m28-22v15m28-18v13m27-14v12m28-13v12"/></g></svg>';
})();
