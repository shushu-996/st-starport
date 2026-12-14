import { describe, expect, it } from 'vitest';
import {
  applyStarMemDreamOutput,
  applyStarMemScribeOutput,
  buildStarMemInjectionPrompts,
  buildStarMemLlmRecallCatalog,
  buildStarMemLlmRecallMessages,
  buildStarMemScribeMessages,
  buildStarMemVectorCollectionId,
  clearStarMemWindowForRerun,
  collectStarMemVectorDocs,
  computeStarMemArchiveSeamDepth,
  cosineSimilarityWithInt8,
  createDefaultStarMemConfig,
  createEmptyStarMemArchive,
  decodeBytesBase64,
  decodeInt8VectorToUnit,
  describeStarMemVisibleFloorWindow,
  encodeBytesBase64,
  filterStarMemVectorDocsForScene,
  forkStarMemArchiveForBranch,
  fuseStarMemMultiEngineScores,
  inspectPresetStarMemEntries,
  inspectStarMemDreamCandidates,
  keepOnlyStarMemBlocks,
  mergeStarMemCharacterInto,
  normalizeStarMemArchive,
  normalizeStarMemConfig,
  parseStarMemLlmRecallResponse,
  parseTimelineRecordsFromBlock,
  planStarMemScribeSlices,
  planTargetedStarMemRetrySlice,
  quantizeFloatVectorToInt8,
  rebuildStarMemFrozenBlock,
  removeStarMemPresetEntries,
  resetUnlockedStarMemForFullRebuild,
  rollbackStarMemToSnapshot,
  runStarMemHybridAlgoRecall,
  STARMEM_PRESET_ID_COMBINED,
  STARMEM_PRESET_ID_DYNAMIC,
  STARMEM_PRESET_ID_RECALL,
  STARMEM_PRESET_ID_STATE,
  STARMEM_PRESET_ID_STATIC,
  summarizeStarMemDocPlainText,
  summarizeStarMemInjectedSections,
  syncManagedPresetSeamDepth,
  takeStarMemSnapshot,
  upsertStarMemPresetEntries,
  type StarMemDimensionKey,
} from './starmem';

