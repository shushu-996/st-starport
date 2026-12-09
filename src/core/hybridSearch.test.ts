import { describe, expect, it } from 'vitest';
import { extractHybridMatchSnippet, matchHybridQuery, rankHybridDocuments } from './hybridSearch';

describe('hybridSearch zero-API local CJK + Latin recall engine', () => {
  const sampleFloors = [
    {
      id: 1,
      title: '初抵圣三一镇',
      body: '马车穿过泥泞的街道，远处的市场人声鼎沸，旅馆老板递来一杯热麦酒。',
    },
    {
      id: 2,
      title: '第2章 雨夜访谈',
      body: '她坐在壁炉边擦拭猎枪，桌角摆着旧报纸，窗外下着淅淅沥沥的秋雨。',
    },
    {
      id: 3,
      title: '第3章 午夜祈祷',
      body: '暴风雪呼啸而过。林雪站在圣三一旧教堂钟楼顶端，白色修女礼袍被寒风吹起，左肩受了重伤却仍紧握那枚银十字怀表。',
    },
  ];

  it('recalls multi-keyword queries across title and deep body text and extracts snippet', () => {
    const hits = rankHybridDocuments(
      sampleFloors.map((f) => ({
        item: f,
        titleText: f.title,
        bodyText: f.body,
        recencyOrder: f.id,
      })),
      '钟楼 怀表',
      { withSnippet: true },
    );
    expect(hits).toHaveLength(1);
    expect(hits[0].item.id).toBe(3);
    expect(hits[0].matchSnippet).toContain('钟楼');
  });

  it('recalls non-contiguous natural Chinese queries while rejecting noisy partial hits', () => {
    const hits = rankHybridDocuments(
      sampleFloors.map((f) => ({
        item: f,
        titleText: f.title,
        bodyText: f.body,
      })),
      '林雪受伤',
      { withSnippet: true },
    );
    expect(hits).toHaveLength(1);
    expect(hits[0].item.id).toBe(3);

    // 不应把毫不相干的词误召回
    const noise = rankHybridDocuments(
      sampleFloors.map((f) => ({
        item: f,
        titleText: f.title,
        bodyText: f.body,
      })),
      '宇宙飞船',
    );
    expect(noise).toHaveLength(0);
  });

  it('ranks title/heading matches higher than body-only mentions and preserves IME apostrophe tolerance', () => {
    const docs = [
      { item: 'body-hit', titleText: '闲聊记录', bodyText: '顺便提到了 NBT 协议与雨夜访谈细节' },
      { item: 'title-hit', titleText: '雨夜访谈专卷', bodyText: '普通正文内容' },
    ];
    const ranked = rankHybridDocuments(docs, '雨夜访谈');
    expect(ranked[0].item).toBe('title-hit');

    expect(matchHybridQuery("n'b't", '闲聊记录', '顺便提到了 NBT 协议')).toBe(true);
    expect(matchHybridQuery('猎枪 秋雨', '雨夜', '擦拭猎枪，窗外下着秋雨')).toBe(true);
    expect(matchHybridQuery('猎枪 飞船', '雨夜', '擦拭猎枪，窗外下着秋雨')).toBe(false);
  });

  it('extracts concise context snippet around matched terms', () => {
    const longText = `${'前文铺垫叙事内容。'.repeat(20)}就在钟声敲响十二下时，林雪从怀里取出银十字怀表递给了他。${'后文收尾描写。'.repeat(10)}`;
    const snip = extractHybridMatchSnippet(longText, '银十字怀表');
    expect(snip).toContain('银十字怀表');
    expect(snip.startsWith('…')).toBe(true);
  });
});
