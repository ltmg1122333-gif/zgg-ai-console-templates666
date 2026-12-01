(() => {
  "use strict";
  const $ = (id) => document.getElementById(id),
    all = (s) => [...document.querySelectorAll(s)],
    reduced = matchMedia("(prefers-reduced-motion: reduce)");
  const dialog = $("dialog");
  function show(html) {
    $("dialogBody").innerHTML = html;
    if (!dialog.open) dialog.showModal();
  }
  $("close").onclick = () => dialog.close();
  function count(
    el,
    value,
    format = (n) => Math.round(n).toLocaleString("zh-CN"),
    ms = 500,
  ) {
    cancelAnimationFrame(el.frame);
    const from = el.current ?? 0,
      start = performance.now();
    function step(now) {
      const t = reduced.matches ? 1 : Math.min(1, (now - start) / ms);
      el.current = from + (value - from) * (1 - (1 - t) ** 3);
      el.textContent = format(el.current);
      if (t < 1) el.frame = requestAnimationFrame(step);
    }
    step(start);
  }
  const mock = LOYAL_MOCK,
    state = {};
  const member = () => state.members.find((x) => x.id === state.selected);
  const tier = (m) => ({ gold: "金卡", silver: "银卡", black: "黑卡" })[m.tier];
  function icon(i) {
    const shapes = [
      '<path d="M12 23h35l-3 28H15zM21 23q0-22 16 0"/>',
      '<path d="M10 14h40v27H29l-11 8v-8h-8z"/><path d="M18 24h24m-24 8h16"/>',
      '<path d="M10 24h40v9H10zM14 33v18h32V33M29 24v27M30 24q-19-2-14-12 10-5 14 12 5-17 12-12 7 10-12 12"/>',
      '<path d="M12 31l12-18h14l11 18zM30 31v16m-12 3h25"/>',
    ];
    return (
      '<svg viewBox="0 0 60 60" aria-hidden="true"><g stroke="#e9c27a" stroke-width="2" stroke-linejoin="round" fill="#805539">' +
      shapes[i] +
      "</g></svg>"
    );
  }
  all(".laurel").forEach(
    (s) =>
      (s.innerHTML =
        '<path d="M52 78Q13 62 14 15" fill="none" stroke="#e9c27a"/>' +
        Array.from(
          { length: 8 },
          (_, i) =>
            '<ellipse cx="' +
            (14 + i * i * 0.55) +
            '" cy="' +
            (19 + 7 * i) +
            '" rx="3.8" ry="9" fill="#e9c27a" transform="rotate(-40 ' +
            (14 + i * i * 0.55) +
            " " +
            (19 + 7 * i) +
            ')"/>',
        ).join("")),
  );
  function lens() {
    const canvas = document.createElement("canvas"),
      w = 225,
      h = 54,
      r = h / 2;
    canvas.width = w;
    canvas.height = h;
    const ctx = canvas.getContext("2d"),
      img = ctx.createImageData(w, h);
    for (let y = 0; y < h; y++)
      for (let x = 0; x < w; x++) {
        const cx = Math.max(r, Math.min(w - r, x)),
          dx = x - cx,
          dy = y - r,
          len = Math.hypot(dx, dy) || 1,
          edge = Math.max(0, 1 - Math.abs(r - len) / 7),
          k = (y * w + x) * 4;
        img.data[k] = 128 + (dx / len) * edge * 110;
        img.data[k + 1] = 128 + (dy / len) * edge * 110;
        img.data[k + 3] = 255;
      }
    ctx.putImageData(img, 0, 0);
    $("disp").setAttribute("href", canvas.toDataURL());
  }
  lens();
  let animation;
  function scene() {
    cancelAnimationFrame(animation);
    const c = $("cafe"),
      ctx = c.getContext("2d"),
      hue = member().hue,
      start = performance.now();
    function draw(now) {
      const t = (now - start) / 1000;
      ctx.fillStyle = "#37291f";
      ctx.fillRect(0, 0, 640, 430);
      const sky = ctx.createLinearGradient(0, 0, 0, 280);
      sky.addColorStop(0, "#333e44");
      sky.addColorStop(1, "#726455");
      ctx.fillStyle = sky;
      ctx.fillRect(22, 18, 596, 235);
      for (let i = 0; i < 45; i++) {
        let x = ((i * 47) % 600) + 20,
          y = ((i * 31 + t * 18) % 210) + 20;
        ctx.strokeStyle = "#d8d9d435";
        ctx.beginPath();
        ctx.moveTo(x, y);
        ctx.lineTo(x - 2, y + 11);
        ctx.stroke();
      }
      ctx.fillStyle = "#31271e";
      for (let x = 18; x < 640; x += 146) ctx.fillRect(x, 0, 8, 270);
      ctx.fillRect(0, 147, 640, 7);
      for (let i = 0; i < 3; i++) {
        const x = 92 + i * 230,
          y = 53 + (i % 2) * 28;
        let g = ctx.createRadialGradient(x, y, 1, x, y, 85);
        g.addColorStop(0, hue);
        g.addColorStop(1, "transparent");
        ctx.fillStyle = g;
        ctx.fillRect(x - 85, y - 85, 170, 170);
        ctx.strokeStyle = "#463622";
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x, y);
        ctx.stroke();
        ctx.fillStyle = "#ffd397";
        ctx.beginPath();
        ctx.arc(x, y, 7, 0, 7);
        ctx.fill();
      }
      ctx.fillStyle = "#805139";
      ctx.fillRect(0, 258, 640, 14);
      ctx.fillStyle = "#462c20";
      ctx.fillRect(0, 272, 640, 158);
      ctx.fillStyle = "#dfb57766";
      ctx.beginPath();
      ctx.ellipse(180, 287, 115, 5, 0, 0, 7);
      ctx.fill();
      if (!reduced.matches && t < 12) animation = requestAnimationFrame(draw);
    }
    draw(start);
  }
  function roster() {
    let list = state.members.filter((m) =>
      m.name.toLowerCase().includes($("search").value.toLowerCase()),
    );
    $("members").innerHTML =
      list
        .map(
          (m) =>
            '<button class="member" id="' +
            m.id +
            '" aria-pressed="' +
            (m.id === state.selected) +
            '"><b style="--hue:' +
            m.hue +
            '">' +
            m.name[0] +
            "</b><span>" +
            m.name +
            (m.lastActive === "-34d" ? " ●" : "") +
            "<small>" +
            tier(m) +
            "</small></span></button>",
        )
        .join("") || "<p>没有匹配会员，请修改搜索词。</p>";
    list.forEach((m) => ($(m.id).onclick = () => select(m.id)));
  }
  function select(id) {
    state.selected = id;
    roster();
    profile();
    scene();
    ops();
    if (!reduced.matches)
      document.querySelector(".identity").animate(
        [
          { opacity: 0.2, translate: "0 16px" },
          { opacity: 1, translate: "0 0" },
        ],
        420,
      );
  }
  function profile() {
    const m = member();
    $("name").textContent = m.name;
    $("tier").textContent = tier(m) + " · " + m.points + " 积分";
    $("tier").className = m.tier === "black" ? "black" : "";
    $("risk").textContent =
      m.lastActive === "-34d" ? "流失预警 · 34 天无互动" : "";
    $("pref").textContent = m.pref;
    $("achieve").textContent = "♜　" + m.achievements + " 个成就";
    $("stats").innerHTML = Object.values(m.stats)
      .map(
        (n, i) =>
          '<div class="stat">' +
          icon(i) +
          "<strong></strong><small>" +
          ["次购买", "次评价", "次推荐"][i] +
          "</small></div>",
      )
      .join("");
    all(".stat strong").forEach((el, i) =>
      count(el, Object.values(m.stats)[i], Math.round),
    );
    favorite();
  }
  function favorite() {
    const m = member(),
      f = m.favorites[m.favIndex];
    $("fav").textContent = f.name;
    $("times").textContent = "回购 " + f.times + " 次";
    $("favArt").innerHTML = icon(m.favIndex ? 2 : 3);
  }
  $("cycle").onclick = () => {
    const m = member();
    m.favIndex = (m.favIndex + 1) % m.favorites.length;
    favorite();
  };
  $("achieve").onclick = () => {
    const m = member();
    show(
      "<h2>" +
        m.name +
        ' 的成就墙</h2><div class="badges">' +
        [
          "初见",
          "夜读",
          "分享",
          "鉴赏",
          "常客",
          "新芽",
          "寻光",
          "暖意",
          "深访",
          "邀约",
          "点灯",
          "星耀",
        ]
          .map(
            (n, i) =>
              '<span style="--delay:' +
              i * 0.04 +
              's" class="' +
              (i >= m.achievements ? "locked" : "") +
              '"><i>✦</i>' +
              n +
              (i >= m.achievements ? " · 未解锁" : "") +
              "</span>",
          )
          .join("") +
        "</div>",
    );
  };
  function log(text) {
    member().log.unshift(text);
    $("msg").textContent = text;
    ops();
  }
  function tickets() {
    const m = member();
    return mock.coupons
      .map(
        (c) =>
          '<button data-c="' +
          c.id +
          '" class="ticket" ' +
          (m.couponsThisMonth >= 3 || m.sent.includes(c.id) ? "disabled" : "") +
          "><b>" +
          c.amount +
          "</b>" +
          c.label +
          "<small>" +
          (m.sent.includes(c.id) ? "已发送" : "发券 ↗") +
          "</small></button>",
      )
      .join("");
  }
  function bindTickets() {
    all("[data-c]").forEach(
      (b) =>
        (b.onclick = () => {
          const m = member(),
            id = b.dataset.c;
          if (m.couponsThisMonth >= 3 || m.sent.includes(id)) return;
          const c = mock.coupons.find((x) => x.id === id),
            from = b.getBoundingClientRect(),
            to = $("tier").getBoundingClientRect();
          if (dialog.open) dialog.close();
          m.sent.push(id);
          m.couponsThisMonth++;
          if (!reduced.matches) {
            const f = document.createElement("i");
            f.className = "flying";
            f.textContent = c.amount;
            f.style.left = from.left + "px";
            f.style.top = from.top + "px";
            document.body.append(f);
            const dx = to.left - from.left,
              dy = to.top - from.top;
            f.animate(
              [
                { transform: "translate(0,0)" },
                {
                  transform:
                    "translate(" + dx * 0.5 + "px," + (dy * 0.5 - 60) + "px)",
                },
                {
                  transform: "translate(" + dx + "px," + dy + "px)",
                  opacity: 0,
                },
              ],
              600,
            ).onfinish = () => f.remove();
          }
          log("已向 " + m.name + " 发送 " + c.amount + " " + c.label);
        }),
    );
  }
  function ops() {
    const m = member();
    $("coupons").innerHTML = tickets();
    bindTickets();
    $("limit").textContent =
      m.couponsThisMonth >= 3
        ? "同一会员每月最多 3 张"
        : "本月已发 " + m.couponsThisMonth + " / 3 张";
    $("upgrade").disabled = m.tier === "black";
    $("upgrade").textContent = m.tier === "black" ? "✓ 黑卡会员" : "升级到黑卡";
    $("community").disabled = m.joined;
    $("community").textContent =
      (m.joined ? "已加入" : "加入") +
      "夜读俱乐部 · " +
      state.community.size +
      " 人";
    $("timeline").innerHTML = m.log.map((n) => "<p>" + n + "</p>").join("");
  }
  function upgrade() {
    const m = member();
    if (m.tier === "black") return;
    m.tier = "black";
    profile();
    roster();
    log("已升级 " + m.name + " 为黑卡会员");
  }
  function join() {
    const m = member();
    if (m.joined) return;
    m.joined = true;
    state.community.size++;
    log(m.name + " 已加入夜读俱乐部");
  }
  $("upgrade").onclick = upgrade;
  $("community").onclick = join;
  all("[data-op]").forEach(
    (b) =>
      (b.onclick = () => {
        if (b.dataset.op === "coupon") {
          show(
            "<h2>发券给 " +
              member().name +
              "</h2>" +
              tickets() +
              "<p>" +
              $("limit").textContent +
              "</p>",
          );
          bindTickets();
        } else if (b.dataset.op === "upgrade") upgrade();
        else join();
      }),
  );
  $("search").oninput = roster;
  function reset() {
    Object.assign(state, structuredClone(mock));
    state.members.forEach((m) =>
      Object.assign(m, {
        sent: [],
        log: ["最近一次互动 · " + m.lastActive.slice(1, -1) + " 天前"],
        favIndex: 0,
        joined: false,
      }),
    );
    $("search").value = "";
    $("msg").textContent = "";
    select("m1");
  }
  $("reset").onclick = reset;
  reset();
  window.App = { state, select, reset };
})();
