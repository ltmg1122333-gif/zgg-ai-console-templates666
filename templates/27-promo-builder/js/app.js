(() => {
  "use strict";
  const $ = (id) => document.getElementById(id),
    all = (s) => [...document.querySelectorAll(s)],
    reduced = matchMedia("(prefers-reduced-motion: reduce)");
  const dialog = $("dialog");
  function show(html) {
    $("dialogBody").innerHTML = html;
    if (!dialog.open) dialog.showModal();
  }
  $("close").onclick = () => dialog.close();
  function count(
    el,
    value,
    format = (n) => Math.round(n).toLocaleString("zh-CN"),
    ms = 500,
  ) {
    cancelAnimationFrame(el.frame);
    const from = el.current ?? 0,
      start = performance.now();
    function step(now) {
      const t = reduced.matches ? 1 : Math.min(1, (now - start) / ms);
      el.current = from + (value - from) * (1 - (1 - t) ** 3);
      el.textContent = format(el.current);
      if (t < 1) el.frame = requestAnimationFrame(step);
    }
    step(start);
  }
  const mock = PROMO_MOCK,
    state = {};
  const titles = [
    "这次用什么优惠？",
    "设置优惠门槛",
    "哪些商品参加？",
    "选一个好时间",
    "到手价小票",
  ];
  const types = () => mock.types.find((t) => t.id === state.type)?.name;
  function dateKey(d) {
    return [
      d.getFullYear(),
      String(d.getMonth() + 1).padStart(2, "0"),
      String(d.getDate()).padStart(2, "0"),
    ].join("-");
  }
  function price(p) {
    let n = p.price;
    if (state.type === "full" && n >= state.min) n -= state.cut;
    if (state.type === "coupon") n -= state.cut;
    if (state.type === "second") n *= 0.75;
    return Math.max(0, Math.round((n - (state.stack ? 10 : 0)) * 100) / 100);
  }
  function terms() {
    return state.type === "full"
      ? "满 " + state.min + " 减 " + state.cut
      : state.type === "coupon"
        ? "优惠券 ¥" + state.cut
        : state.type === "gift"
          ? "随单赠书签"
          : "两件合购，均价七五折";
  }
  function valid() {
    return [
      !!state.type,
      (!["full", "coupon"].includes(state.type) || state.cut > 0) &&
        (state.type !== "full" || state.min > 0),
      state.products.length > 0,
      !!state.date && !!state.slot,
      !risk().length && !state.published,
    ][state.step];
  }
  function risk() {
    return mock.products.filter(
      (p) => state.products.includes(p.id) && price(p) < p.floor,
    );
  }
  function art(i) {
    const shapes = [
      '<path d="M12 28l10-16h12l10 16zM28 28v12m-10 0h20"/>',
      '<path d="M10 38l24-28 7 29zM19 34h12"/>',
      '<path d="M12 14h27l-4 26H17zM39 18q13 0 3 11"/>',
      '<path d="M12 12l19 4 10-4v27l-10 3-19-4zM31 16v25"/>',
      '<path d="M15 31q0-27 15-24 12 2 12 24zM21 36h15"/>',
      '<path d="M5 26l30-12 16 12-31 13zM5 26v5l15 12 31-13v-4"/>',
    ];
    return (
      '<svg viewBox="0 0 56 48" aria-hidden="true"><g fill="#f2ced8" stroke="#944863" stroke-width="2.5" stroke-linejoin="round">' +
      shapes[i] +
      "</g></svg>"
    );
  }
  function calendar() {
    const first = new Date(
        state.month.getFullYear(),
        state.month.getMonth(),
        1,
      ),
      today = dateKey(new Date());
    let body = "";
    for (let i = 0; i < 42; i++) {
      const d = new Date(first);
      d.setDate(1 + i - ((first.getDay() + 6) % 7));
      const key = dateKey(d);
      body +=
        '<button data-date="' +
        key +
        '" class="' +
        (key === today ? "today" : "") +
        '" aria-pressed="' +
        (state.date === key) +
        '" ' +
        (key < today || d.getMonth() !== first.getMonth() ? "disabled" : "") +
        ">" +
        d.getDate() +
        "</button>";
    }
    return (
      '<div class="row"><button id="prev" aria-label="上月">←</button><b>' +
      first.getFullYear() +
      " / " +
      (first.getMonth() + 1) +
      '</b><button id="next" aria-label="下月">→</button></div><div class="calendar">' +
      body +
      '</div><div class="slots">' +
      mock.slots
        .map(
          ([s, n]) =>
            '<button class="slot" data-slot="' +
            s +
            '" aria-pressed="' +
            (state.slot === s) +
            '">' +
            s +
            " · " +
            n +
            "</button>",
        )
        .join("") +
      "</div>"
    );
  }
  function view() {
    switch (state.step) {
      case 0:
        return (
          '<div class="options">' +
          mock.types
            .map(
              (t, i) =>
                '<button class="option" data-type="' +
                t.id +
                '" aria-pressed="' +
                (t.id === state.type) +
                '"><i>' +
                ["−", "◇", "½", "✧"][i] +
                "</i>" +
                t.name +
                "</button>",
            )
            .join("") +
          "</div>"
        );
      case 1:
        return (
          (state.type === "full"
            ? '<label class="field">满额门槛 ¥<input id="min" type="number" min="1" value="' +
              state.min +
              '"></label>'
            : "") +
          (["full", "coupon"].includes(state.type)
            ? '<label class="field">优惠金额 ¥<input id="cut" type="number" min="1" value="' +
              state.cut +
              '"></label>'
            : "<p>" + terms() + "</p>") +
          '<button class="chip" id="stack" aria-pressed="' +
          state.stack +
          '">叠加 ¥10 平台券 ' +
          (state.stack ? "✓" : "") +
          '</button><div class="trial">原价 ¥239 → 到手 <b id="trial"></b></div>'
        );
      case 2:
        return (
          '<div class="products">' +
          mock.products
            .map(
              (p, i) =>
                '<button class="product" data-product="' +
                p.id +
                '" aria-pressed="' +
                state.products.includes(p.id) +
                '">' +
                art(i) +
                p.name +
                "<small>底价 ¥" +
                p.floor +
                "</small></button>",
            )
            .join("") +
          "</div>"
        );
      case 3:
        return calendar();
      default:
        return (
          (state.published ? '<b class="stamp">已发布</b>' : "") +
          '<div class="receiptLine">// 活动　' +
          types() +
          " · " +
          terms() +
          (state.stack ? " · 叠加 ¥10" : "") +
          "</div>" +
          mock.products
            .filter((p) => state.products.includes(p.id))
            .map(
              (p, i) =>
                '<div class="receiptLine ' +
                (price(p) < p.floor ? "risk" : "") +
                '" style="--delay:' +
                i * 0.08 +
                's">// 商品　' +
                p.name +
                "　<b>¥" +
                price(p) +
                "</b> " +
                (price(p) < p.floor
                  ? "−¥" + (p.floor - price(p)).toFixed(2) + " 低于底价"
                  : "") +
                "</div>",
            )
            .join("") +
          '<div class="receiptLine">// 时间　' +
          state.date +
          " · " +
          state.slot +
          "</div>" +
          (risk().length
            ? '<button id="fix">' +
              risk().length +
              " 件商品低于底价，返回第 2 步调整 →</button>"
            : "")
        );
    }
  }
  function status() {
    if ($("trial")) $("trial").textContent = "¥" + price(mock.products[0]);
    $("forward").disabled = !valid();
    $("hint").textContent =
      state.step === 2
        ? "已选 " + state.products.length + " 件"
        : !valid() && state.step < 4
          ? "请完成本步选择"
          : "　";
  }
  function render() {
    const step = state.step,
      form = $("form");
    form.classList.toggle("wide", step > 1);
    form.classList.toggle("receipt", step === 4);
    $("content").innerHTML =
      '<small class="eyebrow">0' +
      (step + 1) +
      " / 05　" +
      ["选择玩法", "优惠规则", "参加商品", "投放时间", "活动收据"][step] +
      "</small><h1>" +
      titles[step] +
      "</h1>" +
      view();
    $("dots").innerHTML = titles
      .map((_, i) => '<i class="' + (i === step ? "on" : "") + '"></i>')
      .join("");
    $("back").hidden = step === 0 || state.published;
    $("forward").textContent =
      step === 4 ? (state.published ? "✓ 已发布" : "发布活动") : "下一步 →";
    all("[data-type]").forEach(
      (b) =>
        (b.onclick = () => {
          state.type = b.dataset.type;
          render();
        }),
    );
    for (const id of ["min", "cut"])
      if ($(id))
        $(id).oninput = (e) => {
          state[id] = Number(e.target.value);
          status();
        };
    if ($("stack"))
      $("stack").onclick = () => {
        state.stack = !state.stack;
        render();
      };
    all("[data-product]").forEach(
      (b) =>
        (b.onclick = () => {
          const id = b.dataset.product;
          state.products = state.products.includes(id)
            ? state.products.filter((x) => x !== id)
            : [...state.products, id];
          render();
        }),
    );
    if (step === 3) {
      for (const [id, n] of [
        ["next", 1],
        ["prev", -1],
      ])
        $(id).onclick = () => {
          state.month = new Date(
            state.month.getFullYear(),
            state.month.getMonth() + n,
            1,
          );
          render();
        };
      all("[data-date]").forEach(
        (b) =>
          (b.onclick = () => {
            state.date = b.dataset.date;
            render();
          }),
      );
      all("[data-slot]").forEach(
        (b) =>
          (b.onclick = () => {
            state.slot = b.dataset.slot;
            render();
          }),
      );
    }
    if ($("fix")) $("fix").onclick = () => go(1);
    status();
  }
  function go(i) {
    const from = $("form").getBoundingClientRect();
    state.step = i;
    render();
    if (reduced.matches) return;
    const to = $("form").getBoundingClientRect();
    $("form").animate(
      [
        {
          transform:
            "scale(" +
            from.width / to.width +
            "," +
            from.height / to.height +
            ")",
        },
        { transform: "none" },
      ],
      { duration: 420, easing: "cubic-bezier(.22,1,.36,1)" },
    );
    $("content").animate(
      [
        { opacity: 0.2, translate: "0 10px" },
        { opacity: 1, translate: "0 0" },
      ],
      220,
    );
    const flash = document.createElement("div");
    flash.className = "flash";
    $("form").append(flash);
    setTimeout(() => flash.remove(), 1000);
    let seed = mock.seeds[i];
    function rand() {
      seed += 0x6d2b79f5;
      let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
      t ^= t + Math.imul(t ^ (t >>> 7), 61 | t);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    }
    for (let j = 0; j < (innerWidth < 600 ? 7 : 14); j++) {
      let el = document.createElement("i");
      el.className = "spark";
      el.style.setProperty("--x", (rand() - 0.5) * 550 + "px");
      el.style.setProperty("--y", (rand() - 0.5) * 420 + "px");
      $("form").append(el);
      el.onanimationend = () => el.remove();
    }
  }
  $("back").onclick = () => go(state.step - 1);
  $("forward").onclick = () => {
    if (!valid()) return;
    if (state.step < 4) go(state.step + 1);
    else {
      show(
        "<h2>确认发布本地活动？</h2><p>" +
          terms() +
          '</p><button class="primary" id="confirm">确认发布</button>',
      );
      $("confirm").onclick = () => {
        state.published = true;
        dialog.close();
        go(4);
      };
    }
  };
  $("cancel").onpointerenter = (e) => {
    if (e.pointerType !== "mouse" || state.dodges >= 3) return;
    state.dodges++;
    $("cancel").style.left = [55, 12, 48][state.dodges - 1] + "%";
    $("cancel").textContent = ["真的要取消？", "再想想 😏", "好吧，可以点了"][
      state.dodges - 1
    ];
  };
  $("cancel").onclick = () => {
    show(
      '<h2>取消这次活动？</h2><button class="primary" id="discard">确认取消</button>',
    );
    $("discard").onclick = () => {
      dialog.close();
      reset();
    };
  };
  function reset() {
    Object.assign(state, {
      step: 0,
      type: null,
      min: 199,
      cut: 30,
      products: [],
      date: null,
      slot: null,
      stack: false,
      month: new Date(),
      published: false,
      dodges: 0,
    });
    $("cancel").style.left = "0";
    $("cancel").textContent = "取消活动";
    go(0);
  }
  $("reset").onclick = reset;
  reset();
  window.App = { state, price, reset };
})();
