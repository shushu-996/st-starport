import { describe, expect, it } from 'vitest';
import { drawFloorExcerpt, drawFloors, latestDrawFloor, searchDrawFloors } from './drawFloors';

const chat = [
  { name: '阿沉', mes: '开场' },
  { mes: '系统提醒', is_system: true, extra: { type: 'system' } },
  { mes: '一条隐藏了的剧情', is_system: true },
  { name: '小桥', mes: '前面'.repeat(48) + '深夜行船' },
  { name: '小河', mes: '等一下', is_user: true },
  { mes: '简短通知', extra: { isSmallSys: true } },
];
describe('右栏配图搜索', () => {
  const rows = drawFloors(chat);
  it('忽略通知但不重排下标：玩家楼、隐藏剧情、开场白都能选', () => {
    expect(rows.map(row => row.id)).toEqual([4,3,2,0]);
    expect(latestDrawFloor(chat)).toBe(3);
    expect(latestDrawFloor([null, chat[4]])).toBe(1);
    expect(latestDrawFloor([chat[1], chat[5]])).toBe(-1);
  });
  it('楼号精确匹配，不因 40、14 或正文数字把第 4 楼选错', () => {
    const ids = drawFloors(Array.from({ length: 46 }, () => ({ mes: '正文也有4' })));
    for (const q of ['第 4 楼', '#4', '４', '4']) expect(searchDrawFloors(ids, q).map(r => r.id)).toEqual([4]);
    expect(searchDrawFloors(rows, '#1')).toEqual([]);
    expect(searchDrawFloors(rows, '0')[0].id).toBe(0);
  });
  it('按发言人、玩家和截断预览之外的正文查找仍返回实际楼号', () => {
    expect(searchDrawFloors(rows, '深夜行船')[0].id).toBe(3);
    expect(drawFloorExcerpt(searchDrawFloors(rows, '深夜行船')[0].text, '深夜行船')).toContain('深夜行船');
    expect(searchDrawFloors(rows, '玩家')[0].id).toBe(4);
    expect(searchDrawFloors(rows, '阿沉')[0].id).toBe(0);
    expect(searchDrawFloors(rows, '系统提醒')).toEqual([]);
  });
});

it('预览缓存不能遮住原地编辑、过滤标签调整、身份变动或重排', () => {
  const msg = { mes:'人们坐在树下喝茶。<底稿>下一个场景</底稿>', name:'原名', is_user:false };
  const tags = ['底稿'];
  const old = drawFloors([msg], tags);
  expect(old[0].text).not.toContain('下一个场景');
  expect(drawFloors([msg], tags)).toEqual(old);
  tags[0] = '其他';
  expect(drawFloors([msg], tags)[0].text).toContain('下一个场景');
  msg.mes = '天上多了一朵云。';
  msg.name = '新名';
  msg.is_user = true;
  expect(drawFloors([null, msg], tags)[0]).toEqual({id:1, text:msg.mes, isUser:true, name:'新名'});
});
