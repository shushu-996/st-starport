import { describe, expect, it } from 'vitest';
import { moveGlobalTab, resolveOrderedGlobalTabs, toggleGlobalTabVisible } from './tabPrefs';

const TABS = ['cards', 'personas', 'illust', 'presets', 'wishes'] as const;
type T = (typeof TABS)[number];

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
});
