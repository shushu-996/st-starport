/**
 * 星航台 › 预设 › 生成参数子页：
 * 直接双向同步酒馆当前生成配置（上下文长度、最大回复长度、流式传输、温度、推理强度与提示词后处理），
 * 低频采样参数折叠收纳，保持界面清爽不堆按钮。
 */
import { useEffect, useRef, useState } from 'preact/hooks';
import { openNativeDrawerFromSheet } from '../../shell/drawers';
import { currentPresetName } from '../../tools/cards/cards';
import { ctx, toast, type Any } from '../../st/st';
import { CheckRow } from '../common';
import { Section } from './parts';

interface SelectOpt {
  value: string;
  label: string;
}

function readDomSelectOptions(id: string, fallback: SelectOpt[]): SelectOpt[] {
  const sel = document.getElementById(id) as HTMLSelectElement | null;
  if (!sel || !sel.options.length) return fallback;
  return Array.from(sel.options).map((o) => ({
    value: o.value,
    label: (o.textContent || o.value).trim(),
  }));
}

function triggerDomInput(id: string, value: string | number, eventName: 'input' | 'change' = 'input'): void {
  const $ = window.jQuery;
  if ($ && $(`#${id}`).length) {
    $(`#${id}`).val(String(value)).trigger(eventName);
    return;
  }
  const el = document.getElementById(id) as HTMLInputElement | HTMLSelectElement | null;
  if (!el) return;
  el.value = String(value);
  el.dispatchEvent(new Event(eventName, { bubbles: true }));
}

function triggerDomCheckbox(id: string, checked: boolean, eventName: 'change' | 'input' = 'change'): void {
  const $ = window.jQuery;
  if ($ && $(`#${id}`).length) {
    $(`#${id}`).prop('checked', checked).trigger(eventName);
    return;
  }
  const el = document.getElementById(id) as HTMLInputElement | null;
  if (!el) return;
  el.checked = checked;
  el.dispatchEvent(new Event(eventName, { bubbles: true }));
}

const POST_PROC_FALLBACK: SelectOpt[] = [
  { value: '', label: '无（原样发送）' },
  { value: 'merge', label: '合并连续同角色消息 (Merge)' },
  { value: 'semi', label: '半严格交替 (Semi-strict)' },
  { value: 'strict', label: '严格交替并单条 System 置顶 (Strict)' },
  { value: 'single', label: '合并为单条用户消息 (Single user message)' },
];

const REASONING_FALLBACK: SelectOpt[] = [
  { value: 'auto', label: '自动 (Auto)' },
  { value: 'low', label: '低 (Low)' },
  { value: 'medium', label: '中 (Medium)' },
  { value: 'high', label: '高 (High)' },
  { value: 'max', label: '最大 (Max)' },
];

