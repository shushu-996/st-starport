import { AppearanceFold } from './AppearanceFold';
import { useState } from 'preact/hooks';
import { readExtra, saveExtra } from '../../look/themeExtras';

export function ThemeCssEditor({id,name,tab}:{id:string;name:string;tab:string}) {
  const saved=readExtra(id);
  const [draft,setDraft]=useState(saved.css);
  const [message,setMessage]=useState('');
  const dirty=draft!==saved.css;
  function commit() {
    saveExtra(id,draft,true);
    setMessage(draft.trim()?'已保存并应用':'已移除附加样式');
  }
  return <AppearanceFold id={'css.'+tab} className="stm-flat-card stm-extra-css" title="自定义 CSS"
    summary={dirty?'待保存':saved.enabled?'已启用':saved.css?'已暂停':'未设置'}>
    <p>仅对「{name}」生效，保留原主题。清空后保存可移除附加样式。</p>
    <textarea aria-label="自定义 CSS" class="text_pole" value={draft} rows={8}
      spellcheck={false} autoCapitalize="off" autoComplete="off" dir="ltr"
      placeholder={'/* 例如调整聊天正文行距 */\n#chat .mes_text p {\n  line-height: 1.8 !important;\n}'}
      onInput={e=>{setDraft(e.currentTarget.value);setMessage('')}} />
    <div class="stn-row">
      {saved.css && <button type="button" class="stn-btn" onClick={()=>{
        saveExtra(id,saved.css,!saved.enabled);
        setMessage(saved.enabled?'已暂停':'已启用已保存的样式');
      }}>{saved.enabled?'暂停':'启用'}</button>}
      <button type="button" class="stn-btn" disabled={!dirty} onClick={()=>{setDraft(saved.css);setMessage('')}}>撤销修改</button>
      <button type="button" class="stn-btn stn-btn-primary" disabled={!dirty} onClick={commit}>保存并应用</button>
    </div>
    <small role="status">{message}</small>
  </AppearanceFold>;
}
