/**
 * 星声（StarVoice）核心纯函数引擎：
 * - OpenAI 兼容 `/v1/audio/speech` 地址智能归一化（兼容各类中转站、OpenAI、硅基流动 CosyVoice / Fish Speech 与直接从聊天反代复制来的 URL）；
 * - 剧情正文清洗（复用导演正文剥离器清掉思考块、水印、状态栏与底部选项，并进一步剥离 Markdown 链接/图片/代码块/分隔线等干扰朗读的符号）；
 * - 三档朗读模式切分：「仅读引号台词 (`dialogue`)」「全文朗读 (`full`)」「旁白+对话分音色 (`split`)」；
 * - 群像多角色台词归属识别（支持剧本式前缀 `角色：“……”`、前置主语 `角色冷笑：“……”`、防受话人误判 `沈清晏看着林晚说：“……”` 与后置归属 `“……”沈清晏道`）；
 * - 按音色边界的自然断句分块（首句秒响 + 同音色短句合并防碎请求 + 超长独白自动在句末安全切分）。
 */
import { extractStoryBodyForDirector } from './illust';

export type TtsProviderId = 'openai' | 'browser';
export type TtsTransportMode = 'auto' | 'server' | 'browser';
export type TtsReadMode = 'dialogue' | 'full' | 'split';
export type TtsAudioFormat = 'mp3' | 'wav' | 'opus';
export type TtsVoiceGender = 'male' | 'female' | 'neutral';

export interface TtsVoiceEntry {
  id: string;
  /** 面板显示的友好名称，如「Onyx · 低沉磁性男声」 */
  name: string;
  /** 发送给 `/v1/audio/speech` 的真实 `voice` 参数值，如 `onyx` 或 `FunAudioLLM/CosyVoice2-0.5B:alex` */
  voice: string;
  /** 可选绑定的专属模型（如硅基流动 CosyVoice2 音色绑定 `FunAudioLLM/CosyVoice2-0.5B`；留空则使用全局模型） */
  model?: string;
  gender?: TtsVoiceGender;
  descZh?: string;
  /** 可选单音色独立语速覆盖（`0.5 ~ 2.0`，未设则走全局语速） */
  speed?: number;
  /** `gpt-4o-mini-tts` 等模型支持的可选语气指令 */
  instructions?: string;
  source?: 'builtin' | 'custom';
  updatedAt: string;
}

export interface TtsCastRule {
  id: string;
  /** 角色主名称（如「沈清晏」） */
  characterName: string;
  /** 可选称呼/简称列表（如 `["清晏", "师尊"]`） */
  aliases?: string[];
  /** 绑定的 `TtsVoiceEntry.id` */
  voiceId: string;
  enabled?: boolean;
}

export interface TtsConfig {
  /** 是否开启星声聊天内快捷入口（楼层喇叭与划词朗读） */
  enabled: boolean;
  /** 语音合成驱动：`openai`（OpenAI 兼容 `/v1/audio/speech`）或 `browser`（系统内置免费语音兜底） */
  provider: TtsProviderId;
  /** 请求链路：`auto` 默认优先走酒馆服务端代发免跨域（不可用或带自定义语气指令时回退浏览器直连） */
  transportMode: TtsTransportMode;
  apiRef?: string;
  apiUrl: string;
  apiKey: string;
  model: string;
  responseFormat: TtsAudioFormat;
  /** 全局语速倍率 `0.5 ~ 2.0` */
  speed: number;
  /** 播放音量 `0.05 ~ 1.0` */
  volume: number;
  /** 朗读范围：`dialogue` 仅读引号台词 / `full` 全文朗读 / `split` 旁白+对话分音色 */
  readMode: TtsReadMode;
  /** 已保存的接口声线；区分用户明确选择和空配置的内置占位值。 */
  savedApiVoiceIds?: string[];
  /** 全局默认角色音色 ID */
  defaultCharVoiceId: string;
  /** 旁白音色 ID（`split` 模式下用于非引号叙述段落） */
  narratorVoiceId: string;
  /** 主控 User 台词专属音色 ID（留空表示不单独区分主控台词） */
  userVoiceId: string;
  /** 自动播报时是否也朗读玩家自己发出的楼层（默认 false；手动点小喇叭始终可读） */
  readUserMessages: boolean;
  /** AI 回复生成完毕后是否自动朗读最新一楼（默认 false） */
  autoPlay: boolean;
  /** 临时暂停自动播报 */
  autoPlayPaused: boolean;
  /** 是否在聊天楼层右上角显示「🔊」朗读按钮 */
  showFloorBtn: boolean;
  /** 是否在划词悬浮胶囊显示「🔊 朗读」快捷按钮 */
  selectionPillEnabled: boolean;
  /** 仅读台词/分角模式下，是否同时把『……』心声单引号也当作有声台词朗读（默认 false） */
  includeInnerQuotes: boolean;
  updatedAt: string;
}

export interface TtsPlayableChunk {
  index: number;
  kind: 'dialogue' | 'narration';
  text: string;
  speakerName: string;
  voiceId: string;
}

