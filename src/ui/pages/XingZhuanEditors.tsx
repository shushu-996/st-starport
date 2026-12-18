/**
 * 星撰 · 六大核心创作模块编辑器组件：
 * 1. 封面与信息（本地上传 + 星绘直出封面 / 画廊回填）
 * 2. 人物设定（实时 Token 占比条 + 人物生境五维引导面板与落点选择 + 六大标准字段）
 * 3. 本卡世界书（常驻蓝灯 / 关键词绿灯分组、主次触发词、深度位置与检索）
 * 4. 创作规则（文风 / 禁词 / 红线 / 视角 / 排版模块化开关，关闭项绝不写进卡）
 * 5. 多开场白（主开场白与备选开场白增删、排序、设为主开场、预览与星声试听跳转）
 * 6. 本卡正则（增删改 + 离线样本文本替换试跑）
 */

import { useEffect, useMemo, useRef, useState } from 'preact/hooks';
import { ILLUSTRATION_NAME, WRITER_ASSISTANT_NAME } from '../../core/name';
import { estimateTokens, matchSearch } from '../../core/text';
import {
  HABITAT_DIMENSION_META,
  createBlankRegexRule,
  createBlankWorldEntry,
  runOfflineRegexPreview,
  type WorldEntryPosition,
  type WorldEntryRole,
  type XingZhuanDraft,
  type XingZhuanModuleId,
  type XingZhuanRegexRule,
  type XingZhuanWorldEntry,
} from '../../core/xingzhuan/cardModel';
import { getFieldRevisions, type FieldHistoryMap } from '../../core/xingzhuan/history';
import { thumbnailUrl } from '../../tools/cards/cards';
import {
  applyActiveHabitatGuide,
  applyCoverFromImageUrl,
  estimatePermanentCardTokens,
  generateCoverWithStarPaint,
  listRecentChatCoverCandidates,
  mutateActiveDraft,
  rollbackActiveField,
  updateActiveCoverBlob,
  xzActiveCoverUrl,
} from '../../tools/xingzhuan/engine';
import { WorldbookRefine } from './XingZhuanRefine';
import { Toggle } from '../common';
import { SearchField } from '../SearchField';
import { openStarPaint, openStarVoice } from '../views';

export interface AskCopilotTarget {
  module: XingZhuanModuleId;
  targetField: string;
  targetFieldLabel: string;
  targetItemId?: string;
  currentText: string;
}

function parseCommaList(raw: string): string[] {
  return raw
    .split(/[,，]+/)
    .map((x) => x.trim())
    .filter(Boolean);
}

/** 保持输入过程中的末尾中英文逗号不被受控重绘吞掉，失焦或切卡时自动规整 */
function CommaListInput({
  items,
  placeholder,
  onChange,
}: {
  items: readonly string[];
  placeholder: string;
  onChange: (next: string[]) => void;
}) {
  const canonical = items.join(', ');
  const [text, setText] = useState(canonical);
  const focusedRef = useRef(false);

  useEffect(() => {
    if (!focusedRef.current) {
      setText(canonical);
    }
  }, [canonical]);

  return (
    <input
      data-stn-part="field" class="stm-xz-input"
      value={text}
      placeholder={placeholder}
      onFocus={() => {
        focusedRef.current = true;
      }}
      onBlur={() => {
        focusedRef.current = false;
        setText(items.join(', '));
      }}
      onInput={(e) => {
        const raw = e.currentTarget.value;
        setText(raw);
        onChange(parseCommaList(raw));
      }}
    />
  );
}

function FieldHeader({
  label,
  text,
  history,
  historyKey,
  onUndo,
  onAskAi,
}: {
  label: string;
  text: string;
  history: FieldHistoryMap;
  historyKey: string;
  onUndo: () => void;
  onAskAi: () => void;
}) {
  const tok = useMemo(() => estimateTokens(text), [text]);
  const revCount = getFieldRevisions(history, historyKey).length;
  return (
    <div class="stm-xz-field-head">
      <span class="stm-xz-field-label">{label}</span>
      <span class="stm-xz-field-tools">
        <span class="stm-xz-tok-badge">{tok} Token</span>
        {revCount > 0 && (
          <button data-stn-intent="undo"
            type="button"
            class="stm-xz-btn sm ghost"
            title={`回退上一版（当前保留 ${revCount} 版历史）`}
            onClick={onUndo}
          >
            <i class="fa-solid fa-rotate-left" aria-hidden="true" />
            撤销 ({revCount})
          </button>
        )}
        <button type="button" class="stm-xz-btn sm ghost" onClick={onAskAi}>
          <i class="fa-solid fa-comments" aria-hidden="true" />
          找{WRITER_ASSISTANT_NAME}
        </button>
      </span>
    </div>
  );
}

// ================================================ 1. 封面与信息 ===

