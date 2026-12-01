const data = Adapter.load(),
  state = { screens: copy(data.screens), active: "s1" },
  types = data.library,
  names = [
    "首屏海报",
    "卖点三连",
    "使用场景",
    "参数表",
    "对比图",
    "售后保障",
    "尺寸图",
  ];
let seq = 8,
  removed,
  undoTimer,
  frame;
const lamp = () => SwipeArt.svg("lamp", "green"),
  features = ["折叠收纳", "三档色温", "USB-C 充电"];
function content(s) {
  let i = types.indexOf(s.type),
    body = [
      () => lamp(),
      () =>
        features
          .map(
            (f, n) =>
              "<article><b>0" +
              (n + 1) +
              "</b><strong>" +
              f +
              "</strong></article>",
          )
          .join(""),
      () => lamp() + "<blockquote>一束暖光，留给安静的夜晚。</blockquote>",
      () =>
        [
          "额定功率 / 5 W",
          "色温范围 / 2700–5000 K",
          "充电接口 / USB-C",
          "净重 / 320 g",
        ]
          .map((x) => "<article>" + x + "</article>")
          .join(""),
      () =>
        '<div class="pair">' +
        lamp() +
        lamp() +
        "</div><article>阅读模式　/　夜间模式</article>",
      () =>
        ["01　七天退换", "02　一年保修", "03　在线支持"]
          .map((x) => "<article>" + x + "</article>")
          .join(""),
      () => lamp() + "<article>↔ 148 mm　　↕ 216 mm</article>",
    ][i]();
  return (
    '<div class="poster t' +
    i +
    '" style="background:' +
    esc(s.bg) +
    '"><div class="label">LUMO　/　LIGHT OBJECTS</div><div class="serial">' +
    [
      "FD—02",
      "01 / 03",
      "After dusk",
      "Technical",
      "Light study",
      "Care guide",
      "148 mm",
    ][i] +
    "</div>" +
    (s.visible === false ? "" : "<h2>" + esc(s.title) + "</h2>") +
    '<div class="illustration">' +
    body +
    '</div><div class="folio">折叠台灯　·　LM-FD-02</div></div>'
  );
}
$("main").innerHTML =
  '<section class="top spread"><div><div class="label">PRODUCT DETAIL STUDIO</div><h1>详情页编排台</h1></div><span id="count"></span></section><div class="layout"><aside><div class="label">Module library</div><div id="lib"></div></aside><section class="stage"><div id="gallery"></div><div class="controls"><div class="row">' +
  B("←", "prev") +
  B("→", "next") +
  B("＋ 添加模块", "library", "mob") +
  '</div><div id="props"></div></div></section></div>';
