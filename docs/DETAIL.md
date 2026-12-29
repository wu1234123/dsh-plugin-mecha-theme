# 机甲主题预设 · MECHA SKIN

为 DeepSeek Harness 桌面 Web 界面提供七套主题涂装（五套深色 + 两套浅色），以及随时可退出的原厂外观。

## 预设

| 代码 | 名称 | 气质 |
| --- | --- | --- |
| `CRYO` | 极寒协议 | 枪灰金属、冰蓝神经回路与青色 HUD |
| `EMBER` | 熔金协议 | 碳黑装甲、琥珀热能与橙色高光；平面金属蜂巢壁纸与沿接缝流动的熔岩流光 |
| `SYNTH` | 幻紫协议 | 黑曜石基底、洋红与电紫霓虹；左下 → 中部水平直道 → 右上的四路平行电路壁纸与同步紫色流光，以及每日首次入场动画「雷霆入场」（雷暴、分叉闪电与故障错位标题） |
| `RHEINMETALL` | 莱茵金属 | 灰白金属装甲、暗金嵌线与克制的工业高光；正中心巨型立体陀螺环动态背景（多层壳层转动 + 同心旋流轨道 + 外壳环绕光轨）、右侧雷达扫描呼吸灯（缩小 50%）与暗金 × 象牙白科技风双门入场动画「莱茵入场」 |
| `FUTURE` | 未来机甲 | 亮白外甲、苍蓝动力、高速动态光效；浅色轨道神盾动态背景、全息矢量光翼呼吸灯与每日首次入场动画「未来入场」（全息 AEGIS 启动） |
| `OCEAN` | 海洋主义 | 全蓝深海光谱（钴蓝 / 靛蓝 / 冰蓝）、深渊潮汐动态背景（发光潮汐波、浮游光点、水母、蝠鲼、海扇与海草）与右侧潮汐水母呼吸灯 |
| `DREAM` | AI之梦 | 深靛紫梦境底色、薄荷青 / 蜜桃橙 / 玫瑰粉柔彩光谱；神经虹膜曼陀罗动态背景、猫眼虹膜呼吸灯与每日首次入场动画「梦境入场」 |
| `OFF` | 原厂外观 | 解除涂装，恢复进入机甲模式前的原厂主题 |

## 动态效果

- **上下对称双光带**：全部皮肤只保留 **2 条约 500px 的渐隐长光带——一条沿顶部边线、一条沿底部边线**。两条光带共用同一组 keyframes、时长与方向，任一时刻的水平位置完全一致，始终关于画面水平中线上下镜像对称；两条光带同步从左侧进入、横穿画面后从右侧退出并循环。左右两侧改为 1px 静态细边线，不再有垂直流动的线条。顶部 / 底部动画周期为默认 42s、RHEINMETALL 60s、FUTURE 16s，仍保持原有的像素线速度；光带由 GPU 合成层做 `translate3d` 位移（`-500px → 100vw`），只改动合成层而不逐帧重绘背景位置。
- **呼吸边角与光晕**：四角 HUD 标记与边框内侧的柔和内发光以呼吸节奏明暗变化。
- **呼吸信标灯**：右侧边框中部有一枚与主题同色的信标灯与菱形灯芯，亮度与大小周期性呼吸。
- **CRYO 专属 · 动态结冰呼吸灯**：仅 `html[data-mecha-theme="cryo"]` 时，在右侧中部**原有菱形呼吸灯**外叠加 `.mecha-cryo-breath-frost` 动态霜晶层与 `.mecha-cryo-breath-mist` 呼吸白雾层；**不常驻冰晶外壳、装饰环或雪花贴片**，不改动原有灯体与灯芯的 DOM 结构、颜色及 CSS 规则。所有动画与灯芯相位锁定（0% 最暗、50% 最亮）；霜晶层复用 `--mecha-breathe-speed`，白雾层使用独立计时 `--mecha-mist-speed`（默认继承 `--mecha-breathe-speed`，CRYO 当前为 5.333s，以保持每次呼吸的相位同步）：
  - **变暗结冰（50% → 100%）**：`.mecha-cryo-frost__growth` 从 `scale(0.72) / opacity 0` 缓缓展开到 `scale(1) / opacity 0.95`，只包含开放、非对称的贴灯缘薄冰片、冰亮边与少量晶面；`.mecha-cryo-frost__bloom` 更晚（约 72% → 100%）以 `scale(0.62 → 1) / opacity 0 → 1` 让细小冰棱、霜花与霜点从灯边冒出来。范围仅贴灯数像素，不闭环、不形成外壳、不向远处扩散。
  - **变亮回融与吐雾（0% → 50%，白雾单独提速约 20%）**：冻结层在约 50% 前完全缩回并淡至 0。白雾显形—扩散—淡出窗口由原来的 3%→56% 压缩为 6%→50%（周期占比 53% → 44%，约 2.83s → 2.35s，约提速 20%），仍与灯芯相位锁定：`.mecha-cryo-mist__puff` 自 6% 后显形，12% 约 0.22，22% 约 0.56，32% 达到约 0.64，从 `scale(0.56)` 一路扩散到 40% 的 `scale(1.06)`，45% 仍有约 0.38 的薄雾，48% 约 0.14，并在 50% 灯完全亮起时 opacity 归零（此时到达 `scale(1.28)`、向左约 4.0px），不再保留峰值后的残雾；`.mecha-cryo-mist__light` 的径向冷光同步在 16% 微亮、30% 约 0.30、40% 约 0.18、46% 约 0.07，50% 完全消退。峰值过后只保留原有灯体与背景，不与下一轮结冰重叠。
  - 整层只在 CRYO 显示；其他主题不出现任何霜层或雾层，也不向内容区或装甲接缝扩散。
- **皮肤级节奏差异与 20% 呼吸提速**：相比上一版，全部主题的呼吸速度提升 20%（动画周期缩短为原来的 1/1.2）：默认 CRYO / EMBER / SYNTH 为 5.333s，OCEAN 为 6.4s，RHEINMETALL 为 7.333s，FUTURE 为 3.0s。RHEINMETALL 仍保留最慢节奏、收敛对比度与最慢流光（60s）；FUTURE 仍保留最快呼吸（3.0s）、最快流光（16s）、更亮的蓝 / 青双色线与内层第二道能量边框。`--mecha-breathe-speed` 同时驱动边框内呼吸、四角光晕、HUD 标记、右侧呼吸灯以及 CRYO 的结霜层；白雾层通过派生变量 `--mecha-mist-speed` 独立计时（默认继承 `--mecha-breathe-speed`，CRYO 当前为 5.333s 与灯芯保持相位一致），其自身显形—扩散—淡出关键帧窗口已单独提速约 20%（6%→50%，约 2.35s），在灯完全亮起时刚好散尽，呼吸灯与冰晶速度不变。
- **更流畅的呼吸动画**：所有主题的呼吸灯、菱形灯芯、边框内呼吸层、四角光晕与 HUD 标记统一改用 `--mecha-breath-ease: cubic-bezier(0.37, 0, 0.63, 1)`（easeInOutSine），明暗过渡更接近平滑余弦波。呼吸相关元素只对 `opacity` / `transform` 做动画，并显式使用 `will-change`、`backface-visibility: hidden` 交给合成层处理；移除 `.mecha-frame` 这个全屏父级上的运行时 `filter: drop-shadow`（改为静态 `box-shadow`），HUD 标记的动画不再逐帧改写 `filter`。CRYO 白雾的 SVG 运行时 `feGaussianBlur` 软边也已替换为静态径向渐变填充，减少逐帧滤镜与重绘开销；上述平滑优化不改变相位与外观结构。
- **网格与扫描线**：每套皮肤保留原有的战术网格、水平扫描线与四角光晕；已移除所有皮肤中会从内容区上下滚过的全屏扫光带（包括未来机甲的额外斜向光带），避免经过正文时干扰视野，其余元素均保留。浅色与深色皮肤都改用普通的半透明覆盖并单独校准透明度，不再对大面积的 `mix-blend-mode` 做混合。
- **动态效果始终生效**：插件不再因系统或浏览器的 `prefers-reduced-motion: reduce` 自动关闭边框流光、呼吸灯、HUD 动画与切换光幕，确保 Windows 关闭系统动画时仍能显示完整机甲动态。

## CRYO 专属装甲背景

- **仅 CRYO 启用**：`html[data-mecha-theme="cryo"]` 时显示 `.mecha-wallpaper__armor`，其余预设保持 `display: none`，不会影响其他皮肤。
- **原创矢量绘制**：以 `viewBox="0 0 1600 1000"` 的内联 SVG 代码生成，不引用外部位图，不包含文字或机器人本体；使用 `xMidYMid slice` 铺满并裁切到界面边缘。
- **画面层次**：深灰黑底上叠加 10 块切角渐变装甲板、15 条机械分缝、30 余条细密技术刻线、7 段少量电路纹理、冷青 / 冰蓝两组霓虹边缘光、8 条稀疏流动脉冲、关键节点呼吸灯与静态铆点。
- **真正位于界面后方的壁纸层**：`MechaDock` 挂载时把 `.mecha-wallpaper` 插入 DSH AppFrame 的最底层（`z-index: 0`，位于 `shell.overlay` 之外），并把侧栏、中央内容列、右栏和底部状态栏提升到 `z-index: 1` 之上。会话根节点、侧栏根节点、右栏与底部根节点均改为透明，并兼容新版 DSH 插槽的多级 `display: contents` 包装（同时覆盖 `_sidebarCol > _root` / `> div > _root`、`_centerCol > _mainPanel > _root` / `> div > _root` / `> div > div > _root`、`_rightbarCol` 与 `_bottomRow` 的一层或两层包装），避免原生不透明根节点盖住壁纸。各内容列只叠加更轻的半透明深色底（侧栏 0.42、中央 0.28、右栏 0.40、底部 0.46，整体 `::before` 0.10），因此整幅装甲图会从侧栏、对话区、输入区后方清晰透出；卡片、代码块、输入框等自身表面仍保持最上层，不覆盖文字。
- **淡化处理**：壁纸本身默认 `opacity: 0.92`，配合更轻的内容列遮罩后仍保持深色低对比度观感与正文可读性；可通过 `--mecha-armor-opacity` 统一调节装甲强度。HUD、上下双光带等边框装饰仍留在 overlay 层（`z-index: 20`）正常显示。
- **克制脉冲**：每条脉冲只占路径约 5%–11% 长度，周期 17–27 秒错峰移动，节点明暗呼吸周期约 4.8 秒；所有动效只改 `stroke-dashoffset`、`transform` 与 `opacity`。

## CRYO 每日首次入场动画（极寒入场）

- **触发条件**：仅当目标为 `CRYO`、入场动画总控开启，且“无限连播”开启或本地日期与 `last-date` 不同时，从其他主题切入 `CRYO` 触发一次；直接选中当前已激活的 `CRYO` 不触发，首次加载默认的 `CRYO` 也不自动播放。总控 `入场动画` 关闭优先于 `无限连播`；重新打开入场动画会清除所有主题的 `last-date`，重置当日名额。
- **结构与视觉**：运行时在 `document.body` 末尾临时挂载 `.mecha-cryo-entrance`（`position: fixed; inset: 0; z-index: 2147483200; overflow: hidden; pointer-events: auto; cursor: progress`，透明底、无实色背景块，`role="status"` + `aria-live="polite"`）。整段动画通过 `CRYO_ENTRANCE_TIME_SCALE = 1.3` 与 `stretchCryoTime(ms)` 均匀延长 30%：总时长 `6240ms` 线性淡出（0–86% 保持、最后 14% 淡出），所有阶段、弧线 / 粒子时长、延迟与脉冲节点同样乘以 1.3。内部包含：
  - `__flash`：728ms 冷蓝径向闪光（中心亮白蓝 → 透明），首帧亮起后淡出；
  - `__vignette`：冷蓝径向暗角与顶部/底部暗带，`::before` 叠加左上、右下冷光和左右冷蓝侧光，压暗画面边缘但仍能看见主题切换结果；
  - `__gale--a` / `__gale--b`：两条由 `repeating-linear-gradient` 构成的斜向风幕，分别由左向右与由右向左高速横掠（2158ms + 52ms 延迟 / 2288ms + 195ms 延迟）；
  - `__wind`：`buildCryoEntranceWindSvg()` 生成的 18 条寒风弧线（白 / 亮冰 / 青 / 蓝四色，分内外圈与正反旋转方向，绕 `(800, 470)` 由 `scale(0.08)` 向外旋转放大到 `2.8` 并淡出，时长 1092–2002ms、延迟 0–650ms）与 6 个雪球粒子（约 0–32% 向外散开、旋转淡出，时长 1105–2015ms、延迟 0–546ms）；
  - `__corners`：`buildCryoEntranceCornerSvg()` 生成的独立全屏 SVG 冰晶层。画面四角各有一枚六重对称冰晶雪花（6 根主晶枝带高光晕与亮芯、每臂 4 根斜向分叉、内六边形冰环、外圈断弧与臂尖菱形冰晶），并叠加 5 条从屏幕真实角落向画面内部延伸的霜枝与分叉细线。所有线条用 `pathLength="100"` 与 `stroke-dashoffset: 100 → 0` 由角落 / 中心向外逐步“生长”（主枝 1690ms、分叉 1080ms、冰环 1100ms、断弧 1000ms、霜枝 1248ms、细叉 820ms，按角落与臂序错峰 190–300ms + 递增延迟，约 2.3 秒内全部展开）。四枚雪花组统一使用 `mecha-cryo-corner-fade 6240ms linear both`：与标题完全相同的 `0–11% 隐藏 → 23% 满显 → 52% 保持 → 88–100% 淡出`，因此四角雪花与标题文字同时显形、同时开始消失，并在约 5.49 秒随文字一起完全隐没；
  - `__title`：绝对定位在画面约 45% 垂直处，包含 eyebrow `CRYO PROTOCOL // FIRST DESCENT`、巨型「极寒协议」主标题、渐变细线 `__rule` 与字母宽间距的 `C R Y O   P R O T O C O L` 副标题；标题动画 6240ms：0–11% 隐藏，23%（约 1.44s）完整浮现，52%（约 3.25s）开始上浮、放大并淡出，88%（约 5.49s）完全消失并保持到 100%，主标题带冰蓝多层辉光；
  - 装甲线路 `__surge`：`2106ms` 时把 `html[data-cryo-entrance]` 设为 `surge`，启动独立动态 SVG `.mecha-cryo-surge-svg`（`contain: strict`）——2340ms 包络淡入淡出、线路光晕与芯线 1846ms、节点 1274ms 分段扫过既有 PRISM 装甲线路；`4524ms` 时清除 `surge`，恢复正常装甲状态。
