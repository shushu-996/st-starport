import { signal } from '@preact/signals';
import {
  applyLookProfile as mapLookProfile,
  mergeLookThemeMods,
  normalizeServerFontPath,
  packLookProfile,
  parseLookProfileJson,
  snapshotLookThemeMods,
  type LookProfile,
  type LookProfileSource,
} from '../core/lookProfile';
import {
  accentId,
  applyLook,
  bgShade,
  currentStTheme,
  loadThemes,
  lookId,
  lookOn,
  quoteId,
  readWidth,
  setLook,
  stThemes,
  themeTick,
  useBuiltInLook,
  useStTheme,
} from '../look/look';
import { AVATAR_BG, CUSTOM_BG, lockedFile, setChatBg } from '../look/chatBg';
import {
  activeFontId,
  applyActiveThemeModsToDom,
  applyFontsAndTypoToDom,
  applyMaterialLabToDom,
  compressCoversDefault,
  persistThemeStudioState,
  setCompressCoversDefault,
  studioBigAvatar,
  studioFonts,
  studioMaterialLab,
  studioTick,
  studioTypo,
  themeModsMap,
} from './studio/themeStudio';
import { mesLayoutOn } from '../shell/mesActions';
import { ctx, saveSettings, settings, toast } from '../st/st';
import { markDeleted } from '../st/store';

export const lookProfilesTick = signal(0);

export function allLookProfiles(): LookProfile[] {
  return Object.values(settings().lookProfiles ?? {}).sort((a, b) => String(b.updatedAt).localeCompare(String(a.updatedAt)));
}

function profileSource(): LookProfileSource {
  const curFont = studioFonts.value.find((f) => f.id === activeFontId.value) ?? null;
  const source: LookProfileSource = {
    look: lookOn.value,
    lookId: lookId.value,
    accent: accentId.value,
    quoteColor: quoteId.value ?? undefined,
    readWidth: readWidth.value,
    bgShade: bgShade.value,
    bgShadePercent: settings().bgShadePercent,
    phoneMesLayout: mesLayoutOn.value,
    stTheme: lookOn.value ? undefined : currentStTheme(),
    activeFontId: activeFontId.value,
    ...(curFont ? { activeFontName: curFont.name } : {}),
    ...(curFont && curFont.kind === 'url' && curFont.url
      ? {
          activeCloudFont: {
            id: curFont.id,
            name: curFont.name,
            family: curFont.family,
            url: curFont.url,
          },
        }
      : {}),
    ...(curFont && curFont.kind === 'local' && normalizeServerFontPath(curFont.serverPath)
      ? {
          activeServerFont: {
            id: curFont.id,
            name: curFont.name,
            family: curFont.family,
            serverPath: normalizeServerFontPath(curFont.serverPath)!,
          },
        }
      : {}),
    studioTypo: { ...studioTypo.value },
    bigAvatar: { ...studioBigAvatar.value },
    materialLab: { ...studioMaterialLab.value },
    themeMods: snapshotLookThemeMods(themeModsMap.value),
    compressCoversDefault: compressCoversDefault.value,
  };
  if (ctx().chatMetadata) {
    const bg = lockedFile();
    if (bg && bg !== CUSTOM_BG && bg !== AVATAR_BG && !bg.startsWith('user/images/')) {
      source.chatBgFile = bg;
    }
  }
  return source;
}

