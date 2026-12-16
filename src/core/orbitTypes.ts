/**
 * 星轨（StarTrack / Orbit）核心类型定义与标签字典。
 *
 * 定位边界：
 * - 星忆（StarMem）只读记录正文中已经发生的事；
 * - 星轨（Orbit）推演离场人物正在做什么，严格隔离知情边界，并通过可观察线索自然回流正文。
 */

export type OrbitTier = 'core' | 'normal' | 'minor';

export type OrbitActivityKind =
  | 'work'
  | 'investigate'
  | 'travel'
  | 'wait'
  | 'plan'
  | 'social'
  | 'personal';

export type OrbitPosture = 'behind_scenes' | 'active' | 'constrained';

export type OrbitOutcome =
  | 'progress'
  | 'completed'
  | 'delayed'
  | 'interrupted'
  | 'failed'
  | 'changed';

export type OrbitEpistemicNature =
  | 'fact'
  | 'cognition'
  | 'inference'
  | 'rumor'
  | 'secret';

export type OrbitSourceType =
  | 'ACTOR'
  | 'WITNESS'
  | 'HEARSAY'
  | 'INFERRED'
  | 'RUMOR_FALSE';

export type OrbitLifecycle = 'candidate' | 'occurred' | 'confirmed';

export type OrbitSurfacingChannel =
  | 'none'
  | 'encounter'
  | 'reunion'
  | 'rumor'
  | 'letter'
  | 'environment';

export type OrbitInteractionMode = 'solo' | 'in_person' | 'remote' | 'one_way';

export const ORBIT_TIER_LABELS: Record<OrbitTier, string> = {
  core: '核心',
  normal: '常驻',
  minor: '边缘',
};

export const ORBIT_ACTIVITY_LABELS: Record<OrbitActivityKind, string> = {
  work: '工作',
  investigate: '调查',
  travel: '旅行',
  wait: '等待',
  plan: '筹划',
  social: '社交',
  personal: '私人事务',
};

export const ORBIT_POSTURE_LABELS: Record<OrbitPosture, string> = {
  behind_scenes: '坐镇幕后',
  active: '一线奔走',
  constrained: '受制·边缘',
};

export const ORBIT_OUTCOME_LABELS: Record<OrbitOutcome, string> = {
  progress: '持续推进',
  completed: '事项完成',
  delayed: '延迟等待',
  interrupted: '受阻中断',
  failed: '行动受挫',
  changed: '改变计划',
};

export const ORBIT_NATURE_LABELS: Record<OrbitEpistemicNature, string> = {
  fact: '客观事实',
  cognition: '个人认知',
  inference: '推测',
  rumor: '谣言',
  secret: '秘密',
};

export const ORBIT_SOURCE_LABELS: Record<OrbitSourceType, string> = {
  ACTOR: '亲历',
  WITNESS: '目击',
  HEARSAY: '转述',
  INFERRED: '调查获知',
  RUMOR_FALSE: '误传',
};

export const ORBIT_LIFECYCLE_LABELS: Record<OrbitLifecycle, string> = {
  candidate: '推演候选',
  occurred: '已发生事实',
  confirmed: '正文已确认',
};

export const ORBIT_SURFACING_LABELS: Record<OrbitSurfacingChannel, string> = {
  none: '后台留存',
  encounter: '顺路偶遇',
  reunion: '人物返场',
  rumor: '传闻风声',
  letter: '信件传讯',
  environment: '环境痕迹',
};

export interface OrbitDailyUsage {
  date: string;
  calls: number;
  tokens: number;
}

/** 全局配置（一次配置跨存档生效，严禁回退主 API） */
export interface OrbitGlobalConfig {
  enabled: boolean;
  channel: string;
  interval: number;
  perTurnCallLimit: number;
  dailyCallLimit: number;
  dailyTokenLimit: number;
  minCooldownSec: number;
  ensembleEnabled: boolean;
  surfacingEnabled: boolean;
  usage: OrbitDailyUsage;
  updatedAt?: string;
}

export interface OrbitRelation {
  from: string;
  to: string;
  attitude: string;
  trust: number;
  updatedFloor: number;
}

export interface OrbitTask {
  title: string;
  stages: string[];
  results: string[]; // 按阶段保存完成事件 ID
  blockedBy?: string;
}

