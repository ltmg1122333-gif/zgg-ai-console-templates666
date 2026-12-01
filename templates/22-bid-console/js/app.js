"use strict";
(() => {
  const $ = (q) => document.querySelector(q),
    $$ = (q) => Array.from(document.querySelectorAll(q)),
    reduced = () => matchMedia("(prefers-reduced-motion:reduce)").matches;
  const keywords = JSON.parse(JSON.stringify(BID_MOCK.keywords)),
    state = {
      keywords,
      active: "k1",
      query: "",
      tag: "全部",
      batch: false,
      selected: [],
      weekly: { ...BID_MOCK.weekly },
    },
    tags = ["全部", "高转化", "起量中", "长尾", "品牌词"];
  const money = (n) => "¥" + n.toFixed(2),
    number = (n) => Math.round(n).toLocaleString("zh-CN"),
    clamp = (n, a, b) => Math.max(a, Math.min(b, n)),
    roundBid = (n) => Math.round(clamp(n, 0.5, 5) * 100) / 100,
    current = () => keywords.find((k) => k.id === state.active);
  const icons = {
    search: '<circle cx="10.5" cy="10.5" r="6.5"/><path d="m16 16 5 5"/>',
    bell: '<path d="M5 17h14l-2-4v-3a5 5 0 0 0-10 0v3zM10 20h4"/>',
    home: '<path d="m3 11 9-8 9 8M6 10v11h12V10"/>',
    browse:
      '<circle cx="12" cy="12" r="9"/><path d="m15.8 8.2-2.5 5.1-5.1 2.5 2.5-5.1z"/>',
    bulk: '<path d="M4 7h7m4 0h5M4 17h2m4 0h10"/><circle cx="13" cy="7" r="2"/><circle cx="8" cy="17" r="2"/>',
  };
  for (const [id, key] of [
    ["#search button", "search"],
    ["#alerts", "bell"],
    ["#home", "home"],
    ["#browse", "browse"],
    ["#bulk", "bulk"],
  ])
    $(id).innerHTML =
      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
      icons[key] +
      "</svg>";
  function rankAt(k, b) {
    return k.curve.a / (1 + k.curve.b * b);
  }
  function estimate(k) {
    k.rank = rankAt(k, k.bid);
    k.exposure = Math.round(k.volume / (0.75 + k.rank * 0.55));
    k.clicks = Math.round(k.exposure * k.ctr);
    k.spend = Math.round(k.clicks * k.bid * 100) / 100;
  }
  keywords.forEach(estimate);
  const originalTotals = {
    spend: keywords.reduce((s, k) => s + k.spend, 0),
    rank: keywords.reduce((s, k) => s + k.rank, 0),
  };
  function totals() {
    state.weekly.spend =
      BID_MOCK.weekly.spend +
      keywords.reduce((s, k) => s + k.spend, 0) -
      originalTotals.spend;
    state.weekly.avgRank =
      BID_MOCK.weekly.avgRank +
      (keywords.reduce((s, k) => s + k.rank, 0) - originalTotals.rank) /
        keywords.length;
    count($("#weekly"), state.weekly.spend, (n) => "¥" + number(n));
    count($("#average"), state.weekly.avgRank, (n) => n.toFixed(1));
  }
  function count(el, to, format) {
    if (el._target === to) return;
    el._target = to;
    cancelAnimationFrame(el._frame);
    const from = el._value ?? to,
      start = performance.now();
    function tick(t) {
      let f = reduced() ? 1 : clamp((t - start) / 170, 0, 1);
      el._value = from + (to - from) * (1 - (1 - f) ** 2);
      el.textContent = format(el._value);
      if (f < 1) el._frame = requestAnimationFrame(tick);
    }
    tick(start);
  }
  const esc = (s) =>
    String(s).replace(
      /[&<>"']/g,
      (c) =>
        ({
          "&": "&amp;",
          "<": "&lt;",
          ">": "&gt;",
          '"': "&quot;",
          "'": "&#39;",
        })[c],
    );
  function highlight(s) {
    let i = s.toLowerCase().indexOf(state.query.toLowerCase());
    return i < 0 || !state.query
      ? esc(s)
      : esc(s.slice(0, i)) +
          "<u>" +
          esc(s.slice(i, i + state.query.length)) +
          "</u>" +
          esc(s.slice(i + state.query.length));
  }
  function visible() {
    return keywords.filter(
      (k) =>
        (state.tag === "全部" || k.tag === state.tag) &&
        k.word.toLowerCase().includes(state.query.toLowerCase()),
    );
  }
  let undo = null,
    toastTimer,
    chartFrame,
    chartShape,
    drag = null,
    rankNotice = "",
    noticeTimer;
  function toast(msg, canUndo = false) {
    clearTimeout(toastTimer);
    $("#toast").textContent = msg;
    if (canUndo) {
      let b = document.createElement("button");
      b.textContent = "撤销";
      b.onclick = restore;
      $("#toast").append(b);
    }
    toastTimer = setTimeout(
      () => ($("#toast").textContent = ""),
      canUndo ? 6000 : 2600,
    );
  }
  function clearUndo() {
    undo = null;
    $("#toast").textContent = "";
  }
  function renderCards() {
    const list = visible();
    $("#count").textContent = list.length + " / 8";
    $$("#filters button").forEach((b) => {
      let on = b.textContent === state.tag;
      b.classList.toggle("on", on);
      b.setAttribute("aria-pressed", on);
    });
    $("#rail").innerHTML =
      list
        .map((k) => {
          let ix = keywords.indexOf(k),
            isChecked = state.selected.includes(k.id);
          return (
            '<button class="card ' +
            (state.active === k.id ? "active" : "") +
            '" data-id="' +
            k.id +
            '" aria-label="' +
            esc(k.word) +
            '" aria-pressed="' +
            (state.batch ? isChecked : state.active === k.id) +
            '">' +
            Art.card(k, ix) +
            (k.curated ? '<span class="badge">✓ 推荐</span>' : "") +
            (state.batch
              ? '<span class="check">' + (isChecked ? "✓" : "") + "</span>"
              : "") +
            '<span class="caption"><strong>' +
            highlight(k.word) +
            "</strong><small>" +
            cardStats(k) +
            "</small><em>" +
            k.desc +
            "</em></span></button>"
          );
        })
        .join("") ||
      '<div class="empty">没有匹配的关键词。 <button id="clearSearch">清除筛选</button></div>';
    $("#chartbox").hidden = !list.length;
    $("#batch").hidden = !state.batch;
    $("#selected").textContent = "已选 " + state.selected.length + " 个词";
    $$("#batch button").forEach((b) => (b.disabled = !state.selected.length));
    $("#begin").firstChild.textContent = state.batch
      ? "继续批量调价 "
      : "开始调价 ";
    $("#bulk").classList.toggle("on", state.batch);
    $("#browse").classList.toggle("on", !state.batch);
    $("#bulk").setAttribute("aria-pressed", state.batch);
  }
  function cardStats(k) {
    return (
      money(k.bid) + " / 点击　·　第 " + Math.max(1, k.rank).toFixed(1) + " 名"
    );
  }
  const svg = $("#curve");
  function geometry() {
    let r = svg.getBoundingClientRect();
    return {
      w: r.width || 680,
      h: r.height || 260,
      x0: 33,
      x1: (r.width || 680) - 13,
      y0: 22,
      y1: (r.height || 260) - 24,
    };
  }
  function point(b, rank, g) {
    return [
      g.x0 + ((b - 0.5) / 4.5) * (g.x1 - g.x0),
      g.y0 + ((clamp(rank, 1, 6) - 1) / 5) * (g.y1 - g.y0),
    ];
  }
  function draw(shape, bid) {
    const g = geometry();
    svg.setAttribute("viewBox", "0 0 " + g.w + " " + g.h);
    const chartKey = g.w + "x" + g.h;
    if (svg.dataset.size !== chartKey) {
      svg.dataset.size = chartKey;
      $("#axes").innerHTML =
        [1, 3, 5]
          .map((r) => {
            let y = point(0.5, r, g)[1];
            return (
              '<path d="M' +
              g.x0 +
              " " +
              y +
              "H" +
              g.x1 +
              '" stroke="#ffffff1c" stroke-dasharray="3 5"/><text x="0" y="' +
              (y + 4) +
              '">#' +
              r +
              "</text>"
            );
          })
          .join("") +
        [0.5, 1.5, 2.5, 3.5, 5]
          .map(
            (v) =>
              '<text text-anchor="middle" x="' +
              point(v, 1, g)[0] +
              '" y="' +
              (g.h - 3) +
              '">¥' +
              v +
              "</text>",
          )
          .join("");
    }
    let coords = Array.from({ length: 65 }, (_, i) => {
        let b = 0.5 + (4.5 * i) / 64;
        return point(b, shape.a / (1 + shape.b * b), g).join(" ");
      }),
      d = "M" + coords.join(" L");
    $("#line").setAttribute("d", d);
    $("#area").setAttribute(
      "d",
      d + " L" + g.x1 + " " + g.y1 + " H" + g.x0 + " Z",
    );
    const rawRank = shape.a / (1 + shape.b * bid),
      [x, y] = point(bid, rawRank, g);
    $("#point").setAttribute("transform", "translate(" + x + " " + y + ")");
    $("#guides").setAttribute("d", "M" + g.x0 + " " + y + "H" + x + "V" + g.y1);
    let bubble = $("#bubble");
    bubble.textContent =
      money(bid) + " · 第 " + Math.max(1, rawRank).toFixed(1) + " 名";
    bubble.style.left = clamp(x, 55, g.w - 55) + "px";
    bubble.style.top = Math.max(21, y - 12) + "px";
    chartShape = { ...shape, bid };
  }
  function curve(morph) {
    cancelAnimationFrame(chartFrame);
    let k = current();
    if (!k || $("#chartbox").hidden) return;
    const from = chartShape,
      to = k.curve,
      bid = k.bid;
    if (!morph || !from || reduced()) {
      draw(to, bid);
      return;
    }
    const start = performance.now();
    function tick(now) {
      let t = clamp((now - start) / 500, 0, 1),
        f = 1 - (1 - t) ** 3;
      draw(
        { a: from.a + (to.a - from.a) * f, b: from.b + (to.b - from.b) * f },
        from.bid + (bid - from.bid) * f,
      );
      if (t < 1) chartFrame = requestAnimationFrame(tick);
    }
    chartFrame = requestAnimationFrame(tick);
  }
  function metrics() {
    let k = current();
    if (!k) return;
    $("#word").textContent = k.word;
    $("#suggest").textContent = money(k.suggest);
    count($("#imps"), k.exposure, number);
    count($("#clicks"), k.clicks, number);
    count($("#cost"), k.spend, money);
    let premium = k.bid > 2 * k.suggest;
    $("#bubble").classList.toggle("warning", premium);
    $("#message").textContent = [
      premium ? "溢价过高 · 已超过建议价的两倍" : "",
      rankNotice,
    ]
      .filter(Boolean)
      .join("　");
    svg.setAttribute("aria-valuenow", k.bid);
    svg.setAttribute(
      "aria-valuetext",
      money(k.bid) + "，预估排名 " + Math.max(1, k.rank).toFixed(1),
    );
  }
  function resetNotice() {
    clearTimeout(noticeTimer);
    rankNotice = "";
  }
  function setBid(id, val) {
    let k = keywords.find((k) => k.id === id);
    if (!k || !Number.isFinite(val)) return;
    let prev = k.rank;
    k.bid = roundBid(val);
    estimate(k);
    clearUndo();
    if (id === state.active) {
      let hit =
        [1, 3, 5].find((n) => prev > n && k.rank <= n) ||
        [5, 3, 1].find((n) => prev <= n && k.rank > n);
      if (hit) {
        resetNotice();
        rankNotice =
          k.rank <= hit
            ? hit === 1
              ? "进入首位"
              : "进入前 " + hit + " 名"
            : "移出前 " + hit + " 名";
        noticeTimer = setTimeout(() => {
          rankNotice = "";
          metrics();
        }, 1600);
        if (!reduced())
          $("#point circle").animate(
            [{ opacity: 1 }, { opacity: 0.2 }, { opacity: 1 }],
            350,
          );
      }
      curve(false);
      metrics();
    }
    let card = $('[data-id="' + id + '"] .caption small');
    if (card) card.textContent = cardStats(k);
    totals();
  }
  function selection(id, toggle) {
    let changed = state.active !== id;
    state.active = id;
    resetNotice();
    if (toggle && state.batch) {
      state.selected = state.selected.includes(id)
        ? state.selected.filter((v) => v !== id)
        : [...state.selected, id];
    }
    renderCards();
    metrics();
    curve(changed);
  }
  function filter() {
    let list = visible();
    if (!list.some((k) => k.id === state.active))
      state.active = list[0]?.id ?? null;
    state.selected = state.selected.filter((id) =>
      list.some((k) => k.id === id),
    );
    resetNotice();
    renderCards();
    metrics();
    curve(true);
    $("#rail").scrollLeft = 0;
  }
  function mode(batch) {
    state.batch = batch;
    state.selected = [];
    document.body.classList.add("exploring");
    renderCards();
    metrics();
    curve(false);
    if (innerWidth <= 700) scrollTo(0, 0);
  }
  function bulk(op) {
    if (!state.selected.length) return;
    let arr = keywords.filter((k) => state.selected.includes(k.id));
    undo = arr.map((k) => [k.id, k.bid]);
    for (const k of arr) {
      k.bid = roundBid(
        op === "suggest" ? k.suggest : k.bid * (op === "up" ? 1.1 : 0.9),
      );
      estimate(k);
    }
    resetNotice();
    renderCards();
    metrics();
    curve(true);
    totals();
    toast("已更新 " + arr.length + " 个关键词的出价", true);
  }
  function restore() {
    if (!undo) return;
    for (let [id, bid] of undo) {
      let k = keywords.find((k) => k.id === id);
      k.bid = bid;
      estimate(k);
    }
    clearUndo();
    renderCards();
    metrics();
    curve(true);
    totals();
    toast("已撤销批量调价");
  }
  function modal(title, html) {
    $("#dialogTitle").textContent = title;
    $("#dialogBody").innerHTML = html;
    $("dialog").showModal();
  }
  $("#coverArt").innerHTML = Art.landscape();
  $("#filters").innerHTML = tags
    .map((t) => "<button>" + t + "</button>")
    .join("");
  $("#filters").onclick = (e) => {
    if (e.target.matches("button")) {
      state.tag = e.target.textContent;
      filter();
    }
  };
  $("#query").oninput = (e) => {
    state.query = e.target.value.trim();
    filter();
  };
  $("#search").onsubmit = (e) => {
    e.preventDefault();
    filter();
    $("#query").focus();
  };
  $("#rail").onclick = (e) => {
    let el = e.target.closest(".card");
    if (el) {
      selection(el.dataset.id, true);
      $('[data-id="' + el.dataset.id + '"]')?.focus({ preventScroll: true });
    } else if (e.target.id === "clearSearch") clearFilters();
  };
  function clearFilters() {
    state.query = "";
    state.tag = "全部";
    $("#query").value = "";
    filter();
  }
  $("#begin").onclick = () => mode(true);
  $("#bulk").onclick = () => mode(!state.batch);
  $("#browse").onclick = () => mode(false);
  $("#home").onclick = () => {
    document.body.classList.remove("exploring");
    $("#begin").focus();
    scrollTo(0, 0);
  };
  $("#batch").onclick = (e) => {
    if (e.target.dataset.op) bulk(e.target.dataset.op);
  };
  $("#all").onclick = () =>
    modal(
      "全部关键词",
      keywords
        .map(
          (k) =>
            '<button data-list="' +
            k.id +
            '">' +
            esc(k.word) +
            "　" +
            money(k.bid) +
            "</button>",
        )
        .join(""),
    );
  $("#alerts").onclick = () => {
    let list = keywords.filter((k) => k.bid > 2 * k.suggest);
    modal(
      "出价提醒",
      list.length
        ? list
            .map(
              (k) =>
                '<button data-list="' +
                k.id +
                '">' +
                esc(k.word) +
                " · 溢价过高</button>",
            )
            .join("")
        : "当前没有超过建议价两倍的关键词。",
    );
  };
  $("#dialogBody").onclick = (e) => {
    let id = e.target.dataset.list;
    if (!id) return;
    $("dialog").close();
    clearFilters();
    selection(id, false);
    $('[data-id="' + id + '"]').scrollIntoView({
      block: "nearest",
      inline: "center",
      behavior: reduced() ? "instant" : "smooth",
    });
  };
  $("#close").onclick = () => $("dialog").close();
  $("#reset").onclick = () => location.reload();
  function dragBid(e) {
    const g = geometry(),
      x = e.clientX - svg.getBoundingClientRect().left;
    setBid(state.active, 0.5 + clamp((x - g.x0) / (g.x1 - g.x0), 0, 1) * 4.5);
  }
  svg.onpointerdown = (e) => {
    if (e.button !== 0) return;
    drag = e.pointerId;
    svg.setPointerCapture(drag);
    svg.focus({ preventScroll: true });
    dragBid(e);
  };
  svg.onpointermove = (e) => {
    if (e.pointerId === drag) dragBid(e);
  };
  svg.onlostpointercapture = () => (drag = null);
  svg.onkeydown = (e) => {
    let k = current();
    if (!k) return;
    let value = {
      ArrowRight: k.bid + 0.1,
      ArrowUp: k.bid + 0.1,
      ArrowLeft: k.bid - 0.1,
      ArrowDown: k.bid - 0.1,
      Home: 0.5,
      End: 5,
    }[e.key];
    if (value !== undefined) {
      e.preventDefault();
      setBid(k.id, value);
    }
  };
  new ResizeObserver(() => curve(false)).observe(svg);
  window.App = { state, setBid, visible };
  renderCards();
  metrics();
  totals();
  curve(false);
})();
