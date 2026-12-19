import { describe, expect, it } from 'vitest';
import {
  activeAvatarMode,
  avatarForTheme,
  bodyInsets,
  bodyPresets,
  buildBigAvatarCss,
  buildExternalAvatarAssistCss,
  buildTypographyCss,
  typographyForLayout,
  updateLayoutTypography,
  resetLayoutTypography,
  classifyAvatarFrameMismatch,
  DEFAULT_BIG_AVATAR,
  DEFAULT_TYPOGRAPHY,
  detectExternalBigAvatarHints,
  encodeCssAssetUrl,
  generateHarmonyPalette,
  INSTANT_SLICED_FONTS,
  normalizeBigAvatarConfig,
  parseReadingValue,
  resolveHighResAvatarUrl,
  scanCssDecorTexts,
  scanCssImages,
  TEXT_STYLE_RECIPES,
} from './themeCssScan';

describe('small portrait selection', () => {
  it('starts with the current style and remembers a separate small style', () => {
    const first = normalizeBigAvatarConfig({ mode: 'letter', alwaysSmall: true });
    expect(activeAvatarMode(first)).toBe('letter');
    const saved = normalizeBigAvatarConfig({...first, smallMode:'polaroid'});
    expect(activeAvatarMode(saved)).toBe('polaroid');
    const normal = normalizeBigAvatarConfig({...saved, alwaysSmall:false});
    expect(activeAvatarMode(normal)).toBe('letter');
    expect(activeAvatarMode({...normal, mode:'poster', alwaysSmall:true})).toBe('polaroid');
    expect(activeAvatarMode({...saved, smallMode:'off'})).toBe('off');
  });

  it('uses the Fufu photo only for an unchosen small style, without persisting the default', () => {
    const cfg=normalizeBigAvatarConfig({mode:'letter',alwaysSmall:true});
    expect(avatarForTheme(cfg,'fufu')).toMatchObject({mode:'top-left',paperPortrait:'fufu'});
    expect(avatarForTheme(cfg,'')).toMatchObject({mode:'letter',paperPortrait:undefined});
    expect(avatarForTheme({...cfg,alwaysSmall:false},'fufu').mode).toBe('letter');
    expect(normalizeBigAvatarConfig(JSON.parse(JSON.stringify(cfg))).smallMode).toBeUndefined();
  });

  it.each(['off','letter','top-left','polaroid'] as const)('respects a saved %s selection on returning to Fufu', smallMode => {
    const saved=normalizeBigAvatarConfig({mode:'letter',alwaysSmall:false,smallMode});
    const on=normalizeBigAvatarConfig({...saved,alwaysSmall:true});
    expect(avatarForTheme(on,'fufu')).toMatchObject({mode:smallMode,paperPortrait:undefined});
  });

  it('keeps the Fufu override out of other themes and leaves the original style intact', () => {
    const saved=normalizeBigAvatarConfig(JSON.parse('{"mode":"letter","smallMode":"issue","fufuPortrait":"photo"}'));
    expect(saved.paperPortrait).toBe('fufu');
    expect(avatarForTheme(saved,'another').paperPortrait).toBeUndefined();
    expect(avatarForTheme(saved,'fufu')).toMatchObject({mode:'top-left',alwaysSmall:true,paperPortrait:'fufu'});
    expect(avatarForTheme(saved,'')).toMatchObject({mode:'letter',alwaysSmall:false,paperPortrait:undefined});
    expect(avatarForTheme({...saved,alwaysSmall:true},'').mode).toBe('issue');
    expect(normalizeBigAvatarConfig(JSON.parse('{"fufuPortrait":"other"}')).paperPortrait).toBeUndefined();
  });


  it('accepts a new theme portrait without bundling its decoration', () => {
    const saved=normalizeBigAvatarConfig({mode:'letter',paperPortrait:'lighthouse'});
    const view=avatarForTheme(saved,'lighthouse');
    expect(view).toMatchObject({mode:'top-left',alwaysSmall:true,paperPortrait:'lighthouse'});
    expect(avatarForTheme(saved,'harbour').mode).toBe('letter');
    expect(buildBigAvatarCss(view,false,view.paperPortrait)).not.toContain('--fv-');
  });

  it('discards invalid small styles from imported settings', () => {
    const cfg = normalizeBigAvatarConfig(JSON.parse('{"alwaysSmall":true,"mode":"vinyl","smallMode":"unknown"}'));
    expect(activeAvatarMode(cfg)).toBe('vinyl');
  });
});