export const TTS_ENDPOINT_PRESETS: ReadonlyArray<{
  id: string;
  label: string;
  apiUrl: string;
  defaultModel: string;
  models: readonly string[];
  defaultVoiceId: string;
  hint: string;
}> = [
  {
    id: 'openai-compat',
    label: 'OpenAI / 通用中转站',
    apiUrl: 'https://api.openai.com/v1',
    defaultModel: 'gpt-4o-mini-tts',
    models: ['gpt-4o-mini-tts', 'tts-1', 'tts-1-hd'],
    defaultVoiceId: 'oai-onyx',
    hint: '兼容各类 NewAPI / OneAPI 中转站与 OpenAI 官方，也可一键从星航台 API 保险箱带入地址与密钥。',
  },
  {
    id: 'siliconflow',
    label: '硅基流动 SiliconFlow (CosyVoice2)',
    apiUrl: 'https://api.siliconflow.cn/v1',
    defaultModel: 'FunAudioLLM/CosyVoice2-0.5B',
    models: ['FunAudioLLM/CosyVoice2-0.5B', 'fnlp/MOSS-TTSD-v0.5'],
    defaultVoiceId: 'sf-alex',
    hint: '中文气口自然，内置 CosyVoice2 八款男女声线，也可在音色库添加自己上传的克隆音色 URI。',
  },
];

export const BUILTIN_TTS_VOICES: ReadonlyArray<TtsVoiceEntry> = [
  // OpenAI & 通用中转站标准音色
  {
    id: 'oai-onyx',
    name: 'Onyx · 低沉磁性男声',
    voice: 'onyx',
    gender: 'male',
    descZh: '成熟冷冽低音，适合冷峻上位者、年上男主',
    source: 'builtin',
    updatedAt: '2026-12-10T00:00:00.000Z',
  },
  {
    id: 'oai-echo',
    name: 'Echo · 温润清朗青年',
    voice: 'echo',
    gender: 'male',
    descZh: '柔和清朗少年/青年感，适合温柔学长、清雅公子',
    source: 'builtin',
    updatedAt: '2026-12-10T00:00:00.000Z',
  },
  {
    id: 'oai-ash',
    name: 'Ash · 沉稳质感男声',
    voice: 'ash',
    gender: 'male',
    descZh: '干净克制中低音，咬字清晰，适合理性角色与冷感旁白',
    source: 'builtin',
    updatedAt: '2026-12-10T00:00:00.000Z',
  },
  {
    id: 'oai-fable',
    name: 'Fable · 戏剧故事感声线',
    voice: 'fable',
    gender: 'neutral',
    descZh: '富有抑扬顿挫与叙事张力，适合西幻角色或沉浸旁白',
    source: 'builtin',
    updatedAt: '2026-12-10T00:00:00.000Z',
  },
  {
    id: 'oai-ballad',
    name: 'Ballad · 柔和情绪男声',
    voice: 'ballad',
    gender: 'male',
    descZh: '微带呼吸感与抒情温度，适合细腻情感对手戏',
    source: 'builtin',
    updatedAt: '2026-12-10T00:00:00.000Z',
  },
  {
    id: 'oai-nova',
    name: 'Nova · 清亮灵动女声',
    voice: 'nova',
    gender: 'female',
    descZh: '明快鲜活少女/青年女声，适合灵动女主与轻快对话',
    source: 'builtin',
    updatedAt: '2026-12-10T00:00:00.000Z',
  },
  {
    id: 'oai-shimmer',
    name: 'Shimmer · 温柔知性女声',
    voice: 'shimmer',
    gender: 'female',
    descZh: '轻柔舒缓女中音，适合温柔御姐、治愈角色或舒缓旁白',
    source: 'builtin',
    updatedAt: '2026-12-10T00:00:00.000Z',
  },
  {
    id: 'oai-coral',
    name: 'Coral · 亲切自然女声',
    voice: 'coral',
    gender: 'female',
    descZh: '自然松弛的日常对话声线，适合现代日常与主控配音',
    source: 'builtin',
    updatedAt: '2026-12-10T00:00:00.000Z',
  },
  {
    id: 'oai-sage',
    name: 'Sage · 清冷沉静女声',
    voice: 'sage',
    gender: 'female',
    descZh: '冷静克制、平和内敛，适合清冷人设与小说旁白',
    source: 'builtin',
    updatedAt: '2026-12-10T00:00:00.000Z',
  },
  {
    id: 'oai-alloy',
    name: 'Alloy · 均衡中性旁白',
    voice: 'alloy',
    gender: 'neutral',
    descZh: '干净均衡，适合默认旁白',
    source: 'builtin',
    updatedAt: '2026-12-10T00:00:00.000Z',
  },
  // 硅基流动 CosyVoice2 中文原生男女音色
  {
    id: 'sf-alex',
    name: 'CosyVoice · 沉稳男声 (Alex)',
    voice: 'FunAudioLLM/CosyVoice2-0.5B:alex',
    model: 'FunAudioLLM/CosyVoice2-0.5B',
    gender: 'male',
    descZh: '硅基流动中文原生男声，自然流畅无洋腔',
    source: 'builtin',
    updatedAt: '2026-12-10T00:00:00.000Z',
  },
  {
    id: 'sf-benjamin',
    name: 'CosyVoice · 低沉醇厚男声 (Benjamin)',
    voice: 'FunAudioLLM/CosyVoice2-0.5B:benjamin',
    model: 'FunAudioLLM/CosyVoice2-0.5B',
    gender: 'male',
    descZh: '硅基流动低音男声，富有压迫感与成熟磁性',
    source: 'builtin',
    updatedAt: '2026-12-10T00:00:00.000Z',
  },
  {
    id: 'sf-charles',
    name: 'CosyVoice · 温雅公子音 (Charles)',
    voice: 'FunAudioLLM/CosyVoice2-0.5B:charles',
    model: 'FunAudioLLM/CosyVoice2-0.5B',
    gender: 'male',
    descZh: '硅基流动清润男声，适合古风公子与温和角色',
    source: 'builtin',
    updatedAt: '2026-12-10T00:00:00.000Z',
  },
  {
    id: 'sf-david',
    name: 'CosyVoice · 清朗少年音 (David)',
    voice: 'FunAudioLLM/CosyVoice2-0.5B:david',
    model: 'FunAudioLLM/CosyVoice2-0.5B',
    gender: 'male',
    descZh: '硅基流动年轻明朗男声，适合少年感角色',
    source: 'builtin',
    updatedAt: '2026-12-10T00:00:00.000Z',
  },
  {
    id: 'sf-anna',
    name: 'CosyVoice · 温婉女声 (Anna)',
    voice: 'FunAudioLLM/CosyVoice2-0.5B:anna',
    model: 'FunAudioLLM/CosyVoice2-0.5B',
    gender: 'female',
    descZh: '硅基流动柔和中文女声，适合旁白与温柔女主',
    source: 'builtin',
    updatedAt: '2026-12-10T00:00:00.000Z',
  },
  {
    id: 'sf-bella',
    name: 'CosyVoice · 清甜少女音 (Bella)',
    voice: 'FunAudioLLM/CosyVoice2-0.5B:bella',
    model: 'FunAudioLLM/CosyVoice2-0.5B',
    gender: 'female',
    descZh: '硅基流动灵动清甜女声，咬字轻盈自然',
    source: 'builtin',
    updatedAt: '2026-12-10T00:00:00.000Z',
  },
  {
    id: 'sf-claire',
    name: 'CosyVoice · 清冷知性女声 (Claire)',
    voice: 'FunAudioLLM/CosyVoice2-0.5B:claire',
    model: 'FunAudioLLM/CosyVoice2-0.5B',
    gender: 'female',
    descZh: '硅基流动冷静沉稳女声，适合御姐或沉浸旁白',
    source: 'builtin',
    updatedAt: '2026-12-10T00:00:00.000Z',
  },
  {
    id: 'sf-diana',
    name: 'CosyVoice · 明艳大气女声 (Diana)',
    voice: 'FunAudioLLM/CosyVoice2-0.5B:diana',
    model: 'FunAudioLLM/CosyVoice2-0.5B',
    gender: 'female',
    descZh: '硅基流动饱满女声，情绪表现清晰',
    source: 'builtin',
    updatedAt: '2026-12-10T00:00:00.000Z',
  },
];

