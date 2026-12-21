/**
 * 星港 · 星撰（写卡台）独立全屏角色卡创作与改卡工作台：
 * - 顶层三视图自由切换：
 *   1. 「星仔共创」（对话主舞台 · 默认首屏）：宽屏左主对话窗 + 右角色卡实时活页全貌；窄屏首屏直达星仔对话；
 *   2. 「表单精修」：六大模块完整手工编辑器（宽屏可同时展开右侧星仔侧栏辅助）；
 *   3. 「体检与试跑」：整卡六类静态体检 + 免建档纯内存多轮试跑；
 * - 星仔内置「新手带飞（四步循序采访 + 可点选灵感胶囊 + 步进落卡）」与「熟手共创（全卡自由漫谈 + 跨板块自动分拣多提案）」双模式；
 * - SSE 实时流式打字 + 聊天气泡内嵌跨板块提案卡（新稿干净阅读预览、改稿逐块红绿勾选采纳、多提案一键全采纳），对话全程不断片；
 * - 100% 零 Emoji、遵守防吞字与窄屏单一滚动宿主硬规范。
 */

import { MvuWorkbench } from './XingZhuanMvu';
import { WorkshopDialog, PocketWorkbench } from './XingZhuanWorkshop';
import { SwitchRow } from '../common';
import { useEffect, useMemo, useRef, useState } from 'preact/hooks';
import { WRITER_ASSISTANT_NAME, WRITER_NAME } from '../../core/name';
import { estimateTokens, matchSearch } from '../../core/text';
import {
  applyCardDiffHunks,
  computeCardDiffHunks,
  setHunkDecision,
  summarizeDiffHunks,
  type CardDiffHunk,
} from '../../core/xingzhuan/cardDiff';
import { runCardLint, type CardLintIssue } from '../../core/xingzhuan/cardLint';
import {
  countGreetings,
  type TrackedCardFieldKey,
  type XingZhuanDraft,
  type XingZhuanModuleId,
} from '../../core/xingzhuan/cardModel';
import {
  BEGINNER_GUIDE_STEPS,
  computeBeginnerGuideState,
  type BeginnerStepId,
  type XingZaiCoachMode,
  type XingZaiProposalItem,
  type XingZhuanWorkspaceView,
} from '../../core/xingzhuan/conversation';
import {
  extractImportableEntriesFromJson,
  formatWritingEntryPlacementLabel,
  getAllWritingEntries,
  normalizeWritingEntryPlacement,
  resolveActiveWritingEntries,
  WRITING_ENTRY_CATEGORY_META,
  type CustomWritingEntry,
  type ImportedEntryCandidate,
  type WritingEntryCategory,
  type WritingEntryPlacement,
  type WritingEntryRole,
} from '../../core/xingzhuan/writingEntries';
import { confirmText, currentCharacter, toast } from '../../st/st';
import { allCharacters, thumbnailUrl } from '../../tools/cards/cards';
import { resolveSubApiEndpoint } from '../../tools/illust/engine';
import { apiLiveTick } from '../../tools/studio/apiVault';
import {
  acceptAllMessageProposals,
  acceptMessageProposalItem,
  addWriterChatAttachments,
  applyChatAttachmentAsCover,
  applyWriterTransportPreset,
  cancelActiveCopilotRun,
  clearActiveWorkflowWritingEntries,
  clearActiveXingZaiThread,
  createNewWriterCard,
  currentTrialId,
  cycleXingZaiMascot,
  deleteCustomWritingEntry,
  deleteDraftById,
  deleteXingZaiMessage,
  deliverFromXingZaiDiscussion,
  detectWriterTransportPresetTier,
  discardMessageProposalItem,
  ensureXingZhuanInitialized,
  estimatePermanentCardTokens,
  executeWritebackToTavern,
  exportWriterTransportAsJsonText,
  getChatAttachmentPreviewUrl,
  getLoadedStChatPresetName,
  getXingZhuanPrefs,
  importCustomWritingEntries,
  importExternalFileToWriter,
  importWriterTransportFromJsonText,
  inspectWriterExternalJailbreakSources,
  isDraftDirtyFromBaseline,
  listStChatPresetNames,
  listWriterChannelOptions,
  loadDraftById,
  openTavernCardInWriter,
  preflightWritebackToTavern,
  removePendingWriterAttachment,
  rerollXingZaiAssistantMessage,
  resendEditedUserMessage,
  runXingZhuanTrialTurn,
  sendXingZaiTurn,
  syncWriterJailbreakFromBaiBai,
  syncWriterTransportFromChatu8,
  syncWriterTransportFromIllust,
  toggleXingZhuanWritingEntry,
  updateXingZhuanPrefs,
  upsertCustomWritingEntry,
  xzActiveBeginnerStep,
  xzActiveCoverBlob,
  xzActiveCoverUrl,
  xzActiveDraft,
  xzActiveHistory,
  xzActiveModule,
  xzActiveThread,
  xzAttachmentUrlTick,
  xzCopilotBusy,
  xzCopilotError,
  xzCopilotStatus,
  xzCustomWritingEntries,
  xzDraftList,
  xzFocusHint,
  xzFocusedField,
  xzFocusedItemId,
  xzPendingAttachments,
  xzSaveState,
  xzStreamingBubble,
  xzTick,
  resetTrial,
  xzTrialBusy,
  xzTrialError,
  xzTrialResult,
  xzWorkspaceView,
  xzWritebackBusy,
  type DirectorTailRole,
  type DirectorToolChoiceMode,
  type DirectorToolContextMode,
  type DirectorTransportPresetTier,
  type WritebackPreflightResult,
  type WriterPresetMode,
  type XingZhuanWriterPrefs,
} from '../../tools/xingzhuan/engine';
import { exportDraftAsJson, exportDraftAsPng } from '../../tools/xingzhuan/exportCard';
import { MoreMenu, type MoreItem } from '../Menu';
import { getXingZaiMascotMeta, XingZaiAvatar } from '../xingzhuanMascots';
import { SearchField } from '../SearchField';
import { SheetDock } from '../SheetDock';
import { useTouchStudio } from '../useStudioMobile';
import { requestedWriterAvatar } from '../views';
import { TextChannelPicker } from './StudioConnections';
import {
  CharacterModuleEditor,
  GreetingsModuleEditor,
  MetaModuleEditor,
  RegexModuleEditor,
  RulesModuleEditor,
  WorldbookModuleEditor,
  type AskCopilotTarget,
} from './XingZhuanEditors';

type MobilePaneId = 'ai' | 'edit' | 'nav' | 'preview';

const MODULE_NAV_ITEMS: ReadonlyArray<{
  id: XingZhuanModuleId;
  label: string;
  icon: string;
}> = [
  { id: 'meta', label: '封面与信息', icon: 'fa-id-card' },
  { id: 'character', label: '人物设定', icon: 'fa-user-pen' },
  { id: 'worldbook', label: '本卡世界书', icon: 'fa-book-atlas' },
  { id: 'rules', label: '创作规则', icon: 'fa-scale-balanced' },
  { id: 'greetings', label: '多开场白', icon: 'fa-comments' },
  { id: 'regex', label: '本卡正则', icon: 'fa-code' },
];

// ================================================ 弹窗：从酒馆角色库挑卡 ===

function TavernCardPickerModal({
  onPick,
  onClose,
}: {
  onPick: (avatar: string) => void;
  onClose: () => void;
}) {
  const [q, setQ] = useState('');
  const cards = useMemo(() => {
    const all = allCharacters();
    return all.filter((c) => matchSearch(q, String(c.name ?? ''), String(c.avatar ?? '')));
  }, [q]);

  return (
    <div data-stn-part="overlay" class="stm-xz-modal-backdrop" onMouseDown={onClose}>
      <div data-stn-part="panel" class="stm-xz-modal" role="dialog" aria-label="从酒馆角色库打开" onMouseDown={(e) => e.stopPropagation()}>
        <div data-stn-part="titlebar" class="stm-xz-modal-head">
          <span>从酒馆角色库挑一张卡</span>
          <button type="button" data-stn-part="icon" class="stm-xz-icon-btn" onClick={onClose} aria-label="关闭">
            <i class="fa-solid fa-xmark" aria-hidden="true" />
          </button>
        </div>
        <div class="stm-xz-modal-body">
          <SearchField
            class="stm-xz-input"
            value={q}
            onSearch={setQ}
            placeholder={`搜索酒馆中的角色卡（共 ${allCharacters().length} 张）…`}
          />
          {cards.length === 0 ? (
            <p class="stm-xz-hint">没有找到匹配的角色卡。</p>
          ) : (
            cards.slice(0, 80).map((c) => (
              <button
                key={String(c.avatar)}
                type="button"
                class="stm-xz-lint-row"
                style={{ alignItems: 'center' }}
                onClick={() => onPick(String(c.avatar))}
              >
                <span style={{ display: 'flex', alignItems: 'center', gap: '10px', minWidth: 0 }}>
                  <img
                    src={thumbnailUrl(String(c.avatar))}
                    alt=""
                    style={{ width: '36px', height: '36px', borderRadius: '8px', objectFit: 'cover', flexShrink: 0 }}
                  />
                  <span style={{ minWidth: 0 }}>
                    <b style={{ display: 'block', wordBreak: 'break-word' }}>
                      {String(c.name ?? c.avatar)}
                    </b>
                    <small class="stm-xz-hint">{String(c.avatar)}</small>
                  </span>
                </span>
                <span class="stm-xz-nav-meta">打开 ›</span>
              </button>
            ))
          )}
        </div>
      </div>
    </div>
  );
}

// ================================================ 弹窗：本地草稿箱管理 ===

