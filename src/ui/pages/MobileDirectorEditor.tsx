import { useId, useState } from 'preact/hooks';
import { allDirectorChannels, deleteDirectorChannel, fetchDirectorModels, getIllustConfig,
  saveDirectorToNative, saveIllustSettingsNow, testDirectorConnection, type upsertDirectorChannel } from '../../tools/illust/engine';
import { IllustMobileSheet, IllustSheetConfirm } from '../IllustMobileSheet';
import { ActionFeedback, type ActionResult } from '../common';

type Draft = Parameters<typeof upsertDirectorChannel>[0] & {id:string};

/** 旧导演渠道继续可用，只有明确保存时才把兼容连接迁入酒馆。 */
export function MobileDirectorEditor({initial,onClose,onChange}: {
  initial: Draft; onClose: () => void; onChange: (next:Draft) => void;
}) {
  const id = useId();
  const [draft,setDraft] = useState(initial);
  const [visible,setVisible] = useState(false);
  const [confirm,setConfirm] = useState(false);
  const [busy,setBusy] = useState('');
  const [message,setMessage] = useState<ActionResult | null>(null);
  const [models,setModels] = useState<string[]>([]);
  const channels = allDirectorChannels().filter(c=>!c.vaultRef);
  const saved = channels.find(c=>c.id===draft.id);
  const change = (fields: Partial<Draft>) => {
    setDraft(prev=>({...prev,...('url' in fields && saved && prev.url ? {customHeaders:'',customBody:'',key:''} : {}),...fields,
      ...('url' in fields || 'key' in fields ? {vaultRef:undefined,vaultEntryId:undefined,modelOverride:undefined}
        : prev.vaultRef && 'model' in fields ? {modelOverride:fields.model} : {})}));
    if ('url' in fields || 'key' in fields) setModels([]);
    setMessage(null);
  };
  const run = async (action:'models'|'test'|'save'|'delete') => {
    if (busy) return;
    setBusy(action);
    setMessage(null);
    try {
      if (action==='models') {
        const ids = await fetchDirectorModels(draft);
        if (ids.length) {
          setModels(ids);
          if (!draft.model.trim()) change({model:ids[0]});
        } else setMessage({tone:'info',text:'该渠道未返回模型列表，可手动填写模型 ID。'});
      } else if (action==='test') {
        setMessage({tone:'success',text:'导演渠道可用：'+await testDirectorConnection(draft)});
      } else if (action==='save') {
        const next=await saveDirectorToNative(draft);
        await saveIllustSettingsNow();
        onChange(next);
      } else if (saved) {
        setConfirm(false);
        deleteDirectorChannel(saved.id);
        const current = getIllustConfig().activeDirectorChannelId;
        onChange(allDirectorChannels().find(channel=>channel.id===current) ?? {id:'',name:'',url:'',key:'',model:''});
      }
    } catch (error) {
      const text=(error as Error).message;
      setMessage({tone:'error',text:draft.key.trim()?text.replaceAll(draft.key.trim(),'••••'):text});
    } finally { setBusy(''); }
  };
  const remove = <button data-stn-intent="delete" class="sp-im-btn danger" type="button" disabled={!!busy} onClick={()=>setConfirm(true)}>删除</button>;
  return <IllustMobileSheet title={draft.id?'编辑副 API 渠道':'新建副 API 渠道'} busy={!!busy} onClose={onClose}
    footer={<>
      {message && <ActionFeedback {...message} />}
      {saved && allDirectorChannels().length>1 ? remove : <button class="sp-im-btn" type="button" onClick={onClose} disabled={!!busy}>取消</button>}
      <button data-stn-intent="save" class="sp-im-btn primary" type="button" disabled={!!busy || !draft.url.trim()} onClick={()=>void run('save')}>
        {busy==='save'?'保存中…':'存入酒馆并选用'}
      </button>
    </>}>
    <fieldset data-stn-part="card" class="sp-im-card" disabled={!!busy} style={{margin:0,border:0}}>
      <small class="sp-im-hint">按兼容聊天补全保存到酒馆原生连接库，已填密钥会一起保存。取消不迁移旧配置。</small>
      <div class={channels.length?'sp-im-grid':''}>
        <label class="sp-im-field">预设名称<input class="sp-im-input" placeholder="如：DeepSeek 副 API" value={draft.name} onInput={e=>change({name:e.currentTarget.value})}/></label>
        {channels.length>0 && <label class="sp-im-field">已存导演渠道
          <select class="sp-im-input" value={draft.id} onChange={event=>{
            const next=channels.find(c=>c.id===event.currentTarget.value);
            if (next) {setDraft(next);setModels([]);setMessage(null);setVisible(false);}
          }}>
            {!draft.id && <option disabled value="">请选择渠道</option>}
            {channels.map(c=><option key={c.id} value={c.id}>{c.name}</option>)}
          </select>
        </label>}
      </div>
      <label class="sp-im-field">接口地址 / 反代 URL
        <input class="sp-im-input" value={draft.url} onInput={e=>change({url:e.currentTarget.value})} placeholder="https://api.example.com/v1"/>
      </label>
      <div class="sp-im-field">
        <div class="sp-im-between">
          <label htmlFor={id+'-key'}>API 密钥 (Key)</label>
          <button class="sp-im-link" type="button" onClick={()=>setVisible(!visible)}>{visible?'隐藏':'显示'}</button>
        </div>
        <input class="sp-im-input" type={visible?'text':'password'} autocomplete="off" id={id+'-key'} value={draft.key}
          onInput={e=>change({key:e.currentTarget.value})} placeholder="sk-…"/>
      </div>
      <div class="sp-im-field">
        <div class="sp-im-between">
          <label htmlFor={id+'-model'}>模型 ID</label>
          <button class="sp-im-link" type="button" disabled={!draft.url.trim()} onClick={()=>void run('models')}>
            {busy==='models'?'拉取中…':models.length?'重新拉取':'从接口拉取模型'}
          </button>
        </div>
        <input class="sp-im-input" id={id+'-model'} value={draft.model} onInput={e=>change({model:e.currentTarget.value})} placeholder="如 deepseek-chat / gemini-2.5-flash"/>
        {models.length>0 && <div class="sp-im-chips" style={{maxHeight:144,overflowY:'auto'}}>
          {models.map(model=><button data-stn-action="choice" class="sp-im-chip" key={model} type="button" title={model} aria-pressed={model===draft.model}
            onClick={()=>change({model})}><span>{model}</span></button>)}
        </div>}
      </div>
      <details class="sp-im-extra">
        <summary>请求参数与连通测试</summary>
        <div>
          <div class="sp-im-grid">
            <label class="sp-im-field">思考强度<select class="sp-im-input" value={draft.reasoningEffort||''} onChange={e=>change({reasoningEffort:e.currentTarget.value})}>
              <option value="">默认</option><option value="none">关闭</option><option value="minimal">极简</option>
              <option value="low">低</option><option value="medium">中</option><option value="high">高</option>
            </select></label>
            <label class="sp-im-row"><input data-stn-part="check" type="checkbox" checked={!!draft.stream} onChange={e=>change({stream:e.currentTarget.checked})}/>流式接收 (SSE)</label>
          </div>
          <label class="sp-im-field">自定义请求头<textarea class="sp-im-input" value={draft.customHeaders||''} placeholder="每行 Key: Value 或 JSON" onInput={e=>change({customHeaders:e.currentTarget.value})}/></label>
          <label class="sp-im-field">附加请求体<textarea class="sp-im-input" value={draft.customBody||''} placeholder="合并至请求体顶层的 JSON" onInput={e=>change({customBody:e.currentTarget.value})}/></label>
          <label class="sp-im-row"><input data-stn-part="check" type="checkbox" checked={!!draft.mergeSystemUser} onChange={e=>change({mergeSystemUser:e.currentTarget.checked})}/>合并 System 与 User 消息</label>
          <button class="sp-im-btn" type="button" style={{alignSelf:'flex-start'}} disabled={!draft.url.trim()} onClick={()=>void run('test')}>{busy==='test'?'测试中…':'测试连通'}</button>
          {saved && channels.length===1 && remove}
        </div>
      </details>
    </fieldset>
    {confirm && saved && <IllustSheetConfirm title="删除导演渠道" message={`删除星绘导演渠道「${saved.name}」？`}
      onClose={()=>setConfirm(false)} onConfirm={()=>void run('delete')}/>}
  </IllustMobileSheet>;
}
