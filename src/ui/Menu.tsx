import { compactViewport } from '../core/paperViewport';
/**
 * 小菜单（「＋ 新建」、卡片的 ⋯、左栏底部的 ⋯）。规范见 DESIGN.md「弹窗、底部菜单和整页」。
 * 电脑上贴着按钮弹出；手机上从底部弹出：顶上写这是谁的菜单，最下面一个「取消」。
 * 点菜单外面、按 Esc 关掉，由调用方处理（menuRef 指向菜单本身）。
 */
import type { ComponentChildren, RefObject } from 'preact';
import { createPortal } from 'preact/compat';
import { useEffect, useLayoutEffect, useRef, useState } from 'preact/hooks';

/** 手机（窄于 1000px，和三栏界面切换手机布局的宽度一致）上，菜单从底部弹出，不在原地弹小框。 */
export const isPhone = (): boolean => compactViewport();

/**
 * 小菜单。电脑上贴着按钮弹出；手机上是底部弹出的面板：顶上写这是什么的菜单，最下面一个「取消」。
 * 点菜单外面、按 Esc 都会关掉（由调用方处理）。
 */
export function Menu({ title, img, cls, anchor, menuRef, onClose, children, closeLabel = '取消', style }: { title: string; /** 手机：标题上面放这张图（角色头像），标题写全、不截断 */ img?: string; cls: string; anchor?: RefObject<HTMLElement>; menuRef: RefObject<HTMLDivElement>; onClose: () => void; children: ComponentChildren; /** 改了马上生效的菜单写「完成」 */ closeLabel?: string; /** 电脑上：按钮在会滚动、会裁切的容器里时，用 fixed 坐标贴着按钮弹出 */ style?: Record<string, string | number> }) {
  const phone = isPhone();
  useLayoutEffect(() => {
    const trigger = anchor?.current;
    const menu = menuRef.current;
    if (phone || !trigger || !menu) return;
    const place = () => {
      const rect = trigger.getBoundingClientRect();
      const { width, height } = menu.getBoundingClientRect();
      const below = rect.bottom + 6;
      const above = rect.top - 6 - height;
      const fitsBelow = below + height <= innerHeight - 8;
      const moreRoomBelow = innerHeight - rect.bottom >= rect.top;
      const y = fitsBelow || (above < 8 && moreRoomBelow) ? below : above;
      menu.style.left = Math.max(8, Math.min(rect.right - width, innerWidth - width - 8)) + 'px';
      menu.style.top = Math.max(8, Math.min(y, innerHeight - height - 8)) + 'px';
    };
    const scroll = (e: Event) => {
      if (!menu.contains(e.target as Node)) onClose();
    };
    place();
    const resize = new ResizeObserver(place);
    resize.observe(trigger);
    resize.observe(menu);
    window.addEventListener('resize', place);
    document.addEventListener('scroll', scroll, true);
    return () => {
      resize.disconnect();
      window.removeEventListener('resize', place);
      document.removeEventListener('scroll', scroll, true);
    };
  }, [phone, anchor, menuRef, onClose]);
  if (!phone && anchor) return createPortal(
    <div class={`stn-float-menu stn-action-pop ${cls}`} data-stn-part="menu" ref={menuRef} role="menu" aria-label={title}>{children}</div>,
    document.body,
  );
  if (!phone) return <div data-stn-part="menu" class={cls} ref={menuRef} role="menu" style={style}>{children}</div>;
  return createPortal(
    <div data-stn-part="overlay" class="stn-asheet-wrap">
      <div data-stn-part="menu" class="stn-asheet" ref={menuRef} role="menu" aria-label={title} data-lint-spacing="ok">
        <div class={`stn-asheet-title${img ? ' who' : ''}`}>{img && <img src={img} alt="" />}{title}</div>
        <div class="stn-asheet-items">{children}</div>
        <button data-stn-action="text" type="button" class="stn-asheet-cancel" onClick={onClose}>{closeLabel}</button>
      </div>
    </div>,
    document.body,
  );
}

export type CommandIntent = 'create' | 'save' | 'import' | 'export' | 'refresh' | 'delete' | 'stop' | 'move'
  | 'copy' | 'remove' | 'add' | 'upload' | 'download' | 'retry' | 'reset' | 'rename' | 'undo' | 'check'
  | 'connect' | 'organize' | 'backup';

export interface MoreItem { intent?: CommandIntent; icon: string; text: string; danger?: boolean; onClick: () => void }

/**
 * 一行末尾的 ⋯：点开是这一行的其他操作（重命名、删除…）。电脑上贴着按钮弹出，手机上从底部弹出。
 * 按钮常在会横向滚动、会裁切的容器里（表格、列表），所以电脑上用 fixed 坐标贴着按钮，下面放不下就往上弹。
 * 传了 children 就用它当按钮（比如表格里点角色的头像和名字打开），鼠标移上去显示 title 全文。
 */
