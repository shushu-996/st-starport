import { describe, expect, it } from 'vitest';
import { isStarPortTileActive, resolveStarPortRouteForDrawer } from './topbarRoute';

describe('topbarRoute', () => {
  it('maps all 7 curated left-bar keys and formatting to StarPort hub views', () => {
    expect(resolveStarPortRouteForDrawer('preset')).toEqual({ tab: 'presets' });
    expect(resolveStarPortRouteForDrawer('extensions')).toEqual({ tab: 'plugins' });
    expect(resolveStarPortRouteForDrawer('api')).toEqual({ tab: 'models' });
    expect(resolveStarPortRouteForDrawer('persona')).toEqual({ tab: 'personas' });
    expect(resolveStarPortRouteForDrawer('worldinfo')).toEqual({ tab: 'worlds' });
    expect(resolveStarPortRouteForDrawer('settings')).toEqual({ tab: 'settings' });
    expect(resolveStarPortRouteForDrawer('backgrounds')).toEqual({
      tab: 'looks',
      looksSubMode: 'backgrounds',
    });
    expect(resolveStarPortRouteForDrawer('formatting')).toEqual({
      tab: 'settings',
      settingsFocus: 'formatting',
    });
  });

  it('tracks active tile state accurately including backgrounds sub-mode', () => {
    expect(
      isStarPortTileActive('preset', {
        hubOpen: false,
        globalTab: 'presets',
        looksSubMode: 'lib',
      }),
    ).toBe(false);

    expect(
      isStarPortTileActive('preset', {
        hubOpen: true,
        globalTab: 'presets',
        looksSubMode: 'lib',
      }),
    ).toBe(true);

    // Theme library open should NOT light up the backgrounds tile
    expect(
      isStarPortTileActive('backgrounds', {
        hubOpen: true,
        globalTab: 'looks',
        looksSubMode: 'lib',
      }),
    ).toBe(false);

    // Backgrounds gallery open SHOULD light up the backgrounds tile
    expect(
      isStarPortTileActive('backgrounds', {
        hubOpen: true,
        globalTab: 'looks',
        looksSubMode: 'backgrounds',
      }),
    ).toBe(true);
  });
});
