"use strict";
(() => {
  const $ = (s) => document.querySelector(s),
    money = (n) => "¥" + Math.round(n).toLocaleString("zh-CN"),
    motion = () => !matchMedia("(prefers-reduced-motion: reduce)").matches;
  const model = window.ADS_MOCK,
    plans = JSON.parse(JSON.stringify(model.plans)),
    state = {
      open: "p2",
      plans,
      balance: model.balance,
      drafts: Object.fromEntries(plans.map((p) => [p.id, p.budget])),
      applied: Object.fromEntries(plans.map((p) => [p.id, p.budget])),
    };
  const chart = $("#chart"),
    range = $("#budgetRange"),
    rows = $("#accordion"),
    confirmDialog = $("dialog");
  const current = () => plans.find((p) => p.id === state.open);
  const plotted = {
    bar: current().barTop,
    ghost: current().ghostTop,
    roi: current().roi,
  };
  let raf = 0,
    captionTimer = 0,
    toastTimer = 0,
    request = null,
    entrance = [],
    effects = [];
  function animate(el, frames, options) {
    return motion() ? el.animate(frames, options) : null;
  }
  function forecast() {
    const p = current(),
      budget = state.drafts[p.id],
      roi = Math.max(0.2, p.roi - 0.65 * Math.log(budget / p.budget));
    return {
      budget,
      roi,
      gmv: budget * roi,
      bar: Math.max(0.23, Math.min(0.79, p.barTop - (roi - p.roi) * 0.095)),
      ghost: p.ghostTop,
    };
  }
  function draw(bar, ghost, roi) {
    plotted.bar = bar;
    plotted.ghost = ghost;
    plotted.roi = roi;
    chart.style.setProperty("--bar-top", bar);
    chart.style.setProperty("--ghost-top", ghost);
    $("#roi").textContent = roi.toFixed(1);
  }
  function redraw(tween) {
    cancelAnimationFrame(raf);
    const dest = forecast();
    if (!tween || !motion()) {
      draw(dest.bar, dest.ghost, dest.roi);
      return;
    }
    const from = { ...plotted },
      start = performance.now();
    function step(now) {
      const t = Math.max(0, now - start),
        a = 1 - (1 - Math.min(t / 370, 1)) ** 3,
        b = 1 - (1 - Math.min(t / 800, 1)) ** 2;
      draw(
        t >= 370 ? dest.bar : from.bar + (dest.bar - from.bar) * a,
        t >= 370 ? dest.ghost : from.ghost + (dest.ghost - from.ghost) * a,
        t >= 800 ? dest.roi : from.roi + (dest.roi - from.roi) * b,
      );
      if (t < 800) raf = requestAnimationFrame(step);
    }
    raf = requestAnimationFrame(step);
  }
  function detail() {
    const p = current(),
      f = forecast(),
      over = f.budget > state.balance,
      fill = ((f.budget - 100) / 11900) * 100,
      threshold = ((state.balance - 100) / 11900) * 100;
    range.value = f.budget;
    range.style.setProperty(
      "--track",
      over
        ? "linear-gradient(to right,#0b61d6 0 " +
            threshold +
            "%,#e5484d " +
            threshold +
            "% " +
            fill +
            "%,#e3e6e9 " +
            fill +
            "%)"
        : "linear-gradient(to right,#0b61d6 0 " +
            fill +
            "%,#e3e6e9 " +
            fill +
            "%)",
    );
    range.setAttribute(
      "aria-valuetext",
      money(f.budget) + (over ? "，余额不足" : ""),
    );
    $("#amount").textContent = money(f.budget);
    $("#cost").textContent = money(f.budget);
    $("#gmv").textContent = money(f.gmv);
    $("#forecast").textContent = f.roi.toFixed(1);
    $("#balance").textContent = "账户余额 " + money(state.balance);
    $("#hint").textContent = over
      ? "余额不足 · 日预算超过账户余额 " + money(f.budget - state.balance)
      : "";
    $("#apply").disabled = over;
    $("#chartName").textContent = p.name;
    for (const b of rows.children)
      b.setAttribute("aria-expanded", String(b.dataset.id === p.id));
  }
  function caption() {
    const f = forecast(),
      p = current(),
      d = f.roi - p.lastRoi;
    return f.budget === p.budget
      ? p.caption
      : "预估 ROI · 较上周 " + (d >= 0 ? "↑" : "↓") + Math.abs(d).toFixed(1);
  }
  function clearEntrance() {
    entrance.forEach((a) => a?.cancel());
    entrance = [];
  }
  function changeLabel(tween) {
    clearTimeout(captionTimer);
    effects.forEach((a) => a?.cancel());
    effects = [];
    let label = $("#caption");
    if (!tween || !motion()) {
      label.textContent = caption().replace(" · ", "\n");
      return;
    }
    effects.push(
      animate(label, [{ opacity: 1 }, { opacity: 0 }], {
        duration: 160,
        fill: "forwards",
      }),
    );
    captionTimer = setTimeout(() => {
      effects[0]?.cancel();
      label.textContent = caption().replace(" · ", "\n");
      effects.push(
        animate(label, [{ opacity: 0 }, { opacity: 1 }], {
          delay: 70,
          duration: 200,
          fill: "backwards",
        }),
      );
    }, 160);
    effects.push(
      animate(
        $(".cap"),
        [
          { transform: "scaleY(1)", offset: 0 },
          { transform: "scaleY(0)", offset: 190 / 640 },
          { transform: "scaleY(0)", offset: 390 / 640 },
          { transform: "scaleY(1)", offset: 1 },
        ],
        { duration: 640 },
      ),
    );
  }
  function select(id) {
    if (id === state.open || !plans.some((p) => p.id === id)) return;
    clearEntrance();
    state.open = id;
    detail();
    redraw(true);
    changeLabel(true);
  }
  function budget(value) {
    if (!Number.isFinite(value)) return;
    clearEntrance();
    state.drafts[state.open] = Math.max(
      100,
      Math.min(12000, Math.round(value / 100) * 100),
    );
    detail();
    redraw(false);
    changeLabel(false);
  }
  function build() {
    for (let i = 0; i < 6; i++) {
      let line = document.createElement("i");
      line.style.top = 13 + i * 15 + "%";
      $(".grid").append(line);
    }
    for (const p of plans) {
      const b = document.createElement("button");
      b.type = "button";
      b.className = "plan";
      b.dataset.id = p.id;
      b.setAttribute("aria-controls", "chart");
      b.innerHTML =
        '<span class="rowtitle"><i class="marker" aria-hidden="true"></i><span></span>' +
        (p.anomaly ? '<sup aria-label="消耗异常"></sup>' : "") +
        '</span><span class="detail"></span>';
      b.querySelector(".rowtitle span").textContent = p.name;
      b.querySelector(".detail").append(
        document.createTextNode(p.desc),
        document.createElement("br"),
      );
      const stats = document.createElement("small");
      stats.textContent =
        "实际消耗 " + money(p.spend) + "　·　转化 " + p.conversions + " 笔";
      b.querySelector(".detail").append(stats);
      b.addEventListener("click", () => select(p.id));
      rows.append(b);
    }
    detail();
    redraw(false);
    changeLabel(false);
  }
  range.addEventListener("input", (e) => budget(Number(e.target.value)));
  $("#alert").onclick = () => {
    const p = plans.find((p) => p.anomaly);
    select(p.id);
    chart.scrollIntoView({
      block: "nearest",
      behavior: motion() ? "smooth" : "instant",
    });
    animate(
      $(".bar"),
      [
        { boxShadow: "0 0 0 0 transparent" },
        { boxShadow: "0 0 0 4px #e5484d", offset: 0.35 },
        { boxShadow: "0 0 0 1px transparent" },
      ],
      900,
    );
  };
  $("#apply").onclick = () => {
    const p = current(),
      v = state.drafts[p.id];
    if (v > state.balance) return;
    request = { id: p.id, value: v };
    $("#summary").textContent =
      p.name + " · 日预算 " + money(state.applied[p.id]) + " → " + money(v);
    confirmDialog.showModal();
  };
  $("#cancel").onclick = () => confirmDialog.close();
  confirmDialog.onclose = () => {
    request = null;
  };
  $("#confirm").onclick = () => {
    if (!request) return;
    state.applied[request.id] = request.value;
    confirmDialog.close();
    clearTimeout(toastTimer);
    $("#toast").textContent = "已提交（演示）";
    toastTimer = setTimeout(() => ($("#toast").textContent = ""), 2300);
  };
  $("#reset").onclick = () => location.reload();
  build();
  if (motion()) {
    const reveal = (selector, frames, delay, duration) =>
      entrance.push(
        animate($(selector), frames, {
          delay,
          duration,
          fill: "backwards",
          easing: "cubic-bezier(.16,1,.3,1)",
        }),
      );
    for (const [sel, delay, ms] of [
      ["h1 span", 180, 720],
      ["h1 span+span", 300, 760],
    ])
      reveal(
        sel,
        [
          { opacity: 0, transform: "translateY(20px)" },
          { opacity: 1, transform: "none" },
        ],
        delay,
        ms,
      );
    reveal(
      ".grid",
      [{ clipPath: "inset(0 100% 0 0)" }, { clipPath: "inset(0)" }],
      430,
      720,
    );
    reveal(
      "#accordion",
      [{ clipPath: "inset(0 0 100% 0)" }, { clipPath: "inset(0)" }],
      650,
      740,
    );
    for (const [s, d, ms] of [
      [".ghost", 720, 860],
      [".bar", 790, 900],
    ])
      reveal(
        s,
        [{ transform: "scaleY(0)" }, { transform: "scaleY(1)" }],
        d,
        ms,
      );
    for (const [s, d] of [
      [".cap", 1050],
      ["#caption", 1060],
      ["#roi", 1140],
    ])
      reveal(s, [{ opacity: 0 }, { opacity: 1 }], d, 350);
  }
  window.App = { state, select, setBudget: budget, forecast };
})();
