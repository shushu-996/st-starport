import type { ComponentChildren, Ref } from 'preact';
import { TitleBar } from './TitleBar';

export function MenuTitle({ title, onClose }: { title: string; onClose: () => void }) {
  return <TitleBar dialog class="stn-menu-title" title={title} onClose={onClose} />;
}

export function MenuOpt({ title, sub, lead, wideLead, trail, selected, disabled, onPick }: { title: ComponentChildren; sub?: string; lead?: string; wideLead?: boolean; trail?: ComponentChildren; selected?: boolean; disabled?: boolean; onPick: () => void }) {
  return (
    <button data-stn-part="option" type="button" role="option" aria-selected={!!selected} aria-disabled={disabled || undefined} disabled={disabled} class={`stn-menu-opt ${selected ? 'cur' : ''}`} onClick={onPick}>
      <span class="stn-menu-tick">{selected && <i class="fa-solid fa-check" aria-hidden="true" />}</span>
      {lead && <img class={`stn-pick-lead ${wideLead ? 'wide' : ''}`} src={lead} alt="" />}
      <span class="stn-menu-t">{title}{sub && <small>{sub}</small>}</span>
      {trail}
    </button>
  );
}
export const MenuHead = ({ children }: { children: ComponentChildren }) => <div class="stn-menu-head">{children}</div>;

export type MenuChoice = Parameters<typeof MenuOpt>[0] & { key: string | number; group?: string };

/** 搜索范围和选中行为由调用方决定。分组标题只在相邻选项换组时显示。 */
export function MenuList({ title, items, listRef, before, after, empty }: {
  title: string;
  items: readonly MenuChoice[];
  listRef?: Ref<HTMLDivElement>;
  before?: ComponentChildren;
  after?: ComponentChildren;
  empty?: string;
}) {
  return <div data-stn-part="options" class="stn-menu-scroll" role="listbox" aria-label={title} ref={listRef}>
    {before}
    {items.map(({ group, key, ...option }, i) => [
      group && group !== items[i - 1]?.group && <MenuHead key={`g:${key}`}>{group}</MenuHead>,
      <MenuOpt key={key} {...option} />,
    ])}
    {!items.length && empty && <div role="status" class="stn-menu-empty">{empty}</div>}
    {after}
  </div>;
}
