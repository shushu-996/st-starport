import { clampBgShadePercent, type BgShade } from './bgShade';
import { normalizeMaterialLabConfig, type MaterialLabConfig } from './materialLab';
import { DEFAULT_TYPOGRAPHY, normalizeBigAvatarConfig, type BigAvatarConfig, type HarmonyPalette, type TypographyConfig } from './themeCssScan';

export interface LookProfileCoverBinding {
  mode: 'st-bg' | 'follow-st-bg';
  stBgPath?: string;
  stBgLabel?: string;
}

export interface LookProfileThemeMod {
  palette?: Partial<HarmonyPalette> & {
    lockSidebarNeutral?: boolean;
    hueShift?: number;
    colorMap?: Record<string, string>;
  };
  texts?: Record<string, string>;
  /** 原图 URL 引用；替换图片内容仍由主题改装库保存在本机。 */
  coverRefs?: string[];
  /** 轻量级酒馆背景绑定（指定酒馆背景路径或跟随酒馆当前背景，可随方案 JSON 跨端导入导出）。 */
  coverBindings?: Record<string, LookProfileCoverBinding>;
}

export interface LookProfileCloudFont {
  id: string;
  name: string;
  family: string;
  url: string;
}

/** 已上传到酒馆服务端 `/user/files/stn-font-*` 的自定义字体文件引用（跨链接/跨设备直连相对路径加载）。 */
export interface LookProfileServerFont {
  id: string;
  name: string;
  family: string;
  serverPath: string;
}

const SAFE_SERVER_FONT_PATH_RE = /^\/?user\/files\/stn-font-[A-Za-z0-9_-]+\.(?:woff2?|ttf|otf)$/i;

export function normalizeServerFontPath(rawPath: unknown): string | null {
  if (typeof rawPath !== 'string') return null;
  const trimmed = rawPath.trim().replace(/\\/g, '/');
  if (!SAFE_SERVER_FONT_PATH_RE.test(trimmed)) return null;
  return trimmed.replace(/^\/+/, '');
}

export function buildServerFontFileName(fontId: string, origFileName?: string, mimeType?: string): string {
  const safeId = fontId.replace(/[^A-Za-z0-9_-]/g, '').slice(0, 36) || `f_${Date.now().toString(36)}`;
  const extMatch = (origFileName ?? '').toLowerCase().match(/\.(woff2|woff|ttf|otf)$/);
  let ext = extMatch ? extMatch[1] : '';
  if (!ext) {
    const m = (mimeType ?? '').toLowerCase();
    if (m.includes('woff2')) ext = 'woff2';
    else if (m.includes('woff')) ext = 'woff';
    else if (m.includes('otf') || m.includes('opentype')) ext = 'otf';
    else ext = 'ttf';
  }
  return `stn-font-${safeId}.${ext}`;
}

export interface LookProfile {
  id: string;
  name: string;
  updatedAt: string;
  look: boolean;
  lookId: string;
  accent: string;
  quoteColor?: string;
  readWidth: 'normal' | 'wide' | 'full';
  bgShade: BgShade;
  bgShadePercent?: number;
  phoneMesLayout: boolean;
  stTheme?: string;
  activeFontId: string;
  activeFontName?: string;
  activeCloudFont?: LookProfileCloudFont;
  activeServerFont?: LookProfileServerFont;
  studioTypo: TypographyConfig;
  bigAvatar?: BigAvatarConfig;
  materialLab?: MaterialLabConfig;
  themeMods: Record<string, LookProfileThemeMod>;
  compressCoversDefault: boolean;
  chatBgFile?: string;
}

export type LookProfileSource = Omit<LookProfile, 'id' | 'name' | 'updatedAt'>;

