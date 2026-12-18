// A native, top-layer popup outside every Starport scope. It opens a
// secondary list and allows us to verify both event ownership and cleanup.
(custom) => {
  const dialog=document.createElement('dialog');
  dialog.id='lab-tavern';
  dialog.className='popup';
  dialog.setAttribute('aria-label','聊天记录显示');
  dialog.innerHTML=`<div class="popup-body"><div class="popup-content">
      <h3>聊天记录显示</h3>
      <label for="lab-native-list">显示条数</label>
      <select class="text_pole" id="lab-native-list"></select>
      <label class="checkbox_label"><input type="checkbox" checked> 显示时间</label>
      <label class="checkbox_label"><input type="checkbox" disabled> 保留只读记录</label>
    </div><div class="popup-controls">
      <button class="popup-button-cancel menu_button">取消</button>
      <button class="popup-button-ok menu_button">确定</button>
    </div></div>`;
  const field=dialog.querySelector('select');
  for(let i=1;i<=12;i++)field.add(new Option(i*10+' 条',String(i*10)));
  dialog.querySelector('.popup-button-cancel').onclick=()=>dialog.close('cancel');
  dialog.querySelector('.popup-button-ok').onclick=()=>dialog.close('ok');
  if(custom){
    const {title,body,ok,cancel,input}=custom;
    dialog.setAttribute('aria-label',title);
    const content=dialog.querySelector('.popup-content');
    content.replaceChildren();
    const heading=document.createElement('h3');
    heading.textContent=title;
    content.append(heading,body);
    dialog.querySelector('.popup-button-ok').textContent=ok;
    dialog.querySelector('.popup-button-cancel').textContent=cancel;
    if(input){
      dialog.querySelector('.popup-controls').before(input);
      input.autofocus=true;
      input.addEventListener('keydown',e=>{
        if(e.key==='Enter'&&!e.isComposing&&!e.shiftKey){e.preventDefault();dialog.close('ok')}
      });
    }else dialog.querySelector('.popup-button-cancel').autofocus=true;
  }
  document.body.append(dialog);
  dialog.showModal();
  if(custom)return dialog;
}
