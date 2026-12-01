// 离线演示数据，字段单位与页面标签一致。
const plats = ["淘宝", "抖店", "拼多多", "亚马逊"];
const platform = Array.from({ length: 12 }, (_, i) => ({
  id: i ? "TX" + (2846 + i) : "DY2846",
  plat: plats[(i + 1) % 4],
  amount: i ? 120 + i * 8 : 231.83,
  date: "11-28",
}));
window.REC_MOCK = {
  platforms: plats,
  total: 1248,
  rows: {
    platform,
    bank: platform.map((p, i) => ({
      id: "B" + (9921 + i),
      amount: +(p.amount - ([7.17, 48, 12][i] || 0)).toFixed(2),
      match: p.id,
      date: "11-30",
    })),
  },
  diffs: platform
    .slice(0, 3)
    .map((p, i) => ({
      id: "d" + (i + 1),
      ref: p.id,
      delta: -[7.17, 48, 12][i],
      kind: ["手续费多扣", "重复扣款", "少结"][i],
    })),
  byPlatform: { 淘宝: 120, 抖店: 7.17, 拼多多: 48, 亚马逊: 312 },
};