export interface LookProfileApply {
  settings: Pick<LookProfile, 'look' | 'lookId' | 'accent' | 'quoteColor' | 'readWidth' | 'bgShade' | 'bgShadePercent' | 'phoneMesLayout' | 'stTheme' | 'chatBgFile'>;
  activeFontId: string;
  activeFontName?: string;
  activeCloudFont?: LookProfileCloudFont;
  activeServerFont?: LookProfileServerFont;
  studioTypo: TypographyConfig;
  bigAvatar: BigAvatarConfig;
  materialLab: MaterialLabConfig;
  themeMods: Record<string, LookProfileThemeMod>;
  compressCoversDefault: boolean;
}

export function snapshotLookThemeMods(
  source: Record<string, { palette?: LookProfileThemeMod['palette']; texts?: Record<string, string>; covers?: Record<string, unknown> }>,
): Record<string, LookProfileThemeMod> {
  const out: Record<string, LookProfileThemeMod> = {};
  for (const [themeName, mod] of Object.entries(source)) {
    const next: LookProfileThemeMod = {};
    if (mod.palette) next.palette = { ...mod.palette };
    if (mod.texts) next.texts = { ...mod.texts };
    if (mod.covers) {
      next.coverRefs = Object.keys(mod.covers);
      const bindings: Record<string, LookProfileCoverBinding> = {};
      for (const [origUrl, rawSlot] of Object.entries(mod.covers)) {
        const slot = rawSlot as Partial<LookProfileCoverBinding> | null | undefined;
        if (slot && (slot.mode === 'st-bg' || slot.mode === 'follow-st-bg')) {
          bindings[origUrl] = {
            mode: slot.mode,
            ...(slot.stBgPath ? { stBgPath: slot.stBgPath } : {}),
            ...(slot.stBgLabel ? { stBgLabel: slot.stBgLabel } : {}),
          };
        }
      }
      if (Object.keys(bindings).length) next.coverBindings = bindings;
    }
    if (next.palette || next.texts || next.coverRefs?.length || next.coverBindings) out[themeName] = next;
  }
  return out;
}

export function mergeLookThemeMods(
  current: Record<string, { palette?: LookProfileThemeMod['palette']; texts?: Record<string, string>; covers?: Record<string, unknown>; vaultCovers?: Record<string, unknown> }>,
  saved: Record<string, LookProfileThemeMod>,
): Record<string, { palette?: LookProfileThemeMod['palette']; texts?: Record<string, string>; covers?: Record<string, unknown>; vaultCovers?: Record<string, unknown> }> {
  const out: Record<string, { palette?: LookProfileThemeMod['palette']; texts?: Record<string, string>; covers?: Record<string, unknown>; vaultCovers?: Record<string, unknown> }> = {};
  const names = new Set([...Object.keys(current), ...Object.keys(saved)]);
  for (const themeName of names) {
    const old = current[themeName] ?? {};
    const next = saved[themeName];
    const mod: { palette?: LookProfileThemeMod['palette']; texts?: Record<string, string>; covers?: Record<string, unknown>; vaultCovers?: Record<string, unknown> } = {};
    const blobPool: Record<string, unknown> = {
      ...(old.vaultCovers ?? {}),
      ...(old.covers ?? {}),
    };
    if (Object.keys(blobPool).length) {
      mod.vaultCovers = blobPool;
    }
    if (next?.palette) mod.palette = { ...next.palette };
    if (next?.texts) mod.texts = { ...next.texts };
    const restoredCovers: Record<string, unknown> = {};
    if (next?.coverRefs?.length && Object.keys(blobPool).length) {
      const refs = new Set(next.coverRefs);
      for (const [url, slot] of Object.entries(blobPool)) {
        if (refs.has(url)) restoredCovers[url] = slot;
      }
    }
    if (next?.coverBindings) {
      for (const [url, binding] of Object.entries(next.coverBindings)) {
        if (binding && (binding.mode === 'st-bg' || binding.mode === 'follow-st-bg')) {
          restoredCovers[url] = { ...binding };
        }
      }
    }
    if (Object.keys(restoredCovers).length) {
      mod.covers = restoredCovers;
      mod.vaultCovers = { ...(mod.vaultCovers ?? {}), ...restoredCovers };
    }
    if (mod.palette || mod.texts || mod.covers || mod.vaultCovers) out[themeName] = mod;
  }
  return out;
}

