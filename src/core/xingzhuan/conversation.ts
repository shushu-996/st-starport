/**
 * 星撰 · 星仔对话式写卡核心状态、双档引导（新手四步采访 / 熟手自由共创）、跨板块多提案与流式气泡清洗（纯逻辑层）：
 * - 彻底解除「死锁单一目标字段」与「聊构思 / 出成品机械割裂」：
 *   - 星仔始终保持自然连续对话，既可纯聊思路并附带 `<xz_options>` 可点选快捷回复胶囊，
 *     也可在同一条回复里跨板块附带 1～N 张 `<xz_field>` / `<xz_patch>` 卡片提案；
 * - 支持「新手带飞（beginner · 四步循序采访成卡）」与「熟手共创（veteran · 全卡自由漫谈与批量分拣）」双模式；
 * - 每张角色卡独立维护会话线程（IndexedDB 分表存储），内嵌提案卡与采纳状态随消息持久化，刷新或继续追问均不断片；
 * - 当早期对话累积超出预算时，自动将旧轮次提炼进 `compressedMemory`（`<task_memory>`），保留最近 6 条完整原话。
 */

import { estimateTokens } from '../text';
import type {
  XingZhuanDraft,
  XingZhuanModuleId,
  XingZhuanRegexRule,
  XingZhuanWorldEntry,
} from './cardModel';

/** 星撰顶层工作区视图：对话主舞台 | 六模块表单精修 | 整卡体检与试跑 */
export type XingZhuanWorkspaceView = 'studio' | 'form' | 'inspect';

/** 星仔共创引导档位：新手四步采访带飞 | 熟手跨板块自由共创 */
export type XingZaiCoachMode = 'beginner' | 'veteran';

/** 星仔小鱿鱼双造型标识：墨水瓶贝雷帽款 | 星空墨水执笔款 */
export type XingZaiMascotId = 'squid-inkbottle' | 'squid-star';

export function normalizeXingZaiMascotId(raw: unknown): XingZaiMascotId {
  return raw === 'squid-star' ? 'squid-star' : 'squid-inkbottle';
}

/** 兼容旧调用的意图提示（不再用于机械阻断多字段或切断对话） */
export type XingZaiDeliveryMode = 'auto' | 'discuss' | 'deliver';
export type XingZaiResolvedIntent = 'discuss' | 'deliver';

/** 新手四步成卡轨道节点 ID */
export type BeginnerStepId = 'concept' | 'persona' | 'world' | 'opening';

export interface BeginnerGuideStepMeta {
  id: BeginnerStepId;
  index: number;
  title: string;
  shortTitle: string;
  goal: string;
  starterPrompt: string;
  quickChips: readonly string[];
}

export const BEGINNER_GUIDE_STEPS: ReadonlyArray<BeginnerGuideStepMeta> = [
  {
    id: 'concept',
    index: 1,
    title: '1. 题材与定位',
    shortTitle: '题材定位',
    goal: '定下角色名字、核心反差卖点，以及玩家（{{user}}）以什么身份切入故事',
    starterPrompt: '我想从头做一张新卡，但目前只有一个模糊方向，你一步步带我定下角色定位和玩家身份吧。',
    quickChips: [
      '现代都市日常 · 熟人拉扯或同居室友',
      '西幻或架空异世 · 宿敌、师徒或契约搭档',
      '悬疑暗线或豪门博弈 · 试探与护短反差',
      '我还没想好题材，给我 3 个不俗套的脑洞挑挑',
    ],
  },
  {
    id: 'persona',
    index: 2,
    title: '2. 人物立体生境',
    shortTitle: '人物生境',
    goal: '不堆性格形容词，聊出他的日常生计、处事底线、软肋反差与外貌细节并落入人设',
    starterPrompt: '定位差不多了，带我把角色的生活日常、内在性情、冲突边界和外貌痕迹一步步聊丰满并整理成人设。',
    quickChips: [
      '先帮我想 3 种不同的日常职业与生计状态',
      '聊聊他表面看起来什么样、私下有什么软肋或嘴硬习惯',
      '按目前聊定的细节，先把角色描述初稿写出来看看',
    ],
  },
  {
    id: 'world',
    index: 3,
    title: '3. 世界与规则',
    shortTitle: '世界与规则',
    goal: '把需要按需触发的地点/背景拆进世界书，并定下文风基调与防抢话扮演红线',
    starterPrompt: '人设有了，带我看看这张卡需不需要补几条世界书背景，再定一下正文文风和防抢话规则。',
    quickChips: [
      '帮我规划 2 到 3 条最实用的蓝绿灯世界书并写出来',
      '我喜欢克制有画面感的文风，帮我配上文风和防抢话红线',
      '这张卡背景简单不用世界书，直接配好扮演红线跳去写开场白',
    ],
  },
  {
    id: 'opening',
    index: 4,
    title: '4. 第一幕开场白',
    shortTitle: '首幕开场',
    goal: '挑一个有现场感与事件钩子的第一镜头，写出零抢话、好接话的主开场白',
    starterPrompt: '设定齐了！先给我 3 个有画面感和互动钩子的第一幕开场镜头挑一挑，挑定后写出主开场白。',
    quickChips: [
      '先给 3 个不同氛围与事件切口的第一幕镜头方案',
      '开局在雨夜或深夜室内，从一个正在发生的小动作切入',
      '直接按前面聊定的设定和文风写出完整主开场白',
    ],
  },
];

