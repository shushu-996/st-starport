/**
 * 聊天正文单段落精修与 AI 局部重写工作台（按需懒加载）：
 * - 只展示被点中的那一段原文，彻底免去在几千字 `<thinking>` / `<status>` 源码海里翻找一句话的痛苦；
 * - 内置「✨ AI 局部重写此段」与快捷微调方向胶囊，多版本（`‹ 1/3 ›`）实时对比满意后再落盘，不用整层全文重 roll；
 * - 顶栏可直接一键切换触发手势（双击 / 三击 / 关闭）或跳去整楼全文编辑。
 */
import { useEffect, useRef, useState } from 'preact/hooks';
import { APP_NAME, confirmText, toast } from '../st/st';
import { apiLiveTick } from '../tools/studio/apiVault';
import { generateIllustrationForMessage, getIllustConfig, illustTick, listSubApiChannelOptions } from '../tools/illust/engine';
import {
  closeParaEditor,
  commitParagraphEdit,
  getParaEditChannelId,
  getParaEditTrigger,
  openSelectionIllust,
  paraEditorState,
  rewriteParagraphWithAI,
  setParaEditChannelId,
  setParaEditTrigger,
  triggerNativeFullMessageEdit,
  type ParaEditTrigger,
} from '../tools/paraEdit';
import { TitleBar } from './TitleBar';
import { openStarPaint } from './views';

const QUICK_DIRECTIONS: { label: string; prompt: string }[] = [
  { label: '换种写法', prompt: '保持本段核心情节与动作不变，换一种更自然生动、贴合语境的表达方式。' },
  { label: '细腻扩写', prompt: '在保持角色性格克制的前提下，适度补充神态、动作细节与环境氛围张力。' },
  { label: '精简去油', prompt: '删掉浮夸油腻或套路化的心理描写与形容词，改得干净利落、克制有留白。' },
  { label: '去掉抢话', prompt: '完全删去替玩家角色（User）说话、做决定或揣测玩家心理的句子，只保留角色自身的言行反应。' },
];

