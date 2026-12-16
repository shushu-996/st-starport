import { describe, expect, it } from 'vitest';
import {
  buildStarMemInjectionPrompts, convertLegacyMemorySourcesToStarMem, createEmptyStarMemArchive,
  horaePromptView, normalizeStarMemArchive, normalizeStarMemConfig, readHoraeTimeline,
} from './starmem';

const chat = [
  {},
  { horae_meta: { timestamp: { story_date: '春月初一', story_time: '午时' },
    events: [{ level: '关键', summary: '城门交付密函' }, { summary: '码头接头' }] } },
  { horae_meta: { _skipHorae: true, event: { summary: '跳过' } } },
  { horae_meta: { event: { summary: '归还玉佩', is_important: true } } },
  { stn_mem_omit: true, horae_meta: { events: [{ summary: '忽略' }] } },
];
const api = (sendTimeline: boolean, enabled = true, injectContext = true) => ({
  isEnabled: () => enabled, getSettings: () => ({ injectContext, sendTimeline }),
});
const archive = () => createEmptyStarMemArchive('chat-a', '阿青');

describe('Horae 事件接管与联动', () => {
  it('保留多事件、旧档、楼层、剧情时间与等级，跳过空值和忽略项', () => {
    expect(readHoraeTimeline(chat).map(e => [e.floor,e.time,e.summary])).toEqual([
      [1,'春月初一 午时','【关键】城门交付密函'], [1,'春月初一 午时','码头接头'], [3,'','【重要】归还玉佩'],
    ]);
    expect(readHoraeTimeline([null, { horae_meta: { events: [null, {}, {summary:' '}] } }])).toEqual([]);
  });

  it('导入不改源数据，重新加载后再次导入仅新增事件', () => {
    const a = archive();
    const before = JSON.stringify(chat);
    const r = convertLegacyMemorySourcesToStarMem({chatMessages:chat}, a);
    expect(r.horae).toEqual({count:3, added:3, first:1, last:3});
    expect(a.lastRecordedFloor).toBe(3);
    const b = normalizeStarMemArchive(a);
    expect(convertLegacyMemorySourcesToStarMem({chatMessages:chat}, b).timelineAdded).toBe(0);
    const next = [...chat, {horae_meta:{event:{summary:'甲'.repeat(500)}}}];
    expect(convertLegacyMemorySourcesToStarMem({chatMessages:next}, b).timelineAdded).toBe(1);
    expect(b.timeline[b.timeline.length - 1]?.summary).toHaveLength(500);
    expect(JSON.stringify(chat)).toBe(before);
  });

  it('默认关闭，缺失或停用时保留迁移档', () => {
    const a = archive();
    expect(normalizeStarMemConfig({}).horaeLive).toBe(false);
    expect(normalizeStarMemConfig({horaeLive:true}).horaeLive).toBe(true);
    expect(horaePromptView(a,chat,false,api(false))).toBe(a);
    convertLegacyMemorySourcesToStarMem({chatMessages:chat},a);
    expect(horaePromptView(a,chat,true)).toBe(a);
    expect(horaePromptView(a,chat,true,api(true,false))).toBe(a);
  });

  it('只读联动按当前聊天重读，切换回复和聊天无残留，不推进记录进度', () => {
    const a = archive();
    const before = JSON.stringify(a);
    const view = horaePromptView(a,chat,true,api(false));
    const prompts = buildStarMemInjectionPrompts(view, {
      config:normalizeStarMemConfig({}), userName:'我', mainCharName:'阿青', latestUserInput:'玉佩',
    });
    expect(prompts.dynamicPrompt).toContain('归还玉佩');
    expect(JSON.stringify(a)).toBe(before);
    expect(horaePromptView(a,[],true,api(false)).timeline).toEqual([]);
    const swipe = [{horae_meta:{event:{summary:'另一个回复'}}}];
    expect(horaePromptView(a,swipe,true,api(true,true,false)).timeline.map(t=>t.summary)).toEqual(['另一个回复']);
  });

  it('Horae 发送轨迹时排除已导入的动态和冻结事件，保留星忆自己的事件', () => {
    const a = archive();
    a.frozenThroughFloor=1;
    convertLegacyMemorySourcesToStarMem({chatMessages:chat},a);
    a.timeline.push({...a.timeline[0]!, id:'native', summary:'原有记忆'});
    expect(a.frozenStaticBlock).toContain('密函');
    for (const live of [true,false]) {
      const view = horaePromptView(a,chat,live,api(true));
      expect(view.timeline.map(t=>t.id)).toEqual(['native']);
      expect(view.frozenStaticBlock).not.toContain('密函');
      expect(view.frozenStaticBlock).toContain('原有记忆');
    }
    expect(a.timeline).toHaveLength(4);
    expect(horaePromptView(a,chat,true,api(false)).timeline).toHaveLength(4);
  });
});