export function MetaModuleEditor({
  mobile,
  draft,
  history,
  onFocusCopilot,
}: {
  mobile: boolean;
  draft: XingZhuanDraft;
  history: FieldHistoryMap;
  onFocusCopilot: (target: AskCopilotTarget) => void;
}) {
  const fileRef = useRef<HTMLInputElement>(null);
  const [paintPrompt, setPaintPrompt] = useState('');
  const [painting, setPainting] = useState(false);
  const [coverOpen, setCoverOpen] = useState(false);
  const [showPaintBox, setShowPaintBox] = useState(false);

  const coverUrl =
    xzActiveCoverUrl.value || (draft.sourceAvatar ? thumbnailUrl(draft.sourceAvatar) : '');
  const galleryRefs = useMemo(() => listRecentChatCoverCandidates(), [draft.updatedAt]);

  const setMetaField = (
    key: 'name' | 'creator' | 'creator_notes' | 'character_version',
    val: string,
  ) => {
    const prevVal = draft.meta[key];
    mutateActiveDraft(
      (prev) => ({ ...prev, meta: { ...prev.meta, [key]: val } }),
      { fieldKey: key, previousValue: prevVal, newValue: val },
    );
  };

  const coverActions = (
    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
      <input
        ref={fileRef}
        type="file"
        accept="image/*"
        hidden
        onChange={(e) => {
          const f = e.currentTarget.files?.[0];
          e.currentTarget.value = '';
          if (f) void updateActiveCoverBlob(f, true);
        }}
      />
      <button data-stn-intent="upload"
        type="button"
        data-stn-action="secondary" class="stm-xz-btn"
        onClick={() => fileRef.current?.click()}
      >
        <i class="fa-solid fa-upload" aria-hidden="true" />
        本地上传封面
      </button>
      <button
        type="button"
        data-stn-action="secondary" class="stm-xz-btn"
        onClick={() => setShowPaintBox((v) => !v)}
      >
        <i class="fa-solid fa-palette" aria-hidden="true" />
        用{ILLUSTRATION_NAME}生成
      </button>
      <button
        type="button"
        class="stm-xz-btn ghost"
        onClick={() => openStarPaint('styles')}
        title={`跳转到${ILLUSTRATION_NAME}设置画风与生图连接`}
      >
        打开{ILLUSTRATION_NAME}
        <i class="fa-solid fa-arrow-up-right-from-square" aria-hidden="true" />
      </button>
    </div>
  );

  const cardInfo = (
    <div class="stm-xz-fold-body">
      <div class="stm-xz-grid-2">
        <div class="stm-xz-field">
          <span class="stm-xz-field-label">作者署名</span>
          <input
            data-stn-part="field" class="stm-xz-input"
            value={draft.meta.creator}
            placeholder="选填"
            onInput={(e) => setMetaField('creator', e.currentTarget.value)}
          />
        </div>
        <div class="stm-xz-field">
          <span class="stm-xz-field-label">卡片版本</span>
          <input
            data-stn-part="field" class="stm-xz-input"
            value={draft.meta.character_version}
            placeholder="例如 1.0"
            onInput={(e) => setMetaField('character_version', e.currentTarget.value)}
          />
        </div>
      </div>

      <div class="stm-xz-field">
        <span class="stm-xz-field-label">标签</span>
        <CommaListInput
          items={draft.meta.tags}
          placeholder="用逗号分隔，例如现代，悬疑，慢热"
          onChange={(nextTags) =>
            mutateActiveDraft((prev) => ({
              ...prev,
              meta: { ...prev.meta, tags: nextTags },
            }))
          }
        />
      </div>
      <span class="stm-xz-hint">标签仅用于分类，不发给 AI。</span>
    </div>
  );

  return (
    <div data-stn-part="card" class="stm-xz-card">
      <div class="stm-xz-cover-layout">
        <div class="stm-xz-cover-frame">
          {coverUrl ? (
            <img src={coverUrl} alt={draft.meta.name || '角色封面'} />
          ) : (
            <>
              <i class="fa-regular fa-image" aria-hidden="true" />
              <span>暂无封面</span>
            </>
          )}
        </div>

        <div class="stm-xz-field" style={{ gap: '8px' }}>
          {!mobile && coverActions}
          <div class="stm-xz-field">
            <span class="stm-xz-field-label">角色名称</span>
            <input
              data-stn-part="field" class="stm-xz-input"
              value={draft.meta.name}
              placeholder="输入角色名（即对话中的 {{char}}）"
              onInput={(e) => setMetaField('name', e.currentTarget.value)}
            />
          </div>
          {mobile && (
            <button type="button" class="stm-xz-btn stm-xz-cover-toggle" aria-expanded={coverOpen}
              onClick={() => setCoverOpen(!coverOpen)}>
              {coverOpen ? '收起选项' : coverUrl ? '更换封面' : '添加封面'}
              <i class={`fa-solid fa-chevron-${coverOpen ? 'up' : 'down'}`} aria-hidden="true" />
            </button>
          )}
        </div>
      </div>
      {mobile && coverOpen && coverActions}

      {(!mobile || coverOpen) && showPaintBox && (
        <div data-stn-frame="card" class="stm-xz-item-card" style={{ padding: '10px' }}>
          <div class="stm-xz-field">
            <span class="stm-xz-field-label">{ILLUSTRATION_NAME}直出竖版封面回填</span>
            <input
              data-stn-part="field" class="stm-xz-input"
              value={paintPrompt}
              placeholder="输入角色外貌、服饰与画面光影（自动沿用当前星绘画风）"
              onInput={(e) => setPaintPrompt(e.currentTarget.value)}
            />
            <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap', justifyContent: 'flex-end' }}>
              <button
                type="button"
                data-stn-action="primary" class="stm-xz-btn sm primary"
                disabled={painting}
                onClick={async () => {
                  setPainting(true);
                  try {
                    const ok = await generateCoverWithStarPaint(
                      paintPrompt || draft.character.description.slice(0, 260) || draft.meta.name,
                    );
                    if (ok) setShowPaintBox(false);
                  } finally {
                    setPainting(false);
                  }
                }}
              >
                {painting ? '正在绘制封面…' : '生成并设为封面'}
              </button>
            </div>
          </div>
        </div>
      )}

      {(!mobile || coverOpen) && galleryRefs.length > 0 && (
        <div class="stm-xz-field">
          <span class="stm-xz-hint">从当前对话{ILLUSTRATION_NAME}画廊点选回填封面：</span>
          <div class="stm-xz-gallery-strip">
            {galleryRefs.slice(0, 10).map((item, idx) => (
              <button
                key={`${item.url}_${idx}`}
                type="button"
                class="stm-xz-gallery-thumb"
                title={item.caption}
                onClick={() => void applyCoverFromImageUrl(item.url)}
              >
                <img src={item.url} alt={item.caption} />
              </button>
            ))}
          </div>
        </div>
      )}

      {!mobile && cardInfo}

      <div class="stm-xz-field">
        <FieldHeader
          label={mobile ? "游玩说明" : "作者备注 / 游玩说明（仅玩家可见，不占对话上下文）"}
          text={draft.meta.creator_notes}
          history={history}
          historyKey="creator_notes"
          onUndo={() =>
            rollbackActiveField('creator_notes', draft.meta.creator_notes, (restored, prev) => ({
              ...prev,
              meta: { ...prev.meta, creator_notes: restored },
            }))
          }
          onAskAi={() =>
            onFocusCopilot({
              module: 'meta',
              targetField: 'creator_notes',
              targetFieldLabel: '作者备注',
              currentText: draft.meta.creator_notes,
            })
          }
        />
        {mobile && <span class="stm-xz-hint">仅玩家可见，不占对话上下文。</span>}
        <textarea
          data-stn-part="field" class="stm-xz-textarea"
          value={draft.meta.creator_notes}
          placeholder="写给玩家的背景导览、推荐扮演身份、多开场白路线介绍…"
          onInput={(e) => setMetaField('creator_notes', e.currentTarget.value)}
        />
      </div>

      {mobile && (
        <details class="stm-xz-fold stm-xz-card-info">
          <summary>卡片信息<small>署名 · 版本 · 标签</small></summary>
          {cardInfo}
        </details>
      )}
    </div>
  );
}

// ================================================ 2. 人物设定 ===

const METER_SEGMENTS: ReadonlyArray<{
  key: 'description' | 'personality' | 'scenario' | 'system_prompt' | 'post_history_instructions' | 'worldAlways' | 'rulesEnabled';
  label: string;
  color: string;
}> = [
  { key: 'description', label: '角色描述', color: '#5e8ff7' },
  { key: 'personality', label: '性格摘要', color: '#38bdf8' },
  { key: 'scenario', label: '场景', color: '#34d399' },
  { key: 'system_prompt', label: '系统提示', color: '#a78bfa' },
  { key: 'post_history_instructions', label: '历史后指令', color: '#f472b6' },
  { key: 'worldAlways', label: '常驻世界书', color: '#fbbf24' },
  { key: 'rulesEnabled', label: '创作规则', color: '#fb923c' },
];

