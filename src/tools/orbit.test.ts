import { describe, expect, it, vi } from 'vitest';
import { createEmptyStarMemArchive } from '../core/starmem';
import { starMemActiveArchive } from './starmem/engine';
import { analyzeForegroundScene, selectOrbitSurfacingCues, sameExactLocation, emptyOrbit, perspective, orbitTimelineEvents, orbitElapsedDays } from '../core/orbit';
import {
  advance,
  runWorldClock,
  replyCount,
  updateOrbitActorOverrides,
  deleteOrbitEvent,
  updateOrbitEvent,
  getOrbitGlobalConfig,
  installOrbit,
  interceptGenerationForOrbit,
  orbitBusy,
  orbitError,
  orbitNotice,
  orbitScene,
  previewOrbitSurfacingCues,
  readOrbit,
  saveOrbit,
  undoOrbit,
  updateOrbitGlobalConfig,
} from './orbit';

const mock = vi.hoisted(() => ({
  id: 'A',
  ask: vi.fn(),
  endpoint: vi.fn<() => unknown>(() => ({ rawUrl: 'https://sub.example/v1', model: 'sub-mini' })),
  events: {} as Record<string, (floor: number) => void>,
  host: {
    name1: '玩家',
    name2: '主角',
    extensionSettings: {} as Record<string, unknown>,
    saveSettingsDebounced: vi.fn(),
    chat: [{ mes: '仅主线可见', is_user: false }] as Array<{
      mes: string;
      is_user: boolean;
      is_system?: boolean;
      send_date?: string;
      swipe_id?: number;
    }>,
    chatMetadata: {} as Record<string, unknown>,
    saveMetadataDebounced: vi.fn(),
    setExtensionPrompt: vi.fn(),
    getCurrentChatId: () => mock.id,
    eventTypes: {
      CHAT_CHANGED: 'switch',
      MESSAGE_RECEIVED: 'reply',
      MESSAGE_DELETED: 'delete',
      MESSAGE_SWIPED: 'swipe',
      MESSAGE_EDITED: 'edit',
    },
    eventSource: {
      on: (key: string, fn: (floor: number) => void) => {
        mock.events[key] = fn;
      },
    },
  },
}));

vi.mock('./starmem/engine', () => ({
  starMemActiveArchive: { value: null },
  currentStarMemChatKey: () => mock.id,
}));
vi.mock('../st/st', () => ({
  ctx: () => mock.host,
  currentCharacter: () => ({ avatar: 'card' }),
}));
vi.mock('./studio/apiVault', () => ({
  ensureApiVaultLoaded: async () => {},
}));
vi.mock('./illust/engine', () => ({
  resolveSubApiEndpoint: () => mock.endpoint(),
  callDirectorModel: mock.ask,
}));

