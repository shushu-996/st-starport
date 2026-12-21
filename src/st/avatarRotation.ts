import { characterByAvatar } from './characterIndex';
import { shellActive } from '../ui/views';
import { signal } from '@preact/signals';
import {
  assignMessageAvatar, AVATAR_ROTATION_FOLDER, avatarRotationImagePath, DEFAULT_AVATAR_ROTATION,
  latestMessageAvatar, messageAvatar, type AvatarRotation, type AvatarRotationTarget, type RotationImage,
} from '../core/avatarRotation';
import { compressChatImageFile } from '../core/chatVision';
import { uint8ToBase64 } from '../core/illust';
import { resolveHighResAvatarUrl } from '../core/themeCssScan';
import { currentPersona, extractAvatarIdFromForceAvatar } from './personas';
import { ctx, currentCharacter, peekSettings, saveSettings, settings, type Any } from './st';

const rotationKey = (kind: AvatarRotationTarget['kind']) => kind === 'persona' ? 'personaAvatarRotations' : 'characterAvatarRotations';
export const avatarRotationTick = signal(0);
let refreshRotationScope: (() => void) | undefined;
let nativeRotation = false;

function rotationActive() { return shellActive.peek() || nativeRotation; }

function refreshChatAvatars(): void {
  avatarRotationTick.value++;
}

export function avatarRotation(target: AvatarRotationTarget): AvatarRotation {
  return settings()[rotationKey(target.kind)]?.[target.id] ?? DEFAULT_AVATAR_ROTATION;
}

export function updateAvatarRotation(target: AvatarRotationTarget, changes: Partial<AvatarRotation>): void {
  const value = { ...avatarRotation(target), ...changes, updatedAt: new Date().toISOString() };
  (settings()[rotationKey(target.kind)] ??= {})[target.id] = value;
  saveSettings();
  refreshRotationScope?.();
  refreshChatAvatars();
}

/** Copy the pool and settings, not any avatar already assigned to chat messages. */
export function clonePersonaAvatarRotation(sourceId: string, newId: string): void {
  if (!sourceId || !newId || sourceId === newId) return;
  const rotations = settings().personaAvatarRotations;
  if (!rotations || !Object.hasOwn(rotations, sourceId)) return;
  updateAvatarRotation({ kind: 'persona', id: newId }, structuredClone(rotations[sourceId]));
}

/** The avatar last shown by this speaker in the current chat, including after a reload. */
export function currentRotationImage(target: AvatarRotationTarget): string | undefined {
  void avatarRotationTick.value;
  if (!avatarRotation(target).enabled) return;
  return avatarRotationImagePath(latestMessageAvatar(ctx().chat ?? [], target)?.path);
}

const FORMATS: Record<string, string> = { 'image/png': 'png', 'image/jpeg': 'jpg', 'image/webp': 'webp', 'image/gif': 'gif' };

export async function uploadRotationImage(file: File): Promise<RotationImage> {
  if (!Object.hasOwn(FORMATS, file.type)) throw new Error('请选择 PNG、JPEG、WebP 或 GIF 图片。');
  const { file: image } = await compressChatImageFile(file, { maxEdge: 768 });
  return restoreRotationImage(image, file.name);
}

/** Store the same image bytes when importing a portable rotation pool. */
export async function restoreRotationImage(image: File, name = image.name): Promise<RotationImage> {
  if (!Object.hasOwn(FORMATS, image.type)) throw new Error('请选择 PNG、JPEG、WebP 或 GIF 图片。');
  const filename = Array.from(crypto.getRandomValues(new Uint32Array(4)), (part) => part.toString(16)).join('-');
  const c = ctx();
  const response = await fetch('/api/images/upload', {
    method: 'POST',
    headers: c.getRequestHeaders(),
    body: JSON.stringify({
      image: uint8ToBase64(new Uint8Array(await image.arrayBuffer())),
      format: FORMATS[image.type],
      ch_name: AVATAR_ROTATION_FOLDER,
      filename,
    }),
  });
  if (!response.ok) throw new Error(`上传失败（${response.status}）。`);
  const path = avatarRotationImagePath((await response.json()).path);
  if (!path) throw new Error('酒馆没有返回可用的图片地址。');
  return { path, name };
}

