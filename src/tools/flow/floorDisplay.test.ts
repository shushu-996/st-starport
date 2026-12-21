import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { floorVisible, installFloorDisplay, restoreFloorDisplay, setFloorVisible, type FloorField } from './floorDisplay';

const env = vi.hoisted(() => ({
  prefs: {} as Record<string, unknown>,
  pu: {} as Record<string, boolean>,
  builtIn: true,
  save: vi.fn(),
  ready: vi.fn(),
}));
vi.mock('../../st/st', () => ({
  settings: () => env.prefs,
  ctx: () => ({ powerUserSettings: env.pu, eventSource: { on: env.ready }, eventTypes: { APP_READY: 'ready' } }),
  flushSettingsNow: env.save,
}));
vi.mock('../../look/look', () => ({lookShown: () => env.builtIn}));

describe('floor display preferences', () => {
  const flags = new Set<string>();
  const inputs = new Map<string, { checked: boolean }>();
  const keys:FloorField[] = ['number','timestamp','timer','tokens'];
  beforeEach(() => {
    env.prefs = {};
    env.pu = {};
    env.builtIn = true;
    env.save.mockClear();
    env.ready.mockClear();
    flags.clear();
    inputs.clear();
    vi.stubGlobal('document', {
      body: { classList: {
        toggle: (name:string, on:boolean) => on ? flags.add(name) : flags.delete(name),
        contains: (name:string) => flags.has(name),
      }},
      getElementById: (id:string) => inputs.get(id),
      addEventListener: vi.fn(),
    });
    vi.stubGlobal('window', {setTimeout});
    vi.stubGlobal('MutationObserver', class { observe() {} });
  });
  afterEach(() => {
    env.prefs = {};
    restoreFloorDisplay();
    vi.unstubAllGlobals();
  });
  it.each([true,false])('restores display after reload without overwriting native switches, builtIn=%s', async builtIn => {
    env.builtIn = builtIn;
    for (const value of [true,false]) {
      keys.forEach(key=>setFloorVisible(key,value));
      env.prefs=JSON.parse(JSON.stringify(env.prefs));
      env.pu={};
      installFloorDisplay(vi.fn());
      env.pu.mesIDDisplay_enabled=!value;
      inputs.set('mesIDDisplayEnabled',{checked:!value});
      inputs.set('messageTimestampsEnabled',{checked:!value});
      env.ready.mock.calls.at(-1)![1]();
      await new Promise(resolve=>setTimeout(resolve,10));
      expect(keys.map(floorVisible)).toEqual(keys.map(()=>value));
      expect(env.pu.mesIDDisplay_enabled).toBe(!value);
      expect(inputs.get('messageTimestampsEnabled')?.checked).toBe(!value);
      expect(flags.has('no-mesIDDisplay')).toBe(!value);
      if (builtIn) {
        expect(env.prefs.showFloorTokens).toBe(value);
        expect(env.prefs.showFloorDuration).toBe(value);
      } else expect(env.pu.message_token_count_enabled).toBeUndefined();
    }
    expect(env.save).toHaveBeenCalledTimes(8);
  });
  it('returns display to the current host settings when disabled', () => {
    let on = true;
    env.prefs.floorDisplay = { number: true };
    env.pu.mesIDDisplay_enabled = false;
    flags.add('no-mesIDDisplay');
    installFloorDisplay(vi.fn(), () => on);
    expect(flags.has('no-mesIDDisplay')).toBe(false);
    on = false;
    restoreFloorDisplay();
    expect(flags.has('no-mesIDDisplay')).toBe(true);
    setFloorVisible('number',true);
    expect(env.pu.mesIDDisplay_enabled).toBe(false);
    expect(flags.has('no-mesIDDisplay')).toBe(true);
    on = true;
  });
  it('leaves untouched controls alone and keeps independent built-in statistics',()=>{
    env.pu={timestamps_enabled:false, timer_enabled:true};
    setFloorVisible('number',true);
    setFloorVisible('timer',false);
    restoreFloorDisplay();
    expect(floorVisible('timer')).toBe(false);
    expect(env.pu.timestamps_enabled).toBe(false);
    env.builtIn=false;
    expect(floorVisible('timer')).toBe(true);
  });
});

it('keeps paper toggles local and restores native preferences unchanged', async()=>{
  const { customPaperLayout }=await import('../../look/storePolicy');
  env.prefs={};env.builtIn=false;env.pu={timestamps_enabled:false,mesIDDisplay_enabled:false,message_token_count_enabled:false};
  try {
    customPaperLayout.value=true;
    env.prefs.floorDisplay={timestamp:true};
    restoreFloorDisplay();
    expect(env.pu.timestamps_enabled).toBe(false);
    delete env.prefs.floorDisplay;
    expect(['number','timestamp','tokens','timer'].map(k=>floorVisible(k as FloorField))).toEqual([true,true,true,false]);
    setFloorVisible('tokens',false);
    setFloorVisible('timer',true);
    expect(floorVisible('tokens')).toBe(false);
    expect(floorVisible('timer')).toBe(true);
    expect(env.prefs.floorDisplay).toBeUndefined();
    expect(env.pu.timer_enabled).toBeUndefined();
  } finally { customPaperLayout.value=false; }
  expect(floorVisible('timestamp')).toBe(false);
});
