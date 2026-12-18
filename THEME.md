# 星港纸张模板与桌面三栏

第三方主题可以在根元素声明 `--stn-template:paper`。星港在切换主题时读取它。默认在三栏紧凑布局下启用。视口宽度不超过 1000 CSS 像素，或主输入为触控等粗指针且宽度不超过 1440 CSS 像素时使用紧凑布局。其余窗口使用桌面三栏。

星港 343 根据当前生效的 CSS 声明选择功能。主题可以改名。星港提供组件、默认布局、点击、键盘、滚动和计时。线条、选中笔触、调色、字体、头像饰品、贴纸和动画由主题提供。需要桌面版时在根元素声明 `--stn-paper-desktop: on`，并为 `body.stn-shell.stn-paper-desktop` 写样式。切回其他主题时星港清理临时状态，保留个人偏好。

开发新界面时，将搜索、选择、提示、按下与选中状态写在共享的 `paper*.css`。使用 `body.stn-shell:is(.stn-compact,.stn-paper-desktop)` 限定已经启用的布局，保留各文件的根元素主题判断。抽屉、手机消息重排和快捷入口自选只在紧凑布局启用。原生与纸张共用的桌面尺寸、字号层级和工具排列在 `src/shell/desktop.css`，受紧凑布局标记和可用宽度约束。固定列和吸顶栏用不透明的 `--page-paper`，渐变端点使用纯色 `--page-base`。手机和桌面各写各的布局，桌面继续使用原有的可调侧栏与消息工具条。

```css
:root {
  --stn-template: paper;
  --stn-controls: shared;
  --stn-paper-color: #fffaf5;
  --stn-paper: linear-gradient(#fffcf655, #fffaf511), var(--stn-paper-color);
  --stn-paper-ink: #294338;
  --stn-pencil: #526a61;
  --stn-tint: #35674f;
  --stn-edge: #a6bcb0;
  --stn-hand: cursive;
}
```

- `--stn-paper` 接收完整的 CSS background 值，可含本地纸纹、尺寸和重复方式。最后一层应不透明，弹窗才能遮住下方文字。
- `--stn-frame` 和 `--stn-focus-frame` 是九切边框图片，切片宽度 14。胶带、短划线、主按钮分别使用 `--stn-tape`、`--stn-mark`、`--stn-brush`。
- `--stn-search-frame` 和 `--stn-search-lens` 接收图片值。前者随搜索框伸缩，后者固定为 16 像素。
- 为星港、星航台、星绘、星声、星忆和当前对话分别提供 `--stn-port-icon`、`--stn-hub-icon`、`--stn-paint-icon`、`--stn-voice-icon`、`--stn-memory-icon`、`--stn-chat-icon`。它们接收完整的 CSS background 值。六张配齐后设置 `--stn-native-hub:hidden` 和 `--stn-icon-size:29px`。

## 紧凑布局的通用功能

只要声明纸张模板并启用星港三栏，手机和触控平板就能共用下列行为。所有主题都可使用相同的声明。

| 位置 | 默认行为 | 主题可以调整的部分 |
|---|---|---|
| 左栏 | 头部和底栏贴着可见视口，键盘或地址栏改变高度时，中间内容可滚动。角色书架数量在标题和操作区之间居中。 | 在中间内容区添加横幅，保留底栏安全区和滚动层。 |
| 左右栏自选 | 左栏大图标与下方纸带互斥。右栏可换入口。有独立标识的主题分别记忆入口，未设标识的模板共用原来的本机记录。 | 在根元素声明 `--stn-shortcuts: native` 可保留星港原有入口。 |
| 楼层信息 | 默认显示楼号、Token 和时间，可另开耗时，缺少用量时以「约」标注估算。显示开关由纸张主题共用，酒馆设置保持独立。 | 已有消息排版时用 `--stn-floor: native` 保留宿主布局和统计。此选项与自选入口互相独立。 |
| 字体排版 | 菜单字号可单设，清空后跟随正文。正文也未指定时，紧凑布局菜单默认 16px，主题可另设默认值。说明文字与紧凑操作行按比例缩放。 | 用 `--stn-menu-default` 设置默认值，菜单范围为 12 至 24px。自定义字体选择全局范围时才覆盖菜单字体。 |
| 书架 | 网格照片按实际宽度和屏幕像素倍率请求清晰图，沿用离屏延迟加载和失败回退。 | 照片比例、取景、角标和装饰仍由主题决定。 |

在 `src/look/paperLayout.ts` 读取模板开关。组件使用 `paperLayout`、`paperStats` 或 `paperShortcuts`。布局和字号规则分别放在 `paperLayout.css`、`paperTypography.css`。颜色、状态、操作和宿主窗口分别查 `paperTemplate.css`、`paperStates.css`、`paperControls.css`、`paperHost.css`。主题专属素材由各包提供。切换主题、取消三栏和跨过断点时都要验证旧状态已退出。

## 新增页面

