import type { BonusIllustrationMeta, BonusThemePreset, DirectorScenePlan } from '../../core/illust';

// A room may reuse its chat array as well as its floor numbers across swipes and chats.
// Snapshot values, not the mutable room. The actual message must still be the same too.
type Room = {
  chat?: Array<{ mes?: unknown; swipe_id?: number }>;
  chatId?: unknown;
  groupId?: unknown;
  characterId?: unknown;
  getCurrentChatId?: () => unknown;
};
export function captureIllustrationTarget(room: Room, floor: number) {
  const msg = room.chat?.[floor];
  return {
    floor,
    msg,
    chat: String(room.getCurrentChatId?.() ?? room.chatId ?? ''),
    entity: room.groupId != null ? 'g:' + room.groupId : 'c:' + (room.characterId ?? ''),
    swipe: msg?.swipe_id ?? 0,
    text: msg?.mes,
  };
}

export type IllustrationTarget = ReturnType<typeof captureIllustrationTarget>;
export function stillOnIllustrationTarget(room: Room, start: IllustrationTarget): boolean {
  const now = captureIllustrationTarget(room, start.floor);
  return !!now.msg && start.msg === now.msg && start.chat === now.chat && start.entity === now.entity &&
    start.swipe === now.swipe && start.text === now.text;
}

export interface BonusResult {
  requested: number;
  cards: BonusIllustrationMeta[];
  summary: string;
}

type Outcome = 'director' | 'missing' | 'mismatch' | 'failed' | 'stopped' | BonusIllustrationMeta;
const labels = { director: '分镜请求失败', missing: '未返回对应分镜', mismatch: '画面与主题不符', failed: '绘制失败', stopped: '已停止' };

// Each requested ID gets exactly one outcome. Don't count story illustrations or
// concurrent cards simply because they appeared on the same floor.
export class BonusBatch {
  private readonly outcomes = new Map<string, Outcome>();
  readonly themes: BonusThemePreset[];

  constructor(themes: readonly BonusThemePreset[]) {
    this.themes = [...new Map(themes.map(t => [t.id, t])).values()];
  }

  record(id: string, outcome: Outcome) {
    this.outcomes.set(id, outcome);
  }

  missingExcept(assigned: readonly (BonusThemePreset | null)[]) {
    const ids = new Set(assigned.map(t => t?.id));
    for (const t of this.themes) if (!ids.has(t.id)) this.record(t.id, 'missing');
  }

  result(stopped = false) {
    const retry: BonusThemePreset[] = [];
    const cards: BonusIllustrationMeta[] = [];
    const grouped = new Map<string, string[]>();
    for (const t of this.themes) {
      const state = this.outcomes.get(t.id) ?? (stopped ? 'stopped' : 'failed');
      if (typeof state !== 'string') {
        cards.push(state);
        continue;
      }
      const label = labels[state];
      retry.push(t);
      grouped.set(label, [...(grouped.get(label) ?? []), t.name]);
    }
    const requested = this.themes.length;
    const summary = [
      `盲盒完成 ${cards.length}/${requested} 张`,
      ...[...grouped].map(([label, names]) => label + '：' + names.join('、')),
    ].join('。');
    return { requested, cards, summary, retry };
  }
}

// Compare the editable drawing fields against what the editor actually showed.
// Auto-filled slot aliases, layout, caption or whitespace changes aren't opt-outs.
export function bonusPromptChanged(original: DirectorScenePlan, form: DirectorScenePlan): boolean {
  const clean = (value?: string) => (value ?? '').trim().replace(/\s+/g, ' ');
  const subjects = (plan: DirectorScenePlan) => (plan.presentCharacters ?? [])
    .map(c => [clean(c.name), clean(c.dynamicTags), clean(c.nl), c.form ?? ''])
    .filter(fields => fields.some(Boolean));
  const fields = (p: DirectorScenePlan, initial: boolean) => [
    p.cast, clean(p.sceneTags), clean(p.interactionTags), clean(p.nlSummary),
    clean(p.charDynamicTags || (initial ? p.presentCharacters?.[0]?.dynamicTags : '')),
    clean(p.userDynamicTags || (initial ? p.presentCharacters?.[1]?.dynamicTags : '')),
    subjects(p),
  ];
  return JSON.stringify(fields(original, true)) !== JSON.stringify(fields(form, false));
}
