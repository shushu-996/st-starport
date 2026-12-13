import { describe,it,expect,vi,afterEach } from 'vitest';
import { fontCandidates, loadPreviewAssets, previewAssetHosts, staticAssetUrl, staticImage, validWoff2 } from './assets';

const sheet='https://font.example.org/font/result.css';
const image='https://cdn.example.org/a.png';
const input='@import url("'+sheet+'"); :root{--photo:url("'+image+'")}';
const png=Uint8Array.from(atob('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+/aE8AAAAASUVORK5CYII='),x=>x.charCodeAt(0));
const face='@font-face{font-family:"My Font";src:local("My Font"),url("./abc.woff2")format("woff2");unicode-range:U+4E00-9FFF;}';
function response(data:Uint8Array,type:string) {
  const r=new Response(Uint8Array.from(data),{headers:{'Content-Type':type}});
  return Object.defineProperty(r,'type',{value:'cors'});
}
afterEach(()=>vi.unstubAllGlobals());
describe('on-click preview assets',()=>{
  it('lists bounded, deduplicated hosts without making any requests',()=>{
    const request=vi.fn(); vi.stubGlobal('fetch',request);
    expect(previewAssetHosts(input+input+'a{background:url(https://third.example.org/i.jpg)}b{background:url(https://fourth.example.org/i.jpg)}')).toEqual(['font.example.org','cdn.example.org','third.example.org']);
    expect(request).not.toHaveBeenCalled();
  });
  it('does not admit private, same-host, non-HTTPS or parameterized addresses',()=>{
    vi.stubGlobal('location',{hostname:'host.example.org'});
    for(const host of ['127.0.0.1','[::1]','local','a.local','a.localhost','a.home.arpa','x.internal','host.example.org','cdn.example.org:8443','a@cdn.example.org']) {
      expect(staticAssetUrl('https://'+host+'/a.png')).toBeUndefined();
    }
    for(const value of ['http://cdn.example.org/a.png',image+'?q=1',image+'#a',image+'/../b.png','/a.png']) expect(staticAssetUrl(value)).toBeUndefined();
  });
  it('imports only same-directory subsets for static sample text',()=>{
    const extra=face.replace('./abc','../secret')+face.replace('./abc','https://other.example.org/face')+face.replace('4E00-9FFF','370-3FF').replace('abc','greek');
    expect(fontCandidates(face+extra,sheet).map(v=>v.url)).toEqual(['https://font.example.org/font/abc.woff2']);
    expect(validWoff2(png)).toBe(false);
    expect(staticImage(png,'image/png')).toBe(true);
    const huge=png.slice();huge[16]=10;
    expect(staticImage(huge,'image/png')).toBe(false);
    expect(staticImage(new TextEncoder().encode('<svg/>'),'image/png')).toBe(false);
  });
  it('rebuilds data-only output and never injects third-party styles or redirects',async()=>{
    const css=face+'body{color:red}@import url("https://fourth.example.org/font.css");';
    const request=vi.fn(async(url:string, _init:RequestInit)=>url===sheet ? response(new TextEncoder().encode(css),'text/css') : response(png,'image/png'));
    vi.stubGlobal('fetch',request);
    const result=await loadPreviewAssets(input,new AbortController().signal);
    expect(result.loaded).toBe(1);
    expect(result).toMatchObject({missingFont:true,missingImage:false,imageCount:1});
    expect(result.css).toContain('var(--stn-preview-img-0)');
    expect(result.fonts).toContain('data:image/png;base64,');
    expect(result.fonts+result.css).not.toMatch(/https:|@import|body\{/);
    expect(request).toHaveBeenCalledTimes(3);
    for(const [,init] of request.mock.calls) expect(init).toMatchObject({mode:'cors',credentials:'omit',referrerPolicy:'no-referrer',redirect:'error'});
  });
  it('honors displayed hosts, cancellation and a declined CORS response',async()=>{
    const request=vi.fn(async()=>{throw new TypeError('blocked')});
    vi.stubGlobal('fetch',request);
    const c=new AbortController();
    expect((await loadPreviewAssets(input,c.signal,['cdn.example.org'])).loaded).toBe(0);
    expect(request).toHaveBeenCalledTimes(1);
    c.abort();
    await loadPreviewAssets(input,c.signal);
    expect(request).toHaveBeenCalledTimes(1);
  });
});

describe('multi-sheet art in single-theme preview',()=>{
  it('keeps denied paths out of the shared sheet and never retries a rejected body',async()=>{
    const wrong=image.replace('a.png','wrong.png');
    const source=input+'.x{background:url('+wrong+')}';
    vi.stubGlobal('fetch',async (url:string)=>{
      if (url===image) throw new TypeError('no cors');
      return response(png,'text/plain');
    });
    const r=await loadPreviewAssets(source,new AbortController().signal,previewAssetHosts(source));
    expect(r.displayImages).toEqual([{url:image,slot:0}]);
    expect(r.css+r.fonts).not.toContain('https:');
    expect(r.css).toContain('var(--stn-preview-img-0,none)');
    expect(r.imageCount).toBe(0);
    expect((await loadPreviewAssets(source,new AbortController().signal,[])).displayImages).toEqual([]);
  });
  it('discloses the Google static host and restricts query sheets and subsets',()=>{
    const family='https://fonts.googleapis.com/css2?family=Example+Script&display=swap';
    const u='https://fonts.gstatic.com/s/example/v42/Sample-01.woff2';
    const google=face.replace('./abc.woff2',u);
    expect(previewAssetHosts('@import "'+family+'";'+input)).toEqual(['fonts.googleapis.com','font.example.org','cdn.example.org','fonts.gstatic.com']);
    expect(fontCandidates(google,family)[0].url).toBe(u);
    expect(fontCandidates(google,family+'&text=hello')).toEqual([]);
    expect(fontCandidates(google.replace('fonts.gstatic.com','untrusted.example.org'),family)).toEqual([]);
  });
  it('supports up to four independently checked stylesheets',async()=>{
    const req=vi.fn(async()=>response(png,'text/plain'));
    vi.stubGlobal('fetch',req);
    const css=Array.from({length:5},(_,n)=>'@import "'+sheet.replace('result',String(n))+'";').join('');
    const r=await loadPreviewAssets(css,new AbortController().signal);
    expect(req).toHaveBeenCalledTimes(4);
    expect(r.missingFont).toBe(true);
    expect(r.skipped).toBe(5);
  });
});

it('accepts static 2–3 MiB headers without dropping the size ceiling',async()=>{
  // Synthetically extend the existing test image with a padding chunk before IEND.
  const padded=(length:number)=>{
    const data=new Uint8Array(length);
    const at=png.length-12;
    data.set(png.slice(0,at));
    const v=new DataView(data.buffer);
    v.setUint32(at,length-png.length-12);
    v.setUint32(at+4,0x6e704144);
    data.set(png.slice(at),length-12);
    return data;
  };
  const fetch=vi.fn(async(url:string)=>response(padded(url===image?2410000:3200000),'image/png'));
  vi.stubGlobal('fetch',fetch);
  const r=await loadPreviewAssets('a{background:url('+image+')}b{background:url('+image.replace('a.png','b.png')+')}',new AbortController().signal);
  expect(r.imageCount).toBe(1);
  expect(r.missingImage).toBe(true);
  expect(r.displayImages).toEqual([]);
  expect(r.css).toContain('var(--stn-preview-img-0)');
});

describe('mixed photo and font queues',()=>{
  afterEach(()=>vi.useRealTimers());
  const cards=Array.from({length:6},(_,i)=>image.replace('a.png',i+'.jpg'));
  const css=cards.map((url,i)=>'--相片'+i+':url('+url+');').join('');
  const sticker='https://sticker.example.org/other.png';
  const waiting=(init:RequestInit)=>new Promise<Response>((_,reject)=>
    init.signal?.addEventListener('abort',()=>reject(new DOMException('timeout','AbortError')),{once:true}));
  it('starts different galleries before slow font subsets monopolize the queue',async()=>{
    vi.useFakeTimers();
    const request=vi.fn(async(url:string,init:RequestInit)=>url.endsWith('.css') ? waiting(init):response(png,'image/png'));
    vi.stubGlobal('fetch',request);
    const imports=Array.from({length:4},(_,i)=>'@import "'+sheet.replace('result',String(i))+'";').join('');
    const pending=loadPreviewAssets(imports+':root{'+css+'--sticker:url('+sticker+');}',new AbortController().signal);
    expect(request.mock.calls.slice(0,2).map(([url])=>url)).toEqual([cards[0],sticker]);
    await vi.advanceTimersByTimeAsync(10001);
    const result=await pending;
    expect(result.imageCount).toBe(7);
    expect(result.missingFont).toBe(true);
    expect(result.css).toContain('--相片0:var(--stn-preview-img-0)');
  });
  it('retains only authorized timed-out and still queued images for the isolated viewer',async()=>{
    vi.useFakeTimers();
    vi.stubGlobal('fetch',async(_url:string,init:RequestInit)=>waiting(init));
    const src=':root{'+css+'--extra:url('+sticker+');}';
    const pending=loadPreviewAssets(src,new AbortController().signal,['cdn.example.org']);
    await vi.advanceTimersByTimeAsync(10001);
    const result=await pending;
    expect(result.displayImages.map(r=>r.url).sort()).toEqual(cards);
    expect(result.css+result.fonts).not.toContain('https:');
    expect(result.imageCount).toBe(0);
    const controller=new AbortController();
    const stopped=loadPreviewAssets(src,controller.signal);
    controller.abort();
    expect((await stopped).displayImages).toEqual([]);
  });
  it('retries transient gateway failures once, not forbidden or rate-limited responses',async()=>{
    vi.useFakeTimers();
    const seen=new Map<string,number>();
    const request=vi.fn(async(url:string)=>{
      const n=seen.get(url)||0;
      seen.set(url,n+1);
      if (url===cards[0] && n===1) return response(png,'image/png');
      const status=[503,503,403,429,404,502][cards.indexOf(url)];
      const reply=new Response(null,{status});
      if (url===cards[5]) reply.headers.set('retry-after','10');
      return Object.defineProperty(reply,'type',{value:'cors'});
    });
    vi.stubGlobal('fetch',request);
    const pending=loadPreviewAssets(':root{'+css+'}',new AbortController().signal);
    await vi.advanceTimersByTimeAsync(1000);
    const result=await pending;
    expect(cards.map(url=>seen.get(url))).toEqual([2,2,1,1,1,1]);
    expect(result.imageCount).toBe(1);
    expect(result.displayImages).toEqual([]);
  });
});

describe('static vector masks',()=>{
  const icon=image.replace('a.png','icon.svg');
  const mask=':root{--icon:url('+icon+')}';
  it('never exposes a rejected SVG to the direct viewer, even when a photo can fall back',async()=>{
    const photo=image.replace('a.png','cover.jpg');
    vi.stubGlobal('fetch',async()=>{throw new TypeError('denied')});
    const r=await loadPreviewAssets(mask+'p{background:url('+photo+')}',new AbortController().signal);
    expect(r.displayImages).toEqual([{url:photo,slot:1}]);
    expect(r.css).toContain('--icon:none');
    expect(r.css+r.fonts).not.toContain('https:');
  });
  it('rejects mismatched, oversized and non-static XML before it reaches a decoder',async()=>{
    const parse=vi.fn();
    vi.stubGlobal('DOMParser',parse);
    for (const [type,body] of [
      ['image/png','<svg viewBox="0 0 10 10"/>'],
      ['image/svg+xml','<svg '+ ' '.repeat(32768)+'/>'],
      ['image/svg+xml','<!DOCTYPE svg><svg viewBox="0 0 10 10"/>'],
    ]) {
      vi.stubGlobal('fetch',async()=>response(new TextEncoder().encode(body),type));
      const r=await loadPreviewAssets(mask,new AbortController().signal);
      expect(r.imageCount).toBe(0);
      expect(r.displayImages).toEqual([]);
    }
    expect(parse).not.toHaveBeenCalled();
  });
  it('admits a larger CJK font sheet while retaining a per-sheet limit',async()=>{
    for (const size of [290000,400000]) {
      const request=vi.fn(async(url:string)=>url===sheet ?
        response(new TextEncoder().encode(face.padEnd(size)),'text/css') : response(png,'image/png'));
      vi.stubGlobal('fetch',request);
      await loadPreviewAssets('@import "'+sheet+'";',new AbortController().signal);
      expect(request).toHaveBeenCalledTimes(size===290000?2:1);
    }
  });
});
