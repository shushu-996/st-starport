import { describe, expect, it } from 'vitest';
import { createEmptyStarMemArchive } from './starmem';
import { mergeStores, sameStore } from './store';
import {
  analyzeForegroundScene,
  applySimulationStep,
  buildEnsembleInitiatorPrompt,
  buildEnsembleResponderPrompt,
  buildOrbitUnifiedMemoryArchive,
  captureOrbitSnapshot,
  emptyOrbit,
  extractFallbackCharactersFromWorldAndChat,
  nextActor,
  parseMove,
  parseSimulationResponse,
  perspective,
  projectActorKnowledge,
  promoteReadyCandidates,
  reconcileConfirmedEvents,
  rollbackOrbitToValidFloors,
  scenePrompt,
  selectOrbitSchedule,
  selectOrbitSurfacingCues,
  syncOrbitScene,
  undoLastOrbitBatch,
  vetSpreads,
  type Actor,
  type Move,
} from './orbit';

const a: Actor = { name: '甲', goal: '查船单', place: '码头', paused: false };
const b: Actor = { ...a, name: '乙', goal: '收信' };
const move: Move = {
  floor: 4,
  stamp: 1,
  who: '甲',
  where: '码头',
  time: '午后',
  action: '发现缺页',
  witnesses: [],
  visible: false,
};
const state = { ...emptyOrbit(), actors: [a, b], moves: [move] };

describe('星轨基线兼容性与核心逻辑', () => {
  it('私下动向不交给他人或正文', () => {
    expect(perspective(state, b).known).toEqual([]);
    expect(perspective(state, a).known).toHaveLength(1);
    expect(scenePrompt(state.moves)).toBe('');
  });

  it('正文许可与人物知情分别生效', () => {
    expect(perspective({ ...state, moves: [{ ...move, witnesses: ['乙'] }] }, b).known).toHaveLength(1);
    expect(perspective({ ...state, moves: [{ ...move, visible: true }] }, b).known).toEqual([]);
    expect(scenePrompt([{ ...move, visible: true }])).toContain('缺页');
  });

  it('轮流推进且跳过暂停人物', () => {
    expect(nextActor(state)).toBe(b);
    expect(nextActor({ ...state, actors: [a, { ...b, paused: true }] })).toBe(a);
  });

  it('模型不能自行授权公开或更换行动人', () => {
    expect(parseMove(JSON.stringify({ ...move, visible: true }))).toEqual({
      where: move.where,
      action: move.action,
    });
    expect(() => parseMove('{}')).toThrow();
  });
});