export interface Actor {
  name: string;
  goal: string;
  place: string;
  paused: boolean;
  tier?: OrbitTier;
  tierLocked?: boolean;
  identity?: string;
  motive?: string;
  mood?: string;
  posture?: OrbitPosture;
  nextPlan?: string;
  unresolvedItems?: string[];
  task?: OrbitTask;
  lastActivity?: OrbitActivityKind;
  lastOutcome?: OrbitOutcome;
  lastActFloor?: number;
  lastSeenFloor?: number;
  waitFloors?: number;
  staleCount?: number;
  urgency?: number;
  present?: boolean;
  aliases?: string[];
  manual?: boolean;
}

/** 兼容 3.10.11-test.4 存档的轻量行动记录 */
export interface Move {
  time: string;
  floor: number;
  stamp: number;
  who: string;
  where: string;
  action: string;
  witnesses: string[];
  visible: boolean;
  factId?: string;
}

export interface OrbitWorldPlan {
  faction: string;
  region: string;
  stages: string[];
  interval: number;
  unit: 'reply' | 'day';
  destination: string;
  delay: number;
}

/** 后台客观事件记录（与个人知情权 OrbitGrant 严格分离） */
export interface OrbitFact {
  /** 首条记录持有计划，后续阶段及异地消息只引用首条，随楼层一起回滚。 */
  world?: { root: string; step: number; news: boolean; plan?: OrbitWorldPlan };
  id: string;
  batchId: string;
  floor: number;
  stamp: number;
  storyTime: string;
  actors: string[];
  where: string;
  activity: OrbitActivityKind;
  outcome: OrbitOutcome;
  interactionMode: OrbitInteractionMode;
  summary: string;
  isSecret: boolean;
  /** 秘密行动留下的表面可观察痕迹（不含幕后黑手真名与隐秘动机） */
  visibleClue?: string;
  lifecycle: OrbitLifecycle;
  surfacingChannel: OrbitSurfacingChannel;
  targetActor?: string;
  triggerAfterFloor?: number;
  confirmedFloor?: number;
  confirmedStamp?: number;
  origin: 'orbit' | 'starmem' | 'manual';
}

/** 个人知情权账本边：谁通过什么途径获知了哪件事、传播路径与失真版本 */
export interface OrbitGrant {
  id: string;
  batchId: string;
  factId: string;
  holder: string;
  nature: OrbitEpistemicNature;
  sourceType: OrbitSourceType;
  sourceActor?: string;
  path: string[];
  hops: number;
  credibility: number;
  /** 当性质为谣言/误传/推测时，该人物实际相信或听到的文本（可能失真） */
  beliefText?: string;
  /** 当 sourceType === 'INFERRED' 时依赖的证据 factId 列表（做不动点校验） */
  basisFactIds?: string[];
  floor: number;
  stamp: number;
  storyTime: string;
}

export interface OrbitActorCheckpoint {
  place?: string;
  goal?: string;
  motive?: string;
  tier?: OrbitTier;
  tierLocked?: boolean;
  posture?: OrbitPosture;
  nextPlan?: string;
  unresolvedItems?: string[];
  task?: OrbitTask;
  lastActivity?: OrbitActivityKind;
  lastOutcome?: OrbitOutcome;
  lastActFloor?: number;
  waitFloors?: number;
  staleCount?: number;
  urgency?: number;
}

/** 每轮推演前的快照检查点（支持删楼/重抽/编辑精确回滚与一键撤回） */
export interface OrbitSnapshot {
  batchId: string;
  floor: number;
  stamp: number;
  time: string;
  actorProfiles: Record<string, OrbitActorCheckpoint>;
  relations: OrbitRelation[];
  factCount: number;
  grantCount: number;
  moveCount: number;
  lastProcessedFloor?: number;
  lastProcessedHash?: number;
}

export interface OrbitRunLog {
  id: string;
  at: string;
  floor: number;
  mode: 'auto' | 'manual' | 'ensemble' | 'rollback' | 'undo' | 'blocked';
  actors: string[];
  channel: string;
  durationMs: number;
  tokens: number;
  blockedSpreads?: number;
  status: 'ok' | 'error' | 'aborted' | 'budget_blocked';
  detail: string;
}

