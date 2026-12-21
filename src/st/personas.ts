import { characterByAvatar } from './characterIndex';
/**
 * 人设：建、改、复制、删、换头像。数据全在酒馆自己的地方，建出来的人设和在酒馆人设面板里建的一样：
 * - 名字：power_user.personas[头像文件名]
 * - 描述等：power_user.persona_descriptions[头像文件名]（正在用的那个人设，酒馆另外把描述抄在 power_user.persona_description）
 * - 头像：User Avatars/ 下的图片，文件名就是人设的 id
 */
import { APP_NAME, confirmText, ctx, currentCharacter, loaded, stModule, toast, type Any } from './st';

const pu = (): Any => ctx().powerUserSettings ?? {};
export const currentPersona = (): string => String(loaded.personas?.user_avatar ?? '');
export const personaName = (id: string): string => pu().personas?.[id] || id;
/** 用户设定名称（酒馆人设的 title，选填，只用来区分同名人设）。 */
export const personaTitle = (id: string): string => String(pu().persona_descriptions?.[id]?.title ?? '').trim();
/** 只能写一行的地方：「名字 · 用户设定名称」 */
export const personaLabel = (id: string): string => [personaName(id), personaTitle(id)].filter(Boolean).join(' · ');
export const personaIds = (): string[] => Object.keys(pu().personas ?? {}).sort((a, b) => personaName(a).localeCompare(personaName(b), 'zh'));
export function personaDesc(id: string): string {
  const d = pu().persona_descriptions?.[id];
  if (d) return String(d.description ?? '');
  return id === currentPersona() ? String(pu().persona_description ?? '') : '';
}

/** 换过头像的人设：图片地址后面加上时间，不然浏览器还显示缓存里的旧图。 */
const stamp: Record<string, number> = {};
const stamped = (id: string, url: string): string => (stamp[id] ? `${url}${url.includes('?') ? '&' : '?'}t=${stamp[id]}` : url);
export const personaThumb = (id: string): string => stamped(id, ctx().getThumbnailUrl?.('persona', id) ?? `User Avatars/${id}`);
/** 原图：详情页的大图用，缩略图放大了会糊。 */
export const personaImage = (id: string): string => stamped(id, `User Avatars/${id}`);

/** 专用这个人设的卡（兼容标准酒馆 `connections` 与 Luker 卡面 `dedicated_personas`）。 */
export function extractLukerDedicatedIds(char: Any): string[] {
  const entries = char?.data?.extensions?.luker?.dedicated_personas;
  if (!Array.isArray(entries)) return [];
  return entries
    .map((e: unknown) => (typeof e === 'string' ? e.trim() : String((e as { avatar?: unknown })?.avatar ?? '').trim()))
    .filter(Boolean);
}

export function personaCards(id: string): { avatar: string; name: string }[] {
  const conns = (pu().persona_descriptions?.[id]?.connections ?? []) as { type: string; id: string }[];
  const chars = (ctx().characters ?? []) as Any[];
  const seen = new Set<string>();
  const out: { avatar: string; name: string }[] = [];
  const pushChar = (c: Any) => {
    const av = String(c?.avatar ?? '').trim();
    if (!av || seen.has(av)) return;
    seen.add(av);
    out.push({ avatar: av, name: String(c?.name ?? av) });
  };
  for (const x of conns) {
    if (x.type === 'character') {
      const hit = characterByAvatar(ctx(), x.id);
      if (hit) pushChar(hit);
    }
  }
  for (const c of chars) {
    if (extractLukerDedicatedIds(c).includes(id)) pushChar(c);
  }
  return out;
}

/**
 * 同步更新 Luker 分支存在角色卡 JSON 里的 `data.extensions.luker.dedicated_personas`。
 * Luker 启动时会通过 `pruneLegacyCharacterConnections()` 清空 `persona_descriptions[id].connections` 里的 `character` 项，
 * 只认角色卡上的 `dedicated_personas`；因此绑卡/解绑必须同步写回角色卡。
 */
