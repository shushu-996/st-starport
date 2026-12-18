// Disposable fixtures. Never attach this script to a real account.
({pics,name,host,world,flavor,chatHost}) => {
  window.fakeGlob=()=>({});
  localStorage.setItem('stn-left-mode','added');
  const noop=()=>{};
  const names=['林彻','贺明舒','沈知夏','陆屿','星海旅行团 · 纪念版','贺明舒','江屿与晚风','旅行日记'];
  const characters=names.map((name,i)=>({
    name,avatar:i+'.png',description:'旅行与日常',data:{name,creator:'星港',extensions:{},character_version:'测试版'},
    date_added:Date.now()-(i+4)*86400000,date_last_chat:Date.now()-(i+1)*86400000,
    chat:'11-25 19:39',tags:[],fav:i===0,first_mes:'晚上好！',
  }));
  const regex=['整理对话','段落格式','标记时间','消息排版','隐藏注释','人名替换'].map((scriptName,i)=>({
    id:String(i),scriptName,findRegex:'/test/g',replaceString:'',disabled:i%2===1,placement:[1],
  }));
  characters[0].data.creator_notes='故事发生在夏天的海边小镇。清早去灯塔看船，傍晚沿着海边慢慢散步。';
  characters[0].data.extensions.world='海边小镇';
  characters[0].data.character_book={name:'海边小镇',entries:[{keys:['小镇'],content:'旧版描述'}]};
  const groups=['开场与身份','对话习惯','叙事视角','背景与时间','旅行记录','其他'];
  const prompts=groups.flatMap((label,i)=>['说明','例子','补充'].map((part,k)=>({
    identifier:'lab-'+i+'-'+k,name:label+' · '+part,role:'system',
    content:'沿着海岸慢慢走，风里有淡淡的盐味。'.repeat((i+1)*(k+1)),system_prompt:false,
  })));
  const preset={name:'日常叙事',prompts,
    prompt_order:[{character_id:100001,order:prompts.map(({identifier},i)=>({identifier,enabled:i%5!==1}))}],
    extensions:{luker:{prompt_groups:groups.map((name,i)=>({id:'group-'+i,name,
      identifiers:prompts.slice(i*3,i*3+3).map(p=>p.identifier)}))}},
  };
  const c={
    getPresetManager:()=>({getSelectedPresetName:()=>preset.name,
      getPresetList:()=>({presets:[preset,{name:'海边日记'},{name:'雨夜短篇'}],preset_names:{[preset.name]:0,'海边日记':1,'雨夜短篇':2}})}),
    getWorldInfoNames:()=>['海边小镇'],loadWorldInfo:async()=>world,
    extensionSettings:{regex},eventSource:{on:noop,off:noop,emit:noop},eventTypes:{},
    chatCompletionSettings:{...structuredClone(preset),preset_settings_openai:'日常叙事',chat_completion_source:'openai',openai_model:'示例模型'},
    chatId:'11-25 19:39',chatMetadata:{},chat:[{mes:'明天去海边走走吧。退潮以后，我们沿着礁石找贝壳，等暮色落下来，再去码头看看晚归的船。',name:names[0],is_user:false,send_date:'2026-12-09 @19h 39m 00s',extra:{token_count:18}}],
    getCurrentChatId:()=>'11-25 19:39',getRequestHeaders:()=>({}),getThumbnailUrl:(_,a)=>pics[(parseInt(a)||0)%pics.length],
    characters,characterId:0,groups:[],tags:[],tagMap:{},name1:'贺明舒',name2:'林彻',
    powerUserSettings:{theme:name,custom_css:'',personas:{'example.png':'贺明舒'},persona_descriptions:{'example.png':{description:'海边的夏天，喜欢拍照。'}},default_persona:'example.png'},
    themes:{list:()=>[name,'海边日记','纸上旅行'].map(name=>({name,source:'user',custom_css:'/* fixture */'}))},
    saveSettingsDebounced:noop,saveSettings:noop,mainApi:'openai',getTokenCountAsync:async text=>Math.ceil((text?.length||0)*.85),worldInfo:{},getContext:()=>c,
  };
  c.extensionSettings.connectionManager={selectedProfile:'demo-0',profiles:
    ['日常对话 · 测试连接','海边小镇','故事草稿','旅行记录 • 长名称换行示例','短篇故事'].map((name,i)=>({
      id:'demo-'+i,name,api:'openai',mode:'cc',model:'示例模型 '+(i+1),
    }))};
  if(flavor==='luker')c.extensionSettings.connectionManager.profiles.push(
    {id:'demo-embed',name:'语义索引',mode:'embed',source:'openai',model:'嵌入示例'},
    {id:'demo-rerank',name:'召回整理',mode:'rerank',source:'cohere',model:'重排序示例'});
  window.SillyTavern={getContext:()=>c};
  window.toastr={warning:noop,info:noop,error:noop,success:noop};
  window.TavernHelper={getScriptTrees:({type})=>type==='global'?[{id:'1',name:'阅读助手',type:'script',enabled:true,content:''}]:[]};
  const mountChat=markup=>{
    if(document.getElementById('sheld'))return;
    const doc=new DOMParser().parseFromString(markup,'text/html');
    const shell=doc.querySelector('#sheld');
    shell.querySelectorAll('#chat > .mes:not([mesid="0"])').forEach(n=>n.remove());
    const floor=shell.querySelector('#chat > .mes');
    floor.classList.add('last_mes');
    floor.querySelector('.avatar img').src=pics[0];
    floor.querySelector('.name_text').textContent=names[0];
    floor.querySelector('.mes_text').textContent=c.chat[0].mes;
    floor.querySelector('.timestamp').textContent='19:39';
    shell.querySelectorAll('.mesIDDisplay,.timestamp,.tokenCounterDisplay').forEach(n=>n.textContent='');
    // Native preview inputs are inert. Enable this one in the offline lab
    // so focus, input events and keyboard-height resizes exercise the pet.
    shell.querySelector('#send_textarea').removeAttribute('inert');
    document.body.prepend(shell);
    window.hostDrawers=()=>{
      const holder=doc.querySelector('#top-settings-holder');
      holder.querySelectorAll('img').forEach((im,i)=>im.src=pics[i%pics.length]);
      document.body.prepend(holder);
    };
  }
  if(host)mountChat(host);
  if(chatHost)window.mountLabChat=()=>mountChat(chatHost);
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