/** 单聊天存档独立持有的星轨状态（存于 chatMetadata['starmap_orbit']） */
export interface Orbit {
  chatKey?: string;
  followMemory?: boolean;
  paused?: boolean;
  pausedNames?: string[];
  /** 手动补充/固定的离场人物（自动识别人物不落入此数组，避免在场状态写死） */
  actors: Actor[];
  /** 按规范名记录的离场演进档案（地点、未完事项、计划、分级、停滞计数等） */
  actorProfiles?: Record<string, OrbitActorCheckpoint>;
  /** 当前舞台全体已识别人物（含在场与离场，仅在派生视图 syncOrbitScene 中填充供工作台展示） */
  allRoster?: Actor[];
  /** 当前在场人物列表（派生视图） */
  presentNames?: string[];
  /** 当前主舞台地点（派生视图） */
  stageLocation?: string;
  moves: Move[];
  facts?: OrbitFact[];
  grants?: OrbitGrant[];
  relations?: OrbitRelation[];
  snapshots?: OrbitSnapshot[];
  logs?: OrbitRunLog[];
  lastProcessedFloor?: number;
  lastProcessedHash?: number;
  lastSurfacedFactIds?: string[];
  channel: string;
  interval: number;
  start: number;
  time: string;
}

export interface OrbitLoreEntryInput {
  comment?: string;
  keys?: string[];
  content: string;
}

export interface OrbitChatFloorInput {
  floor: number;
  isUser: boolean;
  isSystem?: boolean;
  name?: string;
  mes: string;
}

export interface OrbitFallbackInput {
  userName: string;
  mainCharName: string;
  playerAliases?: string[];
  cardDescription?: string;
  loreEntries?: OrbitLoreEntryInput[];
  chatFloors?: OrbitChatFloorInput[];
}

export interface OrbitSurfacingCue {
  factId: string;
  channel: Exclude<OrbitSurfacingChannel, 'none'>;
  lifecycle: OrbitLifecycle;
  actor: string;
  where: string;
  text: string;
  viaHolder?: string;
  isDistorted?: boolean;
  isSecretTrace?: boolean;
}

export function todayDateKey(now = new Date()): string {
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function normalizeOrbitGlobalConfig(
  raw?: Partial<OrbitGlobalConfig> | null,
  now = new Date(),
): OrbitGlobalConfig {
  const today = todayDateKey(now);
  const rawUsage = raw?.usage;
  const usage: OrbitDailyUsage =
    rawUsage && rawUsage.date === today
      ? {
          date: today,
          calls: Math.max(0, Math.floor(Number(rawUsage.calls) || 0)),
          tokens: Math.max(0, Math.floor(Number(rawUsage.tokens) || 0)),
        }
      : { date: today, calls: 0, tokens: 0 };

  const intervalNum = Number(raw?.interval);
  const perTurnNum = Number(raw?.perTurnCallLimit);
  const dailyCallsNum = Number(raw?.dailyCallLimit);
  const dailyTokensNum = Number(raw?.dailyTokenLimit);
  const cooldownNum = Number(raw?.minCooldownSec);

  return {
    enabled: raw?.enabled !== false,
    channel: typeof raw?.channel === 'string' ? raw.channel.trim() : '',
    interval: Number.isFinite(intervalNum) ? Math.max(0, Math.min(20, Math.floor(intervalNum))) : 2,
    perTurnCallLimit: Number.isFinite(perTurnNum) ? Math.max(1, Math.min(4, Math.floor(perTurnNum))) : 2,
    dailyCallLimit: Number.isFinite(dailyCallsNum) ? Math.max(0, Math.min(2000, Math.floor(dailyCallsNum))) : 120,
    dailyTokenLimit: Number.isFinite(dailyTokensNum) ? Math.max(0, Math.min(5000000, Math.floor(dailyTokensNum))) : 240000,
    minCooldownSec: Number.isFinite(cooldownNum) ? Math.max(0, Math.min(300, Math.floor(cooldownNum))) : 0,
    ensembleEnabled: raw?.ensembleEnabled !== false,
    surfacingEnabled: raw?.surfacingEnabled !== false,
    usage,
    ...(typeof raw?.updatedAt === 'string' && raw.updatedAt ? { updatedAt: raw.updatedAt } : {}),
  };
}

export function emptyOrbit(chatKey = ''): Orbit {
  return {
    ...(chatKey ? { chatKey } : {}),
    followMemory: true,
    paused: false,
    pausedNames: [],
    actors: [],
    actorProfiles: {},
    moves: [],
    facts: [],
    grants: [],
    relations: [],
    snapshots: [],
    logs: [],
    lastSurfacedFactIds: [],
    channel: '',
    interval: 0,
    start: 0,
    time: '',
  };
}
