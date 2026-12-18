/// <reference types="vite/client" />
import { useEffect, useRef, useState } from 'preact/hooks';
import type { XingZhuanDraft } from '../../core/xingzhuan/cardModel';
import type { MvuDraft, SimulationResult } from '../../core/xingzhuan/mvu';
import { PackageCard, RepairField } from './XingZhuanPackage';
import { FrontendWorkbench } from './XingZhuanFrontend';
import MvuWorker from '../../core/xingzhuan/mvu.worker?worker&inline';
import { confirmText } from '../../st/st';
import { mutateActiveDraft, xzActiveDraft, xzTrialResult } from '../../tools/xingzhuan/engine';

const example: MvuDraft = {
  schema: 'const Schema = z.object({\n  角色: z.object({好感: z.number().int().min(0).max(100)}),\n  背包: z.array(z.string())\n});',
  initial: '角色:\n  好感: 0\n背包: []',
  rules: '变量更新规则:\n  角色:\n    好感:\n      type: number\n      check:\n        - 信守承诺时增加 1 点',
  patch: '[{"op":"delta","path":"/角色/好感","value":1}]',
};
const fields = {schema:'Zod 变量结构',initial:'初始变量 · YAML 或 JSON',rules:'更新规则 · YAML（可选）',patch:'更新指令 · JSONPatch 或旧版 MVU'};
const blank = {schema:'',initial:'',rules:'',patch:''};

function Tree({value}: {value: unknown}) {
  if (!value || typeof value !== 'object') return <span>{JSON.stringify(value)}</span>;
  const pairs=Object.entries(value);
  if (!pairs.length) return <span>{Array.isArray(value)?'[]':'{}'}</span>;
  return <div style={{paddingInlineStart:'12px',overflowWrap:'anywhere'}}>
    {pairs.map(([key,v])=>v && typeof v==='object'
      ? <details key={key} open><summary>{key}</summary><Tree value={v}/></details>
      : <div key={key}><b>{key}</b> · <Tree value={v}/></div>)}
  </div>;
}

