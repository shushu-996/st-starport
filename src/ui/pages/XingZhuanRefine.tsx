import { useEffect, useRef, useState } from 'preact/hooks';
import type { XingZhuanWorldEntry as Entry } from '../../core/xingzhuan/cardModel';
import { applyRewrites, parseRewrites, rewriteMessages, type Rewrite } from '../../core/xingzhuan/refine';
import { getFieldRevisions, type FieldHistoryMap } from '../../core/xingzhuan/history';
import { confirmText } from '../../st/st';
import { dispatchWriterSubApiChat, rollbackActiveField, saveWorldbookRevision, xzActiveDraft, xzActiveHistory } from '../../tools/xingzhuan/engine';

export function WorldbookRefine({ entries, visible, history }: {
  entries: Entry[]; visible: Entry[]; history: FieldHistoryMap;
}) {
  const [ids, select] = useState<string[]>([]);
  const [instruction, edit] = useState('');
  const [keys, changeKeys] = useState(false);
  const [proposals, show] = useState<Rewrite[]>([]);
  const [accepted, accept] = useState<string[]>([]);
  const [busy, setBusy] = useState(false);
  const [notice, report] = useState('');
  const request = useRef<AbortController | null>(null);
  useEffect(() => () => request.current?.abort(), []);
  const selected = entries.filter(e => ids.includes(e.id));
  const revisions = getFieldRevisions(history, 'wb_entries');
  const toggle = (list: string[], id: string) => list.includes(id) ? list.filter(k => k !== id) : [...list,id];

  async function generate() {
    const ctrl = new AbortController();
    request.current = ctrl;
    setBusy(true);
    report('');
    try {
      const raw = await dispatchWriterSubApiChat(rewriteMessages(selected,instruction,keys),ctrl.signal,0.45,undefined,{taskKind:'json'});
      if (ctrl.signal.aborted) return;
      const changes = parseRewrites(raw,selected,keys).filter(p =>
        p.content !== p.before.content || JSON.stringify(p.keys) !== JSON.stringify(p.before.keys));
      show(changes);
      accept([]);
      if (!changes.length) report('没有需要应用的改动。');
    } catch (err) {
      report(ctrl.signal.aborted ? '已停止，草稿未改动。' : String(err));
    } finally {
      setBusy(false);
    }
  }

  function apply() {
    try {
      const next = applyRewrites(entries, proposals.filter(p => accepted.includes(p.before.id)));
      saveWorldbookRevision(next, '批量精修前 · ' + accepted.length + ' 条');
      report('已更新 ' + accepted.length + ' 条，未勾选的提案已丢弃。');
      show([]);
    } catch (err) {
      report(String(err));
    }
  }

  return <details data-stn-part="card" class="stm-xz-card">
    <summary>批量精修与世界书历史 · 已选 {selected.length} 条</summary>
    {!proposals.length && <fieldset disabled={busy} style={{border:0,padding:0,minWidth:0}}>
      <div class="stm-xz-chips">
        <button type="button" data-stn-action="secondary" class="stm-xz-btn" onClick={() => select(visible.map(e => e.id))}>只选筛选结果</button>
        <button type="button" data-stn-action="secondary" class="stm-xz-btn" onClick={() => select([])}>清空</button>
      </div>
      <div style={{maxHeight:'15rem', overflowY:'auto'}}>
        {visible.map(e => <label key={e.id} style={{display:'block',padding:'6px',overflowWrap:'anywhere'}}>
          <input data-stn-part="check" type="checkbox" checked={ids.includes(e.id)} onChange={() => select(toggle(ids,e.id))}/> #{e.uid} {e.comment || e.content.slice(0,40)}
        </label>)}
      </div>
      <textarea data-stn-part="field" class="stm-xz-textarea" value={instruction} onInput={e=>edit(e.currentTarget.value)}
        placeholder="例如，统一三人的时间线，保留各自对失踪案的误解。"/>
      <label><input data-stn-part="check" type="checkbox" checked={keys} onChange={()=>changeKeys(!keys)}/> 允许修改主关键词</label>
      <p class="stm-xz-hint">仅将要求和已选条目发给副 API。切换模块会放弃未采纳的预览。</p>
      <button type="button" data-stn-action="primary" class="stm-xz-btn primary" disabled={!instruction.trim() || !selected.length}
        onClick={generate}>预览 {selected.length} 条改写</button>
    </fieldset>}
    {busy && <button data-stn-intent="stop" data-stn-action="danger" class="stm-xz-btn" type="button" onClick={()=>request.current?.abort()}>停止生成</button>}
    {proposals.map(({before,content,keys}) => <div data-stn-frame="card" class="stm-xz-item-card" key={before.id} style={{whiteSpace:'pre-wrap',overflowWrap:'anywhere'}}>
      <label><input data-stn-part="check" type="checkbox" checked={accepted.includes(before.id)} onChange={()=>accept(toggle(accepted,before.id))}/> #{before.uid} {before.comment}</label>
      <p>原文 · {before.keys.join('、')}{'\n'}{before.content}</p>
      <p>改写 · {keys.join('、')}{'\n'}{content}</p>
    </div>)}
    {proposals.length>0 && <div class="stm-xz-chips">
      <button type="button" data-stn-action="secondary" class="stm-xz-btn" onClick={()=>accept(proposals.map(p=>p.before.id))}>全选</button>
      <button type="button" data-stn-action="primary" class="stm-xz-btn primary" disabled={!accepted.length} onClick={apply}>仅采纳勾选的 {accepted.length} 条</button>
      <button type="button" data-stn-action="secondary" class="stm-xz-btn" onClick={()=>show([])}>放弃预览</button>
    </div>}
    {notice && <p role="status">{notice}</p>}
    {!!revisions.length && <details>
      <summary>世界书历史 · {revisions.length} 版</summary>
      {revisions.map(r => <button key={r.id} type="button" disabled={busy} data-stn-action="secondary" class="stm-xz-btn" onClick={async e => {
        const button = e.currentTarget;
        if (!await confirmText('恢复这一版的全部世界书条目？', '当前版本也会保留在历史中。', '恢复')) return;
        if (!button.isConnected || xzActiveDraft.peek()?.worldbook.entries !== entries || xzActiveHistory.peek() !== history) return;
        const restored = rollbackActiveField('wb_entries',JSON.stringify(entries),(value,draft)=>({
          ...draft,worldbook:{...draft.worldbook,entries:JSON.parse(value)},
        }),r.id);
        if (restored) { show([]); select([]); report('已恢复世界书条目。'); }
      }}>{new Date(r.timestamp).toLocaleString()} · {r.summary || '回退前'}</button>)}
    </details>}
  </details>;
}
