import { describe, expect, it } from 'vitest';
import {
  BUILTIN_BONUS_THEMES, applySwipeIllustrationsToMessage, buildDirectorPrompt, computeStoryFingerprint,
  createLiveAutoIllustSession, extractStoryBodyForDirector, isErroredOrRateLimitedFloorMessage,
  resolveAutoIllustTargetFloor, resolveInitialBonusCast, resolveSwipeIllustrations, stripBaiBaiImageLines,
  type BonusIllustrationMeta, type DirectorScenePlan, type MessageIllustration,
} from '../../core/illust';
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

  it('keeps an unconfirmed draw available for manual retry without calling it a failure', () => {
    const batch = new BonusBatch([a]);
    batch.record(a.id, 'unconfirmed');
    const result = batch.result();
    expect(result.retry).toEqual([a]);
    expect(result.summary).toContain('请先查看生图记录');
    expect(result.summary).not.toMatch(/ZIP|失败|0\/1/);
    expect(result.summary).not.toContain(a.name);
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

// R3 在消息内插入整行卡片，随后发送 MESSAGE_UPDATED；盲盒另外会 trimEnd 并补两行换行。
describe('柏宝绘 R3 同楼生图', () => {
  const story = '她在灯下打开一封旧信。\r\n窗外雪花纷飞。';
  const scene = '<bbi_image>testPrompt<nl>testNL</nl><size>portrait</size></bbi_image>';
  const bonus = '<bbi_image>testCard<size>landscape</size><bonus>{"title":"testBox"}</bonus></bbi_image>';
  const tagged = story.replace('\r\n', '\r\n' + scene + '\r\n') + '\n\n' + bonus;

  it('keeps jobs alive through story, bonus, replacements and rollback in either order', () => {
    const msg = { mes: story, swipe_id: 0 };
    const room = { chat: [msg], chatId: 'A', characterId: 1 };
    const before = captureIllustrationTarget(room, 0);
    for (const mes of [tagged, story + '\n\n' + bonus, story + '\r\n' + scene + '\r\n' + scene, tagged.replace('testPrompt', 'new')]) {
      msg.mes = mes;
      expect(stillOnIllustrationTarget(room, before)).toBe(true);
      const after = captureIllustrationTarget(room, 0);
      msg.mes = story;
      expect(stillOnIllustrationTarget(room, after)).toBe(true);
    }
    msg.mes = story + '  \n';
    const trailing = captureIllustrationTarget(room, 0);
    msg.mes = story + '\n\n' + bonus;
    expect(stillOnIllustrationTarget(room, trailing)).toBe(true);
  });

  it('accepts R3 reordering the last picture above the final paragraph and reappending the same bonus', () => {
    const msg = { mes: story + ' \t\r\n' + scene + '\n\n' + bonus };
    const room = { chat: [msg] };
    const before = captureIllustrationTarget(room, 0);
    msg.mes = story + '\r\n' + scene + '\n\n' + bonus;
    expect(stillOnIllustrationTarget(room, before)).toBe(false); // 编辑正文空白而未重排
    msg.mes = tagged;
    expect(stillOnIllustrationTarget(room, before)).toBe(true);
    msg.mes = tagged.replace('纷飞', '飘落');
    expect(stillOnIllustrationTarget(room, before)).toBe(false);
  });

  it('never ignores changed prose, broken or inline tags, or a different reply', () => {
    const msg = { mes: story, swipe_id: 0 };
    const room = { chat: [msg], chatId: 'A', characterId: 1 };
    const before = captureIllustrationTarget(room, 0);
    for (const mes of [
      tagged.replace('旧信', '新信'), tagged.replace('一封', '一 封'), tagged.replace('。', '！'),
      story + scene, story + '\n<bbi_image>注释</bbi_image>', story + '\n' + scene + '新正文', story + '\n<bbi_image>未闭合\n' + scene,
      story + '\n\n' + bonus.replace('{"title":"testBox"}', '{NOTJSON}'),
      story + '\n\n' + bonus.replace('testBox', ''), story + '\n<bbi_image>开头' + scene + '</bbi_image>', story + '\n<think>变化</think>',
    ]) {
      msg.mes = mes;
      expect(stillOnIllustrationTarget(room, before)).toBe(false);
    }
    msg.mes = tagged;
    expect(stillOnIllustrationTarget({ ...room, chatId: 'B' }, before)).toBe(false);
    expect(stillOnIllustrationTarget({ ...room, chat: [{ ...msg }] }, before)).toBe(false);
    msg.swipe_id++;
    expect(stillOnIllustrationTarget(room, before)).toBe(false);
  });

  it('keeps director inputs, fingerprints and auto guards about prose only', () => {
    const opts = { charName: '甲', userName: '乙', messageText: tagged, recentContext: tagged };
    expect(buildDirectorPrompt(opts).user).not.toContain('test');
    expect(extractStoryBodyForDirector(tagged)).toBe(story);
    expect(computeStoryFingerprint(tagged)).toBe(computeStoryFingerprint(story));
    expect(extractStoryBodyForDirector(scene + '\n\n' + bonus)).toBe('');
    expect(isErroredOrRateLimitedFloorMessage({ mes: scene }).blocked).toBe(true);
    expect(isErroredOrRateLimitedFloorMessage({ mes: 'HTTP 429\n' + scene }).blocked).toBe(true);
    expect(isErroredOrRateLimitedFloorMessage({ mes: tagged.replace('testPrompt', '429 Too Many Requests, rain') }).blocked).toBe(false);
  });

  it('does not cast people mentioned only in R3 prompts or bonus metadata', () => {
    const sceneWithCast = scene.replace('testPrompt', '<characters>[{"name":"小雨"}]</characters>');
    const mes = '小雪推开了房门。\n' + sceneWithCast + '\n\n' + bonus.replace('testBox', '小晴');
    const floorText = stripBaiBaiImageLines(mes);
    expect(floorText).toBe('小雪推开了房门。');
    const cast = resolveInitialBonusCast({ chatKey: 'r3', availableNames: ['小雨', '小晴', '小雪'], floorText });
    expect(cast.selectedNames).toEqual(['小雪']);
  });

  it.each(['continue', 'regenerate', 'swipe', 'append', 'appendfinal'])('does not trigger %s on a metadata-only change', (genType) => {
    const chat = [{ is_user: true, mes: '前文' }, { mes: story }];
    const session = createLiveAutoIllustSession({ chatScopeKey: 'A', genType, chat });
    const resolve = () => resolveAutoIllustTargetFloor({ chat, rawMesId: 1, session, source: 'ended', currentChatScopeKey: 'A' });
    chat[1].mes = tagged;
    expect(resolve()).toBeNull();
    chat[1].mes += '\n她走进了房间。';
    expect(resolve()).toBe(1);
    chat[1].mes = '...\n' + scene;
    expect(resolve()).toBeNull();
  });

  it('keeps unanchored cards when R3 writes later, but not after regeneration or swipe', () => {
    const msg = { mes: story, swipe_id: 0, extra: { bbi: 'kept' } };
    const item = { id: 'card', plan: { anchorText: '' }, bonusMeta: card } as MessageIllustration;
    applySwipeIllustrationsToMessage(msg, [item]);
    msg.mes = tagged;
    expect(resolveSwipeIllustrations(msg).map(i => i.id)).toEqual(['card']);
    expect(msg.extra.bbi).toBe('kept');
    expect(msg.mes).toBe(tagged);
    msg.swipe_id = 1;
    expect(resolveSwipeIllustrations(msg)).toEqual([]);
    msg.swipe_id = 0;
    msg.mes = '短句。\n' + scene;
    expect(resolveSwipeIllustrations(msg)).toEqual([]);
    msg.mes = '十年之后的海边停着一艘货轮。\n' + scene;
    expect(resolveSwipeIllustrations(msg)).toEqual([]);
  });

  it('recognizes a pre-fix fingerprint only on the matching original message', () => {
    const old = 'abcdefghijtestprompttestnlportrait';
    const item = { id: 'old', storyHash: old + '_' + old.slice(-32), plan: { anchorText: '' } };
    const msg = { mes: 'abcdefghij\n' + scene, extra: { starmap_illust: [item] } };
    expect(resolveSwipeIllustrations(msg)).toEqual([item]);
    msg.mes = 'klmnopqrst\n' + scene;
    expect(resolveSwipeIllustrations(msg)).toEqual([]);
  });

  it('refreshes cached text when tags mutate in place, retaining whitespace and duplicate tag semantics', () => {
    const tags = ['think', 'hidden', ' HIDDEN ', 'p'];
    const body = '<hidden>应隐藏的额外剧情内容</hidden><p>在灯下她重新打开了一封旧信。</p>';
    const msg = { mes: body + '\n' + scene, extra: {} };
    const item = { id: 'a', plan: { anchorText: '' } } as MessageIllustration;
    applySwipeIllustrationsToMessage(msg, [item], tags);
    const read = () => resolveSwipeIllustrations(msg, tags).map(it => it.id);
    for (let i = 0; i < 3; i++) {
      expect(read()).toEqual(['a']);
      tags[1] = 'other';
      expect(read()).toEqual(['a']); // 第三个标签仍生效
      tags[2] = 'other';
      expect(read()).toEqual([]);
      tags[1] = 'hidden';
      expect(read()).toEqual(['a']);
      tags[2] = ' HIDDEN ';
    }
    msg.mes = body;
    expect(read()).toEqual(['a']);
    msg.mes = '新正文。\n' + scene;
    expect(read()).toEqual([]);
    msg.mes = body + '\n' + scene;
    expect(read()).toEqual(['a']);
  });

  it('always rechecks live image slots, anchors and older swipe IDs on an unchanged message', () => {
    const item = { id: 'a', plan: { anchorText: '' }, storyHash: computeStoryFingerprint(story) };
    const current = [item];
    const previous: typeof current = [];
    const msg = { mes: tagged, swipe_id: 1, swipe_info: [
      { extra: { starmap_illust: previous } }, { extra: { starmap_illust: current } },
    ] };
    const read = () => resolveSwipeIllustrations(msg).map(it => it.id);
    expect(read()).toEqual(['a']);
    previous.push(item);
    expect(read()).toEqual([]);
    previous.pop();
    item.storyHash = 'mismatched';
    expect(read()).toEqual([]);
    item.plan.anchorText = '她在灯下打开一封旧信。';
    expect(read()).toEqual(['a']);
    current.pop();
    expect(read()).toEqual([]);
    current.push({ ...item, id: 'b' });
    expect(read()).toEqual(['b']);
    msg.swipe_id = 0;
    expect(read()).toEqual([]);
  });

  it('never reuses a task decision across edited, restored, replaced or moved messages', () => {
    const msg = { mes: story, swipe_id: 0 };
    const room = { chat: [msg], chatId: 'A', characterId: 1 };
    const target = captureIllustrationTarget(room, 0);
    msg.mes = tagged;
    for (let i = 0; i < 3; i++) {
      expect(stillOnIllustrationTarget(room, target)).toBe(true);
      msg.mes = tagged.replace('旧信', '新信');
      expect(stillOnIllustrationTarget(room, target)).toBe(false);
      msg.mes = tagged;
      expect(stillOnIllustrationTarget(room, target)).toBe(true);
      expect(stillOnIllustrationTarget({ ...room, chatId: 'B' }, target)).toBe(false);
      expect(stillOnIllustrationTarget({ ...room, chat: [{ ...msg }] }, target)).toBe(false);
      msg.swipe_id = 1;
      expect(stillOnIllustrationTarget(room, target)).toBe(false);
      msg.swipe_id = 0;
    }
  });
});
