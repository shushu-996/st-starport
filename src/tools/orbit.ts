import { recordWorld, validWorldPlan, worldDue } from '../core/orbitWorld';
import type { OrbitTask, OrbitWorldPlan } from '../core/orbitTypes';
import { signal } from '@preact/signals';
import * as stBridge from '../st/st';
import { computeStarMemVectorHash } from '../core/starmem';
import { estimateTokens } from '../core/text';
import { type LegacyMemoryRawSources } from '../core/starmem';
import * as stmBridge from './starmem/engine';
import {
  analyzeForegroundScene,
  appendOrbitLog,
  applySimulationStep,
  buildEnsembleInitiatorPrompt,
  buildEnsembleResponderPrompt,
  buildOrbitUnifiedMemoryArchive,
  captureOrbitSnapshot,
  computeOrbitNarrativeHash,
  emptyOrbit,
  formatOrbitSurfacingPrompt,
  isKnownLocation,
  isNonStoryFloor,
  normalizeOrbitGlobalConfig,
  normalizeOrbitState,
  orbitElapsedDays,
  ORBIT_SOLO_SYSTEM_PROMPT,
  parseSimulationResponse,
  perspective,
  projectActorKnowledge,
  promoteReadyCandidates,
  reconcileConfirmedEvents,
  rollbackOrbitToValidFloors,
  sameExactLocation,
  selectOrbitSchedule,
  selectOrbitSurfacingCues,
  syncOrbitScene,
  todayDateKey,
  undoLastOrbitBatch,
  type Orbit,
  type OrbitChatFloorInput,
  type OrbitDailyUsage,
  type OrbitFact,
  type OrbitFallbackInput,
  type OrbitGlobalConfig,
  type OrbitLoreEntryInput,
  type OrbitSurfacingCue,
  type OrbitTier,
} from '../core/orbit';

const KEY = 'starmap_orbit';
export const orbitTick = signal(0);
export const orbitBusy = signal(false);
export const orbitError = signal('');
export const orbitNotice = signal('');

let request: { run: AbortController; floor: number } | undefined;
let runEpoch = 0;
let lastAutoRunAtMs = 0;

function hostCtx() {
  return stBridge.ctx();
}

function safeSettingsGetter(): (() => stBridge.StnSettings) | null {
  try {
    return typeof stBridge.settings === 'function' ? stBridge.settings : null;
  } catch {
    return null;
  }
}

function readRawGlobalOrbit(): Partial<OrbitGlobalConfig> | undefined {
  const getSettings = safeSettingsGetter();
  if (getSettings) {
    return getSettings().orbit;
  }
  return hostCtx()?.extensionSettings?.starmap_tools?.orbit;
}

export function getOrbitGlobalConfig(): OrbitGlobalConfig {
  return normalizeOrbitGlobalConfig(readRawGlobalOrbit());
}

export function updateOrbitGlobalConfig(patch: Partial<OrbitGlobalConfig>): OrbitGlobalConfig {
  const cur = getOrbitGlobalConfig();
  const next = normalizeOrbitGlobalConfig({
    ...cur,
    ...patch,
    updatedAt: new Date().toISOString(),
  });
  const getSettings = safeSettingsGetter();
  if (getSettings) {
    getSettings().orbit = next;
    try {
      if (stBridge.flushSettingsNow) void stBridge.flushSettingsNow();
      else stBridge.saveSettings?.();
    } catch {
      /* ignore */
    }
  } else {
    const c = hostCtx();
    if (c) {
      c.extensionSettings ??= {};
      c.extensionSettings.starmap_tools ??= {};
      c.extensionSettings.starmap_tools.orbit = next;
      c.saveSettingsDebounced?.();
    }
  }
  orbitTick.value++;
  return next;
}

export function resolveEffectiveOrbitConfig(state: Orbit): {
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
} {
  const globalCfg = getOrbitGlobalConfig();
  const hasPerChatChannel = Boolean(state.channel?.trim());
  const channel = (hasPerChatChannel ? state.channel : globalCfg.channel).trim();
  const interval =
    state.interval > 0
      ? state.interval
      : hasPerChatChannel && !globalCfg.channel
      ? state.interval
      : globalCfg.interval;
  return {
    enabled: globalCfg.enabled && !state.paused,
    channel,
    interval,
    perTurnCallLimit: globalCfg.perTurnCallLimit,
    dailyCallLimit: globalCfg.dailyCallLimit,
    dailyTokenLimit: globalCfg.dailyTokenLimit,
    minCooldownSec: globalCfg.minCooldownSec,
    ensembleEnabled: globalCfg.ensembleEnabled,
    surfacingEnabled: globalCfg.surfacingEnabled,
    usage: globalCfg.usage,
  };
}

export function orbitKey(): string {
  const c = hostCtx();
  const id = c?.getCurrentChatId?.();
  return id ? JSON.stringify([c.groupId, stBridge.currentCharacter?.()?.avatar, id]) : '';
}

export function stamp(floor: number): number {
  const m = hostCtx()?.chat?.[floor];
  return m ? computeStarMemVectorHash(JSON.stringify([m.send_date, m.swipe_id, m.mes])) : 0;
}