export interface BeginnerGuideProgress {
  steps: Array<{
    meta: BeginnerGuideStepMeta;
    done: boolean;
    summary: string;
  }>;
  currentStepId: BeginnerStepId;
  completedCount: number;
}

export function computeBeginnerGuideState(draft: XingZhuanDraft | null): BeginnerGuideProgress {
  const rawName = draft?.meta.name.trim() ?? '';
  const hasRealName = Boolean(rawName && rawName !== '未命名角色' && rawName !== '未命名');
  const hasDesc = Boolean(
    draft &&
      (draft.character.description.trim().length >= 40 ||
        draft.habitat.basicCoords.trim().length >= 15 ||
        draft.habitat.innerNature.trim().length >= 15),
  );
  const hasWorldOrRules = Boolean(
    draft &&
      (draft.worldbook.entries.length > 0 ||
        draft.rules.some((r) => r.enabled && r.content.trim().length > 0) ||
        draft.character.scenario.trim().length >= 20),
  );
  const hasOpening = Boolean(draft && draft.greetings.firstMes.trim().length >= 30);

  const conceptDone = hasRealName && (hasDesc || Boolean(draft?.meta.tags.length || draft?.character.scenario.trim()));
  const personaDone = hasDesc;
  const worldDone = hasWorldOrRules;
  const openingDone = hasOpening;

  const doneMap: Record<BeginnerStepId, { done: boolean; summary: string }> = {
    concept: {
      done: conceptDone,
      summary: hasRealName ? `已定名「${rawName}」` : '待定角色名与切入关系',
    },
    persona: {
      done: personaDone,
      summary: personaDone
        ? `已写 ${draft?.character.description.trim().length ?? 0} 字`
        : '待立住日常与性情支点',
    },
    world: {
      done: worldDone,
      summary: worldDone
        ? `${draft?.worldbook.entries.length ?? 0} 条世界书 · ${draft?.rules.filter((r) => r.enabled && r.content.trim()).length ?? 0} 项规则`
        : '可选补背景与文风红线',
    },
    opening: {
      done: openingDone,
      summary: openingDone
        ? `主开场 ${draft?.greetings.firstMes.trim().length ?? 0} 字`
        : '待定第一幕镜头与开场白',
    },
  };

  const steps = BEGINNER_GUIDE_STEPS.map((meta) => ({
    meta,
    done: doneMap[meta.id].done,
    summary: doneMap[meta.id].summary,
  }));

  const firstUndone = steps.find((s) => !s.done)?.meta.id ?? 'opening';
  const completedCount = steps.filter((s) => s.done).length;

  return {
    steps,
    currentStepId: firstUndone,
    completedCount,
  };
}

export interface XingZaiProposalBadge {
  field: string;
  fieldLabel: string;
  hunkCount: number;
  status: 'pending' | 'accepted' | 'discarded';
}

/** 内嵌在星仔聊天气泡中的单张跨板块卡片提案（支持一轮同时产出多张不同板块提案） */
export interface XingZaiProposalItem {
  id: string;
  module: XingZhuanModuleId;
  /** 规范化目标键（如 `'name'`、`'description'`、`'rule:style'`、`'first_mes'`、`'alt_greeting:new'`、`'worldbook_entry:new'`） */
  targetKey: string;
  /** 面向作者展示的模块与字段中文标签（如 `'角色描述'`、`'绿灯世界书 · 东郊钟表铺'`） */
  targetLabel: string;
  /** 若关联已有世界书条目 ID / 正则 ID / 备选开场白序号则记录 */
  targetItemId?: string;
  /** 原目标为空或属于新增条目时为 true（界面默认渲染干净阅读视图而非满屏绿底代码行） */
  isNewContent: boolean;
  baseText: string;
  proposedText: string;
  /** 一句话摘要预览（供折叠态快速扫读） */
  summaryLine: string;
  parsedWorldEntry?: Partial<XingZhuanWorldEntry>;
  parsedRegexRule?: Partial<XingZhuanRegexRule>;
  status: 'pending' | 'accepted' | 'discarded';
}

/** 随星仔对话消息携带的参考资料或角色立绘图片（图片原文件存独立 IndexedDB Blob 键，会话 JSON 内零 Base64） */
export interface XingZaiAttachment {
  id: string;
  name: string;
  kind: 'image' | 'text';
  mimeType: string;
  size: number;
  /** 图片在 IndexedDB 中的独立 Blob 存储键（如 `xz_att_blob:xza_...`） */
  blobKey?: string;
  /** 一次性看图识人生成的客观中文外貌/穿搭/氛围记录（后续多轮对话直接复用，不再重复传原图烧 Token） */
  imageSummary?: string;
  /** 文本资料内容（<=24KB 常驻保存；>24KB 标记 `turnOnly: true`，仅当轮全量发送，历史仅留前 1200 字摘要防撑爆上下文） */
  textContent?: string;
  totalChars?: number;
  turnOnly?: boolean;
}

