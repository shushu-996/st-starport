/**
 * MVU (MagVarUpdate) 核心纯函数层：
 * 1. 对齐上游 `MagicalAstrogy/MagVarUpdate` 的 `extensionSettings.mvu_settings` 结构，
 *    无损保留未知字段、`pi` 多服务商 OAuth 配置与 `internal` 标记；
 * 2. 支持将星港「API 保险箱」条目一键映射并写入 MVU `额外模型解析配置` 与 `api方案列表`
 *    （同步维护 `密钥` 与 `customApiKey` 双槽位，防止切源时丢 Key）；
 * 3. 提供保留 MVU 结构（纯值 Zod 树及旧版 `[值, "说明"]` 二元组、`$meta` 元数据）的深层变量增删改，
 *    以及 `stat_data -> display_data` 同步与智能输入值解析。
 */
import { isMvuPair } from './vars';

export type MvuUpdateMethod = '随AI输出' | '额外模型解析';
export type MvuModelSource = '与插头相同' | '自定义' | '更多';
export type MvuJailbreakStrategy = '使用内置破限' | '使用当前预设' | '使用其他预设';
export type MvuResponseFormat = '聊天消息' | '工具调用' | '格式化输出' | '格式化输出(v4兼容)';
export type MvuRequestStrategy =
  | '依次请求，失败后重试'
  | '同时请求多次'
  | '先请求一次, 失败后再同时请求多次';

export interface MvuApiProfile {
  [key: string]: unknown;
  名称: string;
  backend?: 'custom' | 'pi';
  api地址: string;
  密钥: string;
  模型名称: string;
  破限方案?: MvuJailbreakStrategy;
  其他预设名称?: string;
  随机头部?: boolean;
  应答格式?: MvuResponseFormat;
  关闭thinking?: boolean;
  兼容假流式?: boolean;
}

export interface MvuExtraModelConfig {
  [key: string]: unknown;
  破限方案: MvuJailbreakStrategy;
  其他预设名称: string;
  随机头部: boolean;
  应答格式: MvuResponseFormat;
  关闭thinking: boolean;
  兼容假流式: boolean;
  启用自动请求: boolean;
  最小请求字数: number;
  触发标签: string;
  请求方式: MvuRequestStrategy;
  请求次数: number;
  世界书条目白名单正则: string;
  世界书条目黑名单正则: string;
  模型来源: MvuModelSource;
  api地址: string;
  密钥: string;
  customApiKey: string;
  模型名称: string;
  温度: number;
  频率惩罚: number;
  存在惩罚: number;
  top_p: number;
  top_k: number;
  max_chat_history: number;
  最大回复token数: number;
  api方案列表: MvuApiProfile[];
  当前api方案: string;
}

export interface MvuAutoCleanupConfig {
  [key: string]: unknown;
  启用: boolean;
  快照保留间隔: number;
  要保留变量的最近楼层数: number;
  触发恢复变量的最近楼层数: number;
}

export interface MvuCompatConfig {
  [key: string]: unknown;
  更新到聊天变量: boolean;
  强制使用推荐的世界书全局设置: boolean;
  显示老旧功能: boolean;
  额外模型解析非阻塞: boolean;
  sendas不视为user消息: boolean;
}

export interface MvuNotificationConfig {
  [key: string]: unknown;
  MVU框架加载成功: boolean;
  变量初始化成功: boolean;
  变量更新出错: boolean;
  额外模型解析中: boolean;
}

export interface NormalizedMvuSettings {
  [key: string]: unknown;
  通知: MvuNotificationConfig;
  更新方式: MvuUpdateMethod;
  额外模型解析配置: MvuExtraModelConfig;
  自动清理变量: MvuAutoCleanupConfig;
  兼容性: MvuCompatConfig;
}

export interface MvuSnapshotRecord {
  id: string;
  label: string;
  floorIndex: number;
  createdAt: string;
  statData: Record<string, unknown>;
}

function isPlainRecord(v: unknown): v is Record<string, unknown> {
  return typeof v === 'object' && v !== null && !Array.isArray(v);
}

function cloneJsonSafe<T>(val: T): T {
  if (val === undefined || val === null || typeof val !== 'object') return val;
  try {
    return JSON.parse(JSON.stringify(val)) as T;
  } catch {
    return val;
  }
}

