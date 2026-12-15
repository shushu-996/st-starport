import { expect, it, vi } from 'vitest';
import postcss from 'postcss';
import { paperTablet } from '../../scripts/paperTablet';
import { compactViewport } from '../core/paperViewport';

it('keeps the original media block and scopes touch-only wide rules to paper',()=>{
 const before='@media (max-width: 1000px){html.a .panel,body .panel,.other{width:100vw}}';
 const css=postcss([paperTablet]).process(before,{from:undefined}).css;
 expect(css.startsWith(before)).toBe(true);
 expect(css).toContain('(pointer: coarse)');
 expect(css.match(/data-stn-template/g)).toHaveLength(3);
});
it('treats coarse landscape tablets as compact only in paper mode',()=>{
 const dataset={stnTemplate:'paper'};
 vi.stubGlobal('document',{documentElement:{dataset}});
 vi.stubGlobal('window',{matchMedia:(q:string)=>({matches:q.includes('pointer: coarse')})});
 try {
  expect(compactViewport()).toBe(true);
  dataset.stnTemplate='';
  expect(compactViewport()).toBe(false);
 } finally {vi.unstubAllGlobals()}
});