export interface XingZaiMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  createdAt: string;
  module: XingZhuanModuleId;
  targetField: string;
  targetFieldLabel: string;
  intent: XingZaiResolvedIntent;
  /** 旧版单提案徽标（兼容旧本地会话读取） */
  proposal?: XingZaiProposalBadge;
  /** 新版气泡内嵌跨板块提案列表 */
  proposals?: XingZaiProposalItem[];
  /** 星仔给出的可一键点选追问/方向胶囊 */
  options?: string[];
  /** 用户随该轮发送的参考文档或角色立绘附件 */
  attachments?: XingZaiAttachment[];
}

export interface XingZaiThread {
  draftId: string;
  messages: XingZaiMessage[];
  /** 已折叠的早期多轮共识与诉求摘要（注入 `<task_memory>`） */
  compressedMemory: string;
  /** `compressedMemory` 已覆盖到的最后一条消息 ID（界面在此处渲染轻量分隔线） */
  coveredUntilId: string;
  updatedAt: string;
}

const RECENT_VERBATIM_COUNT = 6;
const OLDER_COMPACT_TRIGGER_TOKENS = 1800;
const OLDER_COMPACT_TRIGGER_MESSAGES = 10;
const MAX_COMPRESSED_MEMORY_CHARS = 1800;

let msgSeq = 0;

export function createXingZaiMessageId(prefix = 'xzm'): string {
  msgSeq = (msgSeq + 1) % 1_000_000;
  return `${prefix}_${Date.now().toString(36)}_${msgSeq.toString(36)}`;
}

export function createEmptyXingZaiThread(draftId: string): XingZaiThread {
  return {
    draftId,
    messages: [],
    compressedMemory: '',
    coveredUntilId: '',
    updatedAt: new Date().toISOString(),
  };
}

const VALID_MODULES = new Set<XingZhuanModuleId>([
  'meta',
  'character',
  'worldbook',
  'rules',
  'greetings',
  'regex',
]);

export interface ResolvedTargetDescriptor {
  module: XingZhuanModuleId;
  canonicalKey: string;
  label: string;
  ruleId?: string;
  altGreetingIndex?: number | 'new';
  worldLookup?: string;
  regexLookup?: string;
}

const RULE_LABELS: Record<string, string> = {
  style: '创作规则 · 文风基调',
  forbidden: '创作规则 · 禁词去套路',
  redlines: '创作规则 · 扮演红线',
  pov: '创作规则 · 叙事视角',
  format: '创作规则 · 输出排版',
};

/**
 * 将模型或界面传入的字段标识（支持跨模块简写或带冒号参数）统一解析为标准模块与中文可读名称。
 */