export async function copyCurrentRotationImage(source: string): Promise<RotationImage> {
  const url = new URL(source, location.href);
  if (!['https:', 'http:', 'blob:', 'data:'].includes(url.protocol)) throw new Error('读不到当前头像。');
  const response = await fetch(url, { referrerPolicy: 'no-referrer' });
  if (!response.ok) throw new Error('读不到当前头像。');
  const image = await response.blob();
  const copy = await uploadRotationImage(new File([image], '当前头像', { type: image.type }));
  return { ...copy, original: true };
}

const FLOOR = '.mes[mesid]';

type ImagePaint = { path: string; fallback: string; srcset: string | null };

function observedLocalAvatar(src: string | null): string | undefined {
  if (!src || avatarRotationImagePath(src)) return;
  try {
    const url = new URL(src, location.href);
    if (url.origin === location.origin && ['http:', 'https:'].includes(url.protocol) && !avatarRotationImagePath(url.pathname)) return src;
  } catch { /* not a usable previously-rendered avatar */ }
}

function sameAvatarSource(src: string | null, target: string): boolean {
  if (src === target) return true;
  if (!src) return false;
  // The big-avatar renderer upgrades a native thumbnail to its matching
  // original. Accept that equivalent URL instead of fighting over img.src.
  const key = (value: string) => {
    const url = new URL(value, location.href);
    const hi = url.origin === location.origin ? resolveHighResAvatarUrl(url.href) : null;
    return hi ? new URL(hi, location.href).href : url.href;
  };
  try { return key(src) === key(target); } catch { return false; }
}

