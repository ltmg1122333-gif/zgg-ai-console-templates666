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
  const mock = CAMP_MOCK,
    state = {};
  let timer, drag;
  function date(day) {
    const d = new Date(mock.start + "T00:00:00Z");
    d.setUTCDate(d.getUTCDate() + day);
    return d.toISOString().slice(5, 10).replace("-", "/");
  }
  function bounds(i, list) {
    return (list.slice(0, i).reduce((n, p) => n + p.pct, 0) * mock.days) / 100;
  }
  function remap(item) {
    if (item.fixed) return item.day;
    const i = item.phase,
      start = bounds(i, mock.phases),
      length = (mock.phases[i].pct * mock.days) / 100;
    return Math.min(
      mock.days - 1,
      Math.floor(
        bounds(i, state.phases) +
          (((item.day - start + 0.5) / length) *
            state.phases[i].pct *
            mock.days) /
            100,
      ),
    );
  }
  function setSplit(i, pct) {
    if (!Number.isInteger(i) || i < 0 || i > 2 || !Number.isFinite(pct)) return;
    const left = state.phases[i],
      right = state.phases[i + 1],
      both = left.pct + right.pct;
    left.pct = Math.max(5, Math.min(both - 5, Math.round(pct)));
    right.pct = both - left.pct;
    state.events.forEach((e, j) => (e.day = remap(mock.events[j]) + e.offset));
    state.tasks.forEach((t, j) => (t.day = remap(mock.tasks[j])));
    drawSplits();
    schedule();
    tasks(true);
  }
  function drawSplits() {
    let total = 0;
    state.phases.forEach((p, i) => {
      const s = $("s" + i);
      s.style.width = p.pct + "%";
      count(s, p.pct, (n) => p.name + " " + Math.round(n) + "%", 180);
      total += p.pct;
      if (i < 3) {
        $("h" + i).style.left = total + "%";
        $("h" + i).setAttribute("aria-valuenow", p.pct);
      }
    });
  }
  function tasks(flash) {
    $("tasks").replaceChildren();
    state.tasks.forEach((t) => {
      let b = document.createElement("button");
      b.className = "task";
      b.id = t.id;
      b.setAttribute("aria-pressed", t.done);
      b.innerHTML =
        "<i>" +
        (t.done ? "✓" : "") +
        "</i><span>" +
        t.title +
        "</span><small>" +
        date(t.day) +
        "</small>";
      b.onclick = () => {
        t.done = !t.done;
        tasks(false);
        $(t.id).focus();
      };
      $("tasks").append(b);
      if (
        flash &&
        !reduced.matches &&
        t.day !== mock.tasks.find((x) => x.id === t.id).day
      )
        b.animate(
          [{ background: "#ffd85f66" }, { background: "transparent" }],
          450,
        );
    });
    count(
      $("done"),
      state.tasks.filter((t) => t.done).length,
      (n) => Math.round(n) + "/8",
      200,
    );
  }
  function meeting(e) {
    show(
      "<h2>" +
        e.title +
        "</h2><p>" +
        date(e.day) +
        " · " +
        e.start +
        "　" +
        e.people.join(" / ") +
        "</p><p>议程：确认" +
        state.phases[e.phase].name +
        '阶段交付与负责人。</p><button class="primary" id="move">改到明天 →</button>',
    );
    $("move").onclick = () => {
      e.offset++;
      e.day++;
      state.week = Math.floor(e.day / 7);
      dialog.close();
      schedule();
    };
  }
  function schedule() {
    const before = new Map(
      all(".event").map((b) => [b.id, b.getBoundingClientRect()]),
    );
    $("days").replaceChildren();
    $("week").textContent = date(state.week * 7);
    for (let i = 0; i < 7; i++) {
      let day = state.week * 7 + i,
        d = document.createElement("div");
      d.className = "day";
      d.innerHTML = "<small>" + date(day) + "</small>";
      state.events
        .filter((e) => e.day === day)
        .forEach((e) => {
          const b = document.createElement("button");
          b.className = "event" + (e.dark ? " dark" : "");
          b.id = e.id;
          b.innerHTML =
            e.start +
            "<br>" +
            e.title +
            "<span>" +
            e.people.join("·") +
            "</span>" +
            (e.day < bounds(e.phase, state.phases)
              ? '<b class="warn">● 早于阶段开始</b>'
              : "");
          b.onclick = () => meeting(e);
          d.append(b);
        });
      $("days").append(d);
    }
    all(".event").forEach((b) => {
      if (before.has(b.id) && !reduced.matches)
        b.animate(
          [
            {
              transform:
                "translateX(" +
                (before.get(b.id).left - b.getBoundingClientRect().left) +
                "px)",
            },
            { transform: "none" },
          ],
          400,
        );
    });
  }
  function ring() {
    const n = state.focus.seconds,
      progress = 1 - n / state.focus.total;
    let ticks = "";
    for (let i = Math.ceil(60 * progress); i < 60; i++)
      ticks +=
        '<path d="M90 18v8" transform="rotate(' +
        i * 6 +
        ' 90 90)" stroke="#898989"/>';
    $("ring").innerHTML =
      ticks +
      '<circle cx="90" cy="90" r="68" fill="none" stroke="#ffd85f" stroke-width="10" pathLength="100" stroke-dasharray="' +
      progress * 100 +
      ' 100" transform="rotate(-90 90 90)"/><text x="90" y="99" text-anchor="middle" font-size="28">' +
      String(Math.floor(n / 60)).padStart(2, "0") +
      ":" +
      String(n % 60).padStart(2, "0") +
      "</text>";
  }
  $("play").onclick = () => {
    if (timer) {
      clearInterval(timer);
      timer = null;
    } else {
      if (!state.focus.seconds) state.focus.seconds = 155;
      timer = setInterval(() => {
        state.focus.seconds--;
        ring();
        if (!state.focus.seconds) $("play").click();
      }, 1000);
    }
    $("play").textContent = timer ? "❚❚" : "▶";
  };
  $("rewind").onclick = () => {
    clearInterval(timer);
    timer = null;
    state.focus.seconds = 155;
    $("play").textContent = "▶";
    ring();
  };
  $("prev").onclick = () => {
    state.week = Math.max(0, state.week - 1);
    schedule();
  };
  $("next").onclick = () => {
    state.week = Math.min(
      Math.floor(Math.max(19, ...state.events.map((e) => e.day)) / 7),
      state.week + 1,
    );
    schedule();
  };
  $("burger").onclick = () =>
    document.querySelector(".top").classList.toggle("open");
  $("nav").innerHTML = ["总览", "阶段", "日程", "任务", "素材", "预算"]
    .map((n) => "<button>" + n + "</button>")
    .join("");
  all("nav button").forEach(
    (b) =>
      (b.onclick = () => {
        all("nav button").forEach((x) => x.classList.toggle("active", x === b));
        document.querySelector(".top").classList.remove("open");
      }),
  );
  $("rhythm").innerHTML = [35, 54, 47, 70, 98, 65, 42]
    .map((v) => '<i style="height:' + v + '%"></i>')
    .join("");
  $("accordion").innerHTML = [
    "预算｜¥ 128,000",
    "渠道｜搜索、达人、直播",
    "物料｜夜读主视觉 6 张",
    "风控｜备用库存 320 件",
  ]
    .map(
      (t) =>
        '<button aria-expanded="false">' +
        t.split("｜")[0] +
        "　＋</button><p hidden>" +
        t.split("｜")[1] +
        "</p>",
    )
    .join("");
  all("#accordion button").forEach(
    (b) =>
      (b.onclick = () => {
        const p = b.nextElementSibling;
        p.hidden = !p.hidden;
        b.setAttribute("aria-expanded", !p.hidden);
      }),
  );
  $("splits").innerHTML =
    mock.phases
      .map((_, i) => '<span class="seg" id="s' + i + '"></span>')
      .join("") +
    [0, 1, 2]
      .map(
        (i) =>
          '<button class="handle" role="slider" aria-label="调整' +
          mock.phases[i].name +
          '占比" id="h' +
          i +
          '"></button>',
      )
      .join("");
  all(".handle").forEach((h, i) => {
    h.onpointerdown = (e) => {
      if (e.button !== 0) return;
      drag = { id: e.pointerId, x: e.clientX, p: state.phases[i].pct };
      h.setPointerCapture(e.pointerId);
    };
    h.onpointermove = (e) => {
      if (drag?.id === e.pointerId)
        setSplit(
          i,
          drag.p + ((e.clientX - drag.x) / $("splits").clientWidth) * 100,
        );
    };
    h.onlostpointercapture = () => (drag = null);
    h.onkeydown = (e) => {
      if (["ArrowLeft", "ArrowRight"].includes(e.key)) {
        e.preventDefault();
        setSplit(i, state.phases[i].pct + (e.key === "ArrowLeft" ? -1 : 1));
      }
    };
  });
  function reset() {
    Object.assign(state, structuredClone(mock), { week: 0 });
    state.events.forEach((e) => (e.offset = 0));
    $("rewind").click();
    all("nav button")[0].click();
    all("#accordion p").forEach((p) => {
      p.hidden = true;
      p.previousElementSibling.setAttribute("aria-expanded", "false");
    });
    drawSplits();
    tasks(false);
    schedule();
  }
  $("reset").onclick = reset;
  reset();
  window.App = { state, setSplit, reset };
})();
