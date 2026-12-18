import {expect,it} from 'vitest';
import {groupParagraphs} from './selectionGroups';
import {readRenderedFloorParagraphList} from '../tools/illust/domStory';
it('选段列表保留短句和重复段落的原始顺序',()=>{
  expect(readRenderedFloorParagraphList(1,'同文\n\n嗯\n同文')).toEqual(['同文','嗯','同文']);
});
it('按原楼顺序合并相邻段，保留最后一段的插图锚点',()=>{
  const p=['同文','第二段','同文','末段'];
  expect(groupParagraphs(p,[3,1,0],true).map(g=>[g.text,g.anchorText])).toEqual([['同文\n\n第二段','第二段'],['末段','末段']]);
  expect(groupParagraphs(p,[0,1],false)).toHaveLength(2);
  expect(groupParagraphs(p,[2],true)[0].first).toBe(2);
});
