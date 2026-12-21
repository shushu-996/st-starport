import { describe, expect, it } from 'vitest';
import {
  applyFloorStoryTimesToArchive,
  applyStarMemDreamOutput,
  applyStarMemScribeOutput,
  buildProtagonistWeaverRequest,
  buildStarMemDreamMessages,
  buildStarMemFileName,
  buildStarMemInjectionPrompts,
  buildStarMemScribeMessages,
  buildStarMemVectorCollectionId,
  chunkExplicitStarMemBatches,
  cleanFloorProseForScribe,
  clearStarMemWindowForRerun,
  collectStarMemVectorDocs,
  combineWeightedQueryVectors,
  compactStarMemSnapshots,
  computeQuerySegmentWeights,
  chunkFloorTextForVector,
  filterStarMemVectorDocsForScene,
  computeStarMemHideCutoffFloor,
  computeStoryDayIndex,
  containsStandaloneClassicSummaryDirective,
  convertLegacyMemorySourcesToStarMem,
  normalizeStarMemArchive,
  cosineSimilarityWithInt8,
  createStarMemSerialQueue,
  createDefaultStarMemConfig,
  createEmptyStarMemArchive,
  DEFAULT_SJC_STORY_CLOCK_PROMPT,
  detectCustomTagsInMessages,
  diffStarMemVectorHashes,
  extractClassicSummaryBlocks,
  extractClassicSummaryText,
  extractTimelineClockLabel,
  extractVisibleStoryClockSpans,
  filterBranchVectorStoreItems,
  filterKnowingForPresent,
  findMissingLeadingStarMemEndFloor,
  findPendingStarMemFloors,
  forkStarMemArchiveForBranch,
  formatFloorStoryEventTime,
  formatFloorStoryTimeSpan,
  formatProtagonistWardrobeSyncBlock,
  formatRelativeDayDelta,
  formatStarMemReadableMarkdown,
  fuseAlgoAndVectorScores,
  groupStarMemTimelineTree,
  hasAnyStarMemContent,
  hasDistinctMemorySummary,
  hasPeerStoryClockInFloors,
  inspectStarMemDreamCandidates,
  keepOnlyStarMemBlocks,
  MAX_STARMEM_SNAPSHOTS,
  mergeProtagonistSyncIntoPersonaDesc,
  mergeStarMemCharacterInto,
  normalizeStarMemConfig,
  parseIsoDateFromText,
  parseSjcTimeMarkers,
  parseStarMemBlocks,
  parseStarMemTagList,
  parseTimelineRecordsFromBlock,
  pickCharacterMemories,
  planPendingStarMemBatches,
  planStarMemScribeSlices,
  pruneChatMessagesForClassicSummary,
  quantizeFloatVectorToInt8,
  reconcileStarMemWithChatFloor,
  refreshFrozenStaticEpochIfNeeded,
  repairConcatenatedTimelineEvents,
  repairGhostStarMemWatermark,
  resetUnlockedStarMemForFullRebuild,
  resolveStarMemRecallScope,
  rollbackStarMemToSnapshot,
  runStarMemHybridAlgoRecall,
  sanitizeStarMemProse,
  shouldAutoTriggerStarMemDream,
  shouldSkipExternalVectorRecall,
  stripNestedMachineBlocks,
  syncClassicSummariesIntoArchive,
  takeStarMemSnapshot,
  validateStarMemExcludeRegex,
} from './starmem';

