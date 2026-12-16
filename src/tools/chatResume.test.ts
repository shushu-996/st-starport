import { afterEach, expect, it, vi } from 'vitest';
import { installChatResume } from './chatResume';

function setup(gap = 0, mobile = true) {
  vi.useFakeTimers();
  const doc = Object.assign(new EventTarget(), { hidden: false });
  const win = Object.assign(new EventTarget(), {
    setTimeout, clearTimeout, cancelAnimationFrame: clearTimeout,
    requestAnimationFrame: (cb: () => void) => setTimeout(cb, 16),
  });
  vi.stubGlobal('document', doc);
  vi.stubGlobal('window', win);
  const chat = {
    clientHeight: 640, scrollHeight: 12000, scrollTop: 11360 - gap,
    isConnected: true, querySelector: () => ({}),
    scrollTo: vi.fn(({top}) => { chat.scrollTop = top; }),
  };
  let key = 'chat1';
  installChatResume(chat as unknown as HTMLElement, () => key, () => mobile);
  const visibility = (hidden: boolean) => {
    doc.hidden = hidden;
    doc.dispatchEvent(new Event('visibilitychange'));
  };
  visibility(true);
  chat.scrollTop = 150;
  win.dispatchEvent(new Event('pagehide'));
  visibility(false);
  win.dispatchEvent(new Event('pageshow'));
  return { chat, doc, visibility, switchChat: () => { key = 'chat2'; } };
}

afterEach(() => { vi.useRealTimers(); vi.unstubAllGlobals(); });

it('returns to the bottom after mobile foreground layout, then stops', () => {
  const { chat } = setup(1);
  vi.advanceTimersByTime(17);
  expect(chat.scrollTop).toBe(11360);
  chat.scrollHeight += 6000;
  vi.advanceTimersByTime(300);
  expect(chat.scrollTop).toBe(17360);
  vi.runAllTimers();
  expect(chat.scrollTo).toHaveBeenCalledTimes(2);
  expect(vi.getTimerCount()).toBe(0);
});

it.each(['pointerdown','touchstart','wheel','keydown'])('yields to %s immediately', event => {
  const { chat, doc } = setup();
  vi.advanceTimersByTime(40);
  doc.dispatchEvent(new Event(event));
  chat.scrollTop = 50;
  vi.runAllTimers();
  expect(chat.scrollTop).toBe(50);
});

it.each(['history', 'desktop', 'switch', 'detached', 'hidden'])('leaves %s alone', reason => {
  const { chat, switchChat, visibility } = setup(reason === 'history' ? 600 : 0, reason !== 'desktop');
  if (reason === 'switch') switchChat();
  if (reason === 'detached') chat.isConnected = false;
  if (reason === 'hidden') visibility(true);
  vi.runAllTimers();
  expect(chat.scrollTo).not.toHaveBeenCalled();
});
