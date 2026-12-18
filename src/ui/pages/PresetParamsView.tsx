/**
 * 星航台 › 预设 › 生成参数子页：
 * 直接双向同步酒馆当前生成配置（上下文长度、最大回复长度、流式传输、温度、推理强度与提示词后处理），
 * 低频采样参数折叠收纳，保持界面清爽不堆按钮。
 */
import { useEffect, useRef, useState } from 'preact/hooks';
import { openNativeDrawerFromSheet } from '../../shell/drawers';
import { currentPresetName } from '../../tools/cards/cards';
import { ctx, toast, type Any } from '../../st/st';
import type { RefObject } from 'preact';
import './presetParams.css';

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

function ParameterSwitch({ label, hint, checked, onChange }: {
  label: string; hint: string; checked: boolean; onChange: (value: boolean) => void;
}) {
  return (
    <label class="stm-gen-switch">
      <span>{label}<small>{hint}</small></span>
      <span class="stn-switch">
        <input data-stn-part="switch" type="checkbox" role="switch" aria-label={label} checked={checked}
          onChange={(e) => onChange(e.currentTarget.checked)} />
        <span data-stn-part="switch-track" />
      </span>
    </label>
  );
}

function ParameterSlider({ label, unit, value, min, max, step, numberStep, numberMin = min, onChange, rowRef }: {
  label: string; unit?: string; value: number; min: number; max: number; step: number;
  numberStep?: number; numberMin?: number; onChange: (value: number) => void; rowRef?: RefObject<HTMLDivElement>;
}) {
  const percent = Math.max(0, Math.min(100, 100 * (value - min) / Math.max(max - min, 1)));
  return (
    <div ref={rowRef} class="stm-gen-slider">
      <div>
        <span>{label}{unit && <small>{unit}</small>}</span>
        {numberStep !== undefined ? (
          <input type="number" inputMode={numberStep < 1 ? 'decimal' : 'numeric'} aria-label={label + '数值'}
            min={numberMin} max={max} step={numberStep} value={value}
            onChange={(e) => onChange(Number(e.currentTarget.value))} />
        ) : <output>{value.toFixed(2)}</output>}
      </div>
      <input data-stn-part="range" type="range" aria-label={label} min={min} max={max} step={step}
        value={Math.min(value, max)} style={{ '--gen-fill': percent + '%' }}
        onInput={(e) => onChange(Number(e.currentTarget.value))} />
    </div>
  );
}

function ParameterSelect({ label, hint, value, options, onChange }: {
  label: string; hint: string; value: string; options: SelectOpt[]; onChange: (value: string) => void;
}) {
  return (
    <label class="stm-gen-select">
      <span>{label}</span>
      <select class="stn-select" aria-label={label} value={value} onChange={(e) => onChange(e.currentTarget.value)}>
        {options.map((option) => <option key={option.value} value={option.value}>{option.label}</option>)}
      </select>
      <small>{hint}</small>
    </label>
  );
}

