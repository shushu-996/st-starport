import {describe,expect,it} from 'vitest';
import {buildStarMemInjectionPrompts,createEmptyStarMemArchive,normalizeStarMemConfig,STAR_MEM_SEND_MODULES,type StarMemModuleSend} from './starmem';

const make=()=>{
 const a=createEmptyStarMemArchive('demo','甲');
 a.lastRecordedFloor=30;
 a.stage.location='竹林原地';a.stage.situation='荷叶舟轶事';a.stage.date='2026-06-01';a.stage.present=['甲','玩家'];
 a.stage.milestones=[{id:'m',event:'丙承诺月底交信',date:'2026-06-30'}];
 a.characters['甲']={name:'甲',identity:'指印鉴定师',currentMood:'等待来客',attitudeToUser:'防备又好奇',
   unresolvedMind:'',relations:{乙:'多年同袍'},recentAnswered:[],updatedFloor:30,
   memories:[{id:'old-role',floor:4,summary:'捡到一把铜扇',detail:'捡到一把铜扇',pinned:true}]};
 a.timeline=[{id:'h',floor:13,time:'',location:'',present:['甲'],summary:'处置风波事件',cause:'',effect:''}];
 a.knowing=[{id:'k',holder:'甲',floor:4,fact:'只有甲知道桐木匣',source:'',certainty:'确知'}];
 return a;
};
const config=(patch:Partial<StarMemModuleSend>={})=>normalizeStarMemConfig({
 enableStaticEpoch:false,maxDynamicTokens:0,
 moduleSend:{...normalizeStarMemConfig({}).moduleSend,...patch}
});
const build=(a:ReturnType<typeof make>,c:ReturnType<typeof config>)=>buildStarMemInjectionPrompts(a,{
  config:c,userName:'玩家',mainCharName:'甲',latestUserInput:'你记得吗？',latestChatFloor:35,
  semanticDocs:[
    {docKey:'mem:甲:old-role',hash:1,kind:'char-mem',owner:'甲',floor:4,text:'捡到一把铜扇'},
    {docKey:'rel:甲:old',hash:2,kind:'rel-change',owner:'甲',floor:4,text:'一度敌对态度',relCertainty:'客观事实'},
    {docKey:'tl:h',hash:3,kind:'timeline',owner:'',floor:13,text:'处置风波事件'},
  ],
  semanticScores:new Map([['mem:甲:old-role',0.95],['rel:甲:old',0.9],['tl:h',0.88]]),
});
describe('独立模块发送',()=>{
 it('旧配置缺少开关时默认全打开；序列化及未知键不破坏用户设置',()=>{
   const old=normalizeStarMemConfig({});
   expect(STAR_MEM_SEND_MODULES.every(k=>old.moduleSend[k])).toBe(true);
   expect(normalizeStarMemConfig(JSON.parse(JSON.stringify(config({stage:false})))).moduleSend.stage).toBe(false);
 });
 it('舞台与重要约定可独立发送，原始档案不变，知情边界继续保留',()=>{
   const a=make();const originally=JSON.stringify(a);
   const stateOff=build(a,config({stage:false}));
   expect(stateOff.statePrompt).not.toContain('竹林原地');
   expect(stateOff.statePrompt).not.toContain('<当前舞台>');
   expect(stateOff.statePrompt).toContain('<重要约定与日程>');
   expect(stateOff.statePrompt).toContain('丙承诺月底交信');
   expect(stateOff.statePrompt).toContain('信息知情边界');
   const datesOff=build(a,config({milestones:false}));
   expect(datesOff.statePrompt).toContain('竹林原地');
   expect(datesOff.dynamicPrompt).not.toContain('丙承诺月底交信');
   expect(JSON.stringify(a)).toBe(originally);
 });
 it('叠加关闭人物关系、亲历、剧情时也不从语义召回发同一个模块；人物状态与约定不受影响',()=>{
   const a=make();const p=build(a,config({relationships:false,characterMemories:false,timeline:false}));
   for(const hidden of ['防备又好奇','多年同袍','一度敌对态度','捡到一把铜扇','处置风波事件'])expect(p.dynamicPrompt).not.toContain(hidden);
   expect(p.dynamicPrompt).toContain('指印鉴定师');
   expect(p.dynamicPrompt).toContain('丙承诺月底交信');
   const stateOff=build(a,config({characterState:false}));
   expect(stateOff.dynamicPrompt).not.toContain('指印鉴定师');
   expect(stateOff.dynamicPrompt).toContain('多年同袍');
 });
 it('关闭剧情纪要同时不发已冻结章节；古法原行为不被破坏',()=>{
   const a=make();
   a.frozenStaticBlock='冻结卷宗文本';a.frozenThroughFloor=15;
   expect(build(a,{...config(),enableStaticEpoch:true}).staticPrompt).toContain('冻结卷宗文本');
   expect(build(a,{...config({timeline:false}),enableStaticEpoch:true}).staticPrompt).toBe('');
   const before=build(a,{...config(),recordEngine:'classic-summary'});
   const after=build(a,{...config({stage:false,milestones:false,timeline:false,characterState:false}),recordEngine:'classic-summary'});
   expect(after).toEqual(before);
 });
});