export function CharacterModuleEditor({
  draft,
  history,
  focusedField,
  onFocusCopilot,
}: {
  draft: XingZhuanDraft;
  history: FieldHistoryMap;
  focusedField: string;
  onFocusCopilot: (target: AskCopilotTarget) => void;
}) {
  const tokenStats = useMemo(() => estimatePermanentCardTokens(draft), [draft]);
  const denom = Math.max(1, tokenStats.total);

  const setCharField = (key: keyof XingZhuanDraft['character'], val: string) => {
    const prevVal = draft.character[key];
    mutateActiveDraft(
      (prev) => ({ ...prev, character: { ...prev.character, [key]: val } }),
      { fieldKey: key, previousValue: prevVal, newValue: val },
    );
  };

  const secondaryFields: ReadonlyArray<{
    key: Exclude<keyof XingZhuanDraft['character'], 'description'>;
    label: string;
    placeholder: string;
  }> = [
    {
      key: 'personality',
      label: '性格摘要',
      placeholder: '一句话或短句概括外显气质（personality）；已在描述里详写时可留空避免重复',
    },
    {
      key: 'scenario',
      label: '场景背景',
      placeholder: '故事当前所处的舞台、双方关系前提与外部处境（scenario）',
    },
    {
      key: 'mes_example',
      label: '对话示例',
      placeholder: '<START>\n{{user}}: 你还没睡？\n{{char}}: 等雨停。（mes_example，按上下文窗口裁剪）',
    },
    {
      key: 'system_prompt',
      label: '系统提示词覆写',
      placeholder: '本卡专属扮演总纲（system_prompt，留空则沿用玩家当前对话预设）',
    },
    {
      key: 'post_history_instructions',
      label: '历史后指令',
      placeholder: '紧贴最新回复前的强约束短指令（post_history_instructions，保持简短有力）',
    },
  ];

  return (
    <>
      {/* 实时 Token 占比条 */}
      <div data-stn-part="card" class="stm-xz-card">
        <div class="stm-xz-token-meter">
          <div class="stm-xz-field-head">
            <span class="stm-xz-field-label">常驻上下文实时占用</span>
            <span class="stm-xz-tok-badge">
              合计约 <b style={{ color: 'var(--xz-ink)' }}>{tokenStats.total}</b> Token（对话示例 {tokenStats.byField.mes_example} Token 按窗口裁剪）
            </span>
          </div>
          <div class="stm-xz-meter-track" aria-label="各板块 Token 占比条">
            {METER_SEGMENTS.map((seg) => {
              const val =
                seg.key === 'worldAlways'
                  ? tokenStats.worldAlways
                  : seg.key === 'rulesEnabled'
                    ? tokenStats.rulesEnabled
                    : tokenStats.byField[seg.key];
              if (val <= 0) return null;
              const pct = Math.max(2, Math.round((val / denom) * 1000) / 10);
              return (
                <div
                  key={seg.key}
                  data-stn-part="artwork" class="stm-xz-meter-seg"
                  style={{ width: `${pct}%`, background: seg.color }}
                  title={`${seg.label}：${val} Token（${pct}%）`}
                />
              );
            })}
          </div>
          <div class="stm-xz-meter-legend">
            {METER_SEGMENTS.map((seg) => {
              const val =
                seg.key === 'worldAlways'
                  ? tokenStats.worldAlways
                  : seg.key === 'rulesEnabled'
                    ? tokenStats.rulesEnabled
                    : tokenStats.byField[seg.key];
              if (val <= 0) return null;
              const pct = Math.round((val / denom) * 100);
              return (
                <span key={seg.key}>
                  <i class="stm-xz-meter-dot" style={{ background: seg.color }} />
                  {seg.label} {val} ({pct}%)
                </span>
              );
            })}
          </div>
        </div>
      </div>

      {/* 人物生境五维引导面板 */}
      <div data-stn-part="card" class="stm-xz-card is-flush">
        <details class="stm-xz-fold">
          <summary>
            人物生境五维引导
            <small>
              {draft.habitat.target === 'description' ? '写入角色描述' : '写入常驻世界书'}
            </small>
          </summary>
          <div class="stm-xz-fold-body">
            <p class="stm-xz-hint">
              辅助拆解人物的真实生活支点与行为边界；填好后点底部按钮，只会写入你选定的唯一落点。
            </p>
            <div class="stm-xz-grid-2">
              <div class="stm-xz-field">
                <span class="stm-xz-field-label">生境所属角色名</span>
                <input
                  data-stn-part="field" class="stm-xz-input"
                  value={draft.habitat.characterName || draft.meta.name}
                  placeholder="主角色或多角色姓名"
                  onInput={(e) =>
                    mutateActiveDraft((prev) => ({
                      ...prev,
                      habitat: { ...prev.habitat, characterName: e.currentTarget.value },
                    }))
                  }
                />
              </div>
              <div class="stm-xz-field">
                <span class="stm-xz-field-label">打包写入落点</span>
                <div data-stn-part="segments" class="stm-xz-seg">
                  <button
                    type="button"
                    aria-pressed={draft.habitat.target === 'description'}
                    class={draft.habitat.target === 'description' ? 'is-active' : ''}
                    onClick={() =>
                      mutateActiveDraft((prev) => ({
                        ...prev,
                        habitat: { ...prev.habitat, target: 'description' },
                      }))
                    }
                  >
                    写进角色描述
                  </button>
                  <button
                    type="button"
                    aria-pressed={draft.habitat.target === 'worldbook'}
                    class={draft.habitat.target === 'worldbook' ? 'is-active' : ''}
                    onClick={() =>
                      mutateActiveDraft((prev) => ({
                        ...prev,
                        habitat: { ...prev.habitat, target: 'worldbook' },
                      }))
                    }
                  >
                    拆成世界书条目
                  </button>
                </div>
              </div>
            </div>

            {HABITAT_DIMENSION_META.map((dim) => {
              const val = draft.habitat[dim.key];
              return (
                <div class="stm-xz-field" key={dim.key}>
                  <FieldHeader
                    label={dim.label}
                    text={val}
                    history={history}
                    historyKey={dim.key}
                    onUndo={() =>
                      rollbackActiveField(dim.key, val, (restored, prev) => ({
                        ...prev,
                        habitat: { ...prev.habitat, [dim.key]: restored },
                      }))
                    }
                    onAskAi={() =>
                      onFocusCopilot({
                        module: 'character',
                        targetField: dim.key,
                        targetFieldLabel: `生境·${dim.label}`,
                        currentText: val,
                      })
                    }
                  />
                  <textarea
                    data-stn-part="field" class="stm-xz-textarea"
                    style={{ minHeight: '78px' }}
                    value={val}
                    placeholder={dim.placeholder}
                    onInput={(e) => {
                      const nextVal = e.currentTarget.value;
                      mutateActiveDraft(
                        (prev) => ({
                          ...prev,
                          habitat: { ...prev.habitat, [dim.key]: nextVal },
                        }),
                        { fieldKey: dim.key, previousValue: val, newValue: nextVal },
                      );
                    }}
                  />
                </div>
              );
            })}

            <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
              <button
                type="button"
                data-stn-action="primary" class="stm-xz-btn primary"
                onClick={() => applyActiveHabitatGuide()}
              >
                <i class="fa-solid fa-arrow-down-to-line" aria-hidden="true" />
                按所选落点写入草稿
              </button>
            </div>
          </div>
        </details>
      </div>

      {/* 主角色描述 */}
      <div data-stn-part="card" class="stm-xz-card">
        <div class="stm-xz-field">
          <FieldHeader
            label="角色核心描述"
            text={draft.character.description}
            history={history}
            historyKey="description"
            onUndo={() =>
              rollbackActiveField('description', draft.character.description, (restored, prev) => ({
                ...prev,
                character: { ...prev.character, description: restored },
              }))
            }
            onAskAi={() =>
              onFocusCopilot({
                module: 'character',
                targetField: 'description',
                targetFieldLabel: '角色描述',
                currentText: draft.character.description,
              })
            }
          />
          <textarea
            data-stn-part="field" class="stm-xz-textarea is-tall"
            value={draft.character.description}
            placeholder="编写角色的核心身份、生活肌理、内在性情、说话习惯与外貌细节…"
            onInput={(e) => setCharField('description', e.currentTarget.value)}
          />
        </div>
      </div>

      {/* 其余 5 个标准字段（44px 细线折叠收纳，有内容或被体检定位时自动展开） */}
      <div data-stn-part="card" class="stm-xz-card is-flush">
        {secondaryFields.map((f) => {
          const val = draft.character[f.key];
          const tok = tokenStats.byField[f.key];
          const forceOpen = focusedField === f.key || Boolean(val.trim());
          return (
            <details class="stm-xz-fold" key={f.key} open={forceOpen}>
              <summary>
                {f.label}
                <small>{tok > 0 ? `${tok} Token` : '未填'}</small>
              </summary>
              <div class="stm-xz-fold-body">
                <FieldHeader
                  label={f.label}
                  text={val}
                  history={history}
                  historyKey={f.key}
                  onUndo={() =>
                    rollbackActiveField(f.key, val, (restored, prev) => ({
                      ...prev,
                      character: { ...prev.character, [f.key]: restored },
                    }))
                  }
                  onAskAi={() =>
                    onFocusCopilot({
                      module: 'character',
                      targetField: f.key,
                      targetFieldLabel: f.label,
                      currentText: val,
                    })
                  }
                />
                <textarea
                  data-stn-part="field" class="stm-xz-textarea"
                  value={val}
                  placeholder={f.placeholder}
                  onInput={(e) => setCharField(f.key, e.currentTarget.value)}
                />
              </div>
            </details>
          );
        })}
      </div>
    </>
  );
}

