# 星港新主题工作流

给下一位 AI 的第一条指令可以直接复制这段。

> 在星港仓库读适用的 AGENTS.md、[主题约定](../../THEME.md)、本页和[交互与宿主验收表](REGRESSIONS.md)。先记录分支、提交、宿主和目标设备。用同一批组件对照酒馆原生加三栏与候选主题，先用通用模板查漏，再装真实包。逐类检查按下、松手、残留悬停、切回、关闭和重开。设计稿没展开的地方使用同类控件。检查 body 和 dialog 里的酒馆原生窗口。交付可打开的前后截图、失败与跳过清单、实机未验项和复测命令。只向用户指定的目标发布。

如果只接手一个缺陷，先复现旧版，再走表中同一行的所有入口。把能重现的状态加进脚本，复测时让旧样式触发失败、修复版通过。最后跑新主题全量检查。仅登记截图上的单个按钮，下一套主题仍会漏掉同类入口。

## 1. 建立可重复的基线

1. 记录 git 分支、提交、插件版本、酒馆类型与版本、三栏开关、宿主浅深色、窗口 CSS 宽高、指针类型、字体倍率。把设计参考与运行截图分开放。
2. 有已授权的测试酒馆时，先在测试副本打开原生三栏。记录入口、控件、触发动作、弹层挂载点和关掉后的状态。用开发者工具核对实际节点、伪元素、最终字体、前景色、背景图、尺寸、滚动容器和生效的样式来源。遇到错位先查是哪一层在画。仅保留脱敏的结构，排除账号、密钥、消息正文、连接地址、角色私图和浏览器数据。
3. 离线使用 src/ui/pages/nativePreview 下的 Luker 或 TRT 快照。宿主更新后先核对 NOTICE.md 的版本和授权。更新快照时仅取需要的静态结构和样式，替换正文和头像，去除脚本及外部资源。星港页面始终挂载仓库里的 Shell、Panel 和 SheetBody。复制整页 HTML 会丢掉弹层和后续事件。
4. 在仓库根目录使用 Node.js、Python 3、Python Playwright 和本机 Chrome。缺依赖时先核对本机环境，再按需执行 npm ci 和 python -m pip install playwright。无 Chrome 时安装 Playwright Chromium 并传 --channel chromium。构建 CSS 要经过 Vite 和 PostCSS。使用独立输出目录，避免覆盖待发布的 dist。

以下是 Git Bash 命令。fastctx 环境使用机器给出的临时目录，其他环境把 OUT 改为本地可写的工作目录。

```bash
git status -sb
git log -1 --oneline
# 普通 Git Bash 可先把 OUT 指向仓库外的可写目录。
OUT="${OUT:-${FASTCTX_SCRATCH:?请先指定 OUT}/theme-lab}"
mkdir -p "$OUT"
npm run typecheck
STARMAP_EDITION=public node node_modules/vite/bin/vite.js build --outDir "$OUT/build"
THEME=scripts/theme-lab/starter.css
run_theme_lab() {
  python -B scripts/theme-lab/check.py --dist "$OUT/build" --theme "$THEME" --require-paper --transitions "$@"
}
run_theme_lab --compare --mobile --sizes 361x800 --out "$OUT/first" --pages theme-layout thought-select host-dialog native-preset native-card options extensions history floor-edit commands chat-tools delete-bar saves save-menu backups merge toast toast-stack toast-deck paint-model voice-model presets world-entry mem-jump
```

这条命令先跑原生，再在同宽、同宿主上跑通用纸张主题。上面的变量与函数在同一个 Git Bash 会话内使用。换了窗口就重跑准备段。另开工作树时请把 `THEME` 指向主题文件的实际路径。并行开发时使用独立分支、工作树和输出目录，交接记录基点，合入后用新分支的源码重新构建。

