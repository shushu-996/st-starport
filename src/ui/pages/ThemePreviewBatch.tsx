import { render } from 'preact';
import { useEffect, useLayoutEffect, useRef, useState } from 'preact/hooks';
import type { StTheme } from '../../look/look';
import { batchPreviewHosts, generateThemeThumbnails, thumbOwner, type ThumbnailProgress } from '../../tools/themePreviewThumb';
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
  const [phase, setPhase] = useState<'ready'|'running'|'stopping'|'done'|'stopped'|'error'>('ready');
  const [progress, update] = useState<ThumbnailProgress>({ total:0, done:0, generated:0, partial:0, failed:0, skipped:0 });
  const busy = phase === 'running' || phase === 'stopping';

  const [mini,minimize]=useState(false);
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
    // This is local CSS inspection, not a request. Yield between large files.
    const names = new Set<string>();
    let i = 0;
    function scan() {
      try {
        const until = performance.now() + 8;
        while (i < themes.length) {
          for (const host of batchPreviewHosts([themes[i++]!])) names.add(host);
          if (performance.now() >= until) break;
        }
        if (i < themes.length) timer = window.setTimeout(scan, 0);
        else setHosts([...names]);
      } catch { setPhase('error'); }
    }
    let timer = window.setTimeout(scan, 0);
    return () => window.clearTimeout(timer);
  }, [themes]);

  const dismiss = () => {
    if (active.current) {
      active.current.abort();
      setPhase('stopping');
    } else close();
  };

  const scope = useRef(themes);
  async function start() {
    if (active.current || !themes.length || !hosts) return;
    if (!owner || owner !== thumbOwner()) { setPhase('error'); return; }
    const items = phase === 'done' && progress.problems?.length
      ? progress.problems.map(({index}) => scope.current[index]) : themes;
    scope.current = items;
    const controller = new AbortController();
    active.current = controller;
    setPhase('running');
    minimize(true);
    let count = 0;
    try {
      await generateThemeThumbnails(items, paletteFor, controller.signal, next => {
        count = next.done;
        if (active.current === controller) update(next);
      }, hosts);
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
    <button id="stm-preview-progress" type="button" data-finished={String(!busy)}
      aria-label={busy ? `查看预览生成进度，已处理 ${done} / ${total}` : '查看预览生成结果'}
      onClick={()=>owner===thumbOwner() ? minimize(false) : close()}>
      <span>{busy ? '预览' : phase==='stopped' ? '已停止' : failed || partial || phase==='error' ? '查看结果' : '已完成'}</span>
      <span>{done}/{total}</span>
      <i aria-hidden="true" style={{width:100*done/(total||1)+'%'}}/>
    </button>
  );
  return (
    <dialog ref={dialog} data-stn-theme-preview="batch" id="stm-preview-batch" data-running={busy ? "true" : "false"} aria-labelledby="stm-pb-title" aria-describedby="stm-pb-note"
      onCancel={e => { e.preventDefault(); if (busy) minimize(true); else dismiss(); }}>
      <div class="pb-title">
        <svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="4"/><circle cx="9" cy="9" r="1.5"/><path d="m4 18 5-5 3 3 4-5 5 6"/></svg>
        <strong id="stm-pb-title" aria-live="polite">{title}</strong>
      </div>
      {phase === 'ready' ? <>
        <p id="stm-pb-note">{themes.length
          ? `将检查${selected ? '选中的' : '全部'} ${themes.length} 套主题，用示例对话生成预览图。不读取真实聊天，不切换主题，也不覆盖上传的图片。`
          : '还没有可处理的第三方主题。'}</p>
        {selected && !!themes.length && (
          <details class="pb-hosts"><summary>查看所选主题（{themes.length} 套）</summary>
            <div tabIndex={0}>{themes.map(t => <div key={t.name}>{t.name}</div>)}</div>
          </details>
        )}
        {!!themes.length && <>
          {!hosts ? <p role="status">正在检查主题素材…</p> : !!hosts.length &&
            <div class="pb-hosts">将联网加载以下网站的图片和字体：
              <div tabIndex={0} aria-label="素材来源">{hosts.join('、')}</div>
            </div>}
          <p>新生成的缩略图和高清图会自动存到当前酒馆。生成期间可以继续聊天，点浮窗查看进度或停止。刷新或关闭页面会中断生成。</p>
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
        {!busy && !!partial && <p>其中 {partial} 套仍缺少素材，可展开查看原因。</p>}
        {phase === 'stopped' && <p>已保留生成的预览图，还有 {total - done} 套未处理。</p>}
        {phase === 'error' && <p>已停止处理，请重新打开主题库后再试。</p>}
        {!busy && !!progress.problems?.length &&
          <details class="pb-hosts"><summary>查看未完成的主题和原因</summary>
            <div tabIndex={0}>{progress.problems.map(({index,name,reason})=><div key={index}>{name}：{reason}</div>)}</div>
          </details>}
      </>}
      <div class="pb-actions">
        <button type="button" autoFocus disabled={phase === 'stopping'} onClick={dismiss}>
          {phase === 'ready' && themes.length ? '取消' : busy ? '停止生成' : '知道了'}
        </button>
        {busy && <button type="button" onClick={()=>minimize(true)}>收起</button>}
        {phase === 'done' && !!progress.problems?.length && <button type="button" onClick={() => void start()}>{hosts?.length ? '联网重试' : '重试'} {progress.problems.length} 套</button>}
        {phase === 'ready' && !!themes.length && <button type="button" disabled={!hosts} onClick={() => void start()}>{hosts?.length ? '联网后台生成' : '后台生成'}</button>}
      </div>
    </dialog>);
}
