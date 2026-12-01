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
  const m = WH_MOCK,
    state = { zone: "C", bin: "C-12-03", replenish: 0, path: false };
  function pick(id) {
    state.bin = id;
    state.replenish = 0;
    state.path = false;
    render();
  }
  function setReplenish(n) {
    state.replenish = Math.min(1200, Math.max(0, Math.round(n / 20) * 20));
    render();
  }
  function render() {
    const bins = m.bins[state.zone],
      b = bins.find((x) => x.id === state.bin),
      near = [...bins]
        .filter((x) => x !== b)
        .sort(
          (a, c) =>
            Math.abs(a.r - b.r) +
            Math.abs(a.c - b.c) -
            Math.abs(c.r - b.r) -
            Math.abs(c.c - b.c),
        );
    let rem = state.replenish;
    const alloc = {};
    for (const x of [b, ...near]) {
      if (!rem) break;
      alloc[x.id] = Math.min(rem, x.cap - x.qty);
      rem -= alloc[x.id];
    }
    const pos = (x) => [67 + (x.c - 1) * 44, 65 + (x.r - 1) * 42];
    const [bx, by] = pos(b);
    let drawing =
      '<defs><marker id="arrow" markerWidth="6" markerHeight="6" refX="5" refY="3" orient="auto"><path d="M0 0L6 3 0 6" fill="#ffc16a"/></marker></defs><rect x="34" y="40" width="927" height="548" rx="13" fill="#12233c" stroke="#96acca"/>';
    for (const x of bins) {
      let [a, y] = pos(x),
        ratio = (x.qty + (alloc[x.id] || 0)) / x.cap;
      drawing +=
        '<rect data-bin="' +
        x.id +
        '" x="' +
        a +
        '" y="' +
        y +
        '" width="36" height="22" rx="3" fill="' +
        (ratio > 0.9 ? "#f2a33a" : "hsl(215 72% " + (17 + ratio * 39) + "%)") +
        '" stroke="' +
        (x === b ? "white" : x.sku === b.sku ? "#6993cf" : "#283b54") +
        '" stroke-width="' +
        (x === b ? 3 : 1) +
        '"><title>' +
        x.id +
        " · " +
        Math.round(ratio * 100) +
        "%</title></rect>";
      if (alloc[x.id] && x !== b)
        drawing +=
          '<path class="secondary" d="M' +
          (bx + 16) +
          " " +
          (by + 10) +
          "L" +
          (a + 16) +
          " " +
          (y + 10) +
          '" stroke="#ffc16a" marker-end="url(#arrow)"/>';
    }
    if (state.path)
      drawing +=
        '<path id="pickPath" d="M20 600H50V' +
        (by + 31) +
        "H" +
        (bx + 18) +
        "V" +
        (by + 18) +
        '" fill="none" stroke="white" stroke-width="3"/>';
    drawing +=
      '<text x="25" y="621" fill="white">入口 →</text><text x="880" y="621" fill="white">出口 ↗</text>';
    if (state.zone === "COLD")
      drawing += '<text x="75" y="62" fill="#ff9c85">❄ 温度预警</text>';
    $("floor").innerHTML = drawing;
    buttons("[data-bin]", (el) => pick(el.dataset.bin));
    all("[data-bin]").forEach((el, i) => {
      el.setAttribute("role", "button");
      el.setAttribute("aria-label", el.dataset.bin);
      el.setAttribute("tabindex", el.dataset.bin === state.bin ? "0" : "-1");
      el.onkeydown = (e) => {
        const delta = {
          ArrowLeft: -1,
          ArrowRight: 1,
          ArrowUp: -20,
          ArrowDown: 20,
        }[e.key];
        if (delta || e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          const id = bins[Math.max(0, Math.min(239, i + (delta || 0)))].id;
          pick(id);
          document.querySelector('[data-bin="' + id + '"]').focus();
        }
      };
    });
    $("mini").innerHTML = m.zones
      .map(
        (z, i) =>
          '<rect x="' +
          (6 + 30 * i) +
          '" y="14" width="23" height="62" fill="' +
          (z === state.zone ? "#6ea2ee" : "none") +
          '" stroke="white"/>',
      )
      .join("");
    $("bin").textContent = b.id;
    $("sku").textContent = m.sku[b.sku].name;
    $("qty").textContent = b.qty + " / " + b.cap;
    $("amount").value = state.replenish;
    $("add").textContent = state.replenish + " 件";
    $("forecast").textContent =
      "预计占用 " +
      Math.round(((b.qty + (alloc[b.id] || 0)) / b.cap) * 100) +
      "%" +
      (Object.keys(alloc).length > 1 ? " · 超量已分流" : "");
    $("summary").textContent =
      "240 个库位 · 占用 " +
      Math.round(bins.reduce((n, x) => n + x.qty, 0) / 960) +
      "%";
    $("order").disabled = !state.replenish;
    $("similar").innerHTML = near
      .filter((x) => x.sku === b.sku)
      .slice(0, 3)
      .map(
        (x) =>
          '<button class="item" data-s="' +
          x.id +
          '">' +
          x.id +
          "　" +
          x.qty +
          " 件</button>",
      )
      .join("");
    buttons("[data-s]", (e) => pick(e.dataset.s));
    all("[data-zone]").forEach((el) =>
      el.setAttribute("aria-pressed", el.dataset.zone === state.zone),
    );
  }
  $("zones").innerHTML = m.zones
    .map(
      (z, i) =>
        '<button class="pill" data-zone="' +
        z +
        '">' +
        ["A 区", "B 区", "C 区", "冷库", "退货区"][i] +
        "</button>",
    )
    .join("");
  buttons("[data-zone]", (e) => {
    state.zone = e.dataset.zone;
    pick(state.zone + "-12-03");
  });
  $("amount").oninput = (e) => setReplenish(+e.target.value);
  $("path").onclick = () => {
    state.path = true;
    render();
    note("已规划入口至 " + state.bin + " 的拣货路径");
  };
  $("order").onclick = () =>
    note("已生成 RP-1203 · " + state.bin + " · " + state.replenish + " 件");
  $("zoom").onclick = () => {
    const on = document.querySelector(".scroll").classList.toggle("zoom");
    $("zoom").textContent = on ? "还原平面" : "放大平面";
  };
  render();
  window.App = { state, setReplenish, pick };
  $("reset").onclick = () => {
    location.reload();
  };
})();
