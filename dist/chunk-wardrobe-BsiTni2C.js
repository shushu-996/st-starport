import{fJ as ba,fK as ps,fL as us,fM as ms,fN as wa,fO as bs,t as ie,fP as Jt,fQ as ha,fR as ws,fS as hs}from"./chunk-index-CzNW_ICg.js";function fa(t,e=[]){const a=new Set(t);return[...e.filter(s=>a.delete(s)),...a]}function fs(t,e,a,s,n=""){if(e===a)return t;const r=c=>c.split("/")[0];if(n){const c=t.filter(b=>b!==n&&r(b)===n);if(!c.includes(e)||!c.includes(a))return t;const m=c.filter(b=>b!==e);m.splice(m.indexOf(a)+Number(s),0,e);let u=0;return t.map(b=>b!==n&&r(b)===n?m[u++]:b)}const i=new Map;for(const c of t){const m=r(c);i.has(m)||i.set(m,[]),i.get(m).push(c)}if(!i.has(e)||!i.has(a))return t;const l=[...i.keys()].filter(c=>c!==e);return l.splice(l.indexOf(a)+Number(s),0,e),l.flatMap(c=>i.get(c))}function gs(t){const e=t.slice(0,4096).replace(/<!--[^]*?(?:-->|$)|<(script|style)\b[^>]*>[^]*?(?:<\/\1\s*>|$)/gi," ").replace(/<\/?[\p{L}_][^<>]*>/gu," ").replace(/!?\[([^\]\n]*)\]\([^()\n]*\)/g,"$1").replace(/^[\t ]*(?:#{1,6}|[-*>])\s+|\*\*|__|~~|`/gm,"").replace(/\s+/g," ").trim(),a=Array.from(e);return a.length>64?a.slice(0,64).join("")+"…":e}const Re=12*1024**2,ga=64*1024**2,vs=["image/png","image/jpeg","image/webp","image/gif"];function va(t){const e=(a,s=0)=>a.every((n,r)=>t[s+r]===n);if(e([137,80,78,71,13,10,26,10]))return"image/png";if(e([255,216,255]))return"image/jpeg";if(e([71,73,70,56])&&(t[4]===55||t[4]===57)&&t[5]===97)return"image/gif";if(e([82,73,70,70])&&e([87,69,66,80],8))return"image/webp"}const ya=t=>({name:typeof t.name=="string"&&t.name?t.name.slice(0,300):"头像",...t.original===!0?{original:!0}:{},...typeof t.sourceHash=="string"?{sourceHash:t.sourceHash.slice(0,512)}:{}}),$a=t=>({enabled:t.enabled===!0,interval:us(typeof t.interval=="number"?t.interval:1),mode:t.mode==="random"?"random":"ordered"});function ys(t=fetch){const e=[],a=new Map;let s=0;return{assets:e,async add(n){if(!n.images.length)return;const r=[];for(const i of n.images){const l=ba(i.path);if(!l)throw new Error("轮换池中有无法读取的图片地址");let c=a.get(l);if(c===void 0){const m=await t(l,{mode:"same-origin",redirect:"error"});if(!m.ok)throw new Error(`读不到轮换图片「${i.name}」`);const u=await m.blob();if(u.size>Re)throw new Error(`轮换图片「${i.name}」超过 12 MB`);const b=new Uint8Array(await u.arrayBuffer()),w=va(b);if(!w)throw new Error(`轮换图片「${i.name}」不是支持的图片格式`);if(s+=Math.ceil(b.length/3)*4,s>ga)throw new Error("轮换图片打包后超过 64 MB，请分批导出");c=e.push(`data:${w};base64,${ps(b)}`)-1,a.set(l,c)}r.push({asset:c,...ya({...i})})}return{...$a(n),images:r}}}}function $s(t){if(typeof t!="string"||t.length>Re*4/3+80)return;const e=t.indexOf(","),a=vs.find(n=>t.slice(0,e)===`data:${n};base64`);if(!a)return;const s=t.slice(e+1);if(!(!s||s.length%4!==0||/[^A-Za-z0-9+/=]/.test(s)))try{const n=atob(s);if(n.length>Re)return;const r=Uint8Array.from(n,i=>i.charCodeAt(0));return va(r)!==a?void 0:new File([r],"头像",{type:a})}catch{return}}function _s(t,e){const a=new Map;let s=0;async function n(r){const i=Array.isArray(t)?t[r]:null;if(typeof i!="string"||s+i.length>ga)return;s+=i.length;const l=$s(i);if(l)try{return ba((await e(l)).path)}catch{return}}return async r=>{if(!r||typeof r!="object")return{skipped:0};const i=r;if(!Array.isArray(i.images))return{skipped:0};const l=[];for(const m of i.images){if(!m||typeof m!="object"||!Number.isSafeInteger(m.asset)||m.asset<0)continue;a.has(m.asset)||a.set(m.asset,n(m.asset));const u=await a.get(m.asset);u&&l.push({path:u,...ya(m)})}const c=i.images.length-l.length;return l.length?{rotation:{...$a(i),images:l},skipped:c}:{skipped:c}}}const Y="st-persona-wardrobe",_a="third-party/st-persona-wardrobe",Ss="1.8.0",ks=900*1e3,De="st_pw_last_update_check_ts",le="st_pw_update_available_cache",As=new Set(["现代都市","西幻奇幻","赛博科幻","古风仙侠","无限流/规则","古风","现代","西幻","科幻","无限流"]),Sa=Object.freeze({enabled:!0,enhanceNativePersonaPanel:!0,takeoverChatPersonaSelector:!0,showTopbarButton:!1,showWandButton:!0,autoSwitchOnCharacterChat:!0,autoGroupSameName:!1,excludedAutoSameNames:[],autoCheckUpdate:!0,scanDepth:5,sortBy:"default",viewMode:"standard",collapsedSections:[],collapsedRightBlocks:[],groups:[],profiles:{},avatarUrlCache:{}}),We=6,o={initialized:!1,disposers:[],activeFilter:"all",collapsedSections:new Set,hydratedCollapsedFromSettings:!1,expandedBoundCharsForAvatar:new Set,popupObserver:null,pendingNewChatPersonaChoice:null,lastLukerPromptedChatKey:"",batchAssignTarget:null,searchQuery:"",selectedAvatarId:null,multiSelectMode:!1,multiSelectedIds:new Set,lastMultiClickedAvatarId:"",expandedTraitIdx:null,showStatsDetail:!1,isScanningHistory:!1,scanProgressText:"",wardrobeScanProgress:null,hasCompletedAutoStatsScan:!1,autoStatsScanTimerId:null,cachedHostCharacters:[],lastUserInteractionAt:Date.now(),useRawNativeLeftList:!1,diskAvatarSet:null,diskAvatarFetched:!1,personaThumbnailUnsupported:!1,avatarCacheBust:new Map,resolvedExternalAvatars:new Map,whitePlaceholderIds:new Set,isHarvestingAvatars:!1,hasCompletedFullHarvestThisSession:!1,harvestTimerId:null,avatarCacheSaveTimer:null,_probeCanvas:null,lastLeftRenderedHtml:"",lastRightRenderedHtml:"",lastModalRenderedHtml:"",inlineOptions:null,savedInlineListScrollTop:0,desktopSidebarWidth:0,editorResizeObserver:null,savedModalListScrollTop:0,savedModalDetailScrollTop:0,lastUsageDirty:!1,lastExcludedOrphanCount:0,lastMergedDuplicateCount:0,worldbookCache:new Map,lastPromptInjectedSummary:[],minimizedReturnPill:null,updateAvailable:!1,updateDismissedThisSession:!1,updateScopeGlobal:!1,isCheckingUpdate:!1,isUpdatingExtension:!1,updateCheckTimerId:null,hasShownAutoUpdateToast:!1,hostPersonasModule:null,hostWorldInfoModule:null,hostPopupModule:null};function Fe(){return!!(globalThis.__TAURITAVERN__||globalThis.__TAURITAVERN_MAIN_READY__||globalThis.__TAURI_RUNNING__||globalThis.__TAURI__)}async function ka(){const t=globalThis.__TAURITAVERN__?.ready??globalThis.__TAURITAVERN_MAIN_READY__;if(t&&typeof t.then=="function")try{await Promise.race([t,new Promise(e=>setTimeout(e,8e3))])}catch(e){console.warn(`[${Y}] 等待 TauriTavern 就绪返回告警:`,e)}}function D(){o.lastLeftRenderedHtml="",o.lastRightRenderedHtml="",o.lastModalRenderedHtml=""}async function ft(){try{const t=K(),e=typeof t.getRequestHeaders=="function"?{...t.getRequestHeaders({omitContentType:!0})}:{};delete e["Content-Type"],delete e["content-type"];const a=await fetch("/api/avatars/get",{method:"POST",headers:e});if(a.ok){const s=await a.json();if(Array.isArray(s))return o.diskAvatarSet=new Set(s.map(n=>String(n||"").trim()).filter(Boolean)),o.diskAvatarFetched=!0,o.diskAvatarSet}}catch(t){console.warn(`[${Y}] 读取 /api/avatars/get 跳过:`,t)}return o.diskAvatarSet}function K(){const t=globalThis.SillyTavern?.getContext?.();if(!t)throw new Error(`[${Y}] SillyTavern.getContext() 不可用`);return t}async function gt(){if(!o.hostPersonasModule)try{o.hostPersonasModule=await import("/scripts/personas.js")}catch{try{o.hostPersonasModule=await import("/scripts/personas.js")}catch{}}if(!o.hostWorldInfoModule)try{o.hostWorldInfoModule=await import("/scripts/world-info.js")}catch{try{o.hostWorldInfoModule=await import("/scripts/world-info.js")}catch{}}if(!o.hostPopupModule)try{o.hostPopupModule=await import("/scripts/popup.js")}catch{try{o.hostPopupModule=await import("/scripts/popup.js")}catch{}}}function P(t){const e=globalThis.SillyTavern?.libs?.DOMPurify;return e?.sanitize?e.sanitize(String(t??"")):String(t??"").replaceAll("&","&amp;").replaceAll("<","&lt;").replaceAll(">","&gt;").replaceAll('"',"&quot;").replaceAll("'","&#39;")}function y(t){return String(t??"").replaceAll("&","&amp;").replaceAll('"',"&quot;").replaceAll("'","&#39;").replaceAll("<","&lt;").replaceAll(">","&gt;")}function Aa(){if(document.querySelector("dialog[open]:not([closing])"))return!0;const t=document.querySelector("#dialogue_popup");return!!(t&&Ba(t))}async function ce(t,e="",{subtitle:a="",placeholder:s=""}={}){const n=y(t||""),r=a?y(a):null,i=String(e??"");try{const l=K(),c=l.Popup||o.hostPopupModule?.Popup;if(typeof c?.show?.input=="function"){const b=await c.show.input(n,r,i,{placeholder:s,rows:1});return b==null?null:String(b)}const m=l.callGenericPopup||o.hostPopupModule?.callGenericPopup,u=l.POPUP_TYPE?.INPUT??o.hostPopupModule?.POPUP_TYPE?.INPUT??2;if(typeof m=="function"){const b=r?`<h3>${n}</h3><div>${r}</div>`:n,w=await m(b,u,i,{placeholder:s,rows:1});return w===!1||w===null||w===void 0?null:String(w)}}catch(l){console.warn(`[${Y}] Popup.show.input 降级:`,l)}return!Fe()&&typeof window.prompt=="function"?window.prompt(a?`${t}
${a}`:t,i):null}async function St(t,e=""){const a=y(t||""),s=e?y(e):null;try{const n=K(),r=n.Popup||o.hostPopupModule?.Popup;if(typeof r?.show?.confirm=="function")return!!await r.show.confirm(a,s);const i=n.callGenericPopup||o.hostPopupModule?.callGenericPopup,l=n.POPUP_TYPE?.CONFIRM??o.hostPopupModule?.POPUP_TYPE?.CONFIRM??1;if(typeof i=="function"){const c=s?`<h3>${a}</h3><div>${s}</div>`:a;return!!await i(c,l)}}catch(n){console.warn(`[${Y}] Popup.show.confirm 降级:`,n)}return!Fe()&&typeof window.confirm=="function"?window.confirm(e?`${t}
${e}`:t):!1}function X(){const t=K();t.extensionSettings[Y]||(t.extensionSettings[Y]=structuredClone(Sa));const e=t.extensionSettings[Y];for(const[a,s]of Object.entries(Sa))(!Object.hasOwn(e,a)||e[a]===void 0)&&(e[a]=structuredClone(s));if(Array.isArray(e.groups)||(e.groups=[]),Array.isArray(e.excludedAutoSameNames)||(e.excludedAutoSameNames=[]),e.autoGroupSameName=!!e.autoGroupSameName,Array.isArray(e.collapsedSections)||(e.collapsedSections=[]),Array.isArray(e.collapsedRightBlocks)||(e.collapsedRightBlocks=[]),["default","recent","duration","chats","fav","name"].includes(e.sortBy)||(e.sortBy="default"),["standard","compact","grid"].includes(e.viewMode)||(e.viewMode="standard"),o.hydratedCollapsedFromSettings||(o.collapsedSections=new Set(e.collapsedSections.map(a=>String(a||"").trim()).filter(Boolean)),o.hydratedCollapsedFromSettings=!0),(!e.profiles||typeof e.profiles!="object")&&(e.profiles={}),!e.avatarUrlCache||typeof e.avatarUrlCache!="object")e.avatarUrlCache={};else for(const[a,s]of Object.entries(e.avatarUrlCache))wt(s)&&delete e.avatarUrlCache[a];if(!e._cleanedLegacyPresetGroups){const a=new Set(Object.values(e.profiles).flatMap(s=>Array.isArray(s?.groups)?s.groups:[s?.group]).map(s=>String(s||"").trim()).filter(Boolean));e.groups=e.groups.filter(s=>!As.has(s)||a.has(s)),e._cleanedLegacyPresetGroups=!0}return e._migratedHideRedundantTopbar||(e.showTopbarButton=!1,e._migratedHideRedundantTopbar=!0),e._defaultCollapsedOtherCharsArchive||(e.collapsedSections.includes("other_chars_archive")||e.collapsedSections.push("other_chars_archive"),o.collapsedSections.add("other_chars_archive"),e._defaultCollapsedOtherCharsArchive=!0),e}function R(){try{K().saveSettingsDebounced?.()}catch(t){console.warn(`[${Y}] saveSettingsDebounced 失败:`,t)}}const Cs=["--st-pw-base-tint","--st-pw-chat-tint","--st-pw-text","--st-pw-em","--st-pw-accent","--st-pw-dialog-bg","--st-pw-card-bg","--st-pw-card-inner-bg","--st-pw-header-bg","--st-pw-parent-header-bg","--st-pw-subfolder-bg","--st-pw-input-bg","--st-pw-pill-bg","--st-pw-pill-active-bg","--st-pw-btn-bg","--st-pw-hover-bg","--st-pw-selected-bg","--st-pw-badge-bg","--st-pw-border","--st-pw-border-subtle","--st-pw-border-strong","--st-pw-shadow"];function Ca(t){const e=String(t||"").trim();if(!e||e==="transparent"||e==="none")return null;const a=e.match(/^rgba?\(\s*([\d.]+)\s*[, ]\s*([\d.]+)\s*[, ]\s*([\d.]+)(?:\s*[,/]\s*([\d.]+%?))?\s*\)$/i);if(a){const n=Math.max(0,Math.min(255,Math.round(Number(a[1])||0))),r=Math.max(0,Math.min(255,Math.round(Number(a[2])||0))),i=Math.max(0,Math.min(255,Math.round(Number(a[3])||0)));let l=1;if(a[4]!==void 0){const c=String(a[4]).trim();l=c.endsWith("%")?parseFloat(c)/100:parseFloat(c),Number.isNaN(l)&&(l=1)}return{r:n,g:r,b:i,a:Math.max(0,Math.min(1,l))}}const s=e.match(/^#([0-9a-f]{3,8})$/i);if(s){const n=s[1];if(n.length===3||n.length===4){const r=parseInt(n[0]+n[0],16),i=parseInt(n[1]+n[1],16),l=parseInt(n[2]+n[2],16),c=n.length===4?parseInt(n[3]+n[3],16)/255:1;return{r,g:i,b:l,a:c}}if(n.length===6||n.length===8){const r=parseInt(n.slice(0,2),16),i=parseInt(n.slice(2,4),16),l=parseInt(n.slice(4,6),16),c=n.length===8?parseInt(n.slice(6,8),16)/255:1;return{r,g:i,b:l,a:c}}}return null}function de(t){if(!t)return .15;const e=a=>{const s=a/255;return s<=.03928?s/12.92:Math.pow((s+.055)/1.055,2.4)};return .2126*e(t.r)+.7152*e(t.g)+.0722*e(t.b)}function z(t,e,a=.5,s=1){const n=Math.max(0,Math.min(1,a)),r=1-n,i=Math.round(t.r*n+e.r*r),l=Math.round(t.g*n+e.g*r),c=Math.round(t.b*n+e.b*r);return s>=.999?`rgb(${i}, ${l}, ${c})`:`rgba(${i}, ${l}, ${c}, ${Number(s.toFixed(3))})`}function Ae(){try{let t=function(d,p,f){const A=`${p}|${Object.values(f).join("|")}`;if(A!==x){x=A,d.getAttribute("data-st-pw-theme")!==p&&d.setAttribute("data-st-pw-theme",p);for(const[T,q]of Object.entries(f))d.style.getPropertyValue(T)!==q&&d.style.setProperty(T,q)}};const e=document.documentElement;if(!e)return;const a=getComputedStyle(e),s=document.body?getComputedStyle(document.body):a,n=document.querySelector("#PersonaManagement")||document.querySelector(".drawer-content")||document.body,r=n?getComputedStyle(n):s;let i=null;try{i=K()?.powerUserSettings||globalThis.power_user||null}catch{i=globalThis.power_user||null}const l=(...d)=>{for(const p of d){const f=Ca(p);if(f&&f.a>.04)return f}return null},c=l(a.getPropertyValue("--SmartThemeBlurTintColor"),i?.blur_tint_color,r?.backgroundColor,a.getPropertyValue("--SmartThemeChatTintColor"),i?.chat_tint_color,s?.backgroundColor)||{r:28,g:30,b:38,a:.95},m=l(a.getPropertyValue("--SmartThemeChatTintColor"),i?.chat_tint_color,c)||c,u=l(a.getPropertyValue("--SmartThemeBodyColor"),i?.main_text_color,r?.color,s?.color)||{r:230,g:233,b:240,a:1},b=l(a.getPropertyValue("--SmartThemeEmColor"),i?.italics_text_color,u)||u,w=l(a.getPropertyValue("--SmartThemeQuoteColor"),i?.quote_text_color,a.getPropertyValue("--SmartThemeUnderlinedColor"),i?.underlined_text_color,a.getPropertyValue("--SmartThemeEmColor"),i?.italics_text_color)||{r:96,g:165,b:250,a:1},_=de(c),h=de(m),C=de(u),v=_>.48||h>.52||C<.36,S=document.querySelector("#PersonaManagement select.text_pole:not(.st-pw-sort-select)")||document.querySelector("#persona_connections_filter")||document.querySelector("select.text_pole"),E=S?Ca(getComputedStyle(S).backgroundColor):null,g={r:255,g:255,b:255},k={r:30,g:41,b:59},$=w;let x="";if(v){const d=_>.42?c:{r:236,g:240,b:246},p=h>.45?m:d,f=de($)>.85?{r:Math.max(55,Math.min(165,d.r-75)),g:Math.max(70,Math.min(175,d.g-65)),b:Math.max(95,Math.min(195,d.b-45))}:$,A=E&&E.a>.15&&de(E)>.55?z(E,g,.7,.94):z(g,p,.88,.94);t(e,"light",{"--st-pw-base-tint":z(d,g,.78,.96),"--st-pw-chat-tint":z(p,g,.82,.95),"--st-pw-text":z(u,k,.85,1),"--st-pw-em":z(b,f,.7,1),"--st-pw-accent":z(f,k,.88,1),"--st-pw-dialog-bg":z(d,g,.65,.97),"--st-pw-card-bg":z(g,d,.72,.86),"--st-pw-card-inner-bg":z(g,p,.82,.88),"--st-pw-header-bg":z(g,f,.84,.88),"--st-pw-parent-header-bg":z(g,f,.77,.92),"--st-pw-subfolder-bg":z(g,d,.8,.88),"--st-pw-input-bg":A,"--st-pw-pill-bg":z(g,f,.89,.88),"--st-pw-pill-active-bg":z(g,f,.73,.96),"--st-pw-btn-bg":z(g,d,.78,.9),"--st-pw-hover-bg":z(g,f,.82,.92),"--st-pw-selected-bg":z(g,f,.76,.95),"--st-pw-badge-bg":z(g,f,.83,.85),"--st-pw-border":z(f,u,.62,.25),"--st-pw-border-subtle":z(f,u,.55,.16),"--st-pw-border-strong":z(f,u,.75,.52),"--st-pw-shadow":"0 10px 30px rgba(15, 23, 42, 0.14)"})}else t(e,"dark",{"--st-pw-base-tint":z(c,$,.92,.96),"--st-pw-chat-tint":z(m,$,.92,.94),"--st-pw-text":z(u,g,.92,1),"--st-pw-em":z(b,$,.78,1),"--st-pw-accent":z($,g,.9,1),"--st-pw-dialog-bg":z(c,$,.91,.97),"--st-pw-card-bg":z(m,$,.88,.72),"--st-pw-card-inner-bg":z(c,$,.92,.58),"--st-pw-header-bg":z(c,$,.82,.82),"--st-pw-parent-header-bg":z(c,$,.75,.88),"--st-pw-subfolder-bg":z(m,$,.9,.68),"--st-pw-input-bg":z(c,$,.92,.78),"--st-pw-pill-bg":z(m,$,.86,.76),"--st-pw-pill-active-bg":z(c,$,.68,.9),"--st-pw-btn-bg":z(m,$,.86,.78),"--st-pw-hover-bg":z(c,$,.76,.84),"--st-pw-selected-bg":z(c,$,.72,.88),"--st-pw-badge-bg":z(c,$,.74,.65),"--st-pw-border":z($,g,.65,.24),"--st-pw-border-subtle":z($,g,.55,.15),"--st-pw-border-strong":z($,g,.8,.56),"--st-pw-shadow":"0 12px 38px rgba(0, 0, 0, 0.58)"})}catch(t){console.warn(`[${Y}] 同步宿主主题配色跳过:`,t)}}function Es(){try{lastAppliedPaletteSig="";const t=document.documentElement;if(!t)return;t.removeAttribute("data-st-pw-theme");for(const e of Cs)t.style.removeProperty(e)}catch{}}function Ea(){Ae();let t=0;const e=()=>{t||(t=window.setTimeout(()=>{t=0,Ae()},180))},a=new MutationObserver(e);document.documentElement&&a.observe(document.documentElement,{attributes:!0,attributeFilter:["class","data-theme"]}),document.body&&a.observe(document.body,{attributes:!0,attributeFilter:["class"]}),o.disposers.push(()=>{t&&clearTimeout(t),a.disconnect()})}function Lt(t){const e=String(t??"").trim();if(!e)return"";const a=e.split("/").map(s=>s.trim()).filter(Boolean);return a.length===0?"":a.length===1?a[0]:`${a[0]}/${a.slice(1).join("·")}`}function ot(t){const e=Lt(t),a=e.indexOf("/");return a>0&&a<e.length-1?{fullName:e,parent:e.slice(0,a),child:e.slice(a+1),isSubgroup:!0}:{fullName:e,parent:e,child:"",isSubgroup:!1}}function Xt(t){const e=new Map;for(const n of t){const r=ot(n.name);r.isSubgroup&&e.set(r.parent,(e.get(r.parent)||0)+1)}const a=[],s=new Map;for(const n of t){const r=ot(n.name),i=(e.get(r.parent)||0)>0;if(!r.isSubgroup&&!i){a.push({kind:"leaf",key:n.name,sectionId:n.id,group:n,uniqueCount:n.members.length});continue}let l=s.get(r.parent);l||(l={kind:"parent",key:r.parent,parentName:r.parent,sectionId:`gparent:${r.parent}`,directGroup:null,children:[],uniqueMemberIds:new Set,uniqueCount:0},s.set(r.parent,l),a.push(l));for(const c of n.members)l.uniqueMemberIds.add(c.avatarId);l.uniqueCount=l.uniqueMemberIds.size,r.isSubgroup?l.children.push({childName:r.child,group:n}):l.directGroup=n}return a}function Is(t){const e=[],a=new Set,s=n=>{const r=ot(n);!r.parent||a.has(r.parent)||(a.add(r.parent),e.push(r.parent))};for(const n of t?.groups||[])s(n);for(const n of Object.values(t?.profiles||{}))for(const r of nt(n))s(r);return e}function He(t){if(!(t instanceof Map)||t.size===0)return!1;const e=X(),a=r=>t.has(r)?t.get(r):r,s=[],n=new Set;for(const r of e.groups||[]){const i=Lt(a(r));i&&!n.has(i)&&(n.add(i),s.push(i))}for(const r of t.values()){const i=Lt(r);i&&!n.has(i)&&(n.add(i),s.push(i))}e.groups=s;for(const r of Object.values(e.profiles||{})){if(!r||typeof r!="object")continue;const i=nt(r);i.some(l=>t.has(l))&&Ht(r,i.map(a))}if(o.activeFilter.startsWith("group:")){const r=o.activeFilter.slice(6);if(t.has(r)){const i=Lt(t.get(r)),l=ot(r),c=ot(i);!l.isSubgroup&&c.isSubgroup?o.activeFilter=`gparent:${c.parent}`:i&&(o.activeFilter=`group:${i}`)}}for(const r of t.values()){const i=ot(r);i.isSubgroup&&o.collapsedSections.delete(`gparent:${i.parent}`),i.fullName&&o.collapsedSections.delete(`group:${i.fullName}`)}return!0}function Ia(t,e=""){const a=[],s=new Set,n=r=>{const i=Lt(r);!i||s.has(i)||(s.add(i),a.push(i))};if(Array.isArray(t))for(const r of t)n(r);else typeof e=="string"&&e.trim()&&n(e);return a}function nt(t){return!t||typeof t!="object"?[]:Ia(t.groups,t.group)}function Ht(t,e){if(!t||typeof t!="object")return[];const a=Ia(Array.isArray(e)?e:[e]);return t.groups=a,t.group=a[0]||"",a}function Be(t,e){const a=String(e??"").trim();return a?nt(t).includes(a):!1}function Zt(t,e){const a=String(e??"").trim();if(!a||!t)return nt(t);const s=nt(t);return s.includes(a)||s.push(a),Ht(t,s)}function pe(t,e){const a=String(e??"").trim();if(!a||!t)return nt(t);const s=nt(t).filter(n=>n!==a);return Ht(t,s)}function La(t,{excludeGroup:e="",maxVisible:a=1}={}){const s=nt(t),n=e?s.filter(c=>c!==e):s;if(n.length===0)return"";const r=n.slice(0,a),i=n.length-r.length,l=e?"也在:":"";return r.map(c=>`<span class="st-pw-tiny-tag" title="所属分组：${y(s.join(" / "))}">${l}${P(c)}</span>`).join("")+(i>0?`<span class="st-pw-tiny-tag" title="所属分组：${y(s.join(" / "))}">+${i}组</span>`:"")}function lt(t){const e=X();e.profiles[t]||(e.profiles[t]={favorite:!1,group:"",groups:[],tags:[],boundCharacters:[],note:"",extraWorldbooks:[],traits:[],presets:[],activePresetId:"",lastUsedAt:0,usageStats:{chats:{},extraLiveMs:0}});const a=e.profiles[t];return typeof a.favorite!="boolean"&&(a.favorite=!1),typeof a.group!="string"&&(a.group=""),Ht(a,Array.isArray(a.groups)?a.groups:a.group?[a.group]:[]),Array.isArray(a.tags)||(a.tags=[]),Array.isArray(a.boundCharacters)||(a.boundCharacters=[]),typeof a.note!="string"&&(a.note=""),Array.isArray(a.extraWorldbooks)||(a.extraWorldbooks=[]),Array.isArray(a.traits)||(a.traits=[]),Array.isArray(a.presets)||(a.presets=[]),typeof a.activePresetId!="string"&&(a.activePresetId=""),typeof a.lastUsedAt!="number"&&(a.lastUsedAt=0),(!a.usageStats||typeof a.usageStats!="object")&&(a.usageStats={chats:{},extraLiveMs:0}),(!a.usageStats.chats||typeof a.usageStats.chats!="object")&&(a.usageStats.chats={}),typeof a.usageStats.extraLiveMs!="number"&&(a.usageStats.extraLiveMs=0),a}function ze(t){const e=Math.max(0,Number(t)||0);return e<=0?"0分":e<6e4?"<1分":e<36e5?`${Math.round(e/6e4)}分`:`${(e/36e5).toFixed(1).replace(/\.0$/,"")}h`}function Ge(t){const e=Math.max(0,Number(t)||0);if(e<=0)return"0 分";if(e<6e4)return`${Math.max(1,Math.round(e/1e3))} 秒`;const a=Math.floor(e/6e4);if(a<60){const r=Math.round(e%6e4/1e3);return r>0?`${a} 分 ${r} 秒`:`${a} 分钟`}const s=Math.floor(a/60),n=a%60;return n>0?`${s} 小时 ${n} 分`:`${s} 小时`}function kt(t){const e=lt(t),a=Object.values(e.usageStats?.chats||{}).filter(u=>u&&typeof u=="object"&&u.charName),s=new Map;let n=0,r=0,i=0,l=Math.max(0,Number(e.usageStats?.extraLiveMs)||0),c=0;for(const u of a){n++;const b=Math.max(0,Number(u.userMsgs)||0),w=Math.max(0,Number(u.aiMsgs)||0),_=Math.max(0,Number(u.durationMs)||0),h=Math.max(0,Number(u.lastChatAt)||0);r+=b,i+=w,l+=_,h>c&&(c=h);const C=String(u.charName).trim().toLowerCase();s.has(C)||s.set(C,{charName:u.charName,charAvatar:u.charAvatar||"",chatCount:0,userMsgs:0,aiMsgs:0,durationMs:0,lastChatAt:0});const v=s.get(C);v.chatCount++,v.userMsgs+=b,v.aiMsgs+=w,v.durationMs+=_,h>v.lastChatAt&&(v.lastChatAt=h)}const m=[...s.values()].sort((u,b)=>b.durationMs-u.durationMs||b.chatCount-u.chatCount);return{charCount:m.length,chatCount:n,userMsgs:r,aiMsgs:i,totalMsgs:r+i,durationMs:l,lastChatAt:c,byCharacter:m}}function vt(){try{const t=X();t.collapsedSections=[...o.collapsedSections],R()}catch{}}function Ot(t){try{const e=X();return Array.isArray(e.collapsedRightBlocks)&&e.collapsedRightBlocks.includes(t)}catch{return!1}}function Ls(t){if(!t)return;const e=X();Array.isArray(e.collapsedRightBlocks)||(e.collapsedRightBlocks=[]);const a=e.collapsedRightBlocks.indexOf(t);a!==-1?e.collapsedRightBlocks.splice(a,1):e.collapsedRightBlocks.push(t),R(),D()}function dt(t,e="default"){if(!Array.isArray(t)||t.length<=1||!e||e==="default")return t;const a=new Map,s=n=>(a.has(n.avatarId)||a.set(n.avatarId,kt(n.avatarId)),a.get(n.avatarId));return[...t].sort((n,r)=>{if(e==="fav"){const i=!!n.meta?.favorite,l=!!r.meta?.favorite;if(i!==l)return i?-1:1}else if(e==="recent"){const i=s(n),l=s(r),c=Math.max(Number(n.meta?.lastUsedAt)||0,i.lastChatAt||0,n.isActive?1:0),m=Math.max(Number(r.meta?.lastUsedAt)||0,l.lastChatAt||0,r.isActive?1:0);if(m!==c)return m-c}else if(e==="duration"){const i=s(n),l=s(r);if(l.durationMs!==i.durationMs)return l.durationMs-i.durationMs;if(l.chatCount!==i.chatCount)return l.chatCount-i.chatCount}else if(e==="chats"){const i=s(n),l=s(r);if(l.chatCount!==i.chatCount)return l.chatCount-i.chatCount;if(l.charCount!==i.charCount)return l.charCount-i.charCount;if(l.durationMs!==i.durationMs)return l.durationMs-i.durationMs}else if(e==="name")return String(n.name||"").localeCompare(String(r.name||""),"zh-CN",{numeric:!0,sensitivity:"base"});return 0})}function Ce(t,e=!1){const a=[...new Set((t.groups||[]).map(n=>Lt(n)).filter(Boolean))];for(const n of Object.values(t.profiles||{}))for(const r of nt(n))r&&!a.includes(r)&&a.push(r);if(!e)return a;const{customGroups:s}=zt(at());return fa([...new Set([...a,...s.map(n=>n.name)])],Array.isArray(t.wardrobeGroupOrder)?t.wardrobeGroupOrder:[])}function Ve(t,e){const a=new Set(Ce(t));t.groups=e.filter(s=>a.has(s)),t.wardrobeGroupOrder=e,D(),R(),W()}function xs(t,e){const a=Lt(t);if(!a)return;const s=X(),n=Ce(s,!0),r=ot(a);if(r.isSubgroup){const i=[];for(let m=0;m<n.length;m++){const u=ot(n[m]);u.isSubgroup&&u.parent===r.parent&&i.push(m)}const l=i.findIndex(m=>n[m]===a);if(l===-1)return;const c=i.map(m=>n[m]);if(e==="top"&&l>0)c.splice(l,1),c.unshift(a);else if(e==="up"&&l>0)[c[l-1],c[l]]=[c[l],c[l-1]];else if(e==="down"&&l<c.length-1)[c[l+1],c[l]]=[c[l],c[l+1]];else return;i.forEach((m,u)=>{n[m]=c[u]}),Ve(s,n);return}xa(a,e)}function xa(t,e){const a=String(t||"").trim();if(!a)return;const s=X(),n=Ce(s,!0),r=[],i=new Map;for(const c of n){const m=ot(c).parent;let u=i.get(m);u||(u={key:m,items:[]},i.set(m,u),r.push(u)),u.items.push(c)}const l=r.findIndex(c=>c.key===a);if(l!==-1){if(e==="top"&&l>0){const[c]=r.splice(l,1);r.unshift(c)}else if(e==="up"&&l>0)[r[l-1],r[l]]=[r[l],r[l-1]];else if(e==="down"&&l<r.length-1)[r[l+1],r[l]]=[r[l],r[l+1]];else return;Ve(s,r.flatMap(c=>c.items))}}const Ta=new Set(["","unused","system","assistant","{{user}}","<user>"]);function Ke(t){if(t==null||t==="")return 0;if(typeof t=="number"&&Number.isFinite(t)&&t>0)return t<1e11?Math.round(t*1e3):t;const e=String(t).trim();if(!e)return 0;if(/^\d{10,13}$/.test(e)){const i=Number(e);if(Number.isFinite(i)&&i>0)return i<1e11?i*1e3:i}const a=Date.parse(e);if(Number.isFinite(a)&&a>0)return a;const s=e.replace(/(\d)(am|pm)\b/i,"$1 $2");if(s!==e){const i=Date.parse(s);if(Number.isFinite(i)&&i>0)return i}const n=e.match(/(\d{4})[-/](\d{1,2})[-/](\d{1,2})\s*@?\s*(\d{1,2})h\s*(\d{1,2})m(?:\s*(\d{1,2})s)?/i);if(n)return new Date(Number(n[1]),Number(n[2])-1,Number(n[3]),Number(n[4]),Number(n[5]),Number(n[6]||0)).getTime();const r=e.match(/(\d{4})年(\d{1,2})月(\d{1,2})日\s*(\d{1,2}):(\d{1,2})(?::(\d{1,2}))?/);return r?new Date(Number(r[1]),Number(r[2])-1,Number(r[3]),Number(r[4]),Number(r[5]),Number(r[6]||0)).getTime():0}function Qe(t){let e=String(t||"").trim();if(!e)return"";e=e.replace(/\\/g,"/");const a=e.lastIndexOf("/");a!==-1&&(e=e.slice(a+1));const s=e.indexOf("?");s!==-1&&(e=e.slice(0,s));const n=e.indexOf("#");return n!==-1&&(e=e.slice(0,n)),e.trim()}function Ts(t){if(!t||typeof t=="boolean")return"";const e=String(t).trim();if(!e)return"";const a=e.toLowerCase();if(a==="false"||a==="true"||a==="null"||a==="undefined"||a==="unused")return"";if(e.includes("?"))try{const r=new URL(e,globalThis.location?.origin&&globalThis.location.origin!=="null"?globalThis.location.origin:"http://127.0.0.1/"),i=r.searchParams.get("file")||r.searchParams.get("avatar")||"";if(i.trim())return Qe(i)}catch{}let s=e;try{s=decodeURIComponent(e)}catch{}const n=Qe(s);return!n||n.toLowerCase()==="thumbnail"?"":n}function Ps(t,e,a,s){const n=Ts(t)||Qe(t);if(!n)return"";if(e.has(n))return n;const r=n.toLowerCase();if(a.has(r))return a.get(r);const i=r.replace(/\.(png|webp|jpg|jpeg|gif|avif)$/i,"");return i&&s.has(i)?s.get(i):""}function Je({charName:t,charAvatar:e,chatId:a,headerObj:s,messages:n,allPersonas:r,fallbackAvatarId:i="",unattributedUserFallbackId:l=""}){if(!t||!a||!Array.isArray(n)||n.length===0)return!1;const c=new Map(r.map(O=>[O.avatarId,O])),m=new Map(r.map(O=>[O.avatarId.toLowerCase(),O.avatarId])),u=new Map;for(const O of r){const F=O.avatarId.toLowerCase().replace(/\.(png|webp|jpg|jpeg|gif|avif)$/i,"");F&&!u.has(F)&&u.set(F,O.avatarId)}const b=O=>Ps(O,c,m,u),w=O=>{const F=String(O||"").trim().toLowerCase();if(!F||Ta.has(F))return null;let G=r.filter(Z=>Z.name.trim().toLowerCase()===F);return G.length===0&&(G=r.filter(Z=>Z.title&&Z.title.trim().toLowerCase()===F)),G.length===0?null:G.length===1?G[0].avatarId:(G.find(Z=>Z.meta.boundCharacters.some(B=>B.toLowerCase()===t.toLowerCase()))||G[0]).avatarId},_=b(i),h=b(l),C=s?.chat_metadata||{};let v="";const S=b(C?.luker_last_user_persona?.avatar),E=b(C?.persona||C?.user_avatar||C?.tainted_persona);S?v=S:E?v=E:C?.luker_last_user_persona?.name?v=w(C.luker_last_user_persona.name)||"":s?.user_name&&!Ta.has(String(s.user_name).trim().toLowerCase())&&(v=w(s.user_name)||"");const g=[];let k=0,$=0,x=0,d=0;const p=new Map;for(const O of n){if(!O||typeof O!="object"||O.is_system)continue;const F=Ke(O.send_date??O.timestamp??O.date);F>0&&(g.push(F),F>d&&(d=F));const G=Ke(O.gen_started??O.extra?.gen_started),Z=Ke(O.gen_finished??O.extra?.gen_finished);if(G>0&&Z>G&&Z-G<6e5&&(k+=Z-G),O.is_user){$++;let B=b(O.force_avatar)||b(O.extra?.persona||O.persona);!B&&O.name&&(B=w(O.name)||""),B||(B=v||_),B||(String(O.name||"").trim().toLowerCase()==="user"&&c.has("user-default.png")?B="user-default.png":h&&(B=h)),B&&c.has(B)&&p.set(B,(p.get(B)||0)+1)}else x++}if(p.size===0){const O=v||_;O&&c.has(O)&&($>0||x>0)&&p.set(O,$)}if(p.size===0)return!1;g.sort((O,F)=>O-F);let f=0;if(g.length>=2){for(let O=1;O<g.length;O++){const F=g[O]-g[O-1];F>0&&(f+=F<=10*6e4?F:9e4)}f+=45e3}else($>0||x>0)&&(f=$*6e4+x*2e4);const A=Math.max(f,k),T=Math.max(1,[...p.values()].reduce((O,F)=>O+F,0)),q=`${e||t}::${a}`;let j=!1;for(const[O,F]of p.entries()){const G=p.size===1?1:Math.max(.1,F/T),Z=lt(O),B=Z.usageStats.chats[q],I=Math.round(A*G),U=Math.round(x*G),H=Math.max(B?.durationMs||0,I),Q=d||B?.lastChatAt||Date.now();(!B||B.userMsgs!==F||B.aiMsgs!==U||H-(B.durationMs||0)>=3e4||B.charName!==t)&&(j=!0),Z.usageStats.chats[q]={charName:t,charAvatar:e||"",chatId:a,userMsgs:F,aiMsgs:U,durationMs:H,lastChatAt:Q}}return j}function Pa(t){if(Array.isArray(t))return t;if(t&&typeof t=="object"){if(Array.isArray(t.messages))return t.messages;if(Array.isArray(t.chat))return t.chat}return[]}function Bt(){try{const t=K(),e=Array.isArray(t.chat)?t.chat:[];if(e.length===0)return;let a="",s="",n="";if(t.groupId){const m=(Array.isArray(t.groups)?t.groups:[]).find(b=>String(b?.id)===String(t.groupId));if(!m)return;const u=String(m.name||m.id||"").trim();if(!u)return;a=`${u} (群聊)`,s=String(m.avatar_url||`group:${m.id}`).trim(),n=String(m.chat_id||t.chatId||(typeof t.getCurrentChatId=="function"?t.getCurrentChatId():"")||"").replace(/\.jsonl$/i,"").trim()}else{const m=At();if(!m?.name)return;const u=(Array.isArray(t.characters)?t.characters:[])[m.index];a=m.name,s=m.avatar,n=String(t.chatId||u?.chat||(typeof t.getCurrentChatId=="function"?t.getCurrentChatId():"")||"").replace(/\.jsonl$/i,"").trim()}if(!n)return;const r=at();if(r.length===0)return;const i=bt(),l=t.powerUserSettings||globalThis.power_user||{},c=i||l.default_persona||r[0]?.avatarId||"";Je({charName:a,charAvatar:s,chatId:n,headerObj:{user_name:t.name1,chat_metadata:t.chatMetadata||globalThis.chat_metadata||{}},messages:e,allPersonas:r,fallbackAvatarId:i,unattributedUserFallbackId:c})&&(D(),R())}catch(t){console.warn(`[${Y}] 记录当前聊天统计跳过:`,t)}}function Xe(t=document.querySelector("#stm_pw_wardrobe_modal")){const e=t?.querySelector(".st-pw-scan-status");if(!e)return;const a=o.wardrobeScanProgress;e.hidden=!a,e.querySelector("[data-pw-scan-label]").textContent=a?.name?`正在扫描统计 · ${a.name}`:"正在扫描统计",e.querySelector("[data-pw-scan-count]").textContent=a?.total?`${a.current} / ${a.total}`:"";const s=e.querySelector("progress");a?.total?(s.max=a.total,s.value=a.current):s.removeAttribute("value"),t.querySelector(".st-pw-home-scan-btn").disabled=o.isScanningHistory,t.querySelector(".st-pw-scan-indicator").hidden=!a}function Ze(t,e,a){o.wardrobeScanProgress={current:t,total:e,name:a},Xe()}async function qa({silent:t=!1}={}){if(!o.isScanningHistory){o.isScanningHistory=!0,t||(o.scanProgressText="准备扫描…",Ze(0,0,""),D(),W());try{await ft();const e=K(),a=typeof e.getRequestHeaders=="function"?e.getRequestHeaders():{"Content-Type":"application/json"};let s=Array.isArray(e.characters)?e.characters:[];if(s.length>0)o.cachedHostCharacters=s;else try{const w=await fetch("/api/characters/all",{method:"POST",headers:a,body:JSON.stringify({})});if(w.ok){const _=await w.json();Array.isArray(_)&&_.length>0&&(s=_,o.cachedHostCharacters=_)}}catch{}const n=Array.isArray(e.groups)?e.groups:[],r=at(),i=e.powerUserSettings||globalThis.power_user||{},l=bt(),c=i.default_persona||l||(r.length===1?r[0].avatarId:"");let m=0,u=0;const b=s.length+n.length;for(let w=0;w<s.length;w++){const _=s[w],h=String(_?.name||"").trim(),C=String(_?.avatar||"").trim();if(!h||!C)continue;t||(o.scanProgressText=`扫描中 (${w+1}/${b})：${h}`,Ze(w+1,b,h),Wt({forceRight:!0}));let v=[];try{const k=await fetch("/api/characters/chats",{method:"POST",headers:a,body:JSON.stringify({avatar_url:C,ch_name:h,metadata:!0})});if(k.ok){const $=await k.json();v=Array.isArray($)?$:Object.values($||{})}}catch{}if(!Array.isArray(v)||v.length===0)continue;let S=!1;const E=r.filter(k=>k.meta.boundCharacters.some($=>$.toLowerCase()===h.toLowerCase())),g=E.length===1?E[0].avatarId:"";for(const k of v){const $=String(k?.file_name||k?.file_id||"").trim();if(!$)continue;const x=$.replace(/\.jsonl$/i,"");try{const d=await fetch("/api/chats/get",{method:"POST",headers:a,body:JSON.stringify({ch_name:h,file_name:x,avatar_url:C,allow_not_found:!0})});if(!d.ok)continue;const p=Pa(await d.json());if(!Array.isArray(p)||p.length===0)continue;const f=p[0],A=f&&typeof f=="object"&&!Object.hasOwn(f,"mes")&&(Object.hasOwn(f,"user_name")||Object.hasOwn(f,"chat_metadata")),T=A?{...f,chat_metadata:{...k?.chat_metadata||{},...f.chat_metadata||{}}}:{chat_metadata:k?.chat_metadata||{}},q=A?p.slice(1):p;if(q.length===0)continue;Je({charName:h,charAvatar:C,chatId:x,headerObj:T,messages:q,allPersonas:r,fallbackAvatarId:g,unattributedUserFallbackId:g||c})&&(u++,S=!0)}catch{}}S&&m++}for(let w=0;w<n.length;w++){const _=n[w],h=String(_?.name||_?.id||"").trim();if(!h)continue;const C=`${h} (群聊)`;t||Ze(s.length+w+1,b,C);const v=String(_?.avatar_url||`group:${_.id}`).trim(),S=new Set;if(_?.chat_id&&S.add(String(_.chat_id).replace(/\.jsonl$/i,"").trim()),Array.isArray(_?.chats))for(const $ of _.chats){const x=String($||"").replace(/\.jsonl$/i,"").trim();x&&S.add(x)}if(S.size===0)continue;const E=r.filter($=>$.meta.boundCharacters.some(x=>x.toLowerCase()===h.toLowerCase())),g=E.length===1?E[0].avatarId:"";let k=!1;for(const $ of S)try{const x=await fetch("/api/chats/group/get",{method:"POST",headers:a,body:JSON.stringify({id:$,allow_not_found:!0})});if(!x.ok)continue;const d=Pa(await x.json());if(!Array.isArray(d)||d.length===0)continue;const p=d[0],f=p&&typeof p=="object"&&!Object.hasOwn(p,"mes")&&(Object.hasOwn(p,"user_name")||Object.hasOwn(p,"chat_metadata")),A=f?p:{chat_metadata:{}},T=f?d.slice(1):d;if(T.length===0)continue;Je({charName:C,charAvatar:v,chatId:$,headerObj:A,messages:T,allPersonas:r,fallbackAvatarId:g,unattributedUserFallbackId:g||c})&&(u++,k=!0)}catch{}k&&m++}if(Bt(),s.length>0||n.length>0){const w=X();w._autoScannedStatsVersion=2}R(),t||globalThis.toastr?.success?.(`历史统计回溯完成：共扫描识别 ${m} 个角色/群聊、${u} 个聊天档`)}catch(e){console.error(`[${Y}] 历史聊天扫描异常:`,e),t||globalThis.toastr?.error?.(`扫描出错：${e.message}`)}finally{o.isScanningHistory=!1,o.scanProgressText="",o.wardrobeScanProgress=null,Xe(),D(),W()}}}function ue(t=500){if(!(o.isScanningHistory||o.hasCompletedAutoStatsScan)){if(X()._autoScannedStatsVersion===2){o.hasCompletedAutoStatsScan=!0;return}o.autoStatsScanTimerId||(o.autoStatsScanTimerId=setTimeout(async()=>{if(o.autoStatsScanTimerId=null,!(o.isScanningHistory||o.hasCompletedAutoStatsScan))try{o.hasCompletedAutoStatsScan=!0,await qa({silent:!0})}catch{}},t))}}function Yt(){try{const t=K(),e=Array.isArray(t.characters)&&t.characters.length>0?t.characters:o.cachedHostCharacters,a=t.characterId!==void 0&&t.characterId!==null?Number(t.characterId):-1,s=n=>n?typeof t.getThumbnailUrl=="function"?t.getThumbnailUrl("avatar",n):`/characters/${encodeURIComponent(n)}`:"";return e.map((n,r)=>({index:r,name:String(n?.name||"").trim(),avatar:String(n?.avatar||"").trim(),avatarUrl:s(n?.avatar),isCurrent:r===a&&Array.isArray(t.characters)&&t.characters.length>0})).filter(n=>n.name)}catch{return[]}}function At(){return Yt().find(t=>t.isCurrent)||null}function Ye(){const t=new Set;try{const a=K();if(typeof a.getWorldInfoNames=="function")for(const s of a.getWorldInfoNames())typeof s=="string"&&s.trim()&&t.add(s.trim())}catch{}if(Array.isArray(o.hostWorldInfoModule?.world_names))for(const a of o.hostWorldInfoModule.world_names)typeof a=="string"&&a.trim()&&t.add(a.trim());if(Array.isArray(globalThis.world_names))for(const a of globalThis.world_names)typeof a=="string"&&a.trim()&&t.add(a.trim());const e=["#world_editor_select option","#persona_description_lorebook option","#character_world option"];for(const a of e)document.querySelectorAll(a).forEach(s=>{const n=(s.textContent||"").trim(),r=(s.value||"").trim();n&&!n.startsWith("---")&&!n.startsWith("Select")&&!n.includes("None")&&!n.includes("无")&&r!==""&&t.add(n)});return[...t].sort((a,s)=>a.localeCompare(s,"zh-CN"))}function bt(){if(typeof o.hostPersonasModule?.user_avatar=="string"&&o.hostPersonasModule.user_avatar.trim())return o.hostPersonasModule.user_avatar.trim();if(typeof globalThis.user_avatar=="string"&&globalThis.user_avatar.trim())return globalThis.user_avatar.trim();const t=document.querySelector("#user_avatar_block .avatar-container.selected[data-avatar-id]");if(t)return t.getAttribute("data-avatar-id")||"";try{const e=K(),a=e.powerUserSettings||globalThis.power_user;if(a?.chat_metadata?.persona)return a.chat_metadata.persona;if(e.chatMetadata?.persona)return e.chatMetadata.persona;if(a?.personas&&typeof a.personas=="object"){const s=Object.entries(a.personas),n=s.find(([i,l])=>{const c=a.persona_descriptions?.[i]?.description??"";return l===e.name1&&c===(a.persona_description??"")});if(n)return n[0];const r=s.find(([i,l])=>l===e.name1);if(r)return r[0]}if(a?.default_persona)return a.default_persona}catch{}return""}function qs(){if(!o.personaThumbnailUnsupported)try{const t=document.querySelector("#user_avatar_block .avatar-container[data-avatar-id] img[src]")?.getAttribute("src")||"";t&&t.includes("User Avatars/")&&!t.includes("thumbnail")&&(o.personaThumbnailUnsupported=!0)}catch{}}function Ct(t){const e=String(t||"").trim();if(!e)return"img/ai4.png";const a=o.avatarCacheBust.get(e);return`User Avatars/${encodeURIComponent(e)}${a?`?t=${a}`:""}`}function Ma(t){const e=String(t||"").trim();if(!e||e==="none")return"";const a=e.match(/url\((['"]?)(.*?)\1\)/i)?.[2]?.trim()||"";return wt(a)?"":a}function wt(t){const e=String(t||"").trim();return!!(!e||e.includes("R0lGODlhAQAB")||e.includes("R0lGODdhAQAB")||e.includes("iVBORw0KGgoAAAANSUhEUgAAAAEAAAAB")||e.startsWith("data:image/")&&e.length<240||e==="about:blank")}function ta(t){if(!t||typeof t.getAttribute!="function")return"";for(const e of["data-src","data-lazy-src","data-original","data-url","data-echo","data- lazy"]){const a=String(t.getAttribute(e)||"").trim();if(a&&!wt(a))return a}return""}function Na(t){if(typeof t!="string")return!1;const e=t.trim();return!e||e.length>2e6||wt(e)?!1:e.startsWith("https://")||e.startsWith("http://")||e.startsWith("data:image/")||e.startsWith("blob:")||e.startsWith("/user/images/")||e.startsWith("user/images/")||e.startsWith("/assets/")||e.startsWith("assets/")?!0:/\.(png|webp|jpg|jpeg|gif|avif|svg)(\?.*)?$/i.test(e)}function Rt(t,e){const a=String(t||"").trim();if(!a||wt(a)||a.endsWith("img/ai4.png")||a==="img/ai4.png")return!1;if(a.startsWith("blob:")||a.startsWith("data:image/"))return!0;const s=String(e||"").trim(),n=encodeURIComponent(s);try{const r=new URL(a,globalThis.location?.href||"http://127.0.0.1/");if(!(!globalThis.location?.origin||globalThis.location.origin==="null"||r.origin===globalThis.location.origin))return!0;const i=r.pathname||"";if(i.endsWith("/thumbnail")&&r.searchParams.get("type")==="persona"){const l=r.searchParams.get("file")||"";return!!(s&&l&&l!==s)}return i.includes("/User%20Avatars/")||i.includes("/User Avatars/")?!!(s&&!i.endsWith(`/${n}`)&&!i.endsWith(`/${s}`)):!0}catch{return!a.includes("thumbnail?type=persona")&&!a.includes(`User Avatars/${n}`)&&!a.includes(`User Avatars/${s}`)}}function Ms(t){const e=String(t||"").trim();return!e||e.startsWith("blob:")||wt(e)?!1:e.startsWith("data:image/")?e.length<=48e3:!0}function Ns(){o.avatarCacheSaveTimer&&clearTimeout(o.avatarCacheSaveTimer),o.avatarCacheSaveTimer=setTimeout(()=>{o.avatarCacheSaveTimer=null,R()},1500)}function te(t,e){const a=String(t||"").trim(),s=String(e||"").trim();if(!a||!s||wt(s))return!1;const n=o.resolvedExternalAvatars.get(a);o.resolvedExternalAvatars.set(a,s),o.whitePlaceholderIds.delete(a);try{const r=X();Ms(s)&&r.avatarUrlCache[a]!==s&&(r.avatarUrlCache[a]=s,Ns())}catch{}if(n!==s){try{const r=globalThis.CSS?.escape?globalThis.CSS.escape(a):a.replaceAll('"','\\"');document.querySelectorAll(`#st_pw_inline_left_panel img[data-avatar-id="${r}"], #stm_pw_wardrobe_modal img[data-avatar-id="${r}"], #st_pw_native_persona_helper img[data-avatar-id="${r}"]`).forEach(i=>{i.getAttribute("src")!==s&&(i.dataset.triedExt="1",i.classList.remove("st-pw-placeholder-pending"),i.setAttribute("src",s))})}catch{}return!0}return!1}function me(){let t=0;try{const e=K(),a=e.powerUserSettings||globalThis.power_user||{},s=a.personas&&typeof a.personas=="object"?a.personas:{},n=a.persona_descriptions&&typeof a.persona_descriptions=="object"?a.persona_descriptions:{},r=new Set([...Object.keys(s),...Object.keys(n),...o.diskAvatarSet instanceof Set?[...o.diskAvatarSet]:[]]);if(r.size===0)return 0;const i=m=>{if(Na(m))return m.trim();if(m&&typeof m=="object"&&!Array.isArray(m)){for(const u of["avatarUrl","avatar_url","cloudAvatar","cloud_avatar","customAvatar","custom_avatar","url","src","image","img","icon"])if(Na(m[u]))return m[u].trim()}return""};for(const m of r){const u=n[m];if(!u||typeof u!="object")continue;const b=i(u);b&&Rt(b,m)&&te(m,b)&&t++}const l=(m,u=0)=>{if(!m||typeof m!="object"||u>3)return;if(Array.isArray(m)){if(m.length>2e3)return;for(const w of m){if(!w||typeof w!="object")continue;const _=String(w.avatarId||w.avatar||w.id||w.key||w.file||"").trim();if(_&&r.has(_)){const h=i(w);h&&Rt(h,_)&&te(_,h)&&t++}}return}const b=Object.entries(m);if(!(b.length>3e3))for(const[w,_]of b){if(r.has(w)){const h=i(_);if(h&&Rt(h,w)){te(w,h)&&t++;continue}}_&&typeof _=="object"&&l(_,u+1)}},c=e.extensionSettings||{};for(const[m,u]of Object.entries(c))m===Y||!u||typeof u!="object"||l(u,0);if(typeof globalThis.localStorage<"u")for(let m=0;m<globalThis.localStorage.length;m++){const u=globalThis.localStorage.key(m)||"";if(!/avatar|persona|tuchuang|cloud|img|pic|图床|头像|人设/i.test(u)||u.includes(Y))continue;const b=globalThis.localStorage.getItem(u)||"";if(!(!b||b.length>2e6||b[0]!=="{"&&b[0]!=="["))try{l(JSON.parse(b),0)}catch{}}}catch{}return t}function Ua(t){try{if(!(t instanceof HTMLImageElement)||!t.complete)return!1;const e=t.naturalWidth||0,a=t.naturalHeight||0;if(e===0||a===0)return!1;if(e<=4&&a<=4)return!0;if(!o._probeCanvas&&typeof document.createElement=="function"){const w=document.createElement("canvas");typeof w.getContext=="function"&&(w.width=6,w.height=6,o._probeCanvas=w)}const s=o._probeCanvas?.getContext?.("2d",{willReadFrequently:!0});if(!s)return!1;s.clearRect(0,0,6,6),s.drawImage(t,0,0,6,6);const n=s.getImageData(0,0,6,6).data;let r=255,i=0,l=255,c=0,m=255,u=0,b=255;for(let w=0;w<n.length;w+=4){const _=n[w],h=n[w+1],C=n[w+2],v=n[w+3];_<r&&(r=_),_>i&&(i=_),h<l&&(l=h),h>c&&(c=h),C<m&&(m=C),C>u&&(u=C),v<b&&(b=v)}return b===0&&i===0&&c===0&&u===0||b>=240&&r>=235&&l>=235&&m>=235&&i-r<=6&&c-l<=6&&u-m<=6}catch{return!1}}function be(){let t=0;try{const e=document.querySelector("#user_avatar_block");if(!e)return 0;e.querySelectorAll(".avatar-container[data-avatar-id]").forEach(a=>{const s=a.getAttribute("data-avatar-id")?.trim();if(!s)return;const n=a.querySelector(".avatar"),r=a.querySelectorAll("img");for(const i of r){const l=ta(i),c=[l,i.getAttribute("src"),i.currentSrc];for(const u of c){const b=String(u||"").trim();if(!(!b||wt(b))&&Rt(b,s)){te(s,b)&&t++;return}}const m=String(l||i.currentSrc||i.getAttribute("src")||"").trim();if(m&&!wt(m)&&o.whitePlaceholderIds.has(s)&&(l||i.complete&&i.naturalWidth>4&&!Ua(i))){o.whitePlaceholderIds.delete(s),o.avatarCacheBust.set(s,Date.now()),te(s,`${m}${m.includes("?")?"&":"?"}t=${Date.now()}`),t++;return}}for(const i of[n,a]){if(!i)continue;const l=Ma(i.style?.backgroundImage);if(l&&Rt(l,s)){te(s,l)&&t++;return}}})}catch{}return t}function Ee(t){t&&(t.classList?.remove?.("st-pw-left-taken","st-pw-harvesting-col"),Array.from(t.children||[]).forEach(e=>{!e||!e.style||e.dataset?.stPwHiddenNative==="1"&&(delete e.dataset.stPwHiddenNative,e.style.removeProperty?.("display"),e.style.removeProperty?.("position"),e.style.removeProperty?.("left"),e.style.removeProperty?.("top"),e.style.removeProperty?.("width"),e.style.removeProperty?.("height"),e.style.removeProperty?.("overflow"),e.style.removeProperty?.("opacity"),e.style.removeProperty?.("pointer-events"),e.style.removeProperty?.("clip-path"),e.style.removeProperty?.("z-index"))}))}function ea(t){if(t){if(!X().enhanceNativePersonaPanel||o.useRawNativeLeftList){Ee(t);return}t.classList?.add?.("st-pw-left-taken"),o.isHarvestingAvatars?t.classList?.add?.("st-pw-harvesting-col"):t.classList?.remove?.("st-pw-harvesting-col"),Array.from(t.children||[]).forEach(e=>{!e||!e.style||e.id==="st_pw_inline_left_panel"||e.id==="form_upload_avatar"||(e.dataset&&(e.dataset.stPwHiddenNative="1"),o.isHarvestingAvatars&&e.id==="user_avatar_block"?(e.style.removeProperty?.("display"),e.style.setProperty?.("position","fixed","important"),e.style.setProperty?.("left","0","important"),e.style.setProperty?.("top","0","important"),e.style.setProperty?.("width","1px","important"),e.style.setProperty?.("height","1px","important"),e.style.setProperty?.("overflow","hidden","important"),e.style.setProperty?.("opacity","0.0001","important"),e.style.setProperty?.("pointer-events","none","important"),e.style.setProperty?.("clip-path","inset(50%)","important"),e.style.setProperty?.("z-index","-9999","important")):e.style.setProperty?.("display","none","important"))})}}async function aa({manual:t=!1}={}){if(me(),be(),o.isHarvestingAvatars||!t&&o.hasCompletedFullHarvestThisSession&&o.whitePlaceholderIds.size===0)return;o.isHarvestingAvatars=!0,o.hasCompletedFullHarvestThisSession=!0;const e=o.resolvedExternalAvatars.size,a=document.querySelector("#PersonaManagement"),s=document.querySelector("#PersonaManagement .persona_management_left_column"),n=!!(a&&a.classList.contains("closedDrawer"));n&&a.classList.add("st-pw-harvesting-drawer"),ea(s);try{await gt();const r=K().accountStorage||globalThis.localStorage,i="Personas_PerPage",l=r?.getItem?.(i)??null;if(!o.useRawNativeLeftList&&typeof o.hostPersonasModule?.getUserAvatars=="function")try{r?.setItem?.(i,"1000"),await o.hostPersonasModule.getUserAvatars(!0,bt())}catch(c){console.warn(`[${Y}] 唤醒原生 getUserAvatars 采集跳过:`,c)}finally{l!=null?r?.setItem?.(i,String(l)):r?.removeItem?.(i)}for(const c of[120,450,1100,2400])await new Promise(m=>setTimeout(m,c)),me(),be()}finally{n&&a&&a.classList.remove("st-pw-harvesting-drawer"),o.isHarvestingAvatars=!1,ea(s)}if(t){const r=Math.max(0,o.resolvedExternalAvatars.size-e);D(),W(),globalThis.toastr?.success?.(r>0?`已同步捕获 ${r} 个云端/美化头像（共缓存 ${o.resolvedExternalAvatars.size} 个）`:"已同步刷新人设与头像列表")}}function sa(t=220){o.isHarvestingAvatars||o.hasCompletedFullHarvestThisSession||o.harvestTimerId||(o.harvestTimerId=setTimeout(()=>{o.harvestTimerId=null,aa({manual:!1})},t))}function Us(){if(typeof MutationObserver>"u")return;const t=document.querySelector("#PersonaManagement");if(!t)return;let e=null;const a=()=>{e&&clearTimeout(e),e=setTimeout(()=>{e=null,be()>0&&!o.hasCompletedFullHarvestThisSession&&sa(180)},80)},s=new MutationObserver(n=>{let r=!1,i=!1;const l=document.querySelector("#user_avatar_block");for(const c of n)c.target===t&&c.attributeName==="class"?t.classList.contains("openDrawer")&&(r=!0):l&&(c.target===l||l.contains(c.target))&&(i=!0);r?(Wt(),a()):i&&a()});s.observe(t,{attributes:!0,attributeFilter:["class","src","style","data-src","data-lazy-src"],childList:!0,subtree:!0}),o.disposers.push(()=>{e&&clearTimeout(e),s.disconnect()})}function Ie(t){const e=String(t||"").trim();if(!e)return"img/ai4.png";qs();const a=o.avatarCacheBust.get(e);if(!a){const s=o.resolvedExternalAvatars.get(e);if(s&&!wt(s))return s;try{const n=globalThis.CSS?.escape?globalThis.CSS.escape(e):e.replaceAll('"','\\"'),r=document.querySelector(`#user_avatar_block .avatar-container[data-avatar-id="${n}"]`);if(r){const i=r.querySelector("img"),l=ta(i);if(l)return Rt(l,e)&&o.resolvedExternalAvatars.set(e,l),l;const c=i?.getAttribute("src")?.trim()||"";if(c&&!wt(c))return Rt(c,e)&&o.resolvedExternalAvatars.set(e,c),c;const m=Ma(r.querySelector(".avatar")?.style?.backgroundImage||r.style?.backgroundImage);if(m&&Rt(m,e))return o.resolvedExternalAvatars.set(e,m),m}}catch{}try{const n=X().avatarUrlCache?.[e];if(n&&!wt(n))return n}catch{}}if(!o.personaThumbnailUnsupported)try{const s=K();if(typeof s.getThumbnailUrl=="function"){const n=s.getThumbnailUrl("persona",e);return a?`${n}${n.includes("?")?"&":"?"}t=${a}`:n}}catch{}return Ct(e)}function xt(t){!t||t.dataset.avatarErrBound==="1"||(t.dataset.avatarErrBound="1",t.addEventListener("load",e=>{const a=e.target;if(!(a instanceof HTMLImageElement))return;const s=a.getAttribute("data-avatar-id");if(!s)return;const n=a.getAttribute("src")||"";if(n.endsWith("img/ai4.png")){a.classList.remove("st-pw-placeholder-pending");return}if(wt(n)){const r=ta(a)||a.getAttribute("data-real-src")||"";if(r&&!wt(r)&&!a.dataset.restoredRealSrc){a.dataset.restoredRealSrc="1",a.classList.remove("b-lazy","lazyload"),a.classList.add("b-loaded","loaded"),a.setAttribute("data-loaded","true"),a.setAttribute("src",r);return}}if(Ua(a)){const r=o.resolvedExternalAvatars.get(s)||X().avatarUrlCache?.[s]||"";if(r&&r!==n&&!a.dataset.triedExt){a.dataset.triedExt="1",a.setAttribute("src",r);return}const i=a.getAttribute("data-fallback-src")||Ct(s);if(!a.dataset.triedDirect&&n!==i&&n.includes("thumbnail")){a.dataset.triedDirect="1",a.setAttribute("src",i);return}a.classList.add("st-pw-placeholder-pending"),o.whitePlaceholderIds.add(s),sa(150)}else a.classList.remove("st-pw-placeholder-pending"),o.whitePlaceholderIds.delete(s)},!0),t.addEventListener("error",e=>{const a=e.target;if(!(a instanceof HTMLImageElement))return;const s=a.getAttribute("data-avatar-id");if(!s)return;const n=a.getAttribute("src")||"",r=a.getAttribute("data-fallback-src")||Ct(s);try{const i=X();i.avatarUrlCache?.[s]===n&&(delete i.avatarUrlCache[s],o.resolvedExternalAvatars.delete(s),o.hasCompletedFullHarvestThisSession=!1,sa(250))}catch{}if(!a.dataset.triedDirect&&n!==r){a.dataset.triedDirect="1",n.includes("thumbnail")&&n.includes("persona")&&(o.personaThumbnailUnsupported=!0,document.querySelectorAll("img[data-avatar-id][data-fallback-src]").forEach(i=>{const l=i.getAttribute("src")||"",c=i.getAttribute("data-fallback-src")||"";i!==a&&!i.dataset.triedDirect&&c&&l.includes("thumbnail")&&l.includes("persona")&&(i.dataset.triedDirect="1",i.setAttribute("src",c))})),a.setAttribute("src",r);return}a.dataset.triedDefault||(a.dataset.triedDefault="1",a.classList.remove("st-pw-placeholder-pending"),a.setAttribute("src","img/ai4.png"))},!0))}async function ra({targetAvatarId:t=""}={}){if(t){const a=document.querySelector("#avatar_upload_overwrite"),s=document.querySelector("#avatar_upload_file");if(a&&s){a.value=t,s.click();return}bt()!==t&&await fe(t,{allowChatAutoLock:!1});const n=document.querySelector("#persona_set_image_button");if(n){n.click();return}return}const e=document.querySelector("#user_avatar_block .avatar_upload");if(e)e.click();else{const a=document.querySelector("#avatar_upload_overwrite");a&&(a.value=""),document.querySelector("#avatar_upload_file")?.click()}}function we(t){if(!t||typeof t!="object")return[];if(typeof o.hostPersonasModule?.getDedicatedPersonaEntriesFromCharacter=="function")try{const a=o.hostPersonasModule.getDedicatedPersonaEntriesFromCharacter(t);if(Array.isArray(a))return a}catch{}const e=t?.data?.extensions?.luker?.dedicated_personas;if(Array.isArray(e))return e;if(typeof t?.json_data=="string"&&t.json_data.trim())try{const a=JSON.parse(t.json_data)?.data?.extensions?.luker?.dedicated_personas;if(Array.isArray(a))return a}catch{}return[]}function at(){let t=null;try{t=K()}catch{}const e=t?.powerUserSettings||globalThis.power_user||{},a=e.personas&&typeof e.personas=="object"?e.personas:{},s=e.persona_descriptions&&typeof e.persona_descriptions=="object"?e.persona_descriptions:{},n=Array.isArray(t?.characters)&&t.characters.length>0?t.characters:o.cachedHostCharacters,r=Yt(),i=new Map(r.map(S=>[S.avatar,S])),l=new Map(r.map(S=>[S.name.toLowerCase(),S])),c=Array.isArray(t?.groups)?t.groups:[],m=new Map(c.map(S=>[String(S.id),String(S.name||S.id)])),u=bt(),b=new Map,w=o.diskAvatarFetched&&o.diskAvatarSet instanceof Set&&o.diskAvatarSet.size>0;let _=0,h=0;for(const[S,E]of Object.entries(a)){const g=String(S||"").trim();if(!g)continue;const k=g===u;if(w&&!o.diskAvatarSet.has(g)&&!k){_++;continue}const $=s[g]||{},x=String($.lorebook||k&&e.persona_description_lorebook||""),d=Array.isArray($.connections)?$.connections:[];b.set(g,{avatarId:g,name:String(E||g),description:String($.description??(k?e.persona_description??"":"")),lorebook:x,position:$.position,depth:$.depth,role:$.role,title:String($.title??""),connections:d,lukerDedicatedChars:[],isLukerCharacterOnly:!1,avatarUrl:Ie(g),isActive:k})}const C=(S,E,g)=>{if(b.has(S))return b.get(S);const k=String(E||"").trim().toLowerCase(),$=String(g||"").trim();if(!k)return null;for(const x of b.values())if(x.name.trim().toLowerCase()===k&&x.description.trim()===$)return x;for(const x of b.values())if(x.name.trim().toLowerCase()===k&&(!$||!x.description.trim()))return x;return null};for(const S of n){const E=String(S?.name||"").trim(),g=String(S?.avatar||"").trim();if(!E)continue;const k=we(S);for(const $ of k){const x=String($?.avatar||"").trim(),d=String($?.name||x).trim();if(!x&&!d)continue;const p=String($?.description??""),f=!!(x&&x===u),A=C(x,d,p);if(A)A.avatarId!==x&&h++,A.lukerDedicatedChars.includes(E)||A.lukerDedicatedChars.push(E),!A.description&&p&&(A.description=p),!A.lorebook&&$.lorebook&&(A.lorebook=String($.lorebook)),f&&(A.isActive=!0);else{const T=x||`luker_dedicated__${E}__${d}.png`;if(w&&x&&!o.diskAvatarSet.has(x)&&!p.trim()&&!f){_++;continue}b.set(T,{avatarId:T,name:d||T,description:String(p||(f?e.persona_description??"":"")),lorebook:String($.lorebook||f&&e.persona_description_lorebook||""),position:$.position,depth:$.depth,role:$.role,title:String($.title??""),connections:[],lukerDedicatedChars:[E],lukerCharacterAvatars:g?[g]:[],isLukerCharacterOnly:!0,avatarUrl:Ie(T),isActive:f})}}}if(o.lastExcludedOrphanCount=_,o.lastMergedDuplicateCount=h,document.querySelectorAll("#user_avatar_block .avatar-container[data-avatar-id]").forEach(S=>{const E=S.getAttribute("data-avatar-id");if(!E)return;const g=S.querySelector(".ch_name")?.textContent?.trim()||S.getAttribute("title")||E,k=S.querySelector(".ch_description")?.textContent?.trim()||"",$=Ie(E),x=S.classList.contains("selected")||E===u,d=s[E]||{};if(!b.has(E))b.set(E,{avatarId:E,name:g,description:String(d.description??k),lorebook:String(d.lorebook??""),title:String(d.title??""),connections:Array.isArray(d.connections)?d.connections:[],lukerDedicatedChars:[],isLukerCharacterOnly:!1,avatarUrl:$,isActive:x});else{const p=b.get(E);x&&(p.isActive=!0),$&&(p.avatarUrl=$)}}),!(typeof o.hostPersonasModule?.getDedicatedPersonaEntriesFromCharacter=="function"||typeof o.hostPersonasModule?.setCharacterDedicatedPersonaEntries=="function")&&w){for(const S of o.diskAvatarSet)if(!b.has(S)){const E=s[S]||{},g=S==="user-default.png"||S===u&&t?.name1?String(t?.name1||"User"):S.replace(/\.(png|webp|jpg|jpeg|gif)$/i,"");b.set(S,{avatarId:S,name:String(a[S]||g),description:String(E.description??(S===u?e.persona_description??"":"")),lorebook:String(E.lorebook??(S===u?e.persona_description_lorebook??"":"")),title:String(E.title??""),connections:Array.isArray(E.connections)?E.connections:[],lukerDedicatedChars:[],isLukerCharacterOnly:!1,avatarUrl:Ie(S),isActive:S===u})}}const v=[...b.values()];for(const S of v){const E=lt(S.avatarId),g=new Set(E.boundCharacters.filter(Boolean));for(const k of S.lukerDedicatedChars||[])k&&g.add(k);for(const k of S.connections)if(k?.id){if(k.type==="character"){const $=i.get(k.id)?.name||String(k.id).replace(/\.(png|webp|jpg|jpeg)$/i,"");$&&g.add($)}else if(k.type==="group"){const $=m.get(String(k.id));$&&g.add($)}}E.boundCharacters=[...g],S.meta=E,S.resolvedChars=E.boundCharacters.map(k=>{const $=l.get(k.toLowerCase());return{name:k,avatar:$?.avatar||"",avatarUrl:$?.avatarUrl||"",isCurrent:!!$?.isCurrent}})}return v}function oa(t){return Lt(String(t||"").replaceAll("/","·"))}function Le(t){const e=new Map;for(const a of t||[]){const s=oa(a?.name);if(!s)continue;const n=s.toLowerCase();e.has(n)||e.set(n,{name:s,keyLower:n,members:[]}),e.get(n).members.push(a)}return[...e.values()].filter(a=>a.members.length>=2).sort((a,s)=>s.members.length!==a.members.length?s.members.length-a.members.length:a.name.localeCompare(s.name,"zh-CN"))}function js(t){const e=X(),a=Array.isArray(t)?t:at(),s=Le(a);if(s.length===0)return{groupCount:0,memberCount:0};const n=[...new Set(e.groups.filter(Boolean))];let r=0,i=0;for(const l of s){const c=n.find(u=>{const b=ot(u);return u.toLowerCase()===l.keyLower||b.isSubgroup&&b.child.toLowerCase()===l.keyLower})||l.name;e.groups.includes(c)||e.groups.push(c),Array.isArray(e.excludedAutoSameNames)&&(e.excludedAutoSameNames=e.excludedAutoSameNames.filter(u=>String(u||"").trim().toLowerCase()!==l.keyLower));for(const u of l.members)Zt(lt(u.avatarId),c),i++;o.collapsedSections.delete(`group:${c}`);const m=ot(c);m.isSubgroup&&o.collapsedSections.delete(`gparent:${m.parent}`),r++}return vt(),D(),R(),{groupCount:r,memberCount:i}}function zt(t){const e=X(),a=Yt(),s=new Map(a.map(h=>[h.name.toLowerCase(),h])),n=At(),r=new Map;for(const h of t)for(const C of h.meta.boundCharacters){const v=String(C||"").trim();if(!v)continue;const S=v.toLowerCase();if(!r.has(S)){const E=s.get(S);r.set(S,{id:`char:${v}`,type:"character",name:E?.name||v,avatarUrl:E?.avatarUrl||"",isCurrentChar:!!(n&&n.name.toLowerCase()===S),members:[]})}r.get(S).members.push(h)}const i=[...r.values()].sort((h,C)=>h.isCurrentChar!==C.isCurrentChar?h.isCurrentChar?-1:1:C.members.length!==h.members.length?C.members.length-h.members.length:h.name.localeCompare(C.name,"zh-CN")),l=new Set(e.groups.filter(Boolean));for(const h of t)for(const C of nt(h.meta))l.add(C);const c=Le(t),m=new Map,u=new Map;if(e.autoGroupSameName&&c.length>0){const h=new Set((e.excludedAutoSameNames||[]).map(v=>String(v||"").trim().toLowerCase())),C=[...l];for(const v of c){const S=C.find(E=>{const g=ot(E);return E.toLowerCase()===v.keyLower||g.isSubgroup&&g.child.toLowerCase()===v.keyLower});S?(m.set(v.keyLower,S),u.set(S,{bucket:v,isAutoOnly:!1})):h.has(v.keyLower)||(l.add(v.name),m.set(v.keyLower,v.name),u.set(v.name,{bucket:v,isAutoOnly:!0}))}}const b=new Set,w=fa([...l],Array.isArray(e.wardrobeGroupOrder)?e.wardrobeGroupOrder:[]).map(h=>{const C=u.get(h)||null,v=t.filter(E=>{if(Be(E.meta,h))return!0;if(e.autoGroupSameName){const g=oa(E.name).toLowerCase();if(g&&m.get(g)===h)return!0}return!1});for(const E of v)b.add(E.avatarId);const S=v.find(E=>E.isActive)||v[0]||null;return{id:`group:${h}`,type:"group",name:h,isSameNameGroup:!!C,isAutoSameNameOnly:!!C?.isAutoOnly,repAvatarUrl:C&&S?S.avatarUrl:"",members:v}}),_=t.filter(h=>h.meta.boundCharacters.length===0&&!b.has(h.avatarId));return{characterGroups:i,customGroups:w,ungroupedMembers:_,sameNameBuckets:c}}async function Tt(t,e,{skipRefresh:a=!1}={}){const s=String(e||"").trim();if(!t||!s)return;const n=lt(t);n.boundCharacters.some(r=>r.toLowerCase()===s.toLowerCase())||n.boundCharacters.push(s);try{const r=K(),i=Array.isArray(r.characters)&&r.characters.length>0?r.characters:o.cachedHostCharacters,l=At()?.avatar||"",c=i.filter(b=>String(b?.name||"").trim().toLowerCase()===s.toLowerCase()).sort((b,w)=>b?.avatar===l?-1:w?.avatar===l?1:0),m=r.powerUserSettings||globalThis.power_user;if(m){m.persona_allow_multi_connections=!0;const b=document.querySelector("#persona_allow_multi_connections");b&&(b.checked=!0)}const u=typeof o.hostPersonasModule?.setCharacterDedicatedPersonaEntries=="function";for(const b of c)if(u)we(b).length>0&&Object.values(X().profiles||{}).filter(w=>Array.isArray(w?.boundCharacters)&&w.boundCharacters.some(_=>String(_||"").trim().toLowerCase()===s.toLowerCase())).length>=2&&await o.hostPersonasModule.setCharacterDedicatedPersonaEntries(b.avatar,[],{restoreRemovedToGlobal:!0});else if(b?.avatar&&m){m.persona_descriptions||(m.persona_descriptions={}),m.persona_descriptions[t]||(m.persona_descriptions[t]={description:"",position:0,depth:2,role:0,lorebook:"",title:"",connections:[]}),Array.isArray(m.persona_descriptions[t].connections)||(m.persona_descriptions[t].connections=[]);const w=m.persona_descriptions[t].connections;w.some(_=>_.type==="character"&&_.id===b.avatar)||w.push({type:"character",id:b.avatar})}a||(o.hostPersonasModule?.updatePersonaConnectionsAvatarList?.(),o.hostPersonasModule?.updatePersonaUIStates?.())}catch{}a||(D(),R(),W())}async function ee(t,e,{skipRefresh:a=!1}={}){const s=String(e||"").trim();if(!t||!s)return;const n=lt(t);n.boundCharacters=n.boundCharacters.filter(r=>r.toLowerCase()!==s.toLowerCase());try{const r=K(),i=Array.isArray(r.characters)&&r.characters.length>0?r.characters:o.cachedHostCharacters,l=At()?.avatar||"",c=i.filter(u=>String(u?.name||"").trim().toLowerCase()===s.toLowerCase()).sort((u,b)=>u?.avatar===l?-1:b?.avatar===l?1:0),m=r.powerUserSettings||globalThis.power_user;for(const u of c){if(u?.avatar&&typeof o.hostPersonasModule?.setCharacterDedicatedPersonaEntries=="function"){const b=we(u),w=b.filter(_=>String(_?.avatar||"").trim()!==t);w.length!==b.length&&await o.hostPersonasModule.setCharacterDedicatedPersonaEntries(u.avatar,w,{restoreRemovedToGlobal:!0})}u?.avatar&&Array.isArray(m?.persona_descriptions?.[t]?.connections)&&(m.persona_descriptions[t].connections=m.persona_descriptions[t].connections.filter(b=>!(b.type==="character"&&b.id===u.avatar)))}a||(o.hostPersonasModule?.updatePersonaConnectionsAvatarList?.(),o.hostPersonasModule?.updatePersonaUIStates?.())}catch{}a||(D(),R(),W())}function Dt(){const t=new Set(at().map(e=>e.avatarId));for(const e of[...o.multiSelectedIds])t.has(e)||o.multiSelectedIds.delete(e);return[...o.multiSelectedIds]}function he(){const t=o.multiSelectedIds.size,e=t>0;document.querySelectorAll("#st_pw_inline_left_panel .st-pw-persona-item[data-avatar-id], #stm_pw_wardrobe_modal .st-pw-persona-item[data-avatar-id]").forEach(a=>{const s=a.getAttribute("data-avatar-id")||"",n=o.multiSelectedIds.has(s);a.classList.toggle("is-multi-checked",n);const r=a.querySelector(".st-pw-multi-check");r&&r.checked!==n&&(r.checked=n)}),document.querySelectorAll(".st-pw-multi-count-num").forEach(a=>{a.textContent=String(t)}),document.querySelectorAll(".st-pw-toggle-multi-btn").forEach(a=>{o.multiSelectMode?(a.classList.add("is-active-mode"),a.innerHTML=`<i class="fa-solid fa-check-double"></i> 完成${t>0?` (${t})`:""}`):(a.classList.remove("is-active-mode"),a.innerHTML='<i class="fa-solid fa-square-check"></i> 多选')}),document.querySelectorAll(".st-pw-multi-group-select, .st-pw-multi-char-select, .st-pw-multi-book-select, .st-pw-multi-fav-on, .st-pw-multi-fav-off, .st-pw-multi-export, .st-pw-multi-delete, .st-pw-multi-clear, [data-pw-needs-selection]").forEach(a=>{a.disabled=!e}),document.querySelectorAll("[data-pw-bulk-gate]").forEach(a=>a.setAttribute("aria-disabled",String(!e)))}async function ja(t){const e=Dt();if(e.length===0)return;const a=X();if(t==="__new__"){It({mode:"create_group",preselectedIds:e,onSaved:()=>{o.multiSelectedIds.clear(),W()}});return}if(t==="__ungroup__"){for(const n of e)Ht(lt(n),[]);o.multiSelectedIds.clear(),D(),R(),W(),globalThis.toastr?.success?.(`已清空 ${e.length} 个 User 的全部自定义分组`);return}if(String(t||"").startsWith("remove:")){const n=String(t).slice(7).trim();if(!n)return;for(const r of e)pe(lt(r),n);o.multiSelectedIds.clear(),D(),R(),W(),globalThis.toastr?.success?.(`已将 ${e.length} 个 User 从分组「${n}」移出`);return}const s=String(t||"").replace(/^add:/,"").trim();if(s){a.groups.includes(s)||a.groups.push(s);for(const n of e)Zt(lt(n),s);o.collapsedSections.delete(`group:${s}`),vt(),o.multiSelectedIds.clear(),D(),R(),W(),globalThis.toastr?.success?.(`已将 ${e.length} 个 User 加入分组「${s}」`)}}async function Oa(t){const e=Dt();if(e.length===0||!t)return;if(t==="__clear_all_chars__"){if(!await St("批量解绑角色卡",`确定清空所选 ${e.length} 个 User 身上的全部角色连线/绑定吗？`))return;const s=at(),n=new Map(s.map(r=>[r.avatarId,r]));for(const r of e){const i=[...n.get(r)?.meta?.boundCharacters||[]];for(const c of i)await ee(r,c,{skipRefresh:!0});const l=lt(r);l.boundCharacters=[];try{const c=K().powerUserSettings||globalThis.power_user;Array.isArray(c?.persona_descriptions?.[r]?.connections)&&(c.persona_descriptions[r].connections=[])}catch{}}o.hostPersonasModule?.updatePersonaConnectionsAvatarList?.(),o.hostPersonasModule?.updatePersonaUIStates?.(),o.multiSelectedIds.clear(),D(),R(),W(),globalThis.toastr?.success?.(`已清空 ${e.length} 个 User 的全部角色绑定`);return}let a=t;if(t==="__custom_char__"){const s=await ce("批量绑定到角色名","",{subtitle:`将选中的 ${e.length} 个 User 绑定到同一角色组`,placeholder:"输入角色名称…"});if(!s||!s.trim())return;a=s.trim()}await gt();for(const s of e)await Tt(s,a,{skipRefresh:!0});o.hostPersonasModule?.updatePersonaConnectionsAvatarList?.(),o.hostPersonasModule?.updatePersonaUIStates?.(),o.collapsedSections.delete(`char:${a}`),vt(),o.multiSelectedIds.clear(),D(),R(),W(),globalThis.toastr?.success?.(`已将 ${e.length} 个 User 绑定到角色「${a}」`)}async function Os(t){if(!t)return!1;const e=at().find(n=>n.avatarId===t),a=[...e?.meta?.boundCharacters||[]];if(a.length===0||!await St("清空绑定角色卡",`确定清空「${e?.name||t}」绑定的全部 ${a.length} 张角色卡吗？`))return!1;await gt();for(const n of a)await ee(t,n,{skipRefresh:!0});const s=lt(t);s.boundCharacters=[];try{const n=K().powerUserSettings||globalThis.power_user;Array.isArray(n?.persona_descriptions?.[t]?.connections)&&(n.persona_descriptions[t].connections=[])}catch{}return o.expandedBoundCharsForAvatar.delete(t),o.hostPersonasModule?.updatePersonaConnectionsAvatarList?.(),o.hostPersonasModule?.updatePersonaUIStates?.(),D(),R(),W(),globalThis.toastr?.success?.(`已清空「${e?.name||t}」的 ${a.length} 个角色绑定`),!0}async function Ra(t){const e=Dt();if(e.length===0||!t)return;const a=t==="__clear_book__"?"":String(t).trim();await gt();for(const s of e)await xe(s,{lorebook:a},{deferCommit:!0});D(),R(),W(),globalThis.toastr?.success?.(a?`已为 ${e.length} 个 User 批量绑定主世界书「${a}」`:`已解绑 ${e.length} 个 User 的主世界书`)}function Da(t){const e=Dt();if(e.length!==0){for(const a of e){const s=lt(a);s.favorite=!!t}D(),R(),W(),globalThis.toastr?.success?.(t?`已批量收藏 ${e.length} 个 User`:`已取消 ${e.length} 个 User 的收藏`)}}async function Wa(t=null){const e=t?[t]:Dt();if(e.length===0)return;const a=bt(),s=[],n=[];for(const h of e)h==="user-default.png"||h===a||h.startsWith("luker_dedicated__")?s.push(h):n.push(h);if(n.length===0){globalThis.toastr?.warning?.("当前正在使用的人设与系统默认人设受保护，不可在批量操作中直接删除");return}const r=at(),i=new Map(r.map(h=>[h.avatarId,h.name])),l=n.slice(0,6).map(h=>i.get(h)||h).join("、"),c=s.length>0?`
（已自动跳过 ${s.length} 个当前使用中/默认保护人设）`:"";if(!await St(t?"删除人设":`批量删除 ${n.length} 个人设`,`确定永久删除「${l}${n.length>6?"…":""}」共 ${n.length} 个人设及其头像吗？此操作不可撤销！${c}`))return;const m=K(),u=typeof m.getRequestHeaders=="function"?m.getRequestHeaders():{"Content-Type":"application/json"},b=m.powerUserSettings||globalThis.power_user||{},w=X();let _=0;for(const h of n)if(h!==bt())try{(await fetch("/api/avatars/delete",{method:"POST",headers:u,body:JSON.stringify({avatar:h})})).ok&&(_++,b.personas&&delete b.personas[h],b.persona_descriptions&&delete b.persona_descriptions[h],b.default_persona===h&&(b.default_persona=null),delete w.profiles[h],w.avatarUrlCache&&delete w.avatarUrlCache[h],o.multiSelectedIds.delete(h))}catch(C){console.warn(`[${Y}] 批量删除 ${h} 跳过:`,C)}await ft();try{await o.hostPersonasModule?.getUserAvatars?.(!0,bt())}catch{}if(D(),R(),W(),_===0){globalThis.toastr?.warning?.("未删除任何人设，请确认它没有在使用中。");return}globalThis.toastr?.success?.(`已删除 ${_} 个人设${s.length?`（保留 ${s.length} 个受保护项）`:""}`)}async function fe(t,{allowChatAutoLock:e=!1,skipRefresh:a=!1}={}){if(!t)return!1;await gt();const s=at().find(S=>S.avatarId===t),n=()=>{try{const S=lt(t);S.lastUsedAt=Date.now(),R()}catch{}},r=K(),i=r?.powerUserSettings||globalThis.power_user,l=r?.chatMetadata||globalThis.chat_metadata,c=!e&&!!(l&&typeof l=="object"),m=c?Object.hasOwn(l,"persona"):!1,u=c?l.persona:void 0,b=c?Object.hasOwn(l,"last_user_persona"):!1,w=c&&l.last_user_persona?structuredClone(l.last_user_persona):void 0,_=c?Object.hasOwn(l,"luker_last_user_persona"):!1,h=c&&l.luker_last_user_persona?structuredClone(l.luker_last_user_persona):void 0,C=i?.persona_auto_lock,v=()=>{c&&(i&&(i.persona_auto_lock=C),l&&(m?l.persona=u:delete l.persona,b?l.last_user_persona=w:delete l.last_user_persona,_?l.luker_last_user_persona=h:delete l.luker_last_user_persona))};c&&i&&(i.persona_auto_lock=!1);try{if(typeof o.hostPersonasModule?.setUserAvatar=="function")return await o.hostPersonasModule.setUserAvatar(t,c?{syncChatPersona:!1}:void 0),v(),n(),globalThis.toastr?.success?.(`已切换：${s?.name||t}`),a||W(),!0;const S=CSS.escape?CSS.escape(t):t.replaceAll('"','\\"'),E=document.querySelector(`#user_avatar_block .avatar-container[data-avatar-id="${S}"]`);if(E)return E.click(),v(),n(),globalThis.toastr?.success?.(`已切换：${s?.name||t}`),a||W(),!0;try{if(typeof r.executeSlashCommandsWithOptions=="function")return await r.executeSlashCommandsWithOptions(`/persona-set mode=lookup "${t}"`),v(),n(),globalThis.toastr?.success?.(`已切换：${s?.name||t}`),a||W(),!0}catch(g){console.warn(`[${Y}] /persona-set 切换失败:`,g)}}finally{v()}return!1}async function xe(t,{description:e,lorebook:a},{deferCommit:s=!1}={}){try{const n=K(),r=n.powerUserSettings||globalThis.power_user,i=t===bt(),l=!!(r?.personas&&Object.hasOwn(r.personas,t));if(r&&((l||!r.persona_descriptions?.[t])&&(r.persona_descriptions||(r.persona_descriptions={}),l&&!r.persona_descriptions[t]&&(r.persona_descriptions[t]={description:"",position:0,depth:2,role:0,lorebook:"",title:"",connections:[]})),e!==void 0&&(r.persona_descriptions?.[t]&&(r.persona_descriptions[t].description=e),i&&(r.persona_description=e)),a!==void 0&&(r.persona_descriptions?.[t]&&(r.persona_descriptions[t].lorebook=a),i&&(r.persona_description_lorebook=a))),typeof o.hostPersonasModule?.setCharacterDedicatedPersonaEntries=="function"){const c=Array.isArray(n.characters)?n.characters:[];for(const m of c){if(!m?.avatar)continue;const u=we(m),b=u.findIndex(w=>String(w?.avatar||"").trim()===t);if(b!==-1){const w=u.map((_,h)=>h!==b?_:{..._,...e!==void 0?{description:e}:{},...a!==void 0?{lorebook:a}:{}});await o.hostPersonasModule.setCharacterDedicatedPersonaEntries(m.avatar,w)}}}if(i){if(e!==void 0){const c=document.querySelector("#persona_description");c&&c.value!==e&&(c.value=e,c.dispatchEvent(new Event("input",{bubbles:!0})))}if(a!==void 0){const c=document.querySelector("#persona_lore_button");c&&c.classList.toggle("world_set",!!a);const m=document.querySelector("#persona_description_lorebook");m&&(m.value=a||"")}o.hostPersonasModule?.setPersonaDescription?.()}return s||(R(),W()),!0}catch(n){return console.error(`[${Y}] 更新 Persona 数据失败:`,n),!1}}async function Fa(t,e,a=null){const s=String(e||"").trim();if(!t||!s)return null;let n=t.description||"";if(t.isActive){const l=document.querySelector("#persona_description");l&&typeof l.value=="string"&&(n=l.value)}const r=t.lorebook||"",i={};if(r)try{const l=await ge(r);for(const[c,m]of Object.entries(l?.entries||{}))m&&typeof m=="object"&&(i[c]={disable:!!m.disable,constant:!!m.constant})}catch(l){console.warn(`[${Y}] 快照读取主世界书条目状态跳过:`,l)}return{id:a||`preset_${Date.now()}_${Math.random().toString(36).slice(2,6)}`,name:s,updatedAt:Date.now(),description:n,lorebook:r,primaryEntryStates:i,extraWorldbooks:structuredClone(t.meta.extraWorldbooks||[]),traits:structuredClone(t.meta.traits||[])}}async function Te(t,e,{skipRefresh:a=!1}={}){if(!t)return!1;const s=lt(t.avatarId),n=s.presets.find(c=>c.id===e);if(!n)return!1;s.extraWorldbooks=structuredClone(n.extraWorldbooks||[]),s.traits=structuredClone(n.traits||[]),s.activePresetId=n.id;const r=n.lorebook!==void 0?n.lorebook:t.lorebook,i=n.description!==void 0?n.description:t.description;await xe(t.avatarId,{description:i,lorebook:r},{deferCommit:!0});const l=n.primaryEntryStates;if(r&&l&&typeof l=="object"&&Object.keys(l).length>0)try{const c=await ge(r);let m=!1;for(const[u,b]of Object.entries(l))c?.entries?.[u]&&b&&(!!c.entries[u].disable!=!!b.disable&&(c.entries[u].disable=!!b.disable,m=!0),!!c.entries[u].constant!=!!b.constant&&(c.entries[u].constant=!!b.constant,m=!0));m&&await Pt(r,c)}catch(c){console.warn(`[${Y}] 还原快照主世界书条目开关失败:`,c)}return R(),a||W(),globalThis.toastr?.success?.(`已切换至状态快照「${n.name}」`),!0}async function na(t,{customName:e="",fromPreset:a=null}={}){if(!t)return null;await gt();const s=a?`${t.name} (${a.name})`:`${t.name} (变体)`,n=e||await ce("输入克隆出的新 User 变体名称",s,{subtitle:"将连同头像、头像轮换、世界书、随身设定与状态快照完整克隆"});if(!n||!n.trim())return null;const r=n.trim(),i=r.replace(/[^a-zA-Z0-9]/g,"").slice(0,20)||"variant",l=`${Date.now()}-${i}.png`,c=K(),m=c.powerUserSettings;try{let g=null;for(const k of[t.avatarUrl,`/User Avatars/${encodeURIComponent(t.avatarId)}`,"/img/ai4.png"])if(k)try{const $=await fetch(k);if($.ok){g=await $.blob();break}}catch{}if(g){const k=new File([g],"avatar.png",{type:g.type||"image/png"}),$=new FormData;$.append("avatar",k),$.append("overwrite_name",l);const x=typeof c.getRequestHeaders=="function"?{...c.getRequestHeaders({omitContentType:!0})}:{};delete x["Content-Type"],delete x["content-type"],await fetch("/api/avatars/upload",{method:"POST",headers:x,cache:"no-cache",body:$})}}catch(g){console.warn(`[${Y}] 克隆头像上传警告（将继续写入人设记录）:`,g)}const u=a&&a.description!==void 0?a.description:t.description||"",b=a&&a.lorebook!==void 0?a.lorebook:t.lorebook||"",w=m?.persona_descriptions?.[t.avatarId]||{},_=w.position??0,h=w.depth??2,C=w.role??0;if(typeof o.hostPersonasModule?.initPersona=="function")try{await o.hostPersonasModule.initPersona(l,r,u,"",{position:_,depth:h,role:C,lorebook:b})}catch{}m&&(m.personas||(m.personas={}),m.persona_descriptions||(m.persona_descriptions={}),m.personas[l]=r,m.persona_descriptions[l]={description:u,position:_,depth:h,role:C,lorebook:b,title:"",connections:structuredClone(w.connections||[])});const v=X(),S=t.meta,E=nt(S);v.profiles[l]={favorite:!!S.favorite,group:E[0]||"",groups:[...E],tags:[...S.tags||[]],boundCharacters:[...S.boundCharacters||[]],note:S.note||"",extraWorldbooks:structuredClone(a?a.extraWorldbooks||[]:S.extraWorldbooks||[]),traits:structuredClone(a?a.traits||[]:S.traits||[]),presets:structuredClone(S.presets||[]),activePresetId:a?a.id:S.activePresetId||""};for(const g of S.boundCharacters||[])await Tt(l,g);ms(t.avatarId,l),R(),o.diskAvatarSet instanceof Set&&o.diskAvatarSet.add(l),await ft();try{await o.hostPersonasModule?.getUserAvatars?.(!0,l)}catch{}return o.selectedAvatarId=l,W(),globalThis.toastr?.success?.(`已完整克隆变体「${r}」`),l}function Rs(t,e){const a=typeof e=="string"?e:JSON.stringify(e,null,2),s=new Blob([a],{type:"application/json"}),n=URL.createObjectURL(s),r=document.createElement("a");r.href=n,r.download=t,r.style.display="none",document.body.appendChild(r),r.click(),r.remove(),setTimeout(()=>URL.revokeObjectURL(n),3e5)}function Ds(t){return new Promise((e,a)=>{if(typeof FileReader=="function"){const s=new FileReader;s.onload=()=>e(String(s.result||"")),s.onerror=()=>a(s.error||new Error("FileReader 读取失败")),s.readAsDataURL(t);return}t.arrayBuffer().then(s=>{const n=new Uint8Array(s);let r="";for(let l=0;l<n.length;l++)r+=String.fromCharCode(n[l]);const i=typeof btoa=="function"?btoa(r):globalThis.Buffer?.from(s).toString("base64")||"";e(`data:${t.type||"image/png"};base64,${i}`)}).catch(a)})}function Ws(t){const e=String(t||"").trim().match(/^data:([^;,]+)?(;base64)?,(.*)$/s);if(!e)return null;const a=e[1]||"image/png",s=!!e[2],n=e[3]||"";try{if(s){const r=typeof atob=="function"?atob(n):globalThis.Buffer?.from(n,"base64").toString("binary")||"",i=new Uint8Array(r.length);for(let l=0;l<r.length;l++)i[l]=r.charCodeAt(l);return new Blob([i],{type:a})}return new Blob([decodeURIComponent(n)],{type:a})}catch{return null}}async function Fs(t){const e=/^https?:\/\//i.test(String(t.avatarUrl||""))?String(t.avatarUrl):"";if(String(t.avatarUrl||"").startsWith("data:image/")&&!wt(t.avatarUrl))return{avatarDataUri:t.avatarUrl,externalAvatarUrl:e};const a=[`/User Avatars/${encodeURIComponent(t.avatarId)}`,t.avatarUrl].filter(Boolean);for(const s of a)try{const n=await fetch(s);if(!n.ok)continue;const r=await n.blob();if(!r||r.size<=68)continue;const i=await Ds(r);if(i&&!wt(i))return{avatarDataUri:i,externalAvatarUrl:e}}catch{}return{avatarDataUri:"",externalAvatarUrl:e}}function Hs(t,e){if(document.querySelector("dialog.st-pw-share-options[open]"))return Promise.resolve(null);Ae();const a=document.createElement("dialog");return a.className="st-pw-share-options",a.setAttribute("aria-labelledby","st-pw-share-options-title"),a.innerHTML=`
    <form method="dialog">
      <h3 id="st-pw-share-options-title">导出人设分享包</h3>
      <p>人设和头像会照常导出。还想一起带走什么？</p>
      ${t?`<label><input type="checkbox" name="worldbooks"><span>关联世界书 <small>${t} 本</small></span></label>`:""}
      ${e?`<label><input type="checkbox" name="rotation"><span>头像轮换池 <small>${e} 张图片及轮换设置 · 文件会变大</small></span></label>`:""}
      <footer>
        <button type="button" class="menu_button st-pw-mini-btn" autofocus>取消</button>
        <button type="submit" class="menu_button st-pw-mini-btn st-pw-primary-btn" value="export">导出</button>
      </footer>
    </form>`,document.body.append(a),new Promise(s=>{a.querySelector('button[type="button"]').addEventListener("click",()=>a.close()),a.addEventListener("close",()=>{const n=a.returnValue==="export"?{worldbooks:a.querySelector('input[name="worldbooks"]')?.checked===!0,rotation:a.querySelector('input[name="rotation"]')?.checked===!0}:null;a.remove(),s(n)},{once:!0});try{a.showModal()}catch{a.remove(),globalThis.toastr?.error?.("当前浏览器无法打开导出选项"),s(null)}})}async function ia(t){const e=(Array.isArray(t)?t:[t]).map(v=>String(v||"").trim()).filter(Boolean);if(e.length===0)return globalThis.toastr?.warning?.("请先选择要导出的 User 人设"),!1;const a=at(),s=new Map(a.map(v=>[v.avatarId,v])),n=e.map(v=>s.get(v)).filter(Boolean);if(n.length===0)return globalThis.toastr?.warning?.("未找到要导出的 User 人设"),!1;const r=new Set;for(const v of n){v.lorebook&&r.add(v.lorebook);for(const S of v.meta?.extraWorldbooks||[])S?.name&&r.add(S.name);for(const S of v.meta?.presets||[])S?.lorebook&&r.add(S.lorebook)}const i=new Map(n.map(v=>[v.avatarId,wa({kind:"persona",id:v.avatarId})])),l=new Set([...i.values()].flatMap(v=>v.images.map(S=>S.path))).size,c=l?await Hs(r.size,l):{rotation:!1,worldbooks:r.size>0&&await St("附带打包关联世界书？",`所选人设关联了 ${r.size} 本世界书。点「确定」一并打包；点「取消」只导出人设和头像。`)};if(!c)return!1;const m=c.rotation?ys():null,u=K().powerUserSettings||globalThis.power_user||{},b=[];for(const v of n){let S=v.description||"";if(v.isActive){const x=document.querySelector("#persona_description");x&&typeof x.value=="string"&&(S=x.value)}const E=u.persona_descriptions?.[v.avatarId]||{},{avatarDataUri:g,externalAvatarUrl:k}=await Fs(v);let $;if(m)try{$=await m.add(i.get(v.avatarId))}catch(x){return globalThis.toastr?.error?.(`没有导出分享包：${x.message}。也可以取消勾选头像轮换池再导出。`),!1}b.push({name:v.name,...$?{avatarRotation:$}:{},originalAvatarId:v.avatarId,avatarDataUri:g,externalAvatarUrl:k,description:S,lorebook:v.lorebook||"",position:E.position??0,depth:E.depth??2,role:E.role??0,title:E.title??v.title??"",profile:{favorite:!!v.meta?.favorite,group:nt(v.meta)[0]||"",groups:[...nt(v.meta)],tags:[...v.meta?.tags||[]],note:v.meta?.note||"",extraWorldbooks:structuredClone(v.meta?.extraWorldbooks||[]),traits:structuredClone(v.meta?.traits||[]),presets:structuredClone(v.meta?.presets||[]),activePresetId:v.meta?.activePresetId||""}})}const w={};if(c.worldbooks)for(const v of r)try{const S=await ge(v);S&&typeof S=="object"&&(w[v]=S)}catch(S){console.warn(`[${Y}] 导出分享包读取世界书「${v}」跳过:`,S)}const _={format:"st-persona-wardrobe-share-pack",version:1,exportedAt:new Date().toISOString(),personas:b,bundledWorldbooks:w,...m?.assets.length?{rotationImages:m.assets}:{}},h=new Date().toISOString().slice(0,10);let C=`persona-share-pack-${b.length}items-${h}.json`;return b.length===1&&(C=`persona-share-${String(b[0].name||"user").replace(/[\\/:*?"<>|]/g,"_").trim().slice(0,32)||"user"}.json`),Rs(C,_),globalThis.toastr?.success?.(`已导出 ${b.length} 个人设分享包${Object.keys(w).length?`（含 ${Object.keys(w).length} 本世界书）`:""}${m?.assets.length?`（含 ${m.assets.length} 张轮换图片）`:""}`),!0}async function Ha(t){if(!t||typeof t!="object")throw new Error("无效的 JSON 文件内容");if(!Array.isArray(t.personas)&&t.profiles&&typeof t.profiles=="object"){const u=X();return Array.isArray(t.groups)&&(u.groups=[...new Set([...u.groups,...t.groups])]),Object.assign(u.profiles,t.profiles),D(),R(),W(),globalThis.toastr?.success?.("检测到整库配置备份，已合并恢复分组与配置"),[]}if(!Array.isArray(t.personas)||t.personas.length===0)throw new Error("分享包中未找到有效的人设数据 (personas)");await gt();const e=K(),a=e.powerUserSettings||globalThis.power_user,s=X();let n=0;if(t.bundledWorldbooks&&typeof t.bundledWorldbooks=="object"){const u=new Set(Ye());for(const[b,w]of Object.entries(t.bundledWorldbooks)){const _=String(b||"").trim();if(!(!_||!w||typeof w!="object")&&!u.has(_))try{await Pt(_,w),u.add(_),n++}catch(h){console.warn(`[${Y}] 导入附带世界书「${_}」跳过:`,h)}}}const r=_s(t.rotationImages,hs);let i=0;const l=[],c=Date.now();for(let u=0;u<t.personas.length;u++){const b=t.personas[u];if(!b||typeof b!="object")continue;const w=String(b.name||`导入人设_${u+1}`).trim()||`导入人设_${u+1}`,_=w.replace(/[^a-zA-Z0-9]/g,"").slice(0,18)||"persona",h=`${c+u}-${_}.png`;let C=b.avatarDataUri?Ws(b.avatarDataUri):null,v=!!(C&&C.size>68);if(!C)try{const T=await fetch("/img/ai4.png");T.ok&&(C=await T.blob())}catch{}if(C)try{const T=new File([C],"avatar.png",{type:C.type||"image/png"}),q=new FormData;q.append("avatar",T),q.append("overwrite_name",h);const j=typeof e.getRequestHeaders=="function"?{...e.getRequestHeaders({omitContentType:!0})}:{};delete j["Content-Type"],delete j["content-type"],await fetch("/api/avatars/upload",{method:"POST",headers:j,cache:"no-cache",body:q})}catch(T){console.warn(`[${Y}] 导入人设头像上传告警 (${w}):`,T)}const S=String(b.description??""),E=String(b.lorebook??""),g=Number.isFinite(Number(b.position))?Number(b.position):0,k=Number.isFinite(Number(b.depth))?Number(b.depth):2,$=Number.isFinite(Number(b.role))?Number(b.role):0,x=String(b.title??"");if(typeof o.hostPersonasModule?.initPersona=="function")try{await o.hostPersonasModule.initPersona(h,w,S,x,{position:g,depth:k,role:$,lorebook:E})}catch{}a&&(a.personas||(a.personas={}),a.persona_descriptions||(a.persona_descriptions={}),a.personas[h]=w,a.persona_descriptions[h]={description:S,position:g,depth:k,role:$,lorebook:E,title:x,connections:[]});const d=b.profile&&typeof b.profile=="object"?b.profile:{},p=nt(d);for(const T of p)s.groups.includes(T)||s.groups.push(T),o.collapsedSections.delete(`group:${T}`);!v&&/^https?:\/\//i.test(String(b.externalAvatarUrl||""))&&(s.avatarUrlCache[h]=String(b.externalAvatarUrl)),s.profiles[h]={favorite:!!d.favorite,group:p[0]||"",groups:[...p],tags:Array.isArray(d.tags)?d.tags.map(T=>String(T).trim()).filter(Boolean):[],boundCharacters:[],note:String(d.note||""),extraWorldbooks:Array.isArray(d.extraWorldbooks)?structuredClone(d.extraWorldbooks):[],traits:Array.isArray(d.traits)?structuredClone(d.traits):[],presets:Array.isArray(d.presets)?structuredClone(d.presets):[],activePresetId:String(d.activePresetId||""),lastUsedAt:Date.now(),usageStats:{chats:{},extraLiveMs:0}};const{rotation:f,skipped:A}=await r(b.avatarRotation);f&&bs({kind:"persona",id:h},f),i+=A,o.diskAvatarSet instanceof Set&&o.diskAvatarSet.add(h),l.push(h)}vt(),R(),await ft();const m=l[l.length-1]||"";if(m){try{await o.hostPersonasModule?.getUserAvatars?.(!0,bt()||m)}catch{}o.selectedAvatarId=m}return D(),W(),globalThis.toastr?.success?.(`成功导入 ${l.length} 个人设${n?`（自动补齐 ${n} 本世界书）`:""}`),i&&globalThis.toastr?.warning?.(`有 ${i} 张轮换图片无法恢复；人设和其他可用图片已导入。`),l}function Bs(){let t=document.querySelector("#st_pw_share_pack_file_input");t||(t=document.createElement("input"),t.type="file",t.id="st_pw_share_pack_file_input",t.accept=".json,application/json",t.style.display="none",t.addEventListener("click",e=>e.stopPropagation()),t.addEventListener("change",async e=>{const a=e.target.files?.[0];if(a)try{const s=await a.text(),n=JSON.parse(s);await Ha(n)}catch(s){globalThis.toastr?.error?.(`导入分享包失败：${s.message}`)}finally{t.value=""}}),document.body.appendChild(t)),t.click()}async function Pe(t,{fromWardrobeModal:e=!1,uid:a=null}={}){const s=String(t||"").trim();if(!s)return globalThis.toastr?.warning?.("当前未绑定世界书"),!1;await gt();const n=a!=null&&String(a).trim()!=="";let r=!1,i=!1;if(n&&typeof globalThis.__TAURITAVERN__?.api?.worldInfo?.openEntry=="function")try{const l=Number.isFinite(Number(a))?Number(a):String(a).trim();(await globalThis.__TAURITAVERN__.api.worldInfo.openEntry({world:s,uid:l}))?.opened&&(r=!0,i=!0)}catch(l){console.warn(`[${Y}] TauriTavern worldInfo.openEntry 降级:`,l)}if(!r&&typeof o.hostWorldInfoModule?.openWorldInfoEditor=="function")try{await o.hostWorldInfoModule.openWorldInfoEditor(s),r=!0}catch{}if(!r){const l=document.querySelector("#WorldInfo")||document.querySelector("#world_info");l&&!Ba(l)&&(document.querySelector("#WIDrawerIcon")||document.querySelector("#WI_button .drawer-toggle")||document.querySelector("#WI_button"))?.click();try{const m=K();typeof m.reloadWorldInfoEditor=="function"&&m.reloadWorldInfoEditor(s,!0)}catch{}const c=document.querySelector("#world_editor_select");if(c){let m=null;for(const u of c.options){const b=(u.textContent||"").trim(),w=(u.value||"").trim();if(b===s||w===s){m=u.value;break}}m!==null&&(c.value=m,globalThis.jQuery?globalThis.jQuery(c).trigger("change"):c.dispatchEvent(new Event("change",{bubbles:!0})),r=!0)}}if(!r)return globalThis.toastr?.warning?.(`未找到世界书「${s}」`),!1;if(n&&!i){const l=String(a).trim();setTimeout(()=>{try{const c=CSS.escape?CSS.escape(l):l.replaceAll('"','\\"'),m=document.querySelector(`#world_popup_entries_list .world_entry[uid="${c}"], #world_popup_entries_list [uid="${c}"]`);m instanceof HTMLElement&&(m.scrollIntoView({behavior:"smooth",block:"center"}),m.style.outline="2px solid rgba(255, 215, 110, 0.75)",setTimeout(()=>{m.style.outline=""},1800))}catch{}},220)}if(e){const l=document.querySelector("#stm_pw_wardrobe_modal");l&&!l.classList.contains("st-pw-hidden")?(l.classList.add("st-pw-hidden"),la(s,{returnTo:"modal"})):la(s,{returnTo:"native"})}else la(s,{returnTo:"native"});return!0}function Ba(t){if(!t)return!1;const e=window.getComputedStyle(t);return e.display!=="none"&&e.visibility!=="hidden"&&t.offsetHeight>0}function Gt(t){!t||t.dataset.backdropBound==="1"||(t.dataset.backdropBound="1",t.addEventListener("click",e=>{e.target===t&&!t.classList.contains("stm-embedded-wardrobe")&&t.classList.add("st-pw-hidden")}),t.addEventListener("mousedown",e=>{e.stopPropagation()}),t.addEventListener("touchstart",e=>{e.stopPropagation()},{passive:!0}))}function za(){const t=["#st_pw_group_member_modal","#st_pw_chat_picker_modal","#st_pw_preview_modal","#st_pw_wb_inspector_modal","#stm_pw_wardrobe_modal"];for(const e of t){const a=document.querySelector(e);if(!(a&&e==="#stm_pw_wardrobe_modal"&&a.classList.contains("stm-embedded-wardrobe"))&&a&&!a.classList.contains("st-pw-hidden"))return a.classList.add("st-pw-hidden"),!0}return!1}function ae({fromWandClick:t=!1}={}){if(se(),!t){const s=document.querySelector("#extensionsMenu"),n=document.querySelector("#extensionsMenuButton");s&&window.getComputedStyle(s).display!=="none"&&(n?n.click():s.style.display="none")}(!o.diskAvatarFetched||!o.diskAvatarSet||o.diskAvatarSet.size===0)&&ft().then(()=>{D(),W()});const e=document.querySelector("#PersonaManagement"),a=document.querySelector("#persona-management-button > .drawer-toggle")||document.querySelector("#persona-management-button .drawer-icon");return e&&a?(e.classList.contains("openDrawer")||a.click(),Wt(),!0):(qe(),!1)}function la(t,{returnTo:e="native"}={}){se();const a=document.createElement("div");a.id="st_pw_return_pill",a.className="menu_button st-pw-return-pill",a.innerHTML=`
    <span class="st-pw-return-pill-main" title="返回 User 人设栏目">
      <i class="fa-solid fa-arrow-left"></i>
      <span>返回人设管理 (${P(t)})</span>
    </span>
    <span class="st-pw-return-pill-close" title="关闭此悬浮按钮">
      <i class="fa-solid fa-xmark"></i>
    </span>
  `,a.querySelector(".st-pw-return-pill-main")?.addEventListener("click",s=>{s.stopPropagation(),se(),e==="modal"?qe():ae()}),a.querySelector(".st-pw-return-pill-close")?.addEventListener("click",s=>{s.stopPropagation(),se()}),document.body.appendChild(a),o.minimizedReturnPill=a}function se(){o.minimizedReturnPill&&(o.minimizedReturnPill.remove(),o.minimizedReturnPill=null),document.querySelector("#st_pw_return_pill")?.remove()}async function ge(t){const e=String(t||"").trim();if(!e)throw new Error("世界书名称为空");const a=K();if(typeof a.loadWorldInfo=="function"){const i=await a.loadWorldInfo(e);if(i&&typeof i=="object")return(!i.entries||typeof i.entries!="object")&&(i.entries={}),o.worldbookCache.set(e,{fetchedAt:Date.now(),data:i}),i}const s=typeof a.getRequestHeaders=="function"?a.getRequestHeaders():{"Content-Type":"application/json"},n=await fetch("/api/worldinfo/get",{method:"POST",headers:s,body:JSON.stringify({name:e})});if(!n.ok)throw new Error(`读取世界书「${e}」失败 (HTTP ${n.status})`);const r=await n.json();if(!r||typeof r!="object")throw new Error(`世界书「${e}」返回格式无效`);return(!r.entries||typeof r.entries!="object")&&(r.entries={}),o.worldbookCache.set(e,{fetchedAt:Date.now(),data:r}),r}async function Pt(t,e){const a=String(t||"").trim();if(!a||!e)throw new Error("世界书名称或数据为空");const s=K();if(typeof s.saveWorldInfo=="function")return await s.saveWorldInfo(a,e,!0),o.worldbookCache.set(a,{fetchedAt:Date.now(),data:e}),s.reloadWorldInfoEditor?.(a,!1),!0;const n=typeof s.getRequestHeaders=="function"?s.getRequestHeaders():{"Content-Type":"application/json"},r=await fetch("/api/worldinfo/edit",{method:"POST",headers:n,body:JSON.stringify({name:a,data:e})});if(!r.ok)throw new Error(`保存世界书「${a}」失败 (HTTP ${r.status})`);o.worldbookCache.set(a,{fetchedAt:Date.now(),data:e});const i=document.querySelector("#world_editor_select");if(i){const l=i.options?.[i.selectedIndex];l&&(l.textContent.trim()===a||l.value===a)&&globalThis.jQuery?.(i).trigger("change")}return!0}async function zs(t){const e=String(t||"").trim();if(!e){globalThis.toastr?.warning?.("请先选择一本世界书");return}let a=document.querySelector("#st_pw_wb_inspector_modal");a||(a=document.createElement("div"),a.id="st_pw_wb_inspector_modal",a.className="st-pw-modal-backdrop",document.body.appendChild(a)),Me(a),Gt(a),a.classList.remove("st-pw-hidden"),a.innerHTML=`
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
      `,n.querySelector(".st-pw-fallback-jump-btn")?.addEventListener("click",()=>{a.classList.add("st-pw-hidden"),Pe(e,{fromWardrobeModal:!0})}))}}function Gs(t,e,a){let s="",n="all",r=null;function i(){const u=a.entries||{};return Object.entries(u).map(([b,w])=>({_key:b,uid:w.uid??Number(b),comment:String(w.comment??""),keyList:Array.isArray(w.key)?w.key:[],content:String(w.content??""),constant:!!w.constant,disable:!!w.disable,order:Number(w.order??100),depth:Number(w.depth??4),raw:w})).sort((b,w)=>w.order-b.order||Number(b.uid)-Number(w.uid))}let l=[];function c(u=!1){const b=i(),w=b.filter($=>!$.disable).length,_=b.filter($=>!$.disable&&$.constant).length,h=w-_,C=b.length-w,v=s.trim().toLowerCase();l=b.filter($=>n==="enabled"&&$.disable||n==="constant"&&($.disable||!$.constant)||n==="keyword"&&($.disable||$.constant)||n==="disabled"&&!$.disable?!1:v?$.comment.toLowerCase().includes(v)||$.keyList.join(", ").toLowerCase().includes(v)||$.content.toLowerCase().includes(v):!0);const S=`${l.length===0?'<div class="st-pw-empty-state">无匹配条目</div>':l.map($=>{const x=r===String($._key),d=$.constant?"is-constant":"is-keyword",p=$.constant?"常驻":"关键词",f=$.constant?"":$.keyList.length?$.keyList.join(", "):"未设关键词";return`
                      <div class="st-pw-wb-row ${$.disable?"is-disabled":""} ${x?"is-expanded":""}" data-entry-key="${y($._key)}">
                        <div class="st-pw-wb-row-bar">
                          <input type="checkbox" class="st-pw-wb-toggle-enable" data-entry-key="${y($._key)}" ${$.disable?"":"checked"} title="启用/停用" />
                          <button type="button" class="st-pw-mode-tag ${d} st-pw-wb-toggle-constant" data-entry-key="${y($._key)}" title="点击切换常驻 / 关键词触发">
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
                            <i class="fa-solid fa-chevron-${x?"up":"down"}"></i>
                          </button>
                        </div>
                        ${x?`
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
                    `}).join("")}`;if(u){const $=t.querySelector(".st-pw-wb-list");$.innerHTML=S,$.scrollTop=0,m();return}t.innerHTML=`
      <div class="st-pw-wb-dialog" role="dialog" aria-modal="true">
        <div class="st-pw-modal-header">
          <div class="st-pw-header-left">
            <span class="st-pw-modal-title">${P(e)}</span>
            <span class="st-pw-header-meta">${w} / ${b.length} 启用</span>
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
          <input type="search" autocomplete="off" class="text_pole st-pw-wb-search-input st-pw-themed-search" placeholder="搜索标题、关键词或内容…" value="${y(s)}" />
          <div class="st-pw-wb-filter-tabs">
            <button type="button" class="st-pw-filter-pill ${n==="all"?"active":""}" data-filter="all">全部 (${b.length})</button>
            <button type="button" class="st-pw-filter-pill ${n==="constant"?"active":""}" data-filter="constant">常驻 (${_})</button>
            <button type="button" class="st-pw-filter-pill ${n==="keyword"?"active":""}" data-filter="keyword">关键词 (${h})</button>
            <button type="button" class="st-pw-filter-pill ${n==="disabled"?"active":""}" data-filter="disabled">停用 (${C})</button>
          </div>
          <div class="st-pw-wb-bulk-btns">
            <button type="button" class="menu_button st-pw-mini-btn st-pw-wb-enable-all">全开</button>
            <button type="button" class="menu_button st-pw-mini-btn st-pw-wb-disable-all">全关</button>
          </div>
        </div>

        <div class="st-pw-wb-list">
          ${S}
        </div>
      </div>
    `,t.querySelector(".st-pw-close-wb-modal")?.addEventListener("click",()=>{t.classList.add("st-pw-hidden")}),t.querySelector(".st-pw-wb-jump-host-btn")?.addEventListener("click",()=>{t.classList.add("st-pw-hidden"),Pe(e,{fromWardrobeModal:!0})});const E=t.querySelector(".st-pw-wb-search-input");let g=!1;const k=$=>{s!==$.value&&(s=$.value,c(!0))};E?.addEventListener("compositionstart",()=>{g=!0}),E?.addEventListener("compositionend",$=>{g=!1,k($.target)}),E?.addEventListener("input",$=>{g||$.isComposing||k($.target)}),t.querySelectorAll(".st-pw-filter-pill").forEach($=>{$.addEventListener("click",()=>{n=$.getAttribute("data-filter")||"all",c()})}),t.querySelector(".st-pw-wb-add-entry-btn")?.addEventListener("click",async()=>{const $=Object.keys(a.entries||{}).map(Number).filter(Number.isFinite),x=$.length?Math.max(...$)+1:0,d=String(x);a.entries[d]={uid:x,key:[],keysecondary:[],comment:`新条目 #${x+1}`,content:"",constant:!0,vectorized:!1,selective:!0,selectiveLogic:0,addMemo:!0,order:100,position:0,disable:!1,excludeRecursion:!1,preventRecursion:!1,delayUntilRecursion:!1,probability:100,useProbability:!0,depth:4,group:"",groupOverride:!1,groupWeight:100,scanDepth:null,caseSensitive:null,matchWholeWords:null,useGroupScoring:null,automationId:"",role:null,sticky:0,cooldown:0,delay:0},r=d,n="all",await Pt(e,a),c()}),t.querySelector(".st-pw-wb-enable-all")?.addEventListener("click",async()=>{for(const $ of l)a.entries?.[$._key]&&(a.entries[$._key].disable=!1);await Pt(e,a),c()}),t.querySelector(".st-pw-wb-disable-all")?.addEventListener("click",async()=>{for(const $ of l)a.entries?.[$._key]&&(a.entries[$._key].disable=!0);await Pt(e,a),c()}),m()}function m(){t.querySelectorAll(".st-pw-wb-toggle-enable").forEach(u=>{u.addEventListener("change",async b=>{const w=b.target.getAttribute("data-entry-key");w&&a.entries?.[w]&&(a.entries[w].disable=!b.target.checked,await Pt(e,a),c())})}),t.querySelectorAll(".st-pw-wb-toggle-constant").forEach(u=>{u.addEventListener("click",async b=>{b.stopPropagation();const w=u.getAttribute("data-entry-key");w&&a.entries?.[w]&&(a.entries[w].constant=!a.entries[w].constant,await Pt(e,a),c())})}),t.querySelectorAll(".st-pw-wb-jump-entry-btn").forEach(u=>{u.addEventListener("click",async b=>{b.stopPropagation();const w=u.getAttribute("data-entry-uid");t.classList.add("st-pw-hidden"),await Pe(e,{fromWardrobeModal:!0,uid:w})})}),t.querySelectorAll(".st-pw-wb-expand-trigger").forEach(u=>{u.addEventListener("click",()=>{const b=u.getAttribute("data-entry-key");r=r===b?null:b,c()})}),t.querySelectorAll(".st-pw-save-entry-btn").forEach(u=>{u.addEventListener("click",async()=>{const b=u.getAttribute("data-entry-key"),w=u.closest(".st-pw-wb-row");if(!b||!w||!a.entries?.[b])return;const _=w.querySelector(".st-pw-edit-comment")?.value??"",h=w.querySelector(".st-pw-edit-keys")?.value??"",C=Number(w.querySelector(".st-pw-edit-order")?.value??100),v=w.querySelector(".st-pw-edit-content")?.value??"";a.entries[b].comment=_.trim(),a.entries[b].key=h.split(/[,，]/).map(S=>S.trim()).filter(Boolean),Number.isFinite(C)&&(a.entries[b].order=C),a.entries[b].content=v,await Pt(e,a),globalThis.toastr?.success?.("已保存"),r=null,c()})}),t.querySelectorAll(".st-pw-delete-entry-btn").forEach(u=>{u.addEventListener("click",async()=>{const b=u.getAttribute("data-entry-key");if(!b||!a.entries?.[b])return;const w=a.entries[b].comment||`#${b}`;await St("删除世界书条目",`确定删除条目「${w}」吗？`)&&(delete a.entries[b],r=null,await Pt(e,a),c())})})}c()}async function Ga(t=[]){const e=X();if(!e.enabled)return{blocks:[],summary:[]};const a=bt();if(!a)return{blocks:[],summary:[]};const s=lt(a),n=Math.max(1,Number(e.scanDepth)||5),r=t.filter(c=>c&&typeof c=="object"&&!c.is_system).slice(-n).map(c=>String(c?.mes??"")).join(`
`).toLowerCase(),i=[],l=[];for(const c of s.traits)if(!(!c||!c.enabled||!String(c.content||"").trim()))if(c.triggerMode==="keyword"){const m=String(c.keywords||"").split(/[,，]/).map(u=>u.trim().toLowerCase()).filter(Boolean).find(u=>r.includes(u));if(!m)continue;i.push(`[${c.title||"设定"}]
${c.content.trim()}`),l.push({type:"trait",title:c.title||"未命名设定",reason:`关键词: ${m}`})}else i.push(`[${c.title||"设定"}]
${c.content.trim()}`),l.push({type:"trait",title:c.title||"未命名设定",reason:"常驻"});for(const c of s.extraWorldbooks)if(!(!c||!c.enabled||!c.name))try{let m=o.worldbookCache.get(c.name)?.data;m||(m=await ge(c.name));const u=Object.values(m?.entries||{});for(const b of u)if(!(!b||b.disable||!String(b.content||"").trim()))if(b.constant)i.push(b.content.trim()),l.push({type:"worldbook",book:c.name,title:b.comment||`#${b.uid}`,reason:"常驻"});else{const w=(Array.isArray(b.key)?b.key:[]).map(_=>String(_||"").trim().toLowerCase()).filter(Boolean).find(_=>r.includes(_));w&&(i.push(b.content.trim()),l.push({type:"worldbook",book:c.name,title:b.comment||`#${b.uid}`,reason:`关键词: ${w}`}))}}catch(m){console.warn(`[${Y}] 读取附加世界书「${c.name}」跳过:`,m)}return o.lastPromptInjectedSummary=l,{blocks:i,summary:l}}globalThis.PersonaWardrobe_interceptGeneration=async function(t,e,a,s){if(s!=="quiet")try{const{blocks:n}=await Ga(Array.isArray(t)?t:[]);if(!n.length||!Array.isArray(t)||t.length===0)return;const r={is_user:!1,is_system:!1,name:"Persona Wardrobe",send_date:Date.now(),mes:n.join(`

`),extra:{isSmallSys:!0,source:Y}},i=Math.max(0,t.length-1);t.splice(i,0,r)}catch(n){console.error(`[${Y}] 生成拦截器执行异常:`,n)}};function qe(t=null){se();const e=document.querySelector("#extensionsMenu"),a=document.querySelector("#extensionsMenuButton");e&&window.getComputedStyle(e).display!=="none"&&(a?a.click():e.style.display="none"),(!o.diskAvatarFetched||!o.diskAvatarSet||o.diskAvatarSet.size===0)&&ft().then(()=>{D(),qt({force:!0})});const s=at(),n=bt();t?o.selectedAvatarId=t:(!o.selectedAvatarId||!s.some(i=>i.avatarId===o.selectedAvatarId))&&(o.selectedAvatarId=n||s[0]?.avatarId||null);let r=document.querySelector("#stm_pw_wardrobe_modal");r||(r=document.createElement("div"),r.id="stm_pw_wardrobe_modal",r.className="st-pw-modal-backdrop",document.body.appendChild(r)),Gt(r),xt(r),r.classList.remove("st-pw-hidden"),qt({force:!0})}function Vs(){return`<div class="st-pw-bulk-header">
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
  </div>`}function Ks(t,e,a,s){const n=o.multiSelectedIds.size?"":"disabled",r=(w,_,h,C="")=>`<button type="button" class="${h}" ${C}><i class="fa-solid fa-${w}" aria-hidden="true"></i><span>${_}</span></button>`,i=(w,_)=>`<option value="${y(w)}">${P(_)}</option>`,l=(w,_,h)=>r(_,h,"st-pw-open-bulk-choice",`data-pw-bulk-choice="${w}" data-pw-needs-selection ${n}`),c=o.activeFilter.startsWith("group:")?o.activeFilter.slice(6):"",m=(t.groups||[]).map(w=>i("add:"+w,"加入分组："+w)).join("")+i("__new__","新建分组并加入")+(c?i("remove:"+c,"从当前分组移出"):"")+i("__ungroup__","清空所选的全部分组"),u=e.map(w=>i(w.name,w.name===a?"当前角色："+w.name:w.name)).join("")+i("__custom_char__","手动输入角色名")+i("__clear_all_chars__","清空所选的角色绑定"),b=s.map(w=>i(w,"设为主书："+w)).join("")+i("__clear_book__","解绑主世界书");return`<footer class="st-pw-bulk-footer" aria-label="批量操作">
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
    <template data-pw-bulk-options="group">${m}</template>
    <template data-pw-bulk-options="character">${u}</template>
    <template data-pw-bulk-options="book">${b}</template>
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
  `}function Et(t,e,{currentGroupName:a=""}={}){const s=!!o.multiSelectMode,n=s&&o.multiSelectedIds.has(t.avatarId),r=!s&&e===t.avatarId,i=t.meta.extraWorldbooks.filter(_=>_.enabled).length,l=t.meta.traits.filter(_=>_.enabled).length,c=Array.isArray(t.meta.presets)?t.meta.presets.length:0,m=kt(t.avatarId),u=m.charCount>0||m.chatCount>0||m.durationMs>0,b=Ct(t.avatarId),w=o.whitePlaceholderIds.has(t.avatarId)&&!o.resolvedExternalAvatars.has(t.avatarId)&&!X().avatarUrlCache?.[t.avatarId];return`
    <div class="st-pw-persona-item ${s?"is-multi-mode":""} ${n?"is-multi-checked":""} ${r?"is-selected":""} ${t.isActive?"is-active-user":""}" data-avatar-id="${y(t.avatarId)}">
      ${s?`<input type="checkbox" class="st-pw-multi-check" data-avatar-id="${y(t.avatarId)}" ${n?"checked":""} aria-label="勾选 ${y(t.name)}" />`:""}
      <img class="st-pw-item-avatar b-loaded loaded ${w?"st-pw-placeholder-pending":""}" src="${y(t.avatarUrl)}" data-real-src="${y(t.avatarUrl)}" data-no-lazy="1" data-loaded="true" data-avatar-id="${y(t.avatarId)}" data-fallback-src="${y(b)}" decoding="async" alt="" />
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
          ${c?`<span>· ${c}快照</span>`:""}
          ${(t.meta.boundCharacters?.length||0)===1?`<span title="绑定角色：${y(t.meta.boundCharacters[0])}">· 绑:${P(t.meta.boundCharacters[0])}</span>`:(t.meta.boundCharacters?.length||0)>=2?`<span title="${y(t.meta.boundCharacters.join(" / "))}">· 绑${t.meta.boundCharacters.length}卡</span>`:""}
          ${u?`<span class="st-pw-usage-badge" title="已聊 ${m.charCount} 个角色卡 · ${m.chatCount} 个聊天档 · 累计 ${Ge(m.durationMs)}">· ${m.charCount}角/${m.chatCount}档/${ze(m.durationMs)}</span>`:""}
        </div>
      </div>
      <div class="st-pw-item-actions">
        <button type="button" class="st-pw-fav-btn ${t.meta.favorite?"is-fav":""}" data-avatar-id="${y(t.avatarId)}" title="收藏">
          <i class="fa-${t.meta.favorite?"solid":"regular"} fa-star"></i>
        </button>
        ${t.isActive?'<span class="st-pw-active-label">当前</span>':s?"":`<button type="button" class="menu_button st-pw-mini-btn st-pw-use-persona-btn" data-avatar-id="${y(t.avatarId)}">使用</button>`}
      </div>
    </div>
  `}function ht(t,e){return e?[t.name,t.avatarId,t.description,t.lorebook,...nt(t.meta),t.meta.note,...t.meta.tags||[],...t.meta.boundCharacters||[],...(t.meta.extraWorldbooks||[]).map(a=>a.name),...(t.meta.traits||[]).map(a=>`${a.title} ${a.keywords}`)].join(" ").toLowerCase().includes(e):!0}function Ka(t,e,a,s,n=!1){const r=t.filter(h=>h.isLukerCharacterOnly).length,i=t.length-r,l=t.filter(h=>h.meta.favorite).length,c=t.filter(h=>{const C=kt(h.avatarId);return C.chatCount>0||C.durationMs>0}).length;if(n){const h=(C,v,S)=>`<button type="button" class="st-pw-filter-pill ${o.activeFilter===C?"active":""}"
      data-filter="${C}" aria-pressed="${o.activeFilter===C}"><span>${v}</span><small>${S}</small></button>`;return`<div class="st-pw-group-tabs st-pw-four-filters">
      ${h("all","全部",t.length)}
      ${h("global","全局",i)}
      ${h("dedicated","卡内专属",r)}
      ${h("chatted","已聊过",c)}
    </div>`}const m=[];o.lastExcludedOrphanCount>0&&m.push(`已过滤 ${o.lastExcludedOrphanCount} 条无头像残留`),o.lastMergedDuplicateCount>0&&m.push(`已合并 ${o.lastMergedDuplicateCount} 条跨卡同名重复`);const u=e.find(h=>h.isCurrentChar)||null,b=e.filter(h=>!h.isCurrentChar),w=b.length>=2,_=o.activeFilter.startsWith("char:")&&(!u||o.activeFilter!==u.id);return`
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
      ${c>0?`
            <button type="button" class="st-pw-filter-pill ${o.activeFilter==="chatted"?"active":""}" data-filter="chatted" title="有过聊天档记录的 User">
              已聊过 (${c})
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
            <select class="text_pole st-pw-char-filter-select ${_?"is-active-select":""}" title="按绑定角色筛选 User（避免大量连线角色撑满屏幕）">
              <option value="all">按角色筛选 (${e.length})…</option>
              ${e.map(h=>`<option value="${y(h.id)}" ${o.activeFilter===h.id?"selected":""}>${h.isCurrentChar?"★ ":""}${P(h.name)} (${h.members.length})</option>`).join("")}
            </select>
          `:b.map(h=>`
                  <button type="button" class="st-pw-filter-pill ${o.activeFilter===h.id?"active":""}" data-filter="${y(h.id)}" title="角色绑定的 User 自动分组">
                    <i class="fa-solid fa-user-tag"></i> ${P(h.name)} (${h.members.length})
                  </button>
                `).join("")}
      ${(()=>{const h=Xt(a),C=o.activeFilter.startsWith("group:")||o.activeFilter.startsWith("gparent:");return h.length<=3&&a.length<=4?h.map(v=>v.kind==="parent"?`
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
            ${h.map(v=>{if(v.kind==="leaf")return`<option value="${y(v.group.id)}" ${o.activeFilter===v.group.id?"selected":""}>📁 ${P(v.group.name)} (${v.group.members.length})</option>`;const S=`<option value="${y(v.sectionId)}" ${o.activeFilter===v.sectionId?"selected":""}>📁 ${P(v.parentName)} · 全部 (${v.uniqueCount})</option>`,E=v.children.map(g=>`<option value="${y(g.group.id)}" ${o.activeFilter===g.group.id?"selected":""}>　├ 📂 ${P(g.childName)} (${g.group.members.length})</option>`).join("");return S+E}).join("")}
          </select>
        `})()}
      ${(e.length>0||a.length>0)&&s.length>0?`<button type="button" class="st-pw-filter-pill ${o.activeFilter==="ungrouped"?"active":""}" data-filter="ungrouped">未分组 (${s.length})</button>`:""}
    </div>
    ${m.length>0?`<div class="st-pw-dedup-notice">${P(m.join(" · "))}</div>`:""}
  `}function Qa(t,e,a,s){const n=s.find(r=>r.id===a)||s[0];return`<div class="st-pw-choice-field">
    <span class="st-pw-choice-label">${P(e)}</span>
    <button type="button" class="st-pw-picker-trigger st-pw-open-filter-picker"
      data-pw-filter-picker="${t}" data-pw-filter-selected="${y(n.id)}"
      aria-label="${y(e+"："+n.label)}" aria-haspopup="dialog">
      <span>${P(n.label)}</span><i class="fa-solid fa-chevron-right" aria-hidden="true"></i>
    </button>
    <template>${s.map(r=>`<option value="${y(r.id)}">${P(r.label)}</option>`).join("")}</template>
  </div>`}function Qs(t,e,a,s){const n=o.activeFilter,r=!["all","global","dedicated","chatted"].includes(n),i=Xt(a),l=(u,b,w)=>`<button type="button" class="st-pw-filter-pill ${n===u?"active":""}"
    data-filter="${u}" aria-pressed="${n===u}">${b} (${w})</button>`,c=[{id:"all",label:`全部角色 (${e.length})`},...e.map(u=>({id:u.id,label:(u.isCurrentChar?"★ ":"")+u.name+" ("+u.members.length+")"}))],m=[{id:"all",label:`全部分组 (${a.length})`},...i.flatMap(u=>u.kind==="leaf"?[{id:u.group.id,label:u.group.name+" ("+u.uniqueCount+")"}]:[{id:u.sectionId,label:u.parentName+" · 全部 ("+u.uniqueCount+")"},...u.children.map(b=>({id:b.group.id,label:"　├ "+b.childName+" ("+b.group.members.length+")"}))])];return`<details class="st-pw-action-menu st-pw-quiet-menu st-pw-filter-menu ${r?"is-filtering":""}">
    <summary class="st-pw-quiet-icon st-pw-filter-trigger" aria-label="筛选"><i class="fa-solid fa-filter" aria-hidden="true"></i><span>筛选</span></summary>
    <div class="st-pw-action-menu-items st-pw-filter-card">
      <div class="st-pw-filter-heading"><strong>更多筛选</strong><button type="button" class="st-pw-filter-pill st-pw-filter-reset" data-filter="all">重置</button></div>
      <div class="st-pw-filter-field"><span>快捷标签</span><div class="st-pw-filter-chips">
        ${l("fav",'<i class="fa-solid fa-star" aria-hidden="true"></i> 收藏',t.filter(u=>u.meta.favorite).length)}
        ${l("ungrouped","未分组",s.length)}
      </div></div>
      ${Qa("character","按角色筛选",n,c)}
      ${Qa("group","按分组筛选",n,m)}
    </div>
  </details>`}function ve(t,e,a=""){return`<details class="st-pw-action-menu st-pw-quiet-menu">
    <summary class="${a?"menu_button st-pw-mini-btn st-pw-primary-btn":"st-pw-quiet-icon"}" aria-label="${y(t)}" title="${y(t)}">${a||'<i class="fa-solid fa-ellipsis" aria-hidden="true"></i>'}</summary>
    <div class="st-pw-action-menu-items">${e}</div>
  </details>`}function Js(t,e){const a=Xt(t),s=a.find(l=>l.kind==="parent"&&l.parentName===e),n=(l,c,m,u,b,w)=>`<button type="button" class="st-pw-quiet-icon ${w?"st-pw-move-parent-group-btn":"st-pw-move-group-btn"}"
      ${w?"data-parent-name":"data-group-name"}="${y(l)}" data-move-dir="${c}"
      aria-label="${y(m+" "+l)}" title="${m}" ${b?"":"disabled"}><i class="fa-solid fa-${u}" aria-hidden="true"></i></button>`,r=({name:l,label:c,count:m,index:u,total:b,isTop:w,group:_,children:h})=>{const C=_?.isSameNameGroup?"fa-solid fa-user-group":"fa-regular fa-folder";return`<div class="st-pw-folder-section st-pw-reorder-unit" data-pw-order-name="${y(l)}">
      <div class="st-pw-folder-header">
        <button type="button" class="st-pw-folder-title-wrap st-pw-drag-group"
          title="拖动以调整顺序，也可用方向键" aria-label="${y("拖动 "+c)}">
          <span class="st-pw-drag-dots" aria-hidden="true">⠿</span><i class="${C} st-pw-folder-icon" aria-hidden="true"></i>
          <span class="st-pw-folder-name">${P(c)}</span>
          <span class="st-pw-folder-count">${m}</span>
          ${_?.isSameNameGroup?'<span class="st-pw-tiny-tag st-pw-samename-tag">同名</span>':""}
          ${h?`<span class="st-pw-tiny-tag">${h}子组</span>`:""}
        </button>
        <div class="st-pw-folder-actions st-pw-sort-arrows">
          ${n(l,"top","置顶","angles-up",u>0,w)}
          ${n(l,"up","上移","arrow-up",u>0,w)}
          ${n(l,"down","下移","arrow-down",u<b-1,w)}
        </div>
      </div>
    </div>`},i=s?s.children.map((l,c)=>r({name:l.group.name,label:l.childName,count:l.group.members.length,index:c,total:s.children.length,group:l.group,isTop:!1})):a.map((l,c)=>r({name:l.key,label:l.key,count:l.uniqueCount,index:c,total:a.length,group:l.kind==="leaf"?l.group:l.directGroup,children:l.children?.length,isTop:!0}));return`<section class="st-pw-reorder-body" aria-label="调整分组顺序" data-pw-order-parent="${y(s?.parentName||"")}">
    <header class="st-pw-reorder-head"><strong>${s?P(s.parentName)+" · 子组顺序":"调整分组顺序"}</strong>
      <button type="button" class="menu_button st-pw-mini-btn st-pw-primary-btn st-pw-finish-reorder">完成</button>
    </header>
    <div class="st-pw-reorder-rows">${i.join("")||'<p class="st-pw-muted-hint">还没有可调整的分组。</p>'}</div>
  </section>`}function Xs(t){const e=t.querySelector(".st-pw-reorder-body"),a=e?.querySelector(".st-pw-reorder-rows");if(!a)return;const s=Array.from(a.children).filter(b=>b.hasAttribute("data-pw-order-name"));if(s.length<2)return;const n=e.dataset.pwOrderParent||"",r=(b,w,_)=>{const h=X(),C=Ce(h,!0),v=fs(C,b.dataset.pwOrderName,w.dataset.pwOrderName,_,n);v.length===C.length&&v.some((S,E)=>S!==C[E])&&Ve(h,v)};let i=null,l=0;const c=()=>{if(!i)return;const b=a.getBoundingClientRect();if(i.x<b.left-20||i.x>b.right+20||i.y<b.top-24||i.y>b.bottom+24){i.target?.removeAttribute("data-pw-drop"),i.target=null;return}const w=s.filter(v=>v!==i.source),_=w.find(v=>v.getBoundingClientRect().bottom>=i.y)||w.at(-1);if(!_)return;const h=_.getBoundingClientRect(),C=i.y>(h.top+h.bottom)/2;_!==i.target&&i.target?.removeAttribute("data-pw-drop"),i.target=_,i.after=C,_.dataset.pwDrop=C?"after":"before"},m=()=>{if(!i||!a.isConnected||!i.moved){l=0;return}const b=a.getBoundingClientRect();if(i.x>=b.left-20&&i.x<=b.right+20&&i.y>=b.top-24&&i.y<=b.bottom+24){const w=Math.min(48,b.height/4);i.y<b.top+w?a.scrollTop-=8:i.y>b.bottom-w&&(a.scrollTop+=8),c()}l=requestAnimationFrame(m)},u=(b,w)=>{if(!i||b.pointerId!==i.id)return;w&&i.moved&&c();const _=i;i=null,cancelAnimationFrame(l),l=0,_.source.classList.remove("is-group-dragging"),_.target?.removeAttribute("data-pw-drop"),w&&_.moved&&_.target&&r(_.source,_.target,_.after)};for(const[b,w]of s.entries()){const _=w.querySelector(".st-pw-drag-group");_.addEventListener("pointerdown",h=>{i||h.button!==0||!h.isPrimary||(_.setPointerCapture(h.pointerId),i={id:h.pointerId,source:w,initial:h.clientY,x:h.clientX,y:h.clientY,moved:!1,target:null})}),_.addEventListener("pointermove",h=>{!i||h.pointerId!==i.id||(i.x=h.clientX,i.y=h.clientY,!i.moved&&Math.abs(i.y-i.initial)>=5&&(i.moved=!0,w.classList.add("is-group-dragging"),l=requestAnimationFrame(m)),i.moved&&c())}),_.addEventListener("pointerup",h=>u(h,!0)),_.addEventListener("pointercancel",h=>u(h,!1)),_.addEventListener("lostpointercapture",h=>u(h,!1)),_.addEventListener("keydown",h=>{const C=h.key==="ArrowUp"?s[b-1]:h.key==="ArrowDown"?s[b+1]:null;C&&(h.preventDefault(),h.stopPropagation(),r(w,C,h.key==="ArrowDown"),Array.from(t.querySelectorAll("[data-pw-order-name]")).find(v=>v.dataset.pwOrderName===w.dataset.pwOrderName)?.querySelector(".st-pw-drag-group")?.focus({preventScroll:!0}))})}}function Ja(t,e,a=!1){const s=t.sortBy||"default",n=t.viewMode||"standard",r=[{id:"default",label:"默认排序"},{id:"recent",label:"最近使用"},{id:"duration",label:"聊天时长"},{id:"chats",label:"聊天档数"},{id:"fav",label:"收藏优先"},{id:"name",label:"名称 A-Z"}],i=`<details class="st-pw-action-menu st-pw-quiet-menu st-pw-inline-sort">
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
  `}function Xa({mode:t="inline",compact:e=!1,customGroups:a=[],filterMenu:s="",searchId:n,charSelectId:r,hostChars:i,currentCharName:l,settings:c,sameNameBuckets:m=[]}){const u=t==="inline",b=u?"st-pw-inline-create-btn":"st-pw-modal-create-btn",w=u?"st-pw-inline-upload-btn":"st-pw-modal-upload-btn",_=u?"st-pw-inline-add-group-btn":"st-pw-add-group-btn";c.sortBy,c.viewMode;const h=Array.isArray(m)?m.length:0,C=`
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
      <input type="text" id="${y(n)}" data-stn-part="search" class="text_pole st-pw-sidebar-search st-pw-themed-search" placeholder="搜索人设、分组、世界书…" value="${y(o.searchQuery)}" autocomplete="off" />
      <button type="button" class="menu_button st-pw-mini-btn st-pw-toggle-multi-btn ${o.multiSelectMode?"is-active-mode":""}" title="开启多选模式，批量移入分组、绑卡、绑世界书、导出分享包或删除">
        ${o.multiSelectMode?`完成${o.multiSelectedIds.size>0?` (${o.multiSelectedIds.size})`:""}`:"多选"}
      </button>
      <details class="st-pw-action-menu">
        <summary class="menu_button st-pw-mini-btn st-pw-primary-btn" title="新建人设">+ 新建</summary>
        <div class="st-pw-action-menu-items">
          <button type="button" class="menu_button st-pw-mini-btn ${b}">空白人设</button>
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
      <button type="button" class="menu_button st-pw-mini-btn st-pw-toggle-samename-btn ${c.autoGroupSameName?"is-active-mode":""}" title="开启后，名字相同的多个人设（≥2 个同名）将自动归为一组">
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

    ${Ja(c,_)}
  `;if(!e)return C;const v=C.indexOf('<div class="st-pw-inline-left-top">'),S=document.createElement("template");S.innerHTML=C.slice(v);const E=k=>S.content.querySelector(k)?.outerHTML||"",g=k=>`<i class="fa-solid fa-${k}" aria-hidden="true"></i> `;return C.slice(0,v)+`<div class="st-pw-compact-search">
      ${g("magnifying-glass")}${E(".st-pw-sidebar-search")}
      ${ve("新建菜单",'<button type="button" class="st-pw-open-weaver-btn"><i class="fa-solid fa-wand-magic-sparkles" aria-hidden="true"></i><span>AI 编织人设 / NPC / 开场白</span></button>'+E("."+b)+E("."+w),"+ 新建")}
    </div>
    <div class="st-pw-home-quick-actions">
      ${E(".st-pw-import-share-pack-btn")}
      ${E(".st-pw-toggle-multi-btn").replace(`>
        `,`>
        `+g("square-check"))}
      ${s}
      <div class="st-pw-organize-wrap">${ve("整理人设",`
        <span class="st-pw-menu-section">分组整理</span>
        <button type="button" class="st-pw-toggle-samename-btn ${c.autoGroupSameName?"is-active-mode":""}" aria-pressed="${!!c.autoGroupSameName}">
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
    </div>`}function Zs(t){if(!t)return'<div class="st-pw-active-banner">暂无生效人设，请从下方选择或新建</div>';const e=ha({kind:"persona",id:t.avatarId})||t.avatarUrl,a=gs(t.description)||"还没有人设描述，点此补充";return`<button type="button" class="st-pw-active-banner st-pw-active-persona-link" data-avatar-id="${y(t.avatarId)}"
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
  </button>`}function qt({force:t=!1,snapshot:e}={}){const a=document.querySelector("#stm_pw_wardrobe_modal");if(!a||a.classList.contains("st-pw-hidden")||!t&&document.activeElement&&a.contains(document.activeElement)&&(document.activeElement.tagName==="INPUT"||document.activeElement.tagName==="TEXTAREA"||document.activeElement.tagName==="SELECT")&&document.activeElement.type!=="checkbox")return;const s=X(),n=e??at(),r=Ye(),i=Yt(),l=At()?.name||"",{characterGroups:c,customGroups:m,ungroupedMembers:u,sameNameBuckets:b}=zt(n),w=n.find(I=>I.isActive)||null,_=n.find(I=>I.avatarId===o.selectedAvatarId)||w||n[0]||null;if(_&&o.selectedAvatarId!==_.avatarId&&(o.selectedAvatarId=_.avatarId),o.activeFilter.startsWith("char:")&&!c.some(I=>I.id===o.activeFilter)&&(o.activeFilter="all"),o.activeFilter.startsWith("group:")&&!m.some(I=>I.id===o.activeFilter)&&(o.activeFilter="all"),o.activeFilter.startsWith("gparent:")){const I=o.activeFilter.slice(8);m.some(U=>ot(U.name).parent===I)||(o.activeFilter="all")}const h=o.searchQuery.trim().toLowerCase(),C=w?w.meta:null,v=C?C.extraWorldbooks.filter(I=>I.enabled&&I.name):[],S=C?C.traits.filter(I=>I.enabled&&String(I.content||"").trim()):[],E=a.classList.contains("stm-embedded-wardrobe"),g=E&&o.multiSelectMode,k=E?o.inlineOptions:null,$=k?.detail,x=E&&!g&&(o.wardrobeDetailPage||!!$),d=E&&!g&&!$&&o.wardrobeReorderParent!==null;if($){const{avatarId:I,name:U,title:H,avatarUrl:Q}=_??{};$.select(_?{avatarId:I,name:U,title:H,avatarUrl:Q}:null)}const p=E?Ja(s,"st-pw-add-group-btn",!0):"",f=E?`${Zs(w)}
  ${w?.lorebook||v.length||S.length?`<div class="st-pw-active-extras">
    ${w?.lorebook?`<span>世界书：${P(w.lorebook)}</span>
      <button type="button" class="st-pw-act-popup-book" data-book="${y(w.lorebook)}">条目</button>
      <button type="button" class="st-pw-act-jump-book" data-book="${y(w.lorebook)}">跳转</button>`:""}
    ${v.length||S.length?`<span>附加书 ${v.length} · 随身设定 ${S.length}</span>`:""}
  </div>`:""}`:"",A=`
    <div class="st-pw-wardrobe-dialog" role="dialog" aria-modal="true">
      ${E?"":`<div class="st-pw-modal-header">
        <div class="st-pw-header-left">
          ${E?"":'<span class="st-pw-modal-title">人设管理</span>'}
          <span class="st-pw-header-meta">当前生效：<strong>${P(w?w.name:"无")}</strong></span>
          ${w?.lorebook?`
                <span class="st-pw-header-divider">·</span>
                <span class="st-pw-header-meta">世界书：<strong>${P(w.lorebook)}</strong></span>
                <button type="button" class="menu_button st-pw-mini-btn st-pw-act-popup-book" data-book="${y(w.lorebook)}">条目</button>
                <button type="button" class="menu_button st-pw-mini-btn st-pw-act-jump-book" data-book="${y(w.lorebook)}">跳转</button>
              `:""}
          ${v.length||S.length?`<span class="st-pw-header-divider">·</span><span class="st-pw-header-meta">附加书 ${v.length} · 随身设定 ${S.length}</span>`:""}
        </div>
        <div class="st-pw-modal-header-actions">
          <button type="button" class="menu_button st-pw-mini-btn st-pw-preview-active-prompt-btn">生效预览</button>
          ${E?"":'<button type="button" class="menu_button st-pw-mini-btn st-pw-refresh-host-btn" title="同步列表"><i class="fa-solid fa-rotate"></i></button>'}
          <button type="button" class="menu_button st-pw-mini-btn st-pw-close-wardrobe-btn" title="关闭"><i class="fa-solid fa-xmark"></i> 关闭</button>
        </div>
      </div>`}

      <div class="st-pw-workbench ${g?"st-pw-bulk-mode":""} ${x?"st-pw-show-detail":"st-pw-show-list"}${$?" st-pw-external-detail":""}"${o.desktopSidebarWidth?` style="--st-pw-sidebar-w:${o.desktopSidebarWidth}px"`:""}>
        <aside class="st-pw-sidebar" tabindex="-1" aria-label="人设列表">
          ${g?Vs():`${E?'<div class="st-pw-wardrobe-home-card">'+f:""}
          ${Xa({mode:"modal",compact:E,customGroups:m,filterMenu:E?Qs(n,c,m,u):"",searchId:"st_pw_search_input",charSelectId:"st_pw_create_char_group_select",hostChars:i,currentCharName:l,settings:s,sameNameBuckets:b})}

          ${Ka(n,c,m,u,E)}
          ${E?`<div class="st-pw-scan-status" hidden>
            <div class="st-pw-scan-status-line"><i class="fa-solid fa-rotate-right" aria-hidden="true"></i>
              <span data-pw-scan-label role="status"></span><strong data-pw-scan-count></strong>
            </div><progress aria-label="扫描使用统计进度"></progress>
          </div></div>`:""}
          ${E&&!d?'<div class="st-pw-mobile-band" aria-hidden="true"></div>':""}
          ${d?"":p}
          ${d||E?"":Va(s,i,l,r)}`}

          <!-- 分组树列表：同一角色下绑的多个 User 自动归在一组，自定义组也自动归在一组 -->
          <div class="st-pw-persona-list is-view-${y(g?"standard":s.viewMode||"standard")}" ${d?"hidden":""}>
            ${da(n,_?.avatarId,c,m,u,h,E)}
          </div>
          ${d?Js(m,o.wardrobeReorderParent):""}
          ${g?Ks(s,i,l,r):""}
        </aside>

        <div class="st-pw-column-resize" role="separator" aria-label="调整人设列表宽度" aria-orientation="vertical" tabindex="0"></div>
        <main class="st-pw-detail-pane">
          ${_?$?"<div data-st-pw-inline-detail></div>":tr(_,r,i,l,s,!!k?.openAvatarRotation,E):'<div class="st-pw-empty-state">未选择 User</div>'}
        </main>
      </div>
    </div>
  `;if(a.childElementCount>0&&A===o.lastModalRenderedHtml)return;const T=a.querySelector(".st-pw-persona-list"),q=a.querySelector(".st-pw-detail-pane"),j=T?.clientHeight?T.scrollTop:o.savedModalListScrollTop,O=a.querySelector(".st-pw-reorder-rows")?.scrollTop||0,F=q?q.scrollTop:o.savedModalDetailScrollTop;o.lastModalRenderedHtml=A,a.wardrobePopoverCleanup?.(),a.wardrobeCharacterPickerCleanup?.(),a.innerHTML=A,$&&a.querySelector("[data-st-pw-inline-detail]")?.append($.element),xt(a),Ne(a,_,n),Xs(a),Xe(a),er(a),_&&k?.openAvatarRotation&&a.querySelector(".st-pw-avatar-rotation-btn")?.addEventListener("click",()=>{const I=o.wardrobeDraft;if(I?.id===_.avatarId&&(I.desc!==I.saved.desc||I.note!==I.saved.note)){ie("warning","人设有改动，请先保存再设置头像轮换。"),a.querySelector("#st_pw_save_base_desc_btn")?.focus({preventScroll:!0});return}k.openAvatarRotation(_.avatarId)});const G=a.querySelector(".st-pw-persona-list"),Z=a.querySelector(".st-pw-detail-pane"),B=a.querySelector(".st-pw-reorder-rows");B&&(B.scrollTop=O),G&&(G.clientHeight&&(G.scrollTop=j),G.addEventListener("scroll",()=>{o.savedModalListScrollTop=G.scrollTop},{passive:!0})),Z&&(Z.scrollTop=F,Z.addEventListener("scroll",()=>{o.savedModalDetailScrollTop=Z.scrollTop},{passive:!0}))}function Za(t,e,a){return`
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
  `}function It({mode:t="create_group",targetName:e="",presetParent:a="",preselectedIds:s=[],draftParent:n=void 0,draftCustomParent:r="",draftGroupName:i=void 0,onSaved:l=null}={}){const c=X(),m=dt(at(),c.sortBy||"default"),u=String(e||"").trim(),b=String(a||"").split("/")[0].trim(),w=t==="create_group",_=t==="edit_group",h=t==="edit_group_meta",C=t==="edit_character",v=w||_||h,S=ot(u),E=Is(c).filter(L=>w?!0:S.isSubgroup||L!==u);b&&!E.includes(b)&&E.unshift(b),S.isSubgroup&&S.parent&&!E.includes(S.parent)&&E.unshift(S.parent);const g=n!==void 0?String(n):w?b:S.isSubgroup?S.parent:"",k=String(r||""),$=i!==void 0?String(i):w?"":S.isSubgroup?S.child:S.fullName,x=Le(m),d=new Set(s.filter(Boolean));if((_||h)&&u){const L=(S.isSubgroup?S.child:S.fullName).toLowerCase();for(const N of m)(Be(N.meta,u)||c.autoGroupSameName&&oa(N.name).toLowerCase()===L)&&d.add(N.avatarId)}else if(C&&u){const L=u.toLowerCase();for(const N of m)N.meta.boundCharacters.some(V=>V.toLowerCase()===L)&&d.add(N.avatarId)}const p=new Set(d);let f="",A="all",T="",q=[],j=document.querySelector("#st_pw_group_member_modal");j||(j=document.createElement("div"),j.id="st_pw_group_member_modal",j.className="st-pw-modal-backdrop st-pw-group-picker-backdrop",document.body.appendChild(j)),Me(j),j.style.setProperty("--pw-gp-open-height",Math.max(window.innerHeight,document.documentElement.clientHeight)+"px"),Gt(j),j.classList.remove("st-pw-hidden");const O=w?"新建分组":h?`编辑分组「${u}」`:C?`管理角色「${u}」绑定的 User`:`编辑分组「${u}」与成员`,F=m.filter(L=>nt(L.meta).length===0).length,G=m.filter(L=>L.meta.favorite).length,Z=g==="__custom_parent__",B=[{value:"",label:"无（一级分组）"},...E.map(L=>({value:L,label:L})),{value:"__custom_parent__",label:"新建上级大类…"}],I=B.find(L=>L.value===g)||B[0];j.innerHTML=`
    <div class="st-pw-group-picker-dialog st-pw-gp-polished ${h?"st-pw-gp-meta-only-dialog":""}" role="dialog" aria-modal="true" aria-label="${y(O)}">
      <div class="st-pw-modal-header">
        <div class="st-pw-header-left">
          <span class="st-pw-modal-title">${P(O)}</span>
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
                    ${B.map(L=>`<option value="${y(L.value)}" ${L===I?"selected":""}>${P(L.label)}</option>`).join("")}
                  </select>
                  <button type="button" class="st-pw-gp-parent-trigger" aria-label="选择上级大类" aria-expanded="false"
                    aria-controls="st_pw_gp_parent_options"><span>${P(I.label)}</span><i class="fa-solid fa-chevron-down" aria-hidden="true"></i></button>
                  <button type="button" class="st-pw-link-btn st-pw-gp-quick-new-parent" title="创建新的上级大类">+ 新建大类</button>
                  <div id="st_pw_gp_parent_options" class="st-pw-gp-parent-options" hidden>
                    <input type="search" class="st-pw-themed-search" aria-label="搜索上级大类" placeholder="搜索上级大类…" autocomplete="off">
                    <div class="st-pw-gp-parent-matches">
                      ${B.map(L=>`<button type="button" data-pw-parent-value="${y(L.value)}"
                        aria-pressed="${L===I}">${P(L.label)}</button>`).join("")}
                      <div class="st-pw-gp-no-parent-match" role="status" hidden>没有匹配的大类</div>
                    </div>
                  </div>
                  <input type="text" id="st_pw_gp_custom_parent" class="text_pole st-pw-gp-custom-parent ${Z?"":"st-pw-hidden"}"
                    aria-label="新建上级大类名称" placeholder="输入新大类名称…" value="${y(k)}" autocomplete="off" />
                </div>
                <div class="st-pw-gp-name-err st-pw-hidden">请先填写分组名称</div>
                ${!h&&x.length>0?`
                      <div class="st-pw-gp-samename-bar">
                        <div class="st-pw-gp-samename-head">
                          <span><i class="fa-solid fa-user-group" aria-hidden="true"></i> 发现 ${x.length} 组同名人设</span>
                          <div class="st-pw-gp-samename-actions">
                            <button type="button" class="st-pw-link-btn st-pw-gp-auto-all-samename" title="按同名创建并保存所有分组">一键全建</button>
                            <button type="button" class="st-pw-gp-samename-toggle" aria-label="收起同名建议" aria-expanded="true" aria-controls="st_pw_gp_samename_chips">
                              <i class="fa-solid fa-chevron-up" aria-hidden="true"></i>
                            </button>
                          </div>
                        </div>
                        <div id="st_pw_gp_samename_chips" class="st-pw-gp-samename-chips ${x.length>4?"is-two-rows":""}">
                          ${x.map(L=>`
                                <button type="button" class="st-pw-filter-pill st-pw-gp-samename-chip" data-samename="${y(L.name)}" title="填入组名「${y(L.name)}」并自动勾选这 ${L.members.length} 个同名 User">
                                  ${P(L.name)} (${L.members.length})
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
                  <button type="button" class="st-pw-filter-pill active" data-gp-tab="all">全部 ${m.length}</button>
                  <button type="button" class="st-pw-filter-pill" data-gp-tab="checked">已选 <span class="st-pw-gp-tab-checked-num">${p.size}</span></button>
                  <button type="button" class="st-pw-filter-pill" data-gp-tab="ungrouped">未分组 ${F}</button>
                  <button type="button" class="st-pw-filter-pill" data-gp-tab="fav">收藏 ${G}</button>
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
  `;const U=j.querySelector(".st-pw-gp-list"),H=j.querySelector("#st_pw_gp_parent_select"),Q=j.querySelector("#st_pw_gp_custom_parent"),yt=j.querySelector(".st-pw-gp-quick-new-parent"),rt=j.querySelector("#st_pw_gp_group_name"),ct=j.querySelector(".st-pw-gp-name-err"),M=j.querySelector("#st_pw_gp_search"),tt=j.querySelector(".st-pw-gp-search-clear"),st=j.querySelector(".st-pw-gp-confirm-btn"),J=j.querySelector(".st-pw-gp-select-visible"),et=j.querySelector(".st-pw-gp-polished"),it=j.querySelector(".st-pw-gp-parent-trigger"),pt=j.querySelector(".st-pw-gp-parent-options"),$t=pt?.querySelector("input"),Ft=[...pt?.querySelectorAll("[data-pw-parent-value]")||[]],Vt=j.querySelector(".st-pw-gp-samename-toggle"),Ue=j.querySelector(".st-pw-gp-samename-chips");function cs(){if(!(!it||!H)){it.querySelector("span").textContent=H.selectedOptions[0]?.textContent||B[0].label;for(const L of Ft)L.setAttribute("aria-pressed",String(L.dataset.pwParentValue===H.value))}}function oe(L){if(!(!pt||!it)&&(pt.hidden=!L,it.setAttribute("aria-expanded",String(L)),L&&$t)){const N=it.closest(".st-pw-gp-parent-row").getBoundingClientRect(),V=it.getBoundingClientRect(),ut=et.querySelector(".st-pw-gp-main").getBoundingClientRect().bottom,mt=V.bottom+5;pt.style.setProperty("--pw-gp-choices-top",mt-N.top+"px"),pt.style.setProperty("--pw-gp-choices-room",Math.max(82,ut-mt-6)+"px"),$t.value="",$t.dispatchEvent(new Event("input"))}}it?.addEventListener("click",()=>oe(pt.hidden)),pt?.addEventListener("keydown",L=>{L.key!=="Escape"||L.isComposing||(L.preventDefault(),L.stopPropagation(),oe(!1),it.focus({preventScroll:!0}))}),et?.addEventListener("click",L=>{pt&&!pt.hidden&&!L.target.closest(".st-pw-gp-parent-row")&&oe(!1)}),Jt($t,()=>{const L=$t.value.trim().toLowerCase();let N=!1;for(const V of Ft)V.hidden=!V.textContent.toLowerCase().includes(L),V.hidden||(N=!0);pt.querySelector('[role="status"]').hidden=N,pt.querySelector(".st-pw-gp-parent-matches").scrollTop=0});for(const L of Ft)L.addEventListener("click",()=>{H.value=L.dataset.pwParentValue,oe(!1),H.dispatchEvent(new Event("change"))});Vt?.addEventListener("click",()=>{if(!Ue)return;const L=Ue.hidden=!Ue.hidden;Vt.setAttribute("aria-expanded",String(!L)),Vt.setAttribute("aria-label",L?"展开同名建议":"收起同名建议")}),H?.addEventListener("change",()=>{const L=H.value==="__custom_parent__";Q?.classList.toggle("st-pw-hidden",!L),Q?.classList.remove("st-pw-input-invalid"),ct?.classList.add("st-pw-hidden"),cs(),L?Q?.focus():rt&&(rt.placeholder=H.value?`在「${H.value}」下输入子分组名称…`:"输入分组名称（支持 大类/子组）")}),yt?.addEventListener("click",()=>{H&&(H.value="__custom_parent__",oe(!1),H.dispatchEvent(new Event("change")))}),Q?.addEventListener("input",()=>{Q.classList.remove("st-pw-input-invalid"),ct?.classList.add("st-pw-hidden")}),Q?.addEventListener("keydown",L=>{L.key==="Enter"&&(L.preventDefault(),rt&&!rt.value.trim()?rt.focus():st?.click())}),j.querySelectorAll(".st-pw-gp-samename-chip[data-samename]").forEach(L=>{L.addEventListener("click",()=>{const N=L.getAttribute("data-samename")||"";if(!N)return;const V=x.find(ut=>ut.keyLower===N.toLowerCase());if(rt&&(rt.value=N,rt.classList.remove("st-pw-input-invalid"),ct?.classList.add("st-pw-hidden")),V){p.clear();for(const ut of V.members)p.add(ut.avatarId);Kt()}})}),j.querySelector(".st-pw-gp-auto-all-samename")?.addEventListener("click",()=>{c.autoGroupSameName=!0;const{groupCount:L,memberCount:N}=js(m),V=document.querySelector("#st_pw_auto_group_samename");V&&(V.checked=!0),Nt(),W(),L>0&&globalThis.toastr?.success?.(`已按同名自动创建/归并 ${L} 个分组（共整理 ${N} 个同名 User）`)}),j.querySelector(".st-pw-gp-switch-members")?.addEventListener("click",()=>{It({mode:"edit_group",targetName:u,draftParent:H?H.value:"",draftCustomParent:Q?Q.value:"",draftGroupName:rt?rt.value:$,onSaved:l})});function je(){if(H?.value==="__custom_parent__"&&!String(Q?.value||"").replaceAll("/","·").trim())return ct&&(ct.textContent="请先输入新上级大类名称（若不需要大类，可将下拉框切回「无」）",ct.classList.remove("st-pw-hidden")),Q?.classList.add("st-pw-input-invalid"),Q?.focus(),globalThis.toastr?.warning?.("请先输入新上级大类名称"),null;const L=String(rt?.value||"").trim();if(!L)return ct&&(ct.textContent="请先填写分组名称",ct.classList.remove("st-pw-hidden")),rt?.classList.add("st-pw-input-invalid"),rt?.focus(),globalThis.toastr?.warning?.("请先输入分组名称"),null;let N="";H&&(H.value==="__custom_parent__"?N=String(Q?.value||"").replaceAll("/","·").trim():N=String(H.value||"").trim());const V=N?`${N}/${L.replaceAll("/","·").trim()}`:L;return Lt(V)||null}function ds(){const L=f.trim().toLowerCase();return m.filter(N=>A==="checked"&&!p.has(N.avatarId)||A==="ungrouped"&&nt(N.meta).length>0||A==="fav"&&!N.meta.favorite?!1:ht(N,L))}function Oe(){const L=p.size;if(J){const N=q.length>0&&q.every(V=>p.has(V));J.disabled=!q.length,J.textContent=N?"取消全选":"全选",J.setAttribute("aria-pressed",String(N))}j.querySelectorAll(".st-pw-gp-count-num, .st-pw-gp-tab-checked-num").forEach(N=>{N.textContent=String(L)}),j.querySelectorAll("[data-gp-tab]").forEach(N=>{N.classList.toggle("active",N.getAttribute("data-gp-tab")===A)}),st&&(w?st.innerHTML=L>0?`创建分组（${L} 人）`:"创建空分组":h?st.innerHTML='<i class="fa-solid fa-check"></i> 保存修改':_?st.innerHTML=`<i class="fa-solid fa-check"></i> 保存修改 (${L})`:st.innerHTML=`<i class="fa-solid fa-check"></i> 保存成员 (${L})`)}function Kt(){const L=U?ds():[];if(q=L.map(N=>N.avatarId),Oe(),!!U){if(L.length===0){U.innerHTML=`<div class="st-pw-empty-state">${f.trim()?"没有匹配当前搜索词的 User，试试换个关键词":A==="checked"?"暂未勾选任何 User，切回「全部」点击任意行即可多选":"当前筛选下暂无 User"}</div>`;return}U.innerHTML=L.map(N=>{const V=p.has(N.avatarId),ut=Ct(N.avatarId),mt=nt(N.meta),_t=_&&u?mt.filter(ke=>ke!==u):mt,Ut=_t.slice(0,2),jt=_t.length-Ut.length,ne=Ut.map(ke=>`<span class="st-pw-tiny-tag">${_?`也在:${P(ke)}`:P(ke)}</span>`).join("")+(jt>0?`<span class="st-pw-tiny-tag" title="${y(_t.join(" / "))}">+${jt}组</span>`:""),Qt=N.meta.boundCharacters?.length||0,Se=[];return Se.push(N.lorebook?`<span class="st-pw-item-book">${P(N.lorebook)}</span>`:'<span class="st-pw-muted">未绑书</span>'),Qt>0&&Se.push(`<span>· 绑${Qt}卡${Qt===1?`(${P(N.meta.boundCharacters[0])})`:""}</span>`),N.meta.tags?.length&&Se.push(`<span class="st-pw-muted">· #${P(N.meta.tags.slice(0,2).join(" #"))}</span>`),`
          <div class="st-pw-gp-item ${V?"is-checked":""}" data-avatar-id="${y(N.avatarId)}">
            <input type="checkbox" class="st-pw-gp-check" data-avatar-id="${y(N.avatarId)}" ${V?"checked":""} aria-label="勾选 ${y(N.name)}" />
            <img class="st-pw-item-avatar st-pw-gp-avatar b-loaded loaded" src="${y(N.avatarUrl)}" data-real-src="${y(N.avatarUrl)}" data-no-lazy="1" data-loaded="true" data-avatar-id="${y(N.avatarId)}" data-fallback-src="${y(ut)}" decoding="async" alt="" />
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
        `}).join(""),xt(U)}}function ma(L,N,V=!1){if(!L||!U)return;const ut=typeof N=="boolean"?N:!p.has(L);if(V&&T&&T!==L){const mt=q.indexOf(T),_t=q.indexOf(L);if(mt!==-1&&_t!==-1){const[Ut,jt]=mt<_t?[mt,_t]:[_t,mt];for(let ne=Ut;ne<=jt;ne++){const Qt=q[ne];ut?p.add(Qt):p.delete(Qt)}}else ut?p.add(L):p.delete(L)}else ut?p.add(L):p.delete(L);if(T=L,A==="checked"&&!ut){const mt=U.scrollTop;Kt(),U.scrollTop=mt;return}U.querySelectorAll(".st-pw-gp-item").forEach(mt=>{const _t=mt.getAttribute("data-avatar-id"),Ut=p.has(_t);mt.classList.toggle("is-checked",Ut);const jt=mt.querySelector(".st-pw-gp-check");jt&&jt.checked!==Ut&&(jt.checked=Ut)}),Oe()}const Nt=()=>{j.classList.add("st-pw-hidden")};j.querySelector(".st-pw-gp-close-btn")?.addEventListener("click",Nt),j.querySelector(".st-pw-gp-cancel-btn")?.addEventListener("click",Nt),rt?.addEventListener("input",()=>{ct?.classList.add("st-pw-hidden"),rt.classList.remove("st-pw-input-invalid")}),rt?.addEventListener("keydown",L=>{L.isComposing||L.keyCode===229||L.key==="Enter"&&(L.preventDefault(),w&&p.size===0&&M?M.focus():st?.click())}),Jt(M,L=>{f=L,tt?.classList.toggle("st-pw-hidden",!f),U&&(U.scrollTop=0),Kt()}),tt?.addEventListener("click",()=>{M&&(M.value="",M.dispatchEvent(new Event("input")),M.focus())}),j.querySelectorAll("[data-gp-tab]").forEach(L=>{L.addEventListener("click",()=>{const N=L.getAttribute("data-gp-tab")||"all";A!==N&&(A=N,U&&(U.scrollTop=0),Kt())})}),J?.addEventListener("click",()=>{const L=q.length>0&&q.every(N=>p.has(N));for(const N of q)L?p.delete(N):p.add(N);if(A==="checked"&&L){Kt();return}U?.querySelectorAll(".st-pw-gp-item").forEach(N=>{const V=p.has(N.dataset.avatarId);N.classList.toggle("is-checked",V);const ut=N.querySelector(".st-pw-gp-check");ut&&(ut.checked=V)}),Oe()}),U?.addEventListener("click",L=>{const N=L.target.closest(".st-pw-gp-item");if(!N)return;const V=N.getAttribute("data-avatar-id");V&&(L.target.classList.contains("st-pw-gp-check")?ma(V,L.target.checked,!!L.shiftKey):(L.preventDefault(),ma(V,!p.has(V),!!L.shiftKey)))}),st?.addEventListener("click",async()=>{if(w){const L=je();if(!L)return;c.groups.includes(L)||c.groups.push(L);for(const V of p)Zt(lt(V),L);const N=ot(L);if(Array.isArray(c.excludedAutoSameNames)){const V=new Set([L.toLowerCase(),(N.child||N.fullName).toLowerCase()]);c.excludedAutoSameNames=c.excludedAutoSameNames.filter(ut=>!V.has(String(ut||"").trim().toLowerCase()))}o.batchAssignTarget=null,N.isSubgroup&&o.collapsedSections.delete(`gparent:${N.parent}`),o.collapsedSections.delete(`group:${L}`),vt(),D(),R(),Nt(),W(),l?.(L,[...p]),globalThis.toastr?.success?.(p.size>0?`已创建分组「${L}」并加入 ${p.size} 个 User`:`已创建分组「${L}」`);return}if(h&&u){const L=je();if(!L)return;if(L===u){Nt();return}He(new Map([[u,L]]));const N=ot(L);o.batchAssignTarget=null,vt(),D(),R(),Nt(),W(),l?.(L,[...p]),globalThis.toastr?.success?.(!S.isSubgroup&&N.isSubgroup?`已将「${u}」归入大类「${N.parent}」`:S.isSubgroup&&!N.isSubgroup?`已将「${L}」移出大类，恢复为一级分组`:`已更新分组为「${L}」`);return}if(_&&u){const L=je();if(!L)return;L!==u?He(new Map([[u,L]])):c.groups.includes(L)||c.groups.push(L);for(const V of m){const ut=lt(V.avatarId),mt=d.has(V.avatarId);p.has(V.avatarId)?Zt(ut,L):(L===u||mt)&&pe(ut,L)}const N=ot(L);o.batchAssignTarget=null,N.isSubgroup&&o.collapsedSections.delete(`gparent:${N.parent}`),o.collapsedSections.delete(`group:${L}`),vt(),D(),R(),Nt(),W(),l?.(L,[...p]),globalThis.toastr?.success?.(`已保存分组「${L}」（共 ${p.size} 人）`);return}if(C&&u){st.disabled=!0;for(const L of m){const N=d.has(L.avatarId),V=p.has(L.avatarId);!N&&V?await Tt(L.avatarId,u,{skipRefresh:!0}):N&&!V&&await ee(L.avatarId,u,{skipRefresh:!0})}o.batchAssignTarget=null,o.collapsedSections.delete(`char:${u}`),vt(),D(),R(),Nt(),W(),l?.(u,[...p]),globalThis.toastr?.success?.(`已更新角色「${u}」绑定的 User（共 ${p.size} 人）`)}}),Kt(),requestAnimationFrame(()=>{if(!(!et?.isConnected||j.classList.contains("st-pw-hidden"))){if(matchMedia("(pointer: coarse)").matches){et.querySelector(".st-pw-gp-close-btn")?.focus({preventScroll:!0});return}Z&&Q?Q.focus({preventScroll:!0}):(w||h)&&rt?rt.focus({preventScroll:!0}):M&&M.focus({preventScroll:!0})}})}function Ys(t){const e=String(t||"").trim();if(!e)return;const a=at(),{customGroups:s}=zt(a),n=new Map;for(const v of s){const S=ot(v.name);S.isSubgroup&&n.set(S.parent,(n.get(S.parent)||0)+1)}const r=s.filter(v=>{const S=ot(v.name);return S.isSubgroup&&S.parent===e}),i=s.filter(v=>!ot(v.name).isSubgroup&&v.name!==e&&!(n.get(v.name)>0)),l=[...r.map(v=>({fullName:v.name,displayName:ot(v.name).child,memberCount:v.members.length,wasChild:!0})),...i.map(v=>({fullName:v.name,displayName:v.name,memberCount:v.members.length,wasChild:!1}))],c=new Set(r.map(v=>v.name));let m=document.querySelector("#st_pw_group_member_modal");m||(m=document.createElement("div"),m.id="st_pw_group_member_modal",m.className="st-pw-modal-backdrop st-pw-group-picker-backdrop",document.body.appendChild(m)),Gt(m),m.classList.remove("st-pw-hidden");const u=`编辑大类文件夹「${e}」`;m.innerHTML=`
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
        ${l.length===0?'<div class="st-pw-empty-state">暂无可调整的子分组或独立分组</div>':l.map(v=>{const S=c.has(v.fullName);return`
                    <div class="st-pw-gp-item ${S?"is-checked":""}" data-folder-name="${y(v.fullName)}">
                      <input type="checkbox" class="st-pw-gp-check" data-folder-name="${y(v.fullName)}" ${S?"checked":""} />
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
        <span class="st-pw-gp-selected-summary">归入此大类：<strong class="st-pw-gp-count-num">${c.size}</strong> 个子分组</span>
        <div class="st-pw-gp-footer-btns">
          <button type="button" class="menu_button st-pw-gp-cancel-btn">取消</button>
          <button type="button" class="menu_button st-pw-primary-btn st-pw-gp-confirm-btn"><i class="fa-solid fa-check"></i> 保存修改</button>
        </div>
      </div>
    </div>
  `;const b=()=>m.classList.add("st-pw-hidden");m.querySelector(".st-pw-gp-close-btn")?.addEventListener("click",b),m.querySelector(".st-pw-gp-cancel-btn")?.addEventListener("click",b);const w=m.querySelector("#st_pw_parent_edit_name"),_=m.querySelector(".st-pw-gp-name-err"),h=m.querySelector(".st-pw-gp-list"),C=m.querySelector(".st-pw-gp-count-num");w?.addEventListener("input",()=>{w.classList.remove("st-pw-input-invalid"),_?.classList.add("st-pw-hidden")}),h?.addEventListener("click",v=>{const S=v.target.closest(".st-pw-gp-item");if(!S)return;const E=S.getAttribute("data-folder-name");if(!E)return;const g=v.target.classList.contains("st-pw-gp-check")?v.target.checked:!c.has(E);v.target.classList.contains("st-pw-gp-check")||v.preventDefault(),g?c.add(E):c.delete(E),S.classList.toggle("is-checked",g);const k=S.querySelector(".st-pw-gp-check");k&&(k.checked=g),C&&(C.textContent=String(c.size))}),m.querySelector(".st-pw-gp-confirm-btn")?.addEventListener("click",()=>{const v=String(w?.value||"").replaceAll("/","·").trim();if(!v){_?.classList.remove("st-pw-hidden"),w?.classList.add("st-pw-input-invalid"),w?.focus(),globalThis.toastr?.warning?.("请填写大类名称");return}const S=new Map;if(v!==e){const E=X();((E.groups||[]).includes(e)||Object.values(E.profiles||{}).some(g=>nt(g).includes(e)))&&S.set(e,v)}for(const E of l){const g=c.has(E.fullName);if(E.wasChild){const k=g?`${v}/${E.displayName}`:E.displayName;k!==E.fullName&&S.set(E.fullName,k)}else g&&S.set(E.fullName,`${v}/${E.displayName}`)}S.size>0&&He(S),o.activeFilter===`gparent:${e}`&&(o.activeFilter=c.size>0?`gparent:${v}`:"all"),o.collapsedSections.delete(`gparent:${v}`),vt(),D(),R(),b(),W(),globalThis.toastr?.success?.(`已保存大类「${v}」（共 ${c.size} 个子分组）`)}),requestAnimationFrame(()=>{w?.focus({preventScroll:!0})})}function Mt(t,e,a="",s=Ot(t)){return`
    <button type="button" class="st-pw-right-block-toggle" data-block-id="${y(t)}" aria-expanded="${!s}" title="点击折叠或展开此栏">
      <i class="fa-solid fa-chevron-${s?"right":"down"} st-pw-folder-arrow"></i>
      <span class="st-pw-block-title">${P(e)}</span>
      ${s&&a?`<span class="st-pw-block-summary-pill">${P(a)}</span>`:""}
    </button>
  `}function Ya(t,e,a="",s=!1){const n=Array.isArray(t?.meta?.boundCharacters)?t.meta.boundCharacters:[],r=String(a||"").toLowerCase(),i=[...n].sort((b,w)=>{const _=r&&b.toLowerCase()===r,h=r&&w.toLowerCase()===r;return _!==h?_?-1:1:0}),l=i.length,c=o.expandedBoundCharsForAvatar.has(t.avatarId),m=l>We&&!c,u=m?i.slice(0,We):i;return`
    <div class="st-pw-char-chips-row">
      ${l===0?'<span class="st-pw-muted" style="font-size:0.82rem;">未绑定角色</span>':u.map(b=>`
                  <span class="st-pw-char-chip">
                    <span class="st-pw-char-chip-jump" data-char="${y(b)}" title="点击在左侧筛选该角色组下的所有 User">${P(b)}</span>
                    <button type="button" class="st-pw-chip-remove" data-char="${y(b)}" title="移出该角色组">×</button>
                  </span>
                `).join("")}
      ${l>We?`
            <button type="button" class="menu_button st-pw-mini-btn st-pw-toggle-all-bound-chars" data-avatar-id="${y(t.avatarId)}">
              ${m?`展开全部 ${l} 个 ▾`:`收起 (${l}) ▴`}
            </button>
          `:""}
      ${l>=2?`
            <button type="button" class="menu_button st-pw-mini-btn st-pw-clear-persona-chars-btn" data-avatar-id="${y(t.avatarId)}" title="一键清空此 User 绑定的全部角色卡">
              清空绑定 (${l})
            </button>
          `:""}
      ${s?`<button type="button" class="st-pw-pick-detail-character st-pw-picker-trigger" aria-label="选择角色卡加入该角色组"><span>+ 选择角色卡加入该角色组</span><i class="fa-solid fa-chevron-down" aria-hidden="true"></i></button>
        <template class="st-pw-detail-character-options">
          ${e.map(b=>`<option value="${y(b.name)}">${P(b.name)}</option>`).join("")}
          <option value="__custom__">手动输入角色名…</option>
        </template>`:`<select id="st_pw_bind_char_select" class="text_pole st-pw-char-add-select">
        <option value="">+ 选择角色卡加入该角色组…</option>
        ${e.map(b=>`<option value="${y(b.name)}">${P(b.name)}</option>`).join("")}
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
                ${s.map(n=>{const r=a.activePresetId===n.id,i=Array.isArray(n.extraWorldbooks)?n.extraWorldbooks.filter(u=>u.enabled).length:0,l=Array.isArray(n.traits)?n.traits.filter(u=>u.enabled).length:0,c=n.primaryEntryStates&&typeof n.primaryEntryStates=="object"?Object.values(n.primaryEntryStates).filter(u=>u&&!u.disable).length:null,m=[n.lorebook?`${n.lorebook}${c!==null?`(${c}条开)`:""}`:"无主书"];return i&&m.push(`+${i}书`),l&&m.push(`${l}设定`),m.push(`${String(n.description||"").length}字`),`
                      <div class="st-pw-compact-row ${r?"is-active-preset":""}" data-preset-id="${y(n.id)}">
                        <span class="st-pw-mode-tag ${r?"is-constant":"is-keyword"} st-pw-apply-preset-btn" data-preset-id="${y(n.id)}" title="点击切换到此状态快照">
                          <span class="st-pw-dot"></span>${r?"当前快照":"快照"}
                        </span>
                        <span class="st-pw-row-main-text st-pw-apply-preset-btn" data-preset-id="${y(n.id)}" title="点击切换到此状态快照">
                          <strong>${P(n.name)}</strong>
                          <small class="st-pw-muted"> · ${P(m.join(" · "))}</small>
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
      aria-label="${y("移除标签 "+e)}">×</button></span>`).join("")}function tr(t,e,a,s,n,r=!1,i=!1){const l=t.meta,c=['<option value="">— 未绑定 —</option>',...e.map(I=>`<option value="${y(I)}" ${t.lorebook===I?"selected":""}>${P(I)}</option>`)].join(""),m=s&&l.boundCharacters.some(I=>I.toLowerCase()===s.toLowerCase()),u=a.filter(I=>!l.boundCharacters.some(U=>U.toLowerCase()===I.name.toLowerCase())),b=I=>i?!o.wardrobeExpandedBlocks?.has(I):Ot(I),w=b("right:binding"),_=b("right:worldbooks"),h=b("right:traits"),C=Ot("right:desc"),v=l.extraWorldbooks.filter(I=>I.enabled).length,S=l.traits.filter(I=>I.enabled).length,E=i&&o.wardrobeDraft?.id===t.avatarId?o.wardrobeDraft:null,g=!!E?.noteTab,k=E?.desc??t.description??"",$=E?.note??l.note??"",x=`<section class="st-pw-profile-editor" data-persona="${y(t.avatarId)}">
    <div class="st-pw-profile-editor-top">
      <div class="st-pw-editor-tabs" role="group" aria-label="编辑内容">
        <button type="button" data-st-pw-editor-tab="description" aria-pressed="${!g}">人设描述</button>
        <button type="button" data-st-pw-editor-tab="note" aria-pressed="${g}">私密备注</button>
      </div>
      <div class="st-pw-editor-actions-inline">
        <button type="button" class="menu_button st-pw-mini-btn st-pw-open-weaver-btn" data-avatar-id="${y(t.avatarId)}" title="使用 AI 生成或润色此人设描述">AI 编织</button>
        <button type="button" id="st_pw_save_base_desc_btn" class="menu_button st-pw-mini-btn">保存</button>
      </div>
    </div>
    <textarea id="st_pw_base_description" class="text_pole" rows="6" aria-label="人设描述" placeholder="发送给 AI 的基础人设描述…" ${g?"hidden":""}>${P(k)}</textarea>
    <textarea id="st_pw_private_note" class="text_pole" rows="6" aria-label="私密备注" placeholder="仅自己可见，不发给 AI…" ${g?"":"hidden"}>${P($)}</textarea>
  </section>`,d=i?kt(t.avatarId):null,p=`<img class="st-pw-detail-avatar b-loaded loaded" src="${y(t.avatarUrl)}" data-real-src="${y(t.avatarUrl)}" data-no-lazy="1" data-loaded="true" data-avatar-id="${y(t.avatarId)}" data-fallback-src="${y(Ct(t.avatarId))}" decoding="async" alt="" />`,f=`<button type="button" class="st-pw-rename-persona-btn${i?" st-pw-quiet-icon":" menu_button"}"
    aria-label="重命名人设" title="重命名人设"><i class="fa-solid fa-pencil" aria-hidden="true"></i></button>`,A=t.isActive||t.avatarId==="user-default.png"||t.avatarId.startsWith("luker_dedicated__"),T=(I,U,H,Q="")=>`<button type="button" class="${I}" ${Q}>
    <i class="fa-solid fa-${U}" aria-hidden="true"></i><span>${H}</span></button>`,q=T("st-pw-change-avatar-btn","camera","更换头像",`data-avatar-id="${y(t.avatarId)}"`),j=i&&r?wa({kind:"persona",id:t.avatarId}):null,O=Array.isArray(j?.images)&&j.images.length?`${j.enabled?"已开启":"未开启"} · ${j.images.length} 张`:"添加轮换头像",F=r?T("st-pw-avatar-rotation-btn","images","头像轮换",i?`title="${O}" aria-description="${O}"`:""):"",G=T("st-pw-export-persona-btn","file-export","导出人设",`data-avatar-id="${y(t.avatarId)}"`)+T("st-pw-copy-persona-file","clipboard","复制文件名",`data-avatar-id="${y(t.avatarId)}"`)+T("st-pw-delete-persona-btn st-pw-danger","trash-can","删除人设",`data-avatar-id="${y(t.avatarId)}" ${A?'disabled title="当前使用中或受保护的人设不可删除"':""}`),Z=t.isActive?'<span class="st-pw-current-pill">当前使用中</span>':`<button type="button" class="menu_button st-pw-primary-btn st-pw-detail-switch-btn" data-avatar-id="${y(t.avatarId)}">切换为此 User</button>`,B=`
    <div class="st-pw-profile-top">
      <div class="st-pw-persona-detail-nav">
        <button type="button" class="st-pw-detail-back"><i class="fa-solid fa-chevron-left" aria-hidden="true"></i> 人设衣柜</button>
        ${ve("更多人设操作",q+G)}
      </div>
      <section class="st-pw-profile-hero">
        <div class="st-pw-avatar-stack">
          <button type="button" class="st-pw-change-avatar-btn st-pw-avatar-trigger st-pw-hero-avatar"
            data-avatar-id="${y(t.avatarId)}" aria-label="点击头像更换头像">
            ${p}<span class="st-pw-camera-mark" aria-hidden="true"><i class="fa-solid fa-camera"></i></span>
          </button>
          ${F}
        </div>
        <div class="st-pw-hero-info">
          <div class="st-pw-detail-name"><strong>${P(t.name)}</strong>${f}</div>
          <div class="st-pw-hero-statline">已绑 ${l.boundCharacters.length} 卡 · ${d?.charCount??0}角 / ${d?.chatCount??0}档</div>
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
    ${i?B:`
      <div class="st-pw-detail-top">
        <div class="st-pw-detail-user-row">
          ${p}
          <div class="st-pw-detail-user-info">
            <div class="st-pw-detail-name-line">
              <span class="st-pw-detail-name"><strong>${P(t.name)}</strong>${f}</span>
              <span class="st-pw-mono-id">${P(t.avatarId)}</span>
              ${q}${F}${G}
            </div>
            <div class="st-pw-detail-meta-inputs">
              <input type="text" id="st_pw_detail_tags" class="text_pole" placeholder="标签 (逗号分隔)" value="${y(l.tags.join(", "))}" />
            </div>
            ${ca(t,n)}
          </div>
          <div>${Z}</div>
        </div>
      </div>`}

    ${i?x+'<section class="st-pw-profile-settings">':""}

    <!-- 世界书绑定 -->
    <div class="st-pw-block st-pw-worldbook-block ${_?"is-block-collapsed":""}">
      <div class="st-pw-block-header">
        ${Mt("right:worldbooks","世界书绑定",`${t.lorebook?`主:${t.lorebook}`:"未绑主书"}${v?` · +${v}书`:""}`,_)}
      </div>
      ${_?"":`
            <div class="st-pw-wb-bind-row">
              <span class="st-pw-field-label">主世界书</span>
              ${i?`<button type="button" class="st-pw-picker-trigger st-pw-open-book-choice" data-book-select="st_pw_primary_book_select" aria-label="选择主世界书"><span>${P(t.lorebook||"— 未绑定 —")}</span><i class="fa-solid fa-chevron-down" aria-hidden="true"></i></button>`:""}
              <select id="st_pw_primary_book_select" class="text_pole st-pw-flex-select" ${i?"hidden":""}>
                ${c}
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
                ${e.filter(I=>I!==t.lorebook&&!l.extraWorldbooks.some(U=>U.name===I)).map(I=>`<option value="${y(I)}">${P(I)}</option>`).join("")}
              </select>
              <button type="button" id="st_pw_add_extra_book_btn" class="menu_button">添加</button>
            </div>

            ${l.extraWorldbooks.length>0?`
                  <div class="st-pw-compact-rows">
                    ${l.extraWorldbooks.map((I,U)=>`
                          <div class="st-pw-compact-row ${I.enabled?"":"is-disabled"}" data-idx="${U}">
                            <input type="checkbox" class="st-pw-toggle-extra-book" data-idx="${U}" ${I.enabled?"checked":""} />
                            <span class="st-pw-row-main-text">${P(I.name)}</span>
                            <button type="button" class="menu_button st-pw-mini-btn st-pw-act-popup-book" data-book="${y(I.name)}">条目</button>
                            <button type="button" class="menu_button st-pw-mini-btn st-pw-act-jump-book" data-book="${y(I.name)}">跳转</button>
                            <button type="button" class="st-pw-icon-btn st-pw-remove-extra-book" data-idx="${U}" title="移除"><i class="fa-solid fa-xmark"></i></button>
                          </div>
                        `).join("")}
                  </div>
                `:""}
          `}
    </div>

    <!-- 随身设定 -->
    <div class="st-pw-block ${h?"is-block-collapsed":""}">
      <div class="st-pw-block-header">
        ${Mt("right:traits","随身设定",`${S} / ${l.traits.length} 启用`,h)}
        ${h?"":'<button type="button" id="st_pw_add_trait_btn" class="menu_button st-pw-mini-btn">+ 添加设定</button>'}
      </div>
      ${h?"":l.traits.length===0?'<div class="st-pw-muted-hint">可添加随该 User 独立开关的补充设定片段（支持常驻或关键词触发）。</div>':`
              <div class="st-pw-compact-rows">
                ${l.traits.map((I,U)=>{const H=o.expandedTraitIdx===U,Q=I.triggerMode==="keyword";return`
                      <div class="st-pw-trait-row ${I.enabled?"":"is-disabled"}" data-idx="${U}">
                        <div class="st-pw-compact-row">
                          <input type="checkbox" class="st-pw-trait-enable" data-idx="${U}" ${I.enabled?"checked":""} />
                          <button type="button" class="st-pw-mode-tag ${Q?"is-keyword":"is-constant"} st-pw-trait-toggle-mode" data-idx="${U}" title="点击切换常驻 / 关键词">
                            <span class="st-pw-dot"></span>${Q?"关键词":"常驻"}
                          </button>
                          <span class="st-pw-row-main-text st-pw-trait-expand" data-idx="${U}">
                            ${P(I.title||`设定 #${U+1}`)}
                            ${Q&&I.keywords?`<small class="st-pw-muted"> (${P(I.keywords)})</small>`:""}
                          </span>
                          <button type="button" class="st-pw-icon-btn st-pw-trait-expand" data-idx="${U}">
                            <i class="fa-solid fa-chevron-${H?"up":"down"}"></i>
                          </button>
                          <button type="button" class="st-pw-icon-btn st-pw-trait-delete" data-idx="${U}" title="删除">
                            <i class="fa-solid fa-xmark"></i>
                          </button>
                        </div>
                        ${H?`
                              <div class="st-pw-trait-editor">
                                <div class="st-pw-form-grid">
                                  <input type="text" class="text_pole st-pw-trait-title" data-idx="${U}" placeholder="标题" value="${y(I.title)}" />
                                  <input type="text" class="text_pole st-pw-trait-keywords" data-idx="${U}" placeholder="触发关键词（逗号分隔，仅关键词模式生效）" value="${y(I.keywords||"")}" />
                                </div>
                                <textarea class="text_pole st-pw-trait-content" data-idx="${U}" rows="4" placeholder="设定内容…">${P(I.content||"")}</textarea>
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
        ${s&&!m&&(!i||!w)?`<button type="button" id="st_pw_bind_current_char_btn" class="menu_button st-pw-mini-btn" data-char="${y(s)}">+ 绑到当前角色「${P(s)}」</button>`:""}
      </div>
      ${w?"":Ya(t,u,s,i)}
    </div>

    <!-- 变体克隆 & 状态快照预设 -->
    ${es(t,b("right:presets"))}

    <!-- 使用足迹统计 -->
    ${ts(t,b("right:stats"),i)}
    ${i?"</section>":""}

    <!-- 独立衣柜保留原版描述编辑器 -->
    ${i?"":`<div class="st-pw-block ${C?"is-block-collapsed":""}">
      <div class="st-pw-block-header">
        ${Mt("right:desc","人设描述 & 备注",`描述 ${(t.description||"").length} 字`)}
        ${C?"":`<div class="st-pw-inline-header-btns"><button type="button" class="menu_button st-pw-mini-btn st-pw-open-weaver-btn" data-avatar-id="${y(t.avatarId)}" title="使用 AI 生成或润色此人设描述">AI 编织</button><button type="button" id="st_pw_save_base_desc_btn" class="menu_button st-pw-mini-btn">保存描述</button></div>`}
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
  `}function er(t){if(o.editorResizeObserver?.disconnect(),o.editorResizeObserver=null,!t.closest(".stn-wardrobe-resizable")||!window.matchMedia("(min-width: 1001px) and (pointer: fine)").matches)return;const e=t.querySelector("#st_pw_base_description"),a=t.querySelector(".st-pw-detail-pane");if(!e||!a)return;let s=e.style.height;o.editorResizeObserver=new MutationObserver(()=>{const n=e.style.height;if(n===s)return;const r=parseFloat(s)||0;if(s=n,!(parseFloat(n)>r)||!e.isConnected)return;const i=Math.ceil(e.getBoundingClientRect().bottom-a.getBoundingClientRect().bottom+12);i>0&&e.dispatchEvent(new CustomEvent("stm:wardrobe-editor-grow",{bubbles:!0,detail:i}))}),o.editorResizeObserver.observe(e,{attributes:!0,attributeFilter:["style"]})}function ye(t){return Array.from(t||[],e=>({value:e.value,label:e.textContent.trim()}))}function re(t,{title:e,search:a,choices:s,selected:n,returnFocus:r,onPick:i}){const l=t.querySelector("dialog.st-pw-character-picker");l?.close(),l?.remove();const c=document.createElement("dialog");c.className="st-pw-character-picker",c.setAttribute("aria-label",e),c.innerHTML=`
    <div class="st-pw-character-picker-header">
      <strong>${P(e)}</strong>
      <button type="button" class="st-pw-quiet-icon" data-close aria-label="关闭" autofocus><i class="fa-solid fa-xmark" aria-hidden="true"></i></button>
    </div>
    <div class="st-pw-character-picker-search"><input class="st-pw-themed-search" type="search" aria-label="${y(a)}" placeholder="${y(a)}…" autocomplete="off"></div>
    <div class="st-pw-character-picker-list">
      ${s.map((v,S)=>`<button type="button" data-pw-choice-index="${S}" ${v.value===n?'aria-current="true"':""}>${P(v.label)}</button>`).join("")}
      <div class="st-pw-character-picker-empty" role="status" ${s.length?"hidden":""}>没有找到匹配项</div>
    </div>`,t.append(c);const m=c.querySelector(".st-pw-character-picker-list"),u=[...m.querySelectorAll("[data-pw-choice-index]")],b=s.map(v=>v.label.toLowerCase()),w=window.visualViewport;let _=!1;function h(){c.open&&(c.style.setProperty("--pw-picker-height",(w?.height||window.innerHeight)+"px"),c.style.setProperty("--pw-picker-top",(w?.offsetTop||0)+"px"))}const C=()=>{w?.removeEventListener("resize",h),w?.removeEventListener("scroll",h),t.wardrobeCharacterPickerCleanup===C&&(t.wardrobeCharacterPickerCleanup=null)};c.addEventListener("close",()=>{C(),c.remove(),_||r?.focus({preventScroll:!0})},{once:!0}),c.querySelector("[data-close]").addEventListener("click",()=>c.close()),c.addEventListener("click",v=>{v.target===c&&c.close()}),Jt(c.querySelector("input"),v=>{const S=v.trim().toLowerCase();let E=!1;u.forEach((g,k)=>{g.hidden=!b[k].includes(S),g.hidden||(E=!0)}),m.querySelector('[role="status"]').hidden=E,m.scrollTop=0}),m.addEventListener("click",v=>{const S=v.target.closest("[data-pw-choice-index]");S&&(_=!0,c.close(),i(s[Number(S.dataset.pwChoiceIndex)].value))}),c.showModal(),h(),w?.addEventListener("resize",h),w?.addEventListener("scroll",h),t.wardrobeCharacterPickerCleanup=C}function Me(t){const e=document.querySelector("#stm_pw_wardrobe_modal.stm-embedded-wardrobe");t.classList.toggle("st-pw-themed-aux",!!e);const a=e&&getComputedStyle(e);for(const s of["text","em","accent","dialog-bg","input-bg","border","border-subtle","border-strong","hover-bg","selected-bg"]){const n="--st-pw-"+s,r=a?.getPropertyValue(n).trim();r?t.style.setProperty(n,r):t.style.removeProperty(n)}}function ss(t){t.querySelectorAll(".st-pw-persona-item").forEach(e=>{e.addEventListener("click",async a=>{if(o.multiSelectMode||a.target.closest(".st-pw-fav-btn")||a.target.closest(".st-pw-use-persona-btn"))return;const s=e.getAttribute("data-avatar-id");s&&(o.selectedAvatarId=s,o.expandedTraitIdx=null,await fe(s))})})}function rs(t,e,a){const s=t.querySelector(".st-pw-persona-list");if(!s)return;const n=s.classList.contains("st-pw-inline-persona-list"),{characterGroups:r,customGroups:i,ungroupedMembers:l}=zt(a);s.innerHTML=da(a,e?.avatarId,r,i,l,o.searchQuery.trim().toLowerCase(),t.classList.contains("stm-embedded-wardrobe")),s.scrollTop=0,n?o.lastLeftRenderedHtml="":o.lastModalRenderedHtml="",Ne(t,e,a,s),n&&ss(s)}function Ne(t,e,a,s=t){const n=X(),r=()=>{Wt({forceRight:!0}),qt({force:!0})},i=d=>{if(!d)return;if(t.classList.contains("stm-embedded-wardrobe")){o.wardrobeDetailPage=!0,o.wardrobeListRow=d,o.wardrobeListScrollers=[];for(let f=t.parentElement;f&&f!==document.body;f=f.parentElement)/(auto|scroll)/.test(getComputedStyle(f).overflowY)&&o.wardrobeListScrollers.push([f,f.scrollTop])}o.selectedAvatarId=d,o.expandedTraitIdx=null,o.savedModalDetailScrollTop=0,t.querySelector(".st-pw-detail-pane")&&(t.querySelector(".st-pw-detail-pane").scrollTop=0),qt({force:!0});const p=t.querySelector(".st-pw-detail-back");p?.getClientRects().length&&(o.wardrobeListScrollers.forEach(([f])=>{f.scrollTop=0}),p.focus({preventScroll:!0}))};s.querySelector(".st-pw-active-persona-link")?.addEventListener("click",d=>i(d.currentTarget.dataset.avatarId)),s.querySelector(".st-pw-detail-back")?.addEventListener("click",()=>{o.wardrobeDetailPage=!1,o.wardrobeDraft&&o.wardrobeDraft.desc===e?.description&&o.wardrobeDraft.note===(e?.meta.note||"")&&(o.wardrobeDraft=null),qt({force:!0}),o.wardrobeListScrollers?.forEach(([d,p])=>{d.isConnected&&(d.scrollTop=p)}),t.querySelector(".st-pw-sidebar")?.focus({preventScroll:!0})}),s.querySelectorAll(".st-pw-open-reorder").forEach(d=>{d.addEventListener("click",()=>{o.wardrobeReorderParent=d.dataset.orderParent||"",qt({force:!0}),t.querySelector(".st-pw-finish-reorder")?.focus({preventScroll:!0})})}),s.querySelector(".st-pw-finish-reorder")?.addEventListener("click",()=>{o.wardrobeReorderParent=null,qt({force:!0})});const l=s.querySelector(".st-pw-column-resize");if(l){const d=l.parentElement,p=d.querySelector(".st-pw-sidebar"),f=A=>{o.desktopSidebarWidth=Math.round(Math.max(260,Math.min(d.clientWidth-410,A))),d.style.setProperty("--st-pw-sidebar-w",`${o.desktopSidebarWidth}px`)};l.addEventListener("pointerdown",A=>{A.button===0&&(A.preventDefault(),l.setPointerCapture(A.pointerId))}),l.addEventListener("pointermove",A=>{l.hasPointerCapture(A.pointerId)&&f(A.clientX-d.getBoundingClientRect().left)}),l.addEventListener("keydown",A=>{["ArrowLeft","ArrowRight"].includes(A.key)&&(A.preventDefault(),f(p.clientWidth+(A.key==="ArrowRight"?24:-24)))})}s.querySelector(".st-pw-close-wardrobe-btn")?.addEventListener("click",()=>{t.classList.add("st-pw-hidden")}),s.querySelectorAll(".st-pw-do-self-update-btn").forEach(d=>{d.addEventListener("click",async p=>{p.stopPropagation(),await ur()})}),s.querySelectorAll(".st-pw-dismiss-update-btn").forEach(d=>{d.addEventListener("click",p=>{p.stopPropagation(),o.updateDismissedThisSession=!0,D(),r()})}),s.querySelectorAll(".st-pw-manual-check-update-btn").forEach(d=>{d.addEventListener("click",async p=>{p.stopPropagation(),await pr({manual:!0})})}),s.querySelector(".st-pw-refresh-host-btn")?.addEventListener("click",async()=>{await ft(),await aa({manual:!0})}),s.querySelector(".st-pw-modal-create-btn")?.addEventListener("click",()=>{document.querySelector("#create_dummy_persona")?.click()}),s.querySelector(".st-pw-modal-upload-btn")?.addEventListener("click",async()=>{await ra({targetAvatarId:""})}),s.querySelectorAll(".st-pw-sort-select").forEach(d=>{d.addEventListener("change",p=>{n.sortBy=p.target.value||"default",p.target.blur?.(),R(),D(),r()})}),s.querySelectorAll(".st-pw-view-seg-btn[data-view-mode]").forEach(d=>{d.addEventListener("click",p=>{p.stopPropagation();const f=d.getAttribute("data-view-mode")||"standard";n.viewMode!==f&&(n.viewMode=f,R(),D(),r())})});const c=()=>{const{characterGroups:d,customGroups:p}=zt(a||at()),f=Xt(p),A=[];for(const T of d)A.push(T.id);for(const T of p)A.push(T.id);for(const T of f)T.kind==="parent"&&A.push(T.sectionId);return A.push("other_chars_archive","multi_char_general","ungrouped"),A};s.querySelectorAll(".st-pw-toggle-samename-btn").forEach(d=>{d.addEventListener("click",p=>{p.stopPropagation(),n.autoGroupSameName=!n.autoGroupSameName,n.autoGroupSameName&&(n.excludedAutoSameNames=[]);const f=document.querySelector("#st_pw_auto_group_samename");f&&(f.checked=!!n.autoGroupSameName),R(),D(),r();const A=Le(a||at());n.autoGroupSameName?globalThis.toastr?.success?.(A.length>0?`已开启「同名自动成组」：已自动将 ${A.length} 组同名 User 归入对应分组`:"已开启「同名自动成组」（当存在 ≥2 个同名 User 时将自动归为一组）"):globalThis.toastr?.info?.("已关闭「同名自动成组」（已手动保存的自定义分组仍保留）")})});const m=t.querySelector(".st-pw-fold-all-btn");if(m){const d=t.classList.contains("stm-embedded-wardrobe"),p=[...t.querySelectorAll(".st-pw-persona-list .st-pw-folder-toggle")],f=c(),A=p.length?p.some(q=>!!q.querySelector(":scope > .fa-chevron-down")):d&&f.some(q=>!["other_chars_archive","multi_char_general","ungrouped"].includes(q)&&!o.collapsedSections.has(q)),T=m.querySelector("span")||m;T.textContent=A?"全部收起":"全部展开",m.disabled=!p.length&&(!d||f.length<=3),!d&&o.searchQuery.trim()&&(m.disabled=!0),m.onclick=q=>{q.stopPropagation(),d&&o.searchQuery.trim()&&(o.wardrobeSearchFolding=!0);for(const O of f)A?o.collapsedSections.add(O):o.collapsedSections.delete(O);vt(),D();const j=m.closest("details");j&&(j.open=!1),r()}}s.querySelectorAll(".st-pw-sync-cloud-avatars-btn").forEach(d=>{d.addEventListener("click",async p=>{p.stopPropagation();const f=d.closest("details");f&&(f.open=!1),await ft(),await aa({manual:!0})})}),s.querySelectorAll(".st-pw-open-native-persona-btn").forEach(d=>{d.addEventListener("click",p=>{p.stopPropagation();const f=d.closest("details");if(f&&(f.open=!1),typeof window.__starportOpenNativeDrawer=="function"){window.__starportOpenNativeDrawer("persona");return}const A=document.querySelector("#persona-management-button > .drawer-toggle");A&&(window.jQuery?window.jQuery(A).trigger("click"):A.click())})}),s.querySelectorAll(".st-pw-action-menu").forEach(d=>{if(d.classList.contains("st-pw-quiet-menu")){const p=d.querySelector("summary"),f=d.querySelector(".st-pw-action-menu-items");if(f&&typeof f.showPopover=="function"){f.popover="auto",f.addEventListener("toggle",O=>{O.newState==="closed"&&d.open&&(d.open=!1)});const A=window.visualViewport,T=f.classList.contains("st-pw-filter-card"),q=()=>{if(!d.isConnected||!d.open||!f.matches(":popover-open"))return;const O=p.getBoundingClientRect(),F=t.querySelector(".st-pw-wardrobe-dialog").getBoundingClientRect(),G=A?.offsetTop||0,Z=G+(A?.height||window.innerHeight),B=Math.max(8,F.left+6),I=Math.min(window.innerWidth-8,F.right-6);f.style.maxWidth=Math.max(100,I-B)+"px";const U=T?G+8:Math.max(G+6,F.top+2),H=Z-8,Q=Math.max(0,H-O.bottom-4),yt=Math.max(0,O.top-U-4),rt=Q<f.scrollHeight&&yt>Q;f.style.maxHeight=Math.max(0,rt?yt:Q)+"px";const ct=f.getBoundingClientRect();f.style.left=Math.max(B,Math.min(I-ct.width,O.right-ct.width))+"px",f.style.top=(rt?Math.max(U,O.top-ct.height-4):Math.max(U,O.bottom+4))+"px"},j=()=>{A?.removeEventListener("resize",q),A?.removeEventListener("scroll",q),window.removeEventListener("resize",q),t.wardrobePopoverCleanup===j&&(t.wardrobePopoverCleanup=null)};d.addEventListener("toggle",()=>{if(!d.isConnected)return j();if(!d.open)return f.matches(":popover-open")&&f.hidePopover(),j();t.wardrobePopoverCleanup?.(),f.showPopover(),q(),A?.addEventListener("resize",q),A?.addEventListener("scroll",q),window.addEventListener("resize",q),t.wardrobePopoverCleanup=j})}}d.addEventListener("focusout",p=>{p.relatedTarget&&!d.contains(p.relatedTarget)&&(d.open=!1)}),d.addEventListener("click",p=>{p.target.closest("button:not(:disabled)")&&(d.open=!1)}),d.addEventListener("keydown",p=>{p.key!=="Escape"||!d.open||(p.preventDefault(),d.open=!1,d.querySelector("summary")?.focus())})}),s.querySelectorAll(".st-pw-scan-history-btn").forEach(d=>{d.addEventListener("click",async p=>{p.stopPropagation();const f=d.closest("details");f&&(f.open=!1),await qa()})});const u=s.querySelector(".st-pw-rename-persona-btn");e&&u&&u.addEventListener("click",async()=>{u.disabled=!0;try{const d=(await ce("重命名人设",e.name))?.trim();if(!d||d===e.name)return;await ws(e.avatarId,d),ie("success","已重命名人设")}catch(d){ie("error",d instanceof Error?d.message:"人设改名失败，请重试。")}finally{u.disabled=!1,W()}}),s.querySelectorAll(".st-pw-delete-persona-btn").forEach(d=>{d.addEventListener("click",async()=>{const p=d.getAttribute("data-avatar-id");p&&await Wa(p)})}),s.querySelectorAll(".st-pw-copy-persona-file").forEach(d=>{d.addEventListener("click",async()=>{try{await navigator.clipboard.writeText(d.dataset.avatarId),ie("success","已复制头像文件名")}catch{ie("warning","未能复制头像文件名")}})}),s.querySelectorAll(".st-pw-export-persona-btn").forEach(d=>{d.addEventListener("click",async p=>{p.stopPropagation();const f=d.getAttribute("data-avatar-id")||e?.avatarId||"";f&&await ia([f])})}),s.querySelectorAll(".st-pw-import-share-pack-btn").forEach(d=>{d.addEventListener("click",p=>{p.stopPropagation(),Bs()})}),s.querySelectorAll(".st-pw-right-block-toggle").forEach(d=>{d.addEventListener("click",p=>{p.stopPropagation();const f=d.getAttribute("data-block-id");if(f){if(t.classList.contains("stm-embedded-wardrobe")){const A=o.wardrobeExpandedBlocks??=new Set;A.has(f)?A.delete(f):A.add(f)}else Ls(f);r()}})}),s.querySelectorAll(".st-pw-toggle-all-bound-chars").forEach(d=>{d.addEventListener("click",p=>{p.stopPropagation();const f=d.getAttribute("data-avatar-id")||e?.avatarId||"";f&&(o.expandedBoundCharsForAvatar.has(f)?o.expandedBoundCharsForAvatar.delete(f):o.expandedBoundCharsForAvatar.add(f),D(),r())})}),s.querySelectorAll(".st-pw-clear-persona-chars-btn").forEach(d=>{d.addEventListener("click",async p=>{p.stopPropagation();const f=d.getAttribute("data-avatar-id")||e?.avatarId||"";f&&await Os(f)})}),s.querySelectorAll(".st-pw-change-avatar-btn").forEach(d=>{d.addEventListener("click",async p=>{p.stopPropagation();const f=d.getAttribute("data-avatar-id")||e?.avatarId||"";f&&await ra({targetAvatarId:f})})}),s.querySelectorAll(".st-pw-open-weaver-btn").forEach(d=>{d.addEventListener("click",p=>{p.stopPropagation();const f=d.closest("details");f&&(f.open=!1);const A=d.getAttribute("data-avatar-id")||e?.avatarId||"";if(typeof o.inlineOptions?.openWeaver=="function"){o.inlineOptions.openWeaver(A||void 0);return}const T=document.querySelector("#stm_pw_wardrobe_modal");T&&!T.classList.contains("stm-embedded-wardrobe")&&T.classList.add("st-pw-hidden"),window.dispatchEvent(new CustomEvent("stm:open-persona-weaver",{detail:{avatarId:A||void 0}}))})}),s.querySelector(".st-pw-preview-active-prompt-btn")?.addEventListener("click",d=>{const p=d.currentTarget;ar(p.closest("details")?.querySelector("summary")||p)});const b=s.querySelector("#st_pw_search_input");Jt(b,d=>{o.searchQuery=d,o.wardrobeSearchFolding=!1,rs(t,e,a)});const w=d=>{o.activeFilter=d||"all",r()};s.querySelectorAll(".st-pw-filter-pill[data-filter]").forEach(d=>{d.addEventListener("click",()=>w(d.dataset.filter))}),s.querySelectorAll("[data-pw-filter-picker]").forEach(d=>{d.addEventListener("click",()=>{const p=d.closest("details");p&&(p.open=!1);const f=d.dataset.pwFilterPicker==="character";re(t,{title:f?"按角色筛选":"按分组筛选",search:f?"搜索角色":"搜索分组",choices:ye(d.nextElementSibling?.content.querySelectorAll("option")),selected:d.dataset.pwFilterSelected,returnFocus:p?.querySelector("summary"),onPick:w})})}),s.querySelectorAll(".st-pw-char-filter-select").forEach(d=>{d.addEventListener("change",p=>{o.activeFilter=p.target.value||"all",p.target.blur?.(),r()})}),s.querySelectorAll(".st-pw-folder-toggle").forEach(d=>{d.addEventListener("click",()=>{const p=d.getAttribute("data-section-id");p&&(o.collapsedSections.has(p)?o.collapsedSections.delete(p):o.collapsedSections.add(p),vt(),r())})}),s.querySelector("#st_pw_create_char_group_select, #st_pw_inline_char_group_select")?.addEventListener("change",d=>{const p=d.target.value;d.target.value="",p&&It({mode:"edit_character",targetName:p,preselectedIds:e?[e.avatarId]:[]})}),s.querySelector(".st-pw-open-character-picker")?.addEventListener("click",d=>{const p=d.currentTarget.closest("details");p&&(p.open=!1);const f=At()?.name||"";re(t,{title:"选择要绑定人设的角色",search:"搜索角色",returnFocus:p?.querySelector("summary"),choices:Yt().map(A=>({value:A.name,label:A.name===f?"当前角色："+A.name:A.name})),onPick:A=>It({mode:"edit_character",targetName:A,preselectedIds:e?[e.avatarId]:[]})})}),s.querySelectorAll("[data-pw-sort-choice]").forEach(d=>{d.addEventListener("click",()=>{n.sortBy=d.dataset.pwSortChoice||"default",R(),D(),r()})}),s.querySelectorAll(".st-pw-open-batch-char").forEach(d=>{d.addEventListener("click",p=>{p.stopPropagation();const f=d.getAttribute("data-char-name");f&&It({mode:"edit_character",targetName:f})})}),s.querySelectorAll(".st-pw-open-batch-group").forEach(d=>{d.addEventListener("click",p=>{p.stopPropagation();const f=d.getAttribute("data-group-name");f&&It({mode:"edit_group",targetName:f})})}),s.querySelectorAll(".st-pw-close-batch").forEach(d=>{d.addEventListener("click",()=>{o.batchAssignTarget=null,r()})}),s.querySelectorAll(".st-pw-batch-check").forEach(d=>{d.addEventListener("change",p=>{const f=p.target.getAttribute("data-target-type"),A=p.target.getAttribute("data-target-name"),T=p.target.getAttribute("data-avatar-id");if(!(!A||!T)){if(f==="character")p.target.checked?Tt(T,A):ee(T,A);else if(f==="group"){const q=lt(T);p.target.checked?Zt(q,A):pe(q,A),R(),r()}}})}),s.querySelector(".st-pw-add-group-btn, .st-pw-inline-add-group-btn")?.addEventListener("click",()=>{It({mode:"create_group"})}),s.querySelectorAll(".st-pw-add-subgroup-btn").forEach(d=>{d.addEventListener("click",p=>{p.stopPropagation();const f=d.getAttribute("data-parent-name")||"";It({mode:"create_group",presetParent:f})})}),s.querySelectorAll(".st-pw-move-parent-group-btn").forEach(d=>{d.addEventListener("click",p=>{p.stopPropagation();const f=d.getAttribute("data-parent-name"),A=d.getAttribute("data-move-dir");f&&A&&xa(f,p.shiftKey&&A==="up"?"top":A)})}),s.querySelectorAll(".st-pw-rename-parent-group-btn").forEach(d=>{d.addEventListener("click",p=>{p.stopPropagation();const f=d.getAttribute("data-parent-name");f&&Ys(f)})}),s.querySelectorAll(".st-pw-delete-parent-group-btn").forEach(d=>{d.addEventListener("click",async p=>{p.stopPropagation();const f=d.getAttribute("data-parent-name");if(!f||!await St(`删除大类文件夹「${f}」`,`将移除「${f}」及其下属全部子分组，组内 User 本身不会被删除（所属的其他分组不受影响）。`))return;const A=T=>ot(T).parent===f;n.groups=(n.groups||[]).filter(T=>!A(T));for(const T of Object.values(n.profiles)){if(!T)continue;const q=nt(T);q.some(A)&&Ht(T,q.filter(j=>!A(j)))}(o.activeFilter===`gparent:${f}`||o.activeFilter===`group:${f}`||o.activeFilter.startsWith(`group:${f}/`))&&(o.activeFilter="all"),D(),R(),r()})}),s.querySelectorAll(".st-pw-move-group-btn").forEach(d=>{d.addEventListener("click",p=>{p.stopPropagation();const f=d.getAttribute("data-group-name"),A=d.getAttribute("data-move-dir");f&&A&&xs(f,p.shiftKey&&A==="up"?"top":A)})}),s.querySelectorAll(".st-pw-rename-group-btn").forEach(d=>{d.addEventListener("click",p=>{p.stopPropagation();const f=d.getAttribute("data-group-name");f&&It({mode:"edit_group_meta",targetName:f})})}),s.querySelectorAll(".st-pw-delete-group-btn").forEach(d=>{d.addEventListener("click",async p=>{p.stopPropagation();const f=d.getAttribute("data-group-name");if(f&&await St(`删除自定义分组「${f}」`,"组内 User 本身不会被删除，仅从该分组移出（其他所属分组不受影响）。")){n.groups=n.groups.filter(A=>A!==f);for(const A of Object.values(n.profiles))A&&pe(A,f);if(n.autoGroupSameName){Array.isArray(n.excludedAutoSameNames)||(n.excludedAutoSameNames=[]);const A=ot(f);for(const T of[f.toLowerCase(),(A.child||A.fullName).toLowerCase()])T&&!n.excludedAutoSameNames.includes(T)&&n.excludedAutoSameNames.push(T)}o.activeFilter===`group:${f}`&&(o.activeFilter="all"),D(),R(),r()}})}),s.querySelectorAll(".st-pw-toggle-multi-btn").forEach(d=>{d.addEventListener("click",p=>{p.stopPropagation(),o.multiSelectMode=!o.multiSelectMode,o.multiSelectMode||(o.multiSelectedIds.clear(),o.lastMultiClickedAvatarId=""),D(),r()})}),s.querySelectorAll(".st-pw-multi-exit").forEach(d=>{d.addEventListener("click",p=>{p.stopPropagation(),o.multiSelectMode=!1,o.multiSelectedIds.clear(),o.lastMultiClickedAvatarId="",D(),r()})}),s.querySelectorAll(".st-pw-multi-select-visible").forEach(d=>{d.addEventListener("click",p=>{p.stopPropagation(),t.querySelectorAll(".st-pw-persona-list .st-pw-persona-item[data-avatar-id]").forEach(f=>{const A=f.getAttribute("data-avatar-id");A&&o.multiSelectedIds.add(A)}),he()})}),s.querySelectorAll(".st-pw-multi-invert-visible").forEach(d=>{d.addEventListener("click",p=>{p.stopPropagation();const f=new Set;t.querySelectorAll(".st-pw-persona-list .st-pw-persona-item[data-avatar-id]").forEach(A=>{const T=A.getAttribute("data-avatar-id");!T||f.has(T)||(f.add(T),o.multiSelectedIds.has(T)?o.multiSelectedIds.delete(T):o.multiSelectedIds.add(T))}),he()})}),s.querySelectorAll(".st-pw-multi-clear").forEach(d=>{d.addEventListener("click",p=>{p.stopPropagation(),o.multiSelectedIds.clear(),o.lastMultiClickedAvatarId="",he()})}),s.querySelectorAll(".st-pw-multi-select-section").forEach(d=>{d.addEventListener("click",p=>{p.stopPropagation();const f=d.closest(".st-pw-folder-section");if(!f)return;const A=Array.from(f.querySelectorAll(".st-pw-persona-item[data-avatar-id]")).map(q=>q.getAttribute("data-avatar-id")).filter(Boolean);if(A.length===0)return;const T=A.every(q=>o.multiSelectedIds.has(q));for(const q of A)T?o.multiSelectedIds.delete(q):o.multiSelectedIds.add(q);he()})});const _={group:["批量分组","搜索分组",ja],character:["批量绑定角色","搜索角色卡",Oa],book:["批量设世界书","搜索世界书",Ra]};if(s.querySelectorAll("[data-pw-bulk-choice]").forEach(d=>{d.addEventListener("click",()=>{if(!Dt().length)return;const p=d.dataset.pwBulkChoice,[f,A,T]=_[p],q=d.closest("details");q&&(q.open=!1),re(t,{title:f,search:A,returnFocus:q?.querySelector("summary")||d,choices:ye(t.querySelector(`[data-pw-bulk-options="${p}"]`)?.content.querySelectorAll("option")),onPick:j=>{Dt().length&&T(j)}})})}),s.querySelectorAll(".st-pw-multi-group-select").forEach(d=>{d.addEventListener("change",async p=>{const f=p.target.value;p.target.value="",p.target.blur?.(),f&&await ja(f)})}),s.querySelectorAll(".st-pw-multi-char-select").forEach(d=>{d.addEventListener("change",async p=>{const f=p.target.value;p.target.value="",p.target.blur?.(),f&&await Oa(f)})}),s.querySelectorAll(".st-pw-multi-book-select").forEach(d=>{d.addEventListener("change",async p=>{const f=p.target.value;p.target.value="",p.target.blur?.(),f&&await Ra(f)})}),s.querySelectorAll(".st-pw-multi-fav-on").forEach(d=>{d.addEventListener("click",p=>{p.stopPropagation(),Da(!0)})}),s.querySelectorAll(".st-pw-multi-fav-off").forEach(d=>{d.addEventListener("click",p=>{p.stopPropagation(),Da(!1)})}),s.querySelectorAll(".st-pw-multi-export").forEach(d=>{d.addEventListener("click",async p=>{p.stopPropagation();const f=Dt();f.length>0&&await ia(f)})}),s.querySelectorAll(".st-pw-multi-delete").forEach(d=>{d.addEventListener("click",async p=>{p.stopPropagation(),await Wa()})}),s.querySelectorAll(".st-pw-persona-item").forEach(d=>{d.addEventListener("click",p=>{if(p.target.closest(".st-pw-fav-btn")||p.target.closest(".st-pw-use-persona-btn"))return;const f=d.getAttribute("data-avatar-id");if(f){if(o.multiSelectMode){const A=!o.multiSelectedIds.has(f);if(p.shiftKey&&o.lastMultiClickedAvatarId&&o.lastMultiClickedAvatarId!==f){const T=Array.from(t.querySelectorAll(".st-pw-persona-list .st-pw-persona-item[data-avatar-id]")),q=T.findIndex(O=>O.getAttribute("data-avatar-id")===o.lastMultiClickedAvatarId),j=T.findIndex(O=>O.getAttribute("data-avatar-id")===f);if(q!==-1&&j!==-1){const[O,F]=q<j?[q,j]:[j,q];for(let G=O;G<=F;G++){const Z=T[G].getAttribute("data-avatar-id");Z&&(A?o.multiSelectedIds.add(Z):o.multiSelectedIds.delete(Z))}}}A?o.multiSelectedIds.add(f):o.multiSelectedIds.delete(f),o.lastMultiClickedAvatarId=f,he();return}t.id==="stm_pw_wardrobe_modal"&&i(f)}})}),s.querySelectorAll(".st-pw-fav-btn").forEach(d=>{d.addEventListener("click",p=>{p.stopPropagation();const f=d.getAttribute("data-avatar-id");if(!f)return;const A=lt(f);A.favorite=!A.favorite,R(),r()})}),s.querySelectorAll(".st-pw-use-persona-btn, .st-pw-detail-switch-btn").forEach(d=>{d.addEventListener("click",async p=>{p.stopPropagation();const f=d.getAttribute("data-avatar-id");f&&(o.selectedAvatarId=f,await fe(f))})}),s.querySelectorAll(".st-pw-act-jump-book").forEach(d=>{d.addEventListener("click",()=>{const p=d.getAttribute("data-book");if(p&&t.classList.contains("stm-embedded-wardrobe")&&o.inlineOptions?.openWorldbook){o.inlineOptions.openWorldbook(p);return}Pe(p,{fromWardrobeModal:!0})})}),s.querySelectorAll(".st-pw-act-popup-book").forEach(d=>{d.addEventListener("click",()=>{const p=d.getAttribute("data-book");zs(p)})}),s!==t||!e)return;const h=e.meta,C=d=>{if(d){if(d==="__new__"){It({mode:"create_group",preselectedIds:[e.avatarId]});return}else if(d==="__clear_all__")Ht(h,[]);else{const p=d.replace(/^add:/,"").trim();if(!p)return;n.groups.includes(p)||n.groups.push(p),Zt(h,p)}D(),R(),r()}};t.querySelector("#st_pw_detail_group")?.addEventListener("change",d=>{const p=d.target.value;d.target.value="",C(p)}),t.querySelector(".st-pw-pick-detail-group")?.addEventListener("click",d=>{re(t,{title:"添加人设分组",search:"搜索分组",returnFocus:d.currentTarget,choices:ye(t.querySelector(".st-pw-detail-group-options")?.content.querySelectorAll("option")),onPick:C})}),t.querySelectorAll(".st-pw-group-chip-remove").forEach(d=>{d.addEventListener("click",p=>{p.stopPropagation();const f=d.getAttribute("data-group");f&&(pe(h,f),D(),R(),r())})}),t.querySelectorAll(".st-pw-group-chip-jump").forEach(d=>{d.addEventListener("click",()=>{const p=d.getAttribute("data-group");p&&(o.activeFilter=`group:${p}`,o.collapsedSections.delete(`group:${p}`),vt(),r())})});const v=t.querySelector(".st-pw-persona-tag-input"),S=t.querySelector(".st-pw-persona-add-tag"),E=t.querySelector(".st-pw-persona-tag-list");if(v&&S&&E){let d;const p=()=>{E.innerHTML=as(h.tags)},f=(A,T=!1)=>{if(v.hidden)return;clearTimeout(d);const q=v.value;v.value="",q.trim()&&(h.tags=[...new Set([...h.tags,...q.split(/[,，]/).map(O=>O.trim()).filter(Boolean)])],R(),D());const j=()=>{!v.isConnected||document.activeElement===v||(v.hidden=!0,S.setAttribute("aria-expanded","false"),p())};T?d=setTimeout(j,240):j()};S.addEventListener("click",()=>{clearTimeout(d),v.hidden=!1,S.setAttribute("aria-expanded","true"),v.focus()}),v.addEventListener("blur",()=>f(!0,!0)),v.addEventListener("keydown",A=>{A.isComposing||!["Enter","Escape"].includes(A.key)||(A.preventDefault(),A.stopPropagation(),A.key==="Escape"&&(v.value=""),v.blur())}),E.addEventListener("click",A=>{const T=A.target.closest(".st-pw-remove-persona-tag");T&&(h.tags=h.tags.filter(q=>q!==T.dataset.tag),R(),D(),p())})}t.querySelector("#st_pw_detail_tags")?.addEventListener("change",d=>{h.tags=d.target.value.split(/[,，]/).map(p=>p.trim()).filter(Boolean),R(),r()}),t.querySelector("#st_pw_bind_current_char_btn")?.addEventListener("click",async d=>{const p=d.currentTarget.getAttribute("data-char");p&&await Tt(e.avatarId,p)});const g=async d=>{if(!d)return;const p=d==="__custom__"?await ce("手动输入角色卡名称","",{placeholder:"输入要绑定的角色卡名称…"})||"":d;p.trim()&&await Tt(e.avatarId,p.trim())};t.querySelector("#st_pw_bind_char_select")?.addEventListener("change",d=>{const p=d.target.value;d.target.value="",g(p)}),t.querySelector(".st-pw-pick-detail-character")?.addEventListener("click",d=>{re(t,{title:"选择角色卡加入该角色组",search:"搜索角色卡",returnFocus:d.currentTarget,choices:ye(t.querySelector(".st-pw-detail-character-options")?.content.querySelectorAll("option")),onPick:p=>void g(p)})}),t.querySelectorAll(".st-pw-chip-remove").forEach(d=>{d.addEventListener("click",()=>{const p=d.getAttribute("data-char");p&&ee(e.avatarId,p)})}),t.querySelectorAll(".st-pw-char-chip-jump").forEach(d=>{d.addEventListener("click",()=>{const p=d.getAttribute("data-char");p&&(o.activeFilter=`char:${p}`,r())})}),t.querySelectorAll(".st-pw-open-book-choice").forEach(d=>{d.addEventListener("click",()=>{const p=t.querySelector("#"+d.dataset.bookSelect);if(!p)return;const f=p.id==="st_pw_primary_book_select",A=ye(p.options).filter(T=>f||T.value);re(t,{title:f?"选择主世界书":"选择附加世界书",search:"搜索世界书",choices:A,selected:p.value,returnFocus:d,onPick:T=>{p.value=T,d.querySelector("span").textContent=p.selectedOptions[0]?.textContent||"",p.dispatchEvent(new Event("change",{bubbles:!0}))}})})}),t.querySelector("#st_pw_primary_book_select")?.addEventListener("change",d=>{const p=d.target.value;xe(e.avatarId,{lorebook:p})}),t.querySelector("#st_pw_add_extra_book_btn")?.addEventListener("click",()=>{const d=t.querySelector("#st_pw_add_extra_book_select")?.value?.trim();d&&(h.extraWorldbooks.some(p=>p.name===d)||(h.extraWorldbooks.push({name:d,enabled:!0}),R(),r()))}),t.querySelectorAll(".st-pw-toggle-extra-book").forEach(d=>{d.addEventListener("change",p=>{const f=Number(p.target.getAttribute("data-idx"));h.extraWorldbooks[f]&&(h.extraWorldbooks[f].enabled=p.target.checked,R(),r())})}),t.querySelectorAll(".st-pw-remove-extra-book").forEach(d=>{d.addEventListener("click",()=>{const p=Number(d.getAttribute("data-idx"));h.extraWorldbooks.splice(p,1),R(),r()})}),t.querySelector("#st_pw_add_trait_btn")?.addEventListener("click",()=>{h.traits.push({id:`trait_${Date.now()}`,title:`设定 #${h.traits.length+1}`,content:"",enabled:!0,triggerMode:"always",keywords:""}),o.expandedTraitIdx=h.traits.length-1,R(),r()}),t.querySelectorAll(".st-pw-trait-enable").forEach(d=>{d.addEventListener("change",p=>{const f=Number(p.target.getAttribute("data-idx"));h.traits[f]&&(h.traits[f].enabled=p.target.checked,R(),r())})}),t.querySelectorAll(".st-pw-trait-toggle-mode").forEach(d=>{d.addEventListener("click",()=>{const p=Number(d.getAttribute("data-idx"));h.traits[p]&&(h.traits[p].triggerMode=h.traits[p].triggerMode==="keyword"?"always":"keyword",o.expandedTraitIdx=p,R(),r())})}),t.querySelectorAll(".st-pw-trait-expand").forEach(d=>{d.addEventListener("click",()=>{const p=Number(d.getAttribute("data-idx"));o.expandedTraitIdx=o.expandedTraitIdx===p?null:p,r()})}),t.querySelectorAll(".st-pw-trait-title").forEach(d=>{d.addEventListener("change",p=>{const f=Number(p.target.getAttribute("data-idx"));h.traits[f]&&(h.traits[f].title=p.target.value.trim(),R(),r())})}),t.querySelectorAll(".st-pw-trait-keywords").forEach(d=>{d.addEventListener("change",p=>{const f=Number(p.target.getAttribute("data-idx"));h.traits[f]&&(h.traits[f].keywords=p.target.value,R())})}),t.querySelectorAll(".st-pw-trait-content").forEach(d=>{d.addEventListener("change",p=>{const f=Number(p.target.getAttribute("data-idx"));h.traits[f]&&(h.traits[f].content=p.target.value,R())})}),t.querySelectorAll(".st-pw-trait-delete").forEach(d=>{d.addEventListener("click",()=>{const p=Number(d.getAttribute("data-idx"));h.traits.splice(p,1),o.expandedTraitIdx===p&&(o.expandedTraitIdx=null),R(),r()})});const k=t.querySelector(".st-pw-profile-editor"),$=t.querySelector("#st_pw_base_description"),x=t.querySelector("#st_pw_private_note");if(k&&$&&x){const d=o.wardrobeDraft?.id===e.avatarId?o.wardrobeDraft.saved:{desc:$.value,note:x.value},p=()=>{o.wardrobeDraft={id:e.avatarId,saved:d,noteTab:$.hidden,desc:$.value,note:x.value}};k.querySelectorAll("[data-st-pw-editor-tab]").forEach(f=>{f.addEventListener("click",()=>{const A=f.dataset.stPwEditorTab==="note";$.hidden=A,x.hidden=!A,k.querySelectorAll("[data-st-pw-editor-tab]").forEach(T=>{T.setAttribute("aria-pressed",String(T===f))}),p()})}),$.addEventListener("input",p),x.addEventListener("input",p)}t.querySelector("#st_pw_save_base_desc_btn")?.addEventListener("click",async d=>{const p=t.querySelector("#st_pw_base_description")?.value??"",f=t.querySelector("#st_pw_private_note")?.value??"",A=d.currentTarget;A.disabled=!0;try{if(!await xe(e.avatarId,{description:p})){globalThis.toastr?.error?.("人设描述未保存，请重试");return}h.note=f,R(),o.wardrobeDraft?.id===e.avatarId&&Object.assign(o.wardrobeDraft.saved,{desc:p,note:f}),globalThis.toastr?.success?.("已保存")}finally{A.disabled=!1}}),k||t.querySelector("#st_pw_private_note")?.addEventListener("change",d=>{h.note=d.target.value,R()}),t.querySelector(".st-pw-save-preset-btn")?.addEventListener("click",async()=>{const d=`状态 #${(h.presets?.length||0)+1}`,p=await ce("保存状态快照预设",d,{subtitle:"例如：日常态 / 战斗态 / IF线"});if(!p||!p.trim())return;const f=await Fa(e,p.trim());f&&(h.presets.push(f),h.activePresetId=f.id,R(),r(),globalThis.toastr?.success?.(`已保存状态快照「${f.name}」`))}),t.querySelector(".st-pw-clone-variant-btn")?.addEventListener("click",async()=>{await na(e)}),t.querySelectorAll(".st-pw-apply-preset-btn").forEach(d=>{d.addEventListener("click",async p=>{p.stopPropagation();const f=d.getAttribute("data-preset-id");f&&await Te(e,f)})}),t.querySelectorAll(".st-pw-overwrite-preset-btn").forEach(d=>{d.addEventListener("click",async p=>{p.stopPropagation();const f=d.getAttribute("data-preset-id"),A=h.presets.findIndex(j=>j.id===f);if(A===-1)return;const T=h.presets[A],q=await Fa(e,T.name,T.id);q&&(h.presets[A]=q,h.activePresetId=q.id,R(),r(),globalThis.toastr?.success?.(`已用当前状态更新快照「${q.name}」`))})}),t.querySelectorAll(".st-pw-preset-to-variant-btn").forEach(d=>{d.addEventListener("click",async p=>{p.stopPropagation();const f=d.getAttribute("data-preset-id"),A=h.presets.find(T=>T.id===f);A&&await na(e,{fromPreset:A})})}),t.querySelectorAll(".st-pw-delete-preset-btn").forEach(d=>{d.addEventListener("click",async p=>{p.stopPropagation();const f=d.getAttribute("data-preset-id"),A=h.presets.find(T=>T.id===f);A&&await St("删除状态快照",`确定删除状态快照「${A.name}」吗？`)&&(h.presets=h.presets.filter(T=>T.id!==f),h.activePresetId===f&&(h.activePresetId=""),R(),r())})}),t.querySelectorAll(".st-pw-toggle-stats-detail-btn").forEach(d=>{d.addEventListener("click",p=>{p.stopPropagation(),o.showStatsDetail=!o.showStatsDetail,r()})}),t.querySelectorAll(".st-pw-reset-user-stats-btn").forEach(d=>{d.addEventListener("click",async p=>{p.stopPropagation(),await St("清空使用统计记录",`确定清空「${e.name}」的使用统计记录吗？`)&&(h.usageStats={chats:{},extraLiveMs:0},R(),r())})})}async function ar(t){const e=at().find(_=>_.isActive);let a=[];try{a=K().chat||[]}catch{}const{blocks:s,summary:n}=await Ga(a);let r=document.querySelector("#st_pw_preview_modal");r||(r=document.createElement("div"),r.id="st_pw_preview_modal",r.className="st-pw-modal-backdrop",document.body.appendChild(r)),Me(r),Gt(r),xt(r);const i=e&&(ha({kind:"persona",id:e.avatarId})||e.avatarUrl),l=n.map((_,h)=>{const C=_.book?`${_.book} · ${_.title}`:"随身设定";return`<div class="st-pw-preview-hit">
      <div class="st-pw-preview-meta">
        <i aria-hidden="true" class="fa-solid fa-${_.book?"book":"bookmark"}"></i>
        <strong>${y(C)}</strong>
        <span>${y(_.reason)}</span>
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
  `;const c=r.querySelector(".st-pw-preview-sheet"),m=c.querySelector(".st-pw-close-preview-btn"),u=Array.from(c.querySelectorAll('[role="tab"]')),b=Array.from(c.querySelectorAll('[role="tabpanel"]')),w=_=>{u.forEach((h,C)=>{h.setAttribute("aria-selected",String(C===_)),h.tabIndex=C===_?0:-1,b[C].hidden=C!==_}),u[_].focus({preventScroll:!0})};u.forEach((_,h)=>_.addEventListener("click",()=>w(h))),m.addEventListener("click",()=>{r.classList.add("st-pw-hidden"),t?.focus({preventScroll:!0})}),c.addEventListener("keydown",_=>{if(_.key==="Escape")_.preventDefault(),_.stopPropagation(),m.click();else if(_.key==="Tab"){const h=b.find(C=>!C.hidden);_.shiftKey&&_.target===m?(_.preventDefault(),h.focus()):!_.shiftKey&&_.target===h&&(_.preventDefault(),m.focus())}else u.includes(_.target)&&["ArrowLeft","ArrowRight","Home","End"].includes(_.key)&&(_.preventDefault(),w(_.key==="Home"?0:_.key==="End"?1:1-u.indexOf(_.target)))}),r.classList.remove("st-pw-hidden"),u[0].focus({preventScroll:!0})}function da(t,e,a,s,n,r,i=!1){const l=X().sortBy||"default";let c=o.activeFilter;const m=i?{global:g=>!g.isLukerCharacterOnly,dedicated:g=>g.isLukerCharacterOnly,fav:g=>g.meta.favorite,chatted:g=>{const k=kt(g.avatarId);return k.chatCount>0||k.durationMs>0}}[c]:null;if(m){t=t.filter(m);const g=new Set(t.map(x=>x.avatarId)),k=x=>g.has(x.avatarId),$=x=>x.map(d=>({...d,members:d.members.filter(k)})).filter(d=>d.members.length);a=$(a),s=$(s),n=n.filter(k),c="all"}const u=!r||i&&o.wardrobeSearchFolding;if(c==="fav"){const g=dt(t.filter(k=>k.meta.favorite&&ht(k,r)),l);return g.length?`<div class="st-pw-flat-list-body">${g.map(k=>Et(k,e)).join("")}</div>`:'<div class="st-pw-empty-state">暂无收藏的 User</div>'}if(c==="global"){const g=dt(t.filter(k=>!k.isLukerCharacterOnly&&ht(k,r)),l);return g.length?`<div class="st-pw-flat-list-body">${g.map(k=>Et(k,e)).join("")}</div>`:'<div class="st-pw-empty-state">无匹配的全局人设</div>'}if(c==="dedicated"){const g=dt(t.filter(k=>k.isLukerCharacterOnly&&ht(k,r)),l);return g.length?`<div class="st-pw-flat-list-body">${g.map(k=>Et(k,e)).join("")}</div>`:'<div class="st-pw-empty-state">无匹配的卡内专属人设</div>'}if(c==="chatted"){const g=dt(t.filter(k=>{const $=kt(k.avatarId);return($.chatCount>0||$.durationMs>0)&&ht(k,r)}),l);return g.length?`<div class="st-pw-flat-list-body">${g.map(k=>Et(k,e)).join("")}</div>`:'<div class="st-pw-empty-state">暂无有聊天记录的 User，可在左侧列表工具点「扫描统计」回溯</div>'}const b=[],w=new Map;for(const g of a)if(!g.isCurrentChar&&g.members.length===1){const k=g.members[0].avatarId;w.set(k,(w.get(k)||0)+1)}const _=new Map,h=(g,{isNested:k=!1}={})=>{const $=o.batchAssignTarget?.type==="character"&&o.batchAssignTarget?.name.toLowerCase()===g.name.toLowerCase(),x=dt(g.members.filter(p=>ht(p,r)),l);if(r&&x.length===0)return"";const d=u&&o.collapsedSections.has(g.id);return`
      <div class="st-pw-folder-section ${k?"st-pw-subfolder-section":""}" data-section-id="${y(g.id)}">
        <div class="st-pw-folder-header">
          <div class="st-pw-folder-title-wrap st-pw-folder-toggle" data-section-id="${y(g.id)}">
            <i class="fa-solid fa-chevron-${d?"right":"down"} st-pw-folder-arrow"></i>
            ${g.avatarUrl?`<img class="st-pw-folder-char-avatar" src="${y(g.avatarUrl)}" loading="lazy" decoding="async" alt="" onerror="this.style.display='none'" />`:'<i class="fa-solid fa-user-tag st-pw-folder-icon"></i>'}
            <span class="st-pw-folder-name" title="${y(g.name)}">${P(g.name)}</span>
            <span class="st-pw-folder-count">${g.members.length}</span>
            ${g.isCurrentChar?'<span class="st-pw-tiny-tag">当前角色</span>':""}
          </div>
          <div class="st-pw-folder-actions">
            ${o.multiSelectMode&&!d&&x.length>0?'<button type="button" class="st-pw-link-btn st-pw-multi-select-section" title="全选或取消本组所有可见人设">全选本组</button>':""}
            <button type="button" class="st-pw-icon-btn st-pw-open-batch-char" data-char-name="${y(g.name)}" title="勾选/管理绑定到此角色下的多个 User">
              <i class="fa-solid fa-user-plus"></i>
            </button>
          </div>
        </div>
        ${$?Za("character",g.name,t):""}
        ${d?"":`<div class="st-pw-folder-body">${x.length?x.map(p=>Et(p,e)).join(""):'<div class="st-pw-muted-hint">无匹配项</div>'}</div>`}
      </div>
    `},C=[],v=new Set;let S=0;for(const g of a){if(c!=="all"&&c!==g.id)continue;if(c===g.id||g.isCurrentChar){const $=h(g,{isNested:!1});$&&b.push($);continue}if(!(o.batchAssignTarget?.type==="character"&&o.batchAssignTarget?.name.toLowerCase()===g.name.toLowerCase())&&g.members.length===1&&(w.get(g.members[0].avatarId)||0)>=3){const $=g.members[0];_.set($.avatarId,$);continue}const k=h(g,{isNested:!0});if(k){C.push(k),S++;for(const $ of g.members)v.add($.avatarId)}}if(c==="all"&&_.size>0){const g=dt([..._.values()].filter(k=>nt(k.meta).length===0&&ht(k,r)),l);if(g.length>0){const k=u&&o.collapsedSections.has("multi_char_general");for(const $ of g)v.add($.avatarId);S++,C.push(`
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
      `)}}if(c==="all"&&C.length>0){const g=u&&o.collapsedSections.has("other_chars_archive");b.push(`
      <div class="st-pw-folder-section st-pw-parent-folder-section st-pw-char-archive-section" data-section-id="other_chars_archive">
        <div class="st-pw-folder-header">
          <div class="st-pw-folder-title-wrap st-pw-folder-toggle" data-section-id="other_chars_archive">
            <i class="fa-solid fa-chevron-${g?"right":"down"} st-pw-folder-arrow"></i>
            <i class="fa-solid fa-masks-theater st-pw-folder-icon"></i>
            <span class="st-pw-folder-name">其他角色绑定</span>
            <span class="st-pw-folder-count">${v.size}</span>
            <span class="st-pw-tiny-tag">${S}组</span>
          </div>
        </div>
        ${g?"":`<div class="st-pw-subfolders-wrap">${C.join("")}</div>`}
      </div>
    `)}const E=(g,{displayTitle:k=g.name,isSubfolder:$=!1,idx:x=0,total:d=1,allowReorder:p=!1}={})=>{const f=dt(g.members.filter(q=>ht(q,r)),l);if(r&&f.length===0)return"";const A=u&&o.collapsedSections.has(g.id),T=o.batchAssignTarget?.type==="group"&&o.batchAssignTarget?.name===g.name;return`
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
            ${p&&x>1?`<button type="button" class="st-pw-icon-btn st-pw-move-group-btn" data-group-name="${y(g.name)}" data-move-dir="top" title="置顶此分组"><i class="fa-solid fa-angles-up"></i></button>`:""}
            ${p&&x>0?`<button type="button" class="st-pw-icon-btn st-pw-move-group-btn" data-group-name="${y(g.name)}" data-move-dir="up" title="上移分组"><i class="fa-solid fa-arrow-up"></i></button>`:""}
            ${p&&x<d-1?`<button type="button" class="st-pw-icon-btn st-pw-move-group-btn" data-group-name="${y(g.name)}" data-move-dir="down" title="下移分组"><i class="fa-solid fa-arrow-down"></i></button>`:""}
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
        ${T?Za("group",g.name,t):""}
        ${A?"":`<div class="st-pw-folder-body">${f.length?f.map(q=>Et(q,e,{currentGroupName:g.name})).join(""):`<div class="st-pw-muted-hint">组内暂无 User，${i?"在分组菜单里添加成员":"点右上角小人图标可批量勾选加入"}</div>`}</div>`}
      </div>
    `};if(c.startsWith("group:")){const g=s.find(k=>k.id===c);if(g){const k=E(g,{displayTitle:g.name,isSubfolder:!1,allowReorder:!1});k&&b.push(k)}}else if(c==="all"||c.startsWith("gparent:")){const g=Xt(s),k=c==="all"&&g.length>1;for(let $=0;$<g.length;$++){const x=g[$];if(c.startsWith("gparent:")&&c!==x.sectionId)continue;if(x.kind==="leaf"){const T=E(x.group,{displayTitle:x.group.name,isSubfolder:!1,idx:$,total:g.length,allowReorder:k});T&&b.push(T);continue}const d=x.directGroup?dt(x.directGroup.members.filter(T=>ht(T,r)),l):[],p=[],f=x.children.length>1;for(let T=0;T<x.children.length;T++){const q=x.children[T],j=E(q.group,{displayTitle:q.childName,isSubfolder:!0,idx:T,total:x.children.length,allowReorder:f});j&&p.push(j)}if(r&&d.length===0&&p.length===0)continue;const A=u&&(i||c!==x.sectionId)&&o.collapsedSections.has(x.sectionId);b.push(`
        <div class="st-pw-folder-section st-pw-parent-folder-section" data-section-id="${y(x.sectionId)}">
          <div class="st-pw-folder-header st-pw-parent-folder-header">
            <div class="st-pw-folder-title-wrap st-pw-folder-toggle" data-section-id="${y(x.sectionId)}">
              <i class="fa-solid fa-chevron-${A?"right":"down"} st-pw-folder-arrow"></i>
              <i class="fa-solid fa-folder${A?"":"-open"} st-pw-folder-icon"></i>
              <span class="st-pw-folder-name">${P(x.parentName)}</span>
              <span class="st-pw-folder-count">${x.uniqueCount}</span>
              <span class="st-pw-tiny-tag">${x.children.length}子组</span>
            </div>
            <div class="st-pw-folder-actions">
              ${i&&o.multiSelectMode?"":i?ve("分组操作："+x.parentName,`
                <button type="button" class="st-pw-open-reorder"><i aria-hidden="true" class="fa-solid fa-arrows-up-down"></i><span>调整分组顺序</span></button>
                <button type="button" class="st-pw-open-reorder" data-order-parent="${y(x.parentName)}"><i aria-hidden="true" class="fa-solid fa-list-ol"></i><span>调整子组顺序</span></button>
                <button type="button" class="st-pw-move-parent-group-btn" data-parent-name="${y(x.parentName)}" data-move-dir="top"><i aria-hidden="true" class="fa-solid fa-angles-up"></i><span>置顶此大类</span></button>
                <button type="button" class="st-pw-add-subgroup-btn" data-parent-name="${y(x.parentName)}"><i aria-hidden="true" class="fa-solid fa-folder-plus"></i><span>新建子组</span></button>
                <button type="button" class="st-pw-rename-parent-group-btn" data-parent-name="${y(x.parentName)}"><i aria-hidden="true" class="fa-solid fa-pen"></i><span>编辑大类</span></button>
                <button type="button" class="st-pw-delete-parent-group-btn st-pw-danger" data-parent-name="${y(x.parentName)}"><i aria-hidden="true" class="fa-solid fa-trash-can"></i><span>删除大类</span></button>`):`
              ${k&&$>1?`<button type="button" class="st-pw-icon-btn st-pw-move-parent-group-btn" data-parent-name="${y(x.parentName)}" data-move-dir="top" title="置顶此大类"><i class="fa-solid fa-angles-up"></i></button>`:""}
              ${k&&$>0?`<button type="button" class="st-pw-icon-btn st-pw-move-parent-group-btn" data-parent-name="${y(x.parentName)}" data-move-dir="up" title="上移大类"><i class="fa-solid fa-arrow-up"></i></button>`:""}
              ${k&&$<g.length-1?`<button type="button" class="st-pw-icon-btn st-pw-move-parent-group-btn" data-parent-name="${y(x.parentName)}" data-move-dir="down" title="下移大类"><i class="fa-solid fa-arrow-down"></i></button>`:""}
              <button type="button" class="st-pw-icon-btn st-pw-add-subgroup-btn" data-parent-name="${y(x.parentName)}" title="在「${y(x.parentName)}」下新建子分组">
                <i class="fa-solid fa-folder-plus"></i>
              </button>
              <button type="button" class="st-pw-icon-btn st-pw-rename-parent-group-btn" data-parent-name="${y(x.parentName)}" title="编辑大类「${y(x.parentName)}」（改名 / 批量勾选已有分组并入或移出）">
                <i class="fa-solid fa-pen"></i>
              </button>
              <button type="button" class="st-pw-icon-btn st-pw-delete-parent-group-btn" data-parent-name="${y(x.parentName)}" title="删除大类「${y(x.parentName)}」及其子分组">
                <i class="fa-solid fa-trash-can"></i>
              </button>`}
            </div>
          </div>
          ${A?"":`
                ${d.length>0?`<div class="st-pw-folder-body">${d.map(T=>Et(T,e,{currentGroupName:x.parentName})).join("")}</div>`:""}
                <div class="st-pw-subfolders-wrap">${p.join("")}</div>
              `}
        </div>
      `)}}if(c==="all"||c==="ungrouped"){const g=dt(n.filter(k=>ht(k,r)),l);if(a.length===0&&s.length===0)return g.length?`<div class="st-pw-flat-list-body">${g.map(k=>Et(k,e)).join("")}</div>`:'<div class="st-pw-empty-state">无匹配人设</div>';if(g.length>0||c==="ungrouped"){const k=o.collapsedSections.has("ungrouped");b.push(`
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
      `)}}return b.length?b.join(""):'<div class="st-pw-empty-state">无匹配人设</div>'}function Wt({forceRight:t=!1,snapshot:e}={}){const a=X(),s=document.querySelector("#PersonaManagement .persona_management_left_column"),n=document.querySelector("#st_pw_inline_left_panel"),r=document.querySelector("#st_pw_native_persona_helper");if(!a.enhanceNativePersonaPanel){Ee(s),n?.remove(),r?.remove();return}const i=e??at(),l=i.find(I=>I.isActive)||null,c=Ye(),m=Yt(),u=At()?.name||"",{characterGroups:b,customGroups:w,ungroupedMembers:_,sameNameBuckets:h}=zt(i);if(o.activeFilter.startsWith("char:")&&!b.some(I=>I.id===o.activeFilter)&&(o.activeFilter="all"),o.activeFilter.startsWith("group:")&&!w.some(I=>I.id===o.activeFilter)&&(o.activeFilter="all"),o.activeFilter.startsWith("gparent:")){const I=o.activeFilter.slice(8);w.some(U=>ot(U.name).parent===I)||(o.activeFilter="all")}const C=l||i.find(I=>I.avatarId===o.selectedAvatarId)||i[0]||null;C&&!o.selectedAvatarId&&(o.selectedAvatarId=C.avatarId);const v=document.querySelector("#PersonaManagement"),S=document.querySelector("#PersonaManagement .persona_management_right_column");if(s){let I=n;if(I||(I=document.createElement("div"),I.id="st_pw_inline_left_panel",I.className="st-pw-inline-left-panel",s.insertBefore(I,s.firstChild)),xt(I),!(!t&&document.activeElement&&I.contains(document.activeElement)&&document.activeElement.tagName==="SELECT"))if(o.useRawNativeLeftList){Ee(s);const U=`
          <div class="st-pw-raw-mode-bar">
            <span class="st-pw-muted">当前为原生平铺列表</span>
            <button type="button" class="menu_button st-pw-mini-btn st-pw-toggle-raw-list-btn">
              <i class="fa-solid fa-folder-tree"></i> 切回分组接管视图
            </button>
          </div>
        `;(I.childElementCount===0||o.lastLeftRenderedHtml!==U)&&(o.lastLeftRenderedHtml=U,I.innerHTML=U,I.querySelector(".st-pw-toggle-raw-list-btn")?.addEventListener("click",()=>{o.useRawNativeLeftList=!1,Wt({forceRight:!0})}))}else{ea(s);const U=o.searchQuery.trim().toLowerCase(),H=document.activeElement&&document.activeElement.id==="st_pw_inline_search_input",Q=H?document.activeElement.selectionStart:null,yt=`
          ${Xa({mode:"inline",searchId:"st_pw_inline_search_input",charSelectId:"st_pw_inline_char_group_select",hostChars:m,currentCharName:u,settings:a,sameNameBuckets:h})}

          ${Ka(i,b,w,_)}
          ${Va(a,m,u,c)}

          <div class="st-pw-persona-list st-pw-inline-persona-list is-view-${y(a.viewMode||"standard")}">
            ${da(i,C?.avatarId,b,w,_,U)}
          </div>
        `;if(I.childElementCount===0||yt!==o.lastLeftRenderedHtml){const rt=I.querySelector(".st-pw-inline-persona-list"),ct=rt?rt.scrollTop:o.savedInlineListScrollTop,M=v?v.scrollTop:0,tt=s?s.scrollTop:0,st=I.offsetHeight;if(st>0&&(I.style.minHeight=`${st}px`),o.lastLeftRenderedHtml=yt,I.innerHTML=yt,H){const it=I.querySelector("#st_pw_inline_search_input");it&&(it.focus({preventScroll:!0}),typeof Q=="number"&&it.setSelectionRange(Q,Q))}const J=I.querySelector("#st_pw_inline_search_input");Jt(J,it=>{o.searchQuery=it,o.savedInlineListScrollTop=0,rs(I,C,i)}),I.querySelector(".st-pw-inline-create-btn")?.addEventListener("click",()=>{document.querySelector("#create_dummy_persona")?.click()}),I.querySelector(".st-pw-inline-upload-btn")?.addEventListener("click",async()=>{await ra({targetAvatarId:""})}),I.querySelector(".st-pw-toggle-raw-list-btn")?.addEventListener("click",async()=>{o.useRawNativeLeftList=!0,Wt({forceRight:!0});try{await o.hostPersonasModule?.getUserAvatars?.(!0,bt())}catch{}}),Ne(I,C,i),ss(I);const et=I.querySelector(".st-pw-inline-persona-list");et&&(et.scrollTop=ct,et.addEventListener("scroll",()=>{o.savedInlineListScrollTop=et.scrollTop},{passive:!0})),s&&(s.scrollTop=tt),v&&(v.scrollTop=M),requestAnimationFrame(()=>{I.style.minHeight="",et&&Math.abs(et.scrollTop-ct)>2&&(et.scrollTop=ct),v&&Math.abs(v.scrollTop-M)>2&&(v.scrollTop=M)})}}}const E=document.querySelector("#persona_controls")||document.querySelector("#persona_description_lorebook")||document.querySelector("#persona_description");if(!E||!C)return;let g=r;if(g||(g=document.createElement("div"),g.id="st_pw_native_persona_helper",g.className="st-pw-inline-right-workbench"),g.className="st-pw-inline-right-workbench",E.id==="persona_description"?g.nextElementSibling!==E&&E.insertAdjacentElement("beforebegin",g):g.previousElementSibling!==E&&E.insertAdjacentElement("afterend",g),!t&&document.activeElement&&g.contains(document.activeElement)&&(document.activeElement.tagName==="INPUT"||document.activeElement.tagName==="TEXTAREA"||document.activeElement.tagName==="SELECT")&&document.activeElement.type!=="checkbox")return;const k=C.meta,$=C.lorebook||"",x=u&&k.boundCharacters.some(I=>I.toLowerCase()===u.toLowerCase()),d=m.filter(I=>!k.boundCharacters.some(U=>U.toLowerCase()===I.name.toLowerCase())),p=Ot("right:binding"),f=Ot("right:worldbooks"),A=Ot("right:traits"),T=k.extraWorldbooks.filter(I=>I.enabled).length,q=k.traits.filter(I=>I.enabled).length,j=nt(k),O=`${j.length===0?"未分组":j.length===1?`组:${j[0]}`:`${j.length}组:${j[0]}+`} · 绑${k.boundCharacters.length}卡`,F=`
    <!-- 0. 使用足迹统计（聊过几个角色卡 · 几个聊天档 · 聊了多久） -->
    ${ts(C)}

    <!-- 1. 分组、标签与角色分组绑定 -->
    <div class="st-pw-block ${p?"is-block-collapsed":""}">
      <div class="st-pw-block-header">
        ${Mt("right:binding","分组与绑定角色卡",O)}
        <div class="st-pw-inline-header-btns">
          ${!p&&u&&!x?`<button type="button" id="st_pw_bind_current_char_btn" class="menu_button st-pw-mini-btn" data-char="${y(u)}">+ 绑到当前角色「${P(u)}」</button>`:""}
          <button type="button" class="menu_button st-pw-mini-btn st-pw-open-weaver-btn" data-avatar-id="${y(C.avatarId)}" title="打开 AI 人设编织">AI 编织</button>
          <button type="button" class="menu_button st-pw-mini-btn st-pw-preview-active-prompt-btn">生效预览</button>
          <button type="button" class="menu_button st-pw-mini-btn st-pw-native-wardrobe-btn" title="在星港人设衣柜大工作台中打开">星港衣柜</button>
        </div>
      </div>

      ${p?"":`
            <div class="st-pw-detail-meta-inputs">
              <input type="text" id="st_pw_detail_tags" class="text_pole" placeholder="标签 (逗号分隔)" value="${y(k.tags.join(", "))}" />
            </div>

            ${ca(C,a)}

            ${Ya(C,d,u)}
          `}
    </div>

    <!-- 1.5 变体克隆 & 状态快照预设 -->
    ${es(C)}

    <!-- 2. 世界书绑定（主世界书 + 附加世界书） -->
    <div class="st-pw-block ${f?"is-block-collapsed":""}">
      <div class="st-pw-block-header">
        ${Mt("right:worldbooks","世界书绑定",`${$?`主:${$}`:"未绑主书"}${T?` · +${T}书`:""}`)}
      </div>
      ${f?"":`
            <div class="st-pw-wb-bind-row">
              <span class="st-pw-field-label">主世界书</span>
              <select id="st_pw_primary_book_select" class="text_pole st-pw-flex-select">
                <option value="">— 未绑定 —</option>
                ${c.map(I=>`<option value="${y(I)}" ${$===I?"selected":""}>${P(I)}</option>`).join("")}
              </select>
              <button type="button" class="menu_button st-pw-mini-btn st-pw-act-popup-book" data-book="${y($)}" ${$?"":"disabled"}>
                查看条目
              </button>
              <button type="button" class="menu_button st-pw-mini-btn st-pw-act-jump-book" data-book="${y($)}" ${$?"":"disabled"}>
                跳转编辑器
              </button>
            </div>

            <div class="st-pw-wb-bind-row">
              <span class="st-pw-field-label">附加书</span>
              <select id="st_pw_add_extra_book_select" class="text_pole st-pw-flex-select">
                <option value="">添加额外关联世界书…</option>
                ${c.filter(I=>I!==$&&!k.extraWorldbooks.some(U=>U.name===I)).map(I=>`<option value="${y(I)}">${P(I)}</option>`).join("")}
              </select>
              <button type="button" id="st_pw_add_extra_book_btn" class="menu_button st-pw-mini-btn">添加</button>
            </div>

            ${k.extraWorldbooks.length>0?`
                  <div class="st-pw-compact-rows">
                    ${k.extraWorldbooks.map((I,U)=>`
                          <div class="st-pw-compact-row ${I.enabled?"":"is-disabled"}" data-idx="${U}">
                            <input type="checkbox" class="st-pw-toggle-extra-book" data-idx="${U}" ${I.enabled?"checked":""} />
                            <span class="st-pw-row-main-text">${P(I.name)}</span>
                            <button type="button" class="menu_button st-pw-mini-btn st-pw-act-popup-book" data-book="${y(I.name)}">条目</button>
                            <button type="button" class="menu_button st-pw-mini-btn st-pw-act-jump-book" data-book="${y(I.name)}">跳转</button>
                            <button type="button" class="st-pw-icon-btn st-pw-remove-extra-book" data-idx="${U}" title="移除"><i class="fa-solid fa-xmark"></i></button>
                          </div>
                        `).join("")}
                  </div>
                `:""}
          `}
    </div>

    <!-- 3. 随身设定 & 私密备注 -->
    <div class="st-pw-block ${A?"is-block-collapsed":""}">
      <div class="st-pw-block-header">
        ${Mt("right:traits",`随身设定 (${q}/${k.traits.length})`,`${q}/${k.traits.length} 启用${k.note?" · 有备注":""}`)}
        ${A?"":'<button type="button" id="st_pw_add_trait_btn" class="menu_button st-pw-mini-btn">+ 添加设定</button>'}
      </div>
      ${A?"":`
            ${k.traits.length===0?'<div class="st-pw-muted-hint">可添加随该 User 独立开关的补充设定片段（支持常驻或关键词触发）。</div>':`
                  <div class="st-pw-compact-rows">
                    ${k.traits.map((I,U)=>{const H=o.expandedTraitIdx===U,Q=I.triggerMode==="keyword";return`
                          <div class="st-pw-trait-row ${I.enabled?"":"is-disabled"}" data-idx="${U}">
                            <div class="st-pw-compact-row">
                              <input type="checkbox" class="st-pw-trait-enable" data-idx="${U}" ${I.enabled?"checked":""} />
                              <button type="button" class="st-pw-mode-tag ${Q?"is-keyword":"is-constant"} st-pw-trait-toggle-mode" data-idx="${U}" title="点击切换常驻 / 关键词">
                                <span class="st-pw-dot"></span>${Q?"关键词":"常驻"}
                              </button>
                              <span class="st-pw-row-main-text st-pw-trait-expand" data-idx="${U}">
                                ${P(I.title||`设定 #${U+1}`)}
                                ${Q&&I.keywords?`<small class="st-pw-muted"> (${P(I.keywords)})</small>`:""}
                              </span>
                              <button type="button" class="st-pw-icon-btn st-pw-trait-expand" data-idx="${U}">
                                <i class="fa-solid fa-chevron-${H?"up":"down"}"></i>
                              </button>
                              <button type="button" class="st-pw-icon-btn st-pw-trait-delete" data-idx="${U}" title="删除">
                                <i class="fa-solid fa-xmark"></i>
                              </button>
                            </div>
                            ${H?`
                                  <div class="st-pw-trait-editor">
                                    <div class="st-pw-form-grid">
                                      <input type="text" class="text_pole st-pw-trait-title" data-idx="${U}" placeholder="标题" value="${y(I.title)}" />
                                      <input type="text" class="text_pole st-pw-trait-keywords" data-idx="${U}" placeholder="触发关键词（逗号分隔，仅关键词模式生效）" value="${y(I.keywords||"")}" />
                                    </div>
                                    <textarea class="text_pole st-pw-trait-content" data-idx="${U}" rows="4" placeholder="设定内容…">${P(I.content||"")}</textarea>
                                  </div>
                                `:""}
                          </div>
                        `}).join("")}
                  </div>
                `}
            <div class="st-pw-inline-note-row">
              <input type="text" id="st_pw_private_note" class="text_pole" placeholder="私密备注（仅自己可见，不发给 AI）…" value="${y(k.note)}" />
            </div>
          `}
    </div>
  `;if(g.childElementCount>0&&F===o.lastRightRenderedHtml)return;const G=v?v.scrollTop:0,Z=S?S.scrollTop:0,B=g.offsetHeight;B>0&&(g.style.minHeight=`${B}px`),o.lastRightRenderedHtml=F,g.innerHTML=F,xt(g),g.querySelector(".st-pw-native-wardrobe-btn")?.addEventListener("click",()=>{const I=new CustomEvent("stm:open-starport-wardrobe",{cancelable:!0,detail:{avatarId:C.avatarId}});window.dispatchEvent(I)&&qe(C.avatarId)}),Ne(g,C,i),S&&(S.scrollTop=Z),v&&(v.scrollTop=G),requestAnimationFrame(()=>{g.style.minHeight="",v&&Math.abs(v.scrollTop-G)>2&&(v.scrollTop=G)})}function W(){Ae();const t=at(),e=t.find(r=>r.isActive),a=document.querySelector("#st_pw_drawer_active_user"),s=document.querySelector("#st_pw_drawer_primary_book"),n=document.querySelector("#st_pw_drawer_extra_summary");if(a){const r=e?nt(e.meta):[];a.textContent=e?`${e.name}${r.length?` (${r.join(" / ")})`:""}`:"未检测到"}if(s&&(s.textContent=e?.lorebook||"未绑定"),n){const r=e?e.meta.extraWorldbooks.filter(l=>l.enabled).length:0,i=e?e.meta.traits.filter(l=>l.enabled).length:0;n.textContent=`${r} 附加书 · ${i} 随身设定`}Wt({snapshot:t}),qt({snapshot:t})}function sr(t,{isBoundToChar:e=!1,isHighlighted:a=!1,showUnlinkBtn:s=!1,selectedAvatarId:n=""}={}){const r=t.meta.extraWorldbooks.filter(w=>w.enabled).length,i=t.meta.traits.filter(w=>w.enabled).length,l=Array.isArray(t.meta.presets)?t.meta.presets:[],c=kt(t.avatarId),m=c.charCount>0||c.chatCount>0||c.durationMs>0,u=Ct(t.avatarId),b=n&&n===t.avatarId;return`
    <div class="st-pw-persona-item st-pw-picker-card ${b?"is-selected":""} ${t.isActive?"is-active-user":""}" data-avatar-id="${y(t.avatarId)}">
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
          ${m?`<span class="st-pw-usage-badge">· ${c.charCount}角/${c.chatCount}档/${ze(c.durationMs)}</span>`:""}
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
        <button type="button" class="menu_button st-pw-mini-btn ${b?"st-pw-primary-btn":""} st-pw-picker-choose-btn" data-avatar-id="${y(t.avatarId)}">
          ${b?"✓ 已选":"选用"}
        </button>
      </div>
    </div>
  `}function pa(t,{title:e="选择本次聊天 User 人设",subtitle:a="",currentChar:s=null,connectedIds:n=[],highlightedIds:r=new Set,selectedAvatarId:i="",compactEmbed:l=!1,hasRemoveAllBtn:c=!1,onSelect:m=null,onKeepCurrent:u=null,onRemoveAll:b=null,onOpenWardrobe:w=null}={}){if(!t)return;const _=X(),h=String(s?.name||"").trim();let C="",v=!1,S=new Set(o.collapsedSections);const E=d=>{const p=new Set(n.filter(Boolean));if(h){const f=h.toLowerCase();for(const A of d)A.meta.boundCharacters.some(T=>T.toLowerCase()===f)&&p.add(A.avatarId)}return p},g=at();let k=E(g).size>0?"char_bound":"all";function $(){t.querySelectorAll(".st-pw-picker-folder-toggle").forEach(d=>{d.addEventListener("click",p=>{p.stopPropagation();const f=d.getAttribute("data-section-id");f&&(S.has(f)?S.delete(f):S.add(f),x())})}),t.querySelectorAll(".st-pw-fav-btn").forEach(d=>{d.addEventListener("click",p=>{p.stopPropagation();const f=d.getAttribute("data-avatar-id");if(!f)return;const A=lt(f);A.favorite=!A.favorite,R(),D(),x()})}),t.querySelectorAll(".st-pw-picker-unlink-one").forEach(d=>{d.addEventListener("click",async p=>{p.stopPropagation();const f=d.getAttribute("data-avatar-id");!f||!h||(await ee(f,h),x())})}),t.querySelectorAll(".st-pw-picker-preset-pill").forEach(d=>{d.addEventListener("click",async p=>{p.stopPropagation();const f=d.getAttribute("data-avatar-id"),A=d.getAttribute("data-preset-id")||"";f&&await m?.({avatarId:f,presetId:A,autoBind:v})})}),t.querySelectorAll(".st-pw-picker-card").forEach(d=>{d.addEventListener("click",async p=>{if(p.target.closest(".st-pw-fav-btn")||p.target.closest(".st-pw-picker-unlink-one")||p.target.closest(".st-pw-picker-preset-pill"))return;p.stopPropagation();const f=d.getAttribute("data-avatar-id");f&&await m?.({avatarId:f,presetId:"",autoBind:v})})})}function x(d=!1){const p=at(),f=p.find(M=>M.isActive)||null,A=E(p),{customGroups:T}=zt(p),q=_.sortBy||"default",j=_.viewMode||"standard",O=C.trim().toLowerCase(),F=Xt(T);k==="char_bound"&&A.size===0&&(k="all"),k.startsWith("group:")&&!T.some(M=>M.id===k)&&(k=A.size>0?"char_bound":"all"),k.startsWith("gparent:")&&!F.some(M=>M.kind==="parent"&&M.sectionId===k)&&(k=A.size>0?"char_bound":"all");const G=document.activeElement&&t.contains(document.activeElement)&&document.activeElement.classList.contains("st-pw-picker-search"),Z=G?document.activeElement.selectionStart:null,B=t.querySelector(".st-pw-picker-list"),I=B?B.scrollTop:0;let U="";const H=M=>sr(M,{isBoundToChar:A.has(M.avatarId),isHighlighted:r.has(M.avatarId),showUnlinkBtn:!!h,selectedAvatarId:i});if(k==="char_bound"){const M=dt(p.filter(tt=>A.has(tt.avatarId)&&ht(tt,O)),q);U=M.length?`<div class="st-pw-flat-list-body">${M.map(H).join("")}</div>`:'<div class="st-pw-empty-state">无匹配的绑定人设，可切换上方「全部」或分组标签选用其他 User</div>'}else if(k==="fav"){const M=dt(p.filter(tt=>tt.meta.favorite&&ht(tt,O)),q);U=M.length?`<div class="st-pw-flat-list-body">${M.map(H).join("")}</div>`:'<div class="st-pw-empty-state">暂无收藏的 User</div>'}else if(k==="chatted"){const M=dt(p.filter(tt=>{const st=kt(tt.avatarId);return(st.chatCount>0||st.durationMs>0)&&ht(tt,O)}),q);U=M.length?`<div class="st-pw-flat-list-body">${M.map(H).join("")}</div>`:'<div class="st-pw-empty-state">暂无有聊天记录的 User</div>'}else if(k.startsWith("gparent:")){const M=k.slice(8),tt=dt(p.filter(st=>nt(st.meta).some(J=>ot(J).parent===M)&&ht(st,O)),q);U=tt.length?`<div class="st-pw-flat-list-body">${tt.map(H).join("")}</div>`:'<div class="st-pw-empty-state">该大类下无匹配 User</div>'}else if(k.startsWith("group:")){const M=T.find(st=>st.id===k),tt=dt((M?M.members:[]).filter(st=>ht(st,O)),q);U=tt.length?`<div class="st-pw-flat-list-body">${tt.map(H).join("")}</div>`:'<div class="st-pw-empty-state">该分组下无匹配 User</div>'}else if(!O&&T.length>0){const M=[];if(A.size>0&&h){const J=`picker_char:${h}`,et=S.has(J),it=dt(p.filter(pt=>A.has(pt.avatarId)),q);M.push(`
            <div class="st-pw-folder-section" data-section-id="${y(J)}">
              <div class="st-pw-folder-header">
                <div class="st-pw-folder-title-wrap st-pw-picker-folder-toggle" data-section-id="${y(J)}">
                  <i class="fa-solid fa-chevron-${et?"right":"down"} st-pw-folder-arrow"></i>
                  <i class="fa-solid fa-user-tag st-pw-folder-icon"></i>
                  <span class="st-pw-folder-name">${P(h)}（当前角色绑定）</span>
                  <span class="st-pw-folder-count">${it.length}</span>
                </div>
              </div>
              ${et?"":`<div class="st-pw-folder-body">${it.map(H).join("")}</div>`}
            </div>
          `)}for(const J of F)if(J.kind==="leaf"){const et=J.group,it=S.has(et.id),pt=dt(et.members,q);if(pt.length===0)continue;M.push(`
              <div class="st-pw-folder-section" data-section-id="${y(et.id)}">
                <div class="st-pw-folder-header">
                  <div class="st-pw-folder-title-wrap st-pw-picker-folder-toggle" data-section-id="${y(et.id)}">
                    <i class="fa-solid fa-chevron-${it?"right":"down"} st-pw-folder-arrow"></i>
                    <i class="fa-${et.isSameNameGroup?"solid fa-user-group":"regular fa-folder"} st-pw-folder-icon"></i>
                    <span class="st-pw-folder-name">${P(et.name)}</span>
                    <span class="st-pw-folder-count">${pt.length}</span>
                    ${et.isSameNameGroup?'<span class="st-pw-tiny-tag st-pw-samename-tag">同名</span>':""}
                  </div>
                </div>
                ${it?"":`<div class="st-pw-folder-body">${pt.map(H).join("")}</div>`}
              </div>
            `)}else{if(J.uniqueCount===0)continue;const et=S.has(J.sectionId),it=J.directGroup?dt(J.directGroup.members,q):[],pt=J.children.map($t=>{const Ft=dt($t.group.members,q);if(Ft.length===0)return"";const Vt=S.has($t.group.id);return`
                  <div class="st-pw-folder-section st-pw-subfolder-section" data-section-id="${y($t.group.id)}">
                    <div class="st-pw-folder-header">
                      <div class="st-pw-folder-title-wrap st-pw-picker-folder-toggle" data-section-id="${y($t.group.id)}">
                        <i class="fa-solid fa-chevron-${Vt?"right":"down"} st-pw-folder-arrow"></i>
                        <i class="fa-solid fa-folder-tree st-pw-folder-icon"></i>
                        <span class="st-pw-folder-name">${P($t.childName)}</span>
                        <span class="st-pw-folder-count">${Ft.length}</span>
                      </div>
                    </div>
                    ${Vt?"":`<div class="st-pw-folder-body">${Ft.map(H).join("")}</div>`}
                  </div>
                `}).filter(Boolean).join("");M.push(`
              <div class="st-pw-folder-section st-pw-parent-folder-section" data-section-id="${y(J.sectionId)}">
                <div class="st-pw-folder-header st-pw-parent-folder-header">
                  <div class="st-pw-folder-title-wrap st-pw-picker-folder-toggle" data-section-id="${y(J.sectionId)}">
                    <i class="fa-solid fa-chevron-${et?"right":"down"} st-pw-folder-arrow"></i>
                    <i class="fa-solid fa-folder${et?"":"-open"} st-pw-folder-icon"></i>
                    <span class="st-pw-folder-name">${P(J.parentName)}</span>
                    <span class="st-pw-folder-count">${J.uniqueCount}</span>
                    <span class="st-pw-tiny-tag">${J.children.length}子组</span>
                  </div>
                </div>
                ${et?"":`
                      ${it.length?`<div class="st-pw-folder-body">${it.map(H).join("")}</div>`:""}
                      <div class="st-pw-subfolders-wrap">${pt}</div>
                    `}
              </div>
            `)}const tt=new Set(T.flatMap(J=>J.members.map(et=>et.avatarId))),st=dt(p.filter(J=>!tt.has(J.avatarId)&&!A.has(J.avatarId)),q);if(st.length>0){const J=S.has("picker_ungrouped");M.push(`
            <div class="st-pw-folder-section" data-section-id="picker_ungrouped">
              <div class="st-pw-folder-header">
                <div class="st-pw-folder-title-wrap st-pw-picker-folder-toggle" data-section-id="picker_ungrouped">
                  <i class="fa-solid fa-chevron-${J?"right":"down"} st-pw-folder-arrow"></i>
                  <span class="st-pw-folder-name st-pw-muted">其他未分组</span>
                  <span class="st-pw-folder-count">${st.length}</span>
                </div>
              </div>
              ${J?"":`<div class="st-pw-folder-body">${st.map(H).join("")}</div>`}
            </div>
          `)}U=M.length?M.join(""):'<div class="st-pw-empty-state">暂无人设</div>'}else{const M=dt(p.filter(tt=>ht(tt,O)),q);U=M.length?`<div class="st-pw-flat-list-body">${M.map(H).join("")}</div>`:'<div class="st-pw-empty-state">无匹配人设</div>'}if(d&&B){B.innerHTML=U,B.scrollTop=0,$();return}const Q=p.filter(M=>M.meta.favorite).length,yt=p.filter(M=>{const tt=kt(M.avatarId);return tt.chatCount>0||tt.durationMs>0}).length;if(t.innerHTML=`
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
            <button type="button" class="st-pw-view-seg-btn ${j==="standard"?"active":""}" data-view-mode="standard" title="标准双行视图"><i class="fa-solid fa-bars"></i></button>
            <button type="button" class="st-pw-view-seg-btn ${j==="compact"?"active":""}" data-view-mode="compact" title="紧凑单行视图"><i class="fa-solid fa-grip-lines"></i></button>
            <button type="button" class="st-pw-view-seg-btn ${j==="grid"?"active":""}" data-view-mode="grid" title="头像宫格视图"><i class="fa-solid fa-border-all"></i></button>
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
          ${yt>0?`<button type="button" class="st-pw-filter-pill ${k==="chatted"?"active":""}" data-picker-tab="chatted">已聊过 (${yt})</button>`:""}
          ${Q>0?`<button type="button" class="st-pw-filter-pill ${k==="fav"?"active":""}" data-picker-tab="fav">收藏 (${Q})</button>`:""}
          ${F.length<=3&&T.length<=4?F.map(M=>M.kind==="parent"?`
                        <button type="button" class="st-pw-filter-pill ${k===M.sectionId?"active":""}" data-picker-tab="${y(M.sectionId)}">
                          <i class="fa-solid fa-folder-open"></i> ${P(M.parentName)} (${M.uniqueCount})
                        </button>
                      `:`
                        <button type="button" class="st-pw-filter-pill ${k===M.group.id?"active":""}" data-picker-tab="${y(M.group.id)}">
                          ${P(M.group.name)} (${M.group.members.length})
                        </button>
                      `).join(""):`
                <select class="text_pole st-pw-char-filter-select st-pw-picker-group-select ${k.startsWith("group:")||k.startsWith("gparent:")?"is-active-select":""}">
                  <option value="all">按分组筛选 (${T.length})…</option>
                  ${F.map(M=>{if(M.kind==="leaf")return`<option value="${y(M.group.id)}" ${k===M.group.id?"selected":""}>📁 ${P(M.group.name)} (${M.group.members.length})</option>`;const tt=`<option value="${y(M.sectionId)}" ${k===M.sectionId?"selected":""}>📁 ${P(M.parentName)} · 全部 (${M.uniqueCount})</option>`,st=M.children.map(J=>`<option value="${y(J.group.id)}" ${k===J.group.id?"selected":""}>　├ 📂 ${P(J.childName)} (${J.group.members.length})</option>`).join("");return tt+st}).join("")}
                </select>
              `}
        </div>

        <div class="st-pw-persona-list st-pw-picker-list is-view-${y(j)}">
          ${U}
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
                  ${c&&A.size>0?'<button type="button" class="menu_button st-pw-mini-btn st-pw-picker-remove-all-btn">清空此卡绑定</button>':""}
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
    `,xt(t),G){const M=t.querySelector(".st-pw-picker-search");M&&(M.focus({preventScroll:!0}),typeof Z=="number"&&M.setSelectionRange(Z,Z))}const rt=t.querySelector(".st-pw-picker-list");rt&&I>0&&(rt.scrollTop=I);const ct=t.querySelector(".st-pw-picker-search");ct?.addEventListener("keydown",M=>{M.key==="Enter"&&(M.preventDefault(),M.stopPropagation())}),Jt(ct,M=>{C=M,x(!0)}),t.querySelector(".st-pw-picker-sort")?.addEventListener("change",M=>{_.sortBy=M.target.value||"default",M.target.blur?.(),R(),D(),x()}),t.querySelectorAll(".st-pw-view-seg-btn[data-view-mode]").forEach(M=>{M.addEventListener("click",tt=>{tt.stopPropagation(),_.viewMode=M.getAttribute("data-view-mode")||"standard",R(),D(),x()})}),t.querySelectorAll("[data-picker-tab]").forEach(M=>{M.addEventListener("click",tt=>{tt.stopPropagation(),k=M.getAttribute("data-picker-tab")||"all",x()})}),t.querySelector(".st-pw-picker-group-select")?.addEventListener("change",M=>{k=M.target.value||"all",M.target.blur?.(),x()}),t.querySelector(".st-pw-picker-auto-bind")?.addEventListener("change",M=>{v=!!M.target.checked}),$(),t.querySelector(".st-pw-picker-keep-btn")?.addEventListener("click",M=>{M.stopPropagation(),u?.()}),t.querySelector(".st-pw-picker-remove-all-btn")?.addEventListener("click",M=>{M.stopPropagation(),b?.()}),t.querySelector(".st-pw-picker-open-wardrobe-btn")?.addEventListener("click",M=>{M.stopPropagation(),w?.()})}x()}async function $e({avatarId:t,presetId:e="",autoBind:a=!1,charName:s="",lockToChatIfEnabled:n=!0}={}){if(t){if(await gt(),a&&s&&await Tt(t,s,{skipRefresh:!0}),await fe(t,{allowChatAutoLock:n,skipRefresh:!0}),e){const r=at().find(i=>i.avatarId===t);r&&await Te(r,e,{skipRefresh:!0})}if(n)try{const r=K();typeof o.hostPersonasModule?.lockPersona=="function"?await o.hostPersonasModule.lockPersona("chat"):typeof o.hostPersonasModule?.setPersonaLockState=="function"?await o.hostPersonasModule.setPersonaLockState(!0,"chat"):r.chatMetadata&&typeof r.chatMetadata=="object"&&(r.chatMetadata.persona=t,r.saveMetadataDebounced?.()),r.chatMetadata&&typeof r.chatMetadata=="object"&&!r.chatMetadata.persona&&(r.chatMetadata.persona=t,r.saveMetadataDebounced?.())}catch{}D(),W()}}function _e(t){let e=null,a,s=!1;try{e=K().powerUserSettings||globalThis.power_user,e&&e.default_persona&&(a=e.default_persona,s=!0,e.default_persona=null)}catch{}const n=()=>{s&&e&&!e.default_persona&&(e.default_persona=a)};try{const i=(K()?.Popup||o.hostPopupModule?.Popup)?.util?.popups?.find(l=>l?.dlg===t);if(i&&typeof i.complete=="function"){Promise.resolve(i.complete(null)).finally(()=>{setTimeout(n,35)});return}}catch{}const r=t.querySelector(".popup-button-ok");if(r)r.click();else try{t.close?.()}catch{}setTimeout(n,35)}function rr(t){if(!(t instanceof HTMLElement)||t.dataset.stPwTaken==="1"||!X().takeoverChatPersonaSelector)return;const e=t.querySelector(".popup-content"),a=e?.querySelector(".persona-list.avatars_inline");if(!e||!a)return;t.dataset.stPwTaken="1";const s=new Map,n=new Set;if(a.querySelectorAll('.avatar[data-type="persona"][data-pid]').forEach(u=>{const b=String(u.getAttribute("data-pid")||"").trim();b&&(s.set(b,u),u.classList.contains("is_active")&&n.add(b))}),o.pendingNewChatPersonaChoice&&o.pendingNewChatPersonaChoice.confirmed&&o.pendingNewChatPersonaChoice.suppressPopupUntil>Date.now()){const u=o.pendingNewChatPersonaChoice;u.consumedByPopup=!0,o.pendingNewChatPersonaChoice=null,t.style.display="none",t.style.opacity="0",t.style.pointerEvents="none",setTimeout(async()=>{u.autoBind&&u.charName&&await Tt(u.avatarId,u.charName,{skipRefresh:!0});const b=s.get(u.avatarId);b?(b.click(),setTimeout(async()=>{if(lt(u.avatarId).lastUsedAt=Date.now(),u.presetId&&!u.appliedFallback){const w=at().find(_=>_.avatarId===u.avatarId);w&&await Te(w,u.presetId,{skipRefresh:!0})}R(),W()},50)):(_e(t),u.appliedFallback||setTimeout(async()=>{await $e({avatarId:u.avatarId,presetId:u.presetId,autoBind:!1,charName:u.charName,lockToChatIfEnabled:!0})},40))},0);return}const r=At(),i=t.querySelector('.popup-controls .popup-button-custom[data-result="2"]'),l=e.querySelector("h3")?.textContent?.trim()||"";t.classList.add("st-pw-chat-picker-dialog"),Array.from(e.children).forEach(u=>{u instanceof HTMLElement&&(u.style.display="none")});const c=document.createElement("div");c.className="st-pw-chat-picker-host",c.addEventListener("mousedown",u=>u.stopPropagation()),c.addEventListener("touchstart",u=>u.stopPropagation(),{passive:!0}),e.appendChild(c);const m=r?.name?`为「${r.name}」选择聊天 User`:l||"选择聊天 User 人设";pa(c,{title:m,subtitle:s.size>0?`已关联 ${s.size} 套人设，也可切到全部分组任选`:"",currentChar:r,connectedIds:[...s.keys()],highlightedIds:n,hasRemoveAllBtn:!!i,onSelect:async({avatarId:u,presetId:b,autoBind:w})=>{w&&r?.name&&await Tt(u,r.name,{skipRefresh:!0});const _=s.get(u);_?(_.click(),setTimeout(async()=>{try{if(lt(u).lastUsedAt=Date.now(),b){const h=at().find(C=>C.avatarId===u);h&&await Te(h,b,{skipRefresh:!0})}R(),W()}catch{}},60)):(_e(t),setTimeout(async()=>{await $e({avatarId:u,presetId:b,autoBind:!1,charName:r?.name||"",lockToChatIfEnabled:!0})},40))},onKeepCurrent:()=>{_e(t)},onRemoveAll:async()=>{if(r?.name){const u=r.name.toLowerCase();for(const b of at())b.meta.boundCharacters.some(w=>w.toLowerCase()===u)&&(b.meta.boundCharacters=b.meta.boundCharacters.filter(w=>w.toLowerCase()!==u));R(),D()}i?i.click():_e(t),setTimeout(()=>W(),50)},onOpenWardrobe:()=>{_e(t),setTimeout(()=>ae(),40)}})}function or(t){if(!(t instanceof HTMLElement)||t.dataset.stPwNewChatEnhanced==="1"||!X().takeoverChatPersonaSelector)return;const e=t.querySelector("#del_chat_checkbox"),a=t.querySelector(".popup-content");if(!e||!a)return;t.dataset.stPwNewChatEnhanced="1",o.pendingNewChatPersonaChoice=null;const s=At();let n=!1,r="",i="",l=!1;const c=document.createElement("div");c.className="st-pw-newchat-inline-box",c.addEventListener("mousedown",u=>u.stopPropagation()),c.addEventListener("touchstart",u=>u.stopPropagation(),{passive:!0}),a.appendChild(c),t.querySelector(".popup-button-ok")?.addEventListener("click",()=>{r&&(o.pendingNewChatPersonaChoice={avatarId:r,presetId:i,autoBind:l,charName:s?.name||"",confirmed:!0,consumedByPopup:!1,appliedFallback:!1,suppressPopupUntil:Date.now()+5e3})},!0),t.querySelector(".popup-button-cancel")?.addEventListener("click",()=>{o.pendingNewChatPersonaChoice=null}),t.addEventListener("cancel",()=>{o.pendingNewChatPersonaChoice=null});function m(){const u=at(),b=u.find(C=>C.isActive)||u[0]||null,w=r&&u.find(C=>C.avatarId===r)||b,_=i&&w?(w.meta?.presets||[]).find(C=>C.id===i):null,h=s?.name?u.filter(C=>C.meta.boundCharacters.some(v=>v.toLowerCase()===s.name.toLowerCase())).length:0;if(t.classList.toggle("st-pw-newchat-expanded-dialog",n),c.innerHTML=`
      <div class="st-pw-newchat-bar ${r?"has-explicit-choice":""}">
        <div class="st-pw-newchat-cur">
          ${w?`<img class="st-pw-newchat-avatar b-loaded loaded" src="${y(w.avatarUrl)}" data-avatar-id="${y(w.avatarId)}" data-fallback-src="${y(Ct(w.avatarId))}" alt="" />`:""}
          <div class="st-pw-newchat-info">
            <div class="st-pw-newchat-label">
              ${r?"已选新档 User：":"新聊天 User："}<strong>${P(w?.name||"默认")}</strong>
              ${_?`<span class="st-pw-tiny-tag">⚡ ${P(_.name)}</span>`:""}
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
    `,xt(c),c.querySelector(".st-pw-newchat-toggle-btn")?.addEventListener("click",C=>{C.stopPropagation(),n=!n,m()}),n){const C=c.querySelector(".st-pw-newchat-picker-mount");pa(C,{currentChar:s,selectedAvatarId:r||b?.avatarId||"",compactEmbed:!0,onSelect:async({avatarId:v,presetId:S,autoBind:E})=>{r=v,i=S||"",l=!!E,n=!1,m()}})}}m()}function nr(t,e=[]){let a=document.querySelector("#st_pw_chat_picker_modal");a||(a=document.createElement("div"),a.id="st_pw_chat_picker_modal",a.className="st-pw-modal-backdrop",document.body.appendChild(a)),Me(a),Gt(a),a.classList.remove("st-pw-hidden"),a.innerHTML=`
    <div class="st-pw-wb-dialog st-pw-standalone-picker-dialog" role="dialog" aria-modal="true">
      <div class="st-pw-chat-picker-host"></div>
    </div>
  `;const s=a.querySelector(".st-pw-chat-picker-host");pa(s,{title:t?.name?`为「${t.name}」选择本次聊天 User`:"选择聊天 User 人设",subtitle:e.length>0?`检测到 ${e.length} 套关联人设`:"",currentChar:t,connectedIds:e.map(n=>n.avatarId),onSelect:async({avatarId:n,presetId:r,autoBind:i})=>{a.classList.add("st-pw-hidden"),await $e({avatarId:n,presetId:r,autoBind:i,charName:t?.name||"",lockToChatIfEnabled:!0})},onKeepCurrent:()=>{a.classList.add("st-pw-hidden")},onOpenWardrobe:()=>{a.classList.add("st-pw-hidden"),ae()}})}function os(t){t instanceof HTMLElement&&t.matches?.("dialog.popup")&&(t.querySelector(".persona-list.avatars_inline")?rr(t):t.querySelector("#del_chat_checkbox")&&or(t))}function ir(){if(o.popupObserver||typeof MutationObserver!="function"||!document.body)return;try{document.querySelectorAll("dialog.popup").forEach(e=>os(e))}catch{}const t=new MutationObserver(e=>{for(const a of e)for(const s of a.addedNodes||[])s instanceof HTMLElement&&os(s)});try{t.observe(document.body,{childList:!0}),o.popupObserver=t,o.disposers.push(()=>{t.disconnect(),o.popupObserver=null})}catch{}}function lr(){Bt(),W();const t=X();if(o.pendingNewChatPersonaChoice&&o.pendingNewChatPersonaChoice.confirmed&&o.pendingNewChatPersonaChoice.suppressPopupUntil>Date.now()){const e=o.pendingNewChatPersonaChoice;setTimeout(async()=>{e.consumedByPopup||e.appliedFallback||(e.appliedFallback=!0,await $e({avatarId:e.avatarId,presetId:e.presetId,autoBind:e.autoBind,charName:e.charName,lockToChatIfEnabled:!0}))},320);return}try{const e=At();if(!e?.name)return;const a=at().filter(s=>s.meta.boundCharacters.some(n=>n.toLowerCase()===e.name.toLowerCase()));if(typeof o.hostPersonasModule?.setCharacterDedicatedPersonaEntries=="function"&&a.length>=1){const s=K();if(a.length>=2&&e.avatar){const l=(s.characters||[]).find(c=>c?.avatar===e.avatar);l&&we(l).length>0&&o.hostPersonasModule.setCharacterDedicatedPersonaEntries(e.avatar,[],{restoreRemovedToGlobal:!0}).catch(()=>{})}const n=(Array.isArray(s.chat)?s.chat:[]).some(l=>l?.is_user),r=!!s.chatMetadata?.persona,i=`${e.avatar||e.name}::${s.chatId||""}`;if(!n&&!r&&o.lastLukerPromptedChatKey!==i){if(a.length>=2&&t.takeoverChatPersonaSelector){o.lastLukerPromptedChatKey=i,setTimeout(()=>{document.querySelector("dialog.st-pw-chat-picker-dialog[open]")||nr(e,a)},90);return}if(a.length===1&&t.autoSwitchOnCharacterChat){o.lastLukerPromptedChatKey=i,setTimeout(()=>{$e({avatarId:a[0].avatarId,charName:e.name,lockToChatIfEnabled:!0})},90);return}}}if(!t.autoSwitchOnCharacterChat)return;if(a.length>0&&!a.some(s=>s.isActive)){const s=a.map(n=>n.name).join(" / ");globalThis.toastr?.info?.(`当前角色「${e.name}」组内有 ${a.length} 套人设：${s}`)}}catch{}}function cr(){try{const t=K(),{SlashCommandParser:e,SlashCommand:a,SlashCommandArgument:s,ARGUMENT_TYPE:n}=t;if(!e?.addCommandObject||!a?.fromProps||e.commands?.pwardrobe)return;e.addCommandObject(a.fromProps({name:"pwardrobe",aliases:["userwardrobe"],callback:async(r,i)=>{const l=String(i??"").trim();if(!l)return ae(),"";const c=at().find(m=>m.name.toLowerCase()===l.toLowerCase()||m.avatarId.toLowerCase()===l.toLowerCase());return c?(await fe(c.avatarId),c.name):(ae(),"")},unnamedArgumentList:s?.fromProps?[s.fromProps({description:"User 名字（留空打开管理面板）",typeList:n?.STRING?[n.STRING]:["string"],isRequired:!1})]:[],helpString:"<div>打开 User 人设管理，或直接按名字切换当前 User。</div>"}))}catch(t){console.warn(`[${Y}] 注册斜杠命令跳过:`,t)}}async function ns(t){const e=String(t||"").trim();if(!e)return;const a=[`User Avatars/${encodeURIComponent(e)}`];try{const s=K();typeof s.getThumbnailUrl=="function"&&!o.personaThumbnailUnsupported&&a.push(s.getThumbnailUrl("persona",e))}catch{}await Promise.all(a.map(s=>fetch(s,{cache:"reload"}).catch(()=>{})))}function dr(){const t="__TAURITAVERN_HANDLE_BACK__";if(globalThis[t]?._stPwWrapped||!Fe()&&typeof globalThis[t]!="function")return;const e=typeof globalThis[t]=="function"?globalThis[t]:null,a=()=>Aa()?e?!!e():!1:za()?!0:e?!!e():!1;a._stPwWrapped=!0,a._stPwPrev=e,globalThis[t]=a,o.disposers.push(()=>{globalThis[t]===a&&(e?globalThis[t]=e:delete globalThis[t])})}async function is(){try{const t=K(),e=typeof t.getRequestHeaders=="function"?t.getRequestHeaders():{},a=await fetch("/api/extensions/discover",{method:"GET",headers:e});if(!a.ok)return{found:!1,isGlobal:!1};const s=await a.json();if(!Array.isArray(s))return{found:!1,isGlobal:!1};const n=s.find(r=>r?.name===_a||String(r?.name||"").endsWith(`/${Y}`));return{found:!!n,isGlobal:n?.type==="global"}}catch{return{found:!1,isGlobal:!1}}}async function pr({manual:t=!1}={}){if(o.isCheckingUpdate||o.isUpdatingExtension)return!1;if(!t){if(!X().autoCheckUpdate)return!1;try{globalThis.sessionStorage?.getItem(le)==="1"&&(o.updateAvailable=!0,D(),W());const s=Number(globalThis.sessionStorage?.getItem(De)||0);if(s>0&&Date.now()-s<ks)return o.updateAvailable}catch{}}o.isCheckingUpdate=!0,t&&(D(),W());const e=typeof AbortController<"u"?new AbortController:null,a=e?setTimeout(()=>e.abort(),12e3):null;try{const s=await is();o.updateScopeGlobal=s.isGlobal;const n=K(),r=typeof n.getRequestHeaders=="function"?n.getRequestHeaders():{"Content-Type":"application/json"},i=await fetch("/api/extensions/version",{method:"POST",headers:r,body:JSON.stringify({extensionName:Y,global:s.isGlobal}),...e?{signal:e.signal}:{}});if(!i.ok)return t&&globalThis.toastr?.warning?.("无法连接更新检查接口，请确认酒馆网络通畅或在扩展管理中查看"),!1;const l=await i.json();try{globalThis.sessionStorage?.setItem(De,String(Date.now()))}catch{}if(!l?.remoteUrl){o.updateAvailable=!1;try{globalThis.sessionStorage?.removeItem(le)}catch{}return t&&globalThis.toastr?.info?.("当前为本地文件夹拷贝安装（未绑定 Git 仓库），如需在线一键更新建议通过仓库链接安装"),!1}if(l.isUpToDate===!1){o.updateAvailable=!0,t&&(o.updateDismissedThisSession=!1);try{globalThis.sessionStorage?.setItem(le,"1")}catch{}return(t||!o.hasShownAutoUpdateToast)&&(o.hasShownAutoUpdateToast=!0,globalThis.toastr?.info?.("检测到新版本可更新！打开人设栏点顶部「一键更新」即可直接升级。","User 人设管理 · 发现新版本 ✨",{timeOut:8500,onclick:()=>{ae()}})),!0}o.updateAvailable=!1;try{globalThis.sessionStorage?.removeItem(le)}catch{}if(t){const c=l.currentCommitHash?` · ${String(l.currentCommitHash).slice(0,7)}`:"";globalThis.toastr?.success?.(`当前已是最新版本 (v${Ss}${c})`)}return!1}catch{return t&&globalThis.toastr?.warning?.("检查更新超时，请稍后再试或前往扩展管理手动更新"),!1}finally{a&&clearTimeout(a),o.isCheckingUpdate=!1,D(),W()}}async function ur(){if(o.isUpdatingExtension)return!1;o.isUpdatingExtension=!0,D(),W();try{const t=await is(),e=K(),a=typeof e.getRequestHeaders=="function"?e.getRequestHeaders():{"Content-Type":"application/json"},s=await fetch("/api/extensions/update",{method:"POST",headers:a,body:JSON.stringify({extensionName:Y,global:t.isGlobal})});if(!s.ok){const n=await s.text().catch(()=>"");return globalThis.toastr?.error?.(`自动更新未完成：${n||s.statusText}（可前往酒馆扩展管理中手动更新）`),!1}o.updateAvailable=!1,o.updateDismissedThisSession=!1;try{globalThis.sessionStorage?.removeItem(le),globalThis.sessionStorage?.setItem(De,String(Date.now()))}catch{}return await Promise.all(["index.js","style.css","manifest.json"].map(n=>fetch(`/scripts/extensions/${_a}/${n}`,{cache:"reload"}).catch(()=>{}))),o.isUpdatingExtension=!1,D(),W(),await St("更新已完成 ✨","User 人设管理已拉取最新版本并刷新缓存！现在立即重新加载页面使新功能生效吗？")?(R(),location.reload()):globalThis.toastr?.success?.("更新已完成，下次刷新页面后生效"),!0}catch(t){return globalThis.toastr?.error?.(`更新失败：${t?.message||t}`),!1}finally{o.isUpdatingExtension&&(o.isUpdatingExtension=!1,D(),W())}}async function ls(){if(o.initialized)return;o.initialized=!0,Ea(),await ka(),await gt(),await ft(),X(),me(),be(),cr(),Us(),ir(),Bt(),W(),ue(450),o.updateCheckTimerId&&clearTimeout(o.updateCheckTimerId),o.updateCheckTimerId=setTimeout(()=>{o.updateCheckTimerId=null},3200);const t=i=>{if(o.lastUserInteractionAt=Date.now(),i.key==="Escape"){if(Aa())return;za()&&i.stopPropagation()}};document.addEventListener("keydown",t),o.disposers.push(()=>document.removeEventListener("keydown",t));const e=()=>{o.lastUserInteractionAt=Date.now()};document.addEventListener("mousedown",e,{passive:!0}),document.addEventListener("touchstart",e,{passive:!0}),o.disposers.push(()=>{document.removeEventListener("mousedown",e),document.removeEventListener("touchstart",e)});const a=setInterval(()=>{try{if(document.hidden||Date.now()-o.lastUserInteractionAt>12e4)return;const i=K(),l=bt();if(!l)return;let c="",m="";if(i.groupId){const w=(Array.isArray(i.groups)?i.groups:[]).find(_=>String(_?.id)===String(i.groupId));if(!w)return;c=String(w.avatar_url||`group:${w.id}`).trim(),m=String(w.chat_id||i.chatId||(typeof i.getCurrentChatId=="function"?i.getCurrentChatId():"")||"active_group_chat").replace(/\.jsonl$/i,"").trim()}else{const w=i.characterId;if(w==null||Number(w)<0)return;const _=i.characters?.[w];if(!_?.avatar)return;c=String(_.avatar).trim(),m=String(_.chat||i.chatId||(typeof i.getCurrentChatId=="function"?i.getCurrentChatId():"")||"active_chat").replace(/\.jsonl$/i,"").trim()}if(!c||!m)return;const u=lt(l),b=`${c}::${m}`;u.usageStats.chats[b]?(u.usageStats.chats[b].durationMs=(Number(u.usageStats.chats[b].durationMs)||0)+15e3,u.usageStats.chats[b].lastActive=Date.now()):u.usageStats.extraLiveMs=(Number(u.usageStats.extraLiveMs)||0)+15e3,o.lastUsageDirty=!0}catch{}},15e3);o.disposers.push(()=>clearInterval(a));const s=()=>{document.hidden&&o.lastUsageDirty&&(o.lastUsageDirty=!1,R())};document.addEventListener("visibilitychange",s),o.disposers.push(()=>document.removeEventListener("visibilitychange",s));const n=i=>{const l=i.target;if(!(l instanceof HTMLInputElement)||l.id!=="avatar_upload_file"||!l.files||l.files.length===0)return;const c=document.querySelector("#avatar_upload_overwrite")?.value?.trim()||bt();for(const m of[700,2e3,4200])setTimeout(async()=>{const u=Date.now();c&&(o.avatarCacheBust.set(c,u),await ns(c));const b=bt();b&&(o.avatarCacheBust.set(b,u),b!==c&&await ns(b)),await ft(),D(),W()},m)};document.addEventListener("change",n,!0),o.disposers.push(()=>document.removeEventListener("change",n,!0));const r=document.querySelector("#persona-management-button > .drawer-toggle");if(r){const i=l=>{l?.target&&document.querySelector("#PersonaManagement")?.contains(l.target)||setTimeout(()=>{Wt(),ue(120)},30)};r.addEventListener("click",i),o.disposers.push(()=>r.removeEventListener("click",i))}try{const i=K(),{eventSource:l}=i,c=i.eventTypes||i.event_types;if(l&&c){const m=(w,_)=>{w&&(l.on(w,_),o.disposers.push(()=>l.removeListener?.(w,_)))},u=async()=>{await ka(),await gt(),dr(),await ft(),me(),be(),D(),Bt(),W(),ue(350)},b=()=>{o.lastUserInteractionAt=Date.now(),o.lastUsageDirty&&(o.lastUsageDirty=!1,R()),Bt(),W()};m(c.APP_READY,u),m(c.SETTINGS_LOADED_AFTER,u),m(c.EXTENSION_SETTINGS_LOADED,u),m(c.CHAT_LOADED,()=>{Bt(),W(),ue(300)}),m(c.CHAT_CHANGED,()=>{o.lastUsageDirty&&(o.lastUsageDirty=!1,R()),lr(),ue(300)}),m(c.MESSAGE_SENT,b),m(c.MESSAGE_RECEIVED,b),m(c.GENERATION_ENDED,b),m(c.SETTINGS_UPDATED,W),m(c.WORLDINFO_UPDATED,()=>{o.worldbookCache.clear(),W()}),m(c.PERSONA_CHANGED,()=>{Bt(),W()}),m(c.PERSONA_CREATED,async()=>{await ft(),D(),W()}),m(c.PERSONA_UPDATED,()=>{D(),W()}),m(c.PERSONA_RENAMED,()=>{D(),W()}),m(c.PERSONA_DELETED,async()=>{await ft(),D(),W()})}}catch(i){console.warn(`[${Y}] 事件订阅警告:`,i)}}async function mr(){await ls()}async function br(){for(o.updateCheckTimerId&&(clearTimeout(o.updateCheckTimerId),o.updateCheckTimerId=null),o.harvestTimerId&&(clearTimeout(o.harvestTimerId),o.harvestTimerId=null),o.autoStatsScanTimerId&&(clearTimeout(o.autoStatsScanTimerId),o.autoStatsScanTimerId=null),o.avatarCacheSaveTimer&&(clearTimeout(o.avatarCacheSaveTimer),o.avatarCacheSaveTimer=null);o.disposers.length;){const t=o.disposers.pop();try{t?.()}catch{}}se(),Es(),document.querySelector("#PersonaManagement")?.classList.remove("st-pw-harvesting-drawer"),Ee(document.querySelector("#PersonaManagement .persona_management_left_column")),document.querySelector("#st_pw_inline_left_panel")?.remove(),document.querySelector("#st_pw_group_member_modal")?.remove(),document.querySelector("#st_pw_chat_picker_modal")?.remove(),document.querySelector("#stm_pw_wardrobe_modal")?.remove(),document.querySelector("#st_pw_wb_inspector_modal")?.remove(),document.querySelector("#st_pw_preview_modal")?.remove(),document.querySelector("#st_pw_native_persona_helper")?.remove(),document.querySelector("#st_pw_topbar_btn")?.remove(),document.querySelector("#st_pw_wand_btn")?.remove(),document.querySelector("#st_persona_wardrobe_settings")?.remove(),document.querySelector("#st_pw_share_pack_file_input")?.remove(),o.worldbookCache.clear(),o.initialized=!1}async function wr(){o.worldbookCache.clear()}async function ua({backgroundHooks:t=!1}={}){o.initialized||(t?await ls():(Ea(),await gt(),await ft(),X(),me()))}async function hr(t,e={}){if(await ua({backgroundHooks:!1}),!t.isConnected)return;o.inlineOptions=e;const{initialAvatarId:a}=e;o.wardrobeDetailPage=!!a,a&&(o.savedModalDetailScrollTop=0,o.multiSelectMode=!1,o.multiSelectedIds.clear(),o.wardrobeDraft=null),o.wardrobeReorderParent=null,o.wardrobeListScrollers=[],o.wardrobeExpandedBlocks=new Set;const s=at(),n=bt();a?o.selectedAvatarId=a:(!o.selectedAvatarId||!s.some(i=>i.avatarId===o.selectedAvatarId))&&(o.selectedAvatarId=n||s[0]?.avatarId||null);let r=document.querySelector("#stm_pw_wardrobe_modal");r||(r=document.createElement("div"),r.id="stm_pw_wardrobe_modal"),r.className="st-pw-modal-backdrop stm-embedded-wardrobe",r.parentElement!==t&&(t.innerHTML="",t.appendChild(r)),Gt(r),xt(r),r.classList.remove("st-pw-hidden"),D(),qt({force:!0})}function fr(){const t=o.wardrobeDraft;return!!(t&&(t.desc!==t.saved.desc||t.note!==t.saved.note))}function gr(){o.editorResizeObserver?.disconnect(),o.editorResizeObserver=null,o.inlineOptions=null,o.wardrobeListScrollers=[],o.wardrobeDraft=null;const t=document.querySelector("#stm_pw_wardrobe_modal");t&&t.classList.contains("stm-embedded-wardrobe")&&(t.wardrobePopoverCleanup?.(),t.wardrobeCharacterPickerCleanup?.(),t.classList.add("st-pw-hidden"),t.remove())}async function vr(t=null){await ua({backgroundHooks:!1}),o.inlineOptions=null;const e=document.querySelector("#stm_pw_wardrobe_modal");e&&e.classList.contains("stm-embedded-wardrobe")&&(e.classList.remove("stm-embedded-wardrobe"),document.body.appendChild(e)),qe(t)}async function yr(t,e,a,s){typeof globalThis.PersonaWardrobe_interceptGeneration=="function"&&await globalThis.PersonaWardrobe_interceptGeneration(t,e,a,s)}export{na as clonePersonaVariant,ua as ensureBundledWardrobeInitialized,ia as exportPersonaSharePack,fr as hasInlineWardrobeDraft,Ha as importPersonaSharePackData,hr as mountInlineWardrobe,mr as onActivate,wr as onClean,br as onDisable,vr as openStandaloneWardrobeModal,yr as runBundledWardrobeInterceptor,gr as unmountInlineWardrobe};
