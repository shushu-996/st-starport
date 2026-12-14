import { describe, expect, it } from 'vitest';
import { findTimelineJumps, normalizeTimelineJump as normalize, timelineJumpPage, timelineJumpSwipe, type TimelineJump } from './memoryTimelineJumpModel';

const makeFloor = (floor:number):TimelineJump => ({
  mode:'floor',trunkId:'date',targetId:'floor:'+floor,eventId:'id'+floor,floor,end:floor,
  title:'5月20日',detail:'故事回忆',search:normalize('2026-05-20 港口'),
});
const chapter:TimelineJump = {
  mode:'chapter',trunkId:'chapter',targetId:'chapter:1',floor:2,end:12,title:'海边的约定',detail:'#2–#12',search:normalize('海边的约定 船票'),
};
const date:TimelineJump = {
  mode:'date',trunkId:'date',targetId:'date:20',floor:14,end:240,title:'5月20日',detail:'节点',search:normalize('2026-05-20'),
};
const rows = [chapter,date,...Array.from({length:120},(_,i)=>makeFloor(14+i*2))];

describe('Star Memory timeline quick jump',()=>{
  it('includes all pages and normalizes floor IDs from Chinese/fullwidth input',()=>{
    const full=findTimelineJumps(rows,'floor','');
    expect(full.results).toHaveLength(120);
    expect(timelineJumpPage(full.results,24).rows.at(-1)?.floor).toBe(252);
    const exact=findTimelineJumps(rows,'floor','＃２８');
    expect(timelineJumpPage(exact.results,23)).toMatchObject({page:1,total:1,rows:[{floor:28}]});
    expect(findTimelineJumps(rows,'floor','第250楼').results[0]?.floor).toBe(250);
  });
  it('finds date variants and chapter names in their tabs',()=>{
    for (const q of ['5/20','5.20','2026-05-20','２０２６年０５月２０日']) {
      expect(findTimelineJumps(rows,'date',q).results).toEqual([date]);
    }
    expect(findTimelineJumps(rows,'chapter','海边的约定').results).toEqual([chapter]);
    expect(findTimelineJumps(rows,'chapter','#6').results).toEqual([chapter]);
    expect(findTimelineJumps(rows,'floor','第6楼')).toEqual({results:[chapter],nearest:false});
    expect(findTimelineJumps(rows,'floor','#401')).toMatchObject({results:[{floor:252}],nearest:true});
    expect(findTimelineJumps(rows,'date','没发生过').results).toEqual([]);
  });
  it('flips only a deliberate horizontal gesture',()=>{
    expect(timelineJumpSwipe(-70,20)).toBe(1);
    expect(timelineJumpSwipe(90,-12)).toBe(-1);
    for (const [dx,dy] of [[30,1],[60,110],[-80,-74],[0,100]]) expect(timelineJumpSwipe(dx,dy)).toBe(0);
  });
});
