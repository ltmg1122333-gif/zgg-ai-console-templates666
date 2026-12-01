// SKU 原始资料、平台展示规则及模拟处理时长。
window.PIPE_MOCK = {
  skus: [
    {
      id: "LM-FD-02",
      name: "折叠护眼台灯",
      rawTitle: "工厂直销 爆款 折叠LED护眼台灯 学生宿舍卧室床头 USB充电 包邮",
      enTitle: "Foldable LED Desk Lamp, Eye-Caring, USB Rechargeable",
      priceCny: 68,
      issues: [{ platform: "amazon", field: "cert", label: "缺 CE 认证" }],
    },
    {
      id: "LM-CL-05",
      name: "夹式阅读灯",
      rawTitle: "工厂直销 夹式阅读灯 书桌床头可调光 包邮",
      enTitle: "Clip-On Reading Light, Adjustable Arm",
      priceCny: 49,
      issues: [{ platform: "douyin", field: "size", label: "缺尺码表" }],
    },
    {
      id: "LM-BL-01",
      name: "暖光灯泡",
      rawTitle: "工厂直销 节能暖白光 LED 灯泡 家用螺口 包邮",
      enTitle: "Warm LED Bulb, Soft Amber Light",
      priceCny: 25,
      issues: [],
    },
  ],
  stations: [
    ["fetch", "采集"],
    ["translate", "翻译"],
    ["price", "定价"],
    ["image", "图片适配"],
    ["comply", "合规检查"],
  ].map(([id, name]) => ({ id, name })),
  platforms: [
    ["taobao", "淘宝", "#ff6a1a", "CNY", "ZH", "1:1"],
    ["douyin", "抖店", "#fe2c55", "CNY", "ZH", "3:4"],
    ["amazon", "亚马逊", "#ffb020", "USD", "EN", "1:1 白底"],
    ["shopee", "Shopee", "#f2553b", "SGD", "EN", "1:1"],
  ].map(([id, name, color, currency, lang, ratio]) => ({
    id,
    name,
    color,
    currency,
    lang,
    ratio,
  })),
  fields: ["标题", "主图比例", "价格/币种", "属性", "尺码表", "产品认证"],
  fx: { USD: 0.138, SGD: 0.186 },
  markup: 1.4,
  stationMs: 1100,
  travelMs: 600,
};
