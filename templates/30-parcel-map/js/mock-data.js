// 离线演示数据，字段单位与页面标签一致。
window.PARCEL_MOCK = {
  hubs: [
    ["hz", "杭州", 760, 470],
    ["gz", "广州", 615, 617],
    ["cd", "成都", 375, 445],
    ["bj", "北京", 688, 248],
    ["wh", "武汉", 594, 450],
    ["xa", "西安", 500, 365],
  ].map(([id, name, x, y]) => ({ id, name, x, y })),
  lanes: [
    ["hz", "gz", 42, 3200, 12, 0.97],
    ["hz", "cd", 58, 2100, 37, 0.82],
    ["gz", "bj", 48, 4100, 8, 0.98],
    ["cd", "xa", 22, 2900, 3, 0.99],
    ["xa", "wh", 28, 2700, 2, 0.98],
    ["wh", "hz", 18, 3400, 5, 0.99],
  ].map(([from, to, hours, inTransit, delayed, onTime]) => ({
    id: from + "-" + to,
    from,
    to,
    hours,
    inTransit,
    delayed,
    onTime,
    carriers: [onTime, Math.min(0.99, onTime + 0.02), onTime - 0.03],
  })),
  totals: { inTransit: 18400, onTime: 0.96 },
};
