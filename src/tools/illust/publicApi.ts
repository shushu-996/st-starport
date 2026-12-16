import { naiReady } from '../../core/naiTransport';
/**
 * 星港 · 星绘公开外部生图接口 (`window.StarPortIllust`) 与 STScript 斜杠命令 (`/starport-illust`)：
 * - 供前端美化角色卡（状态栏、弹窗 CG、道具卡面、`parent.StarPortIllust` 或 `postMessage`）、酒馆助手 (Tavern Helper) 脚本与快捷回复 (QR) 直接调用；
 * - 支持查询生图通道状态、枚举与切换画风预设（含自动套用绑定配方）、切换导演分镜模式、按楼层触发剧情配图、打开 0 点数生词微调台，以及不污染楼层数据的纯生图 (`generateImageRaw`)。
 */
import {
  hasStyleBoundRecipe,
  isStoryChatMessage,
  listDirectorModeOptions,
  resolveStylePresetSource,
  type MessageIllustration,
} from '../../core/illust';
import { ctx, currentCharacter, type Any } from '../../st/st';
import { openStarPaint, type IllustStudioTab } from '../../ui/views';
import { openSelectionIllust } from '../paraEdit';
import { installedVersion } from '../update';
import {
  activateStylePreset,
  activeStylePreset,
  allStylePresets,
  cancelAllIllustGenerations,
  cancelFloorGeneration,
  generateIllustrationForMessage,
  generateRawIllustration,
  generatingFloors,
  generatingIllusts,
  getDirectorPresets,
  getEffectiveChatRosterState,
  getIllustConfig,
  readMessageIllustrations,
  setActiveDirectorMode,
  setAutoGeneratePaused,
  visibleStylePresets,
  type RawIllustGenerateOptions,
  type RawIllustGenerateResult,
} from './engine';

export interface StarPortIllustFloorOptions {
  /** 指定围绕某段文字或画面构想出图 */
  focusPassage?: string;
  /** 本次临时使用的导演分镜模式 ID（如 `'default'` / `'comic'` / `'gaze_duo'` / `'gaze_c'` / `'gaze_u'`） */
  directorModeId?: string;
  /** 强制使用新随机种子 */
  forceRandomSeed?: boolean;
}

export interface StarPortIllustPublicApi {
  readonly version: string;
  isReady: () => boolean;
  getStatus: () => {
    enabled: boolean;
    autoGenerate: boolean;
    autoGeneratePaused: boolean;
    backend: string;
    model: string;
    activeStyleId: string;
    activeStyleName: string;
    directorModeId: string;
    isGenerating: boolean;
  };
  setAutoPaused: (paused: boolean, opts?: { stopRunning?: boolean; quiet?: boolean }) => void;
  cancelGeneration: (mesId?: number, opts?: { quiet?: boolean }) => number;
  listStyles: (opts?: { allBackends?: boolean }) => Array<{
    id: string;
    name: string;
    source: string;
    tags: string[];
    hasBoundRecipe: boolean;
  }>;
  setActiveStyle: (idOrName: string, opts?: { quiet?: boolean }) => boolean;
  listDirectorModes: () => Array<{
    id: string;
    label: string;
    shortLabel: string;
    builtin: boolean;
  }>;
  setDirectorMode: (modeId: string, opts?: { quiet?: boolean }) => void;
  getFloorIllustrations: (mesId: number) => MessageIllustration[];
  getCharacterRoster: (targetFloor?: number) => ReturnType<typeof getEffectiveChatRosterState>['entries'];
  generateForFloor: (mesId?: number, opts?: StarPortIllustFloorOptions) => Promise<MessageIllustration | null>;
  generateImageRaw: (opts: RawIllustGenerateOptions | string) => Promise<RawIllustGenerateResult>;
  openDraftDialog: (selectedText: string, mesId?: number) => boolean;
  openStudio: (tab?: IllustStudioTab) => void;
  openGallery: () => void;
}

function resolveLatestStoryFloor(): number {
  const chat: Any[] = Array.isArray(ctx().chat) ? ctx().chat : [];
  for (let i = chat.length - 1; i >= 0; i--) {
    if (isStoryChatMessage(chat[i]) && !chat[i]?.is_user) return i;
  }
  for (let i = chat.length - 1; i >= 0; i--) {
    if (isStoryChatMessage(chat[i])) return i;
  }
  return chat.length - 1;
}

