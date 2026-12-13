import { describe, expect, it } from 'vitest';
import {
  BUILTIN_BONUS_THEMES, buildBonusDirectorInstruction, buildDirectorPrompt, parseDirectorPlans,
  parseSameRoundBonusEntries, validateAndAssemblePrompts,
} from './illust';
import { unpackDirectorToolCallArguments } from './directorTransport';
import { extractPayloadFromToolArguments, rewriteToolCallJsonPayload } from './presetToolUnwrap';

const cover = BUILTIN_BONUS_THEMES.find(t => t.id === 'bn_magazine_cover')!;
const sea = BUILTIN_BONUS_THEMES.find(t => t.id === 'bn_deepsea_mermaid')!;
const card = { presetId: cover.id, sceneTags: 'fashion magazine cover, spotlight' };
const second = { preset_id: sea.id, scene_tags: 'underwater, coral reef' };
const story = { sceneTags: 'quiet library', anchorText: '她在图书馆读一本书。' };
const ids = [cover.id, sea.id];
function draw(data: unknown, bonusThemeIds = [cover.id]) {
  return parseDirectorPlans(typeof data === 'string' ? data : JSON.stringify(data), story.anchorText, {
    bonusThemeIds, maxImages: bonusThemeIds.length,
  });
}

describe('director response routing', () => {
  it('isolates story and bonus, including empty or absent scenes and a legacy single top-level story', () => {
    for (const [data, hasStory] of [
      [{ scenes: [story] }, true], [{ scenes: [{ ...story, presetId: ' ' }] }, true], [story, true],
      [{ scenes: [] }, false], [{}, false],
    ] as const) {
      const raw = JSON.stringify({ ...data, bonus: [card] });
      expect(draw(raw)).toMatchObject([{ bonusPresetId: cover.id, sceneTags: card.sceneTags, anchorText: '' }]);
      const normal = parseDirectorPlans(raw, '', { minImages: 1, sameRoundBonusThemeIds: [cover.id] });
      expect(normal.map(p => p.sceneTags)).toEqual(hasStory ? [story.sceneTags] : []);
      expect(parseSameRoundBonusEntries(raw, [cover]).map(x => x.theme.id)).toEqual([cover.id]);
    }
  });

  it('never assigns anonymous story, wrong/conflicting IDs or empty results to a card', () => {
    for (const data of [
      story, [story], { scenes: [story] }, { images: [story] }, { scene: story },
      { scenes: [{ ...story, presetId: cover.id }] }, { bonus: [{ presetId: cover.id }] },
      { bonus: [{ ...card, preset_id: sea.id }] }, { bonus: [{ ...card, presetId: 'missing' }] },
      { scenes: [story], bonus: [] }, { scenes: [story], bonus: [{ sceneTags: ' ' }] },
    ]) expect(draw(data)).toEqual([]);
    expect(draw({ scenes: [{ ...card, sceneTags: 'wrong' }], bonus: [card] })[0].sceneTags).toBe(card.sceneTags);
    expect(draw({ scenes: [story], bonus: [{ sceneTags: card.sceneTags }] })[0].sceneTags).toBe(card.sceneTags);
  });

  it('reuses legacy identified scenes once, binds aliases, and keeps order before capping', () => {
    expect(draw([card, null, '', second], ids).map(p => p.bonusPresetId)).toEqual(ids);
    const mixed = { scenes: [story, second], bonus: [{ ...card, presetId: 'sp_bn_ed_magazine' }, card] };
    const raw = JSON.stringify(mixed).replace(/}$/, ',}');
    expect(draw(raw, ids).map(p => p.bonusPresetId)).toEqual(ids);
    expect(parseDirectorPlans(raw, '', { sameRoundBonusThemeIds: ids, maxImages: 2 }).map(p => p.sceneTags)).toEqual([story.sceneTags]);
    expect(parseSameRoundBonusEntries(raw, [cover, sea]).map(p => p.theme.id)).toEqual(ids);
  });

  it('keeps distinct calls in one tool reply without rescuing examples, prose or duplicates', () => {
    const replies = [second, second, card].map(item => JSON.stringify(item)).join('\n\n');
    expect(draw(replies, ids).map(p => p.bonusPresetId)).toEqual(ids);
    expect(parseSameRoundBonusEntries(replies, [cover, sea]).map(p => p.theme.id)).toEqual(ids);
    for (const prefix of [JSON.stringify(second) + '\n说明：', '<think>' + JSON.stringify(second) + '</think>']) {
      expect(draw(prefix + '\n' + JSON.stringify(card), ids).map(p => p.bonusPresetId)).toEqual([cover.id]);
    }
  });

  it('preserves identified direct objects, array arguments, and wrapped arrays across protocols', () => {
    for (const data of [card, [second, card], { bonus: [second, card] }]) {
      const expected = data === card ? [cover.id] : ids;
      for (const input of [data, JSON.stringify(data), { content: JSON.stringify(data) }]) {
        for (const text of [unpackDirectorToolCallArguments(input), extractPayloadFromToolArguments(input)]) {
          expect(draw(text, ids).map(p => p.bonusPresetId)).toEqual(expected);
        }
      }
      const name = 'emit_response';
      const openai = rewriteToolCallJsonPayload({
        choices: [{ message: { tool_calls: [{ function: { name, arguments: data } }] } }],
      });
      const gemini = rewriteToolCallJsonPayload({ candidates: [{ content: { parts: [{ functionCall: { name, args: data } }] } }] });
      const claude = rewriteToolCallJsonPayload({ content: [{ type: 'tool_use', name, input: data }] });
      const text = JSON.stringify(data);
      expect(openai).toMatchObject({ choices: [{ message: { content: text } }] });
      expect(gemini).toMatchObject({ candidates: [{ content: { parts: [{ text }] } }] });
      expect(claude).toMatchObject({ content: [{ type: 'text', text }] });
    }
  });
});

