import { describe, expect, it } from 'vitest';
import {
  applyBonusLibrarySelectiveImport,
  applyDirectorPresetsSelectiveImport,
  applyStylePresetsImportPlan,
  buildBonusDirectorInstruction,
  buildSameRoundBonusInstruction,
  BUILTIN_BONUS_THEMES,
  directorPresetsDefaults,
  drawRandomBonusThemes,
  extractBaiBaiMigrationData,
  FLUFFY_ANIMAL_SPECIES_POOL,
  hasIncomingCustomBonusCategories,
  isBuiltinBonusEdited,
  isFullAnimalBonusTheme,
  isHornedFantasyBonusTheme,
  isMultiPanelBonusTheme,
  listBonusBackupSelectableItems,
  listResolvedBonusThemes,
  normalizeBonusSettings,
  parseBonusLibraryBackup,
  parseSameRoundBonusEntries,
  parseStylePresetsJsonImport,
  resolveInitialBonusCast,
  saveBonusCastMemory,
  serializeBonusLibraryBackup,
  setSingleBonusThemeEnabled,
  stripLeakedDirectorComicTags,
  suggestBonusImportCategoryName,
  validateAndAssemblePrompts,
} from './illust';
import type { RosterCharacterEntry } from './charRoster';
import {
  computeStickyCollapseScrollTop,
  shouldCompensateStickyCollapse,
} from './stickyScroll';