优先使用 TitleBar、Section、FoldSection 和 SearchField。星撰等独立工作台也复用同一套标记。输入框、多行编辑框和单选下拉在控件上标记 `data-stn-part="field"`，搜索框继续用 SearchField。工作台特有的列宽和滚动在各自的布局中处理。自绘组件在实际绘制底板的元素上标记 `data-stn-part`，可选 panel、drawer、menu、rail、titlebar、card。独立搜索框在 input 上标记 search，有图标的外层容器标记 search-box，内部 input 仍标记 search。不要把含其他按钮的整行标成 search-box，也不要把遮罩和图片预览层标成 panel。

共享规则在 `src/look/paperTemplate.css`。新页面只需标出控件的用途。装饰图层随主题发布，聊天内容的取景仍由用户自己的头像设置决定。

## 纸纹铺底

在模板中把 `--stn-surface-grain` 设为可平铺的透明图片值。构建时 scripts/paperGrain.ts 为使用公共底色变量的单色 background 声明预留该层。未提供纸纹时保留原值。新增底色变量时在该文件登记，不必按页面枚举元素。带插画、渐变或手绘边缘的自绘背景应主动叠加纸纹。不要在颜色属性中填入图片。

设置 `--stn-scheme: dark` 可以让原生表单使用深色。配合深色纸张时请同时设置浅色墨水和足够深的主按钮底色。

## 共用控件

手机纸张模板的按钮、模块目录和当前主题卡片共用 src/look/paperControls.css。旧页面的类名在这里接入，新页面直接用语义标记。星港原生和没有选择纸张模板的主题保留自己的界面。以下示例采用独立的纸片书签，不需要任何芙芙素材。

```css
:root {
  --stn-action-edge: #ac9483;
  --stn-action-border: 1px dashed var(--stn-action-edge);
  --stn-bookmark-content: "";
  --stn-bookmark: linear-gradient(145deg,#a4795a,#80523d);
  --stn-bookmark-shape: polygon(0 0,100% 0,100% 100%,50% 78%,0 100%);
  --stn-bookmark-gap: 22px;
  --stn-divider: linear-gradient(90deg,#ac9483,transparent) center/100% 1px no-repeat;
}
```

- 在按钮上标记 `data-stn-action="primary"` 或 `data-stn-action="secondary"`。主操作沿用 `--stn-brush`，圆角由 `--stn-primary-radius` 控制，次操作用纸面和淡虚线。可用完整背景 `--stn-action-fill` 更换次操作底色。危险操作、开关和列表行保留各自的状态。
- 一组平级操作用 `data-stn-part="paired-actions"` 包裹，每个直接子按钮标记 `data-stn-action="paired"`。分组标题用 `data-stn-part="group-title"`。
- 重点分区使用 `<Section title="当前配置" bookmark>…</Section>`，标题会为书签留空。自绘卡片在外层标记 `data-stn-bookmark="current"`，首行左侧为 `var(--stn-bookmark-gap,0px)` 留空。默认不画书签。
- 模块入口按 `data-module` 区分。可用 `[data-module="regex"] { --stn-module-display: block; --stn-module-art: url(...); }` 替换单项插画。未提供插画时保留文字。分组按 `data-group` 区分，按主题需要分别提供图标和分隔线。
- 验证时切换浅色、深色和原生，检查 320、361、430 像素宽度以及 600、1000、1440 像素边界，触控平板需验证横竖屏切换。抽屉和弹窗会挂到 body 下，避免把主题变量只定义在某一页的容器里。

## 选中、按下和弹出层

共享交互规则在 `src/look/paperStates.css`。新界面可直接使用下面两种标记。按钮应同步更新 ARIA 状态，禁用时保留 `disabled`。不要用颜色作为唯一提示。

```html
<div data-stn-part="segments" role="group" aria-label="显示范围">
  <button type="button" aria-pressed="true">当前存档</button>
  <button type="button" aria-pressed="false">所有存档</button>
</div>
<button type="button" data-stn-action="choice" aria-expanded="false">选择位置</button>
```

- 纯图标可标记 `data-stn-part="icon"`，纸张模式下去掉圆底和阴影。插画放在图标本身，用 `background-image` 和 `contain` 保持比例。色板、开关、头像和状态灯保留功能样式。
- 普通行和图标使用透明底。选中页签用 `--page-tab-mark`，当前卡片用 `--page-focus-outline`。内层轻染用 `--page-field`，只叠一层。需要挡住背后文字的区域用完整的 `--page-paper` 或 `--page-control`。
- 一组无独立边框的折叠行用 `data-stn-part="group"` 包裹。每个直接子卡片用 `data-stn-part="card"`。只画共同的外圈和行间虚线。标题栏和列表分别滚动时，上下边框只在各自的外角保留切片。
- 搜索框和图标共用一层时，把 `data-stn-part="search-box"` 标在外层，内层沿用 SearchField。避免两套放大镜同时出现。
- 酒馆原生面板、历史条、编辑工具、删除确认和聊天管理位于不同的挂载点。用 `src/look/paperHost.css` 局部映射颜色和字体，保留宿主事件、显隐和滚动。禁止把背景清理规则扩到角色自带的消息 HTML。
- 正文排版优先读取用户的 `--stn-chat-font-size`、`--stn-chat-line-height` 和 `--stn-chat-letter-spacing`。聊天头像的清晰度跟版式分开，切换主题和暂停大头像都不会停用高清原图。头像进入可见区域附近时升级，原图失败时沿用缩略图。