export function clampTtsSpeed(raw: unknown): number {
  const n = Number(raw);
  if (!Number.isFinite(n)) return 1;
  return Math.round(Math.min(2.0, Math.max(0.5, n)) * 100) / 100;
}

export function clampTtsVolume(raw: unknown): number {
  const n = Number(raw);
  if (!Number.isFinite(n)) return 1;
  return Math.round(Math.min(1.0, Math.max(0.05, n)) * 100) / 100;
}

export function defaultTtsConfig(): TtsConfig {
  return {
    enabled: true,
    provider: 'openai',
    transportMode: 'auto',
    apiUrl: '',
    apiKey: '',
    model: 'gpt-4o-mini-tts',
    responseFormat: 'mp3',
    speed: 1.0,
    volume: 1.0,
    readMode: 'dialogue',
    defaultCharVoiceId: 'oai-onyx',
    narratorVoiceId: 'oai-alloy',
    userVoiceId: '',
    readUserMessages: false,
    autoPlay: false,
    autoPlayPaused: false,
    showFloorBtn: true,
    selectionPillEnabled: true,
    includeInnerQuotes: false,
    updatedAt: '',
  };
}

export function resolveTtsConfig(raw?: Partial<TtsConfig> | null): TtsConfig {
  const d = defaultTtsConfig();
  if (!raw || typeof raw !== 'object') return d;
  const provider: TtsProviderId = raw.provider === 'browser' ? 'browser' : 'openai';
  const transportMode: TtsTransportMode =
    raw.transportMode === 'server' || raw.transportMode === 'browser' ? raw.transportMode : 'auto';
  const readMode: TtsReadMode =
    raw.readMode === 'full' || raw.readMode === 'split' ? raw.readMode : 'dialogue';
  const responseFormat: TtsAudioFormat =
    raw.responseFormat === 'wav' || raw.responseFormat === 'opus' ? raw.responseFormat : 'mp3';
  return {
    enabled: raw.enabled !== false,
    provider,
    transportMode,
    apiRef: typeof raw.apiRef === 'string' ? raw.apiRef : '',
    apiUrl: typeof raw.apiUrl === 'string' ? raw.apiUrl.trim() : d.apiUrl,
    apiKey: typeof raw.apiKey === 'string' ? raw.apiKey.trim() : d.apiKey,
    model: typeof raw.model === 'string' && raw.model.trim() ? raw.model.trim() : d.model,
    responseFormat,
    speed: clampTtsSpeed(raw.speed ?? d.speed),
    volume: clampTtsVolume(raw.volume ?? d.volume),
    readMode,
    // 旧版中转可能保存过实际可用的内置 ID，迁移时保留；新装未选择则不凭空塞入 Onyx。
    savedApiVoiceIds: (Array.isArray(raw.savedApiVoiceIds)
      ? raw.savedApiVoiceIds : raw.apiUrl ? [raw.defaultCharVoiceId, raw.narratorVoiceId, raw.userVoiceId] : [])
      .filter((v): v is string => typeof v === 'string' && Boolean(v.trim())),
    defaultCharVoiceId:
      typeof raw.defaultCharVoiceId === 'string' && raw.defaultCharVoiceId.trim()
        ? raw.defaultCharVoiceId.trim()
        : d.defaultCharVoiceId,
    narratorVoiceId:
      typeof raw.narratorVoiceId === 'string' && raw.narratorVoiceId.trim()
        ? raw.narratorVoiceId.trim()
        : d.narratorVoiceId,
    userVoiceId: typeof raw.userVoiceId === 'string' ? raw.userVoiceId.trim() : '',
    readUserMessages: Boolean(raw.readUserMessages),
    autoPlay: Boolean(raw.autoPlay),
    autoPlayPaused: Boolean(raw.autoPlayPaused),
    showFloorBtn: raw.showFloorBtn !== false,
    selectionPillEnabled: raw.selectionPillEnabled !== false,
    includeInnerQuotes: Boolean(raw.includeInnerQuotes),
    updatedAt: typeof raw.updatedAt === 'string' ? raw.updatedAt : '',
  };
}