function clampNum(v: unknown, min: number, max: number, fallback: number): number {
  const n = typeof v === 'number' ? v : Number(v);
  if (!Number.isFinite(n)) return fallback;
  return Math.min(max, Math.max(min, n));
}

/** 对齐 MagVarUpdate `normalizeBaseURL`：去尾斜杠、剥离 `/models` 或 `/chat/completions`，无版本后缀时补 `/v1`。 */
export function normalizeMvuBaseUrl(rawUrl: string): string {
  const url = String(rawUrl ?? '').trim().replace(/\/+$/, '');
  if (!url) return '';
  if (/\/v\d+(?:beta|alpha)?(?:\/openai)?$/i.test(url)) return url;
  if (/\/models$/i.test(url)) return url.replace(/\/models$/i, '');
  if (/\/chat\/completions$/i.test(url)) return url.replace(/\/chat\/completions$/i, '');
  return `${url}/v1`;
}

/**
 * 将用户填写或保险箱导入的来源 + URL 转为可直接存入 MVU `api地址` 的连接串：
 * - 若保险箱条目未填自定义反代 URL（官方直连），自动补齐官方 OpenAI 兼容端点；
 * - 针对 `/v1beta/openai`（Gemini 官方兼容地址），自动补 `/chat/completions` 后缀，
 *   防止上游 MVU 自身的 `normalizeBaseURL` 误在其后追加 `/v1` 导致 404。
 */
export function toMvuStoredApiUrl(rawUrl: string, source = 'custom'): string {
  let u = String(rawUrl ?? '').trim();
  if (!u) {
    const s = String(source ?? '').toLowerCase();
    if (s === 'makersuite') u = 'https://generativelanguage.googleapis.com/v1beta/openai';
    else if (s === 'deepseek') u = 'https://api.deepseek.com/v1';
    else if (s === 'openrouter') u = 'https://openrouter.ai/api/v1';
    else if (s === 'openai') u = 'https://api.openai.com/v1';
    else if (s === 'xai') u = 'https://api.x.ai/v1';
    else if (s === 'siliconflow') u = 'https://api.siliconflow.cn/v1';
    else if (s === 'moonshot') u = 'https://api.moonshot.ai/v1';
    else if (s === 'mistralai') u = 'https://api.mistral.ai/v1';
    else if (s === 'zai') u = 'https://api.z.ai/api/paas/v4';
    else if (s === 'groq') u = 'https://api.groq.com/openai/v1';
    else if (s === 'chutes') u = 'https://llm.chutes.ai/v1';
    else if (s === 'fireworks') u = 'https://api.fireworks.ai/inference/v1';
    else if (s === 'nanogpt') u = 'https://nano-gpt.com/api/v1';
    else if (s === 'cometapi') u = 'https://api.cometapi.com/v1';
    else if (s === 'aimlapi') u = 'https://api.aimlapi.com/v1';
    else if (s === 'electronhub') u = 'https://api.electronhub.ai/v1';
  }
  const base = normalizeMvuBaseUrl(u);
  if (!base) return '';
  if (!/\/v\d+$/i.test(base) && /\/v\d+(?:beta|alpha)\/openai$/i.test(base)) {
    return `${base}/chat/completions`;
  }
  return base;
}

const VALID_JAILBREAKS = new Set<MvuJailbreakStrategy>(['使用内置破限', '使用当前预设', '使用其他预设']);
const VALID_FORMATS = new Set<MvuResponseFormat>(['聊天消息', '工具调用', '格式化输出', '格式化输出(v4兼容)']);
const VALID_STRATEGIES = new Set<MvuRequestStrategy>([
  '依次请求，失败后重试',
  '同时请求多次',
  '先请求一次, 失败后再同时请求多次',
]);
const VALID_SOURCES = new Set<MvuModelSource>(['与插头相同', '自定义', '更多']);

