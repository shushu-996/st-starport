/**
 * MVU (MagVarUpdate) 运行时控制层：
 * 1. 直连酒馆 `extensionSettings.mvu_settings` 与运行中的 MVU Vue/Pinia Store（`MVU变量框架`），
 *    实现 0 刷新即时同步配置，并检测角色卡世界书是否覆盖了「更新方式」；
 * 2. 联动星港「API 保险箱」与「星绘副 API 渠道」，一键写入 MVU 副 API、拉取模型、实弹测试 `<UpdateVariable>` 解析连通性；
 * 3. 提供 4 大作用域（`楼层 MVU / 聊天 / 角色 / 全局`）安全变量增删改、历史楼层向后顺延同步、整树 JSON 编辑；
 * 4. 提供 MVU 脚本健康度与多源双开冲突一键修复、本楼重算、副 API 重解析、从上一楼还原、向后重演，以及聊天级 SL 变量快照。
 */
import { signal } from '@preact/signals';
import {
  applyVaultChannelToMvuSettings,
  buildSyncedDisplayData,
  classifyMvuLoaderScript,
  deleteDeepVarPreservingShape,
  deleteMvuApiProfile,
  normalizeMvuBaseUrl,
  normalizeMvuSettings,
  saveCurrentMvuCustomProfile,
  selectMvuApiProfile,
  setDeepVarPreservingShape,
  toMvuStoredApiUrl,
  type MvuScriptDescriptor,
  type MvuSnapshotRecord,
  type NormalizedMvuSettings,
} from '../../core/mvu';
import {
  ctx,
  currentCharacter,
  flushSettingsNow,
  saveSettings,
  settings,
  type Any,
} from '../../st/st';
import { currentGroups, setGroupAllowed, setNodeEnabled, thInstalled, type ThGroup } from '../scripts/th';
import {
  apiVaultEntries,
  ensureApiVaultLoaded,
  getLiveApiState,
  requestChatViaStProxy,
} from '../studio/apiVault';
import { messageVars, varsTick } from './vars';

export type MvuEditScope = 'message' | 'chat' | 'character' | 'global';

export interface ReusableSubApiChannel {
  id: string;
  badge: string;
  name: string;
  url: string;
  apiKey: string;
  model: string;
  source: string;
}

export interface MvuRuntimeStatus {
  mvuLoaded: boolean;
  isAnalyzing: boolean;
  cardOverride: {
    active: boolean;
    effectiveMethod?: string;
  };
}

export interface MvuScriptHealthReport {
  state: 'healthy' | 'disabled' | 'conflict' | 'none';
  mvuLoaded: boolean;
  runningLoaders: MvuScriptDescriptor[];
  allLoaders: MvuScriptDescriptor[];
  summary: string;
}

/** MVU 配置变更信号，驱动副 API 面板与状态徽标即时重绘。 */
export const mvuSettingsTick = signal(0);

function isPlainRecord(v: unknown): v is Record<string, unknown> {
  return typeof v === 'object' && v !== null && !Array.isArray(v);
}

function cloneJson<T>(v: T): T {
  if (v === undefined || v === null || typeof v !== 'object') return v;
  try {
    return JSON.parse(JSON.stringify(v)) as T;
  } catch {
    return v;
  }
}

function getTH(): Any | null {
  return (window as unknown as { TavernHelper?: Any }).TavernHelper ?? null;
}

export function getWindowMvu(): Any | null {
  const local = (window as unknown as { Mvu?: Any }).Mvu;
  if (local) return local;
  try {
    if (window.parent && window.parent !== window) {
      return (window.parent as unknown as { Mvu?: Any }).Mvu ?? null;
    }
  } catch {
    /* cross-origin guard */
  }
  return null;
}

/**
 * 扫描页面中已挂载的 MVU 设置面板 Vue 实例，取出其名为 `MVU变量框架` 的 Pinia Store。
 * 修改 `extensionSettings.mvu_settings` 后调用 `store._reload_settings()`，无需刷新网页即可让运行中的 MVU 立刻生效。
 */
export function findLiveMvuPiniaStores(): Any[] {
  const out: Any[] = [];
  const seen = new Set<Any>();
  const scanDoc = (doc: Document | undefined) => {
    if (!doc) return;
    const nodes = doc.querySelectorAll('#extensions_settings2 > div, #extensions_settings > div');
    nodes.forEach((el) => {
      try {
        const store = (el as Any)?.__vue_app__?.config?.globalProperties?.$pinia?._s?.get?.('MVU变量框架');
        if (store && !seen.has(store)) {
          seen.add(store);
          out.push(store);
        }
      } catch {
        /* ignore */
      }
    });
  };
  try {
    scanDoc(document);
    if (window.parent && window.parent !== window) scanDoc(window.parent.document);
  } catch {
    /* ignore */
  }
  return out;
}

export function readMvuSettings(): NormalizedMvuSettings {
  void mvuSettingsTick.value;
  try {
    return normalizeMvuSettings(ctx().extensionSettings?.mvu_settings);
  } catch {
    return normalizeMvuSettings({});
  }
}

export function updateMvuSettings(
  mutator: (current: NormalizedMvuSettings) => NormalizedMvuSettings,
  opts?: { flushImmediate?: boolean },
): NormalizedMvuSettings {
  const c = ctx();
  const es = (c.extensionSettings ??= {});
  const current = normalizeMvuSettings(es.mvu_settings);
  const next = mutator(current);
  es.mvu_settings = next;
  void flushSettingsNow(Boolean(opts?.flushImmediate));

  for (const store of findLiveMvuPiniaStores()) {
    try {
      store._reload_settings?.();
    } catch {
      /* ignore */
    }
  }
  mvuSettingsTick.value++;
  return next;
}

