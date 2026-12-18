import { useEffect, useRef, useState } from 'preact/hooks';
import { ctx, toast, type Any } from '../../st/st';
import { skippedWrites, type GuardLevel } from '../../tools/domGuard';
import { options, changeOptions, paused, resumeAnimations, wakeStatus } from '../../tools/perfControls';
import { hostSave, virtualChat } from '../../tools/hostPerf';
import { findMotion, previewCleanup } from '../../tools/perfAudit';
import { loadAllScopedRegexes, type RegexScope } from '../../tools/studio/regexHub';
import { CheckRow } from '../common';
import { openGlobal } from '../views';
import RegexWorker from '../../tools/perfRegex.worker?worker&inline';
import './performance.css';

const scopes = { global: '全局', preset: '预设', character: '角色' };
function RegexAudit() {
  const [areas, setAreas] = useState({ global: true, preset: true, character: true });
  const [rows, setRows] = useState<{ label: string; ms: number }[]>([]);
  const [status, setStatus] = useState('');
  const [running, setRunning] = useState(false);
  const task = useRef<Worker | null>(null);
  function stop() {
    task.current?.terminate();
    task.current = null;
    setRunning(false);
  }
  useEffect(() => {
    const c = ctx();
    function reset() { stop(); setRows([]); setStatus(''); }
    const event = c.eventTypes?.CHAT_CHANGED;
    const subscribe = event && c.eventSource.removeListener;
    if (subscribe) c.eventSource.on(event, reset);
    return () => {
      if (subscribe) c.eventSource.removeListener(event, reset);
      task.current?.terminate();
      task.current = null;
    };
  }, []);
  async function run() {
    setRows([]);
    setRunning(true);
    setStatus('正在读取规则');
    try {
      const worker = new RegexWorker();
      task.current = worker;
      worker.onerror = e => { stop(); setStatus(e.message || '测速线程无法启动，请检查浏览器限制。'); };
      const rules = (await loadAllScopedRegexes()).filter(r => areas[r.scope] && !r.raw.promptOnly && r.findRegex);
      if (task.current !== worker) return;
      const texts = ctx().chat.map((m: Any) => [m.mes, m.extra?.reasoning].filter(Boolean).join('\n'));
      if (!texts.length || !rules.length) { stop(); setStatus('没有可测试的楼层或规则'); return; }
      let i = 0;
      const results: typeof rows = [];
      worker.onmessage = ({ data }) => {
        if (task.current !== worker) return;
        if (data) {
          const r = rules[i++];
          const state = r.enabled ? '已开' : '已关';
          const result = data.error || data.hits + ' 楼命中 · ' + data.ms.toFixed(2) + ' ms';
          const note = data.error ? '' : r.enabled && !data.hits ? ' · 本档未匹配' :
            !r.enabled && data.hits ? ' · 可检查是否需要启用' : '';
          results.push({ label: scopes[r.scope] + ' · ' + r.name + ' · ' + state + ' · ' + result + note, ms: data.ms ?? 0 });
        }
        if (i === rules.length) {
          setRows(results.sort((a, b) => b.ms - a.ms));
          setStatus(texts.length + ' 楼 · ' + i + ' 条规则，按耗时排列');
          stop();
          return;
        }
        const r = rules[i];
        setStatus((i + 1) + ' / ' + rules.length + ' · ' + r.name);
        worker.postMessage({ pattern: r.findRegex, replace: r.replaceString });
      };
      worker.postMessage({ texts });
    } catch (err) { stop(); setStatus(String(err)); }
  }
  return <details data-stn-part="subsection">
    <summary>正则体检与测速</summary>
    <p>用本档正文和思考文本逐条试跑，包含已关闭的规则。未模拟宏、授权和执行顺序，命中数仅供参考。</p>
    <div class="perf-actions">{(Object.keys(scopes) as RegexScope[]).map(k =>
      <button type="button" class="stn-btn" disabled={running} aria-pressed={areas[k]} onClick={() => {
        setAreas({ ...areas, [k]: !areas[k] }); setRows([]); setStatus('');
      }}>{scopes[k]}</button>)}</div>
    <div class="perf-actions">
      <button type="button" class="stn-btn" data-stn-intent={running ? 'stop' : undefined} onClick={running ? () => { stop(); setStatus('已停止'); } : run}>{running ? '停止' : '开始体检'}</button>
      <button type="button" class="stn-btn" onClick={() => openGlobal('regex')}>管理正则</button>
    </div>
    <p role="status">{status}</p>
    {rows.map(row => <p>{row.label}</p>)}
  </details>;
}

