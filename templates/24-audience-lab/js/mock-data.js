// share 是当前标签占基础样本的比例；排除类按其补集计算。
window.AUD_MOCK = {
  base:2400000, corr:1.6, initial:['t1','t5'],
  tags:[
    {id:'t1',group:'人群',name:'宝妈',share:.18},
    {id:'t2',group:'人群',name:'学生',share:.22},
    {id:'t3',group:'人群',name:'差旅',share:.09},
    {id:'t4',group:'人群',name:'银发',share:.14},
    {id:'t5',group:'行为',name:'夜间活跃',share:.32},
    {id:'t6',group:'行为',name:'近 30 天浏览台灯',share:.0024},
    {id:'t7',group:'排除',name:'已购买',share:.04},
    {id:'t8',group:'排除',name:'低消费',share:.21}
  ],
  plans:['秋灯上新','夜读专场']
};
