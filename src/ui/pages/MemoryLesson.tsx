import { useLayoutEffect, useRef, useState } from 'preact/hooks';
const titles = ["当前剧情","知情记录","角色档案","剧情时间树","伏笔与承诺","恢复快照","导入与备份","睡眠记忆整理","正文清洗与过滤","本轮注入预览","记忆召回","记忆注入与省流","重修总结","排除记忆楼层","撤销整理","记忆模型","生效范围","记忆提取与并发","故事时间戳","记录时机","召回设置怎么选？","总结间隔","提示词管理","LLM 召回","关系演变","补记缺失","召回明细","第一次记录"];
const films = [
  [["当前剧情","地点 · 旧灯塔","edit:编辑地点","发现地点记错了？点编辑。"],["保存修改","地点 · 码头","ok:已更新","下次发给 AI 的就是新地点。"]],
  [["查看知情记录","选择角色","tabs:角色 A|角色 B","切换角色，查看各自知道的事。"],["修改记录","消息来源 · 听说","edit:编辑来源","把误记的「亲眼看到」改为「听说」。"]],
  [["选择角色","角色档案","tap:亲身经历","想看这个角色经历过什么？点这里。"],["查看经历","第 12 楼 · 第一次见面","ok:找到对应楼层","楼层号能帮你找到当时的对话。"]],
  [["按时间找记录","第 12 楼 · 初次见面","tap:第 42 楼 · 再次见面","点开想修改的那一条。"],["修改事件","见面时间 · 上午","type:见面时间 · 下午","只改这次见面的记录。"]],
  [["伏笔与承诺","进行中 · 归还钥匙","tap:标记为已完成","延期或搁置仍算进行中。"],["已了结","已完成 · 归还钥匙","ok:已移出待办","取消或失败也收在这里，点编辑可补写结局原因。"]],
  [["恢复快照","当前档案 · 误删了旧信","tap:删除前的快照","选中误删之前保存的版本。"],["恢复快照","旧信和钥匙两条记录都在。","tap:确认恢复","恢复会把整份档案退回这个时间点。"],["剧情时间树","找到钥匙","ok:发现旧信","旧信回来了。聊天原文保持不变。"]],
  [["原存档 · 导入与备份","3 位人物　8 条事件","tap:导出星忆存档","先把这份档案导出为 JSON 文件。"],["新存档 · 导入星忆存档","选择刚保存的文件","tap:白沙岛.json","在目标存档里导入备份。"],["新存档 · 当前档案","3 位人物　8 条事件","ok:记忆已导入","导入的是星忆档案，聊天原文需要单独迁移。"]],
  [["睡眠记忆整理","每新增 40 楼 · 闲置 3 分钟","switch:闲置时自动整理","可以自己设置间隔。旧记忆积累够了，星忆才会整理。"],["手动整理","立即睡眠整理","tap:确认整理","手动整理会按需调用模型，取消就不会开始。"],["整理早期记忆","上岛|问路|找钥匙","merge:第 1 章 · 初到白沙岛","把零散的往事合起来，重复的内容只留一次。"],["剧情时间树","第 1 章 · 初到白沙岛","ok:最近的事件仍单独保留","点开章节还能回看这段经历。"]],
  [["AI 的回复","他收起了信。","tap:〈选项〉拆信 / 离开","下面是备选行动。你还没选，别让 AI 当成剧情。"],["正文清洗与过滤","他收起了信。","cut:〈选项〉拆信 / 离开","把「选项」加入去除规则，整理时就会跳过。"],["交给记忆模型","他收起了信。","ok:只记录已发生的事","原聊天里的选项还在。"]],
  [["AI 回复前","本轮聊天","tap:本轮注入预览","看看星忆准备发给 AI 什么。"],["预览内容","人物档案|近期事件|相关记忆","ok:检查本轮内容","发现记错了，就回对应档案修改。"]],
  [["隐藏旧楼，省下 Token","共 100 楼 · 每格 10 楼","hide:只发最近 20 楼原文","前 80 楼的原文，AI 看不到了。"],["你又提到备用钥匙","时间|备用钥匙|地点","find:找到钥匙的位置","回复前，星忆先查已记录的记忆。"],["发给 AI","最近 20 楼原文","ok:加上钥匙的位置","这就是记忆召回，不用重发前 80 楼。"]],
  [["记忆注入与省流","100 楼聊天 · 前 80 楼已记入档案","switch:自动隐藏已记录的旧楼","打开自动隐藏，示例中保留最近 20 楼。"],["保留最近 20 楼","每格代表 10 楼原文","hide:前 80 楼原文不再发送","隐藏旧楼能省下这部分原文占用的 Token。"],["本轮发给 AI","最近 20 楼原文 ＋ 相关记忆","ok:记忆已注入","召回负责找线索，注入把线索放进发给 AI 的消息。"]],
  [["重修总结","你把第 42 楼的“拆信”改成了“收信”。","tap:指定楼层范围","原文改过了，旧总结还记着拆信。"],["重修总结 · 指定范围","第 42 楼 至 第 42 楼","type:请留意，他没拆开信。","写下只对本次重修生效的叮嘱。"],["重修结果","原总结 · 他拆开了信。","ok:他收起信，尚未拆开。","星忆重新读了选中的原文，按新剧情更新总结。"]],
  [["排除记忆楼层","第 41 楼　主线剧情","tap:第 42 楼　整楼小剧场","整楼都是小剧场，就单独选中这一楼。"],["后续整理时","第 41 楼　主线剧情","cut:第 42 楼　小剧场","星忆跳过这楼，聊天原文仍然保留。"],["写入档案","第 41 楼　主线剧情","ok:跳过第 42 楼","如果小剧场和正文在同一楼，用正文过滤只去掉那一段。"]],
  [["整理后 · 剧情时间树","第 1 章　初到白沙岛","tap:恢复快照","整理后发现几条线索被合在一起了。"],["选择快照","最近一次 · 睡眠整理之后","tap:睡眠整理前","选整理前的版本并确认，整个档案都会回到那一刻。"],["恢复后的时间树","第 8 楼　乘船上岛","ok:第 12 楼　找到钥匙","原来的两条记录重新分开了。"]],
  [["记忆模型","当前 · 跟随聊天模型","tap:选择模型","先为星忆选一个负责整理剧情的模型。"],["选择已配置的连接","跟随聊天模型","tap:海岛手记 · 副 API","这里选已经配好的副 API。"],["记忆模型","聊天模型 → 生成正文","ok:海岛手记 → 整理记忆","以后切换聊天模型，星忆仍用这条连接。"]],
  [["生效范围","当前角色卡 · 跟随全局","switch:全局默认开启","全局开启后，跟随全局的卡都会使用星忆。"],["白沙岛 · 当前角色卡","全局默认开启","tabs:停用|跟随全局","只想在这张卡上关闭？单独选「停用」。"],["生效范围","白沙岛　已停用","ok:其他跟随全局的卡仍开启","选回「跟随全局」，这张卡就重新沿用全局开关。"]],
  [["记忆提取与并发","额外提示词 · 每次记录生效","type:别漏记双方约定的时间。","把希望每次都遵守的要求写在这里。"],["本次聊天","“明早七点，码头见。”","merge:约定 · 明早七点在码头见","整理剧情时，记忆模型会收到这条叮嘱。"],["多人同时提取","林岸|江澈|许禾","parallel:分别整理三人的经历","并发决定能同时处理多少个请求，需考虑 API 限额。"]],
  [["隐藏前文后","只剩下「明早八点」","cut:消息日期已隐藏","AI 很难判断「明早」是哪天。"],["记录故事时间","6 月 8 日 22 时","type:6 月 9 日 8 时 · 已过 10 小时","有了日期和时间，AI 更容易算对过去了多久。"],["故事时间戳","状态栏和摘要都没写时间？","switch:记录故事时间","建议打开，尤其是会隐藏旧楼时。"]],
  [["下一楼记","重新 Roll · 第 1 版换成第 2 版","type:你发出下一条消息","你发下一条消息后，星忆才会记下第 2 版。"],["立刻记录","AI 刚回完第 1 版","ok:已记下第 1 版","再 Roll，旧版本也已经记进去了。"],["仅手动","AI 已回复","tap:立即记录","点了才记。"]],
  [["先用默认设置","本地混合召回 · 已开启","find:备用钥匙 → 钥匙的位置","本地会结合人名、关键词和上下文查找。先试着聊，不用另外配接口。"],["换个说法就找不到？","你说「开门的东西放哪儿了？」","switch:外部语义向量 · Embedding","先确认档案里记过这件事。若经常换个说法就漏掉，可以配置向量服务，按意思找。"],["看本轮召回明细","旧信|备用钥匙|船票","find:钥匙的位置 · 相关度最高","混进太多无关内容，可提高相关性门槛或调小 Top K。门槛太高也会漏掉线索。"],["候选有了，次序不对？","钥匙的颜色|钥匙的位置|门锁","find:重排后 · 位置排到前面","重排（Rerank）给候选再打一次分，需要额外请求。找不到的记忆，重排也补不回来。"],["检索词太含糊？","你说「上次开门用的那个呢？」","type:开门、备用钥匙、存放地点…","向量模式下可让副模型先扩展检索词。它帮忙想搜什么，会多一次模型请求。"]],
  [["楼数怎么算？","第 21 楼　你说「我到啦。」","type:第 22 楼　AI 回「我来接你。」","一问一答，两条消息，通常就是 2 楼。"],["选 2 楼 · 每轮总结","第 21 楼 · 你　＋　第 22 楼 · AI","ok:这一轮单独记下来","每条有效的 AI 回复都会单独整理，更新快，调用也更频繁。"],["选 5 楼 · 以 AI 回复结尾","上次记到 20 楼。第 25 楼是你发言。","ok:第 26 楼定稿，先记 21 至 24 楼","第 25、26 楼这一问一答留到下批。5 楼是检查间隔，每批不一定恰好 5 条。"],["选 10 楼 · 通常约 5 轮","第 21 至 30 楼　你和 AI 轮流发言","merge:5 轮对话，一起总结","按默认的「下一楼记」，等你再发一句才整理这批。要临时提前记，点「立即记录」。"]],
  [["提示词管理","总结、睡眠整理、LLM 召回","tap:选择用途","每种用途都可以单独写要求。"],["完整提示词","内置模板 · 可直接编辑","type:记下未兑现的承诺。","修改模板时，保留原来的输出格式。"],["保存并使用","方案名称 · 可选","tap:保存并使用","下次总结时生效。点「恢复内置」可还原这项模板。"]],
  [["启用 LLM 召回","本地检索|候选记忆|副模型","find:副模型挑选相关记忆","需要独立副 API，可以不配向量。"],["同时启用向量","本地检索|向量检索|候选记忆","merge:副模型筛选结果","向量补充语义相近的记忆，再交给副模型筛选。"]],
  [["查看角色档案","选择两位角色","tap:关系演变","按时间看两人的关系怎么变了。"],["查看变化","第 12 楼 · 陌生人","ok:第 42 楼 · 朋友","点开记录，看关系变化的原因。"]],
  [["第 43–44 楼","人物和知情记录已保存。","tap:时间树待补","星忆自动重试后仍有遗漏时，进度会停在缺口前。"],["最近一次记录","人物记录不用再跑一遍。","tap:只补时间树","只请求缺失的部分，保留已经写好的记录。"],["剧情时间树","第 44 楼 · 林岸追问信的来历","ok:已记到第 44 楼","确认缺失部分补齐后，进度再往前走。"]],
  [["已发给 AI","第 22 楼 · 亲身经历","ok:补充发送 1 条","档案里已有的内容不会重复发送。"],["未发送的候选记忆","超过动态 Token 上限","cut:本轮未发送","展开明细，查看未发送原因和评分。"]],
  [["第一次记录","已经聊了几楼","tap:立即记录","不想等自动总结，可以先手动记一次。"],["查看结果","当前存档","ok:已记到第 12 楼","打开「最近一次记录」，看看记下了什么。"]]
];


