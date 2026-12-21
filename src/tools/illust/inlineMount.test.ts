import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { defaultBonusSettings, defaultIllustConfig } from '../../core/illust';
import { settings } from '../../st/st';

// 走实际宿主事件绑定和目标校验，只截断付费的生成调用。
const generate = vi.hoisted(() => vi.fn(async () => null));
const track = vi.hoisted(() => vi.fn(async () => undefined));
vi.mock('./engine', async importOriginal => ({
  ...await importOriginal<typeof import('./engine')>(),
  generateIllustrationForMessage: generate,
  trackReplyOutfits: track,
}));

type Handler = (...args: unknown[]) => void;
const story = '白鸽飞过潮湿的街道。松林在细雨里静静地摇晃。';
const reply = (mes = story, is_user = false) => ({ mes, is_user, swipe_id: 0, extra: {} });
const events = new Map<string, Handler[]>();
const emit = (name: string, ...args: unknown[]) => events.get(name)?.forEach(fn => fn(...args));
const room = {
  chat: [reply('继续', true)], chatId: 'sample::room', chatMetadata: {}, extensionSettings: {},
  streamingProcessor: null as null | { isFinished: boolean },
  eventTypes: new Proxy({}, { get: (_, key) => key }),
  eventSource: { on: (key: string, handler: Handler) => events.set(key, [...(events.get(key) ?? []), handler]) },
};
let busy = false;
const tick = (ms: number) => vi.advanceTimersByTimeAsync(ms);
const start = () => {
  emit('GENERATION_STARTED', 'normal', {}, false);
  room.chat.push(reply());
  emit('MESSAGE_RECEIVED', 1, 'normal');
  emit('CHARACTER_MESSAGE_RENDERED', 1, 'normal');
  emit('GENERATION_ENDED', 2);
};

beforeEach(async () => {
  vi.useFakeTimers();
  vi.resetModules();
  events.clear();
  generate.mockClear();
  track.mockClear();
  room.chat = [reply('继续', true)];
  room.chatId = 'sample::room';
  room.extensionSettings = {};
  room.streamingProcessor = null;
  busy = false;
  vi.stubGlobal('document', { addEventListener: vi.fn(), querySelectorAll: () => [], getElementById: () => busy ? {} : null });
  vi.stubGlobal('getComputedStyle', () => ({ display: 'block' }));
  vi.stubGlobal('window', { location: { origin: 'https://example.invalid' }, addEventListener: vi.fn(), SillyTavern: { getContext: () => room } });
  settings().illust = { ...defaultIllustConfig(), enabled: true, autoGenerate: true, autoGeneratePaused: false,
    bonus: { ...defaultBonusSettings(), triggerMode: 'off' } };
  const { installIllustChatIntegration } = await import('./inlineMount');
  installIllustChatIntegration();
}, 15000);
afterEach(() => {
  vi.clearAllTimers();
  vi.useRealTimers();
  vi.unstubAllGlobals();
});

describe('宿主自动配图入口', () => {
  it('只接手宿主确认的离线尾楼，重复通知和切档后的迟到通知不再绘图', async () => {
    const offline = { ...reply(), extra: { astraOffline: true, astraGeneration: 'job' } };
    room.chat.push(offline);
    emit('astra_offline_reply', { ...offline });
    await tick(300);
    expect(generate).not.toHaveBeenCalled();
    emit('astra_offline_reply', offline);
    emit('astra_offline_reply', offline);
    await tick(300);
    emit('astra_offline_reply', offline);
    await tick(300);
    expect(generate).toHaveBeenCalledExactlyOnceWith(1, { isAutoTrigger:true });
  });
  it('离线回复遵循暂停设置，改过的正文不会启动已预约的配图', async () => {
    const offline = { ...reply(), extra: { astraOffline: true } };
    room.chat.push(offline);
    settings().illust!.autoGeneratePaused = true;
    emit('astra_offline_reply', offline);
    await tick(300);
    settings().illust!.autoGeneratePaused = false;
    emit('astra_offline_reply', offline);
    offline.mes = '修改后';
    await tick(300);
    expect(generate).not.toHaveBeenCalled();
  });
  it('独立穿搭只分析一次，不启动绘图', async () => {
    Object.assign(settings().illust!, {autoGenerate:false,trackOutfits:true});
    start();
    await tick(300);
    expect(track).toHaveBeenCalledTimes(1);
    expect(generate).not.toHaveBeenCalled();
  });
  it('多个完成通知只触发一次；删末条后同号的新消息仍能生成', async () => {
    start();
    await tick(265);
    emit('MESSAGE_RECEIVED', 1);
    await tick(265);
    expect(track).not.toHaveBeenCalled();
    expect(generate).toHaveBeenCalledTimes(1);
    room.chat.pop();
    emit('MESSAGE_DELETED', 1);
    start();
    await tick(265);
    expect(generate).toHaveBeenCalledTimes(2);
  });
  it('最后一个 ENDED 比流状态清理早到，等待结束再生成一次', async () => {
    room.streamingProcessor = { isFinished:false };
    start();
    await tick(270);
    expect(generate).not.toHaveBeenCalled();
    room.streamingProcessor.isFinished = true;
    await tick(580);
    expect(generate).toHaveBeenCalledExactlyOnceWith(1, { isAutoTrigger:true });
  });
  it('停止取消旧计时器，不封锁立即开始的真正新回合', async () => {
    start();
    emit('GENERATION_STOPPED');
    await tick(270);
    expect(generate).not.toHaveBeenCalled();
    room.chat.pop();
    emit('MESSAGE_DELETED', 1);
    start();
    await tick(270);
    expect(generate).toHaveBeenCalledTimes(1);
  });
  it.each(['edit', 'swipe', 'replace', 'change', 'stop'])('等待宿主期间 %s 不得借重试换绑目标', async reason => {
    busy = true;
    start();
    await tick(270);
    expect(generate).not.toHaveBeenCalled();
    if (reason === 'edit') room.chat[1].mes += '改了正文';
    if (reason === 'swipe') room.chat[1].swipe_id = 1;
    if (reason === 'replace') room.chat[1] = reply();
    if (reason === 'change') room.chatId = 'other';
    if (reason === 'stop') emit('GENERATION_STOPPED');
    busy = false;
    await tick(600);
    expect(generate).not.toHaveBeenCalled();
  });
});