function MotionPanel() {
  const [list, setList] = useState<ReturnType<typeof findMotion>>([]);
  const [stats, setStats] = useState('');
  function scan() {
    setList(findMotion());
    const count = (s: string) => document.querySelectorAll(s).length;
    setStats('页面节点 ' + count('*') + ' · 聊天楼层 ' + count('#chat > .mes') +
      ' · 嵌入页面 ' + count('iframe') + ' · 画布 ' + count('canvas'));
  }
  function pause(a: Animation | SVGSVGElement) {
    if ('pauseAnimations' in a) {
      if (!a.animationsPaused()) { a.pauseAnimations(); paused.add(a); }
      return;
    }
    if (a.playState === 'running') { a.pause(); paused.add(a); }
  }
  return <details data-stn-part="subsection">
    <summary>页面体检与动画管理</summary>
    <p>检查本页和同源嵌入页面的循环动画。暂停只在本次页面生效，不干预模型和画布脚本。</p>
    <div class="perf-actions">
      <button type="button" class="stn-btn" onClick={scan}>扫描页面</button>
      {!!list.length && <button type="button" class="stn-btn" onClick={() => { list.forEach(r => pause(r.animation)); scan(); }}>全部暂停</button>}
      <button type="button" class="stn-btn" onClick={() => { resumeAnimations(); scan(); }}>恢复暂停项</button>
    </div>
    {stats && <p>{stats} · 循环动画 {list.length}</p>}
    {list.map(({ target, name, animation }) => <div class="perf-actions">
      <span>{name}</span>
      <button type="button" class="stn-btn" onClick={() => {
        target.scrollIntoView({ block: 'nearest' });
        target.animate([{ outline: '3px solid currentColor' }, { outline: '3px solid transparent' }], 1600);
      }}>定位</button>
      <button type="button" class="stn-btn" onClick={() => {
        if (!paused.delete(animation)) pause(animation);
        else if ('unpauseAnimations' in animation) animation.unpauseAnimations();
        else animation.play();
        scan();
      }}>{paused.has(animation) ? '恢复' : '暂停'}</button>
    </div>)}
  </details>;
}

function SwipeCleanup() {
  const [preserve, setPreserve] = useState(true);
  const [plan, setPlan] = useState<ReturnType<typeof previewCleanup>>();
  const [busy, setBusy] = useState(false);
  return <details data-stn-part="subsection" onToggle={e => { if (!e.currentTarget.open) setPlan(undefined); }}>
    <summary>清理备用回复</summary>
    <p>只保留各楼当前选中的回复。确认时会下载本档消息 JSON 备份，删除后无法在酒馆内撤销。</p>
    <CheckRow label="保留最近一条角色消息的全部版本" checked={preserve}
      onChange={v => { setPreserve(v); setPlan(undefined); }} />
    {plan && <p role="status">涉及 {plan.floors} 楼，准备删除 {plan.count} 条备用回复。</p>}
    <div class="perf-actions">
      <button type="button" class="stn-btn" disabled={busy} onClick={() => {
        try { setPlan(previewCleanup(preserve)); } catch (err) { toast('error', String(err)); }
      }}>预览范围</button>
      {!!plan?.count && <button data-stn-intent="delete" type="button" class="stn-btn perf-danger" disabled={busy} onClick={async () => {
        setBusy(true);
        try { await plan.commit(); toast('success', '已保存清理后的聊天'); }
        catch (err) { toast('error', String(err)); }
        finally { setBusy(false); setPlan(undefined); }
      }}>确认删除 {plan.count} 条</button>}
    </div>
  </details>;
}

