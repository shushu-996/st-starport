/**
 * 工具箱数据的合并规则（纯函数，可单测）。
 *
 * 酒馆保存设置时是整份覆盖 settings.json：开着的旧页面会用它内存里的旧数据盖掉新数据。
 * 所以工具箱另外存一份自己的文件，每次写之前先读回来，按「每条记录谁新留谁」合并。
 * 删除也要记下来（墓碑：被删的时间），不然合并时会把删掉的东西又带回来。
 */

export const STORE_SECTIONS = ['cards', 'profiles', 'regexOwners', 'presetInfo', 'pluginInfo', 'worldSources', 'themeInfo', 'charAppearances', 'charUserAppearances', 'personaAppearances', 'charRoster', 'cardRoster', 'cardLockPrefs', 'stylePresets', 'illustProfiles', 'lookProfiles', 'vibes', 'chatNotes', 'memos', 'quoteMarks', 'personaAvatarRotations', 'characterAvatarRotations', 'ttsVoices', 'cardTtsCast'] as const;
export type StoreSection = (typeof STORE_SECTIONS)[number];

type Rec = Record<string, unknown>;
export type StoreData = Partial<Record<StoreSection, Record<string, Rec>>>;
export type Tombstones = Partial<Record<StoreSection, Record<string, string>>>;
export interface StoreSnapshot {
  data: StoreData;
  deleted: Tombstones;
  /** 全局剧情生图配置快照（按 `updatedAt` 保留最新修改，防止多标签页旧内存覆盖或刷新丢配置） */
  illust?: Rec;
  /** 全局星声语音配音配置快照（按 `updatedAt` 保留最新修改，不含明文密钥） */
  tts?: Rec;
  /** 主题美化实时排版、云字体与实验室参数轻量快照（按 `updatedAt` 保留最新修改，跨链接/换域名自动恢复） */
  themeStudioSync?: Rec;
  /** AI 人设编织模版、自定义提示词、历史记录与自动更新快照（按 `updatedAt` 保留最新修改） */
  personaWeaver?: Rec;
  /** 星忆叙事记忆全局渠道与记账策略快照（按 `updatedAt` 保留最新修改） */
  starMem?: Rec;
  /** 星轨离场世界推演全局副 API、步频与预算配置快照（按 `updatedAt` 保留最新修改） */
  orbit?: Rec;
}

/** When a record was last changed (ISO string; '' = unknown, which loses to anything dated). */
export function stampOf(section: StoreSection, rec: Rec | undefined): string {
  if (!rec) return '';
  const v = section === 'profiles' ? (rec.updatedAt ?? rec.savedAt) : section === 'regexOwners' ? rec.at : rec.updatedAt;
  return typeof v === 'string' ? v : '';
}

function illustStampOf(rec: Rec | undefined): string {
  if (!rec || typeof rec !== 'object') return '';
  const v = rec.updatedAt;
  return typeof v === 'string' ? v : '';
}

function hasIllustKeys(rec: Rec | undefined): rec is Rec {
  return !!rec && typeof rec === 'object' && Object.keys(rec).length > 0;
}

/**
 * Merge two snapshots. Per record the newer one wins (ties: `local`). A record is dropped when it
 * was deleted at or after its own last change.
 */
export function mergeStores(local: StoreSnapshot, remote: StoreSnapshot): StoreSnapshot {
  const data: StoreData = {};
  const deleted: Tombstones = {};
  for (const sec of STORE_SECTIONS) {
    const a = local.data[sec] ?? {};
    const b = remote.data[sec] ?? {};
    const ta = local.deleted[sec] ?? {};
    const tb = remote.deleted[sec] ?? {};
    const tomb: Record<string, string> = { ...tb };
    for (const [k, t] of Object.entries(ta)) if (!tomb[k] || t > tomb[k]) tomb[k] = t;
    const out: Record<string, Rec> = {};
    for (const k of new Set([...Object.keys(a), ...Object.keys(b)])) {
      const ra = a[k];
      const rb = b[k];
      const pick = !ra ? rb : !rb ? ra : stampOf(sec, rb) > stampOf(sec, ra) ? rb : ra;
      if (!pick) continue;
      if (tomb[k] && tomb[k] >= stampOf(sec, pick)) continue;
      out[k] = pick;
    }
    // A tombstone only matters while some copy might still hold the record; keep a month of them.
    const cutoff = new Date(Date.now() - 30 * 86400000).toISOString();
    for (const [k, t] of Object.entries(tomb)) if (t < cutoff && !(k in a) && !(k in b)) delete tomb[k];
    data[sec] = out;
    deleted[sec] = tomb;
  }
  const la = hasIllustKeys(local.illust) ? local.illust : undefined;
  const rb = hasIllustKeys(remote.illust) ? remote.illust : undefined;
  const illust = !la ? rb : !rb ? la : illustStampOf(rb) > illustStampOf(la) ? rb : la;
  const va = hasIllustKeys(local.tts) ? local.tts : undefined;
  const vb = hasIllustKeys(remote.tts) ? remote.tts : undefined;
  const tts = !va ? vb : !vb ? va : illustStampOf(vb) > illustStampOf(va) ? vb : va;
  const ta = hasIllustKeys(local.themeStudioSync) ? local.themeStudioSync : undefined;
  const tb = hasIllustKeys(remote.themeStudioSync) ? remote.themeStudioSync : undefined;
  const themeStudioSync = !ta ? tb : !tb ? ta : illustStampOf(tb) > illustStampOf(ta) ? tb : ta;
  const pa = hasIllustKeys(local.personaWeaver) ? local.personaWeaver : undefined;
  const pb = hasIllustKeys(remote.personaWeaver) ? remote.personaWeaver : undefined;
  const personaWeaver = !pa ? pb : !pb ? pa : illustStampOf(pb) > illustStampOf(pa) ? pb : pa;
  const ma = hasIllustKeys(local.starMem) ? local.starMem : undefined;
  const mb = hasIllustKeys(remote.starMem) ? remote.starMem : undefined;
  const starMem = !ma ? mb : !mb ? ma : illustStampOf(mb) > illustStampOf(ma) ? mb : ma;
  const oa = hasIllustKeys(local.orbit) ? local.orbit : undefined;
  const ob = hasIllustKeys(remote.orbit) ? remote.orbit : undefined;
  const orbit = !oa ? ob : !ob ? oa : illustStampOf(ob) > illustStampOf(oa) ? ob : oa;
  return {
    data,
    deleted,
    ...(illust ? { illust } : {}),
    ...(tts ? { tts } : {}),
    ...(themeStudioSync ? { themeStudioSync } : {}),
    ...(personaWeaver ? { personaWeaver } : {}),
    ...(starMem ? { starMem } : {}),
    ...(orbit ? { orbit } : {}),
  };
}

/** Cheap equality for "did the merge change anything". */
export function sameStore(a: StoreSnapshot, b: StoreSnapshot): boolean {
  return (
    JSON.stringify(a.data) === JSON.stringify(b.data) &&
    JSON.stringify(a.illust ?? null) === JSON.stringify(b.illust ?? null) &&
    JSON.stringify(a.tts ?? null) === JSON.stringify(b.tts ?? null) &&
    JSON.stringify(a.themeStudioSync ?? null) === JSON.stringify(b.themeStudioSync ?? null) &&
    JSON.stringify(a.personaWeaver ?? null) === JSON.stringify(b.personaWeaver ?? null) &&
    JSON.stringify(a.starMem ?? null) === JSON.stringify(b.starMem ?? null) &&
    JSON.stringify(a.orbit ?? null) === JSON.stringify(b.orbit ?? null)
  );
}
