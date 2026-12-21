/// <reference types="vite/client" />
import { useEffect, useRef, useState } from 'preact/hooks';
import { RepairField } from './XingZhuanPackage';
import DOMPurify from 'dompurify';
import type { XingZhuanDraft } from '../../core/xingzhuan/cardModel';
import type { State } from '../../core/xingzhuan/mvu';
import type { PreviewOutput } from '../../core/xingzhuan/frontend';
import { confirmText } from '../../st/st';
import { mutateActiveDraft, xzActiveDraft, xzTrialResult } from '../../tools/xingzhuan/engine';

const samples = {
  status: '<style>.bar{padding:18px;background:#172b35;color:#eefafa;border-radius:14px} progress{width:100%;accent-color:#44bfa4}</style>\n<% const n=getvar("stat_data.角色.好感",{defaults:0}); %>\n<section class="bar">好感度 · <%= n %> / 100\n<progress value="<%= n %>" max="100"></progress>\n<%= n>=60 ? "亲近" : "相识" %></section>',
  message: '<style>article{padding:1em;border-left:4px solid #36978e;white-space:pre-wrap} @media(min-width:600px){article{padding:2em 3em}}</style>\n<article><%= getChatMessages(getCurrentMessageId())[0].message %></article>',
};
const empty:State={};
const initial = {status:'',message:'',text:''};

function documentFor(html:string) {
  const body=DOMPurify.sanitize(html,{
    USE_PROFILES:{html:true}, FORCE_BODY:true,
    FORBID_TAGS:['meta','link','base','form','iframe','object','embed','script'],
    FORBID_ATTR:['href','target','action','formaction','srcset','ping','autofocus'],
  });
  return '<!doctype html><html lang="zh-CN"><meta charset="utf-8">'+
    '<meta http-equiv="Content-Security-Policy" content="default-src \'none\'; style-src \'unsafe-inline\'; img-src data:; base-uri \'none\'; form-action \'none\'">'+
    '<style>body{margin:12px;font:16px/1.6 system-ui;overflow-wrap:anywhere;color:#243243;background:transparent}img{max-width:100%}</style><body>'+body+'</body></html>';
}

