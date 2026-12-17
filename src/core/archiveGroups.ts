// Keep membership out of the host's JSON and associate it with the actual
// File, so two archives containing the same filename stay independent.
export const groupIndex = '.starport-groups.json';
const membership = new WeakMap<object,string[]>();
export const groupsOf = (item:object) => membership.get(item) ?? [];
export function attachGroups(item:object, raw:unknown) {
  if (!Array.isArray(raw)) return;
  const groups = [...new Set(raw.filter((s):s is string=>typeof s==='string' && s.length<=256)
    .map(s=>s.trim()).filter(s=>s && !/[\x00-\x1f]/.test(s)))];
  if (groups.length) membership.set(item,groups);
}
export type ArchiveEntry = {path:string;data:Uint8Array;groups?:string[]};
export function withGroupIndex(files:ArchiveEntry[]) {
  const groups = files.filter(f=>f.groups?.length).map(f=>[f.path,f.groups]);
  if (!groups.length) return files;
  const data = new TextEncoder().encode(JSON.stringify({version:1,groups}));
  if(data.length>1024*1024)throw Error('分组清单过大');
  return [...files,{path:groupIndex,data}];
}
export function readGroupIndex(entries:{path:string;bytes:Uint8Array}[]) {
  const index = entries.find(e=>e.path===groupIndex);
  const result = new Map<string,unknown>();
  if(!index)return result;
  if(index.bytes.length>1024*1024)throw Error('分组清单过大');
  const data = JSON.parse(new TextDecoder().decode(index.bytes));
  if(data?.version!==1 || !Array.isArray(data.groups))throw Error('分组清单无效');
  for(const [name,groups] of data.groups)if(typeof name==='string')result.set(name,groups);
  return result;
}
