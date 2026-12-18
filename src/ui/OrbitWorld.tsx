import { useState } from 'preact/hooks';
import type { Orbit, OrbitWorldPlan } from '../core/orbitTypes';
import { validWorldPlan, worldClocks } from '../core/orbitWorld';
import { confirmText } from '../st/st';
import { deleteOrbitEvent, orbitBusy, orbitKey, readOrbit, resolveEffectiveOrbitConfig, runWorldClock } from '../tools/orbit';

export function OrbitWorld({ scene }: { scene: Orbit }) {
  const [open, setOpen] = useState(false);
  const [region, setRegion] = useState('');
  const [faction, setFaction] = useState('');
  const [text, setText] = useState('');
  const [unit, setUnit] = useState<OrbitWorldPlan['unit']>('reply');
  const [interval, setIntervalSize] = useState(2);
  const [destination, setDestination] = useState('');
  const [delay, setDelay] = useState(2);
  const plan = {
    region: region.trim(), faction: faction.trim(), stages: text.split('\n').map(s => s.trim()).filter(Boolean),
    unit, interval, destination: destination.trim(), delay,
  };
  const clocks = worldClocks(scene);
  const cfg = resolveEffectiveOrbitConfig(scene);
  const dated = /^\d{4}[-年/]\d{1,2}[-月/]\d{1,2}/.test(scene.time);
  const busy = orbitBusy.value;
  return <>
    <div class="orb-sec-head"><b>世界时钟</b>
      <small>{!cfg.enabled || !cfg.interval ? '自动推进已暂停' : scene.time || '按正文回复推进'}</small>
    </div>
    <section data-stn-part="card" class="orb-group" aria-label="世界时钟">
      {clocks.slice().reverse().map(({ root, plan: p, local, news }) => {
        const label = p.unit === 'day' ? '剧情天' : '次正文回复';
        const history = scene.facts!.filter(f => f.world?.root === root.id);
        return <details key={root.id} class="orb-row orb-grant-row">
          <summary class="orb-summary">
            <b>{p.region} · {p.faction || '地区事件'}</b>　{local}/{p.stages.length}
            <div>{p.stages[local - 1]}</div>
            <small>{local === p.stages.length ? '已结算' : '每 ' + p.interval + ' ' + label + ' 推进一步'}
              {p.destination && ' · ' + p.destination + ' 已收到 ' + news + '/' + local + ' 条消息'}
            </small>
          </summary>
          <div data-stn-part="subsection" class="orb-drawer">
            <b>编年史</b>
            {history.map(f => <div key={f.id} class="orb-summary">#{f.floor} {f.storyTime} · {f.where} · {f.summary}</div>)}
            {p.destination && <small>消息延迟 {p.delay} {label} 传至{p.destination}</small>}
            {p.unit === 'day' && !dated && <small>等待剧情日期，请到设置填写年月日。</small>}
            <button data-stn-intent="delete" class="orb-link-btn" type="button" disabled={busy} onClick={async e => {
              const button = e.currentTarget;
              const chat = orbitKey();
              if (!await confirmText('删除整条事件？', '对应的知情记录会一起删除，已发生的人物行动会保留。', '删除')) return;
              if (!button.isConnected || chat !== orbitKey() || orbitBusy.peek()) return;
              const current = readOrbit().facts?.find(f => f.id === root.id);
              if (current && current.stamp === root.stamp && current.world?.root === root.world?.root) deleteOrbitEvent(root.id);
            }}>删除整条事件</button>
          </div>
        </details>;
      })}
      <button type="button" data-stn-part="fold-trigger" class="orb-row orb-disclosure-btn" aria-expanded={open} onClick={() => setOpen(!open)}>
        <span>{open ? '收起' : '添加势力行动或地区事件'}</span><span>{open ? '−' : '＋'}</span>
      </button>
      {open && <div data-stn-part="subsection" class="orb-drawer">
        <div class="orb-field-grid">
          <label class="orb-field">地区<input data-stn-part="field" class="text_pole" placeholder="如 临安" value={region} onInput={e => setRegion(e.currentTarget.value)} /></label>
          <label class="orb-field">势力（选填）<input data-stn-part="field" class="text_pole" placeholder="如 漕帮" value={faction} onInput={e => setFaction(e.currentTarget.value)} /></label>
        </div>
        <label class="orb-field">公开变化 · 每行一个阶段
          <textarea data-stn-part="writing" class="text_pole" rows={3} placeholder={'码头停航\n商铺缺货，米价上涨\n陆路商队抵达，米价回落'} value={text} onInput={e => setText(e.currentTarget.value)} />
        </label>
        <small>第一行立即生效。当地人物能获知当前变化，未来阶段不会提前告诉角色。地区按地点首段匹配，如「临安·码头」。</small>
        <div data-stn-part="segments" class="orb-seg is-wrap">
          <button type="button" aria-pressed={unit === 'reply'} onClick={() => setUnit('reply')}>正文回复</button>
          <button type="button" aria-pressed={unit === 'day'} onClick={() => setUnit('day')}>剧情天数</button>
        </div>
        {unit === 'day' && !dated && <small>请先在设置中填写剧情时间，如 2026-12-16。</small>}
        <label class="orb-field">阶段间隔<input data-stn-part="field" class="text_pole" type="number" min="1" value={interval} onInput={e => setIntervalSize(Number(e.currentTarget.value))} /></label>
        <div class="orb-field-grid">
          <label class="orb-field">传往地区（选填）<input data-stn-part="field" class="text_pole" value={destination} placeholder="如 建康" onInput={e => setDestination(e.currentTarget.value)} /></label>
          {plan.destination && <label class="orb-field">消息延迟（同上单位）<input data-stn-part="field" class="text_pole" type="number" min="1" value={delay} onInput={e => setDelay(Number(e.currentTarget.value))} /></label>}
        </div>
        <div class="orb-inline-end"><button type="button" class="stn-btn stn-btn-small stn-btn-primary"
          disabled={busy || !validWorldPlan(plan) || (unit === 'day' && !dated)}
          onClick={() => { runWorldClock(plan); setText(''); setOpen(false); }}>记录并启动</button></div>
      </div>}
    </section>
  </>;
}
