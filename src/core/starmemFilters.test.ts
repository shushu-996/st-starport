import { afterEach, describe, expect, it, vi } from 'vitest';
import { normalizeStarMemConfig } from './starmem';
import {
  bindStarMemFilter, DEFAULT_FILTER_ID, deleteStarMemFilter, resolveStarMemFilter,
  saveStarMemFilterProfile, starMemFilterFingerprint, starMemFilterPresetKey,
} from './starmemFilters';
import { collectCleanChatFloors, getActiveStarMemFilter, previewLatestAiFloorCleaned } from '../tools/starmem/engine';

const oldRules = { excludeTags: 'old', extractTags: '', excludeRegex: '', excludeDetailTitles: '' };
const profileA = { id: 'a', name: '古风', excludeTags: 'foo', extractTags: '', excludeRegex: '^不过滤我$', excludeDetailTitles: '' };
const profileB = { id: 'b', name: '对话', excludeTags: '', extractTags: 'bar', excludeRegex: '', excludeDetailTitles: '' };
const openAi = starMemFilterPresetKey('openai', '同名预设');
const other = starMemFilterPresetKey('textgenerationwebui', '同名预设');
const make = () => normalizeStarMemConfig({
  ...oldRules, filterProfiles: [profileA, profileB], filterBindings: [
    { key: openAi, profileId: 'a' }, { key: other, profileId: 'b' },
  ],
});

afterEach(() => vi.unstubAllGlobals());

describe('正文清洗方案', () => {
  it('旧配置仍作默认，没有方案也不覆盖原值', () => {
    const cfg = normalizeStarMemConfig(oldRules);
    expect(cfg.filterSelection).toBeNull();
    expect(resolveStarMemFilter(cfg, openAi)).toMatchObject({...oldRules, id: DEFAULT_FILTER_ID});
  });
  it('另存当前草稿并手选，不会覆盖默认，刷新后继续使用', () => {
    const cfg = saveStarMemFilterProfile(normalizeStarMemConfig(oldRules), profileA);
    const reloaded = normalizeStarMemConfig(JSON.parse(JSON.stringify(cfg)));
    expect(resolveStarMemFilter(reloaded, '')).toEqual(profileA);
    expect(reloaded.excludeTags).toBe('old');
    expect(resolveStarMemFilter({...reloaded,filterSelection:DEFAULT_FILTER_ID},openAi)).toMatchObject(oldRules);
  });
  it('两种 API 的同名聊天预设分别绑定，不串；手选可覆盖', () => {
    const cfg = make();
    expect(resolveStarMemFilter(cfg, openAi)).toEqual(profileA);
    expect(resolveStarMemFilter(cfg, other)).toEqual(profileB);
    expect(resolveStarMemFilter({...cfg, filterSelection: 'b'}, openAi)).toEqual(profileB);
  });
  it('改名、预设缺失、解绑、方案删除均回原规则', () => {
    const cfg = make();
    expect(resolveStarMemFilter(cfg, starMemFilterPresetKey('openai', '换个名字'))).toMatchObject(oldRules);
    expect(resolveStarMemFilter(cfg, '')).toMatchObject(oldRules);
    expect(resolveStarMemFilter(bindStarMemFilter(cfg, openAi, null), openAi)).toMatchObject(oldRules);
    const removed = deleteStarMemFilter({...cfg, filterSelection:'a'}, 'a');
    expect(removed.filterSelection).toBeNull();
    expect(resolveStarMemFilter(removed, openAi)).toMatchObject(oldRules);
    expect(resolveStarMemFilter(removed, other)).toEqual(profileB);
  });
  it('缓存指纹随生效规则一起变；改名不令等价规则失效', () => {
    const cfg = make();
    const initial = starMemFilterFingerprint(resolveStarMemFilter(cfg, openAi));
    const edited = saveStarMemFilterProfile(cfg, {...profileA, excludeTags:'bar'});
    expect(starMemFilterFingerprint(resolveStarMemFilter(edited, openAi))).not.toBe(initial);
    expect(starMemFilterFingerprint(resolveStarMemFilter(cfg, other))).not.toBe(initial);
    expect(starMemFilterFingerprint(profileA)).toBe(starMemFilterFingerprint({...profileA, name:'改名'} as typeof profileA));
  });
  it('宿主实装路径：单楼预览与提取/召回用的 cleaned floors 使用同一规则，不改原对话', () => {
    const raw = '<foo>去掉</foo><bar>要读</bar><old>默认去掉</old>';
    const chat = [ {mes: '你好', is_user:true}, {mes: raw, is_user:false} ];
    let mainApi = 'openai', selected = '同名预设';
    const extensionSettings = { starmap_tools: { starMem: make() } };
    vi.stubGlobal('window', { SillyTavern: { getContext: () => ({
      chat, mainApi, name1:'测试', name2:'角色', extensionSettings,
      getPresetManager: () => ({getSelectedPresetName: () => selected}),
    })}});
    const check = (id: string, text: string) => {
      expect(getActiveStarMemFilter().id).toBe(id);
      expect(previewLatestAiFloorCleaned()?.cleanedText).toBe(text);
      expect(collectCleanChatFloors()[1]?.text).toBe(text);
      expect(chat[1].mes).toBe(raw);
    };
    check('a', '<bar>要读</bar><old>默认去掉</old>');
    mainApi = 'textgenerationwebui'; check('b', '要读');
    selected = ''; check(DEFAULT_FILTER_ID, '<foo>去掉</foo><bar>要读</bar>');
  });
});