function isSameTreeFrame(source: MessageEventSource | null): boolean {
  if (!source || typeof window === 'undefined') return false;
  if (source === window) return true;
  try {
    for (let i = 0; i < window.frames.length; i++) {
      if (window.frames[i] === source) return true;
    }
  } catch { /* ignore */ }
  const iframes = typeof document !== 'undefined' ? document.querySelectorAll('iframe') : [];
  for (const frame of Array.from(iframes)) {
    if (frame.contentWindow === source) return true;
  }
  return false;
}

export function createStarPortIllustApi(): StarPortIllustPublicApi {
  return {
    get version() {
      return installedVersion() || '3.3.23';
    },

    isReady() {
      const cfg = getIllustConfig();
      if (cfg.backend === 'novelai') return naiReady(cfg);
      if (cfg.backend === 'openai') return Boolean(cfg.oaiApiUrl.trim() && (cfg.oaiApiKey.trim() || cfg.oaiApiRef));
      if (cfg.backend === 'sdwebui') return Boolean(cfg.sdApiUrl.trim());
      return Boolean(cfg.comfyApiUrl.trim());
    },

    getStatus() {
      const cfg = getIllustConfig();
      const style = activeStylePreset();
      const dp = getDirectorPresets();
      const model =
        cfg.backend === 'novelai'
          ? cfg.naiModel
          : cfg.backend === 'openai'
            ? cfg.oaiModel
            : cfg.backend === 'sdwebui'
              ? cfg.sdModel || 'SD WebUI'
              : 'ComfyUI';
      return {
        enabled: cfg.enabled,
        autoGenerate: cfg.autoGenerate,
        autoGeneratePaused: Boolean(cfg.autoGeneratePaused),
        backend: cfg.backend,
        model,
        activeStyleId: style.id,
        activeStyleName: style.name,
        directorModeId: dp.activeModeId,
        isGenerating:
          Object.keys(generatingFloors.value).length > 0 ||
          Object.keys(generatingIllusts.value).length > 0,
      };
    },

    setAutoPaused(paused, opts) {
      setAutoGeneratePaused(Boolean(paused), {
        stopRunning: opts?.stopRunning ?? false,
        quiet: opts?.quiet ?? true,
      });
    },

    cancelGeneration(mesId, opts) {
      if (typeof mesId === 'number' && Number.isFinite(mesId) && mesId >= 0) {
        return cancelFloorGeneration(Math.floor(mesId), { quiet: opts?.quiet ?? true }) ? 1 : 0;
      }
      return cancelAllIllustGenerations({ quiet: opts?.quiet ?? true });
    },

    listStyles(opts) {
      const list = opts?.allBackends ? allStylePresets() : visibleStylePresets();
      return list.map((s) => ({
        id: s.id,
        name: s.name,
        source: resolveStylePresetSource(s),
        tags: [...(s.tags ?? [])],
        hasBoundRecipe: hasStyleBoundRecipe(s.boundRecipe),
      }));
    },

    setActiveStyle(idOrName, opts) {
      const needle = String(idOrName ?? '').trim();
      if (!needle) return false;
      const all = allStylePresets();
      const hit =
        all.find((s) => s.id === needle) ??
        all.find((s) => s.name.trim().toLowerCase() === needle.toLowerCase());
      if (!hit) return false;
      return Boolean(activateStylePreset(hit.id, { quiet: opts?.quiet ?? true, syncCardOverride: true }));
    },

    listDirectorModes() {
      return listDirectorModeOptions(getDirectorPresets()).map((m) => ({
        id: m.id,
        label: m.label,
        shortLabel: m.shortLabel,
        builtin: m.builtin,
      }));
    },

    setDirectorMode(modeId, opts) {
      setActiveDirectorMode(String(modeId ?? '').trim(), opts?.quiet ?? true);
    },

    getFloorIllustrations(mesId) {
      const msg = ctx().chat?.[mesId];
      if (!msg) return [];
      return readMessageIllustrations(msg);
    },

    getCharacterRoster(targetFloor) {
      return getEffectiveChatRosterState({
        ...(typeof targetFloor === 'number' && targetFloor >= 0 ? { targetFloor } : {}),
      }).entries;
    },

    async generateForFloor(mesId, opts) {
      const floor = typeof mesId === 'number' && mesId >= 0 ? Math.floor(mesId) : resolveLatestStoryFloor();
      if (floor < 0) return null;
      return generateIllustrationForMessage(floor, {
        focusPassage: opts?.focusPassage,
        directorModeId: opts?.directorModeId,
        forceRandomSeed: opts?.forceRandomSeed,
      });
    },

    async generateImageRaw(opts) {
      const normalized: RawIllustGenerateOptions = typeof opts === 'string' ? { prompt: opts } : opts;
      return generateRawIllustration(normalized);
    },

    openDraftDialog(selectedText, mesId) {
      const text = String(selectedText ?? '').trim();
      if (!text) return false;
      const floor = typeof mesId === 'number' && mesId >= 0 ? Math.floor(mesId) : resolveLatestStoryFloor();
      if (floor < 0) return false;
      const char = currentCharacter();
      const msg = ctx().chat?.[floor];
      openSelectionIllust({
        mesId: floor,
        charName: String(char?.name || msg?.name || '角色'),
        selectedText: text,
        anchorText: text,
      });
      return true;
    },

    openStudio(tab) {
      openStarPaint(tab);
    },

    openGallery() {
      openStarPaint('gallery');
    },
  };
}

