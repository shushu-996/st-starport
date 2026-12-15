import {expect,it,vi} from 'vitest';
vi.mock('./floorDisplay',()=>({floorVisible:()=>true}));
import {paperTime} from './paperFloor';

it('uses the saved message time across host formats and never substitutes the current time',()=>{
  expect(paperTime('2026-11-25 @9h 03m 42s 234ms','')).toBe('09:03');
  expect(paperTime(new Date(2026,3,9,18,25).getTime(),'')).toBe('18:25');
  expect(paperTime(null,'2026-12-12 09:45')).toBe('09:45');
  expect(paperTime('bad date','')).toBe('');
});
