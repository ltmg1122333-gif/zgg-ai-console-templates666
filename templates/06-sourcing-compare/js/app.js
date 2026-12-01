const data = Adapter.load(),
  suppliers = data.suppliers,
  keys = Object.keys(data.weights),
  labels = {
    price: "单价",
    moq: "起订量",
    lead: "交期",
    qc: "质检合格率",
    terms: "账期",
  },
  state = { weights: copy(data.weights), winner: "b", challenge: "a" };
function score(s) {
  return keys.reduce((sum, k) => {
    let vs = suppliers.map((i) => i[k]),
      v = (s[k] - Math.min(...vs)) / (Math.max(...vs) - Math.min(...vs));
    return sum + state.weights[k] * (["price", "lead"].includes(k) ? 1 - v : v);
  }, 0);
}
function setWeight(k, n) {
  if (!keys.includes(k)) return;
  n = Math.min(100, Math.max(0, Math.round(n)));
  let others = keys.filter((v) => v !== k),
    base = others.reduce((a, v) => a + state.weights[v], 0),
    shares = others.map((v) => ({
      v,
      f: (100 - n) * (base ? state.weights[v] / base : 1 / 3),
    }));
  shares.forEach((p) => (state.weights[p.v] = Math.floor(p.f)));
  state.weights[k] = n;
  shares
    .sort((a, b) => (b.f % 1) - (a.f % 1))
    .slice(0, 100 - Object.values(state.weights).reduce((a, b) => a + b))
    .forEach((p) => state.weights[p.v]++);
  render();
}
function sliders() {
  return keys
    .map(
      (k) =>
        "<label>" +
        labels[k] +
        ' <b data-num="' +
        k +
        '"></b><input aria-label="' +
        labels[k] +
        '权重" type="range" data-weight="' +
        k +
        '" min="0" max="100"></label>',
    )
    .join("");
}
function val(s, k) {
  return k === "score"
    ? score(s).toFixed(1)
    : k === "price"
      ? "¥" + s[k].toFixed(1)
      : k === "terms" && !s[k]
        ? "款到发货"
        : s[k] + ({ lead: " 天", terms: " 天", qc: "%", moq: " 件" }[k] || "");
}
function render() {
  let previous = Object.fromEntries(
      $$("[data-score]").map((el) => [
        el.dataset.score,
        Number(el.textContent),
      ]),
    ),
    oldWinner = state.winner;
  let best = [...suppliers].sort((a, b) => score(b) - score(a))[0];
  state.winner = best.id;
  if (state.challenge === best.id)
    state.challenge = suppliers.find((s) => s !== best).id;
  let narrow = matchMedia("(max-width:700px)").matches,
    cols = narrow
      ? [best, suppliers.find((s) => s.id === state.challenge)]
      : suppliers,
    t = $("#table");
  t.style.setProperty("--n", cols.length + 1);
  t.style.setProperty("--pos", cols.indexOf(best) + 1);
  $("#rows").innerHTML = ["head", ...Object.keys(labels), "score"]
    .map(
      (k) =>
        '<div class="tr"><span>' +
        ({ head: "对比项目", score: "综合得分" }[k] || labels[k]) +
        "</span>" +
        cols
          .map(
            (s) =>
              "<span " +
              (k === "score" ? 'data-score="' + s.id + '"' : "") +
              ' class="' +
              (s === best ? "winner" : "") +
              '">' +
              (k === "head"
                ? s.name
                : val(s, k) +
                  (k === "qc" && s.qc < 95
                    ? ' <abbr title="质检合格率低于 95%">!</abbr>'
                    : "")) +
              "</span>",
          )
          .join("") +
        "</div>",
    )
    .join("");
  $$("[data-score]").forEach((el) =>
    animateNumber(
      el,
      previous[el.dataset.score],
      score(suppliers.find((s) => s.id === el.dataset.score)),
      (v) => v.toFixed(1),
    ),
  );
  if (
    oldWinner !== state.winner &&
    !matchMedia("(prefers-reduced-motion: reduce)").matches
  )
    $(".stripe").animate(
      [
        { transform: "scaleX(1)" },
        { transform: "scaleX(1.07)" },
        { transform: "scaleX(1)" },
      ],
      650,
    );
  $$("[data-weight]").forEach(
    (i) => (i.value = state.weights[i.dataset.weight]),
  );
  $$("[data-num]").forEach(
    (i) => (i.textContent = state.weights[i.dataset.num] + "%"),
  );
}
$("main").innerHTML =
  '<section class="hero enter"><div class="label">Procurement study　/　LM–FD</div><h1>折叠台灯 <i>Sourcebook</i></h1><p>4 家供应商比价 · 按采购优先级调整推荐</p><div class="row">' +
  B("生成采购单 ↗", "order", "primary") +
  B("联系供应商", "contact") +
  '</div></section><section id="table" class="glass"><div class="stripe"><small>✦ 推荐</small></div><div id="rows"></div></section><div id="weights" class="glass">' +
  sliders() +
  '</div><div class="mobile row">' +
  B("调整权重", "weights") +
  B("切换对比供应商 →", "next") +
  "</div>";
function action(a) {
  let s = suppliers.find((s) => s.id === state.winner);
  if (a === "order") {
    modal(
      "生成采购单",
      "<p>" +
        s.name +
        " · " +
        data.product +
        '</p><label>采购数量 <input id="qty" required type="number" min="' +
        s.moq +
        '" value="' +
        s.moq +
        '"></label>' +
        B("−", "dec") +
        B("+", "inc") +
        '<h2 id="total"></h2>' +
        B("确认生成", "confirm", "primary"),
    );
    calc();
  }
  if (a === "dec" || a === "inc") {
    let q = $("#qty");
    q.value = Math.max(s.moq, Number(q.value) + (a === "inc" ? 1 : -1));
    calc();
  }
  if (a === "confirm") {
    if (!$("#qty").reportValidity()) return;
    $("dialog").close();
    toast("演示采购单已生成");
  }
  if (a === "contact") toast("已为" + s.name + "生成演示询价请求");
  if (a === "weights") {
    modal("调整权重", sliders());
    render();
  }
  if (a === "next") {
    let c = suppliers.filter((i) => i.id !== s.id);
    state.challenge =
      c[(c.findIndex((i) => i.id === state.challenge) + 1) % c.length].id;
    render();
  }
  if (a === "export") {
    let csv =
      "\ufeff供应商,单价,起订量,交期,质检合格率,账期,综合得分\n" +
      suppliers
        .map((i) =>
          [
            i.name,
            ...Object.keys(labels).map((k) => i[k]),
            score(i).toFixed(1),
          ].join(","),
        )
        .join("\n");
    let u = URL.createObjectURL(new Blob([csv])),
      link = document.createElement("a");
    link.href = u;
    link.download = "供应商比价.csv";
    link.click();
    setTimeout(() => URL.revokeObjectURL(u), 1000);
  }
}
function calc() {
  let s = suppliers.find((s) => s.id === state.winner);
  $("#total").textContent = "合计 ¥" + money(s.price * Number($("#qty").value));
}
document.addEventListener("input", (e) => {
  if (e.target.dataset.weight)
    setWeight(e.target.dataset.weight, +e.target.value);
  if (e.target.id === "qty") calc();
});
addEventListener("resize", render);
window.App = { state, setWeight };
render();
