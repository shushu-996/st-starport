/**
 * 星港 · 星忆（StarMem）零 LLM 五通道混合算法召回引擎（零外部依赖、零接口消耗、<2ms 纯本地同步计算）：
 *
 * 1. 信号 1 · 规范实体与别称匹配（S_ent）+ 多实体联合交集协调奖励：
 *    自动从五维档案聚合人物本名/别称、舞台与时间线地点、知情人、活跃伏笔关键词，最长匹配归并；
 *    当玩家同时提及 2 个及以上人物/地点时，优先抬升两者同场共现的历史节点。
 * 2. 信号 2 · 去单字噪声多字段 BM25F（S_bm25）+ 语料级稀有语素协同：
 *    对标题/摘要字段（2.4x）与正文/原话字段（1.0x）分别做长度归一化，剥离已命中的实体跨度保持正交，
 *    剔除泛指停用词与单字噪声，长查询自适应抬升背景饱和度。
 * 3. 信号 3 · 15 组跨题材通用叙事概念槽（S_concept）：
 *    覆盖伤病救治、冲突战斗、背叛猜忌、交易承诺、探索线索、资源补给、关系情感、组织势力、生死转折、秘密真相，
 *    以及日常向的宠物动物、饮食口味、爱好习惯、往事心愿、安家日常；写档案时生成的隐藏联想词也会映射进这些概念，
 *    打通「胳膊还疼吗 → 诊所包扎伤口」类零字面重合召回，并对纯高频槽施加温和饱和上限防压倒专名。
 * 4. 信号 4 · 1-hop 正向 PMI 共现图谱扩散（S_graph）：
 *    自动统计档案条目间实体与概念的正向点互信息（PMI），对高频主角做 Hub 阻尼，严格单跳唤醒强关联人物与往事。
 * 5. 信号 5 · 近 2 轮指代消解门控 + 时间回溯意图路由 + 叙事弧线扩展（S_prior & Arc）：
 *    识别「那件事/上次/他呢/怎么样了」自动继承近 2 轮上下文；识别「最早/当初/第一次/来龙去脉」自动抑制近期偏置；
 *    对「嗯嗯/早安」类低信息闲聊严格关闸防误召回；对高置信种子相邻楼层做叙事弧线内聚抬升。
 * 6. 在场联想：独立成词的单字实义词（狗 / 茶 / 伞）与写档案时的隐藏联想词，命中当前在场角色自己的记忆时单独放行，
 *    骂人、食物、比喻搭配（狗东西 / 热狗 / 像条狗一样）不参与匹配。
 */

import type { StarMemArchive, StarMemVectorDoc } from './starmem';
import { asksForHistory } from './starMemCare';
import { graphNeighbours } from './starMemGraph';

export interface StarMemConceptSlot {
  id: string;
  label: string;
  terms: readonly string[];
}

export const STARMEM_CONCEPT_SLOTS: readonly StarMemConceptSlot[] = [
  {
    id: 'concept:伤病救治',
    label: '伤病救治',
    terms: [
      '伤病', '救治', '治疗', '疗伤', '包扎', '止血', '缝合', '手术', '急救', '医疗', '诊治', '看病',
      '医生', '诊所', '医院', '医馆', '病房', '药箱', '药品', '草药', '药剂', '抗生素', '止痛药', '绷带',
      '消毒', '解毒', '毒发', '中毒', '解药', '受伤', '重伤', '轻伤', '伤口', '枪伤', '刀伤', '擦伤',
      '骨折', '发烧', '高烧', '退烧', '感染', '昏迷', '流血', '失血', '痊愈', '康复', '好转', '还疼',
      '疼不疼', '疼吗', '伤口疼', '胳膊疼', '腿伤', '伤势', '病倒', '生病', '咳嗽', '虚弱', '治好',
      '好了没', '好点没', '换药', '上药', '吃药', '抢救', '病危', '疗养', '休养', '外伤', '内伤',
      '后遗症', '旧伤', '暗伤', '复发', '胃病', '失眠', '郁期',
    ],
  },
  {
    id: 'concept:冲突战斗',
    label: '冲突战斗',
    terms: [
      '冲突', '战斗', '交战', '交火', '激战', '厮杀', '搏斗', '打斗', '袭击', '突袭', '偷袭', '伏击',
      '埋伏', '围攻', '反击', '突围', '撤退', '追击', '追杀', '暗杀', '刺杀', '枪战', '开枪', '交锋',
      '决斗', '对峙', '动手', '动武', '打起来', '闹翻', '劫持', '绑架', '击退', '制服', '缴械', '防线',
      '防御', '爆炸', '报复', '寻仇', '混战', '夜袭', '生擒', '俘虏', '人质', '解救', '抓捕', '格斗',
      '保镖', '阻拦', '闯入', '伤人',
    ],
  },
  {
    id: 'concept:背叛猜忌',
    label: '背叛猜忌',
    terms: [
      '背叛', '猜忌', '叛徒', '内鬼', '卧底', '间谍', '出卖', '告密', '泄密', '反水', '倒戈', '叛变',
      '诬陷', '陷害', '栽赃', '嫁祸', '欺骗', '撒谎', '骗局', '圈套', '陷阱', '算计', '阴谋', '勾结',
      '串通', '怀疑', '猜疑', '不信任', '信不过', '可疑', '防备', '戒心', '拆台', '捅刀', '翻脸',
      '决裂', '伪装', '冒充', '调包', '动手脚', '做手脚', '背刺', '反目', '失窃', '被盗', '偷窃',
      '投毒', '下毒', '试探', '提防',
    ],
  },
  {
    id: 'concept:交易承诺',
    label: '交易承诺',
    terms: [
      '交易', '承诺', '约定', '契约', '合同', '协议', '条约', '誓言', '保证', '答应', '允诺', '许诺',
      '爽约', '违约', '毁约', '履约', '兑现', '食言', '委托', '悬赏', '雇佣', '酬劳', '报酬', '赏金',
      '定金', '尾款', '欠债', '欠账', '还债', '还账', '欠条', '人情', '欠人情', '买卖', '交换', '典当',
      '筹码', '条件', '谈妥', '成交', '抵押', '赎金', '交货', '说好的', '代价', '信物', '凭证', '勒索',
      '要挟', '收买', '贿赂',
    ],
  },
  {
    id: 'concept:探索线索',
    label: '探索线索',
    terms: [
      '探索', '线索', '调查', '侦查', '探查', '搜查', '搜寻', '寻找', '追查', '追踪', '查明', '查探',
      '发现', '痕迹', '脚印', '血迹', '指纹', '物证', '证据', '证物', '密室', '暗道', '地下室', '禁地',
      '地图', '坐标', '路线', '谜题', '机关', '钥匙', '密码', '暗号', '破译', '下落', '去向', '行踪',
      '踪迹', '失踪', '查到', '查出来', '蛛丝马迹', '案发现场', '排查', '暗访', '潜入', '跟踪', '盯梢',
      '窃听', '监听', '暗格', '打听', '底细',
    ],
  },
  {
    id: 'concept:资源补给',
    label: '资源补给',
    terms: [
      '资源', '补给', '物资', '口粮', '粮食', '食物', '热食', '早茶', '饮水', '水源', '燃料', '电力',
      '能源', '弹药', '武器', '装备', '工具', '材料', '资金', '金币', '银币', '钞票', '存款', '库存',
      '仓库', '储备', '紧缺', '短缺', '耗尽', '断粮', '缺药', '补货', '囤积', '礼物', '送来',
    ],
  },
  {
    id: 'concept:关系情感',
    label: '关系情感',
    terms: [
      '关系', '情感', '感情', '羁绊', '信任', '信赖', '亲近', '疏远', '隔阂', '误会', '矛盾',
      '争吵', '吵架', '冷战', '和解', '和好', '道歉', '原谅', '感谢', '感激', '报恩', '安慰', '照顾',
      '守护', '陪伴', '依赖', '倾诉', '交心', '表白', '告白', '爱慕', '喜欢', '厌恶', '愧疚', '自责',
      '心疼', '牵挂', '思念', '亲人', '家人', '朋友', '同伴', '师徒', '恋人', '婚约', '订婚', '分手',
      '旧情', '心结', '生气', '消气', '亏欠', '后悔', '释怀', '偏袒', '护短', '吃醋', '嫉妒', '暧昧',
      '心动', '暗恋', '心意', '拥抱', '亲吻', '约会', '抵触', '好友申请',
      '初识', '初见', '态度', '改观', '戒备', '放下戒备', '讨厌', '恨意', '敌视', '误解', '破冰', '关系变化',
    ],
  },
  {
    id: 'concept:组织势力',
    label: '组织势力',
    terms: [
      '组织', '势力', '阵营', '帮派', '公会', '协会', '商会', '宗门', '教会', '议会', '王室', '朝廷',
      '官府', '军方', '部队', '家族', '老宅', '大房', '二房', '氏族', '联盟', '结盟', '派系', '内斗',
      '首领', '族长', '老爷子', '会长', '长老', '掌门', '地盘', '据点', '总部', '谈判', '通缉', '封锁',
      '夺权', '掌权', '罢免', '清洗', '律所',
    ],
  },
  {
    id: 'concept:生死转折',
    label: '生死转折',
    terms: [
      '生死', '转折', '死亡', '身亡', '牺牲', '遇害', '去世', '死讯', '遗言', '遗物', '葬礼', '墓碑',
      '复活', '苏醒', '获救', '营救', '死里逃生', '逃亡', '逃离', '流放', '沦陷', '毁灭', '危机',
      '绝境', '告别', '离别', '觉醒', '政变', '处决', '遗书', '幸存', '命案', '凶案', '旧案', '召回',
    ],
  },
  {
    id: 'concept:秘密真相',
    label: '秘密真相',
    terms: [
      '秘密', '真相', '隐情', '内幕', '机密', '秘辛', '禁忌', '封印', '掩盖', '隐瞒', '瞒着', '灭口',
      '揭露', '揭穿', '曝光', '败露', '坦白', '吐露', '交代', '身世', '来历', '真实身份', '幕后', '真凶',
      '主谋', '日记', '密信', '信件', '卷宗', '档案', '录音', '口供', '证词', '谜团', '水落石出', '破绽',
      '蹊跷', '不对劲', '反常', '疑点', '伪造', '篡改', '套话', '审讯', '盘问', '质问', '对质', '说漏嘴',
      '挑明', '实情', '合八字',
    ],
  },
  {
    id: 'concept:宠物动物',
    label: '宠物与动物',
    terms: [
      '宠物', '养狗', '养猫', '小狗', '小猫', '狗狗', '猫咪', '猫猫', '奶猫', '幼犬', '金毛', '柴犬',
      '哈士奇', '泰迪', '橘猫', '布偶猫', '兔子', '仓鼠', '鹦鹉', '金鱼', '乌龟', '活物', '毛孩子', '遛狗',
      '狗粮', '猫粮', '猫砂', '撸猫', '领养', '收养', '流浪猫', '流浪狗', '宠物店', '小动物',
    ],
  },
  {
    id: 'concept:饮食口味',
    label: '饮食口味',
    terms: [
      '口味', '爱吃', '喜欢吃', '不爱吃', '忌口', '挑食', '甜食', '吃辣', '怕辣', '甜点', '蛋糕', '咖啡',
      '奶茶', '下厨', '做饭', '厨艺', '家常菜', '宵夜', '夜宵', '过敏', '拿手菜', '招牌菜',
    ],
  },
  {
    id: 'concept:爱好习惯',
    label: '爱好与习惯',
    terms: [
      '爱好', '兴趣', '嗜好', '喜好', '偏爱', '习惯', '怪癖', '收藏', '雷点', '恐高', '怕黑', '洁癖',
      '晨跑', '健身', '钓鱼', '下棋', '弹琴', '画画', '摄影', '养花', '种花', '追剧', '打游戏',
    ],
  },
  {
    id: 'concept:往事心愿',
    label: '往事与心愿',
    terms: [
      '小时候', '童年', '从小', '儿时', '幼时', '老家', '故乡', '家乡', '心愿', '愿望', '梦想',
      '一直想', '一直希望', '希望将来', '将来想', '以后想', '长大后', '长大以后', '遗憾',
    ],
  },
  {
    id: 'concept:安家日常',
    label: '安家与日常',
    terms: [
      '安家', '搬家', '租房', '买房', '新家', '装修', '家具', '同居', '定居', '安定下来', '成家',
      '冷清', '空荡荡', '添置', '布置房间',
    ],
  },
] as const;