export function packLookProfile(name: string, source: LookProfileSource, id: string, updatedAt: string): LookProfile {
  const cleanName = name.trim();
  if (!cleanName) throw new Error('方案名称不能为空');
  return {
    id,
    name: cleanName,
    updatedAt,
    look: source.look,
    lookId: source.lookId,
    accent: source.accent,
    ...(source.quoteColor ? { quoteColor: source.quoteColor } : {}),
    readWidth: source.readWidth,
    bgShade: source.bgShade,
    ...(typeof source.bgShadePercent === 'number' ? { bgShadePercent: clampBgShadePercent(source.bgShadePercent) } : {}),
    phoneMesLayout: source.phoneMesLayout,
    ...(source.stTheme ? { stTheme: source.stTheme } : {}),
    activeFontId: source.activeFontId,
    ...(source.activeFontName ? { activeFontName: source.activeFontName } : {}),
    ...(source.activeCloudFont ? { activeCloudFont: { ...source.activeCloudFont } } : {}),
    ...(source.activeServerFont && normalizeServerFontPath(source.activeServerFont.serverPath)
      ? {
          activeServerFont: {
            ...source.activeServerFont,
            serverPath: normalizeServerFontPath(source.activeServerFont.serverPath)!,
          },
        }
      : {}),
    studioTypo: { ...source.studioTypo },
    ...(source.bigAvatar ? { bigAvatar: normalizeBigAvatarConfig(source.bigAvatar) } : {}),
    ...(source.materialLab ? { materialLab: normalizeMaterialLabConfig(source.materialLab) } : {}),
    themeMods: Object.fromEntries(Object.entries(source.themeMods).map(([k, v]) => [k, {
      ...(v.palette ? { palette: { ...v.palette } } : {}),
      ...(v.texts ? { texts: { ...v.texts } } : {}),
      ...(v.coverRefs ? { coverRefs: [...v.coverRefs] } : {}),
      ...(v.coverBindings ? { coverBindings: Object.fromEntries(Object.entries(v.coverBindings).map(([u, b]) => [u, { ...b }])) } : {}),
    }])),
    compressCoversDefault: source.compressCoversDefault,
    ...(source.chatBgFile ? { chatBgFile: source.chatBgFile } : {}),
  };
}

export function applyLookProfile(profile: LookProfile): LookProfileApply {
  return {
    settings: {
      look: profile.look,
      lookId: profile.lookId,
      accent: profile.accent,
      ...(profile.quoteColor ? { quoteColor: profile.quoteColor } : {}),
      readWidth: profile.readWidth,
      bgShade: profile.bgShade,
      ...(typeof profile.bgShadePercent === 'number' ? { bgShadePercent: clampBgShadePercent(profile.bgShadePercent) } : {}),
      phoneMesLayout: profile.phoneMesLayout,
      ...(profile.stTheme ? { stTheme: profile.stTheme } : {}),
      ...(profile.chatBgFile ? { chatBgFile: profile.chatBgFile } : {}),
    },
    activeFontId: profile.activeFontId,
    ...(profile.activeFontName ? { activeFontName: profile.activeFontName } : {}),
    ...(profile.activeCloudFont ? { activeCloudFont: { ...profile.activeCloudFont } } : {}),
    ...(profile.activeServerFont && normalizeServerFontPath(profile.activeServerFont.serverPath)
      ? {
          activeServerFont: {
            ...profile.activeServerFont,
            serverPath: normalizeServerFontPath(profile.activeServerFont.serverPath)!,
          },
        }
      : {}),
    studioTypo: { ...profile.studioTypo },
    bigAvatar: normalizeBigAvatarConfig(profile.bigAvatar),
    materialLab: normalizeMaterialLabConfig(profile.materialLab),
    themeMods: Object.fromEntries(Object.entries(profile.themeMods).map(([k, v]) => [k, {
      ...(v.palette ? { palette: { ...v.palette } } : {}),
      ...(v.texts ? { texts: { ...v.texts } } : {}),
      ...(v.coverRefs ? { coverRefs: [...v.coverRefs] } : {}),
      ...(v.coverBindings ? { coverBindings: Object.fromEntries(Object.entries(v.coverBindings).map(([u, b]) => [u, { ...b }])) } : {}),
    }])),
    compressCoversDefault: profile.compressCoversDefault,
  };
}

