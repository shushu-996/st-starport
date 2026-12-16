import { worldRegion } from './orbitSurfacing';
import { recordWorld, validWorldPlan, worldClocks } from './orbitWorld';
import type { OrbitWorldPlan } from './orbitTypes';
import {
  computeStarMemVectorHash,
  parseSjcTimeMarkers,
  type StarMemTimelineEvent,
  cleanCharacterName,
  convertLegacyMemorySourcesToStarMem,
  createEmptyStarMemArchive,
  normalizeStarMemArchive,
  resolveCanonicalCharacterName,
  type LegacyMemoryRawSources,
  type StarMemArchive,
  type StarMemCharacterRecord,
} from './starmem';
import {
  emptyOrbit,
  normalizeOrbitGlobalConfig,
  ORBIT_ACTIVITY_LABELS,
  ORBIT_LIFECYCLE_LABELS,
  ORBIT_NATURE_LABELS,
  ORBIT_OUTCOME_LABELS,
  ORBIT_POSTURE_LABELS,
  ORBIT_SOURCE_LABELS,
  ORBIT_SURFACING_LABELS,
  ORBIT_TIER_LABELS,
  todayDateKey,
  type Actor,
  type Move,
  type Orbit,
  type OrbitActivityKind,
  type OrbitActorCheckpoint,
  type OrbitChatFloorInput,
  type OrbitDailyUsage,
  type OrbitEpistemicNature,
  type OrbitFact,
  type OrbitFallbackInput,
  type OrbitGlobalConfig,
  type OrbitGrant,
  type OrbitInteractionMode,
  type OrbitLifecycle,
  type OrbitLoreEntryInput,
  type OrbitOutcome,
  type OrbitPosture,
  type OrbitRelation,
  type OrbitRunLog,
  type OrbitSnapshot,
  type OrbitSourceType,
  type OrbitSurfacingChannel,
  type OrbitSurfacingCue,
  type OrbitTier,
} from './orbitTypes';
import {
  analyzeForegroundScene,
  computeOrbitNarrativeHash,
  formatOrbitSurfacingPrompt,
  isKnownLocation,
  isNonStoryFloor,
  legacyScenePromptFromMoves,
  promoteReadyCandidates,
  reconcileConfirmedEvents,
  sameExactLocation,
  sameLocationOrRegion,
  scrubSecretClue,
  selectOrbitSurfacingCues,
  stripOrbitNonStoryMarkup,
  type ForegroundSceneContext,
} from './orbitSurfacing';

export {
  analyzeForegroundScene,
  computeOrbitNarrativeHash,
  emptyOrbit,
  formatOrbitSurfacingPrompt,
  isKnownLocation,
  isNonStoryFloor,
  normalizeOrbitGlobalConfig,
  ORBIT_ACTIVITY_LABELS,
  ORBIT_LIFECYCLE_LABELS,
  ORBIT_NATURE_LABELS,
  ORBIT_OUTCOME_LABELS,
  ORBIT_POSTURE_LABELS,
  ORBIT_SOURCE_LABELS,
  ORBIT_SURFACING_LABELS,
  ORBIT_TIER_LABELS,
  promoteReadyCandidates,
  reconcileConfirmedEvents,
  sameExactLocation,
  sameLocationOrRegion,
  scrubSecretClue,
  selectOrbitSurfacingCues,
  stripOrbitNonStoryMarkup,
  todayDateKey,
  type Actor,
  type ForegroundSceneContext,
  type Move,
  type Orbit,
  type OrbitActivityKind,
  type OrbitActorCheckpoint,
  type OrbitChatFloorInput,
  type OrbitDailyUsage,
  type OrbitEpistemicNature,
  type OrbitFact,
  type OrbitFallbackInput,
  type OrbitGlobalConfig,
  type OrbitGrant,
  type OrbitInteractionMode,
  type OrbitLifecycle,
  type OrbitLoreEntryInput,
  type OrbitOutcome,
  type OrbitPosture,
  type OrbitRelation,
  type OrbitRunLog,
  type OrbitSnapshot,
  type OrbitSourceType,
  type OrbitSurfacingChannel,
  type OrbitSurfacingCue,
  type OrbitTier,
};

const VALID_ACTIVITIES = new Set<OrbitActivityKind>([
  'work',
  'investigate',
  'travel',
  'wait',
  'plan',
  'social',
  'personal',
]);

const VALID_OUTCOMES = new Set<OrbitOutcome>([
  'progress',
  'completed',
  'delayed',
  'interrupted',
  'failed',
  'changed',
]);

const VALID_CHANNELS = new Set<OrbitSurfacingChannel>([
  'none',
  'encounter',
  'reunion',
  'rumor',
  'letter',
  'environment',
]);

const META_OR_NON_PERSON_RE =
  /^(?:系统|旁白|叙述|规则|设定|世界观|背景|状态栏|输出格式|变量|指令|提示词|章节|目录|地图|地点|势力|组织|物品|道具|时间线|备注|附录|人物|角色|配角|NPC|OOC|System|Narrator|User|玩家|你|自己|众人|大家|他们|她们|有人|男人|女人|少年|少女|先生|小姐|老板|路人)$/i;

const HUMAN_ACTION_CLAUSE_RE =
  /(?:低声道|冷笑道|笑道|说道|皱眉道|轻声道|沉声道|开口道|叹道|问道|答道|喝道|斥道|喃喃道|起身告辞|告辞离开|转身离去|摔门而去|走出了|离开了)/;

const DEPARTURE_HINT_RE =
  /(?:转身离去|告辞离开|摔门而去|离开了|走出了|背影消失|先行一步|匆匆离去|不在场|远赴)/;

// 同一个人可能先以别称离开，再以本名出现，只看最后一次叙述。
function departedInNarration(text: string, names: string[]): boolean {
  const pos = Math.max(...names.map(name => text.lastIndexOf(name)));
  return pos >= 0 && DEPARTURE_HINT_RE.test(text.slice(pos).split(/[，。！？；\n]/, 1)[0]!);
}

const BEHIND_SCENES_HINT_RE = /(?:王|侯|帝|皇|阁主|掌门|宗主|家主|总裁|董事|统领|将军|尚书|长老|首领|老板)/;
const CONSTRAINED_HINT_RE = /(?:囚|俘|禁足|重伤|卧病|奴|仆|侍女|人质|软禁)/;

const MAX_SPREAD_HOPS = 3;
const MAX_SNAPSHOTS = 16;
const MAX_LOGS = 40;

export function inferActorPosture(identity?: string): OrbitPosture {
  const s = String(identity ?? '');
  if (CONSTRAINED_HINT_RE.test(s)) return 'constrained';
  if (BEHIND_SCENES_HINT_RE.test(s)) return 'behind_scenes';
  return 'active';
}

export function classifyActorTier(opts: {
  isMainChar?: boolean;
  memoryCount?: number;
  relationCount?: number;
  activeThreads?: number;
  mentionCount?: number;
  hasUnresolvedMind?: boolean;
  lockedTier?: OrbitTier;
}): OrbitTier {
  if (opts.lockedTier) return opts.lockedTier;
  if (opts.isMainChar) return 'core';
  const mem = opts.memoryCount ?? 0;
  const rel = opts.relationCount ?? 0;
  const th = opts.activeThreads ?? 0;
  const men = opts.mentionCount ?? 0;
  if (mem >= 4 || (mem >= 2 && th >= 1) || rel >= 3 || men >= 5 || th >= 2) return 'core';
  if (mem >= 2 || rel >= 1 || th >= 1 || men >= 2) return 'normal';
  return 'minor';
}

/**
 * 归一化并兼容迁移旧版 `3.10.11-test.4` 存档结构（将旧 `moves` 无损补齐为 `facts` 与 `grants`）。
 */
export function normalizeOrbitState(raw?: Partial<Orbit> | null, chatKey = ''): Orbit {
  const base = emptyOrbit(chatKey || raw?.chatKey || '');
  if (!raw || typeof raw !== 'object') return base;

  const moves: Move[] = Array.isArray(raw.moves)
    ? raw.moves.map((m) => ({
        time: String(m?.time ?? ''),
        floor: Number(m?.floor ?? 0),
        stamp: Number(m?.stamp ?? 0),
        who: String(m?.who ?? '').trim(),
        where: String(m?.where ?? '地点未明').trim(),
        action: String(m?.action ?? '').trim(),
        witnesses: Array.isArray(m?.witnesses) ? m.witnesses.map((w) => String(w).trim()).filter(Boolean) : [],
        visible: Boolean(m?.visible),
        ...(m?.factId ? { factId: String(m.factId) } : {}),
      })).filter((m) => m.who && m.action)
    : [];

  const facts: OrbitFact[] = Array.isArray(raw.facts) ? raw.facts.map((f) => ({ ...f, actors: [...(f.actors ?? [])] })) : [];
  const grants: OrbitGrant[] = Array.isArray(raw.grants) ? raw.grants.map((g) => ({ ...g, path: [...(g.path ?? [g.holder])] })) : [];

  const knownFactIds = new Set(facts.map((f) => f.id));
  for (let i = 0; i < moves.length; i++) {
    const m = moves[i]!;
    const fid = m.factId || `legacy_${m.floor}_${i}`;
    m.factId = fid;
    if (knownFactIds.has(fid)) continue;
    knownFactIds.add(fid);
    const batchId = `legacy_b_${m.floor}_${i}`;
    facts.push({
      id: fid,
      batchId,
      floor: m.floor,
      stamp: m.stamp,
      storyTime: m.time,
      actors: [m.who],
      where: m.where,
      activity: 'personal',
      outcome: 'progress',
      interactionMode: 'solo',
      summary: m.action,
      isSecret: !m.visible && m.witnesses.length === 0,
      lifecycle: 'occurred',
      surfacingChannel: m.visible ? 'environment' : 'none',
      origin: 'orbit',
    });
    grants.push({
      id: `${fid}_actor`,
      batchId,
      factId: fid,
      holder: m.who,
      nature: !m.visible && m.witnesses.length === 0 ? 'secret' : 'fact',
      sourceType: 'ACTOR',
      path: [m.who],
      hops: 0,
      credibility: 1,
      floor: m.floor,
      stamp: m.stamp,
      storyTime: m.time,
    });
    for (const w of m.witnesses) {
      if (!w || w === m.who) continue;
      grants.push({
        id: `${fid}_wit_${w}`,
        batchId,
        factId: fid,
        holder: w,
        nature: 'fact',
        sourceType: 'WITNESS',
        sourceActor: m.who,
        path: [m.who, w],
        hops: 0,
        credibility: 0.92,
        floor: m.floor,
        stamp: m.stamp,
        storyTime: m.time,
      });
    }
  }

  const actorProfiles = { ...raw.actorProfiles };
  for (const [name, profile] of Object.entries(actorProfiles)) {
    const task = profile.task;
    if (!task) continue;
    const missing = task.results.findIndex(id => !knownFactIds.has(id));
    if (missing >= 0 || (task.blockedBy && !knownFactIds.has(task.blockedBy))) {
      actorProfiles[name] = { ...profile, task: {
        ...task, results: missing >= 0 ? task.results.slice(0, missing) : task.results, blockedBy: undefined,
      } };
    }
  }

  return {
    chatKey: chatKey || (typeof raw.chatKey === 'string' ? raw.chatKey : ''),
    followMemory: raw.followMemory !== false,
    paused: Boolean(raw.paused),
    pausedNames: Array.isArray(raw.pausedNames) ? [...new Set(raw.pausedNames.map((n) => String(n).trim()).filter(Boolean))] : [],
    actors: Array.isArray(raw.actors)
      ? raw.actors.map((a) => ({
          ...a,
          name: String(a.name ?? '').trim(),
          goal: String(a.goal ?? '').trim(),
          place: String(a.place ?? '地点未明').trim() || '地点未明',
          paused: Boolean(a.paused),
        })).filter((a) => a.name)
      : [],
    actorProfiles,
    moves,
    facts,
    grants,
    relations: Array.isArray(raw.relations) ? raw.relations.map((r) => ({ ...r })) : [],
    snapshots: Array.isArray(raw.snapshots) ? raw.snapshots.slice(-MAX_SNAPSHOTS) : [],
    logs: Array.isArray(raw.logs) ? raw.logs.slice(-MAX_LOGS) : [],
    ...(typeof raw.lastProcessedFloor === 'number' ? { lastProcessedFloor: raw.lastProcessedFloor } : {}),
    ...(typeof raw.lastProcessedHash === 'number' ? { lastProcessedHash: raw.lastProcessedHash } : {}),
    lastSurfacedFactIds: Array.isArray(raw.lastSurfacedFactIds) ? [...raw.lastSurfacedFactIds] : [],
    channel: typeof raw.channel === 'string' ? raw.channel.trim() : '',
    interval: Number.isFinite(Number(raw.interval)) ? Math.max(0, Math.floor(Number(raw.interval))) : 0,
    start: Number.isFinite(Number(raw.start)) ? Math.max(0, Math.floor(Number(raw.start))) : 0,
    time: typeof raw.time === 'string' ? raw.time.trim() : '',
  };
}

function isExcludedPlayerOrMetaName(name: string, excludedSet: Set<string>): boolean {
  const clean = name.trim();
  if (!clean || clean.length < 1 || clean.length > 18) return true;
  if (excludedSet.has(clean) || excludedSet.has(clean.toLowerCase())) return true;
  return META_OR_NON_PERSON_RE.test(clean);
}

