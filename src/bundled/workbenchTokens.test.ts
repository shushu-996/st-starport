import { expect, it } from 'vitest';
import { summarizeRows } from './workbenchTokens';

it('counts repeated enabled content but excludes markers and disabled rows, including their estimate flags', () => {
  const values = new Map([['a', {n:12, approx:false}], ['b', {n:30, approx:true}]]);
  const rows = [
    { content:'a', enabled:true, constant:true },
    { content:'a', enabled:true, constant:false },
    { content:'b', enabled:false },
    { content:'b', enabled:true, isPureMarker:true },
  ];
  expect(summarizeRows(rows, values)).toEqual({ total:24, fixed:12, enabled:2, approx:false });
  rows[2].enabled = true;
  expect(summarizeRows(rows, values)).toEqual({ total:54, fixed:12, enabled:3, approx:true });
});
