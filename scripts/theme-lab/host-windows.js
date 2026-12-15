// Local examples of the native div-based archive and Luker's follow-up
// dialog. No file controls, writable host data, or network actions.
(host) => {
  const luker = host === 'luker';
  const names=['海边日记','去灯塔的路上','退潮后的礁石','海边小镇 · 夏日短篇与晚归的小船','林间来信','落日之前','换一条路','清晨的码头'];
  const block = (id,i) => `<div class="select_chat_block_wrapper">
    <div class="select_chat_block" file_name="${id}" ${i===0?'highlight':''}>
      <div class="flex-container"><div class="flex-container">
        <div class="select_chat_block_filename">${id}</div>
        <div class="select_chat_info"><span class="chat_messages_date">2026年12月${14-i}日 19:39</span>
          <span class="chat_file_size">(12 KB)</span> <span class="chat_messages_num">${32+i}</span></div>
      </div></div>
      <div class="select_chat_block_mes">${i%2?'海风拂过码头，我把明信片放回书里。':'那就这么说好了。明天一起去看海吧。'}</div>
    </div></div>`;
  const button=(id,icon,text)=>`<div class="menu_button menu_button_icon" id="${id}"><i class="fa-solid fa-${icon}"></i><span>${text}</span></div>`;
  document.body.insertAdjacentHTML('beforeend',`
    <button id="option_select_chat" hidden></button>
    <div id="shadow_select_chat_popup"><div id="select_chat_popup" ${luker?'':'role="dialog"'}>
      <div name="selectChatPopupHeader" class="flex-container alignitemscenter justifySpaceBetween flexGap10">
        <div id="select_chat_import"><form style="display:none"></form></div>
        <div id="selectChatPopupHeaderText">聊天记录</div>
        ${button('newChatFromManageScreenButton','plus','新聊天')}
        ${button('chat_import_button','file-import','导入聊天')}
        ${luker?button('merge_chats_button','code-merge','合并聊天'):''}
        <button class="menu_button menu_button_icon" type="button"><i class="fa-solid fa-box-open"></i><span>备份</span></button>
        <input id="select_chat_search" class="text_pole flex1" type="search" placeholder="搜索聊天记录…">
        <div id="select_chat_cross"></div>
      </div>
      <div class="chatBackupsList" hidden><div class="chatBackupsListToolbar">聊天备份</div>
        <div class="chatBackupsListItem"><div class="chatBackupsListItemName">灯塔旁的约定</div>
        <div class="chatBackupsListItemInfo">12/12  18:30</div></div></div>
      <div id="select_chat_div">${names.map(block).join('')}</div>
    </div></div>`);
  const q=s=>document.querySelector(s);
  q('#option_select_chat').onclick=()=>{q('#shadow_select_chat_popup').style.display='block'};
  q('#select_chat_cross').onclick=()=>{q('#shadow_select_chat_popup').style.display='none'};
  q('#select_chat_popup button.menu_button').onclick=()=>{
    const b=q('.chatBackupsList');b.hidden=!b.hidden;b.classList.toggle('open',!b.hidden);
  };
  if (!luker)return;
  q('#merge_chats_button').onclick=()=>{
    const dialog=document.createElement('dialog');
    dialog.className='popup wide_dialogue_popup vertical_scrolling_dialogue_popup';
    dialog.innerHTML=`<div class="popup-body"><div class="popup-content">
      <div class="cms-dialog"><h3>合并聊天</h3>
      <div class="cms-field"><label for="target">新存档名</label><input type="text" id="target" class="cms-target-name text_pole" value="海边日记"></div>
      <div class="cms-segments-list">${names.slice(2,4).map((n,i)=>`
        <div class="cms-segment-row">
          <div class="cms-segment-row-main"><span class="cms-drag-handle">⋮⋮</span>
           <span class="cms-segment-order">${i+1}</span><span class="cms-segment-name">${n}</span>
           <span class="cms-range-track">${'<span class="cms-track-cell included"></span>'.repeat(36)}</span>
           <span class="cms-segment-count">36/36</span><button class="cms-remove menu_button">×</button></div>
          <div class="cms-segment-row-trim">从<input type="number" class="cms-range-from text_pole" value="0">到
           <input type="number" class="cms-range-to text_pole" value="36"><button class="cms-use-all menu_button">使用全部</button></div>
        </div>`).join('')}</div>
      <div class="cms-footer-bar"><button class="cms-add-chat menu_button">＋ 添加聊天</button><span class="cms-total">共 72 条</span></div>
      <div class="cms-notice">合并内容将保存到新存档。</div>
      </div></div><div class="popup-controls flex-container"><button class="popup-button-ok menu_button">合并</button>
       <button class="popup-button-cancel menu_button">取消</button></div></div>`;
    document.body.append(dialog);
    dialog.querySelector('.popup-button-cancel').onclick=()=>dialog.close();
    dialog.showModal();
  };
}