function stripQuotedSpeech(prose: string): string {
  return prose
    .replace(/“[^”]{0,240}”/g, ' ')
    .replace(/「[^」]{0,240}」/g, ' ')
    .replace(/『[^』]{0,240}』/g, ' ')
    .replace(/"[^"]{0,240}"/g, ' ');
}

function escapeRegExpLiteral(s: string): string {
  return s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function asPlainObj(v: unknown): Record<string, unknown> | null {
  return v && typeof v === 'object' && !Array.isArray(v) ? (v as Record<string, unknown>) : null;
}

function ensureOrbitMergedChar(
  archive: StarMemArchive,
  rawName: string,
  floor: number,
): StarMemCharacterRecord | null {
  const clean = cleanCharacterName(rawName);
  if (!clean) return null;
  const canonical = resolveCanonicalCharacterName(archive, clean);
  if (!archive.characters[canonical]) {
    archive.characters[canonical] = {
      name: canonical,
      aliases: [],
      identity: '',
      currentMood: '',
      attitudeToUser: '',
      unresolvedMind: '',
      recentAnswered: [],
      relations: {},
      memories: [],
      updatedFloor: floor,
    };
  } else if (floor > archive.characters[canonical]!.updatedFloor) {
    archive.characters[canonical]!.updatedFloor = floor;
  }
  return archive.characters[canonical]!;
}

/**
 * 统一只读聚合「星忆（含古法 <summary>）」与主流总结/数据库插件（小白X、柏宝书、龙血数据库）的人物与场景档案。
 * 铁律：纯内存派生视图，0 模型调用，绝不反写或污染星忆及原第三方插件存档。
 */
export function buildOrbitUnifiedMemoryArchive(
  baseArchive: StarMemArchive | null | undefined,
  legacySources?: LegacyMemoryRawSources | null,
  chatKey = '',
  cardName = '',
): StarMemArchive | null {
  const effectiveKey = chatKey || baseArchive?.chatKey || 'orbit_unified_view';
  const effectiveCard = cardName || baseArchive?.cardName || '';
  const merged = baseArchive
    ? normalizeStarMemArchive(baseArchive, effectiveKey, effectiveCard)
    : createEmptyStarMemArchive(effectiveKey, effectiveCard);

  if (legacySources) {
    convertLegacyMemorySourcesToStarMem(legacySources, merged);
    const userClean = cleanCharacterName(legacySources.userName || '');

    // 1) 小白X 增强：完整人物分组、角色别名映射（characterAliases）、事件参与者（participants）与实时空间原子（stateAtoms）
    const lwbRoot = asPlainObj(legacySources.littleWhiteBox);
    const lwbSummary = asPlainObj(lwbRoot?.storySummary) ?? (lwbRoot?.json ? lwbRoot : null);
    const lwbJson = asPlainObj(lwbSummary?.json) ?? lwbSummary;
    const lwbFloor = Math.max(
      0,
      Number(lwbSummary?.lastSummarizedMesId ?? lwbSummary?.endMesId ?? lwbSummary?.summarizedUpTo ?? 0) || 0,
    );

    if (lwbJson) {
      const charsNode = lwbJson.characters;
      const charBuckets: unknown[] = Array.isArray(charsNode)
        ? charsNode
        : asPlainObj(charsNode)
        ? Object.values(charsNode as Record<string, unknown>).flatMap((v) => (Array.isArray(v) ? v : []))
        : [];
      for (const rawCh of charBuckets) {
        const ch = asPlainObj(rawCh);
        const name = cleanCharacterName(String(ch?.name ?? ''));
        if (!name) continue;
        const addedAt = Math.max(lwbFloor, Number(ch?._addedAt ?? 0) || 0);
        const rec = ensureOrbitMergedChar(merged, name, addedAt);
        if (!rec) continue;
        const role = String(ch?.role ?? ch?.identity ?? ch?.description ?? '').trim();
        if (role && !rec.identity) rec.identity = role;
      }

      if (Array.isArray(lwbJson.characterAliases)) {
        for (const rawAl of lwbJson.characterAliases) {
          const al = asPlainObj(rawAl);
          const fromAlias = cleanCharacterName(String(al?.from ?? al?.alias ?? ''));
          const toTarget = cleanCharacterName(String(al?.to ?? al?.target ?? al?.name ?? ''));
          if (!fromAlias || !toTarget || fromAlias === toTarget) continue;
          const addedAt = Math.max(lwbFloor, Number(al?._addedAt ?? 0) || 0);
          const targetRec = ensureOrbitMergedChar(merged, toTarget, addedAt);
          if (!targetRec) continue;
          const nextAliases = new Set(targetRec.aliases ?? []);
          nextAliases.add(fromAlias);
          const dupRec = merged.characters[fromAlias];
          if (dupRec && fromAlias !== targetRec.name) {
            if (!targetRec.identity && dupRec.identity) targetRec.identity = dupRec.identity;
            for (const [rk, rv] of Object.entries(dupRec.relations ?? {})) {
              if (!targetRec.relations[rk]) targetRec.relations[rk] = rv;
            }
            for (const m of dupRec.memories ?? []) {
              if (!targetRec.memories.some((em) => em.summary === m.summary)) targetRec.memories.push(m);
            }
            delete merged.characters[fromAlias];
          }
          targetRec.aliases = [...nextAliases];
        }
      }

      if (Array.isArray(lwbJson.events)) {
        for (const rawEv of lwbJson.events) {
          const ev = asPlainObj(rawEv);
          if (!ev || !Array.isArray(ev.participants)) continue;
          const title = String(ev.title ?? '').trim();
          const summary = String(ev.summary ?? '').replace(/\s*[（(]#\d+(?:\s*[-~]\s*#?\d+)?[)）]\s*$/, '').trim();
          const fl = Math.max(1, Number(ev._addedAt ?? lwbFloor) || 1);
          for (const rawP of ev.participants) {
            const pName = cleanCharacterName(String(rawP ?? ''));
            if (!pName || pName === userClean) continue;
            const rec = ensureOrbitMergedChar(merged, pName, fl);
            if (!rec) continue;
            const memSum = title || summary.slice(0, 32);
            if (memSum && !rec.memories.some((m) => m.summary === memSum)) {
              rec.memories.push({
                id: `lwb_ev_${fl}_${rec.memories.length}`,
                floor: fl,
                summary: memSum,
                detail: summary,
              });
            }
          }
        }
      }
    }

    if (Array.isArray(lwbRoot?.stateAtoms)) {
      let latestAtomFloor = -1;
      let latestAtomWhere = '';
      for (const rawAtom of lwbRoot!.stateAtoms) {
        const atom = asPlainObj(rawAtom);
        if (!atom) continue;
        const fl = Math.max(0, Number(atom.floor ?? 0) || 0);
        const where = String(atom.where ?? '').trim();
        const edges = Array.isArray(atom.edges) ? atom.edges : [];
        const atomParticipants = new Set<string>();
        for (const rawEdge of edges) {
          const edge = asPlainObj(rawEdge);
          const s = cleanCharacterName(String(edge?.s ?? ''));
          const t = cleanCharacterName(String(edge?.t ?? ''));
          const r = String(edge?.r ?? '').trim();
          if (s) atomParticipants.add(resolveCanonicalCharacterName(merged, s));
          if (t) atomParticipants.add(resolveCanonicalCharacterName(merged, t));
          if (s && s !== userClean && merged.characters[resolveCanonicalCharacterName(merged, s)] && t && r) {
            const sRec = merged.characters[resolveCanonicalCharacterName(merged, s)]!;
            const tCanon = resolveCanonicalCharacterName(merged, t);
            if (tCanon !== sRec.name && !sRec.relations[tCanon]) {
              sRec.relations[tCanon] = r.slice(0, 60);
            }
          }
        }
        if (where && atomParticipants.size > 0) {
          merged.timeline.push({
            id: `tl_lwb_atom_${fl}_${merged.timeline.length}`,
            floor: fl,
            time: '',
            location: where,
            present: [...atomParticipants],
            summary: String(atom.semantic ?? '').trim().slice(0, 120),
            cause: '',
            effect: '',
          });
        }
        if (where && fl >= latestAtomFloor) {
          latestAtomFloor = fl;
          latestAtomWhere = where;
        }
      }
      if (latestAtomWhere && !merged.stage.location) {
        merged.stage.location = latestAtomWhere;
      }
    }

    // 2) 柏宝书增强：未打开弹窗时直接读取持久化 chat_metadata.baibai_book.npcs / state 及逐楼 bbs_leaf.npcs
    const bbsMeta = asPlainObj(legacySources.baiBaiMeta);
    if (bbsMeta) {
      const metaState = asPlainObj(bbsMeta.state);
      if (metaState) {
        const loc = String(metaState.location ?? metaState.place ?? '').trim();
        const tm = String(metaState.time ?? metaState.currentTime ?? '').trim();
        if (loc && !merged.stage.location) merged.stage.location = loc;
        if (tm && !merged.stage.time && !merged.stage.date) merged.stage.time = tm;
      }
      if (Array.isArray(bbsMeta.npcs)) {
        for (const rawNpc of bbsMeta.npcs) {
          const npc = asPlainObj(rawNpc);
          const name = cleanCharacterName(String(npc?.name ?? ''));
          if (!name || name === userClean) continue;
          const rec = ensureOrbitMergedChar(merged, name, merged.lastRecordedFloor || 1);
          if (!rec) continue;
          const idText = String(npc?.identity ?? npc?.role ?? npc?.desc ?? '').trim();
          const attText = String(npc?.attitude ?? npc?.relation ?? npc?.impression ?? '').trim();
          const locText = String(npc?.location ?? npc?.place ?? '').trim();
          if (idText && !rec.identity) rec.identity = idText;
          if (attText && !rec.attitudeToUser) rec.attitudeToUser = attText;
          if (locText) {
            merged.timeline.push({
              id: `tl_bbs_npc_${rec.name}`,
              floor: merged.lastRecordedFloor || 1,
              time: '',
              location: locText,
              present: [rec.name],
              summary: idText || `${rec.name}所在位置`,
              cause: '',
              effect: '',
            });
          }
        }
      }
    }

    // 3) 龙血数据库增强：读取角色/人物表中的所在地与当前状态/目标列
    const chatList = Array.isArray(legacySources.chatMessages) ? legacySources.chatMessages : [];
    let acuRoot = asPlainObj(legacySources.acuExportedTables);
    let acuFloor = 0;
    for (let i = chatList.length - 1; i >= 0; i--) {
      const msg = asPlainObj(chatList[i]);
      if (!msg) continue;
      const indep = asPlainObj(msg.TavernDB_ACU_IndependentData) ?? asPlainObj(msg.TavernDB_ACU_Data);
      const iso = asPlainObj(msg.TavernDB_ACU_IsolatedData);
      const cand =
        indep ??
        (iso ? (asPlainObj(Object.values(iso).map(asPlainObj).find(Boolean)?.independentData) ?? Object.values(iso).map(asPlainObj).find(Boolean) ?? null) : null);
      if (cand && Object.keys(cand).some((k) => k.startsWith('sheet_') || asPlainObj(cand[k])?.content)) {
        acuFloor = i;
        if (!acuRoot) acuRoot = cand;
        break;
      }
    }
    if (acuRoot) {
      for (const rawSheet of Object.values(acuRoot)) {
        const sheet = asPlainObj(rawSheet);
        const sheetName = String(sheet?.name ?? '').trim();
        const rows = Array.isArray(sheet?.content) ? sheet!.content : [];
        if (!sheetName || rows.length < 2 || !Array.isArray(rows[0]) || !/重要角色|人物|角色|NPC|伙伴|群像/i.test(sheetName)) {
          continue;
        }
        const headers = (rows[0] as unknown[]).map((h) => String(h ?? '').trim());
        const colIdx = (re: RegExp) => headers.findIndex((h) => re.test(h));
        const iName = colIdx(/姓名|名字|角色名|名称/);
        const iId = colIdx(/身份|职业|简介|设定/);
        const iLoc = colIdx(/地点|位置|所在|去向/);
        const iMind = colIdx(/目标|动向|计划|近况|状态/);
        for (let rIdx = 1; rIdx < rows.length; rIdx++) {
          const r = rows[rIdx];
          if (!Array.isArray(r)) continue;
          const name = cleanCharacterName(String(r[iName >= 0 ? iName : 1] ?? ''));
          if (!name || name === userClean) continue;
          const rec = ensureOrbitMergedChar(merged, name, acuFloor || 1);
          if (!rec) continue;
          if (iId >= 0 && !rec.identity) rec.identity = String(r[iId] ?? '').trim();
          if (iMind >= 0 && !rec.unresolvedMind) rec.unresolvedMind = String(r[iMind] ?? '').trim();
          const locVal = iLoc >= 0 ? String(r[iLoc] ?? '').trim() : '';
          if (locVal) {
            merged.timeline.push({
              id: `tl_acu_loc_${rIdx}_${rec.name}`,
              floor: acuFloor || 1,
              time: '',
              location: locVal,
              present: [rec.name],
              summary: rec.unresolvedMind || rec.identity || '',
              cause: '',
              effect: '',
            });
          }
        }
      }
    }
    merged.timeline.sort((a, b) => a.floor - b.floor);
  }

  const hasAny =
    Boolean(baseArchive) ||
    Object.keys(merged.characters).length > 0 ||
    merged.timeline.length > 0 ||
    merged.threads.length > 0 ||
    Boolean(merged.stage.location || merged.stage.date || merged.stage.time);
  return hasAny ? merged : null;
}

/**
 * 仅对「已被星忆 / 总结插件 / 对话主语确认为真实角色」的名字做被动字典查表补齐一行简介。
 * 绝不主动遍历世界书词条去猜测或唤醒任何新 NPC。
 */
function lookupPassiveLoreBio(
  confirmedName: string,
  aliases: readonly string[],
  loreEntries?: readonly OrbitLoreEntryInput[],
): string {
  if (!loreEntries?.length || !confirmedName) return '';
  const targets = [confirmedName, ...aliases].filter(Boolean);

  for (const entry of loreEntries) {
    const body = String(entry.content ?? '').trim();
    if (!body) continue;
    const cleanKeys = (entry.keys ?? []).map((k) => String(k ?? '').replace(/[（(][^）)]*[）)]/g, '').trim());
    const cleanComment = String(entry.comment ?? '')
      .replace(/^\s*(?:【[^】]*】|\[[^\]]*\])\s*/g, '')
      .replace(/^\s*(?:NPC|人物|角色|配角)\s*[:：\-—]\s*/i, '')
      .replace(/[（(][^）)]*[）)]/g, '')
      .trim();

    const keyMatched = targets.some((t) => cleanKeys.includes(t) || cleanComment === t);
    if (!keyMatched) continue;

    // 若该词条是多人编号合集，只截取属于 confirmedName 本人的那一段描述
    const subRe = new RegExp(
      `(?:^|[\\n\\s])\\d+\\s*[.、．]\\s*[^：:\\n]{0,16}${escapeRegExpLiteral(confirmedName)}[^：:\\n]{0,24}[:：]\\s*([^\\n]+)`,
    );
    const subMatch = body.match(subRe);
    if (subMatch?.[1]) {
      return subMatch[1].replace(/\s+/g, ' ').trim().slice(0, 96);
    }

    const inlineRe = new RegExp(
      `(${escapeRegExpLiteral(confirmedName)}(?:[（(][^）)]{1,28}[）)])?\\s*(?:是|为|系)[^；。\\n]{4,90})`,
    );
    const inlineMatch = body.match(inlineRe);
    if (inlineMatch?.[1]) {
      return inlineMatch[1].replace(/\s+/g, ' ').trim().slice(0, 96);
    }

    if (cleanKeys[0] === confirmedName || cleanComment === confirmedName) {
      return body.replace(/\s+/g, ' ').trim().slice(0, 96);
    }
  }
  return '';
}

