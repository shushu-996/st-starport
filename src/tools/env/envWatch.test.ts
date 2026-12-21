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

it('skips hidden scans and opens with a fresh report without cancelling a settling chat', async () => {
  const { onEnvVisibility } = await import('./env');
  vi.useFakeTimers();
  const handlers: Record<string, () => void> = {};
  let open = false;
  let reads = 0;
  const context = {
    eventTypes: { CHAT_CHANGED: 'chat', SETTINGS_UPDATED: 'settings' },
    eventSource: { on: (key: string, cb: () => void) => { handlers[key] = cb; } },
    extensionSettings: { get regex() { reads++; return []; } }, characters: [], chatMetadata: {},
  };
  vi.stubGlobal('window', { SillyTavern: { getContext: () => context } });
  try {
    installEnvWatch(() => open);
    handlers.chat();
    handlers.settings();
    vi.advanceTimersByTime(800);
    expect(reads).toBe(0);
    open = true;
    onEnvVisibility(true);
    expect(reads).toBe(1);
    handlers.chat();
    handlers.settings();
    vi.advanceTimersByTime(600);
    expect(reads).toBe(2);
    handlers.settings();
    open = false;
    onEnvVisibility(false);
    vi.advanceTimersByTime(120);
    expect(reads).toBe(2);
    expect(envReport.peek()).toBeNull();
  } finally {
    installEnvWatch();
    onEnvVisibility(false);
    vi.useRealTimers();
    vi.unstubAllGlobals();
  }
});
