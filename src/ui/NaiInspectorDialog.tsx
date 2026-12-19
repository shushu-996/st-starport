/**
 * NovelAI / AI 原图解析工作台弹窗：
 * - 支持拖入 PNG / WebP、点击选文件、直接 Ctrl+V 粘贴剪贴板图片，或从角色卡/人设原图直接唤起；
 * - 双层解析（PNG 文本块 + Alpha/RGB 像素隐写水印 Stealth PNG Info），清晰标注数据来源；
 * - 三大一键落地动作：
 *   1) 存为「画师串与画风预设」（自动压制 ~3KB 轻量封面小图，支持 AI 精筛纯画风）；
 *   2) 填入「当前角色 (Char) / 当前玩家 (User) 外貌锚点」（原生支持 V4/V4.5/V5 多角色独立分区切换，支持 AI 剥离动作词）；
 *   3) 同步采样参数（模型、步数、CFG、采样器、噪声调度等）与一键复制完整正负面原串。
 */
import { useEffect, useRef, useState } from 'preact/hooks';
import { anchorToRosterEntry, emptyRosterFields, inferCharacterNameFromFileName } from '../core/charRoster';
import { tokenizeNaiTags, unwrapTagCore } from '../core/naiMeta';
import { askText, currentCharacter, settings, toast, type StylePreset } from '../st/st';
import {
  activeCardScopeKey,
  activeUserInfo,
  getActiveUserAnchorState,
  getCharAnchor,
  illustTick,
  saveStylePreset,
  setActiveUserAnchor,
  setCharAnchor,
  updateIllustConfig,
  uploadCharacterRefImageFile,
  upsertCardRosterEntry,
  upsertGlobalRosterEntry,
} from '../tools/illust/engine';
import {
  closeNaiInspector,
  createStyleThumbnail,
  loadBlobIntoInspector,
  naiInspectorState,
  refineAppearanceWithAI,
  refineStyleWithAI,
  type InspectorTargetTab,
} from '../tools/illust/naiInspect';
import { downloadCleanImage } from '../tools/illust/cleanDownload';
import { Tag, Toggle } from './common';
import { IllustMobileSheet } from './IllustMobileSheet';
import { useStudioMobile } from './useStudioMobile';
import { TitleBar } from './TitleBar';

function suggestPresetName(prefixTags: string, fileName: string): string {
  for (const t of tokenizeNaiTags(prefixTags)) {
    const core = unwrapTagCore(t);
    const m = core.match(/^artist:\s*(.+)$/i);
    if (m && m[1]) return `NAI 画风 · ${m[1].trim().slice(0, 18)}`;
  }
  const first = tokenizeNaiTags(prefixTags)[0];
  if (first) {
    const core = unwrapTagCore(first);
    if (core && core !== 'masterpiece' && core !== 'best quality' && core !== 'very aesthetic') {
      return `NAI 画风 · ${core.slice(0, 18)}`;
    }
  }
  const cleanFile = String(fileName || '').replace(/\.[^.]+$/, '').trim();
  return cleanFile ? `NAI 画风 · ${cleanFile.slice(0, 16)}` : 'NAI 提取画风';
}

async function copyText(text: string, label: string): Promise<void> {
  if (!text.trim()) {
    toast('warning', `没有可复制的${label}`);
    return;
  }
  try {
    await navigator.clipboard.writeText(text);
    toast('success', `已复制${label}`);
  } catch {
    const ta = document.createElement('textarea');
    ta.value = text;
    ta.style.position = 'fixed';
    ta.style.opacity = '0';
    document.body.appendChild(ta);
    ta.select();
    document.execCommand('copy');
    ta.remove();
    toast('success', `已复制${label}`);
  }
}

const CARRIER_LABELS: Record<string, { text: string; stealth?: boolean }> = {
  'png-chunk': { text: 'PNG 原图文本块' },
  'stealth-alpha': { text: '透明通道隐写水印救回', stealth: true },
  'stealth-rgb': { text: 'RGB 像素隐写水印救回', stealth: true },
  'webp-exif': { text: 'WebP 原图元数据' },
};

const GEN_LABELS: Record<string, string> = {
  novelai: 'NovelAI',
  sdwebui: 'SD WebUI / Forge',
  comfyui: 'ComfyUI',
  unknown: 'AI 原图',
};