interface FallbackExtractedCharacter {
  name: string;
  aliases: string[];
  identity: string;
  goal: string;
  place: string;
  present: boolean;
  mentionCount: number;
  lastSeenFloor: number;
}

/**
 * 零模型调用回退提取：当星忆尚未建档（或新楼层刚出现离场/登场变化）时，
 * 从角色卡/世界书人物词条与最近聊天正文中识别已实际登场的人物及其在场/离场状态。
 * 铁律：绝不唤醒从未在正文中出现过的世界书词条。
 */
export function extractFallbackCharactersFromWorldAndChat(
  fallback: OrbitFallbackInput,
  excludedSet: Set<string>,
): {
  stageLocation: string;
  storyTime: string;
  presentNames: string[];
  characters: FallbackExtractedCharacter[];
  coRelations: OrbitRelation[];
} {
  const floors = (fallback.chatFloors ?? [])
    .filter((f) => !f.isSystem && f.mes?.trim())
    .slice(-16)
    .map((f) => ({ ...f, clean: stripOrbitNonStoryMarkup(f.mes) }))
    .filter((f) => f.clean.length > 0);

  if (!floors.length) {
    return { stageLocation: '', storyTime: '', presentNames: [], characters: [], coRelations: [] };
  }

  const allProse = floors.map((f) => f.clean).join('\n');
  const latestFloors = floors.slice(-2);
  const latestNarrativeNoQuotes = latestFloors.map((f) => stripQuotedSpeech(f.clean)).join('\n');

  // 轻量提取显式地点与时间标记（如「【地点：临安码头】」或「地点：东宫」）
  let stageLocation = '';
  let storyTime = '';
  for (let i = floors.length - 1; i >= 0; i--) {
    const text = floors[i]!.clean;
    if (!stageLocation) {
      const locMatch = text.match(/(?:地点|位置|当前场景|身处)[:：\s]*([\u4e00-\u9fa5A-Za-z0-9·]{2,16})/);
      if (locMatch?.[1]) stageLocation = locMatch[1].trim();
    }
    if (!storyTime) {
      const timeMatch = text.match(/(?:时间|时辰|日期)[:：\s]*([\u4e00-\u9fa5A-Za-z0-9·：:]{2,18})/);
      if (timeMatch?.[1]) storyTime = timeMatch[1].trim();
    }
    if (stageLocation && storyTime) break;
  }

  const dict = new Map<string, { aliases: string[]; identity: string }>();
  const mainName = String(fallback.mainCharName ?? '').trim();
  if (mainName && !isExcludedPlayerOrMetaName(mainName, excludedSet)) {
    dict.set(mainName, {
      aliases: [],
      identity: String(fallback.cardDescription ?? '').replace(/\s+/g, ' ').trim().slice(0, 80),
    });
  }

  // 无任何总结插件时的纯正文发言/离场主语兜底（不靠写死世界书分类标签去扫词条，只认在正文中真正执行说话/告辞动作的主体）
  const narrativeOnly = stripQuotedSpeech(allProse);
  // 清理正文会把换行折成空格。候选人须位于分句开头，避免将动作前的宾语认作说话者。
  const clauseStart = '(?:^|[，。！？；：、\\s])\\s*';
  const candidateLoreNames = new Set<string>();
  for (const entry of fallback.loreEntries ?? []) {
    for (const rawKey of entry.keys ?? []) {
      const clean = String(rawKey ?? '').replace(/[（(][^）)]*[）)]/g, '').trim();
      if (
        clean.length >= 2 &&
        clean.length <= 18 &&
        !/[《》<>【】\[\]0-9章节卷:：/\\、]/.test(clean) &&
        !isExcludedPlayerOrMetaName(clean, excludedSet)
      ) {
        candidateLoreNames.add(clean);
      }
    }
  }
  for (const cand of candidateLoreNames) {
    if (dict.has(cand) || !narrativeOnly.includes(cand)) continue;
    const actorClauseRe = new RegExp(
      `${clauseStart}${escapeRegExpLiteral(cand)}[^，。！？；\\n“”「」]{0,8}${HUMAN_ACTION_CLAUSE_RE.source}`,
    );
    if (actorClauseRe.test(narrativeOnly)) {
      dict.set(cand, {
        aliases: [],
        identity: lookupPassiveLoreBio(cand, [], fallback.loreEntries) || '剧情登场人物',
      });
    }
  }

  const speechCounts = new Map<string, number>();
  const speechRe = new RegExp(`${clauseStart}([\\u4e00-\\u9fa5]{2,4})${HUMAN_ACTION_CLAUSE_RE.source}`, 'g');
  let m: RegExpExecArray | null;
  while ((m = speechRe.exec(narrativeOnly)) !== null) {
    const cand = m[1]!.trim();
    if (isExcludedPlayerOrMetaName(cand, excludedSet)) continue;
    if (/^(?:忽然|随后|此时|然而|只是|却见|只见|不知|没有|已经|似乎|缓缓|轻轻|微微|终于|立刻|再度|再次)/.test(cand)) continue;
    speechCounts.set(cand, (speechCounts.get(cand) ?? 0) + 1);
  }
  for (const [cand, cnt] of speechCounts) {
    if (cnt >= 2 && !dict.has(cand)) {
      const isAlias = [...dict.values()].some((v) => v.aliases.includes(cand));
      if (!isAlias) {
        dict.set(cand, {
          aliases: [],
          identity: lookupPassiveLoreBio(cand, [], fallback.loreEntries) || '剧情登场人物',
        });
      }
    }
  }

  const characters: FallbackExtractedCharacter[] = [];
  const presentNames: string[] = [];
  const floorParticipants = new Map<number, string[]>();

  for (const [name, info] of dict) {
    const tokens = [name, ...info.aliases];
    let mentionCount = 0;
    let lastSeenFloor = -1;
    let lastContext = '';

    for (const f of floors) {
      const hit = tokens.some((t) => f.clean.includes(t));
      if (hit) {
        mentionCount++;
        lastSeenFloor = f.floor;
        const list = floorParticipants.get(f.floor) ?? [];
        list.push(name);
        floorParticipants.set(f.floor, list);
        const idx = f.clean.indexOf(tokens.find((t) => f.clean.includes(t))!);
        if (idx >= 0) {
          lastContext = f.clean.slice(Math.max(0, idx - 12), Math.min(f.clean.length, idx + 44)).trim();
        }
      }
    }

    // 从未在聊天正文中出现过的世界书角色绝不激活
    if (mentionCount === 0) continue;

    const activeOutsideQuotes = tokens.some((t) => latestNarrativeNoQuotes.includes(t));
    const explicitlyDeparted = departedInNarration(latestNarrativeNoQuotes, tokens);
    const present = activeOutsideQuotes && !explicitlyDeparted;
    if (present) presentNames.push(name);

    characters.push({
      name,
      aliases: info.aliases,
      identity: info.identity,
      goal: [info.identity, lastContext ? `近期动向：${lastContext}` : ''].filter(Boolean).join(' · ').slice(0, 300) || '按自身处境行事',
      place: present && stageLocation ? stageLocation : '地点未明',
      present,
      mentionCount,
      lastSeenFloor,
    });
  }

  const coMap = new Map<string, OrbitRelation>();
  for (const [fl, names] of floorParticipants) {
    if (names.length < 2) continue;
    for (let i = 0; i < names.length; i++) {
      for (let j = i + 1; j < names.length; j++) {
        const a = names[i]!;
        const b = names[j]!;
        const k1 = `${a}::${b}`;
        const k2 = `${b}::${a}`;
        if (!coMap.has(k1)) coMap.set(k1, { from: a, to: b, attitude: '曾同场交集', trust: 0, updatedFloor: fl });
        if (!coMap.has(k2)) coMap.set(k2, { from: b, to: a, attitude: '曾同场交集', trust: 0, updatedFloor: fl });
      }
    }
  }

  return {
    stageLocation,
    storyTime,
    presentNames,
    characters,
    coRelations: [...coMap.values()],
  };
}

function mergeActorWithCheckpoint(
  base: Actor,
  cp: OrbitActorCheckpoint | undefined,
  pausedSet: Set<string>,
  lastMovePlace?: string,
  archiveUpdatedAfterOrbit = false,
): Actor {
  const lockedTier = cp?.tierLocked ? cp.tier : undefined;
  const place =
    !archiveUpdatedAfterOrbit && (cp?.place && isKnownLocation(cp.place))
      ? cp.place
      : lastMovePlace && !archiveUpdatedAfterOrbit
      ? lastMovePlace
      : base.place || cp?.place || '地点未明';

  return {
    ...base,
    place,
    goal: cp?.goal || base.goal,
    motive: cp?.motive || base.motive || base.goal,
    tier: lockedTier ?? base.tier ?? cp?.tier ?? 'normal',
    tierLocked: Boolean(cp?.tierLocked ?? base.tierLocked),
    posture: cp?.posture ?? base.posture ?? inferActorPosture(base.identity),
    task: cp?.task,
    nextPlan: cp?.nextPlan ?? base.nextPlan,
    unresolvedItems: cp?.unresolvedItems ? [...cp.unresolvedItems] : base.unresolvedItems ?? [],
    lastActivity: cp?.lastActivity ?? base.lastActivity,
    lastOutcome: cp?.lastOutcome ?? base.lastOutcome,
    lastActFloor: cp?.lastActFloor ?? base.lastActFloor,
    waitFloors: cp?.waitFloors ?? base.waitFloors ?? 0,
    staleCount: cp?.staleCount ?? base.staleCount ?? 0,
    urgency: cp?.urgency ?? base.urgency ?? 1,
    paused: pausedSet.has(base.name) || Boolean(base.paused),
  };
}

/**
 * 融合星忆档案（零调用只读共享）+ 世界书/对话回退识别 + 星轨离场演进状态，
 * 生成最新实时场景与离场人物阵容。绝不修改 `StarMemArchive`。
 */
