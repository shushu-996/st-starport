import { describe, expect, it } from 'vitest';
import {
  applyStarMemScribeOutput,
  buildStarMemInjectionPrompts,
  buildStarMemLlmRecallCatalog,
  buildStarMemLlmRecallMessages,
  buildStarMemScribeMessages,
  CLASSIC_PRUNED_USER_PLACEHOLDER,
  cleanFloorProseForScribe,
  collectStarMemVectorDocs,
  createDefaultStarMemConfig,
  createEmptyStarMemArchive,
  normalizeStarMemArchive,
  normalizeStarMemConfig,
  pruneChatMessagesForClassicSummary,
  runStarMemHybridAlgoRecall,
  type StarMemArchive,
  type StarMemVectorDoc,
} from './starmem';

const FILLER_EVENTS = [
  '林舟在旧书店替老板整理受潮的诗集',
  '两人在车站便利店分吃一份关东煮',
  '暴雨导致地铁停运，众人在站厅等到深夜',
  '林舟修好了阁楼漏水的天窗',
  '社区举办跳蚤市场，摊位卖出三只旧台灯',
  '房东上门收取下季度租金并检查热水器',
  '林舟在夜班后去天台晾晒床单',
  '楼下面馆换了新招牌，老板娘送了两碗汤',
  '林舟把弄丢的钥匙在洗衣机里找到',
  '两人一起去河边看了一场烟火大会',
  '林舟为同事代班，连续工作了十四个小时',
  '旧同学寄来婚礼请柬，林舟犹豫是否出席',
  '小区停电，林舟点起蜡烛读完一本侦探小说',
  '林舟在花市买了一盆茉莉放在窗台',
  '两人讨论下个月去海边旅行的预算',
  '林舟在医院复诊，医生叮嘱少喝咖啡',
  '快递员送错包裹，林舟跑了两条街归还',
  '林舟学着做红烧肉，第一次烧糊了锅',
  '公司年会抽奖，林舟抽中一台空气炸锅',
  '林舟在雨里帮陌生老人撑伞送到公交站',
];

function buildArchive(fillerCount: number): StarMemArchive {
  const archive = createEmptyStarMemArchive('char:linzhou::recall-fix', '林舟');
  archive.lastRecordedFloor = 520;
  archive.stage.present = ['林舟'];
  archive.characters['林舟'] = {
    name: '林舟',
    identity: '急诊科护士',
    currentMood: '',
    attitudeToUser: '',
    unresolvedMind: '',
    recentAnswered: [],
    relations: {},
    memories: [
      {
        id: 'm_dog',
        floor: 20,
        summary: '儿时心愿',
        // 与 GPT 用例一致：档案里只写「喜欢狗」，和玩家后来的「养一只狗」没有任何双字重合
        detail: '林舟说过，他从小就很喜欢狗。',
      },
    ],
    updatedFloor: 20,
  };
  for (let i = 0; i < fillerCount; i++) {
    const base = FILLER_EVENTS[i % FILLER_EVENTS.length]!;
    archive.timeline.push({
      id: `tl_f${i}`,
      floor: 30 + i * 9,
      time: '',
      location: '',
      present: ['林舟'],
      summary: `${base}（第${i + 1}回）`,
      cause: '',
      effect: '',
    });
  }
  return archive;
}

function recalls(archive: StarMemArchive, input: string, docKey = 'mem:林舟:m_dog'): boolean {
  const res = runStarMemHybridAlgoRecall({
    archive,
    docs: collectStarMemVectorDocs(archive),
    currentInput: input,
    excludeNames: ['阿宁'],
    topK: 6,
    minScore: 0.42,
  });
  return (res.scores.get(docKey) ?? 0) >= 0.42;
}

