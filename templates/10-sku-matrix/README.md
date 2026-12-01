# 10 · SKU 矩阵编辑器

双击 index.html 即可离线运行。演示流程：选中两个 SKU 批量调价，检查成本提示、撤销和保存。

## 文件与数据

页面入口为 index.html，专属样式在 css/app.css，共用令牌在 css/kit.css。修改 js/mock-data.js 内的 window.SKU_MOCK 即可替换初始商品和演示字段。金额以元计，费率以小数计，数量为整数。交互在 js/app.js，通过 window.App 查看状态。js/adapter.js 中的 Adapter.load 和 Adapter.save 是数据边界，接入持久化服务时可替换实现。演示状态随刷新重置。

## 实现与许可

页面使用原生浏览器控件、项目自绘图形与本地字体。字体文件与 SIL OFL 授权位于 fonts 目录。代码采用 MIT 许可。


## 实现说明

视频预览使用可切换颜色的 SVG 耳机加 CSS 转台动画，商品高光和旋转为二维模拟。
