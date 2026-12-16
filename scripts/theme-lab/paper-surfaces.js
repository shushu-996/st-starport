// Offline review aid. Score painted controls against the actual ink/paper
// distance. Never export text, images, inline styles or account data.
(wideOnly=false) => {
  const canvas=document.createElement('canvas');
  canvas.width=canvas.height=1;
  const ctx=canvas.getContext('2d',{willReadFrequently:true});
  const pixels=new Map();
  function rgba(color) {
    if(pixels.has(color))return pixels.get(color);
    ctx.clearRect(0,0,1,1);
    ctx.fillStyle=color;ctx.fillRect(0,0,1,1);
    const rgb=Array.from(ctx.getImageData(0,0,1,1).data);
    pixels.set(color,rgb);
    return rgb;
  }
  const vars=getComputedStyle(document.body);
  const base=rgba(vars.getPropertyValue('--page-base')),ink=rgba(vars.getPropertyValue('--page-ink'));
  const distance=c=>Math.max(...[0,1,2].map(i=>Math.abs(c[i]-base[i])))*c[3]/255;
  const range=Math.max(1,distance(ink)),seen=new Map();
  const key=e=>[e.localName,...Array.from(e.classList).slice(0,3)].join('.');
  for(const e of document.querySelectorAll('body *')){
    if(e.closest('svg,template,script,style,.mes_text,pre,canvas,iframe,video'))continue;
    const b=e.getBoundingClientRect();
    if(b.width<13||b.height<10||b.width*b.height<280)continue;
    const cs=getComputedStyle(e);
    if(cs.visibility!=='visible'||Number(cs.opacity)===0)continue;
    const c=rgba(cs.backgroundColor);
    const tint=Math.round(distance(c)*100/range);
    if(wideOnly){
      // Opaque fills close to the paper colour can still erase all of its grain.
      if(c[3]<230 || cs.backgroundImage!=='none' || b.width<Math.min(275,innerWidth*.6) ||
         b.height<18 || !e.closest('.stn-sheet-body,.stn-panel,.stm-drawer-sheet'))continue;
    }else if(tint<=5)continue;
    const surface=key(e.parentElement)+' > '+key(e);
    const record={surface,size:[e.offsetWidth,e.offsetHeight],tint,color:c,
      state:e.getAttribute('aria-pressed')||e.getAttribute('aria-selected')||e.getAttribute('aria-expanded')||'',
      layer:cs.backgroundImage.includes('url(')?'image':cs.backgroundImage==='none'?'solid':'gradient'};
    if(!seen.has(surface)||seen.get(surface).tint<tint)seen.set(surface,record);
  }
  return [...seen.values()].sort((a,b)=>b.size[0]*b.size[1]-a.size[0]*a.size[1]);
}
