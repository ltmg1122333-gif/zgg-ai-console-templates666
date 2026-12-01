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
  const m = FORECAST_MOCK,
    state = { sku: m.skus[0].id, safety: m.safety };
  let max = 1500;
  function render() {
    const p = m.skus.find((x) => x.id === state.sku);
    max = Math.max(1500, ...p.band[1]);
    const y = (v) => 210 - (v / max) * 185,
      coords = (vs) => vs.map((v, i) => [20 + i * 158, y(v)].join(" ")),
      line = "M" + coords(p.weeks).join(" L");
    state.days = Math.max(0, Math.ceil((p.stock - state.safety) / p.daily));
    num($("days"), state.days, (n) => Math.round(n) + " 天后");
    $("explain").textContent =
      "日均售出 " +
      p.daily +
      " 件 · 当前库存可供 " +
      Math.floor(p.stock / p.daily) +
      " 天。";
    $("warning").textContent =
      p.stock === 0 ? "已缺货 2 天 · 在途 600 预计 3 天到" : "";
    $("code").textContent = p.id;
    $("name").textContent = p.name;
    num($("stock"), p.stock);
    $("metrics").textContent =
      "在途 " +
      p.inbound +
      " · 建议补货 " +
      fmt(Math.max(0, state.safety + p.daily * 14 - p.stock - p.inbound)) +
      " 件";
    $("weeks").innerHTML = p.weeks
      .map(
        (v, i) =>
          "<div><small>第 " +
          (i + 1) +
          " 周</small><b>" +
          v +
          "</b><small>" +
          (v === 0 ? "✕ 缺货" : v < state.safety ? "◩ 偏低" : "▣ 充足") +
          "</small></div>",
      )
      .join("");
    $("plot").innerHTML =
      '<defs><linearGradient id="fill" x2="0" y2="1"><stop stop-color="white" stop-opacity=".45"/><stop offset="1" stop-color="white" stop-opacity="0"/></linearGradient><clipPath id="wipe"><rect class="reveal" width="835" height="230"/></clipPath></defs><path d="M' +
      coords(p.band[0]).join(" L") +
      " L" +
      coords(p.band[1]).reverse().join(" L") +
      'Z" fill="#ffffff16"/><path clip-path="url(#wipe)" d="' +
      line +
      'V230H20Z" fill="url(#fill)"/><path class="trace" pathLength="1" d="' +
      line +
      '" stroke="white" stroke-width="3" fill="none"/><path d="M0 ' +
      y(state.safety) +
      'h835" stroke="#ffd27a" stroke-dasharray="5 4"/>';
    $("knob").textContent = "安全库存 " + state.safety;
    $("knob").style.top = Math.max(0, (y(state.safety) / 230) * 100 - 8) + "%";
    $("safety").value = state.safety;
    $("others").innerHTML = m.skus
      .filter((x) => x.id !== p.id)
      .map(
        (x) =>
          '<button class="item" data-sku="' +
          x.id +
          '">' +
          x.id +
          " · " +
          x.name +
          "<b>" +
          x.stock +
          "</b></button>",
      )
      .join("");
    buttons("[data-sku]", (b) => select(b.dataset.sku));
  }
  function select(id) {
    state.sku = id;
    render();
  }
  function setSafety(v) {
    if (!Number.isFinite(v)) return;
    state.safety = Math.max(0, Math.min(1500, Math.round(v)));
    render();
  }
  $("safety").oninput = (e) => setSafety(+e.target.value);
  $("knob").onpointerdown = (e) => $("knob").setPointerCapture(e.pointerId);
  $("knob").onpointermove = (e) => {
    if (!$("knob").hasPointerCapture(e.pointerId)) return;
    const r = $("plot").getBoundingClientRect();
    setSafety(((210 - ((e.clientY - r.top) / r.height) * 230) * max) / 185);
  };
  $("knob").onclick = () => $("safety").focus();
  render();
  window.App = { state, select, setSafety };
  $("reset").onclick = () => {
    location.reload();
  };
})();
