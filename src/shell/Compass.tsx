import { SearchField } from '../ui/SearchField';
import { useLayoutEffect, useRef, useState } from 'preact/hooks';
import { allItems, compassDrop, compassItems, defaultItems, moveItem, type CompassKey, type CompassPrefs } from '../core/compass';
import { isTextEntryTarget } from '../core/mobileViewportGuard';
import './compass.css';

const paths = {
  card: 'M2 5h20v14H2z M6 10a2 2 0 1 0 4 0a2 2 0 1 0-4 0 M5 16q3-5 6 0 M14 10h5 M14 14h3',
  paint: 'M3 3h18v18H3z M3 18l5-5 3 3 5-6 5 5 M8 7a1 1 0 1 0 .1 0',
  gallery: 'M5 3h16v14H5z M2 7v14h16 M5 14l4-4 3 3 4-5 5 5 M9 7a1 1 0 1 0 .1 0',
  bonus: 'M11 2Q10 10 2 11Q10 12 11 20Q12 12 20 11Q12 10 11 2Z M19 16v6 M16 19h6',
  voice: 'M9 5a3 3 0 0 1 6 0v7a3 3 0 0 1-6 0z M5 10v2a7 7 0 0 0 14 0v-2 M12 19v3 M9 22h6',
  memory: 'M5 5h4v4H5z M15 5h4v4h-4z M10 15h4v4h-4z M9 7h6 M7 9l4 6 M17 9l-4 6',
  catalog: 'M3 5h18 M3 12h14 M3 19h10',
  notebook: 'M5 2h15v20H5z M9 8h7 M9 12h5',
  search: 'M18 10a8 8 0 1 1-16 0a8 8 0 1 1 16 0 M16 16l6 6',
  shelf: 'M2 4h5v16H2z M10 4v16 M13 5l4-1 5 15-4 1z',
  worlds: 'M4 21V5q0-2 2-2h14v18H6a2 2 0 0 1 0-4h14 M16 10a4 4 0 1 1-8 0a4 4 0 1 1 8 0 M12 6v8 M8 10h8',
  presets: 'M2 5h6m4 0h10 M2 12h12m4 0h4 M2 19h6m4 0h10 M8 3h4v4H8z M14 10h4v4h-4z M8 17h4v4H8z',
  scripts: 'M7 5l-6 7 6 7 M17 5l6 7-6 7 M14 3l-4 18',
  regex: 'M15 2v12 M9.8 5l10.4 6 M9.8 11l10.4-6 M6 19a1.5 1.5 0 1 1-3 0a1.5 1.5 0 1 1 3 0',
  plugins: 'M3 9V4h6a3 3 0 1 1 6 0h5v6a3 3 0 1 0 0 6v5h-6a3 3 0 1 0-6 0H3v-6a3 3 0 1 0 0-6Z',
  looks: 'M12 22A10 10 0 1 1 22 12Q22 16 16 16Q13 16 15 19Q16 22 12 22 M6 11h1 M10 7h1 M16 8h1',
  personas: 'M16 7a4 4 0 1 1-8 0a4 4 0 1 1 8 0 M4 21a8 8 0 0 1 16 0Z',
  models: 'M9 3v5 M15 3v5 M5 8h14v3a7 7 0 0 1-14 0Z M12 18v4',
  vars: 'M8 3Q5 3 5 7v2q0 3-3 3q3 0 3 3v2q0 4 3 4 M16 3q3 0 3 4v2q0 3 3 3q-3 0-3 3v2q0 4-3 4',
  flow: 'M3 21V11 M11 21V3 M19 21V7',
  edit: 'M3 21l1-6L17 2l5 5L9 20z M14 5l5 5',
};
function Icon({ id }: { id: CompassKey | 'edit' }) {
  return <svg data-module={id} width="18" height="18" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.7" fill="none"
    stroke-linejoin="round" stroke-linecap="round" aria-hidden="true">
    {id === 'hub' ? <>
      <circle cx="12" cy="12" r="10.5" stroke-width="1.4" />
      <path d="M18.2 4.2L14 13.5 5.8 19.8 10 10.5Z" fill="currentColor" stroke="none"/>
      <circle cx="12" cy="12" r="1.35" fill="var(--sp-paper)" stroke="none" />
    </> : <path d={paths[id]} />}
  </svg>;
}

