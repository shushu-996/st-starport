import { afterEach, expect, it, vi } from 'vitest';
import { inlineOrnaments } from './ornaments';

afterEach(()=>vi.unstubAllGlobals());

it('decodes a whole mixed toolbar once per unique SVG and never emits raw XML',async()=>{
  // The parser is the boundary here. DOM rendering is checked in Chromium.
  const parsed:string[]=[];
  vi.stubGlobal('DOMParser',class {
    parseFromString(xml:string) {
      parsed.push(xml);
      return {documentElement:{localName:'parsererror',querySelectorAll:()=>[]}};
    }
  });
  const icons=Array.from({length:27},(_,n)=>
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32" aria-label="小猫'+n+'"></svg>');
  const css=icons.map((xml,n)=>n===0 ?
    'url("data:image/svg+xml,'+encodeURIComponent(xml)+'")' :
    'url(data:image/svg+xml;base64,'+btoa(String.fromCharCode(...new TextEncoder().encode(xml)))+')').join(',');
  const r=await inlineOrnaments(css+','+css,new AbortController().signal);
  expect(parsed).toEqual(icons);
  expect(r.css).not.toMatch(/data:|<svg/);
  expect(r.css.match(/var\(--stn-preview-art-26\)/g)).toHaveLength(2);
  expect(r.skipped).toBe(27);
  expect(r.styles).toBe('');
});

it('isolates malformed base64 and caps the number of vector decodes',async()=>{
  const xml='<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 8 8">';
  const css=Array.from({length:322},(_,i)=>'url("data:image/svg+xml;base64,'+
    (i===0?'%%%':btoa(xml+'<text>'+i+'</text></svg>'))+'")').join(',');
  const r=await inlineOrnaments(css,new AbortController().signal);
  expect(r.css).toContain('var(--stn-preview-art-319)');
  expect(r.css).not.toContain('var(--stn-preview-art-320)');
  expect(r.skipped).toBe(322);
});