- **时间轴与锁定**：JS 总时长 `CRYO_ENTRANCE_TOTAL_MS = stretchCryoTime(4800) = 6240ms`，`CRYO_ENTRANCE_SURGE_AT_MS = stretchCryoTime(1620) = 2106ms`，`CRYO_ENTRANCE_SURGE_OFF_MS = stretchCryoTime(3480) = 4524ms`，`CRYO_ENTRANCE_CLEANUP_MS = stretchCryoTime(5200) = 6760ms`；进入时先清除旧入场、把当前焦点 `blur()`，在 `window` 捕获阶段挂载 `keydown / keypress / beforeinput / input / paste / copy / cut / drop / dragstart / composition* / focusin / pointer* / mouse* / click / dblclick / contextmenu / wheel / touchstart / touchmove` 拦截器（阻止默认行为与传播、把外部焦点 `blur`），舞台用 `cursor: progress`，并通过 `setEntrancesLocked(true)` 同时设置 `entranceState.locked` / `emberEntranceState.locked` / `oceanEntranceState.locked` / `rheinEntranceState.locked` / `futureEntranceState.locked` / `synthEntranceState.locked` / `dreamEntranceState.locked` 七个共享内存锁（任一入场播放时主题卡片/设置项点击在 `usePresetWriter.choose` 中直接 return，HUD 按钮禁用）；不写 `inert` 属性。`animationend`（`.mecha-cryo-entrance` 的 `mecha-cryo-entrance-out`）或 `6760ms` 兜底定时器触发 `finish()`：清理定时器、监听器、节点、`data-cryo-entrance`，再通过 `setEntrancesLocked(false)` 解除七套入场共享锁定并恢复 HUD 与输入。动画不受 `prefers-reduced-motion` 抑制。
- **与普通切换光幕的关系**：`applyPreset` 在 `changing` 时通过 `entrancePlayers[preset]` 查找并尝试播放对应入场（当前注册 `cryo → playCryoEntrance`、`ember → playEmberEntrance`、`rheinmetall → playRheinEntrance`、`ocean → playOceanEntrance`、`future → playFutureEntrance`、`synth → playSynthEntrance`、`dream → playDreamEntrance`）；成功则由入场接管、**不播放** `.mecha-switch-veil`，随后 `commitPreset` 立即提交目标主题。若未触发（当天已播放 / 入场总控关闭 / 直接选当前主题 / 该主题无入场），才按普通切换播放轻量光幕。入场结束只解除锁定并清理，不补播普通光幕。
- **持久化与 HUD**：所有入场主题共享 localStorage 键 `dsh-mecha-theme.entrance.disabled` 与 `dsh-mecha-theme.entrance.loop`，各主题仅保留自己的日期键（CRYO：`dsh-mecha-theme.cryo-entrance.last-date`；EMBER：`dsh-mecha-theme.ember-entrance.last-date`；RHEINMETALL：`dsh-mecha-theme.rhein-entrance.last-date`；OCEAN：`dsh-mecha-theme.ocean-entrance.last-date`；FUTURE：`dsh-mecha-theme.future-entrance.last-date`；SYNTH：`dsh-mecha-theme.synth-entrance.last-date`；DREAM：`dsh-mecha-theme.dream-entrance.last-date`，格式 `YYYY-MM-DD`），不写入 `cordis.patch.yml`。HUD 底部只有一个「入场动画」总控区：左侧显示“每日首次 / 无限连播 / 已关闭”，下方两枚按钮为「入场动画」（开 / 关）与「无限连播」（开 / 关），开启状态用主题高亮色描边；不按主题增按钮。任一入场触发时 HUD 自动收起，动画结束后需重新打开 HUD。

## EMBER 专属金属蜂巢背景

- **仅 EMBER 启用**：`html[data-mecha-theme="ember"]` 时显示 `.mecha-wallpaper__ember`，其他预设保持 `display: none`，不会影响其他皮肤的壁纸与特效。
- **扁平 2D 金属面板**：以 `viewBox="0 0 1600 1000"` 的内联 SVG 生成紧密点顶六边形蜂巢（外接半径 86、单元宽约 149、行距约 129，约 10 行 × 14 列），缩小了单胞与拼接边距；面板为炭黑 / 枪灰平涂配合细拉丝纹理、暗色拼缝、枪灰拼接轨、青铜饰线、细铜高光与扁平铆钉。不使用浮雕、投影或高光渐变来制造立体凸起，也不绘制岩浆池、火焰或龟裂熔岩纹理。
- **沿蜂巢拼接边的熔岩流光**：所有动态线条都取自真实共享边几何：5 条错峰横向锯齿链沿整排共享边行进，3 条闭合周界循环沿单个六边形边缘巡行，另有 14 个呼吸铆点。每条流光由较宽的低透明度暖橙光晕与较细的高亮熔色芯线组成，负延迟错峰；只动画化 `stroke-dashoffset` 与 `opacity`，不产生独立岩浆块或远离接缝的运动。
- **位于内容后方的壁纸层**：静态蜂巢底图与独立动态层（`.mecha-ember-svg--fx`，`contain: strict`）叠放于 `.mecha-wallpaper` 中，位于 DSH AppFrame 最底层（`z-index: 0`）；蜂巢经过更轻的列背景与 `::before` 半透明暗色遮罩（侧栏 0.40、中央 0.25、右栏 0.38、底部 0.44、整体 `::before` 0.09）透出，不再被原生根节点遮挡。与 CRYO / FUTURE 相同，EMBER 也覆盖 `_sidebarCol`、`_centerCol > _mainPanel`、`_rightbarCol`、`_bottomRow` 下不同层级 `[class*="_root"]` 的透明选择器，兼容新版 DSH 的 `display: contents` 包装；整幅蜂巢从侧栏、对话区、标题栏、底部与输入区后方清晰可见，卡片、代码块、输入框等自身表面保持高不透明，正文可读性不受影响。
- **强度与复用**：可通过 `--mecha-ember-opacity`（默认约 0.98）调整壁纸整体强度；SVG 标记只在模块加载时构造一次并缓存，HMR / React 重渲染不重新计算路径。

### EMBER 呼吸灯熔岩电路

- **仅 EMBER 启用**：`.mecha-ember-breath-circuit` 默认 `display: none`，仅 `html[data-mecha-theme="ember"]` 时显示；它位于右侧中部 `.mecha-frame__breathe` 原有菱形灯外，绝对定位在 `right: -63px; top: 50%`，在 136×120 的设计坐标系中以 SVG `viewBox="-68 -60 136 120"` 按 1:1 绘制，原点对齐灯芯中心。外层再通过 `--mecha-ember-circuit-scale`（默认 `0.34`，已在上一版 `0.68` 基础上再缩小 50%）围绕容器中心等比缩放至约 46.2×40.8px，中心与灯芯保持重合，线宽、光晕与焊盘随整体同步缩小，更紧凑克制、不抢注意力；原有灯体、灯芯与边框的样式与动画均不改动。
- **无缝灯体衔接**：`z-index` 将熔岩电路放在灯体下层（电路 `1`、呼吸灯 `2`），全部线路起点统一锚定在灯体内部 `x=2`（位于竖向灯条与菱形灯体覆盖范围内），根部圆头端帽完全藏在灯后，不会外露或糊在菱形描边上；生长时线路从菱形与灯条的左轮廓后方顺畅伸出，形成一体化的连接。为覆盖延伸后的路径长度、避免初始露出，虚线总长由 65 调整为 73（略大于最长路径 72，尽量保持原有伸展速度）。
- **熔岩电路几何**：10 条 PCB 风格折线组成 5 条主干，并在主干中途分叉；最长路径设计长度 72px（默认缩放后约 24.5px，从灯后可见部分约 22px），10 个末端带 halo / ring / core 三层焊盘。芯线沿灯向外由 `#ff5b22 → #ff7e30 → #ffab50 → #ffe6b3` 渐变，外侧光晕由 `#ff4518 → #ff6b26 → #ffb253` 渐变，色温越靠近灯芯越接近熔金高亮。
- **相位与灯芯同步**：动画周期使用 `var(--mecha-breathe-speed, 5.333s)` linear infinite，0% 对应灯最暗、50% 对应灯最亮、100% 回到暗态。路径初始 `stroke-dashoffset: 73`（全部隐藏），随着灯变亮在约 0%→44% 内依次减到 0，使线条从灯后向外描生；近端焊盘约在 16%→24% 点亮，远端焊盘约在 30%→42% 点亮。灯达到峰值后，glow 层不透明度由 0.58 在约 57% 升至 0.98（变暗初期的熔光闪耀），随后与芯线、焊盘在约 86%→96% 内淡出，96%→100% 不再可见，因此变暗阶段看到的是“先发光、再消失”。
- **性能隔离**：仅使用 `stroke-dashoffset` 与 `opacity` 关键帧，不引入滤镜、混合模式或额外 DOM 结构；父容器设 `pointer-events: none; contain: layout paint style;`，隐藏时不参与绘制，且只作用于 EMBER，不影响 CRYO 的动态霜雾或其他主题。

## SYNTH 专属四路幻紫电路动态背景

