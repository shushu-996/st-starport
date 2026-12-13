import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { batchItemId, generateThemeThumbnails, type ThumbnailProgress } from './themePreviewThumb';

const io=vi.hoisted(()=>({read:vi.fn(),save:vi.fn(),render:vi.fn()}));
vi.mock('../st/st',()=>({ctx:()=>({accountsEnabled:false})}));
vi.mock('./sources',()=>({sourceFor:(_:string,name:string)=>name==='cover'?{preview:'manual.png'}:{}}));
vi.mock('./studio/themeStudio',()=>({themeModsMap:{peek:()=>({})}}));
vi.mock('./themeThumbFiles',()=>({readThumbFile:io.read, saveThumbFile:io.save}));
vi.mock('../ui/pages/nativePreview/raster',()=>({rasterizePreview:io.render}));

const image=new Blob(['pixel'],{type:'image/webp'});
const items=Array.from({length:150},(_,i)=>({name:i===0?'cover':'theme-'+i,custom_css:'body{color:red}'}));
describe('preview batches with only Tavern storage',()=>{
  beforeEach(()=>{
    vi.stubGlobal('window',{});
    vi.stubGlobal('location',{origin:'https://example.test'});
    vi.stubGlobal('indexedDB',undefined);
    io.render.mockReset().mockResolvedValue({image});
    io.read.mockReset().mockResolvedValue(undefined);
    io.save.mockReset().mockResolvedValue(true);
  });
  afterEach(()=>vi.unstubAllGlobals());
  it('skips complete, partial and manual thumbnails without HD; only explicit retry redraws partial',async()=>{
    io.read.mockImplementation(async(_s,_source,name)=>name==='theme-9'?undefined:{image,partial:name==='theme-4'});
    const seen:ThumbnailProgress[]=[];
    await generateThemeThumbnails(items,()=>undefined,new AbortController().signal,p=>seen.push(p),[]);
    expect(seen.at(-1)).toMatchObject({done:150,generated:1,skipped:149,failed:0,problems:[{index:4}]});
    expect(io.read).toHaveBeenCalledTimes(149);
    expect(io.render).toHaveBeenCalledTimes(1);
    expect(io.render.mock.calls[0][0].name).toBe('theme-9');
    await generateThemeThumbnails(items.slice(0,6),()=>undefined,new AbortController().signal,()=>{},[],{retry:true});
    expect(io.render).toHaveBeenCalledTimes(2);
    expect(io.render.mock.calls[1][0].name).toBe('theme-4');
    expect(io.save).toHaveBeenCalledTimes(2);
  });
  it('continues at the first unfinished item and keeps the original totals',async()=>{
    const stop=new AbortController(), seen:ThumbnailProgress[]=[];
    await generateThemeThumbnails(items,()=>undefined,stop.signal,p=>{seen.push(p);if(p.done===24)stop.abort();},[]);
    const resume=seen.at(-1);
    expect(resume).toMatchObject({done:24,generated:23,skipped:1});
    io.render.mockClear();
    await generateThemeThumbnails(items,()=>undefined,new AbortController().signal,p=>seen.push(p),[],{resume});
    expect(io.render).toHaveBeenCalledTimes(126);
    expect(io.render.mock.calls[0][0].name).toBe('theme-24');
    expect(seen.at(-1)).toMatchObject({done:150,generated:149,skipped:1});
  });
  it('never overwrites an unverified remote or claims a local save when both stores are unavailable',async()=>{
    io.read.mockResolvedValue(null);
    const seen:ThumbnailProgress[]=[];
    await generateThemeThumbnails([items[1]],()=>undefined,new AbortController().signal,p=>seen.push(p),[]);
    expect(io.save).not.toHaveBeenCalled();
    expect(seen.at(-1)).toMatchObject({done:1,generated:0,failed:1});
    expect(seen.at(-1)?.localOnly).toBeUndefined();
  });
  it('invalidates the checkpoint on a same-length CSS or source change',()=>{
    const item=items[1];
    expect(batchItemId(item)).not.toContain(item.name);
    expect(batchItemId(item)).not.toBe(batchItemId({...item,custom_css:'body{color:tan}'}));
    expect(batchItemId(item)).not.toBe(batchItemId({...item,source:'other'}));
  });
});
