import { lukerVibeMode } from '../../tools/illust/lukerVibe';
import { SearchField } from '../SearchField';
/**
 * NovelAI Vibe 氛围参考库面板（嵌在「全局 › 生图」NovelAI 模式下）：
 * - 支持上传本地参考图自动调 `/ai/encode-vibe` 编码、导入 `.naiv4vibe` / `.naiv4vibebundle`、导出 `.naiv4vibe`；
 * - 支持一键同步「柏宝绘」与「智绘姬 (st-chatu8)」已存 Vibe 库（自动保留智绘姬 `vibeGroups` 分组与各自强度，内容指纹去重）；
 * - 支持按分组筛选、点选叠加多张 Vibe、逐张调节参考强度与提取度（0.01~1.00，支持滑块微调与数值直输）以及总强度 > 1 自动归一化。
 */
import { useEffect, useRef, useState } from 'preact/hooks';
import {
  checkVibeCompatibility,
  clampInfoExtracted,
  clampVibeStrength,
  isNaiCompatibleStyleForVibe,
  isNaiV3Model,
  naiSupportsVibes,
  resolveBoundVibeIdsForStyle,
  vibeModelKey,
} from '../../core/vibe';
import { confirmText, settings, saveSettings, toast, type VibeItem } from '../../st/st';
import {
  activeVibeItems,
  allStylePresets,
  allVibeItems,
  applyVibeBoundStyle,
  bindActiveVibesAndParamsToStyle,
  bumpIllust,
  getIllustConfig,
  illustTick,
  inspectBaiBaiSnapshot,
  inspectChatu8Snapshot,
  setVibeStrength,
  syncFromBaiBaiImage,
  syncFromChatu8,
  toggleVibeActive,
  updateIllustConfig,
  updateVibeMeta,
} from '../../tools/illust/engine';
import {
  autoBindUnboundVibesToStyles,
  createVibeFromImageFile,
  deleteVibeById,
  ensureVibeEncodedForActiveModel,
  exportVibeToFile,
  extractAndBindStyleFromVibeImage,
  importNaiv4vibeFiles,
} from '../../tools/illust/vibeRuntime';
import { Tag, Toggle } from '../common';
import { Section } from './parts';
import { ApiDialog, ApiSearch } from './ApiV5Parts';
import { IllustMobileSheet, IllustSheetConfirm } from '../IllustMobileSheet';
import { useTouchStudio } from '../useStudioMobile';

function resolveThumbSrc(path?: string): string {
  if (!path) return '';
  if (path.startsWith('data:') || path.startsWith('http') || path.startsWith('/')) return path;
  return `/${path}`;
}

function clampTwoDecimals(raw: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, Math.round(raw * 100) / 100));
}

function formatPctText(ratio: number): string {
  return String(Math.round(clampTwoDecimals(ratio, 0.01, 1) * 100));
}

function parsePctTextToRatio(rawText: string, min: number, max: number): number | null {
  const cleaned = rawText.replace(/%/g, '').trim();
  if (!cleaned || cleaned === '.') return null;
  const parsed = Number.parseFloat(cleaned);
  if (!Number.isFinite(parsed)) return null;
  // 兼容习惯输入小数（如 0.6 / .65）自动折算为 60% / 65%，常规输入 1~100 直接按百分比处理
  const asRatio = /^0?\.\d+$/.test(cleaned) ? parsed : parsed / 100;
  return clampTwoDecimals(asRatio, min, max);
}

