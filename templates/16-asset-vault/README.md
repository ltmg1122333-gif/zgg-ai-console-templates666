# 16 · 素材资产库

双击 index.html 离线打开。筛选已过期并替换引用，打开色环按主色相排序，Shift 点选可批量处理。上传只创建演示条目。

## 文件与接入

css/kit.css 是合集共用基准，css/app.css 定义本模板视觉。js/mock-data.js 提供 window.VAULT_MOCK，可替换初始数据。js/common.js 克隆演示数据，js/app.js 绑定操作并公开 window.App.state。接真实服务时，把应用初始化和状态变更接到业务接口，保留对应的成功、失败及恢复反馈。刷新或重置后恢复初始数据。

## 实现与许可

视频素材以自绘底图与悬停 Canvas 动画演示，上传仅记录文件名。 代码和矢量素材采用 MIT 许可。本地字体及 SIL OFL 许可在 fonts 目录。
