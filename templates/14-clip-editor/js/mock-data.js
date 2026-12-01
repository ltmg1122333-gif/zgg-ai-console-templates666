// 本地演示数据；金额单位为元，时间线单位为秒。
window.CLIP_MOCK = {
  duration: 18,
  bpm: 96,
  tracks: {
    video: [
      {
        id: "v1",
        start: 0,
        end: 4.2,
        scene: "开箱",
      },
      {
        id: "v2",
        start: 4.2,
        end: 7.5,
        scene: "展开",
      },
      {
        id: "v3",
        start: 7.5,
        end: 10.6,
        scene: "触控",
      },
      {
        id: "v4",
        start: 10.6,
        end: 14.2,
        scene: "夜读",
      },
      {
        id: "v5",
        start: 14.2,
        end: 18,
        scene: "收纳",
      },
    ],
    captions: [
      {
        id: "c1",
        start: 0.4,
        end: 2.4,
        text: "合上是一本书",
        unsafe: false,
      },
      {
        id: "c2",
        start: 4.3,
        end: 6.4,
        text: "打开是一整晚的光",
        unsafe: false,
      },
      {
        id: "c3",
        start: 8,
        end: 10.5,
        text: "三档色温，自在切换",
        unsafe: true,
      },
      {
        id: "c4",
        start: 13,
        end: 16.5,
        text: "为夜读留一盏灯",
        unsafe: false,
      },
    ],
    voice: {
      wave: "seed:7",
    },
    bgm: {
      wave: "seed:3",
    },
  },
  presets: [
    {
      id: "original",
      name: "原片",
      matrix: [1, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 1, 0],
    },
    {
      id: "warm",
      name: "暖阳",
      matrix: [
        1.12, 0, 0, 0, 0.04, 0, 1, 0, 0, 0, 0, 0, 0.87, 0, 0, 0, 0, 0, 1, 0,
      ],
    },
    {
      id: "film",
      name: "胶片",
      matrix: [
        0.84, 0.12, 0, 0, 0, 0, 1, 0.14, 0, 0, 0, 0, 0.87, 0, 0.05, 0, 0, 0, 1,
        0,
      ],
    },
    {
      id: "cold",
      name: "冷调",
      matrix: [
        0.8200000000000001, 0, 0, 0, 0, 0, 1.02, 0, 0, 0, 0, 0, 1.18, 0, 0.04,
        0, 0, 0, 1, 0,
      ],
    },
    {
      id: "night",
      name: "夜读",
      matrix: [
        0.5800000000000001, 0, 0, 0, 0, 0, 0.6599999999999999, 0, 0, 0, 0, 0,
        0.88, 0, 0.06, 0, 0, 0, 1, 0,
      ],
    },
  ],
};
