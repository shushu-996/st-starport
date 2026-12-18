import { AppearanceFold } from './AppearanceFold';
import { ColorCodeField } from './ColorCodeField';
import { parseColorCode } from '../../core/colorCode';
import { ReadingInkPanel, resetPalette } from './ReadingPalette';
import { paperLayout } from '../../look/paperLayout';
import { compact } from '../../shell/Shell';
import { paperProfile } from '../../look/paperLayout';
import { isSeries, series, type Series } from '../../core/portraitSeries';
import { PortraitPicker } from './PortraitPicker';
import { activeAvatarMode, avatarForTheme, DEFAULT_BIG_AVATAR, normalizeBigAvatarConfig, type BigAvatarConfig } from '../../core/themeCssScan';
import { CheckRow, SegmentChoices } from '../common';
import { SearchField } from '../SearchField';
import { useEffect, useMemo, useRef, useState } from 'preact/hooks';
import {
  MATERIAL_LAB_PRESETS,
  scanCssHardcodedColors,
} from '../../core/materialLab';
import {
  encodeCssAssetUrl,
  generateHarmonyPalette,
  INSTANT_SLICED_FONTS,
  DEFAULT_TYPOGRAPHY, bodyInsets, bodyPresets, parseReadingValue, readingControlSpec, readingFields, type ReadingField,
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
  resetStudioMaterialLab,
  resetStudioTypo,
  resetThemeCoverSlot,
  selectStudioFont,
  setCompressCoversDefault,
  setNativeStAvatarStyle,
  switchAvatarDraft,
  setThemeCoverFollowStBg,
  studioBigAvatar,
  studioFonts,
  studioMaterialLab,
  studioTick,
  studioTypo,
  currentTypography,
  themeModsMap, currentPaperSwatches,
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
  ...(Object.keys(series) as Series[]).map(id => ({id,label:series[id][0],desc:`角色 · ${series[id][1]}　／　我 · ${series[id][2]}`})),
  { id: 'banner', label: '全画幅大卡头', desc: '竖幅插画卡头风：可拉高至 620px 全画幅立绘，底部奶油渐隐配居中衬线角色名与月相饰线' },
  { id: 'polaroid', label: '拍立得手账贴', desc: '手账拼贴风：左侧微倾白边胶带拍立得相片 + 右侧叠压花体眉题便签卡，下方全宽正文' },
  { id: 'poster', label: '杂志三联海报', desc: '海报封面风：三联错落竖条切割立绘 + 避开五官的半透明杂志大标题（如 Tavern.），正文铺满下方' },
  { id: 'side-portrait', label: '侧边渐隐立绘', desc: '无框直融本楼层：抛弃多余卡片外框，左侧立绘直接贴合本楼层并向右沿+下沿柔和渐隐消失，五官通透且正文整齐对齐' },
  { id: 'top-center', label: '顶置居中', desc: '小红书手账风：高清大头与角色名居中置顶，正文 100% 全宽铺开' },
  { id: 'top-left', label: '顶置居左', desc: '轻小说名片风：左上圆角大头像配右侧大号名字与时间线，下方全宽正文' },
];

const RECT_AVATAR_NOTE = '激活第三方大头美化';
const ST_AVATAR_STYLES: { code: number; label: string; note?: string }[] = [
  { code: 1, label: '长方形', note: RECT_AVATAR_NOTE },
  { code: 0, label: '圆形' },
  { code: 3, label: '圆角' },
  { code: 2, label: '直角' },
];