export async function syncLukerCharacterDedicatedPersona(
  personaId: string,
  charAvatar: string,
  mode: 'bind' | 'unbind',
  allowMulti = true,
): Promise<void> {
  if (!personaId || !charAvatar) return;
  const c = ctx();
  const rawChar = characterByAvatar(c, charAvatar);
  if (!rawChar) return;
  const pMod = loaded.personas ?? (await stModule('/scripts/personas.js'));
  const hasLukerApi = typeof pMod?.setCharacterDedicatedPersonaEntries === 'function';
  const existingEntries: Any[] = Array.isArray(rawChar?.data?.extensions?.luker?.dedicated_personas)
    ? rawChar.data.extensions.luker.dedicated_personas
    : [];
  if (!hasLukerApi && !existingEntries.length && !rawChar?.data?.extensions?.luker) return;

  const normalizedExisting = existingEntries
    .map((e: Any) => (typeof e === 'string' ? { avatar: e.trim(), name: personaName(e.trim()) } : e))
    .filter((e: Any) => String(e?.avatar ?? '').trim());

  let nextEntries: Any[];
  if (mode === 'bind') {
    const d = ensureDescriptor(personaId);
    const entry = {
      avatar: personaId,
      name: personaName(personaId),
      description: personaDesc(personaId),
      position: d?.position ?? pu().persona_description_position ?? 0,
      depth: d?.depth ?? pu().persona_description_depth ?? 2,
      role: d?.role ?? pu().persona_description_role ?? 0,
      lorebook: d?.lorebook ?? '',
      title: personaTitle(personaId),
    };
    const base = allowMulti
      ? normalizedExisting.filter((e: Any) => String(e.avatar).trim() !== personaId)
      : [];
    nextEntries = [...base, entry];
  } else {
    nextEntries = normalizedExisting.filter((e: Any) => String(e.avatar).trim() !== personaId);
    if (nextEntries.length === normalizedExisting.length) return;
  }

  // Luker compares the live array before deciding whether to persist the
  // update. Mutating the host object first makes a real change look identical.
  if (hasLukerApi) {
    const ok = await pMod.setCharacterDedicatedPersonaEntries(charAvatar, nextEntries, { restoreRemovedToGlobal: true });
    if (ok === false) return;
  } else if (typeof fetch === 'function' && typeof c.getRequestHeaders === 'function') {
    const res = await fetch('/api/characters/merge-attributes', {
      method: 'POST', headers: c.getRequestHeaders(),
      body: JSON.stringify({ avatar: charAvatar, data: { extensions: { luker: { dedicated_personas: nextEntries } } } }),
    });
    if (!res.ok) return;
  } else return;
  const ext = (rawChar.data ??= {}).extensions ??= {};
  // Newer hosts update their own copy, including normalized descriptors.
  if (ext.luker?.dedicated_personas === existingEntries || !ext.luker?.dedicated_personas) {
    ext.luker = { ...ext.luker, dedicated_personas: nextEntries };
  }
}

/** 人设还没有 persona_descriptions 这一条（只填过名字和头像）时建一条：正在用的抄酒馆现在的描述，别的留空。 */
export function ensureDescriptor(id: string): Any | null {
  const p = pu();
  if (id === currentPersona()) loaded.personas?.getOrCreatePersonaDescriptor?.();
  const all = p.persona_descriptions ?? (p.persona_descriptions = {});
  if (!all[id] && p.personas?.[id] !== undefined) {
    all[id] = { description: '', position: p.persona_description_position ?? 0, depth: p.persona_description_depth ?? 2, role: p.persona_description_role ?? 0, lorebook: '', connections: [], title: '' };
  }
  return all[id] ?? null;
}

const emit = (key: string, data: unknown) => { const ev = ctx().eventTypes?.[key]; if (ev) void ctx().eventSource?.emit(ev, data); };
/** 酒馆人设面板里的列表重新画一遍（面板开着时能马上看到）。 */
const refreshPanel = (id?: string) => loaded.personas?.getUserAvatars?.(true, id ?? '');

// ------------------------------------------------------------ 头像 ---

export interface PickedAvatar { file: File; crop?: unknown; url: string }