export function resolveCanonicalTargetDescriptor(rawTarget: string): ResolvedTargetDescriptor | null {
  const key = String(rawTarget ?? '').trim();
  if (!key) return null;
  const lower = key.toLowerCase();

  if (lower === 'name' || lower === 'char_name' || lower === 'character_name') {
    return { module: 'meta', canonicalKey: 'name', label: '角色名称' };
  }
  if (lower === 'tags' || lower === 'tag') {
    return { module: 'meta', canonicalKey: 'tags', label: '角色标签' };
  }
  if (lower === 'creator_notes' || lower === 'notes' || lower === 'author_notes') {
    return { module: 'meta', canonicalKey: 'creator_notes', label: '作者备注' };
  }
  if (lower === 'creator') {
    return { module: 'meta', canonicalKey: 'creator', label: '作者署名' };
  }
  if (lower === 'character_version' || lower === 'version') {
    return { module: 'meta', canonicalKey: 'character_version', label: '角色版本' };
  }

  if (lower === 'description' || lower === 'desc' || lower === 'persona') {
    return { module: 'character', canonicalKey: 'description', label: '角色描述' };
  }
  if (lower === 'personality') {
    return { module: 'character', canonicalKey: 'personality', label: '性格摘要' };
  }
  if (lower === 'scenario') {
    return { module: 'character', canonicalKey: 'scenario', label: '场景背景' };
  }
  if (lower === 'mes_example' || lower === 'example_dialogue') {
    return { module: 'character', canonicalKey: 'mes_example', label: '对话示例' };
  }
  if (lower === 'system_prompt') {
    return { module: 'character', canonicalKey: 'system_prompt', label: '角色系统指令' };
  }
  if (lower === 'post_history_instructions' || lower === 'phi') {
    return { module: 'character', canonicalKey: 'post_history_instructions', label: '历史后指令' };
  }

  const habitatMap: Record<string, { k: string; label: string }> = {
    basiccoords: { k: 'basicCoords', label: '生境 · 基础坐标' },
    lifestructure: { k: 'lifeStructure', label: '生境 · 现实生活结构' },
    innernature: { k: 'innerNature', label: '生境 · 内在性情' },
    sceneboundary: { k: 'sceneBoundary', label: '生境 · 场景边界' },
    clothinglogic: { k: 'clothingLogic', label: '生境 · 穿衣逻辑' },
  };
  if (habitatMap[lower]) {
    return {
      module: 'character',
      canonicalKey: habitatMap[lower].k,
      label: habitatMap[lower].label,
    };
  }

  if (lower.startsWith('rule:')) {
    const rid = lower.slice(5).trim();
    if (RULE_LABELS[rid]) {
      return {
        module: 'rules',
        canonicalKey: `rule:${rid}`,
        label: RULE_LABELS[rid],
        ruleId: rid,
      };
    }
  }
  if (RULE_LABELS[lower]) {
    return {
      module: 'rules',
      canonicalKey: `rule:${lower}`,
      label: RULE_LABELS[lower],
      ruleId: lower,
    };
  }

  if (lower === 'first_mes' || lower === 'greeting' || lower === 'greeting_0' || lower === 'opening') {
    return { module: 'greetings', canonicalKey: 'first_mes', label: '主开场白' };
  }
  if (lower === 'alt_greeting' || lower === 'alt_greeting:new' || lower === 'alternate_greeting') {
    return {
      module: 'greetings',
      canonicalKey: 'alt_greeting:new',
      label: '新增备选开场白',
      altGreetingIndex: 'new',
    };
  }
  const altMatch = lower.match(/^(?:alt_greeting:|greeting_current:|greeting_)(\d+)$/);
  if (altMatch) {
    const idx = Number.parseInt(altMatch[1], 10);
    if (idx === 0) {
      return { module: 'greetings', canonicalKey: 'first_mes', label: '主开场白' };
    }
    return {
      module: 'greetings',
      canonicalKey: `alt_greeting:${idx}`,
      label: `备选开场白 #${idx}`,
      altGreetingIndex: idx,
    };
  }
  if (lower === 'greeting_current') {
    return {
      module: 'greetings',
      canonicalKey: 'alt_greeting:1',
      label: '备选开场白 #1',
      altGreetingIndex: 1,
    };
  }

  if (lower === 'worldbook_entry' || lower === 'worldbook' || lower === 'worldbook_entry:new') {
    return {
      module: 'worldbook',
      canonicalKey: 'worldbook_entry:new',
      label: '世界书条目',
    };
  }
  if (lower.startsWith('worldbook_entry:')) {
    const lookup = key.slice('worldbook_entry:'.length).trim();
    return {
      module: 'worldbook',
      canonicalKey: lookup && lookup.toLowerCase() !== 'new' ? `worldbook_entry:${lookup}` : 'worldbook_entry:new',
      label: lookup && lookup.toLowerCase() !== 'new' ? `世界书条目 · ${lookup}` : '世界书条目',
      worldLookup: lookup && lookup.toLowerCase() !== 'new' ? lookup : undefined,
    };
  }

  if (lower === 'regex_rule' || lower === 'regex' || lower === 'regex_rule:new') {
    return {
      module: 'regex',
      canonicalKey: 'regex_rule:new',
      label: '本卡正则',
    };
  }
  if (lower.startsWith('regex_rule:')) {
    const lookup = key.slice('regex_rule:'.length).trim();
    return {
      module: 'regex',
      canonicalKey: lookup && lookup.toLowerCase() !== 'new' ? `regex_rule:${lookup}` : 'regex_rule:new',
      label: lookup && lookup.toLowerCase() !== 'new' ? `本卡正则 · ${lookup}` : '本卡正则',
      regexLookup: lookup && lookup.toLowerCase() !== 'new' ? lookup : undefined,
    };
  }

  return null;
}

function normalizeProposalItem(raw: unknown): XingZaiProposalItem | null {
  if (!raw || typeof raw !== 'object') return null;
  const p = raw as Record<string, unknown>;
  const targetKey = String(p.targetKey ?? '').trim();
  const proposedText = String(p.proposedText ?? '');
  if (!targetKey || !proposedText.trim()) return null;
  const modRaw = String(p.module ?? 'character') as XingZhuanModuleId;
  const module: XingZhuanModuleId = VALID_MODULES.has(modRaw) ? modRaw : 'character';
  const status =
    p.status === 'accepted' || p.status === 'discarded' ? p.status : 'pending';
  return {
    id: String(p.id ?? createXingZaiMessageId('xzp')),
    module,
    targetKey,
    targetLabel: String(p.targetLabel ?? targetKey),
    ...(typeof p.targetItemId === 'string' && p.targetItemId ? { targetItemId: p.targetItemId } : {}),
    isNewContent: Boolean(p.isNewContent),
    baseText: String(p.baseText ?? ''),
    proposedText,
    summaryLine: String(p.summaryLine ?? '').slice(0, 180),
    ...(p.parsedWorldEntry && typeof p.parsedWorldEntry === 'object'
      ? { parsedWorldEntry: p.parsedWorldEntry as Partial<XingZhuanWorldEntry> }
      : {}),
    ...(p.parsedRegexRule && typeof p.parsedRegexRule === 'object'
      ? { parsedRegexRule: p.parsedRegexRule as Partial<XingZhuanRegexRule> }
      : {}),
    status,
  };
}

