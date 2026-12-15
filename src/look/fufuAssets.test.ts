import {it,expect} from 'vitest';
import {compactFufu,expandFufu} from './fufuAssets';
it('keeps the original, removes only identical tinted WebPs, and exports losslessly',()=>{
 const src='data:image/webp;base64,QUJD';
 const raw=':root{--fv-cat:url('+src+');}html[data-fufu-ink="月夜蓝"]{--fv-cat:url("data:image/svg+xml,%3Csvg'+src+'%3E");}';
 const stored=compactFufu(raw);
 expect(stored.split(src)).toHaveLength(2);
 expect(compactFufu(stored)).toBe(stored);
 expect(expandFufu(stored)).toBe(raw);
 const different=raw.replace('QUJD%3E','WFla%3E');
 expect(compactFufu(different)).toBe(different);
});