function recentChatFloors(chatArr?: unknown[], limit = 16): OrbitChatFloorInput[] {
  const arr = Array.isArray(chatArr) ? chatArr : Array.isArray(hostCtx()?.chat) ? hostCtx().chat : [];
  const start = Math.max(0, arr.length - limit);
  const out: OrbitChatFloorInput[] = [];
  for (let i = start; i < arr.length; i++) {
    const m = arr[i] as Record<string, unknown> | undefined;
    if (!m) continue;
    out.push({
      floor: i,
      isUser: Boolean(m.is_user),
      isSystem: Boolean(m.is_system),
      name: typeof m.name === 'string' ? m.name : undefined,
      mes: typeof m.mes === 'string' ? m.mes : '',
    });
  }
  return out;
}

function collectFallbackInput(chatOverride?: unknown[]): OrbitFallbackInput {
  const c = hostCtx();
  const char = stBridge.currentCharacter?.();
  const loreEntries: OrbitLoreEntryInput[] = [];

  const rawBookEntries = char?.data?.character_book?.entries;
  const entryList = Array.isArray(rawBookEntries)
    ? rawBookEntries
    : rawBookEntries && typeof rawBookEntries === 'object'
    ? Object.values(rawBookEntries as Record<string, unknown>)
    : [];

  for (const item of entryList) {
    if (!item || typeof item !== 'object') continue;
    const e = item as Record<string, unknown>;
    if (e.enabled === false || e.disable === true) continue;
    const content = String(e.content ?? '').trim();
    if (!content) continue;
    const keys = Array.isArray(e.keys)
      ? e.keys.map((k) => String(k ?? '').trim()).filter(Boolean)
      : Array.isArray(e.key)
      ? e.key.map((k) => String(k ?? '').trim()).filter(Boolean)
      : [];
    loreEntries.push({
      comment: typeof e.comment === 'string' ? e.comment : undefined,
      keys,
      content,
    });
  }

  return {
    userName: String(c?.name1 ?? '玩家'),
    mainCharName: String(c?.name2 ?? char?.name ?? ''),
    cardDescription: String(char?.description ?? char?.data?.description ?? ''),
    loreEntries,
    chatFloors: recentChatFloors(chatOverride, 16),
  };
}

export function readOrbit(): Orbit {
  void orbitTick.value;
  const key = orbitKey();
  const raw = hostCtx()?.chatMetadata?.[KEY] as Partial<Orbit> | undefined;
  if (!raw || typeof raw !== 'object') return emptyOrbit(key);

  const normalized = normalizeOrbitState(raw, raw.chatKey || key);
  // 跨档/分支隔离校验：若元数据内记录了另一个 chatKey，仅在楼层指纹吻合（合法分支）时按分支点回滚继承，否则返回全新空状态
  if (raw.chatKey && key && raw.chatKey !== key) {
    const chatLen = Array.isArray(hostCtx()?.chat) ? hostCtx().chat.length : 0;
    const hasSharedHistory =
      chatLen > 0 &&
      (normalized.moves.some((m) => m.floor < chatLen && stamp(m.floor) === m.stamp) ||
        (normalized.facts ?? []).some((f) => f.origin !== 'starmem' && f.floor < chatLen && stamp(f.floor) === f.stamp));
    if (!hasSharedHistory) return emptyOrbit(key);
    const branched = rollbackOrbitToValidFloors({ ...normalized, chatKey: key }, stamp, chatLen);
    return { ...branched.state, chatKey: key };
  }
  return { ...normalized, ...(key ? { chatKey: key } : {}) };
}

let hydratedStarMemKeyAttempt = '';

function collectHostSummaryPluginSources(chatOverride?: unknown[]): LegacyMemoryRawSources {
  const c = hostCtx();
  const g = globalThis as Record<string, unknown>;
  let baiBaiSnapshot: Record<string, unknown> | null = null;
  try {
    const bbs = g?.STBaiBaiBook as { getSnapshot?: () => unknown } | undefined;
    if (typeof bbs?.getSnapshot === 'function') {
      const snap = bbs.getSnapshot();
      if (snap && typeof snap === 'object') baiBaiSnapshot = snap as Record<string, unknown>;
    }
  } catch {
    /* ignore */
  }

  let acuExportedTables: Record<string, unknown> | null = null;
  try {
    const acu = g?.AutoCardUpdaterAPI as { exportTableAsJson?: () => unknown } | undefined;
    if (typeof acu?.exportTableAsJson === 'function') {
      const raw = acu.exportTableAsJson();
      const parsed = typeof raw === 'string' ? JSON.parse(raw) : raw;
      if (parsed && typeof parsed === 'object') acuExportedTables = parsed as Record<string, unknown>;
    }
  } catch {
    /* ignore */
  }

  const chatList = Array.isArray(chatOverride)
    ? (chatOverride as Array<Record<string, unknown>>)
    : Array.isArray(c?.chat)
    ? (c.chat as Array<Record<string, unknown>>)
    : null;

  return {
    littleWhiteBox: (c?.chatMetadata?.extensions?.LittleWhiteBox as Record<string, unknown> | undefined) ?? null,
    baiBaiSnapshot,
    baiBaiMeta: (c?.chatMetadata?.baibai_book as Record<string, unknown> | undefined) ?? null,
    acuExportedTables,
    chatMessages: chatList,
    userName: String(c?.name1 ?? '玩家'),
  };
}

