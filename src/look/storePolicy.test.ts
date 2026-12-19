import {expect,it} from 'vitest';
import {policy} from './storePolicy';
import {hasExternalStyle,parseShop,unpackTheme} from './themePackages';
it('only pauses presentation for ordinary external themes and retains preferences',()=>{
 const prefs={pauseExternalAvatar:false,pauseExternalThought:true};
 expect(policy(false,{},true)).toEqual({avatar:true,thought:true});
 expect(policy(false,prefs,true)).toEqual({avatar:false,thought:true});
 expect(policy(true,prefs,true)).toEqual({avatar:false,thought:false});
 expect(policy(false,{},false)).toEqual({avatar:false,thought:false});
 expect(prefs.pauseExternalThought).toBe(true);
});
it('grants the two presentation features independently',()=>{
 expect(policy(false,{},true,{portrait:'custom'})).toEqual({avatar:false,thought:true});
 expect(policy(false,{},true,{clock:true})).toEqual({avatar:true,thought:false});
 expect(policy(false,{},true,{portrait:'custom',clock:true})).toEqual({avatar:false,thought:false});
});
it('accepts future entries without new code and rejects foreign download paths',async()=>{
 const v={variant:'轻量版',file:'new/a.stheme',bytes:10,installed:90,sha256:'a'.repeat(64),cssSha256:'b'.repeat(64)};
 const t={id:'new',name:'测试',requiresThreeColumns:false,previews:['new/a.webp'],variants:[v]};
 expect(parseShop([t,{...t,id:'fufu'}])[1].requiresThreeColumns).toBe(false);
 expect(parseShop([{...t,paper:true,paperId:'new',requiresPaperVersion:2}])[0].paper).toBe(true);
 for(const invalid of [{paper:'false'},{description:[]},{requiresPaperVersion:-1},{paperId:'a b'}])
  expect(()=>parseShop([{...t,...invalid}])).toThrow();
 expect(()=>parseShop([{...t,previews:['https://example.org/image.webp']}])).toThrow();
 expect(()=>parseShop([t,t])).toThrow();
 await expect(unpackTheme(v,new Uint8Array(0))).rejects.toThrow();
});

it('permits only pinned WenKai Regular webfont fragments inside font declarations',()=>{
 const file='https://cdn.jsdelivr.net/npm/lxgw-wenkai-lite-webfont@1.7.0/files/lxgwwenkailite-regular-subset-115.woff2';
 const face=(src:string)=>'@font-face{font-family:FufuWen;src:url("'+src+'") format("woff2")}';
 expect(hasExternalStyle(face(file))).toBe(false);
 expect(hasExternalStyle('p{background:url('+file+')}')).toBe(true);
 expect(hasExternalStyle(face(file)+'@import "https://example.org/style.css";')).toBe(true);
 for(const url of [file+'?x',file+'.css',file.replace('1.7.0','latest'),file.replace('115','92'),file.replace('cdn.jsdelivr.net','example.org')]){
  expect(hasExternalStyle(face(url))).toBe(true);
 }
});

it('accepts hashed Zhuque fragments only in font declarations at the fixed font path',()=>{
 const file='https://fontsapi.zeoseven.com/7/main/e26b76dc59bf7fb5.woff2';
 const face=(url:string)=>'@font-face{font-family:Zhuque;src:url("'+url+'") format("woff2")}';
 expect(hasExternalStyle(face(file))).toBe(false);
 expect(hasExternalStyle('a{background:url('+file+')}')).toBe(true);
 for(const url of [file+'?v=1',file.replace('/7/','/8/'),file.replace('e26b',''),file.replace('fontsapi','other'),file.replace('woff2','css')])
  expect(hasExternalStyle(face(url))).toBe(true);
});
