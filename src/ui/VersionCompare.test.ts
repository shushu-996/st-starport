import { expect, it } from 'vitest';
import { compareTags } from './VersionCompare';

it('对比保留权重、重复次数与新增顺序', () => {
  expect(compareTags('sky, sky, 1.2::rain::', 'sky，1.4::rain::\nlight')).toEqual({
    added: ['1.4::rain::', 'light'], removed: ['sky', '1.2::rain::'],
  });
});

it('仅重排、空白和空提示词不产生增删', () => {
  expect(compareTags('a, b', 'b, a, ')).toEqual({ added: [], removed: [] });
  expect(compareTags('', '')).toEqual({ added: [], removed: [] });
});