每个输出目录有 `index.html`、PNG 和 `report.json`。可以筛选失败、跳过和有交互截图的页面，点状态切换画面，再点图看原尺寸。报告中 `mode` 区分普通布局、通用纸张、芙芙和桌面。`--require-paper` 让预期接入纸张却未生效的候选主题报错，防止只出图就算通过。测不使用纸张模板的主题时去掉它，并为该主题另写视觉断言。脚本失败或全跳过时会返回非零退出码。

每页重新载入离线宿主，使用模拟数据与真实星港组件。原生对照保留酒馆样式和星港三栏，去掉候选 CSS。快照图标字体仅有子集。可以传入 `--icons-public /path/to/SillyTavern/public`，从本机读取 Font Awesome 的样式和图标字体，核对图标宽度和文字对齐。网络请求由本地拦截。菜单、弹窗和通知默认使用样例结构，可另接[本地 Luker 通知脚本](REGRESSIONS.md#luker)。不接入用户账号。

## 2. 做一套主题

- 从 starter.css 复制一份独立 CSS，先在 THEME.md 约定的变量中设置底纸、正文、次文字、线条、主色和字体。面板需要不透明底色。纹理单独用透明图层，保留角色图、第三方正文和编辑器的可读性。
- 逐类核对 TitleBar、Section、FoldSection、SearchField、主次按钮、选择器、图标、开关、列表、菜单和提示。优先改所属控件或角色标记。遇到自行绘制的模块，在真实节点加 data-stn-part 或 data-stn-action。图标悬停只动图形，保留键盘焦点、禁用和危险操作语义。
- 标题、导航、分组线、当前项书签、插画和贴纸分别映射素材。通用层用 paperTemplate.css 和 paperControls.css。主题专属机制留在自己的文件，保持与芙芙的素材、昵称、开关及加载恢复逻辑独立。不要拿芙芙的名字触发其他主题。
- 同样的控件先在两个不相关的模块验证，再批量推广。每轮留原生、改动前、改动后三份同宽截图。特别检查旧主题包后加载时的行内样式、!important、font 简写、表单原生外观和弹层移入 dialog 的情况。
- 纯 CSS 换素材可以仅更新主题仓库。新增控件、交互、模板钩子或运行时适配需要发插件版本。不要为了主题给每条消息各挂一个监听器，尽量复用现成事件。

## 3. 逐页验收

先把 `THEME` 设为 `scripts/theme-lab/starter.css`。通过后把它改为实际候选包路径，另选输出目录，复查同一组操作。先核对两边的字号、键盘和楼层行为，再检查特有插画。没有画风标签数据时会漏掉第二组筛选，测试使用带「海边」标签的样本。

```bash
run_theme_lab --mobile --sizes 361x800 --out "$OUT/shared-phone" --pages left recent left-choices right right-choices chat floor-edit typography paragraph-editor export-format paint-library shelf
run_theme_lab --sizes 768x1024 1180x820 --out "$OUT/shared-touch" --pages left right chat paint-library paragraph-editor
run_theme_lab --mouse --sizes 960x800 --out "$OUT/shared-mouse" --pages paint-library export-format
```

留意 `left-keyboard` 截图。模拟可见高度 395px、顶部偏移 31px 时，底栏下沿应在 426px。菜单设为 24px 后再测一次。宽 960px 的鼠标窗口能在纸张模板下打开另一种画风库，宽 1180px 的鼠标窗口用于核对退出紧凑模式。用户选用 `--stn-shortcuts: native` 或 `--stn-floor: native` 时，在交接里注明哪些项目恢复原布局，并检查没有多出来的按钮或统计行。

默认检查 16 个星航台模块及其子窗口、星忆、左右栏、书架、聊天与宿主控件。场景清单以 [scenarios.py](scenarios.py) 为准。TRT 缺少 Luker 的合并、当前聊天工具与堆叠通知。左右栏自选在已开启该功能的纸张紧凑布局出现。报告会注明跳过原因，交付时分开列出。

将 `THEME` 改成候选 CSS 或保持 `catalog.json` 目录结构的 `.stheme`。后者使用生产解包与校验逻辑。主题提供多种规格时各跑一次。正式交付前用打包后的文件替换 CSS 再跑。`--portraits` 仅传有使用权限的样例 WebP 目录。

```bash
# 保留上面的 run_theme_lab。每个主题和规格使用单独的 OUT。
run_theme_lab --mobile --sizes 361x800 --out "$OUT/phone"
run_theme_lab --mobile --sizes 320x566 430x932 --out "$OUT/edges" --pages left shelf right theme-layout host-dialog options history chat floor-edit toast-stack toast-deck gacha pairing world-entry api-mvu
run_theme_lab --sizes 768x1024 1180x820 --out "$OUT/tablet" --pages left shelf right theme-layout thought-select native-preset host-dialog chat saves toast-deck memory worlds
run_theme_lab --mobile --host trt --sizes 361x800 --out "$OUT/trt" --pages chat floor-edit delete-bar commands history options extensions saves save-menu backups native-preset native-card host-dialog theme-layout thought-select toast toast-stack
run_theme_lab --mouse --sizes 920x810 1440x900 --out "$OUT/mouse" --pages host-dialog theme-layout thought-select chat right shelf
```

普通桌面显示 `mode=desktop`，芙芙桌面显示 `mode=fufu-desktop`。两者都要保留桌面三栏与原生编辑工具栏。芙芙额外检查三栏纸色、头像与消息统计、底栏和输入框。触屏平板与宽屏鼠标使用不同断点。未显式指定 `--mouse` 时按触控测试，`--mobile` 还会启用移动视口。不要把桌面基础截图计成紧凑主题通过。

以下命令复测芙芙专有机制。`--fufu` 仅用于未打包的芙芙 CSS。`--ink` 通过主题声明的色位切换。夹具使用与插件相同的 CSS 读取、切换和清除流程。

```bash
THEME="../星港主题商店/starport-themes/fufu/fufu-mini-v2-0-0.stheme"
run_theme_lab --mouse --sizes 1520x920 --pages desktop shelf compass rail floor-edit host-dialog --out "$OUT/fufu-desk"
run_theme_lab --mouse --sizes 1001x650 1180x760 1920x1080 3840x2160 --pages desktop --out "$OUT/fufu-desk-sizes"
run_theme_lab --out "$OUT/fufu-dark" --mobile --ink twilight --sizes 320x566 430x932 --pages shelf left right chat options extensions rail toast toast-stack toast-deck looks personas drawer
```

### 复查侧栏、字形与统一下拉

```bash
python -B scripts/theme-lab/check.py --theme "$THEME" --dist "$OUT/build" --out "$OUT/gestures" --mobile --dpr 2 --ink twilight --sizes 360x752 412x870 --transitions --pages theme-layout thought-select
python -B scripts/theme-lab/check.py --theme "$THEME" --dist "$OUT/build" --out "$OUT/controls" --ink warm --transitions --pages left recent right chat shelf left-choices right-choices thought thought-library thought-select theme-layout typography font-library thinking reasoning paint-model voice-model api-mvu models native-preset native-card
```

`controls.py` 在左右栏、书架及聊天页切换十二种配色，比较文字的实际颜色，检查大图标与纸带互斥、旧配置去重、取消和恢复默认。还会核对共用标题、分段笔触、MVU 插图与加粗字形。启用 `--transitions` 时，`checkedSelects` 记录每页实际打开并取消的单选字段数量。`physicalSelects` 记录其中直接用触屏或鼠标点中的字段数，会先滚到屏幕内尝试实际命中，仍被遮挡才用 DOM 点击。两个数字不相等时，核对遮挡来源，再回到没有遮挡的入口实点。嵌套弹窗另测搜索、键盘、动态选项、列表缩短、关闭父窗口与事件次数。

- `selectedControls` 记录实际按钮的选中图层。在 Chromium 里分别检查按住加悬停、松手残留悬停、移开三个阶段，比较按钮与伪元素的图层和笔触位置。布局设置另做真实点按，来回切换星港系列、经典版式、角色、我、最新两楼、连续对话、大头像和思维链，验收前不要点空白。
- 加上 `--mobile` 可模拟手机视口，验证在下拉区域起手滑动、连续轻触、点空白返回和关闭按钮。浏览器模拟无法代替实际设备与第三方插件组合的验证。
- `searchFields` 核对表单历史与浏览器候选。聊天顶栏排版和搭配头像还会监听宿主是否提前收到开启事件，并检查浏览器原生下拉状态。星绘与星声同时验证手输、候选回填、重新打开和取消。
- `typography` 验证数值输入、滑杆、清空、撤销、读写缓存、菜单跟随和独立字号。`reasoning` 与 `thinking` 检查两种思考折叠、毛球实际帧变化和减少动态效果。`toast-stack` 与 `toast-deck` 分别验证普通通知与 Luker 的内层纸面，量出爪子与纸边的交叠、首行留白及图标位置。

### 复查高亮、输入和清晰度

`scenarios.py` 记录每个页面的入口和点击路径，`checks.py` 检查操作结果，`host.js` 和 `scenes.jsx` 只提供本地测试数据。加入新窗口时先确定它由酒馆、星港还是角色内容创建，再把一条能打开它的路径加入场景。只在隔离浏览器中使用这些夹具。

```bash
python -B scripts/theme-lab/check.py --theme "$THEME" --dist "$OUT/build" --out "$OUT/ink" --ink frost --transitions --pages memory mem-config mem-people mem-jump mem-focus mem-placement mem-save-as presets preset-group worlds world-entry world-select order-menu usage
python -B scripts/theme-lab/check.py --theme "$THEME" --dist "$OUT/build" --out "$OUT/chat" --ink twilight --transitions --pages chat typing waiting history floor-edit delete-bar chat-tools commands saves save-menu backups merge left rail rail-edit gacha solo pairing rules
python -B scripts/theme-lab/check.py --theme "$THEME" --dist "$OUT/build" --out "$OUT/sharp" --sizes 390x844 --dpr 3 --transitions --pages shelf chat rail
python -B scripts/theme-lab/check.py --theme "$THEME" --dist "$OUT/build" --out "$OUT/pad" --sizes 768x1024 1180x820 --dpr 2 --transitions --pages shelf left right chat history presets worlds memory
```

- `--transitions` 会在同一页切换配色、模拟按住按钮、改变可视高度和偏移、调整排版。头像用例包括旧版关闭标记、切换版式、来源变化、原图失败、旧缓存升级、并发去重和离屏加载。查报告里的 `pressed`、`palette`、`imageCache` 和 `photos`。
- `paper-surfaces.js` 在测试浏览器读取计算样式。报告里的 `surfaceReview` 会列出相对纸面与墨色差距超过 5% 的底色。新加的 `discs` 列出圆形底色，包括伪元素。复查 `compass`、`find` 和 `api-mvu` 时留意图标背后是否另有色块。按面积、类名和状态核实，重点看条目、筛选、数值和按钮。开关、色板与遮罩按功能保留。图片、阴影和伪元素仍须看截图，颜色扫描不会替代人工检查。
- 高分屏比较用同一批有授权的头像、相同视口与像素倍率。对照 PNG 的实际宽度约等于视口宽度乘以 DPR。先看正常尺寸，再按屏幕原始像素查看。图像本身没有的细节无法靠放大恢复。

| 检查面 | 必看的状态 |
|---|---|
| 布局 | 320 短屏、361、430、600 与 601、1000 与 1001、触屏 1440 与 1441、平板横竖屏、电脑鼠标、同窗口反复拉伸 |
| 框架 | 左栏新卡和对话日期、版本与计数、书架短名长名和置顶、列表切换、头像取景、右栏摘要与底部导航 |
| 模块 | 全部模块入口、当前项、列表和分组、编辑、保存禁用与可用、长名称、多选、搜索有结果和空结果、工具栏滚动 |
| 酒馆 | 加号、扩展、确认和取消、通知的四类状态、重叠、关闭、键盘、弹层前后关系和点击命中 |
| 消息 | 用户与角色、首楼末楼、滑动替换、思考展开收起、输入等待和失败、长草稿、楼数和时间、真实及估算 Token、隐藏全部统计 |
| 生命周期 | 初次下载、取消、安装即启用、重复启用、重启、按卡绑定、切换配色、切回原生、清理残留、无网络重新打开已安装主题 |

新主题按[交互与宿主验收表](REGRESSIONS.md)逐行核对，局部修复核对相关行。脚本覆盖基础场景和部分断言。需要宿主真实逻辑的项目在授权的测试酒馆中单独检查。逐张看图，不能用退出码代替视觉验收。发现问题时记录复现入口、视口、最终样式、修复文件、前后截图和复测结果。没跑的项目明确写待验。

## 4. 打包和交付

1. 推送前拉取上游和指定目标分支的最新引用，核对源码差异、重复提交与合并冲突。并行工作时记录构建所用提交，核对构建前后的工作区，排除无关改动。区分插件、主题商店及独立设计稿的引用，旧预览的字体和脚本放在消费它的目录。先运行 npm test。需要发插件时执行 npm run build:test -- 新的测试版本号。核对 manifest.json、版本化 JS/CSS、所有动态 chunk 和 LICENSE。343 起主题字体随主题交付，插件包不再打包旧 fonts 目录。确认仓库和分支，检查暂存区，只提交本次文件。
2. 新主题在本地主题仓库用「新主题打包.py」生成，参数为标识、名称、--mini、可选 --clear、--preview 和需要三栏时的 --three。这个命令会写 catalog.json，先在测试副本执行，已有名称不会覆盖。按客户端限制检查安装体积、预览、素材内嵌和校验值。
3. 使用生成后的真实包再跑以上检查。在测试酒馆确认目录刷新能发现新主题，展开才加载预览，确认才下载，安装、切换与重启均可用。发布授权按当前任务核对。只推指定分支，推后比对远端与本地提交。
4. 交接写清分支与提交、主题与插件版本、对照页入口、测试范围、模拟与实机边界、尚未验证的情况，以及是否需要重新下载。留下可执行脚本，便于下一位 AI 用同一条命令复测。

### 主题包更新验证

运行 `--pages shop-update compass chat --transitions`。商店场景使用离线模拟账号与临时主题，测试入口红点、日志、勾选备份更新、回退和不勾选更新。罗盘场景检查从右侧拖出、松手、吸附左侧和点击展开。聊天页轮换十二种纸色，检查标题墨色和撕纸边渐变。

发布新主题包时，保留 catalog.json 中的 id、name 和 variant。每种规格分别重新计算 bytes、installed、sha256 与 cssSha256。将旧版 cssSha256 追加到对应规格的 previous 字符串数组，保留更早的记录。每个规格的 version 使用递增的数字版本号，例如 1.1.0，changelog 用纯文本写更新说明。包文件与目录一起发布。商店根据解包后的 CSS 校验值识别更新，单改版本号或重新压缩不会触发更新。旧目录缺省这些字段仍可使用。

### 检查实际生效的外框

用 `--frame-map` 保存每个场景实际生效的框线、绘制来源、分段切片、相邻边距离及父层。输出不记录账号文字和图片。接入 `--stn-controls: shared` 的纸张主题会自动检查。显式指定 `--check-frames` 还会验证当前窗口已进入公共外框范围。检查通过临时试色识别真实生效的卡片、分区、重点、列表和统计变量，随后恢复。普通 CSS、单边渐变、钢笔线稿与主动留白都能使用。按文档顺序检查上下段配对、接缝和笔触，同时查找普通实线大框、相邻套框和漏接的弹窗。出现问题会在 report.json 记录控件名称及偏差。原生商店示例明确关闭星港外壳，单独断言宿主边界。

```bash
python -B scripts/theme-lab/check.py --theme "$THEME" --dist "$OUT/build" --out "$OUT/frames" --require-paper --check-frames --mobile --sizes 390x844 --pages personas notebook cards presets worlds memory models illust voice-model save-menu
python -B scripts/theme-lab/check.py --theme "$THEME" --dist "$OUT/build" --out "$OUT/frames-desk" --require-paper --check-frames --mouse --sizes 1440x900 --pages personas notebook presets worlds memory models illust
```

运行 `node scripts/theme-lab/control-inventory.cjs` 可查找未声明外框用途的星港卡片及拼写错误。静态检查只覆盖能从源码识别的命名和标记，动态界面还需浏览器核对。新建不含页面类名的卡片，试改一个外框变量，再核对真实弹层和停用主题后的状态。

对仅能从二级菜单打开的面板，另加交互步骤。覆盖新组件时要检查真实弹层、空列表与滚动状态。普通输入字段和虚线分隔、拖动状态、头像和封面不计入整卡实线清单。

## 内层控件复查

`control-inventory.cjs` 检查创建控件的 JSX 和嵌入式模板，检查范围包含内行、分段、微型操作、菜单、衣柜按钮。最外层卡片的标记不能替代内层按钮。这个扫描只覆盖能静态识别的控件。

`deep_controls.py` 在离线宿主里打开页面、折叠项与弹层。它对互斥的衣柜菜单和功能分组逐个采样，另有第二个人设、事件传播和桌面词库等示例。`--verify` 会临时替换公共 CSS 变量并检查代表性组件的实际绘制结果。未展开的可见原生折叠项、入口失败、页面脚本报错都会使检查失败。`--diagnose` 可打印示例按钮帮助定位。输出只保存控件特征，不保存输入内容。截图通过 `--capture` 按需开启。

从星港仓库根目录运行。`DIST` 是已构建的公共版目录，`THEME` 是使用共享纸张控件的 CSS 或 .stheme，`PUBLIC` 为本地酒馆的 public 目录，`OUT` 是可写的复查目录。单独检查少量界面时可使用下列命令。省略 `--pages` 会执行整组手机场景。

```sh
node scripts/theme-lab/control-inventory.cjs
python -B scripts/theme-lab/deep_controls.py --dist "$DIST" --theme "$THEME" --icons-public "$PUBLIC" --out "$OUT/mobile" --verify --pages paint-roster world-advanced theme-sort regex-batch scripts-batch plugins-batch voice-speech persona-switch-detail orbit-grants
python -B scripts/theme-lab/deep_controls.py --dist "$DIST" --theme "$THEME" --icons-public "$PUBLIC" --out "$OUT/wide" --width 1440 --verify --pages wide-voice wide-voice-api wide-bonus wide-library wide-category wide-roles
```

桌面复查使用开启 `--stn-paper-desktop` 的主题。新旧规则对照需要在两份源码中分别运行相同的离线示例，组件由当前源码编译，`--dist` 提供样式表。旧版可省略 `--verify`。将两次扫描存入独立目录后执行 `python -B scripts/theme-lab/compare_inner.py --pair mobile "$OUT/before" "$OUT/after" --output "$OUT/changes.json"`。可以重复传入 `--pair`，按用途合并两套主题或宽窄屏的相同样式组。

对照结果只统计相同场景、父层、控件特征和选中状态中可复现的外观变化。它能说明哪些内层小框已经受公共样式控制。新分支仍需有针对性的离线示例。图标、状态灯、预览画面、真实账户和在线服务应另外判断。