export function syncOrbitScene(
  rawState: Orbit,
  archive: StarMemArchive | null | undefined,
  user: string,
  main: string,
  fallback?: OrbitFallbackInput,
): Orbit {
  const state = normalizeOrbitState(rawState, rawState.chatKey);
  const pausedSet = new Set(state.pausedNames ?? []);
  const profiles = state.actorProfiles ?? {};

  const archiveUserAliases = archive?.characters?.[user]?.aliases ?? [];
  const excluded = new Set<string>(
    [user, '玩家', '你', 'User', '{{user}}', ...(fallback?.playerAliases ?? []), ...archiveUserAliases]
      .map((s) => String(s ?? '').trim())
      .filter(Boolean),
  );

  const canonical = (n: string) => (archive ? resolveCanonicalCharacterName(archive, n) : n.trim());
  for (const ex of [...excluded]) excluded.add(canonical(ex));

  const fb = fallback ? extractFallbackCharactersFromWorldAndChat(fallback, excluded) : null;

  const hasArchive = Boolean(state.followMemory !== false && archive);
  const hasStructuredRoster = Boolean(
    hasArchive &&
      archive &&
      Object.values(archive.characters).some((c) => {
        const cn = canonical(c.name);
        return Boolean(cn && !isExcludedPlayerOrMetaName(cn, excluded));
      }),
  );

  // 计算当前在场人物：若星忆已维护最新 stage.present 优先采用；若来自小白X/柏宝书/龙血数据库（stage.present 为空）或后续新楼层，仅在「已确认角色名单」内对照最近 2 楼正文判定在场/离场
  const cleanRecentFloors = (fallback?.chatFloors ?? [])
    .filter((f) => !f.isSystem && f.mes?.trim())
    .slice(-2)
    .map((f) => ({ floor: f.floor, clean: stripOrbitNonStoryMarkup(f.mes) }))
    .filter((f) => f.clean.length > 0);
  const maxRecentFloor = cleanRecentFloors.at(-1)?.floor ?? -1;
  const archiveStageFresh = Boolean(
    hasArchive &&
      archive?.stage.present.length &&
      (cleanRecentFloors.length === 0 || (archive.lastRecordedFloor ?? 0) >= maxRecentFloor),
  );

  const computedPresentFromConfirmed: string[] = [];
  const departedNames = new Set<string>();
  if (hasStructuredRoster && archive && !archiveStageFresh && cleanRecentFloors.length > 0) {
    const latestNoQuotes = cleanRecentFloors.map((f) => stripQuotedSpeech(f.clean)).join('\n');
    const candidatesToCheck: Array<{ cname: string; tokens: string[] }> = Object.values(archive.characters).map(
      (rec) => {
        const cname = canonical(rec.name);
        return { cname, tokens: [cname, ...(rec.aliases ?? [])].filter(Boolean) };
      },
    );
    if (main) {
      const mainCanon = canonical(main);
      if (mainCanon && !candidatesToCheck.some((x) => x.cname === mainCanon)) {
        candidatesToCheck.push({ cname: mainCanon, tokens: [mainCanon] });
      }
    }
    for (const item of candidatesToCheck) {
      if (!item.cname || isExcludedPlayerOrMetaName(item.cname, excluded)) continue;
      const activeOutsideQuotes = item.tokens.some((t) => latestNoQuotes.includes(t));
      const departed = departedInNarration(latestNoQuotes, item.tokens);
      if (departed) departedNames.add(item.cname);
      if (activeOutsideQuotes && !departed) {
        computedPresentFromConfirmed.push(item.cname);
      }
    }
  }

  const rawStagePresent = archiveStageFresh && archive
    ? archive.stage.present
    : computedPresentFromConfirmed.length > 0
    ? computedPresentFromConfirmed
    : hasArchive && archive?.stage.present.length
    ? archive.stage.present
    : fb?.presentNames.length
    ? fb.presentNames
    : main
    ? [main]
    : [];

  const presentSet = new Set(
    rawStagePresent
      .map(canonical)
      .filter((n) => n && !departedNames.has(n) && !isExcludedPlayerOrMetaName(n, excluded)),
  );

  const stageLocation =
    (hasArchive && archive?.stage.location?.trim()) ||
    fb?.stageLocation ||
    '';

  // 回复事件可能早于星忆写档，优先采用本楼已解析的时间锚点。
  const lastReply = fallback?.chatFloors?.findLast(f => !f.isSystem && !f.isUser);
  const clock = state.followMemory !== false && lastReply && (!archive || lastReply.floor > archive.lastRecordedFloor)
    ? parseSjcTimeMarkers(lastReply.mes) : null;
  const point = clock?.end ?? clock?.mids?.at(-1) ?? clock?.start;
  const derivedTime =
    (point && [point.date || clock?.start?.date || archive?.stage.date, point.time].filter(Boolean).join(' ')) ||
    (hasArchive && archive ? [archive.stage.date, archive.stage.time].filter(Boolean).join(' ').trim() : '') ||
    (hasArchive && archive?.timeline.findLast(e => e.time)?.time) ||
    state.time ||
    fb?.storyTime ||
    '';

  const allRosterMap = new Map<string, Actor>();
  const offscreenActors: Actor[] = [];
  const mergedRelations = new Map<string, OrbitRelation>();

  for (const r of state.relations ?? []) {
    mergedRelations.set(`${canonical(r.from)}::${canonical(r.to)}`, {
      ...r,
      from: canonical(r.from),
      to: canonical(r.to),
    });
  }

  // 1. 手动固定人物（state.actors）
  for (const manualActor of state.actors) {
    const cname = canonical(manualActor.name);
    if (!cname || isExcludedPlayerOrMetaName(cname, excluded)) continue;
    const isPresent = presentSet.has(cname);
    const cp = profiles[cname];
    const lastMove = state.moves.findLast((m) => canonical(m.who) === cname);
    const merged = mergeActorWithCheckpoint(
      {
        ...manualActor,
        name: cname,
        present: isPresent,
        manual: true,
        tier: manualActor.tier ?? 'normal',
      },
      cp,
      pausedSet,
      lastMove?.where,
      false,
    );
    allRosterMap.set(cname, merged);
    if (!isPresent) offscreenActors.push(merged);
  }

  // 2. 星忆档案自动派生人物（0 模型调用）
  const extraSeedFacts: OrbitFact[] = [];
  const extraSeedGrants: OrbitGrant[] = [];

  if (hasArchive && archive) {
    const activeThreads = (archive.threads ?? []).filter((t) => !t.status || t.status === 'active');
    const sortedChars: StarMemCharacterRecord[] = Object.values(archive.characters).sort(
      (a, b) => b.updatedFloor - a.updatedFloor,
    );

    for (const rec of sortedChars) {
      const cname = canonical(rec.name);
      if (!cname || isExcludedPlayerOrMetaName(cname, excluded)) continue;
      if (allRosterMap.has(cname)) continue;

      const isPresent = presentSet.has(cname);
      const lastTimeline = archive.timeline.findLast(
        (e) => e.location && e.present.some((n) => canonical(n) === cname),
      );
      const lastSeenFloor = lastTimeline?.floor ?? rec.updatedFloor ?? 0;
      const relatedThreads = activeThreads
        .filter((t) => {
          const text = `${t.title ?? ''} ${t.progress ?? ''}`;
          return text.includes(cname) || (rec.aliases ?? []).some((al) => Boolean(al && text.includes(al)));
        })
        .map((t) => [t.title, t.progress].filter(Boolean).join('：').trim());

      const unresolvedItems = [
        ...(rec.unresolvedMind ? [rec.unresolvedMind.trim()] : []),
        ...relatedThreads,
      ].slice(0, 4);

      const effectiveIdentity =
        rec.identity?.trim() ||
        lookupPassiveLoreBio(cname, rec.aliases ?? [], fallback?.loreEntries) ||
        '已登场人物';

      const goalParts = [
        effectiveIdentity,
        rec.currentMood,
        rec.unresolvedMind,
        ...relatedThreads.slice(0, 1),
        ...rec.memories.slice(-2).map((m) => m.summary),
      ].filter(Boolean);
      const goal = goalParts.join(' · ').slice(0, 1200) || '按自身身份与既有关系行事';

      for (const [targetRaw, relDesc] of Object.entries(rec.relations ?? {})) {
        const target = canonical(targetRaw);
        if (!target || target === cname) continue;
        const rk = `${cname}::${target}`;
        if (!mergedRelations.has(rk)) {
          mergedRelations.set(rk, {
            from: cname,
            to: target,
            attitude: String(relDesc ?? '').slice(0, 80),
            trust: /信任|亲近|友好|同盟|爱慕/.test(relDesc) ? 1 : /敌意|怀疑|仇视|警惕|冲突/.test(relDesc) ? -1 : 0,
            updatedFloor: rec.updatedFloor,
          });
        }
      }

      const cp = profiles[cname];
      const tier = classifyActorTier({
        isMainChar: cname === canonical(main),
        memoryCount: rec.memories.length,
        relationCount: Object.keys(rec.relations ?? {}).length,
        activeThreads: relatedThreads.length,
        hasUnresolvedMind: Boolean(rec.unresolvedMind?.trim()),
        lockedTier: cp?.tierLocked ? cp.tier : undefined,
      });
      const urgency = Math.min(
        3,
        (relatedThreads.length > 0 ? 1 : 0) + (rec.unresolvedMind?.trim() ? 1 : 0) + (tier === 'core' ? 1 : 0),
      );

      const lastMove = state.moves.findLast((m) => canonical(m.who) === cname);
      const archiveNewerThanOrbit =
        lastTimeline !== undefined &&
        lastTimeline.floor > (cp?.lastActFloor ?? lastMove?.floor ?? -1);

      const actor = mergeActorWithCheckpoint(
        {
          name: cname,
          place: isPresent && stageLocation ? stageLocation : lastTimeline?.location || '地点未明',
          goal,
          paused: pausedSet.has(cname),
          tier,
          identity: effectiveIdentity,
          motive: rec.unresolvedMind || rec.attitudeToUser || effectiveIdentity,
          mood: rec.currentMood,
          posture: inferActorPosture(effectiveIdentity),
          unresolvedItems,
          lastSeenFloor,
          urgency,
          present: isPresent,
          aliases: rec.aliases ?? [],
        },
        cp,
        pausedSet,
        lastMove?.where,
        archiveNewerThanOrbit,
      );

      allRosterMap.set(cname, actor);
      if (!isPresent) offscreenActors.push(actor);
    }

    // 同步星忆 `knowing` 只读种子至派生视图（不反写星忆，不混入他人秘密）
    const existingFactIds = new Set((state.facts ?? []).map((f) => f.id));
    for (let i = 0; i < (archive.knowing ?? []).length; i++) {
      const k = archive.knowing[i]!;
      const holder = canonical(k.holder);
      if (!holder || isExcludedPlayerOrMetaName(holder, excluded) || !k.fact?.trim()) continue;
      // 列表重排不能把既有转述指向另一条事实。修改原文或持有人后旧授权失效。
      const fid = 'stm_k_' + computeStarMemVectorHash(JSON.stringify([k.id, k.floor, holder, k.fact, k.certainty]));
      if (existingFactIds.has(fid)) continue;
      existingFactIds.add(fid);
      const isRumor = k.certainty === '误解';
      const isInfer = k.certainty === '推测';
      extraSeedFacts.push({
        id: fid,
        batchId: 'starmem_seed',
        floor: k.floor,
        stamp: 0,
        storyTime: derivedTime,
        actors: [holder],
        where: '既往见闻',
        activity: 'personal',
        outcome: 'progress',
        interactionMode: 'solo',
        summary: k.fact.trim(),
        isSecret: false,
        lifecycle: 'confirmed',
        surfacingChannel: 'none',
        origin: 'starmem',
      });
      extraSeedGrants.push({
        id: `${fid}_g`,
        batchId: 'starmem_seed',
        factId: fid,
        holder,
        nature: isRumor ? 'rumor' : isInfer ? 'inference' : 'cognition',
        sourceType: isRumor ? 'RUMOR_FALSE' : isInfer ? 'INFERRED' : 'WITNESS',
        path: [holder],
        hops: 0,
        credibility: isRumor ? 0.35 : isInfer ? 0.65 : 0.95,
        ...(isRumor || isInfer ? { beliefText: k.fact.trim() } : {}),
        floor: k.floor,
        stamp: 0,
        storyTime: derivedTime,
      });
    }
  }

  // 3. 纯正文发言主语回退（仅当星忆及小白X/柏宝书/龙血数据库均尚未建立任何人物档案时兜底；一旦任一总结插件有人物档案，不再夹带任何猜测词条）
  if (fb && !hasStructuredRoster) {
    for (const rel of fb.coRelations) {
      const rk = `${canonical(rel.from)}::${canonical(rel.to)}`;
      if (!mergedRelations.has(rk)) mergedRelations.set(rk, rel);
    }
    for (const c of fb.characters) {
      const cname = canonical(c.name);
      if (!cname || isExcludedPlayerOrMetaName(cname, excluded) || allRosterMap.has(cname)) continue;
      const isPresent = presentSet.has(cname) || c.present;
      if (isPresent) presentSet.add(cname);
      const cp = profiles[cname];
      const tier = classifyActorTier({
        isMainChar: cname === canonical(main),
        mentionCount: c.mentionCount,
        lockedTier: cp?.tierLocked ? cp.tier : undefined,
      });
      const lastMove = state.moves.findLast((m) => canonical(m.who) === cname);
      const actor = mergeActorWithCheckpoint(
        {
          name: cname,
          place: isPresent && stageLocation ? stageLocation : c.place,
          goal: c.goal,
          paused: pausedSet.has(cname),
          tier,
          identity: c.identity,
          motive: c.goal,
          posture: inferActorPosture(c.identity),
          lastSeenFloor: c.lastSeenFloor,
          urgency: tier === 'core' ? 2 : 1,
          present: isPresent,
          aliases: c.aliases,
        },
        cp,
        pausedSet,
        lastMove?.where,
        false,
      );
      allRosterMap.set(cname, actor);
      if (!isPresent) offscreenActors.push(actor);
    }
  }

  const tierRank: Record<OrbitTier, number> = { core: 0, normal: 1, minor: 2 };
  const allRoster = [...allRosterMap.values()].sort(
    (a, b) =>
      Number(Boolean(a.present)) - Number(Boolean(b.present)) ||
      tierRank[a.tier ?? 'normal'] - tierRank[b.tier ?? 'normal'] ||
      a.name.localeCompare(b.name, 'zh-CN'),
  );

  return {
    ...state,
    actors: offscreenActors,
    allRoster,
    presentNames: [...presentSet],
    stageLocation,
    time: derivedTime,
    facts: [...extraSeedFacts, ...(state.facts ?? [])],
    grants: [...extraSeedGrants, ...(state.grants ?? [])],
    relations: [...mergedRelations.values()],
  };
}

