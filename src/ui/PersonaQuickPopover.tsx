import { ToolButton } from './common';
import { SearchBox, searchHandlesEscape } from './SearchField';
/**
 * 顶栏右上角人设头像「轻量快切浮层」：
 * - 只展示最核心的人设秒切列表、分组筛选与当前人设衣柜状态快照，绝不一股脑堆砌大段描述与世界书详情；
 * - 置顶展示当前角色卡绑定 / Luker 专属人设，点一下即安全切换并自动收起；
 * - 需要编辑详情时点右上角「进衣柜 ›」直达完整内置人设衣柜。
 */
import { signal } from '@preact/signals';
import { useEffect, useMemo, useRef, useState } from 'preact/hooks';
import { matchSearch } from '../core/text';
import { personaTick as shellPersonaTick } from '../shell/Shell';
import { lockChatPersona, markManualChatPersonaChoice, personaDesc, personaIds, personaName, personaThumb, personaTitle, setPersonaDesc, switchUserAvatarSafely } from '../st/personas';
import { APP_NAME, ctx, currentCharacter, loaded, toast } from '../st/st';
import { applyWardrobeSnapshot, ecosystemTick, openPersonaWardrobe, readLukerDedicatedPersonas, wardrobeFolders, wardrobeMetaOf } from '../tools/ecosystem';
import { bindPersona, boundPersonas, personaTick as partsPersonaTick, unbindPersona } from './pages/parts';
import { openStarPortPersonaWeaver } from './views';

interface QuickPopoverState {
  open: boolean;
  anchorRect: { top: number; right: number; bottom: number } | null;
}

export const personaPopoverState = signal<QuickPopoverState>({ open: false, anchorRect: null });

export function personaPopoverOpen(): boolean {
  return personaPopoverState.value.open;
}

export function closePersonaPopover(): void {
  if (personaPopoverState.value.open) {
    personaPopoverState.value = { open: false, anchorRect: null };
  }
}

export function togglePersonaPopover(anchor?: HTMLElement | null): void {
  if (personaPopoverState.value.open) {
    closePersonaPopover();
    return;
  }
  const r = anchor?.getBoundingClientRect();
  personaPopoverState.value = {
    open: true,
    anchorRect: r ? { top: r.top, right: r.right, bottom: r.bottom } : null,
  };
}

