import { h } from 'preact';
import { useEffect, useRef } from 'preact/hooks';

const UNDO_MS = 15000;
const CONTAINER = 'stn-theme-undo-stack';

const SLOT = 'stn-theme-undo-slot';

/** A visible slot outside the workbench scroll, under the title and tabs. */
export function ThemeUndoHeaderSlot() {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const slot = ref.current;
    const stack = document.getElementById(CONTAINER);
    if (slot && stack && stack.parentElement === document.body) slot.append(stack);
    return () => {
      const current = document.getElementById(CONTAINER);
      if (current && current.parentElement === slot) document.body.append(current);
    };
  }, []);
  return h('div', { ref, class: SLOT });
}

function visibleHeaderSlot(): HTMLElement | null {
  // The slot itself is empty before the first notice. Check its surface
  // instead, so a hidden/docked panel can't steal the visible sheet's notice.
  const visible = (slots: NodeListOf<HTMLElement>) => [...slots].reverse().find((slot) => {
    const surface = slot.closest<HTMLElement>('.stn-sheet, .stn-panel');
    return !!surface?.getClientRects().length && getComputedStyle(surface).visibility === 'visible';
  });
  return visible(document.querySelectorAll<HTMLElement>(`.stn-sheet > .${SLOT}`))
    ?? visible(document.querySelectorAll<HTMLElement>(`.stn-panel > .${SLOT}`))
    ?? null;
}

function button(className: string, label: string): HTMLButtonElement {
  const el = document.createElement('button');
  el.type = 'button';
  el.className = className;
  el.textContent = label;
  return el;
}

/** A non-modal result: closing and undo have separate, keyboard-accessible targets. */
export function showThemeUndo(what: string, skipped: number, undo: () => Promise<void>): void {
  let stack = document.getElementById(CONTAINER);
  if (!stack) {
    stack = document.createElement('div');
    stack.dataset.stnPart = 'notice';
    stack.id = CONTAINER;
    (visibleHeaderSlot() ?? document.body).append(stack);
  }

  const row = document.createElement('div');
  row.dataset.stnPart = 'notice-row';
  row.className = 'stn-theme-undo-bar';
  row.style.setProperty('--undo-duration', `${UNDO_MS}ms`);
  const summary = `已删除 ${what}${skipped ? `，其余 ${skipped} 个未删除` : ''}`;
  const check = document.createElement('span');
  check.className = 'stn-theme-undo-check';
  check.setAttribute('aria-hidden', 'true');
  const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  svg.setAttribute('viewBox', '0 0 24 24');
  svg.setAttribute('fill', 'none');
  svg.setAttribute('stroke', 'currentColor');
  svg.setAttribute('stroke-width', '3');
  svg.setAttribute('stroke-linecap', 'round');
  svg.setAttribute('stroke-linejoin', 'round');
  const path = document.createElementNS(svg.namespaceURI, 'path');
  path.setAttribute('d', 'M20 6 9 17l-5-5');
  svg.append(path);
  check.append(svg);

  const message = button('stn-theme-undo-msg', summary);
  message.title = summary;
  message.setAttribute('aria-label', `${summary}。撤销删除`);
  const action = button('stn-theme-undo-action', '撤销');
  const close = button('stn-theme-undo-close', '×');
  close.setAttribute('aria-label', '关闭');
  const track = document.createElement('span');
  track.className = 'stn-theme-undo-track';
  track.setAttribute('aria-hidden', 'true');
  const fill = document.createElement('span');
  track.append(fill);
  const status = document.createElement('span');
  status.className = 'stn-theme-undo-status';
  status.setAttribute('role', 'status');
  row.append(check, message, action, close, track, status);
  stack.append(row);
  status.textContent = `${summary}。15 秒内可撤销。`;

  const deadline = Date.now() + UNDO_MS;
  let active = true;
  const dismiss = () => {
    if (!active) return;
    active = false;
    clearTimeout(timer);
    row.remove();
    if (stack && !stack.childElementCount) stack.remove();
  };
  const timer = setTimeout(dismiss, UNDO_MS);
  const onUndo = () => {
    if (!active) return;
    const valid = Date.now() < deadline;
    dismiss();
    if (valid) void undo();
  };
  message.addEventListener('click', onUndo);
  action.addEventListener('click', onUndo);
  close.addEventListener('click', dismiss);
  row.addEventListener('click', (event) => event.stopPropagation());
  row.addEventListener('pointerdown', (event) => event.stopPropagation());
}
