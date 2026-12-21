import type { ComponentType } from 'preact';
import type { StylePreset } from './st/st';
import { signal } from '@preact/signals';

declare const __PRIVATE_EDITION__: boolean;

/**
 * 私密完全体专属开关（公开版编译时会被 Vite 静态替换为 `false` 并彻底摇树剔除相关代码）
 */
export const IS_PRIVATE_EDITION: boolean = typeof __PRIVATE_EDITION__ !== 'undefined' ? __PRIVATE_EDITION__ : true;

/**
 * 私用版整合挂载槽（供个人私密版在 `src/private/` 内直接接入图库投递等私享功能）：
 * - 公开纯净版（`STARMAP_EDITION=public`）在编译期自动锁死为 `null`，不打包私用代码、不渲染任何多余按钮或分页；
 * - 个人私密版保持开启，可在「星绘」直接渲染原生内嵌分页，并在聊天「本存档画廊」点亮快捷投递入口。
 */
export interface PrivateGalleryAddon {
  id: string;
  label: string;
  icon?: string;
  title?: string;
  open: () => void;
  Component?: ComponentType;
}

export const privateGalleryAddon = signal<PrivateGalleryAddon | null>(null);
export const privateStyleAction = signal<ComponentType<{ preset?: StylePreset; inToolbar?: boolean }> | null>(null);

export function registerPrivateGalleryAddon(addon: PrivateGalleryAddon | null): void {
  if (!IS_PRIVATE_EDITION) return;
  privateGalleryAddon.value = addon;
}

export interface PrivateGeneratedNotice {
  role?: string;
  chatId?: string;
  srcs: string[];
}

type PrivateGeneratedHandler = (notice: PrivateGeneratedNotice) => void;
let privateGeneratedHandler: PrivateGeneratedHandler | null = null;
let privateGeneratedReady = false;
const pendingGeneratedNotices: PrivateGeneratedNotice[] = [];

function flushPrivateGeneratedNotices(): void {
  if (!privateGeneratedReady || !privateGeneratedHandler || pendingGeneratedNotices.length === 0) return;
  const pending = pendingGeneratedNotices.splice(0);
  for (const notice of pending) {
    try { privateGeneratedHandler(notice); } catch { /* ignore private listener errors */ }
  }
}

export function registerPrivateGeneratedHandler(handler: PrivateGeneratedHandler | null): void {
  if (!IS_PRIVATE_EDITION) return;
  privateGeneratedHandler = handler;
  flushPrivateGeneratedNotices();
}

export function setPrivateGeneratedReady(ready: boolean): void {
  if (!IS_PRIVATE_EDITION) return;
  privateGeneratedReady = ready;
  flushPrivateGeneratedNotices();
}

export function discardPendingPrivateGeneratedNotices(): void {
  if (!IS_PRIVATE_EDITION) return;
  pendingGeneratedNotices.splice(0);
}

export function notifyPrivateGeneratedImages(notice: PrivateGeneratedNotice): void {
  if (!IS_PRIVATE_EDITION || notice.srcs.length === 0) return;
  if (!privateGeneratedHandler || !privateGeneratedReady) {
    pendingGeneratedNotices.push(notice);
    return;
  }
  try {
    privateGeneratedHandler(notice);
  } catch { /* ignore private listener errors */ }
}