- **仅 SYNTH 启用**：`html[data-mecha-theme="synth"]` 时显示 `.mecha-wallpaper__synth`，其他预设保持隐藏。`buildSynthWallpaperSvg()` 生成 `viewBox="0 0 1600 1000"` 的静态底图（`.mecha-synth-svg--base`，`contain: layout paint style`）与动态脉冲层（`.mecha-synth-svg--fx`，`contain: strict`），默认强度 `--mecha-synth-opacity: 0.96`。
- **四条对称电路主干**：`laneYs = [467, 489, 511, 533]`，围绕 `(800, 500)` 对称排列、基准间距 22px。每条路径 `M170 (y+350) L500 (y+20) L520 y H1080 L1100 (y-20) L1430 (y-350)`：从左下角沿 45° 斜线升至中部切角，再水平横穿屏幕中央（x=520–1080），最后沿对称 45° 斜线抵达右上角，两端各接一段短尾线与圆环终端焊盘。整套电路装配通过 `translate(800 500) scale(1.14) translate(-800 -500)` 围绕屏幕中心整体放大 **1.14 倍**（主干、分支、焊盘、过孔、尾线与动态脉冲一起缩放，主干中心间距约 25.1px）；底部与右上角标签不缩放，保持在边角留白处。
- **整体下凹、外部凸起的“打开电路”结构**：`unionShape()` 用加宽描边 / 圆角焊盘计算整个电路装配（4 条主干 + 全部分支 + 焊盘 + 过孔 + 同步节点）的联合轮廓，并生成 5 个 `mask`：`mechaSynthRecessMask` 定义被掏空的整体通道；`mechaSynthInnerShadowMask` / `mechaSynthInnerLightMask` 在通道内的左上内壁压暗、右下内壁提亮；`mechaSynthOuterLightMask` / `mechaSynthOuterShadowMask` 在凸起面板的开口外沿绘制左上亮唇线和右下投影。通道外为带斜向拉丝纹理（`mechaSynthPanelGrain`）的深紫渐变凸起面板（`mechaSynthPanelGrad`，左上亮、右下暗）；整体轮廓内则是更暗的凹槽底面（`mechaSynthRecessFloor` + `mechaSynthFloorMesh` 细网格），使 4 条主干与所有细小电路看起来像刻进一块凸起面板里的整体凹槽，而不是贴在平面上的线。
- **凸起面板的双层浮雕纹理**：额外生成反向遮罩 `mechaSynthRaisedMask`（整块白底减去 `unionShape('#000000')`），把所有装饰严格限制在非路径区域。`mechaSynthDeckWeave`（64×36 无缝菱格）以“深色凹线 + 左上偏移的亮紫高光线 + 菱心微凸点”组成绗缝压纹；`mechaSynthDeckDots`（28×28）以暗点 + 左上亮点成对出现，模拟细密压花点阵；二者叠加在原有斜向拉丝与渐变之上，让凸起面板的上下大块区域有细密、不抢线路的金属肌理。
- **压铸浮雕饰板与中轴导轨**：左上角饰板为倒角八边形（`M158 96H512L552 136V276L512 316H158L118 276V136Z`，约 434×220），带外沿暗影 / 左上亮边 / 内缩压线、右上纵向分隔压线、3 枚右侧螺栓 + 4 枚角螺栓，以及 5 条由 `mechaSynthDeckPlateClip` 裁切的 45° 散热槽（暗槽 + 右下受光边）；中上方 `deckRail` 为 432×76 圆角压铸条，含两条带端帽的水平凹槽与中心菱形压印（`(800,164)`）。整组浮雕通过 `<g transform="rotate(180 800 500)">` 复制到右下角与中下方，形成上下、对角呼应；饰板与导轨都处于静态底图内，不参与动态层动画，不增加脉冲的渲染负担。
- **电路细节**：左下斜线段与右上斜线段由 `s0Defs` 生成直角和 45° 细小分支、软分支、圆环焊盘，右上分支通过中心对称映射到对应外层 / 内层主干；水平段由 `hDefs` 生成向两侧伸出的短分支、阶梯折线与焊盘，外层分支较舒展、内层分支较短，并在主干上布置 4 枚过孔与 `x=800` 的 4 枚同步节点。文字标注为 `SYNTH PROTOCOL // IO-BUS 04`（左下）与 `TX-SYNC // VIOLET LINK`（右上）。
- **同步紫色流光**：每条主干叠加三条对齐的 `pathLength="100"` 脉冲路径——宽 12px 低透明光晕、4.6px 亮紫光束与 1.8px 白芯——共享 `mecha-synth-flow 10s linear infinite`，通过 `stroke-dasharray` / `stroke-dashoffset` 从 `20 → -100` 同步移动：0%–4% 进入并显形，4%–44% 四路同时贯穿斜线与中部水平道，44%–52% 向右上离场并淡出，52%–100% 隐藏停顿，随后开始下一轮。全部动画仅修改 `stroke-dashoffset` 与 `opacity`。
- **透明化与复用**：SYNTH 也通过 `.mecha-host-frame` 的多层 `_root` 透明选择器让电路从侧栏、对话区、右栏与输入区后方透出，列遮罩保持轻量（侧栏 0.62、中央 0.42、右栏 0.54、底部 0.58、`::before` 0.07）；卡片、输入框与弹层仍保持高不透明表面。底图里的凹槽、倒角与高光均为 SVG 静态几何 / 遮罩，只在模块加载时构造一次并缓存，动态层仍只有 12 条 `stroke-dashoffset` / `opacity` 脉冲路径。

### SYNTH 呼吸灯紫电惊雷

- **仅 SYNTH 启用**：`buildSynthBreathLightningSvg()` 在右侧中部共享菱形呼吸灯外生成 `.mecha-synth-breath-lightning`（`viewBox="0 0 140 188"`，整体显示尺寸 `35px × 47px`、`right: -12.25px; top: 50%; margin-top: -23.5px`，在初版 `140px × 188px` 基础上两次各缩小 50%，现为初版尺寸的 25%；起点坐标 `(71,94)` 始终对准灯芯，`pointer-events: none`，仅 `html[data-mecha-theme="synth"]` 显示）。原有灯体、灯条与灯芯样式及 5.333s 呼吸相位保持不变。
- **电弧结构**：A 组为从灯缘向左上延伸的主折线，分叉为 3 条长短不一的闪电；B 组为向左下延伸的 3 条主闪电；C 组为中心短电弧与上下各一条电弧，并在末端配置 6 枚四角星形火花（`.synth-spark--a/b/c`）。每组包含宽幅 halo、紫色 beam 与白色 core 三层描边，两条 `.synth-bolt__runner` 白色行波沿主干以 `pathLength=100` 的 `stroke-dashoffset` 奔跑；另有 `.synth-lightning__charge` 淡紫电荷弧线与 `.synth-lightning__flash` 径向紫色光晕。SVG 定义 `mechaSynthFlashHalo`、`mechaSynthBoltGlow`、`mechaSynthBoltBeam` 三个径向渐变。
- **与呼吸同步的闪现**：全部动画使用 `--mecha-breathe-speed`（SYNTH 5.333s）与 `--mecha-breath-ease`：halo 在 38%–70% 渐亮并在 48%–54% 保持 ~0.8 峰值；charge 在 40%–62% 达峰后淡出；A / B / C 三组闪电与火花分别在 39%–67%、42%–68%、37%–70% 区间以 `steps(1,end)` 错峰频闪；runner 在 43%–67% 沿主干滑动。只动画 `opacity` 与 `stroke-dashoffset`，无实时滤镜；静态 markup 只在模块加载时构造一次并缓存。

## RHEINMETALL 专属陀螺环动态背景

- **仅 RHEINMETALL 启用**：`html[data-mecha-theme="rheinmetall"]` 时显示 `.mecha-wallpaper__rhein`，其他预设保持 `display: none`。底图与动态效果拆为 `.mecha-rhein-svg--base`（静态盘面 + 旋转壳层，`contain: layout paint style`）与 `.mecha-rhein-svg--fx`（独立环绕光轨动态层，`contain: strict`）两张叠放 SVG，置于 `.mecha-wallpaper` 最底层，默认强度 `--mecha-rhein-opacity: 0.98`。
- **正中心巨型立体圆环**：`buildRheinWallpaperSvg()` 以 `viewBox="0 0 1600 1000"`、圆心 `(800,500)` 绘制外径约 855px 的机械陀螺仪：外钢环 r=380（多段拉丝金属渐变 + 双侧倒角 + 8 颗螺栓）、宽 24px 的暗钢凹槽与黄铜嵌线轨道、72 个齿轮刻度与 72 个表盘刻度、内钢环 r=304、r=288 凹面碟形镜片（亮心暗边径向渐变 + 定向高光 + 内阴影 + 投影）、中心球面轮毂（r26 金边 + r14 内环 + 金菱 r10 + 亮芯 + r20 金点）。原先四枚 45°/135°/225°/315° 的斜置大卡箍以及金属外壳 0°/90°/180°/270° 位置的四个梯形卡耳均已移除，外钢环表面保持连续圆环线条；背景叠加浅银灰渐变、径向大气提亮、工程点阵、水平拉丝、测绘圆与四角括弧，以及 `RHEINMETALL // GYRO-RING 04`、`PANZERWERK · PRÄZISION`、`RHEINSTAHL // 360° FIRE CONTROL`、`SYS 04 // WERK NORM`、`GUNNER OPTIC // GYRO STAB` 等技术标注。
- **每一层环壳各自旋转**：所有环层放入随 `(CX,CY)` 平移到原点的 `<g class="rhein-shell">`，以 `transform-box: fill-box; transform-origin: center` 与独立 `--rhein-shell-speed` 匀速旋转，并添加非对称金色 / 钢色 / 熔红标记弧让细微转动清晰可辨：外钢环壳（88s 正向；齿轮刻度、螺栓与 r372 金色标记弧同步旋转）；暗钢凹槽 / 黄铜嵌线壳（54s 反向；r348 槽、r354 金色标记弧与 r342 细线）；内钢环 / 表盘刻度壳（36s 正向；r304 内圈、r298 钢色与 r304 熔红标记弧）；镜片外轨壳（r260/238/216/194，70s 反向）；镜片内轨壳（r172/150/128/106/84/62/40，28s 正向）；中心轮毂壳（18s 反向；r38 轮缘、r26 主体、r14 内环、金菱、亮芯与 r20 金点同步绕轴）。静态的碟形镜片、镜片边线、外圈光晕 / 阴影与文字不旋转，避免整幅画面晃动。
- **镜片内与外壳的环绕光轨**：镜片内先绘制 11 条同心圆形轨道（r260/238/216/194/172/150/128/106/84/62/40），动态层用 `clipPath` 裁到镜片内半径 r=279 的区域；不再有水平磁轨、往返流梭或探针。11 条动态光轨均为 `pathLength=100` 的同心圆，采用金 / 钢 / 熔红三色，周期 12s–36s，顺逆时针交替、负延迟错峰，由宽幅低透明光晕圈 + 较细芯线（+ 部分菱形光点头与光点头光晕）组成，通过 `.rhein-fx__orbit` 绕中心连续旋转，每圈带透明 `.rhein-fx__orbit-bounds` 参考圆以保证 `fill-box` 中心严格落在圆心。外壳四周另加 5 条 r=423/436/449/461/474 的环绕光轨（周期 26s/38s/52s/68s/84s，金/钢/熔红，正反交替，前三条带菱形光点头），它们位于任意裁剪区域之外并环绕整只圆环飞行。圆环外改叠加三层同心圆环轨道：最外层钢金渐变冠环（`crest`，r=691，168s 反向）、外层金色环（`outer`，r=583，124s 正向）与内层钢蓝环（`inner`，r=511，86s 反向）；冠环在金环外 108px 处新增（等于 72px 层间距的 150%），金环—钢蓝环间距为 72px（由 48px 扩大 50%），钢蓝环到内层陀螺环外沿（r≈436，含光晕轮廓）间距为 75px（由 50px 扩大 50%）。每层由渐变主环、宽幅低透明光晕、外发光、`pathLength=100` 的虚线高光段、四段径向高亮弧线（45°/135°/225°/315° 附近，中心带菱形节点）以及圆环刻度组成；冠环采用钢蓝—金色混合渐变 `mechaRheinCrestFx`，节点与刻度位于半径外缘，旋转方向与金环相反的交替节奏。不再使用圆角矩形和径向遮罩，改为以 `(0,0)` 为圆心的 `<circle>` / 圆环弧段直接围绕中心陀螺环完整呈现（冠环与金环半径超出画布半高，上下最外缘被画布裁切，环弧主要沿左右两侧与四角展开）。三层圆环同处独立动态 SVG 的 `rhein-frames` 组中，以 `fill-box` 中心绕轴旋转并只动画化 `transform`，与呼吸灯、轨道互不干扰；全部动态层只动画 `transform` 与 `opacity`，无实时滤镜。
- **整幅透出与性能**：RHEINMETALL 与 CRYO / EMBER / FUTURE 相同，对侧栏、中央内容列、右栏和底部的新版 DSH 多层 `_root` 包装透明化，只保留轻量半透明冷灰遮罩（侧栏 0.62、中央 0.36、右栏 0.52、底部 0.58、整体 `::before` 0.05），使巨型银环完整透出到界面后方，卡片、输入框与弹层仍保持高可读表面。旋转壳层、动态光轨与三层同心圆环轨道均使用 `will-change: transform` 独立合成，静态盘面与文字不参与动画；SVG 只在模块加载时构造一次并缓存。

### RHEINMETALL 雷达扫描呼吸灯

- **仅 RHEINMETALL 启用**：`buildRheinBreathRadarSvg()` 在右侧中部原有菱形呼吸灯外加 `.mecha-rhein-breath-radar`（`width/height: 140px`、`right: -64px; top: 50%; margin-top: -70px`，中心与菱形灯芯保持在同一条水平中线；`transform: scale(var(--mecha-rhein-radar-scale, 0.47))`，在初版 0.94 基础上以灯芯为中心缩小 50%，`pointer-events: none`，仅 `html[data-mecha-theme="rheinmetall"]` 显示）。原有灯体与灯芯样式、颜色和 7.333s 呼吸相位保持不变；其他预设不出现雷达。
- **静态雷达盘**：`viewBox="-70 -70 140 140"` 的底图包含径向金属背板 `mechaRheinRadarPlate`、金色外圈 r=60 与细边 r=57、虚线距标圈 r=48 / 24、实线圈 r=36 / 12、12 根辐条（每 30°，90° 主轴加粗金线）、36 枚刻度（每 10°，每 3 major）、4 段位于 45° / 135° / 225° / 315° 的 r=66 外括弧（每段 18°）、中心环 r5.4 与中心菱形。
- **动态扫描**：动态层与底图叠放并同样居中。旋转组 `.rhein-radar__scan > .rhein-radar__rotor` 带可逆时针连续旋转的扫描扇（宽扇面 -68°→0°、近端亮束 -26°→0°、前导线与圆点），内部包含一个 `fill/stroke: none` 的对称参考圆以确保 `transform-box: fill-box; transform-origin: center` 精确围绕表盘中心旋转；两枚 r22 距离脉冲环以半周期错峰扩散淡出；6 个错峰闪烁的目标 blip 分布在扫过的不同象限（金 / 熔红 / 钢蓝），中心 glint 随呼吸明暗。全部动画由 `--mecha-breathe-speed`（RHEINMETALL 7.333s）、`--mecha-breath-ease` 与 `opacity / transform` 驱动，不触发布局与全幅重绘。