describe('illustBonus (R3 32-preset parity), dual-track parsing, selective backups & sticky scroll', () => {
  it('provides 32 R3 built-in bonus themes, migrates legacy sp_bn_* overrides, and cleans toggle-only overrides', () => {
    expect(BUILTIN_BONUS_THEMES.length).toBe(32);
    expect(FLUFFY_ANIMAL_SPECIES_POOL.length).toBe(25);
    const baseCfg = normalizeBonusSettings({ allowNsfwInRandom: false });
    expect(baseCfg.dropChance).toBe(35);
    expect(baseCfg.apiMode).toBe('same_round');

    // Random pool excludes intimate category when allowNsfwInRandom is false
    for (let i = 0; i < 25; i++) {
      const picks = drawRandomBonusThemes(baseCfg, { count: 2 });
      expect(picks).toHaveLength(2);
      expect(picks.every((p) => p.category !== 'intimate')).toBe(true);
    }

    // Explicit categoryFilter = 'intimate' draws intimate themes even when global allowNsfwInRandom is false
    const intimatePicks = drawRandomBonusThemes(baseCfg, {
      count: 2,
      categoryFilter: 'intimate',
    });
    expect(intimatePicks).toHaveLength(2);
    expect(intimatePicks.every((p) => p.category === 'intimate')).toBe(true);

    // Recent cooldown avoids repeating themes when fresh ones remain
    const allEd = BUILTIN_BONUS_THEMES.filter((t) => t.category === 'editorial');
    const recent = allEd.slice(0, 7).map((t) => t.id);
    const freshPick = drawRandomBonusThemes(
      { ...baseCfg, recentThemeIds: recent },
      { count: 1, categoryFilter: 'editorial' },
    );
    expect(freshPick).toHaveLength(1);
    expect(freshPick[0].id).toBe(allEd[7].id);

    // Legacy sp_bn_* override migrates seamlessly to bn_* and toggling off/on prunes empty override
    const migrated = normalizeBonusSettings({
      builtinOverrides: {
        sp_bn_ed_magazine: { name: '私人高定封面' },
      },
    });
    expect(migrated.builtinOverrides.bn_magazine_cover?.name).toBe('私人高定封面');
    expect(isBuiltinBonusEdited(migrated, 'bn_magazine_cover')).toBe(true);

    const magTheme = BUILTIN_BONUS_THEMES.find((t) => t.id === 'bn_scrapbook')!;
    const toggledOff = setSingleBonusThemeEnabled(baseCfg, magTheme, false);
    expect(toggledOff.builtinOverrides.bn_scrapbook?.enabled).toBe(false);
    expect(isBuiltinBonusEdited(toggledOff, 'bn_scrapbook')).toBe(false);
    const toggledBackOn = setSingleBonusThemeEnabled(toggledOff, magTheme, true);
    expect(toggledBackOn.builtinOverrides.bn_scrapbook).toBeUndefined();
  });

  it('builds bonus director instructions with per-character 25-species roulette, useStoryMood=false, and cast memory', () => {
    const fluffy = BUILTIN_BONUS_THEMES.find((t) => t.id === 'bn_fluffy_animal')!;
    const inst = buildBonusDirectorInstruction({
      themes: [fluffy],
      selectedCastNames: ['陆沉', '我'],
      guestCast: [{ name: '白团子', appearanceTags: 'white kitten' }],
      useStoryMood: false,
      customNote: '想要在壁炉地毯上打滚',
      rng: () => 0.15,
    });
    expect(inst).toContain('严格生成 1 张特典卡');
    expect(inst).toContain('独立平行番外拍摄模式');
    expect(inst).toContain('陆沉、我、白团子');
    expect(inst).toContain('陆沉 →');
    expect(inst).toContain('我 →');
    expect(inst).toContain('想要在壁炉地毯上打滚');
    expect(inst).toContain('禁止输出 `newCharacters`');

    // Cast memory remembers explicit empty scenery selection and filters deleted characters
    saveBonusCastMemory('char1::chatA', [], []);
    const emptyMem = resolveInitialBonusCast({
      chatKey: 'char1::chatA',
      availableNames: ['陆沉', '我'],
      floorText: '陆沉看向我。',
    });
    expect(emptyMem.fromMemory).toBe(true);
    expect(emptyMem.explicitEmpty).toBe(true);
    expect(emptyMem.selectedNames).toEqual([]);

    saveBonusCastMemory('char1::chatB', ['陆沉', '已删路人'], [{ name: '客串A', appearanceTags: 'tall' }]);
    const hitMem = resolveInitialBonusCast({
      chatKey: 'char1::chatB',
      availableNames: ['陆沉', '我'],
      floorText: '今天天气真好。',
    });
    expect(hitMem.fromMemory).toBe(true);
    expect(hitMem.selectedNames).toEqual(['陆沉']);
    expect(hitMem.guestCast[0].name).toBe('客串A');
  });

  it('parses same-round bonus JSON tolerantly without breaking story scenes and strips leaked comic tags', () => {
    const cinema = BUILTIN_BONUS_THEMES.find((t) => t.id === 'bn_cinema_still')!;
    const purikura = BUILTIN_BONUS_THEMES.find((t) => t.id === 'bn_purikura_4cut')!;
    const promptNote = buildSameRoundBonusInstruction({
      themes: [cinema, purikura],
      wantNaturalLanguage: true,
      comicDirectorActive: true,
    });
    expect(promptNote).toContain('"bonus"');
    expect(promptNote).toContain('bn_cinema_still');
    expect(promptNote).toContain('bn_purikura_4cut');
    expect(promptNote).toContain('严禁因 `"bonus"` 番外');

    const rawLlm = JSON.stringify({
      scenes: [{ cast: 'char', captionZh: '正文分镜', interactionTags: '1.15::comic::', sceneTags: 'indoor' }],
      bonus: [
        {
          presetId: 'bn_cinema_still',
          cast: 'both',
          captionZh: '霓虹雨夜擦肩而过的余温',
          presentCharacters: [
            { name: '陆沉', dynamicTags: 'boy, vintage trench coat', nl: 'He stands under emerald neon.' },
            { name: '我', dynamicTags: 'girl, silk shirt' },
          ],
          interactionTags: '1.15::comic::, multiple panels, medium shot, motion blur',
          sceneTags: 'diagonal split, Hong Kong neon street, 35mm film grain',
          nlSummary: 'A moody Wong Kar-wai cinema frame.',
        },
        {
          presetId: 'bn_purikura_4cut',
          cast: 'char',
          note: '拍贴机里的四格鬼脸',
          tag: 'horizontal photo booth four-cut strip, multiple views, playful wink',
        },
      ],
    });
    const parsed = parseSameRoundBonusEntries(rawLlm, [cinema, purikura], { wantNaturalLanguage: true });
    expect(parsed).toHaveLength(2);
    expect(parsed[0].theme.id).toBe('bn_cinema_still');
    expect(parsed[0].interactionTags).toBe('medium shot, motion blur');
    expect(parsed[0].sceneTags).toBe('Hong Kong neon street, 35mm film grain');
    expect(parsed[1].theme.id).toBe('bn_purikura_4cut');
    expect(parsed[1].orientation).toBe('landscape');
    expect(parsed[1].sceneTags).toContain('multiple views');

    // Missing bonus array returns empty array silently
    expect(parseSameRoundBonusEntries('{"scenes":[]}', [cinema])).toEqual([]);
  });

  it('supports R3 v2 baibai-bonus-presets library backups, category anti-explosion strategy, and style/director backups', () => {
    // 1. R3 bbi-artist-backup JSON maps boundParams, momo -> gaze_duo, and boundQuickVibeGroup.name
    const r3ArtistJson = JSON.stringify({
      format: 'bbi-artist-backup',
      version: 1,
      artists: [
        {
          name: '清冷电影串',
          prompt: 'artist:ask_(askzy)',
          quality: 'masterpiece',
          negative: 'lowres',
          tags: ['厚涂', '冷光'],
          boundParams: { sampler: 'k_euler_ancestral', steps: 28, scale: 5.5 },
          boundDirectorMode: 'momo',
          boundQuickVibeGroup: { id: 'vg_1', name: '夜景霓虹', items: [] },
        },
      ],
    });
    const parsedStyles = parseStylePresetsJsonImport(r3ArtistJson);
    expect(parsedStyles[0].boundRecipe).toEqual({
      sampler: 'k_euler_ancestral',
      steps: 28,
      cfgScale: 5.5,
      directorModeId: 'gaze_duo',
      vibeGroup: '夜景霓虹',
    });
    const mergedStyles = applyStylePresetsImportPlan({ s1: { ...parsedStyles[0], id: 's1' } }, parsedStyles, {
      selectedIds: new Set([parsedStyles[0].id]),
      mode: 'merge',
      dupStrategy: 'copy',
    });
    expect(Object.values(mergedStyles.nextMap).map((s) => s.name)).toContain('清冷电影串 副本');

    // 2. Selective director modes import preserves activeModeId
    const dpRes = applyDirectorPresetsSelectiveImport(
      { ...directorPresetsDefaults(), activeModeId: 'comic', customModes: [{ id: 'dm_1', name: '电影特写', spec: 'old' }] },
      { ...directorPresetsDefaults(), activeModeId: 'gaze_u', customModes: [{ id: 'dm_a', name: '电影特写', spec: 'new' }] },
      { selectedKeys: new Set(['cm:dm_a']), mode: 'merge', dupStrategy: 'copy' },
    );
    expect(dpRes.next.activeModeId).toBe('comic');
    expect(dpRes.next.customModes.map((m) => m.name)).toEqual(['电影特写', '电影特写 副本']);

    // 3. R3 v2 `library` envelope + builtinOverrides on bn_* + single-category collapse anti-explosion
    const r3V2Json = JSON.stringify({
      type: 'baibai-bonus-presets',
      version: 2,
      exportedAt: '2026-12-09T00:00:00.000Z',
      library: {
        builtinOverrides: {
          bn_magazine_cover: { name: '冬雪高定封面特辑', prompt: 'custom haute couture cover' },
        },
        customCategories: [
          { id: 'bn_cat_1', name: '古风节气', baseCategory: 'au' },
          { id: 'bn_cat_2', name: '校园青春', baseCategory: 'daily' },
        ],
        customPresets: [
          {
            id: 'bn_c1',
            name: '上元灯会',
            category: 'bn_cat_1',
            restyleOutfit: true,
            orientation: 'portrait',
            enabled: true,
            prompt: 'lantern night',
          },
          {
            id: 'bn_c2',
            name: '天台午睡',
            category: 'bn_cat_2',
            restyleOutfit: true,
            orientation: 'auto',
            enabled: true,
            prompt: 'rooftop nap',
          },
          {
            id: 'bn_c3',
            name: '微醺私语',
            category: 'nsfw',
            restyleOutfit: false,
            orientation: 'auto',
            enabled: true,
            prompt: 'close whisper',
          },
        ],
      },
    });
    const parsedV2 = parseBonusLibraryBackup(r3V2Json);
    expect(hasIncomingCustomBonusCategories(parsedV2)).toBe(true);
    expect(suggestBonusImportCategoryName('柏宝绘_画集特典词库_夏日特辑_2026-12-09.json')).toBe('夏日特辑');

    const singleCollapsed = applyBonusLibrarySelectiveImport(undefined, parsedV2, {
      mode: 'merge',
      dupStrategy: 'overwrite',
      categoryStrategy: 'single',
      singleCategoryName: '冬雪合集',
      singleCategoryBase: 'daily',
    });
    expect(singleCollapsed.createdCategories).toBe(1);
    expect(singleCollapsed.next.customCategories).toHaveLength(1);
    expect(singleCollapsed.next.customCategories[0].name).toBe('冬雪合集');
    expect(singleCollapsed.next.builtinOverrides.bn_magazine_cover?.name).toBe('冬雪高定封面特辑');

    const exportedJson = serializeBonusLibraryBackup(singleCollapsed.next, new Set(['ct:bn_c1']));
    expect(parseBonusLibraryBackup(exportedJson).customThemes.map((t) => t.name)).toEqual(['上元灯会']);
  });

  it('strips default roster outfit on restyleOutfit bonus cards and exempts horned fantasy AU from anti-horn guard', () => {
    const entry: RosterCharacterEntry = {
      id: 'rc_luchen',
      name: '陆沉',
      aliases: [],
      fields: {
        fandom: '',
        sex: '1boy',
        hair: 'black hair',
        eyes: 'red eyes',
        skin: '',
        body: '',
        extra: '',
        outfit: 'school uniform, black blazer, loafers',
      },
      rawTags: '',
      nlLock: '',
      enabled: true,
      updatedAt: '2026-12-09T00:00:00.000Z',
    };

    const mermaidTheme = BUILTIN_BONUS_THEMES.find((t) => t.id === 'bn_deepsea_mermaid')!;
    const nonhumanTheme = BUILTIN_BONUS_THEMES.find((t) => t.id === 'bn_fantasy_nonhuman')!;
    expect(isHornedFantasyBonusTheme(mermaidTheme)).toBe(false);
    expect(isHornedFantasyBonusTheme(nonhumanTheme)).toBe(true);

    // Mermaid AU (`suppressDefaultOutfit: true`): never leaks `school uniform, black blazer, loafers`
    const mermaidAssembled = validateAndAssemblePrompts({
      plan: {
        cast: 'char',
        anchorText: '',
        captionZh: '深海人鱼',
        charDynamicTags: 'iridescent fish tail, pearl chains',
        userDynamicTags: '',
        interactionTags: 'underwater, floating hair',
        sceneTags: 'deep ocean, bioluminescent jellyfish',
        presentCharacters: [{ name: '陆沉', dynamicTags: 'iridescent fish tail, pearl chains' }],
      },
      roster: [entry],
      charName: '陆沉',
      backend: 'novelai',
      naiModel: 'nai-diffusion-4-5-full',
      suppressDefaultOutfit: mermaidTheme.restyleOutfit,
    });
    expect(mermaidAssembled.fullPrompt).not.toContain('school uniform');
    expect(mermaidAssembled.fullPrompt).toContain('iridescent fish tail');

    // Fantasy Non-human AU (`allowFantasyHorns: true`): preserves crystalline dragon horns and omits anti-horn negative
    const hornedAssembled = validateAndAssemblePrompts({
      plan: {
        cast: 'char',
        anchorText: '',
        captionZh: '圣翼与角冠',
        charDynamicTags: 'crystalline dragon horns, feathered wings',
        userDynamicTags: '',
        interactionTags: 'ceremonial pose',
        sceneTags: 'starlit temple ruins',
        presentCharacters: [{ name: '陆沉', dynamicTags: 'crystalline dragon horns, feathered wings' }],
      },
      roster: [entry],
      charName: '陆沉',
      backend: 'novelai',
      naiModel: 'nai-diffusion-4-5-full',
      suppressDefaultOutfit: true,
      allowFantasyHorns: isHornedFantasyBonusTheme(nonhumanTheme),
    });
    expect(hornedAssembled.fullPrompt).toContain('crystalline dragon horns');
    expect(hornedAssembled.negativePrompt).not.toContain('demon horns');
  });

  it('computes sticky category collapse scroll compensation and isolates single-frame bonus from comic tags', () => {
    expect(
      shouldCompensateStickyCollapse({
        isCollapsing: true,
        containerTop: 180,
        sectionTopBefore: 80,
      }),
    ).toBe(true);
    expect(
      computeStickyCollapseScrollTop({
        currentScrollTop: 640,
        containerTop: 180,
        sectionTopAfter: -120,
        topPadding: 4,
      }),
    ).toBe(336);

    const cinema = BUILTIN_BONUS_THEMES.find((t) => t.id === 'bn_cinema_still')!;
    const photobooth = BUILTIN_BONUS_THEMES.find((t) => t.id === 'bn_purikura_4cut')!;
    const winterMulti = BUILTIN_BONUS_THEMES.find((t) => t.id === 'bn_winter_love_song')!;
    expect(isMultiPanelBonusTheme(cinema)).toBe(false);
    expect(isMultiPanelBonusTheme(photobooth)).toBe(true);
    expect(isMultiPanelBonusTheme(winterMulti)).toBe(true);
    expect(
      stripLeakedDirectorComicTags(
        '1.15::comic::, multiple panels, diagonal split, asymmetrical layout, borderless panels, medium shot, comic sweatdrop, depth of field',
      ),
    ).toBe('medium shot, comic sweatdrop, depth of field');
  });

  it('supports player self-importing bonus presets from R3 unedited exports, full R3 settings JSON, raw arrays, code-fenced snippets, and BaiBai migration', () => {
    // 1) 冬雪版勾选导出未改动的原厂内置词条时，解析后不再变成 0 条空包
    const baseTheme = BUILTIN_BONUS_THEMES[0];
    const r3UneditedExport = JSON.stringify({
      type: 'baibai-bonus-presets',
      version: 2,
      library: {
        builtinOverrides: {
          [baseTheme.id]: {
            name: baseTheme.name,
            category: baseTheme.category,
            restyleOutfit: baseTheme.restyleOutfit,
            orientation: baseTheme.orientation,
            enabled: true,
            prompt: baseTheme.prompt,
          },
          bn_community_fork_extra: {
            name: '社区衍生·星空露营',
            category: 'daily',
            restyleOutfit: true,
            orientation: 'landscape',
            enabled: true,
            prompt: 'Cozy stargazing tent under the Milky Way with warm lantern light.',
          },
        },
        customPresets: [],
      },
    });
    const parsedR3 = parseBonusLibraryBackup(r3UneditedExport);
    expect(parsedR3.includedBuiltinIds).toContain(baseTheme.id);
    expect(parsedR3.customThemes.some((t) => t.name === '社区衍生·星空露营')).toBe(true);
    const selectableR3 = listBonusBackupSelectableItems(parsedR3);
    expect(selectableR3.length).toBe(2);

    // 2) 兼容完整冬雪版插件配置备份 JSON（路径在 root.autoTag.bonus）
    const fullBbiSettingsJson = JSON.stringify({
      defaultBackend: 'nai',
      nai: { plans: [] },
      autoTag: {
        enabled: true,
        bonus: {
          mode: 'random',
          probability: 40,
          customCategories: [{ id: 'cat_fest', name: '节日企划', baseCategory: 'daily' }],
          customPresets: [
            {
              id: 'bn_c1',
              name: '中秋灯会夜游',
              category: 'cat_fest',
              restyleOutfit: true,
              orientation: 'portrait',
              enabled: true,
              prompt: 'Lantern festival night stroll with glowing rabbit lanterns.',
            },
          ],
          builtinOverrides: {},
        },
      },
    });
    const parsedFullSettings = parseBonusLibraryBackup(fullBbiSettingsJson);
    expect(parsedFullSettings.customCategories).toHaveLength(1);
    expect(parsedFullSettings.customThemes[0].name).toBe('中秋灯会夜游');

    // 3) 兼容玩家在聊天软件直接复制粘贴 ```json 数组 ``` 或单条 { name, prompt } JSON
    const fencedArray = '```json\n[{"name":"雨后花房下午茶","prompt":"Glass conservatory tea party after rain","category":"日常偷闲"}]\n```';
    const parsedArr = parseBonusLibraryBackup(fencedArray);
    expect(parsedArr.customThemes).toHaveLength(1);
    expect(parsedArr.customThemes[0].name).toBe('雨后花房下午茶');
    expect(parsedArr.customThemes[0].category).toBe('daily');

    const singleObj = JSON.stringify({
      name: '古堡烛光假面舞会',
      prompt: 'Gothic candlelit masquerade ball with ornate venetian masks.',
      category: 'au',
    });
    const parsedSingle = parseBonusLibraryBackup(singleObj);
    expect(parsedSingle.customThemes).toHaveLength(1);
    expect(parsedSingle.customThemes[0].category).toBe('au');

    // 4) 从已安装的柏宝绘冬雪版迁移时自动提取 autoTag.bonus 中的玩家自建特典
    const migrated = extractBaiBaiMigrationData({
      baibaiImage: JSON.parse(fullBbiSettingsJson),
    });
    expect(migrated.bonusLibrary?.customThemes).toHaveLength(1);
    expect(migrated.bonusLibrary?.customThemes[0].name).toBe('中秋灯会夜游');
    expect(migrated.summary.bonusCustomCount).toBe(1);

    // 5) 纯动物变身特典（bn_fluffy_animal）自动启用 full_animal 形态裁剪，而幻兽耳尾（bn_kemonomimi_plush）保持人形兽耳态
    const fluffyAnimalTheme = BUILTIN_BONUS_THEMES.find((t) => t.id === 'bn_fluffy_animal')!;
    const kemonomimiTheme = BUILTIN_BONUS_THEMES.find((t) => t.id === 'bn_kemonomimi_plush')!;
    expect(isFullAnimalBonusTheme(fluffyAnimalTheme)).toBe(true);
    expect(isFullAnimalBonusTheme(kemonomimiTheme)).toBe(false);
    expect(buildBonusDirectorInstruction({ themes: [fluffyAnimalTheme] })).toContain('"form": "full_animal"');

    const rosterEntry: RosterCharacterEntry = {
      id: 'r_lu',
      name: '陆沉',
      aliases: [],
      fields: {
        fandom: '',
        sex: '1boy',
        hair: 'short black hair',
        eyes: 'crimson eyes',
        skin: 'pale skin',
        body: 'tall, muscular, broad shoulders',
        extra: 'monocle',
        outfit: 'tailored black suit, red necktie',
      },
      rawTags: '',
      nlLock: '',
      enabled: true,
      updatedAt: '2026-12-09T00:00:00.000Z',
    };
    const animalBonusAssembled = validateAndAssemblePrompts({
      plan: {
        cast: 'char',
        anchorText: '',
        captionZh: '毛绒黑豹幼崽',
        charDynamicTags: 'boy, baby black panther cub, fluffy paws, tilted head',
        userDynamicTags: '',
        interactionTags: 'close-up, depth of field',
        sceneTags: 'velvet cushion, warm sunlight',
        presentCharacters: [{ name: '陆沉', dynamicTags: 'boy, baby black panther cub, fluffy paws, tilted head' }],
      },
      roster: [rosterEntry],
      charName: '陆沉',
      backend: 'novelai',
      naiModel: 'nai-diffusion-4-5-full',
      suppressDefaultOutfit: fluffyAnimalTheme.restyleOutfit,
      defaultActorForm: 'full_animal',
    });
    expect(animalBonusAssembled.basePrompt).toContain('no humans, animal focus');
    expect(animalBonusAssembled.basePrompt).not.toContain('1boy');
    expect(animalBonusAssembled.fullPrompt).toContain('crimson eyes');
    expect(animalBonusAssembled.fullPrompt).toContain('black fur');
    expect(animalBonusAssembled.fullPrompt).not.toMatch(/\b(?:1boy|boy|tall|muscular|tailored black suit)\b/i);
  });
});

it('keeps a twelve-image draw count through normalization and random selection', () => {
  const config = normalizeBonusSettings({drawCount:12});
  expect(config.drawCount).toBe(12);
  expect(drawRandomBonusThemes(config, {count:12})).toHaveLength(12);
});