export function MvuWorkbench({draft}:{draft:XingZhuanDraft}) {
  const input=draft.mvu ?? blank;
  const [result,setResult]=useState<SimulationResult>();
  const [round,setRound]=useState(0);
  const [error,setError]=useState('');
  const [busy,setBusy]=useState(false);
  const running=useRef<Worker | null>(null);
  const timer=useRef<number>();
  const trial=xzTrialResult.value;
  function release() {
    running.current?.terminate();
    running.current=null;
    clearTimeout(timer.current);
  }
  useEffect(()=>release,[]);
  function currentInput(trigger: HTMLElement) {
    const active = xzActiveDraft.peek();
    return trigger.isConnected && active?.draftId === draft.draftId && active.mvu === draft.mvu;
  }
  function update(change: Partial<MvuDraft>) {
    if ('initial' in change || 'schema' in change || 'rules' in change) {
      setRound(0);
      setResult(undefined);
    }
    setError('');
    mutateActiveDraft(prev=>({...prev,mvu:{...(prev.mvu ?? blank),...change}}));
  }
  function stop(message:string) {
    release();
    setBusy(false);
    setError(message);
  }
  const lastRounds=useRef(0);
  function run(rounds:number,repaired?:MvuDraft) {
    lastRounds.current=rounds;
    setError('');
    setBusy(true);
    try {
      const worker=running.current=new MvuWorker();
      timer.current=window.setTimeout(()=>stop('运行超过 10 秒，已停止，保留原值。'),10000);
      worker.onerror=e=>stop(e.message || '无法启动变量工作线程，请检查浏览器对 Worker 的支持。');
      worker.onmessage=({data}: MessageEvent<{result:SimulationResult;error?:string}>)=>{
        if(data.error) return stop(data.error);
        setResult(data.result);
        setRound(rounds ? round+rounds : 0);
        stop('');
      };
      worker.postMessage({input:repaired ?? input,current:rounds && !repaired ? result?.after : undefined,rounds});
    } catch(err) {
      stop(String(err));
    }
  }
  return <><details data-stn-part="card" class="stm-xz-card">
    <summary>MVU 变量工作台 · {result ? '第 '+round+' 轮' : '校验与试跑'}</summary>
    <p class="stm-xz-hint">四项输入随本卡草稿保存。运行值仅在当前面板保留，退出后清空。普通导出不含这些输入，需要时请用下方联合打包。</p>
    <p class="stm-xz-hint">支持常用声明式 Zod 和范围约束，跳过导入与注册回调。规则只核对路径和类型。每轮重放同一组指令，任一轮出错则整批回退。</p>
    <fieldset disabled={busy} style={{border:0,minWidth:0,padding:0,margin:0}}>
      <button type="button" data-stn-action="secondary" class="stm-xz-btn" onClick={async e => {
        const button = e.currentTarget;
        if (Object.values(input).some(Boolean) && !await confirmText('载入好感度示例？', '将替换当前四项输入。', '替换')) return;
        if (currentInput(button)) update(example);
      }}>载入示例</button>
      {(Object.keys(fields) as (keyof MvuDraft)[]).map(key=><div key={key} class="stm-xz-field">
        <label class="stm-xz-field-label" for={'xz-mvu-'+key}>{fields[key]}</label>
        {draft.worldbook.entries.length>0 && <select data-stn-part="field" class="stm-xz-input" aria-label={'从世界书读取'+fields[key]} value="" onChange={async e => {
          const select = e.currentTarget;
          const entry = draft.worldbook.entries.find(t => t.id === select.value);
          select.value = '';
          if (!entry || (input[key] && !await confirmText('替换这项输入？', '世界书原文保持不变。', '替换'))) return;
          if (currentInput(select)) update({[key]:entry.content});
        }}>
          <option value="">从本卡世界书读取…</option>
          {draft.worldbook.entries.map(t=><option key={t.id} value={t.id}>#{t.uid} {t.comment}</option>)}
        </select>}
        <textarea id={'xz-mvu-'+key} data-stn-part="field" class="stm-xz-textarea" style={{minHeight:'96px',fontFamily:'monospace'}}
          value={input[key]} placeholder={example[key]} spellcheck={false}
          onInput={e=>update({[key]:e.currentTarget.value})}/>
      </div>)}
      {trial && <button type="button" data-stn-action="secondary" class="stm-xz-btn" onClick={async e => {
        const button = e.currentTarget;
        if (input.patch && !await confirmText('替换更新指令？', '将填入上轮试跑回复。', '替换')) return;
        if (currentInput(button) && xzTrialResult.peek() === trial) update({patch:trial.replyText});
      }}>读取上轮试跑回复</button>}
      <div class="stm-xz-chips">
        <button type="button" data-stn-action="secondary" class="stm-xz-btn" onClick={()=>run(0)}>校验并重置</button>
        <button type="button" data-stn-action="primary" class="stm-xz-btn primary" onClick={()=>run(1)}>执行一轮</button>
        <button type="button" data-stn-action="secondary" class="stm-xz-btn" onClick={()=>run(100)}>连续 100 轮</button>
      </div>
    </fieldset>
    {busy && <button data-stn-intent="stop" type="button" data-stn-action="danger" class="stm-xz-btn" onClick={()=>stop('已停止，保留原值。')}>停止</button>}
    {error && <p role="alert" style={{color:'var(--xz-red)',overflowWrap:'anywhere'}}>{error}</p>}
    {!busy && ((error && !error.startsWith('已停止')) || result?.warnings.length) ? <RepairField issue={error || result!.warnings.join('；')} fields={{...input}}
      apply={(key,value)=>{
        const repaired={...input,[key]:value};
        update(repaired);
        run(lastRounds.current,repaired);
      }}/> : null}
    {result && <div style={{overflowWrap:'anywhere'}} aria-live="polite">
      {result.warnings.map(w=><p key={w}>规则提醒 · {w}</p>)}
      <b>当前变量 · 第 {round} 轮</b>
      <Tree value={result.after}/>
      <details open><summary>上次成功运行 · {result.changes.length} 处变化</summary>
        {result.changes.map(c=><div key={c}>{c}</div>)}
      </details>
    </div>}
  </details><FrontendWorkbench draft={draft} state={result?.after}/><PackageCard draft={draft}/></>;
}
