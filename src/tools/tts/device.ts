import { normalizeTtsCastRule, type TtsCastRule } from '../../core/tts';
import type { VoiceAssignments } from '../../core/ttsBrowserVoice';
import { ctx } from '../../st/st';

// 系统声线 ID 仅对当前浏览器有意义。单独存储，不跟着接口配置、角色卡、音色包导出。
type DevicePrefs = Partial<VoiceAssignments> & { voiceId?: string; rules?: TtsCastRule[] };
const session = new Map<string, DevicePrefs>();
function prefsKey(avatar: string) {
  return 'stn-system-voice-v1:' + JSON.stringify([ctx()?.user?.handle ?? '', avatar]);
}

export function devicePrefs(avatar = ''): DevicePrefs {
  const key = prefsKey(avatar);
  const memory = session.get(key);
  if (memory) return memory;
  try {
    const saved = JSON.parse(localStorage.getItem(key) || '{}');
    if (!saved || typeof saved !== 'object') return {};
    const out: DevicePrefs = {};
    for (const k of ['defaultCharVoiceId', 'narratorVoiceId', 'userVoiceId', 'voiceId'] as const) {
      if (typeof saved[k] === 'string') out[k] = saved[k];
    }
    if (Array.isArray(saved.rules)) out.rules = saved.rules.map(normalizeTtsCastRule).filter(Boolean);
    return out;
  } catch { return {}; }
}

export function saveDevicePrefs(patch: DevicePrefs, avatar = '') {
  const key = prefsKey(avatar);
  const next = { ...devicePrefs(avatar), ...patch };
  try { localStorage.setItem(key, JSON.stringify(next)); session.delete(key); }
  catch { session.set(key, next); }
}

export function systemSupported() {
  return typeof window !== 'undefined' && typeof window.speechSynthesis?.getVoices === 'function'
    && typeof window.SpeechSynthesisUtterance === 'function';
}

export function deviceVoices(): SpeechSynthesisVoice[] {
  try { return systemSupported() ? window.speechSynthesis.getVoices() : []; }
  catch { return []; }
}
