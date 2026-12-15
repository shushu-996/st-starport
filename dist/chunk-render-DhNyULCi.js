import{kq as U,r5 as J}from"./chunk-index-vuKYLsYd.js";let E,B=0;function Y(){if(!E){const a=document.createElement("canvas"),i=160;a.width=a.height=i;const r=a.getContext("2d"),p=r.createImageData(i,i);let e=137;const o=()=>(e=Math.imul(e,1664525)+1013904223>>>0)/4294967296,c=Float32Array.from({length:i*i},()=>o()-.5);for(let l=0;l<c.length;l++){const s=(t,$)=>c[(l+t+$*i+c.length)%c.length],y=203+72*s(0,0)+48*s(1,0)+22*s(0,1)-45*s(-1,-1)-37*s(-2,-1);p.data.set([y,y,y,255],l*4)}r.putImageData(p,0,0);for(let l=0;l<600;l++){let s=o()*i,y=o()*i;r.beginPath(),r.moveTo(s,y),r.lineTo(s+1+8*o(),y+5*o()-2.5),r.strokeStyle=o()>.5?"#fff3":"#1113",r.lineWidth=.3+o()*.7,r.stroke()}E=a.toDataURL("image/webp",.78)}return E}function tt(a,i="",r=""){const p="press"+ ++B,e=a,o=e?"M34 1 H966 A33 33 0 0 0 999 34 V547 A28 28 0 0 0 999 603 V656 A33 33 0 0 0 966 689 H34 A33 33 0 0 0 1 656 V603 A28 28 0 0 0 1 547 V34 A33 33 0 0 0 34 1Z":"M32 1 H740 A30 30 0 0 0 800 1 H968 Q999 1 999 33 V657 Q999 689 967 689 H798 A28 28 0 0 0 742 689 H32 Q1 689 1 657 V33 Q1 1 32 1Z",c=e?"M49 27 H951 Q957 41 972 47 V527 H29 V47 Q43 41 49 27Z":"M35 23 H739 L755 37 V654 L739 668 H35 Q20 668 20 653 V38 Q20 23 35 23Z";let l="",s=810,y=0;for(;s<969;){let b=[3,1.6,4.2,2.5,1.5,3,2,4,1,2.6,3.8][y%11];l+='<rect y="410" height="46" x="'+s+'" width="'+b+'"/>',s+=b+[2,3.6,2.8,1.7,2.1][y%5],y++}const t=e?"#801d17":"#485e43",$=e?`
 <path d="M16 533 V43 A43 43 0 0 0 44 14 H956 A43 43 0 0 0 985 43 V533 Q974 536 972 542 M16 533 Q26 536 29 542 M16 617 V648 A43 43 0 0 1 44 675 H956 A43 43 0 0 1 985 648 V617" stroke-width="2" fill="none" stroke="currentColor"/>
 <path d="M417 566V647M671 566V647M822 635L858 576" stroke="currentColor" stroke-width="1.45" fill="none"/>
 <text x="212" y="626" font-size="61" font-style="italic" textLength="299" lengthAdjust="spacingAndGlyphs">PREMIÈRE</text>
 <path d="M476 585Q477 603 494 604Q477 605 476 623Q474 605 457 604Q474 602 476 585"/>
 <g font-family="Georgia,serif" font-size="16" font-weight="bold" letter-spacing="3.4" text-anchor="start"><text x="512" y="599">STARPORT</text><text x="512" y="621">CINEMA</text></g>
 <text class="tn" x="757" y="638" font-style="italic" font-size="109" letter-spacing="-6" textLength="102" lengthAdjust="spacingAndGlyphs">${i}</text>
 <text class="tt" x="907" y="616" font-family="Georgia,serif" font-size="30" textLength="78" lengthAdjust="spacingAndGlyphs">${r}</text>
 `:`
 <text x="890" y="80" font-size="23" letter-spacing="5" textLength="163" lengthAdjust="spacingAndGlyphs">PREMIÈRE</text>
 <path d="M865 112H913 M865 302H913" stroke="currentColor" stroke-width="2"/>
 <text class="tn" x="884" y="258" font-size="152" font-style="italic" letter-spacing="-8" textLength="142" lengthAdjust="spacingAndGlyphs">${i}</text>
 <text class="tt" x="890" y="364" font-size="37" letter-spacing="3.2" textLength="117" lengthAdjust="spacingAndGlyphs">${r}</text>
 ${l}`,k=e?"M38 541H965":"M772 38V655";return`<svg class="press" data-red="${+e}" viewBox="0 0 1000 690" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="${e?"红樱":"青豆首映票"}">
 <defs>
 <path id="${p}edge" d="${o}"/>
 <clipPath id="${p}mask"><path d="${o}"/></clipPath>
 <clipPath id="${p}cut"><path d="${c}"/></clipPath>
 <linearGradient id="${p}paper" x2=".24" y2="1"><stop stop-color="${e?"#f9efe6":"#e1e5d4"}"/><stop offset=".52" stop-color="${e?"#f7ede4":"#dfe5d2"}"/><stop offset="1" stop-color="${e?"#f6e7db":"#dce2ce"}"/></linearGradient>
 <linearGradient id="${p}lip" x2="0" y2="1"><stop stop-color="#fff" stop-opacity=".95"/><stop offset=".16" stop-color="#fff" stop-opacity=".46"/><stop offset=".8" stop-color="#665339" stop-opacity=".1"/><stop offset="1" stop-color="#58482e" stop-opacity=".4"/></linearGradient>
 <pattern id="${p}p" width="405" height="405" patternUnits="userSpaceOnUse"><image href="${E}" width="405" height="405"/></pattern>
 <path id="${p}top" d="M827 584A62 62 0 0 1 951 584"/>
 <path id="${p}low" d="M818 582A71 71 0 0 0 960 582"/>
 <g id="${p}stamp" text-anchor="middle" font-family="Georgia,serif" font-size="20" font-weight="bold" letter-spacing="3.1">
 <circle cx="889" cy="582" r="83" fill="none" stroke="currentColor" stroke-width="2.6"/>
 <text><textPath href="#${p}top" startOffset="50%">STARPORT</textPath></text>
 <text><textPath href="#${p}low" startOffset="50%">CINEMA</textPath></text>
 <path d="M889 554Q891 580 917 582Q891 584 889 610Q887 584 861 582Q887 580 889 554"/>
 </g>
 </defs>
 <g clip-path="url(#${p}mask)">
 <use href="#${p}edge" fill="url(#${p}paper)"/>
 <g font-family="Times New Roman,serif" text-anchor="middle" fill="${t}" color="${t}" class="letterpress">${$}</g>
 ${e?"":`<g class="emboss"><use href="#${p}stamp" color="#ffffee" fill="#ffffee" transform="translate(1.5 1.9)" opacity=".95"/><use href="#${p}stamp" color="#666e53" fill="#747d5e" transform="translate(-.5 -.55)" opacity=".54"/><use href="#${p}stamp" color="#dfe5d2" fill="#dfe5d2" transform="translate(.45 .54)" opacity=".72"/></g>`}
 <path stroke="#fffefa" stroke-width="5" stroke-dasharray=".5 9.2" stroke-linecap="round" fill="none" d="${k}" transform="translate(1.1 1.7)"/>
 <path stroke="${e?"#734839":"#5c634f"}" stroke-width="${e?3.9:3.4}" stroke-dasharray="${e?".7 9.0":"1.4 8.3"}" stroke-linecap="round" fill="none" d="${k}"/>
 <use class="fibre" href="#${p}edge" fill="url(#${p}p)" opacity=".17"/>
 <use href="#${p}edge" stroke="url(#${p}lip)" stroke-width="5" fill="none"/>
 <g clip-path="url(#${p}cut)"><image class="printPhoto" x="${e?29:20}" y="${e?-112:14}" width="${e?943:735}" height="${e?943:735}"  preserveAspectRatio="none"/></g>
 <path d="${c}" fill="none" stroke="#34221c" stroke-opacity=".18" stroke-width="1.3"/>
 </g></svg>`}function et(a){const i="strip"+ ++B,r=a?"M24 1H786Q803 26 820 1H976Q978 22 999 24V226Q978 228 976 249H820Q803 224 786 249H24Q22 228 1 226V24Q22 22 24 1Z":"M21 1H783A18 18 0 0 0 819 1H979Q999 1 999 22V228Q999 249 979 249H819A18 18 0 0 0 783 249H21Q1 249 1 228V22Q1 1 21 1Z",p=a?"M34 17H377Q388 17 388 28V222Q388 233 377 233H34Q28 222 17 217V33Q28 28 34 17Z":"M24 15H377Q388 15 388 26V224Q388 235 377 235H24Q14 235 14 225V25Q14 15 24 15Z",e=a?"#801d17":"#485e43";let o="";for(let c=831,l=0;c<973;l++){let s=[2,4,1.8,2.9,4,1.4,1.7][l%7];o+='<rect x="'+c+'" y="170" width="'+s+'" height="32"/>',c+=s+[2,2.7,1.6,2,3.8][l%5]}return`<svg viewBox="0 0 1000 250" class="press smallPress" data-small="1" data-red="${+a}" role="img" aria-label="${a?"红樱":"青豆"}横票">
 <defs><path id="${i}edge" d="${r}"/><clipPath id="${i}clip"><path d="${p}"/></clipPath>
 <linearGradient id="${i}paper" x2=".24" y2="1"><stop stop-color="${a?"#f9efe6":"#e1e5d4"}"/><stop offset=".52" stop-color="${a?"#f7ede4":"#dfe5d2"}"/><stop offset="1" stop-color="${a?"#f6e7db":"#dce2ce"}"/></linearGradient>
 <linearGradient id="${i}rim" x2="0" y2="1"><stop stop-color="white"/><stop offset=".3" stop-color="#fff5"/><stop offset=".93" stop-color="#826f5122"/><stop offset="1" stop-color="#72583377"/></linearGradient>
 <pattern id="${i}p" width="580" height="580" patternUnits="userSpaceOnUse"><image href="${E}" width="580" height="580"/></pattern></defs>
 <use href="#${i}edge" fill="url(#${i}paper)" stroke="url(#${i}rim)" stroke-width="2.5"/>
 <g color="${e}" fill="currentColor" font-family="Georgia,serif" class="letterpress">
 ${a?'<path d="M30 10H785Q803 31 821 10H970Q976 24 990 30V220Q976 226 970 240H821Q803 219 785 240H30Q24 226 10 220V30Q24 24 30 10Z" fill="none" stroke="currentColor" stroke-width="1.8"/>':""}
 <text x="418" y="62" class="en" font-size="24" letter-spacing="6" textLength="183" lengthAdjust="spacingAndGlyphs">PREMIÈRE</text>
 <text x="415" y="143" font-size="62" font-weight="600" font-family="Noto Serif SC,Songti SC,SimSun,serif" letter-spacing="6"></text>
 <text x="418" y="197" font-size="27" letter-spacing="1.8" textLength="304" lengthAdjust="spacingAndGlyphs"></text>
 <text class="tn" x="898" y="125" font-style="italic" font-family="Times New Roman,serif" font-size="108" text-anchor="middle" letter-spacing="-5" textLength="101" lengthAdjust="spacingAndGlyphs"></text>
 ${a?'<path d="M900 161Q901 177 917 178Q901 179 900 195Q899 179 883 178Q899 177 900 161"/>':o}
 </g>
 <path d="M802 25V225" stroke="#fffd" stroke-width="4.4" stroke-dasharray="1 8" stroke-linecap="round" transform="translate(1.2 1.6)"/>
 <path d="M802 25V225" stroke="${a?"#a77c68":"#707964"}" stroke-width="3" stroke-dasharray="1 8" stroke-linecap="round"/>
 <use href="#${i}edge" class="fibre" fill="url(#${i}p)" opacity=".18"/>
 <g clip-path="url(#${i}clip)"><image class="printPhoto"  width="374" height="374" preserveAspectRatio="none"/></g></svg>`}function rt(a,i,r=1,p=.5,e=.3){const o=a.dataset.red==="1",[c,l,s,y]=a.dataset.small?o?[17,17,371,216]:[14,15,374,220]:o?[29,27,943,500]:[20,23,735,645],t=Math.max(s,y*i)*r,$=t/i,k=a.querySelector(".printPhoto");for(const[b,q]of Object.entries({x:c+(s-t)*p,y:l+(y-$)*e,width:t,height:$}))k.setAttribute(b,q)}const W='<span class="letter">A</span>',N='<span class="num"></span>',O='<div class="portrait"><img alt=""></div>',it=[null,`<div class="frame pull"><div class="groove"></div><div class="sleeve">${O}<footer><i class="labelmark"></i><em class="en"></em><b class="foilrule"></b><small class="en"></small><span class="edition">${W} · ${N}</span></footer></div></div>`,`<div class="frame folio"><div class="disc"></div><div class="linen"><i class="spark"></i><em class="en imprint"></em><b>${N}</b></div>${O}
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
</svg>${W}</div>`];function at(a){const i=a.parentElement,r=i.clientWidth,p=a.clientHeight;if(!r||!p)return;const e=i.classList.contains("mini"),o=i.classList.contains("sphere")||e,c=i.closest("article").classList.contains("night"),l=getComputedStyle(i).getPropertyValue("--a").trim(),s="#"+l.slice(1).match(/../g).map(f=>Math.round(parseInt(f,16)*.6+102).toString(16).padStart(2,"0")).join(""),y=Math.min(2,window.devicePixelRatio||1);a.width=Math.round(r*y),a.height=Math.round(p*y);const t=a.getContext("2d");t.scale(a.width/100,a.height/(e?32:81));const $=e?[18,16.9,14.1,4.9,-21]:o?[50,35,42,12.3,-18]:[45,10,76,49,-11];function k(f,m=0){let[g,u,C,M,z]=$;z*=Math.PI/180;let Q=(C+m)*Math.cos(f),V=(M+m)*Math.sin(f);return[g+Q*Math.cos(z)-V*Math.sin(z),u+Q*Math.sin(z)+V*Math.cos(z)]}const b=Math.PI;if(!o){let f=[];for(let m=0;m<=160;m++){let[g,u]=k(b-m*b/160);f.push(g+"% "+100*u/81+"%")}i.querySelector(".cut").style.clipPath="polygon(0 0,"+f.join(",")+",100% 0)"}const q=a.classList.contains("rear");function w(f,m,g,u,C,M,z=0){t.save(),t.strokeStyle=u,t.globalAlpha=M,t.lineWidth=C,t.lineCap="round",z&&(t.filter="blur("+z*a.width/100+"px)"),t.beginPath();let Q=Math.ceil((m-f)*72);for(let V=0;V<=Q;V++)t.lineTo(...k(f+(m-f)*V/Q,g));t.stroke(),t.restore()}function L(f,m,g,u,C=1){t.save(),t.globalAlpha=C,t.fillStyle=u,t.beginPath(),t.arc(f,m,g,0,b*2),t.fill(),t.restore()}function T(f,m,g){const u=t.createRadialGradient(f,m,0,f,m,g*5);if(u.addColorStop(0,"#ffffff"),u.addColorStop(.15,"#ffffff"),u.addColorStop(.27,s+(c?"cc":"98")),u.addColorStop(.54,s+(c?"64":"40")),u.addColorStop(1,s+"00"),L(f,m,g*5,u),L(f,m,g*.82,"#ffffff"),g>.6&&!e){t.save(),t.translate(f,m),t.rotate(-.13),t.fillStyle="#fff",t.beginPath(),t.moveTo(0,-2.5*g);for(let C=0;C<4;C++)t.quadraticCurveTo(.13*g,-.13*g,2.5*g,0),t.rotate(Math.PI/2);t.fill(),t.restore()}}let A=q?b:0,S=q?2*b:b;if(o&&!e){let f=function(){return m=1664525*m+1013904223>>>0,m/4294967296};w(A,S,0,l,.65,.35,1.1),w(A,S,0,l,.44,c?.7:.48),w(A,S,0,"#fff",.235,.91);let m=q?52:119;for(let g=0;g<420;g++){const u=A+b*f(),C=(f()-.5)*(f()**2*5+.5),[M,z]=k(u,C);L(M,z,.025+f()*.115,g%3?"#fff":s,.23+f()*.6)}if(q){{t.save(),t.translate(50,32),t.rotate(-.3);const g=t.createLinearGradient(-43,0,43,0);g.addColorStop(0,l+"00"),g.addColorStop(.2,l+"42"),g.addColorStop(.5,l+"00"),g.addColorStop(.78,l+"42"),g.addColorStop(1,l+"00"),t.strokeStyle=g,t.lineWidth=.14,t.setLineDash([.16,.72]),t.beginPath(),t.ellipse(0,0,39,22,.56,0,b*2),t.stroke(),t.restore();for(let u=0;u<125;u++){let C=f()*100,M=f()*54+6;Math.hypot(C-50,M-32)<27||L(C,M,.035+.15*f(),"#ffffff",.2+f()*.65)}for(let[u,C,M]of[[14,28,.4],[19,21,.23],[9,38,.27],[89,45,.42],[82,49,.22],[76,15,.32]])L(u,C,M*1.5,s,.45),L(u,C,M,"#fff")}T(...k(5.73),.8)}else w(1.23,2.09,0,"#fff",.52,.45,.46),T(...k(2.63),.78),T(...k(1.81),1.02),T(...k(.46),.38);return}if(!o){{t.save();const m=c?s:l,g=i.querySelector(".name"),u=g.offsetWidth*50/r+4.6,C=g.offsetTop*81/p;for(let M of[-1,1]){t.save(),t.translate(50+M*(u-8.1),C),t.scale(M,1);const z=a.width/100;t.save(),t.filter="blur("+z*1.13+"px)";const Q=t.createLinearGradient(3,0,27,0);Q.addColorStop(0,l+"00"),Q.addColorStop(.22,s+(c?"a6":"91")),Q.addColorStop(.55,s+"44"),Q.addColorStop(1,l+"00"),t.fillStyle=Q,t.beginPath(),t.moveTo(3,-1),t.bezierCurveTo(10,-3.6,18,-.2,27,-.5),t.lineTo(27,.3),t.bezierCurveTo(18,0,9,3.2,3,1.6),t.closePath(),t.fill(),t.restore();const V=t.createLinearGradient(13,0,34,0);V.addColorStop(0,"#ffffff"),V.addColorStop(.28,s),V.addColorStop(1,m+"00"),t.fillStyle=V,t.shadowColor=l,t.shadowBlur=.31*z,t.fillRect(13.8,-.115,20,.23),t.shadowBlur=.42*z,L(14,0,.33,"white"),L(11.85,0,.41,"white"),t.translate(8.1,0),t.scale(-1,1),t.rotate(-.23),t.beginPath(),t.moveTo(1,-2.05),t.bezierCurveTo(-2.98,-1.61,-2.82,1.85,.93,2.08),t.bezierCurveTo(-1.05,1.18,-1.15,-1.14,1,-2.05),t.closePath();const I=t.createLinearGradient(-1.9,0,1,0);I.addColorStop(0,"#ffffff"),I.addColorStop(.44,"#fff"),I.addColorStop(1,s),t.fillStyle=I,t.shadowColor=l,t.shadowBlur=z*1.1,t.fill(),t.shadowBlur=.46*z,t.fill(),t.shadowBlur=0,t.strokeStyle="#ffffffde",t.lineWidth=.14,t.stroke(),t.restore()}t.restore()}const f=t.createLinearGradient(0,0,100,0);for(const[m,g]of[[0,"#ffffff00"],[.45,s+"85"],[.7,"#fff"],[.83,"#ffffffdb"],[1,s+"00"]])f.addColorStop(m,g);w(0,b,0,l,4,.25,2),w(0,b,0,"#fff",.21,.84),w(0,b,0,f,1.4,.9,.82),w(0,b,0,f,.47,.94);for(let m=0;m<2;m++)t.beginPath(),t.moveTo(-2,51+m*5),t.bezierCurveTo(34,77-m*11,78,51+m*14,105,48-m*12),t.strokeStyle=f,t.lineWidth=m?.21:.36,t.globalAlpha=m?.9:.66,t.stroke();return}const G=e?.27:.23;if(q&&!o||(e||(w(A,S,o?1.65:2.1,l,.14,c?.46:.43),w(A,S,o?1.65:2.1,"#fff",.07,.36)),w(A,S,0,l,G*1.8,c?.74:.59),w(A,S,0,"#fff",G,c?.78:.63),q))return;const n=e?.64:o?.47:1.1,d=e?.87:o?1.2:.87,[x,h]=k(n),[v,j]=k(n+d);function H(f){const m=t.createLinearGradient(x,h,v,j);return m.addColorStop(0,f),m.addColorStop(1,f+"00"),m}if(w(n,n+d,0,H(c?l:s),e?.64:2.3,.72,e?.5:1.25),w(n,n+d,0,H("#ffffff"),e?.35:.73,.98,.24),w(n,n+d,0,H("#ffffff"),e?.23:.36,1),!e)for(const[f,m,g]of o?[[2.65,1.65,.48],[2.31,0,.29],[.21,1.65,.26]]:[[1.79,2.1,.4],[1.98,0,.24],[.87,2.1,.32]]){const[u,C]=k(f,m);T(u,C,g)}T(x,h,e?.56:.94)}const X=(()=>{const a='<div class="name"></div>',i='<img alt="角色头像">',r=[null,`<div class="scene mail"><div class="stamp"><div>${i}<small>STARPORT</small></div></div>
<svg class="post" viewBox="0 0 180 98" stroke="currentColor" fill="none"><circle cx="50" cy="49" r="45" stroke-width="1.6"/><circle cx="50" cy="49" r="40" stroke-dasharray="2 2"/><path d="M13 36H87M13 61H87M95 36c38-19 42 15 82-3M95 45c38-19 42 15 82-3M95 54c38-19 42 15 82-3" stroke-width="1.3"/><g fill="currentColor" stroke="none" text-anchor="middle" x="50" font-family="Georgia"><text x="50" y="29" font-size="11" letter-spacing="2">星 港</text><text x="50" y="55" font-size="18" letter-spacing="2"></text><text x="50" y="78" font-size="11">✦</text></g></svg>
${a}<div class="meta"></div>
<svg class="plane" viewBox="0 0 170 49" stroke="currentColor" fill="none" stroke-width="1.25"><path d="M0 39C45 43 67 6 48 7S38 64 128 22" stroke-dasharray="3 4"/><path d="M127 17L166 3L151 36L143 24L136 29V21L127 17L166 3L136 21M143 24L166 3"/></svg></div>`,`<div class="scene issue">${i}<div class="folio"></div>${a}<div class="mast"></div><div class="slice" aria-hidden="true"><div class="mast"></div></div><div class="meta"></div></div>`],p=document.createElement("template");p.innerHTML=r[1];const e=[null,`${p.content.querySelector(".stamp").outerHTML}${a}<div class="meta"></div>${p.content.querySelector(".post").outerHTML}`,`${i}<div class="mast"></div>${a}<div class="meta"></div><div class="folio"></div>`];return{scenes:r,minis:e}})(),ot=`<svg class="fold" viewBox="0 0 500 405" preserveAspectRatio="none" fill="none">
<path d="M0 227L210 347Q216 351 223 347L500 205V405H0Z" fill="#b5887010"/>
<path d="M0 402L129 301M500 402L337 288" stroke="#a7836c" opacity=".18" stroke-width="1.5"/>
<path d="M1 404L131 303M499 404L335 290" stroke="#fff" opacity=".72" stroke-width="1.5"/>
<path d="M-4 228L210 351Q216 355 223 351L503 207" stroke="#87523b" opacity=".09" stroke-width="4"/>
<path d="M-4 226L210 348Q216 352 223 348L503 205" stroke="#97674c" opacity=".28" stroke-width="1.25"/>
<path d="M-4 224L210 346Q216 350 223 346L503 203" stroke="#fff" opacity=".7" stroke-width="1.5"/>
</svg>`,nt=`<svg class="wax" viewBox="0 0 100 100" aria-hidden="true">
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
</svg>`,st=`/* SVG paper and ink use the selected chat palette. Without this class, original print colors are retained. */\r
.ticket-theme .press{\r
 --stock-base:color-mix(in srgb,var(--a) 15%,var(--panel));\r
 --stock-ink:color-mix(in srgb,var(--text) 58%,var(--a));\r
 --stock-high:color-mix(in srgb,white 45%,var(--stock-base));\r
 --stock-low:color-mix(in srgb,var(--stock-base) 94%,var(--stock-ink));\r
 --punch:color-mix(in srgb,var(--stock-ink) 86%,var(--stock-base))\r
}\r
.ticket-theme .press[data-red="1"]{\r
 --stock-base:color-mix(in srgb,var(--a) 6%,var(--panel));\r
 --stock-ink:color-mix(in srgb,var(--text) 43%,var(--a))\r
}\r
.ticket-theme.night .press{--stock-high:color-mix(in srgb,var(--stock-base) 93%,var(--text));--stock-low:color-mix(in srgb,var(--stock-base) 76%,var(--canvas));--stock-ink:color-mix(in srgb,var(--text) 80%,var(--a))}\r
.ticket-theme.night .press[data-red="1"]{--stock-ink:color-mix(in srgb,var(--text) 69%,var(--a))}\r
.ticket-theme .press [id$="paper"] stop{stop-color:var(--stock-base)}\r
.ticket-theme .press [id$="paper"] stop:first-child{stop-color:var(--stock-high)}\r
.ticket-theme .press [id$="paper"] stop:last-child{stop-color:var(--stock-low)}\r
.ticket-theme .press .letterpress{color:var(--stock-ink);fill:var(--stock-ink)}\r
.ticket-theme .press .emboss use:first-child{color:var(--stock-high);fill:currentColor}\r
.ticket-theme .press .emboss use:nth-child(2){color:var(--stock-ink);fill:currentColor}\r
.ticket-theme .press .emboss use:last-child{color:var(--stock-base);fill:currentColor}\r
.ticket-theme .press [stroke-dasharray]:not([transform]){stroke:var(--punch)}\r
.ticket-theme.night .press [stroke-dasharray][transform]{stroke:var(--canvas)}\r
.ticket-theme.night .press .letterpress{filter:drop-shadow(0 1px 0 #010514aa)}\r
.ticket-theme.night .press .fibre{mix-blend-mode:soft-light}\r
.ticket-theme.night .press .emboss use:first-child{color:var(--stock-ink);opacity:.44}\r
.ticket-theme.night .press .emboss use:nth-child(2){color:var(--canvas);opacity:.95}\r
.ticket-theme.night .press [id$="lip"] stop:first-child,.ticket-theme.night .press [id$="rim"] stop:first-child{stop-color:var(--stock-ink);stop-opacity:.5}\r
\r
.sheet .card .copy{display:none!important}\r
.sheet .card .meta,.sheet .mini .meta,.sheet .compact .meta{font-size:3cqw}\r
.sheet .card{border-radius:8px}.sheet .miniCard{margin-top:10px}\r
.sheet .card .compact small{font-size:2.7cqw}\r
.sheet .record .s2 .bigCard .folio{margin-top:9cqw;margin-bottom:6cqw}\r
.sheet .card .mini{font-size:2.7cqw}\r
\r
:host{display:block;min-width:0}\r
main{max-width:none!important;padding:0!important;margin:0!important}\r
main .collection{display:block;max-width:none;margin:0}\r
article{margin:0!important}\r
.card{box-shadow:0 1px 2px #201b1610,0 6px 18px #33271708}\r
.card .copy{font-size:clamp(14px,3.6cqw,17px);line-height:1.85;letter-spacing:.015em;padding:4.4cqw 6.6cqw 5.4cqw}\r
.card .copy p{margin-bottom:.55em}.card .copy p:last-child{margin-bottom:0}\r
.full .miniCard,.short .bigCard,.miniCard .copy{display:none}\r
.short .miniCard{margin:0}.short .miniCard .copy{display:block;padding-top:2cqw}\r
.miniCard{margin-top:13px}\r
.astro .miniCard .compact{display:flex}\r
.astro .miniCard .copy{display:none}\r
.short .astro .miniCard .copy{display:block}\r
.astro .miniCard .compact>div:last-child{flex:1;display:flex;align-items:center;gap:3.1cqw}\r
.astro .user .miniCard .compact>div:last-child{flex-direction:row-reverse}\r
.astro .compact .name{margin:0;font-size:5.2cqw;white-space:nowrap}\r
.astro .compact .meta{flex-direction:column;align-items:flex-end;gap:1.5cqw;font:3.05cqw var(--roman);letter-spacing:.06em;color:var(--text);order:2}\r
.astro .compact .meta small{font-size:2.85cqw;color:var(--muted)}\r
.astro .user .compact .meta{align-items:flex-start}\r
.astro .compact>div:last-child:after{content:"";order:1;flex:1;height:1px;background:linear-gradient(90deg,var(--rule),var(--a),var(--rule));opacity:.51}\r
.astro .compact:after{opacity:.28}\r
.astro .compact .echo{mask-image:linear-gradient(90deg,#000 0%,#0009 30%,#0002 53%,#0009 100%)}\r
.astro .compact .echo:after{background:linear-gradient(transparent 10%,var(--panel) 103%)}\r
.astro .compact.mini{background:radial-gradient(ellipse 36% 86% at 18% 50%,var(--shade),transparent)}\r
.astro .user .compact{background:radial-gradient(ellipse 36% 86% at 84% 50%,var(--shade),transparent)}\r
.astro .copy{padding-top:2.4cqw}\r
.astro .starfield .name{font-size:5.4cqw}\r
.publication .stamp img,.publication .issue img,.publication .arch img,.publication .pic img,.publication .s2 .mini img{object-position:var(--x) var(--y)}\r
.publication .stamp img,.publication .issue img,.publication .arch img,.publication .pic img,.publication .s2 .mini img{width:100%;height:100%;left:0;top:0;transform:scale(var(--z));transform-origin:var(--x) var(--y)}\r
.publication .clip{position:absolute;overflow:hidden}\r
.publication .stamp .clip{left:2.6cqw;top:2.6cqw;width:39.8cqw;height:44.6cqw}\r
.publication .issue .clip{inset:0;clip-path:polygon(40% 0,100% 0,100% 68%,39% 100%,0 100%,0 84%)}\r
.publication .issue img{clip-path:none}\r
.publication .s2 .mini .clip{width:26%;left:4%;top:3.8cqw;height:24.4cqw}\r
.publication .arch .clip,.publication .pic .clip{inset:0;border-radius:50% 50% 1% 1% / 43% 43% 1% 1%}\r
.publication .arch img,.publication .pic img{border-radius:0}\r
:host{--serif:"Noto Serif SC","Songti SC",SimSun,serif;--roman:Georgia,serif;--code:Consolas,"Courier New",monospace;--print:Garamond,"Times New Roman",serif;line-height:1.55;text-shadow:none;letter-spacing:normal;text-align:left;direction:ltr;font-size:14px}\r
.card{box-shadow:none;border-radius:13px 13px 0 0}\r
.miniCard{margin:0}\r
.name,.eyebrow,.stamp small,.imprint,.miniInfo:before{white-space:nowrap;text-overflow:ellipsis;overflow:hidden;max-width:100%}\r
.mail .name,.publication .s1 .mini .name{max-width:35%}\r
.issue .name,.publication .s2 .mini .name{max-width:19%}\r
.starfield .name{overflow:visible}\r
.compact .name,.miniInfo .name{max-width:26cqw}\r
.caption .name{max-width:42cqw}\r
.stamp small{left:0}\r
img{pointer-events:none}\r
\r
/* Text occupies its own measured column. Keep ornaments outside that column. */\r
.card .name { max-width:none; width:max-content; flex:none; overflow:visible; text-overflow:clip; }\r
.card .name > .fitted { display:inline-block; position:static; white-space:nowrap; transform-origin:left center; }\r
.card .starfield .name { top:67.85cqw; bottom:auto; transform:translate(-50%,-50%); padding-left:.24em }\r
.card .horizon .name::before,.card .horizon .name::after { content:none }\r
.card .compact > div:last-child { min-width:0; gap:2cqw }\r
.card .compact .meta { flex:none; font-variant-numeric:tabular-nums }\r
.card .compact .meta small:empty,.card .folio[data-prefix=""]:empty,.card .meta:empty {display:none}\r
.card .meta { font-variant-numeric:tabular-nums }\r
.card .meta i { flex:none }\r
.card .head,.card .miniInfo { min-width:0 }\r
.card .miniInfo { flex:1; }\r
.card .miniInfo .meta { font-size:2.55cqw; letter-spacing:0; gap:1cqw }\r
.record .mini .frame { flex-shrink:0 }\r
.card .caption .meta { max-width:46cqw }\r
.publication .s2 .mini .name { top:15.8cqw; line-height:1.15; font-size:4.85cqw }\r
.publication .s2 .mini .meta { top:22.3cqw; left:36%; font-size:2.85cqw; gap:1cqw }\r
.publication .reply.s2 .mini .meta { left:6%; right:auto }\r
.publication .s2 .mini .folio { top:16cqw; }\r
.publication .s2 .mini .mast { top:2.1cqw; font-size:12.7cqw }\r
.publication .s1 .mini .name { line-height:1.15 }\r
.publication .s1 .mini .meta { width:32cqw; gap:1cqw; }\r
.publication .s1 .mini .name,.mail .name { transform-origin:left center }\r
.publication .reply .mini .name { transform-origin:right center }\r
.card .folio[data-prefix=""]::before {content:none}\r
.publication .s2 .issue .vertical-byline {top:25%;left:7%;font-size:5.2cqw;line-height:1.12}\r
.publication .reply.s2 .issue .vertical-byline {left:auto;right:3.4%}\r
.card .vertical-byline > .fitted {writing-mode:vertical-rl;text-orientation:upright;letter-spacing:.1em;transform-origin:top center}\r
\r
/* The host message supplies the only outer edge. Keep printed caption rules. */\r
.astro .card { border:0; box-shadow:none }\r
.portrait-day { font:normal 2.75cqw/1.1 Georgia,serif; letter-spacing:.09em; color:var(--muted); white-space:nowrap }\r
.dated .starfield { height:85cqw }\r
.dated .starfield :is(canvas,.cut,.atmos){height:81cqw}\r
.astro .user .card{background:var(--panel)}\r
.dated .starfield .name { top:67.85cqw; bottom:auto }\r
.dated .starfield .portrait-day { top:73cqw; left:50%; transform:translateX(-50%) }\r
.dated .starfield .meta { bottom:2.7cqw }\r
.dated .compact .meta { gap:1cqw }\r
.publication .dated.s1 .meta,.record .dated .meta,.tickets .dated .meta {flex-wrap:wrap;row-gap:.9cqw}\r
.publication .dated.s1 .meta .portrait-day,.record .dated .meta .portrait-day,.tickets .dated .meta .portrait-day {position:static;flex:0 0 100%}\r
.publication .dated.s1 .mini .meta {top:15.7cqw;padding-top:1cqw}\r
.publication .dated .issue .portrait-day {position:static;color:inherit;font:inherit;letter-spacing:0}\r
.publication .dated .issue .meta {font-size:2.6cqw;gap:1cqw}\r
.publication .dated.s2 .mini .portrait-day {right:3%;top:25%;font-size:2.2cqw}\r
.publication .dated.reply.s2 .mini .portrait-day {right:34.5%}\r
.record .dated .caption .meta,.tickets .dated .caption .meta {justify-content:flex-end;text-align:right}\r
.flip .record .dated .meta {justify-content:flex-end;text-align:right}\r
.flip .record .dated .caption .meta {justify-content:flex-start;text-align:left}\r
.dated .miniInfo .meta {width:100%;max-width:35cqw}\r
`,ct=`*{box-sizing:border-box}.meta{display:flex;align-items:center}
article{min-width:0;--rule:color-mix(in srgb,var(--a) 30%,transparent);--ink:color-mix(in srgb,var(--a) 84%,var(--text));--muted:color-mix(in srgb,var(--sub) 72%,var(--text))}
.card{border-radius:13px;background:var(--panel);color:var(--text);box-shadow:0 1px 2px #27231e0b,0 10px 26px #27231e09;overflow:hidden;container-type:inline-size}
.scene{height:76cqw;position:relative;isolation:isolate}img{display:block;object-fit:cover;object-position:var(--x,54%) var(--y,24%);transform:scale(var(--z,1));transform-origin:var(--x,54%) var(--y,24%);width:100%;height:100%}
.name{font:600 6.3cqw var(--serif);letter-spacing:.14em}.meta{font:3.1cqw var(--roman);letter-spacing:.075em;color:var(--muted);gap:2.2cqw;white-space:nowrap}.meta i{position:static;width:3px;height:3px;border-radius:50%;background:currentColor;opacity:.6}
.tools,.modes,.nav,.foot,.nav button,.head,.caption,.group,.mat,.stub,.meta,.mini,.filmTop,.miniInfo,.ruler{display:flex;align-items:center}
article{--ink:color-mix(in srgb,var(--a) 69%,var(--text));--shade:color-mix(in srgb,var(--panel) 90%,var(--a));--edge:color-mix(in srgb,var(--text) 18%,transparent);--metal:color-mix(in srgb,#a78144 58%,var(--text));--darkink:color-mix(in srgb,var(--a) 36%,#1a1920)}
.night{--metal:color-mix(in srgb,#dcb67c 70%,var(--text));--darkink:color-mix(in srgb,var(--a) 18%,#0c0b11);--edge:color-mix(in srgb,var(--text) 22%,transparent)}
.card{border-radius:10px;box-shadow:0 1px 2px #1514140a,0 6px 20px #27231e06}
.scene{height:auto;padding:5cqw 5cqw 0}.frame{height:51cqw;position:relative}.portrait{overflow:hidden;position:relative;isolation:isolate;width:100%;height:100%}
.caption{margin:0 1.4cqw;height:17cqw;border-bottom:1px solid var(--edge);justify-content:space-between;gap:2cqw}
.head{align-items:flex-start;flex-direction:column;gap:1.3cqw}.name{font:600 5.75cqw/1.15 var(--serif);letter-spacing:.14em}
.eyebrow{color:var(--ink);font:italic 3.1cqw/1.04 var(--roman);letter-spacing:.035em;white-space:nowrap}
.meta{gap:1.55cqw;font:clamp(10px,2.95cqw,14px) var(--code);letter-spacing:0;color:var(--muted)}
.meta i{width:2px;height:2px}.copy{padding:4.4cqw 6.4cqw 5.6cqw;font-size:clamp(14px,3.92cqw,17px);line-height:1.86;text-wrap:pretty}.copy p{margin-bottom:.65em}
.miniCard{margin-top:14px}.mini{position:relative;height:28cqw;gap:5cqw;padding:3.5cqw 5cqw}.miniInfo{gap:2.4cqw;align-items:flex-start;flex-direction:column}.mini .name{font-size:5.25cqw}.mini .frame{width:37cqw;height:21cqw}.mini .meta{font-size:clamp(9.5px,2.75cqw,13px)}
.miniCard .copy,.short .bigCard,.full .miniCard{display:none}.short .miniCard{margin:0}.short .miniCard .copy{display:block;padding-top:2cqw}
.quiet .en{display:none!important}
.starfield{position:relative;height:81cqw;overflow:hidden;isolation:isolate}
.starfield>*{position:absolute}
.starfield canvas,.cut,.atmos{inset:0;width:100%;height:100%;pointer-events:none}
.sphere{background:radial-gradient(ellipse 50% 44% at 50% 40%,color-mix(in srgb,var(--a) 19%,transparent),transparent 100%)}
.sphere>.portrait{height:54cqw;width:54cqw;top:5cqw;left:23cqw;border-radius:50%;box-shadow:0 .3cqw 2cqw #24233f0c}
.atmos{opacity:.32;mask-image:radial-gradient(ellipse 63% 42% at 50% 40%,black 22%,transparent 86%)}
.atmos img{filter:blur(3.7cqw) saturate(1.35)}
.sphere .atmos{mask-image:linear-gradient(transparent 0%,#0009 25%,#000 52%,transparent 81%);opacity:.27}
.sphere .atmos img{height:75cqw;filter:blur(1.7cqw) saturate(1.22)}
.plain .sphere .atmos,.original .sphere .atmos{display:none}.original .horizon .atmos{opacity:.4;mask:linear-gradient(#000 45%,transparent 85%)}
.starfield .name{left:50%;transform:translateX(-45%);bottom:10cqw;font-size:5.4cqw;letter-spacing:.24em}
.sphere .name:before,.sphere .name:after{content:"";position:absolute;top:52%;right:calc(100% + 4cqw);height:1px;width:17cqw;background:linear-gradient(90deg,transparent,var(--a));opacity:.7}
.sphere .name:after{right:auto;left:calc(100% + 2.7cqw);transform:rotate(180deg)}
.original .sphere .name:before,.original .sphere .name:after{display:none}
.starfield .meta{left:50%;transform:translateX(-50%);bottom:3.7cqw}
.cut .portrait{height:69cqw;mask-image:linear-gradient(170deg,black 41%,#000e 57%,#0006 87%,transparent)}
.horizon{background:radial-gradient(ellipse 50% 21% at 74% 61%,var(--shade),transparent)}
.astro .copy{padding-top:2.4cqw;font-size:clamp(14px,3.55cqw,17px)}
.card{box-shadow:0 1px 2px #14141408,0 4px 20px #15102708;border:0;border-radius:16px}
.user .card{background:color-mix(in srgb,var(--panel) 96%,var(--a))}
.starfield .name{white-space:nowrap;font-family:var(--serif);font-weight:600}.starfield .meta{font:clamp(11px,2.8cqw,14px) var(--roman);gap:1.8cqw}
.horizon .name:before,.horizon .name:after{content:"";position:absolute;top:52%;right:calc(100% + 4cqw);height:1px;width:17cqw;background:linear-gradient(90deg,transparent,var(--a));opacity:.7}
.horizon .name:after{right:auto;left:calc(100% + 2.7cqw);transform:rotate(180deg)}
.user .copy p:last-child{color:var(--ink)}
.compact{position:relative;height:32cqw;display:none;align-items:center;padding:0 7cqw;gap:7cqw}
.compact .portrait{width:20cqw;height:20cqw;border-radius:50%;flex:none;z-index:1}
.compact canvas{position:absolute;inset:0;width:100%;height:100%;z-index:2}.compact canvas.rear{z-index:0}
.compact .name{font-size:4.8cqw;margin-bottom:1.6cqw}.compact .meta{font:3cqw var(--roman)}
.compact.mini{height:32cqw;padding:0 8cqw;gap:7cqw}
.user .compact{flex-direction:row-reverse;text-align:right}.user .compact .portrait{box-shadow:1.45cqw 1.15cqw 0 .32cqw #fffdf4,1.6cqw 1.2cqw 0 .48cqw var(--rule),1.5cqw 1.5cqw 3.5cqw .65cqw var(--rule)}
.short .compact{display:flex}.short .starfield{display:none}.short .copy{padding-top:0}
.short .compact.mini{background:radial-gradient(ellipse 36% 86% at 18% 50%,var(--shade),transparent)}
.short .user .compact{background:radial-gradient(ellipse 36% 86% at 84% 50%,var(--shade),transparent)}
.user .compact .portrait{box-shadow:1.25cqw 1cqw 0 .22cqw color-mix(in srgb,var(--a) 14%,white),1.38cqw 1.15cqw 0 .33cqw var(--rule),1cqw 1cqw 3cqw var(--rule)}

.compact{isolation:isolate;overflow:hidden}
.compact .echo{position:absolute;inset:0;z-index:-1;overflow:hidden;mask-image:linear-gradient(90deg,#000 0%,#000b 25%,#0001 46%,#0001 63%,#000b 98%)}
.compact .echo img{object-position:50% 47%;transform:scale(1.14);filter:blur(1.95cqw) saturate(1.2);opacity:.34}
.compact .echo:after{content:"";position:absolute;inset:0;background:linear-gradient(transparent 38%,var(--panel) 104%)}
.plain .echo{display:none}.compact:after{content:"";position:absolute;z-index:-1;inset:0;opacity:.9;background:radial-gradient(circle at 82% 41%,white 0 .27cqw,transparent .44cqw),radial-gradient(circle at 88% 24%,white 0 .13cqw,transparent .24cqw),radial-gradient(circle at 91% 55%,white 0 .19cqw,transparent .35cqw),radial-gradient(circle at 73% 30%,white 0 .12cqw,transparent .24cqw)}
.user .compact:after{transform:scaleX(-1)}
.user .compact .portrait{box-shadow:1.32cqw 1.02cqw 0 .13cqw #fff,1.36cqw 1.15cqw .65cqw .36cqw #fff,1.45cqw 1.24cqw 1.5cqw .6cqw color-mix(in srgb,var(--a) 52%,white),1.63cqw 1.38cqw 4.4cqw 1.2cqw var(--rule)}
.user .compact:before{content:"";position:absolute;right:7.15cqw;bottom:6.65cqw;height:1cqw;width:1cqw;border-radius:50%;background:white;box-shadow:0 0 .7cqw .3cqw white,0 0 2cqw .6cqw var(--a);z-index:2}
.short .bar>.tools:last-child{display:flex}.short .bar>.tools:last-child label:last-child{display:none}

/* balanceMode */
.short .compact>div:last-child{flex:1;display:flex;align-items:center;gap:3.1cqw}
.short .user .compact>div:last-child{flex-direction:row-reverse}
.short .compact .name{margin:0;font-size:5.2cqw;white-space:nowrap}
.short .compact .meta{flex-direction:column;align-items:flex-end;gap:1.5cqw;font:3.05cqw var(--roman);letter-spacing:.06em;color:var(--text)}
.short .compact .meta small{font-size:2.85cqw;color:var(--muted)}
.short .user .compact .meta{align-items:flex-start}
.short .compact>div:last-child:after{content:"";order:1;flex:1;height:1px;background:linear-gradient(90deg,var(--rule),var(--a),var(--rule));opacity:.51}
.short .compact .meta{order:2}
.short .compact:after{opacity:.28}
.short .compact .echo{mask-image:linear-gradient(90deg,#000 0%,#0009 30%,#0002 53%,#0009 100%)}
.short .compact .echo:after{background:linear-gradient(transparent 10%,var(--panel) 103%)}
`,lt=`*{box-sizing:border-box}.meta{display:flex;align-items:center}\r
article{min-width:0;--rule:color-mix(in srgb,var(--a) 30%,transparent);--ink:color-mix(in srgb,var(--a) 84%,var(--text));--muted:color-mix(in srgb,var(--sub) 72%,var(--text))}\r
.card{border-radius:13px;background:var(--panel);color:var(--text);box-shadow:0 1px 2px #27231e0b,0 10px 26px #27231e09;overflow:hidden;container-type:inline-size}\r
.scene{height:76cqw;position:relative;isolation:isolate}.scene *{position:absolute}img{display:block;object-fit:cover;object-position:var(--x,54%) var(--y,23%);width:100%;height:100%}\r
.name{font:600 6.3cqw var(--serif);letter-spacing:.14em}.meta{font:3.1cqw var(--roman);letter-spacing:.075em;color:var(--muted);gap:2.2cqw;white-space:nowrap}.meta i{position:static;width:3px;height:3px;border-radius:50%;background:currentColor;opacity:.6}\r
.copy{padding:4.6cqw 7.6cqw 7cqw;font-size:clamp(15px,4.16cqw,18px);line-height:1.95;letter-spacing:.022em}.copy p{margin:0 0 .8em}.copy p:last-child{margin:0;color:var(--ink);font-weight:500}.copy p:last-child:before{content:"";display:inline-block;margin-right:.65em;height:.88em;border-left:2px solid var(--a);vertical-align:-.04em}\r
.mail{background:linear-gradient(175deg,var(--canvas),transparent 95%)}.stamp{width:45cqw;height:55cqw;left:6.8cqw;top:11cqw;transform:rotate(-6deg);filter:drop-shadow(0 1cqw 1.2cqw #57372425)}\r
.stamp div{inset:0;background:color-mix(in srgb,var(--panel) 82%,var(--a));mask:radial-gradient(circle at 0 50%,transparent .85cqw,#000 .95cqw) 0 0/100% 2.75cqw,radial-gradient(circle at 100% 50%,transparent .85cqw,#000 .95cqw) 0 0/100% 2.75cqw,radial-gradient(circle at 50% 0,transparent .85cqw,#000 .95cqw) 0 0/3cqw 100%,radial-gradient(circle at 50% 100%,transparent .85cqw,#000 .95cqw) 0 0/3cqw 100%;mask-composite:intersect;clip-path:polygon(0 0,100% 0,100% 100%,0 100%)}\r
.stamp img{top:2.6cqw;left:2.6cqw;width:39.8cqw;height:44.6cqw}.stamp small{bottom:2cqw;width:100%;text-align:center;font:2.6cqw var(--roman);letter-spacing:.24em;color:var(--ink)}\r
.mail .name{left:58%;top:34cqw;font:9cqw STXingkai,KaiTi,var(--serif);transform:rotate(-4deg)}.mail .post{width:45%;top:8cqw;left:42%;transform:rotate(10deg);color:var(--ink);opacity:.85}.mail .meta{left:57%;top:49cqw;border-top:1px solid var(--rule);border-bottom:1px solid var(--rule);padding:2cqw 0;width:36%;letter-spacing:0;gap:1.5cqw}.mail .plane{right:7%;bottom:3.2cqw;width:44%;color:var(--ink)}.mail:after{content:"";position:absolute;bottom:0;left:7.6%;right:7.6%;height:1px;background:repeating-linear-gradient(90deg,var(--rule) 0 5px,transparent 5px 9px)}\r
.top{margin:16px 0 12px}.label{font-size:18px}.scene{height:81cqw}.copy{font-size:clamp(14px,4.3cqw,17px);line-height:1.88;padding:4cqw 7cqw 6cqw}.copy p{margin-bottom:.55em;text-wrap:pretty}.meta{font-size:max(10px,3.3cqw);letter-spacing:.03em;gap:1.6cqw}.note{font-size:13px;margin-top:12px}.note b{font-weight:500}.mini{height:32cqw;position:relative;isolation:isolate}.mini *{position:absolute}.mini .meta{letter-spacing:0}.mini .name{font-size:5.6cqw}.mini .pic{width:20cqw;height:20cqw;left:8cqw;top:6cqw}.mini .name,.mini .meta{left:34cqw;top:8cqw}.mini .meta{top:18.7cqw}.mini .meta i{position:static}.miniCard{margin-top:14px}.miniCard .copy,.full .miniCard,.short .bigCard{display:none}.short .miniCard{margin:0}.short .miniCard .copy{display:block;padding-top:1cqw}\r
.mail .stamp{top:12cqw}.mail .post{top:10cqw}.mail .plane{bottom:5cqw}.mail .meta{font-size:3.35cqw;width:37%}.mail .name{top:35cqw}\r
.s1 .mini{background:linear-gradient(165deg,var(--canvas),var(--panel))}.s1 .mini .stamp{transform-origin:0 0;transform:rotate(-6deg) scale(.45);top:5cqw;left:6cqw}.s1 .mini .name{font:7cqw STXingkai,KaiTi,serif;left:33cqw;top:7cqw;transform:rotate(-4deg)}.s1 .mini .meta{top:17cqw;left:33cqw;border-top:1px solid var(--rule);padding-top:1.7cqw}.s1 .mini .post{width:42%;right:-7%;top:4.5cqw;color:var(--ink);opacity:.84;transform:rotate(10deg)}\r
.s2{--wine:color-mix(in srgb,var(--a) 33%,var(--text));--paper:color-mix(in srgb,var(--panel) 70%,var(--canvas));--display:Garamond,"Times New Roman",serif}\r
.issue,.s2 .mini{background:var(--paper);color:var(--wine)}.issue img,.slice{inset:0;width:100%;height:100%;clip-path:polygon(40% 0,100% 0,100% 68%,39% 100%,0 100%,0 84%)}.issue img{object-position:var(--x,54%) var(--y,23%)}\r
.issue .folio{left:5%;top:5%;width:23%;border-bottom:1px solid;font:italic 15cqw/.95 var(--display);letter-spacing:-.09em;padding-bottom:1.6cqw;text-align:right;padding-right:2.7cqw}\r
.folio:before{content:attr(data-prefix);position:absolute;top:.6cqw;left:1cqw;font:italic 5cqw var(--display)}\r
.issue .name{font-size:5cqw;left:6%;top:30%;letter-spacing:.1em}.mast{font:italic 25cqw/.97 var(--display);letter-spacing:-.042em;bottom:4.3cqw;white-space:nowrap;left:5%;transform:scaleX(1.04);transform-origin:left bottom}\r
.slice{color:#fff6e7;text-shadow:0 1px 6px #2c14274d;background:linear-gradient(transparent 52%,#25132255)}\r
.issue .meta{right:5%;bottom:2cqw;font-size:3cqw;color:var(--wine)}\r
.s2 .mini img{width:26%;left:4%;top:3.8cqw;height:24.4cqw}\r
.s2 .mini .mast{font-size:12cqw;left:35%;top:3cqw;bottom:auto}.s2 .mini .folio{right:4%;top:16cqw;font:italic 9cqw/1 var(--display);padding-left:5cqw;letter-spacing:-.09em}.s2 .mini .folio:before{font-size:3.4cqw}.s2 .mini .name{left:36%;top:18.4cqw;font-size:5cqw}.s2 .mini .meta{top:20cqw;left:50%;font-size:3.15cqw;gap:1cqw;color:inherit}\r
.s2 .mini:before{content:"";position:absolute;left:32%;top:3.8cqw;height:24.4cqw;border-left:1px solid var(--rule)}.s2 .mini:after{content:"";position:absolute;left:85%;height:18cqw;top:0;border-left:1px solid var(--rule);transform:skew(-39deg)}\r
.night .post,.night .mail .plane,.night .stamp small{color:color-mix(in srgb,var(--text) 53%,var(--a))}.issue .mast{font-size:27.5cqw}.s2 .mini .mast{font-size:14cqw}/* Compose one sheet for the artwork, masthead and message, including compact mode. */\r
.s2{--issue-sheet:var(--paper)}\r
.ink .s2:not(.night){--issue-sheet:color-mix(in srgb,var(--paper) 56%,#fff3df)}\r
.s2 .card,.s2 .card .issue,.s2 .card .mini,.s2 .card .copy{background:var(--issue-sheet)}\r
.mail{background:linear-gradient(155deg,var(--canvas),var(--panel) 85%)}\r
.mail:before,.s1 .mini:after{content:"";position:absolute;inset:0;pointer-events:none;background:var(--grain);opacity:.09;mix-blend-mode:multiply;z-index:8}\r
.s1 .mini .stamp{top:4cqw;transform:rotate(-6deg) scale(.41)}\r
.s1 .mini .post{top:3cqw}.s1 .mini .name{top:6cqw}.s1 .mini .meta{top:16cqw}\r
.reply.s1{--ink:color-mix(in srgb,#a44e5a 70%,var(--a));--rule:color-mix(in srgb,var(--ink) 32%,transparent)}\r
.reply.s1.night{--ink:#dfa0b3}.reply .mail{background:linear-gradient(145deg,color-mix(in srgb,var(--panel) 96%,#c28271),var(--canvas))}\r
.reply .mail:after,.reply .plane{display:none}\r
.reply .mail .stamp{left:auto;right:5cqw;top:9cqw;transform:rotate(6deg) scale(.95);z-index:3}\r
.reply .stamp div{background:color-mix(in srgb,var(--panel) 83%,#b47769)}.reply .stamp small{display:none}\r
.reply .stamp img{height:49.8cqw}\r
.reply .mail .name{left:10cqw;top:28cqw;font-size:12cqw;color:var(--text)}\r
.reply .mail .post{left:13cqw;top:4cqw;transform:rotate(-8deg);color:var(--ink);z-index:4}\r
.reply .mail .meta{top:42cqw;left:9cqw;justify-content:center;border-bottom:0;color:var(--ink)}\r
.reply .mini .stamp{left:auto;right:6.5cqw;top:2.8cqw;transform-origin:right top;transform:rotate(6deg) scale(.41)}\r
.reply .mini .post{left:-7cqw;right:auto;top:3cqw;transform:rotate(-9deg);color:var(--ink)}\r
.reply.s1 .mini .name{left:auto;right:33cqw;top:6.8cqw}\r
.reply.s1 .mini .meta{left:auto;right:33cqw;top:16cqw;color:var(--ink)}\r
.fold{inset:0;width:100%;height:100%;pointer-events:none;z-index:0}\r
.wax{width:16.3cqw;height:16.3cqw;left:35cqw;bottom:4.3cqw;filter:drop-shadow(0 .48cqw .55cqw #4b202545);transform:rotate(-8deg)}\r
.reply .mail .name,.reply .mail .meta{z-index:2}\r
.s2 .scene{height:87cqw}.s2 .mini .mast{font-size:13cqw}.s2 .mini img{top:2.5cqw}\r
.s2 .mini .name{top:16.5cqw}.s2 .mini .meta{top:18.6cqw}.s2 .mini .folio{top:15.5cqw}\r
.reply.s2 .issue img,.reply.s2 .slice{clip-path:polygon(0 0,66% 0,100% 73%,100% 74%,45% 100%,0 74%)}\r
.reply .issue .folio{left:auto;right:5%}.reply .issue .name{left:auto;right:6%}\r
.reply .issue .meta{right:4%;font-size:2.94cqw}\r
.barcode{left:4.5%;bottom:3.7%;height:4.7cqw;width:14.7cqw;opacity:.8;background:repeating-linear-gradient(90deg,currentColor 0 .32cqw,transparent .32cqw .65cqw,currentColor .65cqw 1.35cqw,transparent 1.35cqw 1.64cqw,currentColor 1.64cqw 1.89cqw,transparent 1.89cqw 2.5cqw)}\r
.reply.s2 .mini img{left:auto;right:3%}.reply.s2 .mini .mast{left:5%}\r
.reply.s2 .mini .name{left:6%}.reply.s2 .mini .meta{left:17%}.reply.s2 .mini .folio{right:34%;top:14cqw;font-size:8.4cqw}\r
.reply.s2 .mini:before{left:auto;right:31.5%;top:2.5cqw}\r
.reply.s2 .mini:after{left:50%;top:auto;bottom:0;height:11cqw}\r
.s2 .mini:before{top:2.5cqw}.s2 .mast{bottom:6cqw}\r
.s2 .mini .meta{white-space:nowrap;letter-spacing:0;font-size:2.65cqw;gap:.7cqw}\r
.s2 .mini .mast{bottom:auto}.s1 .mini .meta{font-size:3cqw;gap:1.35cqw;letter-spacing:0}\r
\r
.s1 .stamp{filter:drop-shadow(.2cqw .55cqw .55cqw #4d302533) drop-shadow(0 .25cqw .2cqw #5122131c)}\r
.s1 .stamp div{mask-size:100% 3.05555cqw,100% 3.05555cqw,3cqw 100%,3cqw 100%}\r
.s1 .stamp div{background:color-mix(in srgb,var(--panel) 75%,var(--ink))}\r
.reply.s1 .stamp div{background:color-mix(in srgb,var(--panel) 81%,#ae7764)}\r
.s1 .stamp div,.reply.s1 .stamp div{mask-image:radial-gradient(circle at 0 50%,transparent .99cqw,#000 1.08cqw),radial-gradient(circle at 100% 50%,transparent .99cqw,#000 1.08cqw),radial-gradient(circle at 50% 0,transparent .99cqw,#000 1.08cqw),radial-gradient(circle at 50% 100%,transparent .99cqw,#000 1.08cqw)}\r
.reply .mail .name{font:13cqw STKaiti,KaiTi,var(--serif);top:25.6cqw;left:9.2cqw}\r
.reply .mini .name{font:8.3cqw STKaiti,KaiTi,var(--serif);right:32cqw;top:5cqw}\r
.reply .mini .meta{width:30cqw;right:32cqw;justify-content:flex-end}\r
.reply.s1 .mini .post{left:-4.7cqw;width:39cqw;top:3.4cqw}\r
.reply .mail .post{left:15cqw;top:4cqw}.reply .mail .stamp{top:8.6cqw}\r
.reply.s1 .mini{background:linear-gradient(155deg,color-mix(in srgb,var(--panel) 95%,#c28271),var(--canvas))}\r
.reply.s1.night .stamp div{background:color-mix(in srgb,var(--panel) 65%,#a8767e)}\r
.night .fold{opacity:.32}\r
.s2 .issue{height:92cqw}\r
.s2 .issue img,.s2 .issue .clip,.s2 .issue .slice{clip-path:polygon(40% 0,100% 0,100% 69%,27% 100%,0 100%,0 84%)}\r
.reply.s2 .issue img,.reply.s2 .issue .clip,.reply.s2 .issue .slice{clip-path:polygon(0 0,72% 0,100% 73%,100% 74%,45% 100%,0 74%)}\r
.s2 .issue .name{font-size:5.6cqw}\r
.reply.s2 .issue .folio{width:20.3%;top:5%;right:4.7%;font-size:14.8cqw;letter-spacing:-.09em;padding-right:1.3cqw}\r
.reply .issue .folio:before{left:-.6cqw;font-size:4.5cqw}\r
.s2 .issue .mast{font-size:29.7cqw;bottom:6.7cqw}\r
.s2 .issue .meta{bottom:3cqw}\r
.ink .s2:not(.night) .issue .mast{color:color-mix(in srgb,var(--a) 32%,#4c2127);text-shadow:0 0 3cqw #fff6e8,0 0 5cqw #fff5e3}\r
.ink .s2:not(.night) .slice{background:linear-gradient(transparent 56%,rgba(255,245,229,.12) 63%,rgba(255,245,229,.69) 77%,rgba(255,245,229,.46) 84%,transparent 95%)}\r
.ink .s2:not(.night) .issue{background:color-mix(in srgb,var(--paper) 56%,#fff3df)}\r
.ink .s2:not(.night) .mini{background:color-mix(in srgb,var(--paper) 56%,#fff3df)}\r
.s2 .mini .meta{font-size:2.85cqw}.s2 .mini .mast{font-size:13.4cqw}\r
.reply .issue .barcode{opacity:.65}\r
.s2 .reply .mini .meta{font-size:2.75cqw}\r
.s1 .mail:before,.s1 .mini:after{opacity:.054}\r
\r
.reply.s2 .mini .name{left:6%;top:16.5cqw;right:auto;transform:none;font:600 5.1cqw var(--serif)}\r
.reply.s2 .mini .meta{right:auto;top:18cqw;left:16.2%;justify-content:flex-start;border:0;padding:0;width:auto}\r
.reply.s2 .mini .folio{top:15.5cqw;right:34.6%}\r
.reply.s2 .issue .folio{width:18.2%;right:3.9%;font-size:14.2cqw;padding-right:.35cqw}\r
.reply.s2 .issue .folio:before{font-size:4.2cqw;left:.3cqw}\r
.reply.s2 .issue .name{right:4.5%}\r
.ink .s2:not(.night) .issue .mast{text-shadow:0 0 2.4cqw #fff8e8ac,0 0 4.5cqw #fff3e39c}\r
.s1 .stamp .clip img{border-radius:.2cqw}\r
\r
.publication .reply.s1 .stamp .clip{height:49.8cqw}\r
.publication .reply.s1 .stamp .clip img{height:100%}\r
.publication .stamp div{overflow:hidden}\r
.publication .reply.s2 .mini .clip{left:auto;right:3%;top:2.5cqw}\r
.publication .s2 .mini .clip{top:2.5cqw}\r
.publication .s2 .mini .clip img{width:100%;height:100%;top:0;left:0}\r
.publication .s2 .issue .clip img{width:100%;height:100%;top:0;left:0;clip-path:none}\r
.publication .reply .mail .meta{width:37cqw;top:42cqw;left:8.3cqw}\r
.publication .reply.s1 .mini .name{right:32cqw;left:auto}\r
.publication .reply.s1 .mini .meta{right:32cqw;left:auto}\r
.publication .reply.s1 .mini .post{left:-4.7cqw;right:auto}\r
.publication .reply .issue .meta{right:4%;bottom:3cqw}\r
.publication .s2 .mini .mast{bottom:auto}\r
.publication .s1 .mini .meta{font-size:3cqw;letter-spacing:0}\r
.publication .s1 .mini .name{z-index:2}\r
.publication .s1 .mini .stamp{top:4cqw}\r
.publication .reply.s1 .mini .stamp{top:2.8cqw;left:auto;right:6.5cqw}\r
.publication .s2 .mini .folio{top:15.5cqw}\r
.publication .s2 .mini,.publication .s1 .mini{height:29cqw}\r
.publication .s2 .issue .meta,.publication .s2 .mini .meta{letter-spacing:0}\r
.publication .s1 .mini .post{color:var(--ink)}\r
.publication .s1 .mini .stamp img{object-position:var(--x) var(--y)}\r
.publication .s1 .mail .stamp img{object-position:var(--x) var(--y)}\r
.publication .stamp img,.publication .issue img,.publication .s2 .mini img{transform:scale(calc(var(--z) * var(--close,1)));transform-origin:var(--ox,var(--x)) var(--oy,var(--y))}\r
.publication .reply .stamp img{--close:1.15;--ox:24%;--oy:14%}\r
.publication .reply .issue img{--close:1.08;--ox:74%;--oy:23%}\r
.publication .reply .issue .clip img{object-position:var(--x) var(--y)}\r
.publication .s2.night .barcode{color:var(--text)}\r
.publication .reply .issue .folio{left:auto}\r
.publication .reply .issue .name{left:auto}\r
.publication .s2 .issue img{clip-path:none!important}\r
`,pt=`*{box-sizing:border-box}.meta{display:flex;align-items:center}\r
article{min-width:0;--rule:color-mix(in srgb,var(--a) 30%,transparent);--ink:color-mix(in srgb,var(--a) 84%,var(--text));--muted:color-mix(in srgb,var(--sub) 72%,var(--text))}\r
.card{border-radius:13px;background:var(--panel);color:var(--text);box-shadow:0 1px 2px #27231e0b,0 10px 26px #27231e09;overflow:hidden;container-type:inline-size}\r
.scene{height:76cqw;position:relative;isolation:isolate}img{display:block;object-fit:cover;object-position:var(--x,54%) var(--y,24%);transform:scale(var(--z,1));transform-origin:var(--x,54%) var(--y,24%);width:100%;height:100%}\r
.name{font:600 6.3cqw var(--serif);letter-spacing:.14em}.meta{font:3.1cqw var(--roman);letter-spacing:.075em;color:var(--muted);gap:2.2cqw;white-space:nowrap}.meta i{position:static;width:3px;height:3px;border-radius:50%;background:currentColor;opacity:.6}\r
.tools,.modes,.nav,.foot,.nav button,.head,.caption,.group,.mat,.stub,.meta,.mini,.filmTop,.miniInfo,.ruler{display:flex;align-items:center}\r
article{--ink:color-mix(in srgb,var(--a) 69%,var(--text));--shade:color-mix(in srgb,var(--panel) 90%,var(--a));--edge:color-mix(in srgb,var(--text) 18%,transparent);--metal:color-mix(in srgb,#a78144 58%,var(--text));--darkink:color-mix(in srgb,var(--a) 36%,#1a1920)}\r
.night{--metal:color-mix(in srgb,#dcb67c 70%,var(--text));--darkink:color-mix(in srgb,var(--a) 18%,#0c0b11);--edge:color-mix(in srgb,var(--text) 22%,transparent)}\r
.card{border-radius:10px;box-shadow:0 1px 2px #1514140a,0 6px 20px #27231e06}\r
.scene{height:auto;padding:5cqw 5cqw 0}.frame{height:51cqw;position:relative}.portrait{overflow:hidden;position:relative;isolation:isolate;width:100%;height:100%}\r
.caption{margin:0 1.4cqw;height:17cqw;border-bottom:1px solid var(--edge);justify-content:space-between;gap:2cqw}\r
.head{align-items:flex-start;flex-direction:column;gap:1.3cqw}.name{font:600 5.75cqw/1.15 var(--serif);letter-spacing:.14em}\r
.eyebrow{color:var(--ink);font:italic 3.1cqw/1.04 var(--roman);letter-spacing:.035em;white-space:nowrap}\r
.meta{gap:1.55cqw;font:clamp(10px,2.95cqw,14px) var(--code);letter-spacing:0;color:var(--muted)}\r
.meta i{width:2px;height:2px}.copy{padding:4.4cqw 6.4cqw 5.6cqw;font-size:clamp(14px,3.92cqw,17px);line-height:1.86;text-wrap:pretty}.copy p{margin-bottom:.65em}\r
.miniCard{margin-top:14px}.mini{position:relative;height:28cqw;gap:5cqw;padding:3.5cqw 5cqw}.miniInfo{gap:2.4cqw;align-items:flex-start;flex-direction:column}.mini .name{font-size:5.25cqw}.mini .frame{width:37cqw;height:21cqw}.mini .meta{font-size:clamp(9.5px,2.75cqw,13px)}\r
.miniCard .copy,.short .bigCard,.full .miniCard{display:none}.short .miniCard{margin:0}.short .miniCard .copy{display:block;padding-top:2cqw}\r
.quiet .en{display:none!important}\r
/* 实体唱片 */\r
.record .frame{overflow:hidden;border-radius:.7cqw;display:flex;background:var(--canvas);box-shadow:0 .7cqw 1.5cqw #160d1815}\r
.record .portrait{flex:1;min-width:0}\r
.groove,.lp{background-color:#161619;background-image:repeating-radial-gradient(circle at var(--origin,50% 50%),#ffffff24 0,transparent .9px,#0005 1.5px,transparent 2.35px,#ffffff24 2.95px),conic-gradient(from -24deg at var(--origin,50% 50%),#111114,#57575b 8%,#0c0c0e 14%,#28282b 26%,#111113 39%,#252629 48%,#69686e 57%,#272629 61%,#101011 72%,#66636a 81%,#151517 88%,#37383a 94%,#111114)}\r
/* 局部露出盘沿 */\r
.pull{background:var(--shade)!important}\r
.pull .sleeve{position:absolute;inset:0 16% 0 0;z-index:1;display:flex;flex-direction:column;box-shadow:1.2cqw 0 1.8cqw #09071066;background:var(--panel);border:1px solid var(--edge)}\r
.sleeve .portrait{flex:auto;min-height:0}\r
.sleeve footer{height:7.3cqw;display:flex;align-items:center;justify-content:space-between;padding:0 2.3cqw;color:var(--ink);font:2.45cqw var(--code);letter-spacing:.05em;border-top:1px solid var(--edge)}\r
.sleeve footer em{font:italic 3.25cqw var(--roman)}\r
.pull .groove{position:absolute;border-radius:50%;width:74cqw;height:74cqw;top:-11.5cqw;right:1.4cqw;box-shadow:0 0 0 .4cqw #111,0 .8cqw 1.4cqw #08080f49,inset 0 0 0 .25cqw #767676}\r
.groove:after,.groove:before{position:absolute;content:"";border-radius:50%;inset:5%;border:1px solid #08080a;box-shadow:0 0 0 1px #eeeeee28}\r
.groove:before{inset:13%}\r
\r
/* 小图沿用夜曲 */\r
.record .mini{isolation:isolate;overflow:hidden;background:var(--canvas);gap:6cqw}\r
.flip .record .mini{flex-direction:row-reverse}.flip .record .miniInfo{align-items:flex-end}.flip .record .lp{right:auto;left:-6cqw}\r
.flip .record .caption{flex-direction:row-reverse}.flip .record .head{align-items:flex-end}\r
.record .s1 .mini{justify-content:space-between;flex-direction:row-reverse;padding:2.5cqw 4.5cqw 2.5cqw 6.5cqw;background:var(--panel);height:31cqw}\r
.flip .record .s1 .mini{flex-direction:row}\r
.record .s1 .mini .frame{width:46cqw;height:26cqw}\r
.mini .sleeve footer{height:4.9cqw;font-size:2.2cqw;padding:0 1.1cqw}.mini .sleeve footer em{font-size:2.2cqw}\r
.mini .pull .groove{width:37cqw;height:37cqw;top:-5.5cqw;right:.9cqw}.flip .record .mini .pull .groove{left:.9cqw}\r
.record .s1 .miniInfo:before{content:attr(data-title);font:italic 3.3cqw Georgia;color:var(--ink)}.quiet .record .miniInfo:before{display:none}\r
.record .s1 .miniInfo{gap:1.45cqw}\r
.tickets .mini{height:32cqw;padding:2.5cqw 3cqw}\r
.record .pull .sleeve{--paper:color-mix(in srgb,var(--canvas) 90%,var(--metal));--g:color-mix(in srgb,var(--metal) 73%,var(--ink));border:0;padding:.8cqw .8cqw 0;background:linear-gradient(135deg,var(--paper),var(--panel) 66%,var(--paper));box-shadow:inset 0 0 0 1px var(--edge),1cqw 0 1.5cqw #100b0f4a}\r
.record .pull .portrait{box-shadow:0 0 0 1px var(--rule)}\r
.record .sleeve footer{flex:0 0 8.1cqw;padding:0 1.6cqw;gap:1.6cqw;position:relative;color:var(--ink);border:0;background:linear-gradient(90deg,transparent,#ffffff14,transparent)}\r
.record .sleeve footer:after{content:"";position:absolute;bottom:.75cqw;height:1px;left:.7cqw;right:.7cqw;background:linear-gradient(90deg,var(--g),var(--rule) 40%,var(--g));opacity:.52}\r
.record .sleeve footer em{font:italic 3.35cqw var(--roman);letter-spacing:-.015em;white-space:nowrap}\r
.labelmark{width:4.8cqw;aspect-ratio:1;border-radius:50%;background:repeating-radial-gradient(closest-side,transparent 0 50%,currentColor 52% 58%,transparent 61% 70%,currentColor 72% 77%,transparent 80% 91%,currentColor 93% 99%);position:relative;color:var(--g)}\r
.labelmark:after{content:"";position:absolute;inset:25%;background:currentColor;clip-path:polygon(50% 0,61% 39%,100% 50%,61% 61%,50% 100%,39% 61%,0 50%,39% 39%)}\r
.foilrule{height:1px;flex:1;background:linear-gradient(90deg,var(--rule),var(--g),var(--rule));position:relative}\r
.foilrule:after{content:"";position:absolute;top:50%;left:50%;width:1.2cqw;height:1.2cqw;background:var(--g);transform:translate(-50%,-50%) rotate(45deg);box-shadow:0 0 0 .5cqw var(--paper)}\r
.record footer small{font:2.6cqw var(--roman);color:var(--g)}\r
.edition{border-left:1px solid var(--rule);padding-left:1.7cqw;white-space:nowrap;letter-spacing:.05em}\r
.record .mini .sleeve{padding:.45cqw .45cqw 0}\r
.record .mini .sleeve footer{flex-basis:5.3cqw;gap:.9cqw;padding:0 .6cqw}\r
.record .mini .sleeve footer em{font-size:2.2cqw}.record .mini .labelmark{width:3.4cqw}.record .mini .sleeve footer small,.record .mini .foilrule:after{display:none}.record .mini .edition{padding-left:0;border:none;font-size:2.1cqw}.record .mini .sleeve footer:after{bottom:.3cqw}\r
\r
.record .s1 .labelmark{background:none;width:3.7cqw;flex:none}\r
.record .s1 .labelmark:after{inset:3%;clip-path:polygon(50% 0,57% 34%,65% 43%,100% 50%,65% 57%,57% 65%,50% 100%,43% 65%,35% 57%,0 50%,35% 43%,43% 34%)}\r
.record .s1 .mini .labelmark{width:2.5cqw}\r
.record .s1 .foilrule{height:.38cqw;min-height:1px;min-width:5cqw;position:relative;background:linear-gradient(90deg,var(--g),var(--ink) var(--pos,42%),var(--rule) var(--pos,42%),transparent);border-radius:2px}\r
.record .s1 .foilrule:after{display:block;left:var(--pos,42%);width:1.45cqw;height:1.45cqw;box-shadow:0 0 0 .34cqw var(--paper),0 0 1.25cqw var(--rule);background:linear-gradient(145deg,var(--ink),var(--metal));border-radius:.2cqw}\r
.record .s1 .mini .foilrule:after{width:.95cqw;height:.95cqw}\r
.record .s1 .sleeve footer em{max-width:52%;overflow:hidden;text-overflow:ellipsis;font-family:var(--brandfont,Georgia,serif);font-style:var(--slant,italic)}\r
.record .s1 .mini .sleeve footer em{max-width:49%}\r
.press{display:block;width:100%;height:auto;overflow:visible;filter:drop-shadow(0 .12em .07em #3e281c32) drop-shadow(0 .32em .47em #5345392e)}\r
.letterpress{filter:drop-shadow(.6px 1.5px 0 #fffc)}\r
.smallPress{width:47%;flex:none;filter:drop-shadow(0 .55cqw .6cqw #45342433)}\r
.tickets .s2 .smallPress{width:44%}\r
.tickets .mini{padding:3cqw 4cqw;gap:5cqw;height:30cqw}\r
.tickets .mini .meta .meta{font-size:2.7cqw}\r
.tickets .s2 .mini .meta{font-size:2.42cqw}\r
.record .folio{position:relative;background-color:#1b1c22;color:#e1bb84;isolation:isolate;box-shadow:0 .55cqw 1.3cqw #18151228;border-radius:.9cqw;overflow:hidden}\r
.folio:after{content:"";background-image:var(--fibres);position:absolute;inset:0;opacity:.043;mix-blend-mode:screen;pointer-events:none}\r
.folio .linen{position:absolute;inset:2.6% auto 5.6% 0;width:5.5%;display:flex;flex-direction:column;align-items:center;justify-content:space-between;padding:2.1% 0 1.5%;border-right:1px solid #d5af7888}\r
.folio .linen .spark{width:43%;height:auto;aspect-ratio:1;background:currentColor;clip-path:polygon(50% 0,59% 37%,100% 50%,59% 61%,50% 100%,39% 61%,0 50%,39% 37%)}\r
.folio .linen .imprint{writing-mode:vertical-rl;transform:rotate(180deg);font:var(--slant,italic) 2.65cqw var(--brandfont,Georgia,serif);max-height:76%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;letter-spacing:.03em}\r
.folio .linen b{font:italic 2.55cqw Georgia}\r
.folio .portrait{position:absolute;inset:5% 31.5% 8.3% 6.65%;width:auto;height:auto;border-radius:.5cqw;z-index:1}\r
.folio .engraving{position:absolute;inset:0;width:100%;height:100%}\r
.folio .letter{position:absolute;inset:0 auto auto 0;width:1px;height:1px;overflow:hidden;clip-path:inset(50%)}\r
.folio .plate-b,.flip .folio .plate-a{display:none}\r
.flip .folio .plate-b{display:block}\r
.folio .engraving{shape-rendering:geometricPrecision}\r
.mini .folio .delicate{display:none}\r
.mini .folio .engraving .armLine{stroke-width:4}\r
.mini .folio .monogram{stroke:currentColor;stroke-width:1.55;stroke-linejoin:round}\r
.mini .folio .engraving .edge{stroke-width:2.65}\r
.folio .disc{position:absolute;left:37%;top:32%;width:60%;height:130%;border-radius:50%;clip-path:inset(0 0 52.7% 38%);background:conic-gradient(from 0deg,#27272d 0deg,#313139 24deg,#44434a 40deg,#28282e 56deg,#17171c 80deg,#16161a 110deg,#24242a 360deg)}\r
.folio .disc:after{content:'';position:absolute;inset:0;border-radius:50%;background:repeating-radial-gradient(closest-side,transparent 0px,#eee7ef09 1px,transparent 2px,transparent 3.5px)}\r
.flip .record .folio{transform:scaleX(-1)}.flip .record .folio .linen,.flip .record .folio .portrait,.flip .record .folio .letter{transform:scaleX(-1)}\r
.flip .record .folio .linen{border-left:1px solid #d5af7888;border-right:0}\r
.record .s2 .mini{flex-direction:row-reverse;justify-content:space-between;gap:2cqw;padding:2.1cqw 3cqw 2.1cqw 5cqw;background:var(--panel);height:31cqw}\r
.record .s2 .mini .folio{width:54cqw;height:26cqw}.record .s2 .mini .folio .linen{width:7%}.record .s2 .mini .folio .linen b{font-size:1.75cqw}\r
.record .s2 .mini .folio .imprint{font-size:1.86cqw}.record .s2 .mini .folio .portrait{left:8.1%}\r
\r
.flip .record .s2 .mini{flex-direction:row;padding:2.1cqw 5cqw 2.1cqw 3cqw}\r
.record .s2 .mini .meta{font-size:2.52cqw}\r
.record .s2 .bigCard .folio{height:42cqw;margin-top:5cqw;margin-bottom:1cqw}\r
.record .s2 .bigCard .scene{padding-top:.01cqw}\r
.tickets .mini .smallPress{width:100%;filter:drop-shadow(0 .45cqw .7cqw #4534242b)}\r
.tickets .mini{padding:2.8cqw 3.6cqw;height:auto}\r
`,D=new Map;function dt(a,i){if("adoptedStyleSheets"in a&&"replaceSync"in CSSStyleSheet.prototype){let r=D.get(i);r||(r=new CSSStyleSheet,r.replaceSync(i),D.set(i,r)),a.adoptedStyleSheets=[r]}else{const r=document.createElement("style");r.textContent=i,a.prepend(r)}}const R=document.createElement("canvas");R.width=R.height=1;const P=R.getContext("2d",{willReadFrequently:!0});function K(){const a=getComputedStyle(document.documentElement),i=(c,l)=>a.getPropertyValue(c).trim()||l;P.fillStyle="#6288cc",P.fillStyle=i("--stnd-accent",i("--SmartThemeQuoteColor","#6288cc")),P.fillRect(0,0,1,1);const r="#"+Array.from(P.getImageData(0,0,1,1).data.slice(0,3),c=>c.toString(16).padStart(2,"0")).join(""),p=i("--stnd-text1",i("--SmartThemeBodyColor","#394559"));P.fillStyle=p,P.fillRect(0,0,1,1);const e=P.getImageData(0,0,1,1).data[1]>148,o=i("--stnd-bg2",i("--SmartThemeBlurTintColor",e?"#191f2c":"#fff"));return{a:r,text:p,dark:e,panel:o,canvas:i("--stnd-bg1",o),sub:i("--stnd-text2",p)}}function mt(a,i,r){const p=+i,e='<div class="name"></div>',o='<div class="meta"></div>';if(a==="letter"||a==="issue"){const t=a==="letter"?1:2;return["publication","s"+t+(i?" reply":""),r?'<div class="mini">'+X.minis[t]+"</div>":X.scenes[t]]}if(a==="celestial"){const t='<div class="portrait"><img alt=""></div>',$='<canvas class="rear"></canvas>',k="<canvas></canvas>",b=`<div class="starfield ${i?"horizon":"sphere"}"><div class="atmos">${t}</div>${i?'<div class="cut">'+t+"</div>":$+t}${k}${e}${o}</div>`,q=`<div class="compact ${i?"":"mini"}"><div class="echo"><img alt=""></div>${i?t:$+t+k}<div>${e}${o}</div></div>`;return["astro",i?"user":"char",r?q:b]}const c=a==="premiere",l=c?r?et(i):tt(i):it[p+1],s='<div class="mini">'+l+(c?"":'<div class="miniInfo">'+e+o+"</div>")+"</div>",y='<div class="scene">'+l+'<div class="caption"><div class="head"><div class="eyebrow en"></div>'+e+"</div>"+o+"</div></div>";return[c?"tickets":"record","s"+(p+ +!c),r?s:y]}function ft(a,i,r){"adoptedStyleSheets"in a&&(a.adoptedStyleSheets=[]);const p=i.mode==="top-left"||r.small||i.mode==="off",e=document.createElement("div");e.id="chat",e.innerHTML='<div class="mes"><div class="mesAvatarWrapper"><div class="avatar"><img alt=""></div></div><div class="mes_block"><div class="ch_name"><div class="alignItemsBaseline"><span class="name_text"></span><div class="stn-mes-meta"></div></div></div></div></div>',r.small&&e.firstElementChild.setAttribute("data-stm-small-avatar",""),p&&e.querySelector(".ch_name").prepend(e.querySelector(".mesAvatarWrapper")),e.querySelector("img").src=r.src,e.style.setProperty("--stm-mes-avatar","url("+JSON.stringify(r.src)+")"),e.querySelector(".name_text").textContent=r.name;const o=e.querySelector(".stn-mes-meta");for(const l of[r.no?"#"+r.no:"",[i.showDate?r.date:"",r.clock].filter(Boolean).join(" "),r.count?r.count+" "+i.labels.unit:""].filter(Boolean)){const s=document.createElement("span");s.textContent=l,o.append(s)}const c=document.createElement("style");c.textContent="*{box-sizing:border-box}.mes{display:flex;overflow:hidden;gap:8px}.ch_name{display:flex;gap:10px;align-items:center}.avatar img{width:50px;height:50px;border-radius:50%;object-fit:cover}.stn-mes-meta{font-size:12px}"+J(i).replace(/html body #chat/g,"#chat"),a.replaceChildren(c,e)}const Z=new WeakMap,_=new ResizeObserver(a=>{for(const{target:i}of a)Z.get(i)?.()});function F(a){_.unobserve(a),Z.delete(a)}function ht(a,i,r,p=K()){F(a);const e=a.shadowRoot??a.attachShadow({mode:"open"}),{mode:o,labels:c}=i,{user:l,small:s}=r;if(!U(o))return a.parentElement?.style.removeProperty("--stm-portrait-paper"),ft(e,i,r);const y=o==="celestial"?"":Y(),[t,$,k]=mt(o,l,s);e.innerHTML=`<main class="${s?"short":"full"} ${l?"flip":""}" data-lunar="cycles"><div class="collection ${t}"><article class="${$}"><div class="card ${s?"miniCard":"bigCard"}">${k}</div></article></div></main>`,dt(e,(t==="publication"?lt:t==="astro"?ct:pt)+st);const b=e.querySelector("article"),q=n=>Array.from(e.querySelectorAll(n)),w=(n,d)=>q(n).forEach(x=>x.textContent=d);for(const[n,d]of Object.entries(p))typeof d=="string"&&b.style.setProperty("--"+n,d);b.classList.toggle("night",p.dark),b.classList.toggle("ticket-theme",o==="premiere"&&i.ticketTheme);const{x:L,y:T,zoom:A}=l?i.userCrop:i.characterCrop;for(const[n,d]of Object.entries({x:L+"%",y:T+"%",z:String(A/100),grain:"url("+y+")",fibres:"url("+y+")"}))b.style.setProperty("--"+n,d);if(t==="publication"){for(const n of q("img")){const d=document.createElement("span");d.className="clip",n.replaceWith(d),d.append(n)}if(l&&o==="letter"){const n=e.querySelector(".scene");n?.insertAdjacentHTML("afterbegin",ot),n?.insertAdjacentHTML("beforeend",nt),q(".post > path,.post > circle").forEach(d=>d.setAttribute("transform","translate(180 0) scale(-1 1)")),e.querySelector(".post g")?.setAttribute("transform","translate(80 0)")}l&&o==="issue"&&e.querySelector(".issue")?.insertAdjacentHTML("beforeend",'<div class="barcode"></div>'),w(".mast",c.mast),w(".folio",r.no),q(".folio").forEach(n=>n.dataset.prefix=r.no?c.prefix:""),w(".stamp small",c.stamp),w('.post text[y="29"]',c.post),w('.post text[y="55"]',r.clock)}const S=r.count?[r.count,c.unit].filter(Boolean).join(" "):"",G=r.no?"#"+r.no.padStart(3,"0"):"";for(const n of q(".name")){const d=document.createElement("span");d.className="fitted",d.textContent=r.name,n.replaceChildren(d)}for(const n of q(".meta")){const d=o==="letter"?[G,S]:o==="premiere"?[S]:o==="celestial"?[G,r.clock,S]:[r.clock,S];if(n.replaceChildren(),o==="celestial"&&s){const x=document.createElement("small");x.textContent=S,n.append([G,r.clock].filter(Boolean).join("　"),x)}else for(const x of d.filter(Boolean))n.childNodes.length&&n.append(document.createElement("i")),n.append(x)}if(o==="vinyl"&&(w(".eyebrow",c.album),w(".sleeve em,.imprint",c.label),w("footer small",c.speed),w(".num",r.no),w(".letter",l?c.sideB:c.sideA),q(".miniInfo").forEach(n=>n.dataset.title=c.album),l&&c.sideB!=="B")){const n=e.querySelector(".monogram"),d=document.createElementNS("http://www.w3.org/2000/svg","text");d.setAttribute("transform","scale(-1 1)"),d.setAttribute("text-anchor","middle"),d.setAttribute("y","80"),d.setAttribute("font-size","80"),d.setAttribute("font-family","Georgia,serif"),d.textContent=c.sideB,n.replaceChildren(d)}if(o==="premiere"){w(".eyebrow",c.caption);for(const h of q(".letterpress text, textPath"))h.childElementCount||(h.textContent==="PREMIÈRE"?h.textContent=c.premiere:h.textContent==="STARPORT"?h.textContent=c.cinema:h.textContent==="CINEMA"&&(h.textContent=c.theatre));if(w(".tn",r.no),w(".tt",r.clock),s){const h=e.querySelector('text[y="143"]');h.textContent=r.name,Array.from(r.name).length>5&&(h.setAttribute("textLength","320"),h.setAttribute("lengthAdjust","spacingAndGlyphs")),w('text[y="197"]',[r.clock,S].filter(Boolean).join(" · "))}const n=e.querySelector("svg.press"),d=h=>rt(n,h,A/100,L/100,T/100);d(1);const x=new Image;x.onload=()=>{n.isConnected&&x.naturalHeight&&d(x.naturalWidth/x.naturalHeight)},x.src=r.src,n.querySelector(".printPhoto").setAttribute("href",r.src)}if(i.showDate&&r.date){b.classList.add("dated");const n=document.createElement("time");if(n.textContent=r.date,n.className="portrait-day",o==="premiere"&&s){const d=e.querySelector('text[y="197"]');d.setAttribute("y","218");const x=d.cloneNode(!1);x.setAttribute("y","181"),x.removeAttribute("textLength"),x.textContent=r.date,d.before(x)}else o==="celestial"&&!s?e.querySelector(".meta").before(n):o==="issue"&&s?e.querySelector(".folio").after(n):o==="issue"?e.querySelector(".meta").prepend(n,document.createElement("i")):e.querySelector(".meta").prepend(n)}if(S)for(const n of q('.meta, .smallPress text[y="197"]'))n.dataset.stmMetric="",n.title="查看本楼用量明细";for(const n of e.querySelectorAll("img"))n.alt=r.name,n.draggable=!1,n.src=r.src;Z.set(a,()=>{if(!a.isConnected||!a.clientWidth)return;const n=a.clientWidth/100;for(const h of q(".mast"))h.offsetWidth&&(h.style.transform="scaleX("+(s?l?45.5:43.2:89)*n/h.offsetWidth+")");const d=o==="issue"?s?39:l?11:17:o==="letter"?s?31:34:s?o==="vinyl"?34:29:41;for(const h of q(".name")){const v=h.querySelector(".fitted");if(h.style.width="max-content",v.style.cssText="",o==="issue"&&!s&&Array.from(r.name).length>=3&&/[\u3040-\u30ff\u3400-\u9fff\uac00-\ud7af]/u.test(r.name)){h.classList.add("vertical-byline");const H=n*(l?26:31);v.offsetHeight>H&&(v.style.fontSize=Math.max(11,parseFloat(getComputedStyle(v).fontSize)*H/v.offsetHeight)+"px"),v.offsetHeight>H&&(v.style.transform="scaleY("+H/v.offsetHeight+")");continue}const j=n*d;if(v.offsetWidth>j&&(v.style.letterSpacing=".035em"),v.offsetWidth>j){const H=parseFloat(getComputedStyle(v).fontSize);v.style.fontSize=Math.min(H,Math.max(11,H*(j-1)/v.offsetWidth))+"px"}v.offsetWidth>j&&(v.style.transform="scaleX("+j/v.offsetWidth+")",h.style.width=j+"px")}for(const h of q(".meta")){const v=n*(o==="letter"?s?32:36:o==="issue"?s?39:48:s?o==="vinyl"?34:25:46);h.style.fontSize="",h.scrollWidth>v+1&&(h.style.fontSize=parseFloat(getComputedStyle(h).fontSize)*(v-1)/h.scrollWidth+"px")}for(const h of q(".publication .folio")){h.style.fontSize="";const v=r.no.length;v>2&&(h.style.fontSize=(s?9:14)*2/v+"cqw")}e.querySelectorAll("canvas").forEach(at);const x=getComputedStyle(e.querySelector(".card")).backgroundColor;a.parentElement?.style.setProperty("--stm-portrait-paper",x)}),_.observe(a)}export{ht as paint,K as palette,F as release};
