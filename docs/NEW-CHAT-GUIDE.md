# 新对话启动说明（省额度）

每做一套模板开一个新对话，附上本项目压缩包，然后发：

> 解压附件里的 ai-console-templates。按 ROADMAP.md 开发第 N 套（名称），设计细节见 docs/codex/specs/ 对应规格；
> 结构照 templates/02-image-qc：kit.css + 本模板 css + mock-data.js + 交互 js + README。
> 做完在桌面 1440×900 和窄屏 390×844 实测主流程，更新 docs/roadmap-data.py 的状态并运行 docs/build-roadmap.py 重建首页和 ROADMAP，然后发布预览并打包。

- `docs/roadmap-data.py`：40 套的唯一数据源；`docs/build-roadmap.py` 生成 `ROADMAP.md` 和首页 `index.html`（模板在 `docs/home.tpl.html`）