const paths:Record<string,string>={
  lock:'M5 10H19V21H5ZM8 10V7a4 4 0 0 1 8 0V10M12 14v3',
  unlock:'M5 10H19V21H5ZM8 10V7a4 4 0 0 1 8 0M12 14v3',
  star:'M12 1Q13 11 23 12Q13 13 12 23Q11 13 1 12Q11 11 12 1Z',search:'M18 10a8 8 0 1 1-16 0 8 8 0 0 1 16 0M16 16l6 6',book:'M12 6Q7 3 2 5V20Q7 18 12 21Q17 18 22 20V5Q17 3 12 6V21',gear:'M3 6H9M14 6H21M3 18H14M19 18H21M14 6a2.5 2.5 0 1 1-5 0 2.5 2.5 0 0 1 5 0M19 18a2.5 2.5 0 1 1-5 0 2.5 2.5 0 0 1 5 0',more:'M4 12h.1M12 12h.1M20 12h.1',right:'M9 5l7 7-7 7',close:'M5 5l14 14M19 5L5 19',moon:'M20 15A9 9 0 0 1 9 3a9 9 0 1 0 11 12Z',edit:'M4 16L17 3l4 4L8 20l-5 1Z M14 6l4 4',help:'M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0M9 9a3 3 0 1 1 4 3q-1 .4-1 2M12 17h.1',plus:'M5 12H19M12 5V19',manage:'M3 4H9V10H3ZM15 4H21V10H15ZM3 15H9V21H3ZM15 15H21V21H15Z',clock:'M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0M12 6v6l4 2',repair:'M3 9a9 9 0 1 1 2 9M3 3v6h6',save:'M3 14v6h18v-6M12 3v12M7 10l5 5 5-5',upload:'M3 14v6h18v-6M12 15V3M7 8l5-5 5 5',copy:'M8 8h13v13H8ZM4 16H3V3h13v1',hide:'M3 3l18 18M3 12q8-14 18 0l-3 4M3 12q5 8 12 5',person:'M16 7a4 4 0 1 1-8 0 4 4 0 0 1 8 0M4 21q0-12 16-5l1 5Z',bars:'M4 19V9M12 19V4M20 19v-7',arrow:'M4 12h16M14 6l6 6-6 6',play:'M6 3L21 12L6 21Z',yes:'M4 12L9 17L20 6',trash:'M4 6H20 M9 6V3H15V6 M6 6L7 21H17L18 6 M10 10V17 M14 10V17'};