describe('StarMem reliability, directional relationship evolution, and UX contract', () => {
  it('1) holds global watermark and records pendingGaps when model outputs characters/stage but omits timeline', () => {
    const archive = createEmptyStarMemArchive('char:linwu.png::p0_missing_tl', '林雾');
    const partialOutput = [
      '【舞台】',
      '日期：2026-10-14 星期三',
      '时间：19:00',
      '地点：第一医院天台',
      '在场：林雾、陆泽',
      '态势：雨夜交谈',
      '',
      '【角色·林雾】',
      '身份：急诊科高年资护士',
      '此刻：靠在栏杆边',
      '对玩家：初步放下戒备',
      '亲历记事：在天台与陆泽核对三年前夜班排班名单。',
    ].join('\n');

    const res = applyStarMemScribeOutput(archive, partialOutput, {
      startFloor: 1,
      floor: 10,
      userName: '陆泽',
      expectedDimensions: ['stage', 'timeline', 'characters'],
    });

    expect(res.dimensionStatuses.stage).toBe('extracted');
    expect(res.dimensionStatuses.characters).toBe('extracted');
    expect(res.dimensionStatuses.timeline).toBe('missing');
    expect(res.failedRequiredDimensions).toEqual(['timeline']);

    // 已成功提取的舞台和人物数据必须保留，但绝不能推进 lastRecordedFloor 静默跳过时间线
    expect(archive.stage.location).toBe('第一医院天台');
    expect(archive.characters['林雾']?.memories).toHaveLength(1);
    expect(archive.lastRecordedFloor).toBe(0);
    expect(archive.pendingGaps).toHaveLength(1);
    expect(archive.pendingGaps![0]).toMatchObject({
      startFloor: 1,
      endFloor: 10,
      failedDimensions: ['timeline'],
    });
  });

  it('2) advances watermark cleanly without fabricating events when model explicitly confirms no new timeline events', () => {
    const archive = createEmptyStarMemArchive('char:linwu.png::p0_unchanged_tl', '林雾');
    const explicitNoEvents = [
      '【舞台】',
      '日期：2026-10-14',
      '地点：值班室',
      '在场：林雾、陆泽',
      '态势：各自安静翻看旧报纸，无新变故',
      '',
      '【时间线】',
      '无新增',
      '',
      '【角色·林雾】',
      '无变化',
    ].join('\n');

    const res = applyStarMemScribeOutput(archive, explicitNoEvents, {
      startFloor: 1,
      floor: 10,
      userName: '陆泽',
      expectedDimensions: ['stage', 'timeline', 'characters'],
    });

    expect(res.dimensionStatuses.stage).toBe('extracted');
    expect(res.dimensionStatuses.timeline).toBe('unchanged');
    expect(res.dimensionStatuses.characters).toBe('unchanged');
    expect(res.failedRequiredDimensions).toEqual([]);
    expect(archive.timeline).toHaveLength(0);
    expect(archive.pendingGaps).toEqual([]);
    expect(archive.lastRecordedFloor).toBe(10);
  });

  it('3) rescues non-standard timeline formats while rejecting truncated timeline fragments as parse_error', () => {
    // 非标准同义键名 + 单行 #楼层 列表容错
    const looseBody = [
      '- #4 | 16:30 | 新邦德街街角 | 楚曜追到机车旁把热肉桂卷塞进陆承宥手里',
      '',
      '楼层：#8',
      '经过：陆承月在公寓玄关拦下上门合八字的林半仙',
      '起因：老宅派人查探八字',
      '结果：林半仙被带回酒店看管',
    ].join('\n');
    const parsedLoose = parseTimelineRecordsFromBlock(looseBody);
    expect(parsedLoose).toHaveLength(2);
    expect(parsedLoose[0]?.['楼层']).toBe('#4');
    expect(parsedLoose[0]?.['事件']).toContain('热肉桂卷');
    expect(parsedLoose[1]?.['事件']).toContain('林半仙');
    expect(parsedLoose[1]?.['因']).toBe('老宅派人查探八字');
    expect(parsedLoose[1]?.['果']).toBe('林半仙被带回酒店看管');

    // 截断或残缺的【时间线】块必须识别为 parse_error，不得静默推进水位，也不得把其他块误判为事件
    const archive = createEmptyStarMemArchive('char:linwu.png::truncated_tl', '林雾');
    const truncatedReply = [
      '【舞台】',
      '地点：地下档案室',
      '在场：林雾、陆泽',
      '',
      '【角色·林雾】',
      '此刻：手电筒照向铁柜',
      '亲历记事：在B2档案室找到上锁铁柜。',
      '',
      '【时间线】',
      '楼层：#10',
      '时间：23:1',
    ].join('\n');

    const res = applyStarMemScribeOutput(archive, truncatedReply, {
      startFloor: 1,
      floor: 10,
      userName: '陆泽',
      expectedDimensions: ['stage', 'timeline', 'characters'],
    });
    expect(res.dimensionStatuses.timeline).toBe('parse_error');
    expect(res.failedRequiredDimensions).toEqual(['timeline']);
    expect(archive.timeline).toHaveLength(0);
    expect(archive.lastRecordedFloor).toBe(0);
    expect(archive.pendingGaps?.[0]?.failedDimensions).toEqual(['timeline']);
  });

  it('4) performs targeted single-dimension retry / backfill without re-running succeeded slices and unblocks watermark', () => {
    const archive = createEmptyStarMemArchive('char:linwu.png::retry_slice', '林雾');
    const appeared = ['陆泽', '林雾', '陈医生', '陆巡'];
    const slices = planStarMemScribeSlices(appeared);
    expect(slices).toHaveLength(2);

    // 模拟并发分片中「人物档案」分片成功，但「现场与事件」分片漏掉了【时间线】
    const firstPassMerged = [
      '【舞台】',
      '地点：急诊大厅',
      '在场：林雾、陆泽、陈医生、陆巡',
      '',
      '【角色·林雾】',
      '身份：急诊护士',
      '亲历记事：在急诊大厅接应陆泽与陆巡。',
    ].join('\n');

    const firstApply = applyStarMemScribeOutput(archive, firstPassMerged, {
      startFloor: 1,
      floor: 10,
      userName: '陆泽',
      expectedDimensions: ['stage', 'timeline', 'characters'],
    });
    expect(firstApply.failedRequiredDimensions).toEqual(['timeline']);
    expect(archive.lastRecordedFloor).toBe(0);

    // 生成仅针对缺失 timeline 的单次轻量补提取分片（严禁包含角色与舞台块）
    const retrySlice = planTargetedStarMemRetrySlice(firstApply.failedRequiredDimensions, appeared);
    expect(retrySlice).not.toBeNull();
    expect(retrySlice!.allow).toEqual(['时间线']);
    expect(retrySlice!.deny).toContain('角色·');

    const rawRetryReply = [
      '【角色·林雾】',
      '此刻：这段越界输出会被分片隔离器直接丢弃',
      '',
      '【时间线】',
      '楼层：#6',
      '地点：急诊大厅',
      '在场：林雾、陆泽、陈医生、陆巡',
      '事件：四人在急诊大厅核对夜班交接单并确认药房钥匙去向',
    ].join('\n');
    const keptRetry = keepOnlyStarMemBlocks(rawRetryReply, retrySlice!.allow, retrySlice!.deny);
    expect(keptRetry).not.toContain('角色·林雾');

    const retryApply = applyStarMemScribeOutput(archive, keptRetry, {
      startFloor: 1,
      floor: 10,
      userName: '陆泽',
      expectedDimensions: ['timeline'],
    });
    expect(retryApply.failedRequiredDimensions).toEqual([]);
    expect(archive.pendingGaps).toEqual([]);
    expect(archive.timeline).toHaveLength(1);
    expect(archive.characters['林雾']?.memories).toHaveLength(1);
    expect(archive.lastRecordedFloor).toBe(10);
  });

  it('5) protects existing timeline & knowing data via per-dimension transactional rerun/rebuild when new result partially fails', () => {
    const archive = createEmptyStarMemArchive('char:linwu.png::tx_repair', '林雾');
    archive.lastRecordedFloor = 20;
    archive.timeline = [
      { id: 'tl_6', floor: 6, time: '18:00', location: '大厅', present: ['林雾'], summary: '早期事件6', cause: '', effect: '' },
      { id: 'tl_15', floor: 15, time: '20:00', location: '天台', present: ['林雾', '陆泽'], summary: '重修区间原有关键事件15', cause: '', effect: '' },
    ];
    archive.knowing = [
      { id: 'kn_16', holder: '林雾', fact: '重修区间原有关键秘密16', source: '目击', certainty: '确知', floor: 16 },
    ];
    archive.characters['林雾'] = {
      name: '林雾',
      identity: '急诊护士',
      currentMood: '旧状态',
      attitudeToUser: '旧态度',
      unresolvedMind: '',
      recentAnswered: [],
      relations: {},
      memories: [{ id: 'm_15', floor: 15, summary: '旧记事', detail: '第15楼旧人物记事。' }],
      updatedFloor: 15,
    };

    takeStarMemSnapshot(archive, 20, '第 #11~#20 楼重修前快照', 'repair');

    // 重修 #11~#20 时模型只输出了【角色·林雾】，遗漏了【时间线】与【舞台】
    const partialRerunReply = [
      '【角色·林雾】',
      '此刻：重修后的新状态',
      '亲历记事：第15楼重修后的精准人物亲历记事。',
    ].join('\n');

    const probe = normalizeStarMemArchive(archive);
    const probeRes = applyStarMemScribeOutput(probe, partialRerunReply, {
      startFloor: 11,
      floor: 20,
      userName: '陆泽',
      expectedDimensions: ['stage', 'timeline', 'characters'],
    });
    expect(probeRes.dimensionStatuses.characters).toBe('extracted');
    expect(probeRes.dimensionStatuses.timeline).toBe('missing');

    const verifiedDims = new Set<StarMemDimensionKey>(['characters']);
    clearStarMemWindowForRerun(archive, 11, 20, verifiedDims);
    applyStarMemScribeOutput(archive, partialRerunReply, {
      startFloor: 11,
      floor: 20,
      userName: '陆泽',
      expectedDimensions: ['stage', 'timeline', 'characters'],
    });

    // 人物记事已更新为新提取结果，而未通过校验的时间线 #15 与知情 #16 毫发无损！
    expect(archive.characters['林雾']?.currentMood).toBe('重修后的新状态');
    expect(archive.characters['林雾']?.memories[0]?.detail).toContain('重修后的精准人物亲历记事');
    expect(archive.timeline.map((t) => t.id)).toEqual(['tl_6', 'tl_15']);
    expect(archive.knowing.map((k) => k.id)).toEqual(['kn_16']);

    // 全量从头重修同样遵守按维度事务保护
    const fullCopy = normalizeStarMemArchive(archive);
    resetUnlockedStarMemForFullRebuild(fullCopy, 0, new Set<StarMemDimensionKey>(['characters']));
    expect(fullCopy.timeline.map((t) => t.id)).toEqual(['tl_6', 'tl_15']);
    expect(fullCopy.knowing.map((k) => k.id)).toEqual(['kn_16']);
  });

  it('6) records daily RP relationship changes (gifts, habits/rules, promises) and links event/memory IDs', () => {
    const archive = createEmptyStarMemArchive('char:loft.png::daily_rel', '楚曜');
    const slice = planStarMemScribeSlices(['陆承宥', '楚曜'])[0]!;
    const promptMsgs = buildStarMemScribeMessages({
      startFloor: 1,
      floor: 10,
      userName: '陆承宥',
      charName: '楚曜',
      archive,
      slice,
      detailLevel: 'standard',
      batchFloors: [
        { floor: 3, isUser: true, name: '陆承宥', text: '进屋可以，玄关不许落锁，灯不许关。把这只木兔拿着吧。' },
        { floor: 4, isUser: false, name: '楚曜', text: '楚曜双手接过胡桃木兔揣进怀里，认真点头记下玄关不落锁的规矩。' },
      ],
    });
    expect(promptMsgs[0]!.content).toContain('礼物赠送与物品流转');
    expect(promptMsgs[0]!.content).toContain('生活习惯与相处规则');

    const scribeReply = [
      '【舞台】',
      '日期：2026-12-15',
      '时间：09:10',
      '地点：伦敦东郊Loft公寓',
      '在场：陆承宥、楚曜',
      '态势：立下入屋相处规矩并互赠小物件',
      '',
      '【时间线】',
      '楼层：#4',
      '时间：12-15 09:10',
      '地点：伦敦东郊Loft公寓',
      '在场：陆承宥、楚曜',
      '事件：陆承宥立下玄关不落锁与暖灯长亮的规矩并将木雕兔子送给楚曜，楚曜郑重收下并答应遵守',
      '',
      '【角色·楚曜】',
      '身份：借宿青年',
      '此刻：把胡桃木兔收进大衣内袋',
      '对玩家：由客套试探转为亲近信赖，自觉维护对方居所边界',
      '亲历记事：在东郊公寓收下陆承宥亲手削的胡桃木兔，记下玄关不落锁与暖灯长亮的规矩。',
      '关系变化：',
      '- 陆承宥 | 街角初识的客套试探 -> 亲近信赖并尊重其居所规矩 | 获赠亲手削制的胡桃木兔并被允许入屋用早茶 | 在#4楼双手接过木兔并记下玄关不落锁的规矩 | 客观事实',
    ].join('\n');

    const applied = applyStarMemScribeOutput(archive, scribeReply, {
      startFloor: 1,
      floor: 10,
      userName: '陆承宥',
      expectedDimensions: ['stage', 'timeline', 'characters'],
    });

    expect(applied.counts.eventsAdded).toBe(1);
    expect(applied.counts.relationsAdded).toBe(1);
    const chuyao = archive.characters['楚曜']!;
    expect(chuyao.relationshipHistory).toHaveLength(1);
    const rel = chuyao.relationshipHistory![0]!;
    expect(rel).toMatchObject({
      from: '楚曜',
      to: '陆承宥',
      floor: 4,
      startFloor: 1,
      endFloor: 10,
      beforeState: '街角初识的客套试探',
      afterState: '亲近信赖并尊重其居所规矩',
      certainty: '客观事实',
    });
    expect(rel.relatedEventId).toBe(archive.timeline[0]!.id);
    expect(rel.relatedMemoryId).toBe(chuyao.memories[0]!.id);
    expect(chuyao.relations['陆承宥']).toBe('亲近信赖并尊重其居所规矩');
  });

  it('7) preserves asymmetric directional relationship changes across multiple characters (A->B != B->A)', () => {
    const archive = createEmptyStarMemArchive('char:asym.png::chat', '林雾');
    const reply = [
      '【舞台】',
      '地点：外科办公室',
      '在场：林雾、陈医生',
      '',
      '【时间线】',
      '楼层：#12',
      '事件：陈医生将夜班急诊排班交由林雾统筹，林雾表面接过排班表却注意到碎纸机里的化验单残角',
      '',
      '【角色·林雾】',
      '关系变化：',
      '- 陈医生 | 普通上下级 -> 表面顺从实则高度提防 | 撞见碎纸机内残留的302病房化验单纸角 | 借接排班表时瞥见碎纸机残片未声张 | 主观判断',
      '',
      '【角色·陈医生】',
      '关系变化：',
      '- 林雾 | 普通护士 -> 放心倚重的得力下属 | 认为林雾办事沉稳嘴严且未起疑心 | 主动把夜班统筹权交给林雾 | 误解',
    ].join('\n');

    applyStarMemScribeOutput(archive, reply, { startFloor: 11, floor: 12, userName: '陆泽' });

    const linToChen = archive.characters['林雾']?.relationshipHistory?.[0];
    const chenToLin = archive.characters['陈医生']?.relationshipHistory?.[0];
    expect(linToChen).toMatchObject({
      from: '林雾',
      to: '陈医生',
      beforeState: '普通上下级',
      afterState: '表面顺从实则高度提防',
      certainty: '主观判断',
    });
    expect(chenToLin).toMatchObject({
      from: '陈医生',
      to: '林雾',
      beforeState: '普通护士',
      afterState: '放心倚重的得力下属',
      certainty: '误解',
    });
  });

  it('8) ignores transient emotional blips and no-op state lines instead of recording false relationship turning points', () => {
    const archive = createEmptyStarMemArchive('char:blip.png::chat', '楚曜');
    archive.characters['楚曜'] = {
      name: '楚曜',
      identity: '青年',
      currentMood: '',
      attitudeToUser: '亲近',
      unresolvedMind: '',
      recentAnswered: [],
      relations: { 陆承宥: '亲近信赖' },
      relationshipHistory: [],
      memories: [],
      updatedFloor: 5,
    };

    const reply = [
      '【角色·楚曜】',
      '此刻：被呛了一句揉鼻子',
      '关系变化：',
      '- 陆承宥 | 亲近信赖 -> 短暂气恼（一时情绪波动，关系无实质变化） | 被嫌弃早茶买多了 | 嘟囔了一句 | 主观判断',
      '- 陆承宥 | 亲近信赖 -> 亲近信赖 | 日常斗嘴 | 无 | 客观事实',
    ].join('\n');

    applyStarMemScribeOutput(archive, reply, { startFloor: 6, floor: 8, userName: '陆承宥' });
    expect(archive.characters['楚曜']?.relationshipHistory).toEqual([]);
  });

  it('9) never fabricates unexpressed inner thoughts for the player protagonist while allowing objective public stances', () => {
    const archive = createEmptyStarMemArchive('char:player_guard.png::chat', '林雾');
    const reply = [
      '【角色·陆泽】',
      '身份：调查记者',
      '关注点：内心暗想其实已经偷偷喜欢上林雾，只是表面不动声色',
      '关系变化：',
      '- 林雾 | 合作对象 -> 表面不动声色，心底暗自心动偷偷喜欢 | 内心深处未表露的好感 | 无声凝视 | 主观判断',
      '- 陈医生 | 陌生医师 -> 公开质疑其隐瞒夜班记录 | 当众追问三年前急诊值班签字单 | 在门诊走廊出示旧报道复印件当面质询 | 客观事实',
    ].join('\n');

    applyStarMemScribeOutput(archive, reply, { startFloor: 1, floor: 6, userName: '陆泽' });

    const playerRec = archive.characters['陆泽']!;
    expect(playerRec.unresolvedMind).toBe('');
    expect(playerRec.relationshipHistory).toHaveLength(1);
    expect(playerRec.relationshipHistory![0]).toMatchObject({
      from: '陆泽',
      to: '陈医生',
      afterState: '公开质疑其隐瞒夜班记录',
      certainty: '客观事实',
    });
  });

  it('10) recalls relationship evolution on demand while enforcing directional anti-omniscience on off-stage private feelings', () => {
    const archive = createEmptyStarMemArchive('char:rel_recall.png::chat', '林雾');
    archive.lastRecordedFloor = 70;
    archive.frozenThroughFloor = 40;
    archive.stage.location = '住院部天台';
    archive.stage.present = ['林雾', '陆泽'];

    archive.characters['林雾'] = {
      name: '林雾',
      identity: '急诊护士',
      currentMood: '平静',
      attitudeToUser: '深度信任的同盟',
      unresolvedMind: '',
      recentAnswered: [],
      relations: { 陆泽: '深度信任的同盟' },
      relationshipHistory: [
        {
          id: 'rel_10',
          from: '林雾',
          to: '陆泽',
          floor: 10,
          startFloor: 1,
          endFloor: 10,
          storyTime: '第1天 18:30',
          beforeState: '高度戒备怀疑来意',
          afterState: '初步放下戒备愿意试探合作',
          reason: '暴雨夜核对病历见陆泽守口如瓶未出卖自己',
          evidence: '在天台将半页旧病历交给陆泽',
          certainty: '客观事实',
        },
        {
          id: 'rel_35',
          from: '林雾',
          to: '陆泽',
          floor: 35,
          startFloor: 31,
          endFloor: 35,
          storyTime: '第4天 23:40',
          beforeState: '初步放下戒备愿意试探合作',
          afterState: '建立深度信任并托付怀表底档',
          reason: '停电封锁危机中陆泽独自引开巡查保安护住底档',
          evidence: '主动透露父亲怀表夹层秘密',
          certainty: '客观事实',
        },
      ],
      memories: [
        { id: 'm68', floor: 68, summary: '清点药品', detail: '傍晚在护士站清点急救推车药品清单。' },
      ],
      updatedFloor: 70,
    };

    // 离场 NPC 陈医生：既有公开决裂事实，也有绝不应被林雾开天眼读心的私密主观嫉恨
    archive.characters['陈医生'] = {
      name: '陈医生',
      identity: '外科主任',
      currentMood: '在办公室独处',
      attitudeToUser: '冷淡',
      unresolvedMind: '',
      recentAnswered: [],
      relations: { 林雾: '表面同事暗中嫉恨' },
      relationshipHistory: [
        {
          id: 'rel_chen_secret',
          from: '陈医生',
          to: '林雾',
          floor: 24,
          startFloor: 21,
          endFloor: 24,
          storyTime: '第3天',
          beforeState: '器重下属',
          afterState: '私下怀疑林雾暗查自己而心生忌惮',
          reason: '独自发现档案柜锁孔有细微划痕但未声张',
          evidence: '锁门独自检查档案柜，未向任何人提及',
          certainty: '主观判断',
        },
        {
          id: 'rel_chen_public',
          from: '陈医生',
          to: '陆泽',
          floor: 28,
          startFloor: 25,
          endFloor: 28,
          storyTime: '第3天下午',
          beforeState: '客套敷衍',
          afterState: '当众驱逐拒绝接受采访',
          reason: '陆泽在门诊大厅追问旧病历归档签字',
          evidence: '当着门诊众人叫保安请陆泽离开',
          certainty: '客观事实',
        },
      ],
      memories: [],
      updatedFloor: 30,
    };

    const allDocs = collectStarMemVectorDocs(archive);
    expect(allDocs.filter((d) => d.kind === 'rel-change')).toHaveLength(4);

    const cfg = createDefaultStarMemConfig();

    // 1) 无关日常闲聊：绝不无条件每轮灌入完整关系历史
    const dailyTurn = buildStarMemInjectionPrompts(archive, {
      config: cfg,
      userName: '陆泽',
      mainCharName: '林雾',
      latestUserInput: '嗯嗯，好呀',
      latestChatFloor: 71,
    });
    expect(dailyTurn.dynamicPrompt).toContain('对陆泽：深度信任的同盟');
    expect(dailyTurn.dynamicPrompt).not.toContain('高度戒备怀疑来意');

    // 2) 玩家追问过去关系形成的原因与初识对比：零 LLM 本地混合检索自动按需召回林雾的早期关系演变节点
    const recallTurn = buildStarMemInjectionPrompts(archive, {
      config: cfg,
      userName: '陆泽',
      mainCharName: '林雾',
      latestUserInput: '林雾，你还记得我们最早初识时你为什么对我放下戒备、后来怎么变成现在这么信任我的吗？',
      latestChatFloor: 71,
    });
    expect(recallTurn.dynamicPrompt).toContain('<相关往事·语义召回>');
    expect(recallTurn.dynamicPrompt).toContain('关系演变');
    expect(
      recallTurn.dynamicPrompt.includes('高度戒备怀疑来意') ||
        recallTurn.dynamicPrompt.includes('建立深度信任并托付怀表底档'),
    ).toBe(true);

    // 3) 防开天眼：即便玩家点名提起不在场的「陈医生」，陈医生未表露的私密「主观判断」也严禁被召回给林雾，但公开「客观事实」可召回
    const mentionOffstagePool = filterStarMemVectorDocsForScene(archive, allDocs, {
      userName: '陆泽',
      mainCharName: '林雾',
      latestUserInput: '陈医生以前为什么态度变了？',
    });
    expect(mentionOffstagePool.some((d) => d.docKey === 'rel:陈医生:rel_chen_secret')).toBe(false);
    expect(mentionOffstagePool.some((d) => d.docKey === 'rel:陈医生:rel_chen_public')).toBe(true);

    // 一旦陈医生本人进入当前舞台现场，他自己的主观判断才允许供主模型刻画陈医生本人
    archive.stage.present = ['林雾', '陈医生', '陆泽'];
    const onStagePool = filterStarMemVectorDocsForScene(archive, allDocs, {
      userName: '陆泽',
      mainCharName: '林雾',
      latestUserInput: '陈医生以前为什么态度变了？',
    });
    expect(onStagePool.some((d) => d.docKey === 'rel:陈医生:rel_chen_secret')).toBe(true);
  });

  it('11) merges redundant same-direction relationship steps during Sleep Dream while preserving reversals and locked entries', () => {
    const archive = createEmptyStarMemArchive('char:dream_rel.png::chat', '林雾');
    archive.lastRecordedFloor = 80;
    archive.characters['林雾'] = {
      name: '林雾',
      identity: '急诊护士',
      currentMood: '',
      attitudeToUser: '重新试探合作',
      unresolvedMind: '',
      recentAnswered: [],
      relations: { 陆泽: '重新试探合作' },
      relationshipHistory: [
        {
          id: 'r_locked',
          from: '林雾',
          to: '陆泽',
          floor: 2,
          startFloor: 1,
          endFloor: 2,
          storyTime: '第1天',
          beforeState: '陌生人',
          afterState: '天台初次立约（锁定）',
          reason: '锁定起点',
          evidence: '玩家手动锁定',
          certainty: '客观事实',
          locked: true,
        },
        {
          id: 'r1',
          from: '林雾',
          to: '陆泽',
          floor: 10,
          startFloor: 8,
          endFloor: 10,
          storyTime: '第2天',
          beforeState: '戒备审视',
          afterState: '初步放下戒备',
          reason: '陆泽守诺未外泄排班表',
          evidence: '归还排班表原件',
          certainty: '客观事实',
        },
        {
          id: 'r2',
          from: '林雾',
          to: '陆泽',
          floor: 18,
          startFloor: 15,
          endFloor: 18,
          storyTime: '第3天',
          beforeState: '初步放下戒备',
          afterState: '愿意信任并协作查档',
          reason: '共同潜入旧楼核对编号',
          evidence: '递交备用门禁卡',
          certainty: '客观事实',
        },
        {
          id: 'r3_reversal',
          from: '林雾',
          to: '陆泽',
          floor: 36,
          startFloor: 34,
          endFloor: 36,
          storyTime: '第5天',
          beforeState: '愿意信任并协作查档',
          afterState: '发现隐瞒身份后决裂戒备',
          reason: '查出陆泽曾与副院长私下会面',
          evidence: '当面收回门禁卡',
          certainty: '客观事实',
        },
        {
          id: 'r_hot1',
          from: '林雾',
          to: '陆泽',
          floor: 60,
          startFloor: 58,
          endFloor: 60,
          storyTime: '第7天',
          beforeState: '决裂戒备',
          afterState: '听完录音澄清误会后缓和',
          reason: '确认会面是为了套取录音证据',
          evidence: '听完完整录音笔',
          certainty: '客观事实',
        },
        {
          id: 'r_hot2',
          from: '林雾',
          to: '陆泽',
          floor: 74,
          startFloor: 71,
          endFloor: 74,
          storyTime: '第8天',
          beforeState: '澄清误会后缓和',
          afterState: '重新结盟生死互信',
          reason: '共同突围封锁线',
          evidence: '并肩撤离地下室',
          certainty: '客观事实',
        },
      ],
      memories: [],
      updatedFloor: 74,
    };

    const plan = inspectStarMemDreamCandidates(archive);
    expect(plan.hasWork).toBe(true);
    const ct = plan.characterTargets.find((c) => c.name === '林雾')!;
    // 候选只含早期未锁定的 r1 (R1), r2 (R2), r3_reversal (R3)；r_locked 与末尾 2 条热记录不进候选
    expect(ct.candidateRelationships?.map((r) => r.id)).toEqual(['r1', 'r2', 'r3_reversal']);

    // 模型试图：1) 合并同方向的 R1,R2（应成功）；2) 错误试图删除或反向合并 R3（必须被拦截，完整保留反转转折点！）
    const dreamReply = [
      '【角色记忆整理·林雾】',
      '关系合并 | R1,R2 | 戒备审视 -> 愿意信任并协作查档 | 陆泽守诺归还排班表并共同潜入旧楼核对编号 | 归还排班表原件、递交备用门禁卡',
      '删除 | R3 | 模型误删关键决裂转折',
    ].join('\n');

    applyStarMemDreamOutput(archive, dreamReply, plan);
    const afterHist = archive.characters['林雾']!.relationshipHistory!;
    // r_locked + 合并后的(r1+r2) + r3_reversal + r_hot1 + r_hot2 = 5 条，关键决裂转折与锁定项全部保留
    expect(afterHist).toHaveLength(5);
    expect(afterHist[0]?.id).toBe('r_locked');
    expect(afterHist[1]?.afterState).toBe('愿意信任并协作查档');
    expect(afterHist[1]?.evidence).toContain('备用门禁卡');
    expect(afterHist.some((r) => r.id === 'r3_reversal' && r.afterState.includes('决裂戒备'))).toBe(true);
  });

  it('12) preserves compatibility across legacy v1 archive migration, JSON import/export, alias merge, branch fork, and snapshot restore', () => {
    // 1) 旧版无 relationshipHistory / pendingGaps 字段的存档无缝迁移，不要求重跑历史
    const legacyV1Json = {
      schemaVersion: 1 as const,
      chatKey: 'char:old.png::legacy',
      cardName: '旧档角色',
      updatedAt: '2026-10-01T00:00:00.000Z',
      lastDreamAt: '',
      lastRecordedFloor: 30,
      lastDreamFloor: 0,
      frozenThroughFloor: 0,
      frozenStaticBlock: '',
      stage: {
        date: '2026-10-01',
        weekday: '',
        time: '12:00',
        startDate: '2026-10-01',
        dayIndex: 1,
        location: '茶馆',
        present: ['三哥', '楚曜'],
        situation: '饮茶',
        lockedFields: [],
        milestones: [],
        updatedFloor: 30,
      },
      knowing: [],
      characters: {
        陆承月: {
          name: '陆承月',
          identity: '掌权人',
          currentMood: '饮茶',
          attitudeToUser: '护短',
          unresolvedMind: '',
          recentAnswered: [],
          relations: { 楚曜: '伴侣' },
          memories: [{ id: 'm1', floor: 10, summary: '饮茶', detail: '在茶馆饮茶。' }],
          updatedFloor: 10,
        },
        三哥: {
          name: '三哥',
          identity: '',
          currentMood: '',
          attitudeToUser: '',
          unresolvedMind: '',
          recentAnswered: [],
          relations: {},
          relationshipHistory: [
            {
              id: 'rh_20',
              from: '三哥',
              to: '陆承宥',
              floor: 20,
              startFloor: 18,
              endFloor: 20,
              storyTime: '10-01 14:00',
              beforeState: '疏远',
              afterState: '主动留退路护短',
              reason: '玄关交涉',
              evidence: '留下私人名片',
              certainty: '客观事实' as const,
            },
          ],
          memories: [],
          updatedFloor: 20,
        },
        楚曜: {
          name: '楚曜',
          identity: '青年',
          currentMood: '',
          attitudeToUser: '',
          unresolvedMind: '',
          recentAnswered: [],
          relations: {},
          relationshipHistory: [
            {
              id: 'rh_32',
              from: '楚曜',
              to: '三哥',
              floor: 30,
              startFloor: 28,
              endFloor: 30,
              storyTime: '10-01 18:00',
              beforeState: '同行',
              afterState: '默契配合安抚幼弟',
              reason: '共同登门',
              evidence: '带早茶',
              certainty: '客观事实' as const,
            },
          ],
          memories: [],
          updatedFloor: 30,
        },
      },
      timeline: [],
      chapters: [],
      threads: [],
      snapshots: [],
    };

    const migrated = normalizeStarMemArchive(legacyV1Json);
    expect(migrated.pendingGaps).toEqual([]);
    expect(migrated.characters['陆承月']?.relationshipHistory).toEqual([]);

    // 2) 别称合并：自动将 relationshipHistory 的 from 与其他角色的 to 从「三哥」归并为「陆承月」
    expect(mergeStarMemCharacterInto(migrated, '三哥', '陆承月')).toBe(true);
    expect(migrated.characters['陆承月']?.relationshipHistory?.[0]).toMatchObject({
      from: '陆承月',
      to: '陆承宥',
      floor: 20,
    });
    expect(migrated.characters['楚曜']?.relationshipHistory?.[0]?.to).toBe('陆承月');

    // 3) 快照保存与回退 + JSON 导入导出往返 + 分支裁剪未来关系演变
    takeStarMemSnapshot(migrated, 35, '第 #35 楼快照');
    migrated.characters['陆承月']!.relationshipHistory!.push({
      id: 'rh_35',
      from: '陆承月',
      to: '陆承宥',
      floor: 35,
      startFloor: 31,
      endFloor: 35,
      storyTime: '次日',
      beforeState: '主动留退路护短',
      afterState: '达成合作同盟',
      reason: '联手应对老宅',
      evidence: '共享线报',
      certainty: '客观事实',
    });
    migrated.lastRecordedFloor = 35;

    const roundTrip = normalizeStarMemArchive(JSON.parse(JSON.stringify(migrated)));
    expect(roundTrip.characters['陆承月']?.relationshipHistory).toHaveLength(2);

    const branchedAt25 = forkStarMemArchiveForBranch(roundTrip, 'char:old.png::branch25', 25);
    expect(branchedAt25.characters['陆承月']?.relationshipHistory?.map((r) => r.floor)).toEqual([20]);
    expect(branchedAt25.characters['楚曜']).toBeUndefined();

    expect(rollbackStarMemToSnapshot(roundTrip, 35)).toBe(true);
    expect(roundTrip.characters['陆承月']?.relationshipHistory).toHaveLength(1);
  });

  it('13) aligns actual prompt injection keys with recall feedback under dynamic token budget trimming', () => {
    const archive = createEmptyStarMemArchive('char:budget_feedback.png::chat', '林雾');
    archive.lastRecordedFloor = 100;
    archive.stage.location = '档案室';
    archive.stage.present = ['林雾', '陆泽'];
    archive.characters['林雾'] = {
      name: '林雾',
      identity: '护士',
      currentMood: '专注',
      attitudeToUser: '信任',
      unresolvedMind: '',
      recentAnswered: [],
      relations: {},
      memories: [
        { id: 'm_scene', floor: 95, summary: '近期查柜', detail: '刚刚打开第三排铁皮档案柜。' },
      ],
      updatedFloor: 95,
    };

    const rawDocs = Array.from({ length: 12 }, (_, idx) => {
      const fl = idx * 5 + 2;
      const uniqueCjk = Array.from({ length: 64 }, (__, k) => String.fromCharCode(0x4e00 + idx * 71 + k)).join('');
      const text = `[#${fl} 林雾] 线索片段_${fl}：${uniqueCjk}`;
      return {
        docKey: `raw:${fl}:0`,
        hash: 1000 + idx,
        kind: 'raw' as const,
        owner: '林雾',
        floor: fl,
        text,
        presentAtTime: ['林雾', '陆泽'],
      };
    });
    const docs = [...collectStarMemVectorDocs(archive), ...rawDocs];
    const scores = new Map<string, number>([
      ['mem:林雾:m_scene', 0.96],
      ...rawDocs.map((d, i) => [d.docKey, 0.91 - i * 0.02] as [string, number]),
    ]);

    // 施加紧凑动态预算（520 Token），触发分级裁剪：只有部分高分语义候选能真正进入最终提示词
    const built = buildStarMemInjectionPrompts(archive, {
      config: {
        enableStaticEpoch: false,
        maxMemoriesPerChar: 3,
        vectorRecallTopK: 12,
        vectorMinScore: 0.4,
        maxDynamicTokens: 520,
      },
      userName: '陆泽',
      mainCharName: '林雾',
      latestUserInput: '药房暗格和钥匙串呢',
      latestChatFloor: 102,
      semanticDocs: docs,
      semanticScores: scores,
      semanticComplete: true,
    });

    expect(built.trimmedByBudget).toBe(true);
    const injectedSem = new Set(built.semanticInjectedKeys ?? []);
    const allInjected = new Set(built.allInjectedDocKeys ?? []);

    // 严苛一致性校验：凡标记在 semanticInjectedKeys 里的条目必须 100% 出现在最终 dynamicPrompt 中；被预算裁掉的候选绝不假标为已注入
    expect(injectedSem.size).toBeGreaterThan(0);
    expect(injectedSem.size).toBeLessThan(rawDocs.length);
    for (const d of rawDocs) {
      const snippet = `线索片段_${d.floor}：`;
      if (injectedSem.has(d.docKey)) {
        expect(allInjected.has(d.docKey)).toBe(true);
        expect(built.dynamicPrompt).toContain(snippet);
      } else {
        expect(allInjected.has(d.docKey)).toBe(false);
        expect(built.dynamicPrompt).not.toContain(snippet);
      }
    }
    expect(summarizeStarMemDocPlainText('[林雾 · #32] 两人在医院的初次见面。')).toBe('两人在医院的初次见面。');
  });

  it('14) works out-of-the-box with zero vector API config and exposes progressive 3-step guide + layered settings', async () => {
    const def = createDefaultStarMemConfig();
    expect(def.recordEngine).toBe('scribe');
    expect(def.algoRecallEnabled).toBe(true);
    expect(def.vectorEnabled).toBe(false);
    expect(def.rawUnknownPresencePolicy).toBe('strict');

    const mod = 'node:fs';
    const fs = (await import(/* @vite-ignore */ mod)) as { readFileSync: (p: URL, enc: string) => string };
    const pageSrc = fs.readFileSync(new URL('../ui/pages/StarMemoryPage.tsx', import.meta.url), 'utf8');
    const engineSrc = fs.readFileSync(new URL('../tools/starmem/engine.ts', import.meta.url), 'utf8');

    // 新手三步引导在开启后、首份记忆生成前不直接消失，且包含历史补记与按需旧插件接管
    expect(pageSrc).toContain('星忆 · 三步开始使用');
    expect(pageSrc).toContain('const showGuideCard = guideManualOpen || (!hasContent && !guideDismissed);');
    expect(pageSrc).toContain('补记历史剧情');
    expect(pageSrc).toContain('长期记忆本地召回默认已可用，无需配置向量 API');
    // 设置页分为「星忆常用设置」与单个渐进式「高级设置」，且不新增顶层一级页面，关系演变收纳在 CharactersSection 内
    expect(pageSrc).toContain('aria-label="星忆常用设置"');
    expect(pageSrc).toContain('aria-label="星忆高级设置"');
    expect(pageSrc).toContain('title="关系演变"');
    expect(pageSrc).toContain('StarMemRecallSummaryView');

    // 远端 /api/vector/* 集合 ID 全部携带 backend.scopeKey 隔离
    expect(engineSrc).toContain('buildStarMemVectorCollectionId(archive.chatKey, backend.scopeKey)');
  });

  it('15) isolates remote /api/vector/* collection IDs by chatKey + backend scope (source/model/url) and keeps Base64 & strict raw presence safe', () => {
    // 1) 向量集合隔离：同一 chatKey 在切换向量模型、渠道或接口地址后必须生成不同的 collectionId，绝不静默混用旧向量
    const chatKey = 'char:linwu.png::2026-12-14@main';
    const legacyId = buildStarMemVectorCollectionId(chatKey);
    const bgeScopeId = buildStarMemVectorCollectionId(chatKey, 'vault:v1:openai:BAAI/bge-m3:https://api.a.com/v1:');
    const qwenScopeId = buildStarMemVectorCollectionId(chatKey, 'vault:v1:openai:Qwen/Qwen3-Embedding-4B:https://api.a.com/v1:');
    const otherUrlScopeId = buildStarMemVectorCollectionId(chatKey, 'vault:v1:openai:BAAI/bge-m3:https://api.b.com/v1:');

    expect(legacyId).toMatch(/^stn_mem_[0-9a-f]{16}$/);
    expect(bgeScopeId).toMatch(/^stn_mem_[0-9a-f]{16}_[0-9a-f]{10}$/);
    expect(bgeScopeId).not.toBe(qwenScopeId);
    expect(bgeScopeId).not.toBe(otherUrlScopeId);
    expect(qwenScopeId).not.toBe(otherUrlScopeId);

    // 2) Base64 编码解码在缺失浏览器全局 btoa / atob 的环境（纯 Node Buffer 或纯 JS 回退）下仍 100% 精确工作
    const g = globalThis as { btoa?: typeof btoa; atob?: typeof atob; Buffer?: unknown };
    const origBtoa = g.btoa;
    const origAtob = g.atob;
    const origBuffer = g.Buffer;
    try {
      g.btoa = undefined;
      g.atob = undefined;
      const sampleVec = Array.from({ length: 128 }, (_, i) => Math.sin(i * 0.17) * 0.6 + Math.cos(i * 0.09) * 0.4);
      const qNode = quantizeFloatVectorToInt8(sampleVec);
      expect(cosineSimilarityWithInt8(sampleVec, qNode)).toBeGreaterThan(0.999);

      // 进一步移除 Buffer 验证纯 JS 兜底分支同样精确一致
      g.Buffer = undefined;
      const qPureJs = quantizeFloatVectorToInt8(sampleVec);
      expect(qPureJs.b64).toBe(qNode.b64);
      const decodedUnit = decodeInt8VectorToUnit(qPureJs);
      expect(decodedUnit).toHaveLength(128);
      expect(decodeBytesBase64(encodeBytesBase64(new Uint8Array([0, 1, 127, 128, 255])))).toEqual(
        new Uint8Array([0, 1, 127, 128, 255]),
      );
    } finally {
      g.btoa = origBtoa;
      g.atob = origAtob;
      g.Buffer = origBuffer;
    }

    // 3) 原文切片无法推断当时在场人物时的防串戏策略：默认 strict 拦截未知在场旁白/他人切片泄露给在场 NPC，permissive 允许放行
    const archive = createEmptyStarMemArchive('char:raw_policy.png::chat', '林雾');
    archive.stage.present = ['林雾', '陆泽'];
    archive.characters['林雾'] = {
      name: '林雾',
      identity: '护士',
      currentMood: '',
      attitudeToUser: '',
      unresolvedMind: '',
      recentAnswered: [],
      relations: {},
      memories: [],
      updatedFloor: 2,
    };
    const unknownRawDocs = [
      {
        docKey: 'raw:3:0',
        hash: 301,
        kind: 'raw' as const,
        owner: '旁白',
        floor: 3,
        text: '[#3 旁白] 未知在场的幕后黑手独自在暗室烧毁账本。',
        presentAtTime: null,
      },
      {
        docKey: 'raw:4:0',
        hash: 302,
        kind: 'raw' as const,
        owner: '林雾',
        floor: 4,
        text: '[#4 林雾] 林雾自己说过的未归档台词。',
        presentAtTime: null,
      },
    ];
    const scene = { userName: '陆泽', mainCharName: '林雾', latestUserInput: '账本去哪了' };
    const strictFiltered = filterStarMemVectorDocsForScene(archive, unknownRawDocs, scene, {
      rawUnknownPresencePolicy: 'strict',
    });
    expect(strictFiltered.map((d) => d.docKey)).toEqual(['raw:4:0']);

    const permissiveFiltered = filterStarMemVectorDocsForScene(archive, unknownRawDocs, scene, {
      rawUnknownPresencePolicy: 'permissive',
    });
    expect(permissiveFiltered.map((d) => d.docKey)).toEqual(['raw:3:0', 'raw:4:0']);

    // 额外校验 runStarMemHybridAlgoRecall 对关系演变查询的直接命中
    archive.characters['林雾']!.relationshipHistory = [
      {
        id: 'rh1',
        from: '林雾',
        to: '陆泽',
        floor: 5,
        startFloor: 4,
        endFloor: 5,
        storyTime: '第1天',
        beforeState: '戒备疏离',
        afterState: '托付病历的信任搭档',
        reason: '雨夜天台守诺',
        evidence: '交出半页旧病历',
        certainty: '客观事实',
      },
    ];
    const relPool = filterStarMemVectorDocsForScene(archive, collectStarMemVectorDocs(archive), {
      userName: '陆泽',
      mainCharName: '林雾',
      latestUserInput: '林雾以前为什么从戒备变成信任搭档？',
    });
    const algoOut = runStarMemHybridAlgoRecall({
      archive,
      docs: relPool,
      currentInput: '林雾以前为什么从戒备变成信任搭档？',
      excludeNames: ['陆泽'],
    });
    expect(algoOut.hits.some((h) => h.docKey === 'rel:林雾:rh1')).toBe(true);
  });

  it('16) supports standalone sub-LLM recall and Vector + Local + LLM tri-engine fusion with false-positive denoising', () => {
    const archive = createEmptyStarMemArchive('char:linwu.png::llm_tri_recall', '林雾');
    archive.lastRecordedFloor = 45;
    archive.frozenThroughFloor = 25;
    archive.stage.present = ['林雾', '陆泽'];
    archive.timeline.push(
      {
        id: 'tl_rain_noise',
        floor: 8,
        time: '第1天 18:00',
        location: '便利店',
        present: ['林雾', '陆泽'],
        summary: '暴雨天两人在便利店买关东煮躲雨闲聊天气',
        cause: '',
        effect: '',
      },
      {
        id: 'tl_key_pact',
        floor: 16,
        time: '第2天 23:10',
        location: '旧档案室走廊',
        present: ['林雾', '陆泽'],
        summary: '林雾将刻有梅花暗纹的铜钥匙交给陆泽，约定只在钟声敲响三次时打开三楼铁柜',
        cause: '调查失踪案',
        effect: '立下开启铁柜的暗号约定',
      },
    );
    archive.characters['周叙'] = {
      name: '周叙',
      identity: '调查员',
      currentMood: '',
      attitudeToUser: '',
      unresolvedMind: '',
      recentAnswered: [],
      relations: {},
      memories: [
        {
          id: 'mem_secret_zhou',
          floor: 20,
          summary: '私下藏匿账本底片',
          detail: '周叙独自在暗房把底片封进铅盒，林雾与陆泽均不在场且毫不知情',
        },
      ],
      updatedFloor: 20,
    };

    // 1) 防开天眼过滤：不在场角色（周叙）的私密记忆绝不会进入喂给副模型 LLM 的候选目录
    const allDocs = collectStarMemVectorDocs(archive);
    const latestUser = '听到走廊尽头钟声敲了第三下，我摸向口袋里那枚带花纹的冷硬金属。';
    const eligible = filterStarMemVectorDocsForScene(archive, allDocs, {
      userName: '陆泽',
      mainCharName: '林雾',
      latestUserInput: latestUser,
    });
    expect(eligible.some((d) => d.docKey.includes('mem_secret_zhou'))).toBe(false);

    // 2) 向量 + 本地 + LLM 混用建池：假设向量接口对“暴雨闲聊”（tl:tl_rain_noise）也给了 0.49 的假阳性分，对铜钥匙约定给了 0.61
    const mockVectorScores = new Map<string, number>([
      ['tl:tl_rain_noise', 0.49],
      ['tl:tl_key_pact', 0.61],
    ]);
    const mockAlgoScores = new Map<string, number>([['tl:tl_key_pact', 0.44]]);
    const catalog = buildStarMemLlmRecallCatalog({
      eligibleDocs: eligible,
      algoScores: mockAlgoScores,
      vectorScores: mockVectorScores,
      limit: 24,
    });
    expect(catalog.lines.length).toBe(2);
    expect(catalog.lines[0]).toContain('#8');
    expect(catalog.lines[1]).toContain('#16');

    const msgs = buildStarMemLlmRecallMessages({
      catalogLines: catalog.lines,
      segments: ['走廊外又开始下起雨。', '林雾抬头看向挂钟。', latestUser],
      stageHint: { location: '三楼走廊', present: ['林雾', '陆泽'] },
      topK: 4,
    });
    expect(msgs[1].content).toContain('[M2] #16');

    // 3) 推理副模型带 <think> 思考块返回 <pick>M2</pick>，准确挑中 #16 铜钥匙约定并剔除 #8 便利店躲雨假阳性
    const parsed = parseStarMemLlmRecallResponse(
      '<think>M1只是普通躲雨，M2的三声钟声与梅花铜钥匙直接对应玩家摸口袋的潜台词。</think>\n<pick>M2</pick>',
      catalog.idToDocKey,
      4,
    );
    expect(parsed).toEqual({
      pickedDocKeys: ['tl:tl_key_pact'],
      explicitNone: false,
      parsedValid: true,
    });

    // 4) 三擎融合评分：M2 获得高置信共振加分（> 0.85），而落选的假阳性 M1（原分 0.49）被自动压到门槛 0.42 以下（0.2842）不注入！
    const triFused = fuseStarMemMultiEngineScores({
      baseScores: mockVectorScores,
      catalogDocKeys: catalog.catalogKeySet,
      llmPickedDocKeys: parsed.pickedDocKeys,
      llmExplicitNone: parsed.explicitNone,
      minScore: 0.42,
    });
    expect(triFused.llmRankByDocKey.get('tl:tl_key_pact')).toBe(1);
    expect(triFused.scores.get('tl:tl_key_pact')!).toBeGreaterThan(0.85);
    expect(triFused.scores.get('tl:tl_rain_noise')!).toBeLessThan(0.42);

    // 注入结果校验：只有 #16 真正进入发给主模型的提示词，#8 假阳性被干净挡在门外
    const cfg = createDefaultStarMemConfig();
    cfg.enabled = true;
    cfg.llmRecallEnabled = true;
    cfg.vectorEnabled = true;
    cfg.vectorMinScore = 0.42;
    const built = buildStarMemInjectionPrompts(archive, {
      config: cfg,
      userName: '陆泽',
      mainCharName: '林雾',
      latestUserInput: latestUser,
      latestChatFloor: 46,
      semanticDocs: allDocs,
      semanticScores: triFused.scores,
      semanticComplete: true,
    });
    expect(built.semanticInjectedKeys).toContain('tl:tl_key_pact');
    expect(built.semanticInjectedKeys).not.toContain('tl:tl_rain_noise');

    // 5) 当副模型明确返回 <pick>NONE</pick> 时，正确识别 explicitNone 并压低目录内低相关噪音
    const noneParsed = parseStarMemLlmRecallResponse('<pick>NONE</pick>', catalog.idToDocKey, 4);
    expect(noneParsed).toEqual({ pickedDocKeys: [], explicitNone: true, parsedValid: true });
    const noneFused = fuseStarMemMultiEngineScores({
      baseScores: new Map([['tl:tl_rain_noise', 0.46]]),
      catalogDocKeys: catalog.catalogKeySet,
      llmPickedDocKeys: [],
      llmExplicitNone: true,
      minScore: 0.42,
    });
    expect(noneFused.scores.get('tl:tl_rain_noise')!).toBeLessThan(0.42);
  });

  it('17) reports live visible floor window, summarizes injected sections, and manages preset injection points without touching user entries', () => {
    // 1) 真实复现 #0~#241（242 楼）+ keepVisibleFloors=20 + floorInterval=10 + lastRecordedFloor=230：
    //    步进隐藏 #0~#219（220 楼），对 AI 可见 #220~#241（共 22 楼）
    const msgs = Array.from({ length: 242 }, (_, idx) => ({
      is_system: idx <= 219,
      stn_mem_hidden: idx <= 219,
      isOmittedSystem: false,
    }));
    const vis = describeStarMemVisibleFloorWindow({
      messages: msgs,
      autoHideEnabled: true,
      lastRecordedFloor: 230,
      keepVisibleFloors: 20,
      floorInterval: 10,
    });
    expect(vis.cutoffFloor).toBe(219);
    expect(vis.starMemHiddenCount).toBe(220);
    expect(vis.firstVisibleFloor).toBe(220);
    expect(vis.lastVisibleFloor).toBe(241);
    expect(vis.visibleCount).toBe(22);
    expect(vis.headline).toContain('#0~#219（220 楼）');
    expect(vis.headline).toContain('#220~#241（共 22 楼）');
    expect(vis.note).toContain('20~30 楼');

    // 2) 结构化注入板块清单与实际拼装提示词严格一致
    const archive = createEmptyStarMemArchive('char:linwu.png::inj_overview', '林雾');
    archive.lastRecordedFloor = 30;
    archive.frozenThroughFloor = 10;
    archive.stage.location = '档案室';
    archive.stage.present = ['林雾', '陆泽'];
    archive.knowing.push({
      id: 'k1',
      holder: '林雾、陆泽',
      fact: '三楼铁柜钥匙由陆泽保管',
      source: '#16 楼约定',
      certainty: '确知',
      floor: 16,
    });
    archive.characters['林雾'] = {
      name: '林雾',
      identity: '搭档',
      currentMood: '沉静',
      attitudeToUser: '信赖',
      unresolvedMind: '',
      recentAnswered: [],
      relations: {},
      memories: [{ id: 'm1', floor: 16, summary: '交出铜钥匙', detail: '约定三声钟响开柜' }],
      updatedFloor: 16,
    };
    archive.timeline.push(
      { id: 't_early', floor: 6, time: '第1天', location: '天台', present: ['林雾'], summary: '初次会面', cause: '', effect: '' },
      { id: 't_recent', floor: 28, time: '第3天', location: '档案室', present: ['林雾', '陆泽'], summary: '核对旧卷宗', cause: '', effect: '' },
    );
    archive.threads.push({
      id: 'th1',
      title: '开启三楼铁柜',
      status: 'active',
      progress: '等待钟声信号',
      startedFloor: 16,
      updatedFloor: 28,
    });
    rebuildStarMemFrozenBlock(archive);

    const cfg = createDefaultStarMemConfig();
    cfg.enabled = true;
    const built = buildStarMemInjectionPrompts(archive, {
      config: cfg,
      userName: '陆泽',
      mainCharName: '林雾',
      latestUserInput: '我们看看卷宗吧',
      latestChatFloor: 30,
    });
    const chips = summarizeStarMemInjectedSections(built.staticPrompt, built.dynamicPrompt);
    expect(chips.map((c) => c.id)).toEqual(
      expect.arrayContaining(['static-archive', 'stage', 'knowing', 'characters', 'timeline', 'threads']),
    );

    // 3) 预设注入点一键写入（双点保缓存 -> 拖拽保留 -> 切换单条目 -> 移除且保留玩家自定义条目）
    const mockPreset: Record<string, unknown> = {
      prompts: [
        { identifier: 'main', name: 'Main Prompt', role: 'system', content: 'Write story.', system_prompt: true, marker: false },
        { identifier: 'content_open', name: '3', role: 'assistant', content: '<content>', system_prompt: false, marker: false },
        { identifier: 'chatHistory', name: 'Chat History', marker: true },
        { identifier: 'content_close', name: '4', role: 'assistant', content: '</content>', system_prompt: false, marker: false },
      ],
      prompt_order: [
        {
          character_id: 100001,
          order: [
            { identifier: 'main', enabled: true },
            { identifier: 'content_open', enabled: true },
            { identifier: 'chatHistory', enabled: true },
            { identifier: 'content_close', enabled: true },
          ],
        },
      ],
    };

    upsertStarMemPresetEntries(mockPreset, 'split', { role: 'user', dynamicDepth: 3 });
    const splitInsp = inspectPresetStarMemEntries(mockPreset);
    expect(splitInsp.managedLayout).toBe('split');
    expect(splitInsp.coversStatic).toBe(true);
    expect(splitInsp.coversDynamic).toBe(true);
    expect(splitInsp.enabledEntries.map((e) => e.identifier)).toEqual([
      STARMEM_PRESET_ID_STATIC,
      STARMEM_PRESET_ID_DYNAMIC,
    ]);
    expect(splitInsp.enabledEntries[0]!.positionLabel).toContain('聊天记录上方');
    expect(splitInsp.enabledEntries[1]!.positionLabel).toContain('@Depth 3');

    // 模拟玩家把静态归档条目拖到了第一位（main 前面），再次同步深度/角色时不得打乱玩家拖好的顺序
    const orderArr = (mockPreset.prompt_order as Array<{ order: Array<{ identifier: string; enabled: boolean }> }>)[0]!.order;
    const staticIdx = orderArr.findIndex((o) => o.identifier === STARMEM_PRESET_ID_STATIC);
    const [moved] = orderArr.splice(staticIdx, 1);
    orderArr.unshift(moved!);
    upsertStarMemPresetEntries(mockPreset, 'split', { role: 'system', dynamicDepth: 1 });
    expect(orderArr[0]!.identifier).toBe(STARMEM_PRESET_ID_STATIC);
    expect(inspectPresetStarMemEntries(mockPreset).enabledEntries.find((e) => e.identifier === STARMEM_PRESET_ID_DYNAMIC)?.injectionDepth).toBe(1);

    // 切换为单条目合并注入点时，自动清理旧的双点受管条目
    upsertStarMemPresetEntries(mockPreset, 'combined', { role: 'user', dynamicDepth: 2 });
    const combInsp = inspectPresetStarMemEntries(mockPreset);
    expect(combInsp.managedLayout).toBe('combined');
    expect(combInsp.entries.map((e) => e.identifier)).toEqual([STARMEM_PRESET_ID_COMBINED]);

    // 若玩家预设里还有自己手写的自定义宏条目（如 user 星忆 {{starmem}}），移除受管注入点时绝不误删玩家条目，且依然自动识别避让
    (mockPreset.prompts as Array<Record<string, unknown>>).push({
      identifier: 'user_custom_mem',
      name: '星忆自定义',
      role: 'user',
      content: '{{starmem}}',
      system_prompt: false,
      marker: false,
    });
    orderArr.splice(1, 0, { identifier: 'user_custom_mem', enabled: true });

    const removed = removeStarMemPresetEntries(mockPreset);
    expect(removed).toBeGreaterThan(0);
    const afterRemove = inspectPresetStarMemEntries(mockPreset);
    expect(afterRemove.hasManagedEntries).toBe(false);
    expect(afterRemove.managedLayout).toBe('custom');
    expect(afterRemove.coversStatic).toBe(true);
    expect(afterRemove.coversDynamic).toBe(true);
    expect(afterRemove.enabledEntries[0]!.identifier).toBe('user_custom_mem');
  });

  it('18) splits archive-seam state snapshot from live @Depth 1 recall with 100% prefix-cache byte invariance across turns', () => {
    // 1) 解锁深度范围 0..9999，默认启用 auto-seam 四层交界分置
    expect(normalizeStarMemConfig({ dynamicDepth: 999 }).dynamicDepth).toBe(999);
    expect(createDefaultStarMemConfig().dynamicSplitMode).toBe('auto-seam');

    // 2) 模拟 #0~#219 已隐藏、#220~#230 已归档且可见（lastRecordedFloor = 230），随后连续推进 #231、#233、#235：
    // 验证归档交界深度自动按 1 -> 3 -> 5 递增，经过酒馆 populationInjectionPrompts 反转插入逻辑后始终死死钉在 #230 与 #231 之间！
    const simulateStInChatSplice = (
      visibleFloorNums: number[],
      injections: Array<{ depth: number; tag: string }>,
    ): string[] => {
      const reversed = visibleFloorNums.map((fl) => `#${fl}`).reverse();
      let totalInserted = 0;
      const maxD = Math.max(0, ...injections.map((x) => x.depth));
      for (let i = 0; i <= maxD; i++) {
        const atDepth = injections.filter((x) => x.depth === i).map((x) => x.tag);
        if (atDepth.length > 0) {
          reversed.splice(i + totalInserted, 0, ...atDepth);
          totalInserted += atDepth.length;
        }
      }
      return reversed.reverse();
    };

    const buildMsgs = (maxFloor: number, hiddenThrough: number) =>
      Array.from({ length: maxFloor + 1 }, (_, fl) => ({ is_system: fl <= hiddenThrough }));

    const seam231 = computeStarMemArchiveSeamDepth({ messages: buildMsgs(231, 219), lastRecordedFloor: 230 });
    expect(seam231.effectiveExtensionDepth).toBe(1);
    expect(seam231.seamAfterFloor).toBe(230);
    expect(seam231.seamBeforeFloor).toBe(231);

    const seam233 = computeStarMemArchiveSeamDepth({ messages: buildMsgs(233, 219), lastRecordedFloor: 230 });
    expect(seam233.effectiveExtensionDepth).toBe(3);
    expect(seam233.seamAfterFloor).toBe(230);
    expect(seam233.seamBeforeFloor).toBe(231);

    const seam235 = computeStarMemArchiveSeamDepth({ messages: buildMsgs(235, 219), lastRecordedFloor: 230 });
    expect(seam235.effectiveExtensionDepth).toBe(5);

    const splicedOrder235 = simulateStInChatSplice(
      [229, 230, 231, 232, 233, 234, 235],
      [
        { depth: 0, tag: '[CLOCK]' },
        { depth: 1, tag: '[RECALL]' },
        { depth: seam235.effectiveExtensionDepth, tag: '[STATE]' },
      ],
    );
    expect(splicedOrder235).toEqual(['#229', '#230', '[STATE]', '#231', '#232', '#233', '#234', '[RECALL]', '#235', '[CLOCK]']);

    // 当已归档楼层（<= #230）全部被隐藏、仅 #231~#236 可见时，交界深度自动等于可见总数 6，精准落在可见聊天最顶部（#231 之前）
    const seamAllHidden = computeStarMemArchiveSeamDepth({ messages: buildMsgs(236, 230), lastRecordedFloor: 230 });
    expect(seamAllHidden.effectiveExtensionDepth).toBe(6);
    expect(seamAllHidden.seamAfterFloor).toBeNull();
    expect(seamAllHidden.seamBeforeFloor).toBe(231);
    expect(
      simulateStInChatSplice([231, 232, 233, 234, 235, 236], [
        { depth: 0, tag: '[CLOCK]' },
        { depth: 1, tag: '[RECALL]' },
        { depth: seamAllHidden.effectiveExtensionDepth, tag: '[STATE]' },
      ])[0],
    ).toBe('[STATE]');

    // 3) 验证 statePrompt 在连续多轮（普通闲聊 -> 提及离场角色 + 触发早期语义召回 -> 推进新楼层）之间 100% 字节级恒定！
    const archive = createEmptyStarMemArchive('char:linwu.png::seam_cache', '林雾');
    archive.lastRecordedFloor = 230;
    archive.stage.date = '2026-10-18';
    archive.stage.time = '20:30';
    archive.stage.location = '云端大厦三十七楼独立书店';
    archive.stage.present = ['林雾', '陆泽'];
    archive.stage.situation = '两人刚挑完旧书准备离开书店';
    archive.knowing.push(
      { id: 'k_in', holder: '林雾', fact: '书店夹层藏着医院旧钥匙', source: '亲眼看见', certainty: '确知', floor: 180 },
      { id: 'k_off', holder: '周临川', fact: '南庐小馆二楼包厢留有密信', source: '暗线传话', certainty: '确知', floor: 90 },
    );
    archive.characters['林雾'] = {
      name: '林雾',
      identity: '外科医生',
      currentMood: '放松',
      attitudeToUser: '默契信赖',
      unresolvedMind: '留意周临川的口信',
      recentAnswered: [],
      relations: { 陆泽: '生死搭档' },
      memories: [
        { id: 'm_early', floor: 16, summary: '急诊初遇怀表', detail: '雨夜急诊室初遇时替陆泽收好了碎裂的银怀表。' },
        { id: 'm_rec1', floor: 218, summary: '借阅目录', detail: '在书店柜台核对了绝版解剖图谱借阅目录。' },
        { id: 'm_rec2', floor: 226, summary: '窗边避雨', detail: '在书店落地窗边替陆泽拂去肩头雨水。' },
      ],
      updatedFloor: 228,
    };
    archive.characters['周临川'] = {
      name: '周临川',
      aliases: ['周叔'],
      identity: '老档案室主任',
      currentMood: '谨慎',
      attitudeToUser: '暗中照拂',
      unresolvedMind: '',
      recentAnswered: [],
      relations: { 林雾: '师门前辈' },
      memories: [
        { id: 'm_zhou', floor: 88, summary: '南庐小馆留信', detail: '曾叮嘱若遇急事可去南庐小馆二楼取牛皮纸袋。' },
      ],
      updatedFloor: 120,
    };
    archive.timeline.push({
      id: 'tl_225',
      floor: 225,
      time: '20:15',
      location: '独立书店',
      present: ['林雾', '陆泽'],
      summary: '两人在独立书店挑完图谱准备去吃晚饭',
      cause: '雨势渐小',
      effect: '决定下楼觅食',
    });
    archive.threads.push({
      id: 'th_watch',
      title: '银怀表表盖暗纹',
      status: 'active',
      progress: '尚待比对旧档编号',
      startedFloor: 16,
      updatedFloor: 210,
    });

    const cfg = createDefaultStarMemConfig();
    cfg.maxMemoriesPerChar = 2; // 基准快照只带最近 2 条（#218、#226），#16 早期银怀表留待按需唤醒

    // 第 #231 楼：普通日常动作，无早期往事命中 -> recallPrompt 必须为 0 Token 空串
    const turn231 = buildStarMemInjectionPrompts(archive, {
      config: cfg,
      userName: '陆泽',
      mainCharName: '林雾',
      latestUserInput: '我们坐电梯下楼去南庐小馆吃饭吧。',
      latestChatFloor: 231,
    });
    expect(turn231.statePrompt).toContain('<星忆·归档状态快照>');
    expect(turn231.statePrompt).toContain('独立书店');
    expect(turn231.statePrompt).toContain('- 周临川：老档案室主任');
    expect(turn231.recallPrompt).toBe('');
    expect(turn231.recallTokens).toBe(0);

    // 第 #233 楼：玩家提及不在场的「周叔（周临川）」并追问早期「银怀表」+ 外部向量高分命中 -> recallPrompt 唤醒离场人物、增量知情与早期往事
    const docs = collectStarMemVectorDocs(archive);
    const turn233 = buildStarMemInjectionPrompts(archive, {
      config: cfg,
      userName: '陆泽',
      mainCharName: '林雾',
      latestUserInput: '周叔以前提过的包厢在哪？还有雨夜急诊室那块银怀表你带了吗？',
      latestChatFloor: 233,
      semanticDocs: docs,
      semanticScores: new Map([['mem:林雾:m_early', 0.94]]),
      semanticComplete: true,
    });
    // 核心断言：statePrompt 与 #231 楼逐字节 100% 完全一致（零前缀缓存失效）！
    expect(turn233.statePrompt).toBe(turn231.statePrompt);
    expect(turn233.recallPrompt).toContain('<星忆·本轮往事召回>');
    expect(turn233.recallPrompt).toContain('<提及的离场人物参考>');
    expect(turn233.recallPrompt).toContain('[周临川（当前不在场）]');
    expect(turn233.recallPrompt).toContain('<信息知情边界·本轮补充>');
    expect(turn233.recallPrompt).toContain('南庐小馆二楼包厢留有密信');
    expect(turn233.recallPrompt).toContain('碎裂的银怀表');
    // 已在 statePrompt 中的在场知情 k_in 绝不在 recallPrompt 中重复出现
    expect(turn233.recallPrompt).not.toContain('书店夹层藏着医院旧钥匙');

    // 第 #237 楼：继续普通吃饭对话 -> statePrompt 依然逐字节 100% 不变，recallPrompt 重新回归 0 Token
    const turn237 = buildStarMemInjectionPrompts(archive, {
      config: cfg,
      userName: '陆泽',
      mainCharName: '林雾',
      latestUserInput: '我给她夹了一块排骨。',
      latestChatFloor: 237,
    });
    expect(turn237.statePrompt).toBe(turn231.statePrompt);
    expect(turn237.recallPrompt).toBe('');

    // 4) 三点交界预设注入布局（seam）与动态深度原地同步
    const mockPreset: Record<string, unknown> = {
      prompts: [{ identifier: 'chatHistory', name: 'Chat History', marker: true }],
      prompt_order: [{ character_id: 100001, order: [{ identifier: 'chatHistory', enabled: true }] }],
    };
    upsertStarMemPresetEntries(mockPreset, 'seam', { role: 'system', dynamicDepth: 1, seamDepth: 3 });
    const seamInsp = inspectPresetStarMemEntries(mockPreset);
    expect(seamInsp.managedLayout).toBe('seam');
    expect(seamInsp.coversStatic).toBe(true);
    expect(seamInsp.coversState).toBe(true);
    expect(seamInsp.coversRecall).toBe(true);
    expect(seamInsp.coversDynamic).toBe(true);
    expect(seamInsp.enabledEntries.map((e) => e.identifier)).toEqual([
      STARMEM_PRESET_ID_STATIC,
      STARMEM_PRESET_ID_STATE,
      STARMEM_PRESET_ID_RECALL,
    ]);
    expect(syncManagedPresetSeamDepth(mockPreset, 7)).toBe(true);
    expect(
      inspectPresetStarMemEntries(mockPreset).enabledEntries.find((e) => e.identifier === STARMEM_PRESET_ID_STATE)
        ?.injectionDepth,
    ).toBe(7);
  });
});