## RHEINMETALL 每日首次入场动画（莱茵入场）

- **触发条件与开关**：仅当目标为 `RHEINMETALL`、入场动画总控开启，且“无限连播”开启或本地日期与 `last-date` 不同时，从其他主题切入 `RHEINMETALL` 触发一次；直接选中当前已激活的 `RHEINMETALL` 不触发，首次加载默认主题也不会自动播放。总控 `入场动画` 关闭优先于 `无限连播`；重新打开入场动画会清除全部主题的 `last-date`，重置当日名额。七套入场共享同一输入锁，任一入场正在播放时其他入场不会启动；日期键为 `dsh-mecha-theme.rhein-entrance.last-date`。
- **结构与视觉**：运行时在 `document.body` 末尾临时挂载 `.mecha-rhein-entrance`（`position: fixed; inset: 0; z-index: 2147483200; overflow: hidden; pointer-events: auto; cursor: progress; user-select: none; touch-action: none`，暖黑底 `#060504`，`role="status"` + `aria-live="polite"`）。总时长 `RHEIN_ENTRANCE_TOTAL_MS = 8400ms`，整体 `mecha-rhein-entrance-out` 在 0–93% 保持不透明、93%–100% 线性淡出；`RHEIN_ENTRANCE_CLEANUP_MS = 8600ms` 兜底清理。视觉以**暗金 × 象牙白科技风**取代初版厚重金属装甲，降低金属感、增强光导与数据界面质感：
  - `__depth / __ambient`：340ms 淡入的暖黑径向 / 竖向渐变与 120px 细网格，760ms 淡入的左右暖金侧光、中心象牙白光晕与斜向白色光带；
  - `__doors`：上下两扇 50% 高等宽科技门，上门 `z-index: 3` / 下门 `2`，从 `translate3d(0, ±142%, 0)` 向中线滑入：0–16%（约 1.34s）以 `cubic-bezier(0.42, 0, 0.16, 1)` 闭合，16–74% 保持锁定，74–95%（约 6.22–7.98s）以 `cubic-bezier(0.48, 0, 0.2, 1)` 向上下滑出。门面为哑光暖黑 / 暗金缎面渐变，叠加细白 / 暗金技术网格、斜向柔光、左右各 7.5% 宽的竖向光导肋线、切角细白边框、5px 分段象牙白 / 暗金数据光带、白色微光状态节点、细亮门缝与白金色辉光；两侧印有 `RHEINMETALL / OBERE TORHÄLFTE // 01`、`RHEINMETALL / UNTERE TORHÄLFTE // 02`、`GATE LOCK / UPPER CARRIER // A`、`GATE LOCK / LOWER ANVIL // B`；
  - `__carrier / __disc`：圆片容器直接位于上门中央 `top: 100%; left: 50%; transform: translate(-50%, -50%)`，随上门垂直落位并横跨门缝，**不绘制任何外露支架、连接金属或 `::before/::after` 装饰件**。圆片尺寸 `clamp(176px, min(21vw, 33vh), 304px)`，在闭门约 1.25–1.87s 之间触发白金色水平冲击线 `__impact`（620ms）、锁定扩散环 `__lock-glow`（780ms）与 30 枚白金色微光粒子 `__sparks`；随后 `.mecha-rhein-entrance__disc` 以 `cubic-bezier(0.32, 0.04, 0.2, 1)` 在延迟 4550ms 后转动 1650ms（4.55–6.20s）完成整圈 360°；
  - 圆片由 `buildRheinEntranceDiscSvg()` 生成为 `viewBox="0 0 360 360"` 的暗金 × 象牙白科技纹章：深石墨 / 暗金渐变盘面配白金渐变外环、点阵 / 细线纹理、72 枚精细刻度、18 枚白芯光节点（`LED` 式三层结构，替代金属螺栓）、三枚暗金菱盾定位标、6 条暗金辐条 + 象牙白嵌条、旋转高亮虚线环、r58 白色点划测绘环与深色底 / 白金边 `R` 字母纹章；旋转期间虚线环明暗增强，保留轻微暖金与白色光晕；
  - `__title`：眉题 `RHEINMETALL // GATE LOCK PROTOCOL`、象牙白 → 淡金 → 暗金渐变的巨型「莱茵金属」主标题（`#fffaf0 → #f7ebd7 → #e6cb9f → #c8a466 → #93703c → #5e4520`）、白金菱形分隔线与宽间距副题 `R H E I N M E T A L L`；整体 `mecha-rhein-title 3000ms cubic-bezier(0.22, 0.61, 0.25, 1) 1500ms both`：0% 隐藏并下移 16px → 25%（约 2.25s）完全浮现 → 70%（约 3.6s）开始上浮淡出 → 100%（约 4.5s）消失；
- **时间轴与锁定**：进入前先清理旧莱茵入场（`rheinEntranceFinish()`），将焦点 `blur()`，在 `window` 捕获阶段挂载与其余入场相同的键盘 / 输入 / 焦点 / 指针 / 滚轮 / 触摸拦截器（`preventDefault` + `stopImmediatePropagation` + `stopPropagation`，`focusin` 时将外部焦点 `blur`），并通过 `setEntrancesLocked(true)` 同时锁定全部七套入场的状态，HUD 自动收起；`.mecha-rhein-entrance` 的 `mecha-rhein-entrance-out` `animationend` 或 `8600ms` 兜底定时器触发 `finish()`：清理定时器、监听器、节点、`rheinEntranceState` 对应播放状态与 `rheinEntranceLayer`，再通过 `setEntrancesLocked(false)` 解除共享锁；不写 `inert` 属性，也不受 `prefers-reduced-motion` 抑制。
- **与普通切换光幕的关系**：`applyPreset` 在 `changing` 时通过 `entrancePlayers[preset]` 调用已注册的播放器；`RHEINMETALL` 注册为 `playRheinEntrance`，成功则由莱茵入场接管、**不播放** `.mecha-switch-veil`，随后立即 `commitPreset('rheinmetall')`。若未触发（当天已播放 / 入场总控关闭 / 直接选当前主题），才按普通切换播放轻量光幕。入场结束只解除锁定并清理，不补播普通光幕。
- **持久化与 HUD**：与其余六套入场共用 localStorage 键 `dsh-mecha-theme.entrance.disabled` 与 `dsh-mecha-theme.entrance.loop`，保留自己的日期键 `dsh-mecha-theme.rhein-entrance.last-date`（本地日期 `YYYY-MM-DD`），不写入 `cordis.patch.yml`。HUD 底部唯一的「入场动画」总控区同时控制莱茵入场：无限连播开启时每次切入 `RHEINMETALL` 都播放，关闭总控时即使无限连播开启也不播放；重新开启总控会同时清空所有主题的当日日期；触发入场时 HUD 自动收起，动画结束后需重新打开。

## FUTURE 专属轨道神盾动态背景

- **画面构成**：`buildFutureWallpaperSvg()` 生成 `viewBox="0 0 1600 1000"` 的 ORBITAL AEGIS / AERO FRAME // MK.V 轨道神盾。以 `(1150, 395)` 为圆心绘制多层同心轨道环、刻度、十字基线、蓝色与玫红热点及半透明轨道辉光盘；一条带有分块装甲板、凹槽、螺栓与虚线轨道的宽幅磁轨斜贯画面；右侧与左下角布置多层尖锐金属翼片；角落标注 `SYNC 98.6`、`MAG-RAIL 01 // AEGIS LANE`、`ORBITAL LINK 02 // SYNC`、`AERO FRAME // MK.V` 等战术读数。全图使用浅冷白/淡蓝/电光蓝与少量玫红作为强调色，与 FUTURE 亮白外甲配色统一。
- **静态 / 动态分层**：壁纸由 `.mecha-future-svg--base`（静态底图，`contain: layout paint style`）与 `.mecha-future-svg--fx`（独立动态层，`contain: strict`）叠放组成，置于 `.mecha-wallpaper` 最底层。静态底图包含轨道环/刻度/装甲基座/翼片/全部文字；动态层只保留围绕 `(1150, 395)` 的扫描扇形（`mecha-future-spin 42s`）、外轨（`26s`）与反向内轨（`18s`）、轨道热点呼吸（`mecha-future-beacon 3.8s`）、核心菱形脉冲（`mecha-future-core 4.8s`）以及沿磁轨疾驰的带光晕光包（`mecha-future-packet`，同时使用正向与反向、不同速度与负延迟）。全部动画只涉及 `transform`、`stroke-dashoffset` 与 `opacity`。
- **真正透出到界面后方**：FUTURE 将 `.mecha-host-frame` 的侧栏、中央内容列、右栏和底部栏背景改为高透光白蓝渐变（分别约 0.56 / 0.34 / 0.50 / 0.56），并把宿主 `::before` 压到约 0.04；同时针对新版 DSH 的 `display: contents` 插槽包装层，将 `_sidebarCol`、`_centerCol > _mainPanel` 与 `_bottomRow` 下不同层级的 `[class*="_root"]` 根节点设为 `background: transparent !important`，确保原生不透明面板不再遮挡壁纸。HUD、输入框、任务条与菜单保留自身高不透明表面，因此壁纸从留白与半透明底层后透出，正文仍清晰可读。可通过 `--mecha-future-opacity` 调节强度；仅 `html[data-mecha-theme="future"]` 显示。
- **左上角 AEGIS 纯线条机甲头像与呼吸特效**：`buildFutureHeadMarkup()` 在动态层左上区域以纯线条 wireframe / 工程制图风格绘制原创机甲头部（中心 `(446,210)`，约 110px 半径），与 `ORBITAL AEGIS` 壁纸叠放并位于磁轨上方。全部结构均为 `fill: none`，不使用任何渐变或色块填充：只以钴蓝 / 青蓝的不同粗细描边与透明度勾勒头盔切面、外扩 V 形天线与圆端、双耳通讯翼舱与侧向短翼、切角额甲、双眼框线与内框、双颊各 3 道散热槽、口部进气格栅与下颌护甲、领甲肩翼及两层刻度校准光环；仅额头与胸口菱形棱晶、耳侧节点与少量外环弧段以洋红描边作线稿点缀。下方标注 `AEGIS HEAD // PILOT LINK 05`。动画由 `var(--mecha-breathe-speed, 3s)` 与 `var(--mecha-breath-ease)` 驱动并与 FUTURE 灯芯同相：`.future-head__lift` 通过 `mecha-future-head-lift` 轻微上浮 / 放大，`.future-head__aura` 外圈虚线与 `.future-head__breath-ring` 双层校准环扩散，`.future-head__eyes` 开合呼吸，叠加 `.future-head__pulse--eye/core/flare` 青色虚线眼光环与眼芯线、`.future-head__pulse--gem/chest` 洋红虚线棱晶脉冲环、`.future-head__pulse--vent` 颊部散热槽描边与 `.future-head__tip` 天线端圈点亮，峰值后回落；全部仅使用 `opacity` / `transform`，无实时滤镜，其他主题隐藏。原填充版使用的 `mechaFutureHeadAura / Dark / Silver / Blue / Deep / Eye / Gem / GlowCyan / GlowPink` 渐变定义已全部移除，标记在加载时缓存。

### FUTURE 全息矢量光翼呼吸灯