export function normalizeTtsVoiceEntry(raw: unknown): TtsVoiceEntry | null {
  if (!raw || typeof raw !== 'object') return null;
  const r = raw as Partial<TtsVoiceEntry>;
  const id = typeof r.id === 'string' ? r.id.trim() : '';
  const name = typeof r.name === 'string' ? r.name.trim() : '';
  const voice = typeof r.voice === 'string' ? r.voice.trim() : '';
  if (!id || !name || !voice) return null;
  const gender: TtsVoiceGender | undefined =
    r.gender === 'male' || r.gender === 'female' || r.gender === 'neutral' ? r.gender : undefined;
  return {
    id,
    name,
    voice,
    ...(typeof r.model === 'string' && r.model.trim() ? { model: r.model.trim() } : {}),
    ...(gender ? { gender } : {}),
    ...(typeof r.descZh === 'string' && r.descZh.trim() ? { descZh: r.descZh.trim() } : {}),
    ...(r.speed !== undefined && r.speed !== null && String(r.speed).trim() !== ''
      ? { speed: clampTtsSpeed(r.speed) }
      : {}),
    ...(typeof r.instructions === 'string' && r.instructions.trim()
      ? { instructions: r.instructions.trim() }
      : {}),
    source: r.source === 'builtin' ? 'builtin' : 'custom',
    updatedAt: typeof r.updatedAt === 'string' && r.updatedAt ? r.updatedAt : new Date().toISOString(),
  };
}

export function normalizeTtsCastRule(raw: unknown): TtsCastRule | null {
  if (!raw || typeof raw !== 'object') return null;
  const r = raw as Partial<TtsCastRule>;
  const characterName = typeof r.characterName === 'string' ? r.characterName.trim() : '';
  const voiceId = typeof r.voiceId === 'string' ? r.voiceId.trim() : '';
  if (!characterName || !voiceId) return null;
  const id = typeof r.id === 'string' && r.id.trim()
    ? r.id.trim()
    : `cast_${characterName}_${voiceId}`;
  const aliases = Array.isArray(r.aliases)
    ? r.aliases.map((a) => String(a ?? '').trim()).filter((a) => a && a !== characterName)
    : [];
  return {
    id,
    characterName,
    ...(aliases.length > 0 ? { aliases } : {}),
    voiceId,
    enabled: r.enabled !== false,
  };
}

/** 合并内置音色与玩家自定义音色库（自定义排前，方便快捷选用自己收藏的专属声线） */
export function mergeTtsVoices(customMap?: Record<string, TtsVoiceEntry> | null): TtsVoiceEntry[] {
  const customs: TtsVoiceEntry[] = [];
  const customIds = new Set<string>();
  if (customMap && typeof customMap === 'object') {
    for (const raw of Object.values(customMap)) {
      const entry = normalizeTtsVoiceEntry(raw);
      if (entry) {
        customs.push(entry);
        customIds.add(entry.id);
      }
    }
  }
  customs.sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
  const builtins = BUILTIN_TTS_VOICES.filter((v) => !customIds.has(v.id));
  return [...customs, ...builtins];
}

export function findTtsVoiceById(
  voiceId: string | undefined | null,
  customMap?: Record<string, TtsVoiceEntry> | null,
): TtsVoiceEntry {
  const all = mergeTtsVoices(customMap);
  const clean = String(voiceId ?? '').trim();
  if (clean) {
    const exact = all.find((v) => v.id === clean) ?? all.find((v) => v.voice === clean);
    if (exact) return exact;
  }
  return all.find((v) => v.id === 'oai-onyx') ?? all[0]!;
}

