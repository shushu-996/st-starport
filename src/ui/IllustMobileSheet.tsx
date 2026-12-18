import { useCardOverlay } from './pages/CardLocalNav';
import type { ComponentChildren } from 'preact';
import { createPortal } from 'preact/compat';
import { useLayoutEffect, useRef } from 'preact/hooks';
import './illustMobileSheet.css';

/** 手机星绘用独立底抽屉。原生 top layer 避开三栏的遮挡；嵌套面板只关闭最上层。 */
export function IllustMobileSheet({ title, children, footer, actions, full, busy, className = '', onClose }: {
  title: string;
  children: ComponentChildren;
  footer?: ComponentChildren;
  actions?: ComponentChildren;
  full?: boolean;
  busy?: boolean;
  className?: string;
  onClose: () => void;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  const { host, backdrop } = useCardOverlay(onClose, busy);
  useLayoutEffect(() => {
    const dialog = ref.current;
    if (host) dialog?.show();
    else dialog?.showModal();
    return () => dialog?.close();
  }, [host]);
  const node = (
    <dialog data-stn-part="drawer" data-stn-frame={full ? 'viewport' : undefined} ref={ref} class={`stn-scope sp-im-sheet ${full ? 'is-full' : ''} ${className}`} aria-label={title}
      onKeyDown={e => { if (e.key === 'Escape') e.stopPropagation(); }}
      onCancel={e => { e.preventDefault(); if (!busy) onClose(); }}
      onClick={e => {
        if (busy || e.target !== e.currentTarget) return;
        const box = e.currentTarget.getBoundingClientRect();
        if (e.clientY < box.top || e.clientY > box.bottom || e.clientX < box.left || e.clientX > box.right) onClose();
      }}>
      <header class="sp-im-hd">
        <strong>{title}</strong>
        {actions}
        <button data-stn-part="icon" class="sp-im-btn icon" type="button" aria-label="关闭" disabled={busy} onClick={onClose}>✕</button>
      </header>
      <div class="sp-im-body">{children}</div>
      {footer && <footer class="sp-im-ft">{footer}</footer>}
    </dialog>
  );
  return createPortal(host ? <div data-stn-part="overlay" ref={backdrop} class="stm-card-local-overlay"
    onClick={e => { if (!busy && e.currentTarget === e.target) onClose(); }}>{node}</div> : node, host ?? document.body);
}

/** 在原生抽屉上方确认，避免宿主用非 top-layer 弹窗时删除确认落到遮罩下。 */
export function IllustSheetConfirm({ title, message, label = '删除', onConfirm, onClose }: {
  title: string; message: string; label?: string; onConfirm: () => void; onClose: () => void;
}) {
  return <IllustMobileSheet title={title} onClose={onClose}
    footer={<>
      <button type="button" data-stn-action="secondary" class="sp-im-btn" onClick={onClose}>取消</button>
      <button type="button" data-stn-action="danger" class="sp-im-btn danger" onClick={onConfirm}>{label}</button>
    </>}>
    <div data-stn-part="card" class="sp-im-card" style={{overflowWrap:'anywhere'}}>{message}</div>
  </IllustMobileSheet>;
}