describe('双轨零调用自动建档与核心/常驻/边缘分级调度', () => {
  it('无星忆档案时从世界书人物词条与对话正文提取已登场离场人物，绝不唤醒未登场僵尸词条', () => {
    const res = extractFallbackCharactersFromWorldAndChat(
      {
        userName: '顾言',
        mainCharName: '苏晚',
        loreEntries: [
          { comment: '人物：沈砚', keys: ['沈砚', '沈大人'], content: '身份：大理寺少卿，性格沉稳，调查漕运案' },
          { comment: '器物', keys: ['茶盏'], content: '青瓷茶具' },
          { comment: '人物：白鹤', keys: ['白鹤'], content: '身份：远在北境的剑客（正文中从未出现）' },
          { comment: '系统状态栏规则', keys: ['状态栏'], content: '每次输出状态栏格式' },
        ],
        chatFloors: [
          { floor: 1, isUser: false, mes: '地点：临安茶楼\n沈砚放下茶盏低声道：“漕运账册有诈。”随后沈砚起身告辞离开。' },
          { floor: 2, isUser: true, mes: '顾言看向苏晚：“不知道沈砚现在去哪查案了？”' },
          { floor: 3, isUser: false, mes: '<think>思考过程里提到白鹤但正文没出现</think>苏晚轻声道：“多半去了漕帮码头。”' },
        ],
      },
      new Set(['顾言', '玩家', '你']),
    );

    expect(res.stageLocation).toBe('临安茶楼');
    expect(res.presentNames).toContain('苏晚');
    expect(res.presentNames).not.toContain('沈砚');
    const names = res.characters.map((c) => c.name);
    expect(names).toContain('沈砚');
    expect(names).not.toContain('茶盏');
    expect(names).not.toContain('白鹤');
    expect(names).not.toContain('状态栏');
  });

  it('按核心 > 常驻 > 边缘分级调度，边缘人物在自动模式下低频休眠，连续受阻触发防停滞提示', () => {
    const archive = createEmptyStarMemArchive('c1');
    archive.stage.present = ['女主'];
    archive.stage.location = '内院';
    archive.threads = [
      { id: 't1', title: '沈砚追查私盐账目', status: 'active', progress: '账本缺失半页', startedFloor: 1, updatedFloor: 2 },
    ];
    archive.characters['沈砚'] = {
      name: '沈砚',
      identity: '大理寺少卿',
      currentMood: '凝重',
      attitudeToUser: '审视',
      unresolvedMind: '必须在天亮前核实盐引',
      recentAnswered: [],
      relations: { 掌柜: '怀疑其隐瞒', 女主: '旧识', 林月: '同僚' },
      memories: [
        { id: 'm1', floor: 1, summary: '接手盐案', detail: '' },
        { id: 'm2', floor: 2, summary: '发现假印', detail: '' },
      ],
      updatedFloor: 2,
    };
    archive.characters['小厮'] = {
      name: '小厮',
      identity: '茶馆跑堂',
      currentMood: '忙碌',
      attitudeToUser: '',
      unresolvedMind: '收拾桌椅',
      recentAnswered: [],
      relations: {},
      memories: [{ id: 'm3', floor: 1, summary: '端茶送水', detail: '' }],
      updatedFloor: 1,
    };

    let scene = syncOrbitScene(emptyOrbit('c1'), archive, '玩家', '女主');
    const shen = scene.actors.find((x) => x.name === '沈砚')!;
    const waiter = scene.actors.find((x) => x.name === '小厮')!;
    expect(shen.tier).toBe('core');
    expect(waiter.tier).toBe('minor');

    const pick1 = selectOrbitSchedule(scene, { currentFloor: 3, interval: 2, ensembleEnabled: false });
    expect(pick1?.primary.name).toBe('沈砚');

    // 模拟沈砚连续两次等待受阻，触发防停滞提示，且边缘人物小厮在刚行动不久时自动休眠
    const waitParsed = parseSimulationResponse(
      JSON.stringify({ where: '北司衙门', activity: 'wait', outcome: 'delayed', action: '等候调令', waitFloors: 2 }),
    );
    let step = applySimulationStep(scene, {
      batchId: 'b1',
      floor: 3,
      stamp: 11,
      storyTime: '戌时',
      actor: shen,
      parsed: waitParsed,
      interactionMode: 'solo',
    }).state;
    scene = syncOrbitScene(step, archive, '玩家', '女主');
    step = applySimulationStep(scene, {
      batchId: 'b2',
      floor: 5,
      stamp: 12,
      storyTime: '亥时',
      actor: scene.actors.find((x) => x.name === '沈砚')!,
      parsed: waitParsed,
      interactionMode: 'solo',
    }).state;
    scene = syncOrbitScene(step, archive, '玩家', '女主');
    const view = perspective(scene, scene.actors.find((x) => x.name === '沈砚')!);
    expect(view.actor.antiStallHint).toContain('调整计划');
  });
});

