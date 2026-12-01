const state = {
    review: "r1",
    reviews: data.reviews,
    schedule: data.schedule,
    speed: 18,
    photos: false,
    destination: "详情页「买家说」",
  },
  timers = new Set();
let previous = "";
const current = () => state.reviews.find((r) => r.id === state.review),
  risk = (r) => r.text.includes("假货");
function editorialArt(r, n) {
  let palettes = {
      bedroom: ["#bda98f", "#978574", "#d5b994"],
      desk: ["#abaaa2", "#76827e", "#cbb494"],
      garden: ["#afb5a0", "#7c8f78", "#c5af8c"],
      kitchen: ["#b5afa0", "#88988f", "#dbbf97"],
    },
    [wall, shadow, wood] = palettes[r.art],
    uid = "ed" + n;
  let windowLight =
    '<path d="M22 10h65v114L0 159v-31z" fill="#fff0ca" opacity=".5"/><path d="M48 10v127m-42-54 76-26" stroke="' +
    wall +
    '" stroke-width="5"/>';
  let print =
    '<rect x="160" y="37" width="52" height="67" fill="#736751"/><rect x="163" y="40" width="46" height="61" fill="#dfd5bc"/><path d="M166 89q13-35 24-15l17-20v44h-41z" fill="' +
    shadow +
    '"/>';
  let books =
    '<path d="M12 229l63-9 27 8-62 11z" fill="#655e52"/><path d="M15 223l59-8 24 7-58 10z" fill="#dcd4b9"/><path d="M18 217l51-8 20 6-49 9z" fill="#888672"/>';
  let lamp =
    '<g transform="translate(-5 26) scale(.82)">' +
    StudioArt.object("lamp", "#b2b6a4") +
    "</g>";
  return StudioArt.svg(
    '<defs><linearGradient id="' +
      uid +
      '" x1="0" x2=".92" y2="1"><stop stop-color="' +
      wall +
      '"/><stop offset="1" stop-color="' +
      shadow +
      '"/></linearGradient></defs><rect width="240" height="270" fill="url(#' +
      uid +
      ')"/>' +
      windowLight +
      print +
      '<path d="M0 197l240-25v98H0z" fill="' +
      wood +
      '"/><path d="M7 257l229-33M17 265l210-27" stroke="#796b56" opacity=".25"/>' +
      books +
      lamp,
    "0 0 240 270",
  );
}
function stream() {
  return state.reviews
    .filter((r) => !state.photos || r.photo)
    .map((r) =>
      btn(
        '<i class="' +
          r.sentiment +
          '"></i><span><b>' +
          r.user +
          "</b><small>" +
          r.text +
          "</small></span>",
        "pick:" + r.id,
        r.id === state.review ? "on" : "",
      ),
    )
    .join("");
}
$("main").innerHTML =
  '<div class="layout"><aside><div class="between"><h3>评价流</h3><small>10 条</small></div><div id="feed"></div></aside><section class="feature"><div class="between top"><span class="tag">Buyer stories　 /　精选评价</span><div>' +
  btn("评价流", "drawer", "mobile") +
  btn("☰", "menu", "", 'aria-label="打开菜单"') +
  '</div></div><div class="portrait"><div class="side" id="side"></div><div id="photo"></div></div><div class="quotation"><b aria-hidden="true">“</b><blockquote id="quote"></blockquote><p id="rating"></p></div><div class="featurebar"><small>精选到</small><h2 id="target"></h2><div class="between"><div><span>12 月 7 日 · 10:00</span>' +
  btn("更改去向 ↗", "destination") +
  '</div><div id="featureAction"></div></div><p id="warning"></p></div></section><section class="upcoming"><div class="title"><div class="tag">社媒与详情页　/　发布安排</div><h1>Upcoming</h1></div><div id="dates"></div></section></div>';
