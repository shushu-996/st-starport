import type { ComponentChildren } from 'preact';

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
