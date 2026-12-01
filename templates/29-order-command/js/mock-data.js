// grid 是演示批次，shippedRatio 是按订单量计算的比例，两种口径独立。
window.ORDER_MOCK = {
  today: { orders: 2846, shippedRatio: 0.68, avgShipHours: 4.2 },
  hourly: [
    48, 34, 26, 19, 16, 21, 44, 82, 129, 158, 141, 197, 205, 194, 186, 0, 0, 0,
    0, 0, 0, 0, 0, 0,
  ],
  ranges: Object.fromEntries(
    ["D", "W", "M"].map((id, i) => [
      id,
      {
        grid: Array.from({ length: 24 }, (_, j) => +(j < [16, 19, 22][i])),
        ratio: [68, 79, 92][i],
        hours: [4.2, 4.6, 4.4][i],
        volume: [2040, 15730, 64320][i],
      },
    ]),
  ),
  exceptions: [
    ["addr", "地址不全", 4],
    ["risk", "风控拦截", 2],
    ["unpaid", "超时未付", 7],
  ].map(([id, name, count], g) => ({
    id,
    name,
    count,
    orders: Array.from({ length: count }, (_, i) => ({
      id: "#" + (2846 - g * 10 - i),
      recipient: ["林", "周", "方", "沈"][i % 4] + "＊＊",
      reason: ["缺少门牌号", "收货信息异常，需核对身份", "订单超过支付期限"][g],
    })),
  })),
};