describe('星忆召回第一批修复（只搜档案、状态栏剥离、预算解锁、长文不截断、古法隐藏旧输入、伏笔入池）', () => {
  it('召回清洗会剥掉状态栏、状态折叠框、无语言代码块与末尾键值面板，总结清洗保持原样', () => {
    const raw = [
      '林舟把热好的牛奶推到桌边，没有说话。',
      '<status>好感度：62\n心情：平静</status>',
      '<details class="hud"><summary>角色状态面板</summary><div>好感：62</div></details>',
      '<details><summary>一封旧信</summary><div>信里写着：等春天到了就回来。</div></details>',
      '```\n好感：62\n服装：灰色毛衣\n```',
      '好感度：62',
      '服装：灰色毛衣',
      '心声：今晚有点累',
    ].join('\n');

    const forRecall = cleanFloorProseForScribe(raw, { stripHtmlShell: true, stripStatusPanels: true });
    expect(forRecall).toContain('林舟把热好的牛奶推到桌边');
    expect(forRecall).toContain('等春天到了就回来');
    expect(forRecall).not.toContain('好感');
    expect(forRecall).not.toContain('灰色毛衣');
    expect(forRecall).not.toContain('心声');

    const forScribe = cleanFloorProseForScribe(raw, { stripHtmlShell: true });
    expect(forScribe).toContain('灰色毛衣');
  });

  it('台词里带冒号的结尾不会被当成键值面板误删', () => {
    const raw = '林舟抬头：“你回来了。”\n阿宁：“嗯，路上堵车。”\n林舟：“饭在锅里。”';
    const cleaned = cleanFloorProseForScribe(raw, { stripHtmlShell: true, stripStatusPanels: true });
    expect(cleaned).toContain('饭在锅里');
  });

  it('关系概念槽不再收录「好感」，状态栏数值词不会触发关系情感联想', () => {
    const archive = buildArchive(30);
    const res = runStarMemHybridAlgoRecall({
      archive,
      docs: collectStarMemVectorDocs(archive),
      currentInput: '好感度又涨了',
      topK: 6,
      minScore: 0.42,
    });
    expect(res.matchedConcepts).not.toContain('关系情感');
  });

  it('动态预算默认不限，旧版默认 1500 自动解锁，玩家手动填写的其他数值保持不变', () => {
    expect(createDefaultStarMemConfig().maxDynamicTokens).toBe(0);
    expect(normalizeStarMemConfig({ maxDynamicTokens: 1500 }).maxDynamicTokens).toBe(0);
    expect(normalizeStarMemConfig({ maxDynamicTokens: 3000 }).maxDynamicTokens).toBe(3000);
    // 迁移后玩家再主动填 1500，不会被改回不限
    expect(normalizeStarMemConfig({ maxDynamicTokens: 1500, dynamicBudgetV2: true }).maxDynamicTokens).toBe(1500);
    expect(normalizeStarMemConfig({}).maxDynamicTokens).toBe(0);
    expect(createDefaultStarMemConfig().vectorIndexRawText).toBe(false);
  });

  it('副模型总结读取长楼层时不再截断中段', () => {
    const archive = createEmptyStarMemArchive('char:long::c1', '林舟');
    const longText = '林舟在急诊室里忙了整夜。'.repeat(700) + '结尾处林舟终于答应周末一起去看海。';
    const floors = Array.from({ length: 10 }, (_, i) => ({
      floor: i + 1,
      isUser: i % 2 === 0,
      name: i % 2 === 0 ? '阿宁' : '林舟',
      text: i === 9 ? longText : `第${i + 1}楼的普通对话`,
    }));
    const msgs = buildStarMemScribeMessages({
      floor: 10,
      startFloor: 1,
      userName: '阿宁',
      charName: '林舟',
      batchFloors: floors,
      archive,
      slice: { id: 'full', instruction: '全量记录', allow: [], deny: [] } as never,
    });
    const user = msgs[1]!.content;
    expect(user).not.toContain('中段省略');
    expect(user).toContain('结尾处林舟终于答应周末一起去看海');
    expect(user.length).toBeGreaterThan(longText.length);
  });

  it('古法模式压成摘要的旧楼，前面配对的旧玩家输入换成占位文字，消息条数与交替结构不变', () => {
    const chat = [
      { is_user: false, mes: '开场白（无摘要）' },
      { is_user: true, mes: '阿宁推门进来，把伞立在门边，问林舟今晚吃什么。'.repeat(3) },
      { is_user: false, mes: '很长的旧正文'.repeat(80) + '\n<summary>阿宁回家，两人商量晚饭。</summary>' },
      { is_user: true, mes: '最近一轮玩家输入' },
      { is_user: false, mes: '最近一轮正文\n<summary>最近摘要</summary>' },
    ];
    const res = pruneChatMessagesForClassicSummary(chat, { keepFullFloors: 2 });
    expect(res.messages).toHaveLength(5);
    expect(res.messages[1]!.mes).toBe(CLASSIC_PRUNED_USER_PLACEHOLDER);
    expect(res.messages[1]!.is_user).toBe(true);
    expect(res.messages[3]!.mes).toBe('最近一轮玩家输入');
    expect(res.messages[0]!.mes).toBe('开场白（无摘要）');
    // 原数组不被修改
    expect(chat[1]!.mes).toContain('阿宁推门进来');
  });

  it('没压成摘要的旧楼（无 summary），它前面的玩家输入原样保留', () => {
    const chat = [
      { is_user: true, mes: '第一轮玩家输入，内容足够长足够长足够长' },
      { is_user: false, mes: '旧正文但没有摘要标签' },
      { is_user: true, mes: '最近输入' },
      { is_user: false, mes: '最近正文' },
    ];
    const res = pruneChatMessagesForClassicSummary(chat, { keepFullFloors: 2 });
    expect(res.messages[0]!.mes).toContain('第一轮玩家输入');
  });

  it('伏笔进入检索池；常驻快照已展示的伏笔不会在往事召回里重复出现', () => {
    const archive = buildArchive(10);
    archive.threads.push(
      { id: 't_dog', title: '安家后养狗', status: 'active', progress: '林舟答应等两人安定下来就一起养一只狗', startedFloor: 40, updatedFloor: 40 },
      { id: 't_old', title: '还清旧债', status: 'resolved', progress: '林舟已把欠房东的钱全部还清', startedFloor: 60, updatedFloor: 300 },
    );
    const docs = collectStarMemVectorDocs(archive);
    const dogDoc = docs.find((d) => d.docKey === 'th:t_dog');
    expect(dogDoc?.kind).toBe('thread');
    expect(dogDoc?.text).toContain('进行中');
    expect(docs.find((d) => d.docKey === 'th:t_old')?.text).toContain('已完结');

    const injected = buildStarMemInjectionPrompts(archive, {
      config: { ...createDefaultStarMemConfig(), enableStaticEpoch: false },
      userName: '阿宁',
      mainCharName: '林舟',
      latestUserInput: '我们之前说好的安家后养狗还算数吗',
      latestChatFloor: 525,
      semanticDocs: docs,
      semanticScores: new Map([['th:t_dog', 0.9]]),
      semanticComplete: true,
    });
    // 活跃伏笔已在常驻快照里，往事召回不重复注入
    expect(injected.semanticInjectedKeys ?? []).not.toContain('th:t_dog');
    expect(injected.statePrompt).toContain('安家后养狗');
  });

  it('没有外部向量时，本地算法与 LLM 候选目录都不使用旧楼原文切片', () => {
    const archive = buildArchive(12);
    const rawDoc: StarMemVectorDoc = {
      docKey: 'raw:21:0',
      hash: 9001,
      kind: 'raw',
      owner: '林舟',
      floor: 21,
      text: '[#21 林舟] 好感度：62 心情：平静 林舟喜欢狗',
      presentAtTime: ['林舟'],
    };
    const docs = [...collectStarMemVectorDocs(archive), rawDoc];

    const injected = buildStarMemInjectionPrompts(archive, {
      config: { ...createDefaultStarMemConfig(), enableStaticEpoch: false },
      userName: '阿宁',
      mainCharName: '林舟',
      latestUserInput: '林舟喜欢狗吗',
      latestChatFloor: 525,
      semanticDocs: docs,
    });
    expect(injected.semanticInjectedKeys ?? []).not.toContain('raw:21:0');

    const catalog = buildStarMemLlmRecallCatalog({ eligibleDocs: docs, limit: 40 });
    expect([...catalog.catalogKeySet]).not.toContain('raw:21:0');

    const withVec = buildStarMemLlmRecallCatalog({
      eligibleDocs: docs,
      vectorScores: new Map([['raw:21:0', 0.8]]),
      limit: 40,
    });
    expect([...withVec.catalogKeySet]).toContain('raw:21:0');
  });

  it('外部向量带回的原文切片最多占召回名额三分之一，档案不够时才补满', () => {
    const archive = buildArchive(0);
    const memDocs: StarMemVectorDoc[] = Array.from({ length: 6 }, (_, i) => ({
      docKey: `tl:x${i}`,
      hash: 500 + i,
      kind: 'timeline',
      owner: '',
      floor: 100 + i,
      text: `[#${100 + i}] ${FILLER_EVENTS[i]}`,
    }));
    const rawDocs: StarMemVectorDoc[] = Array.from({ length: 6 }, (_, i) => ({
      docKey: `raw:${200 + i}:0`,
      hash: 700 + i,
      kind: 'raw',
      owner: '林舟',
      floor: 200 + i,
      text: `[#${200 + i} 林舟] ${FILLER_EVENTS[i + 6]}`,
      presentAtTime: ['林舟'],
    }));
    const scores = new Map<string, number>([
      ...rawDocs.map((d, i) => [d.docKey, 0.95 - i * 0.01] as [string, number]),
      ...memDocs.map((d, i) => [d.docKey, 0.7 - i * 0.01] as [string, number]),
    ]);
    const injected = buildStarMemInjectionPrompts(archive, {
      config: { ...createDefaultStarMemConfig(), enableStaticEpoch: false, vectorRecallTopK: 6, vectorIndexRawText: true },
      userName: '阿宁',
      mainCharName: '林舟',
      latestUserInput: '回忆一下以前',
      latestChatFloor: 600,
      semanticDocs: [...memDocs, ...rawDocs],
      semanticScores: scores,
      semanticComplete: true,
    });
    const keys = injected.semanticInjectedKeys ?? [];
    expect(keys).toHaveLength(6);
    expect(keys.filter((k) => k.startsWith('raw:'))).toHaveLength(2);
  });
});

