import { useState } from 'preact/hooks';
import type { StarMemConfig, StarMemPresetInspection, StarMemSeamPlacement } from '../../core/starmem';
import { placementKeys, placementNames, type ModuleSlot, type PlacementKey } from '../../core/starmemPlacement';
import { updateStarMemConfig } from '../../tools/starmem/engine';
import { MemoryIcon } from './MemoryLesson';
import { StarMemNumInput } from './StarMemNumInput';

const notes: Record<PlacementKey, string> = {
  stage: '上次总结时的时间、地点、在场人物和进展。',
  milestones: '见面、日程和重要日期。关掉舞台也可以保留。',
  knowing: '保留每个人知道的事，避免角色读到不知情的内容。',
  characterState: '身份、处境、关注事项和已回应的话题，也含离场人物的身份。',
  relationships: '公开立场、人物关系，以及离场人物对玩家的态度。',
  characterMemories: '主控的过往行动和其他角色的亲历记忆。',
  timeline: '早期章节和近期事件。另行找回的旧事放在「本轮相关往事」。',
  threads: '进行中的伏笔，以及最近已完成、已取消或已失败的事项和原因。',
  recall: '根据本轮对话补充的往事、原话和离场人物。关闭后跳过本轮检索。',
};

const choices = [
  ['inherit', '沿用原设置', '跟随「省流与注入设置」里的布局。'],
  ['before-chat', '聊天记录前', 'AI 先读这部分记忆，再读聊天。'],
  ['auto-seam', '跟随总结', ''],
  ['fixed-depth', '固定深度', '0 放在末尾，1 放在最后一条消息前。'],
] as const;

export function MemoryModuleSettings({cfg, placement, seam}: {
  cfg: StarMemConfig;
  placement: StarMemPresetInspection;
  seam: StarMemSeamPlacement;
}) {
  const [editing, setEditing] = useState<PlacementKey | null>(null);
  const layout = cfg.moduleLayout;
  const macroOnly = cfg.injectionMode === 'macro-only';
  const custom = layout.enabled && !macroOnly;
  const setSlot = (key: PlacementKey, patch: Partial<ModuleSlot>) =>
    updateStarMemConfig(p => {
      const current = p.moduleLayout.slots[key] ?? {position:'inherit', depth:1};
      return {...p, moduleLayout:{...p.moduleLayout, slots:{
        ...p.moduleLayout.slots, [key]:{...current, ...patch},
      }}};
    },{flush:true});

  return <>
    <label class="stm-mem-set-row">
      <span class="stm-mem-set-text"><b>自定义各模块位置</b>
        <small>{macroOnly ? '仅用预设宏时，位置由宏决定。切回自动注入后可调整。'
          : layout.enabled ? '关闭后恢复原布局，保留这里的选择。' : '默认沿用「省流与注入设置」中的布局。'}</small>
      </span>
      <span class="stn-switch"><input data-stn-part="switch" type="checkbox" role="switch" aria-label="自定义各模块位置"
        checked={layout.enabled} disabled={macroOnly} onChange={e=>{
          const enabled=e.currentTarget.checked;
          setEditing(null);
          updateStarMemConfig(p=>({...p,moduleLayout:{...p.moduleLayout,enabled}}),{flush:true});
        }}/><span data-stn-part="switch-track"/></span>
    </label>
    {custom && <>
      <div data-stn-part="segments" class="stm-mem-mseg" role="group" aria-label="位置方案">
        {['逐项设置','全部放在聊天前'].map((name,i)=><button type="button" key={name}
          aria-pressed={layout.allBeforeChat===(i===1)} onClick={()=>{
            setEditing(null);
            updateStarMemConfig(p=>({...p,moduleLayout:{...p.moduleLayout,allBeforeChat:i===1}}),{flush:true});
          }}>{name}</button>)}
      </div>
      {(placement.coversStatic || placement.coversState || placement.coversRecall) &&
        <small class="mem-warning">宏已放置的内容仍跟随预设或角色卡，其余内容使用这里的位置。</small>}
    </>}
    {cfg.summaryOnlyMode && <small class="mem-warning">仅剧情与伏笔模式已暂停部分内容。</small>}
    <div class="mem-module-list">
      {placementKeys.map(key=>{
        const name = placementNames[key];
        const paused = cfg.summaryOnlyMode && (key==='stage' || key==='milestones' || key==='characterState');
        const enabled = !paused && (key==='knowing' || cfg.moduleSend[key]);
        const locked = macroOnly || (key==='recall' ? placement.coversRecall
          : key==='timeline' ? placement.coversState && placement.coversStatic : placement.coversState);
        const slot = layout.slots[key] ?? {position:'inherit',depth:1};
        const label = slot.position==='fixed-depth' ? '深度 '+slot.depth : choices.find(c=>c[0]===slot.position)?.[1];
        const adjustable = custom && !layout.allBeforeChat && enabled && !locked;
        const partialTimeline = key==='timeline' && placement.coversState !== placement.coversStatic;
        return <div key={key} class="mem-module-item">
          <div class="stm-mem-set-row">
            <span class="stm-mem-set-text"><span>{name}</span>
              {!custom && <small>{paused ? '仅剧情与伏笔模式下暂停发送' : notes[key]}</small>}
              {custom && partialTimeline && <small>{placement.coversState?'近期事件':'长期纪要'}由宏放置</small>}
            </span>
            {custom && (adjustable ? <button type="button" class="mem-position-btn" data-stn-action="choice"
              aria-label={name+'的位置 · '+label} aria-expanded={editing===key}
              onClick={()=>setEditing(editing===key?null:key)}>{label}<MemoryIcon name="right"/></button>
              : <small>{!enabled ? paused?'已暂停':'不发送' : locked?'按宏位置':'聊天记录前'}</small>)}
            {key==='knowing' ? <small>常开</small> :
              <label class="stn-switch"><input data-stn-part="switch" type="checkbox" role="switch" aria-label={name}
                disabled={paused} checked={enabled} onChange={e=>{
                  const send=e.currentTarget.checked;
                  if (editing===key) setEditing(null);
                  updateStarMemConfig(p=>({...p,moduleSend:{...p.moduleSend,[key]:send}}),{flush:true});
                }}/><span data-stn-part="switch-track"/></label>}
          </div>
          {adjustable && editing===key && <div data-stn-part="options" class="mem-position-list" role="group" aria-label={name+'的位置'}>
            {choices.map(([position,title,hint])=><button data-stn-part="option" key={position} type="button" aria-pressed={slot.position===position}
              onClick={()=>setSlot(key,{position})}>
              <span><b>{title}</b><small>{hint || seam.positionSummary}</small></span>
              {slot.position===position && <MemoryIcon name="yes"/>}
            </button>)}
            {slot.position==='fixed-depth' && <label class="mem-heading"><span>从末尾往前数几条</span>
              <StarMemNumInput min={0} max={9999} value={slot.depth}
                onCommit={depth=>setSlot(key,{depth}).moduleLayout.slots[key]?.depth}/>
            </label>}
            <div class="mem-heading"><small>{notes[key]}</small>
              <button data-stn-action="text" type="button" class="mem-help" onClick={()=>setEditing(null)}>完成</button>
            </div>
          </div>}
        </div>;
      })}
    </div>
  </>;
}
