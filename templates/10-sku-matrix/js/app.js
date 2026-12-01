const data = Adapter.load(),
  state = {
    color: "navy",
    cells: copy(data.cells),
    selected: [],
    dirty: 0,
    filter: "全部",
  },
  history = [];
let saved = copy(state.cells),
  busy = false;
function headphone(col) {
  return (
    '<svg viewBox="0 0 400 360" role="img" aria-label="无线耳机产品视图"><defs><linearGradient id="band" x2=".8" y2="1"><stop stop-color="#fff"/><stop offset=".22" stop-color="' +
    col +
    '"/><stop offset=".65" stop-color="' +
    col +
    '"/><stop offset="1" stop-color="#232127"/></linearGradient><radialGradient id="shine" cx=".32" cy=".22" r=".85"><stop stop-color="#fafafa"/><stop offset=".32" stop-color="' +
    col +
    '"/><stop offset=".75" stop-color="' +
    col +
    '"/><stop offset="1" stop-color="#25252a"/></radialGradient></defs><ellipse cx="215" cy="312" rx="112" ry="13" fill="#7a4c4930"/><g transform="rotate(-13 205 167)"><path d="M91 208C61 -5 340 -5 311 213" fill="none" stroke="#282833" stroke-width="30"/><path d="M88 198C65 -5 338 -5 313 201" fill="none" stroke="url(#band)" stroke-width="24"/><path d="M86 186l1 50m227-50-4 52" stroke="#a39c9d" stroke-width="12"/><rect x="69" y="195" width="56" height="93" rx="25" fill="url(#band)" transform="rotate(-13 96 240)"/><rect x="111" y="197" width="27" height="86" rx="13" fill="#35343a" transform="rotate(-13 96 240)"/><rect x="259" y="195" width="46" height="96" rx="21" fill="#36343b"/><rect x="278" y="191" width="62" height="104" rx="30" fill="url(#shine)"/><path d="M297 214q14-13 25 0" fill="none" stroke="#fff" opacity=".5"/><text x="310" y="249" font-size="9" text-anchor="middle" fill="white">LUMO</text></g></svg>'
  );
}
$("main").innerHTML =
  '<section class="product"><div class="label">Lumo audio　 /　Studio series</div><h1>LUMO <i>Wireless</i></h1><div class="object" id="art"></div><div id="swatches"></div><div class="spread"><span id="colorname"></span>' +
  B("▷ 预览视频", "video") +
  '</div></section><section class="sheet"><div class="label">Variant management　/　10</div><h1>SKU 矩阵</h1><nav id="filters"></nav><div id="matrix"></div><div id="bulk"></div><small>点击选择 · Shift 加选 · ⌘ / Ctrl 切换 · 拖动框选</small></section><div class="savebar"><span id="diff"></span>' +
  B("保存 ↗", "save") +
  "</div>";
