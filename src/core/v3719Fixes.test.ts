import { describe, expect, it } from 'vitest';
import { applyGlobalWorldBookChange, syncWorldInfoSelectElement } from '../st/worldInfoGlobal';
import { buildRecentChatsFromRaw } from '../shell/recent';
import {
  extractChatu8TagsFromMessage,
  isChatu8InternalFolder,
  isChatu8ThumbnailFile,
  md5Hex,
} from '../tools/illust/chatu8GalleryBridge';

function createMockSelect(optionLabels: string[]): {
  selectEl: HTMLSelectElement;
  options: Array<{ value: string; textContent: string; selected: boolean }>;
} {
  const options = optionLabels.map((label, idx) => ({
    value: String(idx),
    textContent: label,
    selected: false,
  }));
  return {
    selectEl: { options } as unknown as HTMLSelectElement,
    options,
  };
}

describe('v3.7.19 core regression suite (global worldbooks, startup recent chats, chatu8 gallery bridge)', () => {
  it('prevents Select2 shifted-index global worldbook corruption and supports re-adding books with pipes/commas/symbols', async () => {
    // 模拟原本有 4 本书，全局开着「世界书B」和「世界书D」（原下标 1 和 3）；
    // 新导入「✭abo✭补药欺负小寡妇｜完整版」排到了第 0 位，导致所有旧下标整体右移 +1，
    // 若误信 Select2 旧数字下标 [1, 3] 就会错变成「【江知弈】弈局重开待故人」(1) 和「有位佳人，在水一方」(3)！
    const worldNames = [
      '✭abo✭补药欺负小寡妇｜完整版',
      '【江知弈】弈局重开待故人',
      '世界书B',
      '有位佳人，在水一方',
      '世界书D,番外篇',
    ];
    const { selectEl, options } = createMockSelect(worldNames);
    // 模拟 Select2 残留的旧下标选中态 (1 和 3)
    options[1].selected = true;
    options[3].selected = true;

    let lastJqVal: string[] = ['1', '3'];
    const wi = {
      world_names: worldNames,
      selected_world_info: ['世界书B', '世界书D,番外篇'],
      world_info: { globalSelect: ['世界书B', '世界书D,番外篇'] },
    };

    const jq = () => ({
      val(next?: string[]) {
        if (Array.isArray(next)) lastJqVal = next;
        return lastJqVal;
      },
      trigger(ev: string) {
        if (ev === 'change') {
          // 模拟酒馆原生 onWorldInfoChange('__notSlashCommand__') 从 $('#world_info').val() 反查 world_names[idx]
          wi.selected_world_info = lastJqVal.map((idx) => wi.world_names[Number(idx)]).filter(Boolean);
          wi.world_info.globalSelect = [...wi.selected_world_info];
        }
      },
    });

    const added = await applyGlobalWorldBookChange('✭abo✭补药欺负小寡妇｜完整版', true, {
      wi,
      getSelectEl: () => selectEl,
      jq,
      save: () => undefined,
    });
    expect(added).toBe(true);
    expect(wi.selected_world_info).toEqual([
      '✭abo✭补药欺负小寡妇｜完整版',
      '世界书B',
      '世界书D,番外篇',
    ]);
    expect(wi.selected_world_info).not.toContain('【江知弈】弈局重开待故人');
    expect(wi.selected_world_info).not.toContain('有位佳人，在水一方');
    expect(lastJqVal).toEqual(['0', '2', '4']);

    // 再次关闭与再次添加均能稳定生效
    const removed = await applyGlobalWorldBookChange('✭abo✭补药欺负小寡妇｜完整版', false, {
      wi,
      getSelectEl: () => selectEl,
      jq,
      save: () => undefined,
    });
    expect(removed).toBe(true);
    expect(wi.selected_world_info).toEqual(['世界书B', '世界书D,番外篇']);

    const reAdded = await applyGlobalWorldBookChange('✭abo✭补药欺负小寡妇｜完整版', true, {
      wi,
      getSelectEl: () => selectEl,
      jq,
      save: () => undefined,
    });
    expect(reAdded).toBe(true);
    expect(wi.selected_world_info).toContain('✭abo✭补药欺负小寡妇｜完整版');

    // 验证 Luker 原生 setGlobalWorldInfoSelection 优先路径与 Select2 静默同步
    const lukerCalls: Array<{ name: string; selected: boolean }> = [];
    const lukerWi = {
      world_names: worldNames,
      selected_world_info: ['世界书B'],
      async setGlobalWorldInfoSelection(name: string, selected: boolean) {
        lukerCalls.push({ name, selected });
        if (selected && !this.selected_world_info.includes(name)) this.selected_world_info.push(name);
      },
    };
    const lukerOk = await applyGlobalWorldBookChange('✭abo✭补药欺负小寡妇｜完整版', true, {
      wi: lukerWi,
      getSelectEl: () => selectEl,
      jq,
    });
    expect(lukerOk).toBe(true);
    expect(lukerCalls).toEqual([{ name: '✭abo✭补药欺负小寡妇｜完整版', selected: true }]);
    expect(syncWorldInfoSelectElement(selectEl, lukerWi.selected_world_info)).toEqual(['0', '2']);
  });

  it('hydrates cached /api/chats/recent items as soon as character catalog finishes loading', () => {
    const rawRecent = [
      {
        avatar: 'char_a.png',
        file_name: '陆承宥 - 2026-12-13 @18h 20m 10s.jsonl',
        mes: '<thinking>隐藏思考</thinking>晚风吹过伦敦东郊的院门。',
        last_mes: '2026-12-13 @18h 20m 10s',
        chat_items: 24,
      },
    ];

    // 初进酒馆时 characters 尚未返回 -> 空数组（由 loadRecentChats 保持 loading 并等待回填）
    const beforeCatalog = buildRecentChatsFromRaw(rawRecent, {
      characters: [],
      groups: [],
      pins: {},
      getThumbnailUrl: (_t, f) => `/thumb/${f}`,
    });
    expect(beforeCatalog).toHaveLength(0);

    // 角色列表到达后同一份 rawRecent 零请求原地回填出完整会话
    const afterCatalog = buildRecentChatsFromRaw(rawRecent, {
      characters: [{ avatar: 'char_a.png', name: '陆承宥' }],
      groups: [],
      pins: {},
      getThumbnailUrl: (_t, f) => `/thumb/${f}`,
    });
    expect(afterCatalog).toHaveLength(1);
    expect(afterCatalog[0].name).toBe('陆承宥');
    expect(afterCatalog[0].preview).toBe('晚风吹过伦敦东郊的院门。');
    expect(afterCatalog[0].messages).toBe(24);
  });

  it('computes RFC 1321 MD5 accurately and extracts/routes st-chatu8 gallery images cleanly', () => {
    expect(md5Hex('')).toBe('d41d8cd98f00b204e9800998ecf8427e');
    expect(md5Hex('abc')).toBe('900150983cd24fb0d6963f7d28e17f72');
    expect(md5Hex('message digest')).toBe('f96b697d7cb7938d525a2f31aaf161d0');
    expect(md5Hex('1girl, silver hair, rain,伦敦街角')).toHaveLength(32);

    const extracted = extractChatu8TagsFromMessage(
      {
        swipe_id: 1,
        mes: '正文段落 <image>1girl, umbrella, rain</image> 结尾',
        swipes: [
          '旧 Swipe image###1boy, coat, snow###',
          '正文段落 <image>1girl, umbrella, rain</image> 结尾',
        ],
        extra: {
          images: {
            '0': [{ tag: '1boy, coat, snow' }],
            '1': [{ tag: '1girl, umbrella, rain' }, { tag: 'scenery, streetlamp, night' }],
          },
        },
      },
      { startTag: 'image###', endTag: '###' },
    );
    expect(extracted).toEqual([
      { tag: '1boy, coat, snow', isHistory: true },
      { tag: '1girl, umbrella, rain', isHistory: false },
      { tag: 'scenery, streetlamp, night', isHistory: false },
    ]);

    expect(isChatu8InternalFolder('chatu8_config')).toBe(true);
    expect(isChatu8InternalFolder('chatu8List')).toBe(true);
    expect(isChatu8InternalFolder('chatu8')).toBe(false);
    expect(isChatu8ThumbnailFile('thumb_614c17a5-bc47-4496-96d5-9a5943c13bf7.jpeg')).toBe(true);
    expect(isChatu8ThumbnailFile('614c17a5-bc47-4496-96d5-9a5943c13bf7.png')).toBe(false);
  });

  it('registers portaled hub switcher and modal popovers in opaque theme surface scope so light themes never bleed through', async () => {
    const mod = 'node:fs';
    const fs = (await import(/* @vite-ignore */ mod)) as { readFileSync: (p: URL, enc: string) => string };
    const css = fs.readFileSync(new URL('../style.css', import.meta.url), 'utf8');
    expect(css).toMatch(/:is\([^)]*\.stm-hub-switch-popover[^)]*\)\s*\{\s*--stm-display-font:/);
    expect(css).toContain('background:var(--stm-surface-2,var(--stnd-bg2,var(--stnd-bg1,#181c26)))');
  });
});
