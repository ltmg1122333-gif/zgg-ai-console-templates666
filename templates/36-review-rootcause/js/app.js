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
    range: "30d",
    mood: 0,
    factor: "quality",
    actions: structuredClone(RC_MOCK.actions),
    generated: false,
  };
  function face(i) {
    return (
      '<svg viewBox="0 0 60 60"><g fill="none" stroke="white" stroke-width="2"><circle cx="30" cy="30" r="26"/><path d="M18 23h4m15 0h4M17 37Q30 ' +
      (56 - i * 8) +
      ' 43 37"/></g></svg>'
    );
  }
  function render(pin) {
    const d = RC_MOCK.ranges[state.range];
    $("headline").textContent =
      "近 " + parseInt(state.range) + " 天 · " + fmt(d.total) + " 条评价";
    all("[data-range]").forEach((b) =>
      b.setAttribute("aria-pressed", b.dataset.range === state.range),
    );
    $("faces").innerHTML = d.moods
      .map(
        (v, i) =>
          '<button data-m="' +
          i +
          '" aria-label="' +
          ["满意", "愉快", "中立", "失望", "不满"][i] +
          '" aria-pressed="' +
          (state.mood === i) +
          '">' +
          face(i) +
          (state.mood === i ? Math.round(v * 100) + "%" : "") +
          "</button>",
      )
      .join("");
    buttons("[data-m]", (b) => {
      state.mood = +b.dataset.m;
      render();
    });
    num($("rating"), d.rating, (n) => n.toFixed(1) + " ★");
    $("samples").innerHTML =
      "<p>" +
      d.samples[state.mood] +
      "</p><p>" +
      Math.round(d.total * d.moods[state.mood]) +
      " 条同档评价" +
      (d.total * d.moods[state.mood] < 50 ? " · 样本不足" : "") +
      "</p>";
    $("factors").innerHTML = d.factors
      .map(
        (f) =>
          '<button class="factor" data-f="' +
          f.id +
          '" aria-pressed="' +
          (state.factor === f.id) +
          '">' +
          f.name +
          '<strong style="color:' +
          (f.impact > 0 ? "#cbd89e" : "#f5b5b6") +
          '">' +
          (f.impact > 0 ? "+" : "") +
          Math.round(f.impact * 100) +
          '%</strong><svg viewBox="0 0 100 30"><polyline points="' +
          f.spark.map((n, i) => i * 16 + "," + (30 - n * 2)).join(" ") +
          '" stroke="currentColor" fill="none"/></svg></button>',
      )
      .join("");
    buttons("[data-f]", (b) => {
      state.factor = b.dataset.f;
      render(true);
    });
    $("cloud").innerHTML = d.factors
      .find((f) => f.id === state.factor)
      .words.map(
        ([w, n]) =>
          '<span title="评价提及：' +
          w +
          '" style="font-size:' +
          (12 + n * 0.38) +
          'px">' +
          w +
          "</span>",
      )
      .join("");
    state.actions.sort(
      (a, b) =>
        (pin ? (b.factor === state.factor) - (a.factor === state.factor) : 0) ||
        b.priority - a.priority,
    );
    $("actions").innerHTML = state.actions
      .map(
        (a) =>
          '<div class="action"><b>' +
          a.title +
          '</b><div class="row"><span class="energy">' +
          "▰".repeat(a.priority) +
          "▱".repeat(5 - a.priority) +
          "</span>" +
          [-1, 1]
            .map(
              (k) =>
                '<button data-a="' +
                a.id +
                '" data-k="' +
                k +
                '" ' +
                (a.priority + k < 1 || a.priority + k > 5 ? "disabled" : "") +
                ">" +
                (k > 0 ? "+" : "−") +
                "</button>",
            )
            .join("") +
          "</div></div>",
      )
      .join("");
    buttons("[data-a]", (b) => {
      state.actions.find((a) => a.id === b.dataset.a).priority += +b.dataset.k;
      state.generated = false;
      render();
    });
    $("generate").disabled = state.generated;
  }
  buttons("[data-range]", (b) => {
    state.range = b.dataset.range;
    render();
  });
  $("generate").onclick = () => {
    state.generated = true;
    render();
    note("已生成 " + state.actions.length + " 个改进任务，指派给产品组");
  };
  const panes = all(".panes>.panel");
  function tone(i) {
    document.body.style.setProperty(
      "--tone",
      ["#4c5930", "#4a3968", "#7f7160"][i],
    );
  }
  panes.forEach((p, i) => (p.onpointerenter = () => tone(i)));
  $("pages").innerHTML = panes
    .map(
      (p, i) =>
        '<button data-p="' +
        i +
        '">' +
        ["情绪", "因素", "行动"][i] +
        "</button>",
    )
    .join("");
  buttons("[data-p]", (b) =>
    panes[b.dataset.p].scrollIntoView({
      block: "nearest",
      inline: "start",
      behavior: motion ? "smooth" : "instant",
    }),
  );
  $("panes").onscroll = () =>
    tone(
      Math.min(
        2,
        Math.round($("panes").scrollLeft / (panes[0].offsetWidth + 16)),
      ),
    );
  render();
  window.App = { state };
  $("reset").onclick = () => {
    location.reload();
  };
})();
