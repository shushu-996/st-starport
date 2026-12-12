import { CHAT_GALLERY_ARCHIVE_META_KEY, mergeChatGalleryIllustrations, normalizeLocalUserImageKey, type MessageIllustration } from '../../core/illust';

export type GalleryRow = { floor: number; item: MessageIllustration; isHistory: boolean; archive?: string };
export interface AlbumGroups { names: string[]; byImage: Record<string, string> }
export const ALL_SHOTS = '全部图片';
export const LOOSE_SHOTS = '未分组';

export function albumGroups(raw: unknown): AlbumGroups {
  const saved = raw as Partial<AlbumGroups> | null;
  const names = [...new Set((Array.isArray(saved?.names) ? saved.names : []).filter(
    (value): value is string => typeof value === 'string' && !!value.trim() && value !== ALL_SHOTS && value !== LOOSE_SHOTS,
  ))];
  const byImage = Object.fromEntries(Object.entries(saved?.byImage ?? {}).filter(([,name]) => names.includes(name)));
  return { names, byImage };
}

export function moveImages(groups: AlbumGroups, ids: string[], destination: string): AlbumGroups {
  if (destination !== LOOSE_SHOTS && !groups.names.includes(destination)) return groups;
  const byImage = { ...groups.byImage };
  for (const key of ids) {
    if (destination === LOOSE_SHOTS) delete byImage[key];
    else byImage[key] = destination;
  }
  return { names: groups.names, byImage };
}

// 归组只存同源相对路径或稳定槽位标识，不把原图、提示词、带密钥的外链写入设置。
export function shotKey({ floor, item, archive }: GalleryRow, chatId: string, origin: string): string {
  return normalizeLocalUserImageKey(item.imageUrl, origin)
    ?? JSON.stringify([archive || chatId, floor, item.id, item.createdAt, item.seed]);
}

export function collectCardArchives(raw: unknown, avatar: string, chatId: string, origin: string) {
  if (!avatar || !raw || typeof raw !== 'object' || 'error' in raw && raw.error) throw Error('没有读到本卡存档');
  const rows: GalleryRow[] = [];
  let missing = 0;
  for (const record of Object.values(raw)) {
    if (!record || typeof record !== 'object') continue;
    if (record.avatar_url && record.avatar_url !== avatar) continue;
    const name = String(record.file_id || String(record.file_name ?? '').replace(/\.jsonl$/i, ''));
    if (!name || name === chatId) continue;
    const archive = record.chat_metadata?.[CHAT_GALLERY_ARCHIVE_META_KEY];
    if (!Array.isArray(archive)) { missing++; continue; }
    // 展示其他存档的本地归档，不请求任意外链，不拿其他存档的楼号去当前聊天做写操作。
    for (const row of mergeChatGalleryIllustrations([], archive, { sameOrigin: origin })) {
      if (normalizeLocalUserImageKey(row.item.imageUrl, origin) && new URL(row.item.imageUrl, origin).origin === origin) {
        rows.push({ ...row, archive: name });
      }
    }
  }
  rows.sort((a,b) => String(b.item.createdAt || '').localeCompare(String(a.item.createdAt || '')));
  return { rows, missing };
}

export function combineCardImages(current: GalleryRow[], history: GalleryRow[], chatId: string, origin: string): GalleryRow[] {
  const used = new Set<string>();
  return [...current, ...history].filter(row => {
    const id = shotKey(row, chatId, origin);
    if (used.has(id)) return false;
    used.add(id);
    return true;
  });
}
