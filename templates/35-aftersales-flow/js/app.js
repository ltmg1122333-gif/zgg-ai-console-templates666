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
  const state = {
    tickets: structuredClone(AFTER_MOCK.tickets),
    tab: "待审",
    processed: 23,
    back: false,
  };
  const queue = () => state.tickets[state.tab];
  function art(t) {
    return (
      '<svg viewBox="0 0 440 250" aria-hidden="true"><circle cx="230" cy="112" r="105" fill="#fff" opacity=".12"/><g transform="rotate(-13 220 120)" stroke="#302f32" stroke-linejoin="round" stroke-width="6" fill="#e8daca"><path d="M222 190l16-90-47-42M170 63q16-37 45-8l11 16-64 10z"/><path d="M183 192q40-11 80 0v11h-80z"/></g><ellipse cx="224" cy="192" rx="45" ry="23" stroke="#fff" stroke-width="2" stroke-dasharray="5 4" fill="none"/><text x="15" y="32" fill="#fff" font-size="15">凭证 / ' +
      t.id +
      "</text></svg>"
    );
  }
  function render() {
    const q = queue(),
      t = q[0];
    all("[data-tab]").forEach((b) =>
      b.setAttribute("aria-pressed", b.dataset.tab === state.tab),
    );
    $("processed").textContent = "今日已处理 " + state.processed + " 单";
    $("date").textContent = t?.date || "—";
    $("ref").textContent = t?.id || "";
    $("buyer").textContent = t
      ? t.buyer + " · " + t.type + " · ¥" + t.amount
      : "";
    $("advice").textContent = t
      ? "AI 建议 · " + (t.ai.risk === "high" ? "人工复核" : "风险低")
      : "队列已清空";
    $("decisions").hidden = !t;
    $("approve").textContent = state.tab === "待审" ? "↓ 通过" : "确认流转";
    $("reject").hidden = state.tab !== "待审";
    if (!t) {
      $("stack").innerHTML =
        '<div class="empty"><span>◇</span>全部处理完毕 ☕</div>';
      return;
    }
    document.body.style.setProperty("--hue", t.hue);
    $("stack").innerHTML = q
      .slice(0, 3)
      .map(
        (a, i) =>
          '<button class="ticket" ' +
          (i ? 'disabled tabindex="-1"' : 'id="front"') +
          ' style="--t:' +
          a.hue +
          ";z-index:" +
          (3 - i) +
          ";transform:translateY(-" +
          i * 15 +
          "px) scale(" +
          (1 - i * 0.06) +
          ");filter:brightness(" +
          (1 - i * 0.22) +
          ')">' +
          art(a) +
          "<label>" +
          a.reason +
          "　·　凭证 3 张</label>" +
          (a.ai.risk === "high" ? "<em>疑似职业退货</em>" : "") +
          "</button>",
      )
      .join("");
    const b = $("front");
    if (state.back) {
      b.classList.add("back");
      b.innerHTML =
        "<h2>凭证记录</h2>" +
        art(t) +
        "<p>" +
        t.evidence.join("　/　") +
        "</p><p>物流节点 · 已签收 6 天</p>";
    }
    let sy,
      dy = 0;
    b.onpointerdown = (e) => {
      sy = e.clientY;
      dy = 0;
      b.setPointerCapture(e.pointerId);
    };
    b.onpointermove = (e) => {
      if (!b.hasPointerCapture(e.pointerId)) return;
      dy = e.clientY - sy;
      b.style.transform =
        "translateY(" +
        dy +
        "px) rotate(" +
        Math.max(-8, Math.min(8, dy / 14)) +
        "deg)";
    };
    b.onpointerup = (e) => {
      b.style.transform = "";
      if (Math.abs(dy) > 80) decide(dy > 0 ? "approve" : "reject");
      else if (Math.abs(dy) < 6) flip();
    };
    b.onpointercancel = () => (b.style.transform = "");
    b.onclick = (e) => {
      if (!e.detail) flip();
    };
  }
  function flip() {
    state.back = !state.back;
    render();
    if (motion)
      $("front").animate(
        [{ transform: "rotateY(90deg)" }, { transform: "rotateY(0)" }],
        350,
      );
  }
  function finish(reject, reason) {
    const departing = motion ? $("front").cloneNode(true) : null;
    const t = queue().shift();
    t.decision = reason || "已通过";
    const next = reject
      ? "已完成"
      : { 待审: "待寄回", 待寄回: "待退款", 待退款: "已完成" }[state.tab];
    if (next) state.tickets[next].push(t);
    state.processed++;
    state.back = false;
    render();
    if (departing) {
      departing.removeAttribute("id");
      departing.disabled = true;
      departing.style.pointerEvents = "none";
      departing.style.zIndex = 5;
      $("stack").append(departing);
      departing.animate(
        [
          { transform: "none", opacity: 1 },
          {
            transform:
              "translateY(" +
              (reject ? -115 : 115) +
              "%) rotate(" +
              (reject ? -6 : 6) +
              "deg)",
            opacity: 0,
          },
        ],
        { duration: 480, easing: "cubic-bezier(.5,0,.75,0)" },
      ).onfinish = () => departing.remove();
    }
    note(t.id + " · " + t.decision);
  }
  function decide(type) {
    if (!queue().length || state.tab === "已完成") return;
    if (type === "reject" && state.tab !== "待审") return;
    if (type === "reject") {
      show(
        "<h2>选择驳回原因</h2>" +
          ["凭证不全", "不符规则", "重复申请", "其他原因"]
            .map((s) => '<button data-r="' + s + '">' + s + "</button>")
            .join(""),
      );
      buttons("[data-r]", (b) => {
        $("dialog").close();
        finish(true, b.dataset.r);
      });
      return;
    }
    if (queue()[0].ai.risk === "high" && state.tab === "待审") {
      show(
        '<h2>高风险工单</h2><p>请核对凭证后确认通过。</p><button class="primary" id="confirm">确认通过</button>',
      );
      $("confirm").onclick = () => {
        $("dialog").close();
        finish(false);
      };
      return;
    }
    finish(false);
  }
  $("tabs").innerHTML = AFTER_MOCK.tabs
    .map((s) => '<button data-tab="' + s + '">' + s + "</button>")
    .join("");
  buttons("[data-tab]", (b) => {
    state.tab = b.dataset.tab;
    state.back = false;
    render();
    if (state.tab === "已完成") $("approve").hidden = true;
    else $("approve").hidden = false;
  });
  $("approve").onclick = () => decide("approve");
  $("reject").onclick = () => decide("reject");
  $("flip").onclick = flip;
  document.onkeydown = (e) => {
    if ($("dialog").open || !queue().length || e.target.closest("button,input"))
      return;
    if (["ArrowDown", "ArrowUp", " "].includes(e.key)) {
      e.preventDefault();
      if (e.key === " ") flip();
      else decide(e.key === "ArrowDown" ? "approve" : "reject");
    }
  };
  render();
  window.App = { state, decide };
  $("reset").onclick = () => {
    location.reload();
  };
})();