describe('群像互动空间约束与严格知情边界（秘密/推测/失真谣言/越权拦截）', () => {
  it('异地离场人物仅允许远程互动且拦截跨区瞬移；群像双步提示词物理隔离双方各自秘密', () => {
    const base = {
      ...emptyOrbit('c2'),
      time: '子夜',
      actors: [
        { name: '陆沉', place: '京城·兵部值房', goal: '核查边关军报', paused: false, tier: 'core' as const },
        { name: '叶青', place: '雁门关·军营', goal: '清点粮草', paused: false, tier: 'core' as const },
      ],
      relations: [{ from: '陆沉', to: '叶青', attitude: '生死同袍', trust: 2, updatedFloor: 1 }],
    };

    // 先给陆沉写入一条个人秘密，给叶青写入另一条个人秘密
    const s1 = applySimulationStep(base, {
      batchId: 'b_sec1',
      floor: 1,
      stamp: 101,
      storyTime: '戌时',
      actor: base.actors[0]!,
      parsed: parseSimulationResponse(
        JSON.stringify({
          where: '京城·兵部值房',
          activity: 'investigate',
          outcome: 'progress',
          action: '陆沉暗中藏起尚书通敌密折',
          isSecret: true,
          visibleClue: '兵部值房烛台下留有一点灰烬',
        }),
        { actorName: '陆沉', currentPlace: '京城·兵部值房' },
      ),
      interactionMode: 'solo',
    });

    const s2 = applySimulationStep(s1.state, {
      batchId: 'b_sec2',
      floor: 2,
      stamp: 102,
      storyTime: '亥时',
      actor: base.actors[1]!,
      parsed: parseSimulationResponse(
        JSON.stringify({
          where: '雁门关·军营',
          activity: 'investigate',
          outcome: 'progress',
          action: '叶青私下发现军粮掺沙但秘而不宣',
          isSecret: true,
        }),
        { actorName: '叶青', currentPlace: '雁门关·军营' },
      ),
      interactionMode: 'solo',
    });

    const pick = selectOrbitSchedule(s2.state, { currentFloor: 3, ensembleEnabled: true });
    expect(pick?.interactionMode).toBe('remote');
    expect(pick?.partner?.name).toBeTruthy();

    // 物理输入隔离校验：陆沉的发起提示词绝不包含叶青的军粮秘密；叶青的回应提示词绝不包含陆沉未透露的密折秘密
    const luActor = s2.state.actors.find((x) => x.name === '陆沉')!;
    const yeActor = s2.state.actors.find((x) => x.name === '叶青')!;
    const initPrompt = buildEnsembleInitiatorPrompt(s2.state, luActor, yeActor, 'remote');
    expect(initPrompt.user).toContain('尚书通敌密折');
    expect(initPrompt.user).not.toContain('军粮掺沙');

    const respPrompt = buildEnsembleResponderPrompt(s2.state, yeActor, luActor, 'remote', {
      where: '雁门关·军营',
      utterance: '近期关外风紧，务必小心军饷押运',
      sharedStatements: [],
    });
    expect(respPrompt.user).toContain('军粮掺沙');
    expect(respPrompt.user).not.toContain('尚书通敌密折');

    // 空间瞬移拦截：若模型在 remote 模式下试图把叶青的地点写成京城·兵部值房且非 travel，自动钳回雁门关·军营
    const clamped = parseSimulationResponse(
      JSON.stringify({
        where: '京城·兵部值房',
        activity: 'social',
        outcome: 'progress',
        action: '拆阅急信并回函',
      }),
      {
        actorName: '叶青',
        currentPlace: '雁门关·军营',
        partnerName: '陆沉',
        partnerPlace: '京城·兵部值房',
        interactionMode: 'remote',
      },
    );
    expect(clamped.where).toBe('雁门关·军营');
  });

  it('严格执行 vetSpreads 越权传播拦截、失真谣言替换与 INFERRED 推断依据不动点校验', () => {
    const actorA: Actor = { name: '沈砚', place: '酒坊', goal: '查案', paused: false };
    const actorB: Actor = { name: '掌柜', place: '酒坊', goal: '看店', paused: false };
    const actorC: Actor = { name: '茶客', place: '茶肆', goal: '闲聊', paused: false };

    let cur = { ...emptyOrbit('c3'), actors: [actorA, actorB, actorC] };

    // 1. 沈砚做了一件公开查验（掌柜同地自动目击 WITNESS）和一件暗中取证（秘密，掌柜不知，仅见表面痕迹）
    const pub = applySimulationStep(cur, {
      batchId: 'b1',
      floor: 2,
      stamp: 201,
      storyTime: '午时',
      actor: actorA,
      parsed: parseSimulationResponse(
        JSON.stringify({ where: '酒坊', activity: 'investigate', action: '盘问酒坊昨夜车马出入' }),
      ),
      interactionMode: 'solo',
      coLocatedOffscreenNames: ['掌柜'],
    });
    cur = pub.state;

    const sec = applySimulationStep(cur, {
      batchId: 'b2',
      floor: 3,
      stamp: 202,
      storyTime: '未时',
      actor: actorA,
      parsed: parseSimulationResponse(
        JSON.stringify({
          where: '酒坊',
          activity: 'investigate',
          action: '偷走酒窖暗格里的私印',
          isSecret: true,
          visibleClue: '沈砚撬过的酒窖木锁有一道新划痕',
          inferred: { summary: '推测酒坊背后有官府内应', basisFactIds: [pub.fact.id] },
        }),
        { actorName: '沈砚' },
      ),
      interactionMode: 'solo',
      coLocatedOffscreenNames: ['掌柜'],
    });
    cur = sec.state;

    // 掌柜不知私印被偷，只看到洗去真凶名字的表面痕迹；沈砚拥有基于 pub.fact.id 的推断
    const bossKnowledge = projectActorKnowledge(cur, '掌柜', '酒坊');
    expect(bossKnowledge.visibleFactIds.has(pub.fact.id)).toBe(true);
    expect(bossKnowledge.visibleFactIds.has(sec.fact.id)).toBe(false);
    expect(bossKnowledge.localTraces[0]).toContain('有人撬过的酒窖木锁');
    expect(bossKnowledge.localTraces[0]).not.toContain('沈砚');

    const shenKnowledge = projectActorKnowledge(cur, '沈砚', '酒坊');
    expect(shenKnowledge.known.some((k) => k.nature === 'inference' && k.action.includes('官府内应'))).toBe(true);

    // 2. 掌柜试图传播自己知道的 pub.fact.id（带夸大失真）和自己根本不知道的 sec.fact.id
    const check = vetSpreads(
      cur,
      '掌柜',
      [
        { factId: pub.fact.id, to: '茶客', distortedContent: '听说官差把酒坊彻底查封了' },
        { factId: sec.fact.id, to: '茶客' },
      ],
      new Set(['沈砚', '掌柜', '茶客']),
    );
    expect(check.accepted).toHaveLength(1);
    expect(check.accepted[0]?.sourceType).toBe('RUMOR_FALSE');
    expect(check.accepted[0]?.nature).toBe('rumor');
    expect(check.blockedReasons).toHaveLength(1);
    expect(check.blockedReasons[0]).toContain('掌柜 自身并不知晓');

    // 写入掌柜行动后，茶客视角看到的是失真谣言文本，而非客观原貌
    const bossStep = applySimulationStep(cur, {
      batchId: 'b3',
      floor: 4,
      stamp: 203,
      storyTime: '申时',
      actor: actorB,
      parsed: parseSimulationResponse(
        JSON.stringify({
          where: '茶肆',
          activity: 'social',
          action: '向茶客闲谈酒坊风波',
          spreads: [
            { factId: pub.fact.id, to: '茶客', distortedContent: '听说官差把酒坊彻底查封了' },
            { factId: sec.fact.id, to: '茶客' },
          ],
        }),
      ),
      interactionMode: 'solo',
      allowedSpreadReceivers: new Set(['沈砚', '掌柜', '茶客']),
    });
    expect(bossStep.blockedSpreads).toHaveLength(1);
    const guestView = projectActorKnowledge(bossStep.state, '茶客', '茶肆');
    expect(guestView.known[0]?.action).toBe('听说官差把酒坊彻底查封了');
    expect(guestView.known[0]?.isDistorted).toBe(true);

    // 3. 不动点校验：若移除沈砚持有的依据 pub.fact.id，其依赖该依据的 INFERRED 推断自动失效
    const strippedBasis = {
      ...bossStep.state,
      grants: (bossStep.state.grants ?? []).filter((g) => !(g.holder === '沈砚' && g.factId === pub.fact.id)),
    };
    const shenAfterStrip = projectActorKnowledge(strippedBasis, '沈砚', '酒坊');
    expect(shenAfterStrip.known.some((k) => k.nature === 'inference')).toBe(false);
  });
});