## 星港单选菜单

星港范围内的普通单选框由 `src/ui/StarSelect.tsx` 统一展开。表单保留原来的 `select`、选项和 `onChange`。手机和平板显示底部菜单，电脑在字段附近打开。列表超过八项时显示搜索。选中项、分组和搜索框与星港已有菜单共用组件。请为字段提供 `label` 或 `aria-label`，供菜单标题和读屏使用。

在 `.stn-scope` 内无需额外代码。独立挂载的新字段可标记 `data-stn-select`。菜单挂在 body 下，外壳为 `dialog.stn-choice-dialog`，内容使用 `[data-stn-part="menu"]`、`.stn-menu-opt`、`.cur` 与 `[data-stn-part="search-box"]`。自定义主题应从共享变量设置文字和底色，避免给整个 dialog 画实底。

纸张模式同时接管常用酒馆抽屉和弹窗中的普通单选。带 `multiple`、多行列表、Select2 以及标记 `data-stn-native` 的字段保留自己的交互。纸纹主题为这些列表提供选项颜色。验证时覆盖键盘、触屏、分组、动态选项、取消、禁用、嵌套弹窗和重复值，保证只在实际改变时派发一次 input 和 change。

可自由输入的候选字段使用 `SuggestedInput`，它会在输入框旁提供同一套星港列表。普通筛选使用 `SearchField`。原生表单保留取值、焦点和提交能力，展开手势由选择器统一处理。不要在同一个入口同时挂接 `datalist` 或另一套下拉。保留输入法组词和键盘退出，单独书写的搜索框关闭表单历史建议。

纸张主题的分段栏优先在按钮父级使用 `data-stn-part="segments"`，按钮用 `aria-selected` 或 `aria-pressed` 标出当前项。选中时使用 `--page-tab-mark`。触屏会在点按结束后保留悬停状态，悬停规则的优先级要低于选中规则。快速来回切换时，背景位置和字重应当立即更新。

纸张模板从 `--stn-reading-size` 读取手动正文字号，思维链的收起提示和展开内容共用这项设置。菜单优先取 `--stn-menu-size`，清空后跟随正文。图标、说明文字和紧凑导航各自保留大小层级。

正文和菜单字号按布局分别保存。手机和触屏平板使用紧凑布局，电脑使用桌面布局，具体断点以 `compactViewport()` 为准。不同布局的默认值可由主题提供。旧设置先沿用原值，首次修改后两套字号独立。渲染时读取 `currentTypography`，保存和同步时保留完整的 `studioTypo`。桌面书架和列表的角色名用 `--page-menu`，日期、标签和备注用 `--page-caption`。验收时在 16px、24px 间切换，检查角色名、左栏纸带、底栏和世界书计数，再把窗口缩窄后拉宽，确认原字号和聊天草稿都保留。

## 换主题前复测

星航台顶栏、左栏对话切换与书架分类在 `paperStates.css` 中提供缺省选中笔触。主题自带波浪线或手绘底图时只保留一层。`paperTemplate.css` 在恢复卡片边框时一并恢复折叠卡片中输入框的留白。`paperHost.css` 保留酒馆原生编辑操作的显隐与事件，只有开启星港消息排版时才由星港编辑栏接手。

使用 [交互与宿主验收表](scripts/theme-lab/REGRESSIONS.md) 核对点击后的状态、第三方主题的原生控件与各类通知。通用检查以实际生效的纸张模板为准。不要为通过测试把新主题伪装成芙芙。`starter.css` 末尾提供可拆出的聊天底纸示例，已有独立聊天设计时沿用自己的样式。

下一套主题请从 [工作流与复测命令](scripts/theme-lab/README.md) 和 [独立样式起点](scripts/theme-lab/starter.css) 开始。

### 纸张主题的公共控件

主题在根元素声明 `--stn-template: paper` 和 `--stn-controls: shared` 即可使用。星港在切换主题和布局时同步 `data-stn-controls`。默认在紧凑布局启用，桌面可独立开启。旧类与公共用途的对应关系集中维护在 [paperRoles.css](src/look/paperRoles.css)，也覆盖挂到 body 的抽屉。主题只提供绘制参数，图片、颜色和主题名称留在主题包中。

