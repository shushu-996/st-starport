import { createPortal } from 'preact/compat';
import type { WeaverDiffBlock } from '../../core/personaWeaver';
import {
  confirmWeaverAutoUpdateModal,
  dismissWeaverAutoUpdateModal,
  rerollAutoConfirmActiveTab,
  weaverAutoConfirmState,
} from '../../tools/studio/personaWeaver';

export function WeaverDiffMergeEditor({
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