describe('剧情自然回流筛选、三态生命周期与快照回滚', () => {
  it('区分 candidate / occurred / confirmed，遵守私密门锁拦截、秘密表面痕迹与正文回声确认', () => {
    const archive = createEmptyStarMemArchive('c4');
    archive.stage.location = '悦来客栈';
    archive.stage.present = ['茶客'];
    let cur = emptyOrbit('c4');

    const sender: Actor = { name: '林月', place: '江南驿站', goal: '寄信示警', paused: false };
    const lurker: Actor = { name: '黑衣人', place: '悦来客栈', goal: '潜伏搜寻', paused: false };

    // 1. 延迟 2 楼送达的信件 -> 初始为 candidate（推演候选），在抵达楼层前绝不回流
    cur = applySimulationStep(cur, {
      batchId: 'b_letter',
      floor: 2,
      stamp: 301,
      storyTime: '辰时',
      actor: sender,
      parsed: parseSimulationResponse(
        JSON.stringify({
          where: '江南驿站',
          activity: 'personal',
          action: '寄出提醒玩家提防内鬼的密信',
          surfacingChannel: 'letter',
          targetActor: '玩家',
          delayFloors: 2,
        }),
      ),
      interactionMode: 'solo',
    }).state;

    // 2. 同地秘密潜入 -> 仅可通过表面痕迹回流，绝不暴露「黑衣人」真名与潜伏目的
    cur = applySimulationStep(cur, {
      batchId: 'b_secret',
      floor: 2,
      stamp: 301,
      storyTime: '辰时',
      actor: lurker,
      parsed: parseSimulationResponse(
        JSON.stringify({
          where: '悦来客栈',
          activity: 'investigate',
          action: '黑衣人潜入客栈翻找包袱',
          isSecret: true,
          visibleClue: '黑衣人踩过的窗棂留有半枚湿泥鞋印',
        }),
        { actorName: '黑衣人' },
      ),
      interactionMode: 'solo',
    }).state;

    // 3. 同地非秘密离场人物顺路在悦来客栈出现 -> 在锁门私密场景下被拦截，在开放场景下允许自然偶遇
    const wanderer: Actor = { name: '赵捕头', place: '悦来客栈', goal: '巡街歇脚', paused: false };
    cur = applySimulationStep(cur, {
      batchId: 'b_enc',
      floor: 2,
      stamp: 301,
      storyTime: '辰时',
      actor: wanderer,
      parsed: parseSimulationResponse(
        JSON.stringify({
          where: '悦来客栈',
          activity: 'work',
          action: '在大堂核查路引',
          surfacingChannel: 'encounter',
        }),
      ),
      interactionMode: 'solo',
    }).state;

    // 第 3 楼且玩家锁上房门休息：信件尚未抵达(trigger=4)，锁门拦截偶遇，仅同地窗户表面痕迹可见且隐去真凶
    const lockedScene = analyzeForegroundScene({
      location: '悦来客栈',
      userName: '玩家',
      presentNames: ['茶客'],
      recentFloors: [{ floor: 3, isUser: true, mes: '我反锁房门准备熟睡休息。' }],
    });
    const cuesAt3 = selectOrbitSurfacingCues(cur, lockedScene, 3);
    expect(cuesAt3.some((c) => c.channel === 'letter')).toBe(false);
    expect(cuesAt3.some((c) => c.channel === 'encounter')).toBe(false);
    expect(cuesAt3).toHaveLength(1);
    expect(cuesAt3[0]?.isSecretTrace).toBe(true);
    expect(cuesAt3[0]?.text).toContain('窗棂留有半枚湿泥鞋印');
    expect(cuesAt3[0]?.text).not.toContain('黑衣人');

    // 到第 4 楼开放场景：promoteReadyCandidates 将信件升级为 occurred，信件、偶遇与痕迹均可回流
    cur = promoteReadyCandidates(cur, 4);
    const openScene = analyzeForegroundScene({
      location: '悦来客栈',
      userName: '玩家',
      presentNames: ['茶客'],
      recentFloors: [{ floor: 4, isUser: true, mes: '我推门下到大堂喝茶。' }],
    });
    const cuesAt4 = selectOrbitSurfacingCues(cur, openScene, 4);
    expect(cuesAt4.some((c) => c.channel === 'letter')).toBe(true);
    expect(cuesAt4.some((c) => c.channel === 'encounter')).toBe(true);
    const moved = applySimulationStep(cur, {
      batchId: 'b_moved', floor: 5, stamp: 304, storyTime: '午时', actor: wanderer,
      parsed: parseSimulationResponse('{"where":"码头","activity":"travel","action":"已抵达码头"}'),
      interactionMode: 'solo',
    }).state;
    expect(selectOrbitSurfacingCues(moved, openScene, 6).some(c => c.channel === 'encounter')).toBe(false);

    // 记录已注入线索 ID 后，第 5 楼 AI 正文写出了林月来信与赵捕头查路引 -> 自动转为 confirmed，后续不再重复注入，且星忆档案零修改
    cur = { ...cur, lastSurfacedFactIds: cuesAt4.map((c) => c.factId) };
    const archiveBefore = JSON.stringify(archive);
    cur = reconcileConfirmedEvents(cur, {
      currentFloor: 5,
      presentNames: ['茶客', '赵捕头'],
      latestAiProse: '店小二递上一封林月寄来的密信提醒提防内鬼，大堂里赵捕头正在核查路引。',
    });
    expect(JSON.stringify(archive)).toBe(archiveBefore);
    const cuesAt5 = selectOrbitSurfacingCues(cur, openScene, 5);
    expect(cuesAt5.some((c) => c.channel === 'letter')).toBe(false);
    expect(cuesAt5.some((c) => c.channel === 'encounter')).toBe(false);
  });

  it('删楼/重抽快照回滚与一键撤回可完整恢复人物地点、目标、关系与知情账本', () => {
    const hero: Actor = { name: '沈砚', place: '大理寺', goal: '整理旧卷宗', paused: false };
    let cur = { ...emptyOrbit('c5'), actors: [hero] };
    const snap1 = captureOrbitSnapshot(cur, 'batch_4', 4, 4001);
    cur = {
      ...applySimulationStep(cur, {
        batchId: 'batch_4',
        floor: 4,
        stamp: 4001,
        storyTime: '午时',
        actor: hero,
        parsed: parseSimulationResponse(
          JSON.stringify({
            where: '西市当铺',
            activity: 'investigate',
            action: '追查失窃玉佩下落',
            goalUpdate: '盯紧当铺朝奉',
            relationDelta: { target: '朝奉', attitude: '高度怀疑', trustDelta: -1 },
          }),
        ),
        interactionMode: 'solo',
      }).state,
      snapshots: [snap1],
    };

    expect(cur.actorProfiles?.['沈砚']?.place).toBe('西市当铺');
    expect(cur.relations).toHaveLength(1);

    const snap2 = captureOrbitSnapshot(cur, 'batch_6', 6, 6001);
    cur = {
      ...applySimulationStep(cur, {
        batchId: 'batch_6',
        floor: 6,
        stamp: 6001,
        storyTime: '酉时',
        actor: { ...hero, place: '西市当铺', goal: '盯紧当铺朝奉' },
        parsed: parseSimulationResponse(
          JSON.stringify({
            where: '城郊废庙',
            activity: 'travel',
            action: '尾随朝奉至城郊废庙',
            goalUpdate: '潜入废庙探查',
          }),
        ),
        interactionMode: 'solo',
      }).state,
      snapshots: [...(cur.snapshots ?? []), snap2],
    };

    expect(cur.actorProfiles?.['沈砚']?.place).toBe('城郊废庙');
    expect(cur.facts).toHaveLength(2);

    // 模拟第 6 楼重抽（指纹变为 6999）：自动回滚第 6 楼及之后的所有变更，恢复到第 4 楼结束时的西市当铺状态
    const rb = rollbackOrbitToValidFloors(cur, (fl) => (fl === 4 ? 4001 : fl === 6 ? 6999 : 0), 7);
    expect(rb.rolledBack).toBe(true);
    expect(rb.cutFloor).toBe(6);
    expect(rb.state.facts).toHaveLength(1);
    expect(rb.state.actorProfiles?.['沈砚']?.place).toBe('西市当铺');
    expect(rb.state.actorProfiles?.['沈砚']?.goal).toBe('盯紧当铺朝奉');

    // 再执行一键撤回，恢复至第 4 楼推演前的初始状态
    const undone = undoLastOrbitBatch(rb.state);
    expect(undone.undone).toBe(true);
    expect(undone.state.facts).toHaveLength(0);
    expect(undone.state.relations).toHaveLength(0);
    expect(undone.state.actorProfiles?.['沈砚']).toBeUndefined();
  });

  it('全局星轨配置随双份存档快照按 updatedAt 保留最新修改', () => {
    const older = {
      data: {},
      deleted: {},
      orbit: { channel: 'vault:old', interval: 3, updatedAt: '2026-12-15T01:00:00.000Z' },
    };
    const newer = {
      data: {},
      deleted: {},
      orbit: { channel: 'vault:new', interval: 2, updatedAt: '2026-12-15T02:00:00.000Z' },
    };
    const merged = mergeStores(older, newer);
    expect(merged.orbit).toEqual(newer.orbit);
    expect(sameStore(older, newer)).toBe(false);
    expect(sameStore(merged, mergeStores(newer, newer))).toBe(true);
  });

  it('优先直读星忆与主流总结插件（小白X / 柏宝书 / 龙血数据库）角色档案，不靠死板世界书分类黑名单猜测 NPC', () => {
    // 1) 真实场景：同时包含星忆与小白X（LittleWhiteBox）总结档案 + 混有任意题材物品/概念/建筑/科幻器物的世界书
    const stm = createEmptyStarMemArchive('chat_gw', '陆承月');
    stm.lastRecordedFloor = 6;
    stm.characters['陆承熠'] = {
      name: '陆承熠',
      identity: '刚从塔集训归来的幺弟',
      currentMood: '黏人',
      attitudeToUser: '亲近',
      unresolvedMind: '想带嫂子去靶场',
      recentAnswered: [],
      relations: {},
      memories: [{ id: 'm1', floor: 6, summary: '明园归家', detail: '喝完温牛奶抱错人' }],
      updatedFloor: 6,
    };

    const unified = buildOrbitUnifiedMemoryArchive(
      stm,
      {
        userName: '楚曜',
        littleWhiteBox: {
          storySummary: {
            lastSummarizedMesId: 10,
            json: {
              characters: {
                main: [
                  { name: '陆承熠', _addedAt: 10 },
                  { name: '陆承月', _addedAt: 10 },
                  { name: '楚曜', _addedAt: 10 },
                  { name: '陆承曦', _addedAt: 10 },
                  { name: '何小煜', _addedAt: 10 },
                  { name: '叶维鑫', _addedAt: 10 },
                ],
              },
              characterAliases: [
                { from: '我系小太阳', to: '楚曜', _addedAt: 10 },
                { from: '化骨龙', to: '何小煜', _addedAt: 10 },
                { from: '叶大少', to: '叶维鑫', _addedAt: 10 },
              ],
              events: [
                {
                  id: 'evt-1',
                  title: '朋友圈点赞调侃',
                  summary: '楚曜发朋友圈引来陆承曦与何小煜、叶维鑫点赞调侃(#7)',
                  participants: ['陆承熠', '陆承月', '楚曜'],
                  _addedAt: 10,
                },
              ],
            },
          },
          stateAtoms: [
            {
              atomId: 'atom-10-0',
              floor: 10,
              where: 'H市浅水湾·明园主宅客厅',
              semantic: '陆承熠与陆承月在客厅争位置',
              edges: [{ s: '陆承熠', t: '陆承月', r: '端西芹炒百合挑衅' }],
            },
          ],
        },
        baiBaiMeta: {
          npcs: [{ name: '许凯文', identity: '首席贴身特助', location: '衡业大厦副总办' }],
        },
        chatMessages: [
          {
            mes: '第8楼',
            TavernDB_ACU_IndependentData: {
              sheet_0: {
                name: '重要角色表',
                content: [
                  ['姓名', '身份', '所在地', '当前动向'],
                  ['陈至臻', '外科骨干医生', '公立医院外科楼', '整理科研申请材料'],
                ],
              },
            },
          },
        ],
      },
      'chat_gw',
      '陆承月',
    );

    const scene = syncOrbitScene(emptyOrbit('chat_gw'), unified, '楚曜', '陆承月', {
      userName: '楚曜',
      mainCharName: '陆承月',
      loreEntries: [
        // 故意使用完全不带【物品】/【命理】等特定标签、任意自定义格式的异世界/科幻/现代非人物词条
        { comment: '核心设定A', keys: ['空心病'], content: '陆承月与二姐同患的空心病，二十六岁起出现躯体化症状。' },
        { comment: '特殊物件B', keys: ['蓝宝石袖扣'], content: '前期20岁同居时常在衣帽间扣上的蓝宝石袖扣。' },
        { comment: '场景C', keys: ['西湾小洋楼'], content: '住了二十年的西湾小洋楼，一层百余平。' },
        { comment: '科幻核心', keys: ['星核共振器'], content: '星核共振器悬浮于反应舱中央，关系着整座空间站的存亡。' },
        {
          comment: '【人物】陆氏家族',
          keys: ['陆承曦', '陆老爷子', '龙头拐杖'],
          content: '1. 陆老爷子（祖父）：拄龙头拐杖。\n2. 陆承曦（陆太子）：新一代陆家家主、政企联合执委。',
        },
        {
          comment: '何小煜设定',
          keys: ['何小煜', '小煜'],
          content: 'H市豪门何家二少爷，楚曜大学同班同学兼死党。',
        },
      ],
      chatFloors: [
        {
          floor: 19,
          isUser: false,
          mes: '明园客厅里摆着蓝宝石袖扣与星核共振器模型，陆承月忍着空心病的不适，想起西湾小洋楼的旧事。陆承熠凑在沙发边剥橘子。',
        },
        {
          floor: 20,
          isUser: true,
          mes: '楚曜看向陆承月与陆承熠：“今晚早点休息吧。”',
        },
      ],
    });

    const allNames = (scene.allRoster ?? []).map((a) => a.name);
    // 玩家本人及所有非人物世界书词条（无论什么题材/格式）100% 不会混入花名册
    expect(allNames).not.toContain('楚曜');
    expect(allNames).not.toContain('空心病');
    expect(allNames).not.toContain('蓝宝石袖扣');
    expect(allNames).not.toContain('西湾小洋楼');
    expect(allNames).not.toContain('星核共振器');
    expect(allNames).not.toContain('陆老爷子');

    // 星忆 + 小白X + 柏宝书 + 龙血数据库中的真实角色全部被准确读取
    expect(allNames).toEqual(
      expect.arrayContaining(['陆承熠', '陆承月', '陆承曦', '何小煜', '叶维鑫', '许凯文', '陈至臻']),
    );
    expect(scene.stageLocation).toBe('H市浅水湾·明园主宅客厅');

    // 在场（陆承月、陆承熠）与离场（何小煜、叶维鑫、陆承曦、许凯文、陈至臻）精准分流
    expect(scene.presentNames).toEqual(expect.arrayContaining(['陆承月', '陆承熠']));
    const offscreenNames = scene.actors.map((a) => a.name);
    expect(offscreenNames).toEqual(expect.arrayContaining(['陆承曦', '何小煜', '叶维鑫', '许凯文', '陈至臻']));

    // 已确认角色被动查表补齐本人简介与插件记录的地点/别名
    const xiaoyu = scene.actors.find((a) => a.name === '何小煜')!;
    expect(xiaoyu.aliases).toContain('化骨龙');
    expect(xiaoyu.identity).toContain('何家二少爷');

    const chengxi = scene.actors.find((a) => a.name === '陆承曦')!;
    expect(chengxi.identity).toContain('新一代陆家家主');
    expect(chengxi.identity).not.toContain('陆老爷子');

    const kevin = scene.actors.find((a) => a.name === '许凯文')!;
    expect(kevin.place).toBe('衡业大厦副总办');

    const doctor = scene.actors.find((a) => a.name === '陈至臻')!;
    expect(doctor.place).toBe('公立医院外科楼');
    expect(doctor.goal).toContain('整理科研申请材料');
  });

  it('尚未运行任何总结插件的新开局楼层仅识别正文中真实开口或离场的行动主体，绝不把被提及的器物或设定词条当作 NPC', () => {
    const res = extractFallbackCharactersFromWorldAndChat(
      {
        userName: '楚曜',
        mainCharName: '陆承月',
        loreEntries: [
          { comment: '无标签设定1', keys: ['空心病'], content: '严重的心理与躯体化症状' },
          { comment: '无标签设定2', keys: ['蓝宝石袖扣'], content: '衣帽间里的定制蓝宝石袖扣' },
          { comment: '无标签设定3', keys: ['星核共振器'], content: '悬浮在舱室中央的高能装置' },
          { comment: '特助', keys: ['许凯文'], content: '首席贴身特助，做事稳妥。' },
        ],
        chatFloors: [
          {
            floor: 1,
            isUser: false,
            mes: '桌上放着蓝宝石袖扣与星核共振器，空心病令陆承月有些疲惫。许凯文放下文件夹低声道：“车已经备好了。”随后许凯文转身离去。',
          },
        ],
      },
      new Set(['楚曜', '玩家', '你']),
    );

    const names = res.characters.map((c) => c.name);
    expect(names).toContain('陆承月');
    expect(names).toContain('许凯文');
    expect(names).not.toContain('空心病');
    expect(names).not.toContain('蓝宝石袖扣');
    expect(names).not.toContain('星核共振器');
  });
});