describe('星轨运行时：存档隔离、回退、预算守卫与自然回流拦截', () => {
  it('仅从开启后计数；副 API 不收正文，删楼回退，切档丢弃迟到结果', async () => {
    mock.host.extensionSettings = {};
    mock.endpoint.mockReturnValue({ rawUrl: 'https://sub.example/v1', model: 'sub-mini' });
    installOrbit();
    const state = {
      ...emptyOrbit(),
      actors: [{ name: '甲', goal: '进城', place: '村口', paused: false }],
      interval: 2,
      start: 1,
      channel: 'vault:1',
    };
    saveOrbit(state);
    const turn = () => {
      mock.host.chat.push({ mes: '仅主线可见', is_user: false });
      mock.events.reply(mock.host.chat.length - 1);
    };
    turn();
    expect(orbitBusy.value).toBe(false);
    mock.ask.mockResolvedValueOnce('{"where":"城门","action":"抵达城门"}');
    turn();
    await vi.waitFor(() => expect(readOrbit().moves).toHaveLength(1));
    expect(mock.ask.mock.calls[0][1]).not.toContain('仅主线可见');
    expect(mock.ask.mock.calls[0][3]).toMatchObject({ isolateStory: true, channelChoiceId: 'vault:1' });
    mock.host.chat.pop();
    mock.events.delete(2);
    expect(readOrbit().moves).toHaveLength(0);
    let resolve!: (text: string) => void;
    mock.ask.mockReturnValueOnce(
      new Promise<string>((done) => {
        resolve = done;
      }),
    );
    turn();
    await vi.waitFor(() => expect(mock.ask).toHaveBeenCalledTimes(2));
    mock.id = 'B';
    mock.host.chatMetadata = {};
    mock.events.switch(0);
    resolve('{"where":"茶馆","action":"喝茶"}');
    await Promise.resolve();
    expect(mock.host.chatMetadata).toEqual({});
    expect(orbitBusy.value).toBe(false);
  });

  it('无手填人物时按星忆选人；排除玩家、别名在场者与其他存档，返场后停止', async () => {
    mock.ask.mockReset();
    mock.host.extensionSettings = {};
    mock.id = 'auto';
    mock.host.chatMetadata = {};
    mock.host.chat = [{ mes: '开场', is_user: false }];
    installOrbit();
    const archive = createEmptyStarMemArchive('auto');
    for (const name of ['玩家', '主角', '林七']) {
      archive.characters[name] = {
        name,
        identity: '茶商',
        currentMood: '',
        attitudeToUser: '',
        unresolvedMind: name + '的心事',
        recentAnswered: [],
        relations: {},
        memories: [],
        updatedFloor: 1,
        aliases: name === '主角' ? ['小主'] : [],
      };
    }
    archive.stage.present = ['小主'];
    archive.stage.time = '午后';
    archive.timeline = [
      { id: '1', floor: 0, time: '晨', location: '茶馆', present: ['林七'], summary: '旁人秘密', cause: '', effect: '' },
    ];
    starMemActiveArchive.value = archive;
    saveOrbit({ ...emptyOrbit(), interval: 3, start: 1, channel: 'vault:1', followMemory: true });
    const turn = () => {
      mock.host.chat.push({ mes: '聊天正文', is_user: false });
      mock.events.reply(mock.host.chat.length - 1);
    };
    mock.ask.mockResolvedValue('{"where":"茶馆","action":"查账"}');
    turn();
    turn();
    expect(orbitBusy.value).toBe(false);
    turn();
    await vi.waitFor(() => expect(readOrbit().moves).toHaveLength(1));
    const input = mock.ask.mock.calls[0][1];
    expect(JSON.parse(input)).toMatchObject({ time: '午后', actor: { name: '林七', place: '茶馆' } });
    expect(input).not.toMatch(/聊天正文|旁人秘密|玩家的心事|主角的心事/);
    expect(readOrbit().actors).toEqual([]);
    archive.stage.present.push('林七');
    turn();
    turn();
    turn();
    expect(orbitBusy.value).toBe(false);
    archive.stage.present = ['小主'];
    archive.chatKey = 'other';
    turn();
    expect(orbitBusy.value).toBe(false);
    expect(mock.ask).toHaveBeenCalledTimes(1);
  });

  it('一次全局配置跨存档自动生效；同地群像双步隔离调用、重抽回滚、分支继承与跨档防污染', async () => {
    mock.ask.mockReset();
    mock.host.extensionSettings = {};
    mock.id = 'save_main';
    mock.host.chatMetadata = {};
    mock.host.chat = [{ mes: '序章：临安风云', is_user: false, swipe_id: 0 }];
    installOrbit();

    // 全局配置一次副 API 与 2 楼步频，新存档无需逐档配置即可自动运行
    updateOrbitGlobalConfig({
      enabled: true,
      channel: 'vault:shared',
      interval: 2,
      perTurnCallLimit: 2,
      ensembleEnabled: true,
      dailyCallLimit: 2,
    });
    expect(getOrbitGlobalConfig().channel).toBe('vault:shared');

    const archive = createEmptyStarMemArchive('save_main');
    archive.stage.present = ['主角'];
    archive.stage.location = '皇城内院';
    archive.stage.time = '黄昏';
    archive.characters['沈砚'] = {
      name: '沈砚',
      identity: '大理寺少卿',
      currentMood: '冷静',
      attitudeToUser: '',
      unresolvedMind: '私下持有密旨（沈砚独有秘密）',
      recentAnswered: [],
      relations: { 苏月: '同查旧案' },
      memories: [{ id: 'm1', floor: 0, summary: '抵达码头', detail: '' }, { id: 'm2', floor: 0, summary: '查看船只', detail: '' }],
      updatedFloor: 0,
    };
    archive.characters['苏月'] = {
      name: '苏月',
      identity: '漕帮账房',
      currentMood: '警惕',
      attitudeToUser: '',
      unresolvedMind: '暗藏漕帮假账底本（苏月独有秘密）',
      recentAnswered: [],
      relations: { 沈砚: '互相试探' },
      memories: [{ id: 'm3', floor: 0, summary: '驻守码头', detail: '' }, { id: 'm4', floor: 0, summary: '清点货箱', detail: '' }],
      updatedFloor: 0,
    };
    archive.timeline = [
      { id: 't0', floor: 0, time: '申时', location: '城南码头', present: ['沈砚', '苏月'], summary: '同在码头', cause: '', effect: '' },
    ];
    starMemActiveArchive.value = archive;

    mock.ask
      .mockResolvedValueOnce(
        JSON.stringify({
          where: '城南码头',
          activity: 'social',
          outcome: 'progress',
          action: '沈砚向苏月询问昨夜货船去向',
          utteranceToPartner: '昨夜第三艘漕船去了何处？',
          surfacingChannel: 'rumor',
        }),
      )
      .mockResolvedValueOnce(
        JSON.stringify({
          where: '城南码头',
          activity: 'social',
          outcome: 'progress',
          action: '苏月谨慎答复只见空船南下',
          relationDelta: { target: '沈砚', attitude: '戒备加深', trustDelta: -1 },
        }),
      );

    mock.host.chat.push({ mes: '第一轮主线对话（玩家私密谈话绝不可泄露）', is_user: false, swipe_id: 0 });
    mock.events.reply(1);
    mock.host.chat.push({ mes: '第二轮主线对话', is_user: false, swipe_id: 0 });
    mock.events.reply(2);

    await vi.waitFor(() => expect(readOrbit().facts).toHaveLength(2));
    expect(mock.ask).toHaveBeenCalledTimes(2);
    expect(getOrbitGlobalConfig().usage.calls).toBe(2);
    // 验证双步群像隔离：第一步不含苏月独有秘密，第二步不含沈砚独有秘密，且均不含主线私密正文
    const call1Payload = String(mock.ask.mock.calls[0][1]);
    const call2Payload = String(mock.ask.mock.calls[1][1]);
    expect(call1Payload).not.toContain('苏月独有秘密');
    expect(call2Payload).not.toContain('沈砚独有秘密');
    expect(call1Payload).not.toContain('玩家私密谈话');
    expect(call2Payload).toContain('昨夜第三艘漕船去了何处');

    // 验证正则/思考块重绘（纯叙事正文未变）不会重复触发推演
    mock.host.chat[2] = { mes: '<think>新增思考折叠</think>第二轮主线对话', is_user: false, swipe_id: 0 };
    mock.events.reply(2);
    expect(mock.ask).toHaveBeenCalledTimes(2);

    // 验证分支存档：克隆 chatMetadata 到新分支 save_branch，保留分支点有效记录；而完全无关的新存档则彻底隔离清空
    const clonedMeta = JSON.parse(JSON.stringify(mock.host.chatMetadata));
    mock.id = 'save_unrelated';
    mock.host.chat = [{ mes: '另一张存档的全新开场', is_user: false, swipe_id: 9 }];
    mock.host.chatMetadata = JSON.parse(JSON.stringify(clonedMeta));
    expect(readOrbit().facts).toEqual([]);

    // 切回原存档并重抽第 2 楼（swipe_id 变化）：自动回滚第 2 楼产生的群像事件与关系变更
    mock.id = 'save_main';
    mock.host.chat = [
      { mes: '序章：临安风云', is_user: false, swipe_id: 0 },
      { mes: '第一轮主线对话（玩家私密谈话绝不可泄露）', is_user: false, swipe_id: 0 },
      { mes: '重抽后的全新第二轮剧情', is_user: false, swipe_id: 1 },
    ];
    mock.host.chatMetadata = clonedMeta;
    mock.events.swipe(2);
    expect(readOrbit().facts).toHaveLength(0);
    expect(readOrbit().relations).toHaveLength(0);
  });

  it('严禁回退主 API、不静默吞掉副 API 错误、支持每日预算阻断与生成拦截器动态回流', async () => {
    mock.ask.mockReset();
    mock.host.setExtensionPrompt.mockClear();
    mock.id = 'err_and_budget';
    mock.host.chatMetadata = {};
    mock.host.chat = [{ mes: '客栈大堂众人闲谈', is_user: false }];
    starMemActiveArchive.value = null;
    installOrbit();

    saveOrbit({
      ...emptyOrbit('err_and_budget'),
      actors: [{ name: '赵捕头', place: '悦来客栈', goal: '巡查', paused: false }],
    });

    // 1. 显式拒绝主 API（st-main），绝不回退，错误透明暴露
    updateOrbitGlobalConfig({ channel: 'st-main', enabled: true, interval: 1, dailyCallLimit: 100 });
    await advance('赵捕头');
    expect(mock.ask).not.toHaveBeenCalled();
    expect(orbitError.value).toContain('不会回退到主 API');
    expect(readOrbit().logs?.at(-1)?.status).toBe('error');

    // 2. 副 API 请求报错时不静默吞错，写入 orbitError 与错误日志
    updateOrbitGlobalConfig({ channel: 'vault:ok', enabled: true, interval: 1, dailyCallLimit: 100 });
    mock.ask.mockRejectedValueOnce(new Error('HTTP 503：上游副模型网关繁忙'));
    await advance('赵捕头');
    expect(orbitError.value).toContain('HTTP 503');
    expect(readOrbit().logs?.at(-1)?.detail).toContain('HTTP 503');

    // 3. 正常推演一条客栈同地线索，通过 interceptGenerationForOrbit 动态回流，quiet 模式自动清空不注入，且支持一键撤回
    mock.ask.mockResolvedValueOnce(
      JSON.stringify({
        where: '悦来客栈',
        activity: 'work',
        outcome: 'progress',
        action: '在大堂张贴海捕文书',
        surfacingChannel: 'environment',
      }),
    );
    await advance('赵捕头');
    expect(orbitError.value).toBe('');
    expect(readOrbit().facts).toHaveLength(1);

    await interceptGenerationForOrbit(
      [{ mes: '地点：悦来客栈\n我走下楼梯看向墙面。', is_user: true }],
      'normal',
    );
    const lastNormalPrompt = mock.host.setExtensionPrompt.mock.calls.at(-1)?.[1] as string;
    expect(lastNormalPrompt).toContain('海捕文书');

    await interceptGenerationForOrbit(
      [{ mes: '地点：悦来客栈', is_user: true }],
      'quiet',
    );
    expect(mock.host.setExtensionPrompt.mock.calls.at(-1)?.[1]).toBe('');

    // 4. 每日预算达上限时阻断调用并提示原因
    updateOrbitGlobalConfig({
      dailyCallLimit: 1,
      usage: { date: getOrbitGlobalConfig().usage.date, calls: 1, tokens: 500 },
    });
    await advance('赵捕头');
    expect(orbitNotice.value).toContain('上限');
    expect(readOrbit().logs?.at(-1)?.status).toBe('budget_blocked');

    // 5. 一键撤回恢复至推演前空状态
    expect(undoOrbit()).toBe(true);
    expect(readOrbit().facts).toHaveLength(0);
  });

  it('未启用星忆时也能直接从 chatMetadata 读取小白X与柏宝书中的离场角色推进', async () => {
    mock.id = 'LWB_ONLY_CHAT';
    starMemActiveArchive.value = null;
    mock.host.name1 = '楚曜';
    mock.host.name2 = '陆承月';
    mock.host.chat = [
      { mes: '明园客厅里陆承月正在翻看报表。', is_user: false },
    ];
    mock.host.chatMetadata = {
      extensions: {
        LittleWhiteBox: {
          storySummary: {
            lastSummarizedMesId: 8,
            json: {
              characters: {
                main: [
                  { name: '陆承月', _addedAt: 8 },
                  { name: '楚曜', _addedAt: 8 },
                  { name: '何小煜', role: '何家二少爷', _addedAt: 8 },
                ],
              },
              characterAliases: [{ from: '化骨龙', to: '何小煜', _addedAt: 8 }],
            },
          },
        },
      },
      baibai_book: {
        npcs: [{ name: '许凯文', identity: '首席特助', location: '衡业大厦' }],
      },
    };

    const scene = orbitScene();
    const offscreen = scene.actors.map((a) => a.name);
    expect(offscreen).toContain('何小煜');
    expect(offscreen).toContain('许凯文');
    expect(offscreen).not.toContain('楚曜');
    expect(offscreen).not.toContain('陆承月');
  });
});

