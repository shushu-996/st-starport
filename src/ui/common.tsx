import type { ComponentChildren, ComponentProps, JSX } from 'preact';
import { useEffect, useState } from 'preact/hooks';
import { CATEGORY_META, CATEGORY_ORDER, type Category } from '../core/attribute';
import { ctx } from '../st/st';

export function TextField({ label, value, onInput, placeholder, type = 'text', rows }: {
  label: string; value: string; onInput: (value: string) => void; placeholder?: string;
} & ({ type?: 'text' | 'url'; rows?: never } | { rows: number; type?: never })) {
  const field = { 'data-stn-part': 'field', class: 'text_pole stn-input', value, placeholder };
  return (
    <label class="stn-field">
      <span class="stn-field-label">{label}</span>
      {rows === undefined
        ? <input {...field} type={type} onInput={e => onInput(e.currentTarget.value)} />
        : <textarea {...field} rows={rows} onInput={e => onInput(e.currentTarget.value)} />}
    </label>
  );
}

export const CHEV_SVG = (
  <svg class="stm-acc-chev" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
    <path d="m9 18 6-6-6-6" />
  </svg>
);

/** 附加操作放在标题外面，避免键盘激活操作时同时收起面板。 */
export function FoldToggle({ title, summary, open, onToggle }: {
  title: string; summary?: ComponentChildren; open: boolean; onToggle: () => void;
}) {
  return (
    <h3 class="stn-card-section-title stm-acc-heading">
      <button data-stn-part="fold-trigger" type="button" class="stm-acc-toggle" aria-expanded={open} onClick={onToggle}>
        {CHEV_SVG}
        <span class="stm-acc-texts">
          <span class="stm-acc-title">{title}</span>
          {summary && <small class="stm-acc-sub">{summary}</small>}
        </span>
      </button>
    </h3>
  );
}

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

export type ActionResult = { text: string; tone: 'info' | 'success' | 'error' | 'loading' };

export function RetryButton({ onRetry, label = '重试', disabled }: {
  onRetry: () => void; label?: string; disabled?: boolean;
}) {
  return <button type="button" class="stm-text-btn" data-stn-action="text" data-stn-intent="retry" disabled={disabled} onClick={onRetry}>
    <i class="fa-solid fa-rotate-right" aria-hidden="true" /> {label}
  </button>;
}

/** 只展示实际处理完的数量。没有总量的任务使用 ActionFeedback 的 loading 状态。 */
export function TaskProgress({ label, done, total }: { label: string; done: number; total: number }) {
  return <div class="stn-task-progress">
    <span>{label}</span><span aria-hidden="true">{done} / {total}</span>
    <progress aria-label={label} value={done} max={total} />
  </div>;
}

/** 在触发操作的区域显示结果。弹窗中放在底部操作栏首位，避免被长表单卷走。 */
export function ActionFeedback({ text, tone, onRetry }: ActionResult & { onRetry?: () => void }) {
  if (!text) return null;
  const icon = tone === 'error' ? 'circle-exclamation' : tone === 'success' ? 'circle-check' : 'circle-info';
  return <div class="stn-action-feedback" data-stn-part="notice-row" data-tone={tone} role={tone === 'error' ? 'alert' : 'status'}>
    <i class={tone === 'loading' ? 'stn-spin' : `fa-solid fa-${icon}`} aria-hidden="true" />
    <span>{text}</span>
    {tone === 'error' && onRetry && <RetryButton onRetry={onRetry} />}
  </div>;
}

export function Empty({ children, class: className = 'stn-empty', icon }: {
  children: ComponentChildren; class?: string; icon?: string;
}) {
  return <div class={className}>
    {icon && <i class={`fa-solid ${icon}`} aria-hidden="true" />}
    {children}
  </div>;
}

export function ListEmpty({ label, query, children }: { label: string; query: string; children?: ComponentChildren }) {
  const term = query.trim();
  return <Empty class="stm-lib-empty-inline">
    {term ? `没有匹配「${term}」的${label}` : children ?? `暂无${label}`}
  </Empty>;
}

// A compact command keeps the surrounding layout. Shared themes own its
// surface, even when the local workbench provides a background image.
export function ToolButton(props: ComponentProps<'button'>) {
  return <button {...props} type="button" data-stn-action="tool" />;
}