export function PresetParamsView({
  focusField,
  onFocusHandled,
}: {
  focusField?: 'context' | 'reply' | null;
  onFocusHandled?: () => void;
}) {
  const contextRowRef = useRef<HTMLLabelElement>(null);
  const replyRowRef = useRef<HTMLLabelElement>(null);

  const isChatComp = () => (ctx().mainApi ?? 'openai') === 'openai';

  const readSnapshot = () => {
    const c = ctx();
    const cc = isChatComp();
    const oai: Any = c.chatCompletionSettings ?? {};
    const tg: Any = c.textGenerationSettings ?? {};
    const pu: Any = c.powerUserSettings ?? {};

    const unlocked = Boolean(
      (document.getElementById('max_context_unlocked') as HTMLInputElement | null)?.checked ??
      oai.max_context_unlocked ??
      pu.max_context_unlocked,
    );
    const ctxEl = document.getElementById(cc ? 'openai_max_context' : 'max_context') as HTMLInputElement | null;
    const maxCtxCap = Number(ctxEl?.max) || (unlocked ? 524288 : 200000);
    const maxContext = Number(ctxEl?.value ?? (cc ? oai.openai_max_context : pu.max_context)) || 32768;

    const repEl = document.getElementById(cc ? 'openai_max_tokens' : 'amount_gen') as HTMLInputElement | null;
    const maxReplyCap = Number(repEl?.max) || (unlocked ? 65536 : 32768);
    const maxTokens = Number(repEl?.value ?? (cc ? oai.openai_max_tokens : pu.amount_gen)) || 2048;

    const stream = cc
      ? Boolean((document.getElementById('stream_toggle') as HTMLInputElement | null)?.checked ?? oai.stream_openai)
      : Boolean((document.getElementById('streaming_textgenerationwebui') as HTMLInputElement | null)?.checked ?? tg.streaming);

    const temp = Number(
      (document.getElementById(cc ? 'temp_openai' : 'temp_textgenerationwebui') as HTMLInputElement | null)?.value ??
      (cc ? oai.temp_openai : tg.temp) ??
      1,
    );
    const topP = Number(
      (document.getElementById(cc ? 'top_p_openai' : 'top_p_textgenerationwebui') as HTMLInputElement | null)?.value ??
      (cc ? oai.top_p_openai : tg.top_p) ??
      1,
    );
    const freqPen = Number(
      (document.getElementById('freq_pen_openai') as HTMLInputElement | null)?.value ?? oai.freq_pen_openai ?? 0,
    );
    const presPen = Number(
      (document.getElementById('pres_pen_openai') as HTMLInputElement | null)?.value ?? oai.pres_pen_openai ?? 0,
    );
    const reasoningEffort = String(
      (document.getElementById('openai_reasoning_effort') as HTMLSelectElement | null)?.value ??
      oai.reasoning_effort ??
      'auto',
    );
    const showThoughts = Boolean(
      (document.getElementById('openai_show_thoughts') as HTMLInputElement | null)?.checked ??
      oai.show_thoughts ??
      true,
    );
    const postProc = String(
      (document.getElementById('custom_prompt_post_processing') as HTMLSelectElement | null)?.value ??
      oai.custom_prompt_post_processing ??
      '',
    );
    const squashSys = Boolean(
      (document.getElementById('squash_system_messages') as HTMLInputElement | null)?.checked ??
      oai.squash_system_messages ??
      false,
    );

    return {
      cc,
      unlocked,
      maxCtxCap,
      maxContext,
      maxReplyCap,
      maxTokens,
      stream,
      temp,
      topP,
      freqPen,
      presPen,
      reasoningEffort,
      showThoughts,
      postProc,
      squashSys,
      reasoningOpts: readDomSelectOptions('openai_reasoning_effort', REASONING_FALLBACK),
      postProcOpts: readDomSelectOptions('custom_prompt_post_processing', POST_PROC_FALLBACK),
    };
  };

  const [snap, setSnap] = useState(readSnapshot);

  useEffect(() => {
    const sync = () => setSnap(readSnapshot());
    const c = ctx();
    const es = c?.eventSource;
    const et = c?.eventTypes;
    if (es && et) {
      for (const k of ['OAI_PRESET_CHANGED_AFTER', 'CHATCOMPLETION_SOURCE_CHANGED', 'MAIN_API_CHANGED', 'SETTINGS_UPDATED']) {
        if (et[k]) es.on(et[k], sync);
      }
      return () => {
        for (const k of ['OAI_PRESET_CHANGED_AFTER', 'CHATCOMPLETION_SOURCE_CHANGED', 'MAIN_API_CHANGED', 'SETTINGS_UPDATED']) {
          if (et[k]) es.removeListener?.(et[k], sync);
        }
      };
    }
    return undefined;
  }, []);

  useEffect(() => {
    if (!focusField) return;
    const target = focusField === 'context' ? contextRowRef.current : replyRowRef.current;
    onFocusHandled?.();
    if (target) {
      setTimeout(() => {
        target.scrollIntoView({ block: 'center', behavior: 'smooth' });
        target.classList.remove('stn-spot');
        void target.offsetWidth;
        target.classList.add('stn-spot');
        setTimeout(() => target.classList.remove('stn-spot'), 2000);
      }, 100);
    }
  }, [focusField]);

  const setUnlocked = (v: boolean) => {
    const c = ctx();
    if (c.powerUserSettings) c.powerUserSettings.max_context_unlocked = v;
    if (c.chatCompletionSettings) c.chatCompletionSettings.max_context_unlocked = v;
    triggerDomCheckbox('max_context_unlocked', v, 'input');
    triggerDomCheckbox('oai_max_context_unlocked', v, 'input');
    c.saveSettingsDebounced?.();
    setTimeout(() => setSnap(readSnapshot()), 30);
  };

  const setMaxContext = (raw: number) => {
    const v = Math.max(512, Math.round(Number(raw) || 512));
    if (snap.cc) {
      if (ctx().chatCompletionSettings) ctx().chatCompletionSettings.openai_max_context = v;
      triggerDomInput('openai_max_context', v, 'input');
    } else {
      if (ctx().powerUserSettings) ctx().powerUserSettings.max_context = v;
      triggerDomInput('max_context', v, 'input');
    }
    ctx().saveSettingsDebounced?.();
    setSnap((prev) => ({ ...prev, maxContext: v }));
  };

  const setMaxTokens = (raw: number) => {
    const v = Math.max(64, Math.round(Number(raw) || 64));
    if (snap.cc) {
      if (ctx().chatCompletionSettings) ctx().chatCompletionSettings.openai_max_tokens = v;
      triggerDomInput('openai_max_tokens', v, 'input');
    } else {
      if (ctx().powerUserSettings) ctx().powerUserSettings.amount_gen = v;
      triggerDomInput('amount_gen', v, 'input');
    }
    ctx().saveSettingsDebounced?.();
    setSnap((prev) => ({ ...prev, maxTokens: v }));
  };

  const setStream = (v: boolean) => {
    if (snap.cc) {
      if (ctx().chatCompletionSettings) ctx().chatCompletionSettings.stream_openai = v;
      triggerDomCheckbox('stream_toggle', v, 'change');
    } else {
      if (ctx().textGenerationSettings) ctx().textGenerationSettings.streaming = v;
      triggerDomCheckbox('streaming_textgenerationwebui', v, 'input');
    }
    ctx().saveSettingsDebounced?.();
    setSnap((prev) => ({ ...prev, stream: v }));
  };

  const setTemp = (raw: number) => {
    const v = Math.max(0, Math.min(2, Number((Number(raw) || 0).toFixed(2))));
    if (snap.cc) {
      if (ctx().chatCompletionSettings) ctx().chatCompletionSettings.temp_openai = v;
      triggerDomInput('temp_openai', v, 'input');
    } else {
      if (ctx().textGenerationSettings) ctx().textGenerationSettings.temp = v;
      triggerDomInput('temp_textgenerationwebui', v, 'input');
    }
    ctx().saveSettingsDebounced?.();
    setSnap((prev) => ({ ...prev, temp: v }));
  };

  const setReasoningEffort = (v: string) => {
    if (ctx().chatCompletionSettings) ctx().chatCompletionSettings.reasoning_effort = v;
    triggerDomInput('openai_reasoning_effort', v, 'input');
    ctx().saveSettingsDebounced?.();
    setTimeout(() => setSnap(readSnapshot()), 20);
  };

  const setShowThoughts = (v: boolean) => {
    if (ctx().chatCompletionSettings) ctx().chatCompletionSettings.show_thoughts = v;
    triggerDomCheckbox('openai_show_thoughts', v, 'change');
    ctx().saveSettingsDebounced?.();
    setSnap((prev) => ({ ...prev, showThoughts: v }));
  };

  const setPostProc = (v: string) => {
    if (ctx().chatCompletionSettings) ctx().chatCompletionSettings.custom_prompt_post_processing = v;
    triggerDomInput('custom_prompt_post_processing', v, 'change');
    ctx().saveSettingsDebounced?.();
    setSnap((prev) => ({ ...prev, postProc: v }));
  };

  const setTopP = (raw: number) => {
    const v = Math.max(0, Math.min(1, Number((Number(raw) || 0).toFixed(2))));
    if (snap.cc) {
      if (ctx().chatCompletionSettings) ctx().chatCompletionSettings.top_p_openai = v;
      triggerDomInput('top_p_openai', v, 'input');
    } else {
      if (ctx().textGenerationSettings) ctx().textGenerationSettings.top_p = v;
      triggerDomInput('top_p_textgenerationwebui', v, 'input');
    }
    ctx().saveSettingsDebounced?.();
    setSnap((prev) => ({ ...prev, topP: v }));
  };

  const setFreqPen = (raw: number) => {
    const v = Math.max(-2, Math.min(2, Number((Number(raw) || 0).toFixed(2))));
    if (ctx().chatCompletionSettings) ctx().chatCompletionSettings.freq_pen_openai = v;
    triggerDomInput('freq_pen_openai', v, 'input');
    ctx().saveSettingsDebounced?.();
    setSnap((prev) => ({ ...prev, freqPen: v }));
  };

  const setPresPen = (raw: number) => {
    const v = Math.max(-2, Math.min(2, Number((Number(raw) || 0).toFixed(2))));
    if (ctx().chatCompletionSettings) ctx().chatCompletionSettings.pres_pen_openai = v;
    triggerDomInput('pres_pen_openai', v, 'input');
    ctx().saveSettingsDebounced?.();
    setSnap((prev) => ({ ...prev, presPen: v }));
  };

  const setSquashSys = (v: boolean) => {
    if (ctx().chatCompletionSettings) ctx().chatCompletionSettings.squash_system_messages = v;
    triggerDomCheckbox('squash_system_messages', v, 'change');
    ctx().saveSettingsDebounced?.();
    setSnap((prev) => ({ ...prev, squashSys: v }));
  };

  const saveIntoCurrentPreset = () => {
    const btn = document.getElementById('update_oai_preset');
    const cur = currentPresetName();
    if (btn) {
      btn.click();
      toast('success', cur ? `已将当前参数写入预设「${cur}」` : '已更新当前预设');
    } else {
      ctx().saveSettingsDebounced?.();
      toast('info', '已保存当前参数');
    }
  };

  const presetName = currentPresetName();

  return (
    <div class="stn-page-cols">
      <div class="stn-page-group">
        <Section
          title="长度与流式传输"
          hint={presetName ? `当前预设：${presetName} · 修改后立即对下一轮生成生效` : '修改后立即对下一轮生成生效'}
          actions={
            <div style={{ display: 'inline-flex', alignItems: 'center', gap: '8px' }}>
              {snap.cc && presetName && (
                <button type="button" class="stm-ghost-pill" onClick={saveIntoCurrentPreset} title="将修改后的参数覆写保存到当前预设文件">
                  <i class="fa-solid fa-floppy-disk" aria-hidden="true" /> 存回预设
                </button>
              )}
              <button type="button" class="stm-rsp-link-btn" onClick={() => openNativeDrawerFromSheet('preset')}>
                原生预设 ↗
              </button>
            </div>
          }
        >
          <CheckRow
            label="解锁超大上下文上限"
            detail="允许将上下文长度拉到 200K / 512K 以上（适合 Gemini / Claude 长记忆对话）"
            checked={snap.unlocked}
            onChange={setUnlocked}
          />

          <div class="stm-slider-grid" style={{ marginTop: '6px' }}>
            <label ref={contextRowRef} class="stm-slider-item">
              <div class="stm-slider-head">
                <span>上下文总长度 (Tokens)</span>
                <input
                  type="number"
                  class="text_pole stm-inline-num"
                  min={512}
                  max={snap.maxCtxCap}
                  step={512}
                  value={snap.maxContext}
                  onChange={(e) => setMaxContext(Number((e.currentTarget as HTMLInputElement).value))}
                />
              </div>
              <input
                type="range"
                min={2048}
                max={snap.maxCtxCap}
                step={512}
                value={Math.min(snap.maxContext, snap.maxCtxCap)}
                onInput={(e) => setMaxContext(Number((e.currentTarget as HTMLInputElement).value))}
              />
            </label>

            <label ref={replyRowRef} class="stm-slider-item">
              <div class="stm-slider-head">
                <span>单次最大回复 (Tokens)</span>
                <input
                  type="number"
                  class="text_pole stm-inline-num"
                  min={64}
                  max={snap.maxReplyCap}
                  step={128}
                  value={snap.maxTokens}
                  onChange={(e) => setMaxTokens(Number((e.currentTarget as HTMLInputElement).value))}
                />
              </div>
              <input
                type="range"
                min={256}
                max={snap.maxReplyCap}
                step={128}
                value={Math.min(snap.maxTokens, snap.maxReplyCap)}
                onInput={(e) => setMaxTokens(Number((e.currentTarget as HTMLInputElement).value))}
              />
            </label>
          </div>

          <CheckRow
            label="流式传输回复 (Streaming)"
            detail="开启后逐字实时流式蹦字；部分不支持流式的公益反代报错时可关闭此项"
            checked={snap.stream}
            onChange={setStream}
          />
        </Section>
      </div>

      <div class="stn-page-group">
        <Section title="温度、推理与兼容处理" hint="控制创意发散度、模型思考预算与反代消息合并规则">
          <div class="stm-slider-grid">
            <label class="stm-slider-item">
              <div class="stm-slider-head">
                <span>温度 (Temperature)</span>
                <input
                  type="number"
                  class="text_pole stm-inline-num"
                  min={0}
                  max={2}
                  step={0.05}
                  value={snap.temp}
                  onChange={(e) => setTemp(Number((e.currentTarget as HTMLInputElement).value))}
                />
              </div>
              <input
                type="range"
                min={0}
                max={2}
                step={0.01}
                value={snap.temp}
                onInput={(e) => setTemp(Number((e.currentTarget as HTMLInputElement).value))}
              />
            </label>
          </div>

          {snap.cc && (
            <>
              <label class="stn-field" style={{ marginTop: '6px' }}>
                <span class="stn-field-head">
                  <span class="stn-field-label">思维链 / 推理强度 (Reasoning Effort)</span>
                  <small class="stn-field-hint">Claude / Gemini / o3 等推理模型思考深度</small>
                </span>
                <select
                  class="text_pole stn-select"
                  value={snap.reasoningEffort}
                  onChange={(e) => setReasoningEffort((e.currentTarget as HTMLSelectElement).value)}
                >
                  {snap.reasoningOpts.map((o) => (
                    <option key={o.value} value={o.value}>{o.label}</option>
                  ))}
                </select>
              </label>

              <CheckRow
                label="请求并保留模型思考过程"
                detail="开启后接收模型返回的思维链内容，便于折叠查看与排查逻辑"
                checked={snap.showThoughts}
                onChange={setShowThoughts}
              />

              <label class="stn-field">
                <span class="stn-field-head">
                  <span class="stn-field-label">提示词角色后处理 (Post-Processing)</span>
                  <small class="stn-field-hint">遇到 Claude / Gemini 反代 400 角色交替报错时建议选 Merge 或 Strict</small>
                </span>
                <select
                  class="text_pole stn-select"
                  value={snap.postProc}
                  onChange={(e) => setPostProc((e.currentTarget as HTMLSelectElement).value)}
                >
                  {snap.postProcOpts.map((o) => (
                    <option key={o.value} value={o.value}>{o.label}</option>
                  ))}
                </select>
              </label>
            </>
          )}

          <details class="stm-fold" style={{ marginTop: '6px' }}>
            <summary>
              <span class="stm-fold-lead">
                <i class="fa-solid fa-chevron-right stm-fold-chev" /> 进阶采样与系统消息压缩
              </span>
              <span class="stm-fold-meta">Top P {snap.topP} · 惩罚 {snap.freqPen}/{snap.presPen}</span>
            </summary>
            <div class="stm-fold-body">
              <div class="stm-slider-grid">
                <label class="stm-slider-item">
                  <div class="stm-slider-head">
                    <span>Top P (核采样)</span>
                    <b>{snap.topP.toFixed(2)}</b>
                  </div>
                  <input
                    type="range"
                    min={0}
                    max={1}
                    step={0.01}
                    value={snap.topP}
                    onInput={(e) => setTopP(Number((e.currentTarget as HTMLInputElement).value))}
                  />
                </label>

                {snap.cc && (
                  <>
                    <label class="stm-slider-item">
                      <div class="stm-slider-head">
                        <span>频率惩罚 (Frequency Penalty)</span>
                        <b>{snap.freqPen.toFixed(2)}</b>
                      </div>
                      <input
                        type="range"
                        min={-2}
                        max={2}
                        step={0.05}
                        value={snap.freqPen}
                        onInput={(e) => setFreqPen(Number((e.currentTarget as HTMLInputElement).value))}
                      />
                    </label>

                    <label class="stm-slider-item">
                      <div class="stm-slider-head">
                        <span>存在惩罚 (Presence Penalty)</span>
                        <b>{snap.presPen.toFixed(2)}</b>
                      </div>
                      <input
                        type="range"
                        min={-2}
                        max={2}
                        step={0.05}
                        value={snap.presPen}
                        onInput={(e) => setPresPen(Number((e.currentTarget as HTMLInputElement).value))}
                      />
                    </label>
                  </>
                )}
              </div>

              {snap.cc && (
                <CheckRow
                  label="合并压缩连续 System 消息"
                  detail="将相邻的系统提示词合并成单条发送（部分模型缓存命中更稳）"
                  checked={snap.squashSys}
                  onChange={setSquashSys}
                />
              )}
            </div>
          </details>
        </Section>
      </div>
    </div>
  );
}
