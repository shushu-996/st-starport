import { signal } from '@preact/signals';
import { canLeaveCardLocalView, cardLocalLabel, type CardLocalView } from '../pages/CardLocalNav';
import type { ViewId, VoiceStudioTab } from '../views';

/** 只在当前对话右栏里走的路径。不要写入星航台的 detailStack，也不要顺便打开全局浮层。 */
export const dockTabs = [
  ['card', '本卡'], ['illust', '星绘'], ['voice', '星声'], ['memory', '星忆'], ['notebook', '手账'], ['flow', '数据'],
] as const satisfies readonly (readonly [ViewId, string])[];

export const dockChoices = [...dockTabs, ['orbit', '星轨'] as const];
const dockKey = 'starmap_tools:currentDockHidden';
const savedDock = typeof localStorage === 'undefined' ? null : localStorage.getItem(dockKey);
export const hiddenDock = signal(dockChoices.find(([id])=>id===savedDock)?.[0] ?? 'orbit');
export function hideDockChoice(id: string) {
  localStorage.setItem(dockKey, id);
  hiddenDock.value = dockChoices.find(([key])=>key===id)![0];
}
export function visibleDock() {
  return dockChoices.filter(([id]) => id !== hiddenDock.value);
}

const labels = {
  find: '找功能', all: '全部设置', edit: '编辑角色设定', greetings: '开场白',
  remarks: '备注与来源', manage: '角色卡管理', cover: '角色封面', rotation: '角色头像轮换',
  rules: '正则、脚本与依赖', worlds: '世界书', conversation: '预设与模型', appearance: '主题与聊天背景',
  noteIO: '手账备份与导入', display: '楼层与底栏统计', preview: '下一轮输入预览',
  ledger: '剧情台账', aid: '变量急救与快照', usage: '聊天用量', vars: '变量状态',
  notes: '小剧场备忘', quotes: '金句摘录', draw: '配图与角色库', roster: '绘图角色库', gallery: '角色画廊',
  original: '原卡资料', vibe: 'Vibe 参考图', memory: '星忆记忆档案',
};
const usageLabels = {
  cost: '花费明细', input: '输入明细', order: '实际发送顺序', item: '输入来源',
  output: '输出明细', time: '耗时分布', chat: '整份聊天用量', display: '楼层与底栏统计',
};
const variableLabels = {
  ledger: '剧情台账', aid: '楼层急救与快照', api: '解析方式与副 API', add: '写入变量', json: '原始 JSON',
};
export type UsageDetail = {
  id: 'usageDetail'; view: keyof typeof usageLabels; chat: string; round?: number; item?: string;
};
export type VariablesDetail = {
  id: 'varsDetail'; view: keyof typeof variableLabels; chat: string;
  scope: import('../../tools/vars/mvuControl').MvuEditScope; floor: number | null;
};
export type CurrentPage =
  | UsageDetail | VariablesDetail
  | { id: keyof typeof labels }
  | { id: 'pick'; field: '用户人设' | '对话预设' | '对话模型' | '角色配音' | '生图画风' | '界面美化' }
  | { id: 'local'; view: CardLocalView }
  | { id: 'voice'; tab: VoiceStudioTab };

export function currentTitle(p: CurrentPage): string {
  if (p.id === 'usageDetail') return usageLabels[p.view];
  if (p.id === 'varsDetail') return variableLabels[p.view];
  if (p.id === 'local') return cardLocalLabel(p.view);
  if (p.id === 'pick') return p.field === '用户人设' ? '我的人设' : p.field;
  if (p.id === 'voice') return ({ conn: '星声与朗读', voices: '音色库', cast: '群像配音', read: '朗读设置' })[p.tab];
  return labels[p.id];
}

export const currentStack = signal<readonly CurrentPage[]>([]);
export const openCardLocal = (view: CardLocalView) => openCurrent({ id: 'local', view });
// 进入、返回、同级替换、整栏关闭共用一次检查。调用者的副作用也必须等到允许离开后。
function navigate(commit: (stack: readonly CurrentPage[]) => void): boolean | Promise<boolean> {
  const stack = currentStack.peek();
  const apply = (ok: boolean) => {
    if (!ok || currentStack.peek() !== stack) return false;
    commit(stack);
    return true;
  };
  const answer = canLeaveCardLocalView();
  return typeof answer === 'boolean' ? apply(answer) : answer.then(apply);
}

export function openCurrent(page: CurrentPage) {
  return navigate(stack => {
    // 在查找结果的子页再次点九宫格，直接回到原来的查找，不反复叠相同的路径。
    const finder = page.id === 'find' ? stack.findLastIndex((p) => p.id === 'find') : -1;
    currentStack.value = finder < 0 ? [...stack, page] : stack.slice(0, finder + 1);
  });
}

/** Browse a sibling in place, keeping the opening list as the back target. */
export function replaceCurrent(expected: CurrentPage, page: CurrentPage, after?: () => void) {
  if (currentStack.peek().at(-1) !== expected) return false;
  return navigate(stack => {
    currentStack.value = [...stack.slice(0, -1), page];
    after?.();
  });
}

export function backCurrent() {
  return navigate(stack => { currentStack.value = stack.slice(0, -1); });
}

export function resetCurrent(after?: () => void) {
  return navigate(stack => {
    if (stack.length) currentStack.value = [];
    after?.();
  });
}