/** The resting tab has a detailed dial; the open menu keeps its compact hub icon. */
function CompassDial({ floating }: { floating: boolean }) {
  return <svg class="sp-dial" viewBox="0 0 46 48" fill="none" aria-hidden="true">
    {floating ? <circle cx="23.5" cy="24" r="21.9" fill="var(--sp-paper)" stroke="var(--sp-quiet)" stroke-opacity=".55" stroke-width=".95" /> :
    <path d="M48 .7H44Q40 2.1 34 2.1H23.5A21.9 21.9 0 0 0 23.5 45.9H34Q40 45.9 44 47.3H48"
      fill="var(--sp-paper)" stroke="var(--sp-quiet)" stroke-opacity=".55" stroke-width=".95" />}
    <g transform="translate(23.5 24)">
      <circle r="17.7" stroke="currentColor" stroke-width="1.05" fill="currentColor" fill-opacity=".09" />
      {Array.from({ length: 12 }, (_, i) => (
        <path key={i} transform={`rotate(${i * 30})`} stroke="currentColor"
          stroke-width={i % 3 ? .63 : 1.38} d={i % 3 ? 'M0 -15.9v1.8' : 'M0 -15.9v3.25'} />
      ))}
      <g transform="rotate(36)">
        <path d="M0 -13.7L4.75 0H-4.75Z" fill="currentColor" />
        <path d="M0 13.7L4.75 -.12H-4.75Z" fill="var(--sp-quiet)" />
        <circle r="2.34" fill="var(--sp-paper)" />
      </g>
    </g>
  </svg>;
}

interface Props {
  prefs: CompassPrefs;
  shell: boolean;
  onChange: (patch: Partial<CompassPrefs>) => void;
  onOpen: (id: CompassKey) => void;
}

