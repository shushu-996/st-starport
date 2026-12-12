import { signal } from '@preact/signals';
import type { CastKind } from '../../core/illust';

export type DrawFold = 'style' | 'backend' | 'layout' | 'director' | 'memory';

/** 面板实例持有一份临时草稿。子页可以卸载配图台，但不让草稿进入设置、元数据或存档。 */
export function createDrawDraft() {
  return {
    pickedFloor: signal(-1),
    manualOpen: signal(false),
    manualMode: signal<'zh-director' | 'en-tags'>('zh-director'),
    manualCast: signal<CastKind>('char'),
    manualInput: signal(''),
    expanded: new Set<DrawFold>(),
  };
}
export type DrawDraft = ReturnType<typeof createDrawDraft>;

export function drawSession(previous: DrawSession | undefined, avatar: string | undefined, groupId: string | undefined,
  currentChatId: string | undefined, chatId: string | undefined): DrawSession {
  const key = JSON.stringify([avatar, groupId, currentChatId, chatId]);
  return previous?.key === key ? previous : { key, draft: createDrawDraft() };
}
export type DrawSession = { key: string; draft: DrawDraft };
