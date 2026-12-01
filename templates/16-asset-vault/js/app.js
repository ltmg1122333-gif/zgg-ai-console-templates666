const state = {
    assets: data.assets,
    type: "all",
    license: "all",
    hue: null,
    q: "",
    active: "a01",
    selected: [],
    replacing: false,
    replacements: [],
  },
  types = {
    all: "全部",
    image: "商品图",
    video: "视频",
    model: "模特",
    copy: "文案",
  },
  licenses = {
    all: "全部授权",
    expired: "已过期",
    soon: "即将过期",
    valid: "有效授权",
  };
let seq = 25,
  dragDepth = 0;
function status(a) {
  let days = (Date.parse(a.license.until) - Date.parse(data.today)) / 86400000;
  return days < 0 ? "expired" : days <= 30 ? "soon" : "valid";
}
const distance = (x, y) => Math.min(Math.abs(x - y), 360 - Math.abs(x - y));
function visible() {
  let list = state.assets.filter(
    (a) =>
      (state.type === "all" || a.type === state.type) &&
      (state.license === "all" || status(a) === state.license) &&
      [a.title, ...a.tags, a.folder || ""]
        .join(" ")
        .toLowerCase()
        .includes(state.q.toLowerCase()),
  );
  return state.hue === null
    ? list
    : list.sort(
        (a, b) => distance(a.hue, state.hue) - distance(b.hue, state.hue),
      );
}
function art(a) {
  let n = Number(a.id.slice(1));
  if (a.type === "model") return portrait(n);
  if (a.type === "copy")
    return (
      '<div class="wordart"><small>LUMO　/　COPY</small><b>' +
      ["QUIET<br>HOURS", "LESS<br>IS MORE", "LATE<br>LIGHT"][n % 3] +
      "</b></div>"
    );
  return StudioArt.svg(
    '<rect width="320" height="300" fill="hsl(' +
      a.hue +
      ' 34% 76%)"/><path d="M0 245L320 62v238H0z" fill="hsl(' +
      a.hue +
      ' 34% 63%)"/><circle cx="230" cy="65" r="80" fill="#fff" opacity=".17"/>' +
      StudioArt.object(a.art, "hsl(" + a.hue + " 32% 64%)"),
  );
}
$("main").innerHTML =
  '<div class="between greeting"><div class="row"><span class="avatar">A</span><span>欢迎回来 · 素材组 · Ada</span></div><input id="search" type="search" placeholder="搜索素材或标签" aria-label="搜索素材"></div><div class="top between"><h1>Let’s find <strong>the right asset.</strong></h1><span class="tag" id="total"></span></div><div id="filters"></div><div class="space"><section><div id="notice"></div><div id="grid"></div></section><aside id="detail"></aside></div><div class="dock">' +
  btn("⌂", "home", "", 'aria-label="全部素材"') +
  btn("资产库", "home", "current") +
  btn("↑ 上传", "upload") +
  '</div><div id="batch"></div><input type="file" id="file" multiple hidden><div id="drop" hidden>↓ 松手上传</div>';
