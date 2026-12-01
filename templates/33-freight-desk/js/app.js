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
  const m = FREIGHT_MOCK,
    state = {
      mode: "sea",
      channel: "sea",
      battery: false,
      magnet: false,
      docs: {},
      booking: null,
    };
  $("fields").innerHTML =
    [
      ["origin", "起运地", m.origins],
      ["dest", "目的仓", m.dests],
    ]
      .map(
        ([id, label, items]) =>
          "<label>" +
          label +
          '<select id="' +
          id +
          '">' +
          items.map((x) => "<option>" + x + "</option>").join("") +
          "</select></label>",
      )
      .join("") +
    [
      ["boxes", "箱数", 20],
      ["kg", "单箱重量 kg", 16],
      ["vol", "单箱体积 m³", 0.12],
    ]
      .map(
        ([id, n, v]) =>
          "<label>" +
          n +
          '<input id="' +
          id +
          '" type="number" min=".001" step="' +
          (id === "boxes" ? 1 : ".001") +
          '" value="' +
          v +
          '"></label>',
      )
      .join("");
  function render() {
    const mode = m.channels.find((c) => c.id === state.mode),
      actual = +$("boxes").value * +$("kg").value,
      volume = (+$("boxes").value * +$("vol").value * 1e6) / m.volDivisor;
    state.weight = Math.max(actual, volume);
    const valid =
      [$("boxes"), $("kg"), $("vol")].every((el) => +el.value > 0) &&
      Number.isInteger(+$("boxes").value);
    $("weight").textContent =
      "实重 " +
      fmt(actual) +
      " kg · 体积重 " +
      fmt(volume) +
      " kg → 计费 " +
      fmt(state.weight) +
      " kg" +
      (volume > actual * 1.5 ? " · 抛货，建议走海运" : "");
    $("route").textContent = $("origin").value + " → " + $("dest").value;
    $("mode").textContent = mode.mode;
    $("rate").textContent = mode.days.join("–") + " 天　¥" + mode.perKg + "/kg";
    const path = "M45 150 Q300 " + (mode.id === "air" ? -100 : 25) + " 550 80";
    $("ocean").innerHTML =
      '<path d="M0 145l80-62 84 14 63-66 73 54 88-25 74 23 54-38 84 35v100H0" fill="#ffffff39"/><path d="' +
      path +
      '" fill="none" stroke="#ffda00" stroke-width="4"/><circle r="7" fill="#002a35">' +
      (motion
        ? '<animateMotion path="' +
          path +
          '" dur="5s" repeatCount="indefinite"/>'
        : "") +
      "</circle>";
    const sorted = [...m.channels].sort((a, b) => a.perKg - b.perKg),
      eligible = sorted.filter((c) => !state.battery || c.battery);
    if (!eligible.some((c) => c.id === state.channel))
      state.channel = eligible[0].id;
    const fast = [...eligible].sort((a, b) => a.days[0] - b.days[0])[0];
    $("quotes").innerHTML = sorted
      .map(
        (c) =>
          '<button class="quote" data-q="' +
          c.id +
          '" aria-pressed="' +
          (state.channel === c.id) +
          '" ' +
          (!eligible.includes(c) ? "disabled" : "") +
          "><strong>" +
          c.name +
          " " +
          (c === eligible[0] ? "· 最省" : c === fast ? "· 最快" : "") +
          "</strong><span>" +
          c.days.join("–") +
          " 天 · ¥" +
          c.perKg +
          '/kg<i style="width:' +
          c.days[1] * 2 +
          '%"></i></span><b>¥' +
          fmt(c.perKg * state.weight) +
          "</b>" +
          (!eligible.includes(c) ? "该渠道不收带电货" : "") +
          "</button>",
      )
      .join("");
    buttons("[data-q]", (b) => {
      state.channel = b.dataset.q;
      refresh();
    });
    const needed = [
      ...(state.battery ? ["MSDS"] : []),
      ...(state.magnet ? ["磁检证明"] : []),
    ];
    $("docs").innerHTML =
      "HS 编码 ✓　申报品名 ✓ " +
      needed
        .map(
          (d) =>
            '<button class="pill" data-doc="' +
            d +
            '">' +
            d +
            (state.docs[d] ? " ✓" : " · 模拟上传") +
            "</button>",
        )
        .join("");
    buttons("[data-doc]", (b) => {
      state.docs[b.dataset.doc] = true;
      refresh();
    });
    $("book").disabled =
      !!state.booking || !valid || needed.some((d) => !state.docs[d]);
    const selected = m.channels.find((c) => c.id === state.channel);
    $("summary").textContent = state.booking
      ? "已订舱 " + state.booking.id
      : !valid
        ? "请填写有效货量"
        : selected.name + " · ¥" + fmt(selected.perKg * state.weight);
    for (const k of ["battery", "magnet"])
      $(k).setAttribute("aria-pressed", state[k]);
    all("[data-mode]").forEach((b) =>
      b.setAttribute("aria-pressed", b.dataset.mode === state.mode),
    );
  }
  function refresh() {
    state.booking = null;
    render();
  }
  $("modes").innerHTML = m.channels
    .map(
      (c) =>
        '<button class="pill" data-mode="' + c.id + '">' + c.mode + "</button>",
    )
    .join("");
  buttons("[data-mode]", (b) => {
    state.mode = b.dataset.mode;
    render();
  });
  all("#fields input,#fields select").forEach((e) => (e.oninput = refresh));
  for (const k of ["battery", "magnet"])
    $(k).onclick = () => {
      state[k] = !state[k];
      refresh();
    };
  $("book").onclick = () => {
    state.booking = {
      id: "FD-260112",
      weight: state.weight,
      channel: state.channel,
    };
    render();
    note("本地订舱单已生成");
  };
  render();
  window.App = { state };
  $("reset").onclick = () => {
    location.reload();
  };
})();
