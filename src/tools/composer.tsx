import { shellActive } from '../ui/views';
import { FloatingQrSettings, floatingReplies, syncFloatingBalls } from './floatingQr';
import { render } from 'preact';
import { useState } from 'preact/hooks';
import { ctx, settings, saveSettings, toast } from '../st/st';
import { collectReplies, defaultComposer, insertion, type KeyItem, type Reply } from '../core/composer';
import { ApiDialog, ApiSearch } from '../ui/pages/ApiV5Parts';
import { AppearanceFold, AppearanceFoldActions } from '../ui/pages/AppearanceFold';
import { Section } from '../ui/pages/parts';
import { CheckRow, SegmentChoices } from '../ui/common';
import './composer.css';
import { openImagePicker } from './chatVision';

const tabs = [['快捷回复','快捷回复'],['输入助手','输入助手'],['设置','设置']] as const;
type Tab = typeof tabs[number][0];
const root = document.createElement('div');
const narrow = matchMedia('(max-width: 1000px)');
// Do not persist the shell default simply by rendering or opening settings.
function prefs() {
  const s = settings();
  const saved = s.composer;
  if (saved) {
    // Older builds also saved an untouched default on startup.
    if (!shellActive.peek() && !saved.configured && !s.floatingQr?.length &&
        JSON.stringify(saved) === JSON.stringify(defaultComposer())) return { ...saved, enabled: false };
    return saved;
  }
  return { ...defaultComposer(), enabled: shellActive.peek() || !!s.floatingQr?.length };
}
const input = () => document.querySelector<HTMLTextAreaElement>('#send_textarea, #prompt_textarea');
const oldInput = () => document.getElementById('input_helper_toolbar');
let selection: { el: HTMLTextAreaElement; text: string; start: number; end: number } | undefined;
function close() {
  render(null, root);
  if (selection && selection.el.value === selection.text) {
    selection.el.setSelectionRange(selection.start, selection.end);
  }
  selection = undefined;
}

function insert(item: KeyItem) {
  const el = input();
  if (!el || el.disabled || el.readOnly) return toast('warning', '当前没有可编辑的聊天输入框');
  const change = insertion(el.value, el.selectionStart, el.selectionEnd, item);
  el.setRangeText(change.value, change.start, change.end);
  el.setSelectionRange(change.cursor, change.cursor);
  el.dispatchEvent(new Event('input', { bubbles: true }));
  if (!document.querySelector('dialog[open]')) el.focus();
}

function chord(e: KeyboardEvent) {
  return [e.ctrlKey && 'Ctrl', e.altKey && 'Alt', e.shiftKey && 'Shift', e.metaKey && 'Meta', e.code].filter(Boolean).join('+');
}
const defaultKeys = defaultComposer();
let ctrlTime = -Infinity;
function onKey(e: KeyboardEvent) {
  if (e.isComposing || e.repeat || e.defaultPrevented || document.querySelector('dialog[open]')) return;
  if (e.target !== input() && e.key !== 'Control') return;
  const p = settings().composer ?? defaultKeys;
  if (e.key === 'Control' && p.doubleCtrl && !document.querySelector('#quick-reply-rocket-button, #qr-assistant-settings')) {
    if (e.timeStamp - ctrlTime < 350) { openComposer(); ctrlTime = -Infinity; }
    else ctrlTime = e.timeStamp;
    return;
  }
  ctrlTime = -Infinity;
  if (e.target !== input() || oldInput()) return;
  const item = p.keys.find(k => !k.hidden && k.shortcut === chord(e));
  if (item) { e.preventDefault(); insert(item); }
}

