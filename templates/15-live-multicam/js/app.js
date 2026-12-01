const state = {
    main: "host",
    cams: data.cams.map((c) => ({ ...c, status: "online" })),
    highlights: [],
    stats: data.stats,
    elapsed: 0,
    live: true,
    unread: 2,
    monitor: true,
  },
  reconnecting = new Map();
let lost = false,
  clockId;
function portrait(co) {
  let skin = co ? "#bd896e" : "#d5a68b",
    hair = co ? "#382e38" : "#473735",
    shirt = co ? "#545575" : "#46594e";
  return (
    '<g transform="translate(' +
    (co ? 28 : 0) +
    ' 0)"><path d="M48 235q5-83 87-93l43 3q69 3 83 90z" fill="' +
    shirt +
    '"/><path d="m124 127 4 27q15 22 40 0l-5-37z" fill="' +
    skin +
    '"/><path d="M102 83q-3-47 44-50 44 0 50 48l-7 32q-11 30-37 33-31-2-43-29z" fill="' +
    skin +
    '"/><path d="M100 99q-16-73 43-75 58-6 57 69l-9 4-6-28q-23 5-42-10-15 19-37 22v18z" fill="' +
    hair +
    '"/><path d="m127 101 8-2m26-2 9 1m-28 21q8 4 15-1" fill="none" stroke="#674a42" stroke-width="3" stroke-linecap="round"/><path d="m104 91-2 17m88-23 1 23" stroke="#38333b" stroke-width="8" stroke-linecap="round"/><path d="M189 104q7 19-23 20" fill="none" stroke="#38333b" stroke-width="3"/></g>'
  );
}
function art(c) {
  let base =
    '<rect width="320" height="218" fill="' +
    c.hue +
    '"/><path d="M0 8L144 0 70 218H0z" fill="white" opacity=".17"/><circle cx="262" cy="46" r="59" fill="#f8edda" opacity=".45"/>';
  let fg;
  if (c.id === "host" || c.id === "co") fg = portrait(c.id === "co");
  else if (c.id === "prod")
    fg =
      '<path d="M0 171l320-22v69H0z" fill="#ded7bd"/><g transform="translate(5 -28) scale(.94)">' +
      StudioArt.object("lamp", "#a3b7a3") +
      "</g>";
  else if (c.id === "wide")
    fg =
      '<rect x="30" y="30" width="118" height="100" fill="#d7cfbb"/><g transform="translate(54 25) scale(.69)">' +
      portrait(false) +
      '</g><path d="M0 158h320v60H0z" fill="#766958"/><g transform="translate(156 20) scale(.62)">' +
      StudioArt.object("lamp", "#d8cfad") +
      "</g>";
  else if (c.id === "chat")
    fg =
      '<g transform="translate(32 40)">' +
      ["林 · 色温可以调吗？", "乔 · 想看折叠效果", "余 · 已经收到啦"]
        .map(
          (s, i) =>
            '<rect y="' +
            i * 45 +
            '" width="' +
            (206 - i * 12) +
            '" height="32" rx="16" fill="#f0f1e5"/><text x="15" y="' +
            (i * 45 + 21) +
            '" font-size="14" fill="#29423d">' +
            s +
            "</text>",
        )
        .join("") +
      "</g>";
  else
    fg =
      '<text x="30" y="69" font-size="13" fill="#334156">实时访问</text><text x="28" y="112" font-size="38" fill="#243851">12.48k</text><path d="M30 173l30-19 25 7 25-21 29 9 25-24 28 9 25-16 30 4 38-26" fill="none" stroke="#464c74" stroke-width="6"/>';
  return StudioArt.svg(base + fg, "0 0 320 218");
}
function stamp() {
  let s = 20 * 3600 + state.elapsed;
  return [Math.floor(s / 3600) % 24, Math.floor(s / 60) % 60, s % 60]
    .map((x) => String(x).padStart(2, "0"))
    .join(":");
}
function hist() {
  return (
    state.highlights
      .map(
        (h) =>
          '<p class="event"><time>' + h.at + "</time> " + h.reason + "</p>",
      )
      .join("") || "<small>标记后将在这里显示时间与机位。</small>"
  );
}
$("main").innerHTML =
  '<div class="upper"><div class="between room"><div><div class="tag">直播导播台　 /　LUMO</div><h1>夜读专场</h1></div><div class="row">' +
  btn("评论 · 2", "chat") +
  btn("高光记录", "history") +
  '</div></div><div class="board"><section id="cams"></section><aside><div class="between"><b>当前主画面</b><small id="air"></small></div><div id="program"></div><div class="stats"><span>在线人数<b id="online"></b></span><span>成交额<b id="gmv"></b></span></div><h3>高光时刻</h3><div id="hist"></div></aside></div></div><div class="controls">' +
  btn("◉", "mainview", "round", 'aria-label="查看主画面"') +
  btn("监听", "monitor", "round") +
  btn("麦克风", "micMain", "round") +
  btn("✦ 标记高光", "mark", "highlight") +
  btn("■ 下播", "end", "end") +
  "</div>";