// ================================================ 3. 本卡世界书 ===

const POSITION_OPTIONS: ReadonlyArray<{ value: WorldEntryPosition; label: string }> = [
  { value: 'before_char', label: '角色前' },
  { value: 'after_char', label: '角色后' },
  { value: 'at_depth', label: '深度 @D' },
  { value: 'an_bottom', label: '注释后' },
];

const LOGIC_OPTIONS: ReadonlyArray<{ value: number; label: string }> = [
  { value: 0, label: '含任一' },
  { value: 3, label: '全包含' },
  { value: 2, label: '全不含' },
  { value: 1, label: '非全部' },
];

const ROLE_OPTIONS: ReadonlyArray<{ value: WorldEntryRole; label: string }> = [
  { value: 'system', label: '系统' },
  { value: 'user', label: '玩家' },
  { value: 'assistant', label: '角色' },
];

export function WorldbookModuleEditor({
  draft,
  history,
  focusedItemId,
  onFocusCopilot,
}: {
  draft: XingZhuanDraft;
  history: FieldHistoryMap;
  focusedItemId: string;
  onFocusCopilot: (target: AskCopilotTarget) => void;
}) {
  const [query, setQuery] = useState('');
  const [filterMode, setFilterMode] = useState<'all' | 'always' | 'keyword'>('all');
  const [openId, setOpenId] = useState<string>(focusedItemId || '');

  const activeOpenId = focusedItemId || openId;

  const alwaysCount = draft.worldbook.entries.filter((e) => e.mode === 'always').length;
  const keywordCount = draft.worldbook.entries.length - alwaysCount;

  const visibleEntries = useMemo(() => {
    return draft.worldbook.entries
      .filter((e) => {
        if (filterMode !== 'all' && e.mode !== filterMode) return false;
        if (!query.trim()) return true;
        return matchSearch(query, e.comment, e.content, e.keys.join(' '), e.secondaryKeys.join(' '));
      })
      .sort((a, b) => a.order - b.order);
  }, [draft.worldbook.entries, filterMode, query]);

  const updateEntry = (entryId: string, patch: Partial<XingZhuanWorldEntry>, recordBodyHistory = false) => {
    const prevEntry = draft.worldbook.entries.find((e) => e.id === entryId);
    mutateActiveDraft(
      (prev) => ({
        ...prev,
        worldbook: {
          ...prev.worldbook,
          entries: prev.worldbook.entries.map((e) => (e.id === entryId ? { ...e, ...patch } : e)),
        },
      }),
      recordBodyHistory && prevEntry && typeof patch.content === 'string'
        ? {
            fieldKey: `wb_body:${entryId}`,
            previousValue: prevEntry.content,
            newValue: patch.content,
          }
        : undefined,
    );
  };

  const addEntry = (mode: 'always' | 'keyword') => {
    const nextUid = draft.worldbook.entries.reduce((m, e) => Math.max(m, e.uid), -1) + 1;
    const entry: XingZhuanWorldEntry = {
      ...createBlankWorldEntry(nextUid),
      mode,
      comment: mode === 'always' ? '新建常驻设定' : '新建关键词条目',
    };
    mutateActiveDraft((prev) => ({
      ...prev,
      worldbook: {
        ...prev.worldbook,
        entries: [entry, ...prev.worldbook.entries],
      },
    }));
    setOpenId(entry.id);
  };

  const removeEntry = (entryId: string) => {
    mutateActiveDraft((prev) => ({
      ...prev,
      worldbook: {
        ...prev.worldbook,
        entries: prev.worldbook.entries.filter((e) => e.id !== entryId),
      },
    }));
  };

  return (
    <>
      <div data-stn-part="card" class="stm-xz-card">
        <div class="stm-xz-grid-2">
          <div class="stm-xz-field">
            <span class="stm-xz-field-label">世界书名称</span>
            <input
              data-stn-part="field" class="stm-xz-input"
              value={draft.worldbook.bookName}
              placeholder={`${draft.meta.name || '角色'}的世界书`}
              onInput={(e) =>
                mutateActiveDraft((prev) => ({
                  ...prev,
                  worldbook: { ...prev.worldbook, bookName: e.currentTarget.value },
                }))
              }
            />
          </div>
          <div class="stm-xz-field">
            <span class="stm-xz-field-label">宿主绑定状态</span>
            <span class="stm-xz-hint" style={{ paddingTop: '7px' }}>
              {draft.worldbook.boundWorldName
                ? `已绑定酒馆独立世界书「${draft.worldbook.boundWorldName}」（写回时同步更新，导出时自动打包入卡）`
                : '随卡内嵌世界书（character_book）保存'}
            </span>
          </div>
        </div>

        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px', alignItems: 'center' }}>
          <div style={{ flex: '1 1 180px', minWidth: 0 }}>
            <SearchField
              class="stm-xz-input"
              value={query}
              onSearch={setQuery}
              placeholder="搜索条目标题、触发词或正文…"
            />
          </div>
          <button data-stn-intent="create" type="button" data-stn-action="secondary" class="stm-xz-btn" onClick={() => addEntry('keyword')}>
            <i class="fa-solid fa-plus" aria-hidden="true" />
            新建绿灯
          </button>
          <button data-stn-intent="create" type="button" data-stn-action="secondary" class="stm-xz-btn" onClick={() => addEntry('always')}>
            <i class="fa-solid fa-plus" aria-hidden="true" />
            新建蓝灯
          </button>
          <button
            type="button"
            class="stm-xz-btn ghost"
            onClick={() =>
              onFocusCopilot({
                module: 'worldbook',
                targetField: 'worldbook_entry',
                targetFieldLabel: '新建世界书条目',
                currentText: '',
              })
            }
          >
            <i class="fa-solid fa-comments" aria-hidden="true" />
            找{WRITER_ASSISTANT_NAME}写条目
          </button>
        </div>

        <WorldbookRefine key={draft.draftId} entries={draft.worldbook.entries} visible={visibleEntries} history={history}/>
        <div data-stn-part="segments" class="stm-xz-seg">
          <button
            type="button"
            aria-pressed={filterMode === 'all'}
            class={filterMode === 'all' ? 'is-active' : ''}
            onClick={() => setFilterMode('all')}
          >
            全部 ({draft.worldbook.entries.length})
          </button>
          <button
            type="button"
            aria-pressed={filterMode === 'always'}
            class={filterMode === 'always' ? 'is-active' : ''}
            onClick={() => setFilterMode('always')}
          >
            常驻蓝灯 ({alwaysCount})
          </button>
          <button
            type="button"
            aria-pressed={filterMode === 'keyword'}
            class={filterMode === 'keyword' ? 'is-active' : ''}
            onClick={() => setFilterMode('keyword')}
          >
            关键词绿灯 ({keywordCount})
          </button>
        </div>
      </div>

      <div data-stn-part="card" class="stm-xz-card" style={{ gap: '8px' }}>
        {visibleEntries.length === 0 ? (
          <p class="stm-xz-hint">
            当前筛选下还没有世界书条目，可点击上方「新建绿灯 / 新建蓝灯」或找{WRITER_ASSISTANT_NAME}一起规划起草。
          </p>
        ) : (
          visibleEntries.map((entry) => {
            const expanded = activeOpenId === entry.id;
            const tok = estimateTokens(entry.content);
            return (
              <div data-stn-frame="card" class="stm-xz-item-card" key={entry.id}>
                <div class="stm-xz-item-head">
                  <Toggle
                    checked={entry.enabled}
                    title={`启用条目 ${entry.comment || entry.uid}`}
                    onChange={(on) => updateEntry(entry.id, { enabled: on })}
                  />
                  <span class={`stm-xz-lamp ${entry.mode === 'always' ? 'is-always' : 'is-keyword'}`}>
                    {entry.mode === 'always' ? '蓝灯' : '绿灯'}
                  </span>
                  <button
                    type="button"
                    class="stm-xz-item-expand"
                    onClick={() => setOpenId(expanded ? '' : entry.id)}
                  >
                    <span class="stm-xz-item-title">
                      {entry.comment.trim() || `未命名条目 #${entry.uid}`}
                    </span>
                  </button>
                  <span class="stm-xz-tok-badge">
                    #{entry.order} · {tok}T
                  </span>
                  <button data-stn-intent="delete" data-stn-part="icon"
                    type="button"
                    class="stm-xz-btn sm ghost danger"
                    title="删除此条目"
                    onClick={() => removeEntry(entry.id)}
                  >
                    <i class="fa-solid fa-trash-can" aria-hidden="true" />
                  </button>
                </div>

                {expanded && (
                  <div class="stm-xz-item-body">
                    <div class="stm-xz-grid-2">
                      <div class="stm-xz-field">
                        <span class="stm-xz-field-label">条目标题 (comment)</span>
                        <input
                          data-stn-part="field" class="stm-xz-input"
                          value={entry.comment}
                          placeholder="例如：南城医馆格局"
                          onInput={(e) => updateEntry(entry.id, { comment: e.currentTarget.value })}
                        />
                      </div>
                      <div class="stm-xz-field">
                        <span class="stm-xz-field-label">触发策略</span>
                        <div data-stn-part="segments" class="stm-xz-seg">
                          <button
                            type="button"
                            aria-pressed={entry.mode === 'always'}
                            class={entry.mode === 'always' ? 'is-active' : ''}
                            onClick={() => updateEntry(entry.id, { mode: 'always' })}
                          >
                            常驻（蓝灯）
                          </button>
                          <button
                            type="button"
                            aria-pressed={entry.mode === 'keyword'}
                            class={entry.mode === 'keyword' ? 'is-active' : ''}
                            onClick={() => updateEntry(entry.id, { mode: 'keyword' })}
                          >
                            关键词（绿灯）
                          </button>
                        </div>
                      </div>
                    </div>

                    {entry.mode === 'keyword' && (
                      <div class="stm-xz-grid-2">
                        <div class="stm-xz-field">
                          <span class="stm-xz-field-label">主关键词（逗号分隔，命中任一即触发）</span>
                          <CommaListInput
                            items={entry.keys}
                            placeholder="例如：南城医馆, 医馆, 药铺"
                            onChange={(keys) => updateEntry(entry.id, { keys })}
                          />
                        </div>
                        <div class="stm-xz-field">
                          <span class="stm-xz-field-label">次关键词（可选附加条件）</span>
                          <CommaListInput
                            items={entry.secondaryKeys}
                            placeholder="留空则不启用次关键词附加条件"
                            onChange={(secondaryKeys) => updateEntry(entry.id, { secondaryKeys })}
                          />
                        </div>
                      </div>
                    )}

                    {entry.mode === 'keyword' && entry.secondaryKeys.length > 0 && (
                      <div class="stm-xz-field">
                        <span class="stm-xz-field-label">次关键词组合逻辑</span>
                        <div data-stn-part="segments" class="stm-xz-seg">
                          {LOGIC_OPTIONS.map((opt) => (
                            <button
                              key={opt.value}
                              type="button"
                              aria-pressed={entry.selectiveLogic === opt.value}
                              class={entry.selectiveLogic === opt.value ? 'is-active' : ''}
                              onClick={() => updateEntry(entry.id, { selectiveLogic: opt.value })}
                            >
                              {opt.label}
                            </button>
                          ))}
                        </div>
                      </div>
                    )}

                    <div class="stm-xz-grid-2">
                      <div class="stm-xz-field">
                        <span class="stm-xz-field-label">插入位置</span>
                        <div data-stn-part="segments" class="stm-xz-seg">
                          {POSITION_OPTIONS.map((pos) => (
                            <button
                              key={pos.value}
                              type="button"
                              aria-pressed={entry.position === pos.value}
                              class={entry.position === pos.value ? 'is-active' : ''}
                              onClick={() => updateEntry(entry.id, { position: pos.value })}
                            >
                              {pos.label}
                            </button>
                          ))}
                        </div>
                      </div>
                      <div class="stm-xz-field">
                        <span class="stm-xz-field-label">排序权重 (order，越小越靠前)</span>
                        <input
                          type="number"
                          data-stn-part="field" class="stm-xz-input"
                          value={entry.order}
                          onInput={(e) =>
                            updateEntry(entry.id, {
                              order: Number.parseInt(e.currentTarget.value, 10) || 0,
                            })
                          }
                        />
                      </div>
                    </div>

                    {entry.position === 'at_depth' && (
                      <div class="stm-xz-grid-2">
                        <div class="stm-xz-field">
                          <span class="stm-xz-field-label">插入深度 (Depth，0 为紧贴最新消息)</span>
                          <input
                            type="number"
                            min={0}
                            max={999}
                            data-stn-part="field" class="stm-xz-input"
                            value={entry.depth}
                            onInput={(e) =>
                              updateEntry(entry.id, {
                                depth: Math.max(0, Number.parseInt(e.currentTarget.value, 10) || 0),
                              })
                            }
                          />
                        </div>
                        <div class="stm-xz-field">
                          <span class="stm-xz-field-label">消息身份 (Role)</span>
                          <div data-stn-part="segments" class="stm-xz-seg">
                            {ROLE_OPTIONS.map((r) => (
                              <button
                                key={r.value}
                                type="button"
                                aria-pressed={entry.role === r.value}
                                class={entry.role === r.value ? 'is-active' : ''}
                                onClick={() => updateEntry(entry.id, { role: r.value })}
                              >
                                {r.label}
                              </button>
                            ))}
                          </div>
                        </div>
                      </div>
                    )}

                    <div class="stm-xz-field">
                      <FieldHeader
                        label="条目正文"
                        text={entry.content}
                        history={history}
                        historyKey={`wb_body:${entry.id}`}
                        onUndo={() =>
                          rollbackActiveField(
                            `wb_body:${entry.id}`,
                            entry.content,
                            (restored, prev) => ({
                              ...prev,
                              worldbook: {
                                ...prev.worldbook,
                                entries: prev.worldbook.entries.map((it) =>
                                  it.id === entry.id ? { ...it, content: restored } : it,
                                ),
                              },
                            }),
                          )
                        }
                        onAskAi={() =>
                          onFocusCopilot({
                            module: 'worldbook',
                            targetField: 'worldbook_entry',
                            targetFieldLabel: `世界书条目「${entry.comment || entry.uid}」`,
                            targetItemId: entry.id,
                            currentText: JSON.stringify(
                              {
                                comment: entry.comment,
                                mode: entry.mode,
                                keys: entry.keys,
                                secondaryKeys: entry.secondaryKeys,
                                position: entry.position,
                                depth: entry.depth,
                                order: entry.order,
                                content: entry.content,
                              },
                              null,
                              2,
                            ),
                          })
                        }
                      />
                      <textarea
                        data-stn-part="field" class="stm-xz-textarea"
                        value={entry.content}
                        placeholder="写清该场景下模型需要知道的具体事实、规矩与因果…"
                        onInput={(e) => updateEntry(entry.id, { content: e.currentTarget.value }, true)}
                      />
                    </div>
                  </div>
                )}
              </div>
            );
          })
        )}
      </div>
    </>
  );
}

