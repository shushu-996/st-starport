import { describe, expect, it } from 'vitest';
import {
  anchorToRosterEntry,
  buildRosterAutoExtractPrompt,
  buildRosterJsonExport,
  composeAdaptiveRosterStaticTags,
  detectCharacterFormMode,
  emptyRosterFields,
  extractBaiBaiRosterEntries,
  extractChatu8RosterEntries,
  extractDirectorFloorSnapshots,
  formatRosterForDirectorPrompt,
  inferCharacterNameFromFileName,
  looksLikeBookOrCardTitle,
  makeCardRosterKey,
  makeRosterEntryId,
  matchRosterEntrySearch,
  mergeEffectiveRoster,
  normalizeSubjectSex,
  parseDirectorNewCharacters,
  parseRosterAutoExtractResponse,
  parseRosterJsonImport,
  normalizePresentCharacters,
  resolveSceneCharacters,
  stripConflictingLockedHairTags,
  synthesizeNaturalFaceLock,
  type RosterCharacterEntry,
} from './charRoster';
import {
  applySwipeIllustrationsToMessage,
  buildDirectorPrompt,
  parseAppearanceExtractResponse,
  parseDirectorPlans,
  resolveStylePresetSource,
  resolveSwipeIllustrations,
  syncMessageIllustOnSwipeOrRegen,
  toNaiCharCaptionPrompt,
  validateAndAssemblePrompts,
  BUILTIN_STYLE_PRESETS,
  type MessageIllustration,
} from './illust';

function makeEntry(
  name: string,
  partial: Partial<Omit<RosterCharacterEntry, 'fields'>> & { fields?: Partial<RosterCharacterEntry['fields']> } = {},
): RosterCharacterEntry {
  return {
    id: partial.id ?? makeRosterEntryId(name),
    name,
    aliases: partial.aliases ?? [],
    fields: {
      ...emptyRosterFields(),
      ...(partial.fields ?? {}),
    },
    rawTags: partial.rawTags ?? '',
    nlLock: partial.nlLock ?? '',
    ...(partial.refImage ? { refImage: partial.refImage } : {}),
    source: partial.source ?? 'manual',
    enabled: partial.enabled !== false,
    updatedAt: partial.updatedAt ?? '2026-12-04T20:00:00.000Z',
  };
}

it('normalizes the five-layer continuity fields without polluting legacy character fields', () => {
  expect(normalizePresentCharacters([
    {
      name: '林晚',
      dynamicTags: 'smile, reaching hand',
      continuity: {
        pose: 'standing, leaning forward',
        relativePosition: 'left of 沈砚, facing him',
        temporaryAction: 'passing a cup',
      },
    },
  ])).toEqual([{
    name: '林晚',
    dynamicTags: 'smile, reaching hand',
    continuity: {
      pose: 'standing, leaning forward',
      relativePosition: 'left of 沈砚, facing him',
      temporaryAction: 'passing a cup',
    },
  }]);
});

