import { useState } from 'preact/hooks';
import { CardDialog } from '../CardDialog';
import { SwitchRow } from '../common';
import type { XingZhuanDraft } from '../../core/xingzhuan/cardModel';
import { workshopSteps, type WorkshopNotes } from '../../core/xingzhuan/workshop';
import { pocketApps, type PocketConfig } from '../../core/xingzhuan/pocket';
import { pocketPreview } from '../../core/xingzhuan/packPocket';
import { mutateActiveDraft, xzTrialResult } from '../../tools/xingzhuan/engine';

export function WorkshopDialog({ draft, options, onClose, onCompose }: {
  draft: XingZhuanDraft;
  options?: string[];
  onClose: () => void;
  onCompose: (text: string) => void;
}) {
  const notes: WorkshopNotes = draft.workshop ?? {step:'自由共创', decisions:'', ideas:''};
  const update = (patch: Partial<WorkshopNotes>) =>
    mutateActiveDraft(prev => ({...prev, workshop:{...notes, ...patch}}));
  const ideas = notes.ideas.split('\n').map(s=>s.trim()).filter(Boolean);
  const append = (value: string, text: string) => [value.trim(),text].filter(Boolean).join('\n');

  return <CardDialog title="本卡工坊" className="stm-xz-modal" onClose={onClose}>
    <div data-stn-part="titlebar" class="stm-xz-modal-head">
      <strong>本卡工坊</strong>
      <button type="button" data-stn-action="secondary" class="stm-xz-btn sm" onClick={onClose}>完成</button>
    </div>
    <div class="stm-xz-modal-body">
      <label class="stm-xz-label">当前步骤
        <select data-stn-part="field" class="stm-xz-input" value={notes.step}
          onChange={e => update({step:e.currentTarget.value as WorkshopNotes['step']})}>
          {Object.keys(workshopSteps).map(step => <option key={step} value={step}>{step}</option>)}
        </select>
      </label>
      <p class="stm-xz-hint">{workshopSteps[notes.step]}</p>
      <label class="stm-xz-label">已确认设定
        <textarea data-stn-part="field" class="stm-xz-textarea" rows={4} value={notes.decisions}
          placeholder="例如，双方都不知道彼此的真实身份。"
          onInput={e=>update({decisions:e.currentTarget.value})}/>
      </label>
      <p class="stm-xz-hint">随草稿保存，不写入角色卡。星仔每轮会收到当前步骤和已确认设定。备选只有在采纳或手动发送后才会交给星仔。</p>
      <label class="stm-xz-label">备选想法 · 每行一个
        <textarea data-stn-part="field" class="stm-xz-textarea" rows={3} value={notes.ideas}
          placeholder="先记下几个方向，想好后再采纳。"
          onInput={e=>update({ideas:e.currentTarget.value})}/>
      </label>
      {options?.filter(opt=>!ideas.includes(opt)).map(opt => <button key={opt} type="button"
        data-stn-action="choice" class="stm-xz-chip" onClick={()=>update({ideas:append(notes.ideas,opt)})}>存为备选 · {opt}</button>)}
      {ideas.map((idea,i)=><div class="stm-xz-field-head" key={i}>
        <span style={{overflowWrap:'anywhere'}}>{idea}</span>
        <button type="button" data-stn-action="choice" class="stm-xz-btn sm"
          onClick={()=>update({decisions:append(notes.decisions,idea),ideas:ideas.filter((_,n)=>n!==i).join('\n')})}>采纳</button>
      </div>)}
      <div class="stm-xz-row-actions">
        {ideas.length > 1 && <button type="button" data-stn-action="secondary" class="stm-xz-btn"
          onClick={()=>onCompose('请从人物动机、玩家选择空间和长线冲突比较这些备选，等我决定再写入：\n'+notes.ideas)}>填入方案对比</button>}
        <button type="button" data-stn-action="primary" class="stm-xz-btn primary"
          onClick={()=>onCompose('【'+notes.step+'】'+workshopSteps[notes.step])}>填入本步要求</button>
      </div>
    </div>
  </CardDialog>;
}