let bridgeInstalled = false;
let slashInstalled = false;

export function registerStarPortIllustSlashCommands(): void {
  if (slashInstalled) return;
  const c = ctx();
  if (!c?.SlashCommandParser?.addCommandObject || !c?.SlashCommand?.fromProps) return;
  slashInstalled = true;

  const api = createStarPortIllustApi();
  const callback = async (rawArgs: Record<string, unknown> | undefined, unnamed: string): Promise<string> => {
    const args = rawArgs ?? {};
    const text = String(unnamed ?? '').trim();
    const styleArg = typeof args.style === 'string' ? args.style.trim() : '';
    if (styleArg) {
      api.setActiveStyle(styleArg, { quiet: true });
    }
    const modeArg = typeof args.mode === 'string' ? args.mode.trim() : '';
    const rawFloor = args.floor !== undefined && args.floor !== '' ? Number(args.floor) : undefined;
    const targetFloor = typeof rawFloor === 'number' && Number.isFinite(rawFloor) && rawFloor >= 0
      ? Math.floor(rawFloor)
      : undefined;

    if (args.pause !== undefined && args.pause !== '') {
      const wantPause = String(args.pause).toLowerCase() !== 'false' && String(args.pause) !== '0';
      api.setAutoPaused(wantPause, { stopRunning: wantPause, quiet: false });
      return wantPause ? 'paused' : 'resumed';
    }

    if (String(args.stop ?? '').toLowerCase() === 'true' || String(args.stop ?? '') === '1') {
      const n = api.cancelGeneration(targetFloor, { quiet: false });
      return String(n);
    }

    const isGallery = String(args.gallery ?? '').toLowerCase() === 'true' || String(args.gallery ?? '') === '1';
    if (isGallery) {
      api.openGallery();
      return '';
    }

    const isDraft = String(args.draft ?? '').toLowerCase() === 'true';
    if (isDraft) {
      api.openDraftDialog(text || '（请在此输入或补充想拆解的画面片段）', targetFloor);
      return '';
    }

    const isRaw = String(args.raw ?? '').toLowerCase() === 'true';
    if (isRaw) {
      if (!text) return '';
      const res = await api.generateImageRaw({
        prompt: text,
        useRosterLocks: String(args.lock ?? '').toLowerCase() === 'true',
      });
      return res.imageUrl;
    }

    const item = await api.generateForFloor(targetFloor, {
      ...(text ? { focusPassage: text } : {}),
      ...(modeArg ? { directorModeId: modeArg } : {}),
    });
    return item?.imageUrl ?? '';
  };

  const helpString =
    '调用星绘生图引擎。支持参数：floor=楼层号（省略为最新楼）、mode=default|comic|gaze_duo|gaze_c|gaze_u、style=画风名、pause=true|false（暂停或恢复自动生图）、stop=true（停止当前生图）、gallery=true（打开插图画廊）、raw=true（纯生图返回图片URL不入楼）、draft=true（打开0点数生词微调窗）；末尾可附画面文字。';

  try {
    if (!c.SlashCommandParser.commands?.['starport-illust']) {
      c.SlashCommandParser.addCommandObject(
        c.SlashCommand.fromProps({
          name: 'starport-illust',
          aliases: ['stm-illust'],
          callback,
          helpString,
          returns: '生成的图片地址 URL',
        }),
      );
    }
  } catch (err) {
    console.warn('[StarPort] /starport-illust registration failed', err);
  }
}

