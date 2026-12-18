// Geometry-only fallback. The host adds a second flex surface inside each
// card. Keep this before the plugin styles so the theme owns the paper.
export default messages=>{
  const style=document.createElement('style');
  style.textContent=`
    #toast-container.lab-deck {position:fixed;inset:76px 0 auto;display:grid;gap:8px;
      width:min(360px,100vw - 24px);margin:auto;z-index:2147483646}
    .lab-deck>.toast {position:relative;width:100%;box-sizing:border-box;color:white;background:#171717}
    .lab-deck .luker-toast-surface {display:flex;align-items:flex-start;gap:9px;padding:12px}
    .lab-deck .luker-toast-icon {width:18px;flex:none;text-align:center;margin-top:1px}
    .lab-deck .luker-toast-body {flex:1;min-width:0}
    .lab-deck .luker-toast-actions {display:flex;margin:-2px -3px 0 2px;gap:2px}
    .lab-deck .luker-toast-action-btn {padding:0;width:28px;height:28px;border:0;background:none;color:inherit}
  `;
  document.head.prepend(style);
  const box=document.createElement('div');
  box.id='toast-container';
  box.className='lab-deck';
  document.body.append(box);
  for(const [type,title,message] of messages){
    const note=document.createElement('div');
    note.className='toast luker-toast toast-'+type;
    note.dataset.toastType=type;
    note.dataset.toastState='docked';
    note.innerHTML=`<div class="luker-toast-surface">
      <div class="luker-toast-icon">${{info:'ⓘ',success:'✓',warning:'△',error:'⊗'}[type]}</div>
      <div class="luker-toast-body"><div class="toast-title">${title}</div><div class="toast-message">${message}</div></div>
      <div class="luker-toast-actions">
        ${type==='error'?'<button class="luker-toast-action-btn luker-toast-minimize-button">−</button>':''}
        <button class="luker-toast-action-btn toast-close-button">×</button>
      </div></div>`;
    box.prepend(note);
  }
}
