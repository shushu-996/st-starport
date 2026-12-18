import { afterEach, describe, expect, it, vi } from 'vitest';
import { registerCardLocalGuard } from '../pages/CardLocalNav';
import { findTasks, taskGroups } from './catalog';
import { backCurrent, currentStack, currentTitle, dockTabs, openCardLocal, openCurrent, replaceCurrent, resetCurrent } from './navigation';

describe('当前对话抽屉', () => {
  afterEach(() => { currentStack.value = []; });

  it('首页只放六个工作区；找功能按任务分组，不在空搜索时罗列全部入口', () => {
    expect(dockTabs.map(([, label]) => label)).toEqual(['本卡', '星绘', '星声', '星忆', '手账', '数据']);
    expect(taskGroups.map((group) => group.name)).toEqual(['角色与开场', '对话设置', '画图与配音', '剧情与手账', '用量与变量']);
    expect(taskGroups.every((group) => group.entries.length <= 6)).toBe(true);
    expect(findTasks('  ')).toEqual([]);
    expect(findTasks('原卡资料')[0].entry.route).toEqual({ id: 'original' });
    expect(findTasks('星忆')[0].entry.route).toEqual({ id: 'memory' });
    expect(findTasks('UU').map((r) => r.entry.label)).toContain('我的人设');
    expect(findTasks('N A I')[0].entry.label).toBe('NAI 原图解析台');
    expect(findTasks('Mvu').map((r) => r.entry.label)).toContain('变量状态');
  });

  it('返回之前的找功能保持同一页对象，不反复叠加目录', () => {
    openCurrent({ id: 'find' });
    const finder = currentStack.peek()[0];
    openCurrent({ id: 'pick', field: '用户人设' });
    openCardLocal({ kind: 'personas', id: 'a.png' });
    backCurrent();
    expect(currentStack.peek().at(-1)).toEqual({ id: 'pick', field: '用户人设' });
    openCurrent({ id: 'find' });
    expect(currentStack.peek()).toHaveLength(1);
    expect(currentStack.peek()[0]).toBe(finder);
  });

  it('输入来源回退逐层保留同一轮，预设编辑不清空发送顺序', () => {
    const base = { id: 'usageDetail', chat: '同一存档', round: 8 } as const;
    openCurrent({ ...base, view: 'input' });
    openCurrent({ ...base, view: 'order' });
    openCurrent({ ...base, view: 'item', item: 'preset:0' });
    openCardLocal({ kind: 'preset', name: '起始预设' });
    backCurrent();
    expect(currentStack.peek().at(-1)).toEqual({ ...base, view: 'item', item: 'preset:0' });
    backCurrent();
    expect(currentStack.peek().map(currentTitle)).toEqual(['输入明细', '实际发送顺序']);
  });

  it('变量详情关联原始存档、楼层和作用域，返回时只移除当前详情', () => {
    const base = { id: 'varsDetail', scope: 'message', chat: '测试', floor: 0 } as const;
    openCurrent({ id: 'vars' });
    openCurrent({ ...base, view: 'json' });
    const release = registerCardLocalGuard(() => false);
    try {
      backCurrent();
      expect(currentStack.peek().at(-1)).toEqual({ ...base, view: 'json' });
    } finally { release(); }
    backCurrent();
    openCurrent({ ...base, view: 'ledger' });
    expect(currentStack.peek().map(currentTitle)).toEqual(['变量状态', '剧情台账']);
  });

  it('有未保存的本地编辑时，拒绝退出会保住当前页和返回路径', () => {
    openCurrent({ id: 'manage' });
    openCurrent({ id: 'original' });
    const release = registerCardLocalGuard(() => false);
    try {
      openCardLocal({ kind: 'models' });
      backCurrent();
      expect(resetCurrent()).toBe(false);
      expect(currentStack.peek()).toEqual([{ id: 'manage' }, { id: 'original' }]);
    } finally { release(); }
    expect(resetCurrent()).toBe(true);
    expect(currentStack.peek()).toHaveLength(0);
  });
});

describe('离开未保存草稿时等待酒馆答复', () => {
  afterEach(() => { currentStack.value = []; });

  function pendingGuard() {
    let answer!: (allow: boolean) => void;
    const wait = new Promise<boolean>(resolve => { answer = resolve; });
    const guard = vi.fn(() => wait);
    const release = registerCardLocalGuard(guard);
    return { answer, guard, release };
  }

  it.each([true, false])('连点返回与关闭只处理第一条请求，答复为 %s', async allow => {
    openCurrent({ id: 'find' });
    openCurrent({ id: 'greetings' });
    const before = currentStack.peek();
    const { answer, guard, release } = pendingGuard();
    const close = vi.fn();
    try {
      const result = backCurrent();
      expect(resetCurrent(close)).toBe(false);
      expect(openCurrent({ id: 'manage' })).toBe(false);
      expect(guard).toHaveBeenCalledTimes(1);
      expect(currentStack.peek()).toBe(before);
      answer(allow);
      expect(await result).toBe(allow);
      expect(currentStack.peek()).toEqual(allow ? [before[0]] : before);
      expect(close).not.toHaveBeenCalled();
    } finally { release(); }
  });

  it.each([true, false])('关栏、换页与替换都延迟到确认，答复为 %s', async allow => {
    for (const action of ['reset', 'open', 'replace']) {
      const page = { id: 'original' } as const;
      currentStack.value = [page];
      const { answer, release } = pendingGuard();
      const side = vi.fn();
      try {
        const result = action === 'reset' ? resetCurrent(side) :
          action === 'open' ? openCurrent({ id: 'find' }) : replaceCurrent(page, { id: 'find' }, side);
        expect(side).not.toHaveBeenCalled();
        expect(currentStack.peek()).toEqual([page]);
        answer(allow);
        expect(await result).toBe(allow);
        expect(side).toHaveBeenCalledTimes(allow && action !== 'open' ? 1 : 0);
        const next = action === 'reset' ? [] : action === 'open' ? [page, { id: 'find' }] : [{ id: 'find' }];
        expect(currentStack.peek()).toEqual(allow ? next : [page]);
      } finally { release(); }
    }
  });

  it('等待时草稿、编辑器或路径换了，答复不会作用到另一页', async () => {
    for (const change of ['draft', 'stack', 'unmount']) {
      currentStack.value = [{ id: 'edit' }];
      const { answer, release } = pendingGuard();
      const side = vi.fn();
      const result = resetCurrent(side);
      if (change === 'stack') currentStack.value = [{ id: 'greetings' }];
      if (change === 'unmount') release();
      const next = change === 'draft' ? registerCardLocalGuard(() => true) : undefined;
      const before = currentStack.peek();
      try {
        answer(true);
        expect(await result).toBe(false);
        expect(currentStack.peek()).toBe(before);
        expect(side).not.toHaveBeenCalled();
      } finally { release(); next?.(); }
    }
  });

  it('宿主拒绝请求时留在原地并解锁下一次操作', async () => {
    openCurrent({ id: 'greetings' });
    const release = registerCardLocalGuard(async () => { throw new Error('host closed'); });
    try {
      expect(await backCurrent()).toBe(false);
      expect(currentStack.peek()).toEqual([{ id: 'greetings' }]);
    } finally { release(); }
    expect(resetCurrent()).toBe(true);
  });
});
