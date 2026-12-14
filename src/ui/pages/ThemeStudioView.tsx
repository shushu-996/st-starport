import { SearchField } from '../SearchField';
import { useEffect, useRef, useState } from 'preact/hooks';
import {
  MATERIAL_LAB_PRESETS,
  scanCssHardcodedColors,
} from '../../core/materialLab';
import {
  encodeCssAssetUrl,
  generateHarmonyPalette,
  INSTANT_SLICED_FONTS,
  scanCssDecorTexts,
  scanCssImages,
  TEXT_STYLE_RECIPES,
  type BigAvatarMode,
  type ScannedCssImage,
  type TextDecoStyle,
} from '../../core/themeCssScan';
import { bgFiles, bgTick, chatUploads, currentChatBg, loadBgFiles, TRANSPARENT_BG } from '../../look/chatBg';
import { currentStTheme, lookOn, stThemes } from '../../look/look';
import { syncThemeCatalogue, loadThemeDocument, themeDocument } from '../../look/themeCatalog';
import { openDrawer } from '../../shell/drawers';
import { nativeDrawersOn } from '../../shell/nativeMode';
import { openStarPortBackgrounds } from '../views';
import { ctx, currentCharacter } from '../../st/st';
import {
  activeFontId,
  addCloudFontUrl,
  addLocalFontFile,
  compressCoversDefault,
  deleteStudioFont,
  exportModifiedStTheme,
  getThemeCoverPreviewUrl,
  readNativeStAvatarStyle,
  recheckExternalAvatarFit,
  replaceThemeCoverSlot,
  replaceThemeCoverWithStBg,
  resetStudioBigAvatar,
  resetStudioMaterialLab,
  resetStudioTypo,
  resetThemeCoverSlot,
  selectStudioFont,
  setCompressCoversDefault,
  setNativeStAvatarStyle,
  setStudioBigAvatarMode,
  setThemeCoverFollowStBg,
  startSliderPeek,
  studioBigAvatar,
  studioFonts,
  studioMaterialLab,
  studioTick,
  studioTypo,
  themeModsMap,
  updateStudioBigAvatar,
  updateStudioMaterialLab,
  updateStudioTypo,
  updateThemeDecorText,
  updateThemePalette,
  useInstantSlicedFont,
  type ReplacedCoverSlot,
} from '../../tools/studio/themeStudio';
import { Empty } from '../common';
import { Section } from './parts';

export type StudioSubMode = 'fonts' | 'palette' | 'assets' | 'lab';

const BIG_AVATAR_MODES: { id: BigAvatarMode; label: string; desc: string }[] = [
  { id: 'off', label: '跟随当前主题', desc: '保留当前主题自带头像排版（导入第三方大头美化包时请选此项）' },
  { id: 'banner', label: '全画幅大卡头', desc: '竖幅插画卡头风：可拉高至 620px 全画幅立绘，底部奶油渐隐配居中衬线角色名与月相饰线' },
  { id: 'polaroid', label: '拍立得手账贴', desc: '手账拼贴风：左侧微倾白边胶带拍立得相片 + 右侧叠压花体眉题便签卡，下方全宽正文' },
  { id: 'poster', label: '杂志三联海报', desc: '海报封面风：三联错落竖条切割立绘 + 避开五官的半透明杂志大标题（如 Tavern.），正文铺满下方' },
  { id: 'side-portrait', label: '侧边渐隐立绘', desc: '无框直融本楼层：抛弃多余卡片外框，左侧立绘直接贴合本楼层并向右沿+下沿柔和渐隐消失，五官通透且正文整齐对齐' },
  { id: 'top-center', label: '顶置居中', desc: '小红书手账风：高清大头与角色名居中置顶，正文 100% 全宽铺开' },
  { id: 'top-left', label: '顶置居左', desc: '轻小说名片风：左上圆角大头像配右侧大号名字与时间线，下方全宽正文' },
];

const ST_AVATAR_STYLES: { code: number; label: string }[] = [
  { code: 1, label: '长方形（激活第三方大头美化）' },
  { code: 0, label: '圆形' },
  { code: 3, label: '圆角' },
  { code: 2, label: '直角' },
];