describe('剧情联想回归基线（GPT 用例：第 20 楼「林舟喜欢狗」，第 500 楼玩家提到养狗）', () => {
  const sizes = [52, 97, 152];

  for (const size of sizes) {
    it(`对照组：直接问「他喜欢狗吗」能召回（${size} 条档案）`, () => {
      expect(recalls(buildArchive(size - 1), '他喜欢狗吗？')).toBe(true);
    });

    it(`间接说法：「我想养一只狗 / 养只狗 / 养狗」都能召回（${size} 条档案）`, () => {
      const archive = buildArchive(size - 1);
      expect(recalls(archive, '我想养一只狗')).toBe(true);
      expect(recalls(archive, '我想养只狗')).toBe(true);
      expect(recalls(archive, '我想养狗')).toBe(true);
    });

    it(`反例：骂人、食物、比喻、无关单字和闲聊不会误召回（${size} 条档案）`, () => {
      const archive = buildArchive(size - 1);
      expect(recalls(archive, '你这狗东西给我站住')).toBe(false);
      expect(recalls(archive, '晚上去吃热狗吧')).toBe(false);
      expect(recalls(archive, '他像条狗一样跟着我')).toBe(false);
      expect(recalls(archive, '这剧情太狗血了')).toBe(false);
      expect(recalls(archive, '我养了一盆花')).toBe(false);
      expect(recalls(archive, '早安')).toBe(false);
    });
  }

  it('狗的记忆属于不在场的角色时，单字不会把它拉出来（防跨角色串戏）', () => {
    const archive = buildArchive(51);
    archive.stage.present = ['周岚'];
    archive.characters['周岚'] = {
      name: '周岚', identity: '房东', currentMood: '', attitudeToUser: '', unresolvedMind: '',
      recentAnswered: [], relations: {}, memories: [], updatedFloor: 1,
    };
    expect(recalls(archive, '我想养一只狗')).toBe(false);
  });

  it('写档案时留下的联想词：「家里太冷清，想添个活物」也能想起林舟喜欢狗', () => {
    const archive = buildArchive(96);
    archive.characters['林舟']!.memories[0]!.cues = ['宠物', '儿时心愿'];
    expect(recalls(archive, '家里太冷清，想添个活物')).toBe(true);
    // 联想词只进检索，不进发给主模型的正文
    const doc = collectStarMemVectorDocs(archive).find((d) => d.docKey === 'mem:林舟:m_dog');
    expect(doc?.cues).toEqual(['宠物', '儿时心愿']);
    expect(doc?.text).not.toContain('宠物');
  });

  it('泛化联想词（超过 16% 条目都带的词）不参与匹配', () => {
    const archive = buildArchive(60);
    for (const ev of archive.timeline) ev.cues = ['日常生活'];
    archive.characters['林舟']!.memories[0]!.cues = ['日常生活'];
    expect(recalls(archive, '聊聊日常生活吧')).toBe(false);
  });
});