it.each([2, 5])('最后一人在第 %i 楼明确离场后，旧的星忆在场名单不能把他带回来', (floor) => {
  const archive = createEmptyStarMemArchive('stage');
  archive.stage.present = ['沈砚'];
  archive.lastRecordedFloor = 1;
  archive.characters['沈砚'] = {
    name: '沈砚', identity: '茶商', currentMood: '', attitudeToUser: '', unresolvedMind: '',
    recentAnswered: [], relations: {}, memories: [], updatedFloor: 1, aliases: ['沈掌柜'],
  };
  const scene = syncOrbitScene(emptyOrbit('stage'), archive, '顾言', '苏晚', {
    userName: '顾言', mainCharName: '苏晚',
    chatFloors: [{ floor, isUser: false, mes: '沈掌柜转身离去。' }],
  });
  expect(scene.presentNames).not.toContain('沈砚');
  expect(scene.actors.map(a => a.name)).toContain('沈砚');
});

it('异地收信人只收到传讯内容，不能读取原始秘密地点', () => {
  const sender = { ...a, place: '地下密室' };
  const step = applySimulationStep({ ...emptyOrbit(), actors: [sender, b] }, {
    batchId: 'secret', floor: 1, stamp: 1, storyTime: '夜', actor: sender, partner: b,
    interactionMode: 'remote',
    parsed: parseSimulationResponse('{"where":"地下密室","action":"藏起账本","isSecret":true,"utteranceToPartner":"一切平安"}'),
  });
  const reply = buildEnsembleResponderPrompt(step.state, b, sender, 'remote', {
    where: b.place, sharedStatements: [],
  });
  expect(reply.user).toContain('一切平安');
  expect(reply.user).not.toMatch(/地下密室|藏起账本/);
  expect(perspective(step.state, sender).known[0]?.where).toBe('地下密室');
});