function detail(a) {
  if (!a) return "<p>选择素材查看引用</p>";
  return (
    '<div class="tag">Asset record　/　' +
    esc(a.id) +
    '</div><div class="heroart">' +
    art(a) +
    "</div><h2>" +
    esc(a.title) +
    "</h2><p>" +
    types[a.type] +
    " · " +
    esc(a.tags.join(" / ")) +
    (a.folder ? " · " + esc(a.folder) : "") +
    '</p><div class="license ' +
    status(a) +
    '">' +
    licenses[status(a)] +
    " · " +
    esc(a.license.until) +
    "</div><h3>使用位置 <small>" +
    a.refs.length +
    "</small></h3>" +
    a.refs
      .map((r, i) =>
        btn(
          (r.startsWith("ad:") ? "◈ 广告" : "▣ 商品") +
            "　" +
            esc(r.split(":")[1]) +
            " ↗",
          "ref:" + i,
        ),
      )
      .join("") +
    (a.refs.length ? "" : "<small>暂无引用</small>") +
    state.replacements
      .filter((log) => log.from === a.id)
      .map(
        (log) =>
          '<p class="replaced">✓ ' +
          esc(log.ref) +
          " 已移至 " +
          esc(log.to) +
          "</p>",
      )
      .join("")
  );
}
function render() {
  let old = Object.fromEntries(
      $$(".tile").map((e) => [e.dataset.id, e.getBoundingClientRect()]),
    ),
    list = visible(),
    active = list.find((a) => a.id === state.active) || list[0];
  state.active = active?.id;
  $("#filters").innerHTML =
    Object.entries(types)
      .map(([k, v]) => btn(v, "type:" + k, k === state.type ? "on" : ""))
      .join("") +
    btn("◐ 色彩", "color", state.hue !== null ? "on" : "") +
    btn(
      licenses[state.license] + " ⌄",
      "license",
      state.license !== "all" ? "on" : "",
    );
  $("#total").textContent = list.length + " / " + state.assets.length + " 素材";
  let ex = state.assets.filter((a) => status(a) === "expired"),
    refs = ex.reduce((s, a) => s + a.refs.length, 0);
  $("#notice").innerHTML =
    state.license === "expired"
      ? '<div class="alert">' +
        ex.length +
        " 个过期素材仍被 " +
        refs +
        " 处引用 " +
        btn(
          refs ? "一键替换" : "✓ 已替换",
          "replace",
          "",
          !refs || state.replacing ? "disabled" : "",
        ) +
        "</div>"
      : "";
  $("#grid").innerHTML =
    list
      .map(
        (a, i) =>
          '<button aria-pressed="' +
          (state.selected.includes(a.id) || a.id === state.active) +
          '" class="tile ' +
          status(a) +
          (a.id === state.active ? " active" : "") +
          (state.selected.includes(a.id) ? " multi" : "") +
          '" data-id="' +
          a.id +
          '" data-act="pick:' +
          a.id +
          '" style="--h:' +
          a.hue +
          ";--delay:" +
          Math.min(6, (i % 4) + Math.floor(i / 4)) * 40 +
          'ms"><div class="art">' +
          art(a) +
          (a.type === "video" ? '<canvas aria-hidden="true"></canvas>' : "") +
          '</div><i class="arrow">↗</i><div class="caption"><small class="t' +
          a.type +
          '">' +
          types[a.type] +
          "</small><b>" +
          esc(a.title) +
          '</b></div><em aria-label="' +
          licenses[status(a)] +
          '"></em></button>',
      )
      .join("") || '<div class="empty">◇<p>换个颜色试试</p></div>';
  $("#detail").innerHTML = detail(active);
  $("#batch").innerHTML = state.selected.length
    ? "已选 " +
      state.selected.length +
      " 项 " +
      ["打标签", "移动", "删除", "清除"]
        .map((v) => btn(v, "batch:" + v))
        .join("")
    : "";
  for (let el of $$(".tile")) {
    let p = old[el.dataset.id],
      r = el.getBoundingClientRect();
    if (p && (p.x !== r.x || p.y !== r.y))
      anim(
        el,
        [
          {
            transform: "translate(" + (p.x - r.x) + "px," + (p.y - r.y) + "px)",
          },
          { transform: "none" },
        ],
        320,
      );
    let c = el.querySelector("canvas");
    if (c) {
      let raf;
      el.onpointerenter = () => {
        if (reduce()) return;
        const ctx = c.getContext("2d");
        function draw(t) {
          if (!c.isConnected) return;
          ctx.clearRect(0, 0, 300, 150);
          let x = ((t / 16) % 400) - 80;
          ctx.fillStyle = "#202331a8";
          ctx.fillRect(7, 8, 63, 15);
          ctx.fillStyle = "white";
          ctx.font = "10px monospace";
          ctx.fillText(
            "▶ 00:" + String(Math.floor(t / 1000) % 15).padStart(2, "0"),
            12,
            19,
          );
          ctx.fillStyle = "#fff4";
          ctx.beginPath();
          ctx.moveTo(x, 0);
          ctx.lineTo(x + 35, 0);
          ctx.lineTo(x - 20, 150);
          ctx.lineTo(x - 55, 150);
          ctx.fill();
          raf = requestAnimationFrame(draw);
        }
        raf = requestAnimationFrame(draw);
      };
      el.onpointerleave = () => {
        cancelAnimationFrame(raf);
        c.getContext("2d").clearRect(0, 0, 300, 150);
      };
    }
  }
}
function color() {
  dialog(
    "按主色相排序",
    '<canvas id="wheel" width="200" height="200" aria-label="色相环"></canvas><label>色相角度 <input id="hue" type="range" min="0" max="359" value="' +
      (state.hue ?? 240) +
      '"></label>' +
      btn("应用色相", "hue"),
  );
  let c = $("#wheel"),
    ctx = c.getContext("2d");
  for (let d = 0; d < 360; d++) {
    ctx.beginPath();
    ctx.arc(100, 100, 75, (d * Math.PI) / 180, ((d + 1.5) * Math.PI) / 180);
    ctx.lineWidth = 44;
    ctx.strokeStyle = "hsl(" + d + " 72% 62%)";
    ctx.stroke();
  }
  c.onclick = (e) => {
    let r = c.getBoundingClientRect();
    state.hue =
      (360 +
        (Math.atan2(
          e.clientY - r.y - r.height / 2,
          e.clientX - r.x - r.width / 2,
        ) *
          180) /
          Math.PI) %
      360;
    $("dialog").close();
    render();
  };
}
function upload(files) {
  let added = Array.from(files).map((f) => ({
    id: "a" + seq++,
    type: f.type.startsWith("video")
      ? "video"
      : f.type.startsWith("text")
        ? "copy"
        : "image",
    title: f.name,
    hue: 215,
    tags: ["新上传"],
    art: "lamp",
    license: { until: "2027-12-01" },
    refs: [],
  }));
  if (!added.length) return;
  state.assets.unshift(...added);
  Object.assign(state, {
    type: "all",
    license: "all",
    hue: null,
    q: "",
    active: added[0].id,
  });
  $("#search").value = "";
  render();
  toast("已添加 " + added.length + " 项演示素材");
}
let shift = false;
document.addEventListener("click", (e) => (shift = e.shiftKey), true);
function action(a) {
  let [op, v] = a.split(":");
  if (op === "type") {
    state.type = v;
    render();
  }
  if (op === "license")
    dialog(
      "授权状态",
      Object.entries(licenses)
        .map(([k, t]) => btn(t, "lic:" + k))
        .join(""),
    );
  if (op === "lic") {
    state.license = v;
    $("dialog").close();
    render();
  }
  if (op === "color") color();
  if (op === "hue") {
    state.hue = +$("#hue").value;
    $("dialog").close();
    render();
  }
  if (op === "pick") {
    if (shift) {
      state.selected = state.selected.includes(v)
        ? state.selected.filter((id) => id !== v)
        : [...state.selected, v];
    }
    state.active = v;
    render();
    if (!shift && innerWidth <= 700)
      dialog("素材详情", detail(state.assets.find((x) => x.id === v)));
  }
  if (op === "ref")
    toast(
      "将跳转到 " +
        state.assets.find((x) => x.id === state.active).refs[v] +
        "（演示）",
    );
  if (op === "replace" && !state.replacing) {
    state.replacing = true;
    let jobs = [];
    for (let x of state.assets.filter((a) => status(a) === "expired")) {
      let target = state.assets.find(
        (b) => b.type === x.type && status(b) === "valid",
      );
      if (target)
        for (let r of x.refs.slice())
          jobs.push(() => {
            if (!state.assets.includes(target) || !x.refs.includes(r)) return;
            x.refs.splice(x.refs.indexOf(r), 1);
            if (!target.refs.includes(r)) target.refs.push(r);
            state.replacements.push({ from: x.id, to: target.title, ref: r });
          });
    }
    jobs.forEach((job, i) =>
      setTimeout(
        () => {
          job();
          if (i === jobs.length - 1) {
            state.replacing = false;
            toast("✓ 已替换引用");
          }
          render();
        },
        200 * (i + 1),
      ),
    );
    if (!jobs.length) {
      state.replacing = false;
      toast("没有同类型的有效素材可用于替换");
    }
    render();
  }
  if (op === "upload") $("#file").click();
  if (op === "home") {
    Object.assign(state, {
      q: "",
      type: "all",
      license: "all",
      hue: null,
      selected: [],
    });
    $("#search").value = "";
    render();
  }
  if (op === "batch") {
    if (v === "清除") {
      state.selected = [];
      render();
    } else
      dialog(
        "批量" + v,
        (v === "删除"
          ? "<p>确认删除已选素材？</p>"
          : '<label>名称 <input id="value" required></label>') +
          btn("确认", "apply:" + v),
      );
  }
  if (op === "apply") {
    let value = $("#value")?.value.trim();
    if (v !== "删除" && !value) return;
    let set = new Set(state.selected);
    if (v === "删除") state.assets = state.assets.filter((x) => !set.has(x.id));
    else
      for (let x of state.assets.filter((x) => set.has(x.id))) {
        if (v === "移动") x.folder = value;
        else if (!x.tags.includes(value)) x.tags.push(value);
      }
    state.selected = [];
    $("dialog").close();
    render();
  }
}
$("#search").oninput = (e) => {
  state.q = e.target.value;
  render();
};
$("#file").onchange = (e) => {
  upload(e.target.files);
  e.target.value = "";
};
for (let k of ["dragenter", "dragleave", "dragover", "drop"])
  document.addEventListener(k, (e) => {
    if (!Array.from(e.dataTransfer.types).includes("Files")) return;
    e.preventDefault();
    if (k === "dragenter") dragDepth++;
    if (k === "dragleave") dragDepth--;
    if (k === "drop") {
      dragDepth = 0;
      upload(e.dataTransfer.files);
    }
    $("#drop").hidden = dragDepth <= 0;
  });
window.App = { state, visible };
render();
