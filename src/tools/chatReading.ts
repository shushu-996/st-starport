// A scroll event alone may come from streaming or the host opening a chat.
// Only extend a pause that began with user input. No DOM reads on scroll.
const quietMs = 200;
export function trackReading(chat: HTMLElement, now = () => performance.now()) {
  let until = 0;
  let revision = 0;
  const pause = () => {
    until = now() + quietMs;
    revision++;
  };
  const options = { passive: true, capture: true };
  chat.addEventListener('touchstart', pause, options);
  chat.addEventListener('touchmove', pause, options);
  chat.addEventListener('wheel', pause, options);
  chat.addEventListener('scroll', () => {
    if (now() < until) pause();
  }, { passive: true });
  return { busy: () => now() < until, revision: () => revision };
}

let reading: ReturnType<typeof trackReading> | undefined;
export function installChatReading(chat: HTMLElement) {
  reading ??= trackReading(chat);
}
export const readingChat = () => reading?.busy() ?? false;
export const readingRevision = () => reading?.revision() ?? 0;
