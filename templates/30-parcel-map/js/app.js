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
  const { hubs, lanes } = PARCEL_MOCK,
    state = { lane: null, compare: false };
  const hub = (id) => hubs.find((h) => h.id === id),
    name = (l) => hub(l.from).name + " → " + hub(l.to).name;
  function render() {
    let art =
      '<path fill="#fff" opacity=".38" d="M65 278l61-20 28-64 63 15 32-59 74 17 23 45 76 18 44 43 59-4 41-46 48 7 48-40 21-105 70-35 38 40 75-15 45 43-37 67-54 7-19 47-75 22-14 53 47 29-29 31 23 54-41 73-21 65-67 33-31-19-32 48-68-16-46 16-49-35-43 26-52-58-61-6-12-45-69-13-59-55-38-48z"/>';
    lanes.forEach((l, i) => {
      const a = hub(l.from),
        b = hub(l.to),
        d =
          "M" +
          a.x +
          " " +
          a.y +
          " Q" +
          (a.x + b.x) / 2 +
          " " +
          (Math.min(a.y, b.y) - 95) +
          " " +
          b.x +
          " " +
          b.y,
        delay = l.delayed > 30;
      art +=
        '<g class="route" data-lane="' +
        l.id +
        '" opacity="' +
        (!state.lane || state.lane === l.id ? 1 : 0.25) +
        '"><path d="' +
        d +
        '" stroke="transparent" stroke-width="22" fill="none"/>' +
        (state.compare ? l.carriers : [l.onTime])
          .map(
            (v, j) =>
              '<path class="subline" d="' +
              d +
              '" transform="translate(0 ' +
              j * 7 +
              ')" fill="none" stroke="' +
              (state.compare
                ? ["#ffda00", "white", "#7fd1c8"][j]
                : delay
                  ? "#ff5a4e"
                  : "#ffda00") +
              '" stroke-width="' +
              (state.compare ? 2 + v : state.lane === l.id ? 5 : 3) +
              '" ' +
              (!state.compare && delay ? 'stroke-dasharray="6 4"' : "") +
              "/>",
          )
          .join("") +
        (motion
          ? '<polygon points="0,-5 11,0 0,5" fill="' +
            (delay ? "#ff5a4e" : "#ffda00") +
            '"><animateMotion dur="' +
            (delay ? 7 : 4 + i / 4) +
            's" repeatCount="indefinite" rotate="auto" path="' +
            d +
            '"/></polygon>'
          : "") +
        "</g>";
    });
    const symbols = [
      "M-13-4h17v12h-17zm17 4h6l5 5v3H4m-12 1v3m16-3v3",
      "M-17 5l15-7 3-12 4 1 1 10 12 5-1 3-13-2-6 7-3-1 2-8-13 5z",
      "M-10-10h20v18h-20zm0 9h20m-16 14 4-6m8 6-4-6",
    ];
    art += [
      [285, 289],
      [800, 302],
      [456, 543],
    ]
      .map(
        ([x, y], i) =>
          '<g transform="translate(' +
          x +
          " " +
          y +
          ')"><g class="transport"><circle r="24" fill="white"/><path d="' +
          symbols[i] +
          '" fill="none" stroke="#002a35" stroke-width="2.5"/></g></g>',
      )
      .join("");
    art +=
      '<g transform="translate(546 395)"><rect x="-26" y="-14" width="52" height="27" rx="13" fill="#a8302a"/><text text-anchor="middle" y="6" fill="white" style="font-size:17px">+37</text></g>';
    $("map").innerHTML =
      art +
      hubs
        .map(
          (h) =>
            '<g transform="translate(' +
            h.x +
            " " +
            h.y +
            ')"><circle r="10" fill="#ffda00"/><circle r="4" fill="#002a35"/><text x="12" y="19">' +
            h.name +
            "</text></g>",
        )
        .join("");
    $("routes").innerHTML = [...lanes]
      .sort((a, b) => b.delayed - a.delayed)
      .map(
        (l) =>
          '<button class="item ' +
          (l.delayed > 30 ? "danger" : "") +
          '" data-lane="' +
          l.id +
          '"><b>' +
          name(l) +
          "</b><span>" +
          l.hours +
          "h · " +
          (l.delayed > 30 ? "延误 " + l.delayed : "准时") +
          "</span></button>" +
          (state.compare
            ? '<p class="carrier">甲 / 乙 / 丙　' +
              l.carriers.map((x) => Math.round(x * 100) + "%").join(" · ") +
              "</p>"
            : "") +
          (state.lane === l.id
            ? Array.from(
                { length: 8 },
                (_, i) =>
                  '<p class="ship">YT••' +
                  (8260 + i) +
                  "　" +
                  hub(l.from).name +
                  "转运　预计 " +
                  (10 + i) +
                  ":30</p>",
              ).join("")
            : ""),
      )
      .join("");
    buttons("[data-lane]", (b) => select(b.dataset.lane));
    $("compare").setAttribute("aria-pressed", state.compare);
  }
  function select(id) {
    state.lane = id;
    render();
  }
  $("compare").onclick = () => {
    state.compare = !state.compare;
    render();
  };
  $("export").onclick = () => {
    const rows = lanes
      .filter((l) => l.delayed > 30)
      .flatMap((l) =>
        Array.from({ length: l.delayed }, (_, i) =>
          [l.id, "YT••" + (8260 + i), l.hours].join(","),
        ),
      );
    const url = URL.createObjectURL(
      new Blob(["\uFEFF线路,单号,时效\n" + rows.join("\n")], {
        type: "text/csv",
      }),
    );
    const a = document.createElement("a");
    a.href = url;
    a.download = "重点延误清单.csv";
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    note("已生成 " + rows.length + " 条重点延误清单（演示）");
  };
  render();
  window.App = { state, select };
  $("reset").onclick = () => {
    location.reload();
  };
})();
