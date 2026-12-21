import { afterEach, describe, expect, it, vi } from 'vitest';
import { collect, collectSelection, importedStyles, preselectedIds, remixBody, session, type Recipe } from './starYuanCodex';
import { inspectStylePresetsBackupFile, commitSelectiveStylePresetsImport } from '../tools/illust/engine';
import { importNaiv4vibeFiles } from '../tools/illust/vibeRuntime';

vi.mock('../tools/illust/engine', () => ({
  inspectStylePresetsBackupFile: vi.fn(), commitSelectiveStylePresetsImport: vi.fn(), illustTick: { value: 0 },
}));
vi.mock('../tools/illust/vibeRuntime', () => ({ importNaiv4vibeFiles: vi.fn() }));

describe('星渊收藏和回传', () => {
  afterEach(() => {
    session.value = '';
    vi.unstubAllGlobals();
    vi.resetAllMocks();
  });

  it('按来源去重并保留最新的本地名称，兼容网站 ZIP，删除最后一份才可再导入', () => {
    const style = { id: 'codex_style_8', name: '同名', prefixTags: 'ink', negativeTags: '', updatedAt: '', addedAt: 1 };
    const copy = { ...style, id: 'style_copy', name: '改名', catalogRef: 'codex:8', addedAt: 3 };
    const other = { ...style, id: 'codex_style_9' };
    const local = { ...style, id: 'codex_style_8_copy' };
    expect([...importedStyles([copy, style, other, local])]).toEqual([[8, copy], [9, other]]);
    expect(importedStyles([style]).get(8)).toEqual(style);
    expect(importedStyles([local]).has(8)).toBe(false);
  });

  it('预选按账号取全量编号，去重保序，未成功入库时不上报', async () => {
    session.value = 'test';
    const ids = Array.from({length: 16}, (_, i) => 16 - i);
    const net = vi.fn().mockResolvedValueOnce(Response.json({ok:true,ids:[...ids, 3]}))
      .mockResolvedValueOnce(Response.json({entry:{id:99}}))
      .mockResolvedValueOnce(Response.json({error:'已撤下'}, {status:404}));
    vi.stubGlobal('fetch', net);
    expect(await preselectedIds()).toEqual(ids);
    expect(net).toHaveBeenCalledWith(expect.stringMatching(/\/api\/codex\/preselection$/),
      expect.objectContaining({method:'GET', headers:{Authorization:'Bearer test'}}));
    const progress = vi.fn();
    const result = await collectSelection([16, 15], true, new AbortController().signal, progress);
    expect(result.saved).toEqual([]);
    expect(result.text).toContain('#16 配方来源不符');
    expect(result.text).toContain('#15 已撤下');
    expect(progress.mock.calls).toEqual([[1], [2]]);
    expect(net).toHaveBeenCalledTimes(3);
    expect(commitSelectiveStylePresetsImport).not.toHaveBeenCalled();
  });

  it('预选在本套完成时才计数，停止后只同步已入库的条目', async () => {
    session.value = 'test';
    const net = vi.fn().mockResolvedValueOnce(Response.json({entry:{id:22}}))
      .mockResolvedValueOnce(new Response('zip')).mockResolvedValueOnce(Response.json({ok:true}));
    vi.stubGlobal('fetch', net);
    const style = {id:'codex_style_22', name:'墨色', prefixTags:'ink', negativeTags:'', updatedAt:''};
    vi.mocked(inspectStylePresetsBackupFile).mockResolvedValue({presets:[style], coverFiles:new Map()});
    vi.mocked(commitSelectiveStylePresetsImport).mockResolvedValue({added:1, overwritten:0, skipped:0, coverCount:0,
      idRemap:new Map([[style.id, 'local_22']])});
    const stop = new AbortController();
    const result = await collectSelection([22, 1], true, stop.signal, done => {
      expect(done).toBe(1);
      expect(commitSelectiveStylePresetsImport).toHaveBeenCalledTimes(1);
      stop.abort();
    });
    expect(result.saved).toEqual([22]);
    expect(net).toHaveBeenLastCalledWith(expect.stringMatching(/\/api\/codex\/imports$/),
      expect.objectContaining({method:'POST', body:'{"ids":[22]}'}));
    expect(net).toHaveBeenCalledTimes(3);
  });

  it('中间一项失败后继续，只上报实际入库的编号，不回传提示词', async () => {
    session.value = 'test';
    const net = vi.fn().mockResolvedValueOnce(new Response('zip'))
      .mockResolvedValueOnce(Response.json({ error: '不可用' }, { status: 404 }))
      .mockResolvedValueOnce(new Response('zip')).mockResolvedValueOnce(Response.json({ ok: true }));
    vi.stubGlobal('fetch', net);
    for (const id of [1, 3]) {
      const style = { id: 'codex_style_' + id, name: '本地名称', prefixTags: '私人词', negativeTags: '', updatedAt: '' };
      vi.mocked(inspectStylePresetsBackupFile).mockResolvedValueOnce({ presets: [style], coverFiles: new Map() });
      vi.mocked(commitSelectiveStylePresetsImport).mockResolvedValueOnce({ added: 1, overwritten: 0, skipped: 0, coverCount: 0,
        idRemap: new Map([[style.id, 'local_' + id]]) });
    }
    const result = await collectSelection([1, 2, 3].map(id => ({ id } as Recipe)), true, new AbortController().signal, vi.fn());
    expect(result.saved).toEqual([1, 3]);
    expect(result.text).toContain('#2 不可用');
    expect(net).toHaveBeenLastCalledWith(expect.stringMatching(/\/api\/codex\/imports$/),
      expect.objectContaining({ method: 'POST', body: '{"ids":[1,3]}' }));
    expect(importNaiv4vibeFiles).not.toHaveBeenCalled();
  });

  it('停止保留完成项，Vibe 后置失败和网页同步失败都不重复建画风', async () => {
    session.value = 'test';
    const stop = new AbortController();
    const style = { id: 'codex_style_8', name: '墨色', prefixTags: 'ink', negativeTags: '', updatedAt: '' };
    vi.mocked(inspectStylePresetsBackupFile).mockResolvedValue({ presets: [style], coverFiles: new Map() });
    vi.mocked(commitSelectiveStylePresetsImport).mockResolvedValue({ added: 1, overwritten: 0, skipped: 0, coverCount: 0,
      idRemap: new Map([[style.id, 'local_copy']]) });
    vi.mocked(importNaiv4vibeFiles).mockRejectedValue(new Error('空间不足'));
    const net = vi.fn().mockResolvedValueOnce(new Response('zip')).mockResolvedValueOnce(
      Response.json({ identifier: 'novelai-vibe-transfer', image: 'dGVzdA==' })).mockResolvedValueOnce(new Response('', { status: 503 }));
    vi.stubGlobal('fetch', net);
    const result = await collectSelection([{ id: 8, vibeBundleUrl: '/vibe' }, { id: 9 }] as Recipe[], true, stop.signal, () => stop.abort());
    expect(result.saved).toEqual([8]);
    expect(result.text).toContain('Vibe 保存失败');
    expect(result.text).toContain('网页记录未同步');
    expect(commitSelectiveStylePresetsImport).toHaveBeenCalledTimes(1);
    expect(net).toHaveBeenCalledTimes(3);
  });

  it('回传仅包含编辑过的画风和采样配置', () => {
    expect(remixBody({ id: 'local', name: '墨色', prefixTags: 'ink', negativeTags: 'blur', updatedAt: '',
      previewPath: '/user/files/private.webp', catalogRef: 'codex:8', tags: ['个人收藏'],
      boundRecipe: { steps: 25, cfgScale: 5, sampler: 'test', vibeIds: ['local-ref'] },
    })).toEqual({ title: '墨色', prefixTags: 'ink', negativeTags: 'blur', suffixTags: '', steps: 25, cfgScale: 5, sampler: 'test' });
  });

  it('保留来源，Vibe 指向实际副本，不覆盖原画风', async () => {
    const input = { id: 'codex_style_8', name: '墨色', prefixTags: 'ink', negativeTags: '', updatedAt: '' };
    vi.mocked(inspectStylePresetsBackupFile).mockResolvedValue({ presets: [input], coverFiles: new Map() });
    vi.mocked(commitSelectiveStylePresetsImport).mockResolvedValue({ added: 1, overwritten: 0, skipped: 0, coverCount: 0,
      idRemap: new Map([[input.id, 'local_copy']]) });
    vi.mocked(importNaiv4vibeFiles).mockResolvedValue({ imported: 1, skippedDuplicates: 0, autoBound: 1, extractedStyles: 0 });
    vi.stubGlobal('fetch', vi.fn().mockResolvedValueOnce(new Response('zip')).mockResolvedValueOnce(
      Response.json({ identifier: 'novelai-vibe-transfer', image: 'dGVzdA==' })));
    try {
      await collect({ id: 8 } as Recipe, true);
      expect(commitSelectiveStylePresetsImport).toHaveBeenCalledWith([expect.objectContaining({ catalogRef: 'codex:8' })],
        expect.any(Map), { mode: 'merge', dupStrategy: 'copy' });
      expect(importNaiv4vibeFiles).toHaveBeenCalledWith(expect.any(Array), expect.any(Function), 'local_copy');
    } finally { vi.unstubAllGlobals(); }
  });
});