/** 保持与现有测试/调用方完全兼容的 `withMemory` 导出 */
export function withMemory(state: Orbit, archive: StarMemArchive, user: string, main: string): Orbit {
  return syncOrbitScene(state, archive, user, main);
}

export interface ProjectedKnowledgeItem {
  factId: string;
  time: string;
  who: string;
  where: string;
  action: string;
  nature: OrbitEpistemicNature;
  sourceType: OrbitSourceType;
  from?: string;
  credibility: number;
  isDistorted?: boolean;
}

/**
 * 投影单个角色的可见知识范围（含 `INFERRED` 依据不动点校验 + 失真谣言文本替换 + 同地秘密表面痕迹）。
 * 该角色未获知的其他人物秘密或玩家私密对话在物理上完全不存在于返回结构中。
 */
export function projectActorKnowledge(
  rawState: Orbit,
  actorName: string,
  actorPlace?: string,
): {
  known: ProjectedKnowledgeItem[];
  localTraces: string[];
  visibleFactIds: Set<string>;
} {
  const state = normalizeOrbitState(rawState);
  const factsById = new Map((state.facts ?? []).map((f) => [f.id, f]));
  const myGrants = (state.grants ?? []).filter((g) => g.holder === actorName && factsById.has(g.factId));

  // 不动点校验：INFERRED 推断仅在持有人同时拥有全部 basisFactIds 时才成立
  const visibleFactIds = new Set<string>();
  for (const g of myGrants) {
    if (g.sourceType !== 'INFERRED' || !g.basisFactIds?.length) {
      visibleFactIds.add(g.factId);
    }
  }
  let progressed = true;
  while (progressed) {
    progressed = false;
    for (const g of myGrants) {
      if (visibleFactIds.has(g.factId)) continue;
      if (g.basisFactIds?.every((bid) => visibleFactIds.has(bid))) {
        visibleFactIds.add(g.factId);
        progressed = true;
      }
    }
  }

  // 同一 factId 若存在多条授权，优先保留亲历/高可信度版本
  const bestGrantByFact = new Map<string, OrbitGrant>();
  for (const g of myGrants) {
    if (!visibleFactIds.has(g.factId)) continue;
    const prev = bestGrantByFact.get(g.factId);
    if (!prev || g.credibility >= prev.credibility) {
      bestGrantByFact.set(g.factId, g);
    }
  }

  const known: ProjectedKnowledgeItem[] = [];
  for (const g of bestGrantByFact.values()) {
    const fact = factsById.get(g.factId);
    if (!fact) continue;
    const text = (g.beliefText || fact.summary).trim();
    const isDistorted = Boolean(g.beliefText && g.beliefText.trim() !== fact.summary.trim());
    known.push({
      factId: fact.id,
      time: g.storyTime || fact.storyTime,
      who: g.nature === 'rumor' && g.sourceActor ? `${g.sourceActor}转述` : fact.actors[0] || (fact.world ? fact.where : actorName),
      // 转述只传递说法，不附带原始事件的坐标。
      where: g.sourceType === 'HEARSAY' || g.sourceType === 'RUMOR_FALSE' ? '' : fact.where,
      action: text,
      nature: g.nature,
      sourceType: g.sourceType,
      ...(g.sourceActor ? { from: g.sourceActor } : {}),
      credibility: g.credibility,
      ...(isDistorted ? { isDistorted: true } : {}),
    });
  }

  const place = actorPlace ?? state.actors.find((a) => a.name === actorName)?.place ?? '';
  const localTraces: string[] = [];
  if (isKnownLocation(place)) {
    for (const fact of (state.facts ?? []).slice(-12)) {
      if (!fact.isSecret || visibleFactIds.has(fact.id)) continue;
      if (sameExactLocation(fact.where, place) && fact.visibleClue) {
        const safe = scrubSecretClue(fact.visibleClue, fact.actors);
        if (safe && !localTraces.includes(safe)) localTraces.push(safe);
      }
    }
  }

  return {
    known: known.slice(-8),
    localTraces: localTraces.slice(-3),
    visibleFactIds,
  };
}

export function orbitElapsedDays(previous: string, current: string): number {
  const dates = [previous, current].map(text => {
    const match = /^(\d{4})[-年/](\d{1,2})[-月/](\d{1,2})(?:日|\s|T|$)/.exec(text.trim());
    if (!match) return NaN;
    const [, y, m, d] = match.map(Number);
    const date = new Date(0);
    date.setUTCFullYear(y, m - 1, d);
    return date.getUTCMonth() === m - 1 && date.getUTCDate() === d ? date.getTime() : NaN;
  });
  const days = (dates[1] - dates[0]) / 86400000;
  return days > 0 ? days : 0;
}


export function perspective(state: Orbit, actor: Actor) {
  const proj = projectActorKnowledge(state, actor.name, actor.place);
  const local = new Map<string, string>();
  for (const f of state.facts ?? []) {
    if (f.world && worldRegion(f.where) === worldRegion(actor.place)) {
      local.set(f.world.root, f.summary);
    }
  }
  const localWorld = local.size ? { localConditions: [...local.values()] } : {};
  const task = actor.task;
  const previous = state.moves.findLast(m => m.who === actor.name);
  const elapsedDays = previous ? orbitElapsedDays(previous.time, state.time) : 0;
  const myRelations = (state.relations ?? [])
    .filter((r) => r.from === actor.name)
    .slice(0, 6)
    .map((r) => ({ target: r.to, attitude: r.attitude, trust: r.trust }));

  return {
    time: state.time,
    ...localWorld,
    ...(elapsedDays && previous ? { elapsedDays, lastAction: previous.action, lastTime: previous.time } : {}),
    actor: {
      name: actor.name,
      place: actor.place,
      goal: actor.goal,
      ...(actor.identity ? { identity: actor.identity } : {}),
      ...(actor.tier ? { tier: actor.tier } : {}),
      ...(actor.posture ? { posture: ORBIT_POSTURE_LABELS[actor.posture] } : {}),
      ...(task && task.results.length < task.stages.length ? {
        task: {
          title: task.title,
          stage: task.stages[task.results.length],
          previousResult: state.facts?.find(f => f.id === task.results.at(-1))?.summary,
          blockedBy: state.facts?.find(f => f.id === task.blockedBy)?.summary,
        },
      } : task ? { finishedTask: task.title } : {}),
      ...(actor.nextPlan ? { nextPlan: actor.nextPlan } : {}),
      ...(actor.unresolvedItems?.length ? { unresolvedItems: actor.unresolvedItems } : {}),
      ...((actor.staleCount ?? 0) >= 2 ? { antiStallHint: '此前行动连续受阻或等待，本轮请调整计划、换一种做法或处理其他私人事务' } : {}),
    },
    ...(myRelations.length ? { relations: myRelations } : {}),
    known: proj.known.slice(-6).map(({ factId, time, who, where, action, nature, sourceType, credibility }) => ({
      factId,
      time,
      who,
      where,
      action,
      nature: ORBIT_NATURE_LABELS[nature],
      source: ORBIT_SOURCE_LABELS[sourceType],
      credibility: `${Math.round(credibility * 100)}%`,
    })),
    ...(proj.localTraces.length ? { observableTracesHere: proj.localTraces } : {}),
  };
}

export interface OrbitSchedulePick {
  primary: Actor;
  partner?: Actor;
  interactionMode: OrbitInteractionMode;
  score: number;
}

export function scoreOrbitActors(
  rawState: Orbit,
  opts?: { currentFloor?: number; interval?: number; manual?: boolean },
): Array<{ actor: Actor; score: number; lastIdx: number }> {
  const moves = Array.isArray(rawState.moves) ? rawState.moves : [];
  const available = (rawState.actors ?? []).filter((a) => !a.paused && !a.present);
  if (!available.length) return [];

  const currentFloor = opts?.currentFloor ?? Math.max(0, (moves.at(-1)?.floor ?? 0) + 1);
  const interval = Math.max(1, opts?.interval || rawState.interval || 2);
  const tierBase: Record<OrbitTier, number> = { core: 48, normal: 30, minor: 12 };
  const lastMoveOverall = moves.at(-1);

  const hasNonMinor = available.some((a) => (a.tier ?? 'normal') !== 'minor');
  const scored: Array<{ actor: Actor; score: number; lastIdx: number }> = [];

  for (const actor of available) {
    const tier = actor.tier ?? 'normal';
    const lastIdx = moves.findLastIndex((m) => m.who === actor.name);
    const lastActFloor = actor.lastActFloor ?? (lastIdx >= 0 ? moves[lastIdx]!.floor : -1);
    const floorsSinceAct = lastActFloor >= 0 ? Math.max(0, currentFloor - lastActFloor) : 99;

    const days = lastIdx >= 0 ? orbitElapsedDays(moves[lastIdx].time, rawState.time) : 0;
    // 边缘人物低频休眠：自动模式下未满长间隔且非紧迫时不抢占核心/常驻额度
    if (days < 7 && !opts?.manual && tier === 'minor' && hasNonMinor && floorsSinceAct < Math.max(6, interval * 3) && (actor.urgency ?? 0) < 2) {
      continue;
    }

    const waitRemaining =
      (actor.waitFloors ?? 0) > 0 && lastActFloor >= 0
        ? Math.max(0, lastActFloor + (actor.waitFloors ?? 0) - currentFloor)
        : 0;

    let score = tierBase[tier] + Math.min(days, 14);
    score += lastActFloor < 0 ? 22 : Math.min(28, floorsSinceAct * 4);
    score += Math.min(24, (actor.urgency ?? 1) * 8);
    if (actor.task && actor.task.results.length < actor.task.stages.length && waitRemaining === 0) score += 5;
    score += Math.min(10, (actor.unresolvedItems?.length ?? 0) * 3);
    if (waitRemaining > 0 && (actor.urgency ?? 1) < 3) score -= 24;
    if (lastMoveOverall?.who === actor.name && available.length > 1) score -= 32;

    scored.push({ actor, score, lastIdx });
  }

  if (!scored.length && available.length) {
    const fallbackActor = available[0]!;
    return [{ actor: fallbackActor, score: 1, lastIdx: moves.findLastIndex((m) => m.who === fallbackActor.name) }];
  }

  return scored.sort((a, b) => b.score - a.score || a.lastIdx - b.lastIdx);
}

/** 保持兼容：当分级相同时自动按最久未行动顺序轮转，且核心人物优先于边缘人物 */
export function nextActor(state: Orbit): Actor | undefined {
  return scoreOrbitActors(state, { manual: true })[0]?.actor;
}

export function canInteractInPerson(placeA?: string, placeB?: string): boolean {
  return sameLocationOrRegion(placeA, placeB);
}

export function selectOrbitSchedule(
  state: Orbit,
  opts?: {
    targetName?: string;
    currentFloor?: number;
    interval?: number;
    ensembleEnabled?: boolean;
    manual?: boolean;
  },
): OrbitSchedulePick | null {
  if (opts?.targetName) {
    const target = state.actors.find((a) => a.name === opts.targetName && !a.present);
    if (!target) return null;
    return { primary: target, interactionMode: 'solo', score: 100 };
  }

  const ranked = scoreOrbitActors(state, opts);
  const top = ranked[0];
  if (!top) return null;

  const primary = top.actor;
  if (opts?.ensembleEnabled === false || ranked.length < 2) {
    return { primary, interactionMode: 'solo', score: top.score };
  }

  // 寻找可产生合理因果交集的第二名离场人物（同地偶遇协作/交锋，或有关系网的异地传讯）
  for (let i = 1; i < ranked.length; i++) {
    const cand = ranked[i]!.actor;
    if ((cand.tier ?? 'normal') === 'minor' && (primary.tier ?? 'normal') === 'minor') continue;
    if (canInteractInPerson(primary.place, cand.place)) {
      return { primary, partner: cand, interactionMode: 'in_person', score: top.score };
    }
    const hasRelation = (state.relations ?? []).some(
      (r) => (r.from === primary.name && r.to === cand.name) || (r.from === cand.name && r.to === primary.name),
    );
    if (hasRelation && isKnownLocation(primary.place)) {
      return { primary, partner: cand, interactionMode: 'remote', score: top.score };
    }
  }

  return { primary, interactionMode: 'solo', score: top.score };
}

export interface ProposedSpread {
  factId: string;
  to: string;
  distortedContent?: string;
}

export interface VettedSpreadResult {
  accepted: Array<{
    factId: string;
    to: string;
    nature: OrbitEpistemicNature;
    sourceType: 'HEARSAY' | 'RUMOR_FALSE';
    sourceActor: string;
    path: string[];
    hops: number;
    credibility: number;
    beliefText?: string;
  }>;
  blockedReasons: string[];
}

/**
 * 代码层知情传播硬闸门（`vetSpreads`）：
 * 发送人仅能传播自己已合法持有的事实；未持有的秘密或超跳数流言一律拦截并记录审计原因。
 */
