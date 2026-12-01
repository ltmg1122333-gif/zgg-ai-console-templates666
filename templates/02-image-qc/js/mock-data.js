/* ==========================================================================
   02 · 商品图质检与返修台 —— 演示数据（全部本地模拟）
   --------------------------------------------------------------------------
   - product   商品与批次信息
   - issues    AI 成图里检出的问题：点位、聚焦区域（800×800 画布坐标）、修复耗时
   - checks    质检项（10 项）：passWhen 为 null 表示一直通过，否则对应某个问题修复后才通过
   画面本身由 js/scene.js 用 SVG 绘制，问题 id 与 scene 里的开关一一对应。
   License: MIT
   ========================================================================== */
window.QC_MOCK = {
  product: {
    name: 'LUMO 折叠台灯 · 包装主图',
    sku: 'LM-FD-02 / 鼠尾草绿',
    batch: 'AI 换背景 · 批次 #2611',
    model: 'SceneGen v3（虚构）'
  },

  /** focus: 聚焦区域中心与宽度（高度按视窗比例自动算） */
  issues: [
    {
      id: 'hole', no: '01', title: '挂孔被填实', level: '高',
      desc: '包装卡顶部的欧式挂孔在 AI 图中被填成实心，上架后与实物不符，买家会以为不能挂陈列。',
      point: [400, 94], focus: { cx: 400, cy: 150, w: 230 }, fixMs: 1400,
      refNote: '参考：挂孔镂空', badge: [-16, -6]
    },
    {
      id: 'brand', no: '02', title: '品牌字错写', level: '高',
      desc: '品牌名「LUMO」被生成成「LUNO」，字形还有轻微倾斜。',
      point: [400, 168], focus: { cx: 400, cy: 210, w: 300 }, fixMs: 1200,
      refNote: '参考：LUMO', badge: [16, 6]
    },
    {
      id: 'port', no: '03', title: 'USB-C 接口缺失', level: '中',
      desc: '底座侧面的充电口消失，和卖点「USB-C 充电」矛盾。',
      point: [486, 564], focus: { cx: 468, cy: 566, w: 170 }, fixMs: 1100,
      refNote: '参考：接口可见'
    },
    {
      id: 'color', no: '04', title: '灯头颜色偏差', level: '中',
      desc: '灯头由鼠尾草绿偏成湖蓝，ΔE≈18（演示值），和 SKU 颜色不符。',
      point: [440, 290], focus: { cx: 440, cy: 330, w: 250 }, fixMs: 1300,
      refNote: '参考：鼠尾草绿'
    }
  ],

  checks: [
    { id: 'c1', name: '主体完整', passWhen: null },
    { id: 'c2', name: '尺寸比例', passWhen: null },
    { id: 'c3', name: '挂孔结构', passWhen: 'hole' },
    { id: 'c4', name: '品牌文字', passWhen: 'brand' },
    { id: 'c5', name: '背景干净', passWhen: null },
    { id: 'c6', name: '接口细节', passWhen: 'port' },
    { id: 'c7', name: 'SKU 颜色', passWhen: 'color' },
    { id: 'c8', name: '阴影自然', passWhen: null },
    { id: 'c9', name: '分辨率', passWhen: null },
    { id: 'c10', name: '卖点文案', passWhen: null }
  ],

  recheckMs: 2200
};