export function BigAvatarStudioCard() {
  void studioTick.value;
  const applied = studioBigAvatar.value;
  const {portrait,portraitLabel} = paperProfile.value;
  const {paperPortrait:exclusive, alwaysSmall:small} = avatarForTheme(applied,portrait);
  const [cfg, setDraft] = useState(applied);
  useEffect(() => setDraft(applied), [applied]);
  const change = (patch: Partial<BigAvatarConfig>) => setDraft(old => normalizeBigAvatarConfig({...old,...patch}));
  // The default and normalized objects have different key orders on a fresh install.
  const changed = applied !== cfg &&
    JSON.stringify(normalizeBigAvatarConfig(applied)) !== JSON.stringify(normalizeBigAvatarConfig(cfg));
  const previewSmall = small || (!!portrait && cfg.paperPortrait === portrait);
  const activeMeta = BIG_AVATAR_MODES.find((m) => m.id === activeAvatarMode(cfg)) ?? BIG_AVATAR_MODES[0];
  const isBanner = cfg.mode === 'banner';
  const isPoster = cfg.mode === 'poster';
  const externalThemeOn = !lookOn.value && !portrait;
  const stAvStyle = readNativeStAvatarStyle();

  const focusHint = cfg.focusY <= 28 ? '偏上·防切头' : cfg.focusY >= 68 ? '偏下' : '居中';
  const radiusHint = cfg.radius >= 48 ? '正圆' : cfg.radius >= 18 ? '方圆' : cfg.radius === 0 ? '直角' : '圆角卡';

  return (
    <Section
      title="头像选择和设置"
      hint="默认仅放大最新两楼。高清原图防糊始终开启，原图加载失败时保留缩略图。"
      actions={!previewSmall && <button data-stn-intent="reset" type="button" class="stm-ghost-pill" onClick={() => setDraft(switchAvatarDraft({...DEFAULT_BIG_AVATAR,smallMode:cfg.smallMode,paperPortrait:cfg.paperPortrait},cfg.mode))}>恢复默认</button>}
    >
      <CheckRow label="始终使用小头像" checked={small}
        detail={portrait ? '未选过小头像款式时默认用「'+portraitLabel+'」。关闭后恢复原版式。' : '所有楼层都用下方选的小头像款式。关闭后恢复原版式。'}
        onChange={alwaysSmall => updateStudioBigAvatar(exclusive ? {alwaysSmall,paperPortrait:undefined} : {alwaysSmall})}/>
      <PortraitPicker key={portrait} portrait={portrait} portraitLabel={portraitLabel} cfg={cfg} change={change} modes={BIG_AVATAR_MODES}
        choose={mode => setDraft(switchAvatarDraft(cfg,mode))} description={activeMeta.desc}
        applied={exclusive ? portraitLabel : BIG_AVATAR_MODES.find(m => m.id===activeAvatarMode(applied))?.label ?? ''} changed={changed}
        apply={()=>updateStudioBigAvatar(cfg)} cancel={()=>setDraft(applied)} />
      {!previewSmall && cfg.mode === 'off' && externalThemeOn && (
        <div class="stm-avatar-fit" style={{ marginTop: '10px', display: 'flex', flexDirection: 'column', gap: '8px' }}>
          <div class="stm-folder-pills stm-avatar-fit-actions">
            <button
              type="button"
              aria-pressed={cfg.autoFitExternal}
              data-stn-action="choice"
              class={`stm-pill ${cfg.autoFitExternal ? 'active' : ''}`}
              onClick={() => change({ autoFitExternal: !cfg.autoFitExternal })}
              title="自动识别拍立得/大相框内头像缩成 50px 小方块的情况，自动开启长方形档位并 100% 铺满相框"
            >
              <i class="fa-solid fa-expand" aria-hidden="true" /> 自动铺满大头相框<span class="stm-avatar-fit-state"><span>：</span>{cfg.autoFitExternal ? '开' : '关'}</span>
            </button>
            <button data-stn-intent="check"
              type="button"
              class="stm-pill"
              data-stn-action="secondary"
              data-avatar-action="recheck"
              onClick={recheckExternalAvatarFit}
              title="立即重新测量当前聊天框里的主题相框并铺满头像"
            >
              <i class="fa-solid fa-wand-magic-sparkles" aria-hidden="true" /> 重新检测适配
            </button>
          </div>

          <div data-stn-part="visual-choices" class="stm-folder-pills stm-avatar-shapes" role="group" aria-label="头像形状">
            {ST_AVATAR_STYLES.map((st) => (
              <button
                key={st.code}
                type="button"
                data-avatar-shape={st.code}
                data-stn-action="choice"
                aria-pressed={stAvStyle === st.code}
                class={`stm-pill ${stAvStyle === st.code ? 'active' : ''}`}
                onClick={() => setNativeStAvatarStyle(st.code)}
              >
                {st.label}{st.note && <span class="stm-avatar-inline-note">（{st.note}）</span>}
              </button>
            ))}
            <small class="stm-avatar-shape-hint" style={{ display: 'var(--stn-shape-hint, none)' }}>
              选择长方形可{RECT_AVATAR_NOTE}。
            </small>
          </div>

          <div class="stm-slider-grid" style={{ marginTop: '4px' }}>
            <label class="stm-slider-item">
              <div class="stm-slider-head">
                <span>外部美化头像缩放</span>
                <b>{cfg.autoFitExternal && cfg.externalScale === 100 ? '100% · 自动铺满' : `${cfg.externalScale}%`}</b>
              </div>
              <input data-stn-part="range"
                type="range"
                min="50"
                max="220"
                step="2"
                value={cfg.externalScale}
                onInput={(e) => change({ externalScale: Number((e.currentTarget as HTMLInputElement).value) })}
              />
            </label>

            <label class="stm-slider-item">
              <div class="stm-slider-head">
                <span>竖图上下对焦</span>
                <b>{cfg.focusY}% · {focusHint}</b>
              </div>
              <input data-stn-part="range"
                type="range"
                min="0"
                max="100"
                step="2"
                value={cfg.focusY}
                onInput={(e) => change({ focusY: Number((e.currentTarget as HTMLInputElement).value) })}
              />
            </label>
          </div>

          <small class="stn-muted">
            {cfg.autoFitExternal ? '已开启自动铺满，头像会适应相框大小。' : '已关闭自动铺满。'}可拖动滑块微调头像大小和脸部位置。
          </small>
        </div>
      )}

      {!previewSmall && cfg.mode !== 'off' && !isSeries(cfg.mode) && (
        <>
          <div class="stm-slider-grid" style={{ marginTop: '10px' }}>
            {isPoster ? (
              <label class="stm-slider-item">
                <div class="stm-slider-head">
                  <span>海报总高度</span>
                  <b>{cfg.posterHeight}px</b>
                </div>
                <input data-stn-part="range"
                  type="range"
                  min="220"
                  max="520"
                  step="4"
                  value={cfg.posterHeight}
                  onInput={(e) => change({ posterHeight: Number((e.currentTarget as HTMLInputElement).value) })}
                />
              </label>
            ) : isBanner ? (
              <label class="stm-slider-item">
                <div class="stm-slider-head">
                  <span>大卡头高度</span>
                  <b>{cfg.bannerHeight}px</b>
                </div>
                <input data-stn-part="range"
                  type="range"
                  min="80"
                  max="620"
                  step="4"
                  value={cfg.bannerHeight}
                  onInput={(e) => change({ bannerHeight: Number((e.currentTarget as HTMLInputElement).value) })}
                />
              </label>
            ) : (
              <label class="stm-slider-item">
                <div class="stm-slider-head">
                  <span>{cfg.mode === 'side-portrait' ? '侧边立绘尺寸' : cfg.mode === 'polaroid' ? '拍立得相纸尺寸' : '头像尺寸'}</span>
                  <b>{cfg.size}px</b>
                </div>
                <input data-stn-part="range"
                  type="range"
                  min="52"
                  max="180"
                  step="2"
                  value={cfg.size}
                  onInput={(e) => change({ size: Number((e.currentTarget as HTMLInputElement).value) })}
                />
              </label>
            )}

            <label class="stm-slider-item">
              <div class="stm-slider-head">
                <span>脸部上下对焦</span>
                <b>{cfg.focusY}%（{focusHint}）</b>
              </div>
              <input data-stn-part="range"
                type="range"
                min="0"
                max="100"
                step="1"
                value={cfg.focusY}
                onInput={(e) => change({ focusY: Number((e.currentTarget as HTMLInputElement).value) })}
              />
            </label>

            {isPoster ? (
              <label class="stm-slider-item">
                <div class="stm-slider-head">
                  <span>标题半透明度</span>
                  <b>{cfg.posterTitleOpacity}%</b>
                </div>
                <input data-stn-part="range"
                  type="range"
                  min="10"
                  max="95"
                  step="1"
                  value={cfg.posterTitleOpacity}
                  onInput={(e) => change({ posterTitleOpacity: Number((e.currentTarget as HTMLInputElement).value) })}
                />
              </label>
            ) : isBanner ? (
              <label class="stm-slider-item">
                <div class="stm-slider-head">
                  <span>卡片外框圆角</span>
                  <b>{cfg.bannerRadius}px</b>
                </div>
                <input data-stn-part="range"
                  type="range"
                  min="0"
                  max="28"
                  step="1"
                  value={cfg.bannerRadius}
                  onInput={(e) => change({ bannerRadius: Number((e.currentTarget as HTMLInputElement).value) })}
                />
              </label>
            ) : cfg.mode !== 'side-portrait' ? (
              <label class="stm-slider-item">
                <div class="stm-slider-head">
                  <span>头像圆角形状</span>
                  <b>{cfg.radius}%（{radiusHint}）</b>
                </div>
                <input data-stn-part="range"
                  type="range"
                  min="0"
                  max="50"
                  step="1"
                  value={cfg.radius}
                  onInput={(e) => change({ radius: Number((e.currentTarget as HTMLInputElement).value) })}
                />
              </label>
            ) : null}

            <label class="stm-slider-item">
              <div class="stm-slider-head">
                <span>底层头像暗纹</span>
                <b>{cfg.watermarkOpacity > 0 ? `${cfg.watermarkOpacity}%` : '关闭（可拉开）'}</b>
              </div>
              <input data-stn-part="range"
                type="range"
                min="0"
                max="28"
                step="1"
                value={cfg.watermarkOpacity}
                onInput={(e) => change({ watermarkOpacity: Number((e.currentTarget as HTMLInputElement).value) })}
              />
            </label>
          </div>

          {(isPoster) && (
            <label class="stn-field" style={{ marginTop: '8px', marginBottom: 0 }}>
              <span class="stn-field-label">{'海报杂志标题（留空可隐藏）'}</span>
              <input
                class="text_pole"
                type="text"
                maxLength={40}
                placeholder={'Tavern.'}
                value={cfg.posterTitle}
                onInput={(e) => change({ posterTitle: (e.currentTarget as HTMLInputElement).value })}
              />
            </label>
          )}

          {!isBanner && cfg.mode !== 'side-portrait' && (
            <div class="stm-folder-pills" style={{ marginTop: '8px' }}>
              <button
                type="button"
                class={`stm-pill ${cfg.cardFrame ? 'active' : ''}`}
                onClick={() => change({ cardFrame: !cfg.cardFrame })}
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
                  <button type="button" class={`stm-pill ${cfg.radius === 50 ? 'active' : ''}`} onClick={() => change({ radius: 50 })}>正圆 50%</button>
                  <button type="button" class={`stm-pill ${cfg.radius === 22 ? 'active' : ''}`} onClick={() => change({ radius: 22 })}>方圆 22%</button>
                  <button type="button" class={`stm-pill ${cfg.radius === 12 ? 'active' : ''}`} onClick={() => change({ radius: 12 })}>圆角卡 12%</button>
                  <button type="button" class={`stm-pill ${cfg.frameGlow ? 'active' : ''}`} onClick={() => change({ frameGlow: !cfg.frameGlow })}>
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

// Only the body-size slider needs the chat behind the sheet. Use one pointer
// lifecycle for mouse, pen and touch, even when the gesture ends off-screen.
function previewBodySize(event: PointerEvent): () => void {
  const pointerId = event.pointerId;
  const listeners = new AbortController();
  const options = { capture: true, signal: listeners.signal };
  const root = document.documentElement;
  const end = () => {
    if (listeners.signal.aborted) return;
    listeners.abort();
    root.classList.remove('stm-slider-peeking');
  };
  const release = (e: PointerEvent) => { if (e.pointerId === pointerId) end(); };
  root.classList.add('stm-slider-peeking');
  window.addEventListener('pointerup', release, options);
  window.addEventListener('pointercancel', release, options);
  window.addEventListener('lostpointercapture', release, options);
  window.addEventListener('blur', end, { signal: listeners.signal });
  window.addEventListener('pagehide', end, options);
  document.addEventListener('visibilitychange', end, options);
  return end;
}

function ReadingControl({field}: {field: ReadingField}) {
  const layout = compact.value;
  const {label, unit, min, max, rangeMin, rangeMax, step} = readingControlSpec(field, layout);
  const value = currentTypography.value[field] ?? 0;
  const automatic = value < min;
  const follow = field === 'menuFontSize' ? '跟随正文' : '跟随主题';
  const size = layout ? paperProfile.value.chatSize : paperProfile.value.desktopSize;
  const fallback = field === 'fontSize' && size ? '主题 ' + size : follow;
  const [draft, setDraft] = useState<string | null>(null);
  const original = useRef(value);
  const stopPreview = useRef<(() => void) | undefined>(undefined);
  useEffect(() => () => stopPreview.current?.(), []);
  const invalid = draft !== null && parseReadingValue(field, draft, layout) === undefined;
  function apply(next: number) {
    if (layout === compact.peek() && next !== currentTypography.peek()[field]) updateStudioTypo({[field]: next});
  }
  function edit(text: string) {
    setDraft(text);
    const next = parseReadingValue(field, text, layout);
    if (text.trim() && next !== undefined) apply(next);
  }
  return (
    <div class="stm-slider-item stm-reading-control">
      <label class="stm-slider-head">
        <span>{label}</span>
        <input
          class="text_pole stm-reading-number" type="text" inputMode="decimal" enterKeyHint="done"
          aria-label={label} aria-invalid={invalid} autoComplete="off" spellcheck={false}
          placeholder={fallback} title={`${min} 至 ${max} ${unit}，清空${follow}`}
          value={draft ?? (automatic ? '' : String(value))}
          onFocus={e=>{original.current=value; e.currentTarget.select()}}
          onInput={e=>edit(e.currentTarget.value)}
          onBlur={e=>{
            apply(parseReadingValue(field,e.currentTarget.value, layout) ?? original.current);
            setDraft(null);
          }}
          onKeyDown={e=>{
            if (e.isComposing || (e.key !== 'Enter' && e.key !== 'Escape')) return;
            e.preventDefault();
            e.stopPropagation();
            if (e.key === 'Escape') e.currentTarget.value=String(original.current);
            e.currentTarget.blur();
          }}
        />
        <span>{unit}</span>
      </label>
      {invalid && <small role="alert">请输入 {min} 至 {max} 之间的数字</small>}
      <input data-stn-part="range"
        type="range" min={rangeMin} max={rangeMax} step={step}
        value={automatic ? rangeMin : Math.min(value,rangeMax)}
        aria-label={label+'滑杆'} aria-valuetext={automatic ? fallback : value+unit}
        onPointerDown={field === 'fontSize' ? e => {
          if (!e.isPrimary || e.button !== 0) return;
          stopPreview.current?.();
          stopPreview.current = previewBodySize(e);
        } : undefined}
        onInput={e=>{
          const next=Number(e.currentTarget.value);
          setDraft(null);
          apply(next < min ? DEFAULT_TYPOGRAPHY[field] ?? 0 : next);
        }}
      />
    </div>
  );
}

function FontRow({ name, source, active, onSelect, onRemove }: {
  name: string; source: string; active: boolean; onSelect: () => void; onRemove?: () => void;
}) {
  return (
    <div class={`stm-font-row${active ? ' is-active' : ''}`}>
      <button type="button" class="stm-font-select" title={name} aria-pressed={active} onClick={() => { if (!active) onSelect(); }}>
        <span class="stm-font-meta">
          <b class="stm-font-name">{name}</b>
          <small>{source}</small>
        </span>
        <span class="stm-font-state">{active ? <><i class="fa-solid fa-check" aria-hidden="true" /> 在用</> : '启用'}</span>
      </button>
      {onRemove && (
        <button data-stn-intent="delete" data-stn-part="icon" type="button" class="stm-font-delete" aria-label={`删除字体「${name}」`} onClick={onRemove}>
          <i class="fa-solid fa-trash-can" aria-hidden="true" />
        </button>
      )}
    </div>
  );
}

function BodyLayout() {
  const typo = studioTypo.value;
  const insets = bodyInsets(typo);
  const align = typo.justifyText ? 'justify' : typo.bodyAlign;
  const left = insets?.left ?? 2;
  const right = insets?.right ?? 2;
  const lineChoices = [
    ['left','左对齐'], ['center','居中'], ['right','右对齐'], ['justify','两端对齐'],
  ] as const;
  const reset = () => updateStudioTypo({bodyLeft:undefined,bodyRight:undefined});
  return (
    <AppearanceFold id="layout" title="正文位置" hint="调整整块正文在消息中的位置。满屏会用足可用宽度，保留主题外框。"
      actions={<button type="button" class="stm-ghost-pill" disabled={!insets} onClick={reset}>跟随主题</button>}>
      <div class="stm-body-layout">
        <div class="stm-rsp-scope-seg stm-body-options" data-stn-part="segments" role="group" aria-label="正文位置">
          {bodyPresets.map(p => {
            const active = insets?.left === p.left && insets.right === p.right;
            return <button key={p.label} type="button" class={active ? 'on' : ''} aria-pressed={active}
              onClick={() => updateStudioTypo({bodyLeft:p.left, bodyRight:p.right})}>{p.label}</button>;
          })}
        </div>
        <div class="stm-body-sample" aria-hidden="true">
          <div style={{marginLeft:left+'%',marginRight:right+'%',textAlign:align ?? 'left'}}>
            <i/><i/><i/>
          </div>
        </div>
        <div class="stm-slider-item">
          {(['left','right'] as const).map(side => {
            const label = side === 'left' ? '左留白' : '右留白';
            const value = side === 'left' ? left : right;
            return <label key={side} data-stn-frame="none" class="stm-body-inset">
              <span>{label}</span>
              <input data-stn-part="range" type="range" min="0" max="25" step="0.5" value={value} aria-label={label}
                aria-valuetext={insets ? value+'%' : '跟随主题'}
                onInput={e => {
                  const n = Number(e.currentTarget.value);
                  updateStudioTypo({bodyLeft:side === 'left' ? n : left,bodyRight:side === 'right' ? n : right});
                }} />
              <b>{insets ? value+'%' : '自动'}</b>
            </label>;
          })}
        </div>
        <div class="stm-slider-head">
          <b data-stn-part="group-title">段落对齐</b>
          <button type="button" class="stm-ghost-pill" disabled={!align} onClick={() => updateStudioTypo({bodyAlign:undefined,justifyText:false})}>默认对齐</button>
        </div>
        {typo.firstLineIndent && (align === 'center' || align === 'right') &&
          <small class="stn-muted">居中或右对齐时暂不缩进，切回后恢复。</small>}
        <SegmentChoices label="段落对齐" options={lineChoices} value={align}
          onSelect={id => updateStudioTypo({bodyAlign:id === 'justify' ? undefined : id,justifyText:id === 'justify'})}/>
      </div>
    </AppearanceFold>
  );
}

export function FontsTypoPanel() {
  const fonts = studioFonts.value;
  const available = INSTANT_SLICED_FONTS.filter(p => !fonts.some(f => f.id === p.id || f.url === p.url));
  const curFont = activeFontId.value;
  const typo = currentTypography.value;
  const fileRef = useRef<HTMLInputElement>(null);
  const [addingWeb, setAddingWeb] = useState(false);
  const [webName, setWebName] = useState('');
  const [webUrl, setWebUrl] = useState('');
  const [webFam, setWebFam] = useState('');

  const hasTypoMod = Boolean(
    typo.fontSize > 0 ||
    (typo.menuFontSize ?? 0) > 0 ||
    typo.lineHeight > 0 ||
    typo.paraGap >= 0 ||
    typo.letterSpacing > -10 ||
    typo.boldBody ||
    typo.firstLineIndent ||
    bodyInsets(typo) || typo.bodyAlign || typo.justifyText ||
    typo.uprightItalics ||
    (typo.quoteDeco && typo.quoteDeco !== 'none') ||
    (typo.emDeco && typo.emDeco !== 'none') ||
    typo.customBodyColor ||
    typo.customQuoteColor ||
    typo.customEmColor,
  );

  return (
    <div class="stm-studio-stack">
      <AppearanceFold id="type"
        title="字号与排版" summary={typo.fontSize ? typo.fontSize + " px" : "跟随主题"}
        hint={`正在调整${compact.value ? '手机和平板' : '电脑'}字号，切换布局时自动切换字号。间距等排版设置共用。` +
          (paperLayout.value
            ? `思维链跟随正文。菜单字号控制书架、侧栏、聊天信息和工具面板，清空后跟随正文（最高 ${readingControlSpec('menuFontSize', compact.value).max}px）。`
            : '点数值可输入小数，清空后跟随主题。拖动正文字号可预览聊天。')}
        actions={hasTypoMod ? (
          <button data-stn-intent="reset" type="button" class="stm-ghost-pill" onClick={resetStudioTypo}>
            <i class="fa-solid fa-rotate-left" aria-hidden="true" /> 恢复默认排版
          </button>
        ) : undefined}
      >
        <div data-stn-frame="none" class="stm-slider-grid stm-reading-grid">
          {(Object.keys(readingFields) as ReadingField[]).map(field =>
            (field !== 'menuFontSize' || paperLayout.value) && <ReadingControl key={field + compact.value} field={field}/>
          )}
        </div>

        <div class="stm-folder-pills" style={{ marginTop: '10px' }}>
          <button
            type="button"
            class={`stm-pill ${typo.boldBody ? 'active' : ''}`}
            aria-pressed={!!typo.boldBody}
            onClick={() => updateStudioTypo({ boldBody: !typo.boldBody })}
          >
            <i class="fa-solid fa-bold" aria-hidden="true" /> 正文加粗：{typo.boldBody ? '开' : '关'}
          </button>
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
            class={`stm-pill ${typo.uprightItalics ? 'active' : ''}`}
            onClick={() => updateStudioTypo({ uprightItalics: !typo.uprightItalics })}
            title="将 *内心独白/动作旁白* 的斜体汉字转为端正正体，避免手机屏倾斜发虚"
          >
            <i class="fa-solid fa-font" aria-hidden="true" /> 斜体转端正汉字：{typo.uprightItalics ? '开' : '关'}
          </button>
        </div>
      </AppearanceFold>

      <BodyLayout />

      <AppearanceFold id="fontInk" title="文字颜色与段落试读">
        <ReadingInkPanel />
      </AppearanceFold>

      <AppearanceFold id="decorations"
        title="对白与旁白装饰"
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
                aria-pressed={active}
                title={r.desc}
                onClick={() => updateStudioTypo(r.patch)}
              >
                <span style={{ display: 'inline-block', width: '8px', height: '8px', borderRadius: '50%', background: r.patch.customQuoteColor, marginRight: '4px' }} />
                {r.label}
              </button>
            );
          })}
        </div>


        <div style={{ display: 'flex', flexDirection: 'column', gap: '6px', marginTop: '10px' }}>
          <div class="stm-folder-pills">
            <small class="stn-muted" style={{ alignSelf: 'center', marginRight: '4px' }}>对话引号装饰：</small>
            {TEXT_DECO_CHOICES.map((d) => (
              <button
                key={`q_${d.id}`}
                type="button"
                class={`stm-pill ${(typo.quoteDeco ?? 'none') === d.id ? 'active' : ''}`}
                aria-pressed={(typo.quoteDeco ?? 'none') === d.id}
                data-text-deco={d.id}
                onClick={() => updateStudioTypo({ quoteDeco: d.id })}
              >
                <span>{d.label}</span>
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
                aria-pressed={(typo.emDeco ?? 'none') === d.id}
                data-text-deco={d.id}
                onClick={() => updateStudioTypo({ emDeco: d.id })}
              >
                <span>{d.label}</span>
              </button>
            ))}
          </div>
        </div>
      </AppearanceFold>

      <AppearanceFold id="fonts" title="自定义字体库" summary={fonts.find(f => f.id === curFont)?.name || "跟随主题"} bookmark>
        <div class="stm-font-library">
          <div class="stm-font-pair stm-font-scope" data-stn-part="segments" role="group" aria-label="字体作用范围">
            {(['chat', 'all'] as const).map(scope => (
              <button key={scope} type="button" aria-pressed={typo.scope === scope}
                onClick={() => updateStudioTypo({ scope })}>
                {scope === 'chat' ? '仅聊天正文' : '全局界面'}
              </button>
            ))}
          </div>
          <div class="stm-font-pair">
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
            <button type="button" class="stm-ghost-pill" aria-expanded={addingWeb} onClick={() => setAddingWeb(!addingWeb)}>
              <i class="fa-solid fa-link" aria-hidden="true" /> 网络字体
            </button>
            <button data-stn-intent="import" type="button" class="stm-ghost-pill" onClick={() => fileRef.current?.click()}>
              <i class="fa-solid fa-upload" aria-hidden="true" /> 导入本地
            </button>
          </div>
          {addingWeb && (
            <div data-stn-part="subsection" class="stm-studio-editor-box stm-font-web">
              <div class="stm-font-fields">
                <label class="stn-field">
                  <span class="stn-field-label">显示名称</span>
                  <input class="text_pole" type="text" placeholder="霞鹜文楷" value={webName} onInput={(e) => setWebName((e.currentTarget as HTMLInputElement).value)} />
                </label>
                <label class="stn-field">
                  <span class="stn-field-label">字体族名（CSS 链接需填写）</span>
                  <input class="text_pole" type="text" placeholder="LXGW WenKai" value={webFam} onInput={(e) => setWebFam((e.currentTarget as HTMLInputElement).value)} />
                </label>
              </div>
              <label class="stn-field">
                <span class="stn-field-label">字体文件或 CSS 地址</span>
                <input class="text_pole" type="url" placeholder="https://.../result.css 或 .woff2" value={webUrl} onInput={(e) => setWebUrl((e.currentTarget as HTMLInputElement).value)} />
              </label>
              <div class="stm-font-pair">
                <button type="button" class="stm-ghost-pill" onClick={() => setAddingWeb(false)}>取消</button>
                <button data-stn-intent="add"
                  type="button"
                  class="stm-ghost-pill"
                  disabled={!webUrl.trim()}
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
          <div class="stm-font-list">
            <FontRow name="默认字体" source="跟随酒馆与主题" active={!curFont} onSelect={() => void selectStudioFont('')} />
            {fonts.map(f => (
              <FontRow key={f.id} name={INSTANT_SLICED_FONTS.some(p => p.id === f.id) ? f.name.replace(/（分片秒开）$/, '') : f.name} active={curFont === f.id}
                source={f.kind === 'local' ? (f.serverPath ? '本地 · 已同步' : '本地 · 仅当前浏览器') : '网络字体'}
                onSelect={() => void selectStudioFont(f.id)} onRemove={() => void deleteStudioFont(f.id)} />
            ))}
          </div>
          {available.length > 0 && (
            <div class="stm-font-cloud">
              <b data-stn-part="group-title">按需加载的云字体</b>
              {available.map(pf => (
                <button type="button" key={pf.id} title={pf.desc} onClick={() => void useInstantSlicedFont(pf)}>
                  <i class="fa-solid fa-bolt" aria-hidden="true" />
                  <span>{pf.name.replace(/（分片秒开）$/, '')}</span>
                  <span>启用</span>
                </button>
              ))}
            </div>
          )}
          <small class="stn-muted">排版和字体自动同步到酒馆。上传超限时，字体只保存在当前浏览器。</small>
        </div>
      </AppearanceFold>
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

  const rawCss = String(baseTheme?.custom_css ?? '');
  const scannedHardcoded = useMemo(() => scanCssHardcodedColors(rawCss).slice(0, 28), [rawCss]);
  if (tName && !baseTheme) return <Empty>{loading ? '正在读取主题内容…' : '暂时读不到这套美化，请在主题库刷新后重试。'}</Empty>;
  if (!tName || !baseTheme) {
    return <Empty>当前处于星航内置外观模式；请先在「主题库」切到任意一套酒馆第三方美化（如月色书房），即可对其实时改色重映射。</Empty>;
  }

  const pal = { ...themeModsMap.value[tName]?.palette, ...currentPaperSwatches(tName) };
  const fields: { key: 'blurTint' | 'chatTint' | 'mainText' | 'italicsText' | 'quoteText'; label: string; fallback: string }[] = [
    { key: 'blurTint', label: '面板底色', fallback: String(baseTheme.blur_tint_color || '#f3f1ec') },
    { key: 'chatTint', label: '聊天区底色', fallback: String(baseTheme.chat_tint_color || '#f7f5f0') },
    { key: 'mainText', label: '正文主字色', fallback: String(baseTheme.main_text_color || '#262421') },
    { key: 'italicsText', label: '动作 / 旁白斜体', fallback: String(baseTheme.italics_text_color || '#6e6a63') },
    { key: 'quoteText', label: '引号对白字色', fallback: String(baseTheme.quote_text_color || '#3f362c') },
  ];

  const toHex6 = (raw: string): string => {
    const parsed = parseColorCode(raw);
    if (parsed) return parsed;
    const m = raw.trim().match(/^#([0-9a-f]{6})/i);
    if (m) return `#${m[1]}`;
    const rgb = raw.match(/rgba?\(\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)/i);
    if (rgb) {
      const h = (n: string) => Math.min(255, Number(n)).toString(16).padStart(2, '0');
      return `#${h(rgb[1])}${h(rgb[2])}${h(rgb[3])}`;
    }
    return '#888888';
  };

  const hueShift = Number(pal.hueShift || 0);
  const colorMap = pal.colorMap ?? {};

  return (
    <div class="stm-studio-stack">
      <AppearanceFold id="themePalette"
        title="主题调色盘" summary={tName}
        hint="无损覆盖当前美化的五大核心色值（不破坏原主题文件），可随时一键还原或导出为新主题。"
        actions={
          <>
            <button type="button" class="stm-ghost-pill" onClick={() => resetPalette(tName)}>
              <i class="fa-solid fa-rotate-left" aria-hidden="true" /> 还原原色
            </button>
            <button data-stn-intent="export" type="button" class="stm-ghost-pill primary" onClick={() => void exportModifiedStTheme(tName)}>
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
              <ColorCodeField key={tName + f.key} label={f.label} value={toHex6(curVal)}
                note={curVal.startsWith('#') && curVal.length === 7 ? undefined : curVal}
                onChange={hex => updateThemePalette(tName, { [f.key]: hex })} />
            );
          })}
        </div>

        <label class="stn-check-row" style={{ marginTop: '8px' }}>
          <input data-stn-part="check"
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
      </AppearanceFold>

      <AppearanceFold id="scan"
        title="CSS 色彩替换与色相" summary={scannedHardcoded.length + " 组"}
        hint="不少第三方美化将粉色/金色直接写死在 CSS 里。拖动「全局色相旋转」可一键将整套主题平滑换色（黑白灰正文自动保护不变色），也可单独点选某块写死颜色精准替换。"
        actions={(hueShift !== 0 || Object.keys(colorMap).length > 0) ? (
          <button data-stn-intent="reset" type="button" class="stm-ghost-pill" onClick={() => updateThemePalette(tName, { hueShift: 0, colorMap: {} })}>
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
            <input data-stn-part="range"
              type="range"
              min="-180"
              max="180"
              step="2"
              value={hueShift}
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
                <ColorCodeField key={tName + item.hex} label={item.category + ' ×' + item.count}
                  value={mapped} note={isEdited ? '原色 ' + item.hex : undefined}
                  onChange={hex => updateThemePalette(tName, {
                    colorMap: { ...colorMap, [item.hex]: hex },
                  })} />
              );
            })}
          </div>
        )}
      </AppearanceFold>
    </div>
  );
}