export function ParagraphEditorDialog() {
  void illustTick.value;
  void apiLiveTick.value;
  const st = paraEditorState.value;
  const [versions, setVersions] = useState<string[]>([]);
  const [verIdx, setVerIdx] = useState(0);
  const [instruction, setInstruction] = useState('');
  const [rewriting, setRewriting] = useState(false);
  const [saving, setSaving] = useState(false);
  const [triggerMode, setTriggerMode] = useState<ParaEditTrigger>(() => getParaEditTrigger());
  const [channelId, setChannelId] = useState<string>(() => getParaEditChannelId());
  const taRef = useRef<HTMLTextAreaElement>(null);
  const abortRef = useRef<AbortController | null>(null);

  const origSlice = st.located?.rawSlice ?? '';
  const draft = versions[verIdx] ?? origSlice;
  const channelOptions = st.open ? listSubApiChannelOptions() : [];
  const activeChannelOpt = channelOptions.find((o) => o.id === channelId) ?? channelOptions[0];

  useEffect(() => {
    if (!st.open) {
      abortRef.current?.abort();
      abortRef.current = null;
      return;
    }
    setVersions([st.located?.rawSlice ?? '']);
    setVerIdx(0);
    setInstruction('');
    setRewriting(false);
    setSaving(false);
    setTriggerMode(getParaEditTrigger());
    setChannelId(getParaEditChannelId());
    const t = setTimeout(() => {
      if (taRef.current && (window.innerWidth || 1024) > 768) {
        taRef.current.focus();
      }
    }, 40);
    return () => {
      clearTimeout(t);
      abortRef.current?.abort();
      abortRef.current = null;
    };
  }, [st.open, st.mesId, origSlice]);

  useEffect(() => {
    if (!st.open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !rewriting && !saving) {
        e.preventDefault();
        closeParaEditor();
      }
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [st.open, rewriting, saving]);

  if (!st.open) return null;

  const updateCurrentDraft = (val: string) => {
    setVersions((prev) => {
      const next = prev.length ? [...prev] : [origSlice];
      next[verIdx] = val;
      return next;
    });
  };

  const handleSave = async () => {
    if (!st.located || saving || rewriting) return;
    if (!draft.trim()) {
      await handleDelete();
      return;
    }
    setSaving(true);
    try {
      await commitParagraphEdit(st.mesId, st.located, draft);
    } catch (err) {
      toast('error', `保存失败：${(err as Error).message}`);
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!st.located || saving || rewriting) return;
    if (!(await confirmText('删除这一段正文？', '其余段落、思考过程与状态栏均会保留，保存后 8 秒内可点通知撤销。', '删除此段'))) {
      return;
    }
    setSaving(true);
    try {
      await commitParagraphEdit(st.mesId, st.located, '');
    } catch (err) {
      toast('error', `删除失败：${(err as Error).message}`);
      setSaving(false);
    }
  };

  const cancelRewrite = () => {
    abortRef.current?.abort();
    abortRef.current = null;
    setRewriting(false);
  };

  const runRewrite = async (customPrompt?: string) => {
    if (!st.located || rewriting || saving) return;
    const promptToUse = (customPrompt ?? instruction).trim();
    const ac = new AbortController();
    abortRef.current = ac;
    setRewriting(true);
    try {
      const nextText = await rewriteParagraphWithAI({
        mesId: st.mesId,
        located: st.located,
        currentDraft: draft,
        instruction: promptToUse,
        channelChoiceId: activeChannelOpt?.id || 'auto-sub',
        signal: ac.signal,
      });
      setVersions((prev) => {
        const base = prev.length ? [...prev] : [origSlice];
        base.push(nextText);
        setVerIdx(base.length - 1);
        return base;
      });
    } catch (err) {
      if (ac.signal.aborted || (err as { name?: string })?.name === 'AbortError') return;
      toast('error', `AI 局部重写失败：${(err as Error).message}`);
    } finally {
      if (abortRef.current === ac) abortRef.current = null;
      setRewriting(false);
    }
  };

  const changeTrigger = (next: ParaEditTrigger) => {
    setTriggerMode(next);
    setParaEditTrigger(next);
    if (next === 'off') {
      toast('info', `已关闭局部段落精修；后续可在「扩展设置 › ${APP_NAME} › 聊天」随时重新开启。`);
    }
  };

  return (
    <>
      <div class="stm-para-backdrop" onMouseDown={() => { if (!rewriting && !saving) closeParaEditor(); }} />
      <section class="stm-para-sheet stn-scope" role="dialog" aria-label="局部段落精修">
        <TitleBar
          icon="fa-pen-nib"
          title={`段落精修 · #${st.mesId} ${st.charName || ''}`}
          disabled={rewriting || saving}
          onClose={closeParaEditor}
        />

        <div class="stm-para-toolbar" role="toolbar" aria-label="段落操作栏">
          <label class="stm-para-trig" title="设置局部精修的触发方式">
            <span>触发</span>
            <select
              value={triggerMode}
              onChange={(e) => changeTrigger((e.currentTarget as HTMLSelectElement).value as ParaEditTrigger)}
            >
              <option value="select">先选中再双击（默认）</option>
              <option value="dblclick">直接双击段落</option>
              <option value="triple">直接三击段落</option>
              <option value="off">关闭</option>
            </select>
          </label>
          {getIllustConfig().enabled !== false && (
            <button
              type="button"
              class="stn-btn stn-btn-small stn-btn-quiet"
              disabled={rewriting || saving}
              title="围绕当前这段话生成一张剧情插图并挂载在该段下方"
              onClick={() => {
                const targetText = (draft || st.renderedPreview).trim();
                const anchor = (st.renderedPreview || targetText).trim();
                const mesId = st.mesId;
                const charName = st.charName;
                closeParaEditor();
                if (!targetText) return;
                const cfg = getIllustConfig();
                if (cfg.selectionPreviewMode !== false) {
                  openSelectionIllust({ mesId, charName, selectedText: targetText, anchorText: anchor });
                } else {
                  toast('info', '正在为此段生成插图…', APP_NAME, { timeOut: 3200 });
                  void generateIllustrationForMessage(mesId, {
                    focusPassage: targetText,
                    anchorOverride: anchor,
                    channelChoiceId: cfg.selectionChannelId || 'auto-sub',
                  });
                }
              }}
            >
              <i class="fa-solid fa-palette" /> 为此段生图
            </button>
          )}
          <button
            type="button"
            class="stn-btn stn-btn-small stn-btn-quiet"
            title="切换到酒馆原生的整层消息全文编辑框"
            onClick={() => triggerNativeFullMessageEdit(st.mesId)}
          >
            全文编辑
          </button>
        </div>

        <div class="stm-para-body">
          {!st.located ? (
            <div class="stm-para-miss">
              <p><b>这段内容由预设或美化正则动态渲染生成</b>，在消息原文中没有找到独立对应的文本行，为防止破坏状态栏，未直接改写原文。</p>
              <small class="stn-muted">点选预览：{st.renderedPreview.slice(0, 120)}{st.renderedPreview.length > 120 ? '…' : ''}</small>
              <div>
                <button type="button" class="stn-btn stn-btn-primary" onClick={() => triggerNativeFullMessageEdit(st.mesId)}>
                  <i class="fa-solid fa-pen-to-square" /> 打开整楼原文编辑
                </button>
              </div>
            </div>
          ) : (
            <>
              <div class="stm-para-editor-wrap">
                <div class="stm-para-editor-head">
                  <span class="stn-muted">直接手改此段（保留其余正文、思考块与状态栏不动）</span>
                  {versions.length > 1 && (
                    <div class="stm-para-vers">
                      <button
                        type="button"
                        disabled={verIdx <= 0}
                        onClick={() => setVerIdx((i) => Math.max(0, i - 1))}
                        aria-label="上一版"
                      >
                        ‹
                      </button>
                      <span>{verIdx === 0 ? '原文' : `重写 ${verIdx}`} / {versions.length - 1}</span>
                      <button
                        type="button"
                        disabled={verIdx >= versions.length - 1}
                        onClick={() => setVerIdx((i) => Math.min(versions.length - 1, i + 1))}
                        aria-label="下一版"
                      >
                        ›
                      </button>
                    </div>
                  )}
                </div>
                <textarea
                  ref={taRef}
                  class="text_pole stm-para-textarea"
                  rows={5}
                  value={draft}
                  disabled={rewriting || saving}
                  onInput={(e) => updateCurrentDraft((e.currentTarget as HTMLTextAreaElement).value)}
                  onKeyDown={(e) => {
                    if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
                      e.preventDefault();
                      void handleSave();
                    }
                  }}
                />
              </div>

              <div class="stm-para-ai-box">
                <div class="stm-para-ai-head">
                  <span><i class="fa-solid fa-wand-magic-sparkles" /> AI 局部重写此段</span>
                  <div class="stm-subapi-bar">
                    <span class={`stm-subapi-badge ${activeChannelOpt?.isSubApi ? 'is-sub' : 'is-main'}`}>
                      {activeChannelOpt?.isSubApi ? '副 API' : '主 API'}
                    </span>
                    <select
                      class="text_pole stm-subapi-select"
                      value={activeChannelOpt?.id || 'auto-sub'}
                      disabled={rewriting || saving}
                      title="选择用于本段改写的模型渠道（默认优先走副 API，不占用主聊天接口与大预设）"
                      onChange={(e) => {
                        const next = (e.currentTarget as HTMLSelectElement).value;
                        setChannelId(next);
                        setParaEditChannelId(next);
                      }}
                    >
                      {channelOptions.map((opt) => (
                        <option key={opt.id} value={opt.id}>{opt.label}</option>
                      ))}
                    </select>
                    {!activeChannelOpt?.isSubApi && (
                      <button
                        type="button"
                        class="stm-subapi-cfg-btn"
                        disabled={rewriting || saving}
                        title="前往「星绘 › 接口连接」配置独立副 API"
                        onClick={() => {
                          closeParaEditor();
                          openStarPaint('conn');
                        }}
                      >
                        配副 API
                      </button>
                    )}
                  </div>
                </div>
                <div class="stm-para-chips">
                  {QUICK_DIRECTIONS.map((d) => (
                    <button
                      key={d.label}
                      type="button"
                      class="stm-para-chip"
                      disabled={rewriting || saving}
                      title={d.prompt}
                      onClick={() => {
                        setInstruction(d.prompt);
                        void runRewrite(d.prompt);
                      }}
                    >
                      {d.label}
                    </button>
                  ))}
                </div>
                <div class="stm-para-ai-row">
                  <input
                    type="text"
                    class="text_pole stn-input"
                    placeholder="可填微调要求（如：语气再冷淡点 / 改成动作描写），留空直接换一版…"
                    value={instruction}
                    disabled={rewriting || saving}
                    onInput={(e) => setInstruction((e.currentTarget as HTMLInputElement).value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        e.preventDefault();
                        void runRewrite();
                      }
                    }}
                  />
                  {rewriting ? (
                    <button
                      type="button"
                      class="stn-btn stn-btn-danger stm-para-ai-btn"
                      onClick={cancelRewrite}
                    >
                      <i class="fa-solid fa-stop" />
                      <span>停止</span>
                    </button>
                  ) : (
                    <button
                      type="button"
                      class="stn-btn stn-btn-primary stm-para-ai-btn"
                      disabled={saving}
                      onClick={() => { void runRewrite(); }}
                    >
                      <i class="fa-solid fa-wand-magic-sparkles" />
                      <span>AI 重写</span>
                    </button>
                  )}
                </div>
              </div>

              <div class="stm-para-foot">
                <button
                  type="button"
                  class="stn-btn stn-btn-small stn-btn-danger"
                  disabled={rewriting || saving}
                  onClick={() => { void handleDelete(); }}
                >
                  <i class="fa-solid fa-trash-can" /> 删除此段
                </button>
                <div class="stm-para-foot-right">
                  {draft !== origSlice && (
                    <button
                      type="button"
                      class="stn-btn stn-btn-small stn-btn-quiet"
                      disabled={rewriting || saving}
                      onClick={() => updateCurrentDraft(origSlice)}
                    >
                      还原原段
                    </button>
                  )}
                  <button
                    type="button"
                    class="stn-btn stn-btn-small"
                    disabled={rewriting || saving}
                    onClick={closeParaEditor}
                  >
                    取消
                  </button>
                  <button
                    type="button"
                    class="stn-btn stn-btn-primary"
                    disabled={rewriting || saving}
                    onClick={() => { void handleSave(); }}
                  >
                    <i class="fa-solid fa-check" /> {saving ? '保存中…' : '保存修改'}
                  </button>
                </div>
              </div>
            </>
          )}
        </div>
      </section>
    </>
  );
}

export default ParagraphEditorDialog;
