// Find the small surfaces inside open content, not only its outer frame.
// Measure the live paint twice. Paper grain and a solid fill look different,
// but both are edits to a shared style if the same marker replaces them.
() => {
 const clear=v=>!v||v==='transparent'||v==='rgba(0, 0, 0, 0)'||v.endsWith('/ 0)');
 const key=e=>e.localName+'.'+[...e.classList].filter(c=>!/^is-|^(active|on|cur|selected|open|disabled|off|collapsed|compact|has-|fa-)/.test(c)).slice(0,2).join('.');
 const visible=e=>e.getClientRects().length&&!e.closest('svg,script,style,iframe,pre,code,.mes_text,.stm-plugin-slot,[data-stn-native],[hidden],[inert]');
 const show=s=>s.display!=='none'&&s.visibility==='visible'&&s.opacity!=='0';
 const shape=s=>{
  const radius=Math.round(parseFloat(s.borderTopLeftRadius)||0);
  const edge=['Top','Left','Bottom','Right'].every(side=>parseFloat(s['border'+side+'Width'])>0&&!clear(s['border'+side+'Color']));
  const paint=!clear(s.backgroundColor)||s.backgroundImage!=='none'||s.borderImageSource!=='none';
  const shadow=s.boxShadow!=='none'&&s.boxShadow.replace(/rgba\([^)]*, 0\)[^,]*/g,'').trim()!=='';
  return [radius,+edge,+paint,+shadow];
 };
 const items=[];
 for(const el of document.querySelectorAll('body *')){
   if(!visible(el))continue;
   const style=getComputedStyle(el),r=el.getBoundingClientRect();
   if(!show(style)||r.width<7||r.height<7)continue;
   const special=el.matches('button,input,textarea,select,summary,[role],[data-stn-part],[data-stn-action],[data-stn-intent],[data-stn-frame]');
   for(const pseudo of ['', '::before','::after']){
     const s=pseudo?getComputedStyle(el,pseudo):style;
     if(pseudo&&(!show(s)||s.content==='none'||s.content==='normal'))continue;
     const base=shape(s);
     if(!base[1]&&!base[2]&&!base[3]&&(!special||pseudo))continue;
     items.push([el,pseudo,{id:key(el)+pseudo,parent:key(el.parentElement),role:el.getAttribute('role')||'',part:el.dataset.stnPart||'',action:el.dataset.stnAction||el.dataset.stnIntent||'',frame:el.dataset.stnFrame||'',
       on:el.matches(':checked,[aria-checked=true],[aria-pressed=true],[aria-current=page],[aria-expanded=true],[aria-selected=true],.is-active,.active,.is-current,.is-selected,.on'),base}]);
   }
 }
 const unique=new Map(),markers=new Map(),style=document.createElement('style');
 const paints=['tool','secondary','choice','selected','card','field','filter','option','option-on','badge','list','menu','dialog','row-highlight','check','check-on','danger','create','save','primary','section','float','notice','segment','writing','stats','item','chip'];
 const all=[...paints.map(t=>'ui-'+t),'brush','mark','switch-on','switch-off','search-frame','search-lens','check-art','ui-rule','ui-card-frame','ui-list-frame','ui-focus-frame','ui-inner-divider','ui-rail','ui-fold','ui-text','ui-move','ui-delete','ui-stop','ui-import','ui-export','ui-copy','ui-refresh','ui-organize','ui-rename','ui-add','ui-remove','ui-retry','ui-backup','ui-download','ui-upload'];
 const quiet='body *,body *::before,body *::after{transition:none!important}';
 style.textContent=quiet+'html:root,html:root body.stn-shell{--stn-ui-radius:0px!important;--stn-tool-radius:0px!important;--stn-ui-card-shadow:none!important;'+all.map((k,i)=>{
  const c='rgb(7, '+(i+1)+', 213)'; markers.set(c,k);
  const fill='linear-gradient('+c+','+c+')';
  return '--stn-'+k+':'+(k.endsWith('divider')?'2px solid '+c:k.endsWith('-frame')&&k.startsWith('ui-')?fill+' 1 / 1px':fill)+'!important';
 }).join(';')+'}';
 try{
  document.head.append(style);
  for(const [e,pseudo,row] of items){
    const s=getComputedStyle(e,pseudo||null);
    const css=[s.backgroundImage,s.borderImageSource,s.borderBottomColor].join(' ');
    row.tokens=[...new Set((css.match(/rgb\(7, \d+, 213\)/g)||[]).map(c=>markers.get(c)).filter(Boolean))];
    row.probe=shape(s);
    const id=JSON.stringify(row);
    if(!unique.has(id))unique.set(id,row);
  }
 }finally{style.textContent=quiet;void document.body.offsetWidth;style.remove()}
 return {nodes:[...unique.values()], openDetails:document.querySelectorAll('details[open]').length,
  controls:items.length,
  remainingExpanders:[...new Set([...document.querySelectorAll('[aria-expanded=false]:not([aria-haspopup])')].filter(visible).map(e=>key(e)+' in '+key(e.parentElement)))],
  remainingDetails:[...document.querySelectorAll('details:not(.st-pw-action-menu,[open])>summary')].filter(visible).length};
}
