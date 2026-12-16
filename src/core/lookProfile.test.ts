import { describe, expect, it } from 'vitest';
import {
  applyLookProfile,
  buildServerFontFileName,
  buildThemeStudioSyncSnapshot,
  hydrateThemeStudioFromSync,
  LEGACY_STUDIO_BACKFILL_STAMP,
  mergeLookThemeMods,
  normalizeServerFontPath,
  packLookProfile,
  parseLookProfileJson,
  parseThemeStudioSync,
  resolveBootThemeStudioSync,
  serializeLookProfile,
  snapshotLookThemeMods,
} from './lookProfile';
import { DEFAULT_BIG_AVATAR, DEFAULT_TYPOGRAPHY } from './themeCssScan';
import { DEFAULT_MATERIAL_LAB } from './materialLab';

const source = {
  look: true,
  lookId: 'warm',
  accent: 'gold',
  quoteColor: 'amber',
  readWidth: 'wide' as const,
  bgShade: 'darker' as const,
  phoneMesLayout: false,
  stTheme: undefined,
  activeFontId: 'font_1',
  studioTypo: { fontSize: 16, lineHeight: 1.8, paraGap: 0.6, letterSpacing: 0.2, fontFamily: 'DemoFont', scope: 'chat' as const },
  themeMods: { DemoTheme: { palette: { mainText: '#222222' }, texts: { '.demo': '示例文案' }, coverRefs: ['https://example.invalid/cover.png'] } },
  compressCoversDefault: true,
  chatBgFile: '',
};