export function vetSpreads(
  rawState: Orbit,
  senderName: string,
  proposed: ProposedSpread[] | undefined,
  allowedReceivers?: Set<string>,
): VettedSpreadResult {
  if (!Array.isArray(proposed) || !proposed.length) {
    return { accepted: [], blockedReasons: [] };
  }
  const state = normalizeOrbitState(rawState);
  const proj = projectActorKnowledge(state, senderName);
  const grants = state.grants ?? [];
  const accepted: VettedSpreadResult['accepted'] = [];
  const blockedReasons: string[] = [];

  for (const item of proposed) {
    const factId = String(item?.factId ?? '').trim();
    const to = String(item?.to ?? '').trim();
    if (!factId || !to || to === senderName) continue;

    if (allowedReceivers && !allowedReceivers.has(to)) {
      blockedReasons.push(`拦截向不可达对象 ${to} 传播 ${factId}`);
      continue;
    }

    if (!proj.visibleFactIds.has(factId)) {
      blockedReasons.push(`拦截越权传播：${senderName} 自身并不知晓事实 ${factId}`);
      continue;
    }

    const senderGrant = grants
      .filter((g) => g.holder === senderName && g.factId === factId)
      .sort((a, b) => b.credibility - a.credibility)[0];
    if (!senderGrant) {
      blockedReasons.push(`拦截无效授权传播：${senderName} -> ${to} (${factId})`);
      continue;
    }

    const worldFact = state.facts?.find(f => f.id === factId && f.world);
    if (worldFact) {
      const receiver = (rawState.allRoster ?? state.actors).find(a => a.name === to);
      if (!receiver || worldRegion(receiver.place) !== worldRegion(worldFact.where)) {
        blockedReasons.push('异地消息尚需通过地区传播：' + factId);
        continue;
      }
    }

    if (senderGrant.hops >= MAX_SPREAD_HOPS) {
      blockedReasons.push(`拦截超跳数流言扩散：${factId} 已传播 ${senderGrant.hops} 跳`);
      continue;
    }

    const distorted = String(item.distortedContent ?? '').trim().slice(0, 140);
    const isFalseOrDistorted =
      Boolean(distorted) ||
      senderGrant.sourceType === 'RUMOR_FALSE' ||
      senderGrant.nature === 'rumor';

    const nextHops = senderGrant.hops + 1;
    const nextCred = isFalseOrDistorted
      ? Math.max(0.18, Number((senderGrant.credibility * 0.65).toFixed(2)))
      : Math.max(0.35, Number((senderGrant.credibility * 0.82).toFixed(2)));

    accepted.push({
      factId,
      to,
      nature: isFalseOrDistorted ? 'rumor' : senderGrant.nature === 'secret' ? 'secret' : 'cognition',
      sourceType: isFalseOrDistorted ? 'RUMOR_FALSE' : 'HEARSAY',
      sourceActor: senderName,
      path: [...senderGrant.path, to],
      hops: nextHops,
      credibility: nextCred,
      ...(distorted || senderGrant.beliefText ? { beliefText: distorted || senderGrant.beliefText } : {}),
    });
  }

  return { accepted, blockedReasons };
}

export function validOrbitStages(stages: unknown): stages is string[] {
  return Array.isArray(stages) && stages.length >= 2 && stages.length <= 5 &&
    stages.every(s => typeof s === 'string' && s.trim() && s.length <= 80) &&
    new Set(stages.map(s => s.trim())).size === stages.length;
}

export interface ParsedSimulationMove {
  where: string;
  action: string;
  activity: OrbitActivityKind;
  outcome: OrbitOutcome;
  isSecret: boolean;
  visibleClue?: string;
  lifecycle: OrbitLifecycle;
  surfacingChannel: OrbitSurfacingChannel;
  targetActor?: string;
  delayFloors: number;
  goalUpdate?: string;
  world?: OrbitWorldPlan;
  newTask?: { title: string; stages: string[] };
  actedStage?: string;
  completedItem?: string;
  nextPlan?: string;
  waitFloors: number;
  utteranceToPartner?: string;
  oneWay?: boolean;
  spreads: ProposedSpread[];
  inferred?: { summary: string; basisFactIds: string[] };
  relationDelta?: { target: string; attitude: string; trustDelta?: number };
}

function unwrapJsonObject(raw: string): Record<string, unknown> {
  const withoutThink = raw
    .replace(/<(?:think|thinking|thought)\b[^>]*>[\s\S]*?<\/(?:think|thinking|thought)>/gi, '')
    .trim();
  const unfenced = withoutThink.replace(/^```(?:json)?\s*/i, '').replace(/\s*```$/, '').trim();
  try {
    const direct = JSON.parse(unfenced);
    if (direct && typeof direct === 'object' && !Array.isArray(direct)) return direct as Record<string, unknown>;
  } catch {
    const start = unfenced.indexOf('{');
    const end = unfenced.lastIndexOf('}');
    if (start >= 0 && end > start) {
      const sliced = JSON.parse(unfenced.slice(start, end + 1));
      if (sliced && typeof sliced === 'object' && !Array.isArray(sliced)) return sliced as Record<string, unknown>;
    }
  }
  throw new Error('副 API 返回的 JSON 格式无效，本次未写入。');
}

export function parseSimulationResponse(
  raw: string,
  opts?: {
    actorName?: string;
    currentPlace?: string;
    partnerName?: string;
    partnerPlace?: string;
    interactionMode?: OrbitInteractionMode;
  },
): ParsedSimulationMove {
  const parsed = unwrapJsonObject(raw);
  let where = typeof parsed.where === 'string' ? parsed.where.trim() : '';
  const action = typeof parsed.action === 'string' ? parsed.action.trim() : '';
  if (!where || !action || action.length > 400 || where.length > 80) {
    throw new Error('副 API 返回的地点或行动不符合要求，本次未写入。');
  }

  const rawAct = String(parsed.activity ?? 'personal').trim() as OrbitActivityKind;
  const activity: OrbitActivityKind = VALID_ACTIVITIES.has(rawAct) ? rawAct : 'personal';

  const rawOut = String(parsed.outcome ?? 'progress').trim() as OrbitOutcome;
  let outcome: OrbitOutcome = VALID_OUTCOMES.has(rawOut) ? rawOut : 'progress';

  // 空间可行性守卫：远程互动时禁止把人物瞬移到异地同伴所在处
  if (
    opts?.interactionMode === 'remote' &&
    opts.currentPlace &&
    isKnownLocation(opts.currentPlace) &&
    opts.partnerPlace &&
    sameLocationOrRegion(where, opts.partnerPlace) &&
    !sameLocationOrRegion(opts.currentPlace, opts.partnerPlace) &&
    activity !== 'travel'
  ) {
    where = opts.currentPlace;
  }

  const isSecret = Boolean(parsed.isSecret);
  const rawClue = typeof parsed.visibleClue === 'string' ? parsed.visibleClue.trim() : '';
  const visibleClue = rawClue
    ? scrubSecretClue(rawClue, opts?.actorName ? [opts.actorName] : [])
    : undefined;

  const delayFloors = Math.max(0, Math.min(8, Math.floor(Number(parsed.delayFloors) || 0)));
  const waitFloors = Math.max(0, Math.min(8, Math.floor(Number(parsed.waitFloors) || 0)));
  if (waitFloors > 0 && outcome === 'progress' && activity === 'wait') {
    outcome = 'delayed';
  }

  const rawChan = String(parsed.surfacingChannel ?? 'none').trim() as OrbitSurfacingChannel;
  let surfacingChannel: OrbitSurfacingChannel = VALID_CHANNELS.has(rawChan) ? rawChan : 'none';
  if (isSecret && surfacingChannel !== 'none' && surfacingChannel !== 'environment') {
    surfacingChannel = visibleClue ? 'environment' : 'none';
  }

  const lifecycle: OrbitLifecycle =
    parsed.lifecycle === 'candidate' || delayFloors > 0 ? 'candidate' : 'occurred';

  const spreads: ProposedSpread[] = Array.isArray(parsed.spreads)
    ? parsed.spreads
        .map((s: Record<string, unknown>) => ({
          factId: String(s?.factId ?? '').trim(),
          to: String(s?.to ?? '').trim(),
          ...(typeof s?.distortedContent === 'string' && s.distortedContent.trim()
            ? { distortedContent: s.distortedContent.trim().slice(0, 140) }
            : {}),
        }))
        .filter((s) => Boolean(s.factId && s.to))
    : [];

  let inferred: ParsedSimulationMove['inferred'];
  if (parsed.inferred && typeof parsed.inferred === 'object') {
    const inf = parsed.inferred as Record<string, unknown>;
    const summary = typeof inf.summary === 'string' ? inf.summary.trim().slice(0, 140) : '';
    const basisFactIds = Array.isArray(inf.basisFactIds)
      ? inf.basisFactIds.map((x) => String(x ?? '').trim()).filter(Boolean)
      : [];
    if (summary && basisFactIds.length > 0) {
      inferred = { summary, basisFactIds };
    }
  }

  const proposal = parsed.newTask as Record<string, unknown> | undefined;
  const newTask = typeof proposal?.title === 'string' && proposal.title.trim() &&
    proposal.title.length <= 80 && validOrbitStages(proposal.stages)
    ? { title: proposal.title.trim(), stages: proposal.stages.map(s => s.trim()) } : undefined;

  const event = parsed.world as Partial<OrbitWorldPlan> | undefined;
  let world: OrbitWorldPlan | undefined;
  if (event && !isSecret && !parsed.oneWay && lifecycle === 'occurred' && validOrbitStages(event.stages)
      && typeof event.faction === 'string' && typeof event.destination === 'string') {
    const plan: OrbitWorldPlan = {
      region: worldRegion(where), faction: event.faction.trim(), stages: event.stages.map(s => s.trim()),
      interval: 2, unit: 'reply', destination: event.destination.trim(), delay: 2,
    };
    if (validWorldPlan(plan)) world = plan;
  }
  let relationDelta: ParsedSimulationMove['relationDelta'];
  if (parsed.relationDelta && typeof parsed.relationDelta === 'object') {
    const rd = parsed.relationDelta as Record<string, unknown>;
    const target = typeof rd.target === 'string' ? rd.target.trim() : opts?.partnerName || '';
    const attitude = typeof rd.attitude === 'string' ? rd.attitude.trim().slice(0, 60) : '';
    if (target && attitude) {
      relationDelta = {
        target,
        attitude,
        trustDelta: Math.max(-1, Math.min(1, Math.round(Number(rd.trustDelta) || 0))),
      };
    }
  }

  return {
    where,
    action,
    activity,
    outcome,
    isSecret,
    ...(visibleClue ? { visibleClue } : {}),
    lifecycle,
    surfacingChannel,
    ...(typeof parsed.targetActor === 'string' && parsed.targetActor.trim()
      ? { targetActor: parsed.targetActor.trim() }
      : {}),
    delayFloors,
    ...(typeof parsed.goalUpdate === 'string' && parsed.goalUpdate.trim()
      ? { goalUpdate: parsed.goalUpdate.trim().slice(0, 200) }
      : {}),
    ...(world ? { world } : {}),
    ...(newTask ? { newTask } : {}),
    ...(typeof parsed.actedStage === 'string' ? { actedStage: parsed.actedStage.trim() } : {}),
    ...(typeof parsed.completedItem === 'string' ? { completedItem: parsed.completedItem.trim() } : {}),
    ...(typeof parsed.nextPlan === 'string' && parsed.nextPlan.trim()
      ? { nextPlan: parsed.nextPlan.trim().slice(0, 140) }
      : {}),
    waitFloors,
    ...(typeof parsed.utteranceToPartner === 'string' && parsed.utteranceToPartner.trim()
      ? { utteranceToPartner: parsed.utteranceToPartner.trim().slice(0, 140) }
      : {}),
    ...(typeof parsed.oneWay === 'boolean' ? { oneWay: parsed.oneWay } : {}),
    spreads,
    ...(inferred ? { inferred } : {}),
    ...(relationDelta ? { relationDelta } : {}),
  };
}

/** 保持兼容：模型输出中的 `visible` 或 `who` 越权字段绝不信任，只提取校验后的 `{ where, action }` */
export function parseMove(raw: string): Pick<Move, 'where' | 'action'> {
  const res = parseSimulationResponse(raw);
  return { where: res.where, action: res.action };
}

export const ORBIT_SOLO_SYSTEM_PROMPT = [
  '你是离场人物行动推演器。输入仅包含该人物自身资料、所处地点、待办心事以及本人亲历或已获知的信息。',
  '硬性约束：',
  '1. 知情边界：只能依据 known、localConditions 与 observableTracesHere 推演，绝不能凭空得知他人秘密或玩家私密对话；面对传闻或低可信度消息可保持怀疑或核实。',
  '2. 自主生活与克制节奏：人物围绕自身职业、身份、日常需求与人际关系行动（work/investigate/travel/wait/plan/social/personal），不要让所有人围着玩家转，也不要每轮强行制造大危机。',
  '3. 时空与受挫约束：遵守剧情时间与身份能力边界，地点未明时不虚构具名地标；允许行动受阻(interrupted)、失败(failed)、延迟等待(delayed)或改变计划(changed)。',
  '4. 秘密痕迹分离：若行动隐秘(isSecret:true)，visibleClue 只写留在现场的不含真凶姓名的表面痕迹（无痕迹则省略）。',
  '没有 actor.task 且自身目标确需多轮行动时，可用 newTask:{"title":"短目标","stages":["先做的事","再做的事"]} 规划未来 2 至 5 个不同阶段，不重复 finishedTask。普通日常无需建任务。',
  '有 actor.task 时，若本轮实际处理当前阶段，actedStage 必须照抄 task.stage，行动写清结果。仅确实完成该阶段才填 outcome=completed，遇阻可填 failed、delayed 或 interrupted，允许改换办法。每轮最多完成一阶段。无关行动省略 actedStage。不要把计划、私密动机或未发生结果写成公开线索。',
  '若有 elapsedDays，按离上次行动过去的剧情天数概括期间进展和当前结果，单次推进，不逐日编造。优先延续未完成事项。完成其中一项时 outcome 填 completed，completedItem 原样复制对应事项。',
  '本人已知的地区变化应影响生活、物资、路线或任务选择，异地传闻需核实。只有公开行动确实引发当地持续变化时才额外返回 world:{"faction":"已知势力名或空串","stages":["眼下公开变化","后续对当地生活的具体影响"],"destination":"有明确传播路径的另一已知地区或空串"}。每两次正文回复推进一阶段，2至5阶段。不要重复已有事件，不可泄密、替玩家决策或把未来阶段写进当前行动。',
  '只输出一个 JSON 对象：{"where":"地点","activity":"work|investigate|travel|wait|plan|social|personal","outcome":"progress|completed|delayed|interrupted|failed|changed","action":"一句具体行动与结果，80字内","isSecret":false,"visibleClue":"可选表面痕迹","surfacingChannel":"none|encounter|rumor|letter|environment","targetActor":"寄信目标可选","delayFloors":0,"nextPlan":"下一步打算可选","waitFloors":0,"spreads":[{"factId":"仅限known中已有的factId","to":"转述对象","distortedContent":"若夸大或误传可填失真版本"}],"inferred":{"summary":"基于既有线索的推测可选","basisFactIds":["known中的factId"]}}。',
].join('\n');