it('模型已返回但 JSON 无效时也占用每日调用额度', async () => {
  mock.ask.mockReset().mockResolvedValue('bad json');
  mock.host.extensionSettings = {};
  mock.id = 'quota';
  mock.host.chatMetadata = {};
  mock.host.chat = [{ mes: '开场', is_user: false }];
  starMemActiveArchive.value = null;
  installOrbit();
  saveOrbit({ ...emptyOrbit(), actors: [{ name: '沈砚', goal: '查账', place: '茶馆', paused: false }] });
  updateOrbitGlobalConfig({ channel: 'vault:ok', dailyCallLimit: 1 });
  await advance('沈砚');
  expect(readOrbit().logs?.at(-1)?.status).toBe('error');
  await advance('沈砚');
  expect(mock.ask).toHaveBeenCalledTimes(1);
  expect(getOrbitGlobalConfig().usage.calls).toBe(1);
  expect(readOrbit().logs?.at(-1)?.status).toBe('budget_blocked');
});

it('加载连接时切档，旧档的预算拦截日志不得写入新档', async () => {
  mock.ask.mockReset();
  mock.host.extensionSettings = {};
  mock.id = 'original';
  mock.host.chatMetadata = {};
  mock.host.chat = [{ mes: '开场', is_user: false }];
  starMemActiveArchive.value = null;
  installOrbit();
  const actor = { name: '沈砚', goal: '查账', place: '茶馆', paused: false };
  saveOrbit({ ...emptyOrbit(), actors: [actor] });
  updateOrbitGlobalConfig({
    channel: 'vault:ok', dailyCallLimit: 1,
    usage: { date: getOrbitGlobalConfig().usage.date, calls: 1, tokens: 20 },
  });
  const pending = advance(actor.name);
  mock.id = 'other';
  mock.host.chatMetadata = {};
  saveOrbit({ ...emptyOrbit(), actors: [{ ...actor, name: '林七' }] });
  mock.events.switch(0);
  const before = readOrbit();
  await pending;
  expect(readOrbit()).toEqual(before);
  expect(mock.ask).not.toHaveBeenCalled();
});

