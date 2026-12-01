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
  const m = NEXUS_MOCK,
    state = {
      triggers: Object.fromEntries(
        structuredClone(m.triggers).map((t) => [t.id, t]),
      ),
      runs: structuredClone(m.runs),
      running: {},
    };
  const outs = m.outputs;
  const outName = (id) => outs.find((o) => o.id === id)?.name || id;
  let frame = 0;
  function draw(now) {
    const can = $("ribbons"),
      w = can.clientWidth,
      h = can.clientHeight,
      dpr = Math.min(2, devicePixelRatio);
    if (
      can.width !== Math.round(w * dpr) ||
      can.height !== Math.round(h * dpr)
    ) {
      can.width = Math.round(w * dpr);
      can.height = Math.round(h * dpr);
    }
    const ctx = can.getContext("2d");
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, w, h);
    const list = Object.values(state.triggers),
      cx = w * 0.5,
      cy = h * 0.46;
    function curve(x, y, x1, y1, x2, y2, x3, y3, color, width, particle) {
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.bezierCurveTo(x1, y1, x2, y2, x3, y3);
      ctx.strokeStyle = color;
      ctx.lineWidth = width;
      ctx.stroke();
      if (!particle) return;
      ctx.strokeStyle = "#ffffffbb";
      ctx.lineWidth = 1;
      ctx.stroke();
      let t = (now / 2300) % 1,
        u = 1 - t;
      ctx.beginPath();
      ctx.arc(
        u ** 3 * x + 3 * u * u * t * x1 + 3 * u * t * t * x2 + t ** 3 * x3,
        u ** 3 * y + 3 * u * u * t * y1 + 3 * u * t * t * y2 + t ** 3 * y3,
        particle,
        0,
        7,
      );
      ctx.fillStyle = "white";
      ctx.fill();
    }
    list.forEach((t, i) => {
      const y = ((i + 0.5) * h) / list.length;
      curve(
        0,
        y,
        w * 0.28,
        y,
        w * 0.32,
        cy,
        cx,
        cy,
        t.on ? "#ff8c3dc9" : "#e6ddd5",
        t.on ? 21 : 6,
        t.on && motion ? (state.running[t.id] ? 6 : 2) : 0,
      );
    });
    outs.forEach((o, i) => {
      const y = ((i + 0.5) * h) / 4,
        active = list.some((t) => t.on && t.route.includes(o.id));
      curve(
        cx,
        cy,
        w * 0.72,
        cy,
        w * 0.72,
        y,
        w,
        y,
        active ? "#ffae68ba" : "#e6ddd5",
        active ? 19 : 6,
        active && motion ? 2 : 0,
      );
    });
    if (motion && !document.hidden) frame = requestAnimationFrame(draw);
  }
  function redraw() {
    cancelAnimationFrame(frame);
    draw(performance.now());
  }
  new ResizeObserver(redraw).observe($("scene"));
  document.addEventListener("visibilitychange", redraw);
  function render() {
    const ts = Object.values(state.triggers);
    $("active").textContent =
      "活跃自动化 " + ts.filter((t) => t.on).length + " / " + ts.length;
    $("triggers").innerHTML = ts
      .map(
        (t) =>
          '<div class="tr"><div class="row"><b>' +
          esc(t.name) +
          '</b><button class="switch" data-t="' +
          t.id +
          '" aria-pressed="' +
          t.on +
          '">' +
          (t.on ? "开启" : "关闭") +
          '</button></div><button class="sim" data-s="' +
          t.id +
          '" ' +
          (!t.on || state.running[t.id] ? "disabled" : "") +
          ">" +
          (state.running[t.id] ? "执行中…" : "▷ 模拟一次") +
          "</button></div>",
      )
      .join("");
    buttons("[data-t]", (b) => {
      const t = state.triggers[b.dataset.t];
      t.on = !t.on;
      render();
    });
    buttons("[data-s]", (b) => simulate(b.dataset.s));
    $("outputs").innerHTML = outs
      .map(
        (o) =>
          '<span class="' +
          (ts.some((t) => state.running[t.id] && t.route.includes(o.id))
            ? "on"
            : "") +
          '">' +
          o.name +
          "</span>",
      )
      .join("");
    const total = m.stats.runs24h + state.runs.length - 8;
    $("runs").textContent = total;
    $("success").textContent =
      (
        ((total - 1 - state.runs.filter((r) => !r.ok).length) / total) *
        100
      ).toFixed(1) + "% 成功";
    $("log").innerHTML = state.runs
      .map(
        (r, i) =>
          '<button class="item" data-run="' +
          i +
          '"><small>' +
          r.t +
          "</small>" +
          esc(state.triggers[r.trigger].name) +
          " → " +
          outName(r.out) +
          " " +
          (r.ok ? "✓" : "⚠") +
          "</button>",
      )
      .join("");
    buttons("[data-run]", (b) => {
      const r = state.runs[+b.dataset.run];
      show(
        "<h2>运行详情</h2><p>" +
          esc(state.triggers[r.trigger].name) +
          " → " +
          outName(r.out) +
          "</p>" +
          (r.ok
            ? "本地流程执行成功。"
            : '<p>规则校验未通过，已转人工复核。</p><button id="retry" class="primary">重试</button>'),
      );
      if ($("retry"))
        $("retry").onclick = () => {
          r.ok = true;
          $("dialog").close();
          render();
        };
    });
    redraw();
  }
  function simulate(id) {
    const t = state.triggers[id];
    if (!t?.on || state.running[id]) return;
    state.running[id] = true;
    render();
    setTimeout(() => {
      delete state.running[id];
      state.runs.unshift({
        t: new Date().toLocaleTimeString("zh-CN", {
          hour: "2-digit",
          minute: "2-digit",
        }),
        trigger: id,
        out: t.route.find((o) => o.startsWith("out-")),
        ok: true,
      });
      render();
    }, 1300);
  }
  function wizard() {
    let step = 0,
      selected = [[], [], []];
    const options = [
      m.triggers.map((t) => t.name),
      m.capabilities,
      outs.map((o) => o.name),
    ];
    function page() {
      show(
        "<small>流程编排　" +
          (step + 1) +
          " / 3</small><h2>" +
          ["选择触发事件", "选择 AI 动作", "选择输出"][step] +
          '</h2><div class="wizard">' +
          options[step]
            .map(
              (x, i) =>
                '<button class="pill" data-opt="' +
                i +
                '" aria-pressed="' +
                selected[step].includes(i) +
                '">' +
                x +
                "</button>",
            )
            .join("") +
          '</div><button id="prev" ' +
          (!step ? "disabled" : "") +
          '>上一步</button><button class="primary" id="next" ' +
          (!selected[step].length ? "disabled" : "") +
          ">" +
          (step === 2 ? "启用流程" : "下一步") +
          "</button>",
      );
      buttons("[data-opt]", (b) => {
        const i = +b.dataset.opt;
        selected[step] = selected[step].includes(i)
          ? selected[step].filter((n) => n !== i)
          : [...selected[step], i];
        page();
      });
      $("prev").onclick = () => {
        step--;
        page();
      };
      $("next").onclick = () => {
        if (step < 2) {
          step++;
          page();
          return;
        }
        const id = "tr" + (Object.keys(state.triggers).length + 1);
        state.triggers[id] = {
          id,
          name: selected[0].map((i) => options[0][i]).join(" / "),
          on: true,
          route: [
            ...selected[1].map((i) => options[1][i]),
            ...selected[2].map((i) => outs[i].id),
          ],
        };
        $("dialog").close();
        render();
        note("新自动化已上线");
      };
    }
    page();
  }
  $("bars").innerHTML = m.stats.hourly
    .map((v) => '<i style="height:' + v * 6 + '%"></i>')
    .join("");
  $("automate").onclick = $("add").onclick = wizard;
  render();
  window.App = { state, simulate };
  $("reset").onclick = () => {
    location.reload();
  };
})();