export function serializeLookProfile(profile: LookProfile): string {
  return JSON.stringify(profile, null, 2);
}

export function parseLookProfileJson(raw: string): LookProfile {
  const value: unknown = JSON.parse(raw);
  if (!value || typeof value !== 'object') throw new Error('美化方案文件格式无效');
  const p = value as Partial<LookProfile>;
  if (typeof p.id !== 'string' || typeof p.name !== 'string' || typeof p.updatedAt !== 'string' || typeof p.look !== 'boolean' || typeof p.lookId !== 'string' || typeof p.accent !== 'string' || typeof p.activeFontId !== 'string' || !p.studioTypo || typeof p.studioTypo !== 'object' || !p.themeMods || typeof p.themeMods !== 'object') {
    throw new Error('美化方案文件缺少必要字段');
  }
  return p as LookProfile;
}

/** 旧版已有本地 IndexedDB 数据但尚未打过同步时间戳时，首轮回填服务端使用的基准时间戳（晚于空值，早于任何真实新修改）。 */
export const LEGACY_STUDIO_BACKFILL_STAMP = '2000-01-01T00:00:00.000Z';

export interface ThemeStudioSyncFontInput {
  id: string;
  name: string;
  family: string;
  kind: 'local' | 'url';
  url?: string;
  serverPath?: string;
  createdAt?: number;
}

/**
 * 跟随酒馆服务端 `settings.json` 与 `starmap-tools.json` 自动同步的主题美化实时轻量快照（约 1~2 KB，不含二进制 Blob）。
 * 用于解决切换 Cloudflare 临时隧道链接、更换反代域名/端口或换设备访问同一酒馆后台时，浏览器本地 IndexedDB 被按域名隔离清空的问题。
 */
export interface ThemeStudioSyncSnapshot {
  updatedAt: string;
  activeFontId: string;
  activeFontName?: string;
  cloudFonts: LookProfileCloudFont[];
  serverFonts?: LookProfileServerFont[];
  studioTypo: TypographyConfig;
  bigAvatar: BigAvatarConfig;
  materialLab: MaterialLabConfig;
  themeMods: Record<string, LookProfileThemeMod>;
  compressCoversDefault: boolean;
}

export function buildThemeStudioSyncSnapshot(
  input: {
    fonts: readonly ThemeStudioSyncFontInput[];
    activeFontId: string;
    studioTypo: TypographyConfig;
    bigAvatar: BigAvatarConfig;
    materialLab: MaterialLabConfig;
    themeMods: Record<string, { palette?: LookProfileThemeMod['palette']; texts?: Record<string, string>; covers?: Record<string, unknown> }>;
    compressCoversDefault: boolean;
  },
  updatedAt = new Date().toISOString(),
): ThemeStudioSyncSnapshot {
  const seenCloudIds = new Set<string>();
  const cloudFonts: LookProfileCloudFont[] = [];
  const seenServerIds = new Set<string>();
  const serverFonts: LookProfileServerFont[] = [];
  for (const f of input.fonts) {
    if (f.kind === 'url' && f.url && f.id && !seenCloudIds.has(f.id)) {
      seenCloudIds.add(f.id);
      cloudFonts.push({
        id: f.id,
        name: f.name || f.family || f.id,
        family: f.family || f.name || f.id,
        url: f.url,
      });
    } else if (f.kind === 'local' && f.id && !seenServerIds.has(f.id)) {
      const cleanServerPath = normalizeServerFontPath(f.serverPath);
      if (cleanServerPath) {
        seenServerIds.add(f.id);
        serverFonts.push({
          id: f.id,
          name: f.name || f.family || f.id,
          family: f.family || f.name || f.id,
          serverPath: cleanServerPath,
        });
      }
    }
  }
  const activeRec = input.fonts.find((f) => f.id === input.activeFontId);
  return {
    updatedAt,
    activeFontId: input.activeFontId || '',
    ...(activeRec?.name ? { activeFontName: activeRec.name } : {}),
    cloudFonts,
    ...(serverFonts.length > 0 ? { serverFonts } : {}),
    studioTypo: { ...DEFAULT_TYPOGRAPHY, ...input.studioTypo },
    bigAvatar: normalizeBigAvatarConfig(input.bigAvatar),
    materialLab: normalizeMaterialLabConfig(input.materialLab),
    themeMods: snapshotLookThemeMods(input.themeMods),
    compressCoversDefault: Boolean(input.compressCoversDefault),
  };
}