export function orbitScene(state: Orbit = readOrbit(), chatOverride?: unknown[]): Orbit {
  const c = hostCtx();
  const stmKey = stmBridge.currentStarMemChatKey();
  const archive = stmBridge.starMemActiveArchive.value;
  if (
    state.followMemory !== false &&
    stmKey &&
    (!archive || archive.chatKey !== stmKey) &&
    hydratedStarMemKeyAttempt !== stmKey &&
    'loadCurrentChatStarMemArchive' in stmBridge &&
    typeof stmBridge.loadCurrentChatStarMemArchive === 'function'
  ) {
    hydratedStarMemKeyAttempt = stmKey;
    void stmBridge.loadCurrentChatStarMemArchive().catch(() => null);
  }
  const validStarMem =
    state.followMemory !== false && archive && archive.chatKey === stmKey
      ? archive
      : null;
  const unifiedArchive =
    state.followMemory !== false
      ? buildOrbitUnifiedMemoryArchive(
          validStarMem,
          collectHostSummaryPluginSources(chatOverride),
          stmKey,
          String(c?.name2 ?? ''),
        )
      : null;
  const fallback = collectFallbackInput(chatOverride);
  return syncOrbitScene(state, unifiedArchive, String(c?.name1 ?? '玩家'), String(c?.name2 ?? ''), fallback);
}

export function previewOrbitSurfacingCues(state: Orbit = readOrbit(), chatOverride?: unknown[]): OrbitSurfacingCue[] {
  const eff = resolveEffectiveOrbitConfig(state);
  if (!eff.surfacingEnabled) return [];
  const chatArr = Array.isArray(chatOverride) ? chatOverride : Array.isArray(hostCtx()?.chat) ? hostCtx().chat : [];
  const currentFloor = Math.max(0, chatArr.length - 1);
  const promoted = promoteReadyCandidates(state, currentFloor);
  const scene = orbitScene(promoted, chatArr);
  const fg = analyzeForegroundScene({
    location: scene.stageLocation,
    storyTime: scene.time,
    userName: String(hostCtx()?.name1 ?? '玩家'),
    presentNames: scene.presentNames,
    recentFloors: recentChatFloors(chatArr, 2),
  });
  return selectOrbitSurfacingCues(scene, fg, currentFloor);
}

function publish(state: Orbit, chatOverride?: unknown[]): OrbitSurfacingCue[] {
  const c = hostCtx();
  if (typeof c?.setExtensionPrompt !== 'function') return [];
  const eff = resolveEffectiveOrbitConfig(state);
  if (!eff.surfacingEnabled) {
    c.setExtensionPrompt(KEY, '', 1, 1, false, 0);
    return [];
  }
  const chatArr = Array.isArray(chatOverride) ? chatOverride : Array.isArray(c?.chat) ? c.chat : [];
  const currentFloor = Math.max(0, chatArr.length - 1);
  const promoted = promoteReadyCandidates(state, currentFloor);
  const scene = orbitScene(promoted, chatArr);
  const fg = analyzeForegroundScene({
    location: scene.stageLocation,
    storyTime: scene.time,
    userName: String(c?.name1 ?? '玩家'),
    presentNames: scene.presentNames,
    recentFloors: recentChatFloors(chatArr, 2),
  });
  const cues = selectOrbitSurfacingCues(scene, fg, currentFloor);
  const promptText =
    cues.length > 0
      ? formatOrbitSurfacingPrompt(cues, { subordinateToOoc: fg.oocPresent })
      : '';
  c.setExtensionPrompt(KEY, promptText, 1, 1, false, 0);
  return cues;
}

export function saveOrbit(state: Orbit): void {
  const c = hostCtx();
  const key = orbitKey();
  const normalized = normalizeOrbitState(state, key || state.chatKey);
  // 持久化时剥离只读的星忆种子与派生花名册，避免聊天元数据膨胀与跨轮次陈旧污染
  const cleanState: Orbit = {
    ...normalized,
    ...(key ? { chatKey: key } : {}),
    facts: (normalized.facts ?? []).filter((f) => f.origin !== 'starmem'),
    grants: (normalized.grants ?? []).filter((g) => g.batchId !== 'starmem_seed'),
  };
  delete cleanState.allRoster;
  delete cleanState.presentNames;
  delete cleanState.stageLocation;

  c.chatMetadata[KEY] = cleanState;
  c.saveMetadataDebounced?.();
  publish(cleanState);
  orbitTick.value++;
}

export function stopOrbit(): void {
  runEpoch++;
  request?.run.abort();
  request = undefined;
  orbitBusy.value = false;
}

function recordUsage(addCalls: number, addTokens: number): void {
  if (addCalls <= 0 && addTokens <= 0) return;
  const cur = getOrbitGlobalConfig();
  const today = todayDateKey();
  const base = cur.usage.date === today ? cur.usage : { date: today, calls: 0, tokens: 0 };
  updateOrbitGlobalConfig({
    usage: {
      date: today,
      calls: base.calls + Math.max(0, addCalls),
      tokens: base.tokens + Math.max(0, addTokens),
    },
  });
}

