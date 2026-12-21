/**
 * 标题栏：每个整页 / 面板 / 窗口的第一行，全工具箱只用这一种。
 *
 *   [‹ 返回]  [星海航标] 星港 · 分区名             [其他按钮…] [✕]
 *
 * - 顶层主面板采用无外框的「伴星航迹与主星」微光 SVG（月华银蓝单色系，无笨重圆框、无黄蓝撞色）；
 * - 功能子弹窗保留安静的单色小图标；
 * - ✕ 永远在最右边；嵌套页面在最左边多一个「‹ 返回」。
 */
import type { ComponentChildren } from 'preact';

const STARSEA_MARK_HTML = `<svg class="stm-needle-mark" viewBox="0 0 16 16" width="15" height="15" fill="none" aria-hidden="true"><path d="M8 1.5L9.55 6.45L14.5 8L9.55 9.55L8 14.5L6.45 9.55L1.5 8L6.45 6.45Z" fill="var(--accent, #5b8def)"/></svg>`;

export function StarNavNeedle() {
  return (
    <svg class="stm-needle-mark" viewBox="0 0 16 16" width="15" height="15" fill="none" aria-hidden="true">
      <path d="M8 1.5L9.55 6.45L14.5 8L9.55 9.55L8 14.5L6.45 9.55L1.5 8L6.45 6.45Z" fill="var(--accent, #5b8def)" />
    </svg>
  );
}

/** 顶栏最右侧「本卡控制台 / 生图 / 变量」侧栏开关图标（macOS / Linear 右侧检查器构型，不重复挂星航品牌字） */
export function InspectorSidebarIcon({ open }: { open?: boolean }) {
  return (
    <svg class="stm-inspector-ico" viewBox="0 0 16 16" width="16" height="16" fill="none" aria-hidden="true">
      <rect x="1.6" y="2.4" width="12.8" height="11.2" rx="2.3" stroke="currentColor" stroke-width="1.4" />
      <line x1="10.1" y1="2.7" x2="10.1" y2="13.3" stroke="currentColor" stroke-width="1.35" />
      {open && <path d="M10.2 3.1H12.3C13.1 3.1 13.7 3.7 13.7 4.5V11.5C13.7 12.3 13.1 12.9 12.3 12.9H10.2V3.1Z" fill="currentColor" fill-opacity="0.32" />}
    </svg>
  );
}

function isTopShellIcon(icon?: string): boolean {
  return icon === 'fa-compass' || icon === 'fa-globe' || icon === 'fa-toolbox';
}

export interface TitleBarProps {
  icon?: string;
  title: ComponentChildren;
  /** 关闭这个页面；不传就不显示 ✕。 */
  onClose?: () => void;
  closeLabel?: string;
  /** 嵌套页面：最左边的「‹ 返回」。 */
  onBack?: () => void;
  /** 标题和 ✕ 之间的按钮（比如导出）。 */
  children?: ComponentChildren;
  class?: string;
  disabled?: boolean;
  dialog?: boolean;
  inkIcons?: boolean;
}

function InkIcon({ path }: { path: string }) {
  return (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
      <path d={path} />
    </svg>
  );
}

export function TitleBar({ icon, title, onClose, closeLabel = '关闭', onBack, children, class: cls = '', disabled, dialog, inkIcons = dialog }: TitleBarProps) {
  const useNeedle = isTopShellIcon(icon);
  return (
    <header data-stn-part="titlebar" class={`stn-titlebar ${dialog ? 'stn-dialog-bar ' : ''}${cls}`}>
      {onBack && (
        <button type="button" class="stn-titlebar-back" onClick={onBack} aria-label="返回" disabled={disabled}>
          {inkIcons ? <InkIcon path="M20 12H4M12 4l-8 8 8 8" /> : <><i class="fa-solid fa-chevron-left" /> 返回</>}
        </button>
      )}
      <h2 class="stn-titlebar-title">
        {useNeedle ? <StarNavNeedle /> : icon && <i class={`fa-solid ${icon} fa-fw`} aria-hidden="true" />}
        <span class="stn-titlebar-text">{title}</span>
      </h2>
      {children}
      {onClose && (
        <button data-stn-part="icon" type="button" class="stn-titlebar-x" title={`${closeLabel}（Esc）`} aria-label={closeLabel} disabled={disabled} onClick={onClose}>
          {inkIcons ? <InkIcon path="M5 5l14 14M19 5 5 19" /> : <i class="fa-solid fa-xmark" />}
        </button>
      )}
    </header>
  );
}

/** 同样结构的 DOM 版，给酒馆自己的面板用。返回标题栏和标题文字节点（之后可以改文字）。 */
export function titleBarElement(icon: string, title: string, onClose: () => void, extraClass = ''): { bar: HTMLElement; text: HTMLElement } {
  const bar = document.createElement('header');
  bar.dataset.stnPart = 'titlebar';
  bar.className = `stn-titlebar ${extraClass}`.trim();
  const lead = isTopShellIcon(icon) ? STARSEA_MARK_HTML : icon ? `<i class="fa-solid ${icon} fa-fw" aria-hidden="true"></i>` : '';
  bar.innerHTML = `<h2 class="stn-titlebar-title">${lead}<span class="stn-titlebar-text"></span></h2>`
    + '<button data-stn-part="icon" type="button" class="stn-titlebar-x" title="关闭（Esc）" aria-label="关闭"><i class="fa-solid fa-xmark"></i></button>';
  const text = bar.querySelector<HTMLElement>('.stn-titlebar-text')!;
  text.textContent = title;
  bar.querySelector('button')!.addEventListener('click', onClose);
  return { bar, text };
}