export function BigAvatarStudioCard() {
  void studioTick.value;
  const cfg = studioBigAvatar.value;
  const activeMeta = BIG_AVATAR_MODES.find((m) => m.id === cfg.mode) ?? BIG_AVATAR_MODES[0];
  const isBanner = cfg.mode === 'banner';
  const isPoster = cfg.mode === 'poster';
  const externalThemeOn = !lookOn.value;
  const stAvStyle = readNativeStAvatarStyle();

  const focusHint = cfg.focusY <= 28 ? '偏上·防切头' : cfg.focusY >= 68 ? '偏下' : '居中';
  const radiusHint = cfg.radius >= 48 ? '正圆' : cfg.radius >= 18 ? '方圆' : cfg.radius === 0 ? '直角' : '圆角卡';

  return (
    <Section
      title="大头美化模式"
      hint="既可一键开启内置五种高清大头/海报版式，也可在导入第三方大头美化包时一键激活酒馆大头档位并开启原图防糊。"
      actions={cfg.mode !== 'off' ? (
        <button type="button" class="stm-ghost-pill" onClick={resetStudioBigAvatar} title="恢复当前版式的默认尺寸、对焦与圆角">
          <i class="fa-solid fa-rotate-left" aria-hidden="true" /> 恢复默认参数
        </button>
      ) : undefined}
    >
      <div class="stm-folder-pills" role="radiogroup" aria-label="大头美化版式">
        {BIG_AVATAR_MODES.map((m) => (
          <button
            key={m.id}
            type="button"
            class={`stm-pill ${cfg.mode === m.id ? 'active' : ''}`}
            title={m.desc}
            onClick={() => setStudioBigAvatarMode(m.id)}
          >
            {m.label}
          </button>
        ))}
      </div>
      <small class="stn-muted" style={{ display: 'block', marginTop: '4px' }}>{activeMeta.desc}</small>

      {cfg.mode === 'off' && externalThemeOn && (
        <div style={{ marginTop: '10px', display: 'flex', flexDirection: 'column', gap: '8px' }}>
          <div class="stm-folder-pills">
            <button
              type="button"
              class={`stm-pill ${cfg.autoFitExternal ? 'active' : ''}`}
              onClick={() => updateStudioBigAvatar({ autoFitExternal: !cfg.autoFitExternal })}
              title="自动识别拍立得/大相框内头像缩成 50px 小方块的情况，自动开启长方形档位并 100% 铺满相框"
            >
              <i class="fa-solid fa-expand" aria-hidden="true" /> 自动铺满大头相框：{cfg.autoFitExternal ? '开' : '关'}
            </button>
            <button
              type="button"
              class={`stm-pill ${cfg.hiResExternal ? 'active' : ''}`}
              onClick={() => updateStudioBigAvatar({ hiResExternal: !cfg.hiResExternal })}
              title="无需改服务器 config.yaml，自动将聊天中的 96×144 压缩缩略图替换为无损角色原图"
            >
              <i class="fa-solid fa-image" aria-hidden="true" /> 高清原图防糊：{cfg.hiResExternal ? '开' : '关'}
            </button>
            <button
              type="button"
              class="stm-pill"
              onClick={recheckExternalAvatarFit}
              title="立即重新测量当前聊天框里的主题相框并铺满头像"
            >
              <i class="fa-solid fa-wand-magic-sparkles" aria-hidden="true" /> 重新检测适配
            </button>
          </div>

          <div class="stm-folder-pills">
            {ST_AVATAR_STYLES.map((st) => (
              <button
                key={st.code}
                type="button"
                class={`stm-pill ${stAvStyle === st.code ? 'active' : ''}`}
                onClick={() => setNativeStAvatarStyle(st.code)}
              >
                {st.label}
              </button>
            ))}
          </div>

          <div class="stm-slider-grid" style={{ marginTop: '4px' }}>
            <label class="stm-slider-item">
              <div class="stm-slider-head">
                <span>外部美化头像缩放</span>
                <b>{cfg.externalScale === 100 ? '100% · 自动铺满' : `${cfg.externalScale}%`}</b>
              </div>
              <input
                type="range"
                min="50"
                max="220"
                step="2"
                value={cfg.externalScale}
                onPointerDown={startSliderPeek}
                onTouchStart={startSliderPeek}
                onInput={(e) => updateStudioBigAvatar({ externalScale: Number((e.currentTarget as HTMLInputElement).value) })}
              />
            </label>

            <label class="stm-slider-item">
              <div class="stm-slider-head">
                <span>竖图上下对焦</span>
                <b>{cfg.focusY}% · {focusHint}</b>
              </div>
              <input
                type="range"
                min="0"
                max="100"
                step="2"
                value={cfg.focusY}
                onPointerDown={startSliderPeek}
                onTouchStart={startSliderPeek}
                onInput={(e) => updateStudioBigAvatar({ focusY: Number((e.currentTarget as HTMLInputElement).value) })}
              />
            </label>
          </div>

          <small class="stn-muted">提示：已开启「自动铺满大头相框」——遇到相框很大但头像缩在左上角的美化会自动撑满并防切额头；也可拖动上方滑块按住透视微调缩放与脸部位置。</small>
        </div>
      )}

      {cfg.mode !== 'off' && (
        <>
          <div class="stm-slider-grid" style={{ marginTop: '10px' }}>
            {isPoster ? (
              <label class="stm-slider-item">
                <div class="stm-slider-head">
                  <span>海报总高度</span>
                  <b>{cfg.posterHeight}px</b>
                </div>
                <input
                  type="range"
                  min="220"
                  max="520"
                  step="4"
                  value={cfg.posterHeight}
                  onPointerDown={startSliderPeek}
                  onTouchStart={startSliderPeek}
                  onInput={(e) => updateStudioBigAvatar({ posterHeight: Number((e.currentTarget as HTMLInputElement).value) })}
                />
              </label>
            ) : isBanner ? (
              <label class="stm-slider-item">
                <div class="stm-slider-head">
                  <span>大卡头高度</span>
                  <b>{cfg.bannerHeight}px</b>
                </div>
                <input
                  type="range"
                  min="80"
                  max="620"
                  step="4"
                  value={cfg.bannerHeight}
                  onPointerDown={startSliderPeek}
                  onTouchStart={startSliderPeek}
                  onInput={(e) => updateStudioBigAvatar({ bannerHeight: Number((e.currentTarget as HTMLInputElement).value) })}
                />
              </label>
            ) : (
              <label class="stm-slider-item">
                <div class="stm-slider-head">
                  <span>{cfg.mode === 'side-portrait' ? '侧边立绘尺寸' : cfg.mode === 'polaroid' ? '拍立得相纸尺寸' : '头像尺寸'}</span>
                  <b>{cfg.size}px</b>
                </div>
                <input
                  type="range"
                  min="52"
                  max="180"
                  step="2"
                  value={cfg.size}
                  onPointerDown={startSliderPeek}
                  onTouchStart={startSliderPeek}
                  onInput={(e) => updateStudioBigAvatar({ size: Number((e.currentTarget as HTMLInputElement).value) })}
                />
              </label>
            )}

            <label class="stm-slider-item">
              <div class="stm-slider-head">
                <span>脸部上下对焦</span>
                <b>{cfg.focusY}%（{focusHint}）</b>
              </div>
              <input
                type="range"
                min="0"
                max="100"
                step="1"
                value={cfg.focusY}
                onPointerDown={startSliderPeek}
                onTouchStart={startSliderPeek}
                onInput={(e) => updateStudioBigAvatar({ focusY: Number((e.currentTarget as HTMLInputElement).value) })}
              />
            </label>

            {isPoster ? (
              <label class="stm-slider-item">
                <div class="stm-slider-head">
                  <span>标题半透明度</span>
                  <b>{cfg.posterTitleOpacity}%</b>
                </div>
                <input
                  type="range"
                  min="10"
                  max="95"
                  step="1"
                  value={cfg.posterTitleOpacity}
                  onPointerDown={startSliderPeek}
                  onTouchStart={startSliderPeek}
                  onInput={(e) => updateStudioBigAvatar({ posterTitleOpacity: Number((e.currentTarget as HTMLInputElement).value) })}
                />
              </label>
            ) : isBanner ? (
              <label class="stm-slider-item">
                <div class="stm-slider-head">
                  <span>卡片外框圆角</span>
                  <b>{cfg.bannerRadius}px</b>
                </div>
                <input
                  type="range"
                  min="0"
                  max="28"
                  step="1"
                  value={cfg.bannerRadius}
                  onPointerDown={startSliderPeek}
                  onTouchStart={startSliderPeek}
                  onInput={(e) => updateStudioBigAvatar({ bannerRadius: Number((e.currentTarget as HTMLInputElement).value) })}
                />
              </label>
            ) : cfg.mode !== 'side-portrait' ? (
              <label class="stm-slider-item">
                <div class="stm-slider-head">
                  <span>头像圆角形状</span>
                  <b>{cfg.radius}%（{radiusHint}）</b>
                </div>
                <input
                  type="range"
                  min="0"
                  max="50"
                  step="1"
                  value={cfg.radius}
                  onPointerDown={startSliderPeek}
                  onTouchStart={startSliderPeek}
                  onInput={(e) => updateStudioBigAvatar({ radius: Number((e.currentTarget as HTMLInputElement).value) })}
                />
              </label>
            ) : null}

            <label class="stm-slider-item">
              <div class="stm-slider-head">
                <span>底层头像暗纹</span>
                <b>{cfg.watermarkOpacity > 0 ? `${cfg.watermarkOpacity}%` : '关闭（可拉开）'}</b>
              </div>
              <input
                type="range"
                min="0"
                max="28"
                step="1"
                value={cfg.watermarkOpacity}
                onPointerDown={startSliderPeek}
                onTouchStart={startSliderPeek}
                onInput={(e) => updateStudioBigAvatar({ watermarkOpacity: Number((e.currentTarget as HTMLInputElement).value) })}
              />
            </label>
          </div>

          {(isPoster || cfg.mode === 'polaroid') && (
            <label class="stn-field" style={{ marginTop: '8px', marginBottom: 0 }}>
              <span class="stn-field-label">{isPoster ? '海报杂志标题（留空可隐藏）' : '便签花体眉题（默认 LOVE · Archive）'}</span>
              <input
                class="text_pole"
                type="text"
                maxLength={40}
                placeholder={isPoster ? 'Tavern.' : 'LOVE · Archive'}
                value={cfg.posterTitle}
                onInput={(e) => updateStudioBigAvatar({ posterTitle: (e.currentTarget as HTMLInputElement).value })}
              />
            </label>
          )}

          {!isBanner && cfg.mode !== 'side-portrait' && (
            <div class="stm-folder-pills" style={{ marginTop: '8px' }}>
              <button
                type="button"
                class={`stm-pill ${cfg.cardFrame ? 'active' : ''}`}
                onClick={() => updateStudioBigAvatar({ cardFrame: !cfg.cardFrame })}
                title="为每条消息加上微光高光圆角卡片边框与底面，让立绘与底层暗纹收束在精致卡片内"
              >
                {cfg.cardFrame ? (
                  <svg width="13" height="13" viewBox="0 0 14 14" fill="none" aria-hidden="true" style={{ flexShrink: 0 }}>
                    <rect x="1" y="1" width="12" height="12" rx="3" fill="currentColor" fill-opacity="0.18" stroke="currentColor" stroke-width="1.4" />
                    <path d="M3.8 7.1L6 9.3L10.3 4.8" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" />
                  </svg>
                ) : (
                  <span class="stm-hollow-sq" aria-hidden="true" />
                )}{' '}
                精致消息卡片框：{cfg.cardFrame ? '开' : '关'}
              </button>
              {!isPoster && cfg.mode !== 'polaroid' && (
                <>
                  <button type="button" class={`stm-pill ${cfg.radius === 50 ? 'active' : ''}`} onClick={() => updateStudioBigAvatar({ radius: 50 })}>正圆 50%</button>
                  <button type="button" class={`stm-pill ${cfg.radius === 22 ? 'active' : ''}`} onClick={() => updateStudioBigAvatar({ radius: 22 })}>方圆 22%</button>
                  <button type="button" class={`stm-pill ${cfg.radius === 12 ? 'active' : ''}`} onClick={() => updateStudioBigAvatar({ radius: 12 })}>圆角卡 12%</button>
                  <button type="button" class={`stm-pill ${cfg.frameGlow ? 'active' : ''}`} onClick={() => updateStudioBigAvatar({ frameGlow: !cfg.frameGlow })}>
                    <i class="fa-solid fa-wand-magic-sparkles" aria-hidden="true" /> 头像边框光晕：{cfg.frameGlow ? '开' : '关'}
                  </button>
                </>
              )}
            </div>
          )}
        </>
      )}
    </Section>
  );
}