function normalizeAttachmentItem(raw: unknown): XingZaiAttachment | null {
  if (!raw || typeof raw !== 'object') return null;
  const a = raw as Record<string, unknown>;
  const kind = a.kind === 'image' ? 'image' : a.kind === 'text' ? 'text' : null;
  const name = String(a.name ?? '').trim();
  if (!kind || !name) return null;
  const turnOnly = Boolean(a.turnOnly);
  const rawText = typeof a.textContent === 'string' ? a.textContent : undefined;
  return {
    id: String(a.id ?? createXingZaiMessageId('xza')),
    name: name.slice(0, 120),
    kind,
    mimeType: String(a.mimeType ?? (kind === 'image' ? 'image/png' : 'text/plain')),
    size: Math.max(0, Number(a.size) || 0),
    ...(typeof a.blobKey === 'string' && a.blobKey ? { blobKey: a.blobKey } : {}),
    ...(typeof a.imageSummary === 'string' && a.imageSummary.trim()
      ? { imageSummary: a.imageSummary.trim().slice(0, 6000) }
      : {}),
    ...(rawText !== undefined
      ? { textContent: turnOnly ? rawText.slice(0, 1200) : rawText.slice(0, 30_000) }
      : {}),
    ...(typeof a.totalChars === 'number' ? { totalChars: a.totalChars } : {}),
    ...(turnOnly ? { turnOnly: true } : {}),
  };
}

export function normalizeXingZaiThread(raw: unknown, fallbackDraftId: string): XingZaiThread {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) {
    return createEmptyXingZaiThread(fallbackDraftId);
  }
  const obj = raw as Record<string, unknown>;
  const rawMsgs = Array.isArray(obj.messages) ? obj.messages : [];
  const messages: XingZaiMessage[] = [];
  for (const item of rawMsgs) {
    if (!item || typeof item !== 'object') continue;
    const m = item as Record<string, unknown>;
    const role = m.role === 'user' || m.role === 'assistant' ? m.role : null;
    const content = String(m.content ?? '').trim();
    const proposals = Array.isArray(m.proposals)
      ? m.proposals.map(normalizeProposalItem).filter((x): x is XingZaiProposalItem => x !== null)
      : [];
    const attachments = Array.isArray(m.attachments)
      ? m.attachments.map(normalizeAttachmentItem).filter((x): x is XingZaiAttachment => x !== null)
      : [];
    if (!role || (!content && proposals.length === 0 && attachments.length === 0)) continue;
    const modRaw = String(m.module ?? 'character') as XingZhuanModuleId;
    const module: XingZhuanModuleId = VALID_MODULES.has(modRaw) ? modRaw : 'character';
    let proposal: XingZaiProposalBadge | undefined;
    if (m.proposal && typeof m.proposal === 'object') {
      const p = m.proposal as Record<string, unknown>;
      const status =
        p.status === 'accepted' || p.status === 'discarded' ? p.status : 'pending';
      proposal = {
        field: String(p.field ?? m.targetField ?? ''),
        fieldLabel: String(p.fieldLabel ?? m.targetFieldLabel ?? ''),
        hunkCount: Math.max(0, Number(p.hunkCount) || 0),
        status,
      };
    }
    const options = Array.isArray(m.options)
      ? m.options
          .map((o) => String(o ?? '').trim())
          .filter((o) => o.length > 0 && o.length <= 90)
          .slice(0, 5)
      : [];

    messages.push({
      id: String(m.id ?? createXingZaiMessageId()),
      role,
      content:
        content ||
        (attachments.length > 0
          ? `已发送 ${attachments.length} 份参考资料`
          : '已整理好以下卡片提案，可以直接审阅采纳或继续跟我聊修改细节：'),
      createdAt: String(m.createdAt ?? new Date().toISOString()),
      module,
      targetField: String(m.targetField ?? 'all'),
      targetFieldLabel: String(m.targetFieldLabel ?? '全卡共创'),
      intent: m.intent === 'deliver' || proposals.length > 0 ? 'deliver' : 'discuss',
      ...(proposal ? { proposal } : {}),
      ...(proposals.length > 0 ? { proposals } : {}),
      ...(options.length > 0 ? { options } : {}),
      ...(attachments.length > 0 ? { attachments } : {}),
    });
  }

  return {
    draftId: String(obj.draftId ?? fallbackDraftId) || fallbackDraftId,
    messages,
    compressedMemory: String(obj.compressedMemory ?? '').trim().slice(0, MAX_COMPRESSED_MEMORY_CHARS),
    coveredUntilId: String(obj.coveredUntilId ?? ''),
    updatedAt: String(obj.updatedAt ?? new Date().toISOString()),
  };
}

