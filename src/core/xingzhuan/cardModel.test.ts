import { describe, expect, it } from 'vitest';
import {
  applyHabitatToDraft,
  countGreetings,
  createBlankCardDraft,
  createBlankRegexRule,
  createBlankWorldEntry,
  detectThreeWayConflicts,
  draftWorldbookToStWorldInfo,
  normalizeCardToDraft,
  normalizeRegexRules,
  normalizeWorldEntries,
  projectDraftToCardJson,
  regexRuleToNativePayload,
  runOfflineRegexPreview,
  sanitizeCardFileName,
  worldEntryToCharacterBookEntry,
} from './cardModel';

describe('cardModel 往返无损与六大模块模型', () => {
  it('开场白仅统计实际填写的主开场和备选', () => {
    const { greetings } = createBlankCardDraft('林七');
    expect(countGreetings(greetings)).toBe(0);
    greetings.alternateGreetings = ['  ', '雨天', '晴天'];
    expect(countGreetings(greetings)).toBe(2);
    greetings.firstMes = '雪天';
    expect(countGreetings(greetings)).toBe(3);
  });

  it('导入带复杂未知扩展字段的 CCv3 卡，不修改直接导出 JSON 字段一个不少', () => {
    const complexCard = {
      spec: 'chara_card_v3',
      spec_version: '3.0',
      custom_vendor_top: { badge: 'gold', ver: 7 },
      fav: true,
      data: {
        name: '林栖',
        description: '常驻海港旧书店的修复师。',
        personality: '沉静、护短',
        scenario: '梅雨夜的旧书店二楼',
        first_mes: '门铃响了一声，{{char}}抬起眼看向门口的{{user}}。',
        mes_example: '<START>\n{{user}}: 书修好了吗？\n{{char}}: 再等半盏茶。',
        creator_notes: '推荐现代日常预设',
        system_prompt: '保持克制笔触',
        post_history_instructions: '严禁抢话',
        alternate_greetings: ['雨停后的清晨，窗台放着晒干的书页。'],
        tags: ['日常', '治愈'],
        creator: 'AuthorX',
        character_version: '2.4.1',
        creation_date: 1710000000,
        modification_date: 1710001234,
        nickname: '阿栖',
        group_only_greetings: ['大家都在啊。'],
        assets: [{ type: 'icon', uri: 'ccdefault:', name: 'main', ext: 'png' }],
        character_book: {
          name: '海港书店设定集',
          description: '内置世界书说明',
          scan_depth: 4,
          token_budget: 2048,
          recursive_scanning: false,
          extensions: { custom_book_flag: 'keep_me' },
          entries: [
            {
              id: 0,
              keys: ['书店', '旧书店'],
              secondary_keys: ['二楼'],
              comment: '旧书店格局',
              content: '一楼陈列航海旧志，二楼是修复工作间。',
              constant: false,
              selective: true,
              insertion_order: 55,
              enabled: true,
              position: 'before_char',
              use_regex: false,
              custom_entry_attr: 42,
              extensions: {
                position: 0,
                depth: 4,
                role: 0,
                selectiveLogic: 0,
                probability: 100,
                useProbability: true,
                extra_vendor_ext: 'untouched',
              },
            },
          ],
        },
        extensions: {
          talkativeness: '0.6',
          fav: true,
          world: '海港书店设定集',
          depth_prompt: { prompt: '注意梅雨潮气细节', depth: 4, role: 'system' },
          tavern_helper: [['scripts', [{ id: 'th_1', name: '时钟脚本', content: 'console.log(1)' }]]],
          regex_scripts: [
            {
              id: 'rx_keep_1',
              scriptName: '折叠状态块',
              findRegex: '/<state>[\\s\\S]*?<\\/state>/gi',
              replaceString: '',
              trimStrings: [],
              placement: [2],
              disabled: false,
              markdownOnly: true,
              promptOnly: false,
              runOnEdit: true,
              substituteRegex: 0,
              minDepth: null,
              maxDepth: null,
              vendor_rx_meta: 'keep_rx',
            },
          ],
        },
      },
    };

    const draft = normalizeCardToDraft(complexCard);
    const exported = projectDraftToCardJson(draft);
    expect(exported).toEqual(complexCard);

    // 修改其中一个字段后，未触碰的 tavern_helper、assets、custom_vendor_top 依然 100% 保留
    draft.character.scenario = '台风过境后的海港书店';
    const exportedAfterEdit = projectDraftToCardJson(draft) as typeof complexCard;
    expect(exportedAfterEdit.data.scenario).toBe('台风过境后的海港书店');
    expect(exportedAfterEdit.custom_vendor_top).toEqual({ badge: 'gold', ver: 7 });
    expect(exportedAfterEdit.data.assets).toEqual(complexCard.data.assets);
    expect(exportedAfterEdit.data.extensions.tavern_helper).toEqual(complexCard.data.extensions.tavern_helper);
    expect(exportedAfterEdit.data.extensions.depth_prompt).toEqual(complexCard.data.extensions.depth_prompt);
  });

  it('人物生境五维引导只写入用户选定的落点（description 或 worldbook）', () => {
    let draft = createBlankCardDraft('沈砚');
    draft.character.description = '原本的手写引子。';
    draft.habitat = {
      characterName: '沈砚',
      target: 'description',
      basicCoords: '27岁，海事调查员。',
      lifeStructure: '住在旧港区公寓，常去码头夜巡。',
      innerNature: '习惯先查证物再下判断。',
      sceneBoundary: '',
      clothingLogic: '深灰防风外套，袖口扣紧。',
    };

    draft = applyHabitatToDraft(draft);
    expect(draft.character.description).toContain('原本的手写引子。');
    expect(draft.character.description).toContain('<沈砚_基础坐标>');
    expect(draft.character.description).toContain('<沈砚_穿衣逻辑>');
    expect(draft.worldbook.entries).toHaveLength(0);

    // 切换落点为 worldbook 后，description 中的生境块剥除并移入常驻世界书条目
    draft.habitat.target = 'worldbook';
    draft = applyHabitatToDraft(draft);
    expect(draft.character.description).toBe('原本的手写引子。');
    expect(draft.worldbook.entries).toHaveLength(1);
    expect(draft.worldbook.entries[0].comment).toBe('[人物] 沈砚');
    expect(draft.worldbook.entries[0].mode).toBe('always');
    expect(draft.worldbook.entries[0].content).toContain('<沈砚_内在性情>');
  });

  it('关掉的创作规则模块绝不写进导出的角色卡', () => {
    const draft = createBlankCardDraft('陆离');
    const styleRule = draft.rules.find((r) => r.id === 'style')!;
    const redlineRule = draft.rules.find((r) => r.id === 'redlines')!;
    const forbiddenRule = draft.rules.find((r) => r.id === 'forbidden')!;

    styleRule.enabled = true;
    styleRule.target = 'worldbook';
    styleRule.content = '克制冷峻，重感官白描。';

    redlineRule.enabled = true;
    redlineRule.target = 'system_prompt';
    redlineRule.content = '绝不替 {{user}} 说话。';

    forbiddenRule.enabled = false;
    forbiddenRule.target = 'worldbook';
    forbiddenRule.content = '这段因为开关关闭，绝不能出现在导出卡里。';

    const card = projectDraftToCardJson(draft) as {
      data: {
        system_prompt: string;
        character_book: { entries: Array<{ comment: string; content: string }> };
      };
    };

    expect(card.data.system_prompt).toContain('绝不替 {{user}} 说话。');
    expect(card.data.system_prompt).not.toContain('绝不能出现在导出卡里');
    expect(card.data.character_book.entries.map((e) => e.comment)).toEqual(['[规则] 文风基调']);
    expect(JSON.stringify(card)).not.toContain('绝不能出现在导出卡里');
  });

  it('世界书与酒馆原生 world_info 结构双向转换字段一致', () => {
    const draft = createBlankCardDraft('星测试');
    draft.worldbook.entries = [
      {
        ...createBlankWorldEntry(3),
        comment: '港务局档案',
        content: '东码头夜间宵禁。',
        enabled: true,
        mode: 'keyword',
        keys: ['港务局', '东码头'],
        secondaryKeys: ['宵禁'],
        selectiveLogic: 3,
        position: 'at_depth',
        depth: 2,
        role: 'user',
        order: 88,
        probability: 75,
      },
    ];

    const stWorld = draftWorldbookToStWorldInfo(draft);
    const roundTripped = normalizeWorldEntries(stWorld.entries);
    expect(roundTripped).toHaveLength(1);
    expect(roundTripped[0]).toMatchObject({
      uid: 3,
      comment: '港务局档案',
      content: '东码头夜间宵禁。',
      enabled: true,
      mode: 'keyword',
      keys: ['港务局', '东码头'],
      secondaryKeys: ['宵禁'],
      selectiveLogic: 3,
      position: 'at_depth',
      depth: 2,
      role: 'user',
      order: 88,
      probability: 75,
    });
  });

  it('本卡正则离线试跑结果与规则和宏代入一致', () => {
    const r1 = {
      ...createBlankRegexRule(),
      scriptName: '剥离思考块',
      findRegex: '/<think>[\\s\\S]*?<\\/think>\\s*/gi',
      replaceString: '',
    };
    const r2 = {
      ...createBlankRegexRule(),
      scriptName: '高亮称呼',
      findRegex: '/({{char}})/g',
      replaceString: '「$1」',
      substituteRegex: 2,
    };

    const res = runOfflineRegexPreview(
      [r1, r2],
      '<think>先想一下</think>\n白露轻轻推开了窗。',
      { charName: '白露', userName: '旅人' },
    );

    expect(res.output).toBe('「白露」轻轻推开了窗。');
    expect(res.steps[0].matched).toBe(true);
    expect(res.steps[1].matchCount).toBe(1);
  });

  it('三方冲突检测可精准区分仅本地改、仅酒馆改与双端同时修改冲突', () => {
    const baseCard = {
      spec: 'chara_card_v3',
      spec_version: '3.0',
      data: {
        name: '夏栀',
        description: '初版描述',
        scenario: '初版场景',
        first_mes: '初版开场白',
      },
    };
    const localDraft = normalizeCardToDraft(baseCard);
    const remoteDraft = normalizeCardToDraft(baseCard);

    // 1. description 双端同时改成不同内容 -> 冲突
    localDraft.character.description = '星撰里改的新描述';
    remoteDraft.character.description = '酒馆面板里改的另一版描述';

    // 2. scenario 仅星撰改 -> 安全写回，不冲突
    localDraft.character.scenario = '星撰改的新场景';

    // 3. first_mes 仅酒馆改 -> 保留酒馆侧，不覆写
    remoteDraft.greetings.firstMes = '酒馆那边新改的开场白';

    const report = detectThreeWayConflicts(localDraft.baselineFingerprints, localDraft, remoteDraft);
    expect(report.localChangedFields).toEqual(['description', 'scenario']);
    expect(report.remoteOnlyChangedFields).toEqual(['first_mes']);
    expect(report.conflicts.map((c) => c.field)).toEqual(['description']);
  });

  it('过滤导出文件名中的非法字符', () => {
    expect(sanitizeCardFileName('  林栖: <海港/夜雨>?*  ')).toBe('林栖_ _海港_夜雨_');
    expect(sanitizeCardFileName('...')).toBe('character-card');
  });

  it('酒馆外部 world_info 与 CCv3 character_book 互转完整保留递归、冷却、大小写、分组等高级属性', () => {
    const externalStWorld = {
      entries: {
        '7': {
          uid: 7,
          key: ['深海', '灯塔'],
          keysecondary: ['雾角'],
          comment: '灯塔防递归设定',
          content: '雾夜每三分钟鸣笛一次。',
          constant: false,
          selective: true,
          selectiveLogic: 0,
          order: 120,
          position: 4,
          depth: 3,
          role: 1,
          disable: false,
          probability: 80,
          useProbability: true,
          excludeRecursion: true,
          preventRecursion: true,
          delayUntilRecursion: 2,
          sticky: 4,
          cooldown: 2,
          delay: 1,
          caseSensitive: true,
          matchWholeWords: false,
          scanDepth: 6,
          group: 'sea_group',
          groupOverride: true,
          groupWeight: 75,
          vectorized: true,
        },
      },
    };

    const entriesFromSt = normalizeWorldEntries(externalStWorld.entries);
    const ccv3Entry = worldEntryToCharacterBookEntry(entriesFromSt[0]) as {
      extensions: Record<string, unknown>;
    };
    expect(ccv3Entry.extensions).toMatchObject({
      exclude_recursion: true,
      prevent_recursion: true,
      delay_until_recursion: 2,
      sticky: 4,
      cooldown: 2,
      delay: 1,
      case_sensitive: true,
      match_whole_words: false,
      scan_depth: 6,
      group: 'sea_group',
      group_override: true,
      group_weight: 75,
      vectorized: true,
    });

    // 反向：从仅含 CCv3 character_book 的卡片导入后写回酒馆 world_info，高级属性同样不丢失
    const draftFromCcv3 = normalizeCardToDraft({
      spec: 'chara_card_v3',
      spec_version: '3.0',
      data: {
        name: '守塔人',
        character_book: {
          name: '灯塔日志',
          entries: [ccv3Entry],
        },
      },
    });
    const stOut = draftWorldbookToStWorldInfo(draftFromCcv3) as {
      entries: Record<string, Record<string, unknown>>;
    };
    expect(stOut.entries['7']).toMatchObject({
      excludeRecursion: true,
      preventRecursion: true,
      delayUntilRecursion: 2,
      sticky: 4,
      cooldown: 2,
      delay: 1,
      caseSensitive: true,
      matchWholeWords: false,
      scanDepth: 6,
      group: 'sea_group',
      groupOverride: true,
      groupWeight: 75,
      vectorized: true,
    });
  });

  it('省略 markdownOnly/promptOnly 的改写原文级正则不会被误标为仅显示层，且投影后不含嵌套 raw', () => {
    const rules = normalizeRegexRules([
      {
        id: 'rx_raw_1',
        scriptName: '改写落盘原文',
        findRegex: '/foo/g',
        replaceString: 'bar',
        placement: [2],
        disabled: false,
      },
    ]);
    expect(rules[0].markdownOnly).toBe(false);
    expect(rules[0].promptOnly).toBe(false);

    const payload = regexRuleToNativePayload(rules[0]);
    expect(payload.markdownOnly).toBe(false);
    expect(payload.promptOnly).toBe(false);
    expect('raw' in payload).toBe(false);
  });
});