const cam = (id) => state.cams.find((c) => c.id === id);
function visuals(c) {
  return (
    '<div class="feed ' +
    (!state.live
      ? "ended"
      : c.status === "offline" || c.status === "connecting"
        ? "noise"
        : !c.mic
          ? "muted"
          : "") +
    '">' +
    art(c) +
    (state.live && c.status !== "online"
      ? '<canvas class="static"></canvas>'
      : "") +
    "</div>"
  );
}
function draw() {
  let c = cam(state.main);
  $("#cams").innerHTML = state.cams
    .map(
      (x, i) =>
        '<div class="cam ' +
        (x.id === state.main ? "selected" : "") +
        '" style="--i:' +
        i +
        '"><button class="pick" aria-label="' +
        x.name +
        '" data-act="cam:' +
        x.id +
        '">' +
        visuals(x) +
        "<span>" +
        x.name +
        "</span></button>" +
        btn(
          x.mic
            ? x.speaking
              ? '<i class="wave"><b></b><b></b><b></b><b></b><b></b></i>'
              : "♪"
            : "⊘",
          "mic:" + x.id,
          "glassbtn",
          'aria-label="' +
            x.name +
            (x.mic ? "静音" : "开麦") +
            '" aria-pressed="' +
            x.mic +
            '"',
        ) +
        (x.id === state.main && state.live
          ? '<small class="live">● LIVE</small>'
          : "") +
        (x.status !== "online" && state.live
          ? btn(
              x.status === "connecting" ? "正在重连…" : "信号中断 · 重连",
              "reconnect:" + x.id,
              "retry",
            )
          : !state.live
            ? '<em class="off">已下播</em>'
            : "") +
        "</div>",
    )
    .join("");
  $("#program").innerHTML = visuals(c) + "<label>" + c.name + "</label>";
  $("#air").textContent = state.live ? "● 正在直播" : "已下播";
  $("#hist").innerHTML = hist();
  for (let b of $$(".controls button,.glassbtn,.pick"))
    b.disabled = !state.live;
  $("[data-act=monitor]").setAttribute("aria-pressed", state.monitor);
  $("[data-act=micMain]").setAttribute("aria-pressed", c.mic);
  stats();
  paintNoise();
}
function paintNoise() {
  for (let c of $$(".static")) {
    c.width = 96;
    c.height = 64;
    let ctx = c.getContext("2d"),
      image = ctx.createImageData(c.width, c.height);
    for (let i = 0; i < image.data.length; i += 4) {
      let v = Math.floor(65 + Math.random() * 140);
      image.data.set([v, v, v, 255], i);
    }
    ctx.putImageData(image, 0, 0);
  }
}
function stats() {
  for (let [id, key, prefix] of [
    ["online", "online", ""],
    ["gmv", "gmv", "¥"],
  ]) {
    const el = $("#" + id),
      n = state.stats[key],
      prev = Number(el.dataset.target || n);
    if (el.dataset.target === String(n)) continue;
    el.dataset.target = n;
    const start = performance.now();
    cancelAnimationFrame(el._raf);
    function step(now) {
      let t = reduce() ? 1 : Math.min(1, (now - start) / 400);
      el.textContent =
        prefix + Math.round(prev + (n - prev) * t).toLocaleString();
      if (t < 1) el._raf = requestAnimationFrame(step);
    }
    step(start);
  }
  $("[data-act=chat]").textContent = "评论 · " + state.unread;
}
function tick(n = 1) {
  if (!state.live) return;
  let prev = state.elapsed;
  state.elapsed += n;
  let intervals = Math.floor(state.elapsed / 2) - Math.floor(prev / 2);
  state.stats.online += intervals * 3;
  state.stats.gmv += intervals * 11;
  state.unread += Math.floor(state.elapsed / 9) - Math.floor(prev / 9);
  if (state.elapsed >= 40 && !lost) {
    lost = true;
    cam("co").status = "offline";
    draw();
  } else {
    stats();
    if (lost) paintNoise();
  }
}
function full() {
  let c = cam(state.main);
  dialog(
    c.name + " · 主画面",
    btn(visuals(c), "close", "fullscreen", 'aria-label="返回机位宫格"'),
  );
}
function choose(id) {
  let c = cam(id);
  if (!c || c.status !== "online" || !state.live) return;
  let rect = $('[data-act="cam:' + id + '"]').getBoundingClientRect();
  state.main = id;
  draw();
  if (matchMedia("(max-width:700px)").matches) {
    full();
    return;
  }
  let el = $("#program"),
    r = el.getBoundingClientRect();
  anim(
    el,
    [
      {
        transformOrigin: "0 0",
        transform:
          "translate(" +
          (rect.x - r.x) +
          "px," +
          (rect.y - r.y) +
          "px) scale(" +
          rect.width / r.width +
          "," +
          rect.height / r.height +
          ")",
      },
      { transformOrigin: "0 0", transform: "none" },
    ],
    { duration: 500, easing: "cubic-bezier(.22,1,.36,1)" },
  );
}
function action(a) {
  let [k, id] = a.split(":");
  if (k === "chat") {
    state.unread = 0;
    stats();
    dialog("直播评论", "<p>林 · 色温可以调吗？</p><p>乔 · 想看折叠效果。</p>");
  }
  if (k === "history") dialog("高光时刻", hist());
  if (!state.live) return;
  if (k === "cam") choose(id);
  if (k === "mainview") full();
  if (k === "mic" || k === "micMain") {
    let c = cam(k === "mic" ? id : state.main);
    c.mic = !c.mic;
    draw();
    toast(c.name + (c.mic ? "已开麦" : "已静音"));
  }
  if (k === "monitor") {
    state.monitor = !state.monitor;
    draw();
    toast(state.monitor ? "监听已开启" : "监听已关闭");
  }
  if (k === "mark") {
    let reason = {
      host: "主播讲解卖点",
      prod: "产品细节展示",
      wide: "全场互动",
      co: "副播补充说明",
      chat: "评论互动",
      data: "数据变化",
    }[state.main];
    state.highlights.unshift({ at: stamp(), reason });
    $("#hist").innerHTML = hist();
    anim(
      $("#cams"),
      [
        { filter: "brightness(1)" },
        { filter: "brightness(1.5)" },
        { filter: "brightness(1)" },
      ],
      500,
    );
    toast("✦ 已标记 " + stamp());
  }
  if (k === "end")
    dialog(
      "结束直播？",
      '<p>六路机位将结束本次演示直播，高光记录仍可查看。</p><div class="row">' +
        btn("继续直播", "close") +
        btn("确认下播", "confirm", "end") +
        "</div>",
    );
  if (k === "confirm") {
    state.live = false;
    clearInterval(clockId);
    for (let t of reconnecting.values()) clearTimeout(t);
    $("dialog").close();
    draw();
  }
  if (k === "reconnect") {
    let c = cam(id);
    if (c.status !== "offline") return;
    c.status = "connecting";
    draw();
    reconnecting.set(
      id,
      setTimeout(() => {
        c.status = "online";
        reconnecting.delete(id);
        draw();
        toast("信号已恢复");
      }, 1500),
    );
  }
}
window.App = { state, tick };
draw();
clockId = setInterval(() => tick(1), 1000);