export function parseThemeStudioSync(raw: unknown): ThemeStudioSyncSnapshot | null {
  if (!raw || typeof raw !== 'object') return null;
  const r = raw as Partial<ThemeStudioSyncSnapshot>;
  if (typeof r.updatedAt !== 'string' || !r.updatedAt.trim()) return null;
  if (!r.studioTypo || typeof r.studioTypo !== 'object') return null;

  const cloudFonts: LookProfileCloudFont[] = [];
  const seenCloud = new Set<string>();
  if (Array.isArray(r.cloudFonts)) {
    for (const item of r.cloudFonts) {
      if (!item || typeof item !== 'object') continue;
      const cf = item as Partial<LookProfileCloudFont>;
      if (typeof cf.id !== 'string' || !cf.id || typeof cf.url !== 'string' || !cf.url.trim() || seenCloud.has(cf.id)) continue;
      seenCloud.add(cf.id);
      cloudFonts.push({
        id: cf.id,
        name: typeof cf.name === 'string' && cf.name.trim() ? cf.name : cf.id,
        family: typeof cf.family === 'string' && cf.family.trim() ? cf.family : (cf.name || cf.id),
        url: cf.url.trim(),
      });
    }
  }

  const serverFonts: LookProfileServerFont[] = [];
  const seenServer = new Set<string>();
  if (Array.isArray(r.serverFonts)) {
    for (const item of r.serverFonts) {
      if (!item || typeof item !== 'object') continue;
      const sf = item as Partial<LookProfileServerFont>;
      const cleanPath = normalizeServerFontPath(sf.serverPath);
      if (typeof sf.id !== 'string' || !sf.id || !cleanPath || seenServer.has(sf.id)) continue;
      seenServer.add(sf.id);
      serverFonts.push({
        id: sf.id,
        name: typeof sf.name === 'string' && sf.name.trim() ? sf.name : sf.id,
        family: typeof sf.family === 'string' && sf.family.trim() ? sf.family : (sf.name || sf.id),
        serverPath: cleanPath,
      });
    }
  }

  return {
    updatedAt: r.updatedAt.trim(),
    activeFontId: typeof r.activeFontId === 'string' ? r.activeFontId : '',
    ...(typeof r.activeFontName === 'string' && r.activeFontName.trim() ? { activeFontName: r.activeFontName.trim() } : {}),
    cloudFonts,
    ...(serverFonts.length > 0 ? { serverFonts } : {}),
    studioTypo: { ...DEFAULT_TYPOGRAPHY, ...r.studioTypo },
    bigAvatar: normalizeBigAvatarConfig(r.bigAvatar),
    materialLab: normalizeMaterialLabConfig(r.materialLab),
    themeMods: r.themeMods && typeof r.themeMods === 'object' ? r.themeMods : {},
    compressCoversDefault: typeof r.compressCoversDefault === 'boolean' ? r.compressCoversDefault : true,
  };
}

