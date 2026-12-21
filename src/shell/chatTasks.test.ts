import { afterEach, expect, it, vi } from 'vitest';
import { canSwitchChat, watchChatTasks, type ChatTask } from '../st/st';
import { shellActive } from '../ui/views';
import { buildRecentChatsFromRaw, installRecentWatch, recentTask, setRecentVisible } from './recent';

afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
});

it('普通酒馆生成时不放行，托管单聊只允许切到单聊', async () => {
  vi.stubGlobal('window', {});
  vi.stubGlobal('document', { getElementById: () => ({}) });
  vi.stubGlobal('getComputedStyle', () => ({ display: 'block' }));
  await watchChatTasks(vi.fn());
  expect(canSwitchChat('single')).toBe(false);
  let state = 'managed';
  vi.stubGlobal('__ASTRA_HOST__', {
    hasCapability: (key: string) => key === 'chat-tasks',
    getChatTasks: async () => ({ switchState: () => state, subscribe: vi.fn() }),
  });
  await watchChatTasks(vi.fn());
  expect(canSwitchChat('single')).toBe(true);
  expect(canSwitchChat('group')).toBe(false);
  for (state of ['editing', 'saving', 'busy']) expect(canSwitchChat('single')).toBe(false);
  state = 'idle';
  expect(canSwitchChat('group')).toBe(true);
});

it('同名存档按角色隔离，完成后刷新预览，已读不重复请求', async () => {
  vi.useFakeTimers();
  const characters = [{ avatar: 'a.png' }, { avatar: 'b.png' }];
  const context = { characters, eventTypes: {}, getRequestHeaders: () => ({}) };
  vi.stubGlobal('window', { SillyTavern: { getContext: () => context } });
  const fetch = vi.fn(async () => Response.json([]));
  vi.stubGlobal('fetch', fetch);
  let publish!: (tasks: ChatTask[]) => void;
  vi.stubGlobal('__ASTRA_HOST__', {
    hasCapability: () => true,
    getChatTasks: async () => ({ subscribe: (fn: typeof publish) => { publish = fn; } }),
  });
  shellActive.value = true;
  installRecentWatch();
  setRecentVisible(true);
  await Promise.resolve();
  const [a, b] = buildRecentChatsFromRaw(characters.map(c => ({ ...c, file_name: 'save.jsonl' })), { characters, pins: {} });
  const task: ChatTask = { id: 'one', avatar: a.avatar, chatId: a.chatId, state: 'running', unread: false };
  publish([task]);
  expect(recentTask(a)).toEqual(task);
  expect(recentTask(b)).toBeUndefined();
  expect(recentTask({ ...a, group: 'group' })).toBeUndefined();
  await vi.advanceTimersByTimeAsync(150);
  publish([{ ...task, state: 'completed', unread: true }]);
  await vi.advanceTimersByTimeAsync(150);
  expect(recentTask(a)?.unread).toBe(true);
  publish([{ ...task, state: 'completed' }]);
  await vi.advanceTimersByTimeAsync(150);
  expect(fetch).toHaveBeenCalledTimes(2);
  setRecentVisible(false);
  publish([{ ...task, state: 'failed' }]);
  await vi.advanceTimersByTimeAsync(150);
  expect(fetch).toHaveBeenCalledTimes(2);
  shellActive.value = false;
  publish([]);
  await vi.advanceTimersByTimeAsync(300);
  expect(fetch).toHaveBeenCalledTimes(2);
});
