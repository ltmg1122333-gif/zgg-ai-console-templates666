"use strict";
const $ = (s) => document.querySelector(s),
  $$ = (s) => Array.from(document.querySelectorAll(s)),
  copy = (o) => JSON.parse(JSON.stringify(o)),
  money = (v) => Number(v).toFixed(2),
  esc = (s) =>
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
const B = (label, act, cls = "") =>
  '<button type="button" data-act="' +
  esc(act) +
  '" class="' +
  cls +
  '">' +
  label +
  "</button>";
function modal(title, body) {
  let d = $("dialog");
  d.innerHTML =
    '<div class="spread"><h2>' +
    esc(title) +
    "</h2>" +
    B("×", "close", "close") +
    "</div>" +
    body;
  if (!d.open) d.showModal();
}
let toastTimer;
function toast(msg) {
  $("#toast").textContent = msg;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => ($("#toast").textContent = ""), 2800);
}
document.addEventListener("click", (e) => {
  let b = e.target.closest("[data-act]");
  if (!b) return;
  let a = b.dataset.act;
  if (a === "close") $("dialog").close();
  else if (a === "reset") location.reload();
  else action(a, b);
});
window.Adapter = {
  load: function () {
    return copy(window[document.body.dataset.mock]);
  },
  save: function (data) {
    return Promise.resolve(copy(data));
  },
};

function animateNumber(el, from, to, format) {
  if (!el) return;
  cancelAnimationFrame(el._frame);
  if (
    !Number.isFinite(from) ||
    matchMedia("(prefers-reduced-motion: reduce)").matches
  ) {
    el.textContent = format(to);
    return;
  }
  let start = performance.now();
  function step(now) {
    let t = Math.min(1, (now - start) / 250),
      v = from + (to - from) * (1 - (1 - t) ** 3);
    el.textContent = format(v);
    if (t < 1) el._frame = requestAnimationFrame(step);
  }
  step(start);
}