function library() {
  return types
    .map(
      (t, i) =>
        '<button draggable="true" data-act="add:' +
        t +
        '"><i class="tile tile' +
        i +
        '"></i>' +
        names[i] +
        " <span>＋</span></button>",
    )
    .join("");
}
function current() {
  return state.screens.find((s) => s.id === state.active);
}
function center() {
  let el = document.getElementById(state.active);
  if (el)
    $("#gallery").scrollTo({
      left: el.offsetLeft - ($("#gallery").clientWidth - el.offsetWidth) / 2,
      behavior: matchMedia("(prefers-reduced-motion: reduce)").matches
        ? "instant"
        : "smooth",
    });
}
function draw(scroll = false) {
  $("#lib").classList.toggle("full", state.screens.length >= 12);
  $("#count").textContent = state.screens.length + " 屏 / 12";
  $("#lib").innerHTML = library();
  $("#gallery").innerHTML = state.screens
    .map(
      (s, i) =>
        '<section id="' +
        s.id +
        '" class="screen ' +
        (s.id === state.active ? "selected" : "") +
        '"><div class="cap"><button draggable="true" data-act="focus:' +
        s.id +
        '">' +
        String(i + 1).padStart(2, "0") +
        "　" +
        names[types.indexOf(s.type)] +
        '</button><div class="row">' +
        [
          ["↑", "up"],
          ["↓", "down"],
          ["⧉", "copy"],
          ["×", "delete"],
        ]
          .map(([x, a]) => B(x, a + ":" + s.id))
          .join("") +
        '</div></div><div data-act="focus:' +
        s.id +
        '">' +
        content(s) +
        "</div></section>",
    )
    .join("");
  let s = current();
  $("#props").innerHTML = s
    ? '<label>标题 <input id="title" value="' +
      esc(s.title) +
      '"></label><label>底色 <input id="color" type="color" value="' +
      esc(s.bg) +
      '"></label><label><input id="visible" type="checkbox" ' +
      (s.visible === false ? "" : "checked") +
      ">显示标题</label>"
    : "";
  if (scroll) center();
}
function move(id, to) {
  let i = state.screens.findIndex((s) => s.id === id);
  if (i < 0) return;
  let before = Object.fromEntries(
    $$(".screen").map((el) => [el.id, el.offsetLeft]),
  );
  state.screens.splice(
    Math.max(0, Math.min(state.screens.length - 1, to)),
    0,
    state.screens.splice(i, 1)[0],
  );
  state.active = id;
  draw(true);
  if (!matchMedia("(prefers-reduced-motion: reduce)").matches)
    $$(".screen").forEach((el) => {
      let dx = before[el.id] - el.offsetLeft;
      if (dx)
        el.animate(
          [{ transform: "translateX(" + dx + "px)" }, { transform: "none" }],
          300,
        );
    });
}
function insert(t, at, original) {
  if (state.screens.length >= 12) {
    toast("建议不超过 12 屏，过长会影响跳失率");
    return;
  }
  let base = original || data.screens.find((s) => s.type === t),
    s = { ...base, id: "s" + seq++ };
  state.screens.splice(at, 0, s);
  state.active = s.id;
  draw(true);
}
function preview() {
  if (!state.screens.length) return;
  modal(
    "长图预览",
    '<div id="phone">' +
      state.screens.map(content).join("") +
      '</div><div id="position"></div>',
  );
  let p = $("#phone"),
    start = performance.now(),
    height = p.firstChild.offsetHeight;
  function tick(now) {
    if (!$("dialog").open) return;
    p.scrollTop = Math.min(
      p.scrollHeight - p.clientHeight,
      ((now - start) / 1200) * height,
    );
    $("#position").textContent =
      "当前第 " +
      Math.min(state.screens.length, Math.floor(p.scrollTop / height) + 1) +
      " 屏";
    if (p.scrollTop + p.clientHeight < p.scrollHeight - 1)
      frame = requestAnimationFrame(tick);
  }
  if (!matchMedia("(prefers-reduced-motion: reduce)").matches)
    frame = requestAnimationFrame(tick);
}
function action(a) {
  let [k, v] = a.split(":"),
    s = state.screens.find((x) => x.id === v),
    i = state.screens.indexOf(s),
    idx = state.screens.indexOf(current());
  if (k === "focus") {
    state.active = v;
    draw(true);
  }
  if (k === "up" || k === "down") move(v, i + (k === "up" ? -1 : 1));
  if (k === "prev" || k === "next") {
    let next = state.screens[idx + (k === "next" ? 1 : -1)];
    if (next) {
      state.active = next.id;
      draw(true);
    }
  }
  if (k === "add") {
    if ($("dialog").open) $("dialog").close();
    insert(v, idx + 1);
  }
  if (k === "copy") insert(s.type, i + 1, s);
  if (k === "delete") {
    removed = { s, i };
    clearTimeout(undoTimer);
    state.screens.splice(i, 1);
    state.active = state.screens[Math.min(i, state.screens.length - 1)]?.id;
    draw();
    $("#toast").innerHTML = "已删除　" + B("撤销", "undo");
    undoTimer = setTimeout(() => {
      $("#toast").textContent = "";
      removed = null;
    }, 3000);
  }
  if (k === "undo" && removed) {
    if (state.screens.length >= 12) {
      toast("屏数已满，请先移除其他屏");
      return;
    }
    state.screens.splice(removed.i, 0, removed.s);
    state.active = removed.s.id;
    removed = null;
    $("#toast").textContent = "";
    draw(true);
  }
  if (k === "library") modal("添加模块", library());
  if (k === "preview") preview();
}
document.addEventListener("input", (e) => {
  let s = current();
  if (!s || !["title", "color", "visible"].includes(e.target.id)) return;
  s[{ title: "title", color: "bg", visible: "visible" }[e.target.id]] =
    e.target.id === "visible" ? e.target.checked : e.target.value;
  document.getElementById(s.id).querySelector(".poster").outerHTML = content(s);
});
document.addEventListener("keydown", (e) => {
  if ($("dialog").open || e.target.matches("input")) return;
  if (["ArrowRight", "ArrowLeft"].includes(e.key)) {
    e.preventDefault();
    action(e.key === "ArrowRight" ? "next" : "prev");
  }
});
document.addEventListener("dragstart", (e) => {
  if (e.target.dataset.act)
    e.dataTransfer.setData("text/plain", e.target.dataset.act);
});
let g = $("#gallery");
g.ondragover = (e) => {
  e.preventDefault();
  $$(".drop").forEach((n) => n.classList.remove("drop"));
  e.target.closest(".screen")?.classList.add("drop");
};
g.ondrop = (e) => {
  e.preventDefault();
  let [k, v] = e.dataTransfer.getData("text/plain").split(":"),
    i = state.screens.findIndex(
      (s) => s.id === e.target.closest(".screen")?.id,
    );
  if (i < 0) i = state.screens.length;
  if (k === "add") insert(v, i);
  if (k === "focus") move(v, i);
};
g.onwheel = (e) => {
  if (Math.abs(e.deltaY) > Math.abs(e.deltaX)) {
    e.preventDefault();
    g.scrollLeft += e.deltaY;
  }
};
let pan;
g.onpointerdown = (e) => {
  if (e.target === g) {
    pan = [e.clientX, g.scrollLeft];
    g.setPointerCapture(e.pointerId);
  }
};
g.onpointermove = (e) => {
  if (pan) g.scrollLeft = pan[1] + pan[0] - e.clientX;
};
g.onpointerup = () => (pan = null);
$("dialog").onclose = () => cancelAnimationFrame(frame);
window.App = { state, move };
draw();
