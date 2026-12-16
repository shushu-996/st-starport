import { describe, expect, it } from 'vitest';
import {
  applyCardDiffHunks,
  computeCardDiffHunks,
  setAllHunkDecisions,
  setHunkDecision,
  summarizeDiffHunks,
} from './cardDiff';

describe('cardDiff 红绿补丁块逐块采纳与合成', () => {
  it('单段叙事文本按句切分，支持逐块采纳和放弃', () => {
    const oldText = '雨下了一整夜。林栖合上账本，吹灭了煤油灯。屋里一片安静。门口忽然传来敲门声。';
    const newText = '雨下了一整夜。林栖合上旧航海志，把台灯调暗。屋里一片安静。门口忽然传来三声急促的叩击。';

    let hunks = computeCardDiffHunks(oldText, newText, 'sentence');
    const summary = summarizeDiffHunks(hunks);
    expect(summary.totalChanges).toBe(2);

    // 默认全部采纳 -> 等于新文本
    expect(applyCardDiffHunks(hunks)).toBe(newText);

    // 全部放弃 -> 100% 还原旧文本
    expect(applyCardDiffHunks(setAllHunkDecisions(hunks, 'reject'))).toBe(oldText);

    // 采纳第一处改动，放弃第二处改动
    const changeIds = hunks.filter((h) => h.type === 'change').map((h) => h.id);
    hunks = setHunkDecision(hunks, changeIds[1], 'reject');
    expect(applyCardDiffHunks(hunks)).toBe(
      '雨下了一整夜。林栖合上旧航海志，把台灯调暗。屋里一片安静。门口忽然传来敲门声。',
    );
  });

  it('多行结构化设定按行切分，保留未改动行', () => {
    const oldLines = ['姓名: 沈砚', '年龄: 24', '职业: 调查员', '习惯: 喝黑咖啡'].join('\n');
    const newLines = ['姓名: 沈砚', '年龄: 27', '职业: 调查员', '习惯: 喝热茶'].join('\n');

    let hunks = computeCardDiffHunks(oldLines, newLines, 'auto');
    const changes = hunks.filter((h) => h.type === 'change');
    expect(changes).toHaveLength(2);

    // 只采纳年龄修改，放弃习惯修改
    hunks = setHunkDecision(hunks, changes[1].id, 'reject');
    expect(applyCardDiffHunks(hunks)).toBe(
      ['姓名: 沈砚', '年龄: 27', '职业: 调查员', '习惯: 喝黑咖啡'].join('\n'),
    );
  });
});
