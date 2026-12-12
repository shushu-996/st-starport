import { describe, expect, it } from 'vitest';
import { defaultTtsConfig, mergeTtsVoices, resolveTtsConfig } from './tts';
import { apiCatalog, exactVoice, systemCatalog, unavailableVoiceText } from './ttsBrowserVoice';

const device = (voiceURI: string, name = voiceURI, lang = 'zh-CN') => ({ voiceURI, name, lang, localService: true, default: false });
const devices = [device('a', '声音'), device('b', '声音'), device('uk', 'British', 'en-GB')];
const config = { ...defaultTtsConfig(), provider: 'browser' as const };
const all = mergeTtsVoices();
const api = (apiUrl: string, model = 'gpt-4o-mini-tts') => ({ ...defaultTtsConfig(), apiUrl, model });

describe('星声：系统语音按浏览器真实身份选择', () => {
  it('exposes one row per distinct voice, including languages other than Chinese, without API entries', () => {
    const list = systemCatalog(config, [...devices, devices[0]], {});
    expect(list.voices.map(v => v.name)).toEqual(['声音', '声音', 'British']);
    expect(new Set(list.voices.map(v => v.id))).toHaveLength(3);
    expect(exactVoice(list.voices, 'oai-onyx')).toBeUndefined();
  });

  it('does not invent voices when only one or none is reported', () => {
    const one = systemCatalog(config, [devices[0]], {});
    expect(one.voices).toHaveLength(1);
    expect(one.cfg.defaultCharVoiceId).toBe(one.voices[0].id);
    const empty = systemCatalog(config, [], {});
    expect(empty.voices).toHaveLength(0);
    expect(empty.cfg.defaultCharVoiceId).toBe('');
    expect(unavailableVoiceText(empty)).toContain('没有提供音色列表');
  });

  it('restores the selected URI after a delayed list and a reorder, and never substitutes another voice', () => {
    const [a, b] = systemCatalog(config, devices, {}).voices;
    const selected = { defaultCharVoiceId: b.id, narratorVoiceId: a.id };
    for (const list of [[], [devices[0]], devices.slice().reverse()]) {
      const { cfg, voices } = systemCatalog(config, list, selected);
      expect(cfg.defaultCharVoiceId).toBe(b.id);
      expect(cfg.narratorVoiceId).toBe(a.id);
      expect(exactVoice(voices, b.id)?.id).toBe(list.length === 3 ? b.id : undefined);
    }
    expect(config.defaultCharVoiceId).toBe('oai-onyx');
  });
});

describe('星声：接口目录区分推荐和已保存的音色', () => {
  it('does not advertise built-ins on an unset or unknown endpoint', () => {
    for (const endpoint of ['', 'https://fixture.invalid/v1', 'https://api.openai.com.fixture.invalid/v1']) {
      expect(apiCatalog(api(endpoint), all).voices).toEqual([]);
    }
    expect(apiCatalog(api('https://api.openai.com/v1', 'other'), all).voices).toEqual([]);
  });

  it('limits official references to the compatible provider/model and preserves custom entries', () => {
    const custom = mergeTtsVoices({ abc: { id: 'abc', name: '甲', voice: 'abc', updatedAt: '', source: 'custom' } });
    expect(apiCatalog(api(''), custom).voices.map(v => v.id)).toEqual(['abc']);
    const openai = apiCatalog(api('https://api.openai.com/v1', 'tts-1'), custom);
    expect(openai.recommended.has('oai-onyx')).toBe(true);
    expect(openai.recommended.has('oai-ballad')).toBe(false);
    expect(openai.recommended.has('sf-alex')).toBe(false);
    const silicon = apiCatalog(api('https://api.siliconflow.cn/v1', 'FunAudioLLM/CosyVoice2-0.5B'), custom);
    expect(silicon.recommended.size).toBe(8);
    expect(silicon.voices[0].id).toBe('abc');
  });

  it('retains saved and bound IDs on relays without inventing a replacement for a missing one', () => {
    const cfg = resolveTtsConfig({ apiUrl: 'https://fixture.invalid', defaultCharVoiceId: 'oai-echo' });
    const relay = apiCatalog(cfg, all, ['sf-alex']);
    expect(relay.voices.map(v => v.id)).toEqual(['oai-echo', 'sf-alex']);
    expect(relay.recommended.size).toBe(0);
    expect(exactVoice(relay.voices, 'missing')).toBeUndefined();
    expect(exactVoice(relay.voices, 'echo')?.id).toBe('oai-echo');
  });
});