export default NaiInspectorDialog;
export function NaiInspectorDialog() {
  void illustTick.value;
  const st = naiInspectorState.value;
  const mobile = useStudioMobile();
  const [strip, setStrip] = useState(false);
  const [rosterName, setRosterName] = useState<string>();

  const fileRef = useRef<HTMLInputElement>(null);
  const [over, setOver] = useState(false);

  const [tab, setTab] = useState<'style' | 'anchor' | 'params'>('style');
  const [anchorTarget, setAnchorTarget] = useState<'char' | 'user'>('char');
  const [partIdx, setPartIdx] = useState(0);

  // 画风编辑态
  const [styleName, setStyleName] = useState('');
  const [prefixTags, setPrefixTags] = useState('');
  const [suffixTags, setSuffixTags] = useState('');
  const [negTags, setNegTags] = useState('');
  const [withThumb, setWithThumb] = useState(true);
  const [savingStyle, setSavingStyle] = useState(false);
  const [refiningStyle, setRefiningStyle] = useState(false);

  // 外貌编辑态
  const [subjectTag, setSubjectTag] = useState<'1girl' | '1boy' | '1other'>('1girl');
  const [appTags, setAppTags] = useState('');
  const [outfitTags, setOutfitTags] = useState('');
  const [charNegTags, setCharNegTags] = useState('');
  const [refiningApp, setRefiningApp] = useState(false);

  // 打开目标页签同步
  useEffect(() => {
    if (!st.open) return;
    setStrip(false);
    setRosterName(undefined);
    if (st.preferredTab === 'char') {
      setTab('anchor');
      setAnchorTarget('char');
    } else if (st.preferredTab === 'user') {
      setTab('anchor');
      setAnchorTarget('user');
    } else if (st.preferredTab === 'params') {
      setTab('params');
    } else {
      setTab('style');
    }
  }, [st.open, st.preferredTab]);

  // 解析结果到达时填充候选字段
  useEffect(() => {
    const m = st.meta;
    if (!m) return;
    setStyleName(suggestPresetName(m.styleSuggestion.prefixTags, st.fileName));
    const hasSplit = Boolean(m.styleSuggestion.prefixTags || m.styleSuggestion.suffixTags);
    setPrefixTags(hasSplit ? m.styleSuggestion.prefixTags : m.basePrompt);
    setSuffixTags(m.styleSuggestion.suffixTags);
    setNegTags(m.styleSuggestion.negativeTags);
    setPartIdx(0);

    if (m.charPartitions.length > 0) {
      const p0 = m.charPartitions[0];
      setSubjectTag(p0.subjectTag);
      setAppTags(p0.appearanceTags || p0.prompt);
      setOutfitTags(p0.outfitTags);
      setCharNegTags(p0.negativePrompt);
    } else {
      setSubjectTag(m.primaryAppearance.subjectTag);
      setAppTags(m.primaryAppearance.tags || m.styleSuggestion.contentTags || m.basePrompt);
      setOutfitTags(m.primaryAppearance.outfitTags);
      setCharNegTags('');
    }
  }, [st.meta, st.fileName]);

  // 键盘 Esc 关闭 + 剪贴板粘贴图片监听
  useEffect(() => {
    if (!st.open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.stopPropagation();
        closeNaiInspector();
      }
    };
    const onPaste = (e: ClipboardEvent) => {
      const items = e.clipboardData?.items;
      if (!items) return;
      for (const item of items) {
        if (item.type.startsWith('image/')) {
          const f = item.getAsFile();
          if (f) {
            e.preventDefault();
            void loadBlobIntoInspector(f, f.name || `粘贴图片.${f.type.includes('webp') ? 'webp' : 'png'}`);
            break;
          }
        }
      }
    };
    document.addEventListener('keydown', onKey);
    document.addEventListener('paste', onPaste);
    return () => {
      document.removeEventListener('keydown', onKey);
      document.removeEventListener('paste', onPaste);
    };
  }, [st.open]);

  if (!st.open) return null;

  const char = currentCharacter();
  const user = activeUserInfo();
  const meta = st.meta;

  const selectPartition = (idx: number) => {
    if (!meta || !meta.charPartitions[idx]) return;
    setPartIdx(idx);
    const p = meta.charPartitions[idx];
    setSubjectTag(p.subjectTag);
    setAppTags(p.appearanceTags || p.prompt);
    setOutfitTags(p.outfitTags);
    setCharNegTags(p.negativePrompt);
  };

  const pickFile = () => fileRef.current?.click();

  const dropHandlers = {
    onDragOver: (e: DragEvent) => {
      if (![...(e.dataTransfer?.types ?? [])].includes('Files')) return;
      e.preventDefault();
      e.stopPropagation();
      if (e.dataTransfer) e.dataTransfer.dropEffect = 'copy';
      setOver(true);
    },
    onDragLeave: (e: DragEvent) => {
      if (!e.relatedTarget || !(e.currentTarget as Node).contains(e.relatedTarget as Node)) setOver(false);
    },
    onDrop: (e: DragEvent) => {
      if (![...(e.dataTransfer?.types ?? [])].includes('Files')) return;
      e.preventDefault();
      e.stopPropagation();
      setOver(false);
      const f = e.dataTransfer?.files?.[0];
      if (f) void loadBlobIntoInspector(f, f.name);
    },
  };

  const onSaveStyle = async () => {
    if (!prefixTags.trim() && !suffixTags.trim()) {
      toast('warning', '请至少保留一点画师串或质量词再保存');
      return;
    }
    setSavingStyle(true);
    try {
      const thumb = withThumb && st.blob ? await createStyleThumbnail(st.blob) : '';
      const id = `style_nai_${Date.now()}`;
      const name = styleName.trim() || 'NAI 提取画风';
      const preset: StylePreset = {
        id,
        name,
        prefixTags: prefixTags.trim(),
        suffixTags: suffixTags.trim(),
        negativeTags: negTags.trim(),
        ...(thumb ? { previewPath: thumb } : {}),
        source: 'custom',
        updatedAt: new Date().toISOString(),
      };
      saveStylePreset(preset);
      if (mobile) {
        const shortcuts = settings().styleShortcuts ?? {favorites:[], recent:[]};
        settings().styleShortcuts = {...shortcuts, favorites:[id, ...shortcuts.favorites]};
      }
      updateIllustConfig({ activeStyleId: id });
      if (mobile && naiInspectorState.value===st) closeNaiInspector();
      toast('success', `已保存并启用画风「${name}」！`);
    } catch (e) {
      toast('error', `保存画风失败：${(e as Error).message}`);
    } finally {
      setSavingStyle(false);
    }
  };

  const onAiRefineStyle = async () => {
    if (!meta || refiningStyle) return;
    setRefiningStyle(true);
    try {
      const res = await refineStyleWithAI(meta.basePrompt);
      if (res.prefixTags) setPrefixTags(res.prefixTags);
      if (res.suffixTags) setSuffixTags(res.suffixTags);
      if (res.suggestedName) setStyleName(`NAI 画风 · ${res.suggestedName}`);
      toast('success', '已用 AI 剔除人物场景词，只保留纯画风与光影词！');
    } catch (e) {
      toast('error', (e as Error).message);
    } finally {
      setRefiningStyle(false);
    }
  };

  const onAiRefineAppearance = async () => {
    if (!meta || refiningApp) return;
    const rawSource = meta.charPartitions[partIdx]?.prompt || meta.styleSuggestion.contentTags || meta.fullPrompt;
    setRefiningApp(true);
    try {
      const res = await refineAppearanceWithAI(rawSource);
      setSubjectTag(res.subjectTag);
      setAppTags(res.tags);
      if (res.outfitTags) setOutfitTags(res.outfitTags);
      toast('success', '已用 AI 提炼纯静态外貌与常驻服饰！');
    } catch (e) {
      toast('error', (e as Error).message);
    } finally {
      setRefiningApp(false);
    }
  };

  const onApplyAnchor = () => {
    if (!appTags.trim() && !outfitTags.trim()) {
      toast('warning', '外貌 Tag 为空，请先检查或填写后再写入');
      return;
    }
    if (anchorTarget === 'char') {
      if (!char?.avatar) {
        toast('warning', '当前还未打开任何角色卡，请先进入一张卡的聊天，或切换为「写入当前 User 人设」');
        return;
      }
      const prev = getCharAnchor(char.avatar);
      setCharAnchor(char.avatar, {
        name: char.name,
        subjectTag,
        tags: appTags.trim(),
        outfitTags: outfitTags.trim(),
        negativeTags: charNegTags.trim() || prev?.negativeTags || '',
        enabled: true,
      });
      toast('success', `已将外貌锚点写入角色「${char.name}」！`);
    } else {
      const pid = user.id || 'default_user';
      const prev = getActiveUserAnchorState(pid, char?.avatar).anchor;
      const where = setActiveUserAnchor(
        {
          name: user.name,
          subjectTag,
          tags: appTags.trim(),
          outfitTags: outfitTags.trim(),
          negativeTags: charNegTags.trim() || prev?.negativeTags || '',
          enabled: true,
        },
        { charAvatar: char?.avatar, personaId: pid },
      );
      toast('success', where === 'chat' ? `已将外貌锚点绑定到当前聊天 User「${user.name}」！` : `已将外貌锚点写入 User「${user.name}」！`);
    }
  };

  const onSaveAsRosterChar = async (enteredName?: string) => {
    if (!appTags.trim() && !outfitTags.trim() && !st.blob) {
      toast('warning', '请先载入原图或填写外貌特征');
      return;
    }
    const defaultName = anchorTarget === 'user'
      ? user.name
      : (char?.name || inferCharacterNameFromFileName(st.fileName) || '');
    if (mobile && enteredName===undefined) {
      setRosterName(defaultName);
      return;
    }
    setRosterName(undefined);
    const targetName = enteredName ?? await askText('存入角色库（填写该角色姓名）', defaultName, '存入角色库');
    if (!targetName) return;

    let refImage = '';
    if (st.blob) {
      try {
        refImage = await uploadCharacterRefImageFile(st.blob, targetName);
      } catch { /* ignore ref upload failure */ }
    }
    const conv = anchorToRosterEntry(
      {
        name: targetName,
        subjectTag,
        tags: appTags.trim(),
        outfitTags: outfitTags.trim(),
        updatedAt: '',
      },
      anchorTarget,
      targetName,
    );
    const payload = {
      name: targetName,
      aliases: [],
      fields: conv?.fields ?? { ...emptyRosterFields(), sex: subjectTag, outfit: outfitTags.trim() },
      rawTags: conv?.rawTags ?? appTags.trim(),
      nlLock: '',
      ...(refImage ? { refImage } : {}),
      source: 'manual' as const,
      enabled: true,
    };
    const cardKey = activeCardScopeKey();
    if (anchorTarget === 'char' && cardKey) {
      upsertCardRosterEntry(payload, cardKey);
      toast('success', `已将「${targetName}」连同参考图存入本卡角色库！`);
    } else {
      upsertGlobalRosterEntry(payload);
      toast('success', `已将「${targetName}」连同参考图存入全局角色库！`);
    }
  };

  const onSyncParams = (includeSeed = false) => {
    if (!meta) return;
    const patch: Record<string, unknown> = { backend: 'novelai' };
    if (meta.inferredNaiModel) patch.naiModel = meta.inferredNaiModel;
    if (meta.steps && meta.steps > 0) patch.steps = meta.steps;
    if (meta.cfgScale && meta.cfgScale > 0) patch.cfgScale = meta.cfgScale;
    if (meta.sampler) patch.sampler = meta.sampler;
    if (meta.noiseSchedule) patch.naiNoiseSchedule = meta.noiseSchedule;
    if (typeof meta.cfgRescale === 'number') patch.naiCfgRescale = meta.cfgRescale;
    if (typeof meta.varietyBoost === 'boolean') patch.naiVarietyBoost = meta.varietyBoost;
    if (typeof meta.smea === 'boolean') patch.naiSmea = meta.smea;
    if (typeof meta.dyn === 'boolean') patch.naiDyn = meta.dyn;
    if (includeSeed && typeof meta.seed === 'number') patch.seed = meta.seed;
    updateIllustConfig(patch);
    toast('success', includeSeed ? `已同步采样参数并锁定 Seed ${meta.seed}` : '已同步模型与采样参数到 NovelAI（Seed 保持随机）');
  };

  const carrierInfo = meta ? (CARRIER_LABELS[meta.carrier] ?? { text: meta.carrier }) : null;
  const activePart = meta?.charPartitions[partIdx];
  const dynamicHint = activePart ? activePart.dynamicTags : meta?.primaryAppearance.dynamicTags;

  const fileInput = (
    <input
      ref={fileRef}
      type="file"
      accept=".png,.webp,image/png,image/webp,image/*"
      style={{ display: 'none' }}
      onChange={(e) => {
        const input = e.currentTarget as HTMLInputElement;
        const f = input.files?.[0];
        input.value = '';
        if (f) void loadBlobIntoInspector(f, f.name);
      }}
    />
  );
  const anchorPane = () => meta && (
    <div data-stn-part="subsection" class="stm-nai-pane">
      <div class="stm-nai-target-row">
        <span class="stn-field-label">写入目标：</span>
        <div class="stm-size-pills">
          <button
            type="button"
            class={`stn-btn stn-btn-small ${anchorTarget === 'char' ? 'stn-btn-primary' : ''}`}
            onClick={() => setAnchorTarget('char')}
          >
            🎭 当前角色{char ? ` · ${char.name}` : '（未进卡）'}
          </button>
          <button
            type="button"
            class={`stn-btn stn-btn-small ${anchorTarget === 'user' ? 'stn-btn-primary' : ''}`}
            onClick={() => setAnchorTarget('user')}
          >
            👤 当前 User 人设 · {user.name}
          </button>
        </div>
      </div>

      {meta.charPartitions.length > 0 && (
        <div class="stm-nai-target-row">
          <span class="stn-field-label">原图角色分区：</span>
          <div class="stm-size-pills">
            {meta.charPartitions.map((cp, idx) => (
              <button
                key={cp.index}
                type="button"
                class={`stn-btn stn-btn-small ${partIdx === idx ? 'stn-btn-primary' : ''}`}
                onClick={() => selectPartition(idx)}
              >
                分区 #{cp.index}（{cp.subjectTag} · 坐标 {cp.center.x.toFixed(2)}, {cp.center.y.toFixed(2)}）
              </button>
            ))}
          </div>
        </div>
      )}

      <div class="stm-nai-pane-bar">
        <small class="stn-muted">已分离静态发色/瞳色/体征与常驻服饰；若原串混杂复杂动作可点右侧让 AI 精筛。</small>
        <button type="button" class="stn-btn stn-btn-small" disabled={refiningApp} onClick={() => { void onAiRefineAppearance(); }}>
          <i class={`fa-solid ${refiningApp ? 'fa-spinner fa-spin' : 'fa-wand-magic-sparkles'}`} /> {refiningApp ? 'AI 提炼中…' : 'AI 只留静态外貌'}
        </button>
      </div>

      <div class="stm-illust-editor-grid">
        <label class="stn-field">
          <span class="stn-field-head"><span class="stn-field-label">人物主体</span></span>
          <select data-stn-part="field" class="text_pole stn-select" value={subjectTag} onChange={(e) => setSubjectTag((e.currentTarget as HTMLSelectElement).value as '1girl' | '1boy' | '1other')}>
            <option value="1girl">1girl（女性主体）</option>
            <option value="1boy">1boy（男性主体）</option>
            <option value="1other">1other（其他主体）</option>
          </select>
        </label>
        <label class="stn-field">
          <span class="stn-field-head"><span class="stn-field-label">人物专属负面词</span><small class="stn-field-hint">选填</small></span>
          <input data-stn-part="field" class="text_pole" value={charNegTags} onInput={(e) => setCharNegTags((e.currentTarget as HTMLInputElement).value)} placeholder="如 glasses, facial hair" />
        </label>
      </div>

      <label class="stn-field">
        <span class="stn-field-head">
          <span class="stn-field-label">固定外貌特征 Tag</span>
          <button data-stn-intent="copy" type="button" class="stn-linkbtn" onClick={() => { void copyText(appTags, '外貌 Tag'); }}>复制</button>
        </span>
        <textarea data-stn-part="field" class="text_pole" rows={3} value={appTags} onInput={(e) => setAppTags((e.currentTarget as HTMLTextAreaElement).value)} />
      </label>

      <label class="stn-field">
        <span class="stn-field-head">
          <span class="stn-field-label">常驻代表穿搭 Tag（选填）</span>
          <button data-stn-intent="copy" type="button" class="stn-linkbtn" onClick={() => { void copyText(outfitTags, '穿搭 Tag'); }}>复制</button>
        </span>
        <input data-stn-part="field" class="text_pole" value={outfitTags} onInput={(e) => setOutfitTags((e.currentTarget as HTMLInputElement).value)} placeholder="留空则交由剧情导演按当楼层衣服实时生成" />
      </label>

      {dynamicHint && (
        <small class="stn-muted">
          已自动滤除本次临时动作/镜头词：<code>{dynamicHint}</code>{' '}
          <button data-stn-intent="add" type="button" class="stn-linkbtn" onClick={() => setAppTags([appTags, dynamicHint].filter(Boolean).join(', '))}>＋并入外貌框</button>
        </small>
      )}

      <div class="stm-nai-cta-row" style={mobile ? {alignItems:'flex-start'} : undefined}>
        <button data-stn-intent="save"
          type="button"
          class="stn-btn stn-btn-primary"
          style={mobile ? {width:'fit-content'} : undefined}
          onClick={() => { void onSaveAsRosterChar(); }}
        >
          <i class="fa-solid fa-id-card" /> 存入角色库（含参考图）
        </button>
        <button
          type="button"
          class="stn-btn"
          disabled={anchorTarget === 'char' && !char?.avatar}
          style={mobile ? {width:'fit-content'} : undefined}
          onClick={onApplyAnchor}
        >
          <i class="fa-solid fa-user-check" />{' '}
          {anchorTarget === 'char'
            ? (char ? `写入角色「${char.name}」底包` : '请先打开一张角色卡')
            : `写入 User「${user.name}」底包`}
        </button>
      </div>
    </div>
  );
  const paramsPane = () => meta && (
    <div data-stn-part="subsection" class="stm-nai-pane">
      <div data-stn-part="facts" class="stm-nai-kv-grid">
        <div><span>生图引擎</span><b>{GEN_LABELS[meta.generator]}{meta.source ? ` (${meta.source})` : ''}</b></div>
        <div><span>识别模型</span><b>{meta.inferredNaiModel || '未指定'}</b></div>
        <div><span>画幅尺寸</span><b>{meta.width && meta.height ? `${meta.width} × ${meta.height}` : '未知'}</b></div>
        <div><span>步数 / CFG</span><b>{meta.steps ?? '?'} 步 · CFG {meta.cfgScale ?? '?'}</b></div>
        <div><span>采样器 / 调度</span><b>{[meta.sampler, meta.noiseSchedule].filter(Boolean).join(' · ') || '默认'}</b></div>
        <div><span>CFG Rescale / Variety+</span><b>{meta.cfgRescale ?? 0} · {meta.varietyBoost ? '开启' : '关闭'}</b></div>
        <div><span>种子 Seed</span><b>{meta.seed ?? '未知'}</b></div>
        <div><span>数据载体</span><b>{carrierInfo?.text}</b></div>
      </div>

      <div class="stm-size-pills">
        <button type="button" class="stn-btn stn-btn-small stn-btn-primary" onClick={() => onSyncParams(false)}>
          <i class="fa-solid fa-sliders" /> 一键同步采样参数到 NovelAI
        </button>
        {typeof meta.seed === 'number' && (
          <button data-stn-intent="copy" type="button" class="stn-btn stn-btn-small" onClick={() => { void copyText(String(meta.seed), 'Seed'); }}>
            <i class="fa-solid fa-copy" /> 复制 Seed ({meta.seed})
          </button>
        )}
      </div>

      <label class="stn-field">
        <span class="stn-field-head">
          <span class="stn-field-label">基础正向提示词 (Base Prompt)</span>
          <button data-stn-intent="copy" type="button" class="stn-linkbtn" onClick={() => { void copyText(meta.basePrompt, '正向提示词'); }}>复制全部</button>
        </span>
        <textarea data-stn-part="field" class="text_pole stm-mono-area" rows={3} readOnly value={meta.basePrompt} />
      </label>

      {meta.charPartitions.map((cp) => (
        <label key={cp.index} class="stn-field">
          <span class="stn-field-head">
            <span class="stn-field-label">角色独立分区 #{cp.index}（中心 {cp.center.x}, {cp.center.y}）</span>
            <button data-stn-intent="copy" type="button" class="stn-linkbtn" onClick={() => { void copyText(cp.prompt, `角色分区 #${cp.index}`); }}>复制</button>
          </span>
          <textarea data-stn-part="field" class="text_pole stm-mono-area" rows={2} readOnly value={cp.prompt} />
        </label>
      ))}

      <label class="stn-field">
        <span class="stn-field-head">
          <span class="stn-field-label">负面提示词 (Undesired Content / UC)</span>
          <button data-stn-intent="copy" type="button" class="stn-linkbtn" onClick={() => { void copyText(meta.negativePrompt, '负面提示词'); }}>复制全部</button>
        </span>
        <textarea data-stn-part="field" class="text_pole stm-mono-area" rows={3} readOnly value={meta.negativePrompt} />
      </label>
    </div>
  );

  if (mobile) {
    const shownTab = strip ? 'strip' : tab === 'style' ? 'style' : 'params';
    const ready = !st.loading && !!st.previewUrl;
    return <IllustMobileSheet title="NAI 原图解析台" onClose={closeNaiInspector} busy={savingStyle}
      footer={<div class="sp-im-row" style={{justifyContent:'flex-end'}}><button type="button" class="sp-im-btn" disabled={savingStyle} onClick={closeNaiInspector}>关闭</button></div>}>
      {fileInput}
      <div data-stn-part="card" class="sp-im-card" {...dropHandlers}>
        {st.previewUrl || st.loading ? <div class="sp-im-between">
          <div class="sp-im-item-text">
            <b title={st.fileName}>{st.fileName||'已载入图片'}</b>
            {st.loading ? <small>正在读取文件头与透明通道隐写水印…</small> : meta &&
              <small>{meta.inferredNaiModel||meta.source||GEN_LABELS[meta.generator]||'AI 原图'} · Seed {meta.seed??'未知'}</small>}
          </div>
          <button type="button" class="sp-im-btn sm" disabled={st.loading||savingStyle} onClick={pickFile}>换一张</button>
        </div> : <>
          <span class="sp-im-sub">{over?'松开，立即解析原图':'拖入 NovelAI 原图，或直接按 Ctrl+V 粘贴'}</span>
          <button type="button" class="sp-im-btn primary" style={{alignSelf:'center'}} onClick={pickFile}>选择 PNG / WebP 原图</button>
        </>}
        {!st.loading && st.error && <div role="alert" class="sp-im-sub">{st.error}</div>}
        <div data-stn-part="segments" class="sp-im-seg" role="group" aria-label="解析方式">
          {([['params','隐写参数'],['style','提取画风'],['strip','抹除水印']] as const).map(([id,label])=>
            <button type="button" key={id} aria-pressed={shownTab===id}
              onClick={()=>{setStrip(id==='strip');if (id!=='strip') setTab(id);}}>{label}</button>)}
        </div>
      </div>
      {ready && meta && shownTab==='params' && <div data-stn-part="card" class="sp-im-card">
        <div class="sp-im-grid" style={{gridTemplateColumns:'repeat(3,minmax(0,1fr))'}}>
          {[['Steps',meta.steps],['CFG',meta.cfgScale],['Seed',meta.seed?.toString().slice(-5)]].map(([key,value])=>
            <div class="sp-im-item" key={key} style={{flexDirection:'column',alignItems:'flex-start'}}>
              <span class="sp-im-hint">{key}</span><b>{value??'未知'}</b>
            </div>)}
        </div>
        <label class="sp-im-field">完整正面词<textarea data-stn-part="field" class="sp-im-input" value={meta.fullPrompt} readOnly/></label>
        <details class="sp-im-extra"><summary>完整参数、分区与同步</summary>{paramsPane()}</details>
        <details class="sp-im-extra" open={tab==='anchor'}><summary>角色与玩家外貌锚点</summary>{anchorPane()}</details>
      </div>}
      {ready && meta && shownTab==='style' && <div data-stn-part="card" class="sp-im-card">
        <label class="sp-im-field">识别出的画师串<textarea data-stn-part="field" class="sp-im-input" value={prefixTags} onInput={e=>setPrefixTags(e.currentTarget.value)}/></label>
        <label class="sp-im-field">负面词<textarea data-stn-part="field" class="sp-im-input" style={{minHeight:54}} value={negTags} onInput={e=>setNegTags(e.currentTarget.value)}/></label>
        <button data-stn-intent="import" class="sp-im-btn primary" type="button" style={{height:34,alignSelf:'center'}} disabled={savingStyle||refiningStyle||!(prefixTags.trim()||suffixTags.trim())}
          onClick={()=>void onSaveStyle()}>{savingStyle?'正在保存…':'一键导入为新画风预设'}</button>
        <details class="sp-im-extra"><summary>画风名称、质量词与封面</summary><div>
          <label class="sp-im-field">新画风预设名称<input data-stn-part="field" class="sp-im-input" value={styleName} onInput={e=>setStyleName(e.currentTarget.value)}/></label>
          <label class="sp-im-field">正面提示词 / 质量词<textarea data-stn-part="field" class="sp-im-input" value={suffixTags} onInput={e=>setSuffixTags(e.currentTarget.value)}/></label>
          <label class="sp-im-check"><input data-stn-part="check" type="checkbox" checked={withThumb} onChange={e=>setWithThumb(e.currentTarget.checked)}/> 附带原图轻量缩略封面</label>
          <div class="sp-im-chips">
            <button type="button" class="sp-im-btn tint sm" disabled={refiningStyle} onClick={()=>void onAiRefineStyle()}>{refiningStyle?'AI 精筛中…':'AI 精筛纯画风'}</button>
            {([['画师串',prefixTags],['正面提示词',suffixTags],['负面词',negTags]] as const).map(([key,val])=>
              <button data-stn-intent="copy" type="button" key={key} class="sp-im-btn sm" onClick={()=>void copyText(val,key)}>复制{key}</button>)}
          </div>
        </div></details>
      </div>}
      {ready && shownTab==='strip' && <div data-stn-part="card" class="sp-im-card">
        <div class="sp-im-sub">{carrierInfo?`已检测到 ${carrierInfo.text}。`:'未识别到可解析的生图参数。'}导出时移除文件头元数据与像素隐写信息，保留画面内容。</div>
        <button data-stn-intent="export" type="button" class="sp-im-btn primary" style={{height:34,alignSelf:'center'}} onClick={()=>void downloadCleanImage(st.blob??st.previewUrl,st.fileName||'clean_image')}>导出无水印纯净原图</button>
      </div>}
      {rosterName!==undefined && <IllustMobileSheet title="存入角色库" onClose={()=>setRosterName(undefined)}
        footer={<>
          <button type="button" class="sp-im-btn" onClick={()=>setRosterName(undefined)}>取消</button>
          <button data-stn-intent="save" type="button" class="sp-im-btn primary" disabled={!rosterName.trim()} onClick={()=>void onSaveAsRosterChar(rosterName.trim())}>存入角色库</button>
        </>}>
        <div data-stn-part="card" class="sp-im-card"><label class="sp-im-field">角色姓名
          <input data-stn-part="field" class="sp-im-input" value={rosterName} onInput={e=>setRosterName(e.currentTarget.value)}/>
        </label></div>
      </IllustMobileSheet>}
    </IllustMobileSheet>;
  }

  return (
    <>
      <div data-stn-part="overlay" class="stn-sheet-backdrop stm-nai-backdrop" onMouseDown={closeNaiInspector} {...dropHandlers} />
      <section data-stn-part="dialog" data-stn-frame="viewport" class="stn-sheet stn-scope stm-nai-sheet" role="dialog" aria-modal="true" aria-label="解析 NovelAI 原图" {...dropHandlers}>
        <TitleBar
          class="stn-sheet-bar"
          icon="fa-wand-magic-sparkles"
          title="NovelAI 原图解析台"
          onClose={closeNaiInspector}
        />

        {fileInput}

        <div class="stn-sheet-body stm-nai-body">
          {/* 尚未选图：大号拖拽 + 选文件 + 剪贴板粘贴框 */}
          {!st.previewUrl && !st.loading && (
            <div class={`stn-imp-drop stm-nai-drop ${over ? 'over' : ''}`} onClick={pickFile}>
              <i class="fa-solid fa-wand-magic-sparkles stn-imp-drop-ico" />
              <b>{over ? '松开鼠标，立即解析原图' : '拖入 NovelAI 原图，或直接按 Ctrl+V 粘贴'}</b>
              <button type="button" class="stn-btn stn-btn-primary" onClick={(e) => { e.stopPropagation(); pickFile(); }}>
                <i class="fa-solid fa-folder-open" /> 选择 PNG / WebP 原图
              </button>
              <small>支持读取 PNG 文本块与透明通道隐写水印（Stealth PNG Info）——即使经过 QQ 原图、Discord、图床转发剥离了普通文件头也能还原。</small>
            </div>
          )}

          {/* 已选图片概览条 */}
          {(st.previewUrl || st.loading) && (
            <div data-stn-part="subsection" class="stm-nai-summary">
              {st.previewUrl && (
                <div class="stm-nai-thumb-box">
                  <img src={st.previewUrl} alt={st.fileName} />
                </div>
              )}
              <div class="stm-nai-summary-info">
                <div class="stm-nai-summary-top">
                  <b class="stm-nai-fname" title={st.fileName}>{st.fileName || '已载入图片'}</b>
                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', flexWrap: 'wrap' }}>
                    {st.previewUrl && !st.loading && (
                      <button data-stn-intent="download"
                        type="button"
                        class="stn-btn stn-btn-small"
                        title="剥离文件头参数块与透明通道/RGB像素隐写水印，导出可安全晒图的纯净 PNG"
                        onClick={() => { void downloadCleanImage(st.blob ?? st.previewUrl, st.fileName || 'clean_image'); }}
                      >
                        <i class="fa-solid fa-shield-halved" /> 去元下载
                      </button>
                    )}
                    <button type="button" class="stn-btn stn-btn-small" onClick={pickFile}>
                      <i class="fa-solid fa-arrow-rotate-right" /> 换一张图
                    </button>
                  </span>
                </div>

                {st.loading && (
                  <div class="stm-floor-busy-line">
                    <span class="stn-think-spin" />
                    <span>正在读取文件头与透明通道隐写水印…</span>
                  </div>
                )}

                {!st.loading && st.error && (
                  <div class="stm-nai-err">
                    <i class="fa-solid fa-circle-exclamation" />
                    <span>{st.error}</span>
                  </div>
                )}

                {!st.loading && meta && (
                  <>
                    <div class="stm-nai-badges">
                      <Tag tone="accent">{GEN_LABELS[meta.generator] ?? 'AI 原图'}{meta.inferredNaiModel ? ` · ${meta.inferredNaiModel}` : meta.source ? ` · ${meta.source}` : ''}</Tag>
                      {carrierInfo && <Tag tone={carrierInfo.stealth ? 'ok' : undefined}>{carrierInfo.text}</Tag>}
                      {meta.width && meta.height && <Tag>{meta.width}×{meta.height}</Tag>}
                      {meta.charPartitions.length > 0 && <Tag tone="accent">含 {meta.charPartitions.length} 个独立角色分区</Tag>}
                    </div>
                    <small class="stn-muted">
                      {[
                        meta.steps ? `Steps ${meta.steps}` : '',
                        meta.cfgScale ? `CFG ${meta.cfgScale}` : '',
                        meta.sampler ? meta.sampler : '',
                        meta.noiseSchedule ? `Schedule ${meta.noiseSchedule}` : '',
                        typeof meta.seed === 'number' ? `Seed ${meta.seed}` : '',
                      ].filter(Boolean).join(' · ')}
                    </small>
                  </>
                )}
              </div>
            </div>
          )}

          {/* 解析成功后的三大落地操作面板 */}
          {!st.loading && meta && (
            <>
              <div class="stn-header-tabs stm-nai-tabs">
                <div data-stn-part="segments" class="stn-tabs" role="tablist">
                  <button type="button" role="tab" aria-selected={tab === 'style'} class={tab === 'style' ? 'active' : ''} onClick={() => setTab('style')}>
                    🎨 存为画风预设
                  </button>
                  <button type="button" role="tab" aria-selected={tab === 'anchor'} class={tab === 'anchor' ? 'active' : ''} onClick={() => setTab('anchor')}>
                    🎭 填入人物外貌{meta.charPartitions.length > 0 ? ` (${meta.charPartitions.length})` : ''}
                  </button>
                  <button type="button" role="tab" aria-selected={tab === 'params'} class={tab === 'params' ? 'active' : ''} onClick={() => setTab('params')}>
                    ⚙️ 参数与原串
                  </button>
                </div>
              </div>

              {/* Tab 1: 存为画风预设 */}
              {tab === 'style' && (
                <div data-stn-part="subsection" class="stm-nai-pane">
                  <div class="stm-nai-pane-bar">
                    <small class="stn-muted">已自动从原串拆出「画师串」与「正面提示词 / 质量词」；保存前可自由增删。</small>
                    <button type="button" class="stn-btn stn-btn-small" disabled={refiningStyle} onClick={() => { void onAiRefineStyle(); }}>
                      <i class={`fa-solid ${refiningStyle ? 'fa-spinner fa-spin' : 'fa-wand-magic-sparkles'}`} /> {refiningStyle ? 'AI 精筛中…' : 'AI 精筛纯画风'}
                    </button>
                  </div>

                  <label class="stn-field">
                    <span class="stn-field-head"><span class="stn-field-label">新画风预设名称</span></span>
                    <input data-stn-part="field" class="text_pole" value={styleName} onInput={(e) => setStyleName((e.currentTarget as HTMLInputElement).value)} placeholder="例如 NAI 画风 · 清透厚涂" />
                  </label>

                  <label class="stn-field">
                    <span class="stn-field-head">
                      <span class="stn-field-label">画师串</span>
                      <button data-stn-intent="copy" type="button" class="stn-linkbtn" onClick={() => { void copyText(prefixTags, '画师串'); }}>复制</button>
                    </span>
                    <textarea data-stn-part="field"
                      class="text_pole"
                      rows={3}
                      value={prefixTags}
                      placeholder="纯画师名或权重串（如 0.8::nnmbpx::, artist:ask_(askzy)），无特定画师可留空"
                      onInput={(e) => setPrefixTags((e.currentTarget as HTMLTextAreaElement).value)}
                    />
                  </label>

                  <label class="stn-field">
                    <span class="stn-field-head">
                      <span class="stn-field-label">正面提示词 / 质量词</span>
                      <button data-stn-intent="copy" type="button" class="stn-linkbtn" onClick={() => { void copyText(suffixTags, '正面提示词'); }}>复制</button>
                    </span>
                    <textarea data-stn-part="field"
                      class="text_pole"
                      rows={3}
                      value={suffixTags}
                      placeholder="通用画质、画风与光影词（如 masterpiece, best quality, very aesthetic, cinematic lighting）"
                      onInput={(e) => setSuffixTags((e.currentTarget as HTMLTextAreaElement).value)}
                    />
                  </label>

                  <label class="stn-field">
                    <span class="stn-field-head">
                      <span class="stn-field-label">负面提示词 (Negative / UC)</span>
                      <button data-stn-intent="copy" type="button" class="stn-linkbtn" onClick={() => { void copyText(negTags, '负面提示词'); }}>复制</button>
                    </span>
                    <textarea data-stn-part="field"
                      class="text_pole"
                      rows={3}
                      value={negTags}
                      placeholder="全局屏蔽词（如 lowres, worst quality, bad anatomy, bad hands）"
                      onInput={(e) => setNegTags((e.currentTarget as HTMLTextAreaElement).value)}
                    />
                  </label>

                  <div class="stn-switch-row">
                    <div class="stn-switch-text">
                      <span>附带原图轻量缩略封面</span>
                      <small>前端自动压缩为约 3KB 的小图做画风列表封面，不占存档体积</small>
                    </div>
                    <Toggle checked={withThumb} onChange={setWithThumb} />
                  </div>

                  <div class="stm-nai-cta-row sp-nai-style-actions">
                    <button data-stn-intent="copy" type="button" class="stn-btn" onClick={()=>void copyText(prefixTags, '画师串')}>仅复制画师串</button>
                    <button data-stn-intent="save" type="button" class="stn-btn stn-btn-primary" disabled={savingStyle} onClick={() => { void onSaveStyle(); }}>
                      <i class={`fa-solid ${savingStyle ? 'fa-spinner fa-spin' : 'fa-bookmark'}`} /> {savingStyle ? '正在保存…' : '+ 存为画风预设'}
                    </button>
                  </div>
                </div>
              )}

              {/* Tab 2: 填入角色 / User 外貌锚点 */}
              {tab === 'anchor' && anchorPane()}

              {/* Tab 3: 采样参数与完整原串 */}
              {tab === 'params' && paramsPane()}
            </>
          )}
        </div>
      </section>
    </>
  );
}
