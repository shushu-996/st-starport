import { SearchField, searchHandlesEscape } from '../SearchField';
import { TitleBar } from '../TitleBar';
import { useOverlayFocus } from '../CardDialog';
import { useCardOverlay } from './CardLocalNav';
/**
 * 正则 / 脚本 / 扩展三页共享轻量化 UI 组件：
 * - RspModal：Portal 弹窗（自动继承星港与第三方主题变量，支持 Esc 与遮罩关闭）
 * - RspImeInput：中文 IME 防抖输入框（compositionstart/compositionend 保护）
 * - RspSearchBtn：标题栏放大镜按钮（展开/收起搜索框）
 * - RspStatusBar：可折叠状态区标题（蓝色运行中 / 灰色已停用，整理模式下支持独立全选）
 * - RspGroupPickerModal：多分组/文件夹/分类可搜索限高滚动弹层（>=6 项自动显示搜索，支持新建）
 */
import type { ComponentChildren } from 'preact';
import { createPortal } from 'preact/compat';
import { useEffect, useMemo, useRef, useState } from 'preact/hooks';
import { searchKey } from '../../core/text';
import { toast } from '../../st/st';
import { ImeSearchInput } from './LibraryWorkbench';

export interface RspToggleFeedback {
  section: boolean;
  checked: boolean;
  leaving: boolean;
}

type ToggleTicket = RspToggleFeedback & { timer?: number };

/** 仅在开关会改变所在分区的列表里使用。立即写入，原行先留一下，让拨动看得见。 */
export function useRspToggleFeedback() {
  const [rows, setRows] = useState(() => new Map<string, RspToggleFeedback>());
  const writes = useRef(new Map<string, Promise<boolean>>());
  const pending = useRef(new Map<string, ToggleTicket>());
  useEffect(() => () => {
    pending.current.forEach(ticket => window.clearTimeout(ticket.timer));
    pending.current.clear();
  }, []);

  const toggle = async (
    key: string,
    { scope, section, checked, running = checked }: { scope: string; section: boolean; checked: boolean; running?: boolean },
    save: () => Promise<boolean>,
  ) => {
    const start = performance.now();
    const old = pending.current.get(key);
    window.clearTimeout(old?.timer);
    const from = old?.section ?? section;
    const ticket: ToggleTicket = { section: from, checked, leaving: from !== running };
    pending.current.set(key, ticket);
    setRows(new Map(pending.current));

    // 同一来源的正则会写整张表。只等前一次写入，不等动画，也不锁住其他开关。
    const previous = writes.current.get(scope);
    const write = async () => {
      try {
        if (previous) await previous;
        return await save();
      } catch {
        toast('warning', '开关未能保存，请重试。');
        return false;
      }
    };
    const request = write();
    writes.current.set(scope, request);
    const ok = await request;
    if (writes.current.get(scope) === request) writes.current.delete(scope);

    if (pending.current.get(key) !== ticket) return false; // 已经反向拨回或离开这页
    const release = () => {
      pending.current.delete(key);
      setRows(new Map(pending.current));
    };
    if (!ok) release();
    else ticket.timer = window.setTimeout(release, Math.max(50, 300 - (performance.now() - start)));
    return ok;
  };
  return { rows, toggle };
}

export function RspModal({
  title,
  onClose,
  children,
  footer,
  wide = false,
  busy = false,
  pluginHeader,
}: {
  title: string;
  onClose: () => void;
  children: ComponentChildren;
  footer?: ComponentChildren;
  wide?: boolean;
  busy?: boolean;
  pluginHeader?: ComponentChildren;
}) {
  const { host, backdrop } = useCardOverlay(onClose, busy);
  useOverlayFocus(backdrop);
  useEffect(() => {
    if (host) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== 'Escape' || e.defaultPrevented || e.isComposing || e.keyCode === 229 || searchHandlesEscape(e)) return;
      if (document.querySelector('dialog[open]:not(.ugd-main)')) return;
      const stack = document.querySelectorAll('.stm-rsp-backdrop');
      if (stack[stack.length - 1] !== backdrop.current) return;
      e.preventDefault();
      e.stopImmediatePropagation();
      if (!busy) onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose, host, busy]);

  if (typeof document === 'undefined') return null;

  return createPortal(
    <div data-stn-part="overlay" ref={backdrop} class={`stn-scope stm-rsp-backdrop${host ? ' stm-card-local-overlay' : ''}`} onClick={e => { if (!busy && e.target === e.currentTarget) onClose(); }}>
      <div data-stn-part="dialog"
        class={`stm-rsp-modal ${wide ? 'is-wide' : ''}`}
        role="dialog"
        aria-modal="true"
        aria-label={title}
        onClick={(e) => {
          // Native extension buttons may use delegated click listeners on document.
          if (!pluginHeader || !(e.target instanceof Element && e.target.closest('.stm-plugin-slot'))) e.stopPropagation();
        }}
      >
        <TitleBar dialog class="stm-rsp-modal-head" title={title} disabled={busy} onClose={onClose} />
        {pluginHeader}
        <div class="stm-rsp-modal-body">{children}</div>
        {footer && <div class="stm-rsp-modal-foot stn-dialog-actions">{footer}</div>}
      </div>
    </div>,
    host ?? document.body,
  );
}

