const state = {
    deals: data.deals,
    creators: data.creators,
    cat: "全部",
    stage: "all",
    fans: 0,
    price: 0,
    cvr: 0,
    opened: null,
  },
  labels = {
    invite: "邀约",
    sample: "寄样",
    shoot: "拍摄",
    publish: "发布",
    settle: "结算",
  },
  names = {
    invite: "等待回应",
    sample: "样品在途",
    shoot: "准备拍摄",
    publish: "内容已发布",
    settle: "已结算",
  };
let seq = 6;
function creator(id) {
  return data.creators.find((c) => c.id === id);
}
function visible() {
  return data.creators.filter(
    (c) =>
      (state.cat === "全部" || c.cat === state.cat) &&
      c.fans >= state.fans &&
      (!state.price || c.quote <= state.price) &&
      c.cvr >= state.cvr,
  );
}
function silk() {
  return (
    '<svg viewBox="0 0 360 460" preserveAspectRatio="xMidYMid slice" aria-hidden="true">' +
    Array.from({ length: 54 }, (_, i) => {
      let t = i / 53;
      return (
        '<path d="M' +
        (-100 + t * 120) +
        " 440 C " +
        (35 + t * 290) +
        " " +
        (230 - t * 220) +
        " " +
        (420 - t * 410) +
        " " +
        (480 - t * 270) +
        " " +
        (440 - t * 125) +
        " " +
        (13 + t * 150) +
        '" fill="none" stroke="hsl(' +
        (241 + t * 38) +
        " 63% " +
        (53 + 28 * Math.sin(t * Math.PI)) +
        '%)" opacity=".7" stroke-width="2.4"/>'
      );
    }).join("") +
    "</svg>"
  );
}
$("main").innerHTML =
  '<nav id="dots">' +
  ["合作概览", "达人库", "合作流程"]
    .map((s, i) =>
      btn("●", "panel:" + i, i === 0 ? "active" : "", 'aria-label="' + s + '"'),
    )
    .join("") +
  '</nav><div class="panels"><section class="hero">' +
  silk() +
  '<div class="between"><b class="logo">COLLAB</b>' +
  btn("≡", "menu", "", 'aria-label="导航"') +
  '</div><div class="covertext"><p class="tag">合作特辑　 /　VOL.12</p><h1>Collab</h1><div class="locale"><i></i> 杭州　·　2026.12</div></div><div class="bottom"><p>本月合作 <b>18</b>　 转化 <b>¥46 万</b></p>' +
  btn("新建合作　→", "new", "primary") +
  '</div></section><section class="library"><div class="tag">Creator directory</div><h2>This Week’s<br>Creators</h2><div class="between"><span>本期达人库</span>' +
  btn("条件筛选", "filters") +
  '</div><div class="cats"></div><div id="creators"></div></section><section class="pipe"><div class="tag">合作流程</div><h2>Pipeline</h2><div id="stages"></div><div id="deals"></div></section></div>';
