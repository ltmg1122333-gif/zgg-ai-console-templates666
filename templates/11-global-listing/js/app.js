const state = { site: "us", sites: data.sites, plan: "month" },
  codes = Object.keys(state.sites),
  fields = Object.keys(data.source),
  names = [
    "商品标题",
    "五点描述 01",
    "五点描述 02",
    "五点描述 03",
    "五点描述 04",
    "五点描述 05",
    "搜索词",
  ];
let writing = null,
  switchTimer;
function issues(id) {
  let s = state.sites[id],
    list = [];
  for (let k of fields) {
    if (s.fields[k].length > s.limits[k]) list.push({ k, type: "超出字数" });
    for (let word of Object.keys(s.banned))
      if (s.fields[k].includes(word)) list.push({ k, type: "禁用词", word });
    if (
      data.source[k].includes(data.glossary[0]) &&
      k === "b1" &&
      !s.fields[k].includes(data.glossary[codes.indexOf(id) + 1])
    )
      list.push({ k, type: "术语缺失" });
  }
  return list;
}
function annotated(str, term, s, limit = Infinity) {
  let words = Object.keys(s.banned),
    html = "";
  for (let i = 0; i < str.length;) {
    const w = [term, ...words].find((v) => v && str.startsWith(v, i));
    if (i === limit) html += '<span class="overflow">';
    if (w && i + w.length <= limit) {
      html +=
        w === term
          ? '<mark tabindex="0">' + esc(w) + "</mark>"
          : '<button class="banned" data-act="advice" title="绝对化用语，建议替换为 praktische">' +
            esc(w) +
            "</button>";
      i += w.length;
    } else html += esc(str[i++]);
  }
  return html + (str.length > limit ? "</span>" : "");
}
const horizon =
  '<svg class="horizon" viewBox="0 0 1200 220" preserveAspectRatio="none" aria-hidden="true"><defs><linearGradient id="skyglow"><stop stop-color="#9daabc" stop-opacity="0"/><stop offset=".6" stop-color="#9daabc" stop-opacity=".48"/><stop offset="1" stop-color="#ddc799" stop-opacity=".12"/></linearGradient></defs><path d="M0 150l100-28 95 23 139-34 116 19 97-54 116 34 133-82 134 60 70-22 100 45 100-41v150H0z" fill="url(#skyglow)"/><path d="M0 201l157-27 111 8 125-34 134 20 146-39 100 13 129-39 95 30 94-16 109 35v70H0z" fill="#13232e"/><path d="M0 209l170-13 118 4 115-15 95 10 205-23 115 6 154-14 228 13v43H0z" fill="#0c1623"/></svg>';
$("main").innerHTML =
  '<section class="hero">' +
  horizon +
  '<div class="tag">Localization studio　 /　LM-FD</div><h1>一条 Listing，<i id="headline"></i></h1></section><div class="work"><nav id="rail"></nav><section class="paper"><div class="caption"><b>字段对照</b><span>中文原文</span><span id="target"></span></div><div id="rows"></div></section><aside><div class="tag">Quality review</div><h2>站点检查</h2><div id="checks"></div><div class="plans"></div></aside></div>';