export function PersonaQuickPopover() {
  const st = personaPopoverState.value;
  void shellPersonaTick.value;
  void partsPersonaTick.value;
  void ecosystemTick.value;

  const [q, setQ] = useState('');
  const [groupFilter, setGroupFilter] = useState<string>('all');
  const [groupMenuOpen, setGroupMenuOpen] = useState(false);
  const [descOpen, setDescOpen] = useState(false);
  const [descEditing, setDescEditing] = useState(false);
  const [descDraft, setDescDraft] = useState('');
  const [scopeMode, setScopeMode] = useState<'card' | 'switch' | 'chat'>('chat');
  const [busyId, setBusyId] = useState<string | null>(null);
  const cardRef = useRef<HTMLDivElement>(null);
  const groupWrapRef = useRef<HTMLDivElement>(null);
  const descEditingRef = useRef(false);
  descEditingRef.current = descEditing;

  const c = ctx();
  const char = currentCharacter();
  const curId = String(loaded.personas?.user_avatar ?? '');
  const lockedId = String(c.chatMetadata?.persona ?? '');
  const isLocked = Boolean(lockedId && lockedId === curId);

  useEffect(() => {
    if (!st.open) return;
    setQ('');
    setGroupFilter('all');
    setGroupMenuOpen(false);
    setDescOpen(false);
    setDescEditing(false);
    if (c.getCurrentChatId?.()) setScopeMode('chat');
    else if (char) setScopeMode('card');
    else setScopeMode('switch');

    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !searchHandlesEscape(e)) {
        e.stopPropagation();
        if (descEditingRef.current) {
          setDescEditing(false);
          return;
        }
        closePersonaPopover();
      }
    };
    document.addEventListener('keydown', onKey, true);
    return () => document.removeEventListener('keydown', onKey, true);
  }, [st.open]);

  useEffect(() => {
    setDescEditing(false);
    setDescDraft(curId ? personaDesc(curId) : '');
  }, [curId, st.open]);

  useEffect(() => {
    if (!groupMenuOpen) return;
    const onDown = (e: MouseEvent | PointerEvent) => {
      if (groupWrapRef.current && !groupWrapRef.current.contains(e.target as Node)) {
        setGroupMenuOpen(false);
      }
    };
    document.addEventListener('pointerdown', onDown, true);
    return () => document.removeEventListener('pointerdown', onDown, true);
  }, [groupMenuOpen]);

  // Luker may keep a card-specific persona out of the global persona list.
  // Keep its avatar identity even when two characters use the same name.
  const dedicated = useMemo(() => {
    const entries = new Map<string, {name?: string; title?: string; description?: string}>();
    const raw = char?.data?.extensions?.luker?.dedicated_personas;
    if (st.open && Array.isArray(raw)) for (const item of raw) {
      const id = String(typeof item === 'string' ? item : item?.avatar ?? '').trim();
      if (id) entries.set(id, typeof item === 'object' ? item : {});
    }
    return entries;
  }, [st.open, char, partsPersonaTick.value, shellPersonaTick.value]);
  const displayName = (id: string) => String(dedicated.get(id)?.name || personaName(id));
  const allIds = useMemo(() => st.open ? [...new Set([...personaIds(), ...dedicated.keys()])] : [],
    [st.open, dedicated, partsPersonaTick.value, shellPersonaTick.value, ecosystemTick.value]);
  const cardBoundSet = useMemo(() => {
    const s = new Set<string>();
    if (st.open && char?.avatar) {
      for (const id of boundPersonas(char.avatar)) s.add(id);
      const rawDed: { avatar?: string; name?: string }[] = char?.data?.extensions?.luker?.dedicated_personas ?? [];
      if (Array.isArray(rawDed)) {
        for (const d of rawDed) {
          if (d?.avatar) s.add(String(d.avatar).trim());
        }
      }
      const dedNames = new Set(readLukerDedicatedPersonas(char).map((d) => d.name));
      if (!dedicated.size && dedNames.size > 0) {
        for (const id of allIds) {
          if (dedNames.has(personaName(id))) s.add(id);
        }
      }
      const charNameLower = String(char.name ?? '').trim().toLowerCase();
      if (charNameLower) {
        for (const id of allIds) {
          if (wardrobeMetaOf(id)?.boundCharacters.some((n) => n.toLowerCase() === charNameLower)) {
            s.add(id);
          }
        }
      }
    }
    return s;
  }, [st.open, char?.avatar, char?.name, allIds, partsPersonaTick.value, ecosystemTick.value]);

  const folders = useMemo(() => (st.open ? wardrobeFolders() : []), [st.open, ecosystemTick.value]);
  const folderCounts = useMemo(() => {
    const map = new Map<string, number>();
    for (const f of folders) {
      let n = 0;
      for (const id of allIds) {
        const gs = wardrobeMetaOf(id)?.groups ?? [];
        if (gs.some((g) => g === f.topCategory || g.startsWith(`${f.topCategory}/`))) n++;
      }
      map.set(f.topCategory, n);
    }
    return map;
  }, [folders, allIds, ecosystemTick.value]);
  const hasFav = useMemo(() => allIds.some((id) => wardrobeMetaOf(id)?.favorite), [allIds, ecosystemTick.value]);

  const filteredIds = useMemo(() => {
    const query = q.trim();
    const list = allIds.filter((id) => {
      const meta = wardrobeMetaOf(id);
      if (groupFilter === 'fav' && !meta?.favorite) return false;
      if (groupFilter === 'card' && !cardBoundSet.has(id)) return false;
      if (groupFilter.startsWith('g:')) {
        const gName = groupFilter.slice(2);
        if (!meta?.groups.some((g) => g === gName || g.startsWith(`${gName}/`))) return false;
      }
      if (query) {
        return matchSearch(query, displayName(id), personaTitle(id), ...(meta?.groups ?? []));
      }
      return true;
    });
    // 当前正在用或绑定了当前卡的排最前面，打开浮层第一眼就能点到
    return list.sort((a, b) => {
      const aPin = (a === curId ? 2 : 0) + (cardBoundSet.has(a) ? 1 : 0);
      const bPin = (b === curId ? 2 : 0) + (cardBoundSet.has(b) ? 1 : 0);
      if (aPin !== bPin) return bPin - aPin;
      return 0;
    });
  }, [allIds, q, groupFilter, cardBoundSet, curId]);

  if (!st.open) return null;

  const curMeta = curId ? wardrobeMetaOf(curId) : null;
  const snapshots = curMeta?.presets ?? [];
  const defId = String(c.powerUserSettings?.default_persona ?? '');
  const curBadge = isLocked
    ? '本存档锁定'
    : char && cardBoundSet.has(curId)
      ? '本卡绑定'
      : curId && curId === defId
        ? '默认'
        : '临时选用';

  const bumpAll = () => {
    shellPersonaTick.value++;
    partsPersonaTick.value++;
    ecosystemTick.value++;
  };

  const handlePickPersona = async (id: string) => {
    if (busyId) return;
    setBusyId(id);
    try {
      if (scopeMode === 'chat' && c.getCurrentChatId?.()) {
        await lockChatPersona(id);
        toast('success', `本存档已切换并锁定为「${displayName(id)}」`);
      } else if (scopeMode === 'card' && char?.avatar) {
        const before = boundPersonas(char.avatar).slice();
        const was = curId;
        bindPersona(id, char.avatar);
        if (!lockedId) { markManualChatPersonaChoice(id); await switchUserAvatarSafely(id); }
        toast('success', `已把「${displayName(id)}」加入「${char.name}」的候选人设。点此撤销。`, APP_NAME, {
          timeOut: 7000,
          onclick: async () => {
            if (!before.includes(id)) unbindPersona(id, char.avatar);
            for (const b of before) if (!boundPersonas(char.avatar).includes(b)) bindPersona(b, char.avatar);
            if (was) {
              markManualChatPersonaChoice(was);
              await switchUserAvatarSafely(was);
            }
            bumpAll();
          },
        });
      } else {
        markManualChatPersonaChoice(id);
        await switchUserAvatarSafely(id);
      }
      bumpAll();
      closePersonaPopover();
    } catch (e) {
      toast('error', `切换人设失败：${(e as Error).message}`);
    } finally {
      setBusyId(null);
    }
  };

  const handleUnlockChat = async () => {
    const fallback = (char?.avatar ? boundPersonas(char.avatar)[0] : '') || defId || curId;
    await lockChatPersona(null, fallback);
    bumpAll();
    toast('info', '已解除当前存档的人设锁定');
  };

  const handleApplySnapshot = async (presetId: string) => {
    if (!curId || busyId) return;
    setBusyId(`snap:${presetId}`);
    try {
      await applyWardrobeSnapshot(curId, presetId, false, true);
      bumpAll();
    } finally {
      setBusyId(null);
    }
  };

  const curDescText = curId ? String(dedicated.get(curId)?.description ?? personaDesc(curId)) : '';
  const selectedFolderName = groupFilter.startsWith('g:') ? groupFilter.slice(2) : '';

  const handleToggleDesc = () => {
    if (!curId) return;
    if (descOpen) {
      setDescOpen(false);
      setDescEditing(false);
    } else {
      setDescDraft(personaDesc(curId));
      setDescEditing(false);
      setDescOpen(true);
    }
  };

  const handleStartEditDesc = () => {
    if (!curId) return;
    setDescDraft(personaDesc(curId));
    setDescEditing(true);
  };

  const handleSaveDesc = () => {
    if (!curId) return;
    setPersonaDesc(curId, descDraft);
    setDescEditing(false);
    bumpAll();
    toast('success', `已保存「${personaName(curId)}」的人设设定`);
  };

  const vw = typeof window !== 'undefined' ? window.innerWidth || 390 : 390;
  const isNarrow = vw <= 760;
  const posStyle = !isNarrow && st.anchorRect
    ? {
        top: `${Math.max(46, Math.round(st.anchorRect.bottom + 6))}px`,
        right: `${Math.max(10, Math.round(vw - st.anchorRect.right))}px`,
      }
    : undefined;

  return (
    <div class="stm-pquick-portal stn-scope">
      <div data-stn-part="overlay" class="stm-pquick-scrim" onMouseDown={closePersonaPopover} />
      <section data-stn-part="dialog"
        ref={cardRef}
        class={`stm-pquick-card ${isNarrow ? 'is-narrow' : ''}`}
        style={posStyle}
        role="dialog"
        aria-label="人设快切"
      >
        {/* 顶栏：当前人设极简状态 + 默认收起的设定抽屉入口 + 直达完整衣柜 */}
        <header class="stm-pquick-head">
          <div class="stm-pquick-cur">
            {curId && <img class="stm-pquick-cur-av" src={personaThumb(curId)} alt="" />}
            <div class="stm-pquick-cur-meta">
              <div class="stm-pquick-cur-line">
                <b>{curId ? displayName(curId) : '未选人设'}</b>
                <span class={`stm-pquick-badge ${isLocked ? 'warn' : ''}`}>{curBadge}</span>
              </div>
              {curId && (
                <button
                  type="button"
                  class={`stm-pquick-desc-toggle ${descOpen ? 'is-open' : ''}`}
                  aria-expanded={descOpen}
                  onClick={handleToggleDesc}
                >
                  <span>{descOpen ? '收起我的设定' : '查看我的设定'}</span>
                  <svg width="10" height="10" viewBox="0 0 12 12" fill="currentColor" aria-hidden="true">
                    <path d={descOpen ? 'M6 3.5 10 8H2l4-4.5Z' : 'M6 8.5 2 4h8L6 8.5Z'} />
                  </svg>
                </button>
              )}
            </div>
          </div>
          <div class="stm-pquick-head-acts">
            {isLocked && (
              <button type="button" class="stm-pquick-TextBtn" onClick={() => { void handleUnlockChat(); }} title="解除本存档强制锁定">
                解锁
              </button>
            )}
            <button
              type="button"
              class="stm-pquick-wardrobe-btn"
              onClick={() => {
                closePersonaPopover();
                void openPersonaWardrobe();
              }}
            >
              <span>进衣柜</span>
              <i class="fa-solid fa-chevron-right" aria-hidden="true" />
            </button>
          </div>
        </header>

        {/* 默认收起的当前人设设定预览 / 快捷微调抽屉 */}
        {descOpen && curId && (
          <div class="stm-pquick-desc-drawer">
            <div data-stn-part="card" class="stm-pquick-desc-card">
              <div class="stm-pquick-desc-head">
                <span class="stm-pquick-desc-label">当前人设设定</span>
                {dedicated.has(curId) ? <span>专属人设请在衣柜中编辑</span> : descEditing ? (
                  <div data-stn-part="tools" class="stm-pquick-desc-acts">
                    <button type="button" data-stn-action="text" class="stm-pquick-desc-cancel" onClick={() => setDescEditing(false)}>
                      取消
                    </button>
                    <button data-stn-intent="save" type="button" class="stm-pquick-desc-action" onClick={handleSaveDesc}>
                      保存微调
                    </button>
                  </div>
                ) : (
                  <div data-stn-part="tools" class="stm-pquick-desc-acts">
                    <ToolButton class="stm-pquick-desc-action"
                      onClick={() => {
                        closePersonaPopover();
                        openStarPortPersonaWeaver(curId || undefined, 'user');
                      }}
                    >
                      AI 编织
                    </ToolButton>
                    <ToolButton class="stm-pquick-desc-action" onClick={handleStartEditDesc}>
                      快捷微调
                    </ToolButton>
                  </div>
                )}
              </div>
              {descEditing ? (
                <textarea data-stn-part="field"
                  class="stm-pquick-desc-textarea"
                  rows={5}
                  value={descDraft}
                  placeholder="输入当前人设设定描述…"
                  onInput={(e) => setDescDraft((e.currentTarget as HTMLTextAreaElement).value)}
                />
              ) : (
                <div class={`stm-pquick-desc-body ${curDescText.trim() ? '' : 'is-empty'}`}>
                  {curDescText.trim() || '暂未填写人设设定，点右上角「快捷微调」即可补充'}
                </div>
              )}
            </div>
          </div>
        )}

        {/* 若当前人设存了衣柜状态快照，给出一行秒切胶囊；没存快照则完全不占空间 */}
        {snapshots.length > 0 && (
          <div class="stm-pquick-snaps">
            <span class="stm-pquick-snaps-k">状态</span>
            <div class="stm-pquick-snaps-track">
              {snapshots.map((sp) => {
                const on = curMeta?.activePresetId === sp.id;
                return (
                  <button
                    key={sp.id}
                    type="button"
                    class={`stm-pquick-snap ${on ? 'active' : ''}`}
                    disabled={Boolean(busyId)}
                    onClick={() => { void handleApplySnapshot(sp.id); }}
                  >
                    {sp.name}
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* 左侧精简筛选（全部 / 本卡 / 收藏）+ 右侧紧凑「分组 ⌄」下拉 */}
        {(cardBoundSet.size > 0 || hasFav || folders.length > 0) && (
          <div class="stm-pquick-filter-row">
            <div data-stn-part="segments" class="stm-pquick-filters" role="tablist">
              <button
                type="button"
                class={groupFilter === 'all' ? 'active' : ''}
                onClick={() => {
                  setGroupFilter('all');
                  setGroupMenuOpen(false);
                }}
              >
                全部 <small>{allIds.length}</small>
              </button>
              {cardBoundSet.size > 0 && (
                <button
                  type="button"
                  class={groupFilter === 'card' ? 'active' : ''}
                  onClick={() => {
                    setGroupFilter('card');
                    setGroupMenuOpen(false);
                  }}
                >
                  本卡 <small>{cardBoundSet.size}</small>
                </button>
              )}
              {hasFav && (
                <button
                  type="button"
                  class={groupFilter === 'fav' ? 'active' : ''}
                  onClick={() => {
                    setGroupFilter('fav');
                    setGroupMenuOpen(false);
                  }}
                >
                  收藏
                </button>
              )}
            </div>
            {folders.length > 0 && (
              <div ref={groupWrapRef} class="stm-pquick-grp-wrap">
                <button
                  type="button"
                  class={`stm-pquick-grp-btn ${selectedFolderName ? 'active' : ''}`}
                  aria-haspopup="menu"
                  aria-expanded={groupMenuOpen}
                  onClick={() => setGroupMenuOpen((v) => !v)}
                >
                  <span class="stm-pquick-grp-btn-label">{selectedFolderName || '分组'}</span>
                  <svg width="11" height="11" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                    <path d="M4 6l4 4 4-4" />
                  </svg>
                </button>
                {groupMenuOpen && (
                  <div data-stn-part="menu" class="stm-pquick-grp-menu" role="menu">
                    <button data-stn-part="menu-item"
                      type="button"
                      role="menuitem"
                      class={groupFilter === 'all' ? 'active' : ''}
                      onClick={() => {
                        setGroupFilter('all');
                        setGroupMenuOpen(false);
                      }}
                    >
                      <span>全部分组</span>
                      <small>{allIds.length}</small>
                    </button>
                    {folders.map((f) => (
                      <button data-stn-part="menu-item"
                        key={f.topCategory}
                        type="button"
                        role="menuitem"
                        class={groupFilter === `g:${f.topCategory}` ? 'active' : ''}
                        onClick={() => {
                          setGroupFilter(`g:${f.topCategory}`);
                          setGroupMenuOpen(false);
                        }}
                      >
                        <span>{f.topCategory}</span>
                        <small>{folderCounts.get(f.topCategory) ?? 0}</small>
                      </button>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>
        )}

        {/* 人设超过 6 个时显示紧凑搜索框 */}
        {allIds.length > 6 && (
          <SearchBox compact className="stm-pquick-search" placeholder="搜人设名称或分组…" value={q} onSearch={setQ} />
        )}

        {/* 纯净秒切列表：只显头像 + 名字 + 极简标记，点一下即换 */}
        <div data-stn-part="options" class="stm-pquick-list" role="listbox">
          {filteredIds.map((id) => {
            const active = id === curId;
            const boundHere = cardBoundSet.has(id);
            const subTitle = String(dedicated.get(id)?.title || personaTitle(id));
            return (
              <button data-stn-part="option"
                key={id}
                type="button"
                role="option"
                aria-selected={active}
                disabled={Boolean(busyId)}
                class={`stm-pquick-row ${active ? 'active' : ''}`}
                onClick={() => { void handlePickPersona(id); }}
              >
                <img class="stm-pquick-av" src={personaThumb(id)} alt="" loading="lazy" />
                <span class="stm-pquick-name">
                  <span>{displayName(id)}</span>
                  {subTitle && <small>{subTitle}</small>}
                </span>
                {boundHere && <span class="stm-pquick-tag">本卡</span>}
                <span class="stm-pquick-check">
                  {busyId === id ? <span class="stn-spin" /> : active ? <i class="fa-solid fa-check" aria-hidden="true" /> : null}
                </span>
              </button>
            );
          })}
          {!filteredIds.length && <div class="stm-pquick-empty">无匹配人设</div>}
        </div>

        {/* 底部轻量切换作用范围开关（有打开角色卡时才展示） */}
        {char && (
          <footer class="stm-pquick-foot">
            <span class="stm-pquick-foot-k">点选时</span>
            <div data-stn-part="segments" class="stm-pquick-scope-seg" role="group" aria-label="切换范围">
              {c.getCurrentChatId?.() && (
                <button type="button" aria-pressed={scopeMode === 'chat'} class={scopeMode === 'chat' ? 'active' : ''} onClick={() => setScopeMode('chat')} title="仅锁定在当前这一个聊天存档（推荐，一卡多线互不打架）">
                  锁本档
                </button>
              )}
              <button type="button" aria-pressed={scopeMode === 'switch'} class={scopeMode === 'switch' ? 'active' : ''} onClick={() => setScopeMode('switch')} title="仅临时切换，不改卡片绑定也不锁死存档">
                仅切换
              </button>
              <button type="button" aria-pressed={scopeMode === 'card'} class={scopeMode === 'card' ? 'active' : ''} onClick={() => setScopeMode('card')} title="记为当前角色卡的关联人设">
                绑本卡
              </button>
            </div>
          </footer>
        )}
      </section>
    </div>
  );
}