/**
 * 将用户填写的各种反代 / 官方地址统一归一化为标准 `/v1/audio/speech` 完整端点：
 * - `https://api.openai.com` -> `https://api.openai.com/v1/audio/speech`
 * - `https://api.siliconflow.cn/v1/` -> `https://api.siliconflow.cn/v1/audio/speech`
 * - `https://relay.example.com/v1/chat/completions`（从聊天反代直接粘贴） -> `https://relay.example.com/v1/audio/speech`
 * - 已明确以 `/audio/speech` 或 `/tts` 结尾的自定义推理端点保持原路径不变。
 */
export function buildOpenAiSpeechEndpointUrl(rawUrl: string): string {
  let u = String(rawUrl ?? '').trim();
  if (!u) return '';
  u = u.replace(/\/+$/, '');
  // 若用户直接从聊天反代框复制了 /chat/completions 或 /models，智能剥离回根 /v1
  u = u.replace(/\/(?:chat\/completions|completions|models|images\/generations)$/i, '');
  if (/\/(?:audio\/speech|tts|speech)$/i.test(u)) {
    return u;
  }
  if (/\/v\d+(?:beta\d*)?$/i.test(u)) {
    return `${u}/audio/speech`;
  }
  return `${u}/v1/audio/speech`;
}

/**
 * 清洗小说正文供 TTS 语音朗读：
 * - 先经 `extractStoryBodyForDirector` 剥离思考块、防截断注释、状态栏 XML、水印与底部选项；
 * - 再剥离 Markdown 图片、超链接 URL、水平分割线、表格边框与星号强调包裹符，避免 TTS 读出 "星号星号" 或一长串网址。
 */
export function cleanStoryForTts(rawText: string, extraThinkTags?: string[]): string {
  const base = extractStoryBodyForDirector(rawText, extraThinkTags, 'tts');
  if (!base) return '';

  let s = base;
  // 1) 移除 Markdown 图片 ![alt](url)
  s = s.replace(/!\[[^\]]*\]\([^)]*\)/g, '');
  // 2) 解包 Markdown 链接 [文字](url) -> 文字
  s = s.replace(/\[([^\]]+)\]\((?:https?:\/\/|\/)[^)]*\)/g, '$1');
  // 3) 移除裸 URL
  s = s.replace(/https?:\/\/[^\s)）\]】>]+/gi, '');
  // 4) 移除整行 Markdown 分隔线与表格对齐线
  s = s.replace(/^\s*(?:[-*_]{3,}|\|[\s:-]+\|[\s|:-]*)\s*$/gm, '');
  // 5) 去掉行首 Markdown 标题井号与引用尖括号
  s = s.replace(/^\s*(?:#{1,6}\s+|>\s+)/gm, '');
  // 6) 解包 **加粗** / *斜体动作* / __下划线__ / ~~删除线~~ 的包裹符，保留内部文字
  s = s.replace(/\*\*([^*]+)\*\*/g, '$1');
  s = s.replace(/\*([^*\r\n]+)\*/g, '$1');
  s = s.replace(/__([^_]+)__/g, '$1');
  s = s.replace(/~~([^~]+)~~/g, '$1');
  // 7) 清理残留多空行
  s = s.replace(/[ \t]+\n/g, '\n').replace(/\n{3,}/g, '\n\n').trim();
  return s;
}

interface CandidateSpeaker {
  canonicalName: string;
  token: string;
  voiceId: string;
}

const SPEECH_CUE_RE = /(?:开口|冷笑|轻笑|低笑|苦笑|浅笑|失笑|微笑|笑道|冷道|淡道|沉声|低声|轻声|柔声|哑声|沙哑|喃喃|低喃|低语|耳语|叹息|叹道|叹气|问道|反问|追问|质问|喝道|怒道|吼道|喊道|叫道|唤道|答道|回答|应道|接道|说道|道|说|问|喊|笑|叹)[^。！？!?\n]{0,10}$/u;
const ADDRESSEE_PREP_RE = /(?:对|向|朝|冲|望着|看着|盯着|瞥了|转向|凑近|贴在|附在)$/u;

function buildSpeakerCandidates(opts: {
  castRules?: readonly TtsCastRule[];
  defaultCharName?: string;
  defaultCharVoiceId: string;
  userName?: string;
  userVoiceId?: string;
}): CandidateSpeaker[] {
  const out: CandidateSpeaker[] = [];
  const seenTokens = new Set<string>();

  const addCandidate = (canonicalName: string, token: string, voiceId: string) => {
    const cleanToken = token.trim();
    const cleanVoice = voiceId.trim();
    if (!cleanToken || !cleanVoice || cleanToken.length < 1) return;
    const key = cleanToken.toLowerCase();
    if (seenTokens.has(key)) return;
    seenTokens.add(key);
    out.push({ canonicalName: canonicalName.trim() || cleanToken, token: cleanToken, voiceId: cleanVoice });
  };

  for (const rule of opts.castRules ?? []) {
    if (!rule || rule.enabled === false || !rule.characterName?.trim() || !rule.voiceId?.trim()) continue;
    addCandidate(rule.characterName, rule.characterName, rule.voiceId);
    for (const alias of rule.aliases ?? []) {
      addCandidate(rule.characterName, alias, rule.voiceId);
    }
  }

  if (opts.defaultCharName?.trim()) {
    addCandidate(opts.defaultCharName, opts.defaultCharName, opts.defaultCharVoiceId);
  }
  if (opts.userName?.trim() && opts.userVoiceId?.trim()) {
    addCandidate(opts.userName, opts.userName, opts.userVoiceId);
  }

  // 长名字优先匹配（防止「沈清」先误吃掉「沈清晏」）
  out.sort((a, b) => b.token.length - a.token.length);
  return out;
}

function detectSpeakerFromClause(
  clause: string,
  candidates: readonly CandidateSpeaker[],
  direction: 'before' | 'after',
): CandidateSpeaker | null {
  const clean = clause.trim();
  if (!clean || !candidates.length) return null;

  interface Hit {
    cand: CandidateSpeaker;
    pos: number;
    endPos: number;
    isAddressee: boolean;
    hasDirectColon: boolean;
    hasSpeechVerb: boolean;
  }

  const hits: Hit[] = [];
  const lowerClause = clean.toLowerCase();

  for (const cand of candidates) {
    const needle = cand.token.toLowerCase();
    let from = 0;
    while (from < lowerClause.length) {
      const idx = lowerClause.indexOf(needle, from);
      if (idx < 0) break;
      const endPos = idx + needle.length;
      const prefix = clean.slice(Math.max(0, idx - 3), idx).trim();
      const suffix = clean.slice(endPos);
      const isAddressee = ADDRESSEE_PREP_RE.test(prefix) && !/^\s*[:：]/.test(suffix);
      const hasDirectColon = direction === 'before' && /^\s*(?:[\]】)）]\s*)?[:：]\s*$/.test(suffix);
      const hasSpeechVerb = direction === 'before'
        ? SPEECH_CUE_RE.test(suffix) || /^\s*[:：]/.test(suffix)
        : /^(?:\s*[^，,。！？!?\n]{0,8})?(?:道|说|问|笑|叹|喊|吼|低语|开口|回答|反问)/u.test(suffix);
      hits.push({ cand, pos: idx, endPos, isAddressee, hasDirectColon, hasSpeechVerb });
      from = endPos;
    }
  }

  if (!hits.length) return null;

  // 1) 剧本式紧邻冒号 `沈清晏：` 最高优先级
  const colonHit = hits.find((h) => h.hasDirectColon);
  if (colonHit) return colonHit.cand;

  // 2) 优先过滤掉作为介词宾语的受话人（如“沈清晏看着林晚说：”中“林晚”紧邻“看着”，说话人应为“沈清晏”）
  const nonAddressees = hits.filter((h) => !h.isAddressee);
  const pool = nonAddressees.length > 0 ? nonAddressees : hits;

  const verbHits = pool.filter((h) => h.hasSpeechVerb);
  const effective = verbHits.length > 0 ? verbHits : pool;

  // 前置从句取离引号最近的说话主语；后置归属句取紧跟闭合引号的第一主语
  effective.sort((a, b) => (direction === 'before' ? b.endPos - a.endPos : a.pos - b.pos));
  return effective[0]?.cand ?? null;
}

