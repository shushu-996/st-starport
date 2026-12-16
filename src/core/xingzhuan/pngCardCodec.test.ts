import { describe, expect, it } from 'vitest';
import {
  DEFAULT_BLANK_CARD_PNG_BYTES,
  decodeCardJsonFromPng,
  embedCardChunksIntoPng,
  isPngBytes,
  readPngTextChunksSafe,
} from './pngCardCodec';

describe('pngCardCodec 双块读写与大卡安全解码', () => {
  it('写入 chara 与 ccv3 双块后可完整无损读回，且支持超 120KB 大世界书不爆栈', () => {
    const hugeLore = Array.from({ length: 160 }, (_, i) => ({
      id: i,
      keys: [`关键词_${i}`],
      comment: `条目_${i}`,
      content: `这是第 ${i} 条世界书设定正文，包含中文字符与宏 {{char}} / {{user}} —— `.repeat(18),
    }));
    const cardPayload = {
      spec: 'chara_card_v3',
      spec_version: '3.0',
      data: {
        name: '顾长风',
        description: '守灯人',
        character_book: {
          name: '大型灯塔志',
          entries: hugeLore,
        },
      },
    };

    const outPng = embedCardChunksIntoPng(DEFAULT_BLANK_CARD_PNG_BYTES, cardPayload);
    expect(isPngBytes(outPng)).toBe(true);

    const chunks = readPngTextChunksSafe(outPng);
    expect(typeof chunks.chara).toBe('string');
    expect(typeof chunks.ccv3).toBe('string');
    expect(chunks.ccv3.length).toBeGreaterThan(120_000);

    const decoded = decodeCardJsonFromPng(outPng);
    expect(decoded?.sourceChunk).toBe('ccv3');
    expect(decoded?.json).toEqual(cardPayload);

    // 再次换内容重嵌，不会残留旧块，仍能读出最新卡数据
    const updated = {
      ...cardPayload,
      data: { ...cardPayload.data, description: '新任守灯人' },
    };
    const reEmbedded = embedCardChunksIntoPng(outPng, updated);
    expect(decodeCardJsonFromPng(reEmbedded)?.json).toEqual(updated);
  });
});