- **仅 FUTURE 启用**：`buildFutureBreathVectorSvg()` 生成 `.mecha-future-breath-vector`，由 `MechaDock` 插入 `.mecha-frame` 右侧中部、与 `.mecha-frame__breathe` 同位叠加；默认 `display: none`，仅 `html[data-mecha-theme="future"]` 时显示，位于原有灯芯位置并围绕 `--mecha-future-wing-scale`（默认 `0.48`，初版 `0.96`，整体特效已缩小 50%）缩放。原有菱形呼吸灯、灯芯与互斥机制保持不变，3.0s 呼吸相位与配色不变。
- **矢量结构**：以 `viewBox="-66 -70 132 140"` 绘制，包含上下各 3 层（内/中/外）蓝青渐变翼片、4 枚灯尖（外侧 2 枚玫红、内侧 2 枚蓝白）、C 形全息括弧准星、内环虚线、左侧 3 条水平刻度、底部大写 `LINK` 标签以及 5 道水平速度线。所有元素均在 SVG 内以 `opacity`、`transform`、描边 `stroke-dashoffset` 动画，无实时滤镜或位图。
- **与灯芯同步的呼吸阶段**：使用 `var(--mecha-breathe-speed, 3s)` 与 `var(--mecha-breath-ease)` 驱动全部关键帧（光晕 `mecha-future-vector-halo`、翼片填充 `-fill`、翼缘描边 `-edge`、翼脉 `-rib`、准星 `-reticle`、速度线 `-streak`、灯尖 `-tip`）。0%–6% 光晕与填充从暗态开始展开；22%–42% 翼片、翼脉和准星逐层展开并变亮；42%–56% 为峰值（翼片高亮、准星张开、玫红灯尖点亮，约 43%–64% 速度线向外掠出后消失）；64%–94% 光晕、翼脉、描边和灯尖依次衰减并向外略扩散，94%–100% 完全消失，与灯芯 3.0s 呼吸相位一致。通过负延迟让上方和下方翼片略有错峰，呼吸更有机。
- **性能与互斥**：仅 `FUTURE` 渲染，其他预设隐藏且不参与绘制；容器 `pointer-events: none; contain: layout paint style`，动画只操作各子层自身，不触发布局或全幅重绘。

## OCEAN 专属深渊潮汐动态背景

- **仅 OCEAN 启用**：`html[data-mecha-theme="ocean"]` 时显示 `.mecha-wallpaper__ocean`，其余预设保持 `display: none`。`buildOceanWallpaperSvg()` 生成 `viewBox="0 0 1600 1000"` 的两张叠放 SVG：静态底图 `.mecha-ocean-svg--base`（`contain: layout paint style`）与动态层 `.mecha-ocean-svg--fx`（`contain: strict`）；整体强度由 `--mecha-ocean-opacity` 控制（默认 `0.98`）。SVG 只在模块加载时构造一次并缓存。
- **全蓝深海配色**：主题色板锁定钴蓝 `#3d8bff`、靛蓝 `#6b7cff`、冰蓝 `#7ad7ff` 与深海军蓝底色（`#050a1e → #08142e → #0c1e42 → #122b5c`）；状态色也全部改为蓝系（成功 `#4f9bff`、错误 `#8399ff`、提醒 `#a5c9ff`、特殊 `#6f7dff`）。OCEAN 专属 CSS 与 SVG 生成器不再使用青绿、橙、紫或灰色高光，从而与 CRYO 的冰青机械、EMBER 的熔金、SYNTH 的幻紫、RHEINMETALL 的钢金和 FUTURE 的亮白浅蓝明确区分。
- **静态海底底图**：从表层钴蓝到深渊近黑的渐变海水、右上 `#3c8cff` 径向光晕与 6 条斜向入水光柱、细密上升气泡与星点；左右两座海山各 6 圈闭合等深线（`ocean-base__contour`，透明度 0.14–0.29，部分为断续测绘线），底部另有 6 条海山横剖弧线；左右两株枝状海扇与 36 根海草（靠边海草中约 62% 带发光尖端）构成海底轮廓；四条潮汐波带 `W1 y≈812 / W2 y≈690 / W3 y≈302 / W4 y≈924` 由静态波形 + 宽幅柔光 + 流动亮束叠成；右侧测深刻度尺从 `-0 m` 标到 `-2880 m`；左上 / 右上 / 左下 / 右下布置 `OCEANISM // ABYSSAL TIDE`、`PHOSPHOR 480 nm // DEEP CURRENT`、`PELAGIC LAYER // 0–200 M`、`BIOLUMINESCENT ZONE // TIDE LOCK` 等八组标注，字号与位置避开宿主顶栏与底部状态栏（底部文字为可读性提高到 0.68–0.88 透明度）。
- **动态层与节奏**：
  - **焦散光纹**：3 组焦散虚线（`ocean-fx__caustic--a/b/c`，12–18s 交替漂移 ±26px 并伴随 9s 的 `stroke-dashoffset` shimmer），模拟海面折射在水中的摇曳光网。
  - **潮汐波动与潮流**：4 条 `ocean-fx__swell--w1..w4` 主波以 11–17s 水平 ±18px 轻微摆动；每条波上叠一条 `ocean-fx__current` 亮束与一条 `ocean-fx__current-glow` 宽幅柔光，按 13–23s 周期让虚线光段沿波形单向流过（`stroke-dashoffset: -110`），四层相位错开。
  - **上升浮游光点**：`ocean-fx__drift--far/mid/near` 三层点阵分别以 72s / 46s / 30s 匀速上浮 1000px 并无缝循环，单个光点 `ocean-fx__mote` 以 6.4s 明暗闪烁，部分带径向光晕。
  - **水母**：两只半透明水母（`ocean-fx__jelly--a` 位于 `(1232,252) scale(1.12)`，`--b` 位于 `(436,642) scale(0.64)`）分别以 17s / 21s 缓慢上下漂移；伞盖（`ocean-fx__jelly-bell`）以 6.4s 呼吸节奏缩放，触手（`ocean-fx__jelly-tentacles`）以 8s / 9.5s 随波摆动。
  - **蝠鲼**：两尾半透明蝠鲼以 `ocean-fx__ray--major`（`translate(0 310) rotate(-5)`，46s 从左至右 `-500 → 1960px`）与 `--minor`（`translate(0 706) rotate(176)`，62s 从右至左 `1920 → -520px`）反向巡游，半透明翼面只叠加轻微的明暗呼吸，不遮挡正文阅读。
  - 全部动态只动画化 `transform`、`opacity` 与 `stroke-dashoffset`，没有实时滤镜或位图。
- **透出与隔离**：OCEAN 同样把 `.mecha-host-frame` 的侧栏、中央列、右栏、底部行及其多层 `_root` 包装节点设为透明，仅叠加轻量深海军蓝遮罩（侧栏 0.56、中央 0.26、右栏 0.48、底部 0.54、整体 `::before` 0.04），让整幅海域从对话区、输入区与侧栏后方透出；卡片、输入框与弹层保持自身表面。

### OCEAN 潮汐水母呼吸灯

- **仅 OCEAN 启用**：`buildOceanBreathTideSvg()` 在右侧中部原有菱形呼吸灯位置叠加 `.mecha-ocean-breath-tide`（`right: -76px; top: 50%; width: 152px; height: 172px; margin-top: -86px`，`viewBox="-76 -86 152 172"`，原点 `(0,0)` 对准灯芯中心；`z-index: 2`，`pointer-events: none`，仅 `html[data-mecha-theme="ocean"]` 显示）。原有灯体、灯条与 6.4s 呼吸相位保持不变。
- **水母伞与涟漪**：`.ocean-tide__bell` 是以灯芯为圆心向左展开的半透明水母伞（含弧形伞盖、放射伞脉、内缘钩线与发光伞心）；灯光升到约 54%–64% 时由 `scale(0.18)` 展开到 `scale(1.06,1.02)`、透明度至 0.96，随后在 88% 前收束消失。两枚 `ocean-tide__ring` 以 22% 相位错峰从 `scale(0.2)` 扩散到 `scale(1.62)` 并淡出；`ocean-tide__aura` 在 50%–64% 达到 0.8–0.98 的峰值。
- **触手与光点**：6 条描生触手（`stroke-dasharray: 26 112`、`stroke-dashoffset: 110 → 0`）在 22%–78% 间依次舒展并以 0.08–0.4s 延迟错峰；6 枚冷白蓝光点（`ocean-tide__mote`，三组不同漂移轨迹）从灯芯向左上 / 左下浮起；`ocean-tide__core` 径向冷芯与四角星芒（`ocean-tide__star`，峰值旋转展开 18°→64°）与灯芯同步点亮并最先熄灭。
- **性能**：仅使用 `opacity`、`transform` 与 `stroke-dashoffset` 关键帧，无实时滤镜；淡出后完全不绘制，只在 OCEAN 呼吸周期后半段短暂出现。

## OCEAN 每日首次入场动画（海洋入场）

- **触发条件与开关**：仅当目标为 `OCEAN`、入场动画总控开启，且“无限连播”开启或本地日期与 `last-date` 不同时，从其他主题切入 `OCEAN` 触发一次；直接选中当前已激活的 `OCEAN` 不触发，首次加载默认主题也不会自动播放。总控 `入场动画` 关闭优先于 `无限连播`；重新打开入场动画会清除所有主题的 `last-date`，重置当日名额。七套入场共享同一输入锁，任一入场正在播放时其他入场不会启动。
- **结构与视觉**：运行时在 `document.body` 末尾临时挂载 `.mecha-ocean-entrance`（`position: fixed; inset: 0; z-index: 2147483200; overflow: hidden; pointer-events: auto; cursor: progress; user-select: none`，`role="status"` + `aria-live="polite"`）。总时长 `OCEAN_ENTRANCE_TOTAL_MS = 6000ms`，整体 `mecha-ocean-entrance-out` 0–86% 保持不透明、86%–100% 线性淡出；`OCEAN_ENTRANCE_CLEANUP_MS = 6500ms` 兜底清理。内部包含：
  - `__depth / __surface / __flash / __shafts`：深蓝海水径向 + 纵向渐变（1400ms 淡入）、顶部海面椭圆光斑（1700ms 扩散淡出）、冷蓝闪光（900ms）与 107° 斜射光柱（6000ms 缓入缓出，蒙版向下渐隐）；
  - `__vortex`：`buildOceanEntranceVortexSvg()` 生成的巨型椭圆涡流环与刻度，在入场前半段旋转扩张并淡出；
  - `__waves`：`buildOceanEntranceWavesSvg()` 生成的 4 层错峰潮汐波、流动亮束、浪尖碎浪与泡沫，在入场中下部持续翻涌；
  - `__jelly`：左右两只 `buildOceanEntranceJellySvg('left' | 'right')` 发光水母（伞盖、放射伞脉、触手与光晕，以 `--jelly-delay` 错峰出现并漂移）；`__manta`：`buildOceanEntranceMantaSvg('main' | 'small')` 的巨型半透明蝠鲼与小型蝠鲼横穿画面；`__bubbles`：`buildOceanEntranceBubblesMarkup()` 生成的上升气泡束；
  - `__vignette`：深蓝暗角 + 标题后局部径向深蓝底池（60% × 27% at 50% 45%，中心 alpha 0.48，56% 处 alpha 0.2）压暗标题背后的正文以提高可读性；
  - `__title`：眉题 `OCEANISM // ABYSSAL DESCENT`、由 `.ocean-title__char` 逐字上浮的巨型渐变「海洋主义」（每字 1000ms、延迟 `300ms + i×96ms`；字形渐变 `#f2fcff → #c6ecff → #7fd2ff → #4b9cff → #2a61d8`，并带轻微上下浮动）、带菱形的渐变细线与副题 `A B Y S S A L   T I D E`；标题整体 6000ms：0% 隐藏 → 9%–76% 保持 → 86% 完全淡出并上浮 24px；
  - 真实潮汐水母呼吸灯联动：`OCEAN_ENTRANCE_SURGE_AT_MS = 3600ms` 时为 `html[data-ocean-entrance]="pulse"`，触发 `.ocean-tide__aura` / `.ocean-tide__bell` 的 2200ms 脉冲与两圈错峰涟漪（1800ms + 120 / 460ms 延迟），让真实水母灯在入场淡出阶段达到峰值；`OCEAN_ENTRANCE_SURGE_OFF_MS = 6300ms` 时清除 `pulse` 属性，`6500ms` 清理节点。
- **时间轴与锁定**：进入前先清理可能存在的旧海洋入场（`oceanEntranceFinish()`），将焦点 `blur()`，在 `window` 捕获阶段挂载与极寒入场相同的键盘 / 输入 / 焦点 / 指针 / 滚轮 / 触摸拦截器（`preventDefault` + `stopImmediatePropagation` + `stopPropagation`，`focusin` 时将外部焦点 `blur`），并通过 `setEntrancesLocked(true)` 同时锁定全部七套入场的状态；舞台为 `cursor: progress`。`.mecha-ocean-entrance` 的 `mecha-ocean-entrance-out` `animationend` 或 6500ms 兜底定时器触发 `finish()`：清理定时器、监听器、节点、`data-ocean-entrance` 与对应 layer，再通过 `setEntrancesLocked(false)` 解除共享锁；不写 `inert` 属性，也不受 `prefers-reduced-motion` 抑制。
- **与普通切换光幕的关系**：`applyPreset` 在 `changing` 时通过 `entrancePlayers[preset]` 调用已注册的播放器；`OCEAN` 注册为 `playOceanEntrance`，成功则由海洋入场接管、**不播放** `.mecha-switch-veil`，随后立即 `commitPreset('ocean')`。若未触发（当天已播放 / 入场总控关闭 / 直接选当前主题），才按普通切换播放轻量光幕。入场结束只解除锁定并清理，不补播普通光幕。
- **持久化与 HUD**：与其余六套入场共用 localStorage 键 `dsh-mecha-theme.entrance.disabled` 与 `dsh-mecha-theme.entrance.loop`，保留自己的日期键 `dsh-mecha-theme.ocean-entrance.last-date`（本地日期 `YYYY-MM-DD`），不写入 `cordis.patch.yml`。HUD 底部不再有第二个区块，而是与 CRYO / EMBER 共用唯一的「入场动画」总控区：无限连播开启时每次切入 `OCEAN` 都播放，关闭入场动画总控时即使无限连播开启也不播放；重新开启总控会同时清空 CRYO / EMBER / SYNTH / RHEINMETALL / FUTURE / OCEAN / DREAM 的当日日期；触发入场时 HUD 自动收起，动画结束后需重新打开。

