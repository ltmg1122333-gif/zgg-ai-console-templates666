const state = { account: "lin", accounts: data.accounts, enquiries: [] };
let previous = null;
$("main").innerHTML =
  '<div class="between head"><h1>自媒体 IP 驾驶舱</h1><div id="switch"></div></div><div class="spread"><section id="profile"></section><section id="analytics"></section><section id="editorial"></section></div>';
function current() {
  return state.accounts.find((a) => a.id === state.account);
}
function points(a) {
  let high = Math.max(...a.growth30) * 1.1;
  return a.growth30.map((v, j) => [4 + (j * 292) / 29, 82 - (v / high) * 75]);
}
function ring(a) {
  let total = 0;
  return (
    '<svg viewBox="0 0 200 200" aria-label="内容支柱占比">' +
    Object.values(a.pillars)
      .map((p, i) => {
        let angle = total;
        total += p * 360;
        return (
          '<circle class="sector" data-angle="' +
          p * 360 +
          '" cx="100" cy="100" r="79" fill="none" stroke="' +
          ["#e30a17", "#fff", "#888", "#4b4b4d"][i] +
          '" stroke-width="17" pathLength="360" stroke-dasharray="' +
          p * 360 +
          ' 360" style="transform:rotate(' +
          (angle - 90) +
          'deg)"/>'
        );
      })
      .join("") +
    '<text x="100" y="100" text-anchor="middle">4</text><text class="sm" x="100" y="123" text-anchor="middle">PILLARS</text></svg>'
  );
}
function render() {
  let a = current(),
    i = state.accounts.indexOf(a);
  $("#switch").innerHTML = state.accounts
    .map((v) =>
      btn(
        v.name.join(" ") + " · " + v.role,
        "acc:" + v.id,
        v === a ? "on" : "",
      ),
    )
    .join("");
  $("#profile").innerHTML =
    '<div class="between"><span class="insignia">' +
    a.name[0][0] +
    "</span>" +
    btn("☰", "menu", "", 'aria-label="打开导航"') +
    '</div><div class="identity"><div id="big">' +
    a.name
      .map(
        (w) =>
          "<div>" +
          Array.from(w)
            .map((l, j) => '<span style="--j:' + j + '">' + l + "</span>")
            .join("") +
          "</div>",
      )
      .join("") +
    "</div>" +
    portrait(i, true) +
    "</div><blockquote>“ " +
    a.quote +
    " ”</blockquote><small>" +
    a.role +
    "　/　" +
    a.name.join(" ") +
    '</small><div class="followers"><b id="followers">' +
    a.followers.toLocaleString() +
    '</b><span>关注者</span></div><p class="audience">粉丝画像　' +
    a.audience +
    '</p><div class="next"><small>NEXT LIVE</small><h3>' +
    a.next.type +
    '</h3><div class="between"><span>' +
    a.next.at +
    '</span><span class="duo">L　·　' +
    a.name[0][0] +
    "</span></div></div>";
  $("#analytics").innerHTML =
    '<div class="tag">内容表现　 /　30 DAYS</div><h2>I’M MORE THAN<br>A SELLER.</h2><div class="metrics"><div id="ring">' +
    ring(a) +
    '</div><div class="keys">' +
    Object.entries(a.pillars)
      .map(
        ([k, p], j) =>
          '<p><i style="background:' +
          ["#e30a17", "#fff", "#888", "#555"][j] +
          '"></i>' +
          k +
          " <b>" +
          Math.round(p * 100) +
          "%</b></p>",
      )
      .join("") +
    '</div></div><div class="between"><h3>涨粉趋势</h3><small>近 30 天</small></div><div id="chart" tabindex="0" aria-label="涨粉趋势，用左右键查看每日数据"><svg viewBox="0 0 300 88"><path d="M0 23h300M0 51h300M0 80h300" stroke="#484849" fill="none"/><polyline points="' +
    points(a)
      .map((x) => x.join(","))
      .join(" ") +
    '" pathLength="1" fill="none" stroke="#ff4b54" stroke-width="3"/><circle r="4" fill="#fff" id="point" visibility="hidden"/></svg><output></output></div><h3>近期爆款</h3><div class="hits">' +
    a.hits
      .map((h, j) =>
        btn(
          "<div>" +
            StudioArt.scene(["desk", "garden", "bedroom"][j % 3], j + i) +
            "</div><b>" +
            h.title +
            "</b><small>" +
            h.views +
            " 播放 · " +
            h.date +
            "</small>",
          "hit:" + j,
        ),
      )
      .join("") +
    "</div>";
  $("#editorial").innerHTML =
    '<div class="tag">Editorial desk　 /　' +
    a.role +
    '</div><h2>本周待发</h2><div class="next"><small>UP NEXT</small><h3>' +
    a.next.type +
    "</h3>" +
    a.next.at +
    '</div><div class="agenda">' +
    [a.hits[1].title, a.hits[4].title]
      .map(
        (n, j) =>
          '<div class="between"><b>' +
          n +
          "</b><small>周" +
          ["五", "日"][j] +
          " · " +
          (18 + i) +
          ":00</small></div>",
      )
      .join("") +
    '</div><h3>品牌合作询价</h3><form><label><input required name="brand" placeholder="品牌名称" maxlength="80">品牌</label><label><input required name="email" type="email" placeholder="name@brand.com">邮箱</label><label><input required name="brief" placeholder="想合作的内容" maxlength="240">需求</label><label class="consent"><input required type="checkbox"> 同意提交本次演示询价</label><button type="submit">提交询价 ↗</button></form>';
  if (previous) {
    let prev = previous;
    $$(".sector").forEach((el, j) => {
      let before = Object.values(prev.pillars),
        after = Object.values(a.pillars),
        start = before.slice(0, j).reduce((s, n) => s + n, 0) * 360 - 90,
        end = after.slice(0, j).reduce((s, n) => s + n, 0) * 360 - 90;
      anim(
        el,
        [
          {
            strokeDasharray: before[j] * 360 + " 360",
            transform: "rotate(" + start + "deg)",
          },
          {
            strokeDasharray: after[j] * 360 + " 360",
            transform: "rotate(" + end + "deg)",
          },
        ],
        { duration: 700 },
      );
    });
    let start = performance.now(),
      el = $("#followers");
    function tick(now) {
      let t = reduce() ? 1 : Math.min(1, (now - start) / 500);
      el.textContent = Math.round(
        prev.followers + (a.followers - prev.followers) * t,
      ).toLocaleString();
      if (t < 1 && el.isConnected) requestAnimationFrame(tick);
    }
    tick(start);
  }
  let chart = $("#chart"),
    idx = 0;
  function point(n) {
    idx = Math.max(0, Math.min(29, n));
    let [x, y] = points(a)[idx];
    $("#point").setAttribute("cx", x);
    $("#point").setAttribute("cy", y);
    $("#point").setAttribute("visibility", "visible");
    chart.querySelector("output").textContent =
      "+" +
      a.growth30[idx].toLocaleString() +
      " · 11/" +
      String(idx + 1).padStart(2, "0");
  }
  chart.onpointermove = (e) =>
    point(
      Math.round(
        ((e.clientX - chart.getBoundingClientRect().left) / chart.clientWidth) *
          29,
      ),
    );
  chart.onkeydown = (e) => {
    if (["ArrowLeft", "ArrowRight"].includes(e.key)) {
      e.preventDefault();
      point(idx + (e.key === "ArrowRight" ? 1 : -1));
    }
  };
  chart.onpointerleave = () => {
    chart.querySelector("output").textContent = "";
    $("#point").setAttribute("visibility", "hidden");
  };
  let form = $("form");
  form.onsubmit = (e) => {
    e.preventDefault();
    let b = form.querySelector("button");
    if (b.disabled) return;
    b.disabled = true;
    b.textContent = "Sending…";
    state.enquiries.push({
      account: a.id,
      ...Object.fromEntries(new FormData(form)),
    });
    setTimeout(() => {
      form.reset();
      b.textContent = "Sent ✓";
      b.disabled = false;
      toast("合作询价已记录（演示）");
    }, 800);
  };
}
function action(a) {
  let [k, v] = a.split(":");
  if (k === "acc" && v !== state.account) {
    previous = current();
    state.account = v;
    render();
  }
  if (k === "menu")
    dialog(
      "账号导航",
      '<nav class="menu">' +
        [
          ["profile", "账号档案"],
          ["analytics", "内容表现"],
          ["editorial", "本周编辑台"],
        ]
          .map(([id, t]) => btn(t + " ↗", "jump:" + id))
          .join("") +
        "</nav>",
    );
  if (k === "jump") {
    $("dialog").close();
    document
      .getElementById(v)
      .scrollIntoView({ block: "start", behavior: "smooth" });
  }
  if (k === "hit") {
    let h = current().hits[+v];
    dialog(
      h.title,
      StudioArt.scene("desk", +v) +
        "<p>" +
        h.date +
        " · " +
        h.views +
        " 播放</p>",
    );
  }
}
window.App = { state };
render();