function sync() {
  document.getElementById('stn-composer-entry')?.remove();
  const bar = document.getElementById('stn-composer-bar');
  if (bar) { render(null, bar); bar.remove(); }
  document.removeEventListener('keydown', onKey);
  narrow.removeEventListener('change', sync);
  const p = prefs();
  if (!p.enabled) { syncFloatingBalls(); return; }
  document.addEventListener('keydown', onKey);
  narrow.addEventListener('change', sync);
  const left = p.side === 'left';
  const slot = document.getElementById(left ? 'leftSendForm' : 'rightSendForm');
  if (slot) {
    const button = document.createElement('div');
    button.id = 'stn-composer-entry';
    button.className = 'fa-solid fa-keyboard interactable';
    // The checkbox treats a missing legacy preference as off in either layout.
    // Scope the collapse to the keyboard entry so disabling it restores the bar.
    button.classList.toggle('stn-collapse-replies', !p.showReplyBar);
    button.title = '输入与快捷回复';
    button.setAttribute('role', 'button');
    button.setAttribute('aria-label', button.title);
    button.tabIndex = 0;
    button.onclick = () => openComposer();
    button.onkeydown = e => {
      if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); openComposer(); }
    };
    if (left) slot.append(button);
    else slot.prepend(button);
  }
  syncFloatingBalls();
  const form = document.getElementById('send_form');
  if (form && !(p.showReplyBar && oldInput()) && (narrow.matches ? p.mobile : p.desktop)) {
    const strip = document.createElement('div');
    strip.id = 'stn-composer-bar';
    strip.className = 'stn-scope';
    form.prepend(strip);
    render(p.keys.filter(k => !k.hidden).map(k =>
      <button type="button" class="stn-btn stn-btn-small" onMouseDown={e => e.preventDefault()} onClick={() => insert(k)}>{k.label}</button>), strip);
  }
}
export function installComposer() {
  shellActive.subscribe(() => sync());
  const c = ctx();
  c.eventSource.on(c.eventTypes.APP_READY, sync);
  c.eventSource.on(c.eventTypes.CHAT_CHANGED, () => { close(); sync(); });
}
export function openComposer(tab: Tab = '快捷回复') {
  close();
  syncFloatingBalls();
  const el = input();
  if (el) selection = { el, text: el.value, start: el.selectionStart, end: el.selectionEnd };
  render(<Composer initial={tab} />, root);
}