export function RspImeInput({
  value,
  onCommit,
  placeholder,
  className = 'stm-rsp-inp',
  ariaLabel,
  autoFocus = false,
}: {
  value: string;
  onCommit: (next: string) => void;
  placeholder?: string;
  className?: string;
  ariaLabel?: string;
  autoFocus?: boolean;
}) {
  const inputRef = useRef<HTMLInputElement>(null);
  useEffect(() => {
    if (autoFocus) {
      requestAnimationFrame(() => inputRef.current?.focus());
    }
  }, [autoFocus]);

  return (
    <SearchField inputRef={inputRef} type="text" class={className} placeholder={placeholder}
      aria-label={ariaLabel ?? placeholder} value={value} onSearch={onCommit} />
  );
}

export function RspExpandableSearch({
  value,
  onSearch,
  placeholder,
  focusOnMount = false,
}: {
  value: string;
  onSearch: (next: string) => void;
  placeholder: string;
  focusOnMount?: boolean;
}) {
  const wrapRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!focusOnMount) return;
    requestAnimationFrame(() => {
      wrapRef.current?.querySelector<HTMLInputElement>('input')?.focus();
    });
  }, []);
  return (
    <div ref={wrapRef} class="stm-rsp-search-box">
      <ImeSearchInput value={value} onSearch={onSearch} placeholder={placeholder} />
    </div>
  );
}

export function RspChevron({ dir = 'down', size = 12 }: { dir?: 'down' | 'up'; size?: number }) {
  return (
    <svg
      class="stm-rsp-chev-svg"
      width={size}
      height={size}
      viewBox="0 0 16 16"
      fill="none"
      stroke="currentColor"
      stroke-width="1.9"
      stroke-linecap="round"
      stroke-linejoin="round"
      aria-hidden="true"
    >
      {dir === 'up' ? <path d="m4 10 4-4 4 4" /> : <path d="m4 6 4 4 4-4" />}
    </svg>
  );
}

export function RspSearchBtn({
  active,
  onClick,
  title = '搜索',
}: {
  active: boolean;
  onClick: () => void;
  title?: string;
}) {
  return (
    <button data-stn-part="icon"
      type="button"
      class={`stm-rsp-srch-ico ${active ? 'on' : ''}`}
      aria-expanded={active}
      aria-label={title}
      title={title}
      onClick={onClick}
    >
      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
        <circle cx="11" cy="11" r="7" />
        <path d="m20 20-3.5-3.5" />
      </svg>
    </button>
  );
}

export function RspStatusBar({
  active,
  label,
  count,
  open,
  onToggle,
  batchPick,
}: {
  active: boolean;
  label: string;
  count: number;
  open: boolean;
  onToggle: () => void;
  batchPick?: {
    allSelected: boolean;
    onToggleSelect: () => void;
  };
}) {
  return (
    <div
      data-stn-part="fold-trigger" class={`stm-rsp-sec-bar ${active ? 'is-active' : ''}`}
      role="button"
      tabIndex={0}
      aria-expanded={open}
      onClick={onToggle}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          onToggle();
        }
      }}
    >
      <span class="stm-rsp-sec-left">
        {active && <span class="stm-rsp-sec-dot" aria-hidden="true" />}
        <span>{label} ({count})</span>
      </span>
      <span class="stm-rsp-sec-right">
        {batchPick && count > 0 && (
          <button
            type="button"
            data-stn-action="tool" class="stm-rsp-sec-pick"
            onClick={(e) => {
              e.stopPropagation();
              batchPick.onToggleSelect();
            }}
          >
            {batchPick.allSelected ? '取消' : '全选'}
          </button>
        )}
        <span class="stm-rsp-sec-chev">
          <span>{open ? '收起' : '展开'}</span>
          <RspChevron dir={open ? 'up' : 'down'} size={12} />
        </span>
      </span>
    </div>
  );
}

