const r=`/*\r
 * 透镜主题 · 公共样式\r
 * 默认「夜空」配色跟随「用户设置 → 主题颜色」；晨雾 / 墨玉 / 素笺通过 [data-theme-palette] 提供独立成套配色。\r
 */\r
\r
/* ====== 可调 ====== */\r
:root {\r
    /* 圆角：卡片 / 小件 */\r
    --lt-radius: 12px;\r
    --lt-radius-sm: 8px;\r
    /* 消息之间的间距 */\r
    --lt-gap: 8px;\r
    /* 正文字号：默认跟随设置里的字体缩放，也可直接写死如 15.5px */\r
    --lt-size: var(--mainFontSize);\r
    /* 正文行高 */\r
    --lt-line: 2.1;\r
    /* 段落间距 */\r
    --lt-para: 1em;\r
    /* 代码块 / 思考块限高 */\r
    --lt-code-max: 320px;\r
    --lt-think-max: 420px;\r
    /* 正文字重：400 常规，500 原生偏粗 */\r
    --lt-weight: 400;\r
    /* 顶栏图标大小（相对原生） */\r
    --lt-top-icon: 0.58;\r
}\r
\r
/* ====== 变量（跟随主题颜色） ====== */\r
:root {\r
    --lt-ink: var(--SmartThemeBodyColor);\r
    --lt-dim: var(--SmartThemeEmColor);\r
    --lt-accent: var(--SmartThemeQuoteColor);\r
    --lt-accent-2: var(--SmartThemeUnderlineColor);\r
    --lt-surface: var(--SmartThemeBlurTintColor);\r
    --lt-hair: var(--SmartThemeBorderColor);\r
    --lt-faint: color-mix(in srgb, var(--lt-dim) 62%, var(--lt-surface));\r
    --lt-fill: color-mix(in srgb, var(--lt-ink) 5%, transparent);\r
    --lt-fill-2: color-mix(in srgb, var(--lt-ink) 9%, transparent);\r
    --lt-hair-strong: color-mix(in srgb, var(--lt-ink) 18%, transparent);\r
    --lt-accent-soft: color-mix(in srgb, var(--lt-accent) 15%, transparent);\r
    --lt-accent-line: color-mix(in srgb, var(--lt-accent) 45%, transparent);\r
    --lt-field: color-mix(in srgb, var(--lt-ink) 4%, var(--lt-surface));\r
    --lt-shadow: 0 6px 18px -10px var(--SmartThemeShadowColor);\r
    --lt-shadow-lg: 0 14px 32px -12px var(--SmartThemeShadowColor);\r
    --lt-composer-shadow: inset 0 1px 0 var(--lt-glass-hi), 0 6px 22px -6px var(--SmartThemeShadowColor), 0 1px 4px -1px color-mix(in srgb, var(--SmartThemeShadowColor) 55%, transparent);\r
    --lt-bad: #e0604f;\r
    --lt-bad-soft: color-mix(in srgb, #e0604f 14%, transparent);\r
    --lt-good: #2fae7a;\r
    --lt-good-soft: color-mix(in srgb, #2fae7a 14%, transparent);\r
    --lt-ease: cubic-bezier(0.2, 0.8, 0.2, 1);\r
    --lt-font: "Inter", "SF Pro Text", system-ui, -apple-system, "Segoe UI", "PingFang SC", "Hiragino Sans GB", "Microsoft YaHei", "Noto Sans SC", sans-serif;\r
    --lt-mono: "JetBrains Mono", "SF Mono", ui-monospace, Menlo, Consolas, "Noto Sans Mono", monospace;\r
\r
    /* 面板底色与磨砂参数：纯色配色设为 none 彻底跳过 GPU 离屏回读，磨砂配色在配色块中覆写 */\r
    --lt-panel: var(--lt-surface);\r
    --lt-backdrop: none;\r
    --lt-backdrop-mobile: none;\r
    --lt-bubble-border: var(--lt-hair);\r
    --lt-bubble-hi: transparent;\r
    --lt-chat-edge: transparent;\r
    --lt-theme-color: #07090f;\r
\r
    /* 交给 Luker 原生变量 */\r
    --mainFontFamily: var(--lt-font);\r
    --monoFontFamily: var(--lt-mono);\r
    --black30a: var(--lt-field);\r
    --interactable-outline-color: var(--lt-accent);\r
    --interactable-outline-color-faint: var(--lt-accent-line);\r
    --theme-palette-accent: var(--lt-accent);\r
}\r
\r
/* ====== 全局 ====== */\r
html {\r
    font-size: 15px;\r
    -webkit-text-size-adjust: 100%;\r
    text-size-adjust: 100%;\r
}\r
\r
body {\r
    font-family: var(--lt-font);\r
    background-color: var(--lt-theme-color);\r
    -webkit-text-size-adjust: 100%;\r
    text-size-adjust: 100%;\r
}\r
\r
.drawer-content,\r
.menu_button {\r
    text-shadow: none !important;\r
}\r
\r
::selection {\r
    background: var(--lt-accent-soft);\r
    color: inherit;\r
}\r
\r
:focus-visible {\r
    outline-color: var(--lt-accent);\r
}\r
\r
/* 滚动条 */\r
::-webkit-scrollbar {\r
    width: 6px !important;\r
    height: 6px !important;\r
}\r
\r
::-webkit-scrollbar-thumb,\r
::-webkit-scrollbar-thumb:vertical,\r
::-webkit-scrollbar-thumb:horizontal {\r
    background-color: var(--lt-fill-2) !important;\r
    border: 0 !important;\r
    border-radius: 6px !important;\r
    box-shadow: none !important;\r
}\r
\r
::-webkit-scrollbar-thumb:hover {\r
    background-color: var(--lt-hair-strong) !important;\r
}\r
\r
::-webkit-scrollbar-track {\r
    background: transparent !important;\r
}\r
\r
/* ====== 顶栏 ====== */\r
#top-bar {\r
    background-color: var(--lt-panel) !important;\r
    -webkit-backdrop-filter: var(--lt-backdrop);\r
    backdrop-filter: var(--lt-backdrop);\r
    border: 0 !important;\r
    border-bottom: 1px solid var(--lt-hair) !important;\r
    border-radius: 0 !important;\r
    box-shadow: none !important;\r
}\r
\r
#top-settings-holder .drawer-icon {\r
    display: inline-flex;\r
    align-items: center;\r
    justify-content: center;\r
    box-sizing: border-box;\r
    width: calc(var(--topBarIconSize) * 1.15);\r
    height: calc(var(--topBarIconSize) * 1.15);\r
    padding: 0;\r
    line-height: 1;\r
    font-size: calc(var(--topBarIconSize) * var(--lt-top-icon));\r
    border-radius: 10px;\r
    transition: background-color 0.16s var(--lt-ease), color 0.16s, opacity 0.16s;\r
    text-shadow: none;\r
    filter: none;\r
}\r
\r
#top-settings-holder .drawer-icon.closedIcon:not(.redOverlayGlow) {\r
    color: var(--lt-ink);\r
    opacity: 0.55;\r
}\r
\r
#top-settings-holder .drawer-icon.openIcon:not(.redOverlayGlow) {\r
    color: var(--lt-accent);\r
    background-color: var(--lt-accent-soft);\r
    opacity: 1;\r
}\r
\r
@media (hover: hover) and (pointer: fine) {\r
    #top-settings-holder .drawer-icon.closedIcon:not(.redOverlayGlow):hover {\r
        opacity: 0.9;\r
        background-color: var(--lt-fill);\r
    }\r
}\r
\r
/* ====== 抽屉 / 弹窗 / 菜单 ====== */\r
.drawer-content,\r
#character_popup,\r
#dialogue_popup,\r
#select_chat_popup,\r
#options,\r
#extensionsMenu,\r
#character_context_menu,\r
.list-group,\r
#qr--popout {\r
    color: var(--lt-ink);\r
    background-color: var(--lt-panel) !important;\r
    background-image: none !important;\r
    -webkit-backdrop-filter: var(--lt-backdrop) !important;\r
    backdrop-filter: var(--lt-backdrop) !important;\r
    border: 1px solid var(--lt-hair) !important;\r
    border-radius: var(--lt-radius) !important;\r
    box-shadow: var(--lt-shadow-lg) !important;\r
}\r
\r
/* Keep backdrop-filter off dialog.popup itself so reparented #toast-container\r
 * (and its position:fixed detached cards / minimized capsules) remain positioned\r
 * relative to the viewport rather than trapping inside the dialog box. */\r
dialog.popup:not(.transparent_dialogue_popup):not(:has(#loader)) {\r
    color: var(--lt-ink);\r
    background-color: transparent !important;\r
    background-image: none !important;\r
    border: 1px solid var(--lt-hair) !important;\r
    border-radius: var(--lt-radius) !important;\r
    box-shadow: var(--lt-shadow-lg) !important;\r
}\r
\r
dialog.popup:not(.transparent_dialogue_popup):not(:has(#loader))::before {\r
    content: "";\r
    position: absolute;\r
    inset: 0;\r
    z-index: -1;\r
    border-radius: calc(var(--lt-radius) - 1px);\r
    pointer-events: none;\r
    background-color: var(--lt-panel);\r
    -webkit-backdrop-filter: var(--lt-backdrop);\r
    backdrop-filter: var(--lt-backdrop);\r
    box-shadow: inset 0 1px 0 var(--lt-glass-hi);\r
}\r
\r
#options .options-content,\r
#extensionsMenu .options-content {\r
    background: transparent !important;\r
    border: 0 !important;\r
    box-shadow: none !important;\r
}\r
\r
#options .options-content a,\r
#options .options-content #option_impersonate_settings,\r
#extensionsMenu .list-group-item,\r
#extensionsMenu > .extension_container > div,\r
#extensionsMenu > div:not(.extension_container) {\r
    border-radius: var(--lt-radius-sm);\r
    transition: background-color 0.16s var(--lt-ease);\r
}\r
\r
#options .options-content a:hover,\r
#options .options-content #option_impersonate_settings:hover,\r
#extensionsMenu .list-group-item:hover,\r
#extensionsMenu > .extension_container > div:hover,\r
#extensionsMenu > div:not(.extension_container):hover {\r
    background-color: var(--lt-fill-2);\r
}\r
\r
dialog::backdrop,\r
.popup[open]::backdrop,\r
#shadow_select_chat_popup {\r
    background-color: rgba(0, 0, 0, 0.38) !important;\r
    -webkit-backdrop-filter: none !important;\r
    backdrop-filter: none !important;\r
}\r
\r
dialog:has(#loader) {\r
    background: transparent !important;\r
    border: 0 !important;\r
    box-shadow: none !important;\r
}\r
\r
/* 设置区标题 */\r
#extensions_settings .inline-drawer-toggle.inline-drawer-header,\r
#extensions_settings2 .inline-drawer-toggle.inline-drawer-header,\r
#user-settings-block h4,\r
.standoutHeader {\r
    color: var(--lt-ink);\r
    background: var(--lt-fill) !important;\r
    background-image: none !important;\r
    border: 1px solid var(--lt-hair) !important;\r
    border-radius: var(--lt-radius-sm) !important;\r
    box-shadow: none !important;\r
    padding: 6px 10px !important;\r
    font-weight: 600;\r
    text-shadow: none;\r
}\r
\r
#extensions_settings .inline-drawer-toggle.inline-drawer-header:hover,\r
#extensions_settings2 .inline-drawer-toggle.inline-drawer-header:hover {\r
    background: var(--lt-fill-2) !important;\r
}\r
\r
.standoutHeader ~ .inline-drawer-content {\r
    background-color: transparent;\r
    border-color: var(--lt-hair);\r
}\r
\r
/* ====== 按钮 ====== */\r
.menu_button {\r
    color: var(--lt-ink);\r
    background-color: var(--lt-fill);\r
    border: 1px solid var(--lt-hair);\r
    border-radius: var(--lt-radius-sm);\r
    filter: none;\r
    box-shadow: none;\r
    transition: background-color 0.16s var(--lt-ease), border-color 0.16s, color 0.16s;\r
}\r
\r
.menu_button:hover {\r
    background-color: var(--lt-fill-2);\r
    border-color: var(--lt-hair-strong);\r
    filter: none;\r
}\r
\r
.menu_button.toggleable.toggled,\r
.menu_button.active {\r
    color: var(--lt-accent);\r
    background-color: var(--lt-accent-soft);\r
    border-color: var(--lt-accent-line);\r
}\r
\r
.menu_button.popup-button-ok,\r
.mes_edit_done {\r
    color: var(--lt-on-accent) !important;\r
    background-color: var(--lt-accent) !important;\r
    border-color: transparent !important;\r
}\r
\r
.menu_button.popup-button-ok:hover,\r
.mes_edit_done:hover {\r
    filter: brightness(1.08) !important;\r
}\r
\r
.redWarningBG,\r
#dialogue_del_mes_ok,\r
#delete_button {\r
    color: var(--lt-bad) !important;\r
    background-color: var(--lt-bad-soft) !important;\r
    border-color: color-mix(in srgb, var(--lt-bad) 35%, transparent) !important;\r
}\r
\r
.mes_button,\r
.mes_edit_buttons,\r
.extraMesButtons {\r
    filter: none !important;\r
}\r
\r
/* 开关图标 */\r
.fa-toggle-on {\r
    color: var(--lt-accent) !important;\r
}\r
\r
/* ====== 输入 ====== */\r
.text_pole,\r
select {\r
    color: var(--lt-ink);\r
    border: 1px solid var(--lt-hair);\r
    border-radius: var(--lt-radius-sm);\r
    box-shadow: none;\r
    transition: border-color 0.16s var(--lt-ease), box-shadow 0.16s;\r
}\r
\r
.text_pole:focus,\r
select:focus,\r
.edit_textarea:focus {\r
    outline: none;\r
    border-color: var(--lt-accent-line);\r
    box-shadow: 0 0 0 3px var(--lt-accent-soft);\r
}\r
\r
select option {\r
    color: var(--lt-ink);\r
    background-color: var(--lt-surface);\r
}\r
\r
input.widthNatural {\r
    min-width: 0 !important;\r
    max-width: 100% !important;\r
}\r
\r
/* 勾选框：浅色与深色抽屉下均有清晰边框，勾选后反白突出 */\r
input[type="checkbox"] {\r
    outline: 0;\r
    border: 1px solid color-mix(in srgb, var(--lt-ink) 28%, transparent) !important;\r
    border-radius: 4px;\r
    background-color: var(--lt-field) !important;\r
    box-shadow: none !important;\r
    transition: background-color 0.16s var(--lt-ease), border-color 0.16s;\r
}\r
\r
input[type="checkbox"]:hover {\r
    border-color: var(--lt-accent-line) !important;\r
}\r
\r
input[type="checkbox"]:checked {\r
    background-color: var(--lt-accent) !important;\r
    border-color: var(--lt-accent) !important;\r
    box-shadow: none !important;\r
}\r
\r
input[type="checkbox"]::before {\r
    box-shadow: inset 1em 1em var(--lt-on-accent);\r
}\r
\r
/* 滑块 */\r
input[type="range"] {\r
    height: 3px;\r
    background: var(--lt-fill-2) !important;\r
    border-radius: 3px;\r
    box-shadow: none !important;\r
    filter: none !important;\r
}\r
\r
input[type="range"]:hover {\r
    filter: none !important;\r
}\r
\r
input[type="range"]::-webkit-slider-thumb {\r
    width: 14px;\r
    height: 14px;\r
    background: var(--lt-accent);\r
    border: 2px solid var(--lt-surface);\r
    box-shadow: 0 0 0 1px var(--lt-accent-line), 0 1px 4px rgba(0, 0, 0, 0.25);\r
}\r
\r
input[type="range"]::-moz-range-thumb {\r
    width: 10px;\r
    height: 10px;\r
    background: var(--lt-accent);\r
    border: 2px solid var(--lt-surface);\r
}\r
\r
input[type="range"]:disabled {\r
    opacity: 0.45;\r
}\r
\r
/* ====== 聊天 ====== */\r
#chat {\r
    padding-top: 6px;\r
    overflow-anchor: auto;\r
}\r
\r
body.bubblechat .mes {\r
    padding: 12px 14px 10px;\r
    margin-bottom: var(--lt-gap);\r
    border: 1px solid var(--lt-bubble-border);\r
    border-radius: var(--lt-radius);\r
    box-shadow: inset 0 1px 0 var(--lt-bubble-hi);\r
}\r
\r
body.bubblechat .last_mes {\r
    margin-bottom: 0;\r
}\r
\r
/* 头像居中在上，楼层号 / 耗时 / token 一行排在下面，正文占满整宽；用 layout style 隔离单楼层重排 */\r
#chat .mes {\r
    flex-direction: column;\r
    align-items: stretch;\r
    contain: layout style;\r
}\r
\r
#chat .mesAvatarWrapper {\r
    display: flex;\r
    flex-flow: row wrap;\r
    justify-content: center;\r
    align-items: center;\r
    gap: 2px 8px;\r
    width: 100%;\r
    margin: 0 0 6px;\r
    padding: 0;\r
}\r
\r
#chat .mesAvatarWrapper::before {\r
    content: "";\r
    order: 1;\r
    flex-basis: 100%;\r
    height: 2px;\r
}\r
\r
#chat .mesAvatarWrapper > :not(.avatar) {\r
    order: 2;\r
    width: auto;\r
    margin: 0;\r
}\r
\r
#chat .mesAvatarWrapper .avatar {\r
    flex: 0 0 auto;\r
    margin: 0;\r
}\r
\r
#chat .mes_block {\r
    width: 100%;\r
    padding: 0;\r
}\r
\r
#chat .mes_block .ch_name {\r
    align-items: center;\r
    padding-bottom: 6px;\r
    margin-bottom: 4px;\r
    border-bottom: 1px solid var(--lt-hair);\r
}\r
\r
#chat .mes_text,\r
#chat .mes .mes_media_wrapper {\r
    padding-right: 0;\r
}\r
\r
#chat .mes_reasoning_details {\r
    margin-right: 0;\r
}\r
\r
#chat .mes_reasoning_details .mes_reasoning_summary {\r
    margin-right: 0;\r
}\r
\r
/* 给左右翻页箭头留出底部一条 */\r
#chat .last_mes {\r
    padding-bottom: 34px;\r
}\r
\r
body.swipeAllMessages #chat .mes:not(.last_mes) {\r
    padding-bottom: 24px;\r
}\r
\r
#chat .last_mes .mesAvatarWrapper {\r
    padding-bottom: 0;\r
}\r
\r
@media screen and (max-width: 1000px) {\r
    #chat {\r
        padding-left: 4px;\r
        padding-right: 4px;\r
    }\r
\r
    body.bubblechat #chat .mes {\r
        padding-left: 12px;\r
        padding-right: 12px;\r
    }\r
}\r
\r
.mes .ch_name .name_text {\r
    font-weight: 600;\r
    letter-spacing: -0.01em;\r
}\r
\r
.mes .timestamp,\r
.mesIDDisplay,\r
.mes_timer,\r
.tokenCounterDisplay {\r
    font-family: var(--lt-mono);\r
    font-variant-numeric: tabular-nums;\r
    font-size: 0.72em;\r
    color: var(--lt-faint);\r
    opacity: 1;\r
}\r
\r
.avatar img {\r
    box-shadow: 0 0 0 1px var(--lt-hair);\r
}\r
\r
.mes_text,\r
.mes_reasoning {\r
    line-height: var(--lt-line);\r
    font-weight: var(--lt-weight);\r
}\r
\r
.mes_text {\r
    font-size: var(--lt-size);\r
}\r
\r
.mes_text p {\r
    margin: 0 0 var(--lt-para);\r
    line-height: var(--lt-line);\r
    text-wrap: wrap;\r
}\r
\r
.mes_text > p {\r
    text-align: justify;\r
    text-align-last: start;\r
}\r
\r
.mes_text p:last-child {\r
    margin-bottom: 0;\r
}\r
\r
.mes_text a,\r
.mes_reasoning a {\r
    color: var(--lt-accent);\r
    text-decoration-color: var(--lt-accent-line);\r
    text-underline-offset: 2px;\r
}\r
\r
/* 表格：细分隔线 + 柔和表头，替代原生硬黑框 */\r
.mes_text table,\r
.mes_reasoning table {\r
    width: auto;\r
    max-width: 100%;\r
    margin: 0.5em 0 var(--lt-para);\r
    border-collapse: separate;\r
    border-spacing: 0;\r
    border: 1px solid var(--lt-hair);\r
    border-radius: var(--lt-radius-sm);\r
    overflow: hidden;\r
    font-size: 0.92em;\r
}\r
\r
.mes_text th,\r
.mes_text td,\r
.mes_reasoning th,\r
.mes_reasoning td {\r
    border: 0;\r
    border-bottom: 1px solid var(--lt-hair);\r
    border-right: 1px solid var(--lt-hair);\r
    padding: 6px 10px;\r
    text-align: left;\r
}\r
\r
.mes_text th:last-child,\r
.mes_text td:last-child,\r
.mes_reasoning th:last-child,\r
.mes_reasoning td:last-child {\r
    border-right: 0;\r
}\r
\r
.mes_text tr:last-child td,\r
.mes_reasoning tr:last-child td {\r
    border-bottom: 0;\r
}\r
\r
.mes_text th,\r
.mes_reasoning th {\r
    background-color: var(--lt-fill);\r
    font-weight: 600;\r
    color: var(--lt-ink);\r
}\r
\r
.mes_text tbody tr:nth-child(even) td,\r
.mes_reasoning tbody tr:nth-child(even) td {\r
    background-color: color-mix(in srgb, var(--lt-ink) 2.5%, transparent);\r
}\r
\r
.mes_text blockquote {\r
    margin: 0.4em 0 var(--lt-para);\r
    padding: 6px 12px;\r
    border-left: 2px solid var(--lt-accent);\r
    border-radius: 0 var(--lt-radius-sm) var(--lt-radius-sm) 0;\r
    background-color: var(--lt-fill);\r
}\r
\r
.mes_text hr {\r
    border: 0;\r
    border-top: 1px solid var(--lt-hair);\r
}\r
\r
.mes_text mark {\r
    color: inherit;\r
    background-color: var(--lt-accent-soft);\r
    border-radius: 3px;\r
    padding: 0 0.15em;\r
}\r
\r
.mes_text del,\r
.mes_text s {\r
    color: var(--lt-faint);\r
}\r
\r
/* 代码 */\r
.mes_text code:not(pre code) {\r
    font-family: var(--lt-mono);\r
    font-size: 0.86em;\r
    color: inherit;\r
    background-color: var(--lt-fill-2);\r
    border: 0;\r
    border-radius: 5px;\r
    padding: 0.1em 0.35em;\r
}\r
\r
.mes_text pre {\r
    max-height: var(--lt-code-max);\r
    overflow: auto;\r
    background-color: var(--lt-fill);\r
    border: 1px solid var(--lt-hair);\r
    border-radius: var(--lt-radius-sm);\r
    padding: 0;\r
}\r
\r
.mes_text pre code {\r
    font-size: 0.86em;\r
    background-color: transparent !important;\r
    border: 0;\r
}\r
\r
/* 编辑框 */\r
.edit_textarea,\r
.mes_reasoning_details textarea {\r
    color: var(--lt-ink);\r
    background-color: var(--lt-field);\r
    border: 1px solid var(--lt-hair-strong);\r
    border-radius: var(--lt-radius-sm);\r
}\r
\r
/* 思考块 */\r
.mes_reasoning_header {\r
    margin: 2px 0 8px;\r
    padding: 4px 12px;\r
    padding-right: calc(0.7em + 12px);\r
    color: var(--lt-dim);\r
    background-color: var(--lt-fill) !important;\r
    border: 1px solid var(--lt-hair);\r
    border-radius: var(--lt-radius-sm);\r
    font-size: calc(var(--mainFontSize) * 0.82);\r
}\r
\r
.mes_reasoning_header:hover {\r
    background-color: var(--lt-fill-2) !important;\r
}\r
\r
.mes_reasoning {\r
    max-height: var(--lt-think-max);\r
    overflow-y: auto;\r
    margin: 0 0 10px 2px;\r
    padding: 2px 0 2px 12px;\r
    border-left: 2px solid var(--lt-accent-line);\r
    color: var(--lt-dim);\r
    font-size: calc(var(--lt-size) * 0.92);\r
}\r
\r
/* ====== 输入区 ====== */\r
#form_sheld {\r
    margin: 0;\r
    padding: 6px 12px 14px;\r
}\r
\r
#form_sheld > #send_form {\r
    margin: 0 !important;\r
    padding: 8px;\r
    background-color: var(--lt-panel) !important;\r
    -webkit-backdrop-filter: var(--lt-backdrop);\r
    backdrop-filter: var(--lt-backdrop);\r
    border: 1px solid var(--lt-hair) !important;\r
    border-radius: 27px;\r
    box-shadow: var(--lt-composer-shadow) !important;\r
    align-items: flex-end;\r
    transition: border-color 0.18s var(--lt-ease), box-shadow 0.18s var(--lt-ease);\r
}\r
\r
#form_sheld > #send_form[data-composer-draft-wrap] {\r
    border-radius: 24px;\r
}\r
\r
#form_sheld > #send_form:has(#send_textarea:focus-visible) {\r
    outline: none;\r
    border-color: color-mix(in srgb, var(--lt-accent) 42%, var(--lt-hair)) !important;\r
    box-shadow: var(--lt-composer-shadow), 0 0 0 3px color-mix(in srgb, var(--lt-accent) 12%, transparent) !important;\r
}\r
\r
#nonQRFormItems {\r
    min-width: 0;\r
    align-items: flex-end;\r
    column-gap: 6px;\r
}\r
\r
#send_form[data-composer-draft-wrap] > #nonQRFormItems {\r
    row-gap: 8px;\r
    padding-bottom: 0;\r
}\r
\r
#send_textarea {\r
    background: transparent !important;\r
    border: 0 !important;\r
    box-shadow: none !important;\r
    resize: none;\r
    clip-path: none;\r
    min-width: 0;\r
    flex: 1 1 0;\r
    min-height: 36px;\r
    height: auto;\r
    line-height: 22px;\r
    padding: 7px 8px;\r
}\r
\r
#form_sheld.isExecutingCommandsFromChatInput #send_textarea {\r
    clip-path: polygon(0% calc(var(--progDone) * var(--progWidthClip)),\r
            var(--prog) calc(var(--progDone) * var(--progWidthClip)),\r
            var(--prog) var(--progWidthClip),\r
            100% var(--progWidthClip),\r
            100% 100%,\r
            0% 100%);\r
}\r
\r
#send_form[data-composer-draft-wrap] #send_textarea {\r
    min-height: 32px;\r
    padding: 6px 12px 4px;\r
}\r
\r
/* 按钮：小圆钮，悬停有底色 */\r
#leftSendForm,\r
#rightSendForm {\r
    align-items: center;\r
    gap: 4px;\r
    flex-wrap: nowrap;\r
    flex-shrink: 0;\r
    align-self: flex-end;\r
    padding-inline: 0;\r
}\r
\r
#send_form[data-composer-draft-wrap] :is(#leftSendForm, #rightSendForm) {\r
    padding-inline: 0;\r
}\r
\r
#leftSendForm > div,\r
#rightSendForm > div:not(.mes_stop) {\r
    width: 36px;\r
    height: 36px;\r
    border-radius: 50%;\r
    font-size: 16px;\r
    color: var(--lt-dim);\r
    opacity: 1;\r
    filter: none;\r
    transition: background-color 0.16s var(--lt-ease), color 0.16s;\r
}\r
\r
#leftSendForm > div:hover,\r
#rightSendForm > div:not(.mes_stop):hover {\r
    color: var(--lt-ink);\r
    background-color: var(--lt-fill-2);\r
    filter: none;\r
}\r
\r
#send_but {\r
    color: var(--lt-on-accent) !important;\r
    background-color: var(--lt-accent);\r
}\r
\r
#send_but:hover {\r
    background-color: var(--lt-accent) !important;\r
    filter: brightness(1.08) !important;\r
}\r
\r
#send_form #mes_stop {\r
    width: 36px;\r
    height: 36px;\r
    border-radius: 50%;\r
    font-size: 15px;\r
    padding: 0;\r
    align-items: center;\r
    justify-content: center;\r
    text-align: center;\r
    line-height: 1;\r
    color: var(--lt-bad);\r
    background-color: var(--lt-bad-soft);\r
    opacity: 1;\r
}\r
\r
#mes_stop i {\r
    display: flex;\r
    align-items: center;\r
    justify-content: center;\r
    line-height: 1;\r
}\r
\r
/* 图标 */\r
#options_button::before { content: "\\f141"; }          /* 三个点 */\r
#send_but::before { content: "\\f062"; }                /* 向上箭头 */\r
#mes_continue::before { content: "\\f051"; }            /* 继续 */\r
#mes_impersonate::before { content: "\\f303"; }         /* 代写：笔 */\r
#mes_stop i::before {\r
    content: "\\f04d";                                  /* 方块停止 */\r
    display: block;\r
    line-height: 1;\r
    vertical-align: baseline;\r
}\r
\r
#send_textarea::placeholder {\r
    color: var(--lt-faint);\r
    opacity: 1;\r
    text-align: left;\r
}\r
\r
/* 纯色模式下桌面聊天列两侧加 1px 细边收口，延展至悬浮输入区下方 */\r
@media screen and (min-width: 1001px) {\r
    body:not(.movingUI) #sheld {\r
        height: calc(var(--doc-height) - var(--topBarBlockSize));\r
        max-height: calc(var(--doc-height) - var(--topBarBlockSize));\r
    }\r
\r
    #chat,\r
    #form_sheld {\r
        border-left: 1px solid var(--lt-chat-edge);\r
        border-right: 1px solid var(--lt-chat-edge);\r
    }\r
\r
    #form_sheld {\r
        background-color: var(--SmartThemeChatTintColor);\r
    }\r
}\r
\r
/* 手机：输入框离边 8px，按钮触控目标更大，角上按钮与圆角同心 */\r
@media screen and (max-width: 1000px) {\r
    #form_sheld {\r
        padding: 4px 8px max(8px, env(safe-area-inset-bottom, 0px)) !important;\r
    }\r
\r
    #form_sheld > #send_form {\r
        padding: 6px;\r
        border-radius: 28px;\r
    }\r
\r
    #form_sheld > #send_form[data-composer-draft-wrap] {\r
        border-radius: 24px;\r
    }\r
\r
    #send_textarea {\r
        min-height: 40px;\r
        padding: 9px 8px;\r
        line-height: 22px;\r
    }\r
\r
    #send_form[data-composer-draft-wrap] #send_textarea {\r
        min-height: 34px;\r
        padding: 8px 12px 4px;\r
    }\r
\r
    #leftSendForm,\r
    #rightSendForm {\r
        gap: 2px;\r
    }\r
\r
    #leftSendForm > div,\r
    #rightSendForm > div:not(.mes_stop),\r
    #send_form #mes_stop {\r
        width: 40px;\r
        height: 40px;\r
        font-size: 18px;\r
    }\r
}\r
\r
/* 快捷回复 */\r
#qr--bar {\r
    background: transparent !important;\r
    border: 0 !important;\r
    box-shadow: none !important;\r
    padding: 4px 0;\r
}\r
\r
#qr--bar > .qr--buttons .qr--button,\r
#qr--popout > .qr--body > .qr--buttons .qr--button {\r
    color: var(--lt-dim) !important;\r
    background: var(--lt-panel) !important;\r
    border: 1px solid var(--lt-hair) !important;\r
    border-radius: var(--lt-radius-sm) !important;\r
    font-size: 0.86em;\r
    padding: 2px 10px;\r
    text-shadow: none !important;\r
}\r
\r
#qr--bar > .qr--buttons .qr--button:hover,\r
#qr--popout > .qr--body > .qr--buttons .qr--button:hover {\r
    color: var(--lt-accent) !important;\r
    background: var(--lt-accent-soft) !important;\r
    border-color: var(--lt-accent-line) !important;\r
}\r
\r
/* ====== 列表 ====== */\r
/* 预设条目 */\r
.completion_prompt_manager_prompt {\r
    border-radius: var(--lt-radius-sm);\r
    transition: background-color 0.16s var(--lt-ease);\r
}\r
\r
.completion_prompt_manager_prompt:hover {\r
    background-color: var(--lt-fill);\r
}\r
\r
.completion_prompt_manager_prompt:has(.fa-toggle-off) .completion_prompt_manager_prompt_name {\r
    color: var(--lt-faint);\r
}\r
\r
/* 正则 */\r
.regex-script-label {\r
    background-color: var(--lt-fill);\r
    border: 1px solid var(--lt-hair);\r
    border-radius: var(--lt-radius-sm);\r
}\r
\r
.regex-script-label:has(.disable_regex:checked) {\r
    background-color: transparent;\r
    color: var(--lt-faint);\r
}\r
\r
/* 世界书 */\r
.world_entry_form:has(.killSwitch.fa-toggle-on) {\r
    background-color: var(--lt-fill);\r
}\r
\r
.world_entry_form {\r
    border-radius: var(--lt-radius-sm);\r
}\r
\r
/* 聊天记录 */\r
.select_chat_block {\r
    background-color: var(--lt-fill) !important;\r
    border: 1px solid var(--lt-hair) !important;\r
    border-radius: var(--lt-radius-sm) !important;\r
}\r
\r
.select_chat_block[highlight="true"] {\r
    background-color: var(--lt-accent-soft) !important;\r
    border-color: var(--lt-accent-line) !important;\r
}\r
\r
/* 扩展管理 */\r
.extension_block {\r
    background-color: var(--lt-fill);\r
    border: 1px solid var(--lt-hair);\r
    border-radius: var(--lt-radius-sm);\r
}\r
\r
.extension_block:has(.extension_disabled) {\r
    background-color: transparent;\r
}\r
\r
/* 用户设定 */\r
.avatar-container {\r
    border-radius: var(--lt-radius-sm);\r
}\r
\r
.avatar-container.selected {\r
    background-color: var(--lt-accent-soft) !important;\r
    border-color: var(--lt-accent-line) !important;\r
}\r
\r
/* 角色列表 */\r
.character_select,\r
.group_select,\r
.bogus_folder_select {\r
    border-radius: var(--lt-radius-sm);\r
    transition: background-color 0.16s var(--lt-ease);\r
}\r
\r
.character_select:hover,\r
.group_select:hover,\r
.bogus_folder_select:hover {\r
    background-color: var(--lt-fill-2);\r
}\r
\r
.character_select.is_fav .ch_name {\r
    color: var(--lt-accent);\r
}\r
\r
.recentChat {\r
    border-radius: var(--lt-radius-sm) !important;\r
}\r
\r
/* 收藏角色一行横向滚动 */\r
#HotSwapWrapper {\r
    overflow: hidden;\r
}\r
\r
#HotSwapWrapper > div {\r
    overflow: auto hidden;\r
    flex-wrap: nowrap;\r
}\r
\r
/* Select2 下拉框与世界书多选标签：统一浅/深色边框、底色与磨砂，去掉原生硬黑阴影 */\r
.select2-dropdown {\r
    background-color: var(--lt-panel) !important;\r
    border: 1px solid var(--lt-hair) !important;\r
    border-radius: var(--lt-radius-sm) !important;\r
    box-shadow: var(--lt-shadow-lg) !important;\r
    -webkit-backdrop-filter: var(--lt-backdrop) !important;\r
    backdrop-filter: var(--lt-backdrop) !important;\r
    color: var(--lt-ink) !important;\r
}\r
\r
.select2-container--default .select2-selection--single,\r
.select2-container--default .select2-selection--multiple {\r
    background-color: var(--lt-field) !important;\r
    border: 1px solid var(--lt-hair) !important;\r
    border-radius: var(--lt-radius-sm) !important;\r
    color: var(--lt-ink) !important;\r
}\r
\r
.select2-container--default .select2-results__option--highlighted[aria-selected],\r
.select2-container--default .select2-results__option--highlighted.select2-results__option--selectable {\r
    background-color: var(--lt-accent-soft) !important;\r
    color: var(--lt-accent) !important;\r
}\r
\r
.select2-container--default .select2-results__option[aria-selected="true"] {\r
    background-color: var(--lt-fill-2) !important;\r
    color: var(--lt-ink) !important;\r
}\r
\r
.select2-container--default .select2-selection--multiple .select2-selection__choice {\r
    color: var(--lt-accent);\r
    background-color: var(--lt-accent-soft);\r
    border: 0;\r
    border-radius: 6px;\r
}\r
\r
.select2-container--default .select2-selection--multiple .select2-selection__choice__display,\r
.select2-container--default .select2-selection--multiple .select2-selection__choice__remove {\r
    color: inherit !important;\r
}\r
\r
/* 提示（随夜空 / 晨雾 / 墨玉 / 素笺四套配色统一质感与语义强调色） */\r
#toast-container > .toast {\r
    --toast-accent: var(--lt-accent);\r
    --luker-toast-icon-color: var(--toast-accent);\r
    --luker-toast-icon-opacity: 1;\r
    --luker-toast-progress-color: var(--toast-accent);\r
    --luker-toast-progress-opacity: 0.72;\r
    border-radius: var(--lt-radius);\r
    border: 1px solid color-mix(in srgb, var(--toast-accent) 34%, var(--lt-hair-strong));\r
    border-left: 3px solid var(--toast-accent);\r
    box-shadow: inset 0 1px 0 var(--lt-glass-hi), var(--lt-shadow-lg);\r
    -webkit-backdrop-filter: var(--lt-backdrop-mobile);\r
    backdrop-filter: var(--lt-backdrop-mobile);\r
}\r
\r
#toast-container > .toast.rtl {\r
    border-left: 1px solid color-mix(in srgb, var(--toast-accent) 34%, var(--lt-hair-strong));\r
    border-right: 3px solid var(--toast-accent);\r
}\r
\r
#toast-container > .toast.toast-info { --toast-accent: var(--lt-accent); }\r
#toast-container > .toast.toast-success { --toast-accent: var(--lt-good); }\r
#toast-container > .toast.toast-warning { --toast-accent: #d99026; }\r
#toast-container > .toast.toast-error { --toast-accent: var(--lt-bad); }\r
\r
#toast-container > .toast:not([style*="background-color"]) {\r
    background-color: var(--lt-surface);\r
    background-color: color-mix(in srgb, var(--toast-accent) 9%, rgb(from var(--lt-surface) r g b / 1));\r
    color: var(--lt-ink);\r
}\r
\r
#toast-container > .toast[style*="background-color"] {\r
    color: #ffffff;\r
    --luker-toast-icon-color: currentColor;\r
    --luker-toast-icon-opacity: 0.92;\r
    --luker-toast-progress-color: currentColor;\r
    --luker-toast-progress-opacity: 0.45;\r
}\r
\r
#toast-container > .toast.luker-toast-minimized {\r
    border-radius: var(--luker-toast-capsule-radius);\r
    border: 1.5px solid color-mix(in srgb, var(--toast-accent) 55%, var(--lt-hair-strong));\r
    box-shadow: inset 0 1px 0 var(--lt-glass-hi), var(--lt-shadow);\r
}\r
\r
#toast-container > .toast.luker-toast-minimized:not([style*="background-color"]) {\r
    background-color: var(--lt-surface);\r
    background-color: color-mix(in srgb, var(--toast-accent) 13%, rgb(from var(--lt-surface) r g b / 1));\r
}\r
\r
#toast-container > .toast.luker-toast-dragging {\r
    box-shadow: inset 0 1px 0 var(--lt-glass-hi), var(--lt-shadow-lg), 0 0 0 1px color-mix(in srgb, var(--toast-accent) 55%, transparent);\r
}\r
\r
#toast-container .luker-toast-stack-badge {\r
    border-color: var(--lt-hair-strong);\r
    background-color: var(--lt-surface);\r
    background-color: rgb(from var(--lt-surface) r g b / 1);\r
    color: var(--lt-ink);\r
    box-shadow: var(--lt-shadow);\r
}\r
\r
#toast-container .luker-toast-stack-badge[data-highest-severity="error"] {\r
    border-color: color-mix(in srgb, var(--lt-bad) 76%, transparent);\r
    background-color: color-mix(in srgb, var(--lt-bad) 14%, rgb(from var(--lt-surface) r g b / 1));\r
}\r
\r
#toast-container .luker-toast-stack-badge[data-highest-severity="warning"] {\r
    border-color: color-mix(in srgb, #d99026 76%, transparent);\r
    background-color: color-mix(in srgb, #d99026 14%, rgb(from var(--lt-surface) r g b / 1));\r
}\r
\r
#toast-container .luker-toast-stack-dot[data-toast-type="info"] { background-color: var(--lt-accent); }\r
#toast-container .luker-toast-stack-dot[data-toast-type="success"] { background-color: var(--lt-good); }\r
#toast-container .luker-toast-stack-dot[data-toast-type="warning"] { background-color: #d99026; }\r
#toast-container .luker-toast-stack-dot[data-toast-type="error"] { background-color: var(--lt-bad); }\r
\r
#toast-container .luker-toast-stack-badge:hover,\r
#toast-container .luker-toast-stack-badge:focus-visible {\r
    border-color: var(--lt-accent);\r
}\r
\r
body.no-blur #toast-container > .toast {\r
    -webkit-backdrop-filter: none;\r
    backdrop-filter: none;\r
}\r
\r
/* 删除模式：选中的消息标红 */\r
#chat .mes.selected {\r
    background-color: var(--lt-bad-soft) !important;\r
    border-color: color-mix(in srgb, var(--lt-bad) 55%, transparent) !important;\r
    box-shadow: inset 0 0 0 1px color-mix(in srgb, var(--lt-bad) 55%, transparent) !important;\r
}\r
\r
#chat .mes .del_checkbox:checked {\r
    background-color: var(--lt-bad);\r
}\r
\r
/* ====== 性能兜底：尊重禁用模糊，并在移动端降级全屏抽屉模糊 ====== */\r
body.no-blur #top-bar,\r
body.no-blur #send_form,\r
body.no-blur .drawer-content,\r
body.no-blur #character_popup,\r
body.no-blur #dialogue_popup,\r
body.no-blur dialog.popup::before,\r
body.no-blur #select_chat_popup,\r
body.no-blur #options,\r
body.no-blur #extensionsMenu,\r
body.no-blur #character_context_menu,\r
body.no-blur .list-group,\r
body.no-blur #qr--popout,\r
body.no-blur dialog::backdrop,\r
body.no-blur .popup[open]::backdrop,\r
body.no-blur #shadow_select_chat_popup {\r
    -webkit-backdrop-filter: none !important;\r
    backdrop-filter: none !important;\r
}\r
\r
@media screen and (max-width: 1000px) {\r
    /* 手机端大面积抽屉/弹窗几乎全屏，关闭 backdrop-filter 避免 WebView 每帧重算整屏模糊，并用 contain 隔离布局重排 */\r
    .drawer-content,\r
    #character_popup,\r
    #dialogue_popup,\r
    #select_chat_popup {\r
        -webkit-backdrop-filter: none !important;\r
        backdrop-filter: none !important;\r
        background-color: color-mix(in srgb, var(--lt-surface) 94%, transparent) !important;\r
        box-shadow: 0 8px 24px rgba(0, 0, 0, 0.28) !important;\r
        contain: layout style;\r
    }\r
\r
    /* Do not set contain:layout on dialog.popup so position:fixed #toast-container\r
     * descendants stay viewport-anchored when reparented into open modal dialogs. */\r
    dialog.popup:not(.transparent_dialogue_popup):not(:has(#loader)) {\r
        box-shadow: 0 8px 24px rgba(0, 0, 0, 0.28) !important;\r
    }\r
\r
    dialog.popup:not(.transparent_dialogue_popup):not(:has(#loader))::before {\r
        -webkit-backdrop-filter: none !important;\r
        backdrop-filter: none !important;\r
        background-color: color-mix(in srgb, var(--lt-surface) 94%, transparent) !important;\r
    }\r
\r
    dialog::backdrop,\r
    .popup[open]::backdrop,\r
    #shadow_select_chat_popup {\r
        -webkit-backdrop-filter: none !important;\r
        backdrop-filter: none !important;\r
    }\r
\r
    /* 小面积浮层/顶栏/输入栏在移动端使用轻量模糊（纯色模式为 none，磨砂模式为 8px 且无 saturate） */\r
    #top-bar,\r
    #send_form,\r
    #options,\r
    #extensionsMenu,\r
    #character_context_menu,\r
    .list-group,\r
    #qr--popout {\r
        -webkit-backdrop-filter: var(--lt-backdrop-mobile) !important;\r
        backdrop-filter: var(--lt-backdrop-mobile) !important;\r
    }\r
}\r
\r
/* ====== 磨砂背景（仅在夜空 / 晨雾配色下启用） ====== */\r
:root {\r
    --lt-scene-display: none;\r
    --lt-glass-hi: transparent;\r
    --lt-scene-base: transparent;\r
    --lt-blob-1: transparent;\r
    --lt-blob-2: transparent;\r
    --lt-blob-3: transparent;\r
    --lt-blob-4: transparent;\r
    /* 气泡不透明度 */\r
    --lt-bubble: 100%;\r
}\r
\r
body::before {\r
    content: "";\r
    display: var(--lt-scene-display);\r
    position: fixed;\r
    inset: 0;\r
    z-index: -2;\r
    pointer-events: none;\r
    contain: strict;\r
    transform: translateZ(0);\r
    background-color: var(--lt-scene-base);\r
    background-image:\r
        radial-gradient(38% 34% at 14% 18%, var(--lt-blob-1), transparent 70%),\r
        radial-gradient(34% 32% at 86% 12%, var(--lt-blob-2), transparent 70%),\r
        radial-gradient(36% 36% at 78% 86%, var(--lt-blob-3), transparent 70%),\r
        radial-gradient(30% 30% at 20% 88%, var(--lt-blob-4), transparent 70%);\r
}\r
\r
/* 省显卡：关闭 Luker 自带的整块聊天区模糊，避免每帧重算整屏 */\r
#chat {\r
    -webkit-backdrop-filter: none !important;\r
    backdrop-filter: none !important;\r
}\r
\r
/* 顶部细高光边（仅磨砂模式非透明，0 模糊开销） */\r
.drawer-content,\r
#options,\r
#extensionsMenu {\r
    box-shadow: inset 0 1px 0 var(--lt-glass-hi), var(--lt-shadow-lg) !important;\r
}\r
\r
#top-bar {\r
    box-shadow: inset 0 1px 0 var(--lt-glass-hi) !important;\r
}\r
\r
/* 气泡透明度在这里统一控制，主题颜色本身保持不透明以免卡片混色后文字变淡 */\r
body.bubblechat #chat .mes {\r
    background-color: color-mix(in srgb, var(--SmartThemeBotMesBlurTintColor) var(--lt-bubble), transparent);\r
}\r
\r
body.bubblechat #chat .mes[is_user="true"] {\r
    background-color: color-mix(in srgb, var(--SmartThemeUserMesBlurTintColor) var(--lt-bubble), transparent);\r
}\r
\r
/* ====== 配色（由主题 palettes 字段声明，通过 html[data-theme-palette] 切换） ====== */\r
\r
/* 0 夜空 */\r
:root {\r
    color-scheme: dark;\r
    --blurStrength: 8 !important;\r
    --lt-accent: #4aa3ff;\r
    --lt-on-accent: #ffffff;\r
    --lt-scene-display: block;\r
    --lt-bubble: 66%;\r
    --lt-glass-hi: rgba(255, 255, 255, 0.12);\r
    --lt-bubble-hi: rgba(255, 255, 255, 0.08);\r
    --lt-bubble-border: rgba(255, 255, 255, 0.09);\r
    --lt-chat-edge: transparent;\r
    --lt-scene-base: #07090f;\r
    --lt-theme-color: #07090f;\r
    --lt-panel: color-mix(in srgb, var(--lt-surface) 64%, transparent);\r
    --lt-backdrop: blur(16px) saturate(140%);\r
    --lt-backdrop-mobile: blur(8px);\r
    --lt-blob-1: color-mix(in srgb, #1e4fb8 52%, transparent);\r
    --lt-blob-2: color-mix(in srgb, #5a2fa8 50%, transparent);\r
    --lt-blob-3: color-mix(in srgb, #0f6b5f 52%, transparent);\r
    --lt-blob-4: color-mix(in srgb, #7a3d1e 45%, transparent);\r
}\r
\r
/* 1 晨雾 */\r
:root[data-theme-palette="mist"] {\r
    color-scheme: light;\r
    --SmartThemeBodyColor: rgba(30, 41, 59, 1) !important;\r
    --SmartThemeEmColor: rgba(100, 116, 139, 1) !important;\r
    --SmartThemeUnderlineColor: rgba(109, 92, 198, 1) !important;\r
    --SmartThemeQuoteColor: rgba(42, 122, 123, 1) !important;\r
    --SmartThemeBlurTintColor: rgba(255, 255, 255, 1) !important;\r
    --SmartThemeChatTintColor: rgba(255, 255, 255, 0) !important;\r
    --SmartThemeUserMesBlurTintColor: rgba(224, 236, 250, 1) !important;\r
    --SmartThemeBotMesBlurTintColor: rgba(255, 255, 255, 1) !important;\r
    --SmartThemeShadowColor: rgba(24, 38, 66, 0.16) !important;\r
    --SmartThemeBorderColor: rgba(28, 42, 68, 0.09) !important;\r
    --blurStrength: 8 !important;\r
    --lt-accent: #2b7de9;\r
    --lt-on-accent: #ffffff;\r
    --lt-scene-display: block;\r
    --lt-bubble: 74%;\r
    --lt-glass-hi: rgba(255, 255, 255, 0.92);\r
    --lt-bubble-hi: rgba(255, 255, 255, 0.9);\r
    --lt-bubble-border: rgba(255, 255, 255, 0.78);\r
    --lt-chat-edge: transparent;\r
    --lt-scene-base: #e8ecf3;\r
    --lt-theme-color: #e8ecf3;\r
    --lt-panel: color-mix(in srgb, var(--lt-surface) 62%, transparent);\r
    --lt-backdrop: blur(16px) saturate(140%);\r
    --lt-backdrop-mobile: blur(8px);\r
    --lt-blob-1: color-mix(in srgb, #9ec0f2 44%, transparent);\r
    --lt-blob-2: color-mix(in srgb, #c6c0eb 40%, transparent);\r
    --lt-blob-3: color-mix(in srgb, #9dd6cf 42%, transparent);\r
    --lt-blob-4: color-mix(in srgb, #bfd4ee 36%, transparent);\r
}\r
\r
/* 2 墨玉 */\r
:root[data-theme-palette="ink"] {\r
    color-scheme: dark;\r
    --SmartThemeBodyColor: rgba(228, 233, 242, 1) !important;\r
    --SmartThemeEmColor: rgba(143, 155, 176, 1) !important;\r
    --SmartThemeUnderlineColor: rgba(212, 184, 138, 1) !important;\r
    --SmartThemeQuoteColor: rgba(134, 178, 177, 1) !important;\r
    --SmartThemeBlurTintColor: rgba(22, 26, 35, 1) !important;\r
    --SmartThemeChatTintColor: rgba(15, 18, 25, 1) !important;\r
    --SmartThemeUserMesBlurTintColor: rgba(31, 41, 59, 1) !important;\r
    --SmartThemeBotMesBlurTintColor: rgba(25, 30, 40, 1) !important;\r
    --SmartThemeShadowColor: rgba(0, 0, 0, 0.5) !important;\r
    --SmartThemeBorderColor: rgba(255, 255, 255, 0.075) !important;\r
    --blurStrength: 0 !important;\r
    --lt-accent: #68b8b0;\r
    --lt-on-accent: #09211f;\r
    --lt-scene-display: none;\r
    --lt-bubble: 100%;\r
    --lt-glass-hi: transparent;\r
    --lt-bubble-hi: transparent;\r
    --lt-bubble-border: var(--lt-hair);\r
    --lt-chat-edge: var(--lt-hair);\r
    --lt-theme-color: #0f1219;\r
    --lt-panel: var(--lt-surface);\r
    --lt-backdrop: none;\r
    --lt-backdrop-mobile: none;\r
}\r
\r
/* 3 素笺 */\r
:root[data-theme-palette="paper"] {\r
    color-scheme: light;\r
    --SmartThemeBodyColor: rgba(45, 41, 38, 1) !important;\r
    --SmartThemeEmColor: rgba(122, 114, 105, 1) !important;\r
    --SmartThemeUnderlineColor: rgba(104, 128, 108, 1) !important;\r
    --SmartThemeQuoteColor: rgba(56, 114, 106, 1) !important;\r
    --SmartThemeBlurTintColor: rgba(248, 246, 241, 1) !important;\r
    --SmartThemeChatTintColor: rgba(239, 236, 229, 1) !important;\r
    --SmartThemeUserMesBlurTintColor: rgba(229, 235, 232, 1) !important;\r
    --SmartThemeBotMesBlurTintColor: rgba(252, 251, 248, 1) !important;\r
    --SmartThemeShadowColor: rgba(55, 48, 40, 0.14) !important;\r
    --SmartThemeBorderColor: rgba(55, 48, 40, 0.085) !important;\r
    --blurStrength: 0 !important;\r
    --lt-accent: var(--SmartThemeQuoteColor);\r
    --lt-on-accent: #ffffff;\r
    --lt-scene-display: none;\r
    --lt-bubble: 100%;\r
    --lt-glass-hi: transparent;\r
    --lt-bubble-hi: transparent;\r
    --lt-bubble-border: var(--lt-hair);\r
    --lt-chat-edge: var(--lt-hair);\r
    --lt-theme-color: #efece5;\r
    --lt-panel: var(--lt-surface);\r
    --lt-backdrop: none;\r
    --lt-backdrop-mobile: none;\r
}\r
`;export{r as default};
