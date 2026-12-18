import type { ComponentChildren, ComponentProps } from 'preact';
import { useEffect, useState } from 'preact/hooks';
import { CATEGORY_META, CATEGORY_ORDER, type Category } from '../core/attribute';
import { ctx } from '../st/st';

/** 一段字大约多少 Token：停止改动半秒后再算（用酒馆的分词器，和酒馆面板里显示的一样）。还没算出来是 null。 */
export function useTokenCount(text: string): number | null {
  const [n, setN] = useState<number | null>(null);
  useEffect(() => {
    let live = true;
    const t = setTimeout(() => { void Promise.resolve(ctx().getTokenCountAsync?.(text)).then((v) => { if (live && typeof v === 'number') setN(v); }).catch(() => {}); }, 500);
    return () => { live = false; clearTimeout(t); };
  }, [text]);
  return n;
}

export function Chip(props: { color?: string; title?: string; children: ComponentChildren; class?: string }) {
  return (
    <span class={`stn-chip ${props.color ? 'has-color' : ''} ${props.class ?? ''}`} title={props.title} style={props.color ? { '--chip': props.color } : undefined}>
      {props.children}
    </span>
  );
}

export function CategoryChip({ category, children }: { category: Category; children?: ComponentChildren }) {
  const meta = CATEGORY_META[category];
  return <Chip color={meta.color}>{children ?? meta.label}</Chip>;
}

export function RoleBadge({ role }: { role: string }) {
  const label = role === 'system' ? 'SYS' : role === 'user' ? 'USER' : role === 'assistant' ? 'AI' : role.toUpperCase();
  return <span data-stn-part="badge" class={`stn-role stn-role-${role}`}>{label}</span>;
}

export function fmtTokens(n: number): string {
  const trim = (x: number, d: number) => x.toFixed(d).replace(/\.0+$/, '');
  if (n >= 1_000_000) return `${Number((n / 1_000_000).toFixed(2))}M`;
  if (n >= 100_000) return `${Math.round(n / 1000)}k`;
  if (n >= 10_000) return `${trim(n / 1000, 1)}k`;
  return String(n);
}

export function StackBar({ totals, total }: { totals: Record<Category, number>; total: number }) {
  if (!total) return null;
  return (
    <div class="stn-stackbar">
      {CATEGORY_ORDER.filter((c) => totals[c] > 0).map((c) => (
        <div
          key={c}
          data-stn-part="artwork" class="stn-stackbar-seg"
          style={{ width: `${(totals[c] / total) * 100}%`, background: CATEGORY_META[c].color }}
          title={`${CATEGORY_META[c].label}：约 ${totals[c]} tokens（${((totals[c] / total) * 100).toFixed(1)}%）`}
        />
      ))}
    </div>
  );
}

export function Legend({ totals, total }: { totals: Record<Category, number>; total: number }) {
  return (
    <div class="stn-legend">
      {CATEGORY_ORDER.filter((c) => totals[c] > 0).map((c) => (
        <span key={c} class="stn-legend-item">
          <i style={{ background: CATEGORY_META[c].color }} />
          <span class="stn-legend-name">{CATEGORY_META[c].label}</span>
          <small>{fmtTokens(totals[c])} · {((totals[c] / total) * 100).toFixed(0)}%</small>
        </span>
      ))}
    </div>
  );
}

export function Empty({ children }: { children: ComponentChildren }) {
  return <div class="stn-empty">{children}</div>;
}

// A compact command keeps the surrounding layout. Shared themes own its
// surface, even when the local workbench provides a background image.
export function ToolButton(props: ComponentProps<'button'>) {
  return <button {...props} type="button" data-stn-action="tool" />;
}

export function Toggle({ checked, onChange, title, disabled }: { checked: boolean; onChange: (v: boolean) => void; title?: string; disabled?: boolean }) {
  return (
    <label class={`stn-switch ${disabled ? 'disabled' : ''}`} title={title}>
      <input data-stn-part="switch" type="checkbox" role="switch" checked={checked} disabled={disabled} onChange={(e) => onChange((e.currentTarget as HTMLInputElement).checked)} />
      <span data-stn-part="switch-track" />
    </label>
  );
}

/** 勾选框本身（18px，清楚的边框和勾），放进整行都能点的 <label> 里用。 */
export function CheckMark({ checked, onChange }: { checked: boolean; onChange: (v: boolean) => void }) {
  return <input data-stn-part="check" type="checkbox" class="stn-cb" checked={checked} onChange={(e) => onChange((e.currentTarget as HTMLInputElement).checked)} />;
}

/** 选项行：勾选框紧挨着名字（下面一行灰色说明）；整行都能点，悬停整行变亮。 */
export function CheckRow({ label, detail, checked, onChange }: { label: ComponentChildren; detail?: ComponentChildren; checked: boolean; onChange: (v: boolean) => void }) {
  return (
    <label class="stn-check-row">
      <CheckMark checked={checked} onChange={onChange} />
      <span class="stn-check-text">
        <span>{label}</span>
        {detail && <small>{detail}</small>}
      </span>
    </label>
  );
}

/**
 * 可点的一行。规则：整行可点、悬停整行变亮；结尾 › = 在工具箱里打开详情，↗ = 去酒馆面板或网页。
 * 不可点的东西不用这个组件，也不用彩色文字。
 */
export function NavRow({ title, sub, img, trailing, external, selected, onClick, hint }: {
  title: ComponentChildren;
  sub?: ComponentChildren;
  img?: string;
  trailing?: ComponentChildren;
  external?: boolean;
  selected?: boolean;
  onClick: () => void;
  hint?: string;
}) {
  return (
    <button data-stn-part="list-row" type="button" class={`stn-navrow ${selected ? 'is-selected' : ''}`} onClick={onClick} title={hint} aria-current={selected ? 'true' : undefined}>
      {img && <img class="stn-navrow-img" src={img} alt="" loading="lazy" />}
      <span class="stn-navrow-main">
        <span class="stn-navrow-title">{title}</span>
        {sub && <span class="stn-navrow-sub">{sub}</span>}
      </span>
      {trailing && <span class="stn-navrow-trail">{trailing}</span>}
      <i class={`fa-solid ${external ? 'fa-arrow-up-right-from-square' : 'fa-chevron-right'} stn-navrow-icon`} />
    </button>
  );
}

/** A small neutral tag (e.g. 正在用 / 全局开着). `tone` only adds a coloured dot. */
export function Tag({ children, tone, title }: { children: ComponentChildren; tone?: 'ok' | 'warn' | 'bad' | 'accent'; title?: string }) {
  return <span data-stn-part="badge" class={`stn-tag ${tone ? `tone-${tone}` : ''}`} title={title}>{children}</span>;
}

/** Shared single-choice strip. Theme templates provide the selected stroke and focus state. */
export function SegmentChoices<T extends string>({label, options, value, onSelect}: {
  label: string;
  options: readonly (readonly [T, string])[];
  value: T | undefined;
  onSelect: (value: T) => void;
}) {
  return <div class="stm-rsp-scope-seg stm-segment-choices" data-stn-part="segments" role="group" aria-label={label}>
    {options.map(([id, text]) => <button key={id} type="button" class={id === value ? 'on' : ''}
      aria-pressed={id === value} onClick={() => onSelect(id)}>{text}</button>)}
  </div>;
}
