// Run only in the offline fixtures. Distinct, temporary gradients tell us which
// theme input actually wins the cascade, even inside portals and pseudo-elements.
() => {
 const keys = ['search-frame','search-lens','ui-filter','ui-field','ui-tool','ui-secondary','ui-choice',
   'ui-selected','ui-card','ui-row-highlight','mark','brush','switch-on','switch-off','dock-mark',
   'dock-marker','dock-track','hub-art','bookmark','divider','action-fill','ui-icon','ui-badge',
   'ui-dialog','ui-menu','ui-toolbar','ui-notice','ui-range','ui-check','ui-check-on','ui-rule',
   'ui-text','ui-option','ui-segment','ui-option-on','ui-list','ui-fold','ui-float','ui-radio','ui-radio-on','ui-stats','ui-danger','ui-create','check-star',
   'ui-save','ui-import','ui-export','ui-refresh','ui-move','ui-delete','ui-stop','ui-danger-strong','ui-stop-strong','ui-delete-strong',
   'ui-copy','ui-add','ui-remove','ui-upload','ui-download','ui-retry','ui-reset','ui-rename','ui-undo',
   'ui-check-action','ui-connect','ui-organize','ui-backup','ui-writing','ui-stats-divider','danger-ink','ui-check-edge','dock-paper','ui-section','check-art'];
 const named = new Map(keys.map((key,i)=>['rgb(7, '+(i+1)+', 213)',key]));
 const test = document.createElement('style');
 test.textContent = ':root, body.stn-shell{' + keys.map((key,i)=>{
   const color='rgb(7,'+(i+1)+',213)';
   const value=['danger-ink','ui-check-edge'].includes(key) ? color : 'linear-gradient('+color+','+color+')';
   return '--stn-'+key+':'+value+'!important';
 }).join(';') + '}body *,body *::before,body *::after{transition:none!important}';
 const signature = e=>e.localName+(e.id&&/^(?:st[nm_-]|sp-|mem-)/.test(e.id)?'#'+e.id.slice(0,55):'')+
   [...e.classList].slice(0,4).map(c=>'.'+c).join('');
 const all=[], seen=new Map();
 const shared=document.documentElement.matches('html[data-stn-template=paper][data-stn-controls=shared]') &&
   document.body.matches('body.stn-shell:is(.stn-compact,.stn-paper-desktop)');
 const scope='[data-stn-part=dialog],[data-stn-part=drawer],[data-stn-part=panel],[data-stn-part=menu],[data-stn-part=viewer],[data-stn-part=overlay],[data-stn-part=notice],[data-stn-part=float-tools],.stn-scope,.stn-sheet,.stn-panel,.stn-left,.stn-nav,.stn-home-gallery,.stn-asheet,.st-ps-window,.st-ps-flat-popover,.mem-window,#stm_pw_wardrobe_modal,.sp-compass,#stn-root,#stn-shell-root';
 const special='.stm-left-search>i,.stm-home-search>i,.stn-check-text,[data-stn-part],[data-stn-action],button,input,select,textarea,[role],summary,details,dialog,.stm-navb-head-wrap,.stn-switch>span,.st-ps-flat-switch,.stm-current-bottom>nav,.stm-resource-tabs,.stm-studio-dock,.stm-scope-tabs';
 const clear = v=>!v || v==='transparent'||v==='rgba(0, 0, 0, 0)'||v.endsWith('/ 0)');
 for(const e of document.querySelectorAll('body *')){
   if(e.closest('svg,script,style,template,iframe,pre,code,.mes_text,.stm-plugin-slot,[data-stn-native],[hidden]') || !e.getClientRects().length)continue;
   const base=getComputedStyle(e);
   if(base.visibility!=='visible'||base.opacity==='0')continue;
   const r=e.getBoundingClientRect();
   if(!r.width||!r.height)continue;
   const specialNode=e.matches(special);
   for(const pseudo of ['', '::before','::after']){
     const s=pseudo?getComputedStyle(e,pseudo):base;
     if(pseudo && (s.display==='none'||s.opacity==='0'||s.content==='none'||s.content==='normal'))continue;
     const w=Math.round(pseudo?parseFloat(s.width):r.width), h=Math.round(pseudo?parseFloat(s.height):r.height);
     const nonzero=v=>v!=='none' && v.replace(/rgba\([^)]*, 0\)[^,]*/g,'').trim()!=='';
     const shadow=nonzero(s.boxShadow)||nonzero(s.textShadow)||/drop-shadow|brightness/.test(s.filter);
     const border=['Top','Bottom','Left','Right'].every(k=>parseFloat(s['border'+k+'Width'])>0&&!clear(s['border'+k+'Color']));
     const bg=!clear(s.backgroundColor), art=s.backgroundImage!=='none';
     const radius=parseFloat(s.borderTopLeftRadius);
     const shape=w>=9&&h>=9&&(bg||art||border)&&radius>2
      ? ((s.borderTopLeftRadius.endsWith('%')?radius>=45:radius>=Math.min(w,h)*.44)?Math.abs(w-h)<4?'disc':'pill':'rounded')
      :border?'frame':'';
     if(!(shape||shadow||specialNode||e.hasAttribute('data-stn-bookmark')))continue;
     const parent=e.parentElement;
     const key=[signature(parent),signature(e)+pseudo,e.dataset.stnPart,e.dataset.stnAction,e.getAttribute('role'),
      e.matches(':checked,[aria-checked=true],[aria-selected=true],[aria-pressed=true],[aria-current=page],.active,.is-active,.on,.cur')?'on':'',
      e.getAttribute('type'),e.closest("[data-stn-part=search-box]")?"search-box":"",shape,shadow?'shadow':'',e.matches(':disabled')?'disabled':''].map(v=>v||'');
     const owner=e.closest(scope);
     const intent=e.dataset.stnIntent||'';
     const standalone=!!intent&&!e.matches('[data-stn-part=menu-item],[data-stn-part=option],[data-stn-part=list-row],[data-stn-part=artwork],[data-stn-part=menu]>button,[role^=menuitem],[role=switch],[role=tab],[role=checkbox],[role=radio],[data-stn-part=segments]>*');
     const strong=standalone&&e.matches('.stn-btn-danger,.st-ps-btn-danger,.primary,.is-primary,.filled,[data-stn-action=primary],[data-stn-emphasis=strong]')&&e.dataset.stnPart!=='icon';
     const record={key,intent,standalone,strong,shared,owner:owner?(owner.dataset.stnPart||signature(owner)):'',w,h,paint:bg?s.backgroundColor:'',art,visible:r.bottom>0&&r.top<innerHeight&&r.right>0&&r.left<innerWidth};
     all.push([e,pseudo,record]);
   }
 }
 try {
   document.head.append(test);
   for(const [e,pseudo,row] of all){
     const st=getComputedStyle(e,pseudo||null);
     const css=[st.backgroundImage,st.borderImageSource,st.backgroundColor,st.color,st.borderTopColor].join(' ');
     row.tokens=[...new Set((css.match(/rgb\(7, \d+, 213\)/g)||[]).map(v=>named.get(v)).filter(Boolean))];
     if(!row.tokens.length&&pseudo&&!row.key[8]&&!row.key[9]&&!row.art)continue;
     const hash=JSON.stringify([row.key,row.intent,row.strong,row.owner,row.tokens,row.paint,row.art]);
     const old=seen.get(hash);
     if(old){old.count++;old.visible ||= row.visible}
     else {row.count=1;seen.set(hash,row)}
   }
 } finally {
   // Flush the restored theme before re-enabling transitions. Otherwise
   // the diagnostic gradients can animate into the next screenshot.
   test.textContent='body,body *,body *::before,body *::after{transition:none!important}';
   void document.body.offsetWidth;
   test.remove()
 }
 return [...seen.values()];
}
