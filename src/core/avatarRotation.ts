export const AVATAR_ROTATION_FOLDER = 'starport_avatar_rotation';

export interface RotationImage {
  path: string;
  name: string;
  original?: boolean;
  sourceHash?: string;
}

export interface AvatarRotation {
  enabled: boolean;
  interval: number;
  mode: 'ordered' | 'random';
  images: RotationImage[];
  updatedAt?: string;
}

export interface AvatarAssignment {
  id: string;
  path: string;
  uses: number;
}

export interface AvatarRotationTarget {
  kind: 'persona' | 'character';
  id: string;
}

interface RotationMessage {
  is_user?: boolean;
  is_system?: boolean;
  extra?: { stnPersonaAvatar?: Omit<AvatarAssignment, 'id'> & { personaId: string }; stnPersonaBaseAvatar?: string };
  stnCharacterAvatar?: AvatarAssignment;
}

export const DEFAULT_AVATAR_ROTATION: AvatarRotation = { enabled: false, interval: 1, mode: 'ordered', images: [] };

const imagePathPattern = new RegExp(`^/user/images/${AVATAR_ROTATION_FOLDER}/[a-z0-9-]+\\.(?:png|jpe?g|webp|gif)$`, 'i');

export function avatarRotationImagePath(value: unknown): string | undefined {
  if (typeof value !== 'string') return;
  const path = value.replace(/\\/g, '/').replace(/^\/?/, '/');
  if (imagePathPattern.test(path)) return path;
}

export function messageAvatar(message: RotationMessage | undefined): AvatarAssignment | undefined {
  if (!message || message.is_system) return;
  const persona = message.is_user ? message.extra?.stnPersonaAvatar : undefined;
  const avatar = message.is_user ? persona && { id: persona.personaId, path: persona.path, uses: persona.uses } : message.stnCharacterAvatar;
  if (avatar && typeof avatar.id === 'string' && avatarRotationImagePath(avatar.path)) return avatar;
}

export function rotationInterval(value: number): number {
  return Number.isSafeInteger(value) && value > 0 ? value : 1;
}

export function latestMessageAvatar(chat: RotationMessage[], target: AvatarRotationTarget, before = chat.length): AvatarAssignment | undefined {
  const isUser = target.kind === 'persona';
  for (let i = before - 1; i >= 0; i--) {
    if (Boolean(chat[i]?.is_user) !== isUser) continue;
    const avatar = messageAvatar(chat[i]);
    if (avatar?.id === target.id) return avatar;
  }
}

/** One assignment per floor. User and character counters are independent within a chat. */
export function assignMessageAvatar(
  chat: RotationMessage[], index: number, target: AvatarRotationTarget, rotation: AvatarRotation, random = Math.random,
): AvatarAssignment | undefined {
  const message = chat[index];
  const isUser = target.kind === 'persona';
  if (!message || Boolean(message.is_user) !== isUser || message.is_system || messageAvatar(message) || !rotation.enabled) return;
  const paths = rotation.images.flatMap((image) => avatarRotationImagePath(image.path) ?? []);
  if (!paths.length) return;

  const previous = latestMessageAvatar(chat, target, index);
  const previousIndex = previous ? paths.indexOf(previous.path) : -1;
  let nextIndex = 0;
  let uses = 1;
  if (previous && previousIndex !== -1 && rotationInterval(previous.uses) < rotationInterval(rotation.interval)) {
    nextIndex = previousIndex;
    uses = rotationInterval(previous.uses) + 1;
  } else if (rotation.mode === 'random' && paths.length > 1) {
    // Draw from all other images without risking a repeat or a retry loop.
    const draw = Math.floor(random() * (paths.length - Number(previousIndex !== -1)));
    nextIndex = previousIndex !== -1 && draw >= previousIndex ? draw + 1 : draw;
  } else {
    nextIndex = (previousIndex + 1) % paths.length;
  }

  const path = paths[nextIndex];
  const assignment = { id: target.id, path, uses };
  if (isUser) (message.extra ??= {}).stnPersonaAvatar = { personaId: target.id, path, uses };
  // SillyTavern replaces `extra` when swiping a character reply. This belongs to the floor itself.
  else message.stnCharacterAvatar = assignment;
  return assignment;
}

export function shuffleRotationImages(images: RotationImage[]): RotationImage[] {
  const shuffled = [...images];
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
  }
  return shuffled;
}

export type RotationPlacement = 'first' | 'last' | { anchor: string; side: 'before' | 'after' };

/** Move selected images as one block, in their existing list order. */
export function moveRotationImages(images: RotationImage[], selected: ReadonlySet<string>, placement: RotationPlacement): RotationImage[] {
  const batch = images.filter((image) => selected.has(image.path));
  if (!batch.length) return images;
  const rest = images.filter((image) => !selected.has(image.path));
  let index = 0;
  if (placement === 'last') index = rest.length;
  else if (typeof placement !== 'string') {
    const anchor = rest.findIndex((image) => image.path === placement.anchor);
    if (anchor < 0) return images;
    index = anchor + Number(placement.side === 'after');
  }
  const next = [...rest.slice(0, index), ...batch, ...rest.slice(index)];
  return next.every((image, i) => image === images[i]) ? images : next;
}