export function buildEnsembleInitiatorPrompt(
  state: Orbit,
  primary: Actor,
  partner: Actor,
  mode: 'in_person' | 'remote',
): { system: string; user: string } {
  const baseView = perspective(state, primary);
  const rel = (state.relations ?? []).find((r) => r.from === primary.name && r.to === partner.name);
  const system = [
    ORBIT_SOLO_SYSTEM_PROMPT,
    mode === 'in_person'
      ? `当前 ${primary.name} 与离场人物 ${partner.name} 同处相近区域，可自主发生当面交流、合作、试探、冲突，也可选择单向暗中观察(oneWay:true)。`
      : `当前 ${primary.name} 与 ${partner.name} 分处异地（严禁瞬移碰面），仅可通过书信、传口信或远程安排互动。`,
    '你只拥有 primary 本人的视角与记忆，不知道 partner 未公开的秘密。如需对 partner 说话、传信或分享自己已知的 factId，请填写 utteranceToPartner 与 spreads。',
  ].join('\n');

  const user = JSON.stringify({
    ...baseView,
    interaction: {
      mode,
      partner: {
        name: partner.name,
        place: mode === 'in_person' ? partner.place : '异地',
        ...(partner.identity ? { publicIdentity: partner.identity } : {}),
        ...(rel ? { myAttitudeToPartner: rel.attitude } : {}),
      },
    },
  });
  return { system, user };
}

export function buildEnsembleResponderPrompt(
  state: Orbit,
  responder: Actor,
  initiator: Actor,
  mode: 'in_person' | 'remote',
  incomingObservable: {
    where: string;
    observableAction?: string;
    utterance?: string;
    sharedStatements: Array<{ factId: string; text: string; credibility: string }>;
  },
): { system: string; user: string } {
  const responderView = perspective(state, responder);
  const system = [
    ORBIT_SOLO_SYSTEM_PROMPT,
    mode === 'in_person'
      ? `${initiator.name} 刚刚在 ${incomingObservable.where} 与 ${responder.name} 产生了当面交集。`
      : `${responder.name} 收到了来自异地 ${initiator.name} 的传讯/动向（两人不在同一地点，严禁瞬移当面接触）。`,
    '你只拥有 responder 本人的记忆与 incoming 中对方公开表现出的言行，绝不知晓对方未说出口的隐秘动机。请推演 responder 的自主回应、合作、拒绝、冲突或后续打算，并可给出 relationDelta:{"target":"对方姓名","attitude":"关系变化简述","trustDelta":-1|0|1}。',
  ].join('\n');

  const user = JSON.stringify({
    ...responderView,
    incoming: {
      from: initiator.name,
      mode,
      where: incomingObservable.where,
      ...(incomingObservable.observableAction ? { observableAction: incomingObservable.observableAction } : {}),
      ...(incomingObservable.utterance ? { utterance: incomingObservable.utterance } : {}),
      ...(incomingObservable.sharedStatements.length ? { heardFromPartner: incomingObservable.sharedStatements } : {}),
    },
  });
  return { system, user };
}

export function captureOrbitSnapshot(
  rawState: Orbit,
  batchId: string,
  floor: number,
  stamp: number,
): OrbitSnapshot {
  const state = normalizeOrbitState(rawState);
  const clonedProfiles: Record<string, OrbitActorCheckpoint> = {};
  for (const [k, v] of Object.entries(state.actorProfiles ?? {})) {
    clonedProfiles[k] = {
      ...v,
      ...(v.unresolvedItems ? { unresolvedItems: [...v.unresolvedItems] } : {}),
    };
  }
  return {
    batchId,
    floor,
    stamp,
    time: state.time,
    actorProfiles: clonedProfiles,
    relations: (state.relations ?? []).map((r) => ({ ...r })),
    factCount: (state.facts ?? []).filter((f) => f.origin !== 'starmem').length,
    grantCount: (state.grants ?? []).filter((g) => g.batchId !== 'starmem_seed').length,
    moveCount: state.moves.length,
    ...(state.lastProcessedFloor !== undefined ? { lastProcessedFloor: state.lastProcessedFloor } : {}),
    ...(state.lastProcessedHash !== undefined ? { lastProcessedHash: state.lastProcessedHash } : {}),
  };
}

export interface ApplySimulationStepParams {
  batchId: string;
  floor: number;
  stamp: number;
  storyTime: string;
  actor: Actor;
  parsed: ParsedSimulationMove;
  interactionMode: OrbitInteractionMode;
  partner?: Actor;
  coLocatedOffscreenNames?: string[];
  allowedSpreadReceivers?: Set<string>;
  origin?: 'orbit' | 'manual';
}

/**
 * 将单步校验后的推演结果原子写入星轨状态：
 * - 生成客观事件 `OrbitFact`
 * - 生成行动人 `ACTOR` 知情边、非秘密同地 `WITNESS` 目击边、不动点校验通过的 `INFERRED` 推断边
 * - 执行 `vetSpreads` 代码硬校验，写入合法的 `HEARSAY` / `RUMOR_FALSE` 传播边
 * - 演进 `actorProfiles`（地点、目标、下一步计划、延迟等待、连续停滞计数）与 `relations`
 * - 同步维护兼容 `moves`
 */
export function applySimulationStep(
  rawState: Orbit,
  params: ApplySimulationStepParams,
  knowledge: Orbit = rawState,
): { state: Orbit; fact: OrbitFact; blockedSpreads: string[] } {
  const state = normalizeOrbitState(rawState, rawState.chatKey);
  const persistedFacts = (state.facts ?? []).filter((f) => f.origin !== 'starmem');
  const persistedGrants = (state.grants ?? []).filter((g) => g.batchId !== 'starmem_seed');

  const factSeq = persistedFacts.length + 1;
  const factId = `f_${params.batchId}_${factSeq}_${params.actor.name}`;
  const isOneWaySecret = Boolean(params.parsed.isSecret || params.parsed.oneWay);

  const participants =
    params.partner && params.interactionMode === 'in_person' && !isOneWaySecret
      ? [params.actor.name, params.partner.name]
      : [params.actor.name];

  const fact: OrbitFact = {
    id: factId,
    batchId: params.batchId,
    floor: params.floor,
    stamp: params.stamp,
    storyTime: params.storyTime,
    actors: participants,
    where: params.parsed.where,
    activity: params.parsed.activity,
    outcome: params.parsed.outcome,
    interactionMode: params.parsed.oneWay ? 'one_way' : params.interactionMode,
    summary: params.parsed.action,
    isSecret: params.parsed.isSecret,
    ...(params.parsed.visibleClue ? { visibleClue: params.parsed.visibleClue } : {}),
    lifecycle: params.parsed.lifecycle,
    surfacingChannel: params.parsed.surfacingChannel,
    ...(params.parsed.targetActor ? { targetActor: params.parsed.targetActor } : {}),
    ...(params.parsed.delayFloors > 0 ? { triggerAfterFloor: params.floor + params.parsed.delayFloors } : {}),
    origin: params.origin ?? 'orbit',
  };

  const newGrants: OrbitGrant[] = [
    {
      id: `${factId}_g_actor`,
      batchId: params.batchId,
      factId,
      holder: params.actor.name,
      nature: params.parsed.isSecret ? 'secret' : 'fact',
      sourceType: 'ACTOR',
      path: [params.actor.name],
      hops: 0,
      credibility: 1,
      floor: params.floor,
      stamp: params.stamp,
      storyTime: params.storyTime,
    },
  ];

  // 非秘密行动的同地离场目击者自动获得 WITNESS 知情边（秘密或单向暗中行动绝不自动暴露给旁人）
  const witnesses: string[] = [];
  if (!isOneWaySecret) {
    const witCandidates = new Set<string>(params.coLocatedOffscreenNames ?? []);
    if (params.partner && params.interactionMode === 'in_person') {
      witCandidates.add(params.partner.name);
    }
    for (const w of witCandidates) {
      if (!w || w === params.actor.name) continue;
      witnesses.push(w);
      newGrants.push({
        id: `${factId}_g_wit_${w}`,
        batchId: params.batchId,
        factId,
        holder: w,
        nature: 'fact',
        sourceType: 'WITNESS',
        sourceActor: params.actor.name,
        path: [params.actor.name, w],
        hops: 0,
        credibility: 0.92,
        floor: params.floor,
        stamp: params.stamp,
        storyTime: params.storyTime,
      });
    }
  } else if (
    params.partner &&
    params.interactionMode === 'remote' &&
    !params.parsed.oneWay &&
    params.parsed.utteranceToPartner
  ) {
    // 异地传信：收信人仅获知信件传达的表面说法，不自动获知发信人隐藏秘密
    newGrants.push({
      id: `${factId}_g_msg_${params.partner.name}`,
      batchId: params.batchId,
      factId,
      holder: params.partner.name,
      nature: 'cognition',
      sourceType: 'HEARSAY',
      sourceActor: params.actor.name,
      path: [params.actor.name, params.partner.name],
      hops: 1,
      credibility: 0.78,
      beliefText: `${params.actor.name}传讯称：${params.parsed.utteranceToPartner}`,
      floor: params.floor,
      stamp: params.stamp,
      storyTime: params.storyTime,
    });
  }

  // 校验并记录本人基于已有证据链的推测（INFERRED）
  const nextFacts = [...persistedFacts, fact];
  if (params.parsed.inferred) {
    const proj = projectActorKnowledge(knowledge, params.actor.name, params.actor.place);
    const validBasis = params.parsed.inferred.basisFactIds.filter((id) => proj.visibleFactIds.has(id));
    if (validBasis.length === params.parsed.inferred.basisFactIds.length && validBasis.length > 0) {
      const infFactId = `${factId}_inf`;
      nextFacts.push({
        id: infFactId,
        batchId: params.batchId,
        floor: params.floor,
        stamp: params.stamp,
        storyTime: params.storyTime,
        actors: [params.actor.name],
        where: params.parsed.where,
        activity: 'investigate',
        outcome: 'progress',
        interactionMode: 'solo',
        summary: params.parsed.inferred.summary,
        isSecret: true,
        lifecycle: 'occurred',
        surfacingChannel: 'none',
        origin: 'orbit',
      });
      newGrants.push({
        id: `${infFactId}_g_infer`,
        batchId: params.batchId,
        factId: infFactId,
        holder: params.actor.name,
        nature: 'inference',
        sourceType: 'INFERRED',
        path: [params.actor.name],
        hops: 0,
        credibility: 0.68,
        beliefText: params.parsed.inferred.summary,
        basisFactIds: validBasis,
        floor: params.floor,
        stamp: params.stamp,
        storyTime: params.storyTime,
      });
    }
  }

  // 代码层校验信息传播（vetSpreads）
  const vetted = vetSpreads(knowledge, params.actor.name, params.parsed.spreads, params.allowedSpreadReceivers);
  for (const sp of vetted.accepted) {
    const alreadyHolds = persistedGrants.some(
      (g) => g.holder === sp.to && g.factId === sp.factId && g.credibility >= sp.credibility,
    );
    if (alreadyHolds) continue;
    newGrants.push({
      id: `${sp.factId}_g_sp_${params.floor}_${sp.to}`,
      batchId: params.batchId,
      factId: sp.factId,
      holder: sp.to,
      nature: sp.nature,
      sourceType: sp.sourceType,
      sourceActor: sp.sourceActor,
      path: sp.path,
      hops: sp.hops,
      credibility: sp.credibility,
      ...(sp.beliefText ? { beliefText: sp.beliefText } : {}),
      floor: params.floor,
      stamp: params.stamp,
      storyTime: params.storyTime,
    });
  }

  // 演进人物离场状态与防停滞计数
  const prevCp = state.actorProfiles?.[params.actor.name] ?? {};
  const prevMove = state.moves.findLast((m) => m.who === params.actor.name);
  const isStalled =
    params.parsed.activity === 'wait' ||
    params.parsed.outcome === 'delayed' ||
    (prevMove !== undefined && prevMove.action === params.parsed.action);

  const prevUnresolved = [...(prevCp.unresolvedItems ?? params.actor.unresolvedItems ?? [])];
  let nextUnresolved = prevUnresolved;
  const completed = params.parsed.outcome === 'completed' ? params.parsed.completedItem : undefined;
  if (completed) nextUnresolved = nextUnresolved.filter(item => item !== completed);
  if (params.parsed.nextPlan && !nextUnresolved.includes(params.parsed.nextPlan)) {
    nextUnresolved = [params.parsed.nextPlan, ...nextUnresolved].slice(0, 4);
  }

  // 阶段结果只追加，快照继续保留推进前的任务。
  let task = prevCp.task;
  const { newTask, actedStage, lifecycle, outcome } = params.parsed;
  if (lifecycle === 'occurred') {
    if (!task || task.results.length === task.stages.length) {
      if (newTask && newTask.title !== task?.title) task = { ...newTask, results: [] };
    } else if (actedStage === task.stages[task.results.length]) {
      if (outcome === 'completed') {
        task = { ...task, results: [...task.results, factId], blockedBy: undefined };
      } else if (outcome === 'failed' || outcome === 'interrupted' || outcome === 'delayed') {
        task = { ...task, blockedBy: factId };
      } else if (outcome === 'progress') {
        task = { ...task, blockedBy: undefined };
      }
    }
  }

  const nextProfiles: Record<string, OrbitActorCheckpoint> = {
    ...(state.actorProfiles ?? {}),
    [params.actor.name]: {
      ...prevCp,
      place: params.parsed.where,
      goal: params.parsed.goalUpdate || prevCp.goal || params.actor.goal,
      nextPlan: params.parsed.nextPlan ?? (completed && completed === (prevCp.nextPlan ?? params.actor.nextPlan)
        ? nextUnresolved[0] ?? '' : prevCp.nextPlan ?? params.actor.nextPlan),
      unresolvedItems: nextUnresolved,
      task,
      lastActivity: params.parsed.activity,
      lastOutcome: params.parsed.outcome,
      lastActFloor: params.floor,
      waitFloors: params.parsed.waitFloors,
      staleCount: isStalled ? (prevCp.staleCount ?? 0) + 1 : 0,
      urgency:
        params.parsed.outcome === 'completed'
          ? Math.max(0, (prevCp.urgency ?? params.actor.urgency ?? 1) - 1)
          : params.parsed.outcome === 'interrupted' || params.parsed.outcome === 'failed'
          ? Math.min(3, (prevCp.urgency ?? params.actor.urgency ?? 1) + 1)
          : prevCp.urgency ?? params.actor.urgency ?? 1,
    },
  };

  // 若该角色本身是手动建档角色（存在于 state.actors），同步其地点与目标
  const nextManualActors = state.actors.map((a) =>
    a.name === params.actor.name
      ? {
          ...a,
          place: params.parsed.where,
          goal: params.parsed.goalUpdate || a.goal,
          lastActivity: params.parsed.activity,
          lastOutcome: params.parsed.outcome,
          lastActFloor: params.floor,
        }
      : a,
  );

  // 更新关系网变化
  const nextRelations = [...(state.relations ?? [])];
  if (params.parsed.relationDelta) {
    const { target, attitude, trustDelta = 0 } = params.parsed.relationDelta;
    const rIdx = nextRelations.findIndex((r) => r.from === params.actor.name && r.to === target);
    if (rIdx >= 0) {
      const cur = nextRelations[rIdx]!;
      nextRelations[rIdx] = {
        ...cur,
        attitude,
        trust: Math.max(-2, Math.min(2, cur.trust + trustDelta)),
        updatedFloor: params.floor,
      };
    } else {
      nextRelations.push({
        from: params.actor.name,
        to: target,
        attitude,
        trust: Math.max(-2, Math.min(2, trustDelta)),
        updatedFloor: params.floor,
      });
    }
  }

  const moveVisible =
    !params.parsed.isSecret &&
    params.parsed.lifecycle === 'occurred' &&
    params.parsed.surfacingChannel !== 'none';

  const move: Move = {
    time: params.storyTime,
    floor: params.floor,
    stamp: params.stamp,
    who: params.actor.name,
    where: params.parsed.where,
    action: params.parsed.action,
    witnesses,
    visible: moveVisible,
    factId,
  };

  let next: Orbit = {
    ...state,
    actors: nextManualActors,
    actorProfiles: nextProfiles,
    moves: [...state.moves, move],
    facts: nextFacts,
    grants: [...persistedGrants, ...newGrants],
    relations: nextRelations,
  };
  const plan = params.parsed.world;
  if (plan && !worldClocks(state).some(c => c.plan.region === plan.region &&
      c.plan.faction === plan.faction && (c.local < c.plan.stages.length || c.plan.stages[0] === plan.stages[0]))) {
    next = recordWorld(next, knowledge.allRoster ?? knowledge.actors, {
      floor: params.floor, stamp: params.stamp, batchId: params.batchId, storyTime: params.storyTime, origin: 'orbit',
    }, [{ root: 'world_' + factId, plan, step: 0, news: false }]);
  }
  return {
    state: next,
    fact,
    blockedSpreads: vetted.blockedReasons,
  };
}