describe('look profile packing', () => {
  it('packs and applies the complete settings snapshot without font bytes', () => {
    const profile = packLookProfile('暖纸阅读', source, 'look_1', '2026-12-06T00:00:00.000Z');
    const applied = applyLookProfile(profile);
    expect(applied.settings.lookId).toBe('warm');
    expect(applied.activeFontId).toBe('font_1');
    expect(applied.studioTypo.fontFamily).toBe('DemoFont');
    expect(JSON.stringify(profile)).not.toContain('blob');
    expect(applied.themeMods.DemoTheme.coverRefs).toEqual(['https://example.invalid/cover.png']);
  });

  it('round-trips through the shareable JSON form', () => {
    const profile = packLookProfile('暖纸阅读', source, 'look_1', '2026-12-06T00:00:00.000Z');
    expect(parseLookProfileJson(serializeLookProfile(profile))).toEqual(profile);
  });

  it('preserves an explicit zero when sharing a manual shade profile', () => {
    const p = packLookProfile('原亮度', { ...source, bgShade: 'manual', bgShadePercent: 0 }, 'zero', '2026-12-08T00:00:00Z');
    const settings = applyLookProfile(parseLookProfileJson(serializeLookProfile(p))).settings;
    expect(settings.bgShade).toBe('manual');
    expect(settings.bgShadePercent).toBe(0);
  });

  it('snapshots palette, text and cover references from theme studio records', () => {
    const snap = snapshotLookThemeMods({ DemoTheme: { palette: { mainText: '#222' }, texts: { '.demo': '示例' }, covers: { '/a.png': {} } } });
    expect(snap).toEqual({ DemoTheme: { palette: { mainText: '#222' }, texts: { '.demo': '示例' }, coverRefs: ['/a.png'] } });
  });

  it('keeps only local cover blobs referenced by the applied profile while preserving unreferenced blobs in vaultCovers', () => {
    const mergedClean = mergeLookThemeMods(
      { DemoTheme: { covers: { '/a.png': { blob: 'a' }, '/b.png': { blob: 'b' } } } },
      {},
    );
    expect(mergedClean.DemoTheme.covers).toBeUndefined();
    expect(Object.keys(mergedClean.DemoTheme.vaultCovers ?? {})).toEqual(['/a.png', '/b.png']);

    // 切回带插图引用的方案时，能从 vaultCovers 无损恢复本地插图 Blob
    const restored = mergeLookThemeMods(mergedClean, { DemoTheme: { coverRefs: ['/a.png'] } });
    expect(Object.keys(restored.DemoTheme.covers ?? {})).toEqual(['/a.png']);
  });

  it('snapshots and restores ST background coverBindings (st-bg and follow-st-bg) across JSON round-trips even without local blobs', () => {
    const snap = snapshotLookThemeMods({
      MoonTheme: {
        covers: {
          'https://broken.invalid/bg.png': { mode: 'follow-st-bg' },
          'https://broken.invalid/frame.png': { mode: 'st-bg', stBgPath: 'backgrounds/study.jpg', stBgLabel: 'study' },
        },
      },
    });
    expect(snap.MoonTheme.coverBindings).toEqual({
      'https://broken.invalid/bg.png': { mode: 'follow-st-bg' },
      'https://broken.invalid/frame.png': { mode: 'st-bg', stBgPath: 'backgrounds/study.jpg', stBgLabel: 'study' },
    });

    const profile = packLookProfile('月色跟背景', { ...source, themeMods: snap }, 'look_bg_1', '2026-12-08T00:00:00.000Z');
    const parsed = parseLookProfileJson(serializeLookProfile(profile));
    const applied = applyLookProfile(parsed);
    const mergedOnFreshDevice = mergeLookThemeMods({}, applied.themeMods);
    expect(mergedOnFreshDevice.MoonTheme.covers).toEqual({
      'https://broken.invalid/bg.png': { mode: 'follow-st-bg' },
      'https://broken.invalid/frame.png': { mode: 'st-bg', stBgPath: 'backgrounds/study.jpg', stBgLabel: 'study' },
    });
  });

  it('omits empty chatBgFile and preserves cloud font metadata across JSON round-trips', () => {
    const withCloudFont = packLookProfile(
      '云端霞鹜',
      {
        ...source,
        activeFontName: '霞鹜文楷',
        activeCloudFont: {
          id: 'font_cloud_1',
          name: '霞鹜文楷',
          family: 'LXGW WenKai',
          url: 'https://cdn.example.invalid/lxgw.css',
        },
        chatBgFile: '',
      },
      'look_2',
      '2026-12-06T00:00:00.000Z',
    );
    expect(withCloudFont.chatBgFile).toBeUndefined();
    const parsed = parseLookProfileJson(serializeLookProfile(withCloudFont));
    expect(parsed.activeCloudFont?.url).toBe('https://cdn.example.invalid/lxgw.css');
    expect(applyLookProfile(parsed).settings.chatBgFile).toBeUndefined();
    // 旧版未带 bigAvatar 字段的方案默认回退至 off，带 bigAvatar 的方案无损保留
    expect(applyLookProfile(parsed).bigAvatar.mode).toBe('off');

    const withPoster = packLookProfile(
      '海报方案',
      {
        ...source,
        bigAvatar: {
          ...DEFAULT_BIG_AVATAR,
          mode: 'poster',
          alwaysSmall: true,
          smallMode: 'issue',
          size: 94,
          bannerHeight: 140,
          posterHeight: 380,
          posterTitle: 'StarPort.',
          posterTitleOpacity: 38,
          focusY: 22,
          radius: 50,
          bannerRadius: 16,
          watermarkOpacity: 0,
          cardFrame: false,
          frameGlow: true,
          hiResExternal: true,
          autoFitExternal: true,
          externalScale: 112,
        },
        materialLab: {
          enabled: true,
          mode: 'liquid',
          tintMode: 'dark',
          blur: 20,
          opacity: 34,
          specular: 82,
          radius: 18,
          pierceBg: true,
          ambientMesh: true,
          seedColor: '#6b8afd',
          scopeMessages: true,
          scopeInput: true,
          scopeQr: true,
          scopePopups: false,
        },
        themeMods: {
          DemoTheme: {
            palette: {
              mainText: '#222222',
              hueShift: 45,
              colorMap: { '#ff6699': '#6699ff' },
            },
          },
        },
      },
      'look_3',
      '2026-12-06T00:00:00.000Z',
    );
    const parsedPoster = parseLookProfileJson(serializeLookProfile(withPoster));
    expect(applyLookProfile(parsedPoster).bigAvatar).toMatchObject({mode:'poster', alwaysSmall:true, smallMode:'issue'});
    expect(applyLookProfile(parsedPoster).bigAvatar.posterTitle).toBe('StarPort.');
    expect(applyLookProfile(parsedPoster).materialLab.enabled).toBe(true);
    expect(applyLookProfile(parsedPoster).materialLab.ambientMesh).toBe(true);
    expect(applyLookProfile(parsedPoster).themeMods.DemoTheme.palette?.hueShift).toBe(45);
    expect(applyLookProfile(parsedPoster).themeMods.DemoTheme.palette?.colorMap).toEqual({ '#ff6699': '#6699ff' });
  });
});