function personaAvatarId(value: unknown): string {
  return typeof value === 'string' && value !== '.' && value !== '..' && /^[^/\\\x00-\x1f?#]+$/.test(value)
    ? value : '';
}

function messagePersona(c: Any, message: Any): string {
  const active = personaAvatarId(currentPersona());
  const forced = personaAvatarId(extractAvatarIdFromForceAvatar(message.force_avatar));
  if (forced && (forced === active || Object.hasOwn(c.powerUserSettings?.personas ?? {}, forced)
    || Object.hasOwn(settings().personaAvatarRotations ?? {}, forced))) return forced;
  return active;
}

/**
 * Only watch src/srcset on actual avatar images, not streamed message content.
 * Old unpinned floors may keep the image already seen in this session, but never
 * infer or save an original avatar for a past message.
 */
function installFloorAvatarPainter() {
  let viewed = new WeakMap<object, string>();
  let paints = new WeakMap<HTMLImageElement, ImagePaint>();
  let failed = new WeakMap<HTMLImageElement, string>();
  const errorBound = new WeakSet<HTMLImageElement>();
  let mountedChat: HTMLElement | null = null;
  let watched = new WeakSet<HTMLImageElement>();

  const paintAvatar = (floor: Element, c = ctx()) => {
    const rawIndex = floor.getAttribute('mesid');
    if (!rawIndex || !/^\d+$/.test(rawIndex)) return;
    const message = c.chat?.[Number(rawIndex)];
    if (!message || message.is_system) return;
    const img = floor.querySelector<HTMLImageElement>('.mesAvatarWrapper .avatar img')
      ?? floor.querySelector<HTMLImageElement>('.avatar img');
    if (!img) return;
    const raw = img.getAttribute('src');
    const assigned = messageAvatar(message);
    if (!shellActive.peek() && (!assigned || !avatarRotation({
      kind: message.is_user ? 'persona' : 'character', id: assigned.id,
    }).enabled)) return;
    const saved = avatarRotationImagePath(assigned?.path);
    const original = message.is_user && !message.force_avatar
      ? personaAvatarId(message.extra?.stnPersonaBaseAvatar) : '';
    if (message.is_user && !message.force_avatar && !saved && !original && !viewed.has(message)) {
      const visible = observedLocalAvatar(raw || img.currentSrc);
      if (visible) viewed.set(message, visible);
    }
    const pinned = original
      ? c.getThumbnailUrl?.('persona', original) || '/thumbnail?type=persona&file=' + encodeURIComponent(original)
      : undefined;
    const path = saved ?? pinned ?? (message.is_user && !message.force_avatar ? viewed.get(message) : undefined);
    if (!path || failed.get(img) === path) return;

    if (!watched.has(img)) {
      watched.add(img);
      observer.observe(img, { attributes: true, attributeFilter: ['src', 'srcset'] });
    }
    if (!errorBound.has(img)) {
      errorBound.add(img);
      img.addEventListener('error', event => {
        const record = paints.get(img);
        if (!record || img.getAttribute('src') !== record.path) return;
        failed.set(img, record.path);
        paints.delete(img);
        event.stopImmediatePropagation();
        if (record.srcset !== null) img.setAttribute('srcset', record.srcset);
        img.src = record.fallback;
      }, true);
    }

    const srcset = img.getAttribute('srcset');
    const same = sameAvatarSource(raw, path);
    if (same && !srcset) return;
    const earlier = paints.get(img);
    if (raw && !same) paints.set(img, { path, fallback: raw, srcset });
    else if (earlier?.fallback) paints.set(img, { ...earlier, path, srcset: srcset ?? earlier.srcset });
    if (srcset) img.removeAttribute('srcset');
    if (!same) img.src = path;
  };

  const observer = new MutationObserver(records => {
    const c = ctx();
    const floors = new Set<Element>();
    for (const record of records) {
      if (record.type === 'attributes') {
        const floor = (record.target as Element).closest(FLOOR);
        if (floor?.isConnected && mountedChat?.contains(floor)) floors.add(floor);
      } else {
        for (const node of record.addedNodes) {
          if (node instanceof Element && node.matches(FLOOR)) floors.add(node);
        }
      }
    }
    for (const floor of floors) paintAvatar(floor, c);
  });

  const stop = () => {
    observer.disconnect();
    for (const img of mountedChat?.querySelectorAll<HTMLImageElement>('.avatar img') ?? []) {
      const record = paints.get(img);
      if (!record || img.getAttribute('src') !== record.path) continue;
      if (record.srcset !== null && !img.hasAttribute('srcset')) img.setAttribute('srcset', record.srcset);
      img.src = record.fallback;
    }
    mountedChat = null;
    viewed = new WeakMap();
    paints = new WeakMap();
    watched = new WeakSet();
    failed = new WeakMap();
  };
  const paintVisible = (reset = false) => {
    if (!rotationActive()) return;
    const chat = document.getElementById('chat');
    if (reset || mountedChat !== chat) {
      observer.disconnect();
      watched = new WeakSet();
      mountedChat = chat;
      if (chat) observer.observe(chat, { childList: true });
    }
    const c = ctx();
    chat?.querySelectorAll(FLOOR).forEach(floor => paintAvatar(floor, c));
  };
  const paintFloor = (index: unknown) => {
    if (!rotationActive()) return;
    if (typeof index !== 'number' || !Number.isInteger(index) || index < 0) return;
    const floor = document.querySelector(`#chat ${FLOOR}[mesid="${index}"]`);
    if (floor) paintAvatar(floor);
  };
  return { paintVisible, paintFloor, stop };
}

function speakerAvatar(c: Any, message: Any): string {
  if (message.original_avatar && message.original_avatar !== 'none') return String(message.original_avatar);
  if (message.force_avatar) {
    const forced = extractAvatarIdFromForceAvatar(message.force_avatar);
    return characterByAvatar(c, forced)?.avatar ?? '';
  }
  if (c.groupId) {
    const group = (c.groups as Any[] | undefined)?.find((entry) => String(entry.id) === String(c.groupId));
    const matching = [...new Set<string>(group?.members ?? [])]
      .map(id => characterByAvatar(c, id, false)).filter((ch): ch is Any => !!ch && ch.name === message.name);
    return matching.length === 1 ? matching[0].avatar : '';
  }
  const character = currentCharacter();
  return character?.name === message.name ? character?.avatar ?? '' : '';
}

const EXISTING_REPLY_TYPES = new Set(['first_message', 'swipe', 'continue', 'append', 'appendFinal']);

export function installAvatarRotation(): void {
  const { eventSource, eventTypes } = ctx();
  if (!eventSource || !eventTypes) return;

  const { paintVisible, paintFloor, stop } = installFloorAvatarPainter();
  const assign = (kind: AvatarRotationTarget['kind']) => async (index: unknown, type?: string) => {
    if (typeof index !== 'number' || !Number.isInteger(index) || index < 0) return;
    if (!rotationActive() || (kind === 'character' && type && EXISTING_REPLY_TYPES.has(type))) return;
    const c = ctx();
    const message = c.chat?.[index];
    if (!message || message.is_system || Boolean(message.is_user) !== (kind === 'persona')) return;
    const id = kind === 'persona' ? messagePersona(c, message) : speakerAvatar(c, message);
    if (!id) return;
    const target = { kind, id };
    const rotation = avatarRotation(target);
    if (!shellActive.peek() && (!rotation.enabled || !rotation.images.length)) return;

    // Only newly sent USER messages get a new original-avatar pin. Leave past chats alone.
    let pinned = false;
    if (shellActive.peek() && kind === 'persona' && !message.force_avatar && !message.extra?.stnPersonaBaseAvatar) {
      (message.extra ??= {}).stnPersonaBaseAvatar = id;
      pinned = true;
    }
    const assigned = assignMessageAvatar(c.chat, index, target, rotation);
    if (!assigned && !pinned) return;
    // The header and the already-rendered floor use the same saved assignment.
    paintFloor(index);
    refreshChatAvatars();
    try { await c.saveChat(); } catch (error) { console.warn('[StarPort] could not save the floor avatar', error); }
  };
  if (eventTypes.MESSAGE_SENT) eventSource.on(eventTypes.MESSAGE_SENT, assign('persona'));
  if (eventTypes.MESSAGE_RECEIVED) eventSource.on(eventTypes.MESSAGE_RECEIVED, assign('character'));

  for (const event of [eventTypes.USER_MESSAGE_RENDERED, eventTypes.CHARACTER_MESSAGE_RENDERED, eventTypes.MESSAGE_SWIPED, eventTypes.MESSAGE_UPDATED]) {
    if (event) eventSource.on(event, paintFloor);
  }
  for (const event of [eventTypes.MORE_MESSAGES_LOADED, eventTypes.PERSONA_CHANGED, eventTypes.PERSONA_UPDATED]) {
    if (event) eventSource.on(event, () => paintVisible());
  }
  for (const event of [eventTypes.CHAT_CHANGED, eventTypes.MESSAGE_DELETED]) {
    if (event) eventSource.on(event, () => {
      if (!rotationActive()) return;
      paintVisible(true);
      refreshChatAvatars();
    });
  }
  refreshRotationScope = () => {
    const s = peekSettings();
    nativeRotation = [s.personaAvatarRotations, s.characterAvatarRotations].some(pool =>
      pool && Object.values(pool).some(rotation => rotation?.enabled && rotation.images?.length));
    // Restore previous paints before re-evaluating per-speaker permissions.
    stop();
    if (rotationActive()) paintVisible();
  };
  shellActive.subscribe(() => refreshRotationScope?.());
  if (eventTypes.SETTINGS_LOADED_AFTER) eventSource.on(eventTypes.SETTINGS_LOADED_AFTER, refreshRotationScope);
}
