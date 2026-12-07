import { describe, expect, it } from 'vitest';
import { assignMessageAvatar, avatarRotationImagePath, messageAvatar, type AvatarRotation } from './avatarRotation';

const first = '/user/images/starport_avatar_rotation/first.png';
const second = '/user/images/starport_avatar_rotation/second.webp';
const third = '/user/images/starport_avatar_rotation/third.jpg';
const rotation: AvatarRotation = {
  enabled: true,
  interval: 2,
  mode: 'ordered',
  images: [first, second, third].map((path) => ({ path, name: path.split('/').pop()! })),
};

describe('avatar rotation', () => {
  it('counts only the selected persona’s replies and resumes from the saved chat', () => {
    const chat = [{ is_user: true }, { is_user: false }, { is_user: true }, { is_user: true }];
    expect(assignMessageAvatar(chat, 0, '汐汐', rotation)?.path).toBe(first);
    expect(assignMessageAvatar(chat, 1, '汐汐', rotation)).toBeUndefined();
    expect(assignMessageAvatar(chat, 2, '另一个人设', rotation)?.uses).toBe(1);
    expect(assignMessageAvatar(chat, 3, '汐汐', rotation)).toMatchObject({ path: first, uses: 2 });

    const reloaded: Parameters<typeof assignMessageAvatar>[0] = JSON.parse(JSON.stringify(chat));
    reloaded.push({ is_user: true });
    expect(assignMessageAvatar(reloaded, 4, '汐汐', rotation)).toMatchObject({ path: second, uses: 1 });
    expect(assignMessageAvatar(reloaded, 4, '汐汐', rotation)).toBeUndefined();
    expect(messageAvatar(reloaded[0])?.path).toBe(first);
  });

  it('retains every prior assignment when the settings or pool change', () => {
    const chat = Array.from({ length: 4 }, () => ({ is_user: true }));
    assignMessageAvatar(chat, 0, '汐汐', rotation);
    const images = rotation.images.slice(1).reverse();
    expect(assignMessageAvatar(chat, 1, '汐汐', { ...rotation, interval: 1, images })?.path).toBe(third);
    expect(assignMessageAvatar(chat, 2, '汐汐', { ...rotation, interval: 1, images })?.path).toBe(second);
    expect(assignMessageAvatar(chat, 3, '汐汐', { ...rotation, enabled: false })).toBeUndefined();
    expect(messageAvatar(chat[0])?.path).toBe(first);
    expect(messageAvatar(chat[1])?.path).toBe(third);
  });

  it('keeps the current draw for the full interval and excludes it from the next draw', () => {
    const chat = Array.from({ length: 3 }, () => ({ is_user: true }));
    const random = { ...rotation, mode: 'random' } as const;
    expect(assignMessageAvatar(chat, 0, '汐汐', random, () => 0.99)?.path).toBe(third);
    expect(assignMessageAvatar(chat, 1, '汐汐', random, () => 0.99)?.path).toBe(third);
    expect(assignMessageAvatar(chat, 2, '汐汐', random, () => 0.99)?.path).toBe(second);
  });

  it('only accepts image paths from the avatar workspace', () => {
    expect(avatarRotationImagePath(first.slice(1))).toBe(first);
    expect(avatarRotationImagePath('https://example.com/first.png')).toBeUndefined();
    expect(avatarRotationImagePath('/user/images/starport_avatar_rotation/../first.png')).toBeUndefined();
  });
});