const actor = {name: '沈砚', place: '茶馆', goal: '喝茶', paused: false};
it('异地时预览与注入一致', async () => {
  mock.ask.mockReset();
  mock.host.extensionSettings = {};
  mock.id = 'phase';
  mock.host.chatMetadata = {};
  mock.host.chat = [{ mes: '开场', is_user: false }];
  starMemActiveArchive.value = null;
  installOrbit();
  updateOrbitGlobalConfig({channel: 'vault:ok', enabled: true, interval: 2, surfacingEnabled: true});
  saveOrbit({...emptyOrbit(), actors: [actor]});
  mock.ask.mockResolvedValueOnce(JSON.stringify({where: '茶馆', activity: 'work', action: '在茶馆张贴告示', surfacingChannel: 'environment'}));
  await advance(actor.name);
  const chat = [{mes: '地点：山顶哨所\n我反锁了门。', is_user: true}];
  const cues = previewOrbitSurfacingCues(readOrbit(), chat);
  await interceptGenerationForOrbit(chat, 'normal');
  const txt = mock.host.setExtensionPrompt.mock.calls.at(-1)?.[1];
  expect(cues).toHaveLength(0);
  expect(txt).toBe('');
});
it('星忆所知的事实可传给对方', async () => {
  mock.ask.mockReset();
  mock.host.extensionSettings = {};
  mock.id = 'phase';
  mock.host.chatMetadata = {};
  mock.host.chat = [{ mes: '开场', is_user: false }];
  starMemActiveArchive.value = null;
  installOrbit();
  updateOrbitGlobalConfig({channel: 'vault:ok', enabled: true, interval: 2});
  const archive = createEmptyStarMemArchive(mock.id);
  archive.knowing = [{id: 'k1', floor: 0, holder: actor.name, fact: '渡口封了', source: '目击', certainty: '确知'}];
  starMemActiveArchive.value = archive;
  const b = {...actor, name: '林七'};
  saveOrbit({...emptyOrbit(), actors: [actor, b]});
  const seen = perspective(orbitScene(), actor).known.find(k => k.action.includes('渡口'));
  expect(seen).toBeDefined();
  mock.ask.mockResolvedValueOnce(JSON.stringify({where: '茶馆', activity: 'social', action: '向林七传话', spreads: [{factId: seen!.factId, to: b.name}]}));
  await advance(actor.name);
  archive.knowing.unshift({ ...archive.knowing[0], id: 'k0', fact: '城门关闭' });
  const known = perspective(orbitScene(), b).known;
  expect(known.some(k => k.action.includes('城门'))).toBe(false);
  expect(known.some(k => k.action.includes('渡口'))).toBe(true);
  expect(orbitTimelineEvents(readOrbit())).toHaveLength(1);
  expect(archive.timeline).toEqual([]);
  expect(undoOrbit()).toBe(true);
  expect(orbitTimelineEvents(readOrbit())).toEqual([]);
  expect(perspective(orbitScene(), b).known.some(k => k.action.includes('渡口'))).toBe(false);
});

