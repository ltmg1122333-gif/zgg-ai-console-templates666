const state = {
    t: 0,
    playing: false,
    tracks: data.tracks,
    preset: "original",
    captionStyle: "bold",
    duration: data.duration,
  },
  past = [],
  future = [];
let frame,
  matrixFrame,
  last,
  activeScene = "",
  activeCaption = "",
  exportTimer,
  drag = null;
const clock = (t) =>
  String(Math.floor(t / 60)).padStart(2, "0") +
  ":" +
  String(Math.floor(t) % 60).padStart(2, "0") +
  "." +
  String(Math.floor(t * 100) % 100).padStart(2, "0");
$("main").innerHTML =
  '<section class="desk"><div class="title"><div class="tag">短视频剪辑台　/　LM-FD</div><h1><span>SUMMER</span><span>LAMP</span><span>DROP</span></h1></div><div class="preview"><div id="picture"></div><div class="blurstack">' +
  [1, 1.5, 3, 5, 7, 9]
    .map((b, i) => '<i style="--b:' + b + "px;--r:" + (96 - i * 12) + '%"></i>')
    .join("") +
  '</div><div class="tag badge">✦　LUMO STUDIO</div><strong id="subtitle"></strong><div id="safe" hidden>字幕安全区</div></div><section class="panel"><div class="tag">Color laboratory</div><h2>画面调色</h2><div id="presets"></div><div class="between"><span>字幕样式</span><div id="styles"></div></div>' +
  btn("VIEW EXPORT　↗", "export", "primary") +
  '</section></section><section class="timeline"><div class="between"><div class="row"><b id="time"></b>' +
  btn("▶", "play", "", 'aria-label="播放或暂停"') +
  btn("⟲", "start", "", 'aria-label="回到开头"') +
  btn("⇥", "end", "", 'aria-label="跳到结尾"') +
  "</div><div>" +
  btn("↶", "undo", "", 'aria-label="撤销"') +
  btn("↷", "redo", "", 'aria-label="重做"') +
  '</div></div><div class="scroll"><div id="tracks"></div></div></section><svg width="0" height="0" class="defs" aria-hidden="true"><defs><filter id="grade" color-interpolation-filters="sRGB"><feColorMatrix id="matrix" type="matrix"/></filter>' +
  data.presets
    .map(
      (p) =>
        '<filter id="f' +
        p.id +
        '" color-interpolation-filters="sRGB"><feColorMatrix type="matrix" values="' +
        p.matrix.join(" ") +
        '"/></filter>',
    )
    .join("") +
  "</defs></svg>";
