import { AppearanceFold } from './AppearanceFold';
import { useRef, useState } from 'preact/hooks';
import { ColorCodeField } from './ColorCodeField';
import { parseColorCode } from '../../core/colorCode';
import './cssEditor.css';
import { readExtra, saveExtra } from '../../look/themeExtras';

export function ThemeCssEditor({id,name,tab}:{id:string;name:string;tab:string}) {
  const saved=readExtra(id);
  const [draft,setDraft]=useState(saved.css);
  const [message,setMessage]=useState('');
  const dirty=draft!==saved.css;
  const dialog=useRef<HTMLDialogElement>(null);
  const editor=useRef<HTMLTextAreaElement>(null);
  const [hex,setHex]=useState('#4578f6');
  const [alpha,setAlpha]=useState(100);
  const [picker,setPicker]=useState(false);
  const rgb=[1,3,5].map(i=>parseInt(hex.slice(i,i+2),16)).join(', ');
  const color=alpha===100?hex:'rgba('+rgb+', '+alpha/100+')';
  function togglePicker(){
    const input=editor.current!;
    const selected=input.value.slice(input.selectionStart,input.selectionEnd).trim();
    if(!picker && selected){
      const rgba=/^rgba\((\s*\d+\s*,\s*\d+\s*,\s*\d+)\s*,\s*(0?\.\d+|[01])\s*\)$/i.exec(selected);
      const parsed=parseColorCode(rgba?'rgb('+rgba[1]+')':selected);
      if(!parsed){setMessage('请选择 HEX、rgb() 或 rgba() 颜色，或将光标停在插入位置。');return;}
      setHex(parsed);
      setAlpha(rgba?Math.round(Number(rgba[2])*100):100);
    }
    setMessage('');
    setPicker(!picker);
  }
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
      <button type="button" class="stn-btn" onClick={()=>dialog.current!.showModal()}>全屏编辑</button>
      {saved.css && <button type="button" class="stn-btn" onClick={()=>{
        saveExtra(id,saved.css,!saved.enabled);
        setMessage(saved.enabled?'已暂停':'已启用已保存的样式');
      }}>{saved.enabled?'暂停':'启用'}</button>}
      <button data-stn-intent="undo" type="button" class="stn-btn" disabled={!dirty} onClick={()=>{setDraft(saved.css);setMessage('')}}>撤销修改</button>
      <button data-stn-intent="save" type="button" class="stn-btn stn-btn-primary" disabled={!dirty} onClick={commit}>保存并应用</button>
    </div>
    <small role="status">{message}</small>
    <dialog data-stn-part="dialog" data-stn-frame="viewport" ref={dialog} class="stn-scope stm-css-full" aria-label="全屏编辑自定义 CSS" onClose={()=>setPicker(false)}>
      <header>
        <button type="button" class="stn-btn" onClick={()=>dialog.current!.close()}>返回</button>
        <button type="button" class="stn-btn" aria-expanded={picker} onClick={togglePicker}>取色</button>
        <button data-stn-intent="save" type="button" class="stn-btn stn-btn-primary" disabled={!dirty} onClick={commit}>保存并应用</button>
      </header>
      <small role="status">{message || name + ' · 选中色号后点取色，返回保留草稿'}</small>
      <textarea ref={editor} class="text_pole" value={draft} spellcheck={false} autoCapitalize="off"
        aria-label="全屏样式源码" onInput={e=>{setDraft(e.currentTarget.value);setMessage('');}} />
      {picker && <section>
        <ColorCodeField label="颜色" value={hex} onChange={setHex} />
        <label>不透明度 {alpha}% <input data-stn-part="range" type="range" min="0" max="100" value={alpha}
          onInput={e=>setAlpha(e.currentTarget.valueAsNumber)} /></label>
        <header><span style={{borderLeft:'24px solid '+color,paddingLeft:8}}>rgb({rgb})</span>
          <button type="button" class="stn-btn" onClick={()=>{
            const input=editor.current!;
            input.setRangeText(color,input.selectionStart,input.selectionEnd,'end');
            setDraft(input.value);setPicker(false);setMessage('已写入草稿');
          }}>写入色值</button></header>
      </section>}
    </dialog>
  </AppearanceFold>;
}
