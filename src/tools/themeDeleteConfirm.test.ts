import { expect, it, vi } from 'vitest';
import { readDeleteChoice, rememberDeleteChoice } from './themeDeleteConfirm';

const { ctx } = vi.hoisted(() => ({ ctx: vi.fn() }));
vi.mock('../st/st', () => ({ ctx, toast: vi.fn() }));

it('默认备份，偏好按账号隔离，取消记住后恢复默认', () => {
  const store = () => {
    const map = new Map<string, string>();
    return {getItem: map.get.bind(map), setItem: map.set.bind(map), removeItem: map.delete.bind(map)};
  };
  const a = store(), b = store();
  ctx.mockReturnValue({ accountStorage: a });
  expect(readDeleteChoice()).toEqual({ backup: true, remember: false });
  rememberDeleteChoice({ backup: false, remember: true });
  expect(readDeleteChoice()).toEqual({ backup: false, remember: true });
  ctx.mockReturnValue({ accountStorage: b });
  expect(readDeleteChoice()).toEqual({ backup: true, remember: false });
  ctx.mockReturnValue({ accountStorage: a });
  rememberDeleteChoice({ backup: false, remember: false });
  expect(readDeleteChoice()).toEqual({ backup: true, remember: false });
});
