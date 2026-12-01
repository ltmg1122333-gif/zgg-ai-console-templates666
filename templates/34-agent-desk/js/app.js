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
    queue: structuredClone(DESK_MOCK.queue),
    active: null,
    tab: "queue",
    callSeconds: 0,
  };
  const current = () => state.queue.find((c) => c.id === state.active);
  function tab(id) {
    state.tab = id;
    all(".screens .panel").forEach((p) =>
      p.classList.toggle("shown", p.id === id),
    );
    all("[data-tab]").forEach((e) =>
      e.setAttribute("aria-pressed", e.dataset.tab === id),
    );
  }
  function accept(id) {
    state.active = id;
    const c = current();
    c.accepted = true;
    c.version ??= 0;
    tab("chat");
    render();
  }
  function render() {
    const c = current();
    $("queueList").innerHTML = [...state.queue]
      .sort((a, b) => (b.mood === "angry") - (a.mood === "angry"))
      .map(
        (x) =>
          '<article class="qcard"><b>' +
          x.name +
          " · " +
          x.type +
          "</b><small>　" +
          (x.mood === "angry" ? "● 急需响应" : "等待 " + x.wait + "s") +
          '</small><button class="pill" data-c="' +
          x.id +
          '">' +
          (x.accepted ? "打开对话" : "滑动接入　›") +
          "</button></article>",
      )
      .join("");
    all("[data-c]").forEach((b) => {
      let start;
      b.onpointerdown = (e) => {
        start = e.clientX;
        b.setPointerCapture(e.pointerId);
      };
      b.onpointerup = (e) => {
        if (e.clientX - start > b.clientWidth * 0.8) accept(b.dataset.c);
      };
      b.onclick = () => accept(b.dataset.c);
    });
    $("call").disabled =
      $("text").disabled =
      $("send").querySelector("button").disabled =
        !c;
    if (!c) {
      $("messages").textContent = "接入会话后，可查看客户消息。";
      return;
    }
    $("who").textContent = c.name + " · " + c.type;
    $("messages").innerHTML =
      c.messages
        .map((m) => '<p class="bubble ' + m.from + '">' + esc(m.text) + "</p>")
        .join("") + (c.typing ? "<small>客户输入中…</small>" : "");
    $("messages").scrollTop = $("messages").scrollHeight;
    $("profile").textContent = c.name + " · " + c.tier;
    $("order").textContent =
      c.order.id + "　" + c.order.item + " ¥239 · 已签收 6 天";
    $("draft").innerHTML = c.adopted
      ? ""
      : "<small>AI 草稿 · 置信 " +
        (c.version ? 94 : 92) +
        "%</small><p>" +
        c.drafts[c.version] +
        '</p><button class="primary" id="adopt">采用</button><button id="rewrite">改写更温和</button><button id="regen">重新生成</button>';
    if ($("adopt")) {
      $("adopt").onclick = () => {
        c.adopted = true;
        send(c.drafts[c.version]);
      };
      $("rewrite").onclick = $("regen").onclick = () => {
        c.version = 1 - c.version;
        render();
      };
    }
    $("actions").innerHTML = ["补发配件", "退款", "优惠券"]
      .map((n) => '<button class="pill" data-a="' + n + '">' + n + "</button>")
      .join("");
    buttons("[data-a]", (b) => {
      show(
        "<h2>确认" +
          b.dataset.a +
          '？</h2><button id="ok" class="primary">确认</button>',
      );
      $("ok").onclick = () => {
        c.messages.push({
          from: "system",
          text: b.dataset.a + "已登记 · " + c.order.id,
        });
        $("dialog").close();
        render();
      };
    });
  }
  function send(text) {
    if (!text.trim() || !current()) return;
    const c = current();
    c.messages.push({ from: "agent", text });
    c.typing = (c.typing || 0) + 1;
    render();
    setTimeout(() => {
      c.messages.push({ from: "user", text: "好的，谢谢！" });
      c.typing--;
      if (current() === c) render();
    }, 1500);
  }
  $("send").onsubmit = (e) => {
    e.preventDefault();
    send($("text").value);
    $("text").value = "";
  };
  let timer = null,
    caller;
  function end() {
    if (timer === null) return;
    clearInterval(timer);
    timer = null;
    caller.messages.push({ from: "system", text: "视频通话 " + clock() });
    render();
  }
  function clock() {
    return (
      String(Math.floor(state.callSeconds / 60)).padStart(2, "0") +
      ":" +
      String(state.callSeconds % 60).padStart(2, "0")
    );
  }
  $("call").onclick = () => {
    caller = current();
    state.callSeconds = 0;
    show(
      '<section class="calling"><p>' +
        caller.name +
        ' · 本地模拟通话</p><b id="clock">00:00</b><button id="mute">静音</button><button id="hang" class="primary">挂断</button></section>',
    );
    timer = setInterval(() => {
      state.callSeconds++;
      $("clock").textContent = clock();
    }, 1000);
    $("mute").onclick = () => {
      $("mute").textContent =
        $("mute").textContent === "静音" ? "取消静音" : "静音";
    };
    $("hang").onclick = () => $("dialog").close();
  };
  $("dialog").addEventListener("close", end);
  $("tabs").innerHTML = ["queue", "chat", "client"]
    .map(
      (x, i) =>
        '<button class="pill" data-tab="' +
        x +
        '">' +
        ["队列", "对话", "客户"][i] +
        "</button>",
    )
    .join("");
  buttons("[data-tab]", (b) => tab(b.dataset.tab));
  accept("c1");
  tab("queue");
  window.App = { state, accept };
  $("reset").onclick = () => {
    location.reload();
  };
})();