export function MaterialLabPanel() {
  const lab = studioMaterialLab.value;

  return (
    <div class="stm-studio-stack">
      <AppearanceFold id="materials"
        title="玻璃与柔雾材质" summary={lab.enabled ? "已开启" : "已关闭"}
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

      </AppearanceFold>
      <AppearanceFold id="materialValues" title="模糊、浓度与圆角">
        <div class="stm-slider-grid" style={{ marginTop: '10px' }}>
          <label class="stm-slider-item">
            <div class="stm-slider-head">
              <span>毛玻璃模糊度</span>
              <b>{lab.blur}px</b>
            </div>
            <input data-stn-part="range"
              type="range"
              min="0"
              max="32"
              step="1"
              value={lab.blur}
              onInput={(e) => updateStudioMaterialLab({ enabled: true, blur: Number((e.currentTarget as HTMLInputElement).value) })}
            />
          </label>

          <label class="stm-slider-item">
            <div class="stm-slider-head">
              <span>卡片底色浓度</span>
              <b>{lab.opacity}%</b>
            </div>
            <input data-stn-part="range"
              type="range"
              min="8"
              max="92"
              step="2"
              value={lab.opacity}
              onInput={(e) => updateStudioMaterialLab({ enabled: true, opacity: Number((e.currentTarget as HTMLInputElement).value) })}
            />
          </label>

          <label class="stm-slider-item">
            <div class="stm-slider-head">
              <span>斜向折射高光强度</span>
              <b>{lab.specular}%</b>
            </div>
            <input data-stn-part="range"
              type="range"
              min="0"
              max="100"
              step="2"
              value={lab.specular}
              onInput={(e) => updateStudioMaterialLab({ enabled: true, specular: Number((e.currentTarget as HTMLInputElement).value) })}
            />
          </label>

          <label class="stm-slider-item">
            <div class="stm-slider-head">
              <span>玻璃卡片圆角</span>
              <b>{lab.radius}px</b>
            </div>
            <input data-stn-part="range"
              type="range"
              min="4"
              max="28"
              step="1"
              value={lab.radius}
              onInput={(e) => updateStudioMaterialLab({ enabled: true, radius: Number((e.currentTarget as HTMLInputElement).value) })}
            />
          </label>
        </div>

      </AppearanceFold>
      <AppearanceFold id="materialScope" title="底景与材质作用范围">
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
      </AppearanceFold>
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
      label: f === TRANSPARENT_BG ? '透明背景' : rawName,
      thumb: ctx().getThumbnailUrl?.('bg', f) ?? encodeCssAssetUrl(bgPath),
    });
  }

  const q = search.trim().toLowerCase();
  const filtered = q
    ? candidates.filter((c) => c.label.toLowerCase().includes(q) || c.path.toLowerCase().includes(q))
    : candidates;

  const isFollowing = rep?.mode === 'follow-st-bg';

  return (
    <div data-stn-part="overlay"
      class="stm-style-editor-backdrop"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div data-stn-part="dialog" data-stn-dialog="picker" class="stm-cover-picker-modal" role="dialog" aria-modal="true" aria-label={`换图：${slot.label}`}>
        <div class="stm-cover-picker-head">
          <b>换图 · {slot.label}</b>
          <button data-stn-part="icon" type="button" class="stm-ghost-pill" onClick={onClose} aria-label="关闭">
            <i class="fa-solid fa-xmark" aria-hidden="true" /> 关闭
          </button>
        </div>

        <div class="stm-cover-picker-body">
          <div data-stn-frame="card" class={`stm-cover-quick-card ${isFollowing ? 'is-active' : ''}`}>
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

          <div data-stn-frame="card" class="stm-cover-quick-card">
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

  const css = String(baseTheme?.custom_css ?? '');
  const slots = useMemo(() => scanCssImages(css), [css]);
  const texts = useMemo(() => scanCssDecorTexts(css), [css]);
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

  const mod = themeModsMap.value[tName] ?? {};
  const replacedCovers = mod.covers ?? {};
  const replacedTexts = mod.texts ?? {};
  const curBg = currentChatBg();
  const activeModalSlot = pickingSlot ? (slots.find((s) => s.url === pickingSlot.url) ?? pickingSlot) : null;

  return (
    <div class="stm-studio-stack">
      <AppearanceFold id="covers"
        title="主题插图替换" summary={slots.length + " 张"}
        hint="自动提取当前美化 CSS 中的背景图、贴纸与装饰框；点「换图」可直接选用酒馆背景库、绑定跟随酒馆当前背景，或从本地相册上传（默认自动压成高清 WebP）。"
        actions={
          <>
            {Object.keys(replacedCovers).length > 0 && (
              <button data-stn-intent="reset" type="button" class="stm-ghost-pill" onClick={() => void resetThemeCoverSlot(tName)}>
                全部还原
              </button>
            )}
            <button data-stn-intent="export" type="button" class="stm-ghost-pill primary" onClick={() => void exportModifiedStTheme(tName)}>
              <i class="fa-solid fa-download" aria-hidden="true" /> 导出改装主题 (.json)
            </button>
          </>
        }
      >
        <label class="stn-check-row">
          <input data-stn-part="check"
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
                <div key={sl.url} data-stn-frame="card" class={`stm-cover-slot-card ${rep ? 'is-replaced' : ''}`}>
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
                      <button data-stn-intent="reset" type="button" class="stm-ghost-pill" onClick={() => void resetThemeCoverSlot(tName, sl.url)}>
                        还原
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </AppearanceFold>

      {activeModalSlot && (
        <ThemeCoverPickerModal
          themeName={tName}
          slot={activeModalSlot}
          rep={replacedCovers[activeModalSlot.url]}
          onClose={() => setPickingSlot(null)}
        />
      )}

      <AppearanceFold id="texts"
        title="装饰文案改写" summary={texts.length + " 处"}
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
                <div key={tx.selector} data-stn-frame="card" class="stm-decor-text-card">
                  <div class="stm-greet-title-row" style={{ justifyContent: 'space-between' }}>
                    <span>
                      <b>{tx.label}</b> <small class="stn-muted">{tx.selector}</small>
                    </span>
                    {changed && (
                      <button data-stn-intent="reset" type="button" class="stm-ghost-pill" onClick={() => updateThemeDecorText(tName, tx.selector, null)}>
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
      </AppearanceFold>
    </div>
  );
}
