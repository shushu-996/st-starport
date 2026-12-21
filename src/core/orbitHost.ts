// Pure entry for the pinned Astra package. No browser globals or model credentials.
import {
  appendOrbitLog, applySimulationStep, captureOrbitSnapshot, computeOrbitNarrativeHash,
  isKnownLocation, isNonStoryFloor, normalizeOrbitState, orbitElapsedDays, ORBIT_SOLO_SYSTEM_PROMPT,
  parseSimulationResponse, perspective, promoteReadyCandidates, reconcileConfirmedEvents,
  rollbackOrbitToValidFloors, sameExactLocation, selectOrbitSchedule, syncOrbitScene,
  type Orbit,
} from './orbit';
import { recordWorld, worldDue } from './orbitWorld';
import { buildStarMemFileName, computeStarMemVectorHash, normalizeStarMemArchive, type StarMemArchive } from './starmem';
import { makeChatNoteKey } from './chatNotes';
import { estimateTokens } from './text';

type Message = { mes: string; is_user?: boolean; is_system?: boolean; send_date?: string; swipe_id?: number; name?: string };
type Scope = { avatar: string; fileName: string; user: string; main: string };

export function archiveFor(scope: Scope) {
  const key = makeChatNoteKey({ avatar: scope.avatar, chatId: scope.fileName });
  return { key, file: buildStarMemFileName(key) };
}

export function planOrbitTurn(raw: Orbit, chat: Message[], memory: StarMemArchive | null, scope: Scope,
  interval: number, realtime: boolean, now: number) {
  const floor = chat.length - 1;
  const last = chat[floor];
  if (!last || last.is_user || last.is_system || !last.mes.trim() || isNonStoryFloor(last.mes)) return {};
  const stampAt = (n: number) => {
    const m = chat[n];
    return m ? computeStarMemVectorHash(JSON.stringify([m.send_date, m.swipe_id, m.mes])) : 0;
  };
  const key = JSON.stringify([null, scope.avatar, scope.fileName]);
  if (raw.chatKey && raw.chatKey !== key) throw new Error('分支已变化，请重开星轨');
  const checked = rollbackOrbitToValidFloors(normalizeOrbitState(raw, key), stampAt, chat.length);
  if (checked.rolledBack) throw new Error('原楼层已变更，请重开聊天核对');
  let state = checked.state;
  if (state.paused) return {};
  const stamp = stampAt(floor);
  const batchId = 'host_' + floor + '_' + now.toString(36);
  const archive = state.followMemory && memory ? normalizeStarMemArchive(memory) : null;
  if (archive && (archive.chatKey !== archiveFor(scope).key || archive.lastRecordedFloor > floor))
    throw new Error('星忆档案与当前聊天不一致');
  // Use the same scene and clock, but never derive actor goals from unattributed dialogue or plot threads.
  if (archive) archive.threads = [];
  const chatFloors = chat.slice(-16).map((m, i, all) => ({
    floor: chat.length - all.length + i, isUser: !!m.is_user, isSystem: !!m.is_system, name: m.name, mes: m.mes,
  }));
  const sceneFor = (value: Orbit) => syncOrbitScene(value, archive, scope.user, scope.main, {
    userName: scope.user, mainCharName: scope.main, chatFloors,
  });
  const initial = sceneFor(state);
  const replies = (start: number) => chat.slice(start).filter(m =>
    !m.is_user && !m.is_system && m.mes.trim() && !isNonStoryFloor(m.mes)).length;
  const snapshot = captureOrbitSnapshot(state, batchId, floor, stamp);
  if (!realtime && state.lastSurfacedFactIds?.length) {
    state = reconcileConfirmedEvents(state, { currentFloor: floor, stamp, presentNames: initial.presentNames ?? [], latestAiProse: last.mes });
  }
  const entries = worldDue(state, (root, unit) => unit === 'day'
    ? orbitElapsedDays(root.storyTime, initial.time) : replies(root.floor + 1));
  const batch = { batchId, floor, stamp, storyTime: initial.time };
  if (entries.length) state = recordWorld(state, initial.allRoster!, { ...batch, origin: 'orbit' }, entries);
  const snapshots = [...state.snapshots ?? [], snapshot].slice(-16);
  const clock = entries.length ? { ...state, snapshots } : state !== checked.state ? state : undefined;
  const lastAct = Math.max(state.moves.at(-1)?.floor ?? -1,
    ...(state.facts ?? []).filter(f => !f.world && f.origin !== 'starmem').map(f => f.floor));
  if (!realtime && replies(Math.max(1, state.start, lastAct + 1)) < interval) return { clock };

  const scene = sceneFor(promoteReadyCandidates(state, floor));
  // Only confirmed profiles participate when no browser plugins are available.
  const knownRoster = scene.allRoster!.filter(a => a.manual || archive?.characters[a.name]);
  scene.allRoster = knownRoster;
  scene.actors = knownRoster.filter(a => !a.present);
  const actor = selectOrbitSchedule(scene, { currentFloor: floor, interval, ensembleEnabled: false })?.primary;
  if (!actor) return { clock };
  const system = ORBIT_SOLO_SYSTEM_PROMPT + (realtime
    ? '\n这是离线时的一次短行动。只推进当下可做的一步，不改变主线日期，不代替玩家做决定。' : '');
  const user = JSON.stringify(perspective(scene, actor));
  const tokens = estimateTokens(system) + estimateTokens(user);
  const finish = (answer: string, durationMs: number, total: number) => {
    const parsed = parseSimulationResponse(answer, { actorName: actor.name, currentPlace: actor.place });
    const others = scene.actors.filter(a => a.name !== actor.name && isKnownLocation(parsed.where) &&
      sameExactLocation(a.place, parsed.where)).map(a => a.name);
    const applied = applySimulationStep(state, {
      ...batch, actor, parsed, interactionMode: 'solo', coLocatedOffscreenNames: others,
      allowedSpreadReceivers: new Set(scene.allRoster!.map(a => a.name)),
    }, scene);
    return appendOrbitLog({
      ...applied.state, snapshots, lastProcessedFloor: floor, lastProcessedHash: computeOrbitNarrativeHash(last.mes),
    }, {
      floor, actors: [actor.name], mode: 'auto', channel: realtime ? '离线世界运转' : '剧情托管',
      status: 'ok', durationMs, tokens: total, blockedSpreads: applied.blockedSpreads.length,
      detail: (realtime ? '离线 · ' : '托管 · ') + actor.name + ' · ' + parsed.where + ' · ' + parsed.action,
    });
  };
  return { clock, request: { system, user, tokens, finish } };
}
export { estimateTokens };
