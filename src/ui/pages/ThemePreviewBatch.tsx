import { createPortal } from 'preact/compat';
import { useLayoutEffect, useRef, useState } from 'preact/hooks';
import type { StTheme } from '../../look/look';
import { generateThemeThumbnails, type ThumbnailProgress } from '../../tools/themePreviewThumb';
import type { PreviewPalette } from './ThemePreviewStyle';
import './ThemePreviewBatch.css';

interface Props {
  themes: readonly StTheme[];
  paletteFor: (theme: StTheme) => PreviewPalette | undefined;
  close: () => void;
}

export function ThemePreviewBatch({ themes, paletteFor, close }: Props) {
  const dialog = useRef<HTMLDialogElement>(null);
  const active = useRef<AbortController | null>(null);
  const [phase, setPhase] = useState<'ready'|'running'|'stopping'|'done'|'stopped'|'error'>('ready');
  const [progress, update] = useState<ThumbnailProgress>({ total:0, done:0, generated:0, failed:0, skipped:0 });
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

  const dismiss = () => {
    if (active.current) {
      active.current.abort();
      setPhase('stopping');
    } else close();
  };

  async function start() {
    if (active.current || !themes.length) return;
    const controller = new AbortController();
    active.current = controller;
    setPhase('running');
    let count = 0;
    try {
      await generateThemeThumbnails(themes, paletteFor, controller.signal, next => {
        count = next.done;
        if (active.current === controller) update(next);
      });
      if (active.current === controller) {
        setPhase(count === themes.length ? 'done' : controller.signal.aborted ? 'stopped' : 'error');
      }
    } catch {
      if (active.current === controller) setPhase(controller.signal.aborted ? 'stopped' : 'error');
    } finally {
      if (active.current === controller) active.current = null;
    }
  }

  const title = {
    ready:'批量生成样式示意图', running:'正在生成样式示意图', stopping:'正在停止…',
    done:progress.failed === progress.total ? '未能生成样式示意图' : '处理完成',
    stopped:'已停止', error:'生成中断',
  }[phase];
  const { total, done, generated, skipped, failed } = progress;
  return createPortal(
    <dialog ref={dialog} data-stn-theme-preview="batch" id="stm-preview-batch" aria-labelledby="stm-pb-title" aria-describedby="stm-pb-note"
      onCancel={e => { e.preventDefault(); dismiss(); }}>
      <div class="pb-title">
        <svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="4"/><circle cx="9" cy="9" r="1.5"/><path d="m4 18 5-5 3 3 4-5 5 6"/></svg>
        <strong id="stm-pb-title" aria-live="polite">{title}</strong>
      </div>
      {phase === 'ready' ? <>
        <p id="stm-pb-note">{themes.length
          ? '示意图只展示部分样式，不是实际截图。不会覆盖上传的图片，也不会切换主题。'
          : '还没有可处理的第三方主题。'}</p>
        {!!themes.length && <p>主题较多时可能需要一会儿，可随时停止。</p>}
      </> : <>
        <div class="pb-status">
          <progress value={done} max={total || 1} aria-label="已处理主题" />
          <span>{done} / {total}</span>
        </div>
        <p id="stm-pb-note">样式示意图 {generated} 张 · 跳过 {skipped} 套 · 失败 {failed} 套</p>
        {phase === 'stopped' && <p>已保留生成的示意图，还有 {total - done} 套未处理。</p>}
        {phase === 'error' && <p>请核对当前账号后再试。已生成的示意图会保留。</p>}
        {phase === 'done' && !!failed && <p>部分示意图未能保存，请检查浏览器存储后重试。</p>}
      </>}
      <div class="pb-actions">
        <button type="button" autoFocus disabled={phase === 'stopping'} onClick={dismiss}>
          {phase === 'ready' && themes.length ? '取消' : busy ? '停止生成' : '知道了'}
        </button>
        {phase === 'ready' && !!themes.length && <button type="button" onClick={() => void start()}>开始生成</button>}
      </div>
    </dialog>, document.body);
}