it('剧情跨日识别闰年，时间回退和缺日期不补算', () => {
  expect(orbitElapsedDays('2024年2月28日', '2024-03-01 12:00')).toBe(2);
  expect(orbitElapsedDays('2025-02-29', '2025-03-15')).toBe(0);
  expect(orbitElapsedDays('申时', '子时')).toBe(0);
  expect(orbitElapsedDays('2024-03-01', '2024-02-01')).toBe(0);
});

it('同地第三人仅见公开行动，按指定事项结项，整轮一起撤销', async () => {
  mock.ask.mockReset();
  mock.host.extensionSettings = {};
  mock.id = 'group';
  mock.host.chatMetadata = {};
  mock.host.chat = [{ mes: '开场', is_user: false }];
  starMemActiveArchive.value = null;
  installOrbit();
  updateOrbitGlobalConfig({ channel: 'vault:ok', enabled: true, ensembleEnabled: true, perTurnCallLimit: 3 });
  const actors = ['沈砚', '林七', '苏月'].map(name => ({ ...actor, name, unresolvedItems: ['问路', '取茶'] }));
  saveOrbit({ ...emptyOrbit(), actors });
  mock.ask.mockResolvedValueOnce(JSON.stringify({
    where: '茶馆', action: '拿到茶叶', outcome: 'completed', completedItem: '取茶', utteranceToPartner: '只告诉你暗号',
  })).mockResolvedValueOnce(JSON.stringify({ where: '茶馆', action: '点头' }))
    .mockResolvedValueOnce(JSON.stringify({ where: '茶馆', action: '给茶壶添水' }));
  await advance();
  expect(mock.ask).toHaveBeenCalledTimes(3);
  expect(mock.ask.mock.calls[2][1]).not.toContain('只告诉你暗号');
  expect(mock.ask.mock.calls[2][1]).toContain('拿到茶叶');
  expect(readOrbit().actorProfiles?.['沈砚'].unresolvedItems).toEqual(['问路']);
  expect(readOrbit().moves).toHaveLength(3);
  expect(undoOrbit()).toBe(true);
  expect(readOrbit().moves).toHaveLength(0);
});

