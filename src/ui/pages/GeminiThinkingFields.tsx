import { signal } from '@preact/signals';
import { useState } from 'preact/hooks';
import { ctx, saveSettings, settings } from '../../st/st';
import { CheckRow, SegmentChoices, TextField } from '../common';
import { meetsTarget, thinkingDefaults, thinkingModes, type ThinkingOptions } from '../../core/geminiThinking';
import { readUsage } from '../../core/usage';

// 连接页和常规设置可能同时挂载，共用酒馆设置中的同一份值。
const revision = signal(0);

export function currentThinking() {
  void revision.value;
  return settings().geminiThinking ?? thinkingDefaults;
}

export function GeminiThinkingFields() {
  const thinking = currentThinking();
  const [compare, setCompare] = useState(false);
  const comparisons = new Map<string,{count:number;met:number;targets:number;tokens:number;reported:number;ms:number;timed:number}>();
  if (compare && thinking.mode !== 'off') {
    for (const message of ctx().chat) {
      const u = readUsage(message.extra), g = u?.gemini;
      if (!g || u.stopped || g.parameter==='未调整') continue;
      const key = [u.model, thinkingModes[g.mode], {normal:'标准',strong:'加强',check:'仅统计'}[g.protect]].filter(Boolean).join(' · ');
      const row = comparisons.get(key) ?? {count:0,met:0,targets:0,tokens:0,reported:0,ms:0,timed:0};
      row.count++;
      if (g.min || g.max) { row.targets++; if (meetsTarget(g)) row.met++; }
      if (u.reasoning!=null) { row.reported++; row.tokens+=u.reasoning; }
      if (g.firstTextMs!=null) { row.timed++; row.ms+=g.firstTextMs; }
      comparisons.set(key,row);
    }
  }
  const changeThinking = (patch: Partial<ThinkingOptions>) => {
    const next = {...thinking,...patch};
    settings().geminiThinking = next;
    revision.value++;
    saveSettings();
  };
  return <>
    <details class="stm-fold">
      <summary>
        <span class="stm-fold-lead"><i class="fa-solid fa-chevron-right stm-fold-chev" aria-hidden="true" /> 快速上手</span>
        <span class="stm-fold-meta">调低思考，保留篇幅</span>
      </summary>
      <div class="stm-fold-body">
        <p class="stn-sec-note"><b>先看模型。</b>只影响主聊天，支持 Gemini Neon、Carbon、Hydrogen 和 Helium。中转改过名时，在「额外模型别名」填完整模型名。已开 Puppy-ThinkLess 的话，请先关闭它。</p>
        <p class="stn-sec-note"><b>想早点看到正文？</b>先试「加强调低」，思考软目标填 1024 Token。这是给模型的建议，实际用量可能更高。自定义接口先选「通用」，中转不支持调档时改用「只用提示词」。</p>
        <p class="stn-sec-note"><b>担心回复变短？</b>篇幅保护选「加强」，目标字数填 0 跟随预设。正文标签先留空，若只想统计 &lt;story&gt; 里的文字就填 story。</p>
        <p class="stn-sec-note"><b>怎么判断效果？</b>换档后在同一聊天各试几轮，展开「本聊天方案对比」看平均首字时间和篇幅达标率。原版界面需在常规设置开启「原版界面也记录用量和提示词分析」。</p>
      </div>
    </details>
    <label class="stn-field">
      <span class="stn-field-label">调节方式</span>
      <select class="text_pole stn-select" value={thinking.mode} onChange={e=>changeThinking({mode:e.currentTarget.value as ThinkingOptions['mode']})}>
        {Object.entries(thinkingModes).map(([k,v])=><option key={k} value={k}>{v}</option>)}
      </select>
    </label>
    {thinking.mode!=='off' && <>
      <small class="stn-field-hint">{({
        params:'只请求低档位，不追加文字或请求用量。',
        low:'请求低档位，可同时提醒模型保留预设栏目。',
        soft:'请求低档位，并提示模型精简内部规划。',
        direct:'请求低档位，直接从预设的首个可见栏目开始。',
        prompt:'保留接口档位，仅提示模型精简内部规划。',
        preset:'保留接口档位，按下方设置检查或保护可见栏目。',
      })[thinking.mode]} 档位能否生效取决于宿主和中转。请勿与同类插件同时开启。</small>
      {!['prompt','preset'].includes(thinking.mode) && <div class="stn-field">
        <span class="stn-field-label">自定义接口参数</span>
        <SegmentChoices label="自定义接口参数" value={thinking.transport} options={[['standard','通用'],['google','Google']]} onSelect={transport=>changeThinking({transport})}/>
      </div>}
      {['soft','prompt'].includes(thinking.mode) && <label class="stn-field">
        <span class="stn-field-label">思考软目标（Token，0 不指定）</span>
        <input type="number" min="0" class="text_pole stn-input" value={thinking.budget} onChange={e=>changeThinking({budget:Math.max(0,Math.floor(Number(e.currentTarget.value)))})}/>
      </label>}
      {thinking.mode!=='params' && <div class="stn-field">
        <span class="stn-field-label">预设篇幅保护</span>
        <SegmentChoices label="预设篇幅保护" value={thinking.protect} options={[['check','仅统计'],['normal','标准'],['strong','加强']]} onSelect={protect=>changeThinking({protect})}/>
      </div>}
      <TextField label="正文标签" value={thinking.tag} placeholder="留空自动识别，如 story-record" onInput={tag=>changeThinking({tag})}/>
      <label class="stn-field">
        <span class="stn-field-label">目标字数（0 跟随预设）</span>
        <input class="text_pole stn-input" type="number" min="0" value={thinking.words} onChange={e=>changeThinking({words:Math.max(0,Math.floor(Number(e.currentTarget.value)))})}/>
      </label>
      <TextField label="额外模型别名" value={thinking.alias} placeholder="选填，完整匹配中转模型名" onInput={alias=>changeThinking({alias})}/>
      {thinking.mode!=='params' && <CheckRow label="请求流式用量" detail="仅自定义兼容接口，不支持时请关掉。" checked={thinking.usage} onChange={usage=>changeThinking({usage})}/>}
      <small class="stn-field-hint">用量记录开启时，可在「信息流 → 这一轮 → 回复」查看请求档位、正文首字时间和篇幅结果。</small>
      <details onToggle={e=>setCompare(e.currentTarget.open)}>
        <summary>本聊天方案对比</summary>
        {!comparisons.size && <p class="stn-sec-note">暂无已完成的调节记录。原版界面需要开启用量记录。</p>}
        {[...comparisons].map(([label,row])=><p class="stn-sec-note" key={label} style={{overflowWrap:'anywhere'}}>
          <b>{label} · {row.count} 轮</b><br/>
          篇幅达标 {row.targets ? row.met+'/'+row.targets : '—'} · 平均首字 {row.timed ? (row.ms/row.timed/1000).toFixed(1)+' 秒' : '—'} · 平均思考 {row.reported ? Math.round(row.tokens/row.reported)+' Token':'—'}
        </p>)}
      </details>
    </>}
  </>;
}
