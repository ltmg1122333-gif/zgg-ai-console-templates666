// 离线演示数据，字段单位与页面标签一致。
window.FORECAST_MOCK = {
  safety: 300,
  skus: [
    ["LM-FD-02", "折叠台灯", 1032, 86, 0, [1032, 845, 610, 380, 120, 0]],
    ["LM-FD-01", "夹式夜读灯", 680, 49, 120, [680, 612, 530, 350, 230, 84]],
    ["LM-BL-03", "暖光灯泡", 0, 65, 600, [0, 360, 290, 210, 130, 40]],
    ["BK-RD-01", "原木书挡", 1740, 52, 200, [1740, 1500, 1370, 1140, 920, 744]],
  ].map(([id, name, stock, daily, inbound, weeks]) => ({
    id,
    name,
    stock,
    daily,
    inbound,
    weeks,
    wh: "杭州仓",
    band: [weeks.map((v) => Math.max(0, v - 80)), weeks.map((v) => v + 110)],
  })),
};