export function getMvuRuntimeStatus(): MvuRuntimeStatus {
  void mvuSettingsTick.value;
  void varsTick.value;
  const mvu = getWindowMvu();
  let overrideActive = false;
  let effectiveMethod: string | undefined;
  for (const store of findLiveMvuPiniaStores()) {
    try {
      if (store.has_character_settings_override?.('更新方式')) {
        overrideActive = true;
        effectiveMethod = String(store.effective_settings?.更新方式 ?? '');
        break;
      }
    } catch {
      /* ignore */
    }
  }
  return {
    mvuLoaded: Boolean(mvu),
    isAnalyzing: Boolean(mvu?.isDuringExtraAnalysis?.()),
    cardOverride: {
      active: overrideActive,
      effectiveMethod: effectiveMethod || undefined,
    },
  };
}

// ------------------------------------------------ 副 API 渠道复用与连通测试 ---

/** 汇总星港「API 保险箱」、「星绘导演副 API 渠道」与「当前酒馆主插头」，供 MVU 副 API 一键套用。 */
export function listReusableSubApiChannels(): ReusableSubApiChannel[] {
  const out: ReusableSubApiChannel[] = [];
  const seenKey = new Set<string>();

  for (const v of apiVaultEntries.value) {
    const resolvedUrl = toMvuStoredApiUrl(v.url, v.source);
    if (!resolvedUrl && !v.model) continue;
    const dedup = `${normalizeMvuBaseUrl(resolvedUrl)}||${v.model}||${v.name}`;
    seenKey.add(dedup);
    out.push({
      id: `vault:${v.id}`,
      badge: 'API 保险箱',
      name: v.name,
      url: resolvedUrl,
      apiKey: v.apiKey,
      model: v.model,
      source: v.source,
    });
  }

  const directorChans = settings().illust?.directorChannels ?? [];
  for (const d of directorChans) {
    const resolvedUrl = toMvuStoredApiUrl(d.url, 'custom');
    if (!resolvedUrl && !d.model) continue;
    const dedup = `${normalizeMvuBaseUrl(resolvedUrl)}||${d.model}||${d.name}`;
    if (seenKey.has(dedup)) continue;
    seenKey.add(dedup);
    out.push({
      id: `illust:${d.id}`,
      badge: '星绘副API',
      name: d.name,
      url: resolvedUrl,
      apiKey: d.key,
      model: d.model,
      source: 'custom',
    });
  }

  try {
    const live = getLiveApiState();
    const resolvedLiveUrl = toMvuStoredApiUrl(live.url, live.source);
    if (resolvedLiveUrl && live.model) {
      out.push({
        id: 'live:st',
        badge: '当前主插头',
        name: `当前酒馆 (${live.meta.short} · ${live.model})`,
        url: resolvedLiveUrl,
        apiKey: '',
        model: live.model,
        source: live.source,
      });
    }
  } catch {
    /* ignore */
  }

  return out;
}

export async function ensureSubApiChannelsReady(): Promise<void> {
  await ensureApiVaultLoaded();
}

export function applyChannelToMvuExtraApi(
  channel: { name: string; url: string; apiKey: string; model: string; source?: string },
  opts?: { enableExtraMethod?: boolean; saveToProfile?: boolean },
): NormalizedMvuSettings {
  return updateMvuSettings(
    (cur) => applyVaultChannelToMvuSettings(cur, channel, opts),
    { flushImmediate: true },
  );
}

export function switchMvuProfile(profileName: string): NormalizedMvuSettings {
  return updateMvuSettings((cur) => selectMvuApiProfile(cur, profileName), { flushImmediate: true });
}

export function saveMvuProfile(profileName?: string): NormalizedMvuSettings {
  return updateMvuSettings((cur) => saveCurrentMvuCustomProfile(cur, profileName), { flushImmediate: true });
}

export function removeMvuProfile(profileName: string): NormalizedMvuSettings {
  return updateMvuSettings((cur) => deleteMvuApiProfile(cur, profileName), { flushImmediate: true });
}

