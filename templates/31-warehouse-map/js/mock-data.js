// 离线演示数据，字段单位与页面标签一致。
window.WH_MOCK = {
  warehouse: "杭州一号仓",
  zones: ["A", "B", "C", "COLD", "RETURN"],
  bins: {},
  sku: {
    "LM-FD-02": { name: "折叠台灯 · 鼠尾草绿" },
    "LM-BL-03": { name: "暖光灯泡" },
    "BK-RD-01": { name: "原木书挡" },
  },
  entrance: { x: 20, y: 600 },
  replenish: { max: 1200, step: 20 },
};
for (const z of WH_MOCK.zones) {
  WH_MOCK.bins[z] = Array.from({ length: 240 }, (_, i) => {
    const r = Math.floor(i / 20) + 1,
      c = (i % 20) + 1;
    return {
      id:
        z + "-" + String(r).padStart(2, "0") + "-" + String(c).padStart(2, "0"),
      r,
      c,
      cap: 400,
      qty: r === 12 && c === 3 ? 320 : (i * 91 + z.charCodeAt(0)) % 365,
      sku: Object.keys(WH_MOCK.sku)[(i + 2) % 3],
    };
  });
  WH_MOCK.bins[z][222].sku = "LM-FD-02";
}
