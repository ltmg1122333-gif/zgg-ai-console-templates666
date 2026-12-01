const data = Adapter.load(),
  state = { id: "m1", cat: "全部", records: [], params: {}, paused: false },
  formats = { ads: "广告费率", commission: "平台佣金", returns: "退货率" };
function product() {
  return data.products.find((p) => p.id === state.id);
}
function pick(id) {
  let p = data.products.find((p) => p.id === id);
  if (!p) return;
  state.id = id;
  state.params[id] ??= { ...p.defaults, price: p.price };
  render();
}
function current() {
  return state.params[state.id];
}
function list() {
  return data.products.filter(
    (p) => state.cat === "全部" || p.cat === state.cat,
  );
}
function slide(n) {
  let l = list();
  pick(l[(l.findIndex((p) => p.id === state.id) + n + l.length) % l.length].id);
}
function set(k, v) {
  if (!Number.isFinite(v)) return;
  let p = current();
  p[k] = ["qty", "price"].includes(k)
    ? Math.max(k === "qty" ? 1 : 0.01, v)
    : Math.min(0.9, Math.max(0, v));
  update();
}
$("main").innerHTML =
  '<div class="eyebrow label">PRODUCT ECONOMICS　/　07</div><h1>利润测算</h1><nav id="cats"></nav><div class="desk"><section><div id="carousel" aria-label="商品轮播"></div><div class="spread caption"><div><h2 id="name"></h2><div id="sub"></div></div><div>' +
  B("←", "prev") +
  B("→", "next") +
  '</div></div><div class="spread"><b>利润瀑布</b><small>人民币 / 件</small></div><div id="chart"></div></section><aside><div class="spread"><h2>测算参数</h2>' +
  B("调整参数", "expand", "fold") +
  '</div><div id="params"></div><div class="spread profit"><span>单件利润</span><strong id="profit"></strong></div><div class="spread"><span>总利润</span><b id="total"></b></div><div class="spread"><span>盈亏平衡售价</span><span id="even"></span>' +
  B("套用", "apply") +
  '</div><p id="warn"></p>' +
  B("保存测算", "save", "primary save") +
  "</aside></div>";
