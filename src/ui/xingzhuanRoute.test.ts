import { afterEach, describe, expect, it } from 'vitest';
import { findTasks } from './current/catalog';
import { dockChoices } from './current/navigation';
import {
  closeSheet,
  globalTab,
  hubSheetOpen,
  openGlobal,
  openStarMemory,
  openStarOrbit,
  openStarWriter,
  orbitStudioTab,
  requestedOrbitPerson,
  requestedWriterAvatar,
  resolveView,
  returnFromWriter,
  sheetOpen,
  sheetStandaloneMemory,
  sheetStandaloneOrbit,
  sheetStandaloneWriter,
} from './views';

describe('星撰写卡台与星轨独立工作台路由接线', () => {
  afterEach(() => {
    closeSheet();
  });

  it('星轨独立面板与星航台的顶栏和状态栏高亮互斥', () => {
    openGlobal('cards', { asSheet: true });
    expect(hubSheetOpen.value).toBe(true);
    openStarOrbit();
    expect(hubSheetOpen.value).toBe(false);
    openGlobal('cards');
    expect(sheetStandaloneOrbit.value).toBe(false);
    expect(hubSheetOpen.value).toBe(true);
    closeSheet();
    expect(hubSheetOpen.value).toBe(false);
  });

  it('支持带指定角色 avatar 独立打开星撰，并在关闭面板时清理状态', () => {
    openStarWriter('LinQi.png');
    expect(sheetOpen.value).toBe(true);
    expect(sheetStandaloneWriter.value).toBe(true);
    expect(globalTab.value).toBe('writer');
    expect(requestedWriterAvatar.value).toBe('LinQi.png');

    closeSheet();
    expect(sheetOpen.value).toBe(false);
    expect(sheetStandaloneWriter.value).toBe(false);
    expect(requestedWriterAvatar.value).toBeNull();
  });

  it('从星忆、星轨或星航台长按进入写卡台后可以原路回到原工作台', () => {
    openStarMemory();
    openStarWriter();
    returnFromWriter();
    expect(sheetStandaloneMemory.value).toBe(true);
    expect(sheetStandaloneWriter.value).toBe(false);

    openStarOrbit('沈砚');
    expect(sheetOpen.value).toBe(true);
    expect(sheetStandaloneOrbit.value).toBe(true);
    expect(orbitStudioTab.value).toBe('actors');
    expect(requestedOrbitPerson.value).toBe('沈砚');

    openStarWriter();
    expect(sheetStandaloneOrbit.value).toBe(false);
    expect(sheetStandaloneWriter.value).toBe(true);
    returnFromWriter();
    expect(sheetStandaloneOrbit.value).toBe(true);
    expect(sheetStandaloneWriter.value).toBe(false);

    openGlobal('cards');
    openStarWriter();
    returnFromWriter();
    expect(globalTab.value).toBe('cards');
    expect(sheetStandaloneWriter.value).toBe(false);
  });

  it('保留星撰与星轨找功能检索及当前对话六格快捷自选入口', () => {
    expect(resolveView('writer')).toEqual({ view: 'global', tab: 'writer' });
    expect(resolveView('xingzhuan')).toEqual({ view: 'global', tab: 'writer' });
    expect(resolveView('cardstudio')).toEqual({ view: 'global', tab: 'writer' });

    const writerHits = findTasks('星撰');
    expect(writerHits.length).toBeGreaterThan(0);
    expect(writerHits[0].entry.route).toBe('writer');

    const orbitHits = findTasks('星轨');
    expect(orbitHits.length).toBeGreaterThan(0);
    expect(orbitHits[0].entry.route).toBe('orbit');
    expect(dockChoices.some(([id]) => id === 'orbit')).toBe(true);
  });
});
