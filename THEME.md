# 星港纸张模板与桌面三栏

第三方主题可以在根元素声明 `--stn-template:paper`。星港在切换主题时读取它。默认在三栏紧凑布局下启用。视口宽度不超过 1000 CSS 像素，或主输入为触控等粗指针且宽度不超过 1440 CSS 像素时使用紧凑布局。其余窗口使用桌面三栏。

芙芙的清晰版与轻量版在桌面也会启用纸张模板。桌面侧栏、顶部导航、可调宽度的右栏和消息编辑工具栏沿用桌面结构。插件从旧包中仅读取当前配色所需的插画变量，保留包内紧凑布局的作用范围，不修改账号中保存的主题。切换到其他主题时撤销桌面标记和消息统计改动。其他纸张主题仍然只在紧凑布局启用。

开发新界面时，将搜索、选择、提示、按下与选中状态写在共享的 `paper*.css`。使用 `body.stn-shell:is(.stn-compact,.stn-paper-desktop)` 限定已经启用的布局，保留各文件的根元素主题判断。抽屉、手机消息重排和快捷入口自选只在紧凑布局启用。原生与纸张共用的桌面尺寸、字号层级和工具排列在 `src/shell/desktop.css`，受紧凑布局标记和可用宽度约束。固定列和吸顶栏用不透明的 `--page-paper`，渐变端点使用纯色 `--page-base`。芙芙的桌面装饰和三栏间距在 `src/look/fufuDesktop.css`，不要把手机包的整段媒体查询放宽到桌面。

```css
:root {
  --stn-template: paper;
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

只要声明纸张模板并启用星港三栏，手机和触控平板就能共用下列行为。新包无需声明芙芙的名字，也不需要随包复制插件样式。

| 位置 | 默认行为 | 主题可以调整的部分 |
|---|---|---|
| 左栏 | 头部和底栏贴着可见视口，键盘或地址栏改变高度时，中间内容可滚动。角色书架数量在标题和操作区之间居中。 | 在中间内容区添加横幅，保留底栏安全区和滚动层。 |
| 左右栏自选 | 左栏大图标与下方纸带互斥。右栏可换入口。通用模板之间共用本机自选记录，单独保留芙芙的旧记录。 | 在根元素声明 `--stn-shortcuts: native` 可保留星港原有入口。 |
| 楼层信息 | 默认显示楼号、Token 和时间，可另开耗时，缺少用量时以「约」标注估算。显示开关由纸张主题共用，酒馆设置保持独立。 | 已有消息排版时用 `--stn-floor: native` 保留宿主布局和统计。此选项与自选入口互相独立。 |
| 字体排版 | 菜单字号可单设，清空后跟随正文。正文也未指定时，通用模板菜单默认 16px，芙芙沿用主题字号。说明文字与紧凑操作行按比例缩放。 | 用 `--stn-menu-default` 设置默认值，菜单范围为 12 至 24px。自定义字体选择全局范围时才覆盖菜单字体。 |
| 书架 | 网格照片按实际宽度和屏幕像素倍率请求清晰图，沿用离屏延迟加载和失败回退。 | 照片比例、取景、角标和装饰仍由主题决定。 |

在 `src/look/paperLayout.ts` 读取模板开关。组件使用 `paperLayout`、`paperStats` 或 `paperShortcuts`。布局和字号规则分别放在 `paperLayout.css`、`paperTypography.css`。颜色、状态、操作和宿主窗口分别查 `paperTemplate.css`、`paperStates.css`、`paperControls.css`、`paperHost.css`。主题专属素材由各包提供。切换主题、取消三栏和跨过断点时都要验证旧状态已退出。

## 新增页面

优先使用 TitleBar、Section、FoldSection 和 SearchField。星撰等独立工作台也复用同一套标记。输入框、多行编辑框和单选下拉在控件上标记 `data-stn-part="field"`，搜索框继续用 SearchField。工作台特有的列宽和滚动在各自的布局中处理。自绘组件在实际绘制底板的元素上标记 `data-stn-part`，可选 panel、drawer、menu、rail、titlebar、card。独立搜索框在 input 上标记 search，有图标的外层容器标记 search-box，内部 input 仍标记 search。不要把含其他按钮的整行标成 search-box，也不要把遮罩和图片预览层标成 panel。

共享规则在 src/look/paperTemplate.css。芙芙的配色、猫咪和纸张素材映射在 src/look/fufuSurfaces.css 与 src/look/fufuPalette.ts。聊天头像取景、贴纸动画和角色内容不属于通用模板。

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
- 模块入口按 `data-module` 区分。可用 `[data-module="regex"] { --stn-module-display: block; --stn-module-art: url(...); }` 替换单项插画。未提供插画时保留文字。分组按 `data-group` 区分，芙芙的具体图标和爱心线映射见 src/look/fufuModules.css。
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

正文和菜单字号按布局分别保存。手机和触屏平板使用紧凑布局，电脑使用桌面布局，具体断点以 `compactViewport()` 为准。芙芙默认分别为 17px、20px。旧设置先沿用原值，首次修改后两套字号独立。渲染时读取 `currentTypography`，保存和同步时保留完整的 `studioTypo`。桌面书架和列表的角色名用 `--page-menu`，日期、标签和备注用 `--page-caption`。验收时在 16px、24px 间切换，检查角色名、左栏纸带、底栏和世界书计数，再把窗口缩窄后拉宽，确认原字号和聊天草稿都保留。

## 换主题前复测

星航台顶栏、左栏对话切换与书架分类在 `paperStates.css` 中提供缺省选中笔触。主题自带波浪线或手绘底图时只保留一层。`paperTemplate.css` 在恢复卡片边框时一并恢复折叠卡片中输入框的留白。`paperHost.css` 保留酒馆原生编辑操作的显隐与事件，只有开启星港消息排版时才由星港编辑栏接手。

使用 [交互与宿主验收表](scripts/theme-lab/REGRESSIONS.md) 核对点击后的状态、第三方主题的原生控件与各类通知。通用检查以实际生效的纸张模板为准。不要为通过测试把新主题伪装成芙芙。`starter.css` 末尾提供可拆出的聊天底纸示例，已有独立聊天设计时沿用自己的样式。

下一套主题请从 [工作流与复测命令](scripts/theme-lab/README.md) 和 [独立样式起点](scripts/theme-lab/starter.css) 开始。