export function PerformanceTools() {
  const o = options.value;
  const [counts, setCounts] = useState('');
  function toggle(key: 'cool'|'gpu'|'drawers'|'frames'|'cards'|'wake'|'save', label: string, detail: string) {
    return <CheckRow label={label} detail={detail} checked={o[key]} onChange={v => changeOptions({ [key]: v })} />;
  }
  return <div class="stm-perf">
    <details data-stn-part="subsection">
      <summary>渲染与省电</summary>
      {toggle('cool', '屏外楼层降耗', '楼层离开屏幕后暂停 CSS 动画、关闭毛玻璃，回到屏幕时恢复。')}
      {toggle('gpu', '减轻图形负担', '减少聊天、输入栏和抽屉的阴影与毛玻璃。')}
      {toggle('drawers', '顶栏抽屉快速滚动', '减少打开时的过渡，阻止滚动传到外层。')}
      {navigator.wakeLock ? toggle('wake', '生成时保持亮屏', wakeStatus.value || '只在前台生成时申请，系统可能拒绝。') : <p>当前环境不支持保持亮屏。</p>}
      {hostSave() ? <p>聊天保存由宿主管理，切到后台时星港不重复写入。</p> :
        toggle('save', '切到后台时保存', '本档有变动且没有生成时请求保存。系统关闭页面时可能来不及完成。')}
    </details>
    {!virtualChat() && <details data-stn-part="subsection">
      <summary>历史楼层收起</summary>
      {toggle('frames', '收起嵌入页面', '只隐藏历史角色回复中的嵌入页面，内部脚本仍可运行。')}
      {toggle('cards', '收起复杂卡片', '收起历史角色回复中的表格、折叠块和带样式的卡片，点按即可展开。')}
      <label class="perf-actions"><span>保留最近角色回复</span>
        <input data-stn-part="field" class="text_pole" type="number" min="1" step="1" value={o.keep} onChange={e => {
          const n = e.currentTarget.valueAsNumber;
          if (Number.isSafeInteger(n) && n > 0) changeOptions({ keep: n });
          else e.currentTarget.value = String(o.keep);
        }} /> 楼</label>
    </details>}
    <details data-stn-part="subsection">
      <summary>防插件空转<small>{['关闭','基础','增强','激进'][o.guard]}</small></summary>
      <p>作用于整个页面。增强和激进可能影响插件监听、控件重建。已使用同类扩展时请保持关闭。</p>
      <div class="perf-actions">{['关闭','基础','增强','激进'].map((name, i) =>
        <button type="button" class="stn-btn" aria-pressed={o.guard === i} onClick={() => changeOptions({ guard: i as GuardLevel })}>{name}</button>)}</div>
      <p>{['按浏览器原有方式写入。','跳过重复的类名和行内样式操作。','再跳过部分属性和纯文本的重复写入。','额外跳过部分静态 HTML 重建，生成期间暂停此项。'][o.guard]}</p>
      <div class="perf-actions"><button type="button" class="stn-btn" onClick={() => {
        const s = skippedWrites;
        setCounts('类名 ' + s.classes + ' · 样式 ' + s.styles + ' · 属性 ' + s.attributes + ' · 文字 ' + s.text + ' · HTML ' + s.html);
      }}>查看本页拦截次数</button></div>
      {counts && <p>{counts}</p>}
    </details>
    <MotionPanel />
    <RegexAudit />
    <SwipeCleanup />
  </div>;
}
