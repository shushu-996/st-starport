import { attachGroups, groupIndex, readGroupIndex, withGroupIndex, type ArchiveEntry } from '../core/archiveGroups';
import { chooseExport, type ExportFormat } from '../ui/exportFormat';
import { buildZipArchive, extractAllEntriesFromZip } from '../core/illust';
import { sanitizeDownloadStem } from '../core/downloadName';
import { saveFiles, saveSingleBlob } from '../st/saveFile';
import { ctx, loaded, toast } from '../st/st';

const limit = 128 * 1024 * 1024;
const maxCount = 1000;
export async function expandArchives(files: File[]): Promise<File[]> {
  const result: File[] = [];
  let remaining = limit;
  for (const file of files) {
    if (!/\.(zip|rar)$/i.test(file.name)) { result.push(file); continue; }
    if (file.size > limit + 1024 * 1024) throw Error('压缩包过大，请拆分后导入。');
    const data = await file.arrayBuffer();
    const entries = /\.rar$/i.test(file.name)
      ? await (await import('./rar')).unpack(data, remaining, maxCount)
      : await extractAllEntriesFromZip(new Uint8Array(data), { remaining, maxCount:maxCount+1 });
    const groups = readGroupIndex(entries);
    const before = result.length;
    for (const { path, bytes } of entries) {
      remaining -= bytes.length;
      if(path===groupIndex)continue;
      const name = path.split(/[\\/]/).pop()!;
      if (/(?:^|[\\/])__MACOSX[\\/]/.test(path) || name.startsWith('.') || !/\.(json|settings|lorebook|png|webp|charx|byaf|ya?ml)$/i.test(name)) continue;
      const expanded=new File([bytes as BlobPart], name, { lastModified:file.lastModified, type:/\.png$/i.test(name) ? 'image/png' : /\.webp$/i.test(name) ? 'image/webp' : /\.json$/i.test(name) ? 'application/json' : '' });
      attachGroups(expanded,groups.get(path));
      result.push(expanded);
    }
    if (before === result.length) throw Error('压缩包中没有可导入的文件。');
    if (result.length > maxCount) throw Error('一次最多导入 1000 项。');
  }
  return result;
}

type Item = { name:string; groups?:string[]; read:(format:ExportFormat)=>unknown };
export async function exportBatch(label:string, items:Item[], format?:ExportFormat) {
  try {
    if (!items.length || items.length > maxCount) throw Error();
    const choice = format ?? await chooseExport(label,items.length);
    if(!choice)return;
    const entries:ArchiveEntry[] = [];
    const used = new Set<string>();
    let total = 0;
    for (const item of items) {
      const raw = await item.read(choice);
      if (!raw || typeof raw !== 'object') throw Error();
      const binary = raw instanceof File;
      const data = binary ? new Uint8Array(await raw.arrayBuffer()) : new TextEncoder().encode(JSON.stringify(raw, null, 2));
      total += data.length;
      if (!data.length || total > limit) throw Error();
      const stem = sanitizeDownloadStem(binary ? raw.name : item.name + '.json', label);
      const ext = binary && /\.png$/i.test(raw.name) ? '.png' : '.json';
      let path = stem + ext;
      for (let i=2; used.has(path.normalize().toLowerCase()); i++) path = stem + '-' + i + ext;
      used.add(path.normalize().toLowerCase());
      entries.push({path, data, groups:item.groups});
    }
    if(choice==='json'){
      await saveFiles(entries.map(e=>new File([e.data as BlobPart],e.path,{type:'application/json'})));
      return;
    }
    const indexed=withGroupIndex(entries);
    if(indexed.reduce((n,e)=>n+e.data.length,0)>limit)throw Error();
    await saveSingleBlob(new Blob([buildZipArchive(indexed) as BlobPart], {type:'application/zip'}), label+'-'+entries.length+'.zip','zip');
  } catch {
    toast('error', '导出失败，请检查所选内容是否仍在，或分批导出（最多 1000 项、128 MB）。');
  }
}

export function exportLibrary(kind:'preset'|'world', names:string[], group?:(name:string)=>string, format?:ExportFormat) {
  return exportBatch(kind === 'preset' ? '预设' : '世界书', names.map(name => ({
    name, groups:group?.(name) ? [group(name)] : [], read: async () => {
      if (kind === 'world') return loaded.worldInfo?.loadWorldInfo?.(name);
      const saved = await ctx().getPresetManager?.()?.getCompletionPresetByName?.(name);
      if (!saved) return null;
      // Never put proxy credentials or custom authorization headers in a shared archive.
      const {proxy_password, custom_include_headers, ...portable} = saved;
      return portable;
    },
  })),format);
}
