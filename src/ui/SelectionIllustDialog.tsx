import { TextChannelPicker } from './pages/StudioConnections';
/**
 * 划线生词预览与副 API 即时微调工作台（按需懒加载，0 生图点数消耗）：
 * 1. 划选正文点「🎨 划线生图」或精修窗点「为此段生图」后打开，默认调用独立副 API 拆解出 1~4 张分镜草稿；
 * 2. 支持用自然语言让副 API 即时改写镜头/光影/视角，也支持手动微调在场人物、动作神态与环境标签；
 * 3. 可随时展开查看带画师串与锁脸词的最终合成提示词，满意后一键复制或直接传入引擎出图（免二次请求导演模型）。
 */
import { useEffect, useMemo, useRef, useState } from 'preact/hooks';
import {
  extractStoryBodyForDirector,
  listDirectorModeOptions,
  MAX_MULTI_SELECTION_PASSAGES,
  syncPlanSlotsFromPresentCharacters,
  syncPresentCharactersFromLegacySlot,
  type CastKind,
  type DirectorScenePlan,
  type SceneCharacterAppearance,
} from '../core/illust';
import { APP_NAME, ctx, settings, toast } from '../st/st';
import { apiLiveTick } from '../tools/studio/apiVault';
import { readRenderedFloorParagraphList } from '../tools/illust/domStory';
import {
  activeUserInfo,
  generateIllustrationForMessage,
  generateSelectionPlanDrafts,
  getDirectorPresets,
  getEffectiveChatRosterState,
  getIllustConfig,
  illustTick,
  listSubApiChannelOptions,
  previewAssembledPromptForPlan,
  previewStyleFor,
  updateIllustConfig,
} from '../tools/illust/engine';
import {
  closeSelectionIllust,
  selectionIllustState,
  setMultiSelectionQueue,
  type QueuedSelectionPassage,
} from '../tools/paraEdit';
import { TitleBar } from './TitleBar';
import { IllustMobileSheet } from './IllustMobileSheet';
import { useStudioMobile } from './useStudioMobile';
import { groupParagraphs } from '../core/selectionGroups';
import { openStarPaint } from './views';

const QUICK_SCENE_DIRECTIONS: { label: string; prompt: string }[] = [
  { label: '特写神态', prompt: '改为近景或面部特写镜头，重点刻画人物眼神、微表情与呼吸张力。' },
  { label: '第一人称视角', prompt: '改为玩家主控的第一人称主观视角（POV），让画面角色与镜头产生视线或动作互动。' },
  { label: '强化光影景深', prompt: '强化戏剧化冷暖光影对比、空气微尘与前景虚化景深，营造电影镜头质感。' },
  { label: '突出双人互动', prompt: '突出双人同框时的肢体距离、眼神交汇与动作呼应，明确施受关系。' },
  { label: '拉远全景构图', prompt: '拉远为中远景或宽幅环境构图，展现人物所处的完整空间与场景氛围。' },
];

function createEmptyPlan(anchorText: string, charName: string): DirectorScenePlan {
  return {
    cast: 'char',
    anchorText,
    captionZh: '手动编写分镜',
    charDynamicTags: 'looking at viewer, subtle expression',
    userDynamicTags: '',
    interactionTags: 'cowboy shot, depth of field',
    sceneTags: 'detailed background, cinematic lighting',
    nlSummary: '',
    presentCharacters: charName ? [{ name: charName, dynamicTags: 'looking at viewer, subtle expression' }] : [],
  };
}