const ALGO_STOPWORDS: ReadonlySet<string> = new Set([
  '自己', '他们', '她们', '我们', '你们', '什么', '怎么', '现在', '这个', '那个', '这里', '那里',
  '一个', '一下', '知道', '觉得', '看着', '没有', '可以', '不是', '还是', '已经', '因为', '所以',
  '如果', '但是', '然后', '对方', '说话', '点头', '抬头', '低头', '转身', '开口', '目光', '声音',
  '时候', '起来', '出来', '进去', '过来', '过去', '只是', '就是', '不过', '虽然', '而且', '或者',
  '这样', '那样', '这么', '那么', '一点', '一些', '这种', '那种', '今天', '明天', '昨天', '刚才',
  '玩家', '角色', '主控', '起因', '后果', '当时', '在场',
  '嗯嗯', '早安', '早上好', '晚安', '哈哈', '呵呵', '好的', '好呀', '好吧', '继续', '谢谢', '没事',
]);

const PUBLIC_HOLDER_SET: ReadonlySet<string> = new Set(['众人', '所有人', '公开', '全员', '常识', '未知']);

// ------------------------------------------------ 单字实义词（狗 / 猫 / 茶 / 伞）匹配 ---

/** 独立成词但不带区分度的单字：代词、虚词、量词、常见动词与泛指名词 */
const SINGLE_WORD_STOP: ReadonlySet<string> = new Set(
  Array.from(
    '我你他她它您咱这那哪谁啥的地得了着过是在有和与跟同及或而且但就都也还又再很太更最真挺好坏把被让给向往从对为以于之其' +
      '个只条位件张本杯碗盒瓶双块片根支头匹辆座间层句声下次壶些点上里外中前后左右旁边' +
      '来去说想看听要会能可做吃喝走跑拿放带用叫问回写买卖送找等坐站睡住穿开关打玩学读养泡添换洗搬留到出进起当成变像比该别让换推拉笑哭骂喜怕' +
      '不没无未非一二三四五六七八九十百千万两几多少大小新旧老高低长短快慢早晚今明昨年月日天时分秒遍种样' +
      '啊吗呢吧呀哦嗯哈嘛哇啦么喔诶哎唉嘿事人家物样话声手脸眼心身门路里头油各每全已曾刚将正常总只却便乃即',
  ),
);

/** 分词会拆开但不是字面意思的常见搭配（骂人、食物、比喻），其中的单字不参与匹配 */
const SINGLE_WORD_COMPOUND_GUARDS: readonly string[] = [
  '狗东西', '走狗', '狗腿', '狗屎', '单身狗', '舔狗', '狗血', '热狗', '狗仔', '狼心狗肺', '鸡飞狗跳',
  '狗急跳墙', '狗日的', '猫腻', '夜猫子', '馋猫', '熊孩子', '吹牛', '牛逼', '牛马', '马屁', '老狐狸',
  '狐狸精', '乌鸦嘴', '落汤鸡', '铁公鸡', '菜鸟', '母老虎', '纸老虎', '笑面虎', '白眼狼', '老油条',
  '醋坛子', '绿茶', '茶艺', '花心', '花瓶', '变色龙',
];

let cachedWordSegmenter: Intl.Segmenter | null | undefined;
function getWordSegmenter(): Intl.Segmenter | null {
  if (cachedWordSegmenter === undefined) {
    try {
      cachedWordSegmenter =
        typeof Intl !== 'undefined' && typeof (Intl as { Segmenter?: unknown }).Segmenter === 'function'
          ? new Intl.Segmenter('zh', { granularity: 'word' })
          : null;
    } catch {
      cachedWordSegmenter = null;
    }
  }
  return cachedWordSegmenter;
}

/** 当前环境是否支持浏览器内置中文分词（不支持时只用语料稀有单字兜底） */
export function hasStarMemWordSegmenter(): boolean {
  return getWordSegmenter() !== null;
}

function isCjkChar(ch: string): boolean {
  const code = ch.charCodeAt(0);
  return code >= 0x4e00 && code <= 0x9fff;
}

function isGuardedSingle(normText: string, idx: number, ch: string): boolean {
  for (const g of SINGLE_WORD_COMPOUND_GUARDS) {
    let p = g.indexOf(ch);
    while (p >= 0) {
      const start = idx - p;
      if (start >= 0 && normText.startsWith(g, start)) return true;
      p = g.indexOf(ch, p + 1);
    }
  }
  const before = normText.slice(Math.max(0, idx - 3), idx);
  const after = normText.slice(idx + 1, idx + 4);
  return /像[条只个头匹位]?$/.test(before) && /^(?:一样|似的|般)/.test(after);
}

/**
 * 提取独立成词的单字实义词（如「我想养一只狗」里的「狗」）：
 * - 优先用浏览器内置 `Intl.Segmenter` 分词，「热狗」「狗血」会被当成双字词不拆出「狗」；
 * - 不支持分词时退回逐字，由调用方再按语料稀有度过滤；
 * - 两种路径都跳过停用单字、骂人/食物搭配与「像条狗一样」式比喻。
 */
export function extractSingleContentWords(normText: string): string[] {
  const out = new Set<string>();
  if (!normText) return [];
  const consider = (ch: string, idx: number) => {
    if (!isCjkChar(ch) || SINGLE_WORD_STOP.has(ch) || isGuardedSingle(normText, idx, ch)) return;
    out.add(ch);
  };
  const seg = getWordSegmenter();
  if (seg) {
    for (const s of seg.segment(normText)) {
      if (s.segment.length === 1) consider(s.segment, s.index);
    }
  } else {
    for (let i = 0; i < normText.length; i++) consider(normText[i]!, i);
  }
  return [...out];
}

/** 明确的中文指代/承接追问线索（触发近 2 轮上下文全权补全） */
const COREFERENCE_CUE_RE =
  /(那件|那次|那批|那个|那些|那位|那家伙|那件事|那笔账|那封信|那个约定|那份|那人|上次|之前|刚才|后来|之后|当初|那时|那时候|先前|从前|昔日|那场|那晚|那夜|那日|那回|那笔|那桩|当年|还记得|回想起|怎么样了|好了没|好点没|治好了没|查出来|查到|结果呢|下落|解决了吗|还疼吗|还在吗|他呢|她呢|他们呢|它呢|到底怎么样|有没有消息|找到没|找着没|追到没|交货没|谈妥没|人呢)/;

const PRONOUN_FOLLOWUP_RE = /(?:他|她|它|他们|她们|这人|那人|这家伙)/;

/** 0ms 通用时间回溯 / 前后演变对比线索 */
const TEMPORAL_RETROSPECTIVE_RE =
  /(最早|当初|最初|第一次|起初|从前|以前|过去|初识|初见|前后|对比|变化|演变|改观|回顾|始末|来龙去脉|一路走来|一路以来|早先|起先|从头|昔日|当年|当初那|变化多大|前后对比|最早一次|怎么变成|关系怎么|为什么信任|为什么信|为什么讨厌|为什么恨|为什么防)/;

export type StarMemAlgoQueryIntent =
  | 'chitchat'
  | 'multi_entity'
  | 'temporal_retrospective'
  | 'abstract_zero_entity'
  | 'standard';

export interface StarMemAlgoQueryTurn {
  role: 'user' | 'assistant';
  text: string;
}

export interface StarMemAlgoRecallHit {
  docKey: string;
  kind: StarMemVectorDoc['kind'];
  floor: number;
  preview: string;
  entityScore: number;
  bm25Score: number;
  conceptScore: number;
  graphScore: number;
  priorScore: number;
  finalScore: number;
  channels: string[];
}

export interface StarMemAlgoRecallResult {
  scores: Map<string, number>;
  hits: StarMemAlgoRecallHit[];
  intent: StarMemAlgoQueryIntent;
  isChitchat: boolean;
  matchedEntities: string[];
  matchedConcepts: string[];
  elapsedMs: number;
}

interface AlgoEntityNode {
  id: string;
  canonical: string;
  aliases: string[];
  confidence: number;
  df: number;
  idf: number;
}

interface AlgoConceptNode {
  id: string;
  label: string;
  df: number;
  idf: number;
}

interface AlgoGraphEdge {
  sourceId: string;
  targetId: string;
  targetKind: 'entity' | 'concept';
  weight: number;
}