/** 选一张图，和酒馆一样让人框一下要显示的部分（酒馆设了「不缩放头像」就不框）。取消返回 null。 */
export async function pickAvatar(): Promise<PickedAvatar | null> {
  const input = Object.assign(document.createElement('input'), { type: 'file', accept: 'image/*' });
  const file = await new Promise<File | null>((resolve) => {
    input.addEventListener('change', () => resolve(input.files?.[0] ?? null), { once: true });
    input.addEventListener('cancel', () => resolve(null), { once: true });
    input.click();
  });
  if (!file) return null;
  const utils = await stModule('/scripts/utils.js');
  const ok: File = (await utils?.ensureImageFormatSupported?.(file)) ?? file;
  const url = URL.createObjectURL(ok);
  if (pu().never_resize_avatars) return { file: ok, url };
  const popup = await stModule('/scripts/popup.js');
  const Popup = ctx().Popup;
  const type = popup?.POPUP_TYPE?.CROP;
  if (!Popup || type === undefined) return { file: ok, url };
  const dataUrl = await new Promise<string>((resolve) => { const r = new FileReader(); r.onload = () => resolve(String(r.result)); r.readAsDataURL(ok); });
  const dlg = new Popup('框出头像要显示的部分', type, '', { cropImage: dataUrl });
  if (!(await dlg.show())) { URL.revokeObjectURL(url); return null; }
  return { file: ok, crop: dlg.cropData, url };
}

async function upload(id: string, file: Blob, crop?: unknown): Promise<void> {
  const form = new FormData();
  form.append('avatar', file instanceof File ? file : new File([file], 'avatar.png', { type: file.type || 'image/png' }));
  form.append('overwrite_name', id);
  const url = `/api/avatars/upload${crop ? `?crop=${encodeURIComponent(JSON.stringify(crop))}` : ''}`;
  const r = await fetch(url, { method: 'POST', headers: ctx().getRequestHeaders({ omitContentType: true }), cache: 'no-cache', body: form });
  if (!r.ok) throw new Error(`错误 ${r.status}`);
  stamp[id] = Date.now();
  // 和酒馆一样把浏览器缓存里的旧图换掉：酒馆自己的地方（聊天、人设面板）用的是不带时间的地址
  await Promise.all([`User Avatars/${encodeURIComponent(id)}`, ctx().getThumbnailUrl?.('persona', id)].filter(Boolean).map((u) => fetch(u, { cache: 'reload' }).catch(() => null)));
}

const imageOf = async (url: string): Promise<Blob> => {
  const r = await fetch(url, { cache: 'no-cache' });
  if (!r.ok) throw new Error(`错误 ${r.status}`);
  return r.blob();
};

/** 换头像。正在用的人设：聊天里自己那几条消息的头像也跟着换。 */
export async function setPersonaAvatar(id: string, picked: PickedAvatar): Promise<void> {
  await upload(id, picked.file, picked.crop);
  URL.revokeObjectURL(picked.url);
  if (id === currentPersona()) {
    for (const img of document.querySelectorAll<HTMLImageElement>('#chat .mes[is_user="true"][force_avatar="false"] .avatar img')) img.src = personaThumb(id);  }
  emit('PERSONA_UPDATED', id);
  await refreshPanel(id);
}

/** 直接把生成的插图（Blob）设为指定 User 人设的头像，无需手动下载再上传。 */
export async function setPersonaAvatarFromBlob(id: string, blob: Blob): Promise<void> {
  await upload(id, blob);
  if (id === currentPersona()) {
    for (const img of document.querySelectorAll<HTMLImageElement>('#chat .mes[is_user="true"][force_avatar="false"] .avatar img')) {
      img.src = personaThumb(id);
    }
  }
  emit('PERSONA_UPDATED', id);
  await refreshPanel(id);
}

// ------------------------------------------------------------ 建 / 改 ---

