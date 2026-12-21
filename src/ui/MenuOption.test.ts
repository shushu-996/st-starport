import { describe, expect, it, vi } from 'vitest';
import { MenuList, MenuOpt, MenuTitle } from './MenuOption';
import { TitleBar } from './TitleBar';

describe('普通单选与档案下拉共用列表', () => {
  it('单选和弹窗复用关闭动作，子页只有返回，忙碌时禁用退出', () => {
    const close = vi.fn();
    const menu = MenuTitle({ title: '选择分组', onClose: close });
    expect(menu.type).toBe(TitleBar);
    const [back, , , exit] = TitleBar(menu.props).props.children;
    expect(back).toBeFalsy();
    expect(exit.props['aria-label']).toBe('关闭');
    exit.props.onClick();
    expect(close).toHaveBeenCalledOnce();
    const picker = TitleBar({ dialog: true, title: '专属角色卡', onBack: close, disabled: true });
    expect(picker.props.children[0].props).toMatchObject({ 'aria-label': '返回', disabled: true });
    expect(picker.props.children[3]).toBeFalsy();
    expect(TitleBar({ ...menu.props, disabled: true }).props.children[3].props.disabled).toBe(true);
  });

  it('仅在换组时显示标题，保留选中、禁用和点击动作', () => {
    const onPick = vi.fn();
    const list = MenuList({ title: '分组', items: [
      { key: 0, group: '甲', title: '第一项', selected: true, onPick },
      { key: 1, group: '甲', title: '第二项', disabled: true, onPick },
      { key: 'custom', group: '乙', title: '第三项', sub: '说明', onPick },
    ] });
    expect(list.props).toMatchObject({ role: 'listbox', 'aria-label': '分组' });
    const [first, second, third] = list.props.children[1];
    expect(first[0].props.children).toBe('甲');
    expect(second[0]).toBe(false);
    expect(third[0].props.children).toBe('乙');
    expect(MenuOpt(first[1].props).props['aria-selected']).toBe(true);
    expect(MenuOpt(second[1].props).props.disabled).toBe(true);
    expect(third[1].props.sub).toBe('说明');
    MenuOpt(third[1].props).props.onClick();
    expect(onPick).toHaveBeenCalledOnce();
  });

  it('空结果可读，调用方的上下操作不丢失', () => {
    const list = MenuList({ title: '预设', items: [], before: '跟随全局', after: '管理', empty: '未找到' });
    const [before, , status, after] = list.props.children;
    expect([before, after]).toEqual(['跟随全局', '管理']);
    expect(status.props).toMatchObject({ role: 'status', children: '未找到' });
  });
});