export function PresetParamsView({
  focusField,
  onFocusHandled,
}: {
  focusField?: 'context' | 'reply' | null;
  onFocusHandled?: () => void;
}) {
  const contextRowRef = useRef<HTMLDivElement>(null);
  const replyRowRef = useRef<HTMLDivElement>(null);

  const isChatComp = () => (ctx().mainApi ?? 'openai') === 'openai';

  const readSnapshot = () => {
    const c = ctx();
    const cc = isChatComp();
    const oai: Any = c.chatCompletionSettings ?? {};
    const tg: Any = c.textGenerationSettings ?? {};
    const pu: Any = c.powerUserSettings ?? {};

    const unlocked = Boolean(
      (document.getElementById(cc ? 'oai_max_context_unlocked' : 'max_context_unlocked') as HTMLInputElement | null)?.checked ??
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
    if (snap.cc) {
      if (c.chatCompletionSettings) c.chatCompletionSettings.max_context_unlocked = v;
      triggerDomCheckbox('oai_max_context_unlocked', v, 'input');
    } else {
      if (c.powerUserSettings) c.powerUserSettings.max_context_unlocked = v;
      triggerDomCheckbox('max_context_unlocked', v, 'input');
    }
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
    triggerDomCheckbox('openai_show_thoughts', v, 'input');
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
    triggerDomCheckbox('squash_system_messages', v, 'input');
    ctx().saveSettingsDebounced?.();
    setSnap((prev) => ({ ...prev, squashSys: v }));
  };

  const saveIntoCurrentPreset = () => {
    const btn = document.getElementById('update_oai_preset');
    // 酒馆的异步点击处理器负责保存并提示结果。不能把 click 返回当作写入成功。
    if (!btn || btn.matches(':disabled, [aria-disabled="true"]')) {
      toast('warning', '当前无法写入预设，请检查原生预设面板。');
      return;
    }
    btn.click();
  };

  const presetName = currentPresetName();

  return (
    <div data-stn-frame="none" class="stm-gen-params">
      <header data-stn-part="card" class="stm-gen-head">
        <div class="stm-gen-current">
          <strong title={presetName}>{presetName || '当前生成参数'}</strong>
          <small>修改后从下一条回复开始生效。</small>
        </div>
        <div class="stm-gen-actions">
          {snap.cc && presetName && (
            <button data-stn-intent="save" type="button" class="stm-gen-save" onClick={saveIntoCurrentPreset}
              title="将修改后的参数覆写保存到当前预设文件">
              <svg aria-hidden="true" viewBox="0 0 24 24"><path d="M5 3h11l5 5v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2ZM8 3v6h8V3M7 21v-7h10v7" /></svg>
              存回预设
            </button>
          )}
          <button type="button" data-stn-action="tool" class="stm-gen-native" onClick={() => openNativeDrawerFromSheet('preset')}>
            原生预设 ↗
          </button>
        </div>
      </header>

      <div data-stn-part="card" class="stm-gen-sections">
        <section>
          <h3>
            <svg aria-hidden="true" viewBox="0 0 24 24"><path d="M4 5h16M4 10h11M4 15h13M4 20h7" /></svg>
            长度与流式传输
          </h3>
          <ParameterSwitch label="解锁超大上下文上限" hint="允许设置更长的上下文，实际长度取决于模型。"
            checked={snap.unlocked} onChange={setUnlocked} />
          <ParameterSlider label="上下文总长度" unit="Tokens" value={snap.maxContext}
            min={2048} max={snap.maxCtxCap} step={512} numberMin={512} numberStep={512}
            rowRef={contextRowRef} onChange={setMaxContext} />
          <ParameterSlider label="单次最大回复" unit="Tokens" value={snap.maxTokens}
            min={256} max={snap.maxReplyCap} step={128} numberMin={64} numberStep={128}
            rowRef={replyRowRef} onChange={setMaxTokens} />
          <ParameterSwitch label="流式传输回复" hint="边生成边显示。接口不支持时可以关闭。"
            checked={snap.stream} onChange={setStream} />
        </section>

        <section>
          <h3>
            <svg aria-hidden="true" viewBox="0 0 24 24"><path d="M3 7h3m6 0h9M3 17h9m6 0h3" /><circle cx="9" cy="7" r="3" /><circle cx="15" cy="17" r="3" /></svg>
            {snap.cc ? '温度、推理与兼容处理' : '温度与采样'}
          </h3>
          <ParameterSlider label="温度" unit="Temperature" value={snap.temp}
            min={0} max={2} step={0.01} numberStep={0.05} onChange={setTemp} />
          {snap.cc && (
            <>
              <ParameterSelect label="推理强度" hint="控制模型思考的深度，只对支持的模型生效。"
                value={snap.reasoningEffort} options={snap.reasoningOpts} onChange={setReasoningEffort} />
              <ParameterSwitch label="请求并保留模型思考过程" hint="模型返回思考过程时，可在对话里展开查看。"
                checked={snap.showThoughts} onChange={setShowThoughts} />
              <ParameterSelect label="提示词角色后处理" hint="如果接口提示角色必须交替出现，可选 Merge 或 Strict。"
                value={snap.postProc} options={snap.postProcOpts} onChange={setPostProc} />
            </>
          )}
          <details class="stm-gen-advanced">
            <summary>
              <span>{snap.cc ? '进阶采样与系统消息' : '进阶采样'}</span>
              <small>Top P {snap.topP}{snap.cc && ` · 惩罚 ${snap.freqPen}/${snap.presPen}`}</small>
              <svg aria-hidden="true" viewBox="0 0 24 24"><path d="m6 9 6 6 6-6" /></svg>
            </summary>
            <div>
              <ParameterSlider label="Top P" unit="核采样" min={0} max={1} step={0.01}
                value={snap.topP} onChange={setTopP} />
              {snap.cc && (
                <>
                  <ParameterSlider label="频率惩罚" unit="Frequency Penalty" min={-2} max={2} step={0.05}
                    value={snap.freqPen} onChange={setFreqPen} />
                  <ParameterSlider label="存在惩罚" unit="Presence Penalty" min={-2} max={2} step={0.05}
                    value={snap.presPen} onChange={setPresPen} />
                  <ParameterSwitch label="合并压缩连续 System 消息" hint="把相邻的系统提示词合成一条再发送。"
                    checked={snap.squashSys} onChange={setSquashSys} />
                </>
              )}
            </div>
          </details>
        </section>
      </div>
    </div>
  );
}