export function saveCurrentAsLookProfile(name: string, existingId?: string): LookProfile {
  const id = existingId || `look_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;
  const rec = packLookProfile(name, profileSource(), id, new Date().toISOString());
  const s = settings();
  s.lookProfiles[id] = rec;
  delete s.deleted?.lookProfiles?.[id];
  s.activeLookProfileId = id;
  saveSettings();
  lookProfilesTick.value++;
  return rec;
}

export async function applyStoredLookProfile(profileId: string, quiet = false): Promise<boolean> {
  const profile = settings().lookProfiles?.[profileId];
  if (!profile) return false;
  const applied = mapLookProfile(profile);

  // 若目标是第三方酒馆主题，先确认已安装且用户未取消确认弹窗，避免半截状态被写入
  if (!applied.settings.look && applied.settings.stTheme) {
    if (!stThemes.value.length) await loadThemes();
    const existsInSelect = Boolean(
      stThemes.value.some((t) => t.name === applied.settings.stTheme) ||
      Array.from(document.querySelectorAll<HTMLOptionElement>('#themes option')).some((o) => o.value === applied.settings.stTheme),
    );
    if (!existsInSelect) {
      if (!quiet) toast('warning', `当前酒馆未安装主题「${applied.settings.stTheme}」，请先安装该主题后再应用方案`);
      return false;
    }
    await useStTheme(applied.settings.stTheme);
    if (currentStTheme() !== applied.settings.stTheme) return false;
  }

  const s = settings();
  s.look = applied.settings.look;
  s.lookId = applied.settings.lookId;
  s.accent = applied.settings.accent;
  if (applied.settings.quoteColor) s.quoteColor = applied.settings.quoteColor; else delete s.quoteColor;
  s.readWidth = applied.settings.readWidth;
  s.bgShade = applied.settings.bgShade;
  if (applied.settings.bgShadePercent === undefined) delete s.bgShadePercent;
  else s.bgShadePercent = applied.settings.bgShadePercent;
  s.phoneMesLayout = applied.settings.phoneMesLayout;
  s.activeLookProfileId = profile.id;
  saveSettings();

  // 网络字体与已同步到酒馆服务端的上传字体随方案自动注册；纯本地字体若跨设备 ID 不同则按名称智能回退匹配
  let resolvedFontId = applied.activeFontId;
  if (applied.activeCloudFont?.url) {
    const cf = applied.activeCloudFont;
    const hit = studioFonts.value.find((f) => f.id === cf.id || (f.kind === 'url' && f.url === cf.url));
    if (hit) {
      resolvedFontId = hit.id;
    } else {
      studioFonts.value = [{ id: cf.id, name: cf.name, family: cf.family, kind: 'url', url: cf.url, createdAt: Date.now() }, ...studioFonts.value];
      resolvedFontId = cf.id;
    }
  } else if (applied.activeServerFont && normalizeServerFontPath(applied.activeServerFont.serverPath)) {
    const sf = applied.activeServerFont;
    const cleanPath = normalizeServerFontPath(sf.serverPath)!;
    const hit = studioFonts.value.find(
      (f) => f.id === sf.id || (f.kind === 'local' && normalizeServerFontPath(f.serverPath) === cleanPath),
    );
    if (hit) {
      if (!hit.serverPath) {
        studioFonts.value = studioFonts.value.map((f) => (f.id === hit.id ? { ...f, serverPath: cleanPath } : f));
      }
      resolvedFontId = hit.id;
    } else {
      studioFonts.value = [
        { id: sf.id, name: sf.name, family: sf.family, kind: 'local', serverPath: cleanPath, createdAt: Date.now() },
        ...studioFonts.value,
      ];
      resolvedFontId = sf.id;
    }
  } else if (resolvedFontId && !studioFonts.value.some((f) => f.id === resolvedFontId) && applied.activeFontName) {
    const byName = studioFonts.value.find((f) => f.name === applied.activeFontName);
    resolvedFontId = byName?.id ?? '';
  }

  activeFontId.value = resolvedFontId;
  studioTypo.value = { ...applied.studioTypo };
  studioBigAvatar.value = { ...applied.bigAvatar };
  studioMaterialLab.value = { ...applied.materialLab };
  themeModsMap.value = mergeLookThemeMods(themeModsMap.value, applied.themeMods) as typeof themeModsMap.value;
  setCompressCoversDefault(applied.compressCoversDefault, false);
  mesLayoutOn.value = applied.settings.phoneMesLayout;
  applyFontsAndTypoToDom();
  applyMaterialLabToDom();
  applyActiveThemeModsToDom();
  studioTick.value++;
  await persistThemeStudioState();

  if (applied.settings.look) {
    await useBuiltInLook(applied.settings.lookId);
  } else if (!applied.settings.stTheme) {
    setLook(false);
  }
  applyLook();
  applyActiveThemeModsToDom();
  if (applied.settings.chatBgFile) await setChatBg(applied.settings.chatBgFile);
  themeTick.value++;
  lookProfilesTick.value++;
  if (!quiet) toast('success', `已切换美化方案「${profile.name}」`);
  return true;
}

export function deleteLookProfile(profileId: string): void {
  const s = settings();
  if (!s.lookProfiles?.[profileId]) return;
  delete s.lookProfiles[profileId];
  markDeleted('lookProfiles', profileId);
  if (s.activeLookProfileId === profileId) delete s.activeLookProfileId;
  saveSettings();
  lookProfilesTick.value++;
}

export function importLookProfileJson(raw: string): LookProfile {
  const parsed = parseLookProfileJson(raw);
  const id = `look_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;
  const imported = { ...parsed, id, updatedAt: new Date().toISOString() };
  const s = settings();
  s.lookProfiles[id] = imported;
  delete s.deleted?.lookProfiles?.[id];
  saveSettings();
  lookProfilesTick.value++;
  return imported;
}
