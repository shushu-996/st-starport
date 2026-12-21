import {expect,it} from 'vitest';
import {normalizeCardToDraft,projectDraftToCardJson,createBlankCardDraft,createBlankWorldEntry} from './cardModel';
import {decodeCardJsonFromPng,DEFAULT_BLANK_CARD_PNG_BYTES,embedCardChunksIntoPng} from './pngCardCodec';
import {packMvu} from './packMvu';

const mvu={schema:'const Schema=z.object({好感:z.number()});',initial:'stat_data:\n  好感: 3',rules:'好感: {type: number, check: [约定]}',patch:'不可导出测试指令'};
const frontend={status:'<b>好感 <%= stat_data.好感 %></b>',message:'消息模板测试',text:'测试私信'};
function sample(legacy=false){
  const scripts=[{name:'作者脚本',id:'abc',content:'// 未改'}];
  const d=normalizeCardToDraft({spec:'chara_card_v3',data:{name:'甲',first_mes:'你好',alternate_greetings:['在吗'],extensions:{
    original:23,tavern_helper:legacy?[['scripts',scripts],['variables',{keep:1}]]:{scripts,variables:{keep:1}},
    regex_scripts:[{id:'old',scriptName:'保留',findRegex:'/a/g',replaceString:'b',future:'yes'}],
  }}});
  d.worldbook.entries.push({...createBlankWorldEntry(0),comment:'原有条目',content:'原有内容'});
  return {...d,mvu,frontend};
}
it.each([true,false])('保留原卡和脚本格式，打包两次不会叠加，兼容旧格式 %s',legacy=>{
  const d=sample(legacy),before=JSON.stringify(d);
  const packed=packMvu(packMvu(d));
  expect(JSON.stringify(d)).toBe(before);
  const card=projectDraftToCardJson(packed) as any;
  const ext=card.data.extensions;
  expect(ext.original).toBe(23);
  const th=legacy?Object.fromEntries(ext.tavern_helper):ext.tavern_helper;
  expect(th.variables.keep).toBe(1);
  expect(th.scripts).toHaveLength(3);
  expect(th.scripts[0].id).toBe('abc');
  expect(th.scripts[2].content).toContain('registerMvuSchema(Schema)');
  expect(ext.regex_scripts).toHaveLength(5);
  expect(ext.regex_scripts[0].future).toBe('yes');
  expect(packed.worldbook.entries).toHaveLength(5);
  expect(packed.worldbook.entries.find(e=>e.comment.startsWith('[initvar]'))?.enabled).toBe(false);
  for(const text of [packed.greetings.firstMes,...packed.greetings.alternateGreetings])
    expect(text.match(/StatusPlaceHolderImpl/g)).toHaveLength(1);
  expect(JSON.stringify(card)).not.toMatch(/测试私信|消息模板测试|不可导出测试指令/);
});
it('PNG 双块往返保留可编辑结构、初值和状态栏',()=>{
  const v3=projectDraftToCardJson(packMvu(sample()),{forceCcv3:true});
  const png=embedCardChunksIntoPng(DEFAULT_BLANK_CARD_PNG_BYTES,v3,{...v3,spec:'chara_card_v2'});
  const d=normalizeCardToDraft(decodeCardJsonFromPng(png)!.json);
  expect(d.mvu).toEqual({...mvu,patch:''});
  expect(d.frontend).toEqual({...frontend,text:'',message:''});
});
it('状态栏沙盒保持透明背景',()=>{
  const card=projectDraftToCardJson(packMvu(sample())) as any;
  const status=card.data.extensions.regex_scripts.find((r:any)=>r.scriptName==='星撰 · 状态栏');
  expect(status.replaceString).toContain('background:transparent');
  expect(JSON.stringify(card)).toContain('background:transparent');
});
it('空白卡不启用状态栏时仅生成清洗规则',()=>{
  const d=packMvu({...createBlankCardDraft(),mvu:{...mvu,schema:'z.object({好感:z.number()})'}});
  expect(d.regexScripts).toHaveLength(2);
  expect(d.greetings.firstMes).toBe('');
});
it('不覆盖已有初始化和错误的初值',()=>{
  const d=sample();
  d.worldbook.entries[0].comment='[initvar]原有';
  expect(()=>packMvu(d)).toThrow(/冲突/);
  expect(()=>packMvu({...sample(),mvu:{...mvu,initial:'好感: 错'}})).toThrow(/好感/);
});
