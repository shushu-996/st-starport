/**
 * 星港 · AI 人设编织工作台（内嵌于「人设衣柜 › AI 编织」二级页）：
 * - 极简少按钮规范：顶部仅保留「模式切换 + 模型渠道下拉 + 历史记录抽屉」；
 * - 创作区采用单行按需展开芯片（模版块 / 形象看图 / 聊天推断 / 参考来源），主视觉聚焦 1 个要求框 + 1 个主生成按钮；
 * - 结果区仅露「写入人设 + 同步世界书 + ⋯ 更多」（自动适配桌面浮层与手机底部菜单），润色后原地切换为红绿逐句点选合并；
 * - 「按楼层自动更新与分支快照」及「自定义底层提示词模版」归入共用的「编织设置」，不改变创作模式。
 */
import { createPortal } from 'preact/compat';
import { useEffect, useMemo, useRef, useState } from 'preact/hooks';
import {
  assembleWeaverDiffBlocks,
  computeWeaverDiffBlocks,
  DEFAULT_WEAVER_PROMPTS,
  formatFilteredChatHistory,
  MAX_WEAVER_SNAPSHOTS_PER_CHAT,
  parseOpeningSceneOptions,
  parseYamlTemplateBlocks,
  WEAVER_PROMPT_LABELS,
  WEAVER_PROMPT_VARIABLES,
  type WeaverAutoSnapshot,
  type WeaverDiffBlock,
  type WeaverHistoryRecord,
  type WeaverPromptKey,
  type WeaverTargetMode,
} from '../../core/personaWeaver';
import { currentPersona, personaDesc, personaIds, personaImage, personaThumb, personaName, personaTitle } from '../../st/personas';
import { APP_NAME, askText, confirmText, currentCharacter, toast } from '../../st/st';
import { worldNames } from '../../tools/cards/cards';
import {
  abortWeaverGeneration,
  addWeaverOpeningToCharacter,
  addWeaverReferenceFiles,
  applyWeaverResultToPersona,
  clearWeaverHistory,
  confirmWeaverAutoUpdateModal,
  currentWeaverChatKey,
  deleteWeaverHistoryRecord,
  detectContextWorldBookNames,
  dismissWeaverAutoUpdateModal,
  ensurePersonaWeaverLoaded,
  executeWeaverGeneration,
  getWeaverConfig,
  getWeaverNextAutoFloorSummary,
  listWeaverChannelOptions,
  listWeaverPresetOptions,
  loadWeaverWorldBookEntries,
  readCurrentCharacterMaterial,
  readCurrentChatRawFloors,
  recordWeaverHistory,
  removeWeaverReferenceImage,
  rerollAutoConfirmActiveTab,
  resetCurrentChatAutoState,
  resetWeaverPromptToDefault,
  resetWeaverTemplateToDefault,
  restoreWeaverSnapshot,
  saveWeaverResultAsNewPersona,
  saveWeaverResultAsWardrobeSnapshot,
  scanCurrentChatXmlTags,
  setCurrentFloorAsWeaverAnchor,
  syncWeaverResultToWorldBook,
  triggerWeaverAutoUpdateNow,
  updateWeaverConfig,
  weaverAutoConfirmState,
  weaverBusy,
  weaverLastDebugPrompt,
  weaverRefImages,
  weaverTick,
  type WeaverWorldEntrySummary,
} from '../../tools/studio/personaWeaver';
import { Toggle } from '../common';
import { MoreMenu, type MoreItem } from '../Menu';
import { CompanionTakeoverBanner } from '../EmbeddedWorkbenches';
import { BottomSheetDrawer, CollapsibleSectionCard, ImeSearchInput } from './LibraryWorkbench';

type ContextDrawerTab = 'template' | 'vision' | 'chat' | 'sources' | null;

type WeaverOption = { value: string; label: string; note?: string };

/** 与图库共用搜索和抽屉。按 id 而不是名字选择，搜索始终覆盖整份列表。 */
function WeaverChoice({ title, value, options, onPick, kind }: {
  title: string;
  value: string;
  options: WeaverOption[];
  onPick: (next: string) => void;
  kind?: 'persona' | 'channel';
}) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [limit, setLimit] = useState(40);
  const trigger = useRef<HTMLButtonElement>(null);
  const list = useRef<HTMLDivElement>(null);
  const current = options.find(item => item.value === value);
  const persona = kind === 'persona';
  const close = () => {
    setOpen(false);
    trigger.current?.focus({ preventScroll: true });
  };
  const search = (next: string) => {
    setQuery(next);
    setLimit(40);
    if (list.current) list.current.scrollTop = 0;
  };
  const key = query.trim().toLowerCase();
  const matches = !open || !key ? options : options.filter(item =>
    [item.label, item.note, item.value].some(part => part?.toLowerCase().includes(key)));
  const renderItem = (item: WeaverOption) => <>
    {persona && <img loading="lazy" class="stm-pw-persona-av" src={personaThumb(item.value)} alt="" />}
    <span class="stm-pw-choice-copy">
      <span>{item.label}</span>
      {item.note && <small>{item.note}</small>}
    </span>
  </>;
  return <>
    <button type="button" ref={trigger} data-stn-part="field" class={`stm-pw-choice ${kind ? 'is-' + kind : ''}`}
      disabled={!options.length} aria-haspopup="dialog" aria-expanded={open}
      aria-label={`${title}：${current?.label ?? '未选择'}`} title={title}
      onClick={() => { search(''); setOpen(true); }}>
      {kind === 'channel' && <i class="fa-solid fa-microchip" aria-hidden="true" />}
      {current ? renderItem(current) : persona ? '暂无 User 人设' : title}
      {!!options.length && <i class="fa-solid fa-chevron-down" aria-hidden="true" />}
    </button>
    {open && <BottomSheetDrawer open title={title} onClose={close}>
      <div class="stm-pw-choices">
        {(persona || options.length > 6) && <ImeSearchInput value={query} onSearch={search}
          placeholder={persona ? '搜索人设名字或设定名称' : '搜索选项'} />}
        <div data-stn-part="options" class="stm-pw-options" ref={list} onScroll={e => {
          const el = e.currentTarget;
          if (limit < matches.length && el.scrollTop + el.clientHeight >= el.scrollHeight - 96) setLimit(limit + 40);
        }}>
          {matches.slice(0, limit).map(item => (
            <button type="button" key={item.value} data-stn-part="option" class="stm-pw-option"
              aria-pressed={item.value === value} onClick={() => { onPick(item.value); close(); }}>
              {renderItem(item)}
              {item.value === value && <i class="fa-solid fa-check" aria-hidden="true" />}
            </button>
          ))}
          {!matches.length && <p role="status">{persona ? '没找到这个人设，换个名字试试' : '没有匹配的选项'}</p>}
          {matches.length > limit && <button type="button" data-stn-part="option" class="stm-pw-option" onClick={() => setLimit(limit + 40)}>
            加载更多（{limit} / {matches.length}）
          </button>}
        </div>
      </div>
    </BottomSheetDrawer>}
  </>;
}

const floorChoices = [
  ...['10', '20', '30', '50'].map(value => ({ value, label: `最近 ${value} 楼` })),
  { value: 'all', label: '全部楼层' },
];

function WeaverDiffMergeEditor({
  blocks,
  onChangeBlocks,
}: {
  blocks: WeaverDiffBlock[];
  onChangeBlocks: (next: WeaverDiffBlock[]) => void;
}) {
  const diffCount = blocks.filter((b) => b.type === 'diff').length;

  const setSide = (idx: number, side: 'old' | 'new') => {
    const next = blocks.map((b, i) => (i === idx && b.type === 'diff' ? { ...b, active: side } : b));
    onChangeBlocks(next);
  };

  const setAllSide = (side: 'old' | 'new') => {
    onChangeBlocks(blocks.map((b) => (b.type === 'diff' ? { ...b, active: side } : b)));
  };

  return (
    <div class="stm-pw-diff-wrap">
      <div class="stm-pw-diff-bar">
        <span class="stm-pw-diff-badge">
          {diffCount > 0 ? `共 ${diffCount} 处变更 · 点击红/绿句切换去留` : '内容无差异'}
        </span>
        {diffCount > 0 && (
          <div class="stm-pw-diff-quick">
            <button type="button" data-stn-action="tool" class="stm-pw-link-btn" onClick={() => setAllSide('old')}>
              全留旧版
            </button>
            <button type="button" data-stn-action="tool" class="stm-pw-link-btn" onClick={() => setAllSide('new')}>
              全用新版
            </button>
          </div>
        )}
      </div>
      <div class="stm-pw-diff-box">
        {blocks.map((b, idx) => {
          if (b.type === 'equal') {
            return <span key={idx}>{b.value}</span>;
          }
          const keepOld = b.active === 'old';
          return (
            <span key={idx} class="stm-pw-diff-pair">
              {b.oldText && (
                <button
                  type="button"
                  class={`stm-pw-diff-old ${keepOld ? 'is-picked' : 'is-dropped'}`}
                  title="点击保留原句"
                  onClick={() => setSide(idx, 'old')}
                >
                  {b.oldText}
                </button>
              )}
              {b.newText && (
                <button
                  type="button"
                  class={`stm-pw-diff-new ${!keepOld ? 'is-picked' : 'is-dropped'}`}
                  title="点击采用新句"
                  onClick={() => setSide(idx, 'new')}
                >
                  {b.newText}
                </button>
              )}
            </span>
          );
        })}
      </div>
    </div>
  );
}