describe('starmem portable 5-dimension engine', () => {
  it('generates deterministic pure-ASCII filenames accepted by SillyTavern /api/files/upload', () => {
    const f1 = buildStarMemFileName('char:沈清秋(仙侠).png::2026-12-12@第一章 苍穹山');
    const f2 = buildStarMemFileName('char:沈清秋(仙侠).png::2026-12-12@第一章 苍穹山');
    const f3 = buildStarMemFileName('char:沈清秋(仙侠).png::2026-12-12@分支存档');
    expect(f1).toBe(f2);
    expect(f1).not.toBe(f3);
    expect(f1).toMatch(/^[A-Za-z0-9_.-]+$/);
    expect(f1).toMatch(/^stn-mem-[0-9a-f]{16}\.json$/);
  });

  it('parses Chinese/ISO story dates and computes 1-based story dayIndex accurately', () => {
    const start = parseIsoDateFromText('2026年10月14日 星期三');
    const later = parseIsoDateFromText('10月19日', 2026);
    expect(start).toBe('2026-10-14');
    expect(later).toBe('2026-10-19');
    expect(computeStoryDayIndex(start, start)).toBe(1);
    expect(computeStoryDayIndex(later, start)).toBe(6);
  });

  it('strips <think> blocks and mechanical AI clichés without extra LLM calls', () => {
    const dirty = `<thinking>内部推理：分析本轮时间线</thinking>
空气仿佛凝固了，两人之间展开了一场无声的博弈，林雾把钥匙递了过去，天平悄然倾斜。`;
    const cleaned = sanitizeStarMemProse(dirty, true);
    expect(cleaned).not.toContain('内部推理');
    expect(cleaned).not.toContain('空气仿佛凝固');
    expect(cleaned).not.toContain('无声的博弈');
    expect(cleaned).not.toContain('天平悄然倾斜');
    expect(cleaned).toContain('林雾把钥匙递了过去');
  });

  it('plans concurrent scribe slices by appeared character count and enforces block allow/deny isolation', () => {
    expect(planStarMemScribeSlices(['玩家', '林雾'])).toHaveLength(1);
    expect(planStarMemScribeSlices(['玩家', '林雾', '陈医生'])).toHaveLength(1);
    const twoSlices = planStarMemScribeSlices(['玩家', '林雾', '陈医生', '陆巡']);
    expect(twoSlices).toHaveLength(2);
    expect(twoSlices[0]!.name).toBe('现场与事件');
    expect(twoSlices[1]!.name).toBe('人物档案');

    const threeSlices = planStarMemScribeSlices(['玩家', '角色A', '角色B', '角色C', '角色D', '角色E', '角色F']);
    expect(threeSlices).toHaveLength(3);

    const leakedOutput = `
【舞台】
地点：地下档案室

【角色·林雾】
此刻：握紧手电筒
`;
    const logOnly = keepOnlyStarMemBlocks(leakedOutput, twoSlices[0]!.allow, twoSlices[0]!.deny);
    expect(logOnly).toContain('【舞台】');
    expect(logOnly).not.toContain('【角色·林雾】');

    const charOnly = keepOnlyStarMemBlocks(leakedOutput, twoSlices[1]!.allow, twoSlices[1]!.deny);
    expect(charOnly).not.toContain('【舞台】');
    expect(charOnly).toContain('【角色·林雾】');
  });

  it('parses fault-tolerant markdown/bullet block headers and protects user-locked fields from AI overwrite', () => {
    const archive = createEmptyStarMemArchive('char:linwu.png::chat1', '林雾');

    const round1 = `
### **【舞台】**
- 日期：2026-10-14 星期三
- 时间：18:30
- 地点：第一医院天台
- 在场：林雾、陆泽
- 态势：暴雨将至，两人核对失踪病历
- 约定：地下室交接钥匙 | 2026-10-17

【时间线】
时间：18:30
地点：第一医院天台
在场：林雾、陆泽
事件：林雾向陆泽出示被撕掉半页的旧病历
因：陆泽追问三年前急诊夜班真相
果：两人约定三天后去旧档案室核查底档

【知情】
林雾 | 知道302病房旧病历被副院长抽走 | 亲手经办归档 | 确知
陈医生 | 误以为陆泽只是普通实习生 | 门诊照面 | 误解

【伏笔】
302病房失踪底档 | 进行中 | 已确认底档锁在旧楼B2档案柜

【角色·林雾】
身份：急诊科高年资护士
此刻：靠在天台栏杆边避雨，神色紧绷
对玩家：初步放下戒备，愿意试探性合作
放不下：担心副院长察觉病历外泄
已回应：三年前当晚的值班名单；急诊监控为何损坏
关系：
陈医生：表面上下级，暗中提防他向院办打小报告
亲历记事：在天台将藏了半年的病历残页递给陆泽；暴雨砸门时见陆泽未退缩，决定带其核查旧楼底档。
`;

    expect(Object.keys(parseStarMemBlocks(round1))).toEqual(['舞台', '时间线', '知情', '伏笔', '角色·林雾']);

    applyStarMemScribeOutput(archive, round1, {
      floor: 2,
      userName: '陆泽',
      sanitizeCliches: true,
    });

    expect(archive.lastRecordedFloor).toBe(2);
    expect(archive.stage.date).toBe('2026-10-14');
    expect(archive.stage.startDate).toBe('2026-10-14');
    expect(archive.stage.dayIndex).toBe(1);
    expect(archive.stage.weekday).toBe('星期三');
    expect(archive.stage.location).toBe('第一医院天台');
    expect(archive.stage.milestones[0]?.dayIndex).toBe(4);
    expect(archive.knowing).toHaveLength(2);
    expect(archive.threads[0]?.status).toBe('active');
    expect(archive.characters['林雾']?.recentAnswered).toHaveLength(2);
    expect(archive.characters['林雾']?.memories).toHaveLength(1);

    // 模拟玩家手动修改地点并加锁，以及锁定林雾角色状态
    archive.stage.location = '第一医院地下连廊（玩家手改锁定）';
    archive.stage.lockedFields.push('location');
    archive.characters['林雾']!.attitudeToUser = '生死与共的盟友（玩家手改锁定）';
    archive.characters['林雾']!.locked = true;

    const round2 = `
【舞台】
日期：2026-10-17 星期六
时间：23:15
地点：AI试图改回急诊大厅
在场：林雾、陆泽

【伏笔】
302病房失踪底档 | 已完结 | 两人已顺利取走底档原件

【角色·林雾】
对玩家：AI试图改写为冷淡疏离
亲历记事：深夜十一点与陆泽在B2档案柜夹层找回发黄的底档原件。
`;

    applyStarMemScribeOutput(archive, round2, {
      floor: 4,
      userName: '陆泽',
    });

    // 未锁定的日期推进至第 4 天，但锁定的地点与角色态度纹丝不动，同时新记忆碎片照常追加，完结伏笔自动归档
    expect(archive.stage.dayIndex).toBe(4);
    expect(archive.stage.location).toBe('第一医院地下连廊（玩家手改锁定）');
    expect(archive.characters['林雾']?.attitudeToUser).toBe('生死与共的盟友（玩家手改锁定）');
    expect(archive.characters['林雾']?.memories).toHaveLength(2);
    expect(archive.threads[0]?.status).toBe('resolved');
  });

  it('enforces anti-omniscience knowing isolation, 0-token off-stage omission, BM25 recall, and frozen Prompt Cache epochs', () => {
    const archive = createEmptyStarMemArchive('char:linwu.png::chat1', '林雾');
    archive.stage.date = '2026-10-20';
    archive.stage.dayIndex = 7;
    archive.stage.location = '住院部走廊';
    archive.stage.present = ['林雾', '陆泽'];

    archive.knowing = [
      { id: 'k1', holder: '林雾', fact: '知道怀表夹层藏有微型胶卷', source: '亲手拆开', certainty: '确知', floor: 2 },
      { id: 'k2', holder: '陈医生', fact: '暗中销毁了化验室备份样本', source: '独自行动', certainty: '确知', floor: 3 },
      { id: 'k3', holder: '众人', fact: '市立医院将于下周一停电检修', source: '院内广播', certainty: '确知', floor: 4 },
    ];

    archive.characters['林雾'] = {
      name: '林雾',
      identity: '急诊护士',
      currentMood: '警觉观察四周',
      attitudeToUser: '信任',
      unresolvedMind: '微型胶卷尚未冲洗',
      recentAnswered: ['停电检修的具体时间'],
      relations: {},
      memories: [
        { id: 'm1', floor: 1, summary: '银色怀表胶卷', detail: '在父亲留下的银色怀表夹层里发现了那卷未曝光的微型胶卷。' },
        { id: 'm2', floor: 3, summary: '食堂晚饭', detail: '与陆泽在二楼食堂匆匆吃了两碗素面。' },
        { id: 'm3', floor: 5, summary: '走廊换药', detail: '替陆泽重新包扎了手背上的擦伤。' },
        { id: 'm4', floor: 7, summary: '查房核对', detail: '夜班查房一切平静，走廊尽头灯光昏暗。' },
      ],
      updatedFloor: 7,
    };

    // 离场 NPC 陈医生：不在 stage.present 中，不得占用任何动态注入 Token
    archive.characters['陈医生'] = {
      name: '陈医生',
      identity: '外科主任',
      currentMood: '在办公室烧毁文件',
      attitudeToUser: '敌视',
      unresolvedMind: '掩盖化验单',
      recentAnswered: [],
      relations: {},
      memories: [{ id: 'mc1', floor: 3, summary: '烧毁化验单', detail: '我锁上门烧掉了那张致命的化验单。' }],
      updatedFloor: 3,
    };

    // 压入 20 条时间线测试周期冻结块（epochSize = 12，保留最近 6 条热尾巴 -> 前 12 条冻结，第 13~20 条为热时间线）
    for (let i = 1; i <= 20; i++) {
      archive.timeline.push({
        id: `tl_${i}`,
        floor: i,
        time: `第${i}刻`,
        location: '医院',
        present: ['林雾', '陆泽'],
        summary: `第 ${i} 楼剧情推进事件`,
        cause: '',
        effect: '',
      });
    }

    const frozeFirst = refreshFrozenStaticEpochIfNeeded(archive, 12);
    expect(frozeFirst).toBe(true);
    expect(archive.frozenThroughFloor).toBe(12);
    const snapshotStaticBlock = archive.frozenStaticBlock;

    // 再新增 3 条（共 23 条，未攒够下一个 12 条周期）：frozenStaticBlock 必须一字不变，100% 保住前缀缓存！
    for (let i = 21; i <= 23; i++) {
      archive.timeline.push({
        id: `tl_${i}`,
        floor: i,
        time: `第${i}刻`,
        location: '医院',
        present: ['林雾', '陆泽'],
        summary: `第 ${i} 楼新事件`,
        cause: '',
        effect: '',
      });
    }
    expect(refreshFrozenStaticEpochIfNeeded(archive, 12)).toBe(false);
    expect(archive.frozenStaticBlock).toBe(snapshotStaticBlock);

    const cfg = createDefaultStarMemConfig();
    cfg.maxMemoriesPerChar = 3; // 最近 2 条 (m3, m4) + BM25 召回 1 条 (应精准命中第 1 楼的「怀表胶卷」m1！)
    const built = buildStarMemInjectionPrompts(archive, {
      config: cfg,
      userName: '陆泽',
      mainCharName: '林雾',
      latestUserInput: '你之前说的那块银色怀表和微型胶卷带在身上吗？',
    });

    expect(built.staticPrompt).toContain('#12');
    expect(built.staticPrompt).not.toContain('#13');
    // 防开天眼：在场的林雾与众人常识出现，离场陈医生的秘密绝不泄露进当前上下文！
    expect(built.dynamicPrompt).toContain('知道怀表夹层藏有微型胶卷');
    expect(built.dynamicPrompt).toContain('停电检修');
    expect(built.dynamicPrompt).not.toContain('销毁了化验室备份样本');
    // 离场陈医生未在输入中被提及：不展开详细卡片或秘密记忆，仅在<离场人物速查>占一行身份速查
    expect(built.dynamicPrompt).not.toContain('[陈医生]');
    expect(built.dynamicPrompt).not.toContain('烧掉了那张致命的化验单');
    expect(built.dynamicPrompt).toContain('<离场人物速查>');
    expect(built.dynamicPrompt).toContain('陈医生：外科主任 · 对陆泽：敌视（离场）');
    // BM25 跨楼层精准召回第 1 楼早期怀表客观亲历记忆
    expect(built.dynamicPrompt).toContain('[#1] 在父亲留下的银色怀表夹层里发现了那卷未曝光的微型胶卷');
  });

  it('supports pre-accounting snapshot rollback, floor deletion anti-time-travel pruning, branch forking, and late-finalized trigger detection', () => {
    const archive = createEmptyStarMemArchive('char:a.png::main', '林雾');
    applyStarMemScribeOutput(
      archive,
      '【舞台】\n地点：一楼大厅\n【时间线】\n事件：初遇大厅',
      { floor: 2, userName: '玩家' },
    );

    takeStarMemSnapshot(archive, 4);
    applyStarMemScribeOutput(
      archive,
      '【舞台】\n地点：四楼手术室\n【时间线】\n事件：闯入手术室\n【知情】\n林雾 | 手术室空无一人 | 亲眼所见 | 确知',
      { floor: 4, userName: '玩家' },
    );
    expect(archive.stage.location).toBe('四楼手术室');
    expect(archive.timeline).toHaveLength(2);

    // 从第 3 楼分叉新分支存档：自动剥离第 4 楼未来记忆并还原至第 4 楼记账前快照
    const branch = forkStarMemArchiveForBranch(archive, 'char:a.png::branch_at_3', 3);
    expect(branch.chatKey).toBe('char:a.png::branch_at_3');
    expect(branch.lastRecordedFloor).toBe(2);
    expect(branch.stage.location).toBe('一楼大厅');
    expect(branch.timeline).toHaveLength(1);
    expect(branch.knowing).toHaveLength(0);

    // 主存档玩家删楼退回第 2 楼：自动对齐快照，不留任何未来幻觉
    expect(reconcileStarMemWithChatFloor(archive, 2)).toBe(true);
    expect(archive.lastRecordedFloor).toBe(2);
    expect(archive.stage.location).toBe('一楼大厅');

    // 手动快照回退验证
    takeStarMemSnapshot(archive, 6);
    archive.stage.location = '六楼天台';
    archive.lastRecordedFloor = 6;
    expect(rollbackStarMemToSnapshot(archive, 6)).toBe(true);
    expect(archive.stage.location).toBe('一楼大厅');
    expect(archive.lastRecordedFloor).toBe(2);

    // 定稿晚一拍（after-next-user）检测：最新一层 AI 回复尚未被玩家下一句定稿时（Swipe 重刷期）绝不提前记账
    const chatFloors = [
      { floor: 0, isUser: false, name: '林雾', text: '开场白' },
      { floor: 1, isUser: true, name: '玩家', text: '第一句' },
      { floor: 2, isUser: false, name: '林雾', text: '第一轮回复（已定稿）' },
      { floor: 3, isUser: true, name: '玩家', text: '第二句' },
      { floor: 4, isUser: false, name: '林雾', text: '最新回复（玩家可能还在重刷 Swipe）' },
    ];
    expect(findPendingStarMemFloors(chatFloors, 0, 'after-next-user', { isBeforeNewUserGeneration: false })).toEqual([2]);
    // 当玩家输入第三句点击发送触发生成前拦截时，第 4 楼正式定稿并进入后台记账队列
    expect(findPendingStarMemFloors(chatFloors, 2, 'after-next-user', { isBeforeNewUserGeneration: true })).toEqual([4]);
    // 立即记账模式则直接包含第 4 楼
    expect(findPendingStarMemFloors(chatFloors, 2, 'immediate')).toEqual([4]);
  });

  it('batches floors by customizable floorInterval (default 10 floors per API call) and supports multi-event timeline blocks', () => {
    expect(createDefaultStarMemConfig().floorInterval).toBe(10);

    // 模拟 0~10 楼（5 轮对话）+ 第 11 楼玩家刚准备发消息
    const floors10 = Array.from({ length: 11 }, (_, idx) => ({
      floor: idx,
      isUser: idx % 2 === 1,
      name: idx % 2 === 1 ? '陆泽' : '林雾',
      text: `第 ${idx} 楼剧情内容`,
    }));

    // 仅聊到第 8 楼时（跨度 8 < 10）：静默攒楼，绝不提前调 API
    expect(
      planPendingStarMemBatches(floors10.slice(0, 9), 0, 'immediate', 10),
    ).toEqual([]);

    // 聊满第 10 楼（AI 回复，且处于 after-next-user 尚未发第 11 楼时）：仍在等定稿，0 请求
    expect(
      planPendingStarMemBatches(floors10, 0, 'after-next-user', 10, { isBeforeNewUserGeneration: false }),
    ).toEqual([]);

    // 玩家发出下一句定稿时：将 #0 ~ #10 楼合并打包为单次记账批次！
    expect(
      planPendingStarMemBatches(floors10, 0, 'after-next-user', 10, { isBeforeNewUserGeneration: true }),
    ).toEqual([{ startFloor: 0, endFloor: 10 }]);

    // 若用户自定义为 1 楼逐轮实时模式：
    expect(
      planPendingStarMemBatches(floors10.slice(0, 5), 2, 'immediate', 1),
    ).toEqual([{ startFloor: 3, endFloor: 4 }]);

    // 手动指定区间 0-24 按 10 楼切批 -> 仅 3 批请求
    expect(chunkExplicitStarMemBatches(0, 24, 10)).toEqual([
      { startFloor: 0, endFloor: 9 },
      { startFloor: 10, endFloor: 19 },
      { startFloor: 20, endFloor: 24 },
    ]);

    // 单次 10 楼合并记账输出多个带楼层号的【时间线】关键节点，互不覆盖
    const archive = createEmptyStarMemArchive('char:linwu.png::batch', '林雾');
    const batchedReply = `
【舞台】
地点：旧楼B2走廊
在场：林雾、陆泽

【时间线】
楼层：#4
事件：两人在消防通道核对值班表

【时间线】
楼层：#10
事件：林雾用备用钥匙打开B2铁门
`;
    applyStarMemScribeOutput(archive, batchedReply, {
      startFloor: 0,
      floor: 10,
      userName: '陆泽',
    });
    expect(archive.lastRecordedFloor).toBe(10);
    expect(archive.timeline.map((t) => ({ floor: t.floor, summary: t.summary }))).toEqual([
      { floor: 4, summary: '两人在消防通道核对值班表' },
      { floor: 10, summary: '林雾用备用钥匙打开B2铁门' },
    ]);
  });

  it('performs Sleep-Time Memory Consolidation (temporal anchoring, contradiction pruning, chapter folding, lock immunity, and dream snapshot undo)', () => {
    const archive = createEmptyStarMemArchive('char:linwu.png::dream', '林雾');
    archive.lastRecordedFloor = 45;
    archive.stage.startDate = '2026-10-14';
    archive.stage.date = '2026-10-20';
    archive.stage.dayIndex = 7;

    // 12 条时间线：前 6 条属于早期可合卷区（其中 #4 被玩家手动上锁！），后 6 条为近期热尾巴保留不压
    for (let i = 1; i <= 12; i++) {
      archive.timeline.push({
        id: `tl_${i}`,
        floor: i * 3,
        time: `节点${i}`,
        location: '第一医院',
        present: ['林雾', '陆泽'],
        summary: `第 ${i * 3} 楼事件`,
        cause: '',
        effect: '',
        ...(i * 3 === 6 ? { locked: true } : {}),
      });
    }

    // 知情表：包含过时误解、带「明天」模糊时间词条目，以及一条玩家手改锁定条目
    archive.knowing = [
      { id: 'k_old_wrong', holder: '林雾', fact: '怀疑病历是陈医生偷走的', source: '猜测', certainty: '推测', floor: 3 },
      { id: 'k_rel_time', holder: '林雾', fact: '知道副院长真正抽走了病历，准备明天夜班去取底档', source: '核对排班', certainty: '确知', floor: 9 },
      { id: 'k_locked', holder: '陆泽', fact: '玩家手改锁定的核心秘密', source: '自带', certainty: '确知', floor: 1, locked: true },
    ];

    // 角色记忆：包含置顶记忆、早期重复/相对时间碎片、以及最新 2 条热记忆
    archive.characters['林雾'] = {
      name: '林雾',
      identity: '急诊护士',
      currentMood: '镇定',
      attitudeToUser: '高度信赖',
      unresolvedMind: '担心明天夜班被巡逻保安撞见',
      recentAnswered: [],
      relations: {},
      memories: [
        { id: 'm_pin', floor: 1, summary: '置顶誓言', detail: '我发誓绝不泄露他的真实身份。', pinned: true },
        { id: 'm_old1', floor: 3, summary: '天台递病历', detail: '昨晚我把病历残页交给了陆泽。' },
        { id: 'm_old2', floor: 6, summary: '再次核对残页', detail: '我和陆泽在楼梯间又确认了一遍病历残页的页码，约定明天夜班潜入档案室。' },
        { id: 'm_hot1', floor: 39, summary: '近期热记忆1', detail: '我们在走廊避开了监控。' },
        { id: 'm_hot2', floor: 45, summary: '近期热记忆2', detail: '我拿到了化验科门禁卡。' },
      ],
      updatedFloor: 45,
    };

    expect(shouldAutoTriggerStarMemDream(archive, { autoDream: true, dreamFloorInterval: 40 })).toBe(true);
    const plan = inspectStarMemDreamCandidates(archive);
    expect(plan.hasWork).toBe(true);
    // 前 6 条里 #6 被锁定，所以可合卷早期时间线恰好 5 条（#3, #9, #12, #15, #18）
    expect(plan.foldableTimeline.map((e) => e.floor)).toEqual([3, 9, 12, 15, 18]);

    const dreamMsgs = buildStarMemDreamMessages(archive, plan);
    expect(dreamMsgs[1]?.content).toContain('开局第 7 天');
    expect(dreamMsgs[1]?.content).not.toContain('玩家手改锁定的核心秘密');
    // 发给模型的条目带短编号：K1=旧误解，K2=带「明天」的条目；M1/M2=林雾两条早期记忆
    expect(dreamMsgs[1]?.content).toContain('K1 | 林雾 | 怀疑病历是陈医生偷走的');
    expect(dreamMsgs[1]?.content).toContain('M2 | #6');

    // 同在 #45 楼先后拍「记录前快照」与「睡眠整理前快照」，两者必须独立共存互不覆盖
    takeStarMemSnapshot(archive, 45, '第 #36~#45 楼记录前快照', 'record');
    takeStarMemSnapshot(archive, 45, '第 #45 楼睡眠整理前快照', 'dream');
    expect(archive.snapshots).toHaveLength(2);
    const dreamSnapId = archive.snapshots[1]!.id!;

    const dreamReply = `
【章节纪要】
区间：#3-#18
标题：残页核对与夜探档案室
时间跨度：2026-10-14 ~ 2026-10-16（第1~3天）
纪要：林雾将急诊病历残页交给陆泽并查明抽走病历的真凶是副院长而非陈医生，两人于开局第3天夜班潜入旧楼B2取回底档。

【知情整理】
K1 | 删除 | 已查明真凶是副院长
K2 | 改写 | 确知副院长抽走了302病房旧病历，并已于2026-10-16（第3天）夜班取回底档 | 确知

【角色记忆整理·林雾】
放不下：副院长随时可能发现B2底档失窃
合并 | M1,M2 | 病历残页与夜探之约 | 我在2026-10-14至10-15（开局第1~2天）将藏匿的病历残页交给陆泽核对页码，并在第3天夜班与他一同潜入旧楼档案室。
`;

    const stats = applyStarMemDreamOutput(archive, dreamReply, plan);
    expect(stats.chaptersAdded).toBe(1);
    expect(stats.timelineFolded).toBe(5);
    expect(archive.lastDreamFloor).toBe(45);

    // 验证：未锁定的 5 条早期时间线已合卷折叠，但玩家上锁的 #6 与近期 6 条热尾巴（#21~#36）完好保留！
    expect(archive.timeline.map((e) => e.floor)).toEqual([6, 21, 24, 27, 30, 33, 36]);
    expect(archive.chapters[0]?.title).toBe('残页核对与夜探档案室');
    expect(archive.frozenStaticBlock).toContain('<星忆·长期章节卷宗>');
    expect(archive.frozenStaticBlock).toContain('残页核对与夜探档案室');

    // 验证：过时的「怀疑陈医生」已剔除，「明天夜班」已锚定为绝对日期，玩家锁定秘密纹丝不动
    expect(archive.knowing).toHaveLength(2);
    expect(archive.knowing.some((k) => k.fact.includes('玩家手改锁定的核心秘密'))).toBe(true);
    expect(archive.knowing.some((k) => k.fact.includes('2026-10-16'))).toBe(true);
    expect(archive.knowing.some((k) => k.fact.includes('怀疑病历是陈医生'))).toBe(false);
    // 改写只替换事实文字，原来的楼层号与获知途径保持不变
    const rewritten = archive.knowing.find((k) => k.fact.includes('2026-10-16'))!;
    expect(rewritten.floor).toBe(9);
    expect(rewritten.source).toBe('核对排班');

    // 验证：角色置顶记忆 + 凝练后的早期记忆 + 最新 2 条热记忆全部精确到位，模糊「明天」心事已更新
    const charMems = archive.characters['林雾']!.memories;
    expect(charMems.map((m) => m.summary)).toEqual(['置顶誓言', '病历残页与夜探之约', '近期热记忆1', '近期热记忆2']);
    expect(archive.characters['林雾']!.unresolvedMind).toBe('副院长随时可能发现B2底档失窃');

    // 一键按 dreamSnapId 撤销本次睡眠整理：原始 12 条时间线与旧条目全部恢复
    expect(rollbackStarMemToSnapshot(archive, dreamSnapId)).toBe(true);
    expect(archive.chapters).toHaveLength(0);
    expect(archive.timeline).toHaveLength(12);
    expect(archive.knowing).toHaveLength(3);
  });

  function buildDreamFixture() {
    const archive = createEmptyStarMemArchive('char:a.png::dream2', '林雾');
    archive.lastRecordedFloor = 60;
    for (let i = 1; i <= 12; i++) {
      archive.timeline.push({
        id: `tl_${i}`, floor: i * 4, time: '', location: '', present: [], summary: `事件${i}`, cause: '', effect: '',
      });
    }
    archive.knowing = [1, 2, 3, 4, 5].map((n) => ({
      id: `k${n}`, holder: '林雾', fact: `事实编号第${n}条内容`, source: '亲眼', certainty: '确知' as const, floor: n * 4,
    }));
    archive.characters['林雾'] = {
      name: '林雾', identity: '', currentMood: '', attitudeToUser: '', unresolvedMind: '', recentAnswered: [], relations: {},
      memories: [1, 2, 3, 4, 5, 6].map((n) => ({ id: `m${n}`, floor: n * 4, summary: `记忆${n}`, detail: `我记得第${n}件事` })),
      updatedFloor: 24,
    };
    return archive;
  }

  it('keeps every item the dream model did not mention instead of treating omissions as deletions', () => {
    const archive = buildDreamFixture();
    const plan = inspectStarMemDreamCandidates(archive);
    // 模型只改写了 K3、只合并了 M1/M2，其他条目一个字没提
    const reply = `
【知情整理】
K3 | 改写 | 事实编号第3条（已锚定为第2天） | 推测

【角色记忆整理·林雾】
合并 | M1,M2 | 前两件事 | 我记得第1和第2件事
`;
    const stats = applyStarMemDreamOutput(archive, reply, plan);
    expect(stats.rejectedSections).toEqual([]);
    expect(archive.knowing.map((k) => k.id)).toEqual(['k1', 'k2', 'k3', 'k4', 'k5']);
    expect(archive.knowing.find((k) => k.id === 'k3')).toMatchObject({ fact: '事实编号第3条（已锚定为第2天）', certainty: '推测', floor: 12 });
    const mems = archive.characters['林雾']!.memories.map((m) => m.summary);
    // M1+M2 合并为 1 条（取较晚楼层 #8），其余 M3/M4 与热记忆 5/6 原样保留
    expect(mems).toEqual(['前两件事', '记忆3', '记忆4', '记忆5', '记忆6']);
    expect(archive.characters['林雾']!.memories[0]!.floor).toBe(8);
  });

  it('rejects a dream section that tries to delete too many items at once, and ignores the old "keep nothing" wipe', () => {
    const archive = buildDreamFixture();
    const plan = inspectStarMemDreamCandidates(archive);
    const reply = `
【知情整理】
保留：无
K1 | 删除 | 过时
K2 | 删除 | 过时
K3 | 删除 | 过时
K4 | 删除 | 过时

【角色记忆整理·林雾】
删除 | M1,M2,M3,M4 | 全都不重要
`;
    const stats = applyStarMemDreamOutput(archive, reply, plan);
    // 5 条里要删 4 条（>60%）、角色 4 条候选全删：两个板块都判定异常并保持原样
    expect(stats.rejectedSections).toEqual(['知情整理', '角色·林雾']);
    expect(archive.knowing).toHaveLength(5);
    expect(archive.characters['林雾']!.memories).toHaveLength(6);
  });

  it('clamps a dream chapter range to the floors it was actually given so recent timeline is never folded', () => {
    const archive = buildDreamFixture();
    const plan = inspectStarMemDreamCandidates(archive);
    // 可合卷的早期时间线是 #4~#24（后 6 条 #28~#48 是热尾巴）
    expect(plan.foldableTimeline.map((e) => e.floor)).toEqual([4, 8, 12, 16, 20, 24]);
    const reply = `
【章节纪要】
区间：#0-#99
标题：越界的章节
纪要：模型把区间写大了。
`;
    applyStarMemDreamOutput(archive, reply, plan);
    expect(archive.chapters[0]).toMatchObject({ fromFloor: 4, toFloor: 24 });
    expect(archive.timeline.map((e) => e.floor)).toEqual([28, 32, 36, 40, 44, 48]);
    expect(archive.frozenThroughFloor).toBe(24);
  });

  it('clears only unlocked AI output inside a rerun window so re-recording does not duplicate entries', () => {
    const archive = createEmptyStarMemArchive('char:a.png::rerun', '林雾');
    archive.lastRecordedFloor = 20;
    archive.timeline = [
      { id: 't1', floor: 6, time: '', location: '', present: [], summary: '窗口外旧事', cause: '', effect: '' },
      { id: 't2', floor: 14, time: '', location: '', present: [], summary: 'AI 旧结果', cause: '', effect: '' },
      { id: 't3', floor: 16, time: '', location: '', present: [], summary: '玩家手改', cause: '', effect: '', locked: true },
    ];
    archive.knowing = [
      { id: 'k1', holder: '林雾', fact: '旧知情', source: '', certainty: '确知', floor: 18 },
    ];
    archive.characters['林雾'] = {
      name: '林雾', identity: '', currentMood: '', attitudeToUser: '', unresolvedMind: '', recentAnswered: [], relations: {},
      memories: [
        { id: 'm1', floor: 20, summary: '旧记忆', detail: '旧' },
        { id: 'm2', floor: 20, summary: '置顶', detail: '置顶', pinned: true },
      ],
      updatedFloor: 20,
    };

    const removed = clearStarMemWindowForRerun(archive, 11, 20);
    expect(removed).toBe(3);
    expect(archive.timeline.map((t) => t.id)).toEqual(['t1', 't3']);
    expect(archive.knowing).toHaveLength(0);
    expect(archive.characters['林雾']!.memories.map((m) => m.id)).toEqual(['m2']);

    // 重新写入同一批结果后，时间线不会出现两条重复的「入密室」
    const reply = '【时间线】\n楼层：#15\n事件：两人进入密室';
    applyStarMemScribeOutput(archive, reply, { startFloor: 11, floor: 20, userName: '陆泽' });
    clearStarMemWindowForRerun(archive, 11, 20);
    applyStarMemScribeOutput(archive, reply.replace('#15', '#14'), { startFloor: 11, floor: 20, userName: '陆泽' });
    expect(archive.timeline.filter((t) => t.summary === '两人进入密室')).toHaveLength(1);
  });

  it('runs queued memory tasks strictly one after another, even when one of them fails', async () => {
    const queue = createStarMemSerialQueue();
    const log: string[] = [];
    let running = 0;
    let maxRunning = 0;
    const task = (name: string, ms: number, fail = false) => async () => {
      running++;
      maxRunning = Math.max(maxRunning, running);
      log.push(`start:${name}`);
      await new Promise((r) => setTimeout(r, ms));
      log.push(`end:${name}`);
      running--;
      if (fail) throw new Error(name);
      return name;
    };
    const a = queue.enqueue(task('自动记录', 20));
    const b = queue.enqueue(task('手动记录', 5, true));
    const c = queue.enqueue(task('睡眠整理', 1));
    expect(queue.pending()).toBe(3);
    await expect(a).resolves.toBe('自动记录');
    await expect(b).rejects.toThrow('手动记录');
    await expect(c).resolves.toBe('睡眠整理');
    await new Promise((r) => setTimeout(r, 0));
    expect(maxRunning).toBe(1);
    expect(log).toEqual([
      'start:自动记录', 'end:自动记录',
      'start:手动记录', 'end:手动记录',
      'start:睡眠整理', 'end:睡眠整理',
    ]);
    expect(queue.pending()).toBe(0);
  });

  it('performs two-layer prose cleaning: stack-strips nested/unclosed think & status blocks while keeping inner story text inside HTML shells', () => {
    const beautifiedFloor = `
<!-- 美化卡头部注释 -->
<style>.phone-box { background: linear-gradient(#111, #222); padding: 24px; }</style>
<think>第一层思考<think>嵌套思考</think>思考收尾</think>
<StatusPlaceHolderImpl>{"hp": 95, "affection": 40}</StatusPlaceHolderImpl>
<div class="phone-box" style="border-radius:16px;color:#eee;">
  <p class="sender">沈清秋</p>
  <span class="bubble">今晚子时来竹舍，别让柳清歌看见。</span>
</div>
\`\`\`json
{"mvu_patch": true}
\`\`\`
<thinking>末尾未闭合的残留思考流……绝不能漏进副API`;

    const cleaned = cleanFloorProseForScribe(beautifiedFloor);
    expect(cleaned).not.toContain('phone-box');
    expect(cleaned).not.toContain('linear-gradient');
    expect(cleaned).not.toContain('嵌套思考');
    expect(cleaned).not.toContain('affection');
    expect(cleaned).not.toContain('mvu_patch');
    expect(cleaned).not.toContain('未闭合的残留思考流');
    expect(cleaned).toContain('沈清秋');
    expect(cleaned).toContain('今晚子时来竹舍，别让柳清歌看见。');
  });

  it('computes relative day deltas, anti-inversion briefing seal, off-stage mention wakeup, cancelled anti-zombie threads, and summaryOnlyMode', () => {
    expect(formatRelativeDayDelta('2026-10-20', '2026-10-20')).toBe('就是今天');
    expect(formatRelativeDayDelta('2026-10-22', '2026-10-20')).toBe('后天');
    expect(formatRelativeDayDelta('2026-10-25', '2026-10-20')).toBe('还剩5天');
    expect(formatRelativeDayDelta('2026-10-17', '2026-10-20')).toBe('3天前');

    const archive = createEmptyStarMemArchive('char:sqq.png::chat', '沈清秋');
    archive.lastRecordedFloor = 20;
    archive.stage.startDate = '2026-10-18';
    archive.stage.date = '2026-10-20';
    archive.stage.dayIndex = 3;
    archive.stage.location = '清静峰竹舍';
    archive.stage.present = ['沈清秋', '洛冰河'];
    archive.stage.milestones = [
      { id: 'ms1', event: '灵犀洞闭关交接', date: '2026-10-20', dayIndex: 3 },
      { id: 'ms2', event: '仙盟大会启程', date: '2026-10-24', dayIndex: 7 },
    ];

    archive.characters['沈清秋'] = {
      name: '沈清秋',
      identity: '清静峰峰主',
      currentMood: '执扇端坐',
      attitudeToUser: '温和指点',
      unresolvedMind: '灵力反噬未愈',
      recentAnswered: [],
      relations: {},
      memories: [{ id: 'msq1', floor: 8, summary: '赠剑谱', detail: '将批注过的心法剑谱交给洛冰河研习。' }],
      updatedFloor: 20,
    };
    archive.characters['柳清歌'] = {
      name: '柳清歌',
      identity: '百战峰峰主',
      currentMood: '闭关练剑',
      attitudeToUser: '冷面审视',
      unresolvedMind: '',
      recentAnswered: [],
      relations: { 沈清秋: '同门宿敌兼生死之交' },
      memories: [{ id: 'mlq1', floor: 6, summary: '灵犀洞走火', detail: '在灵犀洞走火入魔时获沈清秋出手疏导灵力。' }],
      updatedFloor: 12,
    };

    applyStarMemScribeOutput(
      archive,
      '【伏笔】\n双湖城除祟之约 | 已取消 | 因魔族突袭山门临时作废\n灵犀洞残剑线索 | 进行中 | 尚待查验剑铭',
      { floor: 20, userName: '洛冰河' },
    );
    expect(archive.threads.find((t) => t.title === '双湖城除祟之约')?.status).toBe('cancelled');

    const cfg = createDefaultStarMemConfig();
    // 玩家最新一句话提及了不在场的「柳清歌」，且当前聊天已到 #23 楼（#21~#23 尚未入档）
    const built = buildStarMemInjectionPrompts(archive, {
      config: cfg,
      userName: '洛冰河',
      mainCharName: '沈清秋',
      latestUserInput: '师尊，柳清歌师叔上次在灵犀洞的伤势好些了吗？',
      latestChatFloor: 23,
    });

    // 1) 防时序倒挂与防焊死简报封口
    expect(built.dynamicPrompt).toContain('#21~#23 楼最新对话尚未入档');
    expect(built.dynamicPrompt).toContain('绝非本轮关系上限或行动禁令');
    // 2) 零成本现算相对天数
    expect(built.dynamicPrompt).toContain('灵犀洞闭关交接（2026-10-20 · 第3天 · 就是今天）');
    expect(built.dynamicPrompt).toContain('仙盟大会启程（2026-10-24 · 第7天 · 还剩4天）');
    // 3) 提及离场人物自动唤醒 + 严禁瞬移入场硬边界
    expect(built.dynamicPrompt).toContain('<提及的离场人物参考>');
    expect(built.dynamicPrompt).toContain('[柳清歌（当前不在场）]');
    expect(built.dynamicPrompt).toContain('在灵犀洞走火入魔时获沈清秋出手疏导灵力');
    // 4) 刚取消约定短期回注防剧情诈尸
    expect(built.dynamicPrompt).toContain('<近期已了结事项>');
    expect(built.dynamicPrompt).toContain('[已取消/作废] 双湖城除祟之约');

    // 5) 开启「仅剧情与伏笔模式」（兼容 MVU / 自带状态栏卡）：不注入舞台与人物状态面板，保留往事召回与伏笔
    const mvuBuilt = buildStarMemInjectionPrompts(archive, {
      config: { ...cfg, summaryOnlyMode: true },
      userName: '洛冰河',
      mainCharName: '沈清秋',
      latestUserInput: '师尊，柳清歌师叔在灵犀洞走火入魔那次到底怎么回事？',
      latestChatFloor: 23,
    });
    expect(mvuBuilt.dynamicPrompt).not.toContain('<当前舞台>');
    expect(mvuBuilt.dynamicPrompt).not.toContain('<在场人物状态与记忆>');
    expect(mvuBuilt.dynamicPrompt).toContain('<相关往事召回>');
    expect(mvuBuilt.dynamicPrompt).toContain('柳清歌亲历] 在灵犀洞走火入魔时获沈清秋出手疏导灵力');
    expect(mvuBuilt.dynamicPrompt).toContain('<未完结伏笔>');
  });

  it('upgrades local recall: excludes player name false matches, deduplicates near-identical memories via MMR, and skips visible raw tail floors', () => {
    const memories = [
      { id: 'm1', floor: 2, summary: '青铜密匣', detail: '陆泽在藏书阁暗格发现刻有星纹的青铜密匣。' },
      { id: 'm2', floor: 4, summary: '食堂偶遇1', detail: '陆泽中午在食堂窗口买了一份红烧排骨与热汤。' },
      { id: 'm3', floor: 6, summary: '古塔钥匙1', detail: '在钟楼古塔顶层石缝找到半截生锈的黄铜钥匙，交给陆泽保管。' },
      { id: 'm4', floor: 7, summary: '古塔钥匙2', detail: '在钟楼古塔顶层的石缝里找到了半截生锈黄铜钥匙并交由陆泽收好。' },
      { id: 'm5', floor: 10, summary: '普通闲聊', detail: '傍晚在走廊核对明日排班表。' },
      { id: 'm6', floor: 28, summary: '刚聊过的眼前楼层', detail: '刚刚在门口提起黄铜钥匙与青铜密匣的锁孔。' },
    ];

    // 查询里同时包含玩家名「陆泽」、黄铜钥匙和青铜密匣，且最新聊天在 #30 楼（recentVisibleAfterFloor = 26）
    const picked = pickCharacterMemories(
      memories,
      '陆泽拿出那把黄铜钥匙试试能不能打开青铜密匣',
      3,
      1,
      {
        excludeNames: ['陆泽'],
        protectedEntities: ['林雾'],
        recentVisibleAfterFloor: 26,
      },
    );

    const pickedIds = picked.map((m) => m.id);
    // #28 仍在最近 4 楼可见原文窗口内，优先把宝贵槽位让给早期历史记忆！
    expect(pickedIds).not.toContain('m6');
    // MMR 相似度去重：m3 与 m4 高度重复，不会同时霸占两个召回槽，从而同时捞回 m1（青铜密匣）和 m3/m4 之一（黄铜钥匙）！
    expect(pickedIds).toContain('m1');
    expect(pickedIds.includes('m3') || pickedIds.includes('m4')).toBe(true);
    expect(pickedIds.includes('m3') && pickedIds.includes('m4')).toBe(false);
  });

  it('skips OOC/side-story omitted floors and computes stepped Prompt-Cache-safe old-floor hiding cutoffs', () => {
    const floors = [
      { floor: 0, isUser: false, name: '林雾', text: '开场' },
      { floor: 1, isUser: true, name: '玩家', text: '正片1' },
      { floor: 2, isUser: false, name: '林雾', text: '正片回复1' },
      { floor: 3, isUser: true, name: '玩家', text: 'OOC 闲聊提问', omitted: true },
      { floor: 4, isUser: false, name: '林雾', text: 'OOC 番外回复', omitted: true },
    ];
    // 第 4 楼被标为番外忽略，不应触发待记录
    expect(findPendingStarMemFloors(floors, 2, 'immediate')).toEqual([]);

    // 步进跳档隐藏边界计算（keepVisibleFloors = 20, floorInterval = 10）：
    // 关闭时永远返回 -1
    expect(
      computeStarMemHideCutoffFloor({
        enabled: false,
        lastRecordedFloor: 30,
        totalFloors: 45,
        keepVisibleFloors: 20,
        floorInterval: 10,
      }),
    ).toBe(-1);

    // 聊到 32~39 楼（totalFloors = 33..40，已记至 #30）：rawMax 从 12 涨到 19，但按 10 楼步进固定锁在 #9（0..9 共 10 楼隐藏），连续 8 轮前缀一字不动保缓存！
    expect(
      computeStarMemHideCutoffFloor({
        enabled: true,
        lastRecordedFloor: 30,
        totalFloors: 34,
        keepVisibleFloors: 20,
        floorInterval: 10,
      }),
    ).toBe(9);
    expect(
      computeStarMemHideCutoffFloor({
        enabled: true,
        lastRecordedFloor: 30,
        totalFloors: 39,
        keepVisibleFloors: 20,
        floorInterval: 10,
      }),
    ).toBe(9);

    // 等聊满 #40 楼且记忆提取跟上（lastRecordedFloor = 40, totalFloors = 41）：边界才整步跳到 #19（0..19 共 20 楼隐藏）！
    expect(
      computeStarMemHideCutoffFloor({
        enabled: true,
        lastRecordedFloor: 40,
        totalFloors: 41,
        keepVisibleFloors: 20,
        floorInterval: 10,
      }),
    ).toBe(19);

    // 倘若记忆只记到 #12 楼，哪怕聊天已经到 #50 楼，也绝不隐藏 > #12 的未记录楼层（安全门禁锁在 #9）
    expect(
      computeStarMemHideCutoffFloor({
        enabled: true,
        lastRecordedFloor: 12,
        totalFloors: 50,
        keepVisibleFloors: 20,
        floorInterval: 10,
      }),
    ).toBe(9);
  });

  it('keeps failed outcomes in recent context, then only in the archive and recall index', () => {
    const archive = createEmptyStarMemArchive('threads');
    applyStarMemScribeOutput(archive, [
      '【伏笔】', '赴约 | 已失败 | 末班船已开走', '交信 | 已完成 | 当面签收',
      '出城 | 延期 | 等雨停', '探路 | 暂时搁置 | 缺人', '旧约 | 已完结 | 旧记录',
    ].join('\n'), { floor: 20, userName: '陆' });
    archive.lastRecordedFloor = 20;
    const restored = normalizeStarMemArchive(JSON.parse(JSON.stringify(archive)));
    expect(restored.threads.map((t) => t.status)).toEqual(['failed', 'done', 'active', 'active', 'resolved']);
    const opts = { config: createDefaultStarMemConfig(), userName: '陆', mainCharName: '李', latestUserInput: '' };
    const recent = buildStarMemInjectionPrompts(restored, opts).dynamicPrompt;
    expect(recent).toContain('[已失败] 赴约：末班船已开走');
    expect(recent).toContain('[已完成] 交信：当面签收');
    expect(recent).toContain('[已完结] 旧约');
    restored.lastRecordedFloor = 200;
    expect(buildStarMemInjectionPrompts(restored, opts).dynamicPrompt).not.toContain('<近期已了结事项>');
    expect(formatStarMemReadableMarkdown(restored)).toContain('[已失败] **赴约**：末班船已开走');
    const docs = collectStarMemVectorDocs(restored);
    const failed = docs.find((d) => d.kind === 'thread' && d.text.includes('已失败'))!;
    const recalled = buildStarMemInjectionPrompts(restored, {
      ...opts, semanticDocs: docs, semanticScores: new Map([[failed.docKey, 0.95]]), semanticComplete: true,
    });
    expect(recalled.semanticInjectedKeys).toContain(failed.docKey);
    expect(recalled.dynamicPrompt).toContain('赴约：末班船已开走');
  });

  it('imports BaiBaiBook outcomes and reasons once, including long titles and old plans', () => {
    const archive = createEmptyStarMemArchive('bbs');
    const prefix = '旧码头'.repeat(16);
    const sources = { baiBaiSnapshot: { point: { upToExclusive: 21 }, plans: [
      { id: 'plan:a#0', content: prefix + '赴约', status: 'resolved', outcome: 'failed', resolvedReason: '船已走' },
      { id: 'plan:a#1', content: prefix + '送信', status: 'resolved', outcome: 'done', resolvedReason: '签收' },
      { id: 'plan:b#0', content: '下水', status: 'resolved', outcome: 'cancelled', resolvedReason: '主动放弃' },
      { content: '过桥', status: 'open', note: '等待' },
      { content: '找人', status: 'resolved', detail: '结果不详' },
    ] } };
    expect(convertLegacyMemorySourcesToStarMem(sources, archive).threadsAdded).toBe(5);
    expect(archive.threads.map((t) => [t.status, t.progress])).toEqual([
      ['failed', '船已走'], ['done', '签收'], ['cancelled', '主动放弃'], ['active', '等待'], ['resolved', '结果不详'],
    ]);
    expect(archive.threads[0]?.title).toBe(prefix + '赴约');
    const restored = normalizeStarMemArchive(JSON.parse(JSON.stringify(archive)));
    Object.assign(restored.threads[0]!, { locked: true, title: '手改标题', progress: '手改原因' });
    expect(convertLegacyMemorySourcesToStarMem(sources, restored)).toMatchObject({ threadsAdded: 0, threadsRepaired: 0 });
    expect(restored.threads).toHaveLength(5);
    expect(restored.threads[0]?.progress).toBe('手改原因');
  });

  it('repairs only identifiable old BaiBaiBook entries, preserving manual and newer records', () => {
    const archive = createEmptyStarMemArchive('old');
    const title = '八月十五'.repeat(15);
    archive.threads = [title.slice(0, 48), '手改', '新进展', '本地'].map((name, i) => ({
      id: i === 3 ? 'local' : 'th_bbs_' + i, title: name, status: 'resolved', progress: '',
      startedFloor: 1, updatedFloor: i === 2 ? 50 : 10, locked: i === 1,
    }));
    const sources = { baiBaiSnapshot: { point: { upToExclusive: 11 },
      plans: [title, '手改', '新进展', '本地'].map((content) => ({
        content, status: 'resolved', outcome: 'failed', resolvedReason: '错过期限',
      })),
    } };
    expect(convertLegacyMemorySourcesToStarMem(sources, archive)).toMatchObject({ threadsAdded: 0, threadsRepaired: 1 });
    expect(archive.threads[0]).toMatchObject({ title, status: 'failed', progress: '错过期限' });
    expect(archive.threads.slice(1).every((t) => t.status === 'resolved' && !t.progress)).toBe(true);
    expect(convertLegacyMemorySourcesToStarMem(sources, archive).threadsRepaired).toBe(0);
  });

  it('柏宝书按子节点还原楼层，保留长总结并跳过旧候选', () => {
    const archive = createEmptyStarMemArchive('test', 'test');
    const sources = {
      chatMessages: ['a','b','c'].map((id,i)=>({swipe_id: i===1 ? 1 : 0, extra:{bbs_leaf:{id,text:id.repeat(180),swipe:0}}})),
      baiBaiMeta:{summaries:[
        {id:'top',level:2,childIds:['sub','c'],text:'合卷',timeStart:'春',timeEnd:'夏'},
        {id:'sub',level:1,childIds:['a'],text:'开篇'},
        {id:'old',level:1,childIds:['b'],text:'旧候选'},
      ]},
    };
    expect(convertLegacyMemorySourcesToStarMem(sources,archive)).toMatchObject({timelineAdded:2,chaptersAdded:2});
    expect(archive.chapters.find(c=>c.summary==='合卷')).toMatchObject({fromFloor:0,toFloor:2,timeSpan:'春 至 夏'});
    expect(archive.timeline[0].summary).toHaveLength(180);
    expect(convertLegacyMemorySourcesToStarMem(sources,archive)).toMatchObject({timelineAdded:0,chaptersAdded:0});
  });

  it('converts legacy archives from LittleWhiteBox, BaiBaiBook, and Shujuku (TavernDB_ACU) into StarMem seamlessly', () => {
    const archive = createEmptyStarMemArchive('char:legacy.png::chat1', '沈清秋');
    const res = convertLegacyMemorySourcesToStarMem(
      {
        userName: '洛冰河',
        littleWhiteBox: {
          storySummary: {
            endMesId: 40,
            json: {
              events: [
                { id: 'evt-1', title: '拜师清静峰', timeLabel: '第一年春', summary: '洛冰河奉茶拜入沈清秋门下（#1-#12）', participants: ['沈清秋', '洛冰河'] },
              ],
              characters: { main: [{ name: '沈清秋', role: '清静峰峰主' }] },
              facts: [
                { s: '沈清秋', p: '对洛冰河的态度', o: '暗中护短' },
                { s: '苍穹山派', p: '镇派禁地', o: '灵犀洞封闭潜修' },
              ],
              arcs: [{ name: '无间深渊之劫', trajectory: '距仙盟大会尚余半年' }],
            },
          },
        },
        baiBaiMeta: {
          summaries: [
            { id: 's1', level: 1, timeLabel: '入门卷', text: '入门初期师徒日常与百战峰比试纪要', importedFloorStart: 1, importedFloorEnd: 30 },
          ],
        },
        baiBaiSnapshot: {
          point: { upToExclusive: 56 },
          state: { time: '2026-11-02', location: '清静峰竹舍', situation: '晨课讲授剑意' },
          plans: [{ title: '下山历练除祟', status: 'active', note: '准备前往双湖城' }],
        },
        chatMessages: [
          { mes: '开场' },
          {
            mes: '第1楼',
            TavernDB_ACU_IndependentData: {
              sheet_0: {
                name: '重要角色表',
                content: [
                  ['编码', '姓名', '身份', '对主角态度', '重要经历'],
                  ['C01', '柳清歌', '百战峰峰主', '冷峻认可', '在灵犀洞与沈清秋联手击退魅音夫人。'],
                ],
              },
            },
          },
        ],
      },
      archive,
    );

    expect(res.detectedPlugins).toEqual(['小白X', '柏宝书', '龙血数据库']);
    expect(archive.lastRecordedFloor).toBe(55);
    expect(archive.stage.date).toBe('2026-11-02');
    expect(archive.stage.location).toBe('清静峰竹舍');
    expect(archive.chapters[0]?.title).toBe('入门卷');
    expect(archive.characters['沈清秋']?.attitudeToUser).toBe('暗中护短');
    expect(archive.characters['柳清歌']?.identity).toBe('百战峰峰主');
    expect(archive.characters['柳清歌']?.memories[0]?.detail).toContain('灵犀洞与沈清秋联手击退魅音夫人');
    expect(archive.threads.map((t) => t.title)).toEqual(expect.arrayContaining(['无间深渊之劫', '下山历练除祟']));
  });

  it('never advances lastRecordedFloor on reasoning-only / empty output and self-heals ghost watermarks', () => {
    const archive = createEmptyStarMemArchive('char:test::branch2', '高位禁锢');

    // 1) 推理模型思考耗尽 max_tokens 返回纯英文思考无任何【块名】时：严禁推进 lastRecordedFloor
    const res = applyStarMemScribeOutput(
      archive,
      '**Archiving structured narrative memory dimensions**\nI am currently organizing the core narrative elements...',
      { floor: 10, startFloor: 1, userName: '陆承宥' },
    );
    expect(res.updatedSections).toEqual([]);
    expect(archive.lastRecordedFloor).toBe(0);
    expect(hasAnyStarMemContent(archive)).toBe(false);

    // 2) 若旧版本历史存档留下了「lastRecordedFloor = 10 但五维全空」的幽灵假水位，自动自愈复位回 0
    archive.lastRecordedFloor = 10;
    takeStarMemSnapshot(archive, 10, '第 #1~#10 楼记录前快照');
    expect(repairGhostStarMemWatermark(archive)).toBe(true);
    expect(archive.lastRecordedFloor).toBe(0);
    expect(archive.snapshots).toHaveLength(0);

    // 3) 兼容带序号 Markdown 标题、半角方括号、冒号分隔角色名及外层 markdown 代码围栏
    const fenced = [
      '```markdown',
      '### 1. [舞台]',
      '日期：2026-12-15 星期日',
      '时间：08:15',
      '地点：伦敦东郊工业风Loft公寓',
      '在场：陆承宥、陆承月、楚曜',
      '态势：清晨带早茶登门破冰',
      '',
      '2. 【角色：陆承月】',
      '身份：衡业集团掌权人、三哥',
      '此刻：在岛台前推过黑色私人名片与备用门禁卡',
      '对玩家：克制护短，主动提醒老宅二房动向',
      '亲历记事：无',
      '```',
    ].join('\n');
    const kept = keepOnlyStarMemBlocks(fenced, ['舞台', '角色·']);
    const applied = applyStarMemScribeOutput(archive, kept, { floor: 10, startFloor: 1, userName: '陆承宥' });
    expect(applied.updatedSections).toEqual(['舞台', '角色·陆承月']);
    expect(archive.lastRecordedFloor).toBe(10);
    expect(archive.stage.location).toBe('伦敦东郊工业风Loft公寓');
    expect(archive.characters['陆承月']?.identity).toContain('三哥');
    expect(repairGhostStarMemWatermark(archive)).toBe(false);
  });

  it('supports universal user-customizable excludeTags, extractTags, excludeRegex, and custom tag auto-detection', () => {
    const raw = [
      '预填思考草稿不应泄露</think>',
      '<水印>',
      '> ∂u/∂t = α∂²u/∂x²',
      'Spatial domain discretization: x ∈ [0, L], step size Δx.',
      '</水印>',
      '[_4a_s_c221e]: # (buf-9a65:8fBKXc4rNk9mxV)',
      '<丢失文稿修复>',
      '〔12 月 15 日 星期日 08 : 15 - 伦敦东郊Loft公寓〕',
      '陆承宥打开包铁木门，垂眼看着台阶上的陆承月与楚曜。',
      '</!--注意，>',
      '楚曜递来热腾腾的虾饺与流沙包。</!-->',
      '</丢失文稿修复>',
      '<gw_status>',
      '当前场景：伦敦东郊Loft公寓',
      '</gw_status>',
      '请选择陆承宥的下一步行动：',
      '1. 推回名片',
      '2. 上楼补觉',
      'tips: ["恶搞提示"]',
    ].join('\n');

    // 1) 自动扫描当前对话中的非标准自定义闭合标签（排除内置 think 与标准 HTML div/span）
    const detected = detectCustomTagsInMessages([`<div><span>普通HTML</span></div>\n${raw}`]);
    expect(detected).toEqual(['水印', '丢失文稿修复', 'gw_status']);
    expect(parseStarMemTagList('<水印>, gw_status、小剧场\n<options class="x">')).toEqual([
      '水印',
      'gw_status',
      '小剧场',
      'options',
    ]);

    // 2) 未配置任何自定义标签时：不硬编码删除 <水印>（保证引擎对任意预设完全中立通用），但预填 </think> 与隐形注释仍自动清理
    const defaultClean = cleanFloorProseForScribe(raw);
    expect(defaultClean).not.toContain('预填思考草稿');
    expect(defaultClean).not.toContain('_4a_s_c221e');
    expect(defaultClean).toContain('Spatial domain discretization');

    // 3) 用户配置自定义排除标签 + 自定义排除正则：精准剥离中英文自定义块与无标签行动选项尾巴
    const byExclude = cleanFloorProseForScribe(raw, {
      excludeTags: '水印, <gw_status>',
      excludeRegex: '^请选择.*下一步行动[\\s\\S]*$',
    });
    expect(byExclude).not.toContain('Spatial domain discretization');
    expect(byExclude).not.toContain('当前场景：伦敦东郊Loft公寓');
    expect(byExclude).not.toContain('推回名片');
    expect(byExclude).not.toContain('恶搞提示');
    expect(byExclude).toContain('陆承宥打开包铁木门');
    expect(byExclude).toContain('楚曜递来热腾腾的虾饺与流沙包');

    // 4) 用户配置「仅提取正文标签」白名单：一步甩掉正文容器外部的水印、状态栏与选项；对不含该标签的开场白自动安全回退不丢字
    const byExtract = cleanFloorProseForScribe(raw, { extractTags: '丢失文稿修复, content' });
    expect(byExtract).not.toContain('Spatial domain discretization');
    expect(byExtract).not.toContain('当前场景：伦敦东郊Loft公寓');
    expect(byExtract).not.toContain('推回名片');
    expect(byExtract).toContain('陆承宥打开包铁木门');

    const plainGreeting = cleanFloorProseForScribe('【开场白】伦敦冬夜大雪纷飞，拍卖行门前车灯亮起。', {
      extractTags: '丢失文稿修复',
    });
    expect(plainGreeting).toContain('伦敦冬夜大雪纷飞');

    // 5) 正则语法校验器：坏正则报错提示，但不炸毁清洗流程
    const errs = validateStarMemExcludeRegex('^tips:.*$\n[unclosed_group');
    expect(errs).toHaveLength(1);
    expect(errs[0]?.line).toBe(2);
    expect(() => cleanFloorProseForScribe(raw, { excludeRegex: '[unclosed_group' })).not.toThrow();
  });

  it('detects missing leading floor gaps (#0~#10 missed after #11~#12 recorded) and backfills without clobbering newer stage state', () => {
    const archive = createEmptyStarMemArchive('char:test::gap', '高位禁锢');
    // 模拟旧版：#1~#10 留下假水位 10，随后用户点立即记录先记了 #11~#12
    archive.lastRecordedFloor = 10;
    takeStarMemSnapshot(archive, 12, '第 #11~#12 楼记录前快照');
    applyStarMemScribeOutput(
      archive,
      [
        '【舞台】',
        '日期：2026-12-15 星期日',
        '时间：09:30',
        '地点：伦敦东郊Loft木工桌前',
        '在场：陆承宥',
        '态势：众人离去后独自看手机未读消息',
        '',
        '【时间线】',
        '楼层：#12',
        '事件：陆承宥送走陆承月与楚曜后查看手机示警消息',
        '',
        '【角色·陆承月】',
        '身份：三哥',
        '此刻：已乘车离开公寓',
        '对玩家：冷静克制但留了退路',
        '亲历记事：陆承月留下私人名片与酒店门禁卡后离开Loft公寓。',
      ].join('\n'),
      { floor: 12, startFloor: 11, userName: '陆承宥' },
    );

    const floors = Array.from({ length: 13 }, (_, idx) => ({
      floor: idx,
      isUser: idx > 0 && idx % 2 === 1,
      name: idx % 2 === 1 ? '陆承宥' : '高位禁锢',
      text: `第 ${idx} 楼剧情内容`,
    }));

    expect(findMissingLeadingStarMemEndFloor(floors, archive, 10)).toBe(10);

    // 回补 #0~#10 楼：应补齐早期时间线、人物早期记忆与开局基准日 startDate，但绝不把 #12 的最新舞台与角色此刻状态倒退回 #10！
    applyStarMemScribeOutput(
      archive,
      [
        '【舞台】',
        '日期：2026-12-14 星期六',
        '时间：16:25',
        '地点：伦敦新邦德街拍卖行外',
        '在场：陆承宥、陆承月、楚曜',
        '态势：冬拍散场街角偶遇',
        '',
        '【时间线】',
        '楼层：#4',
        '事件：陆承宥在拍卖行外冷淡回绝陆承月餐叙邀请，收下楚曜追来送的肉桂卷',
        '',
        '【角色·陆承月】',
        '此刻：在街头撑黑伞远望',
        '亲历记事：陆承月在伦敦新邦德街首次尝试接触幼弟陆承宥遭拒。',
      ].join('\n'),
      { floor: 10, startFloor: 0, userName: '陆承宥' },
    );

    expect(findMissingLeadingStarMemEndFloor(floors, archive, 10)).toBeNull();
    expect(archive.stage.location).toBe('伦敦东郊Loft木工桌前');
    expect(archive.stage.time).toBe('09:30');
    expect(archive.stage.startDate).toBe('2026-12-14');
    expect(archive.stage.dayIndex).toBe(2);
    expect(archive.timeline.map((t) => t.floor)).toEqual([4, 12]);
    expect(archive.characters['陆承月']?.currentMood).toBe('已乘车离开公寓');
    expect(archive.characters['陆承月']?.memories.map((m) => m.floor)).toEqual([10, 12]);
  });

  it('summarizes user protagonist character blocks, injects agency-safe user reference, and exports readable Markdown recap', () => {
    const archive = createEmptyStarMemArchive('char:gwjg.png::branch2', '高位禁锢');
    const slices = planStarMemScribeSlices(['陆承宥', '陆承月', '楚曜']);
    expect(slices).toHaveLength(1);

    const msgs = buildStarMemScribeMessages({
      floor: 10,
      startFloor: 0,
      userName: '陆承宥',
      charName: '高位禁锢',
      batchFloors: [
        { floor: 1, isUser: true, name: '陆承宥', text: '刚从互助小组出来，冬天会勾出郁期。' },
        { floor: 2, isUser: false, name: '高位禁锢', text: '陆承月与楚曜在伦敦街角偶遇陆承宥，楚曜递来肉桂卷。' },
      ],
      archive,
      slice: slices[0]!,
      detailLevel: 'detailed',
      customScribePrompt: '重点记录主控生活规矩',
      repairHint: '补齐陆承宥的人物档案与肉桂卷细节',
    });
    expect(msgs[1]!.content).toContain('【详略档位：详细】');
    expect(msgs[1]!.content).toContain('重点记录主控生活规矩');
    expect(msgs[1]!.content).toContain('补齐陆承宥的人物档案与肉桂卷细节');
    expect(msgs[1]!.content).toContain('【角色·陆承宥】');

    applyStarMemScribeOutput(
      archive,
      [
        '【舞台】',
        '日期：2026-12-15 星期日',
        '时间：08:25',
        '地点：伦敦东郊复古Loft公寓岛台',
        '在场：陆承宥、陆承月、楚曜',
        '态势：共进早茶并商议老宅风波',
        '',
        '【角色·陆承宥】',
        '身份：24岁陆家海外四少，居东郊Loft，全屋暖灯昼夜长亮、玄关不落锁',
        '此刻：赤脚立于岛台边喝完热豆浆，手边放着胡桃木短斧',
        '立场：对回港毫无意愿，推回酒店门禁卡拒绝陆家保镖，但答应下午带楚曜兜风',
        '关注点：冬日郁期与老宅后续打扰',
        '已表态：明确立规矩玄关不许落锁；拒绝陆家安保介入',
        '关系：陆承月：从未谋面的三哥，暂许入屋但保持距离',
        '亲历记事：在街角收下楚曜的肉桂卷带回公寓食用；次晨放陆承月与楚曜进屋用早茶，推回门禁卡并应允下午骑机车带楚曜去泰晤士河边。',
        '',
        '【角色·楚曜】',
        '身份：陆承月的伴侣',
        '此刻：坐高脚凳吃虾饺',
        '对玩家：亲近调侃，毫无戒惧',
        '亲历记事：借送肉桂卷与早茶踏入陆承宥居所，主动邀约逛伦敦。',
      ].join('\n'),
      { floor: 10, startFloor: 0, userName: '陆承宥' },
    );

    expect(archive.characters['陆承宥']).toBeDefined();
    expect(archive.characters['陆承宥']?.attitudeToUser).toContain('推回酒店门禁卡');
    expect(archive.characters['陆承宥']?.recentAnswered).toContain('明确立规矩玄关不许落锁');
    expect(archive.characters['陆承宥']?.memories).toHaveLength(1);

    const cfg = createDefaultStarMemConfig();
    const built = buildStarMemInjectionPrompts(archive, {
      config: cfg,
      userName: '陆承宥',
      mainCharName: '高位禁锢',
      latestUserInput: '下午骑机车去泰晤士河边',
      latestChatFloor: 11,
    });
    expect(built.dynamicPrompt).toContain('<主控角色既定状态与行动>');
    expect(built.dynamicPrompt).toContain('严禁代写玩家本轮新发言');
    expect(built.dynamicPrompt).toContain('全屋暖灯昼夜长亮');
    expect(built.dynamicPrompt).toContain('[楚曜]');

    const md = formatStarMemReadableMarkdown(archive, '陆承宥');
    expect(md).toContain('### 陆承宥（主控角色）');
    expect(md).toContain('当前立场：对回港毫无意愿');
  });

  it('detects hidden early floor gaps (< #8), supports full rebuild preserving locked items, and prunes stage/characters on rollback to #0', () => {
    const archive = createEmptyStarMemArchive('char:gap.png::chat', '测试卡');
    archive.lastRecordedFloor = 10;
    archive.stage.location = '第10楼未来书房';
    archive.stage.date = '2026-12-15';
    archive.stage.lockedFields = ['date'];
    archive.stage.updatedFloor = 10;
    archive.timeline.push({
      id: 'tl_8',
      floor: 8,
      time: '08:10',
      location: '院门外',
      present: ['陆承宥', '陆承月'],
      summary: '截停林半仙',
      cause: '',
      effect: '',
    });
    archive.characters['未来新NPC'] = {
      name: '未来新NPC',
      identity: '第10楼才登场的人',
      currentMood: '站立',
      attitudeToUser: '中立',
      unresolvedMind: '',
      recentAnswered: [],
      relations: {},
      memories: [{ id: 'm10', floor: 10, summary: '登场', detail: '第10楼登场' }],
      updatedFloor: 10,
    };
    archive.knowing.push({
      id: 'kn_lock',
      holder: '陆承宥',
      fact: '手动锁定的核心设定',
      source: '手改',
      certainty: '确知',
      floor: 0,
      locked: true,
    });

    // #0 为空，#2/#4/#6 三层曾被其他插件隐藏但现已可读，最早记录却在 #8 -> 立即识别出 #0~#7 漏记
    const floors = [
      { floor: 0, isUser: false, isSystem: true, name: '卡', text: '' },
      ...Array.from({ length: 10 }, (_, idx) => {
        const fl = idx + 1;
        return {
          floor: fl,
          isUser: fl % 2 === 1,
          name: fl % 2 === 1 ? '陆承宥' : '测试卡',
          text: `第 ${fl} 楼正文`,
        };
      }),
    ];
    expect(findMissingLeadingStarMemEndFloor(floors, archive, 10)).toBe(7);

    // 全量重修预清理：清掉未锁定项，但保留锁定的 date 与锁定的 knowing
    const rebuildCopy = JSON.parse(JSON.stringify(archive)) as typeof archive;
    resetUnlockedStarMemForFullRebuild(rebuildCopy);
    expect(rebuildCopy.lastRecordedFloor).toBe(0);
    expect(rebuildCopy.stage.date).toBe('2026-12-15');
    expect(rebuildCopy.stage.location).toBe('');
    expect(rebuildCopy.timeline).toHaveLength(0);
    expect(rebuildCopy.characters['未来新NPC']).toBeUndefined();
    expect(rebuildCopy.knowing).toHaveLength(1);

    // 删楼回退至 #0 楼（无早期快照兜底场景）：未来地点与未来新 NPC 必须彻底清除防穿越，手改锁定项保留
    expect(reconcileStarMemWithChatFloor(archive, 0)).toBe(true);
    expect(archive.lastRecordedFloor).toBe(0);
    expect(archive.stage.location).toBe('');
    expect(archive.stage.date).toBe('2026-12-15');
    expect(archive.characters['未来新NPC']).toBeUndefined();
    expect(archive.knowing).toHaveLength(1);
  });

  it('groups chapters and timeline events into swipeable Time Tree trunks, strips redundant date prefixes, and suppresses duplicate memory summaries', () => {
    const trunks = groupStarMemTimelineTree(
      [
        {
          id: 't1',
          floor: 1,
          time: '12月14日 星期六 16:20~16:25',
          location: '拍卖行外',
          present: ['陆承宥', '楚曜'],
          summary: '扶住打滑的楚曜',
          cause: '台阶结冰',
          effect: '初次照面',
        },
        {
          id: 't2',
          floor: 4,
          time: '12月14日 星期六 16:30',
          location: '街角',
          present: ['陆承宥', '楚曜'],
          summary: '收下肉桂卷',
          cause: '楚曜追来致谢',
          effect: '带回公寓',
        },
        {
          id: 't3',
          floor: 8,
          time: '12月15日 星期日 08:10',
          location: '东郊Loft院门',
          present: ['陆承宥', '陆承月', '楚曜'],
          summary: '截停林半仙',
          cause: '老宅查八字',
          effect: '开门入屋',
        },
      ],
      [
        {
          id: 'c1',
          fromFloor: 0,
          toFloor: 0,
          title: '序章·伦敦冬雨',
          timeSpan: '开局前',
          summary: '独居伦敦二十四年',
        },
      ],
    );

    expect(trunks).toHaveLength(3);
    expect(trunks[0]?.kind).toBe('chapter');
    expect(trunks[1]?.label).toBe('12月14日');
    expect(trunks[1]?.subLabel).toBe('星期六');
    expect(trunks[1]?.events).toHaveLength(2);
    expect(trunks[2]?.label).toBe('12月15日');
    expect(trunks[2]?.events).toHaveLength(1);

    expect(extractTimelineClockLabel('12月14日 星期六 16:20~16:25', '12月14日')).toBe('16:20~16:25');
    expect(
      hasDistinctMemorySummary(
        '陆承宥从互助小组离开后在街角扶住楚曜，因反感陆承月高高在上的认亲',
        '陆承宥从互助小组离开后在街角扶住楚曜，因反感陆承月高高在上的认亲与指令，当面拒吃晚饭。',
      ),
    ).toBe(false);
    expect(hasDistinctMemorySummary('天台递伞之约', '暴雨夜在第一医院天台将黑伞留给林雾。')).toBe(true);
  });

  it('fuses semantic vector/rerank scores with BM25 via RRF while strictly preserving anti-omniscience lock', () => {
    const archive = createEmptyStarMemArchive('char:gw.png::vec1', '陆承月');
    archive.lastRecordedFloor = 80;
    archive.stage.present = ['陆承宥', '陆承月'];
    archive.stage.location = '伦敦公寓';

    // 主控拥有多条历史记忆：m1 字面不含“小时候/失控”，但语义对应“十四岁拎消防斧将闯入者砍伤送医”
    archive.characters['陆承宥'] = {
      name: '陆承宥',
      identity: '独居木雕师',
      currentMood: '冷淡戒备',
      attitudeToUser: '拒绝家族摆布',
      unresolvedMind: '',
      recentAnswered: [],
      relations: {},
      updatedFloor: 80,
      memories: [
        { id: 'm1', floor: 2, summary: '十四岁防卫重伤闯入者', detail: '十四岁在老宅拎起消防斧将强行破门的闯入者砍进重症监护室。' },
        { id: 'm2', floor: 15, summary: '采购木料', detail: '在东郊木材市场挑选了一块北美黑胡桃木。' },
        { id: 'm3', floor: 30, summary: '修补窗框', detail: '用砂纸打磨工作台边缘并加固窗栓。' },
        { id: 'm4', floor: 65, summary: '泡黑咖啡', detail: '清晨磨豆冲了一杯不加糖的黑咖啡。' },
        { id: 'm5', floor: 72, summary: '收下糕点', detail: '在街角接过纸袋装的肉桂卷带回楼上。' },
      ],
    };

    // 知情表含 40 条在场知识 + 1 条不在场角色「楚曜」独知的秘密（测试高向量分绝不能击穿防天眼隔离）
    for (let i = 1; i <= 40; i++) {
      archive.knowing.push({
        id: `k_on_${i}`,
        holder: '陆承月',
        certainty: '确知',
        fact: `陆家公开卷宗第 ${i} 项常规商业记录`,
        source: '家族简报',
        floor: i,
      });
    }
    archive.knowing.push({
      id: 'k_secret_offstage',
      holder: '楚曜',
      certainty: '确知',
      fact: '楚曜私下藏着童年火灾现场留下的半枚铜扣',
      source: '私藏旧物',
      floor: 12,
    });

    const docs = collectStarMemVectorDocs(archive);
    expect(buildStarMemVectorCollectionId(archive.chatKey)).toMatch(/^stn_mem_[0-9a-f]{16}$/);
    const diff0 = diffStarMemVectorHashes([], docs);
    expect(diff0.toInsert).toHaveLength(docs.length);
    expect(diff0.toDeleteHashes).toHaveLength(0);
    const diffSame = diffStarMemVectorHashes(docs.map((d) => d.hash), docs);
    expect(diffSame.toInsert).toHaveLength(0);
    expect(diffSame.toDeleteHashes).toHaveLength(0);

    // 验证 Int8 对称量化余弦相似度精度（误差 < 0.01）
    const rawV1 = [0.24, -0.61, 0.48, 0.12, -0.55, 0.19];
    const rawV2 = [0.25, -0.59, 0.47, 0.10, -0.56, 0.21];
    const ortho = [0.61, 0.24, 0, 0, 0, 0];
    const qV1 = quantizeFloatVectorToInt8(rawV1);
    expect(cosineSimilarityWithInt8(rawV2, qV1)).toBeGreaterThan(0.99);
    expect(Math.abs(cosineSimilarityWithInt8(ortho, qV1))).toBeLessThan(0.03);

    const cfg = createDefaultStarMemConfig();
    cfg.maxMemoriesPerChar = 3; // 保底最近 2 条 (m4, m5) + 检索 1 条

    // 1) 关闭五通道混合算法的纯字面 BM25 下：“别逼我像童年那样彻底失控动手” 与 m1 无任何双字词面重合，捞不到 m1；开启五通道混合算法则零 LLM 即可靠叙事概念槽命中
    const bm25Only = buildStarMemInjectionPrompts(archive, {
      config: { ...cfg, algoRecallEnabled: false },
      userName: '陆承宥',
      mainCharName: '陆承月',
      latestUserInput: '别逼我像童年那样彻底失控动手',
      latestChatFloor: 81,
    });
    expect(bm25Only.dynamicPrompt).not.toContain('消防斧');

    const zeroLlmAlgo = buildStarMemInjectionPrompts(archive, {
      config: cfg,
      userName: '陆承宥',
      mainCharName: '陆承月',
      latestUserInput: '别逼我像童年那样彻底失控动手',
      latestChatFloor: 81,
    });
    expect(zeroLlmAlgo.dynamicPrompt).toContain('消防斧');
    expect(zeroLlmAlgo.dynamicPrompt).not.toContain('半枚铜扣');

    // 2) 传入向量/Rerank 语义分（同时故意给不在场的楚曜秘密 0.99 满分）：m1 被精准捞回，而不在场的楚曜秘密依然被防天眼锁死拦截！
    const semanticScores = new Map<string, number>([
      ['mem:陆承宥:m1', 0.89],
      ['know:k_secret_offstage', 0.99],
    ]);
    const hybrid = buildStarMemInjectionPrompts(archive, {
      config: cfg,
      userName: '陆承宥',
      mainCharName: '陆承月',
      latestUserInput: '别逼我像童年那样彻底失控动手',
      latestChatFloor: 81,
      semanticScores,
    });
    expect(hybrid.dynamicPrompt).toContain('消防斧');
    expect(hybrid.dynamicPrompt).not.toContain('半枚铜扣');
    expect(hybrid.semanticHitCount).toBe(2);
  });

  it('enforces maxDynamicTokens budget cap by structured priority tiers and compacts historical snapshots without breaking rollback', () => {
    const archive = createEmptyStarMemArchive('char:gw.png::budget', '林雾');
    archive.lastRecordedFloor = 240;
    archive.stage = {
      date: '2026-10-20',
      weekday: '星期二',
      time: '23:40',
      startDate: '2026-10-14',
      dayIndex: 7,
      location: '第一医院地下档案室',
      present: ['林雾', '陆巡'],
      situation: '停电封锁中核对十年前失踪病历原件',
      lockedFields: [],
      milestones: [{ id: 'ms1', event: '天亮前移交底档', date: '2026-10-21' }],
      updatedFloor: 240,
    };

    for (let i = 1; i <= 35; i++) {
      archive.knowing.push({
        id: `kn_${i}`,
        holder: '林雾',
        certainty: '确知',
        fact: `第 ${i} 份封存实验记录记载了旧病房编号与值班医师签名明细，涉及多方证词核验`,
        source: '档案柜底册',
        floor: i * 4,
      });
    }
    for (const cname of ['林雾', '陆巡', '陈医生', '周护士', '副院长', '保安老张']) {
      archive.characters[cname] = {
        name: cname,
        identity: `${cname}的详细身份职责与院内履历背景`,
        currentMood: '神色紧绷，紧盯走廊尽头应急灯',
        attitudeToUser: '暂结同盟但保留底牌',
        unresolvedMind: '担心外部监控备份尚未彻底切断',
        recentAnswered: ['钥匙来源', '值班表调换原因', 'B2门禁卡密码'],
        relations: { 院长: '互相制衡', 档案员: '暗中接应' },
        updatedFloor: 200,
        memories: Array.from({ length: 10 }, (_, idx) => ({
          id: `${cname}_m_${idx}`,
          floor: idx * 15 + 3,
          summary: `${cname}第${idx}段经历`,
          detail: `${cname}在旧住院部第 ${idx + 1} 次排查封存病历柜，核对了药房出入库凭据与夜班交接单。`,
        })),
      };
    }
    for (let i = 1; i <= 25; i++) {
      archive.timeline.push({
        id: `tl_${i}`,
        floor: i * 9,
        time: '22:15',
        location: '旧住院部走廊',
        present: ['林雾', '陆巡'],
        summary: `第 ${i} 阶段潜入排查与封条核验经过`,
        cause: '发现监控盲区',
        effect: '取得下一层钥匙',
      });
    }
    for (let i = 1; i <= 14; i++) {
      archive.threads.push({
        id: `th_${i}`,
        title: `未解悬念支线 #${i}`,
        status: 'active',
        progress: `正在追查第 ${i} 批失踪名单的转院去向与签字人下落`,
        startedFloor: i * 5,
        updatedFloor: 200 + i,
      });
    }

    const unbudgeted = buildStarMemInjectionPrompts(archive, {
      config: { enableStaticEpoch: false, maxMemoriesPerChar: 6, maxDynamicTokens: 0 },
      userName: '玩家',
      mainCharName: '林雾',
      latestUserInput: '继续查下一排柜子',
      latestChatFloor: 241,
    });
    expect(unbudgeted.dynamicTokens).toBeGreaterThan(1600);
    expect(unbudgeted.trimmedByBudget).toBeUndefined();

    const capped = buildStarMemInjectionPrompts(archive, {
      config: { enableStaticEpoch: false, maxMemoriesPerChar: 6, maxDynamicTokens: 900 },
      userName: '玩家',
      mainCharName: '林雾',
      latestUserInput: '继续查下一排柜子',
      latestChatFloor: 241,
    });
    expect(capped.trimmedByBudget).toBe(true);
    expect(capped.dynamicTokens).toBeLessThanOrEqual(900);
    // 核心高优先级板块（当前舞台、知情边界、在场人物、未完结伏笔）必须完整闭合保留
    expect(capped.dynamicPrompt).toContain('<当前舞台>');
    expect(capped.dynamicPrompt).toContain('</当前舞台>');
    expect(capped.dynamicPrompt).toContain('<信息知情边界>');
    expect(capped.dynamicPrompt).toContain('<在场人物状态与记忆>');
    expect(capped.dynamicPrompt).toContain('<未完结伏笔>');

    // 验证历史快照分层瘦身：连拍 30 份快照后总数不超过 MAX_STARMEM_SNAPSHOTS，内部剥离冗余 frozenStaticBlock，且回退可 100% 还原冻结块
    archive.chapters = [
      { id: 'c1', fromFloor: 1, toFloor: 60, title: '第一章·夜班异动', timeSpan: '第1~2天', summary: '发现旧档被抽换' },
    ];
    archive.frozenThroughFloor = 60;
    archive.frozenStaticBlock = '<星忆·长期章节卷宗>\n原始冻结文本\n</星忆·长期章节卷宗>';
    for (let fl = 10; fl <= 300; fl += 10) {
      takeStarMemSnapshot(archive, fl, `第 #${fl} 楼快照`, fl === 80 ? 'dream' : 'record');
    }
    expect(archive.snapshots.length).toBeLessThanOrEqual(MAX_STARMEM_SNAPSHOTS);
    expect(compactStarMemSnapshots(archive.snapshots)).toHaveLength(archive.snapshots.length);
    expect(archive.snapshots.every((s) => s.state.frozenStaticBlock === '')).toBe(true);
    // 最近 8 份（#230~#300）密集完整保留，且最早期初始快照（#10）保留
    expect(archive.snapshots[0]?.floor).toBe(10);
    expect(archive.snapshots.slice(-8).map((s) => s.floor)).toEqual([230, 240, 250, 260, 270, 280, 290, 300]);

    archive.chapters = [];
    archive.frozenThroughFloor = 0;
    archive.frozenStaticBlock = '';
    expect(rollbackStarMemToSnapshot(archive, 300)).toBe(true);
    expect(archive.frozenStaticBlock).toContain('第一章·夜班异动');
  });

  it('formats protagonist wardrobe sync blocks and merges them idempotently without duplicate stacking', () => {
    const userRec = {
      name: '陆承宥',
      identity: '独居伦敦的木雕手艺人，陆家失散次子',
      currentMood: '左掌包着纱布，在院内修整工具',
      attitudeToUser: '立下入屋三不准规矩，拒绝回老宅认祖',
      unresolvedMind: '提防老宅借八字追查过往',
      recentAnswered: ['不回老宅吃团圆饭'],
      relations: { 陆承月: '三哥，暂准进门但划清界限', 楚曜: '收留借宿的少年' },
      updatedFloor: 12,
      memories: [
        { id: 'u1', floor: 4, summary: '扶住楚曜', detail: '在结冰台阶扶住滑倒的楚曜并收下肉桂卷。', pinned: true },
        { id: 'u2', floor: 10, summary: '截停林半仙', detail: '在院门外截停打听八字的林半仙。' },
      ],
    };

    const block1 = formatProtagonistWardrobeSyncBlock(userRec, { cardName: '高位禁锢', lastRecordedFloor: 12 });
    expect(block1).toContain('【本局近况补充 · 《高位禁锢》 · 截至 #12 楼】');
    expect(block1).toContain('立下入屋三不准规矩');
    expect(block1).toContain('陆承月（三哥');

    const baseDesc = '姓名：陆承宥\n外貌：黑发灰眸，常穿深灰工装围裙。';
    const mergedOnce = mergeProtagonistSyncIntoPersonaDesc(baseDesc, block1);
    expect(mergedOnce).toContain(baseDesc);
    expect(mergedOnce).toContain('截至 #12 楼');

    const block2 = formatProtagonistWardrobeSyncBlock(
      { ...userRec, currentMood: '伤势愈合，准备赴春季木雕展' },
      { cardName: '高位禁锢', lastRecordedFloor: 24 },
    );
    const mergedTwice = mergeProtagonistSyncIntoPersonaDesc(mergedOnce, block2);
    expect(mergedTwice.match(/【本局近况补充/g)).toHaveLength(1);
    expect(mergedTwice).not.toContain('截至 #12 楼');
    expect(mergedTwice).toContain('截至 #24 楼');
    expect(mergedTwice).toContain('春季木雕展');

    const weaverReq = buildProtagonistWeaverRequest(userRec, { cardName: '高位禁锢', lastRecordedFloor: 12 });
    expect(weaverReq).toContain('陆承宥');
    expect(weaverReq).toContain('【本局近况补充');
  });

  it('chunks floor prose, weights query segments with a focus floor, and combines unit vectors', () => {
    const prose = '雨下得很大。林雾把钥匙递过去，轻声说：“别弄丢了。”陆巡没有接话，只是把伞往她那边倾了倾。'.repeat(6);
    const chunks = chunkFloorTextForVector(prose, 80, 5);
    expect(chunks.length).toBeGreaterThan(1);
    expect(chunks.length).toBeLessThanOrEqual(5);
    expect(chunks.every((c) => c.length <= 80)).toBe(true);
    expect(chunkFloorTextForVector('   ')).toEqual([]);

    // 上上条玩家 15 字、上一条 AI 1500 字、本轮玩家 12 字：本轮至少占 35%，长篇 AI 不能抢走权重
    const w = computeQuerySegmentWeights([15, 1500, 12]);
    expect(w).toHaveLength(3);
    expect(w.reduce((a, b) => a + b, 0)).toBeCloseTo(1, 5);
    expect(w[2]!).toBeGreaterThanOrEqual(0.35);
    expect(w[1]!).toBeLessThan(w[2]!);
    expect(computeQuerySegmentWeights([40])).toEqual([1]);

    const combined = combineWeightedQueryVectors([[2, 0], [0, 5]], [0.25, 0.75]);
    expect(combined[0]).toBeCloseTo(0.25, 5);
    expect(combined[1]).toBeCloseTo(0.75, 5);
  });

  it('indexes recorded floor prose as raw chunks and keeps them behind the anti-omniscience scene filter', () => {
    const archive = createEmptyStarMemArchive('char:gw.png::raw', '陆承月');
    archive.lastRecordedFloor = 6;
    archive.stage.present = ['陆承宥', '陆承月'];
    archive.timeline = [
      { id: 't2', floor: 2, time: '', location: '街角', present: ['陆承宥', '陆承月'], summary: '街角初遇', cause: '', effect: '' },
      { id: 't4', floor: 4, time: '', location: '老宅', present: ['楚曜'], summary: '楚曜独自藏起铜扣', cause: '', effect: '' },
    ];
    archive.characters['楚曜'] = {
      name: '楚曜',
      identity: '借宿少年',
      currentMood: '',
      attitudeToUser: '',
      unresolvedMind: '',
      recentAnswered: [],
      relations: {},
      updatedFloor: 4,
      memories: [{ id: 'cm1', floor: 4, summary: '藏铜扣', detail: '在老宅架子后藏起半枚铜扣。' }],
    };
    const floors = [
      { floor: 0, isUser: false, name: '陆承月', text: '' },
      { floor: 1, isUser: true, name: '陆承宥', text: '把伞留下吧，路上小心点。' },
      { floor: 2, isUser: false, name: '陆承月', text: '陆承月接过伞，说改天一定登门道谢。' },
      { floor: 4, isUser: false, name: '旁白', text: '楚曜把半枚铜扣塞进架子最里层，谁也没告诉。' },
      { floor: 8, isUser: false, name: '陆承月', text: '还没记录的楼层不该进索引。' },
    ];
    const docs = collectStarMemVectorDocs(archive, { floors, includeRaw: true });
    const raws = docs.filter((d) => d.kind === 'raw');
    expect(raws.map((d) => d.floor)).toEqual([1, 2, 4]);
    expect(raws.find((d) => d.floor === 4)?.presentAtTime).toEqual(['楚曜']);
    expect(raws.find((d) => d.floor === 1)?.presentAtTime).toEqual(['陆承宥', '陆承月']);
    expect(collectStarMemVectorDocs(archive).some((d) => d.kind === 'raw')).toBe(false);

    const scene = { userName: '陆承宥', mainCharName: '陆承月', latestUserInput: '那把伞呢' };
    const allowed = filterStarMemVectorDocsForScene(archive, docs, scene);
    expect(allowed.some((d) => d.docKey === 'raw:4:0')).toBe(false);
    expect(allowed.some((d) => d.docKey === 'mem:楚曜:cm1')).toBe(false);
    expect(allowed.some((d) => d.docKey === 'raw:2:0')).toBe(true);
    // 玩家点名提到楚曜时，楚曜的记忆与他在场的原文才可召回
    const mentioned = filterStarMemVectorDocsForScene(archive, docs, { ...scene, latestUserInput: '楚曜最近在忙什么' });
    expect(mentioned.some((d) => d.docKey === 'raw:4:0')).toBe(true);
    expect(mentioned.some((d) => d.docKey === 'mem:楚曜:cm1')).toBe(true);

    const cfg = { ...createDefaultStarMemConfig(), vectorEnabled: true, vectorIndexRawText: true };
    const scores = new Map<string, number>([
      ['raw:2:0', 0.81],
      ['raw:4:0', 0.97],
    ]);
    const built = buildStarMemInjectionPrompts(archive, {
      config: cfg,
      userName: '陆承宥',
      mainCharName: '陆承月',
      latestUserInput: '那把伞呢',
      latestChatFloor: 20,
      semanticScores: scores,
      semanticComplete: true,
      semanticDocs: docs,
    });
    expect(built.dynamicPrompt).toContain('<相关往事·语义召回>');
    expect(built.dynamicPrompt).toContain('登门道谢');
    expect(built.dynamicPrompt).toContain('当时在场：陆承宥、陆承月');
    expect(built.dynamicPrompt).not.toContain('塞进架子');
    expect(built.semanticInjectedKeys).toEqual(['raw:2:0']);
  });

  it('drops lexical-only hits below the semantic gate when vector scores cover every candidate', () => {
    const mems = [
      { id: 'a', floor: 3, summary: '另一把钥匙', detail: '食堂阶姨丢了一把钥匙。' },
      { id: 'b', floor: 5, summary: '档案室钥匙', detail: '林雾在雨夜把档案室钥匙交给陆巡保管。' },
      { id: 'c', floor: 7, summary: '暴雨天台', detail: '两人在天台核对失踪病历的页码。' },
      { id: 'd', floor: 30, summary: '近事1', detail: '近期事件一。' },
    ];
    const sem = new Map<string, number>([
      ['mem:林雾:a', 0.12],
      ['mem:林雾:b', 0.66],
      ['mem:林雾:c', 0.58],
      ['mem:林雾:d', 0.05],
    ]);
    const gated = pickCharacterMemories(mems, '钥匙还在吗', 2, 0, {
      ownerName: '林雾',
      semanticScores: sem,
      semanticComplete: true,
      recentVisibleAfterFloor: 20,
    });
    expect(gated.map((m) => m.id)).toEqual(['b', 'c']);
  });

  it('parses SJC / SDC / QQJ story time markers while ignoring unreplaced placeholders', () => {
    expect(
      parseSjcTimeMarkers(
        '<!-- SJC-start | date=[Date] | weekday=[Weekday] | time=[Time] -->\n正文\n<!-- SJC-end | date=[Date] | weekday=[Weekday] | time=[Time] -->',
      ),
    ).toBeNull();

    const std = parseSjcTimeMarkers(
      '<!-- SJC-start | date=2025-10-04 | weekday=周二 | time=15:30 -->\n推门进屋。\n<!-- SJC-end | date=2025-10-04 | weekday=周二 | time=16:05 -->',
    );
    expect(std).toEqual({
      namespace: 'SJC',
      start: { date: '2025-10-04', weekday: '周二', time: '15:30' },
      end: { date: '2025-10-04', weekday: '周二', time: '16:05' },
    });
    expect(formatFloorStoryTimeSpan(std!)).toBe('2025-10-04 周二 15:30 → 16:05');
    expect(formatFloorStoryEventTime(std!)).toBe('2025-10-04 周二 15:30~16:05');

    const bracketEn = parseSjcTimeMarkers(
      '<!-- SJC-start | date=[2025年10月5日] | weekday=[Wednesday] | time=[０９：１５] -->正文<!-- SJC-end | date=[2025年10月5日] | weekday=[Wed] | time=[10:00] -->',
    );
    expect(bracketEn?.start).toEqual({ date: '2025年10月5日', weekday: '周三', time: '09:15' });
    expect(bracketEn?.end).toEqual({ date: '2025年10月5日', weekday: '周三', time: '10:00' });

    const qqj = parseSjcTimeMarkers(
      '<!-- QQJ-start | date=大陆历1686年10月4日 | weekday=未知 | time=戌时二刻 -->正文<!-- QQJ-end | date=大陆历1686年10月4日 | weekday=未知 | time=亥时初 -->',
    );
    expect(qqj).toEqual({
      namespace: 'QQJ',
      start: { date: '大陆历1686年10月4日', weekday: '', time: '戌时二刻' },
      end: { date: '大陆历1686年10月4日', weekday: '', time: '亥时初' },
    });
    expect(
      hasPeerStoryClockInFloors([
        { floor: 1, isUser: false, name: '角色', text: '正文', storyTime: qqj! },
      ]),
    ).toBe(true);
    expect(
      hasPeerStoryClockInFloors([
        { floor: 1, isUser: false, name: '角色', text: '正文', storyTime: std! },
      ]),
    ).toBe(false);
  });

  it('校准混合纪年时修复重复日期，保留同楼时刻和锁定项', () => {
    const archive = createEmptyStarMemArchive('chat:era');
    const prefix = '衍朝贞明三年10月14日 周三';
    const event = { id: 'a', floor: 2, time: (prefix + ' ').repeat(18) + '17:40 左右', location: '庙外', present: [], summary: '出门', cause: '', effect: '' };
    archive.timeline = [event, { ...event, id: 'b', time: '18:10' }, { ...event, id: 'c', locked: true }];
    const floors = [{ floor: 2, storyTime: parseSjcTimeMarkers('<!-- SJC-end | date=衍朝贞明三年10月14日 | weekday=周三 | time=19:00 -->')! }];
    expect(applyFloorStoryTimesToArchive(archive, [])).toBe(true);
    expect(applyFloorStoryTimesToArchive(archive, floors)).toBe(true);
    expect(archive.timeline.map(e => e.time)).toEqual([prefix + ' 17:40 左右', prefix + ' 18:10', (prefix + ' ').repeat(18) + '17:40 左右']);
    expect(extractTimelineClockLabel(event.time)).toBe('17:40 左右');
    expect(applyFloorStoryTimesToArchive(archive, floors)).toBe(false);
  });

  it('drives timeline tree trunks, clock spans, scribe prompt headers, and stage date from SJC markers while preserving locks', () => {
    const archive = createEmptyStarMemArchive('chat:sjc', '林雾');
    archive.timeline = [
      { id: 't1', floor: 2, time: '下午', location: '书房', present: ['林雾'], summary: '核对旧病历', cause: '', effect: '' },
      { id: 't2', floor: 4, time: '18:10', location: '走廊', present: ['林雾'], summary: '交换钥匙', cause: '', effect: '' },
      { id: 't3', floor: 6, time: '手改时间', location: '天台', present: ['林雾'], summary: '锁定节点', cause: '', effect: '', locked: true },
      { id: 't4', floor: 8, time: '', location: '茶楼', present: ['林雾'], summary: '古风支线', cause: '', effect: '' },
    ];
    const floors = [
      {
        floor: 2,
        isUser: false,
        name: '林雾',
        text: '核对旧病历正文',
        storyTime: parseSjcTimeMarkers(
          '<!-- SJC-start | date=2025-10-04 | weekday=周六 | time=15:30 -->x<!-- SJC-end | date=2025-10-04 | weekday=周六 | time=16:00 -->',
        )!,
      },
      {
        floor: 3,
        isUser: true,
        name: '陆巡',
        text: '我们去走廊看看',
      },
      {
        floor: 4,
        isUser: false,
        name: '林雾',
        text: '没有单独打标记但紧跟同日',
      },
      {
        floor: 6,
        isUser: false,
        name: '林雾',
        text: '锁定楼层',
        storyTime: parseSjcTimeMarkers(
          '<!-- SJC-start | date=2025-10-06 | weekday=周一 | time=20:00 -->x<!-- SJC-end | date=2025-10-06 | weekday=周一 | time=21:00 -->',
        )!,
      },
      {
        floor: 8,
        isUser: false,
        name: '林雾',
        text: '架空纪年测试',
        storyTime: parseSjcTimeMarkers(
          '<!-- SJC-start | date=贞观三年腊月初八 | weekday=未知 | time=戌时二刻 -->x<!-- SJC-end | date=贞观三年腊月初八 | weekday=未知 | time=亥时初 -->',
        )!,
      },
    ];

    const msgs = buildStarMemScribeMessages({
      floor: 6,
      startFloor: 2,
      userName: '陆巡',
      charName: '林雾',
      batchFloors: floors.slice(0, 4),
      archive,
      slice: planStarMemScribeSlices(['林雾'])[0]!,
    });
    expect(msgs[1]!.content).toContain('（本楼时间：2025-10-04 周六 15:30 → 16:00）');

    expect(applyFloorStoryTimesToArchive(archive, floors.slice(0, 4))).toBe(true);
    expect(archive.timeline.find((x) => x.id === 't1')?.time).toBe('2025-10-04 周六 15:30~16:00');
    expect(archive.timeline.find((x) => x.id === 't2')?.time).toBe('2025-10-04 周六 18:10');
    expect(archive.timeline.find((x) => x.id === 't3')?.time).toBe('手改时间');
    expect(archive.stage.startDate).toBe('2025-10-04');
    expect(archive.stage.date).toBe('2025-10-06');
    expect(archive.stage.weekday).toBe('周一');
    expect(archive.stage.time).toBe('21:00');
    expect(archive.stage.dayIndex).toBe(3);
    // 幂等校验
    expect(applyFloorStoryTimesToArchive(archive, floors.slice(0, 4))).toBe(false);

    // 锁定舞台 date 后不覆盖 date，但未锁定的 time 仍随新楼推进
    archive.stage.lockedFields = ['date'];
    expect(applyFloorStoryTimesToArchive(archive, floors)).toBe(true);
    expect(archive.stage.date).toBe('2025-10-06');
    expect(archive.stage.time).toBe('亥时初');
    expect(archive.timeline.find((x) => x.id === 't4')?.time).toBe('贞观三年腊月初八 戌时二刻~亥时初');

    const trunks = groupStarMemTimelineTree(archive.timeline.filter((x) => x.id !== 't3'));
    expect(trunks.map((t) => ({ label: t.label, sub: t.subLabel, count: t.events.length }))).toEqual([
      { label: '10月4日', sub: '周六', count: 2 },
      { label: '腊月初八', sub: '贞观三年', count: 1 },
    ]);
    expect(extractTimelineClockLabel(archive.timeline[0]!.time, '10月4日')).toBe('15:30~16:00');
    expect(extractTimelineClockLabel(archive.timeline[3]!.time, '腊月初八')).toBe('戌时二刻~亥时初');
  });

  it('splits multi-event single 【时间线】 blocks during scribe apply AND self-heals existing jammed timeline blobs', () => {
    const rawMultiInOneBlock = `【时间线】
楼层：#1~#3
时间：12-14 15:40~16:20
地点：希思罗机场至新邦德街
在场：陆承宥、陆承月、楚曜
事件：陆承宥骑机车在街头与陆承月一行照面。
因：刚抵伦敦被认出。
果：伦敦街头照面。
楼层：#4~#6
时间：12-14 16:25~16:30
地点：新邦德街街角露天车位
在场：陆承宥、楚曜（陆承月在五十米外注视）
事件：楚曜追至机车旁自报姓名并送上肉桂卷，陆承宥将其揣进大衣内袋后骑车离开。
因：楚曜见陆承宥手冷且未接食物，不顾陆承月阻拦跑去把热食送到车旁。
果：陆承宥回东郊Loft公寓吃下肉桂卷；陆承月与楚曜乘车回酒店，途中提及十四岁旧案与老宅动向。
楼层：#7~#8
时间：12-14 20:15~21:05
地点：东郊Loft公寓 / 梅费尔区酒店总统套房
在场：陆承宥（公寓）；陆承月、楚曜（酒店）
事件：陆承宥无视陆承月来电要求与楚曜好友申请，专注削木头至凌晨。
因：陆承月发消息要求九点前致电并告知林半仙落地。
果：陆承宥把手机埋进刨花堆削完一只木兔，避开了与陆承月的直接通话。
楼层：#8~#9
时间：12-15 08:10左右
地点：伦敦东郊Loft公寓院门外及玄关
在场：陆承宥、陆承月、楚曜、林半仙
事件：老宅保镖陪林半仙上门欲合八字，被陆承月和楚曜截停。
因：老宅安排林半仙上门。
果：陆承宥拎短斧开门沉默盯着他们。`;

    expect(parseTimelineRecordsFromBlock(rawMultiInOneBlock.replace(/^【时间线】\s*/, ''))).toHaveLength(4);

    const fresh = createEmptyStarMemArchive('chat:multi-tl', '陆承月');
    applyStarMemScribeOutput(fresh, rawMultiInOneBlock, {
      floor: 10,
      startFloor: 1,
      userName: '陆承宥',
    });
    expect(fresh.timeline).toHaveLength(4);
    expect(fresh.timeline.map((e) => e.floor)).toEqual([3, 6, 8, 9]);
    expect(fresh.timeline[0]!.effect).toBe('伦敦街头照面。');
    expect(fresh.timeline[3]!.time).toBe('12-15 08:10左右');

    // 模拟历史旧档已把 4 条事件粘连进单条节点的 effect（甚至同行空格拼接）+ 后续 #12 仅写时刻未写日期
    const jammed = createEmptyStarMemArchive('chat:jammed', '陆承月');
    jammed.timeline = [
      {
        id: 'tl_old_1',
        floor: 1,
        time: '12-14 15:40~16:20',
        location: '希思罗机场至新邦德街',
        present: ['陆承宥', '陆承月'],
        summary: '陆承宥骑机车在街头与陆承月一行照面。',
        cause: '刚抵伦敦被认出。',
        effect:
          '伦敦街头照面。 楼层：#4~#6 时间：12-14 16:25~16:30 地点：新邦德街街角露天车位 在场：陆承宥、楚曜 事件：楚曜追至机车旁送上肉桂卷。 因：见陆承宥手冷。 果：揣进大衣离开。 楼层：#8~#9 时间：12-15 08:10左右 地点：东郊Loft公寓 在场：陆承宥、陆承月、楚曜 事件：林半仙上门被截停。 因：老宅施压。 果：拎短斧开门。',
      },
      {
        id: 'tl_old_2',
        floor: 12,
        time: '09:30~10:15',
        location: '东郊Loft客厅',
        present: ['陆承宥', '陆承月'],
        summary: '进屋商议应对老宅。',
        cause: '',
        effect: '',
      },
    ];

    expect(repairConcatenatedTimelineEvents(jammed)).toBe(true);
    expect(jammed.timeline).toHaveLength(4);
    expect(jammed.timeline.map((e) => e.floor)).toEqual([1, 6, 9, 12]);
    expect(jammed.timeline[0]!.effect).toBe('伦敦街头照面。');
    expect(jammed.timeline[1]!.summary).toBe('楚曜追至机车旁送上肉桂卷。');
    expect(jammed.timeline[2]!.time).toBe('12-15 08:10左右');
    // 幂等：再次执行不再重复变动
    expect(repairConcatenatedTimelineEvents(jammed)).toBe(false);

    // #12 仅写时刻 "09:30~10:15"，应顺延归入前序 "12月15日" 主干，不再裂出 "#11~#20 楼"
    const trunks = groupStarMemTimelineTree(jammed.timeline);
    expect(trunks.map((t) => ({ label: t.label, count: t.events.length }))).toEqual([
      { label: '12月14日', count: 2 },
      { label: '12月15日', count: 2 },
    ]);
  });

  it('merges duplicate alias character cards, routes subsequent alias extractions to canonical name, and wakes off-stage recall by alias', () => {
    const defCfg = createDefaultStarMemConfig();
    expect(defCfg.lowReasoningEffort).toBe(true);
    expect(normalizeStarMemConfig({ lowReasoningEffort: false }).lowReasoningEffort).toBe(false);

    const archive = createEmptyStarMemArchive('chat:alias', '陆承月');
    archive.stage.present = ['陆承宥', '三哥'];
    archive.characters['陆承月'] = {
      name: '陆承月',
      identity: '陆家三兄',
      currentMood: '坐在车后座',
      attitudeToUser: '强势但护短',
      unresolvedMind: '年底召回之事',
      recentAnswered: ['暂不强行带回老宅'],
      relations: { 陆承宥: '弟弟' },
      memories: [{ id: 'm1', floor: 4, summary: '街头偶遇', detail: '在新邦德街远远看见陆承宥骑车经过。' }],
      updatedFloor: 4,
    };
    archive.characters['三哥'] = {
      name: '三哥',
      identity: '',
      currentMood: '站在玄关门外',
      attitudeToUser: '压着脾气交涉',
      unresolvedMind: '',
      recentAnswered: ['林半仙由他带走看管'],
      relations: { 楚曜: '同行晚辈', 陆承月: '误记自指' },
      memories: [{ id: 'm2', floor: 9, summary: '截停林半仙', detail: '在公寓门外截停老宅保镖与林半仙。' }],
      updatedFloor: 9,
    };
    archive.characters['楚曜'] = {
      name: '楚曜',
      identity: '世交青年',
      currentMood: '递上热食',
      attitudeToUser: '友善好奇',
      unresolvedMind: '',
      recentAnswered: [],
      relations: { 三哥: '同乘回酒店的长兄' },
      memories: [],
      updatedFloor: 8,
    };
    archive.knowing.push({
      id: 'k1',
      holder: '三哥',
      fact: '知道老爷子病后起卦打算年底召回陆承宥',
      source: '老宅内部消息',
      certainty: '确知',
      floor: 7,
    });
    archive.timeline.push({
      id: 'tl1',
      floor: 9,
      time: '12-15 08:10',
      location: '东郊公寓玄关',
      present: ['陆承宥', '三哥', '楚曜'],
      summary: '玄关对峙',
      cause: '',
      effect: '',
    });

    expect(mergeStarMemCharacterInto(archive, '三哥', '陆承月')).toBe(true);
    expect(archive.characters['三哥']).toBeUndefined();
    const merged = archive.characters['陆承月']!;
    expect(merged.aliases).toEqual(['三哥']);
    expect(merged.currentMood).toBe('站在玄关门外');
    expect(merged.memories.map((m) => m.floor)).toEqual([4, 9]);
    expect(merged.relations['楚曜']).toBe('同行晚辈');
    expect(merged.relations['陆承月']).toBeUndefined();
    expect(archive.characters['楚曜']!.relations['陆承月']).toBe('同乘回酒店的长兄');
    expect(archive.characters['楚曜']!.relations['三哥']).toBeUndefined();
    expect(archive.stage.present).toEqual(['陆承宥', '陆承月']);
    expect(archive.timeline[0]!.present).toEqual(['陆承宥', '陆承月', '楚曜']);
    expect(archive.knowing[0]!.holder).toBe('陆承月');

    // 后续后台提取即使仍用别称「三哥」输出，也自动归入「陆承月」不再生出重复卡片
    applyStarMemScribeOutput(
      archive,
      `【舞台】
在场：陆承宥、楚曜

【知情】
三哥 | 获知二房正在打听伦敦住址 | 电话线报 | 确知

【角色·三哥】
此刻：乘车前往梅费尔酒店
亲历记事：在车上叮嘱下属盯紧二房派来伦敦的人手。`,
      { floor: 12, startFloor: 11, userName: '陆承宥' },
    );
    expect(archive.characters['三哥']).toBeUndefined();
    expect(archive.characters['陆承月']!.currentMood).toBe('乘车前往梅费尔酒店');
    expect(archive.characters['陆承月']!.memories.some((m) => m.floor === 12)).toBe(true);
    expect(archive.knowing.filter((k) => k.holder === '陆承月')).toHaveLength(2);

    // 陆承月此刻已离场（舞台仅陆承宥、楚曜），玩家用别称「三哥」提问时应自动唤醒陆承月档案与向量防天眼权限
    const scope = resolveStarMemRecallScope(archive, {
      userName: '陆承宥',
      mainCharName: '楚曜',
      latestUserInput: '三哥走之前怎么交代林半仙的？',
    });
    expect(scope.mentioned).toEqual(['陆承月']);
    expect(scope.allowedOwners.has('陆承月')).toBe(true);

    const inj = buildStarMemInjectionPrompts(archive, {
      config: defCfg,
      userName: '陆承宥',
      mainCharName: '楚曜',
      latestUserInput: '三哥走之前怎么交代林半仙的？',
      latestChatFloor: 14,
    });
    expect(inj.dynamicPrompt).toContain('陆承月');
  });

  it('skips external vector calls when all floors are visible and filters inherited branch vectors up to fork floor', () => {
    expect(
      shouldSkipExternalVectorRecall({
        totalFloors: 16,
        keepVisibleFloors: 20,
        hasHiddenDialogueFloors: false,
        chapterCount: 0,
      }),
    ).toBe(true);
    expect(
      shouldSkipExternalVectorRecall({
        totalFloors: 25,
        keepVisibleFloors: 20,
        hasHiddenDialogueFloors: false,
        chapterCount: 0,
      }),
    ).toBe(false);
    expect(
      shouldSkipExternalVectorRecall({
        totalFloors: 14,
        keepVisibleFloors: 20,
        hasHiddenDialogueFloors: true,
        chapterCount: 0,
      }),
    ).toBe(false);

    const parent = createEmptyStarMemArchive('chat:parent', '林雾');
    parent.lastRecordedFloor = 20;
    parent.timeline = [
      { id: 't1', floor: 6, time: '10-04 15:00', location: '书房', present: ['林雾'], summary: '第6楼早期线索核对完毕', cause: '', effect: '' },
      { id: 't2', floor: 18, time: '10-05 21:00', location: '天台', present: ['林雾'], summary: '第18楼分叉后的未来天台剧情', cause: '', effect: '' },
    ];
    const parentDocs = collectStarMemVectorDocs(parent);
    const parentStore: Record<string, { hash: number; docKey: string }> = {};
    for (const d of parentDocs) {
      parentStore[String(d.hash)] = { hash: d.hash, docKey: d.docKey };
    }

    const branched = forkStarMemArchiveForBranch(parent, 'chat:branch-at-10', 10);
    const branchDocs = collectStarMemVectorDocs(branched);
    const inherited = filterBranchVectorStoreItems(parentStore, branchDocs);
    const inheritedDocKeys = Object.values(inherited).map((x) => x.docKey);
    expect(inheritedDocKeys).toContain('tl:t1');
    expect(inheritedDocKeys).not.toContain('tl:t2');
  });

  it('excludes omitted floors from pending scribe batches and raw vector chunks while supporting incremental pause-resume diff', () => {
    const archive = createEmptyStarMemArchive('chat:omit-vec', '林雾');
    archive.lastRecordedFloor = 4;
    archive.timeline = [
      { id: 't1', floor: 2, time: '10-04 15:00', location: '走廊', present: ['林雾'], summary: '走廊谈话', cause: '', effect: '' },
    ];

    const floors = [
      { floor: 1, isUser: true, name: '陆巡', text: '我们去走廊看看现场留下的痕迹吧。' },
      { floor: 2, isUser: false, name: '林雾', text: '走廊尽头的门锁有被撬动过的细微划痕。' },
      { floor: 3, isUser: true, name: '陆巡', text: '（番外闲聊：今天骰子运气太差了重来一下）', omitted: true },
      { floor: 4, isUser: false, name: '林雾', text: '她蹲下身比对了门框高度与鞋印朝向。' },
      { floor: 5, isUser: true, name: '陆巡', text: '（OOC 测试楼层不计入正史）', omitted: true },
      { floor: 6, isUser: false, name: '林雾', text: '（番外续写段落同样标记忽略）', omitted: true },
    ];

    // #5、#6 均标记忽略后，待记录有效楼层为空
    const pending = findPendingStarMemFloors(floors, 4, 'immediate');
    expect(pending).toEqual([]);

    // 原文向量切片自动跳过 omitted 楼层（#3 不建索引），且标记忽略后增量 diff 会精确删除旧切片
    const beforeOmitDocs = collectStarMemVectorDocs(archive, {
      includeRaw: true,
      floors: floors.map((f) => (f.floor === 3 ? { ...f, omitted: false } : f)),
    });
    expect(beforeOmitDocs.some((d) => d.kind === 'raw' && d.floor === 3)).toBe(true);

    const afterOmitDocs = collectStarMemVectorDocs(archive, { includeRaw: true, floors });
    expect(afterOmitDocs.some((d) => d.kind === 'raw' && d.floor === 3)).toBe(false);

    const diffAfterOmit = diffStarMemVectorHashes(
      beforeOmitDocs.map((d) => d.hash),
      afterOmitDocs,
    );
    expect(diffAfterOmit.toInsert).toHaveLength(0);
    expect(diffAfterOmit.toDeleteHashes).toHaveLength(1);

    // 模拟百楼存档后台建索引中途暂停（仅前 2 条已落盘）：下次续传只插入剩余未完成项
    const cachedPartialHashes = afterOmitDocs.slice(0, 2).map((d) => d.hash);
    const resumeDiff = diffStarMemVectorHashes(cachedPartialHashes, afterOmitDocs);
    expect(resumeDiff.toDeleteHashes).toHaveLength(0);
    expect(resumeDiff.toInsert).toHaveLength(afterOmitDocs.length - 2);
  });

  it('plans catch-up batches chronologically from start without creating leading floor holes', () => {
    const manyFloors = Array.from({ length: 41 }, (_, i) => ({
      floor: i,
      isUser: i > 0 && i % 2 === 1,
      name: i % 2 === 1 ? '陆巡' : '林雾',
      text: `第 #${i} 楼有效对话正文内容`,
    }));
    const batches = planPendingStarMemBatches(manyFloors, 0, 'immediate', 10, { maxAutoBatches: 2 });
    expect(batches).toEqual([
      { startFloor: 0, endFloor: 10 },
      { startFloor: 11, endFloor: 20 },
    ]);
    const singleRoundFloors = findPendingStarMemFloors(manyFloors, 0, 'immediate', { maxCatchup: 3 });
    expect(singleRoundFloors).toEqual([2, 4, 6]);
  });

  it('indexes chapters into vector docs, falls back to dynamic chapter injection when static epoch is off, and handles multi-holder/alias knowing & partial frozen repair', () => {
    const archive = createEmptyStarMemArchive('chat:bugfix-pack', '陆承月');
    archive.lastRecordedFloor = 30;
    archive.frozenThroughFloor = 12;
    archive.characters['陆承月'] = {
      name: '陆承月',
      aliases: ['三哥'],
      identity: '三哥',
      currentMood: '平静',
      attitudeToUser: '护短',
      unresolvedMind: '',
      recentAnswered: [],
      relations: {},
      memories: [],
      updatedFloor: 20,
    };
    archive.chapters = [
      { id: 'c1', fromFloor: 1, toFloor: 8, title: '伦敦初遇', timeSpan: '12月14日', summary: '希思罗落地后在新邦德街街头照面' },
    ];
    archive.timeline = [
      { id: 't10', floor: 10, time: '12-14 20:00', location: '公寓', present: ['陆承宥'], summary: '旧版第10楼事件', cause: '', effect: '' },
      { id: 't25', floor: 25, time: '12-15 09:00', location: '玄关', present: ['陆承月', '楚曜'], summary: '玄关谈话', cause: '', effect: '' },
    ];
    archive.threads = [
      { id: 'th9', title: '十四岁旧案', status: 'active', progress: '第28楼最新调查进展', startedFloor: 9, updatedFloor: 28 },
    ];

    // 1) 多人并列知情 + 别称知情写入与在场防天眼过滤
    applyStarMemScribeOutput(
      archive,
      `【知情】\n三哥、楚曜 | 知晓伦敦东郊Loft公寓门牌 | 跟踪查明 | 确知`,
      { floor: 30, startFloor: 29, userName: '陆承宥' },
    );
    expect(archive.knowing[0]?.holder).toBe('陆承月、楚曜');
    // 只有楚曜在场时也应命中「陆承月、楚曜」共知条目；使用别称「三哥」在场时同样命中
    expect(filterKnowingForPresent(archive.knowing, ['楚曜'], '', 10, { archive })).toHaveLength(1);
    expect(filterKnowingForPresent(archive.knowing, ['三哥'], '', 10, { archive })).toHaveLength(1);
    expect(filterKnowingForPresent(archive.knowing, ['林半仙'], '', 10, { archive })).toHaveLength(0);

    // 2) 章节卷宗纳入向量文档与防天眼场景池；关闭顶部静态块时动态块兜底注入章节卷宗
    const vecDocs = collectStarMemVectorDocs(archive);
    expect(vecDocs.some((d) => d.kind === 'chapter' && d.docKey === 'ch:c1')).toBe(true);
    const sceneDocs = filterStarMemVectorDocsForScene(archive, vecDocs, {
      userName: '陆承宥',
      mainCharName: '楚曜',
      latestUserInput: '当初在伦敦怎么遇见的？',
    });
    expect(sceneDocs.some((d) => d.docKey === 'ch:c1')).toBe(true);
    expect(sceneDocs.some((d) => d.kind === 'knowing')).toBe(true);

    const injNoStatic = buildStarMemInjectionPrompts(archive, {
      config: { enableStaticEpoch: false, maxMemoriesPerChar: 4 },
      userName: '陆承宥',
      mainCharName: '陆承月',
      latestUserInput: '继续',
    });
    expect(injNoStatic.staticPrompt).toBe('');
    expect(injNoStatic.dynamicPrompt).toContain('<早期章节卷宗>');
    expect(injNoStatic.dynamicPrompt).toContain('伦敦初遇');

    // 3) 局部重修已冻结区间 (#9~#10)：不误删在 #28 楼仍有进展的长线伏笔，且重修后的 #10 新事件立即同步进 frozenStaticBlock
    clearStarMemWindowForRerun(archive, 9, 10);
    expect(archive.threads.some((t) => t.id === 'th9')).toBe(true);
    applyStarMemScribeOutput(
      archive,
      `【时间线】\n楼层：#10\n时间：12-14 20:30\n地点：东郊Loft公寓\n在场：陆承宥\n事件：重修后的第10楼削木兔事件`,
      { floor: 10, startFloor: 9, userName: '陆承宥', enableStaticEpoch: true, epochSize: 12 },
    );
    expect(archive.frozenStaticBlock).toContain('重修后的第10楼削木兔事件');

    // 4) 全量从头重修清空未锁定动态状态时，保留用户已合并登记的角色别称
    resetUnlockedStarMemForFullRebuild(archive);
    expect(archive.characters['陆承月']?.aliases).toEqual(['三哥']);
  });

  it('discards stale provider replays and structured thoughts only on a shortened summary copy', () => {
    const start = '<!-- SJC-start date=2026-12-14 -->';
    const end = '<!-- SJC-end date=2026-12-14 -->';
    const mes = [start, '旧正文'.repeat(500), '<summary>旧楼摘要</summary>', end].join('\n');
    const extra = Object.freeze({
      native_parts: [{ text: mes }], native_content_blocks: [{ type: 'text', text: mes }],
      responses_output_items: [{ type: 'message', content: [{ type: 'output_text', text: mes }] }],
      reasoning: '旧推理', reasoning_blocks: [{ text: '旧推理' }], reasoning_details: [{}], reasoning_signature: 'sig',
      native: { gemini: { content: { parts: [{ text: mes }] } } }, provider_replay: { text: mes },
      retained: { nested: true }, model: 'example',
    });
    const old = Object.freeze({ mes, extra });
    const recent = Object.freeze({ mes: mes + '新', extra });
    const input = Object.freeze([old, { mes: '新问题', is_user: true }, recent]);
    const original = structuredClone(input);
    const { messages, prunedCount } = pruneChatMessagesForClassicSummary(input, { keepFullFloors: 2 });
    expect(prunedCount).toBe(1);
    expect(messages[0]).not.toBe(old);
    expect(messages[0]?.mes).toBe([start, end, '<summary>\n旧楼摘要\n</summary>'].join('\n'));
    expect(messages[0]).toMatchObject({ extra: { retained: extra.retained, model: 'example' } });
    expect((messages[0] as typeof old).extra).toEqual({ retained: extra.retained, model: 'example' });
    expect((messages[0] as typeof old).extra.retained).toBe(extra.retained);
    expect(messages[2]).toBe(recent);
    expect((messages[2] as typeof recent).extra.native_parts).toBe(extra.native_parts);
    expect(input).toEqual(original);
    expect(old.extra).toBe(extra);
  });

  it('supports classic-summary <summary> mode: ignores HTML5 <details><summary>, prunes old floors safely, and syncs to Time Tree without duplicate prompt injection', () => {
    const complexReply = [
      '<!-- SJC-start | date=2026-12-14 | weekday=周一 | time=18:00 -->',
      '<think>内部思考：千万别把 <summary>思考草稿</summary> 当成正经总结</think>',
      '<details class="card-hud"><summary>展开角色状态栏</summary><div>好感度：65</div></details>',
      '这是长达数千字的本楼剧情正文，陆承宥回到东郊Loft公寓吃下肉桂卷，随后关灯削木头。'.repeat(6),
      '<summary>地点：东郊Loft公寓；在场：陆承宥；12月14日傍晚陆承宥回公寓吃下肉桂卷并削木兔至深夜。</summary>',
      '<!-- SJC-end | date=2026-12-14 | weekday=周一 | time=23:30 -->',
    ].join('\n');

    // 1) 精准提取独立 <summary>，100% 避开 <details><summary> 与 <think> 内嵌草稿
    const blocks = extractClassicSummaryBlocks(complexReply, 'summary');
    expect(blocks).toHaveLength(1);
    expect(blocks[0]?.content).toContain('陆承宥回公寓吃下肉桂卷');
    expect(extractClassicSummaryText('<details><summary>仅折叠标题</summary>内容</details>', 'summary')).toBe('');

    // 在副模型模式下若用户排除 summary 标签，也只剥离独立古法 <summary>，不破坏 HTML <details><summary>
    const stripped = stripNestedMachineBlocks(complexReply, ['think', 'summary']);
    expect(stripped).toContain('<details class="card-hud"><summary>展开角色状态栏</summary>');
    expect(stripped).not.toContain('陆承宥回公寓吃下肉桂卷并削木兔至深夜');

    // 2) 发送前旧楼「去正文留 <summary>」裁剪：保留 #0 无摘要开场白与末尾 keepFullFloors，旧楼仅发 <summary> + SJC 注释，且不污染原对象
    const origOldAi = { is_user: false, mes: complexReply };
    const chatToSend = [
      { is_user: false, mes: '第 #0 楼开场白（无 summary 标签，必须完整保留）' },
      { is_user: true, mes: '玩家第 1 轮行动' },
      origOldAi,
      { is_user: true, mes: '玩家最近一轮行动' },
      { is_user: false, mes: '最近一轮 AI 完整正文\n<summary>最近一楼摘要</summary>' },
    ];
    const pruned = pruneChatMessagesForClassicSummary(chatToSend, { tagName: 'summary', keepFullFloors: 2 });
    expect(pruned.prunedCount).toBe(1);
    expect(pruned.savedChars).toBeGreaterThan(150);
    expect(pruned.messages[0]!.mes).toContain('第 #0 楼开场白');
    expect(pruned.messages[2]!.mes).toContain('<summary>');
    expect(pruned.messages[2]!.mes).toContain('SJC-end');
    expect(pruned.messages[2]!.mes).not.toContain('这是长达数千字的本楼剧情正文');
    expect(pruned.messages[4]!.mes).toContain('最近一轮 AI 完整正文');
    // 原消息对象丝毫未变
    expect(origOldAi.mes).toContain('这是长达数千字的本楼剧情正文');

    // 3) 零 API 同步进星忆时间树，并在古法模式下避免重复把 timeline 塞进 staticPrompt / dynamicPrompt
    const arch = createEmptyStarMemArchive('chat:classic-mode', '陆承月');
    const syncRes = syncClassicSummariesIntoArchive(
      arch,
      [
        {
          floor: 2,
          isUser: false,
          rawMes: complexReply,
          storyTime: parseSjcTimeMarkers(complexReply) ?? undefined,
        },
      ],
      'summary',
    );
    expect(syncRes).toEqual({ changed: true, syncedCount: 1 });
    expect(arch.lastRecordedFloor).toBe(2);
    expect(arch.timeline).toHaveLength(1);
    expect(arch.timeline[0]?.location).toBe('东郊Loft公寓');
    expect(arch.timeline[0]?.present).toEqual(['陆承宥']);
    expect(arch.timeline[0]?.time).toContain('18:00~23:30');

    const inj = buildStarMemInjectionPrompts(arch, {
      config: { recordEngine: 'classic-summary', enableStaticEpoch: true, maxMemoriesPerChar: 5 },
      userName: '陆承宥',
      mainCharName: '陆承月',
      latestUserInput: '早上好',
    });
    expect(inj.staticPrompt).toBe('');
    expect(inj.dynamicPrompt).toBe('');
  });

  it('handles classic-summary edge cases: WebKit-safe preset detection, chapter/omit sync protection, clean raw prose, and hidden-floor vector recall', () => {
    // 1) 无负向后行断言的预设指令检测：排除注释与嵌套 <details><summary>，兼容 <summary> 与中文标签 <摘录>
    expect(
      containsStandaloneClassicSummaryDirective(
        '<!-- <summary>注释示例</summary> --><details><summary>展开状态栏</summary><div>详情</div></details>',
        'summary',
      ),
    ).toBe(false);
    expect(
      containsStandaloneClassicSummaryDirective(
        '<details><summary>折叠头</summary></details>\n请在回复末尾用 <summary>…</summary> 输出本轮摘要。',
        'summary',
      ),
    ).toBe(true);
    expect(containsStandaloneClassicSummaryDirective('末尾输出 <摘录>本轮剧情纪要</摘录>', '摘录')).toBe(true);

    // 2) 单楼多段独立 <summary> 提取 + 正文清洗时仅剥除独立古法 <summary>、保留 <details><summary>
    const dualSumReply = [
      '<details><summary>行动面板</summary><p>体力 80</p></details>',
      '第一幕正文。',
      '<summary>第一幕摘要：抵达新邦德街。</summary>',
      '第二幕正文。',
      '<summary>第二幕摘要：收下肉桂卷离开。</summary>',
    ].join('\n');
    const spans = extractClassicSummaryBlocks(dualSumReply, 'summary');
    expect(spans).toHaveLength(2);
    const cleanedForRawVec = cleanFloorProseForScribe(dualSumReply, { excludeTags: 'summary', stripHtmlShell: true });
    expect(cleanedForRawVec).toContain('行动面板');
    expect(cleanedForRawVec).toContain('第一幕正文');
    expect(cleanedForRawVec).not.toContain('收下肉桂卷离开');

    // 3) 睡眠合卷后的早期楼层不被重复塞回 timeline；后续标为忽略或删去 <summary> 的未锁定楼层自动从时间树移除
    const arch = createEmptyStarMemArchive('chat:classic-edge', '陆承月');
    arch.chapters.push({
      id: 'ch_1',
      fromFloor: 1,
      toFloor: 10,
      title: '伦敦初遇篇',
      timeSpan: '12-14',
      summary: '新邦德街初遇与肉桂卷',
    });
    syncClassicSummariesIntoArchive(
      arch,
      [
        { floor: 4, isUser: false, rawMes: '旧正文\n<summary>已被合卷的第4楼摘要</summary>' },
        { floor: 12, isUser: false, rawMes: '第12楼正文\n<summary>第12楼林半仙登门合八字</summary>' },
        { floor: 14, isUser: false, rawMes: '第14楼正文\n<summary>第14楼早茶探访达成</summary>' },
      ],
      'summary',
    );
    expect(arch.timeline.map((t) => t.floor)).toEqual([12, 14]);

    // 将 #12 楼标为星忆忽略后同步，自动移出未锁定的 tl_classic_12
    syncClassicSummariesIntoArchive(
      arch,
      [
        { floor: 4, isUser: false, rawMes: '旧正文\n<summary>已被合卷的第4楼摘要</summary>' },
        { floor: 12, isUser: false, omitted: true, rawMes: '第12楼正文\n<summary>第12楼林半仙登门合八字</summary>' },
        { floor: 14, isUser: false, rawMes: '第14楼正文\n<summary>第14楼早茶探访达成</summary>' },
      ],
      'summary',
    );
    expect(arch.timeline.map((t) => t.floor)).toEqual([14]);

    // 4) 当早期楼层被设为 is_system 隐藏（不在 chatCopy 原消息位发送）时，古法模式允许向量跨百楼捞回超出热窗口的已隐藏摘要与合卷章节，同时不重复注入可见楼层
    const extraHiddenFloors = Array.from({ length: 16 }, (_, idx) => ({
      floor: 15 + idx,
      isUser: false,
      rawMes: `第${15 + idx}楼正文\n<summary>第${15 + idx}楼日常过渡记事${idx}</summary>`,
    }));
    syncClassicSummariesIntoArchive(
      arch,
      [
        { floor: 11, isUser: false, rawMes: '第11楼正文\n<summary>第11楼隐藏的古董怀表暗格线索</summary>' },
        ...extraHiddenFloors,
        { floor: 40, isUser: false, rawMes: '第40楼正文\n<summary>第40楼可见的早茶探访达成</summary>' },
      ],
      'summary',
    );
    const docs = collectStarMemVectorDocs(arch);
    const scores = new Map<string, number>([
      ['tl:tl_classic_11', 0.88],
      ['tl:tl_classic_40', 0.95],
    ]);
    const hiddenSet = new Set<number>([4, 11, ...extraHiddenFloors.map((f) => f.floor)]);
    const injWithHidden = buildStarMemInjectionPrompts(arch, {
      config: {
        recordEngine: 'classic-summary',
        enableStaticEpoch: true,
        maxMemoriesPerChar: 5,
        vectorRecallTopK: 4,
        vectorMinScore: 0.4,
        maxDynamicTokens: 1500,
      },
      userName: '陆承宥',
      mainCharName: '陆承月',
      latestUserInput: '那块古董怀表的暗格呢？',
      hiddenFloors: hiddenSet,
      semanticDocs: docs,
      semanticScores: scores,
      semanticComplete: true,
    });
    // 可见的 #40 楼已在原消息位发送 <summary>，绝不重复注入；已隐藏的 #4 合卷、近期隐藏摘要与超出 14 条热窗口的 #11 向量召回均正常生效
    expect(injWithHidden.dynamicPrompt).toContain('伦敦初遇篇');
    expect(injWithHidden.dynamicPrompt).toContain('<相关往事·语义召回>');
    expect(injWithHidden.dynamicPrompt).toContain('古董怀表暗格线索');
    expect(injWithHidden.dynamicPrompt).not.toContain('第40楼可见的早茶探访达成');
  });

  it('guards mobile Blink 3D perspective compositor stability and standalone StarMemoryPage lazy fast-path', async () => {
    const mod = 'node:fs';
    const fs = (await import(/* @vite-ignore */ mod)) as { readFileSync: (p: URL, enc: string) => string };
    const readRel = (rel: string) => fs.readFileSync(new URL(rel, import.meta.url), 'utf8');
    const shellCss = readRel('../shell/shell.css');
    const navCss = readRel('../ui/navigationRefresh.css');
    const studioCss = readRel('../ui/studioMobile.css');
    const sheetTsx = readRel('../shell/Sheet.tsx');
    const toolboxTsx = readRel('../ui/pages/GlobalToolbox.tsx');
    const panelBodyTsx = readRel('../ui/PanelBody.tsx');

    // 1) 全屏面板打开期间必须解除宿主 html 的 3D perspective / translateZ(0)，且不触发 #sheld content-visibility 锁死
    expect(shellCss).toContain('html[data-stn-sheet-open]');
    expect(sheetTsx).toContain("toggleAttribute('data-stn-sheet-open', open)");
    expect(sheetTsx).toContain("removeAttribute('data-stn-sheet-open')");
    expect(readRel('../index.tsx')).toContain("removeAttribute('data-stn-sheet-open')");
    expect(shellCss).toContain('html[data-stn-shell]');
    expect(readRel('../shell/Shell.tsx')).toContain("toggleAttribute('data-stn-shell', shellOn.value)");
    expect(shellCss).toContain('-webkit-perspective: none !important;');
    expect(shellCss).toContain('-webkit-transform: none !important;');
    expect(shellCss).not.toContain('body.stn-shell.stn-sheet-open #sheld {\n    content-visibility: hidden;');
    expect(shellCss).not.toContain('body.stn-shell.stn-sheet-open #sheld {\r\n    content-visibility: hidden;');

    // 2) 手机底部二级悬浮胶囊使用局部 z-index: 30 与实底高不透明度，禁用嵌套 backdrop-filter 与 2147483620 溢出层
    expect(navCss).not.toContain('z-index: 2147483620');
    expect(studioCss).not.toContain('z-index:2147483620');
    expect(navCss).toContain('backdrop-filter: none;');

    // 3) 独立星忆直走按需轻量分包并保持顶栏常驻在异常边界外部，三处调用点均采用动态 import 独立拆包
    expect(sheetTsx).toContain("const loadStarMemoryPage = () => import('../ui/pages/StarMemoryPage');");
    expect(sheetTsx).toContain('isMemorySolo ?');
    expect(sheetTsx).toContain('fallbackHeader={fallbackTitleBar}');
    expect(toolboxTsx).toContain("const loadStarMemoryPage = () => import('./StarMemoryPage');");
    expect(panelBodyTsx).toContain("const loadStarMemoryPage = () => import('./pages/StarMemoryPage');");

    // 4) 星忆胶囊与计步数字框防截断与防优先级冲掉保护
    const starMemCss = readRel('../ui/starmem.css');
    const starMemPageTsx = readRel('../ui/pages/StarMemoryPage.tsx');
    expect(starMemPageTsx).toContain("['scribe', '五维档案 · 推荐']");
    expect(starMemPageTsx).toContain("['classic-summary', '古法同楼 <summary>']");
    expect(starMemCss).toContain('.stm-mem-root label.stm-mem-step-inline > input.text_pole');
    expect(
      starMemCss.indexOf('.stm-mem-root label.stm-mem-step-inline > input.text_pole'),
    ).toBeGreaterThan(
      starMemCss.indexOf('.stm-mem-root :is(.stm-mem-field, .stm-mem-line-block, .stm-mem-repair-drawer)'),
    );
  });

  it('strictly preserves pre-85 nodes, overlapping dream chapters, and pre-repair snapshots when repairing from floor #85', () => {
    const archive = createEmptyStarMemArchive('chat:repair-85', '林雾');
    archive.lastRecordedFloor = 120;
    archive.lastDreamFloor = 86;
    archive.frozenThroughFloor = 86;
    archive.chapters = [
      {
        id: 'ch_1_86',
        fromFloor: 1,
        toFloor: 86,
        title: '雾港迷局前卷',
        timeSpan: '12月1日~12月14日',
        summary: '林雾与陆巡追查港口失踪案并锁定旧仓库线索。',
      },
    ];
    archive.timeline = [
      { id: 'tl_40', floor: 40, time: '12-10 14:00', location: '港口', present: ['林雾'], summary: '港口暗访记录', cause: '', effect: '' },
      { id: 'tl_84', floor: 84, time: '12-14 21:00', location: '书房', present: ['林雾'], summary: '核对账本底稿', cause: '', effect: '' },
      { id: 'tl_90', floor: 90, time: '12-15 09:00', location: '医院', present: ['林雾'], summary: '旧重修区间节点90', cause: '', effect: '' },
      { id: 'tl_115', floor: 115, time: '12-16 18:00', location: '天台', present: ['林雾'], summary: '旧重修区间节点115', cause: '', effect: '' },
    ];
    archive.knowing = [
      { id: 'kn_30', holder: '林雾', fact: '账本暗格密码为0419', source: '亲手拆封', certainty: '确知', floor: 30 },
      { id: 'kn_92', holder: '林雾', fact: '待重修旧知情92', source: '听说', certainty: '推测', floor: 92 },
    ];
    archive.characters['林雾'] = {
      name: '林雾',
      identity: '调查员',
      currentMood: '警觉',
      attitudeToUser: '信任',
      unresolvedMind: '内鬼身份',
      recentAnswered: [],
      relations: {},
      memories: [
        { id: 'm_20', floor: 20, summary: '拆封怀表', detail: '第20楼拆封银色怀表取出胶卷。' },
        { id: 'm_88', floor: 88, summary: '旧记忆88', detail: '第88楼待重修记录。' },
      ],
      updatedFloor: 115,
    };

    // 1) 重修前拍 repair 类型完整快照，即使同楼层 #120 后续再打 record 快照也绝不覆盖 repair 快照
    takeStarMemSnapshot(archive, 120, '第 #85~#120 楼重修前快照', 'repair');
    takeStarMemSnapshot(archive, 120, '第 #115~#120 楼记录前快照', 'record');
    expect(archive.snapshots.filter((s) => s.floor === 120)).toHaveLength(2);
    expect(archive.snapshots.some((s) => s.kind === 'repair' && s.label.includes('#85~#120'))).toBe(true);

    // 2) 即使误传 fullRebuild 并调用 resetUnlockedStarMemForFullRebuild(archive, 85)，也绝不清空 #0~#84 的前序节点与合卷章节
    resetUnlockedStarMemForFullRebuild(archive, 85);
    expect(archive.timeline.map((t) => t.floor)).toEqual([40, 84]);
    expect(archive.chapters).toHaveLength(1);
    expect(archive.chapters[0]?.fromFloor).toBe(1);
    expect(archive.chapters[0]?.toFloor).toBe(84);
    expect(archive.knowing.map((k) => k.floor)).toEqual([30]);
    expect(archive.characters['林雾']?.memories.map((m) => m.floor)).toEqual([20]);
    expect(archive.lastRecordedFloor).toBe(84);

    // 3) 一键退回 repair 快照可 100% 还原全部 #1~#120 原始状态
    const repairSnap = archive.snapshots.find((s) => s.kind === 'repair')!;
    expect(rollbackStarMemToSnapshot(archive, repairSnap.id!)).toBe(true);
    expect(archive.timeline.map((t) => t.floor)).toEqual([40, 84, 90, 115]);
    expect(archive.chapters[0]?.toFloor).toBe(86);
    expect(archive.lastRecordedFloor).toBe(120);
  });

  it('recalls zero-literal-overlap concepts, 2-turn coreference, PMI co-occurrence, and retrospective events with zero LLM', () => {
    const archive = createEmptyStarMemArchive('chat:algo-recall', '陆承宥');
    archive.lastRecordedFloor = 96;
    archive.frozenThroughFloor = 30;
    archive.stage.location = '东郊Loft公寓';
    archive.stage.present = ['陆承宥', '陆承月'];
    archive.characters['陆承宥'] = {
      name: '陆承宥',
      aliases: ['三哥'],
      identity: '木雕师',
      currentMood: '平静',
      attitudeToUser: '试探',
      unresolvedMind: '',
      recentAnswered: [],
      relations: {},
      memories: [
        { id: 'm4', floor: 4, summary: '初次街头照面', detail: '陆承宥在新邦德街机车旁接过热肉桂卷揣进大衣口袋。' },
        { id: 'm12', floor: 12, summary: '诊所缝合枪伤', detail: '私人医生在地下诊所为陆承宥清创包扎左肩伤口并注射抗生素止血。' },
      ],
      updatedFloor: 90,
    };
    archive.timeline = [
      { id: 't4', floor: 4, time: '12-01 16:20', location: '新邦德街', present: ['陆承宥', '楚曜'], summary: '新邦德街初次照面收下肉桂卷', cause: '', effect: '' },
      { id: 't16', floor: 16, time: '12-03 09:00', location: '东郊公寓', present: ['陆承宥', '陆承月', '林半仙'], summary: '林半仙携老宅命书上门欲合八字被拦下', cause: '', effect: '' },
      { id: 't22', floor: 22, time: '12-04 20:00', location: '梅费尔酒店', present: ['陆承月', '林半仙'], summary: '陆承月扣留林半仙追问老爷子合八字召回计划', cause: '', effect: '' },
      ...Array.from({ length: 16 }, (_, idx) => ({
        id: `t_hot_${idx}`,
        floor: 40 + idx * 3,
        time: '12-10 12:00',
        location: '工坊',
        present: ['陆承宥', '陆承月'],
        summary: `日常木工雕刻记录第 ${idx + 1} 段`,
        cause: '',
        effect: '',
      })),
    ];

    const docs = filterStarMemVectorDocsForScene(archive, collectStarMemVectorDocs(archive), {
      userName: '楚曜',
      mainCharName: '陆承宥',
      latestUserInput: '三哥，你胳膊还疼吗？',
    });

    // 1) 零字面重合叙事概念槽 + 角色别称归并：「三哥，你胳膊还疼吗？」 -> 陆承宥 + concept:伤病救治 -> 命中 #12 诊所包扎伤口
    const conceptRes = runStarMemHybridAlgoRecall({
      archive,
      docs,
      currentInput: '三哥，你胳膊还疼吗？',
      excludeNames: ['楚曜'],
    });
    expect(conceptRes.matchedEntities).toContain('陆承宥');
    expect(conceptRes.matchedConcepts).toContain('伤病救治');
    expect(conceptRes.hits[0]?.docKey).toBe('mem:陆承宥:m12');
    expect(conceptRes.hits[0]?.finalScore).toBeGreaterThanOrEqual(0.42);

    // 2) 近 2 轮指代消解门控：本轮仅说「那件事后来查出眉目了吗？」，自动继承上一轮「合八字」并经 1-hop PMI 共现唤醒林半仙节点
    const corefRes = runStarMemHybridAlgoRecall({
      archive,
      docs,
      currentInput: '那件事后来查出眉目了吗？',
      recentTurns: [
        { role: 'user', text: '老宅那边最近还有动静吗？' },
        { role: 'assistant', text: '陆承月放下茶杯，提起老宅派人来合八字的风声。' },
      ],
      excludeNames: ['楚曜'],
    });
    expect(corefRes.isChitchat).toBe(false);
    expect(corefRes.hits.some((h) => h.docKey === 'tl:t16' || h.docKey === 'tl:t22')).toBe(true);

    // 3) 低信息闲聊硬闸门：「嗯嗯，早安」绝不误触发旧记忆召回
    const chatRes = runStarMemHybridAlgoRecall({
      archive,
      docs,
      currentInput: '嗯嗯，早安',
      recentTurns: [{ role: 'assistant', text: '林半仙在酒店提到了合八字与诊所包扎。' }],
      excludeNames: ['楚曜'],
    });
    expect(chatRes.isChitchat).toBe(true);
    expect(chatRes.scores.size).toBe(0);

    // 4) 开箱即用注入：在未开启外部向量（vectorEnabled=false）时，buildStarMemInjectionPrompts 自动凭借五通道算法跨百楼召回 <相关往事·语义召回>
    const cfg = createDefaultStarMemConfig();
    expect(cfg.algoRecallEnabled).toBe(true);
    expect(cfg.vectorEnabled).toBe(false);
    const built = buildStarMemInjectionPrompts(archive, {
      config: cfg,
      userName: '楚曜',
      mainCharName: '陆承宥',
      latestUserInput: '上次合八字那位算命先生后来怎么处置了？',
      latestChatFloor: 96,
    });
    expect(built.dynamicPrompt).toContain('<相关往事·语义召回>');
    expect(built.dynamicPrompt).toContain('林半仙');

    // 5) 双擎分数校准融合：算法与向量同时命中时获得协同抬升
    const fused = fuseAlgoAndVectorScores(
      new Map([['tl:t16', 0.68], ['tl:t4', 0.55]]),
      new Map([['tl:t16', 0.72], ['tl:t22', 0.64]]),
    );
    expect(fused.get('tl:t16')!).toBeGreaterThan(0.72);
    expect(fused.get('tl:t22')).toBe(0.64);
  });

  it('supports <time-tracking> SJC-start / SJC-mid / SJC-end markers, visible chat spans, and raised recall & keepVisibleFloors limits', () => {
    expect(DEFAULT_SJC_STORY_CLOCK_PROMPT).toContain('<time-tracking>');
    expect(DEFAULT_SJC_STORY_CLOCK_PROMPT).toContain('SJC-mid');

    const rawMes = [
      '<!-- SJC-start | date=2025年12月14日 | weekday=周日 | time=22:10 -->',
      '<think>推演时间推进</think>',
      '陆承宥在公寓削完了最后一只木兔。',
      '<!-- SJC-mid | date=2025年12月15日 | weekday=周一 | time=08:15 -->',
      '天亮后院门外传来敲门声。',
      '<!-- SJC-end | date=2025年12月15日 | weekday=周一 | time=08:40 -->',
    ].join('\n');
    const bodyAfterThink = [
      '陆承宥在公寓削完了最后一只木兔。',
      '<!-- SJC-mid | date=2025年12月15日 | weekday=周一 | time=08:15 -->',
      '天亮后院门外传来敲门声。',
      '<!-- SJC-end | date=2025年12月15日 | weekday=周一 | time=08:40 -->',
    ].join('\n');

    const parsed = parseSjcTimeMarkers(rawMes);
    expect(parsed).not.toBeNull();
    expect(parsed!.mids).toHaveLength(1);
    expect(parsed!.mids![0]?.date).toBe('2025年12月15日');
    expect(formatFloorStoryTimeSpan(parsed!)).toBe(
      '2025年12月14日 周日 22:10 → 2025年12月15日 周一 08:15 → 08:40',
    );

    const spans = extractVisibleStoryClockSpans(rawMes, bodyAfterThink);
    expect(spans).not.toBeNull();
    // SJC-start 位于 <think> 之前，自动补在 headerLabel；SJC-mid 与 SJC-end 原位渲染为四芒星分隔签
    expect(spans!.headerLabel).toBe('2025年12月14日 · 周日 · 22:10');
    expect(spans!.inlineSpans).toHaveLength(2);
    expect(spans!.inlineSpans[0]).toMatchObject({ kind: 'mid', label: '2025年12月15日 · 周一 · 08:15' });
    expect(spans!.inlineSpans[1]).toMatchObject({ kind: 'end', label: '2025年12月15日 · 周一 · 08:40' });

    // 当 SJC-start 位于 </think> 之后的正文开头时，三个标记全部原位渲染（headerLabel 为空，不重复叠加）
    const inlineStartBody = [
      '<!-- SJC-start | date=2029年1月6日 | weekday=周六 | time=22:30 -->',
      '正文段落',
      '<!-- SJC-end | date=2029年1月6日 | weekday=周六 | time=22:50 -->',
    ].join('\n');
    const inlineOnly = extractVisibleStoryClockSpans(inlineStartBody, inlineStartBody);
    expect(inlineOnly!.headerLabel).toBe('');
    expect(inlineOnly!.inlineSpans.map((s) => s.label)).toEqual([
      '2029年1月6日 · 周六 · 22:30',
      '2029年1月6日 · 周六 · 22:50',
    ]);

    // 验证放宽后的召回条数（最高 64）与保留可见原文楼层数（最高 2000）
    const hiCfg = normalizeStarMemConfig({
      vectorRecallTopK: 48,
      maxMemoriesPerChar: 20,
      keepVisibleFloors: 360,
      classicKeepFullFloors: 300,
      maxDynamicTokens: 12000,
      storyClockShowInChat: false,
      storyClockCustomPrompt: '<time-tracking>custom</time-tracking>',
    });
    expect(hiCfg.vectorRecallTopK).toBe(48);
    expect(hiCfg.maxMemoriesPerChar).toBe(20);
    expect(hiCfg.keepVisibleFloors).toBe(360);
    expect(hiCfg.classicKeepFullFloors).toBe(300);
    expect(hiCfg.maxDynamicTokens).toBe(12000);
    expect(hiCfg.storyClockShowInChat).toBe(false);
    expect(hiCfg.storyClockCustomPrompt).toBe('<time-tracking>custom</time-tracking>');

    // 当注入超过 16 条候选（如 25 条）且不限动态预算时，全量保留不被旧 16 条硬上限截断
    const bigArchive = createEmptyStarMemArchive('char:big::c1', '陆承宥');
    bigArchive.lastRecordedFloor = 100;
    const semanticDocs = Array.from({ length: 25 }, (_, i) => {
      const uniqueCjk = Array.from({ length: 10 }, (__, k) => String.fromCharCode(0x4e00 + i * 13 + k)).join('');
      return {
        docKey: `raw:${i + 1}:0`,
        hash: i + 101,
        kind: 'raw' as const,
        owner: '陆承宥',
        floor: i + 1,
        text: `线索${i + 1}：${uniqueCjk}`,
        presentAtTime: ['陆承宥', '楚曜'],
      };
    });
    const semanticScores = new Map(semanticDocs.map((d, i) => [d.docKey, 0.92 - i * 0.01]));
    const injected = buildStarMemInjectionPrompts(bigArchive, {
      config: { ...hiCfg, vectorRecallTopK: 25, maxDynamicTokens: 0, vectorIndexRawText: true },
      userName: '楚曜',
      mainCharName: '陆承宥',
      latestUserInput: '回顾过往全部二十五段独立线索',
      latestChatFloor: 110,
      semanticDocs,
      semanticScores,
      semanticComplete: true,
    });
    expect(injected.semanticInjectedKeys).toHaveLength(25);
  });
});
