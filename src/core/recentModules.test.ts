import { describe, expect, it } from 'vitest';
import {
  DEFAULT_RECENT_MODULES,
  filterModulesByQuery,
  getRecentModules,
  recordRecentModule,
  type ModuleSearchEntry,
} from './recentModules';
import type { GlobalTab } from '../ui/views';

function memoryStorage() {
  const map = new Map<string, string>();
  return {
    getItem: (k: string) => map.get(k) ?? null,
    setItem: (k: string, v: string) => { map.set(k, v); },
  };
}

describe('recentModules', () => {
  const all: GlobalTab[] = ['personas', 'presets', 'worlds', 'models', 'looks', 'illust', 'regex', 'backup'];

  it('returns fallback defaults on first run', () => {
    const store = memoryStorage();
    expect(getRecentModules(all, 6, store)).toEqual([...DEFAULT_RECENT_MODULES]);
  });

  it('records MRU order without duplicating entries', () => {
    const store = memoryStorage();
    recordRecentModule('backup', 1000, store);
    recordRecentModule('regex', 2000, store);
    recordRecentModule('backup', 3000, store);
    const list = getRecentModules(all, 6, store);
    expect(list.slice(0, 2)).toEqual(['backup', 'regex']);
    expect(new Set(list).size).toBe(list.length);
  });

  it('matches Chinese and English aliases case-insensitively', () => {
    const entries: ModuleSearchEntry[] = [
      { id: 'models', label: '模型与 API', group: '核心配置', desc: '对话连接、模型绑定与 MVU 副 API', aliases: 'api 模型 副api mvu 连接' },
      { id: 'illust', label: '星绘', group: '角色与视听', desc: '剧情生图与角色锁脸', aliases: '生图 画图 锁脸 nai' },
      { id: 'personas', label: '人设衣柜', group: '角色与视听', desc: '管理 User 人设与快照', aliases: '衣柜 人设 persona' },
    ];
    expect(filterModulesByQuery(entries, '副 api').map((x) => x.id)).toEqual(['models']);
    expect(filterModulesByQuery(entries, '锁脸').map((x) => x.id)).toEqual(['illust']);
    expect(filterModulesByQuery(entries, '衣柜').map((x) => x.id)).toEqual(['personas']);
  });
});
