// Original Starport print plates. Templates contain only static art, never chat input.
let stock, printIndex=0;
export function grain(){
 if(!stock){

 const c=document.createElement('canvas'),w=160;c.width=c.height=w;
 const g=c.getContext('2d'),im=g.createImageData(w,w);let seed=137;
 const rnd=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
 const h=Float32Array.from({length:w*w},()=>rnd()-.5);
 for(let n=0;n<h.length;n++){
  const at=(x,y)=>h[(n+x+y*w+h.length)%h.length];
  const v=203+72*at(0,0)+48*at(1,0)+22*at(0,1)-45*at(-1,-1)-37*at(-2,-1);
  im.data.set([v,v,v,255],n*4)
 }
 g.putImageData(im,0,0);
 for(let i=0;i<600;i++){let x=rnd()*w,y=rnd()*w;g.beginPath();g.moveTo(x,y);g.lineTo(x+1+8*rnd(),y+5*rnd()-2.5);g.strokeStyle=rnd()>.5?'#fff3':'#1113';g.lineWidth=.3+rnd()*.7;g.stroke()}
 stock=c.toDataURL('image/webp',.78);
 }
 return stock
}
function press(red,no='',clock=''){
 const id='press'+(++printIndex),r=red;
 const border=r?'M34 1 H966 A33 33 0 0 0 999 34 V547 A28 28 0 0 0 999 603 V656 A33 33 0 0 0 966 689 H34 A33 33 0 0 0 1 656 V603 A28 28 0 0 0 1 547 V34 A33 33 0 0 0 34 1Z':'M32 1 H740 A30 30 0 0 0 800 1 H968 Q999 1 999 33 V657 Q999 689 967 689 H798 A28 28 0 0 0 742 689 H32 Q1 689 1 657 V33 Q1 1 32 1Z';
 const photo=r?'M49 27 H951 Q957 41 972 47 V527 H29 V47 Q43 41 49 27Z':'M35 23 H739 L755 37 V654 L739 668 H35 Q20 668 20 653 V38 Q20 23 35 23Z';
 let bars='',x=810,z=0;
 while(x<969){let b=[3,1.6,4.2,2.5,1.5,3,2,4,1,2.6,3.8][z%11];bars+='<rect y="410" height="46" x="'+x+'" width="'+b+'"/>';x+=b+[2,3.6,2.8,1.7,2.1][z%5];z++}
 const ink=r?'#801d17':'#485e43';
 const lettering=r?`
 <path d="M16 533 V43 A43 43 0 0 0 44 14 H956 A43 43 0 0 0 985 43 V533 Q974 536 972 542 M16 533 Q26 536 29 542 M16 617 V648 A43 43 0 0 1 44 675 H956 A43 43 0 0 1 985 648 V617" stroke-width="2" fill="none" stroke="currentColor"/>
 <path d="M417 566V647M671 566V647M822 635L858 576" stroke="currentColor" stroke-width="1.45" fill="none"/>
 <text x="212" y="626" font-size="61" font-style="italic" textLength="299" lengthAdjust="spacingAndGlyphs">PREMIÈRE</text>
 <path d="M476 585Q477 603 494 604Q477 605 476 623Q474 605 457 604Q474 602 476 585"/>
 <g font-family="Georgia,serif" font-size="16" font-weight="bold" letter-spacing="3.4" text-anchor="start"><text x="512" y="599">STARPORT</text><text x="512" y="621">CINEMA</text></g>
 <text class="tn" x="757" y="638" font-style="italic" font-size="109" letter-spacing="-6" textLength="102" lengthAdjust="spacingAndGlyphs">${no}</text>
 <text class="tt" x="907" y="616" font-family="Georgia,serif" font-size="30" textLength="78" lengthAdjust="spacingAndGlyphs">${clock}</text>
 `:`
 <text x="890" y="80" font-size="23" letter-spacing="5" textLength="163" lengthAdjust="spacingAndGlyphs">PREMIÈRE</text>
 <path d="M865 112H913 M865 302H913" stroke="currentColor" stroke-width="2"/>
 <text class="tn" x="884" y="258" font-size="152" font-style="italic" letter-spacing="-8" textLength="142" lengthAdjust="spacingAndGlyphs">${no}</text>
 <text class="tt" x="890" y="364" font-size="37" letter-spacing="3.2" textLength="117" lengthAdjust="spacingAndGlyphs">${clock}</text>
 ${bars}`;
 const punch=r?'M38 541H965':'M772 38V655';
 return `<svg class="press" data-red="${+r}" viewBox="0 0 1000 690" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="${r?'红樱':'青豆首映票'}">
 <defs>
 <path id="${id}edge" d="${border}"/>
 <clipPath id="${id}mask"><path d="${border}"/></clipPath>
 <clipPath id="${id}cut"><path d="${photo}"/></clipPath>
 <linearGradient id="${id}paper" x2=".24" y2="1"><stop stop-color="${r?'#f9efe6':'#e1e5d4'}"/><stop offset=".52" stop-color="${r?'#f7ede4':'#dfe5d2'}"/><stop offset="1" stop-color="${r?'#f6e7db':'#dce2ce'}"/></linearGradient>
 <linearGradient id="${id}lip" x2="0" y2="1"><stop stop-color="#fff" stop-opacity=".95"/><stop offset=".16" stop-color="#fff" stop-opacity=".46"/><stop offset=".8" stop-color="#665339" stop-opacity=".1"/><stop offset="1" stop-color="#58482e" stop-opacity=".4"/></linearGradient>
 <pattern id="${id}p" width="405" height="405" patternUnits="userSpaceOnUse"><image href="${stock}" width="405" height="405"/></pattern>
 <path id="${id}top" d="M827 584A62 62 0 0 1 951 584"/>
 <path id="${id}low" d="M818 582A71 71 0 0 0 960 582"/>
 <g id="${id}stamp" text-anchor="middle" font-family="Georgia,serif" font-size="20" font-weight="bold" letter-spacing="3.1">
 <circle cx="889" cy="582" r="83" fill="none" stroke="currentColor" stroke-width="2.6"/>
 <text><textPath href="#${id}top" startOffset="50%">STARPORT</textPath></text>
 <text><textPath href="#${id}low" startOffset="50%">CINEMA</textPath></text>
 <path d="M889 554Q891 580 917 582Q891 584 889 610Q887 584 861 582Q887 580 889 554"/>
 </g>
 </defs>
 <g clip-path="url(#${id}mask)">
 <use href="#${id}edge" fill="url(#${id}paper)"/>
 <g font-family="Times New Roman,serif" text-anchor="middle" fill="${ink}" color="${ink}" class="letterpress">${lettering}</g>
 ${r?'':`<g class="emboss"><use href="#${id}stamp" color="#ffffee" fill="#ffffee" transform="translate(1.5 1.9)" opacity=".95"/><use href="#${id}stamp" color="#666e53" fill="#747d5e" transform="translate(-.5 -.55)" opacity=".54"/><use href="#${id}stamp" color="#dfe5d2" fill="#dfe5d2" transform="translate(.45 .54)" opacity=".72"/></g>`}
 <path stroke="#fffefa" stroke-width="5" stroke-dasharray=".5 9.2" stroke-linecap="round" fill="none" d="${punch}" transform="translate(1.1 1.7)"/>
 <path stroke="${r?'#734839':'#5c634f'}" stroke-width="${r?3.9:3.4}" stroke-dasharray="${r?'.7 9.0':'1.4 8.3'}" stroke-linecap="round" fill="none" d="${punch}"/>
 <use class="fibre" href="#${id}edge" fill="url(#${id}p)" opacity=".17"/>
 <use href="#${id}edge" stroke="url(#${id}lip)" stroke-width="5" fill="none"/>
 <g clip-path="url(#${id}cut)"><image class="printPhoto" x="${r?29:20}" y="${r?-112:14}" width="${r?943:735}" height="${r?943:735}"  preserveAspectRatio="none"/></g>
 <path d="${photo}" fill="none" stroke="#34221c" stroke-opacity=".18" stroke-width="1.3"/>
 </g></svg>`
}
function smallPress(r){
 const id='strip'+(++printIndex);
 const edge=r?'M24 1H786Q803 26 820 1H976Q978 22 999 24V226Q978 228 976 249H820Q803 224 786 249H24Q22 228 1 226V24Q22 22 24 1Z':'M21 1H783A18 18 0 0 0 819 1H979Q999 1 999 22V228Q999 249 979 249H819A18 18 0 0 0 783 249H21Q1 249 1 228V22Q1 1 21 1Z';
 const photo=r?'M34 17H377Q388 17 388 28V222Q388 233 377 233H34Q28 222 17 217V33Q28 28 34 17Z':'M24 15H377Q388 15 388 26V224Q388 235 377 235H24Q14 235 14 225V25Q14 15 24 15Z';
 const ink=r?'#801d17':'#485e43';
 let bars='';for(let x=831,n=0;x<973;n++){let w=[2,4,1.8,2.9,4,1.4,1.7][n%7];bars+='<rect x="'+x+'" y="170" width="'+w+'" height="32"/>';x+=w+[2,2.7,1.6,2,3.8][n%5]}
 return `<svg viewBox="0 0 1000 250" class="press smallPress" data-small="1" data-red="${+r}" role="img" aria-label="${r?'红樱':'青豆'}横票">
 <defs><path id="${id}edge" d="${edge}"/><clipPath id="${id}clip"><path d="${photo}"/></clipPath>
 <linearGradient id="${id}paper" x2=".24" y2="1"><stop stop-color="${r?'#f9efe6':'#e1e5d4'}"/><stop offset=".52" stop-color="${r?'#f7ede4':'#dfe5d2'}"/><stop offset="1" stop-color="${r?'#f6e7db':'#dce2ce'}"/></linearGradient>
 <linearGradient id="${id}rim" x2="0" y2="1"><stop stop-color="white"/><stop offset=".3" stop-color="#fff5"/><stop offset=".93" stop-color="#826f5122"/><stop offset="1" stop-color="#72583377"/></linearGradient>
 <pattern id="${id}p" width="580" height="580" patternUnits="userSpaceOnUse"><image href="${stock}" width="580" height="580"/></pattern></defs>
 <use href="#${id}edge" fill="url(#${id}paper)" stroke="url(#${id}rim)" stroke-width="2.5"/>
 <g color="${ink}" fill="currentColor" font-family="Georgia,serif" class="letterpress">
 ${r?'<path d="M30 10H785Q803 31 821 10H970Q976 24 990 30V220Q976 226 970 240H821Q803 219 785 240H30Q24 226 10 220V30Q24 24 30 10Z" fill="none" stroke="currentColor" stroke-width="1.8"/>':''}
 <text x="418" y="62" class="en" font-size="24" letter-spacing="6" textLength="183" lengthAdjust="spacingAndGlyphs">PREMIÈRE</text>
 <text x="415" y="143" font-size="62" font-weight="600" font-family="Noto Serif SC,Songti SC,SimSun,serif" letter-spacing="6"></text>
 <text x="418" y="197" font-size="27" letter-spacing="1.8" textLength="304" lengthAdjust="spacingAndGlyphs"></text>
 <text class="tn" x="898" y="125" font-style="italic" font-family="Times New Roman,serif" font-size="108" text-anchor="middle" letter-spacing="-5" textLength="101" lengthAdjust="spacingAndGlyphs"></text>
 ${r?'<path d="M900 161Q901 177 917 178Q901 179 900 195Q899 179 883 178Q899 177 900 161"/>':bars}
 </g>
 <path d="M802 25V225" stroke="#fffd" stroke-width="4.4" stroke-dasharray="1 8" stroke-linecap="round" transform="translate(1.2 1.6)"/>
 <path d="M802 25V225" stroke="${r?'#a77c68':'#707964'}" stroke-width="3" stroke-dasharray="1 8" stroke-linecap="round"/>
 <use href="#${id}edge" class="fibre" fill="url(#${id}p)" opacity=".18"/>
 <g clip-path="url(#${id}clip)"><image class="printPhoto"  width="374" height="374" preserveAspectRatio="none"/></g></svg>`
}
function cropTicket(el,ratio,zoom=1,x=.5,y=.30){
 const red=el.dataset.red==='1',[l,t,w,h]=el.dataset.small?(red?[17,17,371,216]:[14,15,374,220]):red?[29,27,943,500]:[20,23,735,645];
  const W=Math.max(w,h*ratio)*zoom,H=W/ratio,im=el.querySelector('.printPhoto');
 for(const [key,value] of Object.entries({x:l+(w-W)*x,y:t+(h-H)*y,width:W,height:H}))im.setAttribute(key,value)
}

