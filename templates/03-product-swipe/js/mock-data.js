/* 03 · 选品快筛台 —— 演示数据（全部虚构）
   替换成真实数据：保持字段名不变，把 items 换成你的候选商品即可。
   art 取值：cup / lamp / fan / bag / bottle / towel（对应 scene.js 里的几何画法）
   hue 取值：pink / green / yellow / blue / lilac / peach（插画底色） */
window.SWIPE_MOCK = {
  batch: { name: '1688 夏季家居 · 第 3 批', total: 12 },
  limits: { pool: 20, lowMargin: 0.2 },
  today: { done: 30, goal: 120 },
  items: [
    { id: 'p01', title: '折叠硅胶水杯 500ml', price: 39.9, cost: 14.2, monthlySales: 32000, rivals: 18,
      margin: 0.42, returnRate: 0.031, heat: 0.18, category: '家居', hue: 'pink', art: 'cup',
      source: '1688', supplier: '义乌·禾木硅胶', moq: 100 },
    { id: 'p02', title: '夹式护眼台灯 USB 款', price: 59, cost: 24.5, monthlySales: 18600, rivals: 26,
      margin: 0.36, returnRate: 0.044, heat: 0.09, category: '家居', hue: 'yellow', art: 'lamp',
      source: '工厂直供', supplier: '中山·明澈照明', moq: 50 },
    { id: 'p03', title: '手持迷你风扇 三档静音', price: 29.9, cost: 21.8, monthlySales: 51000, rivals: 64,
      margin: 0.12, returnRate: 0.068, heat: 0.31, category: '户外', hue: 'blue', art: 'fan',
      source: '1688', supplier: '深圳·微风电子', moq: 200 },
    { id: 'p04', title: '帆布托特包 大容量', price: 49, cost: 16.6, monthlySales: 9400, rivals: 12,
      margin: 0.47, returnRate: 0.022, heat: 0.06, category: '收纳', hue: 'green', art: 'bag',
      source: '1688', supplier: '温州·素布箱包', moq: 60 },
    { id: 'p05', title: '运动吸管水壶 1L 刻度', price: 45, cost: 19.1, monthlySales: 22800, rivals: 31,
      margin: 0.33, returnRate: 0.035, heat: 0.14, category: '户外', hue: 'lilac', art: 'bottle',
      source: '工厂直供', supplier: '台州·清泉塑业', moq: 120 },
    { id: 'p06', title: '珊瑚绒速干毛巾 3 条装', price: 35.9, cost: 15.4, monthlySales: 27500, rivals: 22,
      margin: 0.39, returnRate: 0.027, heat: -0.04, category: '个护', hue: 'peach', art: 'towel',
      source: '1688', supplier: '高阳·绒语纺织', moq: 80 },
    { id: 'p07', title: '车载折叠水杯 便携款', price: 25.9, cost: 21.2, monthlySales: 14200, rivals: 47,
      margin: 0.09, returnRate: 0.073, heat: -0.11, category: '户外', hue: 'green', art: 'cup',
      source: '1688', supplier: '义乌·禾木硅胶', moq: 150 },
    { id: 'p08', title: '床头阅读灯 暖光可调', price: 79, cost: 31.4, monthlySales: 6800, rivals: 9,
      margin: 0.44, returnRate: 0.038, heat: 0.22, category: '家居', hue: 'peach', art: 'lamp',
      source: '工厂直供', supplier: '中山·明澈照明', moq: 40 },
    { id: 'p09', title: '挂脖风扇 无叶款', price: 69, cost: 33.5, monthlySales: 39000, rivals: 41,
      margin: 0.28, returnRate: 0.052, heat: 0.27, category: '户外', hue: 'yellow', art: 'fan',
      source: '1688', supplier: '深圳·微风电子', moq: 100 },
    { id: 'p10', title: '防水收纳束口袋 5 件套', price: 32, cost: 11.9, monthlySales: 12300, rivals: 15,
      margin: 0.45, returnRate: 0.019, heat: 0.12, category: '收纳', hue: 'blue', art: 'bag',
      source: '1688', supplier: '温州·素布箱包', moq: 100 },
    { id: 'p11', title: 'Tritan 儿童水杯 防漏', price: 55, cost: 22.7, monthlySales: 16400, rivals: 20,
      margin: 0.37, returnRate: 0.029, heat: 0.08, category: '个护', hue: 'pink', art: 'bottle',
      source: '工厂直供', supplier: '台州·清泉塑业', moq: 80 },
    { id: 'p12', title: '酒店风浴巾 纯棉加厚', price: 89, cost: 38.8, monthlySales: 5200, rivals: 11,
      margin: 0.34, returnRate: 0.041, heat: 0.03, category: '个护', hue: 'lilac', art: 'towel',
      source: '1688', supplier: '高阳·绒语纺织', moq: 30 }
  ]
};
