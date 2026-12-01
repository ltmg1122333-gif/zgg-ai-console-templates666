const state = {
    template: "desk",
    sets: {},
    vault: 0,
    assets: [],
    count: 2000,
    product: "",
  },
  timers = new Set();
let box = null,
  edit = null;
for (const t of data.templates)
  state.sets[t.id] = data.results[t.id].map((r, i) => ({
    ...r,
    status: "sample",
    selected: false,
    patches: [],
    n: i,
  }));
const group = () => state.sets[state.template],
  view = (r, t) => {
    let raw = StudioArt.scene(t, r.n, state.product);
    if (!r.patches.length) return raw;
    let layers = r.patches
      .map((p, j) => {
        let clip = "p" + ++clipSeq;
        return (
          '<defs><clipPath id="' +
          clip +
          '"><rect x="' +
          p.x * 320 +
          '" y="' +
          p.y * 300 +
          '" width="' +
          p.w * 320 +
          '" height="' +
          p.h * 300 +
          '"/></clipPath></defs><g clip-path="url(#' +
          clip +
          ')">' +
          StudioArt.scene(t, r.n + 1 + j, state.product, j + 1).replace(
            "<svg ",
            '<svg width="320" height="300" ',
          ) +
          "</g>"
        );
      })
      .join("");
    return raw.replace("</svg>", layers + "</svg>");
  };
let clipSeq = 0;
function after(ms, fn) {
  let t = setTimeout(() => {
    timers.delete(t);
    fn();
  }, ms);
  timers.add(t);
}
$("main").innerHTML =
  '<section class="stage"><div class="tag">商品场景实验室　/　LM-FD</div><div class="sculpt"><span id="back"></span><div id="object"></div><i>Scene</i></div><div class="between stats"><div><b id="fid">98%</b><small>商品外观保真度</small></div><div class="people"><span class="team" aria-hidden="true"><i>林</i><i>乔</i><i>余</i></span><span class="token" id="generated"></span></div></div></section><section class="glass"><div class="between"><div><div class="tag">Contact sheet</div><h2>场景样张</h2></div>' +
  btn("上传商品图", "upload") +
  '</div><div id="grid"></div><div class="row ops">' +
  btn("局部重绘", "edit") +
  btn("送素材库 ↗", "send") +
  '</div></section><section class="bar"><div id="tabs"></div>' +
  btn("生成 6 张　✦", "generate", "primary") +
  '</section><input type="file" id="upload" accept="image/png,image/jpeg,image/webp" hidden>';
