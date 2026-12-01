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
  const state = { month: "2026-11", marks: [], sim: false };
  let timers = [];
  const m = () => PNL_MOCK.months[state.month];
  function render() {
    const d = m();
    num($("profit"), d.net, (n) => "¥ " + fmt(n));
    $("delta").textContent =
      "较上月 " + ((d.net / d.prevNet - 1) * 100).toFixed(1) + "%";
    $("simulation").textContent = state.sim
      ? "模拟净利 ¥" + fmt(d.net - d.waterfall[2][1] * 0.2)
      : "";
    let pct = 0;
    $("donut").style.background =
      "conic-gradient(" +
      d.mix
        .map(([s, v], i) => {
          const old = pct;
          pct += v * 100;
          return (
            ["#d2dc4f", "#5f9c6c", "#8fce9d", "#d2d9c6"][i] +
            " " +
            old +
            "% " +
            pct +
            "%"
          );
        })
        .join(",") +
      ")";
    $("legend").textContent = d.mix
      .map(([s, v]) => s + " " + Math.round(v * 100) + "%")
      .join(" · ");
    let sum = 0;
    $("water").innerHTML =
      [...d.waterfall, ["净利", d.net]]
        .map(([s, v], i) => {
          const before = i === 6 ? 0 : sum,
            after = i === 6 ? d.net : sum + v;
          sum = after;
          const top = 120 - (Math.max(before, after) / d.revenue) * 105,
            h = (Math.abs(v) / d.revenue) * 105;
          return (
            '<rect x="' +
            (i * 34 + 3) +
            '" y="' +
            top +
            '" width="23" height="' +
            h +
            '" fill="' +
            (i === 6 ? "#d2dc4f" : i ? "#afbab0" : "#8fce9d") +
            '"><title>' +
            s +
            " ¥" +
            fmt(v) +
            "</title></rect>" +
            (i < 6
              ? '<path d="M' +
                (i * 34 + 26) +
                " " +
                (120 - (after / d.revenue) * 105) +
                'h11" stroke="#fff8" stroke-dasharray="2"/>'
              : "")
          );
        })
        .join("") +
      (state.sim
        ? '<rect class="ghost" x="206" y="' +
          (120 - ((d.net - d.waterfall[2][1] * 0.2) / d.revenue) * 105) +
          '" width="25" height="28"/>'
        : "");
    $("waterKey").textContent = "收入 → 商品、广告、物流、佣金、退款 → 净利";
    const pts = d.cash.map((v, i) => [5 + i * 38, 170 - v]);
    $("line").innerHTML =
      '<path d="M' +
      pts.map((p) => p.join(" ")).join(" L") +
      'V132H5Z" fill="#8fce9d22"/><polyline points="' +
      pts.join(" ") +
      '" fill="none" stroke="#8fce9d" stroke-width="3"/><circle cx="233" cy="' +
      pts[6][1] +
      '" r="5" fill="#8fce9d"/>';
    $("fees").innerHTML = d.fees
      .map(
        ([n, v]) =>
          '<div class="fee">' +
          n +
          " · ¥" +
          fmt(v) +
          '<i style="width:' +
          (v / d.fees[0][1]) * 100 +
          '%"></i></div>',
      )
      .join("");
    all("[data-month]").forEach((b) =>
      b.setAttribute("aria-pressed", b.dataset.month === state.month),
    );
  }
  const wires = document.createElementNS("http://www.w3.org/2000/svg", "svg");
  wires.classList.add("wires");
  document.body.append(wires);
  function connect() {
    wires.replaceChildren();
    if (innerWidth <= 700) return;
    all(".mark").forEach((b, i) => {
      const a = b.getBoundingClientRect(),
        p = $("reason" + i)?.getBoundingClientRect();
      if (!p) return;
      const x = a.left + a.width / 2 + scrollX,
        y = a.top + scrollY,
        tx = p.left + scrollX,
        ty = p.bottom + scrollY;
      const l = document.createElementNS(wires.namespaceURI, "path");
      l.setAttribute(
        "d",
        "M" + x + " " + y + " Q" + x + " " + ty + " " + tx + " " + ty,
      );
      l.setAttribute("pathLength", 1);
      wires.append(l);
    });
  }
  window.addEventListener("resize", connect);
  function clear() {
    wires.replaceChildren();
    timers.forEach(clearTimeout);
    timers = [];
    all(".mark").forEach((b) => b.remove());
    state.marks = [];
  }
  function ask(text) {
    clear();
    const d = m(),
      lines = [
        "广告费用 ¥" +
          fmt(-d.waterfall[2][1]) +
          "，占收入 " +
          ((-d.waterfall[2][1] / d.revenue) * 100).toFixed(1) +
          "%。",
        "拼多多贡献 " + Math.round(d.mix[2][1] * 100) + "% 的收入。",
        "七周现金流低点在第 " +
          (d.cash.indexOf(Math.min(...d.cash)) + 1) +
          " 周。",
      ];
    $("answer").textContent = "分析中…";
    timers.push(
      setTimeout(() => {
        $("answer").innerHTML = "<b>" + esc(text) + "</b>";
        lines.forEach((line, i) =>
          timers.push(
            setTimeout(() => {
              const p = document.createElement("p");
              p.id = "reason" + i;
              p.textContent = i + 1 + " · " + line;
              $("answer").append(p);
              const b = document.createElement("button");
              b.className = "mark";
              b.textContent = ["①", "②", "③"][i];
              b.onclick = () => {
                open();
                p.scrollIntoView({ block: "nearest" });
                all("#answer p").forEach((x) =>
                  x.classList.toggle("active", x === p),
                );
              };
              $(["waterfall", "mix", "cash"][i]).append(b);
              state.marks.push(i);
              connect();
            }, i * 190),
          ),
        );
      }, 800),
    );
  }
  function open() {
    $("assistant").classList.add("open");
  }
  $("ask").onclick = () => ask("本月利润为什么变化？");
  $("what").onclick = () => {
    state.sim = true;
    render();
    ask("如果广告降 20%？");
  };
  $("question").onsubmit = (e) => {
    e.preventDefault();
    if ($("prompt").value.trim()) ask($("prompt").value);
  };
  buttons("[data-month]", (b) => {
    clear();
    state.month = b.dataset.month;
    state.sim = false;
    $("answer").textContent = "已切换月份，请选择问题。";
    render();
  });
  $("open").onclick = open;
  $("shut").onclick = () => $("assistant").classList.remove("open");
  $("export").onclick = () => {
    note("报告已就绪，可在打印窗口另存为 PDF");
    window.print();
  };
  render();
  window.App = { state, ask };
  $("reset").onclick = () => {
    location.reload();
  };
})();
