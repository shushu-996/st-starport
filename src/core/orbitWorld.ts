import type { Actor, Orbit, OrbitFact, OrbitGrant, OrbitWorldPlan } from './orbitTypes';
import { isKnownLocation, worldRegion } from './orbitSurfacing';


export function validWorldPlan(p: OrbitWorldPlan): boolean {
  return isKnownLocation(worldRegion(p.region)) && p.stages.length > 0 &&
    p.stages.every(s => s.trim()) && new Set(p.stages).size === p.stages.length &&
    Number.isSafeInteger(p.interval) && p.interval > 0 &&
    (!p.destination || (isKnownLocation(worldRegion(p.destination)) &&
      worldRegion(p.destination) !== worldRegion(p.region) && Number.isSafeInteger(p.delay) && p.delay > 0));
}

export function worldClocks(state: Orbit) {
  const clocks = new Map<string, { root: OrbitFact; plan: OrbitWorldPlan; local: number; news: number }>();
  for (const fact of state.facts ?? []) {
    const w = fact.world;
    if (!w) continue;
    if (w.plan) clocks.set(w.root, { root: fact, plan: w.plan, local: 0, news: 0 });
    const clock = clocks.get(w.root)!;
    if (w.news) clock.news++;
    else clock.local++;
  }
  return [...clocks.values()];
}

export function worldDue(state: Orbit, elapsed: (root: OrbitFact, unit: OrbitWorldPlan['unit']) => number) {
  return worldClocks(state).flatMap(({ root, plan, local, news }) => {
    if (local === plan.stages.length && (!plan.destination || news === local)) return [];
    const now = elapsed(root, plan.unit);
    const due = [];
    for (let step = 0; step < plan.stages.length; step++) {
      const at = step * plan.interval;
      if (at > now) break;
      if (step >= local) due.push({ root: root.id, plan, step, news: false, at });
      if (plan.destination && step >= news && at + plan.delay <= now)
        due.push({ root: root.id, plan, step, news: true, at: at + plan.delay });
    }
    return due.sort((a, b) => a.at - b.at);
  });
}

export function recordWorld(state: Orbit, roster: Actor[], batch: Pick<OrbitFact, 'floor' | 'stamp' | 'batchId' | 'storyTime' | 'origin'>,
  entries: { root: string; plan: OrbitWorldPlan; step: number; news: boolean }[]): Orbit {
  const facts = [...state.facts ?? []];
  const grants = [...state.grants ?? []];
  for (const { root, plan, step, news } of entries) {
    const id = !step && !news ? root : root + (news ? '_news_' : '_step_') + step;
    const where = news ? plan.destination : plan.region;
    const change = (plan.faction ? plan.faction + ' · ' : '') + plan.stages[step];
    const summary = news ? '从' + plan.region + '传来消息：' + change : change;
    facts.push({
      ...batch, id, where, summary, actors: [], activity: 'work', interactionMode: 'solo',
      outcome: step + 1 === plan.stages.length ? 'completed' : 'progress',
      isSecret: false, lifecycle: 'occurred', surfacingChannel: news ? 'rumor' : 'environment',
      world: { root, step, news, ...(id === root ? { plan } : {}) },
    });
    for (const actor of roster) {
      if (worldRegion(actor.place) !== worldRegion(where)) continue;
      const grant: OrbitGrant = {
        id: id + '_g_' + actor.name, batchId: batch.batchId, factId: id, holder: actor.name,
        nature: news ? 'rumor' : 'fact', sourceType: news ? 'HEARSAY' : 'WITNESS',
        path: [where, actor.name], hops: news ? 1 : 0, credibility: news ? 0.65 : 1,
        floor: batch.floor, stamp: batch.stamp, storyTime: batch.storyTime,
      };
      grants.push(grant);
    }
  }
  return { ...state, facts, grants };
}