/** 读取并补齐 `mvu_settings` 默认值，同时 100% 保留 `pi`、`internal` 等上游专有字段并自动兼容旧版平铺结构。 */
export function normalizeMvuSettings(raw: unknown): NormalizedMvuSettings {
  const src = isPlainRecord(raw) ? cloneJsonSafe(raw) : {};
  const rawExtra = isPlainRecord(src.额外模型解析配置) ? src.额外模型解析配置 : {};
  const rawCleanup = isPlainRecord(src.自动清理变量)
    ? src.自动清理变量
    : isPlainRecord(src.auto_cleanup)
      ? src.auto_cleanup
      : {};
  const rawCompat = isPlainRecord(src.兼容性) ? src.兼容性 : {};
  const rawLegacy = isPlainRecord(src.legacy) ? src.legacy : {};
  const rawNotify = isPlainRecord(src.通知) ? src.通知 : {};

  // 兼容旧版 MVU 字段（发送预设 / 使用函数调用 / 自动触发额外模型解析 / 更新到聊天变量）
  const legacySendPreset = typeof rawExtra.发送预设 === 'boolean' ? rawExtra.发送预设 : undefined;
  const legacyFnCall = typeof rawExtra.使用函数调用 === 'boolean' ? rawExtra.使用函数调用 : undefined;

  const jailbreak: MvuJailbreakStrategy = VALID_JAILBREAKS.has(rawExtra.破限方案 as MvuJailbreakStrategy)
    ? (rawExtra.破限方案 as MvuJailbreakStrategy)
    : legacySendPreset
      ? '使用当前预设'
      : '使用内置破限';

  const respFormat: MvuResponseFormat = VALID_FORMATS.has(rawExtra.应答格式 as MvuResponseFormat)
    ? (rawExtra.应答格式 as MvuResponseFormat)
    : legacyFnCall
      ? '工具调用'
      : '聊天消息';

  const reqStrategy: MvuRequestStrategy = VALID_STRATEGIES.has(rawExtra.请求方式 as MvuRequestStrategy)
    ? (rawExtra.请求方式 as MvuRequestStrategy)
    : '依次请求，失败后重试';

  const modelSource: MvuModelSource = VALID_SOURCES.has(rawExtra.模型来源 as MvuModelSource)
    ? (rawExtra.模型来源 as MvuModelSource)
    : '与插头相同';

  const apiKey = typeof rawExtra.密钥 === 'string' ? rawExtra.密钥 : '';
  const customApiKey =
    typeof rawExtra.customApiKey === 'string' && rawExtra.customApiKey
      ? rawExtra.customApiKey
      : modelSource !== '更多'
        ? apiKey
        : '';

  const rawProfiles = Array.isArray(rawExtra.api方案列表) ? rawExtra.api方案列表 : [];
  const seenNames = new Set<string>();
  const profiles: MvuApiProfile[] = [];
  for (const item of rawProfiles) {
    if (!isPlainRecord(item)) continue;
    const name = String(item.名称 ?? '').trim();
    if (!name || seenNames.has(name)) continue;
    seenNames.add(name);
    profiles.push({
      ...item,
      名称: name,
      backend: item.backend === 'pi' ? 'pi' : 'custom',
      api地址: typeof item.api地址 === 'string' ? item.api地址 : '',
      密钥: typeof item.密钥 === 'string' ? item.密钥 : '',
      模型名称: typeof item.模型名称 === 'string' ? item.模型名称 : '',
    });
  }

  let activeProfileName = typeof rawExtra.当前api方案 === 'string' ? rawExtra.当前api方案.trim() : '';
  if (activeProfileName && !seenNames.has(activeProfileName)) {
    activeProfileName = profiles[0]?.名称 ?? '';
  }

  const nextExtra: MvuExtraModelConfig = {
    ...rawExtra,
    破限方案: jailbreak,
    其他预设名称: typeof rawExtra.其他预设名称 === 'string' ? rawExtra.其他预设名称 : '',
    随机头部: typeof rawExtra.随机头部 === 'boolean' ? rawExtra.随机头部 : true,
    应答格式: respFormat,
    关闭thinking: typeof rawExtra.关闭thinking === 'boolean' ? rawExtra.关闭thinking : false,
    兼容假流式: typeof rawExtra.兼容假流式 === 'boolean' ? rawExtra.兼容假流式 : false,
    启用自动请求:
      typeof rawExtra.启用自动请求 === 'boolean'
        ? rawExtra.启用自动请求
        : typeof src.自动触发额外模型解析 === 'boolean'
          ? src.自动触发额外模型解析
          : true,
    最小请求字数: Math.max(0, Math.floor(clampNum(rawExtra.最小请求字数, 0, 1_000_000, 0))),
    触发标签: typeof rawExtra.触发标签 === 'string' ? rawExtra.触发标签 : '',
    请求方式: reqStrategy,
    请求次数: Math.max(1, Math.round(clampNum(rawExtra.请求次数, 1, 10, 3))),
    世界书条目白名单正则: typeof rawExtra.世界书条目白名单正则 === 'string' ? rawExtra.世界书条目白名单正则 : '',
    世界书条目黑名单正则: typeof rawExtra.世界书条目黑名单正则 === 'string' ? rawExtra.世界书条目黑名单正则 : '',
    模型来源: modelSource,
    api地址: typeof rawExtra.api地址 === 'string' ? rawExtra.api地址 : 'http://localhost:1234/v1',
    密钥: apiKey,
    customApiKey,
    模型名称: typeof rawExtra.模型名称 === 'string' ? rawExtra.模型名称 : 'gemini-2.5-flash-nothinking',
    温度: clampNum(rawExtra.温度, 0, 2, 1),
    频率惩罚: clampNum(rawExtra.频率惩罚, -2, 2, 0),
    存在惩罚: clampNum(rawExtra.存在惩罚, -2, 2, 0),
    top_p: clampNum(rawExtra.top_p, 0, 1, 1),
    top_k: Math.round(clampNum(rawExtra.top_k, 0, 500, 0)),
    max_chat_history: Math.round(clampNum(rawExtra.max_chat_history, 2, 100, 2)),
    最大回复token数: Math.max(0, Math.round(clampNum(rawExtra.最大回复token数, 0, 262144, 4096))),
    api方案列表: profiles,
    当前api方案: activeProfileName,
  };
  delete nextExtra.发送预设;

  const updateMethod: MvuUpdateMethod = src.更新方式 === '额外模型解析' ? '额外模型解析' : '随AI输出';

  return {
    ...src,
    通知: {
      ...rawNotify,
      MVU框架加载成功: typeof rawNotify.MVU框架加载成功 === 'boolean' ? rawNotify.MVU框架加载成功 : true,
      变量初始化成功: typeof rawNotify.变量初始化成功 === 'boolean' ? rawNotify.变量初始化成功 : true,
      变量更新出错: typeof rawNotify.变量更新出错 === 'boolean' ? rawNotify.变量更新出错 : false,
      额外模型解析中: typeof rawNotify.额外模型解析中 === 'boolean' ? rawNotify.额外模型解析中 : true,
    },
    更新方式: updateMethod,
    额外模型解析配置: nextExtra,
    自动清理变量: {
      ...rawCleanup,
      启用: typeof rawCleanup.启用 === 'boolean' ? rawCleanup.启用 : true,
      快照保留间隔: Math.max(5, Math.round(clampNum(rawCleanup.快照保留间隔 ?? src.快照保留间隔, 5, 1000, 50))),
      要保留变量的最近楼层数: Math.max(1, Math.round(clampNum(rawCleanup.要保留变量的最近楼层数, 1, 1000, 20))),
      触发恢复变量的最近楼层数: Math.max(1, Math.round(clampNum(rawCleanup.触发恢复变量的最近楼层数, 1, 1000, 10))),
    },
    兼容性: {
      ...rawCompat,
      更新到聊天变量:
        typeof rawCompat.更新到聊天变量 === 'boolean'
          ? rawCompat.更新到聊天变量
          : typeof src.更新到聊天变量 === 'boolean'
            ? src.更新到聊天变量
            : false,
      强制使用推荐的世界书全局设置:
        typeof rawCompat.强制使用推荐的世界书全局设置 === 'boolean' ? rawCompat.强制使用推荐的世界书全局设置 : true,
      显示老旧功能:
        typeof rawCompat.显示老旧功能 === 'boolean'
          ? rawCompat.显示老旧功能
          : typeof rawLegacy.显示老旧功能 === 'boolean'
            ? rawLegacy.显示老旧功能
            : false,
      额外模型解析非阻塞: typeof rawCompat.额外模型解析非阻塞 === 'boolean' ? rawCompat.额外模型解析非阻塞 : false,
      sendas不视为user消息:
        typeof rawCompat.sendas不视为user消息 === 'boolean'
          ? rawCompat.sendas不视为user消息
          : typeof rawCompat.sandas不视为user消息 === 'boolean'
            ? rawCompat.sandas不视为user消息
            : false,
    },
  };
}

