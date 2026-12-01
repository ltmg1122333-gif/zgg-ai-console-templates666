# 11 · 多语言 Listing 工作台

双击 index.html 离线打开。选择 DE，检查标题长度和禁用词；替换 beste 后重写标题，再悬停术语检查两侧联动。

## 文件与接入

入口为 index.html。css/kit.css 提供设计基准，css/app.css 实现本套视觉。js/mock-data.js 提供 window.GLOBAL_MOCK，js/common.js 复制初始数据并提供通用控件，js/app.js 管理页面交互。打开控制台可以查看 window.App.state。状态仅保存在当前页面，重置演示会恢复初始数据。

接入业务系统时，在页面初始化前把适配后的响应传入 GLOBAL_MOCK，并将 app.js 相应的演示操作替换为业务接口，保留加载、成功及失败状态。

## 视觉与素材

夜景由渐变光照构成，原文与译文按字段排列。套餐选择仅在当前页面演示。 页面代码和原创矢量插画采用 MIT 许可。自托管字体及对应的 SIL OFL 许可证见 fonts 目录。
