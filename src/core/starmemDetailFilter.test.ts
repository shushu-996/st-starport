import { describe, expect, it, vi } from 'vitest';
import { detectStarMemDetailTitles, parseStarMemDetailTitles, stripStarMemDetailsByTitle } from './starmemDetailFilter';
import { cleanFloorProseForScribe, normalizeStarMemConfig } from './starmem';
import { bindStarMemFilter, resolveStarMemFilter, saveStarMemFilterProfile, starMemFilterFingerprint } from './starmemFilters';
import { collectCleanChatFloors, detectLatestAiFloorDetailTitles, previewLatestAiFloorCleaned } from '../tools/starmem/engine';

describe('按折叠标题排除',()=>{
  const inner='<details><summary>侧栏</summary>背景一条</details>';
  const outer='<DETAILS data-hint="a>b"> <!--注释--> <summary><b>角色</b>&nbsp;状态</summary>好感+5'+inner+'原小说小片段</DETAILS>';
  it('按文本精确命中，处理属性、嵌套标签与实体；不会碰相似名称',()=>{
    const other='<details><summary>角色 状态合集</summary>保留正文</details>';
    const raw='正文甲'+outer+other+'正文乙';
    expect(detectStarMemDetailTitles(raw)).toEqual(['角色 状态','侧栏','角色 状态合集']);
    const out=stripStarMemDetailsByTitle(raw,'角色　状态');
    expect(out).toBe('正文甲\n'+other+'正文乙');
    const innerOnly=stripStarMemDetailsByTitle(raw,'侧栏');
    expect(innerOnly).toContain('好感+5');expect(innerOnly).toContain('原小说小片段');expect(innerOnly).not.toContain('背景一条');
    expect(cleanFloorProseForScribe(raw)).toContain('好感+5');
  });
  it('不破坏未闭合、不是首个摘要、代码围栏、注释或普通文本里的折叠',()=>{
    const raw='<!--'+outer+'-->\n~~~html\n'+outer+'\n~~~\n'
      +'<code>'+outer+'</code><details>正文先到<summary>角色 状态</summary>保留</details>'
      +'<details><summary>角色 状态</summary>未闭合'+inner;
    expect(detectStarMemDetailTitles(raw)).toEqual(['侧栏']);
    expect(stripStarMemDetailsByTitle(raw,'角色 状态')).toBe(raw);
    expect(stripStarMemDetailsByTitle('<details><summary>角色 状态</summary>留下</detail>','角色 状态')).toContain('留下');
    expect(parseStarMemDetailTitles('   角色 状态\n角色　状态\n侧栏').join('|')).toBe('角色 状态|侧栏');
  });
  it('按当前绑定方案实际送检；检测最新 AI，本楼草稿不自动过滤，不动原话',()=>{
    const raw='她真的为伙伴治疗了伤口。'+outer;
    const key='["openai","模拟预设"]';
    const baseline=normalizeStarMemConfig({});
    const candidate=saveStarMemFilterProfile(baseline,{id:'clean',name:'折叠实验',excludeTags:'',extractTags:'',excludeRegex:'',excludeDetailTitles:'角色 状态'});
    expect(starMemFilterFingerprint(resolveStarMemFilter(candidate,key))).not.toBe(starMemFilterFingerprint(resolveStarMemFilter(baseline,key)));
    const cfg={...bindStarMemFilter(candidate,key,'clean'),filterSelection:null};
    const chat=[{mes:'旧回复'+inner,is_user:false},{mes:raw,is_user:false},{mes:'用户新发言'+outer,is_user:true}];
    const host={chat,mainApi:'openai',extensionSettings:{starmap_tools:{starMem:baseline}},getPresetManager:()=>({getSelectedPresetName:()=> '模拟预设'})};
    vi.stubGlobal('window',{SillyTavern:{getContext:()=>host}});
    try {
      expect(detectLatestAiFloorDetailTitles()).toEqual({floor:1,titles:['角色 状态','侧栏']});
      expect(previewLatestAiFloorCleaned()?.cleanedText).toContain('好感+5');
      host.extensionSettings.starmap_tools.starMem=cfg;
      expect(previewLatestAiFloorCleaned()?.cleanedText).toBe('她真的为伙伴治疗了伤口。');
      expect(collectCleanChatFloors()[1]?.text).toBe('她真的为伙伴治疗了伤口。');
      expect(collectCleanChatFloors()[2]?.text).toContain('好感+5');
      expect(chat[1]?.mes).toBe(raw);
    } finally {vi.unstubAllGlobals();}
  });
});
