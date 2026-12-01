// 离线演示数据，字段单位与页面标签一致。
window.NEXUS_MOCK = {
  triggers: [
    [
      "tr1",
      "新差评（≤2 星）",
      true,
      ["ai-rootcause", "out-reply", "out-notify"],
    ],
    ["tr2", "库存低于安全线", true, ["ai-forecast", "out-replenish"]],
    ["tr3", "大促开始", false, ["ai-warroom", "out-notify"]],
    ["tr4", "退款超过 ¥500", true, ["ai-risk", "out-human"]],
  ].map(([id, name, on, route]) => ({ id, name, on, route })),
  outputs: ["生成回复", "通知产品组", "生成补货单", "转人工"].map(
    (name, i) => ({
      id: ["out-reply", "out-notify", "out-replenish", "out-human"][i],
      name,
    }),
  ),
  runs: Array.from({ length: 8 }, (_, i) => ({
    t: ["14:02", "13:47", "13:30", "13:16", "12:54", "12:20", "11:43", "11:02"][
      i
    ],
    trigger: "tr" + ((i % 4) + 1),
    out: ["out-reply", "out-replenish", "out-human", "out-notify"][i % 4],
    ok: i !== 2,
  })),
  stats: {
    runs24h: 142,
    success: 0.986,
    hourly: Array.from({ length: 24 }, (_, i) => 3 + ((i * 19) % 12)),
  },
  capabilities: [
    "差评归因（36）",
    "补货预测（32）",
    "客服草稿（34）",
    "财务对账（37）",
    "大促作战室（25）",
    "人群包（24）",
  ],
};