function checkBudgetBeforeCall(
  eff: ReturnType<typeof resolveEffectiveOrbitConfig>,
  isManual: boolean,
  estimatedPromptTokens: number,
): string | null {
  if (!isManual && eff.minCooldownSec > 0 && lastAutoRunAtMs > 0) {
    const elapsedSec = (Date.now() - lastAutoRunAtMs) / 1000;
    if (elapsedSec < eff.minCooldownSec) {
      return `距离上次自动推演不足 ${eff.minCooldownSec} 秒，已按频率限制跳过。`;
    }
  }
  if (eff.dailyCallLimit > 0 && eff.usage.calls >= eff.dailyCallLimit) {
    return `今日星轨副 API 调用已达上限（${eff.usage.calls}/${eff.dailyCallLimit} 次）。`;
  }
  if (eff.dailyTokenLimit > 0 && eff.usage.tokens + estimatedPromptTokens > eff.dailyTokenLimit) {
    return `今日星轨 Token 预算已达上限（${eff.usage.tokens}/${eff.dailyTokenLimit}）。`;
  }
  return null;
}

export async function advance(name?: string, manual?: string): Promise<void> {
  const key = orbitKey();
  const c = hostCtx();
  const floor = Array.isArray(c?.chat) ? c.chat.length - 1 : -1;
  if (request || !key || floor < 0) return;

  const baseState = promoteReadyCandidates(readOrbit(), floor);
  const eff = resolveEffectiveOrbitConfig(baseState);
  const isManualTrigger = Boolean(name || manual);
  const scene = orbitScene(baseState);

  const schedule = selectOrbitSchedule(scene, {
    targetName: name,
    currentFloor: floor,
    interval: eff.interval || 2,
    ensembleEnabled: eff.ensembleEnabled && !isManualTrigger,
    manual: isManualTrigger,
  });
  if (!schedule) return;

  const fingerprint = stamp(floor);
  const narrativeHash = computeOrbitNarrativeHash(String(c?.chat?.[floor]?.mes ?? ''));
  const batchId = `ob_${floor}_${Date.now().toString(36)}`;
  const preSnap = captureOrbitSnapshot(baseState, batchId, floor, fingerprint);

  const allKnownHolders = new Set<string>([
    ...(scene.allRoster ?? []).map((a) => a.name),
    ...scene.actors.map((a) => a.name),
  ]);

  // 1. 纯手动记录干预（0 模型调用）
  if (manual?.trim()) {
    const actor = schedule.primary;
    const where = baseState.moves.findLast((m) => m.who === actor.name)?.where || actor.place || '地点未明';
    const parsed = parseSimulationResponse(
      JSON.stringify({
        where,
        activity: 'personal',
        outcome: 'progress',
        action: manual.trim(),
        isSecret: false,
        surfacingChannel: 'none',
      }),
      { actorName: actor.name, currentPlace: where },
    );
    const coLocated = scene.actors
      .filter((a) => a.name !== actor.name && isKnownLocation(where) && sameExactLocation(a.place, where))
      .map((a) => a.name);
    const applied = applySimulationStep(baseState, {
      batchId,
      floor,
      stamp: fingerprint,
      storyTime: scene.time,
      actor,
      parsed,
      interactionMode: 'solo',
      coLocatedOffscreenNames: coLocated,
      allowedSpreadReceivers: allKnownHolders,
      origin: 'manual',
    });
    const withLog = appendOrbitLog(
      {
        ...applied.state,
        snapshots: [...(applied.state.snapshots ?? []), preSnap].slice(-16),
      },
      {
        floor,
        mode: 'manual',
        actors: [actor.name],
        channel: '手动干预',
        durationMs: 0,
        tokens: 0,
        status: 'ok',
        detail: `${actor.name}（${where}）：${manual.trim()}`,
      },
    );
    orbitError.value = '';
    saveOrbit(withLog);
    return;
  }

  // 2. 副 API 自动/手动单步与群像联动推演（绝不回退主 API）
  const myEpoch = ++runEpoch;
  const run = new AbortController();
  request = { run, floor };
  orbitBusy.value = true;
  orbitError.value = '';
  orbitNotice.value = '';
  const startedAt = Date.now();
  const isCurrentRun = () => !run.signal.aborted && myEpoch === runEpoch &&
    key === orbitKey() && fingerprint === stamp(floor);
  let totalTokens = 0;

  try {
    const { callDirectorModel, resolveSubApiEndpoint } = await import('./illust/engine');
    await (await import('./studio/apiVault')).ensureApiVaultLoaded();
    if (!isCurrentRun()) return;

    if (
      !eff.channel ||
      eff.channel === 'auto-sub' ||
      eff.channel === 'st-main' ||
      !resolveSubApiEndpoint(eff.channel)
    ) {
      throw new Error('请在星轨「设置」中选择可用的独立副 API（星轨不会回退到主 API）。');
    }

    const primary = schedule.primary;
    const partner = schedule.partner;
    const mode =
      partner && (schedule.interactionMode === 'in_person' || schedule.interactionMode === 'remote')
        ? schedule.interactionMode
        : 'solo';

    const step1Prompt =
      partner && mode !== 'solo'
        ? buildEnsembleInitiatorPrompt(scene, primary, partner, mode)
        : {
            system: ORBIT_SOLO_SYSTEM_PROMPT,
            user: JSON.stringify(perspective(scene, primary)),
          };

    const estPrompt1 = estimateTokens(step1Prompt.system) + estimateTokens(step1Prompt.user);
    const budgetBlock1 = checkBudgetBeforeCall(eff, isManualTrigger, estPrompt1);
    if (budgetBlock1) {
      orbitNotice.value = budgetBlock1;
      if (hostCtx()?.chatMetadata?.[KEY]) {
        saveOrbit(
          appendOrbitLog(baseState, {
            floor,
            mode: 'blocked',
            actors: [primary.name],
            channel: eff.channel,
            durationMs: Date.now() - startedAt,
            tokens: 0,
            status: 'budget_blocked',
            detail: budgetBlock1,
          }),
        );
      }
      return;
    }

    const raw1 = await callDirectorModel(step1Prompt.system, step1Prompt.user, undefined, {
      isolateStory: true,
      bypassPreset: true,
      disableToolTransport: true,
      channelChoiceId: eff.channel,
      signal: run.signal,
    });

    // 每次收到模型回复就计入用量，避免解析失败或切档漏记。
    totalTokens = estPrompt1 + estimateTokens(raw1);
    recordUsage(1, totalTokens);
    if (!isCurrentRun()) return;
    const latestScene = orbitScene(readOrbit());
    if (!latestScene.actors.some((a) => a.name === primary.name)) return;

    const parsed1 = parseSimulationResponse(raw1, {
      actorName: primary.name,
      currentPlace: primary.place,
      partnerName: partner?.name,
      partnerPlace: partner?.place,
      interactionMode: mode,
    });

    let totalBlockedSpreads = 0;
    const simulatedActors = [primary.name];

    const coLocated1 = latestScene.actors
      .filter((a) => a.name !== primary.name && isKnownLocation(parsed1.where) && sameExactLocation(a.place, parsed1.where))
      .map((a) => a.name);

    const step1Applied = applySimulationStep(baseState, {
      batchId,
      floor,
      stamp: fingerprint,
      storyTime: latestScene.time,
      actor: primary,
      parsed: parsed1,
      interactionMode: mode,
      partner,
      coLocatedOffscreenNames: coLocated1,
      allowedSpreadReceivers: allKnownHolders,
    }, scene);
    let workingState = step1Applied.state;
    totalBlockedSpreads += step1Applied.blockedSpreads.length;

    // 群像第二阶段：当存在离场互动伙伴、非单向暗中观察、且本轮调用限额允许时，用物理隔离后的对方视角推演回应
    const shouldRunResponder =
      partner !== undefined &&
      mode !== 'solo' &&
      parsed1.lifecycle === 'occurred' &&
      !parsed1.oneWay &&
      eff.perTurnCallLimit > 1 &&
      (mode === 'in_person' ||
        Boolean(parsed1.utteranceToPartner) ||
        parsed1.spreads.some((s) => s.to === partner.name));

    if (shouldRunResponder && partner) {
      const responders = [partner];
      if (mode === 'in_person' && !parsed1.isSecret && eff.perTurnCallLimit >= 3) {
        const third = latestScene.actors.find(a => a.name !== partner.name && !a.present && !a.paused &&
          coLocated1.includes(a.name));
        if (third) responders.push(third);
      }
      for (const responder of responders) {
        if (!isCurrentRun()) return;
        const midScene = orbitScene(workingState);
        const freshPartner = midScene.actors.find((a) => a.name === responder.name);
        if (freshPartner) {
          const partnerProj = projectActorKnowledge(midScene, freshPartner.name, freshPartner.place);
          const sharedToPartner = partnerProj.known
            .filter((k) => k.from === primary.name)
            .slice(-3)
            .map((k) => ({
              factId: k.factId,
              text: k.action,
              credibility: `${Math.round(k.credibility * 100)}%`,
            }));

          const step2Prompt = buildEnsembleResponderPrompt(midScene, freshPartner, primary, mode, {
            where: mode === 'in_person' ? parsed1.where : freshPartner.place,
            ...(mode === 'in_person' && !parsed1.isSecret ? { observableAction: parsed1.action } : {}),
            ...(responder === partner && parsed1.utteranceToPartner ? { utterance: parsed1.utteranceToPartner } : {}),
            sharedStatements: sharedToPartner,
          });

          const estPrompt2 = estimateTokens(step2Prompt.system) + estimateTokens(step2Prompt.user);
          const curEff2 = resolveEffectiveOrbitConfig(workingState);
          const canAfford2 =
            (curEff2.dailyCallLimit <= 0 || curEff2.usage.calls < curEff2.dailyCallLimit) &&
            (curEff2.dailyTokenLimit <= 0 || curEff2.usage.tokens + estPrompt2 <= curEff2.dailyTokenLimit);

          if (canAfford2) {
            const raw2 = await callDirectorModel(step2Prompt.system, step2Prompt.user, undefined, {
              isolateStory: true,
              bypassPreset: true,
              disableToolTransport: true,
              channelChoiceId: eff.channel,
              signal: run.signal,
            });

            const secondTokens = estPrompt2 + estimateTokens(raw2);
            recordUsage(1, secondTokens);
            totalTokens += secondTokens;
            if (isCurrentRun()) {
              const parsed2 = parseSimulationResponse(raw2, {
                actorName: freshPartner.name,
                currentPlace: freshPartner.place,
                partnerName: primary.name,
                partnerPlace: parsed1.where,
                interactionMode: mode,
              });
              simulatedActors.push(freshPartner.name);

              const coLocated2 = midScene.actors
                .filter(
                  (a) =>
                    a.name !== freshPartner.name &&
                    isKnownLocation(parsed2.where) &&
                    sameExactLocation(a.place, parsed2.where),
                )
                .map((a) => a.name);

              const step2Applied = applySimulationStep(workingState, {
                batchId,
                floor,
                stamp: fingerprint,
                storyTime: midScene.time,
                actor: freshPartner,
                parsed: parsed2,
                interactionMode: mode,
                partner: primary,
                coLocatedOffscreenNames: coLocated2,
                allowedSpreadReceivers: allKnownHolders,
              }, midScene);
              workingState = step2Applied.state;
              totalBlockedSpreads += step2Applied.blockedSpreads.length;
            }
          }
        }
      }
    }

    if (!isCurrentRun()) return;

    if (!isManualTrigger) lastAutoRunAtMs = Date.now();

    const finalState = appendOrbitLog(
      {
        ...workingState,
        snapshots: [...(workingState.snapshots ?? []), preSnap].slice(-16),
        lastProcessedFloor: floor,
        lastProcessedHash: narrativeHash,
      },
      {
        floor,
        mode: simulatedActors.length > 1 ? 'ensemble' : isManualTrigger ? 'manual' : 'auto',
        actors: simulatedActors,
        channel: eff.channel,
        durationMs: Date.now() - startedAt,
        tokens: totalTokens,
        ...(totalBlockedSpreads > 0 ? { blockedSpreads: totalBlockedSpreads } : {}),
        status: 'ok',
        detail: `${simulatedActors.join(' · ')}：${parsed1.where} · ${parsed1.action}`,
      },
    );
    saveOrbit(finalState);
  } catch (err) {
    if (isCurrentRun() && (err as { name?: string })?.name !== 'AbortError') {
      const msg = err instanceof Error ? err.message : String(err);
      orbitError.value = msg;
      if (key === orbitKey() && hostCtx()?.chatMetadata?.[KEY]) {
        saveOrbit(
          appendOrbitLog(readOrbit(), {
            floor,
            mode: isManualTrigger ? 'manual' : 'auto',
            actors: [schedule.primary.name],
            channel: eff.channel || '未配置',
            durationMs: Date.now() - startedAt,
            tokens: totalTokens,
            status: 'error',
            detail: msg,
          }),
        );
      }
    }
  } finally {
    if (request?.run === run) {
      request = undefined;
      orbitBusy.value = false;
    }
  }
}