export function SelectionIllustDialog() {
  const mobile = useStudioMobile();
  void illustTick.value;
  void apiLiveTick.value;
  const st = selectionIllustState.value;
  const cfg = getIllustConfig();

  const [drafts, setDrafts] = useState<DirectorScenePlan[]>([]);
  const [segments, setSegments] = useState<QueuedSelectionPassage[]>([]);
  const [mobileText, setMobileText] = useState<{plan:DirectorScenePlan;text:string}>();
  const [choosingCast, setChoosingCast] = useState(false);
  const [pickerOpen, setPickerOpen] = useState(false);
  const [pickerChecked, setPickerChecked] = useState<number[]>([]);
  const [merge, setMerge] = useState(true);
  const [notes, setNotes] = useState<Record<number,string>>({});
  const [shotNotes, setShotNotes] = useState<Record<string,string>>({});
  const [activeIdx, setActiveIdx] = useState(0);
  const [shotCount, setShotCount] = useState(1);
  const dp = getDirectorPresets();
  const modeOptions = listDirectorModeOptions(dp);
  const [selectedModeId, setSelectedModeId] = useState<string>(() => dp.activeModeId);
  const [instruction, setInstruction] = useState('');
  const [appliedNote, setAppliedNote] = useState('');
  const [loading, setLoading] = useState(false);
  const [errMsg, setErrMsg] = useState('');
  const abortRef = useRef<AbortController | null>(null);

  const channelOptions = st.open ? listSubApiChannelOptions() : [];
  const savedChannelId = cfg.selectionChannelId || 'auto-sub';
  const activeChannelOpt = channelOptions.find((o) => o.id === savedChannelId) ?? channelOptions[0];
  const rosterEntries = useMemo(
    () => (st.open ? getEffectiveChatRosterState({ targetFloor: st.mesId >= 0 ? st.mesId : undefined }).entries : []),
    [st.open, st.mesId, illustTick.value],
  );

  const floorParagraphs = useMemo(() => {
    if (!st.open || st.mesId < 0) return [];
    const rawMes = String(ctx().chat?.[st.mesId]?.mes ?? '');
    const cleaned = extractStoryBodyForDirector(rawMes, settings().thinkTags);
    return readRenderedFloorParagraphList(st.mesId, cleaned);
  }, [st.open, st.mesId]);

  const groups = groupParagraphs(floorParagraphs, pickerChecked, merge);
  const isMultiSegments = segments.length >= 2;

  const cancelRequest = () => {
    abortRef.current?.abort();
    abortRef.current = null;
    setLoading(false);
  };

  const handleClose = () => {
    cancelRequest();
    closeSelectionIllust();
  };

  const handleReturnToChatSelectMore = () => {
    if (!st.open || st.mesId < 0) return;
    cancelRequest();
    const currentSegs = segments.length > 0
      ? segments
      : [{ id: 'seg_0', text: st.selectedText, anchorText: st.anchorText || st.selectedText }];
    setMultiSelectionQueue(st.mesId, st.charName, currentSegs);
    closeSelectionIllust();
    toast('info', `已保留当前 ${currentSegs.length} 段选区，继续在本楼框选文字即可追加，选完点下方「一次解析生词」`, APP_NAME, { timeOut: 3200 });
  };

  const runDraftGen = async (opts?: {
    nextCount?: number;
    nextPassages?: readonly QueuedSelectionPassage[];
    notes?: Record<string,string>;
    customInstruction?: string;
    keepExistingForRefine?: boolean;
    overrideChannelId?: string;
    overrideModeId?: string;
  }): Promise<DirectorScenePlan[] | null> => {
    if (!st.open || st.mesId < 0) return null;
    abortRef.current?.abort();
    const ac = new AbortController();
    abortRef.current = ac;

    const activePassages = opts?.nextPassages ?? segments;
    const multiNow = activePassages.length >= 2;
    const targetCount = multiNow ? activePassages.length : (opts?.nextCount ?? shotCount);
    const promptToUse = [(opts?.customInstruction ?? instruction).trim(), ...activePassages.map((seg, i) => {
      const note = (opts?.notes ?? shotNotes)[seg.id];
      return note ? '仅第 ' + (i+1) + ' 组的画面要求：' + note : '';
    })].filter(Boolean).join('\n');
    const channelChoiceId = opts?.overrideChannelId ?? (activeChannelOpt?.id || 'auto-sub');
    const targetModeId = opts?.overrideModeId ?? selectedModeId;
    const primarySeg = activePassages[0];

    setLoading(true);
    setErrMsg('');
    try {
      const plans = await generateSelectionPlanDrafts({
        messageId: st.mesId,
        selectedText: primarySeg?.text || st.selectedText,
        anchorText: primarySeg?.anchorText || st.anchorText || st.selectedText,
        passages: multiNow ? activePassages : undefined,
        count: targetCount,
        instruction: promptToUse || undefined,
        existingDrafts: opts?.keepExistingForRefine && drafts.length > 0 ? drafts : undefined,
        channelChoiceId,
        directorModeId: targetModeId,
        signal: ac.signal,
      });
      if (ac.signal.aborted) return null;
      if (!plans.length) {
        setErrMsg('模型未返回有效分镜，可点「重试拆词」或直接手动填写标签。');
        return null;
      }
      const userNameNow = activeUserInfo().name;
      const syncedPlans = plans.map((p) =>
        p.presentCharacters?.length
          ? {
              ...p,
              ...syncPlanSlotsFromPresentCharacters(p, p.presentCharacters, {
                charName: st.charName,
                userName: userNameNow,
              }),
            }
          : p,
      );
      setDrafts(syncedPlans);
      setActiveIdx((prev) => Math.min(prev, syncedPlans.length - 1));
      if (promptToUse) {
        setAppliedNote(promptToUse);
        setInstruction('');
      } else {
        setAppliedNote('');
      }
      return syncedPlans;
    } catch (err) {
      if (ac.signal.aborted || (err as { name?: string })?.name === 'AbortError') return null;
      setErrMsg((err as Error)?.message || String(err));
      return null;
    } finally {
      if (abortRef.current === ac) abortRef.current = null;
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!st.open) {
      abortRef.current?.abort();
      abortRef.current = null;
      return;
    }
    const initMode = getDirectorPresets().activeModeId;
    const initSegs: QueuedSelectionPassage[] = st.passages && st.passages.length > 0
      ? st.passages.slice(0, MAX_MULTI_SELECTION_PASSAGES)
      : [{ id: 'seg_0', text: st.selectedText, anchorText: st.anchorText || st.selectedText }];
    setSegments(initSegs);
    setMobileText(undefined);
    setChoosingCast(false);
    setPickerOpen(false);
    setPickerChecked([]);
    setNotes({});
    setShotNotes({});
    setDrafts([]);
    setActiveIdx(0);
    setShotCount(initSegs.length >= 2 ? initSegs.length : 1);
    setSelectedModeId(initMode);
    setInstruction('');
    setAppliedNote('');
    setErrMsg('');
    void runDraftGen({
      nextPassages: initSegs,
      notes: {},
      nextCount: initSegs.length >= 2 ? initSegs.length : 1,
      customInstruction: '',
      keepExistingForRefine: false,
      overrideModeId: initMode,
    });
    return () => {
      abortRef.current?.abort();
      abortRef.current = null;
    };
  }, [st.open, st.mesId, st.selectedText, st.passages]);

  useEffect(() => {
    if (!st.open) return;
    const onKey = (e: KeyboardEvent) => {
      if (!mobile && e.key === 'Escape' && !loading) {
        e.preventDefault();
        handleClose();
      }
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [st.open, loading, mobile]);

  if (!st.open) return null;

  const activePlan: DirectorScenePlan | undefined = drafts[activeIdx] ?? drafts[0];
  const currentUserName = activeUserInfo().name;

  const patchActivePlan = (patch: Partial<DirectorScenePlan>) => {
    setDrafts((prev) => prev.map((item, idx) => (idx === activeIdx ? { ...item, ...patch } : item)));
  };

  const patchPresentCharacters = (
    nextChars: SceneCharacterAppearance[],
    extraPatch?: Partial<DirectorScenePlan>,
  ) => {
    if (!activePlan) return;
    const nextCast = extraPatch?.cast ?? activePlan.cast;
    const synced = syncPlanSlotsFromPresentCharacters(
      { ...activePlan, cast: nextCast },
      nextChars,
      { charName: st.charName, userName: currentUserName },
    );
    patchActivePlan({ ...extraPatch, ...synced });
  };

  const activeSegment = isMultiSegments
    ? (segments[activeIdx] ?? segments[0])
    : (segments[0] ?? { id: 'seg_0', text: st.selectedText, anchorText: st.anchorText || st.selectedText });

  const assembledPreview = useMemo(() => {
    if (!activePlan || st.mesId < 0) return null;
    try {
      const paraAnchor = activePlan.anchorText?.trim() || activeSegment?.anchorText || activeSegment?.text || st.anchorText || st.selectedText;
      return previewAssembledPromptForPlan(st.mesId, activePlan, paraAnchor, selectedModeId);
    } catch {
      return null;
    }
  }, [activePlan, activeSegment, st.mesId, st.anchorText, st.selectedText, selectedModeId, illustTick.value]);

  const copyAllPrompts = async () => {
    if (!drafts.length || st.mesId < 0) return;
    const blocks = drafts.map((plan, idx) => {
      const seg = segments[idx] ?? segments[0];
      const paraAnchor = plan.anchorText?.trim() || seg?.anchorText || seg?.text || st.anchorText || st.selectedText;
      let full = plan.sceneTags || '';
      try {
        full = previewAssembledPromptForPlan(st.mesId, plan, paraAnchor, selectedModeId).fullPrompt || full;
      } catch { /* fallback to sceneTags */ }
      return `【画面 ${idx + 1}${plan.captionZh ? ` · ${plan.captionZh}` : ''}】\n${full}`;
    });
    try {
      await navigator.clipboard.writeText(blocks.join('\n\n'));
      toast('success', `已一次性复制全部 ${drafts.length} 组完整正向生图词`);
    } catch {
      toast('error', '复制失败，请展开下方预览框手动复制');
    }
  };

  const copyActivePrompt = async () => {
    const text = assembledPreview?.fullPrompt || activePlan?.sceneTags || '';
    if (!text.trim()) {
      toast('warning', '当前还没有可复制的生图词');
      return;
    }
    try {
      await navigator.clipboard.writeText(text);
      toast('success', drafts.length > 1 ? `已复制「画面 ${activeIdx + 1}」的完整正向生图词` : '已复制完整正向生图词');
    } catch {
      toast('error', '复制失败，请展开下方预览框手动复制');
    }
  };

  const handleConfirmGenerate = async () => {
    if (!drafts.length || loading) return;
    let sourcePlans = drafts;
    // 若玩家在顶部「输入修改想法…」里填了新要求但忘了先点「副 API 改词」，直接点确认生图时自动先套用改词再出图，杜绝修改要求被静默丢弃！
    const pendingInstruction = instruction.trim();
    if (pendingInstruction) {
      toast('info', '正在先按你输入的修改想法更新生图词，完成后立即提交生图…', APP_NAME, { timeOut: 2600 });
      const refined = await runDraftGen({
        customInstruction: pendingInstruction,
        keepExistingForRefine: drafts.length > 0,
      });
      if (!refined || !refined.length) return;
      sourcePlans = refined;
    }
    const mesId = st.mesId;
    const fallbackAnchor = st.anchorText || st.selectedText;
    const finalPlans = sourcePlans.map((p, idx) => {
      const segForIdx = isMultiSegments ? segments[idx] : segments[0];
      const perSegAnchor = segForIdx?.anchorText || segForIdx?.text || fallbackAnchor;
      const synced = p.presentCharacters?.length
        ? syncPlanSlotsFromPresentCharacters(p, p.presentCharacters, {
            charName: st.charName,
            userName: currentUserName,
          })
        : {};
      return {
        ...p,
        ...synced,
        directorModeId: p.directorModeId || selectedModeId,
        anchorText: p.anchorText?.trim() || perSegAnchor,
      };
    });
    handleClose();
    toast('info', `已提交 ${finalPlans.length} 张分镜，正在请求生图接口…`, APP_NAME, { timeOut: 3000 });
    void generateIllustrationForMessage(mesId, {
      overridePlans: finalPlans,
      previewStyleIds: sourcePlans.map(previewStyleFor),
      ...(finalPlans.length === 1 ? { anchorOverride: finalPlans[0].anchorText || fallbackAnchor } : {}),
      directorModeId: selectedModeId,
    });
  };

  const presentList = activePlan?.presentCharacters ?? [];
  const presentNamesLower = new Set(presentList.map((c) => c.name.trim().toLowerCase()).filter(Boolean));
  const quickAddRoster = rosterEntries.filter((r) => !presentNamesLower.has(r.name.trim().toLowerCase())).slice(0, 6);

  const toolbar = (
    <div data-stn-part="tools" class="stm-sel-illust-toolbar" role="toolbar" aria-label="拆词渠道与张数设置">
      <div class="stm-subapi-bar">
        <span data-stn-part="badge" class={`stm-subapi-badge ${activeChannelOpt?.isSubApi ? 'is-sub' : 'is-main'}`}>
          {activeChannelOpt?.isSubApi ? '副 API' : '主 API'}
        </span>
        <TextChannelPicker options={channelOptions} value={savedChannelId} disabled={loading} onPick={next=>updateIllustConfig({selectionChannelId:next})} />
        {!activeChannelOpt?.isSubApi && (
          <button
            type="button"
            class="stm-subapi-cfg-btn"
            disabled={loading}
            title="前往「星绘 › 导演模型」配置独立副 API"
            onClick={() => {
              handleClose();
              openStarPaint('director');
            }}
          >
            配副 API
          </button>
        )}
      </div>

      <div class="stm-sel-illust-toolbar-right">
        {!mobile && <label class="stm-para-trig" title="切换本次划线生图的导演分镜构图风格（切换后自动按新模式重新拆词）">
          <span>分镜</span>
          <select data-stn-part="field"
            value={selectedModeId}
            disabled={loading}
            onChange={(e) => {
              const nextMode = (e.currentTarget as HTMLSelectElement).value;
              setSelectedModeId(nextMode);
              void runDraftGen({ overrideModeId: nextMode, keepExistingForRefine: false });
            }}
          >
            {modeOptions.map((m) => (
              <option key={m.id} value={m.id}>{m.shortLabel}</option>
            ))}
          </select>
        </label>}

        {isMultiSegments ? (
          <span data-stn-part="badge" class="stm-sel-multi-badge" title="同一楼多段一对一模式：单次调用同步拆解出全部选中段落的生图 Tag">
            <i class="fa-solid fa-layer-group" /> {segments.length} 段一对一
          </span>
        ) : (
          <label class="stm-para-trig" title="将所选文字拆解为几张不同机位的画面">
            <span>张数</span>
            <select data-stn-part="field"
              value={String(shotCount)}
              disabled={loading}
              onChange={(e) => {
                const n = Math.max(1, Math.min(4, Number((e.currentTarget as HTMLSelectElement).value) || 1));
                setShotCount(n);
                void runDraftGen({ nextCount: n, keepExistingForRefine: false });
              }}
            >
              <option value="1">1 张画面</option>
              <option value="2">2 张连贯分镜</option>
              <option value="3">3 张多机位</option>
              <option value="4">4 张分镜组图</option>
            </select>
          </label>
        )}

        <label class="stm-sel-illust-pref" title="取消勾选后，下次点「划线生图」将跳过此预览窗直接出图（可在星绘顶栏随时重开）">
          <input data-stn-part="check"
            type="checkbox"
            checked={cfg.selectionPreviewMode !== false}
            onChange={(e) => {
              const on = (e.currentTarget as HTMLInputElement).checked;
              updateIllustConfig({ selectionPreviewMode: on });
              if (!on) {
                toast('info', '已切换为划线直接生图；后续可在「星绘」顶栏随时恢复「划线先预览生词」。');
              }
            }}
          />
          <span>先预览生词</span>
        </label>
      </div>
    </div>
  );

  const quote = (<>
          <div class="stm-sel-illust-quote" title={activeSegment?.text || st.selectedText}>
            <div class="stm-sel-quote-head">
              <span class="stm-sel-illust-quote-k">
                {isMultiSegments ? `同楼多段选区（共 ${segments.length} 段 · 单次调用批量出词）` : mobile ? '选中剧情片段' : '选中片段'}
              </span>
              <div class="stm-sel-quote-acts">
                {floorParagraphs.length > 1 && (
                  <button
                    type="button"
                    class="stm-subapi-cfg-btn"
                    disabled={loading}
                    title="直接勾选本楼任意几段剧情，单次调用批量生成多组出图 Tag"
                    onClick={() => {
                      if (!pickerOpen && !pickerChecked.length) {
                        const matched = segments.map(s => floorParagraphs.findIndex(fp =>
                          fp === s.text || fp === s.anchorText || fp.includes(s.text))).filter(i => i >= 0);
                        setPickerChecked(matched.length ? [...new Set(matched)] : [0]);
                      }
                      setPickerOpen((v) => !v);
                    }}
                  >
                    <i class="fa-solid fa-list-check" /> {pickerOpen ? '收起段落表' : '+ 点选本楼多段'}
                  </button>
                )}
                <button
                  type="button"
                  class="stm-subapi-cfg-btn"
                  disabled={loading}
                  title="暂存当前已选片段回到聊天正文，继续自由框选其他句子追加"
                  onClick={handleReturnToChatSelectMore}
                >
                  <i class="fa-solid fa-highlighter" /> 回正文继续加选
                </button>
              </div>
            </div>

            {pickerOpen && floorParagraphs.length > 0 && (
              <div data-stn-part="subsection" class="stm-sel-para-picker">
                <div class="stm-sel-para-picker-head">
                  <label><input data-stn-part="check" type="checkbox" checked={merge} onChange={e=>setMerge(e.currentTarget.checked)} /> 相邻段合成一张</label>
                  <button
                    type="button"
                    class="stn-btn stn-btn-small stn-btn-primary"
                    disabled={!groups.length || groups.length > MAX_MULTI_SELECTION_PASSAGES || loading}
                    onClick={() => {
                      const ordered = groups;
                      const perShot = Object.fromEntries(groups.map(g => [g.id, Object.entries(notes)
                        .filter(([i]) => Number(i)>=g.first && Number(i)<=g.last)
                        .map(([,v])=>v.trim()).filter(Boolean).join('，')]));
                      setShotNotes(perShot);
                      setDrafts([]);
                      if (!ordered.length) return;
                      setSegments(ordered);
                      setPickerOpen(false);
                      setActiveIdx(0);
                      setShotCount(ordered.length);
                      void runDraftGen({ nextPassages: ordered, notes: perShot, nextCount: ordered.length, keepExistingForRefine: false });
                    }}
                  >
                    <i class="fa-solid fa-bolt" /> {groups.length > MAX_MULTI_SELECTION_PASSAGES ? '最多 ' + MAX_MULTI_SELECTION_PASSAGES + ' 组' : '解析 ' + groups.length + ' 组'}
                  </button>
                </div>
                <div class="stm-sel-para-picker-list">
                  {floorParagraphs.map((para, pIdx) => {
                    const checked = pickerChecked.includes(pIdx);
                    return (
                      <label key={pIdx} class={`stm-sel-para-opt ${checked ? 'is-checked' : ''}`}>
                        <input data-stn-part="check"
                          type="checkbox"
                          checked={checked}
                          onChange={() => {
                            setPickerChecked((prev) => {
                              if (prev.includes(pIdx)) return prev.filter(x => x !== pIdx);
                              return [...prev, pIdx];
                            });
                          }}
                        />
                        <span class="stm-sel-para-idx">P{pIdx + 1}</span>
                        <span class="stm-sel-para-txt">{para}</span>
                      </label>
                    );
                  })}
                </div>
                {groups.map((g,i) => <label key={g.id} class="stn-field">
                  第 {i+1} 组 · P{g.first+1}{g.last!==g.first && '–' + (g.last+1)}
                  <textarea class="text_pole" rows={2} placeholder="本组画面要求（可选）"
                    value={Object.entries(notes).filter(([n])=>+n>=g.first && +n<=g.last).map(([,v])=>v).filter(Boolean).join('，')}
                    onInput={e=>{
                      const next = {...notes};
                      for(let n=g.first;n<=g.last;n++) delete next[n];
                      next[g.first]=e.currentTarget.value;
                      setNotes(next);
                    }} />
                </label>)}
              </div>
            )}

            {isMultiSegments && (
              <div data-stn-part="segments" class="stm-sel-seg-bar" role="tablist" aria-label="已选多段原文">
                {segments.map((seg, sIdx) => {
                  const preview = seg.text.replace(/\s+/g, ' ').trim();
                  return (
                    <span key={seg.id} class={`stm-sel-seg-chip ${sIdx === activeIdx ? 'active' : ''}`}>
                      <button
                        type="button"
                        class="stm-sel-seg-pick"
                        onClick={() => setActiveIdx(Math.min(sIdx, Math.max(0, drafts.length - 1)))}
                        title={seg.text}
                      >
                        <b>片段 {sIdx + 1}</b>
                        <span>{preview.length > 14 ? `${preview.slice(0, 14)}…` : preview}</span>
                      </button>
                      {segments.length > 1 && !loading && (
                        <button data-stn-intent="remove" data-stn-part="icon"
                          type="button"
                          class="stm-sel-seg-del"
                          aria-label={`移除片段 ${sIdx + 1}`}
                          title="移除此片段与对应分镜"
                          onClick={() => {
                            const nextSegs = segments.filter((_, i) => i !== sIdx);
                            setSegments(nextSegs);
                            if (drafts.length === segments.length) {
                              const nextDrafts = drafts.filter((_, i) => i !== sIdx);
                              setDrafts(nextDrafts);
                              setActiveIdx((prev) => Math.max(0, Math.min(prev, nextDrafts.length - 1)));
                              setShotCount(nextDrafts.length || 1);
                            } else {
                              setActiveIdx(0);
                              setShotCount(nextSegs.length);
                              void runDraftGen({ nextPassages: nextSegs, nextCount: nextSegs.length, keepExistingForRefine: false });
                            }
                          }}
                        >
                          <i class="fa-solid fa-xmark" />
                        </button>
                      )}
                    </span>
                  );
                })}
              </div>
            )}

            {!mobile && <p>{activeSegment?.text || st.selectedText}</p>}
          </div>
  </>);
  const refinement = (<>
          <div data-stn-frame="card" class="stm-para-ai-box">
            <div class="stm-para-ai-head">
              <span><i class="fa-solid fa-wand-magic-sparkles" /> 让副 API 调整镜头与画面词（不耗生图点数）</span>
              {!mobile && drafts.length > 0 && !loading && (
                <button
                  type="button"
                  class="stm-subapi-cfg-btn"
                  title="不带旧草稿，围绕选中片段重新拆解一版全新的画面"
                  onClick={() => { void runDraftGen({ keepExistingForRefine: false }); }}
                >
                  <i class="fa-solid fa-rotate" /> 重新拆词
                </button>
              )}
            </div>
            <div class="stm-para-chips">
              {QUICK_SCENE_DIRECTIONS.map((d) => (
                <button
                  key={d.label}
                  type="button"
                  data-stn-action="choice" class="stm-para-chip"
                  disabled={loading}
                  title={d.prompt}
                  onClick={() => {
                    setInstruction(d.prompt);
                    void runDraftGen({ customInstruction: d.prompt, keepExistingForRefine: drafts.length > 0 });
                  }}
                >
                  {d.label}
                </button>
              ))}
            </div>
            <div class="stm-para-ai-row">
              <input data-stn-part="field"
                type="text"
                class="text_pole stn-input"
                placeholder="输入修改想法（如：改成仰视镜头、加上夜雨霓虹反光），留空直接换一版…"
                value={instruction}
                disabled={loading}
                onInput={(e) => setInstruction((e.currentTarget as HTMLInputElement).value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    void runDraftGen({ keepExistingForRefine: drafts.length > 0 });
                  }
                }}
              />
              {loading ? (
                <button data-stn-intent="stop"
                  type="button"
                  class="stn-btn stn-btn-danger stm-para-ai-btn"
                  onClick={cancelRequest}
                >
                  <i class="fa-solid fa-stop" />
                  <span>停止</span>
                </button>
              ) : (
                <button
                  type="button"
                  class="stn-btn stn-btn-primary stm-para-ai-btn"
                  onClick={() => { void runDraftGen({ keepExistingForRefine: drafts.length > 0 }); }}
                >
                  <i class="fa-solid fa-wand-magic-sparkles" />
                  <span>{drafts.length > 0 ? '副 API 改词' : '生成生图词'}</span>
                </button>
              )}
            </div>
            {appliedNote && !instruction.trim() && (
              <small class="stn-muted" style={{ display: 'block', marginTop: '4px' }}>
                ✓ 已将「{appliedNote.slice(0, 42)}{appliedNote.length > 42 ? '…' : ''}」融入下方分镜词条
              </small>
            )}
          </div>
  </>);
  const status = (<>
          {loading && drafts.length === 0 && (
            <div class="stm-sel-illust-status">
              <i class="fa-solid fa-spinner fa-spin" />
              <span>
                正在通过 <b>{activeChannelOpt?.shortLabel || '副 API'}</b>
                {isMultiSegments ? ` 单次调用拆解 ${segments.length} 段选区的生图 Tag…` : ' 拆解画面提示词…'}
              </span>
            </div>
          )}

          {errMsg && (
            <div class="stm-sel-illust-err">
              <span><i class="fa-solid fa-circle-exclamation" /> {errMsg}</span>
              <div class="stm-sel-illust-err-acts">
                <button data-stn-intent="retry" type="button" class="stn-btn stn-btn-small" onClick={() => { void runDraftGen({ keepExistingForRefine: false }); }}>
                  重试拆词
                </button>
                {drafts.length === 0 && (
                  <button
                    type="button"
                    class="stn-btn stn-btn-small stn-btn-quiet"
                    onClick={() => {
                      setErrMsg('');
                      setDrafts([createEmptyPlan(st.anchorText || st.selectedText, st.charName)]);
                      setActiveIdx(0);
                    }}
                  >
                    手动填写标签
                  </button>
                )}
              </div>
            </div>
          )}
  </>);
  const editor = (<>
          {activePlan && (
            <div class="stm-sel-illust-editor">
              <div class="stm-sel-illust-tabs">
                <div data-stn-part="segments" class="stm-sel-illust-tab-list" role="tablist">
                  {drafts.map((d, idx) => (
                    <button
                      key={idx}
                      type="button"
                      role="tab"
                      aria-selected={idx === activeIdx}
                      class={`stm-sel-illust-tab ${idx === activeIdx ? 'active' : ''}`}
                      onClick={() => setActiveIdx(idx)}
                    >
                      <span>画面 {idx + 1}</span>
                      {d.captionZh && <small>{d.captionZh.slice(0, 10)}</small>}
                    </button>
                  ))}
                </div>
                <div class="stm-sel-illust-tab-acts">
                  {!isMultiSegments && drafts.length < 4 && (
                    <button data-stn-intent="create"
                      type="button"
                      class="stm-subapi-cfg-btn"
                      title="复制当前画面并新增一个分镜槽位（最多 4 张）"
                      onClick={() => {
                        const clone: DirectorScenePlan = {
                          ...activePlan,
                          captionZh: `${activePlan.captionZh || '分镜'}（机位 ${drafts.length + 1}）`,
                          presentCharacters: activePlan.presentCharacters?.map((c) => ({ ...c })),
                        };
                        const next = [...drafts, clone];
                        setDrafts(next);
                        setActiveIdx(next.length - 1);
                        setShotCount(next.length);
                      }}
                    >
                      + 新增机位
                    </button>
                  )}
                  {!isMultiSegments && drafts.length > 1 && (
                    <button data-stn-intent="remove"
                      type="button"
                      class="stm-subapi-cfg-btn is-danger"
                      title="移除当前这张分镜"
                      onClick={() => {
                        const next = drafts.filter((_, idx) => idx !== activeIdx);
                        setDrafts(next);
                        setActiveIdx((prev) => Math.max(0, Math.min(prev, next.length - 1)));
                        setShotCount(next.length);
                      }}
                    >
                      移除此张
                    </button>
                  )}
                </div>
              </div>

              <div class="stm-sel-illust-grid">
                <label class="stm-sel-field">
                  <span>画面简述（中文备忘）</span>
                  <input data-stn-part="field"
                    type="text"
                    class="text_pole stn-input"
                    value={activePlan.captionZh || ''}
                    placeholder="如：窗边逆光侧影"
                    onInput={(e) => patchActivePlan({ captionZh: (e.currentTarget as HTMLInputElement).value })}
                  />
                </label>

                <label class="stm-sel-field">
                  <span>画幅方向</span>
                  <select data-stn-part="field"
                    class="text_pole stn-select"
                    value={activePlan.orientation || ''}
                    onChange={(e) => {
                      const v = (e.currentTarget as HTMLSelectElement).value;
                      patchActivePlan({ orientation: v === 'portrait' || v === 'landscape' ? v : undefined });
                    }}
                  >
                    <option value="">跟随星绘全局方向</option>
                    <option value="portrait">竖图（人物特写 / 半身）</option>
                    <option value="landscape">横图（双人互动 / 宽景）</option>
                  </select>
                </label>

                <label class="stm-sel-field">
                  <span>出镜构成</span>
                  <select data-stn-part="field"
                    class="text_pole stn-select"
                    value={activePlan.cast}
                    onChange={(e) => {
                      const nextCast = (e.currentTarget as HTMLSelectElement).value as CastKind;
                      if (presentList.length > 0 && nextCast !== 'scenery') {
                        patchPresentCharacters(presentList, { cast: nextCast });
                      } else {
                        patchActivePlan({ cast: nextCast });
                      }
                    }}
                  >
                    <option value="char">单人 / 角色主场</option>
                    <option value="both">双人或多人同框</option>
                    <option value="user">玩家主控单人</option>
                    <option value="scenery">纯风景 / 物品空镜</option>
                  </select>
                </label>
              </div>

              {activePlan.cast !== 'scenery' && (
                <div data-stn-part="subsection" class="stm-sel-chars-box">
                  <div class="stm-sel-chars-head">
                    <span>出场人物与神态动作（自动匹配角色库锁脸）</span>
                    <button data-stn-intent="create"
                      type="button"
                      class="stm-subapi-cfg-btn"
                      onClick={() => {
                        const nextChars = [...presentList, { name: '', dynamicTags: 'looking at viewer' }];
                        patchPresentCharacters(nextChars);
                      }}
                    >
                      + 添加人物
                    </button>
                  </div>

                  {quickAddRoster.length > 0 && (
                    <div class="stm-sel-roster-picks">
                      <small>点选加入在场角色：</small>
                      {quickAddRoster.map((r) => (
                        <button data-stn-intent="add"
                          key={r.id}
                          type="button"
                          data-stn-action="choice" class="stm-para-chip"
                          onClick={() => {
                            const nextChars = [...presentList, { name: r.name, dynamicTags: 'looking at viewer' }];
                            patchPresentCharacters(nextChars, {
                              cast: nextChars.length >= 2 ? 'both' : activePlan.cast,
                            });
                          }}
                        >
                          + {r.name}
                        </button>
                      ))}
                    </div>
                  )}

                  {presentList.length > 0 ? (
                    <div class="stm-sel-char-rows">
                      {presentList.map((ch, idx) => (
                        <div key={idx} class="stm-sel-char-row">
                          <input data-stn-part="field"
                            type="text"
                            class="text_pole stn-input stm-sel-char-name"
                            placeholder="角色真名"
                            value={ch.name}
                            onInput={(e) => {
                              const val = (e.currentTarget as HTMLInputElement).value;
                              const next = presentList.map((item, i) => (i === idx ? { ...item, name: val } : item));
                              patchPresentCharacters(next);
                            }}
                          />
                          <input data-stn-part="field"
                            type="text"
                            class="text_pole stn-input stm-sel-char-tags"
                            placeholder="本幕神态、动作、临时着装（英文 Tag，逗号分隔）"
                            value={ch.dynamicTags || ''}
                            onInput={(e) => {
                              const val = (e.currentTarget as HTMLInputElement).value;
                              const next = presentList.map((item, i) => {
                                if (i !== idx) return item;
                                // 手动微调人物 Tag 时自动清掉旧的角色级 nl，防止 NAI V4.5 自然语言旧句覆盖新改的 Tag
                                const { nl: _staleNl, ...rest } = item;
                                return { ...rest, dynamicTags: val };
                              });
                              patchPresentCharacters(next);
                            }}
                          />
                          <button data-stn-intent="remove" data-stn-part="icon"
                            type="button"
                            class="stm-sel-char-del"
                            title="从本张画面移除此人物"
                            onClick={() => {
                              const next = presentList.filter((_, i) => i !== idx);
                              patchPresentCharacters(next);
                            }}
                          >
                            <i class="fa-solid fa-xmark" />
                          </button>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div class="stm-sel-illust-grid two-col">
                      <label class="stm-sel-field">
                        <span>角色动态神态与动作词</span>
                        <input data-stn-part="field"
                          type="text"
                          class="text_pole stn-input"
                          value={activePlan.charDynamicTags || ''}
                          placeholder="如：smiling, leaning forward, holding umbrella"
                          onInput={(e) => {
                            const val = (e.currentTarget as HTMLInputElement).value;
                            const syncedPresent = syncPresentCharactersFromLegacySlot(
                              activePlan.presentCharacters,
                              'char',
                              val,
                              { charName: st.charName, userName: currentUserName, cast: activePlan.cast },
                            );
                            patchActivePlan({
                              charDynamicTags: val,
                              ...(syncedPresent ? { presentCharacters: syncedPresent } : {}),
                            });
                          }}
                        />
                      </label>
                      {(activePlan.cast === 'both' || activePlan.cast === 'user') && (
                        <label class="stm-sel-field">
                          <span>玩家主控动态动作词</span>
                          <input data-stn-part="field"
                            type="text"
                            class="text_pole stn-input"
                            value={activePlan.userDynamicTags || ''}
                            placeholder="如：from behind, reaching out"
                            onInput={(e) => {
                              const val = (e.currentTarget as HTMLInputElement).value;
                              const syncedPresent = syncPresentCharactersFromLegacySlot(
                                activePlan.presentCharacters,
                                'user',
                                val,
                                { charName: st.charName, userName: currentUserName, cast: activePlan.cast },
                              );
                              patchActivePlan({
                                userDynamicTags: val,
                                ...(syncedPresent ? { presentCharacters: syncedPresent } : {}),
                              });
                            }}
                          />
                        </label>
                      )}
                    </div>
                  )}
                </div>
              )}

              <div class="stm-sel-illust-grid two-col">
                <label class="stm-sel-field">
                  <span>构图机位与互动标签（英文 Tag）</span>
                  <textarea data-stn-part="field"
                    class="text_pole stm-sel-textarea"
                    rows={2}
                    value={activePlan.interactionTags || ''}
                    placeholder="如：cowboy shot, dutch angle, eye contact, depth of field"
                    onInput={(e) => patchActivePlan({ interactionTags: (e.currentTarget as HTMLTextAreaElement).value })}
                  />
                </label>

                <label class="stm-sel-field">
                  <span>环境背景与光影氛围（英文 Tag）</span>
                  <textarea data-stn-part="field"
                    class="text_pole stm-sel-textarea"
                    rows={2}
                    value={activePlan.sceneTags || ''}
                    placeholder="如：rainy night, neon lights, window reflection, cinematic lighting"
                    onInput={(e) => patchActivePlan({ sceneTags: (e.currentTarget as HTMLTextAreaElement).value })}
                  />
                </label>
              </div>

              <label class="stm-sel-field">
                <span>英文自然语言画面补充（NAI V4 / 对话式生图增强，选填）</span>
                <input data-stn-part="field"
                  type="text"
                  class="text_pole stn-input"
                  value={activePlan.nlSummary || ''}
                  placeholder="可留空；填写时将融合进最终自然语言画面描述中"
                  onInput={(e) => patchActivePlan({ nlSummary: (e.currentTarget as HTMLInputElement).value })}
                />
              </label>

              {assembledPreview && (
                <details class="stm-sel-illust-preview">
                  <summary>
                    <span>查看最终合成提示词（已自动拼入当前画师串与角色库锁脸词）</span>
                    <button data-stn-intent="copy"
                      type="button"
                      class="stm-subapi-cfg-btn"
                      onClick={(e) => {
                        e.preventDefault();
                        e.stopPropagation();
                        void copyActivePrompt();
                      }}
                    >
                      <i class="fa-solid fa-copy" /> 复制正向词
                    </button>
                  </summary>
                  {assembledPreview.sceneChoice && <small>{assembledPreview.sceneChoice.adult ? 'NSFW' : 'SFW'} · {assembledPreview.sceneChoice.backend} · {assembledPreview.sceneChoice.model} · {assembledPreview.sceneChoice.styleName}</small>}
                  <div data-stn-part="subsection" class="stm-sel-preview-box">
                    {assembledPreview.characterPrompts.length > 0 ? (
                      <>
                        <div>
                          <b>全局底包 (Base Prompt)：</b>
                          <code>{assembledPreview.basePrompt}</code>
                        </div>
                        <div class="stm-sel-preview-parts">
                          {assembledPreview.characterPrompts.map((cp, idx) => (
                            <div key={idx}>
                              <b>角色分区 {idx + 1}：</b>
                              <code>{cp.prompt}{cfg.naiNaturalLanguage && cp.nl ? `. ${cp.nl}` : ''}</code>
                            </div>
                          ))}
                        </div>
                      </>
                    ) : (
                      <code>{assembledPreview.fullPrompt}</code>
                    )}
                  </div>
                </details>
              )}
            </div>
          )}
  </>);
  const copyActions = (<>
          <div class="stm-para-foot-left">
            <button data-stn-intent="copy"
              type="button"
              class="stn-btn stn-btn-small stn-btn-quiet"
              disabled={!activePlan}
              onClick={() => { void copyActivePrompt(); }}
            >
              <i class="fa-solid fa-copy" /> {drafts.length > 1 ? `复制画面 ${activeIdx + 1} 词` : '仅复制生图词'}
            </button>
            {drafts.length > 1 && (
              <button data-stn-intent="copy"
                type="button"
                class="stn-btn stn-btn-small"
                onClick={() => { void copyAllPrompts(); }}
                title="一键复制本次批量解析出的全部正向生图 Tag"
              >
                <i class="fa-solid fa-layer-group" /> 复制全部 {drafts.length} 组词
              </button>
            )}
          </div>
  </>);

  if (mobile) {
    const onScreen: SceneCharacterAppearance[] = !activePlan || activePlan.cast==='scenery' ? [] :
      presentList.length ? presentList : [
        ...(activePlan.cast!=='user' && st.charName ? [{name:st.charName,dynamicTags:activePlan.charDynamicTags}] : []),
        ...(activePlan.cast!=='char' && currentUserName ? [{name:currentUserName,dynamicTags:activePlan.userDynamicTags}] : []),
      ];
    const people = new Map<string,string>();
    for (const name of [...onScreen.map(c=>c.name),...rosterEntries.map(c=>c.name),st.charName,currentUserName]) {
      if (name?.trim()) people.set(name.trim().toLowerCase(),name.trim());
    }
    const togglePerson = (name:string, selected:boolean) => {
      const next = selected
        ? onScreen.filter(c=>c.name.trim().toLowerCase()!==name.toLowerCase())
        : [...onScreen,{name,dynamicTags:'looking at viewer'}];
      if (!next.length) {
        patchActivePlan({cast:'scenery',presentCharacters:[],charDynamicTags:'',userDynamicTags:''});
        return;
      }
      patchPresentCharacters(next, {cast:next.length>1?'both':next[0].name===currentUserName?'user':'char'});
    };
    // 一个可编辑的公共词框对应两段原生字段。不要把人物分区、外貌和附加画风折回公共词里。
    const prompt = activePlan ? [activePlan.interactionTags,activePlan.sceneTags].filter(Boolean).join('\n') : '';
    const editPrompt = (raw:string) => {
      if (!activePlan) return;
      const split = raw.indexOf('\n');
      const sceneOnly = !activePlan.interactionTags && !!activePlan.sceneTags;
      const next = {
        ...activePlan,
        interactionTags:split>=0?raw.slice(0,split):sceneOnly?'':raw,
        sceneTags:split>=0?raw.slice(split+1):sceneOnly?raw:'',
      };
      setMobileText({plan:next,text:raw});
      setDrafts(previous=>previous.map((item,idx)=>idx===activeIdx?next:item));
    };
    return <IllustMobileSheet title="划线生词微调" onClose={handleClose}
      footer={<>
        <button class="sp-im-btn" type="button" onClick={handleClose}>取消</button>
        <button class="sp-im-btn primary" style={{flex:'0 1 auto',whiteSpace:'normal',height:'auto',minHeight:34}} type="button" disabled={loading||!drafts.length}
          onClick={()=>void handleConfirmGenerate()}>
          立即按此提示词出图{drafts.length>1?`（${drafts.length} 张）`:''}
        </button>
      </>}>
      <div data-stn-part="card" class="sp-im-card">
        <div class="sp-im-between"><b>选中剧情片段</b>
          <button type="button" class="sp-im-link" disabled={loading} onClick={handleReturnToChatSelectMore}>继续加选</button>
        </div>
        <div class="sp-im-selection-quote">{activeSegment?.text || st.selectedText}</div>
        {drafts.length>1 && <div class="sp-im-chips" aria-label="切换分镜">
          {drafts.map((_,idx)=><button type="button" key={idx} data-stn-action="choice" class="sp-im-chip" aria-pressed={idx===activeIdx}
            onClick={()=>setActiveIdx(idx)}>画面 {idx+1}</button>)}
        </div>}
      </div>
      <div data-stn-part="card" class="sp-im-card">
        <div class="sp-im-between"><b class="sp-im-card-title">导演拆词结果</b>
          <button data-stn-intent={loading ? 'stop' : undefined} class="sp-im-link" type="button" onClick={()=>loading?cancelRequest():void runDraftGen({keepExistingForRefine:false})}>
            {loading?'停止拆词':'重新拆词'}
          </button>
        </div>
        {status}
        {activePlan && <>
          <textarea data-stn-part="field" class="sp-im-input" aria-label="导演拆词结果" disabled={loading}
            value={mobileText?.plan===activePlan?mobileText.text:prompt} onInput={e=>editPrompt(e.currentTarget.value)}/>
          <div class="sp-im-between"><b>出镜角色 ({onScreen.length})</b>
            <button class="sp-im-link" type="button" disabled={loading} aria-expanded={choosingCast}
              onClick={()=>setChoosingCast(!choosingCast)}>{choosingCast?'收起':'选择角色 ▾'}</button>
          </div>
          {choosingCast && <div class="sp-im-chips">
            {[...people].map(([key,name])=>{
              const selected = onScreen.some(c=>c.name.trim().toLowerCase()===key);
              return <button type="button" data-stn-action="choice" class="sp-im-chip" key={key} aria-pressed={selected} disabled={loading}
                onClick={()=>togglePerson(name,selected)}><span>{selected?'✓ ':''}{name}</span></button>;
            })}
          </div>}
        </>}
        <label class="sp-im-field">本次分镜模式
          <select data-stn-part="field" class="sp-im-input" value={selectedModeId} disabled={loading} onChange={e=>{
            const nextMode=e.currentTarget.value;
            setSelectedModeId(nextMode);
            void runDraftGen({overrideModeId:nextMode,keepExistingForRefine:false});
          }}>
            {modeOptions.map(mode=><option key={mode.id} value={mode.id}>{mode.label}</option>)}
          </select>
        </label>
        {instruction.trim() && <div class="sp-im-sub">已填修改要求，出图前会先通过副 API 改词。</div>}
        <details class="sp-im-extra">
          <summary>多段、渠道与分镜细调</summary>
          <div class="sp-im-selection-tools">
            {quote}
            {toolbar}
            {refinement}
            {editor}
            {copyActions}
          </div>
        </details>
      </div>
    </IllustMobileSheet>;
  }

  return (
    <>
      <div data-stn-part="overlay" class="stm-para-backdrop" onMouseDown={() => { if (!loading) handleClose(); }} />
      <section data-stn-part="panel" data-stn-frame="card" class="stm-para-sheet stm-sel-illust-sheet stn-scope" role="dialog" aria-label="划线生词微调">
        <TitleBar
          icon="fa-palette"
          title={`划线生词微调 · #${st.mesId + 1} ${st.charName || ''}`}
          onClose={handleClose}
        />

        {toolbar}

        <div class="stm-para-body stm-sel-illust-body">
          {quote}

          {refinement}
          {status}
          {editor}
        </div>

        <div class="stm-para-foot">
          {copyActions}
          <div class="stm-para-foot-right">
            <button
              type="button"
              class="stn-btn stn-btn-small"
              onClick={handleReturnToChatSelectMore}
            >
              继续追加片段
            </button>
            <button
              type="button"
              class="stn-btn stn-btn-primary"
              disabled={loading || drafts.length === 0}
              onClick={handleConfirmGenerate}
            >
              <i class="fa-solid fa-palette" /> 立即出图（{drafts.length || 1} 张）
            </button>
          </div>
        </div>
      </section>
    </>
  );
}

export default SelectionIllustDialog;
