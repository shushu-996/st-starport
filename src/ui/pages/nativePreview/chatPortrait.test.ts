import {describe,expect,it,vi} from 'vitest';
import {currentAvatar,isCharacterImage} from './chatPortrait';
import {nativeDocument} from './index';

describe('viewer-only character portrait',()=>{
  it('requires one current character, including character zero',()=>{
    const host={characterId:0,characters:{'0':{avatar:'sample.png'}}};
    expect(currentAvatar(host)).toBe('sample.png');
    for (const value of [undefined,{}, {...host,groupId:'42'},{...host,groupId:0},{...host,characterId:1}]) expect(currentAvatar(value)).toBeUndefined();
  });
  it('checks native avatar routes, host and exact file',()=>{
    const o='https://host.example.org', valid=(url:string)=>isCharacterImage(url,'卡 A.png',o);
    expect(valid(o+'/thumbnail?type=avatar&file=卡+A.png')).toBe(true);
    expect(valid(o+'/characters/卡%20A.png?t=1')).toBe(true);
    for (const src of ['','data:image/jpeg;base64,AAAA','https://elsewhere.example.org/characters/卡%20A.png',
      o+'/thumbnail?type=persona&file=卡+A.png',o+'/characters/卡%20B.png',o+'/User%20Avatars/卡%20A.png']) expect(valid(src)).toBe(false);
  });
  for (const trt of [false,true]) it('keeps live artwork without sampling a private portrait '+trt,async()=>{
    const image='data:image/jpeg;base64,AABBCCDD', url='https://img.example.org/frame.png';
    const read=vi.fn(()=>image);
    const viewer=await nativeDocument({name:'sample'},'.avatar img{background:var(--stn-preview-img-0)}',0,trt,[{url,slot:0}],read);
    expect(read).not.toHaveBeenCalled();
    expect(viewer).not.toContain(image);
    expect(viewer).toContain('img-src data: '+url+';');
    expect(viewer).toContain('--stn-preview-img-0:url("'+url+'")');
  });
  for (const trt of [false,true]) it('changes only assistant chat portraits in the opted-in frame '+trt,async()=>{
    const image='data:image/jpeg;base64,AABBCCDD';
    const read=vi.fn(()=>image);
    const theme={name:'sample'};
    for (const tab of [1,2]) expect(await nativeDocument(theme,'',tab,trt,[],read)).not.toContain(image);
    expect(read).not.toHaveBeenCalled();
    const rendered=await nativeDocument(theme,'',0,trt,[],read);
    expect(read).toHaveBeenCalledOnce();
    expect(rendered.split(image)).toHaveLength(5);
    expect((await nativeDocument(theme,'',0,trt))).not.toContain(image);
    expect(await nativeDocument(theme,'',0,trt,[],()=>image+'"><script>')).not.toContain(image);
  });
});
