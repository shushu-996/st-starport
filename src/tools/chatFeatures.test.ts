import { beforeEach, expect, it, vi } from 'vitest';
import { chatOption, chatToolEnabled, chooseChatOption } from './chatFeatures';
import { shellActive } from '../ui/views';

const saved = vi.hoisted(() => ({} as Record<string, unknown>));
vi.mock('../st/st', () => ({ peekSettings: () => saved, settings: () => saved, saveSettings: vi.fn() }));

beforeEach(() => {
  for (const k of Object.keys(saved)) delete saved[k];
  shellActive.value = false;
});

it('does not turn empty voice and illustration settings into native controls', () => {
  Object.assign(saved, { tts: {}, illust: {} });
  for (const tool of ['illust','tts'] as const) {
    expect(chatToolEnabled(tool)).toBe(false);
    expect(chatToolEnabled(tool,true)).toBe(true);
    saved[tool] = { enabled: true };
    expect(chatToolEnabled(tool)).toBe(true);
    saved[tool] = { enabled: false, autoGenerate: true, autoPlay: true };
    expect(chatToolEnabled(tool,true)).toBe(false);
    expect(chatToolEnabled(tool,false)).toBe(false);
  }
});

it('honors configured auto features without coupling them to the layout or performance', () => {
  Object.assign(saved, { tts: {autoPlay:true}, illust:{autoGenerate:true}, perfNativeEnabled:false });
  expect(chatToolEnabled('illust')).toBe(true);
  expect(chatToolEnabled('tts')).toBe(true);
});

it('distinguishes old automatic defaults from an explicit action on the same switch', () => {
  Object.assign(saved, { thinkFold:true, autoImportWorld:true });
  for (const key of ['thinkFold','autoImportWorld'] as const) {
    expect(chatOption(key)).toBe(false);
    expect(chatOption(key,true)).toBe(true);
    chooseChatOption(key,true);
    expect(chatOption(key)).toBe(true);
    chooseChatOption(key,false);
    expect(chatOption(key)).toBe(false);
    expect(chatOption(key,true)).toBe(false);
  }
});
