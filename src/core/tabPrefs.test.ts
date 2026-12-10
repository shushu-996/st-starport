import { describe, expect, it } from 'vitest';
import {
  desktopGlobalTabOrder,
  moveGlobalTab,
  pinGlobalTab,
  resolveOrderedGlobalTabs,
  setPinnedGlobalTabs,
  toggleGlobalTabVisible,
  unpinGlobalTab,
} from './tabPrefs';

const TABS = ['cards', 'personas', 'illust', 'presets', 'wishes'] as const;
type T = (typeof TABS)[number];

const FULL_TABS = [
  'personas',
  'presets',
  'worlds',
  'models',
  'illust',
  'looks',
  'cards',
  'voice',
  'regex',
  'plugins',
  'scripts',
  'notebook',
  'backup',
  'wishes',
] as const;
type FT = (typeof FULL_TABS)[number];
const DEFAULT_6: readonly FT[] = ['personas', 'presets', 'worlds', 'models', 'illust', 'looks'];

describe('tabPrefs', () => {
  it('returns default order when prefs are empty and appends newly introduced tabs', () => {
    const r0 = resolveOrderedGlobalTabs(TABS, undefined);
    expect(r0.visibleTabs).toEqual([...TABS]);
    expect(r0.isCustomOrder).toBe(false);
    expect(r0.hasHidden).toBe(false);

    const r1 = resolveOrderedGlobalTabs(TABS, { order: ['illust', 'cards'] as T[] });
    expect(r1.visibleTabs).toEqual(['illust', 'cards', 'personas', 'presets', 'wishes']);
    expect(r1.isCustomOrder).toBe(true);
  });

  it('moves tabs up and down and resets order field when back to default', () => {
    const p1 = moveGlobalTab(TABS, undefined, 'illust', -1);
    expect(resolveOrderedGlobalTabs(TABS, p1).visibleTabs).toEqual([
      'cards',
      'illust',
      'personas',
      'presets',
      'wishes',
    ]);
    const p2 = moveGlobalTab(TABS, p1, 'illust', 1);
    expect(p2.order).toBeUndefined();
    expect(resolveOrderedGlobalTabs(TABS, p2).isCustomOrder).toBe(false);
  });

  it('hides tabs, prevents hiding the last visible tab, and keeps deep-linked activeTab in displayTabs', () => {
    let cur = toggleGlobalTabVisible(TABS, undefined, 'presets', false).prefs;
    cur = toggleGlobalTabVisible(TABS, cur, 'wishes', false).prefs;
    const res = resolveOrderedGlobalTabs(TABS, cur, 'wishes');
    expect(res.visibleTabs).toEqual(['cards', 'personas', 'illust']);
    expect(res.displayTabs).toEqual(['cards', 'personas', 'illust', 'wishes']);

    cur = toggleGlobalTabVisible(TABS, cur, 'personas', false).prefs;
    cur = toggleGlobalTabVisible(TABS, cur, 'illust', false).prefs;
    const lastAttempt = toggleGlobalTabVisible(TABS, cur, 'cards', false);
    expect(lastAttempt.blockedLast).toBe(true);
    expect(resolveOrderedGlobalTabs(TABS, lastAttempt.prefs).visibleTabs).toEqual(['cards']);
  });

  it('resolves the 6 default pinned tabs and folds remaining 8 tabs into overflowEntries', () => {
    const res = resolveOrderedGlobalTabs(FULL_TABS, undefined, 'personas', {
      defaultPinned: DEFAULT_6,
      maxPinned: 6,
    });
    expect(res.pinnedTabs).toEqual(['personas', 'presets', 'worlds', 'models', 'illust', 'looks']);
    expect(res.overflowEntries.map((e) => e.tab)).toEqual([
      'cards',
      'voice',
      'regex',
      'plugins',
      'scripts',
      'notebook',
      'backup',
      'wishes',
    ]);
    expect(res.overflowEntries.every((e) => e.visible)).toBe(true);
    expect(res.isCustomOrder).toBe(false);
  });

  it('supports unpinning below 6 slots, pinning up to 6 slots, and drag-reordering pinned tabs', () => {
    const opts = { defaultPinned: DEFAULT_6, maxPinned: 6 };
    // Full at 6/6: pinning another tab reports full: true
    const fullAttempt = pinGlobalTab(FULL_TABS, undefined, 'regex', opts);
    expect(fullAttempt.full).toBe(true);

    // Unpin 'looks' -> 5/6 pinned, 'looks' moves to overflow visible
    const afterUnpin = unpinGlobalTab(FULL_TABS, undefined, 'looks', opts);
    const rUnpinned = resolveOrderedGlobalTabs(FULL_TABS, afterUnpin, undefined, opts);
    expect(rUnpinned.pinnedTabs).toEqual(['personas', 'presets', 'worlds', 'models', 'illust']);
    expect(rUnpinned.overflowEntries.some((x) => x.tab === 'looks' && x.visible)).toBe(true);

    // Pin 'regex' (even if it was hidden first, pinning auto-unhides it!)
    const hiddenRegex = toggleGlobalTabVisible(FULL_TABS, afterUnpin, 'regex', false, opts).prefs;
    const pinnedRegex = pinGlobalTab(FULL_TABS, hiddenRegex, 'regex', opts);
    expect(pinnedRegex.full).toBe(false);
    expect(pinnedRegex.slot).toBe(6);
    const rPinned = resolveOrderedGlobalTabs(FULL_TABS, pinnedRegex.prefs, undefined, opts);
    expect(rPinned.pinnedTabs).toEqual(['personas', 'presets', 'worlds', 'models', 'illust', 'regex']);
    expect(rPinned.visibleTabs.includes('regex')).toBe(true);

    // Drag reorder pinned tabs
    const reordered = setPinnedGlobalTabs(
      FULL_TABS,
      pinnedRegex.prefs,
      ['presets', 'personas', 'worlds', 'models', 'illust', 'regex'],
      opts,
    );
    expect(resolveOrderedGlobalTabs(FULL_TABS, reordered, undefined, opts).pinnedTabs[0]).toBe('presets');
  });
});

describe('desktop order', () => {
  it('restores saved legacy order and appends new tabs', () => {
    expect(desktopGlobalTabOrder(TABS, { order: ['wishes', 'cards', 'wishes'] }))
      .toEqual(['wishes', 'cards', 'personas', 'illust', 'presets']);
  });

  it('prefers a separately saved desktop order over mobile order', () => {
    const prefs: GlobalTabPrefsForTest = { desktopOrder: ['illust'], order: ['wishes'], pinned: ['wishes'] };
    expect(desktopGlobalTabOrder(TABS, prefs)[0]).toBe('illust');
    expect(resolveOrderedGlobalTabs(TABS, prefs).pinnedTabs).toEqual(['wishes']);
  });

  it('restores desktop grouping without resetting pinned tabs', () => {
    const prefs: GlobalTabPrefsForTest = { desktopOrder: [], order: ['wishes'], pinned: ['wishes'] };
    expect(desktopGlobalTabOrder(TABS, prefs)).toEqual(TABS);
    expect(resolveOrderedGlobalTabs(TABS, prefs).pinnedTabs).toEqual(['wishes']);
  });
});

type GlobalTabPrefsForTest = import('./tabPrefs').GlobalTabPrefs<T>;