function select(ids) {
  state.selected = [...new Set(ids)].filter((k) => state.cells[k]);
  mark();
  bulk();
}
function mark() {
  for (let el of $$("[data-cell]")) {
    let sel = state.selected.includes(el.dataset.cell);
    el.classList.toggle("sel", sel);
    el.setAttribute("aria-pressed", String(sel));
  }
}
function bulk() {
  let n = state.selected.length;
  $("#bulk").innerHTML = n
    ? "<span>已选 " +
      n +
      " 格</span>" +
      ["改价", "设库存", "上架", "下架", "清除"]
        .map((a) => B(a, "op:" + a))
        .join("")
    : "选择矩阵中的 SKU 进行批量编辑";
}
function change(fn) {
  if (busy || !state.selected.length) return;
  let before = copy(state.cells);
  for (let k of state.selected) {
    let next = fn({ ...state.cells[k] });
    if (
      !Number.isFinite(next.price) ||
      next.price < 0 ||
      !Number.isFinite(next.stock) ||
      next.stock < 0
    ) {
      state.cells = before;
      toast("价格和库存必须是非负数");
      return;
    }
    state.cells[k] = next;
  }
  history.push(before);
  draw();
}
function bulkAdd(n) {
  change((c) => ({ ...c, price: Math.round((c.price + n) * 100) / 100 }));
}
function draw() {
  let col = data.colors.find((c) => c.id === state.color);
  $("#art").innerHTML = headphone(col.hex);
  $("#swatches").innerHTML = data.colors
    .map((c) =>
      B(
        '<i style="border-color:' + c.hex + '"></i><span>' + c.name + "</span>",
        "color:" + c.id,
        c === col ? "active" : "",
      ),
    )
    .join("");
  $("#colorname").textContent = col.name + " · 5 个尺码";
  $("#filters").innerHTML = ["全部", "缺货", "低价"]
    .map((f) => B(f, "filter:" + f, state.filter === f ? "on" : ""))
    .join("");
  let narrow = matchMedia("(max-width:700px)").matches;
  $("#matrix").innerHTML =
    (narrow
      ? ""
      : '<div class="grid heading"><span></span>' +
        data.sizes.map((s) => "<b>" + s + "</b>").join("") +
        "</div>") +
    data.colors
      .filter((c) => !narrow || c === col)
      .map(
        (c) =>
          '<div class="grid" id="row-' +
          c.id +
          '"><b class="rowname">' +
          c.name +
          "</b>" +
          data.sizes
            .map((size) => {
              let k = c.id + ":" + size,
                x = state.cells[k],
                hidden =
                  (state.filter === "缺货" && x.stock > 0) ||
                  (state.filter === "低价" && x.price >= data.product.cost);
              return (
                '<div class="entry ' +
                (hidden ? "filtered" : "") +
                '"><button data-cell="' +
                k +
                '" title="' +
                (x.price < data.product.cost ? "低于成本 ¥58" : k) +
                '" class="cell ' +
                (!x.stock ? "out " : "") +
                (x.price < data.product.cost ? "low" : "") +
                '"><small>' +
                size +
                "</small><b>¥" +
                money(x.price) +
                "</b><span>" +
                (!x.listed ? "已下架" : x.stock ? "库存 " + x.stock : "缺货") +
                '</span></button><div class="step">' +
                B("−", "stock:" + k + ":-1") +
                B("+", "stock:" + k + ":1") +
                "</div></div>"
              );
            })
            .join("") +
          "</div>",
      )
      .join("");
  let changed = Object.keys(saved).filter(
    (k) => JSON.stringify(saved[k]) !== JSON.stringify(state.cells[k]),
  );
  state.dirty = changed.length;
  $(".savebar").classList.toggle("changed", !!state.dirty);
  changed.forEach((id, i) => {
    let cell = $('[data-cell="' + id + '"]');
    if (cell) {
      cell.classList.add("changed");
      cell.querySelector("b").style.animationDelay = i * 30 + "ms";
    }
  });
  let diff = changed.reduce(
    (a, k) => a + state.cells[k].price - saved[k].price,
    0,
  );
  $("#diff").textContent =
    "已改 " + state.dirty + " 项　·　差额 ¥" + money(diff);
  mark();
  bulk();
}
function undo() {
  if (!busy && history.length) {
    state.cells = history.pop();
    draw();
    toast("已撤销上一步");
  }
}
async function save() {
  if (busy) return;
  busy = true;
  let btn = $('[data-act="save"]');
  btn.disabled = true;
  btn.textContent = "保存中…";
  await new Promise((r) => setTimeout(r, 800));
  saved = await Adapter.save(state.cells);
  busy = false;
  btn.disabled = false;
  btn.textContent = "保存 ↗";
  draw();
  toast("✓ 已保存演示数据");
}
function action(a) {
  let [op, k, s, n] = a.split(":");
  if (op === "color") {
    state.color = k;
    draw();
    $("#row-" + k)?.classList.add("highlight");
    $("#row-" + k)?.scrollIntoView({ block: "nearest", behavior: "smooth" });
  }
  if (op === "filter") {
    state.filter = k;
    draw();
  }
  if (op === "video") {
    modal(
      "无线耳机 · 转台预览",
      '<div class="spin">' +
        headphone(data.colors.find((c) => c.id === state.color).hex) +
        "</div>",
    );
  }
  if (op === "stock") {
    select([k + ":" + s]);
    change((c) => ({ ...c, stock: Math.max(0, c.stock + Number(n)) }));
  }
  if (op === "op") {
    if (k === "清除") select([]);
    else if (k === "上架" || k === "下架")
      change((c) => ({ ...c, listed: k === "上架" }));
    else
      modal(
        "批量" + k,
        '<label>操作 <select id="mode">' +
          (k === "设库存"
            ? '<option value="stock">统一库存</option>'
            : '<option value="add">价格增减（元）</option><option value="price">统一定价（元）</option><option value="percent">折扣（百分比）</option>') +
          '</select></label><p><label>数值 <input id="amount" type="number" step="any" required></label></p>' +
          B("应用到所选 SKU", "apply", "primary"),
      );
  }
  if (op === "apply") {
    if (!$("#amount").reportValidity()) return;
    let v = +$("#amount").value,
      m = $("#mode").value;
    $("dialog").close();
    if (m === "add") bulkAdd(v);
    else
      change((c) => ({
        ...c,
        ...(m === "stock"
          ? { stock: Math.floor(v) }
          : { price: m === "price" ? v : Math.round(c.price * v) / 100 }),
      }));
  }
  if (op === "save") {
    if (!state.dirty) {
      toast("当前没有改动");
      return;
    }
    if (
      Object.keys(state.cells).some(
        (k) =>
          state.cells[k].price < 58 &&
          JSON.stringify(state.cells[k]) !== JSON.stringify(saved[k]),
      )
    )
      modal(
        "低于成本价",
        "<p>部分 SKU 售价低于成本 ¥58，确认保存本次修改？</p>" +
          B("确认保存", "confirm", "primary") +
          B("返回检查", "close"),
      );
    else save();
  }
  if (op === "confirm") {
    $("dialog").close();
    save();
  }
}
let drag;
const matrix = $("#matrix");
matrix.onpointerdown = (e) => {
  let cell = e.target.closest("[data-cell]");
  if (!cell || e.pointerType === "touch") return;
  drag = {
    x: e.clientX,
    y: e.clientY,
    base: state.selected.slice(),
    add: e.shiftKey,
    toggle: e.ctrlKey || e.metaKey,
    cell: cell.dataset.cell,
  };
  matrix.setPointerCapture(e.pointerId);
  e.preventDefault();
};
matrix.onpointermove = (e) => {
  if (!drag || Math.abs(e.clientX - drag.x) + Math.abs(e.clientY - drag.y) < 6)
    return;
  let rect =
    $("#rect") ||
    document.body.appendChild(
      Object.assign(document.createElement("div"), { id: "rect" }),
    );
  Object.assign(rect.style, {
    left: Math.min(drag.x, e.clientX) + "px",
    top: Math.min(drag.y, e.clientY) + "px",
    width: Math.abs(e.clientX - drag.x) + "px",
    height: Math.abs(e.clientY - drag.y) + "px",
  });
  let r = rect.getBoundingClientRect();
  drag.hits = $$("[data-cell]")
    .filter((el) => {
      let b = el.getBoundingClientRect();
      return (
        !el.closest(".filtered") &&
        b.width &&
        b.left <= r.right &&
        b.right >= r.left &&
        b.top <= r.bottom &&
        b.bottom >= r.top
      );
    })
    .map((el) => el.dataset.cell);
};
matrix.onpointerup = () => {
  if (!drag) return;
  let hits = drag.hits || [drag.cell];
  select(
    drag.toggle
      ? [
          ...drag.base.filter((k) => !hits.includes(k)),
          ...hits.filter((k) => !drag.base.includes(k)),
        ]
      : drag.add
        ? [...drag.base, ...hits]
        : hits,
  );
  drag = null;
  $("#rect")?.remove();
};
matrix.onclick = (e) => {
  let el = e.target.closest("[data-cell]");
  if (el && (e.detail === 0 || matchMedia("(pointer:coarse)").matches))
    select([el.dataset.cell]);
};
document.addEventListener("keydown", (e) => {
  if (
    (e.ctrlKey || e.metaKey) &&
    e.key.toLowerCase() === "z" &&
    !e.target.matches("input")
  ) {
    e.preventDefault();
    undo();
  }
});
addEventListener("resize", draw);
window.App = { state, select, bulkAdd, undo };
draw();
