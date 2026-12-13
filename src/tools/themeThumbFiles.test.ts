import {afterEach,describe,expect,it,vi} from 'vitest';
import {fileRef,readThumbFile,saveThumbFile,validThumb} from './themeThumbFiles';
import {preferRemote} from './themePreviewThumb';

vi.mock('../st/st',()=>({ctx:()=>({getRequestHeaders:()=>({'Content-Type':'application/json'}),accountsEnabled:true})}));
vi.mock('./sources',()=>({sourceFor:()=>({})}));
vi.mock('./studio/themeStudio',()=>({themeModsMap:{peek:()=>({})}}));
afterEach(()=>vi.unstubAllGlobals());
const session={owner:JSON.stringify(['https://example.org','account','a']),valid:()=>true};
const control=new AbortController();
function sample() {
  const bytes=new Uint8Array(40);
  const view=new DataView(bytes.buffer);
  view.setUint32(0,0x52494646); view.setUint32(4,32,true); view.setUint32(8,0x57454250);
  view.setUint32(12,0x56503820); view.setUint16(26,150,true); view.setUint16(28,360,true);
  return bytes;
}
describe('Tavern preview files',()=>{
  it('uses stable per-account filenames, revisions are separate and no raw names enter the file',async()=>{
    const a=await fileRef(session.owner,'user','theme-name','rev1');
    expect(a.name).toMatch(/^stn-theme-thumb-v1-[a-f0-9]{32}\.json$/);
    const other=await fileRef(JSON.stringify(['https://other.example.org','account','a']),'user','theme-name','rev2');
    expect(a.name).toBe(other.name); expect(a.rev).not.toBe(other.rev);
    expect((await fileRef(JSON.stringify(['https://example.org','account','b']),'user','theme-name','rev1')).name).not.toBe(a.name);
  });
  it('never replaces a complete file with partial artwork or a better partial with fewer assets',()=>{
    const image=new Blob();
    expect(preferRemote({image},{image,partial:true})).toBe(false);
    expect(preferRemote({image,partial:true,artwork:2},{image,partial:true,artwork:1})).toBe(false);
    expect(preferRemote({image,partial:true,artwork:2},{image})).toBe(true);
  });
  it('rejects oversized, wrong-sized, and unsupported files',()=>{
    const data=sample(); expect(validThumb(data,'image/webp')).toBe(true);
    expect(validThumb(data,'image/svg+xml')).toBe(false);
    data[26]=255; expect(validThumb(data,'image/webp')).toBe(false);
    expect(validThumb(new Uint8Array(40000),'image/png')).toBe(false);
  });
  it('coalesces missing-file probes and uploads nothing on list mount or after account change',async()=>{
    vi.stubGlobal('window',{});
    let handle='a';
    const request=vi.fn(async(path:string,init:RequestInit)=>{
      if (path==='/api/users/me') return Response.json({handle});
      if (path==='/api/files/verify') {
        const urls=JSON.parse(String(init.body)).urls;
        return Response.json(Object.fromEntries(urls.map((url:string)=>[url,false])));
      }
      throw Error();
    });
    vi.stubGlobal('fetch',request);
    const rows=await Promise.all(['a','b','c'].map(name=>readThumbFile(session,'user',name,'rev')));
    expect(rows).toEqual([undefined,undefined,undefined]);
    expect(request.mock.calls.map(c=>c[0])).toEqual(['/api/users/me','/api/files/verify']);
    handle='b';
    expect(await saveThumbFile(session,'user','x','rev',{image:new Blob([sample()],{type:'image/webp'})},control.signal)).toBe(false);
    expect(request).toHaveBeenCalledTimes(3);
  });
  it('round-trips only the example image through a fixed same-origin filename, not a new revision',async()=>{
    vi.stubGlobal('window',{});
    let path='',data='';
    const request=vi.fn(async(url:string,init:RequestInit)=>{
      if (url==='/api/users/me') return Response.json({handle:'a'});
      if (url==='/api/files/upload') {
        const file=JSON.parse(String(init.body)); path='/user/files/'+file.name; data=atob(file.data);
        return Response.json({path});
      }
      if (url==='/api/files/verify') return Response.json({[path]:true});
      if (url===path) return new Response(data);
      throw Error();
    });
    vi.stubGlobal('fetch',request);
    expect(await saveThumbFile(session,'user','private-name','private-rev',{image:new Blob([sample()],{type:'image/webp'})},control.signal)).toBe(true);
    expect(data).not.toContain('private-');
    expect((await readThumbFile(session,'user','private-name','private-rev'))?.image.size).toBe(40);
    expect(await readThumbFile(session,'user','private-name','other')).toBeUndefined();
    const basic={image:new Blob([sample()],{type:'image/webp'}),partial:true,online:true};
    expect(await saveThumbFile(session,'user','private-name','private-rev',basic,control.signal)).toBe(true);
    expect(await readThumbFile(session,'user','private-name','private-rev')).toMatchObject({partial:true,online:true});
    const bytes=sample(),view=new DataView(bytes.buffer);
    view.setUint16(26,390,true); view.setUint16(28,936,true);
    expect(validThumb(bytes,'image/webp')).toBe(false);
    const hd={image:new Blob([bytes],{type:'image/webp'})};
    expect(await saveThumbFile(session,'user','private-name','private-rev',hd,control.signal,true)).toBe(true);
    expect(path).toMatch(/-hd\.json$/);
    expect((await readThumbFile(session,'user','private-name','private-rev',true))?.image.size).toBe(40);
    for (const [,init] of request.mock.calls) expect(init).toMatchObject({mode:'same-origin',credentials:'same-origin',cache:'no-store',redirect:'error'});
  });
});
