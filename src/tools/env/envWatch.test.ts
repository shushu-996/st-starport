import { expect, it, vi } from 'vitest';
import { envReport, installEnvWatch, scheduleRefreshEnv } from './env';

it('coalesces quick chat changes without letting settings events shorten the settling interval', () => {
  vi.useFakeTimers();
  const handlers: Record<string, () => void> = {};
  const context = {
    eventTypes: { CHAT_CHANGED: 'chat' },
    eventSource: { on: (key: string, cb: () => void) => { handlers[key] = cb; } },
    extensionSettings: {}, characters: [], chatMetadata: {},
  };
  vi.stubGlobal('window', { SillyTavern: { getContext: () => context } });
  try {
    installEnvWatch();
    handlers.chat();
    vi.advanceTimersByTime(350);
    handlers.chat();
    scheduleRefreshEnv();
    vi.advanceTimersByTime(599);
    expect(envReport.value).toBeNull();
    vi.advanceTimersByTime(1);
    expect(envReport.value).toBeTruthy();
    expect(vi.getTimerCount()).toBe(0);
  } finally {
    envReport.value = null;
    vi.useRealTimers();
    vi.unstubAllGlobals();
  }
});
