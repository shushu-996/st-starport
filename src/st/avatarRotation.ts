import {
  assignMessageAvatar, AVATAR_ROTATION_FOLDER, avatarRotationImagePath, DEFAULT_AVATAR_ROTATION,
  messageAvatar, type AvatarRotation, type RotationImage,
} from '../core/avatarRotation';
import { compressChatImageFile } from '../core/chatVision';
import { uint8ToBase64 } from '../core/illust';
import { currentPersona, extractAvatarIdFromForceAvatar } from './personas';
import { ctx, saveSettings, settings } from './st';

export function personaAvatarRotation(id: string): AvatarRotation {
  return settings().personaAvatarRotations?.[id] ?? DEFAULT_AVATAR_ROTATION;
}

export function updatePersonaAvatarRotation(id: string, changes: Partial<AvatarRotation>): void {
  const value = { ...personaAvatarRotation(id), ...changes, updatedAt: new Date().toISOString() };
  (settings().personaAvatarRotations ??= {})[id] = value;
  saveSettings();
}

const FORMATS: Record<string, string> = { 'image/png': 'png', 'image/jpeg': 'jpg', 'image/webp': 'webp', 'image/gif': 'gif' };

export async function uploadRotationImage(file: File): Promise<RotationImage> {
  if (!Object.hasOwn(FORMATS, file.type)) throw new Error('请选择 PNG、JPEG、WebP 或 GIF 图片。');
  const { file: image } = await compressChatImageFile(file, { maxEdge: 768 });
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
  return { path, name: file.name };
}

const USER_FLOOR = '.mes[mesid][is_user="true"]';

function paintAvatar(floor: Element): void {
  const avatar = messageAvatar(ctx().chat?.[Number(floor.getAttribute('mesid'))]);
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

export function installAvatarRotation(): void {
  const { eventSource, eventTypes } = ctx();
  if (!eventSource || !eventTypes) return;

  if (eventTypes.MESSAGE_SENT) {
    eventSource.on(eventTypes.MESSAGE_SENT, async (index: unknown) => {
      if (typeof index !== 'number' || !Number.isInteger(index) || index < 0) return;
      const c = ctx();
      const message = c.chat?.[index];
      if (!message?.is_user || message.is_system) return;
      const personaId = extractAvatarIdFromForceAvatar(message.force_avatar) || currentPersona();
      if (!personaId || !assignMessageAvatar(c.chat, index, personaId, personaAvatarRotation(personaId))) return;

      // SillyTavern can save the new reply before emitting MESSAGE_SENT. Save again with the assignment.
      try { await c.saveChat(); } catch (error) { console.warn('[StarPort] could not save the floor avatar', error); }
    });
  }

  const paintVisible = () => {
    const chat = document.getElementById('chat');
    chat?.querySelectorAll(USER_FLOOR).forEach(paintAvatar);
  };
  const paintFloor = (index: unknown) => {
    if (typeof index !== 'number' || !Number.isInteger(index) || !messageAvatar(ctx().chat?.[index])) return;
    const floor = document.querySelector(`#chat ${USER_FLOOR}[mesid="${index}"]`);
    if (floor) paintAvatar(floor);
  };

  for (const event of [eventTypes.USER_MESSAGE_RENDERED, eventTypes.MESSAGE_UPDATED]) {
    if (event) eventSource.on(event, paintFloor);
  }
  for (const event of [eventTypes.CHAT_CHANGED, eventTypes.MORE_MESSAGES_LOADED, eventTypes.PERSONA_CHANGED, eventTypes.PERSONA_UPDATED]) {
    if (event) eventSource.on(event, paintVisible);
  }
  paintVisible();
}
