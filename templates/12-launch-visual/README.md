# 12 · 新品首发视觉台

双击 index.html 离线打开。切换款式，点中央封面查看首发档案；逐款确认后查看排期入口。

## 文件与接入

入口为 index.html。css/kit.css 提供设计基准，css/app.css 实现本套视觉。js/mock-data.js 提供 window.LAUNCH_MOCK，js/common.js 复制初始数据并提供通用控件，js/app.js 管理页面交互。打开控制台可以查看 window.App.state。状态仅保存在当前页面，重置演示会恢复初始数据。

接入业务系统时，在页面初始化前把适配后的响应传入 LAUNCH_MOCK，并将 app.js 相应的演示操作替换为业务接口，保留加载、成功及失败状态。

## 视觉与素材

以原创 SVG 产品封面替代唱片摄影，详情中的色盘与封面对应同一款产品。 页面代码和原创矢量插画采用 MIT 许可。自托管字体及对应的 SIL OFL 许可证见 fonts 目录。