function Composer({ initial }: { initial: Tab }) {
  const p = prefs();
  const [tab, setTab] = useState(initial);
  const [query, search] = useState('');
  const [onlyStars, filterStars] = useState(false);
  const [edit, setEdit] = useState<number | null>(null);
  const [draft, setDraft] = useState<KeyItem>({ label: '', before: '', after: '' });
  const [error, setError] = useState('');
  const [, refresh] = useState(0);
  function save() { settings().composer = { ...p, configured: true }; saveSettings(); sync(); refresh(n => n + 1); }
  const c = ctx();
  const replies = tab === '输入助手' ? [] : collectReplies(window as Parameters<typeof collectReplies>[0],
    id => c.eventSource.emit(id), c.extensionSettings.LittleWhiteBox);
  if(tab !== '输入助手') replies.unshift(...floatingReplies.value);
  const groups = [...new Set([...p.order, ...replies.map(r => r.group)])].filter(g => replies.some(r => r.group === g));
  const filtering = onlyStars || !!query.trim();
  const shown = replies.filter(r => (r.id.startsWith('ball:') || !p.hiddenGroups.includes(r.group)) && (!onlyStars || p.favorites.includes(r.id))
    && (r.group + ' ' + r.label).toLowerCase().includes(query.trim().toLowerCase()));
  function toggle(list: string[], id: string) {
    if (list.includes(id)) list.splice(list.indexOf(id), 1);
    else list.push(id);
    save();
  }
  async function run(r: Reply) {
    if (p.closeAfter || r.id.startsWith('dom:') || r.id.startsWith('ball:')) close();
    try { await r.run(); }
    catch (e) { toast('error', r.label + ' 执行失败，' + String(e)); }
  }
  function move(from: number, to: number) {
    p.keys.splice(to, 0, ...p.keys.splice(from, 1));
    save();
  }
  function startEdit(index: number) {
    setDraft(index < 0 ? { label: '', before: '', after: '', custom: true } : { ...p.keys[index] });
    setEdit(index);
    setError('');
  }
  const btn = 'stn-btn stn-btn-small';
  const showImage = settings().chatVisionQuickBtn !== false;
  return <ApiDialog className="stn-composer-dialog" title="输入与快捷回复" onClose={close}
    headerAction={showImage && <button type="button" class="link" data-stn-action="text"
      onClick={() => { close(); openImagePicker(); }}>
      <i class="fa-solid fa-image" aria-hidden="true" /> 发图片
    </button>}>
    <div class="stn-composer" data-fold-scope="replies">
      <SegmentChoices label="输入与快捷回复分类" options={tabs} value={tab} onSelect={setTab}/>
      {tab === '快捷回复' && <>
        <FloatingQrSettings/>
        <div class="stn-composer-line">
          <ApiSearch value={query} onChange={search} placeholder="搜索回复或分组" />
          <button class={'stm-pill' + (onlyStars ? ' active' : '')} data-stn-action="choice" aria-pressed={onlyStars} onClick={() => filterStars(!onlyStars)}>收藏</button>
        </div>
        {shown.length > 0 && <AppearanceFoldActions/>}
        {!shown.length && <Section title={query ? '没有匹配的回复' : onlyStars ? '还没有收藏' : '暂无可用回复'}
          hint={onlyStars ? '点击回复旁的星标即可收藏。' : '检查分组显示设置，或在酒馆启用快捷回复集。'}>{null}</Section>}
        {groups.map(g => {
          const rows = shown.filter(r => r.group === g).sort((a,b) => Number(p.favorites.includes(b.id)) - Number(p.favorites.includes(a.id)));
          return rows.length > 0 && <AppearanceFold key={g} id={'qr:' + g}
            title={g} summary={rows.length + ' 项'} temporary={filtering || rows.some(r=>r.id.startsWith('ball:'))}>
            <div class="stn-composer-grid">{rows.map(r => {
              const star = p.favorites.includes(r.id);
              return <div key={r.id}>
                <button class={btn} onClick={() => void run(r)}>{r.image && <img class="stn-ball-icon" src={r.image} alt="" referrerPolicy="no-referrer"/>}{r.label}</button>
                <button class="stm-api-v5-icon-button" data-stn-part="icon" aria-label={(star ? '取消收藏' : '收藏') + r.label}
                 aria-pressed={star} onClick={() => toggle(p.favorites, r.id)}>{star ? '★' : '☆'}</button>
              </div>;
            })}</div>
          </AppearanceFold>;
        })}
      </>}
      {tab === '输入助手' && <>
        <Section title="常用输入" hint="选中文字后点成对符号，即可包住选区。">
          <div class="stn-composer-line">{p.keys.filter(k => !k.hidden).map(k =>
            <button class={btn} title={k.shortcut} onClick={() => { close(); insert(k); }}>{k.label}</button>)}</div>
        </Section>
        {edit === null ? <Section title="按键管理" actions={<button data-stn-intent="create" class={btn} onClick={() => startEdit(-1)}>新增短语</button>}>
          {p.keys.map((k, i) => <div class="stn-composer-row" draggable
            onDragStart={e => e.dataTransfer!.setData('application/x-stn-key', String(i))}
            onDragOver={e => e.preventDefault()} onDrop={e => {
              const from = e.dataTransfer!.getData('application/x-stn-key');
              if (from) move(Number(from), i);
            }}>
            <CheckRow label={k.label} detail={k.shortcut} checked={!k.hidden} onChange={v => { k.hidden = !v; save(); }} />
            <button class={btn} disabled={!i} aria-label={'上移' + k.label} onClick={() => move(i, i-1)}>↑</button>
            <button class={btn} disabled={i === p.keys.length-1} aria-label={'下移' + k.label} onClick={() => move(i, i+1)}>↓</button>
            <button class={btn} onClick={() => startEdit(i)}>编辑</button>
          </div>)}
        </Section> : <Section title={edit < 0 ? '新增短语' : '编辑按键'}>
          <label class="stn-field">按钮名称<input class="text_pole" data-stn-part="field" value={draft.label} onInput={e => setDraft({ ...draft, label: e.currentTarget.value })} /></label>
          {draft.custom && (['before','after'] as const).map(field => <label class="stn-field">{field === 'before' ? '光标前' : '光标后（可留空）'}
            <textarea class="text_pole" data-stn-part="field" value={draft[field]} onInput={e => setDraft({ ...draft, [field]: e.currentTarget.value })} /></label>)}
          <label class="stn-field">快捷键<input class="text_pole" data-stn-part="field" readOnly placeholder="按 Ctrl、Alt 或 Meta 加其他键，退格清除" value={draft.shortcut || ''}
            onKeyDown={e => {
              if (['Tab','Escape'].includes(e.key)) return;
              e.preventDefault();
              if (e.key === 'Backspace') setDraft({ ...draft, shortcut: '' });
              else if ((e.ctrlKey || e.altKey || e.metaKey) && !['Control','Shift','Alt','Meta'].includes(e.key)) setDraft({ ...draft, shortcut: chord(e) });
            }} /></label>
          {error && <p role="alert">{error}</p>}
          <div class="stn-composer-line">
            <button data-stn-intent="save" class={btn + ' stn-btn-primary'} onClick={() => {
              if (!draft.label.trim() || !(draft.before || draft.after)) return setError('请填写名称和插入内容');
              if (draft.shortcut && p.keys.some((k,i) => i !== edit && k.shortcut === draft.shortcut)) return setError('这个快捷键已被占用');
              p.keys[edit < 0 ? p.keys.length : edit] = draft;
              setEdit(null); save();
            }}>保存</button>
            <button class={btn} onClick={() => setEdit(null)}>取消</button>
            {draft.custom && edit >= 0 && <button data-stn-intent="delete" class={btn + ' stn-btn-danger danger'} onClick={() => { p.keys.splice(edit, 1); setEdit(null); save(); }}>删除</button>}
          </div>
        </Section>}
      </>}
      {tab === '设置' && <>
        <Section title="发送栏" hint="关闭入口后，仍可从星港的快捷入口设置打开此面板。">
          <CheckRow label="启用输入与快捷回复" detail="在输入框旁固定显示键盘按钮。" checked={p.enabled}
            onChange={v => { p.enabled = v; save(); }} />
          <SegmentChoices label="按钮位置" options={[['left','输入框左侧'],['right','输入框右侧']] as const}
            value={p.side ?? 'right'} onSelect={side => { p.side = side; save(); }}/>
          <CheckRow label="在弹窗中显示「发图片」" detail="关闭后仍可粘贴图片或使用酒馆附件。" checked={showImage}
            onChange={v => { settings().chatVisionQuickBtn = v; save(); }} />
          <CheckRow label="在输入框上方显示快捷回复" detail="关闭时，点键盘按钮查看快捷回复和脚本指令。符号栏可单独开启。"
            checked={!!p.showReplyBar} onChange={v => { p.showReplyBar = v; save(); }} />
          <CheckRow label="电脑端在输入框上方显示符号栏" detail="窗口宽度超过 1000 像素时使用。" checked={p.desktop} onChange={v => { p.desktop = v; save(); }} />
          <CheckRow label="手机端在输入框上方显示符号栏" detail="窗口宽度不超过 1000 像素时使用，包括电脑窄窗口。" checked={p.mobile} onChange={v => { p.mobile = v; save(); }} />
          <small>开启后，输入框上方会多一排按钮，点一下就能插入「」、（）、《》或换行。关闭后，仍可点键盘按钮，在「输入助手」里使用这些按键。</small>
          <CheckRow label="双击 Ctrl 打开面板" checked={p.doubleCtrl} onChange={v => { p.doubleCtrl = v; save(); }} />
          {oldInput() && <small>输入快捷键由独立版输入助手管理。显示上方快捷回复时，符号栏也由独立版管理。</small>}
          {document.querySelector('#quick-reply-rocket-button, #qr-assistant-settings') && <small>检测到 QR助手，双击 Ctrl 由原插件管理。</small>}
        </Section>
        <Section title="回复偏好">
          <CheckRow label="执行回复时收起面板" detail="打开第三方按钮时始终收起" checked={p.closeAfter} onChange={v => { p.closeAfter = v; save(); }} />
        </Section>
        {groups.length > 0 && <Section title="显示分组">
          {groups.filter(g=>g!=='悬浮球').map((g,i) => <div class="stn-composer-row">
            <CheckRow label={g} checked={!p.hiddenGroups.includes(g)} onChange={() => toggle(p.hiddenGroups, g)} />
            <button class={btn} disabled={!i} onClick={() => { p.order = [g, ...groups.filter(x => x !== g)]; save(); }}>置顶</button>
          </div>)}
        </Section>}
      </>}
    </div>
  </ApiDialog>;
}
