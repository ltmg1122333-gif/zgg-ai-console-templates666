const state = { index: 0, detail: false, items: data.items },
  items = state.items;
let colorTimer,
  inkTimer,
  touchX = 0;
function artwork(item, i) {
  let shade = ["#e2a5bb", "#a2c5eb", "#f8b088", "#cbdc7a", "#fff0a1"][i],
    body =
      '<rect width="320" height="320" fill="' +
      shade +
      '"/><path d="M-40 275L300-70l72 88L34 354z" fill="' +
      item.color +
      '" opacity=".37"/><circle cx="248" cy="109" r="95" fill="none" stroke="#fff" opacity=".32"/><text x="10" y="153" fill="' +
      item.color +
      '" font-size="152" font-weight="200" letter-spacing="-12" opacity=".38">0' +
      (i + 1) +
      "</text>" +
      StudioArt.object(item.art, shade) +
      '<text x="16" y="298" fill="#232022" font-size="10" letter-spacing="3">LUMO　 /　 EDITIONS</text>';
  return StudioArt.svg(body, "0 0 320 320");
}
$("main").innerHTML =
  '<section id="show"><div class="intro between"><div><div class="tag">首发视觉审阅　 /　冬季系列</div><h1 id="name"></h1><h2 id="cn"></h2></div><p id="desc"></p></div><div id="stage"></div><div class="arrows">' +
  btn("‹", "prev", "", 'aria-label="上一款"') +
  '<span id="count"></span>' +
  btn("›", "next", "", 'aria-label="下一款"') +
  '</div></section><section id="detail" hidden></section><section class="strip between"><div id="meta"></div><div class="row" id="actions"></div></section>';
$("#stage").innerHTML = items
  .map((it, i) =>
    btn(
      artwork(it, i) + '<span class="stamp">✓</span>',
      "card:" + i,
      "cover",
      'aria-label="' + esc(it.name) + '"',
    ),
  )
  .join("");
function paint(first = false) {
  let it = items[state.index],
    previous = getComputedStyle(document.body).backgroundColor;
  clearTimeout(colorTimer);
  clearTimeout(inkTimer);
  $("#wash")?.remove();
  document.body.style.backgroundColor = previous;
  let disk = document.createElement("div");
  disk.id = "wash";
  document.body.prepend(disk);
  disk.style.background = it.color;
  let duration = reduce() ? 0 : first ? 1400 : 2400;
  anim(
    disk,
    [
      { clipPath: "circle(0% at 50% 50%)" },
      { clipPath: "circle(150% at 50% 50%)" },
    ],
    { duration, easing: "cubic-bezier(.05,.7,.1,1)", fill: "both" },
  );
  inkTimer = setTimeout(
    () => document.body.classList.toggle("light", !it.dark),
    duration * 0.45,
  );
  colorTimer = setTimeout(() => {
    document.body.style.backgroundColor = it.color;
    disk.remove();
  }, duration);
}
function render() {
  let i = state.index,
    it = items[i],
    n = items.filter((x) => x.confirmed).length;
  $("#show").hidden = state.detail;
  $("#detail").hidden = !state.detail;
  $("#name").textContent = it.en;
  $("#cn").textContent = it.cn;
  $("#desc").textContent = it.desc;
  $("#count").textContent = "0" + (i + 1) + "　/　05";
  $$(".cover").forEach((el, j) => {
    let off = ((j - i + 7) % 5) - 2;
    el.dataset.pos = off;
    el.classList.toggle("checked", items[j].confirmed);
    el.tabIndex = Math.abs(off) > 1 ? -1 : 0;
  });
  $("#meta").innerHTML =
    "<small>首发时间</small><b>" +
    it.launch +
    "</b><small>主色</small><b>" +
    it.color +
    "</b><small>视觉确认</small><b>" +
    n +
    " / 5</b>";
  $("#actions").innerHTML =
    n === 5
      ? btn("5/5 已确认 · 去排期 ↗", "schedule")
      : btn(it.confirmed ? "✓ 已确认" : "确认首发视觉", "confirm", "confirm");
  if (state.detail)
    $("#detail").innerHTML =
      '<div class="record"><div class="disc">' +
      artwork(it, i) +
      '</div><div class="jacket">' +
      artwork(it, i) +
      '</div></div><div class="copy"><div class="tag">首发档案　 /　0' +
      (i + 1) +
      "</div><h1>" +
      it.en +
      "</h1><h2>" +
      it.cn +
      "</h2><p>" +
      it.desc +
      "</p><ul>" +
      it.usps.map((u) => "<li>" + u + "</li>").join("") +
      "</ul>" +
      btn("← 返回轮播", "back") +
      "</div>";
}
function go(d) {
  if (state.detail) return;
  state.index = (state.index + d + items.length) % items.length;
  paint();
  render();
}
function action(a) {
  let [k, arg] = a.split(":");
  if (k === "prev" || k === "next") go(k === "next" ? 1 : -1);
  if (k === "card") {
    if (+arg === state.index) {
      state.detail = true;
      render();
    } else go(+arg - state.index);
  }
  if (k === "back") {
    state.detail = false;
    render();
  }
  if (k === "confirm") {
    items[state.index].confirmed = true;
    render();
    toast("✓ 已确认首发视觉");
  }
  if (k === "schedule") toast("五款视觉已就绪，可进入 17 号排期台（演示）");
}
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape" && state.detail) action("back");
  if (e.key === "ArrowRight") go(1);
  if (e.key === "ArrowLeft") go(-1);
});
$("#stage").addEventListener(
  "touchstart",
  (e) => (touchX = e.touches[0].clientX),
  { passive: true },
);
$("#stage").addEventListener(
  "touchend",
  (e) => {
    let dx = e.changedTouches[0].clientX - touchX;
    if (Math.abs(dx) > 45) go(dx < 0 ? 1 : -1);
  },
  { passive: true },
);
window.App = { state, go };
render();
paint(true);