export function VibePercentInput({
  value,
  min = 0.01,
  max = 1,
  ariaLabel,
  className = '',
  disabled = false,
  onCommit,
}: {
  value: number;
  min?: number;
  max?: number;
  ariaLabel: string;
  className?: string;
  disabled?: boolean;
  onCommit: (next: number) => void;
}) {
  const [draft, setDraft] = useState(() => formatPctText(value));
  const focusedRef = useRef(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const latestDraftRef = useRef(draft);
  const latestCommitRef = useRef(onCommit);
  const latestValueRef = useRef(value);
  latestDraftRef.current = draft;
  latestCommitRef.current = onCommit;
  latestValueRef.current = value;

  useEffect(() => {
    if (!focusedRef.current) {
      setDraft(formatPctText(value));
    }
  }, [value]);

  useEffect(() => {
    return () => {
      if (timerRef.current) {
        clearTimeout(timerRef.current);
        timerRef.current = null;
        const clamped = parsePctTextToRatio(latestDraftRef.current, min, max);
        if (clamped !== null && clamped !== latestValueRef.current) {
          latestCommitRef.current(clamped);
        }
      }
    };
  }, [min, max]);

  const flushCommit = (rawText: string) => {
    if (timerRef.current) {
      clearTimeout(timerRef.current);
      timerRef.current = null;
    }
    const clamped = parsePctTextToRatio(rawText, min, max);
    if (clamped === null) {
      setDraft(formatPctText(value));
      return;
    }
    setDraft(formatPctText(clamped));
    if (clamped !== value) onCommit(clamped);
  };

  return (
    <span
      class={`stm-vibe-pct-box ${disabled ? 'is-disabled' : ''} ${className}`.trim()}
      onClick={(e) => {
        e.stopPropagation();
        if (!disabled && document.activeElement !== inputRef.current) {
          inputRef.current?.focus();
        }
      }}
    >
      <input
        ref={inputRef}
        type="text"
        inputMode="numeric"
        aria-label={ariaLabel}
        class="stm-vibe-str-input"
        disabled={disabled}
        value={draft}
        onClick={(e) => e.stopPropagation()}
        onFocus={(e) => {
          focusedRef.current = true;
          setDraft(formatPctText(value));
          e.currentTarget.select();
        }}
        onInput={(e) => {
          const nextText = e.currentTarget.value.replace(/[^\d.]/g, '');
          setDraft(nextText);
          if (timerRef.current) clearTimeout(timerRef.current);
          const trimmed = nextText.trim();
          if (!trimmed || trimmed.endsWith('.')) return;
          const clamped = parsePctTextToRatio(trimmed, min, max);
          const rawNum = Number.parseFloat(trimmed);
          const inLiveBounds = /^0?\.\d+$/.test(trimmed)
            ? rawNum >= min && rawNum <= max
            : rawNum >= Math.round(min * 100) && rawNum <= Math.round(max * 100);
          if (clamped !== null && inLiveBounds) {
            timerRef.current = setTimeout(() => {
              timerRef.current = null;
              if (clamped !== latestValueRef.current) latestCommitRef.current(clamped);
            }, 260);
          }
        }}
        onKeyDown={(e) => {
          if (e.key === 'Enter') {
            e.preventDefault();
            e.currentTarget.blur();
            return;
          }
          if (e.key === 'Escape') {
            e.preventDefault();
            if (timerRef.current) {
              clearTimeout(timerRef.current);
              timerRef.current = null;
            }
            setDraft(formatPctText(value));
            focusedRef.current = false;
            e.currentTarget.blur();
            return;
          }
          if (e.key === 'ArrowUp' || e.key === 'ArrowDown') {
            e.preventDefault();
            const stepRatio = (e.shiftKey ? 0.05 : 0.01) * (e.key === 'ArrowUp' ? 1 : -1);
            const cur = parsePctTextToRatio(draft, min, max) ?? value;
            const stepped = clampTwoDecimals(cur + stepRatio, min, max);
            setDraft(formatPctText(stepped));
            if (stepped !== value) onCommit(stepped);
          }
        }}
        onBlur={(e) => {
          focusedRef.current = false;
          flushCommit(e.currentTarget.value);
        }}
      />
      <span class="stm-vibe-pct-unit" aria-hidden="true">%</span>
    </span>
  );
}

export function VibeSection() {
  void illustTick.value;
  const cfg = getIllustConfig();
  const model = cfg.naiModel || 'nai-diffusion-4-5-full';
  const deferred = lukerVibeMode(cfg) && !isNaiV3Model(model);
  const modelSupported = naiSupportsVibes(model);
  const curModelKey = vibeModelKey(model);

  const vibes = allVibeItems();
  const activeList = activeVibeItems(cfg);
  const activeSet = new Set(activeList.map((v) => v.id));
  const naiStyles = allStylePresets().filter(isNaiCompatibleStyleForVibe);
  const naiStyleById = new Map(naiStyles.map((st) => [st.id, st]));
  const curNaiStyle = naiStyleById.get(cfg.activeStyleId) ?? naiStyles[0];
  const curStyleBoundIds = curNaiStyle ? resolveBoundVibeIdsForStyle(curNaiStyle, vibes) : [];

  const bbi = inspectBaiBaiSnapshot();
  const c8 = inspectChatu8Snapshot();

  const [groupFilter, setGroupFilter] = useState<string>('__all__');
  const [encodingBusy, setEncodingBusy] = useState(false);
  const [encodingItemId, setEncodingItemId] = useState<string | null>(null);
  const [syncingC8, setSyncingC8] = useState(false);
  const [autoPairingBusy, setAutoPairingBusy] = useState(false);
  const [extractingStyleBusy, setExtractingStyleBusy] = useState(false);

  const mobile = useTouchStudio();
  const [query, setQuery] = useState('');
  const [groupQuery, setGroupQuery] = useState('');
  const [newGroup, setNewGroup] = useState('');
  const [groupsOpen, setGroupsOpen] = useState(false);
  const [pinnedOnly, setPinnedOnly] = useState(false);
  const [removingGroup, setRemovingGroup] = useState<string>();
  const [removingVibe, setRemovingVibe] = useState(false);
  const [assignGroup, setAssignGroup] = useState<string>();
  const [assignQuery, setAssignQuery] = useState('');
  // 更新归类同时会写 updatedAt。抽屉打开期间固定展示顺序，避免边勾边跳行。
  const assignmentOrder = useRef(new Map<string,number>());
  const assignable: VibeItem[] = [];
  if (assignGroup) {
    const order = assignmentOrder.current;
    for (const vibe of vibes) {
      if (!order.has(vibe.id)) order.set(vibe.id,order.size);
      if ([vibe.name,vibe.group].some(t=>t?.toLowerCase().includes(assignQuery.trim().toLowerCase()))) assignable.push(vibe);
    }
    assignable.sort((a,b)=>order.get(a.id)!-order.get(b.id)!);
  }
  const [preview, setPreview] = useState<VibeItem>();
  const [editing, setEditing] = useState<VibeItem>();
  const [savingEdit, setSavingEdit] = useState(false);
  const [groupEditor, setGroupEditor] = useState<{old?: string; name: string}>();
  const prefs = settings().vibeGroupPrefs ?? {names:[],pinned:[],recent:[]};
  const groups = [...new Set([...prefs.names, ...vibes.map(v => (v.group || '').trim()).filter(Boolean)])];
  const quickGroups = [...new Set([groupFilter, ...prefs.pinned, ...prefs.recent, ...groups])]
    .filter(group=>groups.includes(group)).slice(0,3);
  const matchingGroups = groupsOpen ? [...new Set([...prefs.pinned, ...prefs.recent, ...groups])]
    .filter(group => groups.includes(group) && (!pinnedOnly || prefs.pinned.includes(group)) &&
      group.toLowerCase().includes(groupQuery.trim().toLowerCase())) : [];
  const search = query.trim().toLowerCase();
  const visibleVibes = vibes.filter(v => search
    ? [v.name, v.group, v.boundStyleId ? naiStyleById.get(v.boundStyleId)?.name : ''].some(text=>text?.toLowerCase().includes(search))
    : groupFilter==='__all__' || (v.group || '') === (groupFilter==='__ungrouped__' ? '' : groupFilter));
  function storeGroups(patch: Partial<typeof prefs>) {
    settings().vibeGroupPrefs = {...prefs,...patch};
    saveSettings();
    bumpIllust();
  }
  function selectGroup(group: string) {
    setQuery('');
    setGroupFilter(group);
    if (groups.includes(group)) storeGroups({recent:[group,...prefs.recent.filter(name=>name!==group)].slice(0,50)});
  }
  function renameGroup(old: string | undefined, name: string) {
    name = name.trim();
    if (!name || old === name) return false;
    if (['未分组','__all__','__ungrouped__'].includes(name) || groups.includes(name)) {toast('warning','已有同名分组');return false;}
    if (old) {
      for (const vibe of vibes.filter(v=>v.group===old)) updateVibeMeta(vibe.id,{group:name});
      if (groupFilter===old) setGroupFilter(name);
    }
    storeGroups({
      names:[...prefs.names.filter(group=>group!==old),name],
      pinned:old?prefs.pinned.map(group=>group===old?name:group):[name,...prefs.pinned],
      recent:old?prefs.recent.map(group=>group===old?name:group):[name,...prefs.recent].slice(0,50),
    });
    setGroupEditor(undefined);
    return true;
  }
  function deleteGroup(group: string) {
    setRemovingGroup(undefined);
    for (const vibe of vibes.filter(v=>v.group===group)) updateVibeMeta(vibe.id,{group:''});
    if (groupFilter===group) setGroupFilter('__ungrouped__');
    storeGroups({
      names:prefs.names.filter(name=>name!==group), pinned:prefs.pinned.filter(name=>name!==group),
      recent:prefs.recent.filter(name=>name!==group),
    });
  }

  const onPickImageToEncode = () => {
    if (encodingBusy) return;
    if (!modelSupported) {
      toast('warning', '当前所选 NAI V5 模型官方暂未开放 Vibe 协议，请先切换为 NAI V4.5 或 V3');
      return;
    }
    const input = Object.assign(document.createElement('input'), {
      type: 'file',
      accept: 'image/png,image/jpeg,image/webp,image/*',
    });
    input.addEventListener(
      'change',
      async () => {
        const f = input.files?.[0];
        if (!f) return;
        setEncodingBusy(true);
        try {
          const item = await createVibeFromImageFile(f, cfg, bumpIllust);
          const boundName = item.boundStyleId
            ? allStylePresets().find((st) => st.id === item.boundStyleId)?.name
            : '';
          toast(
            'success',
            deferred ? '已添加 Vibe，首次生图时由 Luker 编码。' : boundName
              ? `已编码并启用 Vibe「${item.name}」（已自动识别并绑定画师串「${boundName}」）`
              : `已编码并启用 Vibe「${item.name}」！`,
          );
        } catch (err) {
          toast('error', (err as Error).message);
        } finally {
          setEncodingBusy(false);
        }
      },
      { once: true },
    );
    input.click();
  };

  const onImportFiles = () => {
    const input = Object.assign(document.createElement('input'), {
      type: 'file',
      accept: '.naiv4vibe,.naiv4vibebundle,.json,application/json',
      multiple: true,
    });
    input.addEventListener(
      'change',
      async () => {
        if (!input.files || !input.files.length) return;
        try {
          const res = await importNaiv4vibeFiles(input.files, bumpIllust);
          if (res.imported > 0) {
            const bindNote = res.autoBound > 0
              ? `；已自动绑定画师串 ${res.autoBound} 张${res.extractedStyles > 0 ? `（含原图新建 ${res.extractedStyles} 套）` : ''}`
              : '';
            toast(
              'success',
              `已导入并启用 ${res.imported} 张 Vibe${res.skippedDuplicates ? `（跳过重复 ${res.skippedDuplicates} 张）` : ''}${bindNote}`,
            );
          } else {
            toast('info', `所选 Vibe 已在库中（跳过重复 ${res.skippedDuplicates} 张）`);
          }
        } catch (err) {
          toast('error', (err as Error).message);
        }
      },
      { once: true },
    );
    input.click();
  };

  const onEncodeSingleForActiveModel = async (v: VibeItem) => {
    if (encodingItemId) return;
    setEncodingItemId(v.id);
    try {
      await ensureVibeEncodedForActiveModel(v, cfg, bumpIllust);
      toast('success', `已为「${v.name}」补齐 ${curModelKey} 模型编码！`);
    } catch (err) {
      toast('error', (err as Error).message);
    } finally {
      setEncodingItemId(null);
    }
  };

  const onDeleteVibe = async (v: VibeItem, confirmed = false) => {
    if (!confirmed && !(await confirmText('删除 Vibe', `确定从星绘移除 Vibe「${v.name}」吗？（不会影响柏宝绘或智绘姬内的原数据）`, '移除'))) return;
    await deleteVibeById(v.id, bumpIllust);
    setEditing(current=>current?.id===v.id?undefined:current);
    toast('success', `已移除 Vibe「${v.name}」`);
  };

  const onSaveEditingVibe = async () => {
    if (!editing || savingEdit || !editing.name.trim()) return;
    const orig = settings().vibes?.[editing.id];
    const nextStrength = clampTwoDecimals(clampVibeStrength(editing.strength, orig?.strength ?? 0.6), 0.01, 1);
    const nextInfo = clampInfoExtracted(editing.infoExtracted, orig?.infoExtracted ?? 1);
    const prevInfo = clampInfoExtracted(orig?.infoExtracted, 1);
    const needV4Reencode = Boolean(editing.hasImage && nextInfo !== prevInfo && modelSupported && !isNaiV3Model(model));

    updateVibeMeta(editing.id, {
      name: editing.name.trim(),
      group: editing.group?.trim() || '',
      infoExtracted: nextInfo,
      boundStyleId: editing.boundStyleId || '',
    });
    setVibeStrength(editing.id, nextStrength);

    if (deferred || !needV4Reencode) {
      setEditing(undefined);
      return;
    }

    setSavingEdit(true);
    try {
      const updatedItem = settings().vibes?.[editing.id] ?? { ...editing, strength: nextStrength, infoExtracted: nextInfo };
      await ensureVibeEncodedForActiveModel(updatedItem, cfg, bumpIllust, {
        forceReencode: true,
        infoExtracted: nextInfo,
      });
      toast('success', `已按提取度 ${nextInfo.toFixed(2)} 重新编码「${editing.name.trim()}」`);
      setEditing(undefined);
    } catch (err) {
      toast('error', (err as Error).message);
    } finally {
      setSavingEdit(false);
    }
  };

  const onSyncChatu8Vibes = async () => {
    if (syncingC8) return;
    setSyncingC8(true);
    try {
      await syncFromChatu8({ overwriteConfig: false });
    } finally {
      setSyncingC8(false);
    }
  };

  const onAutoPairAllVibes = async () => {
    if (autoPairingBusy) return;
    setAutoPairingBusy(true);
    try {
      const res = await autoBindUnboundVibesToStyles({ inspectImages: true, onTick: bumpIllust });
      if (res.totalBound > 0) {
        const parts: string[] = [];
        if (res.matchedByName > 0) parts.push(`同名/同组匹配 ${res.matchedByName} 张`);
        if (res.matchedByMeta > 0) parts.push(`原图匹配现有画风 ${res.matchedByMeta} 张`);
        if (res.extractedNew > 0) parts.push(`原图新提画师串 ${res.extractedNew} 套`);
        toast('success', `已自动绑定 ${res.totalBound} 张 Vibe（${parts.join(' · ')}）`);
      } else {
        toast('info', '未发现新的可自动配对项；可在单张 Vibe 的编辑面板中手动选择绑定的画师串');
      }
    } catch (err) {
      toast('error', `自动配对失败：${(err as Error).message}`);
    } finally {
      setAutoPairingBusy(false);
    }
  };

  const onExtractStyleForEditingVibe = async () => {
    if (!editing || extractingStyleBusy) return;
    setExtractingStyleBusy(true);
    try {
      const res = await extractAndBindStyleFromVibeImage(editing.id, bumpIllust);
      setEditing((cur) => (cur && cur.id === editing.id ? { ...cur, boundStyleId: res.style.id } : cur));
      toast(
        'success',
        res.created
          ? `已从原图提取新建画师串「${res.style.name}」并双向绑定`
          : `已识别原图画师串并绑定到现有预设「${res.style.name}」`,
      );
    } catch (err) {
      toast('warning', (err as Error).message);
    } finally {
      setExtractingStyleBusy(false);
    }
  };

  return (
    <Section
      title="Vibe 参考图氛围转移"
      hint={
        activeList.length > 0
          ? `已启用 ${activeList.length} / ${vibes.length} 张 · 叠加固定画风笔触与色调氛围`
          : `共 ${vibes.length} 张 · 支持原图编码、.naiv4vibe 导入及柏宝绘/智绘姬无损同步`
      }
      actions={!mobile &&
        <span class="stm-sec-act-group">
          <button data-stn-intent="add"
            type="button"
            class="stn-btn stn-btn-small"
            disabled={encodingBusy}
            onClick={onPickImageToEncode}
            title="添加 Vibe 参考图"
          >
            <i class={`fa-solid ${encodingBusy ? 'fa-spinner fa-spin' : 'fa-image'}`} /> {encodingBusy ? '处理中…' : deferred ? '+ 添加图片' : '+ 图片编码'}
          </button>
          <button data-stn-intent="import"
            type="button"
            class="stn-btn stn-btn-small"
            onClick={onImportFiles}
            title="导入官方、柏宝绘或智绘姬导出的 .naiv4vibe / .naiv4vibebundle 文件"
          >
            <i class="fa-solid fa-file-import" /> 导入文件
          </button>
          {vibes.length > 0 && (
            <button
              type="button"
              class="stn-btn stn-btn-small"
              disabled={autoPairingBusy}
              onClick={() => { void onAutoPairAllVibes(); }}
              title="为未绑定的 Vibe 按同名/同组及原图内置元数据自动配对或提取画师串"
            >
              <i class={`fa-solid ${autoPairingBusy ? 'fa-spinner fa-spin' : 'fa-link'}`} /> {autoPairingBusy ? '配对中…' : '自动配对画师串'}
            </button>
          )}
        </span>
      }
    >
      {deferred && <p class="stn-muted">Luker 代发 · 优先复用已有编码。新图或更改提取度后，首次生图时由酒馆编码并缓存，可能消耗点数。酒馆生成的编码只保存在服务器，导出时仅包含星港已有的原图和编码。使用精准参考时跳过 Vibe。</p>}
      {!modelSupported && (
        <div class="stm-vibe-v5-tip">
          <i class="fa-solid fa-circle-info" />
          <span>当前所选 <b>NAI V5</b> 模型官方暂未开放 Vibe 协议；此处勾选的 Vibe 会原样保留并在出图时自动跳过，切回 <b>NAI V4.5</b> 即可立即生效。</span>
        </div>
      )}

      {mobile && <div class="sp-vibe-actions">
        <button class="stn-btn stn-btn-small stn-btn-primary" type="button" disabled={encodingBusy} onClick={onPickImageToEncode}>
          {encodingBusy ? '处理中…' : deferred ? '+ 添加图片' : '+ 图片编码'}
        </button>
        <button data-stn-intent="import" class="stn-btn stn-btn-small" type="button" onClick={onImportFiles}>导入 .naiv4vibe</button>
        {vibes.length > 0 && (
          <button class="stn-btn stn-btn-small" type="button" disabled={autoPairingBusy} onClick={() => { void onAutoPairAllVibes(); }}>
            {autoPairingBusy ? '配对中…' : '自动配对画师串'}
          </button>
        )}
      </div>}

      {(bbi.summary.vibeCount > 0 || c8.summary.vibeCount > 0) && (
        <div class="stm-vibe-sync-bar">
          <small class="stn-muted">从已有插件无损同步 Vibe 编码（免重扣 Anlas）：</small>
          <div class="stm-size-pills">
            {bbi.summary.vibeCount > 0 && (
              <button
                type="button"
                class="stn-btn stn-btn-small"
                onClick={() => syncFromBaiBaiImage({ overwriteConfig: false })}
              >
                <i class="fa-solid fa-arrows-rotate" /> 同步柏宝绘 Vibe ({bbi.summary.vibeCount})
              </button>
            )}
            {c8.summary.vibeCount > 0 && (
              <button
                type="button"
                class="stn-btn stn-btn-small"
                disabled={syncingC8}
                onClick={() => { void onSyncChatu8Vibes(); }}
              >
                <i class={`fa-solid ${syncingC8 ? 'fa-spinner fa-spin' : 'fa-arrows-rotate'}`} /> 同步智绘姬 Vibe ({c8.summary.vibeCount})
              </button>
            )}
          </div>
        </div>
      )}

      {vibes.length === 0 && !mobile ? (
        <small class="stn-muted">
          尚未添加 Vibe 参考图。点上方的图片按钮上传喜欢的画风参考图，或直接「导入文件」载入 <code>.naiv4vibe</code> / <code>.naiv4vibebundle</code>。
        </small>
      ) : (
        <>
          {mobile && <>
            <div class="sp-vibe-search">
              <ApiSearch value={query} onChange={setQuery} placeholder="搜 Vibe 名称、分组或绑定画师串…" />
              <label title="总强度超过 1 时自动按比例降低"><input data-stn-part="check" type="checkbox" checked={cfg.naiNormalizeVibeStrength!==false}
                onChange={e=>updateIllustConfig({naiNormalizeVibeStrength:e.currentTarget.checked})}/> 归一化</label>
            </div>
            <div class="stm-vibe-bind-switches is-mobile">
              <label title="上传图片编码或导入 .naiv4vibe 时，自动识别原图画师串或按同名匹配现有画师串">
                <input data-stn-part="check"
                  type="checkbox"
                  checked={cfg.vibeAutoBindOnImport !== false}
                  onChange={e => updateIllustConfig({ vibeAutoBindOnImport: e.currentTarget.checked })}
                /> 导入自动绑串
              </label>
              <label title="开启时勾选 Vibe 自动切到绑定的画师串（切画风也自动换上对应 Vibe 及独立参数）；关闭时点卡片上的画师串标签手动切换">
                <input data-stn-part="check"
                  type="checkbox"
                  checked={cfg.vibeAutoApplyBoundStyle !== false}
                  onChange={e => updateIllustConfig({ vibeAutoApplyBoundStyle: e.currentTarget.checked })}
                /> 联动切画风
              </label>
              <label title="开启时调整已绑定 Vibe 的强度或提取度会自动同步写回当前画师串；关闭时可临时试参数，点统一绑定按钮才覆盖保存">
                <input data-stn-part="check"
                  type="checkbox"
                  checked={cfg.vibeAutoSyncParamsToStyle !== false}
                  onChange={e => updateIllustConfig({ vibeAutoSyncParamsToStyle: e.currentTarget.checked })}
                /> 调参自动存串
              </label>
            </div>
          </>}
          {curNaiStyle && (activeList.length > 0 || curStyleBoundIds.length > 0) && (
            <div data-stn-part="subsection" class="stm-vibe-style-bindbar">
              <div class="stm-vibe-style-bindbar-text">
                <span>
                  当前画师串：<b>{curNaiStyle.name}</b>
                </span>
                <small class="stn-muted">
                  {curStyleBoundIds.length > 0
                    ? `已绑定 ${curStyleBoundIds.length} 张 Vibe 及各自独立参数（切回此串时整套还原）`
                    : '尚未绑定专属 Vibe 组合与参数'}
                </small>
              </div>
              <div class="stm-vibe-style-bindbar-acts">
                {activeList.length > 0 ? (
                  <button data-stn-intent="save"
                    type="button"
                    class="stn-btn stn-btn-small stn-btn-primary"
                    title="将当前勾选的全部 Vibe 种类及每张 Vibe 的强度、提取度、归一化统一绑定保存到当前画师串"
                    onClick={() => {
                      const res = bindActiveVibesAndParamsToStyle(curNaiStyle.id);
                      if (res) {
                        toast(
                          'success',
                          `已将当前 ${res.count} 张 Vibe 种类与各自参数统一绑定到「${res.style.name}」！切换画师串时将整套还原`,
                        );
                      }
                    }}
                  >
                    <i class="fa-solid fa-thumbtack" /> {curStyleBoundIds.length > 0 ? `更新当前 ${activeList.length} 张及参数到此串` : `统一绑到此串 (${activeList.length} 张含参数)`}
                  </button>
                ) : (
                  <button
                    type="button"
                    class="stn-linkbtn"
                    onClick={() => {
                      const res = bindActiveVibesAndParamsToStyle(curNaiStyle.id);
                      if (res) toast('info', `已清空「${res.style.name}」绑定的 Vibe 组合`);
                    }}
                  >
                    解除此串 Vibe 绑定
                  </button>
                )}
              </div>
            </div>
          )}
          <div data-stn-part="tools" class="stm-vibe-toolbar">
            <div class="stm-vibe-groups">
              <button
                type="button"
                class={`stm-quick-pill ${groupFilter === '__all__' ? 'on' : ''}`}
                onClick={() => selectGroup('__all__')}
              >
                全部 ({vibes.length})
              </button>
              {(mobile ? quickGroups : groups).map((g) => (
                <button
                  key={g}
                  type="button"
                  class={`stm-quick-pill ${groupFilter === g ? 'on' : ''}`}
                  onClick={() => selectGroup(g)}
                >
                  {mobile && prefs.pinned.includes(g) && '★ '}{g}
                </button>
              ))}
              {(mobile || (groups.length > 0 && vibes.some(v=>!v.group?.trim()))) && (
                <button
                  type="button"
                  class={`stm-quick-pill ${groupFilter === '__ungrouped__' ? 'on' : ''}`}
                  onClick={() => selectGroup('__ungrouped__')}
                >
                  未分组
                </button>
              )}
              {mobile && <button type="button" class="stn-linkbtn" onClick={()=>setGroupsOpen(true)}>全部 {groups.length} 组 ›</button>}
            </div>

            <div class="stm-vibe-toolbar-end">
              {activeList.length > 0 && (
                <button
                  type="button"
                  class="stn-linkbtn"
                  onClick={() => updateIllustConfig({ activeVibeIds: [] })}
                >
                  取消全选
                </button>
              )}
              {!mobile && <>
                <label class="stm-vibe-norm-toggle" title="上传图片编码或导入 .naiv4vibe 时，自动从原图元数据提取或按同名匹配画师串并绑定">
                  <span>导入自动绑串</span>
                  <Toggle
                    checked={cfg.vibeAutoBindOnImport !== false}
                    onChange={(v) => updateIllustConfig({ vibeAutoBindOnImport: v })}
                  />
                </label>
                <label class="stm-vibe-norm-toggle" title="开启：点选启用 Vibe 自动切换到它绑定的画师串，切换画风也自动换上对应 Vibe 种类及每张独立参数；关闭：改为手动点击才切换">
                  <span>联动切画风</span>
                  <Toggle
                    checked={cfg.vibeAutoApplyBoundStyle !== false}
                    onChange={(v) => updateIllustConfig({ vibeAutoApplyBoundStyle: v })}
                  />
                </label>
                <label class="stm-vibe-norm-toggle" title="开启：拖动滑块调整当前绑定 Vibe 的强度或提取度时，自动同步保存到当前画师串；关闭：可临时试参数而不覆盖原存档，点「更新到此串」才保存">
                  <span>调参自动存串</span>
                  <Toggle
                    checked={cfg.vibeAutoSyncParamsToStyle !== false}
                    onChange={(v) => updateIllustConfig({ vibeAutoSyncParamsToStyle: v })}
                  />
                </label>
                <label class="stm-vibe-norm-toggle" title="同时勾选多张 Vibe 且强度总和超过 1 时，自动按比例压回 1，避免画面过曝崩坏">
                  <span>强度归一化</span>
                  <Toggle
                    checked={cfg.naiNormalizeVibeStrength !== false}
                    onChange={(v) => updateIllustConfig({ naiNormalizeVibeStrength: v })}
                  />
                </label>
              </>}
            </div>
          </div>

          <div class="stm-vibe-grid">
            {visibleVibes.map((v) => {
              const on = activeSet.has(v.id);
              const compat = checkVibeCompatibility(v, model);
              const thumbSrc = resolveThumbSrc(v.thumbnailPath);
              const boundStyle = v.boundStyleId ? naiStyleById.get(v.boundStyleId) : undefined;
              const isBoundStyleActive = Boolean(boundStyle && cfg.activeStyleId === boundStyle.id);
              return (
                <div key={v.id} data-stn-part="artwork" class={`stm-vibe-card ${on ? 'active' : ''}`}>
                  <div class="stm-vibe-card-top" onClick={() => toggleVibeActive(v.id)}>
                    <div class="stm-vibe-thumb">
                      {thumbSrc ? (
                        <button class="sp-vibe-image" type="button" aria-label={`查看 ${v.name}`}
                          onClick={e=>{e.stopPropagation();setPreview(v);}}><img src={thumbSrc} alt={v.name} loading="lazy" /></button>
                      ) : (
                        <i class="fa-solid fa-palette" />
                      )}
                    </div>
                    <div class="stm-vibe-info">
                      <div class="stm-vibe-title-row">
                        <b>{v.name}</b>
                        {on && <Tag tone="accent">叠加中</Tag>}
                      </div>
                      <div class="stm-vibe-badges">
                        {v.group && <Tag>{v.group}</Tag>}
                        {boundStyle && (
                          <button
                            type="button"
                            data-stn-action="choice" aria-pressed={isBoundStyleActive} class={`stm-vibe-style-pill ${isBoundStyleActive ? 'is-current' : ''}`}
                            title={
                              isBoundStyleActive
                                ? `已绑定并正在使用画师串「${boundStyle.name}」`
                                : `点击启用此 Vibe 并套用绑定画师串「${boundStyle.name}」`
                            }
                            onClick={(e) => {
                              e.stopPropagation();
                              applyVibeBoundStyle(v.id);
                            }}
                          >
                            <i class="fa-solid fa-paintbrush" />
                            <span>
                              {isBoundStyleActive
                                ? `画师: ${boundStyle.name} ✓`
                                : cfg.vibeAutoApplyBoundStyle === false
                                  ? `套用: ${boundStyle.name}`
                                  : `画师: ${boundStyle.name}`}
                            </span>
                          </button>
                        )}
                        {compat === 'ready' && <Tag tone="ok">适配 {curModelKey}</Tag>}
                        {compat === 'can-encode' && deferred && <Tag>酒馆编码</Tag>}
                        {compat === 'can-encode' && !deferred && (
                          <button
                            type="button"
                            class="stn-linkbtn"
                            disabled={encodingItemId === v.id}
                            onClick={(e) => {
                              e.stopPropagation();
                              void onEncodeSingleForActiveModel(v);
                            }}
                          >
                            {encodingItemId === v.id ? '编码中…' : `补编码 ${curModelKey}`}
                          </button>
                        )}
                        {compat === 'missing-encoding' && (
                          <Tag>{v.modelKeys.length ? `仅 ${v.modelKeys.join('/')}` : '缺编码'}</Tag>
                        )}
                      </div>
                    </div>
                  </div>

                  <div class="stm-vibe-card-foot">
                    <div class="stm-vibe-slider-wrap" title="Vibe 参考强度（1% ~ 100%，支持拖动滑块或点击右侧百分比直接输入）">
                      <span>强度</span>
                      <input data-stn-part="range"
                        type="range"
                        aria-label={`${v.name} 参考强度滑块`}
                        min={0.01}
                        max={1}
                        step={0.01}
                        value={v.strength}
                        onInput={(e) => setVibeStrength(v.id, (e.currentTarget as HTMLInputElement).value)}
                      />
                      <VibePercentInput
                        ariaLabel={`${v.name} 参考强度百分比`}
                        value={v.strength}
                        min={0.01}
                        max={1}
                        onCommit={(val) => setVibeStrength(v.id, val)}
                      />
                    </div>
                    <div class="stm-vibe-card-acts">
                      <button data-stn-part="icon" type="button" class="stn-iconbtn" title="编辑名称、分组、绑定画师串与提取度" onClick={() => setEditing({ ...v })}>
                        <i class="fa-solid fa-pen" />
                      </button>
                      <button data-stn-intent="export" data-stn-part="icon" type="button" class="stn-iconbtn" title="导出 .naiv4vibe 文件" onClick={() => { void exportVibeToFile(v.id); }}>
                        <i class="fa-solid fa-download" />
                      </button>
                      <button data-stn-intent="remove" data-stn-part="icon" type="button" class="stn-iconbtn stn-danger" title="移除" onClick={() => { void onDeleteVibe(v); }}>
                        <i class="fa-solid fa-trash-can" />
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </>
      )}
      {preview && <ApiDialog title={preview.name} onClose={()=>setPreview(undefined)}>
        <img class="sp-vibe-preview" src={resolveThumbSrc(preview.thumbnailPath)} alt={preview.name}/>
      </ApiDialog>}
      {editing && (() => {
        const origVibe = settings().vibes?.[editing.id];
        const editInfo = clampInfoExtracted(editing.infoExtracted, origVibe?.infoExtracted ?? 1);
        const origInfo = clampInfoExtracted(origVibe?.infoExtracted, 1);
        const willReencodeV4 = !deferred && Boolean(editing.hasImage && editInfo !== origInfo && modelSupported && !isNaiV3Model(model));
        return (
          <IllustMobileSheet
            className="sp-vibe-editor"
            busy={savingEdit}
            title="编辑 Vibe 参数与绑定画师串"
            onClose={() => { if (!savingEdit) setEditing(undefined); }}
            footer={
              <>
                <button data-stn-intent="remove" type="button" class="sp-im-btn danger" disabled={savingEdit} onClick={() => setRemovingVibe(true)}>移除</button>
                <button data-stn-intent="save"
                  type="button"
                  class="sp-im-btn primary"
                  disabled={savingEdit || !editing.name.trim()}
                  onClick={() => { void onSaveEditingVibe(); }}
                >
                  {savingEdit ? '重编码保存中…' : willReencodeV4 ? '重编码并保存' : '保存设置'}
                </button>
              </>
            }
          >
            <div data-stn-part="card" class="sp-im-card">
              <label class="sp-im-field">Vibe 名称
                <input
                  class="sp-im-input"
                  placeholder="输入名称"
                  disabled={savingEdit}
                  value={editing.name}
                  onInput={e => setEditing({ ...editing, name: e.currentTarget.value })}
                />
              </label>
              <label class="sp-im-field">
                <span class="sp-im-between">所属分组 <small class="sp-im-hint">留空则归入未分组</small></span>
                <input
                  class="sp-im-input"
                  placeholder="输入或选择分组"
                  disabled={savingEdit}
                  value={editing.group || ''}
                  onInput={e => setEditing({ ...editing, group: e.currentTarget.value })}
                />
              </label>
              <div class="sp-im-chips">{[...groups, ''].map(group =>
                <button
                  key={group}
                  type="button"
                  data-stn-action="choice" class="sp-im-chip"
                  disabled={savingEdit}
                  aria-pressed={(editing.group || '') === group}
                  onClick={() => setEditing({ ...editing, group })}
                >
                  <span>{group || '未分组'}</span>
                </button>)}
              </div>
              <div class="sp-im-field">
                <span class="sp-im-between">
                  <span>绑定画师串 <small class="sp-im-hint">与画风预设双向同步</small></span>
                  {editing.boundStyleId && (
                    <button
                      type="button"
                      class="stn-linkbtn"
                      disabled={savingEdit}
                      onClick={() => setEditing({ ...editing, boundStyleId: '' })}
                    >
                      解除绑定
                    </button>
                  )}
                </span>
                <select
                  class="sp-im-input"
                  disabled={savingEdit}
                  value={editing.boundStyleId || ''}
                  onChange={e => setEditing({ ...editing, boundStyleId: e.currentTarget.value || '' })}
                >
                  <option value="">— 不绑定画师串 —</option>
                  {naiStyles.map(st => (
                    <option key={st.id} value={st.id}>
                      {st.name}{st.id === cfg.activeStyleId ? '（当前在用）' : ''}
                    </option>
                  ))}
                </select>
                <div class="sp-im-chips">
                  {naiStyleById.has(cfg.activeStyleId) && editing.boundStyleId !== cfg.activeStyleId && (
                    <button
                      type="button"
                      data-stn-action="tool" class="sp-im-chip"
                      disabled={savingEdit}
                      onClick={() => setEditing({ ...editing, boundStyleId: cfg.activeStyleId })}
                    >
                      <span>绑当前在用「{naiStyleById.get(cfg.activeStyleId)!.name}」</span>
                    </button>
                  )}
                  {editing.hasImage && (
                    <button
                      type="button"
                      data-stn-action="tool" class="sp-im-chip"
                      disabled={savingEdit || extractingStyleBusy}
                      onClick={() => { void onExtractStyleForEditingVibe(); }}
                    >
                      <span>{extractingStyleBusy ? '提取中…' : '从原图提取画师串并绑定'}</span>
                    </button>
                  )}
                  {editing.boundStyleId && editing.boundStyleId !== cfg.activeStyleId && naiStyleById.has(editing.boundStyleId) && (
                    <button
                      type="button"
                      data-stn-action="tool" class="sp-im-chip"
                      disabled={savingEdit}
                      onClick={() => {
                        updateVibeMeta(editing.id, { boundStyleId: editing.boundStyleId });
                        applyVibeBoundStyle(editing.id);
                      }}
                    >
                      <span>立即套用此画师串</span>
                    </button>
                  )}
                </div>
              </div>
              <div class="sp-im-field">
                <span class="sp-im-between">
                  <span>参考强度 <small class="sp-im-hint">1% ~ 100%</small></span>
                  <VibePercentInput
                    ariaLabel="参考强度百分比"
                    className="is-sheet"
                    disabled={savingEdit}
                    value={editing.strength}
                    min={0.01}
                    max={1}
                    onCommit={(val) => setEditing((cur) => cur ? { ...cur, strength: val } : cur)}
                  />
                </span>
                <input data-stn-part="range"
                  type="range"
                  aria-label="参考强度滑块"
                  min={0.01}
                  max={1}
                  step={0.01}
                  disabled={savingEdit}
                  style={{ width: '100%', accentColor: 'var(--im-blue)' }}
                  value={editing.strength}
                  onInput={e => setEditing({ ...editing, strength: clampTwoDecimals(e.currentTarget.valueAsNumber, 0.01, 1) })}
                />
              </div>
              {editing.hasImage ? (
                <div class="sp-im-field">
                  <span class="sp-im-between">
                    <span>信息提取度 <small class="sp-im-hint">1% ~ 100%</small></span>
                    <VibePercentInput
                      ariaLabel="信息提取度百分比"
                      className="is-sheet"
                      disabled={savingEdit}
                      value={editInfo}
                      min={0.01}
                      max={1}
                      onCommit={(val) => setEditing((cur) => cur ? { ...cur, infoExtracted: val } : cur)}
                    />
                  </span>
                  <input data-stn-part="range"
                    type="range"
                    aria-label="信息提取度滑块"
                    min={0.01}
                    max={1}
                    step={0.01}
                    disabled={savingEdit}
                    style={{ width: '100%', accentColor: 'var(--im-blue)' }}
                    value={editInfo}
                    onInput={e => setEditing({ ...editing, infoExtracted: clampInfoExtracted(e.currentTarget.valueAsNumber, editInfo) })}
                  />
                  <small class="sp-im-hint">
                    {deferred ? '更改提取度后，首次使用时由 Luker 编码。' : willReencodeV4
                      ? `NAI V4 / V4.5 的提取度在编码时写入；保存时将自动为 ${curModelKey} 重新编码（已缓存过的提取度档位免重扣点数）。`
                      : '越低越只取色调与笔触氛围、减少构图和五官粘连。'}
                  </small>
                </div>
              ) : (
                <div class="sp-im-between">
                  <span class="sp-im-sub">信息提取度：{Math.round(editInfo * 100)}%</span>
                  <small class="sp-im-hint">此文件不含原图，提取度已固化在预编码中</small>
                </div>
              )}
            </div>
          </IllustMobileSheet>
        );
      })()}
      {groupsOpen && <IllustMobileSheet full title={`全部 Vibe 分组 (${groups.length})`} onClose={()=>setGroupsOpen(false)}
        footer={<div class="sp-im-row" style={{justifyContent:'flex-end'}}><button type="button" class="sp-im-btn primary" onClick={()=>setGroupsOpen(false)}>完成</button></div>}>
        <div data-stn-part="card" class="sp-im-card" style={{gap:8}}>
          <div class="sp-im-between"><b>新建 Vibe 分组</b><small class="sp-im-hint">标星 ★ 的分组会优先置顶到首页</small></div>
          <div class="sp-im-row">
            <input class="sp-im-input" aria-label="新分组名" placeholder="输入新分组名，如：厚涂光影 / 胶片人像" value={newGroup}
              onInput={e=>setNewGroup(e.currentTarget.value)}/>
            <button data-stn-intent="create" type="button" class="sp-im-btn primary" style={{height:33,padding:'0 12px'}} disabled={!newGroup.trim()} onClick={()=>{
              if (renameGroup(undefined,newGroup)) {setNewGroup('');setGroupQuery('');setPinnedOnly(false);}
            }}>+ 新建</button>
          </div>
        </div>
        <div class="sp-im-row" style={{gap:6}}>
          <SearchField class="sp-im-input" style={{background:'var(--im-card)'}} value={groupQuery} onSearch={setGroupQuery}
            placeholder={`搜索 ${groups.length} 个分组名称…`}/>
          <div data-stn-part="segments" class="sp-im-seg blue" style={{width:104,flexShrink:0}} role="group" aria-label="筛选分组">
            <button type="button" aria-pressed={!pinnedOnly} onClick={()=>setPinnedOnly(false)}>全部</button>
            <button type="button" aria-pressed={pinnedOnly} onClick={()=>setPinnedOnly(true)}>★ 置顶</button>
          </div>
        </div>
        <div data-stn-part="card" class="sp-im-card" style={{gap:7}}>
          <div class="sp-im-between"><b class="sp-im-card-title">分组列表 ({matchingGroups.length})</b><small class="sp-im-hint">点组名直达筛选 · 删组不删图</small></div>
          {!matchingGroups.length && <span class="sp-im-sub">未搜到匹配的分组。</span>}
          {matchingGroups.map(group=>{
            const pinned = prefs.pinned.includes(group);
            const count = vibes.filter(v=>v.group===group).length;
            return <div data-stn-part="subsection" class="sp-im-item sp-im-group" data-selected={groupFilter===group} key={group} aria-current={groupFilter===group}>
              <button type="button" data-stn-action="choice" class="sp-im-btn icon" aria-label={pinned?'取消置顶':'置顶'} aria-pressed={pinned}
                onClick={()=>storeGroups({pinned:pinned?prefs.pinned.filter(name=>name!==group):[group,...prefs.pinned]})}>★</button>
              <button class="sp-im-link" type="button" onClick={()=>{selectGroup(group);setGroupsOpen(false);}}>
                <span>{group}</span><small data-stn-part="badge" class={count?'has-items':''}>{count} 张</small>
              </button>
              <button class="sp-im-btn sm tint" type="button" onClick={()=>{assignmentOrder.current.clear();setAssignQuery('');setAssignGroup(group);}}>归类</button>
              <button class="sp-im-btn sm" style={{background:'var(--im-card)'}} type="button" onClick={()=>setGroupEditor({old:group,name:group})}>改名</button>
              <button type="button" class="sp-im-btn sm danger" onClick={()=>setRemovingGroup(group)}>删</button>
            </div>;
          })}
        </div>
      </IllustMobileSheet>}
      {groupEditor && <IllustMobileSheet title="重命名分组" onClose={()=>setGroupEditor(undefined)}
        footer={<>
          <button type="button" class="sp-im-btn" onClick={()=>setGroupEditor(undefined)}>取消</button>
          <button type="button" class="sp-im-btn primary" disabled={!groupEditor.name.trim()}
            onClick={()=>renameGroup(groupEditor.old,groupEditor.name)}>确认改名</button>
        </>}>
        <div data-stn-part="card" class="sp-im-card"><label class="sp-im-field">新分组名称
          <input class="sp-im-input" value={groupEditor.name} onInput={e=>setGroupEditor({...groupEditor,name:e.currentTarget.value})}/>
        </label></div>
      </IllustMobileSheet>}
      {assignGroup && <IllustMobileSheet title={`归类到「${assignGroup}」`} onClose={()=>setAssignGroup(undefined)}
        footer={<div class="sp-im-row" style={{justifyContent:'flex-end'}}><button type="button" class="sp-im-btn primary" onClick={()=>setAssignGroup(undefined)}>完成归类</button></div>}>
        <div data-stn-part="card" class="sp-im-card" style={{gap:7}}>
          <SearchField class="sp-im-input" value={assignQuery} onSearch={setAssignQuery} placeholder="搜索要归类的 Vibe 名称…"/>
          <div class="sp-im-sub">勾选即归入「{assignGroup}」，取消勾选则退回未分组：</div>
          {assignable.map(v=>
            <label key={v.id} class="sp-im-item">
              <input data-stn-part="check" type="checkbox" checked={v.group===assignGroup} onChange={e=>updateVibeMeta(v.id,{group:e.currentTarget.checked?assignGroup:''})}/>
              <span class="sp-im-vibe-thumb">{v.thumbnailPath && <img src={resolveThumbSrc(v.thumbnailPath)} alt="" loading="lazy"/>}</span>
              <span class="sp-im-item-text"><b>{v.name}</b><small>当前：{v.group || '未分组'}</small></span>
            </label>)}
        </div>
      </IllustMobileSheet>}
      {removingGroup && <IllustSheetConfirm title="删除分组" message={`「${removingGroup}」里的参考图将移到未分组。`}
        onClose={()=>setRemovingGroup(undefined)} onConfirm={()=>deleteGroup(removingGroup)}/>}
      {removingVibe && editing && <IllustSheetConfirm title="删除 Vibe" label="移除"
        message={`确定从星绘移除 Vibe「${editing.name}」吗？（不会影响柏宝绘或智绘姬内的原数据）`}
        onClose={()=>setRemovingVibe(false)} onConfirm={()=>{setRemovingVibe(false); void onDeleteVibe(editing,true);}}/>}
    </Section>
  );
}
