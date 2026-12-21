import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { settings, type Any } from '../../st/st';

let room: Any;
let engine: typeof import('./engine');
const candidate = (name: string, tag: string) => ({ name, tag: '1girl, ' + tag });
beforeEach(async () => {
  room = {
    extensionSettings: { baibai_image: { enabled: true } },
    characters: [{name:'同名',avatar:'A.png'},{name:'同名',avatar:'B.png'},{name:'单卡',avatar:'C.png'}],
    characterId: 0, chat: [], chatMetadata: {}, powerUserSettings: {personas:{}},
    saveSettingsDebounced: vi.fn(), eventTypes: {}, eventSource: {on:vi.fn(), emit:vi.fn()},
  };
  vi.stubGlobal('window',{SillyTavern:{getContext:()=>room}, addEventListener:vi.fn(), location:{origin:'https://test.invalid'}});
  vi.stubGlobal('document',{getElementById:()=>null, querySelector:()=>null, querySelectorAll:()=>[], addEventListener:vi.fn()});
  settings().illust = {baibaiImportedAt:'already imported'};
  engine = await import('./engine');
}, 15000);
afterEach(() => vi.unstubAllGlobals());

it('limits chat-local tags to the active avatar even on manual synchronization', () => {
  room.chatMetadata.baibai_image_char_tags = [candidate('同名','red hair'), candidate('单卡','blue hair')];
  engine.syncFromBaiBaiImage({silent:true,overwriteConfig:true});
  expect(Object.keys(settings().charAppearances)).toEqual(['A.png']);
  expect(settings().charAppearances['A.png'].tags).toContain('red hair');
  room.characterId = 1;
  room.chatMetadata.baibai_image_char_tags = [candidate('同名','brown hair')];
  engine.syncFromBaiBaiImage({silent:true});
  expect(settings().charAppearances['B.png'].tags).toContain('brown hair');
  expect(settings().charAppearances['A.png'].tags).toContain('red hair');
});

it('only fills unique global matches and respects removals and saved anchors', () => {
  room.extensionSettings.baibai_image_char_global = [candidate('同名','white hair'),candidate('单卡','pink hair')];
  const prefs = settings();
  prefs.deleted!.charAppearances = {'C.png':'2026-01-01'};
  engine.syncFromBaiBaiImage({silent:true});
  expect(Object.keys(prefs.charAppearances)).toEqual([]);
  delete prefs.deleted!.charAppearances!['C.png'];
  engine.syncFromBaiBaiImage({silent:true});
  expect(Object.keys(prefs.charAppearances)).toEqual(['C.png']);
  room.extensionSettings.baibai_image_char_global[1] = candidate('单卡','blue hair');
  engine.syncFromBaiBaiImage({silent:true});
  expect(prefs.charAppearances['C.png'].tags).toContain('pink hair');
});
