// 离线演示数据，字段单位与页面标签一致。
const ticket = (i) => ({
  id: "RT-" + (2846 + i),
  date: i < 3 ? "01 DEC" : "30 NOV",
  buyer: ["Mia", "Lin", "Noa", "Kay", "Zen"][i % 5],
  type: ["退货退款", "换货", "补发"][i % 3],
  amount: [239, 168, 99][i % 3],
  reason: ["夹子松动", "包装破损", "灯泡不亮", "颜色不符", "配件缺失"][i % 5],
  hue: ["#c76b4a", "#556589", "#80976f", "#b9808a", "#607e7e"][i % 5],
  evidence: ["夹子特写", "外包装", "聊天记录"],
  ai: { risk: i === 1 ? "high" : "low" },
});
window.AFTER_MOCK = {
  tabs: ["待审", "待寄回", "待退款", "已完成"],
  tickets: {
    待审: Array.from({ length: 5 }, (_, i) => ticket(i)),
    待寄回: [5, 6, 7].map(ticket),
    待退款: [8, 9].map(ticket),
    已完成: [],
  },
};
