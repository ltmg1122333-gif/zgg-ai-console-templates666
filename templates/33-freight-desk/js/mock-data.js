// 离线演示数据，字段单位与页面标签一致。
window.FREIGHT_MOCK = {
  origins: ["深圳", "义乌", "宁波"],
  dests: ["ONT8 洛杉矶", "LGB8", "FTW1 达拉斯"],
  channels: [
    ["sea", "美森快船", "海运", 12, 16, 9.8, true],
    ["air", "空派专线", "空运", 7, 10, 32, true],
    ["rail", "中欧铁路", "铁路", 18, 25, 7.6, true],
    ["exp", "国际快递", "快递", 4, 6, 48, false],
  ].map(([id, name, mode, min, max, perKg, battery]) => ({
    id,
    name,
    mode,
    days: [min, max],
    perKg,
    battery,
  })),
  volDivisor: 6000,
};
