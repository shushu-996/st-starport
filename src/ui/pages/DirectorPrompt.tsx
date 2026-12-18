import { useState } from 'preact/hooks';
import { DIRECTOR_PREFERENCE_PRESETS } from '../../core/illust';
import type { IllustConfig } from '../../st/st';
import { updateIllustConfig } from '../../tools/illust/engine';
import { IllustMobileSheet } from '../IllustMobileSheet';
import { IllustStudioIcon } from './IllustStudioIcon';
import './directorPrompt.css';

/** 手机端显示真实内置全文，但浏览、取消和未修改的「完成」不会写死默认值。 */
export function DirectorPromptField({mobile, title, initial, value, rows, placeholder, onValue}: {
  mobile: boolean;
  title: string;
  initial?: string;
  value: string;
  rows: number;
  placeholder: string;
  onValue: (value: string) => void;
}) {
  const [draft, setDraft] = useState<string>();
  const [editing, setEditing] = useState(false);
  if (!mobile) return <textarea class="text_pole stm-mono-area" rows={rows} value={value}
    placeholder={placeholder} onInput={e=>onValue(e.currentTarget.value)}/>;

  // 手动删空时先保留真正的空白，不在键盘输入期间把内置全文填回去。
  const preview = Boolean(initial && !value && !editing);
  const close = () => setDraft(undefined);
  return <div class="sp-dir-editor">
    <textarea data-stn-part="field" aria-label={title} rows={5} readOnly={preview} value={preview ? initial : value}
      placeholder={editing ? '' : placeholder}
      onInput={e=>{setEditing(true);onValue(e.currentTarget.value);}} onBlur={()=>setEditing(false)}/>
    <button data-stn-action="tool" class="sp-dir-zoom" type="button" aria-label="放大编辑" onClick={()=>setDraft(value || initial || '')}>
      <IllustStudioIcon name="zoom" size={15}/>
    </button>
    {draft !== undefined && <IllustMobileSheet title={title} className="sp-dir-full" onClose={close} footer={<>
      <button data-stn-action="tool" type="button" class="sp-im-btn" onClick={close}>取消</button>
      <button data-stn-action="primary" type="button" class="sp-im-btn primary" onClick={()=>{
        if (draft !== (value || initial || '')) onValue(draft);
        close();
      }}>完成</button>
    </>}>
      <textarea data-stn-part="writing" rows={16} aria-label="全文编辑" value={draft} onInput={e=>setDraft(e.currentTarget.value)}/>
    </IllustMobileSheet>}
  </div>;
}

