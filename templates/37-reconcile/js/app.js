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
  const m = REC_MOCK,
    state = {
      diffs: structuredClone(m.diffs),
      tasks: [],
      platform: "全部",
      selected: null,
      window: 1,
    };
  let timer;
  const remaining = () => state.diffs.filter((d) => !d.done);
  function match(id, task = false) {
    const d = state.diffs.find((x) => x.id === id);
    if (!d || d.done) return;
    d.done = true;
    if (task) state.tasks.push(d.ref);
    render();
  }
  function choose(ref) {
    state.selected = ref;
    render();
  }
  function render() {
    const rows = m.rows.platform.filter(
        (p) => state.platform === "全部" || p.plat === state.platform,
      ),
      n = remaining().length;
    $("title").textContent =
      "1,248 笔，" + (n ? "只剩 " + n + " 笔没对上。" : "全部对平 ✓");
    $("windows").innerHTML = ["平台结算单", "匹配连线", "银行流水"]
      .map(
        (s, i) =>
          '<div class="win ' +
          (i === state.window ? "active" : "") +
          '"><small>● ● ●　' +
          s +
          "</small>" +
          (i === 1
            ? '<svg viewBox="0 0 120 60">' +
              state.diffs
                .map(
                  (d, j) =>
                    '<path d="M4 ' +
                    (10 + j * 14) +
                    "Q55 40 115 " +
                    (12 + j * 14) +
                    '" fill="none" stroke="' +
                    (d.done ? "#2e9e5b" : "#e5484d") +
                    '" ' +
                    (d.done ? "" : 'stroke-dasharray="4 3"') +
                    "/>",
                )
                .join("") +
              '</svg><span class="bot">↖ 对账 Bot</span>'
            : "") +
          rows
            .map((p) => {
              const b = m.rows.bank.find((x) => x.match === p.id);
              return (
                '<button data-ref="' +
                p.id +
                '">' +
                (i === 2 ? b.id : p.id) +
                "　¥" +
                (i === 2 ? b.amount : p.amount) +
                "</button>"
              );
            })
            .join("") +
          "</div>",
      )
      .join("");
    const ref = state.selected,
      d = state.diffs.find((x) => x.ref === ref),
      p = m.rows.platform.find((x) => x.id === ref),
      b = m.rows.bank.find((x) => x.match === ref);
    $("detail").innerHTML = p
      ? "<b>" +
        p.id +
        " · " +
        (d && !d.done ? d.kind : "已匹配") +
        "</b><p>平台 ¥" +
        p.amount +
        " · 银行 ¥" +
        b.amount +
        " · 差额 ¥" +
        (p.amount - b.amount).toFixed(2) +
        "</p>" +
        (d && !d.done
          ? '<button class="primary" id="task">生成调账任务</button><button id="verify">标记已核实</button>'
          : "")
      : "";
    if ($("task")) {
      $("task").onclick = () => match(d.id, true);
      $("verify").onclick = () => match(d.id);
    }
    $("bars").innerHTML = Object.entries(m.byPlatform)
      .map(
        ([p, v]) =>
          '<span style="opacity:' +
          (state.platform === "全部" || p === state.platform ? 1 : 0.3) +
          '">¥' +
          v +
          '<i style="height:' +
          (12 + v / 4) +
          'px"></i>' +
          p +
          "</span>",
      )
      .join("");
    const q = $("query").value.toLowerCase();
    $("results").innerHTML =
      (q
        ? rows.filter((p) =>
            [
              p.id,
              p.amount,
              ...Object.values(m.rows.bank.find((b) => b.match === p.id)),
            ]
              .join(" ")
              .toLowerCase()
              .includes(q),
          )
        : rows.slice(0, 2)
      )
        .map(
          (p) =>
            '<button data-ref="' +
            p.id +
            '">#' +
            p.id +
            "　" +
            p.plat +
            "　¥" +
            p.amount +
            "</button>",
        )
        .join("") || "无匹配流水";
    buttons("[data-ref]", (el) => choose(el.dataset.ref));
    all("[data-plat]").forEach((b) =>
      b.setAttribute("aria-pressed", state.platform === b.dataset.plat),
    );
  }
  $("platforms").innerHTML = ["全部", ...m.platforms]
    .map((x) => '<button class="pill" data-plat="' + x + '">' + x + "</button>")
    .join("");
  buttons("[data-plat]", (b) => {
    state.platform = b.dataset.plat;
    state.selected = null;
    render();
  });
  $("mobileTabs").innerHTML = ["平台", "连线", "银行"]
    .map((x, i) => '<button data-w="' + i + '">' + x + "</button>")
    .join("");
  buttons("[data-w]", (b) => {
    state.window = +b.dataset.w;
    render();
  });
  $("hide").onclick = () => ($("toast").hidden = true);
  $("view").onclick = () =>
    choose(remaining()[0]?.ref || m.rows.platform[0].id);
  $("query").oninput = render;
  document.onkeydown = (e) => {
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
      e.preventDefault();
      $("query").focus();
    }
  };
  function play() {
    clearTimeout(timer);
    state.diffs = structuredClone(m.diffs);
    state.tasks = [];
    state.selected = null;
    render();
    timer = setTimeout(() => match("d1"), 1500);
  }
  $("replay").onclick = play;
  play();
  window.App = { state, match };
  $("reset").onclick = () => {
    location.reload();
  };
})();
