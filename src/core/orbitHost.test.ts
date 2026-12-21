import { describe, expect, it } from 'vitest';
import { emptyOrbit, undoLastOrbitBatch } from './orbit';
import { createEmptyStarMemArchive } from './starmem';
import { archiveFor, planOrbitTurn } from './orbitHost';
const scope = { avatar: 'Lin.png', fileName: '春分', user: '我', main: '阿林' };
const state = emptyOrbit();
state.actors = [{ name: '掌柜', place: '渡口', goal: '寻人', paused: false }];
state.actorProfiles = { 掌柜: { task: { title: '寻人', stages: ['问船家', '进城'], results: [] } } };
const chat = [{ mes: '天色暗了。' }, { mes: '只有玩家看见的字条', is_user: true }, { mes: '阿林点灯。' }];
const answer = JSON.stringify({ action: '私下向船家打听了行踪', where: '渡口', isSecret: true,
  actedStage: '问船家', outcome: 'completed' });

describe('Astra 托管与星轨共用推演规则', () => {
  it('仅按已知信息推演，保留时间、任务与撤回，不写星忆', () => {
    const memory = createEmptyStarMemArchive(archiveFor(scope).key);
    memory.lastRecordedFloor = 2;
    memory.stage.present = ['阿林'];
    memory.stage.date = '2031-08-09';
    memory.knowing = ['掌柜', '阿林'].map((holder, n) => ({ id: holder, holder,
      fact: n ? '信中有机关' : '河上有船', certainty: '确知', floor: 1, source: '' }));
    const before = JSON.stringify(memory);
    const turn = planOrbitTurn(state, chat, memory, scope, 2, true, 100);
    const req = turn.request!;
    expect(req.user).toContain('河上有船');
    expect(req.user).toContain('2031-08-09');
    expect(req.user).not.toMatch(/字条|机关|进城/);
    const saved = req.finish(answer, 12, 71);
    expect(saved.moves[0]).toMatchObject({ floor: 2, visible: false, time: '2031-08-09' });
    expect(saved.facts).toHaveLength(1);
    expect(saved.grants?.map(g => g.holder)).toEqual(['掌柜']);
    expect(saved.actorProfiles?.掌柜?.task?.results).toEqual([saved.facts![0]!.id]);
    const next = planOrbitTurn(saved, chat, memory, scope, 2, true, 200).request!;
    expect(JSON.parse(next.user).actor.task.stage).toBe('进城');
    expect(undoLastOrbitBatch(saved).state.actorProfiles?.掌柜?.task?.results).toEqual([]);
    expect(JSON.stringify(memory)).toBe(before);
  });
  it('剧情步频、同楼去重与改档保护', () => {
    expect(planOrbitTurn(state, chat, null, scope, 2, false, 1).request).toBeUndefined();
    const result = planOrbitTurn(state, chat, null, scope, 1, false, 2).request!.finish(answer, 1, 9);
    expect(planOrbitTurn(result, chat, null, scope, 1, false, 3).request).toBeUndefined();
    expect(() => planOrbitTurn(result, [...chat.slice(0, 2), { mes: '改写后的回复' }], null, scope, 1, true, 4)).toThrow();
    expect(() => planOrbitTurn(result, chat, null, { ...scope, fileName: '另一分支' }, 1, true, 4)).toThrow();
  });
  it('跳过在场、暂停、系统和玩家末楼，拒绝错档记忆及无效回复', () => {
    const memory = createEmptyStarMemArchive(archiveFor(scope).key);
    memory.lastRecordedFloor = 2;
    memory.stage.present = ['掌柜'];
    expect(planOrbitTurn(state, chat, memory, scope, 1, true, 2).request).toBeUndefined();
    expect(planOrbitTurn({ ...state, pausedNames: ['掌柜'] }, chat, null, scope, 1, true, 2).request).toBeUndefined();
    for (const last of [{ is_user: true }, { is_system: true }])
      expect(planOrbitTurn(state, [...chat, { ...last, mes: '停' }], null, scope, 1, true, 2).request).toBeUndefined();
    memory.chatKey = '别的存档';
    expect(() => planOrbitTurn(state, chat, memory, scope, 1, true, 2)).toThrow();
    expect(() => planOrbitTurn(state, chat, null, scope, 1, true, 2).request!.finish('{}', 0, 0)).toThrow();
  });
});
