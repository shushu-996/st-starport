import { expect, it } from 'vitest';
import { matchStylePreset } from './illust';
import { moveStyles, proposeStyleGroups, sortStyles, styleMembership, styleModelChoices, styleModelVersion, styleTopicTags, type StyleOrder } from './styleLibrary';
import type { StylePreset } from '../st/st';

const style = (id:string, name:string, addedAt?:number):StylePreset =>
  ({ id, name, addedAt, updatedAt:'2026-01-01', prefixTags:'', negativeTags:'' });
const items = [style('a','【旧组】水彩'), style('b','水彩 10'), style('c','水彩 2',20), style('d','其他',10)];
const groups = [{name:'手动',ids:['a','hidden']},{name:'空组',ids:[]}];
const sorted = (order:StyleOrder) => sortStyles(items,{recent:['hidden','b','d'], favorites:['c'],order}).map(p=>p.id).join('');

it('新旧入库顺序互逆，不按最后修改时间重排，也不修改源数组',()=>{
  expect(sorted('newest')).toBe('cdba');
  expect(sorted('oldest')).toBe('abdc');
  expect(sorted('original')).toBe('abcd');
});
it('最近使用跳过隐藏画风，收藏和其余画风保持顺序',()=>{
  expect(sorted('recent')).toBe('bdac');
  expect(sorted('favorite')).toBe('cabd');
  expect(sorted('name').indexOf('c')).toBeLessThan(sorted('name').indexOf('b'));
});
it('手动移动保留空组与隐藏画风，取消归组不删除画风',()=>{
  const next = moveStyles(groups,new Map([['a','新组'],['b','新组']]));
  expect(next[0].ids).toEqual(['hidden']);
  expect(next[1].ids).toEqual([]);
  expect(next[2].ids).toEqual(['a','b']);
  expect(styleMembership(moveStyles(next,new Map([['b','']]))).has('b')).toBe(false);
  expect(groups[0].ids).toEqual(['a','hidden']);
});
it('自动预览优先标签与名称前缀，略过已有分组、未知风格和负面词',()=>{
  const proposals = proposeStyleGroups([...items,{...style('e','【旧组】水彩'),tags:['漫画']},
    style('f','[系列] 水彩'), {...style('g','其他'),negativeTags:'watercolor'}],groups);
  expect([...proposals]).toEqual([['b','水彩'],['c','水彩'],['e','漫画'],['f','系列']]);
  expect(styleMembership(moveStyles(groups,proposals)).get('a')).toBe('手动');
});
it('总搜索框支持分组名称和原有关键词',()=>{
  expect(matchStylePreset(items[0],'  test ','Test 分组')).toBe(true);
  expect(matchStylePreset(items[0],'水彩','Test 分组')).toBe(true);
  expect(matchStylePreset(items[0],'其他','Test 分组')).toBe(false);
});

it('画风版本只读完整标签，V4 与 V4.5 精确区分，不根据画风名或提示词猜版本',()=>{
  const old = { ...style('old','V5 练习'), prefixTags:'NAI V4.5', tags:['某帖子','V4'] };
  const styles = [old, ...['V4','V4.5','V5','V3','v5'].map(v => ({...style(v,v), tags:['主题', 'NAI '+v]}))];
  expect(styles.map(styleModelVersion)).toEqual(['','V4','V4.5','V5','V3','V5']);
  expect(styleTopicTags(styles[2])).toEqual(['主题']);
  expect(styleTopicTags(old)).toEqual(['某帖子','V4']);
  expect(styleModelChoices(styles)).toEqual([['','全版本'],['V5','V5'],['V4.5','V4.5'],['V4','V4'],['V3','V3'],['-','未标注']]);
  expect(styleModelChoices([old])).toEqual([]);
});
