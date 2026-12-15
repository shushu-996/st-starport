import postcss from 'postcss';
import { expect, it } from 'vitest';
import { paperGrain } from '../../scripts/paperGrain';

const compile = (css:string) => postcss([paperGrain]).process(css,{from:undefined}).css;
it('adds one optional texture to shared and module-specific surface colours',()=>{
 for(const token of ['g2','studio-card','stnd-bg3','mem-card','ps-bg-input','st-pw-dialog-bg','api-panel','im-card']){
  const css=compile('.card{background:var(--'+token+', #fff)!important}');
  expect(css).toBe('.card{background:var(--stn-surface-grain,) var(--'+token+', #fff)!important}');
  expect(compile(css)).toBe(css);
 }
});
it('leaves illustrations, status colours, nested gradients and longhands alone',()=>{
 const css='.a{background:var(--accent)}.b{background:var(--g1) url(a.png)}.c{background:linear-gradient(var(--g2),red)}.d{background-color:var(--g1)}.e{background:var(--g1,url(photo.png))}';
 expect(compile(css)).toBe(css);
});