function render() {
  let p = product(),
    v = current(),
    l = list(),
    i = l.indexOf(p);
  $("#cats").innerHTML = ["全部", "家居", "数码", "户外"]
    .map((c) => B(c, "cat:" + c, c === state.cat ? "active" : ""))
    .join("");
  $("#carousel").innerHTML = [-2, -1, 0, 1, 2]
    .map((n) => {
      let q = l[(((i + n) % l.length) + l.length) % l.length];
      return B(
        SwipeArt.svg(q.art, q.hue) +
          "<small>" +
          q.id.toUpperCase() +
          "</small>",
        "pick:" + q.id,
        "slot d" + Math.abs(n),
      );
    })
    .join("");
  $("#name").textContent = p.name;
  $("#sub").textContent = p.sub;
  $("#params").innerHTML = ["price", ...Object.keys(formats), "qty"]
    .map((k) =>
      formats[k]
        ? "<label>" +
          formats[k] +
          ' <b id="v' +
          k +
          '"></b><input data-key="' +
          k +
          '" type="range" min="0" max="60" value="' +
          Math.round(v[k] * 100) +
          '"></label>'
        : '<div class="spread"><span>' +
          (k === "price" ? "销售单价" : "采购数量") +
          '</span><div class="row">' +
          B("−", "minus:" + k) +
          '<b id="v' +
          k +
          '"></b>' +
          B("+", "plus:" + k) +
          "</div></div>",
    )
    .join("");
  update();
}
function update() {
  let p = product(),
    v = current(),
    costs = [
      p.cost,
      v.price * v.commission,
      v.price * v.ads,
      p.shipping,
      v.price * v.returns * 0.5,
    ],
    profit = v.price - costs.reduce((a, b) => a + b, 0);
  let previousProfit = state.profit;
  state.profit = profit;
  $("#vqty").classList.toggle("loss", v.qty < p.moq);
  state.breakEven =
    (p.cost + p.shipping) / (1 - v.commission - v.ads - v.returns * 0.5);
  for (let k in v) {
    let el = $("#v" + k);
    if (el)
      el.textContent = formats[k]
        ? Math.round(v[k] * 100) + "%"
        : k === "price"
          ? "¥" + money(v[k])
          : v[k];
  }
  animateNumber($("#profit"), previousProfit, profit, (n) => "¥" + money(n));
  $("#profit").className = profit < 0 ? "loss" : "";
  $("#total").textContent = "¥" + money(profit * v.qty);
  $("#even").textContent = "¥" + money(state.breakEven);
  $("#warn").textContent = [
    profit < 0 ? "当前方案亏损" : "",
    v.qty < p.moq ? "低于起订量 " + p.moq : "",
  ]
    .filter(Boolean)
    .join(" · ");
  let arr = [v.price, ...costs, profit],
    names = ["售价", "采购", "佣金", "广告", "物流", "退货", "利润"],
    remain = v.price,
    scale = 78 / Math.max(v.price, Math.abs(profit), 1);
  $("#chart").innerHTML =
    '<svg viewBox="0 0 490 136" role="img" aria-label="单件成本瀑布">' +
    arr
      .map((a, i) => {
        let top = i === 0 ? v.price : i === 6 ? Math.max(0, profit) : remain;
        if (i > 0 && i < 6) remain -= a;
        let y = 92 - top * scale;
        return (
          '<g><rect x="' +
          (i * 69 + 5) +
          '" y="' +
          y +
          '" width="49" height="' +
          Math.max(1, Math.abs(a) * scale) +
          '" rx="3" fill="' +
          (i === 6
            ? profit < 0
              ? "#dc2626"
              : "#16a34a"
            : i === 0
              ? "#161616"
              : "#aaa") +
          '"/><text x="' +
          (i * 69 + 29) +
          '" y="130" text-anchor="middle">' +
          names[i] +
          "</text></g>"
        );
      })
      .join("") +
    "</svg>";
}
let saveBusy = false;
function action(a) {
  let [op, k] = a.split(":");
  if (op === "cat") {
    state.cat = k;
    pick(list()[0].id);
  }
  if (op === "pick") pick(k);
  if (op === "prev" || op === "next") slide(op === "prev" ? -1 : 1);
  if (op === "expand") $("#params").classList.toggle("opened");
  if (op === "plus" || op === "minus")
    set(k, current()[k] + (op === "plus" ? 1 : -1) * (k === "qty" ? 10 : 1));
  if (op === "apply") set("price", Math.round(state.breakEven * 110) / 100);
  if (op === "records")
    modal(
      "测算记录",
      state.records
        .map(
          (r) =>
            "<p>" +
            r.name +
            " · " +
            r.qty +
            " 件 · ¥" +
            money(r.profit) +
            "/件</p>",
        )
        .join("") || "还没有保存测算",
    );
  if (op === "save" && !saveBusy) {
    saveBusy = true;
    let b = $(".save"),
      r = { name: product().name, qty: current().qty, profit: state.profit };
    b.textContent = "保存中…";
    setTimeout(() => {
      state.records.push(r);
      saveBusy = false;
      b.textContent = "✓ 已保存";
      setTimeout(() => (b.textContent = "保存测算"), 1200);
      $("[data-act=records]").textContent = "测算记录 " + state.records.length;
      toast("✓ 已保存 · 共 " + state.records.length + " 条记录");
    }, 600);
  }
}
document.addEventListener("input", (e) => {
  if (e.target.dataset.key) set(e.target.dataset.key, +e.target.value / 100);
});
let hold;
document.addEventListener("pointerdown", (e) => {
  let a = e.target.closest("button")?.dataset.act;
  if (a && /^(plus|minus):/.test(a))
    hold = setTimeout(function repeat() {
      action(a);
      hold = setTimeout(repeat, 120);
    }, 450);
});
document.addEventListener("pointerup", () => clearTimeout(hold));
pick("m1");
setInterval(() => {
  if (
    !document.hidden &&
    !$("dialog").open &&
    !$("#carousel").matches(":hover") &&
    !$("aside").matches(":hover") &&
    !$("aside").contains(document.activeElement) &&
    !matchMedia("(prefers-reduced-motion: reduce)").matches
  )
    slide(1);
}, 3000);
window.App = { state, set, pick };
