import{c1 as ma,c2 as cs,c3 as ds,c4 as ps,c5 as ha,c6 as us,t as oe,c7 as ba,c8 as ms,c9 as hs}from"./chunk-index-BpUhHnJD.js";function wa(t,e=[]){const a=new Set(t);return[...e.filter(s=>a.delete(s)),...a]}function bs(t,e,a,s,o=""){if(e===a)return t;const n=d=>d.split("/")[0];if(o){const d=t.filter(h=>h!==o&&n(h)===o);if(!d.includes(e)||!d.includes(a))return t;const u=d.filter(h=>h!==e);u.splice(u.indexOf(a)+Number(s),0,e);let p=0;return t.map(h=>h!==o&&n(h)===o?u[p++]:h)}const i=new Map;for(const d of t){const u=n(d);i.has(u)||i.set(u,[]),i.get(u).push(d)}if(!i.has(e)||!i.has(a))return t;const l=[...i.keys()].filter(d=>d!==e);return l.splice(l.indexOf(a)+Number(s),0,e),l.flatMap(d=>i.get(d))}function ws(t){const e=t.slice(0,4096).replace(/<!--[^]*?(?:-->|$)|<(script|style)\b[^>]*>[^]*?(?:<\/\1\s*>|$)/gi," ").replace(/<\/?[\p{L}_][^<>]*>/gu," ").replace(/!?\[([^\]\n]*)\]\([^()\n]*\)/g,"$1").replace(/^[\t ]*(?:#{1,6}|[-*>])\s+|\*\*|__|~~|`/gm,"").replace(/\s+/g," ").trim(),a=Array.from(e);return a.length>64?a.slice(0,64).join("")+"…":e}const Re=12*1024**2,fa=64*1024**2,fs=["image/png","image/jpeg","image/webp","image/gif"];function ga(t){const e=(a,s=0)=>a.every((o,n)=>t[s+n]===o);if(e([137,80,78,71,13,10,26,10]))return"image/png";if(e([255,216,255]))return"image/jpeg";if(e([71,73,70,56])&&(t[4]===55||t[4]===57)&&t[5]===97)return"image/gif";if(e([82,73,70,70])&&e([87,69,66,80],8))return"image/webp"}const va=t=>({name:typeof t.name=="string"&&t.name?t.name.slice(0,300):"头像",...t.original===!0?{original:!0}:{},...typeof t.sourceHash=="string"?{sourceHash:t.sourceHash.slice(0,512)}:{}}),ya=t=>({enabled:t.enabled===!0,interval:ds(typeof t.interval=="number"?t.interval:1),mode:t.mode==="random"?"random":"ordered"});function gs(t=fetch){const e=[],a=new Map;let s=0;return{assets:e,async add(o){if(!o.images.length)return;const n=[];for(const i of o.images){const l=ma(i.path);if(!l)throw new Error("轮换池中有无法读取的图片地址");let d=a.get(l);if(d===void 0){const u=await t(l,{mode:"same-origin",redirect:"error"});if(!u.ok)throw new Error(`读不到轮换图片「${i.name}」`);const p=await u.blob();if(p.size>Re)throw new Error(`轮换图片「${i.name}」超过 12 MB`);const h=new Uint8Array(await p.arrayBuffer()),g=ga(h);if(!g)throw new Error(`轮换图片「${i.name}」不是支持的图片格式`);if(s+=Math.ceil(h.length/3)*4,s>fa)throw new Error("轮换图片打包后超过 64 MB，请分批导出");d=e.push(`data:${g};base64,${cs(h)}`)-1,a.set(l,d)}n.push({asset:d,...va({...i})})}return{...ya(o),images:n}}}}function vs(t){if(typeof t!="string"||t.length>Re*4/3+80)return;const e=t.indexOf(","),a=fs.find(o=>t.slice(0,e)===`data:${o};base64`);if(!a)return;const s=t.slice(e+1);if(!(!s||s.length%4!==0||/[^A-Za-z0-9+/=]/.test(s)))try{const o=atob(s);if(o.length>Re)return;const n=Uint8Array.from(o,i=>i.charCodeAt(0));return ga(n)!==a?void 0:new File([n],"头像",{type:a})}catch{return}}function ys(t,e){const a=new Map;let s=0;async function o(n){const i=Array.isArray(t)?t[n]:null;if(typeof i!="string"||s+i.length>fa)return;s+=i.length;const l=vs(i);if(l)try{return ma((await e(l)).path)}catch{return}}return async n=>{if(!n||typeof n!="object")return{skipped:0};const i=n;if(!Array.isArray(i.images))return{skipped:0};const l=[];for(const u of i.images){if(!u||typeof u!="object"||!Number.isSafeInteger(u.asset)||u.asset<0)continue;a.has(u.asset)||a.set(u.asset,o(u.asset));const p=await a.get(u.asset);p&&l.push({path:p,...va(u)})}const d=i.images.length-l.length;return l.length?{rotation:{...ya(i),images:l},skipped:d}:{skipped:d}}}const tt="st-persona-wardrobe",$a="third-party/st-persona-wardrobe",$s="1.8.0",_s=900*1e3,Oe="st_pw_last_update_check_ts",ne="st_pw_update_available_cache",Ss=new Set(["现代都市","西幻奇幻","赛博科幻","古风仙侠","无限流/规则","古风","现代","西幻","科幻","无限流"]),_a=Object.freeze({enabled:!0,enhanceNativePersonaPanel:!0,takeoverChatPersonaSelector:!0,showTopbarButton:!1,showWandButton:!0,autoSwitchOnCharacterChat:!0,autoGroupSameName:!1,excludedAutoSameNames:[],autoCheckUpdate:!0,scanDepth:5,sortBy:"default",viewMode:"standard",collapsedSections:[],collapsedRightBlocks:[],groups:[],profiles:{},avatarUrlCache:{}}),De=6,r={initialized:!1,disposers:[],activeFilter:"all",collapsedSections:new Set,hydratedCollapsedFromSettings:!1,expandedBoundCharsForAvatar:new Set,popupObserver:null,pendingNewChatPersonaChoice:null,lastLukerPromptedChatKey:"",batchAssignTarget:null,searchQuery:"",selectedAvatarId:null,multiSelectMode:!1,multiSelectedIds:new Set,lastMultiClickedAvatarId:"",expandedTraitIdx:null,showStatsDetail:!1,isScanningHistory:!1,scanProgressText:"",wardrobeScanProgress:null,hasCompletedAutoStatsScan:!1,autoStatsScanTimerId:null,cachedHostCharacters:[],lastUserInteractionAt:Date.now(),useRawNativeLeftList:!1,diskAvatarSet:null,diskAvatarFetched:!1,personaThumbnailUnsupported:!1,avatarCacheBust:new Map,resolvedExternalAvatars:new Map,whitePlaceholderIds:new Set,isHarvestingAvatars:!1,hasCompletedFullHarvestThisSession:!1,harvestTimerId:null,avatarCacheSaveTimer:null,_probeCanvas:null,lastLeftRenderedHtml:"",lastRightRenderedHtml:"",lastModalRenderedHtml:"",inlineOptions:null,savedInlineListScrollTop:0,desktopSidebarWidth:0,editorResizeObserver:null,savedModalListScrollTop:0,savedModalDetailScrollTop:0,lastUsageDirty:!1,lastExcludedOrphanCount:0,lastMergedDuplicateCount:0,worldbookCache:new Map,lastPromptInjectedSummary:[],minimizedReturnPill:null,updateAvailable:!1,updateDismissedThisSession:!1,updateScopeGlobal:!1,isCheckingUpdate:!1,isUpdatingExtension:!1,updateCheckTimerId:null,hasShownAutoUpdateToast:!1,hostPersonasModule:null,hostWorldInfoModule:null,hostPopupModule:null};function We(){return!!(globalThis.__TAURITAVERN__||globalThis.__TAURITAVERN_MAIN_READY__||globalThis.__TAURI_RUNNING__||globalThis.__TAURI__)}async function Sa(){const t=globalThis.__TAURITAVERN__?.ready??globalThis.__TAURITAVERN_MAIN_READY__;if(t&&typeof t.then=="function")try{await Promise.race([t,new Promise(e=>setTimeout(e,8e3))])}catch(e){console.warn(`[${tt}] 等待 TauriTavern 就绪返回告警:`,e)}}function F(){r.lastLeftRenderedHtml="",r.lastRightRenderedHtml="",r.lastModalRenderedHtml=""}async function ft(){try{const t=Y(),e=typeof t.getRequestHeaders=="function"?{...t.getRequestHeaders({omitContentType:!0})}:{};delete e["Content-Type"],delete e["content-type"];const a=await fetch("/api/avatars/get",{method:"POST",headers:e});if(a.ok){const s=await a.json();if(Array.isArray(s))return r.diskAvatarSet=new Set(s.map(o=>String(o||"").trim()).filter(Boolean)),r.diskAvatarFetched=!0,r.diskAvatarSet}}catch(t){console.warn(`[${tt}] 读取 /api/avatars/get 跳过:`,t)}return r.diskAvatarSet}function Y(){const t=globalThis.SillyTavern?.getContext?.();if(!t)throw new Error(`[${tt}] SillyTavern.getContext() 不可用`);return t}async function yt(){if(!r.hostPersonasModule)try{r.hostPersonasModule=await import("/scripts/personas.js")}catch{try{r.hostPersonasModule=await import("/scripts/personas.js")}catch{}}if(!r.hostWorldInfoModule)try{r.hostWorldInfoModule=await import("/scripts/world-info.js")}catch{try{r.hostWorldInfoModule=await import("/scripts/world-info.js")}catch{}}if(!r.hostPopupModule)try{r.hostPopupModule=await import("/scripts/popup.js")}catch{try{r.hostPopupModule=await import("/scripts/popup.js")}catch{}}}function q(t){const e=globalThis.SillyTavern?.libs?.DOMPurify;return e?.sanitize?e.sanitize(String(t??"")):String(t??"").replaceAll("&","&amp;").replaceAll("<","&lt;").replaceAll(">","&gt;").replaceAll('"',"&quot;").replaceAll("'","&#39;")}function y(t){return String(t??"").replaceAll("&","&amp;").replaceAll('"',"&quot;").replaceAll("'","&#39;").replaceAll("<","&lt;").replaceAll(">","&gt;")}function ka(){if(document.querySelector("dialog[open]:not([closing])"))return!0;const t=document.querySelector("#dialogue_popup");return!!(t&&Ha(t))}async function ie(t,e="",{subtitle:a="",placeholder:s=""}={}){const o=y(t||""),n=a?y(a):null,i=String(e??"");try{const l=Y(),d=l.Popup||r.hostPopupModule?.Popup;if(typeof d?.show?.input=="function"){const h=await d.show.input(o,n,i,{placeholder:s,rows:1});return h==null?null:String(h)}const u=l.callGenericPopup||r.hostPopupModule?.callGenericPopup,p=l.POPUP_TYPE?.INPUT??r.hostPopupModule?.POPUP_TYPE?.INPUT??2;if(typeof u=="function"){const h=n?`<h3>${o}</h3><div>${n}</div>`:o,g=await u(h,p,i,{placeholder:s,rows:1});return g===!1||g===null||g===void 0?null:String(g)}}catch(l){console.warn(`[${tt}] Popup.show.input 降级:`,l)}return!We()&&typeof window.prompt=="function"?window.prompt(a?`${t}
${a}`:t,i):null}async function St(t,e=""){const a=y(t||""),s=e?y(e):null;try{const o=Y(),n=o.Popup||r.hostPopupModule?.Popup;if(typeof n?.show?.confirm=="function")return!!await n.show.confirm(a,s);const i=o.callGenericPopup||r.hostPopupModule?.callGenericPopup,l=o.POPUP_TYPE?.CONFIRM??r.hostPopupModule?.POPUP_TYPE?.CONFIRM??1;if(typeof i=="function"){const d=s?`<h3>${a}</h3><div>${s}</div>`:a;return!!await i(d,l)}}catch(o){console.warn(`[${tt}] Popup.show.confirm 降级:`,o)}return!We()&&typeof window.confirm=="function"?window.confirm(e?`${t}
${e}`:t):!1}function Q(){const t=Y();t.extensionSettings[tt]||(t.extensionSettings[tt]=structuredClone(_a));const e=t.extensionSettings[tt];for(const[a,s]of Object.entries(_a))(!Object.hasOwn(e,a)||e[a]===void 0)&&(e[a]=structuredClone(s));if(Array.isArray(e.groups)||(e.groups=[]),Array.isArray(e.excludedAutoSameNames)||(e.excludedAutoSameNames=[]),e.autoGroupSameName=!!e.autoGroupSameName,Array.isArray(e.collapsedSections)||(e.collapsedSections=[]),Array.isArray(e.collapsedRightBlocks)||(e.collapsedRightBlocks=[]),["default","recent","duration","chats","fav","name"].includes(e.sortBy)||(e.sortBy="default"),["standard","compact","grid"].includes(e.viewMode)||(e.viewMode="standard"),r.hydratedCollapsedFromSettings||(r.collapsedSections=new Set(e.collapsedSections.map(a=>String(a||"").trim()).filter(Boolean)),r.hydratedCollapsedFromSettings=!0),(!e.profiles||typeof e.profiles!="object")&&(e.profiles={}),!e.avatarUrlCache||typeof e.avatarUrlCache!="object")e.avatarUrlCache={};else for(const[a,s]of Object.entries(e.avatarUrlCache))bt(s)&&delete e.avatarUrlCache[a];if(!e._cleanedLegacyPresetGroups){const a=new Set(Object.values(e.profiles).flatMap(s=>Array.isArray(s?.groups)?s.groups:[s?.group]).map(s=>String(s||"").trim()).filter(Boolean));e.groups=e.groups.filter(s=>!Ss.has(s)||a.has(s)),e._cleanedLegacyPresetGroups=!0}return e._migratedHideRedundantTopbar||(e.showTopbarButton=!1,e._migratedHideRedundantTopbar=!0),e._defaultCollapsedOtherCharsArchive||(e.collapsedSections.includes("other_chars_archive")||e.collapsedSections.push("other_chars_archive"),r.collapsedSections.add("other_chars_archive"),e._defaultCollapsedOtherCharsArchive=!0),e}function O(){try{Y().saveSettingsDebounced?.()}catch(t){console.warn(`[${tt}] saveSettingsDebounced 失败:`,t)}}const ks=["--st-pw-base-tint","--st-pw-chat-tint","--st-pw-text","--st-pw-em","--st-pw-accent","--st-pw-dialog-bg","--st-pw-card-bg","--st-pw-card-inner-bg","--st-pw-header-bg","--st-pw-parent-header-bg","--st-pw-subfolder-bg","--st-pw-input-bg","--st-pw-pill-bg","--st-pw-pill-active-bg","--st-pw-btn-bg","--st-pw-hover-bg","--st-pw-selected-bg","--st-pw-badge-bg","--st-pw-border","--st-pw-border-subtle","--st-pw-border-strong","--st-pw-shadow"];function Aa(t){const e=String(t||"").trim();if(!e||e==="transparent"||e==="none")return null;const a=e.match(/^rgba?\(\s*([\d.]+)\s*[, ]\s*([\d.]+)\s*[, ]\s*([\d.]+)(?:\s*[,/]\s*([\d.]+%?))?\s*\)$/i);if(a){const o=Math.max(0,Math.min(255,Math.round(Number(a[1])||0))),n=Math.max(0,Math.min(255,Math.round(Number(a[2])||0))),i=Math.max(0,Math.min(255,Math.round(Number(a[3])||0)));let l=1;if(a[4]!==void 0){const d=String(a[4]).trim();l=d.endsWith("%")?parseFloat(d)/100:parseFloat(d),Number.isNaN(l)&&(l=1)}return{r:o,g:n,b:i,a:Math.max(0,Math.min(1,l))}}const s=e.match(/^#([0-9a-f]{3,8})$/i);if(s){const o=s[1];if(o.length===3||o.length===4){const n=parseInt(o[0]+o[0],16),i=parseInt(o[1]+o[1],16),l=parseInt(o[2]+o[2],16),d=o.length===4?parseInt(o[3]+o[3],16)/255:1;return{r:n,g:i,b:l,a:d}}if(o.length===6||o.length===8){const n=parseInt(o.slice(0,2),16),i=parseInt(o.slice(2,4),16),l=parseInt(o.slice(4,6),16),d=o.length===8?parseInt(o.slice(6,8),16)/255:1;return{r:n,g:i,b:l,a:d}}}return null}function le(t){if(!t)return .15;const e=a=>{const s=a/255;return s<=.03928?s/12.92:Math.pow((s+.055)/1.055,2.4)};return .2126*e(t.r)+.7152*e(t.g)+.0722*e(t.b)}function V(t,e,a=.5,s=1){const o=Math.max(0,Math.min(1,a)),n=1-o,i=Math.round(t.r*o+e.r*n),l=Math.round(t.g*o+e.g*n),d=Math.round(t.b*o+e.b*n);return s>=.999?`rgb(${i}, ${l}, ${d})`:`rgba(${i}, ${l}, ${d}, ${Number(s.toFixed(3))})`}function Se(){try{let t=function(N,c,m){const w=`${c}|${Object.values(m).join("|")}`;if(w!==L){L=w,N.getAttribute("data-st-pw-theme")!==c&&N.setAttribute("data-st-pw-theme",c);for(const[C,P]of Object.entries(m))N.style.getPropertyValue(C)!==P&&N.style.setProperty(C,P)}};const e=document.documentElement;if(!e)return;const a=getComputedStyle(e),s=document.body?getComputedStyle(document.body):a,o=document.querySelector("#PersonaManagement")||document.querySelector(".drawer-content")||document.body,n=o?getComputedStyle(o):s;let i=null;try{i=Y()?.powerUserSettings||globalThis.power_user||null}catch{i=globalThis.power_user||null}const l=(...N)=>{for(const c of N){const m=Aa(c);if(m&&m.a>.04)return m}return null},d=l(a.getPropertyValue("--SmartThemeBlurTintColor"),i?.blur_tint_color,n?.backgroundColor,a.getPropertyValue("--SmartThemeChatTintColor"),i?.chat_tint_color,s?.backgroundColor)||{r:28,g:30,b:38,a:.95},u=l(a.getPropertyValue("--SmartThemeChatTintColor"),i?.chat_tint_color,d)||d,p=l(a.getPropertyValue("--SmartThemeBodyColor"),i?.main_text_color,n?.color,s?.color)||{r:230,g:233,b:240,a:1},h=l(a.getPropertyValue("--SmartThemeEmColor"),i?.italics_text_color,p)||p,g=l(a.getPropertyValue("--SmartThemeQuoteColor"),i?.quote_text_color,a.getPropertyValue("--SmartThemeUnderlinedColor"),i?.underlined_text_color,a.getPropertyValue("--SmartThemeEmColor"),i?.italics_text_color)||{r:96,g:165,b:250,a:1},A=le(d),f=le(u),k=le(p),$=A>.48||f>.52||k<.36,_=document.querySelector("#PersonaManagement select.text_pole:not(.st-pw-sort-select)")||document.querySelector("#persona_connections_filter")||document.querySelector("select.text_pole"),v=_?Aa(getComputedStyle(_).backgroundColor):null,b={r:255,g:255,b:255},S={r:30,g:41,b:59},E=g;let L="";if($){const N=A>.42?d:{r:236,g:240,b:246},c=f>.45?u:N,m=le(E)>.85?{r:Math.max(55,Math.min(165,N.r-75)),g:Math.max(70,Math.min(175,N.g-65)),b:Math.max(95,Math.min(195,N.b-45))}:E,w=v&&v.a>.15&&le(v)>.55?V(v,b,.7,.94):V(b,c,.88,.94);t(e,"light",{"--st-pw-base-tint":V(N,b,.78,.96),"--st-pw-chat-tint":V(c,b,.82,.95),"--st-pw-text":V(p,S,.85,1),"--st-pw-em":V(h,m,.7,1),"--st-pw-accent":V(m,S,.88,1),"--st-pw-dialog-bg":V(N,b,.65,.97),"--st-pw-card-bg":V(b,N,.72,.86),"--st-pw-card-inner-bg":V(b,c,.82,.88),"--st-pw-header-bg":V(b,m,.84,.88),"--st-pw-parent-header-bg":V(b,m,.77,.92),"--st-pw-subfolder-bg":V(b,N,.8,.88),"--st-pw-input-bg":w,"--st-pw-pill-bg":V(b,m,.89,.88),"--st-pw-pill-active-bg":V(b,m,.73,.96),"--st-pw-btn-bg":V(b,N,.78,.9),"--st-pw-hover-bg":V(b,m,.82,.92),"--st-pw-selected-bg":V(b,m,.76,.95),"--st-pw-badge-bg":V(b,m,.83,.85),"--st-pw-border":V(m,p,.62,.25),"--st-pw-border-subtle":V(m,p,.55,.16),"--st-pw-border-strong":V(m,p,.75,.52),"--st-pw-shadow":"0 10px 30px rgba(15, 23, 42, 0.14)"})}else t(e,"dark",{"--st-pw-base-tint":V(d,E,.92,.96),"--st-pw-chat-tint":V(u,E,.92,.94),"--st-pw-text":V(p,b,.92,1),"--st-pw-em":V(h,E,.78,1),"--st-pw-accent":V(E,b,.9,1),"--st-pw-dialog-bg":V(d,E,.91,.97),"--st-pw-card-bg":V(u,E,.88,.72),"--st-pw-card-inner-bg":V(d,E,.92,.58),"--st-pw-header-bg":V(d,E,.82,.82),"--st-pw-parent-header-bg":V(d,E,.75,.88),"--st-pw-subfolder-bg":V(u,E,.9,.68),"--st-pw-input-bg":V(d,E,.92,.78),"--st-pw-pill-bg":V(u,E,.86,.76),"--st-pw-pill-active-bg":V(d,E,.68,.9),"--st-pw-btn-bg":V(u,E,.86,.78),"--st-pw-hover-bg":V(d,E,.76,.84),"--st-pw-selected-bg":V(d,E,.72,.88),"--st-pw-badge-bg":V(d,E,.74,.65),"--st-pw-border":V(E,b,.65,.24),"--st-pw-border-subtle":V(E,b,.55,.15),"--st-pw-border-strong":V(E,b,.8,.56),"--st-pw-shadow":"0 12px 38px rgba(0, 0, 0, 0.58)"})}catch(t){console.warn(`[${tt}] 同步宿主主题配色跳过:`,t)}}function As(){try{lastAppliedPaletteSig="";const t=document.documentElement;if(!t)return;t.removeAttribute("data-st-pw-theme");for(const e of ks)t.style.removeProperty(e)}catch{}}function Ca(){Se();let t=0;const e=()=>{t||(t=window.setTimeout(()=>{t=0,Se()},180))},a=new MutationObserver(e);document.documentElement&&a.observe(document.documentElement,{attributes:!0,attributeFilter:["class","data-theme"]}),document.body&&a.observe(document.body,{attributes:!0,attributeFilter:["class"]}),r.disposers.push(()=>{t&&clearTimeout(t),a.disconnect()})}function Tt(t){const e=String(t??"").trim();if(!e)return"";const a=e.split("/").map(s=>s.trim()).filter(Boolean);return a.length===0?"":a.length===1?a[0]:`${a[0]}/${a.slice(1).join("·")}`}function nt(t){const e=Tt(t),a=e.indexOf("/");return a>0&&a<e.length-1?{fullName:e,parent:e.slice(0,a),child:e.slice(a+1),isSubgroup:!0}:{fullName:e,parent:e,child:"",isSubgroup:!1}}function Kt(t){const e=new Map;for(const o of t){const n=nt(o.name);n.isSubgroup&&e.set(n.parent,(e.get(n.parent)||0)+1)}const a=[],s=new Map;for(const o of t){const n=nt(o.name),i=(e.get(n.parent)||0)>0;if(!n.isSubgroup&&!i){a.push({kind:"leaf",key:o.name,sectionId:o.id,group:o,uniqueCount:o.members.length});continue}let l=s.get(n.parent);l||(l={kind:"parent",key:n.parent,parentName:n.parent,sectionId:`gparent:${n.parent}`,directGroup:null,children:[],uniqueMemberIds:new Set,uniqueCount:0},s.set(n.parent,l),a.push(l));for(const d of o.members)l.uniqueMemberIds.add(d.avatarId);l.uniqueCount=l.uniqueMemberIds.size,n.isSubgroup?l.children.push({childName:n.child,group:o}):l.directGroup=o}return a}function Cs(t){const e=[],a=new Set,s=o=>{const n=nt(o);!n.parent||a.has(n.parent)||(a.add(n.parent),e.push(n.parent))};for(const o of t?.groups||[])s(o);for(const o of Object.values(t?.profiles||{}))for(const n of it(o))s(n);return e}function Fe(t){if(!(t instanceof Map)||t.size===0)return!1;const e=Q(),a=n=>t.has(n)?t.get(n):n,s=[],o=new Set;for(const n of e.groups||[]){const i=Tt(a(n));i&&!o.has(i)&&(o.add(i),s.push(i))}for(const n of t.values()){const i=Tt(n);i&&!o.has(i)&&(o.add(i),s.push(i))}e.groups=s;for(const n of Object.values(e.profiles||{})){if(!n||typeof n!="object")continue;const i=it(n);i.some(l=>t.has(l))&&Ht(n,i.map(a))}if(r.activeFilter.startsWith("group:")){const n=r.activeFilter.slice(6);if(t.has(n)){const i=Tt(t.get(n)),l=nt(n),d=nt(i);!l.isSubgroup&&d.isSubgroup?r.activeFilter=`gparent:${d.parent}`:i&&(r.activeFilter=`group:${i}`)}}for(const n of t.values()){const i=nt(n);i.isSubgroup&&r.collapsedSections.delete(`gparent:${i.parent}`),i.fullName&&r.collapsedSections.delete(`group:${i.fullName}`)}return!0}function Ea(t,e=""){const a=[],s=new Set,o=n=>{const i=Tt(n);!i||s.has(i)||(s.add(i),a.push(i))};if(Array.isArray(t))for(const n of t)o(n);else typeof e=="string"&&e.trim()&&o(e);return a}function it(t){return!t||typeof t!="object"?[]:Ea(t.groups,t.group)}function Ht(t,e){if(!t||typeof t!="object")return[];const a=Ea(Array.isArray(e)?e:[e]);return t.groups=a,t.group=a[0]||"",a}function He(t,e){const a=String(e??"").trim();return a?it(t).includes(a):!1}function Jt(t,e){const a=String(e??"").trim();if(!a||!t)return it(t);const s=it(t);return s.includes(a)||s.push(a),Ht(t,s)}function ce(t,e){const a=String(e??"").trim();if(!a||!t)return it(t);const s=it(t).filter(o=>o!==a);return Ht(t,s)}function La(t,{excludeGroup:e="",maxVisible:a=1}={}){const s=it(t),o=e?s.filter(d=>d!==e):s;if(o.length===0)return"";const n=o.slice(0,a),i=o.length-n.length,l=e?"也在:":"";return n.map(d=>`<span class="st-pw-tiny-tag" title="所属分组：${y(s.join(" / "))}">${l}${q(d)}</span>`).join("")+(i>0?`<span class="st-pw-tiny-tag" title="所属分组：${y(s.join(" / "))}">+${i}组</span>`:"")}function lt(t){const e=Q();e.profiles[t]||(e.profiles[t]={favorite:!1,group:"",groups:[],tags:[],boundCharacters:[],note:"",extraWorldbooks:[],traits:[],presets:[],activePresetId:"",lastUsedAt:0,usageStats:{chats:{},extraLiveMs:0}});const a=e.profiles[t];return typeof a.favorite!="boolean"&&(a.favorite=!1),typeof a.group!="string"&&(a.group=""),Ht(a,Array.isArray(a.groups)?a.groups:a.group?[a.group]:[]),Array.isArray(a.tags)||(a.tags=[]),Array.isArray(a.boundCharacters)||(a.boundCharacters=[]),typeof a.note!="string"&&(a.note=""),Array.isArray(a.extraWorldbooks)||(a.extraWorldbooks=[]),Array.isArray(a.traits)||(a.traits=[]),Array.isArray(a.presets)||(a.presets=[]),typeof a.activePresetId!="string"&&(a.activePresetId=""),typeof a.lastUsedAt!="number"&&(a.lastUsedAt=0),(!a.usageStats||typeof a.usageStats!="object")&&(a.usageStats={chats:{},extraLiveMs:0}),(!a.usageStats.chats||typeof a.usageStats.chats!="object")&&(a.usageStats.chats={}),typeof a.usageStats.extraLiveMs!="number"&&(a.usageStats.extraLiveMs=0),a}function Be(t){const e=Math.max(0,Number(t)||0);return e<=0?"0分":e<6e4?"<1分":e<36e5?`${Math.round(e/6e4)}分`:`${(e/36e5).toFixed(1).replace(/\.0$/,"")}h`}function ze(t){const e=Math.max(0,Number(t)||0);if(e<=0)return"0 分";if(e<6e4)return`${Math.max(1,Math.round(e/1e3))} 秒`;const a=Math.floor(e/6e4);if(a<60){const n=Math.round(e%6e4/1e3);return n>0?`${a} 分 ${n} 秒`:`${a} 分钟`}const s=Math.floor(a/60),o=a%60;return o>0?`${s} 小时 ${o} 分`:`${s} 小时`}function kt(t){const e=lt(t),a=Object.values(e.usageStats?.chats||{}).filter(p=>p&&typeof p=="object"&&p.charName),s=new Map;let o=0,n=0,i=0,l=Math.max(0,Number(e.usageStats?.extraLiveMs)||0),d=0;for(const p of a){o++;const h=Math.max(0,Number(p.userMsgs)||0),g=Math.max(0,Number(p.aiMsgs)||0),A=Math.max(0,Number(p.durationMs)||0),f=Math.max(0,Number(p.lastChatAt)||0);n+=h,i+=g,l+=A,f>d&&(d=f);const k=String(p.charName).trim().toLowerCase();s.has(k)||s.set(k,{charName:p.charName,charAvatar:p.charAvatar||"",chatCount:0,userMsgs:0,aiMsgs:0,durationMs:0,lastChatAt:0});const $=s.get(k);$.chatCount++,$.userMsgs+=h,$.aiMsgs+=g,$.durationMs+=A,f>$.lastChatAt&&($.lastChatAt=f)}const u=[...s.values()].sort((p,h)=>h.durationMs-p.durationMs||h.chatCount-p.chatCount);return{charCount:u.length,chatCount:o,userMsgs:n,aiMsgs:i,totalMsgs:n+i,durationMs:l,lastChatAt:d,byCharacter:u}}function $t(){try{const t=Q();t.collapsedSections=[...r.collapsedSections],O()}catch{}}function Dt(t){try{const e=Q();return Array.isArray(e.collapsedRightBlocks)&&e.collapsedRightBlocks.includes(t)}catch{return!1}}function Es(t){if(!t)return;const e=Q();Array.isArray(e.collapsedRightBlocks)||(e.collapsedRightBlocks=[]);const a=e.collapsedRightBlocks.indexOf(t);a!==-1?e.collapsedRightBlocks.splice(a,1):e.collapsedRightBlocks.push(t),O(),F()}function pt(t,e="default"){if(!Array.isArray(t)||t.length<=1||!e||e==="default")return t;const a=new Map,s=o=>(a.has(o.avatarId)||a.set(o.avatarId,kt(o.avatarId)),a.get(o.avatarId));return[...t].sort((o,n)=>{if(e==="fav"){const i=!!o.meta?.favorite,l=!!n.meta?.favorite;if(i!==l)return i?-1:1}else if(e==="recent"){const i=s(o),l=s(n),d=Math.max(Number(o.meta?.lastUsedAt)||0,i.lastChatAt||0,o.isActive?1:0),u=Math.max(Number(n.meta?.lastUsedAt)||0,l.lastChatAt||0,n.isActive?1:0);if(u!==d)return u-d}else if(e==="duration"){const i=s(o),l=s(n);if(l.durationMs!==i.durationMs)return l.durationMs-i.durationMs;if(l.chatCount!==i.chatCount)return l.chatCount-i.chatCount}else if(e==="chats"){const i=s(o),l=s(n);if(l.chatCount!==i.chatCount)return l.chatCount-i.chatCount;if(l.charCount!==i.charCount)return l.charCount-i.charCount;if(l.durationMs!==i.durationMs)return l.durationMs-i.durationMs}else if(e==="name")return String(o.name||"").localeCompare(String(n.name||""),"zh-CN",{numeric:!0,sensitivity:"base"});return 0})}function ke(t,e=!1){const a=[...new Set((t.groups||[]).map(o=>Tt(o)).filter(Boolean))];for(const o of Object.values(t.profiles||{}))for(const n of it(o))n&&!a.includes(n)&&a.push(n);if(!e)return a;const{customGroups:s}=Xt(st());return wa([...new Set([...a,...s.map(o=>o.name)])],Array.isArray(t.wardrobeGroupOrder)?t.wardrobeGroupOrder:[])}function Ge(t,e){const a=new Set(ke(t));t.groups=e.filter(s=>a.has(s)),t.wardrobeGroupOrder=e,F(),O(),B()}function Ls(t,e){const a=Tt(t);if(!a)return;const s=Q(),o=ke(s,!0),n=nt(a);if(n.isSubgroup){const i=[];for(let u=0;u<o.length;u++){const p=nt(o[u]);p.isSubgroup&&p.parent===n.parent&&i.push(u)}const l=i.findIndex(u=>o[u]===a);if(l===-1)return;const d=i.map(u=>o[u]);if(e==="top"&&l>0)d.splice(l,1),d.unshift(a);else if(e==="up"&&l>0)[d[l-1],d[l]]=[d[l],d[l-1]];else if(e==="down"&&l<d.length-1)[d[l+1],d[l]]=[d[l],d[l+1]];else return;i.forEach((u,p)=>{o[u]=d[p]}),Ge(s,o);return}Ia(a,e)}function Ia(t,e){const a=String(t||"").trim();if(!a)return;const s=Q(),o=ke(s,!0),n=[],i=new Map;for(const d of o){const u=nt(d).parent;let p=i.get(u);p||(p={key:u,items:[]},i.set(u,p),n.push(p)),p.items.push(d)}const l=n.findIndex(d=>d.key===a);if(l!==-1){if(e==="top"&&l>0){const[d]=n.splice(l,1);n.unshift(d)}else if(e==="up"&&l>0)[n[l-1],n[l]]=[n[l],n[l-1]];else if(e==="down"&&l<n.length-1)[n[l+1],n[l]]=[n[l],n[l+1]];else return;Ge(s,n.flatMap(d=>d.items))}}const xa=new Set(["","unused","system","assistant","{{user}}","<user>"]);function Ve(t){if(t==null||t==="")return 0;if(typeof t=="number"&&Number.isFinite(t)&&t>0)return t<1e11?Math.round(t*1e3):t;const e=String(t).trim();if(!e)return 0;if(/^\d{10,13}$/.test(e)){const i=Number(e);if(Number.isFinite(i)&&i>0)return i<1e11?i*1e3:i}const a=Date.parse(e);if(Number.isFinite(a)&&a>0)return a;const s=e.replace(/(\d)(am|pm)\b/i,"$1 $2");if(s!==e){const i=Date.parse(s);if(Number.isFinite(i)&&i>0)return i}const o=e.match(/(\d{4})[-/](\d{1,2})[-/](\d{1,2})\s*@?\s*(\d{1,2})h\s*(\d{1,2})m(?:\s*(\d{1,2})s)?/i);if(o)return new Date(Number(o[1]),Number(o[2])-1,Number(o[3]),Number(o[4]),Number(o[5]),Number(o[6]||0)).getTime();const n=e.match(/(\d{4})年(\d{1,2})月(\d{1,2})日\s*(\d{1,2}):(\d{1,2})(?::(\d{1,2}))?/);return n?new Date(Number(n[1]),Number(n[2])-1,Number(n[3]),Number(n[4]),Number(n[5]),Number(n[6]||0)).getTime():0}function Ke(t){let e=String(t||"").trim();if(!e)return"";e=e.replace(/\\/g,"/");const a=e.lastIndexOf("/");a!==-1&&(e=e.slice(a+1));const s=e.indexOf("?");s!==-1&&(e=e.slice(0,s));const o=e.indexOf("#");return o!==-1&&(e=e.slice(0,o)),e.trim()}function Is(t){if(!t||typeof t=="boolean")return"";const e=String(t).trim();if(!e)return"";const a=e.toLowerCase();if(a==="false"||a==="true"||a==="null"||a==="undefined"||a==="unused")return"";if(e.includes("?"))try{const n=new URL(e,globalThis.location?.origin&&globalThis.location.origin!=="null"?globalThis.location.origin:"http://127.0.0.1/"),i=n.searchParams.get("file")||n.searchParams.get("avatar")||"";if(i.trim())return Ke(i)}catch{}let s=e;try{s=decodeURIComponent(e)}catch{}const o=Ke(s);return!o||o.toLowerCase()==="thumbnail"?"":o}function xs(t,e,a,s){const o=Is(t)||Ke(t);if(!o)return"";if(e.has(o))return o;const n=o.toLowerCase();if(a.has(n))return a.get(n);const i=n.replace(/\.(png|webp|jpg|jpeg|gif|avif)$/i,"");return i&&s.has(i)?s.get(i):""}function Je({charName:t,charAvatar:e,chatId:a,headerObj:s,messages:o,allPersonas:n,fallbackAvatarId:i="",unattributedUserFallbackId:l=""}){if(!t||!a||!Array.isArray(o)||o.length===0)return!1;const d=new Map(n.map(j=>[j.avatarId,j])),u=new Map(n.map(j=>[j.avatarId.toLowerCase(),j.avatarId])),p=new Map;for(const j of n){const W=j.avatarId.toLowerCase().replace(/\.(png|webp|jpg|jpeg|gif|avif)$/i,"");W&&!p.has(W)&&p.set(W,j.avatarId)}const h=j=>xs(j,d,u,p),g=j=>{const W=String(j||"").trim().toLowerCase();if(!W||xa.has(W))return null;let Z=n.filter(X=>X.name.trim().toLowerCase()===W);return Z.length===0&&(Z=n.filter(X=>X.title&&X.title.trim().toLowerCase()===W)),Z.length===0?null:Z.length===1?Z[0].avatarId:(Z.find(X=>X.meta.boundCharacters.some(x=>x.toLowerCase()===t.toLowerCase()))||Z[0]).avatarId},A=h(i),f=h(l),k=s?.chat_metadata||{};let $="";const _=h(k?.luker_last_user_persona?.avatar),v=h(k?.persona||k?.user_avatar||k?.tainted_persona);_?$=_:v?$=v:k?.luker_last_user_persona?.name?$=g(k.luker_last_user_persona.name)||"":s?.user_name&&!xa.has(String(s.user_name).trim().toLowerCase())&&($=g(s.user_name)||"");const b=[];let S=0,E=0,L=0,N=0;const c=new Map;for(const j of o){if(!j||typeof j!="object"||j.is_system)continue;const W=Ve(j.send_date??j.timestamp??j.date);W>0&&(b.push(W),W>N&&(N=W));const Z=Ve(j.gen_started??j.extra?.gen_started),X=Ve(j.gen_finished??j.extra?.gen_finished);if(Z>0&&X>Z&&X-Z<6e5&&(S+=X-Z),j.is_user){E++;let x=h(j.force_avatar)||h(j.extra?.persona||j.persona);!x&&j.name&&(x=g(j.name)||""),x||(x=$||A),x||(String(j.name||"").trim().toLowerCase()==="user"&&d.has("user-default.png")?x="user-default.png":f&&(x=f)),x&&d.has(x)&&c.set(x,(c.get(x)||0)+1)}else L++}if(c.size===0){const j=$||A;j&&d.has(j)&&(E>0||L>0)&&c.set(j,E)}if(c.size===0)return!1;b.sort((j,W)=>j-W);let m=0;if(b.length>=2){for(let j=1;j<b.length;j++){const W=b[j]-b[j-1];W>0&&(m+=W<=10*6e4?W:9e4)}m+=45e3}else(E>0||L>0)&&(m=E*6e4+L*2e4);const w=Math.max(m,S),C=Math.max(1,[...c.values()].reduce((j,W)=>j+W,0)),P=`${e||t}::${a}`;let M=!1;for(const[j,W]of c.entries()){const Z=c.size===1?1:Math.max(.1,W/C),X=lt(j),x=X.usageStats.chats[P],R=Math.round(w*Z),D=Math.round(L*Z),z=Math.max(x?.durationMs||0,R),et=N||x?.lastChatAt||Date.now();(!x||x.userMsgs!==W||x.aiMsgs!==D||z-(x.durationMs||0)>=3e4||x.charName!==t)&&(M=!0),X.usageStats.chats[P]={charName:t,charAvatar:e||"",chatId:a,userMsgs:W,aiMsgs:D,durationMs:z,lastChatAt:et}}return M}function Ta(t){if(Array.isArray(t))return t;if(t&&typeof t=="object"){if(Array.isArray(t.messages))return t.messages;if(Array.isArray(t.chat))return t.chat}return[]}function Bt(){try{const t=Y(),e=Array.isArray(t.chat)?t.chat:[];if(e.length===0)return;let a="",s="",o="";if(t.groupId){const u=(Array.isArray(t.groups)?t.groups:[]).find(h=>String(h?.id)===String(t.groupId));if(!u)return;const p=String(u.name||u.id||"").trim();if(!p)return;a=`${p} (群聊)`,s=String(u.avatar_url||`group:${u.id}`).trim(),o=String(u.chat_id||t.chatId||(typeof t.getCurrentChatId=="function"?t.getCurrentChatId():"")||"").replace(/\.jsonl$/i,"").trim()}else{const u=At();if(!u?.name)return;const p=(Array.isArray(t.characters)?t.characters:[])[u.index];a=u.name,s=u.avatar,o=String(t.chatId||p?.chat||(typeof t.getCurrentChatId=="function"?t.getCurrentChatId():"")||"").replace(/\.jsonl$/i,"").trim()}if(!o)return;const n=st();if(n.length===0)return;const i=ht(),l=t.powerUserSettings||globalThis.power_user||{},d=i||l.default_persona||n[0]?.avatarId||"";Je({charName:a,charAvatar:s,chatId:o,headerObj:{user_name:t.name1,chat_metadata:t.chatMetadata||globalThis.chat_metadata||{}},messages:e,allPersonas:n,fallbackAvatarId:i,unattributedUserFallbackId:d})&&(F(),O())}catch(t){console.warn(`[${tt}] 记录当前聊天统计跳过:`,t)}}function Ye(t=document.querySelector("#stm_pw_wardrobe_modal")){const e=t?.querySelector(".st-pw-scan-status");if(!e)return;const a=r.wardrobeScanProgress;e.hidden=!a,e.querySelector("[data-pw-scan-label]").textContent=a?.name?`正在扫描统计 · ${a.name}`:"正在扫描统计",e.querySelector("[data-pw-scan-count]").textContent=a?.total?`${a.current} / ${a.total}`:"";const s=e.querySelector("progress");a?.total?(s.max=a.total,s.value=a.current):s.removeAttribute("value"),t.querySelector(".st-pw-home-scan-btn").disabled=r.isScanningHistory,t.querySelector(".st-pw-scan-indicator").hidden=!a}function Qe(t,e,a){r.wardrobeScanProgress={current:t,total:e,name:a},Ye()}async function qa({silent:t=!1}={}){if(!r.isScanningHistory){r.isScanningHistory=!0,t||(r.scanProgressText="准备扫描…",Qe(0,0,""),F(),B());try{await ft();const e=Y(),a=typeof e.getRequestHeaders=="function"?e.getRequestHeaders():{"Content-Type":"application/json"};let s=Array.isArray(e.characters)?e.characters:[];if(s.length>0)r.cachedHostCharacters=s;else try{const g=await fetch("/api/characters/all",{method:"POST",headers:a,body:JSON.stringify({})});if(g.ok){const A=await g.json();Array.isArray(A)&&A.length>0&&(s=A,r.cachedHostCharacters=A)}}catch{}const o=Array.isArray(e.groups)?e.groups:[],n=st(),i=e.powerUserSettings||globalThis.power_user||{},l=ht(),d=i.default_persona||l||(n.length===1?n[0].avatarId:"");let u=0,p=0;const h=s.length+o.length;for(let g=0;g<s.length;g++){const A=s[g],f=String(A?.name||"").trim(),k=String(A?.avatar||"").trim();if(!f||!k)continue;t||(r.scanProgressText=`扫描中 (${g+1}/${h})：${f}`,Qe(g+1,h,f),xt({forceRight:!0}));let $=[];try{const S=await fetch("/api/characters/chats",{method:"POST",headers:a,body:JSON.stringify({avatar_url:k,ch_name:f,metadata:!0})});if(S.ok){const E=await S.json();$=Array.isArray(E)?E:Object.values(E||{})}}catch{}if(!Array.isArray($)||$.length===0)continue;let _=!1;const v=n.filter(S=>S.meta.boundCharacters.some(E=>E.toLowerCase()===f.toLowerCase())),b=v.length===1?v[0].avatarId:"";for(const S of $){const E=String(S?.file_name||S?.file_id||"").trim();if(!E)continue;const L=E.replace(/\.jsonl$/i,"");try{const N=await fetch("/api/chats/get",{method:"POST",headers:a,body:JSON.stringify({ch_name:f,file_name:L,avatar_url:k,allow_not_found:!0})});if(!N.ok)continue;const c=Ta(await N.json());if(!Array.isArray(c)||c.length===0)continue;const m=c[0],w=m&&typeof m=="object"&&!Object.hasOwn(m,"mes")&&(Object.hasOwn(m,"user_name")||Object.hasOwn(m,"chat_metadata")),C=w?{...m,chat_metadata:{...S?.chat_metadata||{},...m.chat_metadata||{}}}:{chat_metadata:S?.chat_metadata||{}},P=w?c.slice(1):c;if(P.length===0)continue;Je({charName:f,charAvatar:k,chatId:L,headerObj:C,messages:P,allPersonas:n,fallbackAvatarId:b,unattributedUserFallbackId:b||d})&&(p++,_=!0)}catch{}}_&&u++}for(let g=0;g<o.length;g++){const A=o[g],f=String(A?.name||A?.id||"").trim();if(!f)continue;const k=`${f} (群聊)`;t||Qe(s.length+g+1,h,k);const $=String(A?.avatar_url||`group:${A.id}`).trim(),_=new Set;if(A?.chat_id&&_.add(String(A.chat_id).replace(/\.jsonl$/i,"").trim()),Array.isArray(A?.chats))for(const E of A.chats){const L=String(E||"").replace(/\.jsonl$/i,"").trim();L&&_.add(L)}if(_.size===0)continue;const v=n.filter(E=>E.meta.boundCharacters.some(L=>L.toLowerCase()===f.toLowerCase())),b=v.length===1?v[0].avatarId:"";let S=!1;for(const E of _)try{const L=await fetch("/api/chats/group/get",{method:"POST",headers:a,body:JSON.stringify({id:E,allow_not_found:!0})});if(!L.ok)continue;const N=Ta(await L.json());if(!Array.isArray(N)||N.length===0)continue;const c=N[0],m=c&&typeof c=="object"&&!Object.hasOwn(c,"mes")&&(Object.hasOwn(c,"user_name")||Object.hasOwn(c,"chat_metadata")),w=m?c:{chat_metadata:{}},C=m?N.slice(1):N;if(C.length===0)continue;Je({charName:k,charAvatar:$,chatId:E,headerObj:w,messages:C,allPersonas:n,fallbackAvatarId:b,unattributedUserFallbackId:b||d})&&(p++,S=!0)}catch{}S&&u++}if(Bt(),s.length>0||o.length>0){const g=Q();g._autoScannedStatsVersion=2}O(),t||globalThis.toastr?.success?.(`历史统计回溯完成：共扫描识别 ${u} 个角色/群聊、${p} 个聊天档`)}catch(e){console.error(`[${tt}] 历史聊天扫描异常:`,e),t||globalThis.toastr?.error?.(`扫描出错：${e.message}`)}finally{r.isScanningHistory=!1,r.scanProgressText="",r.wardrobeScanProgress=null,Ye(),F(),B()}}}function de(t=500){if(!(r.isScanningHistory||r.hasCompletedAutoStatsScan)){if(Q()._autoScannedStatsVersion===2){r.hasCompletedAutoStatsScan=!0;return}r.autoStatsScanTimerId||(r.autoStatsScanTimerId=setTimeout(async()=>{if(r.autoStatsScanTimerId=null,!(r.isScanningHistory||r.hasCompletedAutoStatsScan))try{r.hasCompletedAutoStatsScan=!0,await qa({silent:!0})}catch{}},t))}}function Yt(){try{const t=Y(),e=Array.isArray(t.characters)&&t.characters.length>0?t.characters:r.cachedHostCharacters,a=t.characterId!==void 0&&t.characterId!==null?Number(t.characterId):-1,s=o=>o?typeof t.getThumbnailUrl=="function"?t.getThumbnailUrl("avatar",o):`/characters/${encodeURIComponent(o)}`:"";return e.map((o,n)=>({index:n,name:String(o?.name||"").trim(),avatar:String(o?.avatar||"").trim(),avatarUrl:s(o?.avatar),isCurrent:n===a&&Array.isArray(t.characters)&&t.characters.length>0})).filter(o=>o.name)}catch{return[]}}function At(){return Yt().find(t=>t.isCurrent)||null}function Xe(){const t=new Set;try{const a=Y();if(typeof a.getWorldInfoNames=="function")for(const s of a.getWorldInfoNames())typeof s=="string"&&s.trim()&&t.add(s.trim())}catch{}if(Array.isArray(r.hostWorldInfoModule?.world_names))for(const a of r.hostWorldInfoModule.world_names)typeof a=="string"&&a.trim()&&t.add(a.trim());if(Array.isArray(globalThis.world_names))for(const a of globalThis.world_names)typeof a=="string"&&a.trim()&&t.add(a.trim());const e=["#world_editor_select option","#persona_description_lorebook option","#character_world option"];for(const a of e)document.querySelectorAll(a).forEach(s=>{const o=(s.textContent||"").trim(),n=(s.value||"").trim();o&&!o.startsWith("---")&&!o.startsWith("Select")&&!o.includes("None")&&!o.includes("无")&&n!==""&&t.add(o)});return[...t].sort((a,s)=>a.localeCompare(s,"zh-CN"))}function ht(){if(typeof r.hostPersonasModule?.user_avatar=="string"&&r.hostPersonasModule.user_avatar.trim())return r.hostPersonasModule.user_avatar.trim();if(typeof globalThis.user_avatar=="string"&&globalThis.user_avatar.trim())return globalThis.user_avatar.trim();const t=document.querySelector("#user_avatar_block .avatar-container.selected[data-avatar-id]");if(t)return t.getAttribute("data-avatar-id")||"";try{const e=Y(),a=e.powerUserSettings||globalThis.power_user;if(a?.chat_metadata?.persona)return a.chat_metadata.persona;if(e.chatMetadata?.persona)return e.chatMetadata.persona;if(a?.personas&&typeof a.personas=="object"){const s=Object.entries(a.personas),o=s.find(([i,l])=>{const d=a.persona_descriptions?.[i]?.description??"";return l===e.name1&&d===(a.persona_description??"")});if(o)return o[0];const n=s.find(([i,l])=>l===e.name1);if(n)return n[0]}if(a?.default_persona)return a.default_persona}catch{}return""}function Ts(){if(!r.personaThumbnailUnsupported)try{const t=document.querySelector("#user_avatar_block .avatar-container[data-avatar-id] img[src]")?.getAttribute("src")||"";t&&t.includes("User Avatars/")&&!t.includes("thumbnail")&&(r.personaThumbnailUnsupported=!0)}catch{}}function Ct(t){const e=String(t||"").trim();if(!e)return"img/ai4.png";const a=r.avatarCacheBust.get(e);return`User Avatars/${encodeURIComponent(e)}${a?`?t=${a}`:""}`}function Pa(t){const e=String(t||"").trim();if(!e||e==="none")return"";const a=e.match(/url\((['"]?)(.*?)\1\)/i)?.[2]?.trim()||"";return bt(a)?"":a}function bt(t){const e=String(t||"").trim();return!!(!e||e.includes("R0lGODlhAQAB")||e.includes("R0lGODdhAQAB")||e.includes("iVBORw0KGgoAAAANSUhEUgAAAAEAAAAB")||e.startsWith("data:image/")&&e.length<240||e==="about:blank")}function Ze(t){if(!t||typeof t.getAttribute!="function")return"";for(const e of["data-src","data-lazy-src","data-original","data-url","data-echo","data- lazy"]){const a=String(t.getAttribute(e)||"").trim();if(a&&!bt(a))return a}return""}function Ma(t){if(typeof t!="string")return!1;const e=t.trim();return!e||e.length>2e6||bt(e)?!1:e.startsWith("https://")||e.startsWith("http://")||e.startsWith("data:image/")||e.startsWith("blob:")||e.startsWith("/user/images/")||e.startsWith("user/images/")||e.startsWith("/assets/")||e.startsWith("assets/")?!0:/\.(png|webp|jpg|jpeg|gif|avif|svg)(\?.*)?$/i.test(e)}function Wt(t,e){const a=String(t||"").trim();if(!a||bt(a)||a.endsWith("img/ai4.png")||a==="img/ai4.png")return!1;if(a.startsWith("blob:")||a.startsWith("data:image/"))return!0;const s=String(e||"").trim(),o=encodeURIComponent(s);try{const n=new URL(a,globalThis.location?.href||"http://127.0.0.1/");if(!(!globalThis.location?.origin||globalThis.location.origin==="null"||n.origin===globalThis.location.origin))return!0;const i=n.pathname||"";if(i.endsWith("/thumbnail")&&n.searchParams.get("type")==="persona"){const l=n.searchParams.get("file")||"";return!!(s&&l&&l!==s)}return i.includes("/User%20Avatars/")||i.includes("/User Avatars/")?!!(s&&!i.endsWith(`/${o}`)&&!i.endsWith(`/${s}`)):!0}catch{return!a.includes("thumbnail?type=persona")&&!a.includes(`User Avatars/${o}`)&&!a.includes(`User Avatars/${s}`)}}function qs(t){const e=String(t||"").trim();return!e||e.startsWith("blob:")||bt(e)?!1:e.startsWith("data:image/")?e.length<=48e3:!0}function Ps(){r.avatarCacheSaveTimer&&clearTimeout(r.avatarCacheSaveTimer),r.avatarCacheSaveTimer=setTimeout(()=>{r.avatarCacheSaveTimer=null,O()},1500)}function Qt(t,e){const a=String(t||"").trim(),s=String(e||"").trim();if(!a||!s||bt(s))return!1;const o=r.resolvedExternalAvatars.get(a);r.resolvedExternalAvatars.set(a,s),r.whitePlaceholderIds.delete(a);try{const n=Q();qs(s)&&n.avatarUrlCache[a]!==s&&(n.avatarUrlCache[a]=s,Ps())}catch{}if(o!==s){try{const n=globalThis.CSS?.escape?globalThis.CSS.escape(a):a.replaceAll('"','\\"');document.querySelectorAll(`#st_pw_inline_left_panel img[data-avatar-id="${n}"], #stm_pw_wardrobe_modal img[data-avatar-id="${n}"], #st_pw_native_persona_helper img[data-avatar-id="${n}"]`).forEach(i=>{i.getAttribute("src")!==s&&(i.dataset.triedExt="1",i.classList.remove("st-pw-placeholder-pending"),i.setAttribute("src",s))})}catch{}return!0}return!1}function pe(){let t=0;try{const e=Y(),a=e.powerUserSettings||globalThis.power_user||{},s=a.personas&&typeof a.personas=="object"?a.personas:{},o=a.persona_descriptions&&typeof a.persona_descriptions=="object"?a.persona_descriptions:{},n=new Set([...Object.keys(s),...Object.keys(o),...r.diskAvatarSet instanceof Set?[...r.diskAvatarSet]:[]]);if(n.size===0)return 0;const i=u=>{if(Ma(u))return u.trim();if(u&&typeof u=="object"&&!Array.isArray(u)){for(const p of["avatarUrl","avatar_url","cloudAvatar","cloud_avatar","customAvatar","custom_avatar","url","src","image","img","icon"])if(Ma(u[p]))return u[p].trim()}return""};for(const u of n){const p=o[u];if(!p||typeof p!="object")continue;const h=i(p);h&&Wt(h,u)&&Qt(u,h)&&t++}const l=(u,p=0)=>{if(!u||typeof u!="object"||p>3)return;if(Array.isArray(u)){if(u.length>2e3)return;for(const g of u){if(!g||typeof g!="object")continue;const A=String(g.avatarId||g.avatar||g.id||g.key||g.file||"").trim();if(A&&n.has(A)){const f=i(g);f&&Wt(f,A)&&Qt(A,f)&&t++}}return}const h=Object.entries(u);if(!(h.length>3e3))for(const[g,A]of h){if(n.has(g)){const f=i(A);if(f&&Wt(f,g)){Qt(g,f)&&t++;continue}}A&&typeof A=="object"&&l(A,p+1)}},d=e.extensionSettings||{};for(const[u,p]of Object.entries(d))u===tt||!p||typeof p!="object"||l(p,0);if(typeof globalThis.localStorage<"u")for(let u=0;u<globalThis.localStorage.length;u++){const p=globalThis.localStorage.key(u)||"";if(!/avatar|persona|tuchuang|cloud|img|pic|图床|头像|人设/i.test(p)||p.includes(tt))continue;const h=globalThis.localStorage.getItem(p)||"";if(!(!h||h.length>2e6||h[0]!=="{"&&h[0]!=="["))try{l(JSON.parse(h),0)}catch{}}}catch{}return t}function Na(t){try{if(!(t instanceof HTMLImageElement)||!t.complete)return!1;const e=t.naturalWidth||0,a=t.naturalHeight||0;if(e===0||a===0)return!1;if(e<=4&&a<=4)return!0;if(!r._probeCanvas&&typeof document.createElement=="function"){const g=document.createElement("canvas");typeof g.getContext=="function"&&(g.width=6,g.height=6,r._probeCanvas=g)}const s=r._probeCanvas?.getContext?.("2d",{willReadFrequently:!0});if(!s)return!1;s.clearRect(0,0,6,6),s.drawImage(t,0,0,6,6);const o=s.getImageData(0,0,6,6).data;let n=255,i=0,l=255,d=0,u=255,p=0,h=255;for(let g=0;g<o.length;g+=4){const A=o[g],f=o[g+1],k=o[g+2],$=o[g+3];A<n&&(n=A),A>i&&(i=A),f<l&&(l=f),f>d&&(d=f),k<u&&(u=k),k>p&&(p=k),$<h&&(h=$)}return h===0&&i===0&&d===0&&p===0||h>=240&&n>=235&&l>=235&&u>=235&&i-n<=6&&d-l<=6&&p-u<=6}catch{return!1}}function ue(){let t=0;try{const e=document.querySelector("#user_avatar_block");if(!e)return 0;e.querySelectorAll(".avatar-container[data-avatar-id]").forEach(a=>{const s=a.getAttribute("data-avatar-id")?.trim();if(!s)return;const o=a.querySelector(".avatar"),n=a.querySelectorAll("img");for(const i of n){const l=Ze(i),d=[l,i.getAttribute("src"),i.currentSrc];for(const p of d){const h=String(p||"").trim();if(!(!h||bt(h))&&Wt(h,s)){Qt(s,h)&&t++;return}}const u=String(l||i.currentSrc||i.getAttribute("src")||"").trim();if(u&&!bt(u)&&r.whitePlaceholderIds.has(s)&&(l||i.complete&&i.naturalWidth>4&&!Na(i))){r.whitePlaceholderIds.delete(s),r.avatarCacheBust.set(s,Date.now()),Qt(s,`${u}${u.includes("?")?"&":"?"}t=${Date.now()}`),t++;return}}for(const i of[o,a]){if(!i)continue;const l=Pa(i.style?.backgroundImage);if(l&&Wt(l,s)){Qt(s,l)&&t++;return}}})}catch{}return t}function Ae(t){t&&(t.classList?.remove?.("st-pw-left-taken","st-pw-harvesting-col"),Array.from(t.children||[]).forEach(e=>{!e||!e.style||e.dataset?.stPwHiddenNative==="1"&&(delete e.dataset.stPwHiddenNative,e.style.removeProperty?.("display"),e.style.removeProperty?.("position"),e.style.removeProperty?.("left"),e.style.removeProperty?.("top"),e.style.removeProperty?.("width"),e.style.removeProperty?.("height"),e.style.removeProperty?.("overflow"),e.style.removeProperty?.("opacity"),e.style.removeProperty?.("pointer-events"),e.style.removeProperty?.("clip-path"),e.style.removeProperty?.("z-index"))}))}function ta(t){if(t){if(!Q().enhanceNativePersonaPanel||r.useRawNativeLeftList){Ae(t);return}t.classList?.add?.("st-pw-left-taken"),r.isHarvestingAvatars?t.classList?.add?.("st-pw-harvesting-col"):t.classList?.remove?.("st-pw-harvesting-col"),Array.from(t.children||[]).forEach(e=>{!e||!e.style||e.id==="st_pw_inline_left_panel"||e.id==="form_upload_avatar"||(e.dataset&&(e.dataset.stPwHiddenNative="1"),r.isHarvestingAvatars&&e.id==="user_avatar_block"?(e.style.removeProperty?.("display"),e.style.setProperty?.("position","fixed","important"),e.style.setProperty?.("left","0","important"),e.style.setProperty?.("top","0","important"),e.style.setProperty?.("width","1px","important"),e.style.setProperty?.("height","1px","important"),e.style.setProperty?.("overflow","hidden","important"),e.style.setProperty?.("opacity","0.0001","important"),e.style.setProperty?.("pointer-events","none","important"),e.style.setProperty?.("clip-path","inset(50%)","important"),e.style.setProperty?.("z-index","-9999","important")):e.style.setProperty?.("display","none","important"))})}}async function ea({manual:t=!1}={}){if(pe(),ue(),r.isHarvestingAvatars||!t&&r.hasCompletedFullHarvestThisSession&&r.whitePlaceholderIds.size===0)return;r.isHarvestingAvatars=!0,r.hasCompletedFullHarvestThisSession=!0;const e=r.resolvedExternalAvatars.size,a=document.querySelector("#PersonaManagement"),s=document.querySelector("#PersonaManagement .persona_management_left_column"),o=!!(a&&a.classList.contains("closedDrawer"));o&&a.classList.add("st-pw-harvesting-drawer"),ta(s);try{await yt();const n=Y().accountStorage||globalThis.localStorage,i="Personas_PerPage",l=n?.getItem?.(i)??null;if(!r.useRawNativeLeftList&&typeof r.hostPersonasModule?.getUserAvatars=="function")try{n?.setItem?.(i,"1000"),await r.hostPersonasModule.getUserAvatars(!0,ht())}catch(d){console.warn(`[${tt}] 唤醒原生 getUserAvatars 采集跳过:`,d)}finally{l!=null?n?.setItem?.(i,String(l)):n?.removeItem?.(i)}for(const d of[120,450,1100,2400])await new Promise(u=>setTimeout(u,d)),pe(),ue()}finally{o&&a&&a.classList.remove("st-pw-harvesting-drawer"),r.isHarvestingAvatars=!1,ta(s)}if(t){const n=Math.max(0,r.resolvedExternalAvatars.size-e);F(),B(),globalThis.toastr?.success?.(n>0?`已同步捕获 ${n} 个云端/美化头像（共缓存 ${r.resolvedExternalAvatars.size} 个）`:"已同步刷新人设与头像列表")}}function aa(t=220){r.isHarvestingAvatars||r.hasCompletedFullHarvestThisSession||r.harvestTimerId||(r.harvestTimerId=setTimeout(()=>{r.harvestTimerId=null,ea({manual:!1})},t))}function Ms(){if(typeof MutationObserver>"u")return;const t=document.querySelector("#PersonaManagement");if(!t)return;let e=null;const a=()=>{e&&clearTimeout(e),e=setTimeout(()=>{e=null,ue()>0&&!r.hasCompletedFullHarvestThisSession&&aa(180)},80)},s=new MutationObserver(o=>{let n=!1,i=!1;const l=document.querySelector("#user_avatar_block");for(const d of o)d.target===t&&d.attributeName==="class"?t.classList.contains("openDrawer")&&(n=!0):l&&(d.target===l||l.contains(d.target))&&(i=!0);n?(xt(),a()):i&&a()});s.observe(t,{attributes:!0,attributeFilter:["class","src","style","data-src","data-lazy-src"],childList:!0,subtree:!0}),r.disposers.push(()=>{e&&clearTimeout(e),s.disconnect()})}function Ce(t){const e=String(t||"").trim();if(!e)return"img/ai4.png";Ts();const a=r.avatarCacheBust.get(e);if(!a){const s=r.resolvedExternalAvatars.get(e);if(s&&!bt(s))return s;try{const o=globalThis.CSS?.escape?globalThis.CSS.escape(e):e.replaceAll('"','\\"'),n=document.querySelector(`#user_avatar_block .avatar-container[data-avatar-id="${o}"]`);if(n){const i=n.querySelector("img"),l=Ze(i);if(l)return Wt(l,e)&&r.resolvedExternalAvatars.set(e,l),l;const d=i?.getAttribute("src")?.trim()||"";if(d&&!bt(d))return Wt(d,e)&&r.resolvedExternalAvatars.set(e,d),d;const u=Pa(n.querySelector(".avatar")?.style?.backgroundImage||n.style?.backgroundImage);if(u&&Wt(u,e))return r.resolvedExternalAvatars.set(e,u),u}}catch{}try{const o=Q().avatarUrlCache?.[e];if(o&&!bt(o))return o}catch{}}if(!r.personaThumbnailUnsupported)try{const s=Y();if(typeof s.getThumbnailUrl=="function"){const o=s.getThumbnailUrl("persona",e);return a?`${o}${o.includes("?")?"&":"?"}t=${a}`:o}}catch{}return Ct(e)}function qt(t){!t||t.dataset.avatarErrBound==="1"||(t.dataset.avatarErrBound="1",t.addEventListener("load",e=>{const a=e.target;if(!(a instanceof HTMLImageElement))return;const s=a.getAttribute("data-avatar-id");if(!s)return;const o=a.getAttribute("src")||"";if(o.endsWith("img/ai4.png")){a.classList.remove("st-pw-placeholder-pending");return}if(bt(o)){const n=Ze(a)||a.getAttribute("data-real-src")||"";if(n&&!bt(n)&&!a.dataset.restoredRealSrc){a.dataset.restoredRealSrc="1",a.classList.remove("b-lazy","lazyload"),a.classList.add("b-loaded","loaded"),a.setAttribute("data-loaded","true"),a.setAttribute("src",n);return}}if(Na(a)){const n=r.resolvedExternalAvatars.get(s)||Q().avatarUrlCache?.[s]||"";if(n&&n!==o&&!a.dataset.triedExt){a.dataset.triedExt="1",a.setAttribute("src",n);return}const i=a.getAttribute("data-fallback-src")||Ct(s);if(!a.dataset.triedDirect&&o!==i&&o.includes("thumbnail")){a.dataset.triedDirect="1",a.setAttribute("src",i);return}a.classList.add("st-pw-placeholder-pending"),r.whitePlaceholderIds.add(s),aa(150)}else a.classList.remove("st-pw-placeholder-pending"),r.whitePlaceholderIds.delete(s)},!0),t.addEventListener("error",e=>{const a=e.target;if(!(a instanceof HTMLImageElement))return;const s=a.getAttribute("data-avatar-id");if(!s)return;const o=a.getAttribute("src")||"",n=a.getAttribute("data-fallback-src")||Ct(s);try{const i=Q();i.avatarUrlCache?.[s]===o&&(delete i.avatarUrlCache[s],r.resolvedExternalAvatars.delete(s),r.hasCompletedFullHarvestThisSession=!1,aa(250))}catch{}if(!a.dataset.triedDirect&&o!==n){a.dataset.triedDirect="1",o.includes("thumbnail")&&o.includes("persona")&&(r.personaThumbnailUnsupported=!0,document.querySelectorAll("img[data-avatar-id][data-fallback-src]").forEach(i=>{const l=i.getAttribute("src")||"",d=i.getAttribute("data-fallback-src")||"";i!==a&&!i.dataset.triedDirect&&d&&l.includes("thumbnail")&&l.includes("persona")&&(i.dataset.triedDirect="1",i.setAttribute("src",d))})),a.setAttribute("src",n);return}a.dataset.triedDefault||(a.dataset.triedDefault="1",a.classList.remove("st-pw-placeholder-pending"),a.setAttribute("src","img/ai4.png"))},!0))}async function sa({targetAvatarId:t=""}={}){if(t){const a=document.querySelector("#avatar_upload_overwrite"),s=document.querySelector("#avatar_upload_file");if(a&&s){a.value=t,s.click();return}ht()!==t&&await be(t,{allowChatAutoLock:!1});const o=document.querySelector("#persona_set_image_button");if(o){o.click();return}return}const e=document.querySelector("#user_avatar_block .avatar_upload");if(e)e.click();else{const a=document.querySelector("#avatar_upload_overwrite");a&&(a.value=""),document.querySelector("#avatar_upload_file")?.click()}}function me(t){if(!t||typeof t!="object")return[];if(typeof r.hostPersonasModule?.getDedicatedPersonaEntriesFromCharacter=="function")try{const a=r.hostPersonasModule.getDedicatedPersonaEntriesFromCharacter(t);if(Array.isArray(a))return a}catch{}const e=t?.data?.extensions?.luker?.dedicated_personas;if(Array.isArray(e))return e;if(typeof t?.json_data=="string"&&t.json_data.trim())try{const a=JSON.parse(t.json_data)?.data?.extensions?.luker?.dedicated_personas;if(Array.isArray(a))return a}catch{}return[]}function st(){let t=null;try{t=Y()}catch{}const e=t?.powerUserSettings||globalThis.power_user||{},a=e.personas&&typeof e.personas=="object"?e.personas:{},s=e.persona_descriptions&&typeof e.persona_descriptions=="object"?e.persona_descriptions:{},o=Array.isArray(t?.characters)&&t.characters.length>0?t.characters:r.cachedHostCharacters,n=Yt(),i=new Map(n.map(_=>[_.avatar,_])),l=new Map(n.map(_=>[_.name.toLowerCase(),_])),d=Array.isArray(t?.groups)?t.groups:[],u=new Map(d.map(_=>[String(_.id),String(_.name||_.id)])),p=ht(),h=new Map,g=r.diskAvatarFetched&&r.diskAvatarSet instanceof Set&&r.diskAvatarSet.size>0;let A=0,f=0;for(const[_,v]of Object.entries(a)){const b=String(_||"").trim();if(!b)continue;const S=b===p;if(g&&!r.diskAvatarSet.has(b)&&!S){A++;continue}const E=s[b]||{},L=String(E.lorebook||S&&e.persona_description_lorebook||""),N=Array.isArray(E.connections)?E.connections:[];h.set(b,{avatarId:b,name:String(v||b),description:String(E.description??(S?e.persona_description??"":"")),lorebook:L,position:E.position,depth:E.depth,role:E.role,title:String(E.title??""),connections:N,lukerDedicatedChars:[],isLukerCharacterOnly:!1,avatarUrl:Ce(b),isActive:S})}const k=(_,v,b)=>{if(h.has(_))return h.get(_);const S=String(v||"").trim().toLowerCase(),E=String(b||"").trim();if(!S)return null;for(const L of h.values())if(L.name.trim().toLowerCase()===S&&L.description.trim()===E)return L;for(const L of h.values())if(L.name.trim().toLowerCase()===S&&(!E||!L.description.trim()))return L;return null};for(const _ of o){const v=String(_?.name||"").trim(),b=String(_?.avatar||"").trim();if(!v)continue;const S=me(_);for(const E of S){const L=String(E?.avatar||"").trim(),N=String(E?.name||L).trim();if(!L&&!N)continue;const c=String(E?.description??""),m=!!(L&&L===p),w=k(L,N,c);if(w)w.avatarId!==L&&f++,w.lukerDedicatedChars.includes(v)||w.lukerDedicatedChars.push(v),!w.description&&c&&(w.description=c),!w.lorebook&&E.lorebook&&(w.lorebook=String(E.lorebook)),m&&(w.isActive=!0);else{const C=L||`luker_dedicated__${v}__${N}.png`;if(g&&L&&!r.diskAvatarSet.has(L)&&!c.trim()&&!m){A++;continue}h.set(C,{avatarId:C,name:N||C,description:String(c||(m?e.persona_description??"":"")),lorebook:String(E.lorebook||m&&e.persona_description_lorebook||""),position:E.position,depth:E.depth,role:E.role,title:String(E.title??""),connections:[],lukerDedicatedChars:[v],lukerCharacterAvatars:b?[b]:[],isLukerCharacterOnly:!0,avatarUrl:Ce(C),isActive:m})}}}if(r.lastExcludedOrphanCount=A,r.lastMergedDuplicateCount=f,document.querySelectorAll("#user_avatar_block .avatar-container[data-avatar-id]").forEach(_=>{const v=_.getAttribute("data-avatar-id");if(!v)return;const b=_.querySelector(".ch_name")?.textContent?.trim()||_.getAttribute("title")||v,S=_.querySelector(".ch_description")?.textContent?.trim()||"",E=Ce(v),L=_.classList.contains("selected")||v===p,N=s[v]||{};if(!h.has(v))h.set(v,{avatarId:v,name:b,description:String(N.description??S),lorebook:String(N.lorebook??""),title:String(N.title??""),connections:Array.isArray(N.connections)?N.connections:[],lukerDedicatedChars:[],isLukerCharacterOnly:!1,avatarUrl:E,isActive:L});else{const c=h.get(v);L&&(c.isActive=!0),E&&(c.avatarUrl=E)}}),!(typeof r.hostPersonasModule?.getDedicatedPersonaEntriesFromCharacter=="function"||typeof r.hostPersonasModule?.setCharacterDedicatedPersonaEntries=="function")&&g){for(const _ of r.diskAvatarSet)if(!h.has(_)){const v=s[_]||{},b=_==="user-default.png"||_===p&&t?.name1?String(t?.name1||"User"):_.replace(/\.(png|webp|jpg|jpeg|gif)$/i,"");h.set(_,{avatarId:_,name:String(a[_]||b),description:String(v.description??(_===p?e.persona_description??"":"")),lorebook:String(v.lorebook??(_===p?e.persona_description_lorebook??"":"")),title:String(v.title??""),connections:Array.isArray(v.connections)?v.connections:[],lukerDedicatedChars:[],isLukerCharacterOnly:!1,avatarUrl:Ce(_),isActive:_===p})}}const $=[...h.values()];for(const _ of $){const v=lt(_.avatarId),b=new Set(v.boundCharacters.filter(Boolean));for(const S of _.lukerDedicatedChars||[])S&&b.add(S);for(const S of _.connections)if(S?.id){if(S.type==="character"){const E=i.get(S.id)?.name||String(S.id).replace(/\.(png|webp|jpg|jpeg)$/i,"");E&&b.add(E)}else if(S.type==="group"){const E=u.get(String(S.id));E&&b.add(E)}}v.boundCharacters=[...b],_.meta=v,_.resolvedChars=v.boundCharacters.map(S=>{const E=l.get(S.toLowerCase());return{name:S,avatar:E?.avatar||"",avatarUrl:E?.avatarUrl||"",isCurrent:!!E?.isCurrent}})}return $}function ra(t){return Tt(String(t||"").replaceAll("/","·"))}function Ee(t){const e=new Map;for(const a of t||[]){const s=ra(a?.name);if(!s)continue;const o=s.toLowerCase();e.has(o)||e.set(o,{name:s,keyLower:o,members:[]}),e.get(o).members.push(a)}return[...e.values()].filter(a=>a.members.length>=2).sort((a,s)=>s.members.length!==a.members.length?s.members.length-a.members.length:a.name.localeCompare(s.name,"zh-CN"))}function Ns(t){const e=Q(),a=Array.isArray(t)?t:st(),s=Ee(a);if(s.length===0)return{groupCount:0,memberCount:0};const o=[...new Set(e.groups.filter(Boolean))];let n=0,i=0;for(const l of s){const d=o.find(p=>{const h=nt(p);return p.toLowerCase()===l.keyLower||h.isSubgroup&&h.child.toLowerCase()===l.keyLower})||l.name;e.groups.includes(d)||e.groups.push(d),Array.isArray(e.excludedAutoSameNames)&&(e.excludedAutoSameNames=e.excludedAutoSameNames.filter(p=>String(p||"").trim().toLowerCase()!==l.keyLower));for(const p of l.members)Jt(lt(p.avatarId),d),i++;r.collapsedSections.delete(`group:${d}`);const u=nt(d);u.isSubgroup&&r.collapsedSections.delete(`gparent:${u.parent}`),n++}return $t(),F(),O(),{groupCount:n,memberCount:i}}function Xt(t){const e=Q(),a=Yt(),s=new Map(a.map(f=>[f.name.toLowerCase(),f])),o=At(),n=new Map;for(const f of t)for(const k of f.meta.boundCharacters){const $=String(k||"").trim();if(!$)continue;const _=$.toLowerCase();if(!n.has(_)){const v=s.get(_);n.set(_,{id:`char:${$}`,type:"character",name:v?.name||$,avatarUrl:v?.avatarUrl||"",isCurrentChar:!!(o&&o.name.toLowerCase()===_),members:[]})}n.get(_).members.push(f)}const i=[...n.values()].sort((f,k)=>f.isCurrentChar!==k.isCurrentChar?f.isCurrentChar?-1:1:k.members.length!==f.members.length?k.members.length-f.members.length:f.name.localeCompare(k.name,"zh-CN")),l=new Set(e.groups.filter(Boolean));for(const f of t)for(const k of it(f.meta))l.add(k);const d=Ee(t),u=new Map,p=new Map;if(e.autoGroupSameName&&d.length>0){const f=new Set((e.excludedAutoSameNames||[]).map($=>String($||"").trim().toLowerCase())),k=[...l];for(const $ of d){const _=k.find(v=>{const b=nt(v);return v.toLowerCase()===$.keyLower||b.isSubgroup&&b.child.toLowerCase()===$.keyLower});_?(u.set($.keyLower,_),p.set(_,{bucket:$,isAutoOnly:!1})):f.has($.keyLower)||(l.add($.name),u.set($.keyLower,$.name),p.set($.name,{bucket:$,isAutoOnly:!0}))}}const h=new Set,g=wa([...l],Array.isArray(e.wardrobeGroupOrder)?e.wardrobeGroupOrder:[]).map(f=>{const k=p.get(f)||null,$=t.filter(v=>{if(He(v.meta,f))return!0;if(e.autoGroupSameName){const b=ra(v.name).toLowerCase();if(b&&u.get(b)===f)return!0}return!1});for(const v of $)h.add(v.avatarId);const _=$.find(v=>v.isActive)||$[0]||null;return{id:`group:${f}`,type:"group",name:f,isSameNameGroup:!!k,isAutoSameNameOnly:!!k?.isAutoOnly,repAvatarUrl:k&&_?_.avatarUrl:"",members:$}}),A=t.filter(f=>f.meta.boundCharacters.length===0&&!h.has(f.avatarId));return{characterGroups:i,customGroups:g,ungroupedMembers:A,sameNameBuckets:d}}async function Pt(t,e,{skipRefresh:a=!1}={}){const s=String(e||"").trim();if(!t||!s)return;const o=lt(t);o.boundCharacters.some(n=>n.toLowerCase()===s.toLowerCase())||o.boundCharacters.push(s);try{const n=Y(),i=Array.isArray(n.characters)&&n.characters.length>0?n.characters:r.cachedHostCharacters,l=At()?.avatar||"",d=i.filter(h=>String(h?.name||"").trim().toLowerCase()===s.toLowerCase()).sort((h,g)=>h?.avatar===l?-1:g?.avatar===l?1:0),u=n.powerUserSettings||globalThis.power_user;if(u){u.persona_allow_multi_connections=!0;const h=document.querySelector("#persona_allow_multi_connections");h&&(h.checked=!0)}const p=typeof r.hostPersonasModule?.setCharacterDedicatedPersonaEntries=="function";for(const h of d)if(p)me(h).length>0&&Object.values(Q().profiles||{}).filter(g=>Array.isArray(g?.boundCharacters)&&g.boundCharacters.some(A=>String(A||"").trim().toLowerCase()===s.toLowerCase())).length>=2&&await r.hostPersonasModule.setCharacterDedicatedPersonaEntries(h.avatar,[],{restoreRemovedToGlobal:!0});else if(h?.avatar&&u){u.persona_descriptions||(u.persona_descriptions={}),u.persona_descriptions[t]||(u.persona_descriptions[t]={description:"",position:0,depth:2,role:0,lorebook:"",title:"",connections:[]}),Array.isArray(u.persona_descriptions[t].connections)||(u.persona_descriptions[t].connections=[]);const g=u.persona_descriptions[t].connections;g.some(A=>A.type==="character"&&A.id===h.avatar)||g.push({type:"character",id:h.avatar})}a||(r.hostPersonasModule?.updatePersonaConnectionsAvatarList?.(),r.hostPersonasModule?.updatePersonaUIStates?.())}catch{}a||(F(),O(),B())}async function Zt(t,e,{skipRefresh:a=!1}={}){const s=String(e||"").trim();if(!t||!s)return;const o=lt(t);o.boundCharacters=o.boundCharacters.filter(n=>n.toLowerCase()!==s.toLowerCase());try{const n=Y(),i=Array.isArray(n.characters)&&n.characters.length>0?n.characters:r.cachedHostCharacters,l=At()?.avatar||"",d=i.filter(p=>String(p?.name||"").trim().toLowerCase()===s.toLowerCase()).sort((p,h)=>p?.avatar===l?-1:h?.avatar===l?1:0),u=n.powerUserSettings||globalThis.power_user;for(const p of d){if(p?.avatar&&typeof r.hostPersonasModule?.setCharacterDedicatedPersonaEntries=="function"){const h=me(p),g=h.filter(A=>String(A?.avatar||"").trim()!==t);g.length!==h.length&&await r.hostPersonasModule.setCharacterDedicatedPersonaEntries(p.avatar,g,{restoreRemovedToGlobal:!0})}p?.avatar&&Array.isArray(u?.persona_descriptions?.[t]?.connections)&&(u.persona_descriptions[t].connections=u.persona_descriptions[t].connections.filter(h=>!(h.type==="character"&&h.id===p.avatar)))}a||(r.hostPersonasModule?.updatePersonaConnectionsAvatarList?.(),r.hostPersonasModule?.updatePersonaUIStates?.())}catch{}a||(F(),O(),B())}function Ft(){const t=new Set(st().map(e=>e.avatarId));for(const e of[...r.multiSelectedIds])t.has(e)||r.multiSelectedIds.delete(e);return[...r.multiSelectedIds]}function he(){const t=r.multiSelectedIds.size,e=t>0;document.querySelectorAll("#st_pw_inline_left_panel .st-pw-persona-item[data-avatar-id], #stm_pw_wardrobe_modal .st-pw-persona-item[data-avatar-id]").forEach(a=>{const s=a.getAttribute("data-avatar-id")||"",o=r.multiSelectedIds.has(s);a.classList.toggle("is-multi-checked",o);const n=a.querySelector(".st-pw-multi-check");n&&n.checked!==o&&(n.checked=o)}),document.querySelectorAll(".st-pw-multi-count-num").forEach(a=>{a.textContent=String(t)}),document.querySelectorAll(".st-pw-toggle-multi-btn").forEach(a=>{r.multiSelectMode?(a.classList.add("is-active-mode"),a.innerHTML=`<i class="fa-solid fa-check-double"></i> 完成${t>0?` (${t})`:""}`):(a.classList.remove("is-active-mode"),a.innerHTML='<i class="fa-solid fa-square-check"></i> 多选')}),document.querySelectorAll(".st-pw-multi-group-select, .st-pw-multi-char-select, .st-pw-multi-book-select, .st-pw-multi-fav-on, .st-pw-multi-fav-off, .st-pw-multi-export, .st-pw-multi-delete, .st-pw-multi-clear, [data-pw-needs-selection]").forEach(a=>{a.disabled=!e}),document.querySelectorAll("[data-pw-bulk-gate]").forEach(a=>a.setAttribute("aria-disabled",String(!e)))}async function Ua(t){const e=Ft();if(e.length===0)return;const a=Q();if(t==="__new__"){It({mode:"create_group",preselectedIds:e,onSaved:()=>{r.multiSelectedIds.clear(),B()}});return}if(t==="__ungroup__"){for(const o of e)Ht(lt(o),[]);r.multiSelectedIds.clear(),F(),O(),B(),globalThis.toastr?.success?.(`已清空 ${e.length} 个 User 的全部自定义分组`);return}if(String(t||"").startsWith("remove:")){const o=String(t).slice(7).trim();if(!o)return;for(const n of e)ce(lt(n),o);r.multiSelectedIds.clear(),F(),O(),B(),globalThis.toastr?.success?.(`已将 ${e.length} 个 User 从分组「${o}」移出`);return}const s=String(t||"").replace(/^add:/,"").trim();if(s){a.groups.includes(s)||a.groups.push(s);for(const o of e)Jt(lt(o),s);r.collapsedSections.delete(`group:${s}`),$t(),r.multiSelectedIds.clear(),F(),O(),B(),globalThis.toastr?.success?.(`已将 ${e.length} 个 User 加入分组「${s}」`)}}async function ja(t){const e=Ft();if(e.length===0||!t)return;if(t==="__clear_all_chars__"){if(!await St("批量解绑角色卡",`确定清空所选 ${e.length} 个 User 身上的全部角色连线/绑定吗？`))return;const s=st(),o=new Map(s.map(n=>[n.avatarId,n]));for(const n of e){const i=[...o.get(n)?.meta?.boundCharacters||[]];for(const d of i)await Zt(n,d,{skipRefresh:!0});const l=lt(n);l.boundCharacters=[];try{const d=Y().powerUserSettings||globalThis.power_user;Array.isArray(d?.persona_descriptions?.[n]?.connections)&&(d.persona_descriptions[n].connections=[])}catch{}}r.hostPersonasModule?.updatePersonaConnectionsAvatarList?.(),r.hostPersonasModule?.updatePersonaUIStates?.(),r.multiSelectedIds.clear(),F(),O(),B(),globalThis.toastr?.success?.(`已清空 ${e.length} 个 User 的全部角色绑定`);return}let a=t;if(t==="__custom_char__"){const s=await ie("批量绑定到角色名","",{subtitle:`将选中的 ${e.length} 个 User 绑定到同一角色组`,placeholder:"输入角色名称…"});if(!s||!s.trim())return;a=s.trim()}await yt();for(const s of e)await Pt(s,a,{skipRefresh:!0});r.hostPersonasModule?.updatePersonaConnectionsAvatarList?.(),r.hostPersonasModule?.updatePersonaUIStates?.(),r.collapsedSections.delete(`char:${a}`),$t(),r.multiSelectedIds.clear(),F(),O(),B(),globalThis.toastr?.success?.(`已将 ${e.length} 个 User 绑定到角色「${a}」`)}async function Us(t){if(!t)return!1;const e=st().find(o=>o.avatarId===t),a=[...e?.meta?.boundCharacters||[]];if(a.length===0||!await St("清空绑定角色卡",`确定清空「${e?.name||t}」绑定的全部 ${a.length} 张角色卡吗？`))return!1;await yt();for(const o of a)await Zt(t,o,{skipRefresh:!0});const s=lt(t);s.boundCharacters=[];try{const o=Y().powerUserSettings||globalThis.power_user;Array.isArray(o?.persona_descriptions?.[t]?.connections)&&(o.persona_descriptions[t].connections=[])}catch{}return r.expandedBoundCharsForAvatar.delete(t),r.hostPersonasModule?.updatePersonaConnectionsAvatarList?.(),r.hostPersonasModule?.updatePersonaUIStates?.(),F(),O(),B(),globalThis.toastr?.success?.(`已清空「${e?.name||t}」的 ${a.length} 个角色绑定`),!0}async function Ra(t){const e=Ft();if(e.length===0||!t)return;const a=t==="__clear_book__"?"":String(t).trim();await yt();for(const s of e)await Le(s,{lorebook:a});F(),O(),B(),globalThis.toastr?.success?.(a?`已为 ${e.length} 个 User 批量绑定主世界书「${a}」`:`已解绑 ${e.length} 个 User 的主世界书`)}function Oa(t){const e=Ft();if(e.length!==0){for(const a of e){const s=lt(a);s.favorite=!!t}F(),O(),B(),globalThis.toastr?.success?.(t?`已批量收藏 ${e.length} 个 User`:`已取消 ${e.length} 个 User 的收藏`)}}async function Da(t=null){const e=t?[t]:Ft();if(e.length===0)return;const a=ht(),s=[],o=[];for(const f of e)f==="user-default.png"||f===a||f.startsWith("luker_dedicated__")?s.push(f):o.push(f);if(o.length===0){globalThis.toastr?.warning?.("当前正在使用的人设与系统默认人设受保护，不可在批量操作中直接删除");return}const n=st(),i=new Map(n.map(f=>[f.avatarId,f.name])),l=o.slice(0,6).map(f=>i.get(f)||f).join("、"),d=s.length>0?`
（已自动跳过 ${s.length} 个当前使用中/默认保护人设）`:"";if(!await St(t?"删除人设":`批量删除 ${o.length} 个人设`,`确定永久删除「${l}${o.length>6?"…":""}」共 ${o.length} 个人设及其头像吗？此操作不可撤销！${d}`))return;const u=Y(),p=typeof u.getRequestHeaders=="function"?u.getRequestHeaders():{"Content-Type":"application/json"},h=u.powerUserSettings||globalThis.power_user||{},g=Q();let A=0;for(const f of o)if(f!==ht())try{(await fetch("/api/avatars/delete",{method:"POST",headers:p,body:JSON.stringify({avatar:f})})).ok&&(A++,h.personas&&delete h.personas[f],h.persona_descriptions&&delete h.persona_descriptions[f],h.default_persona===f&&(h.default_persona=null),delete g.profiles[f],g.avatarUrlCache&&delete g.avatarUrlCache[f],r.multiSelectedIds.delete(f))}catch(k){console.warn(`[${tt}] 批量删除 ${f} 跳过:`,k)}await ft();try{await r.hostPersonasModule?.getUserAvatars?.(!0,ht())}catch{}if(F(),O(),B(),A===0){globalThis.toastr?.warning?.("未删除任何人设，请确认它没有在使用中。");return}globalThis.toastr?.success?.(`已删除 ${A} 个人设${s.length?`（保留 ${s.length} 个受保护项）`:""}`)}async function be(t,{allowChatAutoLock:e=!1}={}){if(!t)return!1;await yt();const a=st().find($=>$.avatarId===t),s=()=>{try{const $=lt(t);$.lastUsedAt=Date.now(),O()}catch{}},o=Y(),n=o?.powerUserSettings||globalThis.power_user,i=o?.chatMetadata||globalThis.chat_metadata,l=!e&&!!(i&&typeof i=="object"),d=l?Object.hasOwn(i,"persona"):!1,u=l?i.persona:void 0,p=l?Object.hasOwn(i,"last_user_persona"):!1,h=l&&i.last_user_persona?structuredClone(i.last_user_persona):void 0,g=l?Object.hasOwn(i,"luker_last_user_persona"):!1,A=l&&i.luker_last_user_persona?structuredClone(i.luker_last_user_persona):void 0,f=n?.persona_auto_lock,k=()=>{l&&(n&&(n.persona_auto_lock=f),i&&(d?i.persona=u:delete i.persona,p?i.last_user_persona=h:delete i.last_user_persona,g?i.luker_last_user_persona=A:delete i.luker_last_user_persona))};l&&n&&(n.persona_auto_lock=!1);try{if(typeof r.hostPersonasModule?.setUserAvatar=="function")return await r.hostPersonasModule.setUserAvatar(t,l?{syncChatPersona:!1}:void 0),k(),s(),globalThis.toastr?.success?.(`已切换：${a?.name||t}`),B(),!0;const $=CSS.escape?CSS.escape(t):t.replaceAll('"','\\"'),_=document.querySelector(`#user_avatar_block .avatar-container[data-avatar-id="${$}"]`);if(_)return _.click(),k(),s(),globalThis.toastr?.success?.(`已切换：${a?.name||t}`),B(),!0;try{if(typeof o.executeSlashCommandsWithOptions=="function")return await o.executeSlashCommandsWithOptions(`/persona-set mode=lookup "${t}"`),k(),s(),globalThis.toastr?.success?.(`已切换：${a?.name||t}`),B(),!0}catch(v){console.warn(`[${tt}] /persona-set 切换失败:`,v)}}finally{k()}return!1}async function Le(t,{description:e,lorebook:a}){try{const s=Y(),o=s.powerUserSettings||globalThis.power_user,n=t===ht(),i=!!(o?.personas&&Object.hasOwn(o.personas,t));if(o&&((i||!o.persona_descriptions?.[t])&&(o.persona_descriptions||(o.persona_descriptions={}),i&&!o.persona_descriptions[t]&&(o.persona_descriptions[t]={description:"",position:0,depth:2,role:0,lorebook:"",title:"",connections:[]})),e!==void 0&&(o.persona_descriptions?.[t]&&(o.persona_descriptions[t].description=e),n&&(o.persona_description=e)),a!==void 0&&(o.persona_descriptions?.[t]&&(o.persona_descriptions[t].lorebook=a),n&&(o.persona_description_lorebook=a))),typeof r.hostPersonasModule?.setCharacterDedicatedPersonaEntries=="function"){const l=Array.isArray(s.characters)?s.characters:[];for(const d of l){if(!d?.avatar)continue;const u=me(d),p=u.findIndex(h=>String(h?.avatar||"").trim()===t);if(p!==-1){const h=u.map((g,A)=>A!==p?g:{...g,...e!==void 0?{description:e}:{},...a!==void 0?{lorebook:a}:{}});await r.hostPersonasModule.setCharacterDedicatedPersonaEntries(d.avatar,h)}}}if(n){if(e!==void 0){const l=document.querySelector("#persona_description");l&&l.value!==e&&(l.value=e,l.dispatchEvent(new Event("input",{bubbles:!0})))}if(a!==void 0){const l=document.querySelector("#persona_lore_button");l&&l.classList.toggle("world_set",!!a);const d=document.querySelector("#persona_description_lorebook");d&&(d.value=a||"")}r.hostPersonasModule?.setPersonaDescription?.()}return O(),B(),!0}catch(s){return console.error(`[${tt}] 更新 Persona 数据失败:`,s),!1}}async function Wa(t,e,a=null){const s=String(e||"").trim();if(!t||!s)return null;let o=t.description||"";if(t.isActive){const l=document.querySelector("#persona_description");l&&typeof l.value=="string"&&(o=l.value)}const n=t.lorebook||"",i={};if(n)try{const l=await we(n);for(const[d,u]of Object.entries(l?.entries||{}))u&&typeof u=="object"&&(i[d]={disable:!!u.disable,constant:!!u.constant})}catch(l){console.warn(`[${tt}] 快照读取主世界书条目状态跳过:`,l)}return{id:a||`preset_${Date.now()}_${Math.random().toString(36).slice(2,6)}`,name:s,updatedAt:Date.now(),description:o,lorebook:n,primaryEntryStates:i,extraWorldbooks:structuredClone(t.meta.extraWorldbooks||[]),traits:structuredClone(t.meta.traits||[])}}async function Ie(t,e){if(!t)return!1;const a=lt(t.avatarId),s=a.presets.find(l=>l.id===e);if(!s)return!1;a.extraWorldbooks=structuredClone(s.extraWorldbooks||[]),a.traits=structuredClone(s.traits||[]),a.activePresetId=s.id;const o=s.lorebook!==void 0?s.lorebook:t.lorebook,n=s.description!==void 0?s.description:t.description;Le(t.avatarId,{description:n,lorebook:o});const i=s.primaryEntryStates;if(o&&i&&typeof i=="object"&&Object.keys(i).length>0)try{const l=await we(o);let d=!1;for(const[u,p]of Object.entries(i))l?.entries?.[u]&&p&&(!!l.entries[u].disable!=!!p.disable&&(l.entries[u].disable=!!p.disable,d=!0),!!l.entries[u].constant!=!!p.constant&&(l.entries[u].constant=!!p.constant,d=!0));d&&await Mt(o,l)}catch(l){console.warn(`[${tt}] 还原快照主世界书条目开关失败:`,l)}return O(),B(),globalThis.toastr?.success?.(`已切换至状态快照「${s.name}」`),!0}async function oa(t,{customName:e="",fromPreset:a=null}={}){if(!t)return null;await yt();const s=a?`${t.name} (${a.name})`:`${t.name} (变体)`,o=e||await ie("输入克隆出的新 User 变体名称",s,{subtitle:"将连同头像、头像轮换、世界书、随身设定与状态快照完整克隆"});if(!o||!o.trim())return null;const n=o.trim(),i=n.replace(/[^a-zA-Z0-9]/g,"").slice(0,20)||"variant",l=`${Date.now()}-${i}.png`,d=Y(),u=d.powerUserSettings;try{let b=null;for(const S of[t.avatarUrl,`/User Avatars/${encodeURIComponent(t.avatarId)}`,"/img/ai4.png"])if(S)try{const E=await fetch(S);if(E.ok){b=await E.blob();break}}catch{}if(b){const S=new File([b],"avatar.png",{type:b.type||"image/png"}),E=new FormData;E.append("avatar",S),E.append("overwrite_name",l);const L=typeof d.getRequestHeaders=="function"?{...d.getRequestHeaders({omitContentType:!0})}:{};delete L["Content-Type"],delete L["content-type"],await fetch("/api/avatars/upload",{method:"POST",headers:L,cache:"no-cache",body:E})}}catch(b){console.warn(`[${tt}] 克隆头像上传警告（将继续写入人设记录）:`,b)}const p=a&&a.description!==void 0?a.description:t.description||"",h=a&&a.lorebook!==void 0?a.lorebook:t.lorebook||"",g=u?.persona_descriptions?.[t.avatarId]||{},A=g.position??0,f=g.depth??2,k=g.role??0;if(typeof r.hostPersonasModule?.initPersona=="function")try{await r.hostPersonasModule.initPersona(l,n,p,"",{position:A,depth:f,role:k,lorebook:h})}catch{}u&&(u.personas||(u.personas={}),u.persona_descriptions||(u.persona_descriptions={}),u.personas[l]=n,u.persona_descriptions[l]={description:p,position:A,depth:f,role:k,lorebook:h,title:"",connections:structuredClone(g.connections||[])});const $=Q(),_=t.meta,v=it(_);$.profiles[l]={favorite:!!_.favorite,group:v[0]||"",groups:[...v],tags:[..._.tags||[]],boundCharacters:[..._.boundCharacters||[]],note:_.note||"",extraWorldbooks:structuredClone(a?a.extraWorldbooks||[]:_.extraWorldbooks||[]),traits:structuredClone(a?a.traits||[]:_.traits||[]),presets:structuredClone(_.presets||[]),activePresetId:a?a.id:_.activePresetId||""};for(const b of _.boundCharacters||[])await Pt(l,b);ps(t.avatarId,l),O(),r.diskAvatarSet instanceof Set&&r.diskAvatarSet.add(l),await ft();try{await r.hostPersonasModule?.getUserAvatars?.(!0,l)}catch{}return r.selectedAvatarId=l,B(),globalThis.toastr?.success?.(`已完整克隆变体「${n}」`),l}function js(t,e){const a=typeof e=="string"?e:JSON.stringify(e,null,2),s=new Blob([a],{type:"application/json"}),o=URL.createObjectURL(s),n=document.createElement("a");n.href=o,n.download=t,n.style.display="none",document.body.appendChild(n),n.click(),n.remove(),setTimeout(()=>URL.revokeObjectURL(o),3e5)}function Rs(t){return new Promise((e,a)=>{if(typeof FileReader=="function"){const s=new FileReader;s.onload=()=>e(String(s.result||"")),s.onerror=()=>a(s.error||new Error("FileReader 读取失败")),s.readAsDataURL(t);return}t.arrayBuffer().then(s=>{const o=new Uint8Array(s);let n="";for(let l=0;l<o.length;l++)n+=String.fromCharCode(o[l]);const i=typeof btoa=="function"?btoa(n):globalThis.Buffer?.from(s).toString("base64")||"";e(`data:${t.type||"image/png"};base64,${i}`)}).catch(a)})}function Os(t){const e=String(t||"").trim().match(/^data:([^;,]+)?(;base64)?,(.*)$/s);if(!e)return null;const a=e[1]||"image/png",s=!!e[2],o=e[3]||"";try{if(s){const n=typeof atob=="function"?atob(o):globalThis.Buffer?.from(o,"base64").toString("binary")||"",i=new Uint8Array(n.length);for(let l=0;l<n.length;l++)i[l]=n.charCodeAt(l);return new Blob([i],{type:a})}return new Blob([decodeURIComponent(o)],{type:a})}catch{return null}}async function Ds(t){const e=/^https?:\/\//i.test(String(t.avatarUrl||""))?String(t.avatarUrl):"";if(String(t.avatarUrl||"").startsWith("data:image/")&&!bt(t.avatarUrl))return{avatarDataUri:t.avatarUrl,externalAvatarUrl:e};const a=[`/User Avatars/${encodeURIComponent(t.avatarId)}`,t.avatarUrl].filter(Boolean);for(const s of a)try{const o=await fetch(s);if(!o.ok)continue;const n=await o.blob();if(!n||n.size<=68)continue;const i=await Rs(n);if(i&&!bt(i))return{avatarDataUri:i,externalAvatarUrl:e}}catch{}return{avatarDataUri:"",externalAvatarUrl:e}}function Ws(t,e){if(document.querySelector("dialog.st-pw-share-options[open]"))return Promise.resolve(null);Se();const a=document.createElement("dialog");return a.className="st-pw-share-options",a.setAttribute("aria-labelledby","st-pw-share-options-title"),a.innerHTML=`
    <form method="dialog">
      <h3 id="st-pw-share-options-title">导出人设分享包</h3>
      <p>人设和头像会照常导出。还想一起带走什么？</p>
      ${t?`<label><input type="checkbox" name="worldbooks"><span>关联世界书 <small>${t} 本</small></span></label>`:""}
      ${e?`<label><input type="checkbox" name="rotation"><span>头像轮换池 <small>${e} 张图片及轮换设置 · 文件会变大</small></span></label>`:""}
      <footer>
        <button type="button" class="menu_button st-pw-mini-btn" autofocus>取消</button>
        <button type="submit" class="menu_button st-pw-mini-btn st-pw-primary-btn" value="export">导出</button>
      </footer>
    </form>`,document.body.append(a),new Promise(s=>{a.querySelector('button[type="button"]').addEventListener("click",()=>a.close()),a.addEventListener("close",()=>{const o=a.returnValue==="export"?{worldbooks:a.querySelector('input[name="worldbooks"]')?.checked===!0,rotation:a.querySelector('input[name="rotation"]')?.checked===!0}:null;a.remove(),s(o)},{once:!0});try{a.showModal()}catch{a.remove(),globalThis.toastr?.error?.("当前浏览器无法打开导出选项"),s(null)}})}async function na(t){const e=(Array.isArray(t)?t:[t]).map($=>String($||"").trim()).filter(Boolean);if(e.length===0)return globalThis.toastr?.warning?.("请先选择要导出的 User 人设"),!1;const a=st(),s=new Map(a.map($=>[$.avatarId,$])),o=e.map($=>s.get($)).filter(Boolean);if(o.length===0)return globalThis.toastr?.warning?.("未找到要导出的 User 人设"),!1;const n=new Set;for(const $ of o){$.lorebook&&n.add($.lorebook);for(const _ of $.meta?.extraWorldbooks||[])_?.name&&n.add(_.name);for(const _ of $.meta?.presets||[])_?.lorebook&&n.add(_.lorebook)}const i=new Map(o.map($=>[$.avatarId,ha({kind:"persona",id:$.avatarId})])),l=new Set([...i.values()].flatMap($=>$.images.map(_=>_.path))).size,d=l?await Ws(n.size,l):{rotation:!1,worldbooks:n.size>0&&await St("附带打包关联世界书？",`所选人设关联了 ${n.size} 本世界书。点「确定」一并打包；点「取消」只导出人设和头像。`)};if(!d)return!1;const u=d.rotation?gs():null,p=Y().powerUserSettings||globalThis.power_user||{},h=[];for(const $ of o){let _=$.description||"";if($.isActive){const L=document.querySelector("#persona_description");L&&typeof L.value=="string"&&(_=L.value)}const v=p.persona_descriptions?.[$.avatarId]||{},{avatarDataUri:b,externalAvatarUrl:S}=await Ds($);let E;if(u)try{E=await u.add(i.get($.avatarId))}catch(L){return globalThis.toastr?.error?.(`没有导出分享包：${L.message}。也可以取消勾选头像轮换池再导出。`),!1}h.push({name:$.name,...E?{avatarRotation:E}:{},originalAvatarId:$.avatarId,avatarDataUri:b,externalAvatarUrl:S,description:_,lorebook:$.lorebook||"",position:v.position??0,depth:v.depth??2,role:v.role??0,title:v.title??$.title??"",profile:{favorite:!!$.meta?.favorite,group:it($.meta)[0]||"",groups:[...it($.meta)],tags:[...$.meta?.tags||[]],note:$.meta?.note||"",extraWorldbooks:structuredClone($.meta?.extraWorldbooks||[]),traits:structuredClone($.meta?.traits||[]),presets:structuredClone($.meta?.presets||[]),activePresetId:$.meta?.activePresetId||""}})}const g={};if(d.worldbooks)for(const $ of n)try{const _=await we($);_&&typeof _=="object"&&(g[$]=_)}catch(_){console.warn(`[${tt}] 导出分享包读取世界书「${$}」跳过:`,_)}const A={format:"st-persona-wardrobe-share-pack",version:1,exportedAt:new Date().toISOString(),personas:h,bundledWorldbooks:g,...u?.assets.length?{rotationImages:u.assets}:{}},f=new Date().toISOString().slice(0,10);let k=`persona-share-pack-${h.length}items-${f}.json`;return h.length===1&&(k=`persona-share-${String(h[0].name||"user").replace(/[\\/:*?"<>|]/g,"_").trim().slice(0,32)||"user"}.json`),js(k,A),globalThis.toastr?.success?.(`已导出 ${h.length} 个人设分享包${Object.keys(g).length?`（含 ${Object.keys(g).length} 本世界书）`:""}${u?.assets.length?`（含 ${u.assets.length} 张轮换图片）`:""}`),!0}async function Fa(t){if(!t||typeof t!="object")throw new Error("无效的 JSON 文件内容");if(!Array.isArray(t.personas)&&t.profiles&&typeof t.profiles=="object"){const p=Q();return Array.isArray(t.groups)&&(p.groups=[...new Set([...p.groups,...t.groups])]),Object.assign(p.profiles,t.profiles),F(),O(),B(),globalThis.toastr?.success?.("检测到整库配置备份，已合并恢复分组与配置"),[]}if(!Array.isArray(t.personas)||t.personas.length===0)throw new Error("分享包中未找到有效的人设数据 (personas)");await yt();const e=Y(),a=e.powerUserSettings||globalThis.power_user,s=Q();let o=0;if(t.bundledWorldbooks&&typeof t.bundledWorldbooks=="object"){const p=new Set(Xe());for(const[h,g]of Object.entries(t.bundledWorldbooks)){const A=String(h||"").trim();if(!(!A||!g||typeof g!="object")&&!p.has(A))try{await Mt(A,g),p.add(A),o++}catch(f){console.warn(`[${tt}] 导入附带世界书「${A}」跳过:`,f)}}}const n=ys(t.rotationImages,hs);let i=0;const l=[],d=Date.now();for(let p=0;p<t.personas.length;p++){const h=t.personas[p];if(!h||typeof h!="object")continue;const g=String(h.name||`导入人设_${p+1}`).trim()||`导入人设_${p+1}`,A=g.replace(/[^a-zA-Z0-9]/g,"").slice(0,18)||"persona",f=`${d+p}-${A}.png`;let k=h.avatarDataUri?Os(h.avatarDataUri):null,$=!!(k&&k.size>68);if(!k)try{const C=await fetch("/img/ai4.png");C.ok&&(k=await C.blob())}catch{}if(k)try{const C=new File([k],"avatar.png",{type:k.type||"image/png"}),P=new FormData;P.append("avatar",C),P.append("overwrite_name",f);const M=typeof e.getRequestHeaders=="function"?{...e.getRequestHeaders({omitContentType:!0})}:{};delete M["Content-Type"],delete M["content-type"],await fetch("/api/avatars/upload",{method:"POST",headers:M,cache:"no-cache",body:P})}catch(C){console.warn(`[${tt}] 导入人设头像上传告警 (${g}):`,C)}const _=String(h.description??""),v=String(h.lorebook??""),b=Number.isFinite(Number(h.position))?Number(h.position):0,S=Number.isFinite(Number(h.depth))?Number(h.depth):2,E=Number.isFinite(Number(h.role))?Number(h.role):0,L=String(h.title??"");if(typeof r.hostPersonasModule?.initPersona=="function")try{await r.hostPersonasModule.initPersona(f,g,_,L,{position:b,depth:S,role:E,lorebook:v})}catch{}a&&(a.personas||(a.personas={}),a.persona_descriptions||(a.persona_descriptions={}),a.personas[f]=g,a.persona_descriptions[f]={description:_,position:b,depth:S,role:E,lorebook:v,title:L,connections:[]});const N=h.profile&&typeof h.profile=="object"?h.profile:{},c=it(N);for(const C of c)s.groups.includes(C)||s.groups.push(C),r.collapsedSections.delete(`group:${C}`);!$&&/^https?:\/\//i.test(String(h.externalAvatarUrl||""))&&(s.avatarUrlCache[f]=String(h.externalAvatarUrl)),s.profiles[f]={favorite:!!N.favorite,group:c[0]||"",groups:[...c],tags:Array.isArray(N.tags)?N.tags.map(C=>String(C).trim()).filter(Boolean):[],boundCharacters:[],note:String(N.note||""),extraWorldbooks:Array.isArray(N.extraWorldbooks)?structuredClone(N.extraWorldbooks):[],traits:Array.isArray(N.traits)?structuredClone(N.traits):[],presets:Array.isArray(N.presets)?structuredClone(N.presets):[],activePresetId:String(N.activePresetId||""),lastUsedAt:Date.now(),usageStats:{chats:{},extraLiveMs:0}};const{rotation:m,skipped:w}=await n(h.avatarRotation);m&&us({kind:"persona",id:f},m),i+=w,r.diskAvatarSet instanceof Set&&r.diskAvatarSet.add(f),l.push(f)}$t(),O(),await ft();const u=l[l.length-1]||"";if(u){try{await r.hostPersonasModule?.getUserAvatars?.(!0,ht()||u)}catch{}r.selectedAvatarId=u}return F(),B(),globalThis.toastr?.success?.(`成功导入 ${l.length} 个人设${o?`（自动补齐 ${o} 本世界书）`:""}`),i&&globalThis.toastr?.warning?.(`有 ${i} 张轮换图片无法恢复；人设和其他可用图片已导入。`),l}function Fs(){let t=document.querySelector("#st_pw_share_pack_file_input");t||(t=document.createElement("input"),t.type="file",t.id="st_pw_share_pack_file_input",t.accept=".json,application/json",t.style.display="none",t.addEventListener("click",e=>e.stopPropagation()),t.addEventListener("change",async e=>{const a=e.target.files?.[0];if(a)try{const s=await a.text(),o=JSON.parse(s);await Fa(o)}catch(s){globalThis.toastr?.error?.(`导入分享包失败：${s.message}`)}finally{t.value=""}}),document.body.appendChild(t)),t.click()}async function xe(t,{fromWardrobeModal:e=!1,uid:a=null}={}){const s=String(t||"").trim();if(!s)return globalThis.toastr?.warning?.("当前未绑定世界书"),!1;await yt();const o=a!=null&&String(a).trim()!=="";let n=!1,i=!1;if(o&&typeof globalThis.__TAURITAVERN__?.api?.worldInfo?.openEntry=="function")try{const l=Number.isFinite(Number(a))?Number(a):String(a).trim();(await globalThis.__TAURITAVERN__.api.worldInfo.openEntry({world:s,uid:l}))?.opened&&(n=!0,i=!0)}catch(l){console.warn(`[${tt}] TauriTavern worldInfo.openEntry 降级:`,l)}if(!n&&typeof r.hostWorldInfoModule?.openWorldInfoEditor=="function")try{await r.hostWorldInfoModule.openWorldInfoEditor(s),n=!0}catch{}if(!n){const l=document.querySelector("#WorldInfo")||document.querySelector("#world_info");l&&!Ha(l)&&(document.querySelector("#WIDrawerIcon")||document.querySelector("#WI_button .drawer-toggle")||document.querySelector("#WI_button"))?.click();try{const u=Y();typeof u.reloadWorldInfoEditor=="function"&&u.reloadWorldInfoEditor(s,!0)}catch{}const d=document.querySelector("#world_editor_select");if(d){let u=null;for(const p of d.options){const h=(p.textContent||"").trim(),g=(p.value||"").trim();if(h===s||g===s){u=p.value;break}}u!==null&&(d.value=u,globalThis.jQuery?globalThis.jQuery(d).trigger("change"):d.dispatchEvent(new Event("change",{bubbles:!0})),n=!0)}}if(!n)return globalThis.toastr?.warning?.(`未找到世界书「${s}」`),!1;if(o&&!i){const l=String(a).trim();setTimeout(()=>{try{const d=CSS.escape?CSS.escape(l):l.replaceAll('"','\\"'),u=document.querySelector(`#world_popup_entries_list .world_entry[uid="${d}"], #world_popup_entries_list [uid="${d}"]`);u instanceof HTMLElement&&(u.scrollIntoView({behavior:"smooth",block:"center"}),u.style.outline="2px solid rgba(255, 215, 110, 0.75)",setTimeout(()=>{u.style.outline=""},1800))}catch{}},220)}if(e){const l=document.querySelector("#stm_pw_wardrobe_modal");l&&!l.classList.contains("st-pw-hidden")?(l.classList.add("st-pw-hidden"),ia(s,{returnTo:"modal"})):ia(s,{returnTo:"native"})}else ia(s,{returnTo:"native"});return!0}function Ha(t){if(!t)return!1;const e=window.getComputedStyle(t);return e.display!=="none"&&e.visibility!=="hidden"&&t.offsetHeight>0}function zt(t){!t||t.dataset.backdropBound==="1"||(t.dataset.backdropBound="1",t.addEventListener("click",e=>{e.target===t&&!t.classList.contains("stm-embedded-wardrobe")&&t.classList.add("st-pw-hidden")}),t.addEventListener("mousedown",e=>{e.stopPropagation()}),t.addEventListener("touchstart",e=>{e.stopPropagation()},{passive:!0}))}function Ba(){const t=["#st_pw_group_member_modal","#st_pw_chat_picker_modal","#st_pw_preview_modal","#st_pw_wb_inspector_modal","#stm_pw_wardrobe_modal"];for(const e of t){const a=document.querySelector(e);if(!(a&&e==="#stm_pw_wardrobe_modal"&&a.classList.contains("stm-embedded-wardrobe"))&&a&&!a.classList.contains("st-pw-hidden"))return a.classList.add("st-pw-hidden"),!0}return!1}function te({fromWandClick:t=!1}={}){if(ee(),!t){const s=document.querySelector("#extensionsMenu"),o=document.querySelector("#extensionsMenuButton");s&&window.getComputedStyle(s).display!=="none"&&(o?o.click():s.style.display="none")}(!r.diskAvatarFetched||!r.diskAvatarSet||r.diskAvatarSet.size===0)&&ft().then(()=>{F(),B()});const e=document.querySelector("#PersonaManagement"),a=document.querySelector("#persona-management-button > .drawer-toggle")||document.querySelector("#persona-management-button .drawer-icon");return e&&a?(e.classList.contains("openDrawer")||a.click(),xt(),!0):(Te(),!1)}function ia(t,{returnTo:e="native"}={}){ee();const a=document.createElement("div");a.id="st_pw_return_pill",a.className="menu_button st-pw-return-pill",a.innerHTML=`
    <span class="st-pw-return-pill-main" title="返回 User 人设栏目">
      <i class="fa-solid fa-arrow-left"></i>
      <span>返回人设管理 (${q(t)})</span>
    </span>
    <span class="st-pw-return-pill-close" title="关闭此悬浮按钮">
      <i class="fa-solid fa-xmark"></i>
    </span>
  `,a.querySelector(".st-pw-return-pill-main")?.addEventListener("click",s=>{s.stopPropagation(),ee(),e==="modal"?Te():te()}),a.querySelector(".st-pw-return-pill-close")?.addEventListener("click",s=>{s.stopPropagation(),ee()}),document.body.appendChild(a),r.minimizedReturnPill=a}function ee(){r.minimizedReturnPill&&(r.minimizedReturnPill.remove(),r.minimizedReturnPill=null),document.querySelector("#st_pw_return_pill")?.remove()}async function we(t){const e=String(t||"").trim();if(!e)throw new Error("世界书名称为空");const a=Y();if(typeof a.loadWorldInfo=="function"){const i=await a.loadWorldInfo(e);if(i&&typeof i=="object")return(!i.entries||typeof i.entries!="object")&&(i.entries={}),r.worldbookCache.set(e,{fetchedAt:Date.now(),data:i}),i}const s=typeof a.getRequestHeaders=="function"?a.getRequestHeaders():{"Content-Type":"application/json"},o=await fetch("/api/worldinfo/get",{method:"POST",headers:s,body:JSON.stringify({name:e})});if(!o.ok)throw new Error(`读取世界书「${e}」失败 (HTTP ${o.status})`);const n=await o.json();if(!n||typeof n!="object")throw new Error(`世界书「${e}」返回格式无效`);return(!n.entries||typeof n.entries!="object")&&(n.entries={}),r.worldbookCache.set(e,{fetchedAt:Date.now(),data:n}),n}async function Mt(t,e){const a=String(t||"").trim();if(!a||!e)throw new Error("世界书名称或数据为空");const s=Y();if(typeof s.saveWorldInfo=="function")return await s.saveWorldInfo(a,e,!0),r.worldbookCache.set(a,{fetchedAt:Date.now(),data:e}),s.reloadWorldInfoEditor?.(a,!1),!0;const o=typeof s.getRequestHeaders=="function"?s.getRequestHeaders():{"Content-Type":"application/json"},n=await fetch("/api/worldinfo/edit",{method:"POST",headers:o,body:JSON.stringify({name:a,data:e})});if(!n.ok)throw new Error(`保存世界书「${a}」失败 (HTTP ${n.status})`);r.worldbookCache.set(a,{fetchedAt:Date.now(),data:e});const i=document.querySelector("#world_editor_select");if(i){const l=i.options?.[i.selectedIndex];l&&(l.textContent.trim()===a||l.value===a)&&globalThis.jQuery?.(i).trigger("change")}return!0}async function Hs(t){const e=String(t||"").trim();if(!e){globalThis.toastr?.warning?.("请先选择一本世界书");return}let a=document.querySelector("#st_pw_wb_inspector_modal");a||(a=document.createElement("div"),a.id="st_pw_wb_inspector_modal",a.className="st-pw-modal-backdrop",document.body.appendChild(a)),qe(a),zt(a),a.classList.remove("st-pw-hidden"),a.innerHTML=`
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
  `,a.querySelector(".st-pw-close-wb-modal")?.addEventListener("click",()=>{a.classList.add("st-pw-hidden")});try{const s=await we(e);Bs(a,e,s)}catch(s){const o=a.querySelector(".st-pw-wb-body");o&&(o.innerHTML=`
        <div class="st-pw-error-box">
          <p>读取失败：${q(s.message)}</p>
          <button type="button" class="menu_button st-pw-fallback-jump-btn">
            在酒馆世界书编辑器中打开
          </button>
        </div>
      `,o.querySelector(".st-pw-fallback-jump-btn")?.addEventListener("click",()=>{a.classList.add("st-pw-hidden"),xe(e,{fromWardrobeModal:!0})}))}}function Bs(t,e,a){let s="",o="all",n=null;function i(){const d=a.entries||{};return Object.entries(d).map(([u,p])=>({_key:u,uid:p.uid??Number(u),comment:String(p.comment??""),keyList:Array.isArray(p.key)?p.key:[],content:String(p.content??""),constant:!!p.constant,disable:!!p.disable,order:Number(p.order??100),depth:Number(p.depth??4),raw:p})).sort((u,p)=>p.order-u.order||Number(u.uid)-Number(p.uid))}function l(){const d=i(),u=d.filter(v=>!v.disable).length,p=d.filter(v=>!v.disable&&v.constant).length,h=u-p,g=d.length-u,A=s.trim().toLowerCase(),f=d.filter(v=>o==="enabled"&&v.disable||o==="constant"&&(v.disable||!v.constant)||o==="keyword"&&(v.disable||v.constant)||o==="disabled"&&!v.disable?!1:A?v.comment.toLowerCase().includes(A)||v.keyList.join(", ").toLowerCase().includes(A)||v.content.toLowerCase().includes(A):!0);t.innerHTML=`
      <div class="st-pw-wb-dialog" role="dialog" aria-modal="true">
        <div class="st-pw-modal-header">
          <div class="st-pw-header-left">
            <span class="st-pw-modal-title">${q(e)}</span>
            <span class="st-pw-header-meta">${u} / ${d.length} 启用</span>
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
            <button type="button" class="st-pw-filter-pill ${o==="all"?"active":""}" data-filter="all">全部 (${d.length})</button>
            <button type="button" class="st-pw-filter-pill ${o==="constant"?"active":""}" data-filter="constant">常驻 (${p})</button>
            <button type="button" class="st-pw-filter-pill ${o==="keyword"?"active":""}" data-filter="keyword">关键词 (${h})</button>
            <button type="button" class="st-pw-filter-pill ${o==="disabled"?"active":""}" data-filter="disabled">停用 (${g})</button>
          </div>
          <div class="st-pw-wb-bulk-btns">
            <button type="button" class="menu_button st-pw-mini-btn st-pw-wb-enable-all">全开</button>
            <button type="button" class="menu_button st-pw-mini-btn st-pw-wb-disable-all">全关</button>
          </div>
        </div>

        <div class="st-pw-wb-list">
          ${f.length===0?'<div class="st-pw-empty-state">无匹配条目</div>':f.map(v=>{const b=n===String(v._key),S=v.constant?"is-constant":"is-keyword",E=v.constant?"常驻":"关键词",L=v.constant?"":v.keyList.length?v.keyList.join(", "):"未设关键词";return`
                      <div class="st-pw-wb-row ${v.disable?"is-disabled":""} ${b?"is-expanded":""}" data-entry-key="${y(v._key)}">
                        <div class="st-pw-wb-row-bar">
                          <input type="checkbox" class="st-pw-wb-toggle-enable" data-entry-key="${y(v._key)}" ${v.disable?"":"checked"} title="启用/停用" />
                          <button type="button" class="st-pw-mode-tag ${S} st-pw-wb-toggle-constant" data-entry-key="${y(v._key)}" title="点击切换常驻 / 关键词触发">
                            <span class="st-pw-dot"></span>${E}
                          </button>
                          <div class="st-pw-wb-row-title st-pw-wb-expand-trigger" data-entry-key="${y(v._key)}">
                            <span class="st-pw-entry-name">${q(v.comment||`(未命名 #${v.uid})`)}</span>
                            ${L?`<span class="st-pw-entry-keys">${q(L)}</span>`:""}
                          </div>
                          <span class="st-pw-entry-order" title="插入顺序 (Order)">#${v.order}</span>
                          <button type="button" class="st-pw-icon-btn st-pw-wb-jump-entry-btn" data-entry-uid="${y(v.uid??v._key)}" title="在酒馆世界书编辑器中定位此条目">
                            <i class="fa-solid fa-arrow-up-right-from-square"></i>
                          </button>
                          <button type="button" class="st-pw-icon-btn st-pw-wb-expand-trigger" data-entry-key="${y(v._key)}" title="展开/收起编辑">
                            <i class="fa-solid fa-chevron-${b?"up":"down"}"></i>
                          </button>
                        </div>
                        ${b?`
                              <div class="st-pw-wb-row-detail">
                                <div class="st-pw-wb-detail-grid">
                                  <div>
                                    <label>标题</label>
                                    <input type="text" class="text_pole st-pw-edit-comment" value="${y(v.comment)}" />
                                  </div>
                                  <div>
                                    <label>触发关键词（逗号分隔）</label>
                                    <input type="text" class="text_pole st-pw-edit-keys" value="${y(v.keyList.join(", "))}" placeholder="${v.constant?"当前为常驻模式，无需关键词":"输入触发词…"}" />
                                  </div>
                                  <div>
                                    <label>权重顺序 (Order)</label>
                                    <input type="number" class="text_pole st-pw-edit-order" value="${y(v.order)}" />
                                  </div>
                                </div>
                                <div class="st-pw-form-row">
                                  <label>内容 (${v.content.length} 字)</label>
                                  <textarea class="text_pole st-pw-edit-content" rows="6">${q(v.content)}</textarea>
                                </div>
                                <div class="st-pw-editor-footer">
                                  <button type="button" class="menu_button st-pw-delete-entry-btn" data-entry-key="${y(v._key)}">
                                    删除条目
                                  </button>
                                  <button type="button" class="menu_button st-pw-primary-btn st-pw-save-entry-btn" data-entry-key="${y(v._key)}">
                                    保存修改
                                  </button>
                                </div>
                              </div>
                            `:""}
                      </div>
                    `}).join("")}
        </div>
      </div>
    `,t.querySelector(".st-pw-close-wb-modal")?.addEventListener("click",()=>{t.classList.add("st-pw-hidden")}),t.querySelector(".st-pw-wb-jump-host-btn")?.addEventListener("click",()=>{t.classList.add("st-pw-hidden"),xe(e,{fromWardrobeModal:!0})});const k=t.querySelector(".st-pw-wb-search-input");let $=!1;const _=v=>{const b=v.selectionStart;l();const S=t.querySelector(".st-pw-wb-search-input");S&&(S.focus({preventScroll:!0}),typeof b=="number"&&S.setSelectionRange(b,b))};k?.addEventListener("compositionstart",()=>{$=!0}),k?.addEventListener("compositionend",v=>{$=!1,s=v.target.value,_(v.target)}),k?.addEventListener("input",v=>{s=v.target.value,!($||v.isComposing)&&_(v.target)}),t.querySelectorAll(".st-pw-filter-pill").forEach(v=>{v.addEventListener("click",()=>{o=v.getAttribute("data-filter")||"all",l()})}),t.querySelector(".st-pw-wb-add-entry-btn")?.addEventListener("click",async()=>{const v=Object.keys(a.entries||{}).map(Number).filter(Number.isFinite),b=v.length?Math.max(...v)+1:0,S=String(b);a.entries[S]={uid:b,key:[],keysecondary:[],comment:`新条目 #${b+1}`,content:"",constant:!0,vectorized:!1,selective:!0,selectiveLogic:0,addMemo:!0,order:100,position:0,disable:!1,excludeRecursion:!1,preventRecursion:!1,delayUntilRecursion:!1,probability:100,useProbability:!0,depth:4,group:"",groupOverride:!1,groupWeight:100,scanDepth:null,caseSensitive:null,matchWholeWords:null,useGroupScoring:null,automationId:"",role:null,sticky:0,cooldown:0,delay:0},n=S,o="all",await Mt(e,a),l()}),t.querySelector(".st-pw-wb-enable-all")?.addEventListener("click",async()=>{for(const v of f)a.entries?.[v._key]&&(a.entries[v._key].disable=!1);await Mt(e,a),l()}),t.querySelector(".st-pw-wb-disable-all")?.addEventListener("click",async()=>{for(const v of f)a.entries?.[v._key]&&(a.entries[v._key].disable=!0);await Mt(e,a),l()}),t.querySelectorAll(".st-pw-wb-toggle-enable").forEach(v=>{v.addEventListener("change",async b=>{const S=b.target.getAttribute("data-entry-key");S&&a.entries?.[S]&&(a.entries[S].disable=!b.target.checked,await Mt(e,a),l())})}),t.querySelectorAll(".st-pw-wb-toggle-constant").forEach(v=>{v.addEventListener("click",async b=>{b.stopPropagation();const S=v.getAttribute("data-entry-key");S&&a.entries?.[S]&&(a.entries[S].constant=!a.entries[S].constant,await Mt(e,a),l())})}),t.querySelectorAll(".st-pw-wb-jump-entry-btn").forEach(v=>{v.addEventListener("click",async b=>{b.stopPropagation();const S=v.getAttribute("data-entry-uid");t.classList.add("st-pw-hidden"),await xe(e,{fromWardrobeModal:!0,uid:S})})}),t.querySelectorAll(".st-pw-wb-expand-trigger").forEach(v=>{v.addEventListener("click",()=>{const b=v.getAttribute("data-entry-key");n=n===b?null:b,l()})}),t.querySelectorAll(".st-pw-save-entry-btn").forEach(v=>{v.addEventListener("click",async()=>{const b=v.getAttribute("data-entry-key"),S=v.closest(".st-pw-wb-row");if(!b||!S||!a.entries?.[b])return;const E=S.querySelector(".st-pw-edit-comment")?.value??"",L=S.querySelector(".st-pw-edit-keys")?.value??"",N=Number(S.querySelector(".st-pw-edit-order")?.value??100),c=S.querySelector(".st-pw-edit-content")?.value??"";a.entries[b].comment=E.trim(),a.entries[b].key=L.split(/[,，]/).map(m=>m.trim()).filter(Boolean),Number.isFinite(N)&&(a.entries[b].order=N),a.entries[b].content=c,await Mt(e,a),globalThis.toastr?.success?.("已保存"),n=null,l()})}),t.querySelectorAll(".st-pw-delete-entry-btn").forEach(v=>{v.addEventListener("click",async()=>{const b=v.getAttribute("data-entry-key");if(!b||!a.entries?.[b])return;const S=a.entries[b].comment||`#${b}`;await St("删除世界书条目",`确定删除条目「${S}」吗？`)&&(delete a.entries[b],n=null,await Mt(e,a),l())})})}l()}async function za(t=[]){const e=Q();if(!e.enabled)return{blocks:[],summary:[]};const a=ht();if(!a)return{blocks:[],summary:[]};const s=lt(a),o=Math.max(1,Number(e.scanDepth)||5),n=t.filter(d=>d&&typeof d=="object"&&!d.is_system).slice(-o).map(d=>String(d?.mes??"")).join(`
`).toLowerCase(),i=[],l=[];for(const d of s.traits)if(!(!d||!d.enabled||!String(d.content||"").trim()))if(d.triggerMode==="keyword"){const u=String(d.keywords||"").split(/[,，]/).map(p=>p.trim().toLowerCase()).filter(Boolean).find(p=>n.includes(p));if(!u)continue;i.push(`[${d.title||"设定"}]
${d.content.trim()}`),l.push({type:"trait",title:d.title||"未命名设定",reason:`关键词: ${u}`})}else i.push(`[${d.title||"设定"}]
${d.content.trim()}`),l.push({type:"trait",title:d.title||"未命名设定",reason:"常驻"});for(const d of s.extraWorldbooks)if(!(!d||!d.enabled||!d.name))try{let u=r.worldbookCache.get(d.name)?.data;u||(u=await we(d.name));const p=Object.values(u?.entries||{});for(const h of p)if(!(!h||h.disable||!String(h.content||"").trim()))if(h.constant)i.push(h.content.trim()),l.push({type:"worldbook",book:d.name,title:h.comment||`#${h.uid}`,reason:"常驻"});else{const g=(Array.isArray(h.key)?h.key:[]).map(A=>String(A||"").trim().toLowerCase()).filter(Boolean).find(A=>n.includes(A));g&&(i.push(h.content.trim()),l.push({type:"worldbook",book:d.name,title:h.comment||`#${h.uid}`,reason:`关键词: ${g}`}))}}catch(u){console.warn(`[${tt}] 读取附加世界书「${d.name}」跳过:`,u)}return r.lastPromptInjectedSummary=l,{blocks:i,summary:l}}globalThis.PersonaWardrobe_interceptGeneration=async function(t,e,a,s){if(s!=="quiet")try{const{blocks:o}=await za(Array.isArray(t)?t:[]);if(!o.length||!Array.isArray(t)||t.length===0)return;const n={is_user:!1,is_system:!1,name:"Persona Wardrobe",send_date:Date.now(),mes:o.join(`

`),extra:{isSmallSys:!0,source:tt}},i=Math.max(0,t.length-1);t.splice(i,0,n)}catch(o){console.error(`[${tt}] 生成拦截器执行异常:`,o)}};function Te(t=null){ee();const e=document.querySelector("#extensionsMenu"),a=document.querySelector("#extensionsMenuButton");e&&window.getComputedStyle(e).display!=="none"&&(a?a.click():e.style.display="none"),(!r.diskAvatarFetched||!r.diskAvatarSet||r.diskAvatarSet.size===0)&&ft().then(()=>{F(),Lt({force:!0})});const s=st(),o=ht();t?r.selectedAvatarId=t:(!r.selectedAvatarId||!s.some(i=>i.avatarId===r.selectedAvatarId))&&(r.selectedAvatarId=o||s[0]?.avatarId||null);let n=document.querySelector("#stm_pw_wardrobe_modal");n||(n=document.createElement("div"),n.id="stm_pw_wardrobe_modal",n.className="st-pw-modal-backdrop",document.body.appendChild(n)),zt(n),qt(n),n.classList.remove("st-pw-hidden"),Lt({force:!0})}function zs(){return`<div class="st-pw-bulk-header">
    <span class="st-pw-multi-count" aria-live="polite">已选 <strong class="st-pw-multi-count-num">${r.multiSelectedIds.size}</strong> 项</span>
    <div class="st-pw-bulk-header-actions">
      <button type="button" class="st-pw-multi-select-visible" title="全选当前列表中的可见人设">全选</button>
      <button type="button" class="st-pw-multi-invert-visible" title="反选当前列表中的可见人设">反选</button>
      <button type="button" class="st-pw-multi-clear" ${r.multiSelectedIds.size?"":"disabled"}>清空</button>
      <button type="button" class="st-pw-multi-exit">完成</button>
    </div>
  </div><div class="st-pw-bulk-search">
    <input type="text" id="st_pw_search_input" class="text_pole st-pw-sidebar-search st-pw-themed-search" aria-label="搜索要勾选的人设"
      placeholder="搜索要勾选的人设…" value="${y(r.searchQuery)}" autocomplete="off" />
  </div>`}function Gs(t,e,a,s){const o=r.multiSelectedIds.size?"":"disabled",n=(g,A,f,k="")=>`<button type="button" class="${f}" ${k}><i class="fa-solid fa-${g}" aria-hidden="true"></i><span>${A}</span></button>`,i=(g,A)=>`<option value="${y(g)}">${q(A)}</option>`,l=(g,A,f)=>n(A,f,"st-pw-open-bulk-choice",`data-pw-bulk-choice="${g}" data-pw-needs-selection ${o}`),d=r.activeFilter.startsWith("group:")?r.activeFilter.slice(6):"",u=(t.groups||[]).map(g=>i("add:"+g,"加入分组："+g)).join("")+i("__new__","新建分组并加入")+(d?i("remove:"+d,"从当前分组移出"):"")+i("__ungroup__","清空所选的全部分组"),p=e.map(g=>i(g.name,g.name===a?"当前角色："+g.name:g.name)).join("")+i("__custom_char__","手动输入角色名")+i("__clear_all_chars__","清空所选的角色绑定"),h=s.map(g=>i(g,"设为主书："+g)).join("")+i("__clear_book__","解绑主世界书");return`<footer class="st-pw-bulk-footer" aria-label="批量操作">
    ${l("group","folder","分组")}
    ${l("character","link","绑卡")}
    ${n("file-export","导出","st-pw-multi-export",o)}
    ${n("trash-can","删除","st-pw-multi-delete st-pw-danger",o)}
    <details class="st-pw-action-menu st-pw-quiet-menu st-pw-bulk-menu">
      <summary aria-label="更多"><i class="fa-solid fa-ellipsis" aria-hidden="true"></i><span>更多</span></summary>
      <div class="st-pw-action-menu-items"><span class="st-pw-menu-section">更多批量操作</span>
        ${l("book","book-open","批量设世界书")}
        ${n("star","批量收藏","st-pw-multi-fav-on",o)}
        ${n("star-half-stroke","批量取消收藏","st-pw-multi-fav-off",o)}
      </div>
    </details>
    <template data-pw-bulk-options="group">${u}</template>
    <template data-pw-bulk-options="character">${p}</template>
    <template data-pw-bulk-options="book">${h}</template>
  </footer>`}function Ga(t,e,a,s){if(!r.multiSelectMode)return"";const o=r.multiSelectedIds.size,n=o===0?"disabled":"";return`
    <div class="st-pw-multi-bar">
      <div class="st-pw-multi-bar-top">
        <span class="st-pw-multi-count">已选 <strong class="st-pw-multi-count-num">${o}</strong> 项</span>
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
          ${(t.groups||[]).map(i=>`<option value="add:${y(i)}">加入分组：${q(i)}</option>`).join("")}
          <option value="__new__">+ 新建分组并加入…</option>
          ${r.activeFilter.startsWith("group:")?`<option value="remove:${y(r.activeFilter.slice(6))}">— 从当前分组「${q(r.activeFilter.slice(6))}」移出 —</option>`:""}
          <option value="__ungroup__">— 清空所选的全部自定义分组 —</option>
        </select>

        <select class="text_pole st-pw-multi-select-ctrl st-pw-multi-char-select" ${n} title="将已勾选的 User 一次性绑定到角色卡或清空绑定">
          <option value="">批量角色绑定…</option>
          ${a?`<option value="${y(a)}">★ 绑到当前：${q(a)}</option>`:""}
          ${e.filter(i=>i.name!==a).map(i=>`<option value="${y(i.name)}">绑到角色：${q(i.name)}</option>`).join("")}
          <option value="__custom_char__">+ 手动输入角色名绑定…</option>
          <option value="__clear_all_chars__">— 清空所选的全部角色绑定 —</option>
        </select>

        <select class="text_pole st-pw-multi-select-ctrl st-pw-multi-book-select" ${n} title="为已勾选的 User 批量设置或解绑主世界书">
          <option value="">批量设世界书…</option>
          ${s.map(i=>`<option value="${y(i)}">设为主书：${q(i)}</option>`).join("")}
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
  `}function Et(t,e,{currentGroupName:a=""}={}){const s=!!r.multiSelectMode,o=s&&r.multiSelectedIds.has(t.avatarId),n=!s&&e===t.avatarId,i=t.meta.extraWorldbooks.filter(A=>A.enabled).length,l=t.meta.traits.filter(A=>A.enabled).length,d=Array.isArray(t.meta.presets)?t.meta.presets.length:0,u=kt(t.avatarId),p=u.charCount>0||u.chatCount>0||u.durationMs>0,h=Ct(t.avatarId),g=r.whitePlaceholderIds.has(t.avatarId)&&!r.resolvedExternalAvatars.has(t.avatarId)&&!Q().avatarUrlCache?.[t.avatarId];return`
    <div class="st-pw-persona-item ${s?"is-multi-mode":""} ${o?"is-multi-checked":""} ${n?"is-selected":""} ${t.isActive?"is-active-user":""}" data-avatar-id="${y(t.avatarId)}">
      ${s?`<input type="checkbox" class="st-pw-multi-check" data-avatar-id="${y(t.avatarId)}" ${o?"checked":""} aria-label="勾选 ${y(t.name)}" />`:""}
      <img class="st-pw-item-avatar b-loaded loaded ${g?"st-pw-placeholder-pending":""}" src="${y(t.avatarUrl)}" data-real-src="${y(t.avatarUrl)}" data-no-lazy="1" data-loaded="true" data-avatar-id="${y(t.avatarId)}" data-fallback-src="${y(h)}" decoding="async" alt="" />
      <div class="st-pw-item-main">
        <div class="st-pw-item-title-line">
          <span class="st-pw-item-name" title="${y(t.name)}">${q(t.name)}</span>
          ${t.title?`<span class="st-pw-tiny-tag" title="人设称号/副标题：${y(t.title)}">${q(t.title)}</span>`:""}
          ${La(t.meta,{excludeGroup:a,maxVisible:1})}
          ${t.isLukerCharacterOnly?'<span class="st-pw-tiny-tag" title="Luker 角色卡专属人设 (Character Only)">卡内专属</span>':""}
        </div>
        <div class="st-pw-item-sub-line">
          ${t.lorebook?`<span class="st-pw-item-book">${q(t.lorebook)}</span>`:'<span class="st-pw-muted">未绑书</span>'}
          ${i?`<span>+${i}书</span>`:""}
          ${l?`<span>· ${l}设定</span>`:""}
          ${d?`<span>· ${d}快照</span>`:""}
          ${(t.meta.boundCharacters?.length||0)===1?`<span title="绑定角色：${y(t.meta.boundCharacters[0])}">· 绑:${q(t.meta.boundCharacters[0])}</span>`:(t.meta.boundCharacters?.length||0)>=2?`<span title="${y(t.meta.boundCharacters.join(" / "))}">· 绑${t.meta.boundCharacters.length}卡</span>`:""}
          ${p?`<span class="st-pw-usage-badge" title="已聊 ${u.charCount} 个角色卡 · ${u.chatCount} 个聊天档 · 累计 ${ze(u.durationMs)}">· ${u.charCount}角/${u.chatCount}档/${Be(u.durationMs)}</span>`:""}
        </div>
      </div>
      <div class="st-pw-item-actions">
        <button type="button" class="st-pw-fav-btn ${t.meta.favorite?"is-fav":""}" data-avatar-id="${y(t.avatarId)}" title="收藏">
          <i class="fa-${t.meta.favorite?"solid":"regular"} fa-star"></i>
        </button>
        ${t.isActive?'<span class="st-pw-active-label">当前</span>':s?"":`<button type="button" class="menu_button st-pw-mini-btn st-pw-use-persona-btn" data-avatar-id="${y(t.avatarId)}">使用</button>`}
      </div>
    </div>
  `}function wt(t,e){return e?[t.name,t.avatarId,t.description,t.lorebook,...it(t.meta),t.meta.note,...t.meta.tags||[],...t.meta.boundCharacters||[],...(t.meta.extraWorldbooks||[]).map(a=>a.name),...(t.meta.traits||[]).map(a=>`${a.title} ${a.keywords}`)].join(" ").toLowerCase().includes(e):!0}function Va(t,e,a,s,o=!1){const n=t.filter(f=>f.isLukerCharacterOnly).length,i=t.length-n,l=t.filter(f=>f.meta.favorite).length,d=t.filter(f=>{const k=kt(f.avatarId);return k.chatCount>0||k.durationMs>0}).length;if(o){const f=(k,$,_)=>`<button type="button" class="st-pw-filter-pill ${r.activeFilter===k?"active":""}"
      data-filter="${k}" aria-pressed="${r.activeFilter===k}"><span>${$}</span><small>${_}</small></button>`;return`<div class="st-pw-group-tabs st-pw-four-filters">
      ${f("all","全部",t.length)}
      ${f("global","全局",i)}
      ${f("dedicated","卡内专属",n)}
      ${f("chatted","已聊过",d)}
    </div>`}const u=[];r.lastExcludedOrphanCount>0&&u.push(`已过滤 ${r.lastExcludedOrphanCount} 条无头像残留`),r.lastMergedDuplicateCount>0&&u.push(`已合并 ${r.lastMergedDuplicateCount} 条跨卡同名重复`);const p=e.find(f=>f.isCurrentChar)||null,h=e.filter(f=>!f.isCurrentChar),g=h.length>=2,A=r.activeFilter.startsWith("char:")&&(!p||r.activeFilter!==p.id);return`
    <div class="st-pw-group-tabs">
      <button type="button" class="st-pw-filter-pill ${r.activeFilter==="all"?"active":""}" data-filter="all" title="所有去重后的真实人设总数">
        全部 (${t.length})
      </button>
      ${n>0?`
            <button type="button" class="st-pw-filter-pill ${r.activeFilter==="global"?"active":""}" data-filter="global" title="全局人设列表中的人设数量（与 Luker 原生全局列表一致）">
              全局 (${i})
            </button>
            <button type="button" class="st-pw-filter-pill ${r.activeFilter==="dedicated"?"active":""}" data-filter="dedicated" title="Luker 中设为 Character Only 仅保存在角色卡内部的人设">
              卡内专属 (${n})
            </button>
          `:""}
      ${d>0?`
            <button type="button" class="st-pw-filter-pill ${r.activeFilter==="chatted"?"active":""}" data-filter="chatted" title="有过聊天档记录的 User">
              已聊过 (${d})
            </button>
          `:""}
      <button type="button" class="st-pw-filter-pill ${r.activeFilter==="fav"?"active":""}" data-filter="fav">
        收藏 (${l})
      </button>
      ${p?`
            <button type="button" class="st-pw-filter-pill ${r.activeFilter===p.id?"active":""}" data-filter="${y(p.id)}" title="当前打开角色绑定的 User">
              <i class="fa-solid fa-user-tag"></i> ${q(p.name)} (${p.members.length})
            </button>
          `:""}
      ${g?`
            <select class="text_pole st-pw-char-filter-select ${A?"is-active-select":""}" title="按绑定角色筛选 User（避免大量连线角色撑满屏幕）">
              <option value="all">按角色筛选 (${e.length})…</option>
              ${e.map(f=>`<option value="${y(f.id)}" ${r.activeFilter===f.id?"selected":""}>${f.isCurrentChar?"★ ":""}${q(f.name)} (${f.members.length})</option>`).join("")}
            </select>
          `:h.map(f=>`
                  <button type="button" class="st-pw-filter-pill ${r.activeFilter===f.id?"active":""}" data-filter="${y(f.id)}" title="角色绑定的 User 自动分组">
                    <i class="fa-solid fa-user-tag"></i> ${q(f.name)} (${f.members.length})
                  </button>
                `).join("")}
      ${(()=>{const f=Kt(a),k=r.activeFilter.startsWith("group:")||r.activeFilter.startsWith("gparent:");return f.length<=3&&a.length<=4?f.map($=>$.kind==="parent"?`
                  <button type="button" class="st-pw-filter-pill ${r.activeFilter===$.sectionId?"active":""}" data-filter="${y($.sectionId)}" title="筛选大类「${y($.parentName)}」及其全部子分组">
                    <i class="fa-solid fa-folder-open"></i> ${q($.parentName)} (${$.uniqueCount})
                  </button>
                `:`
                  <button type="button" class="st-pw-filter-pill ${r.activeFilter===$.group.id?"active":""}" data-filter="${y($.group.id)}">
                    ${q($.group.name)} (${$.group.members.length})
                  </button>
                `).join(""):`
          <select class="text_pole st-pw-char-filter-select st-pw-group-filter-select ${k?"is-active-select":""}" title="按自定义大类或子分组筛选 User">
            <option value="all">按分组筛选 (${a.length})…</option>
            ${f.map($=>{if($.kind==="leaf")return`<option value="${y($.group.id)}" ${r.activeFilter===$.group.id?"selected":""}>📁 ${q($.group.name)} (${$.group.members.length})</option>`;const _=`<option value="${y($.sectionId)}" ${r.activeFilter===$.sectionId?"selected":""}>📁 ${q($.parentName)} · 全部 (${$.uniqueCount})</option>`,v=$.children.map(b=>`<option value="${y(b.group.id)}" ${r.activeFilter===b.group.id?"selected":""}>　├ 📂 ${q(b.childName)} (${b.group.members.length})</option>`).join("");return _+v}).join("")}
          </select>
        `})()}
      ${(e.length>0||a.length>0)&&s.length>0?`<button type="button" class="st-pw-filter-pill ${r.activeFilter==="ungrouped"?"active":""}" data-filter="ungrouped">未分组 (${s.length})</button>`:""}
    </div>
    ${u.length>0?`<div class="st-pw-dedup-notice">${q(u.join(" · "))}</div>`:""}
  `}function Ka(t,e,a,s){const o=s.find(n=>n.id===a)||s[0];return`<div class="st-pw-choice-field">
    <span class="st-pw-choice-label">${q(e)}</span>
    <button type="button" class="st-pw-picker-trigger st-pw-open-filter-picker"
      data-pw-filter-picker="${t}" data-pw-filter-selected="${y(o.id)}"
      aria-label="${y(e+"："+o.label)}" aria-haspopup="dialog">
      <span>${q(o.label)}</span><i class="fa-solid fa-chevron-right" aria-hidden="true"></i>
    </button>
    <template>${s.map(n=>`<option value="${y(n.id)}">${q(n.label)}</option>`).join("")}</template>
  </div>`}function Vs(t,e,a,s){const o=r.activeFilter,n=!["all","global","dedicated","chatted"].includes(o),i=Kt(a),l=(p,h,g)=>`<button type="button" class="st-pw-filter-pill ${o===p?"active":""}"
    data-filter="${p}" aria-pressed="${o===p}">${h} (${g})</button>`,d=[{id:"all",label:`全部角色 (${e.length})`},...e.map(p=>({id:p.id,label:(p.isCurrentChar?"★ ":"")+p.name+" ("+p.members.length+")"}))],u=[{id:"all",label:`全部分组 (${a.length})`},...i.flatMap(p=>p.kind==="leaf"?[{id:p.group.id,label:p.group.name+" ("+p.uniqueCount+")"}]:[{id:p.sectionId,label:p.parentName+" · 全部 ("+p.uniqueCount+")"},...p.children.map(h=>({id:h.group.id,label:"　├ "+h.childName+" ("+h.group.members.length+")"}))])];return`<details class="st-pw-action-menu st-pw-quiet-menu st-pw-filter-menu ${n?"is-filtering":""}">
    <summary class="st-pw-quiet-icon st-pw-filter-trigger" aria-label="筛选"><i class="fa-solid fa-filter" aria-hidden="true"></i><span>筛选</span></summary>
    <div class="st-pw-action-menu-items st-pw-filter-card">
      <div class="st-pw-filter-heading"><strong>更多筛选</strong><button type="button" class="st-pw-filter-pill st-pw-filter-reset" data-filter="all">重置</button></div>
      <div class="st-pw-filter-field"><span>快捷标签</span><div class="st-pw-filter-chips">
        ${l("fav",'<i class="fa-solid fa-star" aria-hidden="true"></i> 收藏',t.filter(p=>p.meta.favorite).length)}
        ${l("ungrouped","未分组",s.length)}
      </div></div>
      ${Ka("character","按角色筛选",o,d)}
      ${Ka("group","按分组筛选",o,u)}
    </div>
  </details>`}function fe(t,e,a=""){return`<details class="st-pw-action-menu st-pw-quiet-menu">
    <summary class="${a?"menu_button st-pw-mini-btn st-pw-primary-btn":"st-pw-quiet-icon"}" aria-label="${y(t)}" title="${y(t)}">${a||'<i class="fa-solid fa-ellipsis" aria-hidden="true"></i>'}</summary>
    <div class="st-pw-action-menu-items">${e}</div>
  </details>`}function Ks(t,e){const a=Kt(t),s=a.find(l=>l.kind==="parent"&&l.parentName===e),o=(l,d,u,p,h,g)=>`<button type="button" class="st-pw-quiet-icon ${g?"st-pw-move-parent-group-btn":"st-pw-move-group-btn"}"
      ${g?"data-parent-name":"data-group-name"}="${y(l)}" data-move-dir="${d}"
      aria-label="${y(u+" "+l)}" title="${u}" ${h?"":"disabled"}><i class="fa-solid fa-${p}" aria-hidden="true"></i></button>`,n=({name:l,label:d,count:u,index:p,total:h,isTop:g,group:A,children:f})=>{const k=A?.isSameNameGroup?"fa-solid fa-user-group":"fa-regular fa-folder";return`<div class="st-pw-folder-section st-pw-reorder-unit" data-pw-order-name="${y(l)}">
      <div class="st-pw-folder-header">
        <button type="button" class="st-pw-folder-title-wrap st-pw-drag-group"
          title="拖动以调整顺序，也可用方向键" aria-label="${y("拖动 "+d)}">
          <span class="st-pw-drag-dots" aria-hidden="true">⠿</span><i class="${k} st-pw-folder-icon" aria-hidden="true"></i>
          <span class="st-pw-folder-name">${q(d)}</span>
          <span class="st-pw-folder-count">${u}</span>
          ${A?.isSameNameGroup?'<span class="st-pw-tiny-tag st-pw-samename-tag">同名</span>':""}
          ${f?`<span class="st-pw-tiny-tag">${f}子组</span>`:""}
        </button>
        <div class="st-pw-folder-actions st-pw-sort-arrows">
          ${o(l,"top","置顶","angles-up",p>0,g)}
          ${o(l,"up","上移","arrow-up",p>0,g)}
          ${o(l,"down","下移","arrow-down",p<h-1,g)}
        </div>
      </div>
    </div>`},i=s?s.children.map((l,d)=>n({name:l.group.name,label:l.childName,count:l.group.members.length,index:d,total:s.children.length,group:l.group,isTop:!1})):a.map((l,d)=>n({name:l.key,label:l.key,count:l.uniqueCount,index:d,total:a.length,group:l.kind==="leaf"?l.group:l.directGroup,children:l.children?.length,isTop:!0}));return`<section class="st-pw-reorder-body" aria-label="调整分组顺序" data-pw-order-parent="${y(s?.parentName||"")}">
    <header class="st-pw-reorder-head"><strong>${s?q(s.parentName)+" · 子组顺序":"调整分组顺序"}</strong>
      <button type="button" class="menu_button st-pw-mini-btn st-pw-primary-btn st-pw-finish-reorder">完成</button>
    </header>
    <div class="st-pw-reorder-rows">${i.join("")||'<p class="st-pw-muted-hint">还没有可调整的分组。</p>'}</div>
  </section>`}function Js(t){const e=t.querySelector(".st-pw-reorder-body"),a=e?.querySelector(".st-pw-reorder-rows");if(!a)return;const s=Array.from(a.children).filter(h=>h.hasAttribute("data-pw-order-name"));if(s.length<2)return;const o=e.dataset.pwOrderParent||"",n=(h,g,A)=>{const f=Q(),k=ke(f,!0),$=bs(k,h.dataset.pwOrderName,g.dataset.pwOrderName,A,o);$.length===k.length&&$.some((_,v)=>_!==k[v])&&Ge(f,$)};let i=null,l=0;const d=()=>{if(!i)return;const h=a.getBoundingClientRect();if(i.x<h.left-20||i.x>h.right+20||i.y<h.top-24||i.y>h.bottom+24){i.target?.removeAttribute("data-pw-drop"),i.target=null;return}const g=s.filter($=>$!==i.source),A=g.find($=>$.getBoundingClientRect().bottom>=i.y)||g.at(-1);if(!A)return;const f=A.getBoundingClientRect(),k=i.y>(f.top+f.bottom)/2;A!==i.target&&i.target?.removeAttribute("data-pw-drop"),i.target=A,i.after=k,A.dataset.pwDrop=k?"after":"before"},u=()=>{if(!i||!a.isConnected||!i.moved){l=0;return}const h=a.getBoundingClientRect();if(i.x>=h.left-20&&i.x<=h.right+20&&i.y>=h.top-24&&i.y<=h.bottom+24){const g=Math.min(48,h.height/4);i.y<h.top+g?a.scrollTop-=8:i.y>h.bottom-g&&(a.scrollTop+=8),d()}l=requestAnimationFrame(u)},p=(h,g)=>{if(!i||h.pointerId!==i.id)return;g&&i.moved&&d();const A=i;i=null,cancelAnimationFrame(l),l=0,A.source.classList.remove("is-group-dragging"),A.target?.removeAttribute("data-pw-drop"),g&&A.moved&&A.target&&n(A.source,A.target,A.after)};for(const[h,g]of s.entries()){const A=g.querySelector(".st-pw-drag-group");A.addEventListener("pointerdown",f=>{i||f.button!==0||!f.isPrimary||(A.setPointerCapture(f.pointerId),i={id:f.pointerId,source:g,initial:f.clientY,x:f.clientX,y:f.clientY,moved:!1,target:null})}),A.addEventListener("pointermove",f=>{!i||f.pointerId!==i.id||(i.x=f.clientX,i.y=f.clientY,!i.moved&&Math.abs(i.y-i.initial)>=5&&(i.moved=!0,g.classList.add("is-group-dragging"),l=requestAnimationFrame(u)),i.moved&&d())}),A.addEventListener("pointerup",f=>p(f,!0)),A.addEventListener("pointercancel",f=>p(f,!1)),A.addEventListener("lostpointercapture",f=>p(f,!1)),A.addEventListener("keydown",f=>{const k=f.key==="ArrowUp"?s[h-1]:f.key==="ArrowDown"?s[h+1]:null;k&&(f.preventDefault(),f.stopPropagation(),n(g,k,f.key==="ArrowDown"),Array.from(t.querySelectorAll("[data-pw-order-name]")).find($=>$.dataset.pwOrderName===g.dataset.pwOrderName)?.querySelector(".st-pw-drag-group")?.focus({preventScroll:!0}))})}}function Ja(t,e,a=!1){const s=t.sortBy||"default",o=t.viewMode||"standard",n=[{id:"default",label:"默认排序"},{id:"recent",label:"最近使用"},{id:"duration",label:"聊天时长"},{id:"chats",label:"聊天档数"},{id:"fav",label:"收藏优先"},{id:"name",label:"名称 A-Z"}],i=`<details class="st-pw-action-menu st-pw-quiet-menu st-pw-inline-sort">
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
        <button type="button" class="st-pw-view-seg-btn ${o==="standard"?"active":""}" data-view-mode="standard" title="标准卡片"><i class="fa-solid fa-bars"></i></button>
        <button type="button" class="st-pw-view-seg-btn ${o==="compact"?"active":""}" data-view-mode="compact" title="紧凑单行"><i class="fa-solid fa-grip-lines"></i></button>
        <button type="button" class="st-pw-view-seg-btn ${o==="grid"?"active":""}" data-view-mode="grid" title="头像宫格"><i class="fa-solid fa-border-all"></i></button>
      </div>
      <button type="button" class="menu_button st-pw-mini-btn ${e}" title="新建自定义分组">
        + 新建组
      </button>
    </div>
  `}function Ya({mode:t="inline",compact:e=!1,customGroups:a=[],filterMenu:s="",searchId:o,charSelectId:n,hostChars:i,currentCharName:l,settings:d,sameNameBuckets:u=[]}){const p=t==="inline",h=p?"st-pw-inline-create-btn":"st-pw-modal-create-btn",g=p?"st-pw-inline-upload-btn":"st-pw-modal-upload-btn",A=p?"st-pw-inline-add-group-btn":"st-pw-add-group-btn";d.sortBy,d.viewMode;const f=Array.isArray(u)?u.length:0,k=`
    ${r.updateAvailable&&!r.updateDismissedThisSession?`
          <div class="st-pw-update-banner">
            <span class="st-pw-update-banner-text">
              <i class="fa-solid fa-bell"></i> 检测到 User 人设管理有新版本
            </span>
            <div class="st-pw-update-banner-actions">
              <button type="button" class="menu_button st-pw-mini-btn st-pw-primary-btn st-pw-do-self-update-btn" ${r.isUpdatingExtension?"disabled":""}>
                <i class="fa-solid fa-${r.isUpdatingExtension?"spinner fa-spin":"cloud-arrow-down"}"></i>
                ${r.isUpdatingExtension?"更新中…":"一键更新"}
              </button>
              <button type="button" class="st-pw-icon-btn st-pw-dismiss-update-btn" title="本次会话隐藏此更新条">
                <i class="fa-solid fa-xmark"></i>
              </button>
            </div>
          </div>
        `:""}
    <div class="st-pw-inline-left-top">
      <input type="text" id="${y(o)}" class="text_pole st-pw-sidebar-search st-pw-themed-search" placeholder="搜索人设、分组、世界书…" value="${y(r.searchQuery)}" autocomplete="off" />
      <button type="button" class="menu_button st-pw-mini-btn st-pw-toggle-multi-btn ${r.multiSelectMode?"is-active-mode":""}" title="开启多选模式，批量移入分组、绑卡、绑世界书、导出分享包或删除">
        ${r.multiSelectMode?`完成${r.multiSelectedIds.size>0?` (${r.multiSelectedIds.size})`:""}`:"多选"}
      </button>
      <details class="st-pw-action-menu">
        <summary class="menu_button st-pw-mini-btn st-pw-primary-btn" title="新建人设">+ 新建</summary>
        <div class="st-pw-action-menu-items">
          <button type="button" class="menu_button st-pw-mini-btn ${h}">空白人设</button>
          <button type="button" class="menu_button st-pw-mini-btn ${g}">用头像新建</button>
        </div>
      </details>
      <button type="button" class="menu_button st-pw-mini-btn st-pw-import-share-pack-btn" title="从分享包新建人设">
        <i class="fa-solid fa-file-import" aria-hidden="true"></i> 导入
      </button>
    </div>

    <div class="st-pw-list-tools">
      <div class="st-pw-list-tools-buttons">
      <button type="button" class="menu_button st-pw-mini-btn st-pw-scan-history-btn" ${r.isScanningHistory?"disabled":""} title="扫描全部历史聊天存档的使用时长与场次">
        <i class="fa-solid fa-${r.isScanningHistory?"spinner fa-spin":"chart-simple"}"></i> ${r.isScanningHistory?q(r.scanProgressText||"扫描中…"):"扫描统计"}
      </button>
      <button type="button" class="menu_button st-pw-mini-btn st-pw-toggle-samename-btn ${d.autoGroupSameName?"is-active-mode":""}" title="开启后，名字相同的多个人设（≥2 个同名）将自动归为一组">
        <i class="fa-solid fa-user-group"></i> 同名成组${f>0?` (${f})`:""}
      </button>
      <button type="button" class="menu_button st-pw-mini-btn st-pw-fold-all-btn">全部收起</button>
      <button type="button" class="menu_button st-pw-mini-btn st-pw-sync-cloud-avatars-btn" title="同步刷新图床或云端头像缓存">
        刷新头像
      </button>
      ${p?`
            <button type="button" class="menu_button st-pw-mini-btn st-pw-toggle-raw-list-btn" title="切换到酒馆原生平铺列表">
              原生列表
            </button>
          `:""}
    </div>
    <div class="st-pw-sidebar-create-bar">
      <select id="${y(n)}" class="text_pole st-pw-flex-select" title="选一个角色卡，把多个人设绑到它下面自动归为一组">
        <option value="">+ 按角色绑一组人设…</option>
        ${l?`<option value="${y(l)}">当前角色：${q(l)}</option>`:""}
        ${i.filter(S=>S.name!==l).map(S=>`<option value="${y(S.name)}">${q(S.name)}</option>`).join("")}
      </select>
    </div>
    </div>

    ${Ja(d,A)}
  `;if(!e)return k;const $=k.indexOf('<div class="st-pw-inline-left-top">'),_=document.createElement("template");_.innerHTML=k.slice($);const v=S=>_.content.querySelector(S)?.outerHTML||"",b=S=>`<i class="fa-solid fa-${S}" aria-hidden="true"></i> `;return k.slice(0,$)+`<div class="st-pw-compact-search">
      ${b("magnifying-glass")}${v(".st-pw-sidebar-search")}
      ${fe("新建菜单",v("."+h)+v("."+g),"+ 新建")}
    </div>
    <div class="st-pw-home-quick-actions">
      ${v(".st-pw-import-share-pack-btn")}
      ${v(".st-pw-toggle-multi-btn").replace(`>
        `,`>
        `+b("square-check"))}
      ${s}
      <div class="st-pw-organize-wrap">${fe("整理人设",`
        <span class="st-pw-menu-section">分组整理</span>
        <button type="button" class="st-pw-toggle-samename-btn ${d.autoGroupSameName?"is-active-mode":""}" aria-pressed="${!!d.autoGroupSameName}">
          ${b("user-group")}<span>同名成组</span>${f?`<small>${f}</small>`:""}
        </button>
        <button type="button" class="st-pw-open-character-picker" ${i.length?"":"disabled"}>
          ${b("link")}<span>按角色绑一组人设</span>${b("chevron-right")}
        </button>
        <button type="button" class="st-pw-fold-all-btn">${b("arrows-up-down")}<span>全部收起</span></button>
        <button type="button" class="st-pw-open-reorder" ${a.length?"":"disabled"}>${b("sort")}<span>调整分组顺序</span></button>
        <span class="st-pw-menu-section">数据维护</span>
        <button type="button" class="st-pw-preview-active-prompt-btn">${b("eye")}<span>生效预览</span></button>
        <button type="button" class="st-pw-scan-history-btn st-pw-home-scan-btn" ${r.isScanningHistory?"disabled":""}>${b("chart-simple")}<span>扫描使用统计</span></button>
        <button type="button" class="st-pw-sync-cloud-avatars-btn">${b("rotate-right")}<span>刷新头像</span></button>
        <button type="button" class="st-pw-open-native-persona-btn">${b("arrow-up-right-from-square")}<span>酒馆原生人设面板</span></button>
      `)}<span class="st-pw-scan-indicator" aria-hidden="true" hidden></span></div>
    </div>`}function Ys(t){if(!t)return'<div class="st-pw-active-banner">暂无生效人设，请从下方选择或新建</div>';const e=ba({kind:"persona",id:t.avatarId})||t.avatarUrl,a=ws(t.description)||"还没有人设描述，点此补充";return`<button type="button" class="st-pw-active-banner st-pw-active-persona-link" data-avatar-id="${y(t.avatarId)}"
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
  </button>`}function Lt({force:t=!1}={}){const e=document.querySelector("#stm_pw_wardrobe_modal");if(!e||e.classList.contains("st-pw-hidden")||!t&&document.activeElement&&e.contains(document.activeElement)&&(document.activeElement.tagName==="INPUT"||document.activeElement.tagName==="TEXTAREA"||document.activeElement.tagName==="SELECT")&&document.activeElement.type!=="checkbox")return;const a=Q(),s=st(),o=Xe(),n=Yt(),i=At()?.name||"",{characterGroups:l,customGroups:d,ungroupedMembers:u,sameNameBuckets:p}=Xt(s),h=s.find(x=>x.isActive)||null,g=s.find(x=>x.avatarId===r.selectedAvatarId)||h||s[0]||null;if(g&&r.selectedAvatarId!==g.avatarId&&(r.selectedAvatarId=g.avatarId),r.activeFilter.startsWith("char:")&&!l.some(x=>x.id===r.activeFilter)&&(r.activeFilter="all"),r.activeFilter.startsWith("group:")&&!d.some(x=>x.id===r.activeFilter)&&(r.activeFilter="all"),r.activeFilter.startsWith("gparent:")){const x=r.activeFilter.slice(8);d.some(R=>nt(R.name).parent===x)||(r.activeFilter="all")}const A=r.searchQuery.trim().toLowerCase(),f=h?h.meta:null,k=f?f.extraWorldbooks.filter(x=>x.enabled&&x.name):[],$=f?f.traits.filter(x=>x.enabled&&String(x.content||"").trim()):[],_=e.classList.contains("stm-embedded-wardrobe"),v=_&&r.multiSelectMode,b=_?r.inlineOptions:null,S=b?.detail,E=_&&!v&&(r.wardrobeDetailPage||!!S),L=_&&!v&&!S&&r.wardrobeReorderParent!==null;if(S){const{avatarId:x,name:R,title:D,avatarUrl:z}=g??{};S.select(g?{avatarId:x,name:R,title:D,avatarUrl:z}:null)}const N=_?Ja(a,"st-pw-add-group-btn",!0):"",c=_?`${Ys(h)}
  ${h?.lorebook||k.length||$.length?`<div class="st-pw-active-extras">
    ${h?.lorebook?`<span>世界书：${q(h.lorebook)}</span>
      <button type="button" class="st-pw-act-popup-book" data-book="${y(h.lorebook)}">条目</button>
      <button type="button" class="st-pw-act-jump-book" data-book="${y(h.lorebook)}">跳转</button>`:""}
    ${k.length||$.length?`<span>附加书 ${k.length} · 随身设定 ${$.length}</span>`:""}
  </div>`:""}`:"",m=`
    <div class="st-pw-wardrobe-dialog" role="dialog" aria-modal="true">
      ${_?"":`<div class="st-pw-modal-header">
        <div class="st-pw-header-left">
          ${_?"":'<span class="st-pw-modal-title">人设管理</span>'}
          <span class="st-pw-header-meta">当前生效：<strong>${q(h?h.name:"无")}</strong></span>
          ${h?.lorebook?`
                <span class="st-pw-header-divider">·</span>
                <span class="st-pw-header-meta">世界书：<strong>${q(h.lorebook)}</strong></span>
                <button type="button" class="menu_button st-pw-mini-btn st-pw-act-popup-book" data-book="${y(h.lorebook)}">条目</button>
                <button type="button" class="menu_button st-pw-mini-btn st-pw-act-jump-book" data-book="${y(h.lorebook)}">跳转</button>
              `:""}
          ${k.length||$.length?`<span class="st-pw-header-divider">·</span><span class="st-pw-header-meta">附加书 ${k.length} · 随身设定 ${$.length}</span>`:""}
        </div>
        <div class="st-pw-modal-header-actions">
          <button type="button" class="menu_button st-pw-mini-btn st-pw-preview-active-prompt-btn">生效预览</button>
          ${_?"":'<button type="button" class="menu_button st-pw-mini-btn st-pw-refresh-host-btn" title="同步列表"><i class="fa-solid fa-rotate"></i></button>'}
          <button type="button" class="menu_button st-pw-mini-btn st-pw-close-wardrobe-btn" title="关闭"><i class="fa-solid fa-xmark"></i> 关闭</button>
        </div>
      </div>`}

      <div class="st-pw-workbench ${v?"st-pw-bulk-mode":""} ${E?"st-pw-show-detail":"st-pw-show-list"}${S?" st-pw-external-detail":""}"${r.desktopSidebarWidth?` style="--st-pw-sidebar-w:${r.desktopSidebarWidth}px"`:""}>
        <aside class="st-pw-sidebar" tabindex="-1" aria-label="人设列表">
          ${v?zs():`${_?'<div class="st-pw-wardrobe-home-card">'+c:""}
          ${Ya({mode:"modal",compact:_,customGroups:d,filterMenu:_?Vs(s,l,d,u):"",searchId:"st_pw_search_input",charSelectId:"st_pw_create_char_group_select",hostChars:n,currentCharName:i,settings:a,sameNameBuckets:p})}

          ${Va(s,l,d,u,_)}
          ${_?`<div class="st-pw-scan-status" hidden>
            <div class="st-pw-scan-status-line"><i class="fa-solid fa-rotate-right" aria-hidden="true"></i>
              <span data-pw-scan-label role="status"></span><strong data-pw-scan-count></strong>
            </div><progress aria-label="扫描使用统计进度"></progress>
          </div></div>`:""}
          ${_&&!L?'<div class="st-pw-mobile-band" aria-hidden="true"></div>':""}
          ${L?"":N}
          ${L||_?"":Ga(a,n,i,o)}`}

          <!-- 分组树列表：同一角色下绑的多个 User 自动归在一组，自定义组也自动归在一组 -->
          <div class="st-pw-persona-list is-view-${y(v?"standard":a.viewMode||"standard")}" ${L?"hidden":""}>
            ${as(s,g?.avatarId,l,d,u,A,_)}
          </div>
          ${L?Ks(d,r.wardrobeReorderParent):""}
          ${v?Gs(a,n,i,o):""}
        </aside>

        <div class="st-pw-column-resize" role="separator" aria-label="调整人设列表宽度" aria-orientation="vertical" tabindex="0"></div>
        <main class="st-pw-detail-pane">
          ${g?S?"<div data-st-pw-inline-detail></div>":Xs(g,o,n,i,a,!!b?.openAvatarRotation,_):'<div class="st-pw-empty-state">未选择 User</div>'}
        </main>
      </div>
    </div>
  `;if(e.childElementCount>0&&m===r.lastModalRenderedHtml)return;const w=e.querySelector(".st-pw-persona-list"),C=e.querySelector(".st-pw-detail-pane"),P=w?.clientHeight?w.scrollTop:r.savedModalListScrollTop,M=e.querySelector(".st-pw-reorder-rows")?.scrollTop||0,j=C?C.scrollTop:r.savedModalDetailScrollTop;r.lastModalRenderedHtml=m,e.wardrobePopoverCleanup?.(),e.wardrobeCharacterPickerCleanup?.(),e.innerHTML=m,S&&e.querySelector("[data-st-pw-inline-detail]")?.append(S.element),qt(e),ca(e,g,s),Js(e),Ye(e),Zs(e),g&&b?.openAvatarRotation&&e.querySelector(".st-pw-avatar-rotation-btn")?.addEventListener("click",()=>{const x=r.wardrobeDraft;if(x?.id===g.avatarId&&(x.desc!==x.saved.desc||x.note!==x.saved.note)){oe("warning","人设有改动，请先保存再设置头像轮换。"),e.querySelector("#st_pw_save_base_desc_btn")?.focus({preventScroll:!0});return}b.openAvatarRotation(g.avatarId)});const W=e.querySelector(".st-pw-persona-list"),Z=e.querySelector(".st-pw-detail-pane"),X=e.querySelector(".st-pw-reorder-rows");X&&(X.scrollTop=M),W&&(W.clientHeight&&(W.scrollTop=P),W.addEventListener("scroll",()=>{r.savedModalListScrollTop=W.scrollTop},{passive:!0})),Z&&(Z.scrollTop=j,Z.addEventListener("scroll",()=>{r.savedModalDetailScrollTop=Z.scrollTop},{passive:!0}))}function Qa(t,e,a){return`
    <div class="st-pw-batch-box">
      <div class="st-pw-batch-head">
        <span>勾选要归入「<strong>${q(e)}</strong>」的 User：</span>
        <button type="button" class="st-pw-link-btn st-pw-close-batch">完成</button>
      </div>
      <div class="st-pw-batch-list">
        ${a.map(s=>{const o=t==="character"?s.meta.boundCharacters.some(n=>n.toLowerCase()===e.toLowerCase()):He(s.meta,e);return`
              <label class="st-pw-batch-item">
                <input type="checkbox" class="st-pw-batch-check" data-target-type="${y(t)}" data-target-name="${y(e)}" data-avatar-id="${y(s.avatarId)}" ${o?"checked":""} />
                <span>${q(s.name)}</span>
              </label>
            `}).join("")}
      </div>
    </div>
  `}function la(t,e,a=!1){const s=it(t?.meta),o=(e.groups||[]).filter(n=>!s.includes(n));return`
    <div class="st-pw-char-chips-row st-pw-group-chips-row">
      ${s.length===0?a?"":'<span class="st-pw-muted" style="font-size:0.82rem;">未加入自定义分组</span>':s.map(n=>`
                  <span class="st-pw-char-chip st-pw-group-chip">
                    <span class="st-pw-group-chip-jump" data-group="${y(n)}" title="点击在左侧筛选该分组下的所有 User"><i class="fa-solid fa-folder" style="opacity:0.75;margin-right:3px;"></i>${q(n)}</span>
                    <button type="button" class="st-pw-chip-remove st-pw-group-chip-remove" data-group="${y(n)}" title="从分组「${y(n)}」移出">×</button>
                  </span>
                `).join("")}
      ${a?`<button type="button" class="st-pw-persona-add st-pw-pick-detail-group" aria-label="添加分组">+ 分组</button>
        <template class="st-pw-detail-group-options">
          ${o.map(n=>`<option value="add:${y(n)}">${q(n)}</option>`).join("")}
          <option value="__new__">新建自定义分组</option>
          ${s.length>=2?'<option value="__clear_all__">清空所属分组</option>':""}
        </template>`:`<select id="st_pw_detail_group" class="text_pole st-pw-char-add-select" title="将此 User 加入自定义分组（支持同时属于多个分组）">
        <option value="">+ 加入自定义分组…</option>
        ${o.map(n=>`<option value="add:${y(n)}">加入分组：${q(n)}</option>`).join("")}
        <option value="__new__">+ 新建自定义分组…</option>
        ${s.length>=2?`<option value="__clear_all__">— 清空所属分组 (${s.length}) —</option>`:""}
      </select>`}
    </div>
  `}function It({mode:t="create_group",targetName:e="",presetParent:a="",preselectedIds:s=[],draftParent:o=void 0,draftCustomParent:n="",draftGroupName:i=void 0,onSaved:l=null}={}){const d=Q(),u=pt(st(),d.sortBy||"default"),p=String(e||"").trim(),h=String(a||"").split("/")[0].trim(),g=t==="create_group",A=t==="edit_group",f=t==="edit_group_meta",k=t==="edit_character",$=g||A||f,_=nt(p),v=Cs(d).filter(I=>g?!0:_.isSubgroup||I!==p);h&&!v.includes(h)&&v.unshift(h),_.isSubgroup&&_.parent&&!v.includes(_.parent)&&v.unshift(_.parent);const b=o!==void 0?String(o):g?h:_.isSubgroup?_.parent:"",S=String(n||""),E=i!==void 0?String(i):g?"":_.isSubgroup?_.child:_.fullName,L=Ee(u),N=new Set(s.filter(Boolean));if((A||f)&&p){const I=(_.isSubgroup?_.child:_.fullName).toLowerCase();for(const U of u)(He(U.meta,p)||d.autoGroupSameName&&ra(U.name).toLowerCase()===I)&&N.add(U.avatarId)}else if(k&&p){const I=p.toLowerCase();for(const U of u)U.meta.boundCharacters.some(K=>K.toLowerCase()===I)&&N.add(U.avatarId)}const c=new Set(N);let m="",w="all",C="",P=[],M=document.querySelector("#st_pw_group_member_modal");M||(M=document.createElement("div"),M.id="st_pw_group_member_modal",M.className="st-pw-modal-backdrop st-pw-group-picker-backdrop",document.body.appendChild(M)),qe(M),M.style.setProperty("--pw-gp-open-height",Math.max(window.innerHeight,document.documentElement.clientHeight)+"px"),zt(M),M.classList.remove("st-pw-hidden");const j=g?"新建分组":f?`编辑分组「${p}」`:k?`管理角色「${p}」绑定的 User`:`编辑分组「${p}」与成员`,W=u.filter(I=>it(I.meta).length===0).length,Z=u.filter(I=>I.meta.favorite).length,X=b==="__custom_parent__",x=[{value:"",label:"无（一级分组）"},...v.map(I=>({value:I,label:I})),{value:"__custom_parent__",label:"新建上级大类…"}],R=x.find(I=>I.value===b)||x[0];M.innerHTML=`
    <div class="st-pw-group-picker-dialog st-pw-gp-polished ${f?"st-pw-gp-meta-only-dialog":""}" role="dialog" aria-modal="true" aria-label="${y(j)}">
      <div class="st-pw-modal-header">
        <div class="st-pw-header-left">
          <span class="st-pw-modal-title">${q(j)}</span>
        </div>
        <div class="st-pw-modal-header-actions">
          <button type="button" class="st-pw-gp-close-btn" aria-label="关闭" title="关闭"><i class="fa-solid fa-xmark" aria-hidden="true"></i></button>
        </div>
      </div>

      <div class="st-pw-gp-main">
      <div class="st-pw-gp-controls">
        ${$?`
              <div class="st-pw-gp-name-wrap">
                <input type="text" id="st_pw_gp_group_name" class="text_pole st-pw-gp-name-input" aria-label="分组名称"
                  placeholder="输入分组名称（支持 大类/子组）" value="${y(E)}" autocomplete="off" />
                <div class="st-pw-gp-parent-row">
                  <span class="st-pw-gp-field-label">上级大类</span>
                  <select id="st_pw_gp_parent_select" hidden>
                    ${x.map(I=>`<option value="${y(I.value)}" ${I===R?"selected":""}>${q(I.label)}</option>`).join("")}
                  </select>
                  <button type="button" class="st-pw-gp-parent-trigger" aria-label="选择上级大类" aria-expanded="false"
                    aria-controls="st_pw_gp_parent_options"><span>${q(R.label)}</span><i class="fa-solid fa-chevron-down" aria-hidden="true"></i></button>
                  <button type="button" class="st-pw-link-btn st-pw-gp-quick-new-parent" title="创建新的上级大类">+ 新建大类</button>
                  <div id="st_pw_gp_parent_options" class="st-pw-gp-parent-options" hidden>
                    <input type="search" class="st-pw-themed-search" aria-label="搜索上级大类" placeholder="搜索上级大类…" autocomplete="off">
                    <div class="st-pw-gp-parent-matches">
                      ${x.map(I=>`<button type="button" data-pw-parent-value="${y(I.value)}"
                        aria-pressed="${I===R}">${q(I.label)}</button>`).join("")}
                      <div class="st-pw-gp-no-parent-match" role="status" hidden>没有匹配的大类</div>
                    </div>
                  </div>
                  <input type="text" id="st_pw_gp_custom_parent" class="text_pole st-pw-gp-custom-parent ${X?"":"st-pw-hidden"}"
                    aria-label="新建上级大类名称" placeholder="输入新大类名称…" value="${y(S)}" autocomplete="off" />
                </div>
                <div class="st-pw-gp-name-err st-pw-hidden">请先填写分组名称</div>
                ${!f&&L.length>0?`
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
                                  ${q(I.name)} (${I.members.length})
                                </button>
                              `).join("")}
                        </div>
                      </div>
                    `:""}
              </div>
            `:""}

        ${f?"":`
              <div class="st-pw-gp-search-row">
                <div class="st-pw-gp-search-input-wrap">
                  <i class="fa-solid fa-magnifying-glass st-pw-gp-search-icon"></i>
                  <input type="text" id="st_pw_gp_search" class="text_pole st-pw-gp-search-input st-pw-themed-search" aria-label="搜索成员" placeholder="搜索成员名称、分组或标签…" autocomplete="off" />
                  <button type="button" class="st-pw-gp-search-clear st-pw-hidden" title="清空搜索">×</button>
                </div>
              </div>

              <div class="st-pw-gp-toolbar-row">
                <div class="st-pw-group-tabs st-pw-gp-tabs">
                  <button type="button" class="st-pw-filter-pill active" data-gp-tab="all">全部 ${u.length}</button>
                  <button type="button" class="st-pw-filter-pill" data-gp-tab="checked">已选 <span class="st-pw-gp-tab-checked-num">${c.size}</span></button>
                  <button type="button" class="st-pw-filter-pill" data-gp-tab="ungrouped">未分组 ${W}</button>
                  <button type="button" class="st-pw-filter-pill" data-gp-tab="fav">收藏 ${Z}</button>
                </div>
                <button type="button" class="st-pw-link-btn st-pw-gp-select-visible" aria-pressed="false" title="只操作当前筛选结果">全选</button>
              </div>
            `}
      </div>

      ${f?"":'<div class="st-pw-gp-list"></div>'}
      </div>

      <div class="st-pw-gp-footer">
        ${f?`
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
  `;const D=M.querySelector(".st-pw-gp-list"),z=M.querySelector("#st_pw_gp_parent_select"),et=M.querySelector("#st_pw_gp_custom_parent"),gt=M.querySelector(".st-pw-gp-quick-new-parent"),at=M.querySelector("#st_pw_gp_group_name"),T=M.querySelector(".st-pw-gp-name-err"),H=M.querySelector("#st_pw_gp_search"),J=M.querySelector(".st-pw-gp-search-clear"),G=M.querySelector(".st-pw-gp-confirm-btn"),ot=M.querySelector(".st-pw-gp-select-visible"),ct=M.querySelector(".st-pw-gp-polished"),rt=M.querySelector(".st-pw-gp-parent-trigger"),dt=M.querySelector(".st-pw-gp-parent-options"),vt=dt?.querySelector("input"),Gt=[...dt?.querySelectorAll("[data-pw-parent-value]")||[]],Pe=M.querySelector(".st-pw-gp-samename-toggle"),Me=M.querySelector(".st-pw-gp-samename-chips");function is(){if(!(!rt||!z)){rt.querySelector("span").textContent=z.selectedOptions[0]?.textContent||x[0].label;for(const I of Gt)I.setAttribute("aria-pressed",String(I.dataset.pwParentValue===z.value))}}function se(I){if(!(!dt||!rt)&&(dt.hidden=!I,rt.setAttribute("aria-expanded",String(I)),I&&vt)){const U=rt.closest(".st-pw-gp-parent-row").getBoundingClientRect(),K=rt.getBoundingClientRect(),ut=ct.querySelector(".st-pw-gp-main").getBoundingClientRect().bottom,mt=K.bottom+5;dt.style.setProperty("--pw-gp-choices-top",mt-U.top+"px"),dt.style.setProperty("--pw-gp-choices-room",Math.max(82,ut-mt-6)+"px"),vt.value="",vt.dispatchEvent(new Event("input"))}}rt?.addEventListener("click",()=>se(dt.hidden)),dt?.addEventListener("keydown",I=>{I.key!=="Escape"||I.isComposing||(I.preventDefault(),I.stopPropagation(),se(!1),rt.focus({preventScroll:!0}))}),ct?.addEventListener("click",I=>{dt&&!dt.hidden&&!I.target.closest(".st-pw-gp-parent-row")&&se(!1)}),vt?.addEventListener("input",()=>{const I=vt.value.trim().toLowerCase();let U=!1;for(const K of Gt)K.hidden=!K.textContent.toLowerCase().includes(I),K.hidden||(U=!0);dt.querySelector('[role="status"]').hidden=U,dt.querySelector(".st-pw-gp-parent-matches").scrollTop=0});for(const I of Gt)I.addEventListener("click",()=>{z.value=I.dataset.pwParentValue,se(!1),z.dispatchEvent(new Event("change"))});Pe?.addEventListener("click",()=>{if(!Me)return;const I=Me.hidden=!Me.hidden;Pe.setAttribute("aria-expanded",String(!I)),Pe.setAttribute("aria-label",I?"展开同名建议":"收起同名建议")}),z?.addEventListener("change",()=>{const I=z.value==="__custom_parent__";et?.classList.toggle("st-pw-hidden",!I),et?.classList.remove("st-pw-input-invalid"),T?.classList.add("st-pw-hidden"),is(),I?et?.focus():at&&(at.placeholder=z.value?`在「${z.value}」下输入子分组名称…`:"输入分组名称（支持 大类/子组）")}),gt?.addEventListener("click",()=>{z&&(z.value="__custom_parent__",se(!1),z.dispatchEvent(new Event("change")))}),et?.addEventListener("input",()=>{et.classList.remove("st-pw-input-invalid"),T?.classList.add("st-pw-hidden")}),et?.addEventListener("keydown",I=>{I.key==="Enter"&&(I.preventDefault(),at&&!at.value.trim()?at.focus():G?.click())}),M.querySelectorAll(".st-pw-gp-samename-chip[data-samename]").forEach(I=>{I.addEventListener("click",()=>{const U=I.getAttribute("data-samename")||"";if(!U)return;const K=L.find(ut=>ut.keyLower===U.toLowerCase());if(at&&(at.value=U,at.classList.remove("st-pw-input-invalid"),T?.classList.add("st-pw-hidden")),K){c.clear();for(const ut of K.members)c.add(ut.avatarId);Ut()}})}),M.querySelector(".st-pw-gp-auto-all-samename")?.addEventListener("click",()=>{d.autoGroupSameName=!0;const{groupCount:I,memberCount:U}=Ns(u),K=document.querySelector("#st_pw_auto_group_samename");K&&(K.checked=!0),jt(),B(),I>0&&globalThis.toastr?.success?.(`已按同名自动创建/归并 ${I} 个分组（共整理 ${U} 个同名 User）`)}),M.querySelector(".st-pw-gp-switch-members")?.addEventListener("click",()=>{It({mode:"edit_group",targetName:p,draftParent:z?z.value:"",draftCustomParent:et?et.value:"",draftGroupName:at?at.value:E,onSaved:l})});function Ne(){if(z?.value==="__custom_parent__"&&!String(et?.value||"").replaceAll("/","·").trim())return T&&(T.textContent="请先输入新上级大类名称（若不需要大类，可将下拉框切回「无」）",T.classList.remove("st-pw-hidden")),et?.classList.add("st-pw-input-invalid"),et?.focus(),globalThis.toastr?.warning?.("请先输入新上级大类名称"),null;const I=String(at?.value||"").trim();if(!I)return T&&(T.textContent="请先填写分组名称",T.classList.remove("st-pw-hidden")),at?.classList.add("st-pw-input-invalid"),at?.focus(),globalThis.toastr?.warning?.("请先输入分组名称"),null;let U="";z&&(z.value==="__custom_parent__"?U=String(et?.value||"").replaceAll("/","·").trim():U=String(z.value||"").trim());const K=U?`${U}/${I.replaceAll("/","·").trim()}`:I;return Tt(K)||null}function ls(){const I=m.trim().toLowerCase();return u.filter(U=>w==="checked"&&!c.has(U.avatarId)||w==="ungrouped"&&it(U.meta).length>0||w==="fav"&&!U.meta.favorite?!1:wt(U,I))}function Ue(){const I=c.size;if(ot){const U=P.length>0&&P.every(K=>c.has(K));ot.disabled=!P.length,ot.textContent=U?"取消全选":"全选",ot.setAttribute("aria-pressed",String(U))}M.querySelectorAll(".st-pw-gp-count-num, .st-pw-gp-tab-checked-num").forEach(U=>{U.textContent=String(I)}),M.querySelectorAll("[data-gp-tab]").forEach(U=>{U.classList.toggle("active",U.getAttribute("data-gp-tab")===w)}),G&&(g?G.innerHTML=I>0?`创建分组（${I} 人）`:"创建空分组":f?G.innerHTML='<i class="fa-solid fa-check"></i> 保存修改':A?G.innerHTML=`<i class="fa-solid fa-check"></i> 保存修改 (${I})`:G.innerHTML=`<i class="fa-solid fa-check"></i> 保存成员 (${I})`)}function Ut(){const I=D?ls():[];if(P=I.map(U=>U.avatarId),Ue(),!!D){if(I.length===0){D.innerHTML=`<div class="st-pw-empty-state">${m.trim()?"没有匹配当前搜索词的 User，试试换个关键词":w==="checked"?"暂未勾选任何 User，切回「全部」点击任意行即可多选":"当前筛选下暂无 User"}</div>`;return}D.innerHTML=I.map(U=>{const K=c.has(U.avatarId),ut=Ct(U.avatarId),mt=it(U.meta),_t=A&&p?mt.filter(_e=>_e!==p):mt,Rt=_t.slice(0,2),Ot=_t.length-Rt.length,re=Rt.map(_e=>`<span class="st-pw-tiny-tag">${A?`也在:${q(_e)}`:q(_e)}</span>`).join("")+(Ot>0?`<span class="st-pw-tiny-tag" title="${y(_t.join(" / "))}">+${Ot}组</span>`:""),Vt=U.meta.boundCharacters?.length||0,$e=[];return $e.push(U.lorebook?`<span class="st-pw-item-book">${q(U.lorebook)}</span>`:'<span class="st-pw-muted">未绑书</span>'),Vt>0&&$e.push(`<span>· 绑${Vt}卡${Vt===1?`(${q(U.meta.boundCharacters[0])})`:""}</span>`),U.meta.tags?.length&&$e.push(`<span class="st-pw-muted">· #${q(U.meta.tags.slice(0,2).join(" #"))}</span>`),`
          <div class="st-pw-gp-item ${K?"is-checked":""}" data-avatar-id="${y(U.avatarId)}">
            <input type="checkbox" class="st-pw-gp-check" data-avatar-id="${y(U.avatarId)}" ${K?"checked":""} aria-label="勾选 ${y(U.name)}" />
            <img class="st-pw-item-avatar st-pw-gp-avatar b-loaded loaded" src="${y(U.avatarUrl)}" data-real-src="${y(U.avatarUrl)}" data-no-lazy="1" data-loaded="true" data-avatar-id="${y(U.avatarId)}" data-fallback-src="${y(ut)}" decoding="async" alt="" />
            <div class="st-pw-item-main">
              <div class="st-pw-item-title-line">
                <span class="st-pw-item-name">${q(U.name)}</span>
                ${U.isActive?'<span class="st-pw-tiny-tag">当前</span>':""}
                ${re}
              </div>
              <div class="st-pw-item-sub-line">
                ${$e.join(" ")}
              </div>
            </div>
          </div>
        `}).join(""),qt(D)}}function ua(I,U,K=!1){if(!I||!D)return;const ut=typeof U=="boolean"?U:!c.has(I);if(K&&C&&C!==I){const mt=P.indexOf(C),_t=P.indexOf(I);if(mt!==-1&&_t!==-1){const[Rt,Ot]=mt<_t?[mt,_t]:[_t,mt];for(let re=Rt;re<=Ot;re++){const Vt=P[re];ut?c.add(Vt):c.delete(Vt)}}else ut?c.add(I):c.delete(I)}else ut?c.add(I):c.delete(I);if(C=I,w==="checked"&&!ut){const mt=D.scrollTop;Ut(),D.scrollTop=mt;return}D.querySelectorAll(".st-pw-gp-item").forEach(mt=>{const _t=mt.getAttribute("data-avatar-id"),Rt=c.has(_t);mt.classList.toggle("is-checked",Rt);const Ot=mt.querySelector(".st-pw-gp-check");Ot&&Ot.checked!==Rt&&(Ot.checked=Rt)}),Ue()}const jt=()=>{M.classList.add("st-pw-hidden")};M.querySelector(".st-pw-gp-close-btn")?.addEventListener("click",jt),M.querySelector(".st-pw-gp-cancel-btn")?.addEventListener("click",jt),at?.addEventListener("input",()=>{T?.classList.add("st-pw-hidden"),at.classList.remove("st-pw-input-invalid")}),at?.addEventListener("keydown",I=>{I.key==="Enter"&&(I.preventDefault(),g&&c.size===0&&H?H.focus():G?.click())});let je=!1;H?.addEventListener("compositionstart",()=>{je=!0}),H?.addEventListener("compositionend",I=>{je=!1,m=I.target.value||"",J?.classList.toggle("st-pw-hidden",!m),D&&(D.scrollTop=0),Ut()}),H?.addEventListener("input",I=>{m=I.target.value||"",J?.classList.toggle("st-pw-hidden",!m),!je&&(D&&(D.scrollTop=0),Ut())}),J?.addEventListener("click",()=>{m="",H&&(H.value="",H.focus()),J.classList.add("st-pw-hidden"),D&&(D.scrollTop=0),Ut()}),M.querySelectorAll("[data-gp-tab]").forEach(I=>{I.addEventListener("click",()=>{const U=I.getAttribute("data-gp-tab")||"all";w!==U&&(w=U,D&&(D.scrollTop=0),Ut())})}),ot?.addEventListener("click",()=>{const I=P.length>0&&P.every(U=>c.has(U));for(const U of P)I?c.delete(U):c.add(U);if(w==="checked"&&I){Ut();return}D?.querySelectorAll(".st-pw-gp-item").forEach(U=>{const K=c.has(U.dataset.avatarId);U.classList.toggle("is-checked",K);const ut=U.querySelector(".st-pw-gp-check");ut&&(ut.checked=K)}),Ue()}),D?.addEventListener("click",I=>{const U=I.target.closest(".st-pw-gp-item");if(!U)return;const K=U.getAttribute("data-avatar-id");K&&(I.target.classList.contains("st-pw-gp-check")?ua(K,I.target.checked,!!I.shiftKey):(I.preventDefault(),ua(K,!c.has(K),!!I.shiftKey)))}),G?.addEventListener("click",async()=>{if(g){const I=Ne();if(!I)return;d.groups.includes(I)||d.groups.push(I);for(const K of c)Jt(lt(K),I);const U=nt(I);if(Array.isArray(d.excludedAutoSameNames)){const K=new Set([I.toLowerCase(),(U.child||U.fullName).toLowerCase()]);d.excludedAutoSameNames=d.excludedAutoSameNames.filter(ut=>!K.has(String(ut||"").trim().toLowerCase()))}r.batchAssignTarget=null,U.isSubgroup&&r.collapsedSections.delete(`gparent:${U.parent}`),r.collapsedSections.delete(`group:${I}`),$t(),F(),O(),jt(),B(),l?.(I,[...c]),globalThis.toastr?.success?.(c.size>0?`已创建分组「${I}」并加入 ${c.size} 个 User`:`已创建分组「${I}」`);return}if(f&&p){const I=Ne();if(!I)return;if(I===p){jt();return}Fe(new Map([[p,I]]));const U=nt(I);r.batchAssignTarget=null,$t(),F(),O(),jt(),B(),l?.(I,[...c]),globalThis.toastr?.success?.(!_.isSubgroup&&U.isSubgroup?`已将「${p}」归入大类「${U.parent}」`:_.isSubgroup&&!U.isSubgroup?`已将「${I}」移出大类，恢复为一级分组`:`已更新分组为「${I}」`);return}if(A&&p){const I=Ne();if(!I)return;I!==p?Fe(new Map([[p,I]])):d.groups.includes(I)||d.groups.push(I);for(const K of u){const ut=lt(K.avatarId),mt=N.has(K.avatarId);c.has(K.avatarId)?Jt(ut,I):(I===p||mt)&&ce(ut,I)}const U=nt(I);r.batchAssignTarget=null,U.isSubgroup&&r.collapsedSections.delete(`gparent:${U.parent}`),r.collapsedSections.delete(`group:${I}`),$t(),F(),O(),jt(),B(),l?.(I,[...c]),globalThis.toastr?.success?.(`已保存分组「${I}」（共 ${c.size} 人）`);return}if(k&&p){G.disabled=!0;for(const I of u){const U=N.has(I.avatarId),K=c.has(I.avatarId);!U&&K?await Pt(I.avatarId,p,{skipRefresh:!0}):U&&!K&&await Zt(I.avatarId,p,{skipRefresh:!0})}r.batchAssignTarget=null,r.collapsedSections.delete(`char:${p}`),$t(),F(),O(),jt(),B(),l?.(p,[...c]),globalThis.toastr?.success?.(`已更新角色「${p}」绑定的 User（共 ${c.size} 人）`)}}),Ut(),requestAnimationFrame(()=>{if(!(!ct?.isConnected||M.classList.contains("st-pw-hidden"))){if(matchMedia("(pointer: coarse)").matches){ct.querySelector(".st-pw-gp-close-btn")?.focus({preventScroll:!0});return}X&&et?et.focus({preventScroll:!0}):(g||f)&&at?at.focus({preventScroll:!0}):H&&H.focus({preventScroll:!0})}})}function Qs(t){const e=String(t||"").trim();if(!e)return;const a=st(),{customGroups:s}=Xt(a),o=new Map;for(const $ of s){const _=nt($.name);_.isSubgroup&&o.set(_.parent,(o.get(_.parent)||0)+1)}const n=s.filter($=>{const _=nt($.name);return _.isSubgroup&&_.parent===e}),i=s.filter($=>!nt($.name).isSubgroup&&$.name!==e&&!(o.get($.name)>0)),l=[...n.map($=>({fullName:$.name,displayName:nt($.name).child,memberCount:$.members.length,wasChild:!0})),...i.map($=>({fullName:$.name,displayName:$.name,memberCount:$.members.length,wasChild:!1}))],d=new Set(n.map($=>$.name));let u=document.querySelector("#st_pw_group_member_modal");u||(u=document.createElement("div"),u.id="st_pw_group_member_modal",u.className="st-pw-modal-backdrop st-pw-group-picker-backdrop",document.body.appendChild(u)),zt(u),u.classList.remove("st-pw-hidden");const p=`编辑大类文件夹「${e}」`;u.innerHTML=`
    <div class="st-pw-group-picker-dialog" role="dialog" aria-modal="true" aria-label="${y(p)}">
      <div class="st-pw-modal-header">
        <div class="st-pw-header-left">
          <span class="st-pw-modal-title">${q(p)}</span>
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
        ${l.length===0?'<div class="st-pw-empty-state">暂无可调整的子分组或独立分组</div>':l.map($=>{const _=d.has($.fullName);return`
                    <div class="st-pw-gp-item ${_?"is-checked":""}" data-folder-name="${y($.fullName)}">
                      <input type="checkbox" class="st-pw-gp-check" data-folder-name="${y($.fullName)}" ${_?"checked":""} />
                      <div class="st-pw-item-main">
                        <div class="st-pw-item-title-line">
                          <i class="fa-${$.wasChild?"solid fa-folder-tree":"regular fa-folder"}" style="opacity:0.8;"></i>
                          <span class="st-pw-item-name">${q($.displayName)}</span>
                          <span class="st-pw-tiny-tag">${$.memberCount} 人</span>
                          <span class="st-pw-tiny-tag">${$.wasChild?"当前子组":"独立分组"}</span>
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
  `;const h=()=>u.classList.add("st-pw-hidden");u.querySelector(".st-pw-gp-close-btn")?.addEventListener("click",h),u.querySelector(".st-pw-gp-cancel-btn")?.addEventListener("click",h);const g=u.querySelector("#st_pw_parent_edit_name"),A=u.querySelector(".st-pw-gp-name-err"),f=u.querySelector(".st-pw-gp-list"),k=u.querySelector(".st-pw-gp-count-num");g?.addEventListener("input",()=>{g.classList.remove("st-pw-input-invalid"),A?.classList.add("st-pw-hidden")}),f?.addEventListener("click",$=>{const _=$.target.closest(".st-pw-gp-item");if(!_)return;const v=_.getAttribute("data-folder-name");if(!v)return;const b=$.target.classList.contains("st-pw-gp-check")?$.target.checked:!d.has(v);$.target.classList.contains("st-pw-gp-check")||$.preventDefault(),b?d.add(v):d.delete(v),_.classList.toggle("is-checked",b);const S=_.querySelector(".st-pw-gp-check");S&&(S.checked=b),k&&(k.textContent=String(d.size))}),u.querySelector(".st-pw-gp-confirm-btn")?.addEventListener("click",()=>{const $=String(g?.value||"").replaceAll("/","·").trim();if(!$){A?.classList.remove("st-pw-hidden"),g?.classList.add("st-pw-input-invalid"),g?.focus(),globalThis.toastr?.warning?.("请填写大类名称");return}const _=new Map;if($!==e){const v=Q();((v.groups||[]).includes(e)||Object.values(v.profiles||{}).some(b=>it(b).includes(e)))&&_.set(e,$)}for(const v of l){const b=d.has(v.fullName);if(v.wasChild){const S=b?`${$}/${v.displayName}`:v.displayName;S!==v.fullName&&_.set(v.fullName,S)}else b&&_.set(v.fullName,`${$}/${v.displayName}`)}_.size>0&&Fe(_),r.activeFilter===`gparent:${e}`&&(r.activeFilter=d.size>0?`gparent:${$}`:"all"),r.collapsedSections.delete(`gparent:${$}`),$t(),F(),O(),h(),B(),globalThis.toastr?.success?.(`已保存大类「${$}」（共 ${d.size} 个子分组）`)}),requestAnimationFrame(()=>{g?.focus({preventScroll:!0})})}function Nt(t,e,a="",s=Dt(t)){return`
    <button type="button" class="st-pw-right-block-toggle" data-block-id="${y(t)}" aria-expanded="${!s}" title="点击折叠或展开此栏">
      <i class="fa-solid fa-chevron-${s?"right":"down"} st-pw-folder-arrow"></i>
      <span class="st-pw-block-title">${q(e)}</span>
      ${s&&a?`<span class="st-pw-block-summary-pill">${q(a)}</span>`:""}
    </button>
  `}function Xa(t,e,a="",s=!1){const o=Array.isArray(t?.meta?.boundCharacters)?t.meta.boundCharacters:[],n=String(a||"").toLowerCase(),i=[...o].sort((h,g)=>{const A=n&&h.toLowerCase()===n,f=n&&g.toLowerCase()===n;return A!==f?A?-1:1:0}),l=i.length,d=r.expandedBoundCharsForAvatar.has(t.avatarId),u=l>De&&!d,p=u?i.slice(0,De):i;return`
    <div class="st-pw-char-chips-row">
      ${l===0?'<span class="st-pw-muted" style="font-size:0.82rem;">未绑定角色</span>':p.map(h=>`
                  <span class="st-pw-char-chip">
                    <span class="st-pw-char-chip-jump" data-char="${y(h)}" title="点击在左侧筛选该角色组下的所有 User">${q(h)}</span>
                    <button type="button" class="st-pw-chip-remove" data-char="${y(h)}" title="移出该角色组">×</button>
                  </span>
                `).join("")}
      ${l>De?`
            <button type="button" class="menu_button st-pw-mini-btn st-pw-toggle-all-bound-chars" data-avatar-id="${y(t.avatarId)}">
              ${u?`展开全部 ${l} 个 ▾`:`收起 (${l}) ▴`}
            </button>
          `:""}
      ${l>=2?`
            <button type="button" class="menu_button st-pw-mini-btn st-pw-clear-persona-chars-btn" data-avatar-id="${y(t.avatarId)}" title="一键清空此 User 绑定的全部角色卡">
              清空绑定 (${l})
            </button>
          `:""}
      ${s?`<button type="button" class="st-pw-pick-detail-character st-pw-picker-trigger" aria-label="选择角色卡加入该角色组"><span>+ 选择角色卡加入该角色组</span><i class="fa-solid fa-chevron-down" aria-hidden="true"></i></button>
        <template class="st-pw-detail-character-options">
          ${e.map(h=>`<option value="${y(h.name)}">${q(h.name)}</option>`).join("")}
          <option value="__custom__">手动输入角色名…</option>
        </template>`:`<select id="st_pw_bind_char_select" class="text_pole st-pw-char-add-select">
        <option value="">+ 选择角色卡加入该角色组…</option>
        ${e.map(h=>`<option value="${y(h.name)}">${q(h.name)}</option>`).join("")}
        <option value="__custom__">手动输入角色名…</option>
      </select>`}
    </div>
  `}function Za(t,e=Dt("right:stats"),a=!1){const s=kt(t.avatarId),o=`${s.charCount}角 · ${s.chatCount}档 · ${Be(s.durationMs)}`;return`
    <div class="st-pw-block ${e?"is-block-collapsed":""}">
      <div class="st-pw-block-header">
        ${Nt("right:stats","使用足迹统计",o,e)}
        <div class="st-pw-inline-header-btns">

          ${!a&&!e&&s.byCharacter.length>0?`
                <button type="button" class="menu_button st-pw-mini-btn st-pw-toggle-stats-detail-btn">
                  ${r.showStatsDetail?"收起明细":"角色明细"}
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
                <strong class="st-pw-stat-val">${q(ze(s.durationMs))}</strong>
              </div>
            </div>

            ${!a&&r.showStatsDetail&&s.byCharacter.length>0?`
                  <div class="st-pw-compact-rows">
                    ${s.byCharacter.map(n=>`
                          <div class="st-pw-compact-row">
                            <span class="st-pw-row-main-text"><strong>${q(n.charName)}</strong></span>
                            <span class="st-pw-muted" style="font-size:0.8rem;">${n.chatCount} 个档 · ${n.userMsgs+n.aiMsgs} 条消息 · ${q(ze(n.durationMs))}</span>
                          </div>
                        `).join("")}
                  </div>
                `:""}
          `}
    </div>
  `}function ts(t,e=Dt("right:presets")){const a=t.meta,s=Array.isArray(a.presets)?a.presets:[];return`
    <div class="st-pw-block ${e?"is-block-collapsed":""}">
      <div class="st-pw-block-header">
        ${Nt("right:presets","变体与状态快照",`${s.length} 套快照`,e)}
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
                ${s.map(o=>{const n=a.activePresetId===o.id,i=Array.isArray(o.extraWorldbooks)?o.extraWorldbooks.filter(p=>p.enabled).length:0,l=Array.isArray(o.traits)?o.traits.filter(p=>p.enabled).length:0,d=o.primaryEntryStates&&typeof o.primaryEntryStates=="object"?Object.values(o.primaryEntryStates).filter(p=>p&&!p.disable).length:null,u=[o.lorebook?`${o.lorebook}${d!==null?`(${d}条开)`:""}`:"无主书"];return i&&u.push(`+${i}书`),l&&u.push(`${l}设定`),u.push(`${String(o.description||"").length}字`),`
                      <div class="st-pw-compact-row ${n?"is-active-preset":""}" data-preset-id="${y(o.id)}">
                        <span class="st-pw-mode-tag ${n?"is-constant":"is-keyword"} st-pw-apply-preset-btn" data-preset-id="${y(o.id)}" title="点击切换到此状态快照">
                          <span class="st-pw-dot"></span>${n?"当前快照":"快照"}
                        </span>
                        <span class="st-pw-row-main-text st-pw-apply-preset-btn" data-preset-id="${y(o.id)}" title="点击切换到此状态快照">
                          <strong>${q(o.name)}</strong>
                          <small class="st-pw-muted"> · ${q(u.join(" · "))}</small>
                        </span>
                        <button type="button" class="menu_button st-pw-mini-btn st-pw-apply-preset-btn" data-preset-id="${y(o.id)}" title="一键恢复此快照的描述、世界书条目开关与随身设定">
                          切换
                        </button>
                        <button type="button" class="menu_button st-pw-mini-btn st-pw-overwrite-preset-btn" data-preset-id="${y(o.id)}" title="用当前最新状态覆盖更新此快照">
                          更新
                        </button>
                        <button type="button" class="menu_button st-pw-mini-btn st-pw-preset-to-variant-btn" data-preset-id="${y(o.id)}" title="将此快照直接派生为一个新的独立 User 人设">
                          派生User
                        </button>
                        <button type="button" class="st-pw-icon-btn st-pw-delete-preset-btn" data-preset-id="${y(o.id)}" title="删除此快照">
                          <i class="fa-solid fa-xmark"></i>
                        </button>
                      </div>
                    `}).join("")}
              </div>
            `}
    </div>
  `}function es(t){return(t||[]).map(e=>`<span class="st-pw-persona-tag-chip">
    <span>${q(e)}</span><button type="button" class="st-pw-remove-persona-tag" data-tag="${y(e)}"
      aria-label="${y("移除标签 "+e)}">×</button></span>`).join("")}function Xs(t,e,a,s,o,n=!1,i=!1){const l=t.meta,d=['<option value="">— 未绑定 —</option>',...e.map(R=>`<option value="${y(R)}" ${t.lorebook===R?"selected":""}>${q(R)}</option>`)].join(""),u=s&&l.boundCharacters.some(R=>R.toLowerCase()===s.toLowerCase()),p=a.filter(R=>!l.boundCharacters.some(D=>D.toLowerCase()===R.name.toLowerCase())),h=R=>i?!r.wardrobeExpandedBlocks?.has(R):Dt(R),g=h("right:binding"),A=h("right:worldbooks"),f=h("right:traits"),k=Dt("right:desc"),$=l.extraWorldbooks.filter(R=>R.enabled).length,_=l.traits.filter(R=>R.enabled).length,v=i&&r.wardrobeDraft?.id===t.avatarId?r.wardrobeDraft:null,b=!!v?.noteTab,S=v?.desc??t.description??"",E=v?.note??l.note??"",L=`<section class="st-pw-profile-editor" data-persona="${y(t.avatarId)}">
    <div class="st-pw-profile-editor-top">
      <div class="st-pw-editor-tabs" role="group" aria-label="编辑内容">
        <button type="button" data-st-pw-editor-tab="description" aria-pressed="${!b}">人设描述</button>
        <button type="button" data-st-pw-editor-tab="note" aria-pressed="${b}">私密备注</button>
      </div>
      <button type="button" id="st_pw_save_base_desc_btn" class="menu_button st-pw-mini-btn">保存</button>
    </div>
    <textarea id="st_pw_base_description" class="text_pole" rows="6" aria-label="人设描述" placeholder="发送给 AI 的基础人设描述…" ${b?"hidden":""}>${q(S)}</textarea>
    <textarea id="st_pw_private_note" class="text_pole" rows="6" aria-label="私密备注" placeholder="仅自己可见，不发给 AI…" ${b?"":"hidden"}>${q(E)}</textarea>
  </section>`,N=i?kt(t.avatarId):null,c=`<img class="st-pw-detail-avatar b-loaded loaded" src="${y(t.avatarUrl)}" data-real-src="${y(t.avatarUrl)}" data-no-lazy="1" data-loaded="true" data-avatar-id="${y(t.avatarId)}" data-fallback-src="${y(Ct(t.avatarId))}" decoding="async" alt="" />`,m=`<button type="button" class="st-pw-rename-persona-btn${i?" st-pw-quiet-icon":" menu_button"}"
    aria-label="重命名人设" title="重命名人设"><i class="fa-solid fa-pencil" aria-hidden="true"></i></button>`,w=t.isActive||t.avatarId==="user-default.png"||t.avatarId.startsWith("luker_dedicated__"),C=(R,D,z,et="")=>`<button type="button" class="${R}" ${et}>
    <i class="fa-solid fa-${D}" aria-hidden="true"></i><span>${z}</span></button>`,P=C("st-pw-change-avatar-btn","camera","更换头像",`data-avatar-id="${y(t.avatarId)}"`),M=i&&n?ha({kind:"persona",id:t.avatarId}):null,j=Array.isArray(M?.images)&&M.images.length?`${M.enabled?"已开启":"未开启"} · ${M.images.length} 张`:"添加轮换头像",W=n?C("st-pw-avatar-rotation-btn","images","头像轮换",i?`title="${j}" aria-description="${j}"`:""):"",Z=C("st-pw-export-persona-btn","file-export","导出人设",`data-avatar-id="${y(t.avatarId)}"`)+C("st-pw-copy-persona-file","clipboard","复制文件名",`data-avatar-id="${y(t.avatarId)}"`)+C("st-pw-delete-persona-btn st-pw-danger","trash-can","删除人设",`data-avatar-id="${y(t.avatarId)}" ${w?'disabled title="当前使用中或受保护的人设不可删除"':""}`),X=t.isActive?'<span class="st-pw-current-pill">当前使用中</span>':`<button type="button" class="menu_button st-pw-primary-btn st-pw-detail-switch-btn" data-avatar-id="${y(t.avatarId)}">切换为此 User</button>`,x=`
    <div class="st-pw-profile-top">
      <div class="st-pw-persona-detail-nav">
        <button type="button" class="st-pw-detail-back"><i class="fa-solid fa-chevron-left" aria-hidden="true"></i> 人设衣柜</button>
        ${fe("更多人设操作",P+Z)}
      </div>
      <section class="st-pw-profile-hero">
        <div class="st-pw-avatar-stack">
          <button type="button" class="st-pw-change-avatar-btn st-pw-avatar-trigger st-pw-hero-avatar"
            data-avatar-id="${y(t.avatarId)}" aria-label="点击头像更换头像">
            ${c}<span class="st-pw-camera-mark" aria-hidden="true"><i class="fa-solid fa-camera"></i></span>
          </button>
          ${W}
        </div>
        <div class="st-pw-hero-info">
          <div class="st-pw-detail-name"><strong>${q(t.name)}</strong>${m}</div>
          <div class="st-pw-hero-statline">已绑 ${l.boundCharacters.length} 卡 · ${N?.charCount??0}角 / ${N?.chatCount??0}档</div>
          <div class="st-pw-hero-chips">
            ${la(t,o,!0)}
            <div class="st-pw-persona-tag-list">${es(l.tags)}</div>
            <button type="button" class="st-pw-persona-add st-pw-persona-add-tag" aria-expanded="false">+ 标签</button>
          </div>
        </div>
        <input type="text" class="st-pw-persona-tag-input text_pole" hidden aria-label="添加标签" autocomplete="off"
          placeholder="输入标签，逗号分隔，如：古风，现代" />
        <div class="st-pw-hero-switch">${X}</div>
      </section>
    </div>`;return`
    ${i?x:`
      <div class="st-pw-detail-top">
        <div class="st-pw-detail-user-row">
          ${c}
          <div class="st-pw-detail-user-info">
            <div class="st-pw-detail-name-line">
              <span class="st-pw-detail-name"><strong>${q(t.name)}</strong>${m}</span>
              <span class="st-pw-mono-id">${q(t.avatarId)}</span>
              ${P}${W}${Z}
            </div>
            <div class="st-pw-detail-meta-inputs">
              <input type="text" id="st_pw_detail_tags" class="text_pole" placeholder="标签 (逗号分隔)" value="${y(l.tags.join(", "))}" />
            </div>
            ${la(t,o)}
          </div>
          <div>${X}</div>
        </div>
      </div>`}

    ${i?L+'<section class="st-pw-profile-settings">':""}

    <!-- 世界书绑定 -->
    <div class="st-pw-block st-pw-worldbook-block ${A?"is-block-collapsed":""}">
      <div class="st-pw-block-header">
        ${Nt("right:worldbooks","世界书绑定",`${t.lorebook?`主:${t.lorebook}`:"未绑主书"}${$?` · +${$}书`:""}`,A)}
      </div>
      ${A?"":`
            <div class="st-pw-wb-bind-row">
              <span class="st-pw-field-label">主世界书</span>
              ${i?`<button type="button" class="st-pw-picker-trigger st-pw-open-book-choice" data-book-select="st_pw_primary_book_select" aria-label="选择主世界书"><span>${q(t.lorebook||"— 未绑定 —")}</span><i class="fa-solid fa-chevron-down" aria-hidden="true"></i></button>`:""}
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
                ${e.filter(R=>R!==t.lorebook&&!l.extraWorldbooks.some(D=>D.name===R)).map(R=>`<option value="${y(R)}">${q(R)}</option>`).join("")}
              </select>
              <button type="button" id="st_pw_add_extra_book_btn" class="menu_button">添加</button>
            </div>

            ${l.extraWorldbooks.length>0?`
                  <div class="st-pw-compact-rows">
                    ${l.extraWorldbooks.map((R,D)=>`
                          <div class="st-pw-compact-row ${R.enabled?"":"is-disabled"}" data-idx="${D}">
                            <input type="checkbox" class="st-pw-toggle-extra-book" data-idx="${D}" ${R.enabled?"checked":""} />
                            <span class="st-pw-row-main-text">${q(R.name)}</span>
                            <button type="button" class="menu_button st-pw-mini-btn st-pw-act-popup-book" data-book="${y(R.name)}">条目</button>
                            <button type="button" class="menu_button st-pw-mini-btn st-pw-act-jump-book" data-book="${y(R.name)}">跳转</button>
                            <button type="button" class="st-pw-icon-btn st-pw-remove-extra-book" data-idx="${D}" title="移除"><i class="fa-solid fa-xmark"></i></button>
                          </div>
                        `).join("")}
                  </div>
                `:""}
          `}
    </div>

    <!-- 随身设定 -->
    <div class="st-pw-block ${f?"is-block-collapsed":""}">
      <div class="st-pw-block-header">
        ${Nt("right:traits","随身设定",`${_} / ${l.traits.length} 启用`,f)}
        ${f?"":'<button type="button" id="st_pw_add_trait_btn" class="menu_button st-pw-mini-btn">+ 添加设定</button>'}
      </div>
      ${f?"":l.traits.length===0?'<div class="st-pw-muted-hint">可添加随该 User 独立开关的补充设定片段（支持常驻或关键词触发）。</div>':`
              <div class="st-pw-compact-rows">
                ${l.traits.map((R,D)=>{const z=r.expandedTraitIdx===D,et=R.triggerMode==="keyword";return`
                      <div class="st-pw-trait-row ${R.enabled?"":"is-disabled"}" data-idx="${D}">
                        <div class="st-pw-compact-row">
                          <input type="checkbox" class="st-pw-trait-enable" data-idx="${D}" ${R.enabled?"checked":""} />
                          <button type="button" class="st-pw-mode-tag ${et?"is-keyword":"is-constant"} st-pw-trait-toggle-mode" data-idx="${D}" title="点击切换常驻 / 关键词">
                            <span class="st-pw-dot"></span>${et?"关键词":"常驻"}
                          </button>
                          <span class="st-pw-row-main-text st-pw-trait-expand" data-idx="${D}">
                            ${q(R.title||`设定 #${D+1}`)}
                            ${et&&R.keywords?`<small class="st-pw-muted"> (${q(R.keywords)})</small>`:""}
                          </span>
                          <button type="button" class="st-pw-icon-btn st-pw-trait-expand" data-idx="${D}">
                            <i class="fa-solid fa-chevron-${z?"up":"down"}"></i>
                          </button>
                          <button type="button" class="st-pw-icon-btn st-pw-trait-delete" data-idx="${D}" title="删除">
                            <i class="fa-solid fa-xmark"></i>
                          </button>
                        </div>
                        ${z?`
                              <div class="st-pw-trait-editor">
                                <div class="st-pw-form-grid">
                                  <input type="text" class="text_pole st-pw-trait-title" data-idx="${D}" placeholder="标题" value="${y(R.title)}" />
                                  <input type="text" class="text_pole st-pw-trait-keywords" data-idx="${D}" placeholder="触发关键词（逗号分隔，仅关键词模式生效）" value="${y(R.keywords||"")}" />
                                </div>
                                <textarea class="text_pole st-pw-trait-content" data-idx="${D}" rows="4" placeholder="设定内容…">${q(R.content||"")}</textarea>
                              </div>
                            `:""}
                      </div>
                    `}).join("")}
              </div>
            `}
    </div>

    <!-- 绑定角色卡（绑在同一个角色卡下的多个 User 会自动在左侧归为一组） -->
    <div class="st-pw-block ${g?"is-block-collapsed":""}">
      <div class="st-pw-block-header">
        ${Nt("right:binding","绑定角色卡",`已绑 ${l.boundCharacters.length} 卡`,g)}
        ${s&&!u&&(!i||!g)?`<button type="button" id="st_pw_bind_current_char_btn" class="menu_button st-pw-mini-btn" data-char="${y(s)}">+ 绑到当前角色「${q(s)}」</button>`:""}
      </div>
      ${g?"":Xa(t,p,s,i)}
    </div>

    <!-- 变体克隆 & 状态快照预设 -->
    ${ts(t,h("right:presets"))}

    <!-- 使用足迹统计 -->
    ${Za(t,h("right:stats"),i)}
    ${i?"</section>":""}

    <!-- 独立衣柜保留原版描述编辑器 -->
    ${i?"":`<div class="st-pw-block ${k?"is-block-collapsed":""}">
      <div class="st-pw-block-header">
        ${Nt("right:desc","人设描述 & 备注",`描述 ${(t.description||"").length} 字`)}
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
  `}function Zs(t){if(r.editorResizeObserver?.disconnect(),r.editorResizeObserver=null,!t.closest(".stn-wardrobe-resizable")||!window.matchMedia("(min-width: 1001px) and (pointer: fine)").matches)return;const e=t.querySelector("#st_pw_base_description"),a=t.querySelector(".st-pw-detail-pane");if(!e||!a)return;let s=e.style.height;r.editorResizeObserver=new MutationObserver(()=>{const o=e.style.height;if(o===s)return;const n=parseFloat(s)||0;if(s=o,!(parseFloat(o)>n)||!e.isConnected)return;const i=Math.ceil(e.getBoundingClientRect().bottom-a.getBoundingClientRect().bottom+12);i>0&&e.dispatchEvent(new CustomEvent("stm:wardrobe-editor-grow",{bubbles:!0,detail:i}))}),r.editorResizeObserver.observe(e,{attributes:!0,attributeFilter:["style"]})}function ge(t){return Array.from(t||[],e=>({value:e.value,label:e.textContent.trim()}))}function ae(t,{title:e,search:a,choices:s,selected:o,returnFocus:n,onPick:i}){const l=t.querySelector("dialog.st-pw-character-picker");l?.close(),l?.remove();const d=document.createElement("dialog");d.className="st-pw-character-picker",d.setAttribute("aria-label",e),d.innerHTML=`
    <div class="st-pw-character-picker-header">
      <strong>${q(e)}</strong>
      <button type="button" class="st-pw-quiet-icon" data-close aria-label="关闭" autofocus><i class="fa-solid fa-xmark" aria-hidden="true"></i></button>
    </div>
    <div class="st-pw-character-picker-search"><input class="st-pw-themed-search" type="search" aria-label="${y(a)}" placeholder="${y(a)}…" autocomplete="off"></div>
    <div class="st-pw-character-picker-list">
      ${s.map(($,_)=>`<button type="button" data-pw-choice-index="${_}" ${$.value===o?'aria-current="true"':""}>${q($.label)}</button>`).join("")}
      <div class="st-pw-character-picker-empty" role="status" ${s.length?"hidden":""}>没有找到匹配项</div>
    </div>`,t.append(d);const u=d.querySelector(".st-pw-character-picker-list"),p=[...u.querySelectorAll("[data-pw-choice-index]")],h=s.map($=>$.label.toLowerCase()),g=window.visualViewport;let A=!1;function f(){d.open&&(d.style.setProperty("--pw-picker-height",(g?.height||window.innerHeight)+"px"),d.style.setProperty("--pw-picker-top",(g?.offsetTop||0)+"px"))}const k=()=>{g?.removeEventListener("resize",f),g?.removeEventListener("scroll",f),t.wardrobeCharacterPickerCleanup===k&&(t.wardrobeCharacterPickerCleanup=null)};d.addEventListener("close",()=>{k(),d.remove(),A||n?.focus({preventScroll:!0})},{once:!0}),d.querySelector("[data-close]").addEventListener("click",()=>d.close()),d.addEventListener("click",$=>{$.target===d&&d.close()}),d.querySelector("input").addEventListener("input",$=>{const _=$.target.value.trim().toLowerCase();let v=!1;p.forEach((b,S)=>{b.hidden=!h[S].includes(_),b.hidden||(v=!0)}),u.querySelector('[role="status"]').hidden=v,u.scrollTop=0}),u.addEventListener("click",$=>{const _=$.target.closest("[data-pw-choice-index]");_&&(A=!0,d.close(),i(s[Number(_.dataset.pwChoiceIndex)].value))}),d.showModal(),f(),g?.addEventListener("resize",f),g?.addEventListener("scroll",f),t.wardrobeCharacterPickerCleanup=k}function qe(t){const e=document.querySelector("#stm_pw_wardrobe_modal.stm-embedded-wardrobe");t.classList.toggle("st-pw-themed-aux",!!e);const a=e&&getComputedStyle(e);for(const s of["text","em","accent","dialog-bg","input-bg","border","border-subtle","border-strong","hover-bg","selected-bg"]){const o="--st-pw-"+s,n=a?.getPropertyValue(o).trim();n?t.style.setProperty(o,n):t.style.removeProperty(o)}}function ca(t,e,a){const s=Q(),o=()=>{xt({forceRight:!0}),Lt({force:!0})},n=c=>{if(!c)return;if(t.classList.contains("stm-embedded-wardrobe")){r.wardrobeDetailPage=!0,r.wardrobeListRow=c,r.wardrobeListScrollers=[];for(let w=t.parentElement;w&&w!==document.body;w=w.parentElement)/(auto|scroll)/.test(getComputedStyle(w).overflowY)&&r.wardrobeListScrollers.push([w,w.scrollTop])}r.selectedAvatarId=c,r.expandedTraitIdx=null,r.savedModalDetailScrollTop=0,t.querySelector(".st-pw-detail-pane")&&(t.querySelector(".st-pw-detail-pane").scrollTop=0),Lt({force:!0});const m=t.querySelector(".st-pw-detail-back");m?.getClientRects().length&&(r.wardrobeListScrollers.forEach(([w])=>{w.scrollTop=0}),m.focus({preventScroll:!0}))};t.querySelector(".st-pw-active-persona-link")?.addEventListener("click",c=>n(c.currentTarget.dataset.avatarId)),t.querySelector(".st-pw-detail-back")?.addEventListener("click",()=>{r.wardrobeDetailPage=!1,r.wardrobeDraft&&r.wardrobeDraft.desc===e?.description&&r.wardrobeDraft.note===(e?.meta.note||"")&&(r.wardrobeDraft=null),Lt({force:!0}),r.wardrobeListScrollers?.forEach(([c,m])=>{c.isConnected&&(c.scrollTop=m)}),t.querySelector(".st-pw-sidebar")?.focus({preventScroll:!0})}),t.querySelectorAll(".st-pw-open-reorder").forEach(c=>{c.addEventListener("click",()=>{r.wardrobeReorderParent=c.dataset.orderParent||"",Lt({force:!0}),t.querySelector(".st-pw-finish-reorder")?.focus({preventScroll:!0})})}),t.querySelector(".st-pw-finish-reorder")?.addEventListener("click",()=>{r.wardrobeReorderParent=null,Lt({force:!0})});const i=t.querySelector(".st-pw-column-resize");if(i){const c=i.parentElement,m=c.querySelector(".st-pw-sidebar"),w=C=>{r.desktopSidebarWidth=Math.round(Math.max(260,Math.min(c.clientWidth-410,C))),c.style.setProperty("--st-pw-sidebar-w",`${r.desktopSidebarWidth}px`)};i.addEventListener("pointerdown",C=>{C.button===0&&(C.preventDefault(),i.setPointerCapture(C.pointerId))}),i.addEventListener("pointermove",C=>{i.hasPointerCapture(C.pointerId)&&w(C.clientX-c.getBoundingClientRect().left)}),i.addEventListener("keydown",C=>{["ArrowLeft","ArrowRight"].includes(C.key)&&(C.preventDefault(),w(m.clientWidth+(C.key==="ArrowRight"?24:-24)))})}t.querySelector(".st-pw-close-wardrobe-btn")?.addEventListener("click",()=>{t.classList.add("st-pw-hidden")}),t.querySelectorAll(".st-pw-do-self-update-btn").forEach(c=>{c.addEventListener("click",async m=>{m.stopPropagation(),await dr()})}),t.querySelectorAll(".st-pw-dismiss-update-btn").forEach(c=>{c.addEventListener("click",m=>{m.stopPropagation(),r.updateDismissedThisSession=!0,F(),o()})}),t.querySelectorAll(".st-pw-manual-check-update-btn").forEach(c=>{c.addEventListener("click",async m=>{m.stopPropagation(),await cr({manual:!0})})}),t.querySelector(".st-pw-refresh-host-btn")?.addEventListener("click",async()=>{await ft(),await ea({manual:!0})}),t.querySelector(".st-pw-modal-create-btn")?.addEventListener("click",()=>{document.querySelector("#create_dummy_persona")?.click()}),t.querySelector(".st-pw-modal-upload-btn")?.addEventListener("click",async()=>{await sa({targetAvatarId:""})}),t.querySelectorAll(".st-pw-sort-select").forEach(c=>{c.addEventListener("change",m=>{s.sortBy=m.target.value||"default",m.target.blur?.(),O(),F(),o()})}),t.querySelectorAll(".st-pw-view-seg-btn[data-view-mode]").forEach(c=>{c.addEventListener("click",m=>{m.stopPropagation();const w=c.getAttribute("data-view-mode")||"standard";s.viewMode!==w&&(s.viewMode=w,O(),F(),o())})});const l=()=>{const{characterGroups:c,customGroups:m}=Xt(a||st()),w=Kt(m),C=[];for(const P of c)C.push(P.id);for(const P of m)C.push(P.id);for(const P of w)P.kind==="parent"&&C.push(P.sectionId);return C.push("other_chars_archive","multi_char_general","ungrouped"),C};t.querySelectorAll(".st-pw-toggle-samename-btn").forEach(c=>{c.addEventListener("click",m=>{m.stopPropagation(),s.autoGroupSameName=!s.autoGroupSameName,s.autoGroupSameName&&(s.excludedAutoSameNames=[]);const w=document.querySelector("#st_pw_auto_group_samename");w&&(w.checked=!!s.autoGroupSameName),O(),F(),o();const C=Ee(a||st());s.autoGroupSameName?globalThis.toastr?.success?.(C.length>0?`已开启「同名自动成组」：已自动将 ${C.length} 组同名 User 归入对应分组`:"已开启「同名自动成组」（当存在 ≥2 个同名 User 时将自动归为一组）"):globalThis.toastr?.info?.("已关闭「同名自动成组」（已手动保存的自定义分组仍保留）")})});const d=t.querySelector(".st-pw-fold-all-btn");if(d){const c=t.classList.contains("stm-embedded-wardrobe"),m=[...t.querySelectorAll(".st-pw-persona-list .st-pw-folder-toggle")],w=l(),C=m.length?m.some(M=>!!M.querySelector(":scope > .fa-chevron-down")):c&&w.some(M=>!["other_chars_archive","multi_char_general","ungrouped"].includes(M)&&!r.collapsedSections.has(M)),P=d.querySelector("span")||d;P.textContent=C?"全部收起":"全部展开",d.disabled=!m.length&&(!c||w.length<=3),!c&&r.searchQuery.trim()&&(d.disabled=!0),d.addEventListener("click",M=>{M.stopPropagation(),c&&r.searchQuery.trim()&&(r.wardrobeSearchFolding=!0);for(const W of w)C?r.collapsedSections.add(W):r.collapsedSections.delete(W);$t(),F();const j=d.closest("details");j&&(j.open=!1),o()})}t.querySelectorAll(".st-pw-sync-cloud-avatars-btn").forEach(c=>{c.addEventListener("click",async m=>{m.stopPropagation();const w=c.closest("details");w&&(w.open=!1),await ft(),await ea({manual:!0})})}),t.querySelectorAll(".st-pw-open-native-persona-btn").forEach(c=>{c.addEventListener("click",m=>{m.stopPropagation();const w=c.closest("details");if(w&&(w.open=!1),typeof window.__starportOpenNativeDrawer=="function"){window.__starportOpenNativeDrawer("persona");return}const C=document.querySelector("#persona-management-button > .drawer-toggle");C&&(window.jQuery?window.jQuery(C).trigger("click"):C.click())})}),t.querySelectorAll(".st-pw-action-menu").forEach(c=>{if(c.classList.contains("st-pw-quiet-menu")){const m=c.querySelector("summary"),w=c.querySelector(".st-pw-action-menu-items");if(w&&typeof w.showPopover=="function"){w.popover="auto",w.addEventListener("toggle",W=>{W.newState==="closed"&&c.open&&(c.open=!1)});const C=window.visualViewport,P=w.classList.contains("st-pw-filter-card"),M=()=>{if(!c.isConnected||!c.open||!w.matches(":popover-open"))return;const W=m.getBoundingClientRect(),Z=t.querySelector(".st-pw-wardrobe-dialog").getBoundingClientRect(),X=C?.offsetTop||0,x=X+(C?.height||window.innerHeight),R=Math.max(8,Z.left+6),D=Math.min(window.innerWidth-8,Z.right-6);w.style.maxWidth=Math.max(100,D-R)+"px";const z=P?X+8:Math.max(X+6,Z.top+2),et=x-8,gt=Math.max(0,et-W.bottom-4),at=Math.max(0,W.top-z-4),T=gt<w.scrollHeight&&at>gt;w.style.maxHeight=Math.max(0,T?at:gt)+"px";const H=w.getBoundingClientRect();w.style.left=Math.max(R,Math.min(D-H.width,W.right-H.width))+"px",w.style.top=(T?Math.max(z,W.top-H.height-4):Math.max(z,W.bottom+4))+"px"},j=()=>{C?.removeEventListener("resize",M),C?.removeEventListener("scroll",M),window.removeEventListener("resize",M),t.wardrobePopoverCleanup===j&&(t.wardrobePopoverCleanup=null)};c.addEventListener("toggle",()=>{if(!c.isConnected)return j();if(!c.open)return w.matches(":popover-open")&&w.hidePopover(),j();t.wardrobePopoverCleanup?.(),w.showPopover(),M(),C?.addEventListener("resize",M),C?.addEventListener("scroll",M),window.addEventListener("resize",M),t.wardrobePopoverCleanup=j})}}c.addEventListener("focusout",m=>{m.relatedTarget&&!c.contains(m.relatedTarget)&&(c.open=!1)}),c.addEventListener("click",m=>{m.target.closest("button:not(:disabled)")&&(c.open=!1)}),c.addEventListener("keydown",m=>{m.key!=="Escape"||!c.open||(m.preventDefault(),c.open=!1,c.querySelector("summary")?.focus())})}),t.querySelectorAll(".st-pw-scan-history-btn").forEach(c=>{c.addEventListener("click",async m=>{m.stopPropagation();const w=c.closest("details");w&&(w.open=!1),await qa()})});const u=t.querySelector(".st-pw-rename-persona-btn");e&&u&&u.addEventListener("click",async()=>{u.disabled=!0;try{const c=(await ie("重命名人设",e.name))?.trim();if(!c||c===e.name)return;await ms(e.avatarId,c),oe("success","已重命名人设")}catch(c){oe("error",c instanceof Error?c.message:"人设改名失败，请重试。")}finally{u.disabled=!1,B()}}),t.querySelectorAll(".st-pw-delete-persona-btn").forEach(c=>{c.addEventListener("click",async()=>{const m=c.getAttribute("data-avatar-id");m&&await Da(m)})}),t.querySelectorAll(".st-pw-copy-persona-file").forEach(c=>{c.addEventListener("click",async()=>{try{await navigator.clipboard.writeText(c.dataset.avatarId),oe("success","已复制头像文件名")}catch{oe("warning","未能复制头像文件名")}})}),t.querySelectorAll(".st-pw-export-persona-btn").forEach(c=>{c.addEventListener("click",async m=>{m.stopPropagation();const w=c.getAttribute("data-avatar-id")||e?.avatarId||"";w&&await na([w])})}),t.querySelectorAll(".st-pw-import-share-pack-btn").forEach(c=>{c.addEventListener("click",m=>{m.stopPropagation(),Fs()})}),t.querySelectorAll(".st-pw-right-block-toggle").forEach(c=>{c.addEventListener("click",m=>{m.stopPropagation();const w=c.getAttribute("data-block-id");if(w){if(t.classList.contains("stm-embedded-wardrobe")){const C=r.wardrobeExpandedBlocks??=new Set;C.has(w)?C.delete(w):C.add(w)}else Es(w);o()}})}),t.querySelectorAll(".st-pw-toggle-all-bound-chars").forEach(c=>{c.addEventListener("click",m=>{m.stopPropagation();const w=c.getAttribute("data-avatar-id")||e?.avatarId||"";w&&(r.expandedBoundCharsForAvatar.has(w)?r.expandedBoundCharsForAvatar.delete(w):r.expandedBoundCharsForAvatar.add(w),F(),o())})}),t.querySelectorAll(".st-pw-clear-persona-chars-btn").forEach(c=>{c.addEventListener("click",async m=>{m.stopPropagation();const w=c.getAttribute("data-avatar-id")||e?.avatarId||"";w&&await Us(w)})}),t.querySelectorAll(".st-pw-change-avatar-btn").forEach(c=>{c.addEventListener("click",async m=>{m.stopPropagation();const w=c.getAttribute("data-avatar-id")||e?.avatarId||"";w&&await sa({targetAvatarId:w})})}),t.querySelector(".st-pw-preview-active-prompt-btn")?.addEventListener("click",c=>{const m=c.currentTarget;tr(m.closest("details")?.querySelector("summary")||m)});const p=t.querySelector("#st_pw_search_input");let h=!1;const g=c=>{const m=c.selectionStart;Lt({force:!0});const w=t.querySelector("#st_pw_search_input");w&&(w.focus({preventScroll:!0}),typeof m=="number"&&w.setSelectionRange(m,m))};p?.addEventListener("compositionstart",()=>{h=!0}),p?.addEventListener("compositionend",c=>{h=!1,r.searchQuery=c.target.value,g(c.target)}),p?.addEventListener("input",c=>{r.searchQuery=c.target.value,!(h||c.isComposing)&&(r.wardrobeSearchFolding=!1,g(c.target))});const A=c=>{r.activeFilter=c||"all",o()};t.querySelectorAll(".st-pw-filter-pill[data-filter]").forEach(c=>{c.addEventListener("click",()=>A(c.dataset.filter))}),t.querySelectorAll("[data-pw-filter-picker]").forEach(c=>{c.addEventListener("click",()=>{const m=c.closest("details");m&&(m.open=!1);const w=c.dataset.pwFilterPicker==="character";ae(t,{title:w?"按角色筛选":"按分组筛选",search:w?"搜索角色":"搜索分组",choices:ge(c.nextElementSibling?.content.querySelectorAll("option")),selected:c.dataset.pwFilterSelected,returnFocus:m?.querySelector("summary"),onPick:A})})}),t.querySelectorAll(".st-pw-char-filter-select").forEach(c=>{c.addEventListener("change",m=>{r.activeFilter=m.target.value||"all",m.target.blur?.(),o()})}),t.querySelectorAll(".st-pw-folder-toggle").forEach(c=>{c.addEventListener("click",()=>{const m=c.getAttribute("data-section-id");m&&(r.collapsedSections.has(m)?r.collapsedSections.delete(m):r.collapsedSections.add(m),$t(),o())})}),t.querySelector("#st_pw_create_char_group_select, #st_pw_inline_char_group_select")?.addEventListener("change",c=>{const m=c.target.value;c.target.value="",m&&It({mode:"edit_character",targetName:m,preselectedIds:e?[e.avatarId]:[]})}),t.querySelector(".st-pw-open-character-picker")?.addEventListener("click",c=>{const m=c.currentTarget.closest("details");m&&(m.open=!1);const w=At()?.name||"";ae(t,{title:"选择要绑定人设的角色",search:"搜索角色",returnFocus:m?.querySelector("summary"),choices:Yt().map(C=>({value:C.name,label:C.name===w?"当前角色："+C.name:C.name})),onPick:C=>It({mode:"edit_character",targetName:C,preselectedIds:e?[e.avatarId]:[]})})}),t.querySelectorAll("[data-pw-sort-choice]").forEach(c=>{c.addEventListener("click",()=>{s.sortBy=c.dataset.pwSortChoice||"default",O(),F(),o()})}),t.querySelectorAll(".st-pw-open-batch-char").forEach(c=>{c.addEventListener("click",m=>{m.stopPropagation();const w=c.getAttribute("data-char-name");w&&It({mode:"edit_character",targetName:w})})}),t.querySelectorAll(".st-pw-open-batch-group").forEach(c=>{c.addEventListener("click",m=>{m.stopPropagation();const w=c.getAttribute("data-group-name");w&&It({mode:"edit_group",targetName:w})})}),t.querySelectorAll(".st-pw-close-batch").forEach(c=>{c.addEventListener("click",()=>{r.batchAssignTarget=null,o()})}),t.querySelectorAll(".st-pw-batch-check").forEach(c=>{c.addEventListener("change",m=>{const w=m.target.getAttribute("data-target-type"),C=m.target.getAttribute("data-target-name"),P=m.target.getAttribute("data-avatar-id");if(!(!C||!P)){if(w==="character")m.target.checked?Pt(P,C):Zt(P,C);else if(w==="group"){const M=lt(P);m.target.checked?Jt(M,C):ce(M,C),O(),o()}}})}),t.querySelector(".st-pw-add-group-btn, .st-pw-inline-add-group-btn")?.addEventListener("click",()=>{It({mode:"create_group"})}),t.querySelectorAll(".st-pw-add-subgroup-btn").forEach(c=>{c.addEventListener("click",m=>{m.stopPropagation();const w=c.getAttribute("data-parent-name")||"";It({mode:"create_group",presetParent:w})})}),t.querySelectorAll(".st-pw-move-parent-group-btn").forEach(c=>{c.addEventListener("click",m=>{m.stopPropagation();const w=c.getAttribute("data-parent-name"),C=c.getAttribute("data-move-dir");w&&C&&Ia(w,m.shiftKey&&C==="up"?"top":C)})}),t.querySelectorAll(".st-pw-rename-parent-group-btn").forEach(c=>{c.addEventListener("click",m=>{m.stopPropagation();const w=c.getAttribute("data-parent-name");w&&Qs(w)})}),t.querySelectorAll(".st-pw-delete-parent-group-btn").forEach(c=>{c.addEventListener("click",async m=>{m.stopPropagation();const w=c.getAttribute("data-parent-name");if(!w||!await St(`删除大类文件夹「${w}」`,`将移除「${w}」及其下属全部子分组，组内 User 本身不会被删除（所属的其他分组不受影响）。`))return;const C=P=>nt(P).parent===w;s.groups=(s.groups||[]).filter(P=>!C(P));for(const P of Object.values(s.profiles)){if(!P)continue;const M=it(P);M.some(C)&&Ht(P,M.filter(j=>!C(j)))}(r.activeFilter===`gparent:${w}`||r.activeFilter===`group:${w}`||r.activeFilter.startsWith(`group:${w}/`))&&(r.activeFilter="all"),F(),O(),o()})}),t.querySelectorAll(".st-pw-move-group-btn").forEach(c=>{c.addEventListener("click",m=>{m.stopPropagation();const w=c.getAttribute("data-group-name"),C=c.getAttribute("data-move-dir");w&&C&&Ls(w,m.shiftKey&&C==="up"?"top":C)})}),t.querySelectorAll(".st-pw-rename-group-btn").forEach(c=>{c.addEventListener("click",m=>{m.stopPropagation();const w=c.getAttribute("data-group-name");w&&It({mode:"edit_group_meta",targetName:w})})}),t.querySelectorAll(".st-pw-delete-group-btn").forEach(c=>{c.addEventListener("click",async m=>{m.stopPropagation();const w=c.getAttribute("data-group-name");if(w&&await St(`删除自定义分组「${w}」`,"组内 User 本身不会被删除，仅从该分组移出（其他所属分组不受影响）。")){s.groups=s.groups.filter(C=>C!==w);for(const C of Object.values(s.profiles))C&&ce(C,w);if(s.autoGroupSameName){Array.isArray(s.excludedAutoSameNames)||(s.excludedAutoSameNames=[]);const C=nt(w);for(const P of[w.toLowerCase(),(C.child||C.fullName).toLowerCase()])P&&!s.excludedAutoSameNames.includes(P)&&s.excludedAutoSameNames.push(P)}r.activeFilter===`group:${w}`&&(r.activeFilter="all"),F(),O(),o()}})}),t.querySelectorAll(".st-pw-toggle-multi-btn").forEach(c=>{c.addEventListener("click",m=>{m.stopPropagation(),r.multiSelectMode=!r.multiSelectMode,r.multiSelectMode||(r.multiSelectedIds.clear(),r.lastMultiClickedAvatarId=""),F(),o()})}),t.querySelectorAll(".st-pw-multi-exit").forEach(c=>{c.addEventListener("click",m=>{m.stopPropagation(),r.multiSelectMode=!1,r.multiSelectedIds.clear(),r.lastMultiClickedAvatarId="",F(),o()})}),t.querySelectorAll(".st-pw-multi-select-visible").forEach(c=>{c.addEventListener("click",m=>{m.stopPropagation(),t.querySelectorAll(".st-pw-persona-list .st-pw-persona-item[data-avatar-id]").forEach(w=>{const C=w.getAttribute("data-avatar-id");C&&r.multiSelectedIds.add(C)}),he()})}),t.querySelectorAll(".st-pw-multi-invert-visible").forEach(c=>{c.addEventListener("click",m=>{m.stopPropagation();const w=new Set;t.querySelectorAll(".st-pw-persona-list .st-pw-persona-item[data-avatar-id]").forEach(C=>{const P=C.getAttribute("data-avatar-id");!P||w.has(P)||(w.add(P),r.multiSelectedIds.has(P)?r.multiSelectedIds.delete(P):r.multiSelectedIds.add(P))}),he()})}),t.querySelectorAll(".st-pw-multi-clear").forEach(c=>{c.addEventListener("click",m=>{m.stopPropagation(),r.multiSelectedIds.clear(),r.lastMultiClickedAvatarId="",he()})}),t.querySelectorAll(".st-pw-multi-select-section").forEach(c=>{c.addEventListener("click",m=>{m.stopPropagation();const w=c.closest(".st-pw-folder-section");if(!w)return;const C=Array.from(w.querySelectorAll(".st-pw-persona-item[data-avatar-id]")).map(M=>M.getAttribute("data-avatar-id")).filter(Boolean);if(C.length===0)return;const P=C.every(M=>r.multiSelectedIds.has(M));for(const M of C)P?r.multiSelectedIds.delete(M):r.multiSelectedIds.add(M);he()})});const f={group:["批量分组","搜索分组",Ua],character:["批量绑定角色","搜索角色卡",ja],book:["批量设世界书","搜索世界书",Ra]};if(t.querySelectorAll("[data-pw-bulk-choice]").forEach(c=>{c.addEventListener("click",()=>{if(!Ft().length)return;const m=c.dataset.pwBulkChoice,[w,C,P]=f[m],M=c.closest("details");M&&(M.open=!1),ae(t,{title:w,search:C,returnFocus:M?.querySelector("summary")||c,choices:ge(t.querySelector(`[data-pw-bulk-options="${m}"]`)?.content.querySelectorAll("option")),onPick:j=>{Ft().length&&P(j)}})})}),t.querySelectorAll(".st-pw-multi-group-select").forEach(c=>{c.addEventListener("change",async m=>{const w=m.target.value;m.target.value="",m.target.blur?.(),w&&await Ua(w)})}),t.querySelectorAll(".st-pw-multi-char-select").forEach(c=>{c.addEventListener("change",async m=>{const w=m.target.value;m.target.value="",m.target.blur?.(),w&&await ja(w)})}),t.querySelectorAll(".st-pw-multi-book-select").forEach(c=>{c.addEventListener("change",async m=>{const w=m.target.value;m.target.value="",m.target.blur?.(),w&&await Ra(w)})}),t.querySelectorAll(".st-pw-multi-fav-on").forEach(c=>{c.addEventListener("click",m=>{m.stopPropagation(),Oa(!0)})}),t.querySelectorAll(".st-pw-multi-fav-off").forEach(c=>{c.addEventListener("click",m=>{m.stopPropagation(),Oa(!1)})}),t.querySelectorAll(".st-pw-multi-export").forEach(c=>{c.addEventListener("click",async m=>{m.stopPropagation();const w=Ft();w.length>0&&await na(w)})}),t.querySelectorAll(".st-pw-multi-delete").forEach(c=>{c.addEventListener("click",async m=>{m.stopPropagation(),await Da()})}),t.querySelectorAll(".st-pw-persona-item").forEach(c=>{c.addEventListener("click",m=>{if(m.target.closest(".st-pw-fav-btn")||m.target.closest(".st-pw-use-persona-btn"))return;const w=c.getAttribute("data-avatar-id");if(w){if(r.multiSelectMode){const C=!r.multiSelectedIds.has(w);if(m.shiftKey&&r.lastMultiClickedAvatarId&&r.lastMultiClickedAvatarId!==w){const P=Array.from(t.querySelectorAll(".st-pw-persona-list .st-pw-persona-item[data-avatar-id]")),M=P.findIndex(W=>W.getAttribute("data-avatar-id")===r.lastMultiClickedAvatarId),j=P.findIndex(W=>W.getAttribute("data-avatar-id")===w);if(M!==-1&&j!==-1){const[W,Z]=M<j?[M,j]:[j,M];for(let X=W;X<=Z;X++){const x=P[X].getAttribute("data-avatar-id");x&&(C?r.multiSelectedIds.add(x):r.multiSelectedIds.delete(x))}}}C?r.multiSelectedIds.add(w):r.multiSelectedIds.delete(w),r.lastMultiClickedAvatarId=w,he();return}t.id==="stm_pw_wardrobe_modal"&&n(w)}})}),t.querySelectorAll(".st-pw-fav-btn").forEach(c=>{c.addEventListener("click",m=>{m.stopPropagation();const w=c.getAttribute("data-avatar-id");if(!w)return;const C=lt(w);C.favorite=!C.favorite,O(),o()})}),t.querySelectorAll(".st-pw-use-persona-btn, .st-pw-detail-switch-btn").forEach(c=>{c.addEventListener("click",async m=>{m.stopPropagation();const w=c.getAttribute("data-avatar-id");w&&(r.selectedAvatarId=w,await be(w))})}),t.querySelectorAll(".st-pw-act-jump-book").forEach(c=>{c.addEventListener("click",()=>{const m=c.getAttribute("data-book");if(m&&t.classList.contains("stm-embedded-wardrobe")&&r.inlineOptions?.openWorldbook){r.inlineOptions.openWorldbook(m);return}xe(m,{fromWardrobeModal:!0})})}),t.querySelectorAll(".st-pw-act-popup-book").forEach(c=>{c.addEventListener("click",()=>{const m=c.getAttribute("data-book");Hs(m)})}),!e)return;const k=e.meta,$=c=>{if(c){if(c==="__new__"){It({mode:"create_group",preselectedIds:[e.avatarId]});return}else if(c==="__clear_all__")Ht(k,[]);else{const m=c.replace(/^add:/,"").trim();if(!m)return;s.groups.includes(m)||s.groups.push(m),Jt(k,m)}F(),O(),o()}};t.querySelector("#st_pw_detail_group")?.addEventListener("change",c=>{const m=c.target.value;c.target.value="",$(m)}),t.querySelector(".st-pw-pick-detail-group")?.addEventListener("click",c=>{ae(t,{title:"添加人设分组",search:"搜索分组",returnFocus:c.currentTarget,choices:ge(t.querySelector(".st-pw-detail-group-options")?.content.querySelectorAll("option")),onPick:$})}),t.querySelectorAll(".st-pw-group-chip-remove").forEach(c=>{c.addEventListener("click",m=>{m.stopPropagation();const w=c.getAttribute("data-group");w&&(ce(k,w),F(),O(),o())})}),t.querySelectorAll(".st-pw-group-chip-jump").forEach(c=>{c.addEventListener("click",()=>{const m=c.getAttribute("data-group");m&&(r.activeFilter=`group:${m}`,r.collapsedSections.delete(`group:${m}`),$t(),o())})});const _=t.querySelector(".st-pw-persona-tag-input"),v=t.querySelector(".st-pw-persona-add-tag"),b=t.querySelector(".st-pw-persona-tag-list");if(_&&v&&b){let c;const m=()=>{b.innerHTML=es(k.tags)},w=(C,P=!1)=>{if(_.hidden)return;clearTimeout(c);const M=_.value;_.value="",M.trim()&&(k.tags=[...new Set([...k.tags,...M.split(/[,，]/).map(W=>W.trim()).filter(Boolean)])],O(),F());const j=()=>{!_.isConnected||document.activeElement===_||(_.hidden=!0,v.setAttribute("aria-expanded","false"),m())};P?c=setTimeout(j,240):j()};v.addEventListener("click",()=>{clearTimeout(c),_.hidden=!1,v.setAttribute("aria-expanded","true"),_.focus()}),_.addEventListener("blur",()=>w(!0,!0)),_.addEventListener("keydown",C=>{C.isComposing||!["Enter","Escape"].includes(C.key)||(C.preventDefault(),C.stopPropagation(),C.key==="Escape"&&(_.value=""),_.blur())}),b.addEventListener("click",C=>{const P=C.target.closest(".st-pw-remove-persona-tag");P&&(k.tags=k.tags.filter(M=>M!==P.dataset.tag),O(),F(),m())})}t.querySelector("#st_pw_detail_tags")?.addEventListener("change",c=>{k.tags=c.target.value.split(/[,，]/).map(m=>m.trim()).filter(Boolean),O(),o()}),t.querySelector("#st_pw_bind_current_char_btn")?.addEventListener("click",async c=>{const m=c.currentTarget.getAttribute("data-char");m&&await Pt(e.avatarId,m)});const S=async c=>{if(!c)return;const m=c==="__custom__"?await ie("手动输入角色卡名称","",{placeholder:"输入要绑定的角色卡名称…"})||"":c;m.trim()&&await Pt(e.avatarId,m.trim())};t.querySelector("#st_pw_bind_char_select")?.addEventListener("change",c=>{const m=c.target.value;c.target.value="",S(m)}),t.querySelector(".st-pw-pick-detail-character")?.addEventListener("click",c=>{ae(t,{title:"选择角色卡加入该角色组",search:"搜索角色卡",returnFocus:c.currentTarget,choices:ge(t.querySelector(".st-pw-detail-character-options")?.content.querySelectorAll("option")),onPick:m=>void S(m)})}),t.querySelectorAll(".st-pw-chip-remove").forEach(c=>{c.addEventListener("click",()=>{const m=c.getAttribute("data-char");m&&Zt(e.avatarId,m)})}),t.querySelectorAll(".st-pw-char-chip-jump").forEach(c=>{c.addEventListener("click",()=>{const m=c.getAttribute("data-char");m&&(r.activeFilter=`char:${m}`,o())})}),t.querySelectorAll(".st-pw-open-book-choice").forEach(c=>{c.addEventListener("click",()=>{const m=t.querySelector("#"+c.dataset.bookSelect);if(!m)return;const w=m.id==="st_pw_primary_book_select",C=ge(m.options).filter(P=>w||P.value);ae(t,{title:w?"选择主世界书":"选择附加世界书",search:"搜索世界书",choices:C,selected:m.value,returnFocus:c,onPick:P=>{m.value=P,c.querySelector("span").textContent=m.selectedOptions[0]?.textContent||"",m.dispatchEvent(new Event("change",{bubbles:!0}))}})})}),t.querySelector("#st_pw_primary_book_select")?.addEventListener("change",c=>{const m=c.target.value;Le(e.avatarId,{lorebook:m})}),t.querySelector("#st_pw_add_extra_book_btn")?.addEventListener("click",()=>{const c=t.querySelector("#st_pw_add_extra_book_select")?.value?.trim();c&&(k.extraWorldbooks.some(m=>m.name===c)||(k.extraWorldbooks.push({name:c,enabled:!0}),O(),o()))}),t.querySelectorAll(".st-pw-toggle-extra-book").forEach(c=>{c.addEventListener("change",m=>{const w=Number(m.target.getAttribute("data-idx"));k.extraWorldbooks[w]&&(k.extraWorldbooks[w].enabled=m.target.checked,O(),o())})}),t.querySelectorAll(".st-pw-remove-extra-book").forEach(c=>{c.addEventListener("click",()=>{const m=Number(c.getAttribute("data-idx"));k.extraWorldbooks.splice(m,1),O(),o()})}),t.querySelector("#st_pw_add_trait_btn")?.addEventListener("click",()=>{k.traits.push({id:`trait_${Date.now()}`,title:`设定 #${k.traits.length+1}`,content:"",enabled:!0,triggerMode:"always",keywords:""}),r.expandedTraitIdx=k.traits.length-1,O(),o()}),t.querySelectorAll(".st-pw-trait-enable").forEach(c=>{c.addEventListener("change",m=>{const w=Number(m.target.getAttribute("data-idx"));k.traits[w]&&(k.traits[w].enabled=m.target.checked,O(),o())})}),t.querySelectorAll(".st-pw-trait-toggle-mode").forEach(c=>{c.addEventListener("click",()=>{const m=Number(c.getAttribute("data-idx"));k.traits[m]&&(k.traits[m].triggerMode=k.traits[m].triggerMode==="keyword"?"always":"keyword",r.expandedTraitIdx=m,O(),o())})}),t.querySelectorAll(".st-pw-trait-expand").forEach(c=>{c.addEventListener("click",()=>{const m=Number(c.getAttribute("data-idx"));r.expandedTraitIdx=r.expandedTraitIdx===m?null:m,o()})}),t.querySelectorAll(".st-pw-trait-title").forEach(c=>{c.addEventListener("change",m=>{const w=Number(m.target.getAttribute("data-idx"));k.traits[w]&&(k.traits[w].title=m.target.value.trim(),O(),o())})}),t.querySelectorAll(".st-pw-trait-keywords").forEach(c=>{c.addEventListener("change",m=>{const w=Number(m.target.getAttribute("data-idx"));k.traits[w]&&(k.traits[w].keywords=m.target.value,O())})}),t.querySelectorAll(".st-pw-trait-content").forEach(c=>{c.addEventListener("change",m=>{const w=Number(m.target.getAttribute("data-idx"));k.traits[w]&&(k.traits[w].content=m.target.value,O())})}),t.querySelectorAll(".st-pw-trait-delete").forEach(c=>{c.addEventListener("click",()=>{const m=Number(c.getAttribute("data-idx"));k.traits.splice(m,1),r.expandedTraitIdx===m&&(r.expandedTraitIdx=null),O(),o()})});const E=t.querySelector(".st-pw-profile-editor"),L=t.querySelector("#st_pw_base_description"),N=t.querySelector("#st_pw_private_note");if(E&&L&&N){const c=r.wardrobeDraft?.id===e.avatarId?r.wardrobeDraft.saved:{desc:L.value,note:N.value},m=()=>{r.wardrobeDraft={id:e.avatarId,saved:c,noteTab:L.hidden,desc:L.value,note:N.value}};E.querySelectorAll("[data-st-pw-editor-tab]").forEach(w=>{w.addEventListener("click",()=>{const C=w.dataset.stPwEditorTab==="note";L.hidden=C,N.hidden=!C,E.querySelectorAll("[data-st-pw-editor-tab]").forEach(P=>{P.setAttribute("aria-pressed",String(P===w))}),m()})}),L.addEventListener("input",m),N.addEventListener("input",m)}t.querySelector("#st_pw_save_base_desc_btn")?.addEventListener("click",async c=>{const m=t.querySelector("#st_pw_base_description")?.value??"",w=t.querySelector("#st_pw_private_note")?.value??"",C=c.currentTarget;C.disabled=!0;try{if(!await Le(e.avatarId,{description:m})){globalThis.toastr?.error?.("人设描述未保存，请重试");return}k.note=w,O(),r.wardrobeDraft?.id===e.avatarId&&Object.assign(r.wardrobeDraft.saved,{desc:m,note:w}),globalThis.toastr?.success?.("已保存")}finally{C.disabled=!1}}),E||t.querySelector("#st_pw_private_note")?.addEventListener("change",c=>{k.note=c.target.value,O()}),t.querySelector(".st-pw-save-preset-btn")?.addEventListener("click",async()=>{const c=`状态 #${(k.presets?.length||0)+1}`,m=await ie("保存状态快照预设",c,{subtitle:"例如：日常态 / 战斗态 / IF线"});if(!m||!m.trim())return;const w=await Wa(e,m.trim());w&&(k.presets.push(w),k.activePresetId=w.id,O(),o(),globalThis.toastr?.success?.(`已保存状态快照「${w.name}」`))}),t.querySelector(".st-pw-clone-variant-btn")?.addEventListener("click",async()=>{await oa(e)}),t.querySelectorAll(".st-pw-apply-preset-btn").forEach(c=>{c.addEventListener("click",async m=>{m.stopPropagation();const w=c.getAttribute("data-preset-id");w&&await Ie(e,w)})}),t.querySelectorAll(".st-pw-overwrite-preset-btn").forEach(c=>{c.addEventListener("click",async m=>{m.stopPropagation();const w=c.getAttribute("data-preset-id"),C=k.presets.findIndex(j=>j.id===w);if(C===-1)return;const P=k.presets[C],M=await Wa(e,P.name,P.id);M&&(k.presets[C]=M,k.activePresetId=M.id,O(),o(),globalThis.toastr?.success?.(`已用当前状态更新快照「${M.name}」`))})}),t.querySelectorAll(".st-pw-preset-to-variant-btn").forEach(c=>{c.addEventListener("click",async m=>{m.stopPropagation();const w=c.getAttribute("data-preset-id"),C=k.presets.find(P=>P.id===w);C&&await oa(e,{fromPreset:C})})}),t.querySelectorAll(".st-pw-delete-preset-btn").forEach(c=>{c.addEventListener("click",async m=>{m.stopPropagation();const w=c.getAttribute("data-preset-id"),C=k.presets.find(P=>P.id===w);C&&await St("删除状态快照",`确定删除状态快照「${C.name}」吗？`)&&(k.presets=k.presets.filter(P=>P.id!==w),k.activePresetId===w&&(k.activePresetId=""),O(),o())})}),t.querySelectorAll(".st-pw-toggle-stats-detail-btn").forEach(c=>{c.addEventListener("click",m=>{m.stopPropagation(),r.showStatsDetail=!r.showStatsDetail,o()})}),t.querySelectorAll(".st-pw-reset-user-stats-btn").forEach(c=>{c.addEventListener("click",async m=>{m.stopPropagation(),await St("清空使用统计记录",`确定清空「${e.name}」的使用统计记录吗？`)&&(k.usageStats={chats:{},extraLiveMs:0},O(),o())})})}async function tr(t){const e=st().find(A=>A.isActive);let a=[];try{a=Y().chat||[]}catch{}const{blocks:s,summary:o}=await za(a);let n=document.querySelector("#st_pw_preview_modal");n||(n=document.createElement("div"),n.id="st_pw_preview_modal",n.className="st-pw-modal-backdrop",document.body.appendChild(n)),qe(n),zt(n),qt(n);const i=e&&(ba({kind:"persona",id:e.avatarId})||e.avatarUrl),l=o.map((A,f)=>{const k=A.book?`${A.book} · ${A.title}`:"随身设定";return`<div class="st-pw-preview-hit">
      <div class="st-pw-preview-meta">
        <i aria-hidden="true" class="fa-solid fa-${A.book?"book":"bookmark"}"></i>
        <strong>${y(k)}</strong>
        <span>${y(A.reason)}</span>
      </div>
      <div class="st-pw-preview-text">${y(s[f])}</div>
    </div>`}).join("");n.innerHTML=`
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
          本轮命中 <span>${o.length}</span>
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
  `;const d=n.querySelector(".st-pw-preview-sheet"),u=d.querySelector(".st-pw-close-preview-btn"),p=Array.from(d.querySelectorAll('[role="tab"]')),h=Array.from(d.querySelectorAll('[role="tabpanel"]')),g=A=>{p.forEach((f,k)=>{f.setAttribute("aria-selected",String(k===A)),f.tabIndex=k===A?0:-1,h[k].hidden=k!==A}),p[A].focus({preventScroll:!0})};p.forEach((A,f)=>A.addEventListener("click",()=>g(f))),u.addEventListener("click",()=>{n.classList.add("st-pw-hidden"),t?.focus({preventScroll:!0})}),d.addEventListener("keydown",A=>{if(A.key==="Escape")A.preventDefault(),A.stopPropagation(),u.click();else if(A.key==="Tab"){const f=h.find(k=>!k.hidden);A.shiftKey&&A.target===u?(A.preventDefault(),f.focus()):!A.shiftKey&&A.target===f&&(A.preventDefault(),u.focus())}else p.includes(A.target)&&["ArrowLeft","ArrowRight","Home","End"].includes(A.key)&&(A.preventDefault(),g(A.key==="Home"?0:A.key==="End"?1:1-p.indexOf(A.target)))}),n.classList.remove("st-pw-hidden"),p[0].focus({preventScroll:!0})}function as(t,e,a,s,o,n,i=!1){const l=Q().sortBy||"default";let d=r.activeFilter;const u=i?{global:b=>!b.isLukerCharacterOnly,dedicated:b=>b.isLukerCharacterOnly,fav:b=>b.meta.favorite,chatted:b=>{const S=kt(b.avatarId);return S.chatCount>0||S.durationMs>0}}[d]:null;if(u){t=t.filter(u);const b=new Set(t.map(L=>L.avatarId)),S=L=>b.has(L.avatarId),E=L=>L.map(N=>({...N,members:N.members.filter(S)})).filter(N=>N.members.length);a=E(a),s=E(s),o=o.filter(S),d="all"}const p=!n||i&&r.wardrobeSearchFolding;if(d==="fav"){const b=pt(t.filter(S=>S.meta.favorite&&wt(S,n)),l);return b.length?`<div class="st-pw-flat-list-body">${b.map(S=>Et(S,e)).join("")}</div>`:'<div class="st-pw-empty-state">暂无收藏的 User</div>'}if(d==="global"){const b=pt(t.filter(S=>!S.isLukerCharacterOnly&&wt(S,n)),l);return b.length?`<div class="st-pw-flat-list-body">${b.map(S=>Et(S,e)).join("")}</div>`:'<div class="st-pw-empty-state">无匹配的全局人设</div>'}if(d==="dedicated"){const b=pt(t.filter(S=>S.isLukerCharacterOnly&&wt(S,n)),l);return b.length?`<div class="st-pw-flat-list-body">${b.map(S=>Et(S,e)).join("")}</div>`:'<div class="st-pw-empty-state">无匹配的卡内专属人设</div>'}if(d==="chatted"){const b=pt(t.filter(S=>{const E=kt(S.avatarId);return(E.chatCount>0||E.durationMs>0)&&wt(S,n)}),l);return b.length?`<div class="st-pw-flat-list-body">${b.map(S=>Et(S,e)).join("")}</div>`:'<div class="st-pw-empty-state">暂无有聊天记录的 User，可在左侧列表工具点「扫描统计」回溯</div>'}const h=[],g=new Map;for(const b of a)if(!b.isCurrentChar&&b.members.length===1){const S=b.members[0].avatarId;g.set(S,(g.get(S)||0)+1)}const A=new Map,f=(b,{isNested:S=!1}={})=>{const E=r.batchAssignTarget?.type==="character"&&r.batchAssignTarget?.name.toLowerCase()===b.name.toLowerCase(),L=pt(b.members.filter(c=>wt(c,n)),l);if(n&&L.length===0)return"";const N=p&&r.collapsedSections.has(b.id);return`
      <div class="st-pw-folder-section ${S?"st-pw-subfolder-section":""}" data-section-id="${y(b.id)}">
        <div class="st-pw-folder-header">
          <div class="st-pw-folder-title-wrap st-pw-folder-toggle" data-section-id="${y(b.id)}">
            <i class="fa-solid fa-chevron-${N?"right":"down"} st-pw-folder-arrow"></i>
            ${b.avatarUrl?`<img class="st-pw-folder-char-avatar" src="${y(b.avatarUrl)}" loading="lazy" decoding="async" alt="" onerror="this.style.display='none'" />`:'<i class="fa-solid fa-user-tag st-pw-folder-icon"></i>'}
            <span class="st-pw-folder-name" title="${y(b.name)}">${q(b.name)}</span>
            <span class="st-pw-folder-count">${b.members.length}</span>
            ${b.isCurrentChar?'<span class="st-pw-tiny-tag">当前角色</span>':""}
          </div>
          <div class="st-pw-folder-actions">
            ${r.multiSelectMode&&!N&&L.length>0?'<button type="button" class="st-pw-link-btn st-pw-multi-select-section" title="全选或取消本组所有可见人设">全选本组</button>':""}
            <button type="button" class="st-pw-icon-btn st-pw-open-batch-char" data-char-name="${y(b.name)}" title="勾选/管理绑定到此角色下的多个 User">
              <i class="fa-solid fa-user-plus"></i>
            </button>
          </div>
        </div>
        ${E?Qa("character",b.name,t):""}
        ${N?"":`<div class="st-pw-folder-body">${L.length?L.map(c=>Et(c,e)).join(""):'<div class="st-pw-muted-hint">无匹配项</div>'}</div>`}
      </div>
    `},k=[],$=new Set;let _=0;for(const b of a){if(d!=="all"&&d!==b.id)continue;if(d===b.id||b.isCurrentChar){const E=f(b,{isNested:!1});E&&h.push(E);continue}if(!(r.batchAssignTarget?.type==="character"&&r.batchAssignTarget?.name.toLowerCase()===b.name.toLowerCase())&&b.members.length===1&&(g.get(b.members[0].avatarId)||0)>=3){const E=b.members[0];A.set(E.avatarId,E);continue}const S=f(b,{isNested:!0});if(S){k.push(S),_++;for(const E of b.members)$.add(E.avatarId)}}if(d==="all"&&A.size>0){const b=pt([...A.values()].filter(S=>it(S.meta).length===0&&wt(S,n)),l);if(b.length>0){const S=p&&r.collapsedSections.has("multi_char_general");for(const E of b)$.add(E.avatarId);_++,k.push(`
        <div class="st-pw-folder-section st-pw-subfolder-section" data-section-id="multi_char_general">
          <div class="st-pw-folder-header">
            <div class="st-pw-folder-title-wrap st-pw-folder-toggle" data-section-id="multi_char_general">
              <i class="fa-solid fa-chevron-${S?"right":"down"} st-pw-folder-arrow"></i>
              <i class="fa-solid fa-users-gear st-pw-folder-icon"></i>
              <span class="st-pw-folder-name">多角色通用绑定</span>
              <span class="st-pw-folder-count">${b.length}</span>
            </div>
            ${r.multiSelectMode&&!S&&b.length>0?'<div class="st-pw-folder-actions"><button type="button" class="st-pw-link-btn st-pw-multi-select-section">全选本组</button></div>':""}
          </div>
          ${S?"":`<div class="st-pw-folder-body">${b.map(E=>Et(E,e)).join("")}</div>`}
        </div>
      `)}}if(d==="all"&&k.length>0){const b=p&&r.collapsedSections.has("other_chars_archive");h.push(`
      <div class="st-pw-folder-section st-pw-parent-folder-section st-pw-char-archive-section" data-section-id="other_chars_archive">
        <div class="st-pw-folder-header">
          <div class="st-pw-folder-title-wrap st-pw-folder-toggle" data-section-id="other_chars_archive">
            <i class="fa-solid fa-chevron-${b?"right":"down"} st-pw-folder-arrow"></i>
            <i class="fa-solid fa-masks-theater st-pw-folder-icon"></i>
            <span class="st-pw-folder-name">其他角色绑定</span>
            <span class="st-pw-folder-count">${$.size}</span>
            <span class="st-pw-tiny-tag">${_}组</span>
          </div>
        </div>
        ${b?"":`<div class="st-pw-subfolders-wrap">${k.join("")}</div>`}
      </div>
    `)}const v=(b,{displayTitle:S=b.name,isSubfolder:E=!1,idx:L=0,total:N=1,allowReorder:c=!1}={})=>{const m=pt(b.members.filter(P=>wt(P,n)),l);if(n&&m.length===0)return"";const w=p&&r.collapsedSections.has(b.id),C=r.batchAssignTarget?.type==="group"&&r.batchAssignTarget?.name===b.name;return`
      <div class="st-pw-folder-section ${E?"st-pw-subfolder-section":""}" data-section-id="${y(b.id)}">
        <div class="st-pw-folder-header">
          <div class="st-pw-folder-title-wrap st-pw-folder-toggle" data-section-id="${y(b.id)}">
            <i class="fa-solid fa-chevron-${w?"right":"down"} st-pw-folder-arrow"></i>
            <i class="fa-${b.isSameNameGroup?"solid fa-user-group":E?"solid fa-folder-tree":"regular fa-folder"} st-pw-folder-icon"></i>
            <span class="st-pw-folder-name" title="${y(S)}">${q(S)}</span>
            <span class="st-pw-folder-count">${b.members.length}</span>
            ${b.isSameNameGroup?'<span class="st-pw-tiny-tag st-pw-samename-tag" title="同名 User 自动聚合分组">同名</span>':""}
          </div>
          <div class="st-pw-folder-actions">
            ${r.multiSelectMode&&!w&&m.length>0?'<button type="button" class="st-pw-link-btn st-pw-multi-select-section" title="全选或取消本组所有可见人设">全选本组</button>':""}
            ${i&&r.multiSelectMode?"":i?fe("分组操作："+S,`
              <button type="button" class="st-pw-open-reorder" data-order-parent="${y(E?nt(b.name).parent:"")}"><i aria-hidden="true" class="fa-solid fa-arrows-up-down"></i><span>调整分组顺序</span></button>
              <button type="button" class="st-pw-move-group-btn" data-group-name="${y(b.name)}" data-move-dir="top"><i aria-hidden="true" class="fa-solid fa-angles-up"></i><span>置顶此分组</span></button>
              <button type="button" class="st-pw-open-batch-group" data-group-name="${y(b.name)}"><i aria-hidden="true" class="fa-solid fa-user-plus"></i><span>添加成员</span></button>
              <button type="button" class="st-pw-rename-group-btn" data-group-name="${y(b.name)}"><i aria-hidden="true" class="fa-solid fa-pen"></i><span>重命名</span></button>
              <button type="button" class="st-pw-delete-group-btn st-pw-danger" data-group-name="${y(b.name)}"><i aria-hidden="true" class="fa-solid fa-trash-can"></i><span>删除分组</span></button>`):`
            ${c&&L>1?`<button type="button" class="st-pw-icon-btn st-pw-move-group-btn" data-group-name="${y(b.name)}" data-move-dir="top" title="置顶此分组"><i class="fa-solid fa-angles-up"></i></button>`:""}
            ${c&&L>0?`<button type="button" class="st-pw-icon-btn st-pw-move-group-btn" data-group-name="${y(b.name)}" data-move-dir="up" title="上移分组"><i class="fa-solid fa-arrow-up"></i></button>`:""}
            ${c&&L<N-1?`<button type="button" class="st-pw-icon-btn st-pw-move-group-btn" data-group-name="${y(b.name)}" data-move-dir="down" title="下移分组"><i class="fa-solid fa-arrow-down"></i></button>`:""}
            <button type="button" class="st-pw-icon-btn st-pw-open-batch-group" data-group-name="${y(b.name)}" title="编辑分组（可设上级大类、改名、批量增减组员）">
              <i class="fa-solid fa-user-plus"></i>
            </button>
            <button type="button" class="st-pw-icon-btn st-pw-rename-group-btn" data-group-name="${y(b.name)}" title="编辑分组名称与所属上级大类">
              <i class="fa-solid fa-pen"></i>
            </button>
            <button type="button" class="st-pw-icon-btn st-pw-delete-group-btn" data-group-name="${y(b.name)}" title="删除分组">
              <i class="fa-solid fa-trash-can"></i>
            </button>`}
          </div>
        </div>
        ${C?Qa("group",b.name,t):""}
        ${w?"":`<div class="st-pw-folder-body">${m.length?m.map(P=>Et(P,e,{currentGroupName:b.name})).join(""):`<div class="st-pw-muted-hint">组内暂无 User，${i?"在分组菜单里添加成员":"点右上角小人图标可批量勾选加入"}</div>`}</div>`}
      </div>
    `};if(d.startsWith("group:")){const b=s.find(S=>S.id===d);if(b){const S=v(b,{displayTitle:b.name,isSubfolder:!1,allowReorder:!1});S&&h.push(S)}}else if(d==="all"||d.startsWith("gparent:")){const b=Kt(s),S=d==="all"&&b.length>1;for(let E=0;E<b.length;E++){const L=b[E];if(d.startsWith("gparent:")&&d!==L.sectionId)continue;if(L.kind==="leaf"){const C=v(L.group,{displayTitle:L.group.name,isSubfolder:!1,idx:E,total:b.length,allowReorder:S});C&&h.push(C);continue}const N=L.directGroup?pt(L.directGroup.members.filter(C=>wt(C,n)),l):[],c=[],m=L.children.length>1;for(let C=0;C<L.children.length;C++){const P=L.children[C],M=v(P.group,{displayTitle:P.childName,isSubfolder:!0,idx:C,total:L.children.length,allowReorder:m});M&&c.push(M)}if(n&&N.length===0&&c.length===0)continue;const w=p&&(i||d!==L.sectionId)&&r.collapsedSections.has(L.sectionId);h.push(`
        <div class="st-pw-folder-section st-pw-parent-folder-section" data-section-id="${y(L.sectionId)}">
          <div class="st-pw-folder-header st-pw-parent-folder-header">
            <div class="st-pw-folder-title-wrap st-pw-folder-toggle" data-section-id="${y(L.sectionId)}">
              <i class="fa-solid fa-chevron-${w?"right":"down"} st-pw-folder-arrow"></i>
              <i class="fa-solid fa-folder${w?"":"-open"} st-pw-folder-icon"></i>
              <span class="st-pw-folder-name">${q(L.parentName)}</span>
              <span class="st-pw-folder-count">${L.uniqueCount}</span>
              <span class="st-pw-tiny-tag">${L.children.length}子组</span>
            </div>
            <div class="st-pw-folder-actions">
              ${i&&r.multiSelectMode?"":i?fe("分组操作："+L.parentName,`
                <button type="button" class="st-pw-open-reorder"><i aria-hidden="true" class="fa-solid fa-arrows-up-down"></i><span>调整分组顺序</span></button>
                <button type="button" class="st-pw-open-reorder" data-order-parent="${y(L.parentName)}"><i aria-hidden="true" class="fa-solid fa-list-ol"></i><span>调整子组顺序</span></button>
                <button type="button" class="st-pw-move-parent-group-btn" data-parent-name="${y(L.parentName)}" data-move-dir="top"><i aria-hidden="true" class="fa-solid fa-angles-up"></i><span>置顶此大类</span></button>
                <button type="button" class="st-pw-add-subgroup-btn" data-parent-name="${y(L.parentName)}"><i aria-hidden="true" class="fa-solid fa-folder-plus"></i><span>新建子组</span></button>
                <button type="button" class="st-pw-rename-parent-group-btn" data-parent-name="${y(L.parentName)}"><i aria-hidden="true" class="fa-solid fa-pen"></i><span>编辑大类</span></button>
                <button type="button" class="st-pw-delete-parent-group-btn st-pw-danger" data-parent-name="${y(L.parentName)}"><i aria-hidden="true" class="fa-solid fa-trash-can"></i><span>删除大类</span></button>`):`
              ${S&&E>1?`<button type="button" class="st-pw-icon-btn st-pw-move-parent-group-btn" data-parent-name="${y(L.parentName)}" data-move-dir="top" title="置顶此大类"><i class="fa-solid fa-angles-up"></i></button>`:""}
              ${S&&E>0?`<button type="button" class="st-pw-icon-btn st-pw-move-parent-group-btn" data-parent-name="${y(L.parentName)}" data-move-dir="up" title="上移大类"><i class="fa-solid fa-arrow-up"></i></button>`:""}
              ${S&&E<b.length-1?`<button type="button" class="st-pw-icon-btn st-pw-move-parent-group-btn" data-parent-name="${y(L.parentName)}" data-move-dir="down" title="下移大类"><i class="fa-solid fa-arrow-down"></i></button>`:""}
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
          ${w?"":`
                ${N.length>0?`<div class="st-pw-folder-body">${N.map(C=>Et(C,e,{currentGroupName:L.parentName})).join("")}</div>`:""}
                <div class="st-pw-subfolders-wrap">${c.join("")}</div>
              `}
        </div>
      `)}}if(d==="all"||d==="ungrouped"){const b=pt(o.filter(S=>wt(S,n)),l);if(a.length===0&&s.length===0)return b.length?`<div class="st-pw-flat-list-body">${b.map(S=>Et(S,e)).join("")}</div>`:'<div class="st-pw-empty-state">无匹配人设</div>';if(b.length>0||d==="ungrouped"){const S=r.collapsedSections.has("ungrouped");h.push(`
        <div class="st-pw-folder-section" data-section-id="ungrouped">
          <div class="st-pw-folder-header">
            <div class="st-pw-folder-title-wrap st-pw-folder-toggle" data-section-id="ungrouped">
              <i class="fa-solid fa-chevron-${S?"right":"down"} st-pw-folder-arrow"></i>
              <span class="st-pw-folder-name st-pw-muted">未分组</span>
              <span class="st-pw-folder-count">${b.length}</span>
            </div>
            ${r.multiSelectMode&&!S&&b.length>0?'<div class="st-pw-folder-actions"><button type="button" class="st-pw-link-btn st-pw-multi-select-section" title="一键全选未分组人设">全选本组</button></div>':""}
          </div>
          ${S?"":`<div class="st-pw-folder-body">${b.map(E=>Et(E,e)).join("")}</div>`}
        </div>
      `)}}return h.length?h.join(""):'<div class="st-pw-empty-state">无匹配人设</div>'}function xt({forceRight:t=!1}={}){const e=Q(),a=document.querySelector("#PersonaManagement .persona_management_left_column"),s=document.querySelector("#st_pw_inline_left_panel"),o=document.querySelector("#st_pw_native_persona_helper");if(!e.enhanceNativePersonaPanel){Ae(a),s?.remove(),o?.remove();return}const n=st(),i=n.find(x=>x.isActive)||null,l=Xe(),d=Yt(),u=At()?.name||"",{characterGroups:p,customGroups:h,ungroupedMembers:g,sameNameBuckets:A}=Xt(n);if(r.activeFilter.startsWith("char:")&&!p.some(x=>x.id===r.activeFilter)&&(r.activeFilter="all"),r.activeFilter.startsWith("group:")&&!h.some(x=>x.id===r.activeFilter)&&(r.activeFilter="all"),r.activeFilter.startsWith("gparent:")){const x=r.activeFilter.slice(8);h.some(R=>nt(R.name).parent===x)||(r.activeFilter="all")}const f=i||n.find(x=>x.avatarId===r.selectedAvatarId)||n[0]||null;f&&!r.selectedAvatarId&&(r.selectedAvatarId=f.avatarId);const k=document.querySelector("#PersonaManagement"),$=document.querySelector("#PersonaManagement .persona_management_right_column");if(a){let x=s;if(x||(x=document.createElement("div"),x.id="st_pw_inline_left_panel",x.className="st-pw-inline-left-panel",a.insertBefore(x,a.firstChild)),qt(x),!(!t&&document.activeElement&&x.contains(document.activeElement)&&document.activeElement.tagName==="SELECT"))if(r.useRawNativeLeftList){Ae(a);const R=`
          <div class="st-pw-raw-mode-bar">
            <span class="st-pw-muted">当前为原生平铺列表</span>
            <button type="button" class="menu_button st-pw-mini-btn st-pw-toggle-raw-list-btn">
              <i class="fa-solid fa-folder-tree"></i> 切回分组接管视图
            </button>
          </div>
        `;(x.childElementCount===0||r.lastLeftRenderedHtml!==R)&&(r.lastLeftRenderedHtml=R,x.innerHTML=R,x.querySelector(".st-pw-toggle-raw-list-btn")?.addEventListener("click",()=>{r.useRawNativeLeftList=!1,xt({forceRight:!0})}))}else{ta(a);const R=r.searchQuery.trim().toLowerCase(),D=document.activeElement&&document.activeElement.id==="st_pw_inline_search_input",z=D?document.activeElement.selectionStart:null,et=`
          ${Ya({mode:"inline",searchId:"st_pw_inline_search_input",charSelectId:"st_pw_inline_char_group_select",hostChars:d,currentCharName:u,settings:e,sameNameBuckets:A})}

          ${Va(n,p,h,g)}
          ${Ga(e,d,u,l)}

          <div class="st-pw-persona-list st-pw-inline-persona-list is-view-${y(e.viewMode||"standard")}">
            ${as(n,f?.avatarId,p,h,g,R)}
          </div>
        `;if(x.childElementCount===0||et!==r.lastLeftRenderedHtml){const gt=x.querySelector(".st-pw-inline-persona-list"),at=gt?gt.scrollTop:r.savedInlineListScrollTop,T=k?k.scrollTop:0,H=a?a.scrollTop:0,J=x.offsetHeight;if(J>0&&(x.style.minHeight=`${J}px`),r.lastLeftRenderedHtml=et,x.innerHTML=et,D){const rt=x.querySelector("#st_pw_inline_search_input");rt&&(rt.focus({preventScroll:!0}),typeof z=="number"&&rt.setSelectionRange(z,z))}const G=x.querySelector("#st_pw_inline_search_input");let ot=!1;G?.addEventListener("compositionstart",()=>{ot=!0}),G?.addEventListener("compositionend",rt=>{ot=!1,r.searchQuery=rt.target.value,r.savedInlineListScrollTop=0,xt()}),G?.addEventListener("input",rt=>{r.searchQuery=rt.target.value,!(ot||rt.isComposing)&&(r.savedInlineListScrollTop=0,xt())}),x.querySelector(".st-pw-inline-create-btn")?.addEventListener("click",()=>{document.querySelector("#create_dummy_persona")?.click()}),x.querySelector(".st-pw-inline-upload-btn")?.addEventListener("click",async()=>{await sa({targetAvatarId:""})}),x.querySelector(".st-pw-toggle-raw-list-btn")?.addEventListener("click",async()=>{r.useRawNativeLeftList=!0,xt({forceRight:!0});try{await r.hostPersonasModule?.getUserAvatars?.(!0,ht())}catch{}}),ca(x,f,n),x.querySelectorAll(".st-pw-persona-item").forEach(rt=>{rt.addEventListener("click",async dt=>{if(r.multiSelectMode||dt.target.closest(".st-pw-fav-btn")||dt.target.closest(".st-pw-use-persona-btn"))return;const vt=rt.getAttribute("data-avatar-id");vt&&(r.selectedAvatarId=vt,r.expandedTraitIdx=null,await be(vt),B())})});const ct=x.querySelector(".st-pw-inline-persona-list");ct&&(ct.scrollTop=at,ct.addEventListener("scroll",()=>{r.savedInlineListScrollTop=ct.scrollTop},{passive:!0})),a&&(a.scrollTop=H),k&&(k.scrollTop=T),requestAnimationFrame(()=>{x.style.minHeight="",ct&&Math.abs(ct.scrollTop-at)>2&&(ct.scrollTop=at),k&&Math.abs(k.scrollTop-T)>2&&(k.scrollTop=T)})}}}const _=document.querySelector("#persona_controls")||document.querySelector("#persona_description_lorebook")||document.querySelector("#persona_description");if(!_||!f)return;let v=o;if(v||(v=document.createElement("div"),v.id="st_pw_native_persona_helper",v.className="st-pw-inline-right-workbench"),v.className="st-pw-inline-right-workbench",_.id==="persona_description"?v.nextElementSibling!==_&&_.insertAdjacentElement("beforebegin",v):v.previousElementSibling!==_&&_.insertAdjacentElement("afterend",v),!t&&document.activeElement&&v.contains(document.activeElement)&&(document.activeElement.tagName==="INPUT"||document.activeElement.tagName==="TEXTAREA"||document.activeElement.tagName==="SELECT")&&document.activeElement.type!=="checkbox")return;const b=f.meta,S=f.lorebook||"",E=u&&b.boundCharacters.some(x=>x.toLowerCase()===u.toLowerCase()),L=d.filter(x=>!b.boundCharacters.some(R=>R.toLowerCase()===x.name.toLowerCase())),N=Dt("right:binding"),c=Dt("right:worldbooks"),m=Dt("right:traits"),w=b.extraWorldbooks.filter(x=>x.enabled).length,C=b.traits.filter(x=>x.enabled).length,P=it(b),M=`${P.length===0?"未分组":P.length===1?`组:${P[0]}`:`${P.length}组:${P[0]}+`} · 绑${b.boundCharacters.length}卡`,j=`
    <!-- 0. 使用足迹统计（聊过几个角色卡 · 几个聊天档 · 聊了多久） -->
    ${Za(f)}

    <!-- 1. 分组、标签与角色分组绑定 -->
    <div class="st-pw-block ${N?"is-block-collapsed":""}">
      <div class="st-pw-block-header">
        ${Nt("right:binding","分组与绑定角色卡",M)}
        <div class="st-pw-inline-header-btns">
          ${!N&&u&&!E?`<button type="button" id="st_pw_bind_current_char_btn" class="menu_button st-pw-mini-btn" data-char="${y(u)}">+ 绑到当前角色「${q(u)}」</button>`:""}
          <button type="button" class="menu_button st-pw-mini-btn st-pw-preview-active-prompt-btn">生效预览</button>
          <button type="button" class="menu_button st-pw-mini-btn st-pw-native-wardrobe-btn" title="打开独立双栏大窗口">独立窗口</button>
        </div>
      </div>

      ${N?"":`
            <div class="st-pw-detail-meta-inputs">
              <input type="text" id="st_pw_detail_tags" class="text_pole" placeholder="标签 (逗号分隔)" value="${y(b.tags.join(", "))}" />
            </div>

            ${la(f,e)}

            ${Xa(f,L,u)}
          `}
    </div>

    <!-- 1.5 变体克隆 & 状态快照预设 -->
    ${ts(f)}

    <!-- 2. 世界书绑定（主世界书 + 附加世界书） -->
    <div class="st-pw-block ${c?"is-block-collapsed":""}">
      <div class="st-pw-block-header">
        ${Nt("right:worldbooks","世界书绑定",`${S?`主:${S}`:"未绑主书"}${w?` · +${w}书`:""}`)}
      </div>
      ${c?"":`
            <div class="st-pw-wb-bind-row">
              <span class="st-pw-field-label">主世界书</span>
              <select id="st_pw_primary_book_select" class="text_pole st-pw-flex-select">
                <option value="">— 未绑定 —</option>
                ${l.map(x=>`<option value="${y(x)}" ${S===x?"selected":""}>${q(x)}</option>`).join("")}
              </select>
              <button type="button" class="menu_button st-pw-mini-btn st-pw-act-popup-book" data-book="${y(S)}" ${S?"":"disabled"}>
                查看条目
              </button>
              <button type="button" class="menu_button st-pw-mini-btn st-pw-act-jump-book" data-book="${y(S)}" ${S?"":"disabled"}>
                跳转编辑器
              </button>
            </div>

            <div class="st-pw-wb-bind-row">
              <span class="st-pw-field-label">附加书</span>
              <select id="st_pw_add_extra_book_select" class="text_pole st-pw-flex-select">
                <option value="">添加额外关联世界书…</option>
                ${l.filter(x=>x!==S&&!b.extraWorldbooks.some(R=>R.name===x)).map(x=>`<option value="${y(x)}">${q(x)}</option>`).join("")}
              </select>
              <button type="button" id="st_pw_add_extra_book_btn" class="menu_button st-pw-mini-btn">添加</button>
            </div>

            ${b.extraWorldbooks.length>0?`
                  <div class="st-pw-compact-rows">
                    ${b.extraWorldbooks.map((x,R)=>`
                          <div class="st-pw-compact-row ${x.enabled?"":"is-disabled"}" data-idx="${R}">
                            <input type="checkbox" class="st-pw-toggle-extra-book" data-idx="${R}" ${x.enabled?"checked":""} />
                            <span class="st-pw-row-main-text">${q(x.name)}</span>
                            <button type="button" class="menu_button st-pw-mini-btn st-pw-act-popup-book" data-book="${y(x.name)}">条目</button>
                            <button type="button" class="menu_button st-pw-mini-btn st-pw-act-jump-book" data-book="${y(x.name)}">跳转</button>
                            <button type="button" class="st-pw-icon-btn st-pw-remove-extra-book" data-idx="${R}" title="移除"><i class="fa-solid fa-xmark"></i></button>
                          </div>
                        `).join("")}
                  </div>
                `:""}
          `}
    </div>

    <!-- 3. 随身设定 & 私密备注 -->
    <div class="st-pw-block ${m?"is-block-collapsed":""}">
      <div class="st-pw-block-header">
        ${Nt("right:traits",`随身设定 (${C}/${b.traits.length})`,`${C}/${b.traits.length} 启用${b.note?" · 有备注":""}`)}
        ${m?"":'<button type="button" id="st_pw_add_trait_btn" class="menu_button st-pw-mini-btn">+ 添加设定</button>'}
      </div>
      ${m?"":`
            ${b.traits.length===0?'<div class="st-pw-muted-hint">可添加随该 User 独立开关的补充设定片段（支持常驻或关键词触发）。</div>':`
                  <div class="st-pw-compact-rows">
                    ${b.traits.map((x,R)=>{const D=r.expandedTraitIdx===R,z=x.triggerMode==="keyword";return`
                          <div class="st-pw-trait-row ${x.enabled?"":"is-disabled"}" data-idx="${R}">
                            <div class="st-pw-compact-row">
                              <input type="checkbox" class="st-pw-trait-enable" data-idx="${R}" ${x.enabled?"checked":""} />
                              <button type="button" class="st-pw-mode-tag ${z?"is-keyword":"is-constant"} st-pw-trait-toggle-mode" data-idx="${R}" title="点击切换常驻 / 关键词">
                                <span class="st-pw-dot"></span>${z?"关键词":"常驻"}
                              </button>
                              <span class="st-pw-row-main-text st-pw-trait-expand" data-idx="${R}">
                                ${q(x.title||`设定 #${R+1}`)}
                                ${z&&x.keywords?`<small class="st-pw-muted"> (${q(x.keywords)})</small>`:""}
                              </span>
                              <button type="button" class="st-pw-icon-btn st-pw-trait-expand" data-idx="${R}">
                                <i class="fa-solid fa-chevron-${D?"up":"down"}"></i>
                              </button>
                              <button type="button" class="st-pw-icon-btn st-pw-trait-delete" data-idx="${R}" title="删除">
                                <i class="fa-solid fa-xmark"></i>
                              </button>
                            </div>
                            ${D?`
                                  <div class="st-pw-trait-editor">
                                    <div class="st-pw-form-grid">
                                      <input type="text" class="text_pole st-pw-trait-title" data-idx="${R}" placeholder="标题" value="${y(x.title)}" />
                                      <input type="text" class="text_pole st-pw-trait-keywords" data-idx="${R}" placeholder="触发关键词（逗号分隔，仅关键词模式生效）" value="${y(x.keywords||"")}" />
                                    </div>
                                    <textarea class="text_pole st-pw-trait-content" data-idx="${R}" rows="4" placeholder="设定内容…">${q(x.content||"")}</textarea>
                                  </div>
                                `:""}
                          </div>
                        `}).join("")}
                  </div>
                `}
            <div class="st-pw-inline-note-row">
              <input type="text" id="st_pw_private_note" class="text_pole" placeholder="私密备注（仅自己可见，不发给 AI）…" value="${y(b.note)}" />
            </div>
          `}
    </div>
  `;if(v.childElementCount>0&&j===r.lastRightRenderedHtml)return;const W=k?k.scrollTop:0,Z=$?$.scrollTop:0,X=v.offsetHeight;X>0&&(v.style.minHeight=`${X}px`),r.lastRightRenderedHtml=j,v.innerHTML=j,qt(v),v.querySelector(".st-pw-native-wardrobe-btn")?.addEventListener("click",()=>{Te(f.avatarId)}),ca(v,f,n),$&&($.scrollTop=Z),k&&(k.scrollTop=W),requestAnimationFrame(()=>{v.style.minHeight="",k&&Math.abs(k.scrollTop-W)>2&&(k.scrollTop=W)})}function B(){Se();const t=st().find(o=>o.isActive),e=document.querySelector("#st_pw_drawer_active_user"),a=document.querySelector("#st_pw_drawer_primary_book"),s=document.querySelector("#st_pw_drawer_extra_summary");if(e){const o=t?it(t.meta):[];e.textContent=t?`${t.name}${o.length?` (${o.join(" / ")})`:""}`:"未检测到"}if(a&&(a.textContent=t?.lorebook||"未绑定"),s){const o=t?t.meta.extraWorldbooks.filter(i=>i.enabled).length:0,n=t?t.meta.traits.filter(i=>i.enabled).length:0;s.textContent=`${o} 附加书 · ${n} 随身设定`}xt(),Lt()}function er(t,{isBoundToChar:e=!1,isHighlighted:a=!1,showUnlinkBtn:s=!1,selectedAvatarId:o=""}={}){const n=t.meta.extraWorldbooks.filter(g=>g.enabled).length,i=t.meta.traits.filter(g=>g.enabled).length,l=Array.isArray(t.meta.presets)?t.meta.presets:[],d=kt(t.avatarId),u=d.charCount>0||d.chatCount>0||d.durationMs>0,p=Ct(t.avatarId),h=o&&o===t.avatarId;return`
    <div class="st-pw-persona-item st-pw-picker-card ${h?"is-selected":""} ${t.isActive?"is-active-user":""}" data-avatar-id="${y(t.avatarId)}">
      <img class="st-pw-item-avatar b-loaded loaded" src="${y(t.avatarUrl)}" data-real-src="${y(t.avatarUrl)}" data-no-lazy="1" data-loaded="true" data-avatar-id="${y(t.avatarId)}" data-fallback-src="${y(p)}" decoding="async" alt="" />
      <div class="st-pw-item-main">
        <div class="st-pw-item-title-line">
          <span class="st-pw-item-name">${q(t.name)}</span>
          ${La(t.meta)}
          ${a?'<span class="st-pw-tiny-tag st-pw-used-tag" title="本聊天档内曾使用过此 User">本档曾用</span>':""}
          ${t.isActive?'<span class="st-pw-tiny-tag">当前</span>':""}
        </div>
        <div class="st-pw-item-sub-line">
          ${t.lorebook?`<span class="st-pw-item-book">${q(t.lorebook)}</span>`:'<span class="st-pw-muted">未绑书</span>'}
          ${n?`<span>+${n}书</span>`:""}
          ${i?`<span>· ${i}设定</span>`:""}
          ${u?`<span class="st-pw-usage-badge">· ${d.charCount}角/${d.chatCount}档/${Be(d.durationMs)}</span>`:""}
          ${t.meta.note?`<span class="st-pw-muted">· ${q(t.meta.note)}</span>`:""}
        </div>
        ${l.length>0?`
              <div class="st-pw-picker-preset-row">
                ${l.map(g=>`
                      <button type="button" class="st-pw-picker-preset-pill ${t.meta.activePresetId===g.id?"is-active-preset":""}" data-avatar-id="${y(t.avatarId)}" data-preset-id="${y(g.id)}" title="选用此 User 并立即切换至状态快照「${y(g.name)}」">
                        <i class="fa-solid fa-bolt"></i> ${q(g.name)}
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
        <button type="button" class="menu_button st-pw-mini-btn ${h?"st-pw-primary-btn":""} st-pw-picker-choose-btn" data-avatar-id="${y(t.avatarId)}">
          ${h?"✓ 已选":"选用"}
        </button>
      </div>
    </div>
  `}function da(t,{title:e="选择本次聊天 User 人设",subtitle:a="",currentChar:s=null,connectedIds:o=[],highlightedIds:n=new Set,selectedAvatarId:i="",compactEmbed:l=!1,hasRemoveAllBtn:d=!1,onSelect:u=null,onKeepCurrent:p=null,onRemoveAll:h=null,onOpenWardrobe:g=null}={}){if(!t)return;const A=Q(),f=String(s?.name||"").trim();let k="",$=!1,_=new Set(r.collapsedSections);const v=L=>{const N=new Set(o.filter(Boolean));if(f){const c=f.toLowerCase();for(const m of L)m.meta.boundCharacters.some(w=>w.toLowerCase()===c)&&N.add(m.avatarId)}return N},b=st();let S=v(b).size>0?"char_bound":"all";function E(){const L=st(),N=L.find(T=>T.isActive)||null,c=v(L),{customGroups:m}=Xt(L),w=A.sortBy||"default",C=A.viewMode||"standard",P=k.trim().toLowerCase(),M=Kt(m);S==="char_bound"&&c.size===0&&(S="all"),S.startsWith("group:")&&!m.some(T=>T.id===S)&&(S=c.size>0?"char_bound":"all"),S.startsWith("gparent:")&&!M.some(T=>T.kind==="parent"&&T.sectionId===S)&&(S=c.size>0?"char_bound":"all");const j=L.filter(T=>T.meta.favorite).length,W=L.filter(T=>{const H=kt(T.avatarId);return H.chatCount>0||H.durationMs>0}).length,Z=document.activeElement&&t.contains(document.activeElement)&&document.activeElement.classList.contains("st-pw-picker-search"),X=Z?document.activeElement.selectionStart:null,x=t.querySelector(".st-pw-picker-list"),R=x?x.scrollTop:0;let D="";const z=T=>er(T,{isBoundToChar:c.has(T.avatarId),isHighlighted:n.has(T.avatarId),showUnlinkBtn:!!f,selectedAvatarId:i});if(S==="char_bound"){const T=pt(L.filter(H=>c.has(H.avatarId)&&wt(H,P)),w);D=T.length?`<div class="st-pw-flat-list-body">${T.map(z).join("")}</div>`:'<div class="st-pw-empty-state">无匹配的绑定人设，可切换上方「全部」或分组标签选用其他 User</div>'}else if(S==="fav"){const T=pt(L.filter(H=>H.meta.favorite&&wt(H,P)),w);D=T.length?`<div class="st-pw-flat-list-body">${T.map(z).join("")}</div>`:'<div class="st-pw-empty-state">暂无收藏的 User</div>'}else if(S==="chatted"){const T=pt(L.filter(H=>{const J=kt(H.avatarId);return(J.chatCount>0||J.durationMs>0)&&wt(H,P)}),w);D=T.length?`<div class="st-pw-flat-list-body">${T.map(z).join("")}</div>`:'<div class="st-pw-empty-state">暂无有聊天记录的 User</div>'}else if(S.startsWith("gparent:")){const T=S.slice(8),H=pt(L.filter(J=>it(J.meta).some(G=>nt(G).parent===T)&&wt(J,P)),w);D=H.length?`<div class="st-pw-flat-list-body">${H.map(z).join("")}</div>`:'<div class="st-pw-empty-state">该大类下无匹配 User</div>'}else if(S.startsWith("group:")){const T=m.find(J=>J.id===S),H=pt((T?T.members:[]).filter(J=>wt(J,P)),w);D=H.length?`<div class="st-pw-flat-list-body">${H.map(z).join("")}</div>`:'<div class="st-pw-empty-state">该分组下无匹配 User</div>'}else if(!P&&m.length>0){const T=[];if(c.size>0&&f){const G=`picker_char:${f}`,ot=_.has(G),ct=pt(L.filter(rt=>c.has(rt.avatarId)),w);T.push(`
            <div class="st-pw-folder-section" data-section-id="${y(G)}">
              <div class="st-pw-folder-header">
                <div class="st-pw-folder-title-wrap st-pw-picker-folder-toggle" data-section-id="${y(G)}">
                  <i class="fa-solid fa-chevron-${ot?"right":"down"} st-pw-folder-arrow"></i>
                  <i class="fa-solid fa-user-tag st-pw-folder-icon"></i>
                  <span class="st-pw-folder-name">${q(f)}（当前角色绑定）</span>
                  <span class="st-pw-folder-count">${ct.length}</span>
                </div>
              </div>
              ${ot?"":`<div class="st-pw-folder-body">${ct.map(z).join("")}</div>`}
            </div>
          `)}for(const G of M)if(G.kind==="leaf"){const ot=G.group,ct=_.has(ot.id),rt=pt(ot.members,w);if(rt.length===0)continue;T.push(`
              <div class="st-pw-folder-section" data-section-id="${y(ot.id)}">
                <div class="st-pw-folder-header">
                  <div class="st-pw-folder-title-wrap st-pw-picker-folder-toggle" data-section-id="${y(ot.id)}">
                    <i class="fa-solid fa-chevron-${ct?"right":"down"} st-pw-folder-arrow"></i>
                    <i class="fa-${ot.isSameNameGroup?"solid fa-user-group":"regular fa-folder"} st-pw-folder-icon"></i>
                    <span class="st-pw-folder-name">${q(ot.name)}</span>
                    <span class="st-pw-folder-count">${rt.length}</span>
                    ${ot.isSameNameGroup?'<span class="st-pw-tiny-tag st-pw-samename-tag">同名</span>':""}
                  </div>
                </div>
                ${ct?"":`<div class="st-pw-folder-body">${rt.map(z).join("")}</div>`}
              </div>
            `)}else{if(G.uniqueCount===0)continue;const ot=_.has(G.sectionId),ct=G.directGroup?pt(G.directGroup.members,w):[],rt=G.children.map(dt=>{const vt=pt(dt.group.members,w);if(vt.length===0)return"";const Gt=_.has(dt.group.id);return`
                  <div class="st-pw-folder-section st-pw-subfolder-section" data-section-id="${y(dt.group.id)}">
                    <div class="st-pw-folder-header">
                      <div class="st-pw-folder-title-wrap st-pw-picker-folder-toggle" data-section-id="${y(dt.group.id)}">
                        <i class="fa-solid fa-chevron-${Gt?"right":"down"} st-pw-folder-arrow"></i>
                        <i class="fa-solid fa-folder-tree st-pw-folder-icon"></i>
                        <span class="st-pw-folder-name">${q(dt.childName)}</span>
                        <span class="st-pw-folder-count">${vt.length}</span>
                      </div>
                    </div>
                    ${Gt?"":`<div class="st-pw-folder-body">${vt.map(z).join("")}</div>`}
                  </div>
                `}).filter(Boolean).join("");T.push(`
              <div class="st-pw-folder-section st-pw-parent-folder-section" data-section-id="${y(G.sectionId)}">
                <div class="st-pw-folder-header st-pw-parent-folder-header">
                  <div class="st-pw-folder-title-wrap st-pw-picker-folder-toggle" data-section-id="${y(G.sectionId)}">
                    <i class="fa-solid fa-chevron-${ot?"right":"down"} st-pw-folder-arrow"></i>
                    <i class="fa-solid fa-folder${ot?"":"-open"} st-pw-folder-icon"></i>
                    <span class="st-pw-folder-name">${q(G.parentName)}</span>
                    <span class="st-pw-folder-count">${G.uniqueCount}</span>
                    <span class="st-pw-tiny-tag">${G.children.length}子组</span>
                  </div>
                </div>
                ${ot?"":`
                      ${ct.length?`<div class="st-pw-folder-body">${ct.map(z).join("")}</div>`:""}
                      <div class="st-pw-subfolders-wrap">${rt}</div>
                    `}
              </div>
            `)}const H=new Set(m.flatMap(G=>G.members.map(ot=>ot.avatarId))),J=pt(L.filter(G=>!H.has(G.avatarId)&&!c.has(G.avatarId)),w);if(J.length>0){const G=_.has("picker_ungrouped");T.push(`
            <div class="st-pw-folder-section" data-section-id="picker_ungrouped">
              <div class="st-pw-folder-header">
                <div class="st-pw-folder-title-wrap st-pw-picker-folder-toggle" data-section-id="picker_ungrouped">
                  <i class="fa-solid fa-chevron-${G?"right":"down"} st-pw-folder-arrow"></i>
                  <span class="st-pw-folder-name st-pw-muted">其他未分组</span>
                  <span class="st-pw-folder-count">${J.length}</span>
                </div>
              </div>
              ${G?"":`<div class="st-pw-folder-body">${J.map(z).join("")}</div>`}
            </div>
          `)}D=T.length?T.join(""):'<div class="st-pw-empty-state">暂无人设</div>'}else{const T=pt(L.filter(H=>wt(H,P)),w);D=T.length?`<div class="st-pw-flat-list-body">${T.map(z).join("")}</div>`:'<div class="st-pw-empty-state">无匹配人设</div>'}if(t.innerHTML=`
      <div class="st-pw-picker-wrap ${l?"is-compact-embed":""}">
        ${l?"":`
              <div class="st-pw-picker-header">
                <div class="st-pw-picker-title-group">
                  ${s?.avatarUrl?`<img class="st-pw-picker-char-avatar" src="${y(s.avatarUrl)}" alt="" onerror="this.style.display='none'" />`:'<i class="fa-solid fa-masks-theater st-pw-picker-icon"></i>'}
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
          <input type="text" class="text_pole st-pw-picker-search st-pw-themed-search" placeholder="搜索 User、分组、标签、世界书…" value="${y(k)}" autocomplete="off" />
          <select class="text_pole st-pw-sort-select st-pw-picker-sort" title="排序方式">
            <option value="default" ${w==="default"?"selected":""}>排序：默认</option>
            <option value="recent" ${w==="recent"?"selected":""}>排序：最近使用</option>
            <option value="duration" ${w==="duration"?"selected":""}>排序：聊天时长</option>
            <option value="chats" ${w==="chats"?"selected":""}>排序：聊天档数</option>
            <option value="fav" ${w==="fav"?"selected":""}>排序：收藏优先</option>
            <option value="name" ${w==="name"?"selected":""}>排序：名称 A-Z</option>
          </select>
          <div class="st-pw-view-seg" role="group" aria-label="视图切换">
            <button type="button" class="st-pw-view-seg-btn ${C==="standard"?"active":""}" data-view-mode="standard" title="标准双行视图"><i class="fa-solid fa-bars"></i></button>
            <button type="button" class="st-pw-view-seg-btn ${C==="compact"?"active":""}" data-view-mode="compact" title="紧凑单行视图"><i class="fa-solid fa-grip-lines"></i></button>
            <button type="button" class="st-pw-view-seg-btn ${C==="grid"?"active":""}" data-view-mode="grid" title="头像宫格视图"><i class="fa-solid fa-border-all"></i></button>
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
          ${j>0?`<button type="button" class="st-pw-filter-pill ${S==="fav"?"active":""}" data-picker-tab="fav">收藏 (${j})</button>`:""}
          ${M.length<=3&&m.length<=4?M.map(T=>T.kind==="parent"?`
                        <button type="button" class="st-pw-filter-pill ${S===T.sectionId?"active":""}" data-picker-tab="${y(T.sectionId)}">
                          <i class="fa-solid fa-folder-open"></i> ${q(T.parentName)} (${T.uniqueCount})
                        </button>
                      `:`
                        <button type="button" class="st-pw-filter-pill ${S===T.group.id?"active":""}" data-picker-tab="${y(T.group.id)}">
                          ${q(T.group.name)} (${T.group.members.length})
                        </button>
                      `).join(""):`
                <select class="text_pole st-pw-char-filter-select st-pw-picker-group-select ${S.startsWith("group:")||S.startsWith("gparent:")?"is-active-select":""}">
                  <option value="all">按分组筛选 (${m.length})…</option>
                  ${M.map(T=>{if(T.kind==="leaf")return`<option value="${y(T.group.id)}" ${S===T.group.id?"selected":""}>📁 ${q(T.group.name)} (${T.group.members.length})</option>`;const H=`<option value="${y(T.sectionId)}" ${S===T.sectionId?"selected":""}>📁 ${q(T.parentName)} · 全部 (${T.uniqueCount})</option>`,J=T.children.map(G=>`<option value="${y(G.group.id)}" ${S===G.group.id?"selected":""}>　├ 📂 ${q(G.childName)} (${G.group.members.length})</option>`).join("");return H+J}).join("")}
                </select>
              `}
        </div>

        <div class="st-pw-persona-list st-pw-picker-list is-view-${y(C)}">
          ${D}
        </div>

        <div class="st-pw-picker-footer">
          <div class="st-pw-picker-footer-left">
            ${f?`
                  <label class="st-pw-picker-bind-chk" title="勾选后，若从「全部」或其他分组选用了尚未绑定此角色的 User，会自动将其加入「${y(f)}」的角色组">
                    <input type="checkbox" class="st-pw-picker-auto-bind" ${$?"checked":""} />
                    <span>顺便绑到「${q(f)}」</span>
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
    `,qt(t),Z){const T=t.querySelector(".st-pw-picker-search");T&&(T.focus({preventScroll:!0}),typeof X=="number"&&T.setSelectionRange(X,X))}const et=t.querySelector(".st-pw-picker-list");et&&R>0&&(et.scrollTop=R);const gt=t.querySelector(".st-pw-picker-search");gt?.addEventListener("keydown",T=>{T.key==="Enter"&&(T.preventDefault(),T.stopPropagation())});let at=!1;gt?.addEventListener("compositionstart",()=>{at=!0}),gt?.addEventListener("compositionend",T=>{at=!1,k=T.target.value,E()}),gt?.addEventListener("input",T=>{k=T.target.value,!(at||T.isComposing)&&E()}),t.querySelector(".st-pw-picker-sort")?.addEventListener("change",T=>{A.sortBy=T.target.value||"default",T.target.blur?.(),O(),F(),E()}),t.querySelectorAll(".st-pw-view-seg-btn[data-view-mode]").forEach(T=>{T.addEventListener("click",H=>{H.stopPropagation(),A.viewMode=T.getAttribute("data-view-mode")||"standard",O(),F(),E()})}),t.querySelectorAll("[data-picker-tab]").forEach(T=>{T.addEventListener("click",H=>{H.stopPropagation(),S=T.getAttribute("data-picker-tab")||"all",E()})}),t.querySelector(".st-pw-picker-group-select")?.addEventListener("change",T=>{S=T.target.value||"all",T.target.blur?.(),E()}),t.querySelectorAll(".st-pw-picker-folder-toggle").forEach(T=>{T.addEventListener("click",H=>{H.stopPropagation();const J=T.getAttribute("data-section-id");J&&(_.has(J)?_.delete(J):_.add(J),E())})}),t.querySelector(".st-pw-picker-auto-bind")?.addEventListener("change",T=>{$=!!T.target.checked}),t.querySelectorAll(".st-pw-fav-btn").forEach(T=>{T.addEventListener("click",H=>{H.stopPropagation();const J=T.getAttribute("data-avatar-id");if(!J)return;const G=lt(J);G.favorite=!G.favorite,O(),F(),E()})}),t.querySelectorAll(".st-pw-picker-unlink-one").forEach(T=>{T.addEventListener("click",async H=>{H.stopPropagation();const J=T.getAttribute("data-avatar-id");!J||!f||(await Zt(J,f),E())})}),t.querySelectorAll(".st-pw-picker-preset-pill").forEach(T=>{T.addEventListener("click",async H=>{H.stopPropagation();const J=T.getAttribute("data-avatar-id"),G=T.getAttribute("data-preset-id")||"";J&&await u?.({avatarId:J,presetId:G,autoBind:$})})}),t.querySelectorAll(".st-pw-picker-card").forEach(T=>{T.addEventListener("click",async H=>{if(H.target.closest(".st-pw-fav-btn")||H.target.closest(".st-pw-picker-unlink-one")||H.target.closest(".st-pw-picker-preset-pill"))return;H.stopPropagation();const J=T.getAttribute("data-avatar-id");J&&await u?.({avatarId:J,presetId:"",autoBind:$})})}),t.querySelector(".st-pw-picker-keep-btn")?.addEventListener("click",T=>{T.stopPropagation(),p?.()}),t.querySelector(".st-pw-picker-remove-all-btn")?.addEventListener("click",T=>{T.stopPropagation(),h?.()}),t.querySelector(".st-pw-picker-open-wardrobe-btn")?.addEventListener("click",T=>{T.stopPropagation(),g?.()})}E()}async function ve({avatarId:t,presetId:e="",autoBind:a=!1,charName:s="",lockToChatIfEnabled:o=!0}={}){if(t){if(await yt(),a&&s&&await Pt(t,s,{skipRefresh:!0}),await be(t,{allowChatAutoLock:o}),e){const n=st().find(i=>i.avatarId===t);n&&await Ie(n,e)}if(o)try{const n=Y();typeof r.hostPersonasModule?.lockPersona=="function"?await r.hostPersonasModule.lockPersona("chat"):typeof r.hostPersonasModule?.setPersonaLockState=="function"?await r.hostPersonasModule.setPersonaLockState(!0,"chat"):n.chatMetadata&&typeof n.chatMetadata=="object"&&(n.chatMetadata.persona=t,n.saveMetadataDebounced?.()),n.chatMetadata&&typeof n.chatMetadata=="object"&&!n.chatMetadata.persona&&(n.chatMetadata.persona=t,n.saveMetadataDebounced?.())}catch{}F(),B()}}function ye(t){let e=null,a,s=!1;try{e=Y().powerUserSettings||globalThis.power_user,e&&e.default_persona&&(a=e.default_persona,s=!0,e.default_persona=null)}catch{}const o=()=>{s&&e&&!e.default_persona&&(e.default_persona=a)};try{const i=(Y()?.Popup||r.hostPopupModule?.Popup)?.util?.popups?.find(l=>l?.dlg===t);if(i&&typeof i.complete=="function"){Promise.resolve(i.complete(null)).finally(()=>{setTimeout(o,35)});return}}catch{}const n=t.querySelector(".popup-button-ok");if(n)n.click();else try{t.close?.()}catch{}setTimeout(o,35)}function ar(t){if(!(t instanceof HTMLElement)||t.dataset.stPwTaken==="1"||!Q().takeoverChatPersonaSelector)return;const e=t.querySelector(".popup-content"),a=e?.querySelector(".persona-list.avatars_inline");if(!e||!a)return;t.dataset.stPwTaken="1";const s=new Map,o=new Set;if(a.querySelectorAll('.avatar[data-type="persona"][data-pid]').forEach(p=>{const h=String(p.getAttribute("data-pid")||"").trim();h&&(s.set(h,p),p.classList.contains("is_active")&&o.add(h))}),r.pendingNewChatPersonaChoice&&r.pendingNewChatPersonaChoice.confirmed&&r.pendingNewChatPersonaChoice.suppressPopupUntil>Date.now()){const p=r.pendingNewChatPersonaChoice;p.consumedByPopup=!0,r.pendingNewChatPersonaChoice=null,t.style.display="none",t.style.opacity="0",t.style.pointerEvents="none",setTimeout(async()=>{p.autoBind&&p.charName&&await Pt(p.avatarId,p.charName,{skipRefresh:!0});const h=s.get(p.avatarId);h?(h.click(),setTimeout(async()=>{if(lt(p.avatarId).lastUsedAt=Date.now(),p.presetId&&!p.appliedFallback){const g=st().find(A=>A.avatarId===p.avatarId);g&&await Ie(g,p.presetId)}O(),B()},50)):(ye(t),p.appliedFallback||setTimeout(async()=>{await ve({avatarId:p.avatarId,presetId:p.presetId,autoBind:!1,charName:p.charName,lockToChatIfEnabled:!0})},40))},0);return}const n=At(),i=t.querySelector('.popup-controls .popup-button-custom[data-result="2"]'),l=e.querySelector("h3")?.textContent?.trim()||"";t.classList.add("st-pw-chat-picker-dialog"),Array.from(e.children).forEach(p=>{p instanceof HTMLElement&&(p.style.display="none")});const d=document.createElement("div");d.className="st-pw-chat-picker-host",d.addEventListener("mousedown",p=>p.stopPropagation()),d.addEventListener("touchstart",p=>p.stopPropagation(),{passive:!0}),e.appendChild(d);const u=n?.name?`为「${n.name}」选择聊天 User`:l||"选择聊天 User 人设";da(d,{title:u,subtitle:s.size>0?`已关联 ${s.size} 套人设，也可切到全部分组任选`:"",currentChar:n,connectedIds:[...s.keys()],highlightedIds:o,hasRemoveAllBtn:!!i,onSelect:async({avatarId:p,presetId:h,autoBind:g})=>{g&&n?.name&&await Pt(p,n.name,{skipRefresh:!0});const A=s.get(p);A?(A.click(),setTimeout(async()=>{try{if(lt(p).lastUsedAt=Date.now(),h){const f=st().find(k=>k.avatarId===p);f&&await Ie(f,h)}O(),B()}catch{}},60)):(ye(t),setTimeout(async()=>{await ve({avatarId:p,presetId:h,autoBind:!1,charName:n?.name||"",lockToChatIfEnabled:!0})},40))},onKeepCurrent:()=>{ye(t)},onRemoveAll:async()=>{if(n?.name){const p=n.name.toLowerCase();for(const h of st())h.meta.boundCharacters.some(g=>g.toLowerCase()===p)&&(h.meta.boundCharacters=h.meta.boundCharacters.filter(g=>g.toLowerCase()!==p));O(),F()}i?i.click():ye(t),setTimeout(()=>B(),50)},onOpenWardrobe:()=>{ye(t),setTimeout(()=>te(),40)}})}function sr(t){if(!(t instanceof HTMLElement)||t.dataset.stPwNewChatEnhanced==="1"||!Q().takeoverChatPersonaSelector)return;const e=t.querySelector("#del_chat_checkbox"),a=t.querySelector(".popup-content");if(!e||!a)return;t.dataset.stPwNewChatEnhanced="1",r.pendingNewChatPersonaChoice=null;const s=At();let o=!1,n="",i="",l=!1;const d=document.createElement("div");d.className="st-pw-newchat-inline-box",d.addEventListener("mousedown",p=>p.stopPropagation()),d.addEventListener("touchstart",p=>p.stopPropagation(),{passive:!0}),a.appendChild(d),t.querySelector(".popup-button-ok")?.addEventListener("click",()=>{n&&(r.pendingNewChatPersonaChoice={avatarId:n,presetId:i,autoBind:l,charName:s?.name||"",confirmed:!0,consumedByPopup:!1,appliedFallback:!1,suppressPopupUntil:Date.now()+5e3})},!0),t.querySelector(".popup-button-cancel")?.addEventListener("click",()=>{r.pendingNewChatPersonaChoice=null}),t.addEventListener("cancel",()=>{r.pendingNewChatPersonaChoice=null});function u(){const p=st(),h=p.find(k=>k.isActive)||p[0]||null,g=n&&p.find(k=>k.avatarId===n)||h,A=i&&g?(g.meta?.presets||[]).find(k=>k.id===i):null,f=s?.name?p.filter(k=>k.meta.boundCharacters.some($=>$.toLowerCase()===s.name.toLowerCase())).length:0;if(t.classList.toggle("st-pw-newchat-expanded-dialog",o),d.innerHTML=`
      <div class="st-pw-newchat-bar ${n?"has-explicit-choice":""}">
        <div class="st-pw-newchat-cur">
          ${g?`<img class="st-pw-newchat-avatar b-loaded loaded" src="${y(g.avatarUrl)}" data-avatar-id="${y(g.avatarId)}" data-fallback-src="${y(Ct(g.avatarId))}" alt="" />`:""}
          <div class="st-pw-newchat-info">
            <div class="st-pw-newchat-label">
              ${n?"已选新档 User：":"新聊天 User："}<strong>${q(g?.name||"默认")}</strong>
              ${A?`<span class="st-pw-tiny-tag">⚡ ${q(A.name)}</span>`:""}
            </div>
            <div class="st-pw-newchat-sub">
              ${!n&&f>=2?`该角色绑有 ${f} 套人设（点确定后将弹出人设选择，也可在此提前选定）`:g?.lorebook?`主世界书：${q(g.lorebook)}`:"可点右侧按分组切换新档人设"}
            </div>
          </div>
        </div>
        <button type="button" class="menu_button st-pw-mini-btn st-pw-newchat-toggle-btn">
          <i class="fa-solid fa-id-card-clip"></i> ${o?"收起列表 ▴":"按分组选人设 ▾"}
        </button>
      </div>
      ${o?'<div class="st-pw-newchat-picker-mount"></div>':""}
    `,qt(d),d.querySelector(".st-pw-newchat-toggle-btn")?.addEventListener("click",k=>{k.stopPropagation(),o=!o,u()}),o){const k=d.querySelector(".st-pw-newchat-picker-mount");da(k,{currentChar:s,selectedAvatarId:n||h?.avatarId||"",compactEmbed:!0,onSelect:async({avatarId:$,presetId:_,autoBind:v})=>{n=$,i=_||"",l=!!v,o=!1,u()}})}}u()}function rr(t,e=[]){let a=document.querySelector("#st_pw_chat_picker_modal");a||(a=document.createElement("div"),a.id="st_pw_chat_picker_modal",a.className="st-pw-modal-backdrop",document.body.appendChild(a)),qe(a),zt(a),a.classList.remove("st-pw-hidden"),a.innerHTML=`
    <div class="st-pw-wb-dialog st-pw-standalone-picker-dialog" role="dialog" aria-modal="true">
      <div class="st-pw-chat-picker-host"></div>
    </div>
  `;const s=a.querySelector(".st-pw-chat-picker-host");da(s,{title:t?.name?`为「${t.name}」选择本次聊天 User`:"选择聊天 User 人设",subtitle:e.length>0?`检测到 ${e.length} 套关联人设`:"",currentChar:t,connectedIds:e.map(o=>o.avatarId),onSelect:async({avatarId:o,presetId:n,autoBind:i})=>{a.classList.add("st-pw-hidden"),await ve({avatarId:o,presetId:n,autoBind:i,charName:t?.name||"",lockToChatIfEnabled:!0})},onKeepCurrent:()=>{a.classList.add("st-pw-hidden")},onOpenWardrobe:()=>{a.classList.add("st-pw-hidden"),te()}})}function ss(t){t instanceof HTMLElement&&t.matches?.("dialog.popup")&&(t.querySelector(".persona-list.avatars_inline")?ar(t):t.querySelector("#del_chat_checkbox")&&sr(t))}function or(){if(r.popupObserver||typeof MutationObserver!="function"||!document.body)return;try{document.querySelectorAll("dialog.popup").forEach(e=>ss(e))}catch{}const t=new MutationObserver(e=>{for(const a of e)for(const s of a.addedNodes||[])s instanceof HTMLElement&&ss(s)});try{t.observe(document.body,{childList:!0}),r.popupObserver=t,r.disposers.push(()=>{t.disconnect(),r.popupObserver=null})}catch{}}function nr(){Bt(),B();const t=Q();if(r.pendingNewChatPersonaChoice&&r.pendingNewChatPersonaChoice.confirmed&&r.pendingNewChatPersonaChoice.suppressPopupUntil>Date.now()){const e=r.pendingNewChatPersonaChoice;setTimeout(async()=>{e.consumedByPopup||e.appliedFallback||(e.appliedFallback=!0,await ve({avatarId:e.avatarId,presetId:e.presetId,autoBind:e.autoBind,charName:e.charName,lockToChatIfEnabled:!0}))},320);return}try{const e=At();if(!e?.name)return;const a=st().filter(s=>s.meta.boundCharacters.some(o=>o.toLowerCase()===e.name.toLowerCase()));if(typeof r.hostPersonasModule?.setCharacterDedicatedPersonaEntries=="function"&&a.length>=1){const s=Y();if(a.length>=2&&e.avatar){const l=(s.characters||[]).find(d=>d?.avatar===e.avatar);l&&me(l).length>0&&r.hostPersonasModule.setCharacterDedicatedPersonaEntries(e.avatar,[],{restoreRemovedToGlobal:!0}).catch(()=>{})}const o=(Array.isArray(s.chat)?s.chat:[]).some(l=>l?.is_user),n=!!s.chatMetadata?.persona,i=`${e.avatar||e.name}::${s.chatId||""}`;if(!o&&!n&&r.lastLukerPromptedChatKey!==i){if(a.length>=2&&t.takeoverChatPersonaSelector){r.lastLukerPromptedChatKey=i,setTimeout(()=>{document.querySelector("dialog.st-pw-chat-picker-dialog[open]")||rr(e,a)},90);return}if(a.length===1&&t.autoSwitchOnCharacterChat){r.lastLukerPromptedChatKey=i,setTimeout(()=>{ve({avatarId:a[0].avatarId,charName:e.name,lockToChatIfEnabled:!0})},90);return}}}if(!t.autoSwitchOnCharacterChat)return;if(a.length>0&&!a.some(s=>s.isActive)){const s=a.map(o=>o.name).join(" / ");globalThis.toastr?.info?.(`当前角色「${e.name}」组内有 ${a.length} 套人设：${s}`)}}catch{}}function ir(){try{const t=Y(),{SlashCommandParser:e,SlashCommand:a,SlashCommandArgument:s,ARGUMENT_TYPE:o}=t;if(!e?.addCommandObject||!a?.fromProps||e.commands?.pwardrobe)return;e.addCommandObject(a.fromProps({name:"pwardrobe",aliases:["userwardrobe"],callback:async(n,i)=>{const l=String(i??"").trim();if(!l)return te(),"";const d=st().find(u=>u.name.toLowerCase()===l.toLowerCase()||u.avatarId.toLowerCase()===l.toLowerCase());return d?(await be(d.avatarId),d.name):(te(),"")},unnamedArgumentList:s?.fromProps?[s.fromProps({description:"User 名字（留空打开管理面板）",typeList:o?.STRING?[o.STRING]:["string"],isRequired:!1})]:[],helpString:"<div>打开 User 人设管理，或直接按名字切换当前 User。</div>"}))}catch(t){console.warn(`[${tt}] 注册斜杠命令跳过:`,t)}}async function rs(t){const e=String(t||"").trim();if(!e)return;const a=[`User Avatars/${encodeURIComponent(e)}`];try{const s=Y();typeof s.getThumbnailUrl=="function"&&!r.personaThumbnailUnsupported&&a.push(s.getThumbnailUrl("persona",e))}catch{}await Promise.all(a.map(s=>fetch(s,{cache:"reload"}).catch(()=>{})))}function lr(){const t="__TAURITAVERN_HANDLE_BACK__";if(globalThis[t]?._stPwWrapped||!We()&&typeof globalThis[t]!="function")return;const e=typeof globalThis[t]=="function"?globalThis[t]:null,a=()=>ka()?e?!!e():!1:Ba()?!0:e?!!e():!1;a._stPwWrapped=!0,a._stPwPrev=e,globalThis[t]=a,r.disposers.push(()=>{globalThis[t]===a&&(e?globalThis[t]=e:delete globalThis[t])})}async function os(){try{const t=Y(),e=typeof t.getRequestHeaders=="function"?t.getRequestHeaders():{},a=await fetch("/api/extensions/discover",{method:"GET",headers:e});if(!a.ok)return{found:!1,isGlobal:!1};const s=await a.json();if(!Array.isArray(s))return{found:!1,isGlobal:!1};const o=s.find(n=>n?.name===$a||String(n?.name||"").endsWith(`/${tt}`));return{found:!!o,isGlobal:o?.type==="global"}}catch{return{found:!1,isGlobal:!1}}}async function cr({manual:t=!1}={}){if(r.isCheckingUpdate||r.isUpdatingExtension)return!1;if(!t){if(!Q().autoCheckUpdate)return!1;try{globalThis.sessionStorage?.getItem(ne)==="1"&&(r.updateAvailable=!0,F(),B());const s=Number(globalThis.sessionStorage?.getItem(Oe)||0);if(s>0&&Date.now()-s<_s)return r.updateAvailable}catch{}}r.isCheckingUpdate=!0,t&&(F(),B());const e=typeof AbortController<"u"?new AbortController:null,a=e?setTimeout(()=>e.abort(),12e3):null;try{const s=await os();r.updateScopeGlobal=s.isGlobal;const o=Y(),n=typeof o.getRequestHeaders=="function"?o.getRequestHeaders():{"Content-Type":"application/json"},i=await fetch("/api/extensions/version",{method:"POST",headers:n,body:JSON.stringify({extensionName:tt,global:s.isGlobal}),...e?{signal:e.signal}:{}});if(!i.ok)return t&&globalThis.toastr?.warning?.("无法连接更新检查接口，请确认酒馆网络通畅或在扩展管理中查看"),!1;const l=await i.json();try{globalThis.sessionStorage?.setItem(Oe,String(Date.now()))}catch{}if(!l?.remoteUrl){r.updateAvailable=!1;try{globalThis.sessionStorage?.removeItem(ne)}catch{}return t&&globalThis.toastr?.info?.("当前为本地文件夹拷贝安装（未绑定 Git 仓库），如需在线一键更新建议通过仓库链接安装"),!1}if(l.isUpToDate===!1){r.updateAvailable=!0,t&&(r.updateDismissedThisSession=!1);try{globalThis.sessionStorage?.setItem(ne,"1")}catch{}return(t||!r.hasShownAutoUpdateToast)&&(r.hasShownAutoUpdateToast=!0,globalThis.toastr?.info?.("检测到新版本可更新！打开人设栏点顶部「一键更新」即可直接升级。","User 人设管理 · 发现新版本 ✨",{timeOut:8500,onclick:()=>{te()}})),!0}r.updateAvailable=!1;try{globalThis.sessionStorage?.removeItem(ne)}catch{}if(t){const d=l.currentCommitHash?` · ${String(l.currentCommitHash).slice(0,7)}`:"";globalThis.toastr?.success?.(`当前已是最新版本 (v${$s}${d})`)}return!1}catch{return t&&globalThis.toastr?.warning?.("检查更新超时，请稍后再试或前往扩展管理手动更新"),!1}finally{a&&clearTimeout(a),r.isCheckingUpdate=!1,F(),B()}}async function dr(){if(r.isUpdatingExtension)return!1;r.isUpdatingExtension=!0,F(),B();try{const t=await os(),e=Y(),a=typeof e.getRequestHeaders=="function"?e.getRequestHeaders():{"Content-Type":"application/json"},s=await fetch("/api/extensions/update",{method:"POST",headers:a,body:JSON.stringify({extensionName:tt,global:t.isGlobal})});if(!s.ok){const o=await s.text().catch(()=>"");return globalThis.toastr?.error?.(`自动更新未完成：${o||s.statusText}（可前往酒馆扩展管理中手动更新）`),!1}r.updateAvailable=!1,r.updateDismissedThisSession=!1;try{globalThis.sessionStorage?.removeItem(ne),globalThis.sessionStorage?.setItem(Oe,String(Date.now()))}catch{}return await Promise.all(["index.js","style.css","manifest.json"].map(o=>fetch(`/scripts/extensions/${$a}/${o}`,{cache:"reload"}).catch(()=>{}))),r.isUpdatingExtension=!1,F(),B(),await St("更新已完成 ✨","User 人设管理已拉取最新版本并刷新缓存！现在立即重新加载页面使新功能生效吗？")?(O(),location.reload()):globalThis.toastr?.success?.("更新已完成，下次刷新页面后生效"),!0}catch(t){return globalThis.toastr?.error?.(`更新失败：${t?.message||t}`),!1}finally{r.isUpdatingExtension&&(r.isUpdatingExtension=!1,F(),B())}}async function ns(){if(r.initialized)return;r.initialized=!0,Ca(),await Sa(),await yt(),await ft(),Q(),pe(),ue(),ir(),Ms(),or(),Bt(),B(),de(450),r.updateCheckTimerId&&clearTimeout(r.updateCheckTimerId),r.updateCheckTimerId=setTimeout(()=>{r.updateCheckTimerId=null},3200);const t=i=>{if(r.lastUserInteractionAt=Date.now(),i.key==="Escape"){if(ka())return;Ba()&&i.stopPropagation()}};document.addEventListener("keydown",t),r.disposers.push(()=>document.removeEventListener("keydown",t));const e=()=>{r.lastUserInteractionAt=Date.now()};document.addEventListener("mousedown",e,{passive:!0}),document.addEventListener("touchstart",e,{passive:!0}),r.disposers.push(()=>{document.removeEventListener("mousedown",e),document.removeEventListener("touchstart",e)});const a=setInterval(()=>{try{if(document.hidden||Date.now()-r.lastUserInteractionAt>12e4)return;const i=Y(),l=ht();if(!l)return;let d="",u="";if(i.groupId){const g=(Array.isArray(i.groups)?i.groups:[]).find(A=>String(A?.id)===String(i.groupId));if(!g)return;d=String(g.avatar_url||`group:${g.id}`).trim(),u=String(g.chat_id||i.chatId||(typeof i.getCurrentChatId=="function"?i.getCurrentChatId():"")||"active_group_chat").replace(/\.jsonl$/i,"").trim()}else{const g=i.characterId;if(g==null||Number(g)<0)return;const A=i.characters?.[g];if(!A?.avatar)return;d=String(A.avatar).trim(),u=String(A.chat||i.chatId||(typeof i.getCurrentChatId=="function"?i.getCurrentChatId():"")||"active_chat").replace(/\.jsonl$/i,"").trim()}if(!d||!u)return;const p=lt(l),h=`${d}::${u}`;p.usageStats.chats[h]?(p.usageStats.chats[h].durationMs=(Number(p.usageStats.chats[h].durationMs)||0)+15e3,p.usageStats.chats[h].lastActive=Date.now()):p.usageStats.extraLiveMs=(Number(p.usageStats.extraLiveMs)||0)+15e3,r.lastUsageDirty=!0}catch{}},15e3);r.disposers.push(()=>clearInterval(a));const s=()=>{document.hidden&&r.lastUsageDirty&&(r.lastUsageDirty=!1,O())};document.addEventListener("visibilitychange",s),r.disposers.push(()=>document.removeEventListener("visibilitychange",s));const o=i=>{const l=i.target;if(!(l instanceof HTMLInputElement)||l.id!=="avatar_upload_file"||!l.files||l.files.length===0)return;const d=document.querySelector("#avatar_upload_overwrite")?.value?.trim()||ht();for(const u of[700,2e3,4200])setTimeout(async()=>{const p=Date.now();d&&(r.avatarCacheBust.set(d,p),await rs(d));const h=ht();h&&(r.avatarCacheBust.set(h,p),h!==d&&await rs(h)),await ft(),F(),B()},u)};document.addEventListener("change",o,!0),r.disposers.push(()=>document.removeEventListener("change",o,!0));const n=document.querySelector("#persona-management-button > .drawer-toggle");if(n){const i=l=>{l?.target&&document.querySelector("#PersonaManagement")?.contains(l.target)||setTimeout(()=>{xt(),de(120)},30)};n.addEventListener("click",i),r.disposers.push(()=>n.removeEventListener("click",i))}try{const i=Y(),{eventSource:l}=i,d=i.eventTypes||i.event_types;if(l&&d){const u=(g,A)=>{g&&(l.on(g,A),r.disposers.push(()=>l.removeListener?.(g,A)))},p=async()=>{await Sa(),await yt(),lr(),await ft(),pe(),ue(),F(),Bt(),B(),de(350)},h=()=>{r.lastUserInteractionAt=Date.now(),r.lastUsageDirty&&(r.lastUsageDirty=!1,O()),Bt(),B()};u(d.APP_READY,p),u(d.SETTINGS_LOADED_AFTER,p),u(d.EXTENSION_SETTINGS_LOADED,p),u(d.CHAT_LOADED,()=>{Bt(),B(),de(300)}),u(d.CHAT_CHANGED,()=>{r.lastUsageDirty&&(r.lastUsageDirty=!1,O()),nr(),de(300)}),u(d.MESSAGE_SENT,h),u(d.MESSAGE_RECEIVED,h),u(d.GENERATION_ENDED,h),u(d.SETTINGS_UPDATED,B),u(d.WORLDINFO_UPDATED,()=>{r.worldbookCache.clear(),B()}),u(d.PERSONA_CHANGED,()=>{Bt(),B()}),u(d.PERSONA_CREATED,async()=>{await ft(),F(),B()}),u(d.PERSONA_UPDATED,()=>{F(),B()}),u(d.PERSONA_RENAMED,()=>{F(),B()}),u(d.PERSONA_DELETED,async()=>{await ft(),F(),B()})}}catch(i){console.warn(`[${tt}] 事件订阅警告:`,i)}}async function pr(){await ns()}async function ur(){for(r.updateCheckTimerId&&(clearTimeout(r.updateCheckTimerId),r.updateCheckTimerId=null),r.harvestTimerId&&(clearTimeout(r.harvestTimerId),r.harvestTimerId=null),r.autoStatsScanTimerId&&(clearTimeout(r.autoStatsScanTimerId),r.autoStatsScanTimerId=null),r.avatarCacheSaveTimer&&(clearTimeout(r.avatarCacheSaveTimer),r.avatarCacheSaveTimer=null);r.disposers.length;){const t=r.disposers.pop();try{t?.()}catch{}}ee(),As(),document.querySelector("#PersonaManagement")?.classList.remove("st-pw-harvesting-drawer"),Ae(document.querySelector("#PersonaManagement .persona_management_left_column")),document.querySelector("#st_pw_inline_left_panel")?.remove(),document.querySelector("#st_pw_group_member_modal")?.remove(),document.querySelector("#st_pw_chat_picker_modal")?.remove(),document.querySelector("#stm_pw_wardrobe_modal")?.remove(),document.querySelector("#st_pw_wb_inspector_modal")?.remove(),document.querySelector("#st_pw_preview_modal")?.remove(),document.querySelector("#st_pw_native_persona_helper")?.remove(),document.querySelector("#st_pw_topbar_btn")?.remove(),document.querySelector("#st_pw_wand_btn")?.remove(),document.querySelector("#st_persona_wardrobe_settings")?.remove(),document.querySelector("#st_pw_share_pack_file_input")?.remove(),r.worldbookCache.clear(),r.initialized=!1}async function mr(){r.worldbookCache.clear()}async function pa({backgroundHooks:t=!1}={}){r.initialized||(t?await ns():(Ca(),await yt(),await ft(),Q(),pe()))}async function hr(t,e={}){if(await pa({backgroundHooks:!1}),!t.isConnected)return;r.inlineOptions=e;const{initialAvatarId:a}=e;r.wardrobeDetailPage=!!a,a&&(r.savedModalDetailScrollTop=0,r.multiSelectMode=!1,r.multiSelectedIds.clear(),r.wardrobeDraft=null),r.wardrobeReorderParent=null,r.wardrobeListScrollers=[],r.wardrobeExpandedBlocks=new Set;const s=st(),o=ht();a?r.selectedAvatarId=a:(!r.selectedAvatarId||!s.some(i=>i.avatarId===r.selectedAvatarId))&&(r.selectedAvatarId=o||s[0]?.avatarId||null);let n=document.querySelector("#stm_pw_wardrobe_modal");n||(n=document.createElement("div"),n.id="stm_pw_wardrobe_modal"),n.className="st-pw-modal-backdrop stm-embedded-wardrobe",n.parentElement!==t&&(t.innerHTML="",t.appendChild(n)),zt(n),qt(n),n.classList.remove("st-pw-hidden"),F(),Lt({force:!0})}function br(){const t=r.wardrobeDraft;return!!(t&&(t.desc!==t.saved.desc||t.note!==t.saved.note))}function wr(){r.editorResizeObserver?.disconnect(),r.editorResizeObserver=null,r.inlineOptions=null,r.wardrobeListScrollers=[],r.wardrobeDraft=null;const t=document.querySelector("#stm_pw_wardrobe_modal");t&&t.classList.contains("stm-embedded-wardrobe")&&(t.wardrobePopoverCleanup?.(),t.wardrobeCharacterPickerCleanup?.(),t.classList.add("st-pw-hidden"),t.remove())}async function fr(t=null){await pa({backgroundHooks:!1}),r.inlineOptions=null;const e=document.querySelector("#stm_pw_wardrobe_modal");e&&e.classList.contains("stm-embedded-wardrobe")&&(e.classList.remove("stm-embedded-wardrobe"),document.body.appendChild(e)),Te(t)}async function gr(t,e,a,s){typeof globalThis.PersonaWardrobe_interceptGeneration=="function"&&await globalThis.PersonaWardrobe_interceptGeneration(t,e,a,s)}export{oa as clonePersonaVariant,pa as ensureBundledWardrobeInitialized,na as exportPersonaSharePack,br as hasInlineWardrobeDraft,Fa as importPersonaSharePackData,hr as mountInlineWardrobe,pr as onActivate,mr as onClean,ur as onDisable,fr as openStandaloneWardrobeModal,gr as runBundledWardrobeInterceptor,wr as unmountInlineWardrobe};
