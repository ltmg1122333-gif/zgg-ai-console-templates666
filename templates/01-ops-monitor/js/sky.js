// 用平滑值噪声生成透明气体纹理；颜色与流速由健康状态控制。
function createNebula(canvas, motion) {
  const ctx = canvas.getContext("2d"),
    texture = document.createElement("canvas");
  texture.width = 620;
  texture.height = 340;
  const tc = texture.getContext("2d"),
    pixels = tc.createImageData(texture.width, texture.height);
  function hash(x, y) {
    let n = Math.imul(x + 17, 374761393) + Math.imul(y + 71, 668265263);
    n = Math.imul(n ^ (n >>> 13), 1274126177);
    return ((n ^ (n >>> 16)) >>> 0) / 4294967295;
  }
  function noise(x, y) {
    const i = Math.floor(x),
      j = Math.floor(y);
    let u = x - i,
      v = y - j;
    u = u * u * (3 - 2 * u);
    v = v * v * (3 - 2 * v);
    const a = hash(i, j),
      b = hash(i + 1, j),
      c = hash(i, j + 1),
      d = hash(i + 1, j + 1);
    return (a + (b - a) * u) * (1 - v) + (c + (d - c) * u) * v;
  }
  function haze(x, y) {
    return (
      noise(x, y) * 0.54 +
      noise(x * 2, y * 2) * 0.26 +
      noise(x * 4, y * 4) * 0.13 +
      noise(x * 8, y * 8) * 0.07
    );
  }
  for (let j = 0; j < 340; j++)
    for (let i = 0; i < 620; i++) {
      const x = i / 620,
        y = j / 340,
        k = (j * 620 + i) * 4,
        warp = haze(x * 4 + 1, y * 4 + 5),
        v = haze(x * 7 + warp * 5, y * 7 + warp * 3),
        ridge =
          y -
          (0.85 - 0.54 * x + 0.16 * Math.sin(5.4 * x) + 0.32 * (warp - 0.5));
      const cloud = Math.exp(-ridge * ridge * 45) * (0.22 + 0.78 * v),
        filament = Math.exp(-Math.abs(ridge + (v - 0.5) * 0.22) * 30);
      const light = Math.min(1, cloud * (0.25 + 0.9 * v) + filament * 0.35);
      pixels.data[k] = 155 + 85 * x;
      pixels.data[k + 1] = 146 + 42 * (1 - x);
      pixels.data[k + 2] = 238;
      pixels.data[k + 3] = Math.min(145, light * light * 185);
    }
  tc.putImageData(pixels, 0, 0);
  const blobs = [
      [0.18, 0.6, 0.55, [27, 44, 122], 0.55, 0.25],
      [0.57, 0.4, 0.5, [42, 31, 107], 0.45, 0.25],
      [0.81, 0.46, 0.55, [110, 26, 44], 0.35, 0.74],
      [0.72, 0.72, 0.42, [90, 22, 80], 0.25, 0.72],
      [0.24, 0.92, 0.46, [18, 58, 90], 0.3, 0.16],
      [0.4, 0.38, 0.42, [38, 50, 113], 0.42, 0.15],
    ],
    stars = Array.from({ length: 220 }, (_, i) => [
      hash(i, 1),
      hash(i, 2),
      hash(i, 3),
      hash(i, 4),
    ]);
  let frame = 0,
    t = 0,
    prev = 0,
    lastPaint = -100,
    current = 0;
  function draw(now) {
    const w = canvas.width,
      h = canvas.height;
    ctx.globalCompositeOperation = "source-over";
    ctx.fillStyle = "#080a19";
    ctx.fillRect(0, 0, w, h);
    ctx.globalCompositeOperation = "screen";
    for (let i = 0; i < blobs.length; i++) {
      const [x, y, size, rgb, calm, alarm] = blobs[i],
        phase = (t / (40 + i * 9)) * Math.PI * 2 + i,
        cx = (x + 0.05 * Math.sin(phase)) * w,
        cy = (y + 0.05 * Math.cos(phase)) * h,
        r = (size + 0.025 * Math.sin(phase)) * w,
        g = ctx.createRadialGradient(cx, cy, 0, cx, cy, r),
        a = calm + (alarm - calm) * current;
      g.addColorStop(0, "rgba(" + rgb + "," + a + ")");
      g.addColorStop(1, "rgba(" + rgb + ",0)");
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, w, h);
    }
    ctx.globalAlpha = 0.94;
    ctx.drawImage(
      texture,
      -0.025 * w + 0.012 * w * Math.sin(t / 32),
      -0.02 * h,
      w * 1.05,
      h * 1.04,
    );
    ctx.globalAlpha = 1;
    if (current > 0) {
      ctx.globalCompositeOperation = "source-atop";
      ctx.fillStyle = "rgba(100,9,25," + 0.48 * current + ")";
      ctx.fillRect(0, 0, w, h);
      ctx.globalCompositeOperation = "screen";
    }
    for (const [x, y, s, p] of stars) {
      ctx.fillStyle =
        "rgba(255,255,255," +
        (0.22 + 0.48 * s + 0.11 * Math.sin(t * 0.6 + p * 25)) +
        ")";
      ctx.beginPath();
      ctx.arc(
        ((x + t * (s + 0.1) * 0.00005) % 1) * w,
        y * h,
        0.25 + s * 0.49,
        0,
        Math.PI * 2,
      );
      ctx.fill();
    }
    lastPaint = now;
  }
  function loop(now) {
    frame = 0;
    if (document.hidden) return;
    if (prev) t += (Math.min(100, now - prev) / 1000) * (1 + 0.6 * current);
    prev = now;
    if (now - lastPaint > 48) draw(now);
    if (motion.matches) frame = requestAnimationFrame(loop);
  }
  function sync() {
    cancelAnimationFrame(frame);
    prev = 0;
    canvas.width = Math.ceil(innerWidth / 2);
    canvas.height = Math.ceil(innerHeight / 2);
    draw(performance.now());
    if (!document.hidden && motion.matches) frame = requestAnimationFrame(loop);
  }
  addEventListener("resize", sync);
  document.addEventListener("visibilitychange", sync);
  motion.addEventListener("change", sync);
  sync();
  return (value) => {
    current = value;
    if (!motion.matches && !document.hidden) draw(performance.now());
  };
}