export function snapshotFromLookProfile(profile: LookProfile): ThemeStudioSyncSnapshot {
  const applied = applyLookProfile(profile);
  return {
    updatedAt: profile.updatedAt || LEGACY_STUDIO_BACKFILL_STAMP,
    activeFontId: applied.activeFontId,
    ...(applied.activeFontName ? { activeFontName: applied.activeFontName } : {}),
    cloudFonts: applied.activeCloudFont?.url ? [{ ...applied.activeCloudFont }] : [],
    ...(applied.activeServerFont ? { serverFonts: [{ ...applied.activeServerFont }] } : {}),
    studioTypo: { ...DEFAULT_TYPOGRAPHY, ...applied.studioTypo },
    bigAvatar: applied.bigAvatar,
    materialLab: applied.materialLab,
    themeMods: applied.themeMods,
    compressCoversDefault: applied.compressCoversDefault,
  };
}

export function hydrateThemeStudioFromSync<TLocalFont extends ThemeStudioSyncFontInput>(
  localFonts: readonly TLocalFont[],
  localMods: Record<string, { palette?: LookProfileThemeMod['palette']; texts?: Record<string, string>; covers?: Record<string, unknown>; vaultCovers?: Record<string, unknown> }>,
  snap: ThemeStudioSyncSnapshot,
  nowMs = Date.now(),
): {
  fonts: Array<
    | TLocalFont
    | (ThemeStudioSyncFontInput & { kind: 'url'; url: string; createdAt: number })
    | (ThemeStudioSyncFontInput & { kind: 'local'; serverPath: string; createdAt: number })
  >;
  activeFontId: string;
  studioTypo: TypographyConfig;
  bigAvatar: BigAvatarConfig;
  materialLab: MaterialLabConfig;
  themeMods: ReturnType<typeof mergeLookThemeMods>;
  compressCoversDefault: boolean;
} {
  const syncedServerList = snap.serverFonts ?? [];
  const serverById = new Map<string, LookProfileServerFont>();
  for (const sf of syncedServerList) {
    const clean = normalizeServerFontPath(sf.serverPath);
    if (clean) serverById.set(sf.id, { ...sf, serverPath: clean });
  }

  // 1. 本地字体合并：
  //    - 已在服务端同步清单中的：保留本机原有 Blob 加速缓存并补齐最新 serverPath；
  //    - 仅在本链接本地存在（无 serverPath，例如超大字体被反代拦截后回退本地库）：原样保留；
  //    - 曾经有 serverPath 但已从最新服务端清单移除（在其他链接上被用户主动删除）：同步移除；
  //    - 新链接本地尚不存在的服务端字体：补建带 serverPath 的记录，跨链接直接走相对路径加载。
  const mergedLocalFonts: Array<TLocalFont | (ThemeStudioSyncFontInput & { kind: 'local'; serverPath: string; createdAt: number })> = [];
  const includedLocalIds = new Set<string>();
  for (const lf of localFonts) {
    if (lf.kind !== 'local') continue;
    const hitServer = serverById.get(lf.id);
    if (hitServer) {
      includedLocalIds.add(lf.id);
      mergedLocalFonts.push({ ...lf, serverPath: hitServer.serverPath });
    } else if (!normalizeServerFontPath(lf.serverPath)) {
      includedLocalIds.add(lf.id);
      mergedLocalFonts.push(lf);
    }
  }
  syncedServerList.forEach((sf, idx) => {
    const clean = normalizeServerFontPath(sf.serverPath);
    if (!clean || includedLocalIds.has(sf.id)) return;
    includedLocalIds.add(sf.id);
    mergedLocalFonts.push({
      id: sf.id,
      name: sf.name,
      family: sf.family,
      kind: 'local',
      serverPath: clean,
      createdAt: nowMs - 1000 - idx,
    });
  });

  const existingUrlById = new Map<string, TLocalFont>();
  const existingUrlByHref = new Map<string, TLocalFont>();
  for (const f of localFonts) {
    if (f.kind === 'url') {
      existingUrlById.set(f.id, f);
      if (f.url) existingUrlByHref.set(f.url, f);
    }
  }

  const syncedUrlFonts = snap.cloudFonts.map((cf, idx) => {
    const prev = existingUrlById.get(cf.id) ?? existingUrlByHref.get(cf.url);
    return {
      id: cf.id,
      name: cf.name,
      family: cf.family,
      kind: 'url' as const,
      url: cf.url,
      createdAt: typeof prev?.createdAt === 'number' ? prev.createdAt : nowMs - idx,
    };
  });

  const mergedFonts: Array<
    | TLocalFont
    | (ThemeStudioSyncFontInput & { kind: 'url'; url: string; createdAt: number })
    | (ThemeStudioSyncFontInput & { kind: 'local'; serverPath: string; createdAt: number })
  > = [
    ...syncedUrlFonts,
    ...mergedLocalFonts,
  ];

  let resolvedFontId = '';
  if (snap.activeFontId) {
    const byId = mergedFonts.find((f) => f.id === snap.activeFontId);
    if (byId) {
      resolvedFontId = byId.id;
    } else {
      const targetCloud = snap.cloudFonts.find((cf) => cf.id === snap.activeFontId);
      const byUrl = targetCloud ? mergedFonts.find((f) => f.kind === 'url' && f.url === targetCloud.url) : undefined;
      if (byUrl) {
        resolvedFontId = byUrl.id;
      } else {
        const targetServer = syncedServerList.find((sf) => sf.id === snap.activeFontId);
        const byServerPath = targetServer
          ? mergedFonts.find((f) => f.kind === 'local' && normalizeServerFontPath(f.serverPath) === normalizeServerFontPath(targetServer.serverPath))
          : undefined;
        if (byServerPath) {
          resolvedFontId = byServerPath.id;
        } else if (snap.activeFontName) {
          const byName = mergedFonts.find((f) => f.name === snap.activeFontName);
          resolvedFontId = byName?.id ?? '';
        }
      }
    }
  }

  return {
    fonts: mergedFonts,
    activeFontId: resolvedFontId,
    studioTypo: { ...DEFAULT_TYPOGRAPHY, ...snap.studioTypo },
    bigAvatar: normalizeBigAvatarConfig(snap.bigAvatar),
    materialLab: normalizeMaterialLabConfig(snap.materialLab),
    themeMods: mergeLookThemeMods(localMods, snap.themeMods ?? {}),
    compressCoversDefault: snap.compressCoversDefault,
  };
}