export function FrontendWorkbench({draft,state}:{draft:XingZhuanDraft; state?:State}) {
  const [mode,setMode]=useState<'status'|'message'>('status');
  const [width,setWidth]=useState(390);
  const [available,setAvailable]=useState(0);
  const [open,setOpen]=useState(false);
  const [output,show]=useState<PreviewOutput>();
  const container=useRef<HTMLDivElement>(null);
  const input=draft.frontend ?? initial;
  const template=input[mode];
  const trial=xzTrialResult.value;
  const update=(change:Partial<typeof initial>)=>mutateActiveDraft(prev=>({
    ...prev,frontend:{...(prev.frontend ?? initial),...change},
  }));
  async function replace(value: string) {
    if (template && !await confirmText('替换当前模板？', '来源条目不会改动。', '替换')) return;
    if (container.current?.isConnected && currentInput()) update({[mode]:value});
  }
  function currentInput() {
    const active = xzActiveDraft.peek();
    return active?.draftId === draft.draftId && active.frontend === draft.frontend;
  }
  useEffect(()=>{
    const observer=new ResizeObserver(([entry])=>setAvailable(entry.contentRect.width));
    observer.observe(container.current!);
    return ()=>observer.disconnect();
  },[]);
  useEffect(()=>{
    show(undefined);
    if(!open || !template.trim()) return;
    let worker: Worker | undefined;
    let cancelled=false;
    let timeout:number;
    function finish(result:PreviewOutput) {
      if(cancelled) return;
      clearTimeout(timeout);
      worker?.terminate();
      show(result);
    }
    const timer=window.setTimeout(async()=>{
      try {
        const {default:PreviewWorker}=await import('../../core/xingzhuan/frontend.worker?worker&inline');
        if(cancelled) return;
        worker=new PreviewWorker();
        timeout=window.setTimeout(()=>finish({html:'',missing:[],error:'预览超时，已停止。'}),6000);
        worker.onerror=e=>finish({html:'',missing:[],error:e.message || '浏览器未能启动预览线程'});
        worker.onmessage=e=>finish(e.data);
        worker.postMessage({template,state:state ?? empty,message:input.text});
      } catch(e) { finish({html:'',missing:[],error:String(e)}); }
    },260);
    return ()=>{cancelled=true;clearTimeout(timer);clearTimeout(timeout);worker?.terminate();};
  },[open,template,state,input.text]);
  const scale=Math.min(1,available/width);
  const height=width===390?580:600;
  return <details data-stn-part="card" class="stm-xz-card" onToggle={e=>setOpen(e.currentTarget.open)}>
    <summary>前端工作台 · 状态栏与消息预览</summary>
    <p class="stm-xz-hint">{state?'已连接本次 MVU 试跑值。':'请先在上方校验初值，当前变量为空。'}模板随草稿保存。支持同步 EJS、HTML 和 CSS，禁用页面脚本与外部资源。</p>
    <div class="stm-xz-chips">
      {(['status','message'] as const).map(key=><button type="button" data-stn-action="choice" class={'stm-xz-chip'+(mode===key?' is-active':'')} aria-pressed={key===mode} onClick={()=>setMode(key)}>{key==='status'?'状态栏':'消息前端'}</button>)}
      <button data-stn-action="secondary" class="stm-xz-btn" type="button" onClick={()=>replace(samples[mode])}>载入模板示例</button>
    </div>
    {!!(draft.regexScripts.length || draft.worldbook.entries.length) && <select data-stn-part="field" class="stm-xz-input" aria-label="读取模板" value="" onChange={e=>{
      const value=e.currentTarget.value;
      e.currentTarget.value='';
      if(!value) return;
      const i=Number(value.slice(1));
      replace(value[0]==='r'?draft.regexScripts[i].replaceString:draft.worldbook.entries[i].content);
    }}>
      <option value="">从本卡正则替换文本或世界书读取…</option>
      {draft.regexScripts.map((r,i)=><option value={'r'+i}>正则 · {r.scriptName}</option>)}
      {draft.worldbook.entries.map((t,i)=><option value={'w'+i}>世界书 · #{t.uid} {t.comment}</option>)}
    </select>}
    <textarea aria-label="前端模板" spellcheck={false} data-stn-part="field" class="stm-xz-textarea" style={{minHeight:'170px',fontFamily:'monospace'}} value={template}
      onInput={e=>update({[mode]:e.currentTarget.value})} placeholder={samples[mode]}/>
    <label class="stm-xz-field-label" for="xz-preview-text">模拟消息</label>
    <textarea id="xz-preview-text" data-stn-part="field" class="stm-xz-textarea" value={input.text} placeholder="可用 <%= message %> 输出本楼文本" onInput={e=>update({text:e.currentTarget.value})}/>
    {trial && <button type="button" data-stn-action="secondary" class="stm-xz-btn" onClick={async () => {
      if (input.text && input.text !== trial.replyText && !await confirmText('替换手写的模拟消息？', '将填入上轮试跑回复。', '替换')) return;
      if (container.current?.isConnected && currentInput() && xzTrialResult.peek() === trial) update({text:trial.replyText});
    }}>填入上轮回复</button>}
    <div class="stm-xz-chips">
      {[390,1024].map(n=><button type="button" data-stn-action="choice" class={'stm-xz-chip'+(width===n?' is-active':'')} aria-pressed={width===n} onClick={()=>setWidth(n)}>{n===390?'手机':'桌面'} · {n}px</button>)}
      <small>{Math.round(scale*100)}%</small>
    </div>
    {output?.missing.map(path=><div key={path} style={{color:'var(--xz-red)',overflowWrap:'anywhere'}}>缺失变量 · {path}</div>)}
    {output?.error && <div role="alert" style={{whiteSpace:'pre-wrap',overflowWrap:'anywhere',color:'var(--xz-red)'}}>{output.error}</div>}
    {output && (output.error || output.missing.length) ? <RepairField
      issue={output.error || '缺失变量：'+output.missing.join('、')} fields={{[mode]:template}}
      context={draft.mvu?.schema} apply={(_,value)=>update({[mode]:value})}/> : null}
    {template.trim() && !output && <p role="status">正在渲染…</p>}
    {/<script\b/i.test(template) && <p class="stm-xz-hint">模板含页面脚本，预览只展示静态部分和 EJS 结果。</p>}
    <div ref={container} style={{width:'100%',minWidth:0,overflow:'hidden'}}>
      {output && !output.error && <div style={{margin:'0 auto',width:width*scale,height:height*scale}}>
        <iframe title="星撰前端预览" sandbox="" referrerPolicy="no-referrer" srcDoc={documentFor(output.html)}
          style={{width,height,maxWidth:'none',border:0,transformOrigin:'top left',transform:'scale('+scale+')'}}/>
      </div>}
    </div>
  </details>;
}