export function DirectorPreferences({mobile, cfg}: {mobile: boolean; cfg: IllustConfig}) {
  const prompt = cfg.directorCustomPrompt || '';
  const changePrompt = (value: string) => updateIllustConfig({ directorCustomPrompt: value });
  const lenses = DIRECTOR_PREFERENCE_PRESETS.map(lens => {
    const active = prompt.includes(lens.prompt);
    return <button data-stn-action="choice" key={lens.id} type="button" aria-pressed={active}
      class={mobile ? 'sp-dir-lens' : `stn-btn stn-btn-small ${active ? 'stn-btn-primary' : ''}`}
      onClick={() => changePrompt(active
        ? prompt.replace(lens.prompt, '').replace(/\n{2,}/g, '\n').trim()
        : [prompt.trim(), lens.prompt].filter(Boolean).join('\n'))}>
      {mobile && <IllustStudioIcon name={lens.id} size={15}/>}{lens.label}
    </button>;
  });
  if (mobile) return <details data-stn-part="card" class="sp-dir-card" open>
    <summary><b>自定义导演偏好与全局附加正/负面词</b></summary>
    <div class="sp-dir-body">
      <div class="sp-dir-line"><b>镜头与风格</b><small>点选填入，可多选</small></div>
      <div class="sp-dir-lenses">{lenses}</div>
      <div class="sp-dir-line sp-dir-subhead">
        <label for="sp-dir-prompt"><b>自定义 AI 导演指令</b></label>
        <button type="button" disabled={!prompt} onClick={()=>changePrompt('')}>清空要求</button>
      </div>
      <textarea id="sp-dir-prompt" rows={3} value={prompt} placeholder="描述你喜欢的取景、光影或人物细节…"
        onInput={e=>changePrompt(e.currentTarget.value)}/>
      <div class="sp-dir-line sp-dir-global"><b>全局附加词</b><small>适用于所有画风，英文逗号分隔</small></div>
      <label data-stn-part="subsection" class="sp-dir-token">
        <b><IllustStudioIcon name="plus" size={14}/>正向</b>
        <textarea aria-label="全局常驻正向附加词" rows={1} value={cfg.extraPositiveTags ?? ''} placeholder="如 soft light, depth of field"
          onInput={e=>updateIllustConfig({extraPositiveTags:e.currentTarget.value})}/>
      </label>
      <label data-stn-part="subsection" class="sp-dir-token negative">
        <b><IllustStudioIcon name="minus" size={14}/>负面</b>
        <textarea aria-label="全局常驻负面屏蔽词" rows={1} value={cfg.extraNegativeTags ?? ''} placeholder="如 speech bubble, watermark"
          onInput={e=>updateIllustConfig({extraNegativeTags:e.currentTarget.value})}/>
      </label>
    </div>
  </details>;

  return <details class="stm-fold" open={Boolean(cfg.directorCustomPrompt || cfg.extraPositiveTags || cfg.extraNegativeTags)}>
    <summary>
      <span class="stm-fold-lead">
        <i class="fa-solid fa-chevron-right stm-fold-chev" /> 自定义导演偏好与全局附加正/负面词
      </span>
      <span class="stm-fold-meta">
        {(cfg.directorCustomPrompt || cfg.extraPositiveTags || cfg.extraNegativeTags) ? '已生效' : '按需展开'}
      </span>
    </summary>
    <div class="stm-fold-body">
      <div class="stn-field">
        <span class="stn-field-head">
          <span class="stn-field-label">导演镜头与风格快捷胶囊</span>
          {cfg.directorCustomPrompt && (
            <button type="button" class="stn-linkbtn" onClick={() => changePrompt('')}>清空要求</button>
          )}
        </span>
        <div class="stm-size-pills">
          {lenses}
        </div>
      </div>

      <label class="stn-field">
        <span class="stn-field-head">
          <span class="stn-field-label">自定义 AI 导演指令</span>
          <small class="stn-field-hint">指导导演挑场景、构图与防穿帮</small>
        </span>
        <textarea
          class="text_pole"
          rows={2}
          value={cfg.directorCustomPrompt ?? ''}
          placeholder="例如：偏爱近景人物微表情与眼神张力；古风卡禁止出现现代家具与电灯；忠实还原亲密肢体动作描写…"
          onInput={e=>changePrompt(e.currentTarget.value)}
        />
      </label>

      <label class="stn-field">
        <span class="stn-field-head">
          <span class="stn-field-label">全局常驻正向附加词（全画师串通用）</span>
          <small class="stn-field-hint">叠加在所有画风之上</small>
        </span>
        <input
          class="text_pole stm-mono-area"
          value={cfg.extraPositiveTags ?? ''}
          placeholder="选填，英文逗号分隔，如 depth of field, cinematic lighting, hanfu"
          onInput={(e) => updateIllustConfig({ extraPositiveTags: (e.currentTarget as HTMLInputElement).value })}
        />
      </label>

      <label class="stn-field">
        <span class="stn-field-head">
          <span class="stn-field-label">全局常驻负面屏蔽词（全画师串通用）</span>
          <small class="stn-field-hint">免逐个改画师串即可全局屏蔽</small>
        </span>
        <input
          class="text_pole stm-mono-area"
          value={cfg.extraNegativeTags ?? ''}
          placeholder="选填，英文逗号分隔，如 modern clothes, smartphone, glasses, speech bubble"
          onInput={(e) => updateIllustConfig({ extraNegativeTags: (e.currentTarget as HTMLInputElement).value })}
        />
      </label>
    </div>
  </details>;
}