const defaults: PocketConfig = {
  enabled:false, title:'', layout:'phone', apps:['私信','论坛','任务'], initial:{},
};

export function PocketWorkbench({draft}: {draft:XingZhuanDraft}) {
  const config = draft.pocket ?? defaults;
  const update = (patch: Partial<PocketConfig>) =>
    mutateActiveDraft(prev=>({...prev,pocket:{...config,...patch}}));
  const [preview,setPreview] = useState(false);
  const trial = xzTrialResult.value;
  const greeting = trial?.greetingIndex ? draft.greetings.alternateGreetings[trial.greetingIndex-1] : draft.greetings.firstMes;
  return <details data-stn-part="card" class="stm-xz-card">
    <summary>悬浮球与小手机 · {config.enabled ? config.apps.length+' 个应用' : '未启用'}</summary>
    <SwitchRow checked={config.enabled} onToggle={()=>update({enabled:!config.enabled})}>随本卡导出交互界面</SwitchRow>
    <p class="stm-xz-hint">支持 PNG、JSON 和 MVU 联合打包。游玩需酒馆助手并授权卡内脚本。写回已有角色不会安装或移除脚本。</p>
    {config.enabled && <>
      <div data-stn-part="segments" class="stm-xz-seg is-compact" role="group" aria-label="悬浮球展开样式">
        {(['phone','panel'] as const).map(mode=><button key={mode} type="button" aria-pressed={config.layout===mode}
          class={config.layout===mode?'is-active':''} onClick={()=>update({layout:mode})}>{mode==='phone'?'小手机':'悬浮面板'}</button>)}
      </div>
      <label class="stm-xz-label">标题
        <input data-stn-part="field" class="stm-xz-input" value={config.title} placeholder={config.layout==='phone'?'我的手机':'随身面板'}
          onInput={e=>update({title:e.currentTarget.value})}/>
      </label>
      <p class="stm-xz-hint">至少选择一个应用。初始记录每行写「名称｜内容」。私信和论坛追加记录，其他应用按名称更新，内容写「删除」可移除记录。</p>
      <div class="stm-xz-chips">
        {pocketApps.map(app=>{
          const active = config.apps.includes(app);
          return <button type="button" data-stn-action="choice" key={app}
            class={'stm-xz-chip'+(active?' is-active':'')} aria-pressed={active} disabled={active && config.apps.length===1}
            onClick={()=>update({apps:pocketApps.filter(a=>a===app?!active:config.apps.includes(a))})}>{app}</button>;
        })}
      </div>
      {config.apps.map(app=><label key={app} class="stm-xz-label">{app}
        <textarea data-stn-part="field" class="stm-xz-textarea" rows={2} value={config.initial[app] ?? ''}
          placeholder={app==='私信'?'林夏｜明早在车站见':'名称｜内容'}
          onInput={e=>update({initial:{...config.initial,[app]:e.currentTarget.value}})}/>
      </label>)}
      <p class="stm-xz-hint">试跑和实聊按「[{config.apps[0]}] 名称｜内容」识别当前分支。玩家操作只填入聊天框。</p>
      <button type="button" data-stn-action="secondary" class="stm-xz-btn" aria-expanded={preview}
        onClick={()=>setPreview(!preview)}>{preview?'关闭预览':'预览悬浮球与小手机'}</button>
      {preview && <iframe sandbox="allow-scripts" title="随身交互预览"
        style={{width:'100%',height:'min(670px, 75dvh)',border:0,display:'block'}}
        srcDoc={pocketPreview(config, [greeting ?? '', ...(trial?.turns.map(t=>t.replyText) ?? [])])}/>}
    </>}
  </details>;
}