export function installStarPortIllustPublicApi(): StarPortIllustPublicApi {
  const api = createStarPortIllustApi();
  if (typeof window !== 'undefined') {
    const w = window as unknown as {
      StarPortIllust?: StarPortIllustPublicApi;
      starmapIllust?: StarPortIllustPublicApi;
      STStarMap?: Record<string, unknown>;
    };
    w.StarPortIllust = api;
    w.starmapIllust = api;
    if (w.STStarMap && typeof w.STStarMap === 'object') {
      w.STStarMap.illust = api;
    }

    // 支持同页面内沙盒角色卡 iframe 通过 postMessage({ type: 'STARPORT_ILLUST_CALL', requestId, action, payload }) 安全调用
    if (!bridgeInstalled) {
      bridgeInstalled = true;
      window.addEventListener('message', (ev: MessageEvent) => {
        const data = ev.data as {
          type?: unknown;
          requestId?: unknown;
          action?: unknown;
          payload?: Record<string, unknown>;
        } | null;
        if (!data || data.type !== 'STARPORT_ILLUST_CALL') return;
        if (ev.origin !== window.location.origin && ev.origin !== 'null') return;
        if (!isSameTreeFrame(ev.source)) return;

        const reqId = String(data.requestId ?? '');
        const action = String(data.action ?? '');
        const payload = (data.payload && typeof data.payload === 'object' ? data.payload : {}) as Record<string, Any>;

        const reply = (ok: boolean, result?: unknown, error?: string) => {
          try {
            (ev.source as WindowProxy | null)?.postMessage(
              {
                type: 'STARPORT_ILLUST_RESULT',
                requestId: reqId,
                ok,
                ...(ok ? { data: result } : { error: error || 'Unknown error' }),
              },
              '*',
            );
          } catch { /* ignore */ }
        };

        void (async () => {
          try {
            if (action === 'getStatus') return reply(true, api.getStatus());
            if (action === 'listStyles') return reply(true, api.listStyles());
            if (action === 'listDirectorModes') return reply(true, api.listDirectorModes());
            if (action === 'setActiveStyle') return reply(true, api.setActiveStyle(String(payload.style ?? '')));
            if (action === 'setDirectorMode') {
              api.setDirectorMode(String(payload.modeId ?? ''));
              return reply(true, true);
            }
            if (action === 'setAutoPaused') {
              api.setAutoPaused(Boolean(payload.paused), {
                stopRunning: Boolean(payload.stopRunning),
                quiet: payload.quiet !== false,
              });
              return reply(true, api.getStatus());
            }
            if (action === 'cancelGeneration') {
              const count = api.cancelGeneration(
                typeof payload.mesId === 'number' ? payload.mesId : undefined,
                { quiet: payload.quiet !== false },
              );
              return reply(true, count);
            }
            if (action === 'generateForFloor') {
              const res = await api.generateForFloor(
                typeof payload.mesId === 'number' ? payload.mesId : undefined,
                payload.opts as StarPortIllustFloorOptions | undefined,
              );
              return reply(true, res);
            }
            if (action === 'generateImageRaw') {
              const res = await api.generateImageRaw(payload as unknown as RawIllustGenerateOptions);
              return reply(true, res);
            }
            if (action === 'openGallery') {
              api.openGallery();
              return reply(true, true);
            }
            if (action === 'openDraftDialog') {
              return reply(
                true,
                api.openDraftDialog(
                  String(payload.text ?? ''),
                  typeof payload.mesId === 'number' ? payload.mesId : undefined,
                ),
              );
            }
            return reply(false, undefined, `Unsupported action: ${action}`);
          } catch (err) {
            return reply(false, undefined, (err as Error)?.message || String(err));
          }
        })();
      });
    }
  }
  return api;
}
