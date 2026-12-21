# 机甲主题预设 · MECHA SKIN

为 DeepSeek Harness 桌面 Web 界面提供三套未来机械风深色涂装，以及随时可退出的原厂外观。

## 预设

| 代码 | 名称 | 气质 |
| --- | --- | --- |
| `CRYO` | 极寒协议 | 枪灰金属、冰蓝神经回路与青色 HUD |
| `EMBER` | 熔金协议 | 碳黑装甲、琥珀热能与橙色高光 |
| `SYNTH` | 幻紫协议 | 黑曜石基底、洋红与电紫霓虹 |
| `OFF` | 原厂外观 | 解除涂装，恢复进入机甲模式前的原厂主题 |

## 使用位置

- 右下角 `MECHA` 悬浮 HUD：展开后可在四档之间一键切换，当前预设会即时预览。
- 设置 → 通用设置：在页面下方滚动到「机甲主题 · 预设涂装」卡片，包含色板预览与同步状态。
- 原有的「浅色 / 深色 / 跟随系统」外观选择仍保留，并作为原厂外观使用。

## 交互细节

- 选择预设通过宿主插件配置命名空间 `mecha-theme` 持久化，写入 DSH profile 的 `cordis.patch.yml`；重新加载或重启 DSH 后自动恢复。
- 选中机甲预设时，原厂外观会保留在本地，切回 `OFF` 即可恢复；原厂模式不会覆盖原主题选择。
- 在机甲模式中直接点选原厂外观，会自动记为 `OFF`，HUD 与设置卡片同步更新。
- 所有涂装仅作用于界面样式与色板，不修改对话数据、工具输出或模型内容。

## 实现说明

- 浏览器端通过 `ctx.theme.register` 注册三套自定义深色主题，使用 DSH 官方别名变量重绘整个界面。
- 额外样式由插件自身的 `<style>` 注入，HUD 与设置卡片均为插件拥有的界面，不改动宿主源码。
- `preset` 存储于宿主插件配置命名空间 `mecha-theme`，由 `configForms` 提供实时快照与写入。
- 卸载或禁用插件时自动移除装饰并恢复原厂主题。

## 兼容性与排障

- DSH 的 `ui-theme` 配置只接受内建的 `light / dark / system`，且所有插件配置表单共享同一个设置镜像。外部主题 `ctx.theme.setTheme('mecha-*')` 不会写入 `ui-theme.preference`；因此镜像更新触发 `ThemeRuntime.adopt()` 时，DSH 可能把内存中的偏好短暂还原为已持久化的内建值。
- 本插件把 `mecha-theme.preset` 作为唯一真实来源：当 DSH 因共享镜像还原内建主题、但配置仍是机甲预设时，插件会在 `theme/change` 中重新应用对应的 `mecha-*` 主题；它不会因为这次内部还原而把 `preset` 写成 `off`。只有用户主动选 `OFF` 时才解除涂装并恢复进入机甲模式前的内建主题。
- 已在运行中的 DSH 桌面 Web GUI 实测：`OFF→CRYO`、`CRYO→EMBER`、`EMBER→SYNTH`、`SYNTH→OFF` 均稳定生效；设置卡片与右下角 HUD 状态同步；插件热重载后会自动恢复已保存的机甲预设。
- 若以 `link:` 方式安装时启动报 `ERR_MODULE_NOT_FOUND: Cannot find package '@deepseek-ai/schemastery'`，请在插件真实目录下提供该依赖的解析路径（如指向 profile 内同名包的 junction），或改用发布 tgz 安装。
