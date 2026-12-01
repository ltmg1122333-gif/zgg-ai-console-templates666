(() => {
  "use strict";
  const mock = window.OPS_MOCK,
    $ = (s) => document.querySelector(s),
    all = (s) => [...document.querySelectorAll(s)],
    motion = matchMedia("(prefers-reduced-motion:no-preference)"),
    root = document.documentElement,
    fmt = (n) => Math.round(n).toLocaleString("en-US");
  const clockFormat = new Intl.DateTimeFormat("en-GB", {
      timeZone: "Asia/Shanghai",
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
      hourCycle: "h23",
    }),
    stamp = () => clockFormat.format(Date.now()),
    sky = createNebula($("#sky"), motion),
    heat = createHeatMap($("#map"), mock.cities, motion);
  const state = {
    gmv: mock.gmv,
    globalGmv: mock.gmv,
    kpi: { ...mock.kpi },
    stores: structuredClone(mock.stores),
    faults: [],
    orders: [],
    alerts: [
      {
        level: "P3",
        source: "库存服务",
        title: "库存同步核验完成",
        time: stamp().slice(0, 5),
      },
    ],
    focus: null,
    mood: 0,
    paused: false,
    actualCount: mock.hourly.actual.length,
    hourly: [...mock.hourly.actual, ...mock.hourly.forecast],
  };
  let globalOrders = mock.kpi.orders,
    sequence = 0,
    moodFrame,
    toastTimer,
    fullTimer,
    tapeAnim,
    openPanel = null,
    tickTimer,
    hourTimer;
  const counts = mock.cities.map((c) => Math.round(c.weight * 1204)),
    active = () => state.faults.findLast((f) => f.status !== "recovered"),
    shop = () => state.stores.find((s) => s.id === state.focus),
    share = () => (shop() ? shop().gmv / state.globalGmv : 1),
    jitter = (i) =>
      shop()
        ? 1 + 0.095 * Math.sin(Number(state.focus.slice(1)) * 13.7 + i * 3.81)
        : 1;
  function roll(el, text) {
    if (el.dataset.value === text) return;
    const old = [...el.children],
      decimal = text.indexOf(".");
    let fresh = false;
    const next = [...text].map((c, i) => {
      const isDigit = /\d/.test(c);
      let node = old[i];
      if (!node || node.classList.contains("digit") !== isDigit) {
        node = document.createElement("span");
        if (isDigit) {
          node.className = "digit";
          node.innerHTML =
            "<i>" +
            Array.from({ length: 10 }, (_, j) => "<u>" + j + "</u>").join("") +
            "</i>";
          fresh = true;
        }
      }
      node.classList.toggle("fraction", decimal >= 0 && i >= decimal);
      if (isDigit) {
        node.dataset.n = c;
        if (!fresh || el.dataset.value || !motion.matches)
          node.firstChild.style.transform = "translateY(-" + c + "em)";
      } else node.textContent = c;
      return node;
    });
    if (old.length !== next.length || next.some((n, i) => n !== old[i]))
      el.replaceChildren(...next);
    if (fresh)
      requestAnimationFrame(() =>
        requestAnimationFrame(() =>
          next.forEach((n) => {
            if (n.dataset.n)
              n.firstChild.style.transform =
                "translateY(-" + n.dataset.n + "em)";
          }),
        ),
      );
    el.dataset.value = text;
    el.setAttribute("aria-label", text);
    if (el.id === "gmv" && motion.matches)
      el.animate(
        [
          { textShadow: "0 0 24px #ffffff55" },
          { textShadow: "0 0 0 transparent" },
        ],
        300,
      );
  }
  function metrics() {
    const s = shop();
    state.gmv = s ? s.gmv : state.globalGmv;
    state.kpi = {
      gmv: state.gmv,
      orders: Math.round(globalOrders * share() * jitter(0)),
      aov: mock.kpi.aov * jitter(1),
      cvr: mock.kpi.cvr * jitter(2),
      refund: mock.kpi.refund * jitter(3),
    };
    $("#scope").textContent = s ? s.name + " · 今日 GMV" : "今日 GMV · 实时";
    roll($("#gmv"), "¥" + fmt(state.gmv) + ".00");
    const broken = active();
    $("#change").textContent = broken ? "−3.1%" : "+12.4%";
    $("#compare").textContent = broken
      ? "抖店成交中断"
      : "较昨日同期 ¥" + ((mock.gmvYesterday * share()) / 1e6).toFixed(2) + "M";
    [
      fmt(state.kpi.orders),
      "¥" + state.kpi.aov.toFixed(1),
      (state.kpi.cvr * 100).toFixed(2) + "%",
      (state.kpi.refund * 100).toFixed(1) + "%",
    ].forEach((v, i) => roll($("#k" + i), v));
  }
  function chart() {
    const arr = state.hourly.map((v, i) => Math.round(v * share() * jitter(i))),
      peak = Math.max(...arr) * 1.08;
    roll(
      $("#subtotal"),
      "¥" +
        fmt(arr.slice(0, state.actualCount).reduce((a, b) => a + b, 0)) +
        ".00",
    );
    all(".bar").forEach((bar, i) => {
      bar.style.height = (arr[i] / peak) * 100 + "%";
      bar.classList.toggle("future", i >= state.actualCount);
      bar.title =
        String(i).padStart(2, "0") +
        ":00 · " +
        (i >= state.actualCount ? "预测 " : "实际 ") +
        "¥" +
        fmt(arr[i]);
    });
  }
  function stores() {
    const n = state.stores.filter((s) => s.status === "ok").length;
    $("#health").textContent = n + " / 8 正常";
    state.stores.forEach((s) => {
      const b = $("#" + s.id);
      b.classList.toggle("bad", s.status !== "ok");
      b.setAttribute(
        "aria-label",
        s.name + " · " + (s.status === "ok" ? "正常" : "故障"),
      );
      b.title = b.getAttribute("aria-label");
      b.innerHTML =
        '<i class="dot"></i>' +
        s.name +
        (s.status === "fault" ? " · 异常" : "") +
        '<span class="price">¥' +
        (s.gmv / 1e4).toFixed(1).split(".")[0] +
        '<span class="fraction">.' +
        (s.gmv / 1e4).toFixed(1).split(".")[1] +
        "</span>万</span>";
    });
  }
  function map(hits = []) {
    const rows = mock.cities.map((c, i) => ({
      name: c.name,
      n: Math.round(counts[i] * share() * jitter(i)),
      weight: c.weight * jitter(i),
    }));
    heat(
      rows.map((r) => r.weight),
      hits,
    );
    const sorted = rows.sort((a, b) => b.n - a.n).slice(0, 3),
      old = new Map(
        all(".city").map((n) => [
          n.dataset.name,
          n.getBoundingClientRect().top,
        ]),
      );
    sorted.forEach((r, i) => {
      let el = all(".city").find((n) => n.dataset.name === r.name);
      if (!el) {
        el = document.createElement("div");
        el.className = "city";
        el.dataset.name = r.name;
        el.innerHTML = "<small></small><span></span><b></b>";
      }
      el.children[0].textContent = "0" + (i + 1);
      el.children[1].textContent = r.name;
      roll(el.children[2], fmt(r.n));
      $("#cities").append(el);
    });
    all(".city").forEach((n) => {
      if (!sorted.some((r) => r.name === n.dataset.name)) n.remove();
      else if (old.has(n.dataset.name) && motion.matches) {
        const delta = old.get(n.dataset.name) - n.getBoundingClientRect().top;
        if (Math.abs(delta) > 2)
          n.animate(
            [
              { transform: "translateY(" + delta + "px)" },
              { transform: "none" },
            ],
            400,
          );
      }
    });
  }
  function alarms() {
    const f = active();
    root.classList.toggle("is-fault", !!f);
    $("#p1").hidden = !f;
    $("#alarmCount").textContent = f ? "1 条待处理" : "系统平稳";
    $("#alerts").innerHTML = state.alerts
      .slice(0, 3)
      .map(
        (a) =>
          '<div class="alarm ' +
          (a.status === "recovered" ? "resolved" : a === f ? "active" : "") +
          '"><small>' +
          a.level +
          " · " +
          a.time +
          " · " +
          a.source +
          "</small><p>" +
          a.title +
          (a.status === "recovered" ? " · 已恢复 · 00:04" : "") +
          "</p>" +
          (a === f
            ? '<button class="ack" ' +
              (a.status === "processing" ? "disabled" : "") +
              ">" +
              (a.status === "processing" ? "处理中" : "确认处理") +
              "</button>"
            : "") +
          "</div>",
      )
      .join("");
    if ($(".ack")) $(".ack").onclick = () => ack(f.id);
  }
  function tint(target) {
    cancelAnimationFrame(moodFrame);
    const start = performance.now(),
      from = state.mood;
    function frame(now) {
      const t = motion.matches ? Math.min(1, (now - start) / 2500) : 1;
      state.mood =
        t === 1 ? target : from + (target - from) * t * t * (3 - 2 * t);
      sky(state.mood);
      if (t < 1) moodFrame = requestAnimationFrame(frame);
    }
    frame(start);
  }
  function inject() {
    if (active()) return;
    const f = {
      ...mock.fault,
      id: "f" + ++sequence,
      time: stamp().slice(0, 5),
      status: "fault",
    };
    state.faults.push(f);
    if (state.faults.length > 30) state.faults.shift();
    state.alerts.unshift(f);
    state.alerts.length = Math.min(30, state.alerts.length);
    state.stores
      .filter((s) => s.platform === "抖店")
      .forEach((s) => (s.status = "fault"));
    tint(1);
    metrics();
    stores();
    alarms();
  }
  function toast(message) {
    clearTimeout(toastTimer);
    $("#toast").textContent = message;
    $("#toast").hidden = false;
    toastTimer = setTimeout(() => ($("#toast").hidden = true), 4000);
  }
  function ack(id) {
    const f = active();
    if (!f || id !== f.id || f.status !== "fault") return;
    f.status = "processing";
    alarms();
    setTimeout(() => tint(0), Math.max(0, mock.recoverMs - 2500));
    setTimeout(() => {
      f.status = "recovered";
      state.stores.forEach((s) => (s.status = "ok"));
      metrics();
      stores();
      alarms();
      toast("抖店 API 已恢复，" + f.affectedOrders + " 单已自动补推");
    }, mock.recoverMs);
  }
  function focus(id) {
    if (id && !state.stores.some((s) => s.id === id)) return;
    state.focus = id;
    closeMenu();
    metrics();
    chart();
    map();
  }
  function order() {
    const i = Math.floor(Math.random() * mock.cities.length),
      s = state.stores[Math.floor(Math.random() * 8)],
      j = Math.floor(Math.random() * mock.products.length),
      price = [239, 189, 159, 69, 129][j];
    state.orders.push({
      time: stamp(),
      city: mock.cities[i].name,
      product: mock.products[j],
      price,
      platform: s.platform,
    });
    if (state.orders.length > 80) state.orders.shift();
    return { i, s, price };
  }
  function ticker() {
    const text = state.orders
      .slice(-12)
      .map(
        (o) =>
          "<span>" +
          o.time +
          " · " +
          o.city +
          " · " +
          o.product +
          " · <b>¥" +
          o.price +
          "</b> · " +
          o.platform +
          "</span>",
      )
      .join("");
    const pos = tapeAnim?.currentTime || 0;
    tapeAnim?.cancel();
    const el = $("#tape");
    el.innerHTML = text + text;
    if (motion.matches) {
      const width = el.scrollWidth / 2;
      tapeAnim = el.animate(
        [
          { transform: "translateX(0)" },
          { transform: "translateX(-" + width + "px)" },
        ],
        { duration: width * 20, iterations: Infinity },
      );
      tapeAnim.currentTime = pos % (width * 20);
      if (state.paused) tapeAnim.pause();
    }
  }
  function tick() {
    if (state.paused) return;
    const hits = [];
    for (let i = 0, n = 1 + Math.floor(Math.random() * 3); i < n; i++) {
      const o = order();
      state.globalGmv += o.price;
      globalOrders++;
      o.s.gmv += o.price;
      counts[o.i]++;
      hits.push(o.i);
      if (!active()) state.hourly[state.actualCount - 1] += o.price;
    }
    metrics();
    stores();
    chart();
    map(hits);
    ticker();
  }
  function pause(value = !state.paused) {
    state.paused = value;
    root.classList.toggle("paused", value);
    $("#live").textContent = value ? "PAUSED" : "LIVE";
    ticker();
    closeMenu();
  }
  function closeMenu() {
    openPanel = null;
    $("#popover").hidden = true;
    root.classList.remove("menuopen");
    $("#menu").textContent = "☰";
    $("#menu").setAttribute("aria-expanded", "false");
    $("#menu").setAttribute("aria-label", "打开导航");
    all("nav button").forEach((b) =>
      b.classList.toggle("on", b.dataset.nav === "overview"),
    );
  }
  function panel(name) {
    if (name === openPanel) {
      closeMenu();
      return;
    }
    openPanel = name;
    all("nav button").forEach((b) =>
      b.classList.toggle("on", b.dataset.nav === name),
    );
    const box = $("#popover");
    box.hidden = false;
    box.innerHTML =
      name === "stores"
        ? '<button data-shop="">全部店铺</button>' +
          state.stores
            .map(
              (s) =>
                '<button data-shop="' +
                s.id +
                '">' +
                s.name +
                "<small>" +
                s.platform +
                "</small></button>",
            )
            .join("")
        : name === "channels"
          ? mock.channels
              .map(
                ([s, n]) =>
                  '<div class="item">' + s + "<span>" + n + "%</span></div>",
              )
              .join("")
          : name === "alerts"
            ? '<div class="item">' +
              (active() ? "抖店 API 故障" : "当前无待处理告警") +
              '</div><button id="trigger" ' +
              (active() ? "disabled" : "") +
              ">演示抖店 API 超时</button>"
            : '<button id="pause">' +
              (state.paused ? "恢复" : "暂停") +
              "实时数据 <small>P</small></button>";
    all("[data-shop]").forEach(
      (b) => (b.onclick = () => focus(b.dataset.shop || null)),
    );
    if ($("#trigger"))
      $("#trigger").onclick = () => {
        closeMenu();
        inject();
      };
    if ($("#pause")) $("#pause").onclick = () => pause();
  }
  all("nav button").forEach((b) => (b.onclick = () => panel(b.dataset.nav)));
  $("[data-nav=overview]").oncontextmenu = (e) => {
    e.preventDefault();
    panel("overview");
  };
  $("#menu").onclick = () => {
    if (root.classList.contains("menuopen")) closeMenu();
    else {
      root.classList.add("menuopen");
      $("#menu").textContent = "×";
      $("#menu").setAttribute("aria-label", "关闭导航");
      $("#menu").setAttribute("aria-expanded", "true");
    }
  };
  document.addEventListener("click", (e) => {
    if (!e.target.closest("header") && openPanel) closeMenu();
  });
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") focus(null);
    if (
      e.key.toLowerCase() === "p" &&
      !e.repeat &&
      !e.ctrlKey &&
      !e.metaKey &&
      !e.altKey
    )
      pause();
  });
  $("#full").onclick = async () => {
    try {
      if (document.fullscreenElement) await document.exitFullscreen();
      else await root.requestFullscreen();
    } catch {
      toast("当前窗口未能进入全屏");
    }
  };
  function idle() {
    clearTimeout(fullTimer);
    root.classList.remove("idle");
    if (document.fullscreenElement)
      fullTimer = setTimeout(() => root.classList.add("idle"), 3000);
  }
  document.addEventListener("pointermove", idle);
  document.addEventListener("keydown", idle);
  document.addEventListener("fullscreenchange", () => {
    $("#full").textContent = document.fullscreenElement ? "退出全屏" : "全屏";
    idle();
  });
  $("#reset").onclick = () => location.reload();
  $("#kpis").innerHTML = ["订单", "客单价", "转化率", "退款率"]
    .map(
      (s, i) =>
        '<div class="kpi" style="--delay:' +
        (700 + i * 60) +
        'ms"><label>' +
        s +
        '</label><strong id="k' +
        i +
        '"></strong></div>',
    )
    .join("");
  $("#bars").innerHTML = state.hourly
    .map(
      (_, i) => '<i class="bar" style="--delay:' + (1100 + i * 30) + 'ms"></i>',
    )
    .join("");
  $("#stores").innerHTML = state.stores
    .map((s) => '<button class="store" id="' + s.id + '"></button>')
    .join("");
  state.stores.forEach((s) => ($("#" + s.id).onclick = () => focus(s.id)));
  for (let i = 0; i < 6; i++) order();
  closeMenu();
  metrics();
  stores();
  map();
  chart();
  alarms();
  ticker();
  $("time").textContent = stamp();
  setInterval(() => ($("time").textContent = stamp()), 1000);
  tickTimer = setInterval(tick, mock.tickMs);
  hourTimer = setInterval(() => {
    if (state.paused) return;
    if (state.actualCount === 24) {
      state.actualCount = 1;
      state.hourly = [...mock.hourly.actual, ...mock.hourly.forecast];
    } else state.actualCount++;
    if (!active()) state.hourly[state.actualCount - 1] *= 1.025;
    chart();
  }, mock.hourMs);
  if (mock.autoFaultAt)
    setTimeout(() => {
      if (!sequence) inject();
    }, mock.autoFaultAt);
  motion.addEventListener("change", ticker);
  window.App = {
    state,
    ack,
    focus,
    inject,
    pause,
    rate(ms) {
      clearInterval(tickTimer);
      pause(!ms);
      if (ms > 0) tickTimer = setInterval(tick, ms);
    },
  };
})();