/** 建一个人设。`from`：从这个人设复制（头像、插入位置、世界书都抄过来，不抄绑定的卡）。返回新人设的 id。 */
export async function createPersona({ name, description, avatar, from }: { name: string; description: string; avatar?: PickedAvatar | null; from?: string }): Promise<string> {
  const id = `${Date.now()}-${name.replace(/[^a-zA-Z0-9]/g, '')}.png`;
  // 先传头像：传不上就什么都不建
  // 复制时原来的头像图片找不到（被删了），就用酒馆的默认头像
  const fallback = async () => imageOf((await stModule('/script.js'))?.default_user_avatar ?? 'img/user-default.png');
  if (avatar) await upload(id, avatar.file, avatar.crop);
  else await upload(id, from ? await imageOf(`User Avatars/${encodeURIComponent(from)}`).catch(fallback) : await fallback());
  if (avatar) URL.revokeObjectURL(avatar.url);
  const p = pu();
  const src = from ? ensureDescriptor(from) : null;
  if (loaded.personas?.initPersona) await loaded.personas.initPersona(id, name, description, src?.title ?? '');
  else p.personas[id] = name;
  const d = ensureDescriptor(id);
  if (d) {
    d.description = description;
    if (src) Object.assign(d, { position: src.position, depth: src.depth, role: src.role, lorebook: src.lorebook ?? '' });
  }
  ctx().saveSettingsDebounced();
  await refreshPanel(id);
  return id;
}

export async function renamePersona(id: string, name: string): Promise<void> {
  const newName = name.trim();
  if (!id || !newName) return;
  const c = ctx();
  const host = loaded.personas ?? await stModule('/scripts/personas.js');
  const script = await stModule('/script.js');
  const names = pu().personas;
  const hasGlobalName = names && Object.hasOwn(names, id);
  let oldName: string | undefined = hasGlobalName ? String(names[id]) : undefined;
  let changed = false;

  // Luker 还会从角色卡里的专属人设读取名字。按头像 ID 更新，和同名人设无关。
  if (typeof host?.setCharacterDedicatedPersonaEntries === 'function') {
    for (const character of c.characters ?? []) {
      const entries: Any[] = host.getDedicatedPersonaEntriesFromCharacter?.(character) ?? [];
      const matchesAvatar = (item: Any) => String(item?.avatar ?? '').trim() === id;
      const entry = entries.find(matchesAvatar);
      if (!entry) continue;
      oldName ??= String(entry.name ?? id);
      if (entry.name === newName) continue;
      const next = entries.map((item) => matchesAvatar(item) ? { ...item, name: newName } : item);
      if (!await host.setCharacterDedicatedPersonaEntries(character.avatar, next)) {
        throw new Error(changed ? '部分角色卡已保存，请再试一次。' : '酒馆未能保存此卡的专属人设。');
      }
      changed = true;
    }
  }

  if (hasGlobalName && Object.hasOwn(names, id) && names[id] !== newName) {
    names[id] = newName;
    changed = true;
  }
  if (oldName === undefined) throw new Error('找不到这个人设。');
  if (!changed) return;

  if (id === currentPersona()) script?.setUserName?.(newName, { toastPersonaNameChange: false });
  c.saveSettingsDebounced();
  emit('PERSONA_RENAMED', { avatarId: id, oldName, newName });
  await refreshPanel(id);
}

/** 改用户设定名称。和酒馆一样：空的就删掉这一项。 */
export async function setPersonaTitle(id: string, title: string): Promise<void> {
  const d = ensureDescriptor(id);
  if (!d || String(d.title ?? '') === title) return;
  if (title) d.title = title; else delete d.title;
  ctx().saveSettingsDebounced();
  await refreshPanel(id);
}

/** 改描述。正在用的人设：酒馆发给 AI 的那份和人设面板里的输入框也一起改。 */
export function setPersonaDesc(id: string, description: string): void {
  const d = ensureDescriptor(id);
  if (!d) return;
  d.description = description;
  if (id === currentPersona()) {
    pu().persona_description = description;
    loaded.personas?.setPersonaDescription?.();
  }
  ctx().saveSettingsDebounced();
}