describe('写档案时解析联想词', () => {
  it('时间线与亲历记事的联想词单独存放，行尾〔联想：…〕从正文里删掉', () => {
    const archive = createEmptyStarMemArchive('char:linzhou::cues', '林舟');
    const out = [
      '【时间线】',
      '楼层：#20',
      '时间：傍晚',
      '地点：公寓',
      '在场：林舟、阿宁',
      '事件：林舟说起自己从小就想养一只狗〔联想：童年〕',
      '因：路边遇到流浪狗',
      '果：两人约好以后去救助站看看',
      '联想：宠物、儿时心愿、救助站',
      '',
      '【角色·林舟】',
      '身份：急诊科护士',
      '亲历记事：林舟在路边蹲下摸了摸流浪狗，说小时候一直想养一只属于自己的狗。',
      '记事联想：宠物、儿时心愿',
    ].join('\n');
    applyStarMemScribeOutput(archive, out, { startFloor: 11, floor: 20, userName: '阿宁' });
    const ev = archive.timeline[0]!;
    expect(ev.summary).toBe('林舟说起自己从小就想养一只狗');
    expect(ev.cues).toEqual(['童年', '宠物', '儿时心愿', '救助站']);
    const mem = archive.characters['林舟']!.memories[0]!;
    expect(mem.detail).not.toContain('联想');
    expect(mem.cues).toEqual(['宠物', '儿时心愿']);
    // 归一化后联想词保留，注入给主模型的档案文本里没有联想词
    const norm = normalizeStarMemArchive(JSON.parse(JSON.stringify(archive)));
    expect(norm.timeline[0]!.cues).toEqual(ev.cues);
    const built = buildStarMemInjectionPrompts(norm, {
      config: { ...createDefaultStarMemConfig(), enableStaticEpoch: false },
      userName: '阿宁',
      mainCharName: '林舟',
      latestUserInput: '今天天气不错',
      latestChatFloor: 22,
    });
    expect(built.dynamicPrompt).toContain('从小就想养一只狗');
    expect(built.dynamicPrompt).not.toContain('救助站、');
    expect(built.dynamicPrompt).not.toContain('联想');
  });

  it('副模型候选目录会带上联想词，帮它做语义判断', () => {
    const archive = buildArchive(5);
    archive.characters['林舟']!.memories[0]!.cues = ['宠物'];
    const catalog = buildStarMemLlmRecallCatalog({ eligibleDocs: collectStarMemVectorDocs(archive), limit: 40 });
    expect(catalog.lines.some((l) => l.includes('（联想：宠物）'))).toBe(true);
  });
});

