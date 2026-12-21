import { computeStarMemVectorHash } from './starmem';
import type {
  Move,
  Orbit,
  OrbitChatFloorInput,
  OrbitFact,
  OrbitGrant,
  OrbitSurfacingCue,
} from './orbitTypes';

const PLACE_UNKNOWN_RE = /^(?:地点未明|未知|不明|某处|未明|unknown)$/i;

const LOCKED_OR_PRIVATE_RE =
  /(?:反锁|锁上房门|插上门闩|关紧房门|屏退左右|四下无人|密室|卧房|寝殿|闺房|浴桶|沐浴|熟睡|沉睡|相拥而眠|被窝)/;

const HIGH_TENSION_RE =
  /(?:激战|厮杀|追杀|刀剑相向|生死一线|命悬一线|千钧一发|爆炸|坍塌|围攻|血战)/;

const OOC_DIRECTIVE_RE = /(?:\(\s*ooc[:：\s]|（\s*ooc[:：\s]|【\s*(?:ooc|导演|系统指令)[:：\s])/i;

/**
 * 剥离思考块、状态栏、HTML 样式/注释与代码块，只保留纯叙事正文，
 * 用于幂等指纹计算、在场人物识别与回流回声检测。
 */
export function stripOrbitNonStoryMarkup(raw: string): string {
  if (!raw) return '';
  return raw
    .replace(/<(?:think|thinking|thought|status|statusbar|memory|summary)\b[^>]*>[\s\S]*?<\/(?:think|thinking|thought|status|statusbar|memory|summary)>/gi, ' ')
    .replace(/<!--[\s\S]*?-->/g, ' ')
    .replace(/<(?:style|script)\b[^>]*>[\s\S]*?<\/(?:style|script)>/gi, ' ')
    .replace(/```[\s\S]*?```/g, ' ')
    .replace(/<[^>]{1,240}>/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

export function isNonStoryFloor(raw: string): boolean {
  const clean = stripOrbitNonStoryMarkup(raw);
  if (!clean) return true;
  const withoutOoc = clean
    .replace(/\(\s*ooc[:：][\s\S]*?\)/gi, '')
    .replace(/（\s*ooc[:：][\s\S]*?）/gi, '')
    .replace(/^【\s*(?:ooc|系统提示|测试指令)[:：][\s\S]*?】$/i, '')
    .trim();
  return withoutOoc.length === 0;
}

export function computeOrbitNarrativeHash(raw: string): number {
  const clean = stripOrbitNonStoryMarkup(raw);
  return clean ? computeStarMemVectorHash(clean) : 0;
}

export function isKnownLocation(loc?: string): boolean {
  const t = String(loc ?? '').trim();
  return Boolean(t) && !PLACE_UNKNOWN_RE.test(t);
}

// 使用地点路径的首段。两座城里同名的码头不能互相见证。
export function worldRegion(place: string): string {
  return place.trim().split(/[·・/＞>]/)[0].trim();
}

function splitLocationParts(loc: string): string[] {
  return loc
    .trim()
    .split(/[·・/\->＞、，,\s]+/)
    .map((s) => s.trim())
    .filter((s) => s.length >= 2 && !PLACE_UNKNOWN_RE.test(s));
}

export function sameExactLocation(a?: string, b?: string): boolean {
  if (!isKnownLocation(a) || !isKnownLocation(b)) return false;
  const na = String(a).trim();
  const nb = String(b).trim();
  if (na === nb) return true;
  const pa = splitLocationParts(na);
  const pb = splitLocationParts(nb);
  if (pa.length > 1 && pb.length > 1 && pa.slice(0, -1).join('/') !== pb.slice(0, -1).join('/')) return false;
  const leafA = pa.at(-1) ?? na;
  const leafB = pb.at(-1) ?? nb;
  return leafA.length >= 2 && leafA === leafB;
}

export function sameLocationOrRegion(a?: string, b?: string): boolean {
  if (!isKnownLocation(a) || !isKnownLocation(b)) return false;
  if (sameExactLocation(a, b)) return true;
  const na = String(a).trim();
  const nb = String(b).trim();
  if (na.length >= 2 && nb.length >= 2 && (na.includes(nb) || nb.includes(na))) return true;
  const pa = splitLocationParts(na);
  const pb = splitLocationParts(nb);
  if (pa.length > 0 && pb.length > 0 && pa[0] === pb[0]) return true;
  return false;
}

/** 净化秘密行动的表面可观察痕迹，确保绝不泄露行动人姓名 */
export function scrubSecretClue(clue: string | undefined, secretActors: string[]): string {
  let text = String(clue ?? '').replace(/\s+/g, ' ').trim();
  if (!text) return '';
  for (const name of secretActors) {
    const cleanName = name.trim();
    if (cleanName.length >= 2 && text.includes(cleanName)) {
      text = text.replaceAll(cleanName, '有人');
    }
  }
  return text.slice(0, 100);
}

export interface ForegroundSceneContext {
  location: string;
  storyTime: string;
  userName: string;
  presentNames: string[];
  lockedOrPrivate: boolean;
  highTension: boolean;
  oocPresent: boolean;
  recentProse: string;
}

export function analyzeForegroundScene(opts: {
  location?: string;
  storyTime?: string;
  userName?: string;
  presentNames?: string[];
  recentFloors?: OrbitChatFloorInput[];
}): ForegroundSceneContext {
  const floors = (opts.recentFloors ?? []).slice(-2);
  const rawCombined = floors.map((f) => f.mes || '').join('\n');
  const recentProse = floors.map((f) => stripOrbitNonStoryMarkup(f.mes || '')).filter(Boolean).join('\n');
  return {
    location: String(opts.location ?? '').trim(),
    storyTime: String(opts.storyTime ?? '').trim(),
    userName: String(opts.userName ?? '').trim(),
    presentNames: [...new Set((opts.presentNames ?? []).map((n) => n.trim()).filter(Boolean))],
    lockedOrPrivate: LOCKED_OR_PRIVATE_RE.test(recentProse),
    highTension: HIGH_TENSION_RE.test(recentProse),
    oocPresent: OOC_DIRECTIVE_RE.test(rawCombined),
    recentProse,
  };
}

/**
 * 将已到达触发楼层的「推演候选（candidate）」升级为「已发生事实（occurred）」，
 * 未到时机的候选继续保持 candidate，绝不提前泄露到正文。
 */
export function promoteReadyCandidates(state: Orbit, currentFloor: number): Orbit {
  const facts = state.facts ?? [];
  if (!facts.some((f) => f.lifecycle === 'candidate' && f.triggerAfterFloor !== undefined && currentFloor >= f.triggerAfterFloor)) {
    return state;
  }
  const nextFacts = facts.map((f) => {
    if (f.lifecycle === 'candidate' && f.triggerAfterFloor !== undefined && currentFloor >= f.triggerAfterFloor) {
      return { ...f, lifecycle: 'occurred' as const };
    }
    return f;
  });
  return { ...state, facts: nextFacts };
}

function extractEchoTokens(text: string): string[] {
  const clean = text.replace(/[^\u4e00-\u9fa5A-Za-z0-9]/g, ' ');
  const tokens = new Set<string>();
  for (const part of clean.split(/\s+/)) {
    if (part.length >= 2 && part.length <= 6) {
      tokens.add(part);
    } else if (part.length > 6) {
      for (let i = 0; i <= part.length - 2 && tokens.size < 16; i += 2) {
        tokens.add(part.slice(i, i + 2));
      }
    }
  }
  return [...tokens];
}

/**
 * 检查上一轮已注入的可观察线索是否已被新生成的正文采纳/确认。
 * 一旦正文呼应（例如返场人物开口行动、来信/传闻/痕迹在正文出现），
 * 状态转为 `confirmed`，后续不再重复注入，同时由星忆自身从正文中自然归档。
 */
export function reconcileConfirmedEvents(
  state: Orbit,
  opts: { currentFloor: number; stamp?: number; presentNames: string[]; latestAiProse: string },
): Orbit {
  const facts = state.facts ?? [];
  const surfacedSet = new Set(state.lastSurfacedFactIds ?? []);
  const prose = stripOrbitNonStoryMarkup(opts.latestAiProse);
  if (!facts.length || !prose || !surfacedSet.size) return state;

  const presentSet = new Set(opts.presentNames.map((n) => n.trim()).filter(Boolean));
  let changed = false;

  const nextFacts = facts.map((fact) => {
    if (fact.lifecycle !== 'occurred' || !surfacedSet.has(fact.id)) return fact;
    const actorMentioned = fact.actors.some((a) => a.length >= 2 && prose.includes(a));
    const actorReturnedOnStage = fact.actors.some((a) => presentSet.has(a)) && actorMentioned;
    const clueSource = fact.isSecret ? (fact.visibleClue ?? '') : fact.summary;
    const tokens = extractEchoTokens(clueSource).filter((t) => !fact.actors.includes(t));
    const hitCount = tokens.filter((t) => prose.includes(t)).length;

    const confirmed =
      actorReturnedOnStage ||
      (actorMentioned && hitCount >= 1) ||
      (fact.isSecret && hitCount >= 2) ||
      ((fact.world || fact.surfacingChannel === 'environment') && hitCount >= 2);

    if (!confirmed) return fact;
    changed = true;
    return {
      ...fact,
      lifecycle: 'confirmed' as const,
      confirmedFloor: opts.currentFloor,
      confirmedStamp: opts.stamp,
    };
  });

  if (!changed) return state;
  const remainingSurfaced = (state.lastSurfacedFactIds ?? []).filter((id) =>
    nextFacts.some((f) => f.id === id && f.lifecycle !== 'confirmed'),
  );
  return { ...state, facts: nextFacts, lastSurfacedFactIds: remainingSurfaced };
}

/**
 * 按当前场景、时间、地点、在场人物、门锁私密度与事件生命周期筛选可回流线索（0 次模型调用）。
 *
 * 铁律：
 * 1. `candidate`（推演候选）与 `confirmed`（正文已确认）绝不注入；
 * 2. 绝不直接塞入完整后台日志（最多 3 条精炼线索，总长严格受控）；
 * 3. `isSecret` 隐藏事件绝不暴露真凶与隐秘内容，仅在同地点存在 `visibleClue` 时显现表面痕迹。
 */
export function selectOrbitSurfacingCues(
  state: Orbit,
  scene: ForegroundSceneContext,
  currentFloor = Infinity,
  maxCues = 3,
): OrbitSurfacingCue[] {
  const facts = (state.facts ?? []).filter(
    (f) =>
      f.origin !== 'starmem' &&
      (f.lifecycle === 'occurred' || (f.world && f.lifecycle === 'confirmed')) &&
      currentFloor >= (f.triggerAfterFloor ?? f.floor),
  );
  if (!facts.length) return [];

  const grants = state.grants ?? [];
  const presentSet = new Set(scene.presentNames);
  const seenWorld = new Set<string>();
  const candidates: Array<{ score: number; cue: OrbitSurfacingCue }> = [];

  for (let idx = facts.length - 1; idx >= 0; idx--) {
    const fact = facts[idx]!;
    const recencyBonus = Math.max(0, 10 - (facts.length - 1 - idx));
    const primaryActor = fact.actors[0] || '某人';

    // 1. 秘密事件：严禁泄露真凶与秘密真相，仅在同地点存在表面痕迹时回流痕迹
    if (fact.isSecret) {
      const safeClue = scrubSecretClue(fact.visibleClue, fact.actors);
      if (safeClue && sameLocationOrRegion(fact.where, scene.location)) {
        const exact = sameExactLocation(fact.where, scene.location);
        candidates.push({
          score: (exact ? 82 : 64) + recencyBonus,
          cue: {
            factId: fact.id,
            channel: 'environment',
            lifecycle: fact.lifecycle,
            actor: '未知来源',
            where: fact.where,
            text: `${fact.where}留有可观察痕迹（勿点破幕后之人）：${safeClue}`,
            isSecretTrace: true,
          },
        });
      }
      continue;
    }

    if (fact.world) {
      if (worldRegion(scene.location) !== worldRegion(fact.where) || seenWorld.has(fact.world.root)) continue;
      seenWorld.add(fact.world.root);
      if (fact.lifecycle === 'confirmed') continue;
      if (scene.lockedOrPrivate || scene.highTension || fact.surfacingChannel === 'none') continue;
      candidates.push({
        score: 76 + recencyBonus,
        cue: {
          factId: fact.id, channel: fact.world.news ? 'rumor' : 'environment', lifecycle: fact.lifecycle,
          actor: fact.where, where: fact.where, text: fact.where + '近期动态：' + fact.summary,
        },
      });
      continue;
    }

    // 2. 人物返场（在场人物刚经历过离场事件）
    const returnedActor = fact.actors.find((a) => presentSet.has(a));
    if (returnedActor) {
      candidates.push({
        score: 95 + recencyBonus,
        cue: {
          factId: fact.id,
          channel: 'reunion',
          lifecycle: fact.lifecycle,
          actor: returnedActor,
          where: fact.where,
          text: `在场的${returnedActor}此前在${fact.where}：${fact.summary}`,
        },
      });
      continue;
    }

    // 3. 信件 / 远程传讯（目标为玩家或当前在场人物，且非激烈厮杀中）
    if (
      fact.surfacingChannel === 'letter' &&
      !scene.highTension &&
      (!fact.targetActor ||
        fact.targetActor === scene.userName ||
        presentSet.has(fact.targetActor))
    ) {
      const receiver = fact.targetActor || scene.userName || '当前场景';
      candidates.push({
        score: 88 + recencyBonus,
        cue: {
          factId: fact.id,
          channel: 'letter',
          lifecycle: fact.lifecycle,
          actor: primaryActor,
          where: fact.where,
          text: `来自${primaryActor}（${fact.where}）寄达${receiver}的传讯/信件：${fact.summary}`,
        },
      });
      continue;
    }

    // 4. 在场人物耳闻的传闻或失真流言（使用该在场人物持有的 beliefText）
    if (!scene.highTension) {
      const holderGrant: OrbitGrant | undefined = grants.find(
        (g) =>
          g.factId === fact.id &&
          presentSet.has(g.holder) &&
          !fact.actors.includes(g.holder) &&
          g.nature !== 'secret',
      );
      if (holderGrant) {
        const heard = (holderGrant.beliefText || fact.summary).trim();
        const isDistorted = holderGrant.nature === 'rumor' || holderGrant.sourceType === 'RUMOR_FALSE';
        const tag = isDistorted ? '未必属实的传闻' : '转述消息';
        candidates.push({
          score: 80 + recencyBonus,
          cue: {
            factId: fact.id,
            channel: 'rumor',
            lifecycle: fact.lifecycle,
            actor: primaryActor,
            where: fact.where,
            viaHolder: holderGrant.holder,
            isDistorted,
            text: `在场的${holderGrant.holder}知悉一条${tag}：${heard}`,
          },
        });
        continue;
      }
    }

    // 5. 同地点环境变化 / 顺路偶遇 / 市井风声
    const sameExact = sameExactLocation(fact.where, scene.location);
    const sameRegion = sameLocationOrRegion(fact.where, scene.location);

    if (sameExact && fact.surfacingChannel === 'environment') {
      candidates.push({
        score: 76 + recencyBonus,
        cue: {
          factId: fact.id,
          channel: 'environment',
          lifecycle: fact.lifecycle,
          actor: primaryActor,
          where: fact.where,
          text: `${fact.where}的近期变化：${fact.summary}`,
        },
      });
      continue;
    }

    const currentPlace = state.allRoster?.find(a => a.name === primaryActor)?.place
      || state.actorProfiles?.[primaryActor]?.place;
    if (sameExact && (!currentPlace || sameExactLocation(currentPlace, scene.location)) && !scene.lockedOrPrivate && !scene.highTension && (fact.surfacingChannel === 'encounter' || fact.activity !== 'wait')) {
      candidates.push({
        score: 72 + recencyBonus,
        cue: {
          factId: fact.id,
          channel: 'encounter',
          lifecycle: fact.lifecycle,
          actor: primaryActor,
          where: fact.where,
          text: `${primaryActor}眼下也在${fact.where}附近（${fact.summary}），仅在顺理成章时擦肩或照面。`,
        },
      });
      continue;
    }

    if (sameRegion && !scene.lockedOrPrivate && !scene.highTension && fact.surfacingChannel === 'rumor') {
      candidates.push({
        score: 62 + recencyBonus,
        cue: {
          factId: fact.id,
          channel: 'rumor',
          lifecycle: fact.lifecycle,
          actor: primaryActor,
          where: fact.where,
          text: `${fact.where}一带流传的风声：${fact.summary}`,
        },
      });
    }
  }

  candidates.sort((a, b) => b.score - a.score);
  const chosen: OrbitSurfacingCue[] = [];
  const seenActors = new Set<string>();
  for (const item of candidates) {
    if (chosen.length >= maxCues) break;
    // 同一角色最多占 1 条线索，避免单人刷屏
    if (item.cue.actor !== '未知来源' && seenActors.has(item.cue.actor) && candidates.length > maxCues) {
      continue;
    }
    chosen.push(item.cue);
    seenActors.add(item.cue.actor);
  }
  return chosen;
}

export function formatOrbitSurfacingPrompt(
  cues: OrbitSurfacingCue[],
  opts?: { subordinateToOoc?: boolean },
): string {
  if (!cues.length) return '';
  const header = (opts?.subordinateToOoc
    ? '【星轨·世界近况线索】完全服从玩家当前指令，不强行打断。'
    : '【星轨·可观察线索】不强迫相遇。') +
    '只写当前视角能感知的偶遇、传闻、来信或环境痕迹。没有自然传入现场的途径就完全省略。禁止切镜交代异地动态、用全知旁白补述或解释人物不知道什么。';
  const lines: string[] = [];
  let budget = 380;
  for (const c of cues) {
    const line = `- ${c.text}`.slice(0, 140);
    if (budget - line.length < 0 && lines.length > 0) break;
    lines.push(line);
    budget -= line.length;
  }
  return `${header}\n${lines.join('\n')}`;
}

/**
 * 兼容旧版 `scenePrompt(moves)` 调用签名：当直接传入 `Move[]` 时输出已勾选 `visible` 的精简线索。
 */
export function legacyScenePromptFromMoves(moves: Move[]): string {
  const visible = moves.filter((m) => m.visible).slice(-3);
  if (!visible.length) return '';
  return (
    '【星轨·可观察线索】只写当前视角能感知的痕迹，无法自然传入现场就省略，不切镜、不用旁白解释人物不知情。\n' +
    visible.map((m) => `${m.where} · ${m.who}：${m.action}`).join('\n')
  );
}