export function PersonaWeaverPage({
  initialPersonaId,
  initialMode,
}: {
  initialPersonaId?: string;
  initialMode?: WeaverTargetMode;
}) {
  void weaverTick.value;
  const cfg = getWeaverConfig();
  const busy = weaverBusy.value;
  const refImages = weaverRefImages.value;

  const [targetPersonaId, setTargetPersonaId] = useState<string>(() => initialPersonaId || currentPersona() || '');
  const [activeContextTab, setActiveContextTab] = useState<ContextDrawerTab>(null);
  const [editingTemplate, setEditingTemplate] = useState(false);
  const [templateDraft, setTemplateDraft] = useState('');
  const [templatePromptReq, setTemplatePromptReq] = useState('');

  const [refineInput, setRefineInput] = useState('');
  const [selectedQuote, setSelectedQuote] = useState('');
  const [diffBlocks, setDiffBlocks] = useState<WeaverDiffBlock[] | null>(null);
  const [lastRefineDirective, setLastRefineDirective] = useState('');

  const [greetingRefIdx, setGreetingRefIdx] = useState<number | null>(null);
  const [charMat, setCharMat] = useState<{
    charName: string;
    charAvatar: string;
    greetings: { index: number; label: string; content: string }[];
  }>({ charName: '', charAvatar: '', greetings: [] });

  const [expandedBook, setExpandedBook] = useState<string | null>(null);
  const [bookEntriesCache, setBookEntriesCache] = useState<Record<string, WeaverWorldEntrySummary[]>>({});
  const [addBookPick, setAddBookPick] = useState('');
  const [scannedTags, setScannedTags] = useState<{ tag: string; count: number }[]>([]);
  const [customTagInput, setCustomTagInput] = useState('');

  // 开场白轮播状态
  const [slideIdx, setSlideIdx] = useState(0);
  const [openingRefineOpen, setOpeningRefineOpen] = useState(false);
  const [openingRefineText, setOpeningRefineText] = useState('');

  // 历史记录与高级区状态
  // 设置只是本页的视图，不写进引擎的三种创作模式，返回时保留编辑中的草稿与逐句对比。
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [historyOpen, setHistoryOpen] = useState(false);
  const [historyFilter, setHistoryFilter] = useState<'all' | 'user_persona' | 'npc_persona' | 'opening'>('all');
  const [promptEditKey, setPromptEditKey] = useState<WeaverPromptKey>('personaGen');
  const [showDebugPreview, setShowDebugPreview] = useState(false);
  const [viewingSnapshot, setViewingSnapshot] = useState<WeaverAutoSnapshot | null>(null);

  const fileInputRef = useRef<HTMLInputElement>(null);
  const snapImportRef = useRef<HTMLInputElement>(null);
  const promptAreaRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    void ensurePersonaWeaverLoaded();
    void readCurrentCharacterMaterial().then((m) => {
      setCharMat({ charName: m.charName, charAvatar: m.charAvatar, greetings: m.greetings });
    });
  }, []);

  useEffect(() => {
    if (initialPersonaId) {
      setSettingsOpen(false);
      setTargetPersonaId(initialPersonaId);
    }
  }, [initialPersonaId]);

  useEffect(() => {
    if (initialMode) setSettingsOpen(false);
    if (initialMode && initialMode !== cfg.mode) {
      updateWeaverConfig((prev) => ({ ...prev, mode: initialMode }));
    }
  }, [initialMode]);

  const mode = cfg.mode;
  const selectedTab = settingsOpen ? 'settings' : mode;
  const isNpc = mode === 'npc';
  const isOpening = mode === 'opening';
  const draft = isNpc ? cfg.npcDraft : cfg.userDraft;
  const allPersonas = personaIds();
  const activePersona = currentPersona();
  const personaOptions = allPersonas.map(value => ({
    value, label: personaName(value),
    note: [personaTitle(value), value === activePersona ? '当前使用' : ''].filter(Boolean).join(' · '),
  }));
  const effectivePersonaId =
    targetPersonaId && allPersonas.includes(targetPersonaId)
      ? targetPersonaId
      : (currentPersona() || allPersonas[0] || '');

  const templateChips = useMemo(() => parseYamlTemplateBlocks(draft.template), [draft.template]);
  const channels = listWeaverChannelOptions();
  const presets = useMemo(() => listWeaverPresetOptions(), []);
  const activeBooks = useMemo(() => detectContextWorldBookNames(cfg.extraWorldBooks), [cfg.extraWorldBooks]);
  const allWorldBooks = useMemo(() => worldNames(), []);

  const modeRefImages = useMemo(
    () => refImages.filter((img) => img.tags.includes(isNpc ? 'npc' : 'user')),
    [refImages, isNpc],
  );
  const activeRefCount =
    (!isNpc && cfg.useCurrentAvatarRef && effectivePersonaId ? 1 : 0) +
    modeRefImages.filter((img) => cfg.selectedRefImageIds.includes(img.id)).length;

  const chatPreview = useMemo(() => {
    if (!cfg.chatFilter.enabled) return { floorCount: 0, tokenEstimate: 0, text: '' };
    return formatFilteredChatHistory(readCurrentChatRawFloors(), cfg.chatFilter);
  }, [
    cfg.chatFilter.enabled,
    cfg.chatFilter.preset,
    cfg.chatFilter.floorFrom,
    cfg.chatFilter.floorTo,
    cfg.chatFilter.includeTags,
    cfg.chatFilter.excludeTags,
    weaverTick.value,
  ]);

  const setMode = (next: WeaverTargetMode) => {
    setSettingsOpen(false);
    if (next === mode) return;
    setDiffBlocks(null);
    setEditingTemplate(false);
    updateWeaverConfig((prev) => ({ ...prev, mode: next }));
  };

  const setDraftField = (patch: Partial<typeof draft>) => {
    updateWeaverConfig((prev) =>
      isNpc
        ? { ...prev, npcDraft: { ...prev.npcDraft, ...patch } }
        : { ...prev, userDraft: { ...prev.userDraft, ...patch } },
    );
  };

  const toggleContextDrawer = (tab: Exclude<ContextDrawerTab, null>) => {
    setActiveContextTab((cur) => (cur === tab ? null : tab));
  };

  const handleInsertChip = (snippet: string) => {
    const cur = draft.request.trimEnd();
    const next = cur ? `${cur}\n\n${snippet}` : snippet;
    setDraftField({ request: next });
  };

  const handleLoadPersonaIntoEditor = (pid: string) => {
    if (!pid) return;
    const text = personaDesc(pid);
    if (!text.trim()) {
      toast('info', `「${personaName(pid)}」目前还是空白设定，可直接在上方写要求生成。`);
      return;
    }
    setDiffBlocks(null);
    updateWeaverConfig((prev) => ({
      ...prev,
      mode: 'user',
      userDraft: { ...prev.userDraft, result: text },
    }));
    toast('success', `已载入「${personaName(pid)}」的现有设定，可在下方直接润色或改写`);
  };

  const handlePrimaryGenerate = async () => {
    if (busy) {
      abortWeaverGeneration();
      return;
    }
    if (!draft.request.trim() && !cfg.chatFilter.enabled) {
      toast('info', '请先写一句人设想法（或点击「模版块」挑几项，也可开启「聊天推断」直接提炼）');
      return;
    }
    setDiffBlocks(null);
    try {
      const out = await executeWeaverGeneration({
        op: 'persona_gen',
        targetMode: isNpc ? 'npc' : 'user',
        targetPersonaAvatarId: effectivePersonaId,
        requestText: draft.request,
        currentText: draft.result,
        greetingIndex: greetingRefIdx,
      });
      setDraftField({ result: out });
      recordWeaverHistory({
        request: draft.request || '[聊天记录推断]',
        resultText: out,
        genType: isNpc ? 'npc_persona' : 'user_persona',
      });
      toast('success', `${isNpc ? 'NPC' : 'User'} 设定已生成`, APP_NAME);
    } catch (err) {
      if ((err as { name?: string })?.name === 'AbortError') {
        toast('info', '已停止生成');
        return;
      }
      toast('error', `生成失败：${(err as Error).message}`, APP_NAME);
    }
  };

  const handlePolishResult = async (directiveOverride?: string) => {
    const directive = (directiveOverride ?? refineInput).trim();
    if (!draft.result.trim()) return;
    if (!directive && !cfg.chatFilter.enabled) {
      toast('info', '请输入润色修改意见（或开启「聊天推断」留空自动根据新剧情更新）');
      return;
    }
    const oldSnap = draft.result;
    setLastRefineDirective(directive);
    try {
      const nextText = await executeWeaverGeneration({
        op: 'persona_refine',
        targetMode: isNpc ? 'npc' : 'user',
        targetPersonaAvatarId: effectivePersonaId,
        requestText: directive,
        currentText: oldSnap,
        greetingIndex: greetingRefIdx,
      });
      const blocks = computeWeaverDiffBlocks(oldSnap, nextText);
      const hasDiff = blocks.some((b) => b.type === 'diff');
      if (!hasDiff) {
        toast('info', '模型返回的文本与原设定一致，未产生差异');
        return;
      }
      setDiffBlocks(blocks);
      setRefineInput('');
      setSelectedQuote('');
    } catch (err) {
      if ((err as { name?: string })?.name === 'AbortError') return;
      toast('error', `润色失败：${(err as Error).message}`, APP_NAME);
    }
  };

  const handleConfirmDiffMerge = () => {
    if (!diffBlocks) return;
    const merged = assembleWeaverDiffBlocks(diffBlocks);
    setDraftField({ result: merged });
    setDiffBlocks(null);
    recordWeaverHistory({
      request: lastRefineDirective || '[润色合并]',
      resultText: merged,
      genType: isNpc ? 'npc_persona' : 'user_persona',
    });
    toast('success', '已合并修改结果');
  };

  const handleGenerateSchemaTemplate = async () => {
    if (busy) return;
    try {
      const isRefine = Boolean(templatePromptReq.trim() && templateDraft.trim());
      const generated = await executeWeaverGeneration({
        op: isRefine ? 'template_refine' : 'template_gen',
        targetMode: isNpc ? 'npc' : 'user',
        targetPersonaAvatarId: effectivePersonaId,
        requestText: templatePromptReq,
        currentText: templateDraft,
        greetingIndex: greetingRefIdx,
      });
      if (generated.trim()) {
        setTemplateDraft(generated.trim());
        toast('success', '已按当前世界观生成专属模版，确认后点「保存模版」即可生效');
      }
    } catch (err) {
      if ((err as { name?: string })?.name === 'AbortError') return;
      toast('error', `模版生成失败：${(err as Error).message}`, APP_NAME);
    }
  };

  const handleGenerateOpenings = async () => {
    if (busy) {
      abortWeaverGeneration();
      return;
    }
    try {
      const raw = await executeWeaverGeneration({
        op: 'opening_gen',
        targetMode: 'user',
        targetPersonaAvatarId: effectivePersonaId,
        requestText: cfg.openingRequest,
        greetingIndex: null,
      });
      const slides = parseOpeningSceneOptions(raw);
      updateWeaverConfig((prev) => ({ ...prev, openingSlides: slides }));
      setSlideIdx(0);
      setOpeningRefineOpen(false);
      recordWeaverHistory({
        request: cfg.openingRequest || '[自由生成 4 版开场白]',
        resultText: raw,
        genType: 'opening',
        openingSlides: slides,
      });
      toast('success', `已生成 ${slides.length} 版定制开场白`, APP_NAME);
    } catch (err) {
      if ((err as { name?: string })?.name === 'AbortError') return;
      toast('error', `开场白生成失败：${(err as Error).message}`, APP_NAME);
    }
  };

  const handleRefineSingleOpening = async () => {
    const slides = cfg.openingSlides;
    const curSlide = slides[slideIdx] ?? '';
    if (!curSlide.trim() || !openingRefineText.trim()) return;
    try {
      const refined = await executeWeaverGeneration({
        op: 'opening_refine',
        targetMode: 'user',
        targetPersonaAvatarId: effectivePersonaId,
        requestText: openingRefineText,
        currentText: curSlide,
        greetingIndex: null,
      });
      const clean = refined.replace(/^```[a-z]*\n?/i, '').replace(/\n?```$/, '').trim();
      if (clean) {
        const nextSlides = slides.map((s, i) => (i === slideIdx ? clean : s));
        updateWeaverConfig((prev) => ({ ...prev, openingSlides: nextSlides }));
        setOpeningRefineText('');
        setOpeningRefineOpen(false);
        toast('success', `开场白选项 #${slideIdx + 1} 已润色更新`);
      }
    } catch (err) {
      if ((err as { name?: string })?.name === 'AbortError') return;
      toast('error', `润色失败：${(err as Error).message}`, APP_NAME);
    }
  };

  const handleToggleWorldEntry = (book: string, uid: string, allUids: string[]) => {
    const charKey = charMat.charAvatar || '__global__';
    updateWeaverConfig((prev) => {
      const curBookSel = prev.wiSelections[charKey]?.[book] ?? allUids;
      const set = new Set(curBookSel);
      if (set.has(uid)) set.delete(uid);
      else set.add(uid);
      return {
        ...prev,
        wiSelections: {
          ...prev.wiSelections,
          [charKey]: {
            ...(prev.wiSelections[charKey] ?? {}),
            [book]: [...set],
          },
        },
      };
    });
  };

  const openBookChecklist = async (book: string) => {
    if (expandedBook === book) {
      setExpandedBook(null);
      return;
    }
    setExpandedBook(book);
    if (!bookEntriesCache[book]) {
      const list = await loadWeaverWorldBookEntries(book);
      setBookEntriesCache((prev) => ({ ...prev, [book]: list }));
    }
  };

  const resultOverflowItems = useMemo<MoreItem[]>(() => {
    const items: MoreItem[] = [];
    if (!isNpc) {
      items.push({
        icon: 'fa-user-plus',
        intent: 'save', text: '另存为新人设',
        onClick: () => {
          void (async () => {
            const defName = charMat.charName ? `${personaName(effectivePersonaId) || '旅人'}·${charMat.charName}` : '新人设';
            const name = await askText('输入新 User 人设的名字', defName, '创建并启用');
            if (name?.trim()) {
              const nid = await saveWeaverResultAsNewPersona(name, draft.result, true);
              if (nid) setTargetPersonaId(nid);
            }
          })();
        },
      });
      if (effectivePersonaId) {
        items.push({
          icon: 'fa-camera-retro',
          intent: 'save', text: `存为「${personaName(effectivePersonaId)}」衣柜状态快照`,
          onClick: () => {
            void (async () => {
              const defSnap = charMat.charName ? `${charMat.charName}线` : 'AI 编织态';
              const snapName = await askText('给衣柜状态快照起个名字（如：日常态 / 觉醒后）', defSnap, '保存快照');
              if (snapName?.trim()) {
                saveWeaverResultAsWardrobeSnapshot(effectivePersonaId, snapName, draft.result, true);
              }
            })();
          },
        });
      }
      items.push({
        icon: 'fa-copy',
        intent: 'copy' as const, text: '复制设定全文',
        onClick: () => {
          void navigator.clipboard?.writeText(draft.result).then(() => toast('success', '已复制到剪贴板'));
        },
      });
    }
    items.push(
      {
        icon: 'fa-clock-rotate-left',
        text: '手动存一份到历史记录',
        onClick: () => {
          recordWeaverHistory({
            request: draft.request || '手动归档',
            resultText: draft.result,
            genType: isNpc ? 'npc_persona' : 'user_persona',
          });
          toast('success', '已存入历史记录');
        },
      },
      {
        icon: 'fa-eraser',
        text: '清空当前结果',
        danger: true,
        onClick: () => {
          void (async () => {
            if (await confirmText('清空当前生成结果？', '历史记录中已保存的版本不会受影响。', '清空')) {
              setDiffBlocks(null);
              setDraftField({ result: '' });
            }
          })();
        },
      },
    );
    return items;
  }, [isNpc, effectivePersonaId, charMat.charName, draft.result, draft.request]);

  const autoSummary = getWeaverNextAutoFloorSummary();
  const autoHeaderSummary = cfg.autoUpdate.enabled
    ? `已开启 · 每 ${cfg.autoUpdate.interval}+${cfg.autoUpdate.delay} 楼${autoSummary.nextFloor !== null ? ` · 下次 #${autoSummary.nextFloor} 楼` : ' · 待设锚点'}${autoSummary.snapshotCount > 0 ? ` · ${autoSummary.snapshotCount} 个快照` : ''}`
    : '可按聊天楼层更新 User 和 NPC，保留旧版本';

  const curChatKey = currentWeaverChatKey();
  const curChatSnapshots = cfg.autoUpdate.chatStates[curChatKey]?.snapshots ?? [];

  const filteredHistory = useMemo(() => {
    if (historyFilter === 'all') return cfg.history;
    return cfg.history.filter((h) => h.genType === historyFilter);
  }, [cfg.history, historyFilter]);

  const currentPromptVal = cfg.prompts[promptEditKey] ?? DEFAULT_WEAVER_PROMPTS[promptEditKey];
  const isPromptCustomized = Boolean(cfg.prompts[promptEditKey]?.trim());

  const sourcesSummaryLabel = useMemo(() => {
    const parts: string[] = [];
    if (charMat.charName) parts.push(charMat.charName);
    if (activeBooks.length > 0) parts.push(`${activeBooks.length}本世界书`);
    if (cfg.presetStrategy === 'pure') parts.push('纯净模式');
    else if (cfg.presetStrategy !== 'current') parts.push(cfg.presetStrategy);
    return parts.join(' · ') || '预设与世界书';
  }, [charMat.charName, activeBooks.length, cfg.presetStrategy]);

  const contextHeading = activeContextTab && (
    <div class="stm-pw-row-between">
      <strong>{{ template: '模版块', vision: '形象看图', chat: '聊天推断', sources: '参考来源' }[activeContextTab]}</strong>
      <button data-stn-part="icon" type="button" class="stm-icon-32" aria-label="收起参考项" onClick={() => setActiveContextTab(null)}>
        <i class="fa-solid fa-xmark" aria-hidden="true" />
      </button>
    </div>
  );

  return (
    <div class="stm-pw-root">
      <CompanionTakeoverBanner />

      {/* 三个创作模式和一个共用设置页；模型渠道和记录只在创作时显示 */}
      <div class="stm-pw-topbar">
        <div data-stn-part="segments" class="stm-pw-mode-seg" role="tablist" aria-label="编织类型">
          <button
            type="button"
            role="tab"
            aria-label="User 设定"
            aria-selected={selectedTab === 'user'}
            class={selectedTab === 'user' ? 'active' : ''}
            onClick={() => setMode('user')}
          >
            User<span class="stm-pw-mode-suffix"> 设定</span>
          </button>
          <button
            type="button"
            role="tab"
            aria-label="NPC 设定"
            aria-selected={selectedTab === 'npc'}
            class={selectedTab === 'npc' ? 'active' : ''}
            onClick={() => setMode('npc')}
          >
            NPC<span class="stm-pw-mode-suffix"> 设定</span>
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={selectedTab === 'opening'}
            class={selectedTab === 'opening' ? 'active' : ''}
            onClick={() => setMode('opening')}
          >
            定制开场白
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={settingsOpen}
            class={`stm-pw-settings-trigger${settingsOpen ? ' active' : ''}`}
            onClick={() => setSettingsOpen(true)}
          >
            编织设置
          </button>
        </div>

        {!settingsOpen && (
          <div data-stn-part="card" class="stm-pw-topbar-right stm-flat-card stm-pw-channel-card">
            <WeaverChoice title="生成使用的模型渠道" kind="channel" value={cfg.channelId}
              options={channels.map(ch => ({ value: ch.id, label: ch.shortLabel }))}
              onPick={channelId => updateWeaverConfig(prev => ({ ...prev, channelId }))} />

            <button
              type="button"
              class="stn-btn stn-btn-small stm-pw-hist-trigger"
              onClick={() => setHistoryOpen(true)}
              title="查看历史生成记录并一键回填"
            >
              <i class="fa-solid fa-clock-rotate-left" aria-hidden="true" />
              <span>记录</span>
              {cfg.history.length > 0 && <small>{cfg.history.length}</small>}
            </button>
          </div>
        )}
      </div>

      {/* ==================== 模式 A / B：User 设定 & NPC 设定 ==================== */}
      {settingsOpen ? null : !isOpening ? (
        <section data-stn-part="card" class="stm-flat-card stm-pw-main-card">
          {/* User 模式下：紧凑目标人设选择 + 一键读入现有设定 */}
          {!isNpc ? (
            <div class="stm-pw-persona-bar">
              <div class="stm-pw-persona-pick">
                <WeaverChoice title="选择人设" kind="persona" value={effectivePersonaId}
                  options={personaOptions} onPick={setTargetPersonaId} />
              </div>
              {effectivePersonaId && (
                <button
                  type="button"
                  data-stn-action="tool" class="stm-pw-link-btn"
                  onClick={() => handleLoadPersonaIntoEditor(effectivePersonaId)}
                >
                  读入现有设定
                </button>
              )}
            </div>
          ) : (
            <div class="stm-pw-npc-hint">
              结合当前角色卡「{charMat.charName || '未开卡'}」与主角人设生成配角设定；多个人物会自动用 <code>---</code> 分隔并提取全部世界书触发词。
            </div>
          )}

          {/* 单行按需展开芯片条：模版块 / 形象看图 / 聊天推断 / 参考来源 */}
          <div data-stn-part="tools" class="stm-pw-chip-strip" role="toolbar" aria-label="生成参考项">
            <button
              type="button"
              data-stn-action="choice" class={`stm-pw-ctx-chip ${activeContextTab === 'template' ? 'is-open' : ''}`}
              title={`模版块 · ${templateChips.length} 项`}
              aria-expanded={activeContextTab === 'template'}
              onClick={() => toggleContextDrawer('template')}
            >
              <svg width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75"
                stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 3h7v7H3z M14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z" /></svg>
              <span>模版块</span>
            </button>

            <button
              type="button"
              data-stn-action="choice" class={`stm-pw-ctx-chip ${activeRefCount > 0 ? 'is-active' : ''} ${activeContextTab === 'vision' ? 'is-open' : ''}`}
              title={`形象看图 · ${activeRefCount} 张`}
              aria-expanded={activeContextTab === 'vision'}
              onClick={() => toggleContextDrawer('vision')}
            >
              <svg width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75"
                stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 4h18v16H3zM3 16l5-5 5 5 4-4 4 4 M16 8a1 1 0 1 0 0 .1" /></svg>
              <span>形象看图</span>
            </button>

            <button
              type="button"
              data-stn-action="choice" class={`stm-pw-ctx-chip ${cfg.chatFilter.enabled ? 'is-active' : ''} ${activeContextTab === 'chat' ? 'is-open' : ''}`}
              title={`聊天推断 · ${cfg.chatFilter.enabled ? cfg.chatFilter.preset === 'all' ? '全部' : cfg.chatFilter.preset === 'custom' ? '指定层' : cfg.chatFilter.preset + ' 楼' : '关闭'}`}
              aria-expanded={activeContextTab === 'chat'}
              onClick={() => toggleContextDrawer('chat')}
            >
              <svg width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75"
                stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 16a4 4 0 0 1-4 3H9l-6 3 1-6Q-1 3 12 3Q24 3 20 16zM8 9h8M8 13h5" /></svg>
              <span>聊天推断</span>
            </button>

            <button
              type="button"
              data-stn-action="choice" class={`stm-pw-ctx-chip ${activeContextTab === 'sources' ? 'is-open' : ''}`}
              title={sourcesSummaryLabel}
              aria-expanded={activeContextTab === 'sources'}
              onClick={() => toggleContextDrawer('sources')}
            >
              <svg width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75"
                stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 6Q8 3 2 4v15q6-1 10 2 4-3 10-2V4q-6-1-10 2v15" /></svg>
              <span>参考来源</span>
            </button>
          </div>

          {/* 展开面板 1：YAML 模版块 & AI 定制世界观模版 */}
          {activeContextTab === 'template' && (
            <div data-stn-part="subsection" class="stm-pw-drawer-panel">
              {contextHeading}
              <div class="stm-pw-drawer-head">
                <small class="stn-muted">
                  {editingTemplate ? '直接修改 YAML 字段骨架，或让 AI 按当前世界观定制字段' : '点击任意模块即可插入下方输入框按需填写（不必全填）'}
                </small>
                <div class="stm-pw-drawer-acts">
                  {isNpc && !editingTemplate && (
                    <button
                      type="button"
                      data-stn-action="tool" class="stm-pw-link-btn"
                      onClick={() => {
                        updateWeaverConfig((prev) => ({
                          ...prev,
                          npcDraft: { ...prev.npcDraft, template: prev.userDraft.template },
                        }));
                        toast('success', '已套用 User 模版结构');
                      }}
                    >
                      套用 User 模版
                    </button>
                  )}
                  <button
                    type="button"
                    data-stn-action="tool" class="stm-pw-link-btn"
                    onClick={() => {
                      if (!editingTemplate) setTemplateDraft(draft.template);
                      setEditingTemplate((v) => !v);
                    }}
                  >
                    {editingTemplate ? '返回胶囊视图' : '编辑 / AI 定制模版'}
                  </button>
                </div>
              </div>

              {!editingTemplate ? (
                <div class="stm-pw-tpl-chips">
                  {templateChips.map((chip) => (
                    <button
                      key={chip.key}
                      type="button"
                      data-stn-action="tool" class="stm-pw-tpl-pill"
                      onClick={() => handleInsertChip(chip.snippet)}
                    >
                      + {chip.key}
                    </button>
                  ))}
                </div>
              ) : (
                <div class="stm-pw-tpl-editor">
                  <div class="stm-pw-inline-bar">
                    <input
                      type="text"
                      class="text_pole"
                      placeholder="选填世界观要求（如：修仙灵根境界 / ABO信息素 / 赛博义体），留空自动读本卡世界书…"
                      value={templatePromptReq}
                      onInput={(e) => setTemplatePromptReq((e.currentTarget as HTMLInputElement).value)}
                    />
                    <button
                      type="button"
                      class="stn-btn stn-btn-small"
                      disabled={busy}
                      onClick={() => { void handleGenerateSchemaTemplate(); }}
                    >
                      {busy ? '生成中…' : 'AI 生成模版'}
                    </button>
                  </div>
                  <textarea
                    class="text_pole stm-pw-mono-area"
                    rows={8}
                    value={templateDraft}
                    onInput={(e) => setTemplateDraft((e.currentTarget as HTMLTextAreaElement).value)}
                  />
                  <div class="stm-pw-tpl-foot">
                    <button data-stn-intent="reset"
                      type="button"
                      class="stm-pw-link-btn"
                      onClick={() => {
                        resetWeaverTemplateToDefault(isNpc ? 'npc' : 'user');
                        setEditingTemplate(false);
                        toast('success', '已恢复默认模版');
                      }}
                    >
                      恢复默认模版
                    </button>
                    <button data-stn-intent="save"
                      type="button"
                      class="stn-btn stn-btn-primary stn-btn-small"
                      onClick={() => {
                        setDraftField({ template: templateDraft });
                        recordWeaverHistory({
                          request: templatePromptReq || '保存模版',
                          resultText: templateDraft,
                          genType: isNpc ? 'npc_template' : 'user_template',
                        });
                        setEditingTemplate(false);
                        toast('success', '模版已保存');
                      }}
                    >
                      保存模版
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* 展开面板 2：多模态形象看图参考 */}
          {activeContextTab === 'vision' && (
            <div data-stn-part="subsection" class="stm-pw-drawer-panel">
              {contextHeading}
              <div class="stm-pw-drawer-head">
                <small class="stn-muted">点选参考图后，多模态模型会直接看图提炼发型、瞳色与穿搭写进外貌栏</small>
                <button data-stn-intent="upload"
                  type="button"
                  class="stm-pw-link-btn"
                  onClick={() => fileInputRef.current?.click()}
                >
                  + 上传参考图
                </button>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  multiple
                  style={{ display: 'none' }}
                  onChange={(e) => {
                    const files = (e.currentTarget as HTMLInputElement).files;
                    if (files?.length) {
                      void addWeaverReferenceFiles(files, isNpc ? 'npc' : 'user').then((n) => {
                        if (n > 0) toast('success', `已添加 ${n} 张参考图`);
                      });
                    }
                    (e.currentTarget as HTMLInputElement).value = '';
                  }}
                />
              </div>
              <div class="stm-pw-vision-grid">
                {!isNpc && effectivePersonaId && (
                  <button
                    type="button"
                    data-stn-part="option" aria-pressed={cfg.useCurrentAvatarRef} class={`stm-pw-vision-item ${cfg.useCurrentAvatarRef ? 'is-selected' : ''}`}
                    onClick={() =>
                      updateWeaverConfig((prev) => ({ ...prev, useCurrentAvatarRef: !prev.useCurrentAvatarRef }))
                    }
                  >
                    <img data-stn-part="artwork" src={personaImage(effectivePersonaId)} alt="" />
                    <span>人设头像</span>
                  </button>
                )}
                {modeRefImages.map((img) => {
                  const sel = cfg.selectedRefImageIds.includes(img.id);
                  return (
                    <div key={img.id} data-stn-part="option" data-selected={sel} class={`stm-pw-vision-item ${sel ? 'is-selected' : ''}`}>
                      <button
                        type="button"
                        data-stn-frame="none" aria-pressed={sel} class="stm-pw-vision-pick"
                        onClick={() =>
                          updateWeaverConfig((prev) => ({
                            ...prev,
                            selectedRefImageIds: sel
                              ? prev.selectedRefImageIds.filter((x) => x !== img.id)
                              : [...prev.selectedRefImageIds, img.id],
                          }))
                        }
                      >
                        <img data-stn-part="artwork" src={img.dataUrl} alt={img.name} />
                        <span>{img.name}</span>
                      </button>
                      <button data-stn-intent="remove" data-stn-part="icon"
                        type="button"
                        class="stm-pw-vision-del"
                        aria-label={`删除参考图 ${img.name}`}
                        onClick={() => { void removeWeaverReferenceImage(img.id); }}
                      >
                        ×
                      </button>
                    </div>
                  );
                })}
                {isNpc && modeRefImages.length === 0 && (
                  <small class="stn-muted">暂无 NPC 参考图，点右上角「+ 上传参考图」即可看图写外貌。</small>
                )}
              </div>
            </div>
          )}

          {/* 展开面板 3：聊天记录注入与标签过滤 */}
          {activeContextTab === 'chat' && (
            <div data-stn-part="subsection" class="stm-pw-drawer-panel">
              {contextHeading}
              <div class="stm-pw-row-between">
                <div>
                  <b class="stm-pw-sub-label">从当前聊天记录推断 / 更新性格与关系</b>
                  <small class="stn-muted">
                    {cfg.chatFilter.enabled
                      ? `已抓取 ${chatPreview.floorCount} 条有效发言 · 约 ${chatPreview.tokenEstimate} Token`
                      : '开启后将根据对话中的真实言行提炼设定，不凭空编造'}
                  </small>
                </div>
                <Toggle
                  checked={cfg.chatFilter.enabled}
                  onChange={(v) =>
                    updateWeaverConfig((prev) => ({
                      ...prev,
                      chatFilter: { ...prev.chatFilter, enabled: v },
                    }))
                  }
                  title="启用聊天记录注入"
                />
              </div>

              {cfg.chatFilter.enabled && (
                <div class="stm-pw-chat-opts">
                  <div class="stm-pw-inline-bar">
                    <WeaverChoice title="参考聊天范围" value={cfg.chatFilter.preset}
                      options={[...floorChoices, { value: 'custom', label: '自定义起止楼层' }]}
                      onPick={preset => updateWeaverConfig(prev => ({
                        ...prev, chatFilter: { ...prev.chatFilter, preset: preset as typeof cfg.chatFilter.preset },
                      }))} />
                    {cfg.chatFilter.preset === 'custom' && (
                      <div class="stm-pw-range-inputs">
                        <input
                          type="number"
                          class="text_pole"
                          placeholder="起始楼"
                          value={cfg.chatFilter.floorFrom}
                          onInput={(e) => {
                            const v = (e.currentTarget as HTMLInputElement).value;
                            updateWeaverConfig((prev) => ({
                              ...prev,
                              chatFilter: { ...prev.chatFilter, floorFrom: v },
                            }));
                          }}
                        />
                        <span>—</span>
                        <input
                          type="number"
                          class="text_pole"
                          placeholder="结束楼"
                          value={cfg.chatFilter.floorTo}
                          onInput={(e) => {
                            const v = (e.currentTarget as HTMLInputElement).value;
                            updateWeaverConfig((prev) => ({
                              ...prev,
                              chatFilter: { ...prev.chatFilter, floorTo: v },
                            }));
                          }}
                        />
                      </div>
                    )}
                    <button
                      type="button"
                      data-stn-action="tool" class="stm-pw-link-btn"
                      onClick={() => {
                        const found = scanCurrentChatXmlTags(30);
                        setScannedTags(found);
                        if (!found.length) toast('info', '最近 30 楼未检测到 XML 标签块');
                      }}
                    >
                      扫描过滤标签
                    </button>
                  </div>

                  {(scannedTags.length > 0 ||
                    cfg.chatFilter.excludeTags.length > 0 ||
                    cfg.chatFilter.includeTags.length > 0) && (
                    <div class="stm-pw-tag-filter-box">
                      <small class="stn-muted">
                        点击标签切换：不限 → <span class="is-exc">排除（如状态栏/思维链）</span> → <span class="is-inc">仅保留（如正文标签）</span>
                      </small>
                      <div class="stm-pw-tpl-chips">
                        {[
                          ...new Set([
                            ...scannedTags.map((s) => s.tag),
                            ...cfg.chatFilter.excludeTags,
                            ...cfg.chatFilter.includeTags,
                          ]),
                        ].map((tag) => {
                          const isExc = cfg.chatFilter.excludeTags.includes(tag);
                          const isInc = cfg.chatFilter.includeTags.includes(tag);
                          return (
                            <button
                              key={tag}
                              type="button"
                              data-stn-action="choice" aria-pressed={isExc ? "mixed" : isInc} class={`stm-pw-tag-chip ${isExc ? 'is-exc' : isInc ? 'is-inc' : ''}`}
                              onClick={() =>
                                updateWeaverConfig((prev) => {
                                  const exc = new Set(prev.chatFilter.excludeTags);
                                  const inc = new Set(prev.chatFilter.includeTags);
                                  if (!isExc && !isInc) {
                                    exc.add(tag);
                                  } else if (isExc) {
                                    exc.delete(tag);
                                    inc.add(tag);
                                  } else {
                                    inc.delete(tag);
                                  }
                                  return {
                                    ...prev,
                                    chatFilter: {
                                      ...prev.chatFilter,
                                      excludeTags: [...exc],
                                      includeTags: [...inc],
                                    },
                                  };
                                })
                              }
                            >
                              &lt;{tag}&gt; {isExc ? '· 排除' : isInc ? '· 仅留' : ''}
                            </button>
                          );
                        })}
                        <input
                          type="text"
                          class="text_pole stm-pw-tag-mini-input"
                          placeholder="+ 手输标签回车"
                          value={customTagInput}
                          onInput={(e) => setCustomTagInput((e.currentTarget as HTMLInputElement).value)}
                          onKeyDown={(e) => {
                            if (e.key === 'Enter') {
                              const t = customTagInput.trim().replace(/^<|>$/g, '');
                              if (t) {
                                updateWeaverConfig((prev) => ({
                                  ...prev,
                                  chatFilter: {
                                    ...prev.chatFilter,
                                    excludeTags: [...new Set([...prev.chatFilter.excludeTags, t])],
                                  },
                                }));
                                setCustomTagInput('');
                              }
                            }
                          }}
                        />
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>
          )}

          {/* 展开面板 4：预设策略、参考开场白与世界书条目勾选 */}
          {activeContextTab === 'sources' && (
            <div data-stn-part="subsection" class="stm-pw-drawer-panel">
              {contextHeading}
              <div class="stm-pw-sources-grid">
                <label class="stn-field">
                  <span class="stn-field-label">提示词预设策略</span>
                  <WeaverChoice title="选择预设" value={cfg.presetStrategy} options={presets}
                    onPick={presetStrategy => updateWeaverConfig(prev => ({ ...prev, presetStrategy }))} />
                </label>

                <label class="stn-field">
                  <span class="stn-field-label">参考角色开场白</span>
                  <WeaverChoice title="参考角色开场白" value={greetingRefIdx === null ? 'auto' : String(greetingRefIdx)}
                    options={[
                      { value: 'auto', label: '自动跟随当前聊天第 0 楼开场白' },
                      { value: '-1', label: '不参考开场白' },
                      ...charMat.greetings.map(g => ({ value: String(g.index), label: g.label })),
                    ]}
                    onPick={v => setGreetingRefIdx(v === 'auto' ? null : Number(v))} />
                </label>
              </div>

              <div class="stm-pw-wi-box">
                <div class="stm-pw-drawer-head">
                  <span class="stn-field-label">参考世界书（默认带入本卡绑定书的已启用条目，点书名可按条勾选）</span>
                </div>
                {activeBooks.length > 0 ? (
                  <div class="stm-pw-wi-books">
                    {activeBooks.map((book) => {
                      const isExtra = cfg.extraWorldBooks.includes(book);
                      const isOpen = expandedBook === book;
                      const entries = bookEntriesCache[book] ?? [];
                      const charKey = charMat.charAvatar || '__global__';
                      const savedUids = cfg.wiSelections[charKey]?.[book];
                      return (
                        <div key={book} data-stn-part="subsection" class="stm-pw-wi-book">
                          <div class="stm-pw-wi-book-head">
                            <button
                              type="button"
                              class="stm-pw-wi-book-toggle"
                              onClick={() => { void openBookChecklist(book); }}
                            >
                              <i class={`fa-solid fa-chevron-${isOpen ? 'down' : 'right'}`} aria-hidden="true" />
                              <span>{book}</span>
                              {Array.isArray(savedUids) && <small>已选 {savedUids.length} 条</small>}
                            </button>
                            {isExtra && (
                              <button data-stn-intent="remove"
                                type="button"
                                class="stm-pw-link-btn"
                                onClick={() =>
                                  updateWeaverConfig((prev) => ({
                                    ...prev,
                                    extraWorldBooks: prev.extraWorldBooks.filter((b) => b !== book),
                                  }))
                                }
                              >
                                移除
                              </button>
                            )}
                          </div>
                          {isOpen && (
                            <div class="stm-pw-wi-entries">
                              {entries.length === 0 ? (
                                <small class="stn-muted">此世界书暂无条目</small>
                              ) : (
                                entries.map((ent) => {
                                  const defaultEnabledUids = entries.filter((x) => x.enabled).map((x) => x.uid);
                                  const checked = Array.isArray(savedUids)
                                    ? savedUids.includes(ent.uid)
                                    : ent.enabled;
                                  return (
                                    <label key={ent.uid} class="stm-pw-wi-entry-row">
                                      <input data-stn-part="check"
                                        type="checkbox"
                                        checked={checked}
                                        onChange={() => handleToggleWorldEntry(book, ent.uid, defaultEnabledUids)}
                                      />
                                      <span data-stn-part="badge" class="stm-pw-wi-pos">{ent.positionLabel}</span>
                                      <span class="stm-pw-wi-title">{ent.title}</span>
                                    </label>
                                  );
                                })
                              )}
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                ) : (
                  <small class="stn-muted">当前未检测到关联世界书，可在下方补充。</small>
                )}

                <div class="stm-pw-inline-bar">
                  <WeaverChoice title="添加参考世界书" value={addBookPick} onPick={setAddBookPick}
                    options={[
                      { value: '', label: '+ 额外挂载一本参考世界书…' },
                      ...allWorldBooks.filter(b => !activeBooks.includes(b)).map(value => ({ value, label: value })),
                    ]} />
                  {addBookPick && (
                    <button data-stn-intent="add"
                      type="button"
                      class="stn-btn stn-btn-small"
                      onClick={() => {
                        updateWeaverConfig((prev) => ({
                          ...prev,
                          extraWorldBooks: [...new Set([...prev.extraWorldBooks, addBookPick])],
                        }));
                        setAddBookPick('');
                      }}
                    >
                      添加
                    </button>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* 主创作要求输入框 + 全页唯一醒目主按钮 */}
          <strong class="stm-pw-heading">{isOpening ? '场景想法' : isNpc ? '配角描述' : '人设想法'}</strong>
          <textarea
            class="text_pole stm-pw-req-area"
            rows={4}
            placeholder={
              cfg.chatFilter.enabled
                ? '可留空直接从聊天记录提炼设定，也可补充额外要求（如：重点整理主角对某人的态度变化）…'
                : isNpc
                  ? '输入想生成的配角简述（如：主角在宗门里的毒舌师姐，外冷内热；可一次写多个人名）…'
                  : '写下人物的身份、性格，或从模版块里挑几项填…'
            }
            value={draft.request}
            onInput={(e) => setDraftField({ request: (e.currentTarget as HTMLTextAreaElement).value })}
          />

          <button data-stn-intent={busy ? 'stop' : undefined}
            type="button"
            class={`stn-btn ${busy ? 'stn-btn-danger' : 'stn-btn-primary'} stm-pw-primary-cta`}
            onClick={() => { void handlePrimaryGenerate(); }}
          >
            <i
              class={`fa-solid ${busy ? 'fa-stop' : cfg.chatFilter.enabled ? 'fa-comments' : 'fa-wand-magic-sparkles'}`}
              aria-hidden="true"
            />
            <span>
              {busy
                ? '停止生成'
                : cfg.chatFilter.enabled
                  ? `从聊天记录推断 ${isNpc ? 'NPC' : 'User'} 设定`
                  : `生成 ${isNpc ? 'NPC' : 'User'} 设定`}
            </span>
          </button>

          {/* 生成结果区：平时不占空间，有内容或载入现有设定后才展开 */}
          {(draft.result.trim().length > 0 || diffBlocks) && (
            <div class="stm-pw-result-block">
              <strong class="stm-pw-heading">{diffBlocks ? '逐句对比' : '设定草稿'}</strong>
              {diffBlocks ? (
                <>
                  <WeaverDiffMergeEditor blocks={diffBlocks} onChangeBlocks={setDiffBlocks} />
                  <div class="stm-pw-action-foot">
                    <button
                      type="button"
                      class="stn-btn stn-btn-small"
                      disabled={busy}
                      onClick={() => { void handlePolishResult(lastRefineDirective); }}
                    >
                      重生成
                    </button>
                    <div class="stm-pw-action-foot-right">
                      <button
                        type="button"
                        class="stn-btn stn-btn-small"
                        onClick={() => setDiffBlocks(null)}
                      >
                        放弃修改
                      </button>
                      <button
                        type="button"
                        class="stn-btn stn-btn-primary stn-btn-small"
                        onClick={handleConfirmDiffMerge}
                      >
                        确认合并
                      </button>
                    </div>
                  </div>
                </>
              ) : (
                <>
                  <textarea
                    class="text_pole stm-pw-result-area"
                    rows={11}
                    value={draft.result}
                    onSelect={(e) => {
                      const el = e.currentTarget as HTMLTextAreaElement;
                      const sub = el.value.slice(el.selectionStart, el.selectionEnd).trim();
                      setSelectedQuote(sub.length >= 2 && sub.length <= 160 ? sub : '');
                    }}
                    onInput={(e) => setDraftField({ result: (e.currentTarget as HTMLTextAreaElement).value })}
                  />

                  {selectedQuote && (
                    <div class="stm-pw-quote-hint">
                      <button
                        type="button"
                        data-stn-action="tool" class="stm-pw-link-btn"
                        onClick={() => {
                          const line = `把「${selectedQuote}」改为：`;
                          setRefineInput((cur) => (cur.trim() ? `${cur}\n${line}` : line));
                          setSelectedQuote('');
                        }}
                      >
                        针对选中句「{selectedQuote.length > 22 ? `${selectedQuote.slice(0, 22)}…` : selectedQuote}」提修改意见
                      </button>
                    </div>
                  )}

                  {/* 单行内联润色条 */}
                  <div class="stm-pw-inline-bar">
                    <input
                      type="text"
                      class="text_pole"
                      placeholder={
                        cfg.chatFilter.enabled
                          ? '输入更新方向，或留空直接按最新聊天记录更新并对比差异…'
                          : '输入微调意见（如：语气再冷一点、补上童年经历）后点润色进入差异对比…'
                      }
                      value={refineInput}
                      onInput={(e) => setRefineInput((e.currentTarget as HTMLInputElement).value)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' && !busy) {
                          e.preventDefault();
                          void handlePolishResult();
                        }
                      }}
                    />
                    <button
                      type="button"
                      class="stn-btn stn-btn-small"
                      disabled={busy}
                      onClick={() => { void handlePolishResult(); }}
                    >
                      {cfg.chatFilter.enabled ? '推断更新' : '润色对比'}
                    </button>
                  </div>

                  {/* 收敛底部落地栏：仅 2 个按钮 + ⋯ 更多 */}
                  <div class="stm-pw-action-foot">
                    <MoreMenu title="更多结果操作" items={resultOverflowItems} />
                    <div class="stm-pw-action-foot-right">
                      {!isNpc ? (
                        <>
                          <button
                            type="button"
                            class="stn-btn stn-btn-small"
                            onClick={() => {
                              void syncWeaverResultToWorldBook({
                                targetMode: 'user',
                                content: draft.result,
                                fallbackName: effectivePersonaId ? personaName(effectivePersonaId) : 'User',
                              });
                            }}
                          >
                            同步世界书
                          </button>
                          <button
                            type="button"
                            class="stn-btn stn-btn-primary stn-btn-small"
                            onClick={() => {
                              void applyWeaverResultToPersona(draft.result, effectivePersonaId, false);
                            }}
                          >
                            写入「{effectivePersonaId ? personaName(effectivePersonaId) : '当前人设'}」
                          </button>
                        </>
                      ) : (
                        <>
                          <button data-stn-intent="copy"
                            type="button"
                            class="stn-btn stn-btn-small"
                            onClick={() => {
                              void navigator.clipboard?.writeText(draft.result).then(() => toast('success', '已复制 NPC 设定'));
                            }}
                          >
                            复制全文
                          </button>
                          <button
                            type="button"
                            class="stn-btn stn-btn-primary stn-btn-small"
                            onClick={() => {
                              void syncWeaverResultToWorldBook({ targetMode: 'npc', content: draft.result });
                            }}
                          >
                            写入世界书 (NPC)
                          </button>
                        </>
                      )}
                    </div>
                  </div>
                </>
              )}
            </div>
          )}
        </section>
      ) : (
        /* ==================== 模式 C：AI 定制开场白（四选一轮播卡片） ==================== */
        <section data-stn-part="card" class="stm-flat-card stm-pw-main-card">
          <div class="stm-pw-npc-hint">
            自动结合人设「{effectivePersonaId ? personaName(effectivePersonaId) : '当前人设'}」、角色卡「{charMat.charName || '未开卡'}」与世界书，一次生成 4 版不同情境的开场白。
          </div>

          <strong class="stm-pw-heading">{isOpening ? '场景想法' : isNpc ? '配角描述' : '人设想法'}</strong>
          <textarea
            class="text_pole stm-pw-req-area"
            rows={3}
            placeholder="选填场景、时间或冲突引子（如：雨夜初遇、重逢对峙、日常清晨），留空则自由构思 4 种不同走向…"
            value={cfg.openingRequest}
            onInput={(e) => {
              const v = (e.currentTarget as HTMLTextAreaElement).value;
              updateWeaverConfig((prev) => ({ ...prev, openingRequest: v }));
            }}
          />

          <button data-stn-intent={busy ? 'stop' : undefined}
            type="button"
            class={`stn-btn ${busy ? 'stn-btn-danger' : 'stn-btn-primary'} stm-pw-primary-cta`}
            onClick={() => { void handleGenerateOpenings(); }}
          >
            <i class={`fa-solid ${busy ? 'fa-stop' : 'fa-wand-magic-sparkles'}`} aria-hidden="true" />
            <span>{busy ? '停止生成' : '生成 4 版定制开场白'}</span>
          </button>

          {cfg.openingSlides.length > 0 && (
            <div class="stm-pw-opening-deck">
              <div class="stm-pw-opening-nav">
                <button
                  type="button"
                  class="stn-btn stn-btn-small"
                  disabled={slideIdx <= 0}
                  onClick={() => {
                    setSlideIdx((i) => Math.max(0, i - 1));
                    setOpeningRefineOpen(false);
                  }}
                >
                  ‹ 上一版
                </button>
                <span class="stm-pw-opening-ind">
                  开场白方案 {Math.min(slideIdx + 1, cfg.openingSlides.length)} / {cfg.openingSlides.length}
                </span>
                <button
                  type="button"
                  class="stn-btn stn-btn-small"
                  disabled={slideIdx >= cfg.openingSlides.length - 1}
                  onClick={() => {
                    setSlideIdx((i) => Math.min(cfg.openingSlides.length - 1, i + 1));
                    setOpeningRefineOpen(false);
                  }}
                >
                  下一版 ›
                </button>
              </div>

              <textarea
                class="text_pole stm-pw-result-area"
                rows={10}
                value={cfg.openingSlides[slideIdx] ?? ''}
                onInput={(e) => {
                  const val = (e.currentTarget as HTMLTextAreaElement).value;
                  updateWeaverConfig((prev) => ({
                    ...prev,
                    openingSlides: prev.openingSlides.map((s, i) => (i === slideIdx ? val : s)),
                  }));
                }}
              />

              {openingRefineOpen && (
                <div class="stm-pw-inline-bar">
                  <input
                    type="text"
                    class="text_pole"
                    placeholder="输入对这一版开场白的润色意见（如：环境描写更细腻、节奏放慢）…"
                    value={openingRefineText}
                    onInput={(e) => setOpeningRefineText((e.currentTarget as HTMLInputElement).value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' && !busy) {
                        e.preventDefault();
                        void handleRefineSingleOpening();
                      }
                    }}
                  />
                  <button
                    type="button"
                    class="stn-btn stn-btn-primary stn-btn-small"
                    disabled={busy}
                    onClick={() => { void handleRefineSingleOpening(); }}
                  >
                    确认润色
                  </button>
                </div>
              )}

              <div class="stm-pw-action-foot">
                <MoreMenu
                  title={`开场白方案 #${slideIdx + 1}`}
                  items={[
                    {
                      icon: 'fa-bolt',
                      text: '加入本卡开场白并立即切换过去',
                      onClick: () => {
                        void addWeaverOpeningToCharacter(cfg.openingSlides[slideIdx] ?? '', undefined, true);
                      },
                    },
                    {
                      icon: 'fa-copy',
                      intent: 'copy' as const, text: '复制此条开场白',
                      onClick: () => {
                        void navigator.clipboard
                          ?.writeText(cfg.openingSlides[slideIdx] ?? '')
                          .then(() => toast('success', '已复制开场白'));
                      },
                    },
                  ]}
                />
                <div class="stm-pw-action-foot-right">
                  <button
                    type="button"
                    class="stn-btn stn-btn-small"
                    onClick={() => setOpeningRefineOpen((v) => !v)}
                  >
                    {openingRefineOpen ? '收起润色' : '微调此版'}
                  </button>
                  <button data-stn-intent="add"
                    type="button"
                    class="stn-btn stn-btn-primary stn-btn-small"
                    onClick={() => {
                      void addWeaverOpeningToCharacter(cfg.openingSlides[slideIdx] ?? '', undefined, false);
                    }}
                  >
                    + 加入本卡开场白
                  </button>
                </div>
              </div>
            </div>
          )}
        </section>
      )}

      {/* ==================== User 与 NPC 共享自动更新策略，快照按当前聊天保存 ==================== */}
      {settingsOpen && <CollapsibleSectionCard
        title="人设自动更新与快照"
        summary={autoHeaderSummary}
        trailing={
          <Toggle
            checked={cfg.autoUpdate.enabled}
            onChange={(v) =>
              updateWeaverConfig((prev) => ({
                ...prev,
                autoUpdate: { ...prev.autoUpdate, enabled: v },
              }))
            }
            title="开启或关闭按楼层自动更新人设"
          />
        }
      >
        {() => (
          <div class="stm-pw-auto-panel">
            <small class="stn-muted">只更新下方勾选的人设，不改开场白。快照按当前聊天保存。</small>
            <div class="stm-pw-sources-grid">
              <label class="stn-field">
                <span class="stn-field-label">触发间隔（楼层）</span>
                <div class="stm-pw-range-inputs">
                  <input
                    type="number"
                    class="text_pole"
                    min={1}
                    max={999}
                    value={cfg.autoUpdate.interval}
                    onChange={(e) => {
                      const n = Math.max(1, Number((e.currentTarget as HTMLInputElement).value) || 50);
                      updateWeaverConfig((prev) => ({
                        ...prev,
                        autoUpdate: { ...prev.autoUpdate, interval: n },
                      }));
                    }}
                  />
                  <span>楼 + 延后</span>
                  <input
                    type="number"
                    class="text_pole"
                    min={0}
                    max={99}
                    value={cfg.autoUpdate.delay}
                    onChange={(e) => {
                      const n = Math.max(0, Number((e.currentTarget as HTMLInputElement).value) || 0);
                      updateWeaverConfig((prev) => ({
                        ...prev,
                        autoUpdate: { ...prev.autoUpdate, delay: n },
                      }));
                    }}
                  />
                  <span>楼</span>
                </div>
              </label>

              <label class="stn-field">
                <span class="stn-field-label">到楼层后的处理方式</span>
                <WeaverChoice title="更新方式" value={cfg.autoUpdate.confirmMode}
                  options={[
                    { value: 'confirm', label: '先对比改动，确认后再写入（推荐）' },
                    { value: 'notify', label: '仅提醒，不自动调用 AI' },
                    { value: 'silent', label: '后台自动更新并留存快照' },
                  ]}
                  onPick={confirmMode => updateWeaverConfig(prev => ({
                    ...prev, autoUpdate: { ...prev.autoUpdate, confirmMode: confirmMode as typeof cfg.autoUpdate.confirmMode },
                  }))} />
              </label>

              <label class="stn-field">
                <span class="stn-field-label">每次读取最近聊天条数</span>
                <WeaverChoice title="每次读取最近聊天条数" value={cfg.autoUpdate.contextRange} options={floorChoices}
                  onPick={contextRange => updateWeaverConfig(prev => ({
                    ...prev, autoUpdate: { ...prev.autoUpdate, contextRange: contextRange as typeof cfg.autoUpdate.contextRange },
                  }))} />
              </label>
            </div>

            <div class="stm-pw-auto-targets">
              <label class="stm-pw-check-inline">
                <input data-stn-part="check"
                  type="checkbox"
                  checked={cfg.autoUpdate.targets.user.enabled}
                  onChange={(e) => {
                    const c = (e.currentTarget as HTMLInputElement).checked;
                    updateWeaverConfig((prev) => ({
                      ...prev,
                      autoUpdate: {
                        ...prev.autoUpdate,
                        targets: { ...prev.autoUpdate.targets, user: { ...prev.autoUpdate.targets.user, enabled: c } },
                      },
                    }));
                  }}
                />
                <span>更新 User 人设</span>
              </label>
              {cfg.autoUpdate.targets.user.enabled && (
                <>
                  <label class="stm-pw-check-inline">
                    <input data-stn-part="check"
                      type="checkbox"
                      checked={cfg.autoUpdate.targets.user.applyPersona}
                      onChange={(e) => {
                        const c = (e.currentTarget as HTMLInputElement).checked;
                        updateWeaverConfig((prev) => ({
                          ...prev,
                          autoUpdate: {
                            ...prev.autoUpdate,
                            targets: {
                              ...prev.autoUpdate.targets,
                              user: { ...prev.autoUpdate.targets.user, applyPersona: c },
                            },
                          },
                        }));
                      }}
                    />
                    <span>覆盖当前人设描述</span>
                  </label>
                  <label class="stm-pw-check-inline">
                    <input data-stn-part="check"
                      type="checkbox"
                      checked={cfg.autoUpdate.targets.user.syncWorldBook}
                      onChange={(e) => {
                        const c = (e.currentTarget as HTMLInputElement).checked;
                        updateWeaverConfig((prev) => ({
                          ...prev,
                          autoUpdate: {
                            ...prev.autoUpdate,
                            targets: {
                              ...prev.autoUpdate.targets,
                              user: { ...prev.autoUpdate.targets.user, syncWorldBook: c },
                            },
                          },
                        }));
                      }}
                    />
                    <span>同步世界书 USER 条目</span>
                  </label>
                </>
              )}
              <label class="stm-pw-check-inline">
                <input data-stn-part="check"
                  type="checkbox"
                  checked={cfg.autoUpdate.targets.npc.enabled}
                  onChange={(e) => {
                    const c = (e.currentTarget as HTMLInputElement).checked;
                    updateWeaverConfig((prev) => ({
                      ...prev,
                      autoUpdate: {
                        ...prev.autoUpdate,
                        targets: { ...prev.autoUpdate.targets, npc: { ...prev.autoUpdate.targets.npc, enabled: c } },
                      },
                    }));
                  }}
                />
                <span>更新 NPC 设定并同步世界书</span>
              </label>
            </div>

            <div data-stn-part="subsection" class="stm-pw-auto-status-bar">
              <small class="stn-muted">
                当前第 {autoSummary.currentFloor} 楼 · 锚点：
                {autoSummary.anchorFloor !== null ? `第 ${autoSummary.anchorFloor} 楼` : '未设定'}
                {autoSummary.nextFloor !== null ? ` · 下次触发：第 ${autoSummary.nextFloor} 楼` : ''}
              </small>
              <div class="stm-pw-drawer-acts">
                <button type="button" data-stn-action="tool" class="stm-pw-link-btn" onClick={setCurrentFloorAsWeaverAnchor}>
                  设当前楼为锚点
                </button>
                <button data-stn-intent="reset" type="button" class="stm-pw-link-btn" onClick={resetCurrentChatAutoState}>
                  重置锚点
                </button>
                <button
                  type="button"
                  class="stn-btn stn-btn-small"
                  disabled={busy}
                  onClick={() => { void triggerWeaverAutoUpdateNow(true); }}
                >
                  立即推断更新一次
                </button>
              </div>
            </div>

            {/* 本存档楼层快照列表 + JSON 备份导入导出 */}
            <div class="stm-pw-snap-sec">
              <div class="stm-pw-drawer-head">
                <span class="stn-field-label">当前聊天分支楼层快照 ({curChatSnapshots.length})</span>
                <div class="stm-pw-drawer-acts">
                  <button data-stn-intent="import"
                    type="button"
                    class="stm-pw-link-btn"
                    onClick={() => snapImportRef.current?.click()}
                  >
                    导入快照
                  </button>
                  <input
                    ref={snapImportRef}
                    type="file"
                    accept=".json"
                    style={{ display: 'none' }}
                    onChange={(e) => {
                      const f = (e.currentTarget as HTMLInputElement).files?.[0];
                      if (f) {
                        const fr = new FileReader();
                        fr.onload = () => {
                          try {
                            const parsed = JSON.parse(String(fr.result ?? ''));
                            if (!parsed?._pw_snapshots || typeof parsed.data !== 'object') {
                              toast('error', '快照文件格式无效');
                              return;
                            }
                            updateWeaverConfig((prev) => {
                              const nextStates = { ...prev.autoUpdate.chatStates };
                              for (const [k, list] of Object.entries(parsed.data as Record<string, WeaverAutoSnapshot[]>)) {
                                if (!Array.isArray(list)) continue;
                                const cur = nextStates[k] ?? {
                                  lastUpdateFloor: null,
                                  lastUpdateTime: null,
                                  userUpdateCount: 0,
                                  npcUpdateCount: 0,
                                  snapshots: [],
                                };
                                const seen = new Set(cur.snapshots.map((s) => s.floor));
                                const merged = [...cur.snapshots];
                                for (const s of list) {
                                  if (s && typeof s.floor === 'number' && !seen.has(s.floor)) merged.push(s);
                                }
                                merged.sort((a, b) => a.floor - b.floor);
                                nextStates[k] = {
                                  ...cur,
                                  snapshots: merged.slice(-MAX_WEAVER_SNAPSHOTS_PER_CHAT),
                                };
                              }
                              return {
                                ...prev,
                                autoUpdate: { ...prev.autoUpdate, chatStates: nextStates },
                              };
                            });
                            toast('success', '已导入人设楼层快照');
                          } catch {
                            toast('error', '快照文件解析失败');
                          }
                        };
                        fr.readAsText(f);
                      }
                      (e.currentTarget as HTMLInputElement).value = '';
                    }}
                  />
                  {Object.values(cfg.autoUpdate.chatStates).some((s) => s.snapshots?.length > 0) && (
                    <button data-stn-intent="export"
                      type="button"
                      class="stm-pw-link-btn"
                      onClick={() => {
                        const data: Record<string, WeaverAutoSnapshot[]> = {};
                        for (const [k, st] of Object.entries(cfg.autoUpdate.chatStates)) {
                          if (st.snapshots?.length) data[k] = st.snapshots;
                        }
                        const blob = new Blob(
                          [JSON.stringify({ _pw_snapshots: true, version: '3.6', exportedAt: new Date().toISOString(), data }, null, 2)],
                          { type: 'application/json' },
                        );
                        const url = URL.createObjectURL(blob);
                        const a = document.createElement('a');
                        a.href = url;
                        a.download = `starport_persona_snapshots_${new Date().toISOString().slice(0, 10)}.json`;
                        a.click();
                        setTimeout(() => URL.revokeObjectURL(url), 10_000);
                      }}
                    >
                      导出快照
                    </button>
                  )}
                </div>
              </div>
              {curChatSnapshots.length > 0 ? (
                <div class="stm-pw-snap-list">
                  {[...curChatSnapshots].reverse().map((snap) => (
                    <div key={`${snap.floor}_${snap.time}`} class="stm-pw-snap-row">
                      <div class="stm-pw-snap-meta">
                        <b>第 {snap.floor} 楼</b>
                        {snap.user && <span class="stm-pw-mini-tag">User</span>}
                        {snap.npc && <span class="stm-pw-mini-tag">NPC</span>}
                        <small class="stn-muted">{snap.time}</small>
                      </div>
                      <div class="stm-pw-drawer-acts">
                        <button type="button" data-stn-action="tool" class="stm-pw-link-btn" onClick={() => setViewingSnapshot(snap)}>
                          查看
                        </button>
                        <button
                          type="button"
                          data-stn-action="tool" class="stm-pw-link-btn"
                          onClick={() => { void restoreWeaverSnapshot(snap); }}
                        >
                          回滚到此楼
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <small class="stn-muted">本段聊天暂无历史快照，每次自动更新或开着自动更新保存人设时会自动归档。</small>
              )}
            </div>
          </div>
        )}
      </CollapsibleSectionCard>}

      {/* ==================== 三个模式共用的提示词管理与发送预览 ==================== */}
      {settingsOpen && <CollapsibleSectionCard
        title="自定义提示词模版"
        summary={
          Object.keys(cfg.prompts).length > 0
            ? `User、NPC 和开场白 · 已自定义 ${Object.keys(cfg.prompts).length} 套`
            : 'User、NPC 和开场白，共 8 套提示词'
        }
      >
        {() => (
          <div class="stm-pw-prompt-panel">
            <div class="stm-pw-inline-bar">
              <WeaverChoice title="选择提示词模版" value={promptEditKey}
                options={(Object.keys(WEAVER_PROMPT_LABELS) as WeaverPromptKey[]).map(value => ({
                  value, label: WEAVER_PROMPT_LABELS[value] + (cfg.prompts[value]?.trim() ? '（已自定义）' : ''),
                }))}
                onPick={v => setPromptEditKey(v as WeaverPromptKey)} />
              {isPromptCustomized && (
                <button data-stn-intent="reset"
                  type="button"
                  class="stm-pw-link-btn"
                  onClick={() => {
                    resetWeaverPromptToDefault(promptEditKey);
                    toast('success', '已恢复默认提示词');
                  }}
                >
                  恢复默认
                </button>
              )}
            </div>

            <div class="stm-pw-tpl-chips">
              {WEAVER_PROMPT_VARIABLES.map((v) => (
                <button
                  key={v.token}
                  type="button"
                  data-stn-action="tool" class="stm-pw-tpl-pill"
                  title={v.token}
                  onClick={() => {
                    const el = promptAreaRef.current;
                    if (!el) return;
                    const s = el.selectionStart ?? currentPromptVal.length;
                    const e = el.selectionEnd ?? currentPromptVal.length;
                    const next = currentPromptVal.slice(0, s) + v.token + currentPromptVal.slice(e);
                    updateWeaverConfig((prev) => ({
                      ...prev,
                      prompts: { ...prev.prompts, [promptEditKey]: next },
                    }));
                  }}
                >
                  {v.label} <code>{v.token}</code>
                </button>
              ))}
            </div>

            <textarea
              ref={promptAreaRef}
              class="text_pole stm-pw-mono-area"
              rows={8}
              value={currentPromptVal}
              onInput={(e) => {
                const v = (e.currentTarget as HTMLTextAreaElement).value;
                updateWeaverConfig((prev) => ({
                  ...prev,
                  prompts: { ...prev.prompts, [promptEditKey]: v },
                }));
              }}
            />

            <div class="stm-pw-row-between">
              <button
                type="button"
                data-stn-action="tool" class="stm-pw-link-btn"
                onClick={() => setShowDebugPreview((v) => !v)}
              >
                {showDebugPreview ? '收起发送报文预览' : '查看最近一次实际发送给 AI 的完整报文'}
              </button>
            </div>

            {showDebugPreview && (
              <textarea
                class="text_pole stm-pw-mono-area"
                rows={7}
                readOnly
                value={weaverLastDebugPrompt.value || '（执行一次生成后，这里会展示完整发送内容）'}
              />
            )}
          </div>
        )}
      </CollapsibleSectionCard>}

      {/* ==================== 历史记录抽屉 ==================== */}
      <BottomSheetDrawer
        open={historyOpen}
        title={`生成历史记录 (${cfg.history.length})`}
        onClose={() => setHistoryOpen(false)}
      >
        <div class="stm-pw-hist-sheet">
          <div class="stm-pw-row-between">
            <div data-stn-part="segments" class="stm-pw-mode-seg">
              <button type="button" aria-pressed={historyFilter === 'all'} class={historyFilter === 'all' ? 'active' : ''} onClick={() => setHistoryFilter('all')}>全部</button>
              <button type="button" aria-pressed={historyFilter === 'user_persona'} class={historyFilter === 'user_persona' ? 'active' : ''} onClick={() => setHistoryFilter('user_persona')}>User</button>
              <button type="button" aria-pressed={historyFilter === 'npc_persona'} class={historyFilter === 'npc_persona' ? 'active' : ''} onClick={() => setHistoryFilter('npc_persona')}>NPC</button>
              <button type="button" aria-pressed={historyFilter === 'opening'} class={historyFilter === 'opening' ? 'active' : ''} onClick={() => setHistoryFilter('opening')}>开场白</button>
            </div>
            {cfg.history.length > 0 && (
              <button data-stn-intent="delete"
                type="button"
                class="stm-pw-link-btn"
                onClick={() => {
                  void (async () => {
                    if (await confirmText('清空全部生成历史？', '已写入人设或世界书的内容不会受影响。', '清空')) {
                      clearWeaverHistory();
                    }
                  })();
                }}
              >
                清空全部
              </button>
            )}
          </div>

          {filteredHistory.length === 0 ? (
            <div class="stn-empty">暂无历史生成记录</div>
          ) : (
            <div class="stm-pw-hist-list">
              {filteredHistory.map((item: WeaverHistoryRecord) => (
                <div key={item.id} data-stn-part="card" class="stm-pw-hist-card">
                  <div class="stm-pw-row-between">
                    <b>{item.title}</b>
                    <small class="stn-muted">{item.timestamp}</small>
                  </div>
                  {item.request && <small class="stm-pw-hist-req">要求：{item.request}</small>}
                  <pre class="stm-pw-hist-preview">{item.resultText.slice(0, 220)}{item.resultText.length > 220 ? '…' : ''}</pre>
                  <div class="stm-pw-action-foot-right">
                    <button data-stn-intent="delete"
                      type="button"
                      class="stm-pw-link-btn"
                      onClick={() => deleteWeaverHistoryRecord(item.id)}
                    >
                      删除
                    </button>
                    <button
                      type="button"
                      class="stn-btn stn-btn-primary stn-btn-small"
                      onClick={() => {
                        setDiffBlocks(null);
                        if (item.genType === 'opening') {
                          const slides = item.openingSlides?.length
                            ? item.openingSlides
                            : parseOpeningSceneOptions(item.resultText);
                          updateWeaverConfig((prev) => ({
                            ...prev,
                            mode: 'opening',
                            openingRequest: item.request,
                            openingSlides: slides,
                          }));
                          setSlideIdx(0);
                        } else if (item.genType === 'npc_persona') {
                          updateWeaverConfig((prev) => ({
                            ...prev,
                            mode: 'npc',
                            npcDraft: { ...prev.npcDraft, request: item.request, result: item.resultText },
                          }));
                        } else if (item.genType === 'user_template' || item.genType === 'npc_template') {
                          const forNpc = item.genType === 'npc_template';
                          updateWeaverConfig((prev) =>
                            forNpc
                              ? { ...prev, mode: 'npc', npcDraft: { ...prev.npcDraft, template: item.resultText } }
                              : { ...prev, mode: 'user', userDraft: { ...prev.userDraft, template: item.resultText } },
                          );
                        } else {
                          updateWeaverConfig((prev) => ({
                            ...prev,
                            mode: 'user',
                            userDraft: { ...prev.userDraft, request: item.request, result: item.resultText },
                          }));
                        }
                        setHistoryOpen(false);
                        toast('success', `已回填「${item.title}」`);
                      }}
                    >
                      回填到编辑区
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </BottomSheetDrawer>

      {/* ==================== 快照详情查看抽屉 ==================== */}
      <BottomSheetDrawer
        open={Boolean(viewingSnapshot)}
        title={viewingSnapshot ? `第 ${viewingSnapshot.floor} 楼人设快照` : '快照详情'}
        onClose={() => setViewingSnapshot(null)}
      >
        {viewingSnapshot && (
          <div class="stm-pw-hist-sheet">
            {viewingSnapshot.user && (
              <div class="stn-field">
                <span class="stn-field-label">User 设定快照</span>
                <textarea class="text_pole stm-pw-mono-area" rows={8} readOnly value={viewingSnapshot.user} />
              </div>
            )}
            {viewingSnapshot.npc && (
              <div class="stn-field">
                <span class="stn-field-label">NPC 设定快照</span>
                <textarea class="text_pole stm-pw-mono-area" rows={8} readOnly value={viewingSnapshot.npc} />
              </div>
            )}
            <div class="stm-pw-action-foot-right">
              <button
                type="button"
                class="stn-btn stn-btn-primary stn-btn-small"
                onClick={() => {
                  const snap = viewingSnapshot;
                  setViewingSnapshot(null);
                  void restoreWeaverSnapshot(snap);
                }}
              >
                恢复此楼层快照
              </button>
            </div>
          </div>
        )}
      </BottomSheetDrawer>
    </div>
  );
}

/**
 * 挂载在全局顶层的「按楼层自动更新人设 · 差异对比确认弹窗」：
 * 即使未打开星航台，在聊天达到指定楼层时也能干净弹出确认。
 */
export function PersonaWeaverAutoConfirmHost() {
  const st = weaverAutoConfirmState.value;
  if (!st.open || typeof document === 'undefined') return null;

  const modes = Object.keys(st.items) as ('user' | 'npc')[];
  const curTab = st.items[st.activeTab] ? st.activeTab : (modes[0] ?? 'user');
  const activeItem = st.items[curTab];

  return createPortal(
    <div data-stn-part="overlay"
      class="stn-scope stm-pw-modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-label={`人设自动更新确认 · 第 ${st.floor} 楼`}
      onClick={() => dismissWeaverAutoUpdateModal(true)}
    >
      <div data-stn-part="dialog" class="stm-pw-modal-card" onClick={(e) => e.stopPropagation()}>
        <header class="stm-pw-modal-head">
          <div>
            <b>AI 人设自动更新 · 第 {st.floor} 楼</b>
            <small class="stn-muted">点击红/绿高亮句可切换保留原设定或新提炼内容</small>
          </div>
          <button data-stn-part="icon"
            type="button"
            class="stn-close"
            aria-label="关闭"
            onClick={() => dismissWeaverAutoUpdateModal(true)}
          >
            ×
          </button>
        </header>

        {modes.length > 1 && (
          <div data-stn-part="segments" class="stm-pw-mode-seg">
            {modes.map((m) => (
              <button
                key={m}
                type="button"
                aria-pressed={curTab === m} class={curTab === m ? 'active' : ''}
                onClick={() => {
                  weaverAutoConfirmState.value = { ...st, activeTab: m };
                }}
              >
                {m === 'user' ? 'User 设定' : 'NPC 设定'}
              </button>
            ))}
          </div>
        )}

        <div class="stm-pw-modal-body">
          {activeItem && (
            <WeaverDiffMergeEditor
              blocks={activeItem.blocks}
              onChangeBlocks={(nextBlocks) => {
                const cur = weaverAutoConfirmState.value;
                const target = cur.items[curTab];
                if (!target) return;
                weaverAutoConfirmState.value = {
                  ...cur,
                  items: {
                    ...cur.items,
                    [curTab]: { ...target, blocks: nextBlocks },
                  },
                };
              }}
            />
          )}
        </div>

        <footer class="stm-pw-action-foot">
          <button
            type="button"
            class="stn-btn stn-btn-small"
            disabled={st.rerolling || st.applying}
            onClick={() => { void rerollAutoConfirmActiveTab(); }}
          >
            {st.rerolling ? '重生成中…' : '重新生成'}
          </button>
          <div class="stm-pw-action-foot-right">
            <button
              type="button"
              class="stn-btn stn-btn-small"
              disabled={st.applying}
              onClick={() => dismissWeaverAutoUpdateModal(true)}
            >
              跳过本次
            </button>
            <button
              type="button"
              class="stn-btn stn-btn-primary stn-btn-small"
              disabled={st.applying || st.rerolling}
              onClick={() => { void confirmWeaverAutoUpdateModal(); }}
            >
              {st.applying ? '应用中…' : '确认应用'}
            </button>
          </div>
        </footer>
      </div>
    </div>,
    document.body,
  );
}
