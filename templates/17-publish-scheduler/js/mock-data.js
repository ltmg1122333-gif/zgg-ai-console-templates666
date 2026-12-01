// 本地演示数据；金额单位为元，转化率使用小数。
window.SCHED_MOCK = {
  week: "2026-12-07",
  platforms: [
    {
      id: "dy",
      name: "抖音",
    },
    {
      id: "xhs",
      name: "小红书",
    },
    {
      id: "sph",
      name: "视频号",
    },
    {
      id: "bili",
      name: "B 站",
    },
  ],
  scheduled: [
    {
      id: "c1",
      title: "夜读开箱",
      platform: "dy",
      day: 0,
      hour: 10,
      status: "queued",
    },
    {
      id: "c2",
      title: "灯臂结构测评",
      platform: "sph",
      day: 0,
      hour: 20,
      status: "queued",
    },
    {
      id: "c3",
      title: "一盏灯的日常",
      platform: "bili",
      day: 2,
      hour: 17,
      status: "queued",
    },
    {
      id: "c4",
      title: "冬季桌面改造",
      platform: "xhs",
      day: 1,
      hour: 9,
      status: "queued",
    },
    {
      id: "c5",
      title: "主理人访谈",
      platform: "dy",
      day: 3,
      hour: 20,
      status: "queued",
    },
    {
      id: "c6",
      title: "折叠收纳技巧",
      platform: "bili",
      day: 4,
      hour: 16,
      status: "queued",
    },
    {
      id: "c7",
      title: "夜读问答",
      platform: "sph",
      day: 5,
      hour: 19,
      status: "queued",
    },
    {
      id: "c8",
      title: "周日精选",
      platform: "xhs",
      day: 6,
      hour: 20,
      status: "queued",
    },
  ],
  backlog: [
    {
      id: "c9",
      title: "三档色温对比",
    },
    {
      id: "c10",
      title: "旅行收纳挑战",
    },
    {
      id: "c11",
      title: "空间布光指南",
    },
    {
      id: "c12",
      title: "风扇拆解",
    },
    {
      id: "c13",
      title: "主理人手记",
    },
  ],
  failRule: {
    id: "c4",
    reason: "封面含站外二维码",
  },
};
