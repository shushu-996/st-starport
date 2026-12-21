import type { ComponentChildren, RefObject } from 'preact';
import { createPortal } from 'preact/compat';
import { useLayoutEffect, useRef } from 'preact/hooks';
import { useCardOverlay } from './pages/CardLocalNav';

/** 非原生弹层也把焦点放到返回或关闭按钮，退出时不滚动原列表。 */
export function useOverlayFocus(ref: RefObject<HTMLElement>) {
  useLayoutEffect(() => {
    const trigger = document.activeElement;
    const root = ref.current!;
    root.querySelector<HTMLButtonElement>('.stn-dialog-bar > button')!.focus({ preventScroll: true });
    return () => {
      if (trigger instanceof HTMLElement && trigger.isConnected) trigger.focus({ preventScroll: true });
    };
  }, [ref]);
}

/** 右栏只遮住本栏，独立弹层走浏览器顶层。抽屉自身的内边距也属于内容。 */
export function CardDialog({ title, className, drawer, viewport, busy, onClose, children }: {
  title: string;
  className: string;
  drawer?: boolean;
  viewport?: boolean;
  busy?: boolean;
  onClose: () => void;
  children: ComponentChildren;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  const { host, backdrop } = useCardOverlay(onClose, busy);
  useLayoutEffect(() => {
    const dialog = ref.current!;
    if (host) dialog.show();
    else dialog.showModal();
    return () => dialog.close();
  }, [host]);

  const node = (
    <dialog ref={ref} class={`stn-scope ${className}`} data-stn-part={drawer ? 'drawer' : 'dialog'} data-stn-frame={viewport ? 'viewport' : undefined} aria-label={title}
      onKeyDown={e => { if (e.key === 'Escape') e.stopPropagation(); }}
      onCancel={e => { e.preventDefault(); if (!busy) onClose(); }}
      onClick={e => {
        if (busy || e.target !== e.currentTarget) return;
        const box = e.currentTarget.getBoundingClientRect();
        if (e.clientX >= box.left && e.clientX <= box.right && e.clientY >= box.top && e.clientY <= box.bottom) return;
        onClose();
      }}>
      {children}
    </dialog>
  );
  return createPortal(host ? <div data-stn-part="overlay" ref={backdrop} class="stm-card-local-overlay"
    onClick={e => { if (!busy && e.currentTarget === e.target) onClose(); }}>{node}</div> : node, host ?? document.body);
}