const side='<span class="letter">A</span>',num='<span class="num"></span>';
const pic='<div class="portrait"><img alt=""></div>';
const records=[null,
`<div class="frame pull"><div class="groove"></div><div class="sleeve">${pic}<footer><i class="labelmark"></i><em class="en"></em><b class="foilrule"></b><small class="en"></small><span class="edition">${side} · ${num}</span></footer></div></div>`,
`<div class="frame folio"><div class="disc"></div><div class="linen"><i class="spark"></i><em class="en imprint"></em><b>${num}</b></div>${pic}
<svg class="engraving" viewBox="0 0 1000 450" preserveAspectRatio="none" fill="none" stroke="currentColor" aria-hidden="true">
<g stroke-linecap="round" stroke-linejoin="round">
 <path class="edge" d="M11 12H821 A168 168 0 0 1 989 180V437M11 424H975M11 438H975" stroke-width="1.85"/>
 <path class="delicate" d="M11 431H975" stroke-width="1.2" opacity=".68"/>
 <g stroke-width="1.4" stroke="#dab580">
  <path opacity=".45" d="M684 144A300 292 0 0 1 970 421"/>
  <path opacity=".32" d="M684 205A238 231 0 0 1 908 421"/>
  <path opacity=".53" d="M684 314A125 121 0 0 1 795 421"/>
  <path class="delicate" d="M684 152A292 284 0 0 1 962 421M684 322A117 113 0 0 1 787 421" opacity=".18"/>
 </g>
 <g transform="translate(829 49)" fill="currentColor" stroke="none">
  <path d="M0 -15C1 -4 4 -1 14 0C4 1 1 4 0 15C-1 4 -4 1 -14 0C-4 -1 -1 -4 0 -15Z"/>
  <path d="M-55 0L-20 -1V1Z M55 0L20 -1V1Z" opacity=".89"/>
  <g class="monogram" transform="translate(0 10) scale(.86)">
   <path class="plate-a" fill-rule="evenodd" d="M-33 83V80.5C-26 80-24 77-21 70L-1 21H2.3L24.5 74C26.7 79 28.5 80 34 80.5V83H6V80.5C14 80 15 78.6 12.8 73L8.1 61.3H-13.5L-17.5 72C-19.9 78.1-17.4 80-10.5 80.5V83Z M-12 57.5H6.6L-2.7 34.5Z"/>
   <path class="plate-b" transform="scale(-1 1)" fill-rule="evenodd" d="M-28 22H1C16 22 24 27 24 36.5C24 44 18 49 9 51V51.6C20 52.5 28 57.3 28 66C28 78.4 16.6 83 1 83H-28V80.5C-20 80-19 79-19 73V32C-19 26-20 25-28 24.5Z M-8.4 25.5V49.7H-2C9 49.7 12.5 45 12.5 37C12.5 29 8 25.5 0 25.5Z M-8.4 53.3V73C-8.4 78-7 79.5 0 79.5C11 79.5 16 75.1 16 66.8C16 57.2 10 53.3-1 53.3Z"/>
  </g>
 </g>
 <g class="armLine" stroke-width="3.25">
  <path d="M945 66.7V208C945 254 926 276 897 301L830 357M954 77.3V208C954 258 932 283 903 308L836 364"/>
 </g>
 <g transform="translate(834 361) rotate(49)">
  <path d="M-7 -8H7V5H-7Z" fill="#26252a" stroke-width="2"/>
  <path d="M-9 0H9Q11 0 11 2V33L4 44H-4L-11 33V2Q-11 0 -9 0Z" fill="#25252b" stroke-width="2.7"/>
  <path d="M-6 4H6V28H-6Z" fill="currentColor" stroke="none"/>
  <path d="M0 44V52" stroke-width="2.3"/>
  <path d="M0 49L4 53L0 58L-4 53Z" fill="#f5d5a3" stroke="none"/>
  <circle class="delicate" cy="35" r="1.7" fill="currentColor"/>
 </g>
</g>
</svg>${side}</div>`];
function drawOrbit(canvas){
 const el=canvas.parentElement, w=el.clientWidth,h=canvas.clientHeight;
 if(!w||!h)return;
 const tiny=el.classList.contains('mini'), globe=el.classList.contains('sphere')||tiny;
 const dark=el.closest('article').classList.contains('night');
 const a=getComputedStyle(el).getPropertyValue('--a').trim();
 const tint='#'+a.slice(1).match(/../g).map(ch=>Math.round(parseInt(ch,16)*.6+102).toString(16).padStart(2,'0')).join('');
 const k=Math.min(2,window.devicePixelRatio || 1);
 canvas.width=Math.round(w*k);canvas.height=Math.round(h*k);
 const c=canvas.getContext('2d');c.scale(canvas.width/100,canvas.height/(tiny?32:81));
 const geom=tiny?[18,16.9,14.1,4.9,-21]:globe?[50,35,42,12.3,-18]:[45,10,76,49,-11];
 function xy(t,d=0){
  let [x,y,u,v,r]=geom; r*=Math.PI/180;
  let X=(u+d)*Math.cos(t),Y=(v+d)*Math.sin(t);
  return [x+X*Math.cos(r)-Y*Math.sin(r),y+X*Math.sin(r)+Y*Math.cos(r)]
 }
 const pi=Math.PI;
 if(!globe){
  let edge=[];
  for(let i=0;i<=160;i++){let [x,y]=xy(pi-i*pi/160);edge.push(x+'% '+(100*y/81)+'%')}
  el.querySelector('.cut').style.clipPath='polygon(0 0,'+edge.join(',')+',100% 0)';
 }
 const rear=canvas.classList.contains('rear');
 function line(start,end,d,color,width,opacity,blur=0){
  c.save();c.strokeStyle=color;c.globalAlpha=opacity;c.lineWidth=width;c.lineCap='round';
  if(blur)c.filter='blur('+(blur*canvas.width/100)+'px)';
  c.beginPath();let n=Math.ceil((end-start)*72);
  for(let i=0;i<=n;i++)c.lineTo(...xy(start+(end-start)*i/n,d))
  c.stroke();c.restore()
 }
 function dot(x,y,r,color,alpha=1){
  c.save();c.globalAlpha=alpha;c.fillStyle=color;c.beginPath();c.arc(x,y,r,0,pi*2);c.fill();c.restore()
 }
 function shine(x,y,r){
  const g=c.createRadialGradient(x,y,0,x,y,r*5);
  g.addColorStop(0,'#ffffff');g.addColorStop(.15,'#ffffff');g.addColorStop(.27,tint+(dark?'cc':'98'));g.addColorStop(.54,tint+(dark?'64':'40'));g.addColorStop(1,tint+'00');
  dot(x,y,r*5,g);dot(x,y,r*.82,'#ffffff');
  if(r>.6&&!tiny){
   c.save();c.translate(x,y);c.rotate(-.13);
   c.fillStyle='#fff';c.beginPath();c.moveTo(0,-2.5*r);
   for(let j=0;j<4;j++){c.quadraticCurveTo(.13*r,-.13*r,2.5*r,0);c.rotate(Math.PI/2)}
   c.fill();c.restore()
  }
 }
 let s=rear?pi:0,e=rear?2*pi:pi;


 if(globe&&!tiny){
  line(s,e,0,a,.65,.35,1.1);line(s,e,0,a,.44,dark?.7:.48);line(s,e,0,'#fff',.235,.91);
  let seed=rear?52:119;
  function rnd(){seed=(1664525*seed+1013904223)>>>0;return seed/4294967296}
  for(let i=0;i<420;i++){
   const t=s+pi*rnd(),j=(rnd()-.5)*(rnd()**2*5+.5);
   const [x,y]=xy(t,j);dot(x,y,.025+rnd()*.115,i%3?'#fff':tint,.23+rnd()*.6)
  }
  if(rear){
   {
    c.save();c.translate(50,32);c.rotate(-.3);
    const mist=c.createLinearGradient(-43,0,43,0);
    mist.addColorStop(0,a+'00');mist.addColorStop(.2,a+'42');mist.addColorStop(.5,a+'00');mist.addColorStop(.78,a+'42');mist.addColorStop(1,a+'00');
    c.strokeStyle=mist;c.lineWidth=.14;c.setLineDash([.16,.72]);c.beginPath();c.ellipse(0,0,39,22,.56,0,pi*2);c.stroke();c.restore();
    for(let n=0;n<125;n++){
     let x=rnd()*100,y=rnd()*54+6;if(Math.hypot(x-50,y-32)<27)continue;
     dot(x,y,.035+.15*rnd(),'#ffffff',.2+rnd()*.65)
    }
    for(let [x,y,r] of [[14,28,.4],[19,21,.23],[9,38,.27],[89,45,.42],[82,49,.22],[76,15,.32]]){dot(x,y,r*1.5,tint,.45);dot(x,y,r,'#fff')}
   }
   shine(...xy(5.73),.8)
  }else{
   line(1.23,2.09,0,'#fff',.52,.45,.46);
   shine(...xy(2.63),.78);shine(...xy(1.81),1.02);shine(...xy(.46),.38)
  }return
 }
 if(!globe){
  {
   c.save();
   const ink=dark?tint:a;
   // Anchor the crescents to the fitted name, not a fixed one-character opening.
   const label=el.querySelector('.name');
   const offset=label.offsetWidth*50/w+4.6;
   const center=label.offsetTop*81/h;
   for(let side of [-1,1]){
    c.save();c.translate(50+side*(offset-8.1),center);c.scale(side,1);
    const unit=canvas.width/100;
    c.save();c.filter='blur('+(unit*1.13)+'px)';
    const wash=c.createLinearGradient(3,0,27,0);
    wash.addColorStop(0,a+'00');wash.addColorStop(.22,tint+(dark?'a6':'91'));wash.addColorStop(.55,tint+'44');wash.addColorStop(1,a+'00');
    c.fillStyle=wash;c.beginPath();c.moveTo(3,-1);c.bezierCurveTo(10,-3.6,18,-.2,27,-.5);c.lineTo(27,.3);c.bezierCurveTo(18,0,9,3.2,3,1.6);c.closePath();c.fill();c.restore();
    const grad=c.createLinearGradient(13,0,34,0);grad.addColorStop(0,'#ffffff');grad.addColorStop(.28,tint);grad.addColorStop(1,ink+'00');
    c.fillStyle=grad;c.shadowColor=a;c.shadowBlur=.31*unit;c.fillRect(13.8,-.115,20,.23);
    c.shadowBlur=.42*unit;dot(14,0,.33,'white');dot(11.85,0,.41,'white');
    c.translate(8.1,0);c.scale(-1,1);c.rotate(-.23);c.beginPath();c.moveTo(1,-2.05);
    c.bezierCurveTo(-2.98,-1.61,-2.82,1.85,.93,2.08);
    c.bezierCurveTo(-1.05,1.18,-1.15,-1.14,1,-2.05);c.closePath();
    const rim=c.createLinearGradient(-1.9,0,1,0);rim.addColorStop(0,'#ffffff');rim.addColorStop(.44,'#fff');rim.addColorStop(1,tint);
    c.fillStyle=rim;c.shadowColor=a;c.shadowBlur=unit*1.1;c.fill();c.shadowBlur=.46*unit;c.fill();c.shadowBlur=0;
    c.strokeStyle='#ffffffde';c.lineWidth=.14;c.stroke();
    c.restore()
   }
   c.restore()
  }
  const g=c.createLinearGradient(0,0,100,0);
  for(const [n,col] of [[0,'#ffffff00'],[.45,tint+'85'],[.7,'#fff'],[.83,'#ffffffdb'],[1,tint+'00']])g.addColorStop(n,col)
  line(0,pi,0,a,4,.25,2);line(0,pi,0,'#fff',.21,.84);
  line(0,pi,0,g,1.4,.9,.82);line(0,pi,0,g,.47,.94);
  for(let n=0;n<2;n++){
   c.beginPath();c.moveTo(-2,51+n*5);c.bezierCurveTo(34,77-n*11,78,51+n*14,105,48-n*12);
   c.strokeStyle=g;c.lineWidth=n?.21:.36;c.globalAlpha=n?.9:.66;c.stroke()
  }
  return
 }
 const weight=tiny?.27:.23;
 if(rear&& !globe)return;
 if(!tiny){
  line(s,e,globe?1.65:2.1,a,.14,dark?.46:.43);
  line(s,e,globe?1.65:2.1,'#fff',.07,.36);
 }
 line(s,e,0,a,weight*1.8,dark?.74:.59);
 line(s,e,0,'#fff',weight,dark?.78:.63);
 if(rear)return;
 const star=tiny?.64:globe?.47:1.10;
 const len=tiny?.87:globe?1.2:.87;
 const [x,y]=xy(star),[u,v]=xy(star+len);
 function trail(color){
  const g=c.createLinearGradient(x,y,u,v);g.addColorStop(0,color);g.addColorStop(1,color+'00');return g
 }
 line(star,star+len,0,trail(dark?a:tint),tiny?.64:2.3,.72,tiny?.5:1.25);
 line(star,star+len,0,trail('#ffffff'),tiny?.35:.73,.98,.24);
 line(star,star+len,0,trail('#ffffff'),tiny?.23:.36,1);
 if(!tiny){
  for(const [t,d,r] of (globe?[[2.65,1.65,.48],[2.31,0,.29],[.21,1.65,.26]]:[[1.79,2.1,.4],[1.98,0,.24],[.87,2.1,.32]])){
   const [X,Y]=xy(t,d);shine(X,Y,r)
  }
 }
 shine(x,y,tiny?.56:.94)
}