describe('第三批：副模型候选目录（小档案全量 + 缓存友好，大档案分层抽样）', () => {
  it('候选上限默认 60、最高 200；旧默认 40 自动升到 60，手动填的其他值保留', () => {
    expect(createDefaultStarMemConfig().llmRecallCandidateLimit).toBe(60);
    expect(normalizeStarMemConfig({ llmRecallCandidateLimit: 40 }).llmRecallCandidateLimit).toBe(60);
    expect(normalizeStarMemConfig({ llmRecallCandidateLimit: 40, catalogV2: true }).llmRecallCandidateLimit).toBe(40);
    expect(normalizeStarMemConfig({ llmRecallCandidateLimit: 150 }).llmRecallCandidateLimit).toBe(150);
    expect(normalizeStarMemConfig({ llmRecallCandidateLimit: 999 }).llmRecallCandidateLimit).toBe(200);
  });

  it('档案不超过上限时整份目录给全；新增更晚的档案只追加在末尾，前面的行一字不变', () => {
    const archive = buildArchive(40);
    const before = buildStarMemLlmRecallCatalog({ eligibleDocs: collectStarMemVectorDocs(archive), limit: 60 });
    expect(before.lines).toHaveLength(41);
    archive.timeline.push({
      id: 'tl_new', floor: 900, time: '', location: '', present: ['林舟'],
      summary: '林舟买了一把新伞', cause: '', effect: '',
    });
    const after = buildStarMemLlmRecallCatalog({ eligibleDocs: collectStarMemVectorDocs(archive), limit: 60 });
    expect(after.lines).toHaveLength(42);
    expect(after.lines.slice(0, 41)).toEqual(before.lines);
  });

  it('请求里目录在前、现场与对话在后：只换对话时，请求开头到目录结束的部分完全相同', () => {
    const archive = buildArchive(20);
    const catalog = buildStarMemLlmRecallCatalog({ eligibleDocs: collectStarMemVectorDocs(archive), limit: 60 });
    const a = buildStarMemLlmRecallMessages({ catalogLines: catalog.lines, segments: ['甲', '乙', '我想养一只狗'], topK: 6 });
    const b = buildStarMemLlmRecallMessages({ catalogLines: catalog.lines, segments: ['丙', '丁', '今晚吃什么'], topK: 6 });
    expect(a[0]!.content).toBe(b[0]!.content);
    const ua = a[1]!.content;
    const ub = b[1]!.content;
    const catalogEnd = ua.indexOf('【最新对话】');
    expect(ua.indexOf('【候选往事目录】')).toBe(0);
    expect(catalogEnd).toBeGreaterThan(0);
    expect(ub.slice(0, catalogEnd)).toBe(ua.slice(0, catalogEnd));
  });

  it('大档案超过上限时：在场角色的早年记忆、进行中伏笔与早中近三段时间都会进目录', () => {
    const archive = buildArchive(151);
    archive.threads.push({
      id: 't_trip', title: '海边旅行', status: 'active', progress: '两人约好攒够钱就去海边', startedFloor: 200, updatedFloor: 210,
    });
    const docs = collectStarMemVectorDocs(archive);
    expect(docs.length).toBeGreaterThan(150);
    const catalog = buildStarMemLlmRecallCatalog({ eligibleDocs: docs, limit: 60, presentNames: ['林舟'] });
    expect(catalog.lines).toHaveLength(60);
    const keys = [...catalog.catalogKeySet];
    expect(keys).toContain('mem:林舟:m_dog');
    expect(keys).toContain('th:t_trip');
    const floors = catalog.items.map((it) => it.floor);
    const maxFloor = Math.max(...docs.map((d) => d.floor));
    expect(floors.some((f) => f < maxFloor / 3)).toBe(true);
    expect(floors.some((f) => f >= maxFloor / 3 && f < (maxFloor * 2) / 3)).toBe(true);
    expect(floors.some((f) => f >= (maxFloor * 2) / 3)).toBe(true);
  });
});
