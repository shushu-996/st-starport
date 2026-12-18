import { SearchField } from './SearchField';
import type { ComponentChildren, Ref } from 'preact';
import './bonusBoxMobile.css';
import { MoreMenu } from './Menu';
import { StudioNumber } from './StudioNumber';
import { TextChannelPicker } from './pages/StudioConnections';
import { useEffect, useMemo, useRef, useState } from 'preact/hooks';
import {
  batchDeleteCustomBonusThemes,
  batchMoveBonusThemesToCategory,
  batchSetBonusThemesEnabled,
  BONUS_API_MODE_LABELS,
  BONUS_BOX_STYLE_LABELS,
  BONUS_BUILTIN_CATEGORY_IDS,
  BONUS_BUILTIN_CATEGORY_LABELS,
  isBuiltinBonusEdited,
  isStoryChatMessage,
  listBonusCategories,
  listResolvedBonusThemes,
  MAX_CUSTOM_BONUS_CATEGORIES,
  mergeCustomBonusCategoryInto,
  pruneBuiltinBonusOverride,
  resetBonusLibraryToBuiltinDefaults,
  resolveInitialBonusCast,
  saveBonusCastMemory,
  setCategoryAllBonusThemesEnabled,
  setSingleBonusThemeEnabled,
  stripBaiBaiImageLines,
  toggleBonusCategoryPoolEnabled,
  type BonusApiMode,
  type BonusIllustrationMeta,
  type BonusBoxThemePref,
  type BonusBuiltinCategoryId,
  type BonusGuestCharacter,
  type BonusThemePreset,
  type BonusTriggerMode,
} from '../core/illust';
import {
  computeStickyCollapseScrollTop,
  shouldCompensateStickyCollapse,
} from '../core/stickyScroll';
import { confirmText, ctx, currentCharacter, toast } from '../st/st';
import {
  activeUserInfo,
  bonusBoxDialogState,
  closeBonusBoxDialog,
  findLatestAiFloorId,
  generateBonusBlindBoxForMessage,
  generatingFloors,
  getBonusSettings,
  getEffectiveChatRosterState,
  getIllustConfig,
  illustTick,
  listSubApiChannelOptions,
  updateBonusSettings,
} from '../tools/illust/engine';
import { LibraryBackupModal, type LibraryBackupModalRequest } from './LibraryBackupModal';
import { TitleBar } from './TitleBar';
import { useStudioMobile } from './useStudioMobile';

type LibraryFilter = 'all' | 'enabled' | 'disabled' | 'custom';

type MobileResult = {
  floor: string;
  cast: string;
  requested: number;
  cards: BonusIllustrationMeta[] | null;
  summary?: string;
};

// 独立移动端抽屉：与桌面共用工坊状态、抽取和词库操作，但不再套用旧版弹窗类。
function BonusSheet({ title, onClose, full, bodyRef, blocked, children, footer }: {
  title: string;
  onClose: () => void;
  full?: boolean;
  bodyRef?: Ref<HTMLDivElement>;
  blocked?: boolean;
  children: ComponentChildren;
  footer: ComponentChildren;
}) {
  return <div data-stn-part="overlay" class="sp-bb" inert={blocked} aria-hidden={blocked || undefined}
    onClick={e => { if (e.target === e.currentTarget) onClose(); }}>
    <div data-stn-part="dialog" data-stn-frame={full ? 'viewport' : undefined} class={full ? 'bb-sheet bb-full' : 'bb-sheet'} role="dialog" aria-modal="true" aria-label={title}>
      <div class="bb-head">
        <b>{title}</b>
        <button data-stn-action="tool" data-stn-part="icon" type="button" aria-label="关闭" onClick={onClose}>✕</button>
      </div>
      <div class="bb-body" ref={bodyRef}>{children}</div>
      <div class="bb-foot">{footer}</div>
    </div>
  </div>;
}

function BonusSwitch({ label, checked, onChange }: {
  label: string; checked: boolean; onChange: (next: boolean) => void;
}) {
  return <div class="bb-between">
    <span>{label}</span>
    <button data-stn-part="switch-track" type="button" class="bb-switch" role="switch" aria-label={label}
      aria-checked={checked} onClick={() => onChange(!checked)} />
  </div>;
}

function toggleSet<T>(source: Set<T>, item: T) {
  const next = new Set(source);
  if (next.has(item)) next.delete(item);
  else next.add(item);
  return next;
}

function currentChatMemoryKey(): string {
  try {
    const c = ctx();
    const chatId = String(c?.chatId ?? c?.getCurrentChatId?.() ?? '').trim();
    const entity = String(c?.groupId || c?.characterId || currentCharacter()?.avatar || '').trim();
    return chatId ? `${entity}::${chatId}` : entity || 'default_chat';
  } catch {
    return 'default_chat';
  }
}