## EMBER 每日首次入场动画（熔金入场）

- **触发条件与开关**：仅当目标为 `EMBER`、入场动画总控开启，且“无限连播”开启或本地日期与 `last-date` 不同时，从其他主题切入 `EMBER` 触发一次；直接选中当前已激活的 `EMBER` 不触发，首次加载默认主题也不会自动播放。总控 `入场动画` 关闭优先于 `无限连播`；重新打开入场动画会清除所有主题的 `last-date`，重置当日名额。七套入场共享同一输入锁，任一入场正在播放时其他入场不会启动。
- **结构与视觉**：运行时在 `document.body` 末尾临时挂载 `.mecha-ember-entrance`（`position: fixed; inset: 0; z-index: 2147483200; overflow: hidden; pointer-events: auto; cursor: progress; user-select: none`，`role="status"` + `aria-live="polite"`）。总时长 `EMBER_ENTRANCE_TOTAL_MS = 7200ms`，整体 `mecha-ember-entrance-out` 0–88% 保持不透明、88%–100% 线性淡出；`EMBER_ENTRANCE_CLEANUP_MS = 7400ms` 兜底清理。内部包含：
  - `__depth / __ambient`：深暖黑径向 + 纵向渐变压暗原界面（0–14% 淡入、76–100% 淡出），叠加一层熔金橙径向氛围光晕；
  - `__lanes`：`buildEmberEntranceLanesSvg()` 生成的独立线道层（`viewBox="-70 0 1740 1000"`、`preserveAspectRatio="none"`）。8 层基准行距 `y = 128 / 234 / 340 / 446 / 554 / 660 / 766 / 872`，每行左右各一条线道，共 16 条：左侧从 `x=-70` 沿水平线到 `x = 786 - |y-500|/√3` 后斜折向中心，右侧镜像从 `x=1670` 到 `x = 814 + |y-500|/√3` 后斜折向中心，全部汇聚到 `(800, 500)`。每条线道含暗铜双轨 `__bed`、到达后保持点亮的 `__hot`、宽光晕流线 `__flow--glow` 与同色亮芯 `__flow--core`；所有流线统一使用熔橙色（亮芯 `#ffb347`、光晕 `rgb(255 106 31 / 0.42)`），左右两侧同速、同相位、同时向中心流动。流线使用 `pathLength="100"`、`stroke-dasharray: 24 14 5 81`、`stroke-dashoffset: 29 → -100`，单次 **1650ms**、延迟 **150ms**，在 1800ms 到达中心并淡出；`__hot` 在 1650ms + 150ms 后由透明常亮至 `opacity: 0.78`，勾勒汇聚完成后的能量通道；
  - `.ember-core`：中心 `(800, 500)` 的六边形主角（外半径 104、内环 68、中心菱形 44）、十字轴与刻度；到达瞬间 `__aura` / `__sigil` / `__flash` 以约 1800ms 为峰值打开中心辉光并回落保持弱光；另有 30 枚从线道与核心上升淡出的火星 `.ember-spark`；
  - `__pool`：标题后局部暖黑 / 熔橙径向底池，压暗标题背后的正文，随标题同步出现与消失；
  - `__title`：眉题 `EMBER PROTOCOL // FORGE CONVERGENCE`、巨型熔金渐变主标题「熔金协议」（`#fff9db → #ffe9a6 → #ffd166 → #f5a63a → #d47a22` 与暖金投影）、带菱形的渐变细线 `__rule` 与宽字距副题 `E M B E R   P R O T O C O L`（两个 `span`，`gap: 1.05em`）。标题整体使用 `mecha-ember-title 3100ms cubic-bezier(0.22, 0.61, 0.25, 1) 1950ms both`：0% 隐藏并下移 18px → 29%（约 2.85s）完全浮现 → 69%（约 4.09s）保持后开始淡出上浮 → 100%（约 5.05s）完全消失并保持到结束；
  - 自上而下坠落：全部 `.ember-lane` 与 `.ember-core` 使用 `mecha-ember-lane-drop 1450ms cubic-bezier(0.4, 0, 0.6, 1) calc(5050ms + var(--row) * 66ms) both`，由原位下坠 `translateY(1140px)` 并淡出至 0；行号自上而下 0–7（核心 `--row: 3.5`），即 5.05s 顶部线道先开始，底部线道约 5.51s 启动、约 6.96s 全部坠落消失；随后整层光幕在 88%–100%（约 6.34–7.20s）完成最后的余辉淡出；`__vignette` 同步收束；
- **时间轴与锁定**：进入前先清理可能存在的旧熔金入场（`emberEntranceFinish()`），将焦点 `blur()`，在 `window` 捕获阶段挂载与其他入场相同的键盘 / 输入 / 焦点 / 指针 / 滚轮 / 触摸拦截器（`preventDefault` + `stopImmediatePropagation` + `stopPropagation`，`focusin` 时将外部焦点 `blur`），并通过 `setEntrancesLocked(true)` 同时锁定全部七套入场的状态；触发时写入 `emberLastDate = emberToday()`。`.mecha-ember-entrance` 的 `mecha-ember-entrance-out` `animationend` 或 `7400ms` 兜底定时器触发 `finish()`：清理定时器、监听器、节点、`emberEntranceState` 对应播放状态、`emberEntranceLayer` 与旧入场，再通过 `setEntrancesLocked(false)` 解除共享锁；不写 `inert` 属性，也不受 `prefers-reduced-motion` 抑制。
- **与普通切换光幕的关系**：`applyPreset` 在 `changing` 时通过 `entrancePlayers[preset]` 调用已注册的播放器；`EMBER` 注册为 `playEmberEntrance`，成功则由熔金入场接管、**不播放** `.mecha-switch-veil`，随后立即 `commitPreset('ember')`。若未触发（当天已播放 / 入场总控关闭 / 直接选当前主题），才按普通切换播放轻量光幕。入场结束只解除锁定并清理，不补播普通光幕。
- **持久化与 HUD**：与其余六套入场共用 localStorage 键 `dsh-mecha-theme.entrance.disabled` 与 `dsh-mecha-theme.entrance.loop`，保留自己的日期键 `dsh-mecha-theme.ember-entrance.last-date`（本地日期 `YYYY-MM-DD`），不写入 `cordis.patch.yml`。HUD 底部唯一的「入场动画」总控区同时控制熔金入场：无限连播开启时每次切入 `EMBER` 都播放，关闭总控时即使无限连播开启也不播放；重新开启总控会同时清空 CRYO / EMBER / SYNTH / RHEINMETALL / FUTURE / OCEAN / DREAM 的当日日期；触发入场时 HUD 自动收起，动画结束后需重新打开。

### 幻紫协议 · 雷霆入场
- **触发与播放器**：`playSynthEntrance()`，专属日期键 `dsh-mecha-theme.synth-entrance.last-date`，总时长 `SYNTH_ENTRANCE_TOTAL_MS = 7200ms`，兜底清理 `SYNTH_ENTRANCE_CLEANUP_MS = 7600ms`。从其他主题切入 `SYNTH` 时由 `entrancePlayers.synth` 接管，播放期间通过共享锁拦截键盘、指针、滚轮、触摸与焦点，HUD 自动收起；结束只解除锁并清理，不再补播普通光幕。
- **结构与视觉**：`.mecha-synth-entrance` 全屏舞台内依次叠加：深紫风暴夜空 `.mecha-synth-entrance__sky`；由 `buildSynthEntranceSvg()` 一次性缓存的 1600×1000 风暴层（顶部厚层雷云与底部暗云、透视紫网格与放射地平线、多层旋转轨道环 / 刻度 / 菱形节点、中心圆形闪电徽记）；`.mecha-synth-entrance__rounds` 四段全屏白紫闪光（约 0.36 / 1.05 / 1.9 / 2.8s 附近爆发，采用分时 keyframes 形成连续落雷的节奏）；斜向雨丝、频闪扫描、故障色带、HUD 角框与底部遥测。
- **闪电绘制**：SVG 内 6 条主分叉雷道（左右两条大折线主干、额外交错支路与末端小分叉）带 `.synth-es__bolt--hot / --white / --violet / --cyan` 多层辉光；以 `pathLength="100"` 与 `stroke-dasharray / stroke-dashoffset` 沿真实路径快速描出，再伴随白 / 紫 / 青三色频闪在 0–4.3s 间多轮点亮，随后整体淡出到透明。
- **标题与故障字效**：`.synth-et__eyebrow` 为 `SYNTH PROTOCOL // STORM BREACH`，主标题「幻紫协议」采用白紫→洋红渐变、巨幅字重与品红投影；每个字形 `i::before / i::after` 生成青 / 品红错位残影，配合 `mecha-synth-title-glitch` 在前 1.6s 内抖动、切条与快速收敛，随后清晰停留并在 4.7–5.5s 上浮淡出；副题 `S Y N T H   P R O T O C O L` 和中心细线同步出现。
- **收束**：风暴层在 4.6–7.0s 整体上移淡出，`.mecha-synth-entrance` 通过 `mecha-synth-entrance-out` 在 88%–100%（约 6.34–7.2s）完成余辉消散，最终露出真实 SYNTH 电路壁纸；静态预览见 [synth-entrance-preview.png](../release/synth-entrance-preview.png) 与 [synth-entrance-cycle.png](../release/synth-entrance-cycle.png)。

### 未来机甲 · 未来入场
- **触发与播放器**：`playFutureEntrance()`，日期键 `dsh-mecha-theme.future-entrance.last-date`，总时长 `FUTURE_ENTRANCE_TOTAL_MS = 7000ms`，兜底清理 `FUTURE_ENTRANCE_CLEANUP_MS = 7300ms`。每次切入 `FUTURE` 时由 `entrancePlayers.future` 接管，遵循同一总控 / 无限连播 / 每日首次规则与共享锁。
- **全息启动舞台**：`.mecha-future-entrance` 为白青浅色全息 HUD 风格，`.mecha-future-entrance__scene` 由 `buildFutureEntranceSceneSvg()` 生成并缓存（1600×1000）：浅色坐标网格与四角刻度、巨型圆形 AEGIS 机库投影环、同心仪表环 / 辐射刻度 / 动量弧段、左右航迹线与水平扫描线；四周 HUD 文案 `ORBITAL AEGIS // BOOT SEQUENCE`、`UPLINK 98.6% // SYNC`、`AEGIS CORE // ONLINE`、`RAIL SYNC 100% // PILOT LINK READY`。
- **AEGIS 头部与光爆**：画面中心偏上的线稿 AEGIS 机甲头部（蓝 / 青 / 洋红描边与高亮充能眼线、双侧传感耳翼、额心菱形核心），配合 `.mecha-future-entrance__flare` 径向白青闪光与 `.mecha-future-entrance__scan` 上下扫过的全息扫描带；`.mecha-future-entrance__frame` 四角折线框在启动瞬间向内锁定。
- **标题**：主标题「未来机甲」使用青→天蓝→深蓝分层渐变、高光描边与长投影，左右带有速度斜纹；眉题 `AERO FRAME // MK.V · ORBITAL AEGIS`，副题 `F U T U R E   M E C H A`。逐字 `--ci` 延迟上浮展开，约 1.6–4.9s 清晰停留，随后整体化作蓝白光尘向左上 / 右上风道消散，全息环、网格与遥测在约 6.4–7.0s 淡出并回收至真实 FUTURE 浅色壁纸；预览见 [future-entrance-preview.png](../release/future-entrance-preview.png) 与 [future-entrance-cycle.png](../release/future-entrance-cycle.png)。