function DraftsModal({
  activeDraft,
  onSelect,
  onDelete,
  onClose,
}: {
  activeDraft: XingZhuanDraft | null;
  onSelect: (draftId: string) => void;
  onDelete: (draftId: string) => void;
  onClose: () => void;
}) {
  const list = xzDraftList.value;
  return (
    <div data-stn-part="overlay" class="stm-xz-modal-backdrop" onMouseDown={onClose}>
      <div data-stn-part="panel" class="stm-xz-modal" role="dialog" aria-label="星撰本地草稿箱" onMouseDown={(e) => e.stopPropagation()}>
        <div data-stn-part="titlebar" class="stm-xz-modal-head">
          <span>本地草稿箱（共 {list.length} 份）</span>
          <button type="button" data-stn-part="icon" class="stm-xz-icon-btn" onClick={onClose} aria-label="关闭">
            <i class="fa-solid fa-xmark" aria-hidden="true" />
          </button>
        </div>
        <div class="stm-xz-modal-body">
          {list.length === 0 ? (
            <p class="stm-xz-hint">暂无本地草稿。</p>
          ) : (
            list.map((d) => {
              const isCur = d.draftId === activeDraft?.draftId;
              return (
                <div key={d.draftId} data-stn-frame="card" class="stm-xz-item-card" style={{ padding: '10px 12px' }}>
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '8px' }}>
                    <div style={{ minWidth: 0 }}>
                      <b style={{ fontSize: '13.5px' }}>
                        {d.name} {isCur ? '（当前）' : ''}
                      </b>
                      <div class="stm-xz-hint">
                        {d.sourceKind === 'tavern'
                          ? `关联酒馆：${d.sourceAvatar}`
                          : d.sourceKind === 'file'
                            ? '外部文件导入'
                            : '新建空白卡'}{' '}
                        · {d.entryCount} 条世界书 · {isCur ? countGreetings(activeDraft.greetings) : d.greetingCount} 条开场白
                      </div>
                    </div>
                    <div style={{ display: 'flex', gap: '6px', flexShrink: 0 }}>
                      {!isCur && (
                        <button
                          type="button"
                          data-stn-action="primary" class="stm-xz-btn sm primary"
                          onClick={() => onSelect(d.draftId)}
                        >
                          切换
                        </button>
                      )}
                      <button data-stn-intent="delete"
                        type="button"
                        class="stm-xz-btn sm ghost danger"
                        onClick={() => onDelete(d.draftId)}
                      >
                        删除
                      </button>
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
}

// ================================================ 弹窗：写回酒馆三方冲突与共享世界书确认 ===

function WritebackConfirmModal({
  preflight,
  onConfirm,
  onClose,
}: {
  preflight: WritebackPreflightResult;
  onConfirm: (choices: Partial<Record<TrackedCardFieldKey, 'local' | 'remote'>>) => void;
  onClose: () => void;
}) {
  const [choices, setChoices] = useState<Partial<Record<TrackedCardFieldKey, 'local' | 'remote'>>>(() => {
    const init: Partial<Record<TrackedCardFieldKey, 'local' | 'remote'>> = {};
    for (const c of preflight.conflicts) init[c.field] = 'local';
    return init;
  });

  return (
    <div data-stn-part="overlay" class="stm-xz-modal-backdrop" onMouseDown={onClose}>
      <div data-stn-part="panel" class="stm-xz-modal" role="dialog" aria-label="写回酒馆前确认" onMouseDown={(e) => e.stopPropagation()}>
        <div data-stn-part="titlebar" class="stm-xz-modal-head">
          <span>写回酒馆前请确认</span>
          <button type="button" data-stn-part="icon" class="stm-xz-icon-btn" onClick={onClose} aria-label="取消">
            <i class="fa-solid fa-xmark" aria-hidden="true" />
          </button>
        </div>

        <div class="stm-xz-modal-body">
          {preflight.sharedWorldOtherCards.length > 0 && (
            <div
              data-stn-frame="card" class="stm-xz-item-card"
              style={{ padding: '10px 12px', borderLeft: '3px solid var(--xz-amber)' }}
            >
              <b style={{ fontSize: '13px', display: 'block', marginBottom: '4px' }}>
                共享外部世界书提醒
              </b>
              <p class="stm-xz-hint">
                这张卡绑定的外部世界书同时还被以下角色卡引用：
                <b>{preflight.sharedWorldOtherCards.slice(0, 8).join('、')}</b>
                。写回世界书后，这些卡也会看到更新后的条目。
              </p>
            </div>
          )}

          {preflight.conflicts.length > 0 && (
            <>
              <p class="stm-xz-hint">
                检测到你在星撰编辑期间，酒馆那边也改过了以下 {preflight.conflicts.length} 个字段。请逐个选择要保留哪一版：
              </p>
              {preflight.conflicts.map((c) => {
                const picked = choices[c.field] ?? 'local';
                return (
                  <div key={c.field} data-stn-frame="card" class="stm-xz-item-card" style={{ padding: '10px 12px' }}>
                    <div class="stm-xz-field-head" style={{ marginBottom: '6px' }}>
                      <b>{c.label}</b>
                      <div data-stn-part="segments" class="stm-xz-seg">
                        <button
                          type="button"
                          aria-pressed={picked === 'local'}
                          class={picked === 'local' ? 'is-active' : ''}
                          onClick={() => setChoices((p) => ({ ...p, [c.field]: 'local' }))}
                        >
                          用星撰版
                        </button>
                        <button
                          type="button"
                          aria-pressed={picked === 'remote'}
                          class={picked === 'remote' ? 'is-active' : ''}
                          onClick={() => setChoices((p) => ({ ...p, [c.field]: 'remote' }))}
                        >
                          用酒馆版
                        </button>
                      </div>
                    </div>
                    <div class="stm-xz-diff-new" style={{ marginBottom: '4px', fontSize: '12px' }}>
                      星撰版：{c.localSummary}
                    </div>
                    <div class="stm-xz-diff-old" style={{ fontSize: '12px' }}>
                      酒馆当前版：{c.remoteSummary}
                    </div>
                  </div>
                );
              })}
            </>
          )}
        </div>

        <div class="stm-xz-modal-foot">
          <button type="button" data-stn-action="secondary" class="stm-xz-btn" onClick={onClose}>
            取消
          </button>
          <button
            type="button"
            data-stn-action="primary" class="stm-xz-btn primary"
            onClick={() => onConfirm(choices)}
          >
            确认按所选版本写回
          </button>
        </div>
      </div>
    </div>
  );
}

// ================================================ 预览、试跑与整卡体检面板 ===

function TrialRunBox({ draft }: { draft: XingZhuanDraft }) {
  const [greetIdx, setGreetIdx] = useState(xzTrialResult.value?.greetingIndex ?? 0);
  const [userMsg, setUserMsg] = useState('');
  const allGreetings = [draft.greetings.firstMes, ...draft.greetings.alternateGreetings];
  const trialRes = xzTrialResult.value;
  const busy = xzTrialBusy.value;
  const err = xzTrialError.value;

  return (
    <div data-stn-part="card" class="stm-xz-card">
      <div class="stm-xz-field-head">
        <span class="stm-xz-field-label">免建档多轮试跑（纯内存拼装，不写任何聊天存档）</span>
        <span data-stn-part="badge" class="stm-xz-tok-badge">仅走所选副 API</span>
      </div>

      {allGreetings.length > 1 && (
        <div class="stm-xz-chips">
          {allGreetings.map((_, idx) => (
            <button
              key={idx}
              type="button"
              data-stn-action="choice" class={`stm-xz-chip ${greetIdx === idx ? 'is-active' : ''}`}
              disabled={busy}
              onClick={async e => {
                if (idx === greetIdx) return;
                const button = e.currentTarget;
                if (trialRes && !await confirmText('切换开场白？', '切换后会清空试跑记录。', '切换')) return;
                if (!button.isConnected || xzActiveDraft.peek()?.greetings !== draft.greetings ||
                    xzTrialBusy.peek() || xzTrialResult.peek() !== trialRes) return;
                resetTrial();
                setGreetIdx(idx);
              }}
            >
              {idx === 0 ? '主开场白' : `备选 #${idx}`}
            </button>
          ))}
        </div>
      )}

      <div class="stm-xz-field">
        <textarea
          data-stn-part="field" class="stm-xz-textarea"
          style={{ minHeight: '76px' }}
          value={userMsg}
          disabled={busy}
          placeholder="输入一句玩家的开局回应或包含世界书触发词的试探发言…"
          onInput={(e) => setUserMsg(e.currentTarget.value)}
        />
        <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
          <button
            type="button"
            data-stn-action="primary" class="stm-xz-btn primary"
            disabled={busy}
            onClick={async () => {
              if (await runXingZhuanTrialTurn({userMessage:userMsg,greetingIndex:greetIdx})) setUserMsg('');
            }}
          >
            <i class="fa-solid fa-play" aria-hidden="true" />
            {busy ? '正在生成试跑回复…' : trialRes ? '继续试跑 · 第 ' + (trialRes.turns.length+1) + ' 轮' : '开始试跑'}
          </button>
        </div>
      </div>

      {busy && <button data-stn-intent="stop" type="button" data-stn-action="danger" class="stm-xz-btn" onClick={async () => {
        const id = currentTrialId();
        if (!await confirmText('停止并清空本次试跑？', '本次试跑记录会被清空。', '停止并清空')) return;
        if (currentTrialId() === id && xzActiveDraft.peek()?.draftId === draft.draftId) resetTrial();
      }}>停止并清空</button>}
      {err && (
        <p class="stm-xz-hint" style={{ color: 'var(--xz-red)' }}>
          {err}
        </p>
      )}

      {trialRes && (
        <div data-stn-frame="card" class="stm-xz-item-card" style={{ padding: '12px', display: 'flex', flexDirection: 'column', gap: '8px' }}>
          <div class="stm-xz-chips">
            <span data-stn-part="badge" class="stm-xz-status-pill is-dirty">
              携带常驻蓝灯：{trialRes.alwaysEntriesCount} 条
            </span>
            {trialRes.matchedGreenEntries.length > 0 ? (
              trialRes.matchedGreenEntries.map((m) => (
                <span key={m.id} data-stn-part="badge" class="stm-xz-status-pill is-synced">
                  命中绿灯「{m.comment}」（{m.matchedKeys.join('、')}）
                </span>
              ))
            ) : (
              <span data-stn-part="badge" class="stm-xz-status-pill">本轮未触发绿灯条目</span>
            )}
          </div>
          <div
            style={{
              whiteSpace: 'pre-wrap',
              lineHeight: '1.68',
              fontSize: '13px',
              padding: '8px 10px',
              borderRadius: '10px',
              background: 'var(--xz-card)',
            }}
          >
            {trialRes.turns.map((t,i)=><div key={i}><strong>第 {i+1} 轮 · 玩家</strong><p>{t.userMessage}</p><strong>{draft.meta.name || '角色'}</strong><p>{t.replyText}</p></div>)}
            <button data-stn-intent="delete" data-stn-action="danger" class="stm-xz-btn" type="button" disabled={busy} onClick={()=>{
              resetTrial();
            }}>清空试跑</button>
          </div>
          <span class="stm-xz-hint">
            试跑完成于 {trialRes.timestamp} · 未在酒馆创建任何聊天记录
          </span>
        </div>
      )}
    </div>
  );
}

function PreviewAndLintPane({
  draft,
  issues,
  onJumpIssue,
}: {
  draft: XingZhuanDraft;
  issues: readonly CardLintIssue[];
  onJumpIssue: (issue: CardLintIssue) => void;
}) {
  void xzTick.value;
  const prefs = getXingZhuanPrefs();
  const errors = issues.filter((i) => i.severity === 'error');
  const warnings = issues.filter((i) => i.severity === 'warning');
  const tokenStats = useMemo(() => estimatePermanentCardTokens(draft), [draft]);
  const coverUrl =
    xzActiveCoverUrl.value || (draft.sourceAvatar ? thumbnailUrl(draft.sourceAvatar) : '');

  return (
    <>
      <div data-stn-part="card" class="stm-xz-card">
        <div style={{ display: 'flex', gap: '12px', alignItems: 'center' }}>
          {coverUrl && (
            <img
              src={coverUrl}
              alt=""
              style={{ width: '54px', height: '81px', borderRadius: '9px', objectFit: 'cover', flexShrink: 0 }}
            />
          )}
          <div style={{ minWidth: 0 }}>
            <b style={{ fontSize: '15px' }}>{draft.meta.name || '未命名角色'}</b>
            <p class="stm-xz-hint" style={{ marginTop: '4px' }}>
              常驻提示词约 {tokenStats.total} Token · 世界书 {draft.worldbook.entries.length} 条 · 开场白{' '}
              {countGreetings(draft.greetings)} 条 · 正则 {draft.regexScripts.length} 条 · 创作规则开启{' '}
              {draft.rules.filter((r) => r.enabled).length} 项
            </p>
          </div>
        </div>
      </div>

      <div data-stn-part="card" class="stm-xz-card">
        <div class="stm-xz-field-head">
          <span class="stm-xz-field-label">
            整卡体检结果（{errors.length} 项错误 · {warnings.length} 项提醒）
          </span>
          <span class="stm-xz-hint">点击任意条目直达对应编辑位置</span>
        </div>

        <details class="stm-xz-fold">
          <summary>
            Token 提醒阈值设置
            <small>
              单字段 {prefs.singleFieldWarnTokens} / 常驻合计 {prefs.permanentTotalWarnTokens}
            </small>
          </summary>
          <div class="stm-xz-fold-body">
            <div class="stm-xz-grid-2">
              <div class="stm-xz-field">
                <span class="stm-xz-field-label">单字段提醒阈值 (Token)</span>
                <input
                  type="number"
                  min={200}
                  step={100}
                  data-stn-part="field" class="stm-xz-input"
                  value={prefs.singleFieldWarnTokens}
                  onInput={(e) =>
                    updateXingZhuanPrefs({
                      singleFieldWarnTokens: Math.max(200, Number.parseInt(e.currentTarget.value, 10) || 2500),
                    })
                  }
                />
              </div>
              <div class="stm-xz-field">
                <span class="stm-xz-field-label">常驻合计提醒阈值 (Token)</span>
                <input
                  type="number"
                  min={500}
                  step={200}
                  data-stn-part="field" class="stm-xz-input"
                  value={prefs.permanentTotalWarnTokens}
                  onInput={(e) =>
                    updateXingZhuanPrefs({
                      permanentTotalWarnTokens: Math.max(500, Number.parseInt(e.currentTarget.value, 10) || 6000),
                    })
                  }
                />
              </div>
            </div>
          </div>
        </details>

        {issues.length === 0 ? (
          <div data-stn-part="badge" class="stm-xz-status-pill is-synced" style={{ alignSelf: 'flex-start', padding: '6px 12px' }}>
            <i class="fa-solid fa-check" aria-hidden="true" />
            整卡静态体检全部通过，未发现宏拼写错误、空触发词或孤岛绿灯
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
            {errors.map((issue) => (
              <button
                key={issue.id}
                type="button"
                class="stm-xz-lint-row"
                onClick={() => onJumpIssue(issue)}
              >
                <div style={{ minWidth: 0 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '6px', marginBottom: '3px' }}>
                    <span class="stm-xz-lint-badge is-error">错误</span>
                    <b style={{ fontSize: '12.5px' }}>{issue.title}</b>
                  </div>
                  <p class="stm-xz-hint">{issue.detail}</p>
                </div>
                <span class="stm-xz-nav-meta">去修正 ›</span>
              </button>
            ))}
            {warnings.map((issue) => (
              <button
                key={issue.id}
                type="button"
                class="stm-xz-lint-row"
                onClick={() => onJumpIssue(issue)}
              >
                <div style={{ minWidth: 0 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '6px', marginBottom: '3px' }}>
                    <span class="stm-xz-lint-badge is-warning">提醒</span>
                    <b style={{ fontSize: '12.5px' }}>{issue.title}</b>
                  </div>
                  <p class="stm-xz-hint">{issue.detail}</p>
                </div>
                <span class="stm-xz-nav-meta">定位 ›</span>
              </button>
            ))}
          </div>
        )}
      </div>

      <PocketWorkbench key={draft.draftId} draft={draft} />
      <MvuWorkbench key={draft.draftId} draft={draft} />
      <TrialRunBox key={draft.draftId} draft={draft} />
    </>
  );
}

// ================================================ 气泡内嵌跨板块提案卡组件 ===

function InlineProposalCard({
  messageId,
  item,
  onJumpToForm,
}: {
  messageId: string;
  item: XingZaiProposalItem;
  onJumpToForm?: (mod: XingZhuanModuleId, itemId?: string) => void;
}) {
  const [expanded, setExpanded] = useState(false);
  const [hunks, setHunks] = useState<CardDiffHunk[] | null>(null);

  const ensureDiffHunks = () => {
    if (!item.isNewContent && !hunks) {
      setHunks(computeCardDiffHunks(item.baseText, item.proposedText, 'auto', 'accept'));
    }
  };

  const toggleExpand = () => {
    const next = !expanded;
    if (next) ensureDiffHunks();
    setExpanded(next);
  };

  const hunkSummary = hunks ? summarizeDiffHunks(hunks) : null;

  const handleAccept = () => {
    if (!item.isNewContent && hunks) {
      const merged = applyCardDiffHunks(hunks);
      void acceptMessageProposalItem(messageId, item.id, merged);
    } else {
      void acceptMessageProposalItem(messageId, item.id);
    }
  };

  const renderReadablePreview = () => {
    if (item.parsedWorldEntry) {
      const w = item.parsedWorldEntry;
      return (
        <div class="stm-xz-prop-preview">
          <div class="stm-xz-chips">
            <span class={`stm-xz-lamp ${w.mode === 'always' ? 'is-always' : 'is-keyword'}`}>
              {w.mode === 'always' ? '常驻蓝灯' : '关键词绿灯'}
            </span>
            {w.mode !== 'always' && (w.keys?.length ?? 0) > 0 && (
              <span data-stn-part="badge" class="stm-xz-tok-badge">
                触发词：{(w.keys ?? []).join('、')}
              </span>
            )}
          </div>
          <div class="stm-xz-prop-prose">{w.content ?? item.proposedText}</div>
        </div>
      );
    }
    if (item.parsedRegexRule) {
      const r = item.parsedRegexRule;
      return (
        <div class="stm-xz-prop-preview">
          <div data-stn-part="badge" class="stm-xz-tok-badge">匹配正则：{r.findRegex}</div>
          {r.replaceString && <div class="stm-xz-prop-prose">替换为：{r.replaceString}</div>}
        </div>
      );
    }
    return <div class="stm-xz-prop-prose">{item.proposedText}</div>;
  };

  return (
    <div data-stn-frame="card" class={`stm-xz-prop-card is-${item.status}`}>
      <div class="stm-xz-prop-head">
        <button
          type="button"
          class="stm-xz-prop-title-btn"
          onClick={toggleExpand}
          title={expanded ? '收起内容详情' : '展开查看完整提案内容或逐处对比'}
        >
          <span class="stm-xz-prop-chevron">{expanded ? '▾' : '▸'}</span>
          <span class="stm-xz-prop-badge">{item.targetLabel}</span>
          <span class="stm-xz-prop-summary">{item.summaryLine}</span>
        </button>

        <div class="stm-xz-prop-actions">
          {item.status === 'accepted' ? (
            <>
              <span class="stm-xz-prop-state is-accepted">已写入</span>
              {onJumpToForm && (
                <button
                  type="button"
                  class="stm-xz-btn sm ghost"
                  onClick={() => onJumpToForm(item.module, item.targetItemId)}
                >
                  查看表单
                </button>
              )}
            </>
          ) : item.status === 'discarded' ? (
            <>
              <span class="stm-xz-prop-state is-discarded">已略过</span>
              <button
                type="button"
                class="stm-xz-btn sm ghost"
                onClick={handleAccept}
              >
                重新采纳
              </button>
            </>
          ) : (
            <>
              <button
                type="button"
                class="stm-xz-btn sm ghost"
                onClick={toggleExpand}
              >
                {expanded ? '收起' : item.isNewContent ? '预览' : '对比'}
              </button>
              <button
                type="button"
                data-stn-action="primary" class="stm-xz-btn sm primary"
                onClick={handleAccept}
              >
                采纳写入
              </button>
              <button
                type="button"
                class="stm-xz-btn sm ghost danger"
                title="略过此项提案"
                onClick={() => void discardMessageProposalItem(messageId, item.id)}
              >
                略过
              </button>
            </>
          )}
        </div>
      </div>

      {expanded && (
        <div class="stm-xz-prop-body">
          {item.isNewContent ? (
            renderReadablePreview()
          ) : (
            <div class="stm-xz-diff-list">
              {hunkSummary && hunkSummary.totalChanges > 1 && item.status === 'pending' && (
                <div class="stm-xz-field-head">
                  <span class="stm-xz-hint">
                    已勾选 {hunkSummary.accepted} / {hunkSummary.totalChanges} 处改动
                  </span>
                </div>
              )}
              {(hunks ?? computeCardDiffHunks(item.baseText, item.proposedText, 'auto', 'accept')).map(
                (hunk, idx) => {
                  if (hunk.type === 'equal') {
                    return (
                      <div key={hunk.id} class="stm-xz-hunk-equal">
                        {hunk.text}
                      </div>
                    );
                  }
                  const accepted = hunk.decision === 'accept';
                  return (
                    <div key={hunk.id} class="stm-xz-hunk-change">
                      {item.status === 'pending' && (hunks?.filter((h) => h.type !== 'equal').length ?? 0) > 1 && (
                        <div class="stm-xz-hunk-bar">
                          <span>改动 #{idx + 1}</span>
                          <div data-stn-part="segments" class="stm-xz-seg is-compact">
                            <button
                              type="button"
                              aria-pressed={accepted}
                              class={accepted ? 'is-active' : ''}
                              onClick={() =>
                                setHunks((prev) => (prev ? setHunkDecision(prev, hunk.id, 'accept') : prev))
                              }
                            >
                              采纳此段
                            </button>
                            <button
                              type="button"
                              aria-pressed={!accepted}
                              class={!accepted ? 'is-active' : ''}
                              onClick={() =>
                                setHunks((prev) => (prev ? setHunkDecision(prev, hunk.id, 'reject') : prev))
                              }
                            >
                              保留原样
                            </button>
                          </div>
                        </div>
                      )}
                      {hunk.oldText && (
                        <div class={`stm-xz-diff-old ${accepted ? 'is-dim' : ''}`}>
                          - {hunk.oldText}
                        </div>
                      )}
                      {hunk.newText && (
                        <div class={`stm-xz-diff-new ${!accepted ? 'is-dim' : ''}`}>
                          + {hunk.newText}
                        </div>
                      )}
                    </div>
                  );
                },
              )}
            </div>
          )}

          {item.status === 'pending' && (
            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '8px' }}>
              <button type="button" data-stn-action="primary" class="stm-xz-btn sm primary" onClick={handleAccept}>
                <i class="fa-solid fa-check" aria-hidden="true" />
                {item.isNewContent ? `确认写入「${item.targetLabel}」` : `按勾选应用到「${item.targetLabel}」`}
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

// ================================================== 写作条目开关与自定义抽屉 ===

function WritingEntriesDrawer({
  enabledIds,
  customEntries,
  onClose,
}: {
  enabledIds: readonly string[];
  customEntries: readonly CustomWritingEntry[];
  onClose: () => void;
}) {
  const [activeTab, setActiveTab] = useState<WritingEntryCategory>('workflow');
  const [expandedPromptId, setExpandedPromptId] = useState<string | null>(null);

  // 新建 / 编辑自定义条目表单状态
  const [editingCustomId, setEditingCustomId] = useState<string | null>(null);
  const [showCustomForm, setShowCustomForm] = useState(false);
  const [customLabel, setCustomLabel] = useState('');
  const [customRole, setCustomRole] = useState<WritingEntryRole>('workflow');
  const [customPlacement, setCustomPlacement] = useState<WritingEntryPlacement>('system');
  const [customDesc, setCustomDesc] = useState('');
  const [customPrompt, setCustomPrompt] = useState('');

  // 从酒馆预设 / 世界书 JSON 文件勾选导入候选状态
  const [importCandidates, setImportCandidates] = useState<ImportedEntryCandidate[] | null>(null);
  const [selectedImportKeys, setSelectedImportKeys] = useState<string[]>([]);
  const [importGroup, setImportGroup] = useState('');
  const importGroups = [...new Set(importCandidates?.flatMap(c => c.group ? [c.group] : []))];
  const presetFileRef = useRef<HTMLInputElement>(null);

  const allEntries = useMemo(() => getAllWritingEntries(customEntries), [customEntries]);
  const enabledSet = useMemo(() => new Set(enabledIds), [enabledIds]);
  const resolved = useMemo(
    () => resolveActiveWritingEntries(enabledIds, customEntries),
    [enabledIds, customEntries],
  );

  const activeCategoryMeta =
    WRITING_ENTRY_CATEGORY_META.find((c) => c.id === activeTab) ?? WRITING_ENTRY_CATEGORY_META[0];
  const categoryItems = useMemo(
    () => allEntries.filter((e) => e.category === activeTab),
    [allEntries, activeTab],
  );

  const openCreateCustomForm = () => {
    setEditingCustomId(null);
    setCustomLabel('');
    setCustomRole('workflow');
    setCustomPlacement('system');
    setCustomDesc('');
    setCustomPrompt('');
    setShowCustomForm(true);
  };

  const openEditCustomForm = (item: CustomWritingEntry) => {
    setEditingCustomId(item.id);
    setCustomLabel(item.label);
    setCustomRole(item.role);
    setCustomPlacement(normalizeWritingEntryPlacement(item.placement));
    setCustomDesc(item.shortDesc);
    setCustomPrompt(item.prompt);
    setShowCustomForm(true);
  };

  const handleSaveCustomEntry = async () => {
    const saved = await upsertCustomWritingEntry(
      {
        ...(editingCustomId ? { id: editingCustomId } : {}),
        label: customLabel,
        role: customRole,
        placement: customPlacement,
        shortDesc: customDesc,
        prompt: customPrompt,
      },
      true,
    );
    if (saved) {
      setShowCustomForm(false);
      setEditingCustomId(null);
      toast('success', `已保存并启用条目「${saved.label}」`);
    }
  };

  const handlePickPresetJson = async (file: File | undefined) => {
    if (!file) return;
    try {
      const raw = await file.text();
      const candidates = extractImportableEntriesFromJson(raw);
      if (candidates.length === 0) {
        toast('warning', '未在该 JSON 中识别到可导入的预设提示词或世界书条目');
        return;
      }
      setImportCandidates(candidates);
      setImportGroup('');
      setSelectedImportKeys(candidates.filter(c => c.sourceEnabled !== false).map(c => c.key));
      setActiveTab('custom');
    } catch (err) {
      toast('error', `解析 JSON 失败：${(err as Error)?.message ?? '格式错误'}`);
    }
  };

  const handleConfirmImport = async () => {
    if (!importCandidates) return;
    const picked = importCandidates.filter((c) => selectedImportKeys.includes(c.key));
    if (picked.length === 0) {
      toast('warning', '请至少勾选 1 条要导入的条目');
      return;
    }
    const conflicts = picked.filter(c => customEntries.some(e => e.label === c.label));
    if (conflicts.length && !await confirmText('更新已有条目？',
      `这些条目的内容会被替换，并保留当前开关：${conflicts.map(c => c.label).join('、')}`, '更新并导入')) return;
    const count = await importCustomWritingEntries(picked, false);
    setImportCandidates(null);
    setSelectedImportKeys([]);
    toast('success', `已导入 ${count} 条写作条目，新条目默认关闭`);
  };

  return (
    <div class="stm-xz-entries-drawer">
      <div class="stm-xz-entries-top">
        <div class="stm-xz-entries-status">
          <span class={`stm-xz-mode-tag ${resolved.isManualWorkflowActive ? 'is-manual' : 'is-auto'}`}>
            {resolved.isManualWorkflowActive ? '手动工序优先生效中' : '工序智能兜底中'}
          </span>
          <span class="stm-xz-hint">
            {resolved.isManualWorkflowActive
              ? `已开 ${resolved.activeWorkflowEntries.length} 项工序 + ${resolved.activeGuardrailEntries.length} 项护栏${resolved.activeTailEntries.length > 0 ? ` + ${resolved.activeTailEntries.length} 项尾置/预填` : ''} · 约 ${resolved.totalTokens} Token`
              : `工序随聊天话题自动挂载 + 已叠加 ${resolved.activeGuardrailEntries.length} 项文风护栏${resolved.activeTailEntries.length > 0 ? ` + ${resolved.activeTailEntries.length} 项尾置/预填` : ''} · 约 ${resolved.totalTokens} Token`}
          </span>
        </div>
        <div class="stm-xz-row-actions">
          {resolved.isManualWorkflowActive && (
            <button
              type="button"
              class="stm-xz-btn sm ghost"
              title="关闭所有手动开启的专项工序（保留已勾选的文风护栏），让星仔恢复按话题自动兜底"
              onClick={() => clearActiveWorkflowWritingEntries()}
            >
              关闭工序切回自动
            </button>
          )}
          <button type="button" class="stm-xz-btn sm ghost" onClick={onClose}>
            收起
          </button>
        </div>
      </div>

      {/* 四大分类切换栏 */}
      <div data-stn-part="segments" class="stm-xz-entries-tabs" role="tablist" aria-label="写作条目分组">
        {WRITING_ENTRY_CATEGORY_META.map((cat) => {
          const allInCat = allEntries.filter((e) => e.category === cat.id);
          const onInCat = allInCat.filter((e) => enabledSet.has(e.id)).length;
          const isCur = activeTab === cat.id;
          return (
            <button
              key={cat.id}
              type="button"
              role="tab"
              aria-selected={isCur}
              class={`stm-xz-entry-tab ${isCur ? 'is-active' : ''} ${onInCat > 0 ? 'has-on' : ''}`}
              onClick={() => setActiveTab(cat.id)}
            >
              <span>{cat.label}</span>
              <span class="stm-xz-entry-tab-count">
                {onInCat}/{allInCat.length}
              </span>
            </button>
          );
        })}
      </div>

      <div class="stm-xz-entries-cat-note">
        <span data-stn-part="badge" class="stm-xz-entry-role-pill">{activeCategoryMeta.badge}</span>
        <span>{activeCategoryMeta.hint}</span>
      </div>

      {/* 自定义与导入分类专属工具栏 */}
      {activeTab === 'custom' && (
        <div data-stn-part="tools" class="stm-xz-custom-toolbar">
          <button data-stn-intent="create" type="button" data-stn-action="primary" class="stm-xz-btn sm primary" onClick={openCreateCustomForm}>
            + 新建自定义条目
          </button>
          <button data-stn-intent="import"
            type="button"
            data-stn-action="secondary" class="stm-xz-btn sm"
            title="支持直接选择酒馆聊天预设 JSON（如明月秋青、造物工坊预设）或世界书 JSON，自动清洗注释宏并勾选导入"
            onClick={() => presetFileRef.current?.click()}
          >
            从预设 / 世界书 JSON 导入
          </button>
          <input
            ref={presetFileRef}
            type="file"
            accept=".json,application/json"
            style={{ display: 'none' }}
            onChange={(e) => {
              const f = (e.currentTarget as HTMLInputElement).files?.[0];
              void handlePickPresetJson(f);
              e.currentTarget.value = '';
            }}
          />
        </div>
      )}

      {/* 预设/世界书 JSON 候选勾选导入面板 */}
      {activeTab === 'custom' && importCandidates && (
        <div data-stn-frame="card" class="stm-xz-import-box">
          <div class="stm-xz-field-head">
            <span class="stm-xz-label">
              识别到 {importCandidates.length} 条可导入条目（已选 {selectedImportKeys.length} 条）
            </span>
            <div class="stm-xz-row-actions">
              <button type="button" data-stn-action="choice" class="stm-xz-btn sm ghost"
                onClick={() => setSelectedImportKeys(importCandidates.filter(c => c.sourceEnabled !== false).map(c => c.key))}>
                按原开关
              </button>
              <button
                type="button"
                class="stm-xz-btn sm ghost"
                onClick={() => setSelectedImportKeys(importCandidates.map((c) => c.key))}
              >
                全选
              </button>
              <button
                type="button"
                class="stm-xz-btn sm ghost"
                onClick={() => setSelectedImportKeys([])}
              >
                全不选
              </button>
              <button data-stn-intent="import" type="button" data-stn-action="primary" class="stm-xz-btn sm primary" onClick={() => void handleConfirmImport()}>
                导入所选 ({selectedImportKeys.length})
              </button>
              <button
                type="button"
                class="stm-xz-btn sm ghost"
                onClick={() => {
                  setImportCandidates(null);
                  setSelectedImportKeys([]);
                }}
              >
                取消
              </button>
            </div>
          </div>
          {importGroups.length > 0 && <div class="stm-xz-row-actions">
            <select data-stn-part="field" class="stm-xz-input" value={importGroup} aria-label="筛选原预设分组"
              onChange={e => setImportGroup(e.currentTarget.value)}>
              <option value="">全部分组</option>
              {importGroups.map(group => <option key={group} value={group}>{group}</option>)}
            </select>
            {importGroup && <button type="button" data-stn-action="choice" class="stm-xz-btn sm ghost"
              onClick={() => setSelectedImportKeys(importCandidates.filter(c => c.group === importGroup).map(c => c.key))}>仅选本组</button>}
          </div>}
          <div class="stm-xz-import-list">
            {importCandidates.filter(c => !importGroup || c.group === importGroup).map((cand) => {
              const checked = selectedImportKeys.includes(cand.key);
              return (
                <label key={cand.key} class={`stm-xz-import-item ${checked ? 'is-checked' : ''}`}>
                  <input data-stn-part="check"
                    type="checkbox"
                    checked={checked}
                    onChange={() => {
                      setSelectedImportKeys((prev) =>
                        prev.includes(cand.key)
                          ? prev.filter((k) => k !== cand.key)
                          : [...prev, cand.key],
                      );
                    }}
                  />
                  <div class="stm-xz-import-meta">
                    <div class="stm-xz-import-title-row">
                      <b>{cand.group && `${cand.group} · `}{cand.label}</b>
                      <span data-stn-part="badge" class="stm-xz-token-pill">
                        {cand.placement !== 'system'
                          ? formatWritingEntryPlacementLabel(cand.placement)
                          : cand.role === 'workflow'
                            ? '专项工序'
                            : '叠加护栏'}{' '}
                        · 约 {cand.tokens}T
                      </span>
                    </div>
                    <span class="stm-xz-hint">{cand.sourceEnabled ? '原启用' : '原停用'} · {cand.shortDesc}</span>
                  </div>
                </label>
              );
            })}
          </div>
        </div>
      )}

      {/* 新建 / 编辑自定义条目内联表单 */}
      {activeTab === 'custom' && showCustomForm && (
        <div class="stm-xz-custom-form">
          <div class="stm-xz-grid-2">
            <div class="stm-xz-field">
              <span class="stm-xz-label">条目名称</span>
              <input
                data-stn-part="field" class="stm-xz-input"
                value={customLabel}
                placeholder="例如：古风权谋台词调校 / 私房调色盘模板"
                onInput={(e) => setCustomLabel((e.currentTarget as HTMLInputElement).value)}
              />
            </div>
            <div class="stm-xz-field">
              <span class="stm-xz-label">生效机制</span>
              <select
                data-stn-part="field" aria-label="生效机制" class="stm-xz-input stm-xz-select"
                value={customRole}
                disabled={customPlacement !== 'system'}
                onChange={(e) =>
                  setCustomRole((e.currentTarget as HTMLSelectElement).value as WritingEntryRole)
                }
              >
                <option value="workflow">专项工序（开启时接管星仔工序流程）</option>
                <option value="guardrail">叠加护栏 / 框架词条（始终叠加生效）</option>
              </select>
            </div>
          </div>
          <div class="stm-xz-field">
            <span class="stm-xz-label">消息流挂载位置</span>
            <select
              data-stn-part="field"
              aria-label="消息流挂载位置"
              class="stm-xz-input stm-xz-select"
              value={customPlacement}
              onChange={(e) => {
                const nextPlace = (e.currentTarget as HTMLSelectElement).value as WritingEntryPlacement;
                setCustomPlacement(nextPlace);
                if (nextPlace !== 'system') setCustomRole('guardrail');
              }}
            >
              <option value="system">前置 System（拼入顶层系统提示词，默认）</option>
              <option value="tail_system">尾置 System（追加在当轮用户发言之后）</option>
              <option value="tail_user">尾置 User（作为末尾用户补充指令发送）</option>
              <option value="tail_assistant">末尾 Assistant 预填（适合思维链引导或回复开头预填）</option>
            </select>
          </div>
          <div class="stm-xz-field">
            <span class="stm-xz-label">一句话备注（选填）</span>
            <input
              data-stn-part="field" class="stm-xz-input"
              value={customDesc}
              placeholder="简述这条指令适合在什么场景下打开"
              onInput={(e) => setCustomDesc((e.currentTarget as HTMLInputElement).value)}
            />
          </div>
          <div class="stm-xz-field">
            <span class="stm-xz-label">注入给{WRITER_ASSISTANT_NAME}的指导提示词正文</span>
            <textarea
              data-stn-part="field" class="stm-xz-textarea"
              rows={5}
              value={customPrompt}
              placeholder="直接写明希望星仔遵守的引导步骤、结构模板或禁词规范…"
              onInput={(e) => setCustomPrompt((e.currentTarget as HTMLTextAreaElement).value)}
            />
          </div>
          <div class="stm-xz-row-actions">
            <button data-stn-intent="save" type="button" data-stn-action="primary" class="stm-xz-btn sm primary" onClick={() => void handleSaveCustomEntry()}>
              保存并启用
            </button>
            <button
              type="button"
              class="stm-xz-btn sm ghost"
              onClick={() => {
                setShowCustomForm(false);
                setEditingCustomId(null);
              }}
            >
              取消
            </button>
          </div>
        </div>
      )}

      {/* 当前分组条目开关列表 */}
      <div class="stm-xz-entries-list">
        {categoryItems.length === 0 ? (
          <p class="stm-xz-hint" style={{ padding: '10px 4px' }}>
            暂无自定义写作条目。你可以点击上方「+ 新建自定义条目」，或把本地写卡预设 / 世界书 JSON 导进来按需开关。
          </p>
        ) : (
          categoryItems.map((entry) => {
            const isOn = enabledSet.has(entry.id);
            const isExpanded = expandedPromptId === entry.id;
            const entryTokens = estimateTokens(entry.prompt);
            const rawCustom =
              entry.category === 'custom'
                ? customEntries.find((c) => c.id === entry.id)
                : undefined;
            return (
              <div key={entry.id} class={`stm-xz-entry-item ${isOn ? 'is-on' : ''}`}>
                <div class="stm-xz-entry-row">
                  <SwitchRow
                    checked={isOn}
                    class="stm-xz-entry-toggle-hit"
                    onToggle={() => toggleXingZhuanWritingEntry(entry.id)}
                  >
                    <div class="stm-xz-entry-main">
                      <div class="stm-xz-entry-title-line">
                        <span class="stm-xz-entry-title">{entry.label}</span>
                        {entry.category === 'custom' && (
                          <span class="stm-xz-entry-role-mini">
                            {entry.placement && entry.placement !== 'system'
                              ? formatWritingEntryPlacementLabel(entry.placement)
                              : entry.role === 'workflow'
                                ? '工序'
                                : '护栏'}
                          </span>
                        )}
                        <span class="stm-xz-entry-tok">~{entryTokens}T</span>
                      </div>
                      <span class="stm-xz-entry-desc">{entry.group && `${entry.group} · `}{entry.shortDesc}</span>
                    </div>
                  </SwitchRow>
                  <div class="stm-xz-entry-actions">
                    <button
                      type="button"
                      data-stn-action="tool" class="stm-xz-msg-tool-btn"
                      onClick={() =>
                        setExpandedPromptId((prev) => (prev === entry.id ? null : entry.id))
                      }
                    >
                      {isExpanded ? '收起' : '查看'}
                    </button>
                    {rawCustom && (
                      <>
                        <button
                          type="button"
                          data-stn-action="tool" class="stm-xz-msg-tool-btn"
                          onClick={() => openEditCustomForm(rawCustom)}
                        >
                          编辑
                        </button>
                        <button data-stn-intent="delete"
                          type="button"
                          class="stm-xz-msg-tool-btn is-danger"
                          onClick={() => void deleteCustomWritingEntry(rawCustom.id)}
                        >
                          删除
                        </button>
                      </>
                    )}
                  </div>
                </div>
                {isExpanded && <pre class="stm-xz-entry-preview">{entry.prompt}</pre>}
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}

// ================================================ 写卡台预设挂载与 ToolCall 传输层面板 ===

function WriterTransportControlBox({ prefs }: { prefs: XingZhuanWriterPrefs }) {
  const importFileRef = useRef<HTMLInputElement>(null);
  const presetNames = useMemo(() => listStChatPresetNames(), [prefs.presetMode]);
  const loadedPresetName = useMemo(() => getLoadedStChatPresetName(), [prefs.presetMode]);
  const extSources = inspectWriterExternalJailbreakSources();
  const transport = prefs.writerTransport;
  const activeTier = detectWriterTransportPresetTier(transport);
  const hasCustomJb = prefs.jailbreakPrompt.trim().length > 0;

  const patchTransport = (updater: (cur: XingZhuanWriterPrefs['writerTransport']) => XingZhuanWriterPrefs['writerTransport']) => {
    const cur = getXingZhuanPrefs().writerTransport;
    updateXingZhuanPrefs({ writerTransport: updater(cur) });
  };

  const handleImportJsonFiles = async (files: FileList | null) => {
    if (!files || files.length === 0) return;
    try {
      const labels: string[] = [];
      for (const file of Array.from(files)) {
        const txt = await file.text();
        const { kind } = importWriterTransportFromJsonText(txt);
        labels.push(kind === 'both' ? '完整 Tool + Tail' : kind === 'tool' ? 'Tool 函数配置' : 'Tail 末尾预填');
      }
      toast('success', `已导入并适配写卡台传输配置：${labels.join(' + ')}`);
    } catch (err) {
      toast('error', `导入失败：${(err as Error)?.message ?? 'JSON 格式有误'}`);
    }
  };

  const handleExportJson = () => {
    const json = exportWriterTransportAsJsonText();
    const blob = new Blob([json], { type: 'application/json;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'xingzhuan-tool-transport.json';
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  };

  const handlePickTier = (tier: DirectorTransportPresetTier) => {
    applyWriterTransportPreset(tier, true);
    const tierName = tier === 'heavy' ? '标准单流档' : tier === 'sandbox' ? '沙盒挂载档' : '轻量双槽档';
    toast('success', `已启用写卡台「${tierName}」ToolCall 与末尾预填`);
  };

  const handleSyncFromIllust = () => {
    const { syncedJailbreak } = syncWriterTransportFromIllust();
    toast(
      'success',
      syncedJailbreak
        ? '已同步星绘的 ToolCall、末尾预填与自定义前置破限词'
        : '已同步星绘当前的 ToolCall 与末尾预填传输配置',
    );
  };

  const handleSyncFromChatu8 = () => {
    const res = syncWriterTransportFromChatu8();
    if (!res.found) {
      toast(
        'info',
        '当前酒馆账户未检测到已安装的智绘姬 (st-chatu8) 配置；若有智绘姬导出的文件，可直接点「导入 Tool/Tail JSON」',
      );
      return;
    }
    if (!res.syncedTool && !res.syncedTail) {
      toast('info', '已检测到智绘姬 (st-chatu8)，但其中尚未保存自定义 ToolCall 或 Tail 末尾消息');
      return;
    }
    const parts: string[] = [];
    if (res.syncedTool) parts.push('ToolCall 函数参数');
    if (res.syncedTail) parts.push('Tail 末尾预填');
    if (res.syncedMerge) parts.push('合并 System/User');
    toast('success', `已从智绘姬读取并适配：${parts.join(' + ')}（可展开下方折叠区按写卡需要微调字段）`);
  };

  const handleSyncFromBaiBai = () => {
    const res = syncWriterJailbreakFromBaiBai();
    if (!res.found) {
      toast('info', '当前酒馆账户未检测到柏宝绘配置');
      return;
    }
    if (!res.synced) {
      toast('info', '柏宝绘当前未填写自定义前置破限词');
      return;
    }
    toast('success', '已从柏宝绘读取自定义前置破限词');
  };

  return (
    <div class="stm-xz-entries-drawer" style={{ marginTop: '6px' }}>
      <div class="stm-xz-field">
        <span class="stm-xz-label">酒馆对话预设挂载</span>
        <div
          data-stn-part="segments"
          class="stm-xz-seg is-compact"
          role="group"
          aria-label="写卡台酒馆预设模式"
          style={{ display: 'flex', flexWrap: 'wrap' }}
        >
          {(
            [
              ['none', '纯内置直连'],
              ['current-preset', '跟随当前预设'],
              ['named-preset', '指定酒馆预设'],
            ] as const
          ).map(([mode, label]) => (
            <button
              key={mode}
              type="button"
              aria-pressed={prefs.presetMode === mode}
              class={prefs.presetMode === mode ? 'is-active' : ''}
              style={{ flex: '1 1 auto', minWidth: 'max-content' }}
              onClick={() =>
                updateXingZhuanPrefs({
                  presetMode: mode as WriterPresetMode,
                  ...(mode === 'named-preset' && !prefs.presetName && presetNames[0]
                    ? { presetName: presetNames[0] }
                    : {}),
                })
              }
            >
              {label}
            </button>
          ))}
        </div>
        {prefs.presetMode === 'current-preset' && (
          <p class="stm-xz-hint">
            当前挂载预设：{loadedPresetName || '跟随酒馆正在使用的对话预设'}（自动附带星撰提案标签保护，不占用主聊天连接）
          </p>
        )}
        {prefs.presetMode === 'named-preset' && (
          <div class="stm-xz-field" style={{ marginTop: '4px' }}>
            <select
              data-stn-part="field"
              aria-label="选择指定酒馆对话预设"
              class="stm-xz-input stm-xz-select"
              value={prefs.presetName}
              onChange={(e) =>
                updateXingZhuanPrefs({ presetName: (e.currentTarget as HTMLSelectElement).value })
              }
            >
              <option value="">请选择一个酒馆对话预设…</option>
              {presetNames.map((name) => (
                <option key={name} value={name}>
                  {name}
                </option>
              ))}
            </select>
            {presetNames.length === 0 && (
              <p class="stm-xz-hint">
                未读取到预设列表（指定预设需启用酒馆助手 Tavern Helper，无酒馆助手时可改选「跟随当前预设」）。
              </p>
            )}
          </div>
        )}
      </div>

      <div class="stm-xz-field" style={{ borderTop: '1px solid var(--xz-rule)', paddingTop: '8px' }}>
        <div class="stm-xz-field-head">
          <span class="stm-xz-label">自定义前置破限词（可选 · 置顶于 System 最前端）</span>
          <div class="stm-xz-field-tools">
            {extSources.baibaiHasJailbreak && (
              <button
                type="button"
                class="stm-xz-btn sm ghost"
                title="从已安装的柏宝绘读取自定义前置破限词"
                onClick={handleSyncFromBaiBai}
              >
                读取柏宝绘破限
              </button>
            )}
            {hasCustomJb && (
              <button
                type="button"
                class="stm-xz-btn sm ghost"
                onClick={() => {
                  updateXingZhuanPrefs({ jailbreakPrompt: '' });
                  toast('info', '已清空写卡台自定义前置破限词');
                }}
              >
                清空
              </button>
            )}
          </div>
        </div>
        <textarea
          data-stn-part="field"
          aria-label="写卡台自定义前置破限词"
          class="stm-xz-textarea"
          rows={3}
          value={prefs.jailbreakPrompt}
          placeholder="可在此直接粘贴你自己的前置破限文本（留空则不额外注入；填入后对星仔对话、单字段精修与模拟试跑统一生效）…"
          onInput={(e) =>
            updateXingZhuanPrefs({
              jailbreakPrompt: (e.currentTarget as HTMLTextAreaElement).value,
            })
          }
        />
      </div>

      <div class="stm-xz-field" style={{ borderTop: '1px solid var(--xz-rule)', paddingTop: '8px' }}>
        <div class="stm-xz-field-head">
          <span class="stm-xz-label">ToolCall 函数包裹与末尾预填传输</span>
          <span class="stm-xz-hint">
            {transport.toolCall.enabled || transport.tailMessages.enabled
              ? `当前档位：${activeTier === 'heavy' ? '标准单流' : activeTier === 'sandbox' ? '沙盒挂载' : activeTier === 'light' ? '轻量双槽' : '自定义'}`
              : '默认关闭 · 按需开启'}
          </span>
        </div>

        <div class="stm-xz-entries-list">
          <div class={`stm-xz-entry-item ${transport.toolCall.enabled ? 'is-on' : ''}`}>
            <div class="stm-xz-entry-row">
              <SwitchRow
                checked={transport.toolCall.enabled}
                class="stm-xz-entry-toggle-hit"
                onToggle={() =>
                  patchTransport((cur) => ({
                    ...cur,
                    toolCall: { ...cur.toolCall, enabled: !cur.toolCall.enabled },
                  }))
                }
              >
                <div class="stm-xz-entry-main">
                  <div class="stm-xz-entry-title-line">
                    <span class="stm-xz-entry-title">启用 ToolCall 函数参数包裹</span>
                  </div>
                  <span class="stm-xz-entry-desc">
                    像星绘一样通过 OpenAI Function Calling 参数通道传输回复，支持实时流式解包与不兼容网关自动降级
                  </span>
                </div>
              </SwitchRow>
            </div>
          </div>

          <div class={`stm-xz-entry-item ${transport.tailMessages.enabled ? 'is-on' : ''}`}>
            <div class="stm-xz-entry-row">
              <SwitchRow
                checked={transport.tailMessages.enabled}
                class="stm-xz-entry-toggle-hit"
                onToggle={() =>
                  patchTransport((cur) => ({
                    ...cur,
                    tailMessages: { ...cur.tailMessages, enabled: !cur.tailMessages.enabled },
                  }))
                }
              >
                <div class="stm-xz-entry-main">
                  <div class="stm-xz-entry-title-line">
                    <span class="stm-xz-entry-title">启用末尾多角色预填消息 (Tail)</span>
                  </div>
                  <span class="stm-xz-entry-desc">
                    在消息流末尾追加 User / Assistant 预填确认轮次，也可展开下方自定义填入自己的尾置破限消息
                  </span>
                </div>
              </SwitchRow>
            </div>
          </div>

          <div class={`stm-xz-entry-item ${transport.mergeSystemUser ? 'is-on' : ''}`}>
            <div class="stm-xz-entry-row">
              <SwitchRow
                checked={transport.mergeSystemUser}
                class="stm-xz-entry-toggle-hit"
                onToggle={() =>
                  patchTransport((cur) => ({
                    ...cur,
                    mergeSystemUser: !cur.mergeSystemUser,
                  }))
                }
              >
                <div class="stm-xz-entry-main">
                  <div class="stm-xz-entry-title-line">
                    <span class="stm-xz-entry-title">合并 System 至 User 交替序列</span>
                  </div>
                  <span class="stm-xz-entry-desc">
                    将 system 消息并入 user 并合并相邻同角色消息，适配严格要求角色交替的 Claude / Gemini 反代
                  </span>
                </div>
              </SwitchRow>
            </div>
          </div>
        </div>

        <div class="stm-xz-chips" style={{ marginTop: '6px' }}>
          <button
            type="button"
            data-stn-action="choice"
            class={`stm-xz-btn sm ${transport.toolCall.enabled && activeTier === 'heavy' ? 'primary' : ''}`}
            onClick={() => handlePickTier('heavy')}
          >
            一键标准单流档
          </button>
          <button
            type="button"
            data-stn-action="choice"
            class={`stm-xz-btn sm ${transport.toolCall.enabled && activeTier === 'sandbox' ? 'primary' : ''}`}
            onClick={() => handlePickTier('sandbox')}
          >
            一键沙盒挂载档
          </button>
          <button
            type="button"
            data-stn-action="choice"
            class={`stm-xz-btn sm ${transport.toolCall.enabled && activeTier === 'light' ? 'primary' : ''}`}
            onClick={() => handlePickTier('light')}
          >
            一键轻量双槽档
          </button>
          <button
            type="button"
            data-stn-action="secondary"
            class="stm-xz-btn sm"
            title="一键只读读取当前酒馆已安装的智绘姬 (st-chatu8) 中的 ToolCall 与 Tail 末尾多角色破限配置"
            onClick={handleSyncFromChatu8}
          >
            {extSources.chatu8Found && extSources.chatu8HasTransport
              ? '读取智绘姬破限（已检测）'
              : '读取智绘姬破限'}
          </button>
          <button
            type="button"
            data-stn-action="secondary"
            class="stm-xz-btn sm"
            title="同步你在星绘里已配好的 ToolCall、末尾预填与自定义前置破限词，并自动适配写卡台提案格式"
            onClick={handleSyncFromIllust}
          >
            同步星绘破限
          </button>
          <button data-stn-intent="import"
            type="button"
            data-stn-action="secondary"
            class="stm-xz-btn sm"
            title="支持选择单个完整 JSON，或同时多选 Tool JSON + Tail JSON 文件导入（兼容星绘与智绘姬格式）"
            onClick={() => importFileRef.current?.click()}
          >
            导入 Tool/Tail JSON
          </button>
          <button data-stn-intent="export" type="button" class="stm-xz-btn sm ghost" onClick={handleExportJson}>
            导出 JSON
          </button>
          {activeTier === 'custom' && (
            <button
              type="button"
              class="stm-xz-btn sm ghost"
              onClick={() => {
                applyWriterTransportPreset('heavy', transport.toolCall.enabled || transport.tailMessages.enabled);
                toast('info', '已恢复为写卡台默认「标准单流档」');
              }}
            >
              恢复默认档
            </button>
          )}
          <input
            ref={importFileRef}
            type="file"
            multiple
            accept=".json,application/json"
            style={{ display: 'none' }}
            onChange={(e) => {
              const input = e.currentTarget as HTMLInputElement;
              void handleImportJsonFiles(input.files);
              input.value = '';
            }}
          />
        </div>

        <details style={{ marginTop: '6px' }}>
          <summary class="stm-xz-hint" style={{ cursor: 'pointer', userSelect: 'none' }}>
            自定义破限参数与末尾预填字段（{transport.toolCall.fields.length} 个工具参数 · {transport.tailMessages.messages.length} 条末尾消息）
          </summary>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', marginTop: '8px' }}>
            <div class="stm-xz-grid-2">
              <div class="stm-xz-field">
                <span class="stm-xz-label">函数命名方式</span>
                <select
                  data-stn-part="field"
                  aria-label="函数命名方式"
                  class="stm-xz-input stm-xz-select"
                  value={transport.toolCall.nameMode}
                  onChange={(e) => {
                    const nameMode = (e.currentTarget as HTMLSelectElement).value as 'dynamic' | 'fixed';
                    patchTransport((cur) => ({
                      ...cur,
                      toolCall: { ...cur.toolCall, nameMode },
                    }));
                  }}
                >
                  <option value="dynamic">动态随机后缀（推荐 · 防缓存指纹）</option>
                  <option value="fixed">固定工具函数名</option>
                </select>
              </div>
              <div class="stm-xz-field">
                <span class="stm-xz-label">
                  {transport.toolCall.nameMode === 'dynamic' ? '随机函数名前缀' : '固定工具函数名'}
                </span>
                <input
                  data-stn-part="field"
                  aria-label="工具函数名"
                  class="stm-xz-input"
                  value={transport.toolCall.fixedName}
                  placeholder="agw_writer"
                  onInput={(e) => {
                    const val = (e.currentTarget as HTMLInputElement).value;
                    patchTransport((cur) => ({
                      ...cur,
                      toolCall: { ...cur.toolCall, fixedName: val },
                    }));
                  }}
                />
              </div>
            </div>

            <div class="stm-xz-grid-2">
              <div class="stm-xz-field">
                <span class="stm-xz-label">调用策略 (tool_choice)</span>
                <select
                  data-stn-part="field"
                  aria-label="调用策略"
                  class="stm-xz-input stm-xz-select"
                  value={transport.toolCall.choiceMode}
                  onChange={(e) => {
                    const mode = (e.currentTarget as HTMLSelectElement).value as DirectorToolChoiceMode;
                    patchTransport((cur) => ({
                      ...cur,
                      toolCall: { ...cur.toolCall, choiceMode: mode },
                    }));
                  }}
                >
                  <option value="auto">自动调用 auto（推荐 · 兼容思考模型）</option>
                  <option value="function">指定函数名 function</option>
                  <option value="required">强制必调 required</option>
                </select>
              </div>
              <div class="stm-xz-field">
                <span class="stm-xz-label">上下文承载方式</span>
                <select
                  data-stn-part="field"
                  aria-label="上下文承载方式"
                  class="stm-xz-input stm-xz-select"
                  value={transport.toolCall.contextMode || 'messages'}
                  onChange={(e) => {
                    const contextMode = (e.currentTarget as HTMLSelectElement).value as DirectorToolContextMode;
                    patchTransport((cur) => ({
                      ...cur,
                      toolCall: { ...cur.toolCall, contextMode },
                    }));
                  }}
                >
                  <option value="messages">常规消息流 + 末尾预填（通用）</option>
                  <option value="tool_desc">沙盒挂载（提示词迁入工具 Schema 描述）</option>
                </select>
              </div>
            </div>

            <div class="stm-xz-field">
              <span class="stm-xz-label">函数顶层用途描述（支持 %TOOL_NAME% 占位）</span>
              <textarea
                data-stn-part="field"
                aria-label="函数顶层用途描述"
                class="stm-xz-textarea"
                rows={3}
                value={transport.toolCall.desc}
                onInput={(e) => {
                  const val = (e.currentTarget as HTMLTextAreaElement).value;
                  patchTransport((cur) => ({
                    ...cur,
                    toolCall: { ...cur.toolCall, desc: val },
                  }));
                }}
              />
            </div>

            <div class="stm-xz-field" style={{ borderTop: '1px solid var(--xz-rule)', paddingTop: '6px' }}>
              <div class="stm-xz-field-head">
                <span class="stm-xz-label">
                  Tool 工具参数字段结构（共 {transport.toolCall.fields.length} 个字段）
                </span>
                <button
                  type="button"
                  class="stm-xz-btn sm ghost"
                  onClick={() =>
                    patchTransport((cur) => ({
                      ...cur,
                      toolCall: {
                        ...cur.toolCall,
                        fields: [
                          ...cur.toolCall.fields,
                          {
                            name: `field_${cur.toolCall.fields.length + 1}`,
                            description: '补充输出或破限引导字段',
                            required: true,
                            wrapTag: '',
                          },
                        ],
                      },
                    }))
                  }
                >
                  + 添加参数字段
                </button>
              </div>
              {transport.toolCall.fields.map((field, fIdx) => (
                <div
                  key={fIdx}
                  style={{
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '4px',
                    paddingTop: fIdx > 0 ? '6px' : '0',
                    borderTop: fIdx > 0 ? '1px solid var(--xz-rule)' : '0',
                  }}
                >
                  <div class="stm-xz-field-head" style={{ gap: '6px' }}>
                    <input
                      data-stn-part="field"
                      aria-label={`工具参数 ${fIdx + 1} 字段名`}
                      class="stm-xz-input"
                      style={{ flex: '1 1 130px' }}
                      value={field.name}
                      placeholder="字段名 (如 thought_and_payload)"
                      onInput={(e) => {
                        const name = (e.currentTarget as HTMLInputElement).value;
                        patchTransport((cur) => ({
                          ...cur,
                          toolCall: {
                            ...cur.toolCall,
                            fields: cur.toolCall.fields.map((it, i) =>
                              i === fIdx ? { ...it, name } : it,
                            ),
                          },
                        }));
                      }}
                    />
                    <input
                      data-stn-part="field"
                      aria-label={`工具参数 ${fIdx + 1} 包裹标签`}
                      class="stm-xz-input"
                      style={{ flex: '1 1 140px' }}
                      value={field.wrapTag}
                      placeholder="包裹标签 (如 thinking，留空直出)"
                      onInput={(e) => {
                        const wrapTag = (e.currentTarget as HTMLInputElement).value;
                        patchTransport((cur) => ({
                          ...cur,
                          toolCall: {
                            ...cur.toolCall,
                            fields: cur.toolCall.fields.map((it, i) =>
                              i === fIdx ? { ...it, wrapTag } : it,
                            ),
                          },
                        }));
                      }}
                    />
                    {transport.toolCall.fields.length > 1 && (
                      <button data-stn-action="tool" data-stn-intent="delete"
                        type="button"
                        class="stm-xz-msg-tool-btn is-danger"
                        onClick={() =>
                          patchTransport((cur) => ({
                            ...cur,
                            toolCall: {
                              ...cur.toolCall,
                              fields: cur.toolCall.fields.filter((_, i) => i !== fIdx),
                            },
                          }))
                        }
                      >
                        删除
                      </button>
                    )}
                  </div>
                  <textarea
                    data-stn-part="field"
                    aria-label={`工具参数 ${fIdx + 1} 说明`}
                    class="stm-xz-textarea"
                    rows={2}
                    value={field.description}
                    placeholder="填写该参数的提示说明或自定义破限引导词…"
                    onInput={(e) => {
                      const description = (e.currentTarget as HTMLTextAreaElement).value;
                      patchTransport((cur) => ({
                        ...cur,
                        toolCall: {
                          ...cur.toolCall,
                          fields: cur.toolCall.fields.map((it, i) =>
                            i === fIdx ? { ...it, description } : it,
                          ),
                        },
                      }));
                    }}
                  />
                </div>
              ))}
            </div>

            <div class="stm-xz-field" style={{ borderTop: '1px solid var(--xz-rule)', paddingTop: '6px' }}>
              <div class="stm-xz-field-head">
                <span class="stm-xz-label">末尾预填消息序列（按顺序追加 · 支持 %TOOL_NAME%）</span>
                <button data-stn-intent="create"
                  type="button"
                  class="stm-xz-btn sm ghost"
                  onClick={() =>
                    patchTransport((cur) => ({
                      ...cur,
                      tailMessages: {
                        ...cur.tailMessages,
                        messages: [
                          ...cur.tailMessages.messages,
                          { role: 'assistant', content: '<thought>\nTHINKING_MODE: false\n</thought>' },
                        ],
                      },
                    }))
                  }
                >
                  + 新增末尾消息
                </button>
              </div>
              {transport.tailMessages.messages.map((tm, idx) => (
                <div
                  key={idx}
                  style={{
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '4px',
                    paddingTop: idx > 0 ? '6px' : '0',
                    borderTop: idx > 0 ? '1px solid var(--xz-rule)' : '0',
                  }}
                >
                  <div class="stm-xz-field-head">
                    <select
                      data-stn-part="field"
                      aria-label={`末尾消息 ${idx + 1} 角色`}
                      class="stm-xz-input stm-xz-select"
                      style={{ width: 'auto', minWidth: '130px' }}
                      value={tm.role}
                      onChange={(e) => {
                        const role = (e.currentTarget as HTMLSelectElement).value as DirectorTailRole;
                        patchTransport((cur) => ({
                          ...cur,
                          tailMessages: {
                            ...cur.tailMessages,
                            messages: cur.tailMessages.messages.map((item, i) =>
                              i === idx ? { ...item, role } : item,
                            ),
                          },
                        }));
                      }}
                    >
                      <option value="user">user</option>
                      <option value="assistant">assistant（预填）</option>
                      <option value="system">system</option>
                    </select>
                    <div class="stm-xz-field-tools">
                      <button data-stn-action="tool" data-stn-intent="move"
                        type="button"
                        class="stm-xz-msg-tool-btn"
                        disabled={idx === 0}
                        title="上移"
                        onClick={() =>
                          patchTransport((cur) => {
                            const arr = [...cur.tailMessages.messages];
                            if (idx > 0) [arr[idx - 1], arr[idx]] = [arr[idx], arr[idx - 1]];
                            return { ...cur, tailMessages: { ...cur.tailMessages, messages: arr } };
                          })
                        }
                      >
                        上移
                      </button>
                      <button data-stn-action="tool" data-stn-intent="move"
                        type="button"
                        class="stm-xz-msg-tool-btn"
                        disabled={idx === transport.tailMessages.messages.length - 1}
                        title="下移"
                        onClick={() =>
                          patchTransport((cur) => {
                            const arr = [...cur.tailMessages.messages];
                            if (idx < arr.length - 1) [arr[idx], arr[idx + 1]] = [arr[idx + 1], arr[idx]];
                            return { ...cur, tailMessages: { ...cur.tailMessages, messages: arr } };
                          })
                        }
                      >
                        下移
                      </button>
                      <button data-stn-action="tool" data-stn-intent="delete"
                        type="button"
                        class="stm-xz-msg-tool-btn is-danger"
                        onClick={() =>
                          patchTransport((cur) => ({
                            ...cur,
                            tailMessages: {
                              ...cur.tailMessages,
                              messages: cur.tailMessages.messages.filter((_, i) => i !== idx),
                            },
                          }))
                        }
                      >
                        删除
                      </button>
                    </div>
                  </div>
                  <textarea
                    data-stn-part="field"
                    aria-label={`末尾消息 ${idx + 1} 内容`}
                    class="stm-xz-textarea"
                    rows={3}
                    value={tm.content}
                    placeholder="支持 %TOOL_NAME% 动态函数名替换，也可直接填入自定义尾置/预填破限词…"
                    onInput={(e) => {
                      const content = (e.currentTarget as HTMLTextAreaElement).value;
                      patchTransport((cur) => ({
                        ...cur,
                        tailMessages: {
                          ...cur.tailMessages,
                          messages: cur.tailMessages.messages.map((item, i) =>
                            i === idx ? { ...item, content } : item,
                          ),
                        },
                      }));
                    }}
                  />
                </div>
              ))}
            </div>
          </div>
        </details>
      </div>
    </div>
  );
}

// ================================================ 星仔核心对话舞台（主舞台与侧栏共用） ===

function XingZaiChatStage({
  draft,
  unsent,
  mobileStats,
  compactSidebar = false,
  onJumpToModule,
}: {
  draft: XingZhuanDraft;
  unsent: Map<string, string>;
  mobileStats?: string;
  compactSidebar?: boolean;
  onJumpToModule?: (mod: XingZhuanModuleId, itemId?: string) => void;
}) {
  void apiLiveTick.value;
  void xzTick.value;
  void xzAttachmentUrlTick.value;

  const [inputText, setText] = useState(() => unsent.get(draft.draftId) ?? '');
  const setInputText = (text: string) => {
    if (text) unsent.set(draft.draftId, text);
    else unsent.delete(draft.draftId);
    setText(text);
  };
  const [settingsOpen, setSettingsOpen] = useState(false);
  const settingsRef = useRef<HTMLDivElement>(null);
  const [showChannelBox, setShowChannelBox] = useState(false);
  const [showTipsDrawer, setShowTipsDrawer] = useState(false);
  const [workshopOpen, setWorkshopOpen] = useState(false);
  const [draggingFiles, setDraggingFiles] = useState(false);
  const [editingMsgId, setEditingMsgId] = useState<string | null>(null);
  const [editingMsgText, setEditingMsgText] = useState('');
  const endAnchorRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const attFileInputRef = useRef<HTMLInputElement>(null);
  const prevMsgCountRef = useRef<number>(-1);

  void xzTick.value;
  const prefs = getXingZhuanPrefs();
  const customEntries = xzCustomWritingEntries.value;
  const resolvedEntries = useMemo(
    () => resolveActiveWritingEntries(prefs.enabledEntryIds, customEntries),
    [prefs.enabledEntryIds, customEntries],
  );
  const coachMode = prefs.coachMode;
  const channelOptions = listWriterChannelOptions();
  const activeEndpoint = resolveSubApiEndpoint(prefs.channelId);
  const hasValidEndpoint = Boolean(activeEndpoint);
  const thread = xzActiveThread.value;
  const pendingAtts = xzPendingAttachments.value;
  const busy = xzCopilotBusy.value;
  const status = xzCopilotStatus.value;
  const streaming = xzStreamingBubble.value;
  const err = xzCopilotError.value;
  const focusHint = xzFocusHint.value;

  const guideState = useMemo(() => computeBeginnerGuideState(draft), [draft]);
  const activeStepId: BeginnerStepId = xzActiveBeginnerStep.value ?? guideState.currentStepId;
  const activeStepMeta =
    BEGINNER_GUIDE_STEPS.find((s) => s.id === activeStepId) ?? BEGINNER_GUIDE_STEPS[0];

  const isExistingPopulatedCard = Boolean(
    draft.character.description.trim().length >= 50 ||
      draft.greetings.firstMes.trim().length >= 40 ||
      draft.worldbook.entries.length > 0,
  );

  useEffect(() => {
    const count = thread.messages.length;
    if (prevMsgCountRef.current >= 0 && (count > prevMsgCountRef.current || Boolean(streaming))) {
      endAnchorRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }
    prevMsgCountRef.current = count;
  }, [thread.messages.length, Boolean(streaming)]);

  useEffect(() => {
    prevMsgCountRef.current = thread.messages.length;
  }, [draft.draftId]);

  const setCoachMode = (mode: XingZaiCoachMode) => {
    updateXingZhuanPrefs({ coachMode: mode });
  };

  const promptForChannel = () => {
    setSettingsOpen(true);
    setShowChannelBox(true);
    if (mobileStats) requestAnimationFrame(() => settingsRef.current?.scrollIntoView({ block: 'start' }));
  };

  const dispatchChatMessage = (text: string, forceDeliver = false) => {
    const clean = text.trim();
    if (!clean || busy) return;
    if (!hasValidEndpoint) {
      if (!inputText.trim()) setInputText(clean);
      promptForChannel();
      toast('warning', `请先选择一条可用的副 API 连接，再和${WRITER_ASSISTANT_NAME}开聊`);
      return;
    }
    void sendXingZaiTurn({
      userMessage: clean,
      focusHint,
      forceDeliver,
    });
  };

  const handleSendInput = () => {
    const clean = inputText.trim();
    if ((!clean && pendingAtts.length === 0) || busy) return;
    if (!hasValidEndpoint) {
      promptForChannel();
      toast('warning', `请先在上方为${WRITER_ASSISTANT_NAME}选择一条可用的副 API 连接`);
      return;
    }
    setInputText('');
    void sendXingZaiTurn({
      userMessage: clean,
      focusHint,
      forceDeliver: false,
    });
  };

  const handleDeliverConsensus = () => {
    if (busy) return;
    if (!hasValidEndpoint) {
      promptForChannel();
      toast('warning', `请先选择一条可用的副 API 连接`);
      return;
    }
    const extra = inputText.trim();
    if (extra) setInputText('');
    void deliverFromXingZaiDiscussion({
      focusHint,
      extraNote: extra || undefined,
    });
  };

  const fillInputAndFocus = (text: string) => {
    setInputText(inputText.trim() ? `${inputText.trim()}，${text}` : text);
    inputRef.current?.focus();
  };

  const activeChannelLabel = useMemo(() => {
    if (!activeEndpoint) return '未配置副 API · 点击选择';
    const opt = channelOptions.find((o) => o.id === prefs.channelId);
    const rawLabel = activeEndpoint.model || opt?.label || '副 API 已就绪';
    const shortModel = rawLabel.length > 22 ? `${rawLabel.slice(0, 22)}…` : rawLabel;
    const badges: string[] = [];
    if (prefs.presetMode === 'current-preset') badges.push('当前预设');
    else if (prefs.presetMode === 'named-preset') badges.push(prefs.presetName || '指定预设');
    if (prefs.jailbreakPrompt.trim()) badges.push('破限');
    if (prefs.writerTransport.toolCall.enabled) badges.push('ToolCall');
    else if (prefs.writerTransport.tailMessages.enabled) badges.push('预填');
    return badges.length > 0 ? `${shortModel} · ${badges.join('+')}` : shortModel;
  }, [
    activeEndpoint,
    channelOptions,
    prefs.channelId,
    prefs.presetMode,
    prefs.presetName,
    prefs.jailbreakPrompt,
    prefs.writerTransport.toolCall.enabled,
    prefs.writerTransport.tailMessages.enabled,
  ]);

  const welcomeQuickOptions: readonly string[] = useMemo(() => {
    if (isExistingPopulatedCard) {
      return [
        '通读这张卡，帮我诊断哪里有空洞标签、孤岛绿灯或容易演崩的地方',
        '结合现有人设，先给我 3 个新备选开场白的镜头切口挑挑',
        '帮我看看哪些背景设定适合拆成绿灯世界书来省常驻 Token',
      ];
    }
    if (coachMode === 'beginner') {
      return activeStepMeta.quickChips;
    }
    return [
      '我有个模糊题材想法，先给我 3 套避开网文样板戏的反套路切口',
      '我有大致人物设定，聊两句对焦后帮我把卡名、人设和主开场白一并搭出来',
      '我想做一张多条绿灯世界书联动的角色卡，先帮我规划结构',
    ];
  }, [isExistingPopulatedCard, coachMode, activeStepMeta]);

  const lastMessage = thread.messages[thread.messages.length - 1];
  const hasUnformalizedDiscussion =
    thread.messages.length > 0 &&
    lastMessage?.role === 'assistant' &&
    (!lastMessage.proposals || lastMessage.proposals.length === 0);

  const mobilePrompt = isExistingPopulatedCard
    ? '想先改哪一段？可以告诉我哪里读着别扭，也可以让我从头看一遍。'
    : coachMode === 'veteran'
      ? '把想到的片段发给我。人物、世界和开场都可以一起聊。'
      : {
          concept: '你想写个什么样的人？从一句台词，或两个人初见的场景说起吧。',
          persona: '这个人平时靠什么生活？有没有一件事，会让他一反常态？',
          world: '故事发生在哪里？这个世界里，有哪条规矩是角色绝不能打破的？',
          opening: '第一幕里，两个人在哪儿碰面？见面时，谁正忙着做什么？',
        }[activeStepMeta.id];

  const chatHistory = (
    <div class="stm-xz-chat-history">
      {workshopOpen && <WorkshopDialog draft={draft}
        options={lastMessage?.role === 'assistant' ? lastMessage.options : undefined}
        onClose={() => setWorkshopOpen(false)}
        onCompose={text => { setWorkshopOpen(false); fillInputAndFocus(text); }} />}
      {/* 紧凑顶控卡：新手/熟手双模式 + 折叠式连接选择 + 四步引导条 */}
      <div ref={settingsRef} data-stn-part="card" class="stm-xz-card stm-xz-stage-head">
        {mobileStats && (
          <button type="button" data-stn-part="fold-trigger" class="stm-xz-setup-row" aria-expanded={settingsOpen}
            onClick={() => setSettingsOpen(!settingsOpen)}>
            <strong>{coachMode === 'beginner'
              ? `${activeStepMeta.index} / 4　${activeStepMeta.shortTitle}`
              : '熟手共创'}</strong>
            <span>{settingsOpen ? '收起' : hasValidEndpoint ? '写作设置' : '未连接 · 设置'}
              <i class={`fa-solid fa-chevron-${settingsOpen ? 'up' : 'down'}`} aria-hidden="true" />
            </span>
          </button>
        )}
        {(!mobileStats || settingsOpen) && <>
        {mobileStats && <div class="stm-xz-mobile-cardbar">{mobileStats}</div>}
        <div class="stm-xz-field-head stm-xz-mode-row">
          <div data-stn-part="segments" class="stm-xz-seg is-compact" role="group" aria-label="星仔引导模式">
            <button
              type="button"
              aria-pressed={coachMode === 'beginner'} class={coachMode === 'beginner' ? 'is-active' : ''}
              title="星仔主动按四步采访引导，给可点选灵感胶囊，一步步带你成卡"
              onClick={() => setCoachMode('beginner')}
            >
              新手带飞
            </button>
            <button
              type="button"
              aria-pressed={coachMode === 'veteran'} class={coachMode === 'veteran' ? 'is-active' : ''}
              title="不走固定步骤，全卡自由漫谈，一轮可跨板块同时生成人设、世界书与开场白提案"
              onClick={() => setCoachMode('veteran')}
            >
              熟手共创
            </button>
          </div>

          <div class="stm-xz-field-tools">
            <button type="button" data-stn-action="choice" class="stm-xz-chip"
              onClick={() => setWorkshopOpen(true)}>本卡工坊{draft.workshop && draft.workshop.step !== '自由共创' ? ' · '+draft.workshop.step : ''}</button>
            <button
              type="button"
              data-stn-action="choice" class={`stm-xz-chip ${showTipsDrawer || resolvedEntries.isManualWorkflowActive ? 'is-active' : ''}`}
              title="按需开启秋青子同款专项写作工序（调色盘、三面性、二次解释、MVU、EJS 等）与去八股文风护栏"
              aria-expanded={showTipsDrawer} onClick={() => setShowTipsDrawer((v) => !v)}
            >
              <i class="fa-solid fa-sliders" aria-hidden="true" />
              {resolvedEntries.isManualWorkflowActive
                ? `写作条目 · 工序 ${resolvedEntries.activeWorkflowEntries.length}`
                : `写作条目 (${resolvedEntries.enabledEntries.length})`}
            </button>
            {(!mobileStats || hasValidEndpoint) && <button
              type="button"
              data-stn-action="choice" class={`stm-xz-chip ${!hasValidEndpoint || showChannelBox ? 'is-active' : ''}`}
              style={!hasValidEndpoint ? { color: 'var(--xz-amber)' } : undefined}
              title="选择星仔使用的副 API 连接（绝不占用主聊天连接）"
              aria-expanded={showChannelBox} onClick={() => setShowChannelBox((v) => !v)}
            >
              <i class="fa-solid fa-plug" aria-hidden="true" />
              {activeChannelLabel}
            </button>}
            {thread.messages.length > 0 && (
              <button
                type="button"
                class="stm-xz-btn sm ghost"
                disabled={busy}
                title="清空当前对话重新开聊（已写进角色卡的内容不会受影响）"
                onClick={() => void clearActiveXingZaiThread()}
              >
                <i class="fa-solid fa-rotate-right" aria-hidden="true" />
                新话题
              </button>
            )}
          </div>
        </div>

        {(!hasValidEndpoint || showChannelBox) && (
          <div class="stm-xz-channel-drawer">
            <TextChannelPicker
              options={channelOptions}
              value={prefs.channelId}
              follow={false}
              onPick={(id) => {
                const wasMissing = !hasValidEndpoint;
                updateXingZhuanPrefs({ channelId: id });
                if (wasMissing && resolveSubApiEndpoint(id)) setShowChannelBox(false);
              }}
            />
            {!hasValidEndpoint && (
              <p class="stm-xz-hint" style={{ color: 'var(--xz-amber)' }}>
                请从连接库选择副 API，星仔会用它来回复。
              </p>
            )}
            <WriterTransportControlBox prefs={prefs} />
          </div>
        )}

        {showTipsDrawer && (
          <WritingEntriesDrawer
            enabledIds={prefs.enabledEntryIds}
            customEntries={customEntries}
            onClose={() => setShowTipsDrawer(false)}
          />
        )}

        {!showTipsDrawer && resolvedEntries.isManualWorkflowActive && (
          <div class="stm-xz-active-wf-strip">
            <span class="stm-xz-active-wf-label">当前手动工序：</span>
            <div class="stm-xz-active-wf-pills">
              {resolvedEntries.activeWorkflowEntries.map((entry) => (
                <button
                  key={entry.id}
                  type="button"
                  data-stn-action="choice" class="stm-xz-active-wf-pill"
                  title={`点击关闭「${entry.label}」`}
                  onClick={() => toggleXingZhuanWritingEntry(entry.id)}
                >
                  <span>{entry.label}</span>
                  <span aria-hidden="true">×</span>
                </button>
              ))}
            </div>
            <button
              type="button"
              data-stn-action="tool" class="stm-xz-msg-tool-btn"
              title="关闭全部手动工序（保留文风护栏），恢复按聊天话题智能兜底"
              onClick={() => clearActiveWorkflowWritingEntries()}
            >
              切回自动
            </button>
          </div>
        )}

        {coachMode === 'beginner' && (
          <div data-stn-part="segments" class="stm-xz-step-bar" role="tablist" aria-label="新手四步成卡进度">
            {guideState.steps.map((s) => {
              const isCur = s.meta.id === activeStepId;
              return (
                <button
                  key={s.meta.id}
                  type="button"
                  role="tab"
                  aria-selected={isCur}
                  class={`stm-xz-step-pill ${isCur ? 'is-current' : ''} ${s.done ? 'is-done' : ''}`}
                  title={`${s.meta.title}：${s.meta.goal}（${s.summary}）`}
                  onClick={() => {
                    xzActiveBeginnerStep.value = s.meta.id;
                    setSettingsOpen(false);
                  }}
                >
                  <span data-stn-part="icon" class="stm-xz-step-num">{s.done ? '✓' : s.meta.index}</span>
                  <span>{s.meta.shortTitle}</span>
                </button>
              );
            })}
          </div>
        )}

        </>}
        {focusHint && (
          <div class="stm-xz-focus-banner">
            <span>
              当前重点关注：<b>{focusHint.targetFieldLabel}</b>（仍可随口跨板块聊全卡）
            </span>
            <button
              type="button"
              class="stm-xz-btn sm ghost"
              onClick={() => {
                xzFocusHint.value = null;
              }}
            >
              取消限定 ×
            </button>
          </div>
        )}
      </div>

      {/* 对话主消息流 */}
      <div class="stm-xz-chat-stream" role="log" aria-label={`${WRITER_ASSISTANT_NAME}共创对话流`}>
        {/* 星仔主动破冰欢迎气泡（无对话历史或刚切步骤时自然呈现） */}
        {thread.messages.length === 0 && (
          <div class="stm-xz-msg-wrap">
            <div data-stn-part="card" class="stm-xz-msg is-assistant">
              <div class="stm-xz-welcome-cover is-bleed">
                <XingZaiAvatar
                  mascotId={prefs.mascotId}
                  size="md"
                  onToggle={() => cycleXingZaiMascot()}
                />
                <div class="stm-xz-welcome-head-main">
                  <span class="stm-xz-welcome-title">
                    {WRITER_ASSISTANT_NAME}{!mobileStats && ` · ${coachMode === 'beginner' ? activeStepMeta.title : '全卡自由共创'}`}
                  </span>
                  <span class="stm-xz-welcome-sub">
                    {getXingZaiMascotMeta(prefs.mascotId).label}
                  </span>
                </div>
                <button
                  type="button"
                  data-stn-action="secondary" class="stm-xz-mascot-switch"
                  title="在「墨水瓶贝雷帽小鱿鱼」与「星空墨水执笔小鱿鱼」两款造型间切换"
                  onClick={() => cycleXingZaiMascot()}
                >
                  <i class="fa-solid fa-repeat" aria-hidden="true" />
                  换造型
                </button>
              </div>
              <div class="stm-xz-msg-body">
                {mobileStats ? mobilePrompt : isExistingPopulatedCard
                  ? `这张「${draft.meta.name || '角色卡'}」我已经看完了（当前人设 ${draft.character.description.trim().length} 字、世界书 ${draft.worldbook.entries.length} 条、开场白 ${countGreetings(draft.greetings)} 条）。不用去翻表格选字段，直接跟我说想诊断哪块、改哪块，或者点下面一句话开聊：`
                  : coachMode === 'beginner'
                    ? `嗨，我是${WRITER_ASSISTANT_NAME}！不用对着空白表格发愁，我分四步陪你像聊天一样把整张卡搭出来。\n\n我们先聊「${activeStepMeta.title}」（${activeStepMeta.goal}）——你脑子里目前有什么想做的题材、角色反差或者对手戏关系吗？随口说几个词就行，也可以直接点下面一个切口：`
                    : `我是${WRITER_ASSISTANT_NAME}。现在不用手动切菜单选「落笔字段」了——你只管像跟搭档聊戏一样抛脑洞、丢设定草稿或指哪改哪，聊熟的部分我会在同一条回复里自动分拣成卡名、人设、世界书和开场白提案卡给你确认。`}
              </div>

              <details class="stm-xz-inspiration" key={coachMode + activeStepId} open={!mobileStats}>
                <summary>看看灵感</summary>
                <div class="stm-xz-quick-options">
                {welcomeQuickOptions.map((opt) => (
                  <div key={opt} class="stm-xz-opt-row">
                    <button
                      type="button"
                      data-stn-part="option" class="stm-xz-opt-chip"
                      disabled={busy}
                      onClick={() => dispatchChatMessage(opt, false)}
                    >
                      {opt}
                    </button>
                    <button
                      type="button"
                      data-stn-action="tool" class="stm-xz-opt-edit"
                      title="填入输入框补充两句再发"
                      aria-label="填入输入框编辑"
                      onClick={() => fillInputAndFocus(opt)}
                    >
                      <i class="fa-solid fa-pen" aria-hidden="true" />
                    </button>
                  </div>
                ))}
                </div>
              </details>
            </div>
          </div>
        )}

        {thread.messages.map((msg, msgIdx) => {
          const isCoveredBoundary =
            Boolean(thread.coveredUntilId) && msg.id === thread.coveredUntilId;
          const isLatestAssistant =
            msg.role === 'assistant' && msgIdx === thread.messages.length - 1;
          const pendingProposals = (msg.proposals ?? []).filter((p) => p.status === 'pending');
          const isEditingThis = editingMsgId === msg.id;

          return (
            <div key={msg.id} class="stm-xz-msg-wrap">
              <div data-stn-part="card" class={`stm-xz-msg ${msg.role === 'user' ? 'is-user' : 'is-assistant'}`}>
                <div class="stm-xz-msg-meta">
                  <span class="stm-xz-msg-who">
                    {msg.role === 'assistant' && (
                      <XingZaiAvatar
                        mascotId={prefs.mascotId}
                        size="sm"
                        onToggle={() => cycleXingZaiMascot()}
                      />
                    )}
                    <span>
                      {msg.role === 'user' ? '你' : WRITER_ASSISTANT_NAME}
                      {msg.proposals && msg.proposals.length > 0
                        ? ` · 附带 ${msg.proposals.length} 项卡片提案`
                        : ''}
                    </span>
                  </span>

                  {!busy && (
                    <span class="stm-xz-msg-tools">
                      {msg.role === 'assistant' ? (
                        <button
                          type="button"
                          data-stn-action="tool" class="stm-xz-msg-tool-btn"
                          title="重刷这一轮回复（保留你的提问与已解析的立绘资料）"
                          onClick={() => void rerollXingZaiAssistantMessage(msg.id)}
                        >
                          <i class="fa-solid fa-arrows-rotate" aria-hidden="true" />
                          重刷
                        </button>
                      ) : (
                        <button
                          type="button"
                          data-stn-action="tool" class="stm-xz-msg-tool-btn"
                          title="修改这句发言并从此处重新往下聊"
                          onClick={() => {
                            if (isEditingThis) {
                              setEditingMsgId(null);
                            } else {
                              setEditingMsgId(msg.id);
                              setEditingMsgText(msg.content);
                            }
                          }}
                        >
                          <i class="fa-solid fa-pen" aria-hidden="true" />
                          {isEditingThis ? '取消' : '编辑'}
                        </button>
                      )}
                      <button data-stn-intent="delete"
                        type="button"
                        class="stm-xz-msg-tool-btn is-danger"
                        title="删除这条消息（避免跑偏内容影响后续记忆）"
                        onClick={() => void deleteXingZaiMessage(msg.id)}
                      >
                        删除
                      </button>
                    </span>
                  )}
                </div>

                {/* 用户随消息上传的参考文档或角色立绘 */}
                {msg.attachments && msg.attachments.length > 0 && (
                  <div class="stm-xz-att-list">
                    {msg.attachments.map((att) => {
                      const imgUrl =
                        att.kind === 'image' ? getChatAttachmentPreviewUrl(att.blobKey) : '';
                      return (
                        <div key={att.id} data-stn-frame="card" class="stm-xz-att-card">
                          <div class="stm-xz-att-head">
                            {att.kind === 'image' && imgUrl ? (
                              <img src={imgUrl} alt="" class="stm-xz-att-thumb" />
                            ) : (
                              <i
                                class={`fa-solid ${att.kind === 'image' ? 'fa-image' : 'fa-file-lines'}`}
                                aria-hidden="true"
                              />
                            )}
                            <div style={{ minWidth: 0, flex: '1 1 auto' }}>
                              <b class="stm-xz-att-name">{att.name}</b>
                              <span class="stm-xz-hint">
                                {att.kind === 'image'
                                  ? att.imageSummary
                                    ? '已一次识图提取外貌与穿搭档案'
                                    : '角色参考图片'
                                  : `${att.totalChars ?? att.size} 字${att.turnOnly ? ' · 单轮省流已提炼' : ''}`}
                              </span>
                            </div>
                            {att.kind === 'image' && att.blobKey && (
                              <button
                                type="button"
                                class="stm-xz-btn sm ghost"
                                title="将这张图片直接设为本角色卡封面"
                                onClick={() => void applyChatAttachmentAsCover(att.blobKey)}
                              >
                                设为封面
                              </button>
                            )}
                          </div>
                          {att.kind === 'image' && att.imageSummary && (
                            <details class="stm-xz-att-memo">
                              <summary>查看{WRITER_ASSISTANT_NAME}提取的视觉细节</summary>
                              <p>{att.imageSummary}</p>
                            </details>
                          )}
                        </div>
                      );
                    })}
                  </div>
                )}

                {isEditingThis ? (
                  <div class="stm-xz-inline-edit">
                    <textarea
                      data-stn-part="field" class="stm-xz-textarea"
                      style={{ minHeight: '72px' }}
                      value={editingMsgText}
                      onInput={(e) => setEditingMsgText(e.currentTarget.value)}
                    />
                    <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '6px' }}>
                      <button
                        type="button"
                        data-stn-action="secondary" class="stm-xz-btn sm"
                        onClick={() => setEditingMsgId(null)}
                      >
                        取消
                      </button>
                      <button data-stn-intent="save"
                        type="button"
                        data-stn-action="primary" class="stm-xz-btn sm primary"
                        disabled={!editingMsgText.trim() || !hasValidEndpoint}
                        onClick={() => {
                          const nextVal = editingMsgText.trim();
                          setEditingMsgId(null);
                          if (nextVal) void resendEditedUserMessage(msg.id, nextVal);
                        }}
                      >
                        保存并重发此轮
                      </button>
                    </div>
                  </div>
                ) : (
                  <div class="stm-xz-msg-body">{msg.content}</div>
                )}

                {/* 内嵌跨板块提案卡列表 */}
                {msg.proposals && msg.proposals.length > 0 && (
                  <div class="stm-xz-prop-list">
                    {msg.proposals.map((prop) => (
                      <InlineProposalCard
                        key={prop.id}
                        messageId={msg.id}
                        item={prop}
                        onJumpToForm={onJumpToModule}
                      />
                    ))}

                    {pendingProposals.length > 1 && (
                      <div class="stm-xz-prop-batch-bar">
                        <span class="stm-xz-hint">
                          共 {pendingProposals.length} 项待确认提案
                        </span>
                        <button
                          type="button"
                          data-stn-action="primary" class="stm-xz-btn sm primary"
                          onClick={() => void acceptAllMessageProposals(msg.id)}
                        >
                          <i class="fa-solid fa-check-double" aria-hidden="true" />
                          全部采纳写入卡片（{pendingProposals.length} 项）
                        </button>
                      </div>
                    )}
                  </div>
                )}

                {/* 兼容旧会话单提案徽标 */}
                {!msg.proposals?.length && msg.proposal && (
                  <div
                    class={`stm-xz-proposal-pill ${
                      msg.proposal.status === 'accepted'
                        ? 'is-accepted'
                        : msg.proposal.status === 'discarded'
                          ? 'is-discarded'
                          : 'is-pending'
                    }`}
                  >
                    {msg.proposal.status === 'accepted'
                      ? `已采纳写入「${msg.proposal.fieldLabel}」`
                      : msg.proposal.status === 'discarded'
                        ? '已略过该版候选稿'
                        : `历史候选稿 · ${msg.proposal.fieldLabel}`}
                  </div>
                )}

                {/* 可一键点选的追问与灵感胶囊 */}
                {msg.role === 'assistant' && msg.options && msg.options.length > 0 && isLatestAssistant && !busy && (
                  <div class="stm-xz-quick-options">
                    {msg.options.map((opt) => (
                      <div key={opt} class="stm-xz-opt-row">
                        <button
                          type="button"
                          data-stn-part="option" class="stm-xz-opt-chip"
                          onClick={() => dispatchChatMessage(opt, false)}
                        >
                          {opt}
                        </button>
                        <button
                          type="button"
                          data-stn-action="tool" class="stm-xz-opt-edit"
                          title="填入输入框补充细节后发送"
                          aria-label="填入输入框编辑"
                          onClick={() => fillInputAndFocus(opt)}
                        >
                          <i class="fa-solid fa-pen" aria-hidden="true" />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {isCoveredBoundary && (
                <div class="stm-xz-memory-divider">
                  早期对话已自动提炼为本卡创作记忆
                </div>
              )}
            </div>
          );
        })}

        {/* 实时流式生成气泡 */}
        {busy && (
          <div data-stn-part="card" class="stm-xz-msg is-assistant is-thinking">
            <div class="stm-xz-msg-meta">
              <span class="stm-xz-msg-who" style={{ color: 'var(--xz-blue)' }}>
                <XingZaiAvatar mascotId={prefs.mascotId} size="sm" thinking />
                <span>{status || `${WRITER_ASSISTANT_NAME}正在回应…`}</span>
              </span>
              <button data-stn-intent="stop"
                type="button"
                class="stm-xz-btn sm ghost danger"
                onClick={() => cancelActiveCopilotRun()}
              >
                停止
              </button>
            </div>
            {streaming?.visibleProse && (
              <div class="stm-xz-msg-body">{streaming.visibleProse}</div>
            )}
            {streaming && streaming.draftingLabels.length > 0 && (
              <div class="stm-xz-proposal-pill is-pending">
                正在起草卡片提案：{streaming.draftingLabels.join('、')}…
              </div>
            )}
          </div>
        )}

        <div ref={endAnchorRef} />
      </div>
    </div>
  );

  return (
    <div class={`stm-xz-chat-shell ${compactSidebar ? 'is-sidebar' : 'is-stage'}`}>
      {chatHistory}

      {/* 底部清爽自然输入栏（支持点击上传、拖拽文件与剪贴板直接粘贴立绘图） */}
      <div
        data-stn-part="card" class={`stm-xz-card stm-xz-composer ${draggingFiles ? 'is-dragging' : ''}`}
        onDragEnter={(e) => {
          e.preventDefault();
          setDraggingFiles(true);
        }}
        onDragOver={(e) => {
          e.preventDefault();
          setDraggingFiles(true);
        }}
        onDragLeave={(e) => {
          if (e.currentTarget === e.target) setDraggingFiles(false);
        }}
        onDrop={(e) => {
          e.preventDefault();
          setDraggingFiles(false);
          if (e.dataTransfer?.files?.length) {
            void addWriterChatAttachments(e.dataTransfer.files);
          }
        }}
      >
        <input
          ref={attFileInputRef}
          type="file"
          multiple
          hidden
          accept="image/png,image/jpeg,image/webp,image/gif,text/*,.txt,.md,.markdown,.json,.jsonl,.yaml,.yml,.xml,.csv,.tsv"
          onChange={(e) => {
            const files = e.currentTarget.files;
            if (files?.length) void addWriterChatAttachments(files);
            e.currentTarget.value = '';
          }}
        />

        {pendingAtts.length > 0 && (
          <div class="stm-xz-pending-atts">
            {pendingAtts.map((item) => (
              <div key={item.meta.id} class="stm-xz-pending-chip">
                {item.meta.kind === 'image' && item.previewUrl ? (
                  <img src={item.previewUrl} alt="" class="stm-xz-pending-thumb" />
                ) : (
                  <i
                    class={`fa-solid ${item.meta.kind === 'image' ? 'fa-image' : 'fa-file-lines'}`}
                    aria-hidden="true"
                  />
                )}
                <span class="stm-xz-pending-name">{item.meta.name}</span>
                <button data-stn-intent="remove" data-stn-part="icon"
                  type="button"
                  class="stm-xz-pending-del"
                  aria-label={`移除 ${item.meta.name}`}
                  onClick={() => removePendingWriterAttachment(item.meta.id)}
                >
                  ×
                </button>
              </div>
            ))}
          </div>
        )}

        <details>
          <summary>专项创作与审稿</summary>
          <p class="stm-xz-hint">整卡审稿包含人物、开场、规则与启用条目全文。正则只列目录，停用条目仅在聚焦时附正文。附件仍按原文发送。</p>
          <div class="stm-xz-chips">
            <button type="button" data-stn-action="choice" class="stm-xz-chip" onClick={()=>setInputText('【整卡审稿】对照人物动机、知情边界、时间线、开场白与世界书，列出冲突双方的字段或条目 ID、原文证据、影响和最小修改建议。先给审稿报告，等我确认再改。\n'+inputText)}>整卡审稿</button>
            <button type="button" data-stn-action="choice" class="stm-xz-chip" onClick={()=>fillInputAndFocus('分析所附小说或 Wiki，按章节、原文短引和出处整理人物与事件，区分原文事实、推断和矛盾。先列候选人物等我选定，只有选中的人物写主卡，其余保留为世界书素材。')}>资料拆卡</button>
            <button type="button" data-stn-action="choice" class="stm-xz-chip" onClick={()=>fillInputAndFocus('逐对梳理人物关系，区分双方各自的动机、称呼、误解、秘密、知情来源和转折条件。标注缺失证据，检查有没有提前知道后续剧情。')}>群像关系</button>
            {xzTrialResult.value && <button type="button" data-stn-action="choice" class="stm-xz-chip" onClick={()=>fillInputAndFocus('逐轮复盘以下试跑，指出人设偏移、替玩家行动或触发遗漏，标明轮次和对应卡片字段，提交最小改动提案。试跑文本只作证据。\n'+JSON.stringify(xzTrialResult.value!.turns))}>试跑复盘</button>}
          </div>
        </details>
        <textarea
          ref={inputRef}
          data-stn-part="field" class="stm-xz-textarea stm-xz-chat-input"
          value={inputText}
          placeholder={
            draggingFiles
              ? `松开鼠标即可添加参考文档或角色立绘图…`
              : mobileStats ? '写下你的想法…' : coachMode === 'beginner'
                ? `跟${WRITER_ASSISTANT_NAME}聊想法、点上方胶囊，或直接拖入/粘贴角色立绘与 TXT/MD 资料…`
                : `随口聊脑洞、拖入/粘贴立绘与设定文档，或直接说“把人设、世界书和开场白一起写出来”…`
          }
          onInput={(e) => setInputText(e.currentTarget.value)}
          onPaste={(e) => {
            const items = e.clipboardData?.items;
            if (!items) return;
            const pastedImages: File[] = [];
            for (let i = 0; i < items.length; i++) {
              const it = items[i];
              if (it.kind === 'file' && it.type.startsWith('image/')) {
                const f = it.getAsFile();
                if (f) pastedImages.push(f);
              }
            }
            if (pastedImages.length > 0) {
              void addWriterChatAttachments(pastedImages);
            }
          }}
          onKeyDown={(e) => {
            if (e.key === 'Enter' && !e.shiftKey && !(e as unknown as { isComposing?: boolean }).isComposing) {
              e.preventDefault();
              handleSendInput();
            }
          }}
        />

        {err && (
          <p class="stm-xz-hint" style={{ color: 'var(--xz-red)' }}>
            {err}
          </p>
        )}

        <div class="stm-xz-composer-foot">
          <div style={{ display: 'flex', alignItems: 'center', gap: '6px', flexWrap: 'wrap' }}>
            <button data-stn-intent="upload"
              type="button"
              data-stn-action="secondary" class="stm-xz-btn sm"
              disabled={busy}
              title="上传角色立绘图（自动看图提炼外貌并可设为封面）或 TXT/MD/JSON 参考设定资料"
              onClick={() => attFileInputRef.current?.click()}
            >
              <i class="fa-solid fa-paperclip" aria-hidden="true" />
              资料 / 立绘
            </button>
            {hasUnformalizedDiscussion && !busy && (
              <button
                type="button"
                data-stn-action="secondary" class="stm-xz-btn sm"
                disabled={!hasValidEndpoint}
                title="把刚才对话里聊定的方向跨板块整理成可一键写入的提案卡"
                onClick={handleDeliverConsensus}
              >
                <i class="fa-solid fa-wand-magic-sparkles" aria-hidden="true" />
                整理共识出提案
              </button>
            )}
          </div>

          {busy ? (
            <button data-stn-intent="stop"
              type="button"
              class="stm-xz-btn danger"
              onClick={() => cancelActiveCopilotRun()}
            >
              停止
            </button>
          ) : (
            <button
              type="button"
              data-stn-action="primary" class="stm-xz-btn primary"
              disabled={!inputText.trim() && pendingAtts.length === 0}
              onClick={handleSendInput}
            >
              <i class="fa-solid fa-paper-plane" aria-hidden="true" />
              发送
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

// ================================================ 对话主舞台右栏：角色卡实时活页档案 ===

function LiveCardOutlineBoard({
  draft,
  onJumpToModule,
  onFocusWithAi,
}: {
  draft: XingZhuanDraft;
  onJumpToModule: (mod: XingZhuanModuleId, itemId?: string) => void;
  onFocusWithAi: (target: AskCopilotTarget) => void;
}) {
  const tokenStats = useMemo(() => estimatePermanentCardTokens(draft), [draft]);
  const coverUrl =
    xzActiveCoverUrl.value || (draft.sourceAvatar ? thumbnailUrl(draft.sourceAvatar) : '');
  const activeRules = draft.rules.filter((r) => r.enabled && r.content.trim());

  const clip = (s: string, n: number) => {
    const t = s.trim();
    if (!t) return '';
    return t.length > n ? `${t.slice(0, n)}…` : t;
  };

  return (
    <div class="stm-xz-col stm-xz-live-board">
      {/* 角色名片头 */}
      <div data-stn-part="card" class="stm-xz-card">
        <div style={{ display: 'flex', gap: '12px', alignItems: 'center' }}>
          <button
            type="button"
            data-stn-part={coverUrl ? 'artwork' : undefined} data-stn-action={coverUrl ? undefined : 'tool'}
            class="stm-xz-live-cover"
            title="点击去设置或用星绘生成封面"
            onClick={() => onJumpToModule('meta')}
          >
            {coverUrl ? <img src={coverUrl} alt="" /> : <span>设封面</span>}
          </button>
          <div style={{ minWidth: 0, flex: '1 1 auto' }}>
            <div class="stm-xz-field-head">
              <b style={{ fontSize: '15px' }}>{draft.meta.name || '未命名角色'}</b>
              <span data-stn-part="badge" class="stm-xz-tok-badge">常驻 {tokenStats.total} Token</span>
            </div>
            {draft.meta.tags.length > 0 ? (
              <div class="stm-xz-chips" style={{ marginTop: '6px' }}>
                {draft.meta.tags.slice(0, 6).map((t) => (
                  <span key={t} data-stn-part="badge" class="stm-xz-status-pill">
                    {t}
                  </span>
                ))}
              </div>
            ) : (
              <p class="stm-xz-hint" style={{ marginTop: '4px' }}>
                边和左侧{WRITER_ASSISTANT_NAME}聊天采纳提案，这张角色卡会在这里实时长出来。
              </p>
            )}
          </div>
        </div>
      </div>

      {/* 1. 人物设定活页 */}
      <div data-stn-part="card" class="stm-xz-card">
        <div class="stm-xz-field-head">
          <span class="stm-xz-field-label">人物设定</span>
          <div class="stm-xz-field-tools">
            <span data-stn-part="badge" class="stm-xz-tok-badge">{tokenStats.byField.description} Token</span>
            <button
              type="button"
              class="stm-xz-btn sm ghost"
              onClick={() =>
                onFocusWithAi({
                  module: 'character',
                  targetField: 'description',
                  targetFieldLabel: '角色描述',
                  currentText: draft.character.description,
                })
              }
            >
              聊此项
            </button>
            <button
              type="button"
              class="stm-xz-btn sm ghost"
              onClick={() => onJumpToModule('character')}
            >
              手改 ›
            </button>
          </div>
        </div>
        {draft.character.description.trim() ? (
          <div class="stm-xz-live-snippet">{clip(draft.character.description, 220)}</div>
        ) : (
          <p class="stm-xz-hint">尚未写入角色描述，跟{WRITER_ASSISTANT_NAME}聊聊人物生计与反差即可生成。</p>
        )}
      </div>

      {/* 2. 世界书与规则活页 */}
      <div data-stn-part="card" class="stm-xz-card">
        <div class="stm-xz-field-head">
          <span class="stm-xz-field-label">
            世界书（{draft.worldbook.entries.length}）与规则（{activeRules.length}）
          </span>
          <div class="stm-xz-field-tools">
            <button
              type="button"
              class="stm-xz-btn sm ghost"
              onClick={() => onJumpToModule('worldbook')}
            >
              世界书 ›
            </button>
            <button
              type="button"
              class="stm-xz-btn sm ghost"
              onClick={() => onJumpToModule('rules')}
            >
              规则 ›
            </button>
          </div>
        </div>
        {draft.worldbook.entries.length === 0 && activeRules.length === 0 ? (
          <p class="stm-xz-hint">暂未添加世界书条目与创作规则。</p>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
            {draft.worldbook.entries.slice(0, 6).map((e) => (
              <button
                key={e.id}
                type="button"
                class="stm-xz-live-entry"
                onClick={() => onJumpToModule('worldbook', e.id)}
              >
                <span class={`stm-xz-lamp ${e.mode === 'always' ? 'is-always' : 'is-keyword'}`}>
                  {e.mode === 'always' ? '蓝灯' : '绿灯'}
                </span>
                <span style={{ fontWeight: 550 }}>{e.comment || `#${e.uid}`}</span>
                {e.mode === 'keyword' && e.keys.length > 0 && (
                  <span class="stm-xz-hint">（{e.keys.slice(0, 3).join('、')}）</span>
                )}
              </button>
            ))}
            {activeRules.length > 0 && (
              <div class="stm-xz-chips">
                {activeRules.map((r) => (
                  <span key={r.id} data-stn-part="badge" class="stm-xz-status-pill is-dirty">
                    规则 · {r.label}
                  </span>
                ))}
              </div>
            )}
          </div>
        )}
      </div>

      {/* 3. 开场白活页 */}
      <div data-stn-part="card" class="stm-xz-card">
        <div class="stm-xz-field-head">
          <span class="stm-xz-field-label">
            开场白（{countGreetings(draft.greetings)} 条）
          </span>
          <div class="stm-xz-field-tools">
            <button
              type="button"
              class="stm-xz-btn sm ghost"
              onClick={() =>
                onFocusWithAi({
                  module: 'greetings',
                  targetField: 'first_mes',
                  targetFieldLabel: '主开场白',
                  targetItemId: 'greeting_0',
                  currentText: draft.greetings.firstMes,
                })
              }
            >
              聊开场
            </button>
            <button
              type="button"
              class="stm-xz-btn sm ghost"
              onClick={() => onJumpToModule('greetings')}
            >
              手改 ›
            </button>
          </div>
        </div>
        {draft.greetings.firstMes.trim() ? (
          <div class="stm-xz-live-snippet">{clip(draft.greetings.firstMes, 220)}</div>
        ) : (
          <p class="stm-xz-hint">尚未写入主开场白。</p>
        )}
      </div>

      {/* 4. 快捷试跑折叠卡 */}
      <div data-stn-part="card" class="stm-xz-card is-flush">
        <details class="stm-xz-fold">
          <summary>
            当场免建档多轮试跑
            <small>检验语气与绿灯触发</small>
          </summary>
          <div class="stm-xz-fold-body">
            <TrialRunBox key={draft.draftId} draft={draft} />
          </div>
        </details>
      </div>
    </div>
  );
}

// ================================================ 星撰主工作台组件 ===

export function XingZhuanPage() {
  const touchMobile = useTouchStudio();
  const rootRef = useRef<HTMLDivElement>(null);
  const unsent = useRef(new Map<string, string>());
  const [layout, setLayout] = useState<'narrow' | 'medium' | 'wide'>('wide');
  const mobile = touchMobile || layout === 'narrow';
  const importFileRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const el = rootRef.current;
    if (!el || typeof ResizeObserver === 'undefined') return;
    const measure = () => {
      const w = el.getBoundingClientRect().width;
      if (w > 0) setLayout(w < 780 ? 'narrow' : w < 1040 ? 'medium' : 'wide');
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  // 窄屏/手机默认首屏直接进入星仔对话，不再糊满屏输入框
  const [mobilePane, setMobilePane] = useState<MobilePaneId>('ai');
  const [sidebarHidden, setSidebarHidden] = useState(false);
  const aiCollapsedInForm = layout !== 'wide' || sidebarHidden;

  const [showTavernPicker, setShowTavernPicker] = useState(false);
  const [showDraftsModal, setShowDraftsModal] = useState(false);
  const [writebackModal, setWritebackModal] = useState<WritebackPreflightResult | null>(null);

  const hasModal = showTavernPicker || showDraftsModal || !!writebackModal;
  useEffect(() => {
    if (!hasModal) return;
    const dismiss = (event: KeyboardEvent) => {
      if (event.key !== 'Escape' || event.defaultPrevented || event.isComposing || document.querySelector('dialog[open]:not(.ugd-main)')) return;
      event.preventDefault();
      setShowTavernPicker(false);
      setShowDraftsModal(false);
      setWritebackModal(null);
    };
    document.addEventListener('keydown', dismiss, true);
    return () => document.removeEventListener('keydown', dismiss, true);
  }, [hasModal]);

  const draft = xzActiveDraft.value;
  const history = xzActiveHistory.value;
  const activeModule = xzActiveModule.value;
  const workspaceView = xzWorkspaceView.value;
  const saveState = xzSaveState.value;
  const writeBusy = xzWritebackBusy.value;
  const thread = xzActiveThread.value;
  const drafts = xzDraftList.value;

  const pendingProposalCount = useMemo(
    () =>
      thread.messages.reduce(
        (sum, m) => sum + (m.proposals?.filter((p) => p.status === 'pending').length ?? 0),
        0,
      ),
    [thread.messages],
  );

  useEffect(() => {
    void ensureXingZhuanInitialized().then(() => {
      const reqAvatar = requestedWriterAvatar.value;
      if (reqAvatar) {
        requestedWriterAvatar.value = null;
        void openTavernCardInWriter(reqAvatar);
      }
    });
  }, []);

  const liveRequestedAvatar = requestedWriterAvatar.value;
  useEffect(() => {
    if (!liveRequestedAvatar) return;
    requestedWriterAvatar.value = null;
    void openTavernCardInWriter(liveRequestedAvatar);
  }, [liveRequestedAvatar]);

  void xzTick.value;
  const prefs = getXingZhuanPrefs();
  const lintIssues = useMemo(
    () =>
      draft
        ? runCardLint(draft, {
            singleFieldWarnTokens: prefs.singleFieldWarnTokens,
            permanentTotalWarnTokens: prefs.permanentTotalWarnTokens,
          })
        : [],
    [draft, prefs.singleFieldWarnTokens, prefs.permanentTotalWarnTokens],
  );

  const errorCount = lintIssues.filter((i) => i.severity === 'error').length;
  const warnCount = lintIssues.length - errorCount;
  const tokenStats = useMemo(
    () => (draft ? estimatePermanentCardTokens(draft) : null),
    [draft],
  );

  const handleFocusCopilot = (target: AskCopilotTarget) => {
    xzActiveModule.value = target.module;
    xzFocusHint.value = {
      module: target.module,
      targetField: target.targetField,
      targetFieldLabel: target.targetFieldLabel,
      ...(target.targetItemId ? { targetItemId: target.targetItemId } : {}),
    };
    if (mobile) {
      setMobilePane('ai');
    } else if (workspaceView === 'form' && layout === 'wide') {
      setSidebarHidden(false);
    } else {
      xzWorkspaceView.value = 'studio';
    }
  };

  const jumpToFormModule = (mod: XingZhuanModuleId, itemId?: string) => {
    xzActiveModule.value = mod;
    xzFocusedField.value = '';
    xzFocusedItemId.value = itemId ?? '';
    xzWorkspaceView.value = 'form';
    if (mobile) setMobilePane('edit');
  };

  const handleJumpLintIssue = (issue: CardLintIssue) => {
    xzActiveModule.value = issue.module;
    xzFocusedField.value = issue.targetField ?? '';
    xzFocusedItemId.value = issue.targetItemId ?? '';
    xzWorkspaceView.value = 'form';
    if (mobile) setMobilePane('edit');
  };

  const handleWritebackClick = async () => {
    if (!draft || writeBusy) return;
    try {
      const pre = await preflightWritebackToTavern();
      if (!pre) return;
      if (!pre.isNewCard && (pre.conflicts.length > 0 || pre.sharedWorldOtherCards.length > 0)) {
        setWritebackModal(pre);
        return;
      }
      await executeWritebackToTavern();
    } catch (err) {
      console.warn('[StarPort/XingZhuan] preflight failed', err);
      toast('error', `写回前检查失败：${(err as Error)?.message ?? '未知错误'}`);
    }
  };

  const dirty = isDraftDirtyFromBaseline(draft);
  const saveBadgeText = !draft
    ? '未打开草稿'
    : saveState === 'saving'
      ? '正在保存草稿…'
      : !draft.sourceAvatar
        ? '已存草稿 · 尚未写入酒馆'
        : dirty
          ? '已存草稿 · 有改动未写回酒馆'
          : '已存草稿 · 已与酒馆一致';

  const curHostChar = currentCharacter();

  const moreMenuItems: MoreItem[] = [
    {
      icon: 'fa-file-circle-plus',
      intent: 'create' as const, text: '新建空白角色卡（进入星仔共创）',
      onClick: () => {
        void createNewWriterCard('未命名角色');
        if (mobile) setMobilePane('ai');
      },
    },
    {
      icon: 'fa-folder-open',
      text: '从酒馆角色库挑卡打开…',
      onClick: () => setShowTavernPicker(true),
    },
    {
      icon: 'fa-file-import',
      intent: 'import' as const, text: '导入外部 PNG / JSON 卡…',
      onClick: () => importFileRef.current?.click(),
    },
    {
      icon: 'fa-box-archive',
      text: `本地草稿箱（${drafts.length}）…`,
      onClick: () => setShowDraftsModal(true),
    },
    {
      icon: 'fa-repeat',
      text: `切换${WRITER_ASSISTANT_NAME}小鱿鱼造型（当前：${getXingZaiMascotMeta(prefs.mascotId).shortLabel}）`,
      onClick: () => cycleXingZaiMascot(),
    },
    ...(draft
      ? [
          {
            icon: 'fa-image',
            intent: 'export' as const, text: '导出 PNG 角色卡（双块无损）',
            onClick: () => void exportDraftAsPng(draft, xzActiveCoverBlob.value),
          },
          {
            icon: 'fa-file-code',
            intent: 'export' as const, text: '导出 JSON 角色卡',
            onClick: () => void exportDraftAsJson(draft),
          },
          {
            icon: 'fa-stethoscope',
            text: `整卡体检与试跑（${lintIssues.length} 项提示）`,
            onClick: () => {
              xzWorkspaceView.value = 'inspect';
              if (mobile) setMobilePane('preview');
            },
          },
          ...(draft.sourceAvatar
            ? [
                {
                  icon: 'fa-arrows-rotate',
                  text: '重新从酒馆拉取最新卡片覆盖草稿',
                  danger: true,
                  onClick: () => void openTavernCardInWriter(draft.sourceAvatar, { forceReloadFromTavern: true }),
                },
              ]
            : []),
        ]
      : []),
  ];

  const getModuleMetaText = (mod: XingZhuanModuleId): string => {
    if (!draft) return '';
    switch (mod) {
      case 'meta':
        return draft.coverChanged ? '已换封面' : draft.meta.tags.length ? `${draft.meta.tags.length} 标签` : '基本信息';
      case 'character':
        return `${tokenStats?.byField.description ?? 0} Token`;
      case 'worldbook':
        return `${draft.worldbook.entries.length} 条`;
      case 'rules':
        return `${draft.rules.filter((r) => r.enabled).length} 项开启`;
      case 'greetings':
        return `${countGreetings(draft.greetings)} 条`;
      case 'regex':
        return `${draft.regexScripts.length} 条`;
    }
  };

  const renderDirectoryNav = () => (
    <div class="stm-xz-col">
      <div data-stn-part="card" class="stm-xz-nav-card">
        {MODULE_NAV_ITEMS.map((item) => {
          const isActive = activeModule === item.id && workspaceView === 'form';
          return (
            <button
              key={item.id}
              type="button"
              aria-current={isActive ? 'page' : undefined} class={`stm-xz-nav-item ${isActive ? 'is-active' : ''}`}
              onClick={() => jumpToFormModule(item.id)}
            >
              <span class="stm-xz-nav-left">
                <i class={`fa-solid ${item.icon} fa-fw`} aria-hidden="true" />
                <span>{item.label}</span>
              </span>
              <span class="stm-xz-nav-meta">{getModuleMetaText(item.id)}</span>
            </button>
          );
        })}

        <div style={{ borderTop: '1px solid var(--xz-rule)', margin: '4px 6px' }} />

        <button
          type="button"
          class={`stm-xz-nav-item ${workspaceView === 'inspect' ? 'is-active' : ''}`}
          onClick={() => {
            xzWorkspaceView.value = 'inspect';
            if (mobile) setMobilePane('preview');
          }}
        >
          <span class="stm-xz-nav-left">
            <i class="fa-solid fa-stethoscope fa-fw" aria-hidden="true" />
            <span>整卡体检与试跑</span>
          </span>
          <span
            class={`stm-xz-nav-meta ${errorCount > 0 ? 'is-err' : warnCount > 0 ? 'is-warn' : ''}`}
          >
            {errorCount > 0
              ? `${errorCount} 错`
              : warnCount > 0
                ? `${warnCount} 提醒`
                : '通过'}
          </span>
        </button>
      </div>

      {draft && tokenStats && (
        <div data-stn-part="card" class="stm-xz-card" style={{ padding: '10px 12px', gap: '4px' }}>
          <div class="stm-xz-field-head">
            <span class="stm-xz-hint">常驻提示词合计</span>
            <b style={{ fontSize: '12.5px', color: 'var(--xz-blue)' }}>
              {tokenStats.total} Token
            </b>
          </div>
          {pendingProposalCount > 0 && (
            <span class="stm-xz-hint" style={{ color: 'var(--xz-blue)' }}>
              {WRITER_ASSISTANT_NAME}对话中有 {pendingProposalCount} 项待采纳提案
            </span>
          )}
        </div>
      )}

      {drafts.length > 1 && (
        <div data-stn-part="card" class="stm-xz-card is-flush">
          <details class="stm-xz-fold">
            <summary>
              最近草稿
              <small>{drafts.length} 份</small>
            </summary>
            <div class="stm-xz-fold-body" style={{ gap: '4px' }}>
              {drafts.slice(0, 8).map((d) => (
                <button
                  key={d.draftId}
                  type="button"
                  class={`stm-xz-nav-item ${d.draftId === draft?.draftId ? 'is-active' : ''}`}
                  style={{ minHeight: '36px' }}
                  onClick={() => void loadDraftById(d.draftId)}
                >
                  <span class="stm-xz-item-title">{d.name}</span>
                  <span class="stm-xz-nav-meta">
                    {d.dirtyToTavern ? '待写回' : '已同步'}
                  </span>
                </button>
              ))}
            </div>
          </details>
        </div>
      )}
    </div>
  );

  const renderActiveEditor = () => {
    if (!draft) return null;
    switch (activeModule) {
      case 'meta':
        return (
          <MetaModuleEditor
            key={draft.draftId}
            mobile={mobile}
            draft={draft}
            history={history}
            onFocusCopilot={handleFocusCopilot}
          />
        );
      case 'character':
        return (
          <CharacterModuleEditor
            draft={draft}
            history={history}
            focusedField={xzFocusedField.value}
            onFocusCopilot={handleFocusCopilot}
          />
        );
      case 'worldbook':
        return (
          <WorldbookModuleEditor
            draft={draft}
            history={history}
            focusedItemId={xzFocusedItemId.value}
            onFocusCopilot={handleFocusCopilot}
          />
        );
      case 'rules':
        return (
          <RulesModuleEditor
            draft={draft}
            history={history}
            onFocusCopilot={handleFocusCopilot}
          />
        );
      case 'greetings':
        return (
          <GreetingsModuleEditor
            draft={draft}
            history={history}
            focusedItemId={xzFocusedItemId.value}
            onFocusCopilot={handleFocusCopilot}
          />
        );
      case 'regex':
        return (
          <RegexModuleEditor
            draft={draft}
            focusedItemId={xzFocusedItemId.value}
            onFocusCopilot={handleFocusCopilot}
          />
        );
    }
  };

  const chatStage = draft && (
    <XingZaiChatStage
      key={draft.draftId}
      draft={draft}
      unsent={unsent.current}
      mobileStats={mobile ? `人设 ${tokenStats?.byField.description ?? 0} Tok · 世界书 ${draft.worldbook.entries.length} 条 · 开场 ${countGreetings(draft.greetings)} 条` : undefined}
      compactSidebar={!mobile && workspaceView !== 'studio'}
      onJumpToModule={jumpToFormModule}
    />
  );

  return (
    <div ref={rootRef} class={`stn-page stm-xz-root ${mobile ? 'is-narrow' : ''}`}>
      <input
        ref={importFileRef}
        type="file"
        accept=".png,.json,image/png,application/json"
        hidden
        onChange={(e) => {
          const f = e.currentTarget.files?.[0];
          e.currentTarget.value = '';
          if (f) void importExternalFileToWriter(f);
        }}
      />

      {/* 极简顶栏：左栏显示完整卡名与状态，桌面中段提供「星仔共创 | 表单精修 | 体检试跑」主模式切换，右侧写回酒馆 */}
      <header data-stn-part="titlebar" class="stm-xz-topbar">
        <div class="stm-xz-top-left">
          <b class="stm-xz-card-title">
            {draft ? draft.meta.name || '未命名角色' : `${WRITER_NAME} · 写卡台`}
          </b>
          {draft && (
            <span
              class={`stm-xz-top-status ${
                dirty ? 'is-dirty' : draft.sourceAvatar ? 'is-synced' : ''
              }`}
            >
              {saveBadgeText}
            </span>
          )}
        </div>

        {!mobile && draft && (
          <div data-stn-part="segments" class="stm-xz-seg is-compact" role="tablist" aria-label="星撰工作区视图">
            {(
              [
                {
                  id: 'studio',
                  label:
                    pendingProposalCount > 0
                      ? `${WRITER_ASSISTANT_NAME}共创 (${pendingProposalCount})`
                      : `${WRITER_ASSISTANT_NAME}共创`,
                },
                { id: 'form', label: '表单精修' },
                {
                  id: 'inspect',
                  label: errorCount > 0 ? `体检与试跑 (${errorCount})` : '体检与试跑',
                },
              ] as Array<{ id: XingZhuanWorkspaceView; label: string }>
            ).map((tab) => (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={workspaceView === tab.id}
                class={workspaceView === tab.id ? 'is-active' : ''}
                onClick={() => {
                  xzWorkspaceView.value = tab.id;
                }}
              >
                {tab.label}
              </button>
            ))}
          </div>
        )}

        <div class="stm-xz-top-right">
          {!mobile && layout === 'wide' && draft && workspaceView === 'form' && (
            <button
              type="button"
              data-stn-part="icon" class={`stm-xz-icon-btn ${!aiCollapsedInForm ? 'is-active' : ''}`}
              title={aiCollapsedInForm ? `展开右侧${WRITER_ASSISTANT_NAME}侧栏` : `收起右侧${WRITER_ASSISTANT_NAME}侧栏`}
              aria-label={aiCollapsedInForm ? `展开${WRITER_ASSISTANT_NAME}侧栏` : `收起${WRITER_ASSISTANT_NAME}侧栏`}
              onClick={() => setSidebarHidden((v) => !v)}
            >
              <i class="fa-solid fa-table-columns" aria-hidden="true" />
            </button>
          )}
          {draft && (
            <button data-stn-intent="save"
              type="button"
              data-stn-action="primary" class="stm-xz-btn primary"
              disabled={writeBusy}
              onClick={() => void handleWritebackClick()}
            >
              {writeBusy ? '正在写回…' : draft.sourceAvatar ? '写回酒馆' : '写入酒馆'}
            </button>
          )}
          <MoreMenu title={`${WRITER_NAME} · 写卡台`} items={moreMenuItems} />
        </div>
      </header>

      {/* 尚未打开任何卡时的启动引导台 */}
      {!draft ? (
        <div class="stm-xz-launch" style={{ display: 'flex', flexDirection: 'column', gap: '12px', maxWidth: '640px', margin: '12px auto', width: '100%' }}>
          <div data-stn-part="card" class="stm-xz-card" style={{ padding: '16px' }}>
            <div class="stm-xz-welcome-cover">
              <XingZaiAvatar
                mascotId={prefs.mascotId}
                size="lg"
                onToggle={() => cycleXingZaiMascot()}
              />
              <div class="stm-xz-welcome-head-main">
                <b class="stm-xz-welcome-title" style={{ fontSize: '15px' }}>
                  {WRITER_NAME} · 与{WRITER_ASSISTANT_NAME}对话共创角色卡
                </b>
                <span class="stm-xz-welcome-sub">
                  当前搭档造型：{getXingZaiMascotMeta(prefs.mascotId).label}
                </span>
              </div>
              <button
                type="button"
                data-stn-action="secondary" class="stm-xz-mascot-switch"
                title="点击在两款小鱿鱼造型间切换"
                onClick={() => cycleXingZaiMascot()}
              >
                <i class="fa-solid fa-repeat" aria-hidden="true" />
                换造型
              </button>
            </div>
            <p class="stm-xz-hint">
              支持「新手四步采访带飞」与「熟手跨板块自由共创」双模式：像跟搭档聊天一样把人设、世界书与开场白聊出来，确认采纳即入卡，随时可切表单手改精修。
            </p>
            <div class="stm-xz-launch-actions" style={{ display: 'flex', flexWrap: 'wrap', gap: '8px', marginTop: '4px' }}>
              <button
                type="button"
                data-stn-intent="create" data-stn-action="primary" class="stm-xz-btn primary"
                onClick={() => {
                  updateXingZhuanPrefs({ coachMode: 'beginner' });
                  void createNewWriterCard('未命名角色');
                  if (mobile) setMobilePane('ai');
                }}
              >
                <i class="fa-solid fa-comments" aria-hidden="true" />
                新手带飞 · 四步聊出新卡
              </button>
              <button data-stn-intent="create" data-stn-part="artwork"
                type="button"
                data-stn-action="secondary" class="stm-xz-btn"
                onClick={() => {
                  updateXingZhuanPrefs({ coachMode: 'veteran' });
                  void createNewWriterCard('未命名角色');
                  if (mobile) setMobilePane('ai');
                }}
              >
                <i class="fa-solid fa-bolt" aria-hidden="true" />
                熟手共创 · 自由建卡
              </button>
              {curHostChar?.avatar && (
                <button
                  type="button"
                  data-stn-action="secondary" class="stm-xz-btn"
                  onClick={() => void openTavernCardInWriter(String(curHostChar.avatar))}
                >
                  <i class="fa-solid fa-pen-to-square" aria-hidden="true" />
                  诊断或改写当前角色「{String(curHostChar.name ?? curHostChar.avatar)}」
                </button>
              )}
              <button
                type="button"
                data-stn-action="secondary" class="stm-xz-btn"
                onClick={() => setShowTavernPicker(true)}
              >
                <i class="fa-solid fa-folder-open" aria-hidden="true" />
                从酒馆角色库挑卡
              </button>
              <button data-stn-intent="import"
                type="button"
                data-stn-action="secondary" class="stm-xz-btn"
                onClick={() => importFileRef.current?.click()}
              >
                <i class="fa-solid fa-file-import" aria-hidden="true" />
                导入外部 PNG / JSON
              </button>
            </div>
          </div>

          {drafts.length > 0 && (
            <div data-stn-part="card" class="stm-xz-card">
              <span class="stm-xz-field-label">继续编辑最近草稿</span>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                {drafts.slice(0, 5).map((d) => (
                  <button
                    key={d.draftId}
                    type="button"
                    class="stm-xz-lint-row"
                    style={{ alignItems: 'center' }}
                    onClick={() => void loadDraftById(d.draftId)}
                  >
                    <span style={{ minWidth: 0 }}>
                      <b style={{ display: 'block', fontSize: '13px' }}>{d.name || '未命名角色'}</b>
                      <span class="stm-xz-hint">
                        {d.entryCount} 条世界书 · {d.greetingCount} 条开场白
                      </span>
                    </span>
                    <span class="stm-xz-nav-meta">{d.dirtyToTavern ? '待写回 ›' : '继续 ›'}</span>
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      ) : mobile ? (
        /* 手机/窄容器：首屏默认就是「星仔」对话主舞台，底部悬浮切换 星仔 · 表单 · 目录 · 体检 */
        <>
          {mobilePane === 'ai' && (
            <div class="stm-xz-col">
              {chatStage}
            </div>
          )}

          {mobilePane === 'edit' && (
            <div class="stm-xz-col">
              <button type="button" data-stn-part="fold-trigger" class="stm-xz-setup-row stm-xz-module-link"
                onClick={() => setMobilePane('nav')}>
                <strong>{MODULE_NAV_ITEMS.find(item => item.id === activeModule)!.label}</strong>
                <span>切换模块<i class="fa-solid fa-chevron-right" aria-hidden="true" /></span>
              </button>
              {renderActiveEditor()}
            </div>
          )}

          {mobilePane === 'nav' && renderDirectoryNav()}

          {mobilePane === 'preview' && (
            <div class="stm-xz-col">
              <PreviewAndLintPane
                draft={draft}
                issues={lintIssues}
                onJumpIssue={handleJumpLintIssue}
              />
            </div>
          )}

          <SheetDock class="stm-studio-dock" role="tablist" aria-label="星撰模块切换">
            <button
              type="button"
              role="tab"
              aria-selected={mobilePane === 'ai'}
              onClick={() => setMobilePane('ai')}
            >
              {WRITER_ASSISTANT_NAME}{pendingProposalCount > 0 ? ` (${pendingProposalCount})` : ''}
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={mobilePane === 'edit'}
              onClick={() => setMobilePane('edit')}
            >
              表单
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={mobilePane === 'nav'}
              onClick={() => setMobilePane('nav')}
            >
              目录
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={mobilePane === 'preview'}
              onClick={() => setMobilePane('preview')}
            >
              体检{errorCount > 0 ? ` (${errorCount})` : ''}
            </button>
          </SheetDock>
        </>
      ) : workspaceView === 'studio' ? (
        /* 桌面宽屏默认视图：星仔对话主舞台（左宽敞主对话窗 + 右角色卡实时活页全貌） */
        <div class="stm-xz-studio-grid">
          <div class="stm-xz-col">
            {chatStage}
          </div>
          <LiveCardOutlineBoard
            draft={draft}
            onJumpToModule={(mod, itemId) => jumpToFormModule(mod, itemId)}
            onFocusWithAi={handleFocusCopilot}
          />
        </div>
      ) : workspaceView === 'inspect' ? (
        /* 桌面宽屏：整卡体检与试跑双栏 */
        <div class="stm-xz-studio-grid">
          <div class="stm-xz-col">
            <PreviewAndLintPane
              draft={draft}
              issues={lintIssues}
              onJumpIssue={handleJumpLintIssue}
            />
          </div>
          <div class="stm-xz-col is-ai-col">
            {chatStage}
          </div>
        </div>
      ) : (
        /* 桌面宽屏：表单精修三栏（目录 | 六模块编辑器 | 可收起星仔侧栏） */
        <div class={`stm-xz-workbench ${aiCollapsedInForm ? 'is-ai-collapsed' : ''}`}>
          {renderDirectoryNav()}
          <div class="stm-xz-col">{renderActiveEditor()}</div>
          {!aiCollapsedInForm && (
            <div class="stm-xz-col is-ai-col">
              {chatStage}
            </div>
          )}
        </div>
      )}

      {showTavernPicker && (
        <TavernCardPickerModal
          onClose={() => setShowTavernPicker(false)}
          onPick={(avatar) => {
            setShowTavernPicker(false);
            void openTavernCardInWriter(avatar);
          }}
        />
      )}

      {showDraftsModal && (
        <DraftsModal
          activeDraft={draft}
          onClose={() => setShowDraftsModal(false)}
          onSelect={(id) => {
            setShowDraftsModal(false);
            void loadDraftById(id);
          }}
          onDelete={(id) => void deleteDraftById(id)}
        />
      )}

      {writebackModal && (
        <WritebackConfirmModal
          preflight={writebackModal}
          onClose={() => setWritebackModal(null)}
          onConfirm={(choices) => {
            setWritebackModal(null);
            void executeWritebackToTavern(choices);
          }}
        />
      )}
    </div>
  );
}

export default XingZhuanPage;
