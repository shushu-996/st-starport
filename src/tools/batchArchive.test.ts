import { it, expect, vi } from 'vitest';
import { buildZipArchive } from '../core/illust';
import { expandArchives, exportLibrary } from './batchArchive';
const saved = vi.hoisted(()=>vi.fn());
vi.mock('../st/saveFile',()=>({saveSingleBlob:saved}));
vi.mock('../st/st',()=>({ctx:()=>({getPresetManager:()=>({getCompletionPresetByName:(name:string)=>({prompts:[name],proxy_password:'private',custom_include_headers:'private'})})}),loaded:{},toast:vi.fn()}));
it('round trips individually named Chinese presets and avoids collisions',async()=>{
  await exportLibrary('preset',['星港','A','a']);
  const files = await expandArchives([new File([saved.mock.calls[0][0]],'预设.zip')]);
  expect(await files[0].text()).not.toContain('private');
  expect(files.map(f=>f.name)).toEqual(['星港.json','A.json','a-2.json']);
  expect(await Promise.all(files.map(async f=>JSON.parse(await f.text()).prompts[0]))).toEqual(['星港','A','a']);
});
it('rejects bad checksums and oversized declared output',async()=>{
  const b=buildZipArchive([{path:'a.json',data:new Uint8Array([1])}]);
  b[36]=2;
  await expect(expandArchives([new File([b as BlobPart],'a.zip')])).rejects.toThrow('校验');
  new DataView(b.buffer as ArrayBuffer).setUint32(37+24,200000000,true);
  await expect(expandArchives([new File([b as BlobPart],'a.zip')])).rejects.toThrow('超出限制');
});