/**
 * 在不篡改当前聊天存档锁（chat_metadata.persona）的前提下切换当前生效人设：
 * 酒馆与 Luker 开启 `power_user.persona_auto_lock` 时，直接调用 `setUserAvatar(B)` 会强行把后台打开着的那段聊天的
 * `chat_metadata.persona` 覆写成 `B`（哪怕那段聊天原本锁的是 `A`，或者玩家只是在全局管理/本卡设置里换人设）。
 * 这里临时挂起 `persona_auto_lock` 并显式传入 `syncChatPersona: false`，保证只有「本存档锁定（lockChatPersona）」才会写存档锁。
 */
export async function switchUserAvatarSafely(id: string): Promise<void> {
  if (!id || id === currentPersona()) return;
  const c = ctx();
  const p = pu();
  const meta = c.chatMetadata;
  const hadLock = meta ? Object.prototype.hasOwnProperty.call(meta, 'persona') : false;
  const prevLock = meta?.persona;
  const hadLastUser = meta ? Object.prototype.hasOwnProperty.call(meta, 'last_user_persona') : false;
  const prevLastUser = hadLastUser && meta?.last_user_persona ? structuredClone(meta.last_user_persona) : undefined;
  const hadTracked = meta ? Object.prototype.hasOwnProperty.call(meta, 'luker_last_user_persona') : false;
  const prevTracked = hadTracked && meta?.luker_last_user_persona ? structuredClone(meta.luker_last_user_persona) : undefined;
  const prevAutoLock = p.persona_auto_lock;
  p.persona_auto_lock = false;
  try {
    await loaded.personas?.setUserAvatar?.(id, { toastPersonaNameChange: false, syncChatPersona: false });
  } finally {
    p.persona_auto_lock = prevAutoLock;
    if (meta) {
      if (hadLock) meta.persona = prevLock;
      else delete meta.persona;
      if (hadLastUser) meta.last_user_persona = prevLastUser;
      else delete meta.last_user_persona;
      if (hadTracked) meta.luker_last_user_persona = prevTracked;
      else delete meta.luker_last_user_persona;
    }
  }
}

/** 记录玩家在本次会话中明确手动对某段聊天执行的人设选用或锁定，避免误锁自愈守卫误改玩家刚刚手选的新人设。 */
const manualChatLocks = new Set<string>();

function activeChatLockScopeKey(): string {
  const c = ctx();
  const who = c.groupId ? `g:${c.groupId}` : `c:${currentCharacter()?.avatar ?? ''}`;
  const cid = String(c.getCurrentChatId?.() ?? c.chatId ?? '');
  return `${who}::${cid}`;
}

/** 玩家在当前打开的聊天里通过星港手选/切换了某个人设时调用，本轮会话内不再把该选择当成误抢切回退。 */
export function markManualChatPersonaChoice(id: string): void {
  const clean = String(id ?? '').trim();
  if (!clean) return;
  manualChatLocks.add(`${activeChatLockScopeKey()}::${clean}`);
}

/** 从消息的 force_avatar（如 `/thumbnail?type=persona&file=1746.png` 或 `User Avatars/1746.png`）提取真实头像文件名。 */
export function extractAvatarIdFromForceAvatar(raw: unknown): string {
  const s = String(raw ?? '').trim();
  if (!s) return '';
  try {
    if (s.includes('file=')) {
      const u = new URL(s, 'http://localhost');
      const f = u.searchParams.get('file');
      if (f) return decodeURIComponent(f).replace(/^[/\\]+/, '');
    }
  } catch { /* ignore */ }
  const clean = s.split('?')[0].replace(/\\/g, '/');
  const base = clean.slice(clean.lastIndexOf('/') + 1);
  try { return decodeURIComponent(base); } catch { return base; }
}

/** 历史楼层的轮换图属于原人设，不是独立人设；找不到时回到当前人设。 */
export function wardrobePersonaForMessage(message: Any): string {
  const known = pu().personas ?? {};
  const active = currentPersona();
  const exact = [message?.extra?.stnPersonaAvatar?.personaId, extractAvatarIdFromForceAvatar(message?.force_avatar), message?.extra?.stnPersonaBaseAvatar]
    .find((id): id is string => typeof id === 'string' && Object.prototype.hasOwnProperty.call(known, id));
  return exact || active;
}