| 设计用途 | 新页面写法 | 主题入口 |
| --- | --- | --- |
| 预览、导出、分配、重检等单次操作 | `data-stn-action="secondary"` | `--stn-ui-secondary`、`--stn-ui-border` |
| 配置状态快捷入口 | `StatusShortcut` 传入 label、ready、onClick，输出 `data-stn-part="status-shortcut"` 和 `data-ready` | `--stn-status-fill`、`--stn-status-border`、`--stn-status-hover`、`--stn-status-height`、`--stn-status-warning` |
| 筛选、模式、开关式选项 | `data-stn-action="choice"` 和 `aria-pressed` | `--stn-ui-choice`、`--stn-ui-selected` |
| 折叠和常规分区 | `data-stn-part="card"` 或复用 Section、AppearanceFold | `--stn-ui-card`、`--stn-ui-card-border` |
| 编辑值 | `data-stn-part="field"` | `--stn-ui-field` |
| 状态、图标、分段、底栏 | `data-stn-part` 分别取 `badge`、`icon`、`segments`、`rail` | 复用公共文字、图标与选中标记 |

以上背景参数均接受完整 CSS background。分隔线图像用 `--stn-ui-rule`，控件圆角用 `--stn-ui-radius`，文字用 `--stn-ui-ink` 和 `--stn-ui-sub`。主操作继续用 `--stn-brush`，页签用 `--stn-mark`。仅预览形状等必须保留自绘背景的选项组可用 `data-stn-part="visual-choices"`。功能色样、焦点、禁用、拖放、输入错误和危险操作应保留状态反馈。

新增小按钮沿用用途标记，页面层只处理布局。检查时临时改一个主题变量，确认多处同用途控件同步变化，并确认开关、主操作与色样不受影响。

### 操作用途与外观

新按钮在实际交互元素上声明 `data-stn-intent`。视觉层级继续用 `data-stn-action`，容器与形态用 `data-stn-part`，禁用、选中、展开等状态仍由原有 HTML 和 ARIA 表达。切换模式后应同时切换实际用途。不要在运行时根据按钮文案、图标、位置或翻译猜测用途。

```tsx
<button type="button" data-stn-intent="create" data-stn-action="primary" onClick={create}>＋ 新建</button>
<button type="button" data-stn-intent="save" disabled={!dirty} onClick={save}>保存</button>
<button type="button" data-stn-intent="move" data-stn-part="icon" aria-label="上移" onClick={moveUp}>↑</button>
<button type="button" data-stn-intent={dirty ? 'save' : 'refresh'} onClick={run}>{dirty ? '保存并刷新' : '刷新页面'}</button>
```

- 独立创建与保存读 `--stn-ui-create` 和 `--stn-ui-save`，均可回退到主笔触。共用 `--stn-command-height`、`--stn-command-padding`、`--stn-command-radius`、`--stn-command-weight`、`--stn-command-disabled` 与 `--stn-command-shadow`。纯图标保留点击区。
- 导入、导出、刷新、上下移动分别使用 `import`、`export`、`refresh`、`move`，按需覆盖 `--stn-ui-import` 等同名参数。其他命令见 `CommandIntent`。检测命令用 `--stn-ui-check-action`，复选框用 `--stn-ui-check`。新增独立资源用 create，关联已有资源和附加图片用 add。
- 删除与停止用 `delete`、`stop`，警示文字取 `--stn-danger-ink`。危险确认可加 `data-stn-emphasis="strong"`，保留专用底图和文字。普通工具不得覆盖危险状态。
- 菜单、列表行、专用插画入口分别标 menu-item、list-row、artwork，仍传递命令用途。保留菜单选择底、整行点击区和插画，不在里面重复盖按钮笔触。MoreMenu、openFloatMenu 及详情菜单的项目支持 intent。
- 资源结果行在 option 上标 aria-pressed 或 aria-selected。分段单选保留 role=radio 及 aria-checked。三态框在外层标 check，内部绘制元素标 check-indicator，mixed 状态保留横线。
- 统计底板和分隔装饰使用 stats 与 stats-footer。writing 包裹正文，底层水彩与输入线可独立设置。更改焦点轮廓时务必提供同样清楚的焦点指示。
- 仅在启用共享控件的紧凑纸张布局绘制。原生页面、第三方内容、聊天正文和嵌入的独立文档保留各自的控件。宿主原生的 Popup 仍归宿主管理。

### 底部悬浮栏

页面切换复用 `SheetDock`，父级用 `role="tablist"`，直接子按钮用 `role="tab"`、`aria-selected`。只给当前项保留一个 Tab 停靠点。左右方向键及 Home、End 移动焦点，Enter 或空格激活。需要切页前动画时传 `dockRef`。移动端底栏始终挂到 `SheetDockHost`，滚动位置由页面自己的引用保存，批量操作出现时底栏自动让位。操作工具栏用 `role="toolbar"` 和 `data-stn-part="action-dock"`，保留原本的命令与危险状态。右栏导航继续使用 `aria-current="page"`。

