import{bz as ma,bA as is,bB as ls,bC as cs,bD as ds,bE as ps,bF as us,t as _e,bG as ms}from"./chunk-index-BX9Nh6z5.js";function ba(t,e=[]){const a=new Set(t);return[...e.filter(s=>a.delete(s)),...a]}function bs(t,e,a,s,r=""){if(e===a)return t;const n=d=>d.split("/")[0];if(r){const d=t.filter(b=>b!==r&&n(b)===r);if(!d.includes(e)||!d.includes(a))return t;const p=d.filter(b=>b!==e);p.splice(p.indexOf(a)+Number(s),0,e);let m=0;return t.map(b=>b!==r&&n(b)===r?p[m++]:b)}const i=new Map;for(const d of t){const p=n(d);i.has(p)||i.set(p,[]),i.get(p).push(d)}if(!i.has(e)||!i.has(a))return t;const l=[...i.keys()].filter(d=>d!==e);return l.splice(l.indexOf(a)+Number(s),0,e),l.flatMap(d=>i.get(d))}const je=12*1024**2,ha=64*1024**2,hs=["image/png","image/jpeg","image/webp","image/gif"];function wa(t){const e=(a,s=0)=>a.every((r,n)=>t[s+n]===r);if(e([137,80,78,71,13,10,26,10]))return"image/png";if(e([255,216,255]))return"image/jpeg";if(e([71,73,70,56])&&(t[4]===55||t[4]===57)&&t[5]===97)return"image/gif";if(e([82,73,70,70])&&e([87,69,66,80],8))return"image/webp"}const fa=t=>({name:typeof t.name=="string"&&t.name?t.name.slice(0,300):"头像",...t.original===!0?{original:!0}:{},...typeof t.sourceHash=="string"?{sourceHash:t.sourceHash.slice(0,512)}:{}}),ga=t=>({enabled:t.enabled===!0,interval:ls(typeof t.interval=="number"?t.interval:1),mode:t.mode==="random"?"random":"ordered"});function ws(t=fetch){const e=[],a=new Map;let s=0;return{assets:e,async add(r){if(!r.images.length)return;const n=[];for(const i of r.images){const l=ma(i.path);if(!l)throw new Error("轮换池中有无法读取的图片地址");let d=a.get(l);if(d===void 0){const p=await t(l,{mode:"same-origin",redirect:"error"});if(!p.ok)throw new Error(`读不到轮换图片「${i.name}」`);const m=await p.blob();if(m.size>je)throw new Error(`轮换图片「${i.name}」超过 12 MB`);const b=new Uint8Array(await m.arrayBuffer()),h=wa(b);if(!h)throw new Error(`轮换图片「${i.name}」不是支持的图片格式`);if(s+=Math.ceil(b.length/3)*4,s>ha)throw new Error("轮换图片打包后超过 64 MB，请分批导出");d=e.push(`data:${h};base64,${is(b)}`)-1,a.set(l,d)}n.push({asset:d,...fa({...i})})}return{...ga(r),images:n}}}}function fs(t){if(typeof t!="string"||t.length>je*4/3+80)return;const e=t.indexOf(","),a=hs.find(r=>t.slice(0,e)===`data:${r};base64`);if(!a)return;const s=t.slice(e+1);if(!(!s||s.length%4!==0||/[^A-Za-z0-9+/=]/.test(s)))try{const r=atob(s);if(r.length>je)return;const n=Uint8Array.from(r,i=>i.charCodeAt(0));return wa(n)!==a?void 0:new File([n],"头像",{type:a})}catch{return}}function gs(t,e){const a=new Map;let s=0;async function r(n){const i=Array.isArray(t)?t[n]:null;if(typeof i!="string"||s+i.length>ha)return;s+=i.length;const l=fs(i);if(l)try{return ma((await e(l)).path)}catch{return}}return async n=>{if(!n||typeof n!="object")return{skipped:0};const i=n;if(!Array.isArray(i.images))return{skipped:0};const l=[];for(const p of i.images){if(!p||typeof p!="object"||!Number.isSafeInteger(p.asset)||p.asset<0)continue;a.has(p.asset)||a.set(p.asset,r(p.asset));const m=await a.get(p.asset);m&&l.push({path:m,...fa(p)})}const d=i.images.length-l.length;return l.length?{rotation:{...ga(i),images:l},skipped:d}:{skipped:d}}}const tt="st-persona-wardrobe",va="third-party/st-persona-wardrobe",vs="1.8.0",ys=900*1e3,Oe="st_pw_last_update_check_ts",oe="st_pw_update_available_cache",$s=new Set(["现代都市","西幻奇幻","赛博科幻","古风仙侠","无限流/规则","古风","现代","西幻","科幻","无限流"]),ya=Object.freeze({enabled:!0,enhanceNativePersonaPanel:!0,takeoverChatPersonaSelector:!0,showTopbarButton:!1,showWandButton:!0,autoSwitchOnCharacterChat:!0,autoGroupSameName:!1,excludedAutoSameNames:[],autoCheckUpdate:!0,scanDepth:5,sortBy:"default",viewMode:"standard",collapsedSections:[],collapsedRightBlocks:[],groups:[],profiles:{},avatarUrlCache:{}}),Re=6,o={initialized:!1,disposers:[],activeFilter:"all",collapsedSections:new Set,hydratedCollapsedFromSettings:!1,expandedBoundCharsForAvatar:new Set,popupObserver:null,pendingNewChatPersonaChoice:null,lastLukerPromptedChatKey:"",batchAssignTarget:null,searchQuery:"",selectedAvatarId:null,multiSelectMode:!1,multiSelectedIds:new Set,lastMultiClickedAvatarId:"",expandedTraitIdx:null,showStatsDetail:!1,isScanningHistory:!1,scanProgressText:"",wardrobeScanProgress:null,hasCompletedAutoStatsScan:!1,autoStatsScanTimerId:null,cachedHostCharacters:[],lastUserInteractionAt:Date.now(),useRawNativeLeftList:!1,diskAvatarSet:null,diskAvatarFetched:!1,personaThumbnailUnsupported:!1,avatarCacheBust:new Map,resolvedExternalAvatars:new Map,whitePlaceholderIds:new Set,isHarvestingAvatars:!1,hasCompletedFullHarvestThisSession:!1,harvestTimerId:null,avatarCacheSaveTimer:null,_probeCanvas:null,lastLeftRenderedHtml:"",lastRightRenderedHtml:"",lastModalRenderedHtml:"",inlineOptions:null,savedInlineListScrollTop:0,desktopSidebarWidth:0,editorResizeObserver:null,savedModalListScrollTop:0,savedModalDetailScrollTop:0,lastUsageDirty:!1,lastExcludedOrphanCount:0,lastMergedDuplicateCount:0,worldbookCache:new Map,lastPromptInjectedSummary:[],minimizedReturnPill:null,updateAvailable:!1,updateDismissedThisSession:!1,updateScopeGlobal:!1,isCheckingUpdate:!1,isUpdatingExtension:!1,updateCheckTimerId:null,hasShownAutoUpdateToast:!1,hostPersonasModule:null,hostWorldInfoModule:null,hostPopupModule:null};function De(){return!!(globalThis.__TAURITAVERN__||globalThis.__TAURITAVERN_MAIN_READY__||globalThis.__TAURI_RUNNING__||globalThis.__TAURI__)}async function $a(){const t=globalThis.__TAURITAVERN__?.ready??globalThis.__TAURITAVERN_MAIN_READY__;if(t&&typeof t.then=="function")try{await Promise.race([t,new Promise(e=>setTimeout(e,8e3))])}catch(e){console.warn(`[${tt}] 等待 TauriTavern 就绪返回告警:`,e)}}function F(){o.lastLeftRenderedHtml="",o.lastRightRenderedHtml="",o.lastModalRenderedHtml=""}async function gt(){try{const t=J(),e=typeof t.getRequestHeaders=="function"?{...t.getRequestHeaders({omitContentType:!0})}:{};delete e["Content-Type"],delete e["content-type"];const a=await fetch("/api/avatars/get",{method:"POST",headers:e});if(a.ok){const s=await a.json();if(Array.isArray(s))return o.diskAvatarSet=new Set(s.map(r=>String(r||"").trim()).filter(Boolean)),o.diskAvatarFetched=!0,o.diskAvatarSet}}catch(t){console.warn(`[${tt}] 读取 /api/avatars/get 跳过:`,t)}return o.diskAvatarSet}function J(){const t=globalThis.SillyTavern?.getContext?.();if(!t)throw new Error(`[${tt}] SillyTavern.getContext() 不可用`);return t}async function yt(){if(!o.hostPersonasModule)try{o.hostPersonasModule=await import("/scripts/personas.js")}catch{try{o.hostPersonasModule=await import("/scripts/personas.js")}catch{}}if(!o.hostWorldInfoModule)try{o.hostWorldInfoModule=await import("/scripts/world-info.js")}catch{try{o.hostWorldInfoModule=await import("/scripts/world-info.js")}catch{}}if(!o.hostPopupModule)try{o.hostPopupModule=await import("/scripts/popup.js")}catch{try{o.hostPopupModule=await import("/scripts/popup.js")}catch{}}}function q(t){const e=globalThis.SillyTavern?.libs?.DOMPurify;return e?.sanitize?e.sanitize(String(t??"")):String(t??"").replaceAll("&","&amp;").replaceAll("<","&lt;").replaceAll(">","&gt;").replaceAll('"',"&quot;").replaceAll("'","&#39;")}function _(t){return String(t??"").replaceAll("&","&amp;").replaceAll('"',"&quot;").replaceAll("'","&#39;").replaceAll("<","&lt;").replaceAll(">","&gt;")}function _a(){if(document.querySelector("dialog[open]:not([closing])"))return!0;const t=document.querySelector("#dialogue_popup");return!!(t&&Wa(t))}async function ne(t,e="",{subtitle:a="",placeholder:s=""}={}){const r=_(t||""),n=a?_(a):null,i=String(e??"");try{const l=J(),d=l.Popup||o.hostPopupModule?.Popup;if(typeof d?.show?.input=="function"){const b=await d.show.input(r,n,i,{placeholder:s,rows:1});return b==null?null:String(b)}const p=l.callGenericPopup||o.hostPopupModule?.callGenericPopup,m=l.POPUP_TYPE?.INPUT??o.hostPopupModule?.POPUP_TYPE?.INPUT??2;if(typeof p=="function"){const b=n?`<h3>${r}</h3><div>${n}</div>`:r,h=await p(b,m,i,{placeholder:s,rows:1});return h===!1||h===null||h===void 0?null:String(h)}}catch(l){console.warn(`[${tt}] Popup.show.input 降级:`,l)}return!De()&&typeof window.prompt=="function"?window.prompt(a?`${t}
${a}`:t,i):null}async function kt(t,e=""){const a=_(t||""),s=e?_(e):null;try{const r=J(),n=r.Popup||o.hostPopupModule?.Popup;if(typeof n?.show?.confirm=="function")return!!await n.show.confirm(a,s);const i=r.callGenericPopup||o.hostPopupModule?.callGenericPopup,l=r.POPUP_TYPE?.CONFIRM??o.hostPopupModule?.POPUP_TYPE?.CONFIRM??1;if(typeof i=="function"){const d=s?`<h3>${a}</h3><div>${s}</div>`:a;return!!await i(d,l)}}catch(r){console.warn(`[${tt}] Popup.show.confirm 降级:`,r)}return!De()&&typeof window.confirm=="function"?window.confirm(e?`${t}
${e}`:t):!1}function Z(){const t=J();t.extensionSettings[tt]||(t.extensionSettings[tt]=structuredClone(ya));const e=t.extensionSettings[tt];for(const[a,s]of Object.entries(ya))(!Object.hasOwn(e,a)||e[a]===void 0)&&(e[a]=structuredClone(s));if(Array.isArray(e.groups)||(e.groups=[]),Array.isArray(e.excludedAutoSameNames)||(e.excludedAutoSameNames=[]),e.autoGroupSameName=!!e.autoGroupSameName,Array.isArray(e.collapsedSections)||(e.collapsedSections=[]),Array.isArray(e.collapsedRightBlocks)||(e.collapsedRightBlocks=[]),["default","recent","duration","chats","fav","name"].includes(e.sortBy)||(e.sortBy="default"),["standard","compact","grid"].includes(e.viewMode)||(e.viewMode="standard"),o.hydratedCollapsedFromSettings||(o.collapsedSections=new Set(e.collapsedSections.map(a=>String(a||"").trim()).filter(Boolean)),o.hydratedCollapsedFromSettings=!0),(!e.profiles||typeof e.profiles!="object")&&(e.profiles={}),!e.avatarUrlCache||typeof e.avatarUrlCache!="object")e.avatarUrlCache={};else for(const[a,s]of Object.entries(e.avatarUrlCache))ht(s)&&delete e.avatarUrlCache[a];if(!e._cleanedLegacyPresetGroups){const a=new Set(Object.values(e.profiles).flatMap(s=>Array.isArray(s?.groups)?s.groups:[s?.group]).map(s=>String(s||"").trim()).filter(Boolean));e.groups=e.groups.filter(s=>!$s.has(s)||a.has(s)),e._cleanedLegacyPresetGroups=!0}return e._migratedHideRedundantTopbar||(e.showTopbarButton=!1,e._migratedHideRedundantTopbar=!0),e._defaultCollapsedOtherCharsArchive||(e.collapsedSections.includes("other_chars_archive")||e.collapsedSections.push("other_chars_archive"),o.collapsedSections.add("other_chars_archive"),e._defaultCollapsedOtherCharsArchive=!0),e}function D(){try{J().saveSettingsDebounced?.()}catch(t){console.warn(`[${tt}] saveSettingsDebounced 失败:`,t)}}const _s=["--st-pw-base-tint","--st-pw-chat-tint","--st-pw-text","--st-pw-em","--st-pw-accent","--st-pw-dialog-bg","--st-pw-card-bg","--st-pw-card-inner-bg","--st-pw-header-bg","--st-pw-parent-header-bg","--st-pw-subfolder-bg","--st-pw-input-bg","--st-pw-pill-bg","--st-pw-pill-active-bg","--st-pw-btn-bg","--st-pw-hover-bg","--st-pw-selected-bg","--st-pw-badge-bg","--st-pw-border","--st-pw-border-subtle","--st-pw-border-strong","--st-pw-shadow"];function Sa(t){const e=String(t||"").trim();if(!e||e==="transparent"||e==="none")return null;const a=e.match(/^rgba?\(\s*([\d.]+)\s*[, ]\s*([\d.]+)\s*[, ]\s*([\d.]+)(?:\s*[,/]\s*([\d.]+%?))?\s*\)$/i);if(a){const r=Math.max(0,Math.min(255,Math.round(Number(a[1])||0))),n=Math.max(0,Math.min(255,Math.round(Number(a[2])||0))),i=Math.max(0,Math.min(255,Math.round(Number(a[3])||0)));let l=1;if(a[4]!==void 0){const d=String(a[4]).trim();l=d.endsWith("%")?parseFloat(d)/100:parseFloat(d),Number.isNaN(l)&&(l=1)}return{r,g:n,b:i,a:Math.max(0,Math.min(1,l))}}const s=e.match(/^#([0-9a-f]{3,8})$/i);if(s){const r=s[1];if(r.length===3||r.length===4){const n=parseInt(r[0]+r[0],16),i=parseInt(r[1]+r[1],16),l=parseInt(r[2]+r[2],16),d=r.length===4?parseInt(r[3]+r[3],16)/255:1;return{r:n,g:i,b:l,a:d}}if(r.length===6||r.length===8){const n=parseInt(r.slice(0,2),16),i=parseInt(r.slice(2,4),16),l=parseInt(r.slice(4,6),16),d=r.length===8?parseInt(r.slice(6,8),16)/255:1;return{r:n,g:i,b:l,a:d}}}return null}function ie(t){if(!t)return .15;const e=a=>{const s=a/255;return s<=.03928?s/12.92:Math.pow((s+.055)/1.055,2.4)};return .2126*e(t.r)+.7152*e(t.g)+.0722*e(t.b)}function K(t,e,a=.5,s=1){const r=Math.max(0,Math.min(1,a)),n=1-r,i=Math.round(t.r*r+e.r*n),l=Math.round(t.g*r+e.g*n),d=Math.round(t.b*r+e.b*n);return s>=.999?`rgb(${i}, ${l}, ${d})`:`rgba(${i}, ${l}, ${d}, ${Number(s.toFixed(3))})`}function Se(){try{let t=function(N,c,u){const f=`${c}|${Object.values(u).join("|")}`;if(f!==L){L=f,N.getAttribute("data-st-pw-theme")!==c&&N.setAttribute("data-st-pw-theme",c);for(const[E,P]of Object.entries(u))N.style.getPropertyValue(E)!==P&&N.style.setProperty(E,P)}};const e=document.documentElement;if(!e)return;const a=getComputedStyle(e),s=document.body?getComputedStyle(document.body):a,r=document.querySelector("#PersonaManagement")||document.querySelector(".drawer-content")||document.body,n=r?getComputedStyle(r):s;let i=null;try{i=J()?.powerUserSettings||globalThis.power_user||null}catch{i=globalThis.power_user||null}const l=(...N)=>{for(const c of N){const u=Sa(c);if(u&&u.a>.04)return u}return null},d=l(a.getPropertyValue("--SmartThemeBlurTintColor"),i?.blur_tint_color,n?.backgroundColor,a.getPropertyValue("--SmartThemeChatTintColor"),i?.chat_tint_color,s?.backgroundColor)||{r:28,g:30,b:38,a:.95},p=l(a.getPropertyValue("--SmartThemeChatTintColor"),i?.chat_tint_color,d)||d,m=l(a.getPropertyValue("--SmartThemeBodyColor"),i?.main_text_color,n?.color,s?.color)||{r:230,g:233,b:240,a:1},b=l(a.getPropertyValue("--SmartThemeEmColor"),i?.italics_text_color,m)||m,h=l(a.getPropertyValue("--SmartThemeQuoteColor"),i?.quote_text_color,a.getPropertyValue("--SmartThemeUnderlinedColor"),i?.underlined_text_color,a.getPropertyValue("--SmartThemeEmColor"),i?.italics_text_color)||{r:96,g:165,b:250,a:1},A=ie(d),g=ie(p),k=ie(m),v=A>.48||g>.52||k<.36,$=document.querySelector("#PersonaManagement select.text_pole:not(.st-pw-sort-select)")||document.querySelector("#persona_connections_filter")||document.querySelector("select.text_pole"),y=$?Sa(getComputedStyle($).backgroundColor):null,w={r:255,g:255,b:255},S={r:30,g:41,b:59},C=h;let L="";if(v){const N=A>.42?d:{r:236,g:240,b:246},c=g>.45?p:N,u=ie(C)>.85?{r:Math.max(55,Math.min(165,N.r-75)),g:Math.max(70,Math.min(175,N.g-65)),b:Math.max(95,Math.min(195,N.b-45))}:C,f=y&&y.a>.15&&ie(y)>.55?K(y,w,.7,.94):K(w,c,.88,.94);t(e,"light",{"--st-pw-base-tint":K(N,w,.78,.96),"--st-pw-chat-tint":K(c,w,.82,.95),"--st-pw-text":K(m,S,.85,1),"--st-pw-em":K(b,u,.7,1),"--st-pw-accent":K(u,S,.88,1),"--st-pw-dialog-bg":K(N,w,.65,.97),"--st-pw-card-bg":K(w,N,.72,.86),"--st-pw-card-inner-bg":K(w,c,.82,.88),"--st-pw-header-bg":K(w,u,.84,.88),"--st-pw-parent-header-bg":K(w,u,.77,.92),"--st-pw-subfolder-bg":K(w,N,.8,.88),"--st-pw-input-bg":f,"--st-pw-pill-bg":K(w,u,.89,.88),"--st-pw-pill-active-bg":K(w,u,.73,.96),"--st-pw-btn-bg":K(w,N,.78,.9),"--st-pw-hover-bg":K(w,u,.82,.92),"--st-pw-selected-bg":K(w,u,.76,.95),"--st-pw-badge-bg":K(w,u,.83,.85),"--st-pw-border":K(u,m,.62,.25),"--st-pw-border-subtle":K(u,m,.55,.16),"--st-pw-border-strong":K(u,m,.75,.52),"--st-pw-shadow":"0 10px 30px rgba(15, 23, 42, 0.14)"})}else t(e,"dark",{"--st-pw-base-tint":K(d,C,.92,.96),"--st-pw-chat-tint":K(p,C,.92,.94),"--st-pw-text":K(m,w,.92,1),"--st-pw-em":K(b,C,.78,1),"--st-pw-accent":K(C,w,.9,1),"--st-pw-dialog-bg":K(d,C,.91,.97),"--st-pw-card-bg":K(p,C,.88,.72),"--st-pw-card-inner-bg":K(d,C,.92,.58),"--st-pw-header-bg":K(d,C,.82,.82),"--st-pw-parent-header-bg":K(d,C,.75,.88),"--st-pw-subfolder-bg":K(p,C,.9,.68),"--st-pw-input-bg":K(d,C,.92,.78),"--st-pw-pill-bg":K(p,C,.86,.76),"--st-pw-pill-active-bg":K(d,C,.68,.9),"--st-pw-btn-bg":K(p,C,.86,.78),"--st-pw-hover-bg":K(d,C,.76,.84),"--st-pw-selected-bg":K(d,C,.72,.88),"--st-pw-badge-bg":K(d,C,.74,.65),"--st-pw-border":K(C,w,.65,.24),"--st-pw-border-subtle":K(C,w,.55,.15),"--st-pw-border-strong":K(C,w,.8,.56),"--st-pw-shadow":"0 12px 38px rgba(0, 0, 0, 0.58)"})}catch(t){console.warn(`[${tt}] 同步宿主主题配色跳过:`,t)}}function Ss(){try{lastAppliedPaletteSig="";const t=document.documentElement;if(!t)return;t.removeAttribute("data-st-pw-theme");for(const e of _s)t.style.removeProperty(e)}catch{}}function ka(){Se();let t=0;const e=()=>{t||(t=window.setTimeout(()=>{t=0,Se()},180))},a=new MutationObserver(e);document.documentElement&&a.observe(document.documentElement,{attributes:!0,attributeFilter:["class","data-theme"]}),document.body&&a.observe(document.body,{attributes:!0,attributeFilter:["class"]}),o.disposers.push(()=>{t&&clearTimeout(t),a.disconnect()})}function Tt(t){const e=String(t??"").trim();if(!e)return"";const a=e.split("/").map(s=>s.trim()).filter(Boolean);return a.length===0?"":a.length===1?a[0]:`${a[0]}/${a.slice(1).join("·")}`}function nt(t){const e=Tt(t),a=e.indexOf("/");return a>0&&a<e.length-1?{fullName:e,parent:e.slice(0,a),child:e.slice(a+1),isSubgroup:!0}:{fullName:e,parent:e,child:"",isSubgroup:!1}}function Yt(t){const e=new Map;for(const r of t){const n=nt(r.name);n.isSubgroup&&e.set(n.parent,(e.get(n.parent)||0)+1)}const a=[],s=new Map;for(const r of t){const n=nt(r.name),i=(e.get(n.parent)||0)>0;if(!n.isSubgroup&&!i){a.push({kind:"leaf",key:r.name,sectionId:r.id,group:r,uniqueCount:r.members.length});continue}let l=s.get(n.parent);l||(l={kind:"parent",key:n.parent,parentName:n.parent,sectionId:`gparent:${n.parent}`,directGroup:null,children:[],uniqueMemberIds:new Set,uniqueCount:0},s.set(n.parent,l),a.push(l));for(const d of r.members)l.uniqueMemberIds.add(d.avatarId);l.uniqueCount=l.uniqueMemberIds.size,n.isSubgroup?l.children.push({childName:n.child,group:r}):l.directGroup=r}return a}function ks(t){const e=[],a=new Set,s=r=>{const n=nt(r);!n.parent||a.has(n.parent)||(a.add(n.parent),e.push(n.parent))};for(const r of t?.groups||[])s(r);for(const r of Object.values(t?.profiles||{}))for(const n of it(r))s(n);return e}function We(t){if(!(t instanceof Map)||t.size===0)return!1;const e=Z(),a=n=>t.has(n)?t.get(n):n,s=[],r=new Set;for(const n of e.groups||[]){const i=Tt(a(n));i&&!r.has(i)&&(r.add(i),s.push(i))}for(const n of t.values()){const i=Tt(n);i&&!r.has(i)&&(r.add(i),s.push(i))}e.groups=s;for(const n of Object.values(e.profiles||{})){if(!n||typeof n!="object")continue;const i=it(n);i.some(l=>t.has(l))&&Ht(n,i.map(a))}if(o.activeFilter.startsWith("group:")){const n=o.activeFilter.slice(6);if(t.has(n)){const i=Tt(t.get(n)),l=nt(n),d=nt(i);!l.isSubgroup&&d.isSubgroup?o.activeFilter=`gparent:${d.parent}`:i&&(o.activeFilter=`group:${i}`)}}for(const n of t.values()){const i=nt(n);i.isSubgroup&&o.collapsedSections.delete(`gparent:${i.parent}`),i.fullName&&o.collapsedSections.delete(`group:${i.fullName}`)}return!0}function Aa(t,e=""){const a=[],s=new Set,r=n=>{const i=Tt(n);!i||s.has(i)||(s.add(i),a.push(i))};if(Array.isArray(t))for(const n of t)r(n);else typeof e=="string"&&e.trim()&&r(e);return a}function it(t){return!t||typeof t!="object"?[]:Aa(t.groups,t.group)}function Ht(t,e){if(!t||typeof t!="object")return[];const a=Aa(Array.isArray(e)?e:[e]);return t.groups=a,t.group=a[0]||"",a}function Fe(t,e){const a=String(e??"").trim();return a?it(t).includes(a):!1}function Kt(t,e){const a=String(e??"").trim();if(!a||!t)return it(t);const s=it(t);return s.includes(a)||s.push(a),Ht(t,s)}function le(t,e){const a=String(e??"").trim();if(!a||!t)return it(t);const s=it(t).filter(r=>r!==a);return Ht(t,s)}function Ca(t,{excludeGroup:e="",maxVisible:a=1}={}){const s=it(t),r=e?s.filter(d=>d!==e):s;if(r.length===0)return"";const n=r.slice(0,a),i=r.length-n.length,l=e?"也在:":"";return n.map(d=>`<span class="st-pw-tiny-tag" title="所属分组：${_(s.join(" / "))}">${l}${q(d)}</span>`).join("")+(i>0?`<span class="st-pw-tiny-tag" title="所属分组：${_(s.join(" / "))}">+${i}组</span>`:"")}function lt(t){const e=Z();e.profiles[t]||(e.profiles[t]={favorite:!1,group:"",groups:[],tags:[],boundCharacters:[],note:"",extraWorldbooks:[],traits:[],presets:[],activePresetId:"",lastUsedAt:0,usageStats:{chats:{},extraLiveMs:0}});const a=e.profiles[t];return typeof a.favorite!="boolean"&&(a.favorite=!1),typeof a.group!="string"&&(a.group=""),Ht(a,Array.isArray(a.groups)?a.groups:a.group?[a.group]:[]),Array.isArray(a.tags)||(a.tags=[]),Array.isArray(a.boundCharacters)||(a.boundCharacters=[]),typeof a.note!="string"&&(a.note=""),Array.isArray(a.extraWorldbooks)||(a.extraWorldbooks=[]),Array.isArray(a.traits)||(a.traits=[]),Array.isArray(a.presets)||(a.presets=[]),typeof a.activePresetId!="string"&&(a.activePresetId=""),typeof a.lastUsedAt!="number"&&(a.lastUsedAt=0),(!a.usageStats||typeof a.usageStats!="object")&&(a.usageStats={chats:{},extraLiveMs:0}),(!a.usageStats.chats||typeof a.usageStats.chats!="object")&&(a.usageStats.chats={}),typeof a.usageStats.extraLiveMs!="number"&&(a.usageStats.extraLiveMs=0),a}function He(t){const e=Math.max(0,Number(t)||0);return e<=0?"0分":e<6e4?"<1分":e<36e5?`${Math.round(e/6e4)}分`:`${(e/36e5).toFixed(1).replace(/\.0$/,"")}h`}function Be(t){const e=Math.max(0,Number(t)||0);if(e<=0)return"0 分";if(e<6e4)return`${Math.max(1,Math.round(e/1e3))} 秒`;const a=Math.floor(e/6e4);if(a<60){const n=Math.round(e%6e4/1e3);return n>0?`${a} 分 ${n} 秒`:`${a} 分钟`}const s=Math.floor(a/60),r=a%60;return r>0?`${s} 小时 ${r} 分`:`${s} 小时`}function At(t){const e=lt(t),a=Object.values(e.usageStats?.chats||{}).filter(m=>m&&typeof m=="object"&&m.charName),s=new Map;let r=0,n=0,i=0,l=Math.max(0,Number(e.usageStats?.extraLiveMs)||0),d=0;for(const m of a){r++;const b=Math.max(0,Number(m.userMsgs)||0),h=Math.max(0,Number(m.aiMsgs)||0),A=Math.max(0,Number(m.durationMs)||0),g=Math.max(0,Number(m.lastChatAt)||0);n+=b,i+=h,l+=A,g>d&&(d=g);const k=String(m.charName).trim().toLowerCase();s.has(k)||s.set(k,{charName:m.charName,charAvatar:m.charAvatar||"",chatCount:0,userMsgs:0,aiMsgs:0,durationMs:0,lastChatAt:0});const v=s.get(k);v.chatCount++,v.userMsgs+=b,v.aiMsgs+=h,v.durationMs+=A,g>v.lastChatAt&&(v.lastChatAt=g)}const p=[...s.values()].sort((m,b)=>b.durationMs-m.durationMs||b.chatCount-m.chatCount);return{charCount:p.length,chatCount:r,userMsgs:n,aiMsgs:i,totalMsgs:n+i,durationMs:l,lastChatAt:d,byCharacter:p}}function $t(){try{const t=Z();t.collapsedSections=[...o.collapsedSections],D()}catch{}}function Ot(t){try{const e=Z();return Array.isArray(e.collapsedRightBlocks)&&e.collapsedRightBlocks.includes(t)}catch{return!1}}function As(t){if(!t)return;const e=Z();Array.isArray(e.collapsedRightBlocks)||(e.collapsedRightBlocks=[]);const a=e.collapsedRightBlocks.indexOf(t);a!==-1?e.collapsedRightBlocks.splice(a,1):e.collapsedRightBlocks.push(t),D(),F()}function pt(t,e="default"){if(!Array.isArray(t)||t.length<=1||!e||e==="default")return t;const a=new Map,s=r=>(a.has(r.avatarId)||a.set(r.avatarId,At(r.avatarId)),a.get(r.avatarId));return[...t].sort((r,n)=>{if(e==="fav"){const i=!!r.meta?.favorite,l=!!n.meta?.favorite;if(i!==l)return i?-1:1}else if(e==="recent"){const i=s(r),l=s(n),d=Math.max(Number(r.meta?.lastUsedAt)||0,i.lastChatAt||0,r.isActive?1:0),p=Math.max(Number(n.meta?.lastUsedAt)||0,l.lastChatAt||0,n.isActive?1:0);if(p!==d)return p-d}else if(e==="duration"){const i=s(r),l=s(n);if(l.durationMs!==i.durationMs)return l.durationMs-i.durationMs;if(l.chatCount!==i.chatCount)return l.chatCount-i.chatCount}else if(e==="chats"){const i=s(r),l=s(n);if(l.chatCount!==i.chatCount)return l.chatCount-i.chatCount;if(l.charCount!==i.charCount)return l.charCount-i.charCount;if(l.durationMs!==i.durationMs)return l.durationMs-i.durationMs}else if(e==="name")return String(r.name||"").localeCompare(String(n.name||""),"zh-CN",{numeric:!0,sensitivity:"base"});return 0})}function ke(t,e=!1){const a=[...new Set((t.groups||[]).map(r=>Tt(r)).filter(Boolean))];for(const r of Object.values(t.profiles||{}))for(const n of it(r))n&&!a.includes(n)&&a.push(n);if(!e)return a;const{customGroups:s}=Zt(st());return ba([...new Set([...a,...s.map(r=>r.name)])],Array.isArray(t.wardrobeGroupOrder)?t.wardrobeGroupOrder:[])}function ze(t,e){const a=new Set(ke(t));t.groups=e.filter(s=>a.has(s)),t.wardrobeGroupOrder=e,F(),D(),B()}function Cs(t,e){const a=Tt(t);if(!a)return;const s=Z(),r=ke(s,!0),n=nt(a);if(n.isSubgroup){const i=[];for(let p=0;p<r.length;p++){const m=nt(r[p]);m.isSubgroup&&m.parent===n.parent&&i.push(p)}const l=i.findIndex(p=>r[p]===a);if(l===-1)return;const d=i.map(p=>r[p]);if(e==="top"&&l>0)d.splice(l,1),d.unshift(a);else if(e==="up"&&l>0)[d[l-1],d[l]]=[d[l],d[l-1]];else if(e==="down"&&l<d.length-1)[d[l+1],d[l]]=[d[l],d[l+1]];else return;i.forEach((p,m)=>{r[p]=d[m]}),ze(s,r);return}Ea(a,e)}function Ea(t,e){const a=String(t||"").trim();if(!a)return;const s=Z(),r=ke(s,!0),n=[],i=new Map;for(const d of r){const p=nt(d).parent;let m=i.get(p);m||(m={key:p,items:[]},i.set(p,m),n.push(m)),m.items.push(d)}const l=n.findIndex(d=>d.key===a);if(l!==-1){if(e==="top"&&l>0){const[d]=n.splice(l,1);n.unshift(d)}else if(e==="up"&&l>0)[n[l-1],n[l]]=[n[l],n[l-1]];else if(e==="down"&&l<n.length-1)[n[l+1],n[l]]=[n[l],n[l+1]];else return;ze(s,n.flatMap(d=>d.items))}}const La=new Set(["","unused","system","assistant","{{user}}","<user>"]);function Ge(t){if(t==null||t==="")return 0;if(typeof t=="number"&&Number.isFinite(t)&&t>0)return t<1e11?Math.round(t*1e3):t;const e=String(t).trim();if(!e)return 0;if(/^\d{10,13}$/.test(e)){const i=Number(e);if(Number.isFinite(i)&&i>0)return i<1e11?i*1e3:i}const a=Date.parse(e);if(Number.isFinite(a)&&a>0)return a;const s=e.replace(/(\d)(am|pm)\b/i,"$1 $2");if(s!==e){const i=Date.parse(s);if(Number.isFinite(i)&&i>0)return i}const r=e.match(/(\d{4})[-/](\d{1,2})[-/](\d{1,2})\s*@?\s*(\d{1,2})h\s*(\d{1,2})m(?:\s*(\d{1,2})s)?/i);if(r)return new Date(Number(r[1]),Number(r[2])-1,Number(r[3]),Number(r[4]),Number(r[5]),Number(r[6]||0)).getTime();const n=e.match(/(\d{4})年(\d{1,2})月(\d{1,2})日\s*(\d{1,2}):(\d{1,2})(?::(\d{1,2}))?/);return n?new Date(Number(n[1]),Number(n[2])-1,Number(n[3]),Number(n[4]),Number(n[5]),Number(n[6]||0)).getTime():0}function Ve(t){let e=String(t||"").trim();if(!e)return"";e=e.replace(/\\/g,"/");const a=e.lastIndexOf("/");a!==-1&&(e=e.slice(a+1));const s=e.indexOf("?");s!==-1&&(e=e.slice(0,s));const r=e.indexOf("#");return r!==-1&&(e=e.slice(0,r)),e.trim()}function Es(t){if(!t||typeof t=="boolean")return"";const e=String(t).trim();if(!e)return"";const a=e.toLowerCase();if(a==="false"||a==="true"||a==="null"||a==="undefined"||a==="unused")return"";if(e.includes("?"))try{const n=new URL(e,globalThis.location?.origin&&globalThis.location.origin!=="null"?globalThis.location.origin:"http://127.0.0.1/"),i=n.searchParams.get("file")||n.searchParams.get("avatar")||"";if(i.trim())return Ve(i)}catch{}let s=e;try{s=decodeURIComponent(e)}catch{}const r=Ve(s);return!r||r.toLowerCase()==="thumbnail"?"":r}function Ls(t,e,a,s){const r=Es(t)||Ve(t);if(!r)return"";if(e.has(r))return r;const n=r.toLowerCase();if(a.has(n))return a.get(n);const i=n.replace(/\.(png|webp|jpg|jpeg|gif|avif)$/i,"");return i&&s.has(i)?s.get(i):""}function Ye({charName:t,charAvatar:e,chatId:a,headerObj:s,messages:r,allPersonas:n,fallbackAvatarId:i="",unattributedUserFallbackId:l=""}){if(!t||!a||!Array.isArray(r)||r.length===0)return!1;const d=new Map(n.map(U=>[U.avatarId,U])),p=new Map(n.map(U=>[U.avatarId.toLowerCase(),U.avatarId])),m=new Map;for(const U of n){const W=U.avatarId.toLowerCase().replace(/\.(png|webp|jpg|jpeg|gif|avif)$/i,"");W&&!m.has(W)&&m.set(W,U.avatarId)}const b=U=>Ls(U,d,p,m),h=U=>{const W=String(U||"").trim().toLowerCase();if(!W||La.has(W))return null;let X=n.filter(O=>O.name.trim().toLowerCase()===W);return X.length===0&&(X=n.filter(O=>O.title&&O.title.trim().toLowerCase()===W)),X.length===0?null:X.length===1?X[0].avatarId:(X.find(O=>O.meta.boundCharacters.some(T=>T.toLowerCase()===t.toLowerCase()))||X[0]).avatarId},A=b(i),g=b(l),k=s?.chat_metadata||{};let v="";const $=b(k?.luker_last_user_persona?.avatar),y=b(k?.persona||k?.user_avatar||k?.tainted_persona);$?v=$:y?v=y:k?.luker_last_user_persona?.name?v=h(k.luker_last_user_persona.name)||"":s?.user_name&&!La.has(String(s.user_name).trim().toLowerCase())&&(v=h(s.user_name)||"");const w=[];let S=0,C=0,L=0,N=0;const c=new Map;for(const U of r){if(!U||typeof U!="object"||U.is_system)continue;const W=Ge(U.send_date??U.timestamp??U.date);W>0&&(w.push(W),W>N&&(N=W));const X=Ge(U.gen_started??U.extra?.gen_started),O=Ge(U.gen_finished??U.extra?.gen_finished);if(X>0&&O>X&&O-X<6e5&&(S+=O-X),U.is_user){C++;let T=b(U.force_avatar)||b(U.extra?.persona||U.persona);!T&&U.name&&(T=h(U.name)||""),T||(T=v||A),T||(String(U.name||"").trim().toLowerCase()==="user"&&d.has("user-default.png")?T="user-default.png":g&&(T=g)),T&&d.has(T)&&c.set(T,(c.get(T)||0)+1)}else L++}if(c.size===0){const U=v||A;U&&d.has(U)&&(C>0||L>0)&&c.set(U,C)}if(c.size===0)return!1;w.sort((U,W)=>U-W);let u=0;if(w.length>=2){for(let U=1;U<w.length;U++){const W=w[U]-w[U-1];W>0&&(u+=W<=10*6e4?W:9e4)}u+=45e3}else(C>0||L>0)&&(u=C*6e4+L*2e4);const f=Math.max(u,S),E=Math.max(1,[...c.values()].reduce((U,W)=>U+W,0)),P=`${e||t}::${a}`;let M=!1;for(const[U,W]of c.entries()){const X=c.size===1?1:Math.max(.1,W/E),O=lt(U),T=O.usageStats.chats[P],V=Math.round(f*X),R=Math.round(L*X),G=Math.max(T?.durationMs||0,V),rt=N||T?.lastChatAt||Date.now();(!T||T.userMsgs!==W||T.aiMsgs!==R||G-(T.durationMs||0)>=3e4||T.charName!==t)&&(M=!0),O.usageStats.chats[P]={charName:t,charAvatar:e||"",chatId:a,userMsgs:W,aiMsgs:R,durationMs:G,lastChatAt:rt}}return M}function Ia(t){if(Array.isArray(t))return t;if(t&&typeof t=="object"){if(Array.isArray(t.messages))return t.messages;if(Array.isArray(t.chat))return t.chat}return[]}function Bt(){try{const t=J(),e=Array.isArray(t.chat)?t.chat:[];if(e.length===0)return;let a="",s="",r="";if(t.groupId){const p=(Array.isArray(t.groups)?t.groups:[]).find(b=>String(b?.id)===String(t.groupId));if(!p)return;const m=String(p.name||p.id||"").trim();if(!m)return;a=`${m} (群聊)`,s=String(p.avatar_url||`group:${p.id}`).trim(),r=String(p.chat_id||t.chatId||(typeof t.getCurrentChatId=="function"?t.getCurrentChatId():"")||"").replace(/\.jsonl$/i,"").trim()}else{const p=Ct();if(!p?.name)return;const m=(Array.isArray(t.characters)?t.characters:[])[p.index];a=p.name,s=p.avatar,r=String(t.chatId||m?.chat||(typeof t.getCurrentChatId=="function"?t.getCurrentChatId():"")||"").replace(/\.jsonl$/i,"").trim()}if(!r)return;const n=st();if(n.length===0)return;const i=bt(),l=t.powerUserSettings||globalThis.power_user||{},d=i||l.default_persona||n[0]?.avatarId||"";Ye({charName:a,charAvatar:s,chatId:r,headerObj:{user_name:t.name1,chat_metadata:t.chatMetadata||globalThis.chat_metadata||{}},messages:e,allPersonas:n,fallbackAvatarId:i,unattributedUserFallbackId:d})&&(F(),D())}catch(t){console.warn(`[${tt}] 记录当前聊天统计跳过:`,t)}}function Ke(t=document.querySelector("#stm_pw_wardrobe_modal")){const e=t?.querySelector(".st-pw-scan-status");if(!e)return;const a=o.wardrobeScanProgress;e.hidden=!a,e.querySelector("[data-pw-scan-label]").textContent=a?.name?`正在扫描统计 · ${a.name}`:"正在扫描统计",e.querySelector("[data-pw-scan-count]").textContent=a?.total?`${a.current} / ${a.total}`:"";const s=e.querySelector("progress");a?.total?(s.max=a.total,s.value=a.current):s.removeAttribute("value"),t.querySelector(".st-pw-home-scan-btn").disabled=o.isScanningHistory,t.querySelector(".st-pw-scan-indicator").hidden=!a}function Qe(t,e,a){o.wardrobeScanProgress={current:t,total:e,name:a},Ke()}async function Ta({silent:t=!1}={}){if(!o.isScanningHistory){o.isScanningHistory=!0,t||(o.scanProgressText="准备扫描…",Qe(0,0,""),F(),B());try{await gt();const e=J(),a=typeof e.getRequestHeaders=="function"?e.getRequestHeaders():{"Content-Type":"application/json"};let s=Array.isArray(e.characters)?e.characters:[];if(s.length>0)o.cachedHostCharacters=s;else try{const h=await fetch("/api/characters/all",{method:"POST",headers:a,body:JSON.stringify({})});if(h.ok){const A=await h.json();Array.isArray(A)&&A.length>0&&(s=A,o.cachedHostCharacters=A)}}catch{}const r=Array.isArray(e.groups)?e.groups:[],n=st(),i=e.powerUserSettings||globalThis.power_user||{},l=bt(),d=i.default_persona||l||(n.length===1?n[0].avatarId:"");let p=0,m=0;const b=s.length+r.length;for(let h=0;h<s.length;h++){const A=s[h],g=String(A?.name||"").trim(),k=String(A?.avatar||"").trim();if(!g||!k)continue;t||(o.scanProgressText=`扫描中 (${h+1}/${b})：${g}`,Qe(h+1,b,g),It({forceRight:!0}));let v=[];try{const S=await fetch("/api/characters/chats",{method:"POST",headers:a,body:JSON.stringify({avatar_url:k,ch_name:g,metadata:!0})});if(S.ok){const C=await S.json();v=Array.isArray(C)?C:Object.values(C||{})}}catch{}if(!Array.isArray(v)||v.length===0)continue;let $=!1;const y=n.filter(S=>S.meta.boundCharacters.some(C=>C.toLowerCase()===g.toLowerCase())),w=y.length===1?y[0].avatarId:"";for(const S of v){const C=String(S?.file_name||S?.file_id||"").trim();if(!C)continue;const L=C.replace(/\.jsonl$/i,"");try{const N=await fetch("/api/chats/get",{method:"POST",headers:a,body:JSON.stringify({ch_name:g,file_name:L,avatar_url:k,allow_not_found:!0})});if(!N.ok)continue;const c=Ia(await N.json());if(!Array.isArray(c)||c.length===0)continue;const u=c[0],f=u&&typeof u=="object"&&!Object.hasOwn(u,"mes")&&(Object.hasOwn(u,"user_name")||Object.hasOwn(u,"chat_metadata")),E=f?{...u,chat_metadata:{...S?.chat_metadata||{},...u.chat_metadata||{}}}:{chat_metadata:S?.chat_metadata||{}},P=f?c.slice(1):c;if(P.length===0)continue;Ye({charName:g,charAvatar:k,chatId:L,headerObj:E,messages:P,allPersonas:n,fallbackAvatarId:w,unattributedUserFallbackId:w||d})&&(m++,$=!0)}catch{}}$&&p++}for(let h=0;h<r.length;h++){const A=r[h],g=String(A?.name||A?.id||"").trim();if(!g)continue;const k=`${g} (群聊)`;t||Qe(s.length+h+1,b,k);const v=String(A?.avatar_url||`group:${A.id}`).trim(),$=new Set;if(A?.chat_id&&$.add(String(A.chat_id).replace(/\.jsonl$/i,"").trim()),Array.isArray(A?.chats))for(const C of A.chats){const L=String(C||"").replace(/\.jsonl$/i,"").trim();L&&$.add(L)}if($.size===0)continue;const y=n.filter(C=>C.meta.boundCharacters.some(L=>L.toLowerCase()===g.toLowerCase())),w=y.length===1?y[0].avatarId:"";let S=!1;for(const C of $)try{const L=await fetch("/api/chats/group/get",{method:"POST",headers:a,body:JSON.stringify({id:C,allow_not_found:!0})});if(!L.ok)continue;const N=Ia(await L.json());if(!Array.isArray(N)||N.length===0)continue;const c=N[0],u=c&&typeof c=="object"&&!Object.hasOwn(c,"mes")&&(Object.hasOwn(c,"user_name")||Object.hasOwn(c,"chat_metadata")),f=u?c:{chat_metadata:{}},E=u?N.slice(1):N;if(E.length===0)continue;Ye({charName:k,charAvatar:v,chatId:C,headerObj:f,messages:E,allPersonas:n,fallbackAvatarId:w,unattributedUserFallbackId:w||d})&&(m++,S=!0)}catch{}S&&p++}if(Bt(),s.length>0||r.length>0){const h=Z();h._autoScannedStatsVersion=2}D(),t||globalThis.toastr?.success?.(`历史统计回溯完成：共扫描识别 ${p} 个角色/群聊、${m} 个聊天档`)}catch(e){console.error(`[${tt}] 历史聊天扫描异常:`,e),t||globalThis.toastr?.error?.(`扫描出错：${e.message}`)}finally{o.isScanningHistory=!1,o.scanProgressText="",o.wardrobeScanProgress=null,Ke(),F(),B()}}}function ce(t=500){if(!(o.isScanningHistory||o.hasCompletedAutoStatsScan)){if(Z()._autoScannedStatsVersion===2){o.hasCompletedAutoStatsScan=!0;return}o.autoStatsScanTimerId||(o.autoStatsScanTimerId=setTimeout(async()=>{if(o.autoStatsScanTimerId=null,!(o.isScanningHistory||o.hasCompletedAutoStatsScan))try{o.hasCompletedAutoStatsScan=!0,await Ta({silent:!0})}catch{}},t))}}function Qt(){try{const t=J(),e=Array.isArray(t.characters)&&t.characters.length>0?t.characters:o.cachedHostCharacters,a=t.characterId!==void 0&&t.characterId!==null?Number(t.characterId):-1,s=r=>r?typeof t.getThumbnailUrl=="function"?t.getThumbnailUrl("avatar",r):`/characters/${encodeURIComponent(r)}`:"";return e.map((r,n)=>({index:n,name:String(r?.name||"").trim(),avatar:String(r?.avatar||"").trim(),avatarUrl:s(r?.avatar),isCurrent:n===a&&Array.isArray(t.characters)&&t.characters.length>0})).filter(r=>r.name)}catch{return[]}}function Ct(){return Qt().find(t=>t.isCurrent)||null}function Je(){const t=new Set;try{const a=J();if(typeof a.getWorldInfoNames=="function")for(const s of a.getWorldInfoNames())typeof s=="string"&&s.trim()&&t.add(s.trim())}catch{}if(Array.isArray(o.hostWorldInfoModule?.world_names))for(const a of o.hostWorldInfoModule.world_names)typeof a=="string"&&a.trim()&&t.add(a.trim());if(Array.isArray(globalThis.world_names))for(const a of globalThis.world_names)typeof a=="string"&&a.trim()&&t.add(a.trim());const e=["#world_editor_select option","#persona_description_lorebook option","#character_world option"];for(const a of e)document.querySelectorAll(a).forEach(s=>{const r=(s.textContent||"").trim(),n=(s.value||"").trim();r&&!r.startsWith("---")&&!r.startsWith("Select")&&!r.includes("None")&&!r.includes("无")&&n!==""&&t.add(r)});return[...t].sort((a,s)=>a.localeCompare(s,"zh-CN"))}function bt(){if(typeof o.hostPersonasModule?.user_avatar=="string"&&o.hostPersonasModule.user_avatar.trim())return o.hostPersonasModule.user_avatar.trim();if(typeof globalThis.user_avatar=="string"&&globalThis.user_avatar.trim())return globalThis.user_avatar.trim();const t=document.querySelector("#user_avatar_block .avatar-container.selected[data-avatar-id]");if(t)return t.getAttribute("data-avatar-id")||"";try{const e=J(),a=e.powerUserSettings||globalThis.power_user;if(a?.chat_metadata?.persona)return a.chat_metadata.persona;if(e.chatMetadata?.persona)return e.chatMetadata.persona;if(a?.personas&&typeof a.personas=="object"){const s=Object.entries(a.personas),r=s.find(([i,l])=>{const d=a.persona_descriptions?.[i]?.description??"";return l===e.name1&&d===(a.persona_description??"")});if(r)return r[0];const n=s.find(([i,l])=>l===e.name1);if(n)return n[0]}if(a?.default_persona)return a.default_persona}catch{}return""}function Is(){if(!o.personaThumbnailUnsupported)try{const t=document.querySelector("#user_avatar_block .avatar-container[data-avatar-id] img[src]")?.getAttribute("src")||"";t&&t.includes("User Avatars/")&&!t.includes("thumbnail")&&(o.personaThumbnailUnsupported=!0)}catch{}}function Rt(t){const e=String(t||"").trim();if(!e)return"img/ai4.png";const a=o.avatarCacheBust.get(e);return`User Avatars/${encodeURIComponent(e)}${a?`?t=${a}`:""}`}function xa(t){const e=String(t||"").trim();if(!e||e==="none")return"";const a=e.match(/url\((['"]?)(.*?)\1\)/i)?.[2]?.trim()||"";return ht(a)?"":a}function ht(t){const e=String(t||"").trim();return!!(!e||e.includes("R0lGODlhAQAB")||e.includes("R0lGODdhAQAB")||e.includes("iVBORw0KGgoAAAANSUhEUgAAAAEAAAAB")||e.startsWith("data:image/")&&e.length<240||e==="about:blank")}function Ze(t){if(!t||typeof t.getAttribute!="function")return"";for(const e of["data-src","data-lazy-src","data-original","data-url","data-echo","data- lazy"]){const a=String(t.getAttribute(e)||"").trim();if(a&&!ht(a))return a}return""}function qa(t){if(typeof t!="string")return!1;const e=t.trim();return!e||e.length>2e6||ht(e)?!1:e.startsWith("https://")||e.startsWith("http://")||e.startsWith("data:image/")||e.startsWith("blob:")||e.startsWith("/user/images/")||e.startsWith("user/images/")||e.startsWith("/assets/")||e.startsWith("assets/")?!0:/\.(png|webp|jpg|jpeg|gif|avif|svg)(\?.*)?$/i.test(e)}function Dt(t,e){const a=String(t||"").trim();if(!a||ht(a)||a.endsWith("img/ai4.png")||a==="img/ai4.png")return!1;if(a.startsWith("blob:")||a.startsWith("data:image/"))return!0;const s=String(e||"").trim(),r=encodeURIComponent(s);try{const n=new URL(a,globalThis.location?.href||"http://127.0.0.1/");if(!(!globalThis.location?.origin||globalThis.location.origin==="null"||n.origin===globalThis.location.origin))return!0;const i=n.pathname||"";if(i.endsWith("/thumbnail")&&n.searchParams.get("type")==="persona"){const l=n.searchParams.get("file")||"";return!!(s&&l&&l!==s)}return i.includes("/User%20Avatars/")||i.includes("/User Avatars/")?!!(s&&!i.endsWith(`/${r}`)&&!i.endsWith(`/${s}`)):!0}catch{return!a.includes("thumbnail?type=persona")&&!a.includes(`User Avatars/${r}`)&&!a.includes(`User Avatars/${s}`)}}function Ts(t){const e=String(t||"").trim();return!e||e.startsWith("blob:")||ht(e)?!1:e.startsWith("data:image/")?e.length<=48e3:!0}function xs(){o.avatarCacheSaveTimer&&clearTimeout(o.avatarCacheSaveTimer),o.avatarCacheSaveTimer=setTimeout(()=>{o.avatarCacheSaveTimer=null,D()},1500)}function Jt(t,e){const a=String(t||"").trim(),s=String(e||"").trim();if(!a||!s||ht(s))return!1;const r=o.resolvedExternalAvatars.get(a);o.resolvedExternalAvatars.set(a,s),o.whitePlaceholderIds.delete(a);try{const n=Z();Ts(s)&&n.avatarUrlCache[a]!==s&&(n.avatarUrlCache[a]=s,xs())}catch{}if(r!==s){try{const n=globalThis.CSS?.escape?globalThis.CSS.escape(a):a.replaceAll('"','\\"');document.querySelectorAll(`#st_pw_inline_left_panel img[data-avatar-id="${n}"], #stm_pw_wardrobe_modal img[data-avatar-id="${n}"], #st_pw_native_persona_helper img[data-avatar-id="${n}"]`).forEach(i=>{i.getAttribute("src")!==s&&(i.dataset.triedExt="1",i.classList.remove("st-pw-placeholder-pending"),i.setAttribute("src",s))})}catch{}return!0}return!1}function de(){let t=0;try{const e=J(),a=e.powerUserSettings||globalThis.power_user||{},s=a.personas&&typeof a.personas=="object"?a.personas:{},r=a.persona_descriptions&&typeof a.persona_descriptions=="object"?a.persona_descriptions:{},n=new Set([...Object.keys(s),...Object.keys(r),...o.diskAvatarSet instanceof Set?[...o.diskAvatarSet]:[]]);if(n.size===0)return 0;const i=p=>{if(qa(p))return p.trim();if(p&&typeof p=="object"&&!Array.isArray(p)){for(const m of["avatarUrl","avatar_url","cloudAvatar","cloud_avatar","customAvatar","custom_avatar","url","src","image","img","icon"])if(qa(p[m]))return p[m].trim()}return""};for(const p of n){const m=r[p];if(!m||typeof m!="object")continue;const b=i(m);b&&Dt(b,p)&&Jt(p,b)&&t++}const l=(p,m=0)=>{if(!p||typeof p!="object"||m>3)return;if(Array.isArray(p)){if(p.length>2e3)return;for(const h of p){if(!h||typeof h!="object")continue;const A=String(h.avatarId||h.avatar||h.id||h.key||h.file||"").trim();if(A&&n.has(A)){const g=i(h);g&&Dt(g,A)&&Jt(A,g)&&t++}}return}const b=Object.entries(p);if(!(b.length>3e3))for(const[h,A]of b){if(n.has(h)){const g=i(A);if(g&&Dt(g,h)){Jt(h,g)&&t++;continue}}A&&typeof A=="object"&&l(A,m+1)}},d=e.extensionSettings||{};for(const[p,m]of Object.entries(d))p===tt||!m||typeof m!="object"||l(m,0);if(typeof globalThis.localStorage<"u")for(let p=0;p<globalThis.localStorage.length;p++){const m=globalThis.localStorage.key(p)||"";if(!/avatar|persona|tuchuang|cloud|img|pic|图床|头像|人设/i.test(m)||m.includes(tt))continue;const b=globalThis.localStorage.getItem(m)||"";if(!(!b||b.length>2e6||b[0]!=="{"&&b[0]!=="["))try{l(JSON.parse(b),0)}catch{}}}catch{}return t}function Pa(t){try{if(!(t instanceof HTMLImageElement)||!t.complete)return!1;const e=t.naturalWidth||0,a=t.naturalHeight||0;if(e===0||a===0)return!1;if(e<=4&&a<=4)return!0;if(!o._probeCanvas&&typeof document.createElement=="function"){const h=document.createElement("canvas");typeof h.getContext=="function"&&(h.width=6,h.height=6,o._probeCanvas=h)}const s=o._probeCanvas?.getContext?.("2d",{willReadFrequently:!0});if(!s)return!1;s.clearRect(0,0,6,6),s.drawImage(t,0,0,6,6);const r=s.getImageData(0,0,6,6).data;let n=255,i=0,l=255,d=0,p=255,m=0,b=255;for(let h=0;h<r.length;h+=4){const A=r[h],g=r[h+1],k=r[h+2],v=r[h+3];A<n&&(n=A),A>i&&(i=A),g<l&&(l=g),g>d&&(d=g),k<p&&(p=k),k>m&&(m=k),v<b&&(b=v)}return b===0&&i===0&&d===0&&m===0||b>=240&&n>=235&&l>=235&&p>=235&&i-n<=6&&d-l<=6&&m-p<=6}catch{return!1}}function pe(){let t=0;try{const e=document.querySelector("#user_avatar_block");if(!e)return 0;e.querySelectorAll(".avatar-container[data-avatar-id]").forEach(a=>{const s=a.getAttribute("data-avatar-id")?.trim();if(!s)return;const r=a.querySelector(".avatar"),n=a.querySelectorAll("img");for(const i of n){const l=Ze(i),d=[l,i.getAttribute("src"),i.currentSrc];for(const m of d){const b=String(m||"").trim();if(!(!b||ht(b))&&Dt(b,s)){Jt(s,b)&&t++;return}}const p=String(l||i.currentSrc||i.getAttribute("src")||"").trim();if(p&&!ht(p)&&o.whitePlaceholderIds.has(s)&&(l||i.complete&&i.naturalWidth>4&&!Pa(i))){o.whitePlaceholderIds.delete(s),o.avatarCacheBust.set(s,Date.now()),Jt(s,`${p}${p.includes("?")?"&":"?"}t=${Date.now()}`),t++;return}}for(const i of[r,a]){if(!i)continue;const l=xa(i.style?.backgroundImage);if(l&&Dt(l,s)){Jt(s,l)&&t++;return}}})}catch{}return t}function Ae(t){t&&(t.classList?.remove?.("st-pw-left-taken","st-pw-harvesting-col"),Array.from(t.children||[]).forEach(e=>{!e||!e.style||e.dataset?.stPwHiddenNative==="1"&&(delete e.dataset.stPwHiddenNative,e.style.removeProperty?.("display"),e.style.removeProperty?.("position"),e.style.removeProperty?.("left"),e.style.removeProperty?.("top"),e.style.removeProperty?.("width"),e.style.removeProperty?.("height"),e.style.removeProperty?.("overflow"),e.style.removeProperty?.("opacity"),e.style.removeProperty?.("pointer-events"),e.style.removeProperty?.("clip-path"),e.style.removeProperty?.("z-index"))}))}function Xe(t){if(t){if(!Z().enhanceNativePersonaPanel||o.useRawNativeLeftList){Ae(t);return}t.classList?.add?.("st-pw-left-taken"),o.isHarvestingAvatars?t.classList?.add?.("st-pw-harvesting-col"):t.classList?.remove?.("st-pw-harvesting-col"),Array.from(t.children||[]).forEach(e=>{!e||!e.style||e.id==="st_pw_inline_left_panel"||e.id==="form_upload_avatar"||(e.dataset&&(e.dataset.stPwHiddenNative="1"),o.isHarvestingAvatars&&e.id==="user_avatar_block"?(e.style.removeProperty?.("display"),e.style.setProperty?.("position","fixed","important"),e.style.setProperty?.("left","0","important"),e.style.setProperty?.("top","0","important"),e.style.setProperty?.("width","1px","important"),e.style.setProperty?.("height","1px","important"),e.style.setProperty?.("overflow","hidden","important"),e.style.setProperty?.("opacity","0.0001","important"),e.style.setProperty?.("pointer-events","none","important"),e.style.setProperty?.("clip-path","inset(50%)","important"),e.style.setProperty?.("z-index","-9999","important")):e.style.setProperty?.("display","none","important"))})}}async function ta({manual:t=!1}={}){if(de(),pe(),o.isHarvestingAvatars||!t&&o.hasCompletedFullHarvestThisSession&&o.whitePlaceholderIds.size===0)return;o.isHarvestingAvatars=!0,o.hasCompletedFullHarvestThisSession=!0;const e=o.resolvedExternalAvatars.size,a=document.querySelector("#PersonaManagement"),s=document.querySelector("#PersonaManagement .persona_management_left_column"),r=!!(a&&a.classList.contains("closedDrawer"));r&&a.classList.add("st-pw-harvesting-drawer"),Xe(s);try{await yt();const n=J().accountStorage||globalThis.localStorage,i="Personas_PerPage",l=n?.getItem?.(i)??null;if(!o.useRawNativeLeftList&&typeof o.hostPersonasModule?.getUserAvatars=="function")try{n?.setItem?.(i,"1000"),await o.hostPersonasModule.getUserAvatars(!0,bt())}catch(d){console.warn(`[${tt}] 唤醒原生 getUserAvatars 采集跳过:`,d)}finally{l!=null?n?.setItem?.(i,String(l)):n?.removeItem?.(i)}for(const d of[120,450,1100,2400])await new Promise(p=>setTimeout(p,d)),de(),pe()}finally{r&&a&&a.classList.remove("st-pw-harvesting-drawer"),o.isHarvestingAvatars=!1,Xe(s)}if(t){const n=Math.max(0,o.resolvedExternalAvatars.size-e);F(),B(),globalThis.toastr?.success?.(n>0?`已同步捕获 ${n} 个云端/美化头像（共缓存 ${o.resolvedExternalAvatars.size} 个）`:"已同步刷新人设与头像列表")}}function ea(t=220){o.isHarvestingAvatars||o.hasCompletedFullHarvestThisSession||o.harvestTimerId||(o.harvestTimerId=setTimeout(()=>{o.harvestTimerId=null,ta({manual:!1})},t))}function qs(){if(typeof MutationObserver>"u")return;const t=document.querySelector("#PersonaManagement");if(!t)return;let e=null;const a=()=>{e&&clearTimeout(e),e=setTimeout(()=>{e=null,pe()>0&&!o.hasCompletedFullHarvestThisSession&&ea(180)},80)},s=new MutationObserver(r=>{let n=!1,i=!1;const l=document.querySelector("#user_avatar_block");for(const d of r)d.target===t&&d.attributeName==="class"?t.classList.contains("openDrawer")&&(n=!0):l&&(d.target===l||l.contains(d.target))&&(i=!0);n?(It(),a()):i&&a()});s.observe(t,{attributes:!0,attributeFilter:["class","src","style","data-src","data-lazy-src"],childList:!0,subtree:!0}),o.disposers.push(()=>{e&&clearTimeout(e),s.disconnect()})}function Ce(t){const e=String(t||"").trim();if(!e)return"img/ai4.png";Is();const a=o.avatarCacheBust.get(e);if(!a){const s=o.resolvedExternalAvatars.get(e);if(s&&!ht(s))return s;try{const r=globalThis.CSS?.escape?globalThis.CSS.escape(e):e.replaceAll('"','\\"'),n=document.querySelector(`#user_avatar_block .avatar-container[data-avatar-id="${r}"]`);if(n){const i=n.querySelector("img"),l=Ze(i);if(l)return Dt(l,e)&&o.resolvedExternalAvatars.set(e,l),l;const d=i?.getAttribute("src")?.trim()||"";if(d&&!ht(d))return Dt(d,e)&&o.resolvedExternalAvatars.set(e,d),d;const p=xa(n.querySelector(".avatar")?.style?.backgroundImage||n.style?.backgroundImage);if(p&&Dt(p,e))return o.resolvedExternalAvatars.set(e,p),p}}catch{}try{const r=Z().avatarUrlCache?.[e];if(r&&!ht(r))return r}catch{}}if(!o.personaThumbnailUnsupported)try{const s=J();if(typeof s.getThumbnailUrl=="function"){const r=s.getThumbnailUrl("persona",e);return a?`${r}${r.includes("?")?"&":"?"}t=${a}`:r}}catch{}return Rt(e)}function Wt(t){!t||t.dataset.avatarErrBound==="1"||(t.dataset.avatarErrBound="1",t.addEventListener("load",e=>{const a=e.target;if(!(a instanceof HTMLImageElement))return;const s=a.getAttribute("data-avatar-id");if(!s)return;const r=a.getAttribute("src")||"";if(r.endsWith("img/ai4.png")){a.classList.remove("st-pw-placeholder-pending");return}if(ht(r)){const n=Ze(a)||a.getAttribute("data-real-src")||"";if(n&&!ht(n)&&!a.dataset.restoredRealSrc){a.dataset.restoredRealSrc="1",a.classList.remove("b-lazy","lazyload"),a.classList.add("b-loaded","loaded"),a.setAttribute("data-loaded","true"),a.setAttribute("src",n);return}}if(Pa(a)){const n=o.resolvedExternalAvatars.get(s)||Z().avatarUrlCache?.[s]||"";if(n&&n!==r&&!a.dataset.triedExt){a.dataset.triedExt="1",a.setAttribute("src",n);return}const i=a.getAttribute("data-fallback-src")||Rt(s);if(!a.dataset.triedDirect&&r!==i&&r.includes("thumbnail")){a.dataset.triedDirect="1",a.setAttribute("src",i);return}a.classList.add("st-pw-placeholder-pending"),o.whitePlaceholderIds.add(s),ea(150)}else a.classList.remove("st-pw-placeholder-pending"),o.whitePlaceholderIds.delete(s)},!0),t.addEventListener("error",e=>{const a=e.target;if(!(a instanceof HTMLImageElement))return;const s=a.getAttribute("data-avatar-id");if(!s)return;const r=a.getAttribute("src")||"",n=a.getAttribute("data-fallback-src")||Rt(s);try{const i=Z();i.avatarUrlCache?.[s]===r&&(delete i.avatarUrlCache[s],o.resolvedExternalAvatars.delete(s),o.hasCompletedFullHarvestThisSession=!1,ea(250))}catch{}if(!a.dataset.triedDirect&&r!==n){a.dataset.triedDirect="1",r.includes("thumbnail")&&r.includes("persona")&&(o.personaThumbnailUnsupported=!0,document.querySelectorAll("img[data-avatar-id][data-fallback-src]").forEach(i=>{const l=i.getAttribute("src")||"",d=i.getAttribute("data-fallback-src")||"";i!==a&&!i.dataset.triedDirect&&d&&l.includes("thumbnail")&&l.includes("persona")&&(i.dataset.triedDirect="1",i.setAttribute("src",d))})),a.setAttribute("src",n);return}a.dataset.triedDefault||(a.dataset.triedDefault="1",a.classList.remove("st-pw-placeholder-pending"),a.setAttribute("src","img/ai4.png"))},!0))}async function aa({targetAvatarId:t=""}={}){if(t){const a=document.querySelector("#avatar_upload_overwrite"),s=document.querySelector("#avatar_upload_file");if(a&&s){a.value=t,s.click();return}bt()!==t&&await be(t,{allowChatAutoLock:!1});const r=document.querySelector("#persona_set_image_button");if(r){r.click();return}return}const e=document.querySelector("#user_avatar_block .avatar_upload");if(e)e.click();else{const a=document.querySelector("#avatar_upload_overwrite");a&&(a.value=""),document.querySelector("#avatar_upload_file")?.click()}}function ue(t){if(!t||typeof t!="object")return[];if(typeof o.hostPersonasModule?.getDedicatedPersonaEntriesFromCharacter=="function")try{const a=o.hostPersonasModule.getDedicatedPersonaEntriesFromCharacter(t);if(Array.isArray(a))return a}catch{}const e=t?.data?.extensions?.luker?.dedicated_personas;if(Array.isArray(e))return e;if(typeof t?.json_data=="string"&&t.json_data.trim())try{const a=JSON.parse(t.json_data)?.data?.extensions?.luker?.dedicated_personas;if(Array.isArray(a))return a}catch{}return[]}function st(){let t=null;try{t=J()}catch{}const e=t?.powerUserSettings||globalThis.power_user||{},a=e.personas&&typeof e.personas=="object"?e.personas:{},s=e.persona_descriptions&&typeof e.persona_descriptions=="object"?e.persona_descriptions:{},r=Array.isArray(t?.characters)&&t.characters.length>0?t.characters:o.cachedHostCharacters,n=Qt(),i=new Map(n.map($=>[$.avatar,$])),l=new Map(n.map($=>[$.name.toLowerCase(),$])),d=Array.isArray(t?.groups)?t.groups:[],p=new Map(d.map($=>[String($.id),String($.name||$.id)])),m=bt(),b=new Map,h=o.diskAvatarFetched&&o.diskAvatarSet instanceof Set&&o.diskAvatarSet.size>0;let A=0,g=0;for(const[$,y]of Object.entries(a)){const w=String($||"").trim();if(!w)continue;const S=w===m;if(h&&!o.diskAvatarSet.has(w)&&!S){A++;continue}const C=s[w]||{},L=String(C.lorebook||S&&e.persona_description_lorebook||""),N=Array.isArray(C.connections)?C.connections:[];b.set(w,{avatarId:w,name:String(y||w),description:String(C.description??(S?e.persona_description??"":"")),lorebook:L,position:C.position,depth:C.depth,role:C.role,title:String(C.title??""),connections:N,lukerDedicatedChars:[],isLukerCharacterOnly:!1,avatarUrl:Ce(w),isActive:S})}const k=($,y,w)=>{if(b.has($))return b.get($);const S=String(y||"").trim().toLowerCase(),C=String(w||"").trim();if(!S)return null;for(const L of b.values())if(L.name.trim().toLowerCase()===S&&L.description.trim()===C)return L;for(const L of b.values())if(L.name.trim().toLowerCase()===S&&(!C||!L.description.trim()))return L;return null};for(const $ of r){const y=String($?.name||"").trim(),w=String($?.avatar||"").trim();if(!y)continue;const S=ue($);for(const C of S){const L=String(C?.avatar||"").trim(),N=String(C?.name||L).trim();if(!L&&!N)continue;const c=String(C?.description??""),u=!!(L&&L===m),f=k(L,N,c);if(f)f.avatarId!==L&&g++,f.lukerDedicatedChars.includes(y)||f.lukerDedicatedChars.push(y),!f.description&&c&&(f.description=c),!f.lorebook&&C.lorebook&&(f.lorebook=String(C.lorebook)),u&&(f.isActive=!0);else{const E=L||`luker_dedicated__${y}__${N}.png`;if(h&&L&&!o.diskAvatarSet.has(L)&&!c.trim()&&!u){A++;continue}b.set(E,{avatarId:E,name:N||E,description:String(c||(u?e.persona_description??"":"")),lorebook:String(C.lorebook||u&&e.persona_description_lorebook||""),position:C.position,depth:C.depth,role:C.role,title:String(C.title??""),connections:[],lukerDedicatedChars:[y],lukerCharacterAvatars:w?[w]:[],isLukerCharacterOnly:!0,avatarUrl:Ce(E),isActive:u})}}}if(o.lastExcludedOrphanCount=A,o.lastMergedDuplicateCount=g,document.querySelectorAll("#user_avatar_block .avatar-container[data-avatar-id]").forEach($=>{const y=$.getAttribute("data-avatar-id");if(!y)return;const w=$.querySelector(".ch_name")?.textContent?.trim()||$.getAttribute("title")||y,S=$.querySelector(".ch_description")?.textContent?.trim()||"",C=Ce(y),L=$.classList.contains("selected")||y===m,N=s[y]||{};if(!b.has(y))b.set(y,{avatarId:y,name:w,description:String(N.description??S),lorebook:String(N.lorebook??""),title:String(N.title??""),connections:Array.isArray(N.connections)?N.connections:[],lukerDedicatedChars:[],isLukerCharacterOnly:!1,avatarUrl:C,isActive:L});else{const c=b.get(y);L&&(c.isActive=!0),C&&(c.avatarUrl=C)}}),!(typeof o.hostPersonasModule?.getDedicatedPersonaEntriesFromCharacter=="function"||typeof o.hostPersonasModule?.setCharacterDedicatedPersonaEntries=="function")&&h){for(const $ of o.diskAvatarSet)if(!b.has($)){const y=s[$]||{},w=$==="user-default.png"||$===m&&t?.name1?String(t?.name1||"User"):$.replace(/\.(png|webp|jpg|jpeg|gif)$/i,"");b.set($,{avatarId:$,name:String(a[$]||w),description:String(y.description??($===m?e.persona_description??"":"")),lorebook:String(y.lorebook??($===m?e.persona_description_lorebook??"":"")),title:String(y.title??""),connections:Array.isArray(y.connections)?y.connections:[],lukerDedicatedChars:[],isLukerCharacterOnly:!1,avatarUrl:Ce($),isActive:$===m})}}const v=[...b.values()];for(const $ of v){const y=lt($.avatarId),w=new Set(y.boundCharacters.filter(Boolean));for(const S of $.lukerDedicatedChars||[])S&&w.add(S);for(const S of $.connections)if(S?.id){if(S.type==="character"){const C=i.get(S.id)?.name||String(S.id).replace(/\.(png|webp|jpg|jpeg)$/i,"");C&&w.add(C)}else if(S.type==="group"){const C=p.get(String(S.id));C&&w.add(C)}}y.boundCharacters=[...w],$.meta=y,$.resolvedChars=y.boundCharacters.map(S=>{const C=l.get(S.toLowerCase());return{name:S,avatar:C?.avatar||"",avatarUrl:C?.avatarUrl||"",isCurrent:!!C?.isCurrent}})}return v}function sa(t){return Tt(String(t||"").replaceAll("/","·"))}function Ee(t){const e=new Map;for(const a of t||[]){const s=sa(a?.name);if(!s)continue;const r=s.toLowerCase();e.has(r)||e.set(r,{name:s,keyLower:r,members:[]}),e.get(r).members.push(a)}return[...e.values()].filter(a=>a.members.length>=2).sort((a,s)=>s.members.length!==a.members.length?s.members.length-a.members.length:a.name.localeCompare(s.name,"zh-CN"))}function Ps(t){const e=Z(),a=Array.isArray(t)?t:st(),s=Ee(a);if(s.length===0)return{groupCount:0,memberCount:0};const r=[...new Set(e.groups.filter(Boolean))];let n=0,i=0;for(const l of s){const d=r.find(m=>{const b=nt(m);return m.toLowerCase()===l.keyLower||b.isSubgroup&&b.child.toLowerCase()===l.keyLower})||l.name;e.groups.includes(d)||e.groups.push(d),Array.isArray(e.excludedAutoSameNames)&&(e.excludedAutoSameNames=e.excludedAutoSameNames.filter(m=>String(m||"").trim().toLowerCase()!==l.keyLower));for(const m of l.members)Kt(lt(m.avatarId),d),i++;o.collapsedSections.delete(`group:${d}`);const p=nt(d);p.isSubgroup&&o.collapsedSections.delete(`gparent:${p.parent}`),n++}return $t(),F(),D(),{groupCount:n,memberCount:i}}function Zt(t){const e=Z(),a=Qt(),s=new Map(a.map(g=>[g.name.toLowerCase(),g])),r=Ct(),n=new Map;for(const g of t)for(const k of g.meta.boundCharacters){const v=String(k||"").trim();if(!v)continue;const $=v.toLowerCase();if(!n.has($)){const y=s.get($);n.set($,{id:`char:${v}`,type:"character",name:y?.name||v,avatarUrl:y?.avatarUrl||"",isCurrentChar:!!(r&&r.name.toLowerCase()===$),members:[]})}n.get($).members.push(g)}const i=[...n.values()].sort((g,k)=>g.isCurrentChar!==k.isCurrentChar?g.isCurrentChar?-1:1:k.members.length!==g.members.length?k.members.length-g.members.length:g.name.localeCompare(k.name,"zh-CN")),l=new Set(e.groups.filter(Boolean));for(const g of t)for(const k of it(g.meta))l.add(k);const d=Ee(t),p=new Map,m=new Map;if(e.autoGroupSameName&&d.length>0){const g=new Set((e.excludedAutoSameNames||[]).map(v=>String(v||"").trim().toLowerCase())),k=[...l];for(const v of d){const $=k.find(y=>{const w=nt(y);return y.toLowerCase()===v.keyLower||w.isSubgroup&&w.child.toLowerCase()===v.keyLower});$?(p.set(v.keyLower,$),m.set($,{bucket:v,isAutoOnly:!1})):g.has(v.keyLower)||(l.add(v.name),p.set(v.keyLower,v.name),m.set(v.name,{bucket:v,isAutoOnly:!0}))}}const b=new Set,h=ba([...l],Array.isArray(e.wardrobeGroupOrder)?e.wardrobeGroupOrder:[]).map(g=>{const k=m.get(g)||null,v=t.filter(y=>{if(Fe(y.meta,g))return!0;if(e.autoGroupSameName){const w=sa(y.name).toLowerCase();if(w&&p.get(w)===g)return!0}return!1});for(const y of v)b.add(y.avatarId);const $=v.find(y=>y.isActive)||v[0]||null;return{id:`group:${g}`,type:"group",name:g,isSameNameGroup:!!k,isAutoSameNameOnly:!!k?.isAutoOnly,repAvatarUrl:k&&$?$.avatarUrl:"",members:v}}),A=t.filter(g=>g.meta.boundCharacters.length===0&&!b.has(g.avatarId));return{characterGroups:i,customGroups:h,ungroupedMembers:A,sameNameBuckets:d}}async function xt(t,e,{skipRefresh:a=!1}={}){const s=String(e||"").trim();if(!t||!s)return;const r=lt(t);r.boundCharacters.some(n=>n.toLowerCase()===s.toLowerCase())||r.boundCharacters.push(s);try{const n=J(),i=Array.isArray(n.characters)&&n.characters.length>0?n.characters:o.cachedHostCharacters,l=Ct()?.avatar||"",d=i.filter(b=>String(b?.name||"").trim().toLowerCase()===s.toLowerCase()).sort((b,h)=>b?.avatar===l?-1:h?.avatar===l?1:0),p=n.powerUserSettings||globalThis.power_user;if(p){p.persona_allow_multi_connections=!0;const b=document.querySelector("#persona_allow_multi_connections");b&&(b.checked=!0)}const m=typeof o.hostPersonasModule?.setCharacterDedicatedPersonaEntries=="function";for(const b of d)if(m)ue(b).length>0&&Object.values(Z().profiles||{}).filter(h=>Array.isArray(h?.boundCharacters)&&h.boundCharacters.some(A=>String(A||"").trim().toLowerCase()===s.toLowerCase())).length>=2&&await o.hostPersonasModule.setCharacterDedicatedPersonaEntries(b.avatar,[],{restoreRemovedToGlobal:!0});else if(b?.avatar&&p){p.persona_descriptions||(p.persona_descriptions={}),p.persona_descriptions[t]||(p.persona_descriptions[t]={description:"",position:0,depth:2,role:0,lorebook:"",title:"",connections:[]}),Array.isArray(p.persona_descriptions[t].connections)||(p.persona_descriptions[t].connections=[]);const h=p.persona_descriptions[t].connections;h.some(A=>A.type==="character"&&A.id===b.avatar)||h.push({type:"character",id:b.avatar})}a||(o.hostPersonasModule?.updatePersonaConnectionsAvatarList?.(),o.hostPersonasModule?.updatePersonaUIStates?.())}catch{}a||(F(),D(),B())}async function Xt(t,e,{skipRefresh:a=!1}={}){const s=String(e||"").trim();if(!t||!s)return;const r=lt(t);r.boundCharacters=r.boundCharacters.filter(n=>n.toLowerCase()!==s.toLowerCase());try{const n=J(),i=Array.isArray(n.characters)&&n.characters.length>0?n.characters:o.cachedHostCharacters,l=Ct()?.avatar||"",d=i.filter(m=>String(m?.name||"").trim().toLowerCase()===s.toLowerCase()).sort((m,b)=>m?.avatar===l?-1:b?.avatar===l?1:0),p=n.powerUserSettings||globalThis.power_user;for(const m of d){if(m?.avatar&&typeof o.hostPersonasModule?.setCharacterDedicatedPersonaEntries=="function"){const b=ue(m),h=b.filter(A=>String(A?.avatar||"").trim()!==t);h.length!==b.length&&await o.hostPersonasModule.setCharacterDedicatedPersonaEntries(m.avatar,h,{restoreRemovedToGlobal:!0})}m?.avatar&&Array.isArray(p?.persona_descriptions?.[t]?.connections)&&(p.persona_descriptions[t].connections=p.persona_descriptions[t].connections.filter(b=>!(b.type==="character"&&b.id===m.avatar)))}a||(o.hostPersonasModule?.updatePersonaConnectionsAvatarList?.(),o.hostPersonasModule?.updatePersonaUIStates?.())}catch{}a||(F(),D(),B())}function Ft(){const t=new Set(st().map(e=>e.avatarId));for(const e of[...o.multiSelectedIds])t.has(e)||o.multiSelectedIds.delete(e);return[...o.multiSelectedIds]}function me(){const t=o.multiSelectedIds.size,e=t>0;document.querySelectorAll("#st_pw_inline_left_panel .st-pw-persona-item[data-avatar-id], #stm_pw_wardrobe_modal .st-pw-persona-item[data-avatar-id]").forEach(a=>{const s=a.getAttribute("data-avatar-id")||"",r=o.multiSelectedIds.has(s);a.classList.toggle("is-multi-checked",r);const n=a.querySelector(".st-pw-multi-check");n&&n.checked!==r&&(n.checked=r)}),document.querySelectorAll(".st-pw-multi-count-num").forEach(a=>{a.textContent=String(t)}),document.querySelectorAll(".st-pw-toggle-multi-btn").forEach(a=>{o.multiSelectMode?(a.classList.add("is-active-mode"),a.innerHTML=`<i class="fa-solid fa-check-double"></i> 完成${t>0?` (${t})`:""}`):(a.classList.remove("is-active-mode"),a.innerHTML='<i class="fa-solid fa-square-check"></i> 多选')}),document.querySelectorAll(".st-pw-multi-group-select, .st-pw-multi-char-select, .st-pw-multi-book-select, .st-pw-multi-fav-on, .st-pw-multi-fav-off, .st-pw-multi-export, .st-pw-multi-delete, .st-pw-multi-clear, [data-pw-needs-selection]").forEach(a=>{a.disabled=!e}),document.querySelectorAll("[data-pw-bulk-gate]").forEach(a=>a.setAttribute("aria-disabled",String(!e)))}async function Ma(t){const e=Ft();if(e.length===0)return;const a=Z();if(t==="__new__"){Lt({mode:"create_group",preselectedIds:e,onSaved:()=>{o.multiSelectedIds.clear(),B()}});return}if(t==="__ungroup__"){for(const r of e)Ht(lt(r),[]);o.multiSelectedIds.clear(),F(),D(),B(),globalThis.toastr?.success?.(`已清空 ${e.length} 个 User 的全部自定义分组`);return}if(String(t||"").startsWith("remove:")){const r=String(t).slice(7).trim();if(!r)return;for(const n of e)le(lt(n),r);o.multiSelectedIds.clear(),F(),D(),B(),globalThis.toastr?.success?.(`已将 ${e.length} 个 User 从分组「${r}」移出`);return}const s=String(t||"").replace(/^add:/,"").trim();if(s){a.groups.includes(s)||a.groups.push(s);for(const r of e)Kt(lt(r),s);o.collapsedSections.delete(`group:${s}`),$t(),o.multiSelectedIds.clear(),F(),D(),B(),globalThis.toastr?.success?.(`已将 ${e.length} 个 User 加入分组「${s}」`)}}async function Na(t){const e=Ft();if(e.length===0||!t)return;if(t==="__clear_all_chars__"){if(!await kt("批量解绑角色卡",`确定清空所选 ${e.length} 个 User 身上的全部角色连线/绑定吗？`))return;const s=st(),r=new Map(s.map(n=>[n.avatarId,n]));for(const n of e){const i=[...r.get(n)?.meta?.boundCharacters||[]];for(const d of i)await Xt(n,d,{skipRefresh:!0});const l=lt(n);l.boundCharacters=[];try{const d=J().powerUserSettings||globalThis.power_user;Array.isArray(d?.persona_descriptions?.[n]?.connections)&&(d.persona_descriptions[n].connections=[])}catch{}}o.hostPersonasModule?.updatePersonaConnectionsAvatarList?.(),o.hostPersonasModule?.updatePersonaUIStates?.(),o.multiSelectedIds.clear(),F(),D(),B(),globalThis.toastr?.success?.(`已清空 ${e.length} 个 User 的全部角色绑定`);return}let a=t;if(t==="__custom_char__"){const s=await ne("批量绑定到角色名","",{subtitle:`将选中的 ${e.length} 个 User 绑定到同一角色组`,placeholder:"输入角色名称…"});if(!s||!s.trim())return;a=s.trim()}await yt();for(const s of e)await xt(s,a,{skipRefresh:!0});o.hostPersonasModule?.updatePersonaConnectionsAvatarList?.(),o.hostPersonasModule?.updatePersonaUIStates?.(),o.collapsedSections.delete(`char:${a}`),$t(),o.multiSelectedIds.clear(),F(),D(),B(),globalThis.toastr?.success?.(`已将 ${e.length} 个 User 绑定到角色「${a}」`)}async function Ms(t){if(!t)return!1;const e=st().find(r=>r.avatarId===t),a=[...e?.meta?.boundCharacters||[]];if(a.length===0||!await kt("清空绑定角色卡",`确定清空「${e?.name||t}」绑定的全部 ${a.length} 张角色卡吗？`))return!1;await yt();for(const r of a)await Xt(t,r,{skipRefresh:!0});const s=lt(t);s.boundCharacters=[];try{const r=J().powerUserSettings||globalThis.power_user;Array.isArray(r?.persona_descriptions?.[t]?.connections)&&(r.persona_descriptions[t].connections=[])}catch{}return o.expandedBoundCharsForAvatar.delete(t),o.hostPersonasModule?.updatePersonaConnectionsAvatarList?.(),o.hostPersonasModule?.updatePersonaUIStates?.(),F(),D(),B(),globalThis.toastr?.success?.(`已清空「${e?.name||t}」的 ${a.length} 个角色绑定`),!0}async function Ua(t){const e=Ft();if(e.length===0||!t)return;const a=t==="__clear_book__"?"":String(t).trim();await yt();for(const s of e)await Le(s,{lorebook:a});F(),D(),B(),globalThis.toastr?.success?.(a?`已为 ${e.length} 个 User 批量绑定主世界书「${a}」`:`已解绑 ${e.length} 个 User 的主世界书`)}function ja(t){const e=Ft();if(e.length!==0){for(const a of e){const s=lt(a);s.favorite=!!t}F(),D(),B(),globalThis.toastr?.success?.(t?`已批量收藏 ${e.length} 个 User`:`已取消 ${e.length} 个 User 的收藏`)}}async function Oa(t=null){const e=t?[t]:Ft();if(e.length===0)return;const a=bt(),s=[],r=[];for(const g of e)g==="user-default.png"||g===a||g.startsWith("luker_dedicated__")?s.push(g):r.push(g);if(r.length===0){globalThis.toastr?.warning?.("当前正在使用的人设与系统默认人设受保护，不可在批量操作中直接删除");return}const n=st(),i=new Map(n.map(g=>[g.avatarId,g.name])),l=r.slice(0,6).map(g=>i.get(g)||g).join("、"),d=s.length>0?`
（已自动跳过 ${s.length} 个当前使用中/默认保护人设）`:"";if(!await kt(t?"删除人设":`批量删除 ${r.length} 个人设`,`确定永久删除「${l}${r.length>6?"…":""}」共 ${r.length} 个人设及其头像吗？此操作不可撤销！${d}`))return;const p=J(),m=typeof p.getRequestHeaders=="function"?p.getRequestHeaders():{"Content-Type":"application/json"},b=p.powerUserSettings||globalThis.power_user||{},h=Z();let A=0;for(const g of r)if(g!==bt())try{(await fetch("/api/avatars/delete",{method:"POST",headers:m,body:JSON.stringify({avatar:g})})).ok&&(A++,b.personas&&delete b.personas[g],b.persona_descriptions&&delete b.persona_descriptions[g],b.default_persona===g&&(b.default_persona=null),delete h.profiles[g],h.avatarUrlCache&&delete h.avatarUrlCache[g],o.multiSelectedIds.delete(g))}catch(k){console.warn(`[${tt}] 批量删除 ${g} 跳过:`,k)}await gt();try{await o.hostPersonasModule?.getUserAvatars?.(!0,bt())}catch{}if(F(),D(),B(),A===0){globalThis.toastr?.warning?.("未删除任何人设，请确认它没有在使用中。");return}globalThis.toastr?.success?.(`已删除 ${A} 个人设${s.length?`（保留 ${s.length} 个受保护项）`:""}`)}async function be(t,{allowChatAutoLock:e=!1}={}){if(!t)return!1;await yt();const a=st().find(v=>v.avatarId===t),s=()=>{try{const v=lt(t);v.lastUsedAt=Date.now(),D()}catch{}},r=J(),n=r?.powerUserSettings||globalThis.power_user,i=r?.chatMetadata||globalThis.chat_metadata,l=!e&&!!(i&&typeof i=="object"),d=l?Object.hasOwn(i,"persona"):!1,p=l?i.persona:void 0,m=l?Object.hasOwn(i,"last_user_persona"):!1,b=l&&i.last_user_persona?structuredClone(i.last_user_persona):void 0,h=l?Object.hasOwn(i,"luker_last_user_persona"):!1,A=l&&i.luker_last_user_persona?structuredClone(i.luker_last_user_persona):void 0,g=n?.persona_auto_lock,k=()=>{l&&(n&&(n.persona_auto_lock=g),i&&(d?i.persona=p:delete i.persona,m?i.last_user_persona=b:delete i.last_user_persona,h?i.luker_last_user_persona=A:delete i.luker_last_user_persona))};l&&n&&(n.persona_auto_lock=!1);try{if(typeof o.hostPersonasModule?.setUserAvatar=="function")return await o.hostPersonasModule.setUserAvatar(t,l?{syncChatPersona:!1}:void 0),k(),s(),globalThis.toastr?.success?.(`已切换：${a?.name||t}`),B(),!0;const v=CSS.escape?CSS.escape(t):t.replaceAll('"','\\"'),$=document.querySelector(`#user_avatar_block .avatar-container[data-avatar-id="${v}"]`);if($)return $.click(),k(),s(),globalThis.toastr?.success?.(`已切换：${a?.name||t}`),B(),!0;try{if(typeof r.executeSlashCommandsWithOptions=="function")return await r.executeSlashCommandsWithOptions(`/persona-set mode=lookup "${t}"`),k(),s(),globalThis.toastr?.success?.(`已切换：${a?.name||t}`),B(),!0}catch(y){console.warn(`[${tt}] /persona-set 切换失败:`,y)}}finally{k()}return!1}async function Le(t,{description:e,lorebook:a}){try{const s=J(),r=s.powerUserSettings||globalThis.power_user,n=t===bt(),i=!!(r?.personas&&Object.hasOwn(r.personas,t));if(r&&((i||!r.persona_descriptions?.[t])&&(r.persona_descriptions||(r.persona_descriptions={}),i&&!r.persona_descriptions[t]&&(r.persona_descriptions[t]={description:"",position:0,depth:2,role:0,lorebook:"",title:"",connections:[]})),e!==void 0&&(r.persona_descriptions?.[t]&&(r.persona_descriptions[t].description=e),n&&(r.persona_description=e)),a!==void 0&&(r.persona_descriptions?.[t]&&(r.persona_descriptions[t].lorebook=a),n&&(r.persona_description_lorebook=a))),typeof o.hostPersonasModule?.setCharacterDedicatedPersonaEntries=="function"){const l=Array.isArray(s.characters)?s.characters:[];for(const d of l){if(!d?.avatar)continue;const p=ue(d),m=p.findIndex(b=>String(b?.avatar||"").trim()===t);if(m!==-1){const b=p.map((h,A)=>A!==m?h:{...h,...e!==void 0?{description:e}:{},...a!==void 0?{lorebook:a}:{}});await o.hostPersonasModule.setCharacterDedicatedPersonaEntries(d.avatar,b)}}}if(n){if(e!==void 0){const l=document.querySelector("#persona_description");l&&l.value!==e&&(l.value=e,l.dispatchEvent(new Event("input",{bubbles:!0})))}if(a!==void 0){const l=document.querySelector("#persona_lore_button");l&&l.classList.toggle("world_set",!!a);const d=document.querySelector("#persona_description_lorebook");d&&(d.value=a||"")}o.hostPersonasModule?.setPersonaDescription?.()}return D(),B(),!0}catch(s){return console.error(`[${tt}] 更新 Persona 数据失败:`,s),!1}}async function Ra(t,e,a=null){const s=String(e||"").trim();if(!t||!s)return null;let r=t.description||"";if(t.isActive){const l=document.querySelector("#persona_description");l&&typeof l.value=="string"&&(r=l.value)}const n=t.lorebook||"",i={};if(n)try{const l=await he(n);for(const[d,p]of Object.entries(l?.entries||{}))p&&typeof p=="object"&&(i[d]={disable:!!p.disable,constant:!!p.constant})}catch(l){console.warn(`[${tt}] 快照读取主世界书条目状态跳过:`,l)}return{id:a||`preset_${Date.now()}_${Math.random().toString(36).slice(2,6)}`,name:s,updatedAt:Date.now(),description:r,lorebook:n,primaryEntryStates:i,extraWorldbooks:structuredClone(t.meta.extraWorldbooks||[]),traits:structuredClone(t.meta.traits||[])}}async function Ie(t,e){if(!t)return!1;const a=lt(t.avatarId),s=a.presets.find(l=>l.id===e);if(!s)return!1;a.extraWorldbooks=structuredClone(s.extraWorldbooks||[]),a.traits=structuredClone(s.traits||[]),a.activePresetId=s.id;const r=s.lorebook!==void 0?s.lorebook:t.lorebook,n=s.description!==void 0?s.description:t.description;Le(t.avatarId,{description:n,lorebook:r});const i=s.primaryEntryStates;if(r&&i&&typeof i=="object"&&Object.keys(i).length>0)try{const l=await he(r);let d=!1;for(const[p,m]of Object.entries(i))l?.entries?.[p]&&m&&(!!l.entries[p].disable!=!!m.disable&&(l.entries[p].disable=!!m.disable,d=!0),!!l.entries[p].constant!=!!m.constant&&(l.entries[p].constant=!!m.constant,d=!0));d&&await qt(r,l)}catch(l){console.warn(`[${tt}] 还原快照主世界书条目开关失败:`,l)}return D(),B(),globalThis.toastr?.success?.(`已切换至状态快照「${s.name}」`),!0}async function ra(t,{customName:e="",fromPreset:a=null}={}){if(!t)return null;await yt();const s=a?`${t.name} (${a.name})`:`${t.name} (变体)`,r=e||await ne("输入克隆出的新 User 变体名称",s,{subtitle:"将连同头像、头像轮换、世界书、随身设定与状态快照完整克隆"});if(!r||!r.trim())return null;const n=r.trim(),i=n.replace(/[^a-zA-Z0-9]/g,"").slice(0,20)||"variant",l=`${Date.now()}-${i}.png`,d=J(),p=d.powerUserSettings;try{let w=null;for(const S of[t.avatarUrl,`/User Avatars/${encodeURIComponent(t.avatarId)}`,"/img/ai4.png"])if(S)try{const C=await fetch(S);if(C.ok){w=await C.blob();break}}catch{}if(w){const S=new File([w],"avatar.png",{type:w.type||"image/png"}),C=new FormData;C.append("avatar",S),C.append("overwrite_name",l);const L=typeof d.getRequestHeaders=="function"?{...d.getRequestHeaders({omitContentType:!0})}:{};delete L["Content-Type"],delete L["content-type"],await fetch("/api/avatars/upload",{method:"POST",headers:L,cache:"no-cache",body:C})}}catch(w){console.warn(`[${tt}] 克隆头像上传警告（将继续写入人设记录）:`,w)}const m=a&&a.description!==void 0?a.description:t.description||"",b=a&&a.lorebook!==void 0?a.lorebook:t.lorebook||"",h=p?.persona_descriptions?.[t.avatarId]||{},A=h.position??0,g=h.depth??2,k=h.role??0;if(typeof o.hostPersonasModule?.initPersona=="function")try{await o.hostPersonasModule.initPersona(l,n,m,"",{position:A,depth:g,role:k,lorebook:b})}catch{}p&&(p.personas||(p.personas={}),p.persona_descriptions||(p.persona_descriptions={}),p.personas[l]=n,p.persona_descriptions[l]={description:m,position:A,depth:g,role:k,lorebook:b,title:"",connections:structuredClone(h.connections||[])});const v=Z(),$=t.meta,y=it($);v.profiles[l]={favorite:!!$.favorite,group:y[0]||"",groups:[...y],tags:[...$.tags||[]],boundCharacters:[...$.boundCharacters||[]],note:$.note||"",extraWorldbooks:structuredClone(a?a.extraWorldbooks||[]:$.extraWorldbooks||[]),traits:structuredClone(a?a.traits||[]:$.traits||[]),presets:structuredClone($.presets||[]),activePresetId:a?a.id:$.activePresetId||""};for(const w of $.boundCharacters||[])await xt(l,w);cs(t.avatarId,l),D(),o.diskAvatarSet instanceof Set&&o.diskAvatarSet.add(l),await gt();try{await o.hostPersonasModule?.getUserAvatars?.(!0,l)}catch{}return o.selectedAvatarId=l,B(),globalThis.toastr?.success?.(`已完整克隆变体「${n}」`),l}function Ns(t,e){const a=typeof e=="string"?e:JSON.stringify(e,null,2),s=new Blob([a],{type:"application/json"}),r=URL.createObjectURL(s),n=document.createElement("a");n.href=r,n.download=t,n.style.display="none",document.body.appendChild(n),n.click(),n.remove(),setTimeout(()=>URL.revokeObjectURL(r),3e5)}function Us(t){return new Promise((e,a)=>{if(typeof FileReader=="function"){const s=new FileReader;s.onload=()=>e(String(s.result||"")),s.onerror=()=>a(s.error||new Error("FileReader 读取失败")),s.readAsDataURL(t);return}t.arrayBuffer().then(s=>{const r=new Uint8Array(s);let n="";for(let l=0;l<r.length;l++)n+=String.fromCharCode(r[l]);const i=typeof btoa=="function"?btoa(n):globalThis.Buffer?.from(s).toString("base64")||"";e(`data:${t.type||"image/png"};base64,${i}`)}).catch(a)})}function js(t){const e=String(t||"").trim().match(/^data:([^;,]+)?(;base64)?,(.*)$/s);if(!e)return null;const a=e[1]||"image/png",s=!!e[2],r=e[3]||"";try{if(s){const n=typeof atob=="function"?atob(r):globalThis.Buffer?.from(r,"base64").toString("binary")||"",i=new Uint8Array(n.length);for(let l=0;l<n.length;l++)i[l]=n.charCodeAt(l);return new Blob([i],{type:a})}return new Blob([decodeURIComponent(r)],{type:a})}catch{return null}}async function Os(t){const e=/^https?:\/\//i.test(String(t.avatarUrl||""))?String(t.avatarUrl):"";if(String(t.avatarUrl||"").startsWith("data:image/")&&!ht(t.avatarUrl))return{avatarDataUri:t.avatarUrl,externalAvatarUrl:e};const a=[`/User Avatars/${encodeURIComponent(t.avatarId)}`,t.avatarUrl].filter(Boolean);for(const s of a)try{const r=await fetch(s);if(!r.ok)continue;const n=await r.blob();if(!n||n.size<=68)continue;const i=await Us(n);if(i&&!ht(i))return{avatarDataUri:i,externalAvatarUrl:e}}catch{}return{avatarDataUri:"",externalAvatarUrl:e}}function Rs(t,e){if(document.querySelector("dialog.st-pw-share-options[open]"))return Promise.resolve(null);Se();const a=document.createElement("dialog");return a.className="st-pw-share-options",a.setAttribute("aria-labelledby","st-pw-share-options-title"),a.innerHTML=`
    <form method="dialog">
      <h3 id="st-pw-share-options-title">导出人设分享包</h3>
      <p>人设和头像会照常导出。还想一起带走什么？</p>
      ${t?`<label><input type="checkbox" name="worldbooks"><span>关联世界书 <small>${t} 本</small></span></label>`:""}
      ${e?`<label><input type="checkbox" name="rotation"><span>头像轮换池 <small>${e} 张图片及轮换设置 · 文件会变大</small></span></label>`:""}
      <footer>
        <button type="button" class="menu_button st-pw-mini-btn" autofocus>取消</button>
        <button type="submit" class="menu_button st-pw-mini-btn st-pw-primary-btn" value="export">导出</button>
      </footer>
    </form>`,document.body.append(a),new Promise(s=>{a.querySelector('button[type="button"]').addEventListener("click",()=>a.close()),a.addEventListener("close",()=>{const r=a.returnValue==="export"?{worldbooks:a.querySelector('input[name="worldbooks"]')?.checked===!0,rotation:a.querySelector('input[name="rotation"]')?.checked===!0}:null;a.remove(),s(r)},{once:!0});try{a.showModal()}catch{a.remove(),globalThis.toastr?.error?.("当前浏览器无法打开导出选项"),s(null)}})}async function oa(t){const e=(Array.isArray(t)?t:[t]).map(v=>String(v||"").trim()).filter(Boolean);if(e.length===0)return globalThis.toastr?.warning?.("请先选择要导出的 User 人设"),!1;const a=st(),s=new Map(a.map(v=>[v.avatarId,v])),r=e.map(v=>s.get(v)).filter(Boolean);if(r.length===0)return globalThis.toastr?.warning?.("未找到要导出的 User 人设"),!1;const n=new Set;for(const v of r){v.lorebook&&n.add(v.lorebook);for(const $ of v.meta?.extraWorldbooks||[])$?.name&&n.add($.name);for(const $ of v.meta?.presets||[])$?.lorebook&&n.add($.lorebook)}const i=new Map(r.map(v=>[v.avatarId,ds({kind:"persona",id:v.avatarId})])),l=new Set([...i.values()].flatMap(v=>v.images.map($=>$.path))).size,d=l?await Rs(n.size,l):{rotation:!1,worldbooks:n.size>0&&await kt("附带打包关联世界书？",`所选人设关联了 ${n.size} 本世界书。点「确定」一并打包；点「取消」只导出人设和头像。`)};if(!d)return!1;const p=d.rotation?ws():null,m=J().powerUserSettings||globalThis.power_user||{},b=[];for(const v of r){let $=v.description||"";if(v.isActive){const L=document.querySelector("#persona_description");L&&typeof L.value=="string"&&($=L.value)}const y=m.persona_descriptions?.[v.avatarId]||{},{avatarDataUri:w,externalAvatarUrl:S}=await Os(v);let C;if(p)try{C=await p.add(i.get(v.avatarId))}catch(L){return globalThis.toastr?.error?.(`没有导出分享包：${L.message}。也可以取消勾选头像轮换池再导出。`),!1}b.push({name:v.name,...C?{avatarRotation:C}:{},originalAvatarId:v.avatarId,avatarDataUri:w,externalAvatarUrl:S,description:$,lorebook:v.lorebook||"",position:y.position??0,depth:y.depth??2,role:y.role??0,title:y.title??v.title??"",profile:{favorite:!!v.meta?.favorite,group:it(v.meta)[0]||"",groups:[...it(v.meta)],tags:[...v.meta?.tags||[]],note:v.meta?.note||"",extraWorldbooks:structuredClone(v.meta?.extraWorldbooks||[]),traits:structuredClone(v.meta?.traits||[]),presets:structuredClone(v.meta?.presets||[]),activePresetId:v.meta?.activePresetId||""}})}const h={};if(d.worldbooks)for(const v of n)try{const $=await he(v);$&&typeof $=="object"&&(h[v]=$)}catch($){console.warn(`[${tt}] 导出分享包读取世界书「${v}」跳过:`,$)}const A={format:"st-persona-wardrobe-share-pack",version:1,exportedAt:new Date().toISOString(),personas:b,bundledWorldbooks:h,...p?.assets.length?{rotationImages:p.assets}:{}},g=new Date().toISOString().slice(0,10);let k=`persona-share-pack-${b.length}items-${g}.json`;return b.length===1&&(k=`persona-share-${String(b[0].name||"user").replace(/[\\/:*?"<>|]/g,"_").trim().slice(0,32)||"user"}.json`),Ns(k,A),globalThis.toastr?.success?.(`已导出 ${b.length} 个人设分享包${Object.keys(h).length?`（含 ${Object.keys(h).length} 本世界书）`:""}${p?.assets.length?`（含 ${p.assets.length} 张轮换图片）`:""}`),!0}async function Da(t){if(!t||typeof t!="object")throw new Error("无效的 JSON 文件内容");if(!Array.isArray(t.personas)&&t.profiles&&typeof t.profiles=="object"){const m=Z();return Array.isArray(t.groups)&&(m.groups=[...new Set([...m.groups,...t.groups])]),Object.assign(m.profiles,t.profiles),F(),D(),B(),globalThis.toastr?.success?.("检测到整库配置备份，已合并恢复分组与配置"),[]}if(!Array.isArray(t.personas)||t.personas.length===0)throw new Error("分享包中未找到有效的人设数据 (personas)");await yt();const e=J(),a=e.powerUserSettings||globalThis.power_user,s=Z();let r=0;if(t.bundledWorldbooks&&typeof t.bundledWorldbooks=="object"){const m=new Set(Je());for(const[b,h]of Object.entries(t.bundledWorldbooks)){const A=String(b||"").trim();if(!(!A||!h||typeof h!="object")&&!m.has(A))try{await qt(A,h),m.add(A),r++}catch(g){console.warn(`[${tt}] 导入附带世界书「${A}」跳过:`,g)}}}const n=gs(t.rotationImages,ms);let i=0;const l=[],d=Date.now();for(let m=0;m<t.personas.length;m++){const b=t.personas[m];if(!b||typeof b!="object")continue;const h=String(b.name||`导入人设_${m+1}`).trim()||`导入人设_${m+1}`,A=h.replace(/[^a-zA-Z0-9]/g,"").slice(0,18)||"persona",g=`${d+m}-${A}.png`;let k=b.avatarDataUri?js(b.avatarDataUri):null,v=!!(k&&k.size>68);if(!k)try{const E=await fetch("/img/ai4.png");E.ok&&(k=await E.blob())}catch{}if(k)try{const E=new File([k],"avatar.png",{type:k.type||"image/png"}),P=new FormData;P.append("avatar",E),P.append("overwrite_name",g);const M=typeof e.getRequestHeaders=="function"?{...e.getRequestHeaders({omitContentType:!0})}:{};delete M["Content-Type"],delete M["content-type"],await fetch("/api/avatars/upload",{method:"POST",headers:M,cache:"no-cache",body:P})}catch(E){console.warn(`[${tt}] 导入人设头像上传告警 (${h}):`,E)}const $=String(b.description??""),y=String(b.lorebook??""),w=Number.isFinite(Number(b.position))?Number(b.position):0,S=Number.isFinite(Number(b.depth))?Number(b.depth):2,C=Number.isFinite(Number(b.role))?Number(b.role):0,L=String(b.title??"");if(typeof o.hostPersonasModule?.initPersona=="function")try{await o.hostPersonasModule.initPersona(g,h,$,L,{position:w,depth:S,role:C,lorebook:y})}catch{}a&&(a.personas||(a.personas={}),a.persona_descriptions||(a.persona_descriptions={}),a.personas[g]=h,a.persona_descriptions[g]={description:$,position:w,depth:S,role:C,lorebook:y,title:L,connections:[]});const N=b.profile&&typeof b.profile=="object"?b.profile:{},c=it(N);for(const E of c)s.groups.includes(E)||s.groups.push(E),o.collapsedSections.delete(`group:${E}`);!v&&/^https?:\/\//i.test(String(b.externalAvatarUrl||""))&&(s.avatarUrlCache[g]=String(b.externalAvatarUrl)),s.profiles[g]={favorite:!!N.favorite,group:c[0]||"",groups:[...c],tags:Array.isArray(N.tags)?N.tags.map(E=>String(E).trim()).filter(Boolean):[],boundCharacters:[],note:String(N.note||""),extraWorldbooks:Array.isArray(N.extraWorldbooks)?structuredClone(N.extraWorldbooks):[],traits:Array.isArray(N.traits)?structuredClone(N.traits):[],presets:Array.isArray(N.presets)?structuredClone(N.presets):[],activePresetId:String(N.activePresetId||""),lastUsedAt:Date.now(),usageStats:{chats:{},extraLiveMs:0}};const{rotation:u,skipped:f}=await n(b.avatarRotation);u&&ps({kind:"persona",id:g},u),i+=f,o.diskAvatarSet instanceof Set&&o.diskAvatarSet.add(g),l.push(g)}$t(),D(),await gt();const p=l[l.length-1]||"";if(p){try{await o.hostPersonasModule?.getUserAvatars?.(!0,bt()||p)}catch{}o.selectedAvatarId=p}return F(),B(),globalThis.toastr?.success?.(`成功导入 ${l.length} 个人设${r?`（自动补齐 ${r} 本世界书）`:""}`),i&&globalThis.toastr?.warning?.(`有 ${i} 张轮换图片无法恢复；人设和其他可用图片已导入。`),l}function Ds(){let t=document.querySelector("#st_pw_share_pack_file_input");t||(t=document.createElement("input"),t.type="file",t.id="st_pw_share_pack_file_input",t.accept=".json,application/json",t.style.display="none",t.addEventListener("click",e=>e.stopPropagation()),t.addEventListener("change",async e=>{const a=e.target.files?.[0];if(a)try{const s=await a.text(),r=JSON.parse(s);await Da(r)}catch(s){globalThis.toastr?.error?.(`导入分享包失败：${s.message}`)}finally{t.value=""}}),document.body.appendChild(t)),t.click()}async function Te(t,{fromWardrobeModal:e=!1,uid:a=null}={}){const s=String(t||"").trim();if(!s)return globalThis.toastr?.warning?.("当前未绑定世界书"),!1;await yt();const r=a!=null&&String(a).trim()!=="";let n=!1,i=!1;if(r&&typeof globalThis.__TAURITAVERN__?.api?.worldInfo?.openEntry=="function")try{const l=Number.isFinite(Number(a))?Number(a):String(a).trim();(await globalThis.__TAURITAVERN__.api.worldInfo.openEntry({world:s,uid:l}))?.opened&&(n=!0,i=!0)}catch(l){console.warn(`[${tt}] TauriTavern worldInfo.openEntry 降级:`,l)}if(!n&&typeof o.hostWorldInfoModule?.openWorldInfoEditor=="function")try{await o.hostWorldInfoModule.openWorldInfoEditor(s),n=!0}catch{}if(!n){const l=document.querySelector("#WorldInfo")||document.querySelector("#world_info");l&&!Wa(l)&&(document.querySelector("#WIDrawerIcon")||document.querySelector("#WI_button .drawer-toggle")||document.querySelector("#WI_button"))?.click();try{const p=J();typeof p.reloadWorldInfoEditor=="function"&&p.reloadWorldInfoEditor(s,!0)}catch{}const d=document.querySelector("#world_editor_select");if(d){let p=null;for(const m of d.options){const b=(m.textContent||"").trim(),h=(m.value||"").trim();if(b===s||h===s){p=m.value;break}}p!==null&&(d.value=p,globalThis.jQuery?globalThis.jQuery(d).trigger("change"):d.dispatchEvent(new Event("change",{bubbles:!0})),n=!0)}}if(!n)return globalThis.toastr?.warning?.(`未找到世界书「${s}」`),!1;if(r&&!i){const l=String(a).trim();setTimeout(()=>{try{const d=CSS.escape?CSS.escape(l):l.replaceAll('"','\\"'),p=document.querySelector(`#world_popup_entries_list .world_entry[uid="${d}"], #world_popup_entries_list [uid="${d}"]`);p instanceof HTMLElement&&(p.scrollIntoView({behavior:"smooth",block:"center"}),p.style.outline="2px solid rgba(255, 215, 110, 0.75)",setTimeout(()=>{p.style.outline=""},1800))}catch{}},220)}if(e){const l=document.querySelector("#stm_pw_wardrobe_modal");l&&!l.classList.contains("st-pw-hidden")?(l.classList.add("st-pw-hidden"),na(s,{returnTo:"modal"})):na(s,{returnTo:"native"})}else na(s,{returnTo:"native"});return!0}function Wa(t){if(!t)return!1;const e=window.getComputedStyle(t);return e.display!=="none"&&e.visibility!=="hidden"&&t.offsetHeight>0}function zt(t){!t||t.dataset.backdropBound==="1"||(t.dataset.backdropBound="1",t.addEventListener("click",e=>{e.target===t&&!t.classList.contains("stm-embedded-wardrobe")&&t.classList.add("st-pw-hidden")}),t.addEventListener("mousedown",e=>{e.stopPropagation()}),t.addEventListener("touchstart",e=>{e.stopPropagation()},{passive:!0}))}function Fa(){const t=["#st_pw_group_member_modal","#st_pw_chat_picker_modal","#st_pw_preview_modal","#st_pw_wb_inspector_modal","#stm_pw_wardrobe_modal"];for(const e of t){const a=document.querySelector(e);if(!(a&&e==="#stm_pw_wardrobe_modal"&&a.classList.contains("stm-embedded-wardrobe"))&&a&&!a.classList.contains("st-pw-hidden"))return a.classList.add("st-pw-hidden"),!0}return!1}function te({fromWandClick:t=!1}={}){if(ee(),!t){const s=document.querySelector("#extensionsMenu"),r=document.querySelector("#extensionsMenuButton");s&&window.getComputedStyle(s).display!=="none"&&(r?r.click():s.style.display="none")}(!o.diskAvatarFetched||!o.diskAvatarSet||o.diskAvatarSet.size===0)&&gt().then(()=>{F(),B()});const e=document.querySelector("#PersonaManagement"),a=document.querySelector("#persona-management-button > .drawer-toggle")||document.querySelector("#persona-management-button .drawer-icon");return e&&a?(e.classList.contains("openDrawer")||a.click(),It(),!0):(xe(),!1)}function na(t,{returnTo:e="native"}={}){ee();const a=document.createElement("div");a.id="st_pw_return_pill",a.className="menu_button st-pw-return-pill",a.innerHTML=`
    <span class="st-pw-return-pill-main" title="返回 User 人设栏目">
      <i class="fa-solid fa-arrow-left"></i>
      <span>返回人设管理 (${q(t)})</span>
    </span>
    <span class="st-pw-return-pill-close" title="关闭此悬浮按钮">
      <i class="fa-solid fa-xmark"></i>
    </span>
  `,a.querySelector(".st-pw-return-pill-main")?.addEventListener("click",s=>{s.stopPropagation(),ee(),e==="modal"?xe():te()}),a.querySelector(".st-pw-return-pill-close")?.addEventListener("click",s=>{s.stopPropagation(),ee()}),document.body.appendChild(a),o.minimizedReturnPill=a}function ee(){o.minimizedReturnPill&&(o.minimizedReturnPill.remove(),o.minimizedReturnPill=null),document.querySelector("#st_pw_return_pill")?.remove()}async function he(t){const e=String(t||"").trim();if(!e)throw new Error("世界书名称为空");const a=J();if(typeof a.loadWorldInfo=="function"){const i=await a.loadWorldInfo(e);if(i&&typeof i=="object")return(!i.entries||typeof i.entries!="object")&&(i.entries={}),o.worldbookCache.set(e,{fetchedAt:Date.now(),data:i}),i}const s=typeof a.getRequestHeaders=="function"?a.getRequestHeaders():{"Content-Type":"application/json"},r=await fetch("/api/worldinfo/get",{method:"POST",headers:s,body:JSON.stringify({name:e})});if(!r.ok)throw new Error(`读取世界书「${e}」失败 (HTTP ${r.status})`);const n=await r.json();if(!n||typeof n!="object")throw new Error(`世界书「${e}」返回格式无效`);return(!n.entries||typeof n.entries!="object")&&(n.entries={}),o.worldbookCache.set(e,{fetchedAt:Date.now(),data:n}),n}async function qt(t,e){const a=String(t||"").trim();if(!a||!e)throw new Error("世界书名称或数据为空");const s=J();if(typeof s.saveWorldInfo=="function")return await s.saveWorldInfo(a,e,!0),o.worldbookCache.set(a,{fetchedAt:Date.now(),data:e}),s.reloadWorldInfoEditor?.(a,!1),!0;const r=typeof s.getRequestHeaders=="function"?s.getRequestHeaders():{"Content-Type":"application/json"},n=await fetch("/api/worldinfo/edit",{method:"POST",headers:r,body:JSON.stringify({name:a,data:e})});if(!n.ok)throw new Error(`保存世界书「${a}」失败 (HTTP ${n.status})`);o.worldbookCache.set(a,{fetchedAt:Date.now(),data:e});const i=document.querySelector("#world_editor_select");if(i){const l=i.options?.[i.selectedIndex];l&&(l.textContent.trim()===a||l.value===a)&&globalThis.jQuery?.(i).trigger("change")}return!0}async function Ws(t){const e=String(t||"").trim();if(!e){globalThis.toastr?.warning?.("请先选择一本世界书");return}let a=document.querySelector("#st_pw_wb_inspector_modal");a||(a=document.createElement("div"),a.id="st_pw_wb_inspector_modal",a.className="st-pw-modal-backdrop",document.body.appendChild(a)),la(a),zt(a),a.classList.remove("st-pw-hidden"),a.innerHTML=`
    <div class="st-pw-wb-dialog" role="dialog" aria-modal="true">
      <div class="st-pw-modal-header">
        <div class="st-pw-header-left">
          <span class="st-pw-modal-title">${q(e)}</span>
          <span class="st-pw-header-meta">读取中…</span>
        </div>
        <div class="st-pw-modal-header-actions">
          <button type="button" class="menu_button st-pw-mini-btn st-pw-close-wb-modal" title="关闭"><i class="fa-solid fa-xmark"></i> 关闭</button>
        </div>
      </div>
      <div class="st-pw-wb-body st-pw-loading-state">
        正在加载「${q(e)}」…
      </div>
    </div>
  `,a.querySelector(".st-pw-close-wb-modal")?.addEventListener("click",()=>{a.classList.add("st-pw-hidden")});try{const s=await he(e);Fs(a,e,s)}catch(s){const r=a.querySelector(".st-pw-wb-body");r&&(r.innerHTML=`
        <div class="st-pw-error-box">
          <p>读取失败：${q(s.message)}</p>
          <button type="button" class="menu_button st-pw-fallback-jump-btn">
            在酒馆世界书编辑器中打开
          </button>
        </div>
      `,r.querySelector(".st-pw-fallback-jump-btn")?.addEventListener("click",()=>{a.classList.add("st-pw-hidden"),Te(e,{fromWardrobeModal:!0})}))}}function Fs(t,e,a){let s="",r="all",n=null;function i(){const d=a.entries||{};return Object.entries(d).map(([p,m])=>({_key:p,uid:m.uid??Number(p),comment:String(m.comment??""),keyList:Array.isArray(m.key)?m.key:[],content:String(m.content??""),constant:!!m.constant,disable:!!m.disable,order:Number(m.order??100),depth:Number(m.depth??4),raw:m})).sort((p,m)=>m.order-p.order||Number(p.uid)-Number(m.uid))}function l(){const d=i(),p=d.filter(y=>!y.disable).length,m=d.filter(y=>!y.disable&&y.constant).length,b=p-m,h=d.length-p,A=s.trim().toLowerCase(),g=d.filter(y=>r==="enabled"&&y.disable||r==="constant"&&(y.disable||!y.constant)||r==="keyword"&&(y.disable||y.constant)||r==="disabled"&&!y.disable?!1:A?y.comment.toLowerCase().includes(A)||y.keyList.join(", ").toLowerCase().includes(A)||y.content.toLowerCase().includes(A):!0);t.innerHTML=`
      <div class="st-pw-wb-dialog" role="dialog" aria-modal="true">
        <div class="st-pw-modal-header">
          <div class="st-pw-header-left">
            <span class="st-pw-modal-title">${q(e)}</span>
            <span class="st-pw-header-meta">${p} / ${d.length} 启用</span>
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
          <input type="search" class="text_pole st-pw-wb-search-input st-pw-themed-search" placeholder="搜索标题、关键词或内容…" value="${_(s)}" />
          <div class="st-pw-wb-filter-tabs">
            <button type="button" class="st-pw-filter-pill ${r==="all"?"active":""}" data-filter="all">全部 (${d.length})</button>
            <button type="button" class="st-pw-filter-pill ${r==="constant"?"active":""}" data-filter="constant">常驻 (${m})</button>
            <button type="button" class="st-pw-filter-pill ${r==="keyword"?"active":""}" data-filter="keyword">关键词 (${b})</button>
            <button type="button" class="st-pw-filter-pill ${r==="disabled"?"active":""}" data-filter="disabled">停用 (${h})</button>
          </div>
          <div class="st-pw-wb-bulk-btns">
            <button type="button" class="menu_button st-pw-mini-btn st-pw-wb-enable-all">全开</button>
            <button type="button" class="menu_button st-pw-mini-btn st-pw-wb-disable-all">全关</button>
          </div>
        </div>

        <div class="st-pw-wb-list">
          ${g.length===0?'<div class="st-pw-empty-state">无匹配条目</div>':g.map(y=>{const w=n===String(y._key),S=y.constant?"is-constant":"is-keyword",C=y.constant?"常驻":"关键词",L=y.constant?"":y.keyList.length?y.keyList.join(", "):"未设关键词";return`
                      <div class="st-pw-wb-row ${y.disable?"is-disabled":""} ${w?"is-expanded":""}" data-entry-key="${_(y._key)}">
                        <div class="st-pw-wb-row-bar">
                          <input type="checkbox" class="st-pw-wb-toggle-enable" data-entry-key="${_(y._key)}" ${y.disable?"":"checked"} title="启用/停用" />
                          <button type="button" class="st-pw-mode-tag ${S} st-pw-wb-toggle-constant" data-entry-key="${_(y._key)}" title="点击切换常驻 / 关键词触发">
                            <span class="st-pw-dot"></span>${C}
                          </button>
                          <div class="st-pw-wb-row-title st-pw-wb-expand-trigger" data-entry-key="${_(y._key)}">
                            <span class="st-pw-entry-name">${q(y.comment||`(未命名 #${y.uid})`)}</span>
                            ${L?`<span class="st-pw-entry-keys">${q(L)}</span>`:""}
                          </div>
                          <span class="st-pw-entry-order" title="插入顺序 (Order)">#${y.order}</span>
                          <button type="button" class="st-pw-icon-btn st-pw-wb-jump-entry-btn" data-entry-uid="${_(y.uid??y._key)}" title="在酒馆世界书编辑器中定位此条目">
                            <i class="fa-solid fa-arrow-up-right-from-square"></i>
                          </button>
                          <button type="button" class="st-pw-icon-btn st-pw-wb-expand-trigger" data-entry-key="${_(y._key)}" title="展开/收起编辑">
                            <i class="fa-solid fa-chevron-${w?"up":"down"}"></i>
                          </button>
                        </div>
                        ${w?`
                              <div class="st-pw-wb-row-detail">
                                <div class="st-pw-wb-detail-grid">
                                  <div>
                                    <label>标题</label>
                                    <input type="text" class="text_pole st-pw-edit-comment" value="${_(y.comment)}" />
                                  </div>
                                  <div>
                                    <label>触发关键词（逗号分隔）</label>
                                    <input type="text" class="text_pole st-pw-edit-keys" value="${_(y.keyList.join(", "))}" placeholder="${y.constant?"当前为常驻模式，无需关键词":"输入触发词…"}" />
                                  </div>
                                  <div>
                                    <label>权重顺序 (Order)</label>
                                    <input type="number" class="text_pole st-pw-edit-order" value="${_(y.order)}" />
                                  </div>
                                </div>
                                <div class="st-pw-form-row">
                                  <label>内容 (${y.content.length} 字)</label>
                                  <textarea class="text_pole st-pw-edit-content" rows="6">${q(y.content)}</textarea>
                                </div>
                                <div class="st-pw-editor-footer">
                                  <button type="button" class="menu_button st-pw-delete-entry-btn" data-entry-key="${_(y._key)}">
                                    删除条目
                                  </button>
                                  <button type="button" class="menu_button st-pw-primary-btn st-pw-save-entry-btn" data-entry-key="${_(y._key)}">
                                    保存修改
                                  </button>
                                </div>
                              </div>
                            `:""}
                      </div>
                    `}).join("")}
        </div>
      </div>
    `,t.querySelector(".st-pw-close-wb-modal")?.addEventListener("click",()=>{t.classList.add("st-pw-hidden")}),t.querySelector(".st-pw-wb-jump-host-btn")?.addEventListener("click",()=>{t.classList.add("st-pw-hidden"),Te(e,{fromWardrobeModal:!0})});const k=t.querySelector(".st-pw-wb-search-input");let v=!1;const $=y=>{const w=y.selectionStart;l();const S=t.querySelector(".st-pw-wb-search-input");S&&(S.focus({preventScroll:!0}),typeof w=="number"&&S.setSelectionRange(w,w))};k?.addEventListener("compositionstart",()=>{v=!0}),k?.addEventListener("compositionend",y=>{v=!1,s=y.target.value,$(y.target)}),k?.addEventListener("input",y=>{s=y.target.value,!(v||y.isComposing)&&$(y.target)}),t.querySelectorAll(".st-pw-filter-pill").forEach(y=>{y.addEventListener("click",()=>{r=y.getAttribute("data-filter")||"all",l()})}),t.querySelector(".st-pw-wb-add-entry-btn")?.addEventListener("click",async()=>{const y=Object.keys(a.entries||{}).map(Number).filter(Number.isFinite),w=y.length?Math.max(...y)+1:0,S=String(w);a.entries[S]={uid:w,key:[],keysecondary:[],comment:`新条目 #${w+1}`,content:"",constant:!0,vectorized:!1,selective:!0,selectiveLogic:0,addMemo:!0,order:100,position:0,disable:!1,excludeRecursion:!1,preventRecursion:!1,delayUntilRecursion:!1,probability:100,useProbability:!0,depth:4,group:"",groupOverride:!1,groupWeight:100,scanDepth:null,caseSensitive:null,matchWholeWords:null,useGroupScoring:null,automationId:"",role:null,sticky:0,cooldown:0,delay:0},n=S,r="all",await qt(e,a),l()}),t.querySelector(".st-pw-wb-enable-all")?.addEventListener("click",async()=>{for(const y of g)a.entries?.[y._key]&&(a.entries[y._key].disable=!1);await qt(e,a),l()}),t.querySelector(".st-pw-wb-disable-all")?.addEventListener("click",async()=>{for(const y of g)a.entries?.[y._key]&&(a.entries[y._key].disable=!0);await qt(e,a),l()}),t.querySelectorAll(".st-pw-wb-toggle-enable").forEach(y=>{y.addEventListener("change",async w=>{const S=w.target.getAttribute("data-entry-key");S&&a.entries?.[S]&&(a.entries[S].disable=!w.target.checked,await qt(e,a),l())})}),t.querySelectorAll(".st-pw-wb-toggle-constant").forEach(y=>{y.addEventListener("click",async w=>{w.stopPropagation();const S=y.getAttribute("data-entry-key");S&&a.entries?.[S]&&(a.entries[S].constant=!a.entries[S].constant,await qt(e,a),l())})}),t.querySelectorAll(".st-pw-wb-jump-entry-btn").forEach(y=>{y.addEventListener("click",async w=>{w.stopPropagation();const S=y.getAttribute("data-entry-uid");t.classList.add("st-pw-hidden"),await Te(e,{fromWardrobeModal:!0,uid:S})})}),t.querySelectorAll(".st-pw-wb-expand-trigger").forEach(y=>{y.addEventListener("click",()=>{const w=y.getAttribute("data-entry-key");n=n===w?null:w,l()})}),t.querySelectorAll(".st-pw-save-entry-btn").forEach(y=>{y.addEventListener("click",async()=>{const w=y.getAttribute("data-entry-key"),S=y.closest(".st-pw-wb-row");if(!w||!S||!a.entries?.[w])return;const C=S.querySelector(".st-pw-edit-comment")?.value??"",L=S.querySelector(".st-pw-edit-keys")?.value??"",N=Number(S.querySelector(".st-pw-edit-order")?.value??100),c=S.querySelector(".st-pw-edit-content")?.value??"";a.entries[w].comment=C.trim(),a.entries[w].key=L.split(/[,，]/).map(u=>u.trim()).filter(Boolean),Number.isFinite(N)&&(a.entries[w].order=N),a.entries[w].content=c,await qt(e,a),globalThis.toastr?.success?.("已保存"),n=null,l()})}),t.querySelectorAll(".st-pw-delete-entry-btn").forEach(y=>{y.addEventListener("click",async()=>{const w=y.getAttribute("data-entry-key");if(!w||!a.entries?.[w])return;const S=a.entries[w].comment||`#${w}`;await kt("删除世界书条目",`确定删除条目「${S}」吗？`)&&(delete a.entries[w],n=null,await qt(e,a),l())})})}l()}async function Ha(t=[]){const e=Z();if(!e.enabled)return{blocks:[],summary:[]};const a=bt();if(!a)return{blocks:[],summary:[]};const s=lt(a),r=Math.max(1,Number(e.scanDepth)||5),n=t.filter(d=>d&&typeof d=="object"&&!d.is_system).slice(-r).map(d=>String(d?.mes??"")).join(`
`).toLowerCase(),i=[],l=[];for(const d of s.traits)if(!(!d||!d.enabled||!String(d.content||"").trim()))if(d.triggerMode==="keyword"){const p=String(d.keywords||"").split(/[,，]/).map(m=>m.trim().toLowerCase()).filter(Boolean).find(m=>n.includes(m));if(!p)continue;i.push(`[${d.title||"设定"}]
${d.content.trim()}`),l.push({type:"trait",title:d.title||"未命名设定",reason:`关键词: ${p}`})}else i.push(`[${d.title||"设定"}]
${d.content.trim()}`),l.push({type:"trait",title:d.title||"未命名设定",reason:"常驻"});for(const d of s.extraWorldbooks)if(!(!d||!d.enabled||!d.name))try{let p=o.worldbookCache.get(d.name)?.data;p||(p=await he(d.name));const m=Object.values(p?.entries||{});for(const b of m)if(!(!b||b.disable||!String(b.content||"").trim()))if(b.constant)i.push(b.content.trim()),l.push({type:"worldbook",book:d.name,title:b.comment||`#${b.uid}`,reason:"常驻"});else{const h=(Array.isArray(b.key)?b.key:[]).map(A=>String(A||"").trim().toLowerCase()).filter(Boolean).find(A=>n.includes(A));h&&(i.push(b.content.trim()),l.push({type:"worldbook",book:d.name,title:b.comment||`#${b.uid}`,reason:`关键词: ${h}`}))}}catch(p){console.warn(`[${tt}] 读取附加世界书「${d.name}」跳过:`,p)}return o.lastPromptInjectedSummary=l,{blocks:i,summary:l}}globalThis.PersonaWardrobe_interceptGeneration=async function(t,e,a,s){if(s!=="quiet")try{const{blocks:r}=await Ha(Array.isArray(t)?t:[]);if(!r.length||!Array.isArray(t)||t.length===0)return;const n={is_user:!1,is_system:!1,name:"Persona Wardrobe",send_date:Date.now(),mes:r.join(`

`),extra:{isSmallSys:!0,source:tt}},i=Math.max(0,t.length-1);t.splice(i,0,n)}catch(r){console.error(`[${tt}] 生成拦截器执行异常:`,r)}};function xe(t=null){ee();const e=document.querySelector("#extensionsMenu"),a=document.querySelector("#extensionsMenuButton");e&&window.getComputedStyle(e).display!=="none"&&(a?a.click():e.style.display="none"),(!o.diskAvatarFetched||!o.diskAvatarSet||o.diskAvatarSet.size===0)&&gt().then(()=>{F(),_t({force:!0})});const s=st(),r=bt();t?o.selectedAvatarId=t:(!o.selectedAvatarId||!s.some(i=>i.avatarId===o.selectedAvatarId))&&(o.selectedAvatarId=r||s[0]?.avatarId||null);let n=document.querySelector("#stm_pw_wardrobe_modal");n||(n=document.createElement("div"),n.id="stm_pw_wardrobe_modal",n.className="st-pw-modal-backdrop",document.body.appendChild(n)),zt(n),Wt(n),n.classList.remove("st-pw-hidden"),_t({force:!0})}function Hs(){return`<div class="st-pw-bulk-header">
    <span class="st-pw-multi-count" aria-live="polite">已选 <strong class="st-pw-multi-count-num">${o.multiSelectedIds.size}</strong> 项</span>
    <div class="st-pw-bulk-header-actions">
      <button type="button" class="st-pw-multi-select-visible" title="全选当前列表中的可见人设">全选</button>
      <button type="button" class="st-pw-multi-invert-visible" title="反选当前列表中的可见人设">反选</button>
      <button type="button" class="st-pw-multi-clear" ${o.multiSelectedIds.size?"":"disabled"}>清空</button>
      <button type="button" class="st-pw-multi-exit">完成</button>
    </div>
  </div><div class="st-pw-bulk-search">
    <input type="text" id="st_pw_search_input" class="text_pole st-pw-sidebar-search st-pw-themed-search" aria-label="搜索要勾选的人设"
      placeholder="搜索要勾选的人设…" value="${_(o.searchQuery)}" autocomplete="off" />
  </div>`}function Bs(t,e,a,s){const r=o.multiSelectedIds.size?"":"disabled",n=(h,A,g,k="")=>`<button type="button" class="${g}" ${k}><i class="fa-solid fa-${h}" aria-hidden="true"></i><span>${A}</span></button>`,i=(h,A)=>`<option value="${_(h)}">${q(A)}</option>`,l=(h,A,g)=>n(A,g,"st-pw-open-bulk-choice",`data-pw-bulk-choice="${h}" data-pw-needs-selection ${r}`),d=o.activeFilter.startsWith("group:")?o.activeFilter.slice(6):"",p=(t.groups||[]).map(h=>i("add:"+h,"加入分组："+h)).join("")+i("__new__","新建分组并加入")+(d?i("remove:"+d,"从当前分组移出"):"")+i("__ungroup__","清空所选的全部分组"),m=e.map(h=>i(h.name,h.name===a?"当前角色："+h.name:h.name)).join("")+i("__custom_char__","手动输入角色名")+i("__clear_all_chars__","清空所选的角色绑定"),b=s.map(h=>i(h,"设为主书："+h)).join("")+i("__clear_book__","解绑主世界书");return`<footer class="st-pw-bulk-footer" aria-label="批量操作">
    ${l("group","folder","分组")}
    ${l("character","link","绑卡")}
    ${n("file-export","导出","st-pw-multi-export",r)}
    ${n("trash-can","删除","st-pw-multi-delete st-pw-danger",r)}
    <details class="st-pw-action-menu st-pw-quiet-menu st-pw-bulk-menu">
      <summary aria-label="更多"><i class="fa-solid fa-ellipsis" aria-hidden="true"></i><span>更多</span></summary>
      <div class="st-pw-action-menu-items"><span class="st-pw-menu-section">更多批量操作</span>
        ${l("book","book-open","批量设世界书")}
        ${n("star","批量收藏","st-pw-multi-fav-on",r)}
        ${n("star-half-stroke","批量取消收藏","st-pw-multi-fav-off",r)}
      </div>
    </details>
    <template data-pw-bulk-options="group">${p}</template>
    <template data-pw-bulk-options="character">${m}</template>
    <template data-pw-bulk-options="book">${b}</template>
  </footer>`}function Ba(t,e,a,s){if(!o.multiSelectMode)return"";const r=o.multiSelectedIds.size,n=r===0?"disabled":"";return`
    <div class="st-pw-multi-bar">
      <div class="st-pw-multi-bar-top">
        <span class="st-pw-multi-count">已选 <strong class="st-pw-multi-count-num">${r}</strong> 项</span>
        <div class="st-pw-multi-quick-btns">
          <button type="button" class="menu_button st-pw-mini-btn st-pw-multi-select-visible" title="全选当前列表中的所有可见人设（配合搜索框使用更高效）">全选当前</button>
          <button type="button" class="menu_button st-pw-mini-btn st-pw-multi-invert-visible" title="反选当前列表中的可见人设">反选</button>
          <button type="button" class="menu_button st-pw-mini-btn st-pw-multi-clear" ${n}>清空</button>
          <button type="button" class="menu_button st-pw-mini-btn st-pw-multi-exit">退出</button>
        </div>
      </div>

      <div class="st-pw-multi-bar-actions">
        <select class="text_pole st-pw-multi-select-ctrl st-pw-multi-group-select" ${n} title="将已勾选的 User 一次性批量加入或移出分组（支持同时属于多个分组）">
          <option value="">批量分组操作…</option>
          ${(t.groups||[]).map(i=>`<option value="add:${_(i)}">加入分组：${q(i)}</option>`).join("")}
          <option value="__new__">+ 新建分组并加入…</option>
          ${o.activeFilter.startsWith("group:")?`<option value="remove:${_(o.activeFilter.slice(6))}">— 从当前分组「${q(o.activeFilter.slice(6))}」移出 —</option>`:""}
          <option value="__ungroup__">— 清空所选的全部自定义分组 —</option>
        </select>

        <select class="text_pole st-pw-multi-select-ctrl st-pw-multi-char-select" ${n} title="将已勾选的 User 一次性绑定到角色卡或清空绑定">
          <option value="">批量角色绑定…</option>
          ${a?`<option value="${_(a)}">★ 绑到当前：${q(a)}</option>`:""}
          ${e.filter(i=>i.name!==a).map(i=>`<option value="${_(i.name)}">绑到角色：${q(i.name)}</option>`).join("")}
          <option value="__custom_char__">+ 手动输入角色名绑定…</option>
          <option value="__clear_all_chars__">— 清空所选的全部角色绑定 —</option>
        </select>

        <select class="text_pole st-pw-multi-select-ctrl st-pw-multi-book-select" ${n} title="为已勾选的 User 批量设置或解绑主世界书">
          <option value="">批量设世界书…</option>
          ${s.map(i=>`<option value="${_(i)}">设为主书：${q(i)}</option>`).join("")}
          <option value="__clear_book__">— 解绑主世界书 —</option>
        </select>

        <button type="button" class="menu_button st-pw-mini-btn st-pw-multi-fav-on" ${n} title="批量设为收藏">
          <i class="fa-solid fa-star"></i> 收藏
        </button>
        <button type="button" class="menu_button st-pw-mini-btn st-pw-multi-fav-off" ${n} title="批量取消收藏">
          <i class="fa-solid fa-star"></i> 取消收藏
        </button>
        <button type="button" class="menu_button st-pw-mini-btn st-pw-multi-export" ${n} title="将已勾选的多个 User（含头像、描述、随身设定、状态快照）一键打包导出为分享包">
          <i class="fa-solid fa-file-export"></i> 导出分享包
        </button>
        <button type="button" class="menu_button st-pw-mini-btn st-pw-multi-delete" ${n} title="批量删除已勾选人设（自动保护当前使用中人设与系统默认人设）">
          <i class="fa-solid fa-trash-can"></i> 删除
        </button>
      </div>
    </div>
  `}function Et(t,e,{currentGroupName:a=""}={}){const s=!!o.multiSelectMode,r=s&&o.multiSelectedIds.has(t.avatarId),n=!s&&e===t.avatarId,i=t.meta.extraWorldbooks.filter(A=>A.enabled).length,l=t.meta.traits.filter(A=>A.enabled).length,d=Array.isArray(t.meta.presets)?t.meta.presets.length:0,p=At(t.avatarId),m=p.charCount>0||p.chatCount>0||p.durationMs>0,b=Rt(t.avatarId),h=o.whitePlaceholderIds.has(t.avatarId)&&!o.resolvedExternalAvatars.has(t.avatarId)&&!Z().avatarUrlCache?.[t.avatarId];return`
    <div class="st-pw-persona-item ${s?"is-multi-mode":""} ${r?"is-multi-checked":""} ${n?"is-selected":""} ${t.isActive?"is-active-user":""}" data-avatar-id="${_(t.avatarId)}">
      ${s?`<input type="checkbox" class="st-pw-multi-check" data-avatar-id="${_(t.avatarId)}" ${r?"checked":""} aria-label="勾选 ${_(t.name)}" />`:""}
      <img class="st-pw-item-avatar b-loaded loaded ${h?"st-pw-placeholder-pending":""}" src="${_(t.avatarUrl)}" data-real-src="${_(t.avatarUrl)}" data-no-lazy="1" data-loaded="true" data-avatar-id="${_(t.avatarId)}" data-fallback-src="${_(b)}" decoding="async" alt="" />
      <div class="st-pw-item-main">
        <div class="st-pw-item-title-line">
          <span class="st-pw-item-name" title="${_(t.name)}">${q(t.name)}</span>
          ${t.title?`<span class="st-pw-tiny-tag" title="人设称号/副标题：${_(t.title)}">${q(t.title)}</span>`:""}
          ${Ca(t.meta,{excludeGroup:a,maxVisible:1})}
          ${t.isLukerCharacterOnly?'<span class="st-pw-tiny-tag" title="Luker 角色卡专属人设 (Character Only)">卡内专属</span>':""}
        </div>
        <div class="st-pw-item-sub-line">
          ${t.lorebook?`<span class="st-pw-item-book">${q(t.lorebook)}</span>`:'<span class="st-pw-muted">未绑书</span>'}
          ${i?`<span>+${i}书</span>`:""}
          ${l?`<span>· ${l}设定</span>`:""}
          ${d?`<span>· ${d}快照</span>`:""}
          ${(t.meta.boundCharacters?.length||0)===1?`<span title="绑定角色：${_(t.meta.boundCharacters[0])}">· 绑:${q(t.meta.boundCharacters[0])}</span>`:(t.meta.boundCharacters?.length||0)>=2?`<span title="${_(t.meta.boundCharacters.join(" / "))}">· 绑${t.meta.boundCharacters.length}卡</span>`:""}
          ${m?`<span class="st-pw-usage-badge" title="已聊 ${p.charCount} 个角色卡 · ${p.chatCount} 个聊天档 · 累计 ${Be(p.durationMs)}">· ${p.charCount}角/${p.chatCount}档/${He(p.durationMs)}</span>`:""}
        </div>
      </div>
      <div class="st-pw-item-actions">
        <button type="button" class="st-pw-fav-btn ${t.meta.favorite?"is-fav":""}" data-avatar-id="${_(t.avatarId)}" title="收藏">
          <i class="fa-${t.meta.favorite?"solid":"regular"} fa-star"></i>
        </button>
        ${t.isActive?'<span class="st-pw-active-label">当前</span>':s?"":`<button type="button" class="menu_button st-pw-mini-btn st-pw-use-persona-btn" data-avatar-id="${_(t.avatarId)}">使用</button>`}
      </div>
    </div>
  `}function wt(t,e){return e?[t.name,t.avatarId,t.description,t.lorebook,...it(t.meta),t.meta.note,...t.meta.tags||[],...t.meta.boundCharacters||[],...(t.meta.extraWorldbooks||[]).map(a=>a.name),...(t.meta.traits||[]).map(a=>`${a.title} ${a.keywords}`)].join(" ").toLowerCase().includes(e):!0}function za(t,e,a,s,r=!1){const n=t.filter(g=>g.isLukerCharacterOnly).length,i=t.length-n,l=t.filter(g=>g.meta.favorite).length,d=t.filter(g=>{const k=At(g.avatarId);return k.chatCount>0||k.durationMs>0}).length;if(r){const g=(k,v,$)=>`<button type="button" class="st-pw-filter-pill ${o.activeFilter===k?"active":""}"
      data-filter="${k}" aria-pressed="${o.activeFilter===k}"><span>${v}</span><small>${$}</small></button>`;return`<div class="st-pw-group-tabs st-pw-four-filters">
      ${g("all","全部",t.length)}
      ${g("global","全局",i)}
      ${g("dedicated","卡内专属",n)}
      ${g("chatted","已聊过",d)}
    </div>`}const p=[];o.lastExcludedOrphanCount>0&&p.push(`已过滤 ${o.lastExcludedOrphanCount} 条无头像残留`),o.lastMergedDuplicateCount>0&&p.push(`已合并 ${o.lastMergedDuplicateCount} 条跨卡同名重复`);const m=e.find(g=>g.isCurrentChar)||null,b=e.filter(g=>!g.isCurrentChar),h=b.length>=2,A=o.activeFilter.startsWith("char:")&&(!m||o.activeFilter!==m.id);return`
    <div class="st-pw-group-tabs">
      <button type="button" class="st-pw-filter-pill ${o.activeFilter==="all"?"active":""}" data-filter="all" title="所有去重后的真实人设总数">
        全部 (${t.length})
      </button>
      ${n>0?`
            <button type="button" class="st-pw-filter-pill ${o.activeFilter==="global"?"active":""}" data-filter="global" title="全局人设列表中的人设数量（与 Luker 原生全局列表一致）">
              全局 (${i})
            </button>
            <button type="button" class="st-pw-filter-pill ${o.activeFilter==="dedicated"?"active":""}" data-filter="dedicated" title="Luker 中设为 Character Only 仅保存在角色卡内部的人设">
              卡内专属 (${n})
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
      ${m?`
            <button type="button" class="st-pw-filter-pill ${o.activeFilter===m.id?"active":""}" data-filter="${_(m.id)}" title="当前打开角色绑定的 User">
              <i class="fa-solid fa-user-tag"></i> ${q(m.name)} (${m.members.length})
            </button>
          `:""}
      ${h?`
            <select class="text_pole st-pw-char-filter-select ${A?"is-active-select":""}" title="按绑定角色筛选 User（避免大量连线角色撑满屏幕）">
              <option value="all">按角色筛选 (${e.length})…</option>
              ${e.map(g=>`<option value="${_(g.id)}" ${o.activeFilter===g.id?"selected":""}>${g.isCurrentChar?"★ ":""}${q(g.name)} (${g.members.length})</option>`).join("")}
            </select>
          `:b.map(g=>`
                  <button type="button" class="st-pw-filter-pill ${o.activeFilter===g.id?"active":""}" data-filter="${_(g.id)}" title="角色绑定的 User 自动分组">
                    <i class="fa-solid fa-user-tag"></i> ${q(g.name)} (${g.members.length})
                  </button>
                `).join("")}
      ${(()=>{const g=Yt(a),k=o.activeFilter.startsWith("group:")||o.activeFilter.startsWith("gparent:");return g.length<=3&&a.length<=4?g.map(v=>v.kind==="parent"?`
                  <button type="button" class="st-pw-filter-pill ${o.activeFilter===v.sectionId?"active":""}" data-filter="${_(v.sectionId)}" title="筛选大类「${_(v.parentName)}」及其全部子分组">
                    <i class="fa-solid fa-folder-open"></i> ${q(v.parentName)} (${v.uniqueCount})
                  </button>
                `:`
                  <button type="button" class="st-pw-filter-pill ${o.activeFilter===v.group.id?"active":""}" data-filter="${_(v.group.id)}">
                    ${q(v.group.name)} (${v.group.members.length})
                  </button>
                `).join(""):`
          <select class="text_pole st-pw-char-filter-select st-pw-group-filter-select ${k?"is-active-select":""}" title="按自定义大类或子分组筛选 User">
            <option value="all">按分组筛选 (${a.length})…</option>
            ${g.map(v=>{if(v.kind==="leaf")return`<option value="${_(v.group.id)}" ${o.activeFilter===v.group.id?"selected":""}>📁 ${q(v.group.name)} (${v.group.members.length})</option>`;const $=`<option value="${_(v.sectionId)}" ${o.activeFilter===v.sectionId?"selected":""}>📁 ${q(v.parentName)} · 全部 (${v.uniqueCount})</option>`,y=v.children.map(w=>`<option value="${_(w.group.id)}" ${o.activeFilter===w.group.id?"selected":""}>　├ 📂 ${q(w.childName)} (${w.group.members.length})</option>`).join("");return $+y}).join("")}
          </select>
        `})()}
      ${(e.length>0||a.length>0)&&s.length>0?`<button type="button" class="st-pw-filter-pill ${o.activeFilter==="ungrouped"?"active":""}" data-filter="ungrouped">未分组 (${s.length})</button>`:""}
    </div>
    ${p.length>0?`<div class="st-pw-dedup-notice">${q(p.join(" · "))}</div>`:""}
  `}function Ga(t,e,a,s){const r=s.find(n=>n.id===a)||s[0];return`<div class="st-pw-choice-field">
    <span class="st-pw-choice-label">${q(e)}</span>
    <button type="button" class="st-pw-picker-trigger st-pw-open-filter-picker"
      data-pw-filter-picker="${t}" data-pw-filter-selected="${_(r.id)}"
      aria-label="${_(e+"："+r.label)}" aria-haspopup="dialog">
      <span>${q(r.label)}</span><i class="fa-solid fa-chevron-right" aria-hidden="true"></i>
    </button>
    <template>${s.map(n=>`<option value="${_(n.id)}">${q(n.label)}</option>`).join("")}</template>
  </div>`}function zs(t,e,a,s,r=!1){const n=o.activeFilter,i=!["all","global","dedicated","chatted"].includes(n),l=Yt(a),d=(h,A,g)=>`<button type="button" class="st-pw-filter-pill ${n===h?"active":""}"
    data-filter="${h}" aria-pressed="${n===h}">${A} (${g})</button>`,p=[{id:"all",label:`全部角色 (${e.length})`},...e.map(h=>({id:h.id,label:(h.isCurrentChar?"★ ":"")+h.name+" ("+h.members.length+")"}))],m=[{id:"all",label:`全部分组 (${a.length})`},...l.flatMap(h=>h.kind==="leaf"?[{id:h.group.id,label:h.group.name+" ("+h.uniqueCount+")"}]:[{id:h.sectionId,label:h.parentName+" · 全部 ("+h.uniqueCount+")"},...h.children.map(A=>({id:A.group.id,label:"　├ "+A.childName+" ("+A.group.members.length+")"}))])],b=`
      <div class="st-pw-filter-heading"><strong>更多筛选</strong><button type="button" class="st-pw-filter-pill st-pw-filter-reset" data-filter="all">重置</button></div>
      <div class="st-pw-filter-field"><span>快捷标签</span><div class="st-pw-filter-chips">
        ${d("fav",'<i class="fa-solid fa-star" aria-hidden="true"></i> 收藏',t.filter(h=>h.meta.favorite).length)}
        ${d("ungrouped","未分组",s.length)}
      </div></div>
      ${Ga("character","按角色筛选",n,p)}
      ${Ga("group","按分组筛选",n,m)}`;return r?`<div class="st-pw-filter-card" data-pw-mobile-filters hidden>
    <button type="button" data-pw-filter-back><i class="fa-solid fa-chevron-left" aria-hidden="true"></i> 返回操作</button>
    ${b}
  </div>`:`<details class="st-pw-action-menu st-pw-quiet-menu st-pw-filter-menu ${i?"is-filtering":""}">
    <summary class="st-pw-quiet-icon st-pw-filter-trigger" aria-label="筛选"><i class="fa-solid fa-filter" aria-hidden="true"></i><span>筛选</span></summary>
    <div class="st-pw-action-menu-items st-pw-filter-card">${b}</div>
  </details>`}function we(t,e,a=""){return`<details class="st-pw-action-menu st-pw-quiet-menu">
    <summary class="${a?"menu_button st-pw-mini-btn st-pw-primary-btn":"st-pw-quiet-icon"}" aria-label="${_(t)}" title="${_(t)}">${a||'<i class="fa-solid fa-ellipsis" aria-hidden="true"></i>'}</summary>
    <div class="st-pw-action-menu-items">${e}</div>
  </details>`}function Gs(t,e){const a=Yt(t),s=a.find(l=>l.kind==="parent"&&l.parentName===e),r=(l,d,p,m,b,h)=>`<button type="button" class="st-pw-quiet-icon ${h?"st-pw-move-parent-group-btn":"st-pw-move-group-btn"}"
      ${h?"data-parent-name":"data-group-name"}="${_(l)}" data-move-dir="${d}"
      aria-label="${_(p+" "+l)}" title="${p}" ${b?"":"disabled"}><i class="fa-solid fa-${m}" aria-hidden="true"></i></button>`,n=({name:l,label:d,count:p,index:m,total:b,isTop:h,group:A,children:g})=>{const k=A?.isSameNameGroup?"fa-solid fa-user-group":"fa-regular fa-folder";return`<div class="st-pw-folder-section st-pw-reorder-unit" data-pw-order-name="${_(l)}">
      <div class="st-pw-folder-header">
        <button type="button" class="st-pw-folder-title-wrap st-pw-drag-group"
          title="拖动以调整顺序，也可用方向键" aria-label="${_("拖动 "+d)}">
          <span class="st-pw-drag-dots" aria-hidden="true">⠿</span><i class="${k} st-pw-folder-icon" aria-hidden="true"></i>
          <span class="st-pw-folder-name">${q(d)}</span>
          <span class="st-pw-folder-count">${p}</span>
          ${A?.isSameNameGroup?'<span class="st-pw-tiny-tag st-pw-samename-tag">同名</span>':""}
          ${g?`<span class="st-pw-tiny-tag">${g}子组</span>`:""}
        </button>
        <div class="st-pw-folder-actions st-pw-sort-arrows">
          ${r(l,"top","置顶","angles-up",m>0,h)}
          ${r(l,"up","上移","arrow-up",m>0,h)}
          ${r(l,"down","下移","arrow-down",m<b-1,h)}
        </div>
      </div>
    </div>`},i=s?s.children.map((l,d)=>n({name:l.group.name,label:l.childName,count:l.group.members.length,index:d,total:s.children.length,group:l.group,isTop:!1})):a.map((l,d)=>n({name:l.key,label:l.key,count:l.uniqueCount,index:d,total:a.length,group:l.kind==="leaf"?l.group:l.directGroup,children:l.children?.length,isTop:!0}));return`<section class="st-pw-reorder-body" aria-label="调整分组顺序" data-pw-order-parent="${_(s?.parentName||"")}">
    <header class="st-pw-reorder-head"><strong>${s?q(s.parentName)+" · 子组顺序":"调整分组顺序"}</strong>
      <button type="button" class="menu_button st-pw-mini-btn st-pw-primary-btn st-pw-finish-reorder">完成</button>
    </header>
    <div class="st-pw-reorder-rows">${i.join("")||'<p class="st-pw-muted-hint">还没有可调整的分组。</p>'}</div>
  </section>`}function Vs(t){const e=t.querySelector(".st-pw-reorder-body"),a=e?.querySelector(".st-pw-reorder-rows");if(!a)return;const s=Array.from(a.children).filter(b=>b.hasAttribute("data-pw-order-name"));if(s.length<2)return;const r=e.dataset.pwOrderParent||"",n=(b,h,A)=>{const g=Z(),k=ke(g,!0),v=bs(k,b.dataset.pwOrderName,h.dataset.pwOrderName,A,r);v.length===k.length&&v.some(($,y)=>$!==k[y])&&ze(g,v)};let i=null,l=0;const d=()=>{if(!i)return;const b=a.getBoundingClientRect();if(i.x<b.left-20||i.x>b.right+20||i.y<b.top-24||i.y>b.bottom+24){i.target?.removeAttribute("data-pw-drop"),i.target=null;return}const h=s.filter(v=>v!==i.source),A=h.find(v=>v.getBoundingClientRect().bottom>=i.y)||h.at(-1);if(!A)return;const g=A.getBoundingClientRect(),k=i.y>(g.top+g.bottom)/2;A!==i.target&&i.target?.removeAttribute("data-pw-drop"),i.target=A,i.after=k,A.dataset.pwDrop=k?"after":"before"},p=()=>{if(!i||!a.isConnected||!i.moved){l=0;return}const b=a.getBoundingClientRect();if(i.x>=b.left-20&&i.x<=b.right+20&&i.y>=b.top-24&&i.y<=b.bottom+24){const h=Math.min(48,b.height/4);i.y<b.top+h?a.scrollTop-=8:i.y>b.bottom-h&&(a.scrollTop+=8),d()}l=requestAnimationFrame(p)},m=(b,h)=>{if(!i||b.pointerId!==i.id)return;h&&i.moved&&d();const A=i;i=null,cancelAnimationFrame(l),l=0,A.source.classList.remove("is-group-dragging"),A.target?.removeAttribute("data-pw-drop"),h&&A.moved&&A.target&&n(A.source,A.target,A.after)};for(const[b,h]of s.entries()){const A=h.querySelector(".st-pw-drag-group");A.addEventListener("pointerdown",g=>{i||g.button!==0||!g.isPrimary||(A.setPointerCapture(g.pointerId),i={id:g.pointerId,source:h,initial:g.clientY,x:g.clientX,y:g.clientY,moved:!1,target:null})}),A.addEventListener("pointermove",g=>{!i||g.pointerId!==i.id||(i.x=g.clientX,i.y=g.clientY,!i.moved&&Math.abs(i.y-i.initial)>=5&&(i.moved=!0,h.classList.add("is-group-dragging"),l=requestAnimationFrame(p)),i.moved&&d())}),A.addEventListener("pointerup",g=>m(g,!0)),A.addEventListener("pointercancel",g=>m(g,!1)),A.addEventListener("lostpointercapture",g=>m(g,!1)),A.addEventListener("keydown",g=>{const k=g.key==="ArrowUp"?s[b-1]:g.key==="ArrowDown"?s[b+1]:null;k&&(g.preventDefault(),g.stopPropagation(),n(h,k,g.key==="ArrowDown"),Array.from(t.querySelectorAll("[data-pw-order-name]")).find(v=>v.dataset.pwOrderName===h.dataset.pwOrderName)?.querySelector(".st-pw-drag-group")?.focus({preventScroll:!0}))})}}function Va(t,e,a=!1){const s=t.sortBy||"default",r=t.viewMode||"standard",n=[{id:"default",label:"默认排序"},{id:"recent",label:"最近使用"},{id:"duration",label:"聊天时长"},{id:"chats",label:"聊天档数"},{id:"fav",label:"收藏优先"},{id:"name",label:"名称 A-Z"}],i=`<details class="st-pw-action-menu st-pw-quiet-menu st-pw-inline-sort">
    <summary aria-label="人设排序">${q(n.find(l=>l.id===s)?.label||"默认排序")}<i class="fa-solid fa-chevron-down" aria-hidden="true"></i></summary>
    <div class="st-pw-action-menu-items">${n.map(l=>`<button type="button" data-pw-sort-choice="${l.id}" aria-pressed="${l.id===s}">${l.label}</button>`).join("")}</div>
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
        <button type="button" class="st-pw-view-seg-btn ${r==="standard"?"active":""}" data-view-mode="standard" title="标准卡片"><i class="fa-solid fa-bars"></i></button>
        <button type="button" class="st-pw-view-seg-btn ${r==="compact"?"active":""}" data-view-mode="compact" title="紧凑单行"><i class="fa-solid fa-grip-lines"></i></button>
        <button type="button" class="st-pw-view-seg-btn ${r==="grid"?"active":""}" data-view-mode="grid" title="头像宫格"><i class="fa-solid fa-border-all"></i></button>
      </div>
      <button type="button" class="menu_button st-pw-mini-btn ${e}" title="新建自定义分组">
        + 新建组
      </button>
    </div>
  `}function Ya({mode:t="inline",compact:e=!1,customGroups:a=[],filterMenu:s="",compactPhone:r=!1,activeExtras:n="",searchId:i,charSelectId:l,hostChars:d,currentCharName:p,settings:m,sameNameBuckets:b=[]}){const h=t==="inline",A=h?"st-pw-inline-create-btn":"st-pw-modal-create-btn",g=h?"st-pw-inline-upload-btn":"st-pw-modal-upload-btn",k=h?"st-pw-inline-add-group-btn":"st-pw-add-group-btn";m.sortBy,m.viewMode;const v=Array.isArray(b)?b.length:0,$=`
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
      <input type="text" id="${_(i)}" class="text_pole st-pw-sidebar-search st-pw-themed-search" placeholder="搜索人设、分组、世界书…" value="${_(o.searchQuery)}" autocomplete="off" />
      <button type="button" class="menu_button st-pw-mini-btn st-pw-toggle-multi-btn ${o.multiSelectMode?"is-active-mode":""}" title="开启多选模式，批量移入分组、绑卡、绑世界书、导出分享包或删除">
        ${o.multiSelectMode?`完成${o.multiSelectedIds.size>0?` (${o.multiSelectedIds.size})`:""}`:"多选"}
      </button>
      <details class="st-pw-action-menu">
        <summary class="menu_button st-pw-mini-btn st-pw-primary-btn" title="新建人设">+ 新建</summary>
        <div class="st-pw-action-menu-items">
          <button type="button" class="menu_button st-pw-mini-btn ${A}">空白人设</button>
          <button type="button" class="menu_button st-pw-mini-btn ${g}">用头像新建</button>
        </div>
      </details>
      <button type="button" class="menu_button st-pw-mini-btn st-pw-import-share-pack-btn" title="从分享包新建人设">
        <i class="fa-solid fa-file-import" aria-hidden="true"></i> 导入
      </button>
    </div>

    <div class="st-pw-list-tools">
      <div class="st-pw-list-tools-buttons">
      <button type="button" class="menu_button st-pw-mini-btn st-pw-scan-history-btn" ${o.isScanningHistory?"disabled":""} title="扫描全部历史聊天存档的使用时长与场次">
        <i class="fa-solid fa-${o.isScanningHistory?"spinner fa-spin":"chart-simple"}"></i> ${o.isScanningHistory?q(o.scanProgressText||"扫描中…"):"扫描统计"}
      </button>
      <button type="button" class="menu_button st-pw-mini-btn st-pw-toggle-samename-btn ${m.autoGroupSameName?"is-active-mode":""}" title="开启后，名字相同的多个人设（≥2 个同名）将自动归为一组">
        <i class="fa-solid fa-user-group"></i> 同名成组${v>0?` (${v})`:""}
      </button>
      <button type="button" class="menu_button st-pw-mini-btn st-pw-fold-all-btn">全部收起</button>
      <button type="button" class="menu_button st-pw-mini-btn st-pw-sync-cloud-avatars-btn" title="同步刷新图床或云端头像缓存">
        刷新头像
      </button>
      ${h?`
            <button type="button" class="menu_button st-pw-mini-btn st-pw-toggle-raw-list-btn" title="切换到酒馆原生平铺列表">
              原生列表
            </button>
          `:""}
    </div>
    <div class="st-pw-sidebar-create-bar">
      <select id="${_(l)}" class="text_pole st-pw-flex-select" title="选一个角色卡，把多个人设绑到它下面自动归为一组">
        <option value="">+ 按角色绑一组人设…</option>
        ${p?`<option value="${_(p)}">当前角色：${q(p)}</option>`:""}
        ${d.filter(u=>u.name!==p).map(u=>`<option value="${_(u.name)}">${q(u.name)}</option>`).join("")}
      </select>
    </div>
    </div>

    ${Va(m,k)}
  `;if(!e)return $;const y=$.indexOf('<div class="st-pw-inline-left-top">'),w=document.createElement("template");w.innerHTML=$.slice(y);const S=u=>w.content.querySelector(u)?.outerHTML||"",C=u=>`<i class="fa-solid fa-${u}" aria-hidden="true"></i> `,L=`${S(".st-pw-import-share-pack-btn")}
    ${S(".st-pw-toggle-multi-btn").replace(`>
        `,`>
        `+C("square-check"))}`,N=`
        <span class="st-pw-menu-section">分组整理</span>
        <button type="button" class="st-pw-toggle-samename-btn ${m.autoGroupSameName?"is-active-mode":""}" aria-pressed="${!!m.autoGroupSameName}">
          ${C("user-group")}<span>同名成组</span>${v?`<small>${v}</small>`:""}
        </button>
        <button type="button" class="st-pw-open-character-picker" ${d.length?"":"disabled"}>
          ${C("link")}<span>按角色绑一组人设</span>${C("chevron-right")}
        </button>
        <button type="button" class="st-pw-fold-all-btn">${C("arrows-up-down")}<span>全部收起</span></button>
        <button type="button" class="st-pw-open-reorder" ${a.length?"":"disabled"}>${C("sort")}<span>调整分组顺序</span></button>
        <span class="st-pw-menu-section">数据维护</span>
        <button type="button" class="st-pw-scan-history-btn st-pw-home-scan-btn" ${o.isScanningHistory?"disabled":""}>${C("chart-simple")}<span>扫描使用统计</span></button>
        <button type="button" class="st-pw-sync-cloud-avatars-btn">${C("rotate-right")}<span>刷新头像</span></button>`,c=`<div class="st-pw-organize-wrap${r&&!["all","global","dedicated","chatted"].includes(o.activeFilter)?" is-filtering":""}">
    ${we(r?"更多操作":"整理人设",r?`
      ${L}
      <button type="button" data-pw-show-filters>${C("filter")}<span>筛选</span>${C("chevron-right")}</button>
      ${N}
      ${n?`<span class="st-pw-menu-section">当前人设</span>${n}`:""}
      ${s}
    `:N)}
    <span class="st-pw-scan-indicator" aria-hidden="true" hidden></span>
  </div>`;return $.slice(0,y)+`<div class="st-pw-compact-search">
      ${C("magnifying-glass")}${S(".st-pw-sidebar-search")}
      ${we("新建菜单",S("."+A)+S("."+g),"+ 新建")}
      ${r?c:""}
    </div>
    ${r?"":`<div class="st-pw-home-quick-actions">${L}${s}${c}</div>`}`}function _t({force:t=!1}={}){const e=document.querySelector("#stm_pw_wardrobe_modal");if(!e||e.classList.contains("st-pw-hidden")||!t&&document.activeElement&&e.contains(document.activeElement)&&(document.activeElement.tagName==="INPUT"||document.activeElement.tagName==="TEXTAREA"||document.activeElement.tagName==="SELECT")&&document.activeElement.type!=="checkbox")return;const a=Z(),s=st(),r=Je(),n=Qt(),i=Ct()?.name||"",{characterGroups:l,customGroups:d,ungroupedMembers:p,sameNameBuckets:m}=Zt(s),b=s.find(R=>R.isActive)||null,h=s.find(R=>R.avatarId===o.selectedAvatarId)||b||s[0]||null;if(h&&o.selectedAvatarId!==h.avatarId&&(o.selectedAvatarId=h.avatarId),o.activeFilter.startsWith("char:")&&!l.some(R=>R.id===o.activeFilter)&&(o.activeFilter="all"),o.activeFilter.startsWith("group:")&&!d.some(R=>R.id===o.activeFilter)&&(o.activeFilter="all"),o.activeFilter.startsWith("gparent:")){const R=o.activeFilter.slice(8);d.some(G=>nt(G.name).parent===R)||(o.activeFilter="all")}const A=o.searchQuery.trim().toLowerCase(),g=b?b.meta:null,k=g?g.extraWorldbooks.filter(R=>R.enabled&&R.name):[],v=g?g.traits.filter(R=>R.enabled&&String(R.content||"").trim()):[],$=e.classList.contains("stm-embedded-wardrobe"),y=$&&window.matchMedia("(max-width: 899px)").matches,w=$&&o.multiSelectMode,S=$?o.inlineOptions:null,C=S?.detail,L=$&&!w&&(o.wardrobeDetailPage||!!C),N=$&&!w&&!C&&o.wardrobeReorderParent!==null;if(C){const{avatarId:R,name:G,title:rt,avatarUrl:ft}=h??{};C.select(h?{avatarId:R,name:G,title:rt,avatarUrl:ft}:null)}const c=$?Va(a,"st-pw-add-group-btn",!0):"",u=$?`<div class="st-pw-active-banner">
    <span class="st-pw-active-dot" aria-hidden="true"></span>
    ${b?`<button type="button" class="st-pw-active-persona-link" data-avatar-id="${_(b.avatarId)}"
      title="打开当前 User 详情">${q(b.name)}</button>`:"<strong>无</strong>"}
    <span class="st-pw-active-label">当前生效</span>
    <button type="button" class="st-pw-preview-active-prompt-btn" aria-label="生效预览">预览 <i class="fa-solid fa-chevron-right" aria-hidden="true"></i></button>
  </div>`:"",f=$&&(b?.lorebook||k.length||v.length)?`<div class="st-pw-active-extras">
    ${b?.lorebook?`<span>世界书：${q(b.lorebook)}</span>
      <button type="button" class="st-pw-act-popup-book" data-book="${_(b.lorebook)}">条目</button>
      <button type="button" class="st-pw-act-jump-book" data-book="${_(b.lorebook)}">跳转</button>`:""}
    ${k.length||v.length?`<span>附加书 ${k.length} · 随身设定 ${v.length}</span>`:""}
  </div>`:"",E=`
    <div class="st-pw-wardrobe-dialog" role="dialog" aria-modal="true">
      ${$?"":`<div class="st-pw-modal-header">
        <div class="st-pw-header-left">
          ${$?"":'<span class="st-pw-modal-title">人设管理</span>'}
          <span class="st-pw-header-meta">当前生效：<strong>${q(b?b.name:"无")}</strong></span>
          ${b?.lorebook?`
                <span class="st-pw-header-divider">·</span>
                <span class="st-pw-header-meta">世界书：<strong>${q(b.lorebook)}</strong></span>
                <button type="button" class="menu_button st-pw-mini-btn st-pw-act-popup-book" data-book="${_(b.lorebook)}">条目</button>
                <button type="button" class="menu_button st-pw-mini-btn st-pw-act-jump-book" data-book="${_(b.lorebook)}">跳转</button>
              `:""}
          ${k.length||v.length?`<span class="st-pw-header-divider">·</span><span class="st-pw-header-meta">附加书 ${k.length} · 随身设定 ${v.length}</span>`:""}
        </div>
        <div class="st-pw-modal-header-actions">
          <button type="button" class="menu_button st-pw-mini-btn st-pw-preview-active-prompt-btn">生效预览</button>
          ${$?"":'<button type="button" class="menu_button st-pw-mini-btn st-pw-refresh-host-btn" title="同步列表"><i class="fa-solid fa-rotate"></i></button>'}
          <button type="button" class="menu_button st-pw-mini-btn st-pw-close-wardrobe-btn" title="关闭"><i class="fa-solid fa-xmark"></i> 关闭</button>
        </div>
      </div>`}

      <div class="st-pw-workbench ${w?"st-pw-bulk-mode":""} ${L?"st-pw-show-detail":"st-pw-show-list"}${C?" st-pw-external-detail":""}"${o.desktopSidebarWidth?` style="--st-pw-sidebar-w:${o.desktopSidebarWidth}px"`:""}>
        <aside class="st-pw-sidebar" tabindex="-1" aria-label="人设列表">
          ${w?Hs():`${$?'<div class="st-pw-wardrobe-home-card">'+u+(y?"":f):""}
          ${Ya({mode:"modal",compact:$,customGroups:d,compactPhone:y,activeExtras:y?f:"",filterMenu:$?zs(s,l,d,p,y):"",searchId:"st_pw_search_input",charSelectId:"st_pw_create_char_group_select",hostChars:n,currentCharName:i,settings:a,sameNameBuckets:m})}

          ${za(s,l,d,p,$)}
          ${$?`<div class="st-pw-scan-status" hidden>
            <div class="st-pw-scan-status-line"><i class="fa-solid fa-rotate-right" aria-hidden="true"></i>
              <span data-pw-scan-label role="status"></span><strong data-pw-scan-count></strong>
            </div><progress aria-label="扫描使用统计进度"></progress>
          </div></div>`:""}
          ${y&&!N?'<div class="st-pw-mobile-band" aria-hidden="true"></div>':""}
          ${N?"":c}
          ${N||$?"":Ba(a,n,i,r)}`}

          <!-- 分组树列表：同一角色下绑的多个 User 自动归在一组，自定义组也自动归在一组 -->
          <div class="st-pw-persona-list is-view-${_(w?"standard":a.viewMode||"standard")}" ${N?"hidden":""}>
            ${ts(s,h?.avatarId,l,d,p,A,$)}
          </div>
          ${N?Gs(d,o.wardrobeReorderParent):""}
          ${w?Bs(a,n,i,r):""}
        </aside>

        <div class="st-pw-column-resize" role="separator" aria-label="调整人设列表宽度" aria-orientation="vertical" tabindex="0"></div>
        <main class="st-pw-detail-pane">
          ${h?C?"<div data-st-pw-inline-detail></div>":Ks(h,r,n,i,a,!!S?.openAvatarRotation,$):'<div class="st-pw-empty-state">未选择 User</div>'}
        </main>
      </div>
    </div>
  `;if(e.childElementCount>0&&E===o.lastModalRenderedHtml)return;const P=e.querySelector(".st-pw-persona-list"),M=e.querySelector(".st-pw-detail-pane"),U=P?.clientHeight?P.scrollTop:o.savedModalListScrollTop,W=e.querySelector(".st-pw-reorder-rows")?.scrollTop||0,X=M?M.scrollTop:o.savedModalDetailScrollTop;o.lastModalRenderedHtml=E,e.wardrobePopoverCleanup?.(),e.wardrobeCharacterPickerCleanup?.(),e.innerHTML=E,C&&e.querySelector("[data-st-pw-inline-detail]")?.append(C.element),Wt(e),ca(e,h,s),Vs(e),Ke(e),Qs(e),h&&S?.openAvatarRotation&&e.querySelectorAll(".st-pw-avatar-rotation-btn").forEach(R=>R.addEventListener("click",()=>{const G=R.closest("details");G&&(G.open=!1),S.openAvatarRotation(h.avatarId)}));const O=e.querySelector(".st-pw-persona-list"),T=e.querySelector(".st-pw-detail-pane"),V=e.querySelector(".st-pw-reorder-rows");V&&(V.scrollTop=W),O&&(O.clientHeight&&(O.scrollTop=U),O.addEventListener("scroll",()=>{o.savedModalListScrollTop=O.scrollTop},{passive:!0})),T&&(T.scrollTop=X,T.addEventListener("scroll",()=>{o.savedModalDetailScrollTop=T.scrollTop},{passive:!0}))}function Ka(t,e,a){return`
    <div class="st-pw-batch-box">
      <div class="st-pw-batch-head">
        <span>勾选要归入「<strong>${q(e)}</strong>」的 User：</span>
        <button type="button" class="st-pw-link-btn st-pw-close-batch">完成</button>
      </div>
      <div class="st-pw-batch-list">
        ${a.map(s=>{const r=t==="character"?s.meta.boundCharacters.some(n=>n.toLowerCase()===e.toLowerCase()):Fe(s.meta,e);return`
              <label class="st-pw-batch-item">
                <input type="checkbox" class="st-pw-batch-check" data-target-type="${_(t)}" data-target-name="${_(e)}" data-avatar-id="${_(s.avatarId)}" ${r?"checked":""} />
                <span>${q(s.name)}</span>
              </label>
            `}).join("")}
      </div>
    </div>
  `}function ia(t,e,a=!1){const s=it(t?.meta),r=(e.groups||[]).filter(n=>!s.includes(n));return`
    <div class="st-pw-char-chips-row st-pw-group-chips-row">
      ${s.length===0?a?"":'<span class="st-pw-muted" style="font-size:0.82rem;">未加入自定义分组</span>':s.map(n=>`
                  <span class="st-pw-char-chip st-pw-group-chip">
                    <span class="st-pw-group-chip-jump" data-group="${_(n)}" title="点击在左侧筛选该分组下的所有 User"><i class="fa-solid fa-folder" style="opacity:0.75;margin-right:3px;"></i>${q(n)}</span>
                    <button type="button" class="st-pw-chip-remove st-pw-group-chip-remove" data-group="${_(n)}" title="从分组「${_(n)}」移出">×</button>
                  </span>
                `).join("")}
      ${a?`<button type="button" class="st-pw-persona-add st-pw-pick-detail-group" aria-label="添加分组">+ 分组</button>
        <template class="st-pw-detail-group-options">
          ${r.map(n=>`<option value="add:${_(n)}">${q(n)}</option>`).join("")}
          <option value="__new__">新建自定义分组</option>
          ${s.length>=2?'<option value="__clear_all__">清空所属分组</option>':""}
        </template>`:`<select id="st_pw_detail_group" class="text_pole st-pw-char-add-select" title="将此 User 加入自定义分组（支持同时属于多个分组）">
        <option value="">+ 加入自定义分组…</option>
        ${r.map(n=>`<option value="add:${_(n)}">加入分组：${q(n)}</option>`).join("")}
        <option value="__new__">+ 新建自定义分组…</option>
        ${s.length>=2?`<option value="__clear_all__">— 清空所属分组 (${s.length}) —</option>`:""}
      </select>`}
    </div>
  `}function Lt({mode:t="create_group",targetName:e="",presetParent:a="",preselectedIds:s=[],draftParent:r=void 0,draftCustomParent:n="",draftGroupName:i=void 0,onSaved:l=null}={}){const d=Z(),p=pt(st(),d.sortBy||"default"),m=String(e||"").trim(),b=String(a||"").split("/")[0].trim(),h=t==="create_group",A=t==="edit_group",g=t==="edit_group_meta",k=t==="edit_character",v=h||A||g,$=nt(m),y=ks(d).filter(I=>h?!0:$.isSubgroup||I!==m);b&&!y.includes(b)&&y.unshift(b),$.isSubgroup&&$.parent&&!y.includes($.parent)&&y.unshift($.parent);const w=r!==void 0?String(r):h?b:$.isSubgroup?$.parent:"",S=String(n||""),C=i!==void 0?String(i):h?"":$.isSubgroup?$.child:$.fullName,L=Ee(p),N=new Set(s.filter(Boolean));if((A||g)&&m){const I=($.isSubgroup?$.child:$.fullName).toLowerCase();for(const j of p)(Fe(j.meta,m)||d.autoGroupSameName&&sa(j.name).toLowerCase()===I)&&N.add(j.avatarId)}else if(k&&m){const I=m.toLowerCase();for(const j of p)j.meta.boundCharacters.some(Q=>Q.toLowerCase()===I)&&N.add(j.avatarId)}const c=new Set(N);let u="",f="all",E="",P=[],M=document.querySelector("#st_pw_group_member_modal");M||(M=document.createElement("div"),M.id="st_pw_group_member_modal",M.className="st-pw-modal-backdrop st-pw-group-picker-backdrop",document.body.appendChild(M)),la(M),M.style.setProperty("--pw-gp-open-height",Math.max(window.innerHeight,document.documentElement.clientHeight)+"px"),zt(M),M.classList.remove("st-pw-hidden");const U=h?"新建分组":g?`编辑分组「${m}」`:k?`管理角色「${m}」绑定的 User`:`编辑分组「${m}」与成员`,W=p.filter(I=>it(I.meta).length===0).length,X=p.filter(I=>I.meta.favorite).length,O=w==="__custom_parent__",T=[{value:"",label:"无（一级分组）"},...y.map(I=>({value:I,label:I})),{value:"__custom_parent__",label:"新建上级大类…"}],V=T.find(I=>I.value===w)||T[0];M.innerHTML=`
    <div class="st-pw-group-picker-dialog st-pw-gp-polished ${g?"st-pw-gp-meta-only-dialog":""}" role="dialog" aria-modal="true" aria-label="${_(U)}">
      <div class="st-pw-modal-header">
        <div class="st-pw-header-left">
          <span class="st-pw-modal-title">${q(U)}</span>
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
                  placeholder="输入分组名称（支持 大类/子组）" value="${_(C)}" autocomplete="off" />
                <div class="st-pw-gp-parent-row">
                  <span class="st-pw-gp-field-label">上级大类</span>
                  <select id="st_pw_gp_parent_select" hidden>
                    ${T.map(I=>`<option value="${_(I.value)}" ${I===V?"selected":""}>${q(I.label)}</option>`).join("")}
                  </select>
                  <button type="button" class="st-pw-gp-parent-trigger" aria-label="选择上级大类" aria-expanded="false"
                    aria-controls="st_pw_gp_parent_options"><span>${q(V.label)}</span><i class="fa-solid fa-chevron-down" aria-hidden="true"></i></button>
                  <button type="button" class="st-pw-link-btn st-pw-gp-quick-new-parent" title="创建新的上级大类">+ 新建大类</button>
                  <div id="st_pw_gp_parent_options" class="st-pw-gp-parent-options" hidden>
                    <input type="search" class="st-pw-themed-search" aria-label="搜索上级大类" placeholder="搜索上级大类…" autocomplete="off">
                    <div class="st-pw-gp-parent-matches">
                      ${T.map(I=>`<button type="button" data-pw-parent-value="${_(I.value)}"
                        aria-pressed="${I===V}">${q(I.label)}</button>`).join("")}
                      <div class="st-pw-gp-no-parent-match" role="status" hidden>没有匹配的大类</div>
                    </div>
                  </div>
                  <input type="text" id="st_pw_gp_custom_parent" class="text_pole st-pw-gp-custom-parent ${O?"":"st-pw-hidden"}"
                    aria-label="新建上级大类名称" placeholder="输入新大类名称…" value="${_(S)}" autocomplete="off" />
                </div>
                <div class="st-pw-gp-name-err st-pw-hidden">请先填写分组名称</div>
                ${!g&&L.length>0?`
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
                                <button type="button" class="st-pw-filter-pill st-pw-gp-samename-chip" data-samename="${_(I.name)}" title="填入组名「${_(I.name)}」并自动勾选这 ${I.members.length} 个同名 User">
                                  ${q(I.name)} (${I.members.length})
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
                  <button type="button" class="st-pw-filter-pill active" data-gp-tab="all">全部 ${p.length}</button>
                  <button type="button" class="st-pw-filter-pill" data-gp-tab="checked">已选 <span class="st-pw-gp-tab-checked-num">${c.size}</span></button>
                  <button type="button" class="st-pw-filter-pill" data-gp-tab="ungrouped">未分组 ${W}</button>
                  <button type="button" class="st-pw-filter-pill" data-gp-tab="fav">收藏 ${X}</button>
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
                <i class="fa-solid fa-user-plus"></i> 顺便增减组内 User (${c.size})
              </button>
            `:`<span class="st-pw-gp-selected-summary">已选 <strong class="st-pw-gp-count-num">${c.size}</strong> 人</span>`}
        <div class="st-pw-gp-footer-btns">
          <button type="button" class="menu_button st-pw-gp-cancel-btn">取消</button>
          <button type="button" class="menu_button st-pw-primary-btn st-pw-gp-confirm-btn"></button>
        </div>
      </div>
    </div>
  `;const R=M.querySelector(".st-pw-gp-list"),G=M.querySelector("#st_pw_gp_parent_select"),rt=M.querySelector("#st_pw_gp_custom_parent"),ft=M.querySelector(".st-pw-gp-quick-new-parent"),et=M.querySelector("#st_pw_gp_group_name"),x=M.querySelector(".st-pw-gp-name-err"),H=M.querySelector("#st_pw_gp_search"),Y=M.querySelector(".st-pw-gp-search-clear"),z=M.querySelector(".st-pw-gp-confirm-btn"),at=M.querySelector(".st-pw-gp-select-visible"),ct=M.querySelector(".st-pw-gp-polished"),ot=M.querySelector(".st-pw-gp-parent-trigger"),dt=M.querySelector(".st-pw-gp-parent-options"),vt=dt?.querySelector("input"),Gt=[...dt?.querySelectorAll("[data-pw-parent-value]")||[]],qe=M.querySelector(".st-pw-gp-samename-toggle"),Pe=M.querySelector(".st-pw-gp-samename-chips");function os(){if(!(!ot||!G)){ot.querySelector("span").textContent=G.selectedOptions[0]?.textContent||T[0].label;for(const I of Gt)I.setAttribute("aria-pressed",String(I.dataset.pwParentValue===G.value))}}function se(I){if(!(!dt||!ot)&&(dt.hidden=!I,ot.setAttribute("aria-expanded",String(I)),I&&vt)){const j=ot.closest(".st-pw-gp-parent-row").getBoundingClientRect(),Q=ot.getBoundingClientRect(),ut=ct.querySelector(".st-pw-gp-main").getBoundingClientRect().bottom,mt=Q.bottom+5;dt.style.setProperty("--pw-gp-choices-top",mt-j.top+"px"),dt.style.setProperty("--pw-gp-choices-room",Math.max(82,ut-mt-6)+"px"),vt.value="",vt.dispatchEvent(new Event("input"))}}ot?.addEventListener("click",()=>se(dt.hidden)),dt?.addEventListener("keydown",I=>{I.key!=="Escape"||I.isComposing||(I.preventDefault(),I.stopPropagation(),se(!1),ot.focus({preventScroll:!0}))}),ct?.addEventListener("click",I=>{dt&&!dt.hidden&&!I.target.closest(".st-pw-gp-parent-row")&&se(!1)}),vt?.addEventListener("input",()=>{const I=vt.value.trim().toLowerCase();let j=!1;for(const Q of Gt)Q.hidden=!Q.textContent.toLowerCase().includes(I),Q.hidden||(j=!0);dt.querySelector('[role="status"]').hidden=j,dt.querySelector(".st-pw-gp-parent-matches").scrollTop=0});for(const I of Gt)I.addEventListener("click",()=>{G.value=I.dataset.pwParentValue,se(!1),G.dispatchEvent(new Event("change"))});qe?.addEventListener("click",()=>{if(!Pe)return;const I=Pe.hidden=!Pe.hidden;qe.setAttribute("aria-expanded",String(!I)),qe.setAttribute("aria-label",I?"展开同名建议":"收起同名建议")}),G?.addEventListener("change",()=>{const I=G.value==="__custom_parent__";rt?.classList.toggle("st-pw-hidden",!I),rt?.classList.remove("st-pw-input-invalid"),x?.classList.add("st-pw-hidden"),os(),I?rt?.focus():et&&(et.placeholder=G.value?`在「${G.value}」下输入子分组名称…`:"输入分组名称（支持 大类/子组）")}),ft?.addEventListener("click",()=>{G&&(G.value="__custom_parent__",se(!1),G.dispatchEvent(new Event("change")))}),rt?.addEventListener("input",()=>{rt.classList.remove("st-pw-input-invalid"),x?.classList.add("st-pw-hidden")}),rt?.addEventListener("keydown",I=>{I.key==="Enter"&&(I.preventDefault(),et&&!et.value.trim()?et.focus():z?.click())}),M.querySelectorAll(".st-pw-gp-samename-chip[data-samename]").forEach(I=>{I.addEventListener("click",()=>{const j=I.getAttribute("data-samename")||"";if(!j)return;const Q=L.find(ut=>ut.keyLower===j.toLowerCase());if(et&&(et.value=j,et.classList.remove("st-pw-input-invalid"),x?.classList.add("st-pw-hidden")),Q){c.clear();for(const ut of Q.members)c.add(ut.avatarId);Mt()}})}),M.querySelector(".st-pw-gp-auto-all-samename")?.addEventListener("click",()=>{d.autoGroupSameName=!0;const{groupCount:I,memberCount:j}=Ps(p),Q=document.querySelector("#st_pw_auto_group_samename");Q&&(Q.checked=!0),Nt(),B(),I>0&&globalThis.toastr?.success?.(`已按同名自动创建/归并 ${I} 个分组（共整理 ${j} 个同名 User）`)}),M.querySelector(".st-pw-gp-switch-members")?.addEventListener("click",()=>{Lt({mode:"edit_group",targetName:m,draftParent:G?G.value:"",draftCustomParent:rt?rt.value:"",draftGroupName:et?et.value:C,onSaved:l})});function Me(){if(G?.value==="__custom_parent__"&&!String(rt?.value||"").replaceAll("/","·").trim())return x&&(x.textContent="请先输入新上级大类名称（若不需要大类，可将下拉框切回「无」）",x.classList.remove("st-pw-hidden")),rt?.classList.add("st-pw-input-invalid"),rt?.focus(),globalThis.toastr?.warning?.("请先输入新上级大类名称"),null;const I=String(et?.value||"").trim();if(!I)return x&&(x.textContent="请先填写分组名称",x.classList.remove("st-pw-hidden")),et?.classList.add("st-pw-input-invalid"),et?.focus(),globalThis.toastr?.warning?.("请先输入分组名称"),null;let j="";G&&(G.value==="__custom_parent__"?j=String(rt?.value||"").replaceAll("/","·").trim():j=String(G.value||"").trim());const Q=j?`${j}/${I.replaceAll("/","·").trim()}`:I;return Tt(Q)||null}function ns(){const I=u.trim().toLowerCase();return p.filter(j=>f==="checked"&&!c.has(j.avatarId)||f==="ungrouped"&&it(j.meta).length>0||f==="fav"&&!j.meta.favorite?!1:wt(j,I))}function Ne(){const I=c.size;if(at){const j=P.length>0&&P.every(Q=>c.has(Q));at.disabled=!P.length,at.textContent=j?"取消全选":"全选",at.setAttribute("aria-pressed",String(j))}M.querySelectorAll(".st-pw-gp-count-num, .st-pw-gp-tab-checked-num").forEach(j=>{j.textContent=String(I)}),M.querySelectorAll("[data-gp-tab]").forEach(j=>{j.classList.toggle("active",j.getAttribute("data-gp-tab")===f)}),z&&(h?z.innerHTML=I>0?`创建分组（${I} 人）`:"创建空分组":g?z.innerHTML='<i class="fa-solid fa-check"></i> 保存修改':A?z.innerHTML=`<i class="fa-solid fa-check"></i> 保存修改 (${I})`:z.innerHTML=`<i class="fa-solid fa-check"></i> 保存成员 (${I})`)}function Mt(){const I=R?ns():[];if(P=I.map(j=>j.avatarId),Ne(),!!R){if(I.length===0){R.innerHTML=`<div class="st-pw-empty-state">${u.trim()?"没有匹配当前搜索词的 User，试试换个关键词":f==="checked"?"暂未勾选任何 User，切回「全部」点击任意行即可多选":"当前筛选下暂无 User"}</div>`;return}R.innerHTML=I.map(j=>{const Q=c.has(j.avatarId),ut=Rt(j.avatarId),mt=it(j.meta),St=A&&m?mt.filter($e=>$e!==m):mt,Ut=St.slice(0,2),jt=St.length-Ut.length,re=Ut.map($e=>`<span class="st-pw-tiny-tag">${A?`也在:${q($e)}`:q($e)}</span>`).join("")+(jt>0?`<span class="st-pw-tiny-tag" title="${_(St.join(" / "))}">+${jt}组</span>`:""),Vt=j.meta.boundCharacters?.length||0,ye=[];return ye.push(j.lorebook?`<span class="st-pw-item-book">${q(j.lorebook)}</span>`:'<span class="st-pw-muted">未绑书</span>'),Vt>0&&ye.push(`<span>· 绑${Vt}卡${Vt===1?`(${q(j.meta.boundCharacters[0])})`:""}</span>`),j.meta.tags?.length&&ye.push(`<span class="st-pw-muted">· #${q(j.meta.tags.slice(0,2).join(" #"))}</span>`),`
          <div class="st-pw-gp-item ${Q?"is-checked":""}" data-avatar-id="${_(j.avatarId)}">
            <input type="checkbox" class="st-pw-gp-check" data-avatar-id="${_(j.avatarId)}" ${Q?"checked":""} aria-label="勾选 ${_(j.name)}" />
            <img class="st-pw-item-avatar st-pw-gp-avatar b-loaded loaded" src="${_(j.avatarUrl)}" data-real-src="${_(j.avatarUrl)}" data-no-lazy="1" data-loaded="true" data-avatar-id="${_(j.avatarId)}" data-fallback-src="${_(ut)}" decoding="async" alt="" />
            <div class="st-pw-item-main">
              <div class="st-pw-item-title-line">
                <span class="st-pw-item-name">${q(j.name)}</span>
                ${j.isActive?'<span class="st-pw-tiny-tag">当前</span>':""}
                ${re}
              </div>
              <div class="st-pw-item-sub-line">
                ${ye.join(" ")}
              </div>
            </div>
          </div>
        `}).join(""),Wt(R)}}function ua(I,j,Q=!1){if(!I||!R)return;const ut=typeof j=="boolean"?j:!c.has(I);if(Q&&E&&E!==I){const mt=P.indexOf(E),St=P.indexOf(I);if(mt!==-1&&St!==-1){const[Ut,jt]=mt<St?[mt,St]:[St,mt];for(let re=Ut;re<=jt;re++){const Vt=P[re];ut?c.add(Vt):c.delete(Vt)}}else ut?c.add(I):c.delete(I)}else ut?c.add(I):c.delete(I);if(E=I,f==="checked"&&!ut){const mt=R.scrollTop;Mt(),R.scrollTop=mt;return}R.querySelectorAll(".st-pw-gp-item").forEach(mt=>{const St=mt.getAttribute("data-avatar-id"),Ut=c.has(St);mt.classList.toggle("is-checked",Ut);const jt=mt.querySelector(".st-pw-gp-check");jt&&jt.checked!==Ut&&(jt.checked=Ut)}),Ne()}const Nt=()=>{M.classList.add("st-pw-hidden")};M.querySelector(".st-pw-gp-close-btn")?.addEventListener("click",Nt),M.querySelector(".st-pw-gp-cancel-btn")?.addEventListener("click",Nt),et?.addEventListener("input",()=>{x?.classList.add("st-pw-hidden"),et.classList.remove("st-pw-input-invalid")}),et?.addEventListener("keydown",I=>{I.key==="Enter"&&(I.preventDefault(),h&&c.size===0&&H?H.focus():z?.click())});let Ue=!1;H?.addEventListener("compositionstart",()=>{Ue=!0}),H?.addEventListener("compositionend",I=>{Ue=!1,u=I.target.value||"",Y?.classList.toggle("st-pw-hidden",!u),R&&(R.scrollTop=0),Mt()}),H?.addEventListener("input",I=>{u=I.target.value||"",Y?.classList.toggle("st-pw-hidden",!u),!Ue&&(R&&(R.scrollTop=0),Mt())}),Y?.addEventListener("click",()=>{u="",H&&(H.value="",H.focus()),Y.classList.add("st-pw-hidden"),R&&(R.scrollTop=0),Mt()}),M.querySelectorAll("[data-gp-tab]").forEach(I=>{I.addEventListener("click",()=>{const j=I.getAttribute("data-gp-tab")||"all";f!==j&&(f=j,R&&(R.scrollTop=0),Mt())})}),at?.addEventListener("click",()=>{const I=P.length>0&&P.every(j=>c.has(j));for(const j of P)I?c.delete(j):c.add(j);if(f==="checked"&&I){Mt();return}R?.querySelectorAll(".st-pw-gp-item").forEach(j=>{const Q=c.has(j.dataset.avatarId);j.classList.toggle("is-checked",Q);const ut=j.querySelector(".st-pw-gp-check");ut&&(ut.checked=Q)}),Ne()}),R?.addEventListener("click",I=>{const j=I.target.closest(".st-pw-gp-item");if(!j)return;const Q=j.getAttribute("data-avatar-id");Q&&(I.target.classList.contains("st-pw-gp-check")?ua(Q,I.target.checked,!!I.shiftKey):(I.preventDefault(),ua(Q,!c.has(Q),!!I.shiftKey)))}),z?.addEventListener("click",async()=>{if(h){const I=Me();if(!I)return;d.groups.includes(I)||d.groups.push(I);for(const Q of c)Kt(lt(Q),I);const j=nt(I);if(Array.isArray(d.excludedAutoSameNames)){const Q=new Set([I.toLowerCase(),(j.child||j.fullName).toLowerCase()]);d.excludedAutoSameNames=d.excludedAutoSameNames.filter(ut=>!Q.has(String(ut||"").trim().toLowerCase()))}o.batchAssignTarget=null,j.isSubgroup&&o.collapsedSections.delete(`gparent:${j.parent}`),o.collapsedSections.delete(`group:${I}`),$t(),F(),D(),Nt(),B(),l?.(I,[...c]),globalThis.toastr?.success?.(c.size>0?`已创建分组「${I}」并加入 ${c.size} 个 User`:`已创建分组「${I}」`);return}if(g&&m){const I=Me();if(!I)return;if(I===m){Nt();return}We(new Map([[m,I]]));const j=nt(I);o.batchAssignTarget=null,$t(),F(),D(),Nt(),B(),l?.(I,[...c]),globalThis.toastr?.success?.(!$.isSubgroup&&j.isSubgroup?`已将「${m}」归入大类「${j.parent}」`:$.isSubgroup&&!j.isSubgroup?`已将「${I}」移出大类，恢复为一级分组`:`已更新分组为「${I}」`);return}if(A&&m){const I=Me();if(!I)return;I!==m?We(new Map([[m,I]])):d.groups.includes(I)||d.groups.push(I);for(const Q of p){const ut=lt(Q.avatarId),mt=N.has(Q.avatarId);c.has(Q.avatarId)?Kt(ut,I):(I===m||mt)&&le(ut,I)}const j=nt(I);o.batchAssignTarget=null,j.isSubgroup&&o.collapsedSections.delete(`gparent:${j.parent}`),o.collapsedSections.delete(`group:${I}`),$t(),F(),D(),Nt(),B(),l?.(I,[...c]),globalThis.toastr?.success?.(`已保存分组「${I}」（共 ${c.size} 人）`);return}if(k&&m){z.disabled=!0;for(const I of p){const j=N.has(I.avatarId),Q=c.has(I.avatarId);!j&&Q?await xt(I.avatarId,m,{skipRefresh:!0}):j&&!Q&&await Xt(I.avatarId,m,{skipRefresh:!0})}o.batchAssignTarget=null,o.collapsedSections.delete(`char:${m}`),$t(),F(),D(),Nt(),B(),l?.(m,[...c]),globalThis.toastr?.success?.(`已更新角色「${m}」绑定的 User（共 ${c.size} 人）`)}}),Mt(),requestAnimationFrame(()=>{if(!(!ct?.isConnected||M.classList.contains("st-pw-hidden"))){if(matchMedia("(pointer: coarse)").matches){ct.querySelector(".st-pw-gp-close-btn")?.focus({preventScroll:!0});return}O&&rt?rt.focus({preventScroll:!0}):(h||g)&&et?et.focus({preventScroll:!0}):H&&H.focus({preventScroll:!0})}})}function Ys(t){const e=String(t||"").trim();if(!e)return;const a=st(),{customGroups:s}=Zt(a),r=new Map;for(const v of s){const $=nt(v.name);$.isSubgroup&&r.set($.parent,(r.get($.parent)||0)+1)}const n=s.filter(v=>{const $=nt(v.name);return $.isSubgroup&&$.parent===e}),i=s.filter(v=>!nt(v.name).isSubgroup&&v.name!==e&&!(r.get(v.name)>0)),l=[...n.map(v=>({fullName:v.name,displayName:nt(v.name).child,memberCount:v.members.length,wasChild:!0})),...i.map(v=>({fullName:v.name,displayName:v.name,memberCount:v.members.length,wasChild:!1}))],d=new Set(n.map(v=>v.name));let p=document.querySelector("#st_pw_group_member_modal");p||(p=document.createElement("div"),p.id="st_pw_group_member_modal",p.className="st-pw-modal-backdrop st-pw-group-picker-backdrop",document.body.appendChild(p)),zt(p),p.classList.remove("st-pw-hidden");const m=`编辑大类文件夹「${e}」`;p.innerHTML=`
    <div class="st-pw-group-picker-dialog" role="dialog" aria-modal="true" aria-label="${_(m)}">
      <div class="st-pw-modal-header">
        <div class="st-pw-header-left">
          <span class="st-pw-modal-title">${q(m)}</span>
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
          <input type="text" id="st_pw_parent_edit_name" class="text_pole st-pw-gp-name-input" value="${_(e)}" placeholder="输入大类名称…" autocomplete="off" />
          <div class="st-pw-gp-name-err st-pw-hidden">请先填写大类名称</div>
        </div>
        <div class="st-pw-gp-subhint">
          勾选下方已有独立分组可一键并入此大类；取消勾选现有子分组可将其移回一级独立分组。
        </div>
      </div>

      <div class="st-pw-gp-list">
        ${l.length===0?'<div class="st-pw-empty-state">暂无可调整的子分组或独立分组</div>':l.map(v=>{const $=d.has(v.fullName);return`
                    <div class="st-pw-gp-item ${$?"is-checked":""}" data-folder-name="${_(v.fullName)}">
                      <input type="checkbox" class="st-pw-gp-check" data-folder-name="${_(v.fullName)}" ${$?"checked":""} />
                      <div class="st-pw-item-main">
                        <div class="st-pw-item-title-line">
                          <i class="fa-${v.wasChild?"solid fa-folder-tree":"regular fa-folder"}" style="opacity:0.8;"></i>
                          <span class="st-pw-item-name">${q(v.displayName)}</span>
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
  `;const b=()=>p.classList.add("st-pw-hidden");p.querySelector(".st-pw-gp-close-btn")?.addEventListener("click",b),p.querySelector(".st-pw-gp-cancel-btn")?.addEventListener("click",b);const h=p.querySelector("#st_pw_parent_edit_name"),A=p.querySelector(".st-pw-gp-name-err"),g=p.querySelector(".st-pw-gp-list"),k=p.querySelector(".st-pw-gp-count-num");h?.addEventListener("input",()=>{h.classList.remove("st-pw-input-invalid"),A?.classList.add("st-pw-hidden")}),g?.addEventListener("click",v=>{const $=v.target.closest(".st-pw-gp-item");if(!$)return;const y=$.getAttribute("data-folder-name");if(!y)return;const w=v.target.classList.contains("st-pw-gp-check")?v.target.checked:!d.has(y);v.target.classList.contains("st-pw-gp-check")||v.preventDefault(),w?d.add(y):d.delete(y),$.classList.toggle("is-checked",w);const S=$.querySelector(".st-pw-gp-check");S&&(S.checked=w),k&&(k.textContent=String(d.size))}),p.querySelector(".st-pw-gp-confirm-btn")?.addEventListener("click",()=>{const v=String(h?.value||"").replaceAll("/","·").trim();if(!v){A?.classList.remove("st-pw-hidden"),h?.classList.add("st-pw-input-invalid"),h?.focus(),globalThis.toastr?.warning?.("请填写大类名称");return}const $=new Map;if(v!==e){const y=Z();((y.groups||[]).includes(e)||Object.values(y.profiles||{}).some(w=>it(w).includes(e)))&&$.set(e,v)}for(const y of l){const w=d.has(y.fullName);if(y.wasChild){const S=w?`${v}/${y.displayName}`:y.displayName;S!==y.fullName&&$.set(y.fullName,S)}else w&&$.set(y.fullName,`${v}/${y.displayName}`)}$.size>0&&We($),o.activeFilter===`gparent:${e}`&&(o.activeFilter=d.size>0?`gparent:${v}`:"all"),o.collapsedSections.delete(`gparent:${v}`),$t(),F(),D(),b(),B(),globalThis.toastr?.success?.(`已保存大类「${v}」（共 ${d.size} 个子分组）`)}),requestAnimationFrame(()=>{h?.focus({preventScroll:!0})})}function Pt(t,e,a="",s=Ot(t)){return`
    <button type="button" class="st-pw-right-block-toggle" data-block-id="${_(t)}" aria-expanded="${!s}" title="点击折叠或展开此栏">
      <i class="fa-solid fa-chevron-${s?"right":"down"} st-pw-folder-arrow"></i>
      <span class="st-pw-block-title">${q(e)}</span>
      ${s&&a?`<span class="st-pw-block-summary-pill">${q(a)}</span>`:""}
    </button>
  `}function Qa(t,e,a="",s=!1){const r=Array.isArray(t?.meta?.boundCharacters)?t.meta.boundCharacters:[],n=String(a||"").toLowerCase(),i=[...r].sort((b,h)=>{const A=n&&b.toLowerCase()===n,g=n&&h.toLowerCase()===n;return A!==g?A?-1:1:0}),l=i.length,d=o.expandedBoundCharsForAvatar.has(t.avatarId),p=l>Re&&!d,m=p?i.slice(0,Re):i;return`
    <div class="st-pw-char-chips-row">
      ${l===0?'<span class="st-pw-muted" style="font-size:0.82rem;">未绑定角色</span>':m.map(b=>`
                  <span class="st-pw-char-chip">
                    <span class="st-pw-char-chip-jump" data-char="${_(b)}" title="点击在左侧筛选该角色组下的所有 User">${q(b)}</span>
                    <button type="button" class="st-pw-chip-remove" data-char="${_(b)}" title="移出该角色组">×</button>
                  </span>
                `).join("")}
      ${l>Re?`
            <button type="button" class="menu_button st-pw-mini-btn st-pw-toggle-all-bound-chars" data-avatar-id="${_(t.avatarId)}">
              ${p?`展开全部 ${l} 个 ▾`:`收起 (${l}) ▴`}
            </button>
          `:""}
      ${l>=2?`
            <button type="button" class="menu_button st-pw-mini-btn st-pw-clear-persona-chars-btn" data-avatar-id="${_(t.avatarId)}" title="一键清空此 User 绑定的全部角色卡">
              清空绑定 (${l})
            </button>
          `:""}
      ${s?`<button type="button" class="st-pw-pick-detail-character st-pw-picker-trigger" aria-label="选择角色卡加入该角色组"><span>+ 选择角色卡加入该角色组</span><i class="fa-solid fa-chevron-down" aria-hidden="true"></i></button>
        <template class="st-pw-detail-character-options">
          ${e.map(b=>`<option value="${_(b.name)}">${q(b.name)}</option>`).join("")}
          <option value="__custom__">手动输入角色名…</option>
        </template>`:`<select id="st_pw_bind_char_select" class="text_pole st-pw-char-add-select">
        <option value="">+ 选择角色卡加入该角色组…</option>
        ${e.map(b=>`<option value="${_(b.name)}">${q(b.name)}</option>`).join("")}
        <option value="__custom__">手动输入角色名…</option>
      </select>`}
    </div>
  `}function Ja(t,e=Ot("right:stats"),a=!1){const s=At(t.avatarId),r=`${s.charCount}角 · ${s.chatCount}档 · ${He(s.durationMs)}`;return`
    <div class="st-pw-block ${e?"is-block-collapsed":""}">
      <div class="st-pw-block-header">
        ${Pt("right:stats","使用足迹统计",r,e)}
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
                <strong class="st-pw-stat-val">${q(Be(s.durationMs))}</strong>
              </div>
            </div>

            ${!a&&o.showStatsDetail&&s.byCharacter.length>0?`
                  <div class="st-pw-compact-rows">
                    ${s.byCharacter.map(n=>`
                          <div class="st-pw-compact-row">
                            <span class="st-pw-row-main-text"><strong>${q(n.charName)}</strong></span>
                            <span class="st-pw-muted" style="font-size:0.8rem;">${n.chatCount} 个档 · ${n.userMsgs+n.aiMsgs} 条消息 · ${q(Be(n.durationMs))}</span>
                          </div>
                        `).join("")}
                  </div>
                `:""}
          `}
    </div>
  `}function Za(t,e=Ot("right:presets")){const a=t.meta,s=Array.isArray(a.presets)?a.presets:[];return`
    <div class="st-pw-block ${e?"is-block-collapsed":""}">
      <div class="st-pw-block-header">
        ${Pt("right:presets","变体与状态快照",`${s.length} 套快照`,e)}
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
                ${s.map(r=>{const n=a.activePresetId===r.id,i=Array.isArray(r.extraWorldbooks)?r.extraWorldbooks.filter(m=>m.enabled).length:0,l=Array.isArray(r.traits)?r.traits.filter(m=>m.enabled).length:0,d=r.primaryEntryStates&&typeof r.primaryEntryStates=="object"?Object.values(r.primaryEntryStates).filter(m=>m&&!m.disable).length:null,p=[r.lorebook?`${r.lorebook}${d!==null?`(${d}条开)`:""}`:"无主书"];return i&&p.push(`+${i}书`),l&&p.push(`${l}设定`),p.push(`${String(r.description||"").length}字`),`
                      <div class="st-pw-compact-row ${n?"is-active-preset":""}" data-preset-id="${_(r.id)}">
                        <span class="st-pw-mode-tag ${n?"is-constant":"is-keyword"} st-pw-apply-preset-btn" data-preset-id="${_(r.id)}" title="点击切换到此状态快照">
                          <span class="st-pw-dot"></span>${n?"当前快照":"快照"}
                        </span>
                        <span class="st-pw-row-main-text st-pw-apply-preset-btn" data-preset-id="${_(r.id)}" title="点击切换到此状态快照">
                          <strong>${q(r.name)}</strong>
                          <small class="st-pw-muted"> · ${q(p.join(" · "))}</small>
                        </span>
                        <button type="button" class="menu_button st-pw-mini-btn st-pw-apply-preset-btn" data-preset-id="${_(r.id)}" title="一键恢复此快照的描述、世界书条目开关与随身设定">
                          切换
                        </button>
                        <button type="button" class="menu_button st-pw-mini-btn st-pw-overwrite-preset-btn" data-preset-id="${_(r.id)}" title="用当前最新状态覆盖更新此快照">
                          更新
                        </button>
                        <button type="button" class="menu_button st-pw-mini-btn st-pw-preset-to-variant-btn" data-preset-id="${_(r.id)}" title="将此快照直接派生为一个新的独立 User 人设">
                          派生User
                        </button>
                        <button type="button" class="st-pw-icon-btn st-pw-delete-preset-btn" data-preset-id="${_(r.id)}" title="删除此快照">
                          <i class="fa-solid fa-xmark"></i>
                        </button>
                      </div>
                    `}).join("")}
              </div>
            `}
    </div>
  `}function Xa(t){return(t||[]).map(e=>`<span class="st-pw-persona-tag-chip">
    <span>${q(e)}</span><button type="button" class="st-pw-remove-persona-tag" data-tag="${_(e)}"
      aria-label="${_("移除标签 "+e)}">×</button></span>`).join("")}function Ks(t,e,a,s,r,n=!1,i=!1){const l=t.meta,d=['<option value="">— 未绑定 —</option>',...e.map(O=>`<option value="${_(O)}" ${t.lorebook===O?"selected":""}>${q(O)}</option>`)].join(""),p=s&&l.boundCharacters.some(O=>O.toLowerCase()===s.toLowerCase()),m=a.filter(O=>!l.boundCharacters.some(T=>T.toLowerCase()===O.name.toLowerCase())),b=O=>i?!o.wardrobeExpandedBlocks?.has(O):Ot(O),h=b("right:binding"),A=b("right:worldbooks"),g=b("right:traits"),k=Ot("right:desc"),v=l.extraWorldbooks.filter(O=>O.enabled).length,$=l.traits.filter(O=>O.enabled).length,y=i&&o.wardrobeDraft?.id===t.avatarId?o.wardrobeDraft:null,w=!!y?.noteTab,S=y?.desc??t.description??"",C=y?.note??l.note??"",L=`<section class="st-pw-profile-editor" data-persona="${_(t.avatarId)}">
    <div class="st-pw-profile-editor-top">
      <div class="st-pw-editor-tabs" role="group" aria-label="编辑内容">
        <button type="button" data-st-pw-editor-tab="description" aria-pressed="${!w}">人设描述</button>
        <button type="button" data-st-pw-editor-tab="note" aria-pressed="${w}">私密备注</button>
      </div>
      <button type="button" id="st_pw_save_base_desc_btn" class="menu_button st-pw-mini-btn">保存</button>
    </div>
    <textarea id="st_pw_base_description" class="text_pole" rows="6" aria-label="人设描述" placeholder="发送给 AI 的基础人设描述…" ${w?"hidden":""}>${q(S)}</textarea>
    <textarea id="st_pw_private_note" class="text_pole" rows="6" aria-label="私密备注" placeholder="仅自己可见，不发给 AI…" ${w?"":"hidden"}>${q(C)}</textarea>
  </section>`,N=i?At(t.avatarId):null,c=`<img class="st-pw-detail-avatar b-loaded loaded" src="${_(t.avatarUrl)}" data-real-src="${_(t.avatarUrl)}" data-no-lazy="1" data-loaded="true" data-avatar-id="${_(t.avatarId)}" data-fallback-src="${_(Rt(t.avatarId))}" decoding="async" alt="" />`,u=`<button type="button" class="st-pw-rename-persona-btn${i?" st-pw-quiet-icon":" menu_button"}"
    aria-label="重命名人设" title="重命名人设"><i class="fa-solid fa-pencil" aria-hidden="true"></i></button>`,f=t.isActive||t.avatarId==="user-default.png"||t.avatarId.startsWith("luker_dedicated__"),E=(O,T,V,R="")=>`<button type="button" class="${O}" ${R}>
    <i class="fa-solid fa-${T}" aria-hidden="true"></i><span>${V}</span></button>`,P=E("st-pw-change-avatar-btn","camera","更换头像",`data-avatar-id="${_(t.avatarId)}"`),M=n?E("st-pw-avatar-rotation-btn","images","头像轮换"):"",U=E("st-pw-export-persona-btn","file-export","导出人设",`data-avatar-id="${_(t.avatarId)}"`)+E("st-pw-copy-persona-file","clipboard","复制文件名",`data-avatar-id="${_(t.avatarId)}"`)+E("st-pw-delete-persona-btn st-pw-danger","trash-can","删除人设",`data-avatar-id="${_(t.avatarId)}" ${f?'disabled title="当前使用中或受保护的人设不可删除"':""}`),W=t.isActive?'<span class="st-pw-current-pill">当前使用中</span>':`<button type="button" class="menu_button st-pw-primary-btn st-pw-detail-switch-btn" data-avatar-id="${_(t.avatarId)}">切换为此 User</button>`,X=`
    <div class="st-pw-profile-top">
      <div class="st-pw-persona-detail-nav">
        <button type="button" class="st-pw-detail-back"><i class="fa-solid fa-chevron-left" aria-hidden="true"></i> 人设衣柜</button>
        ${we("更多人设操作",P+M+U)}
      </div>
      <section class="st-pw-profile-hero">
        <button type="button" class="st-pw-change-avatar-btn st-pw-avatar-trigger st-pw-hero-avatar"
          data-avatar-id="${_(t.avatarId)}" aria-label="点击头像更换头像">
          ${c}<span class="st-pw-camera-mark" aria-hidden="true"><i class="fa-solid fa-camera"></i></span>
        </button>
        <div class="st-pw-hero-info">
          <div class="st-pw-detail-name"><strong>${q(t.name)}</strong>${u}</div>
          <div class="st-pw-hero-statline">已绑 ${l.boundCharacters.length} 卡 · ${N?.charCount??0}角 / ${N?.chatCount??0}档</div>
          <div class="st-pw-hero-chips">
            ${ia(t,r,!0)}
            <div class="st-pw-persona-tag-list">${Xa(l.tags)}</div>
            <button type="button" class="st-pw-persona-add st-pw-persona-add-tag" aria-expanded="false">+ 标签</button>
          </div>
        </div>
        <input type="text" class="st-pw-persona-tag-input text_pole" hidden aria-label="添加标签" autocomplete="off"
          placeholder="输入标签，逗号分隔，如：古风，现代" />
        <div class="st-pw-hero-switch">${W}</div>
      </section>
    </div>`;return`
    ${i?X:`
      <div class="st-pw-detail-top">
        <div class="st-pw-detail-user-row">
          ${c}
          <div class="st-pw-detail-user-info">
            <div class="st-pw-detail-name-line">
              <span class="st-pw-detail-name"><strong>${q(t.name)}</strong>${u}</span>
              <span class="st-pw-mono-id">${q(t.avatarId)}</span>
              ${P}${M}${U}
            </div>
            <div class="st-pw-detail-meta-inputs">
              <input type="text" id="st_pw_detail_tags" class="text_pole" placeholder="标签 (逗号分隔)" value="${_(l.tags.join(", "))}" />
            </div>
            ${ia(t,r)}
          </div>
          <div>${W}</div>
        </div>
      </div>`}

    ${i?L+'<section class="st-pw-profile-settings">':""}

    <!-- 世界书绑定 -->
    <div class="st-pw-block st-pw-worldbook-block ${A?"is-block-collapsed":""}">
      <div class="st-pw-block-header">
        ${Pt("right:worldbooks","世界书绑定",`${t.lorebook?`主:${t.lorebook}`:"未绑主书"}${v?` · +${v}书`:""}`,A)}
      </div>
      ${A?"":`
            <div class="st-pw-wb-bind-row">
              <span class="st-pw-field-label">主世界书</span>
              ${i?`<button type="button" class="st-pw-picker-trigger st-pw-open-book-choice" data-book-select="st_pw_primary_book_select" aria-label="选择主世界书"><span>${q(t.lorebook||"— 未绑定 —")}</span><i class="fa-solid fa-chevron-down" aria-hidden="true"></i></button>`:""}
              <select id="st_pw_primary_book_select" class="text_pole st-pw-flex-select" ${i?"hidden":""}>
                ${d}
              </select>
              <button type="button" class="menu_button st-pw-act-popup-book" data-book="${_(t.lorebook)}" ${t.lorebook?"":"disabled"}>
                查看条目
              </button>
              <button type="button" class="menu_button st-pw-act-jump-book" data-book="${_(t.lorebook)}" ${t.lorebook?"":"disabled"}>
                跳转编辑器
              </button>
            </div>

            <div class="st-pw-wb-bind-row">
              <span class="st-pw-field-label">附加书</span>
              ${i?'<button type="button" class="st-pw-picker-trigger st-pw-open-book-choice" data-book-select="st_pw_add_extra_book_select" aria-label="选择附加世界书"><span>添加额外关联世界书…</span><i class="fa-solid fa-chevron-down" aria-hidden="true"></i></button>':""}
              <select id="st_pw_add_extra_book_select" class="text_pole st-pw-flex-select" ${i?"hidden":""}>
                <option value="">添加额外关联世界书…</option>
                ${e.filter(O=>O!==t.lorebook&&!l.extraWorldbooks.some(T=>T.name===O)).map(O=>`<option value="${_(O)}">${q(O)}</option>`).join("")}
              </select>
              <button type="button" id="st_pw_add_extra_book_btn" class="menu_button">添加</button>
            </div>

            ${l.extraWorldbooks.length>0?`
                  <div class="st-pw-compact-rows">
                    ${l.extraWorldbooks.map((O,T)=>`
                          <div class="st-pw-compact-row ${O.enabled?"":"is-disabled"}" data-idx="${T}">
                            <input type="checkbox" class="st-pw-toggle-extra-book" data-idx="${T}" ${O.enabled?"checked":""} />
                            <span class="st-pw-row-main-text">${q(O.name)}</span>
                            <button type="button" class="menu_button st-pw-mini-btn st-pw-act-popup-book" data-book="${_(O.name)}">条目</button>
                            <button type="button" class="menu_button st-pw-mini-btn st-pw-act-jump-book" data-book="${_(O.name)}">跳转</button>
                            <button type="button" class="st-pw-icon-btn st-pw-remove-extra-book" data-idx="${T}" title="移除"><i class="fa-solid fa-xmark"></i></button>
                          </div>
                        `).join("")}
                  </div>
                `:""}
          `}
    </div>

    <!-- 随身设定 -->
    <div class="st-pw-block ${g?"is-block-collapsed":""}">
      <div class="st-pw-block-header">
        ${Pt("right:traits","随身设定",`${$} / ${l.traits.length} 启用`,g)}
        ${g?"":'<button type="button" id="st_pw_add_trait_btn" class="menu_button st-pw-mini-btn">+ 添加设定</button>'}
      </div>
      ${g?"":l.traits.length===0?'<div class="st-pw-muted-hint">可添加随该 User 独立开关的补充设定片段（支持常驻或关键词触发）。</div>':`
              <div class="st-pw-compact-rows">
                ${l.traits.map((O,T)=>{const V=o.expandedTraitIdx===T,R=O.triggerMode==="keyword";return`
                      <div class="st-pw-trait-row ${O.enabled?"":"is-disabled"}" data-idx="${T}">
                        <div class="st-pw-compact-row">
                          <input type="checkbox" class="st-pw-trait-enable" data-idx="${T}" ${O.enabled?"checked":""} />
                          <button type="button" class="st-pw-mode-tag ${R?"is-keyword":"is-constant"} st-pw-trait-toggle-mode" data-idx="${T}" title="点击切换常驻 / 关键词">
                            <span class="st-pw-dot"></span>${R?"关键词":"常驻"}
                          </button>
                          <span class="st-pw-row-main-text st-pw-trait-expand" data-idx="${T}">
                            ${q(O.title||`设定 #${T+1}`)}
                            ${R&&O.keywords?`<small class="st-pw-muted"> (${q(O.keywords)})</small>`:""}
                          </span>
                          <button type="button" class="st-pw-icon-btn st-pw-trait-expand" data-idx="${T}">
                            <i class="fa-solid fa-chevron-${V?"up":"down"}"></i>
                          </button>
                          <button type="button" class="st-pw-icon-btn st-pw-trait-delete" data-idx="${T}" title="删除">
                            <i class="fa-solid fa-xmark"></i>
                          </button>
                        </div>
                        ${V?`
                              <div class="st-pw-trait-editor">
                                <div class="st-pw-form-grid">
                                  <input type="text" class="text_pole st-pw-trait-title" data-idx="${T}" placeholder="标题" value="${_(O.title)}" />
                                  <input type="text" class="text_pole st-pw-trait-keywords" data-idx="${T}" placeholder="触发关键词（逗号分隔，仅关键词模式生效）" value="${_(O.keywords||"")}" />
                                </div>
                                <textarea class="text_pole st-pw-trait-content" data-idx="${T}" rows="4" placeholder="设定内容…">${q(O.content||"")}</textarea>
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
        ${Pt("right:binding","绑定角色卡",`已绑 ${l.boundCharacters.length} 卡`,h)}
        ${s&&!p&&(!i||!h)?`<button type="button" id="st_pw_bind_current_char_btn" class="menu_button st-pw-mini-btn" data-char="${_(s)}">+ 绑到当前角色「${q(s)}」</button>`:""}
      </div>
      ${h?"":Qa(t,m,s,i)}
    </div>

    <!-- 变体克隆 & 状态快照预设 -->
    ${Za(t,b("right:presets"))}

    <!-- 使用足迹统计 -->
    ${Ja(t,b("right:stats"),i)}
    ${i?"</section>":""}

    <!-- 独立衣柜保留原版描述编辑器 -->
    ${i?"":`<div class="st-pw-block ${k?"is-block-collapsed":""}">
      <div class="st-pw-block-header">
        ${Pt("right:desc","人设描述 & 备注",`描述 ${(t.description||"").length} 字`)}
        ${k?"":'<button type="button" id="st_pw_save_base_desc_btn" class="menu_button st-pw-mini-btn">保存描述</button>'}
      </div>
      ${k?"":`
            <div class="st-pw-form-grid">
              <div>
                <label class="st-pw-sub-label">原生人设描述 (Persona Description)</label>
                <textarea id="st_pw_base_description" class="text_pole" rows="6" placeholder="发送给 AI 的基础人设描述…">${q(t.description)}</textarea>
              </div>
              <div>
                <label class="st-pw-sub-label">私密备注（仅自己可见，不发给 AI）</label>
                <textarea id="st_pw_private_note" class="text_pole" rows="6" placeholder="备注适用角色卡或剧情线…">${q(l.note)}</textarea>
              </div>
            </div>
          `}
    </div>`}
  `}function Qs(t){if(o.editorResizeObserver?.disconnect(),o.editorResizeObserver=null,!t.closest(".stn-wardrobe-resizable")||!window.matchMedia("(min-width: 1001px) and (pointer: fine)").matches)return;const e=t.querySelector("#st_pw_base_description"),a=t.querySelector(".st-pw-detail-pane");if(!e||!a)return;let s=e.style.height;o.editorResizeObserver=new MutationObserver(()=>{const r=e.style.height;if(r===s)return;const n=parseFloat(s)||0;if(s=r,!(parseFloat(r)>n)||!e.isConnected)return;const i=Math.ceil(e.getBoundingClientRect().bottom-a.getBoundingClientRect().bottom+12);i>0&&e.dispatchEvent(new CustomEvent("stm:wardrobe-editor-grow",{bubbles:!0,detail:i}))}),o.editorResizeObserver.observe(e,{attributes:!0,attributeFilter:["style"]})}function fe(t){return Array.from(t||[],e=>({value:e.value,label:e.textContent.trim()}))}function ae(t,{title:e,search:a,choices:s,selected:r,returnFocus:n,onPick:i}){const l=t.querySelector("dialog.st-pw-character-picker");l?.close(),l?.remove();const d=document.createElement("dialog");d.className="st-pw-character-picker",d.setAttribute("aria-label",e),d.innerHTML=`
    <div class="st-pw-character-picker-header">
      <strong>${q(e)}</strong>
      <button type="button" class="st-pw-quiet-icon" data-close aria-label="关闭" autofocus><i class="fa-solid fa-xmark" aria-hidden="true"></i></button>
    </div>
    <div class="st-pw-character-picker-search"><input class="st-pw-themed-search" type="search" aria-label="${_(a)}" placeholder="${_(a)}…" autocomplete="off"></div>
    <div class="st-pw-character-picker-list">
      ${s.map((v,$)=>`<button type="button" data-pw-choice-index="${$}" ${v.value===r?'aria-current="true"':""}>${q(v.label)}</button>`).join("")}
      <div class="st-pw-character-picker-empty" role="status" ${s.length?"hidden":""}>没有找到匹配项</div>
    </div>`,t.append(d);const p=d.querySelector(".st-pw-character-picker-list"),m=[...p.querySelectorAll("[data-pw-choice-index]")],b=s.map(v=>v.label.toLowerCase()),h=window.visualViewport;let A=!1;function g(){d.open&&(d.style.setProperty("--pw-picker-height",(h?.height||window.innerHeight)+"px"),d.style.setProperty("--pw-picker-top",(h?.offsetTop||0)+"px"))}const k=()=>{h?.removeEventListener("resize",g),h?.removeEventListener("scroll",g),t.wardrobeCharacterPickerCleanup===k&&(t.wardrobeCharacterPickerCleanup=null)};d.addEventListener("close",()=>{k(),d.remove(),A||n?.focus({preventScroll:!0})},{once:!0}),d.querySelector("[data-close]").addEventListener("click",()=>d.close()),d.addEventListener("click",v=>{v.target===d&&d.close()}),d.querySelector("input").addEventListener("input",v=>{const $=v.target.value.trim().toLowerCase();let y=!1;m.forEach((w,S)=>{w.hidden=!b[S].includes($),w.hidden||(y=!0)}),p.querySelector('[role="status"]').hidden=y,p.scrollTop=0}),p.addEventListener("click",v=>{const $=v.target.closest("[data-pw-choice-index]");$&&(A=!0,d.close(),i(s[Number($.dataset.pwChoiceIndex)].value))}),d.showModal(),g(),h?.addEventListener("resize",g),h?.addEventListener("scroll",g),t.wardrobeCharacterPickerCleanup=k}function la(t){const e=document.querySelector("#stm_pw_wardrobe_modal.stm-embedded-wardrobe");t.classList.toggle("st-pw-themed-aux",!!e);const a=e&&getComputedStyle(e);for(const s of["text","em","accent","dialog-bg","input-bg","border","border-subtle","border-strong","hover-bg","selected-bg"]){const r="--st-pw-"+s,n=a?.getPropertyValue(r).trim();n?t.style.setProperty(r,n):t.style.removeProperty(r)}}function ca(t,e,a){const s=Z(),r=()=>{It({forceRight:!0}),_t({force:!0})},n=c=>{if(!c)return;if(t.classList.contains("stm-embedded-wardrobe")){o.wardrobeDetailPage=!0,o.wardrobeListRow=c,o.wardrobeListScrollers=[];for(let f=t.parentElement;f&&f!==document.body;f=f.parentElement)/(auto|scroll)/.test(getComputedStyle(f).overflowY)&&o.wardrobeListScrollers.push([f,f.scrollTop])}o.selectedAvatarId=c,o.expandedTraitIdx=null,o.savedModalDetailScrollTop=0,t.querySelector(".st-pw-detail-pane")&&(t.querySelector(".st-pw-detail-pane").scrollTop=0),_t({force:!0});const u=t.querySelector(".st-pw-detail-back");u?.getClientRects().length&&(o.wardrobeListScrollers.forEach(([f])=>{f.scrollTop=0}),u.focus({preventScroll:!0}))};t.querySelector(".st-pw-active-persona-link")?.addEventListener("click",c=>n(c.currentTarget.dataset.avatarId)),t.querySelector(".st-pw-detail-back")?.addEventListener("click",()=>{o.wardrobeDetailPage=!1,o.wardrobeDraft&&o.wardrobeDraft.desc===e?.description&&o.wardrobeDraft.note===(e?.meta.note||"")&&(o.wardrobeDraft=null),_t({force:!0}),o.wardrobeListScrollers?.forEach(([c,u])=>{c.isConnected&&(c.scrollTop=u)}),t.querySelector(".st-pw-sidebar")?.focus({preventScroll:!0})}),t.querySelectorAll(".st-pw-open-reorder").forEach(c=>{c.addEventListener("click",()=>{o.wardrobeReorderParent=c.dataset.orderParent||"",_t({force:!0}),t.querySelector(".st-pw-finish-reorder")?.focus({preventScroll:!0})})}),t.querySelector(".st-pw-finish-reorder")?.addEventListener("click",()=>{o.wardrobeReorderParent=null,_t({force:!0})});const i=t.querySelector(".st-pw-column-resize");if(i){const c=i.parentElement,u=c.querySelector(".st-pw-sidebar"),f=E=>{o.desktopSidebarWidth=Math.round(Math.max(260,Math.min(c.clientWidth-410,E))),c.style.setProperty("--st-pw-sidebar-w",`${o.desktopSidebarWidth}px`)};i.addEventListener("pointerdown",E=>{E.button===0&&(E.preventDefault(),i.setPointerCapture(E.pointerId))}),i.addEventListener("pointermove",E=>{i.hasPointerCapture(E.pointerId)&&f(E.clientX-c.getBoundingClientRect().left)}),i.addEventListener("keydown",E=>{["ArrowLeft","ArrowRight"].includes(E.key)&&(E.preventDefault(),f(u.clientWidth+(E.key==="ArrowRight"?24:-24)))})}t.querySelector(".st-pw-close-wardrobe-btn")?.addEventListener("click",()=>{t.classList.add("st-pw-hidden")}),t.querySelectorAll(".st-pw-do-self-update-btn").forEach(c=>{c.addEventListener("click",async u=>{u.stopPropagation(),await ir()})}),t.querySelectorAll(".st-pw-dismiss-update-btn").forEach(c=>{c.addEventListener("click",u=>{u.stopPropagation(),o.updateDismissedThisSession=!0,F(),r()})}),t.querySelectorAll(".st-pw-manual-check-update-btn").forEach(c=>{c.addEventListener("click",async u=>{u.stopPropagation(),await nr({manual:!0})})}),t.querySelector(".st-pw-refresh-host-btn")?.addEventListener("click",async()=>{await gt(),await ta({manual:!0})}),t.querySelector(".st-pw-modal-create-btn")?.addEventListener("click",()=>{document.querySelector("#create_dummy_persona")?.click()}),t.querySelector(".st-pw-modal-upload-btn")?.addEventListener("click",async()=>{await aa({targetAvatarId:""})}),t.querySelectorAll(".st-pw-sort-select").forEach(c=>{c.addEventListener("change",u=>{s.sortBy=u.target.value||"default",u.target.blur?.(),D(),F(),r()})}),t.querySelectorAll(".st-pw-view-seg-btn[data-view-mode]").forEach(c=>{c.addEventListener("click",u=>{u.stopPropagation();const f=c.getAttribute("data-view-mode")||"standard";s.viewMode!==f&&(s.viewMode=f,D(),F(),r())})});const l=()=>{const{characterGroups:c,customGroups:u}=Zt(a||st()),f=Yt(u),E=[];for(const P of c)E.push(P.id);for(const P of u)E.push(P.id);for(const P of f)P.kind==="parent"&&E.push(P.sectionId);return E.push("other_chars_archive","multi_char_general","ungrouped"),E};t.querySelectorAll(".st-pw-toggle-samename-btn").forEach(c=>{c.addEventListener("click",u=>{u.stopPropagation(),s.autoGroupSameName=!s.autoGroupSameName,s.autoGroupSameName&&(s.excludedAutoSameNames=[]);const f=document.querySelector("#st_pw_auto_group_samename");f&&(f.checked=!!s.autoGroupSameName),D(),F(),r();const E=Ee(a||st());s.autoGroupSameName?globalThis.toastr?.success?.(E.length>0?`已开启「同名自动成组」：已自动将 ${E.length} 组同名 User 归入对应分组`:"已开启「同名自动成组」（当存在 ≥2 个同名 User 时将自动归为一组）"):globalThis.toastr?.info?.("已关闭「同名自动成组」（已手动保存的自定义分组仍保留）")})});const d=t.querySelector(".st-pw-fold-all-btn");if(d){const c=t.classList.contains("stm-embedded-wardrobe"),u=[...t.querySelectorAll(".st-pw-persona-list .st-pw-folder-toggle")],f=l(),E=u.length?u.some(M=>!!M.querySelector(":scope > .fa-chevron-down")):c&&f.some(M=>!["other_chars_archive","multi_char_general","ungrouped"].includes(M)&&!o.collapsedSections.has(M)),P=d.querySelector("span")||d;P.textContent=E?"全部收起":"全部展开",d.disabled=!u.length&&(!c||f.length<=3),!c&&o.searchQuery.trim()&&(d.disabled=!0),d.addEventListener("click",M=>{M.stopPropagation(),c&&o.searchQuery.trim()&&(o.wardrobeSearchFolding=!0);for(const W of f)E?o.collapsedSections.add(W):o.collapsedSections.delete(W);$t(),F();const U=d.closest("details");U&&(U.open=!1),r()})}t.querySelectorAll(".st-pw-sync-cloud-avatars-btn").forEach(c=>{c.addEventListener("click",async u=>{u.stopPropagation();const f=c.closest("details");f&&(f.open=!1),await gt(),await ta({manual:!0})})}),t.querySelectorAll(".st-pw-action-menu").forEach(c=>{const u=c.querySelector("[data-pw-mobile-filters]"),f=c.querySelector("[data-pw-show-filters]"),E=u?.querySelector("[data-pw-filter-back]");if(u){const P=[...u.parentElement.children].filter(U=>U!==u),M=(U,W=!0)=>{u.hidden=!U,P.forEach(X=>{X.hidden=U}),u.parentElement.scrollTop=0,W&&(U?E:f)?.focus({preventScroll:!0}),c.dispatchEvent(new Event("wardrobe-view-change"))};f?.addEventListener("click",()=>M(!0)),E?.addEventListener("click",()=>M(!1)),c.addEventListener("toggle",()=>{!c.open&&!u.hidden&&M(!1,!1)})}if(c.classList.contains("st-pw-quiet-menu")){const P=c.querySelector("summary"),M=c.querySelector(".st-pw-action-menu-items");if(M&&typeof M.showPopover=="function"){M.popover="auto",M.addEventListener("toggle",O=>{O.newState==="closed"&&c.open&&(c.open=!1)});const U=window.visualViewport,W=()=>{const O=M.classList.contains("st-pw-filter-card")||u&&!u.hidden;if(!c.isConnected||!c.open||!M.matches(":popover-open"))return;const T=P.getBoundingClientRect(),V=t.querySelector(".st-pw-wardrobe-dialog").getBoundingClientRect(),R=U?.offsetTop||0,G=R+(U?.height||window.innerHeight),rt=Math.max(8,V.left+6),ft=Math.min(window.innerWidth-8,V.right-6);M.style.maxWidth=Math.max(100,ft-rt)+"px";const et=O?R+8:Math.max(R+6,V.top+2),x=G-8,H=Math.max(0,x-T.bottom-4),Y=Math.max(0,T.top-et-4),z=H<M.scrollHeight&&Y>H;M.style.maxHeight=Math.max(0,z?Y:H)+"px";const at=M.getBoundingClientRect();M.style.left=Math.max(rt,Math.min(ft-at.width,T.right-at.width))+"px",M.style.top=(z?Math.max(et,T.top-at.height-4):Math.max(et,T.bottom+4))+"px"},X=()=>{U?.removeEventListener("resize",W),U?.removeEventListener("scroll",W),window.removeEventListener("resize",W),t.wardrobePopoverCleanup===X&&(t.wardrobePopoverCleanup=null)};c.addEventListener("wardrobe-view-change",W),c.addEventListener("toggle",()=>{if(!c.isConnected)return X();if(!c.open)return M.matches(":popover-open")&&M.hidePopover(),X();t.wardrobePopoverCleanup?.(),M.showPopover(),W(),U?.addEventListener("resize",W),U?.addEventListener("scroll",W),window.addEventListener("resize",W),t.wardrobePopoverCleanup=X})}}c.addEventListener("focusout",P=>{P.relatedTarget&&!c.contains(P.relatedTarget)&&(c.open=!1)}),c.addEventListener("click",P=>{P.target.closest("button:not(:disabled):not([data-pw-show-filters]):not([data-pw-filter-back])")&&(c.open=!1)}),c.addEventListener("keydown",P=>{P.key!=="Escape"||!c.open||(P.preventDefault(),c.open=!1,c.querySelector("summary")?.focus())})}),t.querySelectorAll(".st-pw-scan-history-btn").forEach(c=>{c.addEventListener("click",async u=>{u.stopPropagation();const f=c.closest("details");f&&(f.open=!1),await Ta()})});const p=t.querySelector(".st-pw-rename-persona-btn");e&&p&&p.addEventListener("click",async()=>{p.disabled=!0;try{const c=(await ne("重命名人设",e.name))?.trim();if(!c||c===e.name)return;await us(e.avatarId,c),_e("success","已重命名人设")}catch(c){_e("error",c instanceof Error?c.message:"人设改名失败，请重试。")}finally{p.disabled=!1,B()}}),t.querySelectorAll(".st-pw-delete-persona-btn").forEach(c=>{c.addEventListener("click",async()=>{const u=c.getAttribute("data-avatar-id");u&&await Oa(u)})}),t.querySelectorAll(".st-pw-copy-persona-file").forEach(c=>{c.addEventListener("click",async()=>{try{await navigator.clipboard.writeText(c.dataset.avatarId),_e("success","已复制头像文件名")}catch{_e("warning","未能复制头像文件名")}})}),t.querySelectorAll(".st-pw-export-persona-btn").forEach(c=>{c.addEventListener("click",async u=>{u.stopPropagation();const f=c.getAttribute("data-avatar-id")||e?.avatarId||"";f&&await oa([f])})}),t.querySelectorAll(".st-pw-import-share-pack-btn").forEach(c=>{c.addEventListener("click",u=>{u.stopPropagation();const f=c.closest("details");f&&(f.open=!1),Ds()})}),t.querySelectorAll(".st-pw-right-block-toggle").forEach(c=>{c.addEventListener("click",u=>{u.stopPropagation();const f=c.getAttribute("data-block-id");if(f){if(t.classList.contains("stm-embedded-wardrobe")){const E=o.wardrobeExpandedBlocks??=new Set;E.has(f)?E.delete(f):E.add(f)}else As(f);r()}})}),t.querySelectorAll(".st-pw-toggle-all-bound-chars").forEach(c=>{c.addEventListener("click",u=>{u.stopPropagation();const f=c.getAttribute("data-avatar-id")||e?.avatarId||"";f&&(o.expandedBoundCharsForAvatar.has(f)?o.expandedBoundCharsForAvatar.delete(f):o.expandedBoundCharsForAvatar.add(f),F(),r())})}),t.querySelectorAll(".st-pw-clear-persona-chars-btn").forEach(c=>{c.addEventListener("click",async u=>{u.stopPropagation();const f=c.getAttribute("data-avatar-id")||e?.avatarId||"";f&&await Ms(f)})}),t.querySelectorAll(".st-pw-change-avatar-btn").forEach(c=>{c.addEventListener("click",async u=>{u.stopPropagation();const f=c.getAttribute("data-avatar-id")||e?.avatarId||"";f&&await aa({targetAvatarId:f})})}),t.querySelector(".st-pw-preview-active-prompt-btn")?.addEventListener("click",async()=>{await Js()});const m=t.querySelector("#st_pw_search_input");let b=!1;const h=c=>{const u=c.selectionStart;_t({force:!0});const f=t.querySelector("#st_pw_search_input");f&&(f.focus({preventScroll:!0}),typeof u=="number"&&f.setSelectionRange(u,u))};m?.addEventListener("compositionstart",()=>{b=!0}),m?.addEventListener("compositionend",c=>{b=!1,o.searchQuery=c.target.value,h(c.target)}),m?.addEventListener("input",c=>{o.searchQuery=c.target.value,!(b||c.isComposing)&&(o.wardrobeSearchFolding=!1,h(c.target))});const A=c=>{o.activeFilter=c||"all",r()};t.querySelectorAll(".st-pw-filter-pill[data-filter]").forEach(c=>{c.addEventListener("click",()=>A(c.dataset.filter))}),t.querySelectorAll("[data-pw-filter-picker]").forEach(c=>{c.addEventListener("click",()=>{const u=c.closest("details");u&&(u.open=!1);const f=c.dataset.pwFilterPicker==="character";ae(t,{title:f?"按角色筛选":"按分组筛选",search:f?"搜索角色":"搜索分组",choices:fe(c.nextElementSibling?.content.querySelectorAll("option")),selected:c.dataset.pwFilterSelected,returnFocus:u?.querySelector("summary"),onPick:A})})}),t.querySelectorAll(".st-pw-char-filter-select").forEach(c=>{c.addEventListener("change",u=>{o.activeFilter=u.target.value||"all",u.target.blur?.(),r()})}),t.querySelectorAll(".st-pw-folder-toggle").forEach(c=>{c.addEventListener("click",()=>{const u=c.getAttribute("data-section-id");u&&(o.collapsedSections.has(u)?o.collapsedSections.delete(u):o.collapsedSections.add(u),$t(),r())})}),t.querySelector("#st_pw_create_char_group_select, #st_pw_inline_char_group_select")?.addEventListener("change",c=>{const u=c.target.value;c.target.value="",u&&Lt({mode:"edit_character",targetName:u,preselectedIds:e?[e.avatarId]:[]})}),t.querySelector(".st-pw-open-character-picker")?.addEventListener("click",c=>{const u=c.currentTarget.closest("details");u&&(u.open=!1);const f=Ct()?.name||"";ae(t,{title:"选择要绑定人设的角色",search:"搜索角色",returnFocus:u?.querySelector("summary"),choices:Qt().map(E=>({value:E.name,label:E.name===f?"当前角色："+E.name:E.name})),onPick:E=>Lt({mode:"edit_character",targetName:E,preselectedIds:e?[e.avatarId]:[]})})}),t.querySelectorAll("[data-pw-sort-choice]").forEach(c=>{c.addEventListener("click",()=>{s.sortBy=c.dataset.pwSortChoice||"default",D(),F(),r()})}),t.querySelectorAll(".st-pw-open-batch-char").forEach(c=>{c.addEventListener("click",u=>{u.stopPropagation();const f=c.getAttribute("data-char-name");f&&Lt({mode:"edit_character",targetName:f})})}),t.querySelectorAll(".st-pw-open-batch-group").forEach(c=>{c.addEventListener("click",u=>{u.stopPropagation();const f=c.getAttribute("data-group-name");f&&Lt({mode:"edit_group",targetName:f})})}),t.querySelectorAll(".st-pw-close-batch").forEach(c=>{c.addEventListener("click",()=>{o.batchAssignTarget=null,r()})}),t.querySelectorAll(".st-pw-batch-check").forEach(c=>{c.addEventListener("change",u=>{const f=u.target.getAttribute("data-target-type"),E=u.target.getAttribute("data-target-name"),P=u.target.getAttribute("data-avatar-id");if(!(!E||!P)){if(f==="character")u.target.checked?xt(P,E):Xt(P,E);else if(f==="group"){const M=lt(P);u.target.checked?Kt(M,E):le(M,E),D(),r()}}})}),t.querySelector(".st-pw-add-group-btn, .st-pw-inline-add-group-btn")?.addEventListener("click",()=>{Lt({mode:"create_group"})}),t.querySelectorAll(".st-pw-add-subgroup-btn").forEach(c=>{c.addEventListener("click",u=>{u.stopPropagation();const f=c.getAttribute("data-parent-name")||"";Lt({mode:"create_group",presetParent:f})})}),t.querySelectorAll(".st-pw-move-parent-group-btn").forEach(c=>{c.addEventListener("click",u=>{u.stopPropagation();const f=c.getAttribute("data-parent-name"),E=c.getAttribute("data-move-dir");f&&E&&Ea(f,u.shiftKey&&E==="up"?"top":E)})}),t.querySelectorAll(".st-pw-rename-parent-group-btn").forEach(c=>{c.addEventListener("click",u=>{u.stopPropagation();const f=c.getAttribute("data-parent-name");f&&Ys(f)})}),t.querySelectorAll(".st-pw-delete-parent-group-btn").forEach(c=>{c.addEventListener("click",async u=>{u.stopPropagation();const f=c.getAttribute("data-parent-name");if(!f||!await kt(`删除大类文件夹「${f}」`,`将移除「${f}」及其下属全部子分组，组内 User 本身不会被删除（所属的其他分组不受影响）。`))return;const E=P=>nt(P).parent===f;s.groups=(s.groups||[]).filter(P=>!E(P));for(const P of Object.values(s.profiles)){if(!P)continue;const M=it(P);M.some(E)&&Ht(P,M.filter(U=>!E(U)))}(o.activeFilter===`gparent:${f}`||o.activeFilter===`group:${f}`||o.activeFilter.startsWith(`group:${f}/`))&&(o.activeFilter="all"),F(),D(),r()})}),t.querySelectorAll(".st-pw-move-group-btn").forEach(c=>{c.addEventListener("click",u=>{u.stopPropagation();const f=c.getAttribute("data-group-name"),E=c.getAttribute("data-move-dir");f&&E&&Cs(f,u.shiftKey&&E==="up"?"top":E)})}),t.querySelectorAll(".st-pw-rename-group-btn").forEach(c=>{c.addEventListener("click",u=>{u.stopPropagation();const f=c.getAttribute("data-group-name");f&&Lt({mode:"edit_group_meta",targetName:f})})}),t.querySelectorAll(".st-pw-delete-group-btn").forEach(c=>{c.addEventListener("click",async u=>{u.stopPropagation();const f=c.getAttribute("data-group-name");if(f&&await kt(`删除自定义分组「${f}」`,"组内 User 本身不会被删除，仅从该分组移出（其他所属分组不受影响）。")){s.groups=s.groups.filter(E=>E!==f);for(const E of Object.values(s.profiles))E&&le(E,f);if(s.autoGroupSameName){Array.isArray(s.excludedAutoSameNames)||(s.excludedAutoSameNames=[]);const E=nt(f);for(const P of[f.toLowerCase(),(E.child||E.fullName).toLowerCase()])P&&!s.excludedAutoSameNames.includes(P)&&s.excludedAutoSameNames.push(P)}o.activeFilter===`group:${f}`&&(o.activeFilter="all"),F(),D(),r()}})}),t.querySelectorAll(".st-pw-toggle-multi-btn").forEach(c=>{c.addEventListener("click",u=>{u.stopPropagation(),o.multiSelectMode=!o.multiSelectMode,o.multiSelectMode||(o.multiSelectedIds.clear(),o.lastMultiClickedAvatarId=""),F(),r()})}),t.querySelectorAll(".st-pw-multi-exit").forEach(c=>{c.addEventListener("click",u=>{u.stopPropagation(),o.multiSelectMode=!1,o.multiSelectedIds.clear(),o.lastMultiClickedAvatarId="",F(),r()})}),t.querySelectorAll(".st-pw-multi-select-visible").forEach(c=>{c.addEventListener("click",u=>{u.stopPropagation(),t.querySelectorAll(".st-pw-persona-list .st-pw-persona-item[data-avatar-id]").forEach(f=>{const E=f.getAttribute("data-avatar-id");E&&o.multiSelectedIds.add(E)}),me()})}),t.querySelectorAll(".st-pw-multi-invert-visible").forEach(c=>{c.addEventListener("click",u=>{u.stopPropagation();const f=new Set;t.querySelectorAll(".st-pw-persona-list .st-pw-persona-item[data-avatar-id]").forEach(E=>{const P=E.getAttribute("data-avatar-id");!P||f.has(P)||(f.add(P),o.multiSelectedIds.has(P)?o.multiSelectedIds.delete(P):o.multiSelectedIds.add(P))}),me()})}),t.querySelectorAll(".st-pw-multi-clear").forEach(c=>{c.addEventListener("click",u=>{u.stopPropagation(),o.multiSelectedIds.clear(),o.lastMultiClickedAvatarId="",me()})}),t.querySelectorAll(".st-pw-multi-select-section").forEach(c=>{c.addEventListener("click",u=>{u.stopPropagation();const f=c.closest(".st-pw-folder-section");if(!f)return;const E=Array.from(f.querySelectorAll(".st-pw-persona-item[data-avatar-id]")).map(M=>M.getAttribute("data-avatar-id")).filter(Boolean);if(E.length===0)return;const P=E.every(M=>o.multiSelectedIds.has(M));for(const M of E)P?o.multiSelectedIds.delete(M):o.multiSelectedIds.add(M);me()})});const g={group:["批量分组","搜索分组",Ma],character:["批量绑定角色","搜索角色卡",Na],book:["批量设世界书","搜索世界书",Ua]};if(t.querySelectorAll("[data-pw-bulk-choice]").forEach(c=>{c.addEventListener("click",()=>{if(!Ft().length)return;const u=c.dataset.pwBulkChoice,[f,E,P]=g[u],M=c.closest("details");M&&(M.open=!1),ae(t,{title:f,search:E,returnFocus:M?.querySelector("summary")||c,choices:fe(t.querySelector(`[data-pw-bulk-options="${u}"]`)?.content.querySelectorAll("option")),onPick:U=>{Ft().length&&P(U)}})})}),t.querySelectorAll(".st-pw-multi-group-select").forEach(c=>{c.addEventListener("change",async u=>{const f=u.target.value;u.target.value="",u.target.blur?.(),f&&await Ma(f)})}),t.querySelectorAll(".st-pw-multi-char-select").forEach(c=>{c.addEventListener("change",async u=>{const f=u.target.value;u.target.value="",u.target.blur?.(),f&&await Na(f)})}),t.querySelectorAll(".st-pw-multi-book-select").forEach(c=>{c.addEventListener("change",async u=>{const f=u.target.value;u.target.value="",u.target.blur?.(),f&&await Ua(f)})}),t.querySelectorAll(".st-pw-multi-fav-on").forEach(c=>{c.addEventListener("click",u=>{u.stopPropagation(),ja(!0)})}),t.querySelectorAll(".st-pw-multi-fav-off").forEach(c=>{c.addEventListener("click",u=>{u.stopPropagation(),ja(!1)})}),t.querySelectorAll(".st-pw-multi-export").forEach(c=>{c.addEventListener("click",async u=>{u.stopPropagation();const f=Ft();f.length>0&&await oa(f)})}),t.querySelectorAll(".st-pw-multi-delete").forEach(c=>{c.addEventListener("click",async u=>{u.stopPropagation(),await Oa()})}),t.querySelectorAll(".st-pw-persona-item").forEach(c=>{c.addEventListener("click",u=>{if(u.target.closest(".st-pw-fav-btn")||u.target.closest(".st-pw-use-persona-btn"))return;const f=c.getAttribute("data-avatar-id");if(f){if(o.multiSelectMode){const E=!o.multiSelectedIds.has(f);if(u.shiftKey&&o.lastMultiClickedAvatarId&&o.lastMultiClickedAvatarId!==f){const P=Array.from(t.querySelectorAll(".st-pw-persona-list .st-pw-persona-item[data-avatar-id]")),M=P.findIndex(W=>W.getAttribute("data-avatar-id")===o.lastMultiClickedAvatarId),U=P.findIndex(W=>W.getAttribute("data-avatar-id")===f);if(M!==-1&&U!==-1){const[W,X]=M<U?[M,U]:[U,M];for(let O=W;O<=X;O++){const T=P[O].getAttribute("data-avatar-id");T&&(E?o.multiSelectedIds.add(T):o.multiSelectedIds.delete(T))}}}E?o.multiSelectedIds.add(f):o.multiSelectedIds.delete(f),o.lastMultiClickedAvatarId=f,me();return}t.id==="stm_pw_wardrobe_modal"&&n(f)}})}),t.querySelectorAll(".st-pw-fav-btn").forEach(c=>{c.addEventListener("click",u=>{u.stopPropagation();const f=c.getAttribute("data-avatar-id");if(!f)return;const E=lt(f);E.favorite=!E.favorite,D(),r()})}),t.querySelectorAll(".st-pw-use-persona-btn, .st-pw-detail-switch-btn").forEach(c=>{c.addEventListener("click",async u=>{u.stopPropagation();const f=c.getAttribute("data-avatar-id");f&&(o.selectedAvatarId=f,await be(f))})}),t.querySelectorAll(".st-pw-act-jump-book").forEach(c=>{c.addEventListener("click",()=>{const u=c.getAttribute("data-book");Te(u,{fromWardrobeModal:!0})})}),t.querySelectorAll(".st-pw-act-popup-book").forEach(c=>{c.addEventListener("click",()=>{const u=c.getAttribute("data-book");Ws(u)})}),!e)return;const k=e.meta,v=c=>{if(c){if(c==="__new__"){Lt({mode:"create_group",preselectedIds:[e.avatarId]});return}else if(c==="__clear_all__")Ht(k,[]);else{const u=c.replace(/^add:/,"").trim();if(!u)return;s.groups.includes(u)||s.groups.push(u),Kt(k,u)}F(),D(),r()}};t.querySelector("#st_pw_detail_group")?.addEventListener("change",c=>{const u=c.target.value;c.target.value="",v(u)}),t.querySelector(".st-pw-pick-detail-group")?.addEventListener("click",c=>{ae(t,{title:"添加人设分组",search:"搜索分组",returnFocus:c.currentTarget,choices:fe(t.querySelector(".st-pw-detail-group-options")?.content.querySelectorAll("option")),onPick:v})}),t.querySelectorAll(".st-pw-group-chip-remove").forEach(c=>{c.addEventListener("click",u=>{u.stopPropagation();const f=c.getAttribute("data-group");f&&(le(k,f),F(),D(),r())})}),t.querySelectorAll(".st-pw-group-chip-jump").forEach(c=>{c.addEventListener("click",()=>{const u=c.getAttribute("data-group");u&&(o.activeFilter=`group:${u}`,o.collapsedSections.delete(`group:${u}`),$t(),r())})});const $=t.querySelector(".st-pw-persona-tag-input"),y=t.querySelector(".st-pw-persona-add-tag"),w=t.querySelector(".st-pw-persona-tag-list");if($&&y&&w){let c;const u=()=>{w.innerHTML=Xa(k.tags)},f=(E,P=!1)=>{if($.hidden)return;clearTimeout(c);const M=$.value;$.value="",M.trim()&&(k.tags=[...new Set([...k.tags,...M.split(/[,，]/).map(W=>W.trim()).filter(Boolean)])],D(),F());const U=()=>{!$.isConnected||document.activeElement===$||($.hidden=!0,y.setAttribute("aria-expanded","false"),u())};P?c=setTimeout(U,240):U()};y.addEventListener("click",()=>{clearTimeout(c),$.hidden=!1,y.setAttribute("aria-expanded","true"),$.focus()}),$.addEventListener("blur",()=>f(!0,!0)),$.addEventListener("keydown",E=>{E.isComposing||!["Enter","Escape"].includes(E.key)||(E.preventDefault(),E.stopPropagation(),E.key==="Escape"&&($.value=""),$.blur())}),w.addEventListener("click",E=>{const P=E.target.closest(".st-pw-remove-persona-tag");P&&(k.tags=k.tags.filter(M=>M!==P.dataset.tag),D(),F(),u())})}t.querySelector("#st_pw_detail_tags")?.addEventListener("change",c=>{k.tags=c.target.value.split(/[,，]/).map(u=>u.trim()).filter(Boolean),D(),r()}),t.querySelector("#st_pw_bind_current_char_btn")?.addEventListener("click",async c=>{const u=c.currentTarget.getAttribute("data-char");u&&await xt(e.avatarId,u)});const S=async c=>{if(!c)return;const u=c==="__custom__"?await ne("手动输入角色卡名称","",{placeholder:"输入要绑定的角色卡名称…"})||"":c;u.trim()&&await xt(e.avatarId,u.trim())};t.querySelector("#st_pw_bind_char_select")?.addEventListener("change",c=>{const u=c.target.value;c.target.value="",S(u)}),t.querySelector(".st-pw-pick-detail-character")?.addEventListener("click",c=>{ae(t,{title:"选择角色卡加入该角色组",search:"搜索角色卡",returnFocus:c.currentTarget,choices:fe(t.querySelector(".st-pw-detail-character-options")?.content.querySelectorAll("option")),onPick:u=>void S(u)})}),t.querySelectorAll(".st-pw-chip-remove").forEach(c=>{c.addEventListener("click",()=>{const u=c.getAttribute("data-char");u&&Xt(e.avatarId,u)})}),t.querySelectorAll(".st-pw-char-chip-jump").forEach(c=>{c.addEventListener("click",()=>{const u=c.getAttribute("data-char");u&&(o.activeFilter=`char:${u}`,r())})}),t.querySelectorAll(".st-pw-open-book-choice").forEach(c=>{c.addEventListener("click",()=>{const u=t.querySelector("#"+c.dataset.bookSelect);if(!u)return;const f=u.id==="st_pw_primary_book_select",E=fe(u.options).filter(P=>f||P.value);ae(t,{title:f?"选择主世界书":"选择附加世界书",search:"搜索世界书",choices:E,selected:u.value,returnFocus:c,onPick:P=>{u.value=P,c.querySelector("span").textContent=u.selectedOptions[0]?.textContent||"",u.dispatchEvent(new Event("change",{bubbles:!0}))}})})}),t.querySelector("#st_pw_primary_book_select")?.addEventListener("change",c=>{const u=c.target.value;Le(e.avatarId,{lorebook:u})}),t.querySelector("#st_pw_add_extra_book_btn")?.addEventListener("click",()=>{const c=t.querySelector("#st_pw_add_extra_book_select")?.value?.trim();c&&(k.extraWorldbooks.some(u=>u.name===c)||(k.extraWorldbooks.push({name:c,enabled:!0}),D(),r()))}),t.querySelectorAll(".st-pw-toggle-extra-book").forEach(c=>{c.addEventListener("change",u=>{const f=Number(u.target.getAttribute("data-idx"));k.extraWorldbooks[f]&&(k.extraWorldbooks[f].enabled=u.target.checked,D(),r())})}),t.querySelectorAll(".st-pw-remove-extra-book").forEach(c=>{c.addEventListener("click",()=>{const u=Number(c.getAttribute("data-idx"));k.extraWorldbooks.splice(u,1),D(),r()})}),t.querySelector("#st_pw_add_trait_btn")?.addEventListener("click",()=>{k.traits.push({id:`trait_${Date.now()}`,title:`设定 #${k.traits.length+1}`,content:"",enabled:!0,triggerMode:"always",keywords:""}),o.expandedTraitIdx=k.traits.length-1,D(),r()}),t.querySelectorAll(".st-pw-trait-enable").forEach(c=>{c.addEventListener("change",u=>{const f=Number(u.target.getAttribute("data-idx"));k.traits[f]&&(k.traits[f].enabled=u.target.checked,D(),r())})}),t.querySelectorAll(".st-pw-trait-toggle-mode").forEach(c=>{c.addEventListener("click",()=>{const u=Number(c.getAttribute("data-idx"));k.traits[u]&&(k.traits[u].triggerMode=k.traits[u].triggerMode==="keyword"?"always":"keyword",o.expandedTraitIdx=u,D(),r())})}),t.querySelectorAll(".st-pw-trait-expand").forEach(c=>{c.addEventListener("click",()=>{const u=Number(c.getAttribute("data-idx"));o.expandedTraitIdx=o.expandedTraitIdx===u?null:u,r()})}),t.querySelectorAll(".st-pw-trait-title").forEach(c=>{c.addEventListener("change",u=>{const f=Number(u.target.getAttribute("data-idx"));k.traits[f]&&(k.traits[f].title=u.target.value.trim(),D(),r())})}),t.querySelectorAll(".st-pw-trait-keywords").forEach(c=>{c.addEventListener("change",u=>{const f=Number(u.target.getAttribute("data-idx"));k.traits[f]&&(k.traits[f].keywords=u.target.value,D())})}),t.querySelectorAll(".st-pw-trait-content").forEach(c=>{c.addEventListener("change",u=>{const f=Number(u.target.getAttribute("data-idx"));k.traits[f]&&(k.traits[f].content=u.target.value,D())})}),t.querySelectorAll(".st-pw-trait-delete").forEach(c=>{c.addEventListener("click",()=>{const u=Number(c.getAttribute("data-idx"));k.traits.splice(u,1),o.expandedTraitIdx===u&&(o.expandedTraitIdx=null),D(),r()})});const C=t.querySelector(".st-pw-profile-editor"),L=t.querySelector("#st_pw_base_description"),N=t.querySelector("#st_pw_private_note");if(C&&L&&N){const c=()=>{o.wardrobeDraft={id:e.avatarId,noteTab:L.hidden,desc:L.value,note:N.value}};C.querySelectorAll("[data-st-pw-editor-tab]").forEach(u=>{u.addEventListener("click",()=>{const f=u.dataset.stPwEditorTab==="note";L.hidden=f,N.hidden=!f,C.querySelectorAll("[data-st-pw-editor-tab]").forEach(E=>{E.setAttribute("aria-pressed",String(E===u))}),c()})}),L.addEventListener("input",c),N.addEventListener("input",c)}t.querySelector("#st_pw_save_base_desc_btn")?.addEventListener("click",async c=>{const u=t.querySelector("#st_pw_base_description")?.value??"",f=t.querySelector("#st_pw_private_note")?.value??"",E=c.currentTarget;E.disabled=!0;try{if(!await Le(e.avatarId,{description:u})){globalThis.toastr?.error?.("人设描述未保存，请重试");return}k.note=f,D(),globalThis.toastr?.success?.("已保存")}finally{E.disabled=!1}}),C||t.querySelector("#st_pw_private_note")?.addEventListener("change",c=>{k.note=c.target.value,D()}),t.querySelector(".st-pw-save-preset-btn")?.addEventListener("click",async()=>{const c=`状态 #${(k.presets?.length||0)+1}`,u=await ne("保存状态快照预设",c,{subtitle:"例如：日常态 / 战斗态 / IF线"});if(!u||!u.trim())return;const f=await Ra(e,u.trim());f&&(k.presets.push(f),k.activePresetId=f.id,D(),r(),globalThis.toastr?.success?.(`已保存状态快照「${f.name}」`))}),t.querySelector(".st-pw-clone-variant-btn")?.addEventListener("click",async()=>{await ra(e)}),t.querySelectorAll(".st-pw-apply-preset-btn").forEach(c=>{c.addEventListener("click",async u=>{u.stopPropagation();const f=c.getAttribute("data-preset-id");f&&await Ie(e,f)})}),t.querySelectorAll(".st-pw-overwrite-preset-btn").forEach(c=>{c.addEventListener("click",async u=>{u.stopPropagation();const f=c.getAttribute("data-preset-id"),E=k.presets.findIndex(U=>U.id===f);if(E===-1)return;const P=k.presets[E],M=await Ra(e,P.name,P.id);M&&(k.presets[E]=M,k.activePresetId=M.id,D(),r(),globalThis.toastr?.success?.(`已用当前状态更新快照「${M.name}」`))})}),t.querySelectorAll(".st-pw-preset-to-variant-btn").forEach(c=>{c.addEventListener("click",async u=>{u.stopPropagation();const f=c.getAttribute("data-preset-id"),E=k.presets.find(P=>P.id===f);E&&await ra(e,{fromPreset:E})})}),t.querySelectorAll(".st-pw-delete-preset-btn").forEach(c=>{c.addEventListener("click",async u=>{u.stopPropagation();const f=c.getAttribute("data-preset-id"),E=k.presets.find(P=>P.id===f);E&&await kt("删除状态快照",`确定删除状态快照「${E.name}」吗？`)&&(k.presets=k.presets.filter(P=>P.id!==f),k.activePresetId===f&&(k.activePresetId=""),D(),r())})}),t.querySelectorAll(".st-pw-toggle-stats-detail-btn").forEach(c=>{c.addEventListener("click",u=>{u.stopPropagation(),o.showStatsDetail=!o.showStatsDetail,r()})}),t.querySelectorAll(".st-pw-reset-user-stats-btn").forEach(c=>{c.addEventListener("click",async u=>{u.stopPropagation(),await kt("清空使用统计记录",`确定清空「${e.name}」的使用统计记录吗？`)&&(k.usageStats={chats:{},extraLiveMs:0},D(),r())})})}async function Js(){const t=st().find(n=>n.isActive);let e=[];try{e=J().chat||[]}catch{}const{blocks:a,summary:s}=await Ha(e);let r=document.querySelector("#st_pw_preview_modal");r||(r=document.createElement("div"),r.id="st_pw_preview_modal",r.className="st-pw-modal-backdrop",document.body.appendChild(r)),zt(r),r.classList.remove("st-pw-hidden"),r.innerHTML=`
    <div class="st-pw-wb-dialog" role="dialog" aria-modal="true">
      <div class="st-pw-modal-header">
        <div class="st-pw-header-left">
          <span class="st-pw-modal-title">当前生效预览：${q(t?.name||"无")}</span>
        </div>
        <div class="st-pw-modal-header-actions">
          <button type="button" class="menu_button st-pw-mini-btn st-pw-close-preview-btn" title="关闭"><i class="fa-solid fa-xmark"></i> 关闭</button>
        </div>
      </div>
      <div class="st-pw-wb-body">
        <div class="st-pw-block">
          <div class="st-pw-block-title">原生人设描述</div>
          <pre class="st-pw-code-preview">${q(t?.description||"（空）")}</pre>
        </div>
        <div class="st-pw-block">
          <div class="st-pw-block-title">主绑定世界书</div>
          <div>${t?.lorebook?q(t.lorebook):"未绑定"}</div>
        </div>
        <div class="st-pw-block">
          <div class="st-pw-block-title">本轮命中的附加书与随身设定 (${s.length})</div>
          ${s.length===0?'<div class="st-pw-muted">无额外命中项</div>':`
                <ul class="st-pw-hit-list">
                  ${s.map(n=>`<li><strong>${q(n.book?`[${n.book}] ${n.title}`:n.title)}</strong> <span class="st-pw-muted">(${q(n.reason)})</span></li>`).join("")}
                </ul>
                <pre class="st-pw-code-preview">${q(a.join(`

`))}</pre>
              `}
        </div>
      </div>
    </div>
  `,r.querySelector(".st-pw-close-preview-btn")?.addEventListener("click",()=>{r.classList.add("st-pw-hidden")})}function ts(t,e,a,s,r,n,i=!1){const l=Z().sortBy||"default";let d=o.activeFilter;const p=i?{global:w=>!w.isLukerCharacterOnly,dedicated:w=>w.isLukerCharacterOnly,fav:w=>w.meta.favorite,chatted:w=>{const S=At(w.avatarId);return S.chatCount>0||S.durationMs>0}}[d]:null;if(p){t=t.filter(p);const w=new Set(t.map(L=>L.avatarId)),S=L=>w.has(L.avatarId),C=L=>L.map(N=>({...N,members:N.members.filter(S)})).filter(N=>N.members.length);a=C(a),s=C(s),r=r.filter(S),d="all"}const m=!n||i&&o.wardrobeSearchFolding;if(d==="fav"){const w=pt(t.filter(S=>S.meta.favorite&&wt(S,n)),l);return w.length?`<div class="st-pw-flat-list-body">${w.map(S=>Et(S,e)).join("")}</div>`:'<div class="st-pw-empty-state">暂无收藏的 User</div>'}if(d==="global"){const w=pt(t.filter(S=>!S.isLukerCharacterOnly&&wt(S,n)),l);return w.length?`<div class="st-pw-flat-list-body">${w.map(S=>Et(S,e)).join("")}</div>`:'<div class="st-pw-empty-state">无匹配的全局人设</div>'}if(d==="dedicated"){const w=pt(t.filter(S=>S.isLukerCharacterOnly&&wt(S,n)),l);return w.length?`<div class="st-pw-flat-list-body">${w.map(S=>Et(S,e)).join("")}</div>`:'<div class="st-pw-empty-state">无匹配的卡内专属人设</div>'}if(d==="chatted"){const w=pt(t.filter(S=>{const C=At(S.avatarId);return(C.chatCount>0||C.durationMs>0)&&wt(S,n)}),l);return w.length?`<div class="st-pw-flat-list-body">${w.map(S=>Et(S,e)).join("")}</div>`:'<div class="st-pw-empty-state">暂无有聊天记录的 User，可在左侧列表工具点「扫描统计」回溯</div>'}const b=[],h=new Map;for(const w of a)if(!w.isCurrentChar&&w.members.length===1){const S=w.members[0].avatarId;h.set(S,(h.get(S)||0)+1)}const A=new Map,g=(w,{isNested:S=!1}={})=>{const C=o.batchAssignTarget?.type==="character"&&o.batchAssignTarget?.name.toLowerCase()===w.name.toLowerCase(),L=pt(w.members.filter(c=>wt(c,n)),l);if(n&&L.length===0)return"";const N=m&&o.collapsedSections.has(w.id);return`
      <div class="st-pw-folder-section ${S?"st-pw-subfolder-section":""}" data-section-id="${_(w.id)}">
        <div class="st-pw-folder-header">
          <div class="st-pw-folder-title-wrap st-pw-folder-toggle" data-section-id="${_(w.id)}">
            <i class="fa-solid fa-chevron-${N?"right":"down"} st-pw-folder-arrow"></i>
            ${w.avatarUrl?`<img class="st-pw-folder-char-avatar" src="${_(w.avatarUrl)}" loading="lazy" decoding="async" alt="" onerror="this.style.display='none'" />`:'<i class="fa-solid fa-user-tag st-pw-folder-icon"></i>'}
            <span class="st-pw-folder-name" title="${_(w.name)}">${q(w.name)}</span>
            <span class="st-pw-folder-count">${w.members.length}</span>
            ${w.isCurrentChar?'<span class="st-pw-tiny-tag">当前角色</span>':""}
          </div>
          <div class="st-pw-folder-actions">
            ${o.multiSelectMode&&!N&&L.length>0?'<button type="button" class="st-pw-link-btn st-pw-multi-select-section" title="全选或取消本组所有可见人设">全选本组</button>':""}
            <button type="button" class="st-pw-icon-btn st-pw-open-batch-char" data-char-name="${_(w.name)}" title="勾选/管理绑定到此角色下的多个 User">
              <i class="fa-solid fa-user-plus"></i>
            </button>
          </div>
        </div>
        ${C?Ka("character",w.name,t):""}
        ${N?"":`<div class="st-pw-folder-body">${L.length?L.map(c=>Et(c,e)).join(""):'<div class="st-pw-muted-hint">无匹配项</div>'}</div>`}
      </div>
    `},k=[],v=new Set;let $=0;for(const w of a){if(d!=="all"&&d!==w.id)continue;if(d===w.id||w.isCurrentChar){const C=g(w,{isNested:!1});C&&b.push(C);continue}if(!(o.batchAssignTarget?.type==="character"&&o.batchAssignTarget?.name.toLowerCase()===w.name.toLowerCase())&&w.members.length===1&&(h.get(w.members[0].avatarId)||0)>=3){const C=w.members[0];A.set(C.avatarId,C);continue}const S=g(w,{isNested:!0});if(S){k.push(S),$++;for(const C of w.members)v.add(C.avatarId)}}if(d==="all"&&A.size>0){const w=pt([...A.values()].filter(S=>it(S.meta).length===0&&wt(S,n)),l);if(w.length>0){const S=m&&o.collapsedSections.has("multi_char_general");for(const C of w)v.add(C.avatarId);$++,k.push(`
        <div class="st-pw-folder-section st-pw-subfolder-section" data-section-id="multi_char_general">
          <div class="st-pw-folder-header">
            <div class="st-pw-folder-title-wrap st-pw-folder-toggle" data-section-id="multi_char_general">
              <i class="fa-solid fa-chevron-${S?"right":"down"} st-pw-folder-arrow"></i>
              <i class="fa-solid fa-users-gear st-pw-folder-icon"></i>
              <span class="st-pw-folder-name">多角色通用绑定</span>
              <span class="st-pw-folder-count">${w.length}</span>
            </div>
            ${o.multiSelectMode&&!S&&w.length>0?'<div class="st-pw-folder-actions"><button type="button" class="st-pw-link-btn st-pw-multi-select-section">全选本组</button></div>':""}
          </div>
          ${S?"":`<div class="st-pw-folder-body">${w.map(C=>Et(C,e)).join("")}</div>`}
        </div>
      `)}}if(d==="all"&&k.length>0){const w=m&&o.collapsedSections.has("other_chars_archive");b.push(`
      <div class="st-pw-folder-section st-pw-parent-folder-section st-pw-char-archive-section" data-section-id="other_chars_archive">
        <div class="st-pw-folder-header">
          <div class="st-pw-folder-title-wrap st-pw-folder-toggle" data-section-id="other_chars_archive">
            <i class="fa-solid fa-chevron-${w?"right":"down"} st-pw-folder-arrow"></i>
            <i class="fa-solid fa-masks-theater st-pw-folder-icon"></i>
            <span class="st-pw-folder-name">其他角色绑定</span>
            <span class="st-pw-folder-count">${v.size}</span>
            <span class="st-pw-tiny-tag">${$}组</span>
          </div>
        </div>
        ${w?"":`<div class="st-pw-subfolders-wrap">${k.join("")}</div>`}
      </div>
    `)}const y=(w,{displayTitle:S=w.name,isSubfolder:C=!1,idx:L=0,total:N=1,allowReorder:c=!1}={})=>{const u=pt(w.members.filter(P=>wt(P,n)),l);if(n&&u.length===0)return"";const f=m&&o.collapsedSections.has(w.id),E=o.batchAssignTarget?.type==="group"&&o.batchAssignTarget?.name===w.name;return`
      <div class="st-pw-folder-section ${C?"st-pw-subfolder-section":""}" data-section-id="${_(w.id)}">
        <div class="st-pw-folder-header">
          <div class="st-pw-folder-title-wrap st-pw-folder-toggle" data-section-id="${_(w.id)}">
            <i class="fa-solid fa-chevron-${f?"right":"down"} st-pw-folder-arrow"></i>
            <i class="fa-${w.isSameNameGroup?"solid fa-user-group":C?"solid fa-folder-tree":"regular fa-folder"} st-pw-folder-icon"></i>
            <span class="st-pw-folder-name" title="${_(S)}">${q(S)}</span>
            <span class="st-pw-folder-count">${w.members.length}</span>
            ${w.isSameNameGroup?'<span class="st-pw-tiny-tag st-pw-samename-tag" title="同名 User 自动聚合分组">同名</span>':""}
          </div>
          <div class="st-pw-folder-actions">
            ${o.multiSelectMode&&!f&&u.length>0?'<button type="button" class="st-pw-link-btn st-pw-multi-select-section" title="全选或取消本组所有可见人设">全选本组</button>':""}
            ${i&&o.multiSelectMode?"":i?we("分组操作："+S,`
              <button type="button" class="st-pw-open-reorder" data-order-parent="${_(C?nt(w.name).parent:"")}"><i aria-hidden="true" class="fa-solid fa-arrows-up-down"></i><span>调整分组顺序</span></button>
              <button type="button" class="st-pw-move-group-btn" data-group-name="${_(w.name)}" data-move-dir="top"><i aria-hidden="true" class="fa-solid fa-angles-up"></i><span>置顶此分组</span></button>
              <button type="button" class="st-pw-open-batch-group" data-group-name="${_(w.name)}"><i aria-hidden="true" class="fa-solid fa-user-plus"></i><span>添加成员</span></button>
              <button type="button" class="st-pw-rename-group-btn" data-group-name="${_(w.name)}"><i aria-hidden="true" class="fa-solid fa-pen"></i><span>重命名</span></button>
              <button type="button" class="st-pw-delete-group-btn st-pw-danger" data-group-name="${_(w.name)}"><i aria-hidden="true" class="fa-solid fa-trash-can"></i><span>删除分组</span></button>`):`
            ${c&&L>1?`<button type="button" class="st-pw-icon-btn st-pw-move-group-btn" data-group-name="${_(w.name)}" data-move-dir="top" title="置顶此分组"><i class="fa-solid fa-angles-up"></i></button>`:""}
            ${c&&L>0?`<button type="button" class="st-pw-icon-btn st-pw-move-group-btn" data-group-name="${_(w.name)}" data-move-dir="up" title="上移分组"><i class="fa-solid fa-arrow-up"></i></button>`:""}
            ${c&&L<N-1?`<button type="button" class="st-pw-icon-btn st-pw-move-group-btn" data-group-name="${_(w.name)}" data-move-dir="down" title="下移分组"><i class="fa-solid fa-arrow-down"></i></button>`:""}
            <button type="button" class="st-pw-icon-btn st-pw-open-batch-group" data-group-name="${_(w.name)}" title="编辑分组（可设上级大类、改名、批量增减组员）">
              <i class="fa-solid fa-user-plus"></i>
            </button>
            <button type="button" class="st-pw-icon-btn st-pw-rename-group-btn" data-group-name="${_(w.name)}" title="编辑分组名称与所属上级大类">
              <i class="fa-solid fa-pen"></i>
            </button>
            <button type="button" class="st-pw-icon-btn st-pw-delete-group-btn" data-group-name="${_(w.name)}" title="删除分组">
              <i class="fa-solid fa-trash-can"></i>
            </button>`}
          </div>
        </div>
        ${E?Ka("group",w.name,t):""}
        ${f?"":`<div class="st-pw-folder-body">${u.length?u.map(P=>Et(P,e,{currentGroupName:w.name})).join(""):`<div class="st-pw-muted-hint">组内暂无 User，${i?"在分组菜单里添加成员":"点右上角小人图标可批量勾选加入"}</div>`}</div>`}
      </div>
    `};if(d.startsWith("group:")){const w=s.find(S=>S.id===d);if(w){const S=y(w,{displayTitle:w.name,isSubfolder:!1,allowReorder:!1});S&&b.push(S)}}else if(d==="all"||d.startsWith("gparent:")){const w=Yt(s),S=d==="all"&&w.length>1;for(let C=0;C<w.length;C++){const L=w[C];if(d.startsWith("gparent:")&&d!==L.sectionId)continue;if(L.kind==="leaf"){const E=y(L.group,{displayTitle:L.group.name,isSubfolder:!1,idx:C,total:w.length,allowReorder:S});E&&b.push(E);continue}const N=L.directGroup?pt(L.directGroup.members.filter(E=>wt(E,n)),l):[],c=[],u=L.children.length>1;for(let E=0;E<L.children.length;E++){const P=L.children[E],M=y(P.group,{displayTitle:P.childName,isSubfolder:!0,idx:E,total:L.children.length,allowReorder:u});M&&c.push(M)}if(n&&N.length===0&&c.length===0)continue;const f=m&&(i||d!==L.sectionId)&&o.collapsedSections.has(L.sectionId);b.push(`
        <div class="st-pw-folder-section st-pw-parent-folder-section" data-section-id="${_(L.sectionId)}">
          <div class="st-pw-folder-header st-pw-parent-folder-header">
            <div class="st-pw-folder-title-wrap st-pw-folder-toggle" data-section-id="${_(L.sectionId)}">
              <i class="fa-solid fa-chevron-${f?"right":"down"} st-pw-folder-arrow"></i>
              <i class="fa-solid fa-folder${f?"":"-open"} st-pw-folder-icon"></i>
              <span class="st-pw-folder-name">${q(L.parentName)}</span>
              <span class="st-pw-folder-count">${L.uniqueCount}</span>
              <span class="st-pw-tiny-tag">${L.children.length}子组</span>
            </div>
            <div class="st-pw-folder-actions">
              ${i&&o.multiSelectMode?"":i?we("分组操作："+L.parentName,`
                <button type="button" class="st-pw-open-reorder"><i aria-hidden="true" class="fa-solid fa-arrows-up-down"></i><span>调整分组顺序</span></button>
                <button type="button" class="st-pw-open-reorder" data-order-parent="${_(L.parentName)}"><i aria-hidden="true" class="fa-solid fa-list-ol"></i><span>调整子组顺序</span></button>
                <button type="button" class="st-pw-move-parent-group-btn" data-parent-name="${_(L.parentName)}" data-move-dir="top"><i aria-hidden="true" class="fa-solid fa-angles-up"></i><span>置顶此大类</span></button>
                <button type="button" class="st-pw-add-subgroup-btn" data-parent-name="${_(L.parentName)}"><i aria-hidden="true" class="fa-solid fa-folder-plus"></i><span>新建子组</span></button>
                <button type="button" class="st-pw-rename-parent-group-btn" data-parent-name="${_(L.parentName)}"><i aria-hidden="true" class="fa-solid fa-pen"></i><span>编辑大类</span></button>
                <button type="button" class="st-pw-delete-parent-group-btn st-pw-danger" data-parent-name="${_(L.parentName)}"><i aria-hidden="true" class="fa-solid fa-trash-can"></i><span>删除大类</span></button>`):`
              ${S&&C>1?`<button type="button" class="st-pw-icon-btn st-pw-move-parent-group-btn" data-parent-name="${_(L.parentName)}" data-move-dir="top" title="置顶此大类"><i class="fa-solid fa-angles-up"></i></button>`:""}
              ${S&&C>0?`<button type="button" class="st-pw-icon-btn st-pw-move-parent-group-btn" data-parent-name="${_(L.parentName)}" data-move-dir="up" title="上移大类"><i class="fa-solid fa-arrow-up"></i></button>`:""}
              ${S&&C<w.length-1?`<button type="button" class="st-pw-icon-btn st-pw-move-parent-group-btn" data-parent-name="${_(L.parentName)}" data-move-dir="down" title="下移大类"><i class="fa-solid fa-arrow-down"></i></button>`:""}
              <button type="button" class="st-pw-icon-btn st-pw-add-subgroup-btn" data-parent-name="${_(L.parentName)}" title="在「${_(L.parentName)}」下新建子分组">
                <i class="fa-solid fa-folder-plus"></i>
              </button>
              <button type="button" class="st-pw-icon-btn st-pw-rename-parent-group-btn" data-parent-name="${_(L.parentName)}" title="编辑大类「${_(L.parentName)}」（改名 / 批量勾选已有分组并入或移出）">
                <i class="fa-solid fa-pen"></i>
              </button>
              <button type="button" class="st-pw-icon-btn st-pw-delete-parent-group-btn" data-parent-name="${_(L.parentName)}" title="删除大类「${_(L.parentName)}」及其子分组">
                <i class="fa-solid fa-trash-can"></i>
              </button>`}
            </div>
          </div>
          ${f?"":`
                ${N.length>0?`<div class="st-pw-folder-body">${N.map(E=>Et(E,e,{currentGroupName:L.parentName})).join("")}</div>`:""}
                <div class="st-pw-subfolders-wrap">${c.join("")}</div>
              `}
        </div>
      `)}}if(d==="all"||d==="ungrouped"){const w=pt(r.filter(S=>wt(S,n)),l);if(a.length===0&&s.length===0)return w.length?`<div class="st-pw-flat-list-body">${w.map(S=>Et(S,e)).join("")}</div>`:'<div class="st-pw-empty-state">无匹配人设</div>';if(w.length>0||d==="ungrouped"){const S=o.collapsedSections.has("ungrouped");b.push(`
        <div class="st-pw-folder-section" data-section-id="ungrouped">
          <div class="st-pw-folder-header">
            <div class="st-pw-folder-title-wrap st-pw-folder-toggle" data-section-id="ungrouped">
              <i class="fa-solid fa-chevron-${S?"right":"down"} st-pw-folder-arrow"></i>
              <span class="st-pw-folder-name st-pw-muted">未分组</span>
              <span class="st-pw-folder-count">${w.length}</span>
            </div>
            ${o.multiSelectMode&&!S&&w.length>0?'<div class="st-pw-folder-actions"><button type="button" class="st-pw-link-btn st-pw-multi-select-section" title="一键全选未分组人设">全选本组</button></div>':""}
          </div>
          ${S?"":`<div class="st-pw-folder-body">${w.map(C=>Et(C,e)).join("")}</div>`}
        </div>
      `)}}return b.length?b.join(""):'<div class="st-pw-empty-state">无匹配人设</div>'}function It({forceRight:t=!1}={}){const e=Z(),a=document.querySelector("#PersonaManagement .persona_management_left_column"),s=document.querySelector("#st_pw_inline_left_panel"),r=document.querySelector("#st_pw_native_persona_helper");if(!e.enhanceNativePersonaPanel){Ae(a),s?.remove(),r?.remove();return}const n=st(),i=n.find(T=>T.isActive)||null,l=Je(),d=Qt(),p=Ct()?.name||"",{characterGroups:m,customGroups:b,ungroupedMembers:h,sameNameBuckets:A}=Zt(n);if(o.activeFilter.startsWith("char:")&&!m.some(T=>T.id===o.activeFilter)&&(o.activeFilter="all"),o.activeFilter.startsWith("group:")&&!b.some(T=>T.id===o.activeFilter)&&(o.activeFilter="all"),o.activeFilter.startsWith("gparent:")){const T=o.activeFilter.slice(8);b.some(V=>nt(V.name).parent===T)||(o.activeFilter="all")}const g=i||n.find(T=>T.avatarId===o.selectedAvatarId)||n[0]||null;g&&!o.selectedAvatarId&&(o.selectedAvatarId=g.avatarId);const k=document.querySelector("#PersonaManagement"),v=document.querySelector("#PersonaManagement .persona_management_right_column");if(a){let T=s;if(T||(T=document.createElement("div"),T.id="st_pw_inline_left_panel",T.className="st-pw-inline-left-panel",a.insertBefore(T,a.firstChild)),Wt(T),!(!t&&document.activeElement&&T.contains(document.activeElement)&&document.activeElement.tagName==="SELECT"))if(o.useRawNativeLeftList){Ae(a);const V=`
          <div class="st-pw-raw-mode-bar">
            <span class="st-pw-muted">当前为原生平铺列表</span>
            <button type="button" class="menu_button st-pw-mini-btn st-pw-toggle-raw-list-btn">
              <i class="fa-solid fa-folder-tree"></i> 切回分组接管视图
            </button>
          </div>
        `;(T.childElementCount===0||o.lastLeftRenderedHtml!==V)&&(o.lastLeftRenderedHtml=V,T.innerHTML=V,T.querySelector(".st-pw-toggle-raw-list-btn")?.addEventListener("click",()=>{o.useRawNativeLeftList=!1,It({forceRight:!0})}))}else{Xe(a);const V=o.searchQuery.trim().toLowerCase(),R=document.activeElement&&document.activeElement.id==="st_pw_inline_search_input",G=R?document.activeElement.selectionStart:null,rt=`
          ${Ya({mode:"inline",searchId:"st_pw_inline_search_input",charSelectId:"st_pw_inline_char_group_select",hostChars:d,currentCharName:p,settings:e,sameNameBuckets:A})}

          ${za(n,m,b,h)}
          ${Ba(e,d,p,l)}

          <div class="st-pw-persona-list st-pw-inline-persona-list is-view-${_(e.viewMode||"standard")}">
            ${ts(n,g?.avatarId,m,b,h,V)}
          </div>
        `;if(T.childElementCount===0||rt!==o.lastLeftRenderedHtml){const ft=T.querySelector(".st-pw-inline-persona-list"),et=ft?ft.scrollTop:o.savedInlineListScrollTop,x=k?k.scrollTop:0,H=a?a.scrollTop:0,Y=T.offsetHeight;if(Y>0&&(T.style.minHeight=`${Y}px`),o.lastLeftRenderedHtml=rt,T.innerHTML=rt,R){const ot=T.querySelector("#st_pw_inline_search_input");ot&&(ot.focus({preventScroll:!0}),typeof G=="number"&&ot.setSelectionRange(G,G))}const z=T.querySelector("#st_pw_inline_search_input");let at=!1;z?.addEventListener("compositionstart",()=>{at=!0}),z?.addEventListener("compositionend",ot=>{at=!1,o.searchQuery=ot.target.value,o.savedInlineListScrollTop=0,It()}),z?.addEventListener("input",ot=>{o.searchQuery=ot.target.value,!(at||ot.isComposing)&&(o.savedInlineListScrollTop=0,It())}),T.querySelector(".st-pw-inline-create-btn")?.addEventListener("click",()=>{document.querySelector("#create_dummy_persona")?.click()}),T.querySelector(".st-pw-inline-upload-btn")?.addEventListener("click",async()=>{await aa({targetAvatarId:""})}),T.querySelector(".st-pw-toggle-raw-list-btn")?.addEventListener("click",async()=>{o.useRawNativeLeftList=!0,It({forceRight:!0});try{await o.hostPersonasModule?.getUserAvatars?.(!0,bt())}catch{}}),ca(T,g,n),T.querySelectorAll(".st-pw-persona-item").forEach(ot=>{ot.addEventListener("click",async dt=>{if(o.multiSelectMode||dt.target.closest(".st-pw-fav-btn")||dt.target.closest(".st-pw-use-persona-btn"))return;const vt=ot.getAttribute("data-avatar-id");vt&&(o.selectedAvatarId=vt,o.expandedTraitIdx=null,await be(vt),B())})});const ct=T.querySelector(".st-pw-inline-persona-list");ct&&(ct.scrollTop=et,ct.addEventListener("scroll",()=>{o.savedInlineListScrollTop=ct.scrollTop},{passive:!0})),a&&(a.scrollTop=H),k&&(k.scrollTop=x),requestAnimationFrame(()=>{T.style.minHeight="",ct&&Math.abs(ct.scrollTop-et)>2&&(ct.scrollTop=et),k&&Math.abs(k.scrollTop-x)>2&&(k.scrollTop=x)})}}}const $=document.querySelector("#persona_controls")||document.querySelector("#persona_description_lorebook")||document.querySelector("#persona_description");if(!$||!g)return;let y=r;if(y||(y=document.createElement("div"),y.id="st_pw_native_persona_helper",y.className="st-pw-inline-right-workbench"),y.className="st-pw-inline-right-workbench",$.id==="persona_description"?y.nextElementSibling!==$&&$.insertAdjacentElement("beforebegin",y):y.previousElementSibling!==$&&$.insertAdjacentElement("afterend",y),!t&&document.activeElement&&y.contains(document.activeElement)&&(document.activeElement.tagName==="INPUT"||document.activeElement.tagName==="TEXTAREA"||document.activeElement.tagName==="SELECT")&&document.activeElement.type!=="checkbox")return;const w=g.meta,S=g.lorebook||"",C=p&&w.boundCharacters.some(T=>T.toLowerCase()===p.toLowerCase()),L=d.filter(T=>!w.boundCharacters.some(V=>V.toLowerCase()===T.name.toLowerCase())),N=Ot("right:binding"),c=Ot("right:worldbooks"),u=Ot("right:traits"),f=w.extraWorldbooks.filter(T=>T.enabled).length,E=w.traits.filter(T=>T.enabled).length,P=it(w),M=`${P.length===0?"未分组":P.length===1?`组:${P[0]}`:`${P.length}组:${P[0]}+`} · 绑${w.boundCharacters.length}卡`,U=`
    <!-- 0. 使用足迹统计（聊过几个角色卡 · 几个聊天档 · 聊了多久） -->
    ${Ja(g)}

    <!-- 1. 分组、标签与角色分组绑定 -->
    <div class="st-pw-block ${N?"is-block-collapsed":""}">
      <div class="st-pw-block-header">
        ${Pt("right:binding","分组与绑定角色卡",M)}
        <div class="st-pw-inline-header-btns">
          ${!N&&p&&!C?`<button type="button" id="st_pw_bind_current_char_btn" class="menu_button st-pw-mini-btn" data-char="${_(p)}">+ 绑到当前角色「${q(p)}」</button>`:""}
          <button type="button" class="menu_button st-pw-mini-btn st-pw-preview-active-prompt-btn">生效预览</button>
          <button type="button" class="menu_button st-pw-mini-btn st-pw-native-wardrobe-btn" title="打开独立双栏大窗口">独立窗口</button>
        </div>
      </div>

      ${N?"":`
            <div class="st-pw-detail-meta-inputs">
              <input type="text" id="st_pw_detail_tags" class="text_pole" placeholder="标签 (逗号分隔)" value="${_(w.tags.join(", "))}" />
            </div>

            ${ia(g,e)}

            ${Qa(g,L,p)}
          `}
    </div>

    <!-- 1.5 变体克隆 & 状态快照预设 -->
    ${Za(g)}

    <!-- 2. 世界书绑定（主世界书 + 附加世界书） -->
    <div class="st-pw-block ${c?"is-block-collapsed":""}">
      <div class="st-pw-block-header">
        ${Pt("right:worldbooks","世界书绑定",`${S?`主:${S}`:"未绑主书"}${f?` · +${f}书`:""}`)}
      </div>
      ${c?"":`
            <div class="st-pw-wb-bind-row">
              <span class="st-pw-field-label">主世界书</span>
              <select id="st_pw_primary_book_select" class="text_pole st-pw-flex-select">
                <option value="">— 未绑定 —</option>
                ${l.map(T=>`<option value="${_(T)}" ${S===T?"selected":""}>${q(T)}</option>`).join("")}
              </select>
              <button type="button" class="menu_button st-pw-mini-btn st-pw-act-popup-book" data-book="${_(S)}" ${S?"":"disabled"}>
                查看条目
              </button>
              <button type="button" class="menu_button st-pw-mini-btn st-pw-act-jump-book" data-book="${_(S)}" ${S?"":"disabled"}>
                跳转编辑器
              </button>
            </div>

            <div class="st-pw-wb-bind-row">
              <span class="st-pw-field-label">附加书</span>
              <select id="st_pw_add_extra_book_select" class="text_pole st-pw-flex-select">
                <option value="">添加额外关联世界书…</option>
                ${l.filter(T=>T!==S&&!w.extraWorldbooks.some(V=>V.name===T)).map(T=>`<option value="${_(T)}">${q(T)}</option>`).join("")}
              </select>
              <button type="button" id="st_pw_add_extra_book_btn" class="menu_button st-pw-mini-btn">添加</button>
            </div>

            ${w.extraWorldbooks.length>0?`
                  <div class="st-pw-compact-rows">
                    ${w.extraWorldbooks.map((T,V)=>`
                          <div class="st-pw-compact-row ${T.enabled?"":"is-disabled"}" data-idx="${V}">
                            <input type="checkbox" class="st-pw-toggle-extra-book" data-idx="${V}" ${T.enabled?"checked":""} />
                            <span class="st-pw-row-main-text">${q(T.name)}</span>
                            <button type="button" class="menu_button st-pw-mini-btn st-pw-act-popup-book" data-book="${_(T.name)}">条目</button>
                            <button type="button" class="menu_button st-pw-mini-btn st-pw-act-jump-book" data-book="${_(T.name)}">跳转</button>
                            <button type="button" class="st-pw-icon-btn st-pw-remove-extra-book" data-idx="${V}" title="移除"><i class="fa-solid fa-xmark"></i></button>
                          </div>
                        `).join("")}
                  </div>
                `:""}
          `}
    </div>

    <!-- 3. 随身设定 & 私密备注 -->
    <div class="st-pw-block ${u?"is-block-collapsed":""}">
      <div class="st-pw-block-header">
        ${Pt("right:traits",`随身设定 (${E}/${w.traits.length})`,`${E}/${w.traits.length} 启用${w.note?" · 有备注":""}`)}
        ${u?"":'<button type="button" id="st_pw_add_trait_btn" class="menu_button st-pw-mini-btn">+ 添加设定</button>'}
      </div>
      ${u?"":`
            ${w.traits.length===0?'<div class="st-pw-muted-hint">可添加随该 User 独立开关的补充设定片段（支持常驻或关键词触发）。</div>':`
                  <div class="st-pw-compact-rows">
                    ${w.traits.map((T,V)=>{const R=o.expandedTraitIdx===V,G=T.triggerMode==="keyword";return`
                          <div class="st-pw-trait-row ${T.enabled?"":"is-disabled"}" data-idx="${V}">
                            <div class="st-pw-compact-row">
                              <input type="checkbox" class="st-pw-trait-enable" data-idx="${V}" ${T.enabled?"checked":""} />
                              <button type="button" class="st-pw-mode-tag ${G?"is-keyword":"is-constant"} st-pw-trait-toggle-mode" data-idx="${V}" title="点击切换常驻 / 关键词">
                                <span class="st-pw-dot"></span>${G?"关键词":"常驻"}
                              </button>
                              <span class="st-pw-row-main-text st-pw-trait-expand" data-idx="${V}">
                                ${q(T.title||`设定 #${V+1}`)}
                                ${G&&T.keywords?`<small class="st-pw-muted"> (${q(T.keywords)})</small>`:""}
                              </span>
                              <button type="button" class="st-pw-icon-btn st-pw-trait-expand" data-idx="${V}">
                                <i class="fa-solid fa-chevron-${R?"up":"down"}"></i>
                              </button>
                              <button type="button" class="st-pw-icon-btn st-pw-trait-delete" data-idx="${V}" title="删除">
                                <i class="fa-solid fa-xmark"></i>
                              </button>
                            </div>
                            ${R?`
                                  <div class="st-pw-trait-editor">
                                    <div class="st-pw-form-grid">
                                      <input type="text" class="text_pole st-pw-trait-title" data-idx="${V}" placeholder="标题" value="${_(T.title)}" />
                                      <input type="text" class="text_pole st-pw-trait-keywords" data-idx="${V}" placeholder="触发关键词（逗号分隔，仅关键词模式生效）" value="${_(T.keywords||"")}" />
                                    </div>
                                    <textarea class="text_pole st-pw-trait-content" data-idx="${V}" rows="4" placeholder="设定内容…">${q(T.content||"")}</textarea>
                                  </div>
                                `:""}
                          </div>
                        `}).join("")}
                  </div>
                `}
            <div class="st-pw-inline-note-row">
              <input type="text" id="st_pw_private_note" class="text_pole" placeholder="私密备注（仅自己可见，不发给 AI）…" value="${_(w.note)}" />
            </div>
          `}
    </div>
  `;if(y.childElementCount>0&&U===o.lastRightRenderedHtml)return;const W=k?k.scrollTop:0,X=v?v.scrollTop:0,O=y.offsetHeight;O>0&&(y.style.minHeight=`${O}px`),o.lastRightRenderedHtml=U,y.innerHTML=U,Wt(y),y.querySelector(".st-pw-native-wardrobe-btn")?.addEventListener("click",()=>{xe(g.avatarId)}),ca(y,g,n),v&&(v.scrollTop=X),k&&(k.scrollTop=W),requestAnimationFrame(()=>{y.style.minHeight="",k&&Math.abs(k.scrollTop-W)>2&&(k.scrollTop=W)})}function B(){Se();const t=st().find(r=>r.isActive),e=document.querySelector("#st_pw_drawer_active_user"),a=document.querySelector("#st_pw_drawer_primary_book"),s=document.querySelector("#st_pw_drawer_extra_summary");if(e){const r=t?it(t.meta):[];e.textContent=t?`${t.name}${r.length?` (${r.join(" / ")})`:""}`:"未检测到"}if(a&&(a.textContent=t?.lorebook||"未绑定"),s){const r=t?t.meta.extraWorldbooks.filter(i=>i.enabled).length:0,n=t?t.meta.traits.filter(i=>i.enabled).length:0;s.textContent=`${r} 附加书 · ${n} 随身设定`}It(),_t()}function Zs(t,{isBoundToChar:e=!1,isHighlighted:a=!1,showUnlinkBtn:s=!1,selectedAvatarId:r=""}={}){const n=t.meta.extraWorldbooks.filter(h=>h.enabled).length,i=t.meta.traits.filter(h=>h.enabled).length,l=Array.isArray(t.meta.presets)?t.meta.presets:[],d=At(t.avatarId),p=d.charCount>0||d.chatCount>0||d.durationMs>0,m=Rt(t.avatarId),b=r&&r===t.avatarId;return`
    <div class="st-pw-persona-item st-pw-picker-card ${b?"is-selected":""} ${t.isActive?"is-active-user":""}" data-avatar-id="${_(t.avatarId)}">
      <img class="st-pw-item-avatar b-loaded loaded" src="${_(t.avatarUrl)}" data-real-src="${_(t.avatarUrl)}" data-no-lazy="1" data-loaded="true" data-avatar-id="${_(t.avatarId)}" data-fallback-src="${_(m)}" decoding="async" alt="" />
      <div class="st-pw-item-main">
        <div class="st-pw-item-title-line">
          <span class="st-pw-item-name">${q(t.name)}</span>
          ${Ca(t.meta)}
          ${a?'<span class="st-pw-tiny-tag st-pw-used-tag" title="本聊天档内曾使用过此 User">本档曾用</span>':""}
          ${t.isActive?'<span class="st-pw-tiny-tag">当前</span>':""}
        </div>
        <div class="st-pw-item-sub-line">
          ${t.lorebook?`<span class="st-pw-item-book">${q(t.lorebook)}</span>`:'<span class="st-pw-muted">未绑书</span>'}
          ${n?`<span>+${n}书</span>`:""}
          ${i?`<span>· ${i}设定</span>`:""}
          ${p?`<span class="st-pw-usage-badge">· ${d.charCount}角/${d.chatCount}档/${He(d.durationMs)}</span>`:""}
          ${t.meta.note?`<span class="st-pw-muted">· ${q(t.meta.note)}</span>`:""}
        </div>
        ${l.length>0?`
              <div class="st-pw-picker-preset-row">
                ${l.map(h=>`
                      <button type="button" class="st-pw-picker-preset-pill ${t.meta.activePresetId===h.id?"is-active-preset":""}" data-avatar-id="${_(t.avatarId)}" data-preset-id="${_(h.id)}" title="选用此 User 并立即切换至状态快照「${_(h.name)}」">
                        <i class="fa-solid fa-bolt"></i> ${q(h.name)}
                      </button>
                    `).join("")}
              </div>
            `:""}
      </div>
      <div class="st-pw-item-actions">
        <button type="button" class="st-pw-fav-btn ${t.meta.favorite?"is-fav":""}" data-avatar-id="${_(t.avatarId)}" title="收藏">
          <i class="fa-${t.meta.favorite?"solid":"regular"} fa-star"></i>
        </button>
        ${s&&e?`
              <button type="button" class="st-pw-icon-btn st-pw-picker-unlink-one" data-avatar-id="${_(t.avatarId)}" title="从当前角色移出此绑定">
                <i class="fa-solid fa-link-slash"></i>
              </button>
            `:""}
        <button type="button" class="menu_button st-pw-mini-btn ${b?"st-pw-primary-btn":""} st-pw-picker-choose-btn" data-avatar-id="${_(t.avatarId)}">
          ${b?"✓ 已选":"选用"}
        </button>
      </div>
    </div>
  `}function da(t,{title:e="选择本次聊天 User 人设",subtitle:a="",currentChar:s=null,connectedIds:r=[],highlightedIds:n=new Set,selectedAvatarId:i="",compactEmbed:l=!1,hasRemoveAllBtn:d=!1,onSelect:p=null,onKeepCurrent:m=null,onRemoveAll:b=null,onOpenWardrobe:h=null}={}){if(!t)return;const A=Z(),g=String(s?.name||"").trim();let k="",v=!1,$=new Set(o.collapsedSections);const y=L=>{const N=new Set(r.filter(Boolean));if(g){const c=g.toLowerCase();for(const u of L)u.meta.boundCharacters.some(f=>f.toLowerCase()===c)&&N.add(u.avatarId)}return N},w=st();let S=y(w).size>0?"char_bound":"all";function C(){const L=st(),N=L.find(x=>x.isActive)||null,c=y(L),{customGroups:u}=Zt(L),f=A.sortBy||"default",E=A.viewMode||"standard",P=k.trim().toLowerCase(),M=Yt(u);S==="char_bound"&&c.size===0&&(S="all"),S.startsWith("group:")&&!u.some(x=>x.id===S)&&(S=c.size>0?"char_bound":"all"),S.startsWith("gparent:")&&!M.some(x=>x.kind==="parent"&&x.sectionId===S)&&(S=c.size>0?"char_bound":"all");const U=L.filter(x=>x.meta.favorite).length,W=L.filter(x=>{const H=At(x.avatarId);return H.chatCount>0||H.durationMs>0}).length,X=document.activeElement&&t.contains(document.activeElement)&&document.activeElement.classList.contains("st-pw-picker-search"),O=X?document.activeElement.selectionStart:null,T=t.querySelector(".st-pw-picker-list"),V=T?T.scrollTop:0;let R="";const G=x=>Zs(x,{isBoundToChar:c.has(x.avatarId),isHighlighted:n.has(x.avatarId),showUnlinkBtn:!!g,selectedAvatarId:i});if(S==="char_bound"){const x=pt(L.filter(H=>c.has(H.avatarId)&&wt(H,P)),f);R=x.length?`<div class="st-pw-flat-list-body">${x.map(G).join("")}</div>`:'<div class="st-pw-empty-state">无匹配的绑定人设，可切换上方「全部」或分组标签选用其他 User</div>'}else if(S==="fav"){const x=pt(L.filter(H=>H.meta.favorite&&wt(H,P)),f);R=x.length?`<div class="st-pw-flat-list-body">${x.map(G).join("")}</div>`:'<div class="st-pw-empty-state">暂无收藏的 User</div>'}else if(S==="chatted"){const x=pt(L.filter(H=>{const Y=At(H.avatarId);return(Y.chatCount>0||Y.durationMs>0)&&wt(H,P)}),f);R=x.length?`<div class="st-pw-flat-list-body">${x.map(G).join("")}</div>`:'<div class="st-pw-empty-state">暂无有聊天记录的 User</div>'}else if(S.startsWith("gparent:")){const x=S.slice(8),H=pt(L.filter(Y=>it(Y.meta).some(z=>nt(z).parent===x)&&wt(Y,P)),f);R=H.length?`<div class="st-pw-flat-list-body">${H.map(G).join("")}</div>`:'<div class="st-pw-empty-state">该大类下无匹配 User</div>'}else if(S.startsWith("group:")){const x=u.find(Y=>Y.id===S),H=pt((x?x.members:[]).filter(Y=>wt(Y,P)),f);R=H.length?`<div class="st-pw-flat-list-body">${H.map(G).join("")}</div>`:'<div class="st-pw-empty-state">该分组下无匹配 User</div>'}else if(!P&&u.length>0){const x=[];if(c.size>0&&g){const z=`picker_char:${g}`,at=$.has(z),ct=pt(L.filter(ot=>c.has(ot.avatarId)),f);x.push(`
            <div class="st-pw-folder-section" data-section-id="${_(z)}">
              <div class="st-pw-folder-header">
                <div class="st-pw-folder-title-wrap st-pw-picker-folder-toggle" data-section-id="${_(z)}">
                  <i class="fa-solid fa-chevron-${at?"right":"down"} st-pw-folder-arrow"></i>
                  <i class="fa-solid fa-user-tag st-pw-folder-icon"></i>
                  <span class="st-pw-folder-name">${q(g)}（当前角色绑定）</span>
                  <span class="st-pw-folder-count">${ct.length}</span>
                </div>
              </div>
              ${at?"":`<div class="st-pw-folder-body">${ct.map(G).join("")}</div>`}
            </div>
          `)}for(const z of M)if(z.kind==="leaf"){const at=z.group,ct=$.has(at.id),ot=pt(at.members,f);if(ot.length===0)continue;x.push(`
              <div class="st-pw-folder-section" data-section-id="${_(at.id)}">
                <div class="st-pw-folder-header">
                  <div class="st-pw-folder-title-wrap st-pw-picker-folder-toggle" data-section-id="${_(at.id)}">
                    <i class="fa-solid fa-chevron-${ct?"right":"down"} st-pw-folder-arrow"></i>
                    <i class="fa-${at.isSameNameGroup?"solid fa-user-group":"regular fa-folder"} st-pw-folder-icon"></i>
                    <span class="st-pw-folder-name">${q(at.name)}</span>
                    <span class="st-pw-folder-count">${ot.length}</span>
                    ${at.isSameNameGroup?'<span class="st-pw-tiny-tag st-pw-samename-tag">同名</span>':""}
                  </div>
                </div>
                ${ct?"":`<div class="st-pw-folder-body">${ot.map(G).join("")}</div>`}
              </div>
            `)}else{if(z.uniqueCount===0)continue;const at=$.has(z.sectionId),ct=z.directGroup?pt(z.directGroup.members,f):[],ot=z.children.map(dt=>{const vt=pt(dt.group.members,f);if(vt.length===0)return"";const Gt=$.has(dt.group.id);return`
                  <div class="st-pw-folder-section st-pw-subfolder-section" data-section-id="${_(dt.group.id)}">
                    <div class="st-pw-folder-header">
                      <div class="st-pw-folder-title-wrap st-pw-picker-folder-toggle" data-section-id="${_(dt.group.id)}">
                        <i class="fa-solid fa-chevron-${Gt?"right":"down"} st-pw-folder-arrow"></i>
                        <i class="fa-solid fa-folder-tree st-pw-folder-icon"></i>
                        <span class="st-pw-folder-name">${q(dt.childName)}</span>
                        <span class="st-pw-folder-count">${vt.length}</span>
                      </div>
                    </div>
                    ${Gt?"":`<div class="st-pw-folder-body">${vt.map(G).join("")}</div>`}
                  </div>
                `}).filter(Boolean).join("");x.push(`
              <div class="st-pw-folder-section st-pw-parent-folder-section" data-section-id="${_(z.sectionId)}">
                <div class="st-pw-folder-header st-pw-parent-folder-header">
                  <div class="st-pw-folder-title-wrap st-pw-picker-folder-toggle" data-section-id="${_(z.sectionId)}">
                    <i class="fa-solid fa-chevron-${at?"right":"down"} st-pw-folder-arrow"></i>
                    <i class="fa-solid fa-folder${at?"":"-open"} st-pw-folder-icon"></i>
                    <span class="st-pw-folder-name">${q(z.parentName)}</span>
                    <span class="st-pw-folder-count">${z.uniqueCount}</span>
                    <span class="st-pw-tiny-tag">${z.children.length}子组</span>
                  </div>
                </div>
                ${at?"":`
                      ${ct.length?`<div class="st-pw-folder-body">${ct.map(G).join("")}</div>`:""}
                      <div class="st-pw-subfolders-wrap">${ot}</div>
                    `}
              </div>
            `)}const H=new Set(u.flatMap(z=>z.members.map(at=>at.avatarId))),Y=pt(L.filter(z=>!H.has(z.avatarId)&&!c.has(z.avatarId)),f);if(Y.length>0){const z=$.has("picker_ungrouped");x.push(`
            <div class="st-pw-folder-section" data-section-id="picker_ungrouped">
              <div class="st-pw-folder-header">
                <div class="st-pw-folder-title-wrap st-pw-picker-folder-toggle" data-section-id="picker_ungrouped">
                  <i class="fa-solid fa-chevron-${z?"right":"down"} st-pw-folder-arrow"></i>
                  <span class="st-pw-folder-name st-pw-muted">其他未分组</span>
                  <span class="st-pw-folder-count">${Y.length}</span>
                </div>
              </div>
              ${z?"":`<div class="st-pw-folder-body">${Y.map(G).join("")}</div>`}
            </div>
          `)}R=x.length?x.join(""):'<div class="st-pw-empty-state">暂无人设</div>'}else{const x=pt(L.filter(H=>wt(H,P)),f);R=x.length?`<div class="st-pw-flat-list-body">${x.map(G).join("")}</div>`:'<div class="st-pw-empty-state">无匹配人设</div>'}if(t.innerHTML=`
      <div class="st-pw-picker-wrap ${l?"is-compact-embed":""}">
        ${l?"":`
              <div class="st-pw-picker-header">
                <div class="st-pw-picker-title-group">
                  ${s?.avatarUrl?`<img class="st-pw-picker-char-avatar" src="${_(s.avatarUrl)}" alt="" onerror="this.style.display='none'" />`:'<i class="fa-solid fa-masks-theater st-pw-picker-icon"></i>'}
                  <div class="st-pw-picker-titles">
                    <div class="st-pw-picker-main-title">${q(e)}</div>
                    <div class="st-pw-picker-sub-title">
                      ${a?`${q(a)} · `:""}当前使用：<strong>${q(N?.name||"无")}</strong>
                    </div>
                  </div>
                </div>
              </div>
            `}

        <div class="st-pw-picker-toolbar">
          <input type="text" class="text_pole st-pw-picker-search st-pw-themed-search" placeholder="搜索 User、分组、标签、世界书…" value="${_(k)}" autocomplete="off" />
          <select class="text_pole st-pw-sort-select st-pw-picker-sort" title="排序方式">
            <option value="default" ${f==="default"?"selected":""}>排序：默认</option>
            <option value="recent" ${f==="recent"?"selected":""}>排序：最近使用</option>
            <option value="duration" ${f==="duration"?"selected":""}>排序：聊天时长</option>
            <option value="chats" ${f==="chats"?"selected":""}>排序：聊天档数</option>
            <option value="fav" ${f==="fav"?"selected":""}>排序：收藏优先</option>
            <option value="name" ${f==="name"?"selected":""}>排序：名称 A-Z</option>
          </select>
          <div class="st-pw-view-seg" role="group" aria-label="视图切换">
            <button type="button" class="st-pw-view-seg-btn ${E==="standard"?"active":""}" data-view-mode="standard" title="标准双行视图"><i class="fa-solid fa-bars"></i></button>
            <button type="button" class="st-pw-view-seg-btn ${E==="compact"?"active":""}" data-view-mode="compact" title="紧凑单行视图"><i class="fa-solid fa-grip-lines"></i></button>
            <button type="button" class="st-pw-view-seg-btn ${E==="grid"?"active":""}" data-view-mode="grid" title="头像宫格视图"><i class="fa-solid fa-border-all"></i></button>
          </div>
        </div>

        <div class="st-pw-group-tabs st-pw-picker-tabs">
          ${c.size>0?`
                <button type="button" class="st-pw-filter-pill ${S==="char_bound"?"active":""}" data-picker-tab="char_bound">
                  <i class="fa-solid fa-star"></i> 当前角色绑定 (${c.size})
                </button>
              `:""}
          <button type="button" class="st-pw-filter-pill ${S==="all"?"active":""}" data-picker-tab="all">
            全部 (${L.length})
          </button>
          ${W>0?`<button type="button" class="st-pw-filter-pill ${S==="chatted"?"active":""}" data-picker-tab="chatted">已聊过 (${W})</button>`:""}
          ${U>0?`<button type="button" class="st-pw-filter-pill ${S==="fav"?"active":""}" data-picker-tab="fav">收藏 (${U})</button>`:""}
          ${M.length<=3&&u.length<=4?M.map(x=>x.kind==="parent"?`
                        <button type="button" class="st-pw-filter-pill ${S===x.sectionId?"active":""}" data-picker-tab="${_(x.sectionId)}">
                          <i class="fa-solid fa-folder-open"></i> ${q(x.parentName)} (${x.uniqueCount})
                        </button>
                      `:`
                        <button type="button" class="st-pw-filter-pill ${S===x.group.id?"active":""}" data-picker-tab="${_(x.group.id)}">
                          ${q(x.group.name)} (${x.group.members.length})
                        </button>
                      `).join(""):`
                <select class="text_pole st-pw-char-filter-select st-pw-picker-group-select ${S.startsWith("group:")||S.startsWith("gparent:")?"is-active-select":""}">
                  <option value="all">按分组筛选 (${u.length})…</option>
                  ${M.map(x=>{if(x.kind==="leaf")return`<option value="${_(x.group.id)}" ${S===x.group.id?"selected":""}>📁 ${q(x.group.name)} (${x.group.members.length})</option>`;const H=`<option value="${_(x.sectionId)}" ${S===x.sectionId?"selected":""}>📁 ${q(x.parentName)} · 全部 (${x.uniqueCount})</option>`,Y=x.children.map(z=>`<option value="${_(z.group.id)}" ${S===z.group.id?"selected":""}>　├ 📂 ${q(z.childName)} (${z.group.members.length})</option>`).join("");return H+Y}).join("")}
                </select>
              `}
        </div>

        <div class="st-pw-persona-list st-pw-picker-list is-view-${_(E)}">
          ${R}
        </div>

        <div class="st-pw-picker-footer">
          <div class="st-pw-picker-footer-left">
            ${g?`
                  <label class="st-pw-picker-bind-chk" title="勾选后，若从「全部」或其他分组选用了尚未绑定此角色的 User，会自动将其加入「${_(g)}」的角色组">
                    <input type="checkbox" class="st-pw-picker-auto-bind" ${v?"checked":""} />
                    <span>顺便绑到「${q(g)}」</span>
                  </label>
                `:""}
          </div>
          ${l?"":`
                <div class="st-pw-picker-footer-btns">
                  ${d&&c.size>0?'<button type="button" class="menu_button st-pw-mini-btn st-pw-picker-remove-all-btn">清空此卡绑定</button>':""}
                  <button type="button" class="menu_button st-pw-mini-btn st-pw-picker-open-wardrobe-btn">
                    <i class="fa-solid fa-id-card-clip"></i> 打开人设管理
                  </button>
                  <button type="button" class="menu_button st-pw-mini-btn st-pw-primary-btn st-pw-picker-keep-btn">
                    保持当前 (${q(N?.name||"不切换")})
                  </button>
                </div>
              `}
        </div>
      </div>
    `,Wt(t),X){const x=t.querySelector(".st-pw-picker-search");x&&(x.focus({preventScroll:!0}),typeof O=="number"&&x.setSelectionRange(O,O))}const rt=t.querySelector(".st-pw-picker-list");rt&&V>0&&(rt.scrollTop=V);const ft=t.querySelector(".st-pw-picker-search");ft?.addEventListener("keydown",x=>{x.key==="Enter"&&(x.preventDefault(),x.stopPropagation())});let et=!1;ft?.addEventListener("compositionstart",()=>{et=!0}),ft?.addEventListener("compositionend",x=>{et=!1,k=x.target.value,C()}),ft?.addEventListener("input",x=>{k=x.target.value,!(et||x.isComposing)&&C()}),t.querySelector(".st-pw-picker-sort")?.addEventListener("change",x=>{A.sortBy=x.target.value||"default",x.target.blur?.(),D(),F(),C()}),t.querySelectorAll(".st-pw-view-seg-btn[data-view-mode]").forEach(x=>{x.addEventListener("click",H=>{H.stopPropagation(),A.viewMode=x.getAttribute("data-view-mode")||"standard",D(),F(),C()})}),t.querySelectorAll("[data-picker-tab]").forEach(x=>{x.addEventListener("click",H=>{H.stopPropagation(),S=x.getAttribute("data-picker-tab")||"all",C()})}),t.querySelector(".st-pw-picker-group-select")?.addEventListener("change",x=>{S=x.target.value||"all",x.target.blur?.(),C()}),t.querySelectorAll(".st-pw-picker-folder-toggle").forEach(x=>{x.addEventListener("click",H=>{H.stopPropagation();const Y=x.getAttribute("data-section-id");Y&&($.has(Y)?$.delete(Y):$.add(Y),C())})}),t.querySelector(".st-pw-picker-auto-bind")?.addEventListener("change",x=>{v=!!x.target.checked}),t.querySelectorAll(".st-pw-fav-btn").forEach(x=>{x.addEventListener("click",H=>{H.stopPropagation();const Y=x.getAttribute("data-avatar-id");if(!Y)return;const z=lt(Y);z.favorite=!z.favorite,D(),F(),C()})}),t.querySelectorAll(".st-pw-picker-unlink-one").forEach(x=>{x.addEventListener("click",async H=>{H.stopPropagation();const Y=x.getAttribute("data-avatar-id");!Y||!g||(await Xt(Y,g),C())})}),t.querySelectorAll(".st-pw-picker-preset-pill").forEach(x=>{x.addEventListener("click",async H=>{H.stopPropagation();const Y=x.getAttribute("data-avatar-id"),z=x.getAttribute("data-preset-id")||"";Y&&await p?.({avatarId:Y,presetId:z,autoBind:v})})}),t.querySelectorAll(".st-pw-picker-card").forEach(x=>{x.addEventListener("click",async H=>{if(H.target.closest(".st-pw-fav-btn")||H.target.closest(".st-pw-picker-unlink-one")||H.target.closest(".st-pw-picker-preset-pill"))return;H.stopPropagation();const Y=x.getAttribute("data-avatar-id");Y&&await p?.({avatarId:Y,presetId:"",autoBind:v})})}),t.querySelector(".st-pw-picker-keep-btn")?.addEventListener("click",x=>{x.stopPropagation(),m?.()}),t.querySelector(".st-pw-picker-remove-all-btn")?.addEventListener("click",x=>{x.stopPropagation(),b?.()}),t.querySelector(".st-pw-picker-open-wardrobe-btn")?.addEventListener("click",x=>{x.stopPropagation(),h?.()})}C()}async function ge({avatarId:t,presetId:e="",autoBind:a=!1,charName:s="",lockToChatIfEnabled:r=!0}={}){if(t){if(await yt(),a&&s&&await xt(t,s,{skipRefresh:!0}),await be(t,{allowChatAutoLock:r}),e){const n=st().find(i=>i.avatarId===t);n&&await Ie(n,e)}if(r)try{const n=J();typeof o.hostPersonasModule?.lockPersona=="function"?await o.hostPersonasModule.lockPersona("chat"):typeof o.hostPersonasModule?.setPersonaLockState=="function"?await o.hostPersonasModule.setPersonaLockState(!0,"chat"):n.chatMetadata&&typeof n.chatMetadata=="object"&&(n.chatMetadata.persona=t,n.saveMetadataDebounced?.()),n.chatMetadata&&typeof n.chatMetadata=="object"&&!n.chatMetadata.persona&&(n.chatMetadata.persona=t,n.saveMetadataDebounced?.())}catch{}F(),B()}}function ve(t){let e=null,a,s=!1;try{e=J().powerUserSettings||globalThis.power_user,e&&e.default_persona&&(a=e.default_persona,s=!0,e.default_persona=null)}catch{}const r=()=>{s&&e&&!e.default_persona&&(e.default_persona=a)};try{const i=(J()?.Popup||o.hostPopupModule?.Popup)?.util?.popups?.find(l=>l?.dlg===t);if(i&&typeof i.complete=="function"){Promise.resolve(i.complete(null)).finally(()=>{setTimeout(r,35)});return}}catch{}const n=t.querySelector(".popup-button-ok");if(n)n.click();else try{t.close?.()}catch{}setTimeout(r,35)}function Xs(t){if(!(t instanceof HTMLElement)||t.dataset.stPwTaken==="1"||!Z().takeoverChatPersonaSelector)return;const e=t.querySelector(".popup-content"),a=e?.querySelector(".persona-list.avatars_inline");if(!e||!a)return;t.dataset.stPwTaken="1";const s=new Map,r=new Set;if(a.querySelectorAll('.avatar[data-type="persona"][data-pid]').forEach(m=>{const b=String(m.getAttribute("data-pid")||"").trim();b&&(s.set(b,m),m.classList.contains("is_active")&&r.add(b))}),o.pendingNewChatPersonaChoice&&o.pendingNewChatPersonaChoice.confirmed&&o.pendingNewChatPersonaChoice.suppressPopupUntil>Date.now()){const m=o.pendingNewChatPersonaChoice;m.consumedByPopup=!0,o.pendingNewChatPersonaChoice=null,t.style.display="none",t.style.opacity="0",t.style.pointerEvents="none",setTimeout(async()=>{m.autoBind&&m.charName&&await xt(m.avatarId,m.charName,{skipRefresh:!0});const b=s.get(m.avatarId);b?(b.click(),setTimeout(async()=>{if(lt(m.avatarId).lastUsedAt=Date.now(),m.presetId&&!m.appliedFallback){const h=st().find(A=>A.avatarId===m.avatarId);h&&await Ie(h,m.presetId)}D(),B()},50)):(ve(t),m.appliedFallback||setTimeout(async()=>{await ge({avatarId:m.avatarId,presetId:m.presetId,autoBind:!1,charName:m.charName,lockToChatIfEnabled:!0})},40))},0);return}const n=Ct(),i=t.querySelector('.popup-controls .popup-button-custom[data-result="2"]'),l=e.querySelector("h3")?.textContent?.trim()||"";t.classList.add("st-pw-chat-picker-dialog"),Array.from(e.children).forEach(m=>{m instanceof HTMLElement&&(m.style.display="none")});const d=document.createElement("div");d.className="st-pw-chat-picker-host",d.addEventListener("mousedown",m=>m.stopPropagation()),d.addEventListener("touchstart",m=>m.stopPropagation(),{passive:!0}),e.appendChild(d);const p=n?.name?`为「${n.name}」选择聊天 User`:l||"选择聊天 User 人设";da(d,{title:p,subtitle:s.size>0?`已关联 ${s.size} 套人设，也可切到全部分组任选`:"",currentChar:n,connectedIds:[...s.keys()],highlightedIds:r,hasRemoveAllBtn:!!i,onSelect:async({avatarId:m,presetId:b,autoBind:h})=>{h&&n?.name&&await xt(m,n.name,{skipRefresh:!0});const A=s.get(m);A?(A.click(),setTimeout(async()=>{try{if(lt(m).lastUsedAt=Date.now(),b){const g=st().find(k=>k.avatarId===m);g&&await Ie(g,b)}D(),B()}catch{}},60)):(ve(t),setTimeout(async()=>{await ge({avatarId:m,presetId:b,autoBind:!1,charName:n?.name||"",lockToChatIfEnabled:!0})},40))},onKeepCurrent:()=>{ve(t)},onRemoveAll:async()=>{if(n?.name){const m=n.name.toLowerCase();for(const b of st())b.meta.boundCharacters.some(h=>h.toLowerCase()===m)&&(b.meta.boundCharacters=b.meta.boundCharacters.filter(h=>h.toLowerCase()!==m));D(),F()}i?i.click():ve(t),setTimeout(()=>B(),50)},onOpenWardrobe:()=>{ve(t),setTimeout(()=>te(),40)}})}function tr(t){if(!(t instanceof HTMLElement)||t.dataset.stPwNewChatEnhanced==="1"||!Z().takeoverChatPersonaSelector)return;const e=t.querySelector("#del_chat_checkbox"),a=t.querySelector(".popup-content");if(!e||!a)return;t.dataset.stPwNewChatEnhanced="1",o.pendingNewChatPersonaChoice=null;const s=Ct();let r=!1,n="",i="",l=!1;const d=document.createElement("div");d.className="st-pw-newchat-inline-box",d.addEventListener("mousedown",m=>m.stopPropagation()),d.addEventListener("touchstart",m=>m.stopPropagation(),{passive:!0}),a.appendChild(d),t.querySelector(".popup-button-ok")?.addEventListener("click",()=>{n&&(o.pendingNewChatPersonaChoice={avatarId:n,presetId:i,autoBind:l,charName:s?.name||"",confirmed:!0,consumedByPopup:!1,appliedFallback:!1,suppressPopupUntil:Date.now()+5e3})},!0),t.querySelector(".popup-button-cancel")?.addEventListener("click",()=>{o.pendingNewChatPersonaChoice=null}),t.addEventListener("cancel",()=>{o.pendingNewChatPersonaChoice=null});function p(){const m=st(),b=m.find(k=>k.isActive)||m[0]||null,h=n&&m.find(k=>k.avatarId===n)||b,A=i&&h?(h.meta?.presets||[]).find(k=>k.id===i):null,g=s?.name?m.filter(k=>k.meta.boundCharacters.some(v=>v.toLowerCase()===s.name.toLowerCase())).length:0;if(t.classList.toggle("st-pw-newchat-expanded-dialog",r),d.innerHTML=`
      <div class="st-pw-newchat-bar ${n?"has-explicit-choice":""}">
        <div class="st-pw-newchat-cur">
          ${h?`<img class="st-pw-newchat-avatar b-loaded loaded" src="${_(h.avatarUrl)}" data-avatar-id="${_(h.avatarId)}" data-fallback-src="${_(Rt(h.avatarId))}" alt="" />`:""}
          <div class="st-pw-newchat-info">
            <div class="st-pw-newchat-label">
              ${n?"已选新档 User：":"新聊天 User："}<strong>${q(h?.name||"默认")}</strong>
              ${A?`<span class="st-pw-tiny-tag">⚡ ${q(A.name)}</span>`:""}
            </div>
            <div class="st-pw-newchat-sub">
              ${!n&&g>=2?`该角色绑有 ${g} 套人设（点确定后将弹出人设选择，也可在此提前选定）`:h?.lorebook?`主世界书：${q(h.lorebook)}`:"可点右侧按分组切换新档人设"}
            </div>
          </div>
        </div>
        <button type="button" class="menu_button st-pw-mini-btn st-pw-newchat-toggle-btn">
          <i class="fa-solid fa-id-card-clip"></i> ${r?"收起列表 ▴":"按分组选人设 ▾"}
        </button>
      </div>
      ${r?'<div class="st-pw-newchat-picker-mount"></div>':""}
    `,Wt(d),d.querySelector(".st-pw-newchat-toggle-btn")?.addEventListener("click",k=>{k.stopPropagation(),r=!r,p()}),r){const k=d.querySelector(".st-pw-newchat-picker-mount");da(k,{currentChar:s,selectedAvatarId:n||b?.avatarId||"",compactEmbed:!0,onSelect:async({avatarId:v,presetId:$,autoBind:y})=>{n=v,i=$||"",l=!!y,r=!1,p()}})}}p()}function er(t,e=[]){let a=document.querySelector("#st_pw_chat_picker_modal");a||(a=document.createElement("div"),a.id="st_pw_chat_picker_modal",a.className="st-pw-modal-backdrop",document.body.appendChild(a)),la(a),zt(a),a.classList.remove("st-pw-hidden"),a.innerHTML=`
    <div class="st-pw-wb-dialog st-pw-standalone-picker-dialog" role="dialog" aria-modal="true">
      <div class="st-pw-chat-picker-host"></div>
    </div>
  `;const s=a.querySelector(".st-pw-chat-picker-host");da(s,{title:t?.name?`为「${t.name}」选择本次聊天 User`:"选择聊天 User 人设",subtitle:e.length>0?`检测到 ${e.length} 套关联人设`:"",currentChar:t,connectedIds:e.map(r=>r.avatarId),onSelect:async({avatarId:r,presetId:n,autoBind:i})=>{a.classList.add("st-pw-hidden"),await ge({avatarId:r,presetId:n,autoBind:i,charName:t?.name||"",lockToChatIfEnabled:!0})},onKeepCurrent:()=>{a.classList.add("st-pw-hidden")},onOpenWardrobe:()=>{a.classList.add("st-pw-hidden"),te()}})}function es(t){t instanceof HTMLElement&&t.matches?.("dialog.popup")&&(t.querySelector(".persona-list.avatars_inline")?Xs(t):t.querySelector("#del_chat_checkbox")&&tr(t))}function ar(){if(o.popupObserver||typeof MutationObserver!="function"||!document.body)return;try{document.querySelectorAll("dialog.popup").forEach(e=>es(e))}catch{}const t=new MutationObserver(e=>{for(const a of e)for(const s of a.addedNodes||[])s instanceof HTMLElement&&es(s)});try{t.observe(document.body,{childList:!0}),o.popupObserver=t,o.disposers.push(()=>{t.disconnect(),o.popupObserver=null})}catch{}}function sr(){Bt(),B();const t=Z();if(o.pendingNewChatPersonaChoice&&o.pendingNewChatPersonaChoice.confirmed&&o.pendingNewChatPersonaChoice.suppressPopupUntil>Date.now()){const e=o.pendingNewChatPersonaChoice;setTimeout(async()=>{e.consumedByPopup||e.appliedFallback||(e.appliedFallback=!0,await ge({avatarId:e.avatarId,presetId:e.presetId,autoBind:e.autoBind,charName:e.charName,lockToChatIfEnabled:!0}))},320);return}try{const e=Ct();if(!e?.name)return;const a=st().filter(s=>s.meta.boundCharacters.some(r=>r.toLowerCase()===e.name.toLowerCase()));if(typeof o.hostPersonasModule?.setCharacterDedicatedPersonaEntries=="function"&&a.length>=1){const s=J();if(a.length>=2&&e.avatar){const l=(s.characters||[]).find(d=>d?.avatar===e.avatar);l&&ue(l).length>0&&o.hostPersonasModule.setCharacterDedicatedPersonaEntries(e.avatar,[],{restoreRemovedToGlobal:!0}).catch(()=>{})}const r=(Array.isArray(s.chat)?s.chat:[]).some(l=>l?.is_user),n=!!s.chatMetadata?.persona,i=`${e.avatar||e.name}::${s.chatId||""}`;if(!r&&!n&&o.lastLukerPromptedChatKey!==i){if(a.length>=2&&t.takeoverChatPersonaSelector){o.lastLukerPromptedChatKey=i,setTimeout(()=>{document.querySelector("dialog.st-pw-chat-picker-dialog[open]")||er(e,a)},90);return}if(a.length===1&&t.autoSwitchOnCharacterChat){o.lastLukerPromptedChatKey=i,setTimeout(()=>{ge({avatarId:a[0].avatarId,charName:e.name,lockToChatIfEnabled:!0})},90);return}}}if(!t.autoSwitchOnCharacterChat)return;if(a.length>0&&!a.some(s=>s.isActive)){const s=a.map(r=>r.name).join(" / ");globalThis.toastr?.info?.(`当前角色「${e.name}」组内有 ${a.length} 套人设：${s}`)}}catch{}}function rr(){try{const t=J(),{SlashCommandParser:e,SlashCommand:a,SlashCommandArgument:s,ARGUMENT_TYPE:r}=t;if(!e?.addCommandObject||!a?.fromProps||e.commands?.pwardrobe)return;e.addCommandObject(a.fromProps({name:"pwardrobe",aliases:["userwardrobe"],callback:async(n,i)=>{const l=String(i??"").trim();if(!l)return te(),"";const d=st().find(p=>p.name.toLowerCase()===l.toLowerCase()||p.avatarId.toLowerCase()===l.toLowerCase());return d?(await be(d.avatarId),d.name):(te(),"")},unnamedArgumentList:s?.fromProps?[s.fromProps({description:"User 名字（留空打开管理面板）",typeList:r?.STRING?[r.STRING]:["string"],isRequired:!1})]:[],helpString:"<div>打开 User 人设管理，或直接按名字切换当前 User。</div>"}))}catch(t){console.warn(`[${tt}] 注册斜杠命令跳过:`,t)}}async function as(t){const e=String(t||"").trim();if(!e)return;const a=[`User Avatars/${encodeURIComponent(e)}`];try{const s=J();typeof s.getThumbnailUrl=="function"&&!o.personaThumbnailUnsupported&&a.push(s.getThumbnailUrl("persona",e))}catch{}await Promise.all(a.map(s=>fetch(s,{cache:"reload"}).catch(()=>{})))}function or(){const t="__TAURITAVERN_HANDLE_BACK__";if(globalThis[t]?._stPwWrapped||!De()&&typeof globalThis[t]!="function")return;const e=typeof globalThis[t]=="function"?globalThis[t]:null,a=()=>_a()?e?!!e():!1:Fa()?!0:e?!!e():!1;a._stPwWrapped=!0,a._stPwPrev=e,globalThis[t]=a,o.disposers.push(()=>{globalThis[t]===a&&(e?globalThis[t]=e:delete globalThis[t])})}async function ss(){try{const t=J(),e=typeof t.getRequestHeaders=="function"?t.getRequestHeaders():{},a=await fetch("/api/extensions/discover",{method:"GET",headers:e});if(!a.ok)return{found:!1,isGlobal:!1};const s=await a.json();if(!Array.isArray(s))return{found:!1,isGlobal:!1};const r=s.find(n=>n?.name===va||String(n?.name||"").endsWith(`/${tt}`));return{found:!!r,isGlobal:r?.type==="global"}}catch{return{found:!1,isGlobal:!1}}}async function nr({manual:t=!1}={}){if(o.isCheckingUpdate||o.isUpdatingExtension)return!1;if(!t){if(!Z().autoCheckUpdate)return!1;try{globalThis.sessionStorage?.getItem(oe)==="1"&&(o.updateAvailable=!0,F(),B());const s=Number(globalThis.sessionStorage?.getItem(Oe)||0);if(s>0&&Date.now()-s<ys)return o.updateAvailable}catch{}}o.isCheckingUpdate=!0,t&&(F(),B());const e=typeof AbortController<"u"?new AbortController:null,a=e?setTimeout(()=>e.abort(),12e3):null;try{const s=await ss();o.updateScopeGlobal=s.isGlobal;const r=J(),n=typeof r.getRequestHeaders=="function"?r.getRequestHeaders():{"Content-Type":"application/json"},i=await fetch("/api/extensions/version",{method:"POST",headers:n,body:JSON.stringify({extensionName:tt,global:s.isGlobal}),...e?{signal:e.signal}:{}});if(!i.ok)return t&&globalThis.toastr?.warning?.("无法连接更新检查接口，请确认酒馆网络通畅或在扩展管理中查看"),!1;const l=await i.json();try{globalThis.sessionStorage?.setItem(Oe,String(Date.now()))}catch{}if(!l?.remoteUrl){o.updateAvailable=!1;try{globalThis.sessionStorage?.removeItem(oe)}catch{}return t&&globalThis.toastr?.info?.("当前为本地文件夹拷贝安装（未绑定 Git 仓库），如需在线一键更新建议通过仓库链接安装"),!1}if(l.isUpToDate===!1){o.updateAvailable=!0,t&&(o.updateDismissedThisSession=!1);try{globalThis.sessionStorage?.setItem(oe,"1")}catch{}return(t||!o.hasShownAutoUpdateToast)&&(o.hasShownAutoUpdateToast=!0,globalThis.toastr?.info?.("检测到新版本可更新！打开人设栏点顶部「一键更新」即可直接升级。","User 人设管理 · 发现新版本 ✨",{timeOut:8500,onclick:()=>{te()}})),!0}o.updateAvailable=!1;try{globalThis.sessionStorage?.removeItem(oe)}catch{}if(t){const d=l.currentCommitHash?` · ${String(l.currentCommitHash).slice(0,7)}`:"";globalThis.toastr?.success?.(`当前已是最新版本 (v${vs}${d})`)}return!1}catch{return t&&globalThis.toastr?.warning?.("检查更新超时，请稍后再试或前往扩展管理手动更新"),!1}finally{a&&clearTimeout(a),o.isCheckingUpdate=!1,F(),B()}}async function ir(){if(o.isUpdatingExtension)return!1;o.isUpdatingExtension=!0,F(),B();try{const t=await ss(),e=J(),a=typeof e.getRequestHeaders=="function"?e.getRequestHeaders():{"Content-Type":"application/json"},s=await fetch("/api/extensions/update",{method:"POST",headers:a,body:JSON.stringify({extensionName:tt,global:t.isGlobal})});if(!s.ok){const r=await s.text().catch(()=>"");return globalThis.toastr?.error?.(`自动更新未完成：${r||s.statusText}（可前往酒馆扩展管理中手动更新）`),!1}o.updateAvailable=!1,o.updateDismissedThisSession=!1;try{globalThis.sessionStorage?.removeItem(oe),globalThis.sessionStorage?.setItem(Oe,String(Date.now()))}catch{}return await Promise.all(["index.js","style.css","manifest.json"].map(r=>fetch(`/scripts/extensions/${va}/${r}`,{cache:"reload"}).catch(()=>{}))),o.isUpdatingExtension=!1,F(),B(),await kt("更新已完成 ✨","User 人设管理已拉取最新版本并刷新缓存！现在立即重新加载页面使新功能生效吗？")?(D(),location.reload()):globalThis.toastr?.success?.("更新已完成，下次刷新页面后生效"),!0}catch(t){return globalThis.toastr?.error?.(`更新失败：${t?.message||t}`),!1}finally{o.isUpdatingExtension&&(o.isUpdatingExtension=!1,F(),B())}}async function rs(){if(o.initialized)return;o.initialized=!0,ka(),await $a(),await yt(),await gt(),Z(),de(),pe(),rr(),qs(),ar(),Bt(),B(),ce(450),o.updateCheckTimerId&&clearTimeout(o.updateCheckTimerId),o.updateCheckTimerId=setTimeout(()=>{o.updateCheckTimerId=null},3200);const t=i=>{if(o.lastUserInteractionAt=Date.now(),i.key==="Escape"){if(_a())return;Fa()&&i.stopPropagation()}};document.addEventListener("keydown",t),o.disposers.push(()=>document.removeEventListener("keydown",t));const e=()=>{o.lastUserInteractionAt=Date.now()};document.addEventListener("mousedown",e,{passive:!0}),document.addEventListener("touchstart",e,{passive:!0}),o.disposers.push(()=>{document.removeEventListener("mousedown",e),document.removeEventListener("touchstart",e)});const a=setInterval(()=>{try{if(document.hidden||Date.now()-o.lastUserInteractionAt>12e4)return;const i=J(),l=bt();if(!l)return;let d="",p="";if(i.groupId){const h=(Array.isArray(i.groups)?i.groups:[]).find(A=>String(A?.id)===String(i.groupId));if(!h)return;d=String(h.avatar_url||`group:${h.id}`).trim(),p=String(h.chat_id||i.chatId||(typeof i.getCurrentChatId=="function"?i.getCurrentChatId():"")||"active_group_chat").replace(/\.jsonl$/i,"").trim()}else{const h=i.characterId;if(h==null||Number(h)<0)return;const A=i.characters?.[h];if(!A?.avatar)return;d=String(A.avatar).trim(),p=String(A.chat||i.chatId||(typeof i.getCurrentChatId=="function"?i.getCurrentChatId():"")||"active_chat").replace(/\.jsonl$/i,"").trim()}if(!d||!p)return;const m=lt(l),b=`${d}::${p}`;m.usageStats.chats[b]?(m.usageStats.chats[b].durationMs=(Number(m.usageStats.chats[b].durationMs)||0)+15e3,m.usageStats.chats[b].lastActive=Date.now()):m.usageStats.extraLiveMs=(Number(m.usageStats.extraLiveMs)||0)+15e3,o.lastUsageDirty=!0}catch{}},15e3);o.disposers.push(()=>clearInterval(a));const s=()=>{document.hidden&&o.lastUsageDirty&&(o.lastUsageDirty=!1,D())};document.addEventListener("visibilitychange",s),o.disposers.push(()=>document.removeEventListener("visibilitychange",s));const r=i=>{const l=i.target;if(!(l instanceof HTMLInputElement)||l.id!=="avatar_upload_file"||!l.files||l.files.length===0)return;const d=document.querySelector("#avatar_upload_overwrite")?.value?.trim()||bt();for(const p of[700,2e3,4200])setTimeout(async()=>{const m=Date.now();d&&(o.avatarCacheBust.set(d,m),await as(d));const b=bt();b&&(o.avatarCacheBust.set(b,m),b!==d&&await as(b)),await gt(),F(),B()},p)};document.addEventListener("change",r,!0),o.disposers.push(()=>document.removeEventListener("change",r,!0));const n=document.querySelector("#persona-management-button > .drawer-toggle");if(n){const i=l=>{l?.target&&document.querySelector("#PersonaManagement")?.contains(l.target)||setTimeout(()=>{It(),ce(120)},30)};n.addEventListener("click",i),o.disposers.push(()=>n.removeEventListener("click",i))}try{const i=J(),{eventSource:l}=i,d=i.eventTypes||i.event_types;if(l&&d){const p=(h,A)=>{h&&(l.on(h,A),o.disposers.push(()=>l.removeListener?.(h,A)))},m=async()=>{await $a(),await yt(),or(),await gt(),de(),pe(),F(),Bt(),B(),ce(350)},b=()=>{o.lastUserInteractionAt=Date.now(),o.lastUsageDirty&&(o.lastUsageDirty=!1,D()),Bt(),B()};p(d.APP_READY,m),p(d.SETTINGS_LOADED_AFTER,m),p(d.EXTENSION_SETTINGS_LOADED,m),p(d.CHAT_LOADED,()=>{Bt(),B(),ce(300)}),p(d.CHAT_CHANGED,()=>{o.lastUsageDirty&&(o.lastUsageDirty=!1,D()),sr(),ce(300)}),p(d.MESSAGE_SENT,b),p(d.MESSAGE_RECEIVED,b),p(d.GENERATION_ENDED,b),p(d.SETTINGS_UPDATED,B),p(d.WORLDINFO_UPDATED,()=>{o.worldbookCache.clear(),B()}),p(d.PERSONA_CHANGED,()=>{Bt(),B()}),p(d.PERSONA_CREATED,async()=>{await gt(),F(),B()}),p(d.PERSONA_UPDATED,()=>{F(),B()}),p(d.PERSONA_RENAMED,()=>{F(),B()}),p(d.PERSONA_DELETED,async()=>{await gt(),F(),B()})}}catch(i){console.warn(`[${tt}] 事件订阅警告:`,i)}}async function lr(){await rs()}async function cr(){for(o.updateCheckTimerId&&(clearTimeout(o.updateCheckTimerId),o.updateCheckTimerId=null),o.harvestTimerId&&(clearTimeout(o.harvestTimerId),o.harvestTimerId=null),o.autoStatsScanTimerId&&(clearTimeout(o.autoStatsScanTimerId),o.autoStatsScanTimerId=null),o.avatarCacheSaveTimer&&(clearTimeout(o.avatarCacheSaveTimer),o.avatarCacheSaveTimer=null);o.disposers.length;){const e=o.disposers.pop();try{e?.()}catch{}}ee(),Ss(),document.querySelector("#PersonaManagement")?.classList.remove("st-pw-harvesting-drawer"),Ae(document.querySelector("#PersonaManagement .persona_management_left_column")),document.querySelector("#st_pw_inline_left_panel")?.remove(),document.querySelector("#st_pw_group_member_modal")?.remove(),document.querySelector("#st_pw_chat_picker_modal")?.remove();const t=document.querySelector("#stm_pw_wardrobe_modal");t?.wardrobePhoneCleanup?.(),t?.remove(),document.querySelector("#st_pw_wb_inspector_modal")?.remove(),document.querySelector("#st_pw_preview_modal")?.remove(),document.querySelector("#st_pw_native_persona_helper")?.remove(),document.querySelector("#st_pw_topbar_btn")?.remove(),document.querySelector("#st_pw_wand_btn")?.remove(),document.querySelector("#st_persona_wardrobe_settings")?.remove(),document.querySelector("#st_pw_share_pack_file_input")?.remove(),o.worldbookCache.clear(),o.initialized=!1}async function dr(){o.worldbookCache.clear()}async function pa({backgroundHooks:t=!1}={}){o.initialized||(t?await rs():(ka(),await yt(),await gt(),Z(),de()))}async function pr(t,e={}){if(await pa({backgroundHooks:!1}),!t.isConnected)return;o.inlineOptions=e;const{initialAvatarId:a}=e;o.wardrobeDetailPage=!!a,a&&(o.savedModalDetailScrollTop=0,o.multiSelectMode=!1,o.multiSelectedIds.clear(),o.wardrobeDraft=null),o.wardrobeReorderParent=null,o.wardrobeListScrollers=[],o.wardrobeExpandedBlocks=new Set;const s=st(),r=bt();a?o.selectedAvatarId=a:(!o.selectedAvatarId||!s.some(d=>d.avatarId===o.selectedAvatarId))&&(o.selectedAvatarId=r||s[0]?.avatarId||null);let n=document.querySelector("#stm_pw_wardrobe_modal");n||(n=document.createElement("div"),n.id="stm_pw_wardrobe_modal"),n.className="st-pw-modal-backdrop stm-embedded-wardrobe",n.parentElement!==t&&(t.innerHTML="",t.appendChild(n)),zt(n),Wt(n),n.classList.remove("st-pw-hidden"),n.wardrobePhoneCleanup?.();const i=window.matchMedia("(max-width: 899px)"),l=()=>_t({force:!0});i.addEventListener("change",l),n.wardrobePhoneCleanup=()=>{i.removeEventListener("change",l),n.wardrobePhoneCleanup=null},F(),_t({force:!0})}function ur(){o.editorResizeObserver?.disconnect(),o.editorResizeObserver=null,o.inlineOptions=null,o.wardrobeListScrollers=[],o.wardrobeDraft=null;const t=document.querySelector("#stm_pw_wardrobe_modal");t&&t.classList.contains("stm-embedded-wardrobe")&&(t.wardrobePhoneCleanup?.(),t.wardrobePopoverCleanup?.(),t.wardrobeCharacterPickerCleanup?.(),t.classList.add("st-pw-hidden"),t.remove())}async function mr(t=null){await pa({backgroundHooks:!1}),o.inlineOptions=null;const e=document.querySelector("#stm_pw_wardrobe_modal");e&&e.classList.contains("stm-embedded-wardrobe")&&(e.wardrobePhoneCleanup?.(),e.classList.remove("stm-embedded-wardrobe"),document.body.appendChild(e)),xe(t)}async function br(t,e,a,s){typeof globalThis.PersonaWardrobe_interceptGeneration=="function"&&await globalThis.PersonaWardrobe_interceptGeneration(t,e,a,s)}export{ra as clonePersonaVariant,pa as ensureBundledWardrobeInitialized,oa as exportPersonaSharePack,Da as importPersonaSharePackData,pr as mountInlineWardrobe,lr as onActivate,dr as onClean,cr as onDisable,mr as openStandaloneWardrobeModal,br as runBundledWardrobeInterceptor,ur as unmountInlineWardrobe};
