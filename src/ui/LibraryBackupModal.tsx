import { SearchField } from './SearchField';
import { createPortal } from 'preact/compat';
import { useEffect, useMemo, useRef, useState } from 'preact/hooks';
import {
  BONUS_BUILTIN_CATEGORY_IDS,
  BONUS_BUILTIN_CATEGORY_LABELS,
  formatStyleBoundRecipeSummary,
  hasIncomingCustomBonusCategories,
  hasStyleBoundRecipe,
  listBonusBackupSelectableItems,
  listDirectorBackupSelectableItems,
  parseBonusLibraryBackup,
  parseDirectorPresetsBackup,
  resolveStylePresetSource,
  serializeBonusLibraryBackup,
  serializeDirectorPresetsBackup,
  suggestBonusImportCategoryName,
  type BonusBuiltinCategoryId,
  type BonusImportCategoryStrategy,
  type LibraryDuplicateStrategy,
  type LibraryImportMode,
  type ParsedBonusLibraryBackup,
} from '../core/illust';
import {
  computeStickyCollapseScrollTop,
  shouldCompensateStickyCollapse,
} from '../core/stickyScroll';
import { settings, toast, type StylePreset } from '../st/st';
import {
  applySelectiveBonusLibraryImport,
  applySelectiveDirectorPresetsImport,
  commitSelectiveStylePresetsImport,
  exportSelectedStylePresetsToFile,
  getBonusSettings,
  getDirectorPresets,
  illustTick,
  inspectStylePresetsBackupFile,
  visibleStylePresets,
} from '../tools/illust/engine';
import { TitleBar } from './TitleBar';

export type LibraryBackupKind = 'styles' | 'director' | 'bonus';
export type LibraryBackupAction = 'export' | 'import';

export interface LibraryBackupModalRequest {
  kind: LibraryBackupKind;
  action: LibraryBackupAction;
  /** 若由外部文件选择器先拿到了 File，可直接传入立即解析预览 */
  initialFile?: File | null;
  /** 是否打开时直接展开「粘贴 JSON 文本」输入框（方便手机端从聊天软件复制文本直接导入） */
  initialPasteOpen?: boolean;
  /** 从画风卡发起时可勾选整个当前画风库（包括内置），默认只分享当前项。 */
  selectedStyleId?: string;
}

interface SelectableRow {
  key: string;
  groupId: string;
  groupTitle: string;
  label: string;
  detail: string;
  badges: string[];
  hasConflict?: boolean;
}