interface IndexedAlgoDoc {
  docIndex: number;
  doc: StarMemVectorDoc;
  headNorm: string;
  bodyNorm: string;
  entityStrengths: Map<string, number>;
  conceptStrengths: Map<string, number>;
  conceptNormSq: number;
  nonHubEntities: string[];
  nonHubConcepts: string[];
  headTf: Map<string, number>;
  headLen: number;
  bodyTf: Map<string, number>;
  bodyLen: number;
  rareCharWeights: Map<string, number>;
  bigrams: Set<string>;
  /** 独立成词的单字实义词（已遮蔽人名） */
  singleWords: Set<string>;
  /** 隐藏联想词命中的概念分组与切词 */
  cueConcepts: Set<string>;
  cueTokens: Set<string>;
}

interface CachedAlgoPool {
  cacheKey: string;
  docCount: number;
  maxFloor: number;
  entitiesById: Map<string, AlgoEntityNode>;
  aliasToEntityId: Map<string, string>;
  entitySurfacesByFirstChar: Map<string, string[]>;
  conceptsById: Map<string, AlgoConceptNode>;
  cooccurrenceEdges: Map<string, AlgoGraphEdge[]>;
  bm25Idf: Map<string, number>;
  bm25Df: Map<string, number>;
  rareCharIdf: Map<string, number>;
  singleIdf: Map<string, number>;
  singleDf: Map<string, number>;
  maxSingleIdf: number;
  segmenterUsed: boolean;
  avgHeadLen: number;
  avgBodyLen: number;
  indexedDocs: IndexedAlgoDoc[];
}

function clamp01(v: number): number {
  if (v <= 0 || !Number.isFinite(v)) return 0;
  return v >= 1 ? 1 : v;
}

function round4(v: number): number {
  return Math.round(v * 10000) / 10000;
}

function normalizeSurface(raw: string): string {
  return String(raw ?? '')
    .normalize('NFKC')
    .toLowerCase()
    .replace(/[\u200b-\u200d\ufeff]/g, '')
    .trim();
}

// 预编译全局 10 组基础概念槽的首字符最长匹配索引
const CONCEPT_TERMS_BY_FIRST_CHAR: ReadonlyMap<string, string[]> = (() => {
  const byFirst = new Map<string, Set<string>>();
  for (const slot of STARMEM_CONCEPT_SLOTS) {
    for (const rawTerm of slot.terms) {
      const norm = normalizeSurface(rawTerm);
      if (norm.length < 2) continue;
      const fc = norm[0]!;
      let set = byFirst.get(fc);
      if (!set) {
        set = new Set<string>();
        byFirst.set(fc, set);
      }
      set.add(norm);
    }
  }
  const out = new Map<string, string[]>();
  for (const [fc, set] of byFirst) {
    out.set(fc, [...set].sort((a, b) => b.length - a.length));
  }
  return out;
})();

const TERM_TO_CONCEPT_IDS: ReadonlyMap<string, string[]> = (() => {
  const map = new Map<string, string[]>();
  for (const slot of STARMEM_CONCEPT_SLOTS) {
    for (const rawTerm of slot.terms) {
      const norm = normalizeSurface(rawTerm);
      if (norm.length < 2) continue;
      const list = map.get(norm);
      if (!list) map.set(norm, [slot.id]);
      else if (!list.includes(slot.id)) list.push(slot.id);
    }
  }
  return map;
})();

function matchConceptSlots(normText: string): Map<string, number> {
  const hits = new Map<string, number>();
  if (!normText || normText.length < 2) return hits;
  let i = 0;
  while (i < normText.length - 1) {
    const candidates = CONCEPT_TERMS_BY_FIRST_CHAR.get(normText[i]!);
    if (!candidates) {
      i++;
      continue;
    }
    let matchedTerm = '';
    for (let c = 0; c < candidates.length; c++) {
      const cand = candidates[c]!;
      if (normText.startsWith(cand, i)) {
        matchedTerm = cand;
        break;
      }
    }
    if (!matchedTerm) {
      i++;
      continue;
    }
    const cIds = TERM_TO_CONCEPT_IDS.get(matchedTerm);
    if (cIds) {
      for (const cid of cIds) {
        hits.set(cid, (hits.get(cid) ?? 0) + 1);
      }
    }
    i += matchedTerm.length;
  }
  return hits;
}

interface EntitySpanMatch {
  entityId: string;
  start: number;
  end: number;
}

function matchPoolEntities(
  normText: string,
  surfacesByFirstChar: ReadonlyMap<string, string[]>,
  aliasToEntityId: ReadonlyMap<string, string>,
): EntitySpanMatch[] {
  const out: EntitySpanMatch[] = [];
  if (!normText || normText.length < 2 || surfacesByFirstChar.size === 0) return out;
  let i = 0;
  while (i < normText.length - 1) {
    const candidates = surfacesByFirstChar.get(normText[i]!);
    if (!candidates) {
      i++;
      continue;
    }
    let matched = '';
    for (let c = 0; c < candidates.length; c++) {
      const cand = candidates[c]!;
      if (normText.startsWith(cand, i)) {
        matched = cand;
        break;
      }
    }
    if (!matched) {
      i++;
      continue;
    }
    const entityId = aliasToEntityId.get(matched);
    if (entityId) {
      out.push({ entityId, start: i, end: i + matched.length });
    }
    i += matched.length;
  }
  return out;
}

function maskEntitySpans(normText: string, matches: readonly EntitySpanMatch[]): string {
  if (matches.length === 0) return normText;
  let out = '';
  let cursor = 0;
  for (const m of matches) {
    if (m.start > cursor) out += normText.slice(cursor, m.start);
    out += ' ';
    cursor = Math.max(cursor, m.end);
  }
  if (cursor < normText.length) out += normText.slice(cursor);
  return out;
}

/** 遮蔽玩家名等排除词（不在实体池里，但分词时会被拆成单字） */
function maskSurfaces(normText: string, surfaces: readonly string[]): string {
  let out = normText;
  for (const s of surfaces) {
    if (s && out.includes(s)) out = out.split(s).join(' ');
  }
  return out;
}

function tokenizeForBm25(normText: string, excludedSet?: ReadonlySet<string>): string[] {
  if (!normText) return [];
  const tokens: string[] = [];

  // 1. 拉丁字母与数字词条（>=2 字符，跳过纯楼层数字）
  for (const m of normText.matchAll(/[a-z0-9_]+/g)) {
    const w = m[0]!;
    if (w.length < 2 || /^\d+$/.test(w)) continue;
    if (excludedSet?.has(w)) continue;
    tokens.push(w);
  }

  // 2. 中文连续片段提取 2-gram + 适度 3-gram（彻底杜绝单字噪声，且 2 字短词不与 2-gram 重复计次）
  for (const m of normText.matchAll(/[\u4e00-\u9fff]{2,}/g)) {
    const seg = m[0]!;
    if (seg.length >= 3 && seg.length <= 4 && !ALGO_STOPWORDS.has(seg) && !excludedSet?.has(seg)) {
      tokens.push(seg);
    }
    for (let i = 0; i < seg.length - 1; i++) {
      const bg = seg.slice(i, i + 2);
      if (ALGO_STOPWORDS.has(bg) || excludedSet?.has(bg)) continue;
      tokens.push(bg);
    }
    if (seg.length >= 4) {
      for (let i = 0; i < seg.length - 2; i++) {
        const tg = seg.slice(i, i + 3);
        if (ALGO_STOPWORDS.has(tg) || excludedSet?.has(tg)) continue;
        tokens.push(tg);
      }
    }
  }
  return tokens;
}

function buildTokenTf(tokens: readonly string[]): Map<string, number> {
  const tf = new Map<string, number>();
  for (const t of tokens) {
    tf.set(t, (tf.get(t) ?? 0) + 1);
  }
  return tf;
}

function buildCharBigrams(normText: string): Set<string> {
  const clean = normText.replace(/[\s，。！？、；：“”‘’（）()[\]【】《》\-—…·|｜:：]/g, '');
  const set = new Set<string>();
  if (clean.length < 2) {
    if (clean) set.add(clean);
    return set;
  }
  for (let i = 0; i < clean.length - 1; i++) {
    set.add(clean.slice(i, i + 2));
  }
  return set;
}

function bigramJaccard(a: Set<string>, b: Set<string>): number {
  if (a.size === 0 || b.size === 0) return 0;
  let inter = 0;
  const smaller = a.size <= b.size ? a : b;
  const larger = a.size <= b.size ? b : a;
  for (const g of smaller) {
    if (larger.has(g)) inter++;
  }
  const union = a.size + b.size - inter;
  return union > 0 ? inter / union : 0;
}

function extractUniqueCjkChars(normText: string): Set<string> {
  const out = new Set<string>();
  for (let i = 0; i < normText.length; i++) {
    const code = normText.charCodeAt(i);
    if (code >= 0x4e00 && code <= 0x9fff) out.add(normText[i]!);
  }
  return out;
}

function splitDocHeadAndBody(doc: StarMemVectorDoc): { head: string; body: string } {
  const raw = String(doc.text ?? '').trim();
  if (!raw) return { head: '', body: '' };
  const closeBracket = raw.indexOf(']');
  const prefixMeta = closeBracket > 0 && closeBracket <= 48 ? raw.slice(0, closeBracket + 1) : '';
  const rest = prefixMeta ? raw.slice(closeBracket + 1).trim() : raw;

  if (doc.kind === 'chapter') {
    const colon = rest.indexOf('：');
    if (colon > 0 && colon <= 40) {
      return { head: `${prefixMeta} ${rest.slice(0, colon)}`, body: rest.slice(colon + 1) };
    }
  }
  if (doc.kind === 'char-mem') {
    const colon = rest.indexOf('：');
    if (colon > 0 && colon <= 36) {
      return { head: `${doc.owner} ${rest.slice(0, colon)}`, body: rest.slice(colon + 1) };
    }
    return { head: `${doc.owner} ${rest.slice(0, 28)}`, body: rest };
  }
  if (doc.kind === 'timeline') {
    const paren = rest.indexOf('（起因');
    const paren2 = paren < 0 ? rest.indexOf('（后果') : paren;
    if (paren2 > 0) {
      return { head: `${prefixMeta} ${rest.slice(0, paren2)}`, body: rest.slice(paren2) };
    }
    return { head: `${prefixMeta} ${rest.slice(0, 42)}`, body: rest };
  }
  if (doc.kind === 'rel-change') {
    const paren = rest.indexOf('（原因');
    const paren2 = paren < 0 ? rest.indexOf('（依据') : paren;
    const targetTag = doc.relTarget ? ` ${doc.relTarget}` : '';
    if (paren2 > 0) {
      return { head: `${doc.owner}${targetTag} ${rest.slice(0, paren2)}`, body: rest.slice(paren2) };
    }
    return { head: `${doc.owner}${targetTag} ${rest.slice(0, 38)}`, body: rest };
  }
  if (doc.kind === 'knowing') {
    return { head: `${doc.owner} ${rest.slice(0, 32)}`, body: rest };
  }
  if (doc.kind === 'thread') {
    const colon = rest.indexOf('：');
    if (colon > 0 && colon <= 40) {
      return { head: rest.slice(0, colon), body: rest.slice(colon + 1) };
    }
    return { head: rest.slice(0, 28), body: rest };
  }
  return { head: `${doc.owner} ${rest.slice(0, 24)}`, body: rest };
}