/** 将星港「API 保险箱」或手动填写的渠道一键套用到 MVU `额外模型解析配置`，并同步写入 `api方案列表`。 */
export function applyVaultChannelToMvuSettings(
  raw: unknown,
  channel: { name: string; url: string; apiKey: string; model: string; source?: string },
  opts: { enableExtraMethod?: boolean; saveToProfile?: boolean } = {},
): NormalizedMvuSettings {
  const next = normalizeMvuSettings(raw);
  const ex = next.额外模型解析配置;
  const cleanName = String(channel.name ?? '').trim() || '星港副API';
  const cleanUrl = toMvuStoredApiUrl(channel.url, channel.source);
  const cleanKey = String(channel.apiKey ?? '').trim();
  const cleanModel = String(channel.model ?? '').trim();

  if (opts.enableExtraMethod !== false) {
    next.更新方式 = '额外模型解析';
  }
  ex.模型来源 = '自定义';
  if (cleanUrl) ex.api地址 = cleanUrl;
  // 若保险箱条目有明文 Key 则同步更新密钥与 customApiKey；若留空（仅存服务端 secret）则保留原有 MVU Key 不误清
  if (cleanKey) {
    ex.密钥 = cleanKey;
    ex.customApiKey = cleanKey;
  }
  if (cleanModel) ex.模型名称 = cleanModel;

  if (opts.saveToProfile !== false) {
    const profileEntry: MvuApiProfile = {
      名称: cleanName,
      backend: 'custom',
      api地址: ex.api地址,
      密钥: ex.密钥,
      模型名称: ex.模型名称,
      破限方案: ex.破限方案,
      其他预设名称: ex.其他预设名称,
      随机头部: ex.随机头部,
      应答格式: ex.应答格式,
      关闭thinking: ex.关闭thinking,
      兼容假流式: ex.兼容假流式,
    };
    const idx = ex.api方案列表.findIndex((p) => p.名称 === cleanName);
    if (idx >= 0) {
      ex.api方案列表 = ex.api方案列表.map((p, i) => (i === idx ? { ...p, ...profileEntry } : p));
    } else {
      ex.api方案列表 = [...ex.api方案列表, profileEntry];
    }
    ex.当前api方案 = cleanName;
  }
  return next;
}

