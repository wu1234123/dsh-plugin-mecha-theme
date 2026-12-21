# 机甲主题预设 · MECHA SKIN

[GitHub 仓库](https://github.com/wu1234123/dsh-plugin-mecha-theme) · [MIT License](LICENSE)

DeepSeek Harness 的未来机械风主题插件，内置三套深色涂装：

- **CRYO / 极寒协议**：枪灰金属 + 冰蓝 / 青色霓虹
- **EMBER / 熔金协议**：碳黑装甲 + 琥珀 / 橙色高光
- **SYNTH / 幻紫协议**：黑曜石 + 洋红 / 电紫霓虹
- **OFF / 原厂外观**：退出涂装并恢复原厂主题

安装并启用后，DSH 界面右下角会出现 `MECHA` 快捷 HUD，可即时切换预设；在「设置 → 通用设置」页面向下滚动到「机甲主题 · 预设涂装」，可使用带色板预览与同步状态的完整卡片。选择会写入 DSH 的插件配置并持久化，重新加载插件后自动恢复。

> 作用范围仅为 DeepSeek Harness 的 Web 界面主题（侧栏、对话区、输入区、弹层等）；不改 Windows 壁纸、任务栏、资源管理器或系统主题。

详细说明见 [docs/DETAIL.md](docs/DETAIL.md)。

## 安装

- 当前本机：插件已以 `link:D:/deepkseekworkspace/dsh-plugin-mecha-theme` 方式加入 DSH `desktop` profile 的依赖与 bundle，并已在运行中的 DSH 内启用验证。
- 分发安装：使用发布包 `release/dsh-plugin-mecha-theme-0.1.1.tgz`（DSH 插件安装入口 / 插件管理器安装本地 tgz 包）。
- 本地 link 安装注意：Node 会按 workspace 真实路径解析依赖，因此 `index.js` 导入的 `@deepseek-ai/schemastery` 需要在插件目录下可解析；本插件目录已建立指向 `desktop` profile 中该依赖的 `node_modules/@deepseek-ai/schemastery` junction。发布包安装时由 profile 的 `node_modules` 正常解析，无需该 junction。

## 开发

插件包含宿主入口 `index.js`（声明持久化配置 schema）与浏览器入口 `client.js`（注册主题、注入样式、注册两个 UI 插槽）。打包文件清单见 `package.json` 的 `files`。
