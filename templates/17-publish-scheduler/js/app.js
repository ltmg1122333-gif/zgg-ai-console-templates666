const base = Date.parse(data.week + "T00:00:00Z"),
  DAY = 86400000,
  fmt = (d) => new Date(base + d * DAY).toISOString().slice(0, 10),
  dow = ["一", "二", "三", "四", "五", "六", "日"],
  statusName = {
    queued: "排队",
    review: "审核中",
    published: "已发",
    failed: "失败",
  },
  state = {
    scheduled: data.scheduled,
    backlog: data.backlog,
    range: [0, 6],
    month: 0,
    selectEnd: false,
    start: 18,
    end: 22,
    day: 0,
    week: 0,
    now: 12,
    pending: null,
    undo: null,
  };
function hh(h) {
  return String(h).padStart(2, "0") + ":00";
}
function assign(c, day, platform, hour) {
  Object.assign(c, {
    day,
    platform,
    hour,
    at: fmt(day) + " " + hh(hour),
    status: "queued",
  });
}
for (let c of state.scheduled) assign(c, c.day, c.platform, c.hour);
$("main").innerHTML =
  '<div class="heading between"><div><div class="tag">内容发布　 /　冬季档期</div><h1>Schedule Your <i>Week.</i></h1></div><div class="row">' +
  btn("▶ 快进一天", "advance") +
  btn("＋ 排期", "drawer", "mobile") +
  '</div></div><div class="desk"><section class="board"><div class="between"><div><div class="tag">Publishing calendar</div><h2 id="weekTitle"></h2></div><div>' +
  btn("‹", "prev", "", 'aria-label="上一周"') +
  btn("›", "next", "", 'aria-label="下一周"') +
  '</div></div><div id="days"></div><div id="board"></div><div class="between legend"><span>● 排队　◌ 审核　✓ 已发　! 失败</span><span id="sim"></span></div></section><aside id="side"></aside></div>';
