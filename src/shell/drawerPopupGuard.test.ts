import { describe, expect, it, vi } from 'vitest';
import { createNestedLayerGuard, NESTED_POPUP_Z_INDEX, resolveEventElement, syncNestedPopupLayer } from './drawerPopupGuard';

interface MockStyle {
  display: string;
  visibility: string;
  opacity: string;
  zIndex: string;
  position: string;
  pointerEvents: string;
  priorities: Record<string, string>;
  values: Record<string, string>;
  setProperty: (prop: string, value: string, priority?: string) => void;
  getPropertyValue: (prop: string) => string;
  getPropertyPriority: (prop: string) => string;
  removeProperty: (prop: string) => void;
}

interface MockEl {
  id: string;
  hidden: boolean;
  dataset: Record<string, string>;
  parentElement: MockEl | null;
  children: MockEl[];
  classes: Set<string>;
  classList: {
    contains: (c: string) => boolean;
    add: (c: string) => void;
    remove: (c: string) => void;
  };
  style: MockStyle;
  closest: (sel: string) => MockEl | null;
}

function makeEl(opts: {
  id?: string;
  classes?: string[];
  display?: string;
  visibility?: string;
  opacity?: string;
  zIndex?: string;
  position?: string;
  pointerEvents?: string;
  parent?: MockEl | null;
} = {}): MockEl {
  const classes = new Set(opts.classes ?? []);
  const values: Record<string, string> = {};
  const priorities: Record<string, string> = {};
  const style: MockStyle = {
    display: opts.display ?? 'flex',
    visibility: opts.visibility ?? 'visible',
    opacity: opts.opacity ?? '1',
    zIndex: opts.zIndex ?? '4001',
    position: opts.position ?? 'absolute',
    pointerEvents: opts.pointerEvents ?? 'auto',
    values,
    priorities,
    setProperty(prop, value, priority = '') {
      values[prop] = value;
      priorities[prop] = priority;
      if (prop === 'z-index') style.zIndex = value;
      if (prop === 'position') style.position = value;
      if (prop === 'pointer-events') style.pointerEvents = value;
    },
    getPropertyValue(prop) {
      return values[prop] ?? '';
    },
    getPropertyPriority(prop) {
      return priorities[prop] ?? '';
    },
    removeProperty(prop) {
      delete values[prop];
      delete priorities[prop];
      if (prop === 'z-index') style.zIndex = opts.zIndex ?? '4001';
      if (prop === 'position') style.position = opts.position ?? 'absolute';
      if (prop === 'pointer-events') style.pointerEvents = opts.pointerEvents ?? 'auto';
    },
  };
  const el: MockEl = {
    id: opts.id ?? '',
    hidden: false,
    dataset: {},
    parentElement: opts.parent ?? null,
    children: [],
    classes,
    classList: {
      contains: (c) => classes.has(c),
      add: (c) => { classes.add(c); },
      remove: (c) => { classes.delete(c); },
    },
    style,
    closest(sel) {
      let cur: MockEl | null = el;
      while (cur) {
        if (sel.startsWith('#') && cur.id === sel.slice(1)) return cur;
        if (sel.startsWith('.') && cur.classes.has(sel.slice(1))) return cur;
        cur = cur.parentElement;
      }
      return null;
    },
  };
  if (opts.parent) opts.parent.children.push(el);
  return el;
}

function withMockDom(
  bodyClasses: string[],
  openDrawers: MockEl[],
  fn: (env: { body: MockEl; listeners: Map<string, Set<EventListener>> }) => void,
): void {
  const prevDoc = globalThis.document;
  const prevCs = globalThis.getComputedStyle;
  const prevElement = globalThis.Element;
  const listeners = new Map<string, Set<EventListener>>();
  const docEl = makeEl({ id: 'html' });
  const body = makeEl({ id: 'body', classes: bodyClasses, parent: docEl });

  try {
    (globalThis as Record<string, unknown>).Element = Object;
    (globalThis as Record<string, unknown>).getComputedStyle = (el: MockEl) => el.style;
    (globalThis as Record<string, unknown>).document = {
      documentElement: docEl,
      body,
      querySelectorAll: (sel: string) => {
        if (sel === '.drawer-content.openDrawer:not(.pinnedOpen)') {
          return openDrawers.filter((d) => d.classes.has('openDrawer') && !d.classes.has('pinnedOpen'));
        }
        return [];
      },
      addEventListener: (type: string, cb: EventListener) => {
        if (!listeners.has(type)) listeners.set(type, new Set());
        listeners.get(type)!.add(cb);
      },
      removeEventListener: (type: string, cb: EventListener) => {
        listeners.get(type)?.delete(cb);
      },
    };
    fn({ body, listeners });
  } finally {
    (globalThis as Record<string, unknown>).document = prevDoc;
    (globalThis as Record<string, unknown>).getComputedStyle = prevCs;
    (globalThis as Record<string, unknown>).Element = prevElement;
  }
}

