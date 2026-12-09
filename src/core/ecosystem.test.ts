import { describe, expect, it } from 'vitest';
import {
  decodeCardIllustTarget,
  decodeWardrobeSnapKey,
  describeNpcAffinity,
  detectDynamicMemoryWorldEntry,
  encodeCardIllustTarget,
  encodeWardrobeSnapKey,
  formatAcuLiveDirectorContext,
  formatPlayDuration,
  groupWardrobeFolders,
  parseAcuTableSnapshot,
} from './ecosystem';

describe('ecosystem pure helpers', () => {
  it('groups flat and two-level nested wardrobe folders without duplicates', () => {
    const res = groupWardrobeFolders([
      '现代日常/校园',
      '现代日常/职场',
      '现代日常/校园',
      '西幻奇谭',
      '',
      '古风仙侠/宗门',
    ]);
    expect(res).toEqual([
      { topCategory: '现代日常', fullNames: ['现代日常/校园', '现代日常/职场'] },
      { topCategory: '西幻奇谭', fullNames: ['西幻奇谭'] },
      { topCategory: '古风仙侠', fullNames: ['古风仙侠/宗门'] },
    ]);
    expect(groupWardrobeFolders(null)).toEqual([]);
  });

  it('formats persona playtime durations cleanly', () => {
    expect(formatPlayDuration(0)).toBe('');
    expect(formatPlayDuration(-500)).toBe('');
    expect(formatPlayDuration(30_000)).toBe('<1分钟');
    expect(formatPlayDuration(25 * 60_000)).toBe('25分钟');
    expect(formatPlayDuration(120 * 60_000)).toBe('2小时');
    expect(formatPlayDuration(155 * 60_000)).toBe('2小时35分');
  });

  it('maps BaiBaiBook inner and outer NPC affinity levels [-2..2]', () => {
    expect(describeNpcAffinity('inner', 2)).toEqual({ text: '感情深厚', tone: 'accent' });
    expect(describeNpcAffinity('inner', -1)).toEqual({ text: '心存抵触', tone: 'bad' });
    expect(describeNpcAffinity('outer', -1)).toEqual({ text: '冷淡疏远', tone: 'dim' });
    expect(describeNpcAffinity('outer', 1)).toEqual({ text: '友善亲近', tone: 'ok' });
    expect(describeNpcAffinity('inner', null)).toBeNull();
    expect(describeNpcAffinity('outer', 99)).toBeNull();
  });

  it('encodes and decodes per-card illustration targets and wardrobe snapshots', () => {
    const styleKey = encodeCardIllustTarget({ kind: 'style', id: 'preset_liuli' });
    expect(styleKey).toBe('style:preset_liuli');
    expect(decodeCardIllustTarget(styleKey)).toEqual({ kind: 'style', id: 'preset_liuli' });

    const planKey = encodeCardIllustTarget({ kind: 'plan', id: 'plan_beast' });
    expect(decodeCardIllustTarget(planKey)).toEqual({ kind: 'plan', id: 'plan_beast' });

    const gptKey = encodeCardIllustTarget({ kind: 'gpt', id: 'gpt-cinematic-illust' });
    expect(gptKey).toBe('gpt:gpt-cinematic-illust');
    expect(decodeCardIllustTarget(gptKey)).toEqual({ kind: 'gpt', id: 'gpt-cinematic-illust' });
    expect(decodeCardIllustTarget('invalid')).toBeNull();

    const snapKey = encodeWardrobeSnapKey('user_1.png', 'snap_winter');
    expect(snapKey).toBe('user_1.png::snap_winter');
    expect(decodeWardrobeSnapKey(snapKey)).toEqual({ avatarId: 'user_1.png', presetId: 'snap_winter' });
    expect(decodeWardrobeSnapKey('broken')).toBeNull();
  });

  it('parses AlbusKen/shujuku exportTableAsJson relational & KV sheets and formats live director context', () => {
    const raw = {
      mate: { type: 'chatSheets', version: 1 },
      sheet_0: {
        name: '主角状态',
        content: [
          ['属性', '值'],
          ['当前时间', '深冬午夜 23:40'],
          ['当前地点', '圣三一旧教堂钟楼'],
          ['天气', '暴风雪'],
          ['穿着', '黑色羊毛大衣与红围巾'],
          ['状态', '左肩擦伤'],
        ],
      },
      sheet_1: {
        name: '重要人物关系表',
        content: [
          ['row_id', '姓名', '性别', '身份', '关系', '外貌特征', '当前服装', '身体状态', '好感态度', '当前位置'],
          ['1', '林雪', '女', '教会修女', '青梅竹马', '银发蓝瞳，长睫毛', '白色修女礼袍', '呼吸急促', '78（心疼担忧）', '旧教堂钟楼'],
          ['2', '—', '—', '—', '—', '—', '—', '—', '—', '—'],
        ],
      },
      sheet_2: {
        name: '背包物品',
        content: [
          ['row_id', '物品名称', '数量', '描述', '状态'],
          ['1', '银十字怀表', '1', '停在十二点的旧怀表', '随身携带'],
        ],
      },
    };

    const parsed = parseAcuTableSnapshot(raw);
    expect(parsed).not.toBeNull();
    expect(parsed!.time).toBe('深冬午夜 23:40');
    expect(parsed!.location).toBe('圣三一旧教堂钟楼');
    expect(parsed!.weather).toBe('暴风雪');
    expect(parsed!.protagonist?.outfit).toBe('黑色羊毛大衣与红围巾');
    expect(parsed!.protagonist?.condition).toBe('左肩擦伤');
    expect(parsed!.npcs).toHaveLength(1);
    expect(parsed!.npcs[0]).toMatchObject({
      name: '林雪',
      gender: '女',
      appearance: '银发蓝瞳，长睫毛',
      outfit: '白色修女礼袍',
      condition: '呼吸急促',
      attitude: '78（心疼担忧）',
    });
    expect(parsed!.items).toHaveLength(1);
    expect(parsed!.items[0].name).toBe('银十字怀表');

    const ctxText = formatAcuLiveDirectorContext(parsed, '林雪', '陆离');
    expect(ctxText).toContain('深冬午夜 23:40 · 圣三一旧教堂钟楼 · 暴风雪');
    expect(ctxText).toContain('玩家(陆离)实时状态：当前穿着: 黑色羊毛大衣与红围巾；状态: 左肩擦伤');
    expect(ctxText).toContain('角色(林雪)实时状态：外貌: 银发蓝瞳，长睫毛；当前穿着: 白色修女礼袍');
  });

  it('detects dynamic memory worldbook entries from shujuku (ACU) and BaiBaiBook without false positives on imported lore', () => {
    expect(detectDynamicMemoryWorldEntry('TavernDB-ACU-OutlineTable')?.owner).toBe('acu');
    expect(detectDynamicMemoryWorldEntry('ACU-[slot1]-总结条目-第1章')?.owner).toBe('acu');
    expect(detectDynamicMemoryWorldEntry('重要人物条目-林雪')?.owner).toBe('acu');
    expect(detectDynamicMemoryWorldEntry('[来自:主书] 小总结条目_03')?.owner).toBe('acu');
    expect(detectDynamicMemoryWorldEntry('ACU-[slot1]-外部导入-世界观设定')).toBeNull();
    expect(detectDynamicMemoryWorldEntry('[柏宝书] 当前剧情台账')?.owner).toBe('baibai');
    expect(detectDynamicMemoryWorldEntry('世界观背景与地理设定')).toBeNull();
  });
});
