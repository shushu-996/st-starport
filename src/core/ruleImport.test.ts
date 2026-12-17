import { afterEach, expect, it, vi } from 'vitest';
import { readRuleFiles } from './ruleImport';
import { moveScriptsToFolder, deleteScriptsInGroup, appendGroupScripts, setNodeEnabled, type ThGroup } from '../tools/scripts/th';

const file = (x: unknown) => ({ name: 'test.json', text: async () => '\uFEFF' + JSON.stringify(x) }) as File;
const rule = { scriptName: 'A', findRegex: '/test/i', minDepth: 3 };
const script = { id: 'old', name: 'a', type: 'script', content: 'x'.repeat(70000), enabled: true };
const group: ThGroup = { kind: 'preset', key: 'p', label: 'p', nodes: [], allowed: true, editable: true };

afterEach(() => vi.unstubAllGlobals());

it('supports multiple files and rejects a mixed or malformed batch before writing', async () => {
  expect(await readRuleFiles([file(rule), file([rule, rule])], '正则')).toEqual([rule, rule, rule]);
  await expect(readRuleFiles([file([rule, script])], '正则')).rejects.toThrow();
  await expect(readRuleFiles([file({ type: 'folder', scripts: [rule] })], '脚本')).rejects.toThrow();
  await expect(readRuleFiles([file([])], '脚本')).rejects.toThrow();
});

it('appends to the selected preset, preserves full scripts, disables imports and awaits each toggle', async () => {
  let trees: any[] = [script];
  const updateScriptTreesWith = vi.fn(async (update: (tree: any[]) => any[]) => {
    await Promise.resolve();
    trees = update(trees);
  });
  const pm = { getSelectedPresetName: () => 'p' };
  vi.stubGlobal('window', { SillyTavern: { getContext: () => ({ getPresetManager: () => pm }) }, TavernHelper: { updateScriptTreesWith } });
  const rows = await readRuleFiles([file({ type: 'folder', name: 'f', scripts: [script] }), file({ name: 'old format', content: 'hello', buttons: [] })], '脚本');
  expect(await appendGroupScripts(group, rows)).toBe(true);
  expect(updateScriptTreesWith).toHaveBeenCalledWith(expect.any(Function), { type: 'preset' });
  expect(trees[0]).toBe(script);
  const child = trees[1].scripts[0];
  expect(child).toMatchObject({ content: script.content, enabled: false });
  expect(child.id).not.toBe(script.id);
  expect(trees[2].enabled).toBe(false);
  await setNodeEnabled(group, child.id, true);
  expect(trees[1].scripts[0].enabled).toBe(true);
  expect(trees[2].enabled).toBe(false);
});

it('appends to another preset without touching current trees, refuses read-only cards', async () => {
  const pm = { getSelectedPresetName: () => 'other', readPresetExtensionField: () => [script], writePresetExtensionField: vi.fn() };
  vi.stubGlobal('window', { SillyTavern: { getContext: () => ({ getPresetManager: () => pm }) } });
  expect(await appendGroupScripts(group, [script])).toBe(true);
  expect(pm.writePresetExtensionField).toHaveBeenCalledWith({ name: 'p', path: 'tavern_helper.scripts', value: [script, expect.objectContaining({ enabled: false })] });
  expect(await appendGroupScripts({ ...group, editable: false, kind: 'character' }, [script])).toBe(false);
});

it('moves, imports and deletes selected scripts without dropping unselected siblings',async()=>{
  let trees:any[]=[script,{type:'folder',id:'f',name:'保留',scripts:[{...script,id:'other'}]}];
  vi.stubGlobal('window',{SillyTavern:{getContext:()=>({getPresetManager:()=>({getSelectedPresetName:()=>group.key})})},
    TavernHelper:{updateScriptTreesWith:async(update:(tree:any[])=>any[])=>{trees=update(trees);}}});
  expect(await moveScriptsToFolder(group,['old'],'保留')).toBe(true);
  expect(await appendGroupScripts(group,[script],'保留')).toBe(true);
  expect(trees[0].scripts).toHaveLength(3);
  expect(trees[0].scripts[2].enabled).toBe(false);
  expect(await deleteScriptsInGroup(group,['old',trees[0].scripts[2].id])).toBe(true);
  expect(trees[0].scripts.map((x:any)=>x.id)).toEqual(['other']);
});
