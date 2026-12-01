// 金额单位为元，endsIn 为剩余秒数，units 为成交件数。
window.WAR_MOCK = {
  event: "DOUBLE·11",
  endsIn: 11565,
  gmv: 286420118,
  target: 350000000,
  milestones: [300000000],
  tickMs: 1200,
  hourly: [
    { h: "20:00", gmv: 38200000, delta: 0.12 },
    { h: "19:00", gmv: 34000000, delta: 0.09 },
  ],
  heroes: [
    {
      id: "h1",
      name: "LUMO 台灯",
      units: 227,
      rank: 2,
      stock: 486,
      channel: "搜索",
    },
    {
      id: "h2",
      name: "雾岸保温杯",
      units: 195,
      rank: 3,
      stock: 920,
      channel: "达人",
    },
    {
      id: "h3",
      name: "月湾阅读灯",
      units: 312,
      rank: 1,
      stock: 683,
      channel: "直播",
    },
  ],
  alerts: [
    { time: "20:41", text: "台灯库存低于 500", color: "#ff5852" },
    { time: "20:38", text: "客服排队超过 120 人", color: "#edb40b" },
    { time: "20:31", text: "支付成功率 98.1%", color: "#87cf9e" },
  ],
};