export function undoOrbit(): boolean {
  stopOrbit();
  const cur = readOrbit();
  const res = undoLastOrbitBatch(cur);
  if (!res.undone) return false;
  const logged = appendOrbitLog(res.state, {
    floor: Math.max(0, (hostCtx()?.chat?.length ?? 1) - 1),
    mode: 'undo',
    actors: [],
    channel: '本地快照',
    durationMs: 0,
    tokens: 0,
    status: 'ok',
    detail: '已撤回最近一轮推演并恢复人物与知情状态。',
  });
  saveOrbit(logged);
  return true;
}

export function toggleOrbitGlobalPause(paused?: boolean): void {
  const cur = readOrbit();
  const nextPaused = paused !== undefined ? paused : !cur.paused;
  if (nextPaused) stopOrbit();
  saveOrbit({ ...cur, paused: nextPaused });
}

export function toggleOrbitActorPause(actorName: string): void {
  const clean = actorName.trim();
  if (!clean) return;
  const cur = readOrbit();
  const pausedSet = new Set(cur.pausedNames ?? []);
  const manualActor = cur.actors.find((a) => a.name === clean);
  const currentlyPaused = pausedSet.has(clean) || Boolean(manualActor?.paused);
  if (currentlyPaused) pausedSet.delete(clean);
  else pausedSet.add(clean);
  saveOrbit({
    ...cur,
    pausedNames: [...pausedSet],
    actors: cur.actors.map((a) => (a.name === clean ? { ...a, paused: !currentlyPaused } : a)),
  });
}

