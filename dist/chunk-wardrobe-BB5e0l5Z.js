import{ch as ba,ci as ps,cj as us,ck as ms,cl as ha,cm as bs,t as ie,cn as Kt,co as wa,cp as hs,cq as ws}from"./chunk-index-PUvTWX0E.js";function fa(t,e=[]){const a=new Set(t);return[...e.filter(s=>a.delete(s)),...a]}function fs(t,e,a,s,n=""){if(e===a)return t;const r=d=>d.split("/")[0];if(n){const d=t.filter(m=>m!==n&&r(m)===n);if(!d.includes(e)||!d.includes(a))return t;const b=d.filter(m=>m!==e);b.splice(b.indexOf(a)+Number(s),0,e);let u=0;return t.map(m=>m!==n&&r(m)===n?b[u++]:m)}const i=new Map;for(const d of t){const b=r(d);i.has(b)||i.set(b,[]),i.get(b).push(d)}if(!i.has(e)||!i.has(a))return t;const l=[...i.keys()].filter(d=>d!==e);return l.splice(l.indexOf(a)+Number(s),0,e),l.flatMap(d=>i.get(d))}function gs(t){const e=t.slice(0,4096).replace(/<!--[^]*?(?:-->|$)|<(script|style)\b[^>]*>[^]*?(?:<\/\1\s*>|$)/gi," ").replace(/<\/?[\p{L}_][^<>]*>/gu," ").replace(/!?\[([^\]\n]*)\]\([^()\n]*\)/g,"$1").replace(/^[\t ]*(?:#{1,6}|[-*>])\s+|\*\*|__|~~|`/gm,"").replace(/\s+/g," ").trim(),a=Array.from(e);return a.length>64?a.slice(0,64).join("")+"…":e}const Re=12*1024**2,ga=64*1024**2,vs=["image/png","image/jpeg","image/webp","image/gif"];function va(t){const e=(a,s=0)=>a.every((n,r)=>t[s+r]===n);if(e([137,80,78,71,13,10,26,10]))return"image/png";if(e([255,216,255]))return"image/jpeg";if(e([71,73,70,56])&&(t[4]===55||t[4]===57)&&t[5]===97)return"image/gif";if(e([82,73,70,70])&&e([87,69,66,80],8))return"image/webp"}const ya=t=>({name:typeof t.name=="string"&&t.name?t.name.slice(0,300):"头像",...t.original===!0?{original:!0}:{},...typeof t.sourceHash=="string"?{sourceHash:t.sourceHash.slice(0,512)}:{}}),$a=t=>({enabled:t.enabled===!0,interval:us(typeof t.interval=="number"?t.interval:1),mode:t.mode==="random"?"random":"ordered"});function ys(t=fetch){const e=[],a=new Map;let s=0;return{assets:e,async add(n){if(!n.images.length)return;const r=[];for(const i of n.images){const l=ba(i.path);if(!l)throw new Error("轮换池中有无法读取的图片地址");let d=a.get(l);if(d===void 0){const b=await t(l,{mode:"same-origin",redirect:"error"});if(!b.ok)throw new Error(`读不到轮换图片「${i.name}」`);const u=await b.blob();if(u.size>Re)throw new Error(`轮换图片「${i.name}」超过 12 MB`);const m=new Uint8Array(await u.arrayBuffer()),w=va(m);if(!w)throw new Error(`轮换图片「${i.name}」不是支持的图片格式`);if(s+=Math.ceil(m.length/3)*4,s>ga)throw new Error("轮换图片打包后超过 64 MB，请分批导出");d=e.push(`data:${w};base64,${ps(m)}`)-1,a.set(l,d)}r.push({asset:d,...ya({...i})})}return{...$a(n),images:r}}}}function $s(t){if(typeof t!="string"||t.length>Re*4/3+80)return;const e=t.indexOf(","),a=vs.find(n=>t.slice(0,e)===`data:${n};base64`);if(!a)return;const s=t.slice(e+1);if(!(!s||s.length%4!==0||/[^A-Za-z0-9+/=]/.test(s)))try{const n=atob(s);if(n.length>Re)return;const r=Uint8Array.from(n,i=>i.charCodeAt(0));return va(r)!==a?void 0:new File([r],"头像",{type:a})}catch{return}}function _s(t,e){const a=new Map;let s=0;async function n(r){const i=Array.isArray(t)?t[r]:null;if(typeof i!="string"||s+i.length>ga)return;s+=i.length;const l=$s(i);if(l)try{return ba((await e(l)).path)}catch{return}}return async r=>{if(!r||typeof r!="object")return{skipped:0};const i=r;if(!Array.isArray(i.images))return{skipped:0};const l=[];for(const b of i.images){if(!b||typeof b!="object"||!Number.isSafeInteger(b.asset)||b.asset<0)continue;a.has(b.asset)||a.set(b.asset,n(b.asset));const u=await a.get(b.asset);u&&l.push({path:u,...ya(b)})}const d=i.images.length-l.length;return l.length?{rotation:{...$a(i),images:l},skipped:d}:{skipped:d}}}const tt="st-persona-wardrobe",_a="third-party/st-persona-wardrobe",Ss="1.8.0",ks=900*1e3,De="st_pw_last_update_check_ts",le="st_pw_update_available_cache",As=new Set(["现代都市","西幻奇幻","赛博科幻","古风仙侠","无限流/规则","古风","现代","西幻","科幻","无限流"]),Sa=Object.freeze({enabled:!0,enhanceNativePersonaPanel:!0,takeoverChatPersonaSelector:!0,showTopbarButton:!1,showWandButton:!0,autoSwitchOnCharacterChat:!0,autoGroupSameName:!1,excludedAutoSameNames:[],autoCheckUpdate:!0,scanDepth:5,sortBy:"default",viewMode:"standard",collapsedSections:[],collapsedRightBlocks:[],groups:[],profiles:{},avatarUrlCache:{}}),We=6,o={initialized:!1,disposers:[],activeFilter:"all",collapsedSections:new Set,hydratedCollapsedFromSettings:!1,expandedBoundCharsForAvatar:new Set,popupObserver:null,pendingNewChatPersonaChoice:null,lastLukerPromptedChatKey:"",batchAssignTarget:null,searchQuery:"",selectedAvatarId:null,multiSelectMode:!1,multiSelectedIds:new Set,lastMultiClickedAvatarId:"",expandedTraitIdx:null,showStatsDetail:!1,isScanningHistory:!1,scanProgressText:"",wardrobeScanProgress:null,hasCompletedAutoStatsScan:!1,autoStatsScanTimerId:null,cachedHostCharacters:[],lastUserInteractionAt:Date.now(),useRawNativeLeftList:!1,diskAvatarSet:null,diskAvatarFetched:!1,personaThumbnailUnsupported:!1,avatarCacheBust:new Map,resolvedExternalAvatars:new Map,whitePlaceholderIds:new Set,isHarvestingAvatars:!1,hasCompletedFullHarvestThisSession:!1,harvestTimerId:null,avatarCacheSaveTimer:null,_probeCanvas:null,lastLeftRenderedHtml:"",lastRightRenderedHtml:"",lastModalRenderedHtml:"",inlineOptions:null,savedInlineListScrollTop:0,desktopSidebarWidth:0,editorResizeObserver:null,savedModalListScrollTop:0,savedModalDetailScrollTop:0,lastUsageDirty:!1,lastExcludedOrphanCount:0,lastMergedDuplicateCount:0,worldbookCache:new Map,lastPromptInjectedSummary:[],minimizedReturnPill:null,updateAvailable:!1,updateDismissedThisSession:!1,updateScopeGlobal:!1,isCheckingUpdate:!1,isUpdatingExtension:!1,updateCheckTimerId:null,hasShownAutoUpdateToast:!1,hostPersonasModule:null,hostWorldInfoModule:null,hostPopupModule:null};function Fe(){return!!(globalThis.__TAURITAVERN__||globalThis.__TAURITAVERN_MAIN_READY__||globalThis.__TAURI_RUNNING__||globalThis.__TAURI__)}async function ka(){const t=globalThis.__TAURITAVERN__?.ready??globalThis.__TAURITAVERN_MAIN_READY__;if(t&&typeof t.then=="function")try{await Promise.race([t,new Promise(e=>setTimeout(e,8e3))])}catch(e){console.warn(`[${tt}] 等待 TauriTavern 就绪返回告警:`,e)}}function W(){o.lastLeftRenderedHtml="",o.lastRightRenderedHtml="",o.lastModalRenderedHtml=""}async function ft(){try{const t=J(),e=typeof t.getRequestHeaders=="function"?{...t.getRequestHeaders({omitContentType:!0})}:{};delete e["Content-Type"],delete e["content-type"];const a=await fetch("/api/avatars/get",{method:"POST",headers:e});if(a.ok){const s=await a.json();if(Array.isArray(s))return o.diskAvatarSet=new Set(s.map(n=>String(n||"").trim()).filter(Boolean)),o.diskAvatarFetched=!0,o.diskAvatarSet}}catch(t){console.warn(`[${tt}] 读取 /api/avatars/get 跳过:`,t)}return o.diskAvatarSet}function J(){const t=globalThis.SillyTavern?.getContext?.();if(!t)throw new Error(`[${tt}] SillyTavern.getContext() 不可用`);return t}async function gt(){if(!o.hostPersonasModule)try{o.hostPersonasModule=await import("/scripts/personas.js")}catch{try{o.hostPersonasModule=await import("/scripts/personas.js")}catch{}}if(!o.hostWorldInfoModule)try{o.hostWorldInfoModule=await import("/scripts/world-info.js")}catch{try{o.hostWorldInfoModule=await import("/scripts/world-info.js")}catch{}}if(!o.hostPopupModule)try{o.hostPopupModule=await import("/scripts/popup.js")}catch{try{o.hostPopupModule=await import("/scripts/popup.js")}catch{}}}function P(t){const e=globalThis.SillyTavern?.libs?.DOMPurify;return e?.sanitize?e.sanitize(String(t??"")):String(t??"").replaceAll("&","&amp;").replaceAll("<","&lt;").replaceAll(">","&gt;").replaceAll('"',"&quot;").replaceAll("'","&#39;")}function y(t){return String(t??"").replaceAll("&","&amp;").replaceAll('"',"&quot;").replaceAll("'","&#39;").replaceAll("<","&lt;").replaceAll(">","&gt;")}function Aa(){if(document.querySelector("dialog[open]:not([closing])"))return!0;const t=document.querySelector("#dialogue_popup");return!!(t&&Ba(t))}async function ce(t,e="",{subtitle:a="",placeholder:s=""}={}){const n=y(t||""),r=a?y(a):null,i=String(e??"");try{const l=J(),d=l.Popup||o.hostPopupModule?.Popup;if(typeof d?.show?.input=="function"){const m=await d.show.input(n,r,i,{placeholder:s,rows:1});return m==null?null:String(m)}const b=l.callGenericPopup||o.hostPopupModule?.callGenericPopup,u=l.POPUP_TYPE?.INPUT??o.hostPopupModule?.POPUP_TYPE?.INPUT??2;if(typeof b=="function"){const m=r?`<h3>${n}</h3><div>${r}</div>`:n,w=await b(m,u,i,{placeholder:s,rows:1});return w===!1||w===null||w===void 0?null:String(w)}}catch(l){console.warn(`[${tt}] Popup.show.input 降级:`,l)}return!Fe()&&typeof window.prompt=="function"?window.prompt(a?`${t}
${a}`:t,i):null}async function St(t,e=""){const a=y(t||""),s=e?y(e):null;try{const n=J(),r=n.Popup||o.hostPopupModule?.Popup;if(typeof r?.show?.confirm=="function")return!!await r.show.confirm(a,s);const i=n.callGenericPopup||o.hostPopupModule?.callGenericPopup,l=n.POPUP_TYPE?.CONFIRM??o.hostPopupModule?.POPUP_TYPE?.CONFIRM??1;if(typeof i=="function"){const d=s?`<h3>${a}</h3><div>${s}</div>`:a;return!!await i(d,l)}}catch(n){console.warn(`[${tt}] Popup.show.confirm 降级:`,n)}return!Fe()&&typeof window.confirm=="function"?window.confirm(e?`${t}
${e}`:t):!1}function K(){const t=J();t.extensionSettings[tt]||(t.extensionSettings[tt]=structuredClone(Sa));const e=t.extensionSettings[tt];for(const[a,s]of Object.entries(Sa))(!Object.hasOwn(e,a)||e[a]===void 0)&&(e[a]=structuredClone(s));if(Array.isArray(e.groups)||(e.groups=[]),Array.isArray(e.excludedAutoSameNames)||(e.excludedAutoSameNames=[]),e.autoGroupSameName=!!e.autoGroupSameName,Array.isArray(e.collapsedSections)||(e.collapsedSections=[]),Array.isArray(e.collapsedRightBlocks)||(e.collapsedRightBlocks=[]),["default","recent","duration","chats","fav","name"].includes(e.sortBy)||(e.sortBy="default"),["standard","compact","grid"].includes(e.viewMode)||(e.viewMode="standard"),o.hydratedCollapsedFromSettings||(o.collapsedSections=new Set(e.collapsedSections.map(a=>String(a||"").trim()).filter(Boolean)),o.hydratedCollapsedFromSettings=!0),(!e.profiles||typeof e.profiles!="object")&&(e.profiles={}),!e.avatarUrlCache||typeof e.avatarUrlCache!="object")e.avatarUrlCache={};else for(const[a,s]of Object.entries(e.avatarUrlCache))ht(s)&&delete e.avatarUrlCache[a];if(!e._cleanedLegacyPresetGroups){const a=new Set(Object.values(e.profiles).flatMap(s=>Array.isArray(s?.groups)?s.groups:[s?.group]).map(s=>String(s||"").trim()).filter(Boolean));e.groups=e.groups.filter(s=>!As.has(s)||a.has(s)),e._cleanedLegacyPresetGroups=!0}return e._migratedHideRedundantTopbar||(e.showTopbarButton=!1,e._migratedHideRedundantTopbar=!0),e._defaultCollapsedOtherCharsArchive||(e.collapsedSections.includes("other_chars_archive")||e.collapsedSections.push("other_chars_archive"),o.collapsedSections.add("other_chars_archive"),e._defaultCollapsedOtherCharsArchive=!0),e}function R(){try{J().saveSettingsDebounced?.()}catch(t){console.warn(`[${tt}] saveSettingsDebounced 失败:`,t)}}const Cs=["--st-pw-base-tint","--st-pw-chat-tint","--st-pw-text","--st-pw-em","--st-pw-accent","--st-pw-dialog-bg","--st-pw-card-bg","--st-pw-card-inner-bg","--st-pw-header-bg","--st-pw-parent-header-bg","--st-pw-subfolder-bg","--st-pw-input-bg","--st-pw-pill-bg","--st-pw-pill-active-bg","--st-pw-btn-bg","--st-pw-hover-bg","--st-pw-selected-bg","--st-pw-badge-bg","--st-pw-border","--st-pw-border-subtle","--st-pw-border-strong","--st-pw-shadow"];function Ca(t){const e=String(t||"").trim();if(!e||e==="transparent"||e==="none")return null;const a=e.match(/^rgba?\(\s*([\d.]+)\s*[, ]\s*([\d.]+)\s*[, ]\s*([\d.]+)(?:\s*[,/]\s*([\d.]+%?))?\s*\)$/i);if(a){const n=Math.max(0,Math.min(255,Math.round(Number(a[1])||0))),r=Math.max(0,Math.min(255,Math.round(Number(a[2])||0))),i=Math.max(0,Math.min(255,Math.round(Number(a[3])||0)));let l=1;if(a[4]!==void 0){const d=String(a[4]).trim();l=d.endsWith("%")?parseFloat(d)/100:parseFloat(d),Number.isNaN(l)&&(l=1)}return{r:n,g:r,b:i,a:Math.max(0,Math.min(1,l))}}const s=e.match(/^#([0-9a-f]{3,8})$/i);if(s){const n=s[1];if(n.length===3||n.length===4){const r=parseInt(n[0]+n[0],16),i=parseInt(n[1]+n[1],16),l=parseInt(n[2]+n[2],16),d=n.length===4?parseInt(n[3]+n[3],16)/255:1;return{r,g:i,b:l,a:d}}if(n.length===6||n.length===8){const r=parseInt(n.slice(0,2),16),i=parseInt(n.slice(2,4),16),l=parseInt(n.slice(4,6),16),d=n.length===8?parseInt(n.slice(6,8),16)/255:1;return{r,g:i,b:l,a:d}}}return null}function de(t){if(!t)return .15;const e=a=>{const s=a/255;return s<=.03928?s/12.92:Math.pow((s+.055)/1.055,2.4)};return .2126*e(t.r)+.7152*e(t.g)+.0722*e(t.b)}function G(t,e,a=.5,s=1){const n=Math.max(0,Math.min(1,a)),r=1-n,i=Math.round(t.r*n+e.r*r),l=Math.round(t.g*n+e.g*r),d=Math.round(t.b*n+e.b*r);return s>=.999?`rgb(${i}, ${l}, ${d})`:`rgba(${i}, ${l}, ${d}, ${Number(s.toFixed(3))})`}function Ae(){try{let t=function(c,p,f){const A=`${p}|${Object.values(f).join("|")}`;if(A!==L){L=A,c.getAttribute("data-st-pw-theme")!==p&&c.setAttribute("data-st-pw-theme",p);for(const[x,q]of Object.entries(f))c.style.getPropertyValue(x)!==q&&c.style.setProperty(x,q)}};const e=document.documentElement;if(!e)return;const a=getComputedStyle(e),s=document.body?getComputedStyle(document.body):a,n=document.querySelector("#PersonaManagement")||document.querySelector(".drawer-content")||document.body,r=n?getComputedStyle(n):s;let i=null;try{i=J()?.powerUserSettings||globalThis.power_user||null}catch{i=globalThis.power_user||null}const l=(...c)=>{for(const p of c){const f=Ca(p);if(f&&f.a>.04)return f}return null},d=l(a.getPropertyValue("--SmartThemeBlurTintColor"),i?.blur_tint_color,r?.backgroundColor,a.getPropertyValue("--SmartThemeChatTintColor"),i?.chat_tint_color,s?.backgroundColor)||{r:28,g:30,b:38,a:.95},b=l(a.getPropertyValue("--SmartThemeChatTintColor"),i?.chat_tint_color,d)||d,u=l(a.getPropertyValue("--SmartThemeBodyColor"),i?.main_text_color,r?.color,s?.color)||{r:230,g:233,b:240,a:1},m=l(a.getPropertyValue("--SmartThemeEmColor"),i?.italics_text_color,u)||u,w=l(a.getPropertyValue("--SmartThemeQuoteColor"),i?.quote_text_color,a.getPropertyValue("--SmartThemeUnderlinedColor"),i?.underlined_text_color,a.getPropertyValue("--SmartThemeEmColor"),i?.italics_text_color)||{r:96,g:165,b:250,a:1},S=de(d),h=de(b),C=de(u),v=S>.48||h>.52||C<.36,_=document.querySelector("#PersonaManagement select.text_pole:not(.st-pw-sort-select)")||document.querySelector("#persona_connections_filter")||document.querySelector("select.text_pole"),E=_?Ca(getComputedStyle(_).backgroundColor):null,g={r:255,g:255,b:255},k={r:30,g:41,b:59},$=w;let L="";if(v){const c=S>.42?d:{r:236,g:240,b:246},p=h>.45?b:c,f=de($)>.85?{r:Math.max(55,Math.min(165,c.r-75)),g:Math.max(70,Math.min(175,c.g-65)),b:Math.max(95,Math.min(195,c.b-45))}:$,A=E&&E.a>.15&&de(E)>.55?G(E,g,.7,.94):G(g,p,.88,.94);t(e,"light",{"--st-pw-base-tint":G(c,g,.78,.96),"--st-pw-chat-tint":G(p,g,.82,.95),"--st-pw-text":G(u,k,.85,1),"--st-pw-em":G(m,f,.7,1),"--st-pw-accent":G(f,k,.88,1),"--st-pw-dialog-bg":G(c,g,.65,.97),"--st-pw-card-bg":G(g,c,.72,.86),"--st-pw-card-inner-bg":G(g,p,.82,.88),"--st-pw-header-bg":G(g,f,.84,.88),"--st-pw-parent-header-bg":G(g,f,.77,.92),"--st-pw-subfolder-bg":G(g,c,.8,.88),"--st-pw-input-bg":A,"--st-pw-pill-bg":G(g,f,.89,.88),"--st-pw-pill-active-bg":G(g,f,.73,.96),"--st-pw-btn-bg":G(g,c,.78,.9),"--st-pw-hover-bg":G(g,f,.82,.92),"--st-pw-selected-bg":G(g,f,.76,.95),"--st-pw-badge-bg":G(g,f,.83,.85),"--st-pw-border":G(f,u,.62,.25),"--st-pw-border-subtle":G(f,u,.55,.16),"--st-pw-border-strong":G(f,u,.75,.52),"--st-pw-shadow":"0 10px 30px rgba(15, 23, 42, 0.14)"})}else t(e,"dark",{"--st-pw-base-tint":G(d,$,.92,.96),"--st-pw-chat-tint":G(b,$,.92,.94),"--st-pw-text":G(u,g,.92,1),"--st-pw-em":G(m,$,.78,1),"--st-pw-accent":G($,g,.9,1),"--st-pw-dialog-bg":G(d,$,.91,.97),"--st-pw-card-bg":G(b,$,.88,.72),"--st-pw-card-inner-bg":G(d,$,.92,.58),"--st-pw-header-bg":G(d,$,.82,.82),"--st-pw-parent-header-bg":G(d,$,.75,.88),"--st-pw-subfolder-bg":G(b,$,.9,.68),"--st-pw-input-bg":G(d,$,.92,.78),"--st-pw-pill-bg":G(b,$,.86,.76),"--st-pw-pill-active-bg":G(d,$,.68,.9),"--st-pw-btn-bg":G(b,$,.86,.78),"--st-pw-hover-bg":G(d,$,.76,.84),"--st-pw-selected-bg":G(d,$,.72,.88),"--st-pw-badge-bg":G(d,$,.74,.65),"--st-pw-border":G($,g,.65,.24),"--st-pw-border-subtle":G($,g,.55,.15),"--st-pw-border-strong":G($,g,.8,.56),"--st-pw-shadow":"0 12px 38px rgba(0, 0, 0, 0.58)"})}catch(t){console.warn(`[${tt}] 同步宿主主题配色跳过:`,t)}}function Es(){try{lastAppliedPaletteSig="";const t=document.documentElement;if(!t)return;t.removeAttribute("data-st-pw-theme");for(const e of Cs)t.style.removeProperty(e)}catch{}}function Ea(){Ae();let t=0;const e=()=>{t||(t=window.setTimeout(()=>{t=0,Ae()},180))},a=new MutationObserver(e);document.documentElement&&a.observe(document.documentElement,{attributes:!0,attributeFilter:["class","data-theme"]}),document.body&&a.observe(document.body,{attributes:!0,attributeFilter:["class"]}),o.disposers.push(()=>{t&&clearTimeout(t),a.disconnect()})}function Lt(t){const e=String(t??"").trim();if(!e)return"";const a=e.split("/").map(s=>s.trim()).filter(Boolean);return a.length===0?"":a.length===1?a[0]:`${a[0]}/${a.slice(1).join("·")}`}function ot(t){const e=Lt(t),a=e.indexOf("/");return a>0&&a<e.length-1?{fullName:e,parent:e.slice(0,a),child:e.slice(a+1),isSubgroup:!0}:{fullName:e,parent:e,child:"",isSubgroup:!1}}function Zt(t){const e=new Map;for(const n of t){const r=ot(n.name);r.isSubgroup&&e.set(r.parent,(e.get(r.parent)||0)+1)}const a=[],s=new Map;for(const n of t){const r=ot(n.name),i=(e.get(r.parent)||0)>0;if(!r.isSubgroup&&!i){a.push({kind:"leaf",key:n.name,sectionId:n.id,group:n,uniqueCount:n.members.length});continue}let l=s.get(r.parent);l||(l={kind:"parent",key:r.parent,parentName:r.parent,sectionId:`gparent:${r.parent}`,directGroup:null,children:[],uniqueMemberIds:new Set,uniqueCount:0},s.set(r.parent,l),a.push(l));for(const d of n.members)l.uniqueMemberIds.add(d.avatarId);l.uniqueCount=l.uniqueMemberIds.size,r.isSubgroup?l.children.push({childName:r.child,group:n}):l.directGroup=n}return a}function Is(t){const e=[],a=new Set,s=n=>{const r=ot(n);!r.parent||a.has(r.parent)||(a.add(r.parent),e.push(r.parent))};for(const n of t?.groups||[])s(n);for(const n of Object.values(t?.profiles||{}))for(const r of nt(n))s(r);return e}function He(t){if(!(t instanceof Map)||t.size===0)return!1;const e=K(),a=r=>t.has(r)?t.get(r):r,s=[],n=new Set;for(const r of e.groups||[]){const i=Lt(a(r));i&&!n.has(i)&&(n.add(i),s.push(i))}for(const r of t.values()){const i=Lt(r);i&&!n.has(i)&&(n.add(i),s.push(i))}e.groups=s;for(const r of Object.values(e.profiles||{})){if(!r||typeof r!="object")continue;const i=nt(r);i.some(l=>t.has(l))&&Ht(r,i.map(a))}if(o.activeFilter.startsWith("group:")){const r=o.activeFilter.slice(6);if(t.has(r)){const i=Lt(t.get(r)),l=ot(r),d=ot(i);!l.isSubgroup&&d.isSubgroup?o.activeFilter=`gparent:${d.parent}`:i&&(o.activeFilter=`group:${i}`)}}for(const r of t.values()){const i=ot(r);i.isSubgroup&&o.collapsedSections.delete(`gparent:${i.parent}`),i.fullName&&o.collapsedSections.delete(`group:${i.fullName}`)}return!0}function Ia(t,e=""){const a=[],s=new Set,n=r=>{const i=Lt(r);!i||s.has(i)||(s.add(i),a.push(i))};if(Array.isArray(t))for(const r of t)n(r);else typeof e=="string"&&e.trim()&&n(e);return a}function nt(t){return!t||typeof t!="object"?[]:Ia(t.groups,t.group)}function Ht(t,e){if(!t||typeof t!="object")return[];const a=Ia(Array.isArray(e)?e:[e]);return t.groups=a,t.group=a[0]||"",a}function Be(t,e){const a=String(e??"").trim();return a?nt(t).includes(a):!1}function Yt(t,e){const a=String(e??"").trim();if(!a||!t)return nt(t);const s=nt(t);return s.includes(a)||s.push(a),Ht(t,s)}function pe(t,e){const a=String(e??"").trim();if(!a||!t)return nt(t);const s=nt(t).filter(n=>n!==a);return Ht(t,s)}function La(t,{excludeGroup:e="",maxVisible:a=1}={}){const s=nt(t),n=e?s.filter(d=>d!==e):s;if(n.length===0)return"";const r=n.slice(0,a),i=n.length-r.length,l=e?"也在:":"";return r.map(d=>`<span class="st-pw-tiny-tag" title="所属分组：${y(s.join(" / "))}">${l}${P(d)}</span>`).join("")+(i>0?`<span class="st-pw-tiny-tag" title="所属分组：${y(s.join(" / "))}">+${i}组</span>`:"")}function it(t){const e=K();e.profiles[t]||(e.profiles[t]={favorite:!1,group:"",groups:[],tags:[],boundCharacters:[],note:"",extraWorldbooks:[],traits:[],presets:[],activePresetId:"",lastUsedAt:0,usageStats:{chats:{},extraLiveMs:0}});const a=e.profiles[t];return typeof a.favorite!="boolean"&&(a.favorite=!1),typeof a.group!="string"&&(a.group=""),Ht(a,Array.isArray(a.groups)?a.groups:a.group?[a.group]:[]),Array.isArray(a.tags)||(a.tags=[]),Array.isArray(a.boundCharacters)||(a.boundCharacters=[]),typeof a.note!="string"&&(a.note=""),Array.isArray(a.extraWorldbooks)||(a.extraWorldbooks=[]),Array.isArray(a.traits)||(a.traits=[]),Array.isArray(a.presets)||(a.presets=[]),typeof a.activePresetId!="string"&&(a.activePresetId=""),typeof a.lastUsedAt!="number"&&(a.lastUsedAt=0),(!a.usageStats||typeof a.usageStats!="object")&&(a.usageStats={chats:{},extraLiveMs:0}),(!a.usageStats.chats||typeof a.usageStats.chats!="object")&&(a.usageStats.chats={}),typeof a.usageStats.extraLiveMs!="number"&&(a.usageStats.extraLiveMs=0),a}function ze(t){const e=Math.max(0,Number(t)||0);return e<=0?"0分":e<6e4?"<1分":e<36e5?`${Math.round(e/6e4)}分`:`${(e/36e5).toFixed(1).replace(/\.0$/,"")}h`}function Ge(t){const e=Math.max(0,Number(t)||0);if(e<=0)return"0 分";if(e<6e4)return`${Math.max(1,Math.round(e/1e3))} 秒`;const a=Math.floor(e/6e4);if(a<60){const r=Math.round(e%6e4/1e3);return r>0?`${a} 分 ${r} 秒`:`${a} 分钟`}const s=Math.floor(a/60),n=a%60;return n>0?`${s} 小时 ${n} 分`:`${s} 小时`}function kt(t){const e=it(t),a=Object.values(e.usageStats?.chats||{}).filter(u=>u&&typeof u=="object"&&u.charName),s=new Map;let n=0,r=0,i=0,l=Math.max(0,Number(e.usageStats?.extraLiveMs)||0),d=0;for(const u of a){n++;const m=Math.max(0,Number(u.userMsgs)||0),w=Math.max(0,Number(u.aiMsgs)||0),S=Math.max(0,Number(u.durationMs)||0),h=Math.max(0,Number(u.lastChatAt)||0);r+=m,i+=w,l+=S,h>d&&(d=h);const C=String(u.charName).trim().toLowerCase();s.has(C)||s.set(C,{charName:u.charName,charAvatar:u.charAvatar||"",chatCount:0,userMsgs:0,aiMsgs:0,durationMs:0,lastChatAt:0});const v=s.get(C);v.chatCount++,v.userMsgs+=m,v.aiMsgs+=w,v.durationMs+=S,h>v.lastChatAt&&(v.lastChatAt=h)}const b=[...s.values()].sort((u,m)=>m.durationMs-u.durationMs||m.chatCount-u.chatCount);return{charCount:b.length,chatCount:n,userMsgs:r,aiMsgs:i,totalMsgs:r+i,durationMs:l,lastChatAt:d,byCharacter:b}}function vt(){try{const t=K();t.collapsedSections=[...o.collapsedSections],R()}catch{}}function Ot(t){try{const e=K();return Array.isArray(e.collapsedRightBlocks)&&e.collapsedRightBlocks.includes(t)}catch{return!1}}function Ls(t){if(!t)return;const e=K();Array.isArray(e.collapsedRightBlocks)||(e.collapsedRightBlocks=[]);const a=e.collapsedRightBlocks.indexOf(t);a!==-1?e.collapsedRightBlocks.splice(a,1):e.collapsedRightBlocks.push(t),R(),W()}function ct(t,e="default"){if(!Array.isArray(t)||t.length<=1||!e||e==="default")return t;const a=new Map,s=n=>(a.has(n.avatarId)||a.set(n.avatarId,kt(n.avatarId)),a.get(n.avatarId));return[...t].sort((n,r)=>{if(e==="fav"){const i=!!n.meta?.favorite,l=!!r.meta?.favorite;if(i!==l)return i?-1:1}else if(e==="recent"){const i=s(n),l=s(r),d=Math.max(Number(n.meta?.lastUsedAt)||0,i.lastChatAt||0,n.isActive?1:0),b=Math.max(Number(r.meta?.lastUsedAt)||0,l.lastChatAt||0,r.isActive?1:0);if(b!==d)return b-d}else if(e==="duration"){const i=s(n),l=s(r);if(l.durationMs!==i.durationMs)return l.durationMs-i.durationMs;if(l.chatCount!==i.chatCount)return l.chatCount-i.chatCount}else if(e==="chats"){const i=s(n),l=s(r);if(l.chatCount!==i.chatCount)return l.chatCount-i.chatCount;if(l.charCount!==i.charCount)return l.charCount-i.charCount;if(l.durationMs!==i.durationMs)return l.durationMs-i.durationMs}else if(e==="name")return String(n.name||"").localeCompare(String(r.name||""),"zh-CN",{numeric:!0,sensitivity:"base"});return 0})}function Ce(t,e=!1){const a=[...new Set((t.groups||[]).map(n=>Lt(n)).filter(Boolean))];for(const n of Object.values(t.profiles||{}))for(const r of nt(n))r&&!a.includes(r)&&a.push(r);if(!e)return a;const{customGroups:s}=zt(et());return fa([...new Set([...a,...s.map(n=>n.name)])],Array.isArray(t.wardrobeGroupOrder)?t.wardrobeGroupOrder:[])}function Ve(t,e){const a=new Set(Ce(t));t.groups=e.filter(s=>a.has(s)),t.wardrobeGroupOrder=e,W(),R(),F()}function xs(t,e){const a=Lt(t);if(!a)return;const s=K(),n=Ce(s,!0),r=ot(a);if(r.isSubgroup){const i=[];for(let b=0;b<n.length;b++){const u=ot(n[b]);u.isSubgroup&&u.parent===r.parent&&i.push(b)}const l=i.findIndex(b=>n[b]===a);if(l===-1)return;const d=i.map(b=>n[b]);if(e==="top"&&l>0)d.splice(l,1),d.unshift(a);else if(e==="up"&&l>0)[d[l-1],d[l]]=[d[l],d[l-1]];else if(e==="down"&&l<d.length-1)[d[l+1],d[l]]=[d[l],d[l+1]];else return;i.forEach((b,u)=>{n[b]=d[u]}),Ve(s,n);return}xa(a,e)}function xa(t,e){const a=String(t||"").trim();if(!a)return;const s=K(),n=Ce(s,!0),r=[],i=new Map;for(const d of n){const b=ot(d).parent;let u=i.get(b);u||(u={key:b,items:[]},i.set(b,u),r.push(u)),u.items.push(d)}const l=r.findIndex(d=>d.key===a);if(l!==-1){if(e==="top"&&l>0){const[d]=r.splice(l,1);r.unshift(d)}else if(e==="up"&&l>0)[r[l-1],r[l]]=[r[l],r[l-1]];else if(e==="down"&&l<r.length-1)[r[l+1],r[l]]=[r[l],r[l+1]];else return;Ve(s,r.flatMap(d=>d.items))}}const Ta=new Set(["","unused","system","assistant","{{user}}","<user>"]);function Je(t){if(t==null||t==="")return 0;if(typeof t=="number"&&Number.isFinite(t)&&t>0)return t<1e11?Math.round(t*1e3):t;const e=String(t).trim();if(!e)return 0;if(/^\d{10,13}$/.test(e)){const i=Number(e);if(Number.isFinite(i)&&i>0)return i<1e11?i*1e3:i}const a=Date.parse(e);if(Number.isFinite(a)&&a>0)return a;const s=e.replace(/(\d)(am|pm)\b/i,"$1 $2");if(s!==e){const i=Date.parse(s);if(Number.isFinite(i)&&i>0)return i}const n=e.match(/(\d{4})[-/](\d{1,2})[-/](\d{1,2})\s*@?\s*(\d{1,2})h\s*(\d{1,2})m(?:\s*(\d{1,2})s)?/i);if(n)return new Date(Number(n[1]),Number(n[2])-1,Number(n[3]),Number(n[4]),Number(n[5]),Number(n[6]||0)).getTime();const r=e.match(/(\d{4})年(\d{1,2})月(\d{1,2})日\s*(\d{1,2}):(\d{1,2})(?::(\d{1,2}))?/);return r?new Date(Number(r[1]),Number(r[2])-1,Number(r[3]),Number(r[4]),Number(r[5]),Number(r[6]||0)).getTime():0}function Qe(t){let e=String(t||"").trim();if(!e)return"";e=e.replace(/\\/g,"/");const a=e.lastIndexOf("/");a!==-1&&(e=e.slice(a+1));const s=e.indexOf("?");s!==-1&&(e=e.slice(0,s));const n=e.indexOf("#");return n!==-1&&(e=e.slice(0,n)),e.trim()}function Ts(t){if(!t||typeof t=="boolean")return"";const e=String(t).trim();if(!e)return"";const a=e.toLowerCase();if(a==="false"||a==="true"||a==="null"||a==="undefined"||a==="unused")return"";if(e.includes("?"))try{const r=new URL(e,globalThis.location?.origin&&globalThis.location.origin!=="null"?globalThis.location.origin:"http://127.0.0.1/"),i=r.searchParams.get("file")||r.searchParams.get("avatar")||"";if(i.trim())return Qe(i)}catch{}let s=e;try{s=decodeURIComponent(e)}catch{}const n=Qe(s);return!n||n.toLowerCase()==="thumbnail"?"":n}function Ps(t,e,a,s){const n=Ts(t)||Qe(t);if(!n)return"";if(e.has(n))return n;const r=n.toLowerCase();if(a.has(r))return a.get(r);const i=r.replace(/\.(png|webp|jpg|jpeg|gif|avif)$/i,"");return i&&s.has(i)?s.get(i):""}function Ke({charName:t,charAvatar:e,chatId:a,headerObj:s,messages:n,allPersonas:r,fallbackAvatarId:i="",unattributedUserFallbackId:l=""}){if(!t||!a||!Array.isArray(n)||n.length===0)return!1;const d=new Map(r.map(U=>[U.avatarId,U])),b=new Map(r.map(U=>[U.avatarId.toLowerCase(),U.avatarId])),u=new Map;for(const U of r){const H=U.avatarId.toLowerCase().replace(/\.(png|webp|jpg|jpeg|gif|avif)$/i,"");H&&!u.has(H)&&u.set(H,U.avatarId)}const m=U=>Ps(U,d,b,u),w=U=>{const H=String(U||"").trim().toLowerCase();if(!H||Ta.has(H))return null;let Q=r.filter(Z=>Z.name.trim().toLowerCase()===H);return Q.length===0&&(Q=r.filter(Z=>Z.title&&Z.title.trim().toLowerCase()===H)),Q.length===0?null:Q.length===1?Q[0].avatarId:(Q.find(Z=>Z.meta.boundCharacters.some(T=>T.toLowerCase()===t.toLowerCase()))||Q[0]).avatarId},S=m(i),h=m(l),C=s?.chat_metadata||{};let v="";const _=m(C?.luker_last_user_persona?.avatar),E=m(C?.persona||C?.user_avatar||C?.tainted_persona);_?v=_:E?v=E:C?.luker_last_user_persona?.name?v=w(C.luker_last_user_persona.name)||"":s?.user_name&&!Ta.has(String(s.user_name).trim().toLowerCase())&&(v=w(s.user_name)||"");const g=[];let k=0,$=0,L=0,c=0;const p=new Map;for(const U of n){if(!U||typeof U!="object"||U.is_system)continue;const H=Je(U.send_date??U.timestamp??U.date);H>0&&(g.push(H),H>c&&(c=H));const Q=Je(U.gen_started??U.extra?.gen_started),Z=Je(U.gen_finished??U.extra?.gen_finished);if(Q>0&&Z>Q&&Z-Q<6e5&&(k+=Z-Q),U.is_user){$++;let T=m(U.force_avatar)||m(U.extra?.persona||U.persona);!T&&U.name&&(T=w(U.name)||""),T||(T=v||S),T||(String(U.name||"").trim().toLowerCase()==="user"&&d.has("user-default.png")?T="user-default.png":h&&(T=h)),T&&d.has(T)&&p.set(T,(p.get(T)||0)+1)}else L++}if(p.size===0){const U=v||S;U&&d.has(U)&&($>0||L>0)&&p.set(U,$)}if(p.size===0)return!1;g.sort((U,H)=>U-H);let f=0;if(g.length>=2){for(let U=1;U<g.length;U++){const H=g[U]-g[U-1];H>0&&(f+=H<=10*6e4?H:9e4)}f+=45e3}else($>0||L>0)&&(f=$*6e4+L*2e4);const A=Math.max(f,k),x=Math.max(1,[...p.values()].reduce((U,H)=>U+H,0)),q=`${e||t}::${a}`;let O=!1;for(const[U,H]of p.entries()){const Q=p.size===1?1:Math.max(.1,H/x),Z=it(U),T=Z.usageStats.chats[q],j=Math.round(A*Q),D=Math.round(L*Q),B=Math.max(T?.durationMs||0,j),Y=c||T?.lastChatAt||Date.now();(!T||T.userMsgs!==H||T.aiMsgs!==D||B-(T.durationMs||0)>=3e4||T.charName!==t)&&(O=!0),Z.usageStats.chats[q]={charName:t,charAvatar:e||"",chatId:a,userMsgs:H,aiMsgs:D,durationMs:B,lastChatAt:Y}}return O}function Pa(t){if(Array.isArray(t))return t;if(t&&typeof t=="object"){if(Array.isArray(t.messages))return t.messages;if(Array.isArray(t.chat))return t.chat}return[]}function Bt(){try{const t=J(),e=Array.isArray(t.chat)?t.chat:[];if(e.length===0)return;let a="",s="",n="";if(t.groupId){const b=(Array.isArray(t.groups)?t.groups:[]).find(m=>String(m?.id)===String(t.groupId));if(!b)return;const u=String(b.name||b.id||"").trim();if(!u)return;a=`${u} (群聊)`,s=String(b.avatar_url||`group:${b.id}`).trim(),n=String(b.chat_id||t.chatId||(typeof t.getCurrentChatId=="function"?t.getCurrentChatId():"")||"").replace(/\.jsonl$/i,"").trim()}else{const b=At();if(!b?.name)return;const u=(Array.isArray(t.characters)?t.characters:[])[b.index];a=b.name,s=b.avatar,n=String(t.chatId||u?.chat||(typeof t.getCurrentChatId=="function"?t.getCurrentChatId():"")||"").replace(/\.jsonl$/i,"").trim()}if(!n)return;const r=et();if(r.length===0)return;const i=bt(),l=t.powerUserSettings||globalThis.power_user||{},d=i||l.default_persona||r[0]?.avatarId||"";Ke({charName:a,charAvatar:s,chatId:n,headerObj:{user_name:t.name1,chat_metadata:t.chatMetadata||globalThis.chat_metadata||{}},messages:e,allPersonas:r,fallbackAvatarId:i,unattributedUserFallbackId:d})&&(W(),R())}catch(t){console.warn(`[${tt}] 记录当前聊天统计跳过:`,t)}}function Ze(t=document.querySelector("#stm_pw_wardrobe_modal")){const e=t?.querySelector(".st-pw-scan-status");if(!e)return;const a=o.wardrobeScanProgress;e.hidden=!a,e.querySelector("[data-pw-scan-label]").textContent=a?.name?`正在扫描统计 · ${a.name}`:"正在扫描统计",e.querySelector("[data-pw-scan-count]").textContent=a?.total?`${a.current} / ${a.total}`:"";const s=e.querySelector("progress");a?.total?(s.max=a.total,s.value=a.current):s.removeAttribute("value"),t.querySelector(".st-pw-home-scan-btn").disabled=o.isScanningHistory,t.querySelector(".st-pw-scan-indicator").hidden=!a}function Ye(t,e,a){o.wardrobeScanProgress={current:t,total:e,name:a},Ze()}async function qa({silent:t=!1}={}){if(!o.isScanningHistory){o.isScanningHistory=!0,t||(o.scanProgressText="准备扫描…",Ye(0,0,""),W(),F());try{await ft();const e=J(),a=typeof e.getRequestHeaders=="function"?e.getRequestHeaders():{"Content-Type":"application/json"};let s=Array.isArray(e.characters)?e.characters:[];if(s.length>0)o.cachedHostCharacters=s;else try{const w=await fetch("/api/characters/all",{method:"POST",headers:a,body:JSON.stringify({})});if(w.ok){const S=await w.json();Array.isArray(S)&&S.length>0&&(s=S,o.cachedHostCharacters=S)}}catch{}const n=Array.isArray(e.groups)?e.groups:[],r=et(),i=e.powerUserSettings||globalThis.power_user||{},l=bt(),d=i.default_persona||l||(r.length===1?r[0].avatarId:"");let b=0,u=0;const m=s.length+n.length;for(let w=0;w<s.length;w++){const S=s[w],h=String(S?.name||"").trim(),C=String(S?.avatar||"").trim();if(!h||!C)continue;t||(o.scanProgressText=`扫描中 (${w+1}/${m})：${h}`,Ye(w+1,m,h),Wt({forceRight:!0}));let v=[];try{const k=await fetch("/api/characters/chats",{method:"POST",headers:a,body:JSON.stringify({avatar_url:C,ch_name:h,metadata:!0})});if(k.ok){const $=await k.json();v=Array.isArray($)?$:Object.values($||{})}}catch{}if(!Array.isArray(v)||v.length===0)continue;let _=!1;const E=r.filter(k=>k.meta.boundCharacters.some($=>$.toLowerCase()===h.toLowerCase())),g=E.length===1?E[0].avatarId:"";for(const k of v){const $=String(k?.file_name||k?.file_id||"").trim();if(!$)continue;const L=$.replace(/\.jsonl$/i,"");try{const c=await fetch("/api/chats/get",{method:"POST",headers:a,body:JSON.stringify({ch_name:h,file_name:L,avatar_url:C,allow_not_found:!0})});if(!c.ok)continue;const p=Pa(await c.json());if(!Array.isArray(p)||p.length===0)continue;const f=p[0],A=f&&typeof f=="object"&&!Object.hasOwn(f,"mes")&&(Object.hasOwn(f,"user_name")||Object.hasOwn(f,"chat_metadata")),x=A?{...f,chat_metadata:{...k?.chat_metadata||{},...f.chat_metadata||{}}}:{chat_metadata:k?.chat_metadata||{}},q=A?p.slice(1):p;if(q.length===0)continue;Ke({charName:h,charAvatar:C,chatId:L,headerObj:x,messages:q,allPersonas:r,fallbackAvatarId:g,unattributedUserFallbackId:g||d})&&(u++,_=!0)}catch{}}_&&b++}for(let w=0;w<n.length;w++){const S=n[w],h=String(S?.name||S?.id||"").trim();if(!h)continue;const C=`${h} (群聊)`;t||Ye(s.length+w+1,m,C);const v=String(S?.avatar_url||`group:${S.id}`).trim(),_=new Set;if(S?.chat_id&&_.add(String(S.chat_id).replace(/\.jsonl$/i,"").trim()),Array.isArray(S?.chats))for(const $ of S.chats){const L=String($||"").replace(/\.jsonl$/i,"").trim();L&&_.add(L)}if(_.size===0)continue;const E=r.filter($=>$.meta.boundCharacters.some(L=>L.toLowerCase()===h.toLowerCase())),g=E.length===1?E[0].avatarId:"";let k=!1;for(const $ of _)try{const L=await fetch("/api/chats/group/get",{method:"POST",headers:a,body:JSON.stringify({id:$,allow_not_found:!0})});if(!L.ok)continue;const c=Pa(await L.json());if(!Array.isArray(c)||c.length===0)continue;const p=c[0],f=p&&typeof p=="object"&&!Object.hasOwn(p,"mes")&&(Object.hasOwn(p,"user_name")||Object.hasOwn(p,"chat_metadata")),A=f?p:{chat_metadata:{}},x=f?c.slice(1):c;if(x.length===0)continue;Ke({charName:C,charAvatar:v,chatId:$,headerObj:A,messages:x,allPersonas:r,fallbackAvatarId:g,unattributedUserFallbackId:g||d})&&(u++,k=!0)}catch{}k&&b++}if(Bt(),s.length>0||n.length>0){const w=K();w._autoScannedStatsVersion=2}R(),t||globalThis.toastr?.success?.(`历史统计回溯完成：共扫描识别 ${b} 个角色/群聊、${u} 个聊天档`)}catch(e){console.error(`[${tt}] 历史聊天扫描异常:`,e),t||globalThis.toastr?.error?.(`扫描出错：${e.message}`)}finally{o.isScanningHistory=!1,o.scanProgressText="",o.wardrobeScanProgress=null,Ze(),W(),F()}}}function ue(t=500){if(!(o.isScanningHistory||o.hasCompletedAutoStatsScan)){if(K()._autoScannedStatsVersion===2){o.hasCompletedAutoStatsScan=!0;return}o.autoStatsScanTimerId||(o.autoStatsScanTimerId=setTimeout(async()=>{if(o.autoStatsScanTimerId=null,!(o.isScanningHistory||o.hasCompletedAutoStatsScan))try{o.hasCompletedAutoStatsScan=!0,await qa({silent:!0})}catch{}},t))}}function Xt(){try{const t=J(),e=Array.isArray(t.characters)&&t.characters.length>0?t.characters:o.cachedHostCharacters,a=t.characterId!==void 0&&t.characterId!==null?Number(t.characterId):-1,s=n=>n?typeof t.getThumbnailUrl=="function"?t.getThumbnailUrl("avatar",n):`/characters/${encodeURIComponent(n)}`:"";return e.map((n,r)=>({index:r,name:String(n?.name||"").trim(),avatar:String(n?.avatar||"").trim(),avatarUrl:s(n?.avatar),isCurrent:r===a&&Array.isArray(t.characters)&&t.characters.length>0})).filter(n=>n.name)}catch{return[]}}function At(){return Xt().find(t=>t.isCurrent)||null}function Xe(){const t=new Set;try{const a=J();if(typeof a.getWorldInfoNames=="function")for(const s of a.getWorldInfoNames())typeof s=="string"&&s.trim()&&t.add(s.trim())}catch{}if(Array.isArray(o.hostWorldInfoModule?.world_names))for(const a of o.hostWorldInfoModule.world_names)typeof a=="string"&&a.trim()&&t.add(a.trim());if(Array.isArray(globalThis.world_names))for(const a of globalThis.world_names)typeof a=="string"&&a.trim()&&t.add(a.trim());const e=["#world_editor_select option","#persona_description_lorebook option","#character_world option"];for(const a of e)document.querySelectorAll(a).forEach(s=>{const n=(s.textContent||"").trim(),r=(s.value||"").trim();n&&!n.startsWith("---")&&!n.startsWith("Select")&&!n.includes("None")&&!n.includes("无")&&r!==""&&t.add(n)});return[...t].sort((a,s)=>a.localeCompare(s,"zh-CN"))}function bt(){if(typeof o.hostPersonasModule?.user_avatar=="string"&&o.hostPersonasModule.user_avatar.trim())return o.hostPersonasModule.user_avatar.trim();if(typeof globalThis.user_avatar=="string"&&globalThis.user_avatar.trim())return globalThis.user_avatar.trim();const t=document.querySelector("#user_avatar_block .avatar-container.selected[data-avatar-id]");if(t)return t.getAttribute("data-avatar-id")||"";try{const e=J(),a=e.powerUserSettings||globalThis.power_user;if(a?.chat_metadata?.persona)return a.chat_metadata.persona;if(e.chatMetadata?.persona)return e.chatMetadata.persona;if(a?.personas&&typeof a.personas=="object"){const s=Object.entries(a.personas),n=s.find(([i,l])=>{const d=a.persona_descriptions?.[i]?.description??"";return l===e.name1&&d===(a.persona_description??"")});if(n)return n[0];const r=s.find(([i,l])=>l===e.name1);if(r)return r[0]}if(a?.default_persona)return a.default_persona}catch{}return""}function qs(){if(!o.personaThumbnailUnsupported)try{const t=document.querySelector("#user_avatar_block .avatar-container[data-avatar-id] img[src]")?.getAttribute("src")||"";t&&t.includes("User Avatars/")&&!t.includes("thumbnail")&&(o.personaThumbnailUnsupported=!0)}catch{}}function Ct(t){const e=String(t||"").trim();if(!e)return"img/ai4.png";const a=o.avatarCacheBust.get(e);return`User Avatars/${encodeURIComponent(e)}${a?`?t=${a}`:""}`}function Ma(t){const e=String(t||"").trim();if(!e||e==="none")return"";const a=e.match(/url\((['"]?)(.*?)\1\)/i)?.[2]?.trim()||"";return ht(a)?"":a}function ht(t){const e=String(t||"").trim();return!!(!e||e.includes("R0lGODlhAQAB")||e.includes("R0lGODdhAQAB")||e.includes("iVBORw0KGgoAAAANSUhEUgAAAAEAAAAB")||e.startsWith("data:image/")&&e.length<240||e==="about:blank")}function ta(t){if(!t||typeof t.getAttribute!="function")return"";for(const e of["data-src","data-lazy-src","data-original","data-url","data-echo","data- lazy"]){const a=String(t.getAttribute(e)||"").trim();if(a&&!ht(a))return a}return""}function Na(t){if(typeof t!="string")return!1;const e=t.trim();return!e||e.length>2e6||ht(e)?!1:e.startsWith("https://")||e.startsWith("http://")||e.startsWith("data:image/")||e.startsWith("blob:")||e.startsWith("/user/images/")||e.startsWith("user/images/")||e.startsWith("/assets/")||e.startsWith("assets/")?!0:/\.(png|webp|jpg|jpeg|gif|avif|svg)(\?.*)?$/i.test(e)}function Rt(t,e){const a=String(t||"").trim();if(!a||ht(a)||a.endsWith("img/ai4.png")||a==="img/ai4.png")return!1;if(a.startsWith("blob:")||a.startsWith("data:image/"))return!0;const s=String(e||"").trim(),n=encodeURIComponent(s);try{const r=new URL(a,globalThis.location?.href||"http://127.0.0.1/");if(!(!globalThis.location?.origin||globalThis.location.origin==="null"||r.origin===globalThis.location.origin))return!0;const i=r.pathname||"";if(i.endsWith("/thumbnail")&&r.searchParams.get("type")==="persona"){const l=r.searchParams.get("file")||"";return!!(s&&l&&l!==s)}return i.includes("/User%20Avatars/")||i.includes("/User Avatars/")?!!(s&&!i.endsWith(`/${n}`)&&!i.endsWith(`/${s}`)):!0}catch{return!a.includes("thumbnail?type=persona")&&!a.includes(`User Avatars/${n}`)&&!a.includes(`User Avatars/${s}`)}}function Ms(t){const e=String(t||"").trim();return!e||e.startsWith("blob:")||ht(e)?!1:e.startsWith("data:image/")?e.length<=48e3:!0}function Ns(){o.avatarCacheSaveTimer&&clearTimeout(o.avatarCacheSaveTimer),o.avatarCacheSaveTimer=setTimeout(()=>{o.avatarCacheSaveTimer=null,R()},1500)}function te(t,e){const a=String(t||"").trim(),s=String(e||"").trim();if(!a||!s||ht(s))return!1;const n=o.resolvedExternalAvatars.get(a);o.resolvedExternalAvatars.set(a,s),o.whitePlaceholderIds.delete(a);try{const r=K();Ms(s)&&r.avatarUrlCache[a]!==s&&(r.avatarUrlCache[a]=s,Ns())}catch{}if(n!==s){try{const r=globalThis.CSS?.escape?globalThis.CSS.escape(a):a.replaceAll('"','\\"');document.querySelectorAll(`#st_pw_inline_left_panel img[data-avatar-id="${r}"], #stm_pw_wardrobe_modal img[data-avatar-id="${r}"], #st_pw_native_persona_helper img[data-avatar-id="${r}"]`).forEach(i=>{i.getAttribute("src")!==s&&(i.dataset.triedExt="1",i.classList.remove("st-pw-placeholder-pending"),i.setAttribute("src",s))})}catch{}return!0}return!1}function me(){let t=0;try{const e=J(),a=e.powerUserSettings||globalThis.power_user||{},s=a.personas&&typeof a.personas=="object"?a.personas:{},n=a.persona_descriptions&&typeof a.persona_descriptions=="object"?a.persona_descriptions:{},r=new Set([...Object.keys(s),...Object.keys(n),...o.diskAvatarSet instanceof Set?[...o.diskAvatarSet]:[]]);if(r.size===0)return 0;const i=b=>{if(Na(b))return b.trim();if(b&&typeof b=="object"&&!Array.isArray(b)){for(const u of["avatarUrl","avatar_url","cloudAvatar","cloud_avatar","customAvatar","custom_avatar","url","src","image","img","icon"])if(Na(b[u]))return b[u].trim()}return""};for(const b of r){const u=n[b];if(!u||typeof u!="object")continue;const m=i(u);m&&Rt(m,b)&&te(b,m)&&t++}const l=(b,u=0)=>{if(!b||typeof b!="object"||u>3)return;if(Array.isArray(b)){if(b.length>2e3)return;for(const w of b){if(!w||typeof w!="object")continue;const S=String(w.avatarId||w.avatar||w.id||w.key||w.file||"").trim();if(S&&r.has(S)){const h=i(w);h&&Rt(h,S)&&te(S,h)&&t++}}return}const m=Object.entries(b);if(!(m.length>3e3))for(const[w,S]of m){if(r.has(w)){const h=i(S);if(h&&Rt(h,w)){te(w,h)&&t++;continue}}S&&typeof S=="object"&&l(S,u+1)}},d=e.extensionSettings||{};for(const[b,u]of Object.entries(d))b===tt||!u||typeof u!="object"||l(u,0);if(typeof globalThis.localStorage<"u")for(let b=0;b<globalThis.localStorage.length;b++){const u=globalThis.localStorage.key(b)||"";if(!/avatar|persona|tuchuang|cloud|img|pic|图床|头像|人设/i.test(u)||u.includes(tt))continue;const m=globalThis.localStorage.getItem(u)||"";if(!(!m||m.length>2e6||m[0]!=="{"&&m[0]!=="["))try{l(JSON.parse(m),0)}catch{}}}catch{}return t}function Ua(t){try{if(!(t instanceof HTMLImageElement)||!t.complete)return!1;const e=t.naturalWidth||0,a=t.naturalHeight||0;if(e===0||a===0)return!1;if(e<=4&&a<=4)return!0;if(!o._probeCanvas&&typeof document.createElement=="function"){const w=document.createElement("canvas");typeof w.getContext=="function"&&(w.width=6,w.height=6,o._probeCanvas=w)}const s=o._probeCanvas?.getContext?.("2d",{willReadFrequently:!0});if(!s)return!1;s.clearRect(0,0,6,6),s.drawImage(t,0,0,6,6);const n=s.getImageData(0,0,6,6).data;let r=255,i=0,l=255,d=0,b=255,u=0,m=255;for(let w=0;w<n.length;w+=4){const S=n[w],h=n[w+1],C=n[w+2],v=n[w+3];S<r&&(r=S),S>i&&(i=S),h<l&&(l=h),h>d&&(d=h),C<b&&(b=C),C>u&&(u=C),v<m&&(m=v)}return m===0&&i===0&&d===0&&u===0||m>=240&&r>=235&&l>=235&&b>=235&&i-r<=6&&d-l<=6&&u-b<=6}catch{return!1}}function be(){let t=0;try{const e=document.querySelector("#user_avatar_block");if(!e)return 0;e.querySelectorAll(".avatar-container[data-avatar-id]").forEach(a=>{const s=a.getAttribute("data-avatar-id")?.trim();if(!s)return;const n=a.querySelector(".avatar"),r=a.querySelectorAll("img");for(const i of r){const l=ta(i),d=[l,i.getAttribute("src"),i.currentSrc];for(const u of d){const m=String(u||"").trim();if(!(!m||ht(m))&&Rt(m,s)){te(s,m)&&t++;return}}const b=String(l||i.currentSrc||i.getAttribute("src")||"").trim();if(b&&!ht(b)&&o.whitePlaceholderIds.has(s)&&(l||i.complete&&i.naturalWidth>4&&!Ua(i))){o.whitePlaceholderIds.delete(s),o.avatarCacheBust.set(s,Date.now()),te(s,`${b}${b.includes("?")?"&":"?"}t=${Date.now()}`),t++;return}}for(const i of[n,a]){if(!i)continue;const l=Ma(i.style?.backgroundImage);if(l&&Rt(l,s)){te(s,l)&&t++;return}}})}catch{}return t}function Ee(t){t&&(t.classList?.remove?.("st-pw-left-taken","st-pw-harvesting-col"),Array.from(t.children||[]).forEach(e=>{!e||!e.style||e.dataset?.stPwHiddenNative==="1"&&(delete e.dataset.stPwHiddenNative,e.style.removeProperty?.("display"),e.style.removeProperty?.("position"),e.style.removeProperty?.("left"),e.style.removeProperty?.("top"),e.style.removeProperty?.("width"),e.style.removeProperty?.("height"),e.style.removeProperty?.("overflow"),e.style.removeProperty?.("opacity"),e.style.removeProperty?.("pointer-events"),e.style.removeProperty?.("clip-path"),e.style.removeProperty?.("z-index"))}))}function ea(t){if(t){if(!K().enhanceNativePersonaPanel||o.useRawNativeLeftList){Ee(t);return}t.classList?.add?.("st-pw-left-taken"),o.isHarvestingAvatars?t.classList?.add?.("st-pw-harvesting-col"):t.classList?.remove?.("st-pw-harvesting-col"),Array.from(t.children||[]).forEach(e=>{!e||!e.style||e.id==="st_pw_inline_left_panel"||e.id==="form_upload_avatar"||(e.dataset&&(e.dataset.stPwHiddenNative="1"),o.isHarvestingAvatars&&e.id==="user_avatar_block"?(e.style.removeProperty?.("display"),e.style.setProperty?.("position","fixed","important"),e.style.setProperty?.("left","0","important"),e.style.setProperty?.("top","0","important"),e.style.setProperty?.("width","1px","important"),e.style.setProperty?.("height","1px","important"),e.style.setProperty?.("overflow","hidden","important"),e.style.setProperty?.("opacity","0.0001","important"),e.style.setProperty?.("pointer-events","none","important"),e.style.setProperty?.("clip-path","inset(50%)","important"),e.style.setProperty?.("z-index","-9999","important")):e.style.setProperty?.("display","none","important"))})}}async function aa({manual:t=!1}={}){if(me(),be(),o.isHarvestingAvatars||!t&&o.hasCompletedFullHarvestThisSession&&o.whitePlaceholderIds.size===0)return;o.isHarvestingAvatars=!0,o.hasCompletedFullHarvestThisSession=!0;const e=o.resolvedExternalAvatars.size,a=document.querySelector("#PersonaManagement"),s=document.querySelector("#PersonaManagement .persona_management_left_column"),n=!!(a&&a.classList.contains("closedDrawer"));n&&a.classList.add("st-pw-harvesting-drawer"),ea(s);try{await gt();const r=J().accountStorage||globalThis.localStorage,i="Personas_PerPage",l=r?.getItem?.(i)??null;if(!o.useRawNativeLeftList&&typeof o.hostPersonasModule?.getUserAvatars=="function")try{r?.setItem?.(i,"1000"),await o.hostPersonasModule.getUserAvatars(!0,bt())}catch(d){console.warn(`[${tt}] 唤醒原生 getUserAvatars 采集跳过:`,d)}finally{l!=null?r?.setItem?.(i,String(l)):r?.removeItem?.(i)}for(const d of[120,450,1100,2400])await new Promise(b=>setTimeout(b,d)),me(),be()}finally{n&&a&&a.classList.remove("st-pw-harvesting-drawer"),o.isHarvestingAvatars=!1,ea(s)}if(t){const r=Math.max(0,o.resolvedExternalAvatars.size-e);W(),F(),globalThis.toastr?.success?.(r>0?`已同步捕获 ${r} 个云端/美化头像（共缓存 ${o.resolvedExternalAvatars.size} 个）`:"已同步刷新人设与头像列表")}}function sa(t=220){o.isHarvestingAvatars||o.hasCompletedFullHarvestThisSession||o.harvestTimerId||(o.harvestTimerId=setTimeout(()=>{o.harvestTimerId=null,aa({manual:!1})},t))}function Us(){if(typeof MutationObserver>"u")return;const t=document.querySelector("#PersonaManagement");if(!t)return;let e=null;const a=()=>{e&&clearTimeout(e),e=setTimeout(()=>{e=null,be()>0&&!o.hasCompletedFullHarvestThisSession&&sa(180)},80)},s=new MutationObserver(n=>{let r=!1,i=!1;const l=document.querySelector("#user_avatar_block");for(const d of n)d.target===t&&d.attributeName==="class"?t.classList.contains("openDrawer")&&(r=!0):l&&(d.target===l||l.contains(d.target))&&(i=!0);r?(Wt(),a()):i&&a()});s.observe(t,{attributes:!0,attributeFilter:["class","src","style","data-src","data-lazy-src"],childList:!0,subtree:!0}),o.disposers.push(()=>{e&&clearTimeout(e),s.disconnect()})}function Ie(t){const e=String(t||"").trim();if(!e)return"img/ai4.png";qs();const a=o.avatarCacheBust.get(e);if(!a){const s=o.resolvedExternalAvatars.get(e);if(s&&!ht(s))return s;try{const n=globalThis.CSS?.escape?globalThis.CSS.escape(e):e.replaceAll('"','\\"'),r=document.querySelector(`#user_avatar_block .avatar-container[data-avatar-id="${n}"]`);if(r){const i=r.querySelector("img"),l=ta(i);if(l)return Rt(l,e)&&o.resolvedExternalAvatars.set(e,l),l;const d=i?.getAttribute("src")?.trim()||"";if(d&&!ht(d))return Rt(d,e)&&o.resolvedExternalAvatars.set(e,d),d;const b=Ma(r.querySelector(".avatar")?.style?.backgroundImage||r.style?.backgroundImage);if(b&&Rt(b,e))return o.resolvedExternalAvatars.set(e,b),b}}catch{}try{const n=K().avatarUrlCache?.[e];if(n&&!ht(n))return n}catch{}}if(!o.personaThumbnailUnsupported)try{const s=J();if(typeof s.getThumbnailUrl=="function"){const n=s.getThumbnailUrl("persona",e);return a?`${n}${n.includes("?")?"&":"?"}t=${a}`:n}}catch{}return Ct(e)}function xt(t){!t||t.dataset.avatarErrBound==="1"||(t.dataset.avatarErrBound="1",t.addEventListener("load",e=>{const a=e.target;if(!(a instanceof HTMLImageElement))return;const s=a.getAttribute("data-avatar-id");if(!s)return;const n=a.getAttribute("src")||"";if(n.endsWith("img/ai4.png")){a.classList.remove("st-pw-placeholder-pending");return}if(ht(n)){const r=ta(a)||a.getAttribute("data-real-src")||"";if(r&&!ht(r)&&!a.dataset.restoredRealSrc){a.dataset.restoredRealSrc="1",a.classList.remove("b-lazy","lazyload"),a.classList.add("b-loaded","loaded"),a.setAttribute("data-loaded","true"),a.setAttribute("src",r);return}}if(Ua(a)){const r=o.resolvedExternalAvatars.get(s)||K().avatarUrlCache?.[s]||"";if(r&&r!==n&&!a.dataset.triedExt){a.dataset.triedExt="1",a.setAttribute("src",r);return}const i=a.getAttribute("data-fallback-src")||Ct(s);if(!a.dataset.triedDirect&&n!==i&&n.includes("thumbnail")){a.dataset.triedDirect="1",a.setAttribute("src",i);return}a.classList.add("st-pw-placeholder-pending"),o.whitePlaceholderIds.add(s),sa(150)}else a.classList.remove("st-pw-placeholder-pending"),o.whitePlaceholderIds.delete(s)},!0),t.addEventListener("error",e=>{const a=e.target;if(!(a instanceof HTMLImageElement))return;const s=a.getAttribute("data-avatar-id");if(!s)return;const n=a.getAttribute("src")||"",r=a.getAttribute("data-fallback-src")||Ct(s);try{const i=K();i.avatarUrlCache?.[s]===n&&(delete i.avatarUrlCache[s],o.resolvedExternalAvatars.delete(s),o.hasCompletedFullHarvestThisSession=!1,sa(250))}catch{}if(!a.dataset.triedDirect&&n!==r){a.dataset.triedDirect="1",n.includes("thumbnail")&&n.includes("persona")&&(o.personaThumbnailUnsupported=!0,document.querySelectorAll("img[data-avatar-id][data-fallback-src]").forEach(i=>{const l=i.getAttribute("src")||"",d=i.getAttribute("data-fallback-src")||"";i!==a&&!i.dataset.triedDirect&&d&&l.includes("thumbnail")&&l.includes("persona")&&(i.dataset.triedDirect="1",i.setAttribute("src",d))})),a.setAttribute("src",r);return}a.dataset.triedDefault||(a.dataset.triedDefault="1",a.classList.remove("st-pw-placeholder-pending"),a.setAttribute("src","img/ai4.png"))},!0))}async function ra({targetAvatarId:t=""}={}){if(t){const a=document.querySelector("#avatar_upload_overwrite"),s=document.querySelector("#avatar_upload_file");if(a&&s){a.value=t,s.click();return}bt()!==t&&await fe(t,{allowChatAutoLock:!1});const n=document.querySelector("#persona_set_image_button");if(n){n.click();return}return}const e=document.querySelector("#user_avatar_block .avatar_upload");if(e)e.click();else{const a=document.querySelector("#avatar_upload_overwrite");a&&(a.value=""),document.querySelector("#avatar_upload_file")?.click()}}function he(t){if(!t||typeof t!="object")return[];if(typeof o.hostPersonasModule?.getDedicatedPersonaEntriesFromCharacter=="function")try{const a=o.hostPersonasModule.getDedicatedPersonaEntriesFromCharacter(t);if(Array.isArray(a))return a}catch{}const e=t?.data?.extensions?.luker?.dedicated_personas;if(Array.isArray(e))return e;if(typeof t?.json_data=="string"&&t.json_data.trim())try{const a=JSON.parse(t.json_data)?.data?.extensions?.luker?.dedicated_personas;if(Array.isArray(a))return a}catch{}return[]}function et(){let t=null;try{t=J()}catch{}const e=t?.powerUserSettings||globalThis.power_user||{},a=e.personas&&typeof e.personas=="object"?e.personas:{},s=e.persona_descriptions&&typeof e.persona_descriptions=="object"?e.persona_descriptions:{},n=Array.isArray(t?.characters)&&t.characters.length>0?t.characters:o.cachedHostCharacters,r=Xt(),i=new Map(r.map(_=>[_.avatar,_])),l=new Map(r.map(_=>[_.name.toLowerCase(),_])),d=Array.isArray(t?.groups)?t.groups:[],b=new Map(d.map(_=>[String(_.id),String(_.name||_.id)])),u=bt(),m=new Map,w=o.diskAvatarFetched&&o.diskAvatarSet instanceof Set&&o.diskAvatarSet.size>0;let S=0,h=0;for(const[_,E]of Object.entries(a)){const g=String(_||"").trim();if(!g)continue;const k=g===u;if(w&&!o.diskAvatarSet.has(g)&&!k){S++;continue}const $=s[g]||{},L=String($.lorebook||k&&e.persona_description_lorebook||""),c=Array.isArray($.connections)?$.connections:[];m.set(g,{avatarId:g,name:String(E||g),description:String($.description??(k?e.persona_description??"":"")),lorebook:L,position:$.position,depth:$.depth,role:$.role,title:String($.title??""),connections:c,lukerDedicatedChars:[],isLukerCharacterOnly:!1,avatarUrl:Ie(g),isActive:k})}const C=(_,E,g)=>{if(m.has(_))return m.get(_);const k=String(E||"").trim().toLowerCase(),$=String(g||"").trim();if(!k)return null;for(const L of m.values())if(L.name.trim().toLowerCase()===k&&L.description.trim()===$)return L;for(const L of m.values())if(L.name.trim().toLowerCase()===k&&(!$||!L.description.trim()))return L;return null};for(const _ of n){const E=String(_?.name||"").trim(),g=String(_?.avatar||"").trim();if(!E)continue;const k=he(_);for(const $ of k){const L=String($?.avatar||"").trim(),c=String($?.name||L).trim();if(!L&&!c)continue;const p=String($?.description??""),f=!!(L&&L===u),A=C(L,c,p);if(A)A.avatarId!==L&&h++,A.lukerDedicatedChars.includes(E)||A.lukerDedicatedChars.push(E),!A.description&&p&&(A.description=p),!A.lorebook&&$.lorebook&&(A.lorebook=String($.lorebook)),f&&(A.isActive=!0);else{const x=L||`luker_dedicated__${E}__${c}.png`;if(w&&L&&!o.diskAvatarSet.has(L)&&!p.trim()&&!f){S++;continue}m.set(x,{avatarId:x,name:c||x,description:String(p||(f?e.persona_description??"":"")),lorebook:String($.lorebook||f&&e.persona_description_lorebook||""),position:$.position,depth:$.depth,role:$.role,title:String($.title??""),connections:[],lukerDedicatedChars:[E],lukerCharacterAvatars:g?[g]:[],isLukerCharacterOnly:!0,avatarUrl:Ie(x),isActive:f})}}}if(o.lastExcludedOrphanCount=S,o.lastMergedDuplicateCount=h,document.querySelectorAll("#user_avatar_block .avatar-container[data-avatar-id]").forEach(_=>{const E=_.getAttribute("data-avatar-id");if(!E)return;const g=_.querySelector(".ch_name")?.textContent?.trim()||_.getAttribute("title")||E,k=_.querySelector(".ch_description")?.textContent?.trim()||"",$=Ie(E),L=_.classList.contains("selected")||E===u,c=s[E]||{};if(!m.has(E))m.set(E,{avatarId:E,name:g,description:String(c.description??k),lorebook:String(c.lorebook??""),title:String(c.title??""),connections:Array.isArray(c.connections)?c.connections:[],lukerDedicatedChars:[],isLukerCharacterOnly:!1,avatarUrl:$,isActive:L});else{const p=m.get(E);L&&(p.isActive=!0),$&&(p.avatarUrl=$)}}),!(typeof o.hostPersonasModule?.getDedicatedPersonaEntriesFromCharacter=="function"||typeof o.hostPersonasModule?.setCharacterDedicatedPersonaEntries=="function")&&w){for(const _ of o.diskAvatarSet)if(!m.has(_)){const E=s[_]||{},g=_==="user-default.png"||_===u&&t?.name1?String(t?.name1||"User"):_.replace(/\.(png|webp|jpg|jpeg|gif)$/i,"");m.set(_,{avatarId:_,name:String(a[_]||g),description:String(E.description??(_===u?e.persona_description??"":"")),lorebook:String(E.lorebook??(_===u?e.persona_description_lorebook??"":"")),title:String(E.title??""),connections:Array.isArray(E.connections)?E.connections:[],lukerDedicatedChars:[],isLukerCharacterOnly:!1,avatarUrl:Ie(_),isActive:_===u})}}const v=[...m.values()];for(const _ of v){const E=it(_.avatarId),g=new Set(E.boundCharacters.filter(Boolean));for(const k of _.lukerDedicatedChars||[])k&&g.add(k);for(const k of _.connections)if(k?.id){if(k.type==="character"){const $=i.get(k.id)?.name||String(k.id).replace(/\.(png|webp|jpg|jpeg)$/i,"");$&&g.add($)}else if(k.type==="group"){const $=b.get(String(k.id));$&&g.add($)}}E.boundCharacters=[...g],_.meta=E,_.resolvedChars=E.boundCharacters.map(k=>{const $=l.get(k.toLowerCase());return{name:k,avatar:$?.avatar||"",avatarUrl:$?.avatarUrl||"",isCurrent:!!$?.isCurrent}})}return v}function oa(t){return Lt(String(t||"").replaceAll("/","·"))}function Le(t){const e=new Map;for(const a of t||[]){const s=oa(a?.name);if(!s)continue;const n=s.toLowerCase();e.has(n)||e.set(n,{name:s,keyLower:n,members:[]}),e.get(n).members.push(a)}return[...e.values()].filter(a=>a.members.length>=2).sort((a,s)=>s.members.length!==a.members.length?s.members.length-a.members.length:a.name.localeCompare(s.name,"zh-CN"))}function js(t){const e=K(),a=Array.isArray(t)?t:et(),s=Le(a);if(s.length===0)return{groupCount:0,memberCount:0};const n=[...new Set(e.groups.filter(Boolean))];let r=0,i=0;for(const l of s){const d=n.find(u=>{const m=ot(u);return u.toLowerCase()===l.keyLower||m.isSubgroup&&m.child.toLowerCase()===l.keyLower})||l.name;e.groups.includes(d)||e.groups.push(d),Array.isArray(e.excludedAutoSameNames)&&(e.excludedAutoSameNames=e.excludedAutoSameNames.filter(u=>String(u||"").trim().toLowerCase()!==l.keyLower));for(const u of l.members)Yt(it(u.avatarId),d),i++;o.collapsedSections.delete(`group:${d}`);const b=ot(d);b.isSubgroup&&o.collapsedSections.delete(`gparent:${b.parent}`),r++}return vt(),W(),R(),{groupCount:r,memberCount:i}}function zt(t){const e=K(),a=Xt(),s=new Map(a.map(h=>[h.name.toLowerCase(),h])),n=At(),r=new Map;for(const h of t)for(const C of h.meta.boundCharacters){const v=String(C||"").trim();if(!v)continue;const _=v.toLowerCase();if(!r.has(_)){const E=s.get(_);r.set(_,{id:`char:${v}`,type:"character",name:E?.name||v,avatarUrl:E?.avatarUrl||"",isCurrentChar:!!(n&&n.name.toLowerCase()===_),members:[]})}r.get(_).members.push(h)}const i=[...r.values()].sort((h,C)=>h.isCurrentChar!==C.isCurrentChar?h.isCurrentChar?-1:1:C.members.length!==h.members.length?C.members.length-h.members.length:h.name.localeCompare(C.name,"zh-CN")),l=new Set(e.groups.filter(Boolean));for(const h of t)for(const C of nt(h.meta))l.add(C);const d=Le(t),b=new Map,u=new Map;if(e.autoGroupSameName&&d.length>0){const h=new Set((e.excludedAutoSameNames||[]).map(v=>String(v||"").trim().toLowerCase())),C=[...l];for(const v of d){const _=C.find(E=>{const g=ot(E);return E.toLowerCase()===v.keyLower||g.isSubgroup&&g.child.toLowerCase()===v.keyLower});_?(b.set(v.keyLower,_),u.set(_,{bucket:v,isAutoOnly:!1})):h.has(v.keyLower)||(l.add(v.name),b.set(v.keyLower,v.name),u.set(v.name,{bucket:v,isAutoOnly:!0}))}}const m=new Set,w=fa([...l],Array.isArray(e.wardrobeGroupOrder)?e.wardrobeGroupOrder:[]).map(h=>{const C=u.get(h)||null,v=t.filter(E=>{if(Be(E.meta,h))return!0;if(e.autoGroupSameName){const g=oa(E.name).toLowerCase();if(g&&b.get(g)===h)return!0}return!1});for(const E of v)m.add(E.avatarId);const _=v.find(E=>E.isActive)||v[0]||null;return{id:`group:${h}`,type:"group",name:h,isSameNameGroup:!!C,isAutoSameNameOnly:!!C?.isAutoOnly,repAvatarUrl:C&&_?_.avatarUrl:"",members:v}}),S=t.filter(h=>h.meta.boundCharacters.length===0&&!m.has(h.avatarId));return{characterGroups:i,customGroups:w,ungroupedMembers:S,sameNameBuckets:d}}async function Tt(t,e,{skipRefresh:a=!1}={}){const s=String(e||"").trim();if(!t||!s)return;const n=it(t);n.boundCharacters.some(r=>r.toLowerCase()===s.toLowerCase())||n.boundCharacters.push(s);try{const r=J(),i=Array.isArray(r.characters)&&r.characters.length>0?r.characters:o.cachedHostCharacters,l=At()?.avatar||"",d=i.filter(m=>String(m?.name||"").trim().toLowerCase()===s.toLowerCase()).sort((m,w)=>m?.avatar===l?-1:w?.avatar===l?1:0),b=r.powerUserSettings||globalThis.power_user;if(b){b.persona_allow_multi_connections=!0;const m=document.querySelector("#persona_allow_multi_connections");m&&(m.checked=!0)}const u=typeof o.hostPersonasModule?.setCharacterDedicatedPersonaEntries=="function";for(const m of d)if(u)he(m).length>0&&Object.values(K().profiles||{}).filter(w=>Array.isArray(w?.boundCharacters)&&w.boundCharacters.some(S=>String(S||"").trim().toLowerCase()===s.toLowerCase())).length>=2&&await o.hostPersonasModule.setCharacterDedicatedPersonaEntries(m.avatar,[],{restoreRemovedToGlobal:!0});else if(m?.avatar&&b){b.persona_descriptions||(b.persona_descriptions={}),b.persona_descriptions[t]||(b.persona_descriptions[t]={description:"",position:0,depth:2,role:0,lorebook:"",title:"",connections:[]}),Array.isArray(b.persona_descriptions[t].connections)||(b.persona_descriptions[t].connections=[]);const w=b.persona_descriptions[t].connections;w.some(S=>S.type==="character"&&S.id===m.avatar)||w.push({type:"character",id:m.avatar})}a||(o.hostPersonasModule?.updatePersonaConnectionsAvatarList?.(),o.hostPersonasModule?.updatePersonaUIStates?.())}catch{}a||(W(),R(),F())}async function ee(t,e,{skipRefresh:a=!1}={}){const s=String(e||"").trim();if(!t||!s)return;const n=it(t);n.boundCharacters=n.boundCharacters.filter(r=>r.toLowerCase()!==s.toLowerCase());try{const r=J(),i=Array.isArray(r.characters)&&r.characters.length>0?r.characters:o.cachedHostCharacters,l=At()?.avatar||"",d=i.filter(u=>String(u?.name||"").trim().toLowerCase()===s.toLowerCase()).sort((u,m)=>u?.avatar===l?-1:m?.avatar===l?1:0),b=r.powerUserSettings||globalThis.power_user;for(const u of d){if(u?.avatar&&typeof o.hostPersonasModule?.setCharacterDedicatedPersonaEntries=="function"){const m=he(u),w=m.filter(S=>String(S?.avatar||"").trim()!==t);w.length!==m.length&&await o.hostPersonasModule.setCharacterDedicatedPersonaEntries(u.avatar,w,{restoreRemovedToGlobal:!0})}u?.avatar&&Array.isArray(b?.persona_descriptions?.[t]?.connections)&&(b.persona_descriptions[t].connections=b.persona_descriptions[t].connections.filter(m=>!(m.type==="character"&&m.id===u.avatar)))}a||(o.hostPersonasModule?.updatePersonaConnectionsAvatarList?.(),o.hostPersonasModule?.updatePersonaUIStates?.())}catch{}a||(W(),R(),F())}function Dt(){const t=new Set(et().map(e=>e.avatarId));for(const e of[...o.multiSelectedIds])t.has(e)||o.multiSelectedIds.delete(e);return[...o.multiSelectedIds]}function we(){const t=o.multiSelectedIds.size,e=t>0;document.querySelectorAll("#st_pw_inline_left_panel .st-pw-persona-item[data-avatar-id], #stm_pw_wardrobe_modal .st-pw-persona-item[data-avatar-id]").forEach(a=>{const s=a.getAttribute("data-avatar-id")||"",n=o.multiSelectedIds.has(s);a.classList.toggle("is-multi-checked",n);const r=a.querySelector(".st-pw-multi-check");r&&r.checked!==n&&(r.checked=n)}),document.querySelectorAll(".st-pw-multi-count-num").forEach(a=>{a.textContent=String(t)}),document.querySelectorAll(".st-pw-toggle-multi-btn").forEach(a=>{o.multiSelectMode?(a.classList.add("is-active-mode"),a.innerHTML=`<i class="fa-solid fa-check-double"></i> 完成${t>0?` (${t})`:""}`):(a.classList.remove("is-active-mode"),a.innerHTML='<i class="fa-solid fa-square-check"></i> 多选')}),document.querySelectorAll(".st-pw-multi-group-select, .st-pw-multi-char-select, .st-pw-multi-book-select, .st-pw-multi-fav-on, .st-pw-multi-fav-off, .st-pw-multi-export, .st-pw-multi-delete, .st-pw-multi-clear, [data-pw-needs-selection]").forEach(a=>{a.disabled=!e}),document.querySelectorAll("[data-pw-bulk-gate]").forEach(a=>a.setAttribute("aria-disabled",String(!e)))}async function ja(t){const e=Dt();if(e.length===0)return;const a=K();if(t==="__new__"){It({mode:"create_group",preselectedIds:e,onSaved:()=>{o.multiSelectedIds.clear(),F()}});return}if(t==="__ungroup__"){for(const n of e)Ht(it(n),[]);o.multiSelectedIds.clear(),W(),R(),F(),globalThis.toastr?.success?.(`已清空 ${e.length} 个 User 的全部自定义分组`);return}if(String(t||"").startsWith("remove:")){const n=String(t).slice(7).trim();if(!n)return;for(const r of e)pe(it(r),n);o.multiSelectedIds.clear(),W(),R(),F(),globalThis.toastr?.success?.(`已将 ${e.length} 个 User 从分组「${n}」移出`);return}const s=String(t||"").replace(/^add:/,"").trim();if(s){a.groups.includes(s)||a.groups.push(s);for(const n of e)Yt(it(n),s);o.collapsedSections.delete(`group:${s}`),vt(),o.multiSelectedIds.clear(),W(),R(),F(),globalThis.toastr?.success?.(`已将 ${e.length} 个 User 加入分组「${s}」`)}}async function Oa(t){const e=Dt();if(e.length===0||!t)return;if(t==="__clear_all_chars__"){if(!await St("批量解绑角色卡",`确定清空所选 ${e.length} 个 User 身上的全部角色连线/绑定吗？`))return;const s=et(),n=new Map(s.map(r=>[r.avatarId,r]));for(const r of e){const i=[...n.get(r)?.meta?.boundCharacters||[]];for(const d of i)await ee(r,d,{skipRefresh:!0});const l=it(r);l.boundCharacters=[];try{const d=J().powerUserSettings||globalThis.power_user;Array.isArray(d?.persona_descriptions?.[r]?.connections)&&(d.persona_descriptions[r].connections=[])}catch{}}o.hostPersonasModule?.updatePersonaConnectionsAvatarList?.(),o.hostPersonasModule?.updatePersonaUIStates?.(),o.multiSelectedIds.clear(),W(),R(),F(),globalThis.toastr?.success?.(`已清空 ${e.length} 个 User 的全部角色绑定`);return}let a=t;if(t==="__custom_char__"){const s=await ce("批量绑定到角色名","",{subtitle:`将选中的 ${e.length} 个 User 绑定到同一角色组`,placeholder:"输入角色名称…"});if(!s||!s.trim())return;a=s.trim()}await gt();for(const s of e)await Tt(s,a,{skipRefresh:!0});o.hostPersonasModule?.updatePersonaConnectionsAvatarList?.(),o.hostPersonasModule?.updatePersonaUIStates?.(),o.collapsedSections.delete(`char:${a}`),vt(),o.multiSelectedIds.clear(),W(),R(),F(),globalThis.toastr?.success?.(`已将 ${e.length} 个 User 绑定到角色「${a}」`)}async function Os(t){if(!t)return!1;const e=et().find(n=>n.avatarId===t),a=[...e?.meta?.boundCharacters||[]];if(a.length===0||!await St("清空绑定角色卡",`确定清空「${e?.name||t}」绑定的全部 ${a.length} 张角色卡吗？`))return!1;await gt();for(const n of a)await ee(t,n,{skipRefresh:!0});const s=it(t);s.boundCharacters=[];try{const n=J().powerUserSettings||globalThis.power_user;Array.isArray(n?.persona_descriptions?.[t]?.connections)&&(n.persona_descriptions[t].connections=[])}catch{}return o.expandedBoundCharsForAvatar.delete(t),o.hostPersonasModule?.updatePersonaConnectionsAvatarList?.(),o.hostPersonasModule?.updatePersonaUIStates?.(),W(),R(),F(),globalThis.toastr?.success?.(`已清空「${e?.name||t}」的 ${a.length} 个角色绑定`),!0}async function Ra(t){const e=Dt();if(e.length===0||!t)return;const a=t==="__clear_book__"?"":String(t).trim();await gt();for(const s of e)await xe(s,{lorebook:a});W(),R(),F(),globalThis.toastr?.success?.(a?`已为 ${e.length} 个 User 批量绑定主世界书「${a}」`:`已解绑 ${e.length} 个 User 的主世界书`)}function Da(t){const e=Dt();if(e.length!==0){for(const a of e){const s=it(a);s.favorite=!!t}W(),R(),F(),globalThis.toastr?.success?.(t?`已批量收藏 ${e.length} 个 User`:`已取消 ${e.length} 个 User 的收藏`)}}async function Wa(t=null){const e=t?[t]:Dt();if(e.length===0)return;const a=bt(),s=[],n=[];for(const h of e)h==="user-default.png"||h===a||h.startsWith("luker_dedicated__")?s.push(h):n.push(h);if(n.length===0){globalThis.toastr?.warning?.("当前正在使用的人设与系统默认人设受保护，不可在批量操作中直接删除");return}const r=et(),i=new Map(r.map(h=>[h.avatarId,h.name])),l=n.slice(0,6).map(h=>i.get(h)||h).join("、"),d=s.length>0?`
（已自动跳过 ${s.length} 个当前使用中/默认保护人设）`:"";if(!await St(t?"删除人设":`批量删除 ${n.length} 个人设`,`确定永久删除「${l}${n.length>6?"…":""}」共 ${n.length} 个人设及其头像吗？此操作不可撤销！${d}`))return;const b=J(),u=typeof b.getRequestHeaders=="function"?b.getRequestHeaders():{"Content-Type":"application/json"},m=b.powerUserSettings||globalThis.power_user||{},w=K();let S=0;for(const h of n)if(h!==bt())try{(await fetch("/api/avatars/delete",{method:"POST",headers:u,body:JSON.stringify({avatar:h})})).ok&&(S++,m.personas&&delete m.personas[h],m.persona_descriptions&&delete m.persona_descriptions[h],m.default_persona===h&&(m.default_persona=null),delete w.profiles[h],w.avatarUrlCache&&delete w.avatarUrlCache[h],o.multiSelectedIds.delete(h))}catch(C){console.warn(`[${tt}] 批量删除 ${h} 跳过:`,C)}await ft();try{await o.hostPersonasModule?.getUserAvatars?.(!0,bt())}catch{}if(W(),R(),F(),S===0){globalThis.toastr?.warning?.("未删除任何人设，请确认它没有在使用中。");return}globalThis.toastr?.success?.(`已删除 ${S} 个人设${s.length?`（保留 ${s.length} 个受保护项）`:""}`)}async function fe(t,{allowChatAutoLock:e=!1}={}){if(!t)return!1;await gt();const a=et().find(v=>v.avatarId===t),s=()=>{try{const v=it(t);v.lastUsedAt=Date.now(),R()}catch{}},n=J(),r=n?.powerUserSettings||globalThis.power_user,i=n?.chatMetadata||globalThis.chat_metadata,l=!e&&!!(i&&typeof i=="object"),d=l?Object.hasOwn(i,"persona"):!1,b=l?i.persona:void 0,u=l?Object.hasOwn(i,"last_user_persona"):!1,m=l&&i.last_user_persona?structuredClone(i.last_user_persona):void 0,w=l?Object.hasOwn(i,"luker_last_user_persona"):!1,S=l&&i.luker_last_user_persona?structuredClone(i.luker_last_user_persona):void 0,h=r?.persona_auto_lock,C=()=>{l&&(r&&(r.persona_auto_lock=h),i&&(d?i.persona=b:delete i.persona,u?i.last_user_persona=m:delete i.last_user_persona,w?i.luker_last_user_persona=S:delete i.luker_last_user_persona))};l&&r&&(r.persona_auto_lock=!1);try{if(typeof o.hostPersonasModule?.setUserAvatar=="function")return await o.hostPersonasModule.setUserAvatar(t,l?{syncChatPersona:!1}:void 0),C(),s(),globalThis.toastr?.success?.(`已切换：${a?.name||t}`),F(),!0;const v=CSS.escape?CSS.escape(t):t.replaceAll('"','\\"'),_=document.querySelector(`#user_avatar_block .avatar-container[data-avatar-id="${v}"]`);if(_)return _.click(),C(),s(),globalThis.toastr?.success?.(`已切换：${a?.name||t}`),F(),!0;try{if(typeof n.executeSlashCommandsWithOptions=="function")return await n.executeSlashCommandsWithOptions(`/persona-set mode=lookup "${t}"`),C(),s(),globalThis.toastr?.success?.(`已切换：${a?.name||t}`),F(),!0}catch(E){console.warn(`[${tt}] /persona-set 切换失败:`,E)}}finally{C()}return!1}async function xe(t,{description:e,lorebook:a}){try{const s=J(),n=s.powerUserSettings||globalThis.power_user,r=t===bt(),i=!!(n?.personas&&Object.hasOwn(n.personas,t));if(n&&((i||!n.persona_descriptions?.[t])&&(n.persona_descriptions||(n.persona_descriptions={}),i&&!n.persona_descriptions[t]&&(n.persona_descriptions[t]={description:"",position:0,depth:2,role:0,lorebook:"",title:"",connections:[]})),e!==void 0&&(n.persona_descriptions?.[t]&&(n.persona_descriptions[t].description=e),r&&(n.persona_description=e)),a!==void 0&&(n.persona_descriptions?.[t]&&(n.persona_descriptions[t].lorebook=a),r&&(n.persona_description_lorebook=a))),typeof o.hostPersonasModule?.setCharacterDedicatedPersonaEntries=="function"){const l=Array.isArray(s.characters)?s.characters:[];for(const d of l){if(!d?.avatar)continue;const b=he(d),u=b.findIndex(m=>String(m?.avatar||"").trim()===t);if(u!==-1){const m=b.map((w,S)=>S!==u?w:{...w,...e!==void 0?{description:e}:{},...a!==void 0?{lorebook:a}:{}});await o.hostPersonasModule.setCharacterDedicatedPersonaEntries(d.avatar,m)}}}if(r){if(e!==void 0){const l=document.querySelector("#persona_description");l&&l.value!==e&&(l.value=e,l.dispatchEvent(new Event("input",{bubbles:!0})))}if(a!==void 0){const l=document.querySelector("#persona_lore_button");l&&l.classList.toggle("world_set",!!a);const d=document.querySelector("#persona_description_lorebook");d&&(d.value=a||"")}o.hostPersonasModule?.setPersonaDescription?.()}return R(),F(),!0}catch(s){return console.error(`[${tt}] 更新 Persona 数据失败:`,s),!1}}async function Fa(t,e,a=null){const s=String(e||"").trim();if(!t||!s)return null;let n=t.description||"";if(t.isActive){const l=document.querySelector("#persona_description");l&&typeof l.value=="string"&&(n=l.value)}const r=t.lorebook||"",i={};if(r)try{const l=await ge(r);for(const[d,b]of Object.entries(l?.entries||{}))b&&typeof b=="object"&&(i[d]={disable:!!b.disable,constant:!!b.constant})}catch(l){console.warn(`[${tt}] 快照读取主世界书条目状态跳过:`,l)}return{id:a||`preset_${Date.now()}_${Math.random().toString(36).slice(2,6)}`,name:s,updatedAt:Date.now(),description:n,lorebook:r,primaryEntryStates:i,extraWorldbooks:structuredClone(t.meta.extraWorldbooks||[]),traits:structuredClone(t.meta.traits||[])}}async function Te(t,e){if(!t)return!1;const a=it(t.avatarId),s=a.presets.find(l=>l.id===e);if(!s)return!1;a.extraWorldbooks=structuredClone(s.extraWorldbooks||[]),a.traits=structuredClone(s.traits||[]),a.activePresetId=s.id;const n=s.lorebook!==void 0?s.lorebook:t.lorebook,r=s.description!==void 0?s.description:t.description;xe(t.avatarId,{description:r,lorebook:n});const i=s.primaryEntryStates;if(n&&i&&typeof i=="object"&&Object.keys(i).length>0)try{const l=await ge(n);let d=!1;for(const[b,u]of Object.entries(i))l?.entries?.[b]&&u&&(!!l.entries[b].disable!=!!u.disable&&(l.entries[b].disable=!!u.disable,d=!0),!!l.entries[b].constant!=!!u.constant&&(l.entries[b].constant=!!u.constant,d=!0));d&&await Pt(n,l)}catch(l){console.warn(`[${tt}] 还原快照主世界书条目开关失败:`,l)}return R(),F(),globalThis.toastr?.success?.(`已切换至状态快照「${s.name}」`),!0}async function na(t,{customName:e="",fromPreset:a=null}={}){if(!t)return null;await gt();const s=a?`${t.name} (${a.name})`:`${t.name} (变体)`,n=e||await ce("输入克隆出的新 User 变体名称",s,{subtitle:"将连同头像、头像轮换、世界书、随身设定与状态快照完整克隆"});if(!n||!n.trim())return null;const r=n.trim(),i=r.replace(/[^a-zA-Z0-9]/g,"").slice(0,20)||"variant",l=`${Date.now()}-${i}.png`,d=J(),b=d.powerUserSettings;try{let g=null;for(const k of[t.avatarUrl,`/User Avatars/${encodeURIComponent(t.avatarId)}`,"/img/ai4.png"])if(k)try{const $=await fetch(k);if($.ok){g=await $.blob();break}}catch{}if(g){const k=new File([g],"avatar.png",{type:g.type||"image/png"}),$=new FormData;$.append("avatar",k),$.append("overwrite_name",l);const L=typeof d.getRequestHeaders=="function"?{...d.getRequestHeaders({omitContentType:!0})}:{};delete L["Content-Type"],delete L["content-type"],await fetch("/api/avatars/upload",{method:"POST",headers:L,cache:"no-cache",body:$})}}catch(g){console.warn(`[${tt}] 克隆头像上传警告（将继续写入人设记录）:`,g)}const u=a&&a.description!==void 0?a.description:t.description||"",m=a&&a.lorebook!==void 0?a.lorebook:t.lorebook||"",w=b?.persona_descriptions?.[t.avatarId]||{},S=w.position??0,h=w.depth??2,C=w.role??0;if(typeof o.hostPersonasModule?.initPersona=="function")try{await o.hostPersonasModule.initPersona(l,r,u,"",{position:S,depth:h,role:C,lorebook:m})}catch{}b&&(b.personas||(b.personas={}),b.persona_descriptions||(b.persona_descriptions={}),b.personas[l]=r,b.persona_descriptions[l]={description:u,position:S,depth:h,role:C,lorebook:m,title:"",connections:structuredClone(w.connections||[])});const v=K(),_=t.meta,E=nt(_);v.profiles[l]={favorite:!!_.favorite,group:E[0]||"",groups:[...E],tags:[..._.tags||[]],boundCharacters:[..._.boundCharacters||[]],note:_.note||"",extraWorldbooks:structuredClone(a?a.extraWorldbooks||[]:_.extraWorldbooks||[]),traits:structuredClone(a?a.traits||[]:_.traits||[]),presets:structuredClone(_.presets||[]),activePresetId:a?a.id:_.activePresetId||""};for(const g of _.boundCharacters||[])await Tt(l,g);ms(t.avatarId,l),R(),o.diskAvatarSet instanceof Set&&o.diskAvatarSet.add(l),await ft();try{await o.hostPersonasModule?.getUserAvatars?.(!0,l)}catch{}return o.selectedAvatarId=l,F(),globalThis.toastr?.success?.(`已完整克隆变体「${r}」`),l}function Rs(t,e){const a=typeof e=="string"?e:JSON.stringify(e,null,2),s=new Blob([a],{type:"application/json"}),n=URL.createObjectURL(s),r=document.createElement("a");r.href=n,r.download=t,r.style.display="none",document.body.appendChild(r),r.click(),r.remove(),setTimeout(()=>URL.revokeObjectURL(n),3e5)}function Ds(t){return new Promise((e,a)=>{if(typeof FileReader=="function"){const s=new FileReader;s.onload=()=>e(String(s.result||"")),s.onerror=()=>a(s.error||new Error("FileReader 读取失败")),s.readAsDataURL(t);return}t.arrayBuffer().then(s=>{const n=new Uint8Array(s);let r="";for(let l=0;l<n.length;l++)r+=String.fromCharCode(n[l]);const i=typeof btoa=="function"?btoa(r):globalThis.Buffer?.from(s).toString("base64")||"";e(`data:${t.type||"image/png"};base64,${i}`)}).catch(a)})}function Ws(t){const e=String(t||"").trim().match(/^data:([^;,]+)?(;base64)?,(.*)$/s);if(!e)return null;const a=e[1]||"image/png",s=!!e[2],n=e[3]||"";try{if(s){const r=typeof atob=="function"?atob(n):globalThis.Buffer?.from(n,"base64").toString("binary")||"",i=new Uint8Array(r.length);for(let l=0;l<r.length;l++)i[l]=r.charCodeAt(l);return new Blob([i],{type:a})}return new Blob([decodeURIComponent(n)],{type:a})}catch{return null}}async function Fs(t){const e=/^https?:\/\//i.test(String(t.avatarUrl||""))?String(t.avatarUrl):"";if(String(t.avatarUrl||"").startsWith("data:image/")&&!ht(t.avatarUrl))return{avatarDataUri:t.avatarUrl,externalAvatarUrl:e};const a=[`/User Avatars/${encodeURIComponent(t.avatarId)}`,t.avatarUrl].filter(Boolean);for(const s of a)try{const n=await fetch(s);if(!n.ok)continue;const r=await n.blob();if(!r||r.size<=68)continue;const i=await Ds(r);if(i&&!ht(i))return{avatarDataUri:i,externalAvatarUrl:e}}catch{}return{avatarDataUri:"",externalAvatarUrl:e}}function Hs(t,e){if(document.querySelector("dialog.st-pw-share-options[open]"))return Promise.resolve(null);Ae();const a=document.createElement("dialog");return a.className="st-pw-share-options",a.setAttribute("aria-labelledby","st-pw-share-options-title"),a.innerHTML=`
    <form method="dialog">
      <h3 id="st-pw-share-options-title">导出人设分享包</h3>
      <p>人设和头像会照常导出。还想一起带走什么？</p>
      ${t?`<label><input type="checkbox" name="worldbooks"><span>关联世界书 <small>${t} 本</small></span></label>`:""}
      ${e?`<label><input type="checkbox" name="rotation"><span>头像轮换池 <small>${e} 张图片及轮换设置 · 文件会变大</small></span></label>`:""}
      <footer>
        <button type="button" class="menu_button st-pw-mini-btn" autofocus>取消</button>
        <button type="submit" class="menu_button st-pw-mini-btn st-pw-primary-btn" value="export">导出</button>
      </footer>
    </form>`,document.body.append(a),new Promise(s=>{a.querySelector('button[type="button"]').addEventListener("click",()=>a.close()),a.addEventListener("close",()=>{const n=a.returnValue==="export"?{worldbooks:a.querySelector('input[name="worldbooks"]')?.checked===!0,rotation:a.querySelector('input[name="rotation"]')?.checked===!0}:null;a.remove(),s(n)},{once:!0});try{a.showModal()}catch{a.remove(),globalThis.toastr?.error?.("当前浏览器无法打开导出选项"),s(null)}})}async function ia(t){const e=(Array.isArray(t)?t:[t]).map(v=>String(v||"").trim()).filter(Boolean);if(e.length===0)return globalThis.toastr?.warning?.("请先选择要导出的 User 人设"),!1;const a=et(),s=new Map(a.map(v=>[v.avatarId,v])),n=e.map(v=>s.get(v)).filter(Boolean);if(n.length===0)return globalThis.toastr?.warning?.("未找到要导出的 User 人设"),!1;const r=new Set;for(const v of n){v.lorebook&&r.add(v.lorebook);for(const _ of v.meta?.extraWorldbooks||[])_?.name&&r.add(_.name);for(const _ of v.meta?.presets||[])_?.lorebook&&r.add(_.lorebook)}const i=new Map(n.map(v=>[v.avatarId,ha({kind:"persona",id:v.avatarId})])),l=new Set([...i.values()].flatMap(v=>v.images.map(_=>_.path))).size,d=l?await Hs(r.size,l):{rotation:!1,worldbooks:r.size>0&&await St("附带打包关联世界书？",`所选人设关联了 ${r.size} 本世界书。点「确定」一并打包；点「取消」只导出人设和头像。`)};if(!d)return!1;const b=d.rotation?ys():null,u=J().powerUserSettings||globalThis.power_user||{},m=[];for(const v of n){let _=v.description||"";if(v.isActive){const L=document.querySelector("#persona_description");L&&typeof L.value=="string"&&(_=L.value)}const E=u.persona_descriptions?.[v.avatarId]||{},{avatarDataUri:g,externalAvatarUrl:k}=await Fs(v);let $;if(b)try{$=await b.add(i.get(v.avatarId))}catch(L){return globalThis.toastr?.error?.(`没有导出分享包：${L.message}。也可以取消勾选头像轮换池再导出。`),!1}m.push({name:v.name,...$?{avatarRotation:$}:{},originalAvatarId:v.avatarId,avatarDataUri:g,externalAvatarUrl:k,description:_,lorebook:v.lorebook||"",position:E.position??0,depth:E.depth??2,role:E.role??0,title:E.title??v.title??"",profile:{favorite:!!v.meta?.favorite,group:nt(v.meta)[0]||"",groups:[...nt(v.meta)],tags:[...v.meta?.tags||[]],note:v.meta?.note||"",extraWorldbooks:structuredClone(v.meta?.extraWorldbooks||[]),traits:structuredClone(v.meta?.traits||[]),presets:structuredClone(v.meta?.presets||[]),activePresetId:v.meta?.activePresetId||""}})}const w={};if(d.worldbooks)for(const v of r)try{const _=await ge(v);_&&typeof _=="object"&&(w[v]=_)}catch(_){console.warn(`[${tt}] 导出分享包读取世界书「${v}」跳过:`,_)}const S={format:"st-persona-wardrobe-share-pack",version:1,exportedAt:new Date().toISOString(),personas:m,bundledWorldbooks:w,...b?.assets.length?{rotationImages:b.assets}:{}},h=new Date().toISOString().slice(0,10);let C=`persona-share-pack-${m.length}items-${h}.json`;return m.length===1&&(C=`persona-share-${String(m[0].name||"user").replace(/[\\/:*?"<>|]/g,"_").trim().slice(0,32)||"user"}.json`),Rs(C,S),globalThis.toastr?.success?.(`已导出 ${m.length} 个人设分享包${Object.keys(w).length?`（含 ${Object.keys(w).length} 本世界书）`:""}${b?.assets.length?`（含 ${b.assets.length} 张轮换图片）`:""}`),!0}async function Ha(t){if(!t||typeof t!="object")throw new Error("无效的 JSON 文件内容");if(!Array.isArray(t.personas)&&t.profiles&&typeof t.profiles=="object"){const u=K();return Array.isArray(t.groups)&&(u.groups=[...new Set([...u.groups,...t.groups])]),Object.assign(u.profiles,t.profiles),W(),R(),F(),globalThis.toastr?.success?.("检测到整库配置备份，已合并恢复分组与配置"),[]}if(!Array.isArray(t.personas)||t.personas.length===0)throw new Error("分享包中未找到有效的人设数据 (personas)");await gt();const e=J(),a=e.powerUserSettings||globalThis.power_user,s=K();let n=0;if(t.bundledWorldbooks&&typeof t.bundledWorldbooks=="object"){const u=new Set(Xe());for(const[m,w]of Object.entries(t.bundledWorldbooks)){const S=String(m||"").trim();if(!(!S||!w||typeof w!="object")&&!u.has(S))try{await Pt(S,w),u.add(S),n++}catch(h){console.warn(`[${tt}] 导入附带世界书「${S}」跳过:`,h)}}}const r=_s(t.rotationImages,ws);let i=0;const l=[],d=Date.now();for(let u=0;u<t.personas.length;u++){const m=t.personas[u];if(!m||typeof m!="object")continue;const w=String(m.name||`导入人设_${u+1}`).trim()||`导入人设_${u+1}`,S=w.replace(/[^a-zA-Z0-9]/g,"").slice(0,18)||"persona",h=`${d+u}-${S}.png`;let C=m.avatarDataUri?Ws(m.avatarDataUri):null,v=!!(C&&C.size>68);if(!C)try{const x=await fetch("/img/ai4.png");x.ok&&(C=await x.blob())}catch{}if(C)try{const x=new File([C],"avatar.png",{type:C.type||"image/png"}),q=new FormData;q.append("avatar",x),q.append("overwrite_name",h);const O=typeof e.getRequestHeaders=="function"?{...e.getRequestHeaders({omitContentType:!0})}:{};delete O["Content-Type"],delete O["content-type"],await fetch("/api/avatars/upload",{method:"POST",headers:O,cache:"no-cache",body:q})}catch(x){console.warn(`[${tt}] 导入人设头像上传告警 (${w}):`,x)}const _=String(m.description??""),E=String(m.lorebook??""),g=Number.isFinite(Number(m.position))?Number(m.position):0,k=Number.isFinite(Number(m.depth))?Number(m.depth):2,$=Number.isFinite(Number(m.role))?Number(m.role):0,L=String(m.title??"");if(typeof o.hostPersonasModule?.initPersona=="function")try{await o.hostPersonasModule.initPersona(h,w,_,L,{position:g,depth:k,role:$,lorebook:E})}catch{}a&&(a.personas||(a.personas={}),a.persona_descriptions||(a.persona_descriptions={}),a.personas[h]=w,a.persona_descriptions[h]={description:_,position:g,depth:k,role:$,lorebook:E,title:L,connections:[]});const c=m.profile&&typeof m.profile=="object"?m.profile:{},p=nt(c);for(const x of p)s.groups.includes(x)||s.groups.push(x),o.collapsedSections.delete(`group:${x}`);!v&&/^https?:\/\//i.test(String(m.externalAvatarUrl||""))&&(s.avatarUrlCache[h]=String(m.externalAvatarUrl)),s.profiles[h]={favorite:!!c.favorite,group:p[0]||"",groups:[...p],tags:Array.isArray(c.tags)?c.tags.map(x=>String(x).trim()).filter(Boolean):[],boundCharacters:[],note:String(c.note||""),extraWorldbooks:Array.isArray(c.extraWorldbooks)?structuredClone(c.extraWorldbooks):[],traits:Array.isArray(c.traits)?structuredClone(c.traits):[],presets:Array.isArray(c.presets)?structuredClone(c.presets):[],activePresetId:String(c.activePresetId||""),lastUsedAt:Date.now(),usageStats:{chats:{},extraLiveMs:0}};const{rotation:f,skipped:A}=await r(m.avatarRotation);f&&bs({kind:"persona",id:h},f),i+=A,o.diskAvatarSet instanceof Set&&o.diskAvatarSet.add(h),l.push(h)}vt(),R(),await ft();const b=l[l.length-1]||"";if(b){try{await o.hostPersonasModule?.getUserAvatars?.(!0,bt()||b)}catch{}o.selectedAvatarId=b}return W(),F(),globalThis.toastr?.success?.(`成功导入 ${l.length} 个人设${n?`（自动补齐 ${n} 本世界书）`:""}`),i&&globalThis.toastr?.warning?.(`有 ${i} 张轮换图片无法恢复；人设和其他可用图片已导入。`),l}function Bs(){let t=document.querySelector("#st_pw_share_pack_file_input");t||(t=document.createElement("input"),t.type="file",t.id="st_pw_share_pack_file_input",t.accept=".json,application/json",t.style.display="none",t.addEventListener("click",e=>e.stopPropagation()),t.addEventListener("change",async e=>{const a=e.target.files?.[0];if(a)try{const s=await a.text(),n=JSON.parse(s);await Ha(n)}catch(s){globalThis.toastr?.error?.(`导入分享包失败：${s.message}`)}finally{t.value=""}}),document.body.appendChild(t)),t.click()}async function Pe(t,{fromWardrobeModal:e=!1,uid:a=null}={}){const s=String(t||"").trim();if(!s)return globalThis.toastr?.warning?.("当前未绑定世界书"),!1;await gt();const n=a!=null&&String(a).trim()!=="";let r=!1,i=!1;if(n&&typeof globalThis.__TAURITAVERN__?.api?.worldInfo?.openEntry=="function")try{const l=Number.isFinite(Number(a))?Number(a):String(a).trim();(await globalThis.__TAURITAVERN__.api.worldInfo.openEntry({world:s,uid:l}))?.opened&&(r=!0,i=!0)}catch(l){console.warn(`[${tt}] TauriTavern worldInfo.openEntry 降级:`,l)}if(!r&&typeof o.hostWorldInfoModule?.openWorldInfoEditor=="function")try{await o.hostWorldInfoModule.openWorldInfoEditor(s),r=!0}catch{}if(!r){const l=document.querySelector("#WorldInfo")||document.querySelector("#world_info");l&&!Ba(l)&&(document.querySelector("#WIDrawerIcon")||document.querySelector("#WI_button .drawer-toggle")||document.querySelector("#WI_button"))?.click();try{const b=J();typeof b.reloadWorldInfoEditor=="function"&&b.reloadWorldInfoEditor(s,!0)}catch{}const d=document.querySelector("#world_editor_select");if(d){let b=null;for(const u of d.options){const m=(u.textContent||"").trim(),w=(u.value||"").trim();if(m===s||w===s){b=u.value;break}}b!==null&&(d.value=b,globalThis.jQuery?globalThis.jQuery(d).trigger("change"):d.dispatchEvent(new Event("change",{bubbles:!0})),r=!0)}}if(!r)return globalThis.toastr?.warning?.(`未找到世界书「${s}」`),!1;if(n&&!i){const l=String(a).trim();setTimeout(()=>{try{const d=CSS.escape?CSS.escape(l):l.replaceAll('"','\\"'),b=document.querySelector(`#world_popup_entries_list .world_entry[uid="${d}"], #world_popup_entries_list [uid="${d}"]`);b instanceof HTMLElement&&(b.scrollIntoView({behavior:"smooth",block:"center"}),b.style.outline="2px solid rgba(255, 215, 110, 0.75)",setTimeout(()=>{b.style.outline=""},1800))}catch{}},220)}if(e){const l=document.querySelector("#stm_pw_wardrobe_modal");l&&!l.classList.contains("st-pw-hidden")?(l.classList.add("st-pw-hidden"),la(s,{returnTo:"modal"})):la(s,{returnTo:"native"})}else la(s,{returnTo:"native"});return!0}function Ba(t){if(!t)return!1;const e=window.getComputedStyle(t);return e.display!=="none"&&e.visibility!=="hidden"&&t.offsetHeight>0}function Gt(t){!t||t.dataset.backdropBound==="1"||(t.dataset.backdropBound="1",t.addEventListener("click",e=>{e.target===t&&!t.classList.contains("stm-embedded-wardrobe")&&t.classList.add("st-pw-hidden")}),t.addEventListener("mousedown",e=>{e.stopPropagation()}),t.addEventListener("touchstart",e=>{e.stopPropagation()},{passive:!0}))}function za(){const t=["#st_pw_group_member_modal","#st_pw_chat_picker_modal","#st_pw_preview_modal","#st_pw_wb_inspector_modal","#stm_pw_wardrobe_modal"];for(const e of t){const a=document.querySelector(e);if(!(a&&e==="#stm_pw_wardrobe_modal"&&a.classList.contains("stm-embedded-wardrobe"))&&a&&!a.classList.contains("st-pw-hidden"))return a.classList.add("st-pw-hidden"),!0}return!1}function ae({fromWandClick:t=!1}={}){if(se(),!t){const s=document.querySelector("#extensionsMenu"),n=document.querySelector("#extensionsMenuButton");s&&window.getComputedStyle(s).display!=="none"&&(n?n.click():s.style.display="none")}(!o.diskAvatarFetched||!o.diskAvatarSet||o.diskAvatarSet.size===0)&&ft().then(()=>{W(),F()});const e=document.querySelector("#PersonaManagement"),a=document.querySelector("#persona-management-button > .drawer-toggle")||document.querySelector("#persona-management-button .drawer-icon");return e&&a?(e.classList.contains("openDrawer")||a.click(),Wt(),!0):(qe(),!1)}function la(t,{returnTo:e="native"}={}){se();const a=document.createElement("div");a.id="st_pw_return_pill",a.className="menu_button st-pw-return-pill",a.innerHTML=`
    <span class="st-pw-return-pill-main" title="返回 User 人设栏目">
      <i class="fa-solid fa-arrow-left"></i>
      <span>返回人设管理 (${P(t)})</span>
    </span>
    <span class="st-pw-return-pill-close" title="关闭此悬浮按钮">
      <i class="fa-solid fa-xmark"></i>
    </span>
  `,a.querySelector(".st-pw-return-pill-main")?.addEventListener("click",s=>{s.stopPropagation(),se(),e==="modal"?qe():ae()}),a.querySelector(".st-pw-return-pill-close")?.addEventListener("click",s=>{s.stopPropagation(),se()}),document.body.appendChild(a),o.minimizedReturnPill=a}function se(){o.minimizedReturnPill&&(o.minimizedReturnPill.remove(),o.minimizedReturnPill=null),document.querySelector("#st_pw_return_pill")?.remove()}async function ge(t){const e=String(t||"").trim();if(!e)throw new Error("世界书名称为空");const a=J();if(typeof a.loadWorldInfo=="function"){const i=await a.loadWorldInfo(e);if(i&&typeof i=="object")return(!i.entries||typeof i.entries!="object")&&(i.entries={}),o.worldbookCache.set(e,{fetchedAt:Date.now(),data:i}),i}const s=typeof a.getRequestHeaders=="function"?a.getRequestHeaders():{"Content-Type":"application/json"},n=await fetch("/api/worldinfo/get",{method:"POST",headers:s,body:JSON.stringify({name:e})});if(!n.ok)throw new Error(`读取世界书「${e}」失败 (HTTP ${n.status})`);const r=await n.json();if(!r||typeof r!="object")throw new Error(`世界书「${e}」返回格式无效`);return(!r.entries||typeof r.entries!="object")&&(r.entries={}),o.worldbookCache.set(e,{fetchedAt:Date.now(),data:r}),r}async function Pt(t,e){const a=String(t||"").trim();if(!a||!e)throw new Error("世界书名称或数据为空");const s=J();if(typeof s.saveWorldInfo=="function")return await s.saveWorldInfo(a,e,!0),o.worldbookCache.set(a,{fetchedAt:Date.now(),data:e}),s.reloadWorldInfoEditor?.(a,!1),!0;const n=typeof s.getRequestHeaders=="function"?s.getRequestHeaders():{"Content-Type":"application/json"},r=await fetch("/api/worldinfo/edit",{method:"POST",headers:n,body:JSON.stringify({name:a,data:e})});if(!r.ok)throw new Error(`保存世界书「${a}」失败 (HTTP ${r.status})`);o.worldbookCache.set(a,{fetchedAt:Date.now(),data:e});const i=document.querySelector("#world_editor_select");if(i){const l=i.options?.[i.selectedIndex];l&&(l.textContent.trim()===a||l.value===a)&&globalThis.jQuery?.(i).trigger("change")}return!0}async function zs(t){const e=String(t||"").trim();if(!e){globalThis.toastr?.warning?.("请先选择一本世界书");return}let a=document.querySelector("#st_pw_wb_inspector_modal");a||(a=document.createElement("div"),a.id="st_pw_wb_inspector_modal",a.className="st-pw-modal-backdrop",document.body.appendChild(a)),Me(a),Gt(a),a.classList.remove("st-pw-hidden"),a.innerHTML=`
    <div class="st-pw-wb-dialog" role="dialog" aria-modal="true">
      <div class="st-pw-modal-header">
        <div class="st-pw-header-left">
          <span class="st-pw-modal-title">${P(e)}</span>
          <span class="st-pw-header-meta">读取中…</span>
        </div>
        <div class="st-pw-modal-header-actions">
          <button type="button" class="menu_button st-pw-mini-btn st-pw-close-wb-modal" title="关闭"><i class="fa-solid fa-xmark"></i> 关闭</button>
        </div>
      </div>
      <div class="st-pw-wb-body st-pw-loading-state">
        正在加载「${P(e)}」…
      </div>
    </div>
  `,a.querySelector(".st-pw-close-wb-modal")?.addEventListener("click",()=>{a.classList.add("st-pw-hidden")});try{const s=await ge(e);Gs(a,e,s)}catch(s){const n=a.querySelector(".st-pw-wb-body");n&&(n.innerHTML=`
        <div class="st-pw-error-box">
          <p>读取失败：${P(s.message)}</p>
          <button type="button" class="menu_button st-pw-fallback-jump-btn">
            在酒馆世界书编辑器中打开
          </button>
        </div>
      `,n.querySelector(".st-pw-fallback-jump-btn")?.addEventListener("click",()=>{a.classList.add("st-pw-hidden"),Pe(e,{fromWardrobeModal:!0})}))}}function Gs(t,e,a){let s="",n="all",r=null;function i(){const u=a.entries||{};return Object.entries(u).map(([m,w])=>({_key:m,uid:w.uid??Number(m),comment:String(w.comment??""),keyList:Array.isArray(w.key)?w.key:[],content:String(w.content??""),constant:!!w.constant,disable:!!w.disable,order:Number(w.order??100),depth:Number(w.depth??4),raw:w})).sort((m,w)=>w.order-m.order||Number(m.uid)-Number(w.uid))}let l=[];function d(u=!1){const m=i(),w=m.filter($=>!$.disable).length,S=m.filter($=>!$.disable&&$.constant).length,h=w-S,C=m.length-w,v=s.trim().toLowerCase();l=m.filter($=>n==="enabled"&&$.disable||n==="constant"&&($.disable||!$.constant)||n==="keyword"&&($.disable||$.constant)||n==="disabled"&&!$.disable?!1:v?$.comment.toLowerCase().includes(v)||$.keyList.join(", ").toLowerCase().includes(v)||$.content.toLowerCase().includes(v):!0);const _=`${l.length===0?'<div class="st-pw-empty-state">无匹配条目</div>':l.map($=>{const L=r===String($._key),c=$.constant?"is-constant":"is-keyword",p=$.constant?"常驻":"关键词",f=$.constant?"":$.keyList.length?$.keyList.join(", "):"未设关键词";return`
                      <div class="st-pw-wb-row ${$.disable?"is-disabled":""} ${L?"is-expanded":""}" data-entry-key="${y($._key)}">
                        <div class="st-pw-wb-row-bar">
                          <input type="checkbox" class="st-pw-wb-toggle-enable" data-entry-key="${y($._key)}" ${$.disable?"":"checked"} title="启用/停用" />
                          <button type="button" class="st-pw-mode-tag ${c} st-pw-wb-toggle-constant" data-entry-key="${y($._key)}" title="点击切换常驻 / 关键词触发">
                            <span class="st-pw-dot"></span>${p}
                          </button>
                          <div class="st-pw-wb-row-title st-pw-wb-expand-trigger" data-entry-key="${y($._key)}">
                            <span class="st-pw-entry-name">${P($.comment||`(未命名 #${$.uid})`)}</span>
                            ${f?`<span class="st-pw-entry-keys">${P(f)}</span>`:""}
                          </div>
                          <span class="st-pw-entry-order" title="插入顺序 (Order)">#${$.order}</span>
                          <button type="button" class="st-pw-icon-btn st-pw-wb-jump-entry-btn" data-entry-uid="${y($.uid??$._key)}" title="在酒馆世界书编辑器中定位此条目">
                            <i class="fa-solid fa-arrow-up-right-from-square"></i>
                          </button>
                          <button type="button" class="st-pw-icon-btn st-pw-wb-expand-trigger" data-entry-key="${y($._key)}" title="展开/收起编辑">
                            <i class="fa-solid fa-chevron-${L?"up":"down"}"></i>
                          </button>
                        </div>
                        ${L?`
                              <div class="st-pw-wb-row-detail">
                                <div class="st-pw-wb-detail-grid">
                                  <div>
                                    <label>标题</label>
                                    <input type="text" class="text_pole st-pw-edit-comment" value="${y($.comment)}" />
                                  </div>
                                  <div>
                                    <label>触发关键词（逗号分隔）</label>
                                    <input type="text" class="text_pole st-pw-edit-keys" value="${y($.keyList.join(", "))}" placeholder="${$.constant?"当前为常驻模式，无需关键词":"输入触发词…"}" />
                                  </div>
                                  <div>
                                    <label>权重顺序 (Order)</label>
                                    <input type="number" class="text_pole st-pw-edit-order" value="${y($.order)}" />
                                  </div>
                                </div>
                                <div class="st-pw-form-row">
                                  <label>内容 (${$.content.length} 字)</label>
                                  <textarea class="text_pole st-pw-edit-content" rows="6">${P($.content)}</textarea>
                                </div>
                                <div class="st-pw-editor-footer">
                                  <button type="button" class="menu_button st-pw-delete-entry-btn" data-entry-key="${y($._key)}">
                                    删除条目
                                  </button>
                                  <button type="button" class="menu_button st-pw-primary-btn st-pw-save-entry-btn" data-entry-key="${y($._key)}">
                                    保存修改
                                  </button>
                                </div>
                              </div>
                            `:""}
                      </div>
                    `}).join("")}`;if(u){const $=t.querySelector(".st-pw-wb-list");$.innerHTML=_,$.scrollTop=0,b();return}t.innerHTML=`
      <div class="st-pw-wb-dialog" role="dialog" aria-modal="true">
        <div class="st-pw-modal-header">
          <div class="st-pw-header-left">
            <span class="st-pw-modal-title">${P(e)}</span>
            <span class="st-pw-header-meta">${w} / ${m.length} 启用</span>
          </div>
          <div class="st-pw-modal-header-actions">
            <button type="button" class="menu_button st-pw-mini-btn st-pw-wb-jump-host-btn" title="在酒馆原生世界书面板中打开">
              <i class="fa-solid fa-arrow-up-right-from-square"></i> 原生编辑器
            </button>
            <button type="button" class="menu_button st-pw-mini-btn st-pw-wb-add-entry-btn">
              <i class="fa-solid fa-plus"></i> 新建条目
            </button>
            <button type="button" class="menu_button st-pw-mini-btn st-pw-close-wb-modal" title="关闭">
              <i class="fa-solid fa-xmark"></i> 关闭
            </button>
          </div>
        </div>

        <div class="st-pw-wb-toolbar">
          <input type="search" class="text_pole st-pw-wb-search-input st-pw-themed-search" placeholder="搜索标题、关键词或内容…" value="${y(s)}" />
          <div class="st-pw-wb-filter-tabs">
            <button type="button" class="st-pw-filter-pill ${n==="all"?"active":""}" data-filter="all">全部 (${m.length})</button>
            <button type="button" class="st-pw-filter-pill ${n==="constant"?"active":""}" data-filter="constant">常驻 (${S})</button>
            <button type="button" class="st-pw-filter-pill ${n==="keyword"?"active":""}" data-filter="keyword">关键词 (${h})</button>
            <button type="button" class="st-pw-filter-pill ${n==="disabled"?"active":""}" data-filter="disabled">停用 (${C})</button>
          </div>
          <div class="st-pw-wb-bulk-btns">
            <button type="button" class="menu_button st-pw-mini-btn st-pw-wb-enable-all">全开</button>
            <button type="button" class="menu_button st-pw-mini-btn st-pw-wb-disable-all">全关</button>
          </div>
        </div>

        <div class="st-pw-wb-list">
          ${_}
        </div>
      </div>
    `,t.querySelector(".st-pw-close-wb-modal")?.addEventListener("click",()=>{t.classList.add("st-pw-hidden")}),t.querySelector(".st-pw-wb-jump-host-btn")?.addEventListener("click",()=>{t.classList.add("st-pw-hidden"),Pe(e,{fromWardrobeModal:!0})});const E=t.querySelector(".st-pw-wb-search-input");let g=!1;const k=$=>{s!==$.value&&(s=$.value,d(!0))};E?.addEventListener("compositionstart",()=>{g=!0}),E?.addEventListener("compositionend",$=>{g=!1,k($.target)}),E?.addEventListener("input",$=>{g||$.isComposing||k($.target)}),t.querySelectorAll(".st-pw-filter-pill").forEach($=>{$.addEventListener("click",()=>{n=$.getAttribute("data-filter")||"all",d()})}),t.querySelector(".st-pw-wb-add-entry-btn")?.addEventListener("click",async()=>{const $=Object.keys(a.entries||{}).map(Number).filter(Number.isFinite),L=$.length?Math.max(...$)+1:0,c=String(L);a.entries[c]={uid:L,key:[],keysecondary:[],comment:`新条目 #${L+1}`,content:"",constant:!0,vectorized:!1,selective:!0,selectiveLogic:0,addMemo:!0,order:100,position:0,disable:!1,excludeRecursion:!1,preventRecursion:!1,delayUntilRecursion:!1,probability:100,useProbability:!0,depth:4,group:"",groupOverride:!1,groupWeight:100,scanDepth:null,caseSensitive:null,matchWholeWords:null,useGroupScoring:null,automationId:"",role:null,sticky:0,cooldown:0,delay:0},r=c,n="all",await Pt(e,a),d()}),t.querySelector(".st-pw-wb-enable-all")?.addEventListener("click",async()=>{for(const $ of l)a.entries?.[$._key]&&(a.entries[$._key].disable=!1);await Pt(e,a),d()}),t.querySelector(".st-pw-wb-disable-all")?.addEventListener("click",async()=>{for(const $ of l)a.entries?.[$._key]&&(a.entries[$._key].disable=!0);await Pt(e,a),d()}),b()}function b(){t.querySelectorAll(".st-pw-wb-toggle-enable").forEach(u=>{u.addEventListener("change",async m=>{const w=m.target.getAttribute("data-entry-key");w&&a.entries?.[w]&&(a.entries[w].disable=!m.target.checked,await Pt(e,a),d())})}),t.querySelectorAll(".st-pw-wb-toggle-constant").forEach(u=>{u.addEventListener("click",async m=>{m.stopPropagation();const w=u.getAttribute("data-entry-key");w&&a.entries?.[w]&&(a.entries[w].constant=!a.entries[w].constant,await Pt(e,a),d())})}),t.querySelectorAll(".st-pw-wb-jump-entry-btn").forEach(u=>{u.addEventListener("click",async m=>{m.stopPropagation();const w=u.getAttribute("data-entry-uid");t.classList.add("st-pw-hidden"),await Pe(e,{fromWardrobeModal:!0,uid:w})})}),t.querySelectorAll(".st-pw-wb-expand-trigger").forEach(u=>{u.addEventListener("click",()=>{const m=u.getAttribute("data-entry-key");r=r===m?null:m,d()})}),t.querySelectorAll(".st-pw-save-entry-btn").forEach(u=>{u.addEventListener("click",async()=>{const m=u.getAttribute("data-entry-key"),w=u.closest(".st-pw-wb-row");if(!m||!w||!a.entries?.[m])return;const S=w.querySelector(".st-pw-edit-comment")?.value??"",h=w.querySelector(".st-pw-edit-keys")?.value??"",C=Number(w.querySelector(".st-pw-edit-order")?.value??100),v=w.querySelector(".st-pw-edit-content")?.value??"";a.entries[m].comment=S.trim(),a.entries[m].key=h.split(/[,，]/).map(_=>_.trim()).filter(Boolean),Number.isFinite(C)&&(a.entries[m].order=C),a.entries[m].content=v,await Pt(e,a),globalThis.toastr?.success?.("已保存"),r=null,d()})}),t.querySelectorAll(".st-pw-delete-entry-btn").forEach(u=>{u.addEventListener("click",async()=>{const m=u.getAttribute("data-entry-key");if(!m||!a.entries?.[m])return;const w=a.entries[m].comment||`#${m}`;await St("删除世界书条目",`确定删除条目「${w}」吗？`)&&(delete a.entries[m],r=null,await Pt(e,a),d())})})}d()}async function Ga(t=[]){const e=K();if(!e.enabled)return{blocks:[],summary:[]};const a=bt();if(!a)return{blocks:[],summary:[]};const s=it(a),n=Math.max(1,Number(e.scanDepth)||5),r=t.filter(d=>d&&typeof d=="object"&&!d.is_system).slice(-n).map(d=>String(d?.mes??"")).join(`
`).toLowerCase(),i=[],l=[];for(const d of s.traits)if(!(!d||!d.enabled||!String(d.content||"").trim()))if(d.triggerMode==="keyword"){const b=String(d.keywords||"").split(/[,，]/).map(u=>u.trim().toLowerCase()).filter(Boolean).find(u=>r.includes(u));if(!b)continue;i.push(`[${d.title||"设定"}]
${d.content.trim()}`),l.push({type:"trait",title:d.title||"未命名设定",reason:`关键词: ${b}`})}else i.push(`[${d.title||"设定"}]
${d.content.trim()}`),l.push({type:"trait",title:d.title||"未命名设定",reason:"常驻"});for(const d of s.extraWorldbooks)if(!(!d||!d.enabled||!d.name))try{let b=o.worldbookCache.get(d.name)?.data;b||(b=await ge(d.name));const u=Object.values(b?.entries||{});for(const m of u)if(!(!m||m.disable||!String(m.content||"").trim()))if(m.constant)i.push(m.content.trim()),l.push({type:"worldbook",book:d.name,title:m.comment||`#${m.uid}`,reason:"常驻"});else{const w=(Array.isArray(m.key)?m.key:[]).map(S=>String(S||"").trim().toLowerCase()).filter(Boolean).find(S=>r.includes(S));w&&(i.push(m.content.trim()),l.push({type:"worldbook",book:d.name,title:m.comment||`#${m.uid}`,reason:`关键词: ${w}`}))}}catch(b){console.warn(`[${tt}] 读取附加世界书「${d.name}」跳过:`,b)}return o.lastPromptInjectedSummary=l,{blocks:i,summary:l}}globalThis.PersonaWardrobe_interceptGeneration=async function(t,e,a,s){if(s!=="quiet")try{const{blocks:n}=await Ga(Array.isArray(t)?t:[]);if(!n.length||!Array.isArray(t)||t.length===0)return;const r={is_user:!1,is_system:!1,name:"Persona Wardrobe",send_date:Date.now(),mes:n.join(`

`),extra:{isSmallSys:!0,source:tt}},i=Math.max(0,t.length-1);t.splice(i,0,r)}catch(n){console.error(`[${tt}] 生成拦截器执行异常:`,n)}};function qe(t=null){se();const e=document.querySelector("#extensionsMenu"),a=document.querySelector("#extensionsMenuButton");e&&window.getComputedStyle(e).display!=="none"&&(a?a.click():e.style.display="none"),(!o.diskAvatarFetched||!o.diskAvatarSet||o.diskAvatarSet.size===0)&&ft().then(()=>{W(),qt({force:!0})});const s=et(),n=bt();t?o.selectedAvatarId=t:(!o.selectedAvatarId||!s.some(i=>i.avatarId===o.selectedAvatarId))&&(o.selectedAvatarId=n||s[0]?.avatarId||null);let r=document.querySelector("#stm_pw_wardrobe_modal");r||(r=document.createElement("div"),r.id="stm_pw_wardrobe_modal",r.className="st-pw-modal-backdrop",document.body.appendChild(r)),Gt(r),xt(r),r.classList.remove("st-pw-hidden"),qt({force:!0})}function Vs(){return`<div class="st-pw-bulk-header">
    <span class="st-pw-multi-count" aria-live="polite">已选 <strong class="st-pw-multi-count-num">${o.multiSelectedIds.size}</strong> 项</span>
    <div class="st-pw-bulk-header-actions">
      <button type="button" class="st-pw-multi-select-visible" title="全选当前列表中的可见人设">全选</button>
      <button type="button" class="st-pw-multi-invert-visible" title="反选当前列表中的可见人设">反选</button>
      <button type="button" class="st-pw-multi-clear" ${o.multiSelectedIds.size?"":"disabled"}>清空</button>
      <button type="button" class="st-pw-multi-exit">完成</button>
    </div>
  </div><div class="st-pw-bulk-search">
    <input type="text" id="st_pw_search_input" class="text_pole st-pw-sidebar-search st-pw-themed-search" aria-label="搜索要勾选的人设"
      placeholder="搜索要勾选的人设…" value="${y(o.searchQuery)}" autocomplete="off" />
  </div>`}function Js(t,e,a,s){const n=o.multiSelectedIds.size?"":"disabled",r=(w,S,h,C="")=>`<button type="button" class="${h}" ${C}><i class="fa-solid fa-${w}" aria-hidden="true"></i><span>${S}</span></button>`,i=(w,S)=>`<option value="${y(w)}">${P(S)}</option>`,l=(w,S,h)=>r(S,h,"st-pw-open-bulk-choice",`data-pw-bulk-choice="${w}" data-pw-needs-selection ${n}`),d=o.activeFilter.startsWith("group:")?o.activeFilter.slice(6):"",b=(t.groups||[]).map(w=>i("add:"+w,"加入分组："+w)).join("")+i("__new__","新建分组并加入")+(d?i("remove:"+d,"从当前分组移出"):"")+i("__ungroup__","清空所选的全部分组"),u=e.map(w=>i(w.name,w.name===a?"当前角色："+w.name:w.name)).join("")+i("__custom_char__","手动输入角色名")+i("__clear_all_chars__","清空所选的角色绑定"),m=s.map(w=>i(w,"设为主书："+w)).join("")+i("__clear_book__","解绑主世界书");return`<footer class="st-pw-bulk-footer" aria-label="批量操作">
    ${l("group","folder","分组")}
    ${l("character","link","绑卡")}
    ${r("file-export","导出","st-pw-multi-export",n)}
    ${r("trash-can","删除","st-pw-multi-delete st-pw-danger",n)}
    <details class="st-pw-action-menu st-pw-quiet-menu st-pw-bulk-menu">
      <summary aria-label="更多"><i class="fa-solid fa-ellipsis" aria-hidden="true"></i><span>更多</span></summary>
      <div class="st-pw-action-menu-items"><span class="st-pw-menu-section">更多批量操作</span>
        ${l("book","book-open","批量设世界书")}
        ${r("star","批量收藏","st-pw-multi-fav-on",n)}
        ${r("star-half-stroke","批量取消收藏","st-pw-multi-fav-off",n)}
      </div>
    </details>
    <template data-pw-bulk-options="group">${b}</template>
    <template data-pw-bulk-options="character">${u}</template>
    <template data-pw-bulk-options="book">${m}</template>
  </footer>`}function Va(t,e,a,s){if(!o.multiSelectMode)return"";const n=o.multiSelectedIds.size,r=n===0?"disabled":"";return`
    <div class="st-pw-multi-bar">
      <div class="st-pw-multi-bar-top">
        <span class="st-pw-multi-count">已选 <strong class="st-pw-multi-count-num">${n}</strong> 项</span>
        <div class="st-pw-multi-quick-btns">
          <button type="button" class="menu_button st-pw-mini-btn st-pw-multi-select-visible" title="全选当前列表中的所有可见人设（配合搜索框使用更高效）">全选当前</button>
          <button type="button" class="menu_button st-pw-mini-btn st-pw-multi-invert-visible" title="反选当前列表中的可见人设">反选</button>
          <button type="button" class="menu_button st-pw-mini-btn st-pw-multi-clear" ${r}>清空</button>
          <button type="button" class="menu_button st-pw-mini-btn st-pw-multi-exit">退出</button>
        </div>
      </div>

      <div class="st-pw-multi-bar-actions">
        <select class="text_pole st-pw-multi-select-ctrl st-pw-multi-group-select" ${r} title="将已勾选的 User 一次性批量加入或移出分组（支持同时属于多个分组）">
          <option value="">批量分组操作…</option>
          ${(t.groups||[]).map(i=>`<option value="add:${y(i)}">加入分组：${P(i)}</option>`).join("")}
          <option value="__new__">+ 新建分组并加入…</option>
          ${o.activeFilter.startsWith("group:")?`<option value="remove:${y(o.activeFilter.slice(6))}">— 从当前分组「${P(o.activeFilter.slice(6))}」移出 —</option>`:""}
          <option value="__ungroup__">— 清空所选的全部自定义分组 —</option>
        </select>

        <select class="text_pole st-pw-multi-select-ctrl st-pw-multi-char-select" ${r} title="将已勾选的 User 一次性绑定到角色卡或清空绑定">
          <option value="">批量角色绑定…</option>
          ${a?`<option value="${y(a)}">★ 绑到当前：${P(a)}</option>`:""}
          ${e.filter(i=>i.name!==a).map(i=>`<option value="${y(i.name)}">绑到角色：${P(i.name)}</option>`).join("")}
          <option value="__custom_char__">+ 手动输入角色名绑定…</option>
          <option value="__clear_all_chars__">— 清空所选的全部角色绑定 —</option>
        </select>

        <select class="text_pole st-pw-multi-select-ctrl st-pw-multi-book-select" ${r} title="为已勾选的 User 批量设置或解绑主世界书">
          <option value="">批量设世界书…</option>
          ${s.map(i=>`<option value="${y(i)}">设为主书：${P(i)}</option>`).join("")}
          <option value="__clear_book__">— 解绑主世界书 —</option>
        </select>

        <button type="button" class="menu_button st-pw-mini-btn st-pw-multi-fav-on" ${r} title="批量设为收藏">
          <i class="fa-solid fa-star"></i> 收藏
        </button>
        <button type="button" class="menu_button st-pw-mini-btn st-pw-multi-fav-off" ${r} title="批量取消收藏">
          <i class="fa-solid fa-star"></i> 取消收藏
        </button>
        <button type="button" class="menu_button st-pw-mini-btn st-pw-multi-export" ${r} title="将已勾选的多个 User（含头像、描述、随身设定、状态快照）一键打包导出为分享包">
          <i class="fa-solid fa-file-export"></i> 导出分享包
        </button>
        <button type="button" class="menu_button st-pw-mini-btn st-pw-multi-delete" ${r} title="批量删除已勾选人设（自动保护当前使用中人设与系统默认人设）">
          <i class="fa-solid fa-trash-can"></i> 删除
        </button>
      </div>
    </div>
  `}function Et(t,e,{currentGroupName:a=""}={}){const s=!!o.multiSelectMode,n=s&&o.multiSelectedIds.has(t.avatarId),r=!s&&e===t.avatarId,i=t.meta.extraWorldbooks.filter(S=>S.enabled).length,l=t.meta.traits.filter(S=>S.enabled).length,d=Array.isArray(t.meta.presets)?t.meta.presets.length:0,b=kt(t.avatarId),u=b.charCount>0||b.chatCount>0||b.durationMs>0,m=Ct(t.avatarId),w=o.whitePlaceholderIds.has(t.avatarId)&&!o.resolvedExternalAvatars.has(t.avatarId)&&!K().avatarUrlCache?.[t.avatarId];return`
    <div class="st-pw-persona-item ${s?"is-multi-mode":""} ${n?"is-multi-checked":""} ${r?"is-selected":""} ${t.isActive?"is-active-user":""}" data-avatar-id="${y(t.avatarId)}">
      ${s?`<input type="checkbox" class="st-pw-multi-check" data-avatar-id="${y(t.avatarId)}" ${n?"checked":""} aria-label="勾选 ${y(t.name)}" />`:""}
      <img class="st-pw-item-avatar b-loaded loaded ${w?"st-pw-placeholder-pending":""}" src="${y(t.avatarUrl)}" data-real-src="${y(t.avatarUrl)}" data-no-lazy="1" data-loaded="true" data-avatar-id="${y(t.avatarId)}" data-fallback-src="${y(m)}" decoding="async" alt="" />
      <div class="st-pw-item-main">
        <div class="st-pw-item-title-line">
          <span class="st-pw-item-name" title="${y(t.name)}">${P(t.name)}</span>
          ${t.title?`<span class="st-pw-tiny-tag" title="人设称号/副标题：${y(t.title)}">${P(t.title)}</span>`:""}
          ${La(t.meta,{excludeGroup:a,maxVisible:1})}
          ${t.isLukerCharacterOnly?'<span class="st-pw-tiny-tag" title="Luker 角色卡专属人设 (Character Only)">卡内专属</span>':""}
        </div>
        <div class="st-pw-item-sub-line">
          ${t.lorebook?`<span class="st-pw-item-book">${P(t.lorebook)}</span>`:'<span class="st-pw-muted">未绑书</span>'}
          ${i?`<span>+${i}书</span>`:""}
          ${l?`<span>· ${l}设定</span>`:""}
          ${d?`<span>· ${d}快照</span>`:""}
          ${(t.meta.boundCharacters?.length||0)===1?`<span title="绑定角色：${y(t.meta.boundCharacters[0])}">· 绑:${P(t.meta.boundCharacters[0])}</span>`:(t.meta.boundCharacters?.length||0)>=2?`<span title="${y(t.meta.boundCharacters.join(" / "))}">· 绑${t.meta.boundCharacters.length}卡</span>`:""}
          ${u?`<span class="st-pw-usage-badge" title="已聊 ${b.charCount} 个角色卡 · ${b.chatCount} 个聊天档 · 累计 ${Ge(b.durationMs)}">· ${b.charCount}角/${b.chatCount}档/${ze(b.durationMs)}</span>`:""}
        </div>
      </div>
      <div class="st-pw-item-actions">
        <button type="button" class="st-pw-fav-btn ${t.meta.favorite?"is-fav":""}" data-avatar-id="${y(t.avatarId)}" title="收藏">
          <i class="fa-${t.meta.favorite?"solid":"regular"} fa-star"></i>
        </button>
        ${t.isActive?'<span class="st-pw-active-label">当前</span>':s?"":`<button type="button" class="menu_button st-pw-mini-btn st-pw-use-persona-btn" data-avatar-id="${y(t.avatarId)}">使用</button>`}
      </div>
    </div>
  `}function wt(t,e){return e?[t.name,t.avatarId,t.description,t.lorebook,...nt(t.meta),t.meta.note,...t.meta.tags||[],...t.meta.boundCharacters||[],...(t.meta.extraWorldbooks||[]).map(a=>a.name),...(t.meta.traits||[]).map(a=>`${a.title} ${a.keywords}`)].join(" ").toLowerCase().includes(e):!0}function Ja(t,e,a,s,n=!1){const r=t.filter(h=>h.isLukerCharacterOnly).length,i=t.length-r,l=t.filter(h=>h.meta.favorite).length,d=t.filter(h=>{const C=kt(h.avatarId);return C.chatCount>0||C.durationMs>0}).length;if(n){const h=(C,v,_)=>`<button type="button" class="st-pw-filter-pill ${o.activeFilter===C?"active":""}"
      data-filter="${C}" aria-pressed="${o.activeFilter===C}"><span>${v}</span><small>${_}</small></button>`;return`<div class="st-pw-group-tabs st-pw-four-filters">
      ${h("all","全部",t.length)}
      ${h("global","全局",i)}
      ${h("dedicated","卡内专属",r)}
      ${h("chatted","已聊过",d)}
    </div>`}const b=[];o.lastExcludedOrphanCount>0&&b.push(`已过滤 ${o.lastExcludedOrphanCount} 条无头像残留`),o.lastMergedDuplicateCount>0&&b.push(`已合并 ${o.lastMergedDuplicateCount} 条跨卡同名重复`);const u=e.find(h=>h.isCurrentChar)||null,m=e.filter(h=>!h.isCurrentChar),w=m.length>=2,S=o.activeFilter.startsWith("char:")&&(!u||o.activeFilter!==u.id);return`
    <div class="st-pw-group-tabs">
      <button type="button" class="st-pw-filter-pill ${o.activeFilter==="all"?"active":""}" data-filter="all" title="所有去重后的真实人设总数">
        全部 (${t.length})
      </button>
      ${r>0?`
            <button type="button" class="st-pw-filter-pill ${o.activeFilter==="global"?"active":""}" data-filter="global" title="全局人设列表中的人设数量（与 Luker 原生全局列表一致）">
              全局 (${i})
            </button>
            <button type="button" class="st-pw-filter-pill ${o.activeFilter==="dedicated"?"active":""}" data-filter="dedicated" title="Luker 中设为 Character Only 仅保存在角色卡内部的人设">
              卡内专属 (${r})
            </button>
          `:""}
      ${d>0?`
            <button type="button" class="st-pw-filter-pill ${o.activeFilter==="chatted"?"active":""}" data-filter="chatted" title="有过聊天档记录的 User">
              已聊过 (${d})
            </button>
          `:""}
      <button type="button" class="st-pw-filter-pill ${o.activeFilter==="fav"?"active":""}" data-filter="fav">
        收藏 (${l})
      </button>
      ${u?`
            <button type="button" class="st-pw-filter-pill ${o.activeFilter===u.id?"active":""}" data-filter="${y(u.id)}" title="当前打开角色绑定的 User">
              <i class="fa-solid fa-user-tag"></i> ${P(u.name)} (${u.members.length})
            </button>
          `:""}
      ${w?`
            <select class="text_pole st-pw-char-filter-select ${S?"is-active-select":""}" title="按绑定角色筛选 User（避免大量连线角色撑满屏幕）">
              <option value="all">按角色筛选 (${e.length})…</option>
              ${e.map(h=>`<option value="${y(h.id)}" ${o.activeFilter===h.id?"selected":""}>${h.isCurrentChar?"★ ":""}${P(h.name)} (${h.members.length})</option>`).join("")}
            </select>
          `:m.map(h=>`
                  <button type="button" class="st-pw-filter-pill ${o.activeFilter===h.id?"active":""}" data-filter="${y(h.id)}" title="角色绑定的 User 自动分组">
                    <i class="fa-solid fa-user-tag"></i> ${P(h.name)} (${h.members.length})
                  </button>
                `).join("")}
      ${(()=>{const h=Zt(a),C=o.activeFilter.startsWith("group:")||o.activeFilter.startsWith("gparent:");return h.length<=3&&a.length<=4?h.map(v=>v.kind==="parent"?`
                  <button type="button" class="st-pw-filter-pill ${o.activeFilter===v.sectionId?"active":""}" data-filter="${y(v.sectionId)}" title="筛选大类「${y(v.parentName)}」及其全部子分组">
                    <i class="fa-solid fa-folder-open"></i> ${P(v.parentName)} (${v.uniqueCount})
                  </button>
                `:`
                  <button type="button" class="st-pw-filter-pill ${o.activeFilter===v.group.id?"active":""}" data-filter="${y(v.group.id)}">
                    ${P(v.group.name)} (${v.group.members.length})
                  </button>
                `).join(""):`
          <select class="text_pole st-pw-char-filter-select st-pw-group-filter-select ${C?"is-active-select":""}" title="按自定义大类或子分组筛选 User">
            <option value="all">按分组筛选 (${a.length})…</option>
            ${h.map(v=>{if(v.kind==="leaf")return`<option value="${y(v.group.id)}" ${o.activeFilter===v.group.id?"selected":""}>📁 ${P(v.group.name)} (${v.group.members.length})</option>`;const _=`<option value="${y(v.sectionId)}" ${o.activeFilter===v.sectionId?"selected":""}>📁 ${P(v.parentName)} · 全部 (${v.uniqueCount})</option>`,E=v.children.map(g=>`<option value="${y(g.group.id)}" ${o.activeFilter===g.group.id?"selected":""}>　├ 📂 ${P(g.childName)} (${g.group.members.length})</option>`).join("");return _+E}).join("")}
          </select>
        `})()}
      ${(e.length>0||a.length>0)&&s.length>0?`<button type="button" class="st-pw-filter-pill ${o.activeFilter==="ungrouped"?"active":""}" data-filter="ungrouped">未分组 (${s.length})</button>`:""}
    </div>
    ${b.length>0?`<div class="st-pw-dedup-notice">${P(b.join(" · "))}</div>`:""}
  `}function Qa(t,e,a,s){const n=s.find(r=>r.id===a)||s[0];return`<div class="st-pw-choice-field">
    <span class="st-pw-choice-label">${P(e)}</span>
    <button type="button" class="st-pw-picker-trigger st-pw-open-filter-picker"
      data-pw-filter-picker="${t}" data-pw-filter-selected="${y(n.id)}"
      aria-label="${y(e+"："+n.label)}" aria-haspopup="dialog">
      <span>${P(n.label)}</span><i class="fa-solid fa-chevron-right" aria-hidden="true"></i>
    </button>
    <template>${s.map(r=>`<option value="${y(r.id)}">${P(r.label)}</option>`).join("")}</template>
  </div>`}function Qs(t,e,a,s){const n=o.activeFilter,r=!["all","global","dedicated","chatted"].includes(n),i=Zt(a),l=(u,m,w)=>`<button type="button" class="st-pw-filter-pill ${n===u?"active":""}"
    data-filter="${u}" aria-pressed="${n===u}">${m} (${w})</button>`,d=[{id:"all",label:`全部角色 (${e.length})`},...e.map(u=>({id:u.id,label:(u.isCurrentChar?"★ ":"")+u.name+" ("+u.members.length+")"}))],b=[{id:"all",label:`全部分组 (${a.length})`},...i.flatMap(u=>u.kind==="leaf"?[{id:u.group.id,label:u.group.name+" ("+u.uniqueCount+")"}]:[{id:u.sectionId,label:u.parentName+" · 全部 ("+u.uniqueCount+")"},...u.children.map(m=>({id:m.group.id,label:"　├ "+m.childName+" ("+m.group.members.length+")"}))])];return`<details class="st-pw-action-menu st-pw-quiet-menu st-pw-filter-menu ${r?"is-filtering":""}">
    <summary class="st-pw-quiet-icon st-pw-filter-trigger" aria-label="筛选"><i class="fa-solid fa-filter" aria-hidden="true"></i><span>筛选</span></summary>
    <div class="st-pw-action-menu-items st-pw-filter-card">
      <div class="st-pw-filter-heading"><strong>更多筛选</strong><button type="button" class="st-pw-filter-pill st-pw-filter-reset" data-filter="all">重置</button></div>
      <div class="st-pw-filter-field"><span>快捷标签</span><div class="st-pw-filter-chips">
        ${l("fav",'<i class="fa-solid fa-star" aria-hidden="true"></i> 收藏',t.filter(u=>u.meta.favorite).length)}
        ${l("ungrouped","未分组",s.length)}
      </div></div>
      ${Qa("character","按角色筛选",n,d)}
      ${Qa("group","按分组筛选",n,b)}
    </div>
  </details>`}function ve(t,e,a=""){return`<details class="st-pw-action-menu st-pw-quiet-menu">
    <summary class="${a?"menu_button st-pw-mini-btn st-pw-primary-btn":"st-pw-quiet-icon"}" aria-label="${y(t)}" title="${y(t)}">${a||'<i class="fa-solid fa-ellipsis" aria-hidden="true"></i>'}</summary>
    <div class="st-pw-action-menu-items">${e}</div>
  </details>`}function Ks(t,e){const a=Zt(t),s=a.find(l=>l.kind==="parent"&&l.parentName===e),n=(l,d,b,u,m,w)=>`<button type="button" class="st-pw-quiet-icon ${w?"st-pw-move-parent-group-btn":"st-pw-move-group-btn"}"
      ${w?"data-parent-name":"data-group-name"}="${y(l)}" data-move-dir="${d}"
      aria-label="${y(b+" "+l)}" title="${b}" ${m?"":"disabled"}><i class="fa-solid fa-${u}" aria-hidden="true"></i></button>`,r=({name:l,label:d,count:b,index:u,total:m,isTop:w,group:S,children:h})=>{const C=S?.isSameNameGroup?"fa-solid fa-user-group":"fa-regular fa-folder";return`<div class="st-pw-folder-section st-pw-reorder-unit" data-pw-order-name="${y(l)}">
      <div class="st-pw-folder-header">
        <button type="button" class="st-pw-folder-title-wrap st-pw-drag-group"
          title="拖动以调整顺序，也可用方向键" aria-label="${y("拖动 "+d)}">
          <span class="st-pw-drag-dots" aria-hidden="true">⠿</span><i class="${C} st-pw-folder-icon" aria-hidden="true"></i>
          <span class="st-pw-folder-name">${P(d)}</span>
          <span class="st-pw-folder-count">${b}</span>
          ${S?.isSameNameGroup?'<span class="st-pw-tiny-tag st-pw-samename-tag">同名</span>':""}
          ${h?`<span class="st-pw-tiny-tag">${h}子组</span>`:""}
        </button>
        <div class="st-pw-folder-actions st-pw-sort-arrows">
          ${n(l,"top","置顶","angles-up",u>0,w)}
          ${n(l,"up","上移","arrow-up",u>0,w)}
          ${n(l,"down","下移","arrow-down",u<m-1,w)}
        </div>
      </div>
    </div>`},i=s?s.children.map((l,d)=>r({name:l.group.name,label:l.childName,count:l.group.members.length,index:d,total:s.children.length,group:l.group,isTop:!1})):a.map((l,d)=>r({name:l.key,label:l.key,count:l.uniqueCount,index:d,total:a.length,group:l.kind==="leaf"?l.group:l.directGroup,children:l.children?.length,isTop:!0}));return`<section class="st-pw-reorder-body" aria-label="调整分组顺序" data-pw-order-parent="${y(s?.parentName||"")}">
    <header class="st-pw-reorder-head"><strong>${s?P(s.parentName)+" · 子组顺序":"调整分组顺序"}</strong>
      <button type="button" class="menu_button st-pw-mini-btn st-pw-primary-btn st-pw-finish-reorder">完成</button>
    </header>
    <div class="st-pw-reorder-rows">${i.join("")||'<p class="st-pw-muted-hint">还没有可调整的分组。</p>'}</div>
  </section>`}function Zs(t){const e=t.querySelector(".st-pw-reorder-body"),a=e?.querySelector(".st-pw-reorder-rows");if(!a)return;const s=Array.from(a.children).filter(m=>m.hasAttribute("data-pw-order-name"));if(s.length<2)return;const n=e.dataset.pwOrderParent||"",r=(m,w,S)=>{const h=K(),C=Ce(h,!0),v=fs(C,m.dataset.pwOrderName,w.dataset.pwOrderName,S,n);v.length===C.length&&v.some((_,E)=>_!==C[E])&&Ve(h,v)};let i=null,l=0;const d=()=>{if(!i)return;const m=a.getBoundingClientRect();if(i.x<m.left-20||i.x>m.right+20||i.y<m.top-24||i.y>m.bottom+24){i.target?.removeAttribute("data-pw-drop"),i.target=null;return}const w=s.filter(v=>v!==i.source),S=w.find(v=>v.getBoundingClientRect().bottom>=i.y)||w.at(-1);if(!S)return;const h=S.getBoundingClientRect(),C=i.y>(h.top+h.bottom)/2;S!==i.target&&i.target?.removeAttribute("data-pw-drop"),i.target=S,i.after=C,S.dataset.pwDrop=C?"after":"before"},b=()=>{if(!i||!a.isConnected||!i.moved){l=0;return}const m=a.getBoundingClientRect();if(i.x>=m.left-20&&i.x<=m.right+20&&i.y>=m.top-24&&i.y<=m.bottom+24){const w=Math.min(48,m.height/4);i.y<m.top+w?a.scrollTop-=8:i.y>m.bottom-w&&(a.scrollTop+=8),d()}l=requestAnimationFrame(b)},u=(m,w)=>{if(!i||m.pointerId!==i.id)return;w&&i.moved&&d();const S=i;i=null,cancelAnimationFrame(l),l=0,S.source.classList.remove("is-group-dragging"),S.target?.removeAttribute("data-pw-drop"),w&&S.moved&&S.target&&r(S.source,S.target,S.after)};for(const[m,w]of s.entries()){const S=w.querySelector(".st-pw-drag-group");S.addEventListener("pointerdown",h=>{i||h.button!==0||!h.isPrimary||(S.setPointerCapture(h.pointerId),i={id:h.pointerId,source:w,initial:h.clientY,x:h.clientX,y:h.clientY,moved:!1,target:null})}),S.addEventListener("pointermove",h=>{!i||h.pointerId!==i.id||(i.x=h.clientX,i.y=h.clientY,!i.moved&&Math.abs(i.y-i.initial)>=5&&(i.moved=!0,w.classList.add("is-group-dragging"),l=requestAnimationFrame(b)),i.moved&&d())}),S.addEventListener("pointerup",h=>u(h,!0)),S.addEventListener("pointercancel",h=>u(h,!1)),S.addEventListener("lostpointercapture",h=>u(h,!1)),S.addEventListener("keydown",h=>{const C=h.key==="ArrowUp"?s[m-1]:h.key==="ArrowDown"?s[m+1]:null;C&&(h.preventDefault(),h.stopPropagation(),r(w,C,h.key==="ArrowDown"),Array.from(t.querySelectorAll("[data-pw-order-name]")).find(v=>v.dataset.pwOrderName===w.dataset.pwOrderName)?.querySelector(".st-pw-drag-group")?.focus({preventScroll:!0}))})}}function Ka(t,e,a=!1){const s=t.sortBy||"default",n=t.viewMode||"standard",r=[{id:"default",label:"默认排序"},{id:"recent",label:"最近使用"},{id:"duration",label:"聊天时长"},{id:"chats",label:"聊天档数"},{id:"fav",label:"收藏优先"},{id:"name",label:"名称 A-Z"}],i=`<details class="st-pw-action-menu st-pw-quiet-menu st-pw-inline-sort">
    <summary aria-label="人设排序">${P(r.find(l=>l.id===s)?.label||"默认排序")}<i class="fa-solid fa-chevron-down" aria-hidden="true"></i></summary>
    <div class="st-pw-action-menu-items">${r.map(l=>`<button type="button" data-pw-sort-choice="${l.id}" aria-pressed="${l.id===s}">${l.label}</button>`).join("")}</div>
  </details>`;return`
    <div class="st-pw-list-prefs-bar">
      ${a?i:`<select class="text_pole st-pw-sort-select" title="选择人设排序方式">
        <option value="default" ${s==="default"?"selected":""}>排序：默认</option>
        <option value="recent" ${s==="recent"?"selected":""}>排序：最近使用</option>
        <option value="duration" ${s==="duration"?"selected":""}>排序：聊天时长</option>
        <option value="chats" ${s==="chats"?"selected":""}>排序：聊天档数</option>
        <option value="fav" ${s==="fav"?"selected":""}>排序：收藏优先</option>
        <option value="name" ${s==="name"?"selected":""}>排序：名称 A-Z</option>
      </select>`}
      <div class="st-pw-view-seg" role="group" aria-label="列表视图切换">
        <button type="button" class="st-pw-view-seg-btn ${n==="standard"?"active":""}" data-view-mode="standard" title="标准卡片"><i class="fa-solid fa-bars"></i></button>
        <button type="button" class="st-pw-view-seg-btn ${n==="compact"?"active":""}" data-view-mode="compact" title="紧凑单行"><i class="fa-solid fa-grip-lines"></i></button>
        <button type="button" class="st-pw-view-seg-btn ${n==="grid"?"active":""}" data-view-mode="grid" title="头像宫格"><i class="fa-solid fa-border-all"></i></button>
      </div>
      <button type="button" class="menu_button st-pw-mini-btn ${e}" title="新建自定义分组">
        + 新建组
      </button>
    </div>
  `}function Za({mode:t="inline",compact:e=!1,customGroups:a=[],filterMenu:s="",searchId:n,charSelectId:r,hostChars:i,currentCharName:l,settings:d,sameNameBuckets:b=[]}){const u=t==="inline",m=u?"st-pw-inline-create-btn":"st-pw-modal-create-btn",w=u?"st-pw-inline-upload-btn":"st-pw-modal-upload-btn",S=u?"st-pw-inline-add-group-btn":"st-pw-add-group-btn";d.sortBy,d.viewMode;const h=Array.isArray(b)?b.length:0,C=`
    ${o.updateAvailable&&!o.updateDismissedThisSession?`
          <div class="st-pw-update-banner">
            <span class="st-pw-update-banner-text">
              <i class="fa-solid fa-bell"></i> 检测到 User 人设管理有新版本
            </span>
            <div class="st-pw-update-banner-actions">
              <button type="button" class="menu_button st-pw-mini-btn st-pw-primary-btn st-pw-do-self-update-btn" ${o.isUpdatingExtension?"disabled":""}>
                <i class="fa-solid fa-${o.isUpdatingExtension?"spinner fa-spin":"cloud-arrow-down"}"></i>
                ${o.isUpdatingExtension?"更新中…":"一键更新"}
              </button>
              <button type="button" class="st-pw-icon-btn st-pw-dismiss-update-btn" title="本次会话隐藏此更新条">
                <i class="fa-solid fa-xmark"></i>
              </button>
            </div>
          </div>
        `:""}
    <div class="st-pw-inline-left-top">
      <input type="text" id="${y(n)}" class="text_pole st-pw-sidebar-search st-pw-themed-search" placeholder="搜索人设、分组、世界书…" value="${y(o.searchQuery)}" autocomplete="off" />
      <button type="button" class="menu_button st-pw-mini-btn st-pw-toggle-multi-btn ${o.multiSelectMode?"is-active-mode":""}" title="开启多选模式，批量移入分组、绑卡、绑世界书、导出分享包或删除">
        ${o.multiSelectMode?`完成${o.multiSelectedIds.size>0?` (${o.multiSelectedIds.size})`:""}`:"多选"}
      </button>
      <details class="st-pw-action-menu">
        <summary class="menu_button st-pw-mini-btn st-pw-primary-btn" title="新建人设">+ 新建</summary>
        <div class="st-pw-action-menu-items">
          <button type="button" class="menu_button st-pw-mini-btn ${m}">空白人设</button>
          <button type="button" class="menu_button st-pw-mini-btn ${w}">用头像新建</button>
        </div>
      </details>
      <button type="button" class="menu_button st-pw-mini-btn st-pw-import-share-pack-btn" title="从分享包新建人设">
        <i class="fa-solid fa-file-import" aria-hidden="true"></i> 导入
      </button>
    </div>

    <div class="st-pw-list-tools">
      <div class="st-pw-list-tools-buttons">
      <button type="button" class="menu_button st-pw-mini-btn st-pw-scan-history-btn" ${o.isScanningHistory?"disabled":""} title="扫描全部历史聊天存档的使用时长与场次">
        <i class="fa-solid fa-${o.isScanningHistory?"spinner fa-spin":"chart-simple"}"></i> ${o.isScanningHistory?P(o.scanProgressText||"扫描中…"):"扫描统计"}
      </button>
      <button type="button" class="menu_button st-pw-mini-btn st-pw-toggle-samename-btn ${d.autoGroupSameName?"is-active-mode":""}" title="开启后，名字相同的多个人设（≥2 个同名）将自动归为一组">
        <i class="fa-solid fa-user-group"></i> 同名成组${h>0?` (${h})`:""}
      </button>
      <button type="button" class="menu_button st-pw-mini-btn st-pw-fold-all-btn">全部收起</button>
      <button type="button" class="menu_button st-pw-mini-btn st-pw-sync-cloud-avatars-btn" title="同步刷新图床或云端头像缓存">
        刷新头像
      </button>
      ${u?`
            <button type="button" class="menu_button st-pw-mini-btn st-pw-toggle-raw-list-btn" title="切换到酒馆原生平铺列表">
              原生列表
            </button>
          `:""}
    </div>
    <div class="st-pw-sidebar-create-bar">
      <select id="${y(r)}" class="text_pole st-pw-flex-select" title="选一个角色卡，把多个人设绑到它下面自动归为一组">
        <option value="">+ 按角色绑一组人设…</option>
        ${l?`<option value="${y(l)}">当前角色：${P(l)}</option>`:""}
        ${i.filter(k=>k.name!==l).map(k=>`<option value="${y(k.name)}">${P(k.name)}</option>`).join("")}
      </select>
    </div>
    </div>

    ${Ka(d,S)}
  `;if(!e)return C;const v=C.indexOf('<div class="st-pw-inline-left-top">'),_=document.createElement("template");_.innerHTML=C.slice(v);const E=k=>_.content.querySelector(k)?.outerHTML||"",g=k=>`<i class="fa-solid fa-${k}" aria-hidden="true"></i> `;return C.slice(0,v)+`<div class="st-pw-compact-search">
      ${g("magnifying-glass")}${E(".st-pw-sidebar-search")}
      ${ve("新建菜单",E("."+m)+E("."+w),"+ 新建")}
    </div>
    <div class="st-pw-home-quick-actions">
      ${E(".st-pw-import-share-pack-btn")}
      ${E(".st-pw-toggle-multi-btn").replace(`>
        `,`>
        `+g("square-check"))}
      ${s}
      <div class="st-pw-organize-wrap">${ve("整理人设",`
        <span class="st-pw-menu-section">分组整理</span>
        <button type="button" class="st-pw-toggle-samename-btn ${d.autoGroupSameName?"is-active-mode":""}" aria-pressed="${!!d.autoGroupSameName}">
          ${g("user-group")}<span>同名成组</span>${h?`<small>${h}</small>`:""}
        </button>
        <button type="button" class="st-pw-open-character-picker" ${i.length?"":"disabled"}>
          ${g("link")}<span>按角色绑一组人设</span>${g("chevron-right")}
        </button>
        <button type="button" class="st-pw-fold-all-btn">${g("arrows-up-down")}<span>全部收起</span></button>
        <button type="button" class="st-pw-open-reorder" ${a.length?"":"disabled"}>${g("sort")}<span>调整分组顺序</span></button>
        <span class="st-pw-menu-section">数据维护</span>
        <button type="button" class="st-pw-preview-active-prompt-btn">${g("eye")}<span>生效预览</span></button>
        <button type="button" class="st-pw-scan-history-btn st-pw-home-scan-btn" ${o.isScanningHistory?"disabled":""}>${g("chart-simple")}<span>扫描使用统计</span></button>
        <button type="button" class="st-pw-sync-cloud-avatars-btn">${g("rotate-right")}<span>刷新头像</span></button>
        <button type="button" class="st-pw-open-native-persona-btn">${g("arrow-up-right-from-square")}<span>酒馆原生人设面板</span></button>
      `)}<span class="st-pw-scan-indicator" aria-hidden="true" hidden></span></div>
    </div>`}function Ys(t){if(!t)return'<div class="st-pw-active-banner">暂无生效人设，请从下方选择或新建</div>';const e=wa({kind:"persona",id:t.avatarId})||t.avatarUrl,a=gs(t.description)||"还没有人设描述，点此补充";return`<button type="button" class="st-pw-active-banner st-pw-active-persona-link" data-avatar-id="${y(t.avatarId)}"
      aria-label="编辑当前人设：${y(t.name)}" aria-describedby="st_pw_active_bio">
    <img class="st-pw-active-avatar b-loaded loaded" src="${y(e)}" alt="" decoding="async"
      data-no-lazy="1" data-loaded="true" data-real-src="${y(e)}" data-avatar-id="${y(t.avatarId)}"
      data-fallback-src="${y(Ct(t.avatarId))}" />
    <span class="st-pw-active-copy">
      <span class="st-pw-active-head"><strong>${y(t.name)}</strong>
        <span class="st-pw-active-status"><span class="st-pw-active-dot" aria-hidden="true"></span>当前生效</span>
      </span>
      <span id="st_pw_active_bio" class="st-pw-active-bio">${y(a)}</span>
    </span>
    <span class="st-pw-active-edit" aria-hidden="true">编辑
      <svg viewBox="0 0 12 12" width="12" height="12" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="m4 2 4 4-4 4"/></svg>
    </span>
  </button>`}function qt({force:t=!1}={}){const e=document.querySelector("#stm_pw_wardrobe_modal");if(!e||e.classList.contains("st-pw-hidden")||!t&&document.activeElement&&e.contains(document.activeElement)&&(document.activeElement.tagName==="INPUT"||document.activeElement.tagName==="TEXTAREA"||document.activeElement.tagName==="SELECT")&&document.activeElement.type!=="checkbox")return;const a=K(),s=et(),n=Xe(),r=Xt(),i=At()?.name||"",{characterGroups:l,customGroups:d,ungroupedMembers:b,sameNameBuckets:u}=zt(s),m=s.find(T=>T.isActive)||null,w=s.find(T=>T.avatarId===o.selectedAvatarId)||m||s[0]||null;if(w&&o.selectedAvatarId!==w.avatarId&&(o.selectedAvatarId=w.avatarId),o.activeFilter.startsWith("char:")&&!l.some(T=>T.id===o.activeFilter)&&(o.activeFilter="all"),o.activeFilter.startsWith("group:")&&!d.some(T=>T.id===o.activeFilter)&&(o.activeFilter="all"),o.activeFilter.startsWith("gparent:")){const T=o.activeFilter.slice(8);d.some(j=>ot(j.name).parent===T)||(o.activeFilter="all")}const S=o.searchQuery.trim().toLowerCase(),h=m?m.meta:null,C=h?h.extraWorldbooks.filter(T=>T.enabled&&T.name):[],v=h?h.traits.filter(T=>T.enabled&&String(T.content||"").trim()):[],_=e.classList.contains("stm-embedded-wardrobe"),E=_&&o.multiSelectMode,g=_?o.inlineOptions:null,k=g?.detail,$=_&&!E&&(o.wardrobeDetailPage||!!k),L=_&&!E&&!k&&o.wardrobeReorderParent!==null;if(k){const{avatarId:T,name:j,title:D,avatarUrl:B}=w??{};k.select(w?{avatarId:T,name:j,title:D,avatarUrl:B}:null)}const c=_?Ka(a,"st-pw-add-group-btn",!0):"",p=_?`${Ys(m)}
  ${m?.lorebook||C.length||v.length?`<div class="st-pw-active-extras">
    ${m?.lorebook?`<span>世界书：${P(m.lorebook)}</span>
      <button type="button" class="st-pw-act-popup-book" data-book="${y(m.lorebook)}">条目</button>
      <button type="button" class="st-pw-act-jump-book" data-book="${y(m.lorebook)}">跳转</button>`:""}
    ${C.length||v.length?`<span>附加书 ${C.length} · 随身设定 ${v.length}</span>`:""}
  </div>`:""}`:"",f=`
    <div class="st-pw-wardrobe-dialog" role="dialog" aria-modal="true">
      ${_?"":`<div class="st-pw-modal-header">
        <div class="st-pw-header-left">
          ${_?"":'<span class="st-pw-modal-title">人设管理</span>'}
          <span class="st-pw-header-meta">当前生效：<strong>${P(m?m.name:"无")}</strong></span>
          ${m?.lorebook?`
                <span class="st-pw-header-divider">·</span>
                <span class="st-pw-header-meta">世界书：<strong>${P(m.lorebook)}</strong></span>
                <button type="button" class="menu_button st-pw-mini-btn st-pw-act-popup-book" data-book="${y(m.lorebook)}">条目</button>
                <button type="button" class="menu_button st-pw-mini-btn st-pw-act-jump-book" data-book="${y(m.lorebook)}">跳转</button>
              `:""}
          ${C.length||v.length?`<span class="st-pw-header-divider">·</span><span class="st-pw-header-meta">附加书 ${C.length} · 随身设定 ${v.length}</span>`:""}
        </div>
        <div class="st-pw-modal-header-actions">
          <button type="button" class="menu_button st-pw-mini-btn st-pw-preview-active-prompt-btn">生效预览</button>
          ${_?"":'<button type="button" class="menu_button st-pw-mini-btn st-pw-refresh-host-btn" title="同步列表"><i class="fa-solid fa-rotate"></i></button>'}
          <button type="button" class="menu_button st-pw-mini-btn st-pw-close-wardrobe-btn" title="关闭"><i class="fa-solid fa-xmark"></i> 关闭</button>
        </div>
      </div>`}

      <div class="st-pw-workbench ${E?"st-pw-bulk-mode":""} ${$?"st-pw-show-detail":"st-pw-show-list"}${k?" st-pw-external-detail":""}"${o.desktopSidebarWidth?` style="--st-pw-sidebar-w:${o.desktopSidebarWidth}px"`:""}>
        <aside class="st-pw-sidebar" tabindex="-1" aria-label="人设列表">
          ${E?Vs():`${_?'<div class="st-pw-wardrobe-home-card">'+p:""}
          ${Za({mode:"modal",compact:_,customGroups:d,filterMenu:_?Qs(s,l,d,b):"",searchId:"st_pw_search_input",charSelectId:"st_pw_create_char_group_select",hostChars:r,currentCharName:i,settings:a,sameNameBuckets:u})}

          ${Ja(s,l,d,b,_)}
          ${_?`<div class="st-pw-scan-status" hidden>
            <div class="st-pw-scan-status-line"><i class="fa-solid fa-rotate-right" aria-hidden="true"></i>
              <span data-pw-scan-label role="status"></span><strong data-pw-scan-count></strong>
            </div><progress aria-label="扫描使用统计进度"></progress>
          </div></div>`:""}
          ${_&&!L?'<div class="st-pw-mobile-band" aria-hidden="true"></div>':""}
          ${L?"":c}
          ${L||_?"":Va(a,r,i,n)}`}

          <!-- 分组树列表：同一角色下绑的多个 User 自动归在一组，自定义组也自动归在一组 -->
          <div class="st-pw-persona-list is-view-${y(E?"standard":a.viewMode||"standard")}" ${L?"hidden":""}>
            ${da(s,w?.avatarId,l,d,b,S,_)}
          </div>
          ${L?Ks(d,o.wardrobeReorderParent):""}
          ${E?Js(a,r,i,n):""}
        </aside>

        <div class="st-pw-column-resize" role="separator" aria-label="调整人设列表宽度" aria-orientation="vertical" tabindex="0"></div>
        <main class="st-pw-detail-pane">
          ${w?k?"<div data-st-pw-inline-detail></div>":tr(w,n,r,i,a,!!g?.openAvatarRotation,_):'<div class="st-pw-empty-state">未选择 User</div>'}
        </main>
      </div>
    </div>
  `;if(e.childElementCount>0&&f===o.lastModalRenderedHtml)return;const A=e.querySelector(".st-pw-persona-list"),x=e.querySelector(".st-pw-detail-pane"),q=A?.clientHeight?A.scrollTop:o.savedModalListScrollTop,O=e.querySelector(".st-pw-reorder-rows")?.scrollTop||0,U=x?x.scrollTop:o.savedModalDetailScrollTop;o.lastModalRenderedHtml=f,e.wardrobePopoverCleanup?.(),e.wardrobeCharacterPickerCleanup?.(),e.innerHTML=f,k&&e.querySelector("[data-st-pw-inline-detail]")?.append(k.element),xt(e),Ne(e,w,s),Zs(e),Ze(e),er(e),w&&g?.openAvatarRotation&&e.querySelector(".st-pw-avatar-rotation-btn")?.addEventListener("click",()=>{const T=o.wardrobeDraft;if(T?.id===w.avatarId&&(T.desc!==T.saved.desc||T.note!==T.saved.note)){ie("warning","人设有改动，请先保存再设置头像轮换。"),e.querySelector("#st_pw_save_base_desc_btn")?.focus({preventScroll:!0});return}g.openAvatarRotation(w.avatarId)});const H=e.querySelector(".st-pw-persona-list"),Q=e.querySelector(".st-pw-detail-pane"),Z=e.querySelector(".st-pw-reorder-rows");Z&&(Z.scrollTop=O),H&&(H.clientHeight&&(H.scrollTop=q),H.addEventListener("scroll",()=>{o.savedModalListScrollTop=H.scrollTop},{passive:!0})),Q&&(Q.scrollTop=U,Q.addEventListener("scroll",()=>{o.savedModalDetailScrollTop=Q.scrollTop},{passive:!0}))}function Ya(t,e,a){return`
    <div class="st-pw-batch-box">
      <div class="st-pw-batch-head">
        <span>勾选要归入「<strong>${P(e)}</strong>」的 User：</span>
        <button type="button" class="st-pw-link-btn st-pw-close-batch">完成</button>
      </div>
      <div class="st-pw-batch-list">
        ${a.map(s=>{const n=t==="character"?s.meta.boundCharacters.some(r=>r.toLowerCase()===e.toLowerCase()):Be(s.meta,e);return`
              <label class="st-pw-batch-item">
                <input type="checkbox" class="st-pw-batch-check" data-target-type="${y(t)}" data-target-name="${y(e)}" data-avatar-id="${y(s.avatarId)}" ${n?"checked":""} />
                <span>${P(s.name)}</span>
              </label>
            `}).join("")}
      </div>
    </div>
  `}function ca(t,e,a=!1){const s=nt(t?.meta),n=(e.groups||[]).filter(r=>!s.includes(r));return`
    <div class="st-pw-char-chips-row st-pw-group-chips-row">
      ${s.length===0?a?"":'<span class="st-pw-muted" style="font-size:0.82rem;">未加入自定义分组</span>':s.map(r=>`
                  <span class="st-pw-char-chip st-pw-group-chip">
                    <span class="st-pw-group-chip-jump" data-group="${y(r)}" title="点击在左侧筛选该分组下的所有 User"><i class="fa-solid fa-folder" style="opacity:0.75;margin-right:3px;"></i>${P(r)}</span>
                    <button type="button" class="st-pw-chip-remove st-pw-group-chip-remove" data-group="${y(r)}" title="从分组「${y(r)}」移出">×</button>
                  </span>
                `).join("")}
      ${a?`<button type="button" class="st-pw-persona-add st-pw-pick-detail-group" aria-label="添加分组">+ 分组</button>
        <template class="st-pw-detail-group-options">
          ${n.map(r=>`<option value="add:${y(r)}">${P(r)}</option>`).join("")}
          <option value="__new__">新建自定义分组</option>
          ${s.length>=2?'<option value="__clear_all__">清空所属分组</option>':""}
        </template>`:`<select id="st_pw_detail_group" class="text_pole st-pw-char-add-select" title="将此 User 加入自定义分组（支持同时属于多个分组）">
        <option value="">+ 加入自定义分组…</option>
        ${n.map(r=>`<option value="add:${y(r)}">加入分组：${P(r)}</option>`).join("")}
        <option value="__new__">+ 新建自定义分组…</option>
        ${s.length>=2?`<option value="__clear_all__">— 清空所属分组 (${s.length}) —</option>`:""}
      </select>`}
    </div>
  `}function It({mode:t="create_group",targetName:e="",presetParent:a="",preselectedIds:s=[],draftParent:n=void 0,draftCustomParent:r="",draftGroupName:i=void 0,onSaved:l=null}={}){const d=K(),b=ct(et(),d.sortBy||"default"),u=String(e||"").trim(),m=String(a||"").split("/")[0].trim(),w=t==="create_group",S=t==="edit_group",h=t==="edit_group_meta",C=t==="edit_character",v=w||S||h,_=ot(u),E=Is(d).filter(I=>w?!0:_.isSubgroup||I!==u);m&&!E.includes(m)&&E.unshift(m),_.isSubgroup&&_.parent&&!E.includes(_.parent)&&E.unshift(_.parent);const g=n!==void 0?String(n):w?m:_.isSubgroup?_.parent:"",k=String(r||""),$=i!==void 0?String(i):w?"":_.isSubgroup?_.child:_.fullName,L=Le(b),c=new Set(s.filter(Boolean));if((S||h)&&u){const I=(_.isSubgroup?_.child:_.fullName).toLowerCase();for(const N of b)(Be(N.meta,u)||d.autoGroupSameName&&oa(N.name).toLowerCase()===I)&&c.add(N.avatarId)}else if(C&&u){const I=u.toLowerCase();for(const N of b)N.meta.boundCharacters.some(V=>V.toLowerCase()===I)&&c.add(N.avatarId)}const p=new Set(c);let f="",A="all",x="",q=[],O=document.querySelector("#st_pw_group_member_modal");O||(O=document.createElement("div"),O.id="st_pw_group_member_modal",O.className="st-pw-modal-backdrop st-pw-group-picker-backdrop",document.body.appendChild(O)),Me(O),O.style.setProperty("--pw-gp-open-height",Math.max(window.innerHeight,document.documentElement.clientHeight)+"px"),Gt(O),O.classList.remove("st-pw-hidden");const U=w?"新建分组":h?`编辑分组「${u}」`:C?`管理角色「${u}」绑定的 User`:`编辑分组「${u}」与成员`,H=b.filter(I=>nt(I.meta).length===0).length,Q=b.filter(I=>I.meta.favorite).length,Z=g==="__custom_parent__",T=[{value:"",label:"无（一级分组）"},...E.map(I=>({value:I,label:I})),{value:"__custom_parent__",label:"新建上级大类…"}],j=T.find(I=>I.value===g)||T[0];O.innerHTML=`
    <div class="st-pw-group-picker-dialog st-pw-gp-polished ${h?"st-pw-gp-meta-only-dialog":""}" role="dialog" aria-modal="true" aria-label="${y(U)}">
      <div class="st-pw-modal-header">
        <div class="st-pw-header-left">
          <span class="st-pw-modal-title">${P(U)}</span>
        </div>
        <div class="st-pw-modal-header-actions">
          <button type="button" class="st-pw-gp-close-btn" aria-label="关闭" title="关闭"><i class="fa-solid fa-xmark" aria-hidden="true"></i></button>
        </div>
      </div>

      <div class="st-pw-gp-main">
      <div class="st-pw-gp-controls">
        ${v?`
              <div class="st-pw-gp-name-wrap">
                <input type="text" id="st_pw_gp_group_name" class="text_pole st-pw-gp-name-input" aria-label="分组名称"
                  placeholder="输入分组名称（支持 大类/子组）" value="${y($)}" autocomplete="off" />
                <div class="st-pw-gp-parent-row">
                  <span class="st-pw-gp-field-label">上级大类</span>
                  <select id="st_pw_gp_parent_select" hidden>
                    ${T.map(I=>`<option value="${y(I.value)}" ${I===j?"selected":""}>${P(I.label)}</option>`).join("")}
                  </select>
                  <button type="button" class="st-pw-gp-parent-trigger" aria-label="选择上级大类" aria-expanded="false"
                    aria-controls="st_pw_gp_parent_options"><span>${P(j.label)}</span><i class="fa-solid fa-chevron-down" aria-hidden="true"></i></button>
                  <button type="button" class="st-pw-link-btn st-pw-gp-quick-new-parent" title="创建新的上级大类">+ 新建大类</button>
                  <div id="st_pw_gp_parent_options" class="st-pw-gp-parent-options" hidden>
                    <input type="search" class="st-pw-themed-search" aria-label="搜索上级大类" placeholder="搜索上级大类…" autocomplete="off">
                    <div class="st-pw-gp-parent-matches">
                      ${T.map(I=>`<button type="button" data-pw-parent-value="${y(I.value)}"
                        aria-pressed="${I===j}">${P(I.label)}</button>`).join("")}
                      <div class="st-pw-gp-no-parent-match" role="status" hidden>没有匹配的大类</div>
                    </div>
                  </div>
                  <input type="text" id="st_pw_gp_custom_parent" class="text_pole st-pw-gp-custom-parent ${Z?"":"st-pw-hidden"}"
                    aria-label="新建上级大类名称" placeholder="输入新大类名称…" value="${y(k)}" autocomplete="off" />
                </div>
                <div class="st-pw-gp-name-err st-pw-hidden">请先填写分组名称</div>
                ${!h&&L.length>0?`
                      <div class="st-pw-gp-samename-bar">
                        <div class="st-pw-gp-samename-head">
                          <span><i class="fa-solid fa-user-group" aria-hidden="true"></i> 发现 ${L.length} 组同名人设</span>
                          <div class="st-pw-gp-samename-actions">
                            <button type="button" class="st-pw-link-btn st-pw-gp-auto-all-samename" title="按同名创建并保存所有分组">一键全建</button>
                            <button type="button" class="st-pw-gp-samename-toggle" aria-label="收起同名建议" aria-expanded="true" aria-controls="st_pw_gp_samename_chips">
                              <i class="fa-solid fa-chevron-up" aria-hidden="true"></i>
                            </button>
                          </div>
                        </div>
                        <div id="st_pw_gp_samename_chips" class="st-pw-gp-samename-chips ${L.length>4?"is-two-rows":""}">
                          ${L.map(I=>`
                                <button type="button" class="st-pw-filter-pill st-pw-gp-samename-chip" data-samename="${y(I.name)}" title="填入组名「${y(I.name)}」并自动勾选这 ${I.members.length} 个同名 User">
                                  ${P(I.name)} (${I.members.length})
                                </button>
                              `).join("")}
                        </div>
                      </div>
                    `:""}
              </div>
            `:""}

        ${h?"":`
              <div class="st-pw-gp-search-row">
                <div class="st-pw-gp-search-input-wrap">
                  <i class="fa-solid fa-magnifying-glass st-pw-gp-search-icon"></i>
                  <input type="text" id="st_pw_gp_search" class="text_pole st-pw-gp-search-input st-pw-themed-search" aria-label="搜索成员" placeholder="搜索成员名称、分组或标签…" autocomplete="off" />
                  <button type="button" class="st-pw-gp-search-clear st-pw-hidden" title="清空搜索">×</button>
                </div>
              </div>

              <div class="st-pw-gp-toolbar-row">
                <div class="st-pw-group-tabs st-pw-gp-tabs">
                  <button type="button" class="st-pw-filter-pill active" data-gp-tab="all">全部 ${b.length}</button>
                  <button type="button" class="st-pw-filter-pill" data-gp-tab="checked">已选 <span class="st-pw-gp-tab-checked-num">${p.size}</span></button>
                  <button type="button" class="st-pw-filter-pill" data-gp-tab="ungrouped">未分组 ${H}</button>
                  <button type="button" class="st-pw-filter-pill" data-gp-tab="fav">收藏 ${Q}</button>
                </div>
                <button type="button" class="st-pw-link-btn st-pw-gp-select-visible" aria-pressed="false" title="只操作当前筛选结果">全选</button>
              </div>
            `}
      </div>

      ${h?"":'<div class="st-pw-gp-list"></div>'}
      </div>

      <div class="st-pw-gp-footer">
        ${h?`
              <button type="button" class="st-pw-link-btn st-pw-gp-switch-members" title="展开成员列表，顺便批量勾选或移出组内 User">
                <i class="fa-solid fa-user-plus"></i> 顺便增减组内 User (${p.size})
              </button>
            `:`<span class="st-pw-gp-selected-summary">已选 <strong class="st-pw-gp-count-num">${p.size}</strong> 人</span>`}
        <div class="st-pw-gp-footer-btns">
          <button type="button" class="menu_button st-pw-gp-cancel-btn">取消</button>
          <button type="button" class="menu_button st-pw-primary-btn st-pw-gp-confirm-btn"></button>
        </div>
      </div>
    </div>
  `;const D=O.querySelector(".st-pw-gp-list"),B=O.querySelector("#st_pw_gp_parent_select"),Y=O.querySelector("#st_pw_gp_custom_parent"),$t=O.querySelector(".st-pw-gp-quick-new-parent"),at=O.querySelector("#st_pw_gp_group_name"),lt=O.querySelector(".st-pw-gp-name-err"),M=O.querySelector("#st_pw_gp_search"),X=O.querySelector(".st-pw-gp-search-clear"),st=O.querySelector(".st-pw-gp-confirm-btn"),z=O.querySelector(".st-pw-gp-select-visible"),rt=O.querySelector(".st-pw-gp-polished"),mt=O.querySelector(".st-pw-gp-parent-trigger"),dt=O.querySelector(".st-pw-gp-parent-options"),yt=dt?.querySelector("input"),Ft=[...dt?.querySelectorAll("[data-pw-parent-value]")||[]],Vt=O.querySelector(".st-pw-gp-samename-toggle"),Ue=O.querySelector(".st-pw-gp-samename-chips");function cs(){if(!(!mt||!B)){mt.querySelector("span").textContent=B.selectedOptions[0]?.textContent||T[0].label;for(const I of Ft)I.setAttribute("aria-pressed",String(I.dataset.pwParentValue===B.value))}}function oe(I){if(!(!dt||!mt)&&(dt.hidden=!I,mt.setAttribute("aria-expanded",String(I)),I&&yt)){const N=mt.closest(".st-pw-gp-parent-row").getBoundingClientRect(),V=mt.getBoundingClientRect(),pt=rt.querySelector(".st-pw-gp-main").getBoundingClientRect().bottom,ut=V.bottom+5;dt.style.setProperty("--pw-gp-choices-top",ut-N.top+"px"),dt.style.setProperty("--pw-gp-choices-room",Math.max(82,pt-ut-6)+"px"),yt.value="",yt.dispatchEvent(new Event("input"))}}mt?.addEventListener("click",()=>oe(dt.hidden)),dt?.addEventListener("keydown",I=>{I.key!=="Escape"||I.isComposing||(I.preventDefault(),I.stopPropagation(),oe(!1),mt.focus({preventScroll:!0}))}),rt?.addEventListener("click",I=>{dt&&!dt.hidden&&!I.target.closest(".st-pw-gp-parent-row")&&oe(!1)}),Kt(yt,()=>{const I=yt.value.trim().toLowerCase();let N=!1;for(const V of Ft)V.hidden=!V.textContent.toLowerCase().includes(I),V.hidden||(N=!0);dt.querySelector('[role="status"]').hidden=N,dt.querySelector(".st-pw-gp-parent-matches").scrollTop=0});for(const I of Ft)I.addEventListener("click",()=>{B.value=I.dataset.pwParentValue,oe(!1),B.dispatchEvent(new Event("change"))});Vt?.addEventListener("click",()=>{if(!Ue)return;const I=Ue.hidden=!Ue.hidden;Vt.setAttribute("aria-expanded",String(!I)),Vt.setAttribute("aria-label",I?"展开同名建议":"收起同名建议")}),B?.addEventListener("change",()=>{const I=B.value==="__custom_parent__";Y?.classList.toggle("st-pw-hidden",!I),Y?.classList.remove("st-pw-input-invalid"),lt?.classList.add("st-pw-hidden"),cs(),I?Y?.focus():at&&(at.placeholder=B.value?`在「${B.value}」下输入子分组名称…`:"输入分组名称（支持 大类/子组）")}),$t?.addEventListener("click",()=>{B&&(B.value="__custom_parent__",oe(!1),B.dispatchEvent(new Event("change")))}),Y?.addEventListener("input",()=>{Y.classList.remove("st-pw-input-invalid"),lt?.classList.add("st-pw-hidden")}),Y?.addEventListener("keydown",I=>{I.key==="Enter"&&(I.preventDefault(),at&&!at.value.trim()?at.focus():st?.click())}),O.querySelectorAll(".st-pw-gp-samename-chip[data-samename]").forEach(I=>{I.addEventListener("click",()=>{const N=I.getAttribute("data-samename")||"";if(!N)return;const V=L.find(pt=>pt.keyLower===N.toLowerCase());if(at&&(at.value=N,at.classList.remove("st-pw-input-invalid"),lt?.classList.add("st-pw-hidden")),V){p.clear();for(const pt of V.members)p.add(pt.avatarId);Jt()}})}),O.querySelector(".st-pw-gp-auto-all-samename")?.addEventListener("click",()=>{d.autoGroupSameName=!0;const{groupCount:I,memberCount:N}=js(b),V=document.querySelector("#st_pw_auto_group_samename");V&&(V.checked=!0),Nt(),F(),I>0&&globalThis.toastr?.success?.(`已按同名自动创建/归并 ${I} 个分组（共整理 ${N} 个同名 User）`)}),O.querySelector(".st-pw-gp-switch-members")?.addEventListener("click",()=>{It({mode:"edit_group",targetName:u,draftParent:B?B.value:"",draftCustomParent:Y?Y.value:"",draftGroupName:at?at.value:$,onSaved:l})});function je(){if(B?.value==="__custom_parent__"&&!String(Y?.value||"").replaceAll("/","·").trim())return lt&&(lt.textContent="请先输入新上级大类名称（若不需要大类，可将下拉框切回「无」）",lt.classList.remove("st-pw-hidden")),Y?.classList.add("st-pw-input-invalid"),Y?.focus(),globalThis.toastr?.warning?.("请先输入新上级大类名称"),null;const I=String(at?.value||"").trim();if(!I)return lt&&(lt.textContent="请先填写分组名称",lt.classList.remove("st-pw-hidden")),at?.classList.add("st-pw-input-invalid"),at?.focus(),globalThis.toastr?.warning?.("请先输入分组名称"),null;let N="";B&&(B.value==="__custom_parent__"?N=String(Y?.value||"").replaceAll("/","·").trim():N=String(B.value||"").trim());const V=N?`${N}/${I.replaceAll("/","·").trim()}`:I;return Lt(V)||null}function ds(){const I=f.trim().toLowerCase();return b.filter(N=>A==="checked"&&!p.has(N.avatarId)||A==="ungrouped"&&nt(N.meta).length>0||A==="fav"&&!N.meta.favorite?!1:wt(N,I))}function Oe(){const I=p.size;if(z){const N=q.length>0&&q.every(V=>p.has(V));z.disabled=!q.length,z.textContent=N?"取消全选":"全选",z.setAttribute("aria-pressed",String(N))}O.querySelectorAll(".st-pw-gp-count-num, .st-pw-gp-tab-checked-num").forEach(N=>{N.textContent=String(I)}),O.querySelectorAll("[data-gp-tab]").forEach(N=>{N.classList.toggle("active",N.getAttribute("data-gp-tab")===A)}),st&&(w?st.innerHTML=I>0?`创建分组（${I} 人）`:"创建空分组":h?st.innerHTML='<i class="fa-solid fa-check"></i> 保存修改':S?st.innerHTML=`<i class="fa-solid fa-check"></i> 保存修改 (${I})`:st.innerHTML=`<i class="fa-solid fa-check"></i> 保存成员 (${I})`)}function Jt(){const I=D?ds():[];if(q=I.map(N=>N.avatarId),Oe(),!!D){if(I.length===0){D.innerHTML=`<div class="st-pw-empty-state">${f.trim()?"没有匹配当前搜索词的 User，试试换个关键词":A==="checked"?"暂未勾选任何 User，切回「全部」点击任意行即可多选":"当前筛选下暂无 User"}</div>`;return}D.innerHTML=I.map(N=>{const V=p.has(N.avatarId),pt=Ct(N.avatarId),ut=nt(N.meta),_t=S&&u?ut.filter(ke=>ke!==u):ut,Ut=_t.slice(0,2),jt=_t.length-Ut.length,ne=Ut.map(ke=>`<span class="st-pw-tiny-tag">${S?`也在:${P(ke)}`:P(ke)}</span>`).join("")+(jt>0?`<span class="st-pw-tiny-tag" title="${y(_t.join(" / "))}">+${jt}组</span>`:""),Qt=N.meta.boundCharacters?.length||0,Se=[];return Se.push(N.lorebook?`<span class="st-pw-item-book">${P(N.lorebook)}</span>`:'<span class="st-pw-muted">未绑书</span>'),Qt>0&&Se.push(`<span>· 绑${Qt}卡${Qt===1?`(${P(N.meta.boundCharacters[0])})`:""}</span>`),N.meta.tags?.length&&Se.push(`<span class="st-pw-muted">· #${P(N.meta.tags.slice(0,2).join(" #"))}</span>`),`
          <div class="st-pw-gp-item ${V?"is-checked":""}" data-avatar-id="${y(N.avatarId)}">
            <input type="checkbox" class="st-pw-gp-check" data-avatar-id="${y(N.avatarId)}" ${V?"checked":""} aria-label="勾选 ${y(N.name)}" />
            <img class="st-pw-item-avatar st-pw-gp-avatar b-loaded loaded" src="${y(N.avatarUrl)}" data-real-src="${y(N.avatarUrl)}" data-no-lazy="1" data-loaded="true" data-avatar-id="${y(N.avatarId)}" data-fallback-src="${y(pt)}" decoding="async" alt="" />
            <div class="st-pw-item-main">
              <div class="st-pw-item-title-line">
                <span class="st-pw-item-name">${P(N.name)}</span>
                ${N.isActive?'<span class="st-pw-tiny-tag">当前</span>':""}
                ${ne}
              </div>
              <div class="st-pw-item-sub-line">
                ${Se.join(" ")}
              </div>
            </div>
          </div>
        `}).join(""),xt(D)}}function ma(I,N,V=!1){if(!I||!D)return;const pt=typeof N=="boolean"?N:!p.has(I);if(V&&x&&x!==I){const ut=q.indexOf(x),_t=q.indexOf(I);if(ut!==-1&&_t!==-1){const[Ut,jt]=ut<_t?[ut,_t]:[_t,ut];for(let ne=Ut;ne<=jt;ne++){const Qt=q[ne];pt?p.add(Qt):p.delete(Qt)}}else pt?p.add(I):p.delete(I)}else pt?p.add(I):p.delete(I);if(x=I,A==="checked"&&!pt){const ut=D.scrollTop;Jt(),D.scrollTop=ut;return}D.querySelectorAll(".st-pw-gp-item").forEach(ut=>{const _t=ut.getAttribute("data-avatar-id"),Ut=p.has(_t);ut.classList.toggle("is-checked",Ut);const jt=ut.querySelector(".st-pw-gp-check");jt&&jt.checked!==Ut&&(jt.checked=Ut)}),Oe()}const Nt=()=>{O.classList.add("st-pw-hidden")};O.querySelector(".st-pw-gp-close-btn")?.addEventListener("click",Nt),O.querySelector(".st-pw-gp-cancel-btn")?.addEventListener("click",Nt),at?.addEventListener("input",()=>{lt?.classList.add("st-pw-hidden"),at.classList.remove("st-pw-input-invalid")}),at?.addEventListener("keydown",I=>{I.isComposing||I.keyCode===229||I.key==="Enter"&&(I.preventDefault(),w&&p.size===0&&M?M.focus():st?.click())}),Kt(M,I=>{f=I,X?.classList.toggle("st-pw-hidden",!f),D&&(D.scrollTop=0),Jt()}),X?.addEventListener("click",()=>{M&&(M.value="",M.dispatchEvent(new Event("input")),M.focus())}),O.querySelectorAll("[data-gp-tab]").forEach(I=>{I.addEventListener("click",()=>{const N=I.getAttribute("data-gp-tab")||"all";A!==N&&(A=N,D&&(D.scrollTop=0),Jt())})}),z?.addEventListener("click",()=>{const I=q.length>0&&q.every(N=>p.has(N));for(const N of q)I?p.delete(N):p.add(N);if(A==="checked"&&I){Jt();return}D?.querySelectorAll(".st-pw-gp-item").forEach(N=>{const V=p.has(N.dataset.avatarId);N.classList.toggle("is-checked",V);const pt=N.querySelector(".st-pw-gp-check");pt&&(pt.checked=V)}),Oe()}),D?.addEventListener("click",I=>{const N=I.target.closest(".st-pw-gp-item");if(!N)return;const V=N.getAttribute("data-avatar-id");V&&(I.target.classList.contains("st-pw-gp-check")?ma(V,I.target.checked,!!I.shiftKey):(I.preventDefault(),ma(V,!p.has(V),!!I.shiftKey)))}),st?.addEventListener("click",async()=>{if(w){const I=je();if(!I)return;d.groups.includes(I)||d.groups.push(I);for(const V of p)Yt(it(V),I);const N=ot(I);if(Array.isArray(d.excludedAutoSameNames)){const V=new Set([I.toLowerCase(),(N.child||N.fullName).toLowerCase()]);d.excludedAutoSameNames=d.excludedAutoSameNames.filter(pt=>!V.has(String(pt||"").trim().toLowerCase()))}o.batchAssignTarget=null,N.isSubgroup&&o.collapsedSections.delete(`gparent:${N.parent}`),o.collapsedSections.delete(`group:${I}`),vt(),W(),R(),Nt(),F(),l?.(I,[...p]),globalThis.toastr?.success?.(p.size>0?`已创建分组「${I}」并加入 ${p.size} 个 User`:`已创建分组「${I}」`);return}if(h&&u){const I=je();if(!I)return;if(I===u){Nt();return}He(new Map([[u,I]]));const N=ot(I);o.batchAssignTarget=null,vt(),W(),R(),Nt(),F(),l?.(I,[...p]),globalThis.toastr?.success?.(!_.isSubgroup&&N.isSubgroup?`已将「${u}」归入大类「${N.parent}」`:_.isSubgroup&&!N.isSubgroup?`已将「${I}」移出大类，恢复为一级分组`:`已更新分组为「${I}」`);return}if(S&&u){const I=je();if(!I)return;I!==u?He(new Map([[u,I]])):d.groups.includes(I)||d.groups.push(I);for(const V of b){const pt=it(V.avatarId),ut=c.has(V.avatarId);p.has(V.avatarId)?Yt(pt,I):(I===u||ut)&&pe(pt,I)}const N=ot(I);o.batchAssignTarget=null,N.isSubgroup&&o.collapsedSections.delete(`gparent:${N.parent}`),o.collapsedSections.delete(`group:${I}`),vt(),W(),R(),Nt(),F(),l?.(I,[...p]),globalThis.toastr?.success?.(`已保存分组「${I}」（共 ${p.size} 人）`);return}if(C&&u){st.disabled=!0;for(const I of b){const N=c.has(I.avatarId),V=p.has(I.avatarId);!N&&V?await Tt(I.avatarId,u,{skipRefresh:!0}):N&&!V&&await ee(I.avatarId,u,{skipRefresh:!0})}o.batchAssignTarget=null,o.collapsedSections.delete(`char:${u}`),vt(),W(),R(),Nt(),F(),l?.(u,[...p]),globalThis.toastr?.success?.(`已更新角色「${u}」绑定的 User（共 ${p.size} 人）`)}}),Jt(),requestAnimationFrame(()=>{if(!(!rt?.isConnected||O.classList.contains("st-pw-hidden"))){if(matchMedia("(pointer: coarse)").matches){rt.querySelector(".st-pw-gp-close-btn")?.focus({preventScroll:!0});return}Z&&Y?Y.focus({preventScroll:!0}):(w||h)&&at?at.focus({preventScroll:!0}):M&&M.focus({preventScroll:!0})}})}function Xs(t){const e=String(t||"").trim();if(!e)return;const a=et(),{customGroups:s}=zt(a),n=new Map;for(const v of s){const _=ot(v.name);_.isSubgroup&&n.set(_.parent,(n.get(_.parent)||0)+1)}const r=s.filter(v=>{const _=ot(v.name);return _.isSubgroup&&_.parent===e}),i=s.filter(v=>!ot(v.name).isSubgroup&&v.name!==e&&!(n.get(v.name)>0)),l=[...r.map(v=>({fullName:v.name,displayName:ot(v.name).child,memberCount:v.members.length,wasChild:!0})),...i.map(v=>({fullName:v.name,displayName:v.name,memberCount:v.members.length,wasChild:!1}))],d=new Set(r.map(v=>v.name));let b=document.querySelector("#st_pw_group_member_modal");b||(b=document.createElement("div"),b.id="st_pw_group_member_modal",b.className="st-pw-modal-backdrop st-pw-group-picker-backdrop",document.body.appendChild(b)),Gt(b),b.classList.remove("st-pw-hidden");const u=`编辑大类文件夹「${e}」`;b.innerHTML=`
    <div class="st-pw-group-picker-dialog" role="dialog" aria-modal="true" aria-label="${y(u)}">
      <div class="st-pw-modal-header">
        <div class="st-pw-header-left">
          <span class="st-pw-modal-title">${P(u)}</span>
        </div>
        <div class="st-pw-modal-header-actions">
          <button type="button" class="menu_button st-pw-mini-btn st-pw-gp-close-btn" title="关闭"><i class="fa-solid fa-xmark"></i> 关闭</button>
        </div>
      </div>

      <div class="st-pw-gp-controls">
        <div class="st-pw-gp-name-wrap">
          <div class="st-pw-gp-field-head">
            <span class="st-pw-gp-field-label">大类文件夹名称</span>
          </div>
          <input type="text" id="st_pw_parent_edit_name" class="text_pole st-pw-gp-name-input" value="${y(e)}" placeholder="输入大类名称…" autocomplete="off" />
          <div class="st-pw-gp-name-err st-pw-hidden">请先填写大类名称</div>
        </div>
        <div class="st-pw-gp-subhint">
          勾选下方已有独立分组可一键并入此大类；取消勾选现有子分组可将其移回一级独立分组。
        </div>
      </div>

      <div class="st-pw-gp-list">
        ${l.length===0?'<div class="st-pw-empty-state">暂无可调整的子分组或独立分组</div>':l.map(v=>{const _=d.has(v.fullName);return`
                    <div class="st-pw-gp-item ${_?"is-checked":""}" data-folder-name="${y(v.fullName)}">
                      <input type="checkbox" class="st-pw-gp-check" data-folder-name="${y(v.fullName)}" ${_?"checked":""} />
                      <div class="st-pw-item-main">
                        <div class="st-pw-item-title-line">
                          <i class="fa-${v.wasChild?"solid fa-folder-tree":"regular fa-folder"}" style="opacity:0.8;"></i>
                          <span class="st-pw-item-name">${P(v.displayName)}</span>
                          <span class="st-pw-tiny-tag">${v.memberCount} 人</span>
                          <span class="st-pw-tiny-tag">${v.wasChild?"当前子组":"独立分组"}</span>
                        </div>
                      </div>
                    </div>
                  `}).join("")}
      </div>

      <div class="st-pw-gp-footer">
        <span class="st-pw-gp-selected-summary">归入此大类：<strong class="st-pw-gp-count-num">${d.size}</strong> 个子分组</span>
        <div class="st-pw-gp-footer-btns">
          <button type="button" class="menu_button st-pw-gp-cancel-btn">取消</button>
          <button type="button" class="menu_button st-pw-primary-btn st-pw-gp-confirm-btn"><i class="fa-solid fa-check"></i> 保存修改</button>
        </div>
      </div>
    </div>
  `;const m=()=>b.classList.add("st-pw-hidden");b.querySelector(".st-pw-gp-close-btn")?.addEventListener("click",m),b.querySelector(".st-pw-gp-cancel-btn")?.addEventListener("click",m);const w=b.querySelector("#st_pw_parent_edit_name"),S=b.querySelector(".st-pw-gp-name-err"),h=b.querySelector(".st-pw-gp-list"),C=b.querySelector(".st-pw-gp-count-num");w?.addEventListener("input",()=>{w.classList.remove("st-pw-input-invalid"),S?.classList.add("st-pw-hidden")}),h?.addEventListener("click",v=>{const _=v.target.closest(".st-pw-gp-item");if(!_)return;const E=_.getAttribute("data-folder-name");if(!E)return;const g=v.target.classList.contains("st-pw-gp-check")?v.target.checked:!d.has(E);v.target.classList.contains("st-pw-gp-check")||v.preventDefault(),g?d.add(E):d.delete(E),_.classList.toggle("is-checked",g);const k=_.querySelector(".st-pw-gp-check");k&&(k.checked=g),C&&(C.textContent=String(d.size))}),b.querySelector(".st-pw-gp-confirm-btn")?.addEventListener("click",()=>{const v=String(w?.value||"").replaceAll("/","·").trim();if(!v){S?.classList.remove("st-pw-hidden"),w?.classList.add("st-pw-input-invalid"),w?.focus(),globalThis.toastr?.warning?.("请填写大类名称");return}const _=new Map;if(v!==e){const E=K();((E.groups||[]).includes(e)||Object.values(E.profiles||{}).some(g=>nt(g).includes(e)))&&_.set(e,v)}for(const E of l){const g=d.has(E.fullName);if(E.wasChild){const k=g?`${v}/${E.displayName}`:E.displayName;k!==E.fullName&&_.set(E.fullName,k)}else g&&_.set(E.fullName,`${v}/${E.displayName}`)}_.size>0&&He(_),o.activeFilter===`gparent:${e}`&&(o.activeFilter=d.size>0?`gparent:${v}`:"all"),o.collapsedSections.delete(`gparent:${v}`),vt(),W(),R(),m(),F(),globalThis.toastr?.success?.(`已保存大类「${v}」（共 ${d.size} 个子分组）`)}),requestAnimationFrame(()=>{w?.focus({preventScroll:!0})})}function Mt(t,e,a="",s=Ot(t)){return`
    <button type="button" class="st-pw-right-block-toggle" data-block-id="${y(t)}" aria-expanded="${!s}" title="点击折叠或展开此栏">
      <i class="fa-solid fa-chevron-${s?"right":"down"} st-pw-folder-arrow"></i>
      <span class="st-pw-block-title">${P(e)}</span>
      ${s&&a?`<span class="st-pw-block-summary-pill">${P(a)}</span>`:""}
    </button>
  `}function Xa(t,e,a="",s=!1){const n=Array.isArray(t?.meta?.boundCharacters)?t.meta.boundCharacters:[],r=String(a||"").toLowerCase(),i=[...n].sort((m,w)=>{const S=r&&m.toLowerCase()===r,h=r&&w.toLowerCase()===r;return S!==h?S?-1:1:0}),l=i.length,d=o.expandedBoundCharsForAvatar.has(t.avatarId),b=l>We&&!d,u=b?i.slice(0,We):i;return`
    <div class="st-pw-char-chips-row">
      ${l===0?'<span class="st-pw-muted" style="font-size:0.82rem;">未绑定角色</span>':u.map(m=>`
                  <span class="st-pw-char-chip">
                    <span class="st-pw-char-chip-jump" data-char="${y(m)}" title="点击在左侧筛选该角色组下的所有 User">${P(m)}</span>
                    <button type="button" class="st-pw-chip-remove" data-char="${y(m)}" title="移出该角色组">×</button>
                  </span>
                `).join("")}
      ${l>We?`
            <button type="button" class="menu_button st-pw-mini-btn st-pw-toggle-all-bound-chars" data-avatar-id="${y(t.avatarId)}">
              ${b?`展开全部 ${l} 个 ▾`:`收起 (${l}) ▴`}
            </button>
          `:""}
      ${l>=2?`
            <button type="button" class="menu_button st-pw-mini-btn st-pw-clear-persona-chars-btn" data-avatar-id="${y(t.avatarId)}" title="一键清空此 User 绑定的全部角色卡">
              清空绑定 (${l})
            </button>
          `:""}
      ${s?`<button type="button" class="st-pw-pick-detail-character st-pw-picker-trigger" aria-label="选择角色卡加入该角色组"><span>+ 选择角色卡加入该角色组</span><i class="fa-solid fa-chevron-down" aria-hidden="true"></i></button>
        <template class="st-pw-detail-character-options">
          ${e.map(m=>`<option value="${y(m.name)}">${P(m.name)}</option>`).join("")}
          <option value="__custom__">手动输入角色名…</option>
        </template>`:`<select id="st_pw_bind_char_select" class="text_pole st-pw-char-add-select">
        <option value="">+ 选择角色卡加入该角色组…</option>
        ${e.map(m=>`<option value="${y(m.name)}">${P(m.name)}</option>`).join("")}
        <option value="__custom__">手动输入角色名…</option>
      </select>`}
    </div>
  `}function ts(t,e=Ot("right:stats"),a=!1){const s=kt(t.avatarId),n=`${s.charCount}角 · ${s.chatCount}档 · ${ze(s.durationMs)}`;return`
    <div class="st-pw-block ${e?"is-block-collapsed":""}">
      <div class="st-pw-block-header">
        ${Mt("right:stats","使用足迹统计",n,e)}
        <div class="st-pw-inline-header-btns">

          ${!a&&!e&&s.byCharacter.length>0?`
                <button type="button" class="menu_button st-pw-mini-btn st-pw-toggle-stats-detail-btn">
                  ${o.showStatsDetail?"收起明细":"角色明细"}
                </button>
              `:""}
          ${!e&&(s.chatCount>0||s.durationMs>0)?`
                <button type="button" class="menu_button st-pw-mini-btn st-pw-reset-user-stats-btn" title="清空此 User 的使用统计记录">
                  重置
                </button>
              `:""}
        </div>
      </div>

      ${e?"":`
            <div class="st-pw-stats-metrics-row">
              <div class="st-pw-stat-cell">
                <span class="st-pw-stat-label">聊过角色卡</span>
                <strong class="st-pw-stat-val">${s.charCount} <small>个</small></strong>
              </div>
              <div class="st-pw-stat-cell">
                <span class="st-pw-stat-label">聊天档数</span>
                <strong class="st-pw-stat-val">${s.chatCount} <small>个档</small></strong>
              </div>
              <div class="st-pw-stat-cell">
                <span class="st-pw-stat-label">互动消息</span>
                <strong class="st-pw-stat-val">${s.totalMsgs} <small>条</small></strong>
              </div>
              <div class="st-pw-stat-cell">
                <span class="st-pw-stat-label">累计聊天时长</span>
                <strong class="st-pw-stat-val">${P(Ge(s.durationMs))}</strong>
              </div>
            </div>

            ${!a&&o.showStatsDetail&&s.byCharacter.length>0?`
                  <div class="st-pw-compact-rows">
                    ${s.byCharacter.map(r=>`
                          <div class="st-pw-compact-row">
                            <span class="st-pw-row-main-text"><strong>${P(r.charName)}</strong></span>
                            <span class="st-pw-muted" style="font-size:0.8rem;">${r.chatCount} 个档 · ${r.userMsgs+r.aiMsgs} 条消息 · ${P(Ge(r.durationMs))}</span>
                          </div>
                        `).join("")}
                  </div>
                `:""}
          `}
    </div>
  `}function es(t,e=Ot("right:presets")){const a=t.meta,s=Array.isArray(a.presets)?a.presets:[];return`
    <div class="st-pw-block ${e?"is-block-collapsed":""}">
      <div class="st-pw-block-header">
        ${Mt("right:presets","变体与状态快照",`${s.length} 套快照`,e)}
        ${e?"":`        <div class="st-pw-inline-header-btns">
          <button type="button" class="menu_button st-pw-mini-btn st-pw-save-preset-btn" title="将当前人设描述、主世界书及条目开关、附加书与随身设定保存为一套状态快照">
            + 存快照
          </button>
          <button type="button" class="menu_button st-pw-mini-btn st-pw-clone-variant-btn" title="完整克隆此 User（连带头像、描述、世界书、随身设定、所属角色组/自定义组及快照）">
            <i class="fa-solid fa-copy"></i> 克隆变体
          </button>
        </div>`}
      </div>
      ${e?"":s.length===0?'<div class="st-pw-muted-hint">可保存多套「人设描述 + 主世界书条目开关 + 附加书 + 随身设定」状态快照（如日常态/战斗态/IF线）。</div>':`
              <div class="st-pw-compact-rows">
                ${s.map(n=>{const r=a.activePresetId===n.id,i=Array.isArray(n.extraWorldbooks)?n.extraWorldbooks.filter(u=>u.enabled).length:0,l=Array.isArray(n.traits)?n.traits.filter(u=>u.enabled).length:0,d=n.primaryEntryStates&&typeof n.primaryEntryStates=="object"?Object.values(n.primaryEntryStates).filter(u=>u&&!u.disable).length:null,b=[n.lorebook?`${n.lorebook}${d!==null?`(${d}条开)`:""}`:"无主书"];return i&&b.push(`+${i}书`),l&&b.push(`${l}设定`),b.push(`${String(n.description||"").length}字`),`
                      <div class="st-pw-compact-row ${r?"is-active-preset":""}" data-preset-id="${y(n.id)}">
                        <span class="st-pw-mode-tag ${r?"is-constant":"is-keyword"} st-pw-apply-preset-btn" data-preset-id="${y(n.id)}" title="点击切换到此状态快照">
                          <span class="st-pw-dot"></span>${r?"当前快照":"快照"}
                        </span>
                        <span class="st-pw-row-main-text st-pw-apply-preset-btn" data-preset-id="${y(n.id)}" title="点击切换到此状态快照">
                          <strong>${P(n.name)}</strong>
                          <small class="st-pw-muted"> · ${P(b.join(" · "))}</small>
                        </span>
                        <button type="button" class="menu_button st-pw-mini-btn st-pw-apply-preset-btn" data-preset-id="${y(n.id)}" title="一键恢复此快照的描述、世界书条目开关与随身设定">
                          切换
                        </button>
                        <button type="button" class="menu_button st-pw-mini-btn st-pw-overwrite-preset-btn" data-preset-id="${y(n.id)}" title="用当前最新状态覆盖更新此快照">
                          更新
                        </button>
                        <button type="button" class="menu_button st-pw-mini-btn st-pw-preset-to-variant-btn" data-preset-id="${y(n.id)}" title="将此快照直接派生为一个新的独立 User 人设">
                          派生User
                        </button>
                        <button type="button" class="st-pw-icon-btn st-pw-delete-preset-btn" data-preset-id="${y(n.id)}" title="删除此快照">
                          <i class="fa-solid fa-xmark"></i>
                        </button>
                      </div>
                    `}).join("")}
              </div>
            `}
    </div>
  `}function as(t){return(t||[]).map(e=>`<span class="st-pw-persona-tag-chip">
    <span>${P(e)}</span><button type="button" class="st-pw-remove-persona-tag" data-tag="${y(e)}"
      aria-label="${y("移除标签 "+e)}">×</button></span>`).join("")}function tr(t,e,a,s,n,r=!1,i=!1){const l=t.meta,d=['<option value="">— 未绑定 —</option>',...e.map(j=>`<option value="${y(j)}" ${t.lorebook===j?"selected":""}>${P(j)}</option>`)].join(""),b=s&&l.boundCharacters.some(j=>j.toLowerCase()===s.toLowerCase()),u=a.filter(j=>!l.boundCharacters.some(D=>D.toLowerCase()===j.name.toLowerCase())),m=j=>i?!o.wardrobeExpandedBlocks?.has(j):Ot(j),w=m("right:binding"),S=m("right:worldbooks"),h=m("right:traits"),C=Ot("right:desc"),v=l.extraWorldbooks.filter(j=>j.enabled).length,_=l.traits.filter(j=>j.enabled).length,E=i&&o.wardrobeDraft?.id===t.avatarId?o.wardrobeDraft:null,g=!!E?.noteTab,k=E?.desc??t.description??"",$=E?.note??l.note??"",L=`<section class="st-pw-profile-editor" data-persona="${y(t.avatarId)}">
    <div class="st-pw-profile-editor-top">
      <div class="st-pw-editor-tabs" role="group" aria-label="编辑内容">
        <button type="button" data-st-pw-editor-tab="description" aria-pressed="${!g}">人设描述</button>
        <button type="button" data-st-pw-editor-tab="note" aria-pressed="${g}">私密备注</button>
      </div>
      <button type="button" id="st_pw_save_base_desc_btn" class="menu_button st-pw-mini-btn">保存</button>
    </div>
    <textarea id="st_pw_base_description" class="text_pole" rows="6" aria-label="人设描述" placeholder="发送给 AI 的基础人设描述…" ${g?"hidden":""}>${P(k)}</textarea>
    <textarea id="st_pw_private_note" class="text_pole" rows="6" aria-label="私密备注" placeholder="仅自己可见，不发给 AI…" ${g?"":"hidden"}>${P($)}</textarea>
  </section>`,c=i?kt(t.avatarId):null,p=`<img class="st-pw-detail-avatar b-loaded loaded" src="${y(t.avatarUrl)}" data-real-src="${y(t.avatarUrl)}" data-no-lazy="1" data-loaded="true" data-avatar-id="${y(t.avatarId)}" data-fallback-src="${y(Ct(t.avatarId))}" decoding="async" alt="" />`,f=`<button type="button" class="st-pw-rename-persona-btn${i?" st-pw-quiet-icon":" menu_button"}"
    aria-label="重命名人设" title="重命名人设"><i class="fa-solid fa-pencil" aria-hidden="true"></i></button>`,A=t.isActive||t.avatarId==="user-default.png"||t.avatarId.startsWith("luker_dedicated__"),x=(j,D,B,Y="")=>`<button type="button" class="${j}" ${Y}>
    <i class="fa-solid fa-${D}" aria-hidden="true"></i><span>${B}</span></button>`,q=x("st-pw-change-avatar-btn","camera","更换头像",`data-avatar-id="${y(t.avatarId)}"`),O=i&&r?ha({kind:"persona",id:t.avatarId}):null,U=Array.isArray(O?.images)&&O.images.length?`${O.enabled?"已开启":"未开启"} · ${O.images.length} 张`:"添加轮换头像",H=r?x("st-pw-avatar-rotation-btn","images","头像轮换",i?`title="${U}" aria-description="${U}"`:""):"",Q=x("st-pw-export-persona-btn","file-export","导出人设",`data-avatar-id="${y(t.avatarId)}"`)+x("st-pw-copy-persona-file","clipboard","复制文件名",`data-avatar-id="${y(t.avatarId)}"`)+x("st-pw-delete-persona-btn st-pw-danger","trash-can","删除人设",`data-avatar-id="${y(t.avatarId)}" ${A?'disabled title="当前使用中或受保护的人设不可删除"':""}`),Z=t.isActive?'<span class="st-pw-current-pill">当前使用中</span>':`<button type="button" class="menu_button st-pw-primary-btn st-pw-detail-switch-btn" data-avatar-id="${y(t.avatarId)}">切换为此 User</button>`,T=`
    <div class="st-pw-profile-top">
      <div class="st-pw-persona-detail-nav">
        <button type="button" class="st-pw-detail-back"><i class="fa-solid fa-chevron-left" aria-hidden="true"></i> 人设衣柜</button>
        ${ve("更多人设操作",q+Q)}
      </div>
      <section class="st-pw-profile-hero">
        <div class="st-pw-avatar-stack">
          <button type="button" class="st-pw-change-avatar-btn st-pw-avatar-trigger st-pw-hero-avatar"
            data-avatar-id="${y(t.avatarId)}" aria-label="点击头像更换头像">
            ${p}<span class="st-pw-camera-mark" aria-hidden="true"><i class="fa-solid fa-camera"></i></span>
          </button>
          ${H}
        </div>
        <div class="st-pw-hero-info">
          <div class="st-pw-detail-name"><strong>${P(t.name)}</strong>${f}</div>
          <div class="st-pw-hero-statline">已绑 ${l.boundCharacters.length} 卡 · ${c?.charCount??0}角 / ${c?.chatCount??0}档</div>
          <div class="st-pw-hero-chips">
            ${ca(t,n,!0)}
            <div class="st-pw-persona-tag-list">${as(l.tags)}</div>
            <button type="button" class="st-pw-persona-add st-pw-persona-add-tag" aria-expanded="false">+ 标签</button>
          </div>
        </div>
        <input type="text" class="st-pw-persona-tag-input text_pole" hidden aria-label="添加标签" autocomplete="off"
          placeholder="输入标签，逗号分隔，如：古风，现代" />
        <div class="st-pw-hero-switch">${Z}</div>
      </section>
    </div>`;return`
    ${i?T:`
      <div class="st-pw-detail-top">
        <div class="st-pw-detail-user-row">
          ${p}
          <div class="st-pw-detail-user-info">
            <div class="st-pw-detail-name-line">
              <span class="st-pw-detail-name"><strong>${P(t.name)}</strong>${f}</span>
              <span class="st-pw-mono-id">${P(t.avatarId)}</span>
              ${q}${H}${Q}
            </div>
            <div class="st-pw-detail-meta-inputs">
              <input type="text" id="st_pw_detail_tags" class="text_pole" placeholder="标签 (逗号分隔)" value="${y(l.tags.join(", "))}" />
            </div>
            ${ca(t,n)}
          </div>
          <div>${Z}</div>
        </div>
      </div>`}

    ${i?L+'<section class="st-pw-profile-settings">':""}

    <!-- 世界书绑定 -->
    <div class="st-pw-block st-pw-worldbook-block ${S?"is-block-collapsed":""}">
      <div class="st-pw-block-header">
        ${Mt("right:worldbooks","世界书绑定",`${t.lorebook?`主:${t.lorebook}`:"未绑主书"}${v?` · +${v}书`:""}`,S)}
      </div>
      ${S?"":`
            <div class="st-pw-wb-bind-row">
              <span class="st-pw-field-label">主世界书</span>
              ${i?`<button type="button" class="st-pw-picker-trigger st-pw-open-book-choice" data-book-select="st_pw_primary_book_select" aria-label="选择主世界书"><span>${P(t.lorebook||"— 未绑定 —")}</span><i class="fa-solid fa-chevron-down" aria-hidden="true"></i></button>`:""}
              <select id="st_pw_primary_book_select" class="text_pole st-pw-flex-select" ${i?"hidden":""}>
                ${d}
              </select>
              <button type="button" class="menu_button st-pw-act-popup-book" data-book="${y(t.lorebook)}" ${t.lorebook?"":"disabled"}>
                查看条目
              </button>
              <button type="button" class="menu_button st-pw-act-jump-book" data-book="${y(t.lorebook)}" ${t.lorebook?"":"disabled"}>
                跳转编辑器
              </button>
            </div>

            <div class="st-pw-wb-bind-row">
              <span class="st-pw-field-label">附加书</span>
              ${i?'<button type="button" class="st-pw-picker-trigger st-pw-open-book-choice" data-book-select="st_pw_add_extra_book_select" aria-label="选择附加世界书"><span>添加额外关联世界书…</span><i class="fa-solid fa-chevron-down" aria-hidden="true"></i></button>':""}
              <select id="st_pw_add_extra_book_select" class="text_pole st-pw-flex-select" ${i?"hidden":""}>
                <option value="">添加额外关联世界书…</option>
                ${e.filter(j=>j!==t.lorebook&&!l.extraWorldbooks.some(D=>D.name===j)).map(j=>`<option value="${y(j)}">${P(j)}</option>`).join("")}
              </select>
              <button type="button" id="st_pw_add_extra_book_btn" class="menu_button">添加</button>
            </div>

            ${l.extraWorldbooks.length>0?`
                  <div class="st-pw-compact-rows">
                    ${l.extraWorldbooks.map((j,D)=>`
                          <div class="st-pw-compact-row ${j.enabled?"":"is-disabled"}" data-idx="${D}">
                            <input type="checkbox" class="st-pw-toggle-extra-book" data-idx="${D}" ${j.enabled?"checked":""} />
                            <span class="st-pw-row-main-text">${P(j.name)}</span>
                            <button type="button" class="menu_button st-pw-mini-btn st-pw-act-popup-book" data-book="${y(j.name)}">条目</button>
                            <button type="button" class="menu_button st-pw-mini-btn st-pw-act-jump-book" data-book="${y(j.name)}">跳转</button>
                            <button type="button" class="st-pw-icon-btn st-pw-remove-extra-book" data-idx="${D}" title="移除"><i class="fa-solid fa-xmark"></i></button>
                          </div>
                        `).join("")}
                  </div>
                `:""}
          `}
    </div>

    <!-- 随身设定 -->
    <div class="st-pw-block ${h?"is-block-collapsed":""}">
      <div class="st-pw-block-header">
        ${Mt("right:traits","随身设定",`${_} / ${l.traits.length} 启用`,h)}
        ${h?"":'<button type="button" id="st_pw_add_trait_btn" class="menu_button st-pw-mini-btn">+ 添加设定</button>'}
      </div>
      ${h?"":l.traits.length===0?'<div class="st-pw-muted-hint">可添加随该 User 独立开关的补充设定片段（支持常驻或关键词触发）。</div>':`
              <div class="st-pw-compact-rows">
                ${l.traits.map((j,D)=>{const B=o.expandedTraitIdx===D,Y=j.triggerMode==="keyword";return`
                      <div class="st-pw-trait-row ${j.enabled?"":"is-disabled"}" data-idx="${D}">
                        <div class="st-pw-compact-row">
                          <input type="checkbox" class="st-pw-trait-enable" data-idx="${D}" ${j.enabled?"checked":""} />
                          <button type="button" class="st-pw-mode-tag ${Y?"is-keyword":"is-constant"} st-pw-trait-toggle-mode" data-idx="${D}" title="点击切换常驻 / 关键词">
                            <span class="st-pw-dot"></span>${Y?"关键词":"常驻"}
                          </button>
                          <span class="st-pw-row-main-text st-pw-trait-expand" data-idx="${D}">
                            ${P(j.title||`设定 #${D+1}`)}
                            ${Y&&j.keywords?`<small class="st-pw-muted"> (${P(j.keywords)})</small>`:""}
                          </span>
                          <button type="button" class="st-pw-icon-btn st-pw-trait-expand" data-idx="${D}">
                            <i class="fa-solid fa-chevron-${B?"up":"down"}"></i>
                          </button>
                          <button type="button" class="st-pw-icon-btn st-pw-trait-delete" data-idx="${D}" title="删除">
                            <i class="fa-solid fa-xmark"></i>
                          </button>
                        </div>
                        ${B?`
                              <div class="st-pw-trait-editor">
                                <div class="st-pw-form-grid">
                                  <input type="text" class="text_pole st-pw-trait-title" data-idx="${D}" placeholder="标题" value="${y(j.title)}" />
                                  <input type="text" class="text_pole st-pw-trait-keywords" data-idx="${D}" placeholder="触发关键词（逗号分隔，仅关键词模式生效）" value="${y(j.keywords||"")}" />
                                </div>
                                <textarea class="text_pole st-pw-trait-content" data-idx="${D}" rows="4" placeholder="设定内容…">${P(j.content||"")}</textarea>
                              </div>
                            `:""}
                      </div>
                    `}).join("")}
              </div>
            `}
    </div>

    <!-- 绑定角色卡（绑在同一个角色卡下的多个 User 会自动在左侧归为一组） -->
    <div class="st-pw-block ${w?"is-block-collapsed":""}">
      <div class="st-pw-block-header">
        ${Mt("right:binding","绑定角色卡",`已绑 ${l.boundCharacters.length} 卡`,w)}
        ${s&&!b&&(!i||!w)?`<button type="button" id="st_pw_bind_current_char_btn" class="menu_button st-pw-mini-btn" data-char="${y(s)}">+ 绑到当前角色「${P(s)}」</button>`:""}
      </div>
      ${w?"":Xa(t,u,s,i)}
    </div>

    <!-- 变体克隆 & 状态快照预设 -->
    ${es(t,m("right:presets"))}

    <!-- 使用足迹统计 -->
    ${ts(t,m("right:stats"),i)}
    ${i?"</section>":""}

    <!-- 独立衣柜保留原版描述编辑器 -->
    ${i?"":`<div class="st-pw-block ${C?"is-block-collapsed":""}">
      <div class="st-pw-block-header">
        ${Mt("right:desc","人设描述 & 备注",`描述 ${(t.description||"").length} 字`)}
        ${C?"":'<button type="button" id="st_pw_save_base_desc_btn" class="menu_button st-pw-mini-btn">保存描述</button>'}
      </div>
      ${C?"":`
            <div class="st-pw-form-grid">
              <div>
                <label class="st-pw-sub-label">原生人设描述 (Persona Description)</label>
                <textarea id="st_pw_base_description" class="text_pole" rows="6" placeholder="发送给 AI 的基础人设描述…">${P(t.description)}</textarea>
              </div>
              <div>
                <label class="st-pw-sub-label">私密备注（仅自己可见，不发给 AI）</label>
                <textarea id="st_pw_private_note" class="text_pole" rows="6" placeholder="备注适用角色卡或剧情线…">${P(l.note)}</textarea>
              </div>
            </div>
          `}
    </div>`}
  `}function er(t){if(o.editorResizeObserver?.disconnect(),o.editorResizeObserver=null,!t.closest(".stn-wardrobe-resizable")||!window.matchMedia("(min-width: 1001px) and (pointer: fine)").matches)return;const e=t.querySelector("#st_pw_base_description"),a=t.querySelector(".st-pw-detail-pane");if(!e||!a)return;let s=e.style.height;o.editorResizeObserver=new MutationObserver(()=>{const n=e.style.height;if(n===s)return;const r=parseFloat(s)||0;if(s=n,!(parseFloat(n)>r)||!e.isConnected)return;const i=Math.ceil(e.getBoundingClientRect().bottom-a.getBoundingClientRect().bottom+12);i>0&&e.dispatchEvent(new CustomEvent("stm:wardrobe-editor-grow",{bubbles:!0,detail:i}))}),o.editorResizeObserver.observe(e,{attributes:!0,attributeFilter:["style"]})}function ye(t){return Array.from(t||[],e=>({value:e.value,label:e.textContent.trim()}))}function re(t,{title:e,search:a,choices:s,selected:n,returnFocus:r,onPick:i}){const l=t.querySelector("dialog.st-pw-character-picker");l?.close(),l?.remove();const d=document.createElement("dialog");d.className="st-pw-character-picker",d.setAttribute("aria-label",e),d.innerHTML=`
    <div class="st-pw-character-picker-header">
      <strong>${P(e)}</strong>
      <button type="button" class="st-pw-quiet-icon" data-close aria-label="关闭" autofocus><i class="fa-solid fa-xmark" aria-hidden="true"></i></button>
    </div>
    <div class="st-pw-character-picker-search"><input class="st-pw-themed-search" type="search" aria-label="${y(a)}" placeholder="${y(a)}…" autocomplete="off"></div>
    <div class="st-pw-character-picker-list">
      ${s.map((v,_)=>`<button type="button" data-pw-choice-index="${_}" ${v.value===n?'aria-current="true"':""}>${P(v.label)}</button>`).join("")}
      <div class="st-pw-character-picker-empty" role="status" ${s.length?"hidden":""}>没有找到匹配项</div>
    </div>`,t.append(d);const b=d.querySelector(".st-pw-character-picker-list"),u=[...b.querySelectorAll("[data-pw-choice-index]")],m=s.map(v=>v.label.toLowerCase()),w=window.visualViewport;let S=!1;function h(){d.open&&(d.style.setProperty("--pw-picker-height",(w?.height||window.innerHeight)+"px"),d.style.setProperty("--pw-picker-top",(w?.offsetTop||0)+"px"))}const C=()=>{w?.removeEventListener("resize",h),w?.removeEventListener("scroll",h),t.wardrobeCharacterPickerCleanup===C&&(t.wardrobeCharacterPickerCleanup=null)};d.addEventListener("close",()=>{C(),d.remove(),S||r?.focus({preventScroll:!0})},{once:!0}),d.querySelector("[data-close]").addEventListener("click",()=>d.close()),d.addEventListener("click",v=>{v.target===d&&d.close()}),Kt(d.querySelector("input"),v=>{const _=v.trim().toLowerCase();let E=!1;u.forEach((g,k)=>{g.hidden=!m[k].includes(_),g.hidden||(E=!0)}),b.querySelector('[role="status"]').hidden=E,b.scrollTop=0}),b.addEventListener("click",v=>{const _=v.target.closest("[data-pw-choice-index]");_&&(S=!0,d.close(),i(s[Number(_.dataset.pwChoiceIndex)].value))}),d.showModal(),h(),w?.addEventListener("resize",h),w?.addEventListener("scroll",h),t.wardrobeCharacterPickerCleanup=C}function Me(t){const e=document.querySelector("#stm_pw_wardrobe_modal.stm-embedded-wardrobe");t.classList.toggle("st-pw-themed-aux",!!e);const a=e&&getComputedStyle(e);for(const s of["text","em","accent","dialog-bg","input-bg","border","border-subtle","border-strong","hover-bg","selected-bg"]){const n="--st-pw-"+s,r=a?.getPropertyValue(n).trim();r?t.style.setProperty(n,r):t.style.removeProperty(n)}}function ss(t){t.querySelectorAll(".st-pw-persona-item").forEach(e=>{e.addEventListener("click",async a=>{if(o.multiSelectMode||a.target.closest(".st-pw-fav-btn")||a.target.closest(".st-pw-use-persona-btn"))return;const s=e.getAttribute("data-avatar-id");s&&(o.selectedAvatarId=s,o.expandedTraitIdx=null,await fe(s),F())})})}function rs(t,e,a){const s=t.querySelector(".st-pw-persona-list");if(!s)return;const n=s.classList.contains("st-pw-inline-persona-list"),{characterGroups:r,customGroups:i,ungroupedMembers:l}=zt(a);s.innerHTML=da(a,e?.avatarId,r,i,l,o.searchQuery.trim().toLowerCase(),t.classList.contains("stm-embedded-wardrobe")),s.scrollTop=0,n?o.lastLeftRenderedHtml="":o.lastModalRenderedHtml="",Ne(t,e,a,s),n&&ss(s)}function Ne(t,e,a,s=t){const n=K(),r=()=>{Wt({forceRight:!0}),qt({force:!0})},i=c=>{if(!c)return;if(t.classList.contains("stm-embedded-wardrobe")){o.wardrobeDetailPage=!0,o.wardrobeListRow=c,o.wardrobeListScrollers=[];for(let f=t.parentElement;f&&f!==document.body;f=f.parentElement)/(auto|scroll)/.test(getComputedStyle(f).overflowY)&&o.wardrobeListScrollers.push([f,f.scrollTop])}o.selectedAvatarId=c,o.expandedTraitIdx=null,o.savedModalDetailScrollTop=0,t.querySelector(".st-pw-detail-pane")&&(t.querySelector(".st-pw-detail-pane").scrollTop=0),qt({force:!0});const p=t.querySelector(".st-pw-detail-back");p?.getClientRects().length&&(o.wardrobeListScrollers.forEach(([f])=>{f.scrollTop=0}),p.focus({preventScroll:!0}))};s.querySelector(".st-pw-active-persona-link")?.addEventListener("click",c=>i(c.currentTarget.dataset.avatarId)),s.querySelector(".st-pw-detail-back")?.addEventListener("click",()=>{o.wardrobeDetailPage=!1,o.wardrobeDraft&&o.wardrobeDraft.desc===e?.description&&o.wardrobeDraft.note===(e?.meta.note||"")&&(o.wardrobeDraft=null),qt({force:!0}),o.wardrobeListScrollers?.forEach(([c,p])=>{c.isConnected&&(c.scrollTop=p)}),t.querySelector(".st-pw-sidebar")?.focus({preventScroll:!0})}),s.querySelectorAll(".st-pw-open-reorder").forEach(c=>{c.addEventListener("click",()=>{o.wardrobeReorderParent=c.dataset.orderParent||"",qt({force:!0}),t.querySelector(".st-pw-finish-reorder")?.focus({preventScroll:!0})})}),s.querySelector(".st-pw-finish-reorder")?.addEventListener("click",()=>{o.wardrobeReorderParent=null,qt({force:!0})});const l=s.querySelector(".st-pw-column-resize");if(l){const c=l.parentElement,p=c.querySelector(".st-pw-sidebar"),f=A=>{o.desktopSidebarWidth=Math.round(Math.max(260,Math.min(c.clientWidth-410,A))),c.style.setProperty("--st-pw-sidebar-w",`${o.desktopSidebarWidth}px`)};l.addEventListener("pointerdown",A=>{A.button===0&&(A.preventDefault(),l.setPointerCapture(A.pointerId))}),l.addEventListener("pointermove",A=>{l.hasPointerCapture(A.pointerId)&&f(A.clientX-c.getBoundingClientRect().left)}),l.addEventListener("keydown",A=>{["ArrowLeft","ArrowRight"].includes(A.key)&&(A.preventDefault(),f(p.clientWidth+(A.key==="ArrowRight"?24:-24)))})}s.querySelector(".st-pw-close-wardrobe-btn")?.addEventListener("click",()=>{t.classList.add("st-pw-hidden")}),s.querySelectorAll(".st-pw-do-self-update-btn").forEach(c=>{c.addEventListener("click",async p=>{p.stopPropagation(),await ur()})}),s.querySelectorAll(".st-pw-dismiss-update-btn").forEach(c=>{c.addEventListener("click",p=>{p.stopPropagation(),o.updateDismissedThisSession=!0,W(),r()})}),s.querySelectorAll(".st-pw-manual-check-update-btn").forEach(c=>{c.addEventListener("click",async p=>{p.stopPropagation(),await pr({manual:!0})})}),s.querySelector(".st-pw-refresh-host-btn")?.addEventListener("click",async()=>{await ft(),await aa({manual:!0})}),s.querySelector(".st-pw-modal-create-btn")?.addEventListener("click",()=>{document.querySelector("#create_dummy_persona")?.click()}),s.querySelector(".st-pw-modal-upload-btn")?.addEventListener("click",async()=>{await ra({targetAvatarId:""})}),s.querySelectorAll(".st-pw-sort-select").forEach(c=>{c.addEventListener("change",p=>{n.sortBy=p.target.value||"default",p.target.blur?.(),R(),W(),r()})}),s.querySelectorAll(".st-pw-view-seg-btn[data-view-mode]").forEach(c=>{c.addEventListener("click",p=>{p.stopPropagation();const f=c.getAttribute("data-view-mode")||"standard";n.viewMode!==f&&(n.viewMode=f,R(),W(),r())})});const d=()=>{const{characterGroups:c,customGroups:p}=zt(a||et()),f=Zt(p),A=[];for(const x of c)A.push(x.id);for(const x of p)A.push(x.id);for(const x of f)x.kind==="parent"&&A.push(x.sectionId);return A.push("other_chars_archive","multi_char_general","ungrouped"),A};s.querySelectorAll(".st-pw-toggle-samename-btn").forEach(c=>{c.addEventListener("click",p=>{p.stopPropagation(),n.autoGroupSameName=!n.autoGroupSameName,n.autoGroupSameName&&(n.excludedAutoSameNames=[]);const f=document.querySelector("#st_pw_auto_group_samename");f&&(f.checked=!!n.autoGroupSameName),R(),W(),r();const A=Le(a||et());n.autoGroupSameName?globalThis.toastr?.success?.(A.length>0?`已开启「同名自动成组」：已自动将 ${A.length} 组同名 User 归入对应分组`:"已开启「同名自动成组」（当存在 ≥2 个同名 User 时将自动归为一组）"):globalThis.toastr?.info?.("已关闭「同名自动成组」（已手动保存的自定义分组仍保留）")})});const b=t.querySelector(".st-pw-fold-all-btn");if(b){const c=t.classList.contains("stm-embedded-wardrobe"),p=[...t.querySelectorAll(".st-pw-persona-list .st-pw-folder-toggle")],f=d(),A=p.length?p.some(q=>!!q.querySelector(":scope > .fa-chevron-down")):c&&f.some(q=>!["other_chars_archive","multi_char_general","ungrouped"].includes(q)&&!o.collapsedSections.has(q)),x=b.querySelector("span")||b;x.textContent=A?"全部收起":"全部展开",b.disabled=!p.length&&(!c||f.length<=3),!c&&o.searchQuery.trim()&&(b.disabled=!0),b.onclick=q=>{q.stopPropagation(),c&&o.searchQuery.trim()&&(o.wardrobeSearchFolding=!0);for(const U of f)A?o.collapsedSections.add(U):o.collapsedSections.delete(U);vt(),W();const O=b.closest("details");O&&(O.open=!1),r()}}s.querySelectorAll(".st-pw-sync-cloud-avatars-btn").forEach(c=>{c.addEventListener("click",async p=>{p.stopPropagation();const f=c.closest("details");f&&(f.open=!1),await ft(),await aa({manual:!0})})}),s.querySelectorAll(".st-pw-open-native-persona-btn").forEach(c=>{c.addEventListener("click",p=>{p.stopPropagation();const f=c.closest("details");if(f&&(f.open=!1),typeof window.__starportOpenNativeDrawer=="function"){window.__starportOpenNativeDrawer("persona");return}const A=document.querySelector("#persona-management-button > .drawer-toggle");A&&(window.jQuery?window.jQuery(A).trigger("click"):A.click())})}),s.querySelectorAll(".st-pw-action-menu").forEach(c=>{if(c.classList.contains("st-pw-quiet-menu")){const p=c.querySelector("summary"),f=c.querySelector(".st-pw-action-menu-items");if(f&&typeof f.showPopover=="function"){f.popover="auto",f.addEventListener("toggle",U=>{U.newState==="closed"&&c.open&&(c.open=!1)});const A=window.visualViewport,x=f.classList.contains("st-pw-filter-card"),q=()=>{if(!c.isConnected||!c.open||!f.matches(":popover-open"))return;const U=p.getBoundingClientRect(),H=t.querySelector(".st-pw-wardrobe-dialog").getBoundingClientRect(),Q=A?.offsetTop||0,Z=Q+(A?.height||window.innerHeight),T=Math.max(8,H.left+6),j=Math.min(window.innerWidth-8,H.right-6);f.style.maxWidth=Math.max(100,j-T)+"px";const D=x?Q+8:Math.max(Q+6,H.top+2),B=Z-8,Y=Math.max(0,B-U.bottom-4),$t=Math.max(0,U.top-D-4),at=Y<f.scrollHeight&&$t>Y;f.style.maxHeight=Math.max(0,at?$t:Y)+"px";const lt=f.getBoundingClientRect();f.style.left=Math.max(T,Math.min(j-lt.width,U.right-lt.width))+"px",f.style.top=(at?Math.max(D,U.top-lt.height-4):Math.max(D,U.bottom+4))+"px"},O=()=>{A?.removeEventListener("resize",q),A?.removeEventListener("scroll",q),window.removeEventListener("resize",q),t.wardrobePopoverCleanup===O&&(t.wardrobePopoverCleanup=null)};c.addEventListener("toggle",()=>{if(!c.isConnected)return O();if(!c.open)return f.matches(":popover-open")&&f.hidePopover(),O();t.wardrobePopoverCleanup?.(),f.showPopover(),q(),A?.addEventListener("resize",q),A?.addEventListener("scroll",q),window.addEventListener("resize",q),t.wardrobePopoverCleanup=O})}}c.addEventListener("focusout",p=>{p.relatedTarget&&!c.contains(p.relatedTarget)&&(c.open=!1)}),c.addEventListener("click",p=>{p.target.closest("button:not(:disabled)")&&(c.open=!1)}),c.addEventListener("keydown",p=>{p.key!=="Escape"||!c.open||(p.preventDefault(),c.open=!1,c.querySelector("summary")?.focus())})}),s.querySelectorAll(".st-pw-scan-history-btn").forEach(c=>{c.addEventListener("click",async p=>{p.stopPropagation();const f=c.closest("details");f&&(f.open=!1),await qa()})});const u=s.querySelector(".st-pw-rename-persona-btn");e&&u&&u.addEventListener("click",async()=>{u.disabled=!0;try{const c=(await ce("重命名人设",e.name))?.trim();if(!c||c===e.name)return;await hs(e.avatarId,c),ie("success","已重命名人设")}catch(c){ie("error",c instanceof Error?c.message:"人设改名失败，请重试。")}finally{u.disabled=!1,F()}}),s.querySelectorAll(".st-pw-delete-persona-btn").forEach(c=>{c.addEventListener("click",async()=>{const p=c.getAttribute("data-avatar-id");p&&await Wa(p)})}),s.querySelectorAll(".st-pw-copy-persona-file").forEach(c=>{c.addEventListener("click",async()=>{try{await navigator.clipboard.writeText(c.dataset.avatarId),ie("success","已复制头像文件名")}catch{ie("warning","未能复制头像文件名")}})}),s.querySelectorAll(".st-pw-export-persona-btn").forEach(c=>{c.addEventListener("click",async p=>{p.stopPropagation();const f=c.getAttribute("data-avatar-id")||e?.avatarId||"";f&&await ia([f])})}),s.querySelectorAll(".st-pw-import-share-pack-btn").forEach(c=>{c.addEventListener("click",p=>{p.stopPropagation(),Bs()})}),s.querySelectorAll(".st-pw-right-block-toggle").forEach(c=>{c.addEventListener("click",p=>{p.stopPropagation();const f=c.getAttribute("data-block-id");if(f){if(t.classList.contains("stm-embedded-wardrobe")){const A=o.wardrobeExpandedBlocks??=new Set;A.has(f)?A.delete(f):A.add(f)}else Ls(f);r()}})}),s.querySelectorAll(".st-pw-toggle-all-bound-chars").forEach(c=>{c.addEventListener("click",p=>{p.stopPropagation();const f=c.getAttribute("data-avatar-id")||e?.avatarId||"";f&&(o.expandedBoundCharsForAvatar.has(f)?o.expandedBoundCharsForAvatar.delete(f):o.expandedBoundCharsForAvatar.add(f),W(),r())})}),s.querySelectorAll(".st-pw-clear-persona-chars-btn").forEach(c=>{c.addEventListener("click",async p=>{p.stopPropagation();const f=c.getAttribute("data-avatar-id")||e?.avatarId||"";f&&await Os(f)})}),s.querySelectorAll(".st-pw-change-avatar-btn").forEach(c=>{c.addEventListener("click",async p=>{p.stopPropagation();const f=c.getAttribute("data-avatar-id")||e?.avatarId||"";f&&await ra({targetAvatarId:f})})}),s.querySelector(".st-pw-preview-active-prompt-btn")?.addEventListener("click",c=>{const p=c.currentTarget;ar(p.closest("details")?.querySelector("summary")||p)});const m=s.querySelector("#st_pw_search_input");Kt(m,c=>{o.searchQuery=c,o.wardrobeSearchFolding=!1,rs(t,e,a)});const w=c=>{o.activeFilter=c||"all",r()};s.querySelectorAll(".st-pw-filter-pill[data-filter]").forEach(c=>{c.addEventListener("click",()=>w(c.dataset.filter))}),s.querySelectorAll("[data-pw-filter-picker]").forEach(c=>{c.addEventListener("click",()=>{const p=c.closest("details");p&&(p.open=!1);const f=c.dataset.pwFilterPicker==="character";re(t,{title:f?"按角色筛选":"按分组筛选",search:f?"搜索角色":"搜索分组",choices:ye(c.nextElementSibling?.content.querySelectorAll("option")),selected:c.dataset.pwFilterSelected,returnFocus:p?.querySelector("summary"),onPick:w})})}),s.querySelectorAll(".st-pw-char-filter-select").forEach(c=>{c.addEventListener("change",p=>{o.activeFilter=p.target.value||"all",p.target.blur?.(),r()})}),s.querySelectorAll(".st-pw-folder-toggle").forEach(c=>{c.addEventListener("click",()=>{const p=c.getAttribute("data-section-id");p&&(o.collapsedSections.has(p)?o.collapsedSections.delete(p):o.collapsedSections.add(p),vt(),r())})}),s.querySelector("#st_pw_create_char_group_select, #st_pw_inline_char_group_select")?.addEventListener("change",c=>{const p=c.target.value;c.target.value="",p&&It({mode:"edit_character",targetName:p,preselectedIds:e?[e.avatarId]:[]})}),s.querySelector(".st-pw-open-character-picker")?.addEventListener("click",c=>{const p=c.currentTarget.closest("details");p&&(p.open=!1);const f=At()?.name||"";re(t,{title:"选择要绑定人设的角色",search:"搜索角色",returnFocus:p?.querySelector("summary"),choices:Xt().map(A=>({value:A.name,label:A.name===f?"当前角色："+A.name:A.name})),onPick:A=>It({mode:"edit_character",targetName:A,preselectedIds:e?[e.avatarId]:[]})})}),s.querySelectorAll("[data-pw-sort-choice]").forEach(c=>{c.addEventListener("click",()=>{n.sortBy=c.dataset.pwSortChoice||"default",R(),W(),r()})}),s.querySelectorAll(".st-pw-open-batch-char").forEach(c=>{c.addEventListener("click",p=>{p.stopPropagation();const f=c.getAttribute("data-char-name");f&&It({mode:"edit_character",targetName:f})})}),s.querySelectorAll(".st-pw-open-batch-group").forEach(c=>{c.addEventListener("click",p=>{p.stopPropagation();const f=c.getAttribute("data-group-name");f&&It({mode:"edit_group",targetName:f})})}),s.querySelectorAll(".st-pw-close-batch").forEach(c=>{c.addEventListener("click",()=>{o.batchAssignTarget=null,r()})}),s.querySelectorAll(".st-pw-batch-check").forEach(c=>{c.addEventListener("change",p=>{const f=p.target.getAttribute("data-target-type"),A=p.target.getAttribute("data-target-name"),x=p.target.getAttribute("data-avatar-id");if(!(!A||!x)){if(f==="character")p.target.checked?Tt(x,A):ee(x,A);else if(f==="group"){const q=it(x);p.target.checked?Yt(q,A):pe(q,A),R(),r()}}})}),s.querySelector(".st-pw-add-group-btn, .st-pw-inline-add-group-btn")?.addEventListener("click",()=>{It({mode:"create_group"})}),s.querySelectorAll(".st-pw-add-subgroup-btn").forEach(c=>{c.addEventListener("click",p=>{p.stopPropagation();const f=c.getAttribute("data-parent-name")||"";It({mode:"create_group",presetParent:f})})}),s.querySelectorAll(".st-pw-move-parent-group-btn").forEach(c=>{c.addEventListener("click",p=>{p.stopPropagation();const f=c.getAttribute("data-parent-name"),A=c.getAttribute("data-move-dir");f&&A&&xa(f,p.shiftKey&&A==="up"?"top":A)})}),s.querySelectorAll(".st-pw-rename-parent-group-btn").forEach(c=>{c.addEventListener("click",p=>{p.stopPropagation();const f=c.getAttribute("data-parent-name");f&&Xs(f)})}),s.querySelectorAll(".st-pw-delete-parent-group-btn").forEach(c=>{c.addEventListener("click",async p=>{p.stopPropagation();const f=c.getAttribute("data-parent-name");if(!f||!await St(`删除大类文件夹「${f}」`,`将移除「${f}」及其下属全部子分组，组内 User 本身不会被删除（所属的其他分组不受影响）。`))return;const A=x=>ot(x).parent===f;n.groups=(n.groups||[]).filter(x=>!A(x));for(const x of Object.values(n.profiles)){if(!x)continue;const q=nt(x);q.some(A)&&Ht(x,q.filter(O=>!A(O)))}(o.activeFilter===`gparent:${f}`||o.activeFilter===`group:${f}`||o.activeFilter.startsWith(`group:${f}/`))&&(o.activeFilter="all"),W(),R(),r()})}),s.querySelectorAll(".st-pw-move-group-btn").forEach(c=>{c.addEventListener("click",p=>{p.stopPropagation();const f=c.getAttribute("data-group-name"),A=c.getAttribute("data-move-dir");f&&A&&xs(f,p.shiftKey&&A==="up"?"top":A)})}),s.querySelectorAll(".st-pw-rename-group-btn").forEach(c=>{c.addEventListener("click",p=>{p.stopPropagation();const f=c.getAttribute("data-group-name");f&&It({mode:"edit_group_meta",targetName:f})})}),s.querySelectorAll(".st-pw-delete-group-btn").forEach(c=>{c.addEventListener("click",async p=>{p.stopPropagation();const f=c.getAttribute("data-group-name");if(f&&await St(`删除自定义分组「${f}」`,"组内 User 本身不会被删除，仅从该分组移出（其他所属分组不受影响）。")){n.groups=n.groups.filter(A=>A!==f);for(const A of Object.values(n.profiles))A&&pe(A,f);if(n.autoGroupSameName){Array.isArray(n.excludedAutoSameNames)||(n.excludedAutoSameNames=[]);const A=ot(f);for(const x of[f.toLowerCase(),(A.child||A.fullName).toLowerCase()])x&&!n.excludedAutoSameNames.includes(x)&&n.excludedAutoSameNames.push(x)}o.activeFilter===`group:${f}`&&(o.activeFilter="all"),W(),R(),r()}})}),s.querySelectorAll(".st-pw-toggle-multi-btn").forEach(c=>{c.addEventListener("click",p=>{p.stopPropagation(),o.multiSelectMode=!o.multiSelectMode,o.multiSelectMode||(o.multiSelectedIds.clear(),o.lastMultiClickedAvatarId=""),W(),r()})}),s.querySelectorAll(".st-pw-multi-exit").forEach(c=>{c.addEventListener("click",p=>{p.stopPropagation(),o.multiSelectMode=!1,o.multiSelectedIds.clear(),o.lastMultiClickedAvatarId="",W(),r()})}),s.querySelectorAll(".st-pw-multi-select-visible").forEach(c=>{c.addEventListener("click",p=>{p.stopPropagation(),t.querySelectorAll(".st-pw-persona-list .st-pw-persona-item[data-avatar-id]").forEach(f=>{const A=f.getAttribute("data-avatar-id");A&&o.multiSelectedIds.add(A)}),we()})}),s.querySelectorAll(".st-pw-multi-invert-visible").forEach(c=>{c.addEventListener("click",p=>{p.stopPropagation();const f=new Set;t.querySelectorAll(".st-pw-persona-list .st-pw-persona-item[data-avatar-id]").forEach(A=>{const x=A.getAttribute("data-avatar-id");!x||f.has(x)||(f.add(x),o.multiSelectedIds.has(x)?o.multiSelectedIds.delete(x):o.multiSelectedIds.add(x))}),we()})}),s.querySelectorAll(".st-pw-multi-clear").forEach(c=>{c.addEventListener("click",p=>{p.stopPropagation(),o.multiSelectedIds.clear(),o.lastMultiClickedAvatarId="",we()})}),s.querySelectorAll(".st-pw-multi-select-section").forEach(c=>{c.addEventListener("click",p=>{p.stopPropagation();const f=c.closest(".st-pw-folder-section");if(!f)return;const A=Array.from(f.querySelectorAll(".st-pw-persona-item[data-avatar-id]")).map(q=>q.getAttribute("data-avatar-id")).filter(Boolean);if(A.length===0)return;const x=A.every(q=>o.multiSelectedIds.has(q));for(const q of A)x?o.multiSelectedIds.delete(q):o.multiSelectedIds.add(q);we()})});const S={group:["批量分组","搜索分组",ja],character:["批量绑定角色","搜索角色卡",Oa],book:["批量设世界书","搜索世界书",Ra]};if(s.querySelectorAll("[data-pw-bulk-choice]").forEach(c=>{c.addEventListener("click",()=>{if(!Dt().length)return;const p=c.dataset.pwBulkChoice,[f,A,x]=S[p],q=c.closest("details");q&&(q.open=!1),re(t,{title:f,search:A,returnFocus:q?.querySelector("summary")||c,choices:ye(t.querySelector(`[data-pw-bulk-options="${p}"]`)?.content.querySelectorAll("option")),onPick:O=>{Dt().length&&x(O)}})})}),s.querySelectorAll(".st-pw-multi-group-select").forEach(c=>{c.addEventListener("change",async p=>{const f=p.target.value;p.target.value="",p.target.blur?.(),f&&await ja(f)})}),s.querySelectorAll(".st-pw-multi-char-select").forEach(c=>{c.addEventListener("change",async p=>{const f=p.target.value;p.target.value="",p.target.blur?.(),f&&await Oa(f)})}),s.querySelectorAll(".st-pw-multi-book-select").forEach(c=>{c.addEventListener("change",async p=>{const f=p.target.value;p.target.value="",p.target.blur?.(),f&&await Ra(f)})}),s.querySelectorAll(".st-pw-multi-fav-on").forEach(c=>{c.addEventListener("click",p=>{p.stopPropagation(),Da(!0)})}),s.querySelectorAll(".st-pw-multi-fav-off").forEach(c=>{c.addEventListener("click",p=>{p.stopPropagation(),Da(!1)})}),s.querySelectorAll(".st-pw-multi-export").forEach(c=>{c.addEventListener("click",async p=>{p.stopPropagation();const f=Dt();f.length>0&&await ia(f)})}),s.querySelectorAll(".st-pw-multi-delete").forEach(c=>{c.addEventListener("click",async p=>{p.stopPropagation(),await Wa()})}),s.querySelectorAll(".st-pw-persona-item").forEach(c=>{c.addEventListener("click",p=>{if(p.target.closest(".st-pw-fav-btn")||p.target.closest(".st-pw-use-persona-btn"))return;const f=c.getAttribute("data-avatar-id");if(f){if(o.multiSelectMode){const A=!o.multiSelectedIds.has(f);if(p.shiftKey&&o.lastMultiClickedAvatarId&&o.lastMultiClickedAvatarId!==f){const x=Array.from(t.querySelectorAll(".st-pw-persona-list .st-pw-persona-item[data-avatar-id]")),q=x.findIndex(U=>U.getAttribute("data-avatar-id")===o.lastMultiClickedAvatarId),O=x.findIndex(U=>U.getAttribute("data-avatar-id")===f);if(q!==-1&&O!==-1){const[U,H]=q<O?[q,O]:[O,q];for(let Q=U;Q<=H;Q++){const Z=x[Q].getAttribute("data-avatar-id");Z&&(A?o.multiSelectedIds.add(Z):o.multiSelectedIds.delete(Z))}}}A?o.multiSelectedIds.add(f):o.multiSelectedIds.delete(f),o.lastMultiClickedAvatarId=f,we();return}t.id==="stm_pw_wardrobe_modal"&&i(f)}})}),s.querySelectorAll(".st-pw-fav-btn").forEach(c=>{c.addEventListener("click",p=>{p.stopPropagation();const f=c.getAttribute("data-avatar-id");if(!f)return;const A=it(f);A.favorite=!A.favorite,R(),r()})}),s.querySelectorAll(".st-pw-use-persona-btn, .st-pw-detail-switch-btn").forEach(c=>{c.addEventListener("click",async p=>{p.stopPropagation();const f=c.getAttribute("data-avatar-id");f&&(o.selectedAvatarId=f,await fe(f))})}),s.querySelectorAll(".st-pw-act-jump-book").forEach(c=>{c.addEventListener("click",()=>{const p=c.getAttribute("data-book");if(p&&t.classList.contains("stm-embedded-wardrobe")&&o.inlineOptions?.openWorldbook){o.inlineOptions.openWorldbook(p);return}Pe(p,{fromWardrobeModal:!0})})}),s.querySelectorAll(".st-pw-act-popup-book").forEach(c=>{c.addEventListener("click",()=>{const p=c.getAttribute("data-book");zs(p)})}),s!==t||!e)return;const h=e.meta,C=c=>{if(c){if(c==="__new__"){It({mode:"create_group",preselectedIds:[e.avatarId]});return}else if(c==="__clear_all__")Ht(h,[]);else{const p=c.replace(/^add:/,"").trim();if(!p)return;n.groups.includes(p)||n.groups.push(p),Yt(h,p)}W(),R(),r()}};t.querySelector("#st_pw_detail_group")?.addEventListener("change",c=>{const p=c.target.value;c.target.value="",C(p)}),t.querySelector(".st-pw-pick-detail-group")?.addEventListener("click",c=>{re(t,{title:"添加人设分组",search:"搜索分组",returnFocus:c.currentTarget,choices:ye(t.querySelector(".st-pw-detail-group-options")?.content.querySelectorAll("option")),onPick:C})}),t.querySelectorAll(".st-pw-group-chip-remove").forEach(c=>{c.addEventListener("click",p=>{p.stopPropagation();const f=c.getAttribute("data-group");f&&(pe(h,f),W(),R(),r())})}),t.querySelectorAll(".st-pw-group-chip-jump").forEach(c=>{c.addEventListener("click",()=>{const p=c.getAttribute("data-group");p&&(o.activeFilter=`group:${p}`,o.collapsedSections.delete(`group:${p}`),vt(),r())})});const v=t.querySelector(".st-pw-persona-tag-input"),_=t.querySelector(".st-pw-persona-add-tag"),E=t.querySelector(".st-pw-persona-tag-list");if(v&&_&&E){let c;const p=()=>{E.innerHTML=as(h.tags)},f=(A,x=!1)=>{if(v.hidden)return;clearTimeout(c);const q=v.value;v.value="",q.trim()&&(h.tags=[...new Set([...h.tags,...q.split(/[,，]/).map(U=>U.trim()).filter(Boolean)])],R(),W());const O=()=>{!v.isConnected||document.activeElement===v||(v.hidden=!0,_.setAttribute("aria-expanded","false"),p())};x?c=setTimeout(O,240):O()};_.addEventListener("click",()=>{clearTimeout(c),v.hidden=!1,_.setAttribute("aria-expanded","true"),v.focus()}),v.addEventListener("blur",()=>f(!0,!0)),v.addEventListener("keydown",A=>{A.isComposing||!["Enter","Escape"].includes(A.key)||(A.preventDefault(),A.stopPropagation(),A.key==="Escape"&&(v.value=""),v.blur())}),E.addEventListener("click",A=>{const x=A.target.closest(".st-pw-remove-persona-tag");x&&(h.tags=h.tags.filter(q=>q!==x.dataset.tag),R(),W(),p())})}t.querySelector("#st_pw_detail_tags")?.addEventListener("change",c=>{h.tags=c.target.value.split(/[,，]/).map(p=>p.trim()).filter(Boolean),R(),r()}),t.querySelector("#st_pw_bind_current_char_btn")?.addEventListener("click",async c=>{const p=c.currentTarget.getAttribute("data-char");p&&await Tt(e.avatarId,p)});const g=async c=>{if(!c)return;const p=c==="__custom__"?await ce("手动输入角色卡名称","",{placeholder:"输入要绑定的角色卡名称…"})||"":c;p.trim()&&await Tt(e.avatarId,p.trim())};t.querySelector("#st_pw_bind_char_select")?.addEventListener("change",c=>{const p=c.target.value;c.target.value="",g(p)}),t.querySelector(".st-pw-pick-detail-character")?.addEventListener("click",c=>{re(t,{title:"选择角色卡加入该角色组",search:"搜索角色卡",returnFocus:c.currentTarget,choices:ye(t.querySelector(".st-pw-detail-character-options")?.content.querySelectorAll("option")),onPick:p=>void g(p)})}),t.querySelectorAll(".st-pw-chip-remove").forEach(c=>{c.addEventListener("click",()=>{const p=c.getAttribute("data-char");p&&ee(e.avatarId,p)})}),t.querySelectorAll(".st-pw-char-chip-jump").forEach(c=>{c.addEventListener("click",()=>{const p=c.getAttribute("data-char");p&&(o.activeFilter=`char:${p}`,r())})}),t.querySelectorAll(".st-pw-open-book-choice").forEach(c=>{c.addEventListener("click",()=>{const p=t.querySelector("#"+c.dataset.bookSelect);if(!p)return;const f=p.id==="st_pw_primary_book_select",A=ye(p.options).filter(x=>f||x.value);re(t,{title:f?"选择主世界书":"选择附加世界书",search:"搜索世界书",choices:A,selected:p.value,returnFocus:c,onPick:x=>{p.value=x,c.querySelector("span").textContent=p.selectedOptions[0]?.textContent||"",p.dispatchEvent(new Event("change",{bubbles:!0}))}})})}),t.querySelector("#st_pw_primary_book_select")?.addEventListener("change",c=>{const p=c.target.value;xe(e.avatarId,{lorebook:p})}),t.querySelector("#st_pw_add_extra_book_btn")?.addEventListener("click",()=>{const c=t.querySelector("#st_pw_add_extra_book_select")?.value?.trim();c&&(h.extraWorldbooks.some(p=>p.name===c)||(h.extraWorldbooks.push({name:c,enabled:!0}),R(),r()))}),t.querySelectorAll(".st-pw-toggle-extra-book").forEach(c=>{c.addEventListener("change",p=>{const f=Number(p.target.getAttribute("data-idx"));h.extraWorldbooks[f]&&(h.extraWorldbooks[f].enabled=p.target.checked,R(),r())})}),t.querySelectorAll(".st-pw-remove-extra-book").forEach(c=>{c.addEventListener("click",()=>{const p=Number(c.getAttribute("data-idx"));h.extraWorldbooks.splice(p,1),R(),r()})}),t.querySelector("#st_pw_add_trait_btn")?.addEventListener("click",()=>{h.traits.push({id:`trait_${Date.now()}`,title:`设定 #${h.traits.length+1}`,content:"",enabled:!0,triggerMode:"always",keywords:""}),o.expandedTraitIdx=h.traits.length-1,R(),r()}),t.querySelectorAll(".st-pw-trait-enable").forEach(c=>{c.addEventListener("change",p=>{const f=Number(p.target.getAttribute("data-idx"));h.traits[f]&&(h.traits[f].enabled=p.target.checked,R(),r())})}),t.querySelectorAll(".st-pw-trait-toggle-mode").forEach(c=>{c.addEventListener("click",()=>{const p=Number(c.getAttribute("data-idx"));h.traits[p]&&(h.traits[p].triggerMode=h.traits[p].triggerMode==="keyword"?"always":"keyword",o.expandedTraitIdx=p,R(),r())})}),t.querySelectorAll(".st-pw-trait-expand").forEach(c=>{c.addEventListener("click",()=>{const p=Number(c.getAttribute("data-idx"));o.expandedTraitIdx=o.expandedTraitIdx===p?null:p,r()})}),t.querySelectorAll(".st-pw-trait-title").forEach(c=>{c.addEventListener("change",p=>{const f=Number(p.target.getAttribute("data-idx"));h.traits[f]&&(h.traits[f].title=p.target.value.trim(),R(),r())})}),t.querySelectorAll(".st-pw-trait-keywords").forEach(c=>{c.addEventListener("change",p=>{const f=Number(p.target.getAttribute("data-idx"));h.traits[f]&&(h.traits[f].keywords=p.target.value,R())})}),t.querySelectorAll(".st-pw-trait-content").forEach(c=>{c.addEventListener("change",p=>{const f=Number(p.target.getAttribute("data-idx"));h.traits[f]&&(h.traits[f].content=p.target.value,R())})}),t.querySelectorAll(".st-pw-trait-delete").forEach(c=>{c.addEventListener("click",()=>{const p=Number(c.getAttribute("data-idx"));h.traits.splice(p,1),o.expandedTraitIdx===p&&(o.expandedTraitIdx=null),R(),r()})});const k=t.querySelector(".st-pw-profile-editor"),$=t.querySelector("#st_pw_base_description"),L=t.querySelector("#st_pw_private_note");if(k&&$&&L){const c=o.wardrobeDraft?.id===e.avatarId?o.wardrobeDraft.saved:{desc:$.value,note:L.value},p=()=>{o.wardrobeDraft={id:e.avatarId,saved:c,noteTab:$.hidden,desc:$.value,note:L.value}};k.querySelectorAll("[data-st-pw-editor-tab]").forEach(f=>{f.addEventListener("click",()=>{const A=f.dataset.stPwEditorTab==="note";$.hidden=A,L.hidden=!A,k.querySelectorAll("[data-st-pw-editor-tab]").forEach(x=>{x.setAttribute("aria-pressed",String(x===f))}),p()})}),$.addEventListener("input",p),L.addEventListener("input",p)}t.querySelector("#st_pw_save_base_desc_btn")?.addEventListener("click",async c=>{const p=t.querySelector("#st_pw_base_description")?.value??"",f=t.querySelector("#st_pw_private_note")?.value??"",A=c.currentTarget;A.disabled=!0;try{if(!await xe(e.avatarId,{description:p})){globalThis.toastr?.error?.("人设描述未保存，请重试");return}h.note=f,R(),o.wardrobeDraft?.id===e.avatarId&&Object.assign(o.wardrobeDraft.saved,{desc:p,note:f}),globalThis.toastr?.success?.("已保存")}finally{A.disabled=!1}}),k||t.querySelector("#st_pw_private_note")?.addEventListener("change",c=>{h.note=c.target.value,R()}),t.querySelector(".st-pw-save-preset-btn")?.addEventListener("click",async()=>{const c=`状态 #${(h.presets?.length||0)+1}`,p=await ce("保存状态快照预设",c,{subtitle:"例如：日常态 / 战斗态 / IF线"});if(!p||!p.trim())return;const f=await Fa(e,p.trim());f&&(h.presets.push(f),h.activePresetId=f.id,R(),r(),globalThis.toastr?.success?.(`已保存状态快照「${f.name}」`))}),t.querySelector(".st-pw-clone-variant-btn")?.addEventListener("click",async()=>{await na(e)}),t.querySelectorAll(".st-pw-apply-preset-btn").forEach(c=>{c.addEventListener("click",async p=>{p.stopPropagation();const f=c.getAttribute("data-preset-id");f&&await Te(e,f)})}),t.querySelectorAll(".st-pw-overwrite-preset-btn").forEach(c=>{c.addEventListener("click",async p=>{p.stopPropagation();const f=c.getAttribute("data-preset-id"),A=h.presets.findIndex(O=>O.id===f);if(A===-1)return;const x=h.presets[A],q=await Fa(e,x.name,x.id);q&&(h.presets[A]=q,h.activePresetId=q.id,R(),r(),globalThis.toastr?.success?.(`已用当前状态更新快照「${q.name}」`))})}),t.querySelectorAll(".st-pw-preset-to-variant-btn").forEach(c=>{c.addEventListener("click",async p=>{p.stopPropagation();const f=c.getAttribute("data-preset-id"),A=h.presets.find(x=>x.id===f);A&&await na(e,{fromPreset:A})})}),t.querySelectorAll(".st-pw-delete-preset-btn").forEach(c=>{c.addEventListener("click",async p=>{p.stopPropagation();const f=c.getAttribute("data-preset-id"),A=h.presets.find(x=>x.id===f);A&&await St("删除状态快照",`确定删除状态快照「${A.name}」吗？`)&&(h.presets=h.presets.filter(x=>x.id!==f),h.activePresetId===f&&(h.activePresetId=""),R(),r())})}),t.querySelectorAll(".st-pw-toggle-stats-detail-btn").forEach(c=>{c.addEventListener("click",p=>{p.stopPropagation(),o.showStatsDetail=!o.showStatsDetail,r()})}),t.querySelectorAll(".st-pw-reset-user-stats-btn").forEach(c=>{c.addEventListener("click",async p=>{p.stopPropagation(),await St("清空使用统计记录",`确定清空「${e.name}」的使用统计记录吗？`)&&(h.usageStats={chats:{},extraLiveMs:0},R(),r())})})}async function ar(t){const e=et().find(S=>S.isActive);let a=[];try{a=J().chat||[]}catch{}const{blocks:s,summary:n}=await Ga(a);let r=document.querySelector("#st_pw_preview_modal");r||(r=document.createElement("div"),r.id="st_pw_preview_modal",r.className="st-pw-modal-backdrop",document.body.appendChild(r)),Me(r),Gt(r),xt(r);const i=e&&(wa({kind:"persona",id:e.avatarId})||e.avatarUrl),l=n.map((S,h)=>{const C=S.book?`${S.book} · ${S.title}`:"随身设定";return`<div class="st-pw-preview-hit">
      <div class="st-pw-preview-meta">
        <i aria-hidden="true" class="fa-solid fa-${S.book?"book":"bookmark"}"></i>
        <strong>${y(C)}</strong>
        <span>${y(S.reason)}</span>
      </div>
      <div class="st-pw-preview-text">${y(s[h])}</div>
    </div>`}).join("");r.innerHTML=`
    <div class="st-pw-preview-sheet" role="dialog" aria-modal="true" aria-labelledby="st_pw_preview_heading">
      <div class="st-pw-preview-head">
        ${i?`<img class="b-loaded loaded" src="${y(i)}" alt="" decoding="async"
          data-no-lazy="1" data-loaded="true" data-real-src="${y(i)}" data-avatar-id="${y(e.avatarId)}"
          data-fallback-src="${y(Ct(e.avatarId))}" />`:""}
        <div id="st_pw_preview_heading">
          <strong>当前生效预览</strong>
          <span title="${y(e?.name)}">${y(e?.name||"暂无生效人设")}</span>
        </div>
        <button type="button" class="st-pw-close-preview-btn" aria-label="关闭预览" title="关闭">
          <i class="fa-solid fa-xmark" aria-hidden="true"></i>
        </button>
      </div>
      <div class="st-pw-preview-tabs" role="tablist" aria-label="预览内容">
        <button type="button" role="tab" id="st_pw_desc_tab" aria-controls="st_pw_desc_panel" aria-selected="true">原生人设描述</button>
        <button type="button" role="tab" id="st_pw_hits_tab" aria-controls="st_pw_hits_panel" aria-selected="false" tabindex="-1">
          本轮命中 <span>${n.length}</span>
        </button>
      </div>
      <div role="tabpanel" tabindex="0" id="st_pw_desc_panel" aria-labelledby="st_pw_desc_tab">
        <div class="st-pw-preview-meta">
          <i class="fa-solid fa-book" aria-hidden="true"></i>
          主绑定世界书 <strong>${y(e?.lorebook||"未绑定")}</strong>
        </div>
        ${e?.description?`<div class="st-pw-preview-text">${y(e.description)}</div>`:'<div class="st-pw-preview-empty">暂无人设描述</div>'}
      </div>
      <div role="tabpanel" tabindex="0" id="st_pw_hits_panel" aria-labelledby="st_pw_hits_tab" hidden>
        ${l||'<div class="st-pw-preview-empty">本轮未命中附加书或随身设定</div>'}
      </div>
    </div>
  `;const d=r.querySelector(".st-pw-preview-sheet"),b=d.querySelector(".st-pw-close-preview-btn"),u=Array.from(d.querySelectorAll('[role="tab"]')),m=Array.from(d.querySelectorAll('[role="tabpanel"]')),w=S=>{u.forEach((h,C)=>{h.setAttribute("aria-selected",String(C===S)),h.tabIndex=C===S?0:-1,m[C].hidden=C!==S}),u[S].focus({preventScroll:!0})};u.forEach((S,h)=>S.addEventListener("click",()=>w(h))),b.addEventListener("click",()=>{r.classList.add("st-pw-hidden"),t?.focus({preventScroll:!0})}),d.addEventListener("keydown",S=>{if(S.key==="Escape")S.preventDefault(),S.stopPropagation(),b.click();else if(S.key==="Tab"){const h=m.find(C=>!C.hidden);S.shiftKey&&S.target===b?(S.preventDefault(),h.focus()):!S.shiftKey&&S.target===h&&(S.preventDefault(),b.focus())}else u.includes(S.target)&&["ArrowLeft","ArrowRight","Home","End"].includes(S.key)&&(S.preventDefault(),w(S.key==="Home"?0:S.key==="End"?1:1-u.indexOf(S.target)))}),r.classList.remove("st-pw-hidden"),u[0].focus({preventScroll:!0})}function da(t,e,a,s,n,r,i=!1){const l=K().sortBy||"default";let d=o.activeFilter;const b=i?{global:g=>!g.isLukerCharacterOnly,dedicated:g=>g.isLukerCharacterOnly,fav:g=>g.meta.favorite,chatted:g=>{const k=kt(g.avatarId);return k.chatCount>0||k.durationMs>0}}[d]:null;if(b){t=t.filter(b);const g=new Set(t.map(L=>L.avatarId)),k=L=>g.has(L.avatarId),$=L=>L.map(c=>({...c,members:c.members.filter(k)})).filter(c=>c.members.length);a=$(a),s=$(s),n=n.filter(k),d="all"}const u=!r||i&&o.wardrobeSearchFolding;if(d==="fav"){const g=ct(t.filter(k=>k.meta.favorite&&wt(k,r)),l);return g.length?`<div class="st-pw-flat-list-body">${g.map(k=>Et(k,e)).join("")}</div>`:'<div class="st-pw-empty-state">暂无收藏的 User</div>'}if(d==="global"){const g=ct(t.filter(k=>!k.isLukerCharacterOnly&&wt(k,r)),l);return g.length?`<div class="st-pw-flat-list-body">${g.map(k=>Et(k,e)).join("")}</div>`:'<div class="st-pw-empty-state">无匹配的全局人设</div>'}if(d==="dedicated"){const g=ct(t.filter(k=>k.isLukerCharacterOnly&&wt(k,r)),l);return g.length?`<div class="st-pw-flat-list-body">${g.map(k=>Et(k,e)).join("")}</div>`:'<div class="st-pw-empty-state">无匹配的卡内专属人设</div>'}if(d==="chatted"){const g=ct(t.filter(k=>{const $=kt(k.avatarId);return($.chatCount>0||$.durationMs>0)&&wt(k,r)}),l);return g.length?`<div class="st-pw-flat-list-body">${g.map(k=>Et(k,e)).join("")}</div>`:'<div class="st-pw-empty-state">暂无有聊天记录的 User，可在左侧列表工具点「扫描统计」回溯</div>'}const m=[],w=new Map;for(const g of a)if(!g.isCurrentChar&&g.members.length===1){const k=g.members[0].avatarId;w.set(k,(w.get(k)||0)+1)}const S=new Map,h=(g,{isNested:k=!1}={})=>{const $=o.batchAssignTarget?.type==="character"&&o.batchAssignTarget?.name.toLowerCase()===g.name.toLowerCase(),L=ct(g.members.filter(p=>wt(p,r)),l);if(r&&L.length===0)return"";const c=u&&o.collapsedSections.has(g.id);return`
      <div class="st-pw-folder-section ${k?"st-pw-subfolder-section":""}" data-section-id="${y(g.id)}">
        <div class="st-pw-folder-header">
          <div class="st-pw-folder-title-wrap st-pw-folder-toggle" data-section-id="${y(g.id)}">
            <i class="fa-solid fa-chevron-${c?"right":"down"} st-pw-folder-arrow"></i>
            ${g.avatarUrl?`<img class="st-pw-folder-char-avatar" src="${y(g.avatarUrl)}" loading="lazy" decoding="async" alt="" onerror="this.style.display='none'" />`:'<i class="fa-solid fa-user-tag st-pw-folder-icon"></i>'}
            <span class="st-pw-folder-name" title="${y(g.name)}">${P(g.name)}</span>
            <span class="st-pw-folder-count">${g.members.length}</span>
            ${g.isCurrentChar?'<span class="st-pw-tiny-tag">当前角色</span>':""}
          </div>
          <div class="st-pw-folder-actions">
            ${o.multiSelectMode&&!c&&L.length>0?'<button type="button" class="st-pw-link-btn st-pw-multi-select-section" title="全选或取消本组所有可见人设">全选本组</button>':""}
            <button type="button" class="st-pw-icon-btn st-pw-open-batch-char" data-char-name="${y(g.name)}" title="勾选/管理绑定到此角色下的多个 User">
              <i class="fa-solid fa-user-plus"></i>
            </button>
          </div>
        </div>
        ${$?Ya("character",g.name,t):""}
        ${c?"":`<div class="st-pw-folder-body">${L.length?L.map(p=>Et(p,e)).join(""):'<div class="st-pw-muted-hint">无匹配项</div>'}</div>`}
      </div>
    `},C=[],v=new Set;let _=0;for(const g of a){if(d!=="all"&&d!==g.id)continue;if(d===g.id||g.isCurrentChar){const $=h(g,{isNested:!1});$&&m.push($);continue}if(!(o.batchAssignTarget?.type==="character"&&o.batchAssignTarget?.name.toLowerCase()===g.name.toLowerCase())&&g.members.length===1&&(w.get(g.members[0].avatarId)||0)>=3){const $=g.members[0];S.set($.avatarId,$);continue}const k=h(g,{isNested:!0});if(k){C.push(k),_++;for(const $ of g.members)v.add($.avatarId)}}if(d==="all"&&S.size>0){const g=ct([...S.values()].filter(k=>nt(k.meta).length===0&&wt(k,r)),l);if(g.length>0){const k=u&&o.collapsedSections.has("multi_char_general");for(const $ of g)v.add($.avatarId);_++,C.push(`
        <div class="st-pw-folder-section st-pw-subfolder-section" data-section-id="multi_char_general">
          <div class="st-pw-folder-header">
            <div class="st-pw-folder-title-wrap st-pw-folder-toggle" data-section-id="multi_char_general">
              <i class="fa-solid fa-chevron-${k?"right":"down"} st-pw-folder-arrow"></i>
              <i class="fa-solid fa-users-gear st-pw-folder-icon"></i>
              <span class="st-pw-folder-name">多角色通用绑定</span>
              <span class="st-pw-folder-count">${g.length}</span>
            </div>
            ${o.multiSelectMode&&!k&&g.length>0?'<div class="st-pw-folder-actions"><button type="button" class="st-pw-link-btn st-pw-multi-select-section">全选本组</button></div>':""}
          </div>
          ${k?"":`<div class="st-pw-folder-body">${g.map($=>Et($,e)).join("")}</div>`}
        </div>
      `)}}if(d==="all"&&C.length>0){const g=u&&o.collapsedSections.has("other_chars_archive");m.push(`
      <div class="st-pw-folder-section st-pw-parent-folder-section st-pw-char-archive-section" data-section-id="other_chars_archive">
        <div class="st-pw-folder-header">
          <div class="st-pw-folder-title-wrap st-pw-folder-toggle" data-section-id="other_chars_archive">
            <i class="fa-solid fa-chevron-${g?"right":"down"} st-pw-folder-arrow"></i>
            <i class="fa-solid fa-masks-theater st-pw-folder-icon"></i>
            <span class="st-pw-folder-name">其他角色绑定</span>
            <span class="st-pw-folder-count">${v.size}</span>
            <span class="st-pw-tiny-tag">${_}组</span>
          </div>
        </div>
        ${g?"":`<div class="st-pw-subfolders-wrap">${C.join("")}</div>`}
      </div>
    `)}const E=(g,{displayTitle:k=g.name,isSubfolder:$=!1,idx:L=0,total:c=1,allowReorder:p=!1}={})=>{const f=ct(g.members.filter(q=>wt(q,r)),l);if(r&&f.length===0)return"";const A=u&&o.collapsedSections.has(g.id),x=o.batchAssignTarget?.type==="group"&&o.batchAssignTarget?.name===g.name;return`
      <div class="st-pw-folder-section ${$?"st-pw-subfolder-section":""}" data-section-id="${y(g.id)}">
        <div class="st-pw-folder-header">
          <div class="st-pw-folder-title-wrap st-pw-folder-toggle" data-section-id="${y(g.id)}">
            <i class="fa-solid fa-chevron-${A?"right":"down"} st-pw-folder-arrow"></i>
            <i class="fa-${g.isSameNameGroup?"solid fa-user-group":$?"solid fa-folder-tree":"regular fa-folder"} st-pw-folder-icon"></i>
            <span class="st-pw-folder-name" title="${y(k)}">${P(k)}</span>
            <span class="st-pw-folder-count">${g.members.length}</span>
            ${g.isSameNameGroup?'<span class="st-pw-tiny-tag st-pw-samename-tag" title="同名 User 自动聚合分组">同名</span>':""}
          </div>
          <div class="st-pw-folder-actions">
            ${o.multiSelectMode&&!A&&f.length>0?'<button type="button" class="st-pw-link-btn st-pw-multi-select-section" title="全选或取消本组所有可见人设">全选本组</button>':""}
            ${i&&o.multiSelectMode?"":i?ve("分组操作："+k,`
              <button type="button" class="st-pw-open-reorder" data-order-parent="${y($?ot(g.name).parent:"")}"><i aria-hidden="true" class="fa-solid fa-arrows-up-down"></i><span>调整分组顺序</span></button>
              <button type="button" class="st-pw-move-group-btn" data-group-name="${y(g.name)}" data-move-dir="top"><i aria-hidden="true" class="fa-solid fa-angles-up"></i><span>置顶此分组</span></button>
              <button type="button" class="st-pw-open-batch-group" data-group-name="${y(g.name)}"><i aria-hidden="true" class="fa-solid fa-user-plus"></i><span>添加成员</span></button>
              <button type="button" class="st-pw-rename-group-btn" data-group-name="${y(g.name)}"><i aria-hidden="true" class="fa-solid fa-pen"></i><span>重命名</span></button>
              <button type="button" class="st-pw-delete-group-btn st-pw-danger" data-group-name="${y(g.name)}"><i aria-hidden="true" class="fa-solid fa-trash-can"></i><span>删除分组</span></button>`):`
            ${p&&L>1?`<button type="button" class="st-pw-icon-btn st-pw-move-group-btn" data-group-name="${y(g.name)}" data-move-dir="top" title="置顶此分组"><i class="fa-solid fa-angles-up"></i></button>`:""}
            ${p&&L>0?`<button type="button" class="st-pw-icon-btn st-pw-move-group-btn" data-group-name="${y(g.name)}" data-move-dir="up" title="上移分组"><i class="fa-solid fa-arrow-up"></i></button>`:""}
            ${p&&L<c-1?`<button type="button" class="st-pw-icon-btn st-pw-move-group-btn" data-group-name="${y(g.name)}" data-move-dir="down" title="下移分组"><i class="fa-solid fa-arrow-down"></i></button>`:""}
            <button type="button" class="st-pw-icon-btn st-pw-open-batch-group" data-group-name="${y(g.name)}" title="编辑分组（可设上级大类、改名、批量增减组员）">
              <i class="fa-solid fa-user-plus"></i>
            </button>
            <button type="button" class="st-pw-icon-btn st-pw-rename-group-btn" data-group-name="${y(g.name)}" title="编辑分组名称与所属上级大类">
              <i class="fa-solid fa-pen"></i>
            </button>
            <button type="button" class="st-pw-icon-btn st-pw-delete-group-btn" data-group-name="${y(g.name)}" title="删除分组">
              <i class="fa-solid fa-trash-can"></i>
            </button>`}
          </div>
        </div>
        ${x?Ya("group",g.name,t):""}
        ${A?"":`<div class="st-pw-folder-body">${f.length?f.map(q=>Et(q,e,{currentGroupName:g.name})).join(""):`<div class="st-pw-muted-hint">组内暂无 User，${i?"在分组菜单里添加成员":"点右上角小人图标可批量勾选加入"}</div>`}</div>`}
      </div>
    `};if(d.startsWith("group:")){const g=s.find(k=>k.id===d);if(g){const k=E(g,{displayTitle:g.name,isSubfolder:!1,allowReorder:!1});k&&m.push(k)}}else if(d==="all"||d.startsWith("gparent:")){const g=Zt(s),k=d==="all"&&g.length>1;for(let $=0;$<g.length;$++){const L=g[$];if(d.startsWith("gparent:")&&d!==L.sectionId)continue;if(L.kind==="leaf"){const x=E(L.group,{displayTitle:L.group.name,isSubfolder:!1,idx:$,total:g.length,allowReorder:k});x&&m.push(x);continue}const c=L.directGroup?ct(L.directGroup.members.filter(x=>wt(x,r)),l):[],p=[],f=L.children.length>1;for(let x=0;x<L.children.length;x++){const q=L.children[x],O=E(q.group,{displayTitle:q.childName,isSubfolder:!0,idx:x,total:L.children.length,allowReorder:f});O&&p.push(O)}if(r&&c.length===0&&p.length===0)continue;const A=u&&(i||d!==L.sectionId)&&o.collapsedSections.has(L.sectionId);m.push(`
        <div class="st-pw-folder-section st-pw-parent-folder-section" data-section-id="${y(L.sectionId)}">
          <div class="st-pw-folder-header st-pw-parent-folder-header">
            <div class="st-pw-folder-title-wrap st-pw-folder-toggle" data-section-id="${y(L.sectionId)}">
              <i class="fa-solid fa-chevron-${A?"right":"down"} st-pw-folder-arrow"></i>
              <i class="fa-solid fa-folder${A?"":"-open"} st-pw-folder-icon"></i>
              <span class="st-pw-folder-name">${P(L.parentName)}</span>
              <span class="st-pw-folder-count">${L.uniqueCount}</span>
              <span class="st-pw-tiny-tag">${L.children.length}子组</span>
            </div>
            <div class="st-pw-folder-actions">
              ${i&&o.multiSelectMode?"":i?ve("分组操作："+L.parentName,`
                <button type="button" class="st-pw-open-reorder"><i aria-hidden="true" class="fa-solid fa-arrows-up-down"></i><span>调整分组顺序</span></button>
                <button type="button" class="st-pw-open-reorder" data-order-parent="${y(L.parentName)}"><i aria-hidden="true" class="fa-solid fa-list-ol"></i><span>调整子组顺序</span></button>
                <button type="button" class="st-pw-move-parent-group-btn" data-parent-name="${y(L.parentName)}" data-move-dir="top"><i aria-hidden="true" class="fa-solid fa-angles-up"></i><span>置顶此大类</span></button>
                <button type="button" class="st-pw-add-subgroup-btn" data-parent-name="${y(L.parentName)}"><i aria-hidden="true" class="fa-solid fa-folder-plus"></i><span>新建子组</span></button>
                <button type="button" class="st-pw-rename-parent-group-btn" data-parent-name="${y(L.parentName)}"><i aria-hidden="true" class="fa-solid fa-pen"></i><span>编辑大类</span></button>
                <button type="button" class="st-pw-delete-parent-group-btn st-pw-danger" data-parent-name="${y(L.parentName)}"><i aria-hidden="true" class="fa-solid fa-trash-can"></i><span>删除大类</span></button>`):`
              ${k&&$>1?`<button type="button" class="st-pw-icon-btn st-pw-move-parent-group-btn" data-parent-name="${y(L.parentName)}" data-move-dir="top" title="置顶此大类"><i class="fa-solid fa-angles-up"></i></button>`:""}
              ${k&&$>0?`<button type="button" class="st-pw-icon-btn st-pw-move-parent-group-btn" data-parent-name="${y(L.parentName)}" data-move-dir="up" title="上移大类"><i class="fa-solid fa-arrow-up"></i></button>`:""}
              ${k&&$<g.length-1?`<button type="button" class="st-pw-icon-btn st-pw-move-parent-group-btn" data-parent-name="${y(L.parentName)}" data-move-dir="down" title="下移大类"><i class="fa-solid fa-arrow-down"></i></button>`:""}
              <button type="button" class="st-pw-icon-btn st-pw-add-subgroup-btn" data-parent-name="${y(L.parentName)}" title="在「${y(L.parentName)}」下新建子分组">
                <i class="fa-solid fa-folder-plus"></i>
              </button>
              <button type="button" class="st-pw-icon-btn st-pw-rename-parent-group-btn" data-parent-name="${y(L.parentName)}" title="编辑大类「${y(L.parentName)}」（改名 / 批量勾选已有分组并入或移出）">
                <i class="fa-solid fa-pen"></i>
              </button>
              <button type="button" class="st-pw-icon-btn st-pw-delete-parent-group-btn" data-parent-name="${y(L.parentName)}" title="删除大类「${y(L.parentName)}」及其子分组">
                <i class="fa-solid fa-trash-can"></i>
              </button>`}
            </div>
          </div>
          ${A?"":`
                ${c.length>0?`<div class="st-pw-folder-body">${c.map(x=>Et(x,e,{currentGroupName:L.parentName})).join("")}</div>`:""}
                <div class="st-pw-subfolders-wrap">${p.join("")}</div>
              `}
        </div>
      `)}}if(d==="all"||d==="ungrouped"){const g=ct(n.filter(k=>wt(k,r)),l);if(a.length===0&&s.length===0)return g.length?`<div class="st-pw-flat-list-body">${g.map(k=>Et(k,e)).join("")}</div>`:'<div class="st-pw-empty-state">无匹配人设</div>';if(g.length>0||d==="ungrouped"){const k=o.collapsedSections.has("ungrouped");m.push(`
        <div class="st-pw-folder-section" data-section-id="ungrouped">
          <div class="st-pw-folder-header">
            <div class="st-pw-folder-title-wrap st-pw-folder-toggle" data-section-id="ungrouped">
              <i class="fa-solid fa-chevron-${k?"right":"down"} st-pw-folder-arrow"></i>
              <span class="st-pw-folder-name st-pw-muted">未分组</span>
              <span class="st-pw-folder-count">${g.length}</span>
            </div>
            ${o.multiSelectMode&&!k&&g.length>0?'<div class="st-pw-folder-actions"><button type="button" class="st-pw-link-btn st-pw-multi-select-section" title="一键全选未分组人设">全选本组</button></div>':""}
          </div>
          ${k?"":`<div class="st-pw-folder-body">${g.map($=>Et($,e)).join("")}</div>`}
        </div>
      `)}}return m.length?m.join(""):'<div class="st-pw-empty-state">无匹配人设</div>'}function Wt({forceRight:t=!1}={}){const e=K(),a=document.querySelector("#PersonaManagement .persona_management_left_column"),s=document.querySelector("#st_pw_inline_left_panel"),n=document.querySelector("#st_pw_native_persona_helper");if(!e.enhanceNativePersonaPanel){Ee(a),s?.remove(),n?.remove();return}const r=et(),i=r.find(T=>T.isActive)||null,l=Xe(),d=Xt(),b=At()?.name||"",{characterGroups:u,customGroups:m,ungroupedMembers:w,sameNameBuckets:S}=zt(r);if(o.activeFilter.startsWith("char:")&&!u.some(T=>T.id===o.activeFilter)&&(o.activeFilter="all"),o.activeFilter.startsWith("group:")&&!m.some(T=>T.id===o.activeFilter)&&(o.activeFilter="all"),o.activeFilter.startsWith("gparent:")){const T=o.activeFilter.slice(8);m.some(j=>ot(j.name).parent===T)||(o.activeFilter="all")}const h=i||r.find(T=>T.avatarId===o.selectedAvatarId)||r[0]||null;h&&!o.selectedAvatarId&&(o.selectedAvatarId=h.avatarId);const C=document.querySelector("#PersonaManagement"),v=document.querySelector("#PersonaManagement .persona_management_right_column");if(a){let T=s;if(T||(T=document.createElement("div"),T.id="st_pw_inline_left_panel",T.className="st-pw-inline-left-panel",a.insertBefore(T,a.firstChild)),xt(T),!(!t&&document.activeElement&&T.contains(document.activeElement)&&document.activeElement.tagName==="SELECT"))if(o.useRawNativeLeftList){Ee(a);const j=`
          <div class="st-pw-raw-mode-bar">
            <span class="st-pw-muted">当前为原生平铺列表</span>
            <button type="button" class="menu_button st-pw-mini-btn st-pw-toggle-raw-list-btn">
              <i class="fa-solid fa-folder-tree"></i> 切回分组接管视图
            </button>
          </div>
        `;(T.childElementCount===0||o.lastLeftRenderedHtml!==j)&&(o.lastLeftRenderedHtml=j,T.innerHTML=j,T.querySelector(".st-pw-toggle-raw-list-btn")?.addEventListener("click",()=>{o.useRawNativeLeftList=!1,Wt({forceRight:!0})}))}else{ea(a);const j=o.searchQuery.trim().toLowerCase(),D=document.activeElement&&document.activeElement.id==="st_pw_inline_search_input",B=D?document.activeElement.selectionStart:null,Y=`
          ${Za({mode:"inline",searchId:"st_pw_inline_search_input",charSelectId:"st_pw_inline_char_group_select",hostChars:d,currentCharName:b,settings:e,sameNameBuckets:S})}

          ${Ja(r,u,m,w)}
          ${Va(e,d,b,l)}

          <div class="st-pw-persona-list st-pw-inline-persona-list is-view-${y(e.viewMode||"standard")}">
            ${da(r,h?.avatarId,u,m,w,j)}
          </div>
        `;if(T.childElementCount===0||Y!==o.lastLeftRenderedHtml){const $t=T.querySelector(".st-pw-inline-persona-list"),at=$t?$t.scrollTop:o.savedInlineListScrollTop,lt=C?C.scrollTop:0,M=a?a.scrollTop:0,X=T.offsetHeight;if(X>0&&(T.style.minHeight=`${X}px`),o.lastLeftRenderedHtml=Y,T.innerHTML=Y,D){const rt=T.querySelector("#st_pw_inline_search_input");rt&&(rt.focus({preventScroll:!0}),typeof B=="number"&&rt.setSelectionRange(B,B))}const st=T.querySelector("#st_pw_inline_search_input");Kt(st,rt=>{o.searchQuery=rt,o.savedInlineListScrollTop=0,rs(T,h,r)}),T.querySelector(".st-pw-inline-create-btn")?.addEventListener("click",()=>{document.querySelector("#create_dummy_persona")?.click()}),T.querySelector(".st-pw-inline-upload-btn")?.addEventListener("click",async()=>{await ra({targetAvatarId:""})}),T.querySelector(".st-pw-toggle-raw-list-btn")?.addEventListener("click",async()=>{o.useRawNativeLeftList=!0,Wt({forceRight:!0});try{await o.hostPersonasModule?.getUserAvatars?.(!0,bt())}catch{}}),Ne(T,h,r),ss(T);const z=T.querySelector(".st-pw-inline-persona-list");z&&(z.scrollTop=at,z.addEventListener("scroll",()=>{o.savedInlineListScrollTop=z.scrollTop},{passive:!0})),a&&(a.scrollTop=M),C&&(C.scrollTop=lt),requestAnimationFrame(()=>{T.style.minHeight="",z&&Math.abs(z.scrollTop-at)>2&&(z.scrollTop=at),C&&Math.abs(C.scrollTop-lt)>2&&(C.scrollTop=lt)})}}}const _=document.querySelector("#persona_controls")||document.querySelector("#persona_description_lorebook")||document.querySelector("#persona_description");if(!_||!h)return;let E=n;if(E||(E=document.createElement("div"),E.id="st_pw_native_persona_helper",E.className="st-pw-inline-right-workbench"),E.className="st-pw-inline-right-workbench",_.id==="persona_description"?E.nextElementSibling!==_&&_.insertAdjacentElement("beforebegin",E):E.previousElementSibling!==_&&_.insertAdjacentElement("afterend",E),!t&&document.activeElement&&E.contains(document.activeElement)&&(document.activeElement.tagName==="INPUT"||document.activeElement.tagName==="TEXTAREA"||document.activeElement.tagName==="SELECT")&&document.activeElement.type!=="checkbox")return;const g=h.meta,k=h.lorebook||"",$=b&&g.boundCharacters.some(T=>T.toLowerCase()===b.toLowerCase()),L=d.filter(T=>!g.boundCharacters.some(j=>j.toLowerCase()===T.name.toLowerCase())),c=Ot("right:binding"),p=Ot("right:worldbooks"),f=Ot("right:traits"),A=g.extraWorldbooks.filter(T=>T.enabled).length,x=g.traits.filter(T=>T.enabled).length,q=nt(g),O=`${q.length===0?"未分组":q.length===1?`组:${q[0]}`:`${q.length}组:${q[0]}+`} · 绑${g.boundCharacters.length}卡`,U=`
    <!-- 0. 使用足迹统计（聊过几个角色卡 · 几个聊天档 · 聊了多久） -->
    ${ts(h)}

    <!-- 1. 分组、标签与角色分组绑定 -->
    <div class="st-pw-block ${c?"is-block-collapsed":""}">
      <div class="st-pw-block-header">
        ${Mt("right:binding","分组与绑定角色卡",O)}
        <div class="st-pw-inline-header-btns">
          ${!c&&b&&!$?`<button type="button" id="st_pw_bind_current_char_btn" class="menu_button st-pw-mini-btn" data-char="${y(b)}">+ 绑到当前角色「${P(b)}」</button>`:""}
          <button type="button" class="menu_button st-pw-mini-btn st-pw-preview-active-prompt-btn">生效预览</button>
          <button type="button" class="menu_button st-pw-mini-btn st-pw-native-wardrobe-btn" title="打开独立双栏大窗口">独立窗口</button>
        </div>
      </div>

      ${c?"":`
            <div class="st-pw-detail-meta-inputs">
              <input type="text" id="st_pw_detail_tags" class="text_pole" placeholder="标签 (逗号分隔)" value="${y(g.tags.join(", "))}" />
            </div>

            ${ca(h,e)}

            ${Xa(h,L,b)}
          `}
    </div>

    <!-- 1.5 变体克隆 & 状态快照预设 -->
    ${es(h)}

    <!-- 2. 世界书绑定（主世界书 + 附加世界书） -->
    <div class="st-pw-block ${p?"is-block-collapsed":""}">
      <div class="st-pw-block-header">
        ${Mt("right:worldbooks","世界书绑定",`${k?`主:${k}`:"未绑主书"}${A?` · +${A}书`:""}`)}
      </div>
      ${p?"":`
            <div class="st-pw-wb-bind-row">
              <span class="st-pw-field-label">主世界书</span>
              <select id="st_pw_primary_book_select" class="text_pole st-pw-flex-select">
                <option value="">— 未绑定 —</option>
                ${l.map(T=>`<option value="${y(T)}" ${k===T?"selected":""}>${P(T)}</option>`).join("")}
              </select>
              <button type="button" class="menu_button st-pw-mini-btn st-pw-act-popup-book" data-book="${y(k)}" ${k?"":"disabled"}>
                查看条目
              </button>
              <button type="button" class="menu_button st-pw-mini-btn st-pw-act-jump-book" data-book="${y(k)}" ${k?"":"disabled"}>
                跳转编辑器
              </button>
            </div>

            <div class="st-pw-wb-bind-row">
              <span class="st-pw-field-label">附加书</span>
              <select id="st_pw_add_extra_book_select" class="text_pole st-pw-flex-select">
                <option value="">添加额外关联世界书…</option>
                ${l.filter(T=>T!==k&&!g.extraWorldbooks.some(j=>j.name===T)).map(T=>`<option value="${y(T)}">${P(T)}</option>`).join("")}
              </select>
              <button type="button" id="st_pw_add_extra_book_btn" class="menu_button st-pw-mini-btn">添加</button>
            </div>

            ${g.extraWorldbooks.length>0?`
                  <div class="st-pw-compact-rows">
                    ${g.extraWorldbooks.map((T,j)=>`
                          <div class="st-pw-compact-row ${T.enabled?"":"is-disabled"}" data-idx="${j}">
                            <input type="checkbox" class="st-pw-toggle-extra-book" data-idx="${j}" ${T.enabled?"checked":""} />
                            <span class="st-pw-row-main-text">${P(T.name)}</span>
                            <button type="button" class="menu_button st-pw-mini-btn st-pw-act-popup-book" data-book="${y(T.name)}">条目</button>
                            <button type="button" class="menu_button st-pw-mini-btn st-pw-act-jump-book" data-book="${y(T.name)}">跳转</button>
                            <button type="button" class="st-pw-icon-btn st-pw-remove-extra-book" data-idx="${j}" title="移除"><i class="fa-solid fa-xmark"></i></button>
                          </div>
                        `).join("")}
                  </div>
                `:""}
          `}
    </div>

    <!-- 3. 随身设定 & 私密备注 -->
    <div class="st-pw-block ${f?"is-block-collapsed":""}">
      <div class="st-pw-block-header">
        ${Mt("right:traits",`随身设定 (${x}/${g.traits.length})`,`${x}/${g.traits.length} 启用${g.note?" · 有备注":""}`)}
        ${f?"":'<button type="button" id="st_pw_add_trait_btn" class="menu_button st-pw-mini-btn">+ 添加设定</button>'}
      </div>
      ${f?"":`
            ${g.traits.length===0?'<div class="st-pw-muted-hint">可添加随该 User 独立开关的补充设定片段（支持常驻或关键词触发）。</div>':`
                  <div class="st-pw-compact-rows">
                    ${g.traits.map((T,j)=>{const D=o.expandedTraitIdx===j,B=T.triggerMode==="keyword";return`
                          <div class="st-pw-trait-row ${T.enabled?"":"is-disabled"}" data-idx="${j}">
                            <div class="st-pw-compact-row">
                              <input type="checkbox" class="st-pw-trait-enable" data-idx="${j}" ${T.enabled?"checked":""} />
                              <button type="button" class="st-pw-mode-tag ${B?"is-keyword":"is-constant"} st-pw-trait-toggle-mode" data-idx="${j}" title="点击切换常驻 / 关键词">
                                <span class="st-pw-dot"></span>${B?"关键词":"常驻"}
                              </button>
                              <span class="st-pw-row-main-text st-pw-trait-expand" data-idx="${j}">
                                ${P(T.title||`设定 #${j+1}`)}
                                ${B&&T.keywords?`<small class="st-pw-muted"> (${P(T.keywords)})</small>`:""}
                              </span>
                              <button type="button" class="st-pw-icon-btn st-pw-trait-expand" data-idx="${j}">
                                <i class="fa-solid fa-chevron-${D?"up":"down"}"></i>
                              </button>
                              <button type="button" class="st-pw-icon-btn st-pw-trait-delete" data-idx="${j}" title="删除">
                                <i class="fa-solid fa-xmark"></i>
                              </button>
                            </div>
                            ${D?`
                                  <div class="st-pw-trait-editor">
                                    <div class="st-pw-form-grid">
                                      <input type="text" class="text_pole st-pw-trait-title" data-idx="${j}" placeholder="标题" value="${y(T.title)}" />
                                      <input type="text" class="text_pole st-pw-trait-keywords" data-idx="${j}" placeholder="触发关键词（逗号分隔，仅关键词模式生效）" value="${y(T.keywords||"")}" />
                                    </div>
                                    <textarea class="text_pole st-pw-trait-content" data-idx="${j}" rows="4" placeholder="设定内容…">${P(T.content||"")}</textarea>
                                  </div>
                                `:""}
                          </div>
                        `}).join("")}
                  </div>
                `}
            <div class="st-pw-inline-note-row">
              <input type="text" id="st_pw_private_note" class="text_pole" placeholder="私密备注（仅自己可见，不发给 AI）…" value="${y(g.note)}" />
            </div>
          `}
    </div>
  `;if(E.childElementCount>0&&U===o.lastRightRenderedHtml)return;const H=C?C.scrollTop:0,Q=v?v.scrollTop:0,Z=E.offsetHeight;Z>0&&(E.style.minHeight=`${Z}px`),o.lastRightRenderedHtml=U,E.innerHTML=U,xt(E),E.querySelector(".st-pw-native-wardrobe-btn")?.addEventListener("click",()=>{qe(h.avatarId)}),Ne(E,h,r),v&&(v.scrollTop=Q),C&&(C.scrollTop=H),requestAnimationFrame(()=>{E.style.minHeight="",C&&Math.abs(C.scrollTop-H)>2&&(C.scrollTop=H)})}function F(){Ae();const t=et().find(n=>n.isActive),e=document.querySelector("#st_pw_drawer_active_user"),a=document.querySelector("#st_pw_drawer_primary_book"),s=document.querySelector("#st_pw_drawer_extra_summary");if(e){const n=t?nt(t.meta):[];e.textContent=t?`${t.name}${n.length?` (${n.join(" / ")})`:""}`:"未检测到"}if(a&&(a.textContent=t?.lorebook||"未绑定"),s){const n=t?t.meta.extraWorldbooks.filter(i=>i.enabled).length:0,r=t?t.meta.traits.filter(i=>i.enabled).length:0;s.textContent=`${n} 附加书 · ${r} 随身设定`}Wt(),qt()}function sr(t,{isBoundToChar:e=!1,isHighlighted:a=!1,showUnlinkBtn:s=!1,selectedAvatarId:n=""}={}){const r=t.meta.extraWorldbooks.filter(w=>w.enabled).length,i=t.meta.traits.filter(w=>w.enabled).length,l=Array.isArray(t.meta.presets)?t.meta.presets:[],d=kt(t.avatarId),b=d.charCount>0||d.chatCount>0||d.durationMs>0,u=Ct(t.avatarId),m=n&&n===t.avatarId;return`
    <div class="st-pw-persona-item st-pw-picker-card ${m?"is-selected":""} ${t.isActive?"is-active-user":""}" data-avatar-id="${y(t.avatarId)}">
      <img class="st-pw-item-avatar b-loaded loaded" src="${y(t.avatarUrl)}" data-real-src="${y(t.avatarUrl)}" data-no-lazy="1" data-loaded="true" data-avatar-id="${y(t.avatarId)}" data-fallback-src="${y(u)}" decoding="async" alt="" />
      <div class="st-pw-item-main">
        <div class="st-pw-item-title-line">
          <span class="st-pw-item-name">${P(t.name)}</span>
          ${La(t.meta)}
          ${a?'<span class="st-pw-tiny-tag st-pw-used-tag" title="本聊天档内曾使用过此 User">本档曾用</span>':""}
          ${t.isActive?'<span class="st-pw-tiny-tag">当前</span>':""}
        </div>
        <div class="st-pw-item-sub-line">
          ${t.lorebook?`<span class="st-pw-item-book">${P(t.lorebook)}</span>`:'<span class="st-pw-muted">未绑书</span>'}
          ${r?`<span>+${r}书</span>`:""}
          ${i?`<span>· ${i}设定</span>`:""}
          ${b?`<span class="st-pw-usage-badge">· ${d.charCount}角/${d.chatCount}档/${ze(d.durationMs)}</span>`:""}
          ${t.meta.note?`<span class="st-pw-muted">· ${P(t.meta.note)}</span>`:""}
        </div>
        ${l.length>0?`
              <div class="st-pw-picker-preset-row">
                ${l.map(w=>`
                      <button type="button" class="st-pw-picker-preset-pill ${t.meta.activePresetId===w.id?"is-active-preset":""}" data-avatar-id="${y(t.avatarId)}" data-preset-id="${y(w.id)}" title="选用此 User 并立即切换至状态快照「${y(w.name)}」">
                        <i class="fa-solid fa-bolt"></i> ${P(w.name)}
                      </button>
                    `).join("")}
              </div>
            `:""}
      </div>
      <div class="st-pw-item-actions">
        <button type="button" class="st-pw-fav-btn ${t.meta.favorite?"is-fav":""}" data-avatar-id="${y(t.avatarId)}" title="收藏">
          <i class="fa-${t.meta.favorite?"solid":"regular"} fa-star"></i>
        </button>
        ${s&&e?`
              <button type="button" class="st-pw-icon-btn st-pw-picker-unlink-one" data-avatar-id="${y(t.avatarId)}" title="从当前角色移出此绑定">
                <i class="fa-solid fa-link-slash"></i>
              </button>
            `:""}
        <button type="button" class="menu_button st-pw-mini-btn ${m?"st-pw-primary-btn":""} st-pw-picker-choose-btn" data-avatar-id="${y(t.avatarId)}">
          ${m?"✓ 已选":"选用"}
        </button>
      </div>
    </div>
  `}function pa(t,{title:e="选择本次聊天 User 人设",subtitle:a="",currentChar:s=null,connectedIds:n=[],highlightedIds:r=new Set,selectedAvatarId:i="",compactEmbed:l=!1,hasRemoveAllBtn:d=!1,onSelect:b=null,onKeepCurrent:u=null,onRemoveAll:m=null,onOpenWardrobe:w=null}={}){if(!t)return;const S=K(),h=String(s?.name||"").trim();let C="",v=!1,_=new Set(o.collapsedSections);const E=c=>{const p=new Set(n.filter(Boolean));if(h){const f=h.toLowerCase();for(const A of c)A.meta.boundCharacters.some(x=>x.toLowerCase()===f)&&p.add(A.avatarId)}return p},g=et();let k=E(g).size>0?"char_bound":"all";function $(){t.querySelectorAll(".st-pw-picker-folder-toggle").forEach(c=>{c.addEventListener("click",p=>{p.stopPropagation();const f=c.getAttribute("data-section-id");f&&(_.has(f)?_.delete(f):_.add(f),L())})}),t.querySelectorAll(".st-pw-fav-btn").forEach(c=>{c.addEventListener("click",p=>{p.stopPropagation();const f=c.getAttribute("data-avatar-id");if(!f)return;const A=it(f);A.favorite=!A.favorite,R(),W(),L()})}),t.querySelectorAll(".st-pw-picker-unlink-one").forEach(c=>{c.addEventListener("click",async p=>{p.stopPropagation();const f=c.getAttribute("data-avatar-id");!f||!h||(await ee(f,h),L())})}),t.querySelectorAll(".st-pw-picker-preset-pill").forEach(c=>{c.addEventListener("click",async p=>{p.stopPropagation();const f=c.getAttribute("data-avatar-id"),A=c.getAttribute("data-preset-id")||"";f&&await b?.({avatarId:f,presetId:A,autoBind:v})})}),t.querySelectorAll(".st-pw-picker-card").forEach(c=>{c.addEventListener("click",async p=>{if(p.target.closest(".st-pw-fav-btn")||p.target.closest(".st-pw-picker-unlink-one")||p.target.closest(".st-pw-picker-preset-pill"))return;p.stopPropagation();const f=c.getAttribute("data-avatar-id");f&&await b?.({avatarId:f,presetId:"",autoBind:v})})})}function L(c=!1){const p=et(),f=p.find(M=>M.isActive)||null,A=E(p),{customGroups:x}=zt(p),q=S.sortBy||"default",O=S.viewMode||"standard",U=C.trim().toLowerCase(),H=Zt(x);k==="char_bound"&&A.size===0&&(k="all"),k.startsWith("group:")&&!x.some(M=>M.id===k)&&(k=A.size>0?"char_bound":"all"),k.startsWith("gparent:")&&!H.some(M=>M.kind==="parent"&&M.sectionId===k)&&(k=A.size>0?"char_bound":"all");const Q=document.activeElement&&t.contains(document.activeElement)&&document.activeElement.classList.contains("st-pw-picker-search"),Z=Q?document.activeElement.selectionStart:null,T=t.querySelector(".st-pw-picker-list"),j=T?T.scrollTop:0;let D="";const B=M=>sr(M,{isBoundToChar:A.has(M.avatarId),isHighlighted:r.has(M.avatarId),showUnlinkBtn:!!h,selectedAvatarId:i});if(k==="char_bound"){const M=ct(p.filter(X=>A.has(X.avatarId)&&wt(X,U)),q);D=M.length?`<div class="st-pw-flat-list-body">${M.map(B).join("")}</div>`:'<div class="st-pw-empty-state">无匹配的绑定人设，可切换上方「全部」或分组标签选用其他 User</div>'}else if(k==="fav"){const M=ct(p.filter(X=>X.meta.favorite&&wt(X,U)),q);D=M.length?`<div class="st-pw-flat-list-body">${M.map(B).join("")}</div>`:'<div class="st-pw-empty-state">暂无收藏的 User</div>'}else if(k==="chatted"){const M=ct(p.filter(X=>{const st=kt(X.avatarId);return(st.chatCount>0||st.durationMs>0)&&wt(X,U)}),q);D=M.length?`<div class="st-pw-flat-list-body">${M.map(B).join("")}</div>`:'<div class="st-pw-empty-state">暂无有聊天记录的 User</div>'}else if(k.startsWith("gparent:")){const M=k.slice(8),X=ct(p.filter(st=>nt(st.meta).some(z=>ot(z).parent===M)&&wt(st,U)),q);D=X.length?`<div class="st-pw-flat-list-body">${X.map(B).join("")}</div>`:'<div class="st-pw-empty-state">该大类下无匹配 User</div>'}else if(k.startsWith("group:")){const M=x.find(st=>st.id===k),X=ct((M?M.members:[]).filter(st=>wt(st,U)),q);D=X.length?`<div class="st-pw-flat-list-body">${X.map(B).join("")}</div>`:'<div class="st-pw-empty-state">该分组下无匹配 User</div>'}else if(!U&&x.length>0){const M=[];if(A.size>0&&h){const z=`picker_char:${h}`,rt=_.has(z),mt=ct(p.filter(dt=>A.has(dt.avatarId)),q);M.push(`
            <div class="st-pw-folder-section" data-section-id="${y(z)}">
              <div class="st-pw-folder-header">
                <div class="st-pw-folder-title-wrap st-pw-picker-folder-toggle" data-section-id="${y(z)}">
                  <i class="fa-solid fa-chevron-${rt?"right":"down"} st-pw-folder-arrow"></i>
                  <i class="fa-solid fa-user-tag st-pw-folder-icon"></i>
                  <span class="st-pw-folder-name">${P(h)}（当前角色绑定）</span>
                  <span class="st-pw-folder-count">${mt.length}</span>
                </div>
              </div>
              ${rt?"":`<div class="st-pw-folder-body">${mt.map(B).join("")}</div>`}
            </div>
          `)}for(const z of H)if(z.kind==="leaf"){const rt=z.group,mt=_.has(rt.id),dt=ct(rt.members,q);if(dt.length===0)continue;M.push(`
              <div class="st-pw-folder-section" data-section-id="${y(rt.id)}">
                <div class="st-pw-folder-header">
                  <div class="st-pw-folder-title-wrap st-pw-picker-folder-toggle" data-section-id="${y(rt.id)}">
                    <i class="fa-solid fa-chevron-${mt?"right":"down"} st-pw-folder-arrow"></i>
                    <i class="fa-${rt.isSameNameGroup?"solid fa-user-group":"regular fa-folder"} st-pw-folder-icon"></i>
                    <span class="st-pw-folder-name">${P(rt.name)}</span>
                    <span class="st-pw-folder-count">${dt.length}</span>
                    ${rt.isSameNameGroup?'<span class="st-pw-tiny-tag st-pw-samename-tag">同名</span>':""}
                  </div>
                </div>
                ${mt?"":`<div class="st-pw-folder-body">${dt.map(B).join("")}</div>`}
              </div>
            `)}else{if(z.uniqueCount===0)continue;const rt=_.has(z.sectionId),mt=z.directGroup?ct(z.directGroup.members,q):[],dt=z.children.map(yt=>{const Ft=ct(yt.group.members,q);if(Ft.length===0)return"";const Vt=_.has(yt.group.id);return`
                  <div class="st-pw-folder-section st-pw-subfolder-section" data-section-id="${y(yt.group.id)}">
                    <div class="st-pw-folder-header">
                      <div class="st-pw-folder-title-wrap st-pw-picker-folder-toggle" data-section-id="${y(yt.group.id)}">
                        <i class="fa-solid fa-chevron-${Vt?"right":"down"} st-pw-folder-arrow"></i>
                        <i class="fa-solid fa-folder-tree st-pw-folder-icon"></i>
                        <span class="st-pw-folder-name">${P(yt.childName)}</span>
                        <span class="st-pw-folder-count">${Ft.length}</span>
                      </div>
                    </div>
                    ${Vt?"":`<div class="st-pw-folder-body">${Ft.map(B).join("")}</div>`}
                  </div>
                `}).filter(Boolean).join("");M.push(`
              <div class="st-pw-folder-section st-pw-parent-folder-section" data-section-id="${y(z.sectionId)}">
                <div class="st-pw-folder-header st-pw-parent-folder-header">
                  <div class="st-pw-folder-title-wrap st-pw-picker-folder-toggle" data-section-id="${y(z.sectionId)}">
                    <i class="fa-solid fa-chevron-${rt?"right":"down"} st-pw-folder-arrow"></i>
                    <i class="fa-solid fa-folder${rt?"":"-open"} st-pw-folder-icon"></i>
                    <span class="st-pw-folder-name">${P(z.parentName)}</span>
                    <span class="st-pw-folder-count">${z.uniqueCount}</span>
                    <span class="st-pw-tiny-tag">${z.children.length}子组</span>
                  </div>
                </div>
                ${rt?"":`
                      ${mt.length?`<div class="st-pw-folder-body">${mt.map(B).join("")}</div>`:""}
                      <div class="st-pw-subfolders-wrap">${dt}</div>
                    `}
              </div>
            `)}const X=new Set(x.flatMap(z=>z.members.map(rt=>rt.avatarId))),st=ct(p.filter(z=>!X.has(z.avatarId)&&!A.has(z.avatarId)),q);if(st.length>0){const z=_.has("picker_ungrouped");M.push(`
            <div class="st-pw-folder-section" data-section-id="picker_ungrouped">
              <div class="st-pw-folder-header">
                <div class="st-pw-folder-title-wrap st-pw-picker-folder-toggle" data-section-id="picker_ungrouped">
                  <i class="fa-solid fa-chevron-${z?"right":"down"} st-pw-folder-arrow"></i>
                  <span class="st-pw-folder-name st-pw-muted">其他未分组</span>
                  <span class="st-pw-folder-count">${st.length}</span>
                </div>
              </div>
              ${z?"":`<div class="st-pw-folder-body">${st.map(B).join("")}</div>`}
            </div>
          `)}D=M.length?M.join(""):'<div class="st-pw-empty-state">暂无人设</div>'}else{const M=ct(p.filter(X=>wt(X,U)),q);D=M.length?`<div class="st-pw-flat-list-body">${M.map(B).join("")}</div>`:'<div class="st-pw-empty-state">无匹配人设</div>'}if(c&&T){T.innerHTML=D,T.scrollTop=0,$();return}const Y=p.filter(M=>M.meta.favorite).length,$t=p.filter(M=>{const X=kt(M.avatarId);return X.chatCount>0||X.durationMs>0}).length;if(t.innerHTML=`
      <div class="st-pw-picker-wrap ${l?"is-compact-embed":""}">
        ${l?"":`
              <div class="st-pw-picker-header">
                <div class="st-pw-picker-title-group">
                  ${s?.avatarUrl?`<img class="st-pw-picker-char-avatar" src="${y(s.avatarUrl)}" alt="" onerror="this.style.display='none'" />`:'<i class="fa-solid fa-masks-theater st-pw-picker-icon"></i>'}
                  <div class="st-pw-picker-titles">
                    <div class="st-pw-picker-main-title">${P(e)}</div>
                    <div class="st-pw-picker-sub-title">
                      ${a?`${P(a)} · `:""}当前使用：<strong>${P(f?.name||"无")}</strong>
                    </div>
                  </div>
                </div>
              </div>
            `}

        <div class="st-pw-picker-toolbar">
          <input type="text" class="text_pole st-pw-picker-search st-pw-themed-search" placeholder="搜索 User、分组、标签、世界书…" value="${y(C)}" autocomplete="off" />
          <select class="text_pole st-pw-sort-select st-pw-picker-sort" title="排序方式">
            <option value="default" ${q==="default"?"selected":""}>排序：默认</option>
            <option value="recent" ${q==="recent"?"selected":""}>排序：最近使用</option>
            <option value="duration" ${q==="duration"?"selected":""}>排序：聊天时长</option>
            <option value="chats" ${q==="chats"?"selected":""}>排序：聊天档数</option>
            <option value="fav" ${q==="fav"?"selected":""}>排序：收藏优先</option>
            <option value="name" ${q==="name"?"selected":""}>排序：名称 A-Z</option>
          </select>
          <div class="st-pw-view-seg" role="group" aria-label="视图切换">
            <button type="button" class="st-pw-view-seg-btn ${O==="standard"?"active":""}" data-view-mode="standard" title="标准双行视图"><i class="fa-solid fa-bars"></i></button>
            <button type="button" class="st-pw-view-seg-btn ${O==="compact"?"active":""}" data-view-mode="compact" title="紧凑单行视图"><i class="fa-solid fa-grip-lines"></i></button>
            <button type="button" class="st-pw-view-seg-btn ${O==="grid"?"active":""}" data-view-mode="grid" title="头像宫格视图"><i class="fa-solid fa-border-all"></i></button>
          </div>
        </div>

        <div class="st-pw-group-tabs st-pw-picker-tabs">
          ${A.size>0?`
                <button type="button" class="st-pw-filter-pill ${k==="char_bound"?"active":""}" data-picker-tab="char_bound">
                  <i class="fa-solid fa-star"></i> 当前角色绑定 (${A.size})
                </button>
              `:""}
          <button type="button" class="st-pw-filter-pill ${k==="all"?"active":""}" data-picker-tab="all">
            全部 (${p.length})
          </button>
          ${$t>0?`<button type="button" class="st-pw-filter-pill ${k==="chatted"?"active":""}" data-picker-tab="chatted">已聊过 (${$t})</button>`:""}
          ${Y>0?`<button type="button" class="st-pw-filter-pill ${k==="fav"?"active":""}" data-picker-tab="fav">收藏 (${Y})</button>`:""}
          ${H.length<=3&&x.length<=4?H.map(M=>M.kind==="parent"?`
                        <button type="button" class="st-pw-filter-pill ${k===M.sectionId?"active":""}" data-picker-tab="${y(M.sectionId)}">
                          <i class="fa-solid fa-folder-open"></i> ${P(M.parentName)} (${M.uniqueCount})
                        </button>
                      `:`
                        <button type="button" class="st-pw-filter-pill ${k===M.group.id?"active":""}" data-picker-tab="${y(M.group.id)}">
                          ${P(M.group.name)} (${M.group.members.length})
                        </button>
                      `).join(""):`
                <select class="text_pole st-pw-char-filter-select st-pw-picker-group-select ${k.startsWith("group:")||k.startsWith("gparent:")?"is-active-select":""}">
                  <option value="all">按分组筛选 (${x.length})…</option>
                  ${H.map(M=>{if(M.kind==="leaf")return`<option value="${y(M.group.id)}" ${k===M.group.id?"selected":""}>📁 ${P(M.group.name)} (${M.group.members.length})</option>`;const X=`<option value="${y(M.sectionId)}" ${k===M.sectionId?"selected":""}>📁 ${P(M.parentName)} · 全部 (${M.uniqueCount})</option>`,st=M.children.map(z=>`<option value="${y(z.group.id)}" ${k===z.group.id?"selected":""}>　├ 📂 ${P(z.childName)} (${z.group.members.length})</option>`).join("");return X+st}).join("")}
                </select>
              `}
        </div>

        <div class="st-pw-persona-list st-pw-picker-list is-view-${y(O)}">
          ${D}
        </div>

        <div class="st-pw-picker-footer">
          <div class="st-pw-picker-footer-left">
            ${h?`
                  <label class="st-pw-picker-bind-chk" title="勾选后，若从「全部」或其他分组选用了尚未绑定此角色的 User，会自动将其加入「${y(h)}」的角色组">
                    <input type="checkbox" class="st-pw-picker-auto-bind" ${v?"checked":""} />
                    <span>顺便绑到「${P(h)}」</span>
                  </label>
                `:""}
          </div>
          ${l?"":`
                <div class="st-pw-picker-footer-btns">
                  ${d&&A.size>0?'<button type="button" class="menu_button st-pw-mini-btn st-pw-picker-remove-all-btn">清空此卡绑定</button>':""}
                  <button type="button" class="menu_button st-pw-mini-btn st-pw-picker-open-wardrobe-btn">
                    <i class="fa-solid fa-id-card-clip"></i> 打开人设管理
                  </button>
                  <button type="button" class="menu_button st-pw-mini-btn st-pw-primary-btn st-pw-picker-keep-btn">
                    保持当前 (${P(f?.name||"不切换")})
                  </button>
                </div>
              `}
        </div>
      </div>
    `,xt(t),Q){const M=t.querySelector(".st-pw-picker-search");M&&(M.focus({preventScroll:!0}),typeof Z=="number"&&M.setSelectionRange(Z,Z))}const at=t.querySelector(".st-pw-picker-list");at&&j>0&&(at.scrollTop=j);const lt=t.querySelector(".st-pw-picker-search");lt?.addEventListener("keydown",M=>{M.key==="Enter"&&(M.preventDefault(),M.stopPropagation())}),Kt(lt,M=>{C=M,L(!0)}),t.querySelector(".st-pw-picker-sort")?.addEventListener("change",M=>{S.sortBy=M.target.value||"default",M.target.blur?.(),R(),W(),L()}),t.querySelectorAll(".st-pw-view-seg-btn[data-view-mode]").forEach(M=>{M.addEventListener("click",X=>{X.stopPropagation(),S.viewMode=M.getAttribute("data-view-mode")||"standard",R(),W(),L()})}),t.querySelectorAll("[data-picker-tab]").forEach(M=>{M.addEventListener("click",X=>{X.stopPropagation(),k=M.getAttribute("data-picker-tab")||"all",L()})}),t.querySelector(".st-pw-picker-group-select")?.addEventListener("change",M=>{k=M.target.value||"all",M.target.blur?.(),L()}),t.querySelector(".st-pw-picker-auto-bind")?.addEventListener("change",M=>{v=!!M.target.checked}),$(),t.querySelector(".st-pw-picker-keep-btn")?.addEventListener("click",M=>{M.stopPropagation(),u?.()}),t.querySelector(".st-pw-picker-remove-all-btn")?.addEventListener("click",M=>{M.stopPropagation(),m?.()}),t.querySelector(".st-pw-picker-open-wardrobe-btn")?.addEventListener("click",M=>{M.stopPropagation(),w?.()})}L()}async function $e({avatarId:t,presetId:e="",autoBind:a=!1,charName:s="",lockToChatIfEnabled:n=!0}={}){if(t){if(await gt(),a&&s&&await Tt(t,s,{skipRefresh:!0}),await fe(t,{allowChatAutoLock:n}),e){const r=et().find(i=>i.avatarId===t);r&&await Te(r,e)}if(n)try{const r=J();typeof o.hostPersonasModule?.lockPersona=="function"?await o.hostPersonasModule.lockPersona("chat"):typeof o.hostPersonasModule?.setPersonaLockState=="function"?await o.hostPersonasModule.setPersonaLockState(!0,"chat"):r.chatMetadata&&typeof r.chatMetadata=="object"&&(r.chatMetadata.persona=t,r.saveMetadataDebounced?.()),r.chatMetadata&&typeof r.chatMetadata=="object"&&!r.chatMetadata.persona&&(r.chatMetadata.persona=t,r.saveMetadataDebounced?.())}catch{}W(),F()}}function _e(t){let e=null,a,s=!1;try{e=J().powerUserSettings||globalThis.power_user,e&&e.default_persona&&(a=e.default_persona,s=!0,e.default_persona=null)}catch{}const n=()=>{s&&e&&!e.default_persona&&(e.default_persona=a)};try{const i=(J()?.Popup||o.hostPopupModule?.Popup)?.util?.popups?.find(l=>l?.dlg===t);if(i&&typeof i.complete=="function"){Promise.resolve(i.complete(null)).finally(()=>{setTimeout(n,35)});return}}catch{}const r=t.querySelector(".popup-button-ok");if(r)r.click();else try{t.close?.()}catch{}setTimeout(n,35)}function rr(t){if(!(t instanceof HTMLElement)||t.dataset.stPwTaken==="1"||!K().takeoverChatPersonaSelector)return;const e=t.querySelector(".popup-content"),a=e?.querySelector(".persona-list.avatars_inline");if(!e||!a)return;t.dataset.stPwTaken="1";const s=new Map,n=new Set;if(a.querySelectorAll('.avatar[data-type="persona"][data-pid]').forEach(u=>{const m=String(u.getAttribute("data-pid")||"").trim();m&&(s.set(m,u),u.classList.contains("is_active")&&n.add(m))}),o.pendingNewChatPersonaChoice&&o.pendingNewChatPersonaChoice.confirmed&&o.pendingNewChatPersonaChoice.suppressPopupUntil>Date.now()){const u=o.pendingNewChatPersonaChoice;u.consumedByPopup=!0,o.pendingNewChatPersonaChoice=null,t.style.display="none",t.style.opacity="0",t.style.pointerEvents="none",setTimeout(async()=>{u.autoBind&&u.charName&&await Tt(u.avatarId,u.charName,{skipRefresh:!0});const m=s.get(u.avatarId);m?(m.click(),setTimeout(async()=>{if(it(u.avatarId).lastUsedAt=Date.now(),u.presetId&&!u.appliedFallback){const w=et().find(S=>S.avatarId===u.avatarId);w&&await Te(w,u.presetId)}R(),F()},50)):(_e(t),u.appliedFallback||setTimeout(async()=>{await $e({avatarId:u.avatarId,presetId:u.presetId,autoBind:!1,charName:u.charName,lockToChatIfEnabled:!0})},40))},0);return}const r=At(),i=t.querySelector('.popup-controls .popup-button-custom[data-result="2"]'),l=e.querySelector("h3")?.textContent?.trim()||"";t.classList.add("st-pw-chat-picker-dialog"),Array.from(e.children).forEach(u=>{u instanceof HTMLElement&&(u.style.display="none")});const d=document.createElement("div");d.className="st-pw-chat-picker-host",d.addEventListener("mousedown",u=>u.stopPropagation()),d.addEventListener("touchstart",u=>u.stopPropagation(),{passive:!0}),e.appendChild(d);const b=r?.name?`为「${r.name}」选择聊天 User`:l||"选择聊天 User 人设";pa(d,{title:b,subtitle:s.size>0?`已关联 ${s.size} 套人设，也可切到全部分组任选`:"",currentChar:r,connectedIds:[...s.keys()],highlightedIds:n,hasRemoveAllBtn:!!i,onSelect:async({avatarId:u,presetId:m,autoBind:w})=>{w&&r?.name&&await Tt(u,r.name,{skipRefresh:!0});const S=s.get(u);S?(S.click(),setTimeout(async()=>{try{if(it(u).lastUsedAt=Date.now(),m){const h=et().find(C=>C.avatarId===u);h&&await Te(h,m)}R(),F()}catch{}},60)):(_e(t),setTimeout(async()=>{await $e({avatarId:u,presetId:m,autoBind:!1,charName:r?.name||"",lockToChatIfEnabled:!0})},40))},onKeepCurrent:()=>{_e(t)},onRemoveAll:async()=>{if(r?.name){const u=r.name.toLowerCase();for(const m of et())m.meta.boundCharacters.some(w=>w.toLowerCase()===u)&&(m.meta.boundCharacters=m.meta.boundCharacters.filter(w=>w.toLowerCase()!==u));R(),W()}i?i.click():_e(t),setTimeout(()=>F(),50)},onOpenWardrobe:()=>{_e(t),setTimeout(()=>ae(),40)}})}function or(t){if(!(t instanceof HTMLElement)||t.dataset.stPwNewChatEnhanced==="1"||!K().takeoverChatPersonaSelector)return;const e=t.querySelector("#del_chat_checkbox"),a=t.querySelector(".popup-content");if(!e||!a)return;t.dataset.stPwNewChatEnhanced="1",o.pendingNewChatPersonaChoice=null;const s=At();let n=!1,r="",i="",l=!1;const d=document.createElement("div");d.className="st-pw-newchat-inline-box",d.addEventListener("mousedown",u=>u.stopPropagation()),d.addEventListener("touchstart",u=>u.stopPropagation(),{passive:!0}),a.appendChild(d),t.querySelector(".popup-button-ok")?.addEventListener("click",()=>{r&&(o.pendingNewChatPersonaChoice={avatarId:r,presetId:i,autoBind:l,charName:s?.name||"",confirmed:!0,consumedByPopup:!1,appliedFallback:!1,suppressPopupUntil:Date.now()+5e3})},!0),t.querySelector(".popup-button-cancel")?.addEventListener("click",()=>{o.pendingNewChatPersonaChoice=null}),t.addEventListener("cancel",()=>{o.pendingNewChatPersonaChoice=null});function b(){const u=et(),m=u.find(C=>C.isActive)||u[0]||null,w=r&&u.find(C=>C.avatarId===r)||m,S=i&&w?(w.meta?.presets||[]).find(C=>C.id===i):null,h=s?.name?u.filter(C=>C.meta.boundCharacters.some(v=>v.toLowerCase()===s.name.toLowerCase())).length:0;if(t.classList.toggle("st-pw-newchat-expanded-dialog",n),d.innerHTML=`
      <div class="st-pw-newchat-bar ${r?"has-explicit-choice":""}">
        <div class="st-pw-newchat-cur">
          ${w?`<img class="st-pw-newchat-avatar b-loaded loaded" src="${y(w.avatarUrl)}" data-avatar-id="${y(w.avatarId)}" data-fallback-src="${y(Ct(w.avatarId))}" alt="" />`:""}
          <div class="st-pw-newchat-info">
            <div class="st-pw-newchat-label">
              ${r?"已选新档 User：":"新聊天 User："}<strong>${P(w?.name||"默认")}</strong>
              ${S?`<span class="st-pw-tiny-tag">⚡ ${P(S.name)}</span>`:""}
            </div>
            <div class="st-pw-newchat-sub">
              ${!r&&h>=2?`该角色绑有 ${h} 套人设（点确定后将弹出人设选择，也可在此提前选定）`:w?.lorebook?`主世界书：${P(w.lorebook)}`:"可点右侧按分组切换新档人设"}
            </div>
          </div>
        </div>
        <button type="button" class="menu_button st-pw-mini-btn st-pw-newchat-toggle-btn">
          <i class="fa-solid fa-id-card-clip"></i> ${n?"收起列表 ▴":"按分组选人设 ▾"}
        </button>
      </div>
      ${n?'<div class="st-pw-newchat-picker-mount"></div>':""}
    `,xt(d),d.querySelector(".st-pw-newchat-toggle-btn")?.addEventListener("click",C=>{C.stopPropagation(),n=!n,b()}),n){const C=d.querySelector(".st-pw-newchat-picker-mount");pa(C,{currentChar:s,selectedAvatarId:r||m?.avatarId||"",compactEmbed:!0,onSelect:async({avatarId:v,presetId:_,autoBind:E})=>{r=v,i=_||"",l=!!E,n=!1,b()}})}}b()}function nr(t,e=[]){let a=document.querySelector("#st_pw_chat_picker_modal");a||(a=document.createElement("div"),a.id="st_pw_chat_picker_modal",a.className="st-pw-modal-backdrop",document.body.appendChild(a)),Me(a),Gt(a),a.classList.remove("st-pw-hidden"),a.innerHTML=`
    <div class="st-pw-wb-dialog st-pw-standalone-picker-dialog" role="dialog" aria-modal="true">
      <div class="st-pw-chat-picker-host"></div>
    </div>
  `;const s=a.querySelector(".st-pw-chat-picker-host");pa(s,{title:t?.name?`为「${t.name}」选择本次聊天 User`:"选择聊天 User 人设",subtitle:e.length>0?`检测到 ${e.length} 套关联人设`:"",currentChar:t,connectedIds:e.map(n=>n.avatarId),onSelect:async({avatarId:n,presetId:r,autoBind:i})=>{a.classList.add("st-pw-hidden"),await $e({avatarId:n,presetId:r,autoBind:i,charName:t?.name||"",lockToChatIfEnabled:!0})},onKeepCurrent:()=>{a.classList.add("st-pw-hidden")},onOpenWardrobe:()=>{a.classList.add("st-pw-hidden"),ae()}})}function os(t){t instanceof HTMLElement&&t.matches?.("dialog.popup")&&(t.querySelector(".persona-list.avatars_inline")?rr(t):t.querySelector("#del_chat_checkbox")&&or(t))}function ir(){if(o.popupObserver||typeof MutationObserver!="function"||!document.body)return;try{document.querySelectorAll("dialog.popup").forEach(e=>os(e))}catch{}const t=new MutationObserver(e=>{for(const a of e)for(const s of a.addedNodes||[])s instanceof HTMLElement&&os(s)});try{t.observe(document.body,{childList:!0}),o.popupObserver=t,o.disposers.push(()=>{t.disconnect(),o.popupObserver=null})}catch{}}function lr(){Bt(),F();const t=K();if(o.pendingNewChatPersonaChoice&&o.pendingNewChatPersonaChoice.confirmed&&o.pendingNewChatPersonaChoice.suppressPopupUntil>Date.now()){const e=o.pendingNewChatPersonaChoice;setTimeout(async()=>{e.consumedByPopup||e.appliedFallback||(e.appliedFallback=!0,await $e({avatarId:e.avatarId,presetId:e.presetId,autoBind:e.autoBind,charName:e.charName,lockToChatIfEnabled:!0}))},320);return}try{const e=At();if(!e?.name)return;const a=et().filter(s=>s.meta.boundCharacters.some(n=>n.toLowerCase()===e.name.toLowerCase()));if(typeof o.hostPersonasModule?.setCharacterDedicatedPersonaEntries=="function"&&a.length>=1){const s=J();if(a.length>=2&&e.avatar){const l=(s.characters||[]).find(d=>d?.avatar===e.avatar);l&&he(l).length>0&&o.hostPersonasModule.setCharacterDedicatedPersonaEntries(e.avatar,[],{restoreRemovedToGlobal:!0}).catch(()=>{})}const n=(Array.isArray(s.chat)?s.chat:[]).some(l=>l?.is_user),r=!!s.chatMetadata?.persona,i=`${e.avatar||e.name}::${s.chatId||""}`;if(!n&&!r&&o.lastLukerPromptedChatKey!==i){if(a.length>=2&&t.takeoverChatPersonaSelector){o.lastLukerPromptedChatKey=i,setTimeout(()=>{document.querySelector("dialog.st-pw-chat-picker-dialog[open]")||nr(e,a)},90);return}if(a.length===1&&t.autoSwitchOnCharacterChat){o.lastLukerPromptedChatKey=i,setTimeout(()=>{$e({avatarId:a[0].avatarId,charName:e.name,lockToChatIfEnabled:!0})},90);return}}}if(!t.autoSwitchOnCharacterChat)return;if(a.length>0&&!a.some(s=>s.isActive)){const s=a.map(n=>n.name).join(" / ");globalThis.toastr?.info?.(`当前角色「${e.name}」组内有 ${a.length} 套人设：${s}`)}}catch{}}function cr(){try{const t=J(),{SlashCommandParser:e,SlashCommand:a,SlashCommandArgument:s,ARGUMENT_TYPE:n}=t;if(!e?.addCommandObject||!a?.fromProps||e.commands?.pwardrobe)return;e.addCommandObject(a.fromProps({name:"pwardrobe",aliases:["userwardrobe"],callback:async(r,i)=>{const l=String(i??"").trim();if(!l)return ae(),"";const d=et().find(b=>b.name.toLowerCase()===l.toLowerCase()||b.avatarId.toLowerCase()===l.toLowerCase());return d?(await fe(d.avatarId),d.name):(ae(),"")},unnamedArgumentList:s?.fromProps?[s.fromProps({description:"User 名字（留空打开管理面板）",typeList:n?.STRING?[n.STRING]:["string"],isRequired:!1})]:[],helpString:"<div>打开 User 人设管理，或直接按名字切换当前 User。</div>"}))}catch(t){console.warn(`[${tt}] 注册斜杠命令跳过:`,t)}}async function ns(t){const e=String(t||"").trim();if(!e)return;const a=[`User Avatars/${encodeURIComponent(e)}`];try{const s=J();typeof s.getThumbnailUrl=="function"&&!o.personaThumbnailUnsupported&&a.push(s.getThumbnailUrl("persona",e))}catch{}await Promise.all(a.map(s=>fetch(s,{cache:"reload"}).catch(()=>{})))}function dr(){const t="__TAURITAVERN_HANDLE_BACK__";if(globalThis[t]?._stPwWrapped||!Fe()&&typeof globalThis[t]!="function")return;const e=typeof globalThis[t]=="function"?globalThis[t]:null,a=()=>Aa()?e?!!e():!1:za()?!0:e?!!e():!1;a._stPwWrapped=!0,a._stPwPrev=e,globalThis[t]=a,o.disposers.push(()=>{globalThis[t]===a&&(e?globalThis[t]=e:delete globalThis[t])})}async function is(){try{const t=J(),e=typeof t.getRequestHeaders=="function"?t.getRequestHeaders():{},a=await fetch("/api/extensions/discover",{method:"GET",headers:e});if(!a.ok)return{found:!1,isGlobal:!1};const s=await a.json();if(!Array.isArray(s))return{found:!1,isGlobal:!1};const n=s.find(r=>r?.name===_a||String(r?.name||"").endsWith(`/${tt}`));return{found:!!n,isGlobal:n?.type==="global"}}catch{return{found:!1,isGlobal:!1}}}async function pr({manual:t=!1}={}){if(o.isCheckingUpdate||o.isUpdatingExtension)return!1;if(!t){if(!K().autoCheckUpdate)return!1;try{globalThis.sessionStorage?.getItem(le)==="1"&&(o.updateAvailable=!0,W(),F());const s=Number(globalThis.sessionStorage?.getItem(De)||0);if(s>0&&Date.now()-s<ks)return o.updateAvailable}catch{}}o.isCheckingUpdate=!0,t&&(W(),F());const e=typeof AbortController<"u"?new AbortController:null,a=e?setTimeout(()=>e.abort(),12e3):null;try{const s=await is();o.updateScopeGlobal=s.isGlobal;const n=J(),r=typeof n.getRequestHeaders=="function"?n.getRequestHeaders():{"Content-Type":"application/json"},i=await fetch("/api/extensions/version",{method:"POST",headers:r,body:JSON.stringify({extensionName:tt,global:s.isGlobal}),...e?{signal:e.signal}:{}});if(!i.ok)return t&&globalThis.toastr?.warning?.("无法连接更新检查接口，请确认酒馆网络通畅或在扩展管理中查看"),!1;const l=await i.json();try{globalThis.sessionStorage?.setItem(De,String(Date.now()))}catch{}if(!l?.remoteUrl){o.updateAvailable=!1;try{globalThis.sessionStorage?.removeItem(le)}catch{}return t&&globalThis.toastr?.info?.("当前为本地文件夹拷贝安装（未绑定 Git 仓库），如需在线一键更新建议通过仓库链接安装"),!1}if(l.isUpToDate===!1){o.updateAvailable=!0,t&&(o.updateDismissedThisSession=!1);try{globalThis.sessionStorage?.setItem(le,"1")}catch{}return(t||!o.hasShownAutoUpdateToast)&&(o.hasShownAutoUpdateToast=!0,globalThis.toastr?.info?.("检测到新版本可更新！打开人设栏点顶部「一键更新」即可直接升级。","User 人设管理 · 发现新版本 ✨",{timeOut:8500,onclick:()=>{ae()}})),!0}o.updateAvailable=!1;try{globalThis.sessionStorage?.removeItem(le)}catch{}if(t){const d=l.currentCommitHash?` · ${String(l.currentCommitHash).slice(0,7)}`:"";globalThis.toastr?.success?.(`当前已是最新版本 (v${Ss}${d})`)}return!1}catch{return t&&globalThis.toastr?.warning?.("检查更新超时，请稍后再试或前往扩展管理手动更新"),!1}finally{a&&clearTimeout(a),o.isCheckingUpdate=!1,W(),F()}}async function ur(){if(o.isUpdatingExtension)return!1;o.isUpdatingExtension=!0,W(),F();try{const t=await is(),e=J(),a=typeof e.getRequestHeaders=="function"?e.getRequestHeaders():{"Content-Type":"application/json"},s=await fetch("/api/extensions/update",{method:"POST",headers:a,body:JSON.stringify({extensionName:tt,global:t.isGlobal})});if(!s.ok){const n=await s.text().catch(()=>"");return globalThis.toastr?.error?.(`自动更新未完成：${n||s.statusText}（可前往酒馆扩展管理中手动更新）`),!1}o.updateAvailable=!1,o.updateDismissedThisSession=!1;try{globalThis.sessionStorage?.removeItem(le),globalThis.sessionStorage?.setItem(De,String(Date.now()))}catch{}return await Promise.all(["index.js","style.css","manifest.json"].map(n=>fetch(`/scripts/extensions/${_a}/${n}`,{cache:"reload"}).catch(()=>{}))),o.isUpdatingExtension=!1,W(),F(),await St("更新已完成 ✨","User 人设管理已拉取最新版本并刷新缓存！现在立即重新加载页面使新功能生效吗？")?(R(),location.reload()):globalThis.toastr?.success?.("更新已完成，下次刷新页面后生效"),!0}catch(t){return globalThis.toastr?.error?.(`更新失败：${t?.message||t}`),!1}finally{o.isUpdatingExtension&&(o.isUpdatingExtension=!1,W(),F())}}async function ls(){if(o.initialized)return;o.initialized=!0,Ea(),await ka(),await gt(),await ft(),K(),me(),be(),cr(),Us(),ir(),Bt(),F(),ue(450),o.updateCheckTimerId&&clearTimeout(o.updateCheckTimerId),o.updateCheckTimerId=setTimeout(()=>{o.updateCheckTimerId=null},3200);const t=i=>{if(o.lastUserInteractionAt=Date.now(),i.key==="Escape"){if(Aa())return;za()&&i.stopPropagation()}};document.addEventListener("keydown",t),o.disposers.push(()=>document.removeEventListener("keydown",t));const e=()=>{o.lastUserInteractionAt=Date.now()};document.addEventListener("mousedown",e,{passive:!0}),document.addEventListener("touchstart",e,{passive:!0}),o.disposers.push(()=>{document.removeEventListener("mousedown",e),document.removeEventListener("touchstart",e)});const a=setInterval(()=>{try{if(document.hidden||Date.now()-o.lastUserInteractionAt>12e4)return;const i=J(),l=bt();if(!l)return;let d="",b="";if(i.groupId){const w=(Array.isArray(i.groups)?i.groups:[]).find(S=>String(S?.id)===String(i.groupId));if(!w)return;d=String(w.avatar_url||`group:${w.id}`).trim(),b=String(w.chat_id||i.chatId||(typeof i.getCurrentChatId=="function"?i.getCurrentChatId():"")||"active_group_chat").replace(/\.jsonl$/i,"").trim()}else{const w=i.characterId;if(w==null||Number(w)<0)return;const S=i.characters?.[w];if(!S?.avatar)return;d=String(S.avatar).trim(),b=String(S.chat||i.chatId||(typeof i.getCurrentChatId=="function"?i.getCurrentChatId():"")||"active_chat").replace(/\.jsonl$/i,"").trim()}if(!d||!b)return;const u=it(l),m=`${d}::${b}`;u.usageStats.chats[m]?(u.usageStats.chats[m].durationMs=(Number(u.usageStats.chats[m].durationMs)||0)+15e3,u.usageStats.chats[m].lastActive=Date.now()):u.usageStats.extraLiveMs=(Number(u.usageStats.extraLiveMs)||0)+15e3,o.lastUsageDirty=!0}catch{}},15e3);o.disposers.push(()=>clearInterval(a));const s=()=>{document.hidden&&o.lastUsageDirty&&(o.lastUsageDirty=!1,R())};document.addEventListener("visibilitychange",s),o.disposers.push(()=>document.removeEventListener("visibilitychange",s));const n=i=>{const l=i.target;if(!(l instanceof HTMLInputElement)||l.id!=="avatar_upload_file"||!l.files||l.files.length===0)return;const d=document.querySelector("#avatar_upload_overwrite")?.value?.trim()||bt();for(const b of[700,2e3,4200])setTimeout(async()=>{const u=Date.now();d&&(o.avatarCacheBust.set(d,u),await ns(d));const m=bt();m&&(o.avatarCacheBust.set(m,u),m!==d&&await ns(m)),await ft(),W(),F()},b)};document.addEventListener("change",n,!0),o.disposers.push(()=>document.removeEventListener("change",n,!0));const r=document.querySelector("#persona-management-button > .drawer-toggle");if(r){const i=l=>{l?.target&&document.querySelector("#PersonaManagement")?.contains(l.target)||setTimeout(()=>{Wt(),ue(120)},30)};r.addEventListener("click",i),o.disposers.push(()=>r.removeEventListener("click",i))}try{const i=J(),{eventSource:l}=i,d=i.eventTypes||i.event_types;if(l&&d){const b=(w,S)=>{w&&(l.on(w,S),o.disposers.push(()=>l.removeListener?.(w,S)))},u=async()=>{await ka(),await gt(),dr(),await ft(),me(),be(),W(),Bt(),F(),ue(350)},m=()=>{o.lastUserInteractionAt=Date.now(),o.lastUsageDirty&&(o.lastUsageDirty=!1,R()),Bt(),F()};b(d.APP_READY,u),b(d.SETTINGS_LOADED_AFTER,u),b(d.EXTENSION_SETTINGS_LOADED,u),b(d.CHAT_LOADED,()=>{Bt(),F(),ue(300)}),b(d.CHAT_CHANGED,()=>{o.lastUsageDirty&&(o.lastUsageDirty=!1,R()),lr(),ue(300)}),b(d.MESSAGE_SENT,m),b(d.MESSAGE_RECEIVED,m),b(d.GENERATION_ENDED,m),b(d.SETTINGS_UPDATED,F),b(d.WORLDINFO_UPDATED,()=>{o.worldbookCache.clear(),F()}),b(d.PERSONA_CHANGED,()=>{Bt(),F()}),b(d.PERSONA_CREATED,async()=>{await ft(),W(),F()}),b(d.PERSONA_UPDATED,()=>{W(),F()}),b(d.PERSONA_RENAMED,()=>{W(),F()}),b(d.PERSONA_DELETED,async()=>{await ft(),W(),F()})}}catch(i){console.warn(`[${tt}] 事件订阅警告:`,i)}}async function mr(){await ls()}async function br(){for(o.updateCheckTimerId&&(clearTimeout(o.updateCheckTimerId),o.updateCheckTimerId=null),o.harvestTimerId&&(clearTimeout(o.harvestTimerId),o.harvestTimerId=null),o.autoStatsScanTimerId&&(clearTimeout(o.autoStatsScanTimerId),o.autoStatsScanTimerId=null),o.avatarCacheSaveTimer&&(clearTimeout(o.avatarCacheSaveTimer),o.avatarCacheSaveTimer=null);o.disposers.length;){const t=o.disposers.pop();try{t?.()}catch{}}se(),Es(),document.querySelector("#PersonaManagement")?.classList.remove("st-pw-harvesting-drawer"),Ee(document.querySelector("#PersonaManagement .persona_management_left_column")),document.querySelector("#st_pw_inline_left_panel")?.remove(),document.querySelector("#st_pw_group_member_modal")?.remove(),document.querySelector("#st_pw_chat_picker_modal")?.remove(),document.querySelector("#stm_pw_wardrobe_modal")?.remove(),document.querySelector("#st_pw_wb_inspector_modal")?.remove(),document.querySelector("#st_pw_preview_modal")?.remove(),document.querySelector("#st_pw_native_persona_helper")?.remove(),document.querySelector("#st_pw_topbar_btn")?.remove(),document.querySelector("#st_pw_wand_btn")?.remove(),document.querySelector("#st_persona_wardrobe_settings")?.remove(),document.querySelector("#st_pw_share_pack_file_input")?.remove(),o.worldbookCache.clear(),o.initialized=!1}async function hr(){o.worldbookCache.clear()}async function ua({backgroundHooks:t=!1}={}){o.initialized||(t?await ls():(Ea(),await gt(),await ft(),K(),me()))}async function wr(t,e={}){if(await ua({backgroundHooks:!1}),!t.isConnected)return;o.inlineOptions=e;const{initialAvatarId:a}=e;o.wardrobeDetailPage=!!a,a&&(o.savedModalDetailScrollTop=0,o.multiSelectMode=!1,o.multiSelectedIds.clear(),o.wardrobeDraft=null),o.wardrobeReorderParent=null,o.wardrobeListScrollers=[],o.wardrobeExpandedBlocks=new Set;const s=et(),n=bt();a?o.selectedAvatarId=a:(!o.selectedAvatarId||!s.some(i=>i.avatarId===o.selectedAvatarId))&&(o.selectedAvatarId=n||s[0]?.avatarId||null);let r=document.querySelector("#stm_pw_wardrobe_modal");r||(r=document.createElement("div"),r.id="stm_pw_wardrobe_modal"),r.className="st-pw-modal-backdrop stm-embedded-wardrobe",r.parentElement!==t&&(t.innerHTML="",t.appendChild(r)),Gt(r),xt(r),r.classList.remove("st-pw-hidden"),W(),qt({force:!0})}function fr(){const t=o.wardrobeDraft;return!!(t&&(t.desc!==t.saved.desc||t.note!==t.saved.note))}function gr(){o.editorResizeObserver?.disconnect(),o.editorResizeObserver=null,o.inlineOptions=null,o.wardrobeListScrollers=[],o.wardrobeDraft=null;const t=document.querySelector("#stm_pw_wardrobe_modal");t&&t.classList.contains("stm-embedded-wardrobe")&&(t.wardrobePopoverCleanup?.(),t.wardrobeCharacterPickerCleanup?.(),t.classList.add("st-pw-hidden"),t.remove())}async function vr(t=null){await ua({backgroundHooks:!1}),o.inlineOptions=null;const e=document.querySelector("#stm_pw_wardrobe_modal");e&&e.classList.contains("stm-embedded-wardrobe")&&(e.classList.remove("stm-embedded-wardrobe"),document.body.appendChild(e)),qe(t)}async function yr(t,e,a,s){typeof globalThis.PersonaWardrobe_interceptGeneration=="function"&&await globalThis.PersonaWardrobe_interceptGeneration(t,e,a,s)}export{na as clonePersonaVariant,ua as ensureBundledWardrobeInitialized,ia as exportPersonaSharePack,fr as hasInlineWardrobeDraft,Ha as importPersonaSharePackData,wr as mountInlineWardrobe,mr as onActivate,hr as onClean,br as onDisable,vr as openStandaloneWardrobeModal,yr as runBundledWardrobeInterceptor,gr as unmountInlineWardrobe};