export default function BonusBoxDialog() {
  const mobile = useStudioMobile();
  void illustTick.value;
  const dialog = bonusBoxDialogState.value;
  const cfg = getIllustConfig();
  const bonus = getBonusSettings();

  const [tab, setTab] = useState<'draw' | 'library'>(() => dialog.initialTab || 'draw');
  useEffect(() => {
    if (dialog.open) setTab(dialog.initialTab || 'draw');
  }, [dialog.open, dialog.initialTab]);

  // 当前对话全部可用剧情楼层列表
  const storyFloors = useMemo(() => {
    try {
      const chat = ctx()?.chat;
      if (!Array.isArray(chat)) return [];
      const out: Array<{ id: number; label: string; text: string; isUser: boolean }> = [];
      for (let i = chat.length - 1; i >= 0; i--) {
        const m = chat[i];
        if (!isStoryChatMessage(m)) continue;
        const text = stripBaiBaiImageLines(String(m.mes ?? ''));
        const snippet = text
          .replace(/<[^>]+>/g, ' ')
          .replace(/\s+/g, ' ')
          .trim()
          .slice(0, 26);
        out.push({
          id: i,
          label: `#${i} ${m.name || (m.is_user ? '玩家' : '角色')} · ${snippet || '（无文字）'}`,
          text,
          isUser: Boolean(m.is_user),
        });
      }
      return out;
    } catch {
      return [];
    }
  }, [dialog.open, illustTick.value]);

  const [targetFloor, setTargetFloor] = useState<number>(() =>
    dialog.messageId >= 0 ? dialog.messageId : findLatestAiFloorId(),
  );
  useEffect(() => {
    if (dialog.open) {
      setTargetFloor(dialog.messageId >= 0 ? dialog.messageId : findLatestAiFloorId());
    }
  }, [dialog.open, dialog.messageId]);

  const targetFloorText = useMemo(
    () => storyFloors.find((f) => f.id === targetFloor)?.text ?? '',
    [storyFloors, targetFloor],
  );

  // 可选参演角色清单（角色库 + 当前角色卡名 + 玩家主控）
  const availableCastNames = useMemo(() => {
    const names = new Set<string>();
    const char = currentCharacter();
    if (char?.name?.trim()) names.add(char.name.trim());
    const roster = getEffectiveChatRosterState({
      includeDisabled: false,
      targetFloor: targetFloor >= 0 ? targetFloor : undefined,
    });
    for (const r of roster.entries) {
      if (r.name.trim()) names.add(r.name.trim());
    }
    const user = activeUserInfo();
    if (user.name.trim()) names.add(user.name.trim());
    return [...names];
  }, [dialog.open, targetFloor, illustTick.value]);

  const subApiOptions = useMemo(() => (dialog.open ? listSubApiChannelOptions() : []), [dialog.open, illustTick.value]);
  const chatMemKey = useMemo(() => currentChatMemoryKey(), [dialog.open]);

  const [selectedCast, setSelectedCast] = useState<string[]>([]);
  const [guestCast, setGuestCast] = useState<BonusGuestCharacter[]>([]);
  const [castFromMem, setCastFromMem] = useState(false);
  const [addingGuest, setAddingGuest] = useState(false);
  const [guestName, setGuestName] = useState('');
  const [guestTags, setGuestTags] = useState('');
  const [mutedGuests, setMutedGuests] = useState<Set<string>>(() => new Set());
  const [mobileResult, setMobileResult] = useState<MobileResult | null>(null);
  const [showCats, setShowCats] = useState(false);
  const [showLibMenu, setShowLibMenu] = useState(false);
  const [filteredCollapsed, setFilteredCollapsed] = useState<Set<string>>(() => new Set());

  // 抽盒参数态
  const [pickMode, setPickMode] = useState<'random' | 'manual'>('random');
  const [drawCount, setDrawCount] = useState<number>(() => bonus.drawCount || 1);
  function changeDrawCount(raw: number) {
    if (!Number.isFinite(raw)) return;
    const next = Math.max(1, Math.min(20, Math.round(raw)));
    setDrawCount(next);
    updateBonusSettings({drawCount: next});
  }

  const [catFilter, setCatFilter] = useState<string>('');
  const [manualThemeIds, setManualThemeIds] = useState<string[]>([]);
  const [manualSearch, setManualSearch] = useState('');
  const [expandedPickCats, setExpandedPickCats] = useState<Set<string>>(() => new Set(['editorial', 'daily']));
  const [useStoryMood, setUseStoryMood] = useState<boolean>(() => bonus.useStoryMood !== false);
  const [customNote, setCustomNote] = useState('');
  const [showAdvSettings, setShowAdvSettings] = useState(false);

  useEffect(() => {
    if (!dialog.open) return;
    const init = resolveInitialBonusCast({
      chatKey: chatMemKey,
      availableNames: availableCastNames,
      floorText: targetFloorText,
    });
    setSelectedCast(init.selectedNames);
    setGuestCast(init.guestCast);
    setCastFromMem(init.fromMemory);
    setUseStoryMood(bonus.useStoryMood !== false);
    setDrawCount(bonus.drawCount || 1);
  }, [dialog.open, chatMemKey]);

  // 词库管理态（块级单层滚动 + 分类标题吸顶 + 收起防跳位）
  const [libQuery, setLibQuery] = useState('');
  const [libFilter, setLibFilter] = useState<LibraryFilter>('all');
  const [expandedCats, setExpandedCats] = useState<Set<string>>(
    () => new Set(mobile ? ['editorial'] : ['editorial', 'daily']),
  );
  const [openMenuCatId, setOpenMenuCatId] = useState<string | null>(null);
  const libBodyRef = useRef<HTMLDivElement>(null);

  // 批量管理状态
  const [batchMode, setBatchMode] = useState(false);
  const [batchSelectedIds, setBatchSelectedIds] = useState<Set<string>>(() => new Set());
  const [batchMoveCat, setBatchMoveCat] = useState<string>('daily');

  // 新建 / 重命名 / 合并子分类抽屉（位于滚动容器内顶部，自动滚入视野）
  const [catPanel, setCatPanel] = useState<
    | null
    | { mode: 'create'; name: string; baseCategory: BonusBuiltinCategoryId; isNsfw: boolean }
    | { mode: 'rename'; catId: string; name: string; baseCategory: BonusBuiltinCategoryId; isNsfw: boolean }
    | { mode: 'merge'; sourceId: string; sourceName: string; targetId: string }
  >(null);

  // 编辑 / 新建特典主题子面板（位于滚动容器内顶部，防止手机端挤压列表高度）
  const [editingTheme, setEditingTheme] = useState<{
    isNew: boolean;
    id: string;
    builtin: boolean;
    name: string;
    category: string;
    restyleOutfit: boolean;
    orientation: 'portrait' | 'landscape' | 'auto';
    enabled: boolean;
    prompt: string;
  } | null>(null);

  // 勾选式备份导入导出弹窗请求
  const [backupReq, setBackupReq] = useState<LibraryBackupModalRequest | null>(null);
  const quickImportInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (dialog.open && dialog.initialImportFile) {
      const file = dialog.initialImportFile;
      bonusBoxDialogState.value = { ...bonusBoxDialogState.value, initialImportFile: null };
      setBackupReq({ kind: 'bonus', action: 'import', initialFile: file });
    }
  }, [dialog.open, dialog.initialImportFile]);

  const triggerQuickFileImport = () => {
    if (quickImportInputRef.current) {
      quickImportInputRef.current.click();
    } else {
      setBackupReq({ kind: 'bonus', action: 'import' });
    }
  };

  useEffect(() => {
    if (!dialog.open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (backupReq || e.defaultPrevented || (e.target instanceof Element && e.target.closest('dialog[open]'))) return;
        if (mobile && mobileResult) {
          setMobileResult(null);
          return;
        }
        if (mobile && addingGuest) {
          setAddingGuest(false);
          setGuestName('');
          setGuestTags('');
          return;
        }
        if (editingTheme) {
          setEditingTheme(null);
          return;
        }
        if (catPanel) {
          setCatPanel(null);
          return;
        }
        closeBonusBoxDialog();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [dialog.open, editingTheme, catPanel, backupReq, mobile, mobileResult, addingGuest]);

  const categories = useMemo(() => listBonusCategories(bonus), [bonus]);
  const resolvedThemes = useMemo(() => listResolvedBonusThemes(bonus), [bonus]);

  const filteredCategoryGroups = useMemo(() => {
    const q = libQuery.trim().toLowerCase();
    return categories
      .map((cat) => {
        const allInCat = resolvedThemes.filter((t) => t.category === cat.id);
        const visible = allInCat.filter((t) => {
          const edited = Boolean(t.builtin && isBuiltinBonusEdited(bonus, t.id));
          if (libFilter === 'enabled' && !t.enabled) return false;
          if (libFilter === 'disabled' && t.enabled) return false;
          if (libFilter === 'custom' && t.builtin && !edited) return false;
          if (q) {
            return (
              t.name.toLowerCase().includes(q) ||
              t.prompt.toLowerCase().includes(q) ||
              cat.name.toLowerCase().includes(q)
            );
          }
          return true;
        });
        return {
          cat,
          allCount: allInCat.length,
          enabledInAll: allInCat.filter((t) => t.enabled).length,
          items: visible,
        };
      })
      .filter((g) => (!libQuery.trim() && libFilter === 'all' ? true : g.items.length > 0));
  }, [categories, resolvedThemes, bonus, libQuery, libFilter]);

  const pickCategoryGroups = useMemo(() => {
    const q = manualSearch.trim().toLowerCase();
    return categories
      .map((cat) => {
        const items = resolvedThemes.filter(
          (t) =>
            t.category === cat.id &&
            (!q || t.name.toLowerCase().includes(q) || t.prompt.toLowerCase().includes(q)),
        );
        const pickedCount = items.filter((t) => manualThemeIds.includes(t.id)).length;
        return { cat, items, pickedCount };
      })
      .filter((g) => g.items.length > 0);
  }, [categories, resolvedThemes, manualSearch, manualThemeIds]);

  if (!dialog.open || typeof document === 'undefined') return null;

  const hasActiveLibFilter = Boolean(libQuery.trim()) || libFilter !== 'all';
  // 搜索结果默认展开，收起结果不修改未筛选时的分组状态。
  const isExpanded = (id: string) => hasActiveLibFilter ? !filteredCollapsed.has(id) : expandedCats.has(id);
  const allOpen = filteredCategoryGroups.length > 0 && filteredCategoryGroups.every(g => isExpanded(g.cat.id));
  const changeLibQuery = (value: string) => {
    setLibQuery(value);
    setFilteredCollapsed(new Set());
  };
  const changeLibFilter = (value: LibraryFilter) => {
    setLibFilter(value);
    setFilteredCollapsed(new Set());
  };
  const scrollLibToTop = () => {
    requestAnimationFrame(() => {
      if (libBodyRef.current) libBodyRef.current.scrollTop = 0;
    });
  };

  const setTriggerModeClean = (mode: BonusTriggerMode) => {
    updateBonusSettings({
      triggerMode: mode,
      ...(mode !== 'off' ? { lastActiveTriggerMode: mode } : {}),
    });
  };

  const toggleCastMember = (name: string) => {
    setCastFromMem(false);
    setSelectedCast((prev) =>
      prev.includes(name) ? prev.filter((x) => x !== name) : [...prev, name],
    );
  };

  const matchFloorCast = () => {
    setCastFromMem(false);
    const mentioned = availableCastNames.filter((n) => n && targetFloorText.includes(n));
    setSelectedCast(mentioned.length > 0 ? mentioned : availableCastNames.slice(0, 2));
  };

  const addGuestMember = () => {
    const n = guestName.trim();
    if (!n) {
      toast('warning', '请填写临时客串角色的名字');
      return;
    }
    setCastFromMem(false);
    if (mobile && availableCastNames.includes(n)) {
      setSelectedCast(prev => prev.includes(n) ? prev : [...prev, n]);
    } else {
      const guest = { name: n, appearanceTags: guestTags.trim() };
      setGuestCast(prev => mobile && prev.some(g => g.name === n)
        ? prev.map(g => g.name === n && guest.appearanceTags ? { ...g, ...guest } : g)
        : [...prev, guest]);
      if (mobile) setMutedGuests(prev => new Set([...prev].filter(name => name !== n)));
    }
    setGuestName('');
    setGuestTags('');
    setAddingGuest(false);
  };

  const toggleManualTheme = (id: string) => {
    setManualThemeIds((prev) => {
      if (prev.includes(id)) return prev.filter((x) => x !== id);
      if (prev.length >= 3) {
        return [...prev.slice(1), id];
      }
      return [...prev, id];
    });
  };

  const handleDrawNow = (explicitThemes?: BonusThemePreset[]) => {
    if (targetFloor < 0) {
      toast('warning', '当前还没有可挂载番外盲盒的聊天楼层');
      return;
    }
    if (generatingFloors.value[targetFloor]) {
      toast('info', `第 #${targetFloor} 楼正在生成插图中，请稍候再抽`);
      return;
    }
    const chosenManual =
      explicitThemes ??
      (pickMode === 'manual'
        ? manualThemeIds
            .map((id) => resolvedThemes.find((t) => t.id === id))
            .filter((t): t is BonusThemePreset => Boolean(t))
        : undefined);
    if (pickMode === 'manual' && !explicitThemes && (!chosenManual || chosenManual.length === 0)) {
      toast('warning', '请先点选至少 1 款想要抽取的特典主题');
      return;
    }

    const guests = mobile ? guestCast.filter(g => !mutedGuests.has(g.name)) : guestCast;
    saveBonusCastMemory(chatMemKey, selectedCast, guests);
    updateBonusSettings({ useStoryMood });
    const explicitEmpty = selectedCast.length === 0 && guests.length === 0;

    // 使用本次任务独立的结果，避免切换聊天、并发和中途取消时混入其他卡片。
    const pending: MobileResult = {
      floor: storyFloors.find(f => f.id === targetFloor)?.label ?? `#${targetFloor}`,
      cast: [...selectedCast, ...guests.map(g => g.name)].join(' / ') || '空镜',
      requested: chosenManual?.length ?? drawCount,
      cards: null,
    };
    if (mobile) setMobileResult(pending);
    else closeBonusBoxDialog();
    const job = generateBonusBlindBoxForMessage(targetFloor, {
      themes: chosenManual,
      count: drawCount,
      categoryFilter: catFilter || undefined,
      includeNsfwOverride: Boolean(catFilter) ? true : undefined,
      selectedCastNames: selectedCast,
      guestCast: guests,
      explicitEmptyCast: explicitEmpty,
      useStoryMood,
      customNote,
      channelId: bonus.channelId || undefined,
      onBonusResult: mobile ? result => {
        if (bonusBoxDialogState.value !== dialog) return;
        setMobileResult(prev => prev === pending ? { ...pending, ...result } : prev);
      } : undefined,
    });
    if (mobile) {
      // Handle early exits before any batch was started (e.g. an empty pool).
      const finishIfPending = () => {
        if (bonusBoxDialogState.value !== dialog) return;
        setMobileResult(prev => prev === pending ? { ...pending, cards: [] } : prev);
      };
      void job.then(finishIfPending, finishIfPending);
    }
  };

  const toggleCatExpandWithGuard = (catId: string) => {
    const isCollapsing = isExpanded(catId);
    const bodyEl = libBodyRef.current;
    let shouldCompensate = false;
    if (isCollapsing && bodyEl) {
      const secEl = bodyEl.querySelector<HTMLElement>(`section[data-bonus-cat="${CSS.escape(catId)}"]`);
      if (secEl) {
        shouldCompensate = shouldCompensateStickyCollapse({
          isCollapsing: true,
          containerTop: bodyEl.getBoundingClientRect().top,
          sectionTopBefore: secEl.getBoundingClientRect().top,
        });
      }
    }

    const setGroupState = hasActiveLibFilter ? setFilteredCollapsed : setExpandedCats;
    setGroupState(prev => toggleSet(prev, catId));

    if (shouldCompensate && bodyEl) {
      requestAnimationFrame(() => {
        const secEl = bodyEl.querySelector<HTMLElement>(`section[data-bonus-cat="${CSS.escape(catId)}"]`);
        if (!secEl) return;
        bodyEl.scrollTop = computeStickyCollapseScrollTop({
          currentScrollTop: bodyEl.scrollTop,
          containerTop: bodyEl.getBoundingClientRect().top,
          sectionTopAfter: secEl.getBoundingClientRect().top,
        });
      });
    }
  };

  const handleSubmitCatPanel = () => {
    if (!catPanel) return;
    if (catPanel.mode === 'create') {
      const clean = catPanel.name.trim();
      if (!clean) {
        toast('warning', '请输入新分类名称');
        return;
      }
      if (bonus.customCategories.length >= MAX_CUSTOM_BONUS_CATEGORIES) {
        toast('warning', `自定义子分类最多创建 ${MAX_CUSTOM_BONUS_CATEGORIES} 个`);
        return;
      }
      if (categories.some((c) => c.name.trim().toLowerCase() === clean.toLowerCase())) {
        toast('warning', `分类「${clean}」已存在`);
        return;
      }
      const id = `sp_bncat_${Date.now().toString(36)}`;
      updateBonusSettings({
        customCategories: [
          ...bonus.customCategories,
          { id, name: clean.slice(0, 20), baseCategory: catPanel.baseCategory, isNsfw: catPanel.isNsfw },
        ],
      });
      setExpandedCats((prev) => new Set([...prev, id]));
      setCatPanel(null);
      toast('success', `已创建特典分类「${clean}」`);
      return;
    }

    if (catPanel.mode === 'rename') {
      const clean = catPanel.name.trim();
      if (!clean) {
        toast('warning', '请输入分类名称');
        return;
      }
      if (categories.some((c) => c.id !== catPanel.catId && c.name.trim().toLowerCase() === clean.toLowerCase())) {
        toast('warning', `分类「${clean}」已存在`);
        return;
      }
      updateBonusSettings({
        customCategories: bonus.customCategories.map((c) =>
          c.id === catPanel.catId
            ? { ...c, name: clean.slice(0, 20), baseCategory: catPanel.baseCategory, isNsfw: catPanel.isNsfw }
            : c,
        ),
      });
      setCatPanel(null);
      toast('success', `已更新子分类「${clean}」`);
      return;
    }

    if (catPanel.mode === 'merge') {
      const res = mergeCustomBonusCategoryInto(bonus, catPanel.sourceId, catPanel.targetId);
      updateBonusSettings(res.next);
      const targetName = categories.find((c) => c.id === catPanel.targetId)?.name ?? '目标分类';
      setCatPanel(null);
      setOpenMenuCatId(null);
      toast('success', `已将「${catPanel.sourceName}」的 ${res.moved} 条词条合并至「${targetName}」`);
    }
  };

  const handleDeleteCustomCategory = (catId: string, baseCategory: BonusBuiltinCategoryId) => {
    const res = mergeCustomBonusCategoryInto(bonus, catId, baseCategory);
    updateBonusSettings(res.next);
    setOpenMenuCatId(null);
    toast('info', `已移除子分类，旗下 ${res.moved} 条词条已归回「${BONUS_BUILTIN_CATEGORY_LABELS[baseCategory]}」`);
  };

  const handleSaveEditedTheme = () => {
    if (!editingTheme) return;
    const cleanName = editingTheme.name.trim();
    const cleanPrompt = editingTheme.prompt.trim();
    if (!cleanName || !cleanPrompt) {
      toast('warning', '请填写特典主题名称与视觉企划提示词');
      return;
    }
    if (editingTheme.builtin) {
      const nextOverrides = { ...bonus.builtinOverrides };
      const pruned = pruneBuiltinBonusOverride(editingTheme.id, {
        name: cleanName,
        category: editingTheme.category,
        restyleOutfit: editingTheme.restyleOutfit,
        orientation: editingTheme.orientation,
        enabled: editingTheme.enabled,
        prompt: cleanPrompt,
      });
      if (pruned) nextOverrides[editingTheme.id] = pruned;
      else delete nextOverrides[editingTheme.id];
      updateBonusSettings({ builtinOverrides: nextOverrides });
      toast('success', `已保存内置特典「${cleanName}」`);
    } else if (editingTheme.isNew) {
      const id = `sp_bn_custom_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 5)}`;
      updateBonusSettings({
        customThemes: [
          {
            id,
            name: cleanName,
            category: editingTheme.category,
            restyleOutfit: editingTheme.restyleOutfit,
            orientation: editingTheme.orientation,
            enabled: editingTheme.enabled,
            prompt: cleanPrompt,
            builtin: false,
          },
          ...bonus.customThemes,
        ],
      });
      setExpandedCats((prev) => new Set([...prev, editingTheme.category]));
      toast('success', `已新增自建特典主题「${cleanName}」`);
    } else {
      updateBonusSettings({
        customThemes: bonus.customThemes.map((t) =>
          t.id === editingTheme.id
            ? {
                ...t,
                name: cleanName,
                category: editingTheme.category,
                restyleOutfit: editingTheme.restyleOutfit,
                orientation: editingTheme.orientation,
                enabled: editingTheme.enabled,
                prompt: cleanPrompt,
              }
            : t,
        ),
      });
      toast('success', `已更新特典主题「${cleanName}」`);
    }
    setEditingTheme(null);
  };

  const handleResetBuiltinTheme = (themeId: string) => {
    const next = { ...bonus.builtinOverrides };
    delete next[themeId];
    updateBonusSettings({ builtinOverrides: next });
    setEditingTheme(null);
    toast('info', '已恢复该内置特典主题的出厂默认企划词');
  };

  const handleDeleteCustomTheme = (themeId: string) => {
    updateBonusSettings({
      customThemes: bonus.customThemes.filter((t) => t.id !== themeId),
    });
    setEditingTheme(null);
    toast('info', '已删除自建特典主题');
  };

  const handleResetEntireLibrary = async () => {
    const ok = await confirmText(
      '还原初始 32 套盲盒词库？',
      '将清空自定义特典、自定义子分类以及对内置词条的修改，恢复出厂 32 套精雕词库（保留你的自动掉落开关、概率、外观皮肤与音效偏好）。',
      '确认还原',
    );
    if (!ok) return;
    updateBonusSettings(resetBonusLibraryToBuiltinDefaults(bonus));
    setEditingTheme(null);
    setCatPanel(null);
    setBatchSelectedIds(new Set());
    toast('success', '已恢复出厂初始 32 套番外特典词库');
  };

  const allVisibleIds = filteredCategoryGroups.flatMap((g) => g.items.map((t) => t.id));
  const customIdsSet = new Set(bonus.customThemes.map((t) => t.id));
  const selectedCustomCount = [...batchSelectedIds].filter((id) => customIdsSet.has(id)).length;
  const activePoolCount = categories.reduce(
    (sum, cat) =>
      sum +
      (cat.enabled
        ? resolvedThemes.filter((t) => t.category === cat.id && t.enabled).length
        : 0),
    0,
  );

  const foldAllButton = (
    <button data-stn-action="tool" type="button" class={mobile ? undefined : 'stn-btn stn-btn-ghost stn-btn-small'}
      disabled={!filteredCategoryGroups.length}
      onClick={() => {
        const shown = new Set(filteredCategoryGroups.map(g => g.cat.id));
        if (hasActiveLibFilter) setFilteredCollapsed(allOpen ? shown : new Set());
        else setExpandedCats(allOpen ? new Set() : shown);
      }}>
      {allOpen ? '全收起' : '全展开'}
    </button>
  );

  const quickImportInput = (
    <input
      ref={quickImportInputRef}
      type="file"
      accept=".json,application/json"
      hidden
      onChange={(e) => {
        const f = (e.currentTarget as HTMLInputElement).files?.[0];
        e.currentTarget.value = '';
        if (f) {
          setBackupReq({ kind: 'bonus', action: 'import', initialFile: f });
        }
      }}
    />
  );

  const stepper = (
    <div data-stn-part="tools" data-stn-frame="none" class="stm-bonus-stepper">
      <button data-stn-action="tool" type="button" aria-label="减少连抽张数" disabled={drawCount<=1} onClick={()=>changeDrawCount(drawCount-1)}>−</button>
      <StudioNumber type="number" min={1} max={20} step={1} value={drawCount}
        aria-label="一次连抽张数" class="text_pole" onInput={event=>changeDrawCount(event.currentTarget.valueAsNumber)} />
      <button data-stn-action="tool" type="button" aria-label="增加连抽张数" disabled={drawCount>=20} onClick={()=>changeDrawCount(drawCount+1)}>+</button>
    </div>
  );

  if (mobile) {
    const closeGuest = () => { setAddingGuest(false); setGuestName(''); setGuestTags(''); };
    const closeTheme = () => setEditingTheme(null);
    const closeCategory = () => setCatPanel(null);
    const openTheme = (item?: BonusThemePreset) => setEditingTheme({
      isNew: !item, id: item?.id ?? '', builtin: !!item?.builtin, name: item?.name ?? '',
      category: item?.category ?? categories[0]?.id ?? 'daily',
      restyleOutfit: item?.restyleOutfit ?? true, orientation: item?.orientation ?? 'auto',
      enabled: item?.enabled ?? true, prompt: item?.prompt ?? '',
    });
    const openCategory = (catId?: string) => {
      const cat = categories.find(c => c.id === catId);
      setCatPanel(cat
        ? { mode: 'rename', catId: cat.id, name: cat.name, baseCategory: cat.baseCategory, isNsfw: cat.isNsfw }
        : { mode: 'create', name: '', baseCategory: 'daily', isNsfw: false });
    };
    const setBatchEnabled = (enabled: boolean) => {
      if (!batchSelectedIds.size) return;
      updateBonusSettings(batchSetBonusThemesEnabled(bonus, batchSelectedIds, enabled));
      setBatchSelectedIds(new Set());
      setBatchMode(false);
    };
    const changeTab = (next: 'draw' | 'library') => {
      setTab(next);
      scrollLibToTop();
    };
    const drawFooter = <button data-stn-action="primary" class="bb-primary bb-fill" disabled={!cfg.enabled || targetFloor < 0}
      onClick={() => handleDrawNow()}>
      {pickMode === 'manual' ? `抽取所选特典 (${manualThemeIds.length})` : `手动抽取 ${drawCount} 张番外盲盒`}
    </button>;

    return <>
      <BonusSheet title="番外特典盲盒工坊" full onClose={closeBonusBoxDialog} bodyRef={libBodyRef}
        blocked={!!(editingTheme || catPanel || addingGuest || mobileResult || backupReq)}
        footer={<>
          <button data-stn-action="tool" onClick={closeBonusBoxDialog}>关闭</button>
          {tab === 'draw' ? drawFooter : <small>共 {resolvedThemes.length} 套 · 当前生效 {activePoolCount} 套</small>}
        </>}>
        {quickImportInput}
        <div data-stn-part="segments" class="bb-seg bb-tabs">
          <button aria-pressed={tab === 'draw'} onClick={() => changeTab('draw')}>抽取与开关</button>
          <button aria-pressed={tab === 'library'} onClick={() => changeTab('library')}>特典词库 ({activePoolCount}/{resolvedThemes.length})</button>
        </div>
        {!cfg.enabled && <div data-stn-part="card" class="bb-card bb-warn">星绘总开关已关闭，请先在星绘顶部开启。</div>}
        {tab === 'draw' ? <>
          <div data-stn-part="card" class="bb-card">
            <div class="bb-between">
              <b>自动随楼掉落</b>
              <button data-stn-action="tool" class="bb-link" aria-expanded={showAdvSettings} onClick={() => setShowAdvSettings(v => !v)}>
                API / 皮肤音效 {showAdvSettings ? '▴' : '▾'}
              </button>
            </div>
            <div data-stn-part="segments" class="bb-seg" aria-label="番外自动掉落模式">
              {([['off', '关闭'], ['random', `随机 ${bonus.dropChance}%`], ['always', '每楼必掉']] as const).map(([mode, label]) =>
                <button key={mode} aria-pressed={bonus.triggerMode === mode} onClick={() => setTriggerModeClean(mode)}>{label}</button>)}
            </div>
            {bonus.triggerMode === 'random' && <label class="bb-row">
              <small>掉落概率 {bonus.dropChance}%</small>
              <input data-stn-part="range" type="range" min={5} max={100} step={5} value={bonus.dropChance}
                onInput={e => updateBonusSettings({ dropChance: e.currentTarget.valueAsNumber })} />
            </label>}
            {showAdvSettings && <div data-stn-part="subsection" class="bb-inset">
              <BonusSwitch label="双轨独立 API 抽盒" checked={bonus.apiMode === 'separate_round'}
                onChange={on => updateBonusSettings({ apiMode: on ? 'separate_round' : 'same_round' })} />
              <div class="bb-between">
                <span>3D 卡包皮肤</span>
                <div data-stn-part="segments" class="bb-seg bb-skins">
                  {([['random', '随机'], ['starlight', '白金'], ['capsule', '绯红'], ['envelope', '星夜']] as const).map(([id, label]) =>
                    <button key={id} title={BONUS_BOX_STYLE_LABELS[id]} aria-pressed={bonus.boxTheme === id}
                      onClick={() => updateBonusSettings({ boxTheme: id })}>{label}</button>)}
                </div>
              </div>
              <BonusSwitch label="开盒撕包音效" checked={bonus.boxSfx} onChange={boxSfx => updateBonusSettings({ boxSfx })} />
              <BonusSwitch label="出图后保持密封待拆" checked={bonus.defaultSealed}
                onChange={defaultSealed => updateBonusSettings({ defaultSealed })} />
              <span>独立 / 手动抽盒专用副 API</span>
              <TextChannelPicker options={subApiOptions} value={bonus.channelId} follow onPick={channelId => updateBonusSettings({ channelId })} />
              <details data-stn-part="subsection" class="bb-extras" open={pickMode === 'manual' || !!catFilter || !!customNote}>
                <summary>指定主题、限定系列与附加心愿</summary>
                <div class="bb-stack">
                  <div data-stn-part="segments" class="bb-seg">
                    <button aria-pressed={pickMode === 'random'} onClick={() => setPickMode('random')}>随机抽签</button>
                    <button aria-pressed={pickMode === 'manual'} onClick={() => setPickMode('manual')}>指定主题 ({manualThemeIds.length}/3)</button>
                  </div>
                  {pickMode === 'random' ? <select data-stn-part="filter" aria-label="限定盲盒系列范围" value={catFilter} onChange={e => setCatFilter(e.currentTarget.value)}>
                    <option value="">全部已启用分类（惊喜混抽）</option>
                    {categories.map(c => <option key={c.id} value={c.id}>{c.name}{c.isNsfw ? '（私密）' : ''}</option>)}
                  </select> : <>
                    <SearchField type="search" placeholder="搜索特典名称或提示词…" value={manualSearch} onSearch={setManualSearch} />
                    {manualThemeIds.length > 0 && <div class="bb-wrap">{manualThemeIds.map((id, index) => {
                      const hit = resolvedThemes.find(t => t.id === id);
                      return hit && <button data-stn-action="choice" class="bb-chip" key={id} onClick={() => toggleManualTheme(id)}>#{index+1} {hit.name} ×</button>;
                    })}</div>}
                    {pickCategoryGroups.map(({ cat, items, pickedCount }) => {
                      const open = !!manualSearch.trim() || expandedPickCats.has(cat.id);
                      return <div key={cat.id} class="bb-stack">
                        <button data-stn-action="tool" class="bb-link" aria-expanded={open} disabled={!!manualSearch.trim()}
                          onClick={() => setExpandedPickCats(prev => toggleSet(prev, cat.id))}>
                          {open ? '▾' : '▸'} {cat.name}{cat.isNsfw ? '（私密）' : ''} ({pickedCount}/{items.length})
                        </button>
                        {open && <div class="bb-wrap">{items.map(t => <button key={t.id} data-stn-action="choice" class="bb-chip" title={t.prompt}
                          aria-pressed={manualThemeIds.includes(t.id)} onClick={() => toggleManualTheme(t.id)}>{t.name}</button>)}</div>}
                      </div>;
                    })}
                  </>}
                  <input data-stn-part="field" type="text" placeholder="附加小心愿（可选）" value={customNote} onInput={e => setCustomNote(e.currentTarget.value)} />
                </div>
              </details>
            </div>}
            <label class="bb-check"><input data-stn-part="check" type="checkbox" checked={bonus.showFloorBtn}
              onChange={e => updateBonusSettings({ showFloorBtn: e.currentTarget.checked })} />聊天消息栏显示手动抽盒图标</label>
            <label class="bb-check"><input data-stn-part="check" type="checkbox" checked={bonus.allowNsfwInRandom}
              onChange={e => updateBonusSettings({ allowNsfwInRandom: e.currentTarget.checked })} />允许全池随机抽中「私密限定」</label>
          </div>
          <div data-stn-part="card" class="bb-card">
            <b>① 挂载楼层</b>
            <select data-stn-part="field" aria-label="挂载楼层" value={String(targetFloor)} onChange={e => setTargetFloor(Number(e.currentTarget.value))}>
              {!storyFloors.length && <option value="-1">当前暂无对话楼层</option>}
              {storyFloors.map(f => <option key={f.id} value={String(f.id)}>{f.label}</option>)}
            </select>
            <label class="bb-check bb-quiet"><input data-stn-part="check" type="checkbox" checked={useStoryMood}
              onChange={e => setUseStoryMood(e.currentTarget.checked)} />结合本楼剧情情绪余韵（不勾则纯拍独立平行大片）</label>
          </div>
          <div data-stn-part="card" class="bb-card">
            <div class="bb-between">
              <b title={castFromMem ? '已沿用本聊天上次选择' : undefined}>② 出镜参演人物</b>
              <div class="bb-row bb-cast">
                <button data-stn-action="tool" class="bb-link" onClick={() => {
                  matchFloorCast();
                  setMutedGuests(new Set(guestCast.filter(g => !targetFloorText.includes(g.name)).map(g => g.name)));
                }}>匹配本楼</button>
                <button data-stn-action="tool" class="bb-link" onClick={() => {
                  setCastFromMem(false); setSelectedCast(availableCastNames); setMutedGuests(new Set());
                }}>全选</button>
                <button data-stn-action="tool" class="bb-link bb-quiet" onClick={() => {
                  setCastFromMem(false); setSelectedCast([]); setMutedGuests(new Set(guestCast.map(g => g.name)));
                }}>空镜</button>
              </div>
            </div>
            <div class="bb-wrap">
              {availableCastNames.map(name => <button data-stn-action="choice" class="bb-chip" key={name} aria-pressed={selectedCast.includes(name)}
                onClick={() => toggleCastMember(name)}><span>{selectedCast.includes(name) ? '✓ ' : ''}{name}</span></button>)}
              {guestCast.map((g, index) => <button key={index} data-stn-action="choice" class="bb-chip" aria-pressed={!mutedGuests.has(g.name)}
                onClick={() => { setCastFromMem(false); setMutedGuests(prev => toggleSet(prev, g.name)); }}>
                <span>{mutedGuests.has(g.name) ? '' : '✓ '}{g.name}</span></button>)}
              <button data-stn-intent="add" class="bb-chip bb-tint" onClick={() => setAddingGuest(true)}>+ 临时加入</button>
            </div>
          </div>
          <div data-stn-part="card" class="bb-card">
            <div class="bb-between">
              <div class="bb-info"><b>③ 一次连抽张数</b>
                <small>{pickMode === 'random' ? '支持直接输入 1 ~ 20 张' : '按所选主题数量出图，最多 3 张'}</small>
              </div>
              {pickMode === 'random' ? stepper : <b>{manualThemeIds.length} 张</b>}
            </div>
          </div>
        </> : <>
          <div data-stn-part="card" class="bb-card bb-tools">
            <SearchField type="search" placeholder="搜索特典名称或提示词…" value={libQuery}
              onSearch={changeLibQuery} />
            <div data-stn-part="segments" class="bb-seg bb-filter">
              {([['all','全部'], ['enabled','已启用'], ['disabled','已停用'], ['custom','自建']] as const).map(([id, label]) =>
                <button key={id} aria-pressed={libFilter === id} title={id === 'custom' ? '自建或已修改的词条' : label}
                  onClick={() => changeLibFilter(id)}>{label}</button>)}
            </div>
            <div data-stn-part="tools" class="bb-actions">
              <button data-stn-intent="create" data-stn-action="primary" class="bb-primary" onClick={() => openTheme()}>+ 新建特典</button>
              <button data-stn-action="choice" aria-expanded={showCats} onClick={() => setShowCats(v => !v)}>子分类 ({categories.length})</button>
              <button data-stn-action="choice" aria-pressed={batchMode} onClick={() => {
                setBatchMode(v => !v); setBatchSelectedIds(new Set()); setBatchMoveCat(categories[0]?.id ?? 'daily');
              }}>{batchMode ? '退出批量' : '批量'}</button>
              {foldAllButton}
              <button data-stn-action="tool" class="bb-more" aria-label="词库操作" aria-expanded={showLibMenu} onClick={() => setShowLibMenu(v => !v)}>···</button>
            </div>
            {showCats && <div data-stn-part="tools" data-stn-frame="none" class="bb-wrap bb-options">
              {categories.map(c => <button data-stn-action="choice" class="bb-chip" key={c.id} aria-expanded={isExpanded(c.id)}
                onClick={() => toggleCatExpandWithGuard(c.id)}><span>{isExpanded(c.id) ? '▾ ' : '▸ '}{c.name}</span></button>)}
              <button data-stn-action="tool" class="bb-tint" onClick={() => openCategory()}>+ 子分类 ({bonus.customCategories.length}/{MAX_CUSTOM_BONUS_CATEGORIES})</button>
            </div>}
            {showLibMenu && <div data-stn-part="tools" data-stn-frame="none" class="bb-wrap bb-options" onClick={() => setShowLibMenu(false)}>
              <button data-stn-intent="import" onClick={triggerQuickFileImport}>导入文件</button>
              <button data-stn-intent="import" onClick={() => setBackupReq({ kind:'bonus', action:'import', initialPasteOpen:true })}>粘贴导入</button>
              <button data-stn-intent="export" onClick={() => setBackupReq({ kind:'bonus', action:'export' })}>导出</button>
              <button data-stn-intent="reset" data-stn-action="danger" class="bb-danger" onClick={() => void handleResetEntireLibrary()}>还原出厂</button>
            </div>}
            {batchMode && <div data-stn-part="tools" data-stn-frame="none" class="bb-stack bb-batch">
              <div class="bb-between">
                <span>已选 {batchSelectedIds.size} 条</span>
                <div data-stn-part="tools" class="bb-actions">
                  <button data-stn-action="primary" class="bb-primary" disabled={!batchSelectedIds.size} onClick={() => setBatchEnabled(true)}>批量启用</button>
                  <button data-stn-action="tool" disabled={!batchSelectedIds.size} onClick={() => setBatchEnabled(false)}>批量停用</button>
                </div>
              </div>
              <div class="bb-wrap">
                <button data-stn-action="tool" onClick={() => setBatchSelectedIds(new Set(allVisibleIds))}>全选当前</button>
                <button data-stn-action="tool" onClick={() => setBatchSelectedIds(new Set())}>清空选择</button>
                {selectedCustomCount > 0 && <button data-stn-intent="delete" data-stn-action="danger" class="bb-danger" onClick={() => {
                  const res = batchDeleteCustomBonusThemes(bonus, batchSelectedIds);
                  updateBonusSettings(res.next); setBatchSelectedIds(new Set());
                  toast('info', `已删除 ${res.deleted} 套自建特典（内置特典自动保留）`);
                }}>删自建 ({selectedCustomCount})</button>}
              </div>
              <div class="bb-row">
                <select data-stn-part="field" aria-label="移动至分类" value={batchMoveCat} onChange={e => setBatchMoveCat(e.currentTarget.value)}>
                  {categories.map(c => <option key={c.id} value={c.id}>移至：{c.name}</option>)}
                </select>
                <button data-stn-intent="move" disabled={!batchSelectedIds.size} onClick={() => {
                  const res = batchMoveBonusThemesToCategory(bonus, batchSelectedIds, batchMoveCat);
                  updateBonusSettings(res.next); setBatchSelectedIds(new Set());
                  toast('success', `已移动 ${res.moved} 套特典`);
                }}>确认移动</button>
              </div>
            </div>}
          </div>
          {!filteredCategoryGroups.length && <div data-stn-part="card" class="bb-card">没有匹配的特典词条</div>}
          {filteredCategoryGroups.map(({ cat, items }) => {
            const open = isExpanded(cat.id);
            const menuOpen = openMenuCatId === cat.id;
            const allSelected = items.length > 0 && items.every(t => batchSelectedIds.has(t.id));
            return <section key={cat.id} data-stn-part="card" class="bb-card bb-category" data-bonus-cat={cat.id}>
              <div class="bb-row bb-category-head">
                {batchMode && <input data-stn-part="check" type="checkbox" aria-label={`全选${cat.name}`} checked={allSelected}
                  onChange={() => setBatchSelectedIds(prev => {
                    const next = new Set(prev);
                    items.forEach(t => allSelected ? next.delete(t.id) : next.add(t.id));
                    return next;
                  })} />}
                <button data-stn-part="fold-trigger" class="bb-fold" aria-expanded={open} onClick={() => toggleCatExpandWithGuard(cat.id)}>
                  <span>{open ? '▾' : '▸'}</span><b>{cat.name}</b>
                  {cat.isNsfw && <span data-stn-part="badge" class="bb-tag bb-warn">私密</span>}
                  {!cat.enabled && <span data-stn-part="badge" class="bb-tag">已暂停</span>}
                  <small>{cat.enabled ? items.filter(t => t.enabled).length : 0}/{items.length}</small>
                </button>
                <button data-stn-action="tool" class="bb-link" aria-expanded={menuOpen} aria-label={`${cat.name}分类操作`}
                  onClick={() => setOpenMenuCatId(menuOpen ? null : cat.id)}>···</button>
              </div>
              {menuOpen && <div data-stn-part="tools" data-stn-frame="none" class="bb-wrap bb-options">
                <button data-stn-action="tool" onClick={() => updateBonusSettings(toggleBonusCategoryPoolEnabled(bonus, cat.id))}>{cat.enabled ? '暂停此类' : '恢复此类'}</button>
                {[true,false].map(on => <button data-stn-action="tool" key={String(on)} onClick={() => {
                  updateBonusSettings(setCategoryAllBonusThemesEnabled(bonus, cat.id, on)); setOpenMenuCatId(null);
                }}>{on ? '本类全启用' : '本类全停用'}</button>)}
                {!cat.builtin && <>
                  <button data-stn-intent="rename" onClick={() => openCategory(cat.id)}>重命名</button>
                  <button data-stn-action="tool" onClick={() => setCatPanel({ mode: 'merge', sourceId: cat.id, sourceName: cat.name, targetId: cat.baseCategory })}>合并至…</button>
                  <button data-stn-intent="delete" data-stn-action="danger" class="bb-danger" onClick={() => handleDeleteCustomCategory(cat.id, cat.baseCategory)}>删除子分类</button>
                </>}
              </div>}
              {open && <div class="bb-list">
                {!items.length && <small>本分类暂无词条，点「+ 新建特典」添加</small>}
                {items.map(t => {
                  const checked = batchMode ? batchSelectedIds.has(t.id) : t.enabled;
                  const toggleRow = () => batchMode
                    ? setBatchSelectedIds(prev => toggleSet(prev, t.id))
                    : updateBonusSettings(setSingleBonusThemeEnabled(bonus, t, !checked));
                  return <div data-stn-part="subsection" class="bb-item" key={t.id} onClick={batchMode ? toggleRow : undefined}>
                    <input data-stn-part="check" type="checkbox" aria-label={t.name} checked={checked} onClick={e => e.stopPropagation()} onChange={toggleRow} />
                    <div class="bb-info">
                      <div class="bb-row"><strong title={t.name}>{t.name}</strong>
                        <span data-stn-part="badge" class="bb-tag">{t.restyleOutfit ? '换装/AU' : '保留原装'}</span>
                      </div>
                      <small title={t.prompt}>{t.prompt}</small>
                    </div>
                    <div data-stn-part="tools" class="bb-actions" onClick={e => e.stopPropagation()}>
                      <button data-stn-action="tool" class="bb-tint" disabled={!cfg.enabled || targetFloor < 0} onClick={() => handleDrawNow([t])}>直抽</button>
                      <button data-stn-action="tool" title="编辑特典词条" onClick={() => openTheme(t)}>改</button>
                    </div>
                  </div>;
                })}
              </div>}
            </section>;
          })}
        </>}
      </BonusSheet>

      {addingGuest && <BonusSheet title="临时加入出镜人物" onClose={closeGuest}
        footer={<><button data-stn-action="tool" onClick={closeGuest}>取消</button><button data-stn-intent="add" data-stn-action="primary" class="bb-primary" onClick={addGuestMember}>加入</button></>}>
        <div data-stn-part="card" class="bb-card">
          <label class="bb-field">人物名称
            <input data-stn-part="field" type="text" placeholder="例如：路人甲 / 神秘猫猫" value={guestName}
              onInput={e => setGuestName(e.currentTarget.value)} />
          </label>
          <details data-stn-part="subsection" class="bb-extras"><summary>外貌描述（可选）</summary>
            <input data-stn-part="field" type="text" placeholder="简要外貌 Tag 或中文描述" value={guestTags}
              onInput={e => setGuestTags(e.currentTarget.value)} />
          </details>
        </div>
      </BonusSheet>}

      {editingTheme && <BonusSheet title={editingTheme.isNew ? '新建特典词条' : '编辑特典词条'} onClose={closeTheme}
        footer={<>
          {editingTheme.builtin && isBuiltinBonusEdited(bonus, editingTheme.id)
            ? <button data-stn-intent="reset" onClick={() => handleResetBuiltinTheme(editingTheme.id)}>恢复内置默认</button>
            : !editingTheme.builtin && !editingTheme.isNew
              ? <button data-stn-intent="delete" data-stn-action="danger" class="bb-danger" onClick={() => handleDeleteCustomTheme(editingTheme.id)}>删除</button>
              : <button data-stn-action="tool" onClick={closeTheme}>取消</button>}
          <button data-stn-intent="save" data-stn-action="primary" class="bb-primary" onClick={handleSaveEditedTheme}>保存特典</button>
        </>}>
        <div data-stn-part="card" class="bb-card">
          <label class="bb-field">特典名称
            <input data-stn-part="field" type="text" value={editingTheme.name} placeholder="例如：冬夜雪景·围巾"
              onInput={e => setEditingTheme({ ...editingTheme, name: e.currentTarget.value })} />
          </label>
          <div class="bb-grid">
            <label class="bb-field">所属分类
              <select data-stn-part="field" value={editingTheme.category} onChange={e => setEditingTheme({ ...editingTheme, category: e.currentTarget.value })}>
                {categories.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
              </select>
            </label>
            <label class="bb-field">服装模式
              <select data-stn-part="field" value={editingTheme.restyleOutfit ? 'restyle' : 'keep'}
                onChange={e => setEditingTheme({ ...editingTheme, restyleOutfit: e.currentTarget.value === 'restyle' })}>
                <option value="restyle">换装/AU</option><option value="keep">保留原装</option>
              </select>
            </label>
          </div>
          <label class="bb-field">特典导演提示词
            <textarea data-stn-part="writing" placeholder="描述画面构图与氛围…" value={editingTheme.prompt}
              onInput={e => setEditingTheme({ ...editingTheme, prompt: e.currentTarget.value })} />
          </label>
          <details data-stn-part="subsection" class="bb-extras">
            <summary>推荐画幅方向 · {({auto:'自动', portrait:'竖幅', landscape:'横幅'})[editingTheme.orientation]}</summary>
            <select data-stn-part="field" aria-label="推荐画幅方向" value={editingTheme.orientation} onChange={e => setEditingTheme({
              ...editingTheme, orientation: e.currentTarget.value as BonusThemePreset['orientation'],
            })}>
              <option value="auto">自动按画面构图决定</option>
              <option value="portrait">竖构图</option>
              <option value="landscape">横构图</option>
            </select>
          </details>
        </div>
      </BonusSheet>}

      {catPanel && <BonusSheet title={({ create:'新建子分类', rename:'编辑子分类', merge:'合并子分类' })[catPanel.mode]}
        onClose={closeCategory} footer={<>
          <button data-stn-action="tool" onClick={closeCategory}>取消</button>
          <button data-stn-intent={catPanel.mode === 'merge' ? undefined : catPanel.mode === 'create' ? 'create' : 'save'} data-stn-action="primary" class="bb-primary" onClick={handleSubmitCatPanel}>
            {({ create:'创建', rename:'保存', merge:'确认合并' })[catPanel.mode]}
          </button>
        </>}>
        <div data-stn-part="card" class="bb-card">
          {catPanel.mode === 'merge' ? <label class="bb-field">移除「{catPanel.sourceName}」并将词条合并至
            <select data-stn-part="field" value={catPanel.targetId} onChange={e => setCatPanel({ ...catPanel, targetId: e.currentTarget.value })}>
              {categories.filter(c => c.id !== catPanel.sourceId).map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
            </select>
          </label> : <>
            <label class="bb-field">子分类名称
              <input data-stn-part="field" type="text" value={catPanel.name} maxLength={20} placeholder="例如：节日特辑"
                onInput={e => setCatPanel({ ...catPanel, name: e.currentTarget.value })} />
            </label>
            <label class="bb-field">归属基础大类
              <select data-stn-part="field" value={catPanel.baseCategory}
                onChange={e => setCatPanel({ ...catPanel, baseCategory: e.currentTarget.value as BonusBuiltinCategoryId })}>
                {BONUS_BUILTIN_CATEGORY_IDS.map(id => <option key={id} value={id}>{BONUS_BUILTIN_CATEGORY_LABELS[id]}</option>)}
              </select>
            </label>
            <label class="bb-check"><input data-stn-part="check" type="checkbox" checked={catPanel.isNsfw}
              onChange={e => setCatPanel({ ...catPanel, isNsfw: e.currentTarget.checked })} />私密保护</label>
          </>}
        </div>
      </BonusSheet>}

      {mobileResult && <BonusSheet title={mobileResult.cards
        ? mobileResult.cards.length === 0 ? '番外盲盒' : `番外盲盒开盒结果 (${mobileResult.cards.length}/${mobileResult.requested} 张)`
        : `正在绘制番外盲盒 (${mobileResult.requested} 张)`} onClose={() => setMobileResult(null)}
        footer={mobileResult.cards?.length === 0
          ? <button data-stn-action="primary" class="bb-primary bb-fill" onClick={() => setMobileResult(null)}>返回工坊</button>
          : <button data-stn-action="primary" class="bb-primary bb-fill" onClick={closeBonusBoxDialog}>
            {mobileResult.cards ? '收下' : '后台绘制，关闭工坊'}
          </button>}>
        <div data-stn-part="card" class="bb-card" aria-live="polite">
          <small>{mobileResult.floor} · 出镜：{mobileResult.cast}</small>
          {mobileResult.summary && mobileResult.cards && mobileResult.cards.length < mobileResult.requested &&
            <small>{mobileResult.summary}</small>}
          {!mobileResult.cards ? <small>正在处理，关闭工坊不会中止绘制。</small>
            : !mobileResult.cards.length ? (mobileResult.summary ? null : <small>本次没有生成新卡，请检查生图提示。</small>)
            : <div class="bb-list">
              {mobileResult.cards.map((card, index) =>
                <div data-stn-part="subsection" class="bb-item" key={index}>
                  <div class="bb-info">
                    <strong>#{index + 1} · {card.themeName}</strong>
                    <small>皮肤：{BONUS_BOX_STYLE_LABELS[card.boxStyle]} · 已写入画廊</small>
                  </div>
                  <span data-stn-part="badge" class="bb-tag bb-ok">已出卡</span>
                </div>)}
            </div>}
        </div>
      </BonusSheet>}

      {backupReq && <LibraryBackupModal inline request={backupReq} onClose={() => setBackupReq(null)} />}
    </>;
  }

  return (
    <>
      <div data-stn-part="overlay"
        class="stm-style-editor-backdrop stn-scope"
        role="dialog"
        aria-modal="true"
        aria-label="星绘 · 番外特典盲盒工坊"
        onClick={(e) => {
          if (e.target === e.currentTarget) closeBonusBoxDialog();
        }}
      >
        <div data-stn-part="dialog" class="stm-bonus-modal" onClick={(e) => e.stopPropagation()}>
          <TitleBar
            icon="fa-gift"
            title="星绘 · 番外特典盲盒工坊"
            onClose={closeBonusBoxDialog}
          />
          {quickImportInput}

          <div data-stn-part="segments" class="stm-bonus-top-tabs">
            <button
              type="button"
              aria-pressed={tab === 'draw'} class={tab === 'draw' ? 'active' : ''}
              onClick={() => setTab('draw')}
            >
              <i class="fa-solid fa-gift" /> 抽取与开关
            </button>
            <button
              type="button"
              aria-pressed={tab === 'library'} class={tab === 'library' ? 'active' : ''}
              onClick={() => setTab('library')}
            >
              <i class="fa-solid fa-swatchbook" /> 特典词库 ({activePoolCount}/{resolvedThemes.length})
            </button>
          </div>

          {tab === 'draw' ? (
            <div class="stm-single-scroll-body stm-bonus-draw-body">
              {/* 0. 顶部醒目总开关卡片：一眼看清开没开，点一下即关/开 */}
              <div data-stn-part="card" class={`stm-bonus-card stm-bonus-master-card ${bonus.triggerMode !== 'off' ? 'is-auto-on' : ''}`}>
                <div class="stm-bonus-sec-head">
                  <div>
                    <b>⚡ 番外盲盒自动随楼掉落开关</b>
                    <span data-stn-part="badge" class={`stm-lib-badge ${bonus.triggerMode !== 'off' ? 'is-custom' : ''}`} style={{ marginLeft: '6px' }}>
                      {bonus.triggerMode === 'off'
                        ? '当前已关闭（仅手动抽，不耗额外额度）'
                        : bonus.triggerMode === 'always'
                          ? '已开启 · 每层 AI 回复必掉'
                          : `已开启 · 每楼 ${bonus.dropChance}% 概率掉落`}
                    </span>
                  </div>
                  <button
                    type="button"
                    data-stn-action="tool" class="stn-btn stn-btn-ghost stn-btn-small"
                    onClick={() => setShowAdvSettings((v) => !v)}
                  >
                    <i class="fa-solid fa-sliders" /> {showAdvSettings ? '收起高级设置' : '双轨 API / 皮肤音效'}
                  </button>
                </div>

                <div data-stn-part="segments" class="stm-bonus-trigger-seg" role="group" aria-label="番外自动掉落模式">
                  {(
                    [
                      ['off', '关闭'],
                      ['random', `随机 ${bonus.dropChance}%`],
                      ['always', '每楼必掉'],
                    ] as const
                  ).map(([mode, label]) => (
                    <button
                      key={mode}
                      type="button"
                      aria-pressed={bonus.triggerMode === mode} class={bonus.triggerMode === mode ? 'active' : ''}
                      onClick={() => setTriggerModeClean(mode)}
                    >
                      {label}
                    </button>
                  ))}
                </div>

                {bonus.triggerMode === 'random' && (
                  <label class="stn-field">
                    <span>每楼惊喜掉落概率：<b>{bonus.dropChance}%</b></span>
                    <input data-stn-part="range"
                      type="range"
                      min={5}
                      max={100}
                      step={5}
                      value={bonus.dropChance}
                      onInput={(e) =>
                        updateBonusSettings({
                          dropChance: Number((e.currentTarget as HTMLInputElement).value),
                        })
                      }
                    />
                  </label>
                )}

                <div class="stm-bonus-checks">
                  <label class="stm-check-chip">
                    <input data-stn-part="check"
                      type="checkbox"
                      checked={bonus.showFloorBtn}
                      onChange={(e) =>
                        updateBonusSettings({
                          showFloorBtn: (e.currentTarget as HTMLInputElement).checked,
                        })
                      }
                    />
                    <span>聊天消息栏显示 🎁 手动抽盒图标</span>
                  </label>
                  <label class="stm-check-chip">
                    <input data-stn-part="check"
                      type="checkbox"
                      checked={bonus.allowNsfwInRandom}
                      onChange={(e) =>
                        updateBonusSettings({
                          allowNsfwInRandom: (e.currentTarget as HTMLInputElement).checked,
                        })
                      }
                    />
                    <span>允许全池随机抽中「私密限定」</span>
                  </label>
                </div>

                {showAdvSettings && (
                  <div class="stm-bonus-auto-drawer">
                    <div class="stm-bonus-row-2col">
                      <label class="stn-field">
                        <span>自动掉落时副 API 调度方式</span>
                        <select data-stn-part="field"
                          class="text_pole stn-select"
                          value={bonus.apiMode}
                          onChange={(e) =>
                            updateBonusSettings({
                              apiMode: (e.currentTarget as HTMLSelectElement).value as BonusApiMode,
                            })
                          }
                        >
                          {(Object.keys(BONUS_API_MODE_LABELS) as BonusApiMode[]).map((k) => (
                            <option key={k} value={k}>
                              {BONUS_API_MODE_LABELS[k]}
                            </option>
                          ))}
                        </select>
                      </label>
                      <label class="stn-field">
                        <span>单独出 / 手动抽盒专用副 API 渠道</span>
                        <TextChannelPicker options={subApiOptions} value={bonus.channelId} follow onPick={next=>updateBonusSettings({channelId:next})} />
                      </label>
                    </div>

                    <div class="stm-bonus-row-2col">
                      <label class="stn-field">
                        <span>楼层 3D 盲盒外观皮肤</span>
                        <select data-stn-part="field"
                          class="text_pole stn-select"
                          value={bonus.boxTheme}
                          onChange={(e) =>
                            updateBonusSettings({
                              boxTheme: (e.currentTarget as HTMLSelectElement).value as BonusBoxThemePref,
                            })
                          }
                        >
                          {(Object.keys(BONUS_BOX_STYLE_LABELS) as BonusBoxThemePref[]).map((k) => (
                            <option key={k} value={k}>
                              {BONUS_BOX_STYLE_LABELS[k]}
                            </option>
                          ))}
                        </select>
                      </label>
                      <div class="stm-bonus-checks" style={{ alignSelf: 'end', paddingBottom: '4px' }}>
                        <label class="stm-check-chip">
                          <input data-stn-part="check"
                            type="checkbox"
                            checked={bonus.defaultSealed}
                            onChange={(e) =>
                              updateBonusSettings({
                                defaultSealed: (e.currentTarget as HTMLInputElement).checked,
                              })
                            }
                          />
                          <span>出图后先保持 3D 密封待拆</span>
                        </label>
                        <label class="stm-check-chip">
                          <input data-stn-part="check"
                            type="checkbox"
                            checked={bonus.boxSfx}
                            onChange={(e) =>
                              updateBonusSettings({
                                boxSfx: (e.currentTarget as HTMLInputElement).checked,
                              })
                            }
                          />
                          <span>拆盒轻柔风铃音效</span>
                        </label>
                      </div>
                    </div>
                  </div>
                )}
              </div>

              {/* 1. 挂载目标楼层与剧情余韵 */}
              <div data-stn-part="card" class="stm-bonus-card">
                <div class="stm-bonus-sec-head">
                  <b>① 本次手动抽盒挂载楼层</b>
                </div>
                <label class="stn-field">
                  <span>挂载到哪一层聊天消息底部</span>
                  <select data-stn-part="field"
                    class="text_pole stn-select"
                    aria-label="挂载楼层"
                    value={String(targetFloor)}
                    onChange={(e) => setTargetFloor(Number((e.currentTarget as HTMLSelectElement).value))}
                  >
                    {storyFloors.length === 0 ? (
                      <option value="-1">当前暂无对话楼层</option>
                    ) : (
                      storyFloors.map((f) => (
                        <option key={f.id} value={String(f.id)}>
                          {f.label}
                        </option>
                      ))
                    )}
                  </select>
                </label>
                <label class="stm-check-chip">
                  <input data-stn-part="check"
                    type="checkbox"
                    checked={useStoryMood}
                    onChange={(e) => setUseStoryMood((e.currentTarget as HTMLInputElement).checked)}
                  />
                  <span>结合本楼剧情情绪余韵（取消勾选则彻底脱离当楼低气压，纯拍独立平行番外大片）</span>
                </label>
              </div>

              {/* 2. 参演人物（按当前聊天自动记忆） */}
              <div data-stn-part="card" class="stm-bonus-card">
                <div class="stm-bonus-sec-head">
                  <div>
                    <b>② 出镜参演人物</b>
                    {castFromMem && <span data-stn-part="badge" class="stm-lib-badge" style={{ marginLeft: '6px' }}>已沿用本聊天上次选择</span>}
                  </div>
                  <div class="stm-lib-bulk-btns sp-cast-tools">
                    <button
                      type="button"
                      data-stn-action="tool" class="stn-btn stn-btn-ghost stn-btn-small"
                      onClick={matchFloorCast}
                      title="按当前所选楼层正文中提及的人物自动勾选"
                    >
                      匹配本楼
                    </button>
                    <button
                      type="button"
                      data-stn-action="tool" class="stn-btn stn-btn-ghost stn-btn-small"
                      onClick={() => {
                        setCastFromMem(false);
                        setSelectedCast([...availableCastNames]);
                      }}
                    >
                      全选
                    </button>
                    <button
                      type="button"
                      data-stn-action="tool" class="stn-btn stn-btn-ghost stn-btn-small"
                      onClick={() => {
                        setCastFromMem(false);
                        setSelectedCast([]);
                        setGuestCast([]);
                      }}
                      title="全不选人物，将特典主题画成纯意境空镜与静物"
                    >
                      清空（空镜）
                    </button>
                    <button
                      type="button"
                      data-stn-action="tool" class="stn-btn stn-btn-ghost stn-btn-small"
                      onClick={() => setAddingGuest((v) => !v)}
                    >
                      <i class="fa-solid fa-user-plus" /> 临时加人
                    </button>
                  </div>
                </div>
                <div class="stm-bonus-cast-chips">
                  {availableCastNames.map((name) => {
                    const on = selectedCast.includes(name);
                    return (
                      <button
                        key={name}
                        type="button"
                        data-stn-action="choice" aria-pressed={on} class={`stm-cast-chip ${on ? 'is-on' : ''}`}
                        onClick={() => toggleCastMember(name)}
                      >
                        <i class={`fa-solid ${on ? 'fa-circle-check' : 'fa-circle-plus'}`} /> {name}
                      </button>
                    );
                  })}
                  {guestCast.map((g, idx) => (
                    <span key={`${g.name}_${idx}`} data-stn-part="badge" class="stm-cast-chip is-on is-guest">
                      <i class="fa-solid fa-wand-magic-sparkles" /> {g.name}
                      <button data-stn-intent="remove" data-stn-part="icon"
                        type="button"
                        title="移除临时客串"
                        onClick={() => {
                          setCastFromMem(false);
                          setGuestCast((prev) => prev.filter((_, i) => i !== idx));
                        }}
                      >
                        ×
                      </button>
                    </span>
                  ))}
                  {selectedCast.length === 0 && guestCast.length === 0 && (
                    <small class="stn-muted">当前未选任何人物，将以「纯意境空镜」演绎本次特典企划</small>
                  )}
                </div>

                {addingGuest && (
                  <div class="stm-bonus-guest-box">
                    <input data-stn-part="field"
                      type="text"
                      class="text_pole stn-input"
                      placeholder="临时客串角色名（如：白猫 / 童年版男主）"
                      value={guestName}
                      onInput={(e) => setGuestName((e.currentTarget as HTMLInputElement).value)}
                    />
                    <input data-stn-part="field"
                      type="text"
                      class="text_pole stn-input"
                      placeholder="简要外貌 Tag 或中文描述（如：silver hair, golden eyes）"
                      value={guestTags}
                      onInput={(e) => setGuestTags((e.currentTarget as HTMLInputElement).value)}
                    />
                    <button data-stn-intent="add" type="button" class="stn-btn stn-btn-primary stn-btn-small" onClick={addGuestMember}>
                      添加
                    </button>
                  </div>
                )}
              </div>

              {/* 3. 特典主题抽取方式 */}
              <div data-stn-part="card" class="stm-bonus-card">
                <div class="stm-bonus-sec-head" style={{ flexWrap: 'wrap', gap: '6px' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '6px', flexWrap: 'wrap' }}>
                    <b>③ 特典企划抽取方式</b>
                    <button data-stn-intent="import"
                      type="button"
                      class="stn-btn stn-btn-ghost stn-btn-small"
                      title="一键导入你自己或群友分享的番外特典词库 .json（兼容星绘与冬雪版备份）"
                      onClick={triggerQuickFileImport}
                    >
                      <i class="fa-solid fa-file-import" /> 导入番外
                    </button>
                    <button data-stn-intent="import"
                      type="button"
                      class="stn-btn stn-btn-ghost stn-btn-small"
                      title="直接粘贴复制来的番外 JSON 文本导入"
                      onClick={() => setBackupReq({ kind: 'bonus', action: 'import', initialPasteOpen: true })}
                    >
                      <i class="fa-solid fa-paste" /> 粘贴导入
                    </button>
                  </div>
                  <div data-stn-part="segments" class="stm-style-view-seg">
                    <button
                      type="button"
                      aria-pressed={pickMode === 'random'} class={pickMode === 'random' ? 'active' : ''}
                      onClick={() => setPickMode('random')}
                    >
                      🎲 随机抽签
                    </button>
                    <button
                      type="button"
                      aria-pressed={pickMode === 'manual'} class={pickMode === 'manual' ? 'active' : ''}
                      onClick={() => setPickMode('manual')}
                    >
                      🎯 指定主题 ({manualThemeIds.length}/3)
                    </button>
                  </div>
                </div>

                {pickMode === 'random' ? (
                  <div class="stm-bonus-row-2col">
                    <label class="stn-field">
                      <span>限定盲盒系列范围</span>
                      <select data-stn-part="filter"
                        class="text_pole stn-select"
                        value={catFilter}
                        onChange={(e) => setCatFilter((e.currentTarget as HTMLSelectElement).value)}
                      >
                        <option value="">全部已启用分类（惊喜混抽）</option>
                        {categories.map((c) => (
                          <option key={c.id} value={c.id}>
                            {c.name}{c.isNsfw ? '（私密）' : ''}
                          </option>
                        ))}
                      </select>
                    </label>
                    <label class="stn-field">
                      <span>一次连抽张数（同盒可翻页）</span>
                      {stepper}
                    </label>
                  </div>
                ) : (
                  <div class="stm-bonus-manual-picker">
                    <SearchField type="search"
                      class="text_pole stn-input"
                      placeholder={`搜索 ${resolvedThemes.length} 套特典名称或提示词（点选 1～3 套直接开拍）…`}
                      value={manualSearch}
                      onSearch={setManualSearch}
                    />
                    {manualThemeIds.length > 0 && (
                      <div class="stm-bonus-cast-chips">
                        {manualThemeIds.map((id, idx) => {
                          const hit = resolvedThemes.find((t) => t.id === id);
                          if (!hit) return null;
                          return (
                            <span key={id} data-stn-part="badge" class="stm-cast-chip is-on is-guest">
                              <b>#{idx + 1}</b> {hit.name}
                              <button type="button" onClick={() => toggleManualTheme(id)} title="取消选择">
                                ×
                              </button>
                            </span>
                          );
                        })}
                      </div>
                    )}
                    <div class="stm-bonus-pick-groups">
                      {pickCategoryGroups.map(({ cat, items, pickedCount }) => {
                        const open = Boolean(manualSearch.trim()) || expandedPickCats.has(cat.id);
                        return (
                          <div key={cat.id} data-stn-part="subsection" class={`stm-bonus-pick-cat ${open ? 'is-open' : ''}`}>
                            <button
                              type="button"
                              data-stn-part="fold-trigger" aria-expanded={open} class="stm-bonus-pick-cat-head"
                              onClick={() => {
                                if (manualSearch.trim()) return;
                                setExpandedPickCats((prev) => {
                                  const next = new Set(prev);
                                  if (next.has(cat.id)) next.delete(cat.id);
                                  else next.add(cat.id);
                                  return next;
                                });
                              }}
                            >
                              <i class={`fa-solid fa-chevron-${open ? 'down' : 'right'}`} />
                              <b>{cat.name}</b>
                              {cat.isNsfw && <span data-stn-part="badge" class="stm-lib-badge is-warn">私密</span>}
                              {pickedCount > 0 && <span data-stn-part="badge" class="stm-lib-badge is-custom">已选 {pickedCount}</span>}
                              <span data-stn-part="badge" class="stm-sticky-cat-count">{items.length}</span>
                            </button>
                            {open && (
                              <div class="stm-bonus-pick-grid">
                                {items.map((t) => {
                                  const picked = manualThemeIds.includes(t.id);
                                  return (
                                    <button
                                      key={t.id}
                                      type="button"
                                      data-stn-action="choice" aria-pressed={picked} class={`stm-cast-chip ${picked ? 'is-on' : ''}`}
                                      onClick={() => toggleManualTheme(t.id)}
                                      title={t.prompt}
                                    >
                                      <i class={`fa-solid ${picked ? 'fa-circle-check' : 'fa-circle-plus'}`} />
                                      <span>{t.name}</span>
                                      <small class="stm-chip-sub">{t.restyleOutfit ? '换装' : '原装'}</small>
                                    </button>
                                  );
                                })}
                              </div>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}

                <label class="stn-field" style={{ marginTop: '6px' }}>
                  <span>附加小心愿（可选，交给导演融入本次番外）</span>
                  <input data-stn-part="field"
                    type="text"
                    class="text_pole stn-input"
                    placeholder="例如：想要他在雪地里帮我系围巾、眼神宠溺一点…"
                    value={customNote}
                    onInput={(e) => setCustomNote((e.currentTarget as HTMLInputElement).value)}
                  />
                </label>
              </div>
            </div>
          ) : (
            /* ==================== Tab 2: 特典词库管理（块级单层滚动 + 分类吸顶 + 批量操作） ==================== */
            <>
              <div data-stn-part="tools" class="stm-lib-toolbar stm-bonus-lib-toolbar">
                <SearchField type="search"
                  class="text_pole stn-input"
                  placeholder={`搜索 ${resolvedThemes.length} 套特典名称或提示词…`}
                  value={libQuery}
                  onSearch={changeLibQuery}
                />
                <div data-stn-part="segments" class="stm-style-view-seg">
                  {(
                    [
                      ['all', '全部'],
                      ['enabled', '已启用'],
                      ['disabled', '已停用'],
                      ['custom', '自建/已改'],
                    ] as const
                  ).map(([k, label]) => (
                    <button
                      key={k}
                      type="button"
                      aria-pressed={libFilter === k} class={libFilter === k ? 'active' : ''}
                      onClick={() => changeLibFilter(k)}
                    >
                      {label}
                    </button>
                  ))}
                </div>
              </div>

              <div data-stn-part="tools" class="stm-bonus-lib-actions">
                <button data-stn-intent="create"
                  type="button"
                  class="stn-btn stn-btn-primary stn-btn-small"
                  onClick={() => {
                    setEditingTheme({
                      isNew: true,
                      id: '',
                      builtin: false,
                      name: '',
                      category: categories[0]?.id ?? 'daily',
                      restyleOutfit: true,
                      orientation: 'auto',
                      enabled: true,
                      prompt: '',
                    });
                    scrollLibToTop();
                  }}
                >
                  <i class="fa-solid fa-plus" /> 新建特典
                </button>
                <button
                  type="button"
                  data-stn-action="tool" class="stn-btn stn-btn-ghost stn-btn-small"
                  onClick={() => {
                    setCatPanel((prev) =>
                      prev?.mode === 'create'
                        ? null
                        : { mode: 'create', name: '', baseCategory: 'daily', isNsfw: false },
                    );
                    scrollLibToTop();
                  }}
                >
                  <i class="fa-solid fa-folder-plus" /> 子分类 ({bonus.customCategories.length}/{MAX_CUSTOM_BONUS_CATEGORIES})
                </button>
                <button
                  type="button"
                  data-stn-action="choice" aria-pressed={batchMode} class={`stn-btn stn-btn-small ${batchMode ? 'stn-btn-primary' : 'stn-btn-ghost'}`}
                  onClick={() => {
                    setBatchMode((v) => !v);
                    setBatchSelectedIds(new Set());
                    setBatchMoveCat(categories[0]?.id ?? 'daily');
                  }}
                >
                  <i class="fa-solid fa-list-check" /> {batchMode ? '退出批量' : '批量操作'}
                </button>
                {foldAllButton}
                <MoreMenu title="词库操作" items={[
                  {icon:'fa-file-import',intent:'import',text:'导入文件',onClick:triggerQuickFileImport},
                  {icon:'fa-paste',intent:'import',text:'粘贴导入',onClick:()=>setBackupReq({kind:'bonus',action:'import',initialPasteOpen:true})},
                  {icon:'fa-download',intent:'export',text:'导出',onClick:()=>setBackupReq({kind:'bonus',action:'export'})},
                  {icon:'fa-rotate-left',intent:'reset',text:'还原出厂',danger:true,onClick:()=>void handleResetEntireLibrary()},
                ]}/>
              </div>

              {batchMode && (
                <div data-stn-part="tools" data-stn-frame="none" class="stm-bonus-batch-bar">
                  <span>已选 <b>{batchSelectedIds.size}</b> 项</span>
                  <button
                    type="button"
                    data-stn-action="tool" class="stn-btn stn-btn-ghost stn-btn-small"
                    onClick={() => setBatchSelectedIds(new Set(allVisibleIds))}
                  >
                    全选当前
                  </button>
                  <button
                    type="button"
                    data-stn-action="tool" class="stn-btn stn-btn-ghost stn-btn-small"
                    onClick={() => setBatchSelectedIds(new Set())}
                  >
                    清空选择
                  </button>
                  <button
                    type="button"
                    data-stn-action="tool" class="stn-btn stn-btn-ghost stn-btn-small"
                    disabled={batchSelectedIds.size === 0}
                    onClick={() => {
                      updateBonusSettings(batchSetBonusThemesEnabled(bonus, batchSelectedIds, true));
                      toast('success', `已批量启用 ${batchSelectedIds.size} 套特典`);
                    }}
                  >
                    启用
                  </button>
                  <button
                    type="button"
                    data-stn-action="tool" class="stn-btn stn-btn-ghost stn-btn-small"
                    disabled={batchSelectedIds.size === 0}
                    onClick={() => {
                      updateBonusSettings(batchSetBonusThemesEnabled(bonus, batchSelectedIds, false));
                      toast('info', `已批量停用 ${batchSelectedIds.size} 套特典`);
                    }}
                  >
                    停用
                  </button>
                  <select data-stn-part="field"
                    class="text_pole stn-select"
                    style={{ width: 'auto', minWidth: '110px' }}
                    value={batchMoveCat}
                    onChange={(e) => setBatchMoveCat((e.currentTarget as HTMLSelectElement).value)}
                  >
                    {categories.map((c) => (
                      <option key={c.id} value={c.id}>
                        移至：{c.name}
                      </option>
                    ))}
                  </select>
                  <button data-stn-intent="move"
                    type="button"
                    class="stn-btn stn-btn-ghost stn-btn-small"
                    disabled={batchSelectedIds.size === 0}
                    onClick={() => {
                      const res = batchMoveBonusThemesToCategory(bonus, batchSelectedIds, batchMoveCat);
                      updateBonusSettings(res.next);
                      setBatchSelectedIds(new Set());
                      toast('success', `已移动 ${res.moved} 套特典`);
                    }}
                  >
                    确认移动
                  </button>
                  {selectedCustomCount > 0 && (
                    <button data-stn-intent="delete"
                      type="button"
                      class="stn-btn stn-btn-danger stn-btn-small"
                      onClick={() => {
                        const res = batchDeleteCustomBonusThemes(bonus, batchSelectedIds);
                        updateBonusSettings(res.next);
                        setBatchSelectedIds(new Set());
                        toast('info', `已删除 ${res.deleted} 套自建特典（内置特典自动保留）`);
                      }}
                    >
                      删自建 ({selectedCustomCount})
                    </button>
                  )}
                </div>
              )}

              {/* 核心块级单层滚动词库容器（表单与分类列表同在滚动流内，绝不挤压截断，手机丝滑可划） */}
              <div ref={libBodyRef} class="stm-single-scroll-body">
                {catPanel && (
                  <div data-stn-part="subsection" class="stm-bonus-newcat-bar">
                    {catPanel.mode === 'merge' ? (
                      <>
                        <span>将「<b>{catPanel.sourceName}</b>」合并并移除，词条迁入：</span>
                        <select data-stn-part="field"
                          class="text_pole stn-select"
                          value={catPanel.targetId}
                          onChange={(e) =>
                            setCatPanel({ ...catPanel, targetId: (e.currentTarget as HTMLSelectElement).value })
                          }
                        >
                          {categories
                            .filter((c) => c.id !== catPanel.sourceId)
                            .map((c) => (
                              <option key={c.id} value={c.id}>
                                {c.name}
                              </option>
                            ))}
                        </select>
                        <button type="button" data-stn-action="primary" class="stn-btn stn-btn-primary stn-btn-small" onClick={handleSubmitCatPanel}>
                          确认合并
                        </button>
                        <button type="button" data-stn-action="tool" class="stn-btn stn-btn-ghost stn-btn-small" onClick={() => setCatPanel(null)}>
                          取消
                        </button>
                      </>
                    ) : (
                      <>
                        <input data-stn-part="field"
                          type="text"
                          class="text_pole stn-input"
                          placeholder="子分类名称（如：古风企划 / 节日特辑）"
                          value={catPanel.name}
                          onInput={(e) =>
                            setCatPanel({ ...catPanel, name: (e.currentTarget as HTMLInputElement).value })
                          }
                        />
                        <select data-stn-part="field"
                          class="text_pole stn-select"
                          value={catPanel.baseCategory}
                          onChange={(e) =>
                            setCatPanel({
                              ...catPanel,
                              baseCategory: (e.currentTarget as HTMLSelectElement).value as BonusBuiltinCategoryId,
                            })
                          }
                          title="归属兜底基础大类"
                        >
                          {BONUS_BUILTIN_CATEGORY_IDS.map((id) => (
                            <option key={id} value={id}>
                              归属：{BONUS_BUILTIN_CATEGORY_LABELS[id]}
                            </option>
                          ))}
                        </select>
                        <label class="stm-check-chip">
                          <input data-stn-part="check"
                            type="checkbox"
                            checked={catPanel.isNsfw}
                            onChange={(e) =>
                              setCatPanel({ ...catPanel, isNsfw: (e.currentTarget as HTMLInputElement).checked })
                            }
                          />
                          <span>私密保护</span>
                        </label>
                        <button data-stn-intent={catPanel.mode === 'create' ? 'create' : 'save'} type="button" class="stn-btn stn-btn-primary stn-btn-small" onClick={handleSubmitCatPanel}>
                          {catPanel.mode === 'create' ? '创建' : '保存'}
                        </button>
                        <button type="button" data-stn-action="tool" class="stn-btn stn-btn-ghost stn-btn-small" onClick={() => setCatPanel(null)}>
                          取消
                        </button>
                      </>
                    )}
                  </div>
                )}

                {editingTheme && (
                  <div data-stn-part="subsection" class="stm-bonus-editor-box">
                    <div class="stm-bonus-sec-head">
                      <b>{editingTheme.isNew ? '✨ 新建自建特典主题' : `✏️ 编辑特典 · ${editingTheme.name}`}</b>
                      <div class="stm-lib-bulk-btns">
                        {editingTheme.builtin && isBuiltinBonusEdited(bonus, editingTheme.id) && (
                          <button data-stn-intent="reset"
                            type="button"
                            class="stn-btn stn-btn-ghost stn-btn-small"
                            onClick={() => handleResetBuiltinTheme(editingTheme.id)}
                          >
                            恢复内置默认
                          </button>
                        )}
                        {!editingTheme.builtin && !editingTheme.isNew && (
                          <button data-stn-intent="delete"
                            type="button"
                            class="stn-btn stn-btn-danger stn-btn-small"
                            onClick={() => handleDeleteCustomTheme(editingTheme.id)}
                          >
                            删除
                          </button>
                        )}
                      </div>
                    </div>
                    <div class="stm-bonus-row-2col">
                      <label class="stn-field">
                        <span>特典主题名称</span>
                        <input data-stn-part="field"
                          type="text"
                          class="text_pole stn-input"
                          value={editingTheme.name}
                          placeholder="如：复古黑胶唱片店偶遇"
                          onInput={(e) =>
                            setEditingTheme({ ...editingTheme, name: (e.currentTarget as HTMLInputElement).value })
                          }
                        />
                      </label>
                      <label class="stn-field">
                        <span>所属分类</span>
                        <select data-stn-part="field"
                          class="text_pole stn-select"
                          value={editingTheme.category}
                          onChange={(e) =>
                            setEditingTheme({ ...editingTheme, category: (e.currentTarget as HTMLSelectElement).value })
                          }
                        >
                          {categories.map((c) => (
                            <option key={c.id} value={c.id}>
                              {c.name}
                            </option>
                          ))}
                        </select>
                      </label>
                    </div>
                    <div class="stm-bonus-row-2col">
                      <label class="stn-field">
                        <span>穿搭策略</span>
                        <select data-stn-part="field"
                          class="text_pole stn-select"
                          value={editingTheme.restyleOutfit ? 'restyle' : 'keep'}
                          onChange={(e) =>
                            setEditingTheme({
                              ...editingTheme,
                              restyleOutfit: (e.currentTarget as HTMLSelectElement).value === 'restyle',
                            })
                          }
                        >
                          <option value="restyle">按主题换穿新服饰/变身造型（锁死五官，彻底剥离原常服）</option>
                          <option value="keep">保留当楼剧情衣服，仅重构媒介与镜头光影</option>
                        </select>
                      </label>
                      <label class="stn-field">
                        <span>推荐画幅方向</span>
                        <select data-stn-part="field"
                          class="text_pole stn-select"
                          value={editingTheme.orientation}
                          onChange={(e) =>
                            setEditingTheme({
                              ...editingTheme,
                              orientation: (e.currentTarget as HTMLSelectElement).value as 'portrait' | 'landscape' | 'auto',
                            })
                          }
                        >
                          <option value="auto">自动按画面构图决定</option>
                          <option value="portrait">竖构图（肖像 / 多格竖拍 / 海报）</option>
                          <option value="landscape">横构图（剧照 / 拍贴机四连拍）</option>
                        </select>
                      </label>
                    </div>
                    <label class="stn-field">
                      <span>视觉构图、材质、光影与企划指引（中英文或 NAI 权重 Tag 均可，交给副 API 导演融合）</span>
                      <textarea data-stn-part="field"
                        rows={4}
                        class="text_pole stn-textarea"
                        value={editingTheme.prompt}
                        placeholder="写清镜头景别、灯光质感、单/多人互动与层次配饰风格…"
                        onInput={(e) =>
                          setEditingTheme({ ...editingTheme, prompt: (e.currentTarget as HTMLTextAreaElement).value })
                        }
                      />
                    </label>
                    <div class="stm-lib-foot-actions" style={{ justifyContent: 'flex-end' }}>
                      <button type="button" data-stn-action="tool" class="stn-btn stn-btn-ghost stn-btn-small" onClick={() => setEditingTheme(null)}>
                        取消
                      </button>
                      <button data-stn-intent="save" type="button" class="stn-btn stn-btn-primary stn-btn-small" onClick={handleSaveEditedTheme}>
                        保存主题
                      </button>
                    </div>
                  </div>
                )}

                {filteredCategoryGroups.length === 0 ? (
                  <div class="stm-lib-empty">没有匹配当前搜索或筛选条件的特典词条</div>
                ) : (
                  filteredCategoryGroups.map(({ cat, allCount, enabledInAll, items }) => {
                    const isOpen = isExpanded(cat.id);
                    const menuOpen = openMenuCatId === cat.id;
                    const batchAllInCat = items.length > 0 && items.every((t) => batchSelectedIds.has(t.id));
                    return (
                      <section
                        key={cat.id}
                        data-bonus-cat={cat.id}
                        data-stn-part="card" class={`stm-sticky-cat ${isOpen ? 'is-open' : ''} ${!cat.enabled ? 'is-paused' : ''}`}
                      >
                        <div data-stn-part="float-tools" class="stm-sticky-cat-head">
                          <input data-stn-part="check"
                            type="checkbox"
                            checked={batchMode ? batchAllInCat : cat.enabled && (allCount === 0 || enabledInAll > 0)}
                            title={
                              batchMode
                                ? '批量勾选/取消本类可见词条'
                                : cat.enabled
                                  ? '点击暂停整个分类参与随机抽签（保留单条勾选记忆）'
                                  : '点击恢复整个分类参与随机抽签'
                            }
                            onChange={() => {
                              if (batchMode) {
                                setBatchSelectedIds((prev) => {
                                  const next = new Set(prev);
                                  for (const t of items) {
                                    if (batchAllInCat) next.delete(t.id);
                                    else next.add(t.id);
                                  }
                                  return next;
                                });
                              } else {
                                updateBonusSettings(toggleBonusCategoryPoolEnabled(bonus, cat.id));
                              }
                            }}
                          />
                          <button
                            type="button"
                            data-stn-part="fold-trigger" class="stm-sticky-cat-toggle"
                            aria-expanded={isOpen}
                            onClick={() => toggleCatExpandWithGuard(cat.id)}
                          >
                            <i class={`fa-solid fa-chevron-${isOpen ? 'down' : 'right'}`} />
                            <b>{cat.name}</b>
                            {cat.isNsfw && <span data-stn-part="badge" class="stm-lib-badge is-warn">私密</span>}
                            {!cat.builtin && <span data-stn-part="badge" class="stm-lib-badge">自建类</span>}
                            {!cat.enabled && <span data-stn-part="badge" class="stm-lib-badge">已暂停</span>}
                            <span data-stn-part="badge" class="stm-sticky-cat-count">
                              {cat.enabled ? enabledInAll : 0}/{allCount}
                            </span>
                          </button>
                          <button
                            type="button"
                            data-stn-action="tool" class="stn-btn stn-btn-ghost stn-btn-small"
                            title="展开本分类快捷操作（全开/全关/改名/合并/删除）"
                            onClick={() => setOpenMenuCatId(menuOpen ? null : cat.id)}
                          >
                            <i class="fa-solid fa-ellipsis" />
                          </button>
                        </div>

                        {menuOpen && (
                          <div data-stn-part="tools" data-stn-frame="none" class="stm-sticky-cat-quickbar">
                            <button
                              type="button"
                              data-stn-action="tool" class="stn-btn stn-btn-ghost stn-btn-small"
                              onClick={() => {
                                updateBonusSettings(setCategoryAllBonusThemesEnabled(bonus, cat.id, true));
                                setOpenMenuCatId(null);
                              }}
                            >
                              本类全启用
                            </button>
                            <button
                              type="button"
                              data-stn-action="tool" class="stn-btn stn-btn-ghost stn-btn-small"
                              onClick={() => {
                                updateBonusSettings(setCategoryAllBonusThemesEnabled(bonus, cat.id, false));
                                setOpenMenuCatId(null);
                              }}
                            >
                              本类全停用
                            </button>
                            {!cat.builtin && (
                              <>
                                <button data-stn-intent="rename"
                                  type="button"
                                  class="stn-btn stn-btn-ghost stn-btn-small"
                                  onClick={() => {
                                    setCatPanel({
                                      mode: 'rename',
                                      catId: cat.id,
                                      name: cat.name,
                                      baseCategory: cat.baseCategory,
                                      isNsfw: cat.isNsfw,
                                    });
                                    setOpenMenuCatId(null);
                                    scrollLibToTop();
                                  }}
                                >
                                  重命名
                                </button>
                                <button
                                  type="button"
                                  data-stn-action="tool" class="stn-btn stn-btn-ghost stn-btn-small"
                                  onClick={() => {
                                    setCatPanel({
                                      mode: 'merge',
                                      sourceId: cat.id,
                                      sourceName: cat.name,
                                      targetId: cat.baseCategory,
                                    });
                                    setOpenMenuCatId(null);
                                    scrollLibToTop();
                                  }}
                                >
                                  合并至…
                                </button>
                                <button data-stn-intent="delete"
                                  type="button"
                                  class="stn-btn stn-btn-danger stn-btn-small"
                                  onClick={() => handleDeleteCustomCategory(cat.id, cat.baseCategory)}
                                >
                                  删除子分类
                                </button>
                              </>
                            )}
                          </div>
                        )}

                        {isOpen && (
                          <ul class="stm-sticky-cat-list">
                            {items.length === 0 ? (
                              <li class="stm-lib-empty" style={{ padding: '12px' }}>
                                本分类暂无词条，点上方「+ 新建特典」即可添加
                              </li>
                            ) : (
                              items.map((t) => {
                                const editedBuiltin = Boolean(t.builtin && isBuiltinBonusEdited(bonus, t.id));
                                const rowChecked = batchMode ? batchSelectedIds.has(t.id) : t.enabled;
                                return (
                                  <li
                                    key={t.id}
                                    data-stn-part="subsection" data-selected={rowChecked} class={`stm-lib-item-row ${rowChecked ? 'is-checked' : ''}`}
                                    onClick={() => {
                                      if (batchMode) {
                                        setBatchSelectedIds((prev) => {
                                          const next = new Set(prev);
                                          if (next.has(t.id)) next.delete(t.id);
                                          else next.add(t.id);
                                          return next;
                                        });
                                      }
                                    }}
                                  >
                                    <input data-stn-part="check"
                                      type="checkbox"
                                      checked={rowChecked}
                                      onClick={(e) => e.stopPropagation()}
                                      onChange={(e) => {
                                        const checked = (e.currentTarget as HTMLInputElement).checked;
                                        if (batchMode) {
                                          setBatchSelectedIds((prev) => {
                                            const next = new Set(prev);
                                            if (checked) next.add(t.id);
                                            else next.delete(t.id);
                                            return next;
                                          });
                                        } else {
                                          updateBonusSettings(setSingleBonusThemeEnabled(bonus, t, checked));
                                        }
                                      }}
                                      title={batchMode ? '勾选参与批量操作' : '是否参与随机盲盒池'}
                                    />
                                    <div class="stm-lib-item-main">
                                      <div class="stm-lib-item-head">
                                        <b>{t.name}</b>
                                        <span data-stn-part="badge" class="stm-lib-badge">
                                          {t.restyleOutfit ? '换装/AU' : '保留原装'}
                                        </span>
                                        {t.orientation !== 'auto' && (
                                          <span data-stn-part="badge" class="stm-lib-badge">
                                            {t.orientation === 'portrait' ? '竖幅' : '横幅'}
                                          </span>
                                        )}
                                        {!t.builtin && <span data-stn-part="badge" class="stm-lib-badge is-custom">自建</span>}
                                        {editedBuiltin && <span data-stn-part="badge" class="stm-lib-badge is-custom">已改</span>}
                                      </div>
                                      <small>{t.prompt}</small>
                                    </div>
                                    <div class="stm-lib-row-acts" onClick={(e) => e.stopPropagation()}>
                                      <button
                                        type="button"
                                        data-stn-action="tool" class="stn-btn stn-btn-ghost stn-btn-small"
                                        title="立即用此主题给当前目标楼层抽一盒"
                                        onClick={() => handleDrawNow([t])}
                                      >
                                        🎁 直抽
                                      </button>
                                      <button
                                        type="button"
                                        data-stn-action="tool" class="stn-btn stn-btn-ghost stn-btn-small"
                                        title="编辑微调此主题"
                                        onClick={() => {
                                          setEditingTheme({
                                            isNew: false,
                                            id: t.id,
                                            builtin: Boolean(t.builtin),
                                            name: t.name,
                                            category: t.category,
                                            restyleOutfit: t.restyleOutfit,
                                            orientation: t.orientation,
                                            enabled: t.enabled,
                                            prompt: t.prompt,
                                          });
                                          scrollLibToTop();
                                        }}
                                      >
                                        ✏️
                                      </button>
                                    </div>
                                  </li>
                                );
                              })
                            )}
                          </ul>
                        )}
                      </section>
                    );
                  })
                )}
              </div>
            </>
          )}

          <div class="stm-lib-modal-foot">
            <span class="stn-muted">
              {!cfg.enabled
                ? '⚠️ 星绘总开关当前处于关闭状态，请先在星绘顶部开启'
                : tab === 'draw'
                  ? `目标：${targetFloor >= 0 ? `第 #${targetFloor} 楼` : '无楼层'} · 出镜：${
                      selectedCast.length + guestCast.length > 0
                        ? [...selectedCast, ...guestCast.map((g) => g.name)].join('、')
                        : '意境空镜'
                    }`
                  : `词库共 ${resolvedThemes.length} 套（当前生效 ${activePoolCount} 套）`}
            </span>
            <div class="stm-lib-foot-actions">
              <button type="button" data-stn-action="tool" class="stn-btn stn-btn-ghost" onClick={closeBonusBoxDialog}>
                关闭
              </button>
              {tab === 'draw' && (
                <button
                  type="button"
                  data-stn-action="primary" class="stn-btn stn-btn-primary"
                  disabled={!cfg.enabled || targetFloor < 0}
                  onClick={() => handleDrawNow()}
                >
                  <i class="fa-solid fa-gift" />{' '}
                  {pickMode === 'manual'
                    ? `抽取所选特典 (${manualThemeIds.length || 0})`
                    : `手动抽取 ${drawCount} 张番外盲盒`}
                </button>
              )}
            </div>
          </div>
        </div>
      </div>

      {backupReq && (
        <LibraryBackupModal inline request={backupReq} onClose={() => setBackupReq(null)} />
      )}
    </>
  );
}
