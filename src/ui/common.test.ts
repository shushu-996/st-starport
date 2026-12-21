import { describe, expect, it, vi } from 'vitest';
import { ActionFeedback, FoldToggle, ListEmpty, NavRow, RetryButton, SegmentChoices, SwitchRow, TabStrip, TaskProgress, TextField, Toggle } from './common';

describe('操作反馈', () => {
  it('载入中不提供重试，报错后才显示原位重试，按钮不提交表单', () => {
    const onRetry = vi.fn();
    const waiting = ActionFeedback({ tone: 'loading', text: '读取中', onRetry })!;
    expect(waiting.props.role).toBe('status');
    expect(waiting.props.children[0].props.class).toBe('stn-spin');
    expect(waiting.props.children[2]).toBeFalsy();
    const failed = ActionFeedback({ tone: 'error', text: '读取失败', onRetry })!;
    const retry = RetryButton(failed.props.children[2].props);
    expect(retry.props).toMatchObject({ type: 'button', 'data-stn-intent': 'retry' });
    expect(onRetry).not.toHaveBeenCalled();
    retry.props.onClick();
    expect(onRetry).toHaveBeenCalledTimes(1);
  });

  it('批量进度从零开始，显示真实分母并保留读屏名称', () => {
    for (const done of [0, 7, 12]) {
      const row = TaskProgress({ label: '检查扩展', done, total: 12 });
      const bar = row.props.children[2];
      expect(bar.type).toBe('progress');
      expect(bar.props).toMatchObject({ value: done, max: 12, 'aria-label': '检查扩展' });
    }
  });

  it('只有失败使用警报，提示和成功保留各自的图标，清空后不占位', () => {
    const text = '模型列表为空\n可手动填写 <ID>';
    const icons = new Set();
    for (const tone of ['error', 'success', 'info'] as const) {
      const row = ActionFeedback({ text, tone })!;
      expect(row.props).toMatchObject({ role: tone === 'error' ? 'alert' : 'status', 'data-stn-part': 'notice-row' });
      const [icon, message] = row.props.children;
      expect(icon.props['aria-hidden']).toBe('true');
      icons.add(icon.props.class);
      expect(message.props.children).toBe(text);
    }
    expect(icons.size).toBe(3);
    expect(ActionFeedback({ text: '', tone: 'error' })).toBeNull();
  });
});

describe('共享页签与资料库', () => {
  it('焦点可以循环移动，直到激活才提交对应的通道', () => {
    const onSelect = vi.fn();
    const group = TabStrip({ class: 'sp-backends', label: '生图通道', value: 'nai', onSelect,
      items: [{ id: 'nai', title: 'NovelAI' }, { id: 'sd', title: 'SD/Forge' }] });
    const [first, last] = group.props.children;
    expect(first.props).toMatchObject({ role: 'tab', 'aria-selected': true, tabIndex: 0 });
    expect(last.props).toMatchObject({ 'aria-selected': false, tabIndex: -1 });
    const children = [{ focus: vi.fn() }, { focus: vi.fn() }];
    const bar = { querySelectorAll: () => children, getAttribute: () => 'horizontal' };
    const e = { currentTarget: bar, preventDefault: vi.fn(), stopPropagation: vi.fn() };
    const key = group.props.onKeyDown;
    key({ ...e, target: children[0], key: 'ArrowLeft' });
    key({ ...e, target: children[1], key: 'ArrowRight' });
    key({ ...e, target: children[0], key: 'End' });
    key({ ...e, target: children[1], key: 'Home' });
    key({ ...e, target: children[0], key: 'ArrowRight', isComposing: true });
    expect(children[0].focus).toHaveBeenCalledTimes(2);
    expect(children[1].focus).toHaveBeenCalledTimes(2);
    bar.getAttribute = () => 'vertical';
    key({ ...e, target: children[0], key: 'ArrowUp' });
    key({ ...e, target: children[1], key: 'ArrowDown' });
    key({ ...e, target: children[0], key: 'ArrowRight' });
    key({ ...e, target: {}, key: 'End' }); // 侧栏的页签管理按钮
    expect(children[0].focus).toHaveBeenCalledTimes(3);
    expect(children[1].focus).toHaveBeenCalledTimes(3);
    expect(onSelect).not.toHaveBeenCalled();
    last.props.onClick();
    expect(onSelect.mock.calls).toEqual([['sd']]);
  });

  it('查询仅有空格时沿用空库提示，搜索无结果时不提示重新配置', () => {
    const empty = { label: '模型', children: '手填模型 ID' };
    expect(ListEmpty({ ...empty, query: '  ' }).props.children).toBe('手填模型 ID');
    expect(ListEmpty({ ...empty, query: ' 模型A ' }).props.children).toBe('没有匹配「模型A」的模型');
    expect(ListEmpty({ label: '世界书', query: '' }).props.children).toBe('暂无世界书');
  });

  it('详情和右侧操作是同级元素，激活操作不会打开详情', () => {
    const onClick = vi.fn();
    const row = NavRow({ title: '主题', selected: true, trailing: '正在用', onClick });
    expect(row.type).toBe('div');
    const [, main, trail] = row.props.children;
    expect(main.type).toBe('button');
    expect(main.props['aria-current']).toBe('true');
    expect(trail.props.children).toBe('正在用');
    expect(row.props.onClick).toBeUndefined();
    main.props.onClick();
    expect(onClick).toHaveBeenCalledOnce();
  });
});