const TEXT_DECO_CHOICES: { id: TextDecoStyle; label: string }[] = [
  { id: 'none', label: '纯色' },
  { id: 'marker', label: '半截荧光笔' },
  { id: 'dashed', label: '细虚线' },
  { id: 'wavy', label: '柔和波浪' },
  { id: 'mist', label: '柔雾底框' },
];

export function FontsTypoPanel() {
  const fonts = studioFonts.value;
  const curFont = activeFontId.value;
  const typo = studioTypo.value;
  const fileRef = useRef<HTMLInputElement>(null);
  const [addingWeb, setAddingWeb] = useState(false);
  const [webName, setWebName] = useState('');
  const [webUrl, setWebUrl] = useState('');
  const [webFam, setWebFam] = useState('');

  const hasTypoMod = Boolean(
    typo.fontSize > 0 ||
    typo.lineHeight > 0 ||
    typo.paraGap >= 0 ||
    typo.letterSpacing > -10 ||
    typo.firstLineIndent ||
    typo.justifyText ||
    typo.uprightItalics ||
    (typo.quoteDeco && typo.quoteDeco !== 'none') ||
    (typo.emDeco && typo.emDeco !== 'none') ||
    typo.customBodyColor ||
    typo.customQuoteColor ||
    typo.customEmColor,
  );

  return (
    <div class="stm-studio-stack">
      <Section
        title="正文排版实时调节（拖动滑块自动半透明透视预览）"
        hint="按住滑块左右拖动时，此窗口会自动变淡透明，方便你直接看清后方聊天气泡的字号与行距变化。"
        actions={hasTypoMod ? (
          <button type="button" class="stm-ghost-pill" onClick={resetStudioTypo}>
            <i class="fa-solid fa-rotate-left" aria-hidden="true" /> 恢复默认排版
          </button>
        ) : undefined}
      >
        <div class="stm-slider-grid">
          <label class="stm-slider-item">
            <div class="stm-slider-head">
              <span>正文字号</span>
              <b>{typo.fontSize >= 12 ? `${typo.fontSize}px` : '跟随主题'}</b>
            </div>
            <input
              type="range"
              min="11"
              max="24"
              step="0.5"
              value={typo.fontSize >= 12 ? typo.fontSize : 11}
              onPointerDown={startSliderPeek}
              onTouchStart={startSliderPeek}
              onInput={(e) => {
                const v = Number((e.currentTarget as HTMLInputElement).value);
                updateStudioTypo({ fontSize: v < 12 ? 0 : v });
              }}
            />
          </label>

          <label class="stm-slider-item">
            <div class="stm-slider-head">
              <span>行间距</span>
              <b>{typo.lineHeight >= 1.1 ? typo.lineHeight.toFixed(2) : '跟随主题'}</b>
            </div>
            <input
              type="range"
              min="1.15"
              max="2.4"
              step="0.05"
              value={typo.lineHeight >= 1.2 ? typo.lineHeight : 1.15}
              onPointerDown={startSliderPeek}
              onTouchStart={startSliderPeek}
              onInput={(e) => {
                const v = Number((e.currentTarget as HTMLInputElement).value);
                updateStudioTypo({ lineHeight: v < 1.2 ? 0 : v });
              }}
            />
          </label>

          <label class="stm-slider-item">
            <div class="stm-slider-head">
              <span>段落间距</span>
              <b>{typo.paraGap >= 0 ? `${typo.paraGap.toFixed(1)}em` : '跟随主题'}</b>
            </div>
            <input
              type="range"
              min="-0.1"
              max="2.0"
              step="0.1"
              value={typo.paraGap >= 0 ? typo.paraGap : -0.1}
              onPointerDown={startSliderPeek}
              onTouchStart={startSliderPeek}
              onInput={(e) => {
                const v = Number((e.currentTarget as HTMLInputElement).value);
                updateStudioTypo({ paraGap: v < 0 ? -1 : v });
              }}
            />
          </label>

          <label class="stm-slider-item">
            <div class="stm-slider-head">
              <span>字间距</span>
              <b>{typo.letterSpacing > -10 ? `${typo.letterSpacing.toFixed(1)}px` : '跟随主题'}</b>
            </div>
            <input
              type="range"
              min="-0.6"
              max="3.0"
              step="0.1"
              value={typo.letterSpacing > -10 ? typo.letterSpacing : -0.6}
              onPointerDown={startSliderPeek}
              onTouchStart={startSliderPeek}
              onInput={(e) => {
                const v = Number((e.currentTarget as HTMLInputElement).value);
                updateStudioTypo({ letterSpacing: v <= -0.55 ? -99 : v });
              }}
            />
          </label>
        </div>

        <div class="stm-folder-pills" style={{ marginTop: '10px' }}>
          <button
            type="button"
            class={`stm-pill ${typo.firstLineIndent ? 'active' : ''}`}
            onClick={() => updateStudioTypo({ firstLineIndent: !typo.firstLineIndent })}
            title="同时对 <p> 段落与单换行 <br> 软分段自动补齐 2 字符缩进，复制文字不带多余空格"
          >
            <i class="fa-solid fa-indent" aria-hidden="true" /> 首行缩进（含单换行）：{typo.firstLineIndent ? '开' : '关'}
          </button>
          <button
            type="button"
            class={`stm-pill ${typo.justifyText ? 'active' : ''}`}
            onClick={() => updateStudioTypo({ justifyText: !typo.justifyText })}
            title="消除右侧换行余白锯齿，呈现电子书般整齐版心"
          >
            <i class="fa-solid fa-align-justify" aria-hidden="true" /> 中文两端对齐：{typo.justifyText ? '开' : '关'}
          </button>
          <button
            type="button"
            class={`stm-pill ${typo.uprightItalics ? 'active' : ''}`}
            onClick={() => updateStudioTypo({ uprightItalics: !typo.uprightItalics })}
            title="将 *内心独白/动作旁白* 的斜体汉字转为端正正体，避免手机屏倾斜发虚"
          >
            <i class="fa-solid fa-font" aria-hidden="true" /> 斜体转端正汉字：{typo.uprightItalics ? '开' : '关'}
          </button>
        </div>
      </Section>

      <Section
        title="对话与内心「重点字装饰配方」"
        hint="无需更换主题即可给引号对话（“…”）与内心旁白（*…*）叠加半截荧光笔、细虚线、波浪线或柔雾底框，或一键套用深/浅底经典书卷配方。"
        actions={(typo.customBodyColor || typo.customQuoteColor || typo.customEmColor || (typo.quoteDeco && typo.quoteDeco !== 'none') || (typo.emDeco && typo.emDeco !== 'none')) ? (
          <button
            type="button"
            class="stm-ghost-pill"
            onClick={() => updateStudioTypo({ customBodyColor: '', customQuoteColor: '', customEmColor: '', quoteDeco: 'none', emDeco: 'none' })}
          >
            <i class="fa-solid fa-rotate-left" aria-hidden="true" /> 清除文字配方
          </button>
        ) : undefined}
      >
        <div class="stm-folder-pills">
          {TEXT_STYLE_RECIPES.map((r) => {
            const active = typo.customBodyColor === r.patch.customBodyColor && typo.customQuoteColor === r.patch.customQuoteColor && typo.quoteDeco === r.patch.quoteDeco && typo.emDeco === r.patch.emDeco;
            return (
              <button
                key={r.id}
                type="button"
                class={`stm-pill ${active ? 'active' : ''}`}
                title={r.desc}
                onClick={() => updateStudioTypo(r.patch)}
              >
                <span style={{ display: 'inline-block', width: '8px', height: '8px', borderRadius: '50%', background: r.patch.customQuoteColor, marginRight: '4px' }} />
                {r.label}
              </button>
            );
          })}
        </div>

        <div class="stm-palette-edit-grid" style={{ marginTop: '10px' }}>
          <label class="stm-palette-picker-card">
            <input
              type="color"
              value={typo.customBodyColor || '#ece8df'}
              onPointerDown={startSliderPeek}
              onInput={(e) => updateStudioTypo({ customBodyColor: (e.currentTarget as HTMLInputElement).value })}
            />
            <div class="stm-palette-picker-meta">
              <b>叙述正文色</b>
              <code>{typo.customBodyColor || '跟随主题'}</code>
            </div>
          </label>
          <label class="stm-palette-picker-card">
            <input
              type="color"
              value={typo.customQuoteColor || '#d4b98c'}
              onPointerDown={startSliderPeek}
              onInput={(e) => updateStudioTypo({ customQuoteColor: (e.currentTarget as HTMLInputElement).value })}
            />
            <div class="stm-palette-picker-meta">
              <b>引号对话色 (“…”)</b>
              <code>{typo.customQuoteColor || '跟随主题'}</code>
            </div>
          </label>
          <label class="stm-palette-picker-card">
            <input
              type="color"
              value={typo.customEmColor || '#a6a095'}
              onPointerDown={startSliderPeek}
              onInput={(e) => updateStudioTypo({ customEmColor: (e.currentTarget as HTMLInputElement).value })}
            />
            <div class="stm-palette-picker-meta">
              <b>内心旁白色 (*…*)</b>
              <code>{typo.customEmColor || '跟随主题'}</code>
            </div>
          </label>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '6px', marginTop: '10px' }}>
          <div class="stm-folder-pills">
            <small class="stn-muted" style={{ alignSelf: 'center', marginRight: '4px' }}>对话引号装饰：</small>
            {TEXT_DECO_CHOICES.map((d) => (
              <button
                key={`q_${d.id}`}
                type="button"
                class={`stm-pill ${(typo.quoteDeco ?? 'none') === d.id ? 'active' : ''}`}
                onClick={() => updateStudioTypo({ quoteDeco: d.id })}
              >
                {d.label}
              </button>
            ))}
          </div>
          <div class="stm-folder-pills">
            <small class="stn-muted" style={{ alignSelf: 'center', marginRight: '4px' }}>内心旁白装饰：</small>
            {TEXT_DECO_CHOICES.map((d) => (
              <button
                key={`e_${d.id}`}
                type="button"
                class={`stm-pill ${(typo.emDeco ?? 'none') === d.id ? 'active' : ''}`}
                onClick={() => updateStudioTypo({ emDeco: d.id })}
              >
                {d.label}
              </button>
            ))}
          </div>
        </div>
      </Section>

      <Section
        title="自定义字体库"
        hint="排版滑块、在线字体与上传的 .ttf / .otf / .woff2 字体文件都会自动同步到酒馆后台（切链接、换设备不丢；若超大字体被反代限额拦截则自动回退保存在当前浏览器）。"
        actions={
          <>
            <input
              ref={fileRef}
              type="file"
              accept=".ttf,.otf,.woff,.woff2,font/*"
              style={{ display: 'none' }}
              onChange={(e) => {
                const f = (e.currentTarget as HTMLInputElement).files?.[0];
                if (f) void addLocalFontFile(f);
                (e.currentTarget as HTMLInputElement).value = '';
              }}
            />
            <button type="button" class="stm-ghost-pill" onClick={() => setAddingWeb(!addingWeb)}>
              <i class="fa-solid fa-link" aria-hidden="true" /> 网络字体
            </button>
            <button type="button" class="stm-ghost-pill primary" onClick={() => fileRef.current?.click()}>
              <i class="fa-solid fa-upload" aria-hidden="true" /> 导入本地字体
            </button>
          </>
        }
      >
        <div class="stm-folder-pills">
          <button
            type="button"
            class={`stm-pill ${typo.scope === 'chat' ? 'active' : ''}`}
            onClick={() => updateStudioTypo({ scope: 'chat' })}
          >
            仅作用于聊天正文
          </button>
          <button
            type="button"
            class={`stm-pill ${typo.scope === 'all' ? 'active' : ''}`}
            onClick={() => updateStudioTypo({ scope: 'all' })}
          >
            作用于全局界面
          </button>
        </div>

        <div class="stm-folder-pills" style={{ marginTop: '8px' }}>
          <small class="stn-muted" style={{ alignSelf: 'center', marginRight: '4px' }}>分片秒开云字体：</small>
          {INSTANT_SLICED_FONTS.map((pf) => {
            const active = fonts.some((f) => f.id === curFont && f.url === pf.url);
            return (
              <button
                key={pf.id}
                type="button"
                class={`stm-pill ${active ? 'active' : ''}`}
                title={pf.desc}
                onClick={() => void useInstantSlicedFont(pf)}
              >
                <i class="fa-solid fa-bolt" aria-hidden="true" /> {pf.name}
              </button>
            );
          })}
        </div>

        {addingWeb && (
          <div class="stm-studio-editor-box">
            <div class="stm-greet-meta-grid">
              <label class="stn-field">
                <span class="stn-field-label">显示名称</span>
                <input class="text_pole" type="text" placeholder="霞鹜文楷" value={webName} onInput={(e) => setWebName((e.currentTarget as HTMLInputElement).value)} />
              </label>
              <label class="stn-field">
                <span class="stn-field-label">CSS font-family 名（若链接为 .css 必填）</span>
                <input class="text_pole" type="text" placeholder="LXGW WenKai" value={webFam} onInput={(e) => setWebFam((e.currentTarget as HTMLInputElement).value)} />
              </label>
            </div>
            <label class="stn-field">
              <span class="stn-field-label">字体文件或 CSS 地址 (URL)</span>
              <input class="text_pole" type="url" placeholder="https://.../result.css 或 .woff2" value={webUrl} onInput={(e) => setWebUrl((e.currentTarget as HTMLInputElement).value)} />
            </label>
            <div class="stm-greet-foot">
              <button type="button" class="stm-ghost-pill" onClick={() => setAddingWeb(false)}>取消</button>
              <button
                type="button"
                class="stn-btn stn-btn-small stn-btn-primary"
                onClick={async () => {
                  await addCloudFontUrl(webName, webUrl, webFam);
                  setWebName('');
                  setWebUrl('');
                  setWebFam('');
                  setAddingWeb(false);
                }}
              >
                添加并启用
              </button>
            </div>
          </div>
        )}

        <div class="stm-api-vault-grid">
          <div class={`stm-api-card ${!curFont ? 'is-active' : ''}`}>
            <div class="stm-api-card-main">
              <b>默认字体（跟随酒馆与当前美化）</b>
            </div>
            {curFont && (
              <button type="button" class="stm-ghost-pill" onClick={() => void selectStudioFont('')}>切回默认</button>
            )}
          </div>
          {fonts.map((f) => {
            const on = curFont === f.id;
            return (
              <div key={f.id} class={`stm-api-card ${on ? 'is-active' : ''}`}>
                <div class="stm-api-card-main">
                  <div class="stm-greet-title-row">
                    <b>{f.name}</b>
                    <span class="stm-greet-grp">{f.kind === 'local' ? (f.serverPath ? '本地上传 · 已同步后台' : '本地上传 · 仅当前链接') : '在线字体'}</span>
                  </div>
                </div>
                <div class="stm-greet-acts">
                  {!on && (
                    <button type="button" class="stm-ghost-pill primary" onClick={() => void selectStudioFont(f.id)}>
                      启用
                    </button>
                  )}
                  <button type="button" class="stm-ghost-pill danger" onClick={() => void deleteStudioFont(f.id)}>
                    <i class="fa-solid fa-trash-can" aria-hidden="true" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </Section>
    </div>
  );
}

function useStudioTheme(name: string) {
  const row = stThemes.value.find(t => t.name === name);
  useEffect(() => { if (name) void syncThemeCatalogue(); }, [name]);
  const [failed, setFailed] = useState<typeof row>();
  useEffect(() => {
    if (!row) return;
    let live = true;
    void loadThemeDocument(row).then(doc => { if (live && !doc) setFailed(row); });
    return () => { live = false; };
  }, [row]);
  return { baseTheme: themeDocument(row), loading: row && failed !== row };
}

export function PaletteRemapPanel() {
  void studioTick.value;
  const tName = !lookOn.value ? currentStTheme() : '';
  const { baseTheme, loading } = useStudioTheme(tName);
  const [seedHex, setSeedHex] = useState('#5b8def');

  if (tName && !baseTheme) return <Empty>{loading ? '正在读取主题内容…' : '暂时读不到这套美化，请在主题库刷新后重试。'}</Empty>;
  if (!tName || !baseTheme) {
    return <Empty>当前处于星航内置外观模式；请先在「主题库」切到任意一套酒馆第三方美化（如月色书房），即可对其实时改色重映射。</Empty>;
  }

  const pal = themeModsMap.value[tName]?.palette ?? {};
  const fields: { key: 'blurTint' | 'chatTint' | 'mainText' | 'italicsText' | 'quoteText'; label: string; fallback: string }[] = [
    { key: 'blurTint', label: '面板底色', fallback: String(baseTheme.blur_tint_color || '#f3f1ec') },
    { key: 'chatTint', label: '聊天区底色', fallback: String(baseTheme.chat_tint_color || '#f7f5f0') },
    { key: 'mainText', label: '正文主字色', fallback: String(baseTheme.main_text_color || '#262421') },
    { key: 'italicsText', label: '动作 / 旁白斜体', fallback: String(baseTheme.italics_text_color || '#6e6a63') },
    { key: 'quoteText', label: '引号对白字色', fallback: String(baseTheme.quote_text_color || '#3f362c') },
  ];

  const toHex6 = (raw: string): string => {
    const m = raw.trim().match(/^#([0-9a-f]{6})/i);
    if (m) return `#${m[1]}`;
    const rgb = raw.match(/rgba?\(\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)/i);
    if (rgb) {
      const h = (n: string) => Math.min(255, Number(n)).toString(16).padStart(2, '0');
      return `#${h(rgb[1])}${h(rgb[2])}${h(rgb[3])}`;
    }
    return '#888888';
  };

  const rawCss = String(baseTheme.custom_css ?? '');
  const scannedHardcoded = scanCssHardcodedColors(rawCss).slice(0, 28);
  const hueShift = Number(pal.hueShift || 0);
  const colorMap = pal.colorMap ?? {};

  return (
    <div class="stm-studio-stack">
      <Section
        title={`主题调色盘 · ${tName}`}
        hint="无损覆盖当前美化的五大核心色值（不破坏原主题文件），可随时一键还原或导出为新主题。"
        actions={
          <>
            <button type="button" class="stm-ghost-pill" onClick={() => updateThemePalette(tName, null)}>
              <i class="fa-solid fa-rotate-left" aria-hidden="true" /> 还原原色
            </button>
            <button type="button" class="stm-ghost-pill primary" onClick={() => void exportModifiedStTheme(tName)}>
              <i class="fa-solid fa-download" aria-hidden="true" /> 导出改装主题
            </button>
          </>
        }
      >
        <div class="stm-harmony-bar">
          <label class="stm-color-seed">
            <input type="color" value={seedHex} onInput={(e) => setSeedHex((e.currentTarget as HTMLInputElement).value)} />
            <span>主色种子</span>
          </label>
          <button
            type="button"
            class="stm-ghost-pill"
            onClick={() => updateThemePalette(tName, generateHarmonyPalette(seedHex, 'light'))}
          >
            <i class="fa-solid fa-sun" aria-hidden="true" /> 生成浅色和谐盘
          </button>
          <button
            type="button"
            class="stm-ghost-pill"
            onClick={() => updateThemePalette(tName, generateHarmonyPalette(seedHex, 'dark'))}
          >
            <i class="fa-solid fa-moon" aria-hidden="true" /> 生成深色和谐盘
          </button>
        </div>

        <div class="stm-palette-edit-grid">
          {fields.map((f) => {
            const curVal = pal[f.key] || f.fallback;
            return (
              <label key={f.key} class="stm-palette-picker-card">
                <input
                  type="color"
                  value={toHex6(curVal)}
                  onPointerDown={startSliderPeek}
                  onInput={(e) => updateThemePalette(tName, { [f.key]: (e.currentTarget as HTMLInputElement).value })}
                />
                <div class="stm-palette-picker-meta">
                  <b>{f.label}</b>
                  <code>{curVal}</code>
                </div>
              </label>
            );
          })}
        </div>

        <label class="stn-check-row" style={{ marginTop: '8px' }}>
          <input
            type="checkbox"
            class="stn-cb"
            checked={Boolean(pal.lockSidebarNeutral)}
            onChange={(e) => updateThemePalette(tName, { lockSidebarNeutral: (e.currentTarget as HTMLInputElement).checked })}
          />
          <span class="stn-check-text">
            <span>仅改酒馆美化，锁定星港侧栏为清爽素白配色</span>
            <small>开启后即使把酒馆改成高饱和彩色主题，星港面板也保持干净好读的素色底。</small>
          </span>
        </label>
      </Section>

      <Section
        title={`CSS 写死色彩深度扫描与整套换色相（检出 ${scannedHardcoded.length} 组特征色）`}
        hint="不少第三方美化将粉色/金色直接写死在 CSS 里。拖动「全局色相旋转」可一键将整套主题平滑换色（黑白灰正文自动保护不变色），也可单独点选某块写死颜色精准替换。"
        actions={(hueShift !== 0 || Object.keys(colorMap).length > 0) ? (
          <button type="button" class="stm-ghost-pill" onClick={() => updateThemePalette(tName, { hueShift: 0, colorMap: {} })}>
            <i class="fa-solid fa-rotate-left" aria-hidden="true" /> 重置写死色改写
          </button>
        ) : undefined}
      >
        <div class="stm-slider-grid">
          <label class="stm-slider-item">
            <div class="stm-slider-head">
              <span>整套主题写死色彩色相旋转</span>
              <b>{hueShift === 0 ? '原色 (0°)' : `${hueShift > 0 ? `+${hueShift}` : hueShift}°`}</b>
            </div>
            <input
              type="range"
              min="-180"
              max="180"
              step="2"
              value={hueShift}
              onPointerDown={startSliderPeek}
              onTouchStart={startSliderPeek}
              onInput={(e) => updateThemePalette(tName, { hueShift: Number((e.currentTarget as HTMLInputElement).value) })}
            />
          </label>
        </div>

        {!scannedHardcoded.length ? (
          <small class="stn-muted">当前主题未包含自定义 CSS 写死色彩。</small>
        ) : (
          <div class="stm-palette-edit-grid" style={{ marginTop: '10px' }}>
            {scannedHardcoded.map((item) => {
              const mapped = colorMap[item.hex] || item.hex;
              const isEdited = Boolean(colorMap[item.hex]);
              return (
                <label key={item.hex} class="stm-palette-picker-card" title={`原色 ${item.hex} · 共出现 ${item.count} 次`}>
                  <input
                    type="color"
                    value={mapped}
                    onPointerDown={startSliderPeek}
                    onInput={(e) => {
                      const nextHex = (e.currentTarget as HTMLInputElement).value;
                      updateThemePalette(tName, {
                        colorMap: { ...colorMap, [item.hex]: nextHex },
                      });
                    }}
                  />
                  <div class="stm-palette-picker-meta">
                    <b>{item.category} <small class="stn-muted">×{item.count}</small></b>
                    <code>{isEdited ? `${item.hex} → ${mapped}` : item.hex}</code>
                  </div>
                </label>
              );
            })}
          </div>
        )}
      </Section>
    </div>
  );
}

export function MaterialLabPanel() {
  const lab = studioMaterialLab.value;

  return (
    <div class="stm-studio-stack">
      <Section
        title="液态玻璃与柔雾材质实验室"
        hint="对星港内置主题和第三方酒馆美化均生效：一键给消息卡片、底部输入栏与快捷回复栏赋予 135° 斜向折射液态毛玻璃或柔雾磨砂质感，支持穿透底色直看壁纸与三色弥散极光底景。"
        actions={lab.enabled ? (
          <button type="button" class="stm-ghost-pill" onClick={resetStudioMaterialLab}>
            <i class="fa-solid fa-power-off" aria-hidden="true" /> 关闭材质实验室
          </button>
        ) : undefined}
      >
        <div class="stm-folder-pills">
          <button
            type="button"
            class={`stm-pill ${!lab.enabled ? 'active' : ''}`}
            onClick={() => updateStudioMaterialLab({ enabled: false })}
          >
            关闭（保持原主题材质）
          </button>
          {MATERIAL_LAB_PRESETS.map((p) => (
            <button
              key={p.id}
              type="button"
              class="stm-pill"
              title={p.desc}
              onClick={() => updateStudioMaterialLab(p.patch)}
            >
              <i class="fa-solid fa-wand-magic-sparkles" aria-hidden="true" /> {p.label}
            </button>
          ))}
        </div>

        <div class="stm-folder-pills" style={{ marginTop: '8px' }}>
          <button type="button" class={`stm-pill ${lab.enabled && lab.mode === 'liquid' ? 'active' : ''}`} onClick={() => updateStudioMaterialLab({ enabled: true, mode: 'liquid' })}>
            液态高光玻璃
          </button>
          <button type="button" class={`stm-pill ${lab.enabled && lab.mode === 'frosted' ? 'active' : ''}`} onClick={() => updateStudioMaterialLab({ enabled: true, mode: 'frosted' })}>
            柔雾磨砂书签
          </button>
          <button type="button" class={`stm-pill ${lab.tintMode === 'auto' ? 'active' : ''}`} onClick={() => updateStudioMaterialLab({ enabled: true, tintMode: 'auto' })}>
            底色：自动跟随明暗
          </button>
          <button type="button" class={`stm-pill ${lab.tintMode === 'dark' ? 'active' : ''}`} onClick={() => updateStudioMaterialLab({ enabled: true, tintMode: 'dark' })}>
            固定深晶底
          </button>
          <button type="button" class={`stm-pill ${lab.tintMode === 'light' ? 'active' : ''}`} onClick={() => updateStudioMaterialLab({ enabled: true, tintMode: 'light' })}>
            固定奶白底
          </button>
        </div>

        <div class="stm-slider-grid" style={{ marginTop: '10px' }}>
          <label class="stm-slider-item">
            <div class="stm-slider-head">
              <span>毛玻璃模糊度</span>
              <b>{lab.blur}px</b>
            </div>
            <input
              type="range"
              min="0"
              max="32"
              step="1"
              value={lab.blur}
              onPointerDown={startSliderPeek}
              onTouchStart={startSliderPeek}
              onInput={(e) => updateStudioMaterialLab({ enabled: true, blur: Number((e.currentTarget as HTMLInputElement).value) })}
            />
          </label>

          <label class="stm-slider-item">
            <div class="stm-slider-head">
              <span>卡片底色浓度</span>
              <b>{lab.opacity}%</b>
            </div>
            <input
              type="range"
              min="8"
              max="92"
              step="2"
              value={lab.opacity}
              onPointerDown={startSliderPeek}
              onTouchStart={startSliderPeek}
              onInput={(e) => updateStudioMaterialLab({ enabled: true, opacity: Number((e.currentTarget as HTMLInputElement).value) })}
            />
          </label>

          <label class="stm-slider-item">
            <div class="stm-slider-head">
              <span>斜向折射高光强度</span>
              <b>{lab.specular}%</b>
            </div>
            <input
              type="range"
              min="0"
              max="100"
              step="2"
              value={lab.specular}
              onPointerDown={startSliderPeek}
              onTouchStart={startSliderPeek}
              onInput={(e) => updateStudioMaterialLab({ enabled: true, specular: Number((e.currentTarget as HTMLInputElement).value) })}
            />
          </label>

          <label class="stm-slider-item">
            <div class="stm-slider-head">
              <span>玻璃卡片圆角</span>
              <b>{lab.radius}px</b>
            </div>
            <input
              type="range"
              min="4"
              max="28"
              step="1"
              value={lab.radius}
              onPointerDown={startSliderPeek}
              onTouchStart={startSliderPeek}
              onInput={(e) => updateStudioMaterialLab({ enabled: true, radius: Number((e.currentTarget as HTMLInputElement).value) })}
            />
          </label>
        </div>

        <div class="stm-folder-pills" style={{ marginTop: '10px' }}>
          <button type="button" class={`stm-pill ${lab.pierceBg ? 'active' : ''}`} onClick={() => updateStudioMaterialLab({ enabled: true, pierceBg: !lab.pierceBg })}>
            穿透聊天遮罩直看壁纸：{lab.pierceBg ? '开' : '关'}
          </button>
          <button type="button" class={`stm-pill ${lab.ambientMesh ? 'active' : ''}`} onClick={() => updateStudioMaterialLab({ enabled: true, ambientMesh: !lab.ambientMesh })}>
            三色弥散极光底景：{lab.ambientMesh ? '开' : '关'}
          </button>
          {lab.ambientMesh && (
            <label class="stm-color-seed" style={{ marginLeft: '4px' }}>
              <input type="color" value={lab.seedColor} onInput={(e) => updateStudioMaterialLab({ enabled: true, seedColor: (e.currentTarget as HTMLInputElement).value })} />
              <span>极光主色</span>
            </label>
          )}
        </div>

        <div class="stm-folder-pills" style={{ marginTop: '8px' }}>
          <button type="button" class={`stm-pill ${lab.scopeMessages ? 'active' : ''}`} onClick={() => updateStudioMaterialLab({ scopeMessages: !lab.scopeMessages })}>
            作用：消息卡片
          </button>
          <button type="button" class={`stm-pill ${lab.scopeInput ? 'active' : ''}`} onClick={() => updateStudioMaterialLab({ scopeInput: !lab.scopeInput })}>
            作用：底部输入栏
          </button>
          <button type="button" class={`stm-pill ${lab.scopeQr ? 'active' : ''}`} onClick={() => updateStudioMaterialLab({ scopeQr: !lab.scopeQr })}>
            作用：快捷回复胶囊
          </button>
          <button type="button" class={`stm-pill ${lab.scopePopups ? 'active' : ''}`} onClick={() => updateStudioMaterialLab({ scopePopups: !lab.scopePopups })}>
            作用：酒馆抽屉与弹窗
          </button>
        </div>
      </Section>
    </div>
  );
}

function CoverSlotThumb({ src, className = 'stm-cover-slot-thumb' }: { src: string; className?: string }) {
  const [failedSrc, setFailedSrc] = useState<string | null>(null);
  if (!src || failedSrc === src) {
    return (
      <span class={`${className} is-fallback`} title="原外链图片无法加载或当前未选背景">
        <i class="fa-solid fa-image" aria-hidden="true" />
      </span>
    );
  }
  return (
    <img
      class={className}
      src={src}
      alt=""
      loading="lazy"
      onError={() => setFailedSrc(src)}
    />
  );
}

interface StBgCandidate {
  key: string;
  path: string;
  label: string;
  thumb: string;
}

function isTransparentCover(bg: ReturnType<typeof currentChatBg>): boolean {
  return bg.path.replace(/^\//, '') === `backgrounds/${TRANSPARENT_BG}`;
}

function coverBackgroundName(bg: ReturnType<typeof currentChatBg>): string {
  return isTransparentCover(bg) ? '透明背景' : bg.name;
}

function describeCoverSlotSubtitle(sl: ScannedCssImage, rep: ReplacedCoverSlot | undefined, curBgName: string): string {
  const baseLoc = sl.propName?.startsWith('--') ? `${sl.selector} · ${sl.propName}` : sl.selector;
  if (!rep) return baseLoc;
  if (rep.mode === 'follow-st-bg') {
    return curBgName ? `已绑定跟随酒馆背景 · ${curBgName}` : '已绑定跟随酒馆背景（当前未选背景）';
  }
  if (rep.mode === 'st-bg') {
    return `已选酒馆背景 · ${rep.stBgLabel || rep.stBgPath || ''}`;
  }
  if (rep.origKB && rep.newKB) {
    return `已换本地图 (${rep.origKB}KB → ${rep.newKB}KB)`;
  }
  return '已替换本地图片';
}

function ThemeCoverPickerModal({
  themeName,
  slot,
  rep,
  onClose,
}: {
  themeName: string;
  slot: ScannedCssImage;
  rep: ReplacedCoverSlot | undefined;
  onClose: () => void;
}) {
  void bgTick.value;
  void bgFiles.value;
  const [search, setSearch] = useState('');
  const fileRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    void loadBgFiles();
  }, []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.stopPropagation();
        onClose();
      }
    };
    window.addEventListener('keydown', onKey, true);
    return () => window.removeEventListener('keydown', onKey, true);
  }, [onClose]);

  const curBg = currentChatBg();
  const char = currentCharacter();
  const charAvatar = String(char?.avatar ?? '');
  const uploads = chatUploads();
  const files = bgFiles.value;

  const candidates: StBgCandidate[] = [];
  if (charAvatar && charAvatar !== 'none') {
    const charPath = `characters/${charAvatar}`;
    candidates.push({
      key: `char:${charAvatar}`,
      path: charPath,
      label: `当前角色卡图 · ${String(char?.name || charAvatar)}`,
      thumb: ctx().getThumbnailUrl?.('avatar', charAvatar) ?? encodeCssAssetUrl(charPath),
    });
  }
  for (const up of uploads) {
    const rawName = (up.split('/').pop() ?? up).replace(/\.[^.]+$/, '');
    candidates.push({
      key: `up:${up}`,
      path: up,
      label: `本聊天 · ${rawName}`,
      thumb: encodeCssAssetUrl(up),
    });
  }
  for (const f of files) {
    const rawName = f.replace(/\.[^.]+$/, '');
    const bgPath = `backgrounds/${f}`;
    candidates.push({
      key: `bg:${f}`,
      path: bgPath,
      label: rawName,
      thumb: ctx().getThumbnailUrl?.('bg', f) ?? encodeCssAssetUrl(bgPath),
    });
  }

  const q = search.trim().toLowerCase();
  const filtered = q
    ? candidates.filter((c) => c.label.toLowerCase().includes(q) || c.path.toLowerCase().includes(q))
    : candidates;

  const isFollowing = rep?.mode === 'follow-st-bg';

  return (
    <div
      class="stm-style-editor-backdrop"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div class="stm-cover-picker-modal" role="dialog" aria-modal="true" aria-label={`换图：${slot.label}`}>
        <div class="stm-cover-picker-head">
          <b>换图 · {slot.label}</b>
          <button type="button" class="stm-ghost-pill" onClick={onClose} aria-label="关闭">
            <i class="fa-solid fa-xmark" aria-hidden="true" /> 关闭
          </button>
        </div>

        <div class="stm-cover-picker-body">
          <div class={`stm-cover-quick-card ${isFollowing ? 'is-active' : ''}`}>
            {isTransparentCover(curBg)
              ? <span class="stm-cover-slot-thumb is-transparent" aria-hidden="true" />
              : <CoverSlotThumb src={curBg.thumb} />}
            <div class="stm-cover-quick-main">
              <b>跟随酒馆当前背景</b>
              <small class="stm-cover-current-name" title={coverBackgroundName(curBg)}>
                {curBg.name ? `当前：${coverBackgroundName(curBg)}` : '当前未选背景'}
              </small>
              <small>跟随后，切换酒馆或单卡背景时自动同步。</small>
            </div>
            <div class="stm-cover-quick-acts">
              <button
                type="button"
                class="stm-ghost-pill primary"
                onClick={async () => {
                  await setThemeCoverFollowStBg(themeName, slot.url);
                  onClose();
                }}
              >
                {isFollowing ? '已绑定' : '跟随此背景'}
              </button>
              <button
                type="button"
                class="stm-ghost-pill"
                onClick={() => {
                  onClose();
                  if (nativeDrawersOn.value) openDrawer('backgrounds');
                  else openStarPortBackgrounds();
                }}
                title="打开背景画廊管理面板"
              >
                <i class="fa-solid fa-panorama" aria-hidden="true" /> 酒馆背景
              </button>
            </div>
          </div>

          <div class="stm-cover-quick-card">
            <div class="stm-cover-quick-main">
              <b>从本地上传</b>
              <small>
                {compressCoversDefault.value
                  ? '自动压缩为高清 WebP，GIF 动图保留原格式。'
                  : '按原文件格式存入本机浏览器'}
              </small>
            </div>
            <div class="stm-cover-quick-acts">
              <button
                type="button"
                class="stm-ghost-pill primary"
                onClick={() => fileRef.current?.click()}
              >
                <i class="fa-solid fa-upload" aria-hidden="true" /> 本地选图
              </button>
              <input
                ref={fileRef}
                type="file"
                accept="image/*"
                style={{ display: 'none' }}
                onChange={async (e) => {
                  const input = e.currentTarget as HTMLInputElement;
                  const f = input.files?.[0];
                  input.value = '';
                  if (f) {
                    await replaceThemeCoverSlot(themeName, slot.url, f);
                    onClose();
                  }
                }}
              />
            </div>
          </div>

          <div class="stm-cover-lib-head">
            <b>酒馆背景库（{filtered.length}）</b>
            {candidates.length > 6 && (
              <SearchField type="search"
                class="text_pole"
                aria-label="搜索背景名"
                placeholder="搜索背景名…"
                value={search}
                onSearch={setSearch}
              />
            )}
          </div>

          {!filtered.length ? (
            <small class="stn-muted">
              {candidates.length ? '没有匹配该名字的酒馆背景。' : '酒馆背景库暂无图片，可点上方「酒馆背景」面板上传或直接本地选图。'}
            </small>
          ) : (
            <div class="stm-cover-lib-grid">
              {filtered.map((item) => {
                const active = rep?.mode === 'st-bg' && rep.stBgPath === item.path;
                return (
                  <button
                    key={item.key}
                    type="button"
                    class={`stm-cover-lib-item ${active ? 'is-active' : ''}`}
                    title={item.label}
                    onClick={async () => {
                      await replaceThemeCoverWithStBg(themeName, slot.url, item.path, item.label);
                      onClose();
                    }}
                  >
                    <img class="stm-cover-lib-img" src={item.thumb} alt="" loading="lazy" />
                    <span class="stm-cover-lib-name">{item.label}</span>
                  </button>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export function CoversAndTextsPanel() {
  void studioTick.value;
  void bgTick.value;
  const [pickingSlot, setPickingSlot] = useState<ScannedCssImage | null>(null);
  const tName = !lookOn.value ? currentStTheme() : '';
  const { baseTheme, loading } = useStudioTheme(tName);

  if (tName && !baseTheme) return <Empty>{loading ? '正在读取主题内容…' : '暂时读不到这套美化，请在主题库刷新后重试。'}</Empty>;
  if (!tName || !baseTheme) {
    return (
      <Empty>
        请先切到一套酒馆第三方美化（如月色书房），即可自动扫描其中的背景插图与装饰文案。
        <div style={{ marginTop: '10px' }}>
          <button type="button" class="stm-ghost-pill primary" onClick={() => openStarPortBackgrounds()}>
            <i class="fa-solid fa-panorama" aria-hidden="true" /> 打开背景画廊
          </button>
        </div>
      </Empty>
    );
  }

  const css = String(baseTheme.custom_css ?? '');
  const slots = scanCssImages(css);
  const texts = scanCssDecorTexts(css);
  const mod = themeModsMap.value[tName] ?? {};
  const replacedCovers = mod.covers ?? {};
  const replacedTexts = mod.texts ?? {};
  const curBg = currentChatBg();
  const activeModalSlot = pickingSlot ? (slots.find((s) => s.url === pickingSlot.url) ?? pickingSlot) : null;

  return (
    <div class="stm-studio-stack">
      <Section
        title={`主题插图替换（共扫出 ${slots.length} 处图片）`}
        hint="自动提取当前美化 CSS 中的背景图、贴纸与装饰框；点「换图」可直接选用酒馆背景库、绑定跟随酒馆当前背景，或从本地相册上传（默认自动压成高清 WebP）。"
        actions={
          <>
            {Object.keys(replacedCovers).length > 0 && (
              <button type="button" class="stm-ghost-pill" onClick={() => void resetThemeCoverSlot(tName)}>
                全部还原
              </button>
            )}
            <button type="button" class="stm-ghost-pill primary" onClick={() => void exportModifiedStTheme(tName)}>
              <i class="fa-solid fa-download" aria-hidden="true" /> 导出改装主题 (.json)
            </button>
          </>
        }
      >
        <label class="stn-check-row">
          <input
            type="checkbox"
            class="stn-cb"
            checked={compressCoversDefault.value}
            onChange={(e) => setCompressCoversDefault((e.currentTarget as HTMLInputElement).checked)}
          />
          <span class="stn-check-text">
            <span>上传插图时默认开启 WebP 高清压缩</span>
            <small>大幅降低浏览器存档体积（GIF 动图自动跳过压缩）</small>
          </span>
        </label>

        {!slots.length ? (
          <small class="stn-muted">当前美化 CSS 中没有引用外部装饰图片。</small>
        ) : (
          <div class="stm-cover-slot-grid">
            {slots.map((sl) => {
              const rep = replacedCovers[sl.url];
              const previewUrl = getThemeCoverPreviewUrl(tName, sl.url, rep);
              return (
                <div key={sl.url} class={`stm-cover-slot-card ${rep ? 'is-replaced' : ''}`}>
                  <CoverSlotThumb src={previewUrl} />
                  <div class="stm-cover-slot-main">
                    <b>{sl.label}</b>
                    <small class="stn-muted">{describeCoverSlotSubtitle(sl, rep, coverBackgroundName(curBg))}</small>
                  </div>
                  <div class="stm-greet-acts">
                    <button
                      type="button"
                      class="stm-ghost-pill primary"
                      onClick={() => setPickingSlot(sl)}
                    >
                      换图
                    </button>
                    {rep && (
                      <button type="button" class="stm-ghost-pill" onClick={() => void resetThemeCoverSlot(tName, sl.url)}>
                        还原
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </Section>

      {activeModalSlot && (
        <ThemeCoverPickerModal
          themeName={tName}
          slot={activeModalSlot}
          rep={replacedCovers[activeModalSlot.url]}
          onClose={() => setPickingSlot(null)}
        />
      )}

      <Section
        title={`装饰文案改写（共扫出 ${texts.length} 处）`}
        hint="直接改写当前美化里的英文标语、署名角标或顶部装饰字，编辑框随字数自动撑高。"
      >
        {!texts.length ? (
          <small class="stn-muted">当前美化 CSS 中没有检测到可改写的装饰文字。</small>
        ) : (
          <div class="stm-studio-stack">
            {texts.map((tx) => {
              const cur = tx.selector in replacedTexts ? replacedTexts[tx.selector] : tx.origText;
              const changed = tx.selector in replacedTexts;
              return (
                <div key={tx.selector} class="stm-decor-text-card">
                  <div class="stm-greet-title-row" style={{ justifyContent: 'space-between' }}>
                    <span>
                      <b>{tx.label}</b> <small class="stn-muted">{tx.selector}</small>
                    </span>
                    {changed && (
                      <button type="button" class="stm-ghost-pill" onClick={() => updateThemeDecorText(tName, tx.selector, null)}>
                        还原原文
                      </button>
                    )}
                  </div>
                  <textarea
                    class="text_pole stm-auto-textarea"
                    rows={Math.min(8, Math.max(1, cur.split('\n').length))}
                    value={cur}
                    onInput={(e) => updateThemeDecorText(tName, tx.selector, (e.currentTarget as HTMLTextAreaElement).value)}
                  />
                </div>
              );
            })}
          </div>
        )}
      </Section>
    </div>
  );
}