export function Toggle({ checked, onChange, title, disabled }: { checked: boolean; onChange: (v: boolean) => void; title?: string; disabled?: boolean }) {
  return (
    <label class={`stn-switch ${disabled ? 'disabled' : ''}`} title={title}>
      <input data-stn-part="switch" type="checkbox" role="switch" aria-label={title} checked={checked} disabled={disabled} onChange={(e) => onChange((e.currentTarget as HTMLInputElement).checked)} />
      <span data-stn-part="switch-track" />
    </label>
  );
}

/** 整行可点的开关。文字和滑轨共用一个焦点，其他操作放到按钮外。 */
export function SwitchRow({ checked, onToggle, class: className, children }: {
  checked: boolean;
  onToggle: () => void;
  class?: string;
  children: ComponentChildren;
}) {
  return (
    <button data-stn-part="switch" type="button" role="switch" aria-checked={checked} class={className} onClick={onToggle}>
      <span class="stn-switch" aria-hidden="true"><span data-stn-part="switch-track" /></span>
      {children}
    </button>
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
    <div data-stn-part="list-row" class={`stn-navrow ${selected ? 'is-selected' : ''}`}>
      {img && <img class="stn-navrow-img" src={img} alt="" loading="lazy" />}
      <button type="button" class="stn-navrow-main" onClick={onClick} title={hint} aria-current={selected ? 'true' : undefined}>
        <span class="stn-navrow-title">{title}</span>
        {sub && <span class="stn-navrow-sub">{sub}</span>}
      </button>
      {trailing && <span class="stn-navrow-trail">{trailing}</span>}
      <i class={`fa-solid ${external ? 'fa-arrow-up-right-from-square' : 'fa-chevron-right'} stn-navrow-icon`} aria-hidden="true" />
    </div>
  );
}

/** A small neutral tag (e.g. 正在用 / 全局开着). `tone` only adds a coloured dot. */
export function Tag({ children, tone, title }: { children: ComponentChildren; tone?: 'ok' | 'warn' | 'bad' | 'accent'; title?: string }) {
  return <span data-stn-part="badge" class={`stn-tag ${tone ? `tone-${tone}` : ''}`} title={title}>{children}</span>;
}

/** 方向键只移动焦点，回车或空格确认，避免浏览标签时直接切换生图通道。 */
export function handleTabKey(e: JSX.TargetedKeyboardEvent<HTMLElement>) {
  if (e.altKey || e.ctrlKey || e.metaKey || e.isComposing) return;
  const bar = e.currentTarget;
  const vertical = bar.getAttribute('aria-orientation') === 'vertical';
  const prev = vertical ? 'ArrowUp' : 'ArrowLeft';
  const next = vertical ? 'ArrowDown' : 'ArrowRight';
  if (![prev, next, 'Home', 'End'].includes(e.key)) return;
  const tabs = Array.from(bar.querySelectorAll<HTMLButtonElement>('button[role="tab"]:enabled'));
  const i = tabs.indexOf(e.target as HTMLButtonElement);
  if (i < 0) return;
  e.preventDefault();
  e.stopPropagation();
  const index = e.key === 'Home' ? 0 : e.key === 'End' ? tabs.length - 1
    : (i + (e.key === prev ? -1 : 1) + tabs.length) % tabs.length;
  tabs[index].focus();
}

export function TabStrip<T extends string>({ label, items, value, onSelect, class: className, activeClass }: {
  label: string; class: string; activeClass?: 'active' | 'on';
  items: readonly { id: T; title: string; icon?: string; count?: number }[];
  value: T; onSelect: (id: T) => void;
}) {
  return (
    <div data-stn-part="segments" class={`stn-tab-strip ${className}`} role="tablist" aria-label={label} onKeyDown={handleTabKey}>
      {items.map(({ id, title, icon, count }) => (
        <button key={id} type="button" role="tab" aria-selected={value === id}
          class={value === id ? activeClass : undefined} tabIndex={value === id ? 0 : -1}
          onClick={() => onSelect(id)}>
          {icon ? <><i class={`fa-solid ${icon}`} aria-hidden="true" /><span>{title}</span></> : title}
          {count !== undefined && count > 0 && <Tag>{count}</Tag>}
        </button>
      ))}
    </div>
  );
}

/** Shared single-choice strip. Theme templates provide the selected stroke and focus state. */
export function SegmentChoices<T extends string | number>({label, options, value, onSelect}: {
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