export interface ChatPersonaMismatch {
  lockedId: string;
  lockedName: string;
  actualId: string;
  actualName: string;
  wasUnlockedHijack?: boolean;
}

/**
 * 检测当前打开的「已有用户发言记录」的聊天是否被串改成了从没在这段聊天里说过话的别的人设：
 * 1. 历史 `persona_auto_lock` 把存档头 `chat_metadata.persona` 误锁到了别的人设（如整段是「洛澄曜」却锁成了「江逸舟」）；
 * 2. Luker 分支下存档未锁（`chat_metadata.persona` 为空），但角色卡 `dedicated_personas` 里残留了旧绑定（如「索伦」），
 *    导致每次切进这段一直用「崔时乐」聊的存档时，Luker 强行把生效人设切成「索伦」并刷提示。
 */
export function detectMisLockedChatPersona(): ChatPersonaMismatch | null {
  const c = ctx();
  const meta = c.chatMetadata;
  const rawLockedId = String(meta?.persona ?? '').trim();
  const activeId = currentPersona().trim();
  const effectiveId = rawLockedId || activeId;
  if (!effectiveId) return null;
  if (manualChatLocks.has(`${activeChatLockScopeKey()}::${effectiveId}`)) return null;

  const personasMap: Record<string, string> = pu().personas ?? {};
  if (!personasMap[effectiveId]) return null;

  const chat: Any[] = Array.isArray(c.chat) ? c.chat : [];
  const userMsgs = chat.filter((m) => m && m.is_user && !m.is_system && typeof m.name === 'string' && m.name.trim());
  if (!userMsgs.length) return null;

  const effectiveName = personaName(effectiveId).trim();
  const effectiveEverSpoke = userMsgs.some((m) => {
    const av = extractAvatarIdFromForceAvatar(m.force_avatar);
    if (av && av === effectiveId) return true;
    return String(m.name).trim() === effectiveName;
  });
  if (effectiveEverSpoke) return null;

  // 取最新一条用户消息，优先通过 force_avatar 精确命中头像文件名（即使有同名人设也 100% 准确），再按名字回退
  const lastMsg = userMsgs[userMsgs.length - 1];
  const lastAvatar = extractAvatarIdFromForceAvatar(lastMsg.force_avatar);
  let actualId = '';
  if (lastAvatar && personasMap[lastAvatar] !== undefined) {
    actualId = lastAvatar;
  } else {
    const targetName = String(lastMsg.name).trim();
    const charAvatar = currentCharacter()?.avatar;
    const dedicatedIds = extractLukerDedicatedIds(currentCharacter());
    const candidates = Object.keys(personasMap).filter((k) => String(personasMap[k]).trim() === targetName);
    actualId = candidates.find((k) => dedicatedIds.includes(k))
      ?? candidates.find((k) => charAvatar && ((pu().persona_descriptions?.[k]?.connections ?? []) as { type: string; id: string }[]).some((x) => x.type === 'character' && x.id === charAvatar))
      ?? candidates[0]
      ?? '';
  }

  if (!actualId || actualId === effectiveId) return null;
  return {
    lockedId: effectiveId,
    lockedName: effectiveName,
    actualId,
    actualName: personaName(actualId),
    ...(!rawLockedId ? { wasUnlockedHijack: true } : {}),
  };
}

