import { describe, expect, it } from 'vitest';
import {
  applyBonusLibrarySelectiveImport,
  applyDirectorPresetsSelectiveImport,
  applyStylePresetsImportPlan,
  buildBonusDirectorInstruction,
  BUILTIN_BONUS_THEMES,
  directorPresetsDefaults,
  drawRandomBonusThemes,
  listResolvedBonusThemes,
  normalizeBonusSettings,
  parseBonusLibraryBackup,
  parseStylePresetsJsonImport,
  resolveInitialBonusCast,
  saveBonusCastMemory,
  serializeBonusLibraryBackup,
} from './illust';
import {
  computeStickyCollapseScrollTop,
  shouldCompensateStickyCollapse,
} from './stickyScroll';

describe('illustBonus, selective library backups & sticky scroll guard', () => {
  it('provides 24 built-in bonus themes, respects NSFW gate, and avoids recent repeats', () => {
    expect(BUILTIN_BONUS_THEMES.length).toBe(24);
    const baseCfg = normalizeBonusSettings({ allowNsfwInRandom: false });

    // Random pool excludes intimate category when allowNsfwInRandom is false
    for (let i = 0; i < 25; i++) {
      const picks = drawRandomBonusThemes(baseCfg, { count: 2 });
      expect(picks).toHaveLength(2);
      expect(picks.every((p) => p.category !== 'intimate')).toBe(true);
    }

    // Explicit categoryFilter = 'intimate' with includeNsfwOverride draws intimate themes
    const intimatePicks = drawRandomBonusThemes(baseCfg, {
      count: 2,
      categoryFilter: 'intimate',
      includeNsfwOverride: true,
    });
    expect(intimatePicks).toHaveLength(2);
    expect(intimatePicks.every((p) => p.category === 'intimate')).toBe(true);

    // Recent cooldown avoids repeating themes when fresh ones remain
    const allEd = BUILTIN_BONUS_THEMES.filter((t) => t.category === 'editorial');
    const recent = allEd.slice(0, 5).map((t) => t.id);
    const freshPick = drawRandomBonusThemes(
      { ...baseCfg, recentThemeIds: recent },
      { count: 1, categoryFilter: 'editorial' },
    );
    expect(freshPick).toHaveLength(1);
    expect(freshPick[0].id).toBe(allEd[5].id);
  });

  it('builds bonus director instructions with animal roulette and remembers per-chat cast', () => {
    const fluffy = BUILTIN_BONUS_THEMES.find((t) => t.id === 'sp_bn_au_fluffy')!;
    const inst = buildBonusDirectorInstruction({
      themes: [fluffy],
      selectedCastNames: ['陆沉', '我'],
      guestCast: [{ name: '白团子', appearanceTags: 'white kitten' }],
      customNote: '想要在壁炉地毯上打滚',
      rng: () => 0.1,
    });
    expect(inst).toContain('严格生成 1 张特典卡');
    expect(inst).toContain('陆沉、我、白团子');
    expect(inst).toContain('本轮随机灵兽物种指定');
    expect(inst).toContain('想要在壁炉地毯上打滚');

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

  it('supports selective import/export for R3 artist backups, director modes, and bonus libraries', () => {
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
        {
          name: '水彩副串',
          prompt: 'watercolor',
          quality: '',
          negative: '',
        },
      ],
    });
    const parsedStyles = parseStylePresetsJsonImport(r3ArtistJson);
    expect(parsedStyles).toHaveLength(2);
    expect(parsedStyles[0].boundRecipe).toEqual({
      sampler: 'k_euler_ancestral',
      steps: 28,
      cfgScale: 5.5,
      directorModeId: 'gaze_duo',
      vibeGroup: '夜景霓虹',
    });

    // Selective import with duplicate 'copy' strategy
    const existingMap = {
      s1: { ...parsedStyles[0], id: 's1' },
    };
    const mergedStyles = applyStylePresetsImportPlan(existingMap, parsedStyles, {
      selectedIds: new Set([parsedStyles[0].id]),
      mode: 'merge',
      dupStrategy: 'copy',
    });
    expect(mergedStyles.added).toBe(1);
    expect(Object.values(mergedStyles.nextMap).map((s) => s.name)).toContain('清冷电影串 副本');

    // 2. Selective director modes import preserves activeModeId and respects copy strategy
    const baseDp = {
      ...directorPresetsDefaults(),
      activeModeId: 'comic',
      customModes: [{ id: 'dm_1', name: '电影特写', spec: 'old spec' }],
    };
    const incDp = {
      ...directorPresetsDefaults(),
      activeModeId: 'gaze_u',
      customModes: [
        { id: 'dm_a', name: '电影特写', spec: 'new spec' },
        { id: 'dm_b', name: '未勾选模式', spec: 'ignored' },
      ],
    };
    const dpRes = applyDirectorPresetsSelectiveImport(baseDp, incDp, {
      selectedKeys: new Set(['cm:dm_a']),
      mode: 'merge',
      dupStrategy: 'copy',
    });
    expect(dpRes.added).toBe(1);
    expect(dpRes.next.activeModeId).toBe('comic');
    expect(dpRes.next.customModes.map((m) => m.name)).toEqual(['电影特写', '电影特写 副本']);

    // 3. R3 Bonus library JSON compatibility (customPresets + nsfw -> intimate) & round-trip
    const r3BonusJson = JSON.stringify({
      customCategories: [{ id: 'bn_cat_fest', name: '节日企划', baseCategory: 'daily', isNsfw: false }],
      customPresets: [
        {
          id: 'bn_1',
          name: '中秋灯会夜游',
          category: 'bn_cat_fest',
          restyleOutfit: true,
          orientation: 'portrait',
          enabled: true,
          prompt: 'lantern festival night',
        },
        {
          id: 'bn_2',
          name: '微醺私语',
          category: 'nsfw',
          restyleOutfit: false,
          orientation: 'auto',
          enabled: true,
          prompt: 'close whisper',
        },
      ],
    });
    const parsedBonus = parseBonusLibraryBackup(r3BonusJson);
    const bonusImport = applyBonusLibrarySelectiveImport(undefined, parsedBonus, {
      selectedKeys: new Set(['ct:bn_1', 'ct:bn_2']),
      mode: 'merge',
      dupStrategy: 'overwrite',
    });
    expect(bonusImport.added).toBe(2);
    expect(bonusImport.createdCategories).toBe(1);
    const resolved = listResolvedBonusThemes(bonusImport.next);
    expect(resolved.find((t) => t.name === '微醺私语')?.category).toBe('intimate');
    const exportedJson = serializeBonusLibraryBackup(bonusImport.next, new Set(['ct:bn_1']));
    expect(parseBonusLibraryBackup(exportedJson).customThemes.map((t) => t.name)).toEqual(['中秋灯会夜游']);
  });

  it('computes sticky category collapse scroll compensation without jump', () => {
    // Scrolled past section top (sectionTopBefore = 80 < containerTop = 180)
    expect(
      shouldCompensateStickyCollapse({
        isCollapsing: true,
        containerTop: 180,
        sectionTopBefore: 80,
      }),
    ).toBe(true);

    // Not scrolled past section top (sectionTopBefore = 220 >= containerTop = 180) -> no jump needed
    expect(
      shouldCompensateStickyCollapse({
        isCollapsing: true,
        containerTop: 180,
        sectionTopBefore: 220,
      }),
    ).toBe(false);

    // Pulls scrollTop back so collapsed section header sits cleanly near container top
    expect(
      computeStickyCollapseScrollTop({
        currentScrollTop: 640,
        containerTop: 180,
        sectionTopAfter: -120,
        topPadding: 4,
      }),
    ).toBe(336);
  });
});
