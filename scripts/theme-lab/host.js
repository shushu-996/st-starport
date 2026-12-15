// Disposable fixtures. Never attach this script to a real account.
({pics,name,host}) => {
  window.fakeGlob=()=>({});
  localStorage.setItem('stn-left-mode','added');
  const noop=()=>{};
  const names=['林彻','贺明舒','沈知夏','陆屿','星海旅行团 · 纪念版','Nova','江屿','旅行日记'];
  const characters=names.map((name,i)=>({
    name,avatar:i+'.png',description:'旅行与日常',data:{name,creator:'星港',extensions:{},character_version:'测试版'},
    date_added:Date.now()-(i+4)*86400000,date_last_chat:Date.now()-(i+1)*86400000,
    chat:'11-25 19:39',tags:[],fav:i===0,first_mes:'晚上好！',
  }));
  const regex=['整理对话','段落格式','标记时间','消息排版','隐藏注释','人名替换'].map((scriptName,i)=>({
    id:String(i),scriptName,findRegex:'/test/g',replaceString:'',disabled:i%2===1,placement:[1],
  }));
  const c={
    extensionSettings:{regex},eventSource:{on:noop,off:noop,emit:noop},eventTypes:{},
    chatCompletionSettings:{preset_settings_openai:'日常叙事',chat_completion_source:'openai',openai_model:'示例模型'},
    chatId:'11-25 19:39',chatMetadata:{},chat:[{mes:'明天去海边走走吧。',name:names[0],is_user:false,send_date:'2026-12-09 @19h 39m 00s',extra:{token_count:18}}],
    getCurrentChatId:()=>'11-25 19:39',getRequestHeaders:()=>({}),getThumbnailUrl:(_,a)=>pics[(parseInt(a)||0)%pics.length],
    characters,characterId:0,groups:[],tags:[],tagMap:{},name1:'贺明舒',name2:'林彻',
    powerUserSettings:{theme:name,custom_css:'',personas:{'example.png':'贺明舒'},persona_descriptions:{'example.png':{description:'海边的夏天，喜欢拍照。'}},default_persona:'example.png'},
    themes:{list:()=>[name,'海边日记','纸上旅行'].map(name=>({name,source:'user',custom_css:'/* fixture */'}))},
    saveSettingsDebounced:noop,saveSettings:noop,mainApi:'openai',getTokenCountAsync:async()=>12,worldInfo:{},getContext:()=>c,
  };
  window.SillyTavern={getContext:()=>c};
  window.toastr={warning:noop,info:noop,error:noop,success:noop};
  window.TavernHelper={getScriptTrees:({type})=>type==='global'?[{id:'1',name:'阅读助手',type:'script',enabled:true,content:''}]:[]};
  if (host) {
    const doc=new DOMParser().parseFromString(host,'text/html');
    const shell=doc.querySelector('#sheld');
    shell.querySelectorAll('#chat > .mes:not([mesid="0"])').forEach(n=>n.remove());
    const floor=shell.querySelector('#chat > .mes');
    floor.classList.add('last_mes');
    floor.querySelector('.avatar img').src=pics[0];
    floor.querySelector('.name_text').textContent=names[0];
    floor.querySelector('.mes_text').textContent=c.chat[0].mes;
    floor.querySelector('.timestamp').textContent='19:39';
    shell.querySelectorAll('.mesIDDisplay,.timestamp,.tokenCounterDisplay').forEach(n=>n.textContent='');
    document.body.prepend(shell);
  }
  // Host snapshots omit transient portals. Reproduce their boundary and
  // positioning here. Content, colour and hover styles come from the cascade.
  window.hostPortal=which=>{
    const node=document.createElement('div');
    if(which==='toast'){
      node.id='toast-container';
      node.style.cssText='position:fixed;top:16px;left:5%;width:90%;z-index:2147483646';
      node.innerHTML='<div class="toast toast-info"><button class="toast-close-button">×</button><div class="toast-title">预设与世界书缝合管理</div><div class="toast-message">已整组停用该分组</div></div>';
    } else {
      const options=which==='options';
      node.id=options?'options':'extensionsMenu';
      node.style.cssText='position:fixed;display:flex;bottom:64px;left:12px;z-index:2147483646';
      const rows=options?['作者注释','CFG 比例','词符概率','保存检查点','转换为群聊','开始新聊天','关闭聊天','管理聊天文件','删除消息','当前聊天工具','重新生成','继续','压缩上下文']:['正则','脚本','扩展设置'];
      const icons=['pen','sliders','chart-pie','flag','users','comment','xmark','folder','trash-can','magnifying-glass','rotate','play','file-lines'];
      const item=(label,i)=>'<i class="fa-solid fa-'+(icons[i]||'gear')+'"></i><span>'+label+'</span>';
      node.innerHTML=options?'<div class="options-content">'+rows.map((n,i)=>'<a href="#" '+(i===8?'id="option_delete_mes"':'')+'>'+item(n,i)+'</a>').join('')+'</div>':
        '<div class="extension_container">'+rows.map((n,i)=>'<div>'+item(n,i)+'</div>').join('')+'</div>';
    }
    document.body.append(node);
    if(which!=='toast'){
      const anchor=document.getElementById(which==='options'?'options_button':'extensionsMenuButton');
      // The running host positions this popover above its trigger via Popper.
      node.style.bottom='auto';
      node.style.top=Math.max(6,Math.min(innerHeight-60,anchor.getBoundingClientRect().top)-node.offsetHeight-7)+'px';
    }
  };
}
