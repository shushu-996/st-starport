import { useState } from 'preact/hooks';
import { describeExcludedRange, formatExcludedFloors, parseExcludedFloors, type describeExclusions } from '../../core/starMemExclusions';
import { MemoryIcon } from './MemoryLesson';

type Exclusions = ReturnType<typeof describeExclusions>;

export function ExclusionNotice({count, open}: {count:number; open:()=>void}) {
  if (!count) return null;
  return <button type="button" class="mem-exclusion-notice" onClick={open}>
    <svg viewBox="0 0 20 20" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true">
      <circle cx="10" cy="10" r="8"/><path stroke-linecap="round" d="M10 9v5M10 6v.2"/>
    </svg>
    <span>有 {count} 楼未参与记忆</span>
    <b>查看设置<MemoryIcon name="right"/></b>
  </button>;
}

function localTime(iso:string) {
  const date = new Date(iso);
  const pad = (v:number) => String(v).padStart(2,'0');
  return date.getFullYear() + '/' + pad(date.getMonth()+1) + '/' + pad(date.getDate()) +
    ' ' + pad(date.getHours()) + ':' + pad(date.getMinutes());
}

export function ExclusionEditor({current,maxFloor,classic,busy,save}:{
  current:Exclusions; maxFloor:number; classic:boolean; busy:boolean; save:(floors:number[])=>void;
}) {
  const [draft, setDraft] = useState(() => formatExcludedFloors(current.floors));
  const parsed = parseExcludedFloors(draft, maxFloor);
  const unchanged = parsed?.length === current.floors.length && parsed.every((f,i)=>f === current.floors[i]);
  return <>
    <div class="mem-exclusion-intro">
      <b>{current.floors.length ? '已排除 ' + current.floors.length + ' 楼' : '未排除'}</b>
      <p>排除番外或小剧场后，星忆会跳过这些楼的总结和原文召回，聊天原文不变。</p>
      <small>{classic ? '恢复后会自动同步已有摘要。' : '已入档的内容不会自动改写，需要时可重修对应楼段。'}普通隐藏不等于排除。</small>
    </div>
    <label class="mem-exclusion-field">
      <b>排除的楼层</b>
      <textarea class="text_pole" rows={3} placeholder="例如 5, 8-12" value={draft}
        aria-invalid={!parsed} onInput={e=>setDraft(e.currentTarget.value)}/>
      <small aria-live="polite" class={!parsed?'mem-warning':''}>{!parsed
        ? '请填写 0 至 '+maxFloor+' 之间的楼号或范围，例如 5, 8-12。'
        : busy ? '记录结束后可修改。' : unchanged ? '多个楼号用逗号分隔，连续楼层可写成 8-12。'
        : parsed.length ? '保存后将排除 '+parsed.length+' 楼。' : '保存后将恢复全部楼层。'}</small>
    </label>
    {!!current.groups.length && <details class="mem-disclosure mem-exclusion-history">
      <summary>排除来源与时间</summary>
      {current.groups.map(group=><div class="mem-entry" key={group.source+group.at}>
        <div class="mem-heading"><b>{group.source} · {group.floors.length} 楼</b>
          {group.at && <time dateTime={group.at}>{localTime(group.at)}</time>}
        </div>
        <p>{describeExcludedRange(group.floors)}</p>
        {!group.at && <small>原标记没有记录来源和时间。</small>}
      </div>)}
    </details>}
    <div data-stn-part="action-dock" class="mem-commit mem-exclusion-actions">
      {!!current.floors.length && <button type="button" disabled={busy} onClick={()=>save([])}>恢复全部楼层</button>}
      <button data-stn-intent="save" type="button" data-stn-action="primary" class="mem-primary" disabled={!parsed || unchanged || busy} onClick={()=>parsed && save(parsed)}>保存设置</button>
    </div>
  </>;
}