const printArt=(()=>{
const nameTag='<div class="name"></div>' ,pic='<img alt="角色头像">';
const scenes=[null,
`<div class="scene mail"><div class="stamp"><div>${pic}<small>STARPORT</small></div></div>
<svg class="post" viewBox="0 0 180 98" stroke="currentColor" fill="none"><circle cx="50" cy="49" r="45" stroke-width="1.6"/><circle cx="50" cy="49" r="40" stroke-dasharray="2 2"/><path d="M13 36H87M13 61H87M95 36c38-19 42 15 82-3M95 45c38-19 42 15 82-3M95 54c38-19 42 15 82-3" stroke-width="1.3"/><g fill="currentColor" stroke="none" text-anchor="middle" x="50" font-family="Georgia"><text x="50" y="29" font-size="11" letter-spacing="2">星 港</text><text x="50" y="55" font-size="18" letter-spacing="2"></text><text x="50" y="78" font-size="11">✦</text></g></svg>
${nameTag}<div class="meta"></div>
<svg class="plane" viewBox="0 0 170 49" stroke="currentColor" fill="none" stroke-width="1.25"><path d="M0 39C45 43 67 6 48 7S38 64 128 22" stroke-dasharray="3 4"/><path d="M127 17L166 3L151 36L143 24L136 29V21L127 17L166 3L136 21M143 24L166 3"/></svg></div>`,
`<div class="scene issue">${pic}<div class="folio"></div>${nameTag}<div class="mast"></div><div class="slice" aria-hidden="true"><div class="mast"></div></div><div class="meta"></div></div>`,
];
const mail=document.createElement('template');mail.innerHTML=scenes[1];
const minis=[
null,
`${mail.content.querySelector('.stamp').outerHTML}${nameTag}<div class="meta"></div>${mail.content.querySelector('.post').outerHTML}`,
`${pic}<div class="mast"></div>${nameTag}<div class="meta"></div><div class="folio"></div>`,
];
return {scenes,minis}})();

