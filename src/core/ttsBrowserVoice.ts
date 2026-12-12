import { buildOpenAiSpeechEndpointUrl, type TtsConfig, type TtsVoiceEntry } from './tts';

type DeviceVoice = Pick<SpeechSynthesisVoice, 'name' | 'lang' | 'voiceURI' | 'default' | 'localService'>;
export type VoiceAssignments = Pick<TtsConfig, 'defaultCharVoiceId' | 'narratorVoiceId' | 'userVoiceId'>;
export type VoiceCatalog = {
  cfg: TtsConfig;
  voices: TtsVoiceEntry[];
  supported: boolean;
  hint: string;
  recommended: Set<string>;
};

export function deviceVoiceId(voice: DeviceVoice): string {
  // 同名声线可有不同语种或 URI。不能把浏览器的数组下标当作永久编号。
  return 'system:' + JSON.stringify([voice.voiceURI, voice.lang, voice.name, voice.localService]);
}

export function exactVoice(voices: readonly TtsVoiceEntry[], id: string): TtsVoiceEntry | undefined {
  const key = id.trim();
  return key ? voices.find(v => v.id === key) ?? voices.find(v => v.voice === key) : undefined;
}

export function systemCatalog(
  cfg: TtsConfig,
  devices: readonly DeviceVoice[],
  saved: Partial<VoiceAssignments>,
  supported = true,
): VoiceCatalog {
  const unique = new Map(devices.map(v => [deviceVoiceId(v), v]));
  const voices: TtsVoiceEntry[] = Array.from(unique, ([id, v]) => ({
    id,
    name: v.name || v.voiceURI || v.lang,
    voice: id,
    descZh: [v.lang, v.localService ? '本地' : '在线', v.default ? '系统默认' : ''].filter(Boolean).join(' · '),
    updatedAt: '',
  }));
  const first = devices.find(v => v.default) ?? devices[0];
  const defaultCharVoiceId = saved.defaultCharVoiceId || (first ? deviceVoiceId(first) : '');
  return {
    cfg: { ...cfg, defaultCharVoiceId, narratorVoiceId: saved.narratorVoiceId || defaultCharVoiceId, userVoiceId: saved.userVoiceId || '' },
    voices, supported, recommended: new Set(),
    hint: '这里只显示当前浏览器可用的声音。想用接口音色，请切换到接口模式。',
  };
}

function recommendedIds(cfg: TtsConfig, voices: readonly TtsVoiceEntry[]) {
  // 只用已知官方地址与匹配的模型选出本地参考项，绝不把通用中转当作 OpenAI 官方。
  const endpoint = buildOpenAiSpeechEndpointUrl(cfg.apiUrl);
  const openAi = endpoint === 'https://api.openai.com/v1/audio/speech';
  const silicon = endpoint === 'https://api.siliconflow.cn/v1/audio/speech';
  return new Set(voices.filter(v => {
    if (v.source === 'custom') return false;
    if (silicon) return v.id.startsWith('sf-') && cfg.model === v.model;
    if (!openAi || !v.id.startsWith('oai-')) return false;
    return cfg.model === 'gpt-4o-mini-tts' || (['tts-1', 'tts-1-hd'].includes(cfg.model) && v.voice !== 'ballad');
  }).map(v => v.id));
}

export function apiCatalog(cfg: TtsConfig, all: readonly TtsVoiceEntry[], bound: readonly string[] = []): VoiceCatalog {
  const recommended = recommendedIds(cfg, all);
  const saved = new Set([...(cfg.savedApiVoiceIds ?? []), ...bound]);
  const voices = all.filter(v => v.source === 'custom'
    || (cfg.apiUrl && (recommended.has(v.id) || saved.has(v.id) || saved.has(v.voice))));
  const hint = !cfg.apiUrl ? '尚未配置语音接口。可先管理自建音色，填好地址后再试听。'
    : recommended.size ? '推荐项来自该模型的公开音色表，并非在线检测结果。'
    : '未获取此接口的音色列表。只显示已保存的音色，是否支持以接口响应为准。';
  return { cfg, voices, recommended, supported: true, hint };
}

export function unavailableVoiceText({ cfg, voices, supported }: VoiceCatalog): string {
  if (cfg.provider === 'browser') {
    if (!supported) return '当前浏览器不支持系统语音。';
    if (!voices.length) return '当前浏览器没有提供音色列表。请检查设备的语音设置，或切换到接口模式。';
    return '已选的系统声音不在当前列表中，请重新选择。';
  }
  if (!cfg.apiUrl) return '尚未配置语音接口。';
  if (!voices.length) return '没有可列出的接口音色。可按服务商提供的 Voice ID 新建。';
  return '找不到指定的接口音色，请在音色库选择或新建。';
}
