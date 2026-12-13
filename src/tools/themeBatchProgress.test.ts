import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { batchJournal } from './themeBatchProgress';
import type { ThumbnailProgress } from './themePreviewThumb';

const items=Array.from({length:150},(_,i)=>({name:'private-'+i}));
const ids=items.map((_,i)=>'id-'+i);
const p:ThumbnailProgress={total:150,done:24,generated:10,partial:1,skipped:12,failed:1,synced:11,hdSaved:10,
  problems:[{index:2,name:'private-2',reason:'https://external.test'},{index:23,name:'private-23',reason:'503'}]};

describe('preview batch checkpoint',()=>{
  const data=new Map<string,string>();
  beforeEach(()=>{
    data.clear();
    vi.stubGlobal('localStorage',{getItem:data.get.bind(data),setItem:data.set.bind(data),removeItem:data.delete.bind(data)});
  });
  afterEach(()=>vi.unstubAllGlobals());
  it('restores only the same ordered revision list, owner and scope, without names or URLs',()=>{
    batchJournal('a',false,ids).save(p);
    expect([...data.values()].join()).not.toMatch(/private|external/);
    expect(batchJournal('a',false,ids).restore(items)?.progress).toMatchObject({
      total:150,done:24,hdSaved:10,problems:[{index:2,name:'private-2'},{index:23,name:'private-23'}]});
    expect(batchJournal('b',false,ids).restore(items)).toBeUndefined();
    expect(batchJournal('a',true,ids).restore(items)).toBeUndefined();
    expect(batchJournal('a',false,[...ids].reverse()).restore(items)).toBeUndefined();
    expect(batchJournal('a',false,['new',...ids.slice(1)]).restore(items)).toBeUndefined();
  });
  it('preserves the original subset during a partial retry, then removes the completed checkpoint',()=>{
    const j=batchJournal('a',true,ids);
    const progress={total:2,done:1,generated:0,partial:1,skipped:0,failed:0,problems:[{index:0,name:'private-98',reason:'503'}]};
    j.save(progress,[98,72]);
    expect(j.restore(items)).toMatchObject({retry:[98,72],progress:{done:1,problems:[{index:0,name:'private-98'}]}});
    j.save({...progress,done:2,generated:1},[98,72]);
    expect(j.restore(items)).toBeUndefined();
    expect(data.size).toBe(0);
  });
  it('ignores invalid counters, out-of-bounds indices and unavailable storage',()=>{
    const j=batchJournal('a',false,ids);
    j.save({...p,done:25});
    expect(j.restore(items)).toBeUndefined();
    j.save(p,[999]);
    expect(j.restore(items)).toBeUndefined();
    j.save({...p,problems:[{index:24,name:'oops',reason:''}]});
    expect(j.restore(items)).toBeUndefined();
    vi.stubGlobal('localStorage',undefined);
    expect(()=>j.save(p)).not.toThrow();
    expect(j.restore(items)).toBeUndefined();
  });
});
