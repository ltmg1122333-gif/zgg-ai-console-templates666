"use strict";
const $ = (s) => document.querySelector(s),
  $$ = (s) => Array.from(document.querySelectorAll(s)),
  clone = (o) => JSON.parse(JSON.stringify(o)),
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
const data = clone(window[document.body.dataset.mock]),
  reduce = () => matchMedia("(prefers-reduced-motion:reduce)").matches;
const btn = (title, act, cls = "", extra = "") =>
  '<button type="button" class="' +
  cls +
  '" data-act="' +
  esc(act) +
  '" ' +
  extra +
  ">" +
  title +
  "</button>";
function dialog(title, html) {
  const d = $("dialog");
  d.innerHTML =
    '<div class="between"><h2>' +
    esc(title) +
    "</h2>" +
    btn("×", "close", "close", 'aria-label="关闭"') +
    "</div>" +
    html;
  if (!d.open) d.showModal();
}
let toastTimer;
function toast(msg) {
  const el = $("#toast");
  el.textContent = msg;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => (el.textContent = ""), 2400);
}
function anim(el, frames, options) {
  if (el && !reduce()) return el.animate(frames, options);
}
document.addEventListener("click", (e) => {
  let b = e.target.closest("[data-act]");
  if (!b || b.disabled) return;
  const a = b.dataset.act;
  if (a === "close") $("dialog").close();
  else if (a === "reset") location.reload();
  else action(a, b);
});
