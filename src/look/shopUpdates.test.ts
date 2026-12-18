import {expect,it} from 'vitest';
import {status} from './shopUpdates';
import {parseShop} from './themePackages';
const v={variant:'轻量版',file:'test/mini.stheme',bytes:100,installed:200,sha256:'a'.repeat(64),cssSha256:'b'.repeat(64),version:'1.9'};
const old='1d92685c3d2077f9c3b27e83a6788ae2fa7bebe65e0ae2906c630948c79ff3a3';
it('recognises predecessors declared by the catalogue or receipt, regardless of store ID',()=>{
 expect(status('fufu',v,old).state).toBe('different');
 expect(status('test',v,old).state).toBe('different');
 expect(status('test',{...v,previous:[old]},old).state).toBe('update');
 expect(status('test',v,v.cssSha256).state).toBe('current');
 expect(status('test',v,old,{hash:old,version:'1.10'}).state).toBe('newer');
 expect(status('test',v,old,{hash:old,version:'1.8'}).state).toBe('update');
});
it('rejects malformed version metadata',()=>{
 const parse=(extra:object)=>parseShop([{id:'test',name:'test',requiresThreeColumns:false,previews:[],variants:[{...v,...extra}]}]);
 expect(()=>parse({previous:['unknown']})).toThrow();
 expect(()=>parse({changelog:{}})).toThrow();
 expect(()=>parse({version:'next'})).toThrow();
 expect(parse({version:'2.0',changelog:'纸纹'})).toHaveLength(1);
});
