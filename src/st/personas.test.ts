import { describe, expect, it } from 'vitest';
import {
  detectMisLockedChatPersona,
  extractAvatarIdFromForceAvatar,
  lockChatPersona,
  markManualChatPersonaChoice,
  repairCurrentChatPersonaMismatch,
  syncLukerCharacterDedicatedPersona,
  switchUserAvatarSafely,
  wardrobePersonaForMessage,
} from './personas';
import { loaded, type Any } from './st';

describe('persona switching chat-lock protection & historical mis-lock self-healing', () => {
  it('prevents setUserAvatar from hijacking chat_metadata.persona and last_user_persona when persona_auto_lock is true', async () => {
    const prevWin = (globalThis as Any).window;
    const prevLoaded = loaded.personas;
    try {
      const chatMetadata: Record<string, Any> = {
        persona: 'persona_a.png',
        last_user_persona: { avatar: 'persona_a.png', name: 'A' },
        luker_last_user_persona: { avatar_id: 'persona_a.png', name: 'A' },
      };
      const powerUserSettings: Record<string, Any> = {
        persona_auto_lock: true,
        personas: { 'persona_a.png': 'A', 'persona_b.png': 'B' },
        persona_descriptions: {},
      };
      let saveMetadataCalls = 0;

      const personasMod: Any = {
        user_avatar: 'persona_a.png',
        async setUserAvatar(imgFile: string, options: { syncChatPersona?: boolean } = {}) {
          personasMod.user_avatar = imgFile;
          if (powerUserSettings.persona_auto_lock && chatMetadata.persona !== imgFile) {
            chatMetadata.persona = imgFile;
          }
          if (options.syncChatPersona !== false) {
            chatMetadata.last_user_persona = { avatar: imgFile, name: powerUserSettings.personas[imgFile] };
            chatMetadata.luker_last_user_persona = { avatar_id: imgFile, name: powerUserSettings.personas[imgFile] };
          }
        },
        setPersonaDescription() {},
      };

      loaded.personas = personasMod;
      (globalThis as Any).window = {
        SillyTavern: {
          getContext: () => ({
            chatMetadata,
            powerUserSettings,
            saveMetadata: async () => { saveMetadataCalls += 1; },
            eventTypes: {},
            eventSource: { emit: async () => {} },
          }),
        },
      };

      await switchUserAvatarSafely('persona_b.png');

      expect(personasMod.user_avatar).toBe('persona_b.png');
      expect(powerUserSettings.persona_auto_lock).toBe(true);
      expect(chatMetadata.persona).toBe('persona_a.png');
      expect(chatMetadata.last_user_persona).toEqual({ avatar: 'persona_a.png', name: 'A' });
      expect(chatMetadata.luker_last_user_persona).toEqual({ avatar_id: 'persona_a.png', name: 'A' });
      expect(saveMetadataCalls).toBe(0);
    } finally {
      (globalThis as Any).window = prevWin;
      loaded.personas = prevLoaded;
    }
  });

  it('unlocks chat_metadata.persona cleanly without re-locking when lockChatPersona(null, follow) runs under persona_auto_lock', async () => {
    const prevWin = (globalThis as Any).window;
    const prevLoaded = loaded.personas;
    try {
      const chatMetadata: Record<string, Any> = {
        persona: 'persona_b.png',
      };
      const powerUserSettings: Record<string, Any> = {
        persona_auto_lock: true,
        personas: { 'persona_a.png': 'A', 'persona_b.png': 'B' },
        persona_descriptions: {},
      };
      let savedSnapshot: Record<string, Any> | null = null;

      const personasMod: Any = {
        user_avatar: 'persona_b.png',
        async setUserAvatar(imgFile: string) {
          personasMod.user_avatar = imgFile;
          if (powerUserSettings.persona_auto_lock) {
            chatMetadata.persona = imgFile;
          }
        },
        setPersonaDescription() {},
      };

      loaded.personas = personasMod;
      (globalThis as Any).window = {
        SillyTavern: {
          getContext: () => ({
            chatMetadata,
            powerUserSettings,
            saveMetadata: async () => { savedSnapshot = { ...chatMetadata }; },
            eventTypes: {},
            eventSource: { emit: async () => {} },
          }),
        },
      };

      await lockChatPersona(null, 'persona_a.png');

      expect(personasMod.user_avatar).toBe('persona_a.png');
      expect('persona' in chatMetadata).toBe(false);
      expect(savedSnapshot).toEqual({});
      expect(powerUserSettings.persona_auto_lock).toBe(true);
    } finally {
      (globalThis as Any).window = prevWin;
      loaded.personas = prevLoaded;
    }
  });

  it('extracts avatar filename from ST thumbnail URLs and User Avatars paths', () => {
    expect(extractAvatarIdFromForceAvatar('/thumbnail?type=persona&file=1746789235804-.png')).toBe('1746789235804-.png');
    expect(extractAvatarIdFromForceAvatar('User Avatars/1746789235804-.png')).toBe('1746789235804-.png');
    expect(extractAvatarIdFromForceAvatar('1746789235804-.png')).toBe('1746789235804-.png');
    expect(extractAvatarIdFromForceAvatar('')).toBe('');
  });

  it('detects and self-heals a chat poisoned with 江逸舟 when all user messages were sent as 洛澄曜', async () => {
    const prevWin = (globalThis as Any).window;
    const prevLoaded = loaded.personas;
    try {
      const chatMetadata: Record<string, Any> = {
        persona: '1747672198844-.png',
        last_user_persona: { avatar: '1747672198844-.png', name: '江逸舟' },
      };
      const powerUserSettings: Record<string, Any> = {
        persona_auto_lock: true,
        personas: {
          '1746789235804-.png': '洛澄曜',
          '1747672198844-.png': '江逸舟',
        },
        persona_descriptions: {},
      };
      const chat = [
        { is_user: false, name: '陆鸣野', mes: '开场白' },
        { is_user: true, name: '洛澄曜', force_avatar: '/thumbnail?type=persona&file=1746789235804-.png', mes: '你好' },
        { is_user: false, name: '陆鸣野', mes: '回复' },
        { is_user: true, name: '洛澄曜', force_avatar: '/thumbnail?type=persona&file=1746789235804-.png', mes: '继续' },
      ];
      let savedCount = 0;

      const personasMod: Any = {
        user_avatar: '1747672198844-.png',
        async setUserAvatar(imgFile: string) {
          personasMod.user_avatar = imgFile;
        },
        setPersonaDescription() {},
      };

      loaded.personas = personasMod;
      (globalThis as Any).window = {
        SillyTavern: {
          getContext: () => ({
            characterId: 0,
            characters: [{ avatar: 'lumingye.png', name: '陆鸣野' }],
            chatId: '陆鸣野 - 2026-12-03',
            getCurrentChatId: () => '陆鸣野 - 2026-12-03',
            chat,
            chatMetadata,
            powerUserSettings,
            saveMetadata: async () => { savedCount += 1; },
            eventTypes: {},
            eventSource: { emit: async () => {} },
          }),
        },
      };

      const detected = detectMisLockedChatPersona();
      expect(detected).toEqual({
        lockedId: '1747672198844-.png',
        lockedName: '江逸舟',
        actualId: '1746789235804-.png',
        actualName: '洛澄曜',
      });

      const repaired = await repairCurrentChatPersonaMismatch({ notify: false });
      expect(repaired).toBe(true);
      expect(personasMod.user_avatar).toBe('1746789235804-.png');
      expect(chatMetadata.persona).toBe('1746789235804-.png');
      expect(chatMetadata.last_user_persona).toEqual({ avatar: '1746789235804-.png', name: '洛澄曜' });
      expect(savedCount).toBe(1);

      // Once repaired, re-running detection returns null
      expect(detectMisLockedChatPersona()).toBeNull();
    } finally {
      (globalThis as Any).window = prevWin;
      loaded.personas = prevLoaded;
    }
  });

  it('recovers and locks an unlocked chat (chat_metadata.persona undefined) when Luker dedicated_personas hijacks 崔时乐 to 索伦', async () => {
    const prevWin = (globalThis as Any).window;
    const prevLoaded = loaded.personas;
    try {
      const chatMetadata: Record<string, Any> = {
        last_user_persona: { avatar: '1795517775764-.png', name: '索伦' },
      };
      const powerUserSettings: Record<string, Any> = {
        persona_auto_lock: true,
        personas: {
          '1795517775764-.png': '索伦',
          '1795752435320-.png': '崔时乐',
          '1795971502343-variant.png': '崔时乐',
        },
        persona_descriptions: {},
      };
      const chat = [
        { is_user: false, name: '高位禁锢', mes: '开场' },
        { is_user: true, name: '崔时乐', force_avatar: '/thumbnail?type=persona&file=1795971502343-variant.png', mes: '哥哥好' },
        { is_user: false, name: '高位禁锢', mes: '回应' },
        { is_user: true, name: '崔时乐', force_avatar: '/thumbnail?type=persona&file=1795971502343-variant.png', mes: '继续聊' },
      ];
      let savedCount = 0;

      const personasMod: Any = {
        user_avatar: '1795517775764-.png', // hijacked to 索伦 by Luker character connection without setting chatMetadata.persona
        async setUserAvatar(imgFile: string) {
          personasMod.user_avatar = imgFile;
        },
        setPersonaDescription() {},
      };

      loaded.personas = personasMod;
      (globalThis as Any).window = {
        SillyTavern: {
          getContext: () => ({
            characterId: 0,
            characters: [{
              avatar: '高位禁锢3.png',
              name: '高位禁锢',
              data: {
                extensions: {
                  luker: {
                    dedicated_personas: [{ avatar: '1795517775764-.png', name: '索伦' }],
                  },
                },
              },
            }],
            chatId: '高位禁锢 - 2026-12-02 - Branch #1',
            getCurrentChatId: () => '高位禁锢 - 2026-12-02 - Branch #1',
            chat,
            chatMetadata,
            powerUserSettings,
            saveMetadata: async () => { savedCount += 1; },
            eventTypes: {},
            eventSource: { emit: async () => {} },
          }),
        },
      };

      const detected = detectMisLockedChatPersona();
      expect(detected).toEqual({
        lockedId: '1795517775764-.png',
        lockedName: '索伦',
        actualId: '1795971502343-variant.png',
        actualName: '崔时乐',
        wasUnlockedHijack: true,
      });

      const repaired = await repairCurrentChatPersonaMismatch({ notify: false });
      expect(repaired).toBe(true);
      expect(personasMod.user_avatar).toBe('1795971502343-variant.png');
      expect(chatMetadata.persona).toBe('1795971502343-variant.png');
      expect(chatMetadata.last_user_persona).toEqual({ avatar: '1795971502343-variant.png', name: '崔时乐' });
      expect(savedCount).toBe(1);
    } finally {
      (globalThis as Any).window = prevWin;
      loaded.personas = prevLoaded;
    }
  });

  it('respects manual mid-chat persona choice marked via markManualChatPersonaChoice', () => {
    const prevWin = (globalThis as Any).window;
    const prevLoaded = loaded.personas;
    try {
      const chatMetadata: Record<string, Any> = {};
      const powerUserSettings: Record<string, Any> = {
        personas: {
          '1795517775764-.png': '索伦',
          '1795971502343-variant.png': '崔时乐',
        },
        persona_descriptions: {},
      };
      const chat = [
        { is_user: true, name: '崔时乐', force_avatar: '/thumbnail?type=persona&file=1795971502343-variant.png', mes: '第一句' },
      ];
      loaded.personas = { user_avatar: '1795517775764-.png' };
      (globalThis as Any).window = {
        SillyTavern: {
          getContext: () => ({
            characterId: 0,
            characters: [{ avatar: '高位禁锢3.png', name: '高位禁锢' }],
            chatId: 'manual-switch-chat',
            getCurrentChatId: () => 'manual-switch-chat',
            chat,
            chatMetadata,
            powerUserSettings,
          }),
        },
      };

      markManualChatPersonaChoice('1795517775764-.png');
      expect(detectMisLockedChatPersona()).toBeNull();
    } finally {
      (globalThis as Any).window = prevWin;
      loaded.personas = prevLoaded;
    }
  });

  it('syncs bind and unbind directly to Luker dedicated_personas on the character card', async () => {
    const prevWin = (globalThis as Any).window;
    const prevLoaded = loaded.personas;
    try {
      const rawChar: Any = {
        avatar: '高位禁锢3.png',
        name: '高位禁锢',
        data: {
          extensions: {
            luker: {
              dedicated_personas: [{ avatar: '1795517775764-.png', name: '索伦' }],
            },
          },
        },
      };
      const calls: Array<{ avatar: string; entries: Any[]; opts: Any }> = [];
      loaded.personas = {
        user_avatar: '1795752435320-.png',
        async setCharacterDedicatedPersonaEntries(charAvatar: string, entries: Any[], opts: Any) {
          // Luker skips saving if the caller already replaced the live array.
          expect(rawChar.data.extensions.luker.dedicated_personas).not.toEqual(entries);
          calls.push({ avatar: charAvatar, entries, opts });
        },
      };
      (globalThis as Any).window = {
        SillyTavern: {
          getContext: () => ({
            characters: [rawChar],
            powerUserSettings: {
              personas: {
                '1795517775764-.png': '索伦',
                '1795752435320-.png': '崔时乐',
              },
              persona_descriptions: {
                '1795752435320-.png': { description: '小龙崽设定', position: 0, depth: 2, role: 0, lorebook: '', title: '主线' },
              },
            },
          }),
        },
      };

      await syncLukerCharacterDedicatedPersona('1795517775764-.png', '高位禁锢3.png', 'unbind');
      expect(rawChar.data.extensions.luker.dedicated_personas).toEqual([]);
      expect(calls[0]).toEqual({
        avatar: '高位禁锢3.png',
        entries: [],
        opts: { restoreRemovedToGlobal: true },
      });

      await syncLukerCharacterDedicatedPersona('1795752435320-.png', '高位禁锢3.png', 'bind', true);
      expect(rawChar.data.extensions.luker.dedicated_personas).toHaveLength(1);
      expect(rawChar.data.extensions.luker.dedicated_personas[0]).toMatchObject({
        avatar: '1795752435320-.png',
        name: '崔时乐',
        description: '小龙崽设定',
        title: '主线',
      });
      expect(calls).toHaveLength(2);
    } finally {
      (globalThis as Any).window = prevWin;
      loaded.personas = prevLoaded;
    }
  });
});

