import { afterEach, expect, it, vi } from 'vitest';
import { characterMergeBody } from './characterMerge';

afterEach(() => vi.unstubAllGlobals());

const cases = [
  { label: '开场白', data: { first_mes: '新开场', alternate_greetings: [] }, legacy: { first_mes: '新开场', alternate_greetings: [] } },
  { label: '设定和改名', data: { name: '新名字', creator_notes: '', description: '简介' }, legacy: { name: '新名字', creatorcomment: '', description: '简介' } },
  { label: '取消置顶', data: { extensions: { fav: false } }, legacy: { fav: false } },
  { label: '替换卡保留会话', data: { extensions: { fav: true } }, legacy: { fav: true }, chat: '聊天一' },
];
for (const { label, data, legacy, chat } of cases) {
  it('Luker ' + label + ' 只写规范字段', () => {
    vi.stubGlobal('Luker', {});
    expect(JSON.parse(characterMergeBody('a.png', data, legacy, chat))).toEqual({ avatar: 'a.png', data, chat });
  });
  it('ST ' + label + ' 保留旧字段同步', () => {
    expect(JSON.parse(characterMergeBody('a.png', data, legacy, chat))).toEqual({ avatar: 'a.png', ...legacy, data, chat });
  });
}
it('可识别仅有升级控件的旧版 Luker', () => {
  vi.stubGlobal('document', { getElementById: (id: string) => id === 'luker_update_controls' });
  expect(JSON.parse(characterMergeBody('a.png', { name: '甲' }, { name: '甲' }))).not.toHaveProperty('name');
});
