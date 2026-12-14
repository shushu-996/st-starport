import { describe, expect, it } from 'vitest';
import {
  buildOpenAiSpeechEndpointUrl,
  cleanStoryForTts,
  findTtsVoiceById,
  mergeTtsVoices,
  parseTtsVoicesBackup,
  resolveTtsConfig,
  segmentStoryForTts,
  serializeTtsVoicesBackup,
  type TtsCastRule,
} from './tts';
import { mergeStores } from './store';
import { extractStoryBodyForDirector, isErroredOrRateLimitedFloorMessage } from './illust';

const base = {
  defaultCharVoiceId: 'char-voice',
  narratorVoiceId: 'narr-voice',
};

describe('星声 endpoint & config normalization', () => {
  it('normalizes OpenAI-compatible speech endpoints from many pasted forms', () => {
    expect(buildOpenAiSpeechEndpointUrl('https://api.openai.com')).toBe('https://api.openai.com/v1/audio/speech');
    expect(buildOpenAiSpeechEndpointUrl('https://api.siliconflow.cn/v1/')).toBe('https://api.siliconflow.cn/v1/audio/speech');
    expect(buildOpenAiSpeechEndpointUrl('https://relay.example.com/v1/chat/completions')).toBe('https://relay.example.com/v1/audio/speech');
    expect(buildOpenAiSpeechEndpointUrl('http://127.0.0.1:9880/tts')).toBe('http://127.0.0.1:9880/tts');
    expect(buildOpenAiSpeechEndpointUrl('https://x.com/v1/audio/speech')).toBe('https://x.com/v1/audio/speech');
    expect(buildOpenAiSpeechEndpointUrl('')).toBe('');
  });

  it('clamps speed/volume and falls back for invalid enum values', () => {
    const cfg = resolveTtsConfig({ speed: 9, volume: -1, readMode: 'bogus' as never, provider: 'x' as never });
    expect(cfg.speed).toBe(2);
    expect(cfg.volume).toBe(0.05);
    expect(cfg.readMode).toBe('dialogue');
    expect(cfg.provider).toBe('openai');
    expect(cfg.enabled).toBe(true);
  });

  it('keeps custom voices first and resolves unknown ids to a safe default', () => {
    const merged = mergeTtsVoices({
      mine: { id: 'mine', name: '我的音色', voice: 'speech:abc', source: 'custom', updatedAt: '2026-12-10T00:00:00Z' },
    });
    expect(merged[0].id).toBe('mine');
    expect(findTtsVoiceById('does-not-exist').id).toBe('oai-onyx');
    expect(findTtsVoiceById('nova').id).toBe('oai-nova');
  });
});

describe('星声 story cleaning', () => {
  it('keeps pre-existing speech text and auto-read errors independent of R3 illustration filtering', () => {
    const mes = '旧信。\n<bbi_image>429 Too Many Requests, rain<size>portrait</size></bbi_image>';
    expect(cleanStoryForTts(mes)).toBe('旧信。\n429 Too Many Requests, rainportrait');
    expect(isErroredOrRateLimitedFloorMessage({ mes }, undefined, 'tts')).toEqual({ blocked: true, reason: 'rate_limit_429' });
    expect(extractStoryBodyForDirector(mes)).toBe('旧信。');
    expect(isErroredOrRateLimitedFloorMessage({ mes }).blocked).toBe(false);
  });

  it('strips thinking blocks, markdown links, images, emphasis and bare URLs', () => {
    const raw = '<thinking>内心推演</thinking>**他**走近。![图](https://a.com/x.png) 详见[这里](https://b.com) https://c.com/abc\n---\n“别动。”';
    const cleaned = cleanStoryForTts(raw);
    expect(cleaned).not.toContain('推演');
    expect(cleaned).not.toContain('http');
    expect(cleaned).not.toContain('**');
    expect(cleaned).toContain('他走近。');
    expect(cleaned).toContain('这里');
    expect(cleaned).toContain('“别动。”');
  });
});