/** 实弹发送一条极简 `<UpdateVariable>` 指令测试 MVU 副 API 的连通性与指令遵从度。 */
export async function testMvuExtraApiConnection(override?: {
  url?: string;
  apiKey?: string;
  model?: string;
}): Promise<{ ok: boolean; ms: number; preview: string }> {
  const mvuCfg = readMvuSettings().额外模型解析配置;
  let targetUrl = override?.url ?? mvuCfg.api地址;
  let targetKey = override?.apiKey ?? mvuCfg.密钥;
  let targetModel = override?.model ?? mvuCfg.模型名称;

  if (!override && mvuCfg.模型来源 === '与插头相同') {
    const live = getLiveApiState();
    targetUrl = toMvuStoredApiUrl(live.url, live.source);
    targetModel = live.model;
    targetKey = '';
    if (!targetUrl) {
      throw new Error('当前选择的是「与酒馆主插头相同」，且主插头未填自定义反代地址；请直接通过聊天或「重解析本楼」交由酒馆主插头执行，或切到「自定义副 API」测试独立地址。');
    }
  } else if (!override && mvuCfg.模型来源 === '更多') {
    throw new Error('当前处于 MVU 内置「更多 (Pi OAuth)」模型源，请在酒馆扩展面板的 MVU 设置中测试 OAuth 连接，或切为「自定义独立副 API」。');
  }

  const cleanUrl = normalizeMvuBaseUrl(targetUrl);
  if (!cleanUrl) throw new Error('请先填写副 API 地址（例如 https://.../v1）');
  if (!String(targetModel ?? '').trim()) throw new Error('请先填写或拉取选择模型名称');

  const t0 = performance.now();
  const reply = await requestChatViaStProxy({
    rawUrl: cleanUrl,
    apiKey: String(targetKey ?? ''),
    model: String(targetModel).trim(),
    temperature: 0.1,
    maxTokens: 256,
    messages: [
      {
        role: 'system',
        content: '你是 MVU 变量解析助手。只输出 <UpdateVariable> 标签包裹的变量更新语句，不要输出其他寒暄。',
      },
      {
        role: 'user',
        content: "请测试连通性，只输出：<UpdateVariable>_.set('ping', 1);</UpdateVariable>",
      },
    ],
  });
  const ms = Math.max(1, Math.round(performance.now() - t0));
  const cleanPreview = reply.replace(/<(?:think|thinking|thought)>[\s\S]*?<\/(?:think|thinking|thought)>/gi, '').trim();
  const hasTag = /<UpdateVariable[\s>]/i.test(cleanPreview) || /_\.(?:set|assign|add)\s*\(/.test(cleanPreview);
  return {
    ok: hasTag,
    ms,
    preview: cleanPreview.slice(0, 160) || reply.trim().slice(0, 160),
  };
}

// ------------------------------------------------ MVU 脚本健康度与多源双开冲突修复 ---

const SCOPE_LABEL: Record<'global' | 'preset' | 'character', string> = {
  character: '角色脚本',
  preset: '预设脚本',
  global: '全局脚本',
};

export function inspectMvuScriptHealth(): MvuScriptHealthReport {
  const mvuLoaded = Boolean(getWindowMvu());
  if (!thInstalled()) {
    return {
      state: mvuLoaded ? 'healthy' : 'none',
      mvuLoaded,
      runningLoaders: [],
      allLoaders: [],
      summary: mvuLoaded ? 'MVU 变量框架运行正常' : '未安装酒馆助手或未加载脚本接口',
    };
  }

  const groups = currentGroups();
  const allLoaders: MvuScriptDescriptor[] = [];

  for (const g of groups) {
    for (const node of g.nodes) {
      if (node.type === 'folder') {
        for (const s of node.scripts) {
          const hit = classifyMvuLoaderScript(s.name, s.content);
          if (hit?.isLoader) {
            allLoaders.push({
              scope: g.kind,
              folderId: node.id,
              folderName: node.name,
              folderEnabled: node.enabled,
              groupAllowed: g.allowed,
              scriptId: s.id,
              scriptName: s.name,
              scriptEnabled: s.enabled,
              variant: hit.variant,
              regionHint: hit.regionHint,
            });
          }
        }
      } else {
        const hit = classifyMvuLoaderScript(node.name, node.content);
        if (hit?.isLoader) {
          allLoaders.push({
            scope: g.kind,
            folderEnabled: true,
            groupAllowed: g.allowed,
            scriptId: node.id,
            scriptName: node.name,
            scriptEnabled: node.enabled,
            variant: hit.variant,
            regionHint: hit.regionHint,
          });
        }
      }
    }
  }

  const runningLoaders = allLoaders.filter(
    (d) => d.groupAllowed && d.folderEnabled && d.scriptEnabled && d.variant === 'bundle',
  );

  if (runningLoaders.length >= 2) {
    const names = runningLoaders.map((d) => `${SCOPE_LABEL[d.scope]}「${d.scriptName}」`).join('、');
    return {
      state: 'conflict',
      mvuLoaded,
      runningLoaders,
      allLoaders,
      summary: `检测到 ${runningLoaders.length} 个 MVU 框架脚本同时开启（${names}），国内/国外源或全局/角色双开容易引发重复解析或弹窗冲突。`,
    };
  }

  if (runningLoaders.length === 0 && allLoaders.length > 0 && !mvuLoaded) {
    const first = allLoaders[0];
    const reason = !first.groupAllowed
      ? `${SCOPE_LABEL[first.scope]}总开关未启用`
      : !first.folderEnabled
        ? `所在文件夹「${first.folderName}」已关闭`
        : `脚本「${first.scriptName}」处于关闭状态`;
    return {
      state: 'disabled',
      mvuLoaded,
      runningLoaders,
      allLoaders,
      summary: `当前发现 MVU 变量脚本，但尚未运行（${reason}），角色变量将不会自动更新。`,
    };
  }

  if (runningLoaders.length > 0 || mvuLoaded) {
    const active = runningLoaders[0];
    return {
      state: 'healthy',
      mvuLoaded,
      runningLoaders,
      allLoaders,
      summary: active
        ? `MVU 变量框架运行中（${SCOPE_LABEL[active.scope]} · ${active.scriptName}）`
        : 'MVU 变量框架已就绪',
    };
  }

  return {
    state: 'none',
    mvuLoaded: false,
    runningLoaders: [],
    allLoaders: [],
    summary: '当前卡片与全局未配置 MVU 脚本',
  };
}

function findGroupOfScope(groups: ThGroup[], scope: 'global' | 'preset' | 'character'): ThGroup | undefined {
  return groups.find((g) => g.kind === scope);
}

/**
 * 一键修复 MVU 脚本未启用或多源双开冲突：
 * - `conflict` 时：保留指定 `keepScriptId`（未指定时优先保留角色脚本 > 全局脚本，国内源优先），自动停用其余重复加载器；
 * - `disabled` 时：开启目标脚本及其所属文件夹与分组「允许运行」总开关。
 */
export async function fixMvuScriptHealth(preferredScriptId?: string): Promise<string> {
  const report = inspectMvuScriptHealth();
  const groups = currentGroups();

  if (report.state === 'conflict') {
    const sorted = [...report.runningLoaders].sort((a, b) => {
      const scopeScore = (s: MvuScriptDescriptor['scope']) => (s === 'character' ? 3 : s === 'global' ? 2 : 1);
      const regionScore = (r: MvuScriptDescriptor['regionHint']) => (r === 'cn' ? 2 : r === 'unknown' ? 1 : 0);
      return scopeScore(b.scope) - scopeScore(a.scope) || regionScore(b.regionHint) - regionScore(a.regionHint);
    });
    const keep = sorted.find((d) => d.scriptId === preferredScriptId) ?? sorted[0];
    if (!keep) return '未找到需要保留的 MVU 脚本';

    let disabledCount = 0;
    for (const item of report.runningLoaders) {
      if (item.scriptId === keep.scriptId && item.scope === keep.scope) continue;
      const g = findGroupOfScope(groups, item.scope);
      if (g) {
        await setNodeEnabled(g, item.scriptId, false);
        disabledCount++;
      }
    }
    varsTick.value++;
    return `已保留 ${SCOPE_LABEL[keep.scope]}「${keep.scriptName}」，自动停用其余 ${disabledCount} 个重复 MVU 脚本。`;
  }

  if (report.state === 'disabled') {
    const sorted = [...report.allLoaders].sort((a, b) => {
      const scopeScore = (s: MvuScriptDescriptor['scope']) => (s === 'character' ? 3 : s === 'preset' ? 2 : 1);
      const regionScore = (r: MvuScriptDescriptor['regionHint']) => (r === 'cn' ? 2 : r === 'unknown' ? 1 : 0);
      return scopeScore(b.scope) - scopeScore(a.scope) || regionScore(b.regionHint) - regionScore(a.regionHint);
    });
    const target = sorted.find((d) => d.scriptId === preferredScriptId) ?? sorted[0];
    if (!target) return '未找到可启用的 MVU 脚本';

    const g = findGroupOfScope(groups, target.scope);
    if (!g) throw new Error('未找到对应的酒馆助手脚本分组');
    if (!target.groupAllowed) setGroupAllowed(g, true);
    if (target.folderId && !target.folderEnabled) await setNodeEnabled(g, target.folderId, true);
    if (!target.scriptEnabled) await setNodeEnabled(g, target.scriptId, true);
    varsTick.value++;
    return `已一键启用 ${SCOPE_LABEL[target.scope]}「${target.scriptName}」。`;
  }

  return report.summary;
}

// ------------------------------------------------ 多作用域安全变量读写 ---

export function readScopeVarTree(scope: MvuEditScope, floorIdx: number | null): {
  tree: Record<string, unknown>;
  isMvuStatTree: boolean;
  supported: boolean;
  hint?: string;
} {
  const th = getTH();
  const c = ctx();

  if (scope === 'message') {
    const chat: Any[] = Array.isArray(c.chat) ? c.chat : [];
    const targetIdx = floorIdx !== null && floorIdx >= 0 && floorIdx < chat.length ? floorIdx : chat.length - 1;
    if (targetIdx < 0 || !chat[targetIdx]) {
      return { tree: {}, isMvuStatTree: true, supported: false, hint: '当前聊天还没有消息楼层' };
    }
    let raw: Record<string, unknown> | null = null;
    if (typeof th?.getVariables === 'function') {
      try {
        const res = th.getVariables({ type: 'message', message_id: targetIdx });
        if (isPlainRecord(res)) raw = res;
      } catch {
        /* fallback below */
      }
    }
    if (!raw) raw = messageVars(chat[targetIdx]);
    if (!raw) return { tree: {}, isMvuStatTree: true, supported: true };
    if (isPlainRecord(raw.stat_data)) {
      return { tree: cloneJson(raw.stat_data), isMvuStatTree: true, supported: true };
    }
    return { tree: cloneJson(raw), isMvuStatTree: false, supported: true };
  }

  if (scope === 'chat') {
    if (typeof th?.getVariables === 'function') {
      try {
        const res = th.getVariables({ type: 'chat' });
        if (isPlainRecord(res)) return { tree: cloneJson(res), isMvuStatTree: false, supported: true };
      } catch {
        /* fallback */
      }
    }
    const metaVars = isPlainRecord(c.chatMetadata?.variables) ? c.chatMetadata.variables : {};
    return { tree: cloneJson(metaVars), isMvuStatTree: false, supported: true };
  }

  if (scope === 'character') {
    if (!currentCharacter()) {
      return { tree: {}, isMvuStatTree: false, supported: false, hint: '当前未打开单人角色卡，暂无角色作用域变量' };
    }
    if (typeof th?.getVariables !== 'function') {
      return { tree: {}, isMvuStatTree: false, supported: false, hint: '角色作用域变量需安装并启用「酒馆助手」插件' };
    }
    try {
      const res = th.getVariables({ type: 'character' });
      return { tree: isPlainRecord(res) ? cloneJson(res) : {}, isMvuStatTree: false, supported: true };
    } catch {
      return { tree: {}, isMvuStatTree: false, supported: false, hint: '当前环境暂不支持读取角色变量' };
    }
  }

  // scope === 'global'
  if (typeof th?.getVariables === 'function') {
    try {
      const res = th.getVariables({ type: 'global' });
      if (isPlainRecord(res)) return { tree: cloneJson(res), isMvuStatTree: false, supported: true };
    } catch {
      /* fallback */
    }
  }
  const globalFallback = c.extensionSettings?.variables?.global;
  return {
    tree: isPlainRecord(globalFallback) ? cloneJson(globalFallback) : {},
    isMvuStatTree: false,
    supported: true,
  };
}

// 只有未指定楼层时才默认取最新楼。明确选中的楼层失效时绝不能换个目标写入。
function writeFloor(chat: Any[], requested?: number | null): number {
  const floor = requested ?? chat.length - 1;
  if (!Number.isInteger(floor) || floor < 0 || !chat[floor]) throw new Error('目标楼层已不存在，请重新选择。');
  return floor;
}

/** UI 等待确认时，宿主仍可换档、切换回复或在原对象上修改变量。 */
export function captureVariableTarget(scope: MvuEditScope, floorIdx: number | null, throughLatest = false) {
  const { chat, characterId, groupId } = ctx();
  const chatKey = currentChatSnapshotKey();
  const length = chat?.length;
  const floor = scope === 'message' ? writeFloor(chat ?? [], floorIdx) : null;
  const version = (index: number | null) => JSON.stringify(readScopeVarTree(scope, index));
  const single = floor === null ? version(null) : undefined;
  // 顺延删除与重演会改动后续整段。按楼保存版本，批量写入过程中只复核将要写的楼。
  const rows: { row: Any; swipe: unknown; body: unknown; data: string }[] = [];
  if (floor !== null) {
    const end = throughLatest ? length : floor + 1;
    for (let i = floor; i < end; i++) {
      const row = chat[i];
      rows.push({ row, swipe: row?.swipe_id, body: row?.mes, data: version(i) });
    }
  }
  return (only?: number) => {
    const now = ctx();
    if (now.characterId !== characterId || now.groupId !== groupId ||
        currentChatSnapshotKey() !== chatKey || now.chat !== chat) return false;
    if (floor === null) return version(null) === single;
    if (chat.length !== length) return false;
    const matches = (i: number) => {
      const saved = rows[i - floor];
      const row = chat[i];
      return !!saved && row === saved.row && row?.swipe_id === saved.swipe &&
        row?.mes === saved.body && version(i) === saved.data;
    };
    return only === undefined ? rows.every((_, k) => matches(floor + k)) : matches(only);
  };
}

async function writeSingleFloorVariables(
  floorIdx: number,
  updater: (prevFloorContainer: Record<string, unknown>, isMvu: boolean) => Record<string, unknown>,
): Promise<void> {
  const c = ctx();
  const chat: Any[] = Array.isArray(c.chat) ? c.chat : [];
  if (floorIdx < 0 || floorIdx >= chat.length) throw new Error(`第 ${floorIdx} 楼不存在`);
  const th = getTH();

  if (typeof th?.updateVariablesWith === 'function') {
    await th.updateVariablesWith(
      (vars: unknown) => {
        const prev = isPlainRecord(vars) ? cloneJson(vars) : {};
        const hasStat = isPlainRecord(prev.stat_data) || Object.keys(prev).length === 0;
        return updater(prev, hasStat);
      },
      { type: 'message', message_id: floorIdx },
    );
  } else {
    const msg = chat[floorIdx];
    const swipeId = Number(msg.swipe_id ?? 0);
    if (!Array.isArray(msg.variables)) {
      msg.variables = [isPlainRecord(msg.variables) ? msg.variables : {}];
    }
    const cur = isPlainRecord(msg.variables[swipeId]) ? cloneJson(msg.variables[swipeId]) : {};
    const hasStat = isPlainRecord(cur.stat_data) || Object.keys(cur).length === 0;
    msg.variables[swipeId] = updater(cur, hasStat);
    c.saveChatDebounced?.();
  }
}

function gentlyRefreshFloorUi(floorIdx: number): void {
  const th = getTH();
  try {
    if (typeof th?.setChatMessages === 'function') {
      void Promise.resolve(th.setChatMessages([{ message_id: floorIdx }], { refresh: 'affected' })).catch(() => {});
    }
  } catch {
    /* ignore */
  }
}

async function syncLatestStatToChatScopeIfEnabled(statData: Record<string, unknown>, displayData: Record<string, unknown>): Promise<void> {
  if (!readMvuSettings().兼容性.更新到聊天变量) return;
  const th = getTH();
  if (typeof th?.updateVariablesWith !== 'function') return;
  try {
    await th.updateVariablesWith(
      (vars: unknown) => {
        const base = isPlainRecord(vars) ? cloneJson(vars) : {};
        base.stat_data = cloneJson(statData);
        base.display_data = cloneJson(displayData);
        return base;
      },
      { type: 'chat' },
    );
  } catch {
    /* ignore */
  }
}

async function writeNonMessageScopeTree(scope: Exclude<MvuEditScope, 'message'>, nextTree: Record<string, unknown>): Promise<void> {
  const th = getTH();
  const c = ctx();
  if (typeof th?.replaceVariables === 'function') {
    await th.replaceVariables(cloneJson(nextTree), { type: scope });
    return;
  }
  if (typeof th?.updateVariablesWith === 'function') {
    await th.updateVariablesWith(() => cloneJson(nextTree), { type: scope });
    return;
  }
  if (scope === 'chat') {
    c.chatMetadata ??= {};
    c.chatMetadata.variables = cloneJson(nextTree);
    c.saveChatDebounced?.();
    return;
  }
  if (scope === 'global') {
    c.extensionSettings ??= {};
    c.extensionSettings.variables ??= {};
    c.extensionSettings.variables.global = cloneJson(nextTree);
    saveSettings();
    return;
  }
  throw new Error('修改角色作用域变量需要启用酒馆助手');
}

/** 按点分路径修改或新增变量，自动保留 VWD `[值, "描述"]` 二元组与 `$meta`，并支持向后顺延同步后续楼层。 */
export async function writeScopeVarAtPath(opts: {
  scope: MvuEditScope;
  floorIdx: number | null;
  path: string;
  value: unknown;
  propagateForward?: boolean;
}): Promise<{ updatedFloors: number }> {
  const cleanPath = opts.path.trim();
  if (!cleanPath) throw new Error('变量路径不能为空');

  if (opts.scope !== 'message') {
    const { tree, supported, hint } = readScopeVarTree(opts.scope, null);
    if (!supported) throw new Error(hint || '当前作用域不可编辑');
    const nextTree = setDeepVarPreservingShape(tree, cleanPath, opts.value);
    await writeNonMessageScopeTree(opts.scope, nextTree);
    varsTick.value++;
    return { updatedFloors: 1 };
  }

  const chat: Any[] = Array.isArray(ctx().chat) ? ctx().chat : [];
  const targetFloor = writeFloor(chat, opts.floorIdx);

  const endFloor = opts.propagateForward ? chat.length - 1 : targetFloor;
  const stillCurrent = endFloor > targetFloor ? captureVariableTarget('message', targetFloor, true) : null;
  let updatedFloors = 0;
  let latestStat: Record<string, unknown> | null = null;
  let latestDisplay: Record<string, unknown> | null = null;

  for (let idx = targetFloor; idx <= endFloor; idx++) {
    if (stillCurrent && !stillCurrent(idx)) throw new Error('后续楼层已变化，已停止顺延。');
    // 顺延后续楼层时，仅更新本来就有变量快照的楼层，避免把纯空楼层全塞满残缺树
    if (idx > targetFloor) {
      const existing = messageVars(chat[idx]);
      if (!existing || Object.keys(existing).length === 0) continue;
    }
    await writeSingleFloorVariables(idx, (prev, isMvu) => {
      if (isMvu) {
        const prevStat = isPlainRecord(prev.stat_data) ? prev.stat_data : {};
        const nextStat = setDeepVarPreservingShape(prevStat, cleanPath, opts.value);
        const nextDisplay = buildSyncedDisplayData(nextStat, prev.display_data);
        if (idx === chat.length - 1) {
          latestStat = nextStat;
          latestDisplay = nextDisplay;
        }
        return {
          ...prev,
          stat_data: nextStat,
          display_data: nextDisplay,
        };
      }
      return setDeepVarPreservingShape(prev, cleanPath, opts.value);
    });
    updatedFloors++;
  }

  if (latestStat && latestDisplay) {
    await syncLatestStatToChatScopeIfEnabled(latestStat, latestDisplay);
  }
  gentlyRefreshFloorUi(targetFloor);
  if (endFloor > targetFloor) gentlyRefreshFloorUi(chat.length - 1);
  varsTick.value++;
  return { updatedFloors };
}

/** 按点分路径删除变量，支持向后顺延同步后续楼层。 */
export async function deleteScopeVarAtPath(opts: {
  scope: MvuEditScope;
  floorIdx: number | null;
  path: string;
  propagateForward?: boolean;
}): Promise<{ updatedFloors: number }> {
  const cleanPath = opts.path.trim();
  if (!cleanPath) throw new Error('变量路径不能为空');

  if (opts.scope !== 'message') {
    const { tree, supported, hint } = readScopeVarTree(opts.scope, null);
    if (!supported) throw new Error(hint || '当前作用域不可编辑');
    const { tree: nextTree } = deleteDeepVarPreservingShape(tree, cleanPath);
    await writeNonMessageScopeTree(opts.scope, nextTree);
    varsTick.value++;
    return { updatedFloors: 1 };
  }

  const chat: Any[] = Array.isArray(ctx().chat) ? ctx().chat : [];
  const targetFloor = writeFloor(chat, opts.floorIdx);

  const endFloor = opts.propagateForward ? chat.length - 1 : targetFloor;
  const stillCurrent = endFloor > targetFloor ? captureVariableTarget('message', targetFloor, true) : null;
  let updatedFloors = 0;
  let latestStat: Record<string, unknown> | null = null;
  let latestDisplay: Record<string, unknown> | null = null;

  for (let idx = targetFloor; idx <= endFloor; idx++) {
    if (stillCurrent && !stillCurrent(idx)) throw new Error('后续楼层已变化，已停止顺延。');
    if (idx > targetFloor) {
      const existing = messageVars(chat[idx]);
      if (!existing || Object.keys(existing).length === 0) continue;
    }
    await writeSingleFloorVariables(idx, (prev, isMvu) => {
      if (isMvu) {
        const prevStat = isPlainRecord(prev.stat_data) ? prev.stat_data : {};
        const { tree: nextStat } = deleteDeepVarPreservingShape(prevStat, cleanPath);
        const nextDisplay = buildSyncedDisplayData(nextStat, prev.display_data);
        if (idx === chat.length - 1) {
          latestStat = nextStat;
          latestDisplay = nextDisplay;
        }
        return {
          ...prev,
          stat_data: nextStat,
          display_data: nextDisplay,
        };
      }
      return deleteDeepVarPreservingShape(prev, cleanPath).tree;
    });
    updatedFloors++;
  }

  if (latestStat && latestDisplay) {
    await syncLatestStatToChatScopeIfEnabled(latestStat, latestDisplay);
  }
  gentlyRefreshFloorUi(targetFloor);
  if (endFloor > targetFloor) gentlyRefreshFloorUi(chat.length - 1);
  varsTick.value++;
  return { updatedFloors };
}

/** 整树 JSON 校验并写回当前选中的作用域 / 楼层（用于高级批量排障编辑）。 */
export async function replaceScopeTreeJson(opts: {
  scope: MvuEditScope;
  floorIdx: number | null;
  jsonText: string;
}): Promise<void> {
  let parsed: unknown;
  try {
    parsed = JSON.parse(opts.jsonText);
  } catch (err) {
    throw new Error(`JSON 语法错误，未写入：${(err as Error).message}`);
  }
  if (!isPlainRecord(parsed)) {
    throw new Error('变量根结构必须是一个 JSON 对象（以 { 开头、以 } 结尾）');
  }

  if (opts.scope !== 'message') {
    await writeNonMessageScopeTree(opts.scope, parsed);
    varsTick.value++;
    return;
  }

  const chat: Any[] = Array.isArray(ctx().chat) ? ctx().chat : [];
  const targetFloor = writeFloor(chat, opts.floorIdx);

  let latestStat: Record<string, unknown> | null = null;
  let latestDisplay: Record<string, unknown> | null = null;

  await writeSingleFloorVariables(targetFloor, (prev, isMvu) => {
    if (isMvu) {
      const nextStat = cloneJson(parsed);
      const nextDisplay = buildSyncedDisplayData(nextStat, prev.display_data);
      if (targetFloor === chat.length - 1) {
        latestStat = nextStat;
        latestDisplay = nextDisplay;
      }
      return {
        ...prev,
        stat_data: nextStat,
        display_data: nextDisplay,
      };
    }
    return cloneJson(parsed);
  });

  if (latestStat && latestDisplay) {
    await syncLatestStatToChatScopeIfEnabled(latestStat, latestDisplay);
  }
  gentlyRefreshFloorUi(targetFloor);
  varsTick.value++;
}

// ------------------------------------------------ 楼层急救（重算 / 副API重解析 / 上一楼还原 / 向后重演） ---

function findNearestPriorMvuData(beforeFloorIdx: number): Record<string, unknown> {
  const chat: Any[] = Array.isArray(ctx().chat) ? ctx().chat : [];
  for (let i = beforeFloorIdx - 1; i >= 0; i--) {
    const mv = messageVars(chat[i]);
    if (mv && isPlainRecord(mv.stat_data)) {
      return cloneJson(mv);
    }
  }
  return {
    stat_data: {},
    display_data: {},
    delta_data: {},
  };
}

/** 重新扫描指定楼层正文里的 `<UpdateVariable>` / JSON Patch 语句并基于上一楼快照重新落盘。 */
export async function reparseMvuFloorMessage(floorIdx: number): Promise<{ changed: boolean }> {
  const mvu = getWindowMvu();
  if (typeof mvu?.parseMessage !== 'function') {
    throw new Error('当前 MVU 框架尚未运行（请先在顶部一键开启 MVU 脚本，或确认该角色卡使用了 MVU）');
  }
  const chat: Any[] = Array.isArray(ctx().chat) ? ctx().chat : [];
  if (floorIdx < 0 || floorIdx >= chat.length) throw new Error(`第 ${floorIdx} 楼不存在`);

  const baseData = floorIdx > 0
    ? findNearestPriorMvuData(floorIdx)
    : (messageVars(chat[0]) ? cloneJson(messageVars(chat[0])!) : { stat_data: {}, display_data: {}, delta_data: {} });

  const mesText = String(chat[floorIdx]?.mes ?? '');
  const stillCurrent = captureVariableTarget('message', floorIdx);
  const nextData = await mvu.parseMessage(mesText, cloneJson(baseData));
  if (!stillCurrent()) throw new Error('目标楼层已变化，未写入重算结果。');
  const resolved = isPlainRecord(nextData) ? nextData : baseData;

  if (typeof mvu.replaceMvuData === 'function' && isPlainRecord(resolved.stat_data)) {
    await mvu.replaceMvuData(resolved, { type: 'message', message_id: floorIdx });
  } else {
    await writeSingleFloorVariables(floorIdx, (prev) => ({
      ...prev,
      ...resolved,
    }));
  }
  gentlyRefreshFloorUi(floorIdx);
  varsTick.value++;
  return { changed: Boolean(nextData) };
}

/** 主动唤醒 MVU 副 API 重新阅读最近上下文并解析最新一楼的变量变化。 */
export async function retryMvuExtraModelOnLatestFloor(): Promise<{ updateText: string }> {
  const mvu = getWindowMvu();
  if (!mvu || typeof mvu.invokeExtraModelWithStrategy !== 'function') {
    throw new Error('当前 MVU 框架未运行，或所使用的旧版 MVU 尚未提供副 API 调用接口');
  }
  if (mvu.isDuringExtraAnalysis?.()) {
    throw new Error('MVU 副 API 正在后台解析中，请稍候片刻再试');
  }
  const chat: Any[] = Array.isArray(ctx().chat) ? ctx().chat : [];
  const latestIdx = chat.length - 1;
  if (latestIdx < 0) throw new Error('当前聊天还没有消息楼层');

  const stillCurrent = captureVariableTarget('message', latestIdx);
  const updateBlock = await mvu.invokeExtraModelWithStrategy();
  if (!stillCurrent()) throw new Error('最新楼层已变化，未写入解析结果。');
  if (!updateBlock || !String(updateBlock).trim()) {
    throw new Error('副 API 本次没有返回可用的变量更新内容（请检查副 API 连通性或楼层正文是否包含状态变化）');
  }

  const baseData = latestIdx > 0
    ? findNearestPriorMvuData(latestIdx)
    : (messageVars(chat[0]) ? cloneJson(messageVars(chat[0])!) : { stat_data: {}, display_data: {}, delta_data: {} });

  const nextData = await mvu.parseMessage(String(updateBlock), cloneJson(baseData));
  if (!stillCurrent()) throw new Error('最新楼层已变化，未写入解析结果。');
  const resolved = isPlainRecord(nextData) ? nextData : baseData;

  if (typeof mvu.replaceMvuData === 'function' && isPlainRecord(resolved.stat_data)) {
    await mvu.replaceMvuData(resolved, { type: 'message', message_id: latestIdx });
  } else {
    await writeSingleFloorVariables(latestIdx, (prev) => ({ ...prev, ...resolved }));
  }

  gentlyRefreshFloorUi(latestIdx);
  varsTick.value++;
  return { updateText: String(updateBlock).trim() };
}

/** 当某一楼变量被 AI 写崩时，一键从上一有效楼层的快照完整覆盖还原到本楼。 */
export async function restoreFloorFromPreviousMvu(floorIdx: number): Promise<number> {
  const chat: Any[] = Array.isArray(ctx().chat) ? ctx().chat : [];
  if (floorIdx <= 0 || floorIdx >= chat.length) {
    throw new Error('第 0 楼已是初始楼层，无法再往上一楼回退还原');
  }
  let sourceIdx = -1;
  let sourceVars: Record<string, unknown> | null = null;
  for (let i = floorIdx - 1; i >= 0; i--) {
    const mv = messageVars(chat[i]);
    if (mv && (isPlainRecord(mv.stat_data) || Object.keys(mv).length > 0)) {
      sourceIdx = i;
      sourceVars = cloneJson(mv);
      break;
    }
  }
  if (sourceIdx < 0 || !sourceVars) {
    throw new Error('前面楼层没有找到可继承的变量快照');
  }

  await writeSingleFloorVariables(floorIdx, (prev) => {
    const nextStat = isPlainRecord(sourceVars!.stat_data) ? cloneJson(sourceVars!.stat_data) : {};
    return {
      ...prev,
      ...sourceVars,
      ...(isPlainRecord(sourceVars!.stat_data)
        ? {
            stat_data: nextStat,
            display_data: buildSyncedDisplayData(nextStat, sourceVars!.display_data),
            delta_data: {},
          }
        : {}),
    };
  });

  if (floorIdx === chat.length - 1 && isPlainRecord(sourceVars.stat_data)) {
    await syncLatestStatToChatScopeIfEnabled(
      sourceVars.stat_data,
      buildSyncedDisplayData(sourceVars.stat_data, sourceVars.display_data),
    );
  }
  gentlyRefreshFloorUi(floorIdx);
  varsTick.value++;
  return sourceIdx;
}

/** 以 `startFloorIdx` 当前变量为基准，依次重新执行后续每一楼正文的 `Mvu.parseMessage` 直到最新一楼。 */
export async function replayMvuFromFloorToLatest(startFloorIdx: number): Promise<{ replayedFloors: number }> {
  const mvu = getWindowMvu();
  if (typeof mvu?.parseMessage !== 'function') {
    throw new Error('重演后续楼层需要 MVU 框架处于运行状态');
  }
  const chat: Any[] = Array.isArray(ctx().chat) ? ctx().chat : [];
  if (startFloorIdx < 0 || startFloorIdx >= chat.length - 1) {
    throw new Error('当前已经是最新一楼，无需向后重演');
  }

  const startVars = messageVars(chat[startFloorIdx]);
  if (!startVars || !isPlainRecord(startVars.stat_data)) {
    throw new Error(`第 ${startFloorIdx} 楼没有 MVU stat_data 快照，无法作为重演起点`);
  }

  let runningData: Record<string, unknown> = cloneJson(startVars);
  let replayedFloors = 0;
  const end = chat.length;
  const stillCurrent = captureVariableTarget('message', startFloorIdx, true);
  for (let idx = startFloorIdx + 1; idx < end; idx++) {
    if (!stillCurrent(idx)) throw new Error('后续楼层已变化，已停止重演。');
    const mesText = String(chat[idx]?.mes ?? '');
    const parsed = await mvu.parseMessage(mesText, cloneJson(runningData));
    if (!stillCurrent(idx)) throw new Error('后续楼层已变化，已停止重演。');
    if (isPlainRecord(parsed) && isPlainRecord(parsed.stat_data)) {
      runningData = cloneJson(parsed);
    } else {
      runningData = {
        ...cloneJson(runningData),
        delta_data: {},
      };
    }
    if (typeof mvu.replaceMvuData === 'function') {
      await mvu.replaceMvuData(cloneJson(runningData), { type: 'message', message_id: idx });
    } else {
      const snap = cloneJson(runningData);
      await writeSingleFloorVariables(idx, (prev) => ({ ...prev, ...snap }));
    }
    replayedFloors++;
  }

  gentlyRefreshFloorUi(chat.length - 1);
  varsTick.value++;
  return { replayedFloors };
}

// ------------------------------------------------ 聊天级 SL 变量快照存档 / 读档 ---

function currentChatSnapshotKey(): string {
  const c = ctx();
  const chatId = String(c.getCurrentChatId?.() ?? '').trim();
  if (!chatId) return '';
  if (c.groupId) return `group:${c.groupId}::${chatId}`;
  const ch = currentCharacter();
  return ch?.avatar ? `char:${ch.avatar}::${chatId}` : `chat::${chatId}`;
}

export function listChatMvuSnapshots(): MvuSnapshotRecord[] {
  void mvuSettingsTick.value;
  void varsTick.value;
  const key = currentChatSnapshotKey();
  if (!key) return [];
  const list = settings().mvuSnapshots?.[key];
  return Array.isArray(list) ? list : [];
}

export function saveChatMvuSnapshot(floorIdx: number | null, customLabel?: string): MvuSnapshotRecord {
  const key = currentChatSnapshotKey();
  if (!key) throw new Error('当前未打开聊天存档，无法保存变量快照');
  const chat: Any[] = Array.isArray(ctx().chat) ? ctx().chat : [];
  const targetIdx = floorIdx !== null && floorIdx >= 0 && floorIdx < chat.length ? floorIdx : chat.length - 1;
  if (targetIdx < 0) throw new Error('当前聊天还没有消息楼层');

  const { tree } = readScopeVarTree('message', targetIdx);
  if (!Object.keys(tree).length) {
    throw new Error(`第 ${targetIdx} 楼没有可存档的变量数据`);
  }

  const now = new Date();
  const hhmm = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
  const rec: MvuSnapshotRecord = {
    id: `mvu_snap_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 6)}`,
    label: String(customLabel ?? '').trim() || `第 ${targetIdx} 楼存档 (${hhmm})`,
    floorIndex: targetIdx,
    createdAt: now.toISOString(),
    statData: cloneJson(tree),
  };

  const s = settings();
  const map = (s.mvuSnapshots ??= {});
  const prev = Array.isArray(map[key]) ? map[key] : [];
  map[key] = [rec, ...prev].slice(0, 20);
  saveSettings();
  mvuSettingsTick.value++;
  return rec;
}

export async function applyChatMvuSnapshotToFloor(snapshotId: string, targetFloorIdx?: number | null): Promise<number> {
  const list = listChatMvuSnapshots();
  const hit = list.find((x) => x.id === snapshotId);
  if (!hit) throw new Error('未找到该变量快照存档');

  const chat: Any[] = Array.isArray(ctx().chat) ? ctx().chat : [];
  const floorIdx = writeFloor(chat, targetFloorIdx);

  let latestStat: Record<string, unknown> | null = null;
  let latestDisplay: Record<string, unknown> | null = null;

  await writeSingleFloorVariables(floorIdx, (prev, isMvu) => {
    if (isMvu) {
      const nextStat = cloneJson(hit.statData);
      const nextDisplay = buildSyncedDisplayData(nextStat, prev.display_data);
      if (floorIdx === chat.length - 1) {
        latestStat = nextStat;
        latestDisplay = nextDisplay;
      }
      return {
        ...prev,
        stat_data: nextStat,
        display_data: nextDisplay,
        delta_data: {},
      };
    }
    return cloneJson(hit.statData);
  });

  if (latestStat && latestDisplay) {
    await syncLatestStatToChatScopeIfEnabled(latestStat, latestDisplay);
  }
  gentlyRefreshFloorUi(floorIdx);
  varsTick.value++;
  return floorIdx;
}

export function deleteChatMvuSnapshot(snapshotId: string): void {
  const key = currentChatSnapshotKey();
  if (!key) return;
  const s = settings();
  const map = (s.mvuSnapshots ??= {});
  if (!Array.isArray(map[key])) return;
  map[key] = map[key].filter((x) => x.id !== snapshotId);
  saveSettings();
  mvuSettingsTick.value++;
}
