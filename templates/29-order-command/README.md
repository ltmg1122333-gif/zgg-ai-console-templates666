# 订单指挥中心

双击 index.html 即可离线运行。

点「地址不全」可补全一笔订单；风控订单需确认才能放行。D/W/M 切换批次、分时订单与履约时效；可搜索 #2846。24 格表示批次，百分比表示订单发货率。采用 Inter 与原创物流插画。

入口在 index.html；css/kit.css 为合集基准，css/app.css 为主题，js/app.js 管理交互并暴露 window.App。替换 js/mock-data.js 可自定义场景；接入真实业务时由服务端读写授权数据，再映射为相同字段。刷新或重置会恢复本地演示。代码 MIT，字体 OFL 许可见 fonts/OFL.txt。
