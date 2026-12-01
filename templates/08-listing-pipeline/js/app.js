(() => {
  "use strict";
  const data = window.PIPE_MOCK,
    $ = (s) => document.querySelector(s),
    all = (s) => [...document.querySelectorAll(s)],
    reduced = matchMedia("(prefers-reduced-motion: reduce)"),
    mobile = matchMedia("(max-width:760px)"),
    tablet = matchMedia("(min-width:761px) and (max-width:1279px)");
  const ns = "http://www.w3.org/2000/svg",
    stage = $("#stage"),
    dialog = $("dialog"),
    ids = data.platforms.map((p) => p.id),
    fieldKeys = ["title", "ratio", "price", "attr", "size", "cert"];
  const state = {
    published: [],
    platforms: {},
    station: null,
    phase: "idle",
    paused: false,
    sku: null,
    markup: data.markup,
  };
  const leg = data.stationMs + data.travelMs,
    splitTime = 5 * leg,
    endTime = splitTime + 900;
  let elapsed = 0,
    last = 0,
    currentStep = -1,
    geometry,
    lines = [],
    dust = [],
    clones = [],
    ruleAnchor,
    toastTimer,
    fixStart,
    fixId,
    celebrate = 0,
    flightStart = 0,
    lang,
    ratios;
  const product = () => data.skus.find((s) => s.id === state.sku);
  const issue = () => product().issues[0];
  const iconPaths = [
    "M12 3v13m-6-6 6 6 6-6M4 17v4h16v-4",
    "M2 6h12M8 3v3m-4 2c1 5 4 7 9 9m-2-10c-1 4-4 7-9 10m11 3 5-12 5 12m-8-4h6",
    "M3 3h9l9 9-9 9-9-9z M8 8h.1",
    "M6 2v16h16M2 6h16v16",
    "M12 2 4 5v6c0 5 4 9 8 11 4-2 8-6 8-11V5z M8 12l3 3 5-6",
  ];
  function svg(mark) {
    return '<svg viewBox="0 0 160 120" aria-hidden="true">' + mark + "</svg>";
  }
  function artwork() {
    const dark = "#302f3c",
      silver = "#a7a8ad";
    let shapes;
    if (state.sku === "LM-BL-01")
      shapes =
        '<path d="M64 84c0-16-18-20-18-43a34 34 0 0 1 68 0c0 23-18 27-18 43Z" fill="#eed6a8" stroke="#665844" stroke-width="3"/><path d="m70 43 10 39 11-39" fill="none" stroke="#fff9ce" stroke-width="3"/><rect x="64" y="83" width="32" height="20" rx="5" fill="#676671"/><path d="m65 91 30-4m-30 11 30-4" stroke="#d5d2d1" stroke-width="3"/>';
    else
      shapes =
        '<ellipse cx="79" cy="106" rx="40" ry="4" fill="#222237" opacity=".16"/><path d="M53 101h42q9 0 11 6H45q1-4 8-6" fill="' +
        dark +
        '"/><path d="m74 101-15-50 38-23" fill="none" stroke="' +
        dark +
        '" stroke-width="8" stroke-linejoin="round"/><path d="m73 98-14-47 38-23" fill="none" stroke="' +
        silver +
        '" stroke-width="3"/><circle cx="59" cy="51" r="5" fill="#474554" stroke="#c0bdc1" stroke-width="2"/><g transform="rotate(16 98 27)"><rect x="78" y="19" width="49" height="11" rx="5" fill="' +
        dark +
        '"/><path d="M81 28h42" stroke="#fff3c8" stroke-width="3"/></g>' +
        (state.sku === "LM-CL-05"
          ? '<path d="m50 108 49-5-7 10H50z" fill="#525369"/>'
          : "");
    return svg(shapes);
  }
  const price = (p) => {
    const n = product().priceCny * (data.fx[p.currency] || 1) * state.markup;
    return { USD: "$", SGD: "S$", CNY: "¥" }[p.currency] + n.toFixed(2);
  };
  function toast(text) {
    clearTimeout(toastTimer);
    $("#toast").textContent = text;
    toastTimer = setTimeout(() => ($("#toast").textContent = ""), 3000);
  }
  function summary() {
    const n = state.published.length;
    $("#count").textContent = n + "/4";
    $("#fields").textContent =
      (n === 4 ? 48 : n ? 47 : issue() ? 46 : 48) + "/48";
    $("#run").disabled = ["running", "fixing"].includes(state.phase);
    $("#sku").disabled = $("#run").disabled;
    $("#pause").hidden = state.phase !== "running";
    $("#pause").textContent = state.paused ? "继续" : "暂停";
    $("#run").textContent =
      state.phase === "running"
        ? "运行中 · " +
          String(Math.min(5, currentStep + 1)).padStart(2, "0") +
          "/05"
        : state.phase === "fixing"
          ? "正在补齐…"
          : state.phase === "idle"
            ? "▶　运行流水线"
            : "↻　再次运行";
  }
  function ports() {
    for (const p of data.platforms) {
      const el = $('[data-id="' + p.id + '"]'),
        status = state.platforms[p.id];
      el.className = "port " + status;
      const cost = el.querySelector(".cost"),
        value = price(p);
      if (cost.textContent !== value) {
        cost.textContent = value;
        if (!reduced.matches)
          cost.animate(
            [
              { opacity: 0.45, transform: "translateY(3px)" },
              { opacity: 1, transform: "none" },
            ],
            180,
          );
      }
      el.querySelector("p").textContent =
        p.lang === "EN" && lang.has("EN") ? product().enTitle : product().name;
      const badge = el.querySelector(".badge");
      badge.textContent = {
        waiting: "等待中",
        sending: "上架中",
        published: "已上架 ✓",
        blocked: "缺 1 项 · 补齐",
      }[status];
      badge.disabled = status !== "blocked" || state.phase === "fixing";
    }
  }
  function matrix() {
    const issueNow = issue();
    $("#matrix").innerHTML =
      "<thead><tr><th>字段 / 平台</th>" +
      data.platforms.map((p) => "<th>" + p.name + "</th>").join("") +
      "</tr></thead><tbody>" +
      data.fields
        .map(
          (name, i) =>
            "<tr><th>" +
            name +
            "</th>" +
            ids
              .map((id) => {
                const hit =
                    issueNow?.platform === id &&
                    issueNow.field === fieldKeys[i],
                  na = (i === 4 || i === 5) && !hit;
                return (
                  "<td>" +
                  (hit && state.platforms[id] === "blocked"
                    ? '<button class="missing">' +
                      issueNow.label +
                      " · 补齐</button>"
                    : na
                      ? '<span class="na">—</span>'
                      : hit && state.phase === "idle"
                        ? "待检查"
                        : '<span class="pass">● ✓</span>') +
                  "</td>"
                );
              })
              .join("") +
            "</tr>",
        )
        .join("") +
      "</tbody>";
  }
  function card(step) {
    const s = product();
    $("#cargo").className =
      "product" +
      (step === 0
        ? " print"
        : step === 1
          ? " translated"
          : step === 2
            ? " priced"
            : "") +
      (step === 4 && issue() ? " issue" : "");
    $("#cargo").innerHTML =
      '<div class="art">' +
      artwork() +
      (step === 3 ? '<span class="crop">1:1</span>' : "") +
      "</div><section><p>" +
      (step >= 1 && lang.has("EN")
        ? s.enTitle
        : step === 0
          ? s.rawTitle
          : s.name) +
      "</p><b>" +
      (step >= 2 ? price(data.platforms[2]) : "¥" + s.priceCny) +
      "</b><small>" +
      (step >= 1 ? [...lang].join(" · ") : "ZH") +
      "</small></section><mark>" +
      (step === 4 && issue()
        ? data.platforms.find((p) => p.id === issue().platform).name +
          " 缺 1 项"
        : step === 3
          ? "⊞ ×4"
          : step === 2
            ? "USD"
            : s.id) +
      "</mark>" +
      (step === 4 && !reduced.matches ? '<i class="scan"></i>' : "");
    if (step >= 3) $("#cargo .art").style.background = "white";
    if (step === 2 && !reduced.matches) {
      const el = $("#cargo b");
      el.className = "odometer";
      el.setAttribute("aria-label", el.textContent);
      el.innerHTML = [...el.textContent]
        .map((c) =>
          /\d/.test(c)
            ? '<i><span style="--to:' +
              Number(c) +
              '">' +
              Array.from({ length: 10 }, (_, i) => "<u>" + i + "</u>").join(
                "",
              ) +
              "</span></i>"
            : c,
        )
        .join("");
    }
  }
  function center(el) {
    const r = el.getBoundingClientRect(),
      s = stage.getBoundingClientRect();
    return {
      x: r.left - s.left + r.width / 2 - 1,
      y: r.top - s.top + r.height / 2 - 1,
    };
  }
  function railPath(a, b, branch) {
    if (!branch) return "M" + a.x + " " + a.y + "L" + b.x + " " + b.y;
    const bend = mobile.matches || tablet.matches;
    return (
      "M" +
      a.x +
      " " +
      a.y +
      " C" +
      (bend ? a.x : a.x + (b.x - a.x) * 0.52) +
      " " +
      (bend ? a.y + (b.y - a.y) * 0.47 : a.y) +
      " " +
      (bend ? b.x : b.x - (b.x - a.x) * 0.33) +
      " " +
      (bend ? b.y - (b.y - a.y) * 0.45 : b.y) +
      " " +
      b.x +
      " " +
      b.y
    );
  }
  function layout() {
    const nodes = all(".disk").map(center),
      split = center($("#split"));
    const ends = all(".port").map((el) => {
      const c = center(el);
      if (mobile.matches || tablet.matches) c.y -= el.offsetHeight / 2;
      else c.x -= el.offsetWidth / 2;
      return c;
    });
    geometry = { nodes, split };
    $("#tracks").replaceChildren();
    lines = [
      ...nodes.map((n, i) => railPath(n, nodes[i + 1] || split, false)),
      ...ends.map((b) => railPath(split, b, true)),
    ].map((d) => {
      const g = document.createElementNS(ns, "g");
      g.innerHTML =
        '<path d="' +
        d +
        '" fill="none" stroke="#ffffff25"/><path class="railGlow" d="' +
        d +
        '" fill="none" stroke="url(#aurora)" stroke-width="10" opacity=".55"/><path d="' +
        d +
        '" fill="none" stroke="url(#aurora)" stroke-width="2"/>';
      $("#tracks").append(g);
      const len = g.lastChild.getTotalLength();
      return { g, len, path: g.lastChild };
    });
    paint(elapsed);
    if (dialog.open && ruleAnchor?.isConnected) place(ruleAnchor);
  }
  function rails(i, t) {
    const { g, len } = lines[i],
      blocked = i >= 5 && state.platforms[ids[i - 5]] === "blocked";
    if (state.phase === "idle" && stage.dataset.dim === "true") t = 0;
    g.firstChild.setAttribute("stroke", blocked ? "#ff4d6a" : "#ffffff28");
    g.firstChild.setAttribute("stroke-dasharray", blocked ? "4 5" : "none");
    for (const p of [g.children[1], g.children[2]]) {
      p.style.strokeDasharray = len;
      p.style.strokeDashoffset = len * (1 - (blocked ? 0 : t));
      p.style.opacity =
        state.phase === "idle"
          ? p === g.lastChild
            ? 0.38
            : 0.18
          : p === g.lastChild
            ? 1
            : 0.55;
    }
  }
  const clamp = (n) => Math.max(0, Math.min(1, n)),
    ease = (t) => t * t * (3 - 2 * t),
    lerp = (a, b, t) => a + (b - a) * t;
  function position(el, x, y) {
    el.style.transform = "translate(" + x + "px," + y + "px)";
  }
  function paint(t) {
    if (!geometry) return;
    const { nodes, split } = geometry,
      idle = state.phase === "idle",
      s = Math.min(4, Math.floor(t / leg)),
      local = t - s * leg,
      travel = reduced.matches
        ? Number(local >= data.stationMs)
        : ease(clamp((local - data.stationMs) / data.travelMs));
    const a = nodes[s],
      b = nodes[s + 1] || split;
    const x = lerp(a.x, b.x, travel),
      y = lerp(a.y, b.y, travel);
    const cargo = $("#cargo");
    cargo.hidden = t >= splitTime;
    if (mobile.matches) {
      position(
        cargo,
        (x + 55) / 0.89,
        Math.min(y - 34, stage.clientHeight - 400) / 0.89,
      );
    } else {
      const cx = Math.max(9, Math.min(stage.clientWidth - 171, x - 80));
      position(
        cargo,
        cx -
          (s === 0 && !idle && !reduced.matches
            ? Math.max(0, 1 - t / 450) * 190
            : 0),
        y - 255,
      );
    }
    for (let i = 0; i < lines.length; i++) {
      const branch = i >= 5;
      let progress = idle
        ? 1
        : branch
          ? clamp((t - splitTime) / 850)
          : clamp((t - i * leg - data.stationMs) / data.travelMs);
      if (reduced.matches) progress = progress > 0 ? 1 : 0;
      rails(i, progress);
    }
    const ratio = clamp((t - splitTime) / 900);
    clones.forEach((el, i) => {
      const id = ids[i],
        st = state.platforms[id];
      let u = ratio;
      const isIssue = issue()?.platform === id;
      if (isIssue && st !== "published") u = Math.min(u, 0.52);
      if (state.phase === "fixing" && fixId === id)
        u = lerp(0.52, 1, clamp((flightStart - 800) / 550));
      el.hidden =
        t < splitTime ||
        st === "published" ||
        (reduced.matches && st !== "blocked");
      if (!el.hidden) {
        const l = lines[i + 5],
          p = l.path.getPointAtLength(l.len * u);
        position(el, p.x - 35, p.y - 42);
        el.classList.toggle("stuck", st === "blocked");
      }
    });
  }
  function build() {
    const s = product();
    $("#stations").innerHTML = data.stations
      .map(
        (n, i) =>
          '<button class="station" style="--delay:' +
          i * 80 +
          'ms" data-station="' +
          n.id +
          '"><span class="disk"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="' +
          iconPaths[i] +
          '"/></svg></span><span><i class="seq">0' +
          (i + 1) +
          "</i>" +
          n.name +
          "</span></button>",
      )
      .join("");
    $("#ports").innerHTML = data.platforms
      .map(
        (p, i) =>
          '<article class="port" data-id="' +
          p.id +
          '" style="--c:' +
          p.color +
          ";--delay:" +
          i * 90 +
          'ms"><span class="thumb">' +
          artwork() +
          "</span><section><strong>" +
          p.name +
          '</strong><p></p><b class="cost"></b></section><button class="badge"></button></article>',
      )
      .join("");
    clones.forEach((el) => el.remove());
    clones = ids.map(() => {
      const el = document.createElement("div");
      el.className = "clone";
      el.innerHTML = artwork() + "<small>" + s.id + "</small>";
      el.hidden = true;
      stage.append(el);
      return el;
    });
    summary();
    ports();
    matrix();
    card(-1);
    layout();
  }
  function close() {
    if (dialog.open) dialog.close();
    ruleAnchor = null;
  }
  function reset(id) {
    stage.dataset.dim = String(Boolean(state.sku) && id !== state.sku);
    if (!data.skus.some((s) => s.id === id)) return;
    close();
    clearTimeout(toastTimer);
    $("#toast").textContent = "";
    Object.assign(state, {
      sku: id,
      phase: "idle",
      published: [],
      platforms: Object.fromEntries(ids.map((x) => [x, "waiting"])),
      station: null,
      paused: false,
      markup: data.markup,
    });
    elapsed = 0;
    currentStep = -1;
    celebrate = 0;
    flightStart = 0;
    fixId = null;
    stage.classList.remove("paused", "burst", "celebrate", "has-run");
    lang = new Set(["EN", "ID", "ZH"]);
    ratios = new Set(["1:1", "3:4", "白底"]);
    $("#sku").value = id;
    build();
  }
  function run() {
    if (["running", "fixing"].includes(state.phase)) return;
    close();
    state.phase = "running";
    state.paused = false;
    state.published = [];
    state.platforms = Object.fromEntries(ids.map((x) => [x, "waiting"]));
    currentStep = -1;
    elapsed = 0;
    last = performance.now();
    stage.classList.add("has-run");
    stage.classList.remove("burst", "celebrate");
    matrix();
    ports();
    advance(0);
  }
  function advance(t) {
    const n = Math.min(5, Math.floor(t / leg));
    if (n !== currentStep) {
      currentStep = n;
      state.station = data.stations[n]?.id ?? null;
      if (n < 5) card(n);
      else {
        stage.classList.add("burst");
        ids.forEach((id) => (state.platforms[id] = "sending"));
        ports();
      }
      summary();
    }
    all(".station").forEach((el, i) => {
      const done = n > i || (n === i && t - i * leg >= data.stationMs);
      el.className =
        "station " +
        (done
          ? i === 4 && issue()
            ? "blocked"
            : "done"
          : n === i
            ? "active"
            : "");
    });
    if (n === 1 && !reduced.matches && lang.has("EN")) {
      const title = product().enTitle,
        cut = Math.floor(clamp((t - leg) / 660) * title.length);
      $("#cargo p").textContent =
        title.slice(0, cut) +
        title
          .slice(cut)
          .replace(
            /[A-Za-z]/g,
            (_, i) => "01#X/+"[(i + Math.floor(t / 55)) % 6],
          );
    }
    if (n === 3) {
      const a = [...ratios],
        c = $(".crop");
      if (c) {
        const frame = Math.min(a.length - 1, Math.floor((t - 3 * leg) / 330));
        c.textContent = a[frame] || "原图";
        c.style.inset = a[frame] === "3:4" ? "6% 25%" : "10%";
      }
    }
    if (t >= endTime) {
      const bad = issue()?.platform;
      ids.forEach(
        (id) => (state.platforms[id] = id === bad ? "blocked" : "published"),
      );
      state.published = ids.filter((id) => id !== bad);
      state.phase = bad ? "blocked" : "complete";
      state.station = null;
      ports();
      summary();
      matrix();
      if (!bad) finish();
    }
    paint(t);
  }
  function finish() {
    stage.classList.add("celebrate");
    celebrate = 1000;
    toast("4 个平台已全部上架 · 用时 " + (endTime / 1000).toFixed(1) + "s");
  }
  function fix(id, field) {
    const missing = issue();
    if (
      state.phase !== "blocked" ||
      missing?.platform !== id ||
      missing.field !== field
    )
      return false;
    state.phase = "fixing";
    fixId = id;
    fixStart = performance.now();
    flightStart = 0;
    summary();
    ports();
    if (dialog.open)
      $("#pop").innerHTML =
        '<h3>正在补齐资料</h3><progress max="800" value="0"></progress>';
    return true;
  }
  function frame(now) {
    const dt = Math.max(0, now - (last || now));
    last = now;
    if (state.phase === "running" && !state.paused) {
      elapsed = Math.min(endTime, elapsed + dt);
      advance(elapsed);
    }
    if (state.phase === "fixing") {
      flightStart = now - fixStart;
      const bar = $("progress");
      if (bar) bar.value = flightStart;
      if (flightStart >= 800 && state.platforms[fixId] === "blocked") {
        state.platforms[fixId] = "sending";
        close();
        ports();
        matrix();
      }
      paint(elapsed);
      if (flightStart >= 1350) {
        state.platforms[fixId] = "published";
        state.published = ids.slice();
        state.phase = "complete";
        $(".station:last-child").className = "station done";
        ports();
        matrix();
        summary();
        paint(elapsed);
        finish();
      }
    }
    if (celebrate > 0) {
      celebrate -= dt;
      if (celebrate <= 0) stage.classList.remove("celebrate");
    }
    if (!state.paused && !reduced.matches && geometry) {
      dustTime += dt * (celebrate > 0 ? 2 : 1);
      dust.forEach((dot, i) => {
        const line = lines[(i * 2 + Math.floor(dustTime / 2800)) % 9],
          p = line.path.getPointAtLength(
            line.len * ((dustTime / 2800 + i * 0.22) % 1),
          );
        dot.setAttribute("cx", p.x);
        dot.setAttribute("cy", p.y);
        dot.style.opacity =
          line.g.firstChild.getAttribute("stroke-dasharray") === "none"
            ? ".85"
            : "0";
      });
    }
    requestAnimationFrame(frame);
  }
  function place(anchor) {
    const r = anchor.getBoundingClientRect(),
      w = dialog.offsetWidth,
      h = dialog.offsetHeight;
    dialog.style.left =
      Math.max(8, Math.min(innerWidth - w - 8, r.left + r.width / 2 - w / 2)) +
      "px";
    dialog.style.top =
      Math.max(
        8,
        Math.min(
          innerHeight - h - 8,
          r.top - h - 8 >= 8 ? r.top - h - 8 : r.bottom + 8,
        ),
      ) + "px";
  }
  function pop(anchor, title, html) {
    close();
    ruleAnchor = anchor;
    $("#pop").innerHTML = "<h3>" + title + "</h3>" + html;
    dialog.showModal();
    place(anchor);
  }
  function rule(id, anchor) {
    const name = data.stations.find((s) => s.id === id).name;
    const checks = (list, set) =>
      list
        .map(
          (v) =>
            '<label><input type="checkbox" value="' +
            v +
            '" ' +
            (set.has(v) ? "checked" : "") +
            "> " +
            v +
            "</label>",
        )
        .join("");
    const html = {
      fetch: "<p>从 1688 演示商品采集原始标题、主图与采购价。</p>",
      translate: checks(["EN", "ID", "ZH"], lang),
      price:
        '<label>汇率倍数　<b id="mul">' +
        state.markup.toFixed(1) +
        '</b><input aria-label="汇率倍数" id="multiplier" type="range" min="1" max="2.5" step=".1" value="' +
        state.markup +
        '"></label>',
      image: checks(["1:1", "3:4", "白底"], ratios),
      comply: "<p>✓ 标题与属性<br>✓ 主图比例与价格<br>✓ 平台认证及尺码资料</p>",
    };
    pop(anchor, name + "规则", html[id]);
    all("#pop input[type=checkbox]").forEach(
      (el) =>
        (el.onchange = () => {
          const set = id === "translate" ? lang : ratios;
          if (el.checked) set.add(el.value);
          else set.delete(el.value);
          ports();
        }),
    );
    if ($("#multiplier"))
      $("#multiplier").oninput = (e) => {
        state.markup = +e.target.value;
        $("#mul").textContent = state.markup.toFixed(1);
        ports();
        if (currentStep === 2) card(2);
      };
  }
  function openFix(el) {
    if (state.phase !== "blocked") return;
    const f = issue(),
      label = f.field === "cert" ? "CE 认证" : "尺码表";
    pop(
      el,
      "上传" + label + "（演示）",
      '<div class="upload">待补资料 · ' +
        label +
        '</div><button id="sample">使用示例文件</button>',
    );
    $("#sample").onclick = () => fix(f.platform, f.field);
  }
  $("#sku").innerHTML = data.skus
    .map((s) => "<option>" + s.id + "</option>")
    .join("");
  $("#sku").onchange = (e) => reset(e.target.value);
  $("#reset").onclick = () => reset(data.skus[0].id);
  $("#run").onclick = run;
  $("#pause").onclick = () => {
    state.paused = !state.paused;
    stage.classList.toggle("paused", state.paused);
    summary();
  };
  $("#close").onclick = close;
  document.addEventListener("click", (e) => {
    const node = e.target.closest("[data-station]");
    if (node) rule(node.dataset.station, node);
    const b = e.target.closest(".missing,.blocked .badge");
    if (b) openFix(b);
  });
  dialog.addEventListener("click", (e) => {
    if (e.target === dialog && !e.target.closest("#pop")) {
      const r = dialog.getBoundingClientRect();
      if (
        e.clientX < r.left ||
        e.clientX > r.right ||
        e.clientY < r.top ||
        e.clientY > r.bottom
      )
        close();
    }
  });
  let dustTime = 0;
  dust = Array.from({ length: 4 }, () => {
    const dot = document.createElementNS(ns, "circle");
    dot.setAttribute("r", 2);
    dot.setAttribute("fill", "#eaffff");
    dot.style.filter = "drop-shadow(0 0 3px #2ec5ff)";
    $("#particles").append(dot);
    return dot;
  });
  reset(data.skus[0].id);
  new ResizeObserver(layout).observe(stage);
  stage.addEventListener("animationend", (e) => {
    if (
      e.target.matches(".port,.station") &&
      ["reveal", "enterNode"].includes(e.animationName)
    )
      layout();
  });
  requestAnimationFrame(frame);
  window.App = {
    state,
    run,
    fix,
    selectSku: (id) => {
      if (!["running", "fixing"].includes(state.phase)) reset(id);
    },
  };
})();