紧凑纸张主题声明 `--stn-dock: floating` 后，由 [paperDock.css](src/look/paperDock.css) 统一排版。两至六项的选中位置按实际栏宽分配。主题提供 `--stn-dock-paper`、`--stn-dock-track`、`--stn-dock-marker` 和 `--stn-dock-mark` 四个背景值，另可指定颜色 `--stn-dock-label`、`--stn-dock-active`，弧度 `--stn-dock-curve` 和过渡 `--stn-dock-trip`。折叠、批量模式、滚动让位由原容器控制。

带边框的浮动纸签可选 `--stn-dock: framed`。它沿用原有的滚动让位、焦点和切换逻辑，使用 `--stn-dock-paper`、`--stn-dock-frame`、`--stn-dock-border`、`--stn-dock-radius` 和 `--stn-dock-mark`。两种底栏共用 `SheetDock` 和选中状态。桌面使用原布局。

### 公共外框

从测试版 342 开始，纸张主题在根元素设置 `--stn-controls: shared` 即可接入 [公共外框](src/look/paperFrames.css)。星港负责决定哪一层画框，主题只需在自己的一份 CSS 中提供笔触。无需声明 `--stn-frames`，也无需为每个工作台再列选择器。纸张主题可用 `--stn-paper-desktop: on` 同时接入电脑三栏。原生内容、聊天正文、第三方插件、图片查看器和拖放反馈保留自己的绘制方式。

| 结构 | 组件标记 | 主题变量 |
| --- | --- | --- |
| 普通卡片、分组、浮动菜单、独立对话框 | 沿用 `data-stn-part="card"`、`group`、`menu` 或 `dialog`。有其他交互用途的元素可显式指定 `data-stn-frame="card"` | `--stn-ui-card-frame` 提供完整 border-image，`--stn-ui-card-border` 提供普通 CSS 边线 |
| 当前项、重点卡片 | 选中状态或 `data-stn-frame="focus"` | `--stn-ui-focus-frame` 默认跟随卡片 |
| 带独立插画的分区 | `data-stn-frame="section"` 或标准页面分区 | `--stn-ui-section-frame` 默认跟随卡片，设为 `none` 可留给分区插画 |
| 同一列表的上下两段 | 依次用 `data-stn-frame="head"` 和 `data-stn-frame="body"` | `--stn-ui-list-frame` 和 `--stn-ui-list-border` 默认跟随卡片 |
| 只排版的父层、卡内折叠行 | `data-stn-frame="none"` 或 `data-stn-part="subsection"` | 内部分隔线读取 `--stn-ui-inner-divider`。分组的直接子卡自动作为内行，需要完整子卡时显式标为 `card` |
| 全屏编辑器和嵌入式工作台 | `data-stn-frame="viewport"` | 保留承载内容所需的底色，电脑独立大窗由最外层画框 |
| 封面和立绘 | `data-stn-part="artwork"` | 保留裁切和选中效果 |

同一张列表的两段要同宽，左右对齐，接缝处不重复画线。上段标在工具栏，下段标在实际滚动容器或紧随其后的内容上。批量模式移除上段后，下段改用完整的 `card`。普通 CSS 线宽会随卡片缩放。九宫格图片、开口线条可以指定 `--stn-ui-list-head-width` 与 `--stn-ui-list-body-width`，例如 `14px 14px 0` 和 `0 14px 14px`。另外可调 `--stn-ui-list-head-radius`、`--stn-ui-list-body-radius`、`--stn-ui-list-inset` 与 `--stn-ui-list-divider`。