/** 切换并应用 MVU `api方案列表` 中的已有方案（完整保留 `pi` 方案原有结构）。 */
export function selectMvuApiProfile(raw: unknown, profileName: string): NormalizedMvuSettings {
  const next = normalizeMvuSettings(raw);
  const ex = next.额外模型解析配置;
  const target = String(profileName ?? '').trim();
  if (!target) {
    ex.当前api方案 = '';
    return next;
  }
  const found = ex.api方案列表.find((p) => p.名称 === target);
  if (!found) return next;

  ex.当前api方案 = found.名称;
  if (found.破限方案 && VALID_JAILBREAKS.has(found.破限方案)) ex.破限方案 = found.破限方案;
  if (typeof found.其他预设名称 === 'string') ex.其他预设名称 = found.其他预设名称;
  if (typeof found.随机头部 === 'boolean') ex.随机头部 = found.随机头部;
  if (found.应答格式 && VALID_FORMATS.has(found.应答格式)) ex.应答格式 = found.应答格式;
  if (typeof found.关闭thinking === 'boolean') ex.关闭thinking = found.关闭thinking;
  if (typeof found.兼容假流式 === 'boolean') ex.兼容假流式 = found.兼容假流式;

  if (found.backend === 'pi') {
    ex.模型来源 = '更多';
    ex.密钥 = found.密钥;
    if (isPlainRecord(found.pi)) {
      const prevPi = isPlainRecord(ex.pi) ? ex.pi : {};
      ex.pi = {
        ...prevPi,
        ...cloneJsonSafe(found.pi),
        credentials: isPlainRecord(prevPi.credentials) ? cloneJsonSafe(prevPi.credentials) : {},
        apiKeys: isPlainRecord(prevPi.apiKeys) ? cloneJsonSafe(prevPi.apiKeys) : {},
      };
    }
  } else {
    ex.模型来源 = '自定义';
    ex.api地址 = found.api地址;
    ex.密钥 = found.密钥;
    ex.customApiKey = found.密钥;
    ex.模型名称 = found.模型名称;
  }
  return next;
}