$(".extras").insertAdjacentHTML("beforeend", btn("素材库 0", "vault"));
function selected() {
  return group().filter((r) => r.selected);
}
function render() {
  let t = data.templates.find((v) => v.id === state.template);
  document.body.style.setProperty("--sky", t.hue);
  $("#back").textContent = t.name;
  $("#object").innerHTML = state.product
    ? '<img alt="上传商品" src="' + esc(state.product) + '">'
    : StudioArt.svg(StudioArt.object("lamp", "#bec7b5"));
  $("#generated").textContent = "✦ " + state.count.toLocaleString() + " 张";
  $("#fid").textContent =
    Math.round((selected()[0]?.fidelity || 0.98) * 100) + "%";
  $("#tabs").innerHTML = data.templates
    .map((x) => btn(x.label, "scene:" + x.id, x === t ? "on" : ""))
    .join("");
  $("#grid").innerHTML = group()
    .map((r) =>
      btn(
        (r.status === "failed" ? "<b>生成失败<br>↻ 重试</b>" : view(r, t.id)) +
          "<small>0" +
          (r.n + 1) +
          "</small>" +
          (r.selected ? "<em>✓</em>" : "") +
          (r.status === "loading"
            ? '<span class="scan">显影中</span>'
            : r.status === "done" && r.fidelity < 0.9
              ? "<label>外观偏差</label>"
              : ""),
        "tile:" + r.n,
        "tile " + r.status + (r.selected ? " picked" : ""),
        'aria-label="' +
          (r.status === "failed" ? "重试" : "选择样张") +
          (r.n + 1) +
          '" aria-pressed="' +
          r.selected +
          '"',
      ),
    )
    .join("");
  $('[data-act="generate"]').disabled = group().some(
    (r) => r.status === "loading",
  );
  $('[data-act="send"]').disabled = !selected().length;
  $('[data-act="edit"]').disabled = selected().length !== 1;
  $('[data-act="vault"]').textContent = "素材库 " + state.vault;
}
function generate(one) {
  let g = group(),
    t = state.template,
    arr = one === undefined ? g : [g[one]];
  arr.forEach((r, i) => {
    r.job = (r.job || 0) + 1;
    r.status = "loading";
    r.selected = false;
    if (one === undefined) {
      r.version = 0;
      r.patches = [];
    }
    after(1400 + i * 250, () => {
      r.status = one === undefined && r.fail ? "failed" : "done";
      if (r.status === "done") state.count++;
      if (state.template === t) render();
    });
  });
  render();
}
function showBox() {
  let b = $("#box");
  if (!b || !box) return;
  Object.assign(b.style, {
    left: 100 * box.x + "%",
    top: 100 * box.y + "%",
    width: 100 * box.w + "%",
    height: 100 * box.h + "%",
  });
}
function editor() {
  edit = selected()[0];
  if (!edit) return;
  box = { x: 0.25, y: 0.25, w: 0.45, h: 0.45 };
  dialog(
    "局部重绘",
    '<p>拖动框选要重绘的区域，也可直接使用当前选区。</p><div id="crop">' +
      view(edit, state.template) +
      '<i id="box"></i></div>' +
      btn("重绘所选区域", "apply", "primary"),
  );
  showBox();
  let start = null,
    c = $("#crop");
  const pos = (e) => {
    let r = c.getBoundingClientRect();
    return [
      Math.max(0, Math.min(1, (e.clientX - r.left) / r.width)),
      Math.max(0, Math.min(1, (e.clientY - r.top) / r.height)),
    ];
  };
  c.onpointerdown = (e) => {
    start = pos(e);
    c.setPointerCapture(e.pointerId);
  };
  c.onpointermove = (e) => {
    if (!start) return;
    let [x, y] = pos(e);
    box = {
      x: Math.min(start[0], x),
      y: Math.min(start[1], y),
      w: Math.abs(start[0] - x),
      h: Math.abs(start[1] - y),
    };
    showBox();
  };
  c.onpointerup = c.onpointercancel = () => {
    start = null;
  };
}
function action(a) {
  let [k, v] = a.split(":");
  if (k === "scene") {
    state.template = v;
    render();
    anim(
      $(".sculpt"),
      [
        { opacity: 0, filter: "blur(9px)" },
        { opacity: 1, filter: "none" },
      ],
      700,
    );
  }
  if (k === "generate") generate();
  if (k === "tile") {
    let r = group()[+v];
    if (r.status === "failed") generate(+v);
    else if (r.status === "done" || r.status === "sample") {
      r.selected = !r.selected;
      render();
    }
  }
  if (k === "edit") editor();
  if (k === "apply") {
    if (!box || box.w < 0.02 || box.h < 0.02) return toast("请选择更大的区域");
    let r = edit,
      p = { ...box },
      id = state.template,
      job = (r.job = (r.job || 0) + 1);
    $('[data-act="apply"]').disabled = true;
    $("#box").classList.add("working");
    after(1200, () => {
      if (job !== r.job) return;
      r.patches.push(p);
      r.version++;
      if (edit === r && $("dialog").open && $("#crop")) $("dialog").close();
      if (state.template === id) render();
      toast("局部重绘完成");
    });
  }
  if (k === "send") {
    let arr = selected();
    let src = $(".picked")?.getBoundingClientRect(),
      dest = $('[data-act="vault"]').getBoundingClientRect();
    if (src) {
      let flyer = $(".picked").cloneNode(true);
      Object.assign(flyer.style, {
        position: "fixed",
        top: src.top + "px",
        left: src.left + "px",
        width: src.width + "px",
        height: src.height + "px",
        pointerEvents: "none",
        zIndex: 8,
      });
      document.body.appendChild(flyer);
      anim(
        flyer,
        [
          {},
          {
            transform:
              "translate(" + (dest.x - src.x) / 2 + "px,-60px) scale(.5)",
          },
          {
            opacity: 0,
            transform:
              "translate(" +
              (dest.x - src.x) +
              "px," +
              (dest.y - src.y) +
              "px) scale(.05)",
          },
        ],
        600,
      );
      after(600, () => flyer.remove());
    }
    for (let r of arr) {
      state.assets.push({
        html: view(r, state.template),
        id: r.id,
        version: r.version,
      });
      r.selected = false;
    }
    state.vault = state.assets.length;
    render();
    toast("已送入素材库 " + arr.length + " 张");
  }
  if (k === "vault")
    dialog(
      "素材库 · " + state.vault + " 张",
      state.vault
        ? '<div class="archive">' +
            state.assets
              .map(
                (a) =>
                  "<div>" +
                  a.html +
                  "<small>" +
                  a.id +
                  " · v" +
                  a.version +
                  "</small></div>",
              )
              .join("") +
            "</div>"
        : "选择样张后可送入素材库",
    );
  if (k === "upload") $("#upload").click();
}
$("#upload").onchange = (e) => {
  let f = e.target.files[0];
  if (!f) return;
  if (!["image/png", "image/jpeg", "image/webp"].includes(f.type))
    return toast("请选择 PNG、JPEG 或 WebP");
  let url = URL.createObjectURL(f),
    img = new Image();
  img.onload = () => {
    state.product = url;
    timers.forEach(clearTimeout);
    timers.clear();
    for (let g of Object.values(state.sets))
      for (let r of g)
        Object.assign(r, {
          status: "sample",
          selected: false,
          patches: [],
          version: 0,
        });
    render();
    toast("商品图已替换，可以生成场景");
  };
  img.onerror = () => {
    URL.revokeObjectURL(url);
    toast("图片无法读取，请重新选择");
  };
  img.src = url;
  e.target.value = "";
};
window.App = { state, generate };
render();