describe('星轨多阶段任务', () => {
  const stages = ['查出港记录', '走访船工', '核对密账'];
  const title = '追查货船';
  const task = () => orbitScene().actors.find(a => a.name === actor.name)!.task;
  const run = async (fields: Record<string, unknown>) => {
    mock.ask.mockResolvedValueOnce(JSON.stringify({ where: '茶馆', action: '问到了船名', ...fields }));
    await advance(actor.name);
    expect(orbitError.value).toBe('');
  };

  it('规划、遇阻、恢复、逐步完成并撤销，未来计划不进入他人视角或时间树', async () => {
    mock.ask.mockReset();
    mock.host.extensionSettings = {};
    mock.id = 'tasks';
    mock.host.chatMetadata = {};
    mock.host.chat = [{ mes: '开场', is_user: false }];
    starMemActiveArchive.value = null;
    installOrbit();
    updateOrbitGlobalConfig({ channel: 'vault:ok', enabled: true });
    const other = { ...actor, name: '林七' };
    saveOrbit({ ...emptyOrbit(), actors: [actor, other] });
    await run({ newTask: { title, stages } });
    expect(task()?.results).toEqual([]);
    expect(JSON.stringify(perspective(orbitScene(), other))).not.toContain(title);
    await run({ outcome: 'completed', actedStage: stages[2], newTask: { title: '抢走任务', stages } });
    expect(mock.ask.mock.calls[1][1]).toContain(stages[0]);
    expect(mock.ask.mock.calls[1][1]).not.toContain(stages[2]);
    expect(task()?.title).toBe(title);
    expect(task()?.results).toEqual([]);
    await run({ outcome: 'failed', actedStage: stages[0], action: '账房锁门' });
    expect(task()?.blockedBy).toBe(readOrbit().facts?.at(-1)?.id);
    await run({ outcome: 'completed', actedStage: stages[0], delayFloors: 2 });
    expect(task()?.results).toEqual([]);
    await run({ outcome: 'completed', actedStage: stages[0] });
    expect(task()?.blockedBy).toBeUndefined();
    expect(task()?.results).toHaveLength(1);
    expect(JSON.stringify(orbitTimelineEvents(readOrbit()))).not.toContain(stages[2]);
    await run({ outcome: 'completed', actedStage: stages[1] });
    await run({ outcome: 'completed', actedStage: stages[2] });
    expect(task()?.results).toHaveLength(3);
    expect(undoOrbit()).toBe(true);
    expect(task()?.results).toHaveLength(2);
    const first = task()!.results[0];
    const second = task()!.results[1];
    updateOrbitEvent(second, { summary: '改为查到客船名' });
    const scene = orbitScene();
    expect(perspective(scene, scene.actors.find(a => a.name === actor.name)!).actor)
      .toMatchObject({ task: { previousResult: '改为查到客船名' } });
    deleteOrbitEvent(first);
    expect(task()?.results).toEqual([]);
    await run({ outcome: 'completed', actedStage: stages[0] });
    expect(task()?.results[0]).not.toBe(second);
  });

  it('手填任务不因更换地点重置，拒绝重复阶段，可清空', async () => {
    mock.ask.mockReset();
    mock.host.extensionSettings = {};
    mock.id = 'manual-task';
    mock.host.chatMetadata = {};
    mock.host.chat = [{ mes: '开场', is_user: false }];
    starMemActiveArchive.value = null;
    installOrbit();
    updateOrbitGlobalConfig({ channel: 'vault:ok', enabled: true });
    saveOrbit({ ...emptyOrbit(), actors: [actor] });
    await run({ newTask: { title, stages: ['查账', ' 查账 '] } });
    expect(task()).toBeUndefined();
    updateOrbitActorOverrides(actor.name, { task: { title, stages, results: [] } });
    await run({ outcome: 'completed', actedStage: stages[0] });
    updateOrbitActorOverrides(actor.name, { place: '客栈' });
    expect(task()?.results).toHaveLength(1);
    updateOrbitActorOverrides(actor.name, { task: null });
    expect(task()).toBeUndefined();
  });
});

