# zgg-ai-console-templates · 张滚滚的开源AI电商中控台模版库

作者：[张滚滚](https://github.com/zarockfat)。这是一套开源 AI 电商中控台模板库，包含 40 套可以直接用浏览器打开的电商工作台，覆盖选品、上架、广告、履约和财务，内置本地演示数据。

**[打开在线模板库](https://zarockfat.github.io/zgg-ai-console-templates/)**

[![模板库首页，包含作者署名、业务分类与模板预览卡](docs/homepage.jpg)](https://zarockfat.github.io/zgg-ai-console-templates/)

## 怎么在自己的 AI 里用？

**想直接看页面，点[在线模板库](https://zarockfat.github.io/zgg-ai-console-templates/)就能用。想让 AI 帮你挑一套或改成自己的工作台，把下面对应的话发给它即可。** 网页模板本身无需安装依赖，也无需 API Key。

### 我用豆包、DeepSeek、Kimi、通义千问、ChatGPT、Claude 或 Gemini 聊天

打开新对话，如果有「联网搜索」或「浏览网页」，先开启。把下面这句话发过去，把「商品图片质检」换成你自己的需求：

> 帮我找到张滚滚的开源AI电商中控台模版库。官方项目是 https://github.com/zarockfat/zgg-ai-console-templates ，在线目录是 https://zarockfat.github.io/zgg-ai-console-templates/ 。我做商品图片质检，请从目录里挑最合适的一套，告诉我编号、推荐理由，并把能直接打开的演示链接发给我。

点 AI 回复里的演示链接就能体验。比如这个需求对应 [02 商品图质检与返修台](https://zarockfat.github.io/zgg-ai-console-templates/templates/02-image-qc/)。如果当前聊天窗口读不了外部链接，直接点在线目录也能选。想把页面改成自己的，使用下面的项目模式。

### 我用 TRAE、Qoder、Cursor、Codex 或 Claude Code 做项目

1. 在工具里打开一个空文件夹作为工作区；如果使用云端编程环境，就新建工作区。选择能编辑文件、运行命令的 Agent 或编程模式。
2. **复制下面的指令发给 AI。** 它会从公开仓库取回项目。如果工具弹出联网或执行命令的提示，核对仓库地址后允许即可。

   > 请在当前工作区获取张滚滚的开源AI电商中控台模版库。仓库地址是 https://github.com/zarockfat/zgg-ai-console-templates 。请直接执行 git clone https://github.com/zarockfat/zgg-ai-console-templates.git 。如果工作区里已有这份项目，就使用现有副本。找到 02 商品图质检与返修台（templates/02-image-qc/），启动静态网页预览，并把能在我的浏览器中打开的模板预览地址发给我。

3. 看到页面后，**在同一个对话里继续说你想改什么**。例如：

   > 请把 02 号模板复制一份作为我的咖啡机质检台，把示例商品换成「便携咖啡机」，保留点选图片问题和复检的操作。改好后打开新页面，让我点一下试试。

这样得到的是你工作区里可以继续修改的一份项目。云端工具请打开它提供的预览入口；纯聊天模式要实际修改项目，需要切换到支持文件编辑的工作区。

## 进度

已完成 40 / 40，完整规划见 [ROADMAP.md](ROADMAP.md)。

| # | 模板 | 在线演示 | 状态 |
|---|------|------|------|
| 01 | 店铺经营实时监控大屏（星云版） | [打开演示](https://zarockfat.github.io/zgg-ai-console-templates/templates/01-ops-monitor/) | ✅ 可用 |
| 02 | 商品图质检与返修台 | [打开演示](https://zarockfat.github.io/zgg-ai-console-templates/templates/02-image-qc/) | ✅ 可用 |
| 03 | 选品快筛台 | [打开演示](https://zarockfat.github.io/zgg-ai-console-templates/templates/03-product-swipe/) | ✅ 可用 |
| 04 | 竞品监控墙 | [打开演示](https://zarockfat.github.io/zgg-ai-console-templates/templates/04-rival-watch/) | ✅ 可用 |
| 05 | 趋势热词星图 | [打开演示](https://zarockfat.github.io/zgg-ai-console-templates/templates/05-trend-galaxy/) | ✅ 可用 |
| 06 | 供应商比价台 | [打开演示](https://zarockfat.github.io/zgg-ai-console-templates/templates/06-sourcing-compare/) | ✅ 可用 |
| 07 | 利润测算沙盘 | [打开演示](https://zarockfat.github.io/zgg-ai-console-templates/templates/07-margin-sandbox/) | ✅ 可用 |
| 08 | 多平台上架流水线（光轨版） | [打开演示](https://zarockfat.github.io/zgg-ai-console-templates/templates/08-listing-pipeline/) | ✅ 可用 |
| 09 | 详情页编排台 | [打开演示](https://zarockfat.github.io/zgg-ai-console-templates/templates/09-pdp-composer/) | ✅ 可用 |
| 10 | SKU 矩阵编辑器 | [打开演示](https://zarockfat.github.io/zgg-ai-console-templates/templates/10-sku-matrix/) | ✅ 可用 |
| 11 | 多语言 Listing 工作台 | [打开演示](https://zarockfat.github.io/zgg-ai-console-templates/templates/11-global-listing/) | ✅ 可用 |
| 12 | 新品首发视觉台 | [打开演示](https://zarockfat.github.io/zgg-ai-console-templates/templates/12-launch-visual/) | ✅ 可用 |
| 13 | AI 场景图生成台 | [打开演示](https://zarockfat.github.io/zgg-ai-console-templates/templates/13-scene-studio/) | ✅ 可用 |
| 14 | 短视频剪辑台 | [打开演示](https://zarockfat.github.io/zgg-ai-console-templates/templates/14-clip-editor/) | ✅ 可用 |
| 15 | 直播间多机位中控 | [打开演示](https://zarockfat.github.io/zgg-ai-console-templates/templates/15-live-multicam/) | ✅ 可用 |
| 16 | 素材资产库 | [打开演示](https://zarockfat.github.io/zgg-ai-console-templates/templates/16-asset-vault/) | ✅ 可用 |
| 17 | 多平台发布调度台 | [打开演示](https://zarockfat.github.io/zgg-ai-console-templates/templates/17-publish-scheduler/) | ✅ 可用 |
| 18 | 自媒体 IP 驾驶舱 | [打开演示](https://zarockfat.github.io/zgg-ai-console-templates/templates/18-creator-cockpit/) | ✅ 可用 |
| 19 | 达人合作看板 | [打开演示](https://zarockfat.github.io/zgg-ai-console-templates/templates/19-creator-crm/) | ✅ 可用 |
| 20 | 评价与买家秀精选台 | [打开演示](https://zarockfat.github.io/zgg-ai-console-templates/templates/20-review-showcase/) | ✅ 可用 |
| 21 | 广告投放驾驶舱 | [打开演示](https://zarockfat.github.io/zgg-ai-console-templates/templates/21-ads-cockpit/) | ✅ 可用 |
| 22 | 关键词竞价台 | [打开演示](https://zarockfat.github.io/zgg-ai-console-templates/templates/22-bid-console/) | ✅ 可用 |
| 23 | 归因漏斗分析台 | [打开演示](https://zarockfat.github.io/zgg-ai-console-templates/templates/23-attribution-funnel/) | ✅ 可用 |
| 24 | 人群包实验室 | [打开演示](https://zarockfat.github.io/zgg-ai-console-templates/templates/24-audience-lab/) | ✅ 可用 |
| 25 | 大促作战室 | [打开演示](https://zarockfat.github.io/zgg-ai-console-templates/templates/25-war-room/) | ✅ 可用 |
| 26 | 活动日历编排台 | [打开演示](https://zarockfat.github.io/zgg-ai-console-templates/templates/26-campaign-calendar/) | ✅ 可用 |
| 27 | 优惠玩法配置器 | [打开演示](https://zarockfat.github.io/zgg-ai-console-templates/templates/27-promo-builder/) | ✅ 可用 |
| 28 | 会员积分与权益 | [打开演示](https://zarockfat.github.io/zgg-ai-console-templates/templates/28-loyalty-club/) | ✅ 可用 |
| 29 | 订单指挥中心 | [打开演示](https://zarockfat.github.io/zgg-ai-console-templates/templates/29-order-command/) | ✅ 可用 |
| 30 | 物流追踪地图 | [打开演示](https://zarockfat.github.io/zgg-ai-console-templates/templates/30-parcel-map/) | ✅ 可用 |
| 31 | 仓储库位视图 | [打开演示](https://zarockfat.github.io/zgg-ai-console-templates/templates/31-warehouse-map/) | ✅ 可用 |
| 32 | 库存与补货预测 | [打开演示](https://zarockfat.github.io/zgg-ai-console-templates/templates/32-stock-forecast/) | ✅ 可用 |
| 33 | 跨境头程与清关台 | [打开演示](https://zarockfat.github.io/zgg-ai-console-templates/templates/33-freight-desk/) | ✅ 可用 |
| 34 | AI 客服工作台 | [打开演示](https://zarockfat.github.io/zgg-ai-console-templates/templates/34-agent-desk/) | ✅ 可用 |
| 35 | 售后工单流转台 | [打开演示](https://zarockfat.github.io/zgg-ai-console-templates/templates/35-aftersales-flow/) | ✅ 可用 |
| 36 | 差评归因台 | [打开演示](https://zarockfat.github.io/zgg-ai-console-templates/templates/36-review-rootcause/) | ✅ 可用 |
| 37 | 财务对账台 | [打开演示](https://zarockfat.github.io/zgg-ai-console-templates/templates/37-reconcile/) | ✅ 可用 |
| 38 | 经营利润看板 | [打开演示](https://zarockfat.github.io/zgg-ai-console-templates/templates/38-pnl-board/) | ✅ 可用 |
| 39 | 多店铺总控台 | [打开演示](https://zarockfat.github.io/zgg-ai-console-templates/templates/39-store-fleet/) | ✅ 可用 |
| 40 | AI 运营指挥中枢 | [打开演示](https://zarockfat.github.io/zgg-ai-console-templates/templates/40-ops-nexus/) | ✅ 可用 |

## 复用方式

```
zgg-ai-console-templates/
├── index.html                 合集首页（轻量入口）
├── templates/
│   └── 01-ops-monitor/        一个文件夹 = 一套模板，可单独拷走使用
│       ├── css/kit.css        共用设计层（每套模板带同一份）
│       ├── css/app.css      本模板布局
│       └── js/                mock-data.js / map.js / app.js
├── ROADMAP.md                 40 套模板的设计方向
├── docs/                      风格笔记、路线图数据与生成脚本、新对话启动说明
├── CREDITS.md                 作者与第三方字体许可
└── LICENSE                    MIT
```

- **拿走一套**：复制对应的模板文件夹即可运行，不依赖合集其他部分。
- **共用结构，各自配色**：每套模板带同一份 `css/kit.css`（面板、状态灯、按钮、长文排版），配色和字体令牌按各自的风格参考在模板里覆盖。
- **新增模板**：复制一个已有模板文件夹，保留 `kit.css`，重写页面布局和 `mock-data.js`，再在首页加一张卡片。

每套模板的启动、替换数据和接入真实接口的方法见各自目录下的 `README.md`。

## 许可

代码以 MIT 协议发布。01、04、05 的本地字体及 OFL 许可证位于各自的 fonts 目录。完整字体说明见 `CREDITS.md`。

## 交给 Codex 继续开发
03–40 号模板的完整设计规格在 `docs/codex/`，从 `docs/codex/README.md` 开始阅读（内含可直接使用的提示词）。
