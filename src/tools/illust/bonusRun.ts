import { imageOrderPendingHint } from '../../core/imageOrder';
import { naiUnconfirmedHint } from '../../core/naiTransport';
import { stripBaiBaiImageLines, type BonusIllustrationMeta, type BonusThemePreset, type DirectorScenePlan } from '../../core/illust';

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

// 同一次任务在每张图生成和回写前都要检查楼层。仅复用该任务最近一对原文的纯文本投影，
// 不保存校验结论；切聊天、编辑正文、切换 Swipe 仍逐次校验。
const taskProjections = new WeakMap<IllustrationTarget, {
  before: string; after: string; oldStory: string; newStory: string;
}>();

function sameIllustrationText(target: IllustrationTarget, after: unknown): boolean {
  const before = target.text;
  if (before === after) return true;
  if (typeof before !== 'string' || typeof after !== 'string') return false;
  let pair = taskProjections.get(target);
  if (!pair || pair.before !== before || pair.after !== after) {
    pair = { before, after, oldStory: stripBaiBaiImageLines(before), newStory: stripBaiBaiImageLines(after) };
    if (before.length + after.length <= 131072) taskProjections.set(target, pair);
  }
  const { oldStory, newStory } = pair;
  if (oldStory === newStory) return true;
  // R3 追加画集盲盒前会执行 trimEnd()。已有盲盒时，仅末行插图被移走才会再次裁掉正文尾空白。
  if (after === newStory || !after.endsWith('</bonus></bbi_image>') || oldStory.trimEnd() !== newStory) return false;
  if (!before.endsWith('</bonus></bbi_image>')) return true;
  const sceneBeforeBonus = /<\/size><\/bbi_image>(?:\n{1,2}<bbi_image>[^\r\n]+<\/bonus><\/bbi_image>)+$/;
  return sceneBeforeBonus.test(before) && !sceneBeforeBonus.test(after);
}

export function stillOnIllustrationTarget(room: Room, start: IllustrationTarget): boolean {
  const now = captureIllustrationTarget(room, start.floor);
  return !!now.msg && start.msg === now.msg && start.chat === now.chat && start.entity === now.entity &&
    start.swipe === now.swipe && sameIllustrationText(start, now.text);
}

export interface BonusResult {
  requested: number;
  cards: BonusIllustrationMeta[];
  summary: string;
}

type Outcome = 'director' | 'missing' | 'mismatch' | 'failed' | 'unconfirmed' | 'orderPending' | 'stopped' | BonusIllustrationMeta;
const labels = { director: '分镜请求失败', missing: '未返回对应分镜', mismatch: '画面与主题不符', failed: '绘制失败', unconfirmed: '暂未收到图片', orderPending: '已接单，未回成品', stopped: '已停止' };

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
      if (state !== 'orderPending') retry.push(t);
      grouped.set(label, [...(grouped.get(label) ?? []), t.name]);
    }
    const requested = this.themes.length;
    const uncertain = grouped.get(labels.unconfirmed)?.length ?? 0;
    const orderPending = grouped.get(labels.orderPending)?.length ?? 0;
    const summary = orderPending === requested && requested > 0 ? imageOrderPendingHint
      : uncertain === requested && requested > 0 ? naiUnconfirmedHint
      : [
          `盲盒完成 ${cards.length}/${requested} 张`,
          ...[...grouped].map(([label, names]) => label + '：' + names.join('、')),
          ...(orderPending ? ['已接单的图不重试，请查看该站的生图记录'] : uncertain ? ['请先查看生图记录'] : []),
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