const wax=`<svg x="24" y="15" width="18" height="18" viewBox="0 0 100 100" aria-hidden="true">
<defs>
 <linearGradient id="waxbody" x1="0" y1="0" x2=".7" y2="1"><stop stop-color="#eac3b5"/><stop offset=".23" stop-color="#c38580"/><stop offset=".54" stop-color="#9e5757"/><stop offset=".83" stop-color="#804243"/><stop offset="1" stop-color="#d5a199"/></linearGradient>
 <linearGradient id="waxedge" x2=".24" y2="1"><stop stop-color="#f5d9cb"/><stop offset=".48" stop-color="#b47268"/><stop offset="1" stop-color="#663535"/></linearGradient>
 <linearGradient id="face" x2=".45" y2="1"><stop stop-color="#8c4848"/><stop offset=".3" stop-color="#a96362"/><stop offset="1" stop-color="#bb7972"/></linearGradient>
 <path id="star" d="M50 19L53 42L69 31L58 47L81 50L58 53L69 69L53 58L50 81L47 58L31 69L42 53L19 50L42 47L31 31L47 42Z"/>
</defs>
<path d="M51 3C66 2 84 10 91 26C96 39 98 51 94 63C90 74 83 81 72 88Q55 101 39 95C25 91 14 81 9 70C0 56 1 38 10 26C18 11 32 4 51 3Z" fill="url(#waxbody)" stroke="#9f6257" stroke-width="1.4"/>
<path d="M10 32Q20 8 47 7M55 7Q72 6 84 23M67 88Q88 80 92 56" stroke="#f9d3be" fill="none" opacity=".8" stroke-width="2" stroke-linecap="round"/>
<circle cx="49" cy="49" r="39.5" fill="url(#face)" stroke="#683333" stroke-width="2"/>
<circle cx="49" cy="50.2" r="38.5" fill="none" stroke="#e6ab9e" stroke-width="1.4"/>
<circle cx="49" cy="49" r="35.5" fill="none" stroke="#743834" stroke-width=".85"/>
<use href="#star" transform="translate(0 1.7)" fill="#632c32"/><use href="#star" fill="#da9686"/>
<path d="M50 19V50L47 42Z M19 50H50L42 47Z M50 50L53 58L50 81Z M50 50L81 50L58 47Z" fill="#f7c6ac"/>
<path d="M50 19V50L53 42Z M19 50H50L42 53Z M50 50L47 58L50 81Z M50 50L81 50L58 53Z" fill="#8e4a46"/>
</svg>`;


