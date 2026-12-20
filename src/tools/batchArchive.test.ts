import { it, expect, vi } from 'vitest';
import { buildZipArchive } from '../core/illust';
import { expandArchives, exportLibrary } from './batchArchive';
import { groupsOf } from '../core/archiveGroups';
import { readRuleFiles } from '../core/ruleImport';
import { exportBatch } from './batchArchive';
const {saved,plain} = vi.hoisted(()=>({saved:vi.fn(),plain:vi.fn()}));
vi.mock('../st/saveFile',()=>({saveSingleBlob:saved,saveFiles:plain}));
vi.mock('../st/st',()=>({ctx:()=>({getPresetManager:()=>({getCompletionPresetByName:(name:string)=>({prompts:[name],proxy_password:'private',custom_include_headers:'private'})})}),loaded:{},toast:vi.fn()}));
it('round trips individually named Chinese presets and avoids collisions',async()=>{
  await exportLibrary('preset',['星港','A','a'],undefined,'zip');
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

it('saves plain JSON without wrapping the original objects or triggering a zip download',async()=>{
  saved.mockClear();
  await exportLibrary('preset',['甲','乙'],()=> '推荐','json');
  expect(saved).not.toHaveBeenCalled();
  expect(plain).toHaveBeenCalledOnce();
  const files:File[]=plain.mock.calls[0][0];
  expect(files.map(f=>f.name)).toEqual(['甲.json','乙.json']);
  expect(await Promise.all(files.map(async f=>JSON.parse(await f.text())))).toEqual([{prompts:['甲']},{prompts:['乙']}]);
});

it('keeps folder membership separate across same-name archives and restores global regex groups', async()=>{
  const inputs:File[]=[];
  for(const group of ['组 A','组 B']){
    await exportBatch('正则',[{name:'同名',groups:[group],read:()=>({scriptName:'同名',findRegex:'a'})}],'zip');
    inputs.push(new File([saved.mock.calls.at(-1)![0]],group+'.zip'));
  }
  const files=await expandArchives(inputs);
  expect(files.map(f=>f.name)).toEqual(['同名.json','同名.json']);
  expect(files.map(groupsOf)).toEqual([['组 A'],['组 B']]);
  const rows=await readRuleFiles(files,'正则');
  expect(rows.map(groupsOf)).toEqual([['组 A'],['组 B']]);
  expect(JSON.stringify(rows)).not.toContain('组 A');
});

it('keeps all card categories attached to the PNG without duplicating the image',async()=>{
  await exportBatch('角色卡',[{name:'卡',groups:['中文','我的收藏'],read:()=>new File(['abc'],'卡.png')}],'zip');
  const files=await expandArchives([new File([saved.mock.calls.at(-1)![0]],'cards.zip')]);
  expect(files).toHaveLength(1);
  expect(groupsOf(files[0])).toEqual(['中文','我的收藏']);
  expect(await files[0].text()).toBe('abc');
});

it('exports a single bound world as a standalone named JSON', async () => {
  const { loaded } = await import('../st/st');
  const book = { entries: { 0: { uid: 0, content: '内容' } } };
  const loadWorldInfo = vi.fn(async () => book);
  Object.assign(loaded, { worldInfo: { loadWorldInfo } });
  plain.mockClear();
  await exportLibrary('world', ['当前世界书'], undefined, 'json');
  expect(loadWorldInfo).toHaveBeenCalledWith('当前世界书');
  const files: File[] = plain.mock.calls[0][0];
  expect(files.map(f => f.name)).toEqual(['当前世界书.json']);
  expect(JSON.parse(await files[0].text())).toEqual(book);
});
