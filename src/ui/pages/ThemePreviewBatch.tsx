import { createPortal } from 'preact/compat';
import { useEffect, useLayoutEffect, useRef, useState } from 'preact/hooks';
import type { StTheme } from '../../look/look';
import { batchPreviewHosts, generateThemeThumbnails, thumbOwner, type ThumbnailProgress } from '../../tools/themePreviewThumb';
import type { PreviewPalette } from './ThemePreviewStyle';
import './ThemePreviewBatch.css';

interface Props {
  themes: readonly StTheme[];
  paletteFor: (theme: StTheme) => PreviewPalette | undefined;
  close: () => void;
}

export function ThemePreviewBatch({ themes: list, paletteFor, close }: Props) {
  // Freeze the scope the user sees, including the account and allowed origins.
  const [{ themes, owner }] = useState(() => ({ themes: [...list], owner: thumbOwner() }));
  const [hosts, setHosts] = useState<string[]>();
  const dialog = useRef<HTMLDialogElement>(null);
  const active = useRef<AbortController | null>(null);
  const [phase, setPhase] = useState<'ready'|'running'|'stopping'|'done'|'stopped'|'error'>('ready');
  const [progress, update] = useState<ThumbnailProgress>({ total:0, done:0, generated:0, partial:0, failed:0, skipped:0 });
  const image = useRef<HTMLImageElement>(null);
  const latest = progress.latest;
  useLayoutEffect(() => {
    if (!latest || !image.current) return;
    const src = URL.createObjectURL(latest.image);
    image.current.src = src;
    return () => URL.revokeObjectURL(src);
  }, [latest?.image]);

  const busy = phase === 'running' || phase === 'stopping';

  useLayoutEffect(() => {
    const node = dialog.current!;
    node.showModal();
    return () => {
      const controller = active.current;
      active.current = null;
      controller?.abort();
      if (node.open) node.close();
    };
  }, []);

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
    ready:'批量生成预览图', running:'正在生成预览图', stopping:'正在停止…',
    done:progress.failed && !progress.generated && !progress.partial ? '未能生成预览图' : '处理完成',
    stopped:'已停止', error:'生成中断',
  }[phase];
  const { total, done, generated, partial, skipped, failed } = progress;
  return createPortal(
    <dialog ref={dialog} data-stn-theme-preview="batch" id="stm-preview-batch" aria-labelledby="stm-pb-title" aria-describedby="stm-pb-note"
      onCancel={e => { e.preventDefault(); dismiss(); }}>
      <div class="pb-title">
        <svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="4"/><circle cx="9" cy="9" r="1.5"/><path d="m4 18 5-5 3 3 4-5 5 6"/></svg>
        <strong id="stm-pb-title" aria-live="polite">{title}</strong>
      </div>
      {phase === 'ready' ? <>
        <p id="stm-pb-note">{themes.length
          ? `将检查全部 ${themes.length} 套主题，用示例对话生成预览图。不读取真实聊天，不切换主题，也不覆盖上传的图片。`
          : '还没有可处理的第三方主题。'}</p>
        {!!themes.length && <>
          {!hosts ? <p role="status">正在检查主题素材…</p> : !!hosts.length &&
            <div class="pb-hosts">将联网加载以下网站的图片和字体：
              <div tabIndex={0} aria-label="素材来源">{hosts.join('、')}</div>
            </div>}
          <p>新图和本机已有的预览图会存到当前酒馆。主题多时可能要等一会儿，可随时停止。</p>
        </>}
      </> : <>
        {latest && <div class="pb-latest">
          <img ref={image} width="60" height="144" alt="最新生成的预览图" />
          <div>刚刚生成<strong>{latest.name}</strong></div>
        </div>}
        <div class="pb-status">
          <progress value={done} max={total || 1} aria-label="已处理主题" />
          <span>{done} / {total}</span>
        </div>
        <p id="stm-pb-note">已保留 {generated + partial} 套 · 跳过 {skipped} 套 · 失败 {failed} 套</p>
        {!!progress.synced && <p>已存到当前酒馆 {progress.synced} 套（含本机已有的图）。</p>}
        {!!progress.localOnly && <p>有 {progress.localOnly} 套未同步到酒馆，可再次批量生成补存。</p>}
        {!!partial && <p>其中 {partial} 套缺少部分素材。</p>}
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
        {phase === 'done' && !!progress.problems?.length && <button type="button" onClick={() => void start()}>{hosts?.length ? '联网重试' : '重试'} {progress.problems.length} 套</button>}
        {phase === 'ready' && !!themes.length && <button type="button" disabled={!hosts} onClick={() => void start()}>{hosts?.length ? '联网生成' : '开始生成'}</button>}
      </div>
    </dialog>, document.body);
}
