import { describe, expect, it, vi } from 'vitest';
import { BookTitles, detailIndex, createMatcher, mergeScores, timeSlice, entryHits, rankHits, readBooks, rowKey, type Hit } from './drawerSearch';
import { closeSheet, openStarPortPreset, openStarPortWorldbook, requestedPreset, requestedWorldBook, requestedDrawerRow } from '../ui/views';

describe('侧栏统一搜索', () => {
  it('标题精确 > 前缀 > 子串 > 备注；功能仅在没有对象时出现', () => {
    const items: Hit[] = [
      { kind: 'feature', id: 'a', title: '去京腔' },
      { kind: 'chat', id: 'b', title: '测试', alias: '备注：去京腔' },
      { kind: 'scripts', id: 'c', title: '对白去京腔助手' },
      { kind: 'regex', id: 'd', title: '去京腔与儿化音' },
      { kind: 'prompt', id: 'e', title: '去京腔' },
    ];
    expect(rankHits(items, '去 京腔').map(h => h.id)).toEqual(['e','d','c','b']);
    expect(rankHits(items.slice(0,1), '去京腔')).toHaveLength(1);
    expect(rankHits(items, ' ')).toEqual([]);
  });

  it('正文只在明确请求时读取；不查聊天历史、脚本代码和正则正文', () => {
    const body = vi.fn(() => '本文是正文');
    const list = (['entry','prompt','chat','scripts','regex'] as const).map(kind => ({ kind, id: '1', title: '测试', body }));
    expect(rankHits(list, '正文')).toEqual([]);
    expect(body).not.toHaveBeenCalled();
    expect(rankHits(list, '正文', true).map(h => h.kind)).toEqual(['entry','prompt']);
    expect(body).toHaveBeenCalledTimes(2);
  });

  it('保留条目真实标识、书名和 UID 0，忽略纯占位提示词', () => {
    expect(entryHits('prompt','清润',[{ identifier:'custom',name:'白描' }, { identifier:'foo',marker:true }])).toMatchObject([{id:'custom',parent:'清润'}]);
    expect(entryHits('entry','海风',{0:{comment:'北岛'}})).toMatchObject([{id:'0',parent:'海风',title:'北岛'}]);
  });

  it('同名同 ID 的脚本不跨域定位', () => {
    const item = { tab:'scripts', scope:'preset', owner:'海风', id:'a' } as const;
    expect(rowKey(item)).not.toBe(rowKey({...item, scope:'card'}));
    expect(rowKey(item)).not.toBe(rowKey({...item, owner:'北岛'}));
  });

  it('世界书按两路加载，坏书不会阻断结果', async () => {
    let inFlight = 0, peak = 0, missing = 0;
    const loaded: Hit[] = [];
    await readBooks(['a','b','c','d'], async name => {
      peak = Math.max(peak, ++inFlight); await Promise.resolve(); --inFlight;
      if (name === 'c') throw new Error('unavailable');
      return { entries: { 1: {comment:name} } };
    }, () => true, (hits, lost) => { loaded.push(...hits); missing += lost; });
    expect(peak).toBe(2);
    expect(missing).toBe(1);
    expect(loaded.map(h=>h.title)).toEqual(['a','b','d']);
  });

  it('关闭抽屉后停止派发且丢弃迟到结果', async () => {
    let active = true;
    const publish = vi.fn(), read = vi.fn(async () => { active = false; return {}; });
    await readBooks(['a','b','c'],read,()=>active,publish);
    expect(read).toHaveBeenCalledTimes(1); expect(publish).not.toHaveBeenCalled();
  });

  it('预设与书的精确条目路由互斥，离开时撤销定位', () => {
    openStarPortPreset('清润', {asSheet:true, entryId:'custom'});
    expect(requestedPreset.value).toEqual({name:'清润', tab:'manage', entryId:'custom'});
    openStarPortWorldbook('海风', {asSheet:true, entryId:'0'});
    expect(requestedPreset.value).toBeNull();
    expect(requestedWorldBook.value).toEqual({name:'海风', tab:'manage',entryId:'0'});
    requestedDrawerRow.value = {tab:'regex',scope:'global',id:'a',owner:'',label:'全局'};
    closeSheet(); expect(requestedDrawerRow.value).toBeNull(); expect(requestedWorldBook.value).toBeNull();
  });

  it('分批加入标题仍保留原排序、归一化与功能兜底逻辑', () => {
    const main = createMatcher('京腔'), secondary = createMatcher('京腔');
    main.add({ kind: 'feature', title: '京腔', id: 'f' });
    expect(mergeScores(main.scores)[0].kind).toBe('feature');
    main.add({ kind: 'chat', title: '聊天', alias: '京腔', id: 'chat' });
    secondary.add({ kind: 'entry', id: 'e', title: '去京腔' });
    secondary.add({ kind: 'prompt', id: 'p', title: '京·腔' });
    expect(mergeScores(main.scores, secondary.scores).map(x => x.id)).toEqual(['p', 'e', 'chat']);
  });

  it('跨次搜索复用书名下的轻量条目，改动只重读一本，正文按需读取且不在缓存驻留', async () => {
    const titles = new BookTitles();
    const body = vi.fn(() => '含一个测试关键词');
    const loader = vi.fn(async (name: string) => ({ entries: { 0: { comment: name, get content() { return body(); } } } }));
    const search = async (query: string, bodies = false) => {
      const matcher = createMatcher(query, bodies);
      await readBooks(['诗', '海'], loader, () => true, () => {}, { titles, bodies, match: matcher.add });
      return mergeScores(matcher.scores);
    };
    expect(await search('诗')).toMatchObject([{ id: '0', parent: '诗' }]);
    expect(await search('海')).toMatchObject([{ parent: '海' }]);
    expect(loader).toHaveBeenCalledTimes(2);
    expect(body).not.toHaveBeenCalled();
    expect(titles.get('海')?.[0]).not.toHaveProperty('body');
    titles.invalidate('海');
    await search('诗');
    expect(loader).toHaveBeenCalledTimes(3);
    expect(loader).toHaveBeenLastCalledWith('海');
    expect(await search('关键词', true)).toHaveLength(2);
    expect(body).toHaveBeenCalledTimes(2);
    expect(titles.get('海')?.[0]).not.toHaveProperty('body');
    expect(await search('关键词')).toHaveLength(0);
    expect(loader).toHaveBeenCalledTimes(5);
    titles.prune(new Set(['海']));
    expect(titles.get('诗')).toBeUndefined();
    expect(titles.get('海')).toHaveLength(1);
  });

  it('在中途取消时不会缓存半本书，坏书与迟到结果也不会污染缓存', async () => {
    const titles = new BookTitles();
    let active = true;
    const publish = vi.fn();
    const read = async () => ({ entries: { 0: { comment: '第一条' }, 1: { comment: '第二条' } } });
    await readBooks(['第一本'], read, () => active, publish, {
      titles, bodies: false, match: () => { active = false; },
    });
    expect(titles.get('第一本')).toBeUndefined();
    expect(publish).not.toHaveBeenCalled();
    await readBooks(['坏书'], async () => undefined, () => true, publish,
      { titles, bodies: false, match: vi.fn() });
    expect(titles.get('坏书')).toBeUndefined();
    expect(publish).toHaveBeenCalledWith([], 1);
  });

  it('缓存热读同样需要让出浏览器主线程，两个并发任务共用一次让步', async () => {
    vi.useFakeTimers();
    try {
      const pause = timeSlice(5);
      expect(pause()).toBeUndefined();
      vi.advanceTimersByTime(6);
      const first = pause();
      expect(first).toBeInstanceOf(Promise);
      expect(pause()).toBe(first);
      await vi.runAllTimersAsync();
      await first;
      expect(pause()).toBeUndefined();
    } finally { vi.useRealTimers(); }
  });
});

