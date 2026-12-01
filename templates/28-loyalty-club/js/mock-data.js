// stats 为累计行为，couponsThisMonth 是当前月已发券数。
window.LOYAL_MOCK = {
  members: ["Dasha", "Lin", "Mira", "Noa", "Yun"].map((name, i) => ({
    id: "m" + (i + 1),
    name,
    tier: i % 2 ? "silver" : "gold",
    pref: [
      "夜读灯 · 鼠尾草绿",
      "手冲杯 · 雾蓝",
      "木质书架 · 琥珀",
      "便携灯 · 暖棕",
      "阅读支架 · 杏色",
    ][i],
    hue: ["#e58a3a", "#9fbed3", "#deb466", "#ba9276", "#d7b08c"][i],
    stats: { orders: 154 - i * 21, reviews: 36 - i * 5, referrals: 12 - i * 2 },
    achievements: 12 - i * 2,
    favorites: [
      { name: i ? "陶瓷杯" : "折叠台灯", times: 7 - i },
      { name: "暖光灯泡", times: 4 },
    ],
    points: 2640 - i * 380,
    couponsThisMonth: i === 0 ? 1 : 0,
    lastActive: i === 3 ? "-34d" : "-2d",
  })),
  coupons: [
    { id: "c20", label: "无门槛券", amount: "¥20" },
    { id: "c50", label: "满 199 减 50", amount: "¥50" },
    { id: "ship", label: "免邮券", amount: "免邮" },
  ],
  community: { name: "夜读俱乐部", size: 312 },
};
