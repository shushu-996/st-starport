import { describe,it,expect,vi,afterEach } from 'vitest';
import { BatchPictures, pngPoster, boundedFrame, validTrueType, fontCandidates, loadPreviewAssets, previewAssetHosts, previewImagePaths, staticAssetUrl, staticImage, validWoff2 } from './assets';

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

describe('known image gallery migration',()=>{
  const old='https://i.mji.rip/2024/03/09/'+'a'.repeat(32)+'.png';
  const current=old.replace('i.mji.rip','i.mij.rip');
  const css='body{background:url("'+old+'")} .mes::after{background-image:url('+current+')}';
  it('discloses, fetches and caches the same canonical path across viewer and batch',async()=>{
    const request=vi.fn(async()=>response(png,'image/png'));
    vi.stubGlobal('fetch',request);
    const hosts=previewAssetHosts(css), batch=new BatchPictures();
    expect(hosts).toEqual(['i.mij.rip']);
    expect(request).not.toHaveBeenCalled();
    for(const mode of ['viewer','thumbnail','draft'] as const) {
      const result=await loadPreviewAssets(css,new AbortController().signal,hosts,mode,batch);
      expect(result).toMatchObject({totalImages:1,loadedImages:1,displayImages:[],skipped:0});
      expect(result.css.match(/var\(--stn-preview-img-0\)/g)).toHaveLength(2);
      expect(result.css+result.fonts).not.toContain('https:');
    }
    expect(request).toHaveBeenCalledTimes(1);
    expect(request).toHaveBeenCalledWith(current,expect.objectContaining({redirect:'error',credentials:'omit',mode:'cors',referrerPolicy:'no-referrer'}));
  });
  it('restricts display-only fallback to the disclosed destination',async()=>{
    const request=vi.fn(async()=>{throw new TypeError('no CORS')});
    vi.stubGlobal('fetch',request);
    const signal=new AbortController().signal;
    expect((await loadPreviewAssets(css,signal,['i.mji.rip'])).displayImages).toEqual([]);
    expect(request).not.toHaveBeenCalled();
    expect((await loadPreviewAssets(css,signal,['i.mij.rip'])).displayImages).toEqual([{url:current,slot:0}]);
  });
  it('leaves unrelated origins, unsupported paths, comments and local addresses untouched',()=>{
    const wrap=(path:string)=>"body{background-image:url( '"+path+"' )}";
    for(const path of [old+'?token=1',old+'#a',old.replace('https:','http:'),old.replace('rip/','rip.example.org/'),
      old.replace('.png','.woff2'),old.replace('2024','custom'),old.replace('a'.repeat(32),'logo')]){
      expect(previewImagePaths(wrap(path))).toBe(wrap(path));
    }
    expect(previewImagePaths('/*'+css+'*/')).toBe('/*'+css+'*/');
    expect(previewImagePaths(wrap(old))).toBe(wrap(current));
    for (const hostname of ['i.mji.rip','i.mij.rip']) {
      vi.stubGlobal('location',{hostname});
      expect(previewImagePaths(wrap(old))).toBe(wrap(old));
    }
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

it('accepts static 3–4 MiB headers without dropping the size ceiling',async()=>{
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
  const fetch=vi.fn(async(url:string)=>response(padded(url===image?3324901:4194305),'image/png'));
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
    expect(result.outage).toBe(true);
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

describe('preview font selection',()=>{
  const google='https://fonts.googleapis.com/css2?family=Sample&display=swap';
  const root='https://fonts.gstatic.com/s/sample/v42/';
  const ttf=(weight:number,style:string)=>'@font-face{font-family:Demo;font-weight:'+weight+';font-style:'+style+';src:url('+root+weight+style+'.ttf)}';
  it('keeps regular and italic independently and restricts TTF to the public Google font pair',()=>{
    const css=ttf(700,'normal')+ttf(400,'italic')+ttf(400,'normal');
    const selected=fontCandidates(css,google);
    expect(selected.map(f=>f.url)).toEqual([root+'400normal.ttf',root+'400italic.ttf']);
    expect(fontCandidates(css,sheet)).toEqual([]);
    expect(fontCandidates(css.replaceAll(root,'./'),sheet)).toEqual([]);
    expect(fontCandidates(css.replaceAll(root,'https://other.example.org/'),google)).toEqual([]);
    expect(validTrueType(png)).toBe(false);
    const truncated=new Uint8Array(76);
    truncated[1]=1; truncated[5]=4;
    expect(validTrueType(truncated)).toBe(false);
  });
  it('ranks the actual first chat line over unused characters',()=>{
    const css=face.replace('4E00-9FFF','591C').replace('abc','night')+face.replace('4E00-9FFF','6A58').replace('abc','orange');
    expect(fontCandidates(css,sheet).map(f=>f.url.split('/').pop())).toEqual(['orange.woff2']);
  });
  it('shares the twelve-part budget even with four competing sheets',async()=>{
    const fetched:string[]=[];
    vi.stubGlobal('fetch',async(url:string)=>{
      if (url.endsWith('.css')) {
        const prefix=url.split('/').pop()![0];
        const css=Array.from({length:6},(_,i)=>face.replace('abc',prefix+'-'+i)).join('');
        return response(new TextEncoder().encode(css),'text/css');
      }
      fetched.push(url.split('/').pop()![0]);
      return response(png,'image/png');
    });
    await loadPreviewAssets(Array.from('abcd',c=>'@import "'+sheet.replace('result',c)+'";').join(''),new AbortController().signal);
    expect(fetched.sort().join('')).toBe('aaabbbcccddd');
  });
});

describe('static frame formats',()=>{
  it('checks the GIF canvas and first image rectangle before decoding',()=>{
    const header=Uint8Array.from(atob('R0lGODlhQAAwAIEAAP8AAAAAAAAAAAAAACH/C05FVFNDQVBFMi4wAwEAAAAh+QQAAQAAACwAAAAAQAAwAAAIWg=='),c=>c.charCodeAt(0));
    expect(boundedFrame(header,'image/gif')).toBe(true);
    header[6]=3;
    expect(boundedFrame(header,'image/gif')).toBe(false);
    expect(boundedFrame(header,'image/webp')).toBe(false);
  });
  it('bounds the WebP canvas, checks the RIFF length, and never passes denied images through',async()=>{
    const data=new Uint8Array(30),v=new DataView(data.buffer);
    v.setUint32(0,0x52494646);v.setUint32(4,22,true);v.setUint32(8,0x57454250);
    v.setUint32(12,0x56503858);v.setUint32(16,10,true);
    expect(boundedFrame(data,'image/webp')).toBe(true);
    data[26]=1;
    expect(boundedFrame(data,'image/webp')).toBe(false);
    expect(boundedFrame(data.slice(0,29),'image/webp')).toBe(false);
    vi.stubGlobal('fetch',async()=>{throw new TypeError('denied')});
    const result=await loadPreviewAssets(['webp','gif'].map(ext=>'a{background:url('+image.replace('png',ext)+')}').join(''),new AbortController().signal);
    expect(result.displayImages).toEqual([]);
    expect(result.skipped).toBe(2);
  });
});

describe('decorated theme compatibility',()=>{
  it('canonicalizes Chinese paths, deduplicates raw and encoded aliases and keeps the origin opt-in',async()=>{
    const path='https://img.example.org/绘本/01-小猫%20🌙.webp';
    const url=new URL(path).href;
    const css=':root{--a:url("'+path+'");--b:url('+url+')}';
    const request=vi.fn(async(_url:string)=>response(png,'image/png'));
    vi.stubGlobal('fetch',request);
    expect(previewAssetHosts(css)).toEqual(['img.example.org']);
    await loadPreviewAssets(css,new AbortController().signal,[]);
    expect(request).not.toHaveBeenCalled();
    await loadPreviewAssets(css,new AbortController().signal,previewAssetHosts(css));
    expect(request.mock.calls.map(([u])=>u)).toEqual([url]);
    const r=await loadPreviewAssets(css.replaceAll('.webp','.png'),new AbortController().signal);
    expect(r.css.match(/var\(--stn-preview-img-0\)/g)).toHaveLength(2);
    expect(r.imageCount).toBe(1);
    for (const bad of ['a%2Fb','%2e%2E','%252f','a%3Fb','a%23b','%00','%5c','%ef%bf','a%0ab','..','a%22b','%C0%AF']) {
      expect(staticAssetUrl('https://img.example.org/'+bad+'/cat.webp')).toBeUndefined();
    }
  });
  it('discloses the fixed Google pair separately from other sheet and gallery hosts',()=>{
    const css='@import "https://fonts.googleapis.com/css2?family=Lora";'+input+
      'b{mask:url(https://icons.example.org/star.svg)}a{background:url(https://extra.example.org/bg.png)}';
    expect(previewAssetHosts(css)).toEqual(['fonts.googleapis.com','font.example.org','cdn.example.org','icons.example.org','fonts.gstatic.com']);
  });
  it('extracts a static PNG from animation chunks without rewriting the source',()=>{
    const chunks=['acTL','fcTL','fdAT'].map(tag=>[0,0,0,0,...new TextEncoder().encode(tag),0,0,0,0]);
    const animated=new Uint8Array([...png.slice(0,33),...chunks.flat(),...png.slice(33)]);
    expect(staticImage(animated,'image/png')).toBe(false);
    expect(pngPoster(animated)).toEqual(png);
    expect(pngPoster(animated.slice(0,-1))).toBeUndefined();
    expect(pngPoster(png)).toBe(png);
  });
  it('lets an interactive cold start finish beyond the batch deadline and still respects close',async()=>{
    vi.useFakeTimers();
    try {
      vi.stubGlobal('fetch',async(_url:string,init:RequestInit)=>{
        await new Promise<void>((resolve,reject)=>{
          const timer=setTimeout(resolve,14000);
          init.signal?.addEventListener('abort',()=>{clearTimeout(timer);reject(new DOMException('closed','AbortError'));});
        });
        return response(png,'image/png');
      });
      const run=(c:AbortController)=>loadPreviewAssets('a{background:url('+image+')}',c.signal,['cdn.example.org'],'viewer');
      const c=new AbortController(), pending=run(c);
      await vi.advanceTimersByTimeAsync(14010);
      expect((await pending).imageCount).toBe(1);
      const stopped=run(c);c.abort();
      expect(await stopped).toMatchObject({imageCount:0,displayImages:[]});
    } finally {vi.useRealTimers();}
  });
});

it('plans standalone font faces and quoted artwork without splitting the filename',()=>{
  const source='@font-face{font-family:"示例";src:url("https://cdn.example.org/demo.ttf")} .mes{background:url("https://img.example.org/猫 (1).webp")}';
  expect(previewAssetHosts(source)).toEqual(['cdn.example.org','img.example.org']);
});

it('shares only successful images within an authorized batch',async()=>{
  const request=vi.fn(async()=>response(png,'image/png')).mockRejectedValueOnce(new TypeError('offline'));
  vi.stubGlobal('fetch',request);
  const run=(batch:BatchPictures,hosts=['cdn.example.org'])=>loadPreviewAssets(
    'a{background:url('+image+')}',new AbortController().signal,hosts,'thumbnail',batch);
  const batch=new BatchPictures();
  expect((await run(batch)).imageCount).toBe(0);
  expect((await run(batch)).imageCount).toBe(1);
  expect((await run(batch,[])).imageCount).toBe(0);
  expect((await run(batch)).imageCount).toBe(1);
  expect(request).toHaveBeenCalledTimes(2);
  await run(new BatchPictures());
  expect(request).toHaveBeenCalledTimes(3);
});

describe('preview and batch image sharing',()=>{
  afterEach(()=>vi.useRealTimers());
  it('does not request any missing resources for a draft and reuses the final art in a batch',async()=>{
    const cache=new BatchPictures();
    const request=vi.fn(async()=>response(png,'image/png'));
    vi.stubGlobal('fetch',request);
    const signal=new AbortController().signal;
    const hosts=['cdn.example.org','font.example.org'];
    expect((await loadPreviewAssets(input,signal,hosts,'draft',cache)).imageCount).toBe(0);
    expect(request).not.toHaveBeenCalled();
    await loadPreviewAssets(input,signal,[hosts[0]],'viewer',cache);
    expect((await loadPreviewAssets(input,signal,hosts,'draft',cache)).imageCount).toBe(1);
    expect((await loadPreviewAssets(input,signal,[hosts[0]],'thumbnail',cache)).imageCount).toBe(1);
    expect(request).toHaveBeenCalledTimes(1);
  });
  it('bounds slow fonts separately and waits for artwork beyond ten seconds in a batch',async()=>{
    vi.useFakeTimers();
    let stopped=false;
    vi.stubGlobal('fetch',(url:string,init:RequestInit)=>new Promise<Response>((resolve,reject)=>{
      if(url===image) setTimeout(()=>resolve(response(png,'image/png')),14000);
      init.signal?.addEventListener('abort',()=>{if (url===sheet) stopped=true;reject(new Error('aborted'));});
    }));
    const task=loadPreviewAssets(input,new AbortController().signal,previewAssetHosts(input),'thumbnail',new BatchPictures());
    await vi.advanceTimersByTimeAsync(3600);
    expect(stopped).toBe(true);
    await vi.advanceTimersByTimeAsync(10500);
    expect(await task).toMatchObject({imageCount:1,totalImages:1,missingFont:true,missingImage:false});
  });
  it('only retains bytes through a complete PNG end marker',()=>{
    const extra=Uint8Array.from([...png,1,2,3]);
    expect(pngPoster(extra)).toEqual(png);
    extra[png.length-1]=0;
    expect(pngPoster(extra)).toBeUndefined();
  });
});

it('moves stalled images behind the rest of a large batch and retries only those images',async()=>{
  vi.useFakeTimers();
  try {
    const seen=new Map<string,number>();
    const urls=Array.from({length:12},(_,i)=>image.replace('a.png',i+'.png'));
    vi.stubGlobal('fetch',async(url:string,init:RequestInit)=>{
      const n=seen.get(url)||0;
      seen.set(url,n+1);
      if (n===0 && urls.indexOf(url)<3)
        return new Promise<Response>((_,reject)=>init.signal?.addEventListener('abort',()=>reject(new Error('late'))));
      return response(png,'image/png');
    });
    const task=loadPreviewAssets(urls.map(u=>'a{background:url('+u+')}').join(''),new AbortController().signal,
      ['cdn.example.org'],'thumbnail',new BatchPictures());
    await vi.advanceTimersByTimeAsync(8000);
    expect(await task).toMatchObject({loadedImages:12,missingImage:false});
    expect(urls.map(u=>seen.get(u))).toEqual([2,2,2,1,1,1,1,1,1,1,1,1]);
  } finally {vi.useRealTimers();}
});