export interface GroupOption {
  value: string;
  label: string;
  count?: number;
}

export function RspGroupPickerModal({
  title,
  options,
  selected,
  allOption,
  emptyOption,
  allowCreate = false,
  createPlaceholder = '搜索或输入新分组名…',
  searchPlaceholder = '搜索分组…',
  onSelect,
  onClose,
}: {
  title: string;
  options: GroupOption[];
  selected: string;
  allOption?: { value: string; label: string; count?: number };
  emptyOption?: { value: string; label: string; count?: number };
  allowCreate?: boolean;
  createPlaceholder?: string;
  searchPlaceholder?: string;
  onSelect: (value: string) => void;
  onClose: () => void;
}) {
  const [query, setQuery] = useState('');
  const showSearch = allowCreate || options.length >= 6;
  const qKey = searchKey(query);

  const indexed = useMemo(() => options.map(option => ({ option, key: searchKey(option.label) })), [options]);
  const filtered = useMemo(() => qKey
    ? indexed.filter(row => row.key.includes(qKey)).map(row => row.option)
    : options, [indexed, options, qKey]);
  const [limit, setLimit] = useState(40);

  const cleanNew = query.trim();
  const exactExists = cleanNew
    ? options.some((o) => o.label.toLowerCase() === cleanNew.toLowerCase() || o.value.toLowerCase() === cleanNew.toLowerCase())
    : false;

  return (
    <RspModal title={title} onClose={onClose}>
      {showSearch && (
        <div class="stm-rsp-picker-search">
          <RspImeInput
            value={query}
            onCommit={text => { setLimit(40); setQuery(text); }}
            placeholder={allowCreate ? createPlaceholder : searchPlaceholder}
            autoFocus
          />
          {allowCreate && cleanNew && !exactExists && (
            <button data-stn-intent="create"
              type="button"
              class="stm-rsp-btn primary"
              onClick={() => {
                onSelect(cleanNew);
                onClose();
              }}
            >
              新建「{cleanNew}」
            </button>
          )}
        </div>
      )}
      <div data-stn-part="options" class="stm-rsp-picker-list">
        {allOption && !qKey && (
          <button
            type="button"
            data-stn-part="option" class={`stm-rsp-picker-item ${selected === allOption.value ? 'on' : ''}`}
            onClick={() => {
              onSelect(allOption.value);
              onClose();
            }}
          >
            <span>{allOption.label}</span>
            {allOption.count !== undefined && <span class="stm-rsp-picker-cnt">{allOption.count}</span>}
          </button>
        )}
        {emptyOption && !qKey && (
          <button
            type="button"
            data-stn-part="option" class={`stm-rsp-picker-item ${selected === emptyOption.value ? 'on' : ''}`}
            onClick={() => {
              onSelect(emptyOption.value);
              onClose();
            }}
          >
            <span>{emptyOption.label}</span>
            {emptyOption.count !== undefined && <span class="stm-rsp-picker-cnt">{emptyOption.count}</span>}
          </button>
        )}
        {filtered.slice(0, limit).map((opt) => (
          <button
            key={opt.value}
            type="button"
            data-stn-part="option" class={`stm-rsp-picker-item ${selected === opt.value ? 'on' : ''}`}
            onClick={() => {
              onSelect(opt.value);
              onClose();
            }}
          >
            <span>{opt.label}</span>
            {opt.count !== undefined && <span class="stm-rsp-picker-cnt">{opt.count}</span>}
          </button>
        ))}
        {filtered.length > limit && <button type="button" class="stm-rsp-picker-item"
          onClick={() => setLimit(n => n + 40)}>加载更多（{limit} / {filtered.length}）</button>}
        {!filtered.length && !(allowCreate && cleanNew && !exactExists) && (
          <div class="stm-rsp-empty">没有匹配的分组</div>
        )}
      </div>
    </RspModal>
  );
}


// Shared selectable row control. Keep the 18px footprint and native button
// keyboard handling in rule, script, extension and grouping views.
export function RspBatchCheck({checked,label,onChange}: {
  checked: boolean; label: string; onChange: () => void;
}) {
  return <button type="button" role="checkbox" data-stn-part="check" data-stn-compact="" aria-checked={checked}
    aria-label={label} class={'stm-rsp-chk' + (checked ? ' on' : '')}
    onClick={event => { event.stopPropagation(); onChange(); }}>
    <span data-stn-part="check-indicator" aria-hidden="true">{checked ? '✓' : ''}</span>
  </button>;
}
