// Tavern Helper message frame. Only the current message and its variables enter the template.
const panel = document.querySelector('iframe');
const notice = document.querySelector('output');
let active;
function refresh() {
  const messageId = getCurrentMessageId();
  const vars = getVariables({type:'message', message_id:messageId});
  const message = getChatMessages(messageId)[0]?.message ?? '';
  active?.terminate();
  const url = URL.createObjectURL(new Blob([source],{type:'text/javascript'}));
  const worker = active = new Worker(url);
  URL.revokeObjectURL(url);
  const stop = setTimeout(()=>{ worker.terminate(); if(active===worker) notice.textContent='状态栏模板运行超时'; },3000);
  worker.onerror = e=>{clearTimeout(stop); notice.textContent=e.message; worker.terminate();};
  worker.onmessage = ({data})=>{
    clearTimeout(stop);
    worker.terminate();
    if (active!==worker) return;
    notice.textContent=data.error || '';
    panel.srcdoc='<meta http-equiv="Content-Security-Policy" content="default-src \'none\';style-src \'unsafe-inline\';img-src data:;base-uri \'none\';form-action \'none\'"><style>html,body{background:transparent}</style>'+data.html;
  };
  worker.postMessage({template,state:vars.stat_data ?? {},message});
}
refresh();
if(typeof Mvu!=='undefined' && Mvu.events?.VARIABLE_UPDATE_ENDED) eventOn(Mvu.events.VARIABLE_UPDATE_ENDED, refresh);
