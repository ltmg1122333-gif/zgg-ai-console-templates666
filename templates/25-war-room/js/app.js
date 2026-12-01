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
  const mock = WAR_MOCK,
    state = {};
  let tick, hourly, clock;
  function alerts() {
    $("alerts").replaceChildren();
    state.alerts.forEach((a, i) => {
      const row = document.createElement("div");
      row.className = "entry alert" + (a.done ? " done" : "");
      row.style.setProperty("--c", a.color);
      row.innerHTML =
        "<small>" +
        a.time +
        "</small>" +
        a.text +
        " <button>" +
        (a.done ? "已处理" : "标记已处理") +
        "</button>";
      row.querySelector("button").disabled = !!a.done;
      row.querySelector("button").onclick = () => {
        a.done = true;
        alerts();
      };
      $("alerts").append(row);
    });
  }
  function reports() {
    $("hours").innerHTML = state.hourly
      .map(
        (r) =>
          '<div class="entry"><small>' +
          r.h +
          "　↑ " +
          Math.round(r.delta * 100) +
          "%</small>¥ " +
          (r.gmv / 10000).toFixed(0) +
          " 万</div>",
      )
      .join("");
  }
  function jump(n) {
    if (!Number.isFinite(n)) return;
    state.gmv = Math.max(state.gmv, n);
    count($("gmv"), state.gmv);
    const pct = (state.gmv / state.target) * 100;
    $("bar").style.width = Math.min(100, pct) + "%";
    $("pct").textContent = pct.toFixed(1) + "%";
    $("bar").parentNode.classList.toggle("win", pct >= 100);
    if (state.gmv >= mock.milestones[0] && !state.won) {
      state.won = true;
      $("badge").hidden = false;
      document.body.classList.add("ring");
      state.alerts.unshift({
        time: "现在",
        text: "成交额突破 3 亿",
        color: "#edb40b",
      });
      alerts();
    }
  }
  function hour() {
    const h = (parseInt(state.hourly[0].h) + 1) % 24;
    state.hourly.unshift({
      h: String(h).padStart(2, "0") + ":00",
      gmv: Math.round(37000000 + Math.random() * 4000000),
      delta: 0.13,
    });
    reports();
    if (!reduced.matches)
      $("gmv").animate(
        [{ transform: "skewX(-8deg)" }, { transform: "none" }],
        650,
      );
  }
  function timer() {
    const n = state.endsIn;
    $("clock").textContent = [
      Math.floor(n / 3600),
      Math.floor(n / 60) % 60,
      n % 60,
    ]
      .map((v) => String(v).padStart(2, "0"))
      .join(":");
    $("clock").parentNode.classList.toggle("urgent", n < 600);
  }
  function detail(h, b) {
    const rect = b.getBoundingClientRect();
    dialog.className = "full";
    show(
      "<small>单品分时销量</small><h2>" +
        h.name +
        "</h2><p>成交 " +
        h.units +
        " 件　库存 " +
        h.stock +
        "　主推渠道 · " +
        h.channel +
        '</p><div class="bars">' +
        [32, 56, 46, 65, 78, 52, 68, 91]
          .map((v) => '<i style="height:' + v + '%"></i>')
          .join("") +
        "</div>",
    );
    if (!reduced.matches)
      dialog.animate(
        [
          {
            clipPath:
              "inset(" +
              rect.top +
              "px " +
              (innerWidth - rect.right) +
              "px " +
              Math.max(0, innerHeight - rect.bottom) +
              "px " +
              rect.left +
              "px round 16px)",
          },
          { clipPath: "inset(0)" },
        ],
        420,
      );
  }
  $("menu").onclick = () => {
    dialog.className = "full menu";
    show(
      "<h2>作战菜单</h2>" +
        ["整点战报", "重点单品", "告警流"]
          .map((n, i) => '<button data-to="' + i + '">' + n + " ↗</button>")
          .join(""),
    );
    all("[data-to]").forEach(
      (b) =>
        (b.onclick = () => {
          dialog.close();
          $(["reports", "heroes", "alertsPanel"][b.dataset.to]).scrollIntoView({
            block: "center",
          });
        }),
    );
  };
  function reset() {
    clearInterval(tick);
    clearInterval(hourly);
    clearInterval(clock);
    Object.assign(state, structuredClone(mock), { won: false });
    $("badge").hidden = true;
    document.body.classList.remove("ring");
    $("gmv").current = state.gmv;
    jump(state.gmv);
    reports();
    alerts();
    timer();
    $("heroes").replaceChildren();
    state.heroes.forEach((h, i) => {
      const b = document.createElement("button");
      b.className = "runner";
      b.innerHTML =
        "<small>" +
        h.name +
        "</small><strong></strong><span>#" +
        h.rank +
        '　<span class="' +
        (i === 1 ? "rankdown" : "rankup") +
        '">' +
        (i === 1 ? "↓ 1" : "↑ 1") +
        "</span></span>";
      b.onclick = () => detail(h, b);
      $("heroes").append(b);
      count(b.querySelector("strong"), h.units, Math.round, 2200);
    });
    tick = setInterval(
      () => jump(state.gmv + Math.round(35000 + Math.random() * 50000)),
      mock.tickMs,
    );
    hourly = setInterval(hour, 15000);
    clock = setInterval(() => {
      state.endsIn = Math.max(0, state.endsIn - 1);
      timer();
    }, 1000);
  }
  $("reset").onclick = reset;
  reset();
  window.App = { state, jump, hour, reset };
})();