function type(el, text, delay = 0) {
  el.dataset.full = text;
  if (!state.speed || reduce()) {
    el.textContent = text;
    return;
  }
  el.textContent = "";
  let i = 0;
  function write() {
    el.textContent = text.slice(0, ++i);
    if (i < text.length) {
      let t = setTimeout(() => {
        timers.delete(t);
        write();
      }, state.speed);
      timers.add(t);
    }
  }
  let t = setTimeout(() => {
    timers.delete(t);
    write();
  }, delay);
  timers.add(t);
}
function finish() {
  for (let t of timers) clearTimeout(t);
  timers.clear();
  $$("[data-full]").forEach((el) => (el.textContent = el.dataset.full));
}
function schedule(newId) {
  $("#dates").innerHTML = state.schedule
    .map((e, i) =>
      btn(
        "<time><b>" +
          e.day +
          "</b>" +
          e.mon +
          "</time><span><strong>" +
          esc(e.title) +
          "</strong><small>" +
          esc(e.time) +
          "</small></span>",
        "event:" + i,
        "event",
      ),
    )
    .join("");
  if (newId)
    anim(
      $("#dates .event"),
      [
        { opacity: 0, transform: "translateY(-20px)" },
        { opacity: 1, transform: "translateY(3px)" },
        { transform: "none" },
      ],
      550,
    );
}
function feature() {
  let r = current(),
    chosen = state.schedule.find((e) => e.review === r.id);
  $("#target").textContent = chosen?.destination || state.destination;
  $("#featureAction").innerHTML = btn(
    chosen ? "已精选 ✓" : "精选　＋",
    "feature",
    "primary",
    chosen || risk(r) ? "disabled" : "",
  );
  $("#warning").textContent = risk(r) ? "含风险词，需人工复核" : "";
}
function render() {
  finish();
  let r = current();
  $("#feed").innerHTML = stream();
  let photo = $("#photo"),
    n = state.reviews.indexOf(r);
  photo.innerHTML = r.photo
    ? editorialArt(r, n)
    : '<div class="textcard">买家来信 <small>LETTER　/　' +
      String(n + 1).padStart(2, "0") +
      "</small></div>";
  anim(photo, [{ opacity: 0.1 }, { opacity: 1 }], 550);
  type($("#side"), r.user + "　/　" + r.badge);
  type($("#quote"), r.text, 140);
  type(
    $("#rating"),
    "★".repeat(r.stars) +
      "☆".repeat(5 - r.stars) +
      "　·　" +
      r.ago +
      "　·　已带来 ¥" +
      r.gmv.toLocaleString() +
      " 成交",
    260,
  );
  feature();
  schedule();
  previous = r.id;
}
function drawer() {
  dialog(
    state.photos ? "买家秀评价" : "全部评价",
    '<div class="feedlist">' + stream() + "</div>",
  );
}
function action(a) {
  let [k, v] = a.split(":");
  if (k === "pick") {
    if ($("dialog").open) $("dialog").close();
    state.review = v;
    render();
  }
  if (k === "drawer") drawer();
  if (k === "feature") {
    let r = current();
    if (risk(r) || state.schedule.some((e) => e.review === r.id)) return;
    state.schedule.unshift({
      review: r.id,
      destination: state.destination,
      day: 7,
      mon: "Dec",
      title: r.user + " · " + state.destination,
      time: "10:00 – 11:30",
    });
    schedule(r.id);
    feature();
    toast("已加入精选排期");
  }
  if (k === "destination")
    dialog(
      "选择精选去向",
      ["详情页「买家说」", "社媒发布日历"]
        .map((s) => btn(s, "dest:" + s))
        .join(""),
    );
  if (k === "dest") {
    state.destination = v;
    $("dialog").close();
    feature();
  }
  if (k === "event") {
    let e = state.schedule[+v];
    dialog(
      e.title,
      "<p>" +
        e.mon +
        " " +
        e.day +
        " · " +
        e.time +
        "</p>" +
        (e.review
          ? "<blockquote>" +
            esc(state.reviews.find((x) => x.id === e.review).text) +
            "</blockquote>"
          : ""),
    );
  }
  if (k === "menu")
    dialog(
      "ReviewHouse",
      '<div class="menu">' +
        ["全部评价", "买家秀", "排期", "数据", "设置", "导出精选"]
          .map((s) => btn(s, "nav:" + s))
          .join("") +
        "</div>",
    );
  if (k === "nav") {
    if (v === "全部评价" || v === "买家秀") {
      state.photos = v === "买家秀";
      $("#feed").innerHTML = stream();
      drawer();
    }
    if (v === "排期") {
      $("dialog").close();
      $(".upcoming").scrollIntoView({ behavior: "smooth" });
    }
    if (v === "数据") {
      let picks = state.schedule.filter((e) => e.review);
      dialog(
        "精选贡献",
        "<h2>¥" +
          picks
            .reduce(
              (s, e) => s + state.reviews.find((r) => r.id === e.review).gmv,
              0,
            )
            .toLocaleString() +
          "</h2><p>已精选 " +
          picks.length +
          " 条评价 · 累计关联成交</p>",
      );
    }
    if (v === "设置")
      dialog(
        "文字动效",
        btn("逐字显示", "speed:18") + btn("立即显示", "speed:0"),
      );
    if (v === "导出精选") {
      let items = state.schedule
          .filter((e) => e.review)
          .map((e) => ({
            ...e,
            entry: state.reviews.find((r) => r.id === e.review),
          })),
        url = URL.createObjectURL(
          new Blob([JSON.stringify(items, null, 2)], {
            type: "application/json",
          }),
        ),
        link = document.createElement("a");
      link.href = url;
      link.download = "精选评价.json";
      link.click();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
      $("dialog").close();
      toast("已导出 " + items.length + " 条精选评价");
    }
  }
  if (k === "speed") {
    state.speed = +v;
    $("dialog").close();
    render();
  }
}
window.App = { state };
render();
