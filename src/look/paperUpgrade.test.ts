import {expect,it,vi} from 'vitest';

const account={getItem:vi.fn(()=> '1'),setItem:vi.fn()};
const name='芙芙的手账 · 清晰版';
let selected=name;
const theme={id:'demo',paper:true,paperId:'fufu',name:'芙芙的手账',variants:[{variant:'清晰版',version:'2.0.1',previous:['old'],cssSha256:'new'}]};
const update=vi.fn();
vi.mock('../st/st',()=>({ctx:()=>({accountStorage:account})}));
vi.mock('./cardLook',()=>({appliedCardTheme:{value:''}}));
vi.mock('./look',()=>({currentStTheme:()=>selected,themeTick:{value:0}}));

vi.mock('./paperLayout',()=>({legacyPaperLoaded:{value:true}}));
vi.mock('./themePackages',()=>({getShop:async()=>[theme]}));
vi.mock('./shopUpdates',()=>({cssHash:async()=>'old',label:()=>name}));
vi.mock('./themeCatalog',()=>({syncThemeCatalogue:async()=>{},stThemes:{peek:()=>[{name}]},loadThemeDocument:async()=>({name,custom_css:'old'})}));
vi.mock('./shopUpgrade',()=>({updateInstalledTheme:update}));

it('reminds once per document even with a prior dismissal and upgrades in place without a snapshot',async()=>{
 const first=await import('./paperUpgrade');
 const target=first.currentMigration()!;
 expect(first.alreadyShown(target)).toBe(false);
 first.recordShown(target);
 expect(first.alreadyShown(target)).toBe(true);
 expect(first.alreadyShown({...target,owner:{}})).toBe(false);
 vi.resetModules();
 const next=await import('./paperUpgrade');
 expect(next.alreadyShown(target)).toBe(false);
 expect(account.setItem).not.toHaveBeenCalled();
 expect(update).not.toHaveBeenCalled();
 await next.migratePaper(target);
 expect(update).toHaveBeenCalledWith(expect.objectContaining({theme,backup:false,expected:'old'}));
});

it('ignores a stale legacy sheet when the selected theme has changed',async()=>{
 const {currentMigration,sameTarget}=await import('./paperUpgrade');
 const before=currentMigration()!;
 try{
  selected='星海来信 · 轻量版';
  expect(currentMigration()).toBeNull();
  expect(sameTarget(before)).toBe(false);
 } finally {selected=name}
});