export function MoreMenu({ title, img, items, children, anchored = false, disabled = false }: { anchored?: boolean; disabled?: boolean; title: string; img?: string; items: MoreItem[]; children?: ComponentChildren }) {
  const [open, setOpen] = useState(false);
  const [pos, setPos] = useState<Record<string, string | number> | undefined>();
  const ref = useRef<HTMLDivElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);
  const toggle = () => {
    const b = ref.current?.getBoundingClientRect();
    if (b && !anchored) {
      const up = window.innerHeight - b.bottom < 40 + items.length * 36;
      // ⋯ 在一行最右边：菜单右边和按钮对齐往左弹；用别的内容当按钮（在一行最左边）：左边对齐往右弹
      const x: Record<string, string> = children ? { left: `${b.left}px`, right: 'auto' } : { right: `${window.innerWidth - b.right}px` };
      setPos({ position: 'fixed', ...x, ...(up ? { top: 'auto', bottom: `${window.innerHeight - b.top + 4}px` } : { top: `${b.bottom + 4}px` }) });
    }
    setOpen(!open);
  };
  // 全局工具箱的窗口带 transform，fixed 是相对窗口算的：量一下实际位置，差多少挪多少；窄右栏内再做左右边界夹紧避免溢出
  useLayoutEffect(() => {
    const m = menuRef.current; const b = ref.current?.getBoundingClientRect();
    if (!open || !m || !b || anchored || isPhone()) return;
    let r = m.getBoundingClientRect();
    const up = m.style.bottom && m.style.bottom !== 'auto';
    const dy = up ? (b.top - 4) - r.bottom : (b.bottom + 4) - r.top;
    const dx = children ? b.left - r.left : b.right - r.right;
    if (Math.abs(dy) > 1) { if (up) m.style.bottom = `${parseFloat(m.style.bottom) - dy}px`; else m.style.top = `${parseFloat(m.style.top) + dy}px`; }
    if (Math.abs(dx) > 1) { if (children) m.style.left = `${parseFloat(m.style.left) + dx}px`; else m.style.right = `${parseFloat(m.style.right) - dx}px`; }
    r = m.getBoundingClientRect();
    const hostPanel = ref.current?.closest('.stn-panel')?.getBoundingClientRect();
    const minLeft = hostPanel ? Math.max(8, hostPanel.left + 8) : 8;
    const maxRight = hostPanel ? Math.min(window.innerWidth - 8, hostPanel.right - 8) : window.innerWidth - 8;
    if (r.left < minLeft) {
      const shift = minLeft - r.left;
      if (children) m.style.left = `${(parseFloat(m.style.left) || 0) + shift}px`;
      else m.style.right = `${Math.max(8, (parseFloat(m.style.right) || 0) - shift)}px`;
    } else if (r.right > maxRight) {
      const shift = r.right - maxRight;
      if (children) m.style.left = `${Math.max(minLeft, (parseFloat(m.style.left) || 0) - shift)}px`;
      else m.style.right = `${(parseFloat(m.style.right) || 0) + shift}px`;
    }
  }, [open]);
  useEffect(() => {
    if (disabled && open) setOpen(false);
    if (!open || disabled) return;
    const scroll = (e: Event) => { if (!menuRef.current?.contains(e.target as Node)) setOpen(false); };
    window.addEventListener('scroll', scroll, true);
    const away = (e: PointerEvent) => { const t = e.target as Node; if (!ref.current?.contains(t) && !menuRef.current?.contains(t)) setOpen(false); };
    const esc = (e: KeyboardEvent) => { if (e.key === 'Escape') { e.stopPropagation(); setOpen(false); } };
    document.addEventListener('pointerdown', away, true);
    document.addEventListener('keydown', esc, true);
    return () => { document.removeEventListener('pointerdown', away, true); document.removeEventListener('keydown', esc, true); window.removeEventListener('scroll', scroll, true); };
  }, [open, disabled]);
  return (
    <div class="stn-more" ref={ref}>
      <button data-stn-part="icon" data-stn-action={children == null || typeof children === 'string' ? 'tool' : undefined}
        type="button" disabled={disabled} class={children ? 'stn-more-trigger' : 'stn-iconbtn stn-more-btn'} aria-haspopup="menu" aria-expanded={open} title={children ? title : `「${title}」的更多操作`} aria-label={`「${title}」的更多操作`} onClick={(e) => { e.stopPropagation(); toggle(); }}>
        {children ?? <i class="fa-solid fa-ellipsis" />}
      </button>
      {open && !disabled && (
        <Menu title={title} img={img} anchor={anchored ? ref : undefined} cls={anchored ? '' : 'stn-more-menu'} menuRef={menuRef} style={pos} onClose={() => setOpen(false)}>
          {items.map((it) => (
            <button data-stn-part="menu-item" data-stn-intent={it.intent} data-stn-action={it.danger ? 'danger' : undefined} key={it.text} type="button" role="menuitem" class={it.danger ? 'danger' : ''} onClick={() => { setOpen(false); it.onClick(); }}><i class={`fa-solid ${it.icon} fa-fw`} /> {it.text}</button>
          ))}
        </Menu>
      )}
    </div>
  );
}
