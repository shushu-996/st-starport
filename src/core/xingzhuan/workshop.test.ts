import { expect, it } from 'vitest';
import { parse } from 'acorn';
import { createBlankCardDraft, createBlankRegexRule, createBlankWorldEntry, normalizeCardToDraft } from './cardModel';
import { buildFullCardSnapshotForPrompt, buildTrialRunPlan, buildUnifiedXingZaiMessages } from './promptBuilder';
import { extractImportableEntriesFromJson } from './writingEntries';
import { pocketPreview, projectPocketCard } from './packPocket';
import { packMvu } from './packMvu';
import { type PocketConfig } from './pocket';
import { DEFAULT_BLANK_CARD_PNG_BYTES, decodeCardJsonFromPng, embedCardChunksIntoPng } from './pngCardCodec';

it('按当前预设的顺序、分组及开关预选，未列入顺序的条目保留可选', () => {
  const prompts = ['A','B','C','D'].map(identifier=>({identifier, name:'角色访谈'+identifier, content:'请逐项核对人物动机与日常习惯，给出一条具体建议。',enabled:true}));
  const items = extractImportableEntriesFromJson(JSON.stringify({prompts,
    extensions:{baibaiToolkit:{presetPromptGroups:{groups:[{id:'1',name:'创作',enabled:false}],prompts:{A:{groupId:'1'}}}}},
    prompt_order:[{character_id:0,order:[]},{character_id:100001,order:[
      {identifier:'B',enabled:false},{identifier:'A',enabled:true},{identifier:'D',enabled:true}]}]}));
  expect(items.map(i=>i.sourceEnabled)).toEqual([false,false,true,false]);
  expect(items[1].group).toBe('创作');
  const book = extractImportableEntriesFromJson(JSON.stringify({entries:prompts.map(({name,content},i)=>({name,content,disable:i>0}))}));
  expect(book.map(i=>i.sourceEnabled)).toEqual([true,false,false,false]);
});

it('分步写作只带确认设定，审稿保留启用正文和指定条目，省去正则源码及备选', () => {
  const draft = createBlankCardDraft('星');
  draft.workshop = {step:'剧情分支', decisions:'抵达山顶前不揭晓', ideas:'秘密备选'};
  const extra = {...createBlankWorldEntry(2),enabled:false,content:'停用密文'.repeat(3000),comment:'资料库'};
  draft.worldbook.entries = [{...createBlankWorldEntry(1),enabled:true,content:'有效正文'.repeat(3000)},extra];
  draft.regexScripts = [{...createBlankRegexRule(),scriptName:'手写脚本',replaceString:'超长代码'.repeat(3000)}];
  const ask = (userMessage:string)=>JSON.stringify(buildUnifiedXingZaiMessages({draft,userMessage,coachMode:'beginner'}));
  expect(ask('接下来呢')).toContain('剧情分支');
  const review = ask('【整卡审稿】');
  expect(review).toContain('抵达山顶前不揭晓');
  expect(review).toContain('手写脚本');
  expect(review).toContain('资料库');
  expect(review).toContain(draft.worldbook.entries[0].content);
  expect(review).not.toMatch(/秘密备选|停用密文|超长代码|本卡工坊 · 剧情分支/);
  expect(buildFullCardSnapshotForPrompt(draft,{module:'worldbook',targetField:'worldbook',targetItemId:extra.id,targetFieldLabel:'资料'},true)).toContain(extra.content);
  expect(JSON.stringify(projectPocketCard(draft))).not.toMatch(/抵达山顶前不揭晓|秘密备选/);
});

const pocket: PocketConfig = {enabled:true,apps:['私信','任务'],layout:'phone',title:'松林',
  initial:{私信:'记者｜你好</script><script>alert(1)</script>',论坛:'不应导出'}};

it.each([true,false])('PNG、JSON 和 MVU 共存，重复导出和停用仅处理自有内容，旧格式 %s',legacy=>{
  const original = {id:'author',content:'// 保留原始脚本'};
  const draft = normalizeCardToDraft({spec:'chara_card_v3',data:{name:'云',extensions:{
    tavern_helper:legacy?[['scripts',[original]],['variables',{x:1}]]:{scripts:[original],variables:{x:1}}}}});
  draft.pocket=pocket;
  draft.mvu={schema:'const Schema=z.object({好感:z.number()});',initial:'stat_data:\n  好感: 3',rules:'好感: {type: number, check: [约定]}',patch:''};
  draft.worldbook.entries.push({...createBlankWorldEntry(0),comment:'独立条目',content:'保留'});
  const first = projectPocketCard(packMvu(draft));
  const bytes = embedCardChunksIntoPng(DEFAULT_BLANK_CARD_PNG_BYTES,first,first);
  const restored = normalizeCardToDraft(decodeCardJsonFromPng(bytes)!.json);
  expect(restored.pocket?.initial).toEqual({私信:pocket.initial.私信});
  expect(restored.mvu?.schema).toBe(draft.mvu.schema);
  const second = projectPocketCard(restored) as any;
  const helper = (card:any)=>legacy?Object.fromEntries(card.data.extensions.tavern_helper):card.data.extensions.tavern_helper;
  const scripts = helper(second).scripts;
  expect(scripts[0]).toEqual(original);
  expect(helper(second).variables).toEqual({x:1});
  expect(scripts.filter((s:any)=>s.xz_pocket_v1)).toHaveLength(1);
  parse(scripts.find((s:any)=>s.xz_pocket_v1).content,{ecmaVersion:'latest'});
  expect(second.data.character_book.entries.filter((e:any)=>e.extensions.xz_pocket_v1)).toHaveLength(1);
  const trial = JSON.stringify(buildTrialRunPlan({draft:restored,userMessage:'查看手机'}));
  expect(trial.match(/仅当剧情发生相关变化时/g)).toHaveLength(1);
  restored.pocket!.enabled=false;
  const off = projectPocketCard(restored) as any;
  expect(helper(off).scripts).toHaveLength(scripts.length-1);
  expect(JSON.stringify(off)).not.toContain('xz_pocket_v1');
  expect(JSON.stringify(off)).toContain('独立条目');
});

it('预览将外部消息和卡名作为文本处理',()=>{
  const html = pocketPreview(pocket,['[私信] 来信｜</script><script>window.attacked=true</script>']);
  expect(html.match(/<\/script>/g)).toHaveLength(1);
  expect(html).not.toContain('<script>alert');
});