export type BootStudioSyncDecision =
  | { action: 'use-server'; snapshot: ThemeStudioSyncSnapshot }
  | { action: 'backfill-server'; updatedAt: string }
  | { action: 'keep-local' };

export function resolveBootThemeStudioSync(params: {
  hasLocalIdbData: boolean;
  localSyncUpdatedAt?: string;
  serverSync?: ThemeStudioSyncSnapshot | null;
  activeProfile?: LookProfile | null;
}): BootStudioSyncDecision {
  const { hasLocalIdbData, localSyncUpdatedAt, serverSync, activeProfile } = params;
  const localStamp = typeof localSyncUpdatedAt === 'string' ? localSyncUpdatedAt.trim() : '';

  if (serverSync) {
    if (!hasLocalIdbData || serverSync.updatedAt > localStamp) {
      return { action: 'use-server', snapshot: serverSync };
    }
    if (localStamp > serverSync.updatedAt) {
      return { action: 'backfill-server', updatedAt: localStamp };
    }
    return { action: 'keep-local' };
  }

  if (hasLocalIdbData) {
    return {
      action: 'backfill-server',
      updatedAt: localStamp || LEGACY_STUDIO_BACKFILL_STAMP,
    };
  }

  if (activeProfile) {
    return {
      action: 'use-server',
      snapshot: snapshotFromLookProfile(activeProfile),
    };
  }

  return { action: 'keep-local' };
}