describe('drawerPopupGuard (#character_popup layering & outside-click close protection)', () => {
  it('lifts #character_popup above drawer backdrop when third-party theme overrides z-index below 2147483645', () => {
    withMockDom(['stn-shell', 'stn-open-modal'], [], ({ body }) => {
      const popup = makeEl({ id: 'character_popup', parent: body, zIndex: '4001', display: 'flex' });

      syncNestedPopupLayer(popup as unknown as HTMLElement);
      expect(popup.style.getPropertyValue('z-index')).toBe(String(NESTED_POPUP_Z_INDEX));
      expect(popup.style.getPropertyPriority('z-index')).toBe('important');
      expect(popup.dataset.stnPopupLifted).toBe('1');

      // Restores cleanly when shell is turned off
      body.classList.remove('stn-shell');
      syncNestedPopupLayer(popup as unknown as HTMLElement);
      expect(popup.style.getPropertyValue('z-index')).toBe('');
      expect(popup.dataset.stnPopupLifted).toBeUndefined();
    });
  });

  it('restores original inline styles when leaving three-column mode', () => {
    withMockDom(['stn-shell', 'stn-open-modal'], [], ({ body }) => {
      const popup = makeEl({ id: 'character_popup', parent: body });
      popup.style.setProperty('z-index', '4001', 'important');
      popup.style.setProperty('pointer-events', 'none');

      syncNestedPopupLayer(popup as unknown as HTMLElement);
      expect(popup.style.getPropertyValue('z-index')).toBe(String(NESTED_POPUP_Z_INDEX));
      body.classList.remove('stn-shell');
      syncNestedPopupLayer(popup as unknown as HTMLElement);
      expect(popup.style.getPropertyValue('z-index')).toBe('4001');
      expect(popup.style.getPropertyPriority('z-index')).toBe('important');
      expect(popup.style.getPropertyValue('pointer-events')).toBe('none');
    });
  });

  it('also lifts a dedicated popup wrapper when a theme nests #character_popup inside a shadow wrapper', () => {
    withMockDom(['stn-shell', 'stn-open-modal'], [], ({ body }) => {
      const wrapper = makeEl({ id: 'shadow_character_popup', parent: body, zIndex: '3000', display: 'block' });
      const popup = makeEl({ id: 'character_popup', parent: wrapper, zIndex: '4001', display: 'flex' });

      syncNestedPopupLayer(popup as unknown as HTMLElement);
      expect(popup.style.getPropertyValue('z-index')).toBe(String(NESTED_POPUP_Z_INDEX));
      expect(wrapper.style.getPropertyValue('z-index')).toBe(String(NESTED_POPUP_Z_INDEX));

      popup.style.display = 'none';
      syncNestedPopupLayer(popup as unknown as HTMLElement);
      expect(popup.style.getPropertyValue('z-index')).toBe('');
      expect(wrapper.style.getPropertyValue('z-index')).toBe('');
    });
  });

  it('never auto-closes #character_popup when stn-shell is off (vanilla/Luker third-party theme mode)', () => {
    withMockDom([], [], () => {
      const guard = createNestedLayerGuard();
      expect(guard.shouldCloseNestedLayer('#character_popup')).toBe(false);
    });
  });

  it('pins open drawers across pointerdown/mousedown/click when clicking non-input areas of #character_popup in shell mode', () => {
    vi.useFakeTimers();
    try {
      const rightDrawer = makeEl({ id: 'right-nav-panel', classes: ['drawer-content', 'openDrawer'] });
      withMockDom(['stn-shell', 'stn-open-modal'], [rightDrawer], ({ body, listeners }) => {
        const popup = makeEl({ id: 'character_popup', parent: body });
        const header = makeEl({ id: 'character_popup_text', parent: popup });
        const guard = createNestedLayerGuard();

        // Clicking a non-input region inside #character_popup (e.g. title header)
        guard.onLayerPress({ target: header } as unknown as Event);
        expect(rightDrawer.classes.has('pinnedOpen')).toBe(true);
        expect(guard.shouldCloseNestedLayer('#character_popup')).toBe(false);

        // Even 100ms later while mouse button is still held before click finishes, pin remains active
        vi.advanceTimersByTime(100);
        expect(rightDrawer.classes.has('pinnedOpen')).toBe(true);

        // Once click finishes, pin is cleaned up on next tick
        for (const cb of listeners.get('click') ?? []) cb({} as Event);
        vi.advanceTimersByTime(0);
        expect(rightDrawer.classes.has('pinnedOpen')).toBe(false);
      });
    } finally {
      vi.useRealTimers();
    }
  });

  it('allows closeNestedOf when closing #right-nav-panel via backdrop or close button (not clicking inside popup)', () => {
    const rightDrawer = makeEl({ id: 'right-nav-panel', classes: ['drawer-content', 'openDrawer'] });
    withMockDom(['stn-shell', 'stn-open-modal'], [rightDrawer], ({ body }) => {
      const guard = createNestedLayerGuard();
      // Clicking dark backdrop (target === body) does NOT pin drawer and allows nested close
      guard.onLayerPress({ target: body } as unknown as Event);
      expect(rightDrawer.classes.has('pinnedOpen')).toBe(false);
      expect(guard.shouldCloseNestedLayer('#character_popup')).toBe(true);
    });
  });

  it('lifts multi-child #movingDivs stacking context without forcing pointer-events:auto on the pass-through container', () => {
    withMockDom(['stn-shell', 'stn-open-modal'], [], ({ body }) => {
      const movingDivs = makeEl({ id: 'movingDivs', parent: body, zIndex: '999', position: 'fixed', pointerEvents: 'none', display: 'block' });
      const popup = makeEl({ id: 'character_popup', classes: ['open'], parent: movingDivs, zIndex: '4001', display: 'flex', pointerEvents: 'none' });
      makeEl({ id: 'world_popup', parent: movingDivs, zIndex: '4001', display: 'none' });

      syncNestedPopupLayer(popup as unknown as HTMLElement);
      expect(movingDivs.style.getPropertyValue('z-index')).toBe(String(NESTED_POPUP_Z_INDEX));
      expect(movingDivs.style.getPropertyValue('pointer-events')).toBe('');
      expect(popup.style.getPropertyValue('z-index')).toBe(String(NESTED_POPUP_Z_INDEX));
      expect(popup.style.getPropertyValue('pointer-events')).toBe('auto');

      popup.style.display = 'none';
      syncNestedPopupLayer(popup as unknown as HTMLElement);
      expect(movingDivs.style.getPropertyValue('z-index')).toBe('');
      expect(popup.style.getPropertyValue('z-index')).toBe('');
      expect(popup.style.getPropertyValue('pointer-events')).toBe('');
    });
  });

  it('does not lift or enable pointer-events on a theme-hidden closed #character_popup (opacity:0 without .open)', () => {
    withMockDom(['stn-shell', 'stn-open-modal'], [], ({ body }) => {
      const popup = makeEl({ id: 'character_popup', parent: body, display: 'flex', opacity: '0', pointerEvents: 'none' });
      syncNestedPopupLayer(popup as unknown as HTMLElement);
      expect(popup.style.getPropertyValue('z-index')).toBe('');
      expect(popup.style.getPropertyValue('pointer-events')).toBe('');
    });
  });

  it('keeps temporary drawer pin intact across >500ms long-press / text selection until click release', () => {
    vi.useFakeTimers();
    try {
      const rightDrawer = makeEl({ id: 'right-nav-panel', classes: ['drawer-content', 'openDrawer'] });
      withMockDom(['stn-shell', 'stn-open-modal'], [rightDrawer], ({ body, listeners }) => {
        const popup = makeEl({ id: 'character_popup', classes: ['open'], parent: body });
        const header = makeEl({ id: 'character_popup_text', parent: popup });
        const guard = createNestedLayerGuard();

        guard.onLayerPress({ target: header } as unknown as Event);
        vi.advanceTimersByTime(800);
        expect(rightDrawer.classes.has('pinnedOpen')).toBe(true);

        for (const cb of listeners.get('click') ?? []) cb({} as Event);
        vi.advanceTimersByTime(0);
        expect(rightDrawer.classes.has('pinnedOpen')).toBe(false);
      });
    } finally {
      vi.useRealTimers();
    }
  });

  it('resolves parent element when event target is a Text-like node', () => {
    const parent = makeEl({ id: 'character_popup_text' });
    const prevElement = globalThis.Element;
    try {
      class FakeElement {}
      (globalThis as Record<string, unknown>).Element = FakeElement;
      const textNode = { parentElement: parent } as unknown as EventTarget;
      expect(resolveEventElement(textNode)).toBe(parent);
    } finally {
      (globalThis as Record<string, unknown>).Element = prevElement;
    }
  });
});
