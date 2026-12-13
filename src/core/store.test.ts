import { describe, expect, it } from 'vitest';
import { mergeStores, sameStore, type StoreSnapshot } from './store';

const snap = (data: StoreSnapshot['data'], deleted: StoreSnapshot['deleted'] = {}): StoreSnapshot => ({ data, deleted });
const T1 = '2026-11-06T10:00:00.000Z';
const T2 = '2026-11-06T11:00:00.000Z';
const T3 = '2026-11-06T12:00:00.000Z';

describe('mergeStores', () => {
  it('keeps the newer copy of each record', () => {
    const stale = snap({ presetInfo: { A: { author: '', links: [], updatedAt: T1 } } });
    const fresh = snap({ presetInfo: { A: { author: '小狗', links: [{ label: '帖', url: 'https://x' }], updatedAt: T2 } } });
    expect(mergeStores(stale, fresh).data.presetInfo?.A.author).toBe('小狗');
    expect(mergeStores(fresh, stale).data.presetInfo?.A.author).toBe('小狗');
  });

  it('keeps records that only one side has', () => {
    const m = mergeStores(snap({ cards: { a: { updatedAt: T1 } } }), snap({ cards: { b: { updatedAt: T1 } } }));
    expect(Object.keys(m.data.cards ?? {}).sort()).toEqual(['a', 'b']);
  });

  it('does not bring back a record deleted after its last change', () => {
    const stillHasIt = snap({ worldSources: { W: { updatedAt: T1 } } });
    const deletedIt = snap({}, { worldSources: { W: T2 } });
    expect(mergeStores(stillHasIt, deletedIt).data.worldSources?.W).toBeUndefined();
  });

  it('keeps a record edited again after it was deleted', () => {
    const editedLater = snap({ worldSources: { W: { updatedAt: T3 } } });
    const deletedBefore = snap({}, { worldSources: { W: T2 } });
    expect(mergeStores(deletedBefore, editedLater).data.worldSources?.W).toBeDefined();
  });

  it('uses savedAt for profiles and at for regex owners', () => {
    const m = mergeStores(
      snap({ profiles: { c: { savedAt: T1, cardName: 'old' } }, regexOwners: { r: { kind: 'card', key: 'a', label: 'A' } } }),
      snap({ profiles: { c: { savedAt: T2, cardName: 'new' } }, regexOwners: { r: { kind: 'card', key: 'b', label: 'B', at: T1 } } }),
    );
    expect(m.data.profiles?.c.cardName).toBe('new');
    expect(m.data.regexOwners?.r.key).toBe('b');
  });

  it('merges global illust config by updatedAt so switching GPT -> NAI is never reverted by a stale copy', () => {
    const staleGpt: StoreSnapshot = {
      data: {},
      deleted: {},
      illust: { backend: 'openai', oaiModel: 'image-2', updatedAt: T1 },
    };
    const freshNai: StoreSnapshot = {
      data: {},
      deleted: {},
      illust: { backend: 'novelai', naiModel: 'nai-diffusion-5-full', updatedAt: T2 },
    };
    expect(mergeStores(staleGpt, freshNai).illust?.backend).toBe('novelai');
    expect(mergeStores(freshNai, staleGpt).illust?.backend).toBe('novelai');
    expect(sameStore(staleGpt, freshNai)).toBe(false);
    const baselineNormalized = mergeStores(freshNai, freshNai);
    expect(sameStore(baselineNormalized, mergeStores(staleGpt, freshNai))).toBe(true);
  });

  it('merges themeStudioSync by updatedAt so switching links or stale tabs never reverts newer typography', () => {
    const legacyBackfill: StoreSnapshot = {
      data: {},
      deleted: {},
      themeStudioSync: {
        updatedAt: '2000-01-01T00:00:00.000Z',
        activeFontId: '',
        cloudFonts: [],
        studioTypo: { fontSize: 15, lineHeight: 1.75 },
      },
    };
    const freshLinkEdit: StoreSnapshot = {
      data: {},
      deleted: {},
      themeStudioSync: {
        updatedAt: T2,
        activeFontId: 'zs_lxgw_wenkai',
        cloudFonts: [{ id: 'zs_lxgw_wenkai', name: '霞鹜文楷', family: 'LXGW WenKai', url: 'https://cdn.example/wenkai.css' }],
        studioTypo: { fontSize: 17, lineHeight: 1.9 },
      },
    };
    expect((mergeStores(legacyBackfill, freshLinkEdit).themeStudioSync as { activeFontId: string }).activeFontId).toBe('zs_lxgw_wenkai');
    expect((mergeStores(freshLinkEdit, legacyBackfill).themeStudioSync as { activeFontId: string }).activeFontId).toBe('zs_lxgw_wenkai');
    expect(sameStore(legacyBackfill, freshLinkEdit)).toBe(false);
  });

  it('merges personaWeaver by updatedAt so stale tabs never overwrite newer AI weaver drafts or snapshots', () => {
    const staleWeaver: StoreSnapshot = {
      data: {},
      deleted: {},
      personaWeaver: {
        updatedAt: T1,
        mode: 'user',
        userDraft: { template: '基本信息:\n  姓名: A', request: '旧草稿', result: '姓名: 旧' },
      },
    };
    const freshWeaver: StoreSnapshot = {
      data: {},
      deleted: {},
      personaWeaver: {
        updatedAt: T3,
        mode: 'npc',
        userDraft: { template: '基本信息:\n  姓名: B', request: '新草稿', result: '姓名: 新' },
      },
    };
    expect((mergeStores(staleWeaver, freshWeaver).personaWeaver as { mode: string }).mode).toBe('npc');
    expect((mergeStores(freshWeaver, staleWeaver).personaWeaver as { mode: string }).mode).toBe('npc');
    expect(sameStore(staleWeaver, freshWeaver)).toBe(false);
  });

  it('merges starMem config by updatedAt so per-card memory switches and sub-API choices stay consistent across devices', () => {
    const staleMem: StoreSnapshot = {
      data: {},
      deleted: {},
      starMem: {
        updatedAt: T1,
        enabled: false,
        channelId: 'auto-sub',
        cardPolicies: { 'linwu.png': 'on' },
      },
    };
    const freshMem: StoreSnapshot = {
      data: {},
      deleted: {},
      starMem: {
        updatedAt: T3,
        enabled: true,
        channelId: 'vault:deepseek-chat',
        dynamicDepth: 2,
        cardPolicies: { 'linwu.png': 'on', 'test.png': 'off' },
      },
    };
    expect(mergeStores(staleMem, freshMem).starMem?.channelId).toBe('vault:deepseek-chat');
    expect(mergeStores(freshMem, staleMem).starMem?.channelId).toBe('vault:deepseek-chat');
    expect((mergeStores(staleMem, freshMem).starMem?.cardPolicies as Record<string, string> | undefined)?.['test.png']).toBe('off');
    expect(sameStore(staleMem, freshMem)).toBe(false);
  });
});