/** 将当前 MVU 自定义副 API 连接保存/另存为 `api方案列表` 方案。 */
export function saveCurrentMvuCustomProfile(raw: unknown, profileName?: string): NormalizedMvuSettings {
  const next = normalizeMvuSettings(raw);
  const ex = next.额外模型解析配置;
  const targetName = String(profileName ?? ex.当前api方案 ?? '').trim() || '默认';
  const entry: MvuApiProfile = {
    名称: targetName,
    backend: 'custom',
    api地址: toMvuStoredApiUrl(ex.api地址) || ex.api地址,
    密钥: ex.密钥,
    模型名称: ex.模型名称.trim(),
    破限方案: ex.破限方案,
    其他预设名称: ex.其他预设名称,
    随机头部: ex.随机头部,
    应答格式: ex.应答格式,
    关闭thinking: ex.关闭thinking,
    兼容假流式: ex.兼容假流式,
  };
  ex.api地址 = entry.api地址;
  ex.customApiKey = ex.密钥;
  const idx = ex.api方案列表.findIndex((p) => p.名称 === targetName);
  if (idx >= 0) {
    ex.api方案列表 = ex.api方案列表.map((p, i) => (i === idx ? { ...p, ...entry, pi: undefined } : p));
  } else {
    ex.api方案列表 = [...ex.api方案列表, entry];
  }
  ex.当前api方案 = targetName;
  return next;
}

/** 删除指定名称的 MVU 副 API 方案。 */
export function deleteMvuApiProfile(raw: unknown, profileName: string): NormalizedMvuSettings {
  const next = normalizeMvuSettings(raw);
  const ex = next.额外模型解析配置;
  const target = String(profileName ?? '').trim();
  if (!target) return next;
  ex.api方案列表 = ex.api方案列表.filter((p) => p.名称 !== target);
  if (ex.当前api方案 === target) {
    const fallback = ex.api方案列表[0];
    if (fallback) return selectMvuApiProfile(next, fallback.名称);
    ex.当前api方案 = '';
  }
  return next;
}

// ------------------------------------------------ 变量深层安全修改（保 VWD 二元组 & $meta） ---

/**
 * 在嵌套对象树中按 `a.b.c` 路径定位并修改值：
 * - 支持键名本身包含 `.` 的贪心回退匹配（例如 `角色.神乐.光` 优先匹配已存在的键）；
 * - 若原叶子是旧版 MVU VWD `[旧值, "描述说明"]` 二元组，自动保留第二项描述说明只替换第 0 项；
 * - 若中间某层是 `[对象, "分组说明"]` 嵌套 VWD，也能正确钻入第 0 项对象修改；
 * - 原地不破坏 `$meta` 等同级隐藏键，返回深拷贝后的新树。
 */