/** 明确要求“先聊聊、先别动笔出稿”的阻断表达 */
const EXPLICIT_HOLD_RE =
  /(?:先别|不要|不用|别急着|暂不|先不|切勿)\s*(?:直接|忙着|急着)?\s*(?:写|出稿|交稿|生成|改稿|动笔|改)|先(?:聊聊?|讨论|盘一盘|盘下|商量|定一下|构思|对一下|理一理|捋一捋)/i;

/** 明确索要多个构思方向、诊断评估或提问探讨的表达 */
const BRAINSTORM_OR_DIAGNOSE_RE =
  /给(?:我)?\s*(?:几[个套种条]|两三[个套种条]|三[个套种条]|[2-5]\s*[个套种条])\s*(?:反套路|不同)?\s*(?:方向|切口|方案|思路|点子|人设|开局|镜头)|帮我(?:分析|诊断|评估|盘一下|盘点|捋一下|理一下|规划|看看哪里|检查一下)|为什么会|有什么(?:建议|问题|思路|办法|切口)|怎么(?:设计|规划|定位|避免|触发)/i;

/** 明确下达产出正式卡片字段/条目或按共识落笔的指令 */
const EXPLICIT_DELIVER_RE =
  /(?:帮我|请|直接|立刻|马上|现在|顺便)?\s*(?:起草|出稿|交稿|定稿|出正式稿|生成初稿|生成草稿|生成一条|生成正则|写进卡里|写入字段|写一段|写一条|写一份|写个初稿|补一条|改写|重写|润色|精简|扩写|缩写|浓缩|修改这段|写出来|落笔)|按(?:刚才|上面|这个|这版|选定的|确定[的了]?|第[一二三四1234][套个种])(?:方案|方向|切口|思路|镜头|聊的|说的)?[\s，,、]*(?:帮我)?(?:写|出稿|起草|改|生成|落笔)/i;

/** 针对已有字段正文的直接局部修改动作 */
const EXISTING_TEXT_EDIT_RE =
  /(?:把|将)[\s\S]{1,30}(?:改成|改为|换成|调整为|删掉|去掉|补上|加上)|(?:删掉|去掉|精简掉|替换掉|补充一下|加一段|改得更)/i;

/**
 * 识别用户本轮发言的倾向信号（在统一共创协议下仅作为提示权重，不再机械锁死单字段或阻断自然回复）。
 */
export function resolveXingZaiIntent(params: {
  mode: XingZaiDeliveryMode;
  userText: string;
  hasCurrentText: boolean;
}): XingZaiResolvedIntent {
  if (params.mode === 'discuss') return 'discuss';
  if (params.mode === 'deliver') return 'deliver';

  const text = params.userText.trim();
  if (!text) return 'discuss';

  if (EXPLICIT_HOLD_RE.test(text)) {
    return 'discuss';
  }
  if (BRAINSTORM_OR_DIAGNOSE_RE.test(text) && !/按(?:刚才|上面|这个|第[一二三四1234]).*(?:出稿|写出)/.test(text)) {
    return 'discuss';
  }
  if (EXPLICIT_DELIVER_RE.test(text)) {
    return 'deliver';
  }
  if (params.hasCurrentText && EXISTING_TEXT_EDIT_RE.test(text) && !/[?？]\s*$/.test(text)) {
    return 'deliver';
  }

  return 'discuss';
}

/**
 * 从模型回复中提取 `<xz_options>...</xz_options>` 内的快捷回复/方向选项（最多 4 项，干净短句）。
 */