export function Compass({ prefs, shell, onChange, onOpen }: Props) {
  const [mode, setMode] = useState<'idle' | 'rail' | 'edit'>('idle');
  const [otherField, setOtherField] = useState(false);
  const frame = useRef<HTMLDivElement>(null);
  const drag = useRef<{ id: number; x: number; y: number; pin: DOMRect; area: DOMRect; moved: boolean }>();
  const ignoreClick = useRef(false);
  const available = allItems.filter(id => shell || (id !== 'search' && id !== 'shelf'));
  const close = () => setMode('idle');
  useLayoutEffect(() => {
    if (mode === 'edit') return;
    const keyboard = () => {
      const target = document.activeElement;
      // Keep the compass usable above the soft keyboard, without covering
      // unrelated search fields, editors or third-party controls.
      const hide = (navigator.maxTouchPoints > 0 || window.matchMedia('(pointer:coarse)').matches)
        && isTextEntryTarget(target) && !target?.matches('#send_textarea, #prompt_textarea, #send_form [contenteditable=true]');
      if (hide) close();
      setOtherField(hide);
    };
    keyboard();
    document.addEventListener('focusin', keyboard);
    document.addEventListener('focusout', keyboard);
    return () => {
      document.removeEventListener('focusin', keyboard);
      document.removeEventListener('focusout', keyboard);
    };
  }, [mode]);
  useLayoutEffect(() => {
    if (mode !== 'rail') return;
    const outside = (e: Event) => { if (!frame.current?.contains(e.target as Node)) close(); };
    const escape = (e: KeyboardEvent) => {
      if (e.key !== 'Escape' || e.isComposing) return;
      e.preventDefault();
      e.stopPropagation();
      close();
      requestAnimationFrame(() => frame.current?.querySelector('button')?.focus({ preventScroll: true }));
    };
    document.addEventListener('pointerdown', outside, true);
    document.addEventListener('focusin', outside, true);
    document.addEventListener('keydown', escape, true);
    return () => {
      document.removeEventListener('pointerdown', outside, true);
      document.removeEventListener('focusin', outside, true);
      document.removeEventListener('keydown', escape, true);
    };
  }, [mode]);

  // Keep the hit area inside the actual chat viewport, not a theme's sometimes stale
  // --topBarBlockSize. Coalesce keyboard animation events into one measurement per frame.
  useLayoutEffect(() => {
    const el = frame.current;
    if (!el || otherField || mode === 'edit') return;
    const nav = document.querySelector(shell ? '#stn-shell-root .stn-nav' : '#top-bar');
    const composer = document.querySelector('#send_form');
    const vv = window.visualViewport;
    const update = () => {
      const top = nav?.getBoundingClientRect().bottom ?? 0;
      const form = composer?.getBoundingClientRect();
      const offsetY = vv?.offsetTop ?? 0, offsetX = vv?.offsetLeft ?? 0;
      const inset = (edge: string, value: number) => {
        const size = Math.max(0, Math.ceil(value)) + 'px';
        if (el.style.getPropertyValue('--sp-' + edge) !== size) el.style.setProperty('--sp-' + edge, size);
      };
      // A theme can use a full-height form wrapper or a stale layout during IME
      // dismissal. Do not reduce the rail to just its padding or the drag range to 0.
      const height = vv?.height || window.innerHeight;
      const topEdge = top < offsetY + height / 2 ? Math.max(offsetY, top) : offsetY;
      const bottomEdge = offsetY + height;
      const formTop = form?.height && form.top >= topEdge + 120 ? Math.min(bottomEdge, form.top) : bottomEdge;
      inset('top', topEdge + 8);
      inset('bottom', window.innerHeight - formTop + 8);
      inset('left', offsetX);
      inset('right', vv ? window.innerWidth - vv.width - offsetX : 0);
    };
    update();
    let raf = 0;
    const schedule = () => {
      if (!raf) raf = requestAnimationFrame(() => { raf = 0; update(); });
    };
    const observer = typeof ResizeObserver === 'function' ? new ResizeObserver(schedule) : null;
    if (nav) observer?.observe(nav);
    if (composer) observer?.observe(composer);
    window.addEventListener('resize', schedule);
    vv?.addEventListener('resize', schedule);
    vv?.addEventListener('scroll', schedule);
    return () => {
      if (raf) cancelAnimationFrame(raf);
      observer?.disconnect();
      window.removeEventListener('resize', schedule);
      vv?.removeEventListener('resize', schedule);
      vv?.removeEventListener('scroll', schedule);
    };
  }, [otherField, mode === 'edit', shell]);

  if (otherField && mode !== 'edit') return null;
  const floating = prefs.x !== undefined;
  const xRatio = prefs.x ?? (prefs.left ? 0 : 1);
  return <div class={'sp-compass' + (floating ? ' is-free' : prefs.left ? ' is-left' : '') + (prefs.y > 0.5 ? ' is-up' : '')} ref={frame}
    style={{ '--sp-x': xRatio, '--sp-y': prefs.y, '--sp-side': Math.min(prefs.y, 1 - prefs.y) }}>
    {mode === 'idle' && <button type="button" class="sp-pin" aria-label="展开快捷入口" title="快捷入口 · 自由拖动，靠近左右边缘吸附"
      onTouchStart={e => {
        // Suppress the emulated click so it cannot hit the first shortcut after the pin unmounts.
        if (e.cancelable && e.touches.length === 1) e.preventDefault();
      }}
      onPointerDown={e => {
        if (!e.isPrimary || e.button !== 0) return;
        ignoreClick.current = false;
        e.currentTarget.setPointerCapture(e.pointerId);
        drag.current = { id: e.pointerId, x: e.clientX, y: e.clientY,
          pin: e.currentTarget.getBoundingClientRect(), area: frame.current!.getBoundingClientRect(), moved: false };
      }}
      onPointerMove={e => {
        const d = drag.current;
        if (!d || e.pointerId !== d.id) return;
        const x = e.clientX - d.x, y = e.clientY - d.y;
        if (!d.moved && Math.hypot(x, y) < (e.pointerType === 'touch' ? 12 : 7)) return;
        if (!d.moved) e.currentTarget.dataset.dragging = 'true';
        d.moved = true;
        const dx = Math.max(d.area.left - d.pin.left, Math.min(x, d.area.right - d.pin.right));
        const dy = Math.max(d.area.top - d.pin.top, Math.min(y, d.area.bottom - d.pin.bottom));
        e.currentTarget.style.translate = dx + 'px ' + dy + 'px';
      }}
      onLostPointerCapture={e => {
        if (drag.current?.id !== e.pointerId) return;
        drag.current = undefined;
        delete e.currentTarget.dataset.dragging;
        e.currentTarget.style.translate = '';
      }}
      onPointerUp={e => {
        const d = drag.current;
        if (!d || e.pointerId !== d.id) return;
        drag.current = undefined;
        delete e.currentTarget.dataset.dragging;
        e.currentTarget.style.translate = '';
        if (d.moved) {
          ignoreClick.current = true;
          const area = frame.current!.getBoundingClientRect();
          if (area.width <= d.pin.width || area.height <= d.pin.height) return;
          onChange(compassDrop(d.pin.left + e.clientX - d.x - area.left, d.pin.top + e.clientY - d.y - area.top,
            area.width - d.pin.width, area.height - d.pin.height));
        } else if (e.pointerType === 'touch') {
          // Chromium can omit the click for a second touch immediately after dragging.
          setMode('rail');
        }
      }}
      onClick={e => {
        if (ignoreClick.current && e.detail) { ignoreClick.current = false; return; }
        setMode('rail');
      }}><CompassDial floating={floating} /></button>}
    {mode === 'rail' && <nav class="sp-rail" data-stn-part="rail" aria-label="快捷入口">
      <div class="sp-shortcuts">
        {prefs.items.filter(id => available.includes(id)).map(id =>
          <button type="button" key={id} data-entry={id}
            title={id === 'voice' ? '打开星声工坊，不自动朗读' : id === 'bonus' ? '打开番外工坊，不自动抽取' : compassItems[id]}
            onClick={() => { close(); onOpen(id); }}>
            <Icon id={id} />{compassItems[id]}
          </button>)}
      </div>
      <button type="button" data-stn-action="tool" class="sp-edit" onClick={() => setMode('edit')}><Icon id="edit"/>编辑</button>
      <button type="button" hidden data-compass-back onClick={close}>收起</button>
    </nav>}
    {mode === 'edit' && <Editor selected={prefs.items} available={available}
      done={items => { if (items) onChange({ items }); setMode('rail'); }} />}
  </div>;
}