function splitLocationCandidates(loc: string): string[] {
  return String(loc ?? '')
    .split(/[/／·,，、;；（）()[\]\s]+/)
    .map((s) => s.trim())
    .filter((s) => s.length >= 2 && s.length <= 16 && !/^\d+$/.test(s));
}

const algoPoolLru = new Map<string, CachedAlgoPool>();
const ALGO_POOL_LRU_MAX = 6;

export function clearStarMemAlgoRecallCache(): void {
  algoPoolLru.clear();
}

function computePoolCacheKey(
  archive: StarMemArchive,
  docs: readonly StarMemVectorDoc[],
  excludedNames: readonly string[],
): string {
  let xorHash = docs.length;
  for (let i = 0; i < docs.length; i += Math.max(1, Math.floor(docs.length / 16))) {
    xorHash = (xorHash * 31 + (docs[i]!.hash & 0xfffffff)) | 0;
  }
  const tailHash = docs.length > 0 ? docs[docs.length - 1]!.hash : 0;
  // 联想词不进 doc.text / hash，单独纳入缓存键，补写联想词后索引立即刷新
  let cueHash = 0;
  for (const d of docs) {
    if (!d.cues || d.cues.length === 0) continue;
    const s = `${d.docKey}:${d.cues.join('|')}`;
    for (let i = 0; i < s.length; i++) cueHash = (cueHash * 31 + s.charCodeAt(i)) | 0;
  }
  return `${archive.chatKey}|${archive.updatedAt}|${archive.lastRecordedFloor}|${docs.length}|${xorHash}|${tailHash}|${cueHash}|${excludedNames.join(',')}`;
}

function getOrBuildAlgoPool(
  archive: StarMemArchive,
  docs: readonly StarMemVectorDoc[],
  excludedNames: readonly string[],
): CachedAlgoPool {
  const cacheKey = computePoolCacheKey(archive, docs, excludedNames);
  const hit = algoPoolLru.get(cacheKey);
  if (hit) {
    algoPoolLru.delete(cacheKey);
    algoPoolLru.set(cacheKey, hit);
    return hit;
  }

  const excludedSet = new Set<string>();
  for (const ex of excludedNames) {
    const clean = normalizeSurface(ex);
    if (clean.length >= 2) excludedSet.add(clean);
  }

  const entitiesById = new Map<string, AlgoEntityNode>();
  const aliasToEntityId = new Map<string, string>();

  const registerEntity = (canonicalRaw: string, aliasesRaw: readonly string[], confidence: number) => {
    const canonical = String(canonicalRaw ?? '').trim();
    const normCanon = normalizeSurface(canonical);
    if (normCanon.length < 2 || normCanon.length > 18 || excludedSet.has(normCanon) || PUBLIC_HOLDER_SET.has(canonical)) {
      return;
    }
    const existingId = aliasToEntityId.get(normCanon);
    const id = existingId ?? `ent:${normCanon}`;
    let node = entitiesById.get(id);
    if (!node) {
      node = {
        id,
        canonical,
        aliases: [],
        confidence,
        df: 0,
        idf: 1.0,
      };
      entitiesById.set(id, node);
      aliasToEntityId.set(normCanon, id);
    } else if (confidence > node.confidence) {
      node.confidence = confidence;
    }
    for (const al of aliasesRaw) {
      const normAl = normalizeSurface(al);
      if (normAl.length < 2 || normAl.length > 18 || normAl === normCanon || excludedSet.has(normAl)) continue;
      if (!aliasToEntityId.has(normAl)) {
        aliasToEntityId.set(normAl, id);
        node.aliases.push(al.trim());
      }
    }
  };

  // 1. 从五维档案提取硬实体（角色本名+别称、关系对象、地点、非公开知情人、伏笔标题短专名）
  for (const rec of Object.values(archive.characters)) {
    registerEntity(rec.name, rec.aliases ?? [], 0.96);
    for (const relTarget of Object.keys(rec.relations)) {
      registerEntity(relTarget, [], 0.90);
    }
    for (const rh of rec.relationshipHistory ?? []) {
      registerEntity(rh.to, [], 0.92);
    }
  }
  for (const loc of splitLocationCandidates(archive.stage.location)) {
    registerEntity(loc, [], 0.84);
  }
  for (const ev of archive.timeline) {
    for (const p of ev.present) registerEntity(p, [], 0.92);
    for (const loc of splitLocationCandidates(ev.location)) registerEntity(loc, [], 0.84);
  }
  for (const k of archive.knowing) {
    for (const h of k.holder.split(/[、,，/／\s]+/)) {
      registerEntity(h, [], 0.86);
    }
  }
  for (const th of archive.threads) {
    const cleanTitle = th.title.trim();
    if (cleanTitle.length >= 2 && cleanTitle.length <= 8) {
      registerEntity(cleanTitle, [], 0.80);
    }
  }

  const entitySurfacesByFirstChar = new Map<string, string[]>();
  for (const surf of aliasToEntityId.keys()) {
    const fc = surf[0]!;
    let list = entitySurfacesByFirstChar.get(fc);
    if (!list) {
      list = [];
      entitySurfacesByFirstChar.set(fc, list);
    }
    list.push(surf);
  }
  for (const list of entitySurfacesByFirstChar.values()) {
    list.sort((a, b) => b.length - a.length);
  }

  const conceptsById = new Map<string, AlgoConceptNode>();
  for (const slot of STARMEM_CONCEPT_SLOTS) {
    conceptsById.set(slot.id, { id: slot.id, label: slot.label, df: 0, idf: 1.0 });
  }

  const docCount = Math.max(1, docs.length);
  let maxFloor = 0;
  let totalHeadLen = 0;
  let totalBodyLen = 0;
  const bm25Df = new Map<string, number>();
  const charDf = new Map<string, number>();
  const singleDf = new Map<string, number>();
  const segmenterUsed = hasStarMemWordSegmenter();
  const docCharBuckets: Array<{ headChars: Set<string>; bodyChars: Set<string> }> = [];
  const indexedDocs: IndexedAlgoDoc[] = [];

  // 隐藏联想词文档频率门控：太泛的联想词（超过 16% 的条目都在用）不参与匹配，避免一个词把所有条目都连起来
  const cueDf = new Map<string, number>();
  for (const doc of docs) {
    for (const c of new Set((doc.cues ?? []).map(normalizeSurface).filter((s) => s.length >= 2))) {
      cueDf.set(c, (cueDf.get(c) ?? 0) + 1);
    }
  }
  const maxCueDf = docs.length >= 10 ? Math.max(3, Math.floor(docs.length * 0.16)) : Number.POSITIVE_INFINITY;
  const excludedSurfaces = [...excludedSet];

  for (let i = 0; i < docs.length; i++) {
    const doc = docs[i]!;
    if (doc.floor > maxFloor) maxFloor = doc.floor;
    const { head, body } = splitDocHeadAndBody(doc);
    const headNorm = normalizeSurface(head);
    const bodyNorm = normalizeSurface(body);

    const headEnts = matchPoolEntities(headNorm, entitySurfacesByFirstChar, aliasToEntityId);
    const bodyEnts = matchPoolEntities(bodyNorm, entitySurfacesByFirstChar, aliasToEntityId);
    const entityStrengths = new Map<string, number>();
    for (const m of headEnts) entityStrengths.set(m.entityId, 1.08);
    for (const m of bodyEnts) {
      if (!entityStrengths.has(m.entityId)) entityStrengths.set(m.entityId, 0.90);
    }
    if (doc.owner) {
      const ownerId = aliasToEntityId.get(normalizeSurface(doc.owner));
      if (ownerId) entityStrengths.set(ownerId, 1.08);
    }
    if (doc.relTarget) {
      const targetId = aliasToEntityId.get(normalizeSurface(doc.relTarget));
      if (targetId) entityStrengths.set(targetId, 1.08);
    }
    for (const entId of entityStrengths.keys()) {
      const ent = entitiesById.get(entId);
      if (ent) ent.df++;
    }

    const headCons = matchConceptSlots(headNorm);
    const bodyCons = matchConceptSlots(bodyNorm);
    const conceptStrengths = new Map<string, number>();
    for (const cid of headCons.keys()) conceptStrengths.set(cid, 1.0);
    for (const cid of bodyCons.keys()) {
      if (!conceptStrengths.has(cid)) conceptStrengths.set(cid, 0.86);
    }
    if (doc.kind === 'rel-change' && !conceptStrengths.has('concept:关系情感')) {
      conceptStrengths.set('concept:关系情感', 0.94);
    }
    const activeCues = (doc.cues ?? [])
      .map(normalizeSurface)
      .filter((c) => c.length >= 2 && (cueDf.get(c) ?? 0) <= maxCueDf);
    const cueNorm = activeCues.join(' ');
    const cueConcepts = new Set<string>();
    if (cueNorm) {
      for (const cid of matchConceptSlots(cueNorm).keys()) {
        cueConcepts.add(cid);
        if (!conceptStrengths.has(cid)) conceptStrengths.set(cid, 0.92);
      }
    }
    for (const cid of conceptStrengths.keys()) {
      const con = conceptsById.get(cid);
      if (con) con.df++;
    }

    const maskedHead = maskEntitySpans(headNorm, headEnts);
    const maskedBody = maskEntitySpans(bodyNorm, bodyEnts);
    const cueTokenList = cueNorm ? tokenizeForBm25(cueNorm, excludedSet) : [];
    const headTokens = [...tokenizeForBm25(maskedHead, excludedSet), ...cueTokenList];
    const bodyTokens = tokenizeForBm25(maskedBody, excludedSet);
    const singleWords = new Set(
      extractSingleContentWords(maskSurfaces(`${maskedHead} ${maskedBody}`, excludedSurfaces)),
    );
    for (const w of singleWords) singleDf.set(w, (singleDf.get(w) ?? 0) + 1);
    const headTf = buildTokenTf(headTokens);
    const bodyTf = buildTokenTf(bodyTokens);
    const headLen = Math.max(1, headTokens.length);
    const bodyLen = Math.max(1, bodyTokens.length);
    totalHeadLen += headLen;
    totalBodyLen += bodyLen;

    const seenTerms = new Set<string>([...headTf.keys(), ...bodyTf.keys()]);
    for (const term of seenTerms) {
      bm25Df.set(term, (bm25Df.get(term) ?? 0) + 1);
    }

    const headChars = extractUniqueCjkChars(maskedHead);
    const bodyChars = extractUniqueCjkChars(maskedBody);
    docCharBuckets.push({ headChars, bodyChars });
    const unionChars = new Set<string>([...headChars, ...bodyChars]);
    for (const ch of unionChars) {
      charDf.set(ch, (charDf.get(ch) ?? 0) + 1);
    }

    indexedDocs.push({
      docIndex: i,
      doc,
      headNorm,
      bodyNorm,
      entityStrengths,
      conceptStrengths,
      conceptNormSq: 0,
      nonHubEntities: [],
      nonHubConcepts: [],
      headTf,
      headLen,
      bodyTf,
      bodyLen,
      rareCharWeights: new Map(),
      bigrams: buildCharBigrams(`${headNorm} ${bodyNorm}`),
      singleWords,
      cueConcepts,
      cueTokens: new Set(cueTokenList),
    });
  }

  // 计算实体、概念、BM25 与稀有汉字的平滑 IDF
  for (const ent of entitiesById.values()) {
    ent.idf = Math.log(1 + (docCount - ent.df + 0.5) / (ent.df + 0.5)) + 0.25;
  }
  for (const con of conceptsById.values()) {
    con.idf = Math.log(1 + (docCount - con.df + 0.5) / (con.df + 0.5)) + 0.2;
  }
  const bm25Idf = new Map<string, number>();
  for (const [term, df] of bm25Df) {
    bm25Idf.set(term, Math.log(1 + (docCount - df + 0.5) / (df + 0.5)) + 0.2);
  }
  const rareCharIdf = new Map<string, number>();
  if (docCount >= 6) {
    const maxRareDf = Math.max(1, Math.floor(docCount * 0.14));
    for (const [ch, df] of charDf) {
      if (df >= 1 && df <= maxRareDf) {
        rareCharIdf.set(ch, Math.log(1 + (docCount - df + 0.5) / (df + 0.5)));
      }
    }
  }
  const singleIdf = new Map<string, number>();
  let maxSingleIdf = 0;
  for (const [w, df] of singleDf) {
    const idf = Math.log(1 + (docCount - df + 0.5) / (df + 0.5));
    singleIdf.set(w, idf);
    if (idf > maxSingleIdf) maxSingleIdf = idf;
  }

  // 补齐每篇文档的概念范数、非 Hub 列表与稀有语素权重，并累计 1-hop 共现频次
  const maxHubEntDf = Math.max(2, Math.floor(docCount * 0.42));
  const maxHubConDf = Math.max(3, Math.floor(docCount * 0.50));
  const pairCooc = new Map<string, number>();

  for (let i = 0; i < indexedDocs.length; i++) {
    const d = indexedDocs[i]!;
    let normSq = 0;
    for (const [cid, strength] of d.conceptStrengths) {
      const con = conceptsById.get(cid);
      const scale = 0.65 * Math.min(2.2, Math.pow(Math.max(0.1, con?.idf ?? 1.0), 0.88));
      const w = strength * scale;
      normSq += w * w;
      if (!con || con.df <= maxHubConDf) d.nonHubConcepts.push(cid);
    }
    d.conceptNormSq = normSq;

    for (const entId of d.entityStrengths.keys()) {
      const ent = entitiesById.get(entId);
      if (!ent || ent.df <= maxHubEntDf) d.nonHubEntities.push(entId);
    }

    if (rareCharIdf.size > 0) {
      const buckets = docCharBuckets[i]!;
      for (const ch of buckets.headChars) {
        if (rareCharIdf.has(ch)) d.rareCharWeights.set(ch, 1.3);
      }
      for (const ch of buckets.bodyChars) {
        if (rareCharIdf.has(ch) && !d.rareCharWeights.has(ch)) d.rareCharWeights.set(ch, 0.85);
      }
    }

    // 统计实体<->实体、实体<->概念的同条目共现
    const nodes = [...d.nonHubEntities, ...d.nonHubConcepts];
    if (nodes.length >= 2 && nodes.length <= 16) {
      for (let a = 0; a < nodes.length; a++) {
        for (let b = a + 1; b < nodes.length; b++) {
          const u = nodes[a]!;
          const v = nodes[b]!;
          const key = u < v ? `${u}\u0001${v}` : `${v}\u0001${u}`;
          pairCooc.set(key, (pairCooc.get(key) ?? 0) + 1);
        }
      }
    }
  }

  // 构建 1-hop 正向 PMI 共现图（严格要求共现 >= 2 且 PMI > 0.15）
  const cooccurrenceEdges = new Map<string, AlgoGraphEdge[]>();
  const pushEdge = (src: string, dst: string, weight: number) => {
    const kind: 'entity' | 'concept' = dst.startsWith('concept:') ? 'concept' : 'entity';
    let list = cooccurrenceEdges.get(src);
    if (!list) {
      list = [];
      cooccurrenceEdges.set(src, list);
    }
    list.push({ sourceId: src, targetId: dst, targetKind: kind, weight });
  };

  if (docCount >= 3) {
    for (const [pairKey, cooc] of pairCooc) {
      if (cooc < 2) continue;
      const sep = pairKey.indexOf('\u0001');
      const u = pairKey.slice(0, sep);
      const v = pairKey.slice(sep + 1);
      const dfU = u.startsWith('concept:') ? (conceptsById.get(u)?.df ?? 0) : (entitiesById.get(u)?.df ?? 0);
      const dfV = v.startsWith('concept:') ? (conceptsById.get(v)?.df ?? 0) : (entitiesById.get(v)?.df ?? 0);
      if (dfU <= 0 || dfV <= 0) continue;
      const pmi = Math.log((cooc * docCount) / (dfU * dfV));
      if (pmi <= 0.15) continue;
      const normPmi = clamp01(pmi / Math.max(0.5, -Math.log(cooc / docCount)));
      const support = Math.min(1, cooc / 4);
      const weight = round4(clamp01(normPmi * (0.55 + 0.45 * support)));
      if (weight <= 0.05) continue;
      pushEdge(u, v, weight);
      pushEdge(v, u, weight);
    }
    for (const [src, edges] of cooccurrenceEdges) {
      const cap = src.startsWith('concept:') ? 10 : 8;
      edges.sort((a, b) => b.weight - a.weight);
      if (edges.length > cap) edges.length = cap;
    }
  }

  const built: CachedAlgoPool = {
    cacheKey,
    docCount,
    maxFloor,
    entitiesById,
    aliasToEntityId,
    entitySurfacesByFirstChar,
    conceptsById,
    cooccurrenceEdges,
    bm25Idf,
    bm25Df,
    rareCharIdf,
    singleIdf,
    singleDf,
    maxSingleIdf,
    segmenterUsed,
    avgHeadLen: Math.max(1, totalHeadLen / docCount),
    avgBodyLen: Math.max(1, totalBodyLen / docCount),
    indexedDocs,
  };

  if (algoPoolLru.size >= ALGO_POOL_LRU_MAX) {
    const oldest = algoPoolLru.keys().next().value;
    if (oldest) algoPoolLru.delete(oldest);
  }
  algoPoolLru.set(cacheKey, built);
  return built;
}