describe('chat avatar wardrobe target', () => {
  it('opens the owner of a historical rotation photo, then the exact original avatar, then the active persona', () => {
    const prevWin = (globalThis as Any).window;
    const prevLoaded = loaded.personas;
    try {
      loaded.personas = { user_avatar: 'active.png' };
      (globalThis as Any).window = { SillyTavern: { getContext: () => ({
        powerUserSettings: { personas: { 'active.png': '同名', 'rotating.png': '同名', 'original.png': '同名' } },
      }) } };
      const force_avatar = '/thumbnail?type=persona&file=original.png';
      expect(wardrobePersonaForMessage({ force_avatar, extra: { stnPersonaAvatar: { personaId: 'rotating.png' } } }))
        .toBe('rotating.png');
      expect(wardrobePersonaForMessage({ force_avatar, extra: { stnPersonaAvatar: { personaId: 'deleted.png' } } }))
        .toBe('original.png');
      expect(wardrobePersonaForMessage({ extra: { stnPersonaBaseAvatar: 'original.png' } })).toBe('original.png');
      expect(wardrobePersonaForMessage({ force_avatar: 'User Avatars/deleted.png' })).toBe('active.png');
      expect(wardrobePersonaForMessage(undefined)).toBe('active.png');
    } finally {
      (globalThis as Any).window = prevWin;
      loaded.personas = prevLoaded;
    }
  });
});