function Editor({ selected, available, done }: {
  selected: CompassKey[]; available: CompassKey[]; done: (items?: CompassKey[]) => void;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [draft, setDraft] = useState(selected);
  const [q, setQ] = useState('');
  const [drop, setDrop] = useState(-1);
  const dragId = useRef<number>();
  const choices = available.filter(id => !draft.includes(id) && compassItems[id].toLowerCase().includes(q.trim().toLowerCase()));
  useLayoutEffect(() => {
    const el = dialog.current!;
    el.showModal();
    return () => el.close();
  }, []);

  return <dialog class="sp-editor" data-stn-part="drawer" aria-label="编辑快捷入口" ref={dialog}
    onCancel={e => { e.preventDefault(); done(); }}
    onClick={e => { if (e.target === e.currentTarget) done(); }}>
    <div class="sp-edit-wrap">
      <header>
        <button type="button" data-stn-action="tool" data-compass-back onClick={() => done()}>取消</button>
        <strong>编辑快捷入口</strong>
        <button data-stn-intent="save" type="button" onClick={() => done(draft)}>完成</button>
      </header>
      <div class="sp-edit-scroll">
        <div class="sp-section"><b>已添加 <small>{draft.length}</small></b>拖动右侧调整顺序</div>
        {draft.map((id, i) => <div key={id} class={'sp-entry' + (drop === i ? ' sp-drop' : '')} data-row={i}>
          <button type="button" data-stn-action="tool" class="sp-minus" aria-label={'移除' + compassItems[id]}
            onClick={() => setDraft(draft.filter(key => key !== id))}><span>−</span></button>
          <Icon id={id} />{compassItems[id]}{!available.includes(id) && <small>仅三栏</small>}
          <button type="button" class="sp-grip" aria-label={'排序' + compassItems[id]} title="拖动或按上下键排序"
            onKeyDown={e => {
              if (e.key !== 'ArrowUp' && e.key !== 'ArrowDown') return;
              e.preventDefault();
              setDraft(moveItem(draft, i, i + (e.key === 'ArrowUp' ? -1 : 1)));
              const handle = e.currentTarget;
              requestAnimationFrame(() => { handle.focus(); handle.scrollIntoView({ block: 'nearest' }); });
            }}
            onPointerDown={e => {
              if (!e.isPrimary || e.button !== 0) return;
              dragId.current = e.pointerId;
              e.currentTarget.setPointerCapture(e.pointerId);
              setDrop(i);
            }}
            onPointerMove={e => {
              if (dragId.current !== e.pointerId) return;
              const scroll = e.currentTarget.closest('.sp-edit-scroll')!;
              const rect = scroll.getBoundingClientRect();
              if (e.clientY < rect.top + 24) scroll.scrollTop -= 10;
              else if (e.clientY > rect.bottom - 24) scroll.scrollTop += 10;
              const first = scroll.querySelector('[data-row]')!.getBoundingClientRect();
              setDrop(Math.max(0, Math.min(draft.length - 1, Math.floor((e.clientY - first.top) / first.height))));
            }}
            onPointerUp={e => {
              if (dragId.current !== e.pointerId) return;
              dragId.current = undefined;
              setDraft(moveItem(draft, i, drop));
              setDrop(-1);
            }}
            onLostPointerCapture={e => {
              if (dragId.current === e.pointerId) { dragId.current = undefined; setDrop(-1); }
            }}>
            <svg width="16" height="20" viewBox="0 0 16 20" fill="currentColor" aria-hidden="true">
              {[4, 10, 16].map(y => <g key={y}><circle cx="5" cy={y} r="1.4"/><circle cx="11" cy={y} r="1.4"/></g>)}
            </svg>
          </button>
        </div>)}
        <div class="sp-section sp-compass-add-section"><b>可添加</b>不必填满所有位置</div>
        <label class="sp-filter" data-stn-part="search-box"><Icon id="search"/><SearchField type="search" aria-label="搜索其他入口" placeholder="搜索其他入口" value={q}
          onSearch={setQ}/></label>
        <div class="sp-options">
          {choices.map(id => <button key={id} type="button" aria-label={'添加' + compassItems[id]}
            onClick={() => setDraft([...draft, id])}><Icon id={id}/>{compassItems[id]}<span>+</span></button>)}
        </div>
        {!choices.length && <div class="sp-section">{q.trim() ? '没有匹配的入口' : '已全部添加'}</div>}
        <button data-stn-intent="reset" type="button" class="sp-reset" onClick={() => { setDraft([...defaultItems]); setQ(''); }}>恢复默认顺序和入口</button>
      </div>
    </div>
  </dialog>;
}