export function setOrbitActorTier(actorName: string, tier: OrbitTier | null): void {
  const clean = actorName.trim();
  if (!clean) return;
  const cur = readOrbit();
  const prev = cur.actorProfiles?.[clean] ?? {};
  const nextCp = { ...prev };
  if (tier) {
    nextCp.tier = tier;
    nextCp.tierLocked = true;
  } else {
    delete nextCp.tier;
    nextCp.tierLocked = false;
  }
  saveOrbit({
    ...cur,
    actorProfiles: { ...(cur.actorProfiles ?? {}), [clean]: nextCp },
    actors: cur.actors.map((a) => (a.name === clean ? { ...a, tier: tier ?? a.tier, tierLocked: Boolean(tier) } : a)),
  });
}

export function updateOrbitActorOverrides(
  actorName: string,
  patch: { place?: string; goal?: string; nextPlan?: string; task?: OrbitTask | null },
): void {
  const clean = actorName.trim();
  if (!clean) return;
  const cur = readOrbit();
  const prev = cur.actorProfiles?.[clean] ?? {};
  const nextPlace = patch.place !== undefined ? patch.place.trim() || '地点未明' : prev.place;
  const nextGoal = patch.goal !== undefined ? patch.goal.trim() : prev.goal;
  const nextPlan = patch.nextPlan !== undefined ? patch.nextPlan.trim() : prev.nextPlan;
  saveOrbit({
    ...cur,
    actorProfiles: {
      ...(cur.actorProfiles ?? {}),
      [clean]: {
        ...prev,
        ...(patch.task !== undefined ? { task: patch.task ?? undefined } : {}),
        ...(nextPlace !== undefined ? { place: nextPlace } : {}),
        ...(nextGoal !== undefined ? { goal: nextGoal } : {}),
        ...(nextPlan !== undefined ? { nextPlan } : {}),
      },
    },
    actors: cur.actors.map((a) =>
      a.name === clean
        ? {
            ...a,
            ...(nextPlace !== undefined ? { place: nextPlace } : {}),
            ...(nextGoal !== undefined ? { goal: nextGoal } : {}),
            ...(nextPlan !== undefined ? { nextPlan } : {}),
          }
        : a,
    ),
  });
}

