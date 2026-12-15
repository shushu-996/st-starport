import {expect,it,vi} from 'vitest';
import {readMissingPaper} from './fufuRecovery';
const name='芙芙的手账 · 清晰版';
const css=':root{--fv-hero:url(x)}body{--ff-page:white;--ff-idle:url(y)}';
const host={accountStorage:{},powerUserSettings:{theme:name,custom_css:css},themes:{getActive:()=>({name,source:'user'})}};
const read=vi.fn(async()=>({name,custom_css:css}));
vi.mock('../st/st',()=>({ctx:()=>host}));
vi.mock('./themeCatalog',()=>({stThemes:{peek:()=>[{name,source:'user'}]},loadThemes:vi.fn(),loadThemeDocument:()=>read()}));
it('prefers the active document and declines stale or external styles',async()=>{
 expect(await readMissingPaper(name)).toBe(css);
 expect(read).not.toHaveBeenCalled();
 expect(await readMissingPaper('芙芙的手账 · 轻量版')).toBe('');
 host.powerUserSettings.custom_css=css+'@import "https://example.org/extra";';
 expect(await readMissingPaper(name)).toBe('');
});
it('rejects a pending restore after the active account changes',async()=>{
 host.powerUserSettings.custom_css=':root{--fv-hero:url(x)}';
 const result=readMissingPaper(name);
 host.accountStorage={};
 expect(await result).toBe('');
 expect(await readMissingPaper(name)).toBe(css);
});