export function MemoryIcon({name}:{name:string}) {
  return <svg class="mem-symbol" aria-hidden="true" viewBox="0 0 24 24" stroke="currentColor"
    stroke-width={name==='more'?4:1.8} fill={name==='star'?'currentColor':'none'}
    stroke-linecap="round" stroke-linejoin="round"><path d={paths[name]}/></svg>;
}
export function MemoryHand(){
  return <svg class="clicker" aria-hidden="true" viewBox="0 0 36 42"><path d="M15 38C13 32 4 27 3 23Q2 18 7 20L12 24 7 6Q6 1 10 2Q12 2 13 6L16 16Q17 12 22 15Q25 12 28 16Q33 15 34 21L33 31 31 36Z" fill="white" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"/></svg>;
}

export function MemoryLesson({ids,label='看动画'}:{ids:number[];label?:string}) {
  const dialog=useRef<HTMLDialogElement>(null);
  const [subject,select]=useState(-1);
  const [frame,seek]=useState(0);
  const [playing,play]=useState(false);
  const [replay,restart]=useState(0);
  const controller=useRef<((playing:boolean)=>void)|null>(null);
  const movie=films[subject];
  const [title,body,action,caption]=movie?.[frame]??['','','',''];
  const kind=action.slice(0,action.indexOf(':'));
  const value=action.slice(kind.length+1);
  const touch=['tap','switch','edit','tabs'].includes(kind);
  const duration=Math.max(3300,caption.length*115+900);
  const last=frame===movie?.length-1;
  const [ended,end]=useState(false);
  function go(n:number){
    end(false);seek(n);restart(v=>v+1);play(true);
  }
  function start(id:number){select(id);go(0)}
  useLayoutEffect(()=>{
    if(!movie || !dialog.current?.open) return;
    const root=dialog.current;
    const film=root.querySelector<HTMLElement>('.mem-film')!;
    const target=film.querySelector<HTMLElement>('.piece')!;
    const animations:Animation[]=[];
    const reduced=matchMedia('(prefers-reduced-motion:reduce)').matches;
    function ani(el:Element|null,frames:Keyframe[],delay=0,len=500){
      if(!el)return;
      const x=el.animate(frames,{delay,duration:len,fill:'both',easing:'ease-in-out'});
      x.pause();animations.push(x);
    }
    ani(film,[{opacity:.25,transform:'translateX(17px)'},{opacity:1,transform:'none'}],0,340)
    if(touch){
    ani(film.querySelector('.clicker'),[{opacity:0,transform:'translate(15px,18px)'},{opacity:1,transform:'translate(-14px,-16px)',offset:.54},{transform:'translate(-14px,-16px) scale(.78)',offset:.7},{opacity:1,transform:'translate(-14px,-16px)',offset:.85},{opacity:0,transform:'translate(-12px,-10px)'}],420,1650)
    ani(target,[{transform:'scale(1)'},{transform:'scale(.95)'},{transform:'scale(1)'}],1370,390)
    if(kind==='tabs')ani(target.lastElementChild,[{background:'transparent'},{background:'var(--mem-card)',color:'var(--mem-blue)'}],1480,250)
    if(kind==='switch'){ani(target.querySelector('u'),[{transform:'none'},{transform:'translateX(14px)'}],1480,300);ani(target.querySelector('i'),[{background:'var(--mem-sub)'},{background:'var(--film-ok)'}],1480,250)}
    }else if(kind==='hide')film.querySelectorAll('i').forEach((x,i)=>{if(i<8)ani(x,[{opacity:1},{opacity:.12,transform:'scaleY(.3)'}],500+i*150,420)})
    else if(kind==='cut'){ani(target,[{opacity:1},{opacity:.5},{opacity:0,transform:'translateX(55px)'}],900,1500)}
    else if(kind!=='type'){
    film.querySelectorAll('.objects span').forEach((x,i)=>{let hit=kind==='find'&&i===1
    ani(x,[{transform:'none'},{background:'var(--mem-tint)',color:'var(--mem-blue)',transform:'translateY(-5px)'},{opacity:kind==='find' && !hit ? .25 : 1,transform:kind==='merge'?'translate('+((1-i)*45)+'px,28px) scale(.5)':'none'}],400+i*(kind==='parallel'?0:200),1100)})
    ani(target,[{transform:'translateY(-14px) scale(.88)',opacity:0},{transform:'none',opacity:1}],kind==='ok'?650:1580,550)}

    const mark=root.querySelectorAll<HTMLElement>('.mem-reel i')[frame];
    // The browser owns the timeline. On a busy Tavern page, composited
    // motion should not have to wait for JS to write every animation frame.
    const progress=mark.animate(
      [{transform:'scaleX(0)'},{transform:'scaleX(1)'}],
      {duration,fill:'both',easing:'linear'},
    );
    progress.pause();
    progress.currentTime=0;
    if(reduced)animations.forEach(x=>{x.currentTime=duration});
    const running=reduced?[progress]:[...animations,progress];
    let active=true, wanted=false, advanced=false;
    let typing:ReturnType<typeof setTimeout>|undefined;
    let written='';
    const canPlay=()=>active&&wanted&&!document.hidden;
    const stopTyping=()=>{clearTimeout(typing);typing=undefined};
    function typeText(){
      if(kind!=='type')return;
      const ms=typeof progress.currentTime==='number'?progress.currentTime:0;
      const count=Math.max(0,Math.floor((ms-400)/85));
      const next=reduced?value:value.slice(0,count);
      if(next!==written){target.textContent=next;written=next}
      if(canPlay()&&!reduced&&count<value.length&&ms<duration){
        typing=setTimeout(typeText,Math.max(12,400+(count+1)*85-ms));
      }
    }
    function finish(){
      if(!canPlay()||advanced)return;
      advanced=true;
      stopTyping();
      typeText();
      if(last){end(true);play(false)}else go(frame+1);
    }
    function sync(){
      stopTyping();
      if(canPlay()){
        if(progress.playState==='finished'){finish();return}
        running.forEach(x=>{if(x.playState!=='running'&&x.playState!=='finished')x.play()});
      }else{
        running.forEach(x=>{if(x.playState==='running')x.pause()});
      }
      typeText();
    }
    progress.finished.then(finish,()=>{});
    controller.current=(next:boolean)=>{wanted=next;sync()};
    document.addEventListener('visibilitychange',sync);
    return ()=>{
      active=false;
      controller.current=null;
      stopTyping();
      document.removeEventListener('visibilitychange',sync);
      running.forEach(x=>x.cancel());
      if(reduced)animations.forEach(x=>x.cancel());
    };
  },[subject,frame,replay]);
  useLayoutEffect(()=>{controller.current?.(playing)},[subject,frame,replay,playing]);
  const question=label==='?';
  return <>
    <button data-stn-part={question ? "icon" : undefined} data-stn-action={question ? undefined : "text"} type="button" class={question?'mem-help mem-question':'mem-help mem-play'} onClick={()=>{
      start(ids.length===1?ids[0]:-1);dialog.current?.showModal();
    }} aria-label={question?titles[ids[0]]+'讲解':label}>
      {question?'?':<><MemoryIcon name="play"/>{label.replace('▷ ','')}</>}
    </button>
    <dialog data-stn-part="dialog" ref={dialog} class="mem-mini" aria-label={titles[subject]||'模块讲解'}
      onKeyDown={e=>e.stopPropagation()} onClose={()=>{play(false);select(-1)}}>
      <div class="mem-mini-head"><b>{titles[subject]||'模块讲解'}</b>
        <button type="button" aria-label="关闭动画" onClick={()=>dialog.current?.close()}><MemoryIcon name="close"/></button>
      </div>
      {!movie?<div class="mem-catalog">{ids.map(id=><button type="button" key={id} onClick={()=>start(id)}><MemoryIcon name="play"/>{titles[id]}</button>)}</div>:
        <>
          <div class="mem-film-box">
            <div class="mem-film" key={replay}>
              <header><MemoryIcon name={kind==='find'?'search':kind==='hide'?'hide':kind==='merge'?'moon':'star'}/>{title}</header>
              {body.includes('|')?<div class="objects">{body.split('|').map(x=><span key={x}>{x}</span>)}</div>:<div>{body}</div>}
              <div class={'piece '+(kind==='switch'?'switcher':kind)}>
                {kind==='tabs'?value.split('|').reverse().map(x=><span key={x}>{x}</span>):
                 kind==='switch'?<>{value}<i><u/></i></>:
                 kind==='hide'?<><div class="mem-blocks">{Array.from({length:10},(_,i)=><i key={i}/>)}</div>{value}</>:
                 kind==='type'?null:<>{['ok','merge','parallel','find'].includes(kind)?<MemoryIcon name="yes"/>:touch?<MemoryIcon name={kind==='edit'?'edit':'right'}/>:null}{value}</>}
              </div>
              {touch && <MemoryHand/>}
            </div>
          </div>
          <div class="mem-sentence" aria-live="polite">{caption}</div>
          <div class="mem-reel">{movie.map((_,n)=><button type="button" key={n} aria-label={'看第 '+(n+1)+' 幕'} onClick={()=>go(n)}>
            <i style={{transform:'scaleX('+(n<frame?1:0)+')'}}/>
          </button>)}</div>
          <nav>
            <button type="button" disabled={!frame} onClick={()=>go(frame-1)}>上一幕</button>
            <button type="button" onClick={()=>ended?go(0):play(!playing)}>{ended?'重播':playing?'暂停':'继续'}</button>
            <button type="button" onClick={()=>last?dialog.current?.close():go(frame+1)}>{last?'完成':'下一幕'}</button>
          </nav>
          {subject===10&&<><button type="button" class="how" onClick={()=>start(20)}>▷ 这些设置怎么选？</button><button type="button" class="how" onClick={()=>start(23)}>▷ LLM 怎么挑记忆？</button></>}
          {ids.length>1?<button type="button" class="how" onClick={()=>start(-1)}>返回模块列表</button>:
            subject!==ids[0]&&<button type="button" class="how" onClick={()=>start(ids[0])}>返回{titles[ids[0]]}</button>}
        </>}
    </dialog>
  </>;
}
