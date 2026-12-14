import { afterEach, describe, expect, it, vi } from 'vitest';
import { normalizeStarMemConfig } from './starmem';
import {
  bindStarMemFilter, starMemFilterCardKey, relinkStarMemFilterCard, DEFAULT_FILTER_ID, deleteStarMemFilter, resolveStarMemFilter,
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

describe('按角色卡自动清洗', () => {
  const card = starMemFilterCardKey('相同名 1.png');
  const otherCard = starMemFilterCardKey('相同名 2.png');
  const bound = () => bindStarMemFilter(make(),card,profileB.id);
  it('保存重开仍按手选 > 卡 > 预设 > 默认，卡名相同也不串用', () => {
    const cfg = normalizeStarMemConfig(JSON.parse(JSON.stringify(bound())));
    expect(resolveStarMemFilter(cfg,openAi,card)).toEqual(profileB);
    expect(resolveStarMemFilter(cfg,openAi,otherCard)).toEqual(profileA);
    expect(resolveStarMemFilter({...cfg,filterSelection:'a'},openAi,card)).toEqual(profileA);
    expect(resolveStarMemFilter({...cfg,filterSelection:DEFAULT_FILTER_ID},openAi,card).id).toBe(DEFAULT_FILTER_ID);
    expect(resolveStarMemFilter(cfg,'',otherCard).id).toBe(DEFAULT_FILTER_ID);
    expect(resolveStarMemFilter(bindStarMemFilter(cfg,card,null),openAi,card)).toEqual(profileA);
    expect(resolveStarMemFilter(deleteStarMemFilter(cfg,'b'),openAi,card)).toEqual(profileA);
    expect(starMemFilterCardKey('')).toBe('');
    expect(starMemFilterCardKey('none')).toBe('');
    expect(starMemFilterCardKey('x')).not.toBe(starMemFilterPresetKey('card','x'));
  });
  it('重命名迁移绑定，不覆盖另一个目标绑定，也不动原配置', () => {
    const cfg = bound();
    const moved = relinkStarMemFilterCard(cfg,'相同名 1.png','相同名 2.png');
    expect(resolveStarMemFilter(moved,openAi,card)).toEqual(profileA);
    expect(resolveStarMemFilter(moved,openAi,otherCard)).toEqual(profileB);
    expect(resolveStarMemFilter(cfg,openAi,card)).toEqual(profileB);
    const conflict = relinkStarMemFilterCard(bindStarMemFilter(cfg,otherCard,'a'),'相同名 1.png','相同名 2.png');
    expect(resolveStarMemFilter(conflict,other,otherCard)).toEqual(profileA);
  });
  it('运行时切卡、群聊、无角色、不改原楼；改不生效的绑定不改变规则指纹', () => {
    const host = {
      characters:[{name:'相同名',avatar:'相同名 1.png'},{name:'相同名',avatar:'相同名 2.png'}],
      characterId:0, groupId: null as null|number, mainApi:'openai', name1:'玩家',name2:'相同名',
      chat:[{is_user:false, mes:'<bar>保留</bar><extra>其他</extra>'}],
      extensionSettings:{starmap_tools:{starMem:bound()}},
      getPresetManager:()=>({getSelectedPresetName:()=> '同名预设'}),
    };
    vi.stubGlobal('window',{SillyTavern:{getContext:()=>host}});
    expect(previewLatestAiFloorCleaned()?.cleanedText).toBe('保留');
    expect(collectCleanChatFloors()[0]?.text).toBe('保留');
    const before = starMemFilterFingerprint(getActiveStarMemFilter());
    expect(starMemFilterFingerprint(getActiveStarMemFilter(bindStarMemFilter(bound(),openAi,null)))).toBe(before);
    host.characterId = 1;
    expect(getActiveStarMemFilter()).toEqual(profileA);
    host.characterId = 0;
    host.groupId = 0;
    expect(getActiveStarMemFilter()).toEqual(profileA);
    host.groupId = 1;
    expect(getActiveStarMemFilter()).toEqual(profileA);
    host.groupId = null;
    host.characterId = -1;
    expect(getActiveStarMemFilter()).toEqual(profileA);
    expect(host.chat[0]?.mes).toBe('<bar>保留</bar><extra>其他</extra>');
  });
});
