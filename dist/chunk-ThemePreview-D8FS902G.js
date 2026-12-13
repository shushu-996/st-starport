import{n as Y,p as G,o as P,q as R}from"./chunk-CardPage-C9IO9Pvm.js";import{oq as V}from"./chunk-index-DFW9rNDX.js";const C="http://www.w3.org/2000/svg",B=new Set(["svg","g","defs","path","circle","polyline","text","textPath"]),W=new Set(["height","width","x","y","r","cx","cy","stroke-width","opacity","font-size","letter-spacing","startOffset"]),z=/^[-+]?(?:\d{1,4}(?:\.\d{1,6})?|\.\d{1,6})%?$/;function _(e,o,t){if(W.has(e))return z.test(o);switch(e){case"xmlns":return t==="svg"&&o===C;case"viewBox":return t==="svg"&&/^0\s+0\s+\d{1,4}\s+\d{1,4}$/.test(o);case"fill":case"stroke":return/^(?:none|#[\da-f]{3,8})$/i.test(o);case"id":return t==="path"&&/^[\w-]{1,60}$/.test(o);case"href":return t==="textPath"&&/^#[\w-]{1,60}$/.test(o);case"stroke-linecap":case"stroke-linejoin":case"font-style":case"font-family":case"font-weight":case"text-anchor":return/^[a-zA-Z0-9 ,_-]{1,90}$/.test(o);case"stroke-dasharray":case"points":return/^[0-9., +\s-]{1,768}$/.test(o);case"d":return/^[MmZzLlHhVvCcSsQqTtAa0-9., +\s-]{1,12000}$/.test(o)&&!/\d{6}/.test(o);default:return!1}}function j(e){if(e.length>32768)return;const o=decodeURIComponent(e);if(/<[!?]|&(?!amp;)|[()\\]|(?:javascript|data):/i.test(o)||!o.startsWith("<svg "))return;const t=new DOMParser().parseFromString(o,"image/svg+xml").documentElement,c=[t,...Array.from(t.querySelectorAll("*"))];if(t.localName!=="svg"||c.length>64||(t.textContent?.length||0)>500)return;for(const d of c){if(d.namespaceURI!==C||!B.has(d.tagName)||d!==t&&d.tagName==="svg")return;for(const p of Array.from(d.attributes))if(!_(p.name,p.value,d.tagName))return}const[,,s,a]=(t.getAttribute("viewBox")||"").split(/\s+/).map(Number);if(s>0&&a>0&&s<=512&&a<=512)return t.setAttribute("width",String(2*s)),t.setAttribute("height",String(2*a)),{src:"data:image/svg+xml;charset=utf-8,"+encodeURIComponent(new XMLSerializer().serializeToString(t)),w:2*s,h:2*a}}async function Q(e,o){const t=j(e);if(!t||o.aborted)return;const c=new Image;if(c.referrerPolicy="no-referrer",c.src=t.src,await c.decode(),o.aborted)return;const s=document.createElement("canvas");s.width=t.w,s.height=t.h;const a=s.getContext("2d");if(!a)return;a.drawImage(c,0,0);const d=s.toDataURL("image/png");if(d.startsWith("data:image/png;base64,")&&d.length<32e4)return d}async function X(e,o){const t=[],c=e.replace(/url\(\s*(["'])data:image\/svg\+xml,([^\r\n]{1,32768}?)\1\s*\)/gi,(d,p,n)=>t.length>=8?"none":"var(--stn-preview-art-"+(t.push(n)-1)+")");let s="",a=0;for(const[d,p]of t.entries()){if(o.aborted)break;try{const n=await Q(p,o);n&&(s+="--stn-preview-art-"+d+':url("'+n+'");',a++)}catch{}}return{css:c,styles:s?":root{"+s+"}":"",loaded:a,skipped:t.length-a}}const F=["data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAADAAAAAwCAMAAABg3Am1AAAAIGNIUk0AAHomAACAhAAA+gAAAIDoAAB1MAAA6mAAADqYAAAXcJy6UTwAAAGVUExURf337snR0oGcrHmWp2N8jCAtOjZHVUxhcKu1sNLNt7G6s9fb2Y6lsmBtdNHNt6+5ttbb2fHu6J+yu3l9eMTEtKe3u/Hu58PMz6Wxr8PLzpituE1VWb/Cs5ist9LMtoqgqdHMtpGkqqWlmJWnqpSmqougqMTDsoGZp621rniUpMeznlhaW8vJtZKlqo+GfP/gv6u1r3iVpbq9sbu/s46iqnmVprC4sYyiqnmWps7Ltra8spmqrUFOV6Wyr6KvrpiprIuhqp6Ecs6ymG1VS3h5eG1zdkdQWJ+rroOcqePRuuPQuoObqb28s+7HqLy7s5SlrOnUu96ukb19Y86WeujTu7O2sbK1sX2YqMXAtcTAtHyYp4ieqsnCtcjCtYeeqoKbqbq6s/zcu/zbu7m5soCaqOvBofTOrvvauea4mee5muvAoezCorSVgYNzalJQUpaqtMDIy56wue3q442ksdTY1vny6YGbq8jQ0Pr068jQ0fv17Pz27TNBToCLkv337ffz66OqrWNweTxLVyg2RCEuO/fy6////5gqQYgAAAABYktHRIaM3jtdAAAAB3RJTUUH6gwNBxMkFDIUXgAAAj5JREFUSMeV1YlT00AUBvBX3yYRrViqFgWVgHeiXW/xxFIUFBQV7/sCwtF63wen/7e7STfZzbHRbzqdNP1+8zbTJgsAhTWohhiGYVoEcW2bmnUFYFlfxHgsw8+G9hho21gC6Cgn+oSYgTA2xcDmLRXoVLuW6KaLrdugS66rbZ5uFWzfAcml68TOHsjpx1Zl90rAyEifNMDeBXkDlEXZ9u5/ANII297zn2DvvgiYmaA7uoT9B7ImOPzNjQH74KEsUKVVrloiBIePSIAofcpF1VHB0R4ZSL+DS6kvXOrK4NjxEwow1T6lrkudCLSfPNWvAiKtJwg7clvg9JmziKnAdagSdurc+QsDF3kjBviaeL1WqwXdQX7Art0ShThgI3itXq8HfXYwyBeVCdAcosk4BskE5FIKoJcxE+BwGhjWgJEryf7VUQ3AsVbrmv/ycx11YPxG0Lp5a2IiELfHtQDv0GiGn7uoB/fuq1fw4GEOwEeP5f6Tp5gH8NnzF6L+8tVrzAeIk1PTvD49NRn7Ih0Qy/NmZufmZmc8z8oH/Hnsicyzf6qlB/5d1xCg6d8hlga07tJGOEAVyb+3uKsb0gAeIgFpQ5GeTPPSgEgw8EbasuQnWVMZIAQDb6ESborKo7KhDGDbcADevQcoFZMDuGiqn/mV93/4+AnCjd3ICVvU5y9fOYBCEXXbQ7io4rfvAYBSWbc9iJRLPwSAjs6uvPrPX5XfEQBYWFxaXllN766uLC8tLgAowM8fSI04nQQ58cFfRTStNEZISBEAAAAldEVYdGRhdGU6Y3JlYXRlADIwMjYtMTItMTNUMDc6MDg6NTcrMDA6MDAiMwgyAAAAJXRFWHRkYXRlOm1vZGlmeQAyMDI2LTEyLTEzVDA3OjA4OjU3KzAwOjAwU26wjgAAACh0RVh0ZGF0ZTp0aW1lc3RhbXAAMjAyNi0xMi0xM1QwNzoxOTozNiswMDowMEovJ5wAAAAASUVORK5CYII=","data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAADAAAAAwCAMAAABg3Am1AAAAIGNIUk0AAHomAACAhAAA+gAAAIDoAAB1MAAA6mAAADqYAAAXcJy6UTwAAAFNUExURf337vfu5ODKwMupnbyRhcKai8+rltu6oOPGqOfMrOTIqdq6oNi5puHLwOrZz8+uo86pleDBpd/BpNm7qePPxcahlsGXidSxmufLq9q8peTQxcCXjNSym9i3oKR7cc+qlufLrNa2onNQSls6Nn1cUqGDceDCptOzpdGumMupnt6/pMScjcihkItlXcSnjsqkkoRkWH5fVMqjkda2ncWdja2NeuHDpsCXif/gv9a0nOXIqcmikNWzm9y8ocScjNy8osafjte1ncWejcOljdq5oMymk6qEd56Ecs6ymG1VS6aEdO7HqHxaUYFgVt6ukb19Y86WevPStbmUhMCdiuK9pqR9cqqCduTAqOTAp8OZi8CWidy3ofzcu/zbu8CViOvBofTOrvvauea4mee5muvAoezCosOYgKF5aH5aT2FAO39aU8CYjG1LRqmPh////xu0mtkAAAABYktHRG4iD1EXAAAAB3RJTUUH6gwNBxMkFDIUXgAAAhBJREFUSMedlvlb0zAYx9MuHvHYVDrFq2qrwNTotE7rfYCOeQAe4IEKFNiG6P//qyFZ2jfX4uP32Z71WT6fvG/Wp0sQ2ksQ1rA9+/YfOEgIOXT4yNEAlak3HDg+dpzInJioSz5qOvCTpyYJyOkzI/6sa/5zRM35iPdjnT9m7wsXNYFcYl0FRv9xkqQ8l6/owtR0gEIDT0F0ZSZELZVXcFO5WkMeXjeuIR+vGdcVgabW3ADCTUVQsHZ5dQsIt5GzQGZt6g5y8R0gpCV/955TyPOqp2oV9zFyrCDLc1BCruLBQyAoBTo5S8co8Qg7BM7DpoTw+AkUTB4YvKenzzAQqIUHyyBk8vkLbBcqHtSYnXspOENoZ3luMV5JrhSScvputyvYeX4hfitqCKP5Gdbr9QTPLubZJx9IdCEub7CebLyQGcLo9ukC/V+hYwivxwttQb3hL563YiB2CO8EtbC4tCSM96ldKB9/2Yks8MEnfFRX8GnZJ6x8hvyXr9Qn0G+r3yX+Y/Un9grslq6tb+zhG+trYMAtxLQoNre2t7c2i4JWz5VTYClk+qzDfxEGUhiCL/EYQRr91CfsqMbQKtSkkMS/quG+XkAKLbllxbHyxzTUC0ghBJuiMj7QCuwIphFU2662mwzUAuJfoMkPA9GuWcASdiN2I3B0oD4hwc0IHk4Sn5A26tVxJghbPvz3H3H8+QtsdPlj4ju7lAAAACV0RVh0ZGF0ZTpjcmVhdGUAMjAyNi0xMi0xM1QwNzowODo1NyswMDowMCIzCDIAAAAldEVYdGRhdGU6bW9kaWZ5ADIwMjYtMTItMTNUMDc6MDg6NTcrMDA6MDBTbrCOAAAAKHRFWHRkYXRlOnRpbWVzdGFtcAAyMDI2LTEyLTEzVDA3OjE5OjM2KzAwOjAwSi8nnAAAAABJRU5ErkJggg=="],K=`Fonticons, Inc. (https://fontawesome.com)

--------------------------------------------------------------------------------

Font Awesome Free License

Font Awesome Free is free, open source, and GPL friendly. You can use it for
commercial projects, open source projects, or really almost whatever you want.
Full Font Awesome Free license: https://fontawesome.com/license/free.

--------------------------------------------------------------------------------

# Icons: CC BY 4.0 License (https://creativecommons.org/licenses/by/4.0/)

The Font Awesome Free download is licensed under a Creative Commons
Attribution 4.0 International License and applies to all icons packaged
as SVG and JS file types.

--------------------------------------------------------------------------------

# Fonts: SIL OFL 1.1 License

In the Font Awesome Free download, the SIL OFL license applies to all icons
packaged as web and desktop font files.

Copyright (c) 2024 Fonticons, Inc. (https://fontawesome.com)
with Reserved Font Name: "Font Awesome".

This Font Software is licensed under the SIL Open Font License, Version 1.1.
This license is copied below, and is also available with a FAQ at:
http://scripts.sil.org/OFL

SIL OPEN FONT LICENSE
Version 1.1 - 26 February 2007

PREAMBLE
The goals of the Open Font License (OFL) are to stimulate worldwide
development of collaborative font projects, to support the font creation
efforts of academic and linguistic communities, and to provide a free and
open framework in which fonts may be shared and improved in partnership
with others.

The OFL allows the licensed fonts to be used, studied, modified and
redistributed freely as long as they are not sold by themselves. The
fonts, including any derivative works, can be bundled, embedded,
redistributed and/or sold with any software provided that any reserved
names are not used by derivative works. The fonts and derivatives,
however, cannot be released under any other type of license. The
requirement for fonts to remain under this license does not apply
to any document created using the fonts or their derivatives.

DEFINITIONS
"Font Software" refers to the set of files released by the Copyright
Holder(s) under this license and clearly marked as such. This may
include source files, build scripts and documentation.

"Reserved Font Name" refers to any names specified as such after the
copyright statement(s).

"Original Version" refers to the collection of Font Software components as
distributed by the Copyright Holder(s).

"Modified Version" refers to any derivative made by adding to, deleting,
or substituting — in part or in whole — any of the components of the
Original Version, by changing formats or by porting the Font Software to a
new environment.

"Author" refers to any designer, engineer, programmer, technical
writer or other person who contributed to the Font Software.

PERMISSION & CONDITIONS
Permission is hereby granted, free of charge, to any person obtaining
a copy of the Font Software, to use, study, copy, merge, embed, modify,
redistribute, and sell modified and unmodified copies of the Font
Software, subject to the following conditions:

1) Neither the Font Software nor any of its individual components,
in Original or Modified Versions, may be sold by itself.

2) Original or Modified Versions of the Font Software may be bundled,
redistributed and/or sold with any software, provided that each copy
contains the above copyright notice and this license. These can be
included either as stand-alone text files, human-readable headers or
in the appropriate machine-readable metadata fields within text or
binary files as long as those fields can be easily viewed by the user.

3) No Modified Version of the Font Software may use the Reserved Font
Name(s) unless explicit written permission is granted by the corresponding
Copyright Holder. This restriction only applies to the primary font name as
presented to the users.

4) The name(s) of the Copyright Holder(s) or the Author(s) of the Font
Software shall not be used to promote, endorse or advertise any
Modified Version, except to acknowledge the contribution(s) of the
Copyright Holder(s) and the Author(s) or with their explicit written
permission.

