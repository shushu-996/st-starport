import { describe, expect, it, vi } from 'vitest';
import { cleanupPlan, previewCleanup } from './perfAudit';

const host = vi.hoisted(() => ({
  chat: [] as any[], getCurrentChatId: () => 'a', saveChat: vi.fn(),
  chatMetadata: { tainted: false }, isGenerating: () => false,
}));
vi.mock('../st/st', () => ({ ctx: () => host, stModule: async () => host }));

const reply = () => ({ swipes: ['one', 'two'], swipe_id: 1, swipe_info: [{ id: 1 }, { id: 2 }] });
describe('备用回复清理', () => {
  it('保护最后一条角色回复和用户、系统消息', () => {
    const chat = [reply(), reply(), { ...reply(), is_user: true }, { ...reply(), is_system: true }];
    expect(cleanupPlan(chat, true).map(p => p.i)).toEqual([0]);
    expect(cleanupPlan(chat, false).map(p => p.i)).toEqual([0, 1]);
  });
  it('跳过选中项越界和元数据不齐的楼层', () => {
    expect(cleanupPlan([{ ...reply(), swipe_id: 2 }, { ...reply(), swipe_info: [] }], false)).toEqual([]);
  });
  it('预览后聊天变化则拒绝清理', async () => {
    vi.stubGlobal('document', { querySelector: () => null });
    host.chat = [reply()];
    const plan = previewCleanup(false);
    host.chat[0].swipe_id = 0;
    await expect(plan.commit()).rejects.toThrow('聊天已变化');
    expect(host.saveChat).not.toHaveBeenCalled();
    vi.unstubAllGlobals();
  });
  it('保存失败恢复完整数组，再次确认后只保留原始选中槽位', async () => {
    vi.stubGlobal('document', { querySelector: () => null, createElement: () => ({ click: vi.fn() }) });
    host.chat = [reply()];
    host.saveChat.mockResolvedValueOnce(false).mockResolvedValueOnce(true);
    await expect(previewCleanup(false).commit()).rejects.toThrow('宿主未确认保存');
    expect(host.chat).toEqual([reply()]);
    expect(host.chatMetadata.tainted).toBe(false);
    await previewCleanup(false).commit();
    expect(host.chat[0]).toEqual({ swipes: ['two'], swipe_id: 0, swipe_info: [{ id: 2 }] });
    vi.unstubAllGlobals();
  });
});
