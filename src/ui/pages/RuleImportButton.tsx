import { groupsOf } from '../../core/archiveGroups';
import { expandArchives } from '../../tools/batchArchive';
import { useRef, useState } from 'preact/hooks';
import { readRuleFiles } from '../../core/ruleImport';
import { escHtml, toast, type Any } from '../../st/st';
import { RspModal } from './rspShared';

export interface ImportTarget {
  key: string;
  label: string;
  save: (rows: Any[]) => Promise<boolean>;
}

export function RuleImportButton({ kind, targets, disabled }: {
  kind: '正则' | '脚本'; targets: ImportTarget[]; disabled?: boolean;
}) {
  const input = useRef<HTMLInputElement>(null);
  const [rows, setRows] = useState<Any[]>([]);
  const [key, setKey] = useState('');
  const [busy, setBusy] = useState(false);
  const target = targets.find(t => t.key === key);
  const count = rows.reduce((n, x) => n + (kind === '脚本' && x.type === 'folder' ? x.scripts.length : 1), 0);

  const read = async (files: File[]) => {
    if (!files.length) return;
    setBusy(true);
    try {
      setKey(targets[0].key);
      setRows(await readRuleFiles(await expandArchives(files), kind));
    } catch (err) {
      toast('warning', escHtml((err as Error).message));
    } finally { setBusy(false); }
  };
  const save = async () => {
    if (!target || busy || disabled) return;
    setBusy(true);
    try {
      if (!await target.save(rows)) return;
      toast('success', '已导入 ' + count + ' 条' + kind + '，默认关闭');
      setRows([]);
    } catch {
      toast('warning', '导入失败，请检查目标是否仍可编辑。');
    } finally { setBusy(false); }
  };

  return <>
    <input hidden style={{ display: 'none' }} type="file" accept=".zip,.rar,.json,application/json" multiple ref={input}
      onChange={e => {
        const files = Array.from(e.currentTarget.files ?? []);
        e.currentTarget.value = '';
        void read(files);
      }} />
    <button data-stn-intent="import" type="button" class="stm-rsp-btn soft" disabled={disabled || busy || !targets.length}
      title={'导入' + kind + ' JSON、ZIP 或 RAR，可多选'} onClick={() => input.current?.click()}>导入</button>
    {rows.length > 0 && <RspModal title={'导入' + kind} busy={busy} onClose={() => setRows([])}
      footer={<div class="stm-rsp-import-actions">
        <button type="button" class="stm-rsp-btn soft" disabled={busy} onClick={() => setRows([])}>取消</button>
        <button data-stn-intent="import" type="button" class="stm-rsp-btn primary" disabled={!target || busy || disabled}
          onClick={() => void save()}>{busy ? '正在保存…' : '导入 ' + count + ' 条'}</button>
      </div>}>
      <div class="stm-rsp-import-list">
        {targets.length === 1 && target
          ? <div class="stm-rsp-import-destination">导入到 <strong>{target.label}</strong></div>
          : <div class="stm-rsp-import-options" role="group" aria-label="导入到">
              <strong>导入到</strong>
              {targets.map(t => <button type="button" key={t.key} data-stn-action="choice"
                class={'stm-rsp-btn ' + (key === t.key ? 'accent-soft' : 'soft')}
                aria-pressed={key === t.key} disabled={busy} onClick={() => setKey(t.key)}>
                {key === t.key && <span aria-hidden="true">✓ </span>}{t.label}
              </button>)}
            </div>}
        {!target && <small>目标已切换，请重新选择。</small>}
        <p class="stm-rsp-modal-tip">追加到列表末尾，保留原有内容。新{kind}默认关闭，确认来源可信后再开启。</p>
        {rows.map((row, i) => <span key={i}>{String(kind === '正则' ? row.scriptName : row.name || '未命名脚本')}
          {kind === '正则' && target?.key.startsWith('global') && groupsOf(row).length>0 && ' · 分组 '+groupsOf(row)[0]}
          {kind === '脚本' && row.type === 'folder' && ' · 文件夹内 ' + row.scripts.length + ' 个脚本'}</span>)}
      </div>
    </RspModal>}
  </>;
}
