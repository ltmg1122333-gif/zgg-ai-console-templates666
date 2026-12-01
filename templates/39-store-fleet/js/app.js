(() => {
  "use strict";
  const $ = (id) => document.getElementById(id),
    all = (s) => Array.from(document.querySelectorAll(s)),
    fmt = (n) => Math.round(n).toLocaleString("zh-CN"),
    motion = !matchMedia("(prefers-reduced-motion: reduce)").matches;
  function show(s) {
    $("dialogBody").innerHTML = s;
    if (!$("dialog").open) $("dialog").showModal();
  }
  $("close").onclick = () => $("dialog").close();
  function note(s) {
    $("notice").textContent = s;
  }
  function esc(s) {
    return String(s).replace(
      /[&<>"']/g,
      (ch) =>
        ({
          "&": "&amp;",
          "<": "&lt;",
          ">": "&gt;",
          '"': "&quot;",
          "'": "&#39;",
        })[ch],
    );
  }
  function buttons(query, fn) {
    all(query).forEach((b) => (b.onclick = () => fn(b)));
  }
  function num(el, end, render = fmt) {
    cancelAnimationFrame(el.frame);
    const start = performance.now(),
      old = el.valueNow ?? end;
    function step(now) {
      const t = motion ? Math.min(1, (now - start) / 400) : 1;
      el.valueNow = old + (end - old) * (1 - (1 - t) ** 3);
      el.textContent = render(el.valueNow);
      if (t < 1) el.frame = requestAnimationFrame(step);
    }
    step(start);
  }
  const state = {
    stores: structuredClone(FLEET_MOCK.stores),
    cart: [],
    platform: "全部",
    busy: false,
  };
  function art(color) {
    return (
      '<svg viewBox="0 0 180 100"><path d="M18 85l69 13 77-17-66-15z" fill="#c4dfc5"/><path d="M34 44l67-15 45 12v39l-67 15-45-14z" fill="#a7d4af"/><path d="M79 57l67-16v40l-67 14z" fill="#8fb79b"/><path d="M23 43l72-21 55 16-73 23z" fill="#23543c"/><path d="M37 46l42 13v12L32 57z" fill="' +
      color +
      '"/><path d="M79 59l63-16 9 9-72 20z" fill="' +
      color +
      '"/><path d="M45 65l18 5v12l-18-5zm43 10l21-5v13l-21 5zm31-8l13-3v14l-13 3z" fill="#355744"/></svg>'
    );
  }
  function toggle(id) {
    if (state.busy) return;
    const adding = !state.cart.includes(id);
    const from = $(id).getBoundingClientRect(),
      to = $("cart").getBoundingClientRect();
    state.cart = adding
      ? [...state.cart, id]
      : state.cart.filter((x) => x !== id);
    render();
    if (adding && motion) {
      const el = document.createElement("span");
      el.className = "flight";
      el.textContent = "▧";
      el.style.left = from.left + "px";
      el.style.top = from.top + "px";
      document.body.append(el);
      const x = to.left - from.left,
        y = to.top - from.top;
      el.animate(
        [
          { transform: "translate(0,0)" },
          {
            transform: "translate(" + x * 0.5 + "px," + (y * 0.5 - 65) + "px)",
          },
          { transform: "translate(" + x + "px," + y + "px)", opacity: 0 },
        ],
        580,
      ).onfinish = () => el.remove();
    }
  }
  function render() {
    const stores = state.stores.filter(
      (s) => state.platform === "全部" || s.platform === state.platform,
    );
    $("stores").innerHTML = stores
      .map(
        (s) =>
          '<article class="shop ' +
          (state.cart.includes(s.id) ? "selected" : "") +
          '"><div class="art">' +
          art(s.awning) +
          '<button class="score" data-health="' +
          s.id +
          '" aria-label="健康分 ' +
          s.health +
          '" style="--c:' +
          (s.health < 50 ? "#e5484d" : s.health < 70 ? "#e86a10" : "#448b59") +
          ";--p:" +
          s.health +
          '%">' +
          s.health +
          '</button></div><div class="shopinfo"><small>' +
          s.platform +
          "</small><h2>" +
          s.name +
          '</h2><div class="row"><span>¥' +
          fmt(s.gmv) +
          "<br><small>" +
          (s.status || "待办 " + s.todo) +
          '</small></span><button class="add" id="' +
          s.id +
          '" aria-label="选择' +
          s.name +
          '" aria-pressed="' +
          state.cart.includes(s.id) +
          '">' +
          (state.cart.includes(s.id) ? "✓" : "+") +
          "</button></div></div></article>",
      )
      .join("");
    buttons(".add", (b) => toggle(b.id));
    buttons("[data-health]", (b) => {
      const s = state.stores.find((s) => s.id === b.dataset.health);
      show(
        "<h2>" +
          s.name +
          " · " +
          s.health +
          " 分</h2><p>" +
          (s.health < 70 ? s.issues.join(" · ") : "店铺指标正常") +
          "</p>",
      );
    });
    $("selected").textContent = "已选 " + state.cart.length + " 家店";
    all("[data-op]").forEach(
      (b) => (b.disabled = state.busy || !state.cart.length),
    );
    all("[data-plat]").forEach((b) =>
      b.setAttribute("aria-pressed", b.dataset.plat === state.platform),
    );
  }
  function batch(op) {
    if (!state.cart.length || state.busy) return;
    const chosen = state.stores.filter((s) => state.cart.includes(s.id));
    $("dialog").className = "showcase";
    show(
      "<h2>" +
        op +
        "</h2><p>以 LUMO 旗舰店为基准</p>" +
        chosen
          .map(
            (s) =>
              '<p class="item">' +
              s.name +
              "<b>" +
              (op === "同步价格"
                ? "¥" + (239 + state.stores.indexOf(s) * 2) + " → ¥239"
                : op === "上新"
                  ? "夜读台灯"
                  : "补充 20 件") +
              "</b></p>",
          )
          .join("") +
        '<button class="primary" id="confirm">确认' +
        op +
        "</button>",
    );
    $("confirm").onclick = () => {
      $("dialog").close();
      state.busy = true;
      render();
      chosen.forEach((s, i) =>
        setTimeout(
          () => {
            s.status = {
              同步价格: "已同步",
              上新: "已上新",
              调库存: "已调库存",
            }[op];
            if (i === chosen.length - 1) {
              state.busy = false;
              note("已完成 " + chosen.length + " 家店铺的" + op);
            }
            render();
          },
          250 * (i + 1),
        ),
      );
    };
  }
  $("filters").innerHTML = [
    "全部",
    ...new Set(state.stores.map((s) => s.platform)),
  ]
    .map((p) => '<button class="pill" data-plat="' + p + '">' + p + "</button>")
    .join("");
  buttons("[data-plat]", (b) => {
    state.platform = b.dataset.plat;
    render();
  });
  $("ops").innerHTML = ["同步价格", "上新", "调库存"]
    .map((s) => '<button class="pill" data-op="' + s + '">' + s + "</button>")
    .join("");
  buttons("[data-op]", (b) => batch(b.dataset.op));
  $("heroArt").innerHTML = art("#e86a10");
  $("gmv").textContent =
    "家店铺 · 今日 GMV ¥" + fmt(state.stores.reduce((a, s) => a + s.gmv, 0));
  render();
  window.App = { state, toggle, batch };
  $("reset").onclick = () => {
    location.reload();
  };
})();