### AI之梦 · 神经虹膜与梦境入场
- **主题配色**：`DREAM`（id `mecha-dream`，`dark`，#07）以深靛紫 `#0b0b20` 为底，薄荷青 `#7cf2dc` / 蜜桃橙 `#ffb58c` / 玫瑰粉 `#ff82c8` 为信号色；面板深紫半透明，保留底层壁纸通透感，正文浅紫白 `#eef0ff`、强调文字柔彩渐变，代码 / 输入区保持可读暗底。
- **动态背景**：`.mecha-wallpaper__dream` 由一次性缓存的 1600×1000 底图 + 动态层构成：深靛紫星云底与四角阶梯坐标、左右神经节点星座与垂直数据光柱、中央 14 瓣曼陀罗花窗（24 片交叠星叶、渐变花瓣、星座连线、中心瞳孔底环与 4 层椭圆轨道 / 逆向虚线椭圆 / 三角卦象）、外围悬浮多面体与微光粉尘；动态层叠加四条薄荷–蜜桃–玫粉光波（各自独立 13–22s 正弦漂移）、0.74 透明度的斜向数字雨、猫眼瞳孔高光与星尘闪烁。全幅壁纸穿过透明化的侧栏与对话区，文字可读性由各列轻暗紫遮罩保证。
- **虹膜呼吸灯**：右侧中部 `.mecha-dream-iris` 为竖向猫眼虹膜，外层旋转刻度环与青色扫描弧，虹膜底色深蓝→紫，竖瞳薄荷绿到暖金环，4 道环形径向脉动与瞳孔细缝开合，随 `--mecha-breathe-speed`（约 6.4s）呼吸；呼吸峰值处眼内光晕展开，外围四角菱形星芒亮起。
- **梦境入场**：`playDreamEntrance()`，日期键 `dsh-mecha-theme.dream-entrance.last-date`，总时长 `DREAM_ENTRANCE_TOTAL_MS = 7600ms`，兜底清理 `DREAM_ENTRANCE_CLEANUP_MS = 7900ms`；约 5.1s 添加 `data-dream-entrance="bloom"` 触发一次全屏色彩绽放，7.6s 撤销。`.mecha-dream-entrance` 由深靛黑幕、薄荷–蜜桃–玫粉极光纱幕（`buildDreamEntranceAuroraSvg()`）、数字雨（`buildDreamEntranceRainSvg()`）、巨型曼陀罗传送门（`buildDreamEntranceRosetteSvg()`，含多层同心圆、八重花瓣与放射星轨）、逐字发光的柔彩大标题「AI之梦」（眉题 `AI DREAM // ONEIRIC SYNTHESIS`，副题 `A I   D R E A M`）与去饱和纱幕分层组成；标题自中央瞳孔中由虚聚焦、由小到大浮现，约 2–5s 清晰，随后镜头推进 / 溶解，最后露出带猫眼呼吸灯的 DREAM 主界面。预览见 [dream-wallpaper-preview.png](../release/dream-wallpaper-preview.png)、[dream-full-live.png](../release/dream-full-live.png)、[dream-entrance-preview.png](../release/dream-entrance-preview.png) 与 [dream-entrance-cycle.png](../release/dream-entrance-cycle.png)。

## 流畅切换

- **即时预览**：点击 HUD 色块或设置卡片时，插件先立刻应用配色并高亮目标卡片，不必等 DSH 配置写入往返。
- **轻量光幕过渡**：不调用 View Transitions API、不对整页生成快照；点击同一帧直接提交新主题，再由固定在顶层的独立合成层 `.mecha-switch-veil` 播一次约 380ms 的目标主题色半透明光幕、斜向扫光（约 460ms）与 2px 顶边细缝。光幕只动画化 `opacity / transform`，`pointer-events: none`，不遮挡输入、不冻结背景 / 壁纸 / 呼吸灯；`animationend` 与 700ms 兜底定时器负责清理，快速连点会取消旧层并重启同一层光幕。
- **七套入场例外**：若本次切换从其他主题切入 `CRYO`、`EMBER`、`SYNTH`、`RHEINMETALL`、`FUTURE`、`OCEAN` 或 `DREAM` 且对应入场动画触发，则由该主题的专属入场接管，普通 `.mecha-switch-veil` 不叠加播放；入场结束后只解除锁定并恢复交互，不再补播普通光幕；未触发入场时仍播放轻量光幕。
- **后台持久化**：预览后异步写入 `mecha-theme.preset`；写入成功只确认状态，不再二次重放主题。写入被拒绝或失败时自动回退到上一个持久化预设并显示“保存失败”。
- **连续点击保护**：预览期间收到的旧配置快照会被忽略，只有与当前目标一致的持久化结果才会清除预览标记，避免来回闪回；快速连点时色板始终立即响应，只保留最后一次选择，等前一次写入落定后自动持久化最终目标。

## 使用位置

- 右下角 `MECHA` 悬浮 HUD：展开后可在八档之间一键切换，点击后当前预览色板立即高亮并同时换肤，随后在右下角确认同步状态。
- HUD 底部唯一的「入场动画」总控区：两枚按钮「入场动画」与「无限连播」统一控制所有带入场动画的主题（当前为极寒入场、熔金入场、幻紫雷霆入场、莱茵入场、未来入场、海洋入场与 AI之梦入场；今后新增主题只需注册播放器与日期键，不再增加按钮），状态显示“每日首次 / 无限连播 / 已关闭”；关闭总控后所有入场都不播放，重新开启会清空全部主题当日记录并重置名额。
- 设置 → 通用设置：在页面下方滚动到「机甲主题 · 预设涂装」卡片，包含八张色板预览卡与同步状态。
- 原有的「浅色 / 深色 / 跟随系统」外观选择仍保留，并作为原厂外观使用。

## 交互细节

- 选择预设通过宿主插件配置命名空间 `mecha-theme` 持久化，写入 DSH profile 的 `cordis.patch.yml`；重新加载或重启 DSH 后自动恢复。
- 选中机甲预设时，原厂外观会保留在本地，切回 `OFF` 即可恢复；原厂模式不会覆盖原主题选择。
- 在机甲模式中直接点选原厂外观，会自动记为 `OFF`，HUD 与设置卡片同步更新。
- 所有涂装仅作用于界面样式与色板，不修改对话数据、工具输出或模型内容。

## 实现说明

- 浏览器端通过 `ctx.theme.register` 注册七套自定义主题（5 套 `dark` + 2 套 `light`），使用 DSH 官方别名变量重绘整个界面。
- 额外样式由插件自身的 `<style>` 注入，HUD 与设置卡片均为插件拥有的界面，不改动宿主源码。
- `preset` 存储于宿主插件配置命名空间 `mecha-theme`，由 `configForms` 提供实时快照与写入；视觉层通过内部 bridge 先预览、后确认，失败可回退。
- 边框流光与呼吸元素使用合成友好的 `transform` / `opacity` 动画，减少全屏滤镜与混合模式带来的逐帧开销。
- **性能优化（流畅度）**：CRYO 装甲、EMBER 蜂巢、SYNTH 电路、RHEINMETALL 陀螺环、FUTURE 轨道神盾、OCEAN 深渊潮汐与 DREAM 神经虹膜壁纸均拆为静态底图与动态光效两张叠放 SVG（`.mecha-armor-svg--base` / `--fx`、`.mecha-ember-svg--base` / `--fx`、`.mecha-synth-svg--base` / `--fx`、`.mecha-rhein-svg--base` / `--fx`、`.mecha-future-svg--base` / `--fx`、`.mecha-ocean-svg--base` / `--fx`、`.mecha-dream-svg--base` / `--fx`）。RHEINMETALL 将静态盘面、镜片、文字留在底图，旋转壳层（`.rhein-shell`）作为底图内的独立合成层运行，环绕光轨与轮毂脉动 / 镜片轨道进入 `contain: strict` 的动态层，避免其动画触发整张壁纸重绘；OCEAN 把海底地形、海扇、海草、波浪底线与全部文字留在底图，浮游光点、水母、蝠鲼、焦散与潮流全部进入 `contain: strict` 的动态层；DREAM 将星云底、曼陀罗花窗、星座、悬浮多面体与文字置于底图，动态光波、数字雨、瞳孔高光与星尘只进入动态层；FUTURE 的机甲头像全部呼吸层同处动态层并只动画化 `opacity` / `transform`。RHEINMETALL 雷达盘、OCEAN 水母呼吸灯与 DREAM 猫眼虹膜同样把静态 / 动态结构分层，并用独立容器隔离。装甲霓虹父组 `.armor-neon` 只动画 `opacity`，静态光晕由子组 `.armor-neon__glow` / `__core` 承担；EMBER 流光同样将静态蜂巢轨、铆钉与动态芯线分层。HUD 触发按钮与面板不再使用实时 `backdrop-filter`，改用高不透明度渐变背景与静态内阴影，保留原有外形、边框与配色；八张预设卡片仅在 HUD 展开时渲染，收起时不保留 React 子树；固定装饰层（边框、壁纸、角标、HUD 停靠点）使用 `contain` / `will-change` 隔离重绘范围。装甲、蜂巢、SYNTH 电路、RHEINMETALL 陀螺环 / 雷达 / 莱茵入场圆片、FUTURE 光翼 / 机甲头像、OCEAN 潮汐水母、DREAM 神经虹膜、霜晶与白雾，以及七套入场舞台的 SVG 标记在模块加载时生成一次并缓存，React 重渲染不再重复拼接数百个路径字符串；EMBER / SYNTH 呼吸灯特效、DREAM 虹膜 / 壁纸特效、OCEAN 水母灯效同样在模块加载时构造一次并只动画化 stroke-dashoffset、transform 与 opacity，隐藏状态不参与绘制。
- **滚动期间动画连续**：不监听滚动状态，不在滚动时暂停动画、隐藏动态图层或切换特效模式；壁纸、边框光效、呼吸灯与 HUD 动效在滚动期间保持与静止时一致的连续播放。已有的静态 / 动态 SVG 分层、合成层隔离与重绘范围控制继续保留。
- 卸载或禁用插件时自动移除装饰并恢复原厂主题。

## 兼容性与排障

