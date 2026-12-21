import { afterEach, describe, expect, it, vi } from 'vitest';
import { avatarRotation, updateAvatarRotation } from '../st/avatarRotation';
import { DEFAULT_AVATAR_ROTATION, type AvatarRotation } from '../core/avatarRotation';
import { clonePersonaVariant } from './wardrobe';

const source = { avatarId: 'source.png', name: 'Source', meta: {} };
const original = { kind: 'persona', id: source.avatarId } as const;
const first = '/user/images/starport_avatar_rotation/a.png';
const second = '/user/images/starport_avatar_rotation/b.png';

function mockHost(rotation?: AvatarRotation) {
  const chat = [{ is_user: true, extra: { stnPersonaAvatar: { personaId: source.avatarId, path: second, uses: 2 } } }];
  const context = {
    chat,
    powerUserSettings: { personas: { [source.avatarId]: source.name }, persona_descriptions: {} },
    extensionSettings: {
      'st-persona-wardrobe': { enhanceNativePersonaPanel: false },
      starmap_tools: rotation ? { personaAvatarRotations: { [source.avatarId]: rotation } } : {},
    },
    saveSettingsDebounced: vi.fn(),
  };
  const host = { getContext: () => context };
  vi.stubGlobal('SillyTavern', host);
  vi.stubGlobal('window', { SillyTavern: host });
  vi.stubGlobal('document', { querySelector: () => null, querySelectorAll: () => [] });
  vi.stubGlobal('fetch', vi.fn(async (path: string) => path === '/api/avatars/get'
    ? Response.json(Object.keys(context.powerUserSettings.personas))
    : new Response(new Blob(['avatar'], { type: 'image/png' }))));
  return context;
}

afterEach(() => vi.unstubAllGlobals());

describe('User variant cloning', () => {
  it('leaves native columns alone on refresh even with a legacy takeover preference', async () => {
    const context = mockHost();
    context.extensionSettings['st-persona-wardrobe'].enhanceNativePersonaPanel = true;
    const query = vi.spyOn(document, 'querySelector');
    try {
      expect(await clonePersonaVariant(source, { customName: 'Legacy' })).toBeTruthy();
      expect(query.mock.calls.map(([selector]) => selector)).not.toEqual(
        expect.arrayContaining([expect.stringMatching(/persona_management_(left|right)_column|#st_pw_(inline_left_panel|native_persona_helper)/)]),
      );
    } finally {
      query.mockRestore();
    }
  });

  it.each([
    ['Clone', null, true],
    ['Snapshot clone', { id: 'snapshot-id', name: 'Snapshot' }, false],
  ] as const)('copies the rotation independently for %s', async (customName, fromPreset, enabled) => {
    const rotation: AvatarRotation = {
      enabled, interval: 3, mode: 'random',
      images: [{ path: first, name: 'A', original: true }, { path: second, name: 'B', sourceHash: 'hash' }],
    };
    const context = mockHost(rotation);
    const id = await clonePersonaVariant(source, { customName, fromPreset });
    expect(id).toBeTruthy();
    const clone = { kind: 'persona', id: id! } as const;
    expect(avatarRotation(clone)).toMatchObject(rotation);
    expect(avatarRotation(clone).images[0]).not.toBe(rotation.images[0]);
    updateAvatarRotation(clone, { interval: 6, images: [] });
    expect(avatarRotation(original)).toEqual(rotation);
    expect(context.chat[0].extra.stnPersonaAvatar.personaId).toBe(source.avatarId);
    expect(context.saveSettingsDebounced).toHaveBeenCalled();
  });

  it('leaves the new variant unconfigured when the source has no rotation', async () => {
    const context = mockHost();
    const id = await clonePersonaVariant(source, { customName: 'No rotation' });
    expect(id).toBeTruthy();
    expect(avatarRotation({ kind: 'persona', id: id! })).toBe(DEFAULT_AVATAR_ROTATION);
    expect(context.extensionSettings.starmap_tools.personaAvatarRotations).toBeUndefined();
  });
});
