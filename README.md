# 机甲主题预设 · MECHA SKIN

[GitHub 仓库](https://github.com/wu1234123/dsh-plugin-mecha-theme) · [MIT License](LICENSE)

DeepSeek Harness 的未来机械风主题插件，内置五套涂装：

- **CRYO / 极寒协议**：枪灰金属 + 冰蓝 / 青色霓虹
- **EMBER / 熔金协议**：碳黑装甲 + 琥珀 / 橙色高光
- **SYNTH / 幻紫协议**：黑曜石 + 洋红 / 电紫霓虹
- **RHEINMETALL / 莱茵金属**：灰白装甲 + 暗金嵌线，低饱和工业金属质感
- **FUTURE / 未来机甲**：亮白外甲 + 苍蓝动力，搭配高速流光、细密网格与内层能量边框
- **OFF / 原厂外观**：退出涂装并恢复原厂主题

五套皮肤都带有**与当前主题同色的上下对称双光带**、**呼吸式边角光晕**和**右侧呼吸信标灯**；不同皮肤拥有各自的配色、流光速度与光晕强度，未来机甲的高动态效果最突出。界面只保留 **2 条约 500px 的长光带：一条在顶部、一条在底部**，二者同相、同向、同速滑动，始终上下镜像对齐；左右两侧只保留静态细边线，不再有垂直流动光带。顶部与底部的动画周期分别为默认 42s、RHEINMETALL 60s、FUTURE 16s，保持原有线速度；并移除了会经过内容区的全屏上下滚动光带。光带使用合成器位移动画，切肤时会立即预览并用约 260ms 的整窗淡变过渡，不再等配置写完才变化。为保证机甲动态始终可见，插件不会因系统“减少动态效果”设置自动关闭这些动画与切换淡变。

安装并启用后，DSH 界面右下角会出现 `MECHA` 快捷 HUD，可即时切换预设；在「设置 → 通用设置」页面向下滚动到「机甲主题 · 预设涂装」，可使用带色板预览与同步状态的完整卡片。点击色板时界面先立即换肤，再在后台写入 DSH 的插件配置并持久化；重新加载插件后自动恢复，写入失败会自动回退并提示。

> 作用范围仅为 DeepSeek Harness 的 Web 界面主题（侧栏、对话区、输入区、弹层等）；不改 Windows 壁纸、任务栏、资源管理器或系统主题。

详细说明见 [docs/DETAIL.md](docs/DETAIL.md)。

## 安装

- **发布版本 `0.2.0`**：可在 [GitHub Releases](https://github.com/wu1234123/dsh-plugin-mecha-theme/releases) 下载 `dsh-plugin-mecha-theme-0.2.0.tgz`，在 DSH 的插件管理/插件市场中安装该仓库或 tgz 包；安装后在插件管理中启用 `dsh-plugin-mecha-theme`，并重启 DSH（或在插件管理中关闭再启用该 bundle）让宿主端加载新配置。
- 无需 API Key 或额外配置；安装启用后即出现右下角 `MECHA` HUD 与「设置 → 通用设置」中的主题卡片。
- **版本记录**
  - `0.2.0`：新增 `RHEINMETALL` 与 `FUTURE` 两套皮肤；流光改为上下对称双光带（整个界面仅 2 条、单条约 500px，左右改为静态细边线）；移除会经过内容区的全屏扫光；切肤支持即时预览、约 260ms 整窗淡变与后台持久化；动画不再被系统“减少动态效果”关闭。
  - `0.1.1`：最初三套预设与基础 HUD（不含五套皮肤、流光与流畅切换改动）。
- **本地开发**：本机已以 `link:D:/deepkseekworkspace/dsh-plugin-mecha-theme` 方式加入 DSH `desktop` profile 并验证。Node 会按真实路径解析依赖，因此 `index.js` 导入的 `@deepseek-ai/schemastery` 需在插件目录内可解析；本机已建立指向 `desktop` profile 同名包的 `node_modules/@deepseek-ai/schemastery` junction。安装发布包时由 profile 的 `node_modules` 正常解析，无需该 junction。

## 开发

插件包含宿主入口 `index.js`（声明持久化配置 schema）与浏览器入口 `client.js`（注册主题、注入样式、注册两个 UI 插槽）。打包文件清单见 `package.json` 的 `files`。
