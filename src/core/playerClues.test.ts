import { describe, expect, it } from 'vitest';
import { createEmptyStarMemArchive } from './starmem';
import { emptyOrbit, type OrbitFact } from './orbit';
import { playerMemories, surfacedFloors } from './playerClues';

describe('星仔只读查询', () => {
  it('只返回当前玩家与公开确知的正文、楼号，跳过已修改和超前记录', () => {
    const a = createEmptyStarMemArchive('chat');
    a.lastRecordedFloor = 5;
    a.knowing = ['众人', '掌柜', '阿林、掌柜', '阿林', '阿林', '阿林', '阿林'].map((holder, floor) => ({
      id: String(floor), holder, floor, source: '不能透露的来源', fact: '记录' + floor,
      certainty: floor === 3 ? '推测' : floor === 4 ? '误解' : '确知',
    }));
    expect(playerMemories(a, '阿林', 5)).toEqual([{ floor: 2, text: '记录2' }, { floor: 0, text: '记录0' }]);
    expect(playerMemories(a, '阿林', null).map(k => k.floor)).toEqual([5, 2, 0]);
    expect(playerMemories(a, '', null)).toEqual([]);
    expect(playerMemories(a, '阿', null)).toEqual([{ floor: 0, text: '记录0' }]);
  });

  it('只返回已在正文浮现的楼号，不能据此读取事件摘要或幕后细节', () => {
    const state = emptyOrbit();
    const fact = { floor: 1, stamp: 101, confirmedFloor: 2, confirmedStamp: 102, origin: 'orbit',
      lifecycle: 'confirmed', summary: '秘密', isSecret: false } as OrbitFact;
    state.facts = [fact, fact, { ...fact, confirmedFloor: 3, confirmedStamp: 103, isSecret: true },
      { ...fact, confirmedFloor: 4, confirmedStamp: 104, lifecycle: 'occurred' },
      { ...fact, confirmedFloor: 5, confirmedStamp: 106 }, { ...fact, confirmedFloor: 6, confirmedStamp: 106, stamp: 0 }];
    expect(surfacedFloors(state, n => n + 100)).toEqual([2]);
    expect(surfacedFloors(state, n => n === 1 ? 999 : n + 100)).toEqual([]);
  });
});