- OCEAN 深渊潮汐与潮汐水母实测：在运行中的 DSH 桌面 Web GUI（1624×1042）从 HUD 选择 `06 / OCEAN 海洋主义` 后，右下角状态由 `SYNTH` 切换为 `OCEAN`，`cordis.patch.yml` 的 `mecha-theme.preset` 已落盘为 `ocean`。8 帧 live 采样（约 0.85s 间隔）确认四层潮汐亮束沿波形流动、水母伞与触手摆动、蝠鲼横向巡游、浮游光点上升；右侧潮汐水母灯效在灯芯峰值帧展开（灯区平均亮度由约 25.8 升至 42.9），可见水母伞向左张开、双层涟漪、描生触手与冷白光点；截图与壁纸干净预览见 [ocean-lamp-cycle.png](../release/ocean-lamp-cycle.png)、[ocean-wallpaper-preview.png](../release/ocean-wallpaper-preview.png) 与 [ocean-full-live.png](../release/ocean-full-live.png)。
- DSH 的 `ui-theme` 配置只接受内建的 `light / dark / system`，且所有插件配置表单共享同一个设置镜像。外部主题 `ctx.theme.setTheme('mecha-*')` 不会写入 `ui-theme.preference`；因此镜像更新触发 `ThemeRuntime.adopt()` 时，DSH 可能把内存中的偏好短暂还原为已持久化的内建值。
- 本插件把 `mecha-theme.preset` 作为唯一真实来源：当 DSH 因共享镜像还原内建主题、但配置仍是机甲预设时，插件会**在 `theme/change` 派发结束后的微任务中**重新应用对应的 `mecha-*` 主题（不能在事件监听器内同步重入 `setTheme`，否则 `ThemePresenter` 会被同一轮事件继续派发的旧浅色快照覆盖，出现“状态已是 CRYO 但页面还是浅色”的冷启动 bug）。初次启动直接同步提交配色，不播放切换光幕。只有用户主动选 `OFF` 时才解除涂装并恢复进入机甲模式前的内建主题；彻底退出并重新登录 DSH 后已验证自动恢复 CRYO。
- 已在运行中的 DSH 桌面 Web GUI 实测：`OFF→CRYO`、`CRYO→EMBER`、`EMBER→SYNTH`、`SYNTH→OFF` 均稳定生效；加入流畅切换后实测 `FUTURE→RHEINMETALL→SYNTH→FUTURE` 连续切换、淡变中间帧、卡片即时高亮、配置落盘与插件热重载恢复均正常。
- 最终对称改版实测：Windows 关闭系统动画时仍可见顶部 / 底部光带与呼吸灯运动；两帧像素采样得到顶部与底部光带横坐标一致（约 `443–696` 与 `534–775`，并同步右移），左右两侧保持静止细边线，`RHEINMETALL→SYNTH→FUTURE` 即时切换与持久化正常。
- FUTURE 轨道神盾与矢量光翼实测：在运行中的 DSH 桌面 Web GUI（1624×1042）确认整幅壁纸在半透明侧栏/对话区后清晰可见，右侧光翼随 3.0s 灯芯相位展开、峰值与消散；6 帧光翼周期采样（0.49s–3.81s）覆盖展开→暗态→峰值→回落，峰值帧（3.13s）测量到最高蓝色发光像素占比。设计权衡：通过提高轨道/磁轨/翼片对比度并保持列背景为 0.34–0.56 的半透明覆盖，让壁纸成为可辨识的“浅色轨道神盾”，同时保持聊天文字与输入控件的可读性；当宿主面板结构外包 `display: contents` 插槽时，必须使用兼容多级 `> div > [class*="_root"]` 的透明选择器，否则原生根节点的 `rgb(242,247,255)` / `rgb(235,244,255)` 不透明背景会完全遮住壁纸。
- FUTURE 左上角 AEGIS 线稿机甲头部实测：在运行中的 DSH 桌面 Web GUI（1624×1042）确认 `preset: future` 实机画面左上角显示完整纯线条头部、`AEGIS HEAD // PILOT LINK 05` 标注与双层校准光环，线稿与右侧轨道神盾的蓝 / 洋红描边风格统一，无任何填充色块，也不遮挡侧栏导航与聊天正文；9 帧实机连续采样确认眼睛虚线环、额头 / 胸口洋红脉冲环、外圈虚线光环与整体上浮随 3.0s 灯芯周期逐层点亮再渐隐回落；`node --check`、JSON 校验与预览链接检查通过，旧的填充版渐变定义与 `fill="url(#mechaFutureHead…)"` 引用均已清除。预览见 [future-head-preview.png](../release/future-head-preview.png) 与 [future-head-cycle.png](../release/future-head-cycle.png)。
- CRYO 每日首次入场动画实测（DSH 重启加载新代码后，1624×1042）：在 HUD 中从 `CRYO → EMBER → CRYO` 首次切换自动触发，连续帧确认寒风曲线、雪球、冰蓝闪光、暗角与巨型「极寒协议 / CRYO PROTOCOL // FIRST DESCENT」标题约 1.8s 可见，2.6s 标题清晰且装甲线路增亮，3.8s 标题淡出，5.3s 后 overlay 已清理、HUD 自动恢复、主题为 `CRYO`；同日第二次 `EMBER → CRYO` 不触发且 HUD 保持展开。开启无限连播后再次切换到 `CRYO` 可重复入场；动画期间尝试点击其他主题卡片与按 `Tab` 均被拦截，结束后正常恢复。无限连播仍开启时关闭「入场动画」，切换到 `CRYO` 也不触发；重新开启「入场动画」后清除当日记录、状态回到“每日首次”。最终工作区状态为 `preset: cryo`、入场动画开启、无限连播关闭、HUD 收起。
- CRYO 入场动画加长与四角雪花改版实测（1624×1042，HMR 加载新代码）：触发后约 1.7s 寒风与角落霜枝开始生长，2.5–3.6s 四角六重冰晶雪花完全展开并与巨型标题同屏清晰可见，3.6–4.4s 冰蓝装甲脉冲扫过，5.1–5.9s 雪花与标题按同一节奏逐渐淡出且文字接近透明，6.6s 后整个 overlay 已清理、CRYO 正常可交互。静态 resvg 预览另确认四角雪花轮廓完整、对称且不进入中央标题区。时间轴实测总长由 4.8s 延长至约 6.24s，全部分段（闪光、风幕、寒风、雪球、标题、装甲脉冲与兜底清理）统一乘以 1.3。
- OCEAN 每日首次入场动画实测（1624×1042，HMR 加载新代码）：在 HUD 中从 `OCEAN → EMBER → OCEAN` 首次切换自动触发，连续帧确认深蓝压暗与斜射光柱、涡流椭圆、四层潮汐波与碎浪、巨型 / 小型蝠鲼、左右水母、上升气泡、巨型渐变「海洋主义」与 `OCEANISM // ABYSSAL DESCENT` / `A B Y S S A L   T I D E` 约 1.8–4.0s 清晰可见，4.6–5.4s 标题与光幕渐隐，6.2s overlay 基本透明并露出 OCEAN 界面与 HUD，6.6s 后完全清理。第二轮调整标题底池并将真实水母灯脉冲窗口移到 3.6–6.3s，确认淡出时右侧水母灯亮起、涟漪外扩（`.tmp/ocean2_*.webp`）。共享锁定改造后回归 `EMBER → CRYO`，极寒入场仍正常触发并在约 6.8s 后清理；`Tab` / 主题按钮在入场期间被拦截。
- 单一入场总控改造实测（1624×1042，HMR 加载新代码）：HUD 底部只保留一个「入场动画」区块与两枚按钮（入场动画 / 无限连播）。开启无限连播后分别切换到 CRYO 与 OCEAN 都能重复触发对应入场并自动收起 HUD；关闭无限连播后恢复每日首次。关闭入场动画总控后切换到 CRYO / OCEAN 均不触发入场且 HUD 保持展开；重新开启总控会清空两主题当日日期，OCEAN 首次切入正常入场，同日第二次不再触发。最终状态已恢复为 `preset: ocean`、入场动画开启、无限连播关闭、两主题日期已重置、HUD 收起。
- EMBER 每日首次入场动画（熔金入场）实测（1624×1042，HMR 加载新代码）：在 HUD 中从 `FUTURE → EMBER` 首次切换触发，实机连续帧确认左右 16 条同为熔橙色的流线从画面两侧同时流向中心并在约 1.8s 汇聚，中心六边形 / 菱形熔芯闪光；约 3s 时金色「熔金协议」、眉题 `EMBER PROTOCOL // FORGE CONVERGENCE` 与副题 `E M B E R   P R O T O C O L` 清晰显示；约 5s 标题淡出，随后核心与所有线道自上而下错峰坠落并约 7s 后清理回正常 EMBER 界面、HUD 自动收起。开启无限连播后再次触发正常；关闭无限连播后同日第二次 `SYNTH → EMBER` 不触发且 HUD 保持展开；关闭入场动画总控后切换到 `OCEAN`、`CRYO`、`EMBER` 均不触发且 HUD 保持展开；重新开启总控并清空三主题日期后，回归测试确认 `EMBER → CRYO` 极寒入场、`CRYO → OCEAN` 海洋入场与 `OCEAN → EMBER` 熔金入场均正常触发并按时清理。最终状态恢复为 `preset: ember`、入场动画开启、无限连播关闭、CRYO / EMBER / OCEAN 当日日期已通过总控重置、HUD 收起。
- RHEINMETALL 每日首次入场动画（莱茵入场）实测（1624×1042，HMR 加载新代码）：首次从 `EMBER → RHEINMETALL` 切入时自动触发，确认上下双门由画面外滑入并在中线闭合、圆片随上门落位且闭门时与下门连成一体、暗金色「莱茵金属」标题正常浮现与淡出、圆片转动后双门打开恢复 RHEINMETALL 界面并自动清理；开启无限连播后再次切入可重复触发，关闭总控时不触发并保持 HUD 展开，重新开启总控会清空当日日期。暗金 × 象牙白科技风重设计后再次清屏触发并采集 8 帧（约 1.24 / 2.14 / 3.52 / 4.68 / 5.83 / 6.98 / 8.09 / 9.99s）：闭门帧显示暖黑暗金哑光门面、细技术网格、白金光导肋与白 / 暗金数据条，象牙白到暗金渐变的「莱茵金属」清晰；旋转帧显示深色底 + 象牙白 / 暗金辐条与刻度的纹章圆片，无任何外露连接支架，门缝为白金细亮线；随后双门上下打开并恢复 RHEINMETALL 界面。最终工作区状态为 `preset: rheinmetall`、入场动画开启、无限连播关闭、HUD 收起，`rhein-entrance.last-date` 已记录当天日期。预览见 [rhein-entrance-preview.png](../release/rhein-entrance-preview.png) 与 [rhein-entrance-cycle.png](../release/rhein-entrance-cycle.png)。
- RHEINMETALL 陀螺环与雷达实测（逐层旋转改版）：在运行中的 DSH 桌面 Web GUI（1624×1042）8 帧连续采样（约 0.49s–6.83s，帧间隔约 0.9s）中，可见外钢环刻度、螺栓与金色标记弧、黄铜嵌线层、内圈刻度、镜片同心轨道、外壳环绕弧段与菱形光点头持续位移：外钢环顺向转动、凹槽/黄铜嵌线反向层与内圈反向层相对位移明显，环绕光轨金 / 钢 / 熔红弧段分速绕环；镜片内 11 条同心轨道与菱形光点沿顺时针 / 逆时针两向旋流，无左右往返流梭或探针；四枚斜置大卡箍与金属外壳上的四枚正位梯形卡耳现已全部移除，轮毂保留呼吸与金点旋转；右侧雷达扫描盘缩放至初版 50%（`--mecha-rhein-radar-scale: 0.47`）后仍保持完整扫描扇旋转、同相双层脉冲与多色 blip。环区 / 镜片区（含界面流式文字）帧间平均绝对差约 2.83–3.19/255，雷达区约 0.96–1.46/255。预览见 [`release/rhein-ring-cycle.png`](../release/rhein-ring-cycle.png)、[`release/rhein-lens-cycle.png`](../release/rhein-lens-cycle.png) 与 [`release/rhein-radar-cycle.png`](../release/rhein-radar-cycle.png)。
- CRYO / EMBER 壁纸穿透改版实测：在运行中的 DSH 桌面 Web GUI（1624×1042）中，HUD 连续切换 `FUTURE → CRYO → EMBER → FUTURE → CRYO` 均即时生效并落盘（最终 `preset: cryo`）。CRYO 的整幅切角装甲壁画（左侧竖向装甲板与右侧冰蓝霓虹线）和 EMBER 的整幅蜂巢拼缝/熔岩流光（侧栏、对话区与输入区后方连续可见）均不再被原生不透明根节点遮挡；中央内容列 0.28 / 0.25 的轻遮罩下正文、代码块、卡片与输入框仍清晰可读，深色面板保持原厂表面，浅色 FUTURE 亦未受新增透明规则影响。
- FUTURE 未来入场实测（DSH 重启加载新包，1624×1042）：从 HUD 在 `RHEINMETALL → FUTURE` 首次切入自动播放，约 1.65s 的采样帧显示浅色全息启动台、轨道环、中央 AEGIS 线稿机甲头与扫描线已就位；约 3.5–6.7s 可见青蓝渐变大标题「未来机甲」与 `AERO FRAME // MK.V · ORBITAL AEGIS` / `F U T U R E   M E C H A`、四角 HUD 遥测与亮色光爆；约 8.2s 后 overlay 已清理并回到正常 FUTURE 浅色界面与 AEGIS 头部壁纸。预览见 [future-entrance-preview.png](../release/future-entrance-preview.png) 与 [future-entrance-cycle.png](../release/future-entrance-cycle.png)。
- SYNTH 雷霆入场实测（DSH 重启加载新包，1624×1042）：在无限连播开启时从 `CRYO → SYNTH` 触发，连续帧（约 1.14–10.44s）确认厚层紫云压顶、巨型圆形风暴环、中心闪电徽记、多路紫白青闪电沿分叉主干快速点亮并多轮频闪，主标题「幻紫协议」出现青 / 品红故障错位切条与扫描带，约 4–5.6s 字效收敛为清晰白紫→洋红大字，约 6.2–7.1s 风暴层与文字上移淡出，约 7.6–8.2s 清理完毕露出真实 SYNTH 电路壁纸与主界面（HUD 自动收起）。预览见 [synth-entrance-preview.png](../release/synth-entrance-preview.png) 与 [synth-entrance-cycle.png](../release/synth-entrance-cycle.png)。
- AI之梦主题与梦境入场实测（DSH 重启加载新包，1624×1042）：HUD 已列出 `07 / DREAM AI之梦` 与 `08 / OFF` 八档卡片；切入后深靛紫带柔彩光波的壁纸、中央 14 瓣曼陀罗神经虹膜、星点与三条光波在侧栏和对话区后连续可见，正文仍可读。清空当日记录后从 `FUTURE → DREAM` 触发入场，连续帧（约 0.88–9.15s）确认极光与数字雨铺开、巨型曼陀罗传送门展开、逐字柔彩渐变大标题「AI之梦」与 `AI DREAM // ONEIRIC SYNTHESIS` / `A I   D R E A M` 在约 2.9–5.3s 清晰显示，约 6.4s 标题与传送门淡出，约 7.6–8.2s 清理完毕回到带猫眼呼吸灯的 DREAM 界面并自动收起 HUD。预览见 [dream-wallpaper-preview.png](../release/dream-wallpaper-preview.png)、[dream-full-live.png](../release/dream-full-live.png)、[dream-entrance-preview.png](../release/dream-entrance-preview.png) 与 [dream-entrance-cycle.png](../release/dream-entrance-cycle.png)。
- 新增 `RHEINMETALL` / `FUTURE` / `OCEAN` / `DREAM` 后需让宿主端重新读取配置 schema（重启 DSH，或在插件管理中关闭再启用该 bundle），否则旧宿主进程仍只接受升级前旧版枚举（例如只认 `cryo / ember / synth / off`），写入新预设会显示“保存失败”。
- 若以 `link:` 方式安装时启动报 `ERR_MODULE_NOT_FOUND: Cannot find package '@deepseek-ai/schemastery'`，请在插件真实目录下提供该依赖的解析路径（如指向 profile 内同名包的 junction），或改用发布 tgz 安装。