export function addOrbitManualActor(input: {
  name: string;
  place?: string;
  goal: string;
  tier?: OrbitTier;
}): void {
  const name = input.name.trim();
  const goal = input.goal.trim();
  if (!name || !goal) return;
  const place = input.place?.trim() || '地点未明';
  const cur = readOrbit();
  const exists = cur.actors.some((a) => a.name === name);
  const nextActors = exists
    ? cur.actors.map((a) => (a.name === name ? { ...a, place, goal, ...(input.tier ? { tier: input.tier, tierLocked: true } : {}) } : a))
    : [
        ...cur.actors,
        {
          name,
          place,
          goal,
          paused: false,
          tier: input.tier ?? 'normal',
          tierLocked: Boolean(input.tier),
          manual: true,
        },
      ];
  saveOrbit({ ...cur, actors: nextActors });
}

export function removeOrbitManualActor(actorName: string): void {
  const clean = actorName.trim();
  if (!clean) return;
  const cur = readOrbit();
  saveOrbit({
    ...cur,
    actors: cur.actors.filter((a) => a.name !== clean),
  });
}

export function updateOrbitEvent(
  factId: string,
  patch: Partial<Pick<OrbitFact, 'where' | 'summary' | 'isSecret' | 'visibleClue' | 'lifecycle' | 'surfacingChannel'>>,
): void {
  const cur = readOrbit();
  const facts = (cur.facts ?? []).map((f) => {
    if (f.id !== factId) return f;
    return {
      ...f,
      ...(patch.where !== undefined ? { where: patch.where.trim() || f.where } : {}),
      ...(patch.summary !== undefined ? { summary: patch.summary.trim() || f.summary } : {}),
      ...(patch.isSecret !== undefined ? { isSecret: patch.isSecret } : {}),
      ...(patch.visibleClue !== undefined ? { visibleClue: patch.visibleClue.trim() || undefined } : {}),
      ...(patch.lifecycle !== undefined ? { lifecycle: patch.lifecycle } : {}),
      ...(patch.surfacingChannel !== undefined ? { surfacingChannel: patch.surfacingChannel } : {}),
    };
  });
  const updated = facts.find((f) => f.id === factId);
  const moves = cur.moves.map((m) =>
    m.factId === factId && updated
      ? {
          ...m,
          where: updated.where,
          action: updated.summary,
          visible: !updated.isSecret && updated.lifecycle === 'occurred' && updated.surfacingChannel !== 'none',
        }
      : m,
  );
  saveOrbit({ ...cur, facts, moves });
}

/** 不占副 API 排班。推进和传播均挂在实际正文楼层，复用同一套撤回、分支与删楼机制。 */
export function runWorldClock(plan?: OrbitWorldPlan): void {
  const c = hostCtx();
  const floor = c.chat.length - 1;
  if (request || !orbitKey() || floor < 0 || (plan && !validWorldPlan(plan))) return;
  const state = readOrbit();
  const scene = orbitScene(state);
  const fingerprint = stamp(floor);
  const batchId = 'wc_' + floor + '_' + Date.now().toString(36);
  const entries = plan
    ? [{ root: batchId, plan, step: 0, news: false }]
    : worldDue(state, (root, unit) => unit === 'day'
      ? orbitElapsedDays(root.storyTime, scene.time)
      : storyRepliesSince(root.floor + 1));
  if (!entries.length) return;
  const next = recordWorld(state, scene.allRoster ?? scene.actors, {
    batchId, floor, stamp: fingerprint, storyTime: scene.time, origin: plan ? 'manual' : 'orbit',
  }, entries);
  const snapshot = captureOrbitSnapshot(state, batchId, floor, fingerprint);
  saveOrbit({ ...next, snapshots: [...state.snapshots ?? [], snapshot].slice(-16) });
}

export function deleteOrbitEvent(factId: string): void {
  const cur = readOrbit();
  const root = cur.facts?.find(f => f.id === factId)?.world?.root;
  const removed = new Set(cur.facts?.filter(f => root ? f.world?.root === root : f.id === factId).map(f => f.id));
  saveOrbit({
    ...cur,
    facts: (cur.facts ?? []).filter(f => !removed.has(f.id)),
    grants: (cur.grants ?? []).filter(g => !removed.has(g.factId)),
    moves: cur.moves.filter((m) => m.factId !== factId),
    lastSurfacedFactIds: (cur.lastSurfacedFactIds ?? []).filter(id => !removed.has(id)),
  });
}

export function resetCurrentChatOrbit(): void {
  stopOrbit();
  orbitError.value = '';
  orbitNotice.value = '';
  const c = hostCtx();
  const fresh = emptyOrbit(orbitKey());
  fresh.start = Array.isArray(c?.chat) ? c.chat.length : 0;
  saveOrbit(fresh);
}

