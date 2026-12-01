# 大促作战室

双击 index.html 即可离线运行。

从成交大屏进入单品卡，可看分时销量、库存和渠道。整点战报每 15 秒刷新；App.jump(300000001) 可演示里程碑。赛道以原创 SVG 绘制，字体为 Albert Sans。

入口在 index.html；css/kit.css 为合集基准，css/app.css 为主题，js/app.js 管理交互并暴露 window.App。替换 js/mock-data.js 可自定义场景；接入真实业务时由服务端读写授权数据，再映射为相同字段。刷新或重置会恢复本地演示。代码 MIT，字体 OFL 许可见 fonts/OFL.txt。
