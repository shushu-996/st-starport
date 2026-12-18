import { afterEach, expect, it, vi } from 'vitest';
import { applyChatMvuSnapshotToFloor, captureVariableTarget, deleteScopeVarAtPath, replayMvuFromFloorToLatest, replaceScopeTreeJson, writeScopeVarAtPath } from './mvuControl';

afterEach(() => vi.unstubAllGlobals());

function fixture() {
  const row = { swipe_id: 0, mes: '原来的回复', variables: { stat_data: { score: 3 } } };
  const context = {
    chat: [row], characterId: 0, characters: [{ avatar: 'a.png' }], groupId: '',
    chatMetadata: { variables: { score: 1 } },
    getCurrentChatId: () => 'old',
    extensionSettings: { starmap_tools: { mvuSnapshots: {
      'char:a.png::old': [{ id: 'one', statData: { score: 8 } }],
    } } },
  };
  vi.stubGlobal('window', { SillyTavern: { getContext: () => ({ ...context }) } });
  return { context, row };
}

it.each(['原地修改变量', '换对话', '换人', '切回复', '删楼', '同楼换消息', '编辑正文', '新增回复'])(
  '确认弹窗打开后发生%s，不将答复写到新内容', change => {
    const { context, row } = fixture();
    const valid = captureVariableTarget('message', 0);
    expect(valid()).toBe(true);
    if (change === '原地修改变量') row.variables.stat_data.score = 9;
    if (change === '换对话') context.getCurrentChatId = () => 'new';
    if (change === '换人') context.characters[0].avatar = 'b.png';
    if (change === '切回复') row.swipe_id = 1;
    if (change === '删楼') context.chat.pop();
    if (change === '同楼换消息') context.chat[0] = { ...row };
    if (change === '编辑正文') row.mes = '新内容';
    if (change === '新增回复') context.chat.push({ ...row });
    expect(valid()).toBe(false);
  },
);

it('聊天变量也能检查等待期间的原地修改', () => {
  const { context } = fixture();
  const valid = captureVariableTarget('chat', null);
  expect(valid()).toBe(true);
  context.chatMetadata.variables.score = 2;
  expect(valid()).toBe(false);
});

it('指定楼层消失时写入、删除、整树覆盖和快照读档都不能回退到最新楼', async () => {
  const { row } = fixture();
  const target = { scope: 'message' as const, floorIdx: 1, path: 'score', propagateForward: false };
  await expect(writeScopeVarAtPath({ ...target, value: 9 })).rejects.toThrow('目标楼层');
  await expect(deleteScopeVarAtPath(target)).rejects.toThrow('目标楼层');
  await expect(replaceScopeTreeJson({ ...target, jsonText: '{}' })).rejects.toThrow('目标楼层');
  await expect(applyChatMvuSnapshotToFloor('one', 1)).rejects.toThrow('目标楼层');
  expect(row.variables.stat_data.score).toBe(3);
});

it('顺延删除和重演检查整个写入范围，单楼操作只核对该楼', () => {
  const { context, row } = fixture();
  context.chat.push(structuredClone(row), structuredClone(row));
  const one = captureVariableTarget('message', 0);
  const range = captureVariableTarget('message', 0, true);
  expect(range()).toBe(true);
  context.chat[1].variables.stat_data.score++;
  expect(one()).toBe(true);
  expect(range()).toBe(false);
  expect(range(0)).toBe(true);
  expect(range(1)).toBe(false);
  expect(range(2)).toBe(true);
});

it('重演期间其他任务写入同一楼，停止并保留更新后的变量', async () => {
  const { context, row } = fixture();
  const target = structuredClone(row);
  context.chat.push(target);
  const replaceMvuData = vi.fn();
  Object.assign(window, { Mvu: {
    parseMessage: async () => { target.variables.stat_data.score = 12; return { stat_data: { score: 4 } }; },
    replaceMvuData,
  } });
  await expect(replayMvuFromFloorToLatest(0)).rejects.toThrow('已停止重演');
  expect(replaceMvuData).not.toHaveBeenCalled();
  expect(target.variables.stat_data.score).toBe(12);
});

it('正常重演能逐楼继续，上一楼自己的写入不会被误判为冲突', async () => {
  const { context, row } = fixture();
  context.chat.push(structuredClone(row), structuredClone(row));
  const replaceMvuData = vi.fn(async (data, opts) => { context.chat[opts.message_id].variables = data; });
  Object.assign(window, { Mvu: {
    parseMessage: async (_text: string, prev: typeof row.variables) => ({ stat_data: { score: prev.stat_data.score + 1 } }),
    replaceMvuData,
  } });
  await expect(replayMvuFromFloorToLatest(0)).resolves.toEqual({ replayedFloors: 2 });
  expect(context.chat.map(x => x.variables.stat_data.score)).toEqual([3, 4, 5]);
});

it('正常顺延删除能跳过空楼层并保留其他变量', async () => {
  const { context, row } = fixture();
  context.chat.push(structuredClone(row), structuredClone(row), structuredClone(row));
  context.chat.forEach((msg, i) => Object.assign(msg.variables.stat_data, { other: i + 1 }));
  Reflect.deleteProperty(context.chat[2], 'variables');
  const update = vi.fn(async (apply, target) => {
    const msg = context.chat[target.message_id];
    msg.variables = apply(msg.variables);
  });
  Object.assign(window, { TavernHelper: { updateVariablesWith: update } });
  await expect(deleteScopeVarAtPath({
    scope: 'message', floorIdx: 1, path: 'score', propagateForward: true,
  })).resolves.toEqual({ updatedFloors: 2 });
  expect(context.chat[0].variables.stat_data).toEqual({ score: 3, other: 1 });
  expect(context.chat[1].variables.stat_data).toEqual({ other: 2 });
  expect(context.chat[2].variables).toBeUndefined();
  expect(context.chat[3].variables.stat_data).toEqual({ other: 4 });
});