interface RawSpan {
  kind: 'dialogue' | 'narration';
  text: string;
  speakerName: string;
  voiceId: string;
}

function hasSpeakableContent(s: string): boolean {
  return /[\p{L}\p{N}]/u.test(s);
}

function extractParagraphSpans(
  para: string,
  opts: {
    includeInnerQuotes: boolean;
    candidates: readonly CandidateSpeaker[];
    fallbackSpeakerName: string;
    fallbackVoiceId: string;
    narratorVoiceId: string;
  },
): RawSpan[] {
  const text = para.trim();
  if (!text) return [];

  // 剧本式无引号整行台词（如 `沈清晏：别过来。` 或 `【沈清晏】：别过来。`）
  for (const cand of opts.candidates) {
    const escaped = cand.token.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const scriptRe = new RegExp(`^(?:【${escaped}】|\\[${escaped}\\]|${escaped})\\s*[:：]\\s*(.+)$`, 'u');
    const m = scriptRe.exec(text);
    if (m && m[1]) {
      const inner = m[1].trim().replace(/^[“「『"](.+)[”」』"]$/u, '$1').trim();
      if (hasSpeakableContent(inner)) {
        return [{
          kind: 'dialogue',
          text: inner,
          speakerName: cand.canonicalName,
          voiceId: cand.voiceId,
        }];
      }
    }
  }

  const pairs: Array<[string, string]> = [
    ['\u201c', '\u201d'], // “ ”
    ['\u300c', '\u300d'], // 「 」
    ['"', '"'],
  ];
  if (opts.includeInnerQuotes) {
    pairs.push(['\u300e', '\u300f']); // 『 』
  }

  const openMap = new Map<string, string>(pairs);
  const spans: RawSpan[] = [];
  let cursor = 0;
  let lastQuoteEnd = 0;

  while (cursor < text.length) {
    let bestStart = -1;
    let bestClose = '';
    for (const [openCh, closeCh] of openMap.entries()) {
      const pos = text.indexOf(openCh, cursor);
      if (pos < 0) continue;
      if (openCh === '"') {
        const endProbe = text.indexOf('"', pos + 1);
        if (endProbe < 0) continue;
      }
      if (bestStart === -1 || pos < bestStart) {
        bestStart = pos;
        bestClose = closeCh;
      }
    }

    if (bestStart < 0) {
      const tail = text.slice(cursor).trim();
      if (hasSpeakableContent(tail)) {
        spans.push({
          kind: 'narration',
          text: tail,
          speakerName: '旁白',
          voiceId: opts.narratorVoiceId,
        });
      }
      break;
    }

    const closeIdx = text.indexOf(bestClose, bestStart + 1);
    if (closeIdx < 0) {
      const rest = text.slice(cursor).trim();
      if (hasSpeakableContent(rest)) {
        spans.push({
          kind: 'narration',
          text: rest,
          speakerName: '旁白',
          voiceId: opts.narratorVoiceId,
        });
      }
      break;
    }

    if (bestStart > cursor) {
      const narr = text.slice(cursor, bestStart).trim();
      if (hasSpeakableContent(narr)) {
        spans.push({
          kind: 'narration',
          text: narr,
          speakerName: '旁白',
          voiceId: opts.narratorVoiceId,
        });
      }
    }

    const dialogueInner = text.slice(bestStart + 1, closeIdx).trim();
    if (hasSpeakableContent(dialogueInner)) {
      const beforeWindowStart = Math.max(lastQuoteEnd, bestStart - 44);
      const rawBefore = text.slice(beforeWindowStart, bestStart);
      const lastSentenceBreak = Math.max(
        rawBefore.lastIndexOf('。'),
        rawBefore.lastIndexOf('！'),
        rawBefore.lastIndexOf('？'),
        rawBefore.lastIndexOf('\n'),
      );
      const beforeClause = lastSentenceBreak >= 0 ? rawBefore.slice(lastSentenceBreak + 1) : rawBefore;

      const rawAfter = text.slice(closeIdx + 1, Math.min(text.length, closeIdx + 30));
      const nextQuoteOrBreak = rawAfter.search(/[。！？!?\n\u201c\u300c"]/u);
      const afterClause = nextQuoteOrBreak >= 0 ? rawAfter.slice(0, nextQuoteOrBreak) : rawAfter;

      const detected =
        detectSpeakerFromClause(beforeClause, opts.candidates, 'before') ??
        detectSpeakerFromClause(afterClause, opts.candidates, 'after');

      spans.push({
        kind: 'dialogue',
        text: dialogueInner,
        speakerName: detected?.canonicalName || opts.fallbackSpeakerName,
        voiceId: detected?.voiceId || opts.fallbackVoiceId,
      });
    }

    cursor = closeIdx + 1;
    lastQuoteEnd = cursor;
  }

  return spans;
}

function splitLongTextIntoPieces(text: string, maxChars: number): string[] {
  const clean = text.trim();
  if (!clean) return [];
  if (clean.length <= maxChars) return [clean];

  const primaryParts = clean
    .split(/(?<=[。！？!?；;\n])/u)
    .map((s) => s.trim())
    .filter(Boolean);

  const out: string[] = [];
  let buf = '';

  const flushBuf = () => {
    if (buf.trim()) out.push(buf.trim());
    buf = '';
  };

  for (const part of primaryParts) {
    if (part.length > maxChars) {
      flushBuf();
      const subParts = part
        .split(/(?<=[，,、：:—…])/u)
        .map((s) => s.trim())
        .filter(Boolean);
      for (const sub of subParts) {
        if (sub.length > maxChars) {
          flushBuf();
          for (let i = 0; i < sub.length; i += maxChars) {
            const slice = sub.slice(i, i + maxChars).trim();
            if (slice) out.push(slice);
          }
        } else if (!buf) {
          buf = sub;
        } else if (buf.length + sub.length <= maxChars) {
          buf = `${buf}${sub}`;
        } else {
          flushBuf();
          buf = sub;
        }
      }
    } else if (!buf) {
      buf = part;
    } else if (buf.length + part.length <= maxChars) {
      buf = `${buf} ${part}`.trim();
    } else {
      flushBuf();
      buf = part;
    }
  }
  flushBuf();
  return out;
}

/**
 * 将一楼剧情或框选片段切分为可直接送入语音合成队列的分块数组：
 * - `dialogue`：仅提取引号内台词（自动识别说话角色音色）；若为玩家手动划词 (`isManualSelection`) 且选区不含引号，自动朗读所选文字；
 * - `full`：整篇按当楼角色（或本卡绑定）音色连贯朗读；
 * - `split`：旁白走 `narratorVoiceId`，引号台词按说话角色走对应 `voiceId`；
 * - 相邻同音色短句自动合并（上限约 190 字），长独白按句号安全切分（上限 `maxChunkChars`，默认 240 字），兼顾首句极速出声与语气连贯。
 */
export function segmentStoryForTts(
  rawText: string,
  opts: {
    readMode: TtsReadMode;
    includeInnerQuotes?: boolean;
    defaultCharName?: string;
    userName?: string;
    isUserMessage?: boolean;
    isManualSelection?: boolean;
    castRules?: readonly TtsCastRule[];
    defaultCharVoiceId: string;
    narratorVoiceId: string;
    userVoiceId?: string;
    maxChunkChars?: number;
    extraThinkTags?: string[];
  },
): TtsPlayableChunk[] {
  const cleaned = cleanStoryForTts(rawText, opts.extraThinkTags);
  if (!cleaned || !hasSpeakableContent(cleaned)) return [];

  const maxChars = Math.max(60, Math.min(600, Math.round(opts.maxChunkChars ?? 240)));
  const mergeThreshold = Math.min(190, maxChars);

  const primaryVoiceId =
    opts.isUserMessage && opts.userVoiceId?.trim()
      ? opts.userVoiceId.trim()
      : opts.defaultCharVoiceId.trim() || 'oai-onyx';
  const primarySpeaker = opts.isUserMessage
    ? (opts.userName?.trim() || '主控')
    : (opts.defaultCharName?.trim() || '角色');
  const narratorVoice = opts.narratorVoiceId.trim() || primaryVoiceId;

  let rawSpans: RawSpan[] = [];

  if (opts.readMode === 'full') {
    for (const para of cleaned.split(/\n+/).map((p) => p.trim()).filter(Boolean)) {
      if (!hasSpeakableContent(para)) continue;
      rawSpans.push({
        kind: 'narration',
        text: para,
        speakerName: primarySpeaker,
        voiceId: primaryVoiceId,
      });
    }
  } else {
    const candidates = buildSpeakerCandidates({
      castRules: opts.castRules,
      defaultCharName: opts.defaultCharName,
      defaultCharVoiceId: opts.defaultCharVoiceId,
      userName: opts.userName,
      userVoiceId: opts.userVoiceId,
    });

    for (const para of cleaned.split(/\n+/).map((p) => p.trim()).filter(Boolean)) {
      const spans = extractParagraphSpans(para, {
        includeInnerQuotes: Boolean(opts.includeInnerQuotes),
        candidates,
        fallbackSpeakerName: primarySpeaker,
        fallbackVoiceId: primaryVoiceId,
        narratorVoiceId: narratorVoice,
      });
      rawSpans.push(...spans);
    }

    if (opts.readMode === 'dialogue') {
      const onlyQuotes = rawSpans.filter((s) => s.kind === 'dialogue');
      if (onlyQuotes.length > 0) {
        rawSpans = onlyQuotes;
      } else if (opts.isManualSelection) {
        // 玩家手动框选了一句无引号旁白点击「🔊 朗读」时，贴心直接朗读所选句子而不静默跳过
        rawSpans = [{
          kind: 'narration',
          text: cleaned,
          speakerName: primarySpeaker,
          voiceId: primaryVoiceId,
        }];
      } else {
        return [];
      }
    }
  }

  // 先把过长单段按句末标点拆开，再对相邻「同音色 + 同说话人 + 同类型」的短句温和合并
  const pieces: RawSpan[] = [];
  for (const span of rawSpans) {
    for (const piece of splitLongTextIntoPieces(span.text, maxChars)) {
      if (hasSpeakableContent(piece)) {
        pieces.push({ ...span, text: piece });
      }
    }
  }

  const merged: RawSpan[] = [];
  for (const p of pieces) {
    const prev = merged[merged.length - 1];
    if (
      prev &&
      prev.voiceId === p.voiceId &&
      prev.speakerName === p.speakerName &&
      prev.kind === p.kind &&
      prev.text.length + 1 + p.text.length <= mergeThreshold
    ) {
      const joiner = /[。！？!?；;，,、…—]$/u.test(prev.text) ? ' ' : '，';
      prev.text = `${prev.text}${joiner}${p.text}`.trim();
    } else {
      merged.push({ ...p });
    }
  }

  return merged.map((m, index) => ({
    index,
    kind: m.kind,
    text: m.text,
    speakerName: m.speakerName,
    voiceId: m.voiceId,
  }));
}

/** 导出自定义音色库与群像配音规则备份 JSON */
export function serializeTtsVoicesBackup(payload: {
  voices: readonly TtsVoiceEntry[];
  castRules?: readonly TtsCastRule[];
}): string {
  return JSON.stringify(
    {
      type: 'starport-tts-voices',
      version: 1,
      exportedAt: new Date().toISOString(),
      voices: payload.voices.filter((v) => v.source !== 'builtin'),
      castRules: payload.castRules ?? [],
    },
    null,
    2,
  );
}

export function parseTtsVoicesBackup(rawJson: string): {
  voices: TtsVoiceEntry[];
  castRules: TtsCastRule[];
} {
  let parsed: unknown;
  try {
    parsed = JSON.parse(rawJson);
  } catch (e) {
    throw new Error(`音色包 JSON 解析失败：${(e as Error).message}`);
  }
  const root = parsed && typeof parsed === 'object' ? (parsed as Record<string, unknown>) : null;
  const rawVoices = Array.isArray(parsed)
    ? parsed
    : Array.isArray(root?.voices)
      ? (root!.voices as unknown[])
      : [];
  const rawRules = Array.isArray(root?.castRules) ? (root!.castRules as unknown[]) : [];
  const voices = rawVoices
    .map((v) => normalizeTtsVoiceEntry(v))
    .filter((v): v is TtsVoiceEntry => Boolean(v));
  const castRules = rawRules
    .map((r) => normalizeTtsCastRule(r))
    .filter((r): r is TtsCastRule => Boolean(r));
  return { voices, castRules };
}
