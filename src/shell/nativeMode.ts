/**
 * 星港「左栏与顶栏入口使用酒馆原版面板」模式开关（无循环依赖独立信号）：
 * - 默认 false：左栏 7 个高频入口、左下角格式化与聊天顶栏状态条全部直达星航台对应分区；
 * - 开启 true：保留星港三栏布局，但上述入口改为唤出酒馆原版抽屉。
 */
import { signal } from '@preact/signals';
import { saveSettings, settings } from '../st/st';

export const nativeDrawersOn = signal(false);

export function initNativeDrawerMode(): void {
  nativeDrawersOn.value = Boolean(settings().useNativeStDrawers);
}

export function setNativeDrawersEnabled(on: boolean): void {
  const next = Boolean(on);
  nativeDrawersOn.value = next;
  settings().useNativeStDrawers = next;
  saveSettings();
}
