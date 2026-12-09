import { signal } from '@preact/signals';
import {
  assignMessageAvatar, AVATAR_ROTATION_FOLDER, avatarRotationImagePath, DEFAULT_AVATAR_ROTATION,
  latestMessageAvatar, messageAvatar, type AvatarRotation, type AvatarRotationTarget, type RotationImage,
} from '../core/avatarRotation';
import { compressChatImageFile } from '../core/chatVision';
import { uint8ToBase64 } from '../core/illust';
import { currentPersona, extractAvatarIdFromForceAvatar } from './personas';
import { ctx, currentCharacter, saveSettings, settings, type Any } from './st';

const rotationKey = (kind: AvatarRotationTarget['kind']) => kind === 'persona' ? 'personaAvatarRotations' : 'characterAvatarRotations';
export const avatarRotationTick = signal(0);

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

function paintAvatar(floor: Element, chat: Any[]): void {
  const avatar = messageAvatar(chat[Number(floor.getAttribute('mesid'))]);
  const path = avatarRotationImagePath(avatar?.path);
  if (!path) return;
  const img = floor.querySelector<HTMLImageElement>('.avatar img');
  const fallback = img?.getAttribute('src');
  if (!img || !fallback || fallback === path) return;

  // Let the host handle its own image errors, but restore its avatar if our file is missing.
  const restore = (event: Event) => {
    if (img.getAttribute('src') !== path) return;
    event.stopImmediatePropagation();
    img.src = fallback;
  };
  img.addEventListener('error', restore, { capture: true, once: true });
  img.addEventListener('load', () => img.removeEventListener('error', restore, true), { once: true });
  img.src = path;
}

function speakerAvatar(c: Any, message: Any): string {
  if (message.original_avatar && message.original_avatar !== 'none') return String(message.original_avatar);
  const characters = (c.characters ?? []) as Any[];
  if (message.force_avatar) {
    const forced = extractAvatarIdFromForceAvatar(message.force_avatar);
    return characters.find((character) => character.avatar === forced)?.avatar ?? '';
  }
  if (c.groupId) {
    const group = (c.groups as Any[] | undefined)?.find((entry) => String(entry.id) === String(c.groupId));
    const matching = characters.filter((character) => group?.members?.includes(character.avatar) && character.name === message.name);
    return matching.length === 1 ? matching[0].avatar : '';
  }
  const character = currentCharacter();
  return character?.name === message.name ? character?.avatar ?? '' : '';
}

const EXISTING_REPLY_TYPES = new Set(['first_message', 'swipe', 'continue', 'append', 'appendFinal']);

export function installAvatarRotation(): void {
  const { eventSource, eventTypes } = ctx();
  if (!eventSource || !eventTypes) return;

  const assign = (kind: AvatarRotationTarget['kind']) => async (index: unknown, type?: string) => {
    if (typeof index !== 'number' || !Number.isInteger(index) || index < 0) return;
    if (kind === 'character' && type && EXISTING_REPLY_TYPES.has(type)) return;
    const c = ctx();
    const message = c.chat?.[index];
    if (!message || message.is_system || Boolean(message.is_user) !== (kind === 'persona')) return;
    const id = kind === 'persona'
      ? extractAvatarIdFromForceAvatar(message.force_avatar) || currentPersona()
      : speakerAvatar(c, message);
    const target = { kind, id };
    if (!id || !assignMessageAvatar(c.chat, index, target, avatarRotation(target))) return;

    // SillyTavern can save an inserted reply before emitting its event.
    try { await c.saveChat(); } catch (error) { console.warn('[StarPort] could not save the floor avatar', error); }
    refreshChatAvatars();
  };
  if (eventTypes.MESSAGE_SENT) eventSource.on(eventTypes.MESSAGE_SENT, assign('persona'));
  if (eventTypes.MESSAGE_RECEIVED) eventSource.on(eventTypes.MESSAGE_RECEIVED, assign('character'));

  const paintVisible = () => {
    const chat = document.getElementById('chat');
    const messages = ctx().chat ?? [];
    chat?.querySelectorAll(FLOOR).forEach((floor) => paintAvatar(floor, messages));
  };
  const paintFloor = (index: unknown) => {
    if (typeof index !== 'number' || !Number.isInteger(index)) return;
    const messages = ctx().chat ?? [];
    if (!messageAvatar(messages[index])) return;
    const floor = document.querySelector(`#chat ${FLOOR}[mesid="${index}"]`);
    if (floor) paintAvatar(floor, messages);
  };

  for (const event of [eventTypes.USER_MESSAGE_RENDERED, eventTypes.CHARACTER_MESSAGE_RENDERED, eventTypes.MESSAGE_SWIPED, eventTypes.MESSAGE_UPDATED]) {
    if (event) eventSource.on(event, paintFloor);
  }
  for (const event of [eventTypes.CHAT_CHANGED, eventTypes.MORE_MESSAGES_LOADED, eventTypes.PERSONA_CHANGED, eventTypes.PERSONA_UPDATED]) {
    if (event) eventSource.on(event, paintVisible);
  }
  for (const event of [eventTypes.CHAT_CHANGED, eventTypes.MESSAGE_DELETED]) {
    if (event) eventSource.on(event, refreshChatAvatars);
  }
  paintVisible();
}