/** 自动修复当前聊天的错锁或被旧卡面关联抢切的人设，并提供 9 秒内一键撤销。 */
export async function repairCurrentChatPersonaMismatch(opts: { notify?: boolean } = {}): Promise<boolean> {
  const mismatch = detectMisLockedChatPersona();
  if (!mismatch) return false;
  const c = ctx();
  const meta = c.chatMetadata;
  if (!meta) return false;

  const scopeKey = activeChatLockScopeKey();
  const hadPrevPersona = Object.prototype.hasOwnProperty.call(meta, 'persona');
  const prevPersona = meta.persona;
  const prevLastUser = meta.last_user_persona ? structuredClone(meta.last_user_persona) : undefined;
  const prevLukerLast = meta.luker_last_user_persona ? structuredClone(meta.luker_last_user_persona) : undefined;

  // 将本存档显式锁回真实发言人设，彻底阻止 Luker 下次打开存档时再次按旧卡面关联抢切成「索伦」
  meta.persona = mismatch.actualId;
  if ('last_user_persona' in meta) {
    meta.last_user_persona = { avatar: mismatch.actualId, name: mismatch.actualName };
  }
  if ('luker_last_user_persona' in meta) {
    meta.luker_last_user_persona = { avatar: mismatch.actualId, name: mismatch.actualName };
  }
  await switchUserAvatarSafely(mismatch.actualId);
  loaded.personas?.setPersonaDescription?.();
  await c.saveMetadata?.();
  emit('PERSONA_UPDATED', mismatch.actualId);

  if (opts.notify !== false) {
    const reasonText = mismatch.wasUnlockedHijack
      ? `原被角色关联抢切为「${mismatch.lockedName}」`
      : `原误锁为「${mismatch.lockedName}」`;
    toast(
      'info',
      `检测到本聊天一直使用「${mismatch.actualName}」，已自动改回并锁定本存档（${reasonText}，点此撤销）。`,
      APP_NAME,
      {
        timeOut: 9000,
        onclick: async () => {
          if (activeChatLockScopeKey() !== scopeKey) return;
          const curMeta = ctx().chatMetadata;
          if (!curMeta) return;
          manualChatLocks.add(`${scopeKey}::${mismatch.lockedId}`);
          if (hadPrevPersona) curMeta.persona = prevPersona;
          else delete curMeta.persona;
          if (prevLastUser !== undefined) curMeta.last_user_persona = prevLastUser;
          if (prevLukerLast !== undefined) curMeta.luker_last_user_persona = prevLukerLast;
          await switchUserAvatarSafely(mismatch.lockedId);
          loaded.personas?.setPersonaDescription?.();
          await ctx().saveMetadata?.();
          emit('PERSONA_UPDATED', mismatch.lockedId);
        },
      },
    );
  }
  return true;
}

let mismatchGuardInstalled = false;
export function installChatPersonaMismatchGuard(active: () => boolean): void {
  if (mismatchGuardInstalled) return;
  mismatchGuardInstalled = true;
  let timer: ReturnType<typeof setTimeout> | undefined;
  const scheduleCheck = () => {
    clearTimeout(timer);
    if (!active()) return;
    // 等宿主自己的 loadPersonaForCurrentChat 跑完后再核对并自愈
    timer = setTimeout(() => {
      // An explicit lock takes priority over guesses based on old messages.
      if (!active() || ctx().chatMetadata?.persona) return;
      void repairCurrentChatPersonaMismatch({ notify: true }).catch((e) => {
        console.warn('[StarNav] persona mismatch guard error', e);
      });
    }, 320);
  };
  const c = ctx();
  if (c.eventTypes?.CHAT_CHANGED) c.eventSource?.on(c.eventTypes.CHAT_CHANGED, scheduleCheck);
  if (c.eventTypes?.APP_READY) c.eventSource?.on(c.eventTypes.APP_READY, scheduleCheck);
}

/**
 * 这段聊天锁定的人设（酒馆的「锁定到这个聊天」，记在存档里，比本卡专用、全局都优先）。
 * id = null 是解开，换回 follow（本卡的人设）。
 */
export async function lockChatPersona(id: string | null, follow = ''): Promise<void> {
  const c = ctx();
  const meta = c.chatMetadata;
  if (!meta) return;
  const scopeKey = activeChatLockScopeKey();
  if (id) {
    manualChatLocks.add(`${scopeKey}::${id}`);
    meta.persona = id;
  } else {
    delete meta.persona;
  }
  const to = id ?? follow;
  if (to && to !== currentPersona()) {
    if (id) await loaded.personas?.setUserAvatar?.(to);
    else await switchUserAvatarSafely(to);
  }
  if (!id) delete meta.persona;
  if (activeChatLockScopeKey() !== scopeKey || ctx().chatMetadata !== meta) return;
  if (typeof c.saveMetadata === 'function') await c.saveMetadata();
  else c.saveMetadataDebounced?.();
  loaded.personas?.setPersonaDescription?.();
  emit('PERSONA_UPDATED', currentPersona());
}