function downloadJsonText(filename: string, jsonText: string): void {
  const blob = new Blob([jsonText], { type: 'application/json;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename.replace(/[\\/:*?"<>|\x00-\x1f\x7f]+/g, '_');
  document.body.appendChild(a);
  a.click();
  setTimeout(() => a.remove(), 1200);
  setTimeout(() => URL.revokeObjectURL(url), 300_000);
}

const KIND_TITLES: Record<LibraryBackupKind, string> = {
  styles: '画风预设（画师串库）',
  director: '导演分镜模式与思维链库',
  bonus: '星绘 · 番外特典盲盒词库',
};

export function LibraryBackupModal({
  inline = false,
  request,
  onClose,
}: {
  /** 工坊本身处在全屏图层，备份窗口跟随它，不传送到下层的 body。 */
  inline?: boolean;
  request: LibraryBackupModalRequest;
  onClose: () => void;
}) {
  void illustTick.value;
  const { kind, action } = request;
  const selectedStyleId = kind === 'styles' && action === 'export' ? request.selectedStyleId : undefined;

  const [query, setQuery] = useState('');
  const [importMode, setImportMode] = useState<LibraryImportMode>('merge');
  const [dupStrategy, setDupStrategy] = useState<LibraryDuplicateStrategy>('overwrite');
  const [bonusCatStrategy, setBonusCatStrategy] = useState<BonusImportCategoryStrategy>('keep');
  const [singleCatName, setSingleCatName] = useState('导入特典合集');
  const [singleCatBase, setSingleCatBase] = useState<BonusBuiltinCategoryId>('daily');
  const [selectedKeys, setSelectedKeys] = useState<Set<string>>(() => new Set());
  const [collapsedGroups, setCollapsedGroups] = useState<Set<string>>(() => new Set());
  const [busy, setBusy] = useState(false);
  const [loadedFileName, setLoadedFileName] = useState('');
  const [pasteOpen, setPasteOpen] = useState<boolean>(() => Boolean(request.initialPasteOpen));
  const [pasteText, setPasteText] = useState('');

  // 导入解析态缓存
  const [incomingStyles, setIncomingStyles] = useState<{
    presets: StylePreset[];
    coverFiles: Map<string, { bytes: Uint8Array; mime: string; ext: string }>;
  } | null>(null);
  const [incomingDirector, setIncomingDirector] = useState<ReturnType<typeof parseDirectorPresetsBackup> | null>(null);
  const [incomingBonus, setIncomingBonus] = useState<ParsedBonusLibraryBackup | null>(null);

  const fileInputRef = useRef<HTMLInputElement>(null);
  const scrollBodyRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  const loadImportJsonText = (rawText: string, sourceLabel: string): boolean => {
    try {
      if (kind === 'director') {
        const parsed = parseDirectorPresetsBackup(rawText);
        setIncomingDirector(parsed);
        setLoadedFileName(sourceLabel);
        const items = listDirectorBackupSelectableItems(parsed);
        setSelectedKeys(new Set(items.map((x) => x.key)));
      } else if (kind === 'bonus') {
        const parsed = parseBonusLibraryBackup(rawText);
        setIncomingBonus(parsed);
        setLoadedFileName(sourceLabel);
        setBonusCatStrategy(hasIncomingCustomBonusCategories(parsed) ? 'single' : 'keep');
        setSingleCatName(suggestBonusImportCategoryName(sourceLabel === '剪贴板 JSON' ? '' : sourceLabel));
        const items = listBonusBackupSelectableItems(parsed);
        setSelectedKeys(new Set(items.map((x) => x.key)));
      }
      setCollapsedGroups(new Set());
      return true;
    } catch (err) {
      toast('error', `解析词库 JSON 失败：${(err as Error).message}`);
      return false;
    }
  };

  const loadImportFile = async (file: File) => {
    setBusy(true);
    try {
      if (kind === 'styles') {
        setLoadedFileName(file.name);
        const res = await inspectStylePresetsBackupFile(file);
        setIncomingStyles(res);
        setSelectedKeys(new Set(res.presets.map((p) => p.id)));
        setCollapsedGroups(new Set());
      } else {
        const text = await file.text();
        if (loadImportJsonText(text, file.name)) {
          setPasteOpen(false);
        }
      }
    } catch (err) {
      toast('error', `解析备份文件失败：${(err as Error).message}`);
    } finally {
      setBusy(false);
    }
  };

  useEffect(() => {
    if (action === 'import' && request.initialFile) {
      void loadImportFile(request.initialFile);
    }
  }, [action, kind, request.initialFile]);

  const rows: SelectableRow[] = useMemo(() => {
    if (kind === 'styles') {
      const localMap = settings().stylePresets ?? {};
      const localCustomNames = new Set(
        Object.values(localMap)
          .filter((p) => p && resolveStylePresetSource(p) === 'custom')
          .map((p) => p.name.trim().toLowerCase()),
      );
      const list =
        action === 'export'
          ? (selectedStyleId ? visibleStylePresets() : Object.values(localMap))
          : (incomingStyles?.presets ?? []);

      return list.map((p) => {
        const badges: string[] = [];
        const hasCover =
          action === 'export'
            ? Boolean(p.previewPath?.trim())
            : Boolean(p.previewPath?.trim() || incomingStyles?.coverFiles.has(p.id));
        if (hasCover) badges.push('含封面');
        if (hasStyleBoundRecipe(p.boundRecipe)) {
          badges.push(`联动: ${formatStyleBoundRecipeSummary(p.boundRecipe)}`);
        }
        const conflict = action === 'import' && localCustomNames.has(p.name.trim().toLowerCase());
        if (conflict) badges.push('本地已有同名');
        const primaryTag = p.tags?.[0] ? `#${p.tags[0]}` : '未分类画风';
        return {
          key: p.id,
          groupId: primaryTag,
          groupTitle: primaryTag,
          label: p.name,
          detail: p.descZh || p.prefixTags.slice(0, 64) || p.suffixTags?.slice(0, 64) || '无正向标签描述',
          badges,
          hasConflict: conflict,
        };
      });
    }

    if (kind === 'director') {
      const localDp = getDirectorPresets();
      const localModeNames = new Set(localDp.customModes.map((m) => m.name.trim().toLowerCase()));
      const localThinkNames = new Set(localDp.customThinkings.map((t) => t.name.trim().toLowerCase()));
      const targetDp = action === 'export' ? localDp : incomingDirector;
      if (!targetDp) return [];
      const items = listDirectorBackupSelectableItems(targetDp);
      const groupLabels: Record<string, string> = {
        mode: '导演分镜模式',
        thinking: '独立 NAI 思维链',
        skeleton: '公共技术骨架',
      };
      return items.map((it) => {
        const conflict =
          action === 'import' &&
          (it.key.startsWith('cm:')
            ? localModeNames.has(it.label.trim().toLowerCase())
            : it.key.startsWith('ct:')
              ? localThinkNames.has(it.label.trim().toLowerCase())
              : it.key.startsWith('bm:')
                ? Boolean(localDp.builtinOverrides[it.key.slice(3) as keyof typeof localDp.builtinOverrides]?.trim())
                : it.key.startsWith('bt:')
                  ? Boolean(localDp.builtinThinkingOverrides[it.key.slice(3) as keyof typeof localDp.builtinThinkingOverrides]?.trim())
                  : Boolean(localDp.baseSkeleton.trim()));
        return {
          key: it.key,
          groupId: it.group,
          groupTitle: groupLabels[it.group] || '词条',
          label: it.label,
          detail: it.detail,
          badges: [
            it.builtin ? '内置微调' : '自建词条',
            ...(conflict ? ['本地已有同名/覆盖'] : []),
          ],
          hasConflict: conflict,
        };
      });
    }

    // bonus
    const localBonus = getBonusSettings();
    const localThemeNames = new Set(localBonus.customThemes.map((t) => t.name.trim().toLowerCase()));
    const targetBonus = action === 'export' ? localBonus : incomingBonus;
    if (!targetBonus) return [];
    const items = listBonusBackupSelectableItems(targetBonus, {
      includeAllBuiltins: action === 'export',
    });
    return items.map((it) => {
      const builtinId = it.key.startsWith('bo:') ? it.key.slice(3) : '';
      const hasLocalBuiltinOv = Boolean(builtinId && localBonus.builtinOverrides[builtinId]);
      const conflict =
        action === 'import' &&
        (it.key.startsWith('ct:')
          ? localThemeNames.has(it.label.trim().toLowerCase())
          : hasLocalBuiltinOv);
      const badgeLabel = !it.builtin
        ? '自建特典'
        : it.label.includes('内置微调')
          ? '内置微调'
          : '内置同款';
      return {
        key: it.key,
        groupId: it.categoryLabel,
        groupTitle: it.categoryLabel,
        label: it.label,
        detail: it.detail,
        badges: [
          badgeLabel,
          ...(conflict ? ['本地已有同名'] : []),
        ],
        hasConflict: conflict,
      };
    });
  }, [kind, action, selectedStyleId, incomingStyles, incomingDirector, incomingBonus, illustTick.value]);

  // 导出模式下首次默认选中自建与微调项（若尚无自建项则默认全选方便直接分享）
  useEffect(() => {
    if (action === 'export') {
      if (selectedStyleId) {
        setSelectedKeys(new Set(rows.filter(row => row.key === selectedStyleId).map(row => row.key)));
      } else if (kind === 'bonus') {
        const customOrEdited = rows.filter((r) => !r.badges.includes('内置同款'));
        setSelectedKeys(new Set((customOrEdited.length > 0 ? customOrEdited : rows).map((r) => r.key)));
      } else {
        setSelectedKeys(new Set(rows.map((r) => r.key)));
      }
    }
  }, [action, kind, selectedStyleId]);

  const filteredRows = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return rows;
    return rows.filter(
      (r) =>
        r.label.toLowerCase().includes(q) ||
        r.detail.toLowerCase().includes(q) ||
        r.groupTitle.toLowerCase().includes(q) ||
        r.badges.some((b) => b.toLowerCase().includes(q)),
    );
  }, [rows, query]);

  const grouped = useMemo(() => {
    const map = new Map<string, { id: string; title: string; items: SelectableRow[] }>();
    for (const r of filteredRows) {
      let g = map.get(r.groupId);
      if (!g) {
        g = { id: r.groupId, title: r.groupTitle, items: [] };
        map.set(r.groupId, g);
      }
      g.items.push(r);
    }
    return [...map.values()];
  }, [filteredRows]);

  const toggleItem = (key: string) => {
    setSelectedKeys((prev) => {
      const next = new Set(prev);
      if (next.has(key)) next.delete(key);
      else next.add(key);
      return next;
    });
  };

  const toggleGroupSelection = (items: readonly SelectableRow[]) => {
    const allChecked = items.every((x) => selectedKeys.has(x.key));
    setSelectedKeys((prev) => {
      const next = new Set(prev);
      for (const x of items) {
        if (allChecked) next.delete(x.key);
        else next.add(x.key);
      }
      return next;
    });
  };

  const toggleGroupCollapse = (groupId: string) => {
    const isCollapsing = !collapsedGroups.has(groupId);
    const bodyEl = scrollBodyRef.current;
    let needCompensate = false;
    if (isCollapsing && bodyEl) {
      const secEl = bodyEl.querySelector<HTMLElement>(`section[data-group-id="${CSS.escape(groupId)}"]`);
      if (secEl) {
        needCompensate = shouldCompensateStickyCollapse({
          isCollapsing: true,
          containerTop: bodyEl.getBoundingClientRect().top,
          sectionTopBefore: secEl.getBoundingClientRect().top,
        });
      }
    }

    setCollapsedGroups((prev) => {
      const next = new Set(prev);
      if (next.has(groupId)) next.delete(groupId);
      else next.add(groupId);
      return next;
    });

    if (needCompensate && bodyEl) {
      requestAnimationFrame(() => {
        const secEl = bodyEl.querySelector<HTMLElement>(`section[data-group-id="${CSS.escape(groupId)}"]`);
        if (!secEl) return;
        bodyEl.scrollTop = computeStickyCollapseScrollTop({
          currentScrollTop: bodyEl.scrollTop,
          containerTop: bodyEl.getBoundingClientRect().top,
          sectionTopAfter: secEl.getBoundingClientRect().top,
        });
      });
    }
  };

  const conflictCount = useMemo(
    () => rows.filter((r) => selectedKeys.has(r.key) && r.hasConflict).length,
    [rows, selectedKeys],
  );

  const handleConfirm = async () => {
    if (selectedKeys.size === 0) {
      toast('warning', '请至少勾选 1 个条目');
      return;
    }
    setBusy(true);
    try {
      const dateTag = new Date().toISOString().slice(0, 10);
      if (action === 'export') {
        if (kind === 'styles') {
          await exportSelectedStylePresetsToFile(selectedKeys, { includeBuiltin: Boolean(selectedStyleId) });
        } else if (kind === 'director') {
          const json = serializeDirectorPresetsBackup(getDirectorPresets(), selectedKeys);
          downloadJsonText(`星绘-导演模式与思维链库-${dateTag}.json`, json);
          toast('success', `已导出 ${selectedKeys.size} 项导演分镜/思维链纯词库配置`);
        } else {
          const json = serializeBonusLibraryBackup(getBonusSettings(), selectedKeys);
          downloadJsonText(`星绘-番外特典盲盒词库-${dateTag}.json`, json);
          toast('success', `已导出 ${selectedKeys.size} 条番外特典盲盒词条`);
        }
        onClose();
        return;
      }

      // import
      if (kind === 'styles') {
        if (!incomingStyles) return;
        const res = await commitSelectiveStylePresetsImport(incomingStyles.presets, incomingStyles.coverFiles, {
          selectedIds: selectedKeys,
          mode: importMode,
          dupStrategy,
        });
        toast(
          'success',
          `画师串导入完成：新增 ${res.added} 条、覆盖 ${res.overwritten} 条${res.skipped ? `、跳过 ${res.skipped} 条` : ''}${res.coverCount ? `（还原 ${res.coverCount} 张封面）` : ''}`,
        );
      } else if (kind === 'director') {
        if (!incomingDirector) return;
        const res = applySelectiveDirectorPresetsImport(incomingDirector, {
          selectedKeys,
          mode: importMode,
          dupStrategy,
        });
        toast(
          'success',
          `导演词库导入完成：新增 ${res.added} 项、覆盖 ${res.overwritten} 项${res.skipped ? `、跳过 ${res.skipped} 项` : ''}（未改动本地激活模式）`,
        );
      } else {
        if (!incomingBonus) return;
        const res = applySelectiveBonusLibraryImport(incomingBonus, {
          selectedKeys,
          mode: importMode,
          dupStrategy,
          categoryStrategy: bonusCatStrategy,
          singleCategoryName: singleCatName,
          singleCategoryBase: singleCatBase,
        });
        toast(
          'success',
          `特典词库导入完成：新增 ${res.added} 条、覆盖 ${res.overwritten} 条${res.skipped ? `、跳过 ${res.skipped} 条` : ''}${res.createdCategories ? `（新建分类 ${res.createdCategories} 个）` : ''}${res.overflowToBaseCount ? `（${res.overflowToBaseCount} 个超限分类已自动归回基础大类）` : ''}`,
        );
      }
      onClose();
    } catch (err) {
      toast('error', `执行失败：${(err as Error).message}`);
    } finally {
      setBusy(false);
    }
  };

  if (typeof document === 'undefined') return null;

  const modal = (
    <div data-stn-part="overlay"
      class={`stm-style-editor-backdrop stn-scope${kind === 'styles' ? ' sp-illust-style-transfer' : ''}`}
      role="dialog"
      aria-modal="true"
      aria-label={`${action === 'export' ? '选择导出' : '选择导入'} · ${KIND_TITLES[kind]}`}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div data-stn-part="dialog" class="stm-lib-backup-modal" onClick={(e) => e.stopPropagation()}>
        <TitleBar
          icon="fa-swatchbook"
          title={`${action === 'export' ? '勾选导出' : '勾选导入'} · ${KIND_TITLES[kind]}`}
          onClose={onClose}
        />

        {action === 'import' && (
          <>
            <div class="stm-lib-file-bar">
              <input
                ref={fileInputRef}
                type="file"
                accept={kind === 'styles' ? '.zip,.json,application/zip,application/json' : '.json,application/json'}
                hidden
                onChange={(e) => {
                  const f = (e.currentTarget as HTMLInputElement).files?.[0];
                  e.currentTarget.value = '';
                  if (f) void loadImportFile(f);
                }}
              />
              <button data-stn-intent="import"
                type="button"
                class="stn-btn stn-btn-primary stn-btn-small"
                onClick={() => fileInputRef.current?.click()}
                disabled={busy}
              >
                <i class="fa-solid fa-folder-open" /> {loadedFileName ? '更换 JSON 文件' : '选择文件导入'}
              </button>
              {kind !== 'styles' && (
                <button
                  type="button"
                  class={`stn-btn stn-btn-small ${pasteOpen ? 'stn-btn-primary' : 'stn-btn-ghost'}`}
                  onClick={() => setPasteOpen((v) => !v)}
                  disabled={busy}
                >
                  <i class="fa-solid fa-paste" /> {pasteOpen ? '收起粘贴框' : '粘贴 JSON 文本'}
                </button>
              )}
              <span class="stm-lib-file-name">
                {loadedFileName
                  ? `已载入：${loadedFileName}（识别到 ${rows.length} 项，兼容星绘与冬雪版备份）`
                  : kind === 'styles'
                    ? '支持星绘 / 柏宝绘冬雪版带封面 .zip 画风包或 .json'
                    : '支持星绘 / 柏宝绘冬雪版词库或整包 .json，也可直接粘贴 JSON 文本'}
              </span>
            </div>
            {kind !== 'styles' && pasteOpen && (
              <div class="stm-lib-strategy-bar" style={{ flexDirection: 'column', alignItems: 'stretch', gap: '6px' }}>
                <textarea data-stn-part="field"
                  class="text_pole stn-textarea"
                  rows={4}
                  placeholder={
                    kind === 'bonus'
                      ? '粘贴番外特典 JSON 内容（兼容冬雪版画集特典备份、星绘番外词库、[{"name":"…","prompt":"…"}] 数组或单条 JSON）…'
                      : '粘贴导演分镜模式与思维链 JSON 内容…'
                  }
                  value={pasteText}
                  onInput={(e) => setPasteText((e.currentTarget as HTMLTextAreaElement).value)}
                />
                <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '8px' }}>
                  <button
                    type="button"
                    data-stn-action="tool" class="stn-btn stn-btn-ghost stn-btn-small"
                    onClick={() => setPasteText('')}
                    disabled={!pasteText.trim()}
                  >
                    清空
                  </button>
                  <button
                    type="button"
                    data-stn-action="primary" class="stn-btn stn-btn-primary stn-btn-small"
                    disabled={!pasteText.trim()}
                    onClick={() => {
                      if (loadImportJsonText(pasteText, '剪贴板 JSON')) {
                        setPasteOpen(false);
                      }
                    }}
                  >
                    <i class="fa-solid fa-check" /> 解析粘贴的 JSON
                  </button>
                </div>
              </div>
            )}
          </>
        )}

        {action === 'import' && rows.length > 0 && (
          <div class="stm-lib-strategy-bar">
            <div class="stm-lib-strat-group">
              <span>导入方式</span>
              <div data-stn-part="segments" class="stm-style-view-seg">
                <button
                  type="button"
                  aria-pressed={importMode === 'merge'}
                  class={importMode === 'merge' ? 'active' : ''}
                  onClick={() => setImportMode('merge')}
                >
                  增量合并（推荐）
                </button>
                <button
                  type="button"
                  aria-pressed={importMode === 'replace'}
                  class={importMode === 'replace' ? 'active' : ''}
                  onClick={() => setImportMode('replace')}
                >
                  全量替换
                </button>
              </div>
            </div>
            {importMode === 'merge' && (
              <div class="stm-lib-strat-group">
                <span>遇到同名{conflictCount > 0 ? `（${conflictCount} 项）` : ''}</span>
                <div data-stn-part="segments" class="stm-style-view-seg">
                  <button
                    type="button"
                    aria-pressed={dupStrategy === 'overwrite'}
                    class={dupStrategy === 'overwrite' ? 'active' : ''}
                    onClick={() => setDupStrategy('overwrite')}
                  >
                    覆盖更新
                  </button>
                  <button
                    type="button"
                    aria-pressed={dupStrategy === 'skip'}
                    class={dupStrategy === 'skip' ? 'active' : ''}
                    onClick={() => setDupStrategy('skip')}
                  >
                    跳过保留旧项
                  </button>
                  <button
                    type="button"
                    aria-pressed={dupStrategy === 'copy'}
                    class={dupStrategy === 'copy' ? 'active' : ''}
                    onClick={() => setDupStrategy('copy')}
                  >
                    另存为副本
                  </button>
                </div>
              </div>
            )}
            {kind === 'bonus' && hasIncomingCustomBonusCategories(incomingBonus) && (
              <div class="stm-lib-strat-group" style={{ width: '100%' }}>
                <span>分类收口（防分类爆满）</span>
                <div data-stn-part="segments" class="stm-style-view-seg">
                  <button
                    type="button"
                    aria-pressed={bonusCatStrategy === 'single'}
                    class={bonusCatStrategy === 'single' ? 'active' : ''}
                    onClick={() => setBonusCatStrategy('single')}
                  >
                    归入单一合集（推荐）
                  </button>
                  <button
                    type="button"
                    aria-pressed={bonusCatStrategy === 'keep'}
                    class={bonusCatStrategy === 'keep' ? 'active' : ''}
                    onClick={() => setBonusCatStrategy('keep')}
                  >
                    保留原包分类
                  </button>
                  <button
                    type="button"
                    aria-pressed={bonusCatStrategy === 'base'}
                    class={bonusCatStrategy === 'base' ? 'active' : ''}
                    onClick={() => setBonusCatStrategy('base')}
                  >
                    归回四大基础类
                  </button>
                </div>
                {bonusCatStrategy === 'single' && (
                  <>
                    <input data-stn-part="field"
                      type="text"
                      class="text_pole stn-input"
                      style={{ maxWidth: '170px' }}
                      value={singleCatName}
                      placeholder="合集子分类名"
                      onInput={(e) => setSingleCatName((e.currentTarget as HTMLInputElement).value)}
                    />
                    <select data-stn-part="field"
                      class="text_pole stn-select"
                      style={{ width: 'auto' }}
                      value={singleCatBase}
                      onChange={(e) =>
                        setSingleCatBase((e.currentTarget as HTMLSelectElement).value as BonusBuiltinCategoryId)
                      }
                    >
                      {BONUS_BUILTIN_CATEGORY_IDS.map((id) => (
                        <option key={id} value={id}>
                          归属：{BONUS_BUILTIN_CATEGORY_LABELS[id]}
                        </option>
                      ))}
                    </select>
                  </>
                )}
              </div>
            )}
          </div>
        )}

        <div data-stn-part="tools" class="stm-lib-toolbar">
          <SearchField type="search"
            class="text_pole stn-input"
            placeholder={`搜索 ${rows.length} 个词条名称、标签或描述…`}
            value={query}
            onSearch={setQuery}
          />
          <div class="stm-lib-bulk-btns">
            <button
              type="button"
              data-stn-action="tool" class="stn-btn stn-btn-ghost stn-btn-small"
              onClick={() => setSelectedKeys(new Set(filteredRows.map((r) => r.key)))}
            >
              全选
            </button>
            <button
              type="button"
              data-stn-action="tool" class="stn-btn stn-btn-ghost stn-btn-small"
              onClick={() =>
                setSelectedKeys((prev) => {
                  const next = new Set(prev);
                  for (const r of filteredRows) {
                    if (next.has(r.key)) next.delete(r.key);
                    else next.add(r.key);
                  }
                  return next;
                })
              }
            >
              反选
            </button>
            <button
              type="button"
              data-stn-action="tool" class="stn-btn stn-btn-ghost stn-btn-small"
              onClick={() => setSelectedKeys(new Set())}
            >
              清空
            </button>
          </div>
        </div>

        {/* 单层滚动 + 分类标题吸顶（收起长分类自动防跳位） */}
        <div ref={scrollBodyRef} class="stm-single-scroll-body">
          {rows.length === 0 ? (
            <div class="stm-lib-empty">
              {action === 'import'
                ? '点击上方「选择备份文件」载入 .json / .zip 后即可在此逐条预览勾选'
                : '当前还没有可导出的自建或微调词条'}
            </div>
          ) : grouped.length === 0 ? (
            <div class="stm-lib-empty">没有匹配当前搜索词的条目</div>
          ) : (
            grouped.map((g) => {
              const isCollapsed = !query.trim() && collapsedGroups.has(g.id);
              const checkedInGroup = g.items.filter((x) => selectedKeys.has(x.key)).length;
              return (
                <section
                  key={g.id}
                  data-group-id={g.id}
                  class={`stm-sticky-cat ${!isCollapsed ? 'is-open' : ''}`}
                >
                  <div data-stn-part="float-tools" class="stm-sticky-cat-head">
                    <input data-stn-part="check"
                      type="checkbox"
                      checked={checkedInGroup > 0 && checkedInGroup === g.items.length}
                      onChange={() => toggleGroupSelection(g.items)}
                      title="勾选/取消本组全部条目"
                    />
                    <button
                      type="button"
                      class="stm-sticky-cat-toggle"
                      onClick={() => toggleGroupCollapse(g.id)}
                    >
                      <i class={`fa-solid fa-chevron-${isCollapsed ? 'right' : 'down'}`} />
                      <b>{g.title}</b>
                      <span class="stm-sticky-cat-count">
                        {checkedInGroup}/{g.items.length}
                      </span>
                    </button>
                  </div>
                  {!isCollapsed && (
                    <ul class="stm-sticky-cat-list">
                      {g.items.map((item) => {
                        const checked = selectedKeys.has(item.key);
                        return (
                          <li
                            key={item.key}
                            data-stn-part="subsection" data-selected={checked} class={`stm-lib-item-row ${checked ? 'is-checked' : ''}`}
                            onClick={() => toggleItem(item.key)}
                          >
                            <input data-stn-part="check"
                              type="checkbox"
                              checked={checked}
                              onClick={(e) => e.stopPropagation()}
                              onChange={() => toggleItem(item.key)}
                            />
                            <div class="stm-lib-item-main">
                              <div class="stm-lib-item-head">
                                <b>{item.label}</b>
                                {item.badges.map((b) => (
                                  <span
                                    key={b}
                                    class={`stm-lib-badge ${b.includes('同名') ? 'is-warn' : ''}`}
                                  >
                                    {b}
                                  </span>
                                ))}
                              </div>
                              <small>{item.detail}</small>
                            </div>
                          </li>
                        );
                      })}
                    </ul>
                  )}
                </section>
              );
            })
          )}
        </div>

        <div class="stm-lib-modal-foot">
          <span class="stn-muted">
            已勾选 <b>{selectedKeys.size}</b> / {rows.length} 项
          </span>
          <div class="stm-lib-foot-actions">
            <button type="button" data-stn-action="tool" class="stn-btn stn-btn-ghost" onClick={onClose}>
              取消
            </button>
            <button data-stn-intent={action === 'export' ? 'export' : 'import'}
              type="button"
              class="stn-btn stn-btn-primary"
              disabled={busy || selectedKeys.size === 0}
              onClick={() => void handleConfirm()}
            >
              <i class={`fa-solid ${action === 'export' ? 'fa-download' : 'fa-file-import'}`} />{' '}
              {busy
                ? '处理中…'
                : action === 'export'
                  ? `导出已勾选 (${selectedKeys.size})`
                  : `确认导入 (${selectedKeys.size})`}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
  return inline ? modal : createPortal(modal, document.body);
}