describe('explicit empty cast', () => {
  it('requests a bonus envelope and omits actor identities and outfit instructions', () => {
    const instruction = buildBonusDirectorInstruction({ themes: [cover], explicitEmptyCast: true, selectedCastNames: [] });
    const prompt = buildDirectorPrompt({
      charName: '甲', userName: '乙', messageText: story.anchorText,
      bonusTask: { kind: 'standalone', explicitEmptyCast: true, instruction, useStoryMood: false, restyleOnly: true },
    });
    expect(prompt.system).toContain('"cast": "scenery"');
    expect(prompt.system).not.toContain('穿搭铁律');
    expect(prompt.user).not.toContain('当前卡标识');
    expect(prompt.user).toContain('"bonus"');
  });

  it('never restores actors, human framing or contradictory natural language when cast is missing or wrong', () => {
    for (const data of [
      card, { ...card, cast: 'scenery' },
      { ...card, cast: 'both', presentCharacters: [{ name: '甲', dynamicTags: 'black dress' }],
        sceneTags: 'solo, 2girls, upper_body, garden', interactionTags: 'medium shot, hugging',
        nlSummary: 'A woman is hugging a girl in the garden.' },
    ]) {
      const [plan] = parseDirectorPlans(JSON.stringify(data), '', { bonusThemeIds: [cover.id], explicitEmptyCast: true });
      expect(plan.cast).toBe('scenery');
      expect(plan.presentCharacters).toBeUndefined();
      expect(plan.nlSummary).toBeUndefined();
      const result = validateAndAssemblePrompts({ plan, backend: 'novelai', naiUseCharPrompts: true });
      expect(result.fullPrompt).toContain('no humans');
      expect(result.fullPrompt).not.toMatch(/solo|girls?|woman|black dress|hugging|medium shot|upper[ _]body/i);
      expect(result.characterPrompts ?? []).toHaveLength(0);
    }
  });
});
