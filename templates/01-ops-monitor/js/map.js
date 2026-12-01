// 城市坐标仅用于经营热度示意，点阵与 Canvas 尺寸解耦。
window.createHeatMap = function (canvas, cities, motion) {
  const shape = [
    [0.06, 0.36],
    [0.12, 0.31],
    [0.14, 0.23],
    [0.2, 0.22],
    [0.22, 0.14],
    [0.28, 0.17],
    [0.32, 0.12],
    [0.37, 0.19],
    [0.36, 0.25],
    [0.42, 0.28],
    [0.49, 0.3],
    [0.54, 0.33],
    [0.61, 0.29],
    [0.66, 0.24],
    [0.72, 0.25],
    [0.77, 0.18],
    [0.78, 0.1],
    [0.82, 0.04],
    [0.87, 0.1],
    [0.94, 0.07],
    [0.96, 0.11],
    [0.91, 0.21],
    [0.86, 0.24],
    [0.82, 0.32],
    [0.78, 0.36],
    [0.83, 0.39],
    [0.8, 0.43],
    [0.84, 0.49],
    [0.82, 0.57],
    [0.8, 0.65],
    [0.77, 0.72],
    [0.72, 0.79],
    [0.66, 0.78],
    [0.63, 0.85],
    [0.6, 0.81],
    [0.54, 0.8],
    [0.49, 0.76],
    [0.43, 0.78],
    [0.39, 0.72],
    [0.35, 0.65],
    [0.31, 0.69],
    [0.27, 0.61],
    [0.22, 0.6],
    [0.18, 0.54],
    [0.13, 0.53],
    [0.11, 0.44],
  ];
  function inside(x, y) {
    let on = false;
    for (let i = 0, j = shape.length - 1; i < shape.length; j = i++) {
      const [a, b] = shape[i],
        [c, d] = shape[j];
      if (b > y !== d > y && x < ((c - a) * (y - b)) / (d - b) + a) on = !on;
    }
    return on;
  }
  const points = [];
  for (let y = 0.04; y < 0.9; y += 0.035)
    for (let x = 0.05; x < 0.97; x += 0.025) {
      if (inside(x, y)) points.push([x, y]);
    }
  const ctx = canvas.getContext("2d");
  let frame,
    weights = cities.map((c) => c.weight),
    ripples = [],
    started = performance.now() + 1700;
  function draw(now) {
    cancelAnimationFrame(frame);
    const w = canvas.clientWidth,
      h = canvas.clientHeight;
    if (!w || !h) return;
    const d = Math.min(devicePixelRatio, 2);
    if (
      canvas.width !== Math.round(w * d) ||
      canvas.height !== Math.round(h * d)
    ) {
      canvas.width = Math.round(w * d);
      canvas.height = Math.round(h * d);
    }
    ctx.setTransform(d, 0, 0, d, 0, 0);
    ctx.clearRect(0, 0, w, h);
    const width = Math.min(w, h * 2.15),
      ox = (w - width) / 2,
      py = (y) => y * h * 1.1;
    for (const [x, y] of points) {
      if (motion.matches && x > (now - started) / 600) continue;
      let heat = 0;
      cities.forEach(
        (c, i) =>
          (heat = Math.max(
            heat,
            weights[i] * Math.exp(-((x - c.x) ** 2 + (y - c.y) ** 2) * 150),
          )),
      );
      ctx.fillStyle =
        "rgba(255,255,255," +
        (heat > 0.7
          ? 1
          : heat > 0.4
            ? 0.7
            : heat > 0.16
              ? 0.45
              : heat > 0.08
                ? 0.25
                : 0.08) +
        ")";
      ctx.fillRect(
        ox + x * width,
        py(y),
        Math.max(1.4, width * 0.006),
        Math.max(1.4, width * 0.006),
      );
    }
    ripples = ripples.filter((r) => now - r.time < 900);
    if (motion.matches)
      for (const r of ripples) {
        const t = Math.max(0, (now - r.time) / 900),
          c = cities[r.i];
        ctx.beginPath();
        ctx.arc(ox + c.x * width, py(c.y), 2 + 16 * t, 0, 2 * Math.PI);
        ctx.strokeStyle = "rgba(255,255,255," + (1 - t) + ")";
        ctx.stroke();
      }
    if (
      motion.matches &&
      (ripples.length || now - started < 650) &&
      !document.hidden
    )
      frame = requestAnimationFrame(draw);
  }
  const redraw = () => draw(performance.now());
  new ResizeObserver(redraw).observe(canvas);
  motion.addEventListener("change", redraw);
  return (values, hits = []) => {
    weights = values;
    ripples.push(...hits.map((i) => ({ i, time: performance.now() })));
    redraw();
  };
};
