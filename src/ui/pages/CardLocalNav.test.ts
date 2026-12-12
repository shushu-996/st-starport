import { describe, expect, it } from 'vitest';
import { canLeaveCardLocalView, cardLocalDraftConflict, registerCardLocalGuard } from './CardLocalNav';

describe('右栏子页草稿保护', () => {
  it('只有无草稿或重新打开同一目标才可以直接进入工作台', () => {
    expect(cardLocalDraftConflict(null, '乙')).toBe(false);
    expect(cardLocalDraftConflict('甲', '甲')).toBe(false);
    expect(cardLocalDraftConflict('甲', '乙')).toBe(true);
    expect(cardLocalDraftConflict('甲', '')).toBe(true);
    expect(cardLocalDraftConflict('', '乙')).toBe(true);
  });
  it('退出检查读取当前编辑器，旧页清理时不会误清新页的检查', () => {
    let saved = false;
    const removeOld = registerCardLocalGuard(() => true);
    const removeNew = registerCardLocalGuard(() => saved);
    try {
      removeOld();
      expect(canLeaveCardLocalView()).toBe(false);
      saved = true;
      expect(canLeaveCardLocalView()).toBe(true);
    } finally {
      removeNew();
    }
    expect(canLeaveCardLocalView()).toBe(true);
  });
});
