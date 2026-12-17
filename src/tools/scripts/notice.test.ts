import { afterEach, expect, it, vi } from 'vitest';
import { runningPresetScriptCount } from './th';

afterEach(() => vi.unstubAllGlobals());

it('counts enabled preset scripts without reading their bodies when the helper exposes its store', () => {
  const getScriptTrees = vi.fn(() => [{ type:'folder', enabled:true, scripts:[{enabled:true},{enabled:false}] }]);
  const manager = { getSelectedPresetName: () => '当前' };
  const host = { getPresetManager: () => manager, extensionSettings: { tavern_helper:{ script:{ enabled:{ presets:['当前'] } } } } };
  vi.stubGlobal('window', {SillyTavern:{getContext:()=>host}, TavernHelper:{getScriptTrees}});
  const stores = new Map([['preset_scripts',{enabled_scripts:[{},{}]}]]);
  vi.stubGlobal('document',{getElementById:()=>({__vue_app__:{config:{globalProperties:{$pinia:{_s:stores}}}}})});
  expect(runningPresetScriptCount('当前')).toBe(2);
  expect(getScriptTrees).not.toHaveBeenCalled();
  stores.clear();
  expect(runningPresetScriptCount('当前')).toBe(1);
  expect(getScriptTrees).toHaveBeenCalledOnce();
});
