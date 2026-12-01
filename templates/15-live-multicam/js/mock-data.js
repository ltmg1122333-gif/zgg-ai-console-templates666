// 本地演示数据；金额单位为元，时间线单位为秒。
window.LIVE_MOCK = {
  room: {
    title: "LUMO 夜读专场",
    startedAt: "20:00",
  },
  cams: [
    {
      id: "host",
      name: "主播近景",
      hue: "#F29B58",
      mic: true,
      speaking: true,
    },
    {
      id: "prod",
      name: "产品特写",
      hue: "#9CC5B8",
      mic: false,
      speaking: false,
    },
    {
      id: "wide",
      name: "直播全景",
      hue: "#a5a4cd",
      mic: false,
      speaking: false,
    },
    {
      id: "co",
      name: "副播",
      hue: "#d4a9c4",
      mic: true,
      speaking: false,
    },
    {
      id: "chat",
      name: "评论屏",
      hue: "#a6bfbb",
      mic: false,
      speaking: false,
    },
    {
      id: "data",
      name: "后台数据",
      hue: "#bbc4d8",
      mic: false,
      speaking: false,
    },
  ],
  stats: {
    online: 12480,
    gmv: 86210,
  },
  highlights: [],
};
