import { describe, expect, it } from 'vitest';
import { drawSession } from './drawDraft';

const mixedDraft = () => {
  const state = drawSession(undefined, 'A.png', undefined, 'chat', 'chat');
  state.draft.pickedFloor.value = 1;
  state.draft.manualOpen.value = true;
  state.draft.manualInput.value = '待补的场景';
  state.draft.manualCast.value = 'scenery';
  state.draft.manualMode.value = 'en-tags';
  state.draft.expanded.add('director');
  return state;
};

describe('右栏星绘临时草稿', () => {
  it('同一聊天返回配图台时保持目标、手动模式和打开的设置', () => {
    const state = mixedDraft();
    const returned = drawSession(state, 'A.png', undefined, 'chat', 'chat');
    expect(returned).toBe(state);
    expect(returned.draft.pickedFloor.value).toBe(1);
    expect(returned.draft.manualInput.value).toBe('待补的场景');
    expect(returned.draft.expanded.has('director')).toBe(true);
  });

  it.each([
    ['B.png', undefined, 'chat', 'chat'],
    ['A.png', 'group', 'chat', 'chat'],
    ['A.png', undefined, 'another', 'chat'],
    ['A.png', undefined, 'chat', 'another'],
  ] as const)('换卡、换群或换存档后不沿用原草稿：%s %s %s %s', (avatar, group, currentId, id) => {
    const next = drawSession(mixedDraft(), avatar, group, currentId, id);
    expect(next.draft.pickedFloor.value).toBe(-1);
    expect(next.draft.manualOpen.value).toBe(false);
    expect(next.draft.manualInput.value).toBe('');
    expect(next.draft.manualCast.value).toBe('char');
    expect(next.draft.manualMode.value).toBe('zh-director');
    expect(next.draft.expanded.size).toBe(0);
    expect(drawSession(next, 'A.png', undefined, 'chat', 'chat').draft.manualInput.value).toBe('');
  });
});