/**
 * 删楼、重抽、编辑或分支校验：
 * 一旦发现某楼层不存在或指纹变化，立即回滚该楼层及之后的所有事件、知情边与人物演进快照，
 * 彻底杜绝「未来记忆」残留。
 */
export function rollbackOrbitToValidFloors(
  rawState: Orbit,
  stampAtFloor: (floor: number) => number,
  chatLength: number,
): { state: Orbit; rolledBack: boolean; cutFloor: number } {
  const state = normalizeOrbitState(rawState, rawState.chatKey);
  const persistedFacts = (state.facts ?? []).filter((f) => f.origin !== 'starmem');
  const persistedGrants = (state.grants ?? []).filter((g) => g.batchId !== 'starmem_seed');
  const snapshots = state.snapshots ?? [];

  let cutFloor = Infinity;
  for (const snap of snapshots) {
    if (snap.floor >= chatLength || stampAtFloor(snap.floor) !== snap.stamp) {
      cutFloor = Math.min(cutFloor, snap.floor);
    }
  }
  for (const f of persistedFacts) {
    if (f.confirmedFloor !== undefined && (f.confirmedFloor >= chatLength ||
        (f.confirmedStamp !== undefined && stampAtFloor(f.confirmedFloor) !== f.confirmedStamp))) {
      cutFloor = Math.min(cutFloor, f.confirmedFloor);
    }
    if (f.floor >= chatLength || stampAtFloor(f.floor) !== f.stamp) {
      cutFloor = Math.min(cutFloor, f.floor);
    }
  }
  for (const m of state.moves) {
    if (m.floor >= chatLength || stampAtFloor(m.floor) !== m.stamp) {
      cutFloor = Math.min(cutFloor, m.floor);
    }
  }

  const nextStart = Math.min(state.start, chatLength);
  if (!Number.isFinite(cutFloor)) {
    if (nextStart !== state.start) {
      return { state: { ...state, start: nextStart }, rolledBack: true, cutFloor: chatLength };
    }
    return { state, rolledBack: false, cutFloor: -1 };
  }

  // 取第一个失效楼层对应快照的「推演前检查点」精确恢复人物档案与关系网
  const firstInvalidSnap = snapshots.find((s) => s.floor >= cutFloor);
  let restoredProfiles = state.actorProfiles ?? {};
  let restoredRelations = (state.relations ?? []).filter((r) => r.updatedFloor < cutFloor);
  let restoredLastFloor =
    state.lastProcessedFloor !== undefined && state.lastProcessedFloor < cutFloor
      ? state.lastProcessedFloor
      : undefined;
  let restoredLastHash = restoredLastFloor !== undefined ? state.lastProcessedHash : undefined;

  if (firstInvalidSnap) {
    restoredProfiles = {};
    for (const [k, v] of Object.entries(firstInvalidSnap.actorProfiles)) {
      restoredProfiles[k] = { ...v, ...(v.unresolvedItems ? { unresolvedItems: [...v.unresolvedItems] } : {}) };
    }
    restoredRelations = firstInvalidSnap.relations.map((r) => ({ ...r }));
    restoredLastFloor = firstInvalidSnap.lastProcessedFloor;
    restoredLastHash = firstInvalidSnap.lastProcessedHash;
  } else {
    const cleaned: Record<string, OrbitActorCheckpoint> = {};
    for (const [k, v] of Object.entries(restoredProfiles)) {
      if ((v.lastActFloor ?? -1) < cutFloor) cleaned[k] = v;
    }
    restoredProfiles = cleaned;
  }

  const validFacts = persistedFacts
    .filter((f) => f.floor < cutFloor && stampAtFloor(f.floor) === f.stamp)
    .map((f) =>
      f.confirmedFloor !== undefined && f.confirmedFloor >= cutFloor
        ? { ...f, lifecycle: 'occurred' as const, confirmedFloor: undefined, confirmedStamp: undefined }
        : f,
    );
  const validFactIdSet = new Set(validFacts.map((f) => f.id));
  const validGrants = persistedGrants.filter(
    (g) => g.floor < cutFloor && (validFactIdSet.has(g.factId) || g.factId.startsWith('stm_k_')) && stampAtFloor(g.floor) === g.stamp,
  );
  const validMoves = state.moves.filter((m) => m.floor < cutFloor && stampAtFloor(m.floor) === m.stamp);
  const validSnapshots = snapshots.filter((s) => s.floor < cutFloor && stampAtFloor(s.floor) === s.stamp);

  return {
    rolledBack: true,
    cutFloor,
    state: {
      ...state,
      start: nextStart,
      actorProfiles: restoredProfiles,
      relations: restoredRelations,
      moves: validMoves,
      facts: validFacts,
      grants: validGrants,
      snapshots: validSnapshots,
      lastProcessedFloor: restoredLastFloor,
      lastProcessedHash: restoredLastHash,
      lastSurfacedFactIds: (state.lastSurfacedFactIds ?? []).filter((id) => validFactIdSet.has(id)),
    },
  };
}

/** 一键撤回最近一轮推演批次（恢复推演前快照） */
export function undoLastOrbitBatch(rawState: Orbit): { state: Orbit; undone: boolean; batchId?: string } {
  const state = normalizeOrbitState(rawState, rawState.chatKey);
  const snapshots = state.snapshots ?? [];
  const lastSnap = snapshots.at(-1);
  if (!lastSnap) {
    if (!state.moves.length && !(state.facts ?? []).some((f) => f.origin !== 'starmem')) {
      return { state, undone: false };
    }
    // 无快照的老记录退回最后一条
    const lastFact = (state.facts ?? []).filter((f) => f.origin !== 'starmem').at(-1);
    const dropBatch = lastFact?.batchId;
    const facts = (state.facts ?? []).filter((f) => (dropBatch ? f.batchId !== dropBatch : f !== lastFact));
    const validIds = new Set(facts.map((f) => f.id));
    return {
      undone: true,
      batchId: dropBatch,
      state: {
        ...state,
        moves: state.moves.slice(0, -1),
        facts,
        grants: (state.grants ?? []).filter((g) => g.batchId !== dropBatch && (validIds.has(g.factId) || g.factId.startsWith('stm_k_'))),
      },
    };
  }

  const batchId = lastSnap.batchId;
  const persistedFacts = (state.facts ?? []).filter((f) => f.origin !== 'starmem' && f.batchId !== batchId);
  const validIds = new Set(persistedFacts.map((f) => f.id));
  const persistedGrants = (state.grants ?? []).filter(
    (g) => g.batchId !== 'starmem_seed' && g.batchId !== batchId && (validIds.has(g.factId) || g.factId.startsWith('stm_k_')),
  );

  return {
    undone: true,
    batchId,
    state: {
      ...state,
      time: lastSnap.time || state.time,
      actorProfiles: { ...lastSnap.actorProfiles },
      relations: lastSnap.relations.map((r) => ({ ...r })),
      moves: state.moves.slice(0, lastSnap.moveCount),
      facts: persistedFacts,
      grants: persistedGrants,
      snapshots: snapshots.slice(0, -1),
      lastProcessedFloor: lastSnap.lastProcessedFloor,
      lastProcessedHash: lastSnap.lastProcessedHash,
      lastSurfacedFactIds: (state.lastSurfacedFactIds ?? []).filter((id) => validIds.has(id)),
    },
  };
}

export function appendOrbitLog(rawState: Orbit, entry: Omit<OrbitRunLog, 'id' | 'at'> & { at?: string }): Orbit {
  const state = normalizeOrbitState(rawState, rawState.chatKey);
  const logs = [
    ...(state.logs ?? []),
    {
      ...entry,
      id: `log_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
      at: entry.at ?? new Date().toISOString(),
    },
  ].slice(-MAX_LOGS);
  return { ...state, logs };
}

/**
 * 兼容旧签名 `scenePrompt(moves)` 与新版 `scenePrompt(orbit, scene)`。
 */
export function scenePrompt(input: Move[] | Orbit, scene?: ForegroundSceneContext, currentFloor?: number): string {
  if (Array.isArray(input)) {
    return legacyScenePromptFromMoves(input);
  }
  const state = normalizeOrbitState(input);
  const fg =
    scene ??
    analyzeForegroundScene({
      location: state.stageLocation,
      storyTime: state.time,
      presentNames: state.presentNames,
    });
  const cues = selectOrbitSurfacingCues(state, fg, currentFloor);
  if (cues.length > 0) {
    return formatOrbitSurfacingPrompt(cues, { subordinateToOoc: fg.oocPresent });
  }
  return '';
}

// 仅供管理界面读取。不要把幕后内容写回星忆原始档案、摘要或向量索引。
export function orbitTimelineEvents(state: Orbit): StarMemTimelineEvent[] {
  return (state.facts ?? []).filter(f => f.origin !== 'starmem' && f.lifecycle !== 'candidate' &&
    !f.id.endsWith('_inf')).map(f => ({
    id: 'orbit:' + f.id, floor: f.floor, time: f.storyTime, location: f.where,
    present: [...f.actors], summary: f.summary, cause: '', effect: '',
  }));
}