describe('星声 segmentation & speaker attribution', () => {
  const cast: TtsCastRule[] = [
    { id: 'a', characterName: '沈清晏', aliases: ['清晏'], voiceId: 'shen-voice', enabled: true },
    { id: 'b', characterName: '林晚', voiceId: 'lin-voice', enabled: true },
  ];

  it('dialogue mode reads only quoted lines and attributes speakers from surrounding prose', () => {
    const text = '夜色很深。沈清晏冷笑道：“你走不掉的。”\n林晚别过脸：“谁说我要走？”\n窗外落雨。';
    const chunks = segmentStoryForTts(text, { ...base, readMode: 'dialogue', castRules: cast, defaultCharName: '沈清晏' });
    expect(chunks.map((c) => [c.speakerName, c.voiceId, c.text])).toEqual([
      ['沈清晏', 'shen-voice', '你走不掉的。'],
      ['林晚', 'lin-voice', '谁说我要走？'],
    ]);
    expect(chunks.every((c) => c.kind === 'dialogue')).toBe(true);
  });

  it('does not attribute a line to the addressee after 看着 / 对', () => {
    const text = '沈清晏看着林晚说：“过来。”';
    const [chunk] = segmentStoryForTts(text, { ...base, readMode: 'dialogue', castRules: cast });
    expect(chunk.speakerName).toBe('沈清晏');
    expect(chunk.voiceId).toBe('shen-voice');
  });

  it('supports post-quote attribution, aliases and script-style lines', () => {
    const post = segmentStoryForTts('“该回去了。”清晏低声道。', { ...base, readMode: 'dialogue', castRules: cast });
    expect(post[0].voiceId).toBe('shen-voice');
    const script = segmentStoryForTts('林晚：别过来。', { ...base, readMode: 'dialogue', castRules: cast });
    expect(script[0]).toMatchObject({ speakerName: '林晚', voiceId: 'lin-voice', text: '别过来。' });
  });

  it('falls back to the card voice for unattributed quotes', () => {
    const [chunk] = segmentStoryForTts('有人在门外喊：“开门！”', { ...base, readMode: 'dialogue', castRules: cast, defaultCharName: '沈清晏' });
    expect(chunk.voiceId).toBe('char-voice');
  });

  it('split mode alternates narrator and character voices; full mode uses one voice', () => {
    const text = '门开了。林晚轻声说：“你来了。”';
    const split = segmentStoryForTts(text, { ...base, readMode: 'split', castRules: cast });
    expect(split.map((c) => [c.kind, c.voiceId])).toEqual([
      ['narration', 'narr-voice'],
      ['dialogue', 'lin-voice'],
    ]);
    const full = segmentStoryForTts(text, { ...base, readMode: 'full', castRules: cast });
    expect(full).toHaveLength(1);
    expect(full[0].voiceId).toBe('char-voice');
  });

  it('uses the user voice for player messages and returns nothing when dialogue mode finds no quotes', () => {
    const userChunks = segmentStoryForTts('我推门而入。', { ...base, readMode: 'full', isUserMessage: true, userVoiceId: 'user-voice' });
    expect(userChunks[0].voiceId).toBe('user-voice');
    expect(segmentStoryForTts('只有旁白，没有台词。', { ...base, readMode: 'dialogue' })).toEqual([]);
    const manual = segmentStoryForTts('只有旁白，没有台词。', { ...base, readMode: 'dialogue', isManualSelection: true });
    expect(manual).toHaveLength(1);
  });

  it('skips 『』 inner thoughts unless enabled', () => {
    const text = '她想：『他不会来了。』';
    expect(segmentStoryForTts(text, { ...base, readMode: 'dialogue' })).toEqual([]);
    expect(segmentStoryForTts(text, { ...base, readMode: 'dialogue', includeInnerQuotes: true })[0].text).toBe('他不会来了。');
  });

  it('splits long monologues at sentence ends and merges short same-voice lines', () => {
    const long = '“' + '这是一句很长的独白。'.repeat(40) + '”';
    const chunks = segmentStoryForTts(long, { ...base, readMode: 'dialogue', maxChunkChars: 120 });
    expect(chunks.length).toBeGreaterThan(2);
    expect(chunks.every((c) => c.text.length <= 120)).toBe(true);
    const merged = segmentStoryForTts('“嗯。”\n“好。”', { ...base, readMode: 'dialogue' });
    expect(merged).toHaveLength(1);
  });
});

describe('星声 backup & store sync', () => {
  it('round-trips custom voices and cast rules, excluding builtins', () => {
    const json = serializeTtsVoicesBackup({
      voices: [
        { id: 'oai-onyx', name: 'Onyx', voice: 'onyx', source: 'builtin', updatedAt: 'x' },
        { id: 'mine', name: '我的', voice: 'speech:1', source: 'custom', updatedAt: 'x' },
      ],
      castRules: [{ id: 'r', characterName: '林晚', voiceId: 'mine' }],
    });
    const parsed = parseTtsVoicesBackup(json);
    expect(parsed.voices.map((v) => v.id)).toEqual(['mine']);
    expect(parsed.castRules[0].characterName).toBe('林晚');
    expect(() => parseTtsVoicesBackup('{oops')).toThrow('解析失败');
  });

  it('merges the tts config snapshot by updatedAt like illust', () => {
    const merged = mergeStores(
      { data: {}, deleted: {}, tts: { readMode: 'full', updatedAt: '2026-12-10T01:00:00Z' } },
      { data: {}, deleted: {}, tts: { readMode: 'split', updatedAt: '2026-12-10T02:00:00Z' } },
    );
    expect(merged.tts?.readMode).toBe('split');
  });
});
