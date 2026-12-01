# 06 · 供应商比价台

双击 index.html 即可离线运行。演示流程：调节价格权重至 80%，对比推荐结果并生成采购单。

## 文件与数据

页面入口为 index.html，专属样式在 css/app.css，共用令牌在 css/kit.css。修改 js/mock-data.js 内的 window.SOURCING_MOCK 即可替换初始商品和演示字段。金额以元计，费率以小数计，数量为整数。交互在 js/app.js，通过 window.App 查看状态。js/adapter.js 中的 Adapter.load 和 Adapter.save 是数据边界，接入持久化服务时可替换实现。演示状态随刷新重置。

## 实现与许可

页面使用原生浏览器控件、项目自绘图形与本地字体。字体文件与 SIL OFL 授权位于 fonts 目录。代码采用 MIT 许可。


## 实现说明

暖棕场景以渐变和几何剪影表现光照，保留悬浮奶油列和连续玻璃底板。桌面采购单使用对话框，手机为底部面板。