describe('表单和折叠标题', () => {
  it('保留网址输入类型，文本原样传给页面，清空也能触发更新', () => {
    const onInput = vi.fn();
    const field = TextField({ label: '字体地址', type: 'url', value: '', onInput });
    expect(field.type).toBe('label');
    const [caption, input] = field.props.children;
    expect(caption.props.children).toBe('字体地址');
    expect(input.props.type).toBe('url');
    input.props.onInput({ currentTarget: { value: 'https://example.org/font.woff2' } });
    input.props.onInput({ currentTarget: { value: '' } });
    expect(onInput.mock.calls).toEqual([['https://example.org/font.woff2'], ['']]);
  });

  it('正文保留指定行数、换行和首尾空白', () => {
    const onInput = vi.fn();
    const draft = '  第一行\n第二行  ';
    const field = TextField({ label: '正文', rows: 9, value: draft, onInput });
    const area = field.props.children[1];
    expect(area.type).toBe('textarea');
    expect(area.props).toMatchObject({ rows: 9, value: draft });
    area.props.onInput({ currentTarget: { value: draft } });
    expect(onInput).toHaveBeenCalledWith(draft);
  });

  it('原生折叠按钮报告开合状态，键盘激活只交由浏览器处理', () => {
    const onToggle = vi.fn();
    for (const open of [false, true]) {
      const heading = FoldToggle({ title: '用户人设', open, onToggle });
      const button = heading.props.children;
      expect(button.type).toBe('button');
      expect(button.props).toMatchObject({ type: 'button', 'aria-expanded': open });
      expect(button.props.onKeyDown).toBeUndefined();
      button.props.onClick();
    }
    expect(onToggle).toHaveBeenCalledTimes(2);
  });
});

describe('共享开关', () => {
  it('整行用一个原生按钮，文字可读，滑轨不增加焦点', () => {
    const onToggle = vi.fn();
    const row = SwitchRow({ checked: false, onToggle, children: '触发插图' });
    expect(row.type).toBe('button');
    expect(row.props).toMatchObject({ type: 'button', role: 'switch', 'aria-checked': false });
    const [track, label] = row.props.children;
    expect(label).toBe('触发插图');
    expect(track.type).toBe('span');
    expect(track.props['aria-hidden']).toBe('true');
    row.props.onClick();
    expect(onToggle).toHaveBeenCalledOnce();
  });

  it('独立开关向输入框传递名称与禁用状态', () => {
    const row = Toggle({ checked: true, title: '开启插图', disabled: true, onChange: vi.fn() });
    expect(row.props.children[0].props).toMatchObject({
      role: 'switch', 'aria-label': '开启插图', checked: true, disabled: true,
    });
  });
});

describe('分段选择', () => {
  it('数字 0 可以选中，切换档位不会把数字转成字符串', () => {
    const onSelect = vi.fn();
    const group = SegmentChoices({ label: '档位', value: 0, options: [[0, '关'], [2, '增强']], onSelect });
    const [off, more] = group.props.children;
    expect(off.props['aria-pressed']).toBe(true);
    expect(more.props['aria-pressed']).toBe(false);
    more.props.onClick();
    off.props.onClick();
    expect(onSelect.mock.calls).toEqual([[2], [0]]);
  });

  it('自定义位置不误选第一项，字符串值原样返回', () => {
    const onSelect = vi.fn();
    const group = SegmentChoices({ label: '对齐', value: undefined, options: [['left', '左对齐']], onSelect });
    const [left] = group.props.children;
    expect(left.props['aria-pressed']).toBe(false);
    left.props.onClick();
    expect(onSelect).toHaveBeenCalledWith('left');
  });
});
