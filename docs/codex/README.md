# 交给 Codex 的开发包

本目录是 04–40 号模板的完整设计与实现规格（03 的规格也保留着，可作参考）。01–03 已完成，是质量标杆和代码范例，其中 03 是浅色风格的视觉基准。

## 文件
- `CODEX-BRIEF.md` —— **总纲**（必读）：技术约束、目录结构、通用 UI 规则、§8 设计品质标准、验收方法、做完后要更新的文件
- `specs/NN-slug.md` —— 每套模板一份，统一 10 节：
  1. 定位
  2. 风格参考与设计令牌
  3. 桌面布局
  4. 组件规格
  5. 招牌交互
  6. 状态与反馈
  7. 入场动效
  8. 窄屏
  9. 演示数据
  10. 验收步骤
- 参考实现：`templates/01-ops-monitor/`、`templates/02-image-qc/`、`templates/03-product-swipe/`（kit.css 从 03 复制）

## 使用方式
**一次只做一套。** 每做完一套就本地测试：1440×900、1280×720、1024×768 和 390×844，无控制台报错、无横向溢出，验收步骤全部通过。之后再开始下一套。

### 给 Codex 的提示词（每次替换 NN 和 slug）
```
请先完整阅读 docs/codex/CODEX-BRIEF.md 和 docs/codex/specs/NN-slug.md。
按 spec 第 2 节检查视觉细节：排版层级、间距、光影质感、动效节奏、交互手感。

实现 templates/NN-slug/ 时：
1. 以 spec 为准（布局、功能、演示数据、设计令牌）；spec 没写到的视觉细节，结合现有组件补齐；
2. 原模板只作视觉参考，代码必须自己重写，不得复制原模板的代码片段；
   不使用原模板里的照片、视频和商业字体，按 spec 用 SVG / CSS / Canvas 和 spec 指定的 OFL 字体替代；
3. 纯 HTML / CSS / 原生 JS，classic script，file:// 可运行，暴露 window.App；
4. 参考 templates/03-product-swipe/ 的代码结构和视觉精致度（这是视觉基准），kit.css 从 03 复制；不要修改 01–03；
5. 完成后按 spec 第 10 节自测（含 390px 窄屏），更新 docs/roadmap-data.py 状态，
   并运行 python3 docs/build-roadmap.py；
6. 汇报：完成了什么；验收结果；和 spec 不一致的地方及原因。
```

### 审美把关提示（每套做完后追加）
```
把你的实现和 本套规格逐项对比：字号层级、留白、颜色、玻璃和光影质感、入场动效的节奏、
hover / active 状态。然后按 CODEX-BRIEF §10 的视觉自查清单逐条检查，
并对照 templates/03-product-swipe/ 的精致度，列出所有差距并修正。
```

### 第一次对话（先熟悉项目，不写代码）
```
先通读 docs/codex/README.md、docs/codex/CODEX-BRIEF.md（重点看 §0 和 §10），以及 templates/03-product-swipe/ 的代码，
用几句话复述项目规则和每套模板的交付标准，先不要写代码。
```

## 全部做完之后
把整个项目打包发给 Claude 做视觉精修，流程见 `docs/POLISH-GUIDE.md`。

## 建议开发顺序
1. 03 已经完成，是视觉基准。先做视觉差异最大的几套，用来校准 Codex 的还原度：08、12、25、40。
2. 再按编号顺序推进。
3. 30 和 33 共用色板，但布局必须不同（33 是竖向长页 + 表单）。
