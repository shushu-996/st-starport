import { describe, expect, it } from 'vitest';
import {
  MAX_FIELD_HISTORY,
  getFieldRevisions,
  pushFieldRevision,
  rollbackFieldRevision,
  type FieldHistoryMap,
} from './history';

describe('history 单字段 15 版历史上限与一键回退', () => {
  it('连续相同文本自动去重，超过 15 版时严格截断保留最近 15 版', () => {
    let map: FieldHistoryMap = {};
    map = pushFieldRevision(map, 'description', 'v0');
    map = pushFieldRevision(map, 'description', 'v0'); // 重复不入栈
    expect(getFieldRevisions(map, 'description')).toHaveLength(1);

    for (let i = 1; i <= 20; i++) {
      map = pushFieldRevision(map, 'description', `版本_${i}`, 'ai');
    }

    const list = getFieldRevisions(map, 'description');
    expect(list).toHaveLength(MAX_FIELD_HISTORY);
    expect(list[0].value).toBe('版本_20');
    expect(list[MAX_FIELD_HISTORY - 1].value).toBe('版本_6');
  });

  it('一键回退可恢复上一版，并将回退前的当前文本留底防丢', () => {
    let map: FieldHistoryMap = {};
    map = pushFieldRevision(map, 'first_mes', '初稿开场白', 'manual');
    map = pushFieldRevision(map, 'first_mes', '二稿开场白', 'ai');

    const res = rollbackFieldRevision(map, 'first_mes', '三稿当前正在改的开场白');
    expect(res.ok).toBe(true);
    expect(res.restoredValue).toBe('二稿开场白');

    // 回退前的三稿被自动压入栈顶，随时能反悔找回
    const afterList = getFieldRevisions(res.nextMap, 'first_mes');
    expect(afterList[0].value).toBe('三稿当前正在改的开场白');
    expect(afterList[0].source).toBe('rollback');
  });
});