export function extractXingZaiOptions(raw: string): string[] {
  const out: string[] = [];
  const regex = /<xz_options\b[^>]*>([\s\S]*?)<\/xz_options>/gi;
  for (const m of raw.matchAll(regex)) {
    const body = (m[1] ?? '').trim();
    if (!body) continue;
    const parts = body.includes('\n') ? body.split(/\r?\n/) : body.split(/\s*\|\s*/);
    for (const p of parts) {
      const cleaned = p
        .replace(/^\s*(?:[-*•]|\d+[.、)）])\s*/, '')
        .replace(/^["'「『]|["'」』]$/g, '')
        .trim();
      if (cleaned.length >= 2 && cleaned.length <= 76 && !out.includes(cleaned)) {
        out.push(cleaned);
      }
      if (out.length >= 4) break;
    }
    if (out.length >= 4) break;
  }
  return out;
}

/**
 * 剥离回复中的协议块（`<xz_field>`、`<xz_patch>`、`<xz_options>`），仅保留星仔面向作者的自然对话文字。
 */
export function cleanDiscussReplyForBubble(raw: string): string {
  let out = String(raw ?? '').trim();
  out = out.replace(/<xz_field\b[^>]*>[\s\S]*?<\/xz_field>/gi, '');
  out = out.replace(/<xz_patch\b[^>]*>[\s\S]*?<\/xz_patch>/gi, '');
  out = out.replace(/<xz_options\b[^>]*>[\s\S]*?<\/xz_options>/gi, '');
  // 兜底清理末尾若被截断的半截协议标签
  out = out.replace(/<xz_(?:field|patch|options)\b[\s\S]*$/i, '');
  return out.replace(/\n{3,}/g, '\n\n').trim();
}

/**
 * 流式接收过程中实时清洗聊天气泡：
 * - 自动隐藏尚未闭合的 `<think>` 思考链；
 * - 自动隐藏已闭合或正在流式吐出的 `<xz_field>` / `<xz_patch>` / `<xz_options>` 原始 XML，
 *   并返回正在起草的目标板块中文名列表（供气泡底部展示「正在起草：角色描述、主开场白…」）。
 */
export function formatStreamingXingZaiBubble(rawPartial: string): {
  thinkingOnly: boolean;
  visibleProse: string;
  draftingLabels: string[];
} {
  let s = String(rawPartial ?? '');
  for (;;) {
    const openThinkMatch = s.match(/^\s*<(?:think|thinking|thought|reasoning)\b[^>]*>/i);
    if (!openThinkMatch) break;
    const closeMatch = s.match(/<\/(?:think|thinking|thought|reasoning)>\s*/i);
    if (!closeMatch || closeMatch.index === undefined) {
      return { thinkingOnly: true, visibleProse: '', draftingLabels: [] };
    }
    s = s.slice(closeMatch.index + closeMatch[0].length);
  }
  s = s.replace(/<\/?context\b[^>]*>/gi, '');

  const draftingLabels: string[] = [];
  const tagScanRe = /<xz_(?:field|patch)\s+(?:name|target|field)=["']([^"']+)["']/gi;
  for (const m of s.matchAll(tagScanRe)) {
    const desc = resolveCanonicalTargetDescriptor(m[1] ?? '');
    const label = desc?.label ?? (m[1] ?? '').trim();
    if (label && !draftingLabels.includes(label)) {
      draftingLabels.push(label);
    }
  }

  let prose = s
    .replace(/<xz_field\b[^>]*>[\s\S]*?<\/xz_field>/gi, '')
    .replace(/<xz_patch\b[^>]*>[\s\S]*?<\/xz_patch>/gi, '')
    .replace(/<xz_options\b[^>]*>[\s\S]*?<\/xz_options>/gi, '');

  // 剥除末尾正在传输、尚未闭合的 `<xz_...` 块，避免半截 XML 闪烁
  prose = prose.replace(/<xz_(?:field|patch|options)\b[\s\S]*$/i, '');
  // 剥除末尾刚吐出 `<x` / `<xz` 的半个尖括号前缀
  prose = prose.replace(/<x(?:z(?:_[a-z]*)?)?$/i, '');

  return {
    thinkingOnly: false,
    visibleProse: prose.replace(/\n{3,}/g, '\n\n').trim(),
    draftingLabels,
  };
}

function formatHistoryAttachmentMemo(attachments?: readonly XingZaiAttachment[]): string {
  if (!attachments || attachments.length === 0) return '';
  const blocks = attachments.map((att) => {
    if (att.kind === 'image') {
      return att.imageSummary
        ? `[参考图片「${att.name}」视觉记录]：${att.imageSummary}`
        : `[参考图片「${att.name}」]`;
    }
    if (att.turnOnly) {
      return `[已读取大文本资料「${att.name}」（共 ${att.totalChars ?? att.size} 字，当轮已消化，开头摘要：${(att.textContent ?? '').slice(0, 260)}…）]`;
    }
    const body = (att.textContent ?? '').trim();
    return body
      ? `[参考文档「${att.name}」]：\n${body.length > 3200 ? `${body.slice(0, 3200)}\n...(后略)` : body}`
      : `[参考文档「${att.name}」]`;
  });
  return `\n${blocks.join('\n')}`;
}

function summarizeSingleTurnForMemory(msg: XingZaiMessage): string {
  const flat = msg.content.replace(/\s+/g, ' ').trim();
  const limit = msg.role === 'user' ? 120 : 160;
  const clipped = flat.length > limit ? `${flat.slice(0, limit)}…` : flat;
  const prefix = msg.role === 'user' ? '作者' : '星仔';
  const attNote =
    msg.attachments && msg.attachments.length > 0
      ? `（附资料：${msg.attachments.map((a) => (a.kind === 'image' && a.imageSummary ? `${a.name}:${a.imageSummary.slice(0, 60)}` : a.name)).join('、')}）`
      : '';
  const propNote =
    msg.proposals && msg.proposals.length > 0
      ? `（提案：${msg.proposals.map((p) => `${p.targetLabel}[${p.status === 'accepted' ? '已采纳' : p.status === 'discarded' ? '已弃用' : '待审'}]` ).join('、')}）`
      : '';
  return `- ${prefix}：${clipped}${attNote}${propNote}`;
}

/**
 * 当早期未压缩消息超出预算时，自动将较早轮次提炼进 `compressedMemory` 并推进 `coveredUntilId`，
 * 始终保留最近 `RECENT_VERBATIM_COUNT`（6 条）完整原话不压缩。
 */
export function compactXingZaiThreadIfNeeded(thread: XingZaiThread): XingZaiThread {
  const msgs = thread.messages;
  if (msgs.length <= RECENT_VERBATIM_COUNT) return thread;

  const coveredIdx = thread.coveredUntilId
    ? msgs.findIndex((m) => m.id === thread.coveredUntilId)
    : -1;
  const uncoveredStart = coveredIdx >= 0 ? coveredIdx + 1 : 0;
  const foldableEnd = msgs.length - RECENT_VERBATIM_COUNT;
  if (foldableEnd <= uncoveredStart) return thread;

  const uncoveredOlder = msgs.slice(uncoveredStart, foldableEnd);
  const olderTokens = uncoveredOlder.reduce((sum, m) => sum + estimateTokens(m.content), 0);
  const totalUncoveredCount = msgs.length - uncoveredStart;

  if (
    olderTokens < OLDER_COMPACT_TRIGGER_TOKENS &&
    totalUncoveredCount < OLDER_COMPACT_TRIGGER_MESSAGES
  ) {
    return thread;
  }

  const newBullets = uncoveredOlder.map(summarizeSingleTurnForMemory).join('\n');
  const combined = thread.compressedMemory
    ? `${thread.compressedMemory}\n${newBullets}`
    : newBullets;

  let trimmedMemory = combined.trim();
  if (trimmedMemory.length > MAX_COMPRESSED_MEMORY_CHARS) {
    const lines = trimmedMemory.split('\n');
    while (lines.length > 2 && lines.join('\n').length > MAX_COMPRESSED_MEMORY_CHARS) {
      lines.shift();
    }
    trimmedMemory = lines.join('\n').slice(-MAX_COMPRESSED_MEMORY_CHARS);
  }

  const lastFolded = msgs[foldableEnd - 1];
  return {
    ...thread,
    compressedMemory: trimmedMemory,
    coveredUntilId: lastFolded.id,
    updatedAt: new Date().toISOString(),
  };
}

/**
 * 从会话线程中提取发给副 API 的记忆摘要与近期原话窗口。
 */
export function buildPromptWindowFromThread(
  thread: XingZaiThread,
  maxRecentMessages = 10,
): {
  compressedMemory: string;
  historyMessages: Array<{ role: 'user' | 'assistant'; content: string }>;
} {
  const msgs = thread.messages;
  const coveredIdx = thread.coveredUntilId
    ? msgs.findIndex((m) => m.id === thread.coveredUntilId)
    : -1;
  const activeSlice = msgs.slice(coveredIdx >= 0 ? coveredIdx + 1 : 0);
  const recent = activeSlice.slice(-maxRecentMessages);

  return {
    compressedMemory: thread.compressedMemory.trim(),
    historyMessages: recent.map((m) => {
      const attMemo = m.role === 'user' ? formatHistoryAttachmentMemo(m.attachments) : '';
      const propSummary =
        m.role === 'assistant' && m.proposals && m.proposals.length > 0
          ? `\n[本轮已附带提案：${m.proposals.map((p) => `${p.targetLabel}（${p.status === 'accepted' ? '作者已采纳写入草稿' : p.status === 'discarded' ? '作者已放弃' : '待作者确认'}）`).join('；')}]`
          : '';
      const raw = `${m.content}${attMemo}${propSummary}`;
      return {
        role: m.role,
        content: raw.length > 4200 ? `${raw.slice(0, 4200)}…` : raw,
      };
    }),
  };
}

/**
 * 安全删除单条对话消息（若恰好删在 `coveredUntilId` 分界点上，自动回退分界指针防悬空）。
 */
export function removeMessageFromThread(
  thread: XingZaiThread,
  messageId: string,
): { nextThread: XingZaiThread; removed?: XingZaiMessage } {
  const idx = thread.messages.findIndex((m) => m.id === messageId);
  if (idx < 0) return { nextThread: thread };
  const removed = thread.messages[idx];
  const nextMessages = thread.messages.filter((m) => m.id !== messageId);
  let nextCovered = thread.coveredUntilId;
  if (nextCovered === messageId) {
    nextCovered = idx > 0 ? thread.messages[idx - 1].id : '';
  }
  return {
    removed,
    nextThread: {
      ...thread,
      messages: nextMessages,
      coveredUntilId: nextCovered,
      updatedAt: new Date().toISOString(),
    },
  };
}

/**
 * 截断指定消息及其之后的所有消息（供「重刷重 Roll」与「编辑用户发言重发」使用）。
 */
export function truncateThreadFromMessage(
  thread: XingZaiThread,
  fromMessageId: string,
): { nextThread: XingZaiThread; removedMessages: XingZaiMessage[] } {
  const idx = thread.messages.findIndex((m) => m.id === fromMessageId);
  if (idx < 0) return { nextThread: thread, removedMessages: [] };
  const kept = thread.messages.slice(0, idx);
  const removedMessages = thread.messages.slice(idx);
  const stillHasCovered =
    thread.coveredUntilId && kept.some((m) => m.id === thread.coveredUntilId);
  return {
    removedMessages,
    nextThread: {
      ...thread,
      messages: kept,
      coveredUntilId: stillHasCovered ? thread.coveredUntilId : kept[kept.length - 1]?.id ?? '',
      updatedAt: new Date().toISOString(),
    },
  };
}