describe('星轨世界时钟', () => {
  const plan = {
    faction: '漕帮', region: '临安', stages: ['渡口停航', '运费上调'], interval: 2,
    unit: 'reply' as const, destination: '建康', delay: 1,
  };
  function start() {
    mock.ask.mockReset();
    mock.host.extensionSettings = {};
    mock.id = 'world';
    mock.host.chatMetadata = {};
    mock.host.chat = [{ mes: '开场', is_user: false }];
    starMemActiveArchive.value = null;
    installOrbit();
    saveOrbit(emptyOrbit());
    updateOrbitGlobalConfig({ enabled: true, channel: '', interval: 2 });
  }
  function reply(mes: string) {
    mock.host.chat.push({ mes, is_user: false });
    mock.events.reply(mock.host.chat.length - 1);
  }

  it('无人、无副 API 也按正文结算，重复通知不重发，撤回和删楼可重算', () => {
    start();
    runWorldClock(plan);
    expect(orbitTimelineEvents(readOrbit()).map(e => e.summary)).toEqual(['漕帮 · 渡口停航']);
    reply('(OOC: 测试)');
    expect(readOrbit().facts).toHaveLength(1);
    reply('第二日');
    mock.events.reply(2);
    expect(readOrbit().facts?.at(-1)?.where).toBe('建康');
    expect(readOrbit().facts).toHaveLength(2);
    reply('商人抵达');
    expect(replyCount(readOrbit())).toBe(2);
    expect(readOrbit().facts?.at(-1)?.summary).toContain('运费上调');
    expect(undoOrbit()).toBe(true);
    expect(readOrbit().facts).toHaveLength(2);
    mock.host.chat.splice(2);
    mock.events.delete(2);
    expect(readOrbit().facts).toHaveLength(1);
    reply('重来');
    expect(readOrbit().facts).toHaveLength(2);
    deleteOrbitEvent(readOrbit().facts![0].id);
    reply('又一天');
    expect(readOrbit().facts).toEqual([]);
    expect(mock.ask).not.toHaveBeenCalled();
  });

  it('跨日补算、抵达次序与确认楼重抽，不把旧阶段重复送回主线', () => {
    start();
    saveOrbit({ ...emptyOrbit(), time: '2026-12-01' });
    runWorldClock({ ...plan, unit: 'day' });
    const local = analyzeForegroundScene({ location: '临安·码头' });
    const remote = analyzeForegroundScene({ location: '建康·码头' });
    expect(sameExactLocation('东洲·甲城·码头', '东洲·乙城·码头')).toBe(false);
    expect(selectOrbitSurfacingCues(readOrbit(), remote)).toEqual([]);
    saveOrbit({ ...readOrbit(), time: '2026-12-03' });
    reply('天色渐明');
    expect(selectOrbitSurfacingCues(readOrbit(), remote).map(c => c.text).join()).toContain('渡口停航');
    const cues = selectOrbitSurfacingCues(readOrbit(), local);
    expect(cues).toHaveLength(1);
    expect(cues[0].text).toContain('运费上调');
    saveOrbit({ ...readOrbit(), lastSurfacedFactIds: [cues[0].factId] });
    reply('漕帮宣布运费上调。');
    expect(selectOrbitSurfacingCues(readOrbit(), local)).toEqual([]);
    mock.host.chat[2].mes = '天色暗了';
    mock.events.swipe(2);
    expect(selectOrbitSurfacingCues(readOrbit(), local)).toHaveLength(1);
  });

  it('新正文到来时，未返回的旧推演不能覆盖时钟结算', async () => {
    start();
    const actor = { name: '沈砚', goal: '查账', place: '临安', paused: false };
    saveOrbit({ ...emptyOrbit(), actors: [actor] });
    runWorldClock(plan);
    updateOrbitGlobalConfig({ channel: 'vault:ok', interval: 10 });
    let complete!: (text: string) => void;
    mock.ask.mockImplementationOnce(() => new Promise<string>(resolve => { complete = resolve; }));
    const pending = advance(actor.name);
    await vi.waitFor(() => expect(mock.ask).toHaveBeenCalledOnce());
    reply('船来了');
    complete('{"where":"临安","action":"过时的结果"}');
    await pending;
    expect(readOrbit().facts?.at(-1)?.where).toBe('建康');
    expect(readOrbit().moves).toEqual([]);
  });

  it('副 API 主动规划，异地人物只在消息到达后听到传闻，未来阶段不进提示词', async () => {
    start();
    const actor = { name: '沈砚', goal: '查账', place: '临安·码头', paused: false };
    const remote = { ...actor, name: '阿七', place: '建康·码头' };
    saveOrbit({ ...emptyOrbit(), actors: [actor, remote] });
    updateOrbitGlobalConfig({ channel: 'vault:ok', interval: 10 });
    mock.ask.mockResolvedValueOnce(JSON.stringify({ where: actor.place, action: '看到停航公示', world: plan }));
    await advance(actor.name);
    expect(readOrbit().facts?.at(-1)?.world?.plan?.region).toBe('临安');
    expect(JSON.stringify(perspective(readOrbit(), actor))).not.toContain('运费上调');
    expect(perspective(readOrbit(), remote).known).toEqual([]);
    reply('次日');
    expect(perspective(readOrbit(), remote).known).toEqual([]);
    reply('又一日');
    expect(perspective(readOrbit(), remote).known[0].action).toContain('渡口停航');
    expect(JSON.stringify(perspective(readOrbit(), remote))).not.toContain('运费上调');
    expect(mock.ask).toHaveBeenCalledTimes(1);
  });
});
