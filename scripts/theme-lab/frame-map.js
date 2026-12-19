// Inspect actual paint, including rows below the fold, without collecting
// account text, input values, images or URLs. Runs in the offline lab only.
() => {
 const skip='[hidden],[data-stn-native],.stm-plugin-slot,.mes_text,svg,canvas,iframe,template,[data-stn-part=viewer],.img_enlarged_container';
 const hosts='[data-stn-frame],#stn-shell-root,.stn-scope,.stn-panel,.stn-asheet,.stn-left,.stn-home-gallery,.stm-home-gallery,.stm-gtab-drawer,.stm-drawer-sheet,.stn-menu-portal,.stm-current-sheet,.st-ps-window,.st-ps-async-dialog,.stm-mem-root,.stm-para-sheet,.stm-catalog-sheet,.stn-float-menu,.stm-rsp-modal,dialog,[data-stn-part=card],[data-stn-part=group],[data-stn-part=menu],[data-stn-part=panel],[data-stn-part=drawer],[data-stn-part=dialog]';
 const label=e=>e&&([...e.classList].find(k=>/^(?:st[nm-]|sp-|mem-|ms-|ff-|bb-|stmb-)/.test(k))||e.localName);
 const optedIn=document.body.matches('.stn-shell:is(.stn-compact,.stn-paper-desktop)') &&
   document.documentElement.matches('[data-stn-template=paper][data-stn-controls=shared]');
 const found=[], framed=new Map(), entries=new Map(), sides=['Top','Right','Bottom','Left'];
 const widths=css=>{
   const [t,r=t,b=t,l=r]=css.borderImageWidth.split(' ');
   return [t,r,b,l].map((x,i)=>x==='auto'?1:parseFloat(x)*(/[^\d.]/.test(x)?1:parseFloat(css['border'+sides[i]+'Width'])));
 };
 const tokenNames=['card','focus','list','section','stats','dock'];
 const property=k=>k==='dock'?'--stn-dock-frame':'--stn-ui-'+k+'-frame';
 const images=new Map(), probe=document.createElement('div');
 probe.style.cssText='position:fixed;visibility:hidden;pointer-events:none';
 document.body.append(probe);
 try {
   for(const key of [...tokenNames.map(property),'--page-outline','--page-focus-outline']){
     probe.style.borderImage='var('+key+',none)';
     const src=getComputedStyle(probe).borderImageSource;
     if(src!=='none'&&!images.has(src)) images.set(src,key);
   }
 } finally { probe.remove(); }
 for(const e of document.querySelectorAll('body *')){
  if(e.closest(skip)||!e.closest(hosts)||!e.getClientRects().length)continue;
  const r=e.getBoundingClientRect();
  if(r.width<36||r.height<15)continue;
  const s=getComputedStyle(e);
  if(s.visibility==='hidden'||s.opacity==='0')continue;
  const art=s.borderImageSource!=='none';
  const edges=sides.map(k=>parseFloat(s['border'+k+'Width'])>.1&&s['border'+k+'Style']!=='none'&&
    s['border'+k+'Color']!=='rgba(0, 0, 0, 0)'&&!s['border'+k+'Color'].endsWith(' / 0)')?s['border'+k+'Style']:'');
  const n=edges.filter(Boolean).length;
  const isControl=e.matches('button,summary,input,textarea,select,[role=button],[role=option],[role=tab],[role=checkbox],[role=switch],label,[data-stn-part=field],[data-stn-part=filter],[data-stn-part=search-box]');
  const part=e.dataset.stnPart||'', owner=e.dataset.stnFrame;
  const box=/-(?:card|list|dialog|topbar|section|drawer|summary|window|modal|filters|tools|bar|fold|sheet|panel|frame|note|body|box|group|editor|picker|record|scene|options|preview|info|item|row|wrapper|wrap|pane)$/.test(label(e))||['card','group','dialog','menu','panel','subsection','drawer','stats','dock'].includes(part);
  if(!art&&n<2&&!box&&!owner)continue;
  const style=art?(images.get(s.borderImageSource)||(/gradient/.test(s.borderImageSource)?'rule':'illustration')):n>=2?(edges.some(x=>x==='dashed'||x==='dotted')?'dashed':'plain'):'open';
  const info={key:label(e),parent:label(e.parentElement),part,tag:e.localName,style,edges:edges.map(x=>x?1:0).join(''),control:isControl,w:Math.round(r.width),h:Math.round(r.height)};
  if(art)info.slice=s.borderImageWidth;
  if(owner)info.owner=owner;
  found.push(info);
  if(!optedIn||e.closest('dialog.popup')||e.matches('img,code,.stm-fate-solo-cover,[role=alert],[data-stn-part=artwork],.is-drop-into,.is-drop-before,.is-drop-after,.is-dragging'))continue;
  if(part==='dock'&&e.closest('.stn-sheet-main')&&document.body.classList.contains('stn-compact')&&
     ['fixed','absolute'].includes(s.position)&&s.pointerEvents!=='none'&&
     (r.bottom<=0||r.top>=innerHeight||r.right<=0||r.left>=innerWidth))info.issue='浮动导航落在视口外';
  const painted=art?widths(s).map(x=>x>0):edges.map(Boolean);
  const frame=art||n>=3;
  if(!owner&&part==='card'&&e.parentElement?.dataset.stnPart==='group')info.embedded=true;
  entries.set(e,{info,painted,rect:r,src:s.borderImageSource});
  if((owner==='none'||part==='subsection'||info.embedded)&&frame)info.issue='布局层重复画框';
  if(frame){
   for(let p=e.parentElement;p&&p!==document.body;p=p.parentElement){
    const f=framed.get(p);if(!f)continue;
    const gaps=[r.top-f.rect.top,f.rect.right-r.right,f.rect.bottom-r.bottom,r.left-f.rect.left].map(Math.round);
    if(gaps.some((x,i)=>painted[i]&&f.painted[i]&&x>=-1&&x<4)&&gaps.every(x=>x>=-1)&&r.width>f.rect.width*.55){
     info.touches=label(p);info.gaps=gaps;
    }
    break;
   }
   framed.set(e,{rect:r,painted});
  }
 }
 if(!optedIn)return found;
 // Measure which property actually wins. A plain border or an intentionally
 // open theme must pass, while a page-local copy of the very same art must fail.
 const test=document.createElement('style');
 test.textContent='body.stn-shell{'+tokenNames.map((k,i)=>property(k)+':linear-gradient(rgb(3,'+(41+i)+',88),#fff) 1 / 1px!important').join(';')+'}';
 document.head.append(test);
 try {
   for(const [e,{info}] of entries){
     const source=getComputedStyle(e).borderImageSource;
     let key=tokenNames.find((k,i)=>source.includes('rgb(3, '+(41+i)+', 88)'));
     // A deliberately open section may set the shared frame token to none
     // locally. Verify its actual binding by probing at that scope as well.
     if(!key && info.style==='open' && ['dialog','card','group'].includes(info.part) &&
         getComputedStyle(e).getPropertyValue(property('card')).trim()==='none'){
       const token=property('card'),saved=e.getAttribute('style');
       try{
         e.style.setProperty(token,'linear-gradient(rgb(7, 43, 89),#fff) 1 / 1px','important');
         if(getComputedStyle(e).borderImageSource.includes('rgb(7, 43, 89)'))key='card';
       }finally{
         if(saved===null)e.removeAttribute('style');
         else e.setAttribute('style',saved);
       }
     }
     if(key)info.channel=key;
     const {owner,part}=info;
     if(owner==='none'||part==='subsection'||info.embedded){
       if(key)info.issue='布局层误接外框';
     }else if(owner==='head'||owner==='body'){
       if(key!=='list')info.issue='分段未接公共列表外框';
     }else if(owner==='section'){
       if(key!=='section')info.issue='分区未接公共外框';
     }else if(owner==='focus'){
       if(key!=='focus')info.issue='重点卡未接重点外框';
     }else if(owner==='card'||(!owner&&(['card','group','dialog'].includes(part)||part==='menu'&&e.role!=='listbox'))){
       if(!['card','focus','section'].includes(key))info.issue='未接公共外框';
     }
     if(!key&&part!=='dock'&&info.style==='plain'&&info.edges.replaceAll('0','').length>=3&&info.w>=70&&info.h>=35&&
        (!info.control||owner||part==='card'||e.localName==='article'))info.issue='未归类的普通实线外框';
     if(info.touches&&part!=='field'&&!info.control)info.issue='相邻外框重叠';
   }
 } finally {test.remove()}
 // Pair visible segments by document order, including wrappers and scroll
 // containers. No list of page names is needed when a new split view is added.
 const heads=[];
 for(const item of entries.values()){
   const {info,rect:z}=item;
   if(info.owner==='head')heads.push(item);
   if(info.owner!=='body')continue;
   const upper=heads.pop();
   if(!upper){info.issue='缺少上半框';continue}
   const {rect:a,info:top}=upper;
   top.join=[z.left-a.left,z.right-a.right,z.top-a.bottom].map(x=>Math.round(x*100)/100);
   if(top.join.some(x=>Math.abs(x)>1))top.issue='上下框错位';
   if(upper.src!==item.src||upper.painted[2]||item.painted[0]||
      upper.painted[1]!==item.painted[1]||upper.painted[3]!==item.painted[3]||
      (item.src!=='none'&&upper.painted.some(Boolean)!==item.painted.some(Boolean))){
     top.issue='上下框笔触或切片不一致';
   }
 }
 for(const h of heads)h.info.issue='缺少下半框';
 return found;
}