// Small engraved reply, on the same baseline as the outgoing paper plane.
const envelope=`<svg class="envelope" aria-hidden="true" viewBox="0 0 170 58" fill="none" stroke="currentColor" stroke-linejoin="round">
<path d="M60 28C87 12 94 59 128 46Q145 40 160 19" stroke-width="1.15" stroke-dasharray="3 4" stroke-linecap="round"/>
<g transform="translate(6 7) rotate(-12 33 23)">
<defs><pattern id="engrave" patternUnits="userSpaceOnUse" width="3" height="3" patternTransform="rotate(28)"><path d="M0 0V3" opacity=".42"/></pattern></defs>
<rect x="1" y="1" width="64" height="44" rx="2" fill="var(--panel)" stroke-width="1.3"/>
<path d="M2 2L33 25L64 2V44L33 21L2 44Z" fill="url(#engrave)" stroke="none"/>
<path d="M2 44L28 22M64 44L38 22M2 2L30 25Q33 27 36 25L64 2" stroke-width="1.2"/>
<path d="M4 2L33 22L62 2M5 44L29 24M61 44L37 24" opacity=".55" stroke-width=".7"/>
<path d="M6 4H60L33 23Z" fill="currentColor" opacity=".08" stroke="none"/>
<g stroke="none">${wax}</g></g></svg>`;

export { press, smallPress, cropTicket, printArt, records, envelope, drawOrbit };