function presets() {
  $("#presets").innerHTML = data.presets
    .map((p) =>
      btn(
        '<div style="filter:url(#f' +
          p.id +
          ')">' +
          StudioArt.scene("desk", 0) +
          "</div><span>" +
          p.name +
          "</span>",
        "preset:" + p.id,
        p.id === state.preset ? "on" : "",
      ),
    )
    .join("");
  $("#styles").innerHTML = ["bold", "light"]
    .map((s, i) =>
      btn(
        i ? "细体" : "粗体",
        "style:" + s,
        state.captionStyle === s ? "on" : "",
      ),
    )
    .join("");
}
function grade(id) {
  let p = data.presets.find((s) => s.id === id);
  if (!p) return;
  cancelAnimationFrame(matrixFrame);
  const node = $("#matrix"),
    from = node.getAttribute("values").split(" ").map(Number),
    start = performance.now();
  state.preset = id;
  presets();
  function step(now) {
    let t = reduce() ? 1 : Math.min(1, (now - start) / 600);
    node.setAttribute(
      "values",
      (t === 1 ? p.matrix : from.map((n, i) => n + (p.matrix[i] - n) * t)).join(
        " ",
      ),
    );
    if (t < 1) matrixFrame = requestAnimationFrame(step);
  }
  step(start);
}
function drawWave(canvas, seed) {
  canvas.width = 1000;
  canvas.height = 32;
  let ctx = canvas.getContext("2d");
  ctx.fillStyle = seed === 7 ? "#c2a2ba" : "#93b1df";
  for (let i = 0; i < 1000; i += 4) {
    let a =
      4 +
      Math.abs(Math.sin(i * 0.047 + seed) * Math.cos(i * 0.031 + seed * 2)) *
        23;
    ctx.fillRect(i, (32 - a) / 2, 2, a);
  }
}
function tracks() {
  let html =
    '<div class="ruler">' +
    [0, 3, 6, 9, 12, 15, 18].map((s) => "<span>" + s + "s</span>").join("") +
    "</div>";
  for (let [k, label] of [
    ["video", "画面"],
    ["captions", "字幕"],
    ["voice", "配音"],
    ["bgm", "音乐"],
  ]) {
    let arr = state.tracks[k];
    html +=
      '<div class="lane ' +
      k +
      '"><label>' +
      label +
      "</label>" +
      (Array.isArray(arr)
        ? arr
            .map(
              (c) =>
                '<button class="clip ' +
                (c.unsafe ? "unsafe" : "") +
                '" data-track="' +
                k +
                '" data-id="' +
                c.id +
                '" aria-label="移动' +
                esc(c.scene || c.text) +
                '" style="left:' +
                (c.start / 18) * 100 +
                "%;width:" +
                ((c.end - c.start) / 18) * 100 +
                '%">' +
                esc(c.scene || c.text) +
                "</button>",
            )
            .join("")
        : "<canvas></canvas>") +
      "</div>";
  }
  $("#tracks").innerHTML = html + '<i id="head"></i>';
  $$("canvas").forEach((c, i) => drawWave(c, i ? 3 : 7));
  $("#tracks").style.setProperty("--beat", (100 * (60 / data.bpm)) / 18 + "%");
  $("[data-act=undo]").disabled = !past.length;
  $("[data-act=redo]").disabled = !future.length;
  update();
}
function setTime(t) {
  state.t = Math.max(0, Math.min(data.duration, t));
  update();
}
function update() {
  const t = state.t,
    c = state.tracks.video.filter((v) => v.start <= t && v.end > t).at(-1),
    sub = state.tracks.captions.filter((v) => v.start <= t && v.end > t).at(-1);
  $("#time").textContent = clock(t);
  $("#head").style.left = (t / 18) * 100 + "%";
  if (activeScene !== (c?.id || "gap")) {
    activeScene = c?.id || "gap";
    $("#picture").innerHTML = c
      ? StudioArt.scene(
          ["desk", "kitchen", "garden", "bedroom", "holiday"][
            +c.id.slice(1) - 1
          ],
          +c.id.slice(1),
        )
      : '<div class="blank">画面间隙</div>';
    anim($("#picture"), [{ opacity: 0.3 }, { opacity: 1 }], 300);
  }
  if (activeCaption !== (sub?.id || "")) {
    activeCaption = sub?.id || "";
    $("#subtitle").textContent = sub?.text || "";
    anim(
      $("#subtitle"),
      [
        { opacity: 0, transform: "translateY(110%)" },
        { opacity: 1, transform: "none" },
      ],
      300,
    );
  }
  $("#safe").hidden = !sub?.unsafe;
  $("#subtitle").style.fontWeight =
    state.captionStyle === "light" ? "300" : "750";
}
function pause() {
  cancelAnimationFrame(frame);
  state.playing = false;
  $("[data-act=play]").textContent = "▶";
}
function play() {
  if (state.playing) return pause();
  if (state.t >= 18) setTime(0);
  state.playing = true;
  last = performance.now();
  $("[data-act=play]").textContent = "Ⅱ";
  function tick(now) {
    if (!state.playing) return;
    setTime(state.t + (now - last) / 1000);
    last = now;
    if (state.t >= 18) pause();
    else frame = requestAnimationFrame(tick);
  }
  frame = requestAnimationFrame(tick);
}
function move(k, id, pos, width) {
  let c = state.tracks[k].find((v) => v.id === id),
    dur = c.end - c.start,
    max = 18 - dur,
    step = 60 / data.bpm,
    beat = Math.round(pos / step) * step,
    snapped =
      (Math.abs(pos - beat) * width) / 18 <= 6 && beat >= 0 && beat <= max;
  c.start = Math.max(0, Math.min(max, snapped ? beat : pos));
  c.end = c.start + dur;
  return snapped;
}
function savePoint(old) {
  past.push(old);
  if (past.length > 20) past.shift();
  future.length = 0;
}
function restore(from, to) {
  if (!from.length) return;
  to.push(clone(state.tracks));
  state.tracks = from.pop();
  tracks();
}
let root = $("#tracks");
root.onpointerdown = (e) => {
  let b = e.target.closest(".clip");
  if (!b) {
    if (e.target.closest(".ruler"))
      setTime(
        ((e.clientX - root.getBoundingClientRect().left) / root.clientWidth) *
          18,
      );
    return;
  }
  pause();
  drag = {
    b,
    k: b.dataset.track,
    id: b.dataset.id,
    x: e.clientX,
    orig: clone(state.tracks),
    start: state.tracks[b.dataset.track].find((v) => v.id === b.dataset.id)
      .start,
  };
  b.setPointerCapture(e.pointerId);
};
root.onpointermove = (e) => {
  if (!drag) return;
  let d = drag,
    w = root.clientWidth,
    c = state.tracks[d.k].find((v) => v.id === d.id);
  let snap = move(d.k, d.id, d.start + ((e.clientX - d.x) / w) * 18, w);
  d.b.style.left = (c.start / 18) * 100 + "%";
  d.b.classList.toggle("snap", snap);
  d.b.textContent = (snap ? "✦ " : "") + clock(c.start);
  setTime(c.start);
};
root.onpointerup = () => {
  if (!drag) return;
  if (JSON.stringify(drag.orig) !== JSON.stringify(state.tracks))
    savePoint(drag.orig);
  drag = null;
  tracks();
};
root.onpointercancel = () => {
  if (drag) {
    state.tracks = drag.orig;
    drag = null;
    tracks();
  }
};
root.onkeydown = (e) => {
  let b = e.target.closest(".clip");
  if (!b || !["ArrowLeft", "ArrowRight"].includes(e.key)) return;
  e.preventDefault();
  let k = b.dataset.track,
    id = b.dataset.id,
    c = state.tracks[k].find((v) => v.id === id);
  savePoint(clone(state.tracks));
  move(
    k,
    id,
    c.start + ((e.key === "ArrowRight" ? 1 : -1) * 60) / data.bpm,
    root.clientWidth,
  );
  tracks();
  $('[data-id="' + id + '"]').focus();
};
function action(a) {
  let [k, v] = a.split(":");
  if (k === "play") play();
  if (k === "start" || k === "end") {
    pause();
    setTime(k === "start" ? 0 : 18);
  }
  if (k === "preset") grade(v);
  if (k === "style") {
    state.captionStyle = v;
    presets();
    update();
  }
  if (k === "undo") restore(past, future);
  if (k === "redo") restore(future, past);
  if (k === "export") {
    pause();
    dialog(
      "导出演示",
      '<p>18 秒 · 9:16 · 本地模拟导出</p><progress max="100" value="0"></progress><h2 id="exported">正在合成…</h2>',
    );
    let p = $("progress"),
      n = 0;
    clearInterval(exportTimer);
    exportTimer = setInterval(() => {
      p.value = n += 10;
      if (n >= 100) {
        clearInterval(exportTimer);
        if ($("#exported")) $("#exported").textContent = "READY";
      }
    }, 140);
  }
}
$("#matrix").setAttribute("values", data.presets[0].matrix.join(" "));
presets();
tracks();
window.App = { state, play, setTime };
