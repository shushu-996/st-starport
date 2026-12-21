import { buildZipArchive, extractAllEntriesFromZip } from './illust';
import { createEmptyStarMemArchive, PROFILE_FIELDS, profileLocked, rebuildStarMemFrozenBlock, type ChatFloorLite, type ProfileField, type StarMemArchive } from './starmem';
import { parse } from 'yaml';
import { z } from 'zod';

interface Field {
  id: string;
  page: string;
  label: string;
  value: string;
  locked: boolean;
  set: (text: string) => void;
}

export type VaultEdit = Pick<Field,'id'|'label'|'value'|'locked'> & {
  text: string;
  base: string;
  conflict: boolean;
};

// 导入只匹配当前存档已登记的键。标题和文件名只供阅读，不作对象路径。
function fields(a: StarMemArchive) {
  const list: Field[] = [];
  function add(id:string[],page:string,label:string,value:string,locked:boolean|undefined,set:Field['set']) {
    list.push({id:JSON.stringify(id),page,label,value,locked:!!locked,set});
  }
  for (const key of ['location','situation'] as const) {
    add(['stage',key],'当前场景',key==='location'?'地点':'态势',a.stage[key],a.stage.lockedFields.includes(key),v=>a.stage[key]=v);
  }
  for (const m of a.stage.milestones) add(['ms',m.id],'当前场景','约定 · '+m.date,m.event,m.locked,v=>m.event=v);
  Object.values(a.characters).forEach((r,i)=>{
    const page='人物/'+(i+1)+' '+r.name.replace(/[\\/:*?"<>|#^[\]\r\n]/g,'_').slice(0,60);
    for(const k of ['identity','currentMood','attitudeToUser','unresolvedMind'] as const) {
      add(['profile',r.name,k],page,r.name+' · '+PROFILE_FIELDS[k],r[k],profileLocked(r,k),v=>r[k]=v);
    }
    for(const name of Object.keys(r.relations)) {
      add(['rel',r.name,name],page,r.name+' → '+name,r.relations[name]!,profileLocked(r,'relations'),v=>r.relations[name]=v);
    }
    for(const m of r.memories) {
      const label=r.name+' · #'+m.floor;
      add(['mem',r.name,m.id,'summary'],page,label+' 摘要',m.summary,r.locked||m.locked,v=>m.summary=v);
      add(['mem',r.name,m.id,'detail'],page,label+' 亲历',m.detail,r.locked||m.locked,v=>m.detail=v);
    }
  });
  for (const t of a.timeline) {
    const label=['#'+t.floor,t.time,t.location,...t.present].filter(Boolean).join(' · ');
    add(['event',t.id],'时间树',label,t.summary,t.locked,v=>t.summary=v);
    if (t.cause) add(['cause',t.id],'时间树',label+' · 起因',t.cause,t.locked,v=>t.cause=v);
    if (t.effect) add(['effect',t.id],'时间树',label+' · 结果',t.effect,t.locked,v=>t.effect=v);
  }
  for (const t of a.knowing) add(['know',t.id],'知情边界','#'+t.floor+' · '+t.holder+' · '+t.certainty+' · '+t.source,t.fact,t.locked,v=>t.fact=v);
  for (const t of a.threads) add(['thread',t.id],'伏笔','#'+t.updatedFloor+' · '+t.title,t.progress,t.locked,v=>t.progress=v);
  for (const t of a.chapters) add(['chapter',t.id],'章节','#'+t.fromFloor+'–'+t.toFloor+' · '+t.title,t.summary,t.locked,v=>t.summary=v);
  return list;
}

const manifest = 'starmem-vault.json';
const clean = (s:string) => s.replace(/\r\n?/g,'\n').trim();

export function exportMemoryVault(archive:StarMemArchive, history?:ChatFloorLite[]) {
  const pages=new Map<string,string[]>();
  const base=fields(archive).map(({id,page,label,value,locked},i)=>{
    const blocks=pages.get(page) ?? [];
    blocks.push('## '+label.replace(/[\r\n]/g,' ')+(locked?'（已锁定）':'')+
      '\n\n<!-- starmem:'+i+' -->\n'+value+'\n<!-- /starmem -->');
    pages.set(page,blocks);
    return {id,value};
  });
  const encoder=new TextEncoder();
  const raw=history?.filter(f=>!f.isSystem && !f.omitted && f.text.trim());
  const extra:{path:string;data:Uint8Array}[]=[];
  if(raw) {
    for(let i=0;i<raw.length;i+=100) {
      const group=raw.slice(i,i+100);
      const path='raw/chats/f'+group[0]!.floor+'-'+group.at(-1)!.floor+'.md';
      extra.push({path,data:encoder.encode(group.map(f=>'## F'+f.floor+' | '+f.name.replace(/[\r\n]/g,' ')+'\n\n'+f.text).join('\n\n'))});
    }
    if(!extra.length && !archive.priorStory?.sources?.length) throw new Error('当前聊天没有可导出的原文。');
  }
  for(const [i,file] of (history ? archive.priorStory?.sources??[] : []).entries()) {
    extra.push({path:'前史资料/'+i+'.md',data:encoder.encode('# '+file.path+'\n\n'+file.text)});
  }
  const index=['# '+(archive.cardName||'星忆')+' · 记忆索引',
    '在各页标题下编辑正文。请保留 HTML 注释和 starmem-vault.json。缺页和空白不会删除记录。锁定内容只供阅读。',
    ...Array.from(pages.keys(),page=>'- [['+page+']]'),
    ...extra.map(f=>'- [['+f.path+']]（只读）')];
  return buildZipArchive([
    ...extra,
    {path:manifest,data:encoder.encode(JSON.stringify({format:'starmem-v1',chatKey:archive.chatKey,base}))},
    {path:'记忆索引.md',data:encoder.encode(index.join('\n\n'))},
    ...Array.from(pages,([page,blocks])=>({path:page+'.md',data:encoder.encode(['# '+page,'[[记忆索引]]',...blocks].join('\n\n'))})),
  ]);
}

export async function readMemoryVault(archive:StarMemArchive, bytes:Uint8Array) {
  const files=await extractAllEntriesFromZip(bytes,{remaining:128*1024*1024,maxCount:65535});
  const headers=files.filter(f=>f.path.split('/').at(-1)===manifest);
  if(headers.length!==1) throw new Error('请只打包一个星忆笔记库，保留 '+manifest+'。');
  const header=headers[0]!;
  const prefix=header.path.slice(0,-manifest.length);
  const decoder=new TextDecoder('utf-8',{fatal:true});
  const meta=JSON.parse(decoder.decode(header.bytes));
  if(meta?.format!=='starmem-v1'||!Array.isArray(meta.base)||meta.chatKey!==archive.chatKey) {
    throw new Error('这份笔记不属于当前聊天，未导入。');
  }
  const current=new Map(fields(archive).map(f=>[f.id,f]));
  const seen=new Set<string>();
  const edits:VaultEdit[]=[];
  let skipped=0;
  for(const file of files) {
    if(!file.path.startsWith(prefix)||!file.path.endsWith('.md')||file.path.split('/').includes('.obsidian')||
        /^(raw|前史资料)\//.test(file.path.slice(prefix.length))) continue;
    const md=clean(decoder.decode(file.bytes));
    for(const match of md.matchAll(/^<!-- starmem:(\d+) -->\n([\s\S]*?)^<!-- \/starmem -->[ \t]*$/gm)) {
      const original=meta.base[Number(match[1])];
      if(typeof original?.id!=='string'||typeof original.value!=='string'||seen.has(original.id)||match[2]!.includes('<!-- starmem:')) {
        throw new Error('笔记标记重复或不完整，请核对 '+file.path);
      }
      seen.add(original.id);
      const f=current.get(original.id);
      const text=clean(match[2]!);
      const base=clean(original.value);
      if(text===base) continue;
      if(!f || !text) { skipped++; continue; }
      if(clean(f.value)===text) continue;
      edits.push({id:f.id,label:f.label,value:f.value,locked:f.locked,base,text,conflict:clean(f.value)!==base});
    }
  }
  if(!seen.size && meta.base.length) throw new Error('未读取到笔记正文标记，请保留原有注释。');
  return {edits,skipped:skipped+meta.base.length-seen.size};
}

export function applyVaultEdits(archive:StarMemArchive, edits:VaultEdit[]) {
  const current=new Map(fields(archive).map(f=>[f.id,f]));
  for(const edit of edits) {
    const f=current.get(edit.id);
    if(!f || f.locked || f.value!==edit.value) throw new Error('档案已修改或锁定，请重新预览。');
    f.set(edit.text);
  }
  rebuildStarMemFrozenBlock(archive);
}

const wikiHeader=z.object({
  schema:z.literal('st-wikicore-export-v1'),mode:z.enum(['full','wiki-only']),
  vaultId:z.string(),compiledThrough:z.number().int().nonnegative(),
  rawCount:z.number().int().nonnegative(),wikiCount:z.number().int().positive(),
});
const wikiLocks:Record<string,ProfileField>={'核心设定':'identity','当前状态':'currentMood','人际关系':'relations','未兑现约定':'unresolvedMind'};
const wikiStatus={open:'active',progressed:'active',dormant:'dormant',expired:'expired',resolved:'resolved'} as const;
const loops=z.object({items:z.array(z.object({
  id:z.string().min(1),text:z.string().min(1),progressNote:z.string().optional(),pinned:z.boolean().optional(),
  kind:z.enum(['promise','foreshadow']),status:z.enum(['open','progressed','resolved','expired','dormant']),
  scope:z.enum(['immediate','arc','long_term']),
}))});

// 仅将 WikiCore 的标准投影转成前史。原库正文保留在只读资料中，不参与召回或楼层隐藏。
export async function readWikiCore(bytes:Uint8Array) {
  const files=await extractAllEntriesFromZip(bytes,{remaining:128*1024*1024,maxCount:65535});
  const headers=files.filter(f=>f.path.split('/').at(-1)==='wikicore-export.json');
  if(headers.length!==1) throw new Error('请选择一份 WikiCore 导出的完整库或纯笔记 ZIP。');
  const decoder=new TextDecoder('utf-8',{fatal:true});
  const h=headers[0]!;
  const prefix=h.path.slice(0,-'wikicore-export.json'.length);
  const meta=wikiHeader.parse(JSON.parse(decoder.decode(h.bytes)));
  const pages=new Map<string,string>();
  for(const f of files) {
    if(!f.path.startsWith(prefix)) continue;
    const path=f.path.slice(prefix.length);
    if(!/^(?:wiki|raw)\/.+\.(?:md|json)$/.test(path)) continue;
    if(path.split('/').includes('..') || pages.has(path)) throw new Error('资料路径重复或异常，请重新导出。');
    pages.set(path,decoder.decode(f.bytes).replace(/\r\n?/g,'\n'));
  }
  const rawCount=[...pages.keys()].filter(k=>k.startsWith('raw/')).length;
  if(rawCount!==meta.rawCount || pages.size-rawCount!==meta.wikiCount) throw new Error('库文件数量与清单不符，未导入。');
  const draft=createEmptyStarMemArchive('wikicore:'+meta.vaultId,'WikiCore');
  const entries:{floor:number;text:string}[]=[];
  const ledger=pages.get('wiki/_meta/loops.json');
  if(ledger) {
    const ids=new Set<string>();
    for(const item of loops.parse(JSON.parse(ledger)).items) {
      if(ids.has(item.id)) throw new Error('待办编号重复，请先核对原库。');
      ids.add(item.id);
      draft.threads.push({id:item.id,title:item.text,progress:item.progressNote??'',status:wikiStatus[item.status],
        kind:item.kind,scope:item.scope,locked:item.pinned,startedFloor:0,updatedFloor:0});
    }
  }
  const lines=(text:string)=>text.split('\n').map(s=>s.replace(/^\s*[-*]\s+/,'').replace(/\s+cite:\S+/g,'').trim()).filter(Boolean);
  for(const [path,md] of pages) {
    if(!path.startsWith('wiki/') || !path.endsWith('.md')) continue;
    const front=/^---\n([\s\S]*?)\n---(?:\n|$)/.exec(md);
    const info=front?parse(front[1]!,{maxAliasCount:0}):{};
    const locked=new Set<string>(Array.isArray(info?.locked_sections)?info.locked_sections:[]);
    const sections=new Map<string,string>();
    for(const hit of md.matchAll(/^##[ \t]+(.+?)\n([\s\S]*?)(?=^##[ \t]+|(?![\s\S]))/gm)) {
      const key=hit[1]!.replace(/\s*<!--\s*locked\s*-->$/,'').trim();
      if(key!==hit[1]!.trim()) locked.add(key);
      sections.set(key,hit[2]!.trim());
    }
    const section=(name:string)=>lines(sections.get(name)??'').join('\n');
    if(path.startsWith('wiki/characters/') && !path.endsWith('-archive.md')) {
      const name=String(info?.title||path.split('/').at(-1)!.slice(0,-3)).trim();
      if(!name || name in draft.characters) throw new Error('人物名称为空或重复，请核对 '+path);
      const relations:Record<string,string>={};
      for(const line of lines(section('人际关系'))) {
        const m=/^\[\[([^\]]+)\]\]\s*[：:]\s*(.+)/.exec(line);
        if(m && !(m[1]! in Object.prototype)) relations[m[1]!]=m[2]!;
      }
      draft.characters[name]={name,identity:section('核心设定'),currentMood:section('当前状态'),attitudeToUser:'',
        aliases:Array.isArray(info?.aliases)?info.aliases.filter((a:unknown)=>typeof a==='string'):[],
        relations,unresolvedMind:ledger?'':section('未兑现约定'),recentAnswered:[],updatedFloor:0,
        memories:lines(section('过往历程')).map((detail,i)=>({id:'wiki_'+i,detail,summary:detail,floor:0,locked:locked.has('过往历程')})),
        locked:info?.locked===true,lockedFields:Object.entries(wikiLocks).filter(([k])=>locked.has(k)).map(([,v])=>v)};
      for(const fact of lines(section('已知事实'))) {
        draft.knowing.push({id:'wk_'+draft.knowing.length,holder:name,fact,source:'WikiCore · 人物已知事实',
          certainty:/\[转述自:/.test(fact)?'推测':'确知',floor:0,locked:info?.locked===true||locked.has('已知事实')});
      }
    } else if(path==='wiki/_meta/state.md') {
      draft.stage.time=md.match(/剧情时间[：:]\s*([^\n]+)/)?.[1]?.trim()??'';
      draft.stage.location=md.match(/当前地点[：:]\s*([^\n]+)/)?.[1]?.trim()??'';
      draft.stage.present=[...section('当前在场角色').matchAll(/\[\[([^\]]+)\]\]/g)].map(m=>m[1]!);
      draft.stage.situation=section('进行中事件');
    } else if(path==='wiki/_meta/timeline.md') {
      for(const s of lines(md)) {
        const m=/^\[F(\d+)\]\s*(.+)/.exec(s);
        if(m) entries.push({floor:Number(m[1]),text:m[2]!});
      }
    } else if(path.startsWith('wiki/episodes/')) {
      const end=/ep-\d+-(\d+)/.exec(path);
      if(end && section('客观剧情摘要')) entries.push({floor:Number(end[1]),text:section('客观剧情摘要')});
    } else if(!ledger && path==='wiki/_meta/foreshadowing.md') {
      for(const title of lines(section('未回收伏笔'))) draft.threads.push({id:'wiki_'+draft.threads.length,title,
        status:'active',progress:'',startedFloor:0,updatedFloor:0});
    }
  }
  const through=entries.reduce((n,e)=>Math.max(n,e.floor),meta.compiledThrough);
  draft.priorStory={through,entries:entries.sort((a,b)=>a.floor-b.floor),sources:Array.from(pages,([path,text])=>({path,text}))};
  return {draft,rawCount,meta};
}