最小示例见 [starter.css](scripts/theme-lab/starter.css)。新卡片或弹窗复用上表的标记。组件支持独立和嵌入两种用途时，传入 `embedded` 给 `Section` 或 `StudioFold`。检查方法见 [外框验收](scripts/theme-lab/README.md#检查实际生效的外框)。

`data-stn-frames="shared"` 是宿主的能力标记。旧主题可用它关闭自己的兼容层。新主题不需要再复制一套页面选择器。

### 343 的主题声明

[paperLayout.ts](src/look/paperLayout.ts) 读取根元素上的声明，生成可供 CSS 选择的状态。插件内的公共控件只按结构、用途或状态选择样式。主题可以给自己的特殊画面写精确选择器。保留 `--stn-paper-id` 即可在改名时沿用偏好。该值采用小写字母开头、后接小写字母、数字或连字符，最长 48 字符。

| 主题声明 | 宿主行为 |
| --- | --- |
| `--stn-template: paper`、`--stn-controls: shared` | 启用纸张布局和公共控件。`--stn-paper-desktop: on` 同时启用桌面三栏。`--stn-dock: floating` 或 `framed` 选择紧凑底栏结构 |
| `--stn-paper-id: coastal`、`--stn-palette-name: 海岸`、`--stn-default-tone: frost` | 设置本地偏好标识、显示名和默认色。切色后读取 `[data-stn-tone=frost]`。流畅模式加 `[data-stn-quiet]` |
| `--stn-paper-reading: on` | 十二个色位可分别提供 `--stn-tone-<色位>-paper`、`ink`、`accent`、`body`、`em`、`quote` 六位十六进制颜色。用于试色、阅读和试读。`--stn-tone-<色位>-ink-name` 可选一组共享插画，反映到 `data-stn-ink` |
| `--stn-paper-chat-size: 17`、`--stn-paper-desktop-size: 20` | 紧凑和桌面正文字号提示。主题实际字号用 `calc(var(--stn-paper-chat-size) * 1px)` 或桌面对应值，个人 `--stn-chat-font-size` 优先 |
| `--stn-header-layouts: on` | 显示顶栏选择器。`data-stn-header` 可取 `center`、`row`、`stack` |
| `--stn-side-art: on`、`--stn-side-strip: empty` | 主题自行绘制侧栏入口，初始附加纸带可留空。`--stn-shelf-tint: none` 关闭书架网格取色 |
| `--stn-folder-art: on`、`--stn-preset-icons: font`、`--stn-usage-align: text` | 分别使用主题文件夹图标、宿主字体图标、随正文对齐的消息统计 |
| `--stn-portrait-label: 留影` | 同时声明主题 ID 后，可在小头像里选择此版式。实时消息与隔离预览都使用 `data-stn-theme-portrait`。预览开放 `::part(portrait-wrap)`、`portrait-avatar`、`portrait-image`、`portrait-head`、`portrait-name`、`portrait-info`、`portrait-meta` 和 `portrait-field` |
| `--stn-companion: on` | 输入框状态通过 `data-pose` 暴露。用 `--stn-companion-label` 设置互动名称，`--stn-companion-motion` 为动画提供短文本，`--stn-composer-placeholder` 设置空白提示。等待时可响应点击并设置 `data-stn-reaction` |
| `--stn-thought: clock`、`--stn-thought-cycle: 2500` | 提供折叠状态、秒数和动画起始相位，周期单位为毫秒。外观使用 `[data-stm-fold=paper]`、`.stn-thought-art` 和 `--stn-thought-delay` |
| `--stn-notice-art: first second` | 在通知上依次设置 `data-stn-notice-art`，图案由 CSS 提供 |

图像通常直接放在主题 CSS 里。多配色共用一张大图时，可在根元素声明 `--stn-image-keys: cover`、`--stn-source-cover: url(data:image/webp;base64,…)` 和当前色位的 `--stn-wrap-cover`。最后一项是双引号包裹的编码 SVG 数据地址，包含一个 `__STN_IMAGE__` 占位。宿主只组合当前配色，结果从 `var(--stn-painted-cover,var(--stn-source-cover))` 读取。换主题时移除临时图片层，账号中的原 CSS 不变。

**升级约定**　芙芙 2.0 和星港 343 首次配套升级。1.4.1 配套 342。旧偏好与旧商店包的解码集中在 [legacyPaper.ts](src/look/legacyPaper.ts)。商店目录用 `paper`、`paperId`、`description` 和 `requiresPaperVersion` 描述安装条件，旧版本哈希归入各档的 `previous`。新主题无需改动插件来登记名字。

### 344 的搜索和工具按钮

- 快搜和侧栏结果使用 `data-stn-results`。每个选项声明 `data-stn-part="option"` 和 `data-module`。标题使用 `option-label`，激活笔迹随标题居中，选中样式共用 `--stn-ui-option-on`。角色有真实缩略图时保留照片。
- 主题把 `[data-stn-results]` 和模块面板放进同一张插画表。按模块标识指定 `--stn-module-art` 或带定位的 `--stn-module-background`。设 `--stn-module-glyph:none` 时同时提供该范围全部配图。缺少映射的主题保留字体图标。宿主不再重复放大插画。
- 行内普通操作使用 [ToolButton](src/ui/common.tsx)，或给原生按钮声明 `data-stn-action="tool"`。工具外观统一读取 `--stn-ui-tool`、`--stn-tool-radius` 和 `--stn-tool-disabled`。场景中的新建、保存和删除仍要声明各自的 `data-stn-intent`。
- 内层设置行使用 `data-stn-part="subsection"`。相邻内行读取 `--stn-ui-inner-divider`。带 `data-selected=true` 的内行可通过 `--stn-ui-row-highlight` 突出当前选择。整组外层单独声明卡片。
- 旧纸张升级提示仅在实际加载旧版样式时出现。用户可以稍后处理，主题库保留入口。引导更新会校验商店包、核对当前账号与主题、先备份再保存。只有主题 CSS 被替换。旧版识别代码集中在导入边界。

### 345 的内层控件

折叠面板负责自己最外面的线条。展开后出现的按钮、选择项、提示和二级表单各自声明用途。小按钮的底色随用途变化，菜单、浮窗和嵌入式模板共用这套标记。主题作者可以只改表中的 CSS 变量。原生酒馆内容、第三方插件插槽、角色消息和独立预览保留自己的画面。

| 用途 | 标记或组件 | 主题控制 |
|---|---|---|
| 临时命令、普通主操作 | `data-stn-action="tool"`、`primary` | `--stn-ui-tool`、`--stn-ui-primary`。新建和保存另有 `--stn-ui-create`、`--stn-ui-save` |
| 独立可选项 | `data-stn-action="choice"` 加 `aria-pressed` 或 `aria-expanded` | `--stn-ui-choice` 和 `--stn-ui-selected` |
| 分段选择和页签 | `data-stn-part="segments"` 直接包住按钮。滑块底标记为 `segment-indicator` | 复用页签选中标记。`--stn-ui-segments-border` 控制整组，`--stn-ui-segment-border` 控制子按钮 |
| 下拉或行内选项 | 外层用 `options`、每项用 `option`。需要推开下方内容时，外层增加 `data-stn-flow="inline"` | `--stn-ui-option`、`--stn-ui-option-on` 和 `--stn-ui-inner-divider` |
| 分组内行、并排读数 | `subsection`，横向读数在父层用 `facts`，单个仅负责布局的盒子用 `data-stn-frame="none"` | `--stn-ui-inner-divider`、`--stn-ui-row-highlight`。选中行使用 `data-selected="true"` |
| 数值和单位 | `<label data-stn-part="field" data-stn-unit>` 包住数值输入和单位 | `--stn-ui-field`、`--stn-ui-field-border`。整组只有一层外框，聚焦时整组提示 |
| 批量勾选 | 正则、脚本、扩展用 `RspBatchCheck`。自绘框使用 `check` 和 `check-indicator` | `--stn-ui-check`、`--stn-ui-check-on`、`--stn-ui-check-border`、`--stn-check-radius` |
| 标注、吸顶操作、通知 | `badge`、`float-tools`、`notice-row` | `--stn-ui-badge`、`--stn-ui-float`、`--stn-ui-notice`。吸顶条须有可读的底色 |

`data-stn-part="artwork"` 只标插画、相片和色样等视觉内容。图片所在的可选行仍用 `option`，否则选中态会丢掉主题。`data-stn-part="viewer"` 留给独立试读和内容预览。接入示例和检查方法见[内层控件复查](scripts/theme-lab/README.md#内层控件复查)。

### 酒馆公共弹窗

星港的普通确认使用 `await confirmText(标题, 说明, 确认文案, 取消文案)`。需要区分第二个按钮和 Esc 时使用 `await chooseText(...)`。它只在点击第二个按钮时返回 false，关闭和异常返回 null。单行输入使用 `await askText(...)`，取消返回 null，主动确定的空字符串仍是空字符串。公共入口在 [src/st/st.ts](src/st/st.ts)，负责转义外来文字、调用酒馆 Popup、兼容 callGenericPopup 以及处理接口不可用的情况。自绘多项选择与全屏编辑器仍按自己的用途标记。

离开「当前对话」的编辑页要注册草稿检查。用户触发的收栏统一用 `closePanel()`，需要等收栏成功再执行的跳转用 `closePanelThen(...)`。只有明确允许离开、原页面和原草稿仍在时才执行导航。覆盖、删除及导入在等待用户答复之后核对写入目标，取消时不保存、不切换。宿主返回键应先处理顶层弹窗。

`npm run check:controls` 和 Vite 构建会检查 src 下的浏览器 alert、confirm、prompt。检查覆盖直接调用、常见全局对象、静态别名和解构。运行时拼接的属性、外部脚本和系统权限对话框另行检查。在普通、浅色纸张、深色纸张上分别验证确认、取消、Esc、连点返回及二次确认。

### 跨页面、跨弹层复用

弹窗可以通过 createPortal、showModal 或 document.body.append 脱离原页面。将用途标在实际绘制控件的元素上，主题变量放在根节点或启用纸张模式的 body 上。原生表单沿用 HTML 类型，组件已有的键盘、焦点、中文输入和事件处理继续生效。新页面优先使用现成组件。

| 用途 | 建议接法 | 紧凑纸张主题入口 |
|---|---|---|
| 搜索 | 复用 SearchField 或 ApiSearch。旧模板给 input 标 search，带放大镜的外壳标 search-box。含独立新建或筛选按钮的整行用 search-row | --stn-search-frame、--stn-search-lens 取图片值。--stn-search-radius、--stn-search-height、--stn-search-inset 控制尺寸 |
| 全部、分组、排序 | 在触发器上标 filter。原生 select 和自绘按钮共用此入口。用来修改设置的选择器沿用 field | --stn-ui-filter、--stn-ui-field |
| 弹窗与菜单 | 面板标 dialog、drawer、panel 或 menu。透明外壳用 overlay，看图层与独立内容预览用 viewer。列表容器用 options，单行用 option 或 menu-item | --stn-ui-dialog、--stn-ui-menu、--stn-ui-option、--stn-ui-option-on |
| 普通工具与新增 | 容器用 tools。用途使用 data-stn-intent，层级使用 data-stn-action 的 tool、text、secondary、primary 或 danger。旧 create 写法仍兼容 | --stn-ui-tool、--stn-ui-create、--stn-ui-secondary、--stn-brush |
| 开关 | 优先使用 Toggle。自绘时标实际着色的 switch-track，配合轨道自身或父级的 aria-checked，或放在原生 checked 输入之后 | --stn-switch-on、--stn-switch-off、--stn-switch-shadow |
| 复选与滑杆 | CheckRow、CheckMark 或 input 上的 check。普通滑杆用 range，色相光谱保留 hue | --stn-ui-check、--stn-ui-check-on、--stn-ui-check-edge、--stn-check-tick、--stn-check-star、--stn-ui-range、--stn-range-thumb |
| 页签与底栏 | 页内切换用 segments，星航台主导航用 hub-tabs，底部分页用 SheetDock。批量命令用 action-dock，左栏固定快捷操作用 command-rail | --stn-mark、--stn-dock-mark、--stn-dock-marker、--stn-dock-track |
| 统计、浮动工具、撤销 | stats、float-tools、notice 和 notice-row | --stn-ui-stats、--stn-ui-float、--stn-ui-notice |

表中的部件名对应 data-stn-part。绘制交给公共角色表，专用图标和布局继续由各自组件负责。浮层本身必须保持可读的不透明底纸。保留功能色样、开关滑块、状态指示、焦点轮廓与危险提示。浏览器系统权限提示、独立 iframe、Shadow DOM 的内部样式和第三方扩展内容分别处理。选择器遇到 .stm-plugin-slot、.mes_text 和 data-stn-native 会跳过。

### 检查新控件

- 在仓库根目录运行 node scripts/theme-lab/control-inventory.cjs。扫描 JSX、模板字面量、动态创建的 dialog 和 CSS。对可静态判断的命令检查用途与错标，动态拼接部分结合浏览器复查。输出的候选声明包含所有主题及悬停和隐藏状态，不能直接当成画面中的问题数。传入一个输出文件路径可保存完整 JSON。src/look/controlInventory.test.ts 在 Vitest 中执行同一检查。
- 给 scripts/theme-lab/check.py 加 --control-map。每个场景会额外生成一份 controls.json 后缀的记录，用不同的临时渐变识别实际控制背景的主题变量。检查前后立即恢复，不修改保存的主题。父层绘制搜索底图时，内层输入应透明。
- 只在隔离夹具中运行。审核无标记的新按钮时，结合其原生类型、父组件和兼容类名判断。脚本无法从按钮文案推断所有业务用途。为自绘菜单和条件分支增加对应的场景，至少复测打开、选择、取消和键盘返回。

### 构建检查

星港在 Vite 的 buildStart 阶段执行公共控件检查。普通构建、测试版构建、直接运行 vite build 和 watch 重建都会检查。失败时不会进入本次产物写入和版本替换。开发时可单独运行 `npm run check:controls`，按输出里的源文件和行号修复。

新增页面先选择公共组件。折叠区里的按钮也要独立声明用途。例如工具操作用 `<button data-stn-action="tool">`，内行用 `<div data-stn-part="subsection">`。页面样式负责间距和布局。固定圆角、阴影、整圈边框、背景等局部绘制应移交公共样式。单独加一个外层卡片标记不能消除局部样式错误。

检查覆盖 src 的静态 CSS、JSX 行内样式、HTML 模板和可识别的直接 DOM 样式赋值。公共纸张样式表集中实现外观。独立图形可在图形本身标 `data-stn-part="artwork"`，CSS 选择器以该属性结尾。确实无法这样表达的图表，可在对应的单条 CSS 规则前紧贴 `/* stn-visual: 用于展示各分类占比的色条 */` 并写明用途。不要用图形标记包围实际按钮或输入框。

`scripts/theme-lab/legacy-paint.json` 记录启用检查时已有的默认样式指纹，按文件、选择器、属性、取值及重复次数匹配。构建不会自动更新它。行号移动不会触发检查，新增副本或改值会触发。复杂运行时拼接、外部主题及第三方页面仍需在实际界面中复查。直接压缩已有 dist 不经过 Vite，不能替代重新构建。

### 候选回复与测试包

手机纸张主题可设置 `--stn-reply-footer:on`。角色楼的字数、Token 和耗时随统计开关显示在正文后方。点击可打开用量详情。切换候选和末端生成由宿主管理，请勿重绑箭头、强制显示隐藏按钮或模拟计数。设置 `--stn-tone-色位-label` 可给调色卡命名。

测试构建从 `test-themes/catalog.json` 读取随包试用的主题清单。部署测试版请保留与 dist 同级的 test-themes。目录和预览图可以单独读取，用户确认后才加载 .stheme 并校验。正式构建不注册测试清单。