function focusPanel(i) {
  let el = $$(".panels>section")[i];
  if (innerWidth <= 700) {
    let root = $(".panels");
    root.scrollTo({
      left: el.offsetLeft - root.offsetLeft,
      behavior: reduce() ? "instant" : "smooth",
    });
  } else el.scrollIntoView({ block: "nearest" });
  if ($("dialog").open) $("dialog").close();
}
function library() {
  $(".cats").innerHTML = ["全部", "家居", "数码", "美妆"]
    .map((x) => btn(x, "cat:" + x, x === state.cat ? "on" : ""))
    .join("");
  $("#creators").innerHTML =
    visible()
      .map(
        (c, j) =>
          '<button class="talent" draggable="true" data-act="person:' +
          c.id +
          '" data-id="' +
          c.id +
          '" style="--i:' +
          j +
          '"><div>' +
          portrait(data.creators.indexOf(c)) +
          "<small>" +
          c.tag +
          "</small></div><strong>" +
          c.name +
          '</strong><span class="' +
          (c.quote > data.budget ? "high" : "") +
          '">¥' +
          c.quote.toLocaleString() +
          " · " +
          (c.fans / 10000).toFixed(1) +
          "万粉</span><span>转化率 " +
          (c.cvr * 100).toFixed(1) +
          "%</span></button>",
      )
      .join("") || "<p>没有匹配的达人，请调整筛选条件。</p>";
}
function renderDeals() {
  let old = Object.fromEntries(
    $$(".deal").map((el) => [el.id, el.getBoundingClientRect()]),
  );
  $("#stages").innerHTML = ["all", ...data.stages]
    .map((s) =>
      btn(labels[s] || "全部", "stage:" + s, s === state.stage ? "on" : ""),
    )
    .join("");
  $("#deals").innerHTML = data.stages
    .filter((s) => state.stage === "all" || state.stage === s)
    .map((s) => {
      let list = state.deals.filter((d) => d.stage === s);
      return (
        '<div class="group"><small>' +
        labels[s] +
        "　" +
        list.length +
        "</small>" +
        list
          .map((d) => {
            let c = creator(d.creator),
              open = state.opened === d.id,
              late = s === "sample" && d.sampleSentAt === "-9d";
            return (
              '<article id="' +
              d.id +
              '" class="deal ' +
              (late ? "late" : "") +
              '">' +
              btn(
                "<span>" +
                  c.name +
                  " · " +
                  names[s] +
                  "</span><b>" +
                  (open ? "−" : "+") +
                  "</b>",
                "open:" + d.id,
                "expander",
                'aria-expanded="' + open + '"',
              ) +
              (late ? "<em>物流异常？已寄出 9 天</em>" : "") +
              (open
                ? '<div class="detail"><p>演示运单　LM-' +
                  d.id.toUpperCase() +
                  "</p><p>签收状态　" +
                  (late ? "等待签收" : s === "invite" ? "待寄样" : "已记录") +
                  "</p><p>拍摄截止　12 月 18 日</p>" +
                  (s === "settle"
                    ? "<strong>结算 ¥" +
                      Number(d.amount || 0).toLocaleString() +
                      "</strong>"
                    : btn(
                        s === "publish" ? "计算并结算" : "推进到下一阶段 →",
                        "advance:" + d.id,
                        "primary",
                      )) +
                  "</div>"
                : "") +
              "</article>"
            );
          })
          .join("") +
        "</div>"
      );
    })
    .join("");
  for (let el of $$(".deal")) {
    let r = old[el.id];
    if (r) {
      let dy = r.y - el.getBoundingClientRect().y;
      if (dy)
        anim(
          el,
          [{ transform: "translateY(" + dy + "px)" }, { transform: "none" }],
          350,
        );
    }
  }
}
function add(id) {
  if (!creator(id)) return;
  let existing = state.deals.find(
    (d) => d.creator === id && d.stage !== "settle",
  );
  if (existing) {
    toast("该达人已有进行中的合作");
    return;
  }
  let d = { id: "d" + seq++, creator: id, stage: "invite", sales: 0 };
  state.deals.push(d);
  state.stage = "all";
  state.opened = d.id;
  renderDeals();
  focusPanel(2);
  document.getElementById(d.id)?.scrollIntoView({ block: "nearest" });
  toast("已加入邀约");
}
function advance(d) {
  if (!d || d.stage === "settle") return;
  d.stage = data.stages[data.stages.indexOf(d.stage) + 1];
  if (d.stage === "settle")
    d.amount = creator(d.creator).quote + data.commission * d.sales;
  if (d.stage === "sample") d.sampleSentAt = "0d";
  if (state.stage !== "all") state.stage = d.stage;
  renderDeals();
  if (d.stage === "settle") {
    let el = document.querySelector("#" + d.id + " strong"),
      start = performance.now();
    function count(now) {
      let t = reduce() ? 1 : Math.min(1, (now - start) / 500);
      el.textContent = "结算 ¥" + Math.round(t * d.amount).toLocaleString();
      if (t < 1) requestAnimationFrame(count);
    }
    count(start);
  }
}
function action(a) {
  let [k, v] = a.split(":");
  if (k === "panel") focusPanel(+v);
  if (k === "cat") {
    state.cat = v;
    library();
  }
  if (k === "stage") {
    state.stage = v;
    renderDeals();
  }
  if (k === "open") {
    state.opened = state.opened === v ? null : v;
    renderDeals();
  }
  if (k === "new") {
    dialog(
      "新建合作",
      data.creators
        .map((c) =>
          btn(
            c.name + " · " + c.cat,
            "add:" + c.id,
            "",
            state.deals.some((d) => d.creator === c.id && d.stage !== "settle")
              ? "disabled"
              : "",
          ),
        )
        .join(""),
    );
  }
  if (k === "person") {
    let c = creator(v);
    dialog(
      c.name,
      "<p>" +
        c.cat +
        " · " +
        c.fans.toLocaleString() +
        " 粉丝</p><p>报价 ¥" +
        c.quote.toLocaleString() +
        " · 转化率 " +
        (100 * c.cvr).toFixed(1) +
        "%</p>" +
        btn("加入邀约", "add:" + v, "primary"),
    );
  }
  if (k === "add") {
    if ($("dialog").open) $("dialog").close();
    add(v);
  }
  if (k === "advance") {
    let d = state.deals.find((x) => x.id === v);
    if (d.stage === "publish")
      dialog(
        "确认演示结算",
        "<p>报价 ¥" +
          creator(d.creator).quote +
          " + 转化 ¥" +
          d.sales +
          " × 佣金 " +
          data.commission * 100 +
          "%</p>" +
          btn("确认结算", "settle:" + v, "primary"),
      );
    else advance(d);
  }
  if (k === "settle") {
    $("dialog").close();
    advance(state.deals.find((d) => d.id === v));
  }
  if (k === "menu")
    dialog(
      "导航",
      ["合作概览", "达人库", "合作流程"]
        .map((t, i) => btn(t, "panel:" + i))
        .join(""),
    );
  if (k === "filters")
    dialog(
      "筛选达人",
      '<form id="criteria"><label>最低粉丝数<input type="number" min="0" name="fans" value="' +
        state.fans +
        '"></label><label>最高报价（0 为不限）<input type="number" min="0" name="price" value="' +
        state.price +
        '"></label><label>最低转化率（%）<input type="number" min="0" max="100" step=".1" name="cvr" value="' +
        state.cvr * 100 +
        '"></label><button>应用筛选</button></form>',
    );
}
document.addEventListener("submit", (e) => {
  if (e.target.id !== "criteria") return;
  e.preventDefault();
  let f = new FormData(e.target);
  state.fans = +f.get("fans");
  state.price = +f.get("price");
  state.cvr = +f.get("cvr") / 100;
  $("dialog").close();
  library();
});
$("#creators").ondragstart = (e) => {
  let c = e.target.closest(".talent");
  if (c) e.dataTransfer.setData("text/plain", c.dataset.id);
};
$(".pipe").ondragover = (e) => {
  e.preventDefault();
  $(".pipe").classList.add("over");
};
$(".pipe").ondrop = (e) => {
  e.preventDefault();
  $(".pipe").classList.remove("over");
  add(e.dataTransfer.getData("text/plain"));
};
document.addEventListener("dragend", () => $(".pipe").classList.remove("over"));
$(".panels").onscroll = () => {
  let root = $(".panels"),
    i = Math.round(
      root.scrollLeft / ($$(".panels>section")[0].offsetWidth + 12),
    );
  $$("#dots button").forEach((b, j) => b.classList.toggle("active", i === j));
};
window.App = { state, visible };
library();
renderDeals();