export function setDeepVarPreservingShape(
  root: Record<string, unknown>,
  dotPath: string,
  nextValue: unknown,
): Record<string, unknown> {
  const cloned = cloneJsonSafe(isPlainRecord(root) ? root : {});
  const cleanPath = String(dotPath ?? '').trim();
  if (!cleanPath) return cloned;

  const parts = cleanPath.split('.').filter(Boolean);
  if (parts.length === 0) return cloned;

  function step(container: Record<string, unknown>, idx: number): void {
    // 优先检查是否存在包含点的完整现存键（兼容键名中自带 '.' 的罕见角色卡字段）
    for (let end = parts.length; end > idx + 1; end--) {
      const joinedKey = parts.slice(idx, end).join('.');
      if (Object.prototype.hasOwnProperty.call(container, joinedKey)) {
        if (end === parts.length) {
          const cur = container[joinedKey];
          if (isMvuPair(cur) && !isPlainRecord(cur[0])) {
            container[joinedKey] = [cloneJsonSafe(nextValue), cur[1]];
          } else {
            container[joinedKey] = cloneJsonSafe(nextValue);
          }
          return;
        }
        const mid = container[joinedKey];
        if (isMvuPair(mid) && isPlainRecord(mid[0])) {
          step(mid[0], end);
          return;
        }
        if (isPlainRecord(mid)) {
          step(mid, end);
          return;
        }
      }
    }

    const key = parts[idx];
    if (idx === parts.length - 1) {
      const cur = container[key];
      if (isMvuPair(cur) && !isPlainRecord(cur[0])) {
        container[key] = [cloneJsonSafe(nextValue), cur[1]];
      } else {
        container[key] = cloneJsonSafe(nextValue);
      }
      return;
    }

    const nextNode = container[key];
    if (isMvuPair(nextNode) && isPlainRecord(nextNode[0])) {
      step(nextNode[0], idx + 1);
      return;
    }
    if (!isPlainRecord(nextNode)) {
      const fresh: Record<string, unknown> = {};
      container[key] = fresh;
      step(fresh, idx + 1);
      return;
    }
    step(nextNode, idx + 1);
  }

  step(cloned, 0);
  return cloned;
}

/** 按 `a.b.c` 路径安全删除嵌套变量键，返回 `{ tree, deleted }`。 */
export function deleteDeepVarPreservingShape(
  root: Record<string, unknown>,
  dotPath: string,
): { tree: Record<string, unknown>; deleted: boolean } {
  const cloned = cloneJsonSafe(isPlainRecord(root) ? root : {});
  const cleanPath = String(dotPath ?? '').trim();
  if (!cleanPath) return { tree: cloned, deleted: false };
  const parts = cleanPath.split('.').filter(Boolean);
  if (parts.length === 0) return { tree: cloned, deleted: false };

  let deleted = false;
  function step(container: Record<string, unknown>, idx: number): void {
    for (let end = parts.length; end > idx + 1; end--) {
      const joinedKey = parts.slice(idx, end).join('.');
      if (Object.prototype.hasOwnProperty.call(container, joinedKey)) {
        if (end === parts.length) {
          delete container[joinedKey];
          deleted = true;
          return;
        }
        const mid = container[joinedKey];
        if (isMvuPair(mid) && isPlainRecord(mid[0])) {
          step(mid[0], end);
          return;
        }
        if (isPlainRecord(mid)) {
          step(mid, end);
          return;
        }
      }
    }
    const key = parts[idx];
    if (idx === parts.length - 1) {
      if (Object.prototype.hasOwnProperty.call(container, key)) {
        delete container[key];
        deleted = true;
      }
      return;
    }
    const nextNode = container[key];
    if (isMvuPair(nextNode) && isPlainRecord(nextNode[0])) {
      step(nextNode[0], idx + 1);
    } else if (isPlainRecord(nextNode)) {
      step(nextNode, idx + 1);
    }
  }

  step(cloned, 0);
  return { tree: cloned, deleted };
}

/**
 * 由 `stat_data` 生成同步的 `display_data`：
 * - 若原先 `display_data` 已剥离了 VWD `[值, "说明"]` 为纯值结构，则递归剥离二元组并剔除 `$meta`；
 * - 否则深拷贝 `stat_data`（对齐 `MagVarUpdate/src/button.ts` 行为），确保前端状态栏立即可读到最新值。
 */
export function buildSyncedDisplayData(
  statData: Record<string, unknown>,
  prevDisplayData?: unknown,
): Record<string, unknown> {
  const prevUsesPureUnwrapped = (() => {
    if (!isPlainRecord(prevDisplayData)) return false;
    // 检查 statData 里含二元组、而 prevDisplayData 同位置已解包成纯值的情况
    for (const [k, v] of Object.entries(statData)) {
      if (k === '$meta') continue;
      if (isMvuPair(v) && Object.prototype.hasOwnProperty.call(prevDisplayData, k) && !Array.isArray(prevDisplayData[k])) {
        return true;
      }
    }
    return false;
  })();

  if (!prevUsesPureUnwrapped) {
    return cloneJsonSafe(statData);
  }

  function unwrap(node: unknown): unknown {
    if (isMvuPair(node)) {
      return isPlainRecord(node[0]) ? unwrap(node[0]) : cloneJsonSafe(node[0]);
    }
    if (isPlainRecord(node)) {
      const out: Record<string, unknown> = {};
      for (const [k, v] of Object.entries(node)) {
        if (k === '$meta') continue;
        out[k] = unwrap(v);
      }
      return out;
    }
    return cloneJsonSafe(node);
  }

  return unwrap(statData) as Record<string, unknown>;
}