function rail() {
  $("#rail").innerHTML = codes
    .map((id) => {
      let n = issues(id).length;
      return btn(
        "<b>" +
          id.toUpperCase() +
          "</b><span>" +
          state.sites[id].name +
          '</span><em class="' +
          (n ? "bad" : "ok") +
          '">' +
          (n ? "! " + n : "✓") +
          "</em>",
        "site:" + id,
        id === state.site ? "chosen" : "",
      );
    })
    .join("");
}
function check() {
  let list = issues(state.site);
  state.issues = list;
  $("#checks").innerHTML =
    '<div class="review ' +
    (list.length ? "bad" : "ok") +
    '">' +
    (list.length ? "! " + list.length + " 项待处理" : "✓ 全部通过") +
    "</div>" +
    list
      .map((x) =>
        btn(names[fields.indexOf(x.k)] + " · " + x.type + " ↗", "goto:" + x.k),
      )
      .join("") +
    "<small>校验长度、禁用词与术语一致性</small>";
  rail();
}
function render() {
  let s = state.sites[state.site],
    term = data.glossary[codes.indexOf(state.site) + 1];
  $("#headline").textContent = s.headline;
  $("#target").textContent = s.name + "译文";
  $("#rows").innerHTML = fields
    .map(
      (k, i) =>
        '<article id="' +
        k +
        '" style="--i:' +
        i +
        '"><div class="meta">' +
        names[i] +
        '</div><div class="source">' +
        annotated(data.source[k], data.glossary[0], { banned: {} }) +
        '</div><div class="translation"><div class="text">' +
        annotated(s.fields[k], term, s, s.limits[k]) +
        '</div><div class="meter"><i style="width:' +
        Math.min(100, (s.fields[k].length / s.limits[k]) * 100) +
        '%"></i></div><div class="between"><small>' +
        s.fields[k].length +
        "/" +
        s.limits[k] +
        "</small>" +
        btn("✦ AI 重写", "write:" + k) +
        "</div>" +
        (Object.keys(s.banned).some((w) => s.fields[k].includes(w))
          ? btn("一键替换", "replace:" + k, "fix")
          : "") +
        "</div></article>",
    )
    .join("");
  $(".plans").innerHTML = ["month", "year"]
    .map((p, i) =>
      btn(
        "<small>" +
          (i ? "全站点 · 省 ¥40" : "按站点") +
          "</small><strong>¥" +
          (i ? "200" : "20") +
          "</strong> / " +
          (i ? "年" : "月") +
          (state.plan === p ? " ✓" : ""),
        "plan:" + p,
      ),
    )
    .join("");
  check();
}
function stopWrite() {
  if (writing) {
    clearInterval(writing.timer);
    state.sites[writing.id].fields[writing.k] = writing.old;
    writing = null;
  }
}
function write(k) {
  stopWrite();
  let id = state.site,
    s = state.sites[id],
    next = s.rewrite[k],
    old = s.fields[k],
    i = 0;
  writing = { id, k, old };
  let row = document.getElementById(k);
  row.querySelector('[data-act^="write"]').disabled = true;
  const step = () => {
    i = reduce() ? next.length : i + 1;
    s.fields[k] = next.slice(0, i);
    row.querySelector(".text").textContent = s.fields[k];
    row.querySelector("small").textContent = i + "/" + s.limits[k];
    row.querySelector(".meter i").style.width =
      Math.min(100, (i / s.limits[k]) * 100) + "%";
    if (i >= next.length) {
      clearInterval(writing.timer);
      writing = null;
      render();
      toast("重写完成，已重新检查");
    }
  };
  writing.timer = setInterval(step, 20);
}
function action(a) {
  let [op, k] = a.split(":");
  if (op === "site") {
    if (k === state.site) return;
    stopWrite();
    clearTimeout(switchTimer);
    state.site = k;
    render();
    for (let el of [$("#headline"), ...$$(".translation")])
      anim(
        el,
        [
          { opacity: 0, filter: "blur(7px)", transform: "translateY(18px)" },
          { opacity: 1, filter: "none", transform: "none" },
        ],
        {
          duration: 900,
          delay:
            el === $("#headline") ? 0 : $$(".translation").indexOf(el) * 80,
          fill: "backwards",
        },
      );
  }
  if (op === "goto") {
    let row = document.getElementById(k);
    row.scrollIntoView({ block: "center", behavior: "smooth" });
    anim(row, [{ background: "#8b7258" }, { background: "transparent" }], 900);
  }
  if (op === "write") write(k);
  if (op === "advice")
    dialog(
      "用词建议",
      "<p>「beste」属于绝对化用语，可改为「praktische」。</p>" +
        btn("一键替换", "replace:b2", "primary"),
    );
  if (op === "replace") {
    if ($("dialog").open) $("dialog").close();
    stopWrite();
    let s = state.sites[state.site];
    for (let [word, repl] of Object.entries(s.banned))
      s.fields[k] = s.fields[k].replaceAll(word, repl);
    render();
    toast("已更新译文");
  }
  if (op === "plan") {
    state.plan = k;
    render();
    toast("已选择演示套餐");
  }
}
for (let [on, off] of [
  ["pointerover", "pointerout"],
  ["focusin", "focusout"],
]) {
  document.addEventListener(on, (e) => {
    if (e.target.matches("mark"))
      e.target.closest("article").classList.add("paired");
  });
  document.addEventListener(off, (e) => {
    if (e.target.matches("mark"))
      e.target.closest("article").classList.remove("paired");
  });
}
window.App = { state, issues };
render();
