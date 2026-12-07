import { describe, expect, it } from 'vitest';
import { assignMessageAvatar, avatarRotationImagePath, latestMessageAvatar, messageAvatar, moveRotationImages, type AvatarRotation } from './avatarRotation';

const first = '/user/images/starport_avatar_rotation/first.png';
const second = '/user/images/starport_avatar_rotation/second.webp';
const third = '/user/images/starport_avatar_rotation/third.jpg';
const persona = { kind: 'persona', id: '汐汐' } as const;
const rotation: AvatarRotation = {
  enabled: true,
  interval: 2,
  mode: 'ordered',
  images: [first, second, third].map((path) => ({ path, name: path.split('/').pop()! })),
};

describe('avatar rotation', () => {
  it('counts only the selected persona’s replies and resumes from the saved chat', () => {
    const chat = [{ is_user: true }, { is_user: false }, { is_user: true }, { is_user: true }];
    expect(assignMessageAvatar(chat, 0, persona, rotation)?.path).toBe(first);
    expect(assignMessageAvatar(chat, 1, persona, rotation)).toBeUndefined();
    expect(assignMessageAvatar(chat, 2, { ...persona, id: '另一个人设' }, rotation)?.uses).toBe(1);
    expect(assignMessageAvatar(chat, 3, persona, rotation)).toMatchObject({ path: first, uses: 2 });

    const reloaded: Parameters<typeof assignMessageAvatar>[0] = JSON.parse(JSON.stringify(chat));
    reloaded.push({ is_user: true });
    expect(assignMessageAvatar(reloaded, 4, persona, rotation)).toMatchObject({ path: second, uses: 1 });
    expect(assignMessageAvatar(reloaded, 4, persona, rotation)).toBeUndefined();
    expect(messageAvatar(reloaded[0])?.path).toBe(first);
  });

  it('retains every prior assignment when the settings or pool change', () => {
    const chat = Array.from({ length: 4 }, () => ({ is_user: true }));
    assignMessageAvatar(chat, 0, persona, rotation);
    const images = rotation.images.slice(1).reverse();
    expect(assignMessageAvatar(chat, 1, persona, { ...rotation, interval: 1, images })?.path).toBe(third);
    expect(assignMessageAvatar(chat, 2, persona, { ...rotation, interval: 1, images })?.path).toBe(second);
    expect(assignMessageAvatar(chat, 3, persona, { ...rotation, enabled: false })).toBeUndefined();
    expect(messageAvatar(chat[0])?.path).toBe(first);
    expect(messageAvatar(chat[1])?.path).toBe(third);
  });

  it('keeps the current draw for the full interval and excludes it from the next draw', () => {
    const chat = Array.from({ length: 3 }, () => ({ is_user: true }));
    const random = { ...rotation, mode: 'random' } as const;
    expect(assignMessageAvatar(chat, 0, persona, random, () => 0.99)?.path).toBe(third);
    expect(assignMessageAvatar(chat, 1, persona, random, () => 0.99)?.path).toBe(third);
    expect(assignMessageAvatar(chat, 2, persona, random, () => 0.99)?.path).toBe(second);
  });

  it('retains existing User metadata and tracks each CHAR independently through swipes and reload', () => {
    const char = { kind: 'character', id: persona.id } as const;
    const otherChar = { ...char, id: '另一张角色卡' };
    const chat: Parameters<typeof assignMessageAvatar>[0] = [
      { is_user: true, extra: { stnPersonaAvatar: { personaId: persona.id, path: first, uses: 2 } } },
      { is_user: false }, { is_user: false }, { is_user: false, is_system: true }, { is_user: false },
    ];
    expect(assignMessageAvatar(chat, 1, char, rotation)).toMatchObject({ path: first, uses: 1 });
    expect(assignMessageAvatar(chat, 2, otherChar, rotation)).toMatchObject({ path: first, uses: 1 });
    expect(assignMessageAvatar(chat, 3, char, rotation)).toBeUndefined();
    expect(assignMessageAvatar(chat, 4, char, rotation)).toMatchObject({ path: first, uses: 2 });
    chat[1].extra = {}; // SillyTavern swaps this object when moving between replies.
    const reloaded: typeof chat = JSON.parse(JSON.stringify(chat));
    reloaded.push({ is_user: false }, { is_user: true });
    expect(messageAvatar(reloaded[1])?.path).toBe(first);
    expect(assignMessageAvatar(reloaded, 5, char, rotation)?.path).toBe(second);
    expect(assignMessageAvatar(reloaded, 6, persona, rotation)?.path).toBe(second);
    expect(latestMessageAvatar(reloaded, persona)?.path).toBe(second);
    expect(latestMessageAvatar(reloaded, char)?.path).toBe(second);
    expect(latestMessageAvatar(reloaded, otherChar)?.path).toBe(first);
    expect(latestMessageAvatar(reloaded.slice(0, 5), char)?.path).toBe(first);
    expect(latestMessageAvatar([], char)).toBeUndefined();
  });

  it('only accepts image paths from the avatar workspace', () => {
    expect(avatarRotationImagePath(first.slice(1))).toBe(first);
    expect(avatarRotationImagePath('https://example.com/first.png')).toBeUndefined();
    expect(avatarRotationImagePath('/user/images/starport_avatar_rotation/../first.png')).toBeUndefined();
  });
});

describe('moveRotationImages', () => {
  const images = ['A', 'B', 'C', 'D', 'E', 'F'].map((path) => ({ path, name: path }));
  const selected = new Set(['E', 'B', 'D']); // Not click order.
  const names = (entries: typeof images) => entries.map((entry) => entry.path).join('');

  it('moves a non-contiguous selection before or after a destination, keeping both orders', () => {
    expect(names(moveRotationImages(images, selected, { anchor: 'C', side: 'before' }))).toBe('ABDECF');
    expect(names(moveRotationImages(images, selected, { anchor: 'C', side: 'after' }))).toBe('ACBDEF');
    expect(names(images)).toBe('ABCDEF');
  });

  it('supports moving the whole selection to either end', () => {
    expect(names(moveRotationImages(images, selected, 'first'))).toBe('BDEACF');
    expect(names(moveRotationImages(images, selected, 'last'))).toBe('ACFBDE');
  });

  it('ignores empty selection, no-op moves and stale or selected destinations', () => {
    expect(moveRotationImages(images, new Set(), 'last')).toBe(images);
    expect(moveRotationImages(images, new Set(['A']), 'first')).toBe(images);
    expect(moveRotationImages(images, selected, { anchor: 'D', side: 'after' })).toBe(images);
    expect(moveRotationImages(images, selected, { anchor: 'gone', side: 'after' })).toBe(images);
  });
});