export function replyCount(state: Orbit): number {
  const lastActFloor = Math.max(
    state.moves.at(-1)?.floor ?? -1,
    ...(state.facts ?? []).filter((f) => f.origin !== 'starmem' && !f.world).map((f) => f.floor),
  );
  return storyRepliesSince(Math.max(1, state.start, lastActFloor + 1));
}

function storyRepliesSince(start: number): number {
  const chatArr = Array.isArray(hostCtx()?.chat) ? hostCtx().chat : [];
  return chatArr
    .slice(start)
    .filter(
      (x: { is_user?: boolean; is_system?: boolean; mes?: string }) =>
        !x?.is_user && !x?.is_system && Boolean(x?.mes?.trim()) && !isNonStoryFloor(String(x?.mes ?? '')),
    ).length;
}

/**
 * 在酒馆主生成即将发出前（`stmThinkInterceptor`）动态筛选本轮可观察回流线索（0 次模型调用）。
 */
export async function interceptGenerationForOrbit(outgoingChat: unknown[], type: string): Promise<void> {
  const c = hostCtx();
  if (typeof c?.setExtensionPrompt !== 'function') return;
  if (type === 'quiet' || type === 'impersonate' || type === 'continue') {
    c.setExtensionPrompt(KEY, '', 1, 1, false, 0);
    return;
  }
  if (!orbitKey() || !c?.chatMetadata?.[KEY]) {
    c.setExtensionPrompt(KEY, '', 1, 1, false, 0);
    return;
  }
  const state = readOrbit();
  const cues = publish(state, outgoingChat);
  const ids = cues.map((cue) => cue.factId);
  const prevIds = state.lastSurfacedFactIds ?? [];
  if (JSON.stringify(ids) !== JSON.stringify(prevIds)) {
    c.chatMetadata[KEY] = {
      ...(c.chatMetadata[KEY] as Orbit),
      lastSurfacedFactIds: ids,
    };
    c.saveMetadataDebounced?.();
  }
}

export function installOrbit(): void {
  const { eventTypes: t, eventSource: es } = hostCtx();

  function sync(): void {
    stopOrbit();
    lastAutoRunAtMs = 0;
    orbitError.value = '';
    orbitNotice.value = '';

    const c = hostCtx();
    const hasSaved = Boolean(c?.chatMetadata && KEY in c.chatMetadata && c.chatMetadata[KEY]);
    if (!hasSaved) {
      publish(emptyOrbit(orbitKey()));
      orbitTick.value++;
      return;
    }

    const state = readOrbit();
    const chatLen = Array.isArray(c?.chat) ? c.chat.length : 0;
    const rb = rollbackOrbitToValidFloors(state, stamp, chatLen);
    if (rb.rolledBack) {
      const logged =
        rb.cutFloor >= 0 && rb.cutFloor < chatLen + 8
          ? appendOrbitLog(rb.state, {
              floor: Math.max(0, chatLen - 1),
              mode: 'rollback',
              actors: [],
              channel: '楼层同步',
              durationMs: 0,
              tokens: 0,
              status: 'ok',
              detail: `检测到第 ${rb.cutFloor} 楼起删改或重抽，已回滚后续离场状态与知情记录。`,
            })
          : rb.state;
      saveOrbit(logged);
    } else {
      publish(state);
      orbitTick.value++;
    }
  }

  for (const type of [t?.CHAT_CHANGED, t?.MESSAGE_DELETED, t?.MESSAGE_SWIPED, t?.MESSAGE_EDITED]) {
    if (type) es.on(type, sync);
  }

  if (t?.MESSAGE_RECEIVED) {
    es.on(t.MESSAGE_RECEIVED, (floor: number) => {
      const c = hostCtx();
      const chatLen = Array.isArray(c?.chat) ? c.chat.length : 0;
      if (floor !== chatLen - 1 || floor < 0) return;
      const m = c.chat[floor];
      if (!m || m.is_user || m.is_system || !m.mes?.trim() || isNonStoryFloor(String(m.mes))) return;

      if (request && request.floor !== floor) stopOrbit();
      let state = readOrbit();
      const hasSaved = Boolean(c?.chatMetadata?.[KEY]);

      // 先对上一轮已回流的线索进行正文回声确认（confirmed 后不再重复注入，也不污染星忆）
      if (hasSaved && (state.lastSurfacedFactIds?.length ?? 0) > 0) {
        const sceneNow = orbitScene(state);
        const reconciled = reconcileConfirmedEvents(state, {
          currentFloor: floor, stamp: stamp(floor),
          presentNames: sceneNow.presentNames ?? [],
          latestAiProse: String(m.mes),
        });
        if (reconciled !== state) {
          state = reconciled;
          saveOrbit(state);
        }
      }

      const eff = resolveEffectiveOrbitConfig(state);
      orbitTick.value++;
      if (!eff.enabled || !eff.interval) return;
      if (state.facts?.some(f => f.world?.plan)) {
        runWorldClock();
      }
      if (!eff.channel) return;

      // 同一楼层且纯叙事内容未变化时跳过，避免正则/主题重绘触发重复推演
      const narrativeHash = computeOrbitNarrativeHash(String(m.mes));
      if (
        (state.lastProcessedFloor === floor && state.lastProcessedHash === narrativeHash) ||
        state.moves.at(-1)?.floor === floor
      ) {
        return;
      }

      if (replyCount(state) >= eff.interval) {
        void advance();
      }
    });
  }

  if (orbitKey()) sync();
}