describe('charRoster — card-shared face-lock library, cover direct lock, on-demand User lock & swipe isolation', () => {
  it('shares cardEntries across same-card chats, locks global-only entries, and supports direct card cover & on-demand User lock', () => {
    expect(makeCardRosterKey('card_a.png', '角色甲')).toContain('card_a.png::rc_');

    const globalAlpha = makeEntry('角色甲', {
      fields: { sex: '1boy', hair: 'short black hair', eyes: 'dark grey eyes', extra: 'silver glasses' },
      source: 'manual',
    });
    const globalBeta = makeEntry('角色乙', {
      fields: { sex: '1boy', hair: 'silver-blonde hair', eyes: 'amber eyes', extra: 'mole under left eye' },
      source: 'manual',
    });
    // 本角色卡共用库覆盖全局同名项；角色乙未在本卡覆盖，保持全局锁定
    const cardAlphaOverride = makeEntry('角色甲', {
      aliases: ['甲先生'],
      fields: { sex: '1boy', hair: 'medium messy black hair', eyes: 'dark grey eyes', extra: 'scar on brow' },
      source: 'manual',
    });

    // 1. 默认 enableUserLock=false 时，不向生图注入 User 固定脸；同时开启 useCardAvatarRef 自动把卡面原图挂给角色甲
    const whenUserOff = mergeEffectiveRoster({
      cardEntries: [cardAlphaOverride],
      globalEntries: [globalAlpha, globalBeta],
      charName: '角色甲',
      useCardAvatarRef: true,
      cardAvatarUrl: '/characters/card_alpha.png',
      enableUserLock: false,
      userAnchor: {
        name: '测试玩家',
        subjectTag: '1girl',
        tags: 'long chestnut hair, emerald eyes, petite',
        outfitTags: 'cream cardigan',
        updatedAt: '2026-12-04T20:00:00.000Z',
      },
      userName: '测试玩家',
    });

    expect(whenUserOff.entries.map((e) => e.name)).toEqual(['角色甲', '角色乙']);
    expect(whenUserOff.entries[0].refImage).toBe('/characters/card_alpha.png');
    expect(whenUserOff.lockedGlobalNames.has('角色乙')).toBe(true);
    expect(whenUserOff.lockedGlobalNames.has('角色甲')).toBe(false);

    // 2. 开启 enableUserLock=true + useUserAvatarRef=true 时，自动注入测试玩家外貌并挂上 User 头像垫图
    const whenUserOn = mergeEffectiveRoster({
      cardEntries: [cardAlphaOverride],
      globalEntries: [globalAlpha, globalBeta],
      enableUserLock: true,
      useUserAvatarRef: true,
      userAvatarUrl: '/User%20Avatars/u1.png',
      userAnchor: {
        name: '测试玩家',
        subjectTag: '1girl',
        tags: 'long chestnut hair, emerald eyes, petite',
        outfitTags: 'cream cardigan',
        updatedAt: '2026-12-04T20:00:00.000Z',
      },
      userName: '测试玩家',
    });

    expect(whenUserOn.entries.map((e) => e.name)).toEqual(['角色甲', '角色乙', '测试玩家']);
    expect(whenUserOn.entries[2].refImage).toBe('/User%20Avatars/u1.png');

    const promptBlock = formatRosterForDirectorPrompt(whenUserOn.entries, whenUserOn.lockedGlobalNames);
    expect(promptBlock).toContain('角色甲（别名/称呼: 甲先生）');
    expect(promptBlock).toContain('角色乙 [全局锁定]');
    expect(promptBlock).toContain('测试玩家');
  });

  it('allows direct card cover face-lock even before any text tags are entered', () => {
    const coverOnly = mergeEffectiveRoster({
      charName: '单人卡主角',
      useCardAvatarRef: true,
      cardAvatarUrl: '/characters/solo_hero.png',
      enableUserLock: false,
    });
    expect(coverOnly.entries).toHaveLength(1);
    expect(coverOnly.entries[0].name).toBe('单人卡主角');
    expect(coverOnly.entries[0].refImage).toBe('/characters/solo_hero.png');
  });

  it('losslessly imports BaiBai global/chat character libraries including per-floor bbiCharChanges ops', () => {
    const store = {
      version: 3,
      entries: [
        {
          name: '学者甲',
          fields: {
            fandom: '',
            sex: '1boy',
            hair: 'neat dark blue hair',
            eyes: 'golden eyes',
            skin: 'pale skin',
            body: 'tall slender',
            extra: 'ear piercing',
            outfit: 'white lab coat',
          },
          raw: '',
          nl: 'A tall pale young man with neat dark-blue hair, golden eyes, and a silver ear piercing.',
        },
      ],
    };

    const mockMessages = [
      {
        swipe_id: 0,
        extra: {
          bbiCharChanges: {
            v: 1,
            swipe: 0,
            ops: [
              {
                kind: 'new',
                name: '助手乙',
                fields: { sex: '1girl', hair: 'high ponytail, brown hair', eyes: 'hazel eyes', extra: 'frameless glasses' },
                raw: '',
                nl: '',
              },
              {
                kind: 'set',
                name: '学者甲',
                field: 'hair',
                value: 'wet messy dark blue hair',
              },
            ],
          },
        },
      },
    ];

    const entries = extractBaiBaiRosterEntries(store, mockMessages);
    expect(entries).toHaveLength(2);
    expect(entries[0].name).toBe('学者甲');
    expect(entries[0].fields.hair).toBe('wet messy dark blue hair');
    expect(entries[0].nlLock).toContain('neat dark-blue hair');
    expect(entries[1].name).toBe('助手乙');
    expect(entries[1].fields.extra).toBe('frameless glasses');
  });

  it('extracts st-chatu8 bananaCharacterPresets triggers, descriptions, and reference image IDs while skipping empty defaults', () => {
    const res = extractChatu8RosterEntries({
      bananaCharacterPresets: {
        默认: {
          triggers: '触发词1|触发词2',
          conversation: { user: { text: '', image: '' }, model: { text: '', image: '' } },
        },
        剑客丙: {
          triggers: '剑客丙|丙大人|小丙',
          conversation: {
            user: {
              text: 'A cold handsome swordsman with long ink-black hair tied in a high crown and crimson eyes.',
              imageId: 'img_swordsman_01',
            },
            model: { text: '' },
          },
        },
      },
    });

    expect(res.entries).toHaveLength(1);
    expect(res.entries[0].name).toBe('剑客丙');
    expect(res.entries[0].aliases).toEqual(['丙大人', '小丙']);
    expect(res.entries[0].fields.sex).toBe('1boy');
    expect(res.entries[0].nlLock).toContain('crimson eyes');
    expect(res.pendingImageIds[res.entries[0].id]).toBe('img_swordsman_01');
  });

  it('parses AI Director newCharacters auto-profiles while filtering card book titles and global-locked names', () => {
    expect(looksLikeBookOrCardTitle('群像测试集_精修世界书_全205章')).toBe(true);
    expect(looksLikeBookOrCardTitle('角色甲')).toBe(false);

    const rawDirector = JSON.stringify({
      scenes: [
        {
          cast: 'both',
          presentCharacters: [
            { name: '角色甲', dynamicTags: 'loosening tie, cold gaze, black suit' },
            { name: '角色乙', dynamicTags: 'leaning on doorframe, smirking, white shirt' },
          ],
          orientation: 'landscape',
          anchorText: '角色甲冷冷抬眸看向倚在门框边的角色乙',
          captionZh: '走廊对峙',
          charDynamicTags: 'cold gaze',
          userDynamicTags: '',
          interactionTags: 'two men facing each other, tension',
          sceneTags: 'luxury corridor, warm chandelier',
          nlSummary: 'In the dimly lit corridor, the two men glare at each other.',
        },
      ],
      newCharacters: [
        {
          name: '群像测试集_精修世界书_全205章',
          sex: '1boy',
          hair: 'black hair',
          eyes: 'black eyes',
        },
        {
          name: '路人',
          sex: '1boy',
          hair: 'brown hair',
          eyes: 'brown eyes',
        },
        {
          name: '角色甲',
          sex: '1boy',
          hair: 'pink hair',
          eyes: 'green eyes',
        },
        {
          name: '角色乙',
          aliases: ['乙少', '阿乙'],
          sex: '1boy',
          hair: 'short tousled raven-black hair, parted bangs',
          eyes: 'narrow dark-amber eyes',
          skin: 'fair skin',
          body: 'tall athletic young man',
          extra: 'tiny mole beneath right eye',
          nlLock: 'A tall fair-skinned young man with tousled raven-black hair, narrow dark-amber eyes, and a tiny mole beneath his right eye.',
        },
      ],
    });

    const created = parseDirectorNewCharacters(rawDirector, {
      lockedGlobalNames: new Set(['角色甲']),
      cardTitleToIgnore: '群像测试集_精修世界书_全205章',
    });

    expect(created).toHaveLength(1);
    expect(created[0].name).toBe('角色乙');
    expect(created[0].aliases).toEqual(['乙少', '阿乙']);
    expect(created[0].fields.extra).toBe('tiny mole beneath right eye');
  });

  it('locks multiple appearing characters in GPT natural-language prompts (including alias hits) and builds NAI multi-character partitions', () => {
    const alpha = makeEntry('角色甲', {
      aliases: ['甲总'],
      fields: {
        sex: '1boy',
        hair: 'neatly combed silver-grey hair',
        eyes: 'sharp ice-blue eyes',
        body: 'tall broad-shouldered man',
        extra: 'gold-rimmed glasses',
      },
      refImage: 'data:image/png;base64,AAA',
    });
    const beta = makeEntry('角色乙', {
      aliases: ['乙少'],
      fields: {
        sex: '1boy',
        hair: 'messy jet-black short hair',
        eyes: 'narrow crimson eyes',
        body: 'tall lean build',
        extra: 'mole under left eye',
      },
      nlLock: 'A tall lean young man with messy jet-black short hair and narrow crimson eyes.',
      refImage: 'data:image/png;base64,BBB',
    });
    const player = makeEntry('测试玩家', {
      fields: {
        sex: '1girl',
        hair: 'long wavy chestnut hair, blunt bangs',
        eyes: 'soft emerald eyes',
      },
    });

    const plan = parseDirectorPlans(
      JSON.stringify({
        cast: 'both',
        orientation: 'landscape',
        anchorText: '甲总摘下手套，冷眼看向推门进来的乙少',
        captionZh: '休息室交锋',
        charDynamicTags: 'taking off leather gloves, black overcoat',
        userDynamicTags: '',
        interactionTags: 'facing each other, dramatic lighting',
        sceneTags: 'vip lounge, night window',
        nlSummary: 'Inside the VIP lounge at night, the two men confront each other by the floor-to-ceiling window.',
      }),
      '甲总摘下手套，冷眼看向推门进来的乙少。窗外霓虹闪烁。',
    )[0];

    const gptAssembled = validateAndAssemblePrompts({
      plan,
      roster: [alpha, beta, player],
      style: BUILTIN_STYLE_PRESETS.find((s) => s.id === 'gpt-cinematic-illust'),
      backend: 'openai',
      oaiModel: 'image-2',
      oaiPromptMode: 'auto',
      charName: '群像世界书卡',
      userName: '测试玩家',
    });

    const lockIdx = gptAssembled.fullPrompt.indexOf('[CHARACTER IDENTITY LOCK');
    const sceneIdx = gptAssembled.fullPrompt.indexOf('Scene:');
    expect(lockIdx).toBeGreaterThan(0);
    expect(sceneIdx).toBeGreaterThan(lockIdx);
    expect(gptAssembled.fullPrompt).toContain('角色甲 (aliases: 甲总)');
    expect(gptAssembled.fullPrompt).toContain('neatly combed silver-grey hair');
    expect(gptAssembled.fullPrompt).toContain('gold-rimmed glasses');
    expect(gptAssembled.fullPrompt).toContain('角色乙 (aliases: 乙少)');
    expect(gptAssembled.fullPrompt).toContain('mole under left eye');
    expect(gptAssembled.fullPrompt).not.toContain('测试玩家');
    expect(gptAssembled.refImages).toEqual([
      { name: '角色甲', imageUrl: 'data:image/png;base64,AAA' },
      { name: '角色乙', imageUrl: 'data:image/png;base64,BBB' },
    ]);

    const trioPlan = {
      ...plan,
      presentCharacters: [
        { name: '角色甲', dynamicTags: 'black suit' },
        { name: '角色乙', dynamicTags: 'white shirt' },
        { name: '测试玩家', dynamicTags: 'evening dress' },
      ],
    };
    const naiTrio = validateAndAssemblePrompts({
      plan: trioPlan,
      roster: [alpha, beta, player],
      backend: 'novelai',
      naiModel: 'nai-diffusion-4-5-full',
      naiUseCharPrompts: true,
    });
    expect(naiTrio.basePrompt).toContain('1girl, 2boys');
    expect(naiTrio.characterPrompts).toHaveLength(3);
    expect(naiTrio.characterPrompts.every((cp) => cp.center.x === 0.5 && cp.center.y === 0.5)).toBe(true);
  });

  it('keeps both characters in NovelAI V4.5 two-person scenes even when User face-lock is disabled or card cover lock has no text tags', () => {
    const lockedChar = makeEntry('角色甲', {
      fields: {
        sex: '1boy',
        hair: 'short silver-grey hair',
        eyes: 'sharp ice-blue eyes',
      },
    });

    // 1. 默认 enableUserLock=false：roster 只有角色甲，没有测试玩家；双人同框绝不能注入 solo，必须补齐 2 个分区且居中 (0.5, 0.5)
    const duoPlan = parseDirectorPlans(
      JSON.stringify({
        cast: 'both',
        orientation: 'landscape',
        anchorText: '角色甲低头握住测试玩家微凉的指尖',
        captionZh: '灯下牵手',
        charDynamicTags: 'solo, gentle smile, black coat',
        userDynamicTags: 'solo, blushing, looking up, cream sweater, chestnut hair',
        interactionTags: 'holding hands, facing each other, upper body',
        sceneTags: 'warm indoor lighting, window',
      }),
      '角色甲低头握住测试玩家微凉的指尖。窗外夜色温柔。',
    )[0];

    const naiDuo = validateAndAssemblePrompts({
      plan: duoPlan,
      roster: [lockedChar],
      userSexHint: '女，20岁，温柔细腻',
      backend: 'novelai',
      naiModel: 'nai-diffusion-4-5-full',
      naiUseCharPrompts: true,
      charName: '角色甲',
      userName: '测试玩家',
    });

    expect(naiDuo.basePrompt).toContain('1girl, 1boy');
    expect(naiDuo.basePrompt).not.toContain('solo');
    expect(naiDuo.characterPrompts).toHaveLength(2);
    expect(naiDuo.characterPrompts[0].prompt).toContain('1boy, short hair, short silver-grey hair, sharp ice-blue eyes, gentle smile, black coat');
    expect(naiDuo.characterPrompts[1].prompt).toContain('1girl, blushing, looking up, cream sweater, chestnut hair');
    expect(naiDuo.characterPrompts[0].center).toEqual({ x: 0.5, y: 0.5 });
    expect(naiDuo.characterPrompts[1].center).toEqual({ x: 0.5, y: 0.5 });

    // 验证发给 NovelAI V4/V4.5/V5 char_captions 的单数主体词转换（对齐官方分区语法，不混入 1boy/1girl/solo）
    expect(toNaiCharCaptionPrompt(naiDuo.characterPrompts[0].prompt)).toBe(
      'boy, short hair, short silver-grey hair, sharp ice-blue eyes, gentle smile, black coat',
    );
    expect(toNaiCharCaptionPrompt(naiDuo.characterPrompts[1].prompt)).toBe(
      'girl, blushing, looking up, cream sweater, chestnut hair',
    );

    // 2. 开启「直接用本卡封面锁脸」(仅 refImage 无文字字段) + 单槽 charAnchor 兜底 + 关闭 User 锁脸
    const coverOnlyState = mergeEffectiveRoster({
      charName: '角色甲',
      useCardAvatarRef: true,
      cardAvatarUrl: '/characters/card_alpha.png',
      enableUserLock: false,
      charAnchor: { name: '角色甲', subjectTag: '1boy', tags: 'silver hair, blue eyes', updatedAt: '2026-12-04T20:00:00Z' },
    });
    const naiCoverDuo = validateAndAssemblePrompts({
      plan: duoPlan,
      roster: coverOnlyState.entries,
      charAnchor: { name: '角色甲', subjectTag: '1boy', tags: 'silver hair, blue eyes', updatedAt: '2026-12-04T20:00:00Z' },
      userSexHint: '少女',
      backend: 'novelai',
      naiModel: 'nai-diffusion-4-5-full',
      naiUseCharPrompts: true,
      charName: '角色甲',
      userName: '测试玩家',
    });
    expect(naiCoverDuo.basePrompt).toContain('1girl, 1boy');
    expect(naiCoverDuo.basePrompt).not.toContain('solo');
    expect(naiCoverDuo.characterPrompts).toHaveLength(2);
    expect(naiCoverDuo.characterPrompts[0].prompt).toContain('1boy, silver hair, blue eyes');
    expect(naiCoverDuo.characterPrompts[1].prompt).toContain('1girl, blushing');

    // 3. 若导演误填 cast: "char" 但 presentCharacters 明确列出了 2 人，自动纠正为双人 'both'
    const mislabeledDuo = parseDirectorPlans(
      JSON.stringify({
        cast: 'char',
        presentCharacters: [
          { name: '角色甲', dynamicTags: 'black suit' },
          { name: '测试玩家', dynamicTags: 'white dress' },
        ],
        anchorText: '角色甲与测试玩家并肩站在露台上',
        captionZh: '露台并肩',
        charDynamicTags: 'black suit',
        userDynamicTags: 'white dress',
        interactionTags: 'standing side by side',
        sceneTags: 'balcony, night sky',
      }),
      '角色甲与测试玩家并肩站在露台上。',
    )[0];
    expect(mislabeledDuo.cast).toBe('both');
  });

  it('builds and parses 1-click full-story roster extraction prompts', () => {
    const built = buildRosterAutoExtractPrompt({
      cardName: '群像世界书版',
      cardDesc: '现代都市群像。',
      worldInfoText: '【角色甲】28岁，银灰短发，冰蓝瞳，金丝眼镜。',
      userName: '测试玩家',
      userDesc: '栗色长卷发，绿瞳少女。',
    });
    expect(built.user).toContain('角色甲');
    expect(built.system).toContain('nlLock');

    const extracted = parseRosterAutoExtractResponse(
      '```json\n{"characters":[{"name":"角色甲","aliases":["甲总"],"sex":"1boy","hair":"short silver-grey hair","eyes":"ice-blue eyes","extra":"gold-rimmed glasses","nlLock":"A tall man with short silver-grey hair, ice-blue eyes, and gold-rimmed glasses."},{"name":"群像世界书版","sex":"1boy","hair":"black hair"}]}\n```',
      '群像世界书版',
    );
    expect(extracted).toHaveLength(1);
    expect(extracted[0].name).toBe('角色甲');
    expect(extracted[0].aliases).toEqual(['甲总']);
  });

  it('isolates illustrations strictly per swipe and strips overswipe ghost clones on Roll / Regenerate', () => {
    const sampleIllust: MessageIllustration = {
      id: 'ill_swipe0_unique',
      createdAt: '2026-12-04T21:00:00Z',
      imageUrl: 'user/images/demo/1.png',
      backend: 'openai',
      model: 'image-2',
      seed: 42,
      width: 1024,
      height: 1024,
      plan: {
        cast: 'char',
        anchorText: '夜雨敲打着老旧站台的铁皮顶棚',
        captionZh: '雨夜站台',
        charDynamicTags: 'umbrella',
        userDynamicTags: '',
        interactionTags: 'upper body',
        sceneTags: 'rain, night',
      },
      assembled: {
        basePrompt: 'test',
        fullPrompt: 'test',
        negativePrompt: '',
        characterPrompts: [],
        warnings: [],
      },
    };

    // 1. 在第 0 版回复 (swipe_id = 0) 生成插图
    const message: Record<string, unknown> = {
      mes: '夜雨敲打着老旧站台的铁皮顶棚，他撑开黑伞静静伫立。\n\n远处传来末班电车的鸣笛声。',
      swipe_id: 0,
      swipes: ['夜雨敲打着老旧站台的铁皮顶棚，他撑开黑伞静静伫立。\n\n远处传来末班电车的鸣笛声。'],
      swipe_info: [{ extra: {} }],
      extra: {},
    };
    applySwipeIllustrationsToMessage(message, [sampleIllust]);
    expect(resolveSwipeIllustrations(message)).toHaveLength(1);

    // 2. 模拟酒馆右滑新 Roll (overswipe → swipe_id = 1)：
    //    即使酒馆 syncMesToSwipe 把 message.extra 里的旧图克隆到了 swipe_info[1].extra，也能识别为旧 Swipe 残影并彻底隐藏！
    message.swipe_id = 1;
    message.mes = '清晨的阳光洒满烘焙坊的木桌，热牛角包散发着黄油香气。';
    (message.swipe_info as Array<Record<string, unknown>>)[1] = {
      extra: structuredClone(message.extra),
    };
    expect(resolveSwipeIllustrations(message)).toEqual([]);

    // 3. 左滑切回第 0 版回复 (swipe_id = 0)：原来的插图完好无损显示！
    message.swipe_id = 0;
    message.mes = '夜雨敲打着老旧站台的铁皮顶棚，他撑开黑伞静静伫立。\n\n远处传来末班电车的鸣笛声。';
    expect(resolveSwipeIllustrations(message)).toHaveLength(1);

    // 4. 在第 0 版局部修改错别字（锚点句仍在）：插图继续保留！
    message.mes = '夜雨敲打着老旧站台的铁皮顶棚，他撑开黑伞静静站着。\n\n远处传来电车的鸣笛与风声。';
    expect(resolveSwipeIllustrations(message)).toHaveLength(1);

    // 5. 点击「重新生成 (regenerate)」原地将第 0 版替换成完全无关的新剧情：旧插图自动清空！
    syncMessageIllustOnSwipeOrRegen(message, { isRegenerate: true, pendingGeneration: true });
    message.mes = '正午的海滩上浪花翻涌，海鸥掠过蔚蓝的天际线。';
    expect(resolveSwipeIllustrations(message)).toEqual([]);

    // 6. 验证传统单槽转换
    const converted = anchorToRosterEntry(
      {
        name: '艾琳',
        subjectTag: '1girl',
        tags: '1girl, solo, masterpiece, long silver hair, blunt bangs, golden eyes, mole under eye, slender',
        outfitTags: 'black gothic dress',
        updatedAt: '2026-12-04T20:00:00Z',
      },
      'char',
      '艾琳',
    )!;
    expect(converted.fields.hair).toBe('long silver hair, blunt bangs');
    expect(synthesizeNaturalFaceLock(converted)).not.toContain('masterpiece');
    expect(resolveSceneCharacters({ cast: 'char', roster: [converted], charName: '艾琳' })).toHaveLength(1);
  });

  it('prevents gender flips, long-to-short hair drift, background NPC hijacking, and style preset source mixing (v2.9.3)', () => {
    // 1. 修复 "female"/"woman" 被误匹配到 "male"/"man" 导致女变男，以及“男，对女主偏执”被误判成女的问题
    expect(parseAppearanceExtractResponse('{"subjectTag":"female","tags":"long black hair","outfitTags":"white dress"}').subjectTag).toBe('1girl');
    expect(parseAppearanceExtractResponse('{"subjectTag":"woman","tags":"wavy hair","outfitTags":""}').subjectTag).toBe('1girl');
    expect(normalizeSubjectSex('男，27岁，对女主极其护短偏执', '1girl')).toBe('1boy');
    expect(normalizeSubjectSex('女，21岁，及腰乌黑长发，比男友矮一个头', '1boy')).toBe('1girl');

    // 2. 锁死长发不被导演动态词里的 short hair 篡改，且反序 "black short hair" 自动补齐标准原子词
    expect(stripConflictingLockedHairTags('smiling, short hair, bob cut, white sweater', 'long black hair, hime cut')).toBe(
      'smiling, white sweater',
    );
    const maleLead = makeEntry('角色甲', {
      fields: { sex: '1boy', hair: 'black short hair', eyes: 'amber eyes' },
    });
    const shavedNpc = makeEntry('配角大师兄', {
      fields: { sex: '1boy', hair: 'shaved head', eyes: 'brown eyes' },
    });

    // 3. 1男1女双人戏里顺嘴提到场外光头男配名字时，绝不把场外男配抓进来顶替长发女 User（防双男乱窜！）
    const sceneHits = resolveSceneCharacters({
      cast: 'both',
      presentCharacters: [
        { name: '角色甲', dynamicTags: 'holding lantern' },
        { name: '测试玩家', dynamicTags: 'long black hair, white shawl' },
      ],
      anchorText: '角色甲替测试玩家拢紧披肩',
      paragraphText: '角色甲替测试玩家拢紧披肩，轻声提起配角大师兄方才送来的热茶。',
      captionZh: '夜廊拢肩',
      roster: [maleLead, shavedNpc],
      charName: '群像测试卡',
      userName: '测试玩家',
    });
    expect(sceneHits.map((s) => s.entry.name)).toEqual(['角色甲']);

    const assembledGpt = validateAndAssemblePrompts({
      plan: {
        cast: 'both',
        presentCharacters: [
          { name: '角色甲', dynamicTags: 'holding lantern' },
          { name: '测试玩家', dynamicTags: 'long black hair, white shawl' },
        ],
        anchorText: '角色甲替测试玩家拢紧披肩',
        captionZh: '夜廊拢肩',
        charDynamicTags: 'holding lantern',
        userDynamicTags: 'long black hair, white shawl, blushing',
        interactionTags: 'close together',
        sceneTags: 'corridor, warm lantern light',
        nlSummary: 'Under the lantern light, he drapes the white shawl over her shoulders.',
      },
      roster: [maleLead, shavedNpc],
      userPersonaDesc: '女，及腰乌黑长发，杏眼白肤',
      backend: 'openai',
      oaiModel: 'image-2',
      charName: '群像测试卡',
      userName: '测试玩家',
    });
    expect(assembledGpt.fullPrompt).toContain('角色甲');
    expect(assembledGpt.fullPrompt).toContain('测试玩家: female');
    expect(assembledGpt.fullPrompt).toContain('long black hair');
    expect(assembledGpt.fullPrompt).not.toContain('配角大师兄');

    // 4. 导演提示词完整携带 User 人设描述、角色卡描述与激活世界书上下文（柏宝绘对齐：分层移入 system 避免触发中转 user 审核）
    const dir = buildDirectorPrompt({
      messageText: '他低头看向怀里的你。',
      charName: '角色甲',
      userName: '测试玩家',
      cardDesc: '角色甲：黑短发高大青年。',
      userPersonaDesc: '测试玩家：女性，及腰乌黑长卷发。',
      worldInfoContext: '【人物设定】角色甲常穿深色风衣。',
    });
    expect(dir.system).toContain('及腰乌黑长卷发');
    expect(dir.system).toContain('黑短发高大青年');
    expect(dir.system).toContain('常穿深色风衣');
    expect(dir.user).not.toContain('及腰乌黑长卷发');
    expect(dir.messages[0]?.role).toBe('system');
    expect(dir.messages[dir.messages.length - 1]?.role).toBe('user');

    // 5. 画师串来源精准区分（即使早期导入写成 custom 的 chatu8_* 也自动归回 chatu8）
    expect(resolveStylePresetSource({ id: 'chatu8_1oqaybu', source: 'custom' })).toBe('chatu8');
    expect(resolveStylePresetSource({ id: 'bb_art_123', source: 'baibai' })).toBe('baibai');
    expect(resolveStylePresetSource({ id: 'my_own_1', source: 'custom' })).toBe('custom');
  });

  it('infers clean character names from image filenames, filters roster search, and imports/exports StarMap, BaiBai, and Chatu8 character packs', () => {
    expect(inferCharacterNameFromFileName('沈砚_20261205_142033.png')).toBe('沈砚');
    expect(inferCharacterNameFromFileName('苏晚 (2).webp')).toBe('苏晚');
    expect(inferCharacterNameFromFileName('illust_20261205_120000_123.png')).toBe('');
    expect(inferCharacterNameFromFileName('微信图片_20261205120000.jpg')).toBe('');

    const charA = makeEntry('沈砚', {
      aliases: ['沈总', '砚哥'],
      fields: { sex: '1boy', hair: 'short black hair', eyes: 'golden eyes', extra: 'silver glasses' },
      refImage: 'user/images/shen.png',
    });
    expect(matchRosterEntrySearch(charA, '砚哥')).toBe(true);
    expect(matchRosterEntrySearch(charA, 'golden')).toBe(true);
    expect(matchRosterEntrySearch(charA, 'pink hair')).toBe(false);

    // 导出并重新导入星港标准 JSON
    const exported = buildRosterJsonExport([charA], 'global');
    const reimported = parseRosterJsonImport(exported);
    expect(reimported).toHaveLength(1);
    expect(reimported[0].name).toBe('沈砚');
    expect(reimported[0].aliases).toEqual(['沈总', '砚哥']);
    expect(reimported[0].refImage).toBe('user/images/shen.png');

    // 直接导入智绘姬纯参考图角色预设字典
    const c8Imported = parseRosterJsonImport(
      JSON.stringify({
        阿黎: {
          triggers: '阿黎|小黎',
          conversation: {
            user: { text: '', image: 'data:image/png;base64,iVBORw0KGgo=' },
          },
        },
      }),
    );
    expect(c8Imported).toHaveLength(1);
    expect(c8Imported[0].name).toBe('阿黎');
    expect(c8Imported[0].aliases).toEqual(['小黎']);
    expect(c8Imported[0].refImage).toBe('data:image/png;base64,iVBORw0KGgo=');
  });

  it('performs morphological state-aware character prompt rewriting for animal transformation, age shift, chibi, hairstyle disguise, and permanent changes (v3.5.18)', () => {
    const maleLead = makeEntry('沈清晏', {
      fields: {
        sex: '1boy',
        hair: 'long silver hair',
        eyes: 'golden eyes',
        skin: 'pale skin',
        body: 'tall, muscular, broad shoulders, mature male',
        extra: 'silver glasses, small scar on brow',
        outfit: 'black trench coat, white dress shirt, black tie',
      },
      refImage: 'user/images/shen_human.png',
    });
    const heroine = makeEntry('林晚', {
      fields: {
        sex: '1girl',
        hair: 'very long black hair, hime cut',
        eyes: 'emerald eyes',
        body: 'tall, mature female, large breasts, long legs',
        extra: 'mole under eye, red hair ribbon',
        outfit: 'navy office blazer, pencil skirt',
      },
      refImage: 'user/images/lin_human.png',
    });

    // 1) 单人完全兽化（变成小猫）：彻底剔除 1boy/tall/muscular/long hair/旧风衣，继承 golden eyes + silver fur + 小配饰，且 GPT 不垫入人类肖像图
    const soloAnimalNai = validateAndAssemblePrompts({
      plan: {
        cast: 'char',
        anchorText: '沈清晏在一阵白雾后缩成了一只毛茸茸的猫咪',
        captionZh: '魔药变猫',
        charDynamicTags: 'boy, fluffy kitten, curled up, peeking out from oversized black coat, surprised',
        userDynamicTags: '',
        interactionTags: 'close-up, from above',
        sceneTags: 'oversized black trench coat piled on wooden floor, fallen eyeglasses beside paws, indoor lighting',
        presentCharacters: [
          {
            name: '沈清晏',
            form: 'full_animal',
            dynamicTags: 'boy, fluffy kitten, curled up, peeking out from oversized black coat, surprised',
          },
        ],
      },
      roster: [maleLead],
      charName: '沈清晏',
      backend: 'novelai',
      naiModel: 'nai-diffusion-4-5-full',
      naiUseCharPrompts: true,
    });
    expect(soloAnimalNai.basePrompt).toContain('no humans, animal focus');
    expect(soloAnimalNai.basePrompt).not.toContain('1boy');
    expect(soloAnimalNai.characterPrompts).toHaveLength(1);
    const catPartition = toNaiCharCaptionPrompt(soloAnimalNai.characterPrompts[0].prompt);
    expect(catPartition).toContain('golden eyes');
    expect(catPartition).toContain('silver fur');
    expect(catPartition).toContain('fluffy kitten');
    expect(catPartition).not.toMatch(/\b(?:1boy|boy|tall|muscular|broad shoulders|long silver hair|white dress shirt)\b/i);

    const soloAnimalGpt = validateAndAssemblePrompts({
      plan: {
        cast: 'char',
        anchorText: '沈清晏变成了一只小猫',
        captionZh: '魔药变猫',
        charDynamicTags: 'fluffy kitten, curled up in oversized coat',
        userDynamicTags: '',
        interactionTags: 'close-up',
        sceneTags: 'wooden floor',
        presentCharacters: [
          { name: '沈清晏', dynamicTags: 'fluffy kitten, feral, curled up in oversized coat' },
        ],
      },
      roster: [maleLead],
      charName: '沈清晏',
      backend: 'openai',
      oaiModel: 'image-2',
    });
    expect(soloAnimalGpt.refImages).toBeUndefined();
    expect(soloAnimalGpt.fullPrompt).toContain('Transformed non-human animal form');
    expect(soloAnimalGpt.fullPrompt).not.toContain('Bound to Reference Portrait');
    expect(soloAnimalGpt.fullPrompt).not.toContain('muscular');

    // 2) 双人同框（女主常态人形抱着变猫的男主）：顶层人数为 1girl, animal，仅保留女主的参考立绘垫图
    const duoHumanAndCatNai = validateAndAssemblePrompts({
      plan: {
        cast: 'both',
        anchorText: '林晚弯腰抱起变成小猫的沈清晏',
        captionZh: '抱起变猫的他',
        charDynamicTags: 'fluffy kitten, resting in arms, narrowed eyes',
        userDynamicTags: 'holding cat, gentle smile, looking down',
        interactionTags: 'upper body, holding animal',
        sceneTags: 'living room, oversized coat piled on floor',
        presentCharacters: [
          { name: '林晚', form: 'normal', dynamicTags: 'smile, looking down, white cardigan' },
          { name: '沈清晏', form: 'full_animal', dynamicTags: 'fluffy kitten, resting in arms, narrowed eyes' },
        ],
      },
      roster: [maleLead, heroine],
      charName: '沈清晏',
      userName: '林晚',
      backend: 'novelai',
      naiModel: 'nai-diffusion-4-5-full',
      naiUseCharPrompts: true,
    });
    expect(duoHumanAndCatNai.basePrompt).toContain('1girl, animal');
    expect(duoHumanAndCatNai.basePrompt).not.toContain('1boy');
    expect(duoHumanAndCatNai.basePrompt).not.toContain('solo');
    expect(duoHumanAndCatNai.refImages).toEqual([{ name: '林晚', imageUrl: 'user/images/lin_human.png' }]);

    // 3) 防误判：常态人类角色怀里抱着一只宠物小猫时，绝不能误判成 full_animal！
    expect(
      detectCharacterFormMode({
        dynamicTags: 'smile, looking at viewer, holding a cute white kitten, white sweater',
      }),
    ).toBe('normal');

    // 4) 幼年化（age_shift）与 Q版（chibi）：剥离 tall / mature / large breasts 等冲突成人体态词，保留发色瞳色与泪痣
    const deAgedNai = validateAndAssemblePrompts({
      plan: {
        cast: 'char',
        anchorText: '林晚变成了五岁的小女孩',
        captionZh: '童年回溯',
        charDynamicTags: 'young child, little girl, oversized shirt, surprised, looking up',
        userDynamicTags: '',
        interactionTags: 'full body, from above',
        sceneTags: 'bedroom',
        presentCharacters: [
          { name: '林晚', dynamicTags: 'young child, little girl, oversized shirt, surprised, looking up' },
        ],
      },
      roster: [heroine],
      charName: '林晚',
      backend: 'novelai',
      naiModel: 'nai-diffusion-4-5-full',
    });
    expect(deAgedNai.fullPrompt).toContain('emerald eyes');
    expect(deAgedNai.fullPrompt).toContain('mole under eye');
    expect(deAgedNai.fullPrompt).not.toMatch(/\b(?:tall|mature female|large breasts|long legs|navy office blazer)\b/i);

    // 5) 伪装剪短/盘发（outfit_hair）：保留原发色兜底，不再硬塞冲突旧发长或误删新短发 Tag
    expect(
      composeAdaptiveRosterStaticTags(heroine, 'outfit_hair', 'short hair, bob cut, black hoodie, serious, looking away'),
    ).toContain('black hair');
    expect(
      composeAdaptiveRosterStaticTags(heroine, 'outfit_hair', 'short hair, bob cut, black hoodie, serious, looking away'),
    ).not.toContain('very long');
    const disguisedNai = validateAndAssemblePrompts({
      plan: {
        cast: 'char',
        anchorText: '林晚戴上短假发伪装潜入',
        captionZh: '短发潜入',
        charDynamicTags: 'short hair, bob cut, black hoodie, serious, looking away',
        userDynamicTags: '',
        interactionTags: 'upper body',
        sceneTags: 'night street',
        presentCharacters: [
          { name: '林晚', form: 'outfit_hair', dynamicTags: 'short hair, bob cut, black hoodie, serious, looking away' },
        ],
      },
      roster: [heroine],
      charName: '林晚',
      backend: 'novelai',
      naiModel: 'nai-diffusion-4-5-full',
    });
    expect(disguisedNai.fullPrompt).toContain('short hair');
    expect(disguisedNai.fullPrompt).toContain('bob cut');
    expect(disguisedNai.fullPrompt).not.toContain('very long black hair');

    // 6) 楼层演进快照：吸收永久 changes（且保护 [全局锁定] 角色），临时变身绝不污染永久常服台账
    const rawWithChangesAndAnimal = JSON.stringify({
      scenes: [
        {
          cast: 'both',
          captionZh: '断发与变猫',
          presentCharacters: [
            { name: '林晚', form: 'outfit_hair', dynamicTags: 'short black hair, white shirt, serious, looking ahead' },
            { name: '沈清晏', form: 'full_animal', dynamicTags: 'fluffy silver kitten, collar with bell' },
          ],
        },
      ],
      changes: [
        { name: '林晚', field: 'hair', value: 'short black hair, bob cut' },
        { name: '沈清晏', field: 'hair', value: 'bald' },
      ],
    });
    const parsedPlans = parseDirectorPlans(rawWithChangesAndAnimal, '林晚挥剑斩断长发。');
    const lockedSet = new Set<string>(['沈清晏']);
    const deltas = extractDirectorFloorSnapshots(
      rawWithChangesAndAnimal,
      parsedPlans,
      [maleLead, heroine],
      12,
      lockedSet,
    );
    // 沈清晏既处于 [全局锁定] 又处于 full_animal 临时变身，绝不写入楼层持久快照；林晚记录剪发与白衬衫
    expect(deltas).toHaveLength(1);
    expect(deltas[0].name).toBe('林晚');
    expect(deltas[0].snap.hair).toBe('short black hair, bob cut');
    expect(deltas[0].snap.outfit).toContain('white shirt');
  });

  it('guards strictly against new prompt pollution and false-positive form misfires on normal scenes (v3.5.19)', () => {
    const heroine = makeEntry('林晚', {
      fields: {
        sex: '1girl',
        hair: 'very long black hair, blunt bangs, hime cut',
        eyes: 'emerald eyes, long eyelashes',
        body: 'tall, mature female, large breasts, long legs',
        extra: 'silver glasses, scar across chest',
        outfit: 'navy office blazer, pencil skirt',
      },
      refImage: 'user/images/lin_human.png',
    });

    // 1) 常态防短发漂移零退化：未显式标 form="outfit_hair" 时，弱副 API 幻觉出的 short hair 仍被 100% 拦截，且刘海/姬发式/常服毫发无损
    const normalAntiDrift = validateAndAssemblePrompts({
      plan: {
        cast: 'char',
        anchorText: '林晚站在办公室窗前微笑',
        captionZh: '窗前微笑',
        charDynamicTags: 'short hair, bob cut, smile, looking at viewer',
        userDynamicTags: '',
        interactionTags: 'upper body',
        sceneTags: 'office, window light',
        presentCharacters: [{ name: '林晚', dynamicTags: 'short hair, bob cut, smile, looking at viewer' }],
      },
      roster: [heroine],
      charName: '林晚',
      backend: 'novelai',
      naiModel: 'nai-diffusion-4-5-full',
    });
    expect(normalAntiDrift.fullPrompt).toContain('very long black hair');
    expect(normalAntiDrift.fullPrompt).toContain('blunt bangs');
    expect(normalAntiDrift.fullPrompt).toContain('hime cut');
    expect(normalAntiDrift.fullPrompt).toContain('navy office blazer');
    expect(normalAntiDrift.fullPrompt).not.toContain('short hair');

    // 2) 毛领大衣（white fur collar / fur trim）与猫玩偶（cat plushie）绝不误判为 full_animal
    expect(
      detectCharacterFormMode({
        dynamicTags: 'white fur collar, faux fur, fur trim, holding cat plushie, serious, looking at viewer',
      }),
    ).toBe('normal');

    // 3) 浅蓝吊带睡裙（baby blue / babydoll）与“怀抱小孩”绝不误判为 age_shift（成人体态词完整保留）
    expect(
      detectCharacterFormMode({
        dynamicTags: 'baby blue dress, babydoll, holding a young child, smile, looking down',
        nl: 'She gently holds a baby in her arms while talking to an old man.',
      }),
    ).toBe('normal');
    const babyBlueAssembled = validateAndAssemblePrompts({
      plan: {
        cast: 'char',
        anchorText: '林晚穿着浅蓝色睡裙',
        captionZh: '浅蓝睡裙',
        charDynamicTags: 'baby blue dress, smile, looking at viewer',
        userDynamicTags: '',
        interactionTags: 'full body',
        sceneTags: 'bedroom',
        presentCharacters: [{ name: '林晚', dynamicTags: 'baby blue dress, smile, looking at viewer' }],
      },
      roster: [heroine],
      charName: '林晚',
      backend: 'novelai',
      naiModel: 'nai-diffusion-4-5-full',
    });
    expect(babyBlueAssembled.fullPrompt).toContain('large breasts');
    expect(babyBlueAssembled.fullPrompt).toContain('tall');

    // 4) 原生狐耳/兽耳角色卡在日常楼层保持 normal，绝不丢默认常服、不断穿搭快照时间线
    const innateFoxGirl = makeEntry('涂山铃', {
      fields: {
        sex: '1girl',
        hair: 'long white hair',
        eyes: 'amber eyes',
        body: 'slender',
        extra: 'fox ears, fluffy fox tail',
        outfit: 'red miko kimono, white kosode',
      },
    });
    expect(
      detectCharacterFormMode({
        dynamicTags: 'fox ears, fox tail, grin, looking at viewer',
        baseEntry: innateFoxGirl,
      }),
    ).toBe('normal');
    const foxAssembled = validateAndAssemblePrompts({
      plan: {
        cast: 'char',
        anchorText: '涂山铃晃了晃狐狸耳朵',
        captionZh: '狐耳少女',
        charDynamicTags: 'fox ears, grin, looking at viewer',
        userDynamicTags: '',
        interactionTags: 'upper body',
        sceneTags: 'shrine',
        presentCharacters: [{ name: '涂山铃', dynamicTags: 'fox ears, grin, looking at viewer' }],
      },
      roster: [innateFoxGirl],
      charName: '涂山铃',
      backend: 'novelai',
      naiModel: 'nai-diffusion-4-5-full',
    });
    expect(foxAssembled.fullPrompt).toContain('red miko kimono');

    // 5) 完全兽化时不自动把 glasses / scar across chest / long eyelashes 硬塞到猫咪脸上（防与地上掉落眼镜重复成两副或诱发人类胸耳）
    const catStatic = composeAdaptiveRosterStaticTags(heroine, 'full_animal', 'fluffy kitten, sitting');
    expect(catStatic).toContain('emerald eyes');
    expect(catStatic).toContain('black fur');
    expect(catStatic).not.toMatch(/glasses|scar|eyelashes/i);

    // 6) changes 台账防污染：拒绝把临时湿发/凌乱（wet hair, messy hair）写进永久快照，且漏写颜色的剪短发自动补回原发色
    const wetHairJson = JSON.stringify({
      scenes: [{ cast: 'char', presentCharacters: [{ name: '林晚', dynamicTags: 'wet hair, smile' }] }],
      changes: [{ name: '林晚', field: 'hair', value: 'wet hair, messy hair' }],
    });
    expect(extractDirectorFloorSnapshots(wetHairJson, parseDirectorPlans(wetHairJson, '雨夜'), [heroine], 5)).toEqual([]);

    const colorlessCutJson = JSON.stringify({
      scenes: [{ cast: 'char', presentCharacters: [{ name: '林晚', form: 'outfit_hair', dynamicTags: 'short hair, smile' }] }],
      changes: [{ name: '林晚', field: 'hair', value: 'short hair, bob cut' }],
    });
    const cutDeltas = extractDirectorFloorSnapshots(colorlessCutJson, parseDirectorPlans(colorlessCutJson, '断发'), [heroine], 6);
    expect(cutDeltas[0].snap.hair).toBe('black hair, short hair, bob cut');
  });
});