describe('星忆提示词方案', () => {
  it('保留六类方案，过滤未知用途，不覆盖默认的防开天眼策略', async () => {
    const { memoryInstructionKeys, normalizeStarMemConfig } = await import('./starmem');
    const cfg = normalizeStarMemConfig({
      instructionPresets: memoryInstructionKeys.map(key => ({ key, name: ' 故事 ', text: ' 记下约定 ' })),
      queryInstruction: ' 补充人名 ',
      dreamInstruction: '保留日期',
      recallInstruction: '优先约定',
    });
    expect(cfg.instructionPresets).toHaveLength(6);
    expect(cfg.instructionPresets[0]).toMatchObject({name:'故事',text:'记下约定'});
    expect(cfg.queryInstruction).toBe('补充人名');
    expect(cfg.rawUnknownPresencePolicy).toBe('strict');
    expect(normalizeStarMemConfig(cfg)).toEqual(cfg);
    expect(normalizeStarMemConfig({ instructionPresets: JSON.parse('[{"key":"other","name":"a","text":"b"}]') }).instructionPresets).toEqual([]);
  });
});

describe('星忆工作台入口回归', () => {
  it('手动睡眠整理仅有一个执行入口，档案管理与记忆设置都先显示设置', async () => {
    const mod = 'node:fs';
    const fs = (await import(/* @vite-ignore */ mod)) as { readFileSync:(p:URL,enc:string)=>string };
    const source = fs.readFileSync(new URL('../ui/pages/StarMemoryPage.tsx', import.meta.url), 'utf8');
    const panel = source.slice(source.indexOf('function DreamSettings('),source.indexOf('function MemFold('));
    expect(source.match(/runStarMemDreamConsolidation\s*\(/g)).toHaveLength(1);
    expect(panel).toContain('if (!confirming || !ready');
    expect(panel).toContain('runStarMemDreamConsolidation({ manual: true })');
    expect(panel).toContain('onClick={start}>确认整理');
    expect(panel).toContain('setConfirming(false)}>取消');
    for (const field of ['autoDream','dreamIdleMinutes','dreamFloorInterval']) {
      expect(panel).toContain('cfg.'+field);
    }
    expect(source).toContain("onClick: () => setPanel('dream')");
    expect(source).toContain("openDream={()=>setPanel('dream')}");
  });
});

describe('星忆完整模板与旧版叮嘱', () => {
  it('编辑完整模板后可往返保存，旧版提取叮嘱仍只进入正文', async () => {
    const { normalizeStarMemConfig, activeMemoryTemplate, defaultMemoryTemplate, memoryRequestPrompt } = await import('./starmem');
    const old = normalizeStarMemConfig({customScribePrompt:'记下地点'});
    expect(activeMemoryTemplate(old,'customScribePrompt')).toBe(defaultMemoryTemplate('customScribePrompt'));
    expect(memoryRequestPrompt(old,'总结','内置')).toBe('内置');
    const text = '完整模板'.repeat(2000);
    const cfg = normalizeStarMemConfig(JSON.parse(JSON.stringify(normalizeStarMemConfig({
      ...old, systemTemplates:{customScribePrompt:text},
      instructionPresets:[{key:'customScribePrompt',name:'方案',text,full:true}],
    }))));
    expect(cfg.customScribePrompt).toBe('记下地点');
    expect(activeMemoryTemplate(cfg,'customScribePrompt')).toBe(text);
    expect(cfg.instructionPresets[0]).toEqual({key:'customScribePrompt',name:'方案',text,full:true});
    expect(memoryRequestPrompt(cfg,'总结','内置')).toBe(text);
  });
  it('各任务独立选择模板，召回条数随配置替换，附加要求只追加一次', async () => {
    const { normalizeStarMemConfig, memoryRequestPrompt, activeMemoryTemplate, memoryInstructionKeys } = await import('./starmem');
    const cfg = normalizeStarMemConfig({vectorRecallTopK:4,recallInstruction:'留意约定',
      systemTemplates:{queryInstruction:'词',dreamInstruction:'合并',recallInstruction:'最多 {{topK}} 条'},
    });
    for (const key of memoryInstructionKeys) expect(activeMemoryTemplate(cfg,key).trim()).not.toBe('');
    const prompt = memoryRequestPrompt(cfg,'LLM 召回','内置');
    expect(prompt).toContain('最多 4 条');
    expect(prompt.split('留意约定')).toHaveLength(2);
    expect(memoryRequestPrompt(cfg,'扩展检索词','内置')).toBe('词');
    expect(memoryRequestPrompt(cfg,'睡眠整理','内置')).toBe('合并');
  });
});