describe('layout typography', () => {
  const legacy = { ...DEFAULT_TYPOGRAPHY, fontSize: 16, menuFontSize: 17.5 };
  it.each([true, false])('keeps both sizes from a legacy record on the other layout (compact=%s)', compact => {
    const changed = updateLayoutTypography(legacy, { fontSize: 22, lineHeight: 2 }, compact);
    expect(typographyForLayout(changed, !compact)).toMatchObject({fontSize: 16, menuFontSize: 17.5, lineHeight: 2});
    const both = updateLayoutTypography(changed, { menuFontSize: 0 }, !compact);
    expect(typographyForLayout(both, compact)).toMatchObject({fontSize: 22, menuFontSize: 17.5});
    expect(typographyForLayout(both, !compact)).toMatchObject({fontSize: 16, menuFontSize: 0});
    const reset = resetLayoutTypography(both, !compact);
    expect(typographyForLayout(reset, !compact)).toMatchObject({fontSize: 0, menuFontSize: 0});
    expect(typographyForLayout(reset, compact)).toMatchObject({fontSize: 22, menuFontSize: 17.5, lineHeight: 0});
  });
});

describe('themeCssScan utilities', () => {
  it('scans theme background images while skipping @font-face urls and extracts :root CSS variable labels', () => {
    const css = `
      @font-face { font-family: "MyFont"; src: url("https://cdn.example.com/font.woff2"); }
      :root {
        --custom-bg-url: url("https://img.example.com/root-wall.jpg");
        --deco-slot: url("https://img.example.com/var-only.png");
      }
      #chat { background-image: url("https://img.example.com/paper.webp"); }
      .mes_block::after { background: url('https://img.example.com/stamp.png'); }
    `;
    const imgs = scanCssImages(css);
    expect(imgs.map((x) => x.url)).toEqual([
      'https://img.example.com/root-wall.jpg',
      'https://img.example.com/var-only.png',
      'https://img.example.com/paper.webp',
      'https://img.example.com/stamp.png',
    ]);
    expect(imgs[0]).toMatchObject({ selector: ':root', propName: '--custom-bg-url', label: '全局背景层' });
    expect(imgs[1]).toMatchObject({ selector: ':root', propName: '--deco-slot', label: '主题变量插图' });
  });

  it('encodes relative ST background asset paths safely for CSS url(...) without double-encoding', () => {
    expect(encodeCssAssetUrl('backgrounds/cozy room (night).jpg')).toBe('backgrounds/cozy%20room%20%28night%29.jpg');
    expect(encodeCssAssetUrl('backgrounds/cozy%20room%20%28night%29.jpg')).toBe('backgrounds/cozy%20room%20%28night%29.jpg');
    expect(encodeCssAssetUrl("user/images/月色/书房'1.png?t=99")).toBe('user/images/%E6%9C%88%E8%89%B2/%E4%B9%A6%E6%88%BF%271.png?t=99');
    expect(encodeCssAssetUrl('blob:https://example.com/1234')).toBe('blob:https://example.com/1234');
    expect(encodeCssAssetUrl('data:image/png;base64,AAAA')).toBe('data:image/png;base64,AAAA');
  });

  it('scans decorative CSS content strings while ignoring FontAwesome PUA codepoints', () => {
    const css = `
      .icon::before { content: "\\f007"; }
      #chat::before { content: "Moonlight Study · 月色书房"; }
      .empty::after { content: ""; }
    `;
    const texts = scanCssDecorTexts(css);
    expect(texts).toHaveLength(1);
    expect(texts[0].origText).toBe('Moonlight Study · 月色书房');
  });

  it('generates light and dark harmony palettes and builds typography CSS', () => {
    const light = generateHarmonyPalette('#5b8def', 'light');
    const dark = generateHarmonyPalette('#5b8def', 'dark');
    expect(light.blurTint).toMatch(/^#[0-9a-f]{6}$/);
    expect(dark.mainText).toMatch(/^#[0-9a-f]{6}$/);

    const css = buildTypographyCss({
      ...DEFAULT_TYPOGRAPHY,
      fontSize: 16,
      lineHeight: 1.85,
      paraGap: 0.8,
      letterSpacing: 0.5,
      fontFamily: 'LXGW WenKai',
      quoteDeco: 'marker',
      emDeco: 'wavy',
      firstLineIndent: true,
      justifyText: true,
      uprightItalics: true,
      customQuoteColor: '#f0b86e',
      customEmColor: '#a8b8d0',
    });
    expect(css).toContain('font-size: 16px !important;');
    expect(css).toContain('line-height: 1.85 !important;');
    expect(css).toContain('--stn-chat-family: "LXGW WenKai"');
    expect(css).not.toContain('--stn-ui-family');
    expect(buildTypographyCss({...DEFAULT_TYPOGRAPHY,scope:'all',fontFamily:'Fufu Test'})).toContain('--stn-ui-family: "Fufu Test"');
    expect(buildTypographyCss(DEFAULT_TYPOGRAPHY)).not.toContain('--stn-chat-family');
    expect(css).toContain('.stm-br-indent');
    expect(css).toContain('text-align: justify !important;');
    expect(css).toContain('font-style: normal !important;');
    expect(TEXT_STYLE_RECIPES.length).toBeGreaterThanOrEqual(8);
    expect(INSTANT_SLICED_FONTS.length).toBeGreaterThanOrEqual(3);
  });

  it('accepts decimal reading values beyond the old sliders and clears each setting independently', () => {
    expect(parseReadingValue('fontSize','３２．２５')).toBe(32.25);
    expect(parseReadingValue('lineHeight','2,75')).toBe(2.75);
    expect(parseReadingValue('letterSpacing','−.25')).toBe(-0.25);
    expect(parseReadingValue('paraGap','0')).toBe(0);
    expect(parseReadingValue('paraGap',' ')).toBe(-1);
    expect(parseReadingValue('letterSpacing','')).toBe(-99);
    for(const bad of ['abc','Infinity','1e3','30px','-1','100','1.2.3'])expect(parseReadingValue('fontSize',bad)).toBeUndefined();
    expect(buildTypographyCss({...DEFAULT_TYPOGRAPHY,lineHeight:1.05})).toContain('line-height: 1.05 !important');
  });

  it('keeps legacy theme spacing until the user chooses body margins, including zero', () => {
    expect(bodyInsets(DEFAULT_TYPOGRAPHY)).toBeNull();
    expect(buildTypographyCss(DEFAULT_TYPOGRAPHY)).not.toContain('stnReading');
    for (const {left,right} of bodyPresets) {
      const cfg={...DEFAULT_TYPOGRAPHY, bodyLeft:left, bodyRight:right};
      expect(bodyInsets(cfg)).toEqual({left,right});
      const css=buildTypographyCss(cfg);
      expect(css).toContain('padding-left: calc('+left+'%');
      expect(css).toContain('padding-right: calc('+right+'%');
      expect(css).not.toContain('text-align:');
      expect(css).toContain('.TH-streaming');
      expect(css).not.toContain('#send_textarea');
    }
    for (const n of [-1,25.5,Infinity,NaN,undefined]) {
      expect(bodyInsets({...DEFAULT_TYPOGRAPHY,bodyLeft:0,bodyRight:n})).toBeNull();
    }
  });

  it('keeps alignment independent, including previous two-sided justification settings', () => {
    for(const bodyAlign of ['left','center','right'] as const){
      const css=buildTypographyCss({...DEFAULT_TYPOGRAPHY,bodyAlign});
      expect(css).toContain('text-align: '+bodyAlign+' !important');
      expect(css).not.toContain('padding-left');
    }
    const centered=buildTypographyCss({...DEFAULT_TYPOGRAPHY,bodyAlign:'center',firstLineIndent:true});
    expect(centered).not.toContain('text-indent: 2em');
    expect(centered).toContain('text-indent: 0');
    expect(buildTypographyCss({...DEFAULT_TYPOGRAPHY,justifyText:true})).toContain('text-align: justify !important');
  });

  it('shares the reading size with folds but allows an independent paper menu size', () => {
    const body=buildTypographyCss({...DEFAULT_TYPOGRAPHY,fontSize:16.5});
    expect(body).toContain('--stn-reading-size: 16.5px;');
    expect(body).not.toContain('--stn-menu-size');
    expect(body).toContain('.mes_reasoning_details, .custom-stn-think');
    const menu=buildTypographyCss({...DEFAULT_TYPOGRAPHY,menuFontSize:20});
    expect(menu).toContain('html[data-stn-template="paper"] { --stn-menu-size: 20px; }');
    expect(menu).not.toContain('#chat');
    expect(parseReadingValue('menuFontSize','')).toBe(0);
    expect(parseReadingValue('menuFontSize','24.1')).toBeUndefined();
    expect(parseReadingValue('menuFontSize','32', false)).toBe(32);
    expect(parseReadingValue('menuFontSize','32.1', false)).toBeUndefined();
    expect(parseReadingValue('menuFontSize','32', true)).toBeUndefined();
  });

  it('shares only explicit reading settings with the paper theme and streaming copy', () => {
    const css = buildTypographyCss({ ...DEFAULT_TYPOGRAPHY, fontSize: 21.5, lineHeight: 1.9 });
    expect(css).toContain('--stn-chat-font-size: 21.5px !important;');
    expect(css).toContain('--stn-chat-line-height: 1.9 !important;');
    expect(css).toContain('.TH-streaming > div');
    expect(css).not.toContain('--stn-chat-letter-spacing');
    expect(css).not.toContain('font-weight');
    const bold = buildTypographyCss({ ...DEFAULT_TYPOGRAPHY, boldBody: true });
    expect(bold).toContain('--stn-chat-font-weight: 700 !important;');
    expect(bold).toContain('.TH-streaming');
    expect(bold).not.toContain('font-size');
    expect(buildTypographyCss(DEFAULT_TYPOGRAPHY)).not.toContain('--stn-chat-');
  });

  it('upgrades SillyTavern compressed avatar and persona thumbnails to original high-res URLs', () => {
    expect(resolveHighResAvatarUrl('/thumbnail?type=avatar&file=%E8%8B%8F%E6%99%9A.png')).toBe('/characters/%E8%8B%8F%E6%99%9A.png');
    expect(resolveHighResAvatarUrl('/thumbnail?type=persona&file=user-1.png&t=12345')).toBe('/User Avatars/user-1.png?t=12345');
    expect(resolveHighResAvatarUrl('/st/thumbnail?type=avatar&file=card%20a.webp')).toBe('/st/characters/card%20a.webp');
    expect(resolveHighResAvatarUrl('/characters/already-original.png')).toBeNull();
    expect(resolveHighResAvatarUrl('/thumbnail?type=bg&file=room.jpg')).toBeNull();
  });

  it('builds CSS for all 5 big-avatar modes including 3-strip magazine poster and clamps config bounds', () => {
    expect(buildBigAvatarCss(DEFAULT_BIG_AVATAR)).toBe('');

    const posterCss = buildBigAvatarCss({
      ...DEFAULT_BIG_AVATAR,
      mode: 'poster',
      posterHeight: 400,
      posterTitle: 'Tavern.',
      posterTitleOpacity: 38,
      focusY: 18,
    });
    expect(posterCss).toContain('object-position: 50% 18% !important;');
    expect(posterCss).toContain('mask-size: 28.5% 62%, 37% 100%, 28.5% 58%');
    expect(posterCss).toContain('content: "Tavern."');
    expect(posterCss).toContain('top: 74% !important;');
    expect(posterCss).toContain('rgba(255, 255, 255, 0.38)');

    const sideCss = buildBigAvatarCss({
      ...DEFAULT_BIG_AVATAR,
      mode: 'side-portrait',
      watermarkOpacity: 12,
      cardFrame: true,
    });
    expect(sideCss).toContain('display: flow-root !important;');
    expect(sideCss).toContain('float: left !important;');
    expect(sideCss).toContain('.for_checkbox { display: none !important; }');
    expect(sideCss).toContain('mask-composite: intersect !important;');
    expect(sideCss).not.toContain('box-shadow: inset 0 1px 0');
    expect(sideCss).toContain('background-image: var(--stm-mes-avatar)');
    expect(sideCss).toContain('opacity: 0.120 !important;');

    for (const mode of ['top-center', 'top-left', 'banner', 'side-portrait', 'polaroid'] as const) {
      const css = buildBigAvatarCss({ ...DEFAULT_BIG_AVATAR, mode });
      expect(css).toContain(':not(.smallSysMes):not([type]:not([type=""]))');
      expect(css).not.toContain(':not([is_system="true"])');
      expect(css).toContain('flex: 0 0 auto !important;');
      expect(css).toContain('touch-action: pan-y !important;');
      expect(css).toContain('overflow: visible !important; overflow-x: visible !important; overflow-y: visible !important;');
      expect(css).toContain('backdrop-filter: none !important;');
      expect(css.length).toBeGreaterThan(200);
    }
    const bannerCss = buildBigAvatarCss({ ...DEFAULT_BIG_AVATAR, mode: 'banner', bannerHeight: 520 });
    expect(bannerCss).toContain('overflow: visible !important;');
    expect(bannerCss).toContain('height: 520px !important;');
    expect(bannerCss).toContain('▾  ·  ☾  ·  ▾');
    expect(bannerCss).toContain('top: calc(100% + 4px) !important;');
    expect(bannerCss).toContain('> .extraMesButtons { top: 0 !important; }');
    expect(bannerCss).toContain('position: absolute !important; right: 0 !important; top: 0 !important; left: auto !important; bottom: auto !important; width: auto !important;');
    expect(bannerCss).not.toContain('right: 0 !important; bottom: 2px !important;');

    const polaroidCss = buildBigAvatarCss({ ...DEFAULT_BIG_AVATAR, mode: 'polaroid' });
    expect(polaroidCss).toContain('rotate(-3.4deg)');

    const clamped = normalizeBigAvatarConfig({ mode: 'banner', size: 999, focusY: -20, bannerHeight: 700 });
    expect(clamped.size).toBe(180);
    expect(clamped.focusY).toBe(0);
    expect(clamped.bannerHeight).toBe(620);
  });

  it('keeps full-resolution avatars when an old profile disabled them, even in follow-theme mode', () => {
    for (const mode of ['off','banner','poster'] as const) {
      expect(normalizeBigAvatarConfig({ mode, hiResExternal: false })).toMatchObject({ mode, hiResExternal: true });
    }
  });

  it('auto-detects external third-party big-avatar frames (e.g. Snow color Polaroid with 50px avatar inside) without breaking normal small avatars', () => {
    const hints = detectExternalBigAvatarHints(`
      body.big-avatars #chat .mesAvatarWrapper { width: 220px; height: 220px; transform: rotate(-6deg); }
    `);
    expect(hints.needsBigAvatarsClass).toBe(true);
    expect(hints.stylesAvatarContainer).toBe(true);

    // 第三方拍立得大相框 210×210，但内部头像仍被酒馆默认锁在 50×50 -> 触发 fill-wrapper 自动铺满
    expect(
      classifyAvatarFrameMismatch({
        wrapW: 210,
        wrapH: 210,
        avW: 50,
        avH: 50,
        imgW: 50,
        imgH: 50,
        wrapHasFrameStyle: true,
      }),
    ).toBe('fill-wrapper');

    // .avatar 已放大到 180×220，但内部 img 仍卡在 50×50 -> 触发 fill-avatar
    expect(
      classifyAvatarFrameMismatch({
        wrapW: 180,
        wrapH: 220,
        avW: 180,
        avH: 220,
        imgW: 50,
        imgH: 50,
        wrapHasFrameStyle: false,
      }),
    ).toBe('fill-avatar');

    // 普通酒馆 50px 小头像（长消息拉高了 wrapper 高度至 380px，但宽度只有 50px）-> 绝不误触
    expect(
      classifyAvatarFrameMismatch({
        wrapW: 50,
        wrapH: 380,
        avW: 50,
        avH: 50,
        imgW: 50,
        imgH: 50,
        wrapHasFrameStyle: true,
      }),
    ).toBe('none');

    const assistCss = buildExternalAvatarAssistCss(
      { ...DEFAULT_BIG_AVATAR, mode: 'off', autoFitExternal: true, externalScale: 120, focusY: 18 },
      true,
    );
    expect(assistCss).toContain('.stm-ext-fill-wrapper > .avatar > img');
    expect(assistCss).toContain('object-position: 50% 18% !important;');
    expect(assistCss).toContain('scale(1.2)');
  });
});

it('shares validated reading colours with the paper surface and clears unset colours', () => {
  const css = buildTypographyCss({ ...DEFAULT_TYPOGRAPHY, customBodyColor:'#24372f', customQuoteColor:'#096749' });
  expect(css).toContain('--stn-reading-body: #24372f');
  expect(css).toContain('--stn-reading-quote: #096749');
  expect(buildTypographyCss({ ...DEFAULT_TYPOGRAPHY, customBodyColor:'#abc; color:red' })).not.toContain('--stn-reading-body');
  expect(buildTypographyCss(DEFAULT_TYPOGRAPHY)).not.toContain('--stn-reading-quote');
});
