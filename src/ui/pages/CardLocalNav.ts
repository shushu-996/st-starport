/** 只有右侧「当前对话」提供此上下文。全局工具箱、独立窗口仍走自己的导航。 */
import { createContext } from 'preact';
import { confirmText } from '../../st/st';
import { useContext, useLayoutEffect, useRef } from 'preact/hooks';
import { searchHandlesEscape } from '../SearchField';
import type { IllustStudioTab, VoiceStudioTab } from '../views';
import type { RegexScope } from '../../tools/studio/regexHub';

export type CardLocalView =
  | { kind: 'preset'; name?: string; tab?: 'manage' | 'params' | 'stitch'; field?: 'context' | 'reply' }
  | { kind: 'world'; name?: string }
  | { kind: 'theme'; name: string }
  | { kind: 'personas'; id?: string }
  | { kind: 'persona-new'; forCard?: string; forChat?: string }
  | { kind: 'persona-avatar-rotation'; id: string }
  | { kind: 'regex'; scope?: RegexScope; id?: string }
  | { kind: 'illust'; tab?: IllustStudioTab }
  | { kind: 'voice'; tab?: VoiceStudioTab }
  | { kind: 'scripts' | 'plugins' | 'models' | 'looks' | 'backgrounds' };

export interface LocalNavigation {
  onOpen: (view: CardLocalView) => void;
  onBack: () => void;
}

export const CardLocalNav = createContext<LocalNavigation | null>(null);
export const CardPickerField = createContext<{ field: string; onBack: () => void } | null>(null);

export function useCardLocal() {
  return useContext(CardLocalNav);
}

// 弹层只进当前右栏，不把其他工作区的对话框劫持过来。
export function useCardLocalHost() {
  return useCardLocal() && typeof document !== 'undefined'
    ? document.querySelector<HTMLElement>('[data-card-local-host]') : null;
}

const titles: Record<CardLocalView['kind'], string> = {
  preset: '预设与生成参数', world: '世界书工作台', theme: '主题详情', looks: '美化主题',
  personas: '人设衣柜', 'persona-new': '新建人设', 'persona-avatar-rotation': '人设头像轮换',
  regex: '正则', scripts: '脚本', plugins: '扩展管理', models: '连接与模型',
  illust: '星绘', voice: '星声', backgrounds: '背景画廊',
};

export function cardLocalLabel(view: CardLocalView): string {
  return titles[view.kind];
}

// null 表示没有草稿；空字符串则是未命名的新草稿，也必须保护。
export function cardLocalDraftConflict(draft: string | null, requested: string): boolean {
  return draft !== null && draft !== requested;
}

// 工作台/衣柜是单例，只由当前挂载的右栏页面注册离开检查，卸载即释放。
type LeaveGuard = () => boolean | Promise<boolean>;
let leaveGuard: LeaveGuard | undefined;
let asking = false;

export function registerCardLocalGuard(guard: LeaveGuard): () => void {
  leaveGuard = guard;
  return () => { if (leaveGuard === guard) leaveGuard = undefined; };
}

export function confirmDiscard(subject: string) {
  return confirmText('放弃未保存的' + subject + '？', '离开后，这次改动会丢失。', '放弃并离开', '继续编辑');
}

// 导航在没有草稿时保持同步。一个弹窗只能批准发起它的那次操作，编辑器变更后旧答复失效。
export function canLeaveCardLocalView(): boolean | Promise<boolean> {
  if (asking) return false;
  const guard = leaveGuard;
  if (!guard) return true;
  const answer = guard();
  if (typeof answer === 'boolean') return answer;
  asking = true;
  return answer.then(ok => ok === true && guard === leaveGuard, () => false)
    .finally(() => { asking = false; });
}

// 局部弹层不是全屏模态：只锁住本抽屉，Esc 也只关最上层一次。
export function useCardOverlay(onClose: () => void, busy = false) {
  const host = useCardLocalHost();
  const backdrop = useRef<HTMLDivElement>(null);
  const handler = useRef({ onClose, busy });
  handler.current = { onClose, busy };
  useLayoutEffect(() => {
    if (!host) return;
    const key = (e: KeyboardEvent) => {
      if (e.key !== 'Escape' || e.defaultPrevented || e.isComposing || e.keyCode === 229 || searchHandlesEscape(e)) return;
      if (document.querySelector('dialog:modal, dialog.popup[open]')) return;
      const overlays = host.querySelectorAll(':scope > .stm-card-local-overlay');
      if (overlays[overlays.length - 1] !== backdrop.current) return;
      e.preventDefault();
      e.stopImmediatePropagation();
      if (!handler.current.busy) handler.current.onClose();
    };
    window.addEventListener('keydown', key, true);
    return () => window.removeEventListener('keydown', key, true);
  }, [host]);
  return { host, backdrop };
}
