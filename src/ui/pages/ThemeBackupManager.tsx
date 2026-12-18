import { fileKey } from '../../tools/trtThemeBatch';
import { useEffect, useRef, useState } from 'preact/hooks';
import { saveSingleBlob } from '../../st/saveFile';
import { confirmText, toast } from '../../st/st';
import { loadThemes, stThemes } from '../../look/look';
import { listThemeBackups, parseThemeBackup, readThemeBackup, restoreThemeBackup, type ThemeBackup, type ThemeBackupRef } from '../../tools/themeBackup';
import './ThemeBackupManager.css';

function stamp(at: string) {
  const d = new Date(at);
  return Number.isNaN(+d) ? '本地备份' : d.toLocaleString('zh-CN', { year:'numeric', month:'2-digit', day:'2-digit', hour:'2-digit', minute:'2-digit', hour12:false });
}

function download(item: ThemeBackup['items'][number]) {
  const blob = new Blob([JSON.stringify(item.data, null, 2)], {type:'application/json'});
  void saveSingleBlob(blob, item.name + '.json', 'json').catch(() => toast('error', '下载失败，请重试。'));
}

export function ThemeBackupManager({ close }: { close: () => void }) {
  const picker = useRef<HTMLInputElement>(null);
  const mounted = useRef(true);
  const lock = useRef(false);
  const [history, setHistory] = useState<ThemeBackupRef[]>([]);
  const [batch, setBatch] = useState<ThemeBackup | null>(null);
  const [busy, setBusy] = useState('正在读取备份…');
  const [notice, setNotice] = useState('');
  const [picked, select] = useState(new Set<string>());
  const [status, setStatus] = useState(new Map<string,string>());
  const [done, setDone] = useState(new Set<string>());
  const available = new Set(stThemes.value.map(t => fileKey(t.name)));
  const eligible = (batch?.items ?? []).filter(t => !done.has(t.name) && !available.has(fileKey(t.name)));
  const chosen = eligible.filter(t => picked.has(t.name)).map(t => t.name);
  const all = eligible.length > 0 && eligible.length === chosen.length;
  useEffect(() => {
    mounted.current = true;
    listThemeBackups().then(setHistory, () => setNotice('暂时读不到备份记录，可以选择本地备份文件。')).finally(() => setBusy(''));
    return () => { mounted.current = false; };
  }, []);

  async function open(source: File | ThemeBackupRef) {
    if (lock.current || busy) return;
    lock.current = true;
    setBusy('正在读取备份…');
    setNotice('');
    try {
      const raw = source instanceof File ? JSON.parse(await source.text()) : null;
      if (raw && typeof raw.name === 'string' && !raw.stnDeleted) {
        setNotice('这是单套主题，请从「第三方主题 → 导入」添加。');
        return;
      }
      const parsed = source instanceof File ? parseThemeBackup(raw) : await readThemeBackup(source.file);
      await loadThemes(true);
      setBatch(parsed);
      select(new Set());
      setStatus(new Map());
      setDone(new Set());
    } catch (error) {
      setNotice(source instanceof File ? '无法读取这个文件，请选择主题备份 JSON。' :
        (error instanceof Error && error.message ? error.message : '读取失败，请检查备份文件是否还在。'));
    } finally { setBusy(''); lock.current = false; }
  }

  async function restore() {
    if (!batch || lock.current || !chosen.length) return;
    lock.current = true;
    setBusy('等待确认…');
    try {
      if (!await confirmText('恢复所选主题', '恢复这 ' + chosen.length + ' 套主题？同名会跳过，当前主题不会改变。', '恢复') || !mounted.current) return;
      setBusy('正在恢复…');
      const r = await restoreThemeBackup(batch, chosen);
      setDone(new Set([...done, ...r.restored]));
      setStatus(new Map([...r.skipped, ...r.failed]));
      setNotice('已恢复 ' + r.restored.length + ' 套' + (r.skipped.size ? '，跳过 ' + r.skipped.size + ' 套' : '') + (r.failed.size ? '，失败 ' + r.failed.size + ' 套' : '') + (r.restored.length ? '。请刷新页面同步主题列表。' : ''));
      select(new Set(r.failed.keys()));
      await loadThemes(true);
    } catch (error) {
      setNotice(error instanceof Error ? error.message : '恢复未完成，请稍后重试。');
      await loadThemes(true);
    } finally { setBusy(''); lock.current = false; }
  }
  return <section data-stn-part="card" class="stm-flat-card stm-theme-backups">
    <div class="stmb-head">
      <button type="button" aria-label={batch ? '返回备份管理' : '返回第三方主题'} disabled={!!busy && !!batch} onClick={() => { if (batch) { setBatch(null); setNotice(''); } else close(); }}><svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M15 5l-7 7 7 7" /></svg></button>
      <strong>{batch ? stamp(batch.at) : '备份管理'}</strong>
      {batch ? <button type="button" disabled={!!busy || !eligible.length} onClick={() => select(new Set(all ? [] : eligible.map(t => t.name)))}>{all ? '取消全选' : '全选'}</button> :
        <button type="button" disabled={!!busy} onClick={() => picker.current?.click()}>选择备份文件</button>}
      <input ref={picker} type="file" accept=".json,application/json" hidden style={{display:'none'}} onChange={e => { const file = e.currentTarget.files?.[0]; e.currentTarget.value = ''; if (file) void open(file); }} />
    </div>
    {batch && <small>共 {batch.items.length} 套 · 同名自动跳过，不切换当前主题。</small>}
    {!!batch?.invalid?.length && <small>无法恢复：{batch.invalid.join('、')}</small>}
    {(busy || notice) && <small role="status">{busy || notice}</small>}
    {!batch && !history.length && !busy && !notice && <small>还没有备份记录。以前下载的备份可以从本地选择。</small>}
    <div class="stmb-list" key={batch ? 'batch' : 'history'}>
      {!batch ? history.map(ref => <button type="button" class="stmb-row" key={ref.file} disabled={!!busy} onClick={() => void open(ref)}>
        <svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M3 4h18v5H3zM5 9v11h14V9M10 13h4" /></svg><strong>{stamp(ref.at)}</strong><span>{ref.count} 套</span><svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M9 5l7 7-7 7" /></svg>
      </button>) : batch.items.map(t => {
        const disabled = done.has(t.name) || available.has(fileKey(t.name));
        const reason = done.has(t.name) ? '已恢复' : status.get(t.name) ?? (disabled ? '已有同名主题，已跳过' : '');
        return <div key={t.name} class="stmb-row">
          <label>
            <input data-stn-part="check" type="checkbox" aria-label={t.name} disabled={disabled || !!busy} checked={!disabled && picked.has(t.name)} onChange={e => {
              const next = new Set(picked);
              if (e.currentTarget.checked) next.add(t.name); else next.delete(t.name);
              select(next);
            }}/>
            <strong>{t.name}{reason && <small>{reason}</small>}</strong>
            <span class="stn-swatches" aria-hidden="true">{['blur_tint_color','main_text_color','italics_text_color'].map(k => {
              const c = t.data[k];
              return typeof c === 'string' && CSS.supports('color', c) ? <i key={k} style={{backgroundColor:c}} /> : null;
            })}</span>
          </label>
          <button type="button" aria-label={'下载「'+t.name+'」'} onClick={() => download(t)}><svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3v12m-5-5 5 5 5-5M4 16v5h16v-5" /></svg></button>
        </div>;
      })}
    </div>
    {batch && <div class="stmb-actions"><span>已选 {chosen.length} / {eligible.length} 套</span><button type="button" class="stn-btn" disabled={!!busy || !chosen.length} onClick={() => void restore()}>恢复所选</button></div>}
  </section>;
}