function mergeMax(map: Map<string, number>, key: string, val: number): void {
  if (val <= 0) return;
  const prev = map.get(key) ?? 0;
  if (val > prev) map.set(key, val);
}

function computeHubDamp(df: number, totalDocs: number, isConcept: boolean): number {
  if (totalDocs < 6 || df <= 0) return 1.0;
  const r = df / totalDocs;
  if (!isConcept) {
    if (r <= 0.22) return 1.0;
    if (r <= 0.45) return 1.0 - 0.72 * ((r - 0.22) / 0.23);
    return Math.max(0.04, 0.28 * Math.exp(-7.0 * (r - 0.45)));
  }
  if (r <= 0.30) return 1.0;
  if (r <= 0.55) return 1.0 - 0.65 * ((r - 0.30) / 0.25);
  return Math.max(0.08, 0.35 * Math.exp(-5.0 * (r - 0.55)));
}

export interface RunStarMemAlgoRecallOptions {
  archive: StarMemArchive;
  docs: readonly StarMemVectorDoc[];
  currentInput: string;
  recentTurns?: readonly StarMemAlgoQueryTurn[];
  locationHint?: string;
  situationHint?: string;
  excludeNames?: readonly string[];
  /** 当前在场角色（默认取档案舞台在场名单）：单字与联想词命中在场角色自己的记忆时才放行 */
  presentNames?: readonly string[];
  topK?: number;
  expandHistory?: boolean;
  minScore?: number;
}

/**
 * 在已通过星忆防开天眼场景过滤（`filterStarMemVectorDocsForScene`）的候选池上执行 0ms 零 LLM 五通道混合召回。
 */