/** 正在聊的卡自己的人设（酒馆「连接到角色」或 Luker 卡面专属绑的第一个），没有是 ''。 */
function cardPersona(): string {
  const char = currentCharacter();
  const avatar = char?.avatar;
  const all = pu().persona_descriptions ?? {};
  if (!avatar) return '';
  const hit = extractLukerDedicatedIds(char).find((k) => pu().personas?.[k] !== undefined);
  if (hit) return hit;
  return Object.keys(all).find((k) => pu().personas?.[k] !== undefined && ((all[k].connections ?? []) as { type: string; id: string }[]).some((x) => x.type === 'character' && x.id === avatar)) ?? '';
}

// ------------------------------------------------------------ 删 ---

/** 问一下再删。删完可以在通知里撤销（头像图片先留在内存里）。返回删了没有。 */
export async function deletePersona(id: string, onUndo: () => void): Promise<boolean> {
  const p = pu();
  const name = personaName(id);
  const n = personaCards(id).length;
  const note = n ? `有 ${n} 张卡专用这个人设，删除后这些卡改用全局人设。` : '';
  if (!(await confirmText(`删除人设「${name}」？`, `头像、名字和描述都会删掉。${note}`, '删除'))) return false;
  const image = await imageOf(`User Avatars/${encodeURIComponent(id)}`).catch(() => null);
  const desc = p.persona_descriptions?.[id] ? structuredClone(p.persona_descriptions[id]) : null;
  const wasDefault = p.default_persona === id;
  const c = ctx();
  const chatAt = String(c.getCurrentChatId?.() ?? '');
  const wasCurrent = id === currentPersona();
  const wasLocked = c.chatMetadata?.persona === id;
  const r = await fetch('/api/avatars/delete', { method: 'POST', headers: ctx().getRequestHeaders(), body: JSON.stringify({ avatar: id }) });
  if (!r.ok) { toast('error', `没能删除人设「${name}」。请再试一次。（错误 ${r.status}）`); return false; }
  delete p.personas[id];
  delete p.persona_descriptions?.[id];
  if (wasDefault) p.default_persona = null;
  if (wasLocked) { delete c.chatMetadata.persona; await c.saveMetadata?.(); }
  c.saveSettingsDebounced();
  emit('PERSONA_DELETED', { avatarId: id, name });
  // 删的是正在用的：和酒馆打开聊天时一样，先用这张卡自己的人设，再用全局人设，都没有就用剩下的第一个
  if (wasCurrent) {
    const next = cardPersona() || p.default_persona || personaIds()[0];
    if (next) await switchUserAvatarSafely(next);
  }
  await refreshPanel();
  toast('success', `已删除人设「${name}」。点这里撤销。`, APP_NAME, {
    timeOut: 8000,
    onclick: async () => {
      try {
        if (image) await upload(id, image);
        p.personas[id] = name;
        if (desc) p.persona_descriptions[id] = desc;
        if (wasDefault) p.default_persona = id;
        ctx().saveSettingsDebounced();
        emit('PERSONA_CREATED', { avatarId: id, name });
        // 还在原来那段聊天里：锁定和正在用的人设也换回来
        if (String(ctx().getCurrentChatId?.() ?? '') === chatAt) {
          if (wasLocked) {
            ctx().chatMetadata.persona = id;
            await ctx().saveMetadata?.();
            if (wasCurrent && currentPersona() !== id) await loaded.personas?.setUserAvatar?.(id);
          } else if (wasCurrent && currentPersona() !== id) {
            await switchUserAvatarSafely(id);
          }
        }
        await refreshPanel(id);
        onUndo();
      } catch (e) { toast('error', `没能恢复人设「${name}」。（${(e as Error).message}）`); }
    },
  });
  return true;
}
