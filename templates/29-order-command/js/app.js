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
  const mock = ORDER_MOCK,
    state = {};
  let timers = [],
    streamTimer;
  dialog.addEventListener("close", () => clearInterval(streamTimer));
  function range(id) {
    if (!state.ranges[id]) return;
    state.range = id;
    timers.forEach(clearTimeout);
    timers = [];
    const r = state.ranges[id];
    all("#ranges button").forEach((b) =>
      b.setAttribute("aria-pressed", b.textContent === id),
    );
    $("boxes").setAttribute(
      "aria-label",
      "已发 " + r.grid.filter(Boolean).length + " / 24 批",
    );
    all("#boxes svg").forEach((box, i) => {
      box.classList.remove("lit");
      if (r.grid[i]) {
        if (reduced.matches) box.classList.add("lit");
        else timers.push(setTimeout(() => box.classList.add("lit"), 40 * i));
      }
    });
    count($("ratio"), r.ratio, (n) => Math.round(n) + "%");
    count($("hours"), r.hours, (n) => n.toFixed(1));
    count($("orderSum"), r.volume);
    let k = ["D", "W", "M"].indexOf(id);
    all("#bars button").forEach((b, i) => {
      const h = Math.floor((i * 24) / 30),
        n = Math.round(mock.hourly[h] * (1 + k * 5));
      b.className = n ? "past" : "";
      b.firstChild.style.height =
        (n ? 20 + (60 * n) / (205 * (1 + k * 5)) : 18) + "%";
      b.title = String(h).padStart(2, "0") + ":00 · " + n + " 单";
      b.setAttribute("aria-label", b.title);
    });
    $("hourTip").textContent =
      "14:00 · " + Math.round(186 * (1 + k * 5)) + " 单";
  }
  function groups() {
    const total = Object.values(state.exceptions).reduce(
      (n, g) => n + g.count,
      0,
    );
    $("groups").innerHTML = Object.values(state.exceptions)
      .map(
        (g, i) =>
          '<button id="' +
          g.id +
          '" class="group"><i>' +
          ["⌖", "◇", "◷"][i] +
          "</i>" +
          g.name +
          "<b>" +
          g.count +
          "</b></button>",
      )
      .join("");
    Object.values(state.exceptions).forEach(
      (g) => ($(g.id).onclick = () => openGroup(g.id)),
    );
    $("well").textContent = total ? "✓ 进度良好" : "全部正常 👍";
    if (!total && !reduced.matches)
      $("well").animate([{ scale: 1.18 }, { scale: 1 }], 450);
  }
  function resolve(id, oid) {
    const g = state.exceptions[id],
      o = g.orders.find((x) => x.id === oid);
    if (!o || o.done) return;
    o.done = true;
    g.count--;
    if (id !== "unpaid") {
      Object.values(state.ranges).forEach((r) => {
        const j = r.grid.indexOf(0);
        if (j !== -1) {
          r.grid[j] = 1;
          r.ratio = Math.min(100, r.ratio + 4);
        }
      });
      range(state.range);
    }
    state.feed.unshift(
      oid +
        " · " +
        (id === "addr"
          ? "地址已补全"
          : id === "risk"
            ? "已核验放行"
            : "超时订单已关闭"),
    );
    groups();
    openGroup(id, oid + " ✓ 已处理");
    $("msg").textContent = state.feed[0];
  }
  function openGroup(id, notice = "") {
    const g = state.exceptions[id];
    show(
      "<h2>" +
        g.name +
        " · " +
        g.count +
        "</h2>" +
        (notice ? '<p class="resolved">' + notice + "</p>" : "") +
        '<div class="orders">' +
        (g.orders
          .filter((o) => !o.done)
          .map(
            (o) =>
              '<div class="order"><b>' +
              o.id +
              "</b>　" +
              o.recipient +
              '<span class="issue">' +
              o.reason +
              '</span><button data-order="' +
              o.id +
              '">' +
              { addr: "自动补全", risk: "核验放行", unpaid: "关闭超时单" }[id] +
              "</button></div>",
          )
          .join("") || "此类异常已全部处理") +
        "</div>",
    );
    all("[data-order]").forEach(
      (b) =>
        (b.onclick = () => {
          const oid = b.dataset.order;
          if (id === "addr") {
            resolve(id, oid);
            return;
          }
          show(
            "<h2>" +
              oid +
              " · 确认处理？</h2><p>" +
              g.orders.find((o) => o.id === oid).reason +
              '</p><button id="confirm" class="primary">' +
              (id === "risk" ? "确认放行" : "确认关闭") +
              '</button><button id="return">返回</button>',
          );
          $("confirm").onclick = () => resolve(id, oid);
          $("return").onclick = () => openGroup(id);
        }),
    );
  }
  function search() {
    const q = $("query").value.trim().replace(/^#/, "");
    if (!q) return;
    const g = Object.values(state.exceptions).find((g) =>
        g.orders.some((o) => o.id === "#" + q),
      ),
      o = g?.orders.find((o) => o.id === "#" + q);
    show(
      o
        ? "<h2>订单 " +
            o.id +
            "</h2><p>收件人 " +
            o.recipient +
            "</p><p>" +
            (o.done ? "已处理" : g.name + " · " + o.reason) +
            "</p>"
        : "<h2>没有匹配订单</h2><p>请检查订单号，或输入 #2846 查看演示订单。</p>",
    );
  }
  $("find").onsubmit = (e) => {
    e.preventDefault();
    search();
  };
  $("query").oninput = () => {
    if ($("query").value.trim() === "#2846") search();
  };
  $("handle").onclick = () => openGroup("addr");
  $("stream").onclick = () => {
    let seq = 0;
    const refresh = () =>
      show(
        "<h2>实时订单流</h2>" +
          state.feed
            .slice(0, 8)
            .map((n) => '<p class="order">' + n + "</p>")
            .join(""),
      );
    refresh();
    clearInterval(streamTimer);
    streamTimer = setInterval(() => {
      state.feed.unshift("#" + (2900 + ++seq) + " · 模拟订单已成交");
      refresh();
    }, 1800);
  };
  all("[data-go]").forEach(
    (b) =>
      (b.onclick = () => {
        all("[data-go]").forEach((x) => x.classList.toggle("active", x === b));
        $(b.dataset.go).scrollIntoView({
          block: "center",
          behavior: reduced.matches ? "instant" : "smooth",
        });
      }),
  );
  $("boxes").innerHTML = Array.from(
    { length: 24 },
    () =>
      '<svg viewBox="0 0 40 44" aria-hidden="true"><path d="M2 12L20 3l18 9v21l-18 9-18-9z"/><path d="M2 12l18 9 18-9M20 21v20M11 7l18 10" fill="none" stroke="#72b8e4" stroke-width="1.6"/></svg>',
  ).join("");
  $("ranges").innerHTML = ["D", "W", "M"]
    .map(
      (n) =>
        '<button aria-label="' +
        { D: "日", W: "周", M: "月" }[n] +
        '">' +
        n +
        "</button>",
    )
    .join("");
  all("#ranges button").forEach(
    (b) => (b.onclick = () => range(b.textContent)),
  );
  $("bars").innerHTML = "<button><i></i></button>".repeat(30);
  all("#bars button").forEach(
    (b) =>
      (b.onclick =
        b.onfocus =
        b.onmouseenter =
          () => ($("hourTip").textContent = b.title)),
  );
  function reset() {
    const data = structuredClone(mock);
    Object.assign(state, data, {
      exceptions: Object.fromEntries(data.exceptions.map((g) => [g.id, g])),
      feed: ["#2845 · 已完成打包", "#2844 · 模拟订单已成交"],
    });
    $("query").value = "";
    $("msg").textContent = "";
    all("[data-go]").forEach((b, i) => b.classList.toggle("active", i === 0));
    groups();
    range("D");
  }
  $("reset").onclick = reset;
  reset();
  window.App = { state, range, reset };
})();