export type VarValueKind = 'string' | 'number' | 'boolean' | 'json';

export function detectVarValueKind(value: unknown): VarValueKind {
  if (typeof value === 'number') return 'number';
  if (typeof value === 'boolean') return 'boolean';
  if (typeof value === 'string') return 'string';
  return 'json';
}

/** 将界面编辑框输入按目标类型解析为精确 JS 值，JSON 语法有误时抛出易懂的中文提示。 */
export function parseTypedVarInput(rawInput: string, kind: VarValueKind): unknown {
  if (kind === 'string') return rawInput;
  if (kind === 'boolean') {
    const t = rawInput.trim().toLowerCase();
    return t === 'true' || t === '1' || t === 'yes' || t === '是' || t === '开启';
  }
  if (kind === 'number') {
    const normalized = rawInput.normalize('NFKC').trim();
    if (!normalized) throw new Error('请输入有效的数字');
    const n = Number(normalized);
    if (!Number.isFinite(n)) throw new Error(`「${rawInput}」不是合法的数字`);
    return n;
  }
  const trimmed = rawInput.trim();
  if (!trimmed) throw new Error('JSON 内容不能为空（空数组请写 []，空对象请写 {}）');
  try {
    return JSON.parse(trimmed);
  } catch (err) {
    throw new Error(`JSON 格式有误，请检查引号或逗号：${(err as Error).message}`);
  }
}

// ------------------------------------------------ MVU 脚本识别与双开冲突诊断 ---

export interface MvuScriptDescriptor {
  scope: 'global' | 'preset' | 'character';
  folderId?: string;
  folderName?: string;
  folderEnabled: boolean;
  groupAllowed: boolean;
  scriptId: string;
  scriptName: string;
  scriptEnabled: boolean;
  variant: 'bundle' | 'zod' | 'other';
  regionHint: 'cn' | 'global' | 'unknown';
}

/** 识别一段酒馆助手脚本是否属于 MVU 框架加载器（排除仅普通调用 `Mvu.events` 的纯状态栏 UI 脚本）。 */
export function classifyMvuLoaderScript(name: string, content: string): {
  isLoader: boolean;
  variant: 'bundle' | 'zod' | 'other';
  regionHint: 'cn' | 'global' | 'unknown';
} | null {
  const hay = `${name}\n${content}`;
  const hasBundleImport = /MagVarUpdate[\s\S]{0,160}bundle\.js|registerAsUniqueScript\(\s*['"]MVU变量框架['"]\s*\)/i.test(hay);
  const hasMvuZodBundle = /mvu_zod|registerMvuSchema/i.test(hay) && /import\s*\(|jsdelivr|unpkg|esm\.sh|gitmirror|ghproxy/i.test(hay);
  const nameLooksLikeMvu = /\bmvu\b|MagVarUpdate|MVU变量框架/i.test(name) && /import|fetch|bundle\.js/i.test(content);

  if (!hasBundleImport && !hasMvuZodBundle && !nameLooksLikeMvu) return null;

  const regionHint: 'cn' | 'global' | 'unknown' =
    /国内|cn\b|testingcf\.jsdelivr|fastly\.jsdelivr|gcore\.jsdelivr|gitmirror|ghproxy|kkgithub|jsdelivr\.b-cdn/i.test(hay)
      ? 'cn'
      : /国外|国际|global\b|cdn\.jsdelivr\.net/i.test(hay)
        ? 'global'
        : 'unknown';

  const variant: 'bundle' | 'zod' | 'other' = hasBundleImport ? 'bundle' : hasMvuZodBundle ? 'zod' : 'other';
  return { isLoader: hasBundleImport || nameLooksLikeMvu, variant, regionHint };
}