describe('Theme Studio cross-link server sync', () => {
  it('snapshots live typography, cloud fonts and theme mods without leaking local binary blobs, and restores on a fresh URL origin', () => {
    const snap = buildThemeStudioSyncSnapshot(
      {
        fonts: [
          {
            id: 'zs_wenkai',
            name: '霞鹜文楷',
            family: 'LXGW WenKai',
            kind: 'url',
            url: 'https://fontsapi.zeoseven.com/292/main/result.css',
            createdAt: 100,
          },
          {
            id: 'local_1',
            name: '本地思源宋体',
            family: 'StmFont_local1',
            kind: 'local',
            createdAt: 90,
          },
        ],
        activeFontId: 'zs_wenkai',
        studioTypo: {
          ...DEFAULT_TYPOGRAPHY,
          fontSize: 18, desktopFontSize: 21, desktopMenuFontSize: 23,
          lineHeight: 1.95,
          firstLineIndent: true,
          bodyLeft: 3.5, bodyRight: 0, bodyAlign: 'right',
          customQuoteColor: '#e2a86b',
        },
        bigAvatar: { ...DEFAULT_BIG_AVATAR, mode: 'side-portrait', size: 108 },
        materialLab: { ...DEFAULT_MATERIAL_LAB, enabled: true, blur: 24 },
        themeMods: {
          MoonTheme: {
            palette: { mainText: '#f4efe6', hueShift: 18 },
            texts: { '.title::after': '星夜漫游' },
            covers: {
              '/bg.png': { mode: 'follow-st-bg' },
              '/local.png': { mode: 'local', blob: { fakeBlob: true } },
            },
          },
        },
        compressCoversDefault: true,
      },
      '2026-12-09T01:35:00.000Z',
    );

    expect(JSON.stringify(snap)).not.toContain('fakeBlob');
    expect(snap.cloudFonts).toHaveLength(1);
    expect(snap.cloudFonts[0].id).toBe('zs_wenkai');

    // 模拟切换到全新 Cloudflare 隧道链接（本地 IndexedDB 为空）后从酒馆服务端恢复
    const parsed = parseThemeStudioSync(JSON.parse(JSON.stringify(snap)))!;
    expect(parsed).not.toBeNull();
    const freshOriginDecision = resolveBootThemeStudioSync({
      hasLocalIdbData: false,
      localSyncUpdatedAt: undefined,
      serverSync: parsed,
      activeProfile: null,
    });
    expect(freshOriginDecision.action).toBe('use-server');

    const hydrated = hydrateThemeStudioFromSync([], {}, parsed, 1700000000000);
    expect(hydrated.activeFontId).toBe('zs_wenkai');
    expect(hydrated.fonts.map((f) => f.id)).toEqual(['zs_wenkai']);
    expect(hydrated.studioTypo).toMatchObject({fontSize: 18, desktopFontSize: 21, desktopMenuFontSize: 23});
    expect(hydrated.studioTypo.firstLineIndent).toBe(true);
    expect(hydrated.studioTypo).toMatchObject({bodyLeft:3.5,bodyRight:0,bodyAlign:'right'});
    expect(hydrated.studioTypo.customQuoteColor).toBe('#e2a86b');
    expect(hydrated.bigAvatar.mode).toBe('side-portrait');
    expect(hydrated.materialLab.enabled).toBe(true);
    expect(hydrated.themeMods.MoonTheme.palette?.hueShift).toBe(18);
    expect(hydrated.themeMods.MoonTheme.covers).toEqual({ '/bg.png': { mode: 'follow-st-bg' } });
  });

  it('preserves local font blobs and local cover blobs when hydrating newer server typography back onto an old link', () => {
    const serverSnap = buildThemeStudioSyncSnapshot(
      {
        fonts: [
          {
            id: 'f_local_other_link',
            name: '方正清刻本悦宋',
            family: 'StmFont_other',
            kind: 'local',
          },
        ],
        activeFontId: 'f_local_other_link',
        studioTypo: { ...DEFAULT_TYPOGRAPHY, fontSize: 17 },
        bigAvatar: DEFAULT_BIG_AVATAR,
        materialLab: DEFAULT_MATERIAL_LAB,
        themeMods: {
          DemoTheme: {
            palette: { mainText: '#333333' },
            covers: { '/cover-a.png': { mode: 'local', blob: 'ignored-on-wire' } },
          },
        },
        compressCoversDefault: false,
      },
      '2026-12-09T02:00:00.000Z',
    );

    // 旧链接本地库已有同名本地字体文件与本地替换插图 Blob
    const existingLocalFonts = [
      {
        id: 'f_local_orig',
        name: '方正清刻本悦宋',
        family: 'StmFont_orig',
        kind: 'local' as const,
        blob: 'local-font-binary',
        createdAt: 500,
      },
    ];
    const existingLocalMods = {
      DemoTheme: {
        covers: { '/cover-a.png': { mode: 'local', blob: 'local-cover-binary' } },
      },
    };

    const hydrated = hydrateThemeStudioFromSync(existingLocalFonts, existingLocalMods, serverSnap);
    expect(hydrated.fonts).toHaveLength(1);
    expect((hydrated.fonts[0] as { blob?: string }).blob).toBe('local-font-binary');
    // 跨链接按同名本地字体自动回退匹配
    expect(hydrated.activeFontId).toBe('f_local_orig');
    expect(hydrated.studioTypo.fontSize).toBe(17);
    expect((hydrated.themeMods.DemoTheme.covers as Record<string, { blob?: string }>)['/cover-a.png'].blob).toBe('local-cover-binary');
    expect(hydrated.compressCoversDefault).toBe(false);
  });

  it('backfills legacy IndexedDB typography on upgrade, and rescues from activeLookProfileId when switching links before first backfill', () => {
    // 1. 老用户在原链接升级插件后首次打开：自动回填服务端（使用低水位基准戳避免盖掉别处真实新改动）
    const upgradeDecision = resolveBootThemeStudioSync({
      hasLocalIdbData: true,
      localSyncUpdatedAt: undefined,
      serverSync: null,
      activeProfile: null,
    });
    expect(upgradeDecision).toEqual({
      action: 'backfill-server',
      updatedAt: LEGACY_STUDIO_BACKFILL_STAMP,
    });

    // 2. 若旧链接已失效且服务端尚无 themeStudioSync，但曾保存过 activeLookProfileId，新链接首次打开自动用该方案恢复排版
    const savedProfile = packLookProfile(
      '日常阅读',
      {
        ...source,
        activeFontId: 'zs_smiley',
        activeFontName: '得意黑',
        activeCloudFont: {
          id: 'zs_smiley',
          name: '得意黑',
          family: 'Smiley Sans',
          url: 'https://cdn.example/smiley.css',
        },
        studioTypo: { ...DEFAULT_TYPOGRAPHY, fontSize: 19 },
      },
      'look_saved',
      '2026-12-08T10:00:00.000Z',
    );
    const rescueDecision = resolveBootThemeStudioSync({
      hasLocalIdbData: false,
      localSyncUpdatedAt: undefined,
      serverSync: null,
      activeProfile: savedProfile,
    });
    expect(rescueDecision.action).toBe('use-server');
    if (rescueDecision.action === 'use-server') {
      expect(rescueDecision.snapshot.studioTypo.fontSize).toBe(19);
      expect(rescueDecision.snapshot.cloudFonts[0].id).toBe('zs_smiley');
    }

    // 3. 全新安装无本地数据、无服务端同步、无激活方案时保持静默不乱写配置
    expect(resolveBootThemeStudioSync({
      hasLocalIdbData: false,
      serverSync: null,
      activeProfile: null,
    })).toEqual({ action: 'keep-local' });
  });

  it('syncs server-uploaded local .ttf/.woff2 font paths across links, rejects unsafe paths, and removes server fonts deleted elsewhere', () => {
    expect(buildServerFontFileName('f_abc123', '我的霞鹜文楷.WOFF2')).toBe('stn-font-f_abc123.woff2');
    expect(normalizeServerFontPath('/user/files/stn-font-f_abc123.woff2')).toBe('user/files/stn-font-f_abc123.woff2');
    expect(normalizeServerFontPath('../etc/passwd')).toBeNull();
    expect(normalizeServerFontPath('https://evil.example/a.ttf')).toBeNull();

    const snapWithServerFont = buildThemeStudioSyncSnapshot(
      {
        fonts: [
          {
            id: 'f_srv_1',
            name: '筑紫A丸',
            family: 'StmFont_srv1',
            kind: 'local',
            serverPath: '/user/files/stn-font-f_srv_1.woff2',
          },
        ],
        activeFontId: 'f_srv_1',
        studioTypo: { ...DEFAULT_TYPOGRAPHY, fontSize: 16 },
        bigAvatar: DEFAULT_BIG_AVATAR,
        materialLab: DEFAULT_MATERIAL_LAB,
        themeMods: {},
        compressCoversDefault: true,
      },
      '2026-12-09T02:10:00.000Z',
    );
    expect(snapWithServerFont.serverFonts).toEqual([
      {
        id: 'f_srv_1',
        name: '筑紫A丸',
        family: 'StmFont_srv1',
        serverPath: 'user/files/stn-font-f_srv_1.woff2',
      },
    ]);

    // 切到空的新链接：直接生成带 serverPath 的本地上传字体记录并自动启用
    const freshHydrated = hydrateThemeStudioFromSync([], {}, snapWithServerFont);
    expect(freshHydrated.activeFontId).toBe('f_srv_1');
    expect(freshHydrated.fonts).toHaveLength(1);
    expect(freshHydrated.fonts[0].serverPath).toBe('user/files/stn-font-f_srv_1.woff2');

    // 若之后在新链接把 f_srv_1 删除（最新快照 serverFonts 为空），回到旧链接时同步移除已删服务端字体，但保留旧链接未同步的纯本地超大字体
    const snapAfterDelete = buildThemeStudioSyncSnapshot(
      {
        fonts: [],
        activeFontId: '',
        studioTypo: DEFAULT_TYPOGRAPHY,
        bigAvatar: DEFAULT_BIG_AVATAR,
        materialLab: DEFAULT_MATERIAL_LAB,
        themeMods: {},
        compressCoversDefault: true,
      },
      '2026-12-09T02:20:00.000Z',
    );
    const oldLinkHydrated = hydrateThemeStudioFromSync(
      [
        {
          id: 'f_srv_1',
          name: '筑紫A丸',
          family: 'StmFont_srv1',
          kind: 'local' as const,
          serverPath: 'user/files/stn-font-f_srv_1.woff2',
          blob: 'old-blob',
          createdAt: 100,
        },
        {
          id: 'f_huge_local_only',
          name: '超大纯本地字体',
          family: 'StmFont_huge',
          kind: 'local' as const,
          blob: 'huge-blob',
          createdAt: 90,
        },
      ],
      {},
      snapAfterDelete,
    );
    expect(oldLinkHydrated.fonts.map((f) => f.id)).toEqual(['f_huge_local_only']);
  });
});