// ================================================ 4. 创作规则 ===

const RULE_HINTS: Record<string, string> = {
  style: '句式节奏、感官描写密度、叙事氛围（不要夹带具体故事人名或地名）',
  forbidden: '需要避开的网文套话、机械数值词汇与生硬转折，并给出自然替代写法',
  redlines: '扮演硬边界：如严禁替 {{user}} 开口说话、严禁读心未卜先知、禁止结尾升华',
  pov: '第一/二/三人称视角、镜头跟随对象与心理独白克制程度',
  format: '对白引号样式、动作与对白分段规则、字数与段落呼吸感',
};

export function RulesModuleEditor({
  draft,
  history,
  onFocusCopilot,
}: {
  draft: XingZhuanDraft;
  history: FieldHistoryMap;
  onFocusCopilot: (target: AskCopilotTarget) => void;
}) {
  return (
    <>
      <div data-stn-part="card" class="stm-xz-card">
        <p class="stm-xz-hint">
          只有打开开关的规则模块才会打包写进角色卡；关掉的模块不会写入卡片，但会保留在星撰本地草稿里方便随时重开对比。
        </p>
      </div>

      {draft.rules.map((rule) => (
        <div data-stn-part="card" class="stm-xz-card" key={rule.id}>
          <div class="stm-xz-row-line" style={{ minHeight: '34px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <Toggle
                checked={rule.enabled}
                title={`启用${rule.label}`}
                onChange={(on) =>
                  mutateActiveDraft((prev) => ({
                    ...prev,
                    rules: prev.rules.map((r) => (r.id === rule.id ? { ...r, enabled: on } : r)),
                  }))
                }
              />
              <b>{rule.label}</b>
            </div>

            <div data-stn-part="segments" class="stm-xz-seg">
              <button
                type="button"
                aria-pressed={rule.target === 'worldbook'}
                class={rule.target === 'worldbook' ? 'is-active' : ''}
                onClick={() =>
                  mutateActiveDraft((prev) => ({
                    ...prev,
                    rules: prev.rules.map((r) =>
                      r.id === rule.id ? { ...r, target: 'worldbook' } : r,
                    ),
                  }))
                }
              >
                世界书常驻
              </button>
              <button
                type="button"
                aria-pressed={rule.target === 'system_prompt'}
                class={rule.target === 'system_prompt' ? 'is-active' : ''}
                onClick={() =>
                  mutateActiveDraft((prev) => ({
                    ...prev,
                    rules: prev.rules.map((r) =>
                      r.id === rule.id ? { ...r, target: 'system_prompt' } : r,
                    ),
                  }))
                }
              >
                系统提示词
              </button>
            </div>
          </div>

          <div class="stm-xz-field">
            <FieldHeader
              label={rule.enabled ? '已开启（将随卡打包）' : '已关闭（不写进卡，仅本地暂存）'}
              text={rule.content}
              history={history}
              historyKey={rule.id}
              onUndo={() =>
                rollbackActiveField(rule.id, rule.content, (restored, prev) => ({
                  ...prev,
                  rules: prev.rules.map((r) => (r.id === rule.id ? { ...r, content: restored } : r)),
                }))
              }
              onAskAi={() =>
                onFocusCopilot({
                  module: 'rules',
                  targetField: rule.id,
                  targetFieldLabel: `创作规则·${rule.label}`,
                  currentText: rule.content,
                })
              }
            />
            <textarea
              data-stn-part="field" class="stm-xz-textarea"
              style={{ minHeight: '84px' }}
              value={rule.content}
              placeholder={RULE_HINTS[rule.id] || '输入直接约束模型的明确指令…'}
              onInput={(e) => {
                const val = e.currentTarget.value;
                mutateActiveDraft(
                  (prev) => ({
                    ...prev,
                    rules: prev.rules.map((r) => (r.id === rule.id ? { ...r, content: val } : r)),
                  }),
                  { fieldKey: rule.id, previousValue: rule.content, newValue: val },
                );
              }}
            />
          </div>
        </div>
      ))}
    </>
  );
}

// ================================================ 5. 多开场白 ===

export function GreetingsModuleEditor({
  draft,
  history,
  focusedItemId,
  onFocusCopilot,
}: {
  draft: XingZhuanDraft;
  history: FieldHistoryMap;
  focusedItemId: string;
  onFocusCopilot: (target: AskCopilotTarget) => void;
}) {
  const initialIdx = focusedItemId.startsWith('greeting_')
    ? Math.max(0, Number.parseInt(focusedItemId.slice('greeting_'.length), 10) || 0)
    : 0;
  const [activeIdx, setActiveIdx] = useState<number>(initialIdx);
  const [previewMode, setPreviewMode] = useState(false);

  const all = [draft.greetings.firstMes, ...draft.greetings.alternateGreetings];
  const safeIdx = Math.min(activeIdx, all.length - 1);
  const currentText = all[safeIdx] ?? '';
  const currentLabel = safeIdx === 0 ? '主开场白' : `备选开场白 #${safeIdx}`;
  const historyKey = `greeting_${safeIdx}`;

  const updateCurrentGreeting = (val: string) => {
    const prevVal = currentText;
    mutateActiveDraft(
      (prev) => {
        if (safeIdx === 0) {
          return { ...prev, greetings: { ...prev.greetings, firstMes: val } };
        }
        const alts = [...prev.greetings.alternateGreetings];
        alts[safeIdx - 1] = val;
        return { ...prev, greetings: { ...prev.greetings, alternateGreetings: alts } };
      },
      { fieldKey: historyKey, previousValue: prevVal, newValue: val },
    );
  };

  const addAlternate = () => {
    const nextIdx = all.length;
    mutateActiveDraft((prev) => ({
      ...prev,
      greetings: {
        ...prev.greetings,
        alternateGreetings: [...prev.greetings.alternateGreetings, ''],
      },
    }));
    setActiveIdx(nextIdx);
    setPreviewMode(false);
  };

  const moveGreeting = (delta: -1 | 1) => {
    const target = safeIdx + delta;
    if (target < 0 || target >= all.length) return;
    const list = [...all];
    const [picked] = list.splice(safeIdx, 1);
    list.splice(target, 0, picked);
    mutateActiveDraft((prev) => ({
      ...prev,
      greetings: {
        firstMes: list[0] ?? '',
        alternateGreetings: list.slice(1),
      },
    }));
    setActiveIdx(target);
  };

  const promoteToPrimary = () => {
    if (safeIdx === 0) return;
    const list = [...all];
    const [picked] = list.splice(safeIdx, 1);
    list.unshift(picked);
    mutateActiveDraft((prev) => ({
      ...prev,
      greetings: {
        firstMes: list[0] ?? '',
        alternateGreetings: list.slice(1),
      },
    }));
    setActiveIdx(0);
  };

  const removeCurrentAlternate = () => {
    if (safeIdx === 0) return;
    mutateActiveDraft((prev) => ({
      ...prev,
      greetings: {
        ...prev.greetings,
        alternateGreetings: prev.greetings.alternateGreetings.filter((_, i) => i !== safeIdx - 1),
      },
    }));
    setActiveIdx(Math.max(0, safeIdx - 1));
  };

  return (
    <div data-stn-part="card" class="stm-xz-card">
      <div class="stm-xz-chips">
        {all.map((_, idx) => (
          <button
            key={idx}
            type="button"
            data-stn-action="choice" class={`stm-xz-chip ${idx === safeIdx ? 'is-active' : ''}`}
            onClick={() => setActiveIdx(idx)}
          >
            {idx === 0 ? '主开场白' : `备选 #${idx}`}
          </button>
        ))}
        <button data-stn-intent="create" type="button" data-stn-action="primary" class="stm-xz-chip" onClick={addAlternate}>
          <i class="fa-solid fa-plus" aria-hidden="true" />
          新增备选
        </button>
      </div>

      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px', alignItems: 'center' }}>
        <div data-stn-part="segments" class="stm-xz-seg">
          <button
            type="button"
            aria-pressed={!previewMode}
            class={!previewMode ? 'is-active' : ''}
            onClick={() => setPreviewMode(false)}
          >
            编辑原文
          </button>
          <button
            type="button"
            aria-pressed={previewMode}
            class={previewMode ? 'is-active' : ''}
            onClick={() => setPreviewMode(true)}
          >
            阅读预览
          </button>
        </div>

        <button
          type="button"
          data-stn-action="secondary" class="stm-xz-btn sm"
          disabled={safeIdx === 0}
          onClick={() => moveGreeting(-1)}
        >
          前移
        </button>
        <button
          type="button"
          data-stn-action="secondary" class="stm-xz-btn sm"
          disabled={safeIdx >= all.length - 1}
          onClick={() => moveGreeting(1)}
        >
          后移
        </button>
        {safeIdx > 0 && (
          <button type="button" data-stn-action="secondary" class="stm-xz-btn sm" onClick={promoteToPrimary}>
            设为主开场白
          </button>
        )}
        <button
          type="button"
          class="stm-xz-btn sm ghost"
          onClick={() => openStarVoice('voices')}
          title="打开星声配置角色音色与朗读试听"
        >
          星声配音
          <i class="fa-solid fa-arrow-up-right-from-square" aria-hidden="true" />
        </button>
        {safeIdx > 0 && (
          <button
            type="button"
            data-stn-intent="delete"
            class="stm-xz-btn sm ghost danger"
            style={{ marginLeft: 'auto' }}
            onClick={removeCurrentAlternate}
          >
            删除此备选
          </button>
        )}
      </div>

      <div class="stm-xz-field">
        <FieldHeader
          label={`${currentLabel}（${currentText.length} 字）`}
          text={currentText}
          history={history}
          historyKey={historyKey}
          onUndo={() =>
            rollbackActiveField(historyKey, currentText, (restored, prev) => {
              if (safeIdx === 0) {
                return { ...prev, greetings: { ...prev.greetings, firstMes: restored } };
              }
              const alts = [...prev.greetings.alternateGreetings];
              alts[safeIdx - 1] = restored;
              return { ...prev, greetings: { ...prev.greetings, alternateGreetings: alts } };
            })
          }
          onAskAi={() =>
            onFocusCopilot({
              module: 'greetings',
              targetField: safeIdx === 0 ? 'first_mes' : 'greeting_current',
              targetFieldLabel: currentLabel,
              targetItemId: `greeting_${safeIdx}`,
              currentText,
            })
          }
        />

        {previewMode ? (
          <div
            data-stn-part="field" class="stm-xz-input"
            style={{ minHeight: '200px', whiteSpace: 'pre-wrap', lineHeight: '1.7' }}
          >
            {(currentText || '(当前开场白为空)').replace(
              /\{\{char\}\}/gi,
              draft.meta.name || '角色',
            )}
          </div>
        ) : (
          <textarea
            data-stn-part="field" class="stm-xz-textarea is-tall"
            style={{ minHeight: '220px' }}
            value={currentText}
            placeholder="构建开局现场氛围与感官细节，末尾留给玩家接话的空间（不要替 {{user}} 写出台词）…"
            onInput={(e) => updateCurrentGreeting(e.currentTarget.value)}
          />
        )}
      </div>
    </div>
  );
}

// ================================================ 6. 本卡正则 + 离线替换试跑 ===

export function RegexModuleEditor({
  draft,
  focusedItemId,
  onFocusCopilot,
}: {
  draft: XingZhuanDraft;
  focusedItemId: string;
  onFocusCopilot: (target: AskCopilotTarget) => void;
}) {
  const [openId, setOpenId] = useState<string>(focusedItemId || draft.regexScripts[0]?.id || '');
  const [sampleText, setSampleText] = useState('<think>内部推理草稿</think>\n正文段落：{{char}}看向窗外。');
  const [trialScope, setTrialScope] = useState<'all' | 'selected'>('all');

  const activeId = focusedItemId || openId;

  const updateRule = (id: string, patch: Partial<XingZhuanRegexRule>) => {
    mutateActiveDraft((prev) => ({
      ...prev,
      regexScripts: prev.regexScripts.map((r) => (r.id === id ? { ...r, ...patch } : r)),
    }));
  };

  const addRule = () => {
    const rule = createBlankRegexRule();
    mutateActiveDraft((prev) => ({
      ...prev,
      regexScripts: [...prev.regexScripts, rule],
    }));
    setOpenId(rule.id);
  };

  const removeRule = (id: string) => {
    mutateActiveDraft((prev) => ({
      ...prev,
      regexScripts: prev.regexScripts.filter((r) => r.id !== id),
    }));
  };

  const previewResult = useMemo(() => {
    const targetRules =
      trialScope === 'selected'
        ? draft.regexScripts.filter((r) => r.id === activeId)
        : draft.regexScripts;
    return runOfflineRegexPreview(targetRules, sampleText, {
      charName: draft.meta.name || '角色',
      userName: '玩家',
      includeDisabled: trialScope === 'selected',
    });
  }, [draft.regexScripts, draft.meta.name, sampleText, trialScope, activeId]);

  return (
    <>
      <div data-stn-part="card" class="stm-xz-card">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '8px' }}>
          <span class="stm-xz-field-label">本卡绑定正则（共 {draft.regexScripts.length} 条）</span>
          <div style={{ display: 'flex', gap: '6px' }}>
            <button data-stn-intent="create" type="button" data-stn-action="secondary" class="stm-xz-btn sm" onClick={addRule}>
              <i class="fa-solid fa-plus" aria-hidden="true" />
              新建正则
            </button>
            <button
              type="button"
              class="stm-xz-btn sm ghost"
              onClick={() =>
                onFocusCopilot({
                  module: 'regex',
                  targetField: 'regex_rule',
                  targetFieldLabel: '新建本卡正则',
                  currentText: '',
                })
              }
            >
              <i class="fa-solid fa-comments" aria-hidden="true" />
              找{WRITER_ASSISTANT_NAME}写正则
            </button>
          </div>
        </div>

        {draft.regexScripts.length === 0 ? (
          <p class="stm-xz-hint">这张卡还没有绑定局部正则。需要隐藏状态标签或美化特定排版时可在此添加。</p>
        ) : (
          draft.regexScripts.map((rx) => {
            const expanded = activeId === rx.id;
            return (
              <div data-stn-frame="card" class="stm-xz-item-card" key={rx.id}>
                <div class="stm-xz-item-head">
                  <Toggle
                    checked={!rx.disabled}
                    title={`启用正则 ${rx.scriptName}`}
                    onChange={(on) => updateRule(rx.id, { disabled: !on })}
                  />
                  <button
                    type="button"
                    class="stm-xz-item-expand"
                    onClick={() => setOpenId(expanded ? '' : rx.id)}
                  >
                    <span class="stm-xz-item-title">{rx.scriptName || '未命名正则'}</span>
                  </button>
                  <span class="stm-xz-tok-badge">
                    {rx.markdownOnly && !rx.promptOnly
                      ? '仅显示'
                      : rx.promptOnly && !rx.markdownOnly
                        ? '仅发提示词'
                        : !rx.markdownOnly && !rx.promptOnly
                          ? '改写原文'
                          : '显示+提示词'}
                  </span>
                  <button data-stn-intent="delete" data-stn-part="icon"
                    type="button"
                    class="stm-xz-btn sm ghost danger"
                    title="删除此正则"
                    onClick={() => removeRule(rx.id)}
                  >
                    <i class="fa-solid fa-trash-can" aria-hidden="true" />
                  </button>
                </div>

                {expanded && (
                  <div class="stm-xz-item-body">
                    <div class="stm-xz-field">
                      <span class="stm-xz-field-label">规则名称</span>
                      <input
                        data-stn-part="field" class="stm-xz-input"
                        value={rx.scriptName}
                        onInput={(e) => updateRule(rx.id, { scriptName: e.currentTarget.value })}
                      />
                    </div>

                    <div class="stm-xz-field">
                      <span class="stm-xz-field-label">生效时机</span>
                      <div data-stn-part="segments" class="stm-xz-seg">
                        <button
                          type="button"
                          aria-pressed={rx.markdownOnly && !rx.promptOnly}
                          class={rx.markdownOnly && !rx.promptOnly ? 'is-active' : ''}
                          onClick={() => updateRule(rx.id, { markdownOnly: true, promptOnly: false })}
                        >
                          仅显示层
                        </button>
                        <button
                          type="button"
                          aria-pressed={rx.promptOnly && !rx.markdownOnly}
                          class={rx.promptOnly && !rx.markdownOnly ? 'is-active' : ''}
                          onClick={() => updateRule(rx.id, { markdownOnly: false, promptOnly: true })}
                        >
                          仅提示词
                        </button>
                        <button
                          type="button"
                          aria-pressed={rx.markdownOnly && rx.promptOnly}
                          class={rx.markdownOnly && rx.promptOnly ? 'is-active' : ''}
                          onClick={() => updateRule(rx.id, { markdownOnly: true, promptOnly: true })}
                        >
                          双端生效
                        </button>
                        <button
                          type="button"
                          aria-pressed={!rx.markdownOnly && !rx.promptOnly}
                          class={!rx.markdownOnly && !rx.promptOnly ? 'is-active' : ''}
                          title="直接改写落盘消息原文（无临时隔离）"
                          onClick={() => updateRule(rx.id, { markdownOnly: false, promptOnly: false })}
                        >
                          改写原文
                        </button>
                      </div>
                    </div>

                    <div class="stm-xz-field">
                      <div class="stm-xz-field-head">
                        <span class="stm-xz-field-label">查找表达式 (findRegex，建议 /表达式/gi)</span>
                        <button
                          type="button"
                          class="stm-xz-btn sm ghost"
                          onClick={() =>
                            onFocusCopilot({
                              module: 'regex',
                              targetField: 'regex_rule',
                              targetFieldLabel: `正则「${rx.scriptName}」`,
                              targetItemId: rx.id,
                              currentText: JSON.stringify(
                                {
                                  scriptName: rx.scriptName,
                                  findRegex: rx.findRegex,
                                  replaceString: rx.replaceString,
                                  markdownOnly: rx.markdownOnly,
                                  promptOnly: rx.promptOnly,
                                  placement: rx.placement,
                                },
                                null,
                                2,
                              ),
                            })
                          }
                        >
                          <i class="fa-solid fa-comments" aria-hidden="true" />
                          让{WRITER_ASSISTANT_NAME}改
                        </button>
                      </div>
                      <input
                        data-stn-part="field" class="stm-xz-input is-mono"
                        value={rx.findRegex}
                        placeholder="例如：/<status>[\s\S]*?<\/status>/gi"
                        onInput={(e) => updateRule(rx.id, { findRegex: e.currentTarget.value })}
                      />
                    </div>

                    <div class="stm-xz-field">
                      <span class="stm-xz-field-label">替换内容 (replaceString，留空表示删除匹配块)</span>
                      <textarea
                        data-stn-part="field" class="stm-xz-textarea is-mono"
                        style={{ minHeight: '72px' }}
                        value={rx.replaceString}
                        placeholder="支持 $1、$2 分组与 {{match}} 占位符"
                        onInput={(e) => updateRule(rx.id, { replaceString: e.currentTarget.value })}
                      />
                    </div>
                  </div>
                )}
              </div>
            );
          })
        )}
      </div>

      {/* 离线替换试跑台 */}
      <div data-stn-part="card" class="stm-xz-card">
        <div class="stm-xz-field-head">
          <span class="stm-xz-field-label">离线替换试跑</span>
          <div data-stn-part="segments" class="stm-xz-seg">
            <button
              type="button"
              aria-pressed={trialScope === 'all'}
              class={trialScope === 'all' ? 'is-active' : ''}
              onClick={() => setTrialScope('all')}
            >
              全部启用规则
            </button>
            <button
              type="button"
              aria-pressed={trialScope === 'selected'}
              class={trialScope === 'selected' ? 'is-active' : ''}
              onClick={() => setTrialScope('selected')}
            >
              仅当前展开项
            </button>
          </div>
        </div>

        <div class="stm-xz-grid-2">
          <div class="stm-xz-field">
            <span class="stm-xz-hint">输入测试文本：</span>
            <textarea
              data-stn-part="field" class="stm-xz-textarea is-mono"
              value={sampleText}
              onInput={(e) => setSampleText(e.currentTarget.value)}
            />
          </div>
          <div class="stm-xz-field">
            <span class="stm-xz-hint">替换后输出：</span>
            <textarea
              data-stn-part="field" class="stm-xz-textarea is-mono"
              readOnly
              value={previewResult.output}
            />
          </div>
        </div>

        {previewResult.steps.length > 0 && (
          <div class="stm-xz-chips">
            {previewResult.steps.map((st) => (
              <span
                key={st.id}
                class={`stm-xz-status-pill ${st.error ? '' : st.matched ? 'is-synced' : ''}`}
                style={st.error ? { color: 'var(--xz-red)', background: 'var(--xz-red-bg)' } : undefined}
              >
                {st.scriptName}：
                {st.error ? `错误（${st.error}）` : st.matched ? `命中 ${st.matchCount} 处` : '未命中'}
              </span>
            ))}
          </div>
        )}
      </div>
    </>
  );
}
