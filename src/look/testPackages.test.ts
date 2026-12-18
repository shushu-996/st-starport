import {expect,it} from 'vitest';
import {parseShop,unpackTheme} from './themePackages';

it('verifies each test-channel theme, installed size and preview files',async()=>{
 const mod="node:fs";
 const {readFileSync}=await import(/* @vite-ignore */ mod) as {readFileSync:(p:URL)=>Uint8Array};
 const root=new URL('../../test-themes/',import.meta.url);
 const catalog=parseShop(JSON.parse(new TextDecoder().decode(readFileSync(new URL('catalog.json',root)))));
 for(const entry of catalog){
  for(const file of entry.previews){
   expect(new TextDecoder().decode(readFileSync(new URL(file,root)).slice(8,12))).toBe('WEBP');
  }
  for(const pack of entry.variants){
   const bytes=new Uint8Array(readFileSync(new URL(pack.file,root)));
   const custom_css=await unpackTheme(pack,bytes);
   const name=entry.name+' · '+pack.variant;
   expect(new TextEncoder().encode(JSON.stringify({name,custom_css})).length).toBe(pack.installed);
   if(entry.paperId)expect(custom_css.includes('--stn-paper-id:'+entry.paperId+';')).toBe(true);
  }
 }
});