function toolsUI() {
  let date = new Date(base);
  date.setUTCDate(1);
  date.setUTCMonth(date.getUTCMonth() + state.month);
  let off = (date.getUTCDay() + 6) % 7,
    first = Math.round((+date - base) / DAY),
    m = date.getUTCMonth();
  let days = "";
  for (let i = 0; i < off; i++) days += "<span></span>";
  for (let i = 0; new Date(+date + i * DAY).getUTCMonth() === m; i++) {
    let d = first + i,
      edge = state.range.includes(d);
    days += btn(
      i + 1,
      "date:" + d,
      edge ? "edge" : d > state.range[0] && d < state.range[1] ? "inside" : "",
    );
  }
  return (
    '<div class="between"><h3>待排内容</h3><b>' +
    state.backlog.length +
    '</b></div><div class="queue">' +
    state.backlog
      .map(
        (c) =>
          '<button draggable="true" data-drag="' +
          c.id +
          '" data-act="choose:' +
          c.id +
          '" class="' +
          (state.pending === c.id ? "on" : "") +
          '">⠿　' +
          esc(c.title) +
          "</button>",
      )
      .join("") +
    (state.backlog.length ? "" : "✓ 全部已安排") +
    '</div><div class="between month">' +
    btn("‹", "month:-1", "", 'aria-label="上月"') +
    "<b>" +
    date.getUTCFullYear() +
    " 年 " +
    (m + 1) +
    " 月</b>" +
    btn("›", "month:1", "", 'aria-label="下月"') +
    '</div><div class="cal">' +
    dow.map((x) => "<small>" + x + "</small>").join("") +
    days +
    '</div><small class="range">' +
    fmt(state.range[0]) +
    " → " +
    fmt(state.range[1]) +
    '</small><div class="times"><label>开始 <select data-hour="start">' +
    options(state.start) +
    '</select></label><label>截止 <select data-hour="end">' +
    options(state.end) +
    "</select></label></div>" +
    btn(
      "一键排期　↗",
      "auto",
      "primary",
      state.backlog.length ? "" : "disabled",
    )
  );
}
function options(h) {
  return Array.from(
    { length: 24 },
    (_, i) =>
      "<option " +
      (h === i ? "selected" : "") +
      ' value="' +
      i +
      '">' +
      hh(i) +
      "</option>",
  ).join("");
}
function render() {
  let monday = state.week * 7;
  $("#weekTitle").textContent =
    fmt(monday).slice(5) + " — " + fmt(monday + 6).slice(5);
  $("#sim").textContent =
    "模拟时钟 " +
    fmt(Math.floor(state.now / 24)).slice(5) +
    " " +
    hh(state.now % 24);
  $("#days").innerHTML = dow
    .map((n, i) =>
      btn(
        "周" + n + " <b>" + Number(fmt(monday + i).slice(-2)) + "</b>",
        "day:" + (monday + i),
        state.day === monday + i ? "on" : "",
      ),
    )
    .join("");
  $("#board").innerHTML = data.platforms
    .map(
      (p) =>
        '<div class="lane"><div class="platform">' +
        p.name +
        "</div>" +
        dow
          .map((_, i) => {
            let day = monday + i,
              list = state.scheduled
                .filter((c) => c.platform === p.id && c.day === day)
                .sort((a, b) => a.hour - b.hour);
            return (
              '<div class="cell ' +
              (day === state.day ? "visible " : "") +
              (day === Math.floor(state.now / 24) ? "now" : "") +
              '" data-day="' +
              day +
              '" data-platform="' +
              p.id +
              '">' +
              list
                .map((c) => {
                  let clash = list.some((v) => v !== c && v.hour === c.hour);
                  return btn(
                    "<small>" +
                      hh(c.hour) +
                      " · " +
                      (c.status === "failed"
                        ? "失败 / 重试"
                        : statusName[c.status]) +
                      "</small><b>" +
                      esc(c.title) +
                      "</b>" +
                      (clash ? "<em>间隔过近</em>" : ""),
                    "card:" + c.id,
                    "post " + c.status + (clash ? " clash" : ""),
                    c.status === "queued"
                      ? 'draggable="true" data-drag="' + c.id + '"'
                      : "",
                  );
                })
                .join("") +
              btn(
                state.pending ? "＋ 放入此处" : "＋",
                "put:" + day + ":" + p.id,
                "put",
                'aria-label="排到' + p.name + fmt(day) + '"',
              ) +
              "</div>"
            );
          })
          .join("") +
        "</div>",
    )
    .join("");
  $("#side").innerHTML = toolsUI();
  if ($("dialog").open && $("#drawer")) $("#drawer").innerHTML = toolsUI();
  if (state.undo)
    $("#sim").insertAdjacentHTML("afterbegin", btn("撤销删除", "undo"));
}
function take(id, day, p, hour) {
  let i = state.backlog.findIndex((v) => v.id === id);
  if (i < 0) {
    let c = state.scheduled.find((v) => v.id === id && v.status === "queued");
    if (c) {
      assign(c, day, p, hour);
      state.pending = null;
    }
    return;
  }
  let [c] = state.backlog.splice(i, 1);
  assign(c, day, p, hour);
  state.scheduled.push(c);
  state.pending = null;
}
function auto() {
  let count = state.backlog.length,
    days = state.range[1] - state.range[0] + 1;
  state.backlog.slice().forEach((c, i) => {
    let d = state.range[0] + (i % days),
      p = data.platforms[i % 4].id,
      slots = Array.from(
        { length: state.end - state.start + 1 },
        (_, n) => state.start + ((i + n) % (state.end - state.start + 1)),
      );
    let h = slots.find(
      (h) =>
        !state.scheduled.some(
          (x) => x.day === d && x.platform === p && x.hour === h,
        ),
    );
    take(c.id, d, p, h ?? slots[0]);
  });
  state.week = Math.floor(state.range[0] / 7);
  state.day = state.range[0];
  if ($("dialog").open) $("dialog").close();
  render();
  let added = state.scheduled.slice(-count);
  added.forEach((c, i) =>
    anim(
      $('[data-act="card:' + c.id + '"]'),
      [
        { opacity: 0, transform: "translate(25px,-14px) scale(.85)" },
        { opacity: 1, transform: "none" },
      ],
      { duration: 450, delay: i * 120, fill: "backwards" },
    ),
  );
  toast("已安排 " + count + " 条内容");
}
function publish(c, retry = false) {
  c.status = "review";
  setTimeout(() => {
    if (!state.scheduled.includes(c) || c.status !== "review") return;
    c.status = c.id === data.failRule.id && !retry ? "failed" : "published";
    render();
  }, 600);
}
function action(a) {
  let [k, v, p] = a.split(":"),
    c = state.scheduled.find((x) => x.id === v);
  if (k === "advance") {
    state.now += 24;
    let day = Math.floor(state.now / 24);
    state.day = day;
    state.week = Math.floor(day / 7);
    for (let x of state.scheduled)
      if (x.day * 24 + x.hour <= state.now && x.status === "queued") publish(x);
    render();
  }
  if (k === "retry" && c?.status === "failed") {
    $("dialog").close();
    c.status = "queued";
    render();
    setTimeout(() => {
      if (state.scheduled.includes(c)) {
        publish(c, true);
        render();
      }
    }, 220);
  }
  if (k === "drawer")
    dialog("安排发布", '<div id="drawer">' + toolsUI() + "</div>");
  if (k === "prev" || k === "next") {
    state.week += k === "next" ? 1 : -1;
    state.day = state.week * 7;
    render();
  }
  if (k === "day") {
    state.day = +v;
    render();
  }
  if (k === "auto" && state.backlog.length) auto();
  if (k === "month") {
    state.month += +v;
    render();
  }
  if (k === "date") {
    let d = +v;
    if (!state.selectEnd) state.range = [d, d];
    else
      state.range = [Math.min(d, state.range[0]), Math.max(d, state.range[0])];
    state.selectEnd = !state.selectEnd;
    render();
  }
  if (k === "choose") {
    state.pending = v;
    if ($("dialog").open) $("dialog").close();
    render();
    toast("点目标日期的平台格安排发布");
  }
  if (k === "put") {
    if (state.pending) {
      take(state.pending, +v, p, state.start);
      render();
    } else if (state.backlog.length) {
      dialog(
        "选择待排内容",
        state.backlog
          .map((x) => btn(esc(x.title), "place:" + x.id + ":" + v + ":" + p))
          .join(""),
      );
    } else toast("已无待排内容");
  }
  if (k === "place") {
    take(v, +p, a.split(":")[3], state.start);
    $("dialog").close();
    render();
  }
  if (k === "card" && c) {
    dialog(
      c.title,
      "<p>" +
        data.platforms.find((x) => x.id === c.platform).name +
        " · " +
        c.at +
        " · " +
        statusName[c.status] +
        "</p>" +
        (c.status === "failed"
          ? "<p>" +
            data.failRule.reason +
            "</p>" +
            btn("替换封面并重试", "retry:" + v, "primary")
          : c.status === "queued"
            ? btn("调整排期", "choose:" + v)
            : "") +
        btn("删除排期", "delete:" + v),
    );
  }
  if (k === "delete" && c) {
    state.undo = c;
    state.scheduled = state.scheduled.filter((x) => x !== c);
    $("dialog").close();
    render();
    toast("排期已移除，可撤销");
  }
  if (k === "undo" && state.undo) {
    let c = state.undo;
    state.scheduled.push(c);
    state.undo = null;
    if (c.status === "review") publish(c);
    render();
  }
}
document.addEventListener("change", (e) => {
  let k = e.target.dataset.hour;
  if (!k) return;
  state[k] = +e.target.value;
  if (state.start > state.end)
    state[k === "start" ? "end" : "start"] = state[k];
  render();
});
document.addEventListener("dragstart", (e) => {
  if (e.target.dataset.drag)
    e.dataTransfer.setData("text/plain", e.target.dataset.drag);
});
$("#board").ondragover = (e) => {
  let c = e.target.closest(".cell");
  if (c) {
    e.preventDefault();
    $$(".over").forEach((x) => x.classList.remove("over"));
    c.classList.add("over");
    c.dataset.estimate = hh(state.start);
  }
};
$("#board").ondrop = (e) => {
  e.preventDefault();
  let c = e.target.closest(".cell");
  if (c)
    take(
      e.dataTransfer.getData("text/plain"),
      +c.dataset.day,
      c.dataset.platform,
      state.start,
    );
  render();
};
document.addEventListener("dragend", () =>
  $$(".over").forEach((x) => x.classList.remove("over")),
);
window.App = { state };
render();
