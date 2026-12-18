import { render } from 'preact';
import { useEffect, useLayoutEffect, useRef, useState } from 'preact/hooks';
import { loadThemeDocument } from '../../look/themeCatalog';
import type { StTheme } from '../../look/look';
import { batchItemId, batchPreviewHosts, generateThemeThumbnails, thumbOwner, type ThumbnailProgress } from '../../tools/themePreviewThumb';
import { batchJournal } from '../../tools/themeBatchProgress';
import { previewStyle } from './ThemePreviewStyle';
import { themeModsMap } from '../../tools/studio/themeStudio';
import './ThemePreviewBatch.css';

interface Props {
  themes: readonly StTheme[];
  selected: boolean;
  close: () => void;
}

// This short-lived root survives closing the library or switching chats.
// Only one batch may run. Reopening it reveals the original scope.
let task: HTMLDivElement | undefined;
export function openPreviewBatch(themes: readonly StTheme[], selected: boolean) {
  if (task) {
    const chip=task.querySelector<HTMLButtonElement>('#stm-preview-progress');
    if (!chip || chip.dataset.finished!=='true') { chip?.click(); return; }
    render(null,task);
    task.remove();
  }
  const host=document.createElement('div');
  host.dataset.stnPart='notice';
  task=host;
  document.body.append(host);
  const close=()=>{
    if (host!==task) return;
    task=undefined;
    render(null,host);
    host.remove();
  };
  render(<ThemePreviewBatch themes={themes} selected={selected} close={close}/>,host);
}

function paletteFor(t: StTheme) {
  const sample = previewStyle(t, themeModsMap.peek()[t.name]?.palette);
  return sample.hasStyle ? sample.palette : undefined;
}

