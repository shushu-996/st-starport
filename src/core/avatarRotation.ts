export const AVATAR_ROTATION_FOLDER = 'starport_avatar_rotation';

export interface RotationImage {
  path: string;
  name: string;
}

export interface AvatarRotation {
  enabled: boolean;
  interval: number;
  mode: 'ordered' | 'random';
  images: RotationImage[];
  updatedAt?: string;
}

export interface AvatarAssignment {
  personaId: string;
  path: string;
  uses: number;
}

interface RotationMessage {
  is_user?: boolean;
  is_system?: boolean;
  extra?: { stnPersonaAvatar?: AvatarAssignment };
}

export const DEFAULT_AVATAR_ROTATION: AvatarRotation = { enabled: false, interval: 1, mode: 'ordered', images: [] };

const imagePathPattern = new RegExp(`^/user/images/${AVATAR_ROTATION_FOLDER}/[a-z0-9-]+\\.(?:png|jpe?g|webp|gif)$`, 'i');

export function avatarRotationImagePath(value: unknown): string | undefined {
  if (typeof value !== 'string') return;
  const path = value.replace(/\\/g, '/').replace(/^\/?/, '/');
  if (imagePathPattern.test(path)) return path;
}

export function messageAvatar(message: RotationMessage | undefined): AvatarAssignment | undefined {
  if (!message?.is_user || message.is_system) return;
  const avatar = message.extra?.stnPersonaAvatar;
  if (avatar && typeof avatar.personaId === 'string' && avatarRotationImagePath(avatar.path)) return avatar;
}

export function rotationInterval(value: number): number {
  return Number.isSafeInteger(value) && value > 0 ? value : 1;
}

/** One assignment per new user message. The chat history supplies the counter, even after reload. */
export function assignMessageAvatar(
  chat: RotationMessage[], index: number, personaId: string, rotation: AvatarRotation, random = Math.random,
): AvatarAssignment | undefined {
  const message = chat[index];
  if (!message?.is_user || message.is_system || messageAvatar(message) || !rotation.enabled) return;
  const paths = rotation.images.flatMap((image) => avatarRotationImagePath(image.path) ?? []);
  if (!paths.length) return;

  let previous: AvatarAssignment | undefined;
  for (let i = index - 1; i >= 0; i--) {
    const avatar = messageAvatar(chat[i]);
    if (avatar?.personaId === personaId) {
      previous = avatar;
      break;
    }
  }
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

  const assignment = { personaId, path: paths[nextIndex], uses };
  (message.extra ??= {}).stnPersonaAvatar = assignment;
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
