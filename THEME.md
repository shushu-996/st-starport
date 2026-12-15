# 星港的手机纸张模板

第三方主题可以在根元素声明 `--stn-template:paper`。星港在切换主题时读取它。模板仅在三栏手机布局且视口不超过 600 CSS 像素时生效。切走后不再套用。芙芙的旧版包会自动使用这套模板。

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

## 新增页面

优先使用 TitleBar、Section、FoldSection 和 SearchField。自绘组件在实际绘制底板的元素上标记 `data-stn-part`，可选 panel、drawer、menu、rail、titlebar、card。独立搜索框在 input 上标记 search，有图标的外层容器标记 search-box，内部 input 仍标记 search。不要把含其他按钮的整行标成 search-box，也不要把遮罩和图片预览层标成 panel。

共享规则在 src/look/paperTemplate.css。芙芙的配色、猫咪和纸张素材映射在 src/look/fufuSurfaces.css 与 src/look/fufuPalette.ts。聊天头像取景、贴纸动画和角色内容不属于通用模板。
