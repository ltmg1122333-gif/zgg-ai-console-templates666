# 活动日历编排台

双击 index.html 即可离线运行。

拖动或用左右方向键调整阶段，会议和任务按所属阶段重新排期。点会议可顺延一天，任务可勾选，专注环支持暂停与重置。采用 Figtree 和原创夜读海报。

入口在 index.html；css/kit.css 为合集基准，css/app.css 为主题，js/app.js 管理交互并暴露 window.App。替换 js/mock-data.js 可自定义场景；接入真实业务时由服务端读写授权数据，再映射为相同字段。刷新或重置会恢复本地演示。代码 MIT，字体 OFL 许可见 fonts/OFL.txt。
