import type { StarMemArchive, StarMemTimelineEvent } from './starmem';

// 事件指纹只用于同楼重提时恢复引用，不能据此合并不同楼层的相似事件。
export function eventFingerprint(floor:number,summary:string) {
  return floor+'|'+summary.normalize('NFKC').replace(/[\p{P}\s]/gu,'').toLowerCase();
}

export function memoryGraph(a:StarMemArchive) {
  const links=new Map<string,Set<string>>();
  const byFloor=new Map<number,StarMemTimelineEvent[]>();
  const labels=new Map<string,string>();
  const broken:{name:string;id:string;floor:number}[]=[];
  function edge(from:string,to:string) {
    if(!links.has(from)) links.set(from,new Set());
    if(!links.has(to)) links.set(to,new Set());
    links.get(from)!.add(to);
    links.get(to)!.add(from);
  }
  for(const ev of a.timeline) {
    if(!byFloor.has(ev.floor)) byFloor.set(ev.floor,[]);
    byFloor.get(ev.floor)!.push(ev);
    labels.set('tl:'+ev.id,'事件 · '+ev.summary);
  }
  function attach(key:string,floor:number,label:string,owner?:string) {
    labels.set(key,label);
    if(!floor) return;
    const events=byFloor.get(floor)?.filter(t=>!owner || t.present.includes(owner));
    if(events?.length===1) edge('tl:'+events[0]!.id,key);
  }
  for(const k of a.knowing) attach('know:'+k.id,k.floor,k.holder+' · '+k.fact,k.holder);
  for(const th of a.threads) attach('th:'+th.id,th.updatedFloor,'伏笔 · '+th.title);
  for(const c of Object.values(a.characters)) {
    for(const m of c.memories) attach('mem:'+c.name+':'+m.id,m.floor,c.name+' · '+m.summary,c.name);
    for(const rel of c.relationshipHistory??[]) {
      const key='rel:'+c.name+':'+rel.id;
      const label=c.name+' → '+rel.to+' · '+rel.afterState;
      labels.set(key,label);
      if(!rel.relatedEventId) attach(key,rel.floor,label,c.name);
      for(const ref of [rel.relatedEventId && 'tl:'+rel.relatedEventId,rel.relatedMemoryId && 'mem:'+c.name+':'+rel.relatedMemoryId]) {
        if(!ref) continue;
        if(labels.has(ref)) edge(key,ref);
        else broken.push({name:c.name,id:ref,floor:rel.floor});
      }
    }
  }
  return {links,labels,broken};
}

// 由相邻的 starMemGraph.wat 用 wabt 的 wat2wasm 编译后转 base64，随扩展离线加载。
const binary='AGFzbQEAAAABBgFgAn9/AAMCAQAFAwEAAQcWAgZtZW1vcnkCAAlwcm9wYWdhdGUAAAo2ATQBAX8CQANAIAAgAU8NASAAKAIEIQIgAiACKgIAIAAoAgAqAgCXOAIAIABBCGohAAwACwsL';
type Kernel={memory: WebAssembly.Memory; propagate:(start:number,end:number)=>void};
let kernel:Kernel|null|undefined;

// 只从已通过场景过滤的节点传播一次，邻接权重不产生新候选。
export function graphNeighbours(a:StarMemArchive, keys:string[], scores:number[]) {
  const {links}=memoryGraph(a);
  const index=new Map(keys.map((key,i)=>[key,i]));
  const edges:number[]=[];
  const n=keys.length;
  keys.forEach((key,i)=>{
    for(const adjacent of links.get(key)??[]) {
      const j=index.get(adjacent);
      if(j!==undefined) edges.push(i*4,(n+j)*4);
    }
  });
  if(!edges.length) return new Float32Array(n);
  if(kernel===undefined) {
    kernel=null;
    if(typeof WebAssembly!=='undefined') {
      try {
        kernel=new WebAssembly.Instance(new WebAssembly.Module(Uint8Array.from(atob(binary),c=>c.charCodeAt(0)))).exports as unknown as Kernel;
      } catch(error) {
        if(!(error instanceof WebAssembly.CompileError)) throw error;
        console.warn('[星忆] 浏览器限制 WebAssembly，改用本地图谱计算',error);
      }
    }
  }
  if(!kernel) {
    const out=new Float32Array(n);
    for(let i=0;i<edges.length;i+=2) {
      const j=edges[i+1]!/4-n;
      out[j]=Math.max(out[j]!,scores[edges[i]!/4]!);
    }
    return out;
  }
  const {memory,propagate}=kernel;
  const end=8*n+4*edges.length;
  if(end>memory.buffer.byteLength) memory.grow(Math.ceil((end-memory.buffer.byteLength)/65536));
  new Float32Array(memory.buffer,0,n).set(scores);
  const result=new Float32Array(memory.buffer,4*n,n);
  result.fill(0);
  new Uint32Array(memory.buffer,8*n,edges.length).set(edges);
  propagate(8*n,end);
  return result.slice();
}