5) The Font Software, modified or unmodified, in part or in whole,
must be distributed entirely under this license, and must not be
distributed under any other license. The requirement for fonts to
remain under this license does not apply to any document created
using the Font Software.

TERMINATION
This license becomes null and void if any of the above conditions are
not met.

DISCLAIMER
THE FONT SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND,
EXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO ANY WARRANTIES OF
MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT
OF COPYRIGHT, PATENT, TRADEMARK, OR OTHER RIGHT. IN NO EVENT SHALL THE
COPYRIGHT HOLDER BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER LIABILITY,
INCLUDING ANY GENERAL, SPECIAL, INDIRECT, INCIDENTAL, OR CONSEQUENTIAL
DAMAGES, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING
FROM, OUT OF THE USE OR INABILITY TO USE THE FONT SOFTWARE OR FROM
OTHER DEALINGS IN THE FONT SOFTWARE.

--------------------------------------------------------------------------------

# Code: MIT License (https://opensource.org/licenses/MIT)

In the Font Awesome Free download, the MIT license applies to all non-font and
non-icon files.

Copyright 2024 Fonticons, Inc.

Permission is hereby granted, free of charge, to any person obtaining a copy of
this software and associated documentation files (the "Software"), to deal in the
Software without restriction, including without limitation the rights to use, copy,
modify, merge, publish, distribute, sublicense, and/or sell copies of the Software,
and to permit persons to whom the Software is furnished to do so, subject to the
following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR IMPLIED,
INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY, FITNESS FOR A
PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE AUTHORS OR COPYRIGHT
HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER LIABILITY, WHETHER IN AN ACTION
OF CONTRACT, TORT OR OTHERWISE, ARISING FROM, OUT OF OR IN CONNECTION WITH THE
SOFTWARE OR THE USE OR OTHER DEALINGS IN THE SOFTWARE.

