// Native controls missing from static host snapshots. The host owns the
// buttons, while the actual Starport code supplies history text and edit UI.
page => {
  const chat=document.querySelector('#chat'),floor=chat.querySelector('.mes');
  if(page==='history'){
    const earlier=document.createElement('div');
    earlier.id='show_more_messages';
    earlier.textContent='Show more messages';
    earlier.tabIndex=0;
    const data=SillyTavern.getContext();
    data.chat[326]=data.chat[0];
    floor.setAttribute('mesid','326');lab.refresh();
    earlier.onclick=()=>{floor.setAttribute('mesid','298');earlier.remove()};
    chat.prepend(earlier);
    lab.installPerfEngine();
    chat.scrollTop=0;
  } else if(page==='floor-edit'){
    const box=document.createElement('textarea');
    box.className='edit_textarea';
    box.rows=5;
    const text=floor.querySelector('.mes_text');
    box.value=text.innerText;
    text.replaceChildren(box);
    // Tavern switches the action rows while editing. Some layouts wrap
    // the native commands in Starport's sticky toolbar, others keep them.
    floor.querySelector('.mes_buttons').style.display='none';
    const buttons=floor.querySelector('.mes_edit_buttons');
    buttons.style.display='flex';
    window.lab.editClicks=[];
    for(const action of ['done','cancel']){
      const button=buttons.querySelector('.mes_edit_'+action);
      button.inert=false;
      button.onclick=()=>lab.editClicks.push(action);
    }
  } else if(page==='commands'){
    const el=document.createElement('div');
    el.className='autoComplete-wrap';
    el.style.cssText='position:fixed;top:calc(100dvh - 193px);left:12px;right:12px;z-index:10240';
    el.innerHTML='<ul class="autoComplete"><li class="item selected"><span class="specs">/help</span><span class="help">显示命令帮助</span></li><li class="item"><span class="specs">/hide</span><span class="help">隐藏消息</span></li></ul>';
    document.body.append(el);
  } else {
    const remove=page==='delete-bar',id=remove?'dialogue_del_mes':'current_chat_tools_panel';
    const el=document.getElementById(id);
    el.classList.remove('displayNone');
    if(!remove){
      el.querySelector('#current_chat_tools_query').removeAttribute('inert');
      el.querySelector('#current_chat_tools_list').innerHTML=
        '<div class="current_chat_tools_list_item selected">海边的第一天</div><div class="current_chat_tools_list_item">黄昏时的海岸线</div>';
    }
    el.style.display=remove?'block':'flex';
  }
}
