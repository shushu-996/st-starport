import { createPortal } from 'preact/compat';
import { useEffect, useMemo, useRef, useState } from 'preact/hooks';
import {
  BONUS_BOX_STYLE_LABELS,
  BONUS_BUILTIN_CATEGORY_IDS,
  BONUS_BUILTIN_CATEGORY_LABELS,
  isStoryChatMessage,
  listBonusCategories,
  listResolvedBonusThemes,
  MAX_CUSTOM_BONUS_CATEGORIES,
  resolveInitialBonusCast,
  saveBonusCastMemory,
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
import { ctx, currentCharacter, toast } from '../st/st';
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
  updateBonusSettings,
} from '../tools/illust/engine';
import { LibraryBackupModal, type LibraryBackupModalRequest } from './LibraryBackupModal';
import { TitleBar } from './TitleBar';

type LibraryFilter = 'all' | 'enabled' | 'disabled' | 'custom';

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
        const snippet = String(m.mes ?? '')
          .replace(/<[^>]+>/g, ' ')
          .replace(/\s+/g, ' ')
          .trim()
          .slice(0, 26);
        out.push({
          id: i,
          label: `#${i} ${m.name || (m.is_user ? '玩家' : '角色')} · ${snippet || '（无文字）'}`,
          text: String(m.mes ?? ''),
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

  const chatMemKey = useMemo(() => currentChatMemoryKey(), [dialog.open]);

  const [selectedCast, setSelectedCast] = useState<string[]>([]);
  const [guestCast, setGuestCast] = useState<BonusGuestCharacter[]>([]);
  const [castFromMem, setCastFromMem] = useState(false);
  const [addingGuest, setAddingGuest] = useState(false);
  const [guestName, setGuestName] = useState('');
  const [guestTags, setGuestTags] = useState('');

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
  }, [dialog.open, chatMemKey]);

  // 抽盒参数态
  const [pickMode, setPickMode] = useState<'random' | 'manual'>('random');
  const [drawCount, setDrawCount] = useState<number>(() => bonus.drawCount || 1);
  const [catFilter, setCatFilter] = useState<string>('');
  const [manualThemeIds, setManualThemeIds] = useState<string[]>([]);
  const [customNote, setCustomNote] = useState('');
  const [showAutoConfig, setShowAutoConfig] = useState(false);

  // 词库管理态（单层滚动 + 分类标题吸顶 + 收起防跳位）
  const [libQuery, setLibQuery] = useState('');
  const [libFilter, setLibFilter] = useState<LibraryFilter>('all');
  const [expandedCats, setExpandedCats] = useState<Set<string>>(
    () => new Set(['editorial', 'daily', 'au']),
  );
  const libBodyRef = useRef<HTMLDivElement>(null);

  // 新建子分类折叠框
  const [creatingCat, setCreatingCat] = useState(false);
  const [newCatName, setNewCatName] = useState('');
  const [newCatBase, setNewCatBase] = useState<BonusBuiltinCategoryId>('daily');
  const [newCatNsfw, setNewCatNsfw] = useState(false);

  // 编辑 / 新建特典主题子面板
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

  useEffect(() => {
    if (!dialog.open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (backupReq) return;
        if (editingTheme) {
          setEditingTheme(null);
          return;
        }
        closeBonusBoxDialog();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [dialog.open, editingTheme, backupReq]);

  const categories = useMemo(() => listBonusCategories(bonus), [bonus]);
  const resolvedThemes = useMemo(() => listResolvedBonusThemes(bonus), [bonus]);

  const filteredCategoryGroups = useMemo(() => {
    const q = libQuery.trim().toLowerCase();
    return categories
      .map((cat) => {
        const allInCat = resolvedThemes.filter((t) => t.category === cat.id);
        const visible = allInCat.filter((t) => {
          const isEditedBuiltin = Boolean(t.builtin && bonus.builtinOverrides[t.id]);
          if (libFilter === 'enabled' && !t.enabled) return false;
          if (libFilter === 'disabled' && t.enabled) return false;
          if (libFilter === 'custom' && t.builtin && !isEditedBuiltin) return false;
          if (q) {
            return (
              t.name.toLowerCase().includes(q) ||
              t.prompt.toLowerCase().includes(q) ||
              cat.name.toLowerCase().includes(q)
            );
          }
          return true;
        });
        return { cat, allCount: allInCat.length, items: visible };
      })
      .filter((g) => (!libQuery.trim() && libFilter === 'all' ? true : g.items.length > 0));
  }, [categories, resolvedThemes, bonus.builtinOverrides, libQuery, libFilter]);

  if (!dialog.open || typeof document === 'undefined') return null;

  const hasActiveLibFilter = Boolean(libQuery.trim()) || libFilter !== 'all';

  const toggleCastMember = (name: string) => {
    setSelectedCast((prev) =>
      prev.includes(name) ? prev.filter((x) => x !== name) : [...prev, name],
    );
  };

  const addGuestMember = () => {
    const n = guestName.trim();
    if (!n) {
      toast('warning', '请填写临时客串角色的名字');
      return;
    }
    setGuestCast((prev) => [...prev, { name: n, appearanceTags: guestTags.trim() }]);
    setGuestName('');
    setGuestTags('');
    setAddingGuest(false);
  };

  const toggleManualTheme = (id: string) => {
    setManualThemeIds((prev) => {
      if (prev.includes(id)) return prev.filter((x) => x !== id);
      if (prev.length >= 3) {
        toast('info', '单次最多同时指定 3 款特典主题');
        return prev;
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
        ? resolvedThemes.filter((t) => manualThemeIds.includes(t.id))
        : undefined);
    if (pickMode === 'manual' && !explicitThemes && (!chosenManual || chosenManual.length === 0)) {
      toast('warning', '请先点选至少 1 款想要抽取的特典主题');
      return;
    }

    saveBonusCastMemory(chatMemKey, selectedCast, guestCast);
    const explicitEmpty = selectedCast.length === 0 && guestCast.length === 0;

    closeBonusBoxDialog();
    void generateBonusBlindBoxForMessage(targetFloor, {
      themes: chosenManual,
      count: drawCount,
      categoryFilter: catFilter || undefined,
      includeNsfwOverride: catFilter === 'intimate' ? true : undefined,
      selectedCastNames: selectedCast,
      guestCast,
      explicitEmptyCast: explicitEmpty,
      customNote,
    });
  };

  const toggleCatExpandWithGuard = (catId: string) => {
    if (hasActiveLibFilter) return;
    const isCollapsing = expandedCats.has(catId);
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

    setExpandedCats((prev) => {
      const next = new Set(prev);
      if (next.has(catId)) next.delete(catId);
      else next.add(catId);
      return next;
    });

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

  const toggleCatEnabled = (catId: string, on: boolean) => {
    const set = new Set(bonus.disabledCategories);
    if (on) set.delete(catId);
    else set.add(catId);
    updateBonusSettings({ disabledCategories: [...set] });
  };

  const toggleThemeEnabled = (theme: BonusThemePreset, on: boolean) => {
    if (theme.builtin) {
      updateBonusSettings({
        builtinOverrides: {
          ...bonus.builtinOverrides,
          [theme.id]: {
            ...(bonus.builtinOverrides[theme.id] ?? {}),
            enabled: on,
          },
        },
      });
    } else {
      updateBonusSettings({
        customThemes: bonus.customThemes.map((t) => (t.id === theme.id ? { ...t, enabled: on } : t)),
      });
    }
  };

  const handleCreateCategory = () => {
    const clean = newCatName.trim();
    if (!clean) {
      toast('warning', '请输入新分类名称');
      return;
    }
    if (bonus.customCategories.length >= MAX_CUSTOM_BONUS_CATEGORIES) {
      toast('warning', `自定义子分类最多创建 ${MAX_CUSTOM_BONUS_CATEGORIES} 个`);
      return;
    }
    const id = `sp_bncat_${Date.now().toString(36)}`;
    updateBonusSettings({
      customCategories: [
        ...bonus.customCategories,
        { id, name: clean.slice(0, 20), baseCategory: newCatBase, isNsfw: newCatNsfw },
      ],
    });
    setExpandedCats((prev) => new Set([...prev, id]));
    setNewCatName('');
    setCreatingCat(false);
    toast('success', `已创建特典分类「${clean}」`);
  };

  const handleDeleteCustomCategory = (catId: string, baseCategory: BonusBuiltinCategoryId) => {
    const nextCats = bonus.customCategories.filter((c) => c.id !== catId);
    const nextThemes = bonus.customThemes.map((t) =>
      t.category === catId ? { ...t, category: baseCategory } : t,
    );
    const nextOverrides = { ...bonus.builtinOverrides };
    for (const [k, ov] of Object.entries(nextOverrides)) {
      if (ov?.category === catId) {
        nextOverrides[k] = { ...ov, category: baseCategory };
      }
    }
    updateBonusSettings({
      customCategories: nextCats,
      customThemes: nextThemes,
      builtinOverrides: nextOverrides,
    });
    toast('info', `已移除子分类，旗下词条已归回「${BONUS_BUILTIN_CATEGORY_LABELS[baseCategory]}」`);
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
      updateBonusSettings({
        builtinOverrides: {
          ...bonus.builtinOverrides,
          [editingTheme.id]: {
            name: cleanName,
            category: editingTheme.category,
            restyleOutfit: editingTheme.restyleOutfit,
            orientation: editingTheme.orientation,
            enabled: editingTheme.enabled,
            prompt: cleanPrompt,
          },
        },
      });
      toast('success', `已保存内置特典「${cleanName}」的微调`);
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
    toast('info', '已恢复该内置特典主题的默认企划词');
  };

  const handleDeleteCustomTheme = (themeId: string) => {
    updateBonusSettings({
      customThemes: bonus.customThemes.filter((t) => t.id !== themeId),
    });
    setEditingTheme(null);
    toast('info', '已删除自建特典主题');
  };

  return createPortal(
    <>
      <div
        class="stm-style-editor-backdrop stn-scope"
        role="dialog"
        aria-modal="true"
        aria-label="星绘 · 番外特典盲盒工坊"
        onClick={(e) => {
          if (e.target === e.currentTarget) closeBonusBoxDialog();
        }}
      >
        <div class="stm-bonus-modal" onClick={(e) => e.stopPropagation()}>
          <TitleBar
            icon="fa-gift"
            title="星绘 · 番外特典盲盒工坊"
            onClose={closeBonusBoxDialog}
          />

          <div class="stm-bonus-top-tabs">
            <button
              type="button"
              class={tab === 'draw' ? 'active' : ''}
              onClick={() => setTab('draw')}
            >
              <i class="fa-solid fa-gift" /> 抽取番外盲盒
            </button>
            <button
              type="button"
              class={tab === 'library' ? 'active' : ''}
              onClick={() => setTab('library')}
            >
              <i class="fa-solid fa-book-sparkles fa-swatchbook" /> 特典词库管理 ({resolvedThemes.length})
            </button>
          </div>

          {tab === 'draw' ? (
            <div class="stm-single-scroll-body stm-bonus-draw-body">
              {/* 1. 挂载目标楼层 */}
              <div class="stm-bonus-card">
                <div class="stm-bonus-sec-head">
                  <b>① 挂载楼层与盲盒包装</b>
                  <button
                    type="button"
                    class="stn-btn stn-btn-ghost stn-btn-small"
                    onClick={() => setShowAutoConfig((v) => !v)}
                  >
                    <i class="fa-solid fa-sliders" />{' '}
                    {bonus.triggerMode === 'off'
                      ? '每楼自动掉落：关'
                      : bonus.triggerMode === 'always'
                        ? '自动掉落：每楼必掉'
                        : `自动掉落：${bonus.dropChance}%`}
                  </button>
                </div>
                <div class="stm-bonus-row-2col">
                  <label class="stm-field">
                    <span>挂载到聊天楼层</span>
                    <select
                      class="text_pole stn-select"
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
                  <label class="stm-field">
                    <span>盲盒外盒款式</span>
                    <select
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
                </div>

                {showAutoConfig && (
                  <div class="stm-bonus-auto-drawer">
                    <div class="stm-bonus-row-2col">
                      <label class="stm-field">
                        <span>收到 AI 新回复时自动掉落特典盲盒</span>
                        <select
                          class="text_pole stn-select"
                          value={bonus.triggerMode}
                          onChange={(e) =>
                            updateBonusSettings({
                              triggerMode: (e.currentTarget as HTMLSelectElement).value as BonusTriggerMode,
                            })
                          }
                        >
                          <option value="off">关闭（仅手动点 🎁 抽取，省点数）</option>
                          <option value="random">按随机概率惊喜掉落</option>
                          <option value="always">每层 AI 新回复必掉一盒</option>
                        </select>
                      </label>
                      {bonus.triggerMode === 'random' && (
                        <label class="stm-field">
                          <span>每楼惊喜掉落概率：{bonus.dropChance}%</span>
                          <input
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
                    </div>
                    <div class="stm-bonus-checks">
                      <label class="stm-check-chip">
                        <input
                          type="checkbox"
                          checked={bonus.defaultSealed}
                          onChange={(e) =>
                            updateBonusSettings({
                              defaultSealed: (e.currentTarget as HTMLInputElement).checked,
                            })
                          }
                        />
                        <span>出图后先保持密封（点击盲盒再拆封揭晓）</span>
                      </label>
                      <label class="stm-check-chip">
                        <input
                          type="checkbox"
                          checked={bonus.allowNsfwInRandom}
                          onChange={(e) =>
                            updateBonusSettings({
                              allowNsfwInRandom: (e.currentTarget as HTMLInputElement).checked,
                            })
                          }
                        />
                        <span>允许随机池抽中「私密典藏」</span>
                      </label>
                      <label class="stm-check-chip">
                        <input
                          type="checkbox"
                          checked={bonus.showFloorBtn}
                          onChange={(e) =>
                            updateBonusSettings({
                              showFloorBtn: (e.currentTarget as HTMLInputElement).checked,
                            })
                          }
                        />
                        <span>聊天楼层操作栏显示 🎁 抽盒图标</span>
                      </label>
                    </div>
                  </div>
                )}
              </div>

              {/* 2. 参演人物（按当前聊天自动记忆） */}
              <div class="stm-bonus-card">
                <div class="stm-bonus-sec-head">
                  <div>
                    <b>② 出镜参演人物</b>
                    {castFromMem && <span class="stm-lib-badge">已沿用本聊天上次选择</span>}
                  </div>
                  <div class="stm-lib-bulk-btns">
                    <button
                      type="button"
                      class="stn-btn stn-btn-ghost stn-btn-small"
                      onClick={() => {
                        setSelectedCast([]);
                        setGuestCast([]);
                      }}
                      title="全不选人物，将特典主题画成纯意境空镜与静物"
                    >
                      全清空（画空镜）
                    </button>
                    <button
                      type="button"
                      class="stn-btn stn-btn-ghost stn-btn-small"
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
                        class={`stm-cast-chip ${on ? 'is-on' : ''}`}
                        onClick={() => toggleCastMember(name)}
                      >
                        <i class={`fa-solid ${on ? 'fa-circle-check' : 'fa-circle-plus'}`} /> {name}
                      </button>
                    );
                  })}
                  {guestCast.map((g, idx) => (
                    <span key={`${g.name}_${idx}`} class="stm-cast-chip is-on is-guest">
                      <i class="fa-solid fa-sparkles" /> {g.name}
                      <button
                        type="button"
                        title="移除临时客串"
                        onClick={() => setGuestCast((prev) => prev.filter((_, i) => i !== idx))}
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
                    <input
                      type="text"
                      class="text_pole stn-input"
                      placeholder="临时客串角色名（如：白猫 / 少年版男主）"
                      value={guestName}
                      onInput={(e) => setGuestName((e.currentTarget as HTMLInputElement).value)}
                    />
                    <input
                      type="text"
                      class="text_pole stn-input"
                      placeholder="简要外貌 Tag 或中文描述（如：silver hair, golden eyes）"
                      value={guestTags}
                      onInput={(e) => setGuestTags((e.currentTarget as HTMLInputElement).value)}
                    />
                    <button type="button" class="stn-btn stn-btn-primary stn-btn-small" onClick={addGuestMember}>
                      添加
                    </button>
                  </div>
                )}
              </div>

              {/* 3. 特典主题抽取方式 */}
              <div class="stm-bonus-card">
                <div class="stm-bonus-sec-head">
                  <b>③ 特典企划抽取方式</b>
                  <div class="stm-style-view-seg">
                    <button
                      type="button"
                      class={pickMode === 'random' ? 'active' : ''}
                      onClick={() => setPickMode('random')}
                    >
                      🎲 随机抽签
                    </button>
                    <button
                      type="button"
                      class={pickMode === 'manual' ? 'active' : ''}
                      onClick={() => setPickMode('manual')}
                    >
                      🎯 自选主题
                    </button>
                  </div>
                </div>

                {pickMode === 'random' ? (
                  <div class="stm-bonus-row-2col">
                    <label class="stm-field">
                      <span>限定盲盒系列范围</span>
                      <select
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
                    <label class="stm-field">
                      <span>一次连抽盒数</span>
                      <div class="stm-style-view-seg">
                        {[1, 2, 3].map((n) => (
                          <button
                            key={n}
                            type="button"
                            class={drawCount === n ? 'active' : ''}
                            onClick={() => {
                              setDrawCount(n);
                              updateBonusSettings({ drawCount: n });
                            }}
                          >
                            {n} 盒
                          </button>
                        ))}
                      </div>
                    </label>
                  </div>
                ) : (
                  <div class="stm-bonus-manual-picker">
                    <small class="stn-muted">点选 1～3 款想要直接拍摄的番外企划（已选 {manualThemeIds.length}/3）：</small>
                    <div class="stm-bonus-manual-chips">
                      {resolvedThemes.map((t) => {
                        const picked = manualThemeIds.includes(t.id);
                        return (
                          <button
                            key={t.id}
                            type="button"
                            class={`stm-cast-chip ${picked ? 'is-on' : ''}`}
                            onClick={() => toggleManualTheme(t.id)}
                            title={t.prompt}
                          >
                            {t.name}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}

                <label class="stm-field" style={{ marginTop: '8px' }}>
                  <span>附加小心愿（可选，交给导演融入本次番外）</span>
                  <input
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
            /* ==================== Tab 2: 特典词库管理（单层滚动 + 分类吸顶 + 收起防跳位） ==================== */
            <>
              <div class="stm-lib-toolbar stm-bonus-lib-toolbar">
                <input
                  type="search"
                  class="text_pole stn-input"
                  placeholder={`搜索 ${resolvedThemes.length} 套特典主题名称或提示词…`}
                  value={libQuery}
                  onInput={(e) => setLibQuery((e.currentTarget as HTMLInputElement).value)}
                />
                <div class="stm-style-view-seg">
                  {(
                    [
                      ['all', '全部'],
                      ['enabled', '已启用'],
                      ['disabled', '已停用'],
                      ['custom', '自建/微调'],
                    ] as const
                  ).map(([k, label]) => (
                    <button
                      key={k}
                      type="button"
                      class={libFilter === k ? 'active' : ''}
                      onClick={() => setLibFilter(k)}
                    >
                      {label}
                    </button>
                  ))}
                </div>
              </div>

              <div class="stm-bonus-lib-actions">
                <button
                  type="button"
                  class="stn-btn stn-btn-primary stn-btn-small"
                  onClick={() =>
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
                    })
                  }
                >
                  <i class="fa-solid fa-plus" /> 新建特典主题
                </button>
                <button
                  type="button"
                  class="stn-btn stn-btn-ghost stn-btn-small"
                  onClick={() => setCreatingCat((v) => !v)}
                >
                  <i class="fa-solid fa-folder-plus" /> 新建子分类 ({bonus.customCategories.length}/{MAX_CUSTOM_BONUS_CATEGORIES})
                </button>
                <button
                  type="button"
                  class="stn-btn stn-btn-ghost stn-btn-small"
                  onClick={() => {
                    const allOpen = categories.every((c) => expandedCats.has(c.id));
                    setExpandedCats(allOpen ? new Set() : new Set(categories.map((c) => c.id)));
                  }}
                >
                  {categories.every((c) => expandedCats.has(c.id)) ? '全部收起' : '全部展开'}
                </button>
                <span style={{ flex: '1 1 auto' }} />
                <button
                  type="button"
                  class="stn-btn stn-btn-ghost stn-btn-small"
                  onClick={() => setBackupReq({ kind: 'bonus', action: 'import' })}
                >
                  <i class="fa-solid fa-file-import" /> 勾选导入
                </button>
                <button
                  type="button"
                  class="stn-btn stn-btn-ghost stn-btn-small"
                  onClick={() => setBackupReq({ kind: 'bonus', action: 'export' })}
                >
                  <i class="fa-solid fa-download" /> 勾选导出
                </button>
              </div>

              {creatingCat && (
                <div class="stm-bonus-newcat-bar">
                  <input
                    type="text"
                    class="text_pole stn-input"
                    placeholder="新子分类名称（如：古风企划 / 节日特辑）"
                    value={newCatName}
                    onInput={(e) => setNewCatName((e.currentTarget as HTMLInputElement).value)}
                  />
                  <select
                    class="text_pole stn-select"
                    value={newCatBase}
                    onChange={(e) => setNewCatBase((e.currentTarget as HTMLSelectElement).value as BonusBuiltinCategoryId)}
                    title="归属兜底基础大类"
                  >
                    {BONUS_BUILTIN_CATEGORY_IDS.map((id) => (
                      <option key={id} value={id}>
                        归属：{BONUS_BUILTIN_CATEGORY_LABELS[id]}
                      </option>
                    ))}
                  </select>
                  <label class="stm-check-chip">
                    <input
                      type="checkbox"
                      checked={newCatNsfw}
                      onChange={(e) => setNewCatNsfw((e.currentTarget as HTMLInputElement).checked)}
                    />
                    <span>私密保护</span>
                  </label>
                  <button type="button" class="stn-btn stn-btn-primary stn-btn-small" onClick={handleCreateCategory}>
                    创建
                  </button>
                </div>
              )}

              {editingTheme && (
                <div class="stm-bonus-editor-box">
                  <div class="stm-bonus-sec-head">
                    <b>{editingTheme.isNew ? '✨ 新建自建特典主题' : `✏️ 编辑特典 · ${editingTheme.name}`}</b>
                    <div class="stm-lib-bulk-btns">
                      {editingTheme.builtin && Boolean(bonus.builtinOverrides[editingTheme.id]) && (
                        <button
                          type="button"
                          class="stn-btn stn-btn-ghost stn-btn-small"
                          onClick={() => handleResetBuiltinTheme(editingTheme.id)}
                        >
                          恢复内置默认
                        </button>
                      )}
                      {!editingTheme.builtin && !editingTheme.isNew && (
                        <button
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
                    <label class="stm-field">
                      <span>特典主题名称</span>
                      <input
                        type="text"
                        class="text_pole stn-input"
                        value={editingTheme.name}
                        placeholder="如：复古黑胶唱片店偶遇"
                        onInput={(e) =>
                          setEditingTheme({ ...editingTheme, name: (e.currentTarget as HTMLInputElement).value })
                        }
                      />
                    </label>
                    <label class="stm-field">
                      <span>所属分类</span>
                      <select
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
                    <label class="stm-field">
                      <span>穿搭策略</span>
                      <select
                        class="text_pole stn-select"
                        value={editingTheme.restyleOutfit ? 'restyle' : 'keep'}
                        onChange={(e) =>
                          setEditingTheme({
                            ...editingTheme,
                            restyleOutfit: (e.currentTarget as HTMLSelectElement).value === 'restyle',
                          })
                        }
                      >
                        <option value="restyle">按主题换穿新服饰/企划造型（锁死五官）</option>
                        <option value="keep">保留当楼剧情衣服，仅重构媒介与镜头光影</option>
                      </select>
                    </label>
                    <label class="stm-field">
                      <span>推荐画幅方向</span>
                      <select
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
                        <option value="portrait">竖构图（肖像 / 海报封面）</option>
                        <option value="landscape">横构图（剧照 / 宽银幕 / 四连拍）</option>
                      </select>
                    </label>
                  </div>
                  <label class="stm-field">
                    <span>视觉构图、材质、光影与企划指引（中英文或 NAI Tag 均可，交给副 API 导演融合）</span>
                    <textarea
                      rows={3}
                      class="text_pole stn-textarea"
                      value={editingTheme.prompt}
                      placeholder="写清镜头景别、灯光质感、道具互动与服饰风格…"
                      onInput={(e) =>
                        setEditingTheme({ ...editingTheme, prompt: (e.currentTarget as HTMLTextAreaElement).value })
                      }
                    />
                  </label>
                  <div class="stm-lib-foot-actions" style={{ justifyContent: 'flex-end' }}>
                    <button type="button" class="stn-btn stn-btn-ghost stn-btn-small" onClick={() => setEditingTheme(null)}>
                      取消
                    </button>
                    <button type="button" class="stn-btn stn-btn-primary stn-btn-small" onClick={handleSaveEditedTheme}>
                      保存主题
                    </button>
                  </div>
                </div>
              )}

              {/* 核心单层滚动词库容器（无嵌套子滚动条，吸顶收起防跳飞） */}
              <div ref={libBodyRef} class="stm-single-scroll-body">
                {filteredCategoryGroups.length === 0 ? (
                  <div class="stm-lib-empty">没有匹配当前搜索或筛选条件的特典词条</div>
                ) : (
                  filteredCategoryGroups.map(({ cat, allCount, items }) => {
                    const isOpen = hasActiveLibFilter || expandedCats.has(cat.id);
                    const enabledCount = items.filter((t) => t.enabled).length;
                    return (
                      <section
                        key={cat.id}
                        data-bonus-cat={cat.id}
                        class={`stm-sticky-cat ${isOpen ? 'is-open' : ''} ${!cat.enabled ? 'is-paused' : ''}`}
                      >
                        <div class="stm-sticky-cat-head">
                          <input
                            type="checkbox"
                            checked={cat.enabled}
                            title={cat.enabled ? '点击暂停本分类参与随机抽签' : '点击恢复本分类参与随机抽签'}
                            onChange={(e) => toggleCatEnabled(cat.id, (e.currentTarget as HTMLInputElement).checked)}
                          />
                          <button
                            type="button"
                            class="stm-sticky-cat-toggle"
                            onClick={() => toggleCatExpandWithGuard(cat.id)}
                          >
                            <i class={`fa-solid fa-chevron-${isOpen ? 'down' : 'right'}`} />
                            <b>{cat.name}</b>
                            {cat.isNsfw && <span class="stm-lib-badge is-warn">私密</span>}
                            {!cat.builtin && <span class="stm-lib-badge">自建类</span>}
                            <span class="stm-sticky-cat-count">
                              {enabledCount}/{allCount}
                            </span>
                          </button>
                          {!cat.builtin && (
                            <button
                              type="button"
                              class="stn-btn stn-btn-ghost stn-btn-small"
                              title="删除子分类（旗下词条自动归回基础大类）"
                              onClick={() => handleDeleteCustomCategory(cat.id, cat.baseCategory)}
                            >
                              <i class="fa-solid fa-trash-can" />
                            </button>
                          )}
                        </div>

                        {isOpen && (
                          <ul class="stm-sticky-cat-list">
                            {items.length === 0 ? (
                              <li class="stm-lib-empty" style={{ padding: '12px' }}>
                                本分类暂无词条，点上方「+ 新建特典主题」即可添加
                              </li>
                            ) : (
                              items.map((t) => {
                                const isEditedBuiltin = Boolean(t.builtin && bonus.builtinOverrides[t.id]);
                                return (
                                  <li key={t.id} class={`stm-lib-item-row ${t.enabled ? 'is-checked' : ''}`}>
                                    <input
                                      type="checkbox"
                                      checked={t.enabled}
                                      onChange={(e) =>
                                        toggleThemeEnabled(t, (e.currentTarget as HTMLInputElement).checked)
                                      }
                                      title="是否参与随机盲盒池"
                                    />
                                    <div class="stm-lib-item-main">
                                      <div class="stm-lib-item-head">
                                        <b>{t.name}</b>
                                        <span class="stm-lib-badge">
                                          {t.restyleOutfit ? '换装/AU' : '保留原装'}
                                        </span>
                                        {t.orientation !== 'auto' && (
                                          <span class="stm-lib-badge">
                                            {t.orientation === 'portrait' ? '竖幅' : '横幅'}
                                          </span>
                                        )}
                                        {!t.builtin && <span class="stm-lib-badge is-custom">自建</span>}
                                        {isEditedBuiltin && <span class="stm-lib-badge is-custom">已微调</span>}
                                      </div>
                                      <small>{t.prompt}</small>
                                    </div>
                                    <div class="stm-lib-row-acts">
                                      <button
                                        type="button"
                                        class="stn-btn stn-btn-ghost stn-btn-small"
                                        title="立即用此主题给当前目标楼层抽一盒"
                                        onClick={() => handleDrawNow([t])}
                                      >
                                        🎁 直抽
                                      </button>
                                      <button
                                        type="button"
                                        class="stn-btn stn-btn-ghost stn-btn-small"
                                        title="编辑微调此主题"
                                        onClick={() =>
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
                                          })
                                        }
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
                  : `共 ${resolvedThemes.length} 套特典主题（已启用 ${resolvedThemes.filter((t) => t.enabled).length} 套）`}
            </span>
            <div class="stm-lib-foot-actions">
              <button type="button" class="stn-btn stn-btn-ghost" onClick={closeBonusBoxDialog}>
                关闭
              </button>
              {tab === 'draw' && (
                <button
                  type="button"
                  class="stn-btn stn-btn-primary"
                  disabled={!cfg.enabled || targetFloor < 0}
                  onClick={() => handleDrawNow()}
                >
                  <i class="fa-solid fa-gift" />{' '}
                  {pickMode === 'manual'
                    ? `抽取所选特典 (${manualThemeIds.length || 0})`
                    : `立即抽取 ${drawCount} 个番外盲盒`}
                </button>
              )}
            </div>
          </div>
        </div>
      </div>

      {backupReq && (
        <LibraryBackupModal request={backupReq} onClose={() => setBackupReq(null)} />
      )}
    </>,
    document.body,
  );
}