describe('侧栏条目索引', () => {
  const word = (query: string, bodies = false) => ({ query, bodies });
  const row = (title: string): Hit => ({ kind: 'prompt', id: 'p', title, parent: '示例' });

  it('首批就显示；中途换词沿用已读部分且旧查询不能覆写新结果', async () => {
    vi.useFakeTimers();
    let clock = 0;
    const now = vi.spyOn(performance, 'now').mockImplementation(() => clock);
    try {
      let scans = 0;
      const publish = vi.fn();
      const first = word('去京味'), second = word('替换');
      const index = detailIndex(function* () {
        scans++;
        clock += 6;
        yield row('去京味');
        clock += 6;
        yield row('替换');
      }, publish);
      index.search(first);
      await vi.advanceTimersToNextTimerAsync();
      expect(publish).toHaveBeenCalledWith(first, expect.objectContaining({ pending: true }));
      const checkpoint = publish.mock.calls.length;
      index.search(second);
      await vi.runAllTimersAsync();
      expect(scans).toBe(1);
      expect(publish.mock.calls.slice(checkpoint).every(([task]) => task === second)).toBe(true);
      expect(publish.mock.lastCall?.[1]).toMatchObject({ pending: false, failed: false });
      expect(mergeScores(publish.mock.lastCall?.[1].scores)).toEqual([row('替换')]);
      index.stop();
    } finally { now.mockRestore(); vi.useRealTimers(); }
  });

  it('刷新风暴不打断初建、不清空命中，也不会漏掉同一对象改名和删除', async () => {
    vi.useFakeTimers();
    try {
      const record = { name: '去京味' };
      let scans = 0;
      const publish = vi.fn();
      const index = detailIndex(function* () {
        scans++;
        if (scans === 1) index.invalidate();
        if (record.name) yield row(record.name);
      }, publish);
      index.search(word('去京味'));
      await vi.advanceTimersByTimeAsync(1);
      expect(scans).toBe(1);
      expect(publish.mock.lastCall?.[1].pending).toBe(false);
      record.name += ' · 修改';
      for (let i = 0; i < 12; i++) {
        index.invalidate();
        await vi.advanceTimersByTimeAsync(250);
      }
      expect(scans).toBe(2);
      expect(publish.mock.calls.every(([, result]) => !result.pending && mergeScores(result.scores).length === 1)).toBe(true);
      expect(mergeScores(publish.mock.lastCall?.[1].scores)).toEqual([row(record.name)]);
      record.name = '';
      index.invalidate();
      await vi.advanceTimersByTimeAsync(351);
      expect(mergeScores(publish.mock.lastCall?.[1].scores)).toEqual([]);
      index.stop();
    } finally { vi.useRealTimers(); }
  });

  it('普通匹配不取正文；单项异常保留其他命中，结束等待；关闭后不再重建', async () => {
    vi.useFakeTimers();
    try {
      const broken = vi.fn(() => { throw new Error('broken'); });
      const publish = vi.fn();
      const source = vi.fn(function* () {
        yield { ...row('其他'), body: broken };
        yield row('去京味');
      });
      const index = detailIndex(source, publish);
      index.search(word('去京味'));
      await vi.runAllTimersAsync();
      expect(broken).not.toHaveBeenCalled();
      index.search(word('去京味', true));
      expect(broken).toHaveBeenCalledTimes(1);
      expect(publish.mock.lastCall?.[1]).toMatchObject({ failed: true, pending: false });
      expect(mergeScores(publish.mock.lastCall?.[1].scores)).toEqual([row('去京味')]);
      index.invalidate();
      index.stop();
      await vi.runAllTimersAsync();
      expect(source).toHaveBeenCalledTimes(1);
    } finally { vi.useRealTimers(); }
  });
});