function ThemePreviewBatch({ themes: list, selected, close }: Props) {
  // Freeze the scope the user sees, including the account and allowed origins.
  const [{ themes, owner }] = useState(() => ({ themes: [...list], owner: thumbOwner() }));
  const [hosts, setHosts] = useState<string[]>();
  const dialog = useRef<HTMLDialogElement>(null);
  const active = useRef<AbortController | null>(null);
  const journal = useRef<ReturnType<typeof batchJournal>>();
  const retry = useRef<number[]>();
  const [phase, setPhase] = useState<'ready'|'running'|'stopping'|'done'|'stopped'|'error'>('ready');
  const [progress, update] = useState<ThumbnailProgress>({ total:0, done:0, generated:0, partial:0, failed:0, skipped:0 });
  const busy = phase === 'running' || phase === 'stopping';

  const [mini,minimize]=useState(false);
  const [dock,setDock]=useState({left:false,y:0.32});
  const drag=useRef<{id:number; x:number; y:number; offset:number; moved:boolean}>();
  const suppressClick=useRef(false);
  useLayoutEffect(() => {
    if (mini) return;
    const node = dialog.current!;
    node.showModal();
    return () => { if (node.open) node.close(); };
  }, [mini]);

  useLayoutEffect(() => {
    const retire=()=>close();
    const check=()=>{ if (owner!==thumbOwner()) close(); };
    const timer=window.setInterval(check,1500);
    window.addEventListener('pagehide',retire);
    return () => {
      window.clearInterval(timer);
      window.removeEventListener('pagehide',retire);
      active.current?.abort();
      active.current=null;
    };
  }, []);
  useEffect(()=>{
    if (!mini || busy) return;
    const timer=window.setTimeout(close,60000);
    return ()=>window.clearTimeout(timer);
  },[mini,busy]);

  useEffect(() => {
    // Resolve selected host documents before scanning CSS and authorizing preview asset hosts.
    const names = new Set<string>();
    const ids:string[]=[];
    let i = 0, disposed = false;
    async function scan() {
      try {
        if (disposed || owner !== thumbOwner()) return;
        if (themes[i]?._summary) {
          const docs = await Promise.all(themes.slice(i, i + 4).map(loadThemeDocument));
          if (disposed || owner !== thumbOwner()) return;
          for (const [j, doc] of docs.entries()) {
            if (!doc) throw Error('Theme unavailable');
            themes[i+j] = doc;
          }
        }
        const until = performance.now() + 8;
        while (i < themes.length && !themes[i]._summary) {
          const theme=themes[i++]!;
          for (const host of batchPreviewHosts([theme])) names.add(host);
          ids.push(batchItemId(theme));
          if (performance.now() >= until) break;
        }
        if (i < themes.length) timer = window.setTimeout(scan, 0);
        else {
          journal.current=batchJournal(owner,selected,ids);
          const saved=journal.current.restore(themes);
          if (saved && owner===thumbOwner()) {
            retry.current=saved.retry;
            update(saved.progress);
            setPhase('stopped');
          }
          setHosts([...names]);
        }
      } catch { if (!disposed) setPhase('error'); }
    }
    let timer = window.setTimeout(scan, 0);
    return () => { disposed = true; window.clearTimeout(timer); };
  }, [themes]);

  const dismiss = () => {
    if (active.current) {
      active.current.abort();
      setPhase('stopping');
    } else close();
  };

  async function start() {
    if (active.current || !themes.length || !hosts) return;
    if (!owner || owner !== thumbOwner()) { setPhase('error'); return; }
    if (phase==='done' && progress.problems?.length) {
      const prior=retry.current;
      retry.current=progress.problems.map(({index})=>prior?.[index]??index);
    }
    const items=retry.current?.map(index=>themes[index])??themes;
    const resume=phase==='stopped' ? progress : undefined;
    const controller = new AbortController();
    active.current = controller;
    setPhase('running');
    minimize(true);
    let count = resume?.done??0;
    try {
      await generateThemeThumbnails(items, paletteFor, controller.signal, next => {
        count = next.done;
        if (active.current === controller && owner===thumbOwner()) {
          journal.current?.save(next,retry.current);
          update(next);
        }
      }, hosts, {resume,retry:!!retry.current});
      if (active.current === controller) {
        setPhase(count === items.length ? 'done' : controller.signal.aborted ? 'stopped' : 'error');
      }
    } catch {
      if (active.current === controller) setPhase(controller.signal.aborted ? 'stopped' : 'error');
    } finally {
      if (active.current === controller) active.current = null;
    }
  }

  const title = {
    ready:selected ? '生成选中主题的预览图' : '批量生成预览图', running:'正在生成预览图', stopping:'正在停止…',
    done:progress.failed && !progress.generated && !progress.partial ? '未能生成预览图' : '处理完成',
    stopped:'已停止', error:'生成中断',
  }[phase];
  const { total, done, generated, partial, skipped, failed } = progress;
  if (mini) return (
    <button data-stn-part="notice-row" id="stm-preview-progress" type="button" data-finished={String(!busy)}
      data-edge={dock.left?'left':'right'} style={{top:`clamp(calc(48px + env(safe-area-inset-top)), ${dock.y*100}dvh, calc(100dvh - 108px - env(safe-area-inset-bottom)))`}}
      aria-label={busy ? `查看预览生成进度，已处理 ${done} / ${total}` : '查看预览生成结果'}
      title="点击查看，拖动贴边"
      onPointerDown={e=>{
        if (!e.isPrimary || e.button!==0) return;
        const button=e.currentTarget;
        suppressClick.current=false;
        drag.current={id:e.pointerId,x:e.clientX,y:e.clientY,offset:e.clientY-button.getBoundingClientRect().top,moved:false};
        button.setPointerCapture(e.pointerId);
      }}
      onPointerMove={e=>{
        const d=drag.current;
        if (!d || d.id!==e.pointerId) return;
        if (!d.moved && Math.hypot(e.clientX-d.x,e.clientY-d.y)<6) return;
        d.moved=true;
        const button=e.currentTarget;
        button.style.transform=`translateX(${e.clientX-d.x}px)`;
        setDock({left:dock.left,y:Math.max(0,Math.min(1,(e.clientY-d.offset)/window.innerHeight))});
      }}
      onPointerUp={e=>{
        const d=drag.current;
        if (!d || d.id!==e.pointerId) return;
        drag.current=undefined;
        e.currentTarget.style.transform='';
        suppressClick.current=d.moved;
        if (d.moved) setDock(prev=>({...prev,left:e.clientX<window.innerWidth/2}));
      }}
      onLostPointerCapture={e=>{
        if (drag.current?.id===e.pointerId) {drag.current=undefined; e.currentTarget.style.transform='';}
      }}
      onClick={e=>{
        if (e.detail && suppressClick.current) return;
        if (owner===thumbOwner()) minimize(false); else close();
      }}>
      <svg width="28" height="28" viewBox="0 0 32 32" aria-hidden="true">
        <circle cx="16" cy="16" r="13" opacity=".2"/>
        <circle cx="16" cy="16" r="13" pathLength="100" stroke-dasharray={`${100*done/(total||1)} 100`} transform="rotate(-90 16 16)"/>
      </svg>
      <span>{busy ? Math.floor(100*done/(total||1))+'%' : phase==='stopped' ? '停' : failed || partial || phase==='error' ? '!' : '✓'}</span>
    </button>
  );
  return (
    <dialog data-stn-part="dialog" data-stn-frame="viewport" ref={dialog} data-stn-theme-preview="batch" id="stm-preview-batch" data-running={busy ? "true" : "false"} aria-labelledby="stm-pb-title" aria-describedby="stm-pb-note"
      onCancel={e => { e.preventDefault(); if (busy) minimize(true); else dismiss(); }}>
      <div class="pb-title">
        <svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="4"/><circle cx="9" cy="9" r="1.5"/><path d="m4 18 5-5 3 3 4-5 5 6"/></svg>
        <strong id="stm-pb-title" aria-live="polite">{title}</strong>
      </div>
      {phase === 'ready' ? <>
        <p id="stm-pb-note">{themes.length
          ? `将检查${selected ? '选中的' : '全部'} ${themes.length} 套主题，用示例对话生成预览图。已有预览图会跳过，不覆盖手动上传的图片。`
          : '还没有可处理的第三方主题。'}</p>
        {selected && !!themes.length && (
          <details class="pb-hosts"><summary>查看所选主题（{themes.length} 套）</summary>
            <div data-stn-part="subsection" tabIndex={0}>{themes.map(t => <div key={t.name}>{t.name}</div>)}</div>
          </details>
        )}
        {!!themes.length && <>
          <p>预览图会自动保存。生成期间可以继续聊天，点浮窗查看进度或停止。刷新或关闭页面会中断生成。重新打开后可继续剩余任务。</p>
          <p>预览图跟正式效果会有差别，有些装饰可能无法加载。追求准确的效果一定要亲自换上主题看看。</p>
        </>}
      </> : <>
        <div class="pb-status">
          <progress value={done} max={total || 1} aria-label="已处理主题" />
          <span>{done} / {total}</span>
        </div>
        <p id="stm-pb-note">已保留 {generated + partial} 套 · 跳过 {skipped} 套 · 失败 {failed} 套</p>
        {busy && <p>收起后可继续聊天。停止后会保留已生成的预览图。</p>}
        {!busy && !!progress.synced && <p>酒馆已保存 {progress.synced} 张缩略图，本次新增 {progress.hdSaved??0} 张高清图。</p>}
        {!busy && !!progress.localOnly && <p>有 {progress.localOnly} 套未同步到酒馆，可再次批量生成补存。</p>}
        {!busy && !!progress.problems?.length && <p>缺少素材或生成失败的主题可单独重试。</p>}
        {phase === 'stopped' && <p>已保留上次进度，还有 {total - done} 套未处理。</p>}
        {phase === 'error' && <p>已停止处理，请重新打开主题库后再试。</p>}
        {!busy && !!progress.problems?.length &&
          <details class="pb-hosts"><summary>查看待重试的主题</summary>
            <div data-stn-part="subsection" tabIndex={0}>{progress.problems.map(({index,name})=><div key={index}>{name}</div>)}</div>
          </details>}
      </>}
      <div data-stn-part="tools" class="pb-actions">
        <button type="button" data-stn-action="tool" data-stn-intent={busy ? 'stop' : undefined} autoFocus disabled={phase === 'stopping'} onClick={dismiss}>
          {phase === 'ready' && themes.length ? '取消' : busy ? '停止生成' : '知道了'}
        </button>
        {busy && <button data-stn-action="tool" type="button" onClick={()=>minimize(true)}>收起</button>}
        {phase === 'stopped' && done<total && <button data-stn-action="primary" type="button" onClick={() => void start()}>继续剩余</button>}
        {phase === 'done' && !!progress.problems?.length && <button data-stn-intent="retry" type="button" onClick={() => void start()}>重试 {progress.problems.length} 套</button>}
        {phase === 'ready' && !!themes.length && <button data-stn-action="primary" type="button" disabled={!hosts} onClick={() => void start()}>{hosts ? '后台生成' : '准备中…'}</button>}
      </div>
    </dialog>);
}
