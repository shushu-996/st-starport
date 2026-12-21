import { expect, it, vi } from 'vitest';
import { ActionFeedback } from '../common';
import { ApiDialog } from './ApiV5Parts';

it('连接弹窗把失败提示放在滚动正文外、操作前，无提示和操作时不留底栏', () => {
  const props = { title: '连接', onClose: vi.fn(), children: '草稿' };
  const dialog = ApiDialog({ ...props, problem: '地址有误', footer: '保存' });
  const [, body, footer] = dialog.props.children.props.children;
  expect(body.props.children).toBe('草稿');
  const [feedback, action] = footer.props.children;
  expect(feedback.type).toBe(ActionFeedback);
  expect(feedback.props).toMatchObject({ tone: 'error', text: '地址有误' });
  expect(action).toBe('保存');
  expect(ApiDialog(props).props.children.props.children[2]).toBeFalsy();
});
