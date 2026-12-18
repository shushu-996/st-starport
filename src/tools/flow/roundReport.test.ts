import {expect,it} from 'vitest';
import type {Capture} from './capture';
import {roundReport} from './roundReport';
const cap = {cardName:'私密角色',wi:[{book:'世界书名',title:'私密条目'}],result:{messages:[
  {role:'system',content:'私有指令',tokens:3,category:'other'},
  {role:'user',content:'foo@example.org sk-abcdef https://example.org',tokens:2,category:'other'}
],totalTokens:5}} as unknown as Capture;
it('只导出顺序与统计，不夹带身份和正文',()=>{
  const text = roundReport(cap,false,'机密回复');
  expect(text).not.toMatch(/私密|指令|example|abcdef|机密/);
  expect(text.indexOf('system')).toBeLessThan(text.indexOf('user'));
});
it('可选正文过滤常见敏感字段',()=>{
  const text=roundReport(cap,true,'Authorization: Bearer abc');
  expect(text).toContain('私有指令');
  expect(text).not.toMatch(/abc|example|私密角色/);
});