--------------------------------------------------------------------------------

# Attribution

Attribution is required by MIT, SIL OFL, and CC BY licenses. Downloaded Font
Awesome Free files already contain embedded comments with sufficient
attribution, so you shouldn't need to do anything additional when using these
files normally.

We've kept attribution comments terse, so we ask that you do not actively work
to remove them from files, especially code. They're a great way for folks to
learn about Font Awesome.

--------------------------------------------------------------------------------

# Brand Icons

All brand icons are trademarks of their respective owners. The use of these
trademarks does not indicate endorsement of the trademark holder by Font
Awesome, nor vice versa. **Please do not use brand logos for any purpose except
to represent the company, product, or service to which they refer.**
`,x=e=>e.builtin_stylesheet==="css/themes/lens.css",M={night:"夜空",mist:"晨雾",ink:"墨玉",paper:"素笺"};function L(e){const o=e.palettes,t=typeof matchMedia!="function"||matchMedia("(prefers-color-scheme: dark)").matches,c=o?.default==="auto"?t?o.auto?.dark:o.auto?.light:o?.default,s=typeof c=="string"&&Object.hasOwn(M,c)?c:"night";return{key:s,label:M[s]}}function y(e,o,t,c){return typeof e=="number"&&Number.isFinite(e)?Math.min(c,Math.max(t,e)):o}function J(e){return[e.chat_display===1?"bubblechat":e.chat_display===2?"documentstyle":"",e.avatar_style===1?"big-avatars":e.avatar_style===2?"square-avatars":e.avatar_style===3?"rounded-avatars":"",e.fast_ui_mode&&"no-blur",e.noShadows&&"noShadows",e.hideChatAvatars_enabled&&"hideChatAvatars",e.timestamps_enabled===!1&&"no-timestamps",e.mesIDDisplay_enabled===!1&&"no-mesIDDisplay",e.hotswap_enabled===!1&&"no-hotswap",!e.timer_enabled&&"no-timer",!e.timestamp_model_icon&&"no-modelIcons",!e.message_token_count_enabled&&"no-tokenCount",e.expand_message_actions&&"expandMessageActions",e.show_swipe_num_all_messages&&"swipeAllMessages"].filter(Boolean).join(" ")}async function Z(e,o,t,c){const[s,a]=await Promise.all([c?import("./chunk-trt-BGEvSS1U.js"):import("./chunk-luker-mctS-A9X.js"),x(e)?import("./chunk-lens.css-TOtnwP94.js").then(n=>n.default):""]),d=s.body.replace("__MODE__",J(e)).replace("__INPUT__",e.compact_input_area?"compact":"").replaceAll("__LEFT__",t===1?"open":"closed").replaceAll("__RIGHT__",t===2?"open":"closed").replaceAll("__AVATAR0__",F[0]).replaceAll("__AVATAR1__",F[1]),p=":root{--sheldWidth:"+y(e.chat_width,50,25,100)+"vw;--fontScale:"+y(e.font_scale,1,.75,1.55)+";--blurStrength:"+y(e.blur_strength,0,0,24)+";--shadowWidth:"+y(e.shadow_width,0,0,6)+"}";return'<!doctype html><html lang="zh-CN"'+(a?' data-theme-palette="'+L(e).key+'"':"")+`><head><meta charset="utf-8"><meta http-equiv="Content-Security-Policy" content="default-src 'none'; script-src 'none'; style-src 'unsafe-inline'; img-src data:; font-src data:; connect-src 'none'; base-uri 'none'; object-src 'none'; frame-src 'none'; form-action 'none'"><meta name="referrer" content="no-referrer"><meta name="viewport" content="width=device-width, initial-scale=1"><style>/* `+K+` */
`+s.css+`
`+p+`
`+a+"</style><style>"+o.replaceAll("<","\\3c ")+"</style></head>"+d+"</html>"}const k=["聊天","预设","角色选择"];function $(e,o,t,c){const s=V(),a=new AbortController;async function d(){const i=typeof e.custom_css=="string"?e.custom_css.slice(0,G):"";try{const A=await P(i,a.signal,c);if(a.signal.aborted)return;const r=await X(A.css,a.signal);if(a.signal.aborted)return;const l=R({...e,custom_css:r.css},o);return{...l,custom:!!i.trim()||l.custom,css:r.styles+A.fonts+l.css,partial:!!(A.skipped||r.skipped),remote:A.loaded>0}}catch{if(!a.signal.aborted)return{...R(e,o),partial:!0,remote:!1}}}let p;const n=document.createElement("dialog");n.dataset.stnThemePreview="",n.setAttribute("aria-label","主题预览"),n.style.cssText="position:fixed!important;inset:0!important;margin:auto!important;padding:0!important;border:0!important;width:min(100vw,1000px)!important;max-width:100vw!important;height:100dvh!important;max-height:100dvh!important;overflow:hidden!important;z-index:2147483647!important;background:#182535!important;transform:none!important";const b=document.createElement("div");b.style.cssText="all:initial!important;display:block!important;height:100%!important",n.append(b);const h=b.attachShadow({mode:"open"});h.innerHTML=`<style>
    *{box-sizing:border-box}section{display:flex;flex-direction:column;height:100%;background:var(--paper,#182535);color:var(--ink,#f1f5fc);font:14px/1.5 system-ui,sans-serif;padding-top:env(safe-area-inset-top)}
    header{display:grid;grid-template-columns:58px minmax(0,1fr) 58px;align-items:center;padding:5px 12px;gap:5px}
    button{background:none;border:none;font:inherit;color:inherit;cursor:pointer;padding:0;min-height:38px}
    b{overflow:hidden;white-space:nowrap;text-overflow:ellipsis;text-align:center;font-size:16px}
    header button{text-align:left}header span{text-align:right;font-size:12px;color:var(--quiet,#b7c7d8)}nav{display:flex;padding:3px;border-radius:12px;margin:0 12px 10px;background:var(--track,#0003)}
    nav button{flex:1;border-radius:9px;min-height:34px}button[aria-pressed=true]{font-weight:600;background:var(--surface,#40556e)}
    iframe{display:block;border:0;flex:1;width:100%;min-height:0}
    section>p{flex:1;display:grid;place-items:center;text-align:center;margin:0 14px}footer{padding:7px 10px calc(7px + env(safe-area-inset-bottom));text-align:center;font-size:12px;color:var(--quiet,#c1d2e4)}
  </style><section><header><button type="button" aria-label="返回主题详情">‹ 返回</button><b></b><span>仅预览</span></header><nav aria-label="预览场景"></nav><p role="status"></p><footer></footer></section>`;const w=h.querySelector("section"),T=h.querySelector("footer"),I=h.querySelector("nav"),D=getComputedStyle(document.documentElement);for(const[i,A]of[["--paper","--stnd-bg2"],["--ink","--stnd-text1"],["--quiet","--stnd-text2"],["--surface","--stnd-bg3"],["--track","--stnd-bg1"]]){const r=D.getPropertyValue(A).trim();r&&CSS.supports("color",r)&&w.style.setProperty(i,r)}h.querySelector("b").textContent=e.name+" · 预览";const E=h.querySelector("button"),u=h.querySelector("p"),O=x(e);let m=!1,v=!1,g=0;const f=()=>{m||(m=!0,a.abort(),n.open&&n.close&&n.close(),n.remove(),t())};E.onclick=f,n.addEventListener("cancel",i=>{i.preventDefault(),f()}),n.addEventListener("close",f),n.addEventListener("keydown",i=>{i.key==="Escape"&&(i.preventDefault(),f()),i.stopPropagation()}),n.addEventListener("click",i=>{i.stopPropagation(),i.target===n&&f()});async function S(i){const A=++g;for(const[H,U]of Array.from(I.querySelectorAll("button")).entries())U.setAttribute("aria-pressed",String(H===i));w.querySelector("iframe")?.remove();const r=document.createElement("iframe");if(r.setAttribute("sandbox",""),u.style.display="grid",u.textContent="正在加载主题素材…",r.referrerPolicy="no-referrer",r.title="酒馆示例 · "+k[i],T.textContent="静态示例 · 仅加载主题图片与字体，不切换当前主题",!("srcdoc"in r)||!("sandbox"in r)){u.textContent="当前浏览器不支持隔离预览。";return}const l=await(p??=d());if(!l||m||A!==g||!n.isConnected)return;const q=l.partial?"部分素材未载入":l.remote?"已加载主题素材":"不切换当前主题";if(T.textContent="静态示例 · "+(O?"Lens "+L(e).label+"配色 · ":"")+q,!O&&(!l.hasStyle||l.custom&&!l.cssApplied)){u.textContent=l.custom?"未能载入这套美化的样式。":"未读到可预览的主题数据。";return}let N;try{N=await Z(e,l.css,i,s)}catch{!m&&A===g&&(u.textContent="未能载入酒馆示例，点上方标签重试。");return}if(!(m||A!==g||!n.isConnected)){r.onload=()=>{m||A!==g||!r.isConnected||(u.style.display="none",!(v||!l.hasStyle)&&(v=!0,requestAnimationFrame(()=>{m||Y(e,l.palette).catch(()=>{})})))};try{r.srcdoc=N,w.insertBefore(r,T)}catch{u.textContent="无法打开隔离预览。"}}}k.forEach((i,A)=>{const r=document.createElement("button");r.type="button",r.textContent=i,r.onclick=()=>S(A),I.append(r)}),document.body.append(n);try{n.showModal?n.showModal():n.setAttribute("open",""),S(0),E.focus()}catch(i){throw f(),i}return f}export{$ as openThemePreview};
