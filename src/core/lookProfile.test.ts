import { describe, expect, it } from 'vitest';
import { applyLookProfile, mergeLookThemeMods, packLookProfile, parseLookProfileJson, serializeLookProfile, snapshotLookThemeMods } from './lookProfile';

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
          mode: 'poster',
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
    expect(applyLookProfile(parsedPoster).bigAvatar.mode).toBe('poster');
    expect(applyLookProfile(parsedPoster).bigAvatar.posterTitle).toBe('StarPort.');
    expect(applyLookProfile(parsedPoster).materialLab.enabled).toBe(true);
    expect(applyLookProfile(parsedPoster).materialLab.ambientMesh).toBe(true);
    expect(applyLookProfile(parsedPoster).themeMods.DemoTheme.palette?.hueShift).toBe(45);
    expect(applyLookProfile(parsedPoster).themeMods.DemoTheme.palette?.colorMap).toEqual({ '#ff6699': '#6699ff' });
  });
});
