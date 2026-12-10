import type { RefObject } from 'preact';
import { useEffect, useLayoutEffect } from 'preact/hooks';

export function PickerBack({ label, onClick, buttonRef, disabled }: {
  label: string;
  onClick: () => void;
  buttonRef?: RefObject<HTMLButtonElement>;
  disabled?: boolean;
}) {
  return <button ref={buttonRef} type="button" class="stn-picker-back" aria-label={label} onClick={onClick} disabled={disabled}>
    <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"
      stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m15 18-6-6 6-6" /></svg>
  </button>;
}

/** Follow the keyboard for this sheet only, without updating the surrounding view or its inputs. */
export function usePickerViewport<T extends HTMLElement>(ref: RefObject<T>, enabled = true): void {
  useLayoutEffect(() => {
    const sheet = ref.current;
    const viewport = window.visualViewport;
    if (!enabled || !sheet || !viewport) return;
    let frame: number | undefined;
    let previousHeight: number | undefined;
    let previousTop: number | undefined;
    const sync = () => {
      frame = undefined;
      const height = viewport.height;
      const top = viewport.offsetTop;
      if (height > 0 && height !== previousHeight) {
        previousHeight = height;
        sheet.style.setProperty('--stn-picker-height', `${height}px`);
      }
      if (Number.isFinite(top) && top !== previousTop) {
        previousTop = top;
        sheet.style.setProperty('--stn-picker-top', `${top}px`);
      }
    };
    const queue = () => { frame ??= requestAnimationFrame(sync); };
    sync();
    viewport.addEventListener('resize', queue, { passive: true });
    viewport.addEventListener('scroll', queue, { passive: true });
    return () => {
      viewport.removeEventListener('resize', queue);
      viewport.removeEventListener('scroll', queue);
      if (frame !== undefined) cancelAnimationFrame(frame);
      sheet.style.removeProperty('--stn-picker-height');
      sheet.style.removeProperty('--stn-picker-top');
    };
  }, [enabled, ref]);
}

export function usePickerListKeyboard<T extends HTMLElement>(ref: RefObject<T>, enabled = true): void {
  useEffect(() => {
    const list = ref.current;
    const sheet = list?.closest('[role="dialog"]');
    if (!enabled || !list || !sheet) return;
    const dismiss = (event: TouchEvent) => {
      if (event.touches.length !== 1) return;
      const input = document.activeElement;
      if (input instanceof HTMLInputElement && (input.type === 'search' || input.type === 'text') && sheet.contains(input)) input.blur();
    };
    list.addEventListener('touchmove', dismiss, { passive: true });
    return () => list.removeEventListener('touchmove', dismiss);
  }, [enabled, ref]);
}
