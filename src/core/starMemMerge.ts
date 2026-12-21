import { normalizeStarMemArchive, rebuildStarMemFrozenBlock, type StarMemArchive } from './starmem';

export type MemoryConflict = { path:string; local:string; remote:string };
export type MemoryDivergence = { base?:StarMemArchive; remote:StarMemArchive };
const same = (a:unknown,b:unknown) => JSON.stringify(a)===JSON.stringify(b);
const record = (x:unknown): x is Record<string,unknown> => !!x && typeof x==='object' && !Array.isArray(x);
const version = (a:StarMemArchive)=>a.revision ?? a.updatedAt;
const progress = ['lastRecordedFloor','remainingLead','pendingGaps','lastDreamFloor','lastDreamAt','frozenThroughFloor','lastExtractSummary','snapshots'];
function sections(a:StarMemArchive) {
  const parts=Object.entries(a).filter(([key])=>!['updatedAt','revision','frozenStaticBlock',...progress].includes(key));
  return {...Object.fromEntries(parts),记录进度:Object.fromEntries(Object.entries(a).filter(([k])=>progress.includes(k)))};
}

// 路径只用作预览选项，不接受外部对象路径。无共同祖先或删除与编辑冲突时整项待审。
export function reconcileMemory(local:StarMemArchive, {remote,base}:MemoryDivergence, takeCloud:ReadonlySet<string>=new Set()) {
  if (local.chatKey!==remote.chatKey || (base && local.chatKey!==base.chatKey)) throw new Error('不能合并不同聊天。');
  const conflicts:MemoryConflict[]=[];
  function merge(path:string[],b:unknown,l:unknown,r:unknown):unknown {
    if(same(l,r) || same(b,r)) return l;
    if(same(b,l)) return r;
    const field=path.at(-1);
    if(field!=='记录进度' && record(l) && record(r) && record(b) &&
        same(b.locked,l.locked) && same(b.locked,r.locked) && same(b.lockedFields,l.lockedFields) && same(b.lockedFields,r.lockedFields)) {
      const keys=new Set([...Object.keys(l),...Object.keys(r)]);
      return Object.fromEntries([...keys].map(k=>[k,merge([...path,k],b[k],l[k],r[k])]).filter(([,v])=>v!==undefined));
    }
    if(Array.isArray(b) && Array.isArray(l) && Array.isArray(r) && [b,l,r].every(a=>a.every(x=>x?.id) && new Set(a.map(x=>x.id)).size===a.length)) {
      const index=(a:typeof l)=>new Map(a.map(x=>[x.id,x]));
      const before=index(b), here=index(l), there=index(r);
      return [...new Set([...here.keys(),...there.keys()])].map(id=>merge([...path,id],before.get(id),here.get(id),there.get(id))).filter(x=>x!==undefined);
    }
    const id=JSON.stringify(path);
    const describe=(v:unknown)=>v===undefined?'已移除':typeof v==='string'?v:JSON.stringify(v);
    conflicts.push({path:id,local:describe(l),remote:describe(r)});
    return takeCloud.has(id)?r:l;
  }
  if(!base) {
    const path='["整档（缺少共同版本）"]';
    conflicts.push({path,local:version(local)+' · #'+local.lastRecordedFloor,remote:version(remote)+' · #'+remote.lastRecordedFloor});
    return {archive:normalizeStarMemArchive(takeCloud.has(path)?remote:local),conflicts};
  }
  const {记录进度,...parts}=merge([],sections(base),sections(local),sections(remote)) as ReturnType<typeof sections>;
  const archive=normalizeStarMemArchive({...parts,...记录进度,revision:local.revision,updatedAt:local.updatedAt});
  rebuildStarMemFrozenBlock(archive);
  return {archive,conflicts};
}
