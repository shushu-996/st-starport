import { beforeEach, afterEach, expect, it, vi } from 'vitest';
import { commitParagraphEdit, paraEditorState } from './paraEdit';

const host = vi.hoisted(() => ({
  chat: [{mes:'旧', swipes:['旧'], swipe_id:0}],
  updateMessageBlock: vi.fn(), saveChat: vi.fn(), toast: vi.fn(),
}));
vi.mock('../st/st', () => ({ ctx: () => host, toast:host.toast, APP_NAME:'星港' }));
vi.mock('./illust/engine', () => ({}));
vi.mock('./tts/engine', () => ({}));
vi.mock('./notebook', () => ({}));
const located = { start:0, end:1, rawSlice:'旧', prevContext:'', nextContext:'', confidence:1 };
beforeEach(() => {
  vi.clearAllMocks();
  vi.stubGlobal('document', {querySelectorAll:()=>[]});
  host.chat = [{mes:'旧', swipes:['旧'], swipe_id:0}];
  paraEditorState.value = {...paraEditorState.peek(),open:true,mesId:0,located};
});
afterEach(() => vi.unstubAllGlobals());

it('正文先显示，写入完成才通知，换聊天后不能撤销到同楼号', async () => {
  let finish!: () => void;
  host.saveChat.mockReturnValueOnce(new Promise<void>(resolve => { finish = resolve; }));
  const pending = commitParagraphEdit(0, located, '新');
  expect(paraEditorState.peek().open).toBe(false);
  expect(host.updateMessageBlock).toHaveBeenCalledOnce();
  expect(host.chat[0].swipes).toEqual(['新']);
  expect(host.toast).not.toHaveBeenCalled();
  finish();
  await pending;
  expect(host.toast.mock.calls[0][0]).toBe('success');
  host.chat = [{mes:'新', swipes:['新'], swipe_id:0}];
  host.toast.mock.calls[0][3].onclick();
  expect(host.chat[0].mes).toBe('新');
  expect(host.saveChat).toHaveBeenCalledOnce();
});

it('写入失败不会报成功，也不关闭后来打开的编辑框', async () => {
  host.saveChat.mockResolvedValueOnce({ok:false});
  const pending = commitParagraphEdit(0, located, '新');
  paraEditorState.value = {...paraEditorState.peek(), open:true, mesId:1};
  await pending;
  expect(paraEditorState.peek().open).toBe(true);
  expect(host.toast.mock.calls.map(c => c[0])).toEqual(['error']);
});
