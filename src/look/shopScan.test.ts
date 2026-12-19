import {expect,it,vi} from 'vitest';
import type { Listing } from './themePackages';

const host=vi.hoisted(()=>({
 accountStorage:{},rows:[{name:'芙芙 · 轻量版'},{name:'星海 · 轻量版'}],
 load:vi.fn(),
}));
vi.mock('../st/st',()=>({ctx:()=>host,settings:()=>({}),saveSettings:vi.fn()}));
vi.mock('./themeCatalog',()=>({stThemes:{peek:()=>host.rows},loadThemeDocument:host.load}));
vi.mock('./legacyPaper',()=>({expandLegacyPaper:(css:string)=>css}));
import {inspectShop} from './shopUpdates';

const items:Listing[]=host.rows.map((row,i)=>({
 id:'theme'+i,name:row.name.split(' · ')[0],requiresThreeColumns:true,previews:[],
 variants:[{variant:'轻量版',file:'demo/mini.stheme',bytes:10,installed:20,
  sha256:'a'.repeat(64),cssSha256:'b'.repeat(64),version:'0.1.33',
  previous:['e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855']}]
}));
it('shows a verified update after a transient read error without waiting for another theme',async()=>{
 let finish!:(doc:object)=>void;
 const slow=new Promise(resolve=>{finish=resolve});
 host.load.mockReturnValueOnce(slow).mockResolvedValueOnce(undefined).mockResolvedValueOnce({custom_css:''});
 const report=vi.fn();
 const scan=inspectShop(items,()=>true,report);
 await vi.waitFor(()=>expect(report).toHaveBeenCalledWith(host.rows[1].name,expect.objectContaining({state:'update'})));
 expect(report).toHaveBeenCalledTimes(1);
 host.accountStorage={};
 finish({custom_css:'old'});
 await scan;
 expect(report).toHaveBeenCalledTimes(1);
});