export function runStarMemHybridAlgoRecall(opts: RunStarMemAlgoRecallOptions): StarMemAlgoRecallResult {
  const t0 = typeof performance !== 'undefined' ? performance.now() : Date.now();
  const currentInput = String(opts.currentInput ?? '').trim();
  const docs = opts.docs;
  if (docs.length === 0 || !currentInput) {
    return {
      scores: new Map(),
      hits: [],
      intent: 'chitchat',
      isChitchat: true,
      matchedEntities: [],
      matchedConcepts: [],
      elapsedMs: 0,
    };
  }

  const excludedNames = opts.excludeNames ?? [];
  const excludedSet = new Set(excludedNames.map(normalizeSurface).filter((s) => s.length >= 2));
  const pool = getOrBuildAlgoPool(opts.archive, docs, excludedNames);

  const entityWeights = new Map<string, number>();
  const conceptWeights = new Map<string, number>();
  const bm25TermWeights = new Map<string, number>();

  // 1. 解析玩家本轮主输入（权重 1.0，BM25 剥离实体跨度保持正交）
  const normCur = normalizeSurface(currentInput);
  const curEnts = matchPoolEntities(normCur, pool.entitySurfacesByFirstChar, pool.aliasToEntityId);
  const curCons = matchConceptSlots(normCur);
  const curTokens = tokenizeForBm25(maskEntitySpans(normCur, curEnts), excludedSet);

  for (const m of curEnts) mergeMax(entityWeights, m.entityId, 1.0);
  for (const [cid, count] of curCons) {
    mergeMax(conceptWeights, cid, Math.min(1.15, 1.0 + 0.08 * Math.max(0, count - 1)));
  }
  for (const tok of curTokens) mergeMax(bm25TermWeights, tok, 1.0);

  const uniqueCurTokenCount = new Set(curTokens).size;
  const singleDfCap = pool.segmenterUsed ? 0.35 : 0.14;
  const qSingles: Array<{ w: string; idf: number }> = extractSingleContentWords(
    maskSurfaces(maskEntitySpans(normCur, curEnts), [...excludedSet]),
  )
    .map((w) => ({ w, df: pool.singleDf.get(w) ?? 0 }))
    .filter((x) => x.df > 0 && (pool.docCount < 6 || x.df / pool.docCount <= singleDfCap))
    .map((x) => ({ w: x.w, idf: pool.singleIdf.get(x.w) ?? 0 }));
  const hasCoreference =
    COREFERENCE_CUE_RE.test(currentInput) ||
    (PRONOUN_FOLLOWUP_RE.test(currentInput) && (uniqueCurTokenCount >= 2 || /[？?吗呢没]/.test(currentInput)));
  const enumerate = opts.expandHistory !== false && asksForHistory(currentInput);
  const hasRetrospective = enumerate || TEMPORAL_RETROSPECTIVE_RE.test(currentInput);
  const hasDirectSignal = curEnts.length > 0 || curCons.size > 0 || hasCoreference || enumerate;
  const recentScale = hasDirectSignal ? 1.0 : 0.2;
  const isChitchat = !hasDirectSignal && uniqueCurTokenCount <= 2 && qSingles.length === 0;

  // 在场角色：单字与联想词只唤醒与当前在场角色有关的记忆（当面触景生情），玩家不点名也能想起来
  const presentNorm = new Set(
    (opts.presentNames ?? opts.archive.stage.present)
      .map(normalizeSurface)
      .filter((n) => n.length >= 2 && !excludedSet.has(n)),
  );
  const presentEntityIds = new Set<string>();
  for (const n of presentNorm) {
    const id = pool.aliasToEntityId.get(n);
    if (id) presentEntityIds.add(id);
  }
  const isLinkedToPresent = (d: IndexedAlgoDoc): boolean => {
    if (d.doc.owner && presentNorm.has(normalizeSurface(d.doc.owner))) return true;
    for (const id of presentEntityIds) if (d.entityStrengths.has(id)) return true;
    return false;
  };

  // 2. 近 2 轮对话指代补全（受 recentScale 与超长 AI 回复开方阻尼双重门控）
  const recentTurns = (opts.recentTurns ?? []).filter((t) => t && t.text && t.text.trim()).slice(-2);
  if (recentTurns.length > 0) {
    const pureCoref = hasCoreference && curEnts.length === 0;
    const baseScales =
      recentTurns.length === 1
        ? [pureCoref ? 0.78 : 0.45]
        : [pureCoref ? 0.48 : 0.25, pureCoref ? 0.78 : 0.45];

    for (let i = 0; i < recentTurns.length; i++) {
      const turnNorm = normalizeSurface(recentTurns[i]!.text);
      const tw = baseScales[i]! * recentScale;
      if (tw <= 0.01) continue;

      const tEnts = matchPoolEntities(turnNorm, pool.entitySurfacesByFirstChar, pool.aliasToEntityId);
      for (const m of tEnts) mergeMax(entityWeights, m.entityId, tw);

      const tCons = matchConceptSlots(turnNorm);
      const conLenDamp = Math.min(1, 300 / Math.max(300, turnNorm.length));
      const cw = tw * 0.85 * Math.max(0.2, Math.sqrt(conLenDamp));
      for (const cid of tCons.keys()) mergeMax(conceptWeights, cid, cw);

      const lenDamp = Math.min(1, 60 / Math.max(60, turnNorm.length));
      const bmFactor = hasCoreference
        ? pureCoref
          ? 0.65 * Math.max(0.18, Math.sqrt(lenDamp))
          : 0.34 * lenDamp
        : 0.28 * lenDamp;
      const bw = tw * bmFactor;
      if (bw > 0.02) {
        const tToks = tokenizeForBm25(maskEntitySpans(turnNorm, tEnts), excludedSet);
        for (const tok of tToks) mergeMax(bm25TermWeights, tok, bw);
      }
    }
  }

  // 3. 舞台地点与当前态势温和锚点（仅在本轮非纯闲聊时启用，防止日常寒暄误召回）
  if (!isChitchat && hasDirectSignal) {
    const locNorm = normalizeSurface(opts.locationHint ?? '');
    if (locNorm) {
      for (const m of matchPoolEntities(locNorm, pool.entitySurfacesByFirstChar, pool.aliasToEntityId)) {
        mergeMax(entityWeights, m.entityId, 0.25);
      }
      for (const tok of tokenizeForBm25(locNorm, excludedSet)) {
        mergeMax(bm25TermWeights, tok, 0.18);
      }
    }
    const sitNorm = normalizeSurface((opts.situationHint ?? '').slice(0, 120));
    if (sitNorm && curEnts.length === 0 && hasCoreference) {
      for (const m of matchPoolEntities(sitNorm, pool.entitySurfacesByFirstChar, pool.aliasToEntityId)) {
        mergeMax(entityWeights, m.entityId, 0.32);
      }
    }
  }

  // 4. 1-hop 正向 PMI 共现图谱扩散（严格单跳，跳过直接命中节点保持正交）
  const graphTargetWeights = new Map<string, number>();
  const maxGraphW = hasDirectSignal ? 1.2 : Math.min(1.2, recentScale * 0.45);
  const propagate = (srcId: string, qW: number, conf: number, damp: number) => {
    const edges = pool.cooccurrenceEdges.get(srcId);
    if (!edges) return;
    for (const edge of edges) {
      if (edge.targetKind === 'entity' && entityWeights.has(edge.targetId)) continue;
      if (edge.targetKind === 'concept' && conceptWeights.has(edge.targetId)) continue;
      const w = qW * edge.weight * conf * damp;
      if (w <= 0) continue;
      graphTargetWeights.set(edge.targetId, Math.min(maxGraphW, (graphTargetWeights.get(edge.targetId) ?? 0) + w));
    }
  };

  for (const [entId, qW] of entityWeights) {
    const ent = pool.entitiesById.get(entId);
    propagate(entId, qW, ent?.confidence ?? 0.7, computeHubDamp(ent?.df ?? 0, pool.docCount, false));
  }
  const zeroEnt = entityWeights.size === 0;
  for (const [conId, qW] of conceptWeights) {
    const con = pool.conceptsById.get(conId);
    const damp = zeroEnt ? 1.0 : computeHubDamp(con?.df ?? 0, pool.docCount, true);
    propagate(conId, qW, 0.68, 0.62 * damp);
  }

  // 5. 0ms 查询意图路由
  let strongEntityCount = 0;
  for (const w of entityWeights.values()) {
    if (w >= 0.45) strongEntityCount++;
  }
  let intent: StarMemAlgoQueryIntent = 'standard';
  if (isChitchat) intent = 'chitchat';
  else if (hasRetrospective) intent = 'temporal_retrospective';
  else if (strongEntityCount >= 2) intent = 'multi_entity';
  else if (entityWeights.size === 0 && (conceptWeights.size > 0 || hasCoreference)) intent = 'abstract_zero_entity';

  // 预计算各激活通道分母与饱和度参数
  const active = {
    entity: entityWeights.size > 0,
    bm25: bm25TermWeights.size > 0,
    concept: conceptWeights.size > 0,
    graph: graphTargetWeights.size > 0,
  };

  let qEntDenom = 0;
  let maxEntWq = 0;
  const qEntities: Array<{ id: string; wq: number; idf: number; wIdf: number }> = [];
  for (const [id, wq] of entityWeights) {
    if (wq > maxEntWq) maxEntWq = wq;
    const ent = pool.entitiesById.get(id);
    const idf = ent?.idf ?? 1.0;
    const wIdf = wq * (ent?.confidence ?? 0.75) * idf;
    qEntDenom += wIdf;
    qEntities.push({ id, wq, idf, wIdf });
  }

  let qConNormSq = 0;
  let maxConWq = 0;
  const qConcepts: Array<{ id: string; wq: number; qVal: number; dScale: number; dfRatio: number }> = [];
  for (const [id, wq] of conceptWeights) {
    const con = pool.conceptsById.get(id);
    // 候选池里一条都没有的概念不可能命中任何条目，只会稀释余弦分母，直接跳过
    if (!con || con.df <= 0) continue;
    if (wq > maxConWq) maxConWq = wq;
    const dScale = 0.65 * Math.min(2.2, Math.pow(Math.max(0.1, con?.idf ?? 1.0), 0.88));
    const qVal = wq * dScale;
    qConNormSq += qVal * qVal;
    qConcepts.push({ id, wq, qVal, dScale, dfRatio: (con?.df ?? 0) / pool.docCount });
  }
  const regQueryConNorm = Math.sqrt(qConNormSq + 0.05 * Math.max(0.0025, maxConWq * maxConWq));

  let maxGraphWg = 0;
  let graphMass = 0;
  let expectedBgGraph = 0;
  const qGraphs: Array<{ id: string; wg: number; wf: number }> = [];
  for (const [id, wg] of graphTargetWeights) {
    if (wg > maxGraphWg) maxGraphWg = wg;
    const ent = pool.entitiesById.get(id);
    const con = ent ? undefined : pool.conceptsById.get(id);
    const idf = ent?.idf ?? con?.idf ?? 1.0;
    const df = ent?.df ?? con?.df ?? 1;
    const wf = wg * Math.min(1.5, Math.max(0.55, idf / 2.2));
    graphMass += wf;
    expectedBgGraph += wf * (df / pool.docCount);
    qGraphs.push({ id, wg, wf });
  }
  const effGraphTau =
    qGraphs.length === 0 ? 0.65 : Math.max(0.65, 0.65 * (0.62 + 0.22 * Math.sqrt(graphMass)) + 1.6 * expectedBgGraph);

  let bm25Mass = 0;
  let maxBm25Wq = 0;
  let expectedBgBm25 = 0;
  const maxCorpusIdf = Math.log(1 + (pool.docCount - 0.5) / 1.5) + 0.2;
  const qBm25Terms: Array<{ term: string; wqIdf: number; isDirect: boolean; isShortBigram: boolean }> = [];
  for (const [term, wq] of bm25TermWeights) {
    if (wq > maxBm25Wq) maxBm25Wq = wq;
    bm25Mass += wq * wq;
    const idf = pool.bm25Idf.get(term);
    if (idf && idf > 0) {
      const df = pool.bm25Df.get(term) ?? 1;
      const dfRatio = df / pool.docCount;
      let spec = 1.0;
      if (pool.docCount >= 8 && recentScale >= 1.0 && wq >= 0.8 && maxCorpusIdf > 0) {
        const rarity = clamp01(idf / maxCorpusIdf);
        if (rarity > 0.55) spec = 1 + 0.85 * Math.pow((rarity - 0.55) / 0.45, 1.35);
        if (bm25Mass > 15 && dfRatio > 0.35) spec *= Math.max(0.35, 1 - (dfRatio - 0.35) * 1.4);
      }
      const wqIdf = wq * idf * spec;
      expectedBgBm25 += wqIdf * dfRatio * 1.55;
      qBm25Terms.push({
        term,
        wqIdf,
        isDirect: wq >= 0.8,
        isShortBigram: term.length === 2 && !/[a-z0-9]/i.test(term),
      });
    }
  }
  const effBm25Tau =
    isChitchat || bm25Mass <= 0
      ? 4.6
      : Math.max(
          4.6 * Math.min(1.35, Math.max(0.45, 0.42 + 0.09 * bm25Mass)),
          2.3 + 2.1 * expectedBgBm25,
        );

  // 稀有语素辅助查询集（仅非闲聊的主输入非实体汉字）
  const qRareChars: Array<{ ch: string; idf: number }> = [];
  if (active.bm25 && !isChitchat && pool.rareCharIdf.size > 0) {
    const masked = maskEntitySpans(normCur, curEnts);
    const seenRare = new Set<string>();
    for (let ci = 0; ci < masked.length; ci++) {
      const ch = masked[ci]!;
      if (seenRare.has(ch) || !isCjkChar(ch)) continue;
      seenRare.add(ch);
      // 代词、虚词、量词与「狗东西 / 像条狗一样」这类搭配里的字不算稀有线索
      if (SINGLE_WORD_STOP.has(ch) || isGuardedSingle(masked, ci, ch)) continue;
      const idf = pool.rareCharIdf.get(ch);
      if (idf && idf > 0) qRareChars.push({ ch, idf });
    }
  }

  const baseW = {
    entity: intent === 'multi_entity' ? 0.385 : 0.35,
    bm25: intent === 'abstract_zero_entity' ? 0.336 : intent === 'temporal_retrospective' ? 0.324 : 0.30,
    concept: intent === 'abstract_zero_entity' ? 0.264 : intent === 'temporal_retrospective' ? 0.224 : 0.20,
    graph: intent === 'abstract_zero_entity' ? 0.192 : intent === 'multi_entity' ? 0.126 : 0.15,
  };
  const useCap = !isChitchat;
  const chanW = {
    entity: active.entity ? baseW.entity * (useCap ? clamp01(maxEntWq) : 1) : 0,
    bm25: active.bm25 ? baseW.bm25 * (useCap ? clamp01(maxBm25Wq) : 1) : 0,
    concept: active.concept ? baseW.concept * (useCap ? clamp01(maxConWq) : 1) : 0,
    graph: active.graph ? baseW.graph * (useCap ? clamp01(maxGraphWg * 1.6) : 1) : 0,
  };
  const activeWeightSum = chanW.entity + chanW.bm25 + chanW.concept + chanW.graph;

  interface RawCandidate {
    idxDoc: IndexedAlgoDoc;
    entityScore: number;
    bm25Score: number;
    conceptScore: number;
    graphScore: number;
    priorScore: number;
    coreRelevance: number;
    rawFinal: number;
    channels: string[];
  }

  const candidates: RawCandidate[] = [];
  const K1 = 1.45;
  const isRelHistoryQuery =
    hasRetrospective ||
    conceptWeights.has('concept:关系情感') ||
    conceptWeights.has('concept:背叛猜忌') ||
    conceptWeights.has('concept:交易承诺') ||
    /(?:为什么|为何|怎么会|当初怎么).*(?:信|讨厌|恨|防|戒备|护着|疏远|亲近|改观|和好|闹翻)/.test(currentInput);

  for (let i = 0; i < pool.indexedDocs.length; i++) {
    const d = pool.indexedDocs[i]!;

    // 通道 1：实体分 + 多实体同场协调
    let entityScore = 0;
    let matchedEntCount = 0;
    let matchedStrongEntCount = 0;
    let matchedStrengthSum = 0;
    let matchedIdfSum = 0;
    if (active.entity && d.entityStrengths.size > 0) {
      let num = 0;
      let maxHitWq = 0;
      for (const qe of qEntities) {
        const md = d.entityStrengths.get(qe.id);
        if (md === undefined) continue;
        matchedEntCount++;
        if (qe.wq >= 0.45) matchedStrongEntCount++;
        if (qe.wq > maxHitWq) maxHitWq = qe.wq;
        num += qe.wIdf * md;
        matchedStrengthSum += md;
        matchedIdfSum += qe.idf;
      }
      if (num > 0) {
        entityScore = clamp01(Math.min(1, maxHitWq) * (num / (qEntDenom + 0.48)));
      }
    }

    // 通道 2：多字段 BM25F
    let bm25Score = 0;
    let rawBm25 = 0;
    let directHits = 0;
    let directStrong = false;
    if (active.bm25 && qBm25Terms.length > 0) {
      const headNormFactor = 1 - 0.45 + 0.45 * (d.headLen / pool.avgHeadLen);
      const bodyNormFactor = 1 - 0.62 + 0.62 * (d.bodyLen / pool.avgBodyLen);
      for (const qt of qBm25Terms) {
        const tfH = d.headTf.get(qt.term) ?? 0;
        const tfB = d.bodyTf.get(qt.term) ?? 0;
        if (tfH === 0 && tfB === 0) continue;
        if (qt.isDirect) {
          directHits++;
          if (!qt.isShortBigram) directStrong = true;
        }
        const pseudoTf = (tfH > 0 ? 2.4 * (tfH / headNormFactor) : 0) + (tfB > 0 ? tfB / bodyNormFactor : 0);
        rawBm25 += qt.wqIdf * ((pseudoTf * (K1 + 1)) / (pseudoTf + K1));
      }
    }

    // 通道 3：10 组叙事概念槽 L2 平滑余弦
    let conceptScore = 0;
    let matchedConCount = 0;
    if (active.concept && qConNormSq > 0 && d.conceptStrengths.size > 0) {
      let dot = 0;
      let maxHitWq = 0;
      let minDfRatio = 1;
      for (const qc of qConcepts) {
        const md = d.conceptStrengths.get(qc.id);
        if (md === undefined) continue;
        matchedConCount++;
        if (qc.wq > maxHitWq) maxHitWq = qc.wq;
        if (qc.dfRatio < minDfRatio) minDfRatio = qc.dfRatio;
        dot += qc.qVal * (md * qc.dScale);
      }
      if (dot > 0) {
        let cos = dot / (regQueryConNorm * Math.sqrt(d.conceptNormSq + 0.05));
        if (pool.docCount >= 10 && minDfRatio >= 0.30) {
          const ceiling = Math.max(0.45, Math.min(0.60, 0.72 - 0.42 * minDfRatio));
          if (cos > ceiling) cos = ceiling;
        }
        conceptScore = clamp01(cos * Math.min(1, maxHitWq));
      }
    }

    // 通道 4：1-hop 共现图谱
    let graphScore = 0;
    if (active.graph && qGraphs.length > 0) {
      let rawG = 0;
      let maxHitWg = 0;
      for (const qg of qGraphs) {
        const md = d.entityStrengths.get(qg.id) ?? d.conceptStrengths.get(qg.id);
        if (md === undefined) continue;
        if (qg.wg > maxHitWg) maxHitWg = qg.wg;
        rawG += qg.wf * md;
      }
      if (rawG > 0) {
        graphScore = clamp01(Math.min(1, maxHitWg * 1.6) * (rawG / (rawG + effGraphTau)));
      }
    }

    // 稀有语素协同加分（需 >=2 个稀有字命中，或已有其他通道支撑）
    if (qRareChars.length > 0 && d.rareCharWeights.size > 0) {
      let rHits = 0;
      let rRaw = 0;
      for (const rc of qRareChars) {
        const fw = d.rareCharWeights.get(rc.ch);
        if (fw !== undefined) {
          rHits++;
          rRaw += rc.idf * fw * 0.28;
        }
      }
      if (rHits >= 2 || (rHits === 1 && (rawBm25 > 0 || entityScore > 0 || conceptScore > 0 || graphScore > 0))) {
        rawBm25 += Math.min(2.5, rRaw);
      }
    }

    // 单字实义词 + 隐藏联想词：命中在场角色自己的记忆时单独放行；没有在场关联时只给字面通道一点弱加分
    let sceneScore = 0;
    if (!isChitchat) {
      let singleHits = 0;
      let singleIdfSum = 0;
      for (const qs of qSingles) {
        if (d.singleWords.has(qs.w)) {
          singleHits++;
          singleIdfSum += qs.idf;
        }
      }
      let cueHit = false;
      if (d.cueConcepts.size > 0) {
        for (const [cid, w] of conceptWeights) {
          if (w >= 0.8 && d.cueConcepts.has(cid)) {
            cueHit = true;
            break;
          }
        }
      }
      if (!cueHit && d.cueTokens.size > 0) {
        for (const t of curTokens) {
          if (d.cueTokens.has(t)) {
            cueHit = true;
            break;
          }
        }
      }
      if (singleHits > 0 || cueHit) {
        if (isLinkedToPresent(d)) {
          const rarity = pool.maxSingleIdf > 0 ? clamp01(singleIdfSum / pool.maxSingleIdf) : 0;
          sceneScore = clamp01(singleHits > 0 ? 0.5 + 0.4 * rarity : 0.45 + 0.3 * conceptScore);
        }
      }
    }
    if (rawBm25 > 0) {
      bm25Score = clamp01(rawBm25 / (rawBm25 + effBm25Tau));
      if (recentScale < 1.0 && !isChitchat && !directStrong) {
        if (directHits === 1) bm25Score *= 0.42;
        else if (directHits === 0) bm25Score *= 0.65;
      }
    }

    // 通道 5：叙事先验（章节/因果时间线/关系演变/角色亲历优先，时间回溯查询自动关闭近期偏置）
    const salience =
      d.doc.kind === 'chapter'
        ? 0.92
        : d.doc.kind === 'thread'
          ? 0.74
          : d.doc.kind === 'timeline'
          ? 0.68
          : d.doc.kind === 'rel-change'
            ? 0.66
            : d.doc.kind === 'char-mem' || d.doc.kind === 'knowing'
              ? 0.58
              : 0.42;
    const floorAge = Math.max(0, pool.maxFloor - d.doc.floor);
    const recency = hasRetrospective ? 0.5 : Math.pow(0.5, floorAge / 60);
    const priorScore = clamp01(0.62 * salience + 0.38 * recency);

    const weightedRel =
      activeWeightSum > 0
        ? clamp01(
            (chanW.entity * entityScore +
              chanW.bm25 * bm25Score +
              chanW.concept * conceptScore +
              chanW.graph * graphScore) /
              activeWeightSum,
          )
        : 0;
    const maxChan = Math.max(entityScore, bm25Score, conceptScore, graphScore);
    const singleFloor = !isChitchat && maxChan >= 0.34 ? maxChan * 0.42 : 0;
    const coreRelevance = clamp01(Math.max(weightedRel, singleFloor, sceneScore * 0.55));

    let resonantCount = 0;
    const channels: string[] = [];
    if (sceneScore > 0) channels.push('联想');
    if (entityScore >= 0.22) {
      resonantCount++;
      channels.push('实体');
    }
    if (bm25Score >= 0.22) {
      resonantCount++;
      channels.push('字面');
    }
    if (conceptScore >= 0.22) {
      resonantCount++;
      channels.push('概念');
    }
    if (graphScore >= 0.22) {
      resonantCount++;
      channels.push('图谱');
    }

    const resonanceMult = resonantCount >= 2 ? 1.12 : 1.0;
    let coordBonus = 0;
    if (!isChitchat && coreRelevance >= 0.16) {
      if (qEntities.length >= 2 && matchedEntCount >= 2) {
        const avgStr = matchedStrengthSum / matchedEntCount;
        const avgIdf = Math.min(1.28, matchedIdfSum / (matchedEntCount * 1.8));
        const cov = Math.min(1, matchedEntCount / Math.min(qEntities.length, 4));
        const strongScale = matchedStrongEntCount >= 2 ? 1.0 : 0.55;
        coordBonus = Math.min(0.15, (0.05 * (matchedEntCount - 1) + 0.04 * cov) * (0.5 + 0.5 * avgStr) * avgIdf * strongScale);
      } else if (matchedEntCount >= 1 && matchedConCount >= 1) {
        coordBonus = Math.min(0.04, 0.035 * conceptScore);
      }
      if (d.doc.kind === 'rel-change' && isRelHistoryQuery && (matchedEntCount >= 1 || bm25Score >= 0.18)) {
        coordBonus = Math.min(0.16, coordBonus + 0.06);
      }
    }

    const boosted = clamp01(coreRelevance * resonanceMult + coordBonus);
    const rawFinal = coreRelevance > 0 ? clamp01(boosted * (0.88 + 0.12 * priorScore) + 0.02 * priorScore) : 0;

    candidates.push({
      idxDoc: d,
      entityScore,
      bm25Score,
      conceptScore,
      graphScore,
      priorScore,
      coreRelevance,
      rawFinal,
      channels,
    });
  }

  // 严守闲聊闸门：纯寒暄无实质线索直接不召回
  const baseGate = isChitchat ? 0.52 : 0.20;
  const stage1Seeds = candidates
    .filter((c) => c.coreRelevance >= baseGate && c.rawFinal >= baseGate + 0.04)
    .sort((a, b) => b.rawFinal - a.rawFinal)
    .slice(0, 5);

  // Stage 2 叙事弧线邻接内聚抬升：高置信种子前后 4 楼内共享非 Hub 实体或概念的因果相邻条目温和提权
  if (!isChitchat && stage1Seeds.length > 0) {
    const seeds=new Set(stage1Seeds);
    const neighbours=graphNeighbours(opts.archive,candidates.map(c=>c.idxDoc.doc.docKey),candidates.map(c=>seeds.has(c)?c.rawFinal:0));
    const topSeedScore = Math.max(0.01, stage1Seeds[0]!.rawFinal);
    for (const [idx,c] of candidates.entries()) {
      if (c.rawFinal <= 0.08) continue;
      let arcBoost = neighbours[idx]! * 0.12;
      if(arcBoost>0) c.channels.push('事件关联');
      for (let s = 0; s < stage1Seeds.length; s++) {
        const seed = stage1Seeds[s]!;
        const dist = Math.abs(c.idxDoc.doc.floor - seed.idxDoc.doc.floor);
        if (dist === 0 || dist > 4) continue;
        const sharesEnt = seed.idxDoc.nonHubEntities.some((eid) => c.idxDoc.entityStrengths.has(eid));
        const sharesCon = !sharesEnt && seed.idxDoc.nonHubConcepts.some((cid) => c.idxDoc.conceptStrengths.has(cid));
        if (sharesEnt || sharesCon) {
          const prox = dist <= 1 ? 0.08 : dist <= 2 ? 0.05 : 0.025;
          const seedW = (seed.rawFinal / topSeedScore) * (1 / (1 + 0.35 * s));
          arcBoost = Math.max(arcBoost, prox * seedW * (sharesEnt ? 1.0 : 0.7));
        }
      }
      if (arcBoost > 0) {
        c.rawFinal = clamp01(c.rawFinal + arcBoost);
        if (!c.channels.includes('弧线')) c.channels.push('弧线');
      }
    }
  }

  // 分数校准映射：将通过门控的多路混合得分平滑校准至星忆统一的 [0, 1] 语义阈值区间（默认 0.42 门槛开箱即用）
  const targetGate = Math.max(0.18, Math.min(0.85, opts.minScore ?? 0.42));
  const scores = new Map<string, number>();
  const passing: Array<RawCandidate & { calibrated: number }> = [];

  for (const c of candidates) {
    if (c.coreRelevance < baseGate || c.rawFinal < baseGate + 0.03) continue;
    const span = Math.max(0.1, 1 - baseGate);
    const normAbove = clamp01((c.rawFinal - baseGate) / span);
    const calibrated = round4(clamp01(targetGate + (0.96 - targetGate) * Math.pow(normAbove, 0.72)));
    scores.set(c.idxDoc.doc.docKey, calibrated);
    passing.push({ ...c, calibrated });
  }

  passing.sort((a, b) => b.calibrated - a.calibrated || b.idxDoc.doc.floor - a.idxDoc.doc.floor);

  // MMR Bigram Jaccard 相似去重排序用于明细与 TopK 精选
  const reqTopK = Math.max(0, Math.min(64, opts.topK ?? 6));
  const topK = Math.max(8, Math.min(128, reqTopK * 2));
  const selected: Array<RawCandidate & { calibrated: number }> = [];
  for (const cand of passing) {
    if (selected.length >= topK) break;
    if (selected.some((sel) => bigramJaccard(sel.idxDoc.bigrams, cand.idxDoc.bigrams) >
      (enumerate && sel.idxDoc.doc.floor !== cand.idxDoc.doc.floor ? 0.9 : 0.6))) {
      scores.set(cand.idxDoc.doc.docKey, round4(cand.calibrated * 0.78));
      continue;
    }
    selected.push(cand);
  }

  const hits: StarMemAlgoRecallHit[] = selected.slice(0, Math.max(12, reqTopK)).map((c) => ({
    docKey: c.idxDoc.doc.docKey,
    kind: c.idxDoc.doc.kind,
    floor: c.idxDoc.doc.floor,
    preview: c.idxDoc.doc.text.slice(0, 68),
    entityScore: round4(c.entityScore),
    bm25Score: round4(c.bm25Score),
    conceptScore: round4(c.conceptScore),
    graphScore: round4(c.graphScore),
    priorScore: round4(c.priorScore),
    finalScore: c.calibrated,
    channels: c.channels.length > 0 ? c.channels : ['字面'],
  }));

  const matchedEntities = [...entityWeights.entries()]
    .filter(([, w]) => w >= 0.3)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 6)
    .map(([id]) => pool.entitiesById.get(id)?.canonical ?? id.replace(/^ent:/, ''));

  const matchedConcepts = [...conceptWeights.entries()]
    .filter(([, w]) => w >= 0.3)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 4)
    .map(([id]) => pool.conceptsById.get(id)?.label ?? id.replace(/^concept:/, ''));

  const t1 = typeof performance !== 'undefined' ? performance.now() : Date.now();
  return {
    scores,
    hits,
    intent,
    isChitchat,
    matchedEntities,
    matchedConcepts,
    elapsedMs: Math.max(0, Math.round((t1 - t0) * 10) / 10),
  };
}

/**
 * 将「零 LLM 五通道混合算法分」与「外部 Embedding/Rerank 向量语义分」做双擎校准融合：
 * - 两路同时命中（共振）时获得最高排名与协同增益；
 * - 单路强命中（如算法抓住罕见专名/共现图，或向量抓住深层跨语言隐喻）各自保留高分不互相拖后腿。
 */
export function fuseAlgoAndVectorScores(
  algoScores: ReadonlyMap<string, number>,
  vectorScores: ReadonlyMap<string, number>,
): Map<string, number> {
  if (vectorScores.size === 0) return new Map(algoScores);
  if (algoScores.size === 0) return new Map(vectorScores);
  const out = new Map<string, number>();
  const keys = new Set<string>([...algoScores.keys(), ...vectorScores.keys()]);
  for (const k of keys) {
    const a = algoScores.get(k) ?? 0;
    const v = vectorScores.get(k) ?? 0;
    if (a > 0 && v > 0) {
      const top = Math.max(a, v);
      const low = Math.min(a, v);
      out.set(k, round4(clamp01(top * 0.72 + low * 0.28 + 0.06)));
    } else {
      out.set(k, round4(Math.max(a * 0.94, v)));
    }
  }
  return out;
}
