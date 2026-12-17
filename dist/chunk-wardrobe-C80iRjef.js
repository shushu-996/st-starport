import{c as ms,e as bs}from"./chunk-batchArchive-B4STMnfV.js";import{fS as ba,fT as hs,fU as ws,fV as fs,t as zt,fW as gs,fX as ha,fY as vs,fZ as wa,f_ as Xt,f$ as fa,g0 as ys,g1 as $s}from"./chunk-index-Bq1HXTbD.js";import{p as _s}from"./chunk-personaPack-ZEijYjIQ.js";function ga(t,e=[]){const a=new Set(t);return[...e.filter(s=>a.delete(s)),...a]}function Ss(t,e,a,s,n=""){if(e===a)return t;const r=c=>c.split("/")[0];if(n){const c=t.filter(b=>b!==n&&r(b)===n);if(!c.includes(e)||!c.includes(a))return t;const m=c.filter(b=>b!==e);m.splice(m.indexOf(a)+Number(s),0,e);let u=0;return t.map(b=>b!==n&&r(b)===n?m[u++]:b)}const i=new Map;for(const c of t){const m=r(c);i.has(m)||i.set(m,[]),i.get(m).push(c)}if(!i.has(e)||!i.has(a))return t;const l=[...i.keys()].filter(c=>c!==e);return l.splice(l.indexOf(a)+Number(s),0,e),l.flatMap(c=>i.get(c))}function ks(t){const e=t.slice(0,4096).replace(/<!--[^]*?(?:-->|$)|<(script|style)\b[^>]*>[^]*?(?:<\/\1\s*>|$)/gi," ").replace(/<\/?[\p{L}_][^<>]*>/gu," ").replace(/!?\[([^\]\n]*)\]\([^()\n]*\)/g,"$1").replace(/^[\t ]*(?:#{1,6}|[-*>])\s+|\*\*|__|~~|`/gm,"").replace(/\s+/g," ").trim(),a=Array.from(e);return a.length>64?a.slice(0,64).join("")+"…":e}const De=12*1024**2,va=64*1024**2,As=["image/png","image/jpeg","image/webp","image/gif"];function ya(t){const e=(a,s=0)=>a.every((n,r)=>t[s+r]===n);if(e([137,80,78,71,13,10,26,10]))return"image/png";if(e([255,216,255]))return"image/jpeg";if(e([71,73,70,56])&&(t[4]===55||t[4]===57)&&t[5]===97)return"image/gif";if(e([82,73,70,70])&&e([87,69,66,80],8))return"image/webp"}const $a=t=>({name:typeof t.name=="string"&&t.name?t.name.slice(0,300):"头像",...t.original===!0?{original:!0}:{},...typeof t.sourceHash=="string"?{sourceHash:t.sourceHash.slice(0,512)}:{}}),_a=t=>({enabled:t.enabled===!0,interval:ws(typeof t.interval=="number"?t.interval:1),mode:t.mode==="random"?"random":"ordered"});function Cs(t=fetch){const e=[],a=new Map;let s=0;return{assets:e,async add(n){if(!n.images.length)return;const r=[];for(const i of n.images){const l=ba(i.path);if(!l)throw new Error("轮换池中有无法读取的图片地址");let c=a.get(l);if(c===void 0){const m=await t(l,{mode:"same-origin",redirect:"error"});if(!m.ok)throw new Error(`读不到轮换图片「${i.name}」`);const u=await m.blob();if(u.size>De)throw new Error(`轮换图片「${i.name}」超过 12 MB`);const b=new Uint8Array(await u.arrayBuffer()),h=ya(b);if(!h)throw new Error(`轮换图片「${i.name}」不是支持的图片格式`);if(s+=Math.ceil(b.length/3)*4,s>va)throw new Error("轮换图片打包后超过 64 MB，请分批导出");c=e.push(`data:${h};base64,${hs(b)}`)-1,a.set(l,c)}r.push({asset:c,...$a({...i})})}return{..._a(n),images:r}}}}function Es(t){if(typeof t!="string"||t.length>De*4/3+80)return;const e=t.indexOf(","),a=As.find(n=>t.slice(0,e)===`data:${n};base64`);if(!a)return;const s=t.slice(e+1);if(!(!s||s.length%4!==0||/[^A-Za-z0-9+/=]/.test(s)))try{const n=atob(s);if(n.length>De)return;const r=Uint8Array.from(n,i=>i.charCodeAt(0));return ya(r)!==a?void 0:new File([r],"头像",{type:a})}catch{return}}function Is(t,e){const a=new Map;let s=0;async function n(r){const i=Array.isArray(t)?t[r]:null;if(typeof i!="string"||s+i.length>va)return;s+=i.length;const l=Es(i);if(l)try{return ba((await e(l)).path)}catch{return}}return async r=>{if(!r||typeof r!="object")return{skipped:0};const i=r;if(!Array.isArray(i.images))return{skipped:0};const l=[];for(const m of i.images){if(!m||typeof m!="object"||!Number.isSafeInteger(m.asset)||m.asset<0)continue;a.has(m.asset)||a.set(m.asset,n(m.asset));const u=await a.get(m.asset);u&&l.push({path:u,...$a(m)})}const c=i.images.length-l.length;return l.length?{rotation:{..._a(i),images:l},skipped:c}:{skipped:c}}}const tt="st-persona-wardrobe",Sa="third-party/st-persona-wardrobe",Ls="1.8.0",xs=900*1e3,We="st_pw_last_update_check_ts",le="st_pw_update_available_cache",Ts=new Set(["现代都市","西幻奇幻","赛博科幻","古风仙侠","无限流/规则","古风","现代","西幻","科幻","无限流"]),ka=Object.freeze({enabled:!0,enhanceNativePersonaPanel:!0,takeoverChatPersonaSelector:!0,showTopbarButton:!1,showWandButton:!0,autoSwitchOnCharacterChat:!0,autoGroupSameName:!1,excludedAutoSameNames:[],autoCheckUpdate:!0,scanDepth:5,sortBy:"default",viewMode:"standard",collapsedSections:[],collapsedRightBlocks:[],groups:[],profiles:{},avatarUrlCache:{}}),Fe=6,o={initialized:!1,disposers:[],activeFilter:"all",collapsedSections:new Set,hydratedCollapsedFromSettings:!1,expandedBoundCharsForAvatar:new Set,popupObserver:null,pendingNewChatPersonaChoice:null,lastLukerPromptedChatKey:"",batchAssignTarget:null,searchQuery:"",selectedAvatarId:null,multiSelectMode:!1,multiSelectedIds:new Set,lastMultiClickedAvatarId:"",expandedTraitIdx:null,showStatsDetail:!1,isScanningHistory:!1,scanProgressText:"",wardrobeScanProgress:null,hasCompletedAutoStatsScan:!1,autoStatsScanTimerId:null,cachedHostCharacters:[],lastUserInteractionAt:Date.now(),useRawNativeLeftList:!1,diskAvatarSet:null,diskAvatarFetched:!1,personaThumbnailUnsupported:!1,avatarCacheBust:new Map,resolvedExternalAvatars:new Map,whitePlaceholderIds:new Set,isHarvestingAvatars:!1,hasCompletedFullHarvestThisSession:!1,harvestTimerId:null,avatarCacheSaveTimer:null,_probeCanvas:null,lastLeftRenderedHtml:"",lastRightRenderedHtml:"",lastModalRenderedHtml:"",inlineOptions:null,savedInlineListScrollTop:0,desktopSidebarWidth:0,editorResizeObserver:null,savedModalListScrollTop:0,savedModalDetailScrollTop:0,lastUsageDirty:!1,lastExcludedOrphanCount:0,lastMergedDuplicateCount:0,worldbookCache:new Map,lastPromptInjectedSummary:[],minimizedReturnPill:null,updateAvailable:!1,updateDismissedThisSession:!1,updateScopeGlobal:!1,isCheckingUpdate:!1,isUpdatingExtension:!1,updateCheckTimerId:null,hasShownAutoUpdateToast:!1,hostPersonasModule:null,hostWorldInfoModule:null,hostPopupModule:null};function He(){return!!(globalThis.__TAURITAVERN__||globalThis.__TAURITAVERN_MAIN_READY__||globalThis.__TAURI_RUNNING__||globalThis.__TAURI__)}async function Aa(){const t=globalThis.__TAURITAVERN__?.ready??globalThis.__TAURITAVERN_MAIN_READY__;if(t&&typeof t.then=="function")try{await Promise.race([t,new Promise(e=>setTimeout(e,8e3))])}catch(e){console.warn(`[${tt}] 等待 TauriTavern 就绪返回告警:`,e)}}function D(){o.lastLeftRenderedHtml="",o.lastRightRenderedHtml="",o.lastModalRenderedHtml=""}async function ft(){try{const t=K(),e=typeof t.getRequestHeaders=="function"?{...t.getRequestHeaders({omitContentType:!0})}:{};delete e["Content-Type"],delete e["content-type"];const a=await fetch("/api/avatars/get",{method:"POST",headers:e});if(a.ok){const s=await a.json();if(Array.isArray(s))return o.diskAvatarSet=new Set(s.map(n=>String(n||"").trim()).filter(Boolean)),o.diskAvatarFetched=!0,o.diskAvatarSet}}catch(t){console.warn(`[${tt}] 读取 /api/avatars/get 跳过:`,t)}return o.diskAvatarSet}function K(){const t=globalThis.SillyTavern?.getContext?.();if(!t)throw new Error(`[${tt}] SillyTavern.getContext() 不可用`);return t}async function gt(){if(!o.hostPersonasModule)try{o.hostPersonasModule=await import("/scripts/personas.js")}catch{try{o.hostPersonasModule=await import("/scripts/personas.js")}catch{}}if(!o.hostWorldInfoModule)try{o.hostWorldInfoModule=await import("/scripts/world-info.js")}catch{try{o.hostWorldInfoModule=await import("/scripts/world-info.js")}catch{}}if(!o.hostPopupModule)try{o.hostPopupModule=await import("/scripts/popup.js")}catch{try{o.hostPopupModule=await import("/scripts/popup.js")}catch{}}}function P(t){const e=globalThis.SillyTavern?.libs?.DOMPurify;return e?.sanitize?e.sanitize(String(t??"")):String(t??"").replaceAll("&","&amp;").replaceAll("<","&lt;").replaceAll(">","&gt;").replaceAll('"',"&quot;").replaceAll("'","&#39;")}function v(t){return String(t??"").replaceAll("&","&amp;").replaceAll('"',"&quot;").replaceAll("'","&#39;").replaceAll("<","&lt;").replaceAll(">","&gt;")}function Ca(){if(document.querySelector("dialog[open]:not([closing])"))return!0;const t=document.querySelector("#dialogue_popup");return!!(t&&Ga(t))}async function ce(t,e="",{subtitle:a="",placeholder:s=""}={}){const n=v(t||""),r=a?v(a):null,i=String(e??"");try{const l=K(),c=l.Popup||o.hostPopupModule?.Popup;if(typeof c?.show?.input=="function"){const b=await c.show.input(n,r,i,{placeholder:s,rows:1});return b==null?null:String(b)}const m=l.callGenericPopup||o.hostPopupModule?.callGenericPopup,u=l.POPUP_TYPE?.INPUT??o.hostPopupModule?.POPUP_TYPE?.INPUT??2;if(typeof m=="function"){const b=r?`<h3>${n}</h3><div>${r}</div>`:n,h=await m(b,u,i,{placeholder:s,rows:1});return h===!1||h===null||h===void 0?null:String(h)}}catch(l){console.warn(`[${tt}] Popup.show.input 降级:`,l)}return!He()&&typeof window.prompt=="function"?window.prompt(a?`${t}
${a}`:t,i):null}async function _t(t,e=""){const a=v(t||""),s=e?v(e):null;try{const n=K(),r=n.Popup||o.hostPopupModule?.Popup;if(typeof r?.show?.confirm=="function")return!!await r.show.confirm(a,s);const i=n.callGenericPopup||o.hostPopupModule?.callGenericPopup,l=n.POPUP_TYPE?.CONFIRM??o.hostPopupModule?.POPUP_TYPE?.CONFIRM??1;if(typeof i=="function"){const c=s?`<h3>${a}</h3><div>${s}</div>`:a;return!!await i(c,l)}}catch(n){console.warn(`[${tt}] Popup.show.confirm 降级:`,n)}return!He()&&typeof window.confirm=="function"?window.confirm(e?`${t}
${e}`:t):!1}function X(){const t=K();t.extensionSettings[tt]||(t.extensionSettings[tt]=structuredClone(ka));const e=t.extensionSettings[tt];for(const[a,s]of Object.entries(ka))(!Object.hasOwn(e,a)||e[a]===void 0)&&(e[a]=structuredClone(s));if(Array.isArray(e.groups)||(e.groups=[]),Array.isArray(e.excludedAutoSameNames)||(e.excludedAutoSameNames=[]),e.autoGroupSameName=!!e.autoGroupSameName,Array.isArray(e.collapsedSections)||(e.collapsedSections=[]),Array.isArray(e.collapsedRightBlocks)||(e.collapsedRightBlocks=[]),["default","recent","duration","chats","fav","name"].includes(e.sortBy)||(e.sortBy="default"),["standard","compact","grid"].includes(e.viewMode)||(e.viewMode="standard"),o.hydratedCollapsedFromSettings||(o.collapsedSections=new Set(e.collapsedSections.map(a=>String(a||"").trim()).filter(Boolean)),o.hydratedCollapsedFromSettings=!0),(!e.profiles||typeof e.profiles!="object")&&(e.profiles={}),!e.avatarUrlCache||typeof e.avatarUrlCache!="object")e.avatarUrlCache={};else for(const[a,s]of Object.entries(e.avatarUrlCache))ht(s)&&delete e.avatarUrlCache[a];if(!e._cleanedLegacyPresetGroups){const a=new Set(Object.values(e.profiles).flatMap(s=>Array.isArray(s?.groups)?s.groups:[s?.group]).map(s=>String(s||"").trim()).filter(Boolean));e.groups=e.groups.filter(s=>!Ts.has(s)||a.has(s)),e._cleanedLegacyPresetGroups=!0}return e._migratedHideRedundantTopbar||(e.showTopbarButton=!1,e._migratedHideRedundantTopbar=!0),e._defaultCollapsedOtherCharsArchive||(e.collapsedSections.includes("other_chars_archive")||e.collapsedSections.push("other_chars_archive"),o.collapsedSections.add("other_chars_archive"),e._defaultCollapsedOtherCharsArchive=!0),e}function R(){try{K().saveSettingsDebounced?.()}catch(t){console.warn(`[${tt}] saveSettingsDebounced 失败:`,t)}}const Ps=["--st-pw-base-tint","--st-pw-chat-tint","--st-pw-text","--st-pw-em","--st-pw-accent","--st-pw-dialog-bg","--st-pw-card-bg","--st-pw-card-inner-bg","--st-pw-header-bg","--st-pw-parent-header-bg","--st-pw-subfolder-bg","--st-pw-input-bg","--st-pw-pill-bg","--st-pw-pill-active-bg","--st-pw-btn-bg","--st-pw-hover-bg","--st-pw-selected-bg","--st-pw-badge-bg","--st-pw-border","--st-pw-border-subtle","--st-pw-border-strong","--st-pw-shadow"];function Ea(t){const e=String(t||"").trim();if(!e||e==="transparent"||e==="none")return null;const a=e.match(/^rgba?\(\s*([\d.]+)\s*[, ]\s*([\d.]+)\s*[, ]\s*([\d.]+)(?:\s*[,/]\s*([\d.]+%?))?\s*\)$/i);if(a){const n=Math.max(0,Math.min(255,Math.round(Number(a[1])||0))),r=Math.max(0,Math.min(255,Math.round(Number(a[2])||0))),i=Math.max(0,Math.min(255,Math.round(Number(a[3])||0)));let l=1;if(a[4]!==void 0){const c=String(a[4]).trim();l=c.endsWith("%")?parseFloat(c)/100:parseFloat(c),Number.isNaN(l)&&(l=1)}return{r:n,g:r,b:i,a:Math.max(0,Math.min(1,l))}}const s=e.match(/^#([0-9a-f]{3,8})$/i);if(s){const n=s[1];if(n.length===3||n.length===4){const r=parseInt(n[0]+n[0],16),i=parseInt(n[1]+n[1],16),l=parseInt(n[2]+n[2],16),c=n.length===4?parseInt(n[3]+n[3],16)/255:1;return{r,g:i,b:l,a:c}}if(n.length===6||n.length===8){const r=parseInt(n.slice(0,2),16),i=parseInt(n.slice(2,4),16),l=parseInt(n.slice(4,6),16),c=n.length===8?parseInt(n.slice(6,8),16)/255:1;return{r,g:i,b:l,a:c}}}return null}function de(t){if(!t)return .15;const e=a=>{const s=a/255;return s<=.03928?s/12.92:Math.pow((s+.055)/1.055,2.4)};return .2126*e(t.r)+.7152*e(t.g)+.0722*e(t.b)}function z(t,e,a=.5,s=1){const n=Math.max(0,Math.min(1,a)),r=1-n,i=Math.round(t.r*n+e.r*r),l=Math.round(t.g*n+e.g*r),c=Math.round(t.b*n+e.b*r);return s>=.999?`rgb(${i}, ${l}, ${c})`:`rgba(${i}, ${l}, ${c}, ${Number(s.toFixed(3))})`}function Ae(){try{let t=function(d,p,w){const k=`${p}|${Object.values(w).join("|")}`;if(k!==x){x=k,d.getAttribute("data-st-pw-theme")!==p&&d.setAttribute("data-st-pw-theme",p);for(const[T,q]of Object.entries(w))d.style.getPropertyValue(T)!==q&&d.style.setProperty(T,q)}};const e=document.documentElement;if(!e)return;const a=getComputedStyle(e),s=document.body?getComputedStyle(document.body):a,n=document.querySelector("#PersonaManagement")||document.querySelector(".drawer-content")||document.body,r=n?getComputedStyle(n):s;let i=null;try{i=K()?.powerUserSettings||globalThis.power_user||null}catch{i=globalThis.power_user||null}const l=(...d)=>{for(const p of d){const w=Ea(p);if(w&&w.a>.04)return w}return null},c=l(a.getPropertyValue("--SmartThemeBlurTintColor"),i?.blur_tint_color,r?.backgroundColor,a.getPropertyValue("--SmartThemeChatTintColor"),i?.chat_tint_color,s?.backgroundColor)||{r:28,g:30,b:38,a:.95},m=l(a.getPropertyValue("--SmartThemeChatTintColor"),i?.chat_tint_color,c)||c,u=l(a.getPropertyValue("--SmartThemeBodyColor"),i?.main_text_color,r?.color,s?.color)||{r:230,g:233,b:240,a:1},b=l(a.getPropertyValue("--SmartThemeEmColor"),i?.italics_text_color,u)||u,h=l(a.getPropertyValue("--SmartThemeQuoteColor"),i?.quote_text_color,a.getPropertyValue("--SmartThemeUnderlinedColor"),i?.underlined_text_color,a.getPropertyValue("--SmartThemeEmColor"),i?.italics_text_color)||{r:96,g:165,b:250,a:1},$=de(c),g=de(m),C=de(u),_=$>.48||g>.52||C<.36,A=document.querySelector("#PersonaManagement select.text_pole:not(.st-pw-sort-select)")||document.querySelector("#persona_connections_filter")||document.querySelector("select.text_pole"),E=A?Ea(getComputedStyle(A).backgroundColor):null,f={r:255,g:255,b:255},S={r:30,g:41,b:59},y=h;let x="";if(_){const d=$>.42?c:{r:236,g:240,b:246},p=g>.45?m:d,w=de(y)>.85?{r:Math.max(55,Math.min(165,d.r-75)),g:Math.max(70,Math.min(175,d.g-65)),b:Math.max(95,Math.min(195,d.b-45))}:y,k=E&&E.a>.15&&de(E)>.55?z(E,f,.7,.94):z(f,p,.88,.94);t(e,"light",{"--st-pw-base-tint":z(d,f,.78,.96),"--st-pw-chat-tint":z(p,f,.82,.95),"--st-pw-text":z(u,S,.85,1),"--st-pw-em":z(b,w,.7,1),"--st-pw-accent":z(w,S,.88,1),"--st-pw-dialog-bg":z(d,f,.65,.97),"--st-pw-card-bg":z(f,d,.72,.86),"--st-pw-card-inner-bg":z(f,p,.82,.88),"--st-pw-header-bg":z(f,w,.84,.88),"--st-pw-parent-header-bg":z(f,w,.77,.92),"--st-pw-subfolder-bg":z(f,d,.8,.88),"--st-pw-input-bg":k,"--st-pw-pill-bg":z(f,w,.89,.88),"--st-pw-pill-active-bg":z(f,w,.73,.96),"--st-pw-btn-bg":z(f,d,.78,.9),"--st-pw-hover-bg":z(f,w,.82,.92),"--st-pw-selected-bg":z(f,w,.76,.95),"--st-pw-badge-bg":z(f,w,.83,.85),"--st-pw-border":z(w,u,.62,.25),"--st-pw-border-subtle":z(w,u,.55,.16),"--st-pw-border-strong":z(w,u,.75,.52),"--st-pw-shadow":"0 10px 30px rgba(15, 23, 42, 0.14)"})}else t(e,"dark",{"--st-pw-base-tint":z(c,y,.92,.96),"--st-pw-chat-tint":z(m,y,.92,.94),"--st-pw-text":z(u,f,.92,1),"--st-pw-em":z(b,y,.78,1),"--st-pw-accent":z(y,f,.9,1),"--st-pw-dialog-bg":z(c,y,.91,.97),"--st-pw-card-bg":z(m,y,.88,.72),"--st-pw-card-inner-bg":z(c,y,.92,.58),"--st-pw-header-bg":z(c,y,.82,.82),"--st-pw-parent-header-bg":z(c,y,.75,.88),"--st-pw-subfolder-bg":z(m,y,.9,.68),"--st-pw-input-bg":z(c,y,.92,.78),"--st-pw-pill-bg":z(m,y,.86,.76),"--st-pw-pill-active-bg":z(c,y,.68,.9),"--st-pw-btn-bg":z(m,y,.86,.78),"--st-pw-hover-bg":z(c,y,.76,.84),"--st-pw-selected-bg":z(c,y,.72,.88),"--st-pw-badge-bg":z(c,y,.74,.65),"--st-pw-border":z(y,f,.65,.24),"--st-pw-border-subtle":z(y,f,.55,.15),"--st-pw-border-strong":z(y,f,.8,.56),"--st-pw-shadow":"0 12px 38px rgba(0, 0, 0, 0.58)"})}catch(t){console.warn(`[${tt}] 同步宿主主题配色跳过:`,t)}}function qs(){try{lastAppliedPaletteSig="";const t=document.documentElement;if(!t)return;t.removeAttribute("data-st-pw-theme");for(const e of Ps)t.style.removeProperty(e)}catch{}}function Ia(){Ae();let t=0;const e=()=>{t||(t=window.setTimeout(()=>{t=0,Ae()},180))},a=new MutationObserver(e);document.documentElement&&a.observe(document.documentElement,{attributes:!0,attributeFilter:["class","data-theme"]}),document.body&&a.observe(document.body,{attributes:!0,attributeFilter:["class"]}),o.disposers.push(()=>{t&&clearTimeout(t),a.disconnect()})}function Lt(t){const e=String(t??"").trim();if(!e)return"";const a=e.split("/").map(s=>s.trim()).filter(Boolean);return a.length===0?"":a.length===1?a[0]:`${a[0]}/${a.slice(1).join("·")}`}function ot(t){const e=Lt(t),a=e.indexOf("/");return a>0&&a<e.length-1?{fullName:e,parent:e.slice(0,a),child:e.slice(a+1),isSubgroup:!0}:{fullName:e,parent:e,child:"",isSubgroup:!1}}function Zt(t){const e=new Map;for(const n of t){const r=ot(n.name);r.isSubgroup&&e.set(r.parent,(e.get(r.parent)||0)+1)}const a=[],s=new Map;for(const n of t){const r=ot(n.name),i=(e.get(r.parent)||0)>0;if(!r.isSubgroup&&!i){a.push({kind:"leaf",key:n.name,sectionId:n.id,group:n,uniqueCount:n.members.length});continue}let l=s.get(r.parent);l||(l={kind:"parent",key:r.parent,parentName:r.parent,sectionId:`gparent:${r.parent}`,directGroup:null,children:[],uniqueMemberIds:new Set,uniqueCount:0},s.set(r.parent,l),a.push(l));for(const c of n.members)l.uniqueMemberIds.add(c.avatarId);l.uniqueCount=l.uniqueMemberIds.size,r.isSubgroup?l.children.push({childName:r.child,group:n}):l.directGroup=n}return a}function Ms(t){const e=[],a=new Set,s=n=>{const r=ot(n);!r.parent||a.has(r.parent)||(a.add(r.parent),e.push(r.parent))};for(const n of t?.groups||[])s(n);for(const n of Object.values(t?.profiles||{}))for(const r of nt(n))s(r);return e}function Be(t){if(!(t instanceof Map)||t.size===0)return!1;const e=X(),a=r=>t.has(r)?t.get(r):r,s=[],n=new Set;for(const r of e.groups||[]){const i=Lt(a(r));i&&!n.has(i)&&(n.add(i),s.push(i))}for(const r of t.values()){const i=Lt(r);i&&!n.has(i)&&(n.add(i),s.push(i))}e.groups=s;for(const r of Object.values(e.profiles||{})){if(!r||typeof r!="object")continue;const i=nt(r);i.some(l=>t.has(l))&&Ot(r,i.map(a))}if(o.activeFilter.startsWith("group:")){const r=o.activeFilter.slice(6);if(t.has(r)){const i=Lt(t.get(r)),l=ot(r),c=ot(i);!l.isSubgroup&&c.isSubgroup?o.activeFilter=`gparent:${c.parent}`:i&&(o.activeFilter=`group:${i}`)}}for(const r of t.values()){const i=ot(r);i.isSubgroup&&o.collapsedSections.delete(`gparent:${i.parent}`),i.fullName&&o.collapsedSections.delete(`group:${i.fullName}`)}return!0}function La(t,e=""){const a=[],s=new Set,n=r=>{const i=Lt(r);!i||s.has(i)||(s.add(i),a.push(i))};if(Array.isArray(t))for(const r of t)n(r);else typeof e=="string"&&e.trim()&&n(e);return a}function nt(t){return!t||typeof t!="object"?[]:La(t.groups,t.group)}function Ot(t,e){if(!t||typeof t!="object")return[];const a=La(Array.isArray(e)?e:[e]);return t.groups=a,t.group=a[0]||"",a}function ze(t,e){const a=String(e??"").trim();return a?nt(t).includes(a):!1}function Yt(t,e){const a=String(e??"").trim();if(!a||!t)return nt(t);const s=nt(t);return s.includes(a)||s.push(a),Ot(t,s)}function pe(t,e){const a=String(e??"").trim();if(!a||!t)return nt(t);const s=nt(t).filter(n=>n!==a);return Ot(t,s)}function xa(t,{excludeGroup:e="",maxVisible:a=1}={}){const s=nt(t),n=e?s.filter(c=>c!==e):s;if(n.length===0)return"";const r=n.slice(0,a),i=n.length-r.length,l=e?"也在:":"";return r.map(c=>`<span class="st-pw-tiny-tag" title="所属分组：${v(s.join(" / "))}">${l}${P(c)}</span>`).join("")+(i>0?`<span class="st-pw-tiny-tag" title="所属分组：${v(s.join(" / "))}">+${i}组</span>`:"")}function lt(t){const e=X();e.profiles[t]||(e.profiles[t]={favorite:!1,group:"",groups:[],tags:[],boundCharacters:[],note:"",extraWorldbooks:[],traits:[],presets:[],activePresetId:"",lastUsedAt:0,usageStats:{chats:{},extraLiveMs:0}});const a=e.profiles[t];return typeof a.favorite!="boolean"&&(a.favorite=!1),typeof a.group!="string"&&(a.group=""),Ot(a,Array.isArray(a.groups)?a.groups:a.group?[a.group]:[]),Array.isArray(a.tags)||(a.tags=[]),Array.isArray(a.boundCharacters)||(a.boundCharacters=[]),typeof a.note!="string"&&(a.note=""),Array.isArray(a.extraWorldbooks)||(a.extraWorldbooks=[]),Array.isArray(a.traits)||(a.traits=[]),Array.isArray(a.presets)||(a.presets=[]),typeof a.activePresetId!="string"&&(a.activePresetId=""),typeof a.lastUsedAt!="number"&&(a.lastUsedAt=0),(!a.usageStats||typeof a.usageStats!="object")&&(a.usageStats={chats:{},extraLiveMs:0}),(!a.usageStats.chats||typeof a.usageStats.chats!="object")&&(a.usageStats.chats={}),typeof a.usageStats.extraLiveMs!="number"&&(a.usageStats.extraLiveMs=0),a}function Ge(t){const e=Math.max(0,Number(t)||0);return e<=0?"0分":e<6e4?"<1分":e<36e5?`${Math.round(e/6e4)}分`:`${(e/36e5).toFixed(1).replace(/\.0$/,"")}h`}function Ve(t){const e=Math.max(0,Number(t)||0);if(e<=0)return"0 分";if(e<6e4)return`${Math.max(1,Math.round(e/1e3))} 秒`;const a=Math.floor(e/6e4);if(a<60){const r=Math.round(e%6e4/1e3);return r>0?`${a} 分 ${r} 秒`:`${a} 分钟`}const s=Math.floor(a/60),n=a%60;return n>0?`${s} 小时 ${n} 分`:`${s} 小时`}function kt(t){const e=lt(t),a=Object.values(e.usageStats?.chats||{}).filter(u=>u&&typeof u=="object"&&u.charName),s=new Map;let n=0,r=0,i=0,l=Math.max(0,Number(e.usageStats?.extraLiveMs)||0),c=0;for(const u of a){n++;const b=Math.max(0,Number(u.userMsgs)||0),h=Math.max(0,Number(u.aiMsgs)||0),$=Math.max(0,Number(u.durationMs)||0),g=Math.max(0,Number(u.lastChatAt)||0);r+=b,i+=h,l+=$,g>c&&(c=g);const C=String(u.charName).trim().toLowerCase();s.has(C)||s.set(C,{charName:u.charName,charAvatar:u.charAvatar||"",chatCount:0,userMsgs:0,aiMsgs:0,durationMs:0,lastChatAt:0});const _=s.get(C);_.chatCount++,_.userMsgs+=b,_.aiMsgs+=h,_.durationMs+=$,g>_.lastChatAt&&(_.lastChatAt=g)}const m=[...s.values()].sort((u,b)=>b.durationMs-u.durationMs||b.chatCount-u.chatCount);return{charCount:m.length,chatCount:n,userMsgs:r,aiMsgs:i,totalMsgs:r+i,durationMs:l,lastChatAt:c,byCharacter:m}}function vt(){try{const t=X();t.collapsedSections=[...o.collapsedSections],R()}catch{}}function Rt(t){try{const e=X();return Array.isArray(e.collapsedRightBlocks)&&e.collapsedRightBlocks.includes(t)}catch{return!1}}function Ns(t){if(!t)return;const e=X();Array.isArray(e.collapsedRightBlocks)||(e.collapsedRightBlocks=[]);const a=e.collapsedRightBlocks.indexOf(t);a!==-1?e.collapsedRightBlocks.splice(a,1):e.collapsedRightBlocks.push(t),R(),D()}function dt(t,e="default"){if(!Array.isArray(t)||t.length<=1||!e||e==="default")return t;const a=new Map,s=n=>(a.has(n.avatarId)||a.set(n.avatarId,kt(n.avatarId)),a.get(n.avatarId));return[...t].sort((n,r)=>{if(e==="fav"){const i=!!n.meta?.favorite,l=!!r.meta?.favorite;if(i!==l)return i?-1:1}else if(e==="recent"){const i=s(n),l=s(r),c=Math.max(Number(n.meta?.lastUsedAt)||0,i.lastChatAt||0,n.isActive?1:0),m=Math.max(Number(r.meta?.lastUsedAt)||0,l.lastChatAt||0,r.isActive?1:0);if(m!==c)return m-c}else if(e==="duration"){const i=s(n),l=s(r);if(l.durationMs!==i.durationMs)return l.durationMs-i.durationMs;if(l.chatCount!==i.chatCount)return l.chatCount-i.chatCount}else if(e==="chats"){const i=s(n),l=s(r);if(l.chatCount!==i.chatCount)return l.chatCount-i.chatCount;if(l.charCount!==i.charCount)return l.charCount-i.charCount;if(l.durationMs!==i.durationMs)return l.durationMs-i.durationMs}else if(e==="name")return String(n.name||"").localeCompare(String(r.name||""),"zh-CN",{numeric:!0,sensitivity:"base"});return 0})}function Ce(t,e=!1){const a=[...new Set((t.groups||[]).map(n=>Lt(n)).filter(Boolean))];for(const n of Object.values(t.profiles||{}))for(const r of nt(n))r&&!a.includes(r)&&a.push(r);if(!e)return a;const{customGroups:s}=Wt(et());return ga([...new Set([...a,...s.map(n=>n.name)])],Array.isArray(t.wardrobeGroupOrder)?t.wardrobeGroupOrder:[])}function Ke(t,e){const a=new Set(Ce(t));t.groups=e.filter(s=>a.has(s)),t.wardrobeGroupOrder=e,D(),R(),W()}function Us(t,e){const a=Lt(t);if(!a)return;const s=X(),n=Ce(s,!0),r=ot(a);if(r.isSubgroup){const i=[];for(let m=0;m<n.length;m++){const u=ot(n[m]);u.isSubgroup&&u.parent===r.parent&&i.push(m)}const l=i.findIndex(m=>n[m]===a);if(l===-1)return;const c=i.map(m=>n[m]);if(e==="top"&&l>0)c.splice(l,1),c.unshift(a);else if(e==="up"&&l>0)[c[l-1],c[l]]=[c[l],c[l-1]];else if(e==="down"&&l<c.length-1)[c[l+1],c[l]]=[c[l],c[l+1]];else return;i.forEach((m,u)=>{n[m]=c[u]}),Ke(s,n);return}Ta(a,e)}function Ta(t,e){const a=String(t||"").trim();if(!a)return;const s=X(),n=Ce(s,!0),r=[],i=new Map;for(const c of n){const m=ot(c).parent;let u=i.get(m);u||(u={key:m,items:[]},i.set(m,u),r.push(u)),u.items.push(c)}const l=r.findIndex(c=>c.key===a);if(l!==-1){if(e==="top"&&l>0){const[c]=r.splice(l,1);r.unshift(c)}else if(e==="up"&&l>0)[r[l-1],r[l]]=[r[l],r[l-1]];else if(e==="down"&&l<r.length-1)[r[l+1],r[l]]=[r[l],r[l+1]];else return;Ke(s,r.flatMap(c=>c.items))}}const Pa=new Set(["","unused","system","assistant","{{user}}","<user>"]);function Qe(t){if(t==null||t==="")return 0;if(typeof t=="number"&&Number.isFinite(t)&&t>0)return t<1e11?Math.round(t*1e3):t;const e=String(t).trim();if(!e)return 0;if(/^\d{10,13}$/.test(e)){const i=Number(e);if(Number.isFinite(i)&&i>0)return i<1e11?i*1e3:i}const a=Date.parse(e);if(Number.isFinite(a)&&a>0)return a;const s=e.replace(/(\d)(am|pm)\b/i,"$1 $2");if(s!==e){const i=Date.parse(s);if(Number.isFinite(i)&&i>0)return i}const n=e.match(/(\d{4})[-/](\d{1,2})[-/](\d{1,2})\s*@?\s*(\d{1,2})h\s*(\d{1,2})m(?:\s*(\d{1,2})s)?/i);if(n)return new Date(Number(n[1]),Number(n[2])-1,Number(n[3]),Number(n[4]),Number(n[5]),Number(n[6]||0)).getTime();const r=e.match(/(\d{4})年(\d{1,2})月(\d{1,2})日\s*(\d{1,2}):(\d{1,2})(?::(\d{1,2}))?/);return r?new Date(Number(r[1]),Number(r[2])-1,Number(r[3]),Number(r[4]),Number(r[5]),Number(r[6]||0)).getTime():0}function Je(t){let e=String(t||"").trim();if(!e)return"";e=e.replace(/\\/g,"/");const a=e.lastIndexOf("/");a!==-1&&(e=e.slice(a+1));const s=e.indexOf("?");s!==-1&&(e=e.slice(0,s));const n=e.indexOf("#");return n!==-1&&(e=e.slice(0,n)),e.trim()}function js(t){if(!t||typeof t=="boolean")return"";const e=String(t).trim();if(!e)return"";const a=e.toLowerCase();if(a==="false"||a==="true"||a==="null"||a==="undefined"||a==="unused")return"";if(e.includes("?"))try{const r=new URL(e,globalThis.location?.origin&&globalThis.location.origin!=="null"?globalThis.location.origin:"http://127.0.0.1/"),i=r.searchParams.get("file")||r.searchParams.get("avatar")||"";if(i.trim())return Je(i)}catch{}let s=e;try{s=decodeURIComponent(e)}catch{}const n=Je(s);return!n||n.toLowerCase()==="thumbnail"?"":n}function Os(t,e,a,s){const n=js(t)||Je(t);if(!n)return"";if(e.has(n))return n;const r=n.toLowerCase();if(a.has(r))return a.get(r);const i=r.replace(/\.(png|webp|jpg|jpeg|gif|avif)$/i,"");return i&&s.has(i)?s.get(i):""}function Xe({charName:t,charAvatar:e,chatId:a,headerObj:s,messages:n,allPersonas:r,fallbackAvatarId:i="",unattributedUserFallbackId:l=""}){if(!t||!a||!Array.isArray(n)||n.length===0)return!1;const c=new Map(r.map(U=>[U.avatarId,U])),m=new Map(r.map(U=>[U.avatarId.toLowerCase(),U.avatarId])),u=new Map;for(const U of r){const F=U.avatarId.toLowerCase().replace(/\.(png|webp|jpg|jpeg|gif|avif)$/i,"");F&&!u.has(F)&&u.set(F,U.avatarId)}const b=U=>Os(U,c,m,u),h=U=>{const F=String(U||"").trim().toLowerCase();if(!F||Pa.has(F))return null;let G=r.filter(Z=>Z.name.trim().toLowerCase()===F);return G.length===0&&(G=r.filter(Z=>Z.title&&Z.title.trim().toLowerCase()===F)),G.length===0?null:G.length===1?G[0].avatarId:(G.find(Z=>Z.meta.boundCharacters.some(B=>B.toLowerCase()===t.toLowerCase()))||G[0]).avatarId},$=b(i),g=b(l),C=s?.chat_metadata||{};let _="";const A=b(C?.luker_last_user_persona?.avatar),E=b(C?.persona||C?.user_avatar||C?.tainted_persona);A?_=A:E?_=E:C?.luker_last_user_persona?.name?_=h(C.luker_last_user_persona.name)||"":s?.user_name&&!Pa.has(String(s.user_name).trim().toLowerCase())&&(_=h(s.user_name)||"");const f=[];let S=0,y=0,x=0,d=0;const p=new Map;for(const U of n){if(!U||typeof U!="object"||U.is_system)continue;const F=Qe(U.send_date??U.timestamp??U.date);F>0&&(f.push(F),F>d&&(d=F));const G=Qe(U.gen_started??U.extra?.gen_started),Z=Qe(U.gen_finished??U.extra?.gen_finished);if(G>0&&Z>G&&Z-G<6e5&&(S+=Z-G),U.is_user){y++;let B=b(U.force_avatar)||b(U.extra?.persona||U.persona);!B&&U.name&&(B=h(U.name)||""),B||(B=_||$),B||(String(U.name||"").trim().toLowerCase()==="user"&&c.has("user-default.png")?B="user-default.png":g&&(B=g)),B&&c.has(B)&&p.set(B,(p.get(B)||0)+1)}else x++}if(p.size===0){const U=_||$;U&&c.has(U)&&(y>0||x>0)&&p.set(U,y)}if(p.size===0)return!1;f.sort((U,F)=>U-F);let w=0;if(f.length>=2){for(let U=1;U<f.length;U++){const F=f[U]-f[U-1];F>0&&(w+=F<=10*6e4?F:9e4)}w+=45e3}else(y>0||x>0)&&(w=y*6e4+x*2e4);const k=Math.max(w,S),T=Math.max(1,[...p.values()].reduce((U,F)=>U+F,0)),q=`${e||t}::${a}`;let N=!1;for(const[U,F]of p.entries()){const G=p.size===1?1:Math.max(.1,F/T),Z=lt(U),B=Z.usageStats.chats[q],I=Math.round(k*G),O=Math.round(x*G),H=Math.max(B?.durationMs||0,I),Q=d||B?.lastChatAt||Date.now();(!B||B.userMsgs!==F||B.aiMsgs!==O||H-(B.durationMs||0)>=3e4||B.charName!==t)&&(N=!0),Z.usageStats.chats[q]={charName:t,charAvatar:e||"",chatId:a,userMsgs:F,aiMsgs:O,durationMs:H,lastChatAt:Q}}return N}function qa(t){if(Array.isArray(t))return t;if(t&&typeof t=="object"){if(Array.isArray(t.messages))return t.messages;if(Array.isArray(t.chat))return t.chat}return[]}function Gt(){try{const t=K(),e=Array.isArray(t.chat)?t.chat:[];if(e.length===0)return;let a="",s="",n="";if(t.groupId){const m=(Array.isArray(t.groups)?t.groups:[]).find(b=>String(b?.id)===String(t.groupId));if(!m)return;const u=String(m.name||m.id||"").trim();if(!u)return;a=`${u} (群聊)`,s=String(m.avatar_url||`group:${m.id}`).trim(),n=String(m.chat_id||t.chatId||(typeof t.getCurrentChatId=="function"?t.getCurrentChatId():"")||"").replace(/\.jsonl$/i,"").trim()}else{const m=At();if(!m?.name)return;const u=(Array.isArray(t.characters)?t.characters:[])[m.index];a=m.name,s=m.avatar,n=String(t.chatId||u?.chat||(typeof t.getCurrentChatId=="function"?t.getCurrentChatId():"")||"").replace(/\.jsonl$/i,"").trim()}if(!n)return;const r=et();if(r.length===0)return;const i=bt(),l=t.powerUserSettings||globalThis.power_user||{},c=i||l.default_persona||r[0]?.avatarId||"";Xe({charName:a,charAvatar:s,chatId:n,headerObj:{user_name:t.name1,chat_metadata:t.chatMetadata||globalThis.chat_metadata||{}},messages:e,allPersonas:r,fallbackAvatarId:i,unattributedUserFallbackId:c})&&(D(),R())}catch(t){console.warn(`[${tt}] 记录当前聊天统计跳过:`,t)}}function Ze(t=document.querySelector("#stm_pw_wardrobe_modal")){const e=t?.querySelector(".st-pw-scan-status");if(!e)return;const a=o.wardrobeScanProgress;e.hidden=!a,e.querySelector("[data-pw-scan-label]").textContent=a?.name?`正在扫描统计 · ${a.name}`:"正在扫描统计",e.querySelector("[data-pw-scan-count]").textContent=a?.total?`${a.current} / ${a.total}`:"";const s=e.querySelector("progress");a?.total?(s.max=a.total,s.value=a.current):s.removeAttribute("value"),t.querySelector(".st-pw-home-scan-btn").disabled=o.isScanningHistory,t.querySelector(".st-pw-scan-indicator").hidden=!a}function Ye(t,e,a){o.wardrobeScanProgress={current:t,total:e,name:a},Ze()}async function Ma({silent:t=!1}={}){if(!o.isScanningHistory){o.isScanningHistory=!0,t||(o.scanProgressText="准备扫描…",Ye(0,0,""),D(),W());try{await ft();const e=K(),a=typeof e.getRequestHeaders=="function"?e.getRequestHeaders():{"Content-Type":"application/json"};let s=Array.isArray(e.characters)?e.characters:[];if(s.length>0)o.cachedHostCharacters=s;else try{const h=await fetch("/api/characters/all",{method:"POST",headers:a,body:JSON.stringify({})});if(h.ok){const $=await h.json();Array.isArray($)&&$.length>0&&(s=$,o.cachedHostCharacters=$)}}catch{}const n=Array.isArray(e.groups)?e.groups:[],r=et(),i=e.powerUserSettings||globalThis.power_user||{},l=bt(),c=i.default_persona||l||(r.length===1?r[0].avatarId:"");let m=0,u=0;const b=s.length+n.length;for(let h=0;h<s.length;h++){const $=s[h],g=String($?.name||"").trim(),C=String($?.avatar||"").trim();if(!g||!C)continue;t||(o.scanProgressText=`扫描中 (${h+1}/${b})：${g}`,Ye(h+1,b,g),Ht({forceRight:!0}));let _=[];try{const S=await fetch("/api/characters/chats",{method:"POST",headers:a,body:JSON.stringify({avatar_url:C,ch_name:g,metadata:!0})});if(S.ok){const y=await S.json();_=Array.isArray(y)?y:Object.values(y||{})}}catch{}if(!Array.isArray(_)||_.length===0)continue;let A=!1;const E=r.filter(S=>S.meta.boundCharacters.some(y=>y.toLowerCase()===g.toLowerCase())),f=E.length===1?E[0].avatarId:"";for(const S of _){const y=String(S?.file_name||S?.file_id||"").trim();if(!y)continue;const x=y.replace(/\.jsonl$/i,"");try{const d=await fetch("/api/chats/get",{method:"POST",headers:a,body:JSON.stringify({ch_name:g,file_name:x,avatar_url:C,allow_not_found:!0})});if(!d.ok)continue;const p=qa(await d.json());if(!Array.isArray(p)||p.length===0)continue;const w=p[0],k=w&&typeof w=="object"&&!Object.hasOwn(w,"mes")&&(Object.hasOwn(w,"user_name")||Object.hasOwn(w,"chat_metadata")),T=k?{...w,chat_metadata:{...S?.chat_metadata||{},...w.chat_metadata||{}}}:{chat_metadata:S?.chat_metadata||{}},q=k?p.slice(1):p;if(q.length===0)continue;Xe({charName:g,charAvatar:C,chatId:x,headerObj:T,messages:q,allPersonas:r,fallbackAvatarId:f,unattributedUserFallbackId:f||c})&&(u++,A=!0)}catch{}}A&&m++}for(let h=0;h<n.length;h++){const $=n[h],g=String($?.name||$?.id||"").trim();if(!g)continue;const C=`${g} (群聊)`;t||Ye(s.length+h+1,b,C);const _=String($?.avatar_url||`group:${$.id}`).trim(),A=new Set;if($?.chat_id&&A.add(String($.chat_id).replace(/\.jsonl$/i,"").trim()),Array.isArray($?.chats))for(const y of $.chats){const x=String(y||"").replace(/\.jsonl$/i,"").trim();x&&A.add(x)}if(A.size===0)continue;const E=r.filter(y=>y.meta.boundCharacters.some(x=>x.toLowerCase()===g.toLowerCase())),f=E.length===1?E[0].avatarId:"";let S=!1;for(const y of A)try{const x=await fetch("/api/chats/group/get",{method:"POST",headers:a,body:JSON.stringify({id:y,allow_not_found:!0})});if(!x.ok)continue;const d=qa(await x.json());if(!Array.isArray(d)||d.length===0)continue;const p=d[0],w=p&&typeof p=="object"&&!Object.hasOwn(p,"mes")&&(Object.hasOwn(p,"user_name")||Object.hasOwn(p,"chat_metadata")),k=w?p:{chat_metadata:{}},T=w?d.slice(1):d;if(T.length===0)continue;Xe({charName:C,charAvatar:_,chatId:y,headerObj:k,messages:T,allPersonas:r,fallbackAvatarId:f,unattributedUserFallbackId:f||c})&&(u++,S=!0)}catch{}S&&m++}if(Gt(),s.length>0||n.length>0){const h=X();h._autoScannedStatsVersion=2}R(),t||globalThis.toastr?.success?.(`历史统计回溯完成：共扫描识别 ${m} 个角色/群聊、${u} 个聊天档`)}catch(e){console.error(`[${tt}] 历史聊天扫描异常:`,e),t||globalThis.toastr?.error?.(`扫描出错：${e.message}`)}finally{o.isScanningHistory=!1,o.scanProgressText="",o.wardrobeScanProgress=null,Ze(),D(),W()}}}function ue(t=500){if(!(o.isScanningHistory||o.hasCompletedAutoStatsScan)){if(X()._autoScannedStatsVersion===2){o.hasCompletedAutoStatsScan=!0;return}o.autoStatsScanTimerId||(o.autoStatsScanTimerId=setTimeout(async()=>{if(o.autoStatsScanTimerId=null,!(o.isScanningHistory||o.hasCompletedAutoStatsScan))try{o.hasCompletedAutoStatsScan=!0,await Ma({silent:!0})}catch{}},t))}}function te(){try{const t=K(),e=Array.isArray(t.characters)&&t.characters.length>0?t.characters:o.cachedHostCharacters,a=t.characterId!==void 0&&t.characterId!==null?Number(t.characterId):-1,s=n=>n?typeof t.getThumbnailUrl=="function"?t.getThumbnailUrl("avatar",n):`/characters/${encodeURIComponent(n)}`:"";return e.map((n,r)=>({index:r,name:String(n?.name||"").trim(),avatar:String(n?.avatar||"").trim(),avatarUrl:s(n?.avatar),isCurrent:r===a&&Array.isArray(t.characters)&&t.characters.length>0})).filter(n=>n.name)}catch{return[]}}function At(){return te().find(t=>t.isCurrent)||null}function ta(){const t=new Set;try{const a=K();if(typeof a.getWorldInfoNames=="function")for(const s of a.getWorldInfoNames())typeof s=="string"&&s.trim()&&t.add(s.trim())}catch{}if(Array.isArray(o.hostWorldInfoModule?.world_names))for(const a of o.hostWorldInfoModule.world_names)typeof a=="string"&&a.trim()&&t.add(a.trim());if(Array.isArray(globalThis.world_names))for(const a of globalThis.world_names)typeof a=="string"&&a.trim()&&t.add(a.trim());const e=["#world_editor_select option","#persona_description_lorebook option","#character_world option"];for(const a of e)document.querySelectorAll(a).forEach(s=>{const n=(s.textContent||"").trim(),r=(s.value||"").trim();n&&!n.startsWith("---")&&!n.startsWith("Select")&&!n.includes("None")&&!n.includes("无")&&r!==""&&t.add(n)});return[...t].sort((a,s)=>a.localeCompare(s,"zh-CN"))}function bt(){if(typeof o.hostPersonasModule?.user_avatar=="string"&&o.hostPersonasModule.user_avatar.trim())return o.hostPersonasModule.user_avatar.trim();if(typeof globalThis.user_avatar=="string"&&globalThis.user_avatar.trim())return globalThis.user_avatar.trim();const t=document.querySelector("#user_avatar_block .avatar-container.selected[data-avatar-id]");if(t)return t.getAttribute("data-avatar-id")||"";try{const e=K(),a=e.powerUserSettings||globalThis.power_user;if(a?.chat_metadata?.persona)return a.chat_metadata.persona;if(e.chatMetadata?.persona)return e.chatMetadata.persona;if(a?.personas&&typeof a.personas=="object"){const s=Object.entries(a.personas),n=s.find(([i,l])=>{const c=a.persona_descriptions?.[i]?.description??"";return l===e.name1&&c===(a.persona_description??"")});if(n)return n[0];const r=s.find(([i,l])=>l===e.name1);if(r)return r[0]}if(a?.default_persona)return a.default_persona}catch{}return""}function Rs(){if(!o.personaThumbnailUnsupported)try{const t=document.querySelector("#user_avatar_block .avatar-container[data-avatar-id] img[src]")?.getAttribute("src")||"";t&&t.includes("User Avatars/")&&!t.includes("thumbnail")&&(o.personaThumbnailUnsupported=!0)}catch{}}function Ct(t){const e=String(t||"").trim();if(!e)return"img/ai4.png";const a=o.avatarCacheBust.get(e);return`User Avatars/${encodeURIComponent(e)}${a?`?t=${a}`:""}`}function Na(t){const e=String(t||"").trim();if(!e||e==="none")return"";const a=e.match(/url\((['"]?)(.*?)\1\)/i)?.[2]?.trim()||"";return ht(a)?"":a}function ht(t){const e=String(t||"").trim();return!!(!e||e.includes("R0lGODlhAQAB")||e.includes("R0lGODdhAQAB")||e.includes("iVBORw0KGgoAAAANSUhEUgAAAAEAAAAB")||e.startsWith("data:image/")&&e.length<240||e==="about:blank")}function ea(t){if(!t||typeof t.getAttribute!="function")return"";for(const e of["data-src","data-lazy-src","data-original","data-url","data-echo","data- lazy"]){const a=String(t.getAttribute(e)||"").trim();if(a&&!ht(a))return a}return""}function Ua(t){if(typeof t!="string")return!1;const e=t.trim();return!e||e.length>2e6||ht(e)?!1:e.startsWith("https://")||e.startsWith("http://")||e.startsWith("data:image/")||e.startsWith("blob:")||e.startsWith("/user/images/")||e.startsWith("user/images/")||e.startsWith("/assets/")||e.startsWith("assets/")?!0:/\.(png|webp|jpg|jpeg|gif|avif|svg)(\?.*)?$/i.test(e)}function Dt(t,e){const a=String(t||"").trim();if(!a||ht(a)||a.endsWith("img/ai4.png")||a==="img/ai4.png")return!1;if(a.startsWith("blob:")||a.startsWith("data:image/"))return!0;const s=String(e||"").trim(),n=encodeURIComponent(s);try{const r=new URL(a,globalThis.location?.href||"http://127.0.0.1/");if(!(!globalThis.location?.origin||globalThis.location.origin==="null"||r.origin===globalThis.location.origin))return!0;const i=r.pathname||"";if(i.endsWith("/thumbnail")&&r.searchParams.get("type")==="persona"){const l=r.searchParams.get("file")||"";return!!(s&&l&&l!==s)}return i.includes("/User%20Avatars/")||i.includes("/User Avatars/")?!!(s&&!i.endsWith(`/${n}`)&&!i.endsWith(`/${s}`)):!0}catch{return!a.includes("thumbnail?type=persona")&&!a.includes(`User Avatars/${n}`)&&!a.includes(`User Avatars/${s}`)}}function Ds(t){const e=String(t||"").trim();return!e||e.startsWith("blob:")||ht(e)?!1:e.startsWith("data:image/")?e.length<=48e3:!0}function Ws(){o.avatarCacheSaveTimer&&clearTimeout(o.avatarCacheSaveTimer),o.avatarCacheSaveTimer=setTimeout(()=>{o.avatarCacheSaveTimer=null,R()},1500)}function ee(t,e){const a=String(t||"").trim(),s=String(e||"").trim();if(!a||!s||ht(s))return!1;const n=o.resolvedExternalAvatars.get(a);o.resolvedExternalAvatars.set(a,s),o.whitePlaceholderIds.delete(a);try{const r=X();Ds(s)&&r.avatarUrlCache[a]!==s&&(r.avatarUrlCache[a]=s,Ws())}catch{}if(n!==s){try{const r=globalThis.CSS?.escape?globalThis.CSS.escape(a):a.replaceAll('"','\\"');document.querySelectorAll(`#st_pw_inline_left_panel img[data-avatar-id="${r}"], #stm_pw_wardrobe_modal img[data-avatar-id="${r}"], #st_pw_native_persona_helper img[data-avatar-id="${r}"]`).forEach(i=>{i.getAttribute("src")!==s&&(i.dataset.triedExt="1",i.classList.remove("st-pw-placeholder-pending"),i.setAttribute("src",s))})}catch{}return!0}return!1}function me(){let t=0;try{const e=K(),a=e.powerUserSettings||globalThis.power_user||{},s=a.personas&&typeof a.personas=="object"?a.personas:{},n=a.persona_descriptions&&typeof a.persona_descriptions=="object"?a.persona_descriptions:{},r=new Set([...Object.keys(s),...Object.keys(n),...o.diskAvatarSet instanceof Set?[...o.diskAvatarSet]:[]]);if(r.size===0)return 0;const i=m=>{if(Ua(m))return m.trim();if(m&&typeof m=="object"&&!Array.isArray(m)){for(const u of["avatarUrl","avatar_url","cloudAvatar","cloud_avatar","customAvatar","custom_avatar","url","src","image","img","icon"])if(Ua(m[u]))return m[u].trim()}return""};for(const m of r){const u=n[m];if(!u||typeof u!="object")continue;const b=i(u);b&&Dt(b,m)&&ee(m,b)&&t++}const l=(m,u=0)=>{if(!m||typeof m!="object"||u>3)return;if(Array.isArray(m)){if(m.length>2e3)return;for(const h of m){if(!h||typeof h!="object")continue;const $=String(h.avatarId||h.avatar||h.id||h.key||h.file||"").trim();if($&&r.has($)){const g=i(h);g&&Dt(g,$)&&ee($,g)&&t++}}return}const b=Object.entries(m);if(!(b.length>3e3))for(const[h,$]of b){if(r.has(h)){const g=i($);if(g&&Dt(g,h)){ee(h,g)&&t++;continue}}$&&typeof $=="object"&&l($,u+1)}},c=e.extensionSettings||{};for(const[m,u]of Object.entries(c))m===tt||!u||typeof u!="object"||l(u,0);if(typeof globalThis.localStorage<"u")for(let m=0;m<globalThis.localStorage.length;m++){const u=globalThis.localStorage.key(m)||"";if(!/avatar|persona|tuchuang|cloud|img|pic|图床|头像|人设/i.test(u)||u.includes(tt))continue;const b=globalThis.localStorage.getItem(u)||"";if(!(!b||b.length>2e6||b[0]!=="{"&&b[0]!=="["))try{l(JSON.parse(b),0)}catch{}}}catch{}return t}function ja(t){try{if(!(t instanceof HTMLImageElement)||!t.complete)return!1;const e=t.naturalWidth||0,a=t.naturalHeight||0;if(e===0||a===0)return!1;if(e<=4&&a<=4)return!0;if(!o._probeCanvas&&typeof document.createElement=="function"){const h=document.createElement("canvas");typeof h.getContext=="function"&&(h.width=6,h.height=6,o._probeCanvas=h)}const s=o._probeCanvas?.getContext?.("2d",{willReadFrequently:!0});if(!s)return!1;s.clearRect(0,0,6,6),s.drawImage(t,0,0,6,6);const n=s.getImageData(0,0,6,6).data;let r=255,i=0,l=255,c=0,m=255,u=0,b=255;for(let h=0;h<n.length;h+=4){const $=n[h],g=n[h+1],C=n[h+2],_=n[h+3];$<r&&(r=$),$>i&&(i=$),g<l&&(l=g),g>c&&(c=g),C<m&&(m=C),C>u&&(u=C),_<b&&(b=_)}return b===0&&i===0&&c===0&&u===0||b>=240&&r>=235&&l>=235&&m>=235&&i-r<=6&&c-l<=6&&u-m<=6}catch{return!1}}function be(){let t=0;try{const e=document.querySelector("#user_avatar_block");if(!e)return 0;e.querySelectorAll(".avatar-container[data-avatar-id]").forEach(a=>{const s=a.getAttribute("data-avatar-id")?.trim();if(!s)return;const n=a.querySelector(".avatar"),r=a.querySelectorAll("img");for(const i of r){const l=ea(i),c=[l,i.getAttribute("src"),i.currentSrc];for(const u of c){const b=String(u||"").trim();if(!(!b||ht(b))&&Dt(b,s)){ee(s,b)&&t++;return}}const m=String(l||i.currentSrc||i.getAttribute("src")||"").trim();if(m&&!ht(m)&&o.whitePlaceholderIds.has(s)&&(l||i.complete&&i.naturalWidth>4&&!ja(i))){o.whitePlaceholderIds.delete(s),o.avatarCacheBust.set(s,Date.now()),ee(s,`${m}${m.includes("?")?"&":"?"}t=${Date.now()}`),t++;return}}for(const i of[n,a]){if(!i)continue;const l=Na(i.style?.backgroundImage);if(l&&Dt(l,s)){ee(s,l)&&t++;return}}})}catch{}return t}function Ee(t){t&&(t.classList?.remove?.("st-pw-left-taken","st-pw-harvesting-col"),Array.from(t.children||[]).forEach(e=>{!e||!e.style||e.dataset?.stPwHiddenNative==="1"&&(delete e.dataset.stPwHiddenNative,e.style.removeProperty?.("display"),e.style.removeProperty?.("position"),e.style.removeProperty?.("left"),e.style.removeProperty?.("top"),e.style.removeProperty?.("width"),e.style.removeProperty?.("height"),e.style.removeProperty?.("overflow"),e.style.removeProperty?.("opacity"),e.style.removeProperty?.("pointer-events"),e.style.removeProperty?.("clip-path"),e.style.removeProperty?.("z-index"))}))}function aa(t){if(t){if(!X().enhanceNativePersonaPanel||o.useRawNativeLeftList){Ee(t);return}t.classList?.add?.("st-pw-left-taken"),o.isHarvestingAvatars?t.classList?.add?.("st-pw-harvesting-col"):t.classList?.remove?.("st-pw-harvesting-col"),Array.from(t.children||[]).forEach(e=>{!e||!e.style||e.id==="st_pw_inline_left_panel"||e.id==="form_upload_avatar"||(e.dataset&&(e.dataset.stPwHiddenNative="1"),o.isHarvestingAvatars&&e.id==="user_avatar_block"?(e.style.removeProperty?.("display"),e.style.setProperty?.("position","fixed","important"),e.style.setProperty?.("left","0","important"),e.style.setProperty?.("top","0","important"),e.style.setProperty?.("width","1px","important"),e.style.setProperty?.("height","1px","important"),e.style.setProperty?.("overflow","hidden","important"),e.style.setProperty?.("opacity","0.0001","important"),e.style.setProperty?.("pointer-events","none","important"),e.style.setProperty?.("clip-path","inset(50%)","important"),e.style.setProperty?.("z-index","-9999","important")):e.style.setProperty?.("display","none","important"))})}}async function sa({manual:t=!1}={}){if(me(),be(),o.isHarvestingAvatars||!t&&o.hasCompletedFullHarvestThisSession&&o.whitePlaceholderIds.size===0)return;o.isHarvestingAvatars=!0,o.hasCompletedFullHarvestThisSession=!0;const e=o.resolvedExternalAvatars.size,a=document.querySelector("#PersonaManagement"),s=document.querySelector("#PersonaManagement .persona_management_left_column"),n=!!(a&&a.classList.contains("closedDrawer"));n&&a.classList.add("st-pw-harvesting-drawer"),aa(s);try{await gt();const r=K().accountStorage||globalThis.localStorage,i="Personas_PerPage",l=r?.getItem?.(i)??null;if(!o.useRawNativeLeftList&&typeof o.hostPersonasModule?.getUserAvatars=="function")try{r?.setItem?.(i,"1000"),await o.hostPersonasModule.getUserAvatars(!0,bt())}catch(c){console.warn(`[${tt}] 唤醒原生 getUserAvatars 采集跳过:`,c)}finally{l!=null?r?.setItem?.(i,String(l)):r?.removeItem?.(i)}for(const c of[120,450,1100,2400])await new Promise(m=>setTimeout(m,c)),me(),be()}finally{n&&a&&a.classList.remove("st-pw-harvesting-drawer"),o.isHarvestingAvatars=!1,aa(s)}if(t){const r=Math.max(0,o.resolvedExternalAvatars.size-e);D(),W(),globalThis.toastr?.success?.(r>0?`已同步捕获 ${r} 个云端/美化头像（共缓存 ${o.resolvedExternalAvatars.size} 个）`:"已同步刷新人设与头像列表")}}function ra(t=220){o.isHarvestingAvatars||o.hasCompletedFullHarvestThisSession||o.harvestTimerId||(o.harvestTimerId=setTimeout(()=>{o.harvestTimerId=null,sa({manual:!1})},t))}function Fs(){if(typeof MutationObserver>"u")return;const t=document.querySelector("#PersonaManagement");if(!t)return;let e=null;const a=()=>{e&&clearTimeout(e),e=setTimeout(()=>{e=null,be()>0&&!o.hasCompletedFullHarvestThisSession&&ra(180)},80)},s=new MutationObserver(n=>{let r=!1,i=!1;const l=document.querySelector("#user_avatar_block");for(const c of n)c.target===t&&c.attributeName==="class"?t.classList.contains("openDrawer")&&(r=!0):l&&(c.target===l||l.contains(c.target))&&(i=!0);r?(Ht(),a()):i&&a()});s.observe(t,{attributes:!0,attributeFilter:["class","src","style","data-src","data-lazy-src"],childList:!0,subtree:!0}),o.disposers.push(()=>{e&&clearTimeout(e),s.disconnect()})}function Ie(t){const e=String(t||"").trim();if(!e)return"img/ai4.png";Rs();const a=o.avatarCacheBust.get(e);if(!a){const s=o.resolvedExternalAvatars.get(e);if(s&&!ht(s))return s;try{const n=globalThis.CSS?.escape?globalThis.CSS.escape(e):e.replaceAll('"','\\"'),r=document.querySelector(`#user_avatar_block .avatar-container[data-avatar-id="${n}"]`);if(r){const i=r.querySelector("img"),l=ea(i);if(l)return Dt(l,e)&&o.resolvedExternalAvatars.set(e,l),l;const c=i?.getAttribute("src")?.trim()||"";if(c&&!ht(c))return Dt(c,e)&&o.resolvedExternalAvatars.set(e,c),c;const m=Na(r.querySelector(".avatar")?.style?.backgroundImage||r.style?.backgroundImage);if(m&&Dt(m,e))return o.resolvedExternalAvatars.set(e,m),m}}catch{}try{const n=X().avatarUrlCache?.[e];if(n&&!ht(n))return n}catch{}}if(!o.personaThumbnailUnsupported)try{const s=K();if(typeof s.getThumbnailUrl=="function"){const n=s.getThumbnailUrl("persona",e);return a?`${n}${n.includes("?")?"&":"?"}t=${a}`:n}}catch{}return Ct(e)}function xt(t){!t||t.dataset.avatarErrBound==="1"||(t.dataset.avatarErrBound="1",t.addEventListener("load",e=>{const a=e.target;if(!(a instanceof HTMLImageElement))return;const s=a.getAttribute("data-avatar-id");if(!s)return;const n=a.getAttribute("src")||"";if(n.endsWith("img/ai4.png")){a.classList.remove("st-pw-placeholder-pending");return}if(ht(n)){const r=ea(a)||a.getAttribute("data-real-src")||"";if(r&&!ht(r)&&!a.dataset.restoredRealSrc){a.dataset.restoredRealSrc="1",a.classList.remove("b-lazy","lazyload"),a.classList.add("b-loaded","loaded"),a.setAttribute("data-loaded","true"),a.setAttribute("src",r);return}}if(ja(a)){const r=o.resolvedExternalAvatars.get(s)||X().avatarUrlCache?.[s]||"";if(r&&r!==n&&!a.dataset.triedExt){a.dataset.triedExt="1",a.setAttribute("src",r);return}const i=a.getAttribute("data-fallback-src")||Ct(s);if(!a.dataset.triedDirect&&n!==i&&n.includes("thumbnail")){a.dataset.triedDirect="1",a.setAttribute("src",i);return}a.classList.add("st-pw-placeholder-pending"),o.whitePlaceholderIds.add(s),ra(150)}else a.classList.remove("st-pw-placeholder-pending"),o.whitePlaceholderIds.delete(s)},!0),t.addEventListener("error",e=>{const a=e.target;if(!(a instanceof HTMLImageElement))return;const s=a.getAttribute("data-avatar-id");if(!s)return;const n=a.getAttribute("src")||"",r=a.getAttribute("data-fallback-src")||Ct(s);try{const i=X();i.avatarUrlCache?.[s]===n&&(delete i.avatarUrlCache[s],o.resolvedExternalAvatars.delete(s),o.hasCompletedFullHarvestThisSession=!1,ra(250))}catch{}if(!a.dataset.triedDirect&&n!==r){a.dataset.triedDirect="1",n.includes("thumbnail")&&n.includes("persona")&&(o.personaThumbnailUnsupported=!0,document.querySelectorAll("img[data-avatar-id][data-fallback-src]").forEach(i=>{const l=i.getAttribute("src")||"",c=i.getAttribute("data-fallback-src")||"";i!==a&&!i.dataset.triedDirect&&c&&l.includes("thumbnail")&&l.includes("persona")&&(i.dataset.triedDirect="1",i.setAttribute("src",c))})),a.setAttribute("src",r);return}a.dataset.triedDefault||(a.dataset.triedDefault="1",a.classList.remove("st-pw-placeholder-pending"),a.setAttribute("src","img/ai4.png"))},!0))}async function oa({targetAvatarId:t=""}={}){if(t){const a=document.querySelector("#avatar_upload_overwrite"),s=document.querySelector("#avatar_upload_file");if(a&&s){a.value=t,s.click();return}bt()!==t&&await fe(t,{allowChatAutoLock:!1});const n=document.querySelector("#persona_set_image_button");if(n){n.click();return}return}const e=document.querySelector("#user_avatar_block .avatar_upload");if(e)e.click();else{const a=document.querySelector("#avatar_upload_overwrite");a&&(a.value=""),document.querySelector("#avatar_upload_file")?.click()}}function he(t){if(!t||typeof t!="object")return[];if(typeof o.hostPersonasModule?.getDedicatedPersonaEntriesFromCharacter=="function")try{const a=o.hostPersonasModule.getDedicatedPersonaEntriesFromCharacter(t);if(Array.isArray(a))return a}catch{}const e=t?.data?.extensions?.luker?.dedicated_personas;if(Array.isArray(e))return e;if(typeof t?.json_data=="string"&&t.json_data.trim())try{const a=JSON.parse(t.json_data)?.data?.extensions?.luker?.dedicated_personas;if(Array.isArray(a))return a}catch{}return[]}function et(){let t=null;try{t=K()}catch{}const e=t?.powerUserSettings||globalThis.power_user||{},a=e.personas&&typeof e.personas=="object"?e.personas:{},s=e.persona_descriptions&&typeof e.persona_descriptions=="object"?e.persona_descriptions:{},n=Array.isArray(t?.characters)&&t.characters.length>0?t.characters:o.cachedHostCharacters,r=te(),i=new Map(r.map(A=>[A.avatar,A])),l=new Map(r.map(A=>[A.name.toLowerCase(),A])),c=Array.isArray(t?.groups)?t.groups:[],m=new Map(c.map(A=>[String(A.id),String(A.name||A.id)])),u=bt(),b=new Map,h=o.diskAvatarFetched&&o.diskAvatarSet instanceof Set&&o.diskAvatarSet.size>0;let $=0,g=0;for(const[A,E]of Object.entries(a)){const f=String(A||"").trim();if(!f)continue;const S=f===u;if(h&&!o.diskAvatarSet.has(f)&&!S){$++;continue}const y=s[f]||{},x=String(y.lorebook||S&&e.persona_description_lorebook||""),d=Array.isArray(y.connections)?y.connections:[];b.set(f,{avatarId:f,name:String(E||f),description:String(y.description??(S?e.persona_description??"":"")),lorebook:x,position:y.position,depth:y.depth,role:y.role,title:String(y.title??""),connections:d,lukerDedicatedChars:[],isLukerCharacterOnly:!1,avatarUrl:Ie(f),isActive:S})}const C=(A,E,f)=>{if(b.has(A))return b.get(A);const S=String(E||"").trim().toLowerCase(),y=String(f||"").trim();if(!S)return null;for(const x of b.values())if(x.name.trim().toLowerCase()===S&&x.description.trim()===y)return x;for(const x of b.values())if(x.name.trim().toLowerCase()===S&&(!y||!x.description.trim()))return x;return null};for(const A of n){const E=String(A?.name||"").trim(),f=String(A?.avatar||"").trim();if(!E)continue;const S=he(A);for(const y of S){const x=String(y?.avatar||"").trim(),d=String(y?.name||x).trim();if(!x&&!d)continue;const p=String(y?.description??""),w=!!(x&&x===u),k=C(x,d,p);if(k)k.avatarId!==x&&g++,k.lukerDedicatedChars.includes(E)||k.lukerDedicatedChars.push(E),!k.description&&p&&(k.description=p),!k.lorebook&&y.lorebook&&(k.lorebook=String(y.lorebook)),w&&(k.isActive=!0);else{const T=x||`luker_dedicated__${E}__${d}.png`;if(h&&x&&!o.diskAvatarSet.has(x)&&!p.trim()&&!w){$++;continue}b.set(T,{avatarId:T,name:d||T,description:String(p||(w?e.persona_description??"":"")),lorebook:String(y.lorebook||w&&e.persona_description_lorebook||""),position:y.position,depth:y.depth,role:y.role,title:String(y.title??""),connections:[],lukerDedicatedChars:[E],lukerCharacterAvatars:f?[f]:[],isLukerCharacterOnly:!0,avatarUrl:Ie(T),isActive:w})}}}if(o.lastExcludedOrphanCount=$,o.lastMergedDuplicateCount=g,document.querySelectorAll("#user_avatar_block .avatar-container[data-avatar-id]").forEach(A=>{const E=A.getAttribute("data-avatar-id");if(!E)return;const f=A.querySelector(".ch_name")?.textContent?.trim()||A.getAttribute("title")||E,S=A.querySelector(".ch_description")?.textContent?.trim()||"",y=Ie(E),x=A.classList.contains("selected")||E===u,d=s[E]||{};if(!b.has(E))b.set(E,{avatarId:E,name:f,description:String(d.description??S),lorebook:String(d.lorebook??""),title:String(d.title??""),connections:Array.isArray(d.connections)?d.connections:[],lukerDedicatedChars:[],isLukerCharacterOnly:!1,avatarUrl:y,isActive:x});else{const p=b.get(E);x&&(p.isActive=!0),y&&(p.avatarUrl=y)}}),!(typeof o.hostPersonasModule?.getDedicatedPersonaEntriesFromCharacter=="function"||typeof o.hostPersonasModule?.setCharacterDedicatedPersonaEntries=="function")&&h){for(const A of o.diskAvatarSet)if(!b.has(A)){const E=s[A]||{},f=A==="user-default.png"||A===u&&t?.name1?String(t?.name1||"User"):A.replace(/\.(png|webp|jpg|jpeg|gif)$/i,"");b.set(A,{avatarId:A,name:String(a[A]||f),description:String(E.description??(A===u?e.persona_description??"":"")),lorebook:String(E.lorebook??(A===u?e.persona_description_lorebook??"":"")),title:String(E.title??""),connections:Array.isArray(E.connections)?E.connections:[],lukerDedicatedChars:[],isLukerCharacterOnly:!1,avatarUrl:Ie(A),isActive:A===u})}}const _=[...b.values()];for(const A of _){const E=lt(A.avatarId),f=new Set(E.boundCharacters.filter(Boolean));for(const S of A.lukerDedicatedChars||[])S&&f.add(S);for(const S of A.connections)if(S?.id){if(S.type==="character"){const y=i.get(S.id)?.name||String(S.id).replace(/\.(png|webp|jpg|jpeg)$/i,"");y&&f.add(y)}else if(S.type==="group"){const y=m.get(String(S.id));y&&f.add(y)}}E.boundCharacters=[...f],A.meta=E,A.resolvedChars=E.boundCharacters.map(S=>{const y=l.get(S.toLowerCase());return{name:S,avatar:y?.avatar||"",avatarUrl:y?.avatarUrl||"",isCurrent:!!y?.isCurrent}})}return _}function na(t){return Lt(String(t||"").replaceAll("/","·"))}function Le(t){const e=new Map;for(const a of t||[]){const s=na(a?.name);if(!s)continue;const n=s.toLowerCase();e.has(n)||e.set(n,{name:s,keyLower:n,members:[]}),e.get(n).members.push(a)}return[...e.values()].filter(a=>a.members.length>=2).sort((a,s)=>s.members.length!==a.members.length?s.members.length-a.members.length:a.name.localeCompare(s.name,"zh-CN"))}function Hs(t){const e=X(),a=Array.isArray(t)?t:et(),s=Le(a);if(s.length===0)return{groupCount:0,memberCount:0};const n=[...new Set(e.groups.filter(Boolean))];let r=0,i=0;for(const l of s){const c=n.find(u=>{const b=ot(u);return u.toLowerCase()===l.keyLower||b.isSubgroup&&b.child.toLowerCase()===l.keyLower})||l.name;e.groups.includes(c)||e.groups.push(c),Array.isArray(e.excludedAutoSameNames)&&(e.excludedAutoSameNames=e.excludedAutoSameNames.filter(u=>String(u||"").trim().toLowerCase()!==l.keyLower));for(const u of l.members)Yt(lt(u.avatarId),c),i++;o.collapsedSections.delete(`group:${c}`);const m=ot(c);m.isSubgroup&&o.collapsedSections.delete(`gparent:${m.parent}`),r++}return vt(),D(),R(),{groupCount:r,memberCount:i}}function Wt(t){const e=X(),a=te(),s=new Map(a.map(g=>[g.name.toLowerCase(),g])),n=At(),r=new Map;for(const g of t)for(const C of g.meta.boundCharacters){const _=String(C||"").trim();if(!_)continue;const A=_.toLowerCase();if(!r.has(A)){const E=s.get(A);r.set(A,{id:`char:${_}`,type:"character",name:E?.name||_,avatarUrl:E?.avatarUrl||"",isCurrentChar:!!(n&&n.name.toLowerCase()===A),members:[]})}r.get(A).members.push(g)}const i=[...r.values()].sort((g,C)=>g.isCurrentChar!==C.isCurrentChar?g.isCurrentChar?-1:1:C.members.length!==g.members.length?C.members.length-g.members.length:g.name.localeCompare(C.name,"zh-CN")),l=new Set(e.groups.filter(Boolean));for(const g of t)for(const C of nt(g.meta))l.add(C);const c=Le(t),m=new Map,u=new Map;if(e.autoGroupSameName&&c.length>0){const g=new Set((e.excludedAutoSameNames||[]).map(_=>String(_||"").trim().toLowerCase())),C=[...l];for(const _ of c){const A=C.find(E=>{const f=ot(E);return E.toLowerCase()===_.keyLower||f.isSubgroup&&f.child.toLowerCase()===_.keyLower});A?(m.set(_.keyLower,A),u.set(A,{bucket:_,isAutoOnly:!1})):g.has(_.keyLower)||(l.add(_.name),m.set(_.keyLower,_.name),u.set(_.name,{bucket:_,isAutoOnly:!0}))}}const b=new Set,h=ga([...l],Array.isArray(e.wardrobeGroupOrder)?e.wardrobeGroupOrder:[]).map(g=>{const C=u.get(g)||null,_=t.filter(E=>{if(ze(E.meta,g))return!0;if(e.autoGroupSameName){const f=na(E.name).toLowerCase();if(f&&m.get(f)===g)return!0}return!1});for(const E of _)b.add(E.avatarId);const A=_.find(E=>E.isActive)||_[0]||null;return{id:`group:${g}`,type:"group",name:g,isSameNameGroup:!!C,isAutoSameNameOnly:!!C?.isAutoOnly,repAvatarUrl:C&&A?A.avatarUrl:"",members:_}}),$=t.filter(g=>g.meta.boundCharacters.length===0&&!b.has(g.avatarId));return{characterGroups:i,customGroups:h,ungroupedMembers:$,sameNameBuckets:c}}async function Tt(t,e,{skipRefresh:a=!1}={}){const s=String(e||"").trim();if(!t||!s)return;const n=lt(t);n.boundCharacters.some(r=>r.toLowerCase()===s.toLowerCase())||n.boundCharacters.push(s);try{const r=K(),i=Array.isArray(r.characters)&&r.characters.length>0?r.characters:o.cachedHostCharacters,l=At()?.avatar||"",c=i.filter(b=>String(b?.name||"").trim().toLowerCase()===s.toLowerCase()).sort((b,h)=>b?.avatar===l?-1:h?.avatar===l?1:0),m=r.powerUserSettings||globalThis.power_user;if(m){m.persona_allow_multi_connections=!0;const b=document.querySelector("#persona_allow_multi_connections");b&&(b.checked=!0)}const u=typeof o.hostPersonasModule?.setCharacterDedicatedPersonaEntries=="function";for(const b of c)if(u)he(b).length>0&&Object.values(X().profiles||{}).filter(h=>Array.isArray(h?.boundCharacters)&&h.boundCharacters.some($=>String($||"").trim().toLowerCase()===s.toLowerCase())).length>=2&&await o.hostPersonasModule.setCharacterDedicatedPersonaEntries(b.avatar,[],{restoreRemovedToGlobal:!0});else if(b?.avatar&&m){m.persona_descriptions||(m.persona_descriptions={}),m.persona_descriptions[t]||(m.persona_descriptions[t]={description:"",position:0,depth:2,role:0,lorebook:"",title:"",connections:[]}),Array.isArray(m.persona_descriptions[t].connections)||(m.persona_descriptions[t].connections=[]);const h=m.persona_descriptions[t].connections;h.some($=>$.type==="character"&&$.id===b.avatar)||h.push({type:"character",id:b.avatar})}a||(o.hostPersonasModule?.updatePersonaConnectionsAvatarList?.(),o.hostPersonasModule?.updatePersonaUIStates?.())}catch{}a||(D(),R(),W())}async function ae(t,e,{skipRefresh:a=!1}={}){const s=String(e||"").trim();if(!t||!s)return;const n=lt(t);n.boundCharacters=n.boundCharacters.filter(r=>r.toLowerCase()!==s.toLowerCase());try{const r=K(),i=Array.isArray(r.characters)&&r.characters.length>0?r.characters:o.cachedHostCharacters,l=At()?.avatar||"",c=i.filter(u=>String(u?.name||"").trim().toLowerCase()===s.toLowerCase()).sort((u,b)=>u?.avatar===l?-1:b?.avatar===l?1:0),m=r.powerUserSettings||globalThis.power_user;for(const u of c){if(u?.avatar&&typeof o.hostPersonasModule?.setCharacterDedicatedPersonaEntries=="function"){const b=he(u),h=b.filter($=>String($?.avatar||"").trim()!==t);h.length!==b.length&&await o.hostPersonasModule.setCharacterDedicatedPersonaEntries(u.avatar,h,{restoreRemovedToGlobal:!0})}u?.avatar&&Array.isArray(m?.persona_descriptions?.[t]?.connections)&&(m.persona_descriptions[t].connections=m.persona_descriptions[t].connections.filter(b=>!(b.type==="character"&&b.id===u.avatar)))}a||(o.hostPersonasModule?.updatePersonaConnectionsAvatarList?.(),o.hostPersonasModule?.updatePersonaUIStates?.())}catch{}a||(D(),R(),W())}function Ft(){const t=new Set(et().map(e=>e.avatarId));for(const e of[...o.multiSelectedIds])t.has(e)||o.multiSelectedIds.delete(e);return[...o.multiSelectedIds]}function we(){const t=o.multiSelectedIds.size,e=t>0;document.querySelectorAll("#st_pw_inline_left_panel .st-pw-persona-item[data-avatar-id], #stm_pw_wardrobe_modal .st-pw-persona-item[data-avatar-id]").forEach(a=>{const s=a.getAttribute("data-avatar-id")||"",n=o.multiSelectedIds.has(s);a.classList.toggle("is-multi-checked",n);const r=a.querySelector(".st-pw-multi-check");r&&r.checked!==n&&(r.checked=n)}),document.querySelectorAll(".st-pw-multi-count-num").forEach(a=>{a.textContent=String(t)}),document.querySelectorAll(".st-pw-toggle-multi-btn").forEach(a=>{o.multiSelectMode?(a.classList.add("is-active-mode"),a.innerHTML=`<i class="fa-solid fa-check-double"></i> 完成${t>0?` (${t})`:""}`):(a.classList.remove("is-active-mode"),a.innerHTML='<i class="fa-solid fa-square-check"></i> 多选')}),document.querySelectorAll(".st-pw-multi-group-select, .st-pw-multi-char-select, .st-pw-multi-book-select, .st-pw-multi-fav-on, .st-pw-multi-fav-off, .st-pw-multi-export, .st-pw-multi-delete, .st-pw-multi-clear, [data-pw-needs-selection]").forEach(a=>{a.disabled=!e}),document.querySelectorAll("[data-pw-bulk-gate]").forEach(a=>a.setAttribute("aria-disabled",String(!e)))}async function Oa(t){const e=Ft();if(e.length===0)return;const a=X();if(t==="__new__"){It({mode:"create_group",preselectedIds:e,onSaved:()=>{o.multiSelectedIds.clear(),W()}});return}if(t==="__ungroup__"){for(const n of e)Ot(lt(n),[]);o.multiSelectedIds.clear(),D(),R(),W(),globalThis.toastr?.success?.(`已清空 ${e.length} 个 User 的全部自定义分组`);return}if(String(t||"").startsWith("remove:")){const n=String(t).slice(7).trim();if(!n)return;for(const r of e)pe(lt(r),n);o.multiSelectedIds.clear(),D(),R(),W(),globalThis.toastr?.success?.(`已将 ${e.length} 个 User 从分组「${n}」移出`);return}const s=String(t||"").replace(/^add:/,"").trim();if(s){a.groups.includes(s)||a.groups.push(s);for(const n of e)Yt(lt(n),s);o.collapsedSections.delete(`group:${s}`),vt(),o.multiSelectedIds.clear(),D(),R(),W(),globalThis.toastr?.success?.(`已将 ${e.length} 个 User 加入分组「${s}」`)}}async function Ra(t){const e=Ft();if(e.length===0||!t)return;if(t==="__clear_all_chars__"){if(!await _t("批量解绑角色卡",`确定清空所选 ${e.length} 个 User 身上的全部角色连线/绑定吗？`))return;const s=et(),n=new Map(s.map(r=>[r.avatarId,r]));for(const r of e){const i=[...n.get(r)?.meta?.boundCharacters||[]];for(const c of i)await ae(r,c,{skipRefresh:!0});const l=lt(r);l.boundCharacters=[];try{const c=K().powerUserSettings||globalThis.power_user;Array.isArray(c?.persona_descriptions?.[r]?.connections)&&(c.persona_descriptions[r].connections=[])}catch{}}o.hostPersonasModule?.updatePersonaConnectionsAvatarList?.(),o.hostPersonasModule?.updatePersonaUIStates?.(),o.multiSelectedIds.clear(),D(),R(),W(),globalThis.toastr?.success?.(`已清空 ${e.length} 个 User 的全部角色绑定`);return}let a=t;if(t==="__custom_char__"){const s=await ce("批量绑定到角色名","",{subtitle:`将选中的 ${e.length} 个 User 绑定到同一角色组`,placeholder:"输入角色名称…"});if(!s||!s.trim())return;a=s.trim()}await gt();for(const s of e)await Tt(s,a,{skipRefresh:!0});o.hostPersonasModule?.updatePersonaConnectionsAvatarList?.(),o.hostPersonasModule?.updatePersonaUIStates?.(),o.collapsedSections.delete(`char:${a}`),vt(),o.multiSelectedIds.clear(),D(),R(),W(),globalThis.toastr?.success?.(`已将 ${e.length} 个 User 绑定到角色「${a}」`)}async function Bs(t){if(!t)return!1;const e=et().find(n=>n.avatarId===t),a=[...e?.meta?.boundCharacters||[]];if(a.length===0||!await _t("清空绑定角色卡",`确定清空「${e?.name||t}」绑定的全部 ${a.length} 张角色卡吗？`))return!1;await gt();for(const n of a)await ae(t,n,{skipRefresh:!0});const s=lt(t);s.boundCharacters=[];try{const n=K().powerUserSettings||globalThis.power_user;Array.isArray(n?.persona_descriptions?.[t]?.connections)&&(n.persona_descriptions[t].connections=[])}catch{}return o.expandedBoundCharsForAvatar.delete(t),o.hostPersonasModule?.updatePersonaConnectionsAvatarList?.(),o.hostPersonasModule?.updatePersonaUIStates?.(),D(),R(),W(),globalThis.toastr?.success?.(`已清空「${e?.name||t}」的 ${a.length} 个角色绑定`),!0}async function Da(t){const e=Ft();if(e.length===0||!t)return;const a=t==="__clear_book__"?"":String(t).trim();await gt();for(const s of e)await xe(s,{lorebook:a},{deferCommit:!0});D(),R(),W(),globalThis.toastr?.success?.(a?`已为 ${e.length} 个 User 批量绑定主世界书「${a}」`:`已解绑 ${e.length} 个 User 的主世界书`)}function Wa(t){const e=Ft();if(e.length!==0){for(const a of e){const s=lt(a);s.favorite=!!t}D(),R(),W(),globalThis.toastr?.success?.(t?`已批量收藏 ${e.length} 个 User`:`已取消 ${e.length} 个 User 的收藏`)}}async function Fa(t=null){const e=t?[t]:Ft();if(e.length===0)return;const a=bt(),s=[],n=[];for(const g of e)g==="user-default.png"||g===a||g.startsWith("luker_dedicated__")?s.push(g):n.push(g);if(n.length===0){globalThis.toastr?.warning?.("当前正在使用的人设与系统默认人设受保护，不可在批量操作中直接删除");return}const r=et(),i=new Map(r.map(g=>[g.avatarId,g.name])),l=n.slice(0,6).map(g=>i.get(g)||g).join("、"),c=s.length>0?`
（已自动跳过 ${s.length} 个当前使用中/默认保护人设）`:"";if(!await _t(t?"删除人设":`批量删除 ${n.length} 个人设`,`确定永久删除「${l}${n.length>6?"…":""}」共 ${n.length} 个人设及其头像吗？此操作不可撤销！${c}`))return;const m=K(),u=typeof m.getRequestHeaders=="function"?m.getRequestHeaders():{"Content-Type":"application/json"},b=m.powerUserSettings||globalThis.power_user||{},h=X();let $=0;for(const g of n)if(g!==bt())try{(await fetch("/api/avatars/delete",{method:"POST",headers:u,body:JSON.stringify({avatar:g})})).ok&&($++,b.personas&&delete b.personas[g],b.persona_descriptions&&delete b.persona_descriptions[g],b.default_persona===g&&(b.default_persona=null),delete h.profiles[g],h.avatarUrlCache&&delete h.avatarUrlCache[g],o.multiSelectedIds.delete(g))}catch(C){console.warn(`[${tt}] 批量删除 ${g} 跳过:`,C)}await ft();try{await o.hostPersonasModule?.getUserAvatars?.(!0,bt())}catch{}if(D(),R(),W(),$===0){globalThis.toastr?.warning?.("未删除任何人设，请确认它没有在使用中。");return}globalThis.toastr?.success?.(`已删除 ${$} 个人设${s.length?`（保留 ${s.length} 个受保护项）`:""}`)}async function fe(t,{allowChatAutoLock:e=!1,skipRefresh:a=!1}={}){if(!t)return!1;await gt();const s=et().find(A=>A.avatarId===t),n=()=>{try{const A=lt(t);A.lastUsedAt=Date.now(),R()}catch{}},r=K(),i=r?.powerUserSettings||globalThis.power_user,l=r?.chatMetadata||globalThis.chat_metadata,c=!e&&!!(l&&typeof l=="object"),m=c?Object.hasOwn(l,"persona"):!1,u=c?l.persona:void 0,b=c?Object.hasOwn(l,"last_user_persona"):!1,h=c&&l.last_user_persona?structuredClone(l.last_user_persona):void 0,$=c?Object.hasOwn(l,"luker_last_user_persona"):!1,g=c&&l.luker_last_user_persona?structuredClone(l.luker_last_user_persona):void 0,C=i?.persona_auto_lock,_=()=>{c&&(i&&(i.persona_auto_lock=C),l&&(m?l.persona=u:delete l.persona,b?l.last_user_persona=h:delete l.last_user_persona,$?l.luker_last_user_persona=g:delete l.luker_last_user_persona))};c&&i&&(i.persona_auto_lock=!1);try{if(typeof o.hostPersonasModule?.setUserAvatar=="function")return await o.hostPersonasModule.setUserAvatar(t,c?{syncChatPersona:!1}:void 0),_(),n(),globalThis.toastr?.success?.(`已切换：${s?.name||t}`),a||W(),!0;const A=CSS.escape?CSS.escape(t):t.replaceAll('"','\\"'),E=document.querySelector(`#user_avatar_block .avatar-container[data-avatar-id="${A}"]`);if(E)return E.click(),_(),n(),globalThis.toastr?.success?.(`已切换：${s?.name||t}`),a||W(),!0;try{if(typeof r.executeSlashCommandsWithOptions=="function")return await r.executeSlashCommandsWithOptions(`/persona-set mode=lookup "${t}"`),_(),n(),globalThis.toastr?.success?.(`已切换：${s?.name||t}`),a||W(),!0}catch(f){console.warn(`[${tt}] /persona-set 切换失败:`,f)}}finally{_()}return!1}async function xe(t,{description:e,lorebook:a},{deferCommit:s=!1}={}){try{const n=K(),r=n.powerUserSettings||globalThis.power_user,i=t===bt(),l=!!(r?.personas&&Object.hasOwn(r.personas,t));if(r&&((l||!r.persona_descriptions?.[t])&&(r.persona_descriptions||(r.persona_descriptions={}),l&&!r.persona_descriptions[t]&&(r.persona_descriptions[t]={description:"",position:0,depth:2,role:0,lorebook:"",title:"",connections:[]})),e!==void 0&&(r.persona_descriptions?.[t]&&(r.persona_descriptions[t].description=e),i&&(r.persona_description=e)),a!==void 0&&(r.persona_descriptions?.[t]&&(r.persona_descriptions[t].lorebook=a),i&&(r.persona_description_lorebook=a))),typeof o.hostPersonasModule?.setCharacterDedicatedPersonaEntries=="function"){const c=Array.isArray(n.characters)?n.characters:[];for(const m of c){if(!m?.avatar)continue;const u=he(m),b=u.findIndex(h=>String(h?.avatar||"").trim()===t);if(b!==-1){const h=u.map(($,g)=>g!==b?$:{...$,...e!==void 0?{description:e}:{},...a!==void 0?{lorebook:a}:{}});await o.hostPersonasModule.setCharacterDedicatedPersonaEntries(m.avatar,h)}}}if(i){if(e!==void 0){const c=document.querySelector("#persona_description");c&&c.value!==e&&(c.value=e,c.dispatchEvent(new Event("input",{bubbles:!0})))}if(a!==void 0){const c=document.querySelector("#persona_lore_button");c&&c.classList.toggle("world_set",!!a);const m=document.querySelector("#persona_description_lorebook");m&&(m.value=a||"")}o.hostPersonasModule?.setPersonaDescription?.()}return s||(R(),W()),!0}catch(n){return console.error(`[${tt}] 更新 Persona 数据失败:`,n),!1}}async function Ha(t,e,a=null){const s=String(e||"").trim();if(!t||!s)return null;let n=t.description||"";if(t.isActive){const l=document.querySelector("#persona_description");l&&typeof l.value=="string"&&(n=l.value)}const r=t.lorebook||"",i={};if(r)try{const l=await ge(r);for(const[c,m]of Object.entries(l?.entries||{}))m&&typeof m=="object"&&(i[c]={disable:!!m.disable,constant:!!m.constant})}catch(l){console.warn(`[${tt}] 快照读取主世界书条目状态跳过:`,l)}return{id:a||`preset_${Date.now()}_${Math.random().toString(36).slice(2,6)}`,name:s,updatedAt:Date.now(),description:n,lorebook:r,primaryEntryStates:i,extraWorldbooks:structuredClone(t.meta.extraWorldbooks||[]),traits:structuredClone(t.meta.traits||[])}}async function Te(t,e,{skipRefresh:a=!1}={}){if(!t)return!1;const s=lt(t.avatarId),n=s.presets.find(c=>c.id===e);if(!n)return!1;s.extraWorldbooks=structuredClone(n.extraWorldbooks||[]),s.traits=structuredClone(n.traits||[]),s.activePresetId=n.id;const r=n.lorebook!==void 0?n.lorebook:t.lorebook,i=n.description!==void 0?n.description:t.description;await xe(t.avatarId,{description:i,lorebook:r},{deferCommit:!0});const l=n.primaryEntryStates;if(r&&l&&typeof l=="object"&&Object.keys(l).length>0)try{const c=await ge(r);let m=!1;for(const[u,b]of Object.entries(l))c?.entries?.[u]&&b&&(!!c.entries[u].disable!=!!b.disable&&(c.entries[u].disable=!!b.disable,m=!0),!!c.entries[u].constant!=!!b.constant&&(c.entries[u].constant=!!b.constant,m=!0));m&&await Pt(r,c)}catch(c){console.warn(`[${tt}] 还原快照主世界书条目开关失败:`,c)}return R(),a||W(),globalThis.toastr?.success?.(`已切换至状态快照「${n.name}」`),!0}async function ia(t,{customName:e="",fromPreset:a=null}={}){if(!t)return null;await gt();const s=a?`${t.name} (${a.name})`:`${t.name} (变体)`,n=e||await ce("输入克隆出的新 User 变体名称",s,{subtitle:"将连同头像、头像轮换、世界书、随身设定与状态快照完整克隆"});if(!n||!n.trim())return null;const r=n.trim(),i=r.replace(/[^a-zA-Z0-9]/g,"").slice(0,20)||"variant",l=`${Date.now()}-${i}.png`,c=K(),m=c.powerUserSettings;try{let f=null;for(const S of[t.avatarUrl,`/User Avatars/${encodeURIComponent(t.avatarId)}`,"/img/ai4.png"])if(S)try{const y=await fetch(S);if(y.ok){f=await y.blob();break}}catch{}if(f){const S=new File([f],"avatar.png",{type:f.type||"image/png"}),y=new FormData;y.append("avatar",S),y.append("overwrite_name",l);const x=typeof c.getRequestHeaders=="function"?{...c.getRequestHeaders({omitContentType:!0})}:{};delete x["Content-Type"],delete x["content-type"],await fetch("/api/avatars/upload",{method:"POST",headers:x,cache:"no-cache",body:y})}}catch(f){console.warn(`[${tt}] 克隆头像上传警告（将继续写入人设记录）:`,f)}const u=a&&a.description!==void 0?a.description:t.description||"",b=a&&a.lorebook!==void 0?a.lorebook:t.lorebook||"",h=m?.persona_descriptions?.[t.avatarId]||{},$=h.position??0,g=h.depth??2,C=h.role??0;if(typeof o.hostPersonasModule?.initPersona=="function")try{await o.hostPersonasModule.initPersona(l,r,u,"",{position:$,depth:g,role:C,lorebook:b})}catch{}m&&(m.personas||(m.personas={}),m.persona_descriptions||(m.persona_descriptions={}),m.personas[l]=r,m.persona_descriptions[l]={description:u,position:$,depth:g,role:C,lorebook:b,title:"",connections:structuredClone(h.connections||[])});const _=X(),A=t.meta,E=nt(A);_.profiles[l]={favorite:!!A.favorite,group:E[0]||"",groups:[...E],tags:[...A.tags||[]],boundCharacters:[...A.boundCharacters||[]],note:A.note||"",extraWorldbooks:structuredClone(a?a.extraWorldbooks||[]:A.extraWorldbooks||[]),traits:structuredClone(a?a.traits||[]:A.traits||[]),presets:structuredClone(A.presets||[]),activePresetId:a?a.id:A.activePresetId||""};for(const f of A.boundCharacters||[])await Tt(l,f);fs(t.avatarId,l),R(),o.diskAvatarSet instanceof Set&&o.diskAvatarSet.add(l),await ft();try{await o.hostPersonasModule?.getUserAvatars?.(!0,l)}catch{}return o.selectedAvatarId=l,W(),globalThis.toastr?.success?.(`已完整克隆变体「${r}」`),l}function zs(t){return new Promise((e,a)=>{if(typeof FileReader=="function"){const s=new FileReader;s.onload=()=>e(String(s.result||"")),s.onerror=()=>a(s.error||new Error("FileReader 读取失败")),s.readAsDataURL(t);return}t.arrayBuffer().then(s=>{const n=new Uint8Array(s);let r="";for(let l=0;l<n.length;l++)r+=String.fromCharCode(n[l]);const i=typeof btoa=="function"?btoa(r):globalThis.Buffer?.from(s).toString("base64")||"";e(`data:${t.type||"image/png"};base64,${i}`)}).catch(a)})}function Gs(t){const e=String(t||"").trim().match(/^data:([^;,]+)?(;base64)?,(.*)$/s);if(!e)return null;const a=e[1]||"image/png",s=!!e[2],n=e[3]||"";try{if(s){const r=typeof atob=="function"?atob(n):globalThis.Buffer?.from(n,"base64").toString("binary")||"",i=new Uint8Array(r.length);for(let l=0;l<r.length;l++)i[l]=r.charCodeAt(l);return new Blob([i],{type:a})}return new Blob([decodeURIComponent(n)],{type:a})}catch{return null}}async function Vs(t){const e=/^https?:\/\//i.test(String(t.avatarUrl||""))?String(t.avatarUrl):"";if(String(t.avatarUrl||"").startsWith("data:image/")&&!ht(t.avatarUrl))return{avatarDataUri:t.avatarUrl,externalAvatarUrl:e};const a=[`/User Avatars/${encodeURIComponent(t.avatarId)}`,t.avatarUrl].filter(Boolean);for(const s of a)try{const n=await fetch(s);if(!n.ok)continue;const r=await n.blob();if(!r||r.size<=68)continue;const i=await zs(r);if(i&&!ht(i))return{avatarDataUri:i,externalAvatarUrl:e}}catch{}return{avatarDataUri:"",externalAvatarUrl:e}}function Ks(t,e){if(document.querySelector("dialog.st-pw-share-options[open]"))return Promise.resolve(null);Ae();const a=document.createElement("dialog");return a.className="st-pw-share-options",a.setAttribute("aria-labelledby","st-pw-share-options-title"),a.innerHTML=`
    <form method="dialog">
      <h3 id="st-pw-share-options-title">导出人设分享包</h3>
      <p>人设和头像会照常导出。还想一起带走什么？</p>
      ${t?`<label><input type="checkbox" name="worldbooks"><span>关联世界书 <small>${t} 本</small></span></label>`:""}
      ${e?`<label><input type="checkbox" name="rotation"><span>头像轮换池 <small>${e} 张图片及轮换设置 · 文件会变大</small></span></label>`:""}
      <footer>
        <button type="button" class="menu_button st-pw-mini-btn" autofocus>取消</button>
        <button type="submit" class="menu_button st-pw-mini-btn st-pw-primary-btn" value="export">导出</button>
      </footer>
    </form>`,document.body.append(a),new Promise(s=>{a.querySelector('button[type="button"]').addEventListener("click",()=>a.close()),a.addEventListener("close",()=>{const n=a.returnValue==="export"?{worldbooks:a.querySelector('input[name="worldbooks"]')?.checked===!0,rotation:a.querySelector('input[name="rotation"]')?.checked===!0}:null;a.remove(),s(n)},{once:!0});try{a.showModal()}catch{a.remove(),globalThis.toastr?.error?.("当前浏览器无法打开导出选项"),s(null)}})}async function Pe(t,e=[]){try{return await Qs(t,e)}catch{return zt("error","人设导出失败，请检查文件大小和头像。"),!1}}async function Qs(t,e){const a=(Array.isArray(t)?t:[t]).map(f=>String(f||"").trim()).filter(Boolean);if(a.length===0)return globalThis.toastr?.warning?.("请先选择要导出的 User 人设"),!1;const s=et(),n=new Map(s.map(f=>[f.avatarId,f])),r=a.map(f=>n.get(f)).filter(Boolean);if(r.length===0)return globalThis.toastr?.warning?.("未找到要导出的 User 人设"),!1;const i=await ms("人设",r.length);if(!i)return!1;const l=new Set;for(const f of r){f.lorebook&&l.add(f.lorebook);for(const S of f.meta?.extraWorldbooks||[])S?.name&&l.add(S.name);for(const S of f.meta?.presets||[])S?.lorebook&&l.add(S.lorebook)}const c=new Map(r.map(f=>[f.avatarId,ha({kind:"persona",id:f.avatarId})])),m=new Set([...c.values()].flatMap(f=>f.images.map(S=>S.path))).size,u=m?await Ks(l.size,m):{rotation:!1,worldbooks:l.size>0&&await _t("附带打包关联世界书？",`所选人设关联了 ${l.size} 本世界书。点「确定」一并打包；点「取消」只导出人设和头像。`)};if(!u)return!1;const b=u.rotation?Cs():null,h=K().powerUserSettings||globalThis.power_user||{},$=[];for(const f of r){let S=f.description||"";if(f.isActive){const k=document.querySelector("#persona_description");k&&typeof k.value=="string"&&(S=k.value)}const y=h.persona_descriptions?.[f.avatarId]||{},{avatarDataUri:x,externalAvatarUrl:d}=await Vs(f);let p;if(b)try{p=await b.add(c.get(f.avatarId))}catch(k){return globalThis.toastr?.error?.(`没有导出分享包：${k.message}。也可以取消勾选头像轮换池再导出。`),!1}const w=[...new Set([...nt(f.meta),...e.filter(k=>k.members.some(T=>T.avatarId===f.avatarId)).map(k=>k.name)])];$.push({name:f.name,...p?{avatarRotation:p}:{},originalAvatarId:f.avatarId,avatarDataUri:x,externalAvatarUrl:d,description:S,lorebook:f.lorebook||"",position:y.position??0,depth:y.depth??2,role:y.role??0,title:y.title??f.title??"",profile:{favorite:!!f.meta?.favorite,group:w[0]||"",groups:w,tags:[...f.meta?.tags||[]],note:f.meta?.note||"",extraWorldbooks:structuredClone(f.meta?.extraWorldbooks||[]),traits:structuredClone(f.meta?.traits||[]),presets:structuredClone(f.meta?.presets||[]),activePresetId:f.meta?.activePresetId||""}})}const g={};if(u.worldbooks)for(const f of l)try{const S=await ge(f);S&&typeof S=="object"&&(g[f]=S)}catch(S){console.warn(`[${tt}] 导出分享包读取世界书「${f}」跳过:`,S)}const C={format:"st-persona-wardrobe-share-pack",version:1,exportedAt:new Date().toISOString(),personas:$,bundledWorldbooks:g,...b?.assets.length?{rotationImages:b.assets}:{}},_=new Date().toISOString().slice(0,10);let A=`persona-share-pack-${$.length}items-${_}.json`;$.length===1&&(A=`persona-share-${String($[0].name||"user").replace(/[\\/:*?"<>|]/g,"_").trim().slice(0,32)||"user"}.json`);const E=new TextEncoder().encode(JSON.stringify(C,null,2));if(i==="zip"){if(E.length>128*1024*1024)throw Error("分享包超过 128 MB，请分批导出。");const f=vs([{path:A,data:E}]);await wa(new Blob([f],{type:"application/zip"}),A.replace(/\.json$/,".zip"),"zip")}else await wa(new Blob([E],{type:"application/json"}),A,"json");return globalThis.toastr?.success?.(`已导出 ${$.length} 个人设分享包${Object.keys(g).length?`（含 ${Object.keys(g).length} 本世界书）`:""}${b?.assets.length?`（含 ${b.assets.length} 张轮换图片）`:""}`),!0}async function Ba(t){if(!t||typeof t!="object")throw new Error("无效的 JSON 文件内容");if(!Array.isArray(t.personas)&&t.profiles&&typeof t.profiles=="object"){const b=X();return Array.isArray(t.groups)&&(b.groups=[...new Set([...b.groups,...t.groups])]),Object.assign(b.profiles,t.profiles),D(),R(),W(),globalThis.toastr?.success?.("检测到整库配置备份，已合并恢复分组与配置"),[]}if(!Array.isArray(t.personas)||t.personas.length===0)throw new Error("分享包中未找到有效的人设数据 (personas)");await gt();const e=K(),a=e.powerUserSettings||globalThis.power_user,s=X();let n=0;if(t.bundledWorldbooks&&typeof t.bundledWorldbooks=="object"){const b=new Set(ta());for(const[h,$]of Object.entries(t.bundledWorldbooks)){const g=String(h||"").trim();if(!(!g||!$||typeof $!="object")&&!b.has(g))try{await Pt(g,$),b.add(g),n++}catch(C){console.warn(`[${tt}] 导入附带世界书「${g}」跳过:`,C)}}}const r=Is(t.rotationImages,$s);let i=0;const l=[];let c=0,m=Date.now();for(let b=0;b<t.personas.length;b++){const h=t.personas[b];if(!h||typeof h!="object")continue;const $=String(h.name||`导入人设_${b+1}`).trim()||`导入人设_${b+1}`,g=$.replace(/[^a-zA-Z0-9]/g,"").slice(0,18)||"persona";let C;do C=String(m++)+"-"+g+".png";while(Object.hasOwn(a?.personas??{},C)||o.diskAvatarSet?.has(C));let _=h.avatarDataUri?Gs(h.avatarDataUri):null,A=!!(_&&_.size>68);if(!_)try{const q=await fetch("/img/ai4.png");q.ok&&(_=await q.blob())}catch{}if(!_){c++;continue}try{const q=new File([_],"avatar.png",{type:_.type||"image/png"}),N=new FormData;N.append("avatar",q),N.append("overwrite_name",C);const U=typeof e.getRequestHeaders=="function"?{...e.getRequestHeaders({omitContentType:!0})}:{};if(delete U["Content-Type"],delete U["content-type"],!(await fetch("/api/avatars/upload",{method:"POST",headers:U,cache:"no-cache",body:N})).ok)throw Error("头像上传失败")}catch{c++;continue}const E=String(h.description??""),f=String(h.lorebook??""),S=Number.isFinite(Number(h.position))?Number(h.position):0,y=Number.isFinite(Number(h.depth))?Number(h.depth):2,x=Number.isFinite(Number(h.role))?Number(h.role):0,d=String(h.title??"");if(typeof o.hostPersonasModule?.initPersona=="function")try{await o.hostPersonasModule.initPersona(C,$,E,d,{position:S,depth:y,role:x,lorebook:f})}catch{}a&&(a.personas||(a.personas={}),a.persona_descriptions||(a.persona_descriptions={}),a.personas[C]=$,a.persona_descriptions[C]={description:E,position:S,depth:y,role:x,lorebook:f,title:d,connections:[]});const p=h.profile&&typeof h.profile=="object"?h.profile:{},w=nt(p);for(const q of w)s.groups.includes(q)||s.groups.push(q),o.collapsedSections.delete(`group:${q}`);!A&&/^https?:\/\//i.test(String(h.externalAvatarUrl||""))&&(s.avatarUrlCache[C]=String(h.externalAvatarUrl)),s.profiles[C]={favorite:!!p.favorite,group:w[0]||"",groups:[...w],tags:Array.isArray(p.tags)?p.tags.map(q=>String(q).trim()).filter(Boolean):[],boundCharacters:[],note:String(p.note||""),extraWorldbooks:Array.isArray(p.extraWorldbooks)?structuredClone(p.extraWorldbooks):[],traits:Array.isArray(p.traits)?structuredClone(p.traits):[],presets:Array.isArray(p.presets)?structuredClone(p.presets):[],activePresetId:String(p.activePresetId||""),lastUsedAt:Date.now(),usageStats:{chats:{},extraLiveMs:0}};const{rotation:k,skipped:T}=await r(h.avatarRotation);k&&gs({kind:"persona",id:C},k),i+=T,o.diskAvatarSet instanceof Set&&o.diskAvatarSet.add(C),l.push(C)}vt(),R(),await ft();const u=l[l.length-1]||"";if(u){try{await o.hostPersonasModule?.getUserAvatars?.(!0,bt()||u)}catch{}o.selectedAvatarId=u}return D(),W(),globalThis.toastr?.success?.(`成功导入 ${l.length} 个人设${n?`（自动补齐 ${n} 本世界书）`:""}`),c&&zt("warning","有 "+c+" 个人设的头像上传失败，已跳过。"),i&&globalThis.toastr?.warning?.(`有 ${i} 张轮换图片无法恢复；人设和其他可用图片已导入。`),l}function za(t=""){let e=document.querySelector("#st_pw_share_pack_file_input");e||(e=document.createElement("input"),e.type="file",e.id="st_pw_share_pack_file_input",e.accept=".json,.zip,.rar,application/json",e.multiple=!0,e.style.display="none",e.addEventListener("click",a=>a.stopPropagation()),e.addEventListener("change",async a=>{const s=e.dataset.targetGroup,n=Array.from(a.target.files??[]);if(n.length)try{const r=[];for(const l of await bs(n)){if(!/\.json$/i.test(l.name))continue;const c=JSON.parse((await l.text()).replace(/^\uFEFF/,"")),m=_s(c);if(m){if(s)for(const u of m.personas){const b=u.profile&&typeof u.profile=="object"?u.profile:{};Ot(b,[...nt(b),s]),u.profile=b}r.push(m)}else n.length===1&&/\.json$/i.test(n[0].name)&&c?.profiles&&r.push(c)}if(!r.length)throw Error("没有找到人设分享包或酒馆人设备份。");const i=r.reduce((l,c)=>l+(c.personas?.length??0),0);if(i&&!await _t("导入 User 人设","将新建 "+i+" 个人设，保留分享包里的分组，不覆盖已有同名人设。"))return;for(const l of r)await Ba(l)}catch(r){globalThis.toastr?.error?.(`导入分享包失败：${r.message}`)}finally{e.value=""}}),document.body.appendChild(e)),e.dataset.targetGroup=t,e.click()}async function qe(t,{fromWardrobeModal:e=!1,uid:a=null}={}){const s=String(t||"").trim();if(!s)return globalThis.toastr?.warning?.("当前未绑定世界书"),!1;await gt();const n=a!=null&&String(a).trim()!=="";let r=!1,i=!1;if(n&&typeof globalThis.__TAURITAVERN__?.api?.worldInfo?.openEntry=="function")try{const l=Number.isFinite(Number(a))?Number(a):String(a).trim();(await globalThis.__TAURITAVERN__.api.worldInfo.openEntry({world:s,uid:l}))?.opened&&(r=!0,i=!0)}catch(l){console.warn(`[${tt}] TauriTavern worldInfo.openEntry 降级:`,l)}if(!r&&typeof o.hostWorldInfoModule?.openWorldInfoEditor=="function")try{await o.hostWorldInfoModule.openWorldInfoEditor(s),r=!0}catch{}if(!r){const l=document.querySelector("#WorldInfo")||document.querySelector("#world_info");l&&!Ga(l)&&(document.querySelector("#WIDrawerIcon")||document.querySelector("#WI_button .drawer-toggle")||document.querySelector("#WI_button"))?.click();try{const m=K();typeof m.reloadWorldInfoEditor=="function"&&m.reloadWorldInfoEditor(s,!0)}catch{}const c=document.querySelector("#world_editor_select");if(c){let m=null;for(const u of c.options){const b=(u.textContent||"").trim(),h=(u.value||"").trim();if(b===s||h===s){m=u.value;break}}m!==null&&(c.value=m,globalThis.jQuery?globalThis.jQuery(c).trigger("change"):c.dispatchEvent(new Event("change",{bubbles:!0})),r=!0)}}if(!r)return globalThis.toastr?.warning?.(`未找到世界书「${s}」`),!1;if(n&&!i){const l=String(a).trim();setTimeout(()=>{try{const c=CSS.escape?CSS.escape(l):l.replaceAll('"','\\"'),m=document.querySelector(`#world_popup_entries_list .world_entry[uid="${c}"], #world_popup_entries_list [uid="${c}"]`);m instanceof HTMLElement&&(m.scrollIntoView({behavior:"smooth",block:"center"}),m.style.outline="2px solid rgba(255, 215, 110, 0.75)",setTimeout(()=>{m.style.outline=""},1800))}catch{}},220)}if(e){const l=document.querySelector("#stm_pw_wardrobe_modal");l&&!l.classList.contains("st-pw-hidden")?(l.classList.add("st-pw-hidden"),la(s,{returnTo:"modal"})):la(s,{returnTo:"native"})}else la(s,{returnTo:"native"});return!0}function Ga(t){if(!t)return!1;const e=window.getComputedStyle(t);return e.display!=="none"&&e.visibility!=="hidden"&&t.offsetHeight>0}function Vt(t){!t||t.dataset.backdropBound==="1"||(t.dataset.backdropBound="1",t.addEventListener("click",e=>{e.target===t&&!t.classList.contains("stm-embedded-wardrobe")&&t.classList.add("st-pw-hidden")}),t.addEventListener("mousedown",e=>{e.stopPropagation()}),t.addEventListener("touchstart",e=>{e.stopPropagation()},{passive:!0}))}function Va(){const t=["#st_pw_group_member_modal","#st_pw_chat_picker_modal","#st_pw_preview_modal","#st_pw_wb_inspector_modal","#stm_pw_wardrobe_modal"];for(const e of t){const a=document.querySelector(e);if(!(a&&e==="#stm_pw_wardrobe_modal"&&a.classList.contains("stm-embedded-wardrobe"))&&a&&!a.classList.contains("st-pw-hidden"))return a.classList.add("st-pw-hidden"),!0}return!1}function se({fromWandClick:t=!1}={}){if(re(),!t){const s=document.querySelector("#extensionsMenu"),n=document.querySelector("#extensionsMenuButton");s&&window.getComputedStyle(s).display!=="none"&&(n?n.click():s.style.display="none")}(!o.diskAvatarFetched||!o.diskAvatarSet||o.diskAvatarSet.size===0)&&ft().then(()=>{D(),W()});const e=document.querySelector("#PersonaManagement"),a=document.querySelector("#persona-management-button > .drawer-toggle")||document.querySelector("#persona-management-button .drawer-icon");return e&&a?(e.classList.contains("openDrawer")||a.click(),Ht(),!0):(Me(),!1)}function la(t,{returnTo:e="native"}={}){re();const a=document.createElement("div");a.id="st_pw_return_pill",a.className="menu_button st-pw-return-pill",a.innerHTML=`
    <span class="st-pw-return-pill-main" title="返回 User 人设栏目">
      <i class="fa-solid fa-arrow-left"></i>
      <span>返回人设管理 (${P(t)})</span>
    </span>
    <span class="st-pw-return-pill-close" title="关闭此悬浮按钮">
      <i class="fa-solid fa-xmark"></i>
    </span>
  `,a.querySelector(".st-pw-return-pill-main")?.addEventListener("click",s=>{s.stopPropagation(),re(),e==="modal"?Me():se()}),a.querySelector(".st-pw-return-pill-close")?.addEventListener("click",s=>{s.stopPropagation(),re()}),document.body.appendChild(a),o.minimizedReturnPill=a}function re(){o.minimizedReturnPill&&(o.minimizedReturnPill.remove(),o.minimizedReturnPill=null),document.querySelector("#st_pw_return_pill")?.remove()}async function ge(t){const e=String(t||"").trim();if(!e)throw new Error("世界书名称为空");const a=K();if(typeof a.loadWorldInfo=="function"){const i=await a.loadWorldInfo(e);if(i&&typeof i=="object")return(!i.entries||typeof i.entries!="object")&&(i.entries={}),o.worldbookCache.set(e,{fetchedAt:Date.now(),data:i}),i}const s=typeof a.getRequestHeaders=="function"?a.getRequestHeaders():{"Content-Type":"application/json"},n=await fetch("/api/worldinfo/get",{method:"POST",headers:s,body:JSON.stringify({name:e})});if(!n.ok)throw new Error(`读取世界书「${e}」失败 (HTTP ${n.status})`);const r=await n.json();if(!r||typeof r!="object")throw new Error(`世界书「${e}」返回格式无效`);return(!r.entries||typeof r.entries!="object")&&(r.entries={}),o.worldbookCache.set(e,{fetchedAt:Date.now(),data:r}),r}async function Pt(t,e){const a=String(t||"").trim();if(!a||!e)throw new Error("世界书名称或数据为空");const s=K();if(typeof s.saveWorldInfo=="function")return await s.saveWorldInfo(a,e,!0),o.worldbookCache.set(a,{fetchedAt:Date.now(),data:e}),s.reloadWorldInfoEditor?.(a,!1),!0;const n=typeof s.getRequestHeaders=="function"?s.getRequestHeaders():{"Content-Type":"application/json"},r=await fetch("/api/worldinfo/edit",{method:"POST",headers:n,body:JSON.stringify({name:a,data:e})});if(!r.ok)throw new Error(`保存世界书「${a}」失败 (HTTP ${r.status})`);o.worldbookCache.set(a,{fetchedAt:Date.now(),data:e});const i=document.querySelector("#world_editor_select");if(i){const l=i.options?.[i.selectedIndex];l&&(l.textContent.trim()===a||l.value===a)&&globalThis.jQuery?.(i).trigger("change")}return!0}async function Js(t){const e=String(t||"").trim();if(!e){globalThis.toastr?.warning?.("请先选择一本世界书");return}let a=document.querySelector("#st_pw_wb_inspector_modal");a||(a=document.createElement("div"),a.id="st_pw_wb_inspector_modal",a.className="st-pw-modal-backdrop",document.body.appendChild(a)),Ne(a),Vt(a),a.classList.remove("st-pw-hidden"),a.innerHTML=`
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
  `,a.querySelector(".st-pw-close-wb-modal")?.addEventListener("click",()=>{a.classList.add("st-pw-hidden")});try{const s=await ge(e);Xs(a,e,s)}catch(s){const n=a.querySelector(".st-pw-wb-body");n&&(n.innerHTML=`
        <div class="st-pw-error-box">
          <p>读取失败：${P(s.message)}</p>
          <button type="button" class="menu_button st-pw-fallback-jump-btn">
            在酒馆世界书编辑器中打开
          </button>
        </div>
      `,n.querySelector(".st-pw-fallback-jump-btn")?.addEventListener("click",()=>{a.classList.add("st-pw-hidden"),qe(e,{fromWardrobeModal:!0})}))}}function Xs(t,e,a){let s="",n="all",r=null;function i(){const u=a.entries||{};return Object.entries(u).map(([b,h])=>({_key:b,uid:h.uid??Number(b),comment:String(h.comment??""),keyList:Array.isArray(h.key)?h.key:[],content:String(h.content??""),constant:!!h.constant,disable:!!h.disable,order:Number(h.order??100),depth:Number(h.depth??4),raw:h})).sort((b,h)=>h.order-b.order||Number(b.uid)-Number(h.uid))}let l=[];function c(u=!1){const b=i(),h=b.filter(y=>!y.disable).length,$=b.filter(y=>!y.disable&&y.constant).length,g=h-$,C=b.length-h,_=s.trim().toLowerCase();l=b.filter(y=>n==="enabled"&&y.disable||n==="constant"&&(y.disable||!y.constant)||n==="keyword"&&(y.disable||y.constant)||n==="disabled"&&!y.disable?!1:_?y.comment.toLowerCase().includes(_)||y.keyList.join(", ").toLowerCase().includes(_)||y.content.toLowerCase().includes(_):!0);const A=`${l.length===0?'<div class="st-pw-empty-state">无匹配条目</div>':l.map(y=>{const x=r===String(y._key),d=y.constant?"is-constant":"is-keyword",p=y.constant?"常驻":"关键词",w=y.constant?"":y.keyList.length?y.keyList.join(", "):"未设关键词";return`
                      <div class="st-pw-wb-row ${y.disable?"is-disabled":""} ${x?"is-expanded":""}" data-entry-key="${v(y._key)}">
                        <div class="st-pw-wb-row-bar">
                          <input type="checkbox" class="st-pw-wb-toggle-enable" data-entry-key="${v(y._key)}" ${y.disable?"":"checked"} title="启用/停用" />
                          <button type="button" class="st-pw-mode-tag ${d} st-pw-wb-toggle-constant" data-entry-key="${v(y._key)}" title="点击切换常驻 / 关键词触发">
                            <span class="st-pw-dot"></span>${p}
                          </button>
                          <div class="st-pw-wb-row-title st-pw-wb-expand-trigger" data-entry-key="${v(y._key)}">
                            <span class="st-pw-entry-name">${P(y.comment||`(未命名 #${y.uid})`)}</span>
                            ${w?`<span class="st-pw-entry-keys">${P(w)}</span>`:""}
                          </div>
                          <span class="st-pw-entry-order" title="插入顺序 (Order)">#${y.order}</span>
                          <button type="button" class="st-pw-icon-btn st-pw-wb-jump-entry-btn" data-entry-uid="${v(y.uid??y._key)}" title="在酒馆世界书编辑器中定位此条目">
                            <i class="fa-solid fa-arrow-up-right-from-square"></i>
                          </button>
                          <button type="button" class="st-pw-icon-btn st-pw-wb-expand-trigger" data-entry-key="${v(y._key)}" title="展开/收起编辑">
                            <i class="fa-solid fa-chevron-${x?"up":"down"}"></i>
                          </button>
                        </div>
                        ${x?`
                              <div class="st-pw-wb-row-detail">
                                <div class="st-pw-wb-detail-grid">
                                  <div>
                                    <label>标题</label>
                                    <input type="text" class="text_pole st-pw-edit-comment" value="${v(y.comment)}" />
                                  </div>
                                  <div>
                                    <label>触发关键词（逗号分隔）</label>
                                    <input type="text" class="text_pole st-pw-edit-keys" value="${v(y.keyList.join(", "))}" placeholder="${y.constant?"当前为常驻模式，无需关键词":"输入触发词…"}" />
                                  </div>
                                  <div>
                                    <label>权重顺序 (Order)</label>
                                    <input type="number" class="text_pole st-pw-edit-order" value="${v(y.order)}" />
                                  </div>
                                </div>
                                <div class="st-pw-form-row">
                                  <label>内容 (${y.content.length} 字)</label>
                                  <textarea class="text_pole st-pw-edit-content" rows="6">${P(y.content)}</textarea>
                                </div>
                                <div class="st-pw-editor-footer">
                                  <button type="button" class="menu_button st-pw-delete-entry-btn" data-entry-key="${v(y._key)}">
                                    删除条目
                                  </button>
                                  <button type="button" class="menu_button st-pw-primary-btn st-pw-save-entry-btn" data-entry-key="${v(y._key)}">
                                    保存修改
                                  </button>
                                </div>
                              </div>
                            `:""}
                      </div>
                    `}).join("")}`;if(u){const y=t.querySelector(".st-pw-wb-list");y.innerHTML=A,y.scrollTop=0,m();return}t.innerHTML=`
      <div class="st-pw-wb-dialog" role="dialog" aria-modal="true">
        <div class="st-pw-modal-header">
          <div class="st-pw-header-left">
            <span class="st-pw-modal-title">${P(e)}</span>
            <span class="st-pw-header-meta">${h} / ${b.length} 启用</span>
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
          <input type="search" autocomplete="off" class="text_pole st-pw-wb-search-input st-pw-themed-search" placeholder="搜索标题、关键词或内容…" value="${v(s)}" />
          <div class="st-pw-wb-filter-tabs">
            <button type="button" class="st-pw-filter-pill ${n==="all"?"active":""}" data-filter="all">全部 (${b.length})</button>
            <button type="button" class="st-pw-filter-pill ${n==="constant"?"active":""}" data-filter="constant">常驻 (${$})</button>
            <button type="button" class="st-pw-filter-pill ${n==="keyword"?"active":""}" data-filter="keyword">关键词 (${g})</button>
            <button type="button" class="st-pw-filter-pill ${n==="disabled"?"active":""}" data-filter="disabled">停用 (${C})</button>
          </div>
          <div class="st-pw-wb-bulk-btns">
            <button type="button" class="menu_button st-pw-mini-btn st-pw-wb-enable-all">全开</button>
            <button type="button" class="menu_button st-pw-mini-btn st-pw-wb-disable-all">全关</button>
          </div>
        </div>

        <div class="st-pw-wb-list">
          ${A}
        </div>
      </div>
    `,t.querySelector(".st-pw-close-wb-modal")?.addEventListener("click",()=>{t.classList.add("st-pw-hidden")}),t.querySelector(".st-pw-wb-jump-host-btn")?.addEventListener("click",()=>{t.classList.add("st-pw-hidden"),qe(e,{fromWardrobeModal:!0})});const E=t.querySelector(".st-pw-wb-search-input");let f=!1;const S=y=>{s!==y.value&&(s=y.value,c(!0))};E?.addEventListener("compositionstart",()=>{f=!0}),E?.addEventListener("compositionend",y=>{f=!1,S(y.target)}),E?.addEventListener("input",y=>{f||y.isComposing||S(y.target)}),t.querySelectorAll(".st-pw-filter-pill").forEach(y=>{y.addEventListener("click",()=>{n=y.getAttribute("data-filter")||"all",c()})}),t.querySelector(".st-pw-wb-add-entry-btn")?.addEventListener("click",async()=>{const y=Object.keys(a.entries||{}).map(Number).filter(Number.isFinite),x=y.length?Math.max(...y)+1:0,d=String(x);a.entries[d]={uid:x,key:[],keysecondary:[],comment:`新条目 #${x+1}`,content:"",constant:!0,vectorized:!1,selective:!0,selectiveLogic:0,addMemo:!0,order:100,position:0,disable:!1,excludeRecursion:!1,preventRecursion:!1,delayUntilRecursion:!1,probability:100,useProbability:!0,depth:4,group:"",groupOverride:!1,groupWeight:100,scanDepth:null,caseSensitive:null,matchWholeWords:null,useGroupScoring:null,automationId:"",role:null,sticky:0,cooldown:0,delay:0},r=d,n="all",await Pt(e,a),c()}),t.querySelector(".st-pw-wb-enable-all")?.addEventListener("click",async()=>{for(const y of l)a.entries?.[y._key]&&(a.entries[y._key].disable=!1);await Pt(e,a),c()}),t.querySelector(".st-pw-wb-disable-all")?.addEventListener("click",async()=>{for(const y of l)a.entries?.[y._key]&&(a.entries[y._key].disable=!0);await Pt(e,a),c()}),m()}function m(){t.querySelectorAll(".st-pw-wb-toggle-enable").forEach(u=>{u.addEventListener("change",async b=>{const h=b.target.getAttribute("data-entry-key");h&&a.entries?.[h]&&(a.entries[h].disable=!b.target.checked,await Pt(e,a),c())})}),t.querySelectorAll(".st-pw-wb-toggle-constant").forEach(u=>{u.addEventListener("click",async b=>{b.stopPropagation();const h=u.getAttribute("data-entry-key");h&&a.entries?.[h]&&(a.entries[h].constant=!a.entries[h].constant,await Pt(e,a),c())})}),t.querySelectorAll(".st-pw-wb-jump-entry-btn").forEach(u=>{u.addEventListener("click",async b=>{b.stopPropagation();const h=u.getAttribute("data-entry-uid");t.classList.add("st-pw-hidden"),await qe(e,{fromWardrobeModal:!0,uid:h})})}),t.querySelectorAll(".st-pw-wb-expand-trigger").forEach(u=>{u.addEventListener("click",()=>{const b=u.getAttribute("data-entry-key");r=r===b?null:b,c()})}),t.querySelectorAll(".st-pw-save-entry-btn").forEach(u=>{u.addEventListener("click",async()=>{const b=u.getAttribute("data-entry-key"),h=u.closest(".st-pw-wb-row");if(!b||!h||!a.entries?.[b])return;const $=h.querySelector(".st-pw-edit-comment")?.value??"",g=h.querySelector(".st-pw-edit-keys")?.value??"",C=Number(h.querySelector(".st-pw-edit-order")?.value??100),_=h.querySelector(".st-pw-edit-content")?.value??"";a.entries[b].comment=$.trim(),a.entries[b].key=g.split(/[,，]/).map(A=>A.trim()).filter(Boolean),Number.isFinite(C)&&(a.entries[b].order=C),a.entries[b].content=_,await Pt(e,a),globalThis.toastr?.success?.("已保存"),r=null,c()})}),t.querySelectorAll(".st-pw-delete-entry-btn").forEach(u=>{u.addEventListener("click",async()=>{const b=u.getAttribute("data-entry-key");if(!b||!a.entries?.[b])return;const h=a.entries[b].comment||`#${b}`;await _t("删除世界书条目",`确定删除条目「${h}」吗？`)&&(delete a.entries[b],r=null,await Pt(e,a),c())})})}c()}async function Ka(t=[]){const e=X();if(!e.enabled)return{blocks:[],summary:[]};const a=bt();if(!a)return{blocks:[],summary:[]};const s=lt(a),n=Math.max(1,Number(e.scanDepth)||5),r=t.filter(c=>c&&typeof c=="object"&&!c.is_system).slice(-n).map(c=>String(c?.mes??"")).join(`
`).toLowerCase(),i=[],l=[];for(const c of s.traits)if(!(!c||!c.enabled||!String(c.content||"").trim()))if(c.triggerMode==="keyword"){const m=String(c.keywords||"").split(/[,，]/).map(u=>u.trim().toLowerCase()).filter(Boolean).find(u=>r.includes(u));if(!m)continue;i.push(`[${c.title||"设定"}]
${c.content.trim()}`),l.push({type:"trait",title:c.title||"未命名设定",reason:`关键词: ${m}`})}else i.push(`[${c.title||"设定"}]
${c.content.trim()}`),l.push({type:"trait",title:c.title||"未命名设定",reason:"常驻"});for(const c of s.extraWorldbooks)if(!(!c||!c.enabled||!c.name))try{let m=o.worldbookCache.get(c.name)?.data;m||(m=await ge(c.name));const u=Object.values(m?.entries||{});for(const b of u)if(!(!b||b.disable||!String(b.content||"").trim()))if(b.constant)i.push(b.content.trim()),l.push({type:"worldbook",book:c.name,title:b.comment||`#${b.uid}`,reason:"常驻"});else{const h=(Array.isArray(b.key)?b.key:[]).map($=>String($||"").trim().toLowerCase()).filter(Boolean).find($=>r.includes($));h&&(i.push(b.content.trim()),l.push({type:"worldbook",book:c.name,title:b.comment||`#${b.uid}`,reason:`关键词: ${h}`}))}}catch(m){console.warn(`[${tt}] 读取附加世界书「${c.name}」跳过:`,m)}return o.lastPromptInjectedSummary=l,{blocks:i,summary:l}}globalThis.PersonaWardrobe_interceptGeneration=async function(t,e,a,s){if(s!=="quiet")try{const{blocks:n}=await Ka(Array.isArray(t)?t:[]);if(!n.length||!Array.isArray(t)||t.length===0)return;const r={is_user:!1,is_system:!1,name:"Persona Wardrobe",send_date:Date.now(),mes:n.join(`

`),extra:{isSmallSys:!0,source:tt}},i=Math.max(0,t.length-1);t.splice(i,0,r)}catch(n){console.error(`[${tt}] 生成拦截器执行异常:`,n)}};function Me(t=null){re();const e=document.querySelector("#extensionsMenu"),a=document.querySelector("#extensionsMenuButton");e&&window.getComputedStyle(e).display!=="none"&&(a?a.click():e.style.display="none"),(!o.diskAvatarFetched||!o.diskAvatarSet||o.diskAvatarSet.size===0)&&ft().then(()=>{D(),qt({force:!0})});const s=et(),n=bt();t?o.selectedAvatarId=t:(!o.selectedAvatarId||!s.some(i=>i.avatarId===o.selectedAvatarId))&&(o.selectedAvatarId=n||s[0]?.avatarId||null);let r=document.querySelector("#stm_pw_wardrobe_modal");r||(r=document.createElement("div"),r.id="stm_pw_wardrobe_modal",r.className="st-pw-modal-backdrop",document.body.appendChild(r)),Vt(r),xt(r),r.classList.remove("st-pw-hidden"),qt({force:!0})}function Zs(){return`<div class="st-pw-bulk-header">
    <span class="st-pw-multi-count" aria-live="polite">已选 <strong class="st-pw-multi-count-num">${o.multiSelectedIds.size}</strong> 项</span>
    <div class="st-pw-bulk-header-actions">
      <button type="button" class="st-pw-multi-select-visible" title="全选当前列表中的可见人设">全选</button>
      <button type="button" class="st-pw-multi-invert-visible" title="反选当前列表中的可见人设">反选</button>
      <button type="button" class="st-pw-multi-clear" ${o.multiSelectedIds.size?"":"disabled"}>清空</button>
      <button type="button" class="st-pw-multi-exit">完成</button>
    </div>
  </div><div class="st-pw-bulk-search">
    <input type="text" id="st_pw_search_input" class="text_pole st-pw-sidebar-search st-pw-themed-search" aria-label="搜索要勾选的人设"
      placeholder="搜索要勾选的人设…" value="${v(o.searchQuery)}" autocomplete="off" />
  </div>`}function Ys(t,e,a,s){const n=o.multiSelectedIds.size?"":"disabled",r=(h,$,g,C="")=>`<button type="button" class="${g}" ${C}><i class="fa-solid fa-${h}" aria-hidden="true"></i><span>${$}</span></button>`,i=(h,$)=>`<option value="${v(h)}">${P($)}</option>`,l=(h,$,g)=>r($,g,"st-pw-open-bulk-choice",`data-pw-bulk-choice="${h}" data-pw-needs-selection ${n}`),c=o.activeFilter.startsWith("group:")?o.activeFilter.slice(6):"",m=(t.groups||[]).map(h=>i("add:"+h,"加入分组："+h)).join("")+i("__new__","新建分组并加入")+(c?i("remove:"+c,"从当前分组移出"):"")+i("__ungroup__","清空所选的全部分组"),u=e.map(h=>i(h.name,h.name===a?"当前角色："+h.name:h.name)).join("")+i("__custom_char__","手动输入角色名")+i("__clear_all_chars__","清空所选的角色绑定"),b=s.map(h=>i(h,"设为主书："+h)).join("")+i("__clear_book__","解绑主世界书");return`<footer class="st-pw-bulk-footer" aria-label="批量操作">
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
  </footer>`}function Qa(t,e,a,s){if(!o.multiSelectMode)return"";const n=o.multiSelectedIds.size,r=n===0?"disabled":"";return`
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
          ${(t.groups||[]).map(i=>`<option value="add:${v(i)}">加入分组：${P(i)}</option>`).join("")}
          <option value="__new__">+ 新建分组并加入…</option>
          ${o.activeFilter.startsWith("group:")?`<option value="remove:${v(o.activeFilter.slice(6))}">— 从当前分组「${P(o.activeFilter.slice(6))}」移出 —</option>`:""}
          <option value="__ungroup__">— 清空所选的全部自定义分组 —</option>
        </select>

        <select class="text_pole st-pw-multi-select-ctrl st-pw-multi-char-select" ${r} title="将已勾选的 User 一次性绑定到角色卡或清空绑定">
          <option value="">批量角色绑定…</option>
          ${a?`<option value="${v(a)}">★ 绑到当前：${P(a)}</option>`:""}
          ${e.filter(i=>i.name!==a).map(i=>`<option value="${v(i.name)}">绑到角色：${P(i.name)}</option>`).join("")}
          <option value="__custom_char__">+ 手动输入角色名绑定…</option>
          <option value="__clear_all_chars__">— 清空所选的全部角色绑定 —</option>
        </select>

        <select class="text_pole st-pw-multi-select-ctrl st-pw-multi-book-select" ${r} title="为已勾选的 User 批量设置或解绑主世界书">
          <option value="">批量设世界书…</option>
          ${s.map(i=>`<option value="${v(i)}">设为主书：${P(i)}</option>`).join("")}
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
  `}function Et(t,e,{currentGroupName:a=""}={}){const s=!!o.multiSelectMode,n=s&&o.multiSelectedIds.has(t.avatarId),r=!s&&e===t.avatarId,i=t.meta.extraWorldbooks.filter($=>$.enabled).length,l=t.meta.traits.filter($=>$.enabled).length,c=Array.isArray(t.meta.presets)?t.meta.presets.length:0,m=kt(t.avatarId),u=m.charCount>0||m.chatCount>0||m.durationMs>0,b=Ct(t.avatarId),h=o.whitePlaceholderIds.has(t.avatarId)&&!o.resolvedExternalAvatars.has(t.avatarId)&&!X().avatarUrlCache?.[t.avatarId];return`
    <div class="st-pw-persona-item ${s?"is-multi-mode":""} ${n?"is-multi-checked":""} ${r?"is-selected":""} ${t.isActive?"is-active-user":""}" data-avatar-id="${v(t.avatarId)}">
      ${s?`<input type="checkbox" class="st-pw-multi-check" data-avatar-id="${v(t.avatarId)}" ${n?"checked":""} aria-label="勾选 ${v(t.name)}" />`:""}
      <img class="st-pw-item-avatar b-loaded loaded ${h?"st-pw-placeholder-pending":""}" src="${v(t.avatarUrl)}" data-real-src="${v(t.avatarUrl)}" data-no-lazy="1" data-loaded="true" data-avatar-id="${v(t.avatarId)}" data-fallback-src="${v(b)}" decoding="async" alt="" />
      <div class="st-pw-item-main">
        <div class="st-pw-item-title-line">
          <span class="st-pw-item-name" title="${v(t.name)}">${P(t.name)}</span>
          ${t.title?`<span class="st-pw-tiny-tag" title="人设称号/副标题：${v(t.title)}">${P(t.title)}</span>`:""}
          ${xa(t.meta,{excludeGroup:a,maxVisible:1})}
          ${t.isLukerCharacterOnly?'<span class="st-pw-tiny-tag" title="Luker 角色卡专属人设 (Character Only)">卡内专属</span>':""}
        </div>
        <div class="st-pw-item-sub-line">
          ${t.lorebook?`<span class="st-pw-item-book">${P(t.lorebook)}</span>`:'<span class="st-pw-muted">未绑书</span>'}
          ${i?`<span>+${i}书</span>`:""}
          ${l?`<span>· ${l}设定</span>`:""}
          ${c?`<span>· ${c}快照</span>`:""}
          ${(t.meta.boundCharacters?.length||0)===1?`<span title="绑定角色：${v(t.meta.boundCharacters[0])}">· 绑:${P(t.meta.boundCharacters[0])}</span>`:(t.meta.boundCharacters?.length||0)>=2?`<span title="${v(t.meta.boundCharacters.join(" / "))}">· 绑${t.meta.boundCharacters.length}卡</span>`:""}
          ${u?`<span class="st-pw-usage-badge" title="已聊 ${m.charCount} 个角色卡 · ${m.chatCount} 个聊天档 · 累计 ${Ve(m.durationMs)}">· ${m.charCount}角/${m.chatCount}档/${Ge(m.durationMs)}</span>`:""}
        </div>
      </div>
      <div class="st-pw-item-actions">
        <button type="button" class="st-pw-fav-btn ${t.meta.favorite?"is-fav":""}" data-avatar-id="${v(t.avatarId)}" title="收藏">
          <i class="fa-${t.meta.favorite?"solid":"regular"} fa-star"></i>
        </button>
        ${t.isActive?'<span class="st-pw-active-label">当前</span>':s?"":`<button type="button" class="menu_button st-pw-mini-btn st-pw-use-persona-btn" data-avatar-id="${v(t.avatarId)}">使用</button>`}
      </div>
    </div>
  `}function wt(t,e){return e?[t.name,t.avatarId,t.description,t.lorebook,...nt(t.meta),t.meta.note,...t.meta.tags||[],...t.meta.boundCharacters||[],...(t.meta.extraWorldbooks||[]).map(a=>a.name),...(t.meta.traits||[]).map(a=>`${a.title} ${a.keywords}`)].join(" ").toLowerCase().includes(e):!0}function Ja(t,e,a,s,n=!1){const r=t.filter(g=>g.isLukerCharacterOnly).length,i=t.length-r,l=t.filter(g=>g.meta.favorite).length,c=t.filter(g=>{const C=kt(g.avatarId);return C.chatCount>0||C.durationMs>0}).length;if(n){const g=(C,_,A)=>`<button type="button" class="st-pw-filter-pill ${o.activeFilter===C?"active":""}"
      data-filter="${C}" aria-pressed="${o.activeFilter===C}"><span>${_}</span><small>${A}</small></button>`;return`<div class="st-pw-group-tabs st-pw-four-filters">
      ${g("all","全部",t.length)}
      ${g("global","全局",i)}
      ${g("dedicated","卡内专属",r)}
      ${g("chatted","已聊过",c)}
    </div>`}const m=[];o.lastExcludedOrphanCount>0&&m.push(`已过滤 ${o.lastExcludedOrphanCount} 条无头像残留`),o.lastMergedDuplicateCount>0&&m.push(`已合并 ${o.lastMergedDuplicateCount} 条跨卡同名重复`);const u=e.find(g=>g.isCurrentChar)||null,b=e.filter(g=>!g.isCurrentChar),h=b.length>=2,$=o.activeFilter.startsWith("char:")&&(!u||o.activeFilter!==u.id);return`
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
            <button type="button" class="st-pw-filter-pill ${o.activeFilter===u.id?"active":""}" data-filter="${v(u.id)}" title="当前打开角色绑定的 User">
              <i class="fa-solid fa-user-tag"></i> ${P(u.name)} (${u.members.length})
            </button>
          `:""}
      ${h?`
            <select class="text_pole st-pw-char-filter-select ${$?"is-active-select":""}" title="按绑定角色筛选 User（避免大量连线角色撑满屏幕）">
              <option value="all">按角色筛选 (${e.length})…</option>
              ${e.map(g=>`<option value="${v(g.id)}" ${o.activeFilter===g.id?"selected":""}>${g.isCurrentChar?"★ ":""}${P(g.name)} (${g.members.length})</option>`).join("")}
            </select>
          `:b.map(g=>`
                  <button type="button" class="st-pw-filter-pill ${o.activeFilter===g.id?"active":""}" data-filter="${v(g.id)}" title="角色绑定的 User 自动分组">
                    <i class="fa-solid fa-user-tag"></i> ${P(g.name)} (${g.members.length})
                  </button>
                `).join("")}
      ${(()=>{const g=Zt(a),C=o.activeFilter.startsWith("group:")||o.activeFilter.startsWith("gparent:");return g.length<=3&&a.length<=4?g.map(_=>_.kind==="parent"?`
                  <button type="button" class="st-pw-filter-pill ${o.activeFilter===_.sectionId?"active":""}" data-filter="${v(_.sectionId)}" title="筛选大类「${v(_.parentName)}」及其全部子分组">
                    <i class="fa-solid fa-folder-open"></i> ${P(_.parentName)} (${_.uniqueCount})
                  </button>
                `:`
                  <button type="button" class="st-pw-filter-pill ${o.activeFilter===_.group.id?"active":""}" data-filter="${v(_.group.id)}">
                    ${P(_.group.name)} (${_.group.members.length})
                  </button>
                `).join(""):`
          <select class="text_pole st-pw-char-filter-select st-pw-group-filter-select ${C?"is-active-select":""}" title="按自定义大类或子分组筛选 User">
            <option value="all">按分组筛选 (${a.length})…</option>
            ${g.map(_=>{if(_.kind==="leaf")return`<option value="${v(_.group.id)}" ${o.activeFilter===_.group.id?"selected":""}>📁 ${P(_.group.name)} (${_.group.members.length})</option>`;const A=`<option value="${v(_.sectionId)}" ${o.activeFilter===_.sectionId?"selected":""}>📁 ${P(_.parentName)} · 全部 (${_.uniqueCount})</option>`,E=_.children.map(f=>`<option value="${v(f.group.id)}" ${o.activeFilter===f.group.id?"selected":""}>　├ 📂 ${P(f.childName)} (${f.group.members.length})</option>`).join("");return A+E}).join("")}
          </select>
        `})()}
      ${(e.length>0||a.length>0)&&s.length>0?`<button type="button" class="st-pw-filter-pill ${o.activeFilter==="ungrouped"?"active":""}" data-filter="ungrouped">未分组 (${s.length})</button>`:""}
    </div>
    ${m.length>0?`<div class="st-pw-dedup-notice">${P(m.join(" · "))}</div>`:""}
  `}function Xa(t,e,a,s){const n=s.find(r=>r.id===a)||s[0];return`<div class="st-pw-choice-field">
    <span class="st-pw-choice-label">${P(e)}</span>
    <button type="button" class="st-pw-picker-trigger st-pw-open-filter-picker"
      data-pw-filter-picker="${t}" data-pw-filter-selected="${v(n.id)}"
      aria-label="${v(e+"："+n.label)}" aria-haspopup="dialog">
      <span>${P(n.label)}</span><i class="fa-solid fa-chevron-right" aria-hidden="true"></i>
    </button>
    <template>${s.map(r=>`<option value="${v(r.id)}">${P(r.label)}</option>`).join("")}</template>
  </div>`}function tr(t,e,a,s){const n=o.activeFilter,r=!["all","global","dedicated","chatted"].includes(n),i=Zt(a),l=(u,b,h)=>`<button type="button" class="st-pw-filter-pill ${n===u?"active":""}"
    data-filter="${u}" aria-pressed="${n===u}">${b} (${h})</button>`,c=[{id:"all",label:`全部角色 (${e.length})`},...e.map(u=>({id:u.id,label:(u.isCurrentChar?"★ ":"")+u.name+" ("+u.members.length+")"}))],m=[{id:"all",label:`全部分组 (${a.length})`},...i.flatMap(u=>u.kind==="leaf"?[{id:u.group.id,label:u.group.name+" ("+u.uniqueCount+")"}]:[{id:u.sectionId,label:u.parentName+" · 全部 ("+u.uniqueCount+")"},...u.children.map(b=>({id:b.group.id,label:"　├ "+b.childName+" ("+b.group.members.length+")"}))])];return`<details class="st-pw-action-menu st-pw-quiet-menu st-pw-filter-menu ${r?"is-filtering":""}">
    <summary class="st-pw-quiet-icon st-pw-filter-trigger" aria-label="筛选"><i class="fa-solid fa-filter" aria-hidden="true"></i><span>筛选</span></summary>
    <div class="st-pw-action-menu-items st-pw-filter-card">
      <div class="st-pw-filter-heading"><strong>更多筛选</strong><button type="button" class="st-pw-filter-pill st-pw-filter-reset" data-filter="all">重置</button></div>
      <div class="st-pw-filter-field"><span>快捷标签</span><div class="st-pw-filter-chips">
        ${l("fav",'<i class="fa-solid fa-star" aria-hidden="true"></i> 收藏',t.filter(u=>u.meta.favorite).length)}
        ${l("ungrouped","未分组",s.length)}
      </div></div>
      ${Xa("character","按角色筛选",n,c)}
      ${Xa("group","按分组筛选",n,m)}
    </div>
  </details>`}function ve(t,e,a=""){return`<details class="st-pw-action-menu st-pw-quiet-menu">
    <summary class="${a?"menu_button st-pw-mini-btn st-pw-primary-btn":"st-pw-quiet-icon"}" aria-label="${v(t)}" title="${v(t)}">${a||'<i class="fa-solid fa-ellipsis" aria-hidden="true"></i>'}</summary>
    <div class="st-pw-action-menu-items">${e}</div>
  </details>`}function er(t,e){const a=Zt(t),s=a.find(l=>l.kind==="parent"&&l.parentName===e),n=(l,c,m,u,b,h)=>`<button type="button" class="st-pw-quiet-icon ${h?"st-pw-move-parent-group-btn":"st-pw-move-group-btn"}"
      ${h?"data-parent-name":"data-group-name"}="${v(l)}" data-move-dir="${c}"
      aria-label="${v(m+" "+l)}" title="${m}" ${b?"":"disabled"}><i class="fa-solid fa-${u}" aria-hidden="true"></i></button>`,r=({name:l,label:c,count:m,index:u,total:b,isTop:h,group:$,children:g})=>{const C=$?.isSameNameGroup?"fa-solid fa-user-group":"fa-regular fa-folder";return`<div class="st-pw-folder-section st-pw-reorder-unit" data-pw-order-name="${v(l)}">
      <div class="st-pw-folder-header">
        <button type="button" class="st-pw-folder-title-wrap st-pw-drag-group"
          title="拖动以调整顺序，也可用方向键" aria-label="${v("拖动 "+c)}">
          <span class="st-pw-drag-dots" aria-hidden="true">⠿</span><i class="${C} st-pw-folder-icon" aria-hidden="true"></i>
          <span class="st-pw-folder-name">${P(c)}</span>
          <span class="st-pw-folder-count">${m}</span>
          ${$?.isSameNameGroup?'<span class="st-pw-tiny-tag st-pw-samename-tag">同名</span>':""}
          ${g?`<span class="st-pw-tiny-tag">${g}子组</span>`:""}
        </button>
        <div class="st-pw-folder-actions st-pw-sort-arrows">
          ${n(l,"top","置顶","angles-up",u>0,h)}
          ${n(l,"up","上移","arrow-up",u>0,h)}
          ${n(l,"down","下移","arrow-down",u<b-1,h)}
        </div>
      </div>
    </div>`},i=s?s.children.map((l,c)=>r({name:l.group.name,label:l.childName,count:l.group.members.length,index:c,total:s.children.length,group:l.group,isTop:!1})):a.map((l,c)=>r({name:l.key,label:l.key,count:l.uniqueCount,index:c,total:a.length,group:l.kind==="leaf"?l.group:l.directGroup,children:l.children?.length,isTop:!0}));return`<section class="st-pw-reorder-body" aria-label="调整分组顺序" data-pw-order-parent="${v(s?.parentName||"")}">
    <header class="st-pw-reorder-head"><strong>${s?P(s.parentName)+" · 子组顺序":"调整分组顺序"}</strong>
      <button type="button" class="menu_button st-pw-mini-btn st-pw-primary-btn st-pw-finish-reorder">完成</button>
    </header>
    <div class="st-pw-reorder-rows">${i.join("")||'<p class="st-pw-muted-hint">还没有可调整的分组。</p>'}</div>
  </section>`}function ar(t){const e=t.querySelector(".st-pw-reorder-body"),a=e?.querySelector(".st-pw-reorder-rows");if(!a)return;const s=Array.from(a.children).filter(b=>b.hasAttribute("data-pw-order-name"));if(s.length<2)return;const n=e.dataset.pwOrderParent||"",r=(b,h,$)=>{const g=X(),C=Ce(g,!0),_=Ss(C,b.dataset.pwOrderName,h.dataset.pwOrderName,$,n);_.length===C.length&&_.some((A,E)=>A!==C[E])&&Ke(g,_)};let i=null,l=0;const c=()=>{if(!i)return;const b=a.getBoundingClientRect();if(i.x<b.left-20||i.x>b.right+20||i.y<b.top-24||i.y>b.bottom+24){i.target?.removeAttribute("data-pw-drop"),i.target=null;return}const h=s.filter(_=>_!==i.source),$=h.find(_=>_.getBoundingClientRect().bottom>=i.y)||h.at(-1);if(!$)return;const g=$.getBoundingClientRect(),C=i.y>(g.top+g.bottom)/2;$!==i.target&&i.target?.removeAttribute("data-pw-drop"),i.target=$,i.after=C,$.dataset.pwDrop=C?"after":"before"},m=()=>{if(!i||!a.isConnected||!i.moved){l=0;return}const b=a.getBoundingClientRect();if(i.x>=b.left-20&&i.x<=b.right+20&&i.y>=b.top-24&&i.y<=b.bottom+24){const h=Math.min(48,b.height/4);i.y<b.top+h?a.scrollTop-=8:i.y>b.bottom-h&&(a.scrollTop+=8),c()}l=requestAnimationFrame(m)},u=(b,h)=>{if(!i||b.pointerId!==i.id)return;h&&i.moved&&c();const $=i;i=null,cancelAnimationFrame(l),l=0,$.source.classList.remove("is-group-dragging"),$.target?.removeAttribute("data-pw-drop"),h&&$.moved&&$.target&&r($.source,$.target,$.after)};for(const[b,h]of s.entries()){const $=h.querySelector(".st-pw-drag-group");$.addEventListener("pointerdown",g=>{i||g.button!==0||!g.isPrimary||($.setPointerCapture(g.pointerId),i={id:g.pointerId,source:h,initial:g.clientY,x:g.clientX,y:g.clientY,moved:!1,target:null})}),$.addEventListener("pointermove",g=>{!i||g.pointerId!==i.id||(i.x=g.clientX,i.y=g.clientY,!i.moved&&Math.abs(i.y-i.initial)>=5&&(i.moved=!0,h.classList.add("is-group-dragging"),l=requestAnimationFrame(m)),i.moved&&c())}),$.addEventListener("pointerup",g=>u(g,!0)),$.addEventListener("pointercancel",g=>u(g,!1)),$.addEventListener("lostpointercapture",g=>u(g,!1)),$.addEventListener("keydown",g=>{const C=g.key==="ArrowUp"?s[b-1]:g.key==="ArrowDown"?s[b+1]:null;C&&(g.preventDefault(),g.stopPropagation(),r(h,C,g.key==="ArrowDown"),Array.from(t.querySelectorAll("[data-pw-order-name]")).find(_=>_.dataset.pwOrderName===h.dataset.pwOrderName)?.querySelector(".st-pw-drag-group")?.focus({preventScroll:!0}))})}}function Za(t,e,a=!1){const s=t.sortBy||"default",n=t.viewMode||"standard",r=[{id:"default",label:"默认排序"},{id:"recent",label:"最近使用"},{id:"duration",label:"聊天时长"},{id:"chats",label:"聊天档数"},{id:"fav",label:"收藏优先"},{id:"name",label:"名称 A-Z"}],i=`<details class="st-pw-action-menu st-pw-quiet-menu st-pw-inline-sort">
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
  `}function Ya({mode:t="inline",compact:e=!1,customGroups:a=[],filterMenu:s="",searchId:n,charSelectId:r,hostChars:i,currentCharName:l,settings:c,sameNameBuckets:m=[]}){const u=t==="inline",b=u?"st-pw-inline-create-btn":"st-pw-modal-create-btn",h=u?"st-pw-inline-upload-btn":"st-pw-modal-upload-btn",$=u?"st-pw-inline-add-group-btn":"st-pw-add-group-btn";c.sortBy,c.viewMode;const g=Array.isArray(m)?m.length:0,C=`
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
      <input type="text" id="${v(n)}" data-stn-part="search" class="text_pole st-pw-sidebar-search st-pw-themed-search" placeholder="搜索人设、分组、世界书…" value="${v(o.searchQuery)}" autocomplete="off" />
      <button type="button" class="menu_button st-pw-mini-btn st-pw-toggle-multi-btn ${o.multiSelectMode?"is-active-mode":""}" title="开启多选模式，批量移入分组、绑卡、绑世界书、导出分享包或删除">
        ${o.multiSelectMode?`完成${o.multiSelectedIds.size>0?` (${o.multiSelectedIds.size})`:""}`:"多选"}
      </button>
      <details class="st-pw-action-menu">
        <summary class="menu_button st-pw-mini-btn st-pw-primary-btn" title="新建人设">+ 新建</summary>
        <div class="st-pw-action-menu-items">
          <button type="button" class="menu_button st-pw-mini-btn ${b}">空白人设</button>
          <button type="button" class="menu_button st-pw-mini-btn ${h}">用头像新建</button>
        </div>
      </details>
      <button type="button" class="menu_button st-pw-mini-btn st-pw-import-share-pack-btn" title="导入人设分享包或酒馆人设备份，支持多选 JSON、ZIP、RAR">
        <i class="fa-solid fa-file-import" aria-hidden="true"></i> 导入
      </button>
    </div>

    <div class="st-pw-list-tools">
      <div class="st-pw-list-tools-buttons">
      <button type="button" class="menu_button st-pw-mini-btn st-pw-scan-history-btn" ${o.isScanningHistory?"disabled":""} title="扫描全部历史聊天存档的使用时长与场次">
        <i class="fa-solid fa-${o.isScanningHistory?"spinner fa-spin":"chart-simple"}"></i> ${o.isScanningHistory?P(o.scanProgressText||"扫描中…"):"扫描统计"}
      </button>
      <button type="button" class="menu_button st-pw-mini-btn st-pw-toggle-samename-btn ${c.autoGroupSameName?"is-active-mode":""}" title="开启后，名字相同的多个人设（≥2 个同名）将自动归为一组">
        <i class="fa-solid fa-user-group"></i> 同名成组${g>0?` (${g})`:""}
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
      <select id="${v(r)}" class="text_pole st-pw-flex-select" title="选一个角色卡，把多个人设绑到它下面自动归为一组">
        <option value="">+ 按角色绑一组人设…</option>
        ${l?`<option value="${v(l)}">当前角色：${P(l)}</option>`:""}
        ${i.filter(S=>S.name!==l).map(S=>`<option value="${v(S.name)}">${P(S.name)}</option>`).join("")}
      </select>
    </div>
    </div>

    ${Za(c,$)}
  `;if(!e)return C;const _=C.indexOf('<div class="st-pw-inline-left-top">'),A=document.createElement("template");A.innerHTML=C.slice(_);const E=S=>A.content.querySelector(S)?.outerHTML||"",f=S=>`<i class="fa-solid fa-${S}" aria-hidden="true"></i> `;return C.slice(0,_)+`<div class="st-pw-compact-search">
      ${f("magnifying-glass")}${E(".st-pw-sidebar-search")}
      ${ve("新建菜单",'<button type="button" class="st-pw-open-weaver-btn"><i class="fa-solid fa-wand-magic-sparkles" aria-hidden="true"></i><span>AI 编织人设 / NPC / 开场白</span></button>'+E("."+b)+E("."+h),"+ 新建")}
    </div>
    <div class="st-pw-home-quick-actions">
      ${E(".st-pw-import-share-pack-btn")}
      ${E(".st-pw-toggle-multi-btn").replace(`>
        `,`>
        `+f("square-check"))}
      ${s}
      <div class="st-pw-organize-wrap">${ve("整理人设",`
        <span class="st-pw-menu-section">分组整理</span>
        <button type="button" class="st-pw-toggle-samename-btn ${c.autoGroupSameName?"is-active-mode":""}" aria-pressed="${!!c.autoGroupSameName}">
          ${f("user-group")}<span>同名成组</span>${g?`<small>${g}</small>`:""}
        </button>
        <button type="button" class="st-pw-open-character-picker" ${i.length?"":"disabled"}>
          ${f("link")}<span>按角色绑一组人设</span>${f("chevron-right")}
        </button>
        <button type="button" class="st-pw-fold-all-btn">${f("arrows-up-down")}<span>全部收起</span></button>
        <button type="button" class="st-pw-open-reorder" ${a.length?"":"disabled"}>${f("sort")}<span>调整分组顺序</span></button>
        <span class="st-pw-menu-section">数据维护</span>
        <button type="button" class="st-pw-preview-active-prompt-btn">${f("eye")}<span>生效预览</span></button>
        <button type="button" class="st-pw-scan-history-btn st-pw-home-scan-btn" ${o.isScanningHistory?"disabled":""}>${f("chart-simple")}<span>扫描使用统计</span></button>
        <button type="button" class="st-pw-sync-cloud-avatars-btn">${f("rotate-right")}<span>刷新头像</span></button>
        <button type="button" class="st-pw-open-native-persona-btn">${f("arrow-up-right-from-square")}<span>酒馆原生人设面板</span></button>
      `)}<span class="st-pw-scan-indicator" aria-hidden="true" hidden></span></div>
    </div>`}function sr(t){if(!t)return'<div class="st-pw-active-banner">暂无生效人设，请从下方选择或新建</div>';const e=fa({kind:"persona",id:t.avatarId})||t.avatarUrl,a=ks(t.description)||"还没有人设描述，点此补充";return`<button type="button" class="st-pw-active-banner st-pw-active-persona-link" data-avatar-id="${v(t.avatarId)}"
      aria-label="编辑当前人设：${v(t.name)}" aria-describedby="st_pw_active_bio">
    <img class="st-pw-active-avatar b-loaded loaded" src="${v(e)}" alt="" decoding="async"
      data-no-lazy="1" data-loaded="true" data-real-src="${v(e)}" data-avatar-id="${v(t.avatarId)}"
      data-fallback-src="${v(Ct(t.avatarId))}" />
    <span class="st-pw-active-copy">
      <span class="st-pw-active-head"><strong>${v(t.name)}</strong>
        <span class="st-pw-active-status"><span class="st-pw-active-dot" aria-hidden="true"></span>当前生效</span>
      </span>
      <span id="st_pw_active_bio" class="st-pw-active-bio">${v(a)}</span>
    </span>
    <span class="st-pw-active-edit" aria-hidden="true">编辑
      <svg viewBox="0 0 12 12" width="12" height="12" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="m4 2 4 4-4 4"/></svg>
    </span>
  </button>`}function qt({force:t=!1,snapshot:e}={}){const a=document.querySelector("#stm_pw_wardrobe_modal");if(!a||a.classList.contains("st-pw-hidden")||!t&&document.activeElement&&a.contains(document.activeElement)&&(document.activeElement.tagName==="INPUT"||document.activeElement.tagName==="TEXTAREA"||document.activeElement.tagName==="SELECT")&&document.activeElement.type!=="checkbox")return;const s=X(),n=e??et(),r=ta(),i=te(),l=At()?.name||"",{characterGroups:c,customGroups:m,ungroupedMembers:u,sameNameBuckets:b}=Wt(n),h=n.find(I=>I.isActive)||null,$=n.find(I=>I.avatarId===o.selectedAvatarId)||h||n[0]||null;if($&&o.selectedAvatarId!==$.avatarId&&(o.selectedAvatarId=$.avatarId),o.activeFilter.startsWith("char:")&&!c.some(I=>I.id===o.activeFilter)&&(o.activeFilter="all"),o.activeFilter.startsWith("group:")&&!m.some(I=>I.id===o.activeFilter)&&(o.activeFilter="all"),o.activeFilter.startsWith("gparent:")){const I=o.activeFilter.slice(8);m.some(O=>ot(O.name).parent===I)||(o.activeFilter="all")}const g=o.searchQuery.trim().toLowerCase(),C=h?h.meta:null,_=C?C.extraWorldbooks.filter(I=>I.enabled&&I.name):[],A=C?C.traits.filter(I=>I.enabled&&String(I.content||"").trim()):[],E=a.classList.contains("stm-embedded-wardrobe"),f=E&&o.multiSelectMode,S=E?o.inlineOptions:null,y=S?.detail,x=E&&!f&&(o.wardrobeDetailPage||!!y),d=E&&!f&&!y&&o.wardrobeReorderParent!==null;if(y){const{avatarId:I,name:O,title:H,avatarUrl:Q}=$??{};y.select($?{avatarId:I,name:O,title:H,avatarUrl:Q}:null)}const p=E?Za(s,"st-pw-add-group-btn",!0):"",w=E?`${sr(h)}
  ${h?.lorebook||_.length||A.length?`<div class="st-pw-active-extras">
    ${h?.lorebook?`<span>世界书：${P(h.lorebook)}</span>
      <button type="button" class="st-pw-act-popup-book" data-book="${v(h.lorebook)}">条目</button>
      <button type="button" class="st-pw-act-jump-book" data-book="${v(h.lorebook)}">跳转</button>`:""}
    ${_.length||A.length?`<span>附加书 ${_.length} · 随身设定 ${A.length}</span>`:""}
  </div>`:""}`:"",k=`
    <div class="st-pw-wardrobe-dialog" role="dialog" aria-modal="true">
      ${E?"":`<div class="st-pw-modal-header">
        <div class="st-pw-header-left">
          ${E?"":'<span class="st-pw-modal-title">人设管理</span>'}
          <span class="st-pw-header-meta">当前生效：<strong>${P(h?h.name:"无")}</strong></span>
          ${h?.lorebook?`
                <span class="st-pw-header-divider">·</span>
                <span class="st-pw-header-meta">世界书：<strong>${P(h.lorebook)}</strong></span>
                <button type="button" class="menu_button st-pw-mini-btn st-pw-act-popup-book" data-book="${v(h.lorebook)}">条目</button>
                <button type="button" class="menu_button st-pw-mini-btn st-pw-act-jump-book" data-book="${v(h.lorebook)}">跳转</button>
              `:""}
          ${_.length||A.length?`<span class="st-pw-header-divider">·</span><span class="st-pw-header-meta">附加书 ${_.length} · 随身设定 ${A.length}</span>`:""}
        </div>
        <div class="st-pw-modal-header-actions">
          <button type="button" class="menu_button st-pw-mini-btn st-pw-preview-active-prompt-btn">生效预览</button>
          ${E?"":'<button type="button" class="menu_button st-pw-mini-btn st-pw-refresh-host-btn" title="同步列表"><i class="fa-solid fa-rotate"></i></button>'}
          <button type="button" class="menu_button st-pw-mini-btn st-pw-close-wardrobe-btn" title="关闭"><i class="fa-solid fa-xmark"></i> 关闭</button>
        </div>
      </div>`}

      <div class="st-pw-workbench ${f?"st-pw-bulk-mode":""} ${x?"st-pw-show-detail":"st-pw-show-list"}${y?" st-pw-external-detail":""}"${o.desktopSidebarWidth?` style="--st-pw-sidebar-w:${o.desktopSidebarWidth}px"`:""}>
        <aside class="st-pw-sidebar" tabindex="-1" aria-label="人设列表">
          ${f?Zs():`${E?'<div class="st-pw-wardrobe-home-card">'+w:""}
          ${Ya({mode:"modal",compact:E,customGroups:m,filterMenu:E?tr(n,c,m,u):"",searchId:"st_pw_search_input",charSelectId:"st_pw_create_char_group_select",hostChars:i,currentCharName:l,settings:s,sameNameBuckets:b})}

          ${Ja(n,c,m,u,E)}
          ${E?`<div class="st-pw-scan-status" hidden>
            <div class="st-pw-scan-status-line"><i class="fa-solid fa-rotate-right" aria-hidden="true"></i>
              <span data-pw-scan-label role="status"></span><strong data-pw-scan-count></strong>
            </div><progress aria-label="扫描使用统计进度"></progress>
          </div></div>`:""}
          ${E&&!d?'<div class="st-pw-mobile-band" aria-hidden="true"></div>':""}
          ${d?"":p}
          ${d||E?"":Qa(s,i,l,r)}`}

          <!-- 分组树列表：同一角色下绑的多个 User 自动归在一组，自定义组也自动归在一组 -->
          <div class="st-pw-persona-list is-view-${v(f?"standard":s.viewMode||"standard")}" ${d?"hidden":""}>
            ${da(n,$?.avatarId,c,m,u,g,E)}
          </div>
          ${d?er(m,o.wardrobeReorderParent):""}
          ${f?Ys(s,i,l,r):""}
        </aside>

        <div class="st-pw-column-resize" role="separator" aria-label="调整人设列表宽度" aria-orientation="vertical" tabindex="0"></div>
        <main class="st-pw-detail-pane">
          ${$?y?"<div data-st-pw-inline-detail></div>":or($,r,i,l,s,!!S?.openAvatarRotation,E):'<div class="st-pw-empty-state">未选择 User</div>'}
        </main>
      </div>
    </div>
  `;if(a.childElementCount>0&&k===o.lastModalRenderedHtml)return;const T=a.querySelector(".st-pw-persona-list"),q=a.querySelector(".st-pw-detail-pane"),N=T?.clientHeight?T.scrollTop:o.savedModalListScrollTop,U=a.querySelector(".st-pw-reorder-rows")?.scrollTop||0,F=q?q.scrollTop:o.savedModalDetailScrollTop;o.lastModalRenderedHtml=k,a.wardrobePopoverCleanup?.(),a.wardrobeCharacterPickerCleanup?.(),a.innerHTML=k,y&&a.querySelector("[data-st-pw-inline-detail]")?.append(y.element),xt(a),Ue(a,$,n),ar(a),Ze(a),nr(a),$&&S?.openAvatarRotation&&a.querySelector(".st-pw-avatar-rotation-btn")?.addEventListener("click",()=>{const I=o.wardrobeDraft;if(I?.id===$.avatarId&&(I.desc!==I.saved.desc||I.note!==I.saved.note)){zt("warning","人设有改动，请先保存再设置头像轮换。"),a.querySelector("#st_pw_save_base_desc_btn")?.focus({preventScroll:!0});return}S.openAvatarRotation($.avatarId)});const G=a.querySelector(".st-pw-persona-list"),Z=a.querySelector(".st-pw-detail-pane"),B=a.querySelector(".st-pw-reorder-rows");B&&(B.scrollTop=U),G&&(G.clientHeight&&(G.scrollTop=N),G.addEventListener("scroll",()=>{o.savedModalListScrollTop=G.scrollTop},{passive:!0})),Z&&(Z.scrollTop=F,Z.addEventListener("scroll",()=>{o.savedModalDetailScrollTop=Z.scrollTop},{passive:!0}))}function ts(t,e,a){return`
    <div class="st-pw-batch-box">
      <div class="st-pw-batch-head">
        <span>勾选要归入「<strong>${P(e)}</strong>」的 User：</span>
        <button type="button" class="st-pw-link-btn st-pw-close-batch">完成</button>
      </div>
      <div class="st-pw-batch-list">
        ${a.map(s=>{const n=t==="character"?s.meta.boundCharacters.some(r=>r.toLowerCase()===e.toLowerCase()):ze(s.meta,e);return`
              <label class="st-pw-batch-item">
                <input type="checkbox" class="st-pw-batch-check" data-target-type="${v(t)}" data-target-name="${v(e)}" data-avatar-id="${v(s.avatarId)}" ${n?"checked":""} />
                <span>${P(s.name)}</span>
              </label>
            `}).join("")}
      </div>
    </div>
  `}function ca(t,e,a=!1){const s=nt(t?.meta),n=(e.groups||[]).filter(r=>!s.includes(r));return`
    <div class="st-pw-char-chips-row st-pw-group-chips-row">
      ${s.length===0?a?"":'<span class="st-pw-muted" style="font-size:0.82rem;">未加入自定义分组</span>':s.map(r=>`
                  <span class="st-pw-char-chip st-pw-group-chip">
                    <span class="st-pw-group-chip-jump" data-group="${v(r)}" title="点击在左侧筛选该分组下的所有 User"><i class="fa-solid fa-folder" style="opacity:0.75;margin-right:3px;"></i>${P(r)}</span>
                    <button type="button" class="st-pw-chip-remove st-pw-group-chip-remove" data-group="${v(r)}" title="从分组「${v(r)}」移出">×</button>
                  </span>
                `).join("")}
      ${a?`<button type="button" class="st-pw-persona-add st-pw-pick-detail-group" aria-label="添加分组">+ 分组</button>
        <template class="st-pw-detail-group-options">
          ${n.map(r=>`<option value="add:${v(r)}">${P(r)}</option>`).join("")}
          <option value="__new__">新建自定义分组</option>
          ${s.length>=2?'<option value="__clear_all__">清空所属分组</option>':""}
        </template>`:`<select id="st_pw_detail_group" class="text_pole st-pw-char-add-select" title="将此 User 加入自定义分组（支持同时属于多个分组）">
        <option value="">+ 加入自定义分组…</option>
        ${n.map(r=>`<option value="add:${v(r)}">加入分组：${P(r)}</option>`).join("")}
        <option value="__new__">+ 新建自定义分组…</option>
        ${s.length>=2?`<option value="__clear_all__">— 清空所属分组 (${s.length}) —</option>`:""}
      </select>`}
    </div>
  `}function It({mode:t="create_group",targetName:e="",presetParent:a="",preselectedIds:s=[],draftParent:n=void 0,draftCustomParent:r="",draftGroupName:i=void 0,onSaved:l=null}={}){const c=X(),m=dt(et(),c.sortBy||"default"),u=String(e||"").trim(),b=String(a||"").split("/")[0].trim(),h=t==="create_group",$=t==="edit_group",g=t==="edit_group_meta",C=t==="edit_character",_=h||$||g,A=ot(u),E=Ms(c).filter(L=>h?!0:A.isSubgroup||L!==u);b&&!E.includes(b)&&E.unshift(b),A.isSubgroup&&A.parent&&!E.includes(A.parent)&&E.unshift(A.parent);const f=n!==void 0?String(n):h?b:A.isSubgroup?A.parent:"",S=String(r||""),y=i!==void 0?String(i):h?"":A.isSubgroup?A.child:A.fullName,x=Le(m),d=new Set(s.filter(Boolean));if(($||g)&&u){const L=(A.isSubgroup?A.child:A.fullName).toLowerCase();for(const j of m)(ze(j.meta,u)||c.autoGroupSameName&&na(j.name).toLowerCase()===L)&&d.add(j.avatarId)}else if(C&&u){const L=u.toLowerCase();for(const j of m)j.meta.boundCharacters.some(V=>V.toLowerCase()===L)&&d.add(j.avatarId)}const p=new Set(d);let w="",k="all",T="",q=[],N=document.querySelector("#st_pw_group_member_modal");N||(N=document.createElement("div"),N.id="st_pw_group_member_modal",N.className="st-pw-modal-backdrop st-pw-group-picker-backdrop",document.body.appendChild(N)),Ne(N),N.style.setProperty("--pw-gp-open-height",Math.max(window.innerHeight,document.documentElement.clientHeight)+"px"),Vt(N),N.classList.remove("st-pw-hidden");const U=h?"新建分组":g?`编辑分组「${u}」`:C?`管理角色「${u}」绑定的 User`:`编辑分组「${u}」与成员`,F=m.filter(L=>nt(L.meta).length===0).length,G=m.filter(L=>L.meta.favorite).length,Z=f==="__custom_parent__",B=[{value:"",label:"无（一级分组）"},...E.map(L=>({value:L,label:L})),{value:"__custom_parent__",label:"新建上级大类…"}],I=B.find(L=>L.value===f)||B[0];N.innerHTML=`
    <div class="st-pw-group-picker-dialog st-pw-gp-polished ${g?"st-pw-gp-meta-only-dialog":""}" role="dialog" aria-modal="true" aria-label="${v(U)}">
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
        ${_?`
              <div class="st-pw-gp-name-wrap">
                <input type="text" id="st_pw_gp_group_name" class="text_pole st-pw-gp-name-input" aria-label="分组名称"
                  placeholder="输入分组名称（支持 大类/子组）" value="${v(y)}" autocomplete="off" />
                <div class="st-pw-gp-parent-row">
                  <span class="st-pw-gp-field-label">上级大类</span>
                  <select id="st_pw_gp_parent_select" hidden>
                    ${B.map(L=>`<option value="${v(L.value)}" ${L===I?"selected":""}>${P(L.label)}</option>`).join("")}
                  </select>
                  <button type="button" class="st-pw-gp-parent-trigger" aria-label="选择上级大类" aria-expanded="false"
                    aria-controls="st_pw_gp_parent_options"><span>${P(I.label)}</span><i class="fa-solid fa-chevron-down" aria-hidden="true"></i></button>
                  <button type="button" class="st-pw-link-btn st-pw-gp-quick-new-parent" title="创建新的上级大类">+ 新建大类</button>
                  <div id="st_pw_gp_parent_options" class="st-pw-gp-parent-options" hidden>
                    <input type="search" class="st-pw-themed-search" aria-label="搜索上级大类" placeholder="搜索上级大类…" autocomplete="off">
                    <div class="st-pw-gp-parent-matches">
                      ${B.map(L=>`<button type="button" data-pw-parent-value="${v(L.value)}"
                        aria-pressed="${L===I}">${P(L.label)}</button>`).join("")}
                      <div class="st-pw-gp-no-parent-match" role="status" hidden>没有匹配的大类</div>
                    </div>
                  </div>
                  <input type="text" id="st_pw_gp_custom_parent" class="text_pole st-pw-gp-custom-parent ${Z?"":"st-pw-hidden"}"
                    aria-label="新建上级大类名称" placeholder="输入新大类名称…" value="${v(S)}" autocomplete="off" />
                </div>
                <div class="st-pw-gp-name-err st-pw-hidden">请先填写分组名称</div>
                ${!g&&x.length>0?`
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
                                <button type="button" class="st-pw-filter-pill st-pw-gp-samename-chip" data-samename="${v(L.name)}" title="填入组名「${v(L.name)}」并自动勾选这 ${L.members.length} 个同名 User">
                                  ${P(L.name)} (${L.members.length})
                                </button>
                              `).join("")}
                        </div>
                      </div>
                    `:""}
              </div>
            `:""}

        ${g?"":`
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

      ${g?"":'<div class="st-pw-gp-list"></div>'}
      </div>

      <div class="st-pw-gp-footer">
        ${g?`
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
  `;const O=N.querySelector(".st-pw-gp-list"),H=N.querySelector("#st_pw_gp_parent_select"),Q=N.querySelector("#st_pw_gp_custom_parent"),yt=N.querySelector(".st-pw-gp-quick-new-parent"),rt=N.querySelector("#st_pw_gp_group_name"),ct=N.querySelector(".st-pw-gp-name-err"),M=N.querySelector("#st_pw_gp_search"),Y=N.querySelector(".st-pw-gp-search-clear"),st=N.querySelector(".st-pw-gp-confirm-btn"),J=N.querySelector(".st-pw-gp-select-visible"),at=N.querySelector(".st-pw-gp-polished"),it=N.querySelector(".st-pw-gp-parent-trigger"),pt=N.querySelector(".st-pw-gp-parent-options"),$t=pt?.querySelector("input"),Bt=[...pt?.querySelectorAll("[data-pw-parent-value]")||[]],Kt=N.querySelector(".st-pw-gp-samename-toggle"),je=N.querySelector(".st-pw-gp-samename-chips");function ps(){if(!(!it||!H)){it.querySelector("span").textContent=H.selectedOptions[0]?.textContent||B[0].label;for(const L of Bt)L.setAttribute("aria-pressed",String(L.dataset.pwParentValue===H.value))}}function ne(L){if(!(!pt||!it)&&(pt.hidden=!L,it.setAttribute("aria-expanded",String(L)),L&&$t)){const j=it.closest(".st-pw-gp-parent-row").getBoundingClientRect(),V=it.getBoundingClientRect(),ut=at.querySelector(".st-pw-gp-main").getBoundingClientRect().bottom,mt=V.bottom+5;pt.style.setProperty("--pw-gp-choices-top",mt-j.top+"px"),pt.style.setProperty("--pw-gp-choices-room",Math.max(82,ut-mt-6)+"px"),$t.value="",$t.dispatchEvent(new Event("input"))}}it?.addEventListener("click",()=>ne(pt.hidden)),pt?.addEventListener("keydown",L=>{L.key!=="Escape"||L.isComposing||(L.preventDefault(),L.stopPropagation(),ne(!1),it.focus({preventScroll:!0}))}),at?.addEventListener("click",L=>{pt&&!pt.hidden&&!L.target.closest(".st-pw-gp-parent-row")&&ne(!1)}),Xt($t,()=>{const L=$t.value.trim().toLowerCase();let j=!1;for(const V of Bt)V.hidden=!V.textContent.toLowerCase().includes(L),V.hidden||(j=!0);pt.querySelector('[role="status"]').hidden=j,pt.querySelector(".st-pw-gp-parent-matches").scrollTop=0});for(const L of Bt)L.addEventListener("click",()=>{H.value=L.dataset.pwParentValue,ne(!1),H.dispatchEvent(new Event("change"))});Kt?.addEventListener("click",()=>{if(!je)return;const L=je.hidden=!je.hidden;Kt.setAttribute("aria-expanded",String(!L)),Kt.setAttribute("aria-label",L?"展开同名建议":"收起同名建议")}),H?.addEventListener("change",()=>{const L=H.value==="__custom_parent__";Q?.classList.toggle("st-pw-hidden",!L),Q?.classList.remove("st-pw-input-invalid"),ct?.classList.add("st-pw-hidden"),ps(),L?Q?.focus():rt&&(rt.placeholder=H.value?`在「${H.value}」下输入子分组名称…`:"输入分组名称（支持 大类/子组）")}),yt?.addEventListener("click",()=>{H&&(H.value="__custom_parent__",ne(!1),H.dispatchEvent(new Event("change")))}),Q?.addEventListener("input",()=>{Q.classList.remove("st-pw-input-invalid"),ct?.classList.add("st-pw-hidden")}),Q?.addEventListener("keydown",L=>{L.key==="Enter"&&(L.preventDefault(),rt&&!rt.value.trim()?rt.focus():st?.click())}),N.querySelectorAll(".st-pw-gp-samename-chip[data-samename]").forEach(L=>{L.addEventListener("click",()=>{const j=L.getAttribute("data-samename")||"";if(!j)return;const V=x.find(ut=>ut.keyLower===j.toLowerCase());if(rt&&(rt.value=j,rt.classList.remove("st-pw-input-invalid"),ct?.classList.add("st-pw-hidden")),V){p.clear();for(const ut of V.members)p.add(ut.avatarId);Qt()}})}),N.querySelector(".st-pw-gp-auto-all-samename")?.addEventListener("click",()=>{c.autoGroupSameName=!0;const{groupCount:L,memberCount:j}=Hs(m),V=document.querySelector("#st_pw_auto_group_samename");V&&(V.checked=!0),Nt(),W(),L>0&&globalThis.toastr?.success?.(`已按同名自动创建/归并 ${L} 个分组（共整理 ${j} 个同名 User）`)}),N.querySelector(".st-pw-gp-switch-members")?.addEventListener("click",()=>{It({mode:"edit_group",targetName:u,draftParent:H?H.value:"",draftCustomParent:Q?Q.value:"",draftGroupName:rt?rt.value:y,onSaved:l})});function Oe(){if(H?.value==="__custom_parent__"&&!String(Q?.value||"").replaceAll("/","·").trim())return ct&&(ct.textContent="请先输入新上级大类名称（若不需要大类，可将下拉框切回「无」）",ct.classList.remove("st-pw-hidden")),Q?.classList.add("st-pw-input-invalid"),Q?.focus(),globalThis.toastr?.warning?.("请先输入新上级大类名称"),null;const L=String(rt?.value||"").trim();if(!L)return ct&&(ct.textContent="请先填写分组名称",ct.classList.remove("st-pw-hidden")),rt?.classList.add("st-pw-input-invalid"),rt?.focus(),globalThis.toastr?.warning?.("请先输入分组名称"),null;let j="";H&&(H.value==="__custom_parent__"?j=String(Q?.value||"").replaceAll("/","·").trim():j=String(H.value||"").trim());const V=j?`${j}/${L.replaceAll("/","·").trim()}`:L;return Lt(V)||null}function us(){const L=w.trim().toLowerCase();return m.filter(j=>k==="checked"&&!p.has(j.avatarId)||k==="ungrouped"&&nt(j.meta).length>0||k==="fav"&&!j.meta.favorite?!1:wt(j,L))}function Re(){const L=p.size;if(J){const j=q.length>0&&q.every(V=>p.has(V));J.disabled=!q.length,J.textContent=j?"取消全选":"全选",J.setAttribute("aria-pressed",String(j))}N.querySelectorAll(".st-pw-gp-count-num, .st-pw-gp-tab-checked-num").forEach(j=>{j.textContent=String(L)}),N.querySelectorAll("[data-gp-tab]").forEach(j=>{j.classList.toggle("active",j.getAttribute("data-gp-tab")===k)}),st&&(h?st.innerHTML=L>0?`创建分组（${L} 人）`:"创建空分组":g?st.innerHTML='<i class="fa-solid fa-check"></i> 保存修改':$?st.innerHTML=`<i class="fa-solid fa-check"></i> 保存修改 (${L})`:st.innerHTML=`<i class="fa-solid fa-check"></i> 保存成员 (${L})`)}function Qt(){const L=O?us():[];if(q=L.map(j=>j.avatarId),Re(),!!O){if(L.length===0){O.innerHTML=`<div class="st-pw-empty-state">${w.trim()?"没有匹配当前搜索词的 User，试试换个关键词":k==="checked"?"暂未勾选任何 User，切回「全部」点击任意行即可多选":"当前筛选下暂无 User"}</div>`;return}O.innerHTML=L.map(j=>{const V=p.has(j.avatarId),ut=Ct(j.avatarId),mt=nt(j.meta),St=$&&u?mt.filter(ke=>ke!==u):mt,Ut=St.slice(0,2),jt=St.length-Ut.length,ie=Ut.map(ke=>`<span class="st-pw-tiny-tag">${$?`也在:${P(ke)}`:P(ke)}</span>`).join("")+(jt>0?`<span class="st-pw-tiny-tag" title="${v(St.join(" / "))}">+${jt}组</span>`:""),Jt=j.meta.boundCharacters?.length||0,Se=[];return Se.push(j.lorebook?`<span class="st-pw-item-book">${P(j.lorebook)}</span>`:'<span class="st-pw-muted">未绑书</span>'),Jt>0&&Se.push(`<span>· 绑${Jt}卡${Jt===1?`(${P(j.meta.boundCharacters[0])})`:""}</span>`),j.meta.tags?.length&&Se.push(`<span class="st-pw-muted">· #${P(j.meta.tags.slice(0,2).join(" #"))}</span>`),`
          <div class="st-pw-gp-item ${V?"is-checked":""}" data-avatar-id="${v(j.avatarId)}">
            <input type="checkbox" class="st-pw-gp-check" data-avatar-id="${v(j.avatarId)}" ${V?"checked":""} aria-label="勾选 ${v(j.name)}" />
            <img class="st-pw-item-avatar st-pw-gp-avatar b-loaded loaded" src="${v(j.avatarUrl)}" data-real-src="${v(j.avatarUrl)}" data-no-lazy="1" data-loaded="true" data-avatar-id="${v(j.avatarId)}" data-fallback-src="${v(ut)}" decoding="async" alt="" />
            <div class="st-pw-item-main">
              <div class="st-pw-item-title-line">
                <span class="st-pw-item-name">${P(j.name)}</span>
                ${j.isActive?'<span class="st-pw-tiny-tag">当前</span>':""}
                ${ie}
              </div>
              <div class="st-pw-item-sub-line">
                ${Se.join(" ")}
              </div>
            </div>
          </div>
        `}).join(""),xt(O)}}function ma(L,j,V=!1){if(!L||!O)return;const ut=typeof j=="boolean"?j:!p.has(L);if(V&&T&&T!==L){const mt=q.indexOf(T),St=q.indexOf(L);if(mt!==-1&&St!==-1){const[Ut,jt]=mt<St?[mt,St]:[St,mt];for(let ie=Ut;ie<=jt;ie++){const Jt=q[ie];ut?p.add(Jt):p.delete(Jt)}}else ut?p.add(L):p.delete(L)}else ut?p.add(L):p.delete(L);if(T=L,k==="checked"&&!ut){const mt=O.scrollTop;Qt(),O.scrollTop=mt;return}O.querySelectorAll(".st-pw-gp-item").forEach(mt=>{const St=mt.getAttribute("data-avatar-id"),Ut=p.has(St);mt.classList.toggle("is-checked",Ut);const jt=mt.querySelector(".st-pw-gp-check");jt&&jt.checked!==Ut&&(jt.checked=Ut)}),Re()}const Nt=()=>{N.classList.add("st-pw-hidden")};N.querySelector(".st-pw-gp-close-btn")?.addEventListener("click",Nt),N.querySelector(".st-pw-gp-cancel-btn")?.addEventListener("click",Nt),rt?.addEventListener("input",()=>{ct?.classList.add("st-pw-hidden"),rt.classList.remove("st-pw-input-invalid")}),rt?.addEventListener("keydown",L=>{L.isComposing||L.keyCode===229||L.key==="Enter"&&(L.preventDefault(),h&&p.size===0&&M?M.focus():st?.click())}),Xt(M,L=>{w=L,Y?.classList.toggle("st-pw-hidden",!w),O&&(O.scrollTop=0),Qt()}),Y?.addEventListener("click",()=>{M&&(M.value="",M.dispatchEvent(new Event("input")),M.focus())}),N.querySelectorAll("[data-gp-tab]").forEach(L=>{L.addEventListener("click",()=>{const j=L.getAttribute("data-gp-tab")||"all";k!==j&&(k=j,O&&(O.scrollTop=0),Qt())})}),J?.addEventListener("click",()=>{const L=q.length>0&&q.every(j=>p.has(j));for(const j of q)L?p.delete(j):p.add(j);if(k==="checked"&&L){Qt();return}O?.querySelectorAll(".st-pw-gp-item").forEach(j=>{const V=p.has(j.dataset.avatarId);j.classList.toggle("is-checked",V);const ut=j.querySelector(".st-pw-gp-check");ut&&(ut.checked=V)}),Re()}),O?.addEventListener("click",L=>{const j=L.target.closest(".st-pw-gp-item");if(!j)return;const V=j.getAttribute("data-avatar-id");V&&(L.target.classList.contains("st-pw-gp-check")?ma(V,L.target.checked,!!L.shiftKey):(L.preventDefault(),ma(V,!p.has(V),!!L.shiftKey)))}),st?.addEventListener("click",async()=>{if(h){const L=Oe();if(!L)return;c.groups.includes(L)||c.groups.push(L);for(const V of p)Yt(lt(V),L);const j=ot(L);if(Array.isArray(c.excludedAutoSameNames)){const V=new Set([L.toLowerCase(),(j.child||j.fullName).toLowerCase()]);c.excludedAutoSameNames=c.excludedAutoSameNames.filter(ut=>!V.has(String(ut||"").trim().toLowerCase()))}o.batchAssignTarget=null,j.isSubgroup&&o.collapsedSections.delete(`gparent:${j.parent}`),o.collapsedSections.delete(`group:${L}`),vt(),D(),R(),Nt(),W(),l?.(L,[...p]),globalThis.toastr?.success?.(p.size>0?`已创建分组「${L}」并加入 ${p.size} 个 User`:`已创建分组「${L}」`);return}if(g&&u){const L=Oe();if(!L)return;if(L===u){Nt();return}Be(new Map([[u,L]]));const j=ot(L);o.batchAssignTarget=null,vt(),D(),R(),Nt(),W(),l?.(L,[...p]),globalThis.toastr?.success?.(!A.isSubgroup&&j.isSubgroup?`已将「${u}」归入大类「${j.parent}」`:A.isSubgroup&&!j.isSubgroup?`已将「${L}」移出大类，恢复为一级分组`:`已更新分组为「${L}」`);return}if($&&u){const L=Oe();if(!L)return;L!==u?Be(new Map([[u,L]])):c.groups.includes(L)||c.groups.push(L);for(const V of m){const ut=lt(V.avatarId),mt=d.has(V.avatarId);p.has(V.avatarId)?Yt(ut,L):(L===u||mt)&&pe(ut,L)}const j=ot(L);o.batchAssignTarget=null,j.isSubgroup&&o.collapsedSections.delete(`gparent:${j.parent}`),o.collapsedSections.delete(`group:${L}`),vt(),D(),R(),Nt(),W(),l?.(L,[...p]),globalThis.toastr?.success?.(`已保存分组「${L}」（共 ${p.size} 人）`);return}if(C&&u){st.disabled=!0;for(const L of m){const j=d.has(L.avatarId),V=p.has(L.avatarId);!j&&V?await Tt(L.avatarId,u,{skipRefresh:!0}):j&&!V&&await ae(L.avatarId,u,{skipRefresh:!0})}o.batchAssignTarget=null,o.collapsedSections.delete(`char:${u}`),vt(),D(),R(),Nt(),W(),l?.(u,[...p]),globalThis.toastr?.success?.(`已更新角色「${u}」绑定的 User（共 ${p.size} 人）`)}}),Qt(),requestAnimationFrame(()=>{if(!(!at?.isConnected||N.classList.contains("st-pw-hidden"))){if(matchMedia("(pointer: coarse)").matches){at.querySelector(".st-pw-gp-close-btn")?.focus({preventScroll:!0});return}Z&&Q?Q.focus({preventScroll:!0}):(h||g)&&rt?rt.focus({preventScroll:!0}):M&&M.focus({preventScroll:!0})}})}function rr(t){const e=String(t||"").trim();if(!e)return;const a=et(),{customGroups:s}=Wt(a),n=new Map;for(const _ of s){const A=ot(_.name);A.isSubgroup&&n.set(A.parent,(n.get(A.parent)||0)+1)}const r=s.filter(_=>{const A=ot(_.name);return A.isSubgroup&&A.parent===e}),i=s.filter(_=>!ot(_.name).isSubgroup&&_.name!==e&&!(n.get(_.name)>0)),l=[...r.map(_=>({fullName:_.name,displayName:ot(_.name).child,memberCount:_.members.length,wasChild:!0})),...i.map(_=>({fullName:_.name,displayName:_.name,memberCount:_.members.length,wasChild:!1}))],c=new Set(r.map(_=>_.name));let m=document.querySelector("#st_pw_group_member_modal");m||(m=document.createElement("div"),m.id="st_pw_group_member_modal",m.className="st-pw-modal-backdrop st-pw-group-picker-backdrop",document.body.appendChild(m)),Vt(m),m.classList.remove("st-pw-hidden");const u=`编辑大类文件夹「${e}」`;m.innerHTML=`
    <div class="st-pw-group-picker-dialog" role="dialog" aria-modal="true" aria-label="${v(u)}">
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
          <input type="text" id="st_pw_parent_edit_name" class="text_pole st-pw-gp-name-input" value="${v(e)}" placeholder="输入大类名称…" autocomplete="off" />
          <div class="st-pw-gp-name-err st-pw-hidden">请先填写大类名称</div>
        </div>
        <div class="st-pw-gp-subhint">
          勾选下方已有独立分组可一键并入此大类；取消勾选现有子分组可将其移回一级独立分组。
        </div>
      </div>

      <div class="st-pw-gp-list">
        ${l.length===0?'<div class="st-pw-empty-state">暂无可调整的子分组或独立分组</div>':l.map(_=>{const A=c.has(_.fullName);return`
                    <div class="st-pw-gp-item ${A?"is-checked":""}" data-folder-name="${v(_.fullName)}">
                      <input type="checkbox" class="st-pw-gp-check" data-folder-name="${v(_.fullName)}" ${A?"checked":""} />
                      <div class="st-pw-item-main">
                        <div class="st-pw-item-title-line">
                          <i class="fa-${_.wasChild?"solid fa-folder-tree":"regular fa-folder"}" style="opacity:0.8;"></i>
                          <span class="st-pw-item-name">${P(_.displayName)}</span>
                          <span class="st-pw-tiny-tag">${_.memberCount} 人</span>
                          <span class="st-pw-tiny-tag">${_.wasChild?"当前子组":"独立分组"}</span>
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
  `;const b=()=>m.classList.add("st-pw-hidden");m.querySelector(".st-pw-gp-close-btn")?.addEventListener("click",b),m.querySelector(".st-pw-gp-cancel-btn")?.addEventListener("click",b);const h=m.querySelector("#st_pw_parent_edit_name"),$=m.querySelector(".st-pw-gp-name-err"),g=m.querySelector(".st-pw-gp-list"),C=m.querySelector(".st-pw-gp-count-num");h?.addEventListener("input",()=>{h.classList.remove("st-pw-input-invalid"),$?.classList.add("st-pw-hidden")}),g?.addEventListener("click",_=>{const A=_.target.closest(".st-pw-gp-item");if(!A)return;const E=A.getAttribute("data-folder-name");if(!E)return;const f=_.target.classList.contains("st-pw-gp-check")?_.target.checked:!c.has(E);_.target.classList.contains("st-pw-gp-check")||_.preventDefault(),f?c.add(E):c.delete(E),A.classList.toggle("is-checked",f);const S=A.querySelector(".st-pw-gp-check");S&&(S.checked=f),C&&(C.textContent=String(c.size))}),m.querySelector(".st-pw-gp-confirm-btn")?.addEventListener("click",()=>{const _=String(h?.value||"").replaceAll("/","·").trim();if(!_){$?.classList.remove("st-pw-hidden"),h?.classList.add("st-pw-input-invalid"),h?.focus(),globalThis.toastr?.warning?.("请填写大类名称");return}const A=new Map;if(_!==e){const E=X();((E.groups||[]).includes(e)||Object.values(E.profiles||{}).some(f=>nt(f).includes(e)))&&A.set(e,_)}for(const E of l){const f=c.has(E.fullName);if(E.wasChild){const S=f?`${_}/${E.displayName}`:E.displayName;S!==E.fullName&&A.set(E.fullName,S)}else f&&A.set(E.fullName,`${_}/${E.displayName}`)}A.size>0&&Be(A),o.activeFilter===`gparent:${e}`&&(o.activeFilter=c.size>0?`gparent:${_}`:"all"),o.collapsedSections.delete(`gparent:${_}`),vt(),D(),R(),b(),W(),globalThis.toastr?.success?.(`已保存大类「${_}」（共 ${c.size} 个子分组）`)}),requestAnimationFrame(()=>{h?.focus({preventScroll:!0})})}function Mt(t,e,a="",s=Rt(t)){return`
    <button type="button" class="st-pw-right-block-toggle" data-block-id="${v(t)}" aria-expanded="${!s}" title="点击折叠或展开此栏">
      <i class="fa-solid fa-chevron-${s?"right":"down"} st-pw-folder-arrow"></i>
      <span class="st-pw-block-title">${P(e)}</span>
      ${s&&a?`<span class="st-pw-block-summary-pill">${P(a)}</span>`:""}
    </button>
  `}function es(t,e,a="",s=!1){const n=Array.isArray(t?.meta?.boundCharacters)?t.meta.boundCharacters:[],r=String(a||"").toLowerCase(),i=[...n].sort((b,h)=>{const $=r&&b.toLowerCase()===r,g=r&&h.toLowerCase()===r;return $!==g?$?-1:1:0}),l=i.length,c=o.expandedBoundCharsForAvatar.has(t.avatarId),m=l>Fe&&!c,u=m?i.slice(0,Fe):i;return`
    <div class="st-pw-char-chips-row">
      ${l===0?'<span class="st-pw-muted" style="font-size:0.82rem;">未绑定角色</span>':u.map(b=>`
                  <span class="st-pw-char-chip">
                    <span class="st-pw-char-chip-jump" data-char="${v(b)}" title="点击在左侧筛选该角色组下的所有 User">${P(b)}</span>
                    <button type="button" class="st-pw-chip-remove" data-char="${v(b)}" title="移出该角色组">×</button>
                  </span>
                `).join("")}
      ${l>Fe?`
            <button type="button" class="menu_button st-pw-mini-btn st-pw-toggle-all-bound-chars" data-avatar-id="${v(t.avatarId)}">
              ${m?`展开全部 ${l} 个 ▾`:`收起 (${l}) ▴`}
            </button>
          `:""}
      ${l>=2?`
            <button type="button" class="menu_button st-pw-mini-btn st-pw-clear-persona-chars-btn" data-avatar-id="${v(t.avatarId)}" title="一键清空此 User 绑定的全部角色卡">
              清空绑定 (${l})
            </button>
          `:""}
      ${s?`<button type="button" class="st-pw-pick-detail-character st-pw-picker-trigger" aria-label="选择角色卡加入该角色组"><span>+ 选择角色卡加入该角色组</span><i class="fa-solid fa-chevron-down" aria-hidden="true"></i></button>
        <template class="st-pw-detail-character-options">
          ${e.map(b=>`<option value="${v(b.name)}">${P(b.name)}</option>`).join("")}
          <option value="__custom__">手动输入角色名…</option>
        </template>`:`<select id="st_pw_bind_char_select" class="text_pole st-pw-char-add-select">
        <option value="">+ 选择角色卡加入该角色组…</option>
        ${e.map(b=>`<option value="${v(b.name)}">${P(b.name)}</option>`).join("")}
        <option value="__custom__">手动输入角色名…</option>
      </select>`}
    </div>
  `}function as(t,e=Rt("right:stats"),a=!1){const s=kt(t.avatarId),n=`${s.charCount}角 · ${s.chatCount}档 · ${Ge(s.durationMs)}`;return`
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
                <strong class="st-pw-stat-val">${P(Ve(s.durationMs))}</strong>
              </div>
            </div>

            ${!a&&o.showStatsDetail&&s.byCharacter.length>0?`
                  <div class="st-pw-compact-rows">
                    ${s.byCharacter.map(r=>`
                          <div class="st-pw-compact-row">
                            <span class="st-pw-row-main-text"><strong>${P(r.charName)}</strong></span>
                            <span class="st-pw-muted" style="font-size:0.8rem;">${r.chatCount} 个档 · ${r.userMsgs+r.aiMsgs} 条消息 · ${P(Ve(r.durationMs))}</span>
                          </div>
                        `).join("")}
                  </div>
                `:""}
          `}
    </div>
  `}function ss(t,e=Rt("right:presets")){const a=t.meta,s=Array.isArray(a.presets)?a.presets:[];return`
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
                      <div class="st-pw-compact-row ${r?"is-active-preset":""}" data-preset-id="${v(n.id)}">
                        <span class="st-pw-mode-tag ${r?"is-constant":"is-keyword"} st-pw-apply-preset-btn" data-preset-id="${v(n.id)}" title="点击切换到此状态快照">
                          <span class="st-pw-dot"></span>${r?"当前快照":"快照"}
                        </span>
                        <span class="st-pw-row-main-text st-pw-apply-preset-btn" data-preset-id="${v(n.id)}" title="点击切换到此状态快照">
                          <strong>${P(n.name)}</strong>
                          <small class="st-pw-muted"> · ${P(m.join(" · "))}</small>
                        </span>
                        <button type="button" class="menu_button st-pw-mini-btn st-pw-apply-preset-btn" data-preset-id="${v(n.id)}" title="一键恢复此快照的描述、世界书条目开关与随身设定">
                          切换
                        </button>
                        <button type="button" class="menu_button st-pw-mini-btn st-pw-overwrite-preset-btn" data-preset-id="${v(n.id)}" title="用当前最新状态覆盖更新此快照">
                          更新
                        </button>
                        <button type="button" class="menu_button st-pw-mini-btn st-pw-preset-to-variant-btn" data-preset-id="${v(n.id)}" title="将此快照直接派生为一个新的独立 User 人设">
                          派生User
                        </button>
                        <button type="button" class="st-pw-icon-btn st-pw-delete-preset-btn" data-preset-id="${v(n.id)}" title="删除此快照">
                          <i class="fa-solid fa-xmark"></i>
                        </button>
                      </div>
                    `}).join("")}
              </div>
            `}
    </div>
  `}function rs(t){return(t||[]).map(e=>`<span class="st-pw-persona-tag-chip">
    <span>${P(e)}</span><button type="button" class="st-pw-remove-persona-tag" data-tag="${v(e)}"
      aria-label="${v("移除标签 "+e)}">×</button></span>`).join("")}function or(t,e,a,s,n,r=!1,i=!1){const l=t.meta,c=['<option value="">— 未绑定 —</option>',...e.map(I=>`<option value="${v(I)}" ${t.lorebook===I?"selected":""}>${P(I)}</option>`)].join(""),m=s&&l.boundCharacters.some(I=>I.toLowerCase()===s.toLowerCase()),u=a.filter(I=>!l.boundCharacters.some(O=>O.toLowerCase()===I.name.toLowerCase())),b=I=>i?!o.wardrobeExpandedBlocks?.has(I):Rt(I),h=b("right:binding"),$=b("right:worldbooks"),g=b("right:traits"),C=Rt("right:desc"),_=l.extraWorldbooks.filter(I=>I.enabled).length,A=l.traits.filter(I=>I.enabled).length,E=i&&o.wardrobeDraft?.id===t.avatarId?o.wardrobeDraft:null,f=!!E?.noteTab,S=E?.desc??t.description??"",y=E?.note??l.note??"",x=`<section class="st-pw-profile-editor" data-persona="${v(t.avatarId)}">
    <div class="st-pw-profile-editor-top">
      <div class="st-pw-editor-tabs" role="group" aria-label="编辑内容">
        <button type="button" data-st-pw-editor-tab="description" aria-pressed="${!f}">人设描述</button>
        <button type="button" data-st-pw-editor-tab="note" aria-pressed="${f}">私密备注</button>
      </div>
      <div class="st-pw-editor-actions-inline">
        <button type="button" class="menu_button st-pw-mini-btn st-pw-open-weaver-btn" data-avatar-id="${v(t.avatarId)}" title="使用 AI 生成或润色此人设描述">AI 编织</button>
        <button type="button" id="st_pw_save_base_desc_btn" class="menu_button st-pw-mini-btn">保存</button>
      </div>
    </div>
    <textarea id="st_pw_base_description" class="text_pole" rows="6" aria-label="人设描述" placeholder="发送给 AI 的基础人设描述…" ${f?"hidden":""}>${P(S)}</textarea>
    <textarea id="st_pw_private_note" class="text_pole" rows="6" aria-label="私密备注" placeholder="仅自己可见，不发给 AI…" ${f?"":"hidden"}>${P(y)}</textarea>
  </section>`,d=i?kt(t.avatarId):null,p=`<img class="st-pw-detail-avatar b-loaded loaded" src="${v(t.avatarUrl)}" data-real-src="${v(t.avatarUrl)}" data-no-lazy="1" data-loaded="true" data-avatar-id="${v(t.avatarId)}" data-fallback-src="${v(Ct(t.avatarId))}" decoding="async" alt="" />`,w=`<button type="button" class="st-pw-rename-persona-btn${i?" st-pw-quiet-icon":" menu_button"}"
    aria-label="重命名人设" title="重命名人设"><i class="fa-solid fa-pencil" aria-hidden="true"></i></button>`,k=t.isActive||t.avatarId==="user-default.png"||t.avatarId.startsWith("luker_dedicated__"),T=(I,O,H,Q="")=>`<button type="button" class="${I}" ${Q}>
    <i class="fa-solid fa-${O}" aria-hidden="true"></i><span>${H}</span></button>`,q=T("st-pw-change-avatar-btn","camera","更换头像",`data-avatar-id="${v(t.avatarId)}"`),N=i&&r?ha({kind:"persona",id:t.avatarId}):null,U=Array.isArray(N?.images)&&N.images.length?`${N.enabled?"已开启":"未开启"} · ${N.images.length} 张`:"添加轮换头像",F=r?T("st-pw-avatar-rotation-btn","images","头像轮换",i?`title="${U}" aria-description="${U}"`:""):"",G=T("st-pw-export-persona-btn","file-export","导出人设",`data-avatar-id="${v(t.avatarId)}"`)+T("st-pw-copy-persona-file","clipboard","复制文件名",`data-avatar-id="${v(t.avatarId)}"`)+T("st-pw-delete-persona-btn st-pw-danger","trash-can","删除人设",`data-avatar-id="${v(t.avatarId)}" ${k?'disabled title="当前使用中或受保护的人设不可删除"':""}`),Z=t.isActive?'<span class="st-pw-current-pill">当前使用中</span>':`<button type="button" class="menu_button st-pw-primary-btn st-pw-detail-switch-btn" data-avatar-id="${v(t.avatarId)}">切换为此 User</button>`,B=`
    <div class="st-pw-profile-top">
      <div class="st-pw-persona-detail-nav">
        <button type="button" class="st-pw-detail-back"><i class="fa-solid fa-chevron-left" aria-hidden="true"></i> 人设衣柜</button>
        ${ve("更多人设操作",q+G)}
      </div>
      <section class="st-pw-profile-hero">
        <div class="st-pw-avatar-stack">
          <button type="button" class="st-pw-change-avatar-btn st-pw-avatar-trigger st-pw-hero-avatar"
            data-avatar-id="${v(t.avatarId)}" aria-label="点击头像更换头像">
            ${p}<span class="st-pw-camera-mark" aria-hidden="true"><i class="fa-solid fa-camera"></i></span>
          </button>
          ${F}
        </div>
        <div class="st-pw-hero-info">
          <div class="st-pw-detail-name"><strong>${P(t.name)}</strong>${w}</div>
          <div class="st-pw-hero-statline">已绑 ${l.boundCharacters.length} 卡 · ${d?.charCount??0}角 / ${d?.chatCount??0}档</div>
          <div class="st-pw-hero-chips">
            ${ca(t,n,!0)}
            <div class="st-pw-persona-tag-list">${rs(l.tags)}</div>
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
              <span class="st-pw-detail-name"><strong>${P(t.name)}</strong>${w}</span>
              <span class="st-pw-mono-id">${P(t.avatarId)}</span>
              ${q}${F}${G}
            </div>
            <div class="st-pw-detail-meta-inputs">
              <input type="text" id="st_pw_detail_tags" class="text_pole" placeholder="标签 (逗号分隔)" value="${v(l.tags.join(", "))}" />
            </div>
            ${ca(t,n)}
          </div>
          <div>${Z}</div>
        </div>
      </div>`}

    ${i?x+'<section class="st-pw-profile-settings">':""}

    <!-- 世界书绑定 -->
    <div class="st-pw-block st-pw-worldbook-block ${$?"is-block-collapsed":""}">
      <div class="st-pw-block-header">
        ${Mt("right:worldbooks","世界书绑定",`${t.lorebook?`主:${t.lorebook}`:"未绑主书"}${_?` · +${_}书`:""}`,$)}
      </div>
      ${$?"":`
            <div class="st-pw-wb-bind-row">
              <span class="st-pw-field-label">主世界书</span>
              ${i?`<button type="button" class="st-pw-picker-trigger st-pw-open-book-choice" data-book-select="st_pw_primary_book_select" aria-label="选择主世界书"><span>${P(t.lorebook||"— 未绑定 —")}</span><i class="fa-solid fa-chevron-down" aria-hidden="true"></i></button>`:""}
              <select id="st_pw_primary_book_select" class="text_pole st-pw-flex-select" ${i?"hidden":""}>
                ${c}
              </select>
              <button type="button" class="menu_button st-pw-act-popup-book" data-book="${v(t.lorebook)}" ${t.lorebook?"":"disabled"}>
                查看条目
              </button>
              <button type="button" class="menu_button st-pw-act-jump-book" data-book="${v(t.lorebook)}" ${t.lorebook?"":"disabled"}>
                跳转编辑器
              </button>
            </div>

            <div class="st-pw-wb-bind-row">
              <span class="st-pw-field-label">附加书</span>
              ${i?'<button type="button" class="st-pw-picker-trigger st-pw-open-book-choice" data-book-select="st_pw_add_extra_book_select" aria-label="选择附加世界书"><span>添加额外关联世界书…</span><i class="fa-solid fa-chevron-down" aria-hidden="true"></i></button>':""}
              <select id="st_pw_add_extra_book_select" class="text_pole st-pw-flex-select" ${i?"hidden":""}>
                <option value="">添加额外关联世界书…</option>
                ${e.filter(I=>I!==t.lorebook&&!l.extraWorldbooks.some(O=>O.name===I)).map(I=>`<option value="${v(I)}">${P(I)}</option>`).join("")}
              </select>
              <button type="button" id="st_pw_add_extra_book_btn" class="menu_button">添加</button>
            </div>

            ${l.extraWorldbooks.length>0?`
                  <div class="st-pw-compact-rows">
                    ${l.extraWorldbooks.map((I,O)=>`
                          <div class="st-pw-compact-row ${I.enabled?"":"is-disabled"}" data-idx="${O}">
                            <input type="checkbox" class="st-pw-toggle-extra-book" data-idx="${O}" ${I.enabled?"checked":""} />
                            <span class="st-pw-row-main-text">${P(I.name)}</span>
                            <button type="button" class="menu_button st-pw-mini-btn st-pw-act-popup-book" data-book="${v(I.name)}">条目</button>
                            <button type="button" class="menu_button st-pw-mini-btn st-pw-act-jump-book" data-book="${v(I.name)}">跳转</button>
                            <button type="button" class="st-pw-icon-btn st-pw-remove-extra-book" data-idx="${O}" title="移除"><i class="fa-solid fa-xmark"></i></button>
                          </div>
                        `).join("")}
                  </div>
                `:""}
          `}
    </div>

    <!-- 随身设定 -->
    <div class="st-pw-block ${g?"is-block-collapsed":""}">
      <div class="st-pw-block-header">
        ${Mt("right:traits","随身设定",`${A} / ${l.traits.length} 启用`,g)}
        ${g?"":'<button type="button" id="st_pw_add_trait_btn" class="menu_button st-pw-mini-btn">+ 添加设定</button>'}
      </div>
      ${g?"":l.traits.length===0?'<div class="st-pw-muted-hint">可添加随该 User 独立开关的补充设定片段（支持常驻或关键词触发）。</div>':`
              <div class="st-pw-compact-rows">
                ${l.traits.map((I,O)=>{const H=o.expandedTraitIdx===O,Q=I.triggerMode==="keyword";return`
                      <div class="st-pw-trait-row ${I.enabled?"":"is-disabled"}" data-idx="${O}">
                        <div class="st-pw-compact-row">
                          <input type="checkbox" class="st-pw-trait-enable" data-idx="${O}" ${I.enabled?"checked":""} />
                          <button type="button" class="st-pw-mode-tag ${Q?"is-keyword":"is-constant"} st-pw-trait-toggle-mode" data-idx="${O}" title="点击切换常驻 / 关键词">
                            <span class="st-pw-dot"></span>${Q?"关键词":"常驻"}
                          </button>
                          <span class="st-pw-row-main-text st-pw-trait-expand" data-idx="${O}">
                            ${P(I.title||`设定 #${O+1}`)}
                            ${Q&&I.keywords?`<small class="st-pw-muted"> (${P(I.keywords)})</small>`:""}
                          </span>
                          <button type="button" class="st-pw-icon-btn st-pw-trait-expand" data-idx="${O}">
                            <i class="fa-solid fa-chevron-${H?"up":"down"}"></i>
                          </button>
                          <button type="button" class="st-pw-icon-btn st-pw-trait-delete" data-idx="${O}" title="删除">
                            <i class="fa-solid fa-xmark"></i>
                          </button>
                        </div>
                        ${H?`
                              <div class="st-pw-trait-editor">
                                <div class="st-pw-form-grid">
                                  <input type="text" class="text_pole st-pw-trait-title" data-idx="${O}" placeholder="标题" value="${v(I.title)}" />
                                  <input type="text" class="text_pole st-pw-trait-keywords" data-idx="${O}" placeholder="触发关键词（逗号分隔，仅关键词模式生效）" value="${v(I.keywords||"")}" />
                                </div>
                                <textarea class="text_pole st-pw-trait-content" data-idx="${O}" rows="4" placeholder="设定内容…">${P(I.content||"")}</textarea>
                              </div>
                            `:""}
                      </div>
                    `}).join("")}
              </div>
            `}
    </div>

    <!-- 绑定角色卡（绑在同一个角色卡下的多个 User 会自动在左侧归为一组） -->
    <div class="st-pw-block ${h?"is-block-collapsed":""}">
      <div class="st-pw-block-header">
        ${Mt("right:binding","绑定角色卡",`已绑 ${l.boundCharacters.length} 卡`,h)}
        ${s&&!m&&(!i||!h)?`<button type="button" id="st_pw_bind_current_char_btn" class="menu_button st-pw-mini-btn" data-char="${v(s)}">+ 绑到当前角色「${P(s)}」</button>`:""}
      </div>
      ${h?"":es(t,u,s,i)}
    </div>

    <!-- 变体克隆 & 状态快照预设 -->
    ${ss(t,b("right:presets"))}

    <!-- 使用足迹统计 -->
    ${as(t,b("right:stats"),i)}
    ${i?"</section>":""}

    <!-- 独立衣柜保留原版描述编辑器 -->
    ${i?"":`<div class="st-pw-block ${C?"is-block-collapsed":""}">
      <div class="st-pw-block-header">
        ${Mt("right:desc","人设描述 & 备注",`描述 ${(t.description||"").length} 字`)}
        ${C?"":`<div class="st-pw-inline-header-btns"><button type="button" class="menu_button st-pw-mini-btn st-pw-open-weaver-btn" data-avatar-id="${v(t.avatarId)}" title="使用 AI 生成或润色此人设描述">AI 编织</button><button type="button" id="st_pw_save_base_desc_btn" class="menu_button st-pw-mini-btn">保存描述</button></div>`}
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
  `}function nr(t){if(o.editorResizeObserver?.disconnect(),o.editorResizeObserver=null,!t.closest(".stn-wardrobe-resizable")||!window.matchMedia("(min-width: 1001px) and (pointer: fine)").matches)return;const e=t.querySelector("#st_pw_base_description"),a=t.querySelector(".st-pw-detail-pane");if(!e||!a)return;let s=e.style.height;o.editorResizeObserver=new MutationObserver(()=>{const n=e.style.height;if(n===s)return;const r=parseFloat(s)||0;if(s=n,!(parseFloat(n)>r)||!e.isConnected)return;const i=Math.ceil(e.getBoundingClientRect().bottom-a.getBoundingClientRect().bottom+12);i>0&&e.dispatchEvent(new CustomEvent("stm:wardrobe-editor-grow",{bubbles:!0,detail:i}))}),o.editorResizeObserver.observe(e,{attributes:!0,attributeFilter:["style"]})}function ye(t){return Array.from(t||[],e=>({value:e.value,label:e.textContent.trim()}))}function oe(t,{title:e,search:a,choices:s,selected:n,returnFocus:r,onPick:i}){const l=t.querySelector("dialog.st-pw-character-picker");l?.close(),l?.remove();const c=document.createElement("dialog");c.className="st-pw-character-picker",c.setAttribute("aria-label",e),c.innerHTML=`
    <div class="st-pw-character-picker-header">
      <strong>${P(e)}</strong>
      <button type="button" class="st-pw-quiet-icon" data-close aria-label="关闭" autofocus><i class="fa-solid fa-xmark" aria-hidden="true"></i></button>
    </div>
    <div class="st-pw-character-picker-search"><input class="st-pw-themed-search" type="search" aria-label="${v(a)}" placeholder="${v(a)}…" autocomplete="off"></div>
    <div class="st-pw-character-picker-list">
      ${s.map((_,A)=>`<button type="button" data-pw-choice-index="${A}" ${_.value===n?'aria-current="true"':""}>${P(_.label)}</button>`).join("")}
      <div class="st-pw-character-picker-empty" role="status" ${s.length?"hidden":""}>没有找到匹配项</div>
    </div>`,t.append(c);const m=c.querySelector(".st-pw-character-picker-list"),u=[...m.querySelectorAll("[data-pw-choice-index]")],b=s.map(_=>_.label.toLowerCase()),h=window.visualViewport;let $=!1;function g(){c.open&&(c.style.setProperty("--pw-picker-height",(h?.height||window.innerHeight)+"px"),c.style.setProperty("--pw-picker-top",(h?.offsetTop||0)+"px"))}const C=()=>{h?.removeEventListener("resize",g),h?.removeEventListener("scroll",g),t.wardrobeCharacterPickerCleanup===C&&(t.wardrobeCharacterPickerCleanup=null)};c.addEventListener("close",()=>{C(),c.remove(),$||r?.focus({preventScroll:!0})},{once:!0}),c.querySelector("[data-close]").addEventListener("click",()=>c.close()),c.addEventListener("click",_=>{_.target===c&&c.close()}),Xt(c.querySelector("input"),_=>{const A=_.trim().toLowerCase();let E=!1;u.forEach((f,S)=>{f.hidden=!b[S].includes(A),f.hidden||(E=!0)}),m.querySelector('[role="status"]').hidden=E,m.scrollTop=0}),m.addEventListener("click",_=>{const A=_.target.closest("[data-pw-choice-index]");A&&($=!0,c.close(),i(s[Number(A.dataset.pwChoiceIndex)].value))}),c.showModal(),g(),h?.addEventListener("resize",g),h?.addEventListener("scroll",g),t.wardrobeCharacterPickerCleanup=C}function Ne(t){const e=document.querySelector("#stm_pw_wardrobe_modal.stm-embedded-wardrobe");t.classList.toggle("st-pw-themed-aux",!!e);const a=e&&getComputedStyle(e);for(const s of["text","em","accent","dialog-bg","input-bg","border","border-subtle","border-strong","hover-bg","selected-bg"]){const n="--st-pw-"+s,r=a?.getPropertyValue(n).trim();r?t.style.setProperty(n,r):t.style.removeProperty(n)}}function os(t){t.querySelectorAll(".st-pw-persona-item").forEach(e=>{e.addEventListener("click",async a=>{if(o.multiSelectMode||a.target.closest(".st-pw-fav-btn")||a.target.closest(".st-pw-use-persona-btn"))return;const s=e.getAttribute("data-avatar-id");s&&(o.selectedAvatarId=s,o.expandedTraitIdx=null,await fe(s))})})}function ns(t,e,a){const s=t.querySelector(".st-pw-persona-list");if(!s)return;const n=s.classList.contains("st-pw-inline-persona-list"),{characterGroups:r,customGroups:i,ungroupedMembers:l}=Wt(a);s.innerHTML=da(a,e?.avatarId,r,i,l,o.searchQuery.trim().toLowerCase(),t.classList.contains("stm-embedded-wardrobe")),s.scrollTop=0,n?o.lastLeftRenderedHtml="":o.lastModalRenderedHtml="",Ue(t,e,a,s),n&&os(s)}function Ue(t,e,a,s=t){const n=X(),r=()=>{Ht({forceRight:!0}),qt({force:!0})},i=d=>{if(!d)return;if(t.classList.contains("stm-embedded-wardrobe")){o.wardrobeDetailPage=!0,o.wardrobeListRow=d,o.wardrobeListScrollers=[];for(let w=t.parentElement;w&&w!==document.body;w=w.parentElement)/(auto|scroll)/.test(getComputedStyle(w).overflowY)&&o.wardrobeListScrollers.push([w,w.scrollTop])}o.selectedAvatarId=d,o.expandedTraitIdx=null,o.savedModalDetailScrollTop=0,t.querySelector(".st-pw-detail-pane")&&(t.querySelector(".st-pw-detail-pane").scrollTop=0),qt({force:!0});const p=t.querySelector(".st-pw-detail-back");p?.getClientRects().length&&(o.wardrobeListScrollers.forEach(([w])=>{w.scrollTop=0}),p.focus({preventScroll:!0}))};s.querySelector(".st-pw-active-persona-link")?.addEventListener("click",d=>i(d.currentTarget.dataset.avatarId)),s.querySelector(".st-pw-detail-back")?.addEventListener("click",()=>{o.wardrobeDetailPage=!1,o.wardrobeDraft&&o.wardrobeDraft.desc===e?.description&&o.wardrobeDraft.note===(e?.meta.note||"")&&(o.wardrobeDraft=null),qt({force:!0}),o.wardrobeListScrollers?.forEach(([d,p])=>{d.isConnected&&(d.scrollTop=p)}),t.querySelector(".st-pw-sidebar")?.focus({preventScroll:!0})}),s.querySelectorAll(".st-pw-open-reorder").forEach(d=>{d.addEventListener("click",()=>{o.wardrobeReorderParent=d.dataset.orderParent||"",qt({force:!0}),t.querySelector(".st-pw-finish-reorder")?.focus({preventScroll:!0})})}),s.querySelector(".st-pw-finish-reorder")?.addEventListener("click",()=>{o.wardrobeReorderParent=null,qt({force:!0})});const l=s.querySelector(".st-pw-column-resize");if(l){const d=l.parentElement,p=d.querySelector(".st-pw-sidebar"),w=k=>{o.desktopSidebarWidth=Math.round(Math.max(260,Math.min(d.clientWidth-410,k))),d.style.setProperty("--st-pw-sidebar-w",`${o.desktopSidebarWidth}px`)};l.addEventListener("pointerdown",k=>{k.button===0&&(k.preventDefault(),l.setPointerCapture(k.pointerId))}),l.addEventListener("pointermove",k=>{l.hasPointerCapture(k.pointerId)&&w(k.clientX-d.getBoundingClientRect().left)}),l.addEventListener("keydown",k=>{["ArrowLeft","ArrowRight"].includes(k.key)&&(k.preventDefault(),w(p.clientWidth+(k.key==="ArrowRight"?24:-24)))})}s.querySelector(".st-pw-close-wardrobe-btn")?.addEventListener("click",()=>{t.classList.add("st-pw-hidden")}),s.querySelectorAll(".st-pw-do-self-update-btn").forEach(d=>{d.addEventListener("click",async p=>{p.stopPropagation(),await fr()})}),s.querySelectorAll(".st-pw-dismiss-update-btn").forEach(d=>{d.addEventListener("click",p=>{p.stopPropagation(),o.updateDismissedThisSession=!0,D(),r()})}),s.querySelectorAll(".st-pw-manual-check-update-btn").forEach(d=>{d.addEventListener("click",async p=>{p.stopPropagation(),await wr({manual:!0})})}),s.querySelector(".st-pw-refresh-host-btn")?.addEventListener("click",async()=>{await ft(),await sa({manual:!0})}),s.querySelector(".st-pw-modal-create-btn")?.addEventListener("click",()=>{document.querySelector("#create_dummy_persona")?.click()}),s.querySelector(".st-pw-modal-upload-btn")?.addEventListener("click",async()=>{await oa({targetAvatarId:""})}),s.querySelectorAll(".st-pw-sort-select").forEach(d=>{d.addEventListener("change",p=>{n.sortBy=p.target.value||"default",p.target.blur?.(),R(),D(),r()})}),s.querySelectorAll(".st-pw-view-seg-btn[data-view-mode]").forEach(d=>{d.addEventListener("click",p=>{p.stopPropagation();const w=d.getAttribute("data-view-mode")||"standard";n.viewMode!==w&&(n.viewMode=w,R(),D(),r())})});const c=()=>{const{characterGroups:d,customGroups:p}=Wt(a||et()),w=Zt(p),k=[];for(const T of d)k.push(T.id);for(const T of p)k.push(T.id);for(const T of w)T.kind==="parent"&&k.push(T.sectionId);return k.push("other_chars_archive","multi_char_general","ungrouped"),k};s.querySelectorAll(".st-pw-toggle-samename-btn").forEach(d=>{d.addEventListener("click",p=>{p.stopPropagation(),n.autoGroupSameName=!n.autoGroupSameName,n.autoGroupSameName&&(n.excludedAutoSameNames=[]);const w=document.querySelector("#st_pw_auto_group_samename");w&&(w.checked=!!n.autoGroupSameName),R(),D(),r();const k=Le(a||et());n.autoGroupSameName?globalThis.toastr?.success?.(k.length>0?`已开启「同名自动成组」：已自动将 ${k.length} 组同名 User 归入对应分组`:"已开启「同名自动成组」（当存在 ≥2 个同名 User 时将自动归为一组）"):globalThis.toastr?.info?.("已关闭「同名自动成组」（已手动保存的自定义分组仍保留）")})});const m=t.querySelector(".st-pw-fold-all-btn");if(m){const d=t.classList.contains("stm-embedded-wardrobe"),p=[...t.querySelectorAll(".st-pw-persona-list .st-pw-folder-toggle")],w=c(),k=p.length?p.some(q=>!!q.querySelector(":scope > .fa-chevron-down")):d&&w.some(q=>!["other_chars_archive","multi_char_general","ungrouped"].includes(q)&&!o.collapsedSections.has(q)),T=m.querySelector("span")||m;T.textContent=k?"全部收起":"全部展开",m.disabled=!p.length&&(!d||w.length<=3),!d&&o.searchQuery.trim()&&(m.disabled=!0),m.onclick=q=>{q.stopPropagation(),d&&o.searchQuery.trim()&&(o.wardrobeSearchFolding=!0);for(const U of w)k?o.collapsedSections.add(U):o.collapsedSections.delete(U);vt(),D();const N=m.closest("details");N&&(N.open=!1),r()}}s.querySelectorAll(".st-pw-sync-cloud-avatars-btn").forEach(d=>{d.addEventListener("click",async p=>{p.stopPropagation();const w=d.closest("details");w&&(w.open=!1),await ft(),await sa({manual:!0})})}),s.querySelectorAll(".st-pw-open-native-persona-btn").forEach(d=>{d.addEventListener("click",p=>{p.stopPropagation();const w=d.closest("details");if(w&&(w.open=!1),typeof window.__starportOpenNativeDrawer=="function"){window.__starportOpenNativeDrawer("persona");return}const k=document.querySelector("#persona-management-button > .drawer-toggle");k&&(window.jQuery?window.jQuery(k).trigger("click"):k.click())})}),s.querySelectorAll(".st-pw-action-menu").forEach(d=>{if(d.classList.contains("st-pw-quiet-menu")){const p=d.querySelector("summary"),w=d.querySelector(".st-pw-action-menu-items");if(w&&typeof w.showPopover=="function"){w.popover="auto",w.addEventListener("toggle",U=>{U.newState==="closed"&&d.open&&(d.open=!1)});const k=window.visualViewport,T=w.classList.contains("st-pw-filter-card"),q=()=>{if(!d.isConnected||!d.open||!w.matches(":popover-open"))return;const U=p.getBoundingClientRect(),F=t.querySelector(".st-pw-wardrobe-dialog").getBoundingClientRect(),G=k?.offsetTop||0,Z=G+(k?.height||window.innerHeight),B=Math.max(8,F.left+6),I=Math.min(window.innerWidth-8,F.right-6);w.style.maxWidth=Math.max(100,I-B)+"px";const O=T?G+8:Math.max(G+6,F.top+2),H=Z-8,Q=Math.max(0,H-U.bottom-4),yt=Math.max(0,U.top-O-4),rt=Q<w.scrollHeight&&yt>Q;w.style.maxHeight=Math.max(0,rt?yt:Q)+"px";const ct=w.getBoundingClientRect();w.style.left=Math.max(B,Math.min(I-ct.width,U.right-ct.width))+"px",w.style.top=(rt?Math.max(O,U.top-ct.height-4):Math.max(O,U.bottom+4))+"px"},N=()=>{k?.removeEventListener("resize",q),k?.removeEventListener("scroll",q),window.removeEventListener("resize",q),t.wardrobePopoverCleanup===N&&(t.wardrobePopoverCleanup=null)};d.addEventListener("toggle",()=>{if(!d.isConnected)return N();if(!d.open)return w.matches(":popover-open")&&w.hidePopover(),N();t.wardrobePopoverCleanup?.(),w.showPopover(),q(),k?.addEventListener("resize",q),k?.addEventListener("scroll",q),window.addEventListener("resize",q),t.wardrobePopoverCleanup=N})}}d.addEventListener("focusout",p=>{p.relatedTarget&&!d.contains(p.relatedTarget)&&(d.open=!1)}),d.addEventListener("click",p=>{p.target.closest("button:not(:disabled)")&&(d.open=!1)}),d.addEventListener("keydown",p=>{p.key!=="Escape"||!d.open||(p.preventDefault(),d.open=!1,d.querySelector("summary")?.focus())})}),s.querySelectorAll(".st-pw-scan-history-btn").forEach(d=>{d.addEventListener("click",async p=>{p.stopPropagation();const w=d.closest("details");w&&(w.open=!1),await Ma()})});const u=s.querySelector(".st-pw-rename-persona-btn");e&&u&&u.addEventListener("click",async()=>{u.disabled=!0;try{const d=(await ce("重命名人设",e.name))?.trim();if(!d||d===e.name)return;await ys(e.avatarId,d),zt("success","已重命名人设")}catch(d){zt("error",d instanceof Error?d.message:"人设改名失败，请重试。")}finally{u.disabled=!1,W()}}),s.querySelectorAll(".st-pw-delete-persona-btn").forEach(d=>{d.addEventListener("click",async()=>{const p=d.getAttribute("data-avatar-id");p&&await Fa(p)})}),s.querySelectorAll(".st-pw-copy-persona-file").forEach(d=>{d.addEventListener("click",async()=>{try{await navigator.clipboard.writeText(d.dataset.avatarId),zt("success","已复制头像文件名")}catch{zt("warning","未能复制头像文件名")}})}),s.querySelectorAll(".st-pw-export-persona-btn").forEach(d=>{d.addEventListener("click",async p=>{p.stopPropagation();const w=d.getAttribute("data-avatar-id")||e?.avatarId||"";w&&await Pe([w])})}),s.querySelectorAll("[data-pw-share-group]").forEach(d=>d.addEventListener("click",async p=>{p.stopPropagation();const w=d.dataset.pwShareGroup;if(!w)return;if(d.dataset.operation==="import"){za(w);return}const{customGroups:k}=Wt(et()),T=k.filter(N=>N.name===w||d.dataset.parent==="true"&&N.name.startsWith(w+"/")),q=[...new Set(T.flatMap(N=>N.members.map(U=>U.avatarId)))];await Pe(q,T)})),s.querySelectorAll(".st-pw-import-share-pack-btn").forEach(d=>{d.addEventListener("click",p=>{p.stopPropagation(),za()})}),s.querySelectorAll(".st-pw-right-block-toggle").forEach(d=>{d.addEventListener("click",p=>{p.stopPropagation();const w=d.getAttribute("data-block-id");if(w){if(t.classList.contains("stm-embedded-wardrobe")){const k=o.wardrobeExpandedBlocks??=new Set;k.has(w)?k.delete(w):k.add(w)}else Ns(w);r()}})}),s.querySelectorAll(".st-pw-toggle-all-bound-chars").forEach(d=>{d.addEventListener("click",p=>{p.stopPropagation();const w=d.getAttribute("data-avatar-id")||e?.avatarId||"";w&&(o.expandedBoundCharsForAvatar.has(w)?o.expandedBoundCharsForAvatar.delete(w):o.expandedBoundCharsForAvatar.add(w),D(),r())})}),s.querySelectorAll(".st-pw-clear-persona-chars-btn").forEach(d=>{d.addEventListener("click",async p=>{p.stopPropagation();const w=d.getAttribute("data-avatar-id")||e?.avatarId||"";w&&await Bs(w)})}),s.querySelectorAll(".st-pw-change-avatar-btn").forEach(d=>{d.addEventListener("click",async p=>{p.stopPropagation();const w=d.getAttribute("data-avatar-id")||e?.avatarId||"";w&&await oa({targetAvatarId:w})})}),s.querySelectorAll(".st-pw-open-weaver-btn").forEach(d=>{d.addEventListener("click",p=>{p.stopPropagation();const w=d.closest("details");w&&(w.open=!1);const k=d.getAttribute("data-avatar-id")||e?.avatarId||"";if(typeof o.inlineOptions?.openWeaver=="function"){o.inlineOptions.openWeaver(k||void 0);return}const T=document.querySelector("#stm_pw_wardrobe_modal");T&&!T.classList.contains("stm-embedded-wardrobe")&&T.classList.add("st-pw-hidden"),window.dispatchEvent(new CustomEvent("stm:open-persona-weaver",{detail:{avatarId:k||void 0}}))})}),s.querySelector(".st-pw-preview-active-prompt-btn")?.addEventListener("click",d=>{const p=d.currentTarget;ir(p.closest("details")?.querySelector("summary")||p)});const b=s.querySelector("#st_pw_search_input");Xt(b,d=>{o.searchQuery=d,o.wardrobeSearchFolding=!1,ns(t,e,a)});const h=d=>{o.activeFilter=d||"all",r()};s.querySelectorAll(".st-pw-filter-pill[data-filter]").forEach(d=>{d.addEventListener("click",()=>h(d.dataset.filter))}),s.querySelectorAll("[data-pw-filter-picker]").forEach(d=>{d.addEventListener("click",()=>{const p=d.closest("details");p&&(p.open=!1);const w=d.dataset.pwFilterPicker==="character";oe(t,{title:w?"按角色筛选":"按分组筛选",search:w?"搜索角色":"搜索分组",choices:ye(d.nextElementSibling?.content.querySelectorAll("option")),selected:d.dataset.pwFilterSelected,returnFocus:p?.querySelector("summary"),onPick:h})})}),s.querySelectorAll(".st-pw-char-filter-select").forEach(d=>{d.addEventListener("change",p=>{o.activeFilter=p.target.value||"all",p.target.blur?.(),r()})}),s.querySelectorAll(".st-pw-folder-toggle").forEach(d=>{d.addEventListener("click",()=>{const p=d.getAttribute("data-section-id");p&&(o.collapsedSections.has(p)?o.collapsedSections.delete(p):o.collapsedSections.add(p),vt(),r())})}),s.querySelector("#st_pw_create_char_group_select, #st_pw_inline_char_group_select")?.addEventListener("change",d=>{const p=d.target.value;d.target.value="",p&&It({mode:"edit_character",targetName:p,preselectedIds:e?[e.avatarId]:[]})}),s.querySelector(".st-pw-open-character-picker")?.addEventListener("click",d=>{const p=d.currentTarget.closest("details");p&&(p.open=!1);const w=At()?.name||"";oe(t,{title:"选择要绑定人设的角色",search:"搜索角色",returnFocus:p?.querySelector("summary"),choices:te().map(k=>({value:k.name,label:k.name===w?"当前角色："+k.name:k.name})),onPick:k=>It({mode:"edit_character",targetName:k,preselectedIds:e?[e.avatarId]:[]})})}),s.querySelectorAll("[data-pw-sort-choice]").forEach(d=>{d.addEventListener("click",()=>{n.sortBy=d.dataset.pwSortChoice||"default",R(),D(),r()})}),s.querySelectorAll(".st-pw-open-batch-char").forEach(d=>{d.addEventListener("click",p=>{p.stopPropagation();const w=d.getAttribute("data-char-name");w&&It({mode:"edit_character",targetName:w})})}),s.querySelectorAll(".st-pw-open-batch-group").forEach(d=>{d.addEventListener("click",p=>{p.stopPropagation();const w=d.getAttribute("data-group-name");w&&It({mode:"edit_group",targetName:w})})}),s.querySelectorAll(".st-pw-close-batch").forEach(d=>{d.addEventListener("click",()=>{o.batchAssignTarget=null,r()})}),s.querySelectorAll(".st-pw-batch-check").forEach(d=>{d.addEventListener("change",p=>{const w=p.target.getAttribute("data-target-type"),k=p.target.getAttribute("data-target-name"),T=p.target.getAttribute("data-avatar-id");if(!(!k||!T)){if(w==="character")p.target.checked?Tt(T,k):ae(T,k);else if(w==="group"){const q=lt(T);p.target.checked?Yt(q,k):pe(q,k),R(),r()}}})}),s.querySelector(".st-pw-add-group-btn, .st-pw-inline-add-group-btn")?.addEventListener("click",()=>{It({mode:"create_group"})}),s.querySelectorAll(".st-pw-add-subgroup-btn").forEach(d=>{d.addEventListener("click",p=>{p.stopPropagation();const w=d.getAttribute("data-parent-name")||"";It({mode:"create_group",presetParent:w})})}),s.querySelectorAll(".st-pw-move-parent-group-btn").forEach(d=>{d.addEventListener("click",p=>{p.stopPropagation();const w=d.getAttribute("data-parent-name"),k=d.getAttribute("data-move-dir");w&&k&&Ta(w,p.shiftKey&&k==="up"?"top":k)})}),s.querySelectorAll(".st-pw-rename-parent-group-btn").forEach(d=>{d.addEventListener("click",p=>{p.stopPropagation();const w=d.getAttribute("data-parent-name");w&&rr(w)})}),s.querySelectorAll(".st-pw-delete-parent-group-btn").forEach(d=>{d.addEventListener("click",async p=>{p.stopPropagation();const w=d.getAttribute("data-parent-name");if(!w||!await _t(`删除大类文件夹「${w}」`,`将移除「${w}」及其下属全部子分组，组内 User 本身不会被删除（所属的其他分组不受影响）。`))return;const k=T=>ot(T).parent===w;n.groups=(n.groups||[]).filter(T=>!k(T));for(const T of Object.values(n.profiles)){if(!T)continue;const q=nt(T);q.some(k)&&Ot(T,q.filter(N=>!k(N)))}(o.activeFilter===`gparent:${w}`||o.activeFilter===`group:${w}`||o.activeFilter.startsWith(`group:${w}/`))&&(o.activeFilter="all"),D(),R(),r()})}),s.querySelectorAll(".st-pw-move-group-btn").forEach(d=>{d.addEventListener("click",p=>{p.stopPropagation();const w=d.getAttribute("data-group-name"),k=d.getAttribute("data-move-dir");w&&k&&Us(w,p.shiftKey&&k==="up"?"top":k)})}),s.querySelectorAll(".st-pw-rename-group-btn").forEach(d=>{d.addEventListener("click",p=>{p.stopPropagation();const w=d.getAttribute("data-group-name");w&&It({mode:"edit_group_meta",targetName:w})})}),s.querySelectorAll(".st-pw-delete-group-btn").forEach(d=>{d.addEventListener("click",async p=>{p.stopPropagation();const w=d.getAttribute("data-group-name");if(w&&await _t(`删除自定义分组「${w}」`,"组内 User 本身不会被删除，仅从该分组移出（其他所属分组不受影响）。")){n.groups=n.groups.filter(k=>k!==w);for(const k of Object.values(n.profiles))k&&pe(k,w);if(n.autoGroupSameName){Array.isArray(n.excludedAutoSameNames)||(n.excludedAutoSameNames=[]);const k=ot(w);for(const T of[w.toLowerCase(),(k.child||k.fullName).toLowerCase()])T&&!n.excludedAutoSameNames.includes(T)&&n.excludedAutoSameNames.push(T)}o.activeFilter===`group:${w}`&&(o.activeFilter="all"),D(),R(),r()}})}),s.querySelectorAll(".st-pw-toggle-multi-btn").forEach(d=>{d.addEventListener("click",p=>{p.stopPropagation(),o.multiSelectMode=!o.multiSelectMode,o.multiSelectMode||(o.multiSelectedIds.clear(),o.lastMultiClickedAvatarId=""),D(),r()})}),s.querySelectorAll(".st-pw-multi-exit").forEach(d=>{d.addEventListener("click",p=>{p.stopPropagation(),o.multiSelectMode=!1,o.multiSelectedIds.clear(),o.lastMultiClickedAvatarId="",D(),r()})}),s.querySelectorAll(".st-pw-multi-select-visible").forEach(d=>{d.addEventListener("click",p=>{p.stopPropagation(),t.querySelectorAll(".st-pw-persona-list .st-pw-persona-item[data-avatar-id]").forEach(w=>{const k=w.getAttribute("data-avatar-id");k&&o.multiSelectedIds.add(k)}),we()})}),s.querySelectorAll(".st-pw-multi-invert-visible").forEach(d=>{d.addEventListener("click",p=>{p.stopPropagation();const w=new Set;t.querySelectorAll(".st-pw-persona-list .st-pw-persona-item[data-avatar-id]").forEach(k=>{const T=k.getAttribute("data-avatar-id");!T||w.has(T)||(w.add(T),o.multiSelectedIds.has(T)?o.multiSelectedIds.delete(T):o.multiSelectedIds.add(T))}),we()})}),s.querySelectorAll(".st-pw-multi-clear").forEach(d=>{d.addEventListener("click",p=>{p.stopPropagation(),o.multiSelectedIds.clear(),o.lastMultiClickedAvatarId="",we()})}),s.querySelectorAll(".st-pw-multi-select-section").forEach(d=>{d.addEventListener("click",p=>{p.stopPropagation();const w=d.closest(".st-pw-folder-section");if(!w)return;const k=Array.from(w.querySelectorAll(".st-pw-persona-item[data-avatar-id]")).map(q=>q.getAttribute("data-avatar-id")).filter(Boolean);if(k.length===0)return;const T=k.every(q=>o.multiSelectedIds.has(q));for(const q of k)T?o.multiSelectedIds.delete(q):o.multiSelectedIds.add(q);we()})});const $={group:["批量分组","搜索分组",Oa],character:["批量绑定角色","搜索角色卡",Ra],book:["批量设世界书","搜索世界书",Da]};if(s.querySelectorAll("[data-pw-bulk-choice]").forEach(d=>{d.addEventListener("click",()=>{if(!Ft().length)return;const p=d.dataset.pwBulkChoice,[w,k,T]=$[p],q=d.closest("details");q&&(q.open=!1),oe(t,{title:w,search:k,returnFocus:q?.querySelector("summary")||d,choices:ye(t.querySelector(`[data-pw-bulk-options="${p}"]`)?.content.querySelectorAll("option")),onPick:N=>{Ft().length&&T(N)}})})}),s.querySelectorAll(".st-pw-multi-group-select").forEach(d=>{d.addEventListener("change",async p=>{const w=p.target.value;p.target.value="",p.target.blur?.(),w&&await Oa(w)})}),s.querySelectorAll(".st-pw-multi-char-select").forEach(d=>{d.addEventListener("change",async p=>{const w=p.target.value;p.target.value="",p.target.blur?.(),w&&await Ra(w)})}),s.querySelectorAll(".st-pw-multi-book-select").forEach(d=>{d.addEventListener("change",async p=>{const w=p.target.value;p.target.value="",p.target.blur?.(),w&&await Da(w)})}),s.querySelectorAll(".st-pw-multi-fav-on").forEach(d=>{d.addEventListener("click",p=>{p.stopPropagation(),Wa(!0)})}),s.querySelectorAll(".st-pw-multi-fav-off").forEach(d=>{d.addEventListener("click",p=>{p.stopPropagation(),Wa(!1)})}),s.querySelectorAll(".st-pw-multi-export").forEach(d=>{d.addEventListener("click",async p=>{p.stopPropagation();const w=Ft();w.length>0&&await Pe(w)})}),s.querySelectorAll(".st-pw-multi-delete").forEach(d=>{d.addEventListener("click",async p=>{p.stopPropagation(),await Fa()})}),s.querySelectorAll(".st-pw-persona-item").forEach(d=>{d.addEventListener("click",p=>{if(p.target.closest(".st-pw-fav-btn")||p.target.closest(".st-pw-use-persona-btn"))return;const w=d.getAttribute("data-avatar-id");if(w){if(o.multiSelectMode){const k=!o.multiSelectedIds.has(w);if(p.shiftKey&&o.lastMultiClickedAvatarId&&o.lastMultiClickedAvatarId!==w){const T=Array.from(t.querySelectorAll(".st-pw-persona-list .st-pw-persona-item[data-avatar-id]")),q=T.findIndex(U=>U.getAttribute("data-avatar-id")===o.lastMultiClickedAvatarId),N=T.findIndex(U=>U.getAttribute("data-avatar-id")===w);if(q!==-1&&N!==-1){const[U,F]=q<N?[q,N]:[N,q];for(let G=U;G<=F;G++){const Z=T[G].getAttribute("data-avatar-id");Z&&(k?o.multiSelectedIds.add(Z):o.multiSelectedIds.delete(Z))}}}k?o.multiSelectedIds.add(w):o.multiSelectedIds.delete(w),o.lastMultiClickedAvatarId=w,we();return}t.id==="stm_pw_wardrobe_modal"&&i(w)}})}),s.querySelectorAll(".st-pw-fav-btn").forEach(d=>{d.addEventListener("click",p=>{p.stopPropagation();const w=d.getAttribute("data-avatar-id");if(!w)return;const k=lt(w);k.favorite=!k.favorite,R(),r()})}),s.querySelectorAll(".st-pw-use-persona-btn, .st-pw-detail-switch-btn").forEach(d=>{d.addEventListener("click",async p=>{p.stopPropagation();const w=d.getAttribute("data-avatar-id");w&&(o.selectedAvatarId=w,await fe(w))})}),s.querySelectorAll(".st-pw-act-jump-book").forEach(d=>{d.addEventListener("click",()=>{const p=d.getAttribute("data-book");if(p&&t.classList.contains("stm-embedded-wardrobe")&&o.inlineOptions?.openWorldbook){o.inlineOptions.openWorldbook(p);return}qe(p,{fromWardrobeModal:!0})})}),s.querySelectorAll(".st-pw-act-popup-book").forEach(d=>{d.addEventListener("click",()=>{const p=d.getAttribute("data-book");Js(p)})}),s!==t||!e)return;const g=e.meta,C=d=>{if(d){if(d==="__new__"){It({mode:"create_group",preselectedIds:[e.avatarId]});return}else if(d==="__clear_all__")Ot(g,[]);else{const p=d.replace(/^add:/,"").trim();if(!p)return;n.groups.includes(p)||n.groups.push(p),Yt(g,p)}D(),R(),r()}};t.querySelector("#st_pw_detail_group")?.addEventListener("change",d=>{const p=d.target.value;d.target.value="",C(p)}),t.querySelector(".st-pw-pick-detail-group")?.addEventListener("click",d=>{oe(t,{title:"添加人设分组",search:"搜索分组",returnFocus:d.currentTarget,choices:ye(t.querySelector(".st-pw-detail-group-options")?.content.querySelectorAll("option")),onPick:C})}),t.querySelectorAll(".st-pw-group-chip-remove").forEach(d=>{d.addEventListener("click",p=>{p.stopPropagation();const w=d.getAttribute("data-group");w&&(pe(g,w),D(),R(),r())})}),t.querySelectorAll(".st-pw-group-chip-jump").forEach(d=>{d.addEventListener("click",()=>{const p=d.getAttribute("data-group");p&&(o.activeFilter=`group:${p}`,o.collapsedSections.delete(`group:${p}`),vt(),r())})});const _=t.querySelector(".st-pw-persona-tag-input"),A=t.querySelector(".st-pw-persona-add-tag"),E=t.querySelector(".st-pw-persona-tag-list");if(_&&A&&E){let d;const p=()=>{E.innerHTML=rs(g.tags)},w=(k,T=!1)=>{if(_.hidden)return;clearTimeout(d);const q=_.value;_.value="",q.trim()&&(g.tags=[...new Set([...g.tags,...q.split(/[,，]/).map(U=>U.trim()).filter(Boolean)])],R(),D());const N=()=>{!_.isConnected||document.activeElement===_||(_.hidden=!0,A.setAttribute("aria-expanded","false"),p())};T?d=setTimeout(N,240):N()};A.addEventListener("click",()=>{clearTimeout(d),_.hidden=!1,A.setAttribute("aria-expanded","true"),_.focus()}),_.addEventListener("blur",()=>w(!0,!0)),_.addEventListener("keydown",k=>{k.isComposing||!["Enter","Escape"].includes(k.key)||(k.preventDefault(),k.stopPropagation(),k.key==="Escape"&&(_.value=""),_.blur())}),E.addEventListener("click",k=>{const T=k.target.closest(".st-pw-remove-persona-tag");T&&(g.tags=g.tags.filter(q=>q!==T.dataset.tag),R(),D(),p())})}t.querySelector("#st_pw_detail_tags")?.addEventListener("change",d=>{g.tags=d.target.value.split(/[,，]/).map(p=>p.trim()).filter(Boolean),R(),r()}),t.querySelector("#st_pw_bind_current_char_btn")?.addEventListener("click",async d=>{const p=d.currentTarget.getAttribute("data-char");p&&await Tt(e.avatarId,p)});const f=async d=>{if(!d)return;const p=d==="__custom__"?await ce("手动输入角色卡名称","",{placeholder:"输入要绑定的角色卡名称…"})||"":d;p.trim()&&await Tt(e.avatarId,p.trim())};t.querySelector("#st_pw_bind_char_select")?.addEventListener("change",d=>{const p=d.target.value;d.target.value="",f(p)}),t.querySelector(".st-pw-pick-detail-character")?.addEventListener("click",d=>{oe(t,{title:"选择角色卡加入该角色组",search:"搜索角色卡",returnFocus:d.currentTarget,choices:ye(t.querySelector(".st-pw-detail-character-options")?.content.querySelectorAll("option")),onPick:p=>void f(p)})}),t.querySelectorAll(".st-pw-chip-remove").forEach(d=>{d.addEventListener("click",()=>{const p=d.getAttribute("data-char");p&&ae(e.avatarId,p)})}),t.querySelectorAll(".st-pw-char-chip-jump").forEach(d=>{d.addEventListener("click",()=>{const p=d.getAttribute("data-char");p&&(o.activeFilter=`char:${p}`,r())})}),t.querySelectorAll(".st-pw-open-book-choice").forEach(d=>{d.addEventListener("click",()=>{const p=t.querySelector("#"+d.dataset.bookSelect);if(!p)return;const w=p.id==="st_pw_primary_book_select",k=ye(p.options).filter(T=>w||T.value);oe(t,{title:w?"选择主世界书":"选择附加世界书",search:"搜索世界书",choices:k,selected:p.value,returnFocus:d,onPick:T=>{p.value=T,d.querySelector("span").textContent=p.selectedOptions[0]?.textContent||"",p.dispatchEvent(new Event("change",{bubbles:!0}))}})})}),t.querySelector("#st_pw_primary_book_select")?.addEventListener("change",d=>{const p=d.target.value;xe(e.avatarId,{lorebook:p})}),t.querySelector("#st_pw_add_extra_book_btn")?.addEventListener("click",()=>{const d=t.querySelector("#st_pw_add_extra_book_select")?.value?.trim();d&&(g.extraWorldbooks.some(p=>p.name===d)||(g.extraWorldbooks.push({name:d,enabled:!0}),R(),r()))}),t.querySelectorAll(".st-pw-toggle-extra-book").forEach(d=>{d.addEventListener("change",p=>{const w=Number(p.target.getAttribute("data-idx"));g.extraWorldbooks[w]&&(g.extraWorldbooks[w].enabled=p.target.checked,R(),r())})}),t.querySelectorAll(".st-pw-remove-extra-book").forEach(d=>{d.addEventListener("click",()=>{const p=Number(d.getAttribute("data-idx"));g.extraWorldbooks.splice(p,1),R(),r()})}),t.querySelector("#st_pw_add_trait_btn")?.addEventListener("click",()=>{g.traits.push({id:`trait_${Date.now()}`,title:`设定 #${g.traits.length+1}`,content:"",enabled:!0,triggerMode:"always",keywords:""}),o.expandedTraitIdx=g.traits.length-1,R(),r()}),t.querySelectorAll(".st-pw-trait-enable").forEach(d=>{d.addEventListener("change",p=>{const w=Number(p.target.getAttribute("data-idx"));g.traits[w]&&(g.traits[w].enabled=p.target.checked,R(),r())})}),t.querySelectorAll(".st-pw-trait-toggle-mode").forEach(d=>{d.addEventListener("click",()=>{const p=Number(d.getAttribute("data-idx"));g.traits[p]&&(g.traits[p].triggerMode=g.traits[p].triggerMode==="keyword"?"always":"keyword",o.expandedTraitIdx=p,R(),r())})}),t.querySelectorAll(".st-pw-trait-expand").forEach(d=>{d.addEventListener("click",()=>{const p=Number(d.getAttribute("data-idx"));o.expandedTraitIdx=o.expandedTraitIdx===p?null:p,r()})}),t.querySelectorAll(".st-pw-trait-title").forEach(d=>{d.addEventListener("change",p=>{const w=Number(p.target.getAttribute("data-idx"));g.traits[w]&&(g.traits[w].title=p.target.value.trim(),R(),r())})}),t.querySelectorAll(".st-pw-trait-keywords").forEach(d=>{d.addEventListener("change",p=>{const w=Number(p.target.getAttribute("data-idx"));g.traits[w]&&(g.traits[w].keywords=p.target.value,R())})}),t.querySelectorAll(".st-pw-trait-content").forEach(d=>{d.addEventListener("change",p=>{const w=Number(p.target.getAttribute("data-idx"));g.traits[w]&&(g.traits[w].content=p.target.value,R())})}),t.querySelectorAll(".st-pw-trait-delete").forEach(d=>{d.addEventListener("click",()=>{const p=Number(d.getAttribute("data-idx"));g.traits.splice(p,1),o.expandedTraitIdx===p&&(o.expandedTraitIdx=null),R(),r()})});const S=t.querySelector(".st-pw-profile-editor"),y=t.querySelector("#st_pw_base_description"),x=t.querySelector("#st_pw_private_note");if(S&&y&&x){const d=o.wardrobeDraft?.id===e.avatarId?o.wardrobeDraft.saved:{desc:y.value,note:x.value},p=()=>{o.wardrobeDraft={id:e.avatarId,saved:d,noteTab:y.hidden,desc:y.value,note:x.value}};S.querySelectorAll("[data-st-pw-editor-tab]").forEach(w=>{w.addEventListener("click",()=>{const k=w.dataset.stPwEditorTab==="note";y.hidden=k,x.hidden=!k,S.querySelectorAll("[data-st-pw-editor-tab]").forEach(T=>{T.setAttribute("aria-pressed",String(T===w))}),p()})}),y.addEventListener("input",p),x.addEventListener("input",p)}t.querySelector("#st_pw_save_base_desc_btn")?.addEventListener("click",async d=>{const p=t.querySelector("#st_pw_base_description")?.value??"",w=t.querySelector("#st_pw_private_note")?.value??"",k=d.currentTarget;k.disabled=!0;try{if(!await xe(e.avatarId,{description:p})){globalThis.toastr?.error?.("人设描述未保存，请重试");return}g.note=w,R(),o.wardrobeDraft?.id===e.avatarId&&Object.assign(o.wardrobeDraft.saved,{desc:p,note:w}),globalThis.toastr?.success?.("已保存")}finally{k.disabled=!1}}),S||t.querySelector("#st_pw_private_note")?.addEventListener("change",d=>{g.note=d.target.value,R()}),t.querySelector(".st-pw-save-preset-btn")?.addEventListener("click",async()=>{const d=`状态 #${(g.presets?.length||0)+1}`,p=await ce("保存状态快照预设",d,{subtitle:"例如：日常态 / 战斗态 / IF线"});if(!p||!p.trim())return;const w=await Ha(e,p.trim());w&&(g.presets.push(w),g.activePresetId=w.id,R(),r(),globalThis.toastr?.success?.(`已保存状态快照「${w.name}」`))}),t.querySelector(".st-pw-clone-variant-btn")?.addEventListener("click",async()=>{await ia(e)}),t.querySelectorAll(".st-pw-apply-preset-btn").forEach(d=>{d.addEventListener("click",async p=>{p.stopPropagation();const w=d.getAttribute("data-preset-id");w&&await Te(e,w)})}),t.querySelectorAll(".st-pw-overwrite-preset-btn").forEach(d=>{d.addEventListener("click",async p=>{p.stopPropagation();const w=d.getAttribute("data-preset-id"),k=g.presets.findIndex(N=>N.id===w);if(k===-1)return;const T=g.presets[k],q=await Ha(e,T.name,T.id);q&&(g.presets[k]=q,g.activePresetId=q.id,R(),r(),globalThis.toastr?.success?.(`已用当前状态更新快照「${q.name}」`))})}),t.querySelectorAll(".st-pw-preset-to-variant-btn").forEach(d=>{d.addEventListener("click",async p=>{p.stopPropagation();const w=d.getAttribute("data-preset-id"),k=g.presets.find(T=>T.id===w);k&&await ia(e,{fromPreset:k})})}),t.querySelectorAll(".st-pw-delete-preset-btn").forEach(d=>{d.addEventListener("click",async p=>{p.stopPropagation();const w=d.getAttribute("data-preset-id"),k=g.presets.find(T=>T.id===w);k&&await _t("删除状态快照",`确定删除状态快照「${k.name}」吗？`)&&(g.presets=g.presets.filter(T=>T.id!==w),g.activePresetId===w&&(g.activePresetId=""),R(),r())})}),t.querySelectorAll(".st-pw-toggle-stats-detail-btn").forEach(d=>{d.addEventListener("click",p=>{p.stopPropagation(),o.showStatsDetail=!o.showStatsDetail,r()})}),t.querySelectorAll(".st-pw-reset-user-stats-btn").forEach(d=>{d.addEventListener("click",async p=>{p.stopPropagation(),await _t("清空使用统计记录",`确定清空「${e.name}」的使用统计记录吗？`)&&(g.usageStats={chats:{},extraLiveMs:0},R(),r())})})}async function ir(t){const e=et().find($=>$.isActive);let a=[];try{a=K().chat||[]}catch{}const{blocks:s,summary:n}=await Ka(a);let r=document.querySelector("#st_pw_preview_modal");r||(r=document.createElement("div"),r.id="st_pw_preview_modal",r.className="st-pw-modal-backdrop",document.body.appendChild(r)),Ne(r),Vt(r),xt(r);const i=e&&(fa({kind:"persona",id:e.avatarId})||e.avatarUrl),l=n.map(($,g)=>{const C=$.book?`${$.book} · ${$.title}`:"随身设定";return`<div class="st-pw-preview-hit">
      <div class="st-pw-preview-meta">
        <i aria-hidden="true" class="fa-solid fa-${$.book?"book":"bookmark"}"></i>
        <strong>${v(C)}</strong>
        <span>${v($.reason)}</span>
      </div>
      <div class="st-pw-preview-text">${v(s[g])}</div>
    </div>`}).join("");r.innerHTML=`
    <div class="st-pw-preview-sheet" role="dialog" aria-modal="true" aria-labelledby="st_pw_preview_heading">
      <div class="st-pw-preview-head">
        ${i?`<img class="b-loaded loaded" src="${v(i)}" alt="" decoding="async"
          data-no-lazy="1" data-loaded="true" data-real-src="${v(i)}" data-avatar-id="${v(e.avatarId)}"
          data-fallback-src="${v(Ct(e.avatarId))}" />`:""}
        <div id="st_pw_preview_heading">
          <strong>当前生效预览</strong>
          <span title="${v(e?.name)}">${v(e?.name||"暂无生效人设")}</span>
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
          主绑定世界书 <strong>${v(e?.lorebook||"未绑定")}</strong>
        </div>
        ${e?.description?`<div class="st-pw-preview-text">${v(e.description)}</div>`:'<div class="st-pw-preview-empty">暂无人设描述</div>'}
      </div>
      <div role="tabpanel" tabindex="0" id="st_pw_hits_panel" aria-labelledby="st_pw_hits_tab" hidden>
        ${l||'<div class="st-pw-preview-empty">本轮未命中附加书或随身设定</div>'}
      </div>
    </div>
  `;const c=r.querySelector(".st-pw-preview-sheet"),m=c.querySelector(".st-pw-close-preview-btn"),u=Array.from(c.querySelectorAll('[role="tab"]')),b=Array.from(c.querySelectorAll('[role="tabpanel"]')),h=$=>{u.forEach((g,C)=>{g.setAttribute("aria-selected",String(C===$)),g.tabIndex=C===$?0:-1,b[C].hidden=C!==$}),u[$].focus({preventScroll:!0})};u.forEach(($,g)=>$.addEventListener("click",()=>h(g))),m.addEventListener("click",()=>{r.classList.add("st-pw-hidden"),t?.focus({preventScroll:!0})}),c.addEventListener("keydown",$=>{if($.key==="Escape")$.preventDefault(),$.stopPropagation(),m.click();else if($.key==="Tab"){const g=b.find(C=>!C.hidden);$.shiftKey&&$.target===m?($.preventDefault(),g.focus()):!$.shiftKey&&$.target===g&&($.preventDefault(),m.focus())}else u.includes($.target)&&["ArrowLeft","ArrowRight","Home","End"].includes($.key)&&($.preventDefault(),h($.key==="Home"?0:$.key==="End"?1:1-u.indexOf($.target)))}),r.classList.remove("st-pw-hidden"),u[0].focus({preventScroll:!0})}function da(t,e,a,s,n,r,i=!1){const l=X().sortBy||"default";let c=o.activeFilter;const m=i?{global:f=>!f.isLukerCharacterOnly,dedicated:f=>f.isLukerCharacterOnly,fav:f=>f.meta.favorite,chatted:f=>{const S=kt(f.avatarId);return S.chatCount>0||S.durationMs>0}}[c]:null;if(m){t=t.filter(m);const f=new Set(t.map(x=>x.avatarId)),S=x=>f.has(x.avatarId),y=x=>x.map(d=>({...d,members:d.members.filter(S)})).filter(d=>d.members.length);a=y(a),s=y(s),n=n.filter(S),c="all"}const u=!r||i&&o.wardrobeSearchFolding;if(c==="fav"){const f=dt(t.filter(S=>S.meta.favorite&&wt(S,r)),l);return f.length?`<div class="st-pw-flat-list-body">${f.map(S=>Et(S,e)).join("")}</div>`:'<div class="st-pw-empty-state">暂无收藏的 User</div>'}if(c==="global"){const f=dt(t.filter(S=>!S.isLukerCharacterOnly&&wt(S,r)),l);return f.length?`<div class="st-pw-flat-list-body">${f.map(S=>Et(S,e)).join("")}</div>`:'<div class="st-pw-empty-state">无匹配的全局人设</div>'}if(c==="dedicated"){const f=dt(t.filter(S=>S.isLukerCharacterOnly&&wt(S,r)),l);return f.length?`<div class="st-pw-flat-list-body">${f.map(S=>Et(S,e)).join("")}</div>`:'<div class="st-pw-empty-state">无匹配的卡内专属人设</div>'}if(c==="chatted"){const f=dt(t.filter(S=>{const y=kt(S.avatarId);return(y.chatCount>0||y.durationMs>0)&&wt(S,r)}),l);return f.length?`<div class="st-pw-flat-list-body">${f.map(S=>Et(S,e)).join("")}</div>`:'<div class="st-pw-empty-state">暂无有聊天记录的 User，可在左侧列表工具点「扫描统计」回溯</div>'}const b=[],h=new Map;for(const f of a)if(!f.isCurrentChar&&f.members.length===1){const S=f.members[0].avatarId;h.set(S,(h.get(S)||0)+1)}const $=new Map,g=(f,{isNested:S=!1}={})=>{const y=o.batchAssignTarget?.type==="character"&&o.batchAssignTarget?.name.toLowerCase()===f.name.toLowerCase(),x=dt(f.members.filter(p=>wt(p,r)),l);if(r&&x.length===0)return"";const d=u&&o.collapsedSections.has(f.id);return`
      <div class="st-pw-folder-section ${S?"st-pw-subfolder-section":""}" data-section-id="${v(f.id)}">
        <div class="st-pw-folder-header">
          <div class="st-pw-folder-title-wrap st-pw-folder-toggle" data-section-id="${v(f.id)}">
            <i class="fa-solid fa-chevron-${d?"right":"down"} st-pw-folder-arrow"></i>
            ${f.avatarUrl?`<img class="st-pw-folder-char-avatar" src="${v(f.avatarUrl)}" loading="lazy" decoding="async" alt="" onerror="this.style.display='none'" />`:'<i class="fa-solid fa-user-tag st-pw-folder-icon"></i>'}
            <span class="st-pw-folder-name" title="${v(f.name)}">${P(f.name)}</span>
            <span class="st-pw-folder-count">${f.members.length}</span>
            ${f.isCurrentChar?'<span class="st-pw-tiny-tag">当前角色</span>':""}
          </div>
          <div class="st-pw-folder-actions">
            ${o.multiSelectMode&&!d&&x.length>0?'<button type="button" class="st-pw-link-btn st-pw-multi-select-section" title="全选或取消本组所有可见人设">全选本组</button>':""}
            <button type="button" class="st-pw-icon-btn st-pw-open-batch-char" data-char-name="${v(f.name)}" title="勾选/管理绑定到此角色下的多个 User">
              <i class="fa-solid fa-user-plus"></i>
            </button>
          </div>
        </div>
        ${y?ts("character",f.name,t):""}
        ${d?"":`<div class="st-pw-folder-body">${x.length?x.map(p=>Et(p,e)).join(""):'<div class="st-pw-muted-hint">无匹配项</div>'}</div>`}
      </div>
    `},C=[],_=new Set;let A=0;for(const f of a){if(c!=="all"&&c!==f.id)continue;if(c===f.id||f.isCurrentChar){const y=g(f,{isNested:!1});y&&b.push(y);continue}if(!(o.batchAssignTarget?.type==="character"&&o.batchAssignTarget?.name.toLowerCase()===f.name.toLowerCase())&&f.members.length===1&&(h.get(f.members[0].avatarId)||0)>=3){const y=f.members[0];$.set(y.avatarId,y);continue}const S=g(f,{isNested:!0});if(S){C.push(S),A++;for(const y of f.members)_.add(y.avatarId)}}if(c==="all"&&$.size>0){const f=dt([...$.values()].filter(S=>nt(S.meta).length===0&&wt(S,r)),l);if(f.length>0){const S=u&&o.collapsedSections.has("multi_char_general");for(const y of f)_.add(y.avatarId);A++,C.push(`
        <div class="st-pw-folder-section st-pw-subfolder-section" data-section-id="multi_char_general">
          <div class="st-pw-folder-header">
            <div class="st-pw-folder-title-wrap st-pw-folder-toggle" data-section-id="multi_char_general">
              <i class="fa-solid fa-chevron-${S?"right":"down"} st-pw-folder-arrow"></i>
              <i class="fa-solid fa-users-gear st-pw-folder-icon"></i>
              <span class="st-pw-folder-name">多角色通用绑定</span>
              <span class="st-pw-folder-count">${f.length}</span>
            </div>
            ${o.multiSelectMode&&!S&&f.length>0?'<div class="st-pw-folder-actions"><button type="button" class="st-pw-link-btn st-pw-multi-select-section">全选本组</button></div>':""}
          </div>
          ${S?"":`<div class="st-pw-folder-body">${f.map(y=>Et(y,e)).join("")}</div>`}
        </div>
      `)}}if(c==="all"&&C.length>0){const f=u&&o.collapsedSections.has("other_chars_archive");b.push(`
      <div class="st-pw-folder-section st-pw-parent-folder-section st-pw-char-archive-section" data-section-id="other_chars_archive">
        <div class="st-pw-folder-header">
          <div class="st-pw-folder-title-wrap st-pw-folder-toggle" data-section-id="other_chars_archive">
            <i class="fa-solid fa-chevron-${f?"right":"down"} st-pw-folder-arrow"></i>
            <i class="fa-solid fa-masks-theater st-pw-folder-icon"></i>
            <span class="st-pw-folder-name">其他角色绑定</span>
            <span class="st-pw-folder-count">${_.size}</span>
            <span class="st-pw-tiny-tag">${A}组</span>
          </div>
        </div>
        ${f?"":`<div class="st-pw-subfolders-wrap">${C.join("")}</div>`}
      </div>
    `)}const E=(f,{displayTitle:S=f.name,isSubfolder:y=!1,idx:x=0,total:d=1,allowReorder:p=!1}={})=>{const w=dt(f.members.filter(q=>wt(q,r)),l);if(r&&w.length===0)return"";const k=u&&o.collapsedSections.has(f.id),T=o.batchAssignTarget?.type==="group"&&o.batchAssignTarget?.name===f.name;return`
      <div class="st-pw-folder-section ${y?"st-pw-subfolder-section":""}" data-section-id="${v(f.id)}">
        <div class="st-pw-folder-header">
          <div class="st-pw-folder-title-wrap st-pw-folder-toggle" data-section-id="${v(f.id)}">
            <i class="fa-solid fa-chevron-${k?"right":"down"} st-pw-folder-arrow"></i>
            <i class="fa-${f.isSameNameGroup?"solid fa-user-group":y?"solid fa-folder-tree":"regular fa-folder"} st-pw-folder-icon"></i>
            <span class="st-pw-folder-name" title="${v(S)}">${P(S)}</span>
            <span class="st-pw-folder-count">${f.members.length}</span>
            ${f.isSameNameGroup?'<span class="st-pw-tiny-tag st-pw-samename-tag" title="同名 User 自动聚合分组">同名</span>':""}
          </div>
          <div class="st-pw-folder-actions">
            ${o.multiSelectMode&&!k&&w.length>0?'<button type="button" class="st-pw-link-btn st-pw-multi-select-section" title="全选或取消本组所有可见人设">全选本组</button>':""}
            ${i&&o.multiSelectMode?"":i?ve("分组操作："+S,`
                <button type="button" data-pw-share-group="${v(f.name)}" data-operation="export" data-parent="false"><i aria-hidden="true" class="fa-solid fa-file-export"></i><span>导出本组</span></button>
                <button type="button" data-pw-share-group="${v(f.name)}" data-operation="import" data-parent="false"><i aria-hidden="true" class="fa-solid fa-file-import"></i><span>导入到本组</span></button>
              <button type="button" class="st-pw-open-reorder" data-order-parent="${v(y?ot(f.name).parent:"")}"><i aria-hidden="true" class="fa-solid fa-arrows-up-down"></i><span>调整分组顺序</span></button>
              <button type="button" class="st-pw-move-group-btn" data-group-name="${v(f.name)}" data-move-dir="top"><i aria-hidden="true" class="fa-solid fa-angles-up"></i><span>置顶此分组</span></button>
              <button type="button" class="st-pw-open-batch-group" data-group-name="${v(f.name)}"><i aria-hidden="true" class="fa-solid fa-user-plus"></i><span>添加成员</span></button>
              <button type="button" class="st-pw-rename-group-btn" data-group-name="${v(f.name)}"><i aria-hidden="true" class="fa-solid fa-pen"></i><span>重命名</span></button>
              <button type="button" class="st-pw-delete-group-btn st-pw-danger" data-group-name="${v(f.name)}"><i aria-hidden="true" class="fa-solid fa-trash-can"></i><span>删除分组</span></button>`):`
            ${p&&x>1?`<button type="button" class="st-pw-icon-btn st-pw-move-group-btn" data-group-name="${v(f.name)}" data-move-dir="top" title="置顶此分组"><i class="fa-solid fa-angles-up"></i></button>`:""}
            ${p&&x>0?`<button type="button" class="st-pw-icon-btn st-pw-move-group-btn" data-group-name="${v(f.name)}" data-move-dir="up" title="上移分组"><i class="fa-solid fa-arrow-up"></i></button>`:""}
            ${p&&x<d-1?`<button type="button" class="st-pw-icon-btn st-pw-move-group-btn" data-group-name="${v(f.name)}" data-move-dir="down" title="下移分组"><i class="fa-solid fa-arrow-down"></i></button>`:""}
            <button type="button" class="st-pw-icon-btn st-pw-open-batch-group" data-group-name="${v(f.name)}" title="编辑分组（可设上级大类、改名、批量增减组员）">
              <i class="fa-solid fa-user-plus"></i>
            </button>
            <button type="button" class="st-pw-icon-btn st-pw-rename-group-btn" data-group-name="${v(f.name)}" title="编辑分组名称与所属上级大类">
              <i class="fa-solid fa-pen"></i>
            </button>
            <button type="button" class="st-pw-icon-btn st-pw-delete-group-btn" data-group-name="${v(f.name)}" title="删除分组">
              <i class="fa-solid fa-trash-can"></i>
            </button>`}
          </div>
        </div>
        ${T?ts("group",f.name,t):""}
        ${k?"":`<div class="st-pw-folder-body">${w.length?w.map(q=>Et(q,e,{currentGroupName:f.name})).join(""):`<div class="st-pw-muted-hint">组内暂无 User，${i?"在分组菜单里添加成员":"点右上角小人图标可批量勾选加入"}</div>`}</div>`}
      </div>
    `};if(c.startsWith("group:")){const f=s.find(S=>S.id===c);if(f){const S=E(f,{displayTitle:f.name,isSubfolder:!1,allowReorder:!1});S&&b.push(S)}}else if(c==="all"||c.startsWith("gparent:")){const f=Zt(s),S=c==="all"&&f.length>1;for(let y=0;y<f.length;y++){const x=f[y];if(c.startsWith("gparent:")&&c!==x.sectionId)continue;if(x.kind==="leaf"){const T=E(x.group,{displayTitle:x.group.name,isSubfolder:!1,idx:y,total:f.length,allowReorder:S});T&&b.push(T);continue}const d=x.directGroup?dt(x.directGroup.members.filter(T=>wt(T,r)),l):[],p=[],w=x.children.length>1;for(let T=0;T<x.children.length;T++){const q=x.children[T],N=E(q.group,{displayTitle:q.childName,isSubfolder:!0,idx:T,total:x.children.length,allowReorder:w});N&&p.push(N)}if(r&&d.length===0&&p.length===0)continue;const k=u&&(i||c!==x.sectionId)&&o.collapsedSections.has(x.sectionId);b.push(`
        <div class="st-pw-folder-section st-pw-parent-folder-section" data-section-id="${v(x.sectionId)}">
          <div class="st-pw-folder-header st-pw-parent-folder-header">
            <div class="st-pw-folder-title-wrap st-pw-folder-toggle" data-section-id="${v(x.sectionId)}">
              <i class="fa-solid fa-chevron-${k?"right":"down"} st-pw-folder-arrow"></i>
              <i class="fa-solid fa-folder${k?"":"-open"} st-pw-folder-icon"></i>
              <span class="st-pw-folder-name">${P(x.parentName)}</span>
              <span class="st-pw-folder-count">${x.uniqueCount}</span>
              <span class="st-pw-tiny-tag">${x.children.length}子组</span>
            </div>
            <div class="st-pw-folder-actions">
              ${i&&o.multiSelectMode?"":i?ve("分组操作："+x.parentName,`
                <button type="button" data-pw-share-group="${v(x.parentName)}" data-operation="export" data-parent="true"><i aria-hidden="true" class="fa-solid fa-file-export"></i><span>导出本组</span></button>
                <button type="button" class="st-pw-open-reorder"><i aria-hidden="true" class="fa-solid fa-arrows-up-down"></i><span>调整分组顺序</span></button>
                <button type="button" class="st-pw-open-reorder" data-order-parent="${v(x.parentName)}"><i aria-hidden="true" class="fa-solid fa-list-ol"></i><span>调整子组顺序</span></button>
                <button type="button" class="st-pw-move-parent-group-btn" data-parent-name="${v(x.parentName)}" data-move-dir="top"><i aria-hidden="true" class="fa-solid fa-angles-up"></i><span>置顶此大类</span></button>
                <button type="button" class="st-pw-add-subgroup-btn" data-parent-name="${v(x.parentName)}"><i aria-hidden="true" class="fa-solid fa-folder-plus"></i><span>新建子组</span></button>
                <button type="button" class="st-pw-rename-parent-group-btn" data-parent-name="${v(x.parentName)}"><i aria-hidden="true" class="fa-solid fa-pen"></i><span>编辑大类</span></button>
                <button type="button" class="st-pw-delete-parent-group-btn st-pw-danger" data-parent-name="${v(x.parentName)}"><i aria-hidden="true" class="fa-solid fa-trash-can"></i><span>删除大类</span></button>`):`
              ${S&&y>1?`<button type="button" class="st-pw-icon-btn st-pw-move-parent-group-btn" data-parent-name="${v(x.parentName)}" data-move-dir="top" title="置顶此大类"><i class="fa-solid fa-angles-up"></i></button>`:""}
              ${S&&y>0?`<button type="button" class="st-pw-icon-btn st-pw-move-parent-group-btn" data-parent-name="${v(x.parentName)}" data-move-dir="up" title="上移大类"><i class="fa-solid fa-arrow-up"></i></button>`:""}
              ${S&&y<f.length-1?`<button type="button" class="st-pw-icon-btn st-pw-move-parent-group-btn" data-parent-name="${v(x.parentName)}" data-move-dir="down" title="下移大类"><i class="fa-solid fa-arrow-down"></i></button>`:""}
              <button type="button" class="st-pw-icon-btn st-pw-add-subgroup-btn" data-parent-name="${v(x.parentName)}" title="在「${v(x.parentName)}」下新建子分组">
                <i class="fa-solid fa-folder-plus"></i>
              </button>
              <button type="button" class="st-pw-icon-btn st-pw-rename-parent-group-btn" data-parent-name="${v(x.parentName)}" title="编辑大类「${v(x.parentName)}」（改名 / 批量勾选已有分组并入或移出）">
                <i class="fa-solid fa-pen"></i>
              </button>
              <button type="button" class="st-pw-icon-btn st-pw-delete-parent-group-btn" data-parent-name="${v(x.parentName)}" title="删除大类「${v(x.parentName)}」及其子分组">
                <i class="fa-solid fa-trash-can"></i>
              </button>`}
            </div>
          </div>
          ${k?"":`
                ${d.length>0?`<div class="st-pw-folder-body">${d.map(T=>Et(T,e,{currentGroupName:x.parentName})).join("")}</div>`:""}
                <div class="st-pw-subfolders-wrap">${p.join("")}</div>
              `}
        </div>
      `)}}if(c==="all"||c==="ungrouped"){const f=dt(n.filter(S=>wt(S,r)),l);if(a.length===0&&s.length===0)return f.length?`<div class="st-pw-flat-list-body">${f.map(S=>Et(S,e)).join("")}</div>`:'<div class="st-pw-empty-state">无匹配人设</div>';if(f.length>0||c==="ungrouped"){const S=o.collapsedSections.has("ungrouped");b.push(`
        <div class="st-pw-folder-section" data-section-id="ungrouped">
          <div class="st-pw-folder-header">
            <div class="st-pw-folder-title-wrap st-pw-folder-toggle" data-section-id="ungrouped">
              <i class="fa-solid fa-chevron-${S?"right":"down"} st-pw-folder-arrow"></i>
              <span class="st-pw-folder-name st-pw-muted">未分组</span>
              <span class="st-pw-folder-count">${f.length}</span>
            </div>
            ${o.multiSelectMode&&!S&&f.length>0?'<div class="st-pw-folder-actions"><button type="button" class="st-pw-link-btn st-pw-multi-select-section" title="一键全选未分组人设">全选本组</button></div>':""}
          </div>
          ${S?"":`<div class="st-pw-folder-body">${f.map(y=>Et(y,e)).join("")}</div>`}
        </div>
      `)}}return b.length?b.join(""):'<div class="st-pw-empty-state">无匹配人设</div>'}function Ht({forceRight:t=!1,snapshot:e}={}){const a=X(),s=document.querySelector("#PersonaManagement .persona_management_left_column"),n=document.querySelector("#st_pw_inline_left_panel"),r=document.querySelector("#st_pw_native_persona_helper");if(!a.enhanceNativePersonaPanel){Ee(s),n?.remove(),r?.remove();return}const i=e??et(),l=i.find(I=>I.isActive)||null,c=ta(),m=te(),u=At()?.name||"",{characterGroups:b,customGroups:h,ungroupedMembers:$,sameNameBuckets:g}=Wt(i);if(o.activeFilter.startsWith("char:")&&!b.some(I=>I.id===o.activeFilter)&&(o.activeFilter="all"),o.activeFilter.startsWith("group:")&&!h.some(I=>I.id===o.activeFilter)&&(o.activeFilter="all"),o.activeFilter.startsWith("gparent:")){const I=o.activeFilter.slice(8);h.some(O=>ot(O.name).parent===I)||(o.activeFilter="all")}const C=l||i.find(I=>I.avatarId===o.selectedAvatarId)||i[0]||null;C&&!o.selectedAvatarId&&(o.selectedAvatarId=C.avatarId);const _=document.querySelector("#PersonaManagement"),A=document.querySelector("#PersonaManagement .persona_management_right_column");if(s){let I=n;if(I||(I=document.createElement("div"),I.id="st_pw_inline_left_panel",I.className="st-pw-inline-left-panel",s.insertBefore(I,s.firstChild)),xt(I),!(!t&&document.activeElement&&I.contains(document.activeElement)&&document.activeElement.tagName==="SELECT"))if(o.useRawNativeLeftList){Ee(s);const O=`
          <div class="st-pw-raw-mode-bar">
            <span class="st-pw-muted">当前为原生平铺列表</span>
            <button type="button" class="menu_button st-pw-mini-btn st-pw-toggle-raw-list-btn">
              <i class="fa-solid fa-folder-tree"></i> 切回分组接管视图
            </button>
          </div>
        `;(I.childElementCount===0||o.lastLeftRenderedHtml!==O)&&(o.lastLeftRenderedHtml=O,I.innerHTML=O,I.querySelector(".st-pw-toggle-raw-list-btn")?.addEventListener("click",()=>{o.useRawNativeLeftList=!1,Ht({forceRight:!0})}))}else{aa(s);const O=o.searchQuery.trim().toLowerCase(),H=document.activeElement&&document.activeElement.id==="st_pw_inline_search_input",Q=H?document.activeElement.selectionStart:null,yt=`
          ${Ya({mode:"inline",searchId:"st_pw_inline_search_input",charSelectId:"st_pw_inline_char_group_select",hostChars:m,currentCharName:u,settings:a,sameNameBuckets:g})}

          ${Ja(i,b,h,$)}
          ${Qa(a,m,u,c)}

          <div class="st-pw-persona-list st-pw-inline-persona-list is-view-${v(a.viewMode||"standard")}">
            ${da(i,C?.avatarId,b,h,$,O)}
          </div>
        `;if(I.childElementCount===0||yt!==o.lastLeftRenderedHtml){const rt=I.querySelector(".st-pw-inline-persona-list"),ct=rt?rt.scrollTop:o.savedInlineListScrollTop,M=_?_.scrollTop:0,Y=s?s.scrollTop:0,st=I.offsetHeight;if(st>0&&(I.style.minHeight=`${st}px`),o.lastLeftRenderedHtml=yt,I.innerHTML=yt,H){const it=I.querySelector("#st_pw_inline_search_input");it&&(it.focus({preventScroll:!0}),typeof Q=="number"&&it.setSelectionRange(Q,Q))}const J=I.querySelector("#st_pw_inline_search_input");Xt(J,it=>{o.searchQuery=it,o.savedInlineListScrollTop=0,ns(I,C,i)}),I.querySelector(".st-pw-inline-create-btn")?.addEventListener("click",()=>{document.querySelector("#create_dummy_persona")?.click()}),I.querySelector(".st-pw-inline-upload-btn")?.addEventListener("click",async()=>{await oa({targetAvatarId:""})}),I.querySelector(".st-pw-toggle-raw-list-btn")?.addEventListener("click",async()=>{o.useRawNativeLeftList=!0,Ht({forceRight:!0});try{await o.hostPersonasModule?.getUserAvatars?.(!0,bt())}catch{}}),Ue(I,C,i),os(I);const at=I.querySelector(".st-pw-inline-persona-list");at&&(at.scrollTop=ct,at.addEventListener("scroll",()=>{o.savedInlineListScrollTop=at.scrollTop},{passive:!0})),s&&(s.scrollTop=Y),_&&(_.scrollTop=M),requestAnimationFrame(()=>{I.style.minHeight="",at&&Math.abs(at.scrollTop-ct)>2&&(at.scrollTop=ct),_&&Math.abs(_.scrollTop-M)>2&&(_.scrollTop=M)})}}}const E=document.querySelector("#persona_controls")||document.querySelector("#persona_description_lorebook")||document.querySelector("#persona_description");if(!E||!C)return;let f=r;if(f||(f=document.createElement("div"),f.id="st_pw_native_persona_helper",f.className="st-pw-inline-right-workbench"),f.className="st-pw-inline-right-workbench",E.id==="persona_description"?f.nextElementSibling!==E&&E.insertAdjacentElement("beforebegin",f):f.previousElementSibling!==E&&E.insertAdjacentElement("afterend",f),!t&&document.activeElement&&f.contains(document.activeElement)&&(document.activeElement.tagName==="INPUT"||document.activeElement.tagName==="TEXTAREA"||document.activeElement.tagName==="SELECT")&&document.activeElement.type!=="checkbox")return;const S=C.meta,y=C.lorebook||"",x=u&&S.boundCharacters.some(I=>I.toLowerCase()===u.toLowerCase()),d=m.filter(I=>!S.boundCharacters.some(O=>O.toLowerCase()===I.name.toLowerCase())),p=Rt("right:binding"),w=Rt("right:worldbooks"),k=Rt("right:traits"),T=S.extraWorldbooks.filter(I=>I.enabled).length,q=S.traits.filter(I=>I.enabled).length,N=nt(S),U=`${N.length===0?"未分组":N.length===1?`组:${N[0]}`:`${N.length}组:${N[0]}+`} · 绑${S.boundCharacters.length}卡`,F=`
    <!-- 0. 使用足迹统计（聊过几个角色卡 · 几个聊天档 · 聊了多久） -->
    ${as(C)}

    <!-- 1. 分组、标签与角色分组绑定 -->
    <div class="st-pw-block ${p?"is-block-collapsed":""}">
      <div class="st-pw-block-header">
        ${Mt("right:binding","分组与绑定角色卡",U)}
        <div class="st-pw-inline-header-btns">
          ${!p&&u&&!x?`<button type="button" id="st_pw_bind_current_char_btn" class="menu_button st-pw-mini-btn" data-char="${v(u)}">+ 绑到当前角色「${P(u)}」</button>`:""}
          <button type="button" class="menu_button st-pw-mini-btn st-pw-open-weaver-btn" data-avatar-id="${v(C.avatarId)}" title="打开 AI 人设编织">AI 编织</button>
          <button type="button" class="menu_button st-pw-mini-btn st-pw-preview-active-prompt-btn">生效预览</button>
          <button type="button" class="menu_button st-pw-mini-btn st-pw-native-wardrobe-btn" title="在星港人设衣柜大工作台中打开">星港衣柜</button>
        </div>
      </div>

      ${p?"":`
            <div class="st-pw-detail-meta-inputs">
              <input type="text" id="st_pw_detail_tags" class="text_pole" placeholder="标签 (逗号分隔)" value="${v(S.tags.join(", "))}" />
            </div>

            ${ca(C,a)}

            ${es(C,d,u)}
          `}
    </div>

    <!-- 1.5 变体克隆 & 状态快照预设 -->
    ${ss(C)}

    <!-- 2. 世界书绑定（主世界书 + 附加世界书） -->
    <div class="st-pw-block ${w?"is-block-collapsed":""}">
      <div class="st-pw-block-header">
        ${Mt("right:worldbooks","世界书绑定",`${y?`主:${y}`:"未绑主书"}${T?` · +${T}书`:""}`)}
      </div>
      ${w?"":`
            <div class="st-pw-wb-bind-row">
              <span class="st-pw-field-label">主世界书</span>
              <select id="st_pw_primary_book_select" class="text_pole st-pw-flex-select">
                <option value="">— 未绑定 —</option>
                ${c.map(I=>`<option value="${v(I)}" ${y===I?"selected":""}>${P(I)}</option>`).join("")}
              </select>
              <button type="button" class="menu_button st-pw-mini-btn st-pw-act-popup-book" data-book="${v(y)}" ${y?"":"disabled"}>
                查看条目
              </button>
              <button type="button" class="menu_button st-pw-mini-btn st-pw-act-jump-book" data-book="${v(y)}" ${y?"":"disabled"}>
                跳转编辑器
              </button>
            </div>

            <div class="st-pw-wb-bind-row">
              <span class="st-pw-field-label">附加书</span>
              <select id="st_pw_add_extra_book_select" class="text_pole st-pw-flex-select">
                <option value="">添加额外关联世界书…</option>
                ${c.filter(I=>I!==y&&!S.extraWorldbooks.some(O=>O.name===I)).map(I=>`<option value="${v(I)}">${P(I)}</option>`).join("")}
              </select>
              <button type="button" id="st_pw_add_extra_book_btn" class="menu_button st-pw-mini-btn">添加</button>
            </div>

            ${S.extraWorldbooks.length>0?`
                  <div class="st-pw-compact-rows">
                    ${S.extraWorldbooks.map((I,O)=>`
                          <div class="st-pw-compact-row ${I.enabled?"":"is-disabled"}" data-idx="${O}">
                            <input type="checkbox" class="st-pw-toggle-extra-book" data-idx="${O}" ${I.enabled?"checked":""} />
                            <span class="st-pw-row-main-text">${P(I.name)}</span>
                            <button type="button" class="menu_button st-pw-mini-btn st-pw-act-popup-book" data-book="${v(I.name)}">条目</button>
                            <button type="button" class="menu_button st-pw-mini-btn st-pw-act-jump-book" data-book="${v(I.name)}">跳转</button>
                            <button type="button" class="st-pw-icon-btn st-pw-remove-extra-book" data-idx="${O}" title="移除"><i class="fa-solid fa-xmark"></i></button>
                          </div>
                        `).join("")}
                  </div>
                `:""}
          `}
    </div>

    <!-- 3. 随身设定 & 私密备注 -->
    <div class="st-pw-block ${k?"is-block-collapsed":""}">
      <div class="st-pw-block-header">
        ${Mt("right:traits",`随身设定 (${q}/${S.traits.length})`,`${q}/${S.traits.length} 启用${S.note?" · 有备注":""}`)}
        ${k?"":'<button type="button" id="st_pw_add_trait_btn" class="menu_button st-pw-mini-btn">+ 添加设定</button>'}
      </div>
      ${k?"":`
            ${S.traits.length===0?'<div class="st-pw-muted-hint">可添加随该 User 独立开关的补充设定片段（支持常驻或关键词触发）。</div>':`
                  <div class="st-pw-compact-rows">
                    ${S.traits.map((I,O)=>{const H=o.expandedTraitIdx===O,Q=I.triggerMode==="keyword";return`
                          <div class="st-pw-trait-row ${I.enabled?"":"is-disabled"}" data-idx="${O}">
                            <div class="st-pw-compact-row">
                              <input type="checkbox" class="st-pw-trait-enable" data-idx="${O}" ${I.enabled?"checked":""} />
                              <button type="button" class="st-pw-mode-tag ${Q?"is-keyword":"is-constant"} st-pw-trait-toggle-mode" data-idx="${O}" title="点击切换常驻 / 关键词">
                                <span class="st-pw-dot"></span>${Q?"关键词":"常驻"}
                              </button>
                              <span class="st-pw-row-main-text st-pw-trait-expand" data-idx="${O}">
                                ${P(I.title||`设定 #${O+1}`)}
                                ${Q&&I.keywords?`<small class="st-pw-muted"> (${P(I.keywords)})</small>`:""}
                              </span>
                              <button type="button" class="st-pw-icon-btn st-pw-trait-expand" data-idx="${O}">
                                <i class="fa-solid fa-chevron-${H?"up":"down"}"></i>
                              </button>
                              <button type="button" class="st-pw-icon-btn st-pw-trait-delete" data-idx="${O}" title="删除">
                                <i class="fa-solid fa-xmark"></i>
                              </button>
                            </div>
                            ${H?`
                                  <div class="st-pw-trait-editor">
                                    <div class="st-pw-form-grid">
                                      <input type="text" class="text_pole st-pw-trait-title" data-idx="${O}" placeholder="标题" value="${v(I.title)}" />
                                      <input type="text" class="text_pole st-pw-trait-keywords" data-idx="${O}" placeholder="触发关键词（逗号分隔，仅关键词模式生效）" value="${v(I.keywords||"")}" />
                                    </div>
                                    <textarea class="text_pole st-pw-trait-content" data-idx="${O}" rows="4" placeholder="设定内容…">${P(I.content||"")}</textarea>
                                  </div>
                                `:""}
                          </div>
                        `}).join("")}
                  </div>
                `}
            <div class="st-pw-inline-note-row">
              <input type="text" id="st_pw_private_note" class="text_pole" placeholder="私密备注（仅自己可见，不发给 AI）…" value="${v(S.note)}" />
            </div>
          `}
    </div>
  `;if(f.childElementCount>0&&F===o.lastRightRenderedHtml)return;const G=_?_.scrollTop:0,Z=A?A.scrollTop:0,B=f.offsetHeight;B>0&&(f.style.minHeight=`${B}px`),o.lastRightRenderedHtml=F,f.innerHTML=F,xt(f),f.querySelector(".st-pw-native-wardrobe-btn")?.addEventListener("click",()=>{const I=new CustomEvent("stm:open-starport-wardrobe",{cancelable:!0,detail:{avatarId:C.avatarId}});window.dispatchEvent(I)&&Me(C.avatarId)}),Ue(f,C,i),A&&(A.scrollTop=Z),_&&(_.scrollTop=G),requestAnimationFrame(()=>{f.style.minHeight="",_&&Math.abs(_.scrollTop-G)>2&&(_.scrollTop=G)})}function W(){Ae();const t=et(),e=t.find(r=>r.isActive),a=document.querySelector("#st_pw_drawer_active_user"),s=document.querySelector("#st_pw_drawer_primary_book"),n=document.querySelector("#st_pw_drawer_extra_summary");if(a){const r=e?nt(e.meta):[];a.textContent=e?`${e.name}${r.length?` (${r.join(" / ")})`:""}`:"未检测到"}if(s&&(s.textContent=e?.lorebook||"未绑定"),n){const r=e?e.meta.extraWorldbooks.filter(l=>l.enabled).length:0,i=e?e.meta.traits.filter(l=>l.enabled).length:0;n.textContent=`${r} 附加书 · ${i} 随身设定`}Ht({snapshot:t}),qt({snapshot:t})}function lr(t,{isBoundToChar:e=!1,isHighlighted:a=!1,showUnlinkBtn:s=!1,selectedAvatarId:n=""}={}){const r=t.meta.extraWorldbooks.filter(h=>h.enabled).length,i=t.meta.traits.filter(h=>h.enabled).length,l=Array.isArray(t.meta.presets)?t.meta.presets:[],c=kt(t.avatarId),m=c.charCount>0||c.chatCount>0||c.durationMs>0,u=Ct(t.avatarId),b=n&&n===t.avatarId;return`
    <div class="st-pw-persona-item st-pw-picker-card ${b?"is-selected":""} ${t.isActive?"is-active-user":""}" data-avatar-id="${v(t.avatarId)}">
      <img class="st-pw-item-avatar b-loaded loaded" src="${v(t.avatarUrl)}" data-real-src="${v(t.avatarUrl)}" data-no-lazy="1" data-loaded="true" data-avatar-id="${v(t.avatarId)}" data-fallback-src="${v(u)}" decoding="async" alt="" />
      <div class="st-pw-item-main">
        <div class="st-pw-item-title-line">
          <span class="st-pw-item-name">${P(t.name)}</span>
          ${xa(t.meta)}
          ${a?'<span class="st-pw-tiny-tag st-pw-used-tag" title="本聊天档内曾使用过此 User">本档曾用</span>':""}
          ${t.isActive?'<span class="st-pw-tiny-tag">当前</span>':""}
        </div>
        <div class="st-pw-item-sub-line">
          ${t.lorebook?`<span class="st-pw-item-book">${P(t.lorebook)}</span>`:'<span class="st-pw-muted">未绑书</span>'}
          ${r?`<span>+${r}书</span>`:""}
          ${i?`<span>· ${i}设定</span>`:""}
          ${m?`<span class="st-pw-usage-badge">· ${c.charCount}角/${c.chatCount}档/${Ge(c.durationMs)}</span>`:""}
          ${t.meta.note?`<span class="st-pw-muted">· ${P(t.meta.note)}</span>`:""}
        </div>
        ${l.length>0?`
              <div class="st-pw-picker-preset-row">
                ${l.map(h=>`
                      <button type="button" class="st-pw-picker-preset-pill ${t.meta.activePresetId===h.id?"is-active-preset":""}" data-avatar-id="${v(t.avatarId)}" data-preset-id="${v(h.id)}" title="选用此 User 并立即切换至状态快照「${v(h.name)}」">
                        <i class="fa-solid fa-bolt"></i> ${P(h.name)}
                      </button>
                    `).join("")}
              </div>
            `:""}
      </div>
      <div class="st-pw-item-actions">
        <button type="button" class="st-pw-fav-btn ${t.meta.favorite?"is-fav":""}" data-avatar-id="${v(t.avatarId)}" title="收藏">
          <i class="fa-${t.meta.favorite?"solid":"regular"} fa-star"></i>
        </button>
        ${s&&e?`
              <button type="button" class="st-pw-icon-btn st-pw-picker-unlink-one" data-avatar-id="${v(t.avatarId)}" title="从当前角色移出此绑定">
                <i class="fa-solid fa-link-slash"></i>
              </button>
            `:""}
        <button type="button" class="menu_button st-pw-mini-btn ${b?"st-pw-primary-btn":""} st-pw-picker-choose-btn" data-avatar-id="${v(t.avatarId)}">
          ${b?"✓ 已选":"选用"}
        </button>
      </div>
    </div>
  `}function pa(t,{title:e="选择本次聊天 User 人设",subtitle:a="",currentChar:s=null,connectedIds:n=[],highlightedIds:r=new Set,selectedAvatarId:i="",compactEmbed:l=!1,hasRemoveAllBtn:c=!1,onSelect:m=null,onKeepCurrent:u=null,onRemoveAll:b=null,onOpenWardrobe:h=null}={}){if(!t)return;const $=X(),g=String(s?.name||"").trim();let C="",_=!1,A=new Set(o.collapsedSections);const E=d=>{const p=new Set(n.filter(Boolean));if(g){const w=g.toLowerCase();for(const k of d)k.meta.boundCharacters.some(T=>T.toLowerCase()===w)&&p.add(k.avatarId)}return p},f=et();let S=E(f).size>0?"char_bound":"all";function y(){t.querySelectorAll(".st-pw-picker-folder-toggle").forEach(d=>{d.addEventListener("click",p=>{p.stopPropagation();const w=d.getAttribute("data-section-id");w&&(A.has(w)?A.delete(w):A.add(w),x())})}),t.querySelectorAll(".st-pw-fav-btn").forEach(d=>{d.addEventListener("click",p=>{p.stopPropagation();const w=d.getAttribute("data-avatar-id");if(!w)return;const k=lt(w);k.favorite=!k.favorite,R(),D(),x()})}),t.querySelectorAll(".st-pw-picker-unlink-one").forEach(d=>{d.addEventListener("click",async p=>{p.stopPropagation();const w=d.getAttribute("data-avatar-id");!w||!g||(await ae(w,g),x())})}),t.querySelectorAll(".st-pw-picker-preset-pill").forEach(d=>{d.addEventListener("click",async p=>{p.stopPropagation();const w=d.getAttribute("data-avatar-id"),k=d.getAttribute("data-preset-id")||"";w&&await m?.({avatarId:w,presetId:k,autoBind:_})})}),t.querySelectorAll(".st-pw-picker-card").forEach(d=>{d.addEventListener("click",async p=>{if(p.target.closest(".st-pw-fav-btn")||p.target.closest(".st-pw-picker-unlink-one")||p.target.closest(".st-pw-picker-preset-pill"))return;p.stopPropagation();const w=d.getAttribute("data-avatar-id");w&&await m?.({avatarId:w,presetId:"",autoBind:_})})})}function x(d=!1){const p=et(),w=p.find(M=>M.isActive)||null,k=E(p),{customGroups:T}=Wt(p),q=$.sortBy||"default",N=$.viewMode||"standard",U=C.trim().toLowerCase(),F=Zt(T);S==="char_bound"&&k.size===0&&(S="all"),S.startsWith("group:")&&!T.some(M=>M.id===S)&&(S=k.size>0?"char_bound":"all"),S.startsWith("gparent:")&&!F.some(M=>M.kind==="parent"&&M.sectionId===S)&&(S=k.size>0?"char_bound":"all");const G=document.activeElement&&t.contains(document.activeElement)&&document.activeElement.classList.contains("st-pw-picker-search"),Z=G?document.activeElement.selectionStart:null,B=t.querySelector(".st-pw-picker-list"),I=B?B.scrollTop:0;let O="";const H=M=>lr(M,{isBoundToChar:k.has(M.avatarId),isHighlighted:r.has(M.avatarId),showUnlinkBtn:!!g,selectedAvatarId:i});if(S==="char_bound"){const M=dt(p.filter(Y=>k.has(Y.avatarId)&&wt(Y,U)),q);O=M.length?`<div class="st-pw-flat-list-body">${M.map(H).join("")}</div>`:'<div class="st-pw-empty-state">无匹配的绑定人设，可切换上方「全部」或分组标签选用其他 User</div>'}else if(S==="fav"){const M=dt(p.filter(Y=>Y.meta.favorite&&wt(Y,U)),q);O=M.length?`<div class="st-pw-flat-list-body">${M.map(H).join("")}</div>`:'<div class="st-pw-empty-state">暂无收藏的 User</div>'}else if(S==="chatted"){const M=dt(p.filter(Y=>{const st=kt(Y.avatarId);return(st.chatCount>0||st.durationMs>0)&&wt(Y,U)}),q);O=M.length?`<div class="st-pw-flat-list-body">${M.map(H).join("")}</div>`:'<div class="st-pw-empty-state">暂无有聊天记录的 User</div>'}else if(S.startsWith("gparent:")){const M=S.slice(8),Y=dt(p.filter(st=>nt(st.meta).some(J=>ot(J).parent===M)&&wt(st,U)),q);O=Y.length?`<div class="st-pw-flat-list-body">${Y.map(H).join("")}</div>`:'<div class="st-pw-empty-state">该大类下无匹配 User</div>'}else if(S.startsWith("group:")){const M=T.find(st=>st.id===S),Y=dt((M?M.members:[]).filter(st=>wt(st,U)),q);O=Y.length?`<div class="st-pw-flat-list-body">${Y.map(H).join("")}</div>`:'<div class="st-pw-empty-state">该分组下无匹配 User</div>'}else if(!U&&T.length>0){const M=[];if(k.size>0&&g){const J=`picker_char:${g}`,at=A.has(J),it=dt(p.filter(pt=>k.has(pt.avatarId)),q);M.push(`
            <div class="st-pw-folder-section" data-section-id="${v(J)}">
              <div class="st-pw-folder-header">
                <div class="st-pw-folder-title-wrap st-pw-picker-folder-toggle" data-section-id="${v(J)}">
                  <i class="fa-solid fa-chevron-${at?"right":"down"} st-pw-folder-arrow"></i>
                  <i class="fa-solid fa-user-tag st-pw-folder-icon"></i>
                  <span class="st-pw-folder-name">${P(g)}（当前角色绑定）</span>
                  <span class="st-pw-folder-count">${it.length}</span>
                </div>
              </div>
              ${at?"":`<div class="st-pw-folder-body">${it.map(H).join("")}</div>`}
            </div>
          `)}for(const J of F)if(J.kind==="leaf"){const at=J.group,it=A.has(at.id),pt=dt(at.members,q);if(pt.length===0)continue;M.push(`
              <div class="st-pw-folder-section" data-section-id="${v(at.id)}">
                <div class="st-pw-folder-header">
                  <div class="st-pw-folder-title-wrap st-pw-picker-folder-toggle" data-section-id="${v(at.id)}">
                    <i class="fa-solid fa-chevron-${it?"right":"down"} st-pw-folder-arrow"></i>
                    <i class="fa-${at.isSameNameGroup?"solid fa-user-group":"regular fa-folder"} st-pw-folder-icon"></i>
                    <span class="st-pw-folder-name">${P(at.name)}</span>
                    <span class="st-pw-folder-count">${pt.length}</span>
                    ${at.isSameNameGroup?'<span class="st-pw-tiny-tag st-pw-samename-tag">同名</span>':""}
                  </div>
                </div>
                ${it?"":`<div class="st-pw-folder-body">${pt.map(H).join("")}</div>`}
              </div>
            `)}else{if(J.uniqueCount===0)continue;const at=A.has(J.sectionId),it=J.directGroup?dt(J.directGroup.members,q):[],pt=J.children.map($t=>{const Bt=dt($t.group.members,q);if(Bt.length===0)return"";const Kt=A.has($t.group.id);return`
                  <div class="st-pw-folder-section st-pw-subfolder-section" data-section-id="${v($t.group.id)}">
                    <div class="st-pw-folder-header">
                      <div class="st-pw-folder-title-wrap st-pw-picker-folder-toggle" data-section-id="${v($t.group.id)}">
                        <i class="fa-solid fa-chevron-${Kt?"right":"down"} st-pw-folder-arrow"></i>
                        <i class="fa-solid fa-folder-tree st-pw-folder-icon"></i>
                        <span class="st-pw-folder-name">${P($t.childName)}</span>
                        <span class="st-pw-folder-count">${Bt.length}</span>
                      </div>
                    </div>
                    ${Kt?"":`<div class="st-pw-folder-body">${Bt.map(H).join("")}</div>`}
                  </div>
                `}).filter(Boolean).join("");M.push(`
              <div class="st-pw-folder-section st-pw-parent-folder-section" data-section-id="${v(J.sectionId)}">
                <div class="st-pw-folder-header st-pw-parent-folder-header">
                  <div class="st-pw-folder-title-wrap st-pw-picker-folder-toggle" data-section-id="${v(J.sectionId)}">
                    <i class="fa-solid fa-chevron-${at?"right":"down"} st-pw-folder-arrow"></i>
                    <i class="fa-solid fa-folder${at?"":"-open"} st-pw-folder-icon"></i>
                    <span class="st-pw-folder-name">${P(J.parentName)}</span>
                    <span class="st-pw-folder-count">${J.uniqueCount}</span>
                    <span class="st-pw-tiny-tag">${J.children.length}子组</span>
                  </div>
                </div>
                ${at?"":`
                      ${it.length?`<div class="st-pw-folder-body">${it.map(H).join("")}</div>`:""}
                      <div class="st-pw-subfolders-wrap">${pt}</div>
                    `}
              </div>
            `)}const Y=new Set(T.flatMap(J=>J.members.map(at=>at.avatarId))),st=dt(p.filter(J=>!Y.has(J.avatarId)&&!k.has(J.avatarId)),q);if(st.length>0){const J=A.has("picker_ungrouped");M.push(`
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
          `)}O=M.length?M.join(""):'<div class="st-pw-empty-state">暂无人设</div>'}else{const M=dt(p.filter(Y=>wt(Y,U)),q);O=M.length?`<div class="st-pw-flat-list-body">${M.map(H).join("")}</div>`:'<div class="st-pw-empty-state">无匹配人设</div>'}if(d&&B){B.innerHTML=O,B.scrollTop=0,y();return}const Q=p.filter(M=>M.meta.favorite).length,yt=p.filter(M=>{const Y=kt(M.avatarId);return Y.chatCount>0||Y.durationMs>0}).length;if(t.innerHTML=`
      <div class="st-pw-picker-wrap ${l?"is-compact-embed":""}">
        ${l?"":`
              <div class="st-pw-picker-header">
                <div class="st-pw-picker-title-group">
                  ${s?.avatarUrl?`<img class="st-pw-picker-char-avatar" src="${v(s.avatarUrl)}" alt="" onerror="this.style.display='none'" />`:'<i class="fa-solid fa-masks-theater st-pw-picker-icon"></i>'}
                  <div class="st-pw-picker-titles">
                    <div class="st-pw-picker-main-title">${P(e)}</div>
                    <div class="st-pw-picker-sub-title">
                      ${a?`${P(a)} · `:""}当前使用：<strong>${P(w?.name||"无")}</strong>
                    </div>
                  </div>
                </div>
              </div>
            `}

        <div class="st-pw-picker-toolbar">
          <input type="text" class="text_pole st-pw-picker-search st-pw-themed-search" placeholder="搜索 User、分组、标签、世界书…" value="${v(C)}" autocomplete="off" />
          <select class="text_pole st-pw-sort-select st-pw-picker-sort" title="排序方式">
            <option value="default" ${q==="default"?"selected":""}>排序：默认</option>
            <option value="recent" ${q==="recent"?"selected":""}>排序：最近使用</option>
            <option value="duration" ${q==="duration"?"selected":""}>排序：聊天时长</option>
            <option value="chats" ${q==="chats"?"selected":""}>排序：聊天档数</option>
            <option value="fav" ${q==="fav"?"selected":""}>排序：收藏优先</option>
            <option value="name" ${q==="name"?"selected":""}>排序：名称 A-Z</option>
          </select>
          <div class="st-pw-view-seg" role="group" aria-label="视图切换">
            <button type="button" class="st-pw-view-seg-btn ${N==="standard"?"active":""}" data-view-mode="standard" title="标准双行视图"><i class="fa-solid fa-bars"></i></button>
            <button type="button" class="st-pw-view-seg-btn ${N==="compact"?"active":""}" data-view-mode="compact" title="紧凑单行视图"><i class="fa-solid fa-grip-lines"></i></button>
            <button type="button" class="st-pw-view-seg-btn ${N==="grid"?"active":""}" data-view-mode="grid" title="头像宫格视图"><i class="fa-solid fa-border-all"></i></button>
          </div>
        </div>

        <div class="st-pw-group-tabs st-pw-picker-tabs">
          ${k.size>0?`
                <button type="button" class="st-pw-filter-pill ${S==="char_bound"?"active":""}" data-picker-tab="char_bound">
                  <i class="fa-solid fa-star"></i> 当前角色绑定 (${k.size})
                </button>
              `:""}
          <button type="button" class="st-pw-filter-pill ${S==="all"?"active":""}" data-picker-tab="all">
            全部 (${p.length})
          </button>
          ${yt>0?`<button type="button" class="st-pw-filter-pill ${S==="chatted"?"active":""}" data-picker-tab="chatted">已聊过 (${yt})</button>`:""}
          ${Q>0?`<button type="button" class="st-pw-filter-pill ${S==="fav"?"active":""}" data-picker-tab="fav">收藏 (${Q})</button>`:""}
          ${F.length<=3&&T.length<=4?F.map(M=>M.kind==="parent"?`
                        <button type="button" class="st-pw-filter-pill ${S===M.sectionId?"active":""}" data-picker-tab="${v(M.sectionId)}">
                          <i class="fa-solid fa-folder-open"></i> ${P(M.parentName)} (${M.uniqueCount})
                        </button>
                      `:`
                        <button type="button" class="st-pw-filter-pill ${S===M.group.id?"active":""}" data-picker-tab="${v(M.group.id)}">
                          ${P(M.group.name)} (${M.group.members.length})
                        </button>
                      `).join(""):`
                <select class="text_pole st-pw-char-filter-select st-pw-picker-group-select ${S.startsWith("group:")||S.startsWith("gparent:")?"is-active-select":""}">
                  <option value="all">按分组筛选 (${T.length})…</option>
                  ${F.map(M=>{if(M.kind==="leaf")return`<option value="${v(M.group.id)}" ${S===M.group.id?"selected":""}>📁 ${P(M.group.name)} (${M.group.members.length})</option>`;const Y=`<option value="${v(M.sectionId)}" ${S===M.sectionId?"selected":""}>📁 ${P(M.parentName)} · 全部 (${M.uniqueCount})</option>`,st=M.children.map(J=>`<option value="${v(J.group.id)}" ${S===J.group.id?"selected":""}>　├ 📂 ${P(J.childName)} (${J.group.members.length})</option>`).join("");return Y+st}).join("")}
                </select>
              `}
        </div>

        <div class="st-pw-persona-list st-pw-picker-list is-view-${v(N)}">
          ${O}
        </div>

        <div class="st-pw-picker-footer">
          <div class="st-pw-picker-footer-left">
            ${g?`
                  <label class="st-pw-picker-bind-chk" title="勾选后，若从「全部」或其他分组选用了尚未绑定此角色的 User，会自动将其加入「${v(g)}」的角色组">
                    <input type="checkbox" class="st-pw-picker-auto-bind" ${_?"checked":""} />
                    <span>顺便绑到「${P(g)}」</span>
                  </label>
                `:""}
          </div>
          ${l?"":`
                <div class="st-pw-picker-footer-btns">
                  ${c&&k.size>0?'<button type="button" class="menu_button st-pw-mini-btn st-pw-picker-remove-all-btn">清空此卡绑定</button>':""}
                  <button type="button" class="menu_button st-pw-mini-btn st-pw-picker-open-wardrobe-btn">
                    <i class="fa-solid fa-id-card-clip"></i> 打开人设管理
                  </button>
                  <button type="button" class="menu_button st-pw-mini-btn st-pw-primary-btn st-pw-picker-keep-btn">
                    保持当前 (${P(w?.name||"不切换")})
                  </button>
                </div>
              `}
        </div>
      </div>
    `,xt(t),G){const M=t.querySelector(".st-pw-picker-search");M&&(M.focus({preventScroll:!0}),typeof Z=="number"&&M.setSelectionRange(Z,Z))}const rt=t.querySelector(".st-pw-picker-list");rt&&I>0&&(rt.scrollTop=I);const ct=t.querySelector(".st-pw-picker-search");ct?.addEventListener("keydown",M=>{M.key==="Enter"&&(M.preventDefault(),M.stopPropagation())}),Xt(ct,M=>{C=M,x(!0)}),t.querySelector(".st-pw-picker-sort")?.addEventListener("change",M=>{$.sortBy=M.target.value||"default",M.target.blur?.(),R(),D(),x()}),t.querySelectorAll(".st-pw-view-seg-btn[data-view-mode]").forEach(M=>{M.addEventListener("click",Y=>{Y.stopPropagation(),$.viewMode=M.getAttribute("data-view-mode")||"standard",R(),D(),x()})}),t.querySelectorAll("[data-picker-tab]").forEach(M=>{M.addEventListener("click",Y=>{Y.stopPropagation(),S=M.getAttribute("data-picker-tab")||"all",x()})}),t.querySelector(".st-pw-picker-group-select")?.addEventListener("change",M=>{S=M.target.value||"all",M.target.blur?.(),x()}),t.querySelector(".st-pw-picker-auto-bind")?.addEventListener("change",M=>{_=!!M.target.checked}),y(),t.querySelector(".st-pw-picker-keep-btn")?.addEventListener("click",M=>{M.stopPropagation(),u?.()}),t.querySelector(".st-pw-picker-remove-all-btn")?.addEventListener("click",M=>{M.stopPropagation(),b?.()}),t.querySelector(".st-pw-picker-open-wardrobe-btn")?.addEventListener("click",M=>{M.stopPropagation(),h?.()})}x()}async function $e({avatarId:t,presetId:e="",autoBind:a=!1,charName:s="",lockToChatIfEnabled:n=!0}={}){if(t){if(await gt(),a&&s&&await Tt(t,s,{skipRefresh:!0}),await fe(t,{allowChatAutoLock:n,skipRefresh:!0}),e){const r=et().find(i=>i.avatarId===t);r&&await Te(r,e,{skipRefresh:!0})}if(n)try{const r=K();typeof o.hostPersonasModule?.lockPersona=="function"?await o.hostPersonasModule.lockPersona("chat"):typeof o.hostPersonasModule?.setPersonaLockState=="function"?await o.hostPersonasModule.setPersonaLockState(!0,"chat"):r.chatMetadata&&typeof r.chatMetadata=="object"&&(r.chatMetadata.persona=t,r.saveMetadataDebounced?.()),r.chatMetadata&&typeof r.chatMetadata=="object"&&!r.chatMetadata.persona&&(r.chatMetadata.persona=t,r.saveMetadataDebounced?.())}catch{}D(),W()}}function _e(t){let e=null,a,s=!1;try{e=K().powerUserSettings||globalThis.power_user,e&&e.default_persona&&(a=e.default_persona,s=!0,e.default_persona=null)}catch{}const n=()=>{s&&e&&!e.default_persona&&(e.default_persona=a)};try{const i=(K()?.Popup||o.hostPopupModule?.Popup)?.util?.popups?.find(l=>l?.dlg===t);if(i&&typeof i.complete=="function"){Promise.resolve(i.complete(null)).finally(()=>{setTimeout(n,35)});return}}catch{}const r=t.querySelector(".popup-button-ok");if(r)r.click();else try{t.close?.()}catch{}setTimeout(n,35)}function cr(t){if(!(t instanceof HTMLElement)||t.dataset.stPwTaken==="1"||!X().takeoverChatPersonaSelector)return;const e=t.querySelector(".popup-content"),a=e?.querySelector(".persona-list.avatars_inline");if(!e||!a)return;t.dataset.stPwTaken="1";const s=new Map,n=new Set;if(a.querySelectorAll('.avatar[data-type="persona"][data-pid]').forEach(u=>{const b=String(u.getAttribute("data-pid")||"").trim();b&&(s.set(b,u),u.classList.contains("is_active")&&n.add(b))}),o.pendingNewChatPersonaChoice&&o.pendingNewChatPersonaChoice.confirmed&&o.pendingNewChatPersonaChoice.suppressPopupUntil>Date.now()){const u=o.pendingNewChatPersonaChoice;u.consumedByPopup=!0,o.pendingNewChatPersonaChoice=null,t.style.display="none",t.style.opacity="0",t.style.pointerEvents="none",setTimeout(async()=>{u.autoBind&&u.charName&&await Tt(u.avatarId,u.charName,{skipRefresh:!0});const b=s.get(u.avatarId);b?(b.click(),setTimeout(async()=>{if(lt(u.avatarId).lastUsedAt=Date.now(),u.presetId&&!u.appliedFallback){const h=et().find($=>$.avatarId===u.avatarId);h&&await Te(h,u.presetId,{skipRefresh:!0})}R(),W()},50)):(_e(t),u.appliedFallback||setTimeout(async()=>{await $e({avatarId:u.avatarId,presetId:u.presetId,autoBind:!1,charName:u.charName,lockToChatIfEnabled:!0})},40))},0);return}const r=At(),i=t.querySelector('.popup-controls .popup-button-custom[data-result="2"]'),l=e.querySelector("h3")?.textContent?.trim()||"";t.classList.add("st-pw-chat-picker-dialog"),Array.from(e.children).forEach(u=>{u instanceof HTMLElement&&(u.style.display="none")});const c=document.createElement("div");c.className="st-pw-chat-picker-host",c.addEventListener("mousedown",u=>u.stopPropagation()),c.addEventListener("touchstart",u=>u.stopPropagation(),{passive:!0}),e.appendChild(c);const m=r?.name?`为「${r.name}」选择聊天 User`:l||"选择聊天 User 人设";pa(c,{title:m,subtitle:s.size>0?`已关联 ${s.size} 套人设，也可切到全部分组任选`:"",currentChar:r,connectedIds:[...s.keys()],highlightedIds:n,hasRemoveAllBtn:!!i,onSelect:async({avatarId:u,presetId:b,autoBind:h})=>{h&&r?.name&&await Tt(u,r.name,{skipRefresh:!0});const $=s.get(u);$?($.click(),setTimeout(async()=>{try{if(lt(u).lastUsedAt=Date.now(),b){const g=et().find(C=>C.avatarId===u);g&&await Te(g,b,{skipRefresh:!0})}R(),W()}catch{}},60)):(_e(t),setTimeout(async()=>{await $e({avatarId:u,presetId:b,autoBind:!1,charName:r?.name||"",lockToChatIfEnabled:!0})},40))},onKeepCurrent:()=>{_e(t)},onRemoveAll:async()=>{if(r?.name){const u=r.name.toLowerCase();for(const b of et())b.meta.boundCharacters.some(h=>h.toLowerCase()===u)&&(b.meta.boundCharacters=b.meta.boundCharacters.filter(h=>h.toLowerCase()!==u));R(),D()}i?i.click():_e(t),setTimeout(()=>W(),50)},onOpenWardrobe:()=>{_e(t),setTimeout(()=>se(),40)}})}function dr(t){if(!(t instanceof HTMLElement)||t.dataset.stPwNewChatEnhanced==="1"||!X().takeoverChatPersonaSelector)return;const e=t.querySelector("#del_chat_checkbox"),a=t.querySelector(".popup-content");if(!e||!a)return;t.dataset.stPwNewChatEnhanced="1",o.pendingNewChatPersonaChoice=null;const s=At();let n=!1,r="",i="",l=!1;const c=document.createElement("div");c.className="st-pw-newchat-inline-box",c.addEventListener("mousedown",u=>u.stopPropagation()),c.addEventListener("touchstart",u=>u.stopPropagation(),{passive:!0}),a.appendChild(c),t.querySelector(".popup-button-ok")?.addEventListener("click",()=>{r&&(o.pendingNewChatPersonaChoice={avatarId:r,presetId:i,autoBind:l,charName:s?.name||"",confirmed:!0,consumedByPopup:!1,appliedFallback:!1,suppressPopupUntil:Date.now()+5e3})},!0),t.querySelector(".popup-button-cancel")?.addEventListener("click",()=>{o.pendingNewChatPersonaChoice=null}),t.addEventListener("cancel",()=>{o.pendingNewChatPersonaChoice=null});function m(){const u=et(),b=u.find(C=>C.isActive)||u[0]||null,h=r&&u.find(C=>C.avatarId===r)||b,$=i&&h?(h.meta?.presets||[]).find(C=>C.id===i):null,g=s?.name?u.filter(C=>C.meta.boundCharacters.some(_=>_.toLowerCase()===s.name.toLowerCase())).length:0;if(t.classList.toggle("st-pw-newchat-expanded-dialog",n),c.innerHTML=`
      <div class="st-pw-newchat-bar ${r?"has-explicit-choice":""}">
        <div class="st-pw-newchat-cur">
          ${h?`<img class="st-pw-newchat-avatar b-loaded loaded" src="${v(h.avatarUrl)}" data-avatar-id="${v(h.avatarId)}" data-fallback-src="${v(Ct(h.avatarId))}" alt="" />`:""}
          <div class="st-pw-newchat-info">
            <div class="st-pw-newchat-label">
              ${r?"已选新档 User：":"新聊天 User："}<strong>${P(h?.name||"默认")}</strong>
              ${$?`<span class="st-pw-tiny-tag">⚡ ${P($.name)}</span>`:""}
            </div>
            <div class="st-pw-newchat-sub">
              ${!r&&g>=2?`该角色绑有 ${g} 套人设（点确定后将弹出人设选择，也可在此提前选定）`:h?.lorebook?`主世界书：${P(h.lorebook)}`:"可点右侧按分组切换新档人设"}
            </div>
          </div>
        </div>
        <button type="button" class="menu_button st-pw-mini-btn st-pw-newchat-toggle-btn">
          <i class="fa-solid fa-id-card-clip"></i> ${n?"收起列表 ▴":"按分组选人设 ▾"}
        </button>
      </div>
      ${n?'<div class="st-pw-newchat-picker-mount"></div>':""}
    `,xt(c),c.querySelector(".st-pw-newchat-toggle-btn")?.addEventListener("click",C=>{C.stopPropagation(),n=!n,m()}),n){const C=c.querySelector(".st-pw-newchat-picker-mount");pa(C,{currentChar:s,selectedAvatarId:r||b?.avatarId||"",compactEmbed:!0,onSelect:async({avatarId:_,presetId:A,autoBind:E})=>{r=_,i=A||"",l=!!E,n=!1,m()}})}}m()}function pr(t,e=[]){let a=document.querySelector("#st_pw_chat_picker_modal");a||(a=document.createElement("div"),a.id="st_pw_chat_picker_modal",a.className="st-pw-modal-backdrop",document.body.appendChild(a)),Ne(a),Vt(a),a.classList.remove("st-pw-hidden"),a.innerHTML=`
    <div class="st-pw-wb-dialog st-pw-standalone-picker-dialog" role="dialog" aria-modal="true">
      <div class="st-pw-chat-picker-host"></div>
    </div>
  `;const s=a.querySelector(".st-pw-chat-picker-host");pa(s,{title:t?.name?`为「${t.name}」选择本次聊天 User`:"选择聊天 User 人设",subtitle:e.length>0?`检测到 ${e.length} 套关联人设`:"",currentChar:t,connectedIds:e.map(n=>n.avatarId),onSelect:async({avatarId:n,presetId:r,autoBind:i})=>{a.classList.add("st-pw-hidden"),await $e({avatarId:n,presetId:r,autoBind:i,charName:t?.name||"",lockToChatIfEnabled:!0})},onKeepCurrent:()=>{a.classList.add("st-pw-hidden")},onOpenWardrobe:()=>{a.classList.add("st-pw-hidden"),se()}})}function is(t){t instanceof HTMLElement&&t.matches?.("dialog.popup")&&(t.querySelector(".persona-list.avatars_inline")?cr(t):t.querySelector("#del_chat_checkbox")&&dr(t))}function ur(){if(o.popupObserver||typeof MutationObserver!="function"||!document.body)return;try{document.querySelectorAll("dialog.popup").forEach(e=>is(e))}catch{}const t=new MutationObserver(e=>{for(const a of e)for(const s of a.addedNodes||[])s instanceof HTMLElement&&is(s)});try{t.observe(document.body,{childList:!0}),o.popupObserver=t,o.disposers.push(()=>{t.disconnect(),o.popupObserver=null})}catch{}}function mr(){Gt(),W();const t=X();if(o.pendingNewChatPersonaChoice&&o.pendingNewChatPersonaChoice.confirmed&&o.pendingNewChatPersonaChoice.suppressPopupUntil>Date.now()){const e=o.pendingNewChatPersonaChoice;setTimeout(async()=>{e.consumedByPopup||e.appliedFallback||(e.appliedFallback=!0,await $e({avatarId:e.avatarId,presetId:e.presetId,autoBind:e.autoBind,charName:e.charName,lockToChatIfEnabled:!0}))},320);return}try{const e=At();if(!e?.name)return;const a=et().filter(s=>s.meta.boundCharacters.some(n=>n.toLowerCase()===e.name.toLowerCase()));if(typeof o.hostPersonasModule?.setCharacterDedicatedPersonaEntries=="function"&&a.length>=1){const s=K();if(a.length>=2&&e.avatar){const l=(s.characters||[]).find(c=>c?.avatar===e.avatar);l&&he(l).length>0&&o.hostPersonasModule.setCharacterDedicatedPersonaEntries(e.avatar,[],{restoreRemovedToGlobal:!0}).catch(()=>{})}const n=(Array.isArray(s.chat)?s.chat:[]).some(l=>l?.is_user),r=!!s.chatMetadata?.persona,i=`${e.avatar||e.name}::${s.chatId||""}`;if(!n&&!r&&o.lastLukerPromptedChatKey!==i){if(a.length>=2&&t.takeoverChatPersonaSelector){o.lastLukerPromptedChatKey=i,setTimeout(()=>{document.querySelector("dialog.st-pw-chat-picker-dialog[open]")||pr(e,a)},90);return}if(a.length===1&&t.autoSwitchOnCharacterChat){o.lastLukerPromptedChatKey=i,setTimeout(()=>{$e({avatarId:a[0].avatarId,charName:e.name,lockToChatIfEnabled:!0})},90);return}}}if(!t.autoSwitchOnCharacterChat)return;if(a.length>0&&!a.some(s=>s.isActive)){const s=a.map(n=>n.name).join(" / ");globalThis.toastr?.info?.(`当前角色「${e.name}」组内有 ${a.length} 套人设：${s}`)}}catch{}}function br(){try{const t=K(),{SlashCommandParser:e,SlashCommand:a,SlashCommandArgument:s,ARGUMENT_TYPE:n}=t;if(!e?.addCommandObject||!a?.fromProps||e.commands?.pwardrobe)return;e.addCommandObject(a.fromProps({name:"pwardrobe",aliases:["userwardrobe"],callback:async(r,i)=>{const l=String(i??"").trim();if(!l)return se(),"";const c=et().find(m=>m.name.toLowerCase()===l.toLowerCase()||m.avatarId.toLowerCase()===l.toLowerCase());return c?(await fe(c.avatarId),c.name):(se(),"")},unnamedArgumentList:s?.fromProps?[s.fromProps({description:"User 名字（留空打开管理面板）",typeList:n?.STRING?[n.STRING]:["string"],isRequired:!1})]:[],helpString:"<div>打开 User 人设管理，或直接按名字切换当前 User。</div>"}))}catch(t){console.warn(`[${tt}] 注册斜杠命令跳过:`,t)}}async function ls(t){const e=String(t||"").trim();if(!e)return;const a=[`User Avatars/${encodeURIComponent(e)}`];try{const s=K();typeof s.getThumbnailUrl=="function"&&!o.personaThumbnailUnsupported&&a.push(s.getThumbnailUrl("persona",e))}catch{}await Promise.all(a.map(s=>fetch(s,{cache:"reload"}).catch(()=>{})))}function hr(){const t="__TAURITAVERN_HANDLE_BACK__";if(globalThis[t]?._stPwWrapped||!He()&&typeof globalThis[t]!="function")return;const e=typeof globalThis[t]=="function"?globalThis[t]:null,a=()=>Ca()?e?!!e():!1:Va()?!0:e?!!e():!1;a._stPwWrapped=!0,a._stPwPrev=e,globalThis[t]=a,o.disposers.push(()=>{globalThis[t]===a&&(e?globalThis[t]=e:delete globalThis[t])})}async function cs(){try{const t=K(),e=typeof t.getRequestHeaders=="function"?t.getRequestHeaders():{},a=await fetch("/api/extensions/discover",{method:"GET",headers:e});if(!a.ok)return{found:!1,isGlobal:!1};const s=await a.json();if(!Array.isArray(s))return{found:!1,isGlobal:!1};const n=s.find(r=>r?.name===Sa||String(r?.name||"").endsWith(`/${tt}`));return{found:!!n,isGlobal:n?.type==="global"}}catch{return{found:!1,isGlobal:!1}}}async function wr({manual:t=!1}={}){if(o.isCheckingUpdate||o.isUpdatingExtension)return!1;if(!t){if(!X().autoCheckUpdate)return!1;try{globalThis.sessionStorage?.getItem(le)==="1"&&(o.updateAvailable=!0,D(),W());const s=Number(globalThis.sessionStorage?.getItem(We)||0);if(s>0&&Date.now()-s<xs)return o.updateAvailable}catch{}}o.isCheckingUpdate=!0,t&&(D(),W());const e=typeof AbortController<"u"?new AbortController:null,a=e?setTimeout(()=>e.abort(),12e3):null;try{const s=await cs();o.updateScopeGlobal=s.isGlobal;const n=K(),r=typeof n.getRequestHeaders=="function"?n.getRequestHeaders():{"Content-Type":"application/json"},i=await fetch("/api/extensions/version",{method:"POST",headers:r,body:JSON.stringify({extensionName:tt,global:s.isGlobal}),...e?{signal:e.signal}:{}});if(!i.ok)return t&&globalThis.toastr?.warning?.("无法连接更新检查接口，请确认酒馆网络通畅或在扩展管理中查看"),!1;const l=await i.json();try{globalThis.sessionStorage?.setItem(We,String(Date.now()))}catch{}if(!l?.remoteUrl){o.updateAvailable=!1;try{globalThis.sessionStorage?.removeItem(le)}catch{}return t&&globalThis.toastr?.info?.("当前为本地文件夹拷贝安装（未绑定 Git 仓库），如需在线一键更新建议通过仓库链接安装"),!1}if(l.isUpToDate===!1){o.updateAvailable=!0,t&&(o.updateDismissedThisSession=!1);try{globalThis.sessionStorage?.setItem(le,"1")}catch{}return(t||!o.hasShownAutoUpdateToast)&&(o.hasShownAutoUpdateToast=!0,globalThis.toastr?.info?.("检测到新版本可更新！打开人设栏点顶部「一键更新」即可直接升级。","User 人设管理 · 发现新版本 ✨",{timeOut:8500,onclick:()=>{se()}})),!0}o.updateAvailable=!1;try{globalThis.sessionStorage?.removeItem(le)}catch{}if(t){const c=l.currentCommitHash?` · ${String(l.currentCommitHash).slice(0,7)}`:"";globalThis.toastr?.success?.(`当前已是最新版本 (v${Ls}${c})`)}return!1}catch{return t&&globalThis.toastr?.warning?.("检查更新超时，请稍后再试或前往扩展管理手动更新"),!1}finally{a&&clearTimeout(a),o.isCheckingUpdate=!1,D(),W()}}async function fr(){if(o.isUpdatingExtension)return!1;o.isUpdatingExtension=!0,D(),W();try{const t=await cs(),e=K(),a=typeof e.getRequestHeaders=="function"?e.getRequestHeaders():{"Content-Type":"application/json"},s=await fetch("/api/extensions/update",{method:"POST",headers:a,body:JSON.stringify({extensionName:tt,global:t.isGlobal})});if(!s.ok){const n=await s.text().catch(()=>"");return globalThis.toastr?.error?.(`自动更新未完成：${n||s.statusText}（可前往酒馆扩展管理中手动更新）`),!1}o.updateAvailable=!1,o.updateDismissedThisSession=!1;try{globalThis.sessionStorage?.removeItem(le),globalThis.sessionStorage?.setItem(We,String(Date.now()))}catch{}return await Promise.all(["index.js","style.css","manifest.json"].map(n=>fetch(`/scripts/extensions/${Sa}/${n}`,{cache:"reload"}).catch(()=>{}))),o.isUpdatingExtension=!1,D(),W(),await _t("更新已完成 ✨","User 人设管理已拉取最新版本并刷新缓存！现在立即重新加载页面使新功能生效吗？")?(R(),location.reload()):globalThis.toastr?.success?.("更新已完成，下次刷新页面后生效"),!0}catch(t){return globalThis.toastr?.error?.(`更新失败：${t?.message||t}`),!1}finally{o.isUpdatingExtension&&(o.isUpdatingExtension=!1,D(),W())}}async function ds(){if(o.initialized)return;o.initialized=!0,Ia(),await Aa(),await gt(),await ft(),X(),me(),be(),br(),Fs(),ur(),Gt(),W(),ue(450),o.updateCheckTimerId&&clearTimeout(o.updateCheckTimerId),o.updateCheckTimerId=setTimeout(()=>{o.updateCheckTimerId=null},3200);const t=i=>{if(o.lastUserInteractionAt=Date.now(),i.key==="Escape"){if(Ca())return;Va()&&i.stopPropagation()}};document.addEventListener("keydown",t),o.disposers.push(()=>document.removeEventListener("keydown",t));const e=()=>{o.lastUserInteractionAt=Date.now()};document.addEventListener("mousedown",e,{passive:!0}),document.addEventListener("touchstart",e,{passive:!0}),o.disposers.push(()=>{document.removeEventListener("mousedown",e),document.removeEventListener("touchstart",e)});const a=setInterval(()=>{try{if(document.hidden||Date.now()-o.lastUserInteractionAt>12e4)return;const i=K(),l=bt();if(!l)return;let c="",m="";if(i.groupId){const h=(Array.isArray(i.groups)?i.groups:[]).find($=>String($?.id)===String(i.groupId));if(!h)return;c=String(h.avatar_url||`group:${h.id}`).trim(),m=String(h.chat_id||i.chatId||(typeof i.getCurrentChatId=="function"?i.getCurrentChatId():"")||"active_group_chat").replace(/\.jsonl$/i,"").trim()}else{const h=i.characterId;if(h==null||Number(h)<0)return;const $=i.characters?.[h];if(!$?.avatar)return;c=String($.avatar).trim(),m=String($.chat||i.chatId||(typeof i.getCurrentChatId=="function"?i.getCurrentChatId():"")||"active_chat").replace(/\.jsonl$/i,"").trim()}if(!c||!m)return;const u=lt(l),b=`${c}::${m}`;u.usageStats.chats[b]?(u.usageStats.chats[b].durationMs=(Number(u.usageStats.chats[b].durationMs)||0)+15e3,u.usageStats.chats[b].lastActive=Date.now()):u.usageStats.extraLiveMs=(Number(u.usageStats.extraLiveMs)||0)+15e3,o.lastUsageDirty=!0}catch{}},15e3);o.disposers.push(()=>clearInterval(a));const s=()=>{document.hidden&&o.lastUsageDirty&&(o.lastUsageDirty=!1,R())};document.addEventListener("visibilitychange",s),o.disposers.push(()=>document.removeEventListener("visibilitychange",s));const n=i=>{const l=i.target;if(!(l instanceof HTMLInputElement)||l.id!=="avatar_upload_file"||!l.files||l.files.length===0)return;const c=document.querySelector("#avatar_upload_overwrite")?.value?.trim()||bt();for(const m of[700,2e3,4200])setTimeout(async()=>{const u=Date.now();c&&(o.avatarCacheBust.set(c,u),await ls(c));const b=bt();b&&(o.avatarCacheBust.set(b,u),b!==c&&await ls(b)),await ft(),D(),W()},m)};document.addEventListener("change",n,!0),o.disposers.push(()=>document.removeEventListener("change",n,!0));const r=document.querySelector("#persona-management-button > .drawer-toggle");if(r){const i=l=>{l?.target&&document.querySelector("#PersonaManagement")?.contains(l.target)||setTimeout(()=>{Ht(),ue(120)},30)};r.addEventListener("click",i),o.disposers.push(()=>r.removeEventListener("click",i))}try{const i=K(),{eventSource:l}=i,c=i.eventTypes||i.event_types;if(l&&c){const m=(h,$)=>{h&&(l.on(h,$),o.disposers.push(()=>l.removeListener?.(h,$)))},u=async()=>{await Aa(),await gt(),hr(),await ft(),me(),be(),D(),Gt(),W(),ue(350)},b=()=>{o.lastUserInteractionAt=Date.now(),o.lastUsageDirty&&(o.lastUsageDirty=!1,R()),Gt(),W()};m(c.APP_READY,u),m(c.SETTINGS_LOADED_AFTER,u),m(c.EXTENSION_SETTINGS_LOADED,u),m(c.CHAT_LOADED,()=>{Gt(),W(),ue(300)}),m(c.CHAT_CHANGED,()=>{o.lastUsageDirty&&(o.lastUsageDirty=!1,R()),mr(),ue(300)}),m(c.MESSAGE_SENT,b),m(c.MESSAGE_RECEIVED,b),m(c.GENERATION_ENDED,b),m(c.SETTINGS_UPDATED,W),m(c.WORLDINFO_UPDATED,()=>{o.worldbookCache.clear(),W()}),m(c.PERSONA_CHANGED,()=>{Gt(),W()}),m(c.PERSONA_CREATED,async()=>{await ft(),D(),W()}),m(c.PERSONA_UPDATED,()=>{D(),W()}),m(c.PERSONA_RENAMED,()=>{D(),W()}),m(c.PERSONA_DELETED,async()=>{await ft(),D(),W()})}}catch(i){console.warn(`[${tt}] 事件订阅警告:`,i)}}async function gr(){await ds()}async function vr(){for(o.updateCheckTimerId&&(clearTimeout(o.updateCheckTimerId),o.updateCheckTimerId=null),o.harvestTimerId&&(clearTimeout(o.harvestTimerId),o.harvestTimerId=null),o.autoStatsScanTimerId&&(clearTimeout(o.autoStatsScanTimerId),o.autoStatsScanTimerId=null),o.avatarCacheSaveTimer&&(clearTimeout(o.avatarCacheSaveTimer),o.avatarCacheSaveTimer=null);o.disposers.length;){const t=o.disposers.pop();try{t?.()}catch{}}re(),qs(),document.querySelector("#PersonaManagement")?.classList.remove("st-pw-harvesting-drawer"),Ee(document.querySelector("#PersonaManagement .persona_management_left_column")),document.querySelector("#st_pw_inline_left_panel")?.remove(),document.querySelector("#st_pw_group_member_modal")?.remove(),document.querySelector("#st_pw_chat_picker_modal")?.remove(),document.querySelector("#stm_pw_wardrobe_modal")?.remove(),document.querySelector("#st_pw_wb_inspector_modal")?.remove(),document.querySelector("#st_pw_preview_modal")?.remove(),document.querySelector("#st_pw_native_persona_helper")?.remove(),document.querySelector("#st_pw_topbar_btn")?.remove(),document.querySelector("#st_pw_wand_btn")?.remove(),document.querySelector("#st_persona_wardrobe_settings")?.remove(),document.querySelector("#st_pw_share_pack_file_input")?.remove(),o.worldbookCache.clear(),o.initialized=!1}async function yr(){o.worldbookCache.clear()}async function ua({backgroundHooks:t=!1}={}){o.initialized||(t?await ds():(Ia(),await gt(),await ft(),X(),me()))}async function $r(t,e={}){if(await ua({backgroundHooks:!1}),!t.isConnected)return;o.inlineOptions=e;const{initialAvatarId:a}=e;o.wardrobeDetailPage=!!a,a&&(o.savedModalDetailScrollTop=0,o.multiSelectMode=!1,o.multiSelectedIds.clear(),o.wardrobeDraft=null),o.wardrobeReorderParent=null,o.wardrobeListScrollers=[],o.wardrobeExpandedBlocks=new Set;const s=et(),n=bt();a?o.selectedAvatarId=a:(!o.selectedAvatarId||!s.some(i=>i.avatarId===o.selectedAvatarId))&&(o.selectedAvatarId=n||s[0]?.avatarId||null);let r=document.querySelector("#stm_pw_wardrobe_modal");r||(r=document.createElement("div"),r.id="stm_pw_wardrobe_modal"),r.className="st-pw-modal-backdrop stm-embedded-wardrobe",r.parentElement!==t&&(t.innerHTML="",t.appendChild(r)),Vt(r),xt(r),r.classList.remove("st-pw-hidden"),D(),qt({force:!0})}function _r(){const t=o.wardrobeDraft;return!!(t&&(t.desc!==t.saved.desc||t.note!==t.saved.note))}function Sr(){o.editorResizeObserver?.disconnect(),o.editorResizeObserver=null,o.inlineOptions=null,o.wardrobeListScrollers=[],o.wardrobeDraft=null;const t=document.querySelector("#stm_pw_wardrobe_modal");t&&t.classList.contains("stm-embedded-wardrobe")&&(t.wardrobePopoverCleanup?.(),t.wardrobeCharacterPickerCleanup?.(),t.classList.add("st-pw-hidden"),t.remove())}async function kr(t=null){await ua({backgroundHooks:!1}),o.inlineOptions=null;const e=document.querySelector("#stm_pw_wardrobe_modal");e&&e.classList.contains("stm-embedded-wardrobe")&&(e.classList.remove("stm-embedded-wardrobe"),document.body.appendChild(e)),Me(t)}async function Ar(t,e,a,s){typeof globalThis.PersonaWardrobe_interceptGeneration=="function"&&await globalThis.PersonaWardrobe_interceptGeneration(t,e,a,s)}export{ia as clonePersonaVariant,ua as ensureBundledWardrobeInitialized,Pe as exportPersonaSharePack,_r as hasInlineWardrobeDraft,Ba as importPersonaSharePackData,$r as mountInlineWardrobe,gr as onActivate,yr as onClean,vr as onDisable,kr as openStandaloneWardrobeModal,Ar as runBundledWardrobeInterceptor,Sr as unmountInlineWardrobe};
