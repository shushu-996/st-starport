import { describe, expect, it } from 'vitest';
import { searchGlobalResources, type GlobalSearchSources } from './globalSearch';

const SOURCES: GlobalSearchSources = {
  modules: [
    { id: 'models', label: '模型与API', group: '核心配置', desc: '连接库与 MVU 副 API', aliases: 'api 模型 副api mvu' },
    { id: 'presets', label: '预设', group: '核心配置', desc: '排序管理与预设缝合', aliases: 'preset 提示词' },
  ],
  cards: [
    { avatar: 'duan.png', name: '段冷然' },
    { avatar: 'shen.png', name: '沈兰溪' },
  ],
  presets: ['未定_Gemini_测试', 'Mortal_Claude_V4'],
  worlds: ['浮游乡世界观', '现代都市设定集'],
  personas: [{ id: 'p1.png', name: '林知夏', title: '医学生' }],
  regexes: [{ id: 'r1', name: '隐藏模型思维 think', enabled: true }],
  plugins: [{ id: 'JS-Slash-Runner', name: '酒馆助手', enabled: true }],
  themes: [{ name: '月色书房' }],
};

describe('searchGlobalResources', () => {
  it('returns empty list for blank query', () => {
    expect(searchGlobalResources('   ', SOURCES)).toEqual([]);
  });

  it('matches characters, presets, worldbooks, personas, regexes, plugins, and themes', () => {
    expect(searchGlobalResources('段冷然', SOURCES)[0]).toMatchObject({
      kind: 'card',
      items: [{ targetId: 'duan.png', title: '段冷然' }],
    });
    expect(searchGlobalResources('gemini', SOURCES).find(g => g.kind === 'preset')).toMatchObject({
      kind: 'preset',
      items: [{ targetId: '未定_Gemini_测试' }],
    });
    expect(searchGlobalResources('浮游乡', SOURCES)[0]).toMatchObject({
      kind: 'world',
      items: [{ targetId: '浮游乡世界观' }],
    });
    expect(searchGlobalResources('医学生', SOURCES)[0]).toMatchObject({
      kind: 'persona',
      items: [{ targetId: 'p1.png' }],
    });
    expect(searchGlobalResources('think', SOURCES).find((g) => g.kind === 'regex')).toMatchObject({
      kind: 'regex',
      items: [{ targetId: 'r1' }],
    });
    expect(searchGlobalResources('酒馆助手', SOURCES).find((g) => g.kind === 'plugin')).toMatchObject({
      kind: 'plugin',
      items: [{ targetId: 'JS-Slash-Runner' }],
    });
    expect(searchGlobalResources('月色', SOURCES)[0]).toMatchObject({
      kind: 'theme',
      items: [{ targetId: '月色书房' }],
    });
  });

  it('matches deep-link feature shortcuts across all major modules', () => {
    const cases: [string, string][] = [
      ['NAI', 'illust:conn'],
      ['画师串', 'illust:styles'],
      ['锁脸', 'illust:roster'],
      ['音色', 'voice:voices'],
      ['副 api', 'models:mvu'],
      ['生成参数', 'presets:params'],
      ['世界书缝合', 'worlds:stitch'],
      ['聊天背景', 'looks:backgrounds'],
      ['楼层号', 'looks:layout'],
      ['地址栏', 'looks:layout'],
      ['沉浸模式', 'looks:layout'],
      ['防卡', 'settings:perf'],
      ['Gemini 思考调节', 'settings:thinking'],
      ['Puppy-ThinkLess', 'settings:thinking'],
      ['poppy thinkless', 'settings:thinking'],
      ['快捷发图', 'settings:perf'],
      ['高级格式化', 'settings:formatting'],
      ['扩展设置', 'plugins:manage'],
    ];
    for (const [query, expectedShortcut] of cases) {
      const group = searchGlobalResources(query, SOURCES).find((g) => g.kind === 'shortcut');
      expect(group, `query=${query}`).toBeDefined();
      expect(group!.items.some((item) => item.shortcutId === expectedShortcut), `query=${query}`).toBe(true);
    }
  });

  it('matches across multiple categories simultaneously and prioritizes exact/prefix matches', () => {
    const groups = searchGlobalResources('api', SOURCES);
    expect(groups.map((g) => g.kind)).toEqual(['shortcut', 'module']);
    expect(groups[1].items[0].tab).toBe('models');
  });
});
