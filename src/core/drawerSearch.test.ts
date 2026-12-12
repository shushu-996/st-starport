import { describe, expect, it, vi } from 'vitest';
import { entryHits, rankHits, readBooks, rowKey, type Hit } from './drawerSearch';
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
});
