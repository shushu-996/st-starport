import {afterEach,expect,it,vi} from 'vitest';
import {legacyPaperId} from './legacyPaper';
const data=vi.hoisted(()=>({owner:{},read:vi.fn(),row:{name:'芙芙的手账 · 轻量版'}}));
vi.mock('../st/st',()=>({ctx:()=>({accountStorage:data.owner}),toast:vi.fn()}));
vi.mock('./themeCatalog',()=>({loadThemeDocument:data.read,stThemes:{peek:()=>[data.row]},syncThemeCatalogue:vi.fn()}));
import {blockedPaper,blockOldPaper,canSelectPaper} from './paperActivation';
const sheet=(version:string)=>({name:data.row.name,custom_css:':root{--stn-template:paper;--stn-paper-id:'+legacyPaperId()+';--stn-paper-version:'+version+'}'});
afterEach(()=>{blockedPaper.value=null;data.read.mockReset()});
it('blocks inactive old papers before selection, including after cancellation',async()=>{
 data.read.mockResolvedValue(sheet('2.0.3'));
 expect(blockedPaper.peek()).toBeNull();
 for(let i=0;i<2;i++){
  expect(await canSelectPaper(data.row.name,()=>true)).toBe(false);
  expect(blockedPaper.peek()?.name).toBe(data.row.name);
  blockedPaper.value=null;
 }
 data.read.mockResolvedValue(sheet('2.0.4'));
 expect(await canSelectPaper(data.row.name,()=>true)).toBe(true);
 expect(blockedPaper.peek()).toBeNull();
});
it('does not mount a legacy card overlay or repeatedly prompt for the same document',()=>{
 const old=sheet('2.0.1');
 expect(blockOldPaper(old,true)).toBe(true);
 expect(blockedPaper.peek()?.card).toBe(true);
 blockedPaper.value=null;
 expect(blockOldPaper(old,true)).toBe(true);
 expect(blockedPaper.peek()).toBeNull();
 expect(blockOldPaper(sheet('2.0.5'),true)).toBe(false);
});
it('does not offer to overwrite unrelated CSS or activate after a superseded read',async()=>{
 expect(blockOldPaper({name:'Other',custom_css:'body{color:red}'})).toBe(false);
 data.read.mockResolvedValue(sheet('2.0.3'));
 expect(await canSelectPaper(data.row.name,()=>false)).toBe(false);
 expect(blockedPaper.peek()).toBeNull();
});
