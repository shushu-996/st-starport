import type { ComponentChildren } from 'preact';
import { createPortal } from 'preact/compat';
import { useLayoutEffect, useRef } from 'preact/hooks';
import { useCardOverlay } from '../pages/CardLocalNav';

/** 与本卡的选择页共用右栏宿主；只拦当前页的 Escape，关闭后焦点回到发起按钮。 */
export function DrawSheet({ title, onClose, children }: {
  title: string;
  onClose: () => void;
  children: ComponentChildren;
}) {
  const { host, backdrop } = useCardOverlay(onClose);
  const sheet = useRef<HTMLElement>(null);
  useLayoutEffect(() => {
    const panel = sheet.current;
    if (!panel) return;
    const returnTo = document.activeElement;
    // 触摸端不主动拉起键盘，先让人看见完整列表。
    const target = !window.matchMedia('(pointer: coarse)').matches && panel.querySelector<HTMLInputElement>('input[type=search]');
    (target || panel).focus({ preventScroll: true });
    return () => {
      if (returnTo instanceof HTMLElement && returnTo.isConnected) returnTo.focus({ preventScroll: true });
    };
  }, []);
  if (!host) return null;
  return createPortal(
    <div data-stn-part="overlay" ref={backdrop} class="stm-card-local-overlay" onClick={e => { if (e.target === e.currentTarget) onClose(); }}>
      <section data-stn-part="drawer" class="stm-current-sheet stm-draw-sheet" ref={sheet} role="dialog" aria-label={title} tabIndex={-1}
        onKeyDown={e => {
          if (e.key !== 'Tab') return;
          const elements = e.currentTarget.querySelectorAll<HTMLElement>('button:not([disabled]),input:not([disabled]),select:not([disabled])');
          const visible = Array.from(elements).filter(el => el.getClientRects().length);
          const last = visible[visible.length - 1];
          if (e.shiftKey && (e.target === visible[0] || e.target === e.currentTarget)) {
            e.preventDefault();
            last.focus();
          } else if (!e.shiftKey && e.target === last) {
            e.preventDefault();
            visible[0].focus();
          }
        }}>
        <header><b>{title}</b>
          <button data-stn-part="icon" type="button" class="stm-current-icon" aria-label="关闭" onClick={onClose}><i class="fa-solid fa-xmark" /></button>
        </header>
        {children}
      </section>
    </div>, host);
}
