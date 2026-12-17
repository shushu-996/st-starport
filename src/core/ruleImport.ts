import { groupsOf, attachGroups } from './archiveGroups';
import { isThScript } from './importKind';

type Row = Record<string, any>;

function validScript(row: Row): boolean {
  return isThScript(row) && row.type !== 'folder' && typeof row.content === 'string';
}

/** Validate the whole selection before touching the destination. Keep folders intact. */
export async function readRuleFiles(files: File[], kind: '正则' | '脚本'): Promise<Row[]> {
  const rows: Row[] = [];
  for (const file of files) {
    let data;
    try {
      data = JSON.parse((await file.text()).replace(/^\uFEFF/, ''));
    } catch {
      throw new Error(file.name + ' 不是有效的 JSON 文件');
    }
    const list = Array.isArray(data) ? data : [data];
    const valid = list.length && list.every((row: Row) => {
      if (kind === '正则') return typeof row?.findRegex === 'string' && row.findRegex.trim()
        && typeof row.scriptName === 'string' && row.scriptName.trim()
        && (row.replaceString == null || typeof row.replaceString === 'string')
        && (row.placement == null || Array.isArray(row.placement));
      return row?.type === 'folder'
        ? Array.isArray(row.scripts) && row.scripts.length && row.scripts.every(validScript)
        : validScript(row);
    });
    if (!valid) throw new Error(file.name + ' 含有无法识别的' + kind + '，本次未导入');
    if(kind==='正则')for(const row of list)attachGroups(row,groupsOf(file));
    rows.push(...list);
  }
  return rows;
}
