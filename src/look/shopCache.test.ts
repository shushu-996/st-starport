import {afterEach,expect,it,vi} from 'vitest';
const entry={id:'demo',name:'芙芙的手账',requiresThreeColumns:true,previews:[],variants:[
 {variant:'清晰版',file:'demo/full.stheme',bytes:80,installed:100,sha256:'a'.repeat(64),cssSha256:'b'.repeat(64)}
]};
afterEach(()=>{vi.unstubAllGlobals();vi.resetModules()});
it('shows the last valid public catalogue across reloads and coalesces concurrent reads',async()=>{
 const data=new Map<string,string>();
 vi.stubGlobal('localStorage',{getItem:(key:string)=>data.get(key),setItem:(k:string,v:string)=>data.set(k,v)});
 const fetch=vi.fn().mockResolvedValueOnce(Response.json([entry])).mockResolvedValueOnce(Response.json([{}])).mockRejectedValue(Error());
 vi.stubGlobal('fetch',fetch);
 const shop=await import('./themePackages');
 expect(shop.cachedShop()).toEqual([]);
 await Promise.all([shop.getShop(),shop.getShop()]);
 expect(fetch).toHaveBeenCalledTimes(2);
 vi.resetModules();
 const next=await import('./themePackages');
 expect(next.cachedShop()).toEqual([entry]);
 await expect(next.getShop()).rejects.toThrow();
 await expect(next.getShop()).rejects.toThrow();
 expect(next.cachedShop()).toEqual([entry]);
 expect(data.size).toBe(1);
});
it('ignores corrupt storage and keeps a working session cache after quota errors',async()=>{
 vi.stubGlobal('localStorage',{getItem:()=>'{',setItem:()=>{throw Error('quota')}});
 vi.stubGlobal('fetch',vi.fn().mockResolvedValueOnce(Response.json([entry])).mockResolvedValueOnce(Response.json([])).mockImplementation(()=>Promise.resolve(Response.json([]))));
 const shop=await import('./themePackages');
 expect(shop.cachedShop()).toEqual([]);
 await shop.getShop();
 expect(shop.cachedShop()).toEqual([entry]);
 await shop.getShop();
 expect(shop.cachedShop()).toEqual([]);
});
it('prefers live revisions, keeps one listing and uses the bundled source offline',async()=>{
 const shop=await import('./themePackages');
 const make=(version:string)=>({...entry,previews:['demo/a.webp'],variants:[{...entry.variants[0],version}]});
 const local=make('0.1.9'),live=make('0.1.10'),other={...entry,id:'other'};
 shop.testPapers.push(local);
 expect(shop.shopListings([other,live])).toEqual([live,other]);
 expect(shop.shopListings([live])[0]).toBe(live);
 const same=make('0.1.9');
 expect(shop.shopListings([same])[0]).toBe(same);
 expect(shop.shopListings([make('0.1.8')])[0]).toBe(local);
 expect(shop.shopListings([])[0]).toBe(local);
 expect(shop.shopListings([live,other],true)).toEqual([local,other]);
 expect(shop.previewUrl('demo/a.webp',false,live)).toBe(shop.base+'demo/a.webp');
 expect(shop.previewUrl('demo/a.webp',true,local)).toContain('/test-themes/demo/a.webp');
});

const revision=(version:string)=>({...entry,variants:[{...entry.variants[0],version}]});
it('checks both catalogues and keeps the newer revision regardless of response order',async()=>{
 const shop=await import('./themePackages');
 for(const ahead of [shop.base,shop.mirror]){
  vi.stubGlobal('fetch',async(url:string)=>Response.json([revision(url.startsWith(ahead)?'1.10':'1.9')]));
  expect((await shop.getShop())[0].variants[0].version).toBe('1.10');
 }
});
it('rechecks the repository on manual refresh and when the raw host is unavailable',async()=>{
 const shop=await import('./themePackages');
 const fetch=vi.fn(async(url:string)=>Response.json([revision(url.includes('api.github.com')?'1.11':'1.9')]));
 vi.stubGlobal('fetch',fetch);
 await shop.getShop();
 expect((await shop.getShop(true))[0].variants[0].version).toBe('1.11');
 fetch.mockRejectedValueOnce(Error('timeout'));
 expect((await shop.getShop())[0].variants[0].version).toBe('1.11');
});
it('does not replace a newer cache with stale responses or authorize a cached package',async()=>{
 const shop=await import('./themePackages');
 vi.stubGlobal('fetch',async()=>Response.json([revision('1.11')]));
 await shop.getShop();
 vi.stubGlobal('fetch',async()=>Response.json([revision('1.9')]));
 await expect(shop.getShop()).rejects.toThrow('目录尚未同步');
 expect(shop.cachedShop()[0].variants[0].version).toBe('1.11');
});
