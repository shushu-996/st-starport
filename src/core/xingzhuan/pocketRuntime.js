// 预览与酒馆助手脚本共用。所有来自卡片和消息的内容只写入文本节点。
function mountPocket(config, previewMessages) {
  const preview = Array.isArray(previewMessages);
  const win = preview ? window : window.parent;
  const doc = win.document;
  const node = (tag, text = '', cls = '') => {
    const el = doc.createElement(tag);
    el.className = cls;
    el.textContent = text;
    return el;
  };
  const button = (label, fn, cls) => {
    const el = node('button', label, cls);
    el.type = 'button';
    el.addEventListener('click', fn);
    return el;
  };
  const host = node('div');
  host.setAttribute('data-xz-pocket', '');
  const root = host.attachShadow({mode:'open'});
  const panel = config.layout === 'panel';
  const css = node('style', `
    :host{all:initial;color-scheme:dark;position:fixed;inset:0;z-index:2147483000;pointer-events:none;font:14px/1.5 system-ui,sans-serif;color:#eef2ff}
    *{box-sizing:border-box} [hidden]{display:none!important}
    button,textarea{font:inherit;color:inherit;border:0;background:#ffffff10;border-radius:14px;padding:10px 12px}
    button{cursor:pointer;min-height:40px} button:hover{background:#ffffff24} :focus-visible{outline:2px solid #9deacb}
    .ball,section{position:fixed;pointer-events:auto;box-shadow:0 10px 40px #08112459}
    .ball{width:48px;height:48px;border:1px solid #dcfff2aa;border-radius:50%;background:linear-gradient(140deg,#bafce1,#adaaff);color:#272b49;touch-action:none;padding:0;display:grid;place-items:center;user-select:none}
    .ball:hover{background:#cbffe5}
    section{display:flex;flex-direction:column;gap:14px;padding:16px;overflow:auto;background:radial-gradient(ellipse at 0 0,#383759,transparent 58%),#141829;border:1px solid #ffffff28;border-radius:28px}
    header,nav{display:flex;gap:8px;align-items:center}header b{flex:1;overflow-wrap:anywhere;min-width:0;font-size:16px}
    nav{display:grid;grid-template-columns:repeat(3,minmax(0,1fr))}
    .wide nav{display:flex;flex-wrap:wrap}.wide nav button{flex:1;white-space:nowrap}
    nav button{display:flex;gap:4px;flex-direction:column;align-items:center;min-width:0;font-size:13px}
    svg{width:22px;height:22px;flex:none}nav [aria-pressed=true],.action{background:#b7efd9;color:#15283a;font-weight:600}
    nav [aria-pressed=true]:hover,.action:hover{background:#d7fff0}
    article{display:flex;flex:1;flex-direction:column;min-height:90px;overflow:auto;gap:8px;overscroll-behavior:contain}
    article button{text-align:left;display:grid;gap:3px;overflow-wrap:anywhere;min-height:auto;flex:none}
    article b{color:#b7efd9}small{color:#bfc7e3;font-size:12px;overflow-wrap:anywhere;white-space:pre-wrap}
    textarea{resize:vertical;min-height:64px;width:100%;display:block}textarea::placeholder{color:#bdc4dc}
  `);
  const paths = {
    私信:'M3 4h18v13H9l-6 4z M7 9h10M7 13h6',
    论坛:'M4 5h16v14H4zM8 9h8M8 13h8M8 17h3',
    背包:'M5 21V10a7 7 0 0 1 14 0v11zM8 20v-6h8v6M10 3V1h4v2M10 9h4',
    商店:'M3 9l2-6h14l2 6v2H3zM5 11v10h14V11M10 21v-6h4v6',
    任务:'M5 4h14v17H5zM9 2h6v4H9zM8 13l3 3 5-6',
    地图:'M3 5l6-2 6 2 6-2v16l-6 2-6-2-6 2zM9 3v16M15 5v16',
  };
  function icon(d) {
    const svg = doc.createElementNS('http://www.w3.org/2000/svg','svg');
    svg.setAttribute('viewBox','0 0 24 24');
    svg.setAttribute('aria-hidden','true');
    const path = doc.createElementNS(svg.namespaceURI,'path');
    for (const [key, value] of Object.entries({d, fill:'none', stroke:'currentColor','stroke-width':1.7,'stroke-linejoin':'round','stroke-linecap':'round'})) path.setAttribute(key,value);
    svg.append(path);
    return svg;
  }
  const sheet = node('section','',panel ? 'wide' : '');
  sheet.hidden = !preview;
  const title = config.title || (panel ? '随身面板' : '我的手机');
  sheet.setAttribute('aria-label',title);
  const close = button('收起', () => toggle(false));
  const header = node('header');
  header.append(node('b', title),close);
  const nav = node('nav');
  const feed = node('article');
  const input = node('textarea');
  input.rows = 2;
  input.placeholder = '点选上方记录，或输入你的行动…';
  input.setAttribute('aria-label','编辑行动');
  const feedback = node('small');
  feedback.setAttribute('role','status');
  const action = button(preview ? '预览填入内容' : '填入聊天框', () => {
    const text = input.value.trim();
    if (!text) { input.focus(); return; }
    if (preview) { feedback.textContent = '模拟填入 · '+text; return; }
    const target = doc.getElementById('send_textarea');
    if (!target || target.disabled || target.readOnly) { feedback.textContent = '聊天框暂不可用'; return; }
    target.value += (target.value ? '\n' : '') + text;
    target.dispatchEvent(new win.Event('input',{bubbles:true}));
    input.value = '';
    toggle(false);
    target.focus();
  }, 'action');
  sheet.append(header,nav,feed,input,action,feedback);
  const ball = button('', () => { if (!moved) toggle(true); }, 'ball');
  ball.setAttribute('aria-label','打开'+title);
  ball.append(icon('M12 2L15 9L22 12L15 15L12 22L9 15L2 12L9 9Z'));
  ball.hidden = preview;
  root.append(css,ball,sheet);
  doc.body.append(host);
  function toggle(open) {
    sheet.hidden = !open;
    ball.hidden = open;
    if (open) refresh();
    (open ? close : ball).focus();
  }
  root.addEventListener('keydown', e => { if (e.key === 'Escape') {e.stopPropagation();toggle(false);} });
  let left, top, start, moved = false;
  const viewport = win.visualViewport;
  function position() {
    const {offsetLeft:x, offsetTop:y, width:w, height:h} = viewport || {offsetLeft:0,offsetTop:0,width:win.innerWidth,height:win.innerHeight};
    const width = Math.min(w-16, panel ? 640 : 380);
    const height = Math.min(h-16, panel ? 520 : 660);
    Object.assign(sheet.style,{left:(x+(w-width)/2)+'px',top:(y+(h-height)/2)+'px',width:width+'px',height:height+'px'});
    left = Math.max(x+6,Math.min(left ?? w-60,x+w-54));
    top = Math.max(y+6,Math.min(top ?? h*0.56,y+h-54));
    Object.assign(ball.style,{left:left+'px',top:top+'px'});
  }
  position();
  ball.onpointerdown = e => {
    moved = false;
    start = {x:e.clientX,y:e.clientY,left,top};
    ball.setPointerCapture(e.pointerId);
  };
  ball.onpointermove = e => {
    if (!start) return;
    const dx=e.clientX-start.x, dy=e.clientY-start.y;
    if (!moved && Math.hypot(dx,dy)<5) return;
    moved = true;
    left=start.left+dx; top=start.top+dy; position();
  };
  ball.onpointerup = ball.onpointercancel = () => {start = null;};
  ball.onkeydown = () => {moved = false;};
  win.addEventListener('resize',position);
  viewport?.addEventListener('resize',position);
  viewport?.addEventListener('scroll',position);

  let current = config.apps[0];
  const verbs = {私信:'回复',论坛:'跟帖',背包:'使用',商店:'购买',任务:'处理',地图:'前往'};
  for (const app of config.apps) {
    const tab = button(app, () => { current=app; refresh(); });
    tab.prepend(icon(paths[app]));
    nav.append(tab);
  }
  function refresh() {
    Array.from(nav.children).forEach((tab,i) => tab.setAttribute('aria-pressed',String(config.apps[i]===current)));
    const history = current === '私信' || current === '论坛';
    const entries = new Map();
    function add(line) {
      const [name,...rest] = line.split(/[｜|]/);
      const key=name.trim(), content=rest.join('｜').trim();
      if (!key) return;
      if (!history) entries.delete(key);
      if (history || content !== '删除') entries.set(history ? entries.size : key, {key,content});
    }
    (config.initial[current] || '').split('\n').forEach(add);
    const messages = preview ? previewMessages : win.SillyTavern.getContext().chat
      .filter(m=>!m.is_user && !m.is_system).map(m=>m.mes);
    for (const message of messages) {
      for (const line of message.split('\n')) {
        const match = line.match(/^\s*[\[【]([^\]】]+)[\]】]\s*(.+)$/);
        if (match && match[1] === current) add(match[2]);
      }
    }
    feed.replaceChildren();
    if (!entries.size) feed.append(node('small','还没有'+current+'记录。剧情有更新时会显示在这里。'));
    for (const {key,content} of Array.from(entries.values()).reverse()) {
      const row = button('', () => {
        input.value += (input.value ? '\n' : '') + verbs[current] + '「'+key+'」' + (history ? '：' : '');
        input.focus();
      });
      row.append(node('b',key),node('span',content));
      feed.append(row);
    }
    feedback.textContent = preview ? '预览不会连接或发送到酒馆' : '填入后由你确认发送';
  }
  if (preview) refresh();
  const listeners = [];
  if (!preview) {
    const events = window.tavern_events;
    for (const name of ['MESSAGE_RECEIVED','MESSAGE_UPDATED','MESSAGE_EDITED','MESSAGE_SWIPED','MESSAGE_DELETED','CHARACTER_MESSAGE_RENDERED','CHAT_CHANGED']) {
      if (!events[name]) continue;
      listeners.push(window.eventOn(events[name], () => {
        if (name === 'CHAT_CHANGED') {
          input.value = '';
          toggle(false);
          feed.replaceChildren();
        } else if (!sheet.hidden) refresh();
      }));
    }
  }
  window.addEventListener('pagehide', () => {
    for (const event of listeners) event.stop();
    win.removeEventListener('resize',position);
    viewport?.removeEventListener('resize',position);
    viewport?.removeEventListener('scroll',position);
    host.remove();
  },{once:true});
}
