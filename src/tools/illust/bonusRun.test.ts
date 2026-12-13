import { describe, expect, it } from 'vitest';
import { BUILTIN_BONUS_THEMES, type BonusIllustrationMeta, type DirectorScenePlan } from '../../core/illust';
import { BonusBatch, bonusPromptChanged, captureIllustrationTarget, stillOnIllustrationTarget } from './bonusRun';

const [a, b, c] = BUILTIN_BONUS_THEMES;
const card: BonusIllustrationMeta = {
  themeId: a.id, themeName: a.name, categoryId: a.category, categoryLabel: '画报',
  boxStyle: 'capsule', unwrapped: false,
};
const original: DirectorScenePlan = {
  cast: 'char', anchorText: '', captionZh: '海域', charDynamicTags: '', userDynamicTags: '',
  sceneTags: 'underwater', interactionTags: 'waving', presentCharacters: [{ name: '甲', dynamicTags: 'mermaid' }],
};

describe('illustration task ownership', () => {
  it('does not identify a target by floor or text alone', () => {
    const message = { swipe_id: 0, mes: 'test' };
    const room = { chat: [message], chatId: 'A', characterId: 0 };
    const start = captureIllustrationTarget(room, 0);
    expect(stillOnIllustrationTarget({ ...room }, start)).toBe(true);
    expect(stillOnIllustrationTarget({ ...room, chatId: 'B' }, start)).toBe(false);
    expect(stillOnIllustrationTarget({ ...room, characterId: 1 }, start)).toBe(false);
    expect(stillOnIllustrationTarget({ ...room, chat: [{ ...message }] }, start)).toBe(false);
    message.swipe_id = 1;
    expect(stillOnIllustrationTarget(room, start)).toBe(false);
    message.swipe_id = 0;
    message.mes = 'replacement';
    expect(stillOnIllustrationTarget(room, start)).toBe(false);
  });

  it('counts requested themes, not remaining plans, and retries only missing or failed IDs', () => {
    const batch = new BonusBatch([a, b, c]);
    batch.missingExcept([null, b, a]);
    batch.record(b.id, 'failed');
    batch.record(a.id, card);
    const result = batch.result();
    expect(result.summary).toContain('1/3');
    expect(result.summary).toContain('未返回对应分镜：' + c.name);
    expect(result.summary).toContain('绘制失败：' + b.name);
    expect(result.retry).toEqual([b, c]);
    expect(result.cards).toEqual([card]);
  });

  it('preserves completed cards on stop; distinct IDs with duplicate names never collapse', () => {
    const batch = new BonusBatch([a, { ...b, name: a.name }]);
    batch.record(a.id, card);
    const result = batch.result(true);
    expect(result.requested).toBe(2);
    expect(result.cards.map(x => x.themeId)).toEqual([a.id]);
    expect(result.retry.map(x => x.id)).toEqual([b.id]);
    expect(result.summary).toContain('已停止');
  });

  it('keeps missing, rejected and unavailable scenes separate from backend errors', () => {
    const batch = new BonusBatch([a, b, c]);
    batch.record(a.id, 'director');
    batch.record(b.id, 'mismatch');
    batch.record(c.id, 'missing');
    const result = batch.result();
    expect(result.summary).toContain('分镜请求失败');
    expect(result.summary).toContain('画面与主题不符');
    expect(result.summary).toContain('未返回对应分镜');
    expect(result.summary).not.toContain('绘制失败');
  });

  it('does not opt out of scene checks for editor autofill, whitespace or a title change', () => {
    const form = { ...original, captionZh: '改名', charDynamicTags: 'mermaid', orientation: 'portrait' as const };
    expect(bonusPromptChanged(original, form)).toBe(false);
    expect(bonusPromptChanged(original, { ...form, sceneTags: ' underwater ' })).toBe(false);
    expect(bonusPromptChanged(original, { ...form, sceneTags: 'waves' })).toBe(true);
    expect(bonusPromptChanged(original, { ...form, presentCharacters: [{ name: '甲', dynamicTags: 'swimming' }] })).toBe(true);
  });
});
