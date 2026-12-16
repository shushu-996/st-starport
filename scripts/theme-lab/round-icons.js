// Review visible filled discs, including pseudo-elements. Keep palette swatches and status controls.
() => {
const review={};
for(const n of document.querySelectorAll('body *')){
  if(!n.getClientRects().length||n.closest('svg,template,iframe,pre,.mes_text,code'))continue;
  for(const pseudo of [null,'::before','::after']){
   const s=getComputedStyle(n,pseudo);
   if(pseudo&&['none','normal'].includes(s.content))continue;
   if(s.visibility!=='visible'||s.display==='none'||s.opacity==='0')continue;
   const w=parseFloat(s.width),h=parseFloat(s.height);
   if(!(w>=11&&h>=11&&Math.abs(w-h)<5&&parseFloat(s.borderRadius)>=Math.min(48,w/2-1)))continue;
   if(s.backgroundColor==='rgba(0, 0, 0, 0)'||s.backgroundImage.includes('url'))continue;
   review[n.parentElement.className+' > '+n.tagName+'.'+n.className+(pseudo||'')]=[w,s.backgroundColor];
  }
}
return review;
}
