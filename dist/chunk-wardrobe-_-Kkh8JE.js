import{cg as ma,ch as cs,ci as ds,cj as ps,ck as ba,cl as us,t as oe,cm as ha,cn as ms,co as bs}from"./chunk-index-BaxGL1Eh.js";function wa(t,e=[]){const a=new Set(t);return[...e.filter(s=>a.delete(s)),...a]}function hs(t,e,a,s,o=""){if(e===a)return t;const n=d=>d.split("/")[0];if(o){const d=t.filter(u=>u!==o&&n(u)===o);if(!d.includes(e)||!d.includes(a))return t;const b=d.filter(u=>u!==e);b.splice(b.indexOf(a)+Number(s),0,e);let p=0;return t.map(u=>u!==o&&n(u)===o?b[p++]:u)}const i=new Map;for(const d of t){const b=n(d);i.has(b)||i.set(b,[]),i.get(b).push(d)}if(!i.has(e)||!i.has(a))return t;const l=[...i.keys()].filter(d=>d!==e);return l.splice(l.indexOf(a)+Number(s),0,e),l.flatMap(d=>i.get(d))}function ws(t){const e=t.slice(0,4096).replace(/<!--[^]*?(?:-->|$)|<(script|style)\b[^>]*>[^]*?(?:<\/\1\s*>|$)/gi," ").replace(/<\/?[\p{L}_][^<>]*>/gu," ").replace(/!?\[([^\]\n]*)\]\([^()\n]*\)/g,"$1").replace(/^[\t ]*(?:#{1,6}|[-*>])\s+|\*\*|__|~~|`/gm,"").replace(/\s+/g," ").trim(),a=Array.from(e);return a.length>64?a.slice(0,64).join("")+"…":e}const Re=12*1024**2,fa=64*1024**2,fs=["image/png","image/jpeg","image/webp","image/gif"];function ga(t){const e=(a,s=0)=>a.every((o,n)=>t[s+n]===o);if(e([137,80,78,71,13,10,26,10]))return"image/png";if(e([255,216,255]))return"image/jpeg";if(e([71,73,70,56])&&(t[4]===55||t[4]===57)&&t[5]===97)return"image/gif";if(e([82,73,70,70])&&e([87,69,66,80],8))return"image/webp"}const va=t=>({name:typeof t.name=="string"&&t.name?t.name.slice(0,300):"头像",...t.original===!0?{original:!0}:{},...typeof t.sourceHash=="string"?{sourceHash:t.sourceHash.slice(0,512)}:{}}),ya=t=>({enabled:t.enabled===!0,interval:ds(typeof t.interval=="number"?t.interval:1),mode:t.mode==="random"?"random":"ordered"});function gs(t=fetch){const e=[],a=new Map;let s=0;return{assets:e,async add(o){if(!o.images.length)return;const n=[];for(const i of o.images){const l=ma(i.path);if(!l)throw new Error("轮换池中有无法读取的图片地址");let d=a.get(l);if(d===void 0){const b=await t(l,{mode:"same-origin",redirect:"error"});if(!b.ok)throw new Error(`读不到轮换图片「${i.name}」`);const p=await b.blob();if(p.size>Re)throw new Error(`轮换图片「${i.name}」超过 12 MB`);const u=new Uint8Array(await p.arrayBuffer()),h=ga(u);if(!h)throw new Error(`轮换图片「${i.name}」不是支持的图片格式`);if(s+=Math.ceil(u.length/3)*4,s>fa)throw new Error("轮换图片打包后超过 64 MB，请分批导出");d=e.push(`data:${h};base64,${cs(u)}`)-1,a.set(l,d)}n.push({asset:d,...va({...i})})}return{...ya(o),images:n}}}}function vs(t){if(typeof t!="string"||t.length>Re*4/3+80)return;const e=t.indexOf(","),a=fs.find(o=>t.slice(0,e)===`data:${o};base64`);if(!a)return;const s=t.slice(e+1);if(!(!s||s.length%4!==0||/[^A-Za-z0-9+/=]/.test(s)))try{const o=atob(s);if(o.length>Re)return;const n=Uint8Array.from(o,i=>i.charCodeAt(0));return ga(n)!==a?void 0:new File([n],"头像",{type:a})}catch{return}}function ys(t,e){const a=new Map;let s=0;async function o(n){const i=Array.isArray(t)?t[n]:null;if(typeof i!="string"||s+i.length>fa)return;s+=i.length;const l=vs(i);if(l)try{return ma((await e(l)).path)}catch{return}}return async n=>{if(!n||typeof n!="object")return{skipped:0};const i=n;if(!Array.isArray(i.images))return{skipped:0};const l=[];for(const b of i.images){if(!b||typeof b!="object"||!Number.isSafeInteger(b.asset)||b.asset<0)continue;a.has(b.asset)||a.set(b.asset,o(b.asset));const p=await a.get(b.asset);p&&l.push({path:p,...va(b)})}const d=i.images.length-l.length;return l.length?{rotation:{...ya(i),images:l},skipped:d}:{skipped:d}}}const tt="st-persona-wardrobe",$a="third-party/st-persona-wardrobe",$s="1.8.0",_s=900*1e3,Oe="st_pw_last_update_check_ts",ne="st_pw_update_available_cache",Ss=new Set(["现代都市","西幻奇幻","赛博科幻","古风仙侠","无限流/规则","古风","现代","西幻","科幻","无限流"]),_a=Object.freeze({enabled:!0,enhanceNativePersonaPanel:!0,takeoverChatPersonaSelector:!0,showTopbarButton:!1,showWandButton:!0,autoSwitchOnCharacterChat:!0,autoGroupSameName:!1,excludedAutoSameNames:[],autoCheckUpdate:!0,scanDepth:5,sortBy:"default",viewMode:"standard",collapsedSections:[],collapsedRightBlocks:[],groups:[],profiles:{},avatarUrlCache:{}}),De=6,r={initialized:!1,disposers:[],activeFilter:"all",collapsedSections:new Set,hydratedCollapsedFromSettings:!1,expandedBoundCharsForAvatar:new Set,popupObserver:null,pendingNewChatPersonaChoice:null,lastLukerPromptedChatKey:"",batchAssignTarget:null,searchQuery:"",selectedAvatarId:null,multiSelectMode:!1,multiSelectedIds:new Set,lastMultiClickedAvatarId:"",expandedTraitIdx:null,showStatsDetail:!1,isScanningHistory:!1,scanProgressText:"",wardrobeScanProgress:null,hasCompletedAutoStatsScan:!1,autoStatsScanTimerId:null,cachedHostCharacters:[],lastUserInteractionAt:Date.now(),useRawNativeLeftList:!1,diskAvatarSet:null,diskAvatarFetched:!1,personaThumbnailUnsupported:!1,avatarCacheBust:new Map,resolvedExternalAvatars:new Map,whitePlaceholderIds:new Set,isHarvestingAvatars:!1,hasCompletedFullHarvestThisSession:!1,harvestTimerId:null,avatarCacheSaveTimer:null,_probeCanvas:null,lastLeftRenderedHtml:"",lastRightRenderedHtml:"",lastModalRenderedHtml:"",inlineOptions:null,savedInlineListScrollTop:0,desktopSidebarWidth:0,editorResizeObserver:null,savedModalListScrollTop:0,savedModalDetailScrollTop:0,lastUsageDirty:!1,lastExcludedOrphanCount:0,lastMergedDuplicateCount:0,worldbookCache:new Map,lastPromptInjectedSummary:[],minimizedReturnPill:null,updateAvailable:!1,updateDismissedThisSession:!1,updateScopeGlobal:!1,isCheckingUpdate:!1,isUpdatingExtension:!1,updateCheckTimerId:null,hasShownAutoUpdateToast:!1,hostPersonasModule:null,hostWorldInfoModule:null,hostPopupModule:null};function We(){return!!(globalThis.__TAURITAVERN__||globalThis.__TAURITAVERN_MAIN_READY__||globalThis.__TAURI_RUNNING__||globalThis.__TAURI__)}async function Sa(){const t=globalThis.__TAURITAVERN__?.ready??globalThis.__TAURITAVERN_MAIN_READY__;if(t&&typeof t.then=="function")try{await Promise.race([t,new Promise(e=>setTimeout(e,8e3))])}catch(e){console.warn(`[${tt}] 等待 TauriTavern 就绪返回告警:`,e)}}function F(){r.lastLeftRenderedHtml="",r.lastRightRenderedHtml="",r.lastModalRenderedHtml=""}async function ft(){try{const t=Y(),e=typeof t.getRequestHeaders=="function"?{...t.getRequestHeaders({omitContentType:!0})}:{};delete e["Content-Type"],delete e["content-type"];const a=await fetch("/api/avatars/get",{method:"POST",headers:e});if(a.ok){const s=await a.json();if(Array.isArray(s))return r.diskAvatarSet=new Set(s.map(o=>String(o||"").trim()).filter(Boolean)),r.diskAvatarFetched=!0,r.diskAvatarSet}}catch(t){console.warn(`[${tt}] 读取 /api/avatars/get 跳过:`,t)}return r.diskAvatarSet}function Y(){const t=globalThis.SillyTavern?.getContext?.();if(!t)throw new Error(`[${tt}] SillyTavern.getContext() 不可用`);return t}async function yt(){if(!r.hostPersonasModule)try{r.hostPersonasModule=await import("/scripts/personas.js")}catch{try{r.hostPersonasModule=await import("/scripts/personas.js")}catch{}}if(!r.hostWorldInfoModule)try{r.hostWorldInfoModule=await import("/scripts/world-info.js")}catch{try{r.hostWorldInfoModule=await import("/scripts/world-info.js")}catch{}}if(!r.hostPopupModule)try{r.hostPopupModule=await import("/scripts/popup.js")}catch{try{r.hostPopupModule=await import("/scripts/popup.js")}catch{}}}function q(t){const e=globalThis.SillyTavern?.libs?.DOMPurify;return e?.sanitize?e.sanitize(String(t??"")):String(t??"").replaceAll("&","&amp;").replaceAll("<","&lt;").replaceAll(">","&gt;").replaceAll('"',"&quot;").replaceAll("'","&#39;")}function v(t){return String(t??"").replaceAll("&","&amp;").replaceAll('"',"&quot;").replaceAll("'","&#39;").replaceAll("<","&lt;").replaceAll(">","&gt;")}function ka(){if(document.querySelector("dialog[open]:not([closing])"))return!0;const t=document.querySelector("#dialogue_popup");return!!(t&&Ha(t))}async function ie(t,e="",{subtitle:a="",placeholder:s=""}={}){const o=v(t||""),n=a?v(a):null,i=String(e??"");try{const l=Y(),d=l.Popup||r.hostPopupModule?.Popup;if(typeof d?.show?.input=="function"){const u=await d.show.input(o,n,i,{placeholder:s,rows:1});return u==null?null:String(u)}const b=l.callGenericPopup||r.hostPopupModule?.callGenericPopup,p=l.POPUP_TYPE?.INPUT??r.hostPopupModule?.POPUP_TYPE?.INPUT??2;if(typeof b=="function"){const u=n?`<h3>${o}</h3><div>${n}</div>`:o,h=await b(u,p,i,{placeholder:s,rows:1});return h===!1||h===null||h===void 0?null:String(h)}}catch(l){console.warn(`[${tt}] Popup.show.input 降级:`,l)}return!We()&&typeof window.prompt=="function"?window.prompt(a?`${t}
${a}`:t,i):null}async function St(t,e=""){const a=v(t||""),s=e?v(e):null;try{const o=Y(),n=o.Popup||r.hostPopupModule?.Popup;if(typeof n?.show?.confirm=="function")return!!await n.show.confirm(a,s);const i=o.callGenericPopup||r.hostPopupModule?.callGenericPopup,l=o.POPUP_TYPE?.CONFIRM??r.hostPopupModule?.POPUP_TYPE?.CONFIRM??1;if(typeof i=="function"){const d=s?`<h3>${a}</h3><div>${s}</div>`:a;return!!await i(d,l)}}catch(o){console.warn(`[${tt}] Popup.show.confirm 降级:`,o)}return!We()&&typeof window.confirm=="function"?window.confirm(e?`${t}
${e}`:t):!1}function Q(){const t=Y();t.extensionSettings[tt]||(t.extensionSettings[tt]=structuredClone(_a));const e=t.extensionSettings[tt];for(const[a,s]of Object.entries(_a))(!Object.hasOwn(e,a)||e[a]===void 0)&&(e[a]=structuredClone(s));if(Array.isArray(e.groups)||(e.groups=[]),Array.isArray(e.excludedAutoSameNames)||(e.excludedAutoSameNames=[]),e.autoGroupSameName=!!e.autoGroupSameName,Array.isArray(e.collapsedSections)||(e.collapsedSections=[]),Array.isArray(e.collapsedRightBlocks)||(e.collapsedRightBlocks=[]),["default","recent","duration","chats","fav","name"].includes(e.sortBy)||(e.sortBy="default"),["standard","compact","grid"].includes(e.viewMode)||(e.viewMode="standard"),r.hydratedCollapsedFromSettings||(r.collapsedSections=new Set(e.collapsedSections.map(a=>String(a||"").trim()).filter(Boolean)),r.hydratedCollapsedFromSettings=!0),(!e.profiles||typeof e.profiles!="object")&&(e.profiles={}),!e.avatarUrlCache||typeof e.avatarUrlCache!="object")e.avatarUrlCache={};else for(const[a,s]of Object.entries(e.avatarUrlCache))ht(s)&&delete e.avatarUrlCache[a];if(!e._cleanedLegacyPresetGroups){const a=new Set(Object.values(e.profiles).flatMap(s=>Array.isArray(s?.groups)?s.groups:[s?.group]).map(s=>String(s||"").trim()).filter(Boolean));e.groups=e.groups.filter(s=>!Ss.has(s)||a.has(s)),e._cleanedLegacyPresetGroups=!0}return e._migratedHideRedundantTopbar||(e.showTopbarButton=!1,e._migratedHideRedundantTopbar=!0),e._defaultCollapsedOtherCharsArchive||(e.collapsedSections.includes("other_chars_archive")||e.collapsedSections.push("other_chars_archive"),r.collapsedSections.add("other_chars_archive"),e._defaultCollapsedOtherCharsArchive=!0),e}function O(){try{Y().saveSettingsDebounced?.()}catch(t){console.warn(`[${tt}] saveSettingsDebounced 失败:`,t)}}const ks=["--st-pw-base-tint","--st-pw-chat-tint","--st-pw-text","--st-pw-em","--st-pw-accent","--st-pw-dialog-bg","--st-pw-card-bg","--st-pw-card-inner-bg","--st-pw-header-bg","--st-pw-parent-header-bg","--st-pw-subfolder-bg","--st-pw-input-bg","--st-pw-pill-bg","--st-pw-pill-active-bg","--st-pw-btn-bg","--st-pw-hover-bg","--st-pw-selected-bg","--st-pw-badge-bg","--st-pw-border","--st-pw-border-subtle","--st-pw-border-strong","--st-pw-shadow"];function Aa(t){const e=String(t||"").trim();if(!e||e==="transparent"||e==="none")return null;const a=e.match(/^rgba?\(\s*([\d.]+)\s*[, ]\s*([\d.]+)\s*[, ]\s*([\d.]+)(?:\s*[,/]\s*([\d.]+%?))?\s*\)$/i);if(a){const o=Math.max(0,Math.min(255,Math.round(Number(a[1])||0))),n=Math.max(0,Math.min(255,Math.round(Number(a[2])||0))),i=Math.max(0,Math.min(255,Math.round(Number(a[3])||0)));let l=1;if(a[4]!==void 0){const d=String(a[4]).trim();l=d.endsWith("%")?parseFloat(d)/100:parseFloat(d),Number.isNaN(l)&&(l=1)}return{r:o,g:n,b:i,a:Math.max(0,Math.min(1,l))}}const s=e.match(/^#([0-9a-f]{3,8})$/i);if(s){const o=s[1];if(o.length===3||o.length===4){const n=parseInt(o[0]+o[0],16),i=parseInt(o[1]+o[1],16),l=parseInt(o[2]+o[2],16),d=o.length===4?parseInt(o[3]+o[3],16)/255:1;return{r:n,g:i,b:l,a:d}}if(o.length===6||o.length===8){const n=parseInt(o.slice(0,2),16),i=parseInt(o.slice(2,4),16),l=parseInt(o.slice(4,6),16),d=o.length===8?parseInt(o.slice(6,8),16)/255:1;return{r:n,g:i,b:l,a:d}}}return null}function le(t){if(!t)return .15;const e=a=>{const s=a/255;return s<=.03928?s/12.92:Math.pow((s+.055)/1.055,2.4)};return .2126*e(t.r)+.7152*e(t.g)+.0722*e(t.b)}function V(t,e,a=.5,s=1){const o=Math.max(0,Math.min(1,a)),n=1-o,i=Math.round(t.r*o+e.r*n),l=Math.round(t.g*o+e.g*n),d=Math.round(t.b*o+e.b*n);return s>=.999?`rgb(${i}, ${l}, ${d})`:`rgba(${i}, ${l}, ${d}, ${Number(s.toFixed(3))})`}function Se(){try{let t=function(N,c,m){const w=`${c}|${Object.values(m).join("|")}`;if(w!==L){L=w,N.getAttribute("data-st-pw-theme")!==c&&N.setAttribute("data-st-pw-theme",c);for(const[C,P]of Object.entries(m))N.style.getPropertyValue(C)!==P&&N.style.setProperty(C,P)}};const e=document.documentElement;if(!e)return;const a=getComputedStyle(e),s=document.body?getComputedStyle(document.body):a,o=document.querySelector("#PersonaManagement")||document.querySelector(".drawer-content")||document.body,n=o?getComputedStyle(o):s;let i=null;try{i=Y()?.powerUserSettings||globalThis.power_user||null}catch{i=globalThis.power_user||null}const l=(...N)=>{for(const c of N){const m=Aa(c);if(m&&m.a>.04)return m}return null},d=l(a.getPropertyValue("--SmartThemeBlurTintColor"),i?.blur_tint_color,n?.backgroundColor,a.getPropertyValue("--SmartThemeChatTintColor"),i?.chat_tint_color,s?.backgroundColor)||{r:28,g:30,b:38,a:.95},b=l(a.getPropertyValue("--SmartThemeChatTintColor"),i?.chat_tint_color,d)||d,p=l(a.getPropertyValue("--SmartThemeBodyColor"),i?.main_text_color,n?.color,s?.color)||{r:230,g:233,b:240,a:1},u=l(a.getPropertyValue("--SmartThemeEmColor"),i?.italics_text_color,p)||p,h=l(a.getPropertyValue("--SmartThemeQuoteColor"),i?.quote_text_color,a.getPropertyValue("--SmartThemeUnderlinedColor"),i?.underlined_text_color,a.getPropertyValue("--SmartThemeEmColor"),i?.italics_text_color)||{r:96,g:165,b:250,a:1},k=le(d),f=le(b),S=le(p),y=k>.48||f>.52||S<.36,$=document.querySelector("#PersonaManagement select.text_pole:not(.st-pw-sort-select)")||document.querySelector("#persona_connections_filter")||document.querySelector("select.text_pole"),E=$?Aa(getComputedStyle($).backgroundColor):null,g={r:255,g:255,b:255},A={r:30,g:41,b:59},_=h;let L="";if(y){const N=k>.42?d:{r:236,g:240,b:246},c=f>.45?b:N,m=le(_)>.85?{r:Math.max(55,Math.min(165,N.r-75)),g:Math.max(70,Math.min(175,N.g-65)),b:Math.max(95,Math.min(195,N.b-45))}:_,w=E&&E.a>.15&&le(E)>.55?V(E,g,.7,.94):V(g,c,.88,.94);t(e,"light",{"--st-pw-base-tint":V(N,g,.78,.96),"--st-pw-chat-tint":V(c,g,.82,.95),"--st-pw-text":V(p,A,.85,1),"--st-pw-em":V(u,m,.7,1),"--st-pw-accent":V(m,A,.88,1),"--st-pw-dialog-bg":V(N,g,.65,.97),"--st-pw-card-bg":V(g,N,.72,.86),"--st-pw-card-inner-bg":V(g,c,.82,.88),"--st-pw-header-bg":V(g,m,.84,.88),"--st-pw-parent-header-bg":V(g,m,.77,.92),"--st-pw-subfolder-bg":V(g,N,.8,.88),"--st-pw-input-bg":w,"--st-pw-pill-bg":V(g,m,.89,.88),"--st-pw-pill-active-bg":V(g,m,.73,.96),"--st-pw-btn-bg":V(g,N,.78,.9),"--st-pw-hover-bg":V(g,m,.82,.92),"--st-pw-selected-bg":V(g,m,.76,.95),"--st-pw-badge-bg":V(g,m,.83,.85),"--st-pw-border":V(m,p,.62,.25),"--st-pw-border-subtle":V(m,p,.55,.16),"--st-pw-border-strong":V(m,p,.75,.52),"--st-pw-shadow":"0 10px 30px rgba(15, 23, 42, 0.14)"})}else t(e,"dark",{"--st-pw-base-tint":V(d,_,.92,.96),"--st-pw-chat-tint":V(b,_,.92,.94),"--st-pw-text":V(p,g,.92,1),"--st-pw-em":V(u,_,.78,1),"--st-pw-accent":V(_,g,.9,1),"--st-pw-dialog-bg":V(d,_,.91,.97),"--st-pw-card-bg":V(b,_,.88,.72),"--st-pw-card-inner-bg":V(d,_,.92,.58),"--st-pw-header-bg":V(d,_,.82,.82),"--st-pw-parent-header-bg":V(d,_,.75,.88),"--st-pw-subfolder-bg":V(b,_,.9,.68),"--st-pw-input-bg":V(d,_,.92,.78),"--st-pw-pill-bg":V(b,_,.86,.76),"--st-pw-pill-active-bg":V(d,_,.68,.9),"--st-pw-btn-bg":V(b,_,.86,.78),"--st-pw-hover-bg":V(d,_,.76,.84),"--st-pw-selected-bg":V(d,_,.72,.88),"--st-pw-badge-bg":V(d,_,.74,.65),"--st-pw-border":V(_,g,.65,.24),"--st-pw-border-subtle":V(_,g,.55,.15),"--st-pw-border-strong":V(_,g,.8,.56),"--st-pw-shadow":"0 12px 38px rgba(0, 0, 0, 0.58)"})}catch(t){console.warn(`[${tt}] 同步宿主主题配色跳过:`,t)}}function As(){try{lastAppliedPaletteSig="";const t=document.documentElement;if(!t)return;t.removeAttribute("data-st-pw-theme");for(const e of ks)t.style.removeProperty(e)}catch{}}function Ca(){Se();let t=0;const e=()=>{t||(t=window.setTimeout(()=>{t=0,Se()},180))},a=new MutationObserver(e);document.documentElement&&a.observe(document.documentElement,{attributes:!0,attributeFilter:["class","data-theme"]}),document.body&&a.observe(document.body,{attributes:!0,attributeFilter:["class"]}),r.disposers.push(()=>{t&&clearTimeout(t),a.disconnect()})}function Tt(t){const e=String(t??"").trim();if(!e)return"";const a=e.split("/").map(s=>s.trim()).filter(Boolean);return a.length===0?"":a.length===1?a[0]:`${a[0]}/${a.slice(1).join("·")}`}function nt(t){const e=Tt(t),a=e.indexOf("/");return a>0&&a<e.length-1?{fullName:e,parent:e.slice(0,a),child:e.slice(a+1),isSubgroup:!0}:{fullName:e,parent:e,child:"",isSubgroup:!1}}function Kt(t){const e=new Map;for(const o of t){const n=nt(o.name);n.isSubgroup&&e.set(n.parent,(e.get(n.parent)||0)+1)}const a=[],s=new Map;for(const o of t){const n=nt(o.name),i=(e.get(n.parent)||0)>0;if(!n.isSubgroup&&!i){a.push({kind:"leaf",key:o.name,sectionId:o.id,group:o,uniqueCount:o.members.length});continue}let l=s.get(n.parent);l||(l={kind:"parent",key:n.parent,parentName:n.parent,sectionId:`gparent:${n.parent}`,directGroup:null,children:[],uniqueMemberIds:new Set,uniqueCount:0},s.set(n.parent,l),a.push(l));for(const d of o.members)l.uniqueMemberIds.add(d.avatarId);l.uniqueCount=l.uniqueMemberIds.size,n.isSubgroup?l.children.push({childName:n.child,group:o}):l.directGroup=o}return a}function Cs(t){const e=[],a=new Set,s=o=>{const n=nt(o);!n.parent||a.has(n.parent)||(a.add(n.parent),e.push(n.parent))};for(const o of t?.groups||[])s(o);for(const o of Object.values(t?.profiles||{}))for(const n of it(o))s(n);return e}function Fe(t){if(!(t instanceof Map)||t.size===0)return!1;const e=Q(),a=n=>t.has(n)?t.get(n):n,s=[],o=new Set;for(const n of e.groups||[]){const i=Tt(a(n));i&&!o.has(i)&&(o.add(i),s.push(i))}for(const n of t.values()){const i=Tt(n);i&&!o.has(i)&&(o.add(i),s.push(i))}e.groups=s;for(const n of Object.values(e.profiles||{})){if(!n||typeof n!="object")continue;const i=it(n);i.some(l=>t.has(l))&&Ht(n,i.map(a))}if(r.activeFilter.startsWith("group:")){const n=r.activeFilter.slice(6);if(t.has(n)){const i=Tt(t.get(n)),l=nt(n),d=nt(i);!l.isSubgroup&&d.isSubgroup?r.activeFilter=`gparent:${d.parent}`:i&&(r.activeFilter=`group:${i}`)}}for(const n of t.values()){const i=nt(n);i.isSubgroup&&r.collapsedSections.delete(`gparent:${i.parent}`),i.fullName&&r.collapsedSections.delete(`group:${i.fullName}`)}return!0}function Ea(t,e=""){const a=[],s=new Set,o=n=>{const i=Tt(n);!i||s.has(i)||(s.add(i),a.push(i))};if(Array.isArray(t))for(const n of t)o(n);else typeof e=="string"&&e.trim()&&o(e);return a}function it(t){return!t||typeof t!="object"?[]:Ea(t.groups,t.group)}function Ht(t,e){if(!t||typeof t!="object")return[];const a=Ea(Array.isArray(e)?e:[e]);return t.groups=a,t.group=a[0]||"",a}function He(t,e){const a=String(e??"").trim();return a?it(t).includes(a):!1}function Jt(t,e){const a=String(e??"").trim();if(!a||!t)return it(t);const s=it(t);return s.includes(a)||s.push(a),Ht(t,s)}function ce(t,e){const a=String(e??"").trim();if(!a||!t)return it(t);const s=it(t).filter(o=>o!==a);return Ht(t,s)}function La(t,{excludeGroup:e="",maxVisible:a=1}={}){const s=it(t),o=e?s.filter(d=>d!==e):s;if(o.length===0)return"";const n=o.slice(0,a),i=o.length-n.length,l=e?"也在:":"";return n.map(d=>`<span class="st-pw-tiny-tag" title="所属分组：${v(s.join(" / "))}">${l}${q(d)}</span>`).join("")+(i>0?`<span class="st-pw-tiny-tag" title="所属分组：${v(s.join(" / "))}">+${i}组</span>`:"")}function lt(t){const e=Q();e.profiles[t]||(e.profiles[t]={favorite:!1,group:"",groups:[],tags:[],boundCharacters:[],note:"",extraWorldbooks:[],traits:[],presets:[],activePresetId:"",lastUsedAt:0,usageStats:{chats:{},extraLiveMs:0}});const a=e.profiles[t];return typeof a.favorite!="boolean"&&(a.favorite=!1),typeof a.group!="string"&&(a.group=""),Ht(a,Array.isArray(a.groups)?a.groups:a.group?[a.group]:[]),Array.isArray(a.tags)||(a.tags=[]),Array.isArray(a.boundCharacters)||(a.boundCharacters=[]),typeof a.note!="string"&&(a.note=""),Array.isArray(a.extraWorldbooks)||(a.extraWorldbooks=[]),Array.isArray(a.traits)||(a.traits=[]),Array.isArray(a.presets)||(a.presets=[]),typeof a.activePresetId!="string"&&(a.activePresetId=""),typeof a.lastUsedAt!="number"&&(a.lastUsedAt=0),(!a.usageStats||typeof a.usageStats!="object")&&(a.usageStats={chats:{},extraLiveMs:0}),(!a.usageStats.chats||typeof a.usageStats.chats!="object")&&(a.usageStats.chats={}),typeof a.usageStats.extraLiveMs!="number"&&(a.usageStats.extraLiveMs=0),a}function Be(t){const e=Math.max(0,Number(t)||0);return e<=0?"0分":e<6e4?"<1分":e<36e5?`${Math.round(e/6e4)}分`:`${(e/36e5).toFixed(1).replace(/\.0$/,"")}h`}function ze(t){const e=Math.max(0,Number(t)||0);if(e<=0)return"0 分";if(e<6e4)return`${Math.max(1,Math.round(e/1e3))} 秒`;const a=Math.floor(e/6e4);if(a<60){const n=Math.round(e%6e4/1e3);return n>0?`${a} 分 ${n} 秒`:`${a} 分钟`}const s=Math.floor(a/60),o=a%60;return o>0?`${s} 小时 ${o} 分`:`${s} 小时`}function kt(t){const e=lt(t),a=Object.values(e.usageStats?.chats||{}).filter(p=>p&&typeof p=="object"&&p.charName),s=new Map;let o=0,n=0,i=0,l=Math.max(0,Number(e.usageStats?.extraLiveMs)||0),d=0;for(const p of a){o++;const u=Math.max(0,Number(p.userMsgs)||0),h=Math.max(0,Number(p.aiMsgs)||0),k=Math.max(0,Number(p.durationMs)||0),f=Math.max(0,Number(p.lastChatAt)||0);n+=u,i+=h,l+=k,f>d&&(d=f);const S=String(p.charName).trim().toLowerCase();s.has(S)||s.set(S,{charName:p.charName,charAvatar:p.charAvatar||"",chatCount:0,userMsgs:0,aiMsgs:0,durationMs:0,lastChatAt:0});const y=s.get(S);y.chatCount++,y.userMsgs+=u,y.aiMsgs+=h,y.durationMs+=k,f>y.lastChatAt&&(y.lastChatAt=f)}const b=[...s.values()].sort((p,u)=>u.durationMs-p.durationMs||u.chatCount-p.chatCount);return{charCount:b.length,chatCount:o,userMsgs:n,aiMsgs:i,totalMsgs:n+i,durationMs:l,lastChatAt:d,byCharacter:b}}function $t(){try{const t=Q();t.collapsedSections=[...r.collapsedSections],O()}catch{}}function Dt(t){try{const e=Q();return Array.isArray(e.collapsedRightBlocks)&&e.collapsedRightBlocks.includes(t)}catch{return!1}}function Es(t){if(!t)return;const e=Q();Array.isArray(e.collapsedRightBlocks)||(e.collapsedRightBlocks=[]);const a=e.collapsedRightBlocks.indexOf(t);a!==-1?e.collapsedRightBlocks.splice(a,1):e.collapsedRightBlocks.push(t),O(),F()}function pt(t,e="default"){if(!Array.isArray(t)||t.length<=1||!e||e==="default")return t;const a=new Map,s=o=>(a.has(o.avatarId)||a.set(o.avatarId,kt(o.avatarId)),a.get(o.avatarId));return[...t].sort((o,n)=>{if(e==="fav"){const i=!!o.meta?.favorite,l=!!n.meta?.favorite;if(i!==l)return i?-1:1}else if(e==="recent"){const i=s(o),l=s(n),d=Math.max(Number(o.meta?.lastUsedAt)||0,i.lastChatAt||0,o.isActive?1:0),b=Math.max(Number(n.meta?.lastUsedAt)||0,l.lastChatAt||0,n.isActive?1:0);if(b!==d)return b-d}else if(e==="duration"){const i=s(o),l=s(n);if(l.durationMs!==i.durationMs)return l.durationMs-i.durationMs;if(l.chatCount!==i.chatCount)return l.chatCount-i.chatCount}else if(e==="chats"){const i=s(o),l=s(n);if(l.chatCount!==i.chatCount)return l.chatCount-i.chatCount;if(l.charCount!==i.charCount)return l.charCount-i.charCount;if(l.durationMs!==i.durationMs)return l.durationMs-i.durationMs}else if(e==="name")return String(o.name||"").localeCompare(String(n.name||""),"zh-CN",{numeric:!0,sensitivity:"base"});return 0})}function ke(t,e=!1){const a=[...new Set((t.groups||[]).map(o=>Tt(o)).filter(Boolean))];for(const o of Object.values(t.profiles||{}))for(const n of it(o))n&&!a.includes(n)&&a.push(n);if(!e)return a;const{customGroups:s}=Xt(st());return wa([...new Set([...a,...s.map(o=>o.name)])],Array.isArray(t.wardrobeGroupOrder)?t.wardrobeGroupOrder:[])}function Ge(t,e){const a=new Set(ke(t));t.groups=e.filter(s=>a.has(s)),t.wardrobeGroupOrder=e,F(),O(),B()}function Ls(t,e){const a=Tt(t);if(!a)return;const s=Q(),o=ke(s,!0),n=nt(a);if(n.isSubgroup){const i=[];for(let b=0;b<o.length;b++){const p=nt(o[b]);p.isSubgroup&&p.parent===n.parent&&i.push(b)}const l=i.findIndex(b=>o[b]===a);if(l===-1)return;const d=i.map(b=>o[b]);if(e==="top"&&l>0)d.splice(l,1),d.unshift(a);else if(e==="up"&&l>0)[d[l-1],d[l]]=[d[l],d[l-1]];else if(e==="down"&&l<d.length-1)[d[l+1],d[l]]=[d[l],d[l+1]];else return;i.forEach((b,p)=>{o[b]=d[p]}),Ge(s,o);return}Ia(a,e)}function Ia(t,e){const a=String(t||"").trim();if(!a)return;const s=Q(),o=ke(s,!0),n=[],i=new Map;for(const d of o){const b=nt(d).parent;let p=i.get(b);p||(p={key:b,items:[]},i.set(b,p),n.push(p)),p.items.push(d)}const l=n.findIndex(d=>d.key===a);if(l!==-1){if(e==="top"&&l>0){const[d]=n.splice(l,1);n.unshift(d)}else if(e==="up"&&l>0)[n[l-1],n[l]]=[n[l],n[l-1]];else if(e==="down"&&l<n.length-1)[n[l+1],n[l]]=[n[l],n[l+1]];else return;Ge(s,n.flatMap(d=>d.items))}}const xa=new Set(["","unused","system","assistant","{{user}}","<user>"]);function Ve(t){if(t==null||t==="")return 0;if(typeof t=="number"&&Number.isFinite(t)&&t>0)return t<1e11?Math.round(t*1e3):t;const e=String(t).trim();if(!e)return 0;if(/^\d{10,13}$/.test(e)){const i=Number(e);if(Number.isFinite(i)&&i>0)return i<1e11?i*1e3:i}const a=Date.parse(e);if(Number.isFinite(a)&&a>0)return a;const s=e.replace(/(\d)(am|pm)\b/i,"$1 $2");if(s!==e){const i=Date.parse(s);if(Number.isFinite(i)&&i>0)return i}const o=e.match(/(\d{4})[-/](\d{1,2})[-/](\d{1,2})\s*@?\s*(\d{1,2})h\s*(\d{1,2})m(?:\s*(\d{1,2})s)?/i);if(o)return new Date(Number(o[1]),Number(o[2])-1,Number(o[3]),Number(o[4]),Number(o[5]),Number(o[6]||0)).getTime();const n=e.match(/(\d{4})年(\d{1,2})月(\d{1,2})日\s*(\d{1,2}):(\d{1,2})(?::(\d{1,2}))?/);return n?new Date(Number(n[1]),Number(n[2])-1,Number(n[3]),Number(n[4]),Number(n[5]),Number(n[6]||0)).getTime():0}function Ke(t){let e=String(t||"").trim();if(!e)return"";e=e.replace(/\\/g,"/");const a=e.lastIndexOf("/");a!==-1&&(e=e.slice(a+1));const s=e.indexOf("?");s!==-1&&(e=e.slice(0,s));const o=e.indexOf("#");return o!==-1&&(e=e.slice(0,o)),e.trim()}function Is(t){if(!t||typeof t=="boolean")return"";const e=String(t).trim();if(!e)return"";const a=e.toLowerCase();if(a==="false"||a==="true"||a==="null"||a==="undefined"||a==="unused")return"";if(e.includes("?"))try{const n=new URL(e,globalThis.location?.origin&&globalThis.location.origin!=="null"?globalThis.location.origin:"http://127.0.0.1/"),i=n.searchParams.get("file")||n.searchParams.get("avatar")||"";if(i.trim())return Ke(i)}catch{}let s=e;try{s=decodeURIComponent(e)}catch{}const o=Ke(s);return!o||o.toLowerCase()==="thumbnail"?"":o}function xs(t,e,a,s){const o=Is(t)||Ke(t);if(!o)return"";if(e.has(o))return o;const n=o.toLowerCase();if(a.has(n))return a.get(n);const i=n.replace(/\.(png|webp|jpg|jpeg|gif|avif)$/i,"");return i&&s.has(i)?s.get(i):""}function Je({charName:t,charAvatar:e,chatId:a,headerObj:s,messages:o,allPersonas:n,fallbackAvatarId:i="",unattributedUserFallbackId:l=""}){if(!t||!a||!Array.isArray(o)||o.length===0)return!1;const d=new Map(n.map(j=>[j.avatarId,j])),b=new Map(n.map(j=>[j.avatarId.toLowerCase(),j.avatarId])),p=new Map;for(const j of n){const W=j.avatarId.toLowerCase().replace(/\.(png|webp|jpg|jpeg|gif|avif)$/i,"");W&&!p.has(W)&&p.set(W,j.avatarId)}const u=j=>xs(j,d,b,p),h=j=>{const W=String(j||"").trim().toLowerCase();if(!W||xa.has(W))return null;let Z=n.filter(X=>X.name.trim().toLowerCase()===W);return Z.length===0&&(Z=n.filter(X=>X.title&&X.title.trim().toLowerCase()===W)),Z.length===0?null:Z.length===1?Z[0].avatarId:(Z.find(X=>X.meta.boundCharacters.some(x=>x.toLowerCase()===t.toLowerCase()))||Z[0]).avatarId},k=u(i),f=u(l),S=s?.chat_metadata||{};let y="";const $=u(S?.luker_last_user_persona?.avatar),E=u(S?.persona||S?.user_avatar||S?.tainted_persona);$?y=$:E?y=E:S?.luker_last_user_persona?.name?y=h(S.luker_last_user_persona.name)||"":s?.user_name&&!xa.has(String(s.user_name).trim().toLowerCase())&&(y=h(s.user_name)||"");const g=[];let A=0,_=0,L=0,N=0;const c=new Map;for(const j of o){if(!j||typeof j!="object"||j.is_system)continue;const W=Ve(j.send_date??j.timestamp??j.date);W>0&&(g.push(W),W>N&&(N=W));const Z=Ve(j.gen_started??j.extra?.gen_started),X=Ve(j.gen_finished??j.extra?.gen_finished);if(Z>0&&X>Z&&X-Z<6e5&&(A+=X-Z),j.is_user){_++;let x=u(j.force_avatar)||u(j.extra?.persona||j.persona);!x&&j.name&&(x=h(j.name)||""),x||(x=y||k),x||(String(j.name||"").trim().toLowerCase()==="user"&&d.has("user-default.png")?x="user-default.png":f&&(x=f)),x&&d.has(x)&&c.set(x,(c.get(x)||0)+1)}else L++}if(c.size===0){const j=y||k;j&&d.has(j)&&(_>0||L>0)&&c.set(j,_)}if(c.size===0)return!1;g.sort((j,W)=>j-W);let m=0;if(g.length>=2){for(let j=1;j<g.length;j++){const W=g[j]-g[j-1];W>0&&(m+=W<=10*6e4?W:9e4)}m+=45e3}else(_>0||L>0)&&(m=_*6e4+L*2e4);const w=Math.max(m,A),C=Math.max(1,[...c.values()].reduce((j,W)=>j+W,0)),P=`${e||t}::${a}`;let M=!1;for(const[j,W]of c.entries()){const Z=c.size===1?1:Math.max(.1,W/C),X=lt(j),x=X.usageStats.chats[P],R=Math.round(w*Z),D=Math.round(L*Z),z=Math.max(x?.durationMs||0,R),et=N||x?.lastChatAt||Date.now();(!x||x.userMsgs!==W||x.aiMsgs!==D||z-(x.durationMs||0)>=3e4||x.charName!==t)&&(M=!0),X.usageStats.chats[P]={charName:t,charAvatar:e||"",chatId:a,userMsgs:W,aiMsgs:D,durationMs:z,lastChatAt:et}}return M}function Ta(t){if(Array.isArray(t))return t;if(t&&typeof t=="object"){if(Array.isArray(t.messages))return t.messages;if(Array.isArray(t.chat))return t.chat}return[]}function Bt(){try{const t=Y(),e=Array.isArray(t.chat)?t.chat:[];if(e.length===0)return;let a="",s="",o="";if(t.groupId){const b=(Array.isArray(t.groups)?t.groups:[]).find(u=>String(u?.id)===String(t.groupId));if(!b)return;const p=String(b.name||b.id||"").trim();if(!p)return;a=`${p} (群聊)`,s=String(b.avatar_url||`group:${b.id}`).trim(),o=String(b.chat_id||t.chatId||(typeof t.getCurrentChatId=="function"?t.getCurrentChatId():"")||"").replace(/\.jsonl$/i,"").trim()}else{const b=At();if(!b?.name)return;const p=(Array.isArray(t.characters)?t.characters:[])[b.index];a=b.name,s=b.avatar,o=String(t.chatId||p?.chat||(typeof t.getCurrentChatId=="function"?t.getCurrentChatId():"")||"").replace(/\.jsonl$/i,"").trim()}if(!o)return;const n=st();if(n.length===0)return;const i=bt(),l=t.powerUserSettings||globalThis.power_user||{},d=i||l.default_persona||n[0]?.avatarId||"";Je({charName:a,charAvatar:s,chatId:o,headerObj:{user_name:t.name1,chat_metadata:t.chatMetadata||globalThis.chat_metadata||{}},messages:e,allPersonas:n,fallbackAvatarId:i,unattributedUserFallbackId:d})&&(F(),O())}catch(t){console.warn(`[${tt}] 记录当前聊天统计跳过:`,t)}}function Ye(t=document.querySelector("#stm_pw_wardrobe_modal")){const e=t?.querySelector(".st-pw-scan-status");if(!e)return;const a=r.wardrobeScanProgress;e.hidden=!a,e.querySelector("[data-pw-scan-label]").textContent=a?.name?`正在扫描统计 · ${a.name}`:"正在扫描统计",e.querySelector("[data-pw-scan-count]").textContent=a?.total?`${a.current} / ${a.total}`:"";const s=e.querySelector("progress");a?.total?(s.max=a.total,s.value=a.current):s.removeAttribute("value"),t.querySelector(".st-pw-home-scan-btn").disabled=r.isScanningHistory,t.querySelector(".st-pw-scan-indicator").hidden=!a}function Qe(t,e,a){r.wardrobeScanProgress={current:t,total:e,name:a},Ye()}async function qa({silent:t=!1}={}){if(!r.isScanningHistory){r.isScanningHistory=!0,t||(r.scanProgressText="准备扫描…",Qe(0,0,""),F(),B());try{await ft();const e=Y(),a=typeof e.getRequestHeaders=="function"?e.getRequestHeaders():{"Content-Type":"application/json"};let s=Array.isArray(e.characters)?e.characters:[];if(s.length>0)r.cachedHostCharacters=s;else try{const h=await fetch("/api/characters/all",{method:"POST",headers:a,body:JSON.stringify({})});if(h.ok){const k=await h.json();Array.isArray(k)&&k.length>0&&(s=k,r.cachedHostCharacters=k)}}catch{}const o=Array.isArray(e.groups)?e.groups:[],n=st(),i=e.powerUserSettings||globalThis.power_user||{},l=bt(),d=i.default_persona||l||(n.length===1?n[0].avatarId:"");let b=0,p=0;const u=s.length+o.length;for(let h=0;h<s.length;h++){const k=s[h],f=String(k?.name||"").trim(),S=String(k?.avatar||"").trim();if(!f||!S)continue;t||(r.scanProgressText=`扫描中 (${h+1}/${u})：${f}`,Qe(h+1,u,f),xt({forceRight:!0}));let y=[];try{const A=await fetch("/api/characters/chats",{method:"POST",headers:a,body:JSON.stringify({avatar_url:S,ch_name:f,metadata:!0})});if(A.ok){const _=await A.json();y=Array.isArray(_)?_:Object.values(_||{})}}catch{}if(!Array.isArray(y)||y.length===0)continue;let $=!1;const E=n.filter(A=>A.meta.boundCharacters.some(_=>_.toLowerCase()===f.toLowerCase())),g=E.length===1?E[0].avatarId:"";for(const A of y){const _=String(A?.file_name||A?.file_id||"").trim();if(!_)continue;const L=_.replace(/\.jsonl$/i,"");try{const N=await fetch("/api/chats/get",{method:"POST",headers:a,body:JSON.stringify({ch_name:f,file_name:L,avatar_url:S,allow_not_found:!0})});if(!N.ok)continue;const c=Ta(await N.json());if(!Array.isArray(c)||c.length===0)continue;const m=c[0],w=m&&typeof m=="object"&&!Object.hasOwn(m,"mes")&&(Object.hasOwn(m,"user_name")||Object.hasOwn(m,"chat_metadata")),C=w?{...m,chat_metadata:{...A?.chat_metadata||{},...m.chat_metadata||{}}}:{chat_metadata:A?.chat_metadata||{}},P=w?c.slice(1):c;if(P.length===0)continue;Je({charName:f,charAvatar:S,chatId:L,headerObj:C,messages:P,allPersonas:n,fallbackAvatarId:g,unattributedUserFallbackId:g||d})&&(p++,$=!0)}catch{}}$&&b++}for(let h=0;h<o.length;h++){const k=o[h],f=String(k?.name||k?.id||"").trim();if(!f)continue;const S=`${f} (群聊)`;t||Qe(s.length+h+1,u,S);const y=String(k?.avatar_url||`group:${k.id}`).trim(),$=new Set;if(k?.chat_id&&$.add(String(k.chat_id).replace(/\.jsonl$/i,"").trim()),Array.isArray(k?.chats))for(const _ of k.chats){const L=String(_||"").replace(/\.jsonl$/i,"").trim();L&&$.add(L)}if($.size===0)continue;const E=n.filter(_=>_.meta.boundCharacters.some(L=>L.toLowerCase()===f.toLowerCase())),g=E.length===1?E[0].avatarId:"";let A=!1;for(const _ of $)try{const L=await fetch("/api/chats/group/get",{method:"POST",headers:a,body:JSON.stringify({id:_,allow_not_found:!0})});if(!L.ok)continue;const N=Ta(await L.json());if(!Array.isArray(N)||N.length===0)continue;const c=N[0],m=c&&typeof c=="object"&&!Object.hasOwn(c,"mes")&&(Object.hasOwn(c,"user_name")||Object.hasOwn(c,"chat_metadata")),w=m?c:{chat_metadata:{}},C=m?N.slice(1):N;if(C.length===0)continue;Je({charName:S,charAvatar:y,chatId:_,headerObj:w,messages:C,allPersonas:n,fallbackAvatarId:g,unattributedUserFallbackId:g||d})&&(p++,A=!0)}catch{}A&&b++}if(Bt(),s.length>0||o.length>0){const h=Q();h._autoScannedStatsVersion=2}O(),t||globalThis.toastr?.success?.(`历史统计回溯完成：共扫描识别 ${b} 个角色/群聊、${p} 个聊天档`)}catch(e){console.error(`[${tt}] 历史聊天扫描异常:`,e),t||globalThis.toastr?.error?.(`扫描出错：${e.message}`)}finally{r.isScanningHistory=!1,r.scanProgressText="",r.wardrobeScanProgress=null,Ye(),F(),B()}}}function de(t=500){if(!(r.isScanningHistory||r.hasCompletedAutoStatsScan)){if(Q()._autoScannedStatsVersion===2){r.hasCompletedAutoStatsScan=!0;return}r.autoStatsScanTimerId||(r.autoStatsScanTimerId=setTimeout(async()=>{if(r.autoStatsScanTimerId=null,!(r.isScanningHistory||r.hasCompletedAutoStatsScan))try{r.hasCompletedAutoStatsScan=!0,await qa({silent:!0})}catch{}},t))}}function Yt(){try{const t=Y(),e=Array.isArray(t.characters)&&t.characters.length>0?t.characters:r.cachedHostCharacters,a=t.characterId!==void 0&&t.characterId!==null?Number(t.characterId):-1,s=o=>o?typeof t.getThumbnailUrl=="function"?t.getThumbnailUrl("avatar",o):`/characters/${encodeURIComponent(o)}`:"";return e.map((o,n)=>({index:n,name:String(o?.name||"").trim(),avatar:String(o?.avatar||"").trim(),avatarUrl:s(o?.avatar),isCurrent:n===a&&Array.isArray(t.characters)&&t.characters.length>0})).filter(o=>o.name)}catch{return[]}}function At(){return Yt().find(t=>t.isCurrent)||null}function Xe(){const t=new Set;try{const a=Y();if(typeof a.getWorldInfoNames=="function")for(const s of a.getWorldInfoNames())typeof s=="string"&&s.trim()&&t.add(s.trim())}catch{}if(Array.isArray(r.hostWorldInfoModule?.world_names))for(const a of r.hostWorldInfoModule.world_names)typeof a=="string"&&a.trim()&&t.add(a.trim());if(Array.isArray(globalThis.world_names))for(const a of globalThis.world_names)typeof a=="string"&&a.trim()&&t.add(a.trim());const e=["#world_editor_select option","#persona_description_lorebook option","#character_world option"];for(const a of e)document.querySelectorAll(a).forEach(s=>{const o=(s.textContent||"").trim(),n=(s.value||"").trim();o&&!o.startsWith("---")&&!o.startsWith("Select")&&!o.includes("None")&&!o.includes("无")&&n!==""&&t.add(o)});return[...t].sort((a,s)=>a.localeCompare(s,"zh-CN"))}function bt(){if(typeof r.hostPersonasModule?.user_avatar=="string"&&r.hostPersonasModule.user_avatar.trim())return r.hostPersonasModule.user_avatar.trim();if(typeof globalThis.user_avatar=="string"&&globalThis.user_avatar.trim())return globalThis.user_avatar.trim();const t=document.querySelector("#user_avatar_block .avatar-container.selected[data-avatar-id]");if(t)return t.getAttribute("data-avatar-id")||"";try{const e=Y(),a=e.powerUserSettings||globalThis.power_user;if(a?.chat_metadata?.persona)return a.chat_metadata.persona;if(e.chatMetadata?.persona)return e.chatMetadata.persona;if(a?.personas&&typeof a.personas=="object"){const s=Object.entries(a.personas),o=s.find(([i,l])=>{const d=a.persona_descriptions?.[i]?.description??"";return l===e.name1&&d===(a.persona_description??"")});if(o)return o[0];const n=s.find(([i,l])=>l===e.name1);if(n)return n[0]}if(a?.default_persona)return a.default_persona}catch{}return""}function Ts(){if(!r.personaThumbnailUnsupported)try{const t=document.querySelector("#user_avatar_block .avatar-container[data-avatar-id] img[src]")?.getAttribute("src")||"";t&&t.includes("User Avatars/")&&!t.includes("thumbnail")&&(r.personaThumbnailUnsupported=!0)}catch{}}function Ct(t){const e=String(t||"").trim();if(!e)return"img/ai4.png";const a=r.avatarCacheBust.get(e);return`User Avatars/${encodeURIComponent(e)}${a?`?t=${a}`:""}`}function Pa(t){const e=String(t||"").trim();if(!e||e==="none")return"";const a=e.match(/url\((['"]?)(.*?)\1\)/i)?.[2]?.trim()||"";return ht(a)?"":a}function ht(t){const e=String(t||"").trim();return!!(!e||e.includes("R0lGODlhAQAB")||e.includes("R0lGODdhAQAB")||e.includes("iVBORw0KGgoAAAANSUhEUgAAAAEAAAAB")||e.startsWith("data:image/")&&e.length<240||e==="about:blank")}function Ze(t){if(!t||typeof t.getAttribute!="function")return"";for(const e of["data-src","data-lazy-src","data-original","data-url","data-echo","data- lazy"]){const a=String(t.getAttribute(e)||"").trim();if(a&&!ht(a))return a}return""}function Ma(t){if(typeof t!="string")return!1;const e=t.trim();return!e||e.length>2e6||ht(e)?!1:e.startsWith("https://")||e.startsWith("http://")||e.startsWith("data:image/")||e.startsWith("blob:")||e.startsWith("/user/images/")||e.startsWith("user/images/")||e.startsWith("/assets/")||e.startsWith("assets/")?!0:/\.(png|webp|jpg|jpeg|gif|avif|svg)(\?.*)?$/i.test(e)}function Wt(t,e){const a=String(t||"").trim();if(!a||ht(a)||a.endsWith("img/ai4.png")||a==="img/ai4.png")return!1;if(a.startsWith("blob:")||a.startsWith("data:image/"))return!0;const s=String(e||"").trim(),o=encodeURIComponent(s);try{const n=new URL(a,globalThis.location?.href||"http://127.0.0.1/");if(!(!globalThis.location?.origin||globalThis.location.origin==="null"||n.origin===globalThis.location.origin))return!0;const i=n.pathname||"";if(i.endsWith("/thumbnail")&&n.searchParams.get("type")==="persona"){const l=n.searchParams.get("file")||"";return!!(s&&l&&l!==s)}return i.includes("/User%20Avatars/")||i.includes("/User Avatars/")?!!(s&&!i.endsWith(`/${o}`)&&!i.endsWith(`/${s}`)):!0}catch{return!a.includes("thumbnail?type=persona")&&!a.includes(`User Avatars/${o}`)&&!a.includes(`User Avatars/${s}`)}}function qs(t){const e=String(t||"").trim();return!e||e.startsWith("blob:")||ht(e)?!1:e.startsWith("data:image/")?e.length<=48e3:!0}function Ps(){r.avatarCacheSaveTimer&&clearTimeout(r.avatarCacheSaveTimer),r.avatarCacheSaveTimer=setTimeout(()=>{r.avatarCacheSaveTimer=null,O()},1500)}function Qt(t,e){const a=String(t||"").trim(),s=String(e||"").trim();if(!a||!s||ht(s))return!1;const o=r.resolvedExternalAvatars.get(a);r.resolvedExternalAvatars.set(a,s),r.whitePlaceholderIds.delete(a);try{const n=Q();qs(s)&&n.avatarUrlCache[a]!==s&&(n.avatarUrlCache[a]=s,Ps())}catch{}if(o!==s){try{const n=globalThis.CSS?.escape?globalThis.CSS.escape(a):a.replaceAll('"','\\"');document.querySelectorAll(`#st_pw_inline_left_panel img[data-avatar-id="${n}"], #stm_pw_wardrobe_modal img[data-avatar-id="${n}"], #st_pw_native_persona_helper img[data-avatar-id="${n}"]`).forEach(i=>{i.getAttribute("src")!==s&&(i.dataset.triedExt="1",i.classList.remove("st-pw-placeholder-pending"),i.setAttribute("src",s))})}catch{}return!0}return!1}function pe(){let t=0;try{const e=Y(),a=e.powerUserSettings||globalThis.power_user||{},s=a.personas&&typeof a.personas=="object"?a.personas:{},o=a.persona_descriptions&&typeof a.persona_descriptions=="object"?a.persona_descriptions:{},n=new Set([...Object.keys(s),...Object.keys(o),...r.diskAvatarSet instanceof Set?[...r.diskAvatarSet]:[]]);if(n.size===0)return 0;const i=b=>{if(Ma(b))return b.trim();if(b&&typeof b=="object"&&!Array.isArray(b)){for(const p of["avatarUrl","avatar_url","cloudAvatar","cloud_avatar","customAvatar","custom_avatar","url","src","image","img","icon"])if(Ma(b[p]))return b[p].trim()}return""};for(const b of n){const p=o[b];if(!p||typeof p!="object")continue;const u=i(p);u&&Wt(u,b)&&Qt(b,u)&&t++}const l=(b,p=0)=>{if(!b||typeof b!="object"||p>3)return;if(Array.isArray(b)){if(b.length>2e3)return;for(const h of b){if(!h||typeof h!="object")continue;const k=String(h.avatarId||h.avatar||h.id||h.key||h.file||"").trim();if(k&&n.has(k)){const f=i(h);f&&Wt(f,k)&&Qt(k,f)&&t++}}return}const u=Object.entries(b);if(!(u.length>3e3))for(const[h,k]of u){if(n.has(h)){const f=i(k);if(f&&Wt(f,h)){Qt(h,f)&&t++;continue}}k&&typeof k=="object"&&l(k,p+1)}},d=e.extensionSettings||{};for(const[b,p]of Object.entries(d))b===tt||!p||typeof p!="object"||l(p,0);if(typeof globalThis.localStorage<"u")for(let b=0;b<globalThis.localStorage.length;b++){const p=globalThis.localStorage.key(b)||"";if(!/avatar|persona|tuchuang|cloud|img|pic|图床|头像|人设/i.test(p)||p.includes(tt))continue;const u=globalThis.localStorage.getItem(p)||"";if(!(!u||u.length>2e6||u[0]!=="{"&&u[0]!=="["))try{l(JSON.parse(u),0)}catch{}}}catch{}return t}function Na(t){try{if(!(t instanceof HTMLImageElement)||!t.complete)return!1;const e=t.naturalWidth||0,a=t.naturalHeight||0;if(e===0||a===0)return!1;if(e<=4&&a<=4)return!0;if(!r._probeCanvas&&typeof document.createElement=="function"){const h=document.createElement("canvas");typeof h.getContext=="function"&&(h.width=6,h.height=6,r._probeCanvas=h)}const s=r._probeCanvas?.getContext?.("2d",{willReadFrequently:!0});if(!s)return!1;s.clearRect(0,0,6,6),s.drawImage(t,0,0,6,6);const o=s.getImageData(0,0,6,6).data;let n=255,i=0,l=255,d=0,b=255,p=0,u=255;for(let h=0;h<o.length;h+=4){const k=o[h],f=o[h+1],S=o[h+2],y=o[h+3];k<n&&(n=k),k>i&&(i=k),f<l&&(l=f),f>d&&(d=f),S<b&&(b=S),S>p&&(p=S),y<u&&(u=y)}return u===0&&i===0&&d===0&&p===0||u>=240&&n>=235&&l>=235&&b>=235&&i-n<=6&&d-l<=6&&p-b<=6}catch{return!1}}function ue(){let t=0;try{const e=document.querySelector("#user_avatar_block");if(!e)return 0;e.querySelectorAll(".avatar-container[data-avatar-id]").forEach(a=>{const s=a.getAttribute("data-avatar-id")?.trim();if(!s)return;const o=a.querySelector(".avatar"),n=a.querySelectorAll("img");for(const i of n){const l=Ze(i),d=[l,i.getAttribute("src"),i.currentSrc];for(const p of d){const u=String(p||"").trim();if(!(!u||ht(u))&&Wt(u,s)){Qt(s,u)&&t++;return}}const b=String(l||i.currentSrc||i.getAttribute("src")||"").trim();if(b&&!ht(b)&&r.whitePlaceholderIds.has(s)&&(l||i.complete&&i.naturalWidth>4&&!Na(i))){r.whitePlaceholderIds.delete(s),r.avatarCacheBust.set(s,Date.now()),Qt(s,`${b}${b.includes("?")?"&":"?"}t=${Date.now()}`),t++;return}}for(const i of[o,a]){if(!i)continue;const l=Pa(i.style?.backgroundImage);if(l&&Wt(l,s)){Qt(s,l)&&t++;return}}})}catch{}return t}function Ae(t){t&&(t.classList?.remove?.("st-pw-left-taken","st-pw-harvesting-col"),Array.from(t.children||[]).forEach(e=>{!e||!e.style||e.dataset?.stPwHiddenNative==="1"&&(delete e.dataset.stPwHiddenNative,e.style.removeProperty?.("display"),e.style.removeProperty?.("position"),e.style.removeProperty?.("left"),e.style.removeProperty?.("top"),e.style.removeProperty?.("width"),e.style.removeProperty?.("height"),e.style.removeProperty?.("overflow"),e.style.removeProperty?.("opacity"),e.style.removeProperty?.("pointer-events"),e.style.removeProperty?.("clip-path"),e.style.removeProperty?.("z-index"))}))}function ta(t){if(t){if(!Q().enhanceNativePersonaPanel||r.useRawNativeLeftList){Ae(t);return}t.classList?.add?.("st-pw-left-taken"),r.isHarvestingAvatars?t.classList?.add?.("st-pw-harvesting-col"):t.classList?.remove?.("st-pw-harvesting-col"),Array.from(t.children||[]).forEach(e=>{!e||!e.style||e.id==="st_pw_inline_left_panel"||e.id==="form_upload_avatar"||(e.dataset&&(e.dataset.stPwHiddenNative="1"),r.isHarvestingAvatars&&e.id==="user_avatar_block"?(e.style.removeProperty?.("display"),e.style.setProperty?.("position","fixed","important"),e.style.setProperty?.("left","0","important"),e.style.setProperty?.("top","0","important"),e.style.setProperty?.("width","1px","important"),e.style.setProperty?.("height","1px","important"),e.style.setProperty?.("overflow","hidden","important"),e.style.setProperty?.("opacity","0.0001","important"),e.style.setProperty?.("pointer-events","none","important"),e.style.setProperty?.("clip-path","inset(50%)","important"),e.style.setProperty?.("z-index","-9999","important")):e.style.setProperty?.("display","none","important"))})}}async function ea({manual:t=!1}={}){if(pe(),ue(),r.isHarvestingAvatars||!t&&r.hasCompletedFullHarvestThisSession&&r.whitePlaceholderIds.size===0)return;r.isHarvestingAvatars=!0,r.hasCompletedFullHarvestThisSession=!0;const e=r.resolvedExternalAvatars.size,a=document.querySelector("#PersonaManagement"),s=document.querySelector("#PersonaManagement .persona_management_left_column"),o=!!(a&&a.classList.contains("closedDrawer"));o&&a.classList.add("st-pw-harvesting-drawer"),ta(s);try{await yt();const n=Y().accountStorage||globalThis.localStorage,i="Personas_PerPage",l=n?.getItem?.(i)??null;if(!r.useRawNativeLeftList&&typeof r.hostPersonasModule?.getUserAvatars=="function")try{n?.setItem?.(i,"1000"),await r.hostPersonasModule.getUserAvatars(!0,bt())}catch(d){console.warn(`[${tt}] 唤醒原生 getUserAvatars 采集跳过:`,d)}finally{l!=null?n?.setItem?.(i,String(l)):n?.removeItem?.(i)}for(const d of[120,450,1100,2400])await new Promise(b=>setTimeout(b,d)),pe(),ue()}finally{o&&a&&a.classList.remove("st-pw-harvesting-drawer"),r.isHarvestingAvatars=!1,ta(s)}if(t){const n=Math.max(0,r.resolvedExternalAvatars.size-e);F(),B(),globalThis.toastr?.success?.(n>0?`已同步捕获 ${n} 个云端/美化头像（共缓存 ${r.resolvedExternalAvatars.size} 个）`:"已同步刷新人设与头像列表")}}function aa(t=220){r.isHarvestingAvatars||r.hasCompletedFullHarvestThisSession||r.harvestTimerId||(r.harvestTimerId=setTimeout(()=>{r.harvestTimerId=null,ea({manual:!1})},t))}function Ms(){if(typeof MutationObserver>"u")return;const t=document.querySelector("#PersonaManagement");if(!t)return;let e=null;const a=()=>{e&&clearTimeout(e),e=setTimeout(()=>{e=null,ue()>0&&!r.hasCompletedFullHarvestThisSession&&aa(180)},80)},s=new MutationObserver(o=>{let n=!1,i=!1;const l=document.querySelector("#user_avatar_block");for(const d of o)d.target===t&&d.attributeName==="class"?t.classList.contains("openDrawer")&&(n=!0):l&&(d.target===l||l.contains(d.target))&&(i=!0);n?(xt(),a()):i&&a()});s.observe(t,{attributes:!0,attributeFilter:["class","src","style","data-src","data-lazy-src"],childList:!0,subtree:!0}),r.disposers.push(()=>{e&&clearTimeout(e),s.disconnect()})}function Ce(t){const e=String(t||"").trim();if(!e)return"img/ai4.png";Ts();const a=r.avatarCacheBust.get(e);if(!a){const s=r.resolvedExternalAvatars.get(e);if(s&&!ht(s))return s;try{const o=globalThis.CSS?.escape?globalThis.CSS.escape(e):e.replaceAll('"','\\"'),n=document.querySelector(`#user_avatar_block .avatar-container[data-avatar-id="${o}"]`);if(n){const i=n.querySelector("img"),l=Ze(i);if(l)return Wt(l,e)&&r.resolvedExternalAvatars.set(e,l),l;const d=i?.getAttribute("src")?.trim()||"";if(d&&!ht(d))return Wt(d,e)&&r.resolvedExternalAvatars.set(e,d),d;const b=Pa(n.querySelector(".avatar")?.style?.backgroundImage||n.style?.backgroundImage);if(b&&Wt(b,e))return r.resolvedExternalAvatars.set(e,b),b}}catch{}try{const o=Q().avatarUrlCache?.[e];if(o&&!ht(o))return o}catch{}}if(!r.personaThumbnailUnsupported)try{const s=Y();if(typeof s.getThumbnailUrl=="function"){const o=s.getThumbnailUrl("persona",e);return a?`${o}${o.includes("?")?"&":"?"}t=${a}`:o}}catch{}return Ct(e)}function qt(t){!t||t.dataset.avatarErrBound==="1"||(t.dataset.avatarErrBound="1",t.addEventListener("load",e=>{const a=e.target;if(!(a instanceof HTMLImageElement))return;const s=a.getAttribute("data-avatar-id");if(!s)return;const o=a.getAttribute("src")||"";if(o.endsWith("img/ai4.png")){a.classList.remove("st-pw-placeholder-pending");return}if(ht(o)){const n=Ze(a)||a.getAttribute("data-real-src")||"";if(n&&!ht(n)&&!a.dataset.restoredRealSrc){a.dataset.restoredRealSrc="1",a.classList.remove("b-lazy","lazyload"),a.classList.add("b-loaded","loaded"),a.setAttribute("data-loaded","true"),a.setAttribute("src",n);return}}if(Na(a)){const n=r.resolvedExternalAvatars.get(s)||Q().avatarUrlCache?.[s]||"";if(n&&n!==o&&!a.dataset.triedExt){a.dataset.triedExt="1",a.setAttribute("src",n);return}const i=a.getAttribute("data-fallback-src")||Ct(s);if(!a.dataset.triedDirect&&o!==i&&o.includes("thumbnail")){a.dataset.triedDirect="1",a.setAttribute("src",i);return}a.classList.add("st-pw-placeholder-pending"),r.whitePlaceholderIds.add(s),aa(150)}else a.classList.remove("st-pw-placeholder-pending"),r.whitePlaceholderIds.delete(s)},!0),t.addEventListener("error",e=>{const a=e.target;if(!(a instanceof HTMLImageElement))return;const s=a.getAttribute("data-avatar-id");if(!s)return;const o=a.getAttribute("src")||"",n=a.getAttribute("data-fallback-src")||Ct(s);try{const i=Q();i.avatarUrlCache?.[s]===o&&(delete i.avatarUrlCache[s],r.resolvedExternalAvatars.delete(s),r.hasCompletedFullHarvestThisSession=!1,aa(250))}catch{}if(!a.dataset.triedDirect&&o!==n){a.dataset.triedDirect="1",o.includes("thumbnail")&&o.includes("persona")&&(r.personaThumbnailUnsupported=!0,document.querySelectorAll("img[data-avatar-id][data-fallback-src]").forEach(i=>{const l=i.getAttribute("src")||"",d=i.getAttribute("data-fallback-src")||"";i!==a&&!i.dataset.triedDirect&&d&&l.includes("thumbnail")&&l.includes("persona")&&(i.dataset.triedDirect="1",i.setAttribute("src",d))})),a.setAttribute("src",n);return}a.dataset.triedDefault||(a.dataset.triedDefault="1",a.classList.remove("st-pw-placeholder-pending"),a.setAttribute("src","img/ai4.png"))},!0))}async function sa({targetAvatarId:t=""}={}){if(t){const a=document.querySelector("#avatar_upload_overwrite"),s=document.querySelector("#avatar_upload_file");if(a&&s){a.value=t,s.click();return}bt()!==t&&await he(t,{allowChatAutoLock:!1});const o=document.querySelector("#persona_set_image_button");if(o){o.click();return}return}const e=document.querySelector("#user_avatar_block .avatar_upload");if(e)e.click();else{const a=document.querySelector("#avatar_upload_overwrite");a&&(a.value=""),document.querySelector("#avatar_upload_file")?.click()}}function me(t){if(!t||typeof t!="object")return[];if(typeof r.hostPersonasModule?.getDedicatedPersonaEntriesFromCharacter=="function")try{const a=r.hostPersonasModule.getDedicatedPersonaEntriesFromCharacter(t);if(Array.isArray(a))return a}catch{}const e=t?.data?.extensions?.luker?.dedicated_personas;if(Array.isArray(e))return e;if(typeof t?.json_data=="string"&&t.json_data.trim())try{const a=JSON.parse(t.json_data)?.data?.extensions?.luker?.dedicated_personas;if(Array.isArray(a))return a}catch{}return[]}function st(){let t=null;try{t=Y()}catch{}const e=t?.powerUserSettings||globalThis.power_user||{},a=e.personas&&typeof e.personas=="object"?e.personas:{},s=e.persona_descriptions&&typeof e.persona_descriptions=="object"?e.persona_descriptions:{},o=Array.isArray(t?.characters)&&t.characters.length>0?t.characters:r.cachedHostCharacters,n=Yt(),i=new Map(n.map($=>[$.avatar,$])),l=new Map(n.map($=>[$.name.toLowerCase(),$])),d=Array.isArray(t?.groups)?t.groups:[],b=new Map(d.map($=>[String($.id),String($.name||$.id)])),p=bt(),u=new Map,h=r.diskAvatarFetched&&r.diskAvatarSet instanceof Set&&r.diskAvatarSet.size>0;let k=0,f=0;for(const[$,E]of Object.entries(a)){const g=String($||"").trim();if(!g)continue;const A=g===p;if(h&&!r.diskAvatarSet.has(g)&&!A){k++;continue}const _=s[g]||{},L=String(_.lorebook||A&&e.persona_description_lorebook||""),N=Array.isArray(_.connections)?_.connections:[];u.set(g,{avatarId:g,name:String(E||g),description:String(_.description??(A?e.persona_description??"":"")),lorebook:L,position:_.position,depth:_.depth,role:_.role,title:String(_.title??""),connections:N,lukerDedicatedChars:[],isLukerCharacterOnly:!1,avatarUrl:Ce(g),isActive:A})}const S=($,E,g)=>{if(u.has($))return u.get($);const A=String(E||"").trim().toLowerCase(),_=String(g||"").trim();if(!A)return null;for(const L of u.values())if(L.name.trim().toLowerCase()===A&&L.description.trim()===_)return L;for(const L of u.values())if(L.name.trim().toLowerCase()===A&&(!_||!L.description.trim()))return L;return null};for(const $ of o){const E=String($?.name||"").trim(),g=String($?.avatar||"").trim();if(!E)continue;const A=me($);for(const _ of A){const L=String(_?.avatar||"").trim(),N=String(_?.name||L).trim();if(!L&&!N)continue;const c=String(_?.description??""),m=!!(L&&L===p),w=S(L,N,c);if(w)w.avatarId!==L&&f++,w.lukerDedicatedChars.includes(E)||w.lukerDedicatedChars.push(E),!w.description&&c&&(w.description=c),!w.lorebook&&_.lorebook&&(w.lorebook=String(_.lorebook)),m&&(w.isActive=!0);else{const C=L||`luker_dedicated__${E}__${N}.png`;if(h&&L&&!r.diskAvatarSet.has(L)&&!c.trim()&&!m){k++;continue}u.set(C,{avatarId:C,name:N||C,description:String(c||(m?e.persona_description??"":"")),lorebook:String(_.lorebook||m&&e.persona_description_lorebook||""),position:_.position,depth:_.depth,role:_.role,title:String(_.title??""),connections:[],lukerDedicatedChars:[E],lukerCharacterAvatars:g?[g]:[],isLukerCharacterOnly:!0,avatarUrl:Ce(C),isActive:m})}}}if(r.lastExcludedOrphanCount=k,r.lastMergedDuplicateCount=f,document.querySelectorAll("#user_avatar_block .avatar-container[data-avatar-id]").forEach($=>{const E=$.getAttribute("data-avatar-id");if(!E)return;const g=$.querySelector(".ch_name")?.textContent?.trim()||$.getAttribute("title")||E,A=$.querySelector(".ch_description")?.textContent?.trim()||"",_=Ce(E),L=$.classList.contains("selected")||E===p,N=s[E]||{};if(!u.has(E))u.set(E,{avatarId:E,name:g,description:String(N.description??A),lorebook:String(N.lorebook??""),title:String(N.title??""),connections:Array.isArray(N.connections)?N.connections:[],lukerDedicatedChars:[],isLukerCharacterOnly:!1,avatarUrl:_,isActive:L});else{const c=u.get(E);L&&(c.isActive=!0),_&&(c.avatarUrl=_)}}),!(typeof r.hostPersonasModule?.getDedicatedPersonaEntriesFromCharacter=="function"||typeof r.hostPersonasModule?.setCharacterDedicatedPersonaEntries=="function")&&h){for(const $ of r.diskAvatarSet)if(!u.has($)){const E=s[$]||{},g=$==="user-default.png"||$===p&&t?.name1?String(t?.name1||"User"):$.replace(/\.(png|webp|jpg|jpeg|gif)$/i,"");u.set($,{avatarId:$,name:String(a[$]||g),description:String(E.description??($===p?e.persona_description??"":"")),lorebook:String(E.lorebook??($===p?e.persona_description_lorebook??"":"")),title:String(E.title??""),connections:Array.isArray(E.connections)?E.connections:[],lukerDedicatedChars:[],isLukerCharacterOnly:!1,avatarUrl:Ce($),isActive:$===p})}}const y=[...u.values()];for(const $ of y){const E=lt($.avatarId),g=new Set(E.boundCharacters.filter(Boolean));for(const A of $.lukerDedicatedChars||[])A&&g.add(A);for(const A of $.connections)if(A?.id){if(A.type==="character"){const _=i.get(A.id)?.name||String(A.id).replace(/\.(png|webp|jpg|jpeg)$/i,"");_&&g.add(_)}else if(A.type==="group"){const _=b.get(String(A.id));_&&g.add(_)}}E.boundCharacters=[...g],$.meta=E,$.resolvedChars=E.boundCharacters.map(A=>{const _=l.get(A.toLowerCase());return{name:A,avatar:_?.avatar||"",avatarUrl:_?.avatarUrl||"",isCurrent:!!_?.isCurrent}})}return y}function ra(t){return Tt(String(t||"").replaceAll("/","·"))}function Ee(t){const e=new Map;for(const a of t||[]){const s=ra(a?.name);if(!s)continue;const o=s.toLowerCase();e.has(o)||e.set(o,{name:s,keyLower:o,members:[]}),e.get(o).members.push(a)}return[...e.values()].filter(a=>a.members.length>=2).sort((a,s)=>s.members.length!==a.members.length?s.members.length-a.members.length:a.name.localeCompare(s.name,"zh-CN"))}function Ns(t){const e=Q(),a=Array.isArray(t)?t:st(),s=Ee(a);if(s.length===0)return{groupCount:0,memberCount:0};const o=[...new Set(e.groups.filter(Boolean))];let n=0,i=0;for(const l of s){const d=o.find(p=>{const u=nt(p);return p.toLowerCase()===l.keyLower||u.isSubgroup&&u.child.toLowerCase()===l.keyLower})||l.name;e.groups.includes(d)||e.groups.push(d),Array.isArray(e.excludedAutoSameNames)&&(e.excludedAutoSameNames=e.excludedAutoSameNames.filter(p=>String(p||"").trim().toLowerCase()!==l.keyLower));for(const p of l.members)Jt(lt(p.avatarId),d),i++;r.collapsedSections.delete(`group:${d}`);const b=nt(d);b.isSubgroup&&r.collapsedSections.delete(`gparent:${b.parent}`),n++}return $t(),F(),O(),{groupCount:n,memberCount:i}}function Xt(t){const e=Q(),a=Yt(),s=new Map(a.map(f=>[f.name.toLowerCase(),f])),o=At(),n=new Map;for(const f of t)for(const S of f.meta.boundCharacters){const y=String(S||"").trim();if(!y)continue;const $=y.toLowerCase();if(!n.has($)){const E=s.get($);n.set($,{id:`char:${y}`,type:"character",name:E?.name||y,avatarUrl:E?.avatarUrl||"",isCurrentChar:!!(o&&o.name.toLowerCase()===$),members:[]})}n.get($).members.push(f)}const i=[...n.values()].sort((f,S)=>f.isCurrentChar!==S.isCurrentChar?f.isCurrentChar?-1:1:S.members.length!==f.members.length?S.members.length-f.members.length:f.name.localeCompare(S.name,"zh-CN")),l=new Set(e.groups.filter(Boolean));for(const f of t)for(const S of it(f.meta))l.add(S);const d=Ee(t),b=new Map,p=new Map;if(e.autoGroupSameName&&d.length>0){const f=new Set((e.excludedAutoSameNames||[]).map(y=>String(y||"").trim().toLowerCase())),S=[...l];for(const y of d){const $=S.find(E=>{const g=nt(E);return E.toLowerCase()===y.keyLower||g.isSubgroup&&g.child.toLowerCase()===y.keyLower});$?(b.set(y.keyLower,$),p.set($,{bucket:y,isAutoOnly:!1})):f.has(y.keyLower)||(l.add(y.name),b.set(y.keyLower,y.name),p.set(y.name,{bucket:y,isAutoOnly:!0}))}}const u=new Set,h=wa([...l],Array.isArray(e.wardrobeGroupOrder)?e.wardrobeGroupOrder:[]).map(f=>{const S=p.get(f)||null,y=t.filter(E=>{if(He(E.meta,f))return!0;if(e.autoGroupSameName){const g=ra(E.name).toLowerCase();if(g&&b.get(g)===f)return!0}return!1});for(const E of y)u.add(E.avatarId);const $=y.find(E=>E.isActive)||y[0]||null;return{id:`group:${f}`,type:"group",name:f,isSameNameGroup:!!S,isAutoSameNameOnly:!!S?.isAutoOnly,repAvatarUrl:S&&$?$.avatarUrl:"",members:y}}),k=t.filter(f=>f.meta.boundCharacters.length===0&&!u.has(f.avatarId));return{characterGroups:i,customGroups:h,ungroupedMembers:k,sameNameBuckets:d}}async function Pt(t,e,{skipRefresh:a=!1}={}){const s=String(e||"").trim();if(!t||!s)return;const o=lt(t);o.boundCharacters.some(n=>n.toLowerCase()===s.toLowerCase())||o.boundCharacters.push(s);try{const n=Y(),i=Array.isArray(n.characters)&&n.characters.length>0?n.characters:r.cachedHostCharacters,l=At()?.avatar||"",d=i.filter(u=>String(u?.name||"").trim().toLowerCase()===s.toLowerCase()).sort((u,h)=>u?.avatar===l?-1:h?.avatar===l?1:0),b=n.powerUserSettings||globalThis.power_user;if(b){b.persona_allow_multi_connections=!0;const u=document.querySelector("#persona_allow_multi_connections");u&&(u.checked=!0)}const p=typeof r.hostPersonasModule?.setCharacterDedicatedPersonaEntries=="function";for(const u of d)if(p)me(u).length>0&&Object.values(Q().profiles||{}).filter(h=>Array.isArray(h?.boundCharacters)&&h.boundCharacters.some(k=>String(k||"").trim().toLowerCase()===s.toLowerCase())).length>=2&&await r.hostPersonasModule.setCharacterDedicatedPersonaEntries(u.avatar,[],{restoreRemovedToGlobal:!0});else if(u?.avatar&&b){b.persona_descriptions||(b.persona_descriptions={}),b.persona_descriptions[t]||(b.persona_descriptions[t]={description:"",position:0,depth:2,role:0,lorebook:"",title:"",connections:[]}),Array.isArray(b.persona_descriptions[t].connections)||(b.persona_descriptions[t].connections=[]);const h=b.persona_descriptions[t].connections;h.some(k=>k.type==="character"&&k.id===u.avatar)||h.push({type:"character",id:u.avatar})}a||(r.hostPersonasModule?.updatePersonaConnectionsAvatarList?.(),r.hostPersonasModule?.updatePersonaUIStates?.())}catch{}a||(F(),O(),B())}async function Zt(t,e,{skipRefresh:a=!1}={}){const s=String(e||"").trim();if(!t||!s)return;const o=lt(t);o.boundCharacters=o.boundCharacters.filter(n=>n.toLowerCase()!==s.toLowerCase());try{const n=Y(),i=Array.isArray(n.characters)&&n.characters.length>0?n.characters:r.cachedHostCharacters,l=At()?.avatar||"",d=i.filter(p=>String(p?.name||"").trim().toLowerCase()===s.toLowerCase()).sort((p,u)=>p?.avatar===l?-1:u?.avatar===l?1:0),b=n.powerUserSettings||globalThis.power_user;for(const p of d){if(p?.avatar&&typeof r.hostPersonasModule?.setCharacterDedicatedPersonaEntries=="function"){const u=me(p),h=u.filter(k=>String(k?.avatar||"").trim()!==t);h.length!==u.length&&await r.hostPersonasModule.setCharacterDedicatedPersonaEntries(p.avatar,h,{restoreRemovedToGlobal:!0})}p?.avatar&&Array.isArray(b?.persona_descriptions?.[t]?.connections)&&(b.persona_descriptions[t].connections=b.persona_descriptions[t].connections.filter(u=>!(u.type==="character"&&u.id===p.avatar)))}a||(r.hostPersonasModule?.updatePersonaConnectionsAvatarList?.(),r.hostPersonasModule?.updatePersonaUIStates?.())}catch{}a||(F(),O(),B())}function Ft(){const t=new Set(st().map(e=>e.avatarId));for(const e of[...r.multiSelectedIds])t.has(e)||r.multiSelectedIds.delete(e);return[...r.multiSelectedIds]}function be(){const t=r.multiSelectedIds.size,e=t>0;document.querySelectorAll("#st_pw_inline_left_panel .st-pw-persona-item[data-avatar-id], #stm_pw_wardrobe_modal .st-pw-persona-item[data-avatar-id]").forEach(a=>{const s=a.getAttribute("data-avatar-id")||"",o=r.multiSelectedIds.has(s);a.classList.toggle("is-multi-checked",o);const n=a.querySelector(".st-pw-multi-check");n&&n.checked!==o&&(n.checked=o)}),document.querySelectorAll(".st-pw-multi-count-num").forEach(a=>{a.textContent=String(t)}),document.querySelectorAll(".st-pw-toggle-multi-btn").forEach(a=>{r.multiSelectMode?(a.classList.add("is-active-mode"),a.innerHTML=`<i class="fa-solid fa-check-double"></i> 完成${t>0?` (${t})`:""}`):(a.classList.remove("is-active-mode"),a.innerHTML='<i class="fa-solid fa-square-check"></i> 多选')}),document.querySelectorAll(".st-pw-multi-group-select, .st-pw-multi-char-select, .st-pw-multi-book-select, .st-pw-multi-fav-on, .st-pw-multi-fav-off, .st-pw-multi-export, .st-pw-multi-delete, .st-pw-multi-clear, [data-pw-needs-selection]").forEach(a=>{a.disabled=!e}),document.querySelectorAll("[data-pw-bulk-gate]").forEach(a=>a.setAttribute("aria-disabled",String(!e)))}async function Ua(t){const e=Ft();if(e.length===0)return;const a=Q();if(t==="__new__"){It({mode:"create_group",preselectedIds:e,onSaved:()=>{r.multiSelectedIds.clear(),B()}});return}if(t==="__ungroup__"){for(const o of e)Ht(lt(o),[]);r.multiSelectedIds.clear(),F(),O(),B(),globalThis.toastr?.success?.(`已清空 ${e.length} 个 User 的全部自定义分组`);return}if(String(t||"").startsWith("remove:")){const o=String(t).slice(7).trim();if(!o)return;for(const n of e)ce(lt(n),o);r.multiSelectedIds.clear(),F(),O(),B(),globalThis.toastr?.success?.(`已将 ${e.length} 个 User 从分组「${o}」移出`);return}const s=String(t||"").replace(/^add:/,"").trim();if(s){a.groups.includes(s)||a.groups.push(s);for(const o of e)Jt(lt(o),s);r.collapsedSections.delete(`group:${s}`),$t(),r.multiSelectedIds.clear(),F(),O(),B(),globalThis.toastr?.success?.(`已将 ${e.length} 个 User 加入分组「${s}」`)}}async function ja(t){const e=Ft();if(e.length===0||!t)return;if(t==="__clear_all_chars__"){if(!await St("批量解绑角色卡",`确定清空所选 ${e.length} 个 User 身上的全部角色连线/绑定吗？`))return;const s=st(),o=new Map(s.map(n=>[n.avatarId,n]));for(const n of e){const i=[...o.get(n)?.meta?.boundCharacters||[]];for(const d of i)await Zt(n,d,{skipRefresh:!0});const l=lt(n);l.boundCharacters=[];try{const d=Y().powerUserSettings||globalThis.power_user;Array.isArray(d?.persona_descriptions?.[n]?.connections)&&(d.persona_descriptions[n].connections=[])}catch{}}r.hostPersonasModule?.updatePersonaConnectionsAvatarList?.(),r.hostPersonasModule?.updatePersonaUIStates?.(),r.multiSelectedIds.clear(),F(),O(),B(),globalThis.toastr?.success?.(`已清空 ${e.length} 个 User 的全部角色绑定`);return}let a=t;if(t==="__custom_char__"){const s=await ie("批量绑定到角色名","",{subtitle:`将选中的 ${e.length} 个 User 绑定到同一角色组`,placeholder:"输入角色名称…"});if(!s||!s.trim())return;a=s.trim()}await yt();for(const s of e)await Pt(s,a,{skipRefresh:!0});r.hostPersonasModule?.updatePersonaConnectionsAvatarList?.(),r.hostPersonasModule?.updatePersonaUIStates?.(),r.collapsedSections.delete(`char:${a}`),$t(),r.multiSelectedIds.clear(),F(),O(),B(),globalThis.toastr?.success?.(`已将 ${e.length} 个 User 绑定到角色「${a}」`)}async function Us(t){if(!t)return!1;const e=st().find(o=>o.avatarId===t),a=[...e?.meta?.boundCharacters||[]];if(a.length===0||!await St("清空绑定角色卡",`确定清空「${e?.name||t}」绑定的全部 ${a.length} 张角色卡吗？`))return!1;await yt();for(const o of a)await Zt(t,o,{skipRefresh:!0});const s=lt(t);s.boundCharacters=[];try{const o=Y().powerUserSettings||globalThis.power_user;Array.isArray(o?.persona_descriptions?.[t]?.connections)&&(o.persona_descriptions[t].connections=[])}catch{}return r.expandedBoundCharsForAvatar.delete(t),r.hostPersonasModule?.updatePersonaConnectionsAvatarList?.(),r.hostPersonasModule?.updatePersonaUIStates?.(),F(),O(),B(),globalThis.toastr?.success?.(`已清空「${e?.name||t}」的 ${a.length} 个角色绑定`),!0}async function Ra(t){const e=Ft();if(e.length===0||!t)return;const a=t==="__clear_book__"?"":String(t).trim();await yt();for(const s of e)await Le(s,{lorebook:a});F(),O(),B(),globalThis.toastr?.success?.(a?`已为 ${e.length} 个 User 批量绑定主世界书「${a}」`:`已解绑 ${e.length} 个 User 的主世界书`)}function Oa(t){const e=Ft();if(e.length!==0){for(const a of e){const s=lt(a);s.favorite=!!t}F(),O(),B(),globalThis.toastr?.success?.(t?`已批量收藏 ${e.length} 个 User`:`已取消 ${e.length} 个 User 的收藏`)}}async function Da(t=null){const e=t?[t]:Ft();if(e.length===0)return;const a=bt(),s=[],o=[];for(const f of e)f==="user-default.png"||f===a||f.startsWith("luker_dedicated__")?s.push(f):o.push(f);if(o.length===0){globalThis.toastr?.warning?.("当前正在使用的人设与系统默认人设受保护，不可在批量操作中直接删除");return}const n=st(),i=new Map(n.map(f=>[f.avatarId,f.name])),l=o.slice(0,6).map(f=>i.get(f)||f).join("、"),d=s.length>0?`
（已自动跳过 ${s.length} 个当前使用中/默认保护人设）`:"";if(!await St(t?"删除人设":`批量删除 ${o.length} 个人设`,`确定永久删除「${l}${o.length>6?"…":""}」共 ${o.length} 个人设及其头像吗？此操作不可撤销！${d}`))return;const b=Y(),p=typeof b.getRequestHeaders=="function"?b.getRequestHeaders():{"Content-Type":"application/json"},u=b.powerUserSettings||globalThis.power_user||{},h=Q();let k=0;for(const f of o)if(f!==bt())try{(await fetch("/api/avatars/delete",{method:"POST",headers:p,body:JSON.stringify({avatar:f})})).ok&&(k++,u.personas&&delete u.personas[f],u.persona_descriptions&&delete u.persona_descriptions[f],u.default_persona===f&&(u.default_persona=null),delete h.profiles[f],h.avatarUrlCache&&delete h.avatarUrlCache[f],r.multiSelectedIds.delete(f))}catch(S){console.warn(`[${tt}] 批量删除 ${f} 跳过:`,S)}await ft();try{await r.hostPersonasModule?.getUserAvatars?.(!0,bt())}catch{}if(F(),O(),B(),k===0){globalThis.toastr?.warning?.("未删除任何人设，请确认它没有在使用中。");return}globalThis.toastr?.success?.(`已删除 ${k} 个人设${s.length?`（保留 ${s.length} 个受保护项）`:""}`)}async function he(t,{allowChatAutoLock:e=!1}={}){if(!t)return!1;await yt();const a=st().find(y=>y.avatarId===t),s=()=>{try{const y=lt(t);y.lastUsedAt=Date.now(),O()}catch{}},o=Y(),n=o?.powerUserSettings||globalThis.power_user,i=o?.chatMetadata||globalThis.chat_metadata,l=!e&&!!(i&&typeof i=="object"),d=l?Object.hasOwn(i,"persona"):!1,b=l?i.persona:void 0,p=l?Object.hasOwn(i,"last_user_persona"):!1,u=l&&i.last_user_persona?structuredClone(i.last_user_persona):void 0,h=l?Object.hasOwn(i,"luker_last_user_persona"):!1,k=l&&i.luker_last_user_persona?structuredClone(i.luker_last_user_persona):void 0,f=n?.persona_auto_lock,S=()=>{l&&(n&&(n.persona_auto_lock=f),i&&(d?i.persona=b:delete i.persona,p?i.last_user_persona=u:delete i.last_user_persona,h?i.luker_last_user_persona=k:delete i.luker_last_user_persona))};l&&n&&(n.persona_auto_lock=!1);try{if(typeof r.hostPersonasModule?.setUserAvatar=="function")return await r.hostPersonasModule.setUserAvatar(t,l?{syncChatPersona:!1}:void 0),S(),s(),globalThis.toastr?.success?.(`已切换：${a?.name||t}`),B(),!0;const y=CSS.escape?CSS.escape(t):t.replaceAll('"','\\"'),$=document.querySelector(`#user_avatar_block .avatar-container[data-avatar-id="${y}"]`);if($)return $.click(),S(),s(),globalThis.toastr?.success?.(`已切换：${a?.name||t}`),B(),!0;try{if(typeof o.executeSlashCommandsWithOptions=="function")return await o.executeSlashCommandsWithOptions(`/persona-set mode=lookup "${t}"`),S(),s(),globalThis.toastr?.success?.(`已切换：${a?.name||t}`),B(),!0}catch(E){console.warn(`[${tt}] /persona-set 切换失败:`,E)}}finally{S()}return!1}async function Le(t,{description:e,lorebook:a}){try{const s=Y(),o=s.powerUserSettings||globalThis.power_user,n=t===bt(),i=!!(o?.personas&&Object.hasOwn(o.personas,t));if(o&&((i||!o.persona_descriptions?.[t])&&(o.persona_descriptions||(o.persona_descriptions={}),i&&!o.persona_descriptions[t]&&(o.persona_descriptions[t]={description:"",position:0,depth:2,role:0,lorebook:"",title:"",connections:[]})),e!==void 0&&(o.persona_descriptions?.[t]&&(o.persona_descriptions[t].description=e),n&&(o.persona_description=e)),a!==void 0&&(o.persona_descriptions?.[t]&&(o.persona_descriptions[t].lorebook=a),n&&(o.persona_description_lorebook=a))),typeof r.hostPersonasModule?.setCharacterDedicatedPersonaEntries=="function"){const l=Array.isArray(s.characters)?s.characters:[];for(const d of l){if(!d?.avatar)continue;const b=me(d),p=b.findIndex(u=>String(u?.avatar||"").trim()===t);if(p!==-1){const u=b.map((h,k)=>k!==p?h:{...h,...e!==void 0?{description:e}:{},...a!==void 0?{lorebook:a}:{}});await r.hostPersonasModule.setCharacterDedicatedPersonaEntries(d.avatar,u)}}}if(n){if(e!==void 0){const l=document.querySelector("#persona_description");l&&l.value!==e&&(l.value=e,l.dispatchEvent(new Event("input",{bubbles:!0})))}if(a!==void 0){const l=document.querySelector("#persona_lore_button");l&&l.classList.toggle("world_set",!!a);const d=document.querySelector("#persona_description_lorebook");d&&(d.value=a||"")}r.hostPersonasModule?.setPersonaDescription?.()}return O(),B(),!0}catch(s){return console.error(`[${tt}] 更新 Persona 数据失败:`,s),!1}}async function Wa(t,e,a=null){const s=String(e||"").trim();if(!t||!s)return null;let o=t.description||"";if(t.isActive){const l=document.querySelector("#persona_description");l&&typeof l.value=="string"&&(o=l.value)}const n=t.lorebook||"",i={};if(n)try{const l=await we(n);for(const[d,b]of Object.entries(l?.entries||{}))b&&typeof b=="object"&&(i[d]={disable:!!b.disable,constant:!!b.constant})}catch(l){console.warn(`[${tt}] 快照读取主世界书条目状态跳过:`,l)}return{id:a||`preset_${Date.now()}_${Math.random().toString(36).slice(2,6)}`,name:s,updatedAt:Date.now(),description:o,lorebook:n,primaryEntryStates:i,extraWorldbooks:structuredClone(t.meta.extraWorldbooks||[]),traits:structuredClone(t.meta.traits||[])}}async function Ie(t,e){if(!t)return!1;const a=lt(t.avatarId),s=a.presets.find(l=>l.id===e);if(!s)return!1;a.extraWorldbooks=structuredClone(s.extraWorldbooks||[]),a.traits=structuredClone(s.traits||[]),a.activePresetId=s.id;const o=s.lorebook!==void 0?s.lorebook:t.lorebook,n=s.description!==void 0?s.description:t.description;Le(t.avatarId,{description:n,lorebook:o});const i=s.primaryEntryStates;if(o&&i&&typeof i=="object"&&Object.keys(i).length>0)try{const l=await we(o);let d=!1;for(const[b,p]of Object.entries(i))l?.entries?.[b]&&p&&(!!l.entries[b].disable!=!!p.disable&&(l.entries[b].disable=!!p.disable,d=!0),!!l.entries[b].constant!=!!p.constant&&(l.entries[b].constant=!!p.constant,d=!0));d&&await Mt(o,l)}catch(l){console.warn(`[${tt}] 还原快照主世界书条目开关失败:`,l)}return O(),B(),globalThis.toastr?.success?.(`已切换至状态快照「${s.name}」`),!0}async function oa(t,{customName:e="",fromPreset:a=null}={}){if(!t)return null;await yt();const s=a?`${t.name} (${a.name})`:`${t.name} (变体)`,o=e||await ie("输入克隆出的新 User 变体名称",s,{subtitle:"将连同头像、头像轮换、世界书、随身设定与状态快照完整克隆"});if(!o||!o.trim())return null;const n=o.trim(),i=n.replace(/[^a-zA-Z0-9]/g,"").slice(0,20)||"variant",l=`${Date.now()}-${i}.png`,d=Y(),b=d.powerUserSettings;try{let g=null;for(const A of[t.avatarUrl,`/User Avatars/${encodeURIComponent(t.avatarId)}`,"/img/ai4.png"])if(A)try{const _=await fetch(A);if(_.ok){g=await _.blob();break}}catch{}if(g){const A=new File([g],"avatar.png",{type:g.type||"image/png"}),_=new FormData;_.append("avatar",A),_.append("overwrite_name",l);const L=typeof d.getRequestHeaders=="function"?{...d.getRequestHeaders({omitContentType:!0})}:{};delete L["Content-Type"],delete L["content-type"],await fetch("/api/avatars/upload",{method:"POST",headers:L,cache:"no-cache",body:_})}}catch(g){console.warn(`[${tt}] 克隆头像上传警告（将继续写入人设记录）:`,g)}const p=a&&a.description!==void 0?a.description:t.description||"",u=a&&a.lorebook!==void 0?a.lorebook:t.lorebook||"",h=b?.persona_descriptions?.[t.avatarId]||{},k=h.position??0,f=h.depth??2,S=h.role??0;if(typeof r.hostPersonasModule?.initPersona=="function")try{await r.hostPersonasModule.initPersona(l,n,p,"",{position:k,depth:f,role:S,lorebook:u})}catch{}b&&(b.personas||(b.personas={}),b.persona_descriptions||(b.persona_descriptions={}),b.personas[l]=n,b.persona_descriptions[l]={description:p,position:k,depth:f,role:S,lorebook:u,title:"",connections:structuredClone(h.connections||[])});const y=Q(),$=t.meta,E=it($);y.profiles[l]={favorite:!!$.favorite,group:E[0]||"",groups:[...E],tags:[...$.tags||[]],boundCharacters:[...$.boundCharacters||[]],note:$.note||"",extraWorldbooks:structuredClone(a?a.extraWorldbooks||[]:$.extraWorldbooks||[]),traits:structuredClone(a?a.traits||[]:$.traits||[]),presets:structuredClone($.presets||[]),activePresetId:a?a.id:$.activePresetId||""};for(const g of $.boundCharacters||[])await Pt(l,g);ps(t.avatarId,l),O(),r.diskAvatarSet instanceof Set&&r.diskAvatarSet.add(l),await ft();try{await r.hostPersonasModule?.getUserAvatars?.(!0,l)}catch{}return r.selectedAvatarId=l,B(),globalThis.toastr?.success?.(`已完整克隆变体「${n}」`),l}function js(t,e){const a=typeof e=="string"?e:JSON.stringify(e,null,2),s=new Blob([a],{type:"application/json"}),o=URL.createObjectURL(s),n=document.createElement("a");n.href=o,n.download=t,n.style.display="none",document.body.appendChild(n),n.click(),n.remove(),setTimeout(()=>URL.revokeObjectURL(o),3e5)}function Rs(t){return new Promise((e,a)=>{if(typeof FileReader=="function"){const s=new FileReader;s.onload=()=>e(String(s.result||"")),s.onerror=()=>a(s.error||new Error("FileReader 读取失败")),s.readAsDataURL(t);return}t.arrayBuffer().then(s=>{const o=new Uint8Array(s);let n="";for(let l=0;l<o.length;l++)n+=String.fromCharCode(o[l]);const i=typeof btoa=="function"?btoa(n):globalThis.Buffer?.from(s).toString("base64")||"";e(`data:${t.type||"image/png"};base64,${i}`)}).catch(a)})}function Os(t){const e=String(t||"").trim().match(/^data:([^;,]+)?(;base64)?,(.*)$/s);if(!e)return null;const a=e[1]||"image/png",s=!!e[2],o=e[3]||"";try{if(s){const n=typeof atob=="function"?atob(o):globalThis.Buffer?.from(o,"base64").toString("binary")||"",i=new Uint8Array(n.length);for(let l=0;l<n.length;l++)i[l]=n.charCodeAt(l);return new Blob([i],{type:a})}return new Blob([decodeURIComponent(o)],{type:a})}catch{return null}}async function Ds(t){const e=/^https?:\/\//i.test(String(t.avatarUrl||""))?String(t.avatarUrl):"";if(String(t.avatarUrl||"").startsWith("data:image/")&&!ht(t.avatarUrl))return{avatarDataUri:t.avatarUrl,externalAvatarUrl:e};const a=[`/User Avatars/${encodeURIComponent(t.avatarId)}`,t.avatarUrl].filter(Boolean);for(const s of a)try{const o=await fetch(s);if(!o.ok)continue;const n=await o.blob();if(!n||n.size<=68)continue;const i=await Rs(n);if(i&&!ht(i))return{avatarDataUri:i,externalAvatarUrl:e}}catch{}return{avatarDataUri:"",externalAvatarUrl:e}}function Ws(t,e){if(document.querySelector("dialog.st-pw-share-options[open]"))return Promise.resolve(null);Se();const a=document.createElement("dialog");return a.className="st-pw-share-options",a.setAttribute("aria-labelledby","st-pw-share-options-title"),a.innerHTML=`
    <form method="dialog">
      <h3 id="st-pw-share-options-title">导出人设分享包</h3>
      <p>人设和头像会照常导出。还想一起带走什么？</p>
      ${t?`<label><input type="checkbox" name="worldbooks"><span>关联世界书 <small>${t} 本</small></span></label>`:""}
      ${e?`<label><input type="checkbox" name="rotation"><span>头像轮换池 <small>${e} 张图片及轮换设置 · 文件会变大</small></span></label>`:""}
      <footer>
        <button type="button" class="menu_button st-pw-mini-btn" autofocus>取消</button>
        <button type="submit" class="menu_button st-pw-mini-btn st-pw-primary-btn" value="export">导出</button>
      </footer>
    </form>`,document.body.append(a),new Promise(s=>{a.querySelector('button[type="button"]').addEventListener("click",()=>a.close()),a.addEventListener("close",()=>{const o=a.returnValue==="export"?{worldbooks:a.querySelector('input[name="worldbooks"]')?.checked===!0,rotation:a.querySelector('input[name="rotation"]')?.checked===!0}:null;a.remove(),s(o)},{once:!0});try{a.showModal()}catch{a.remove(),globalThis.toastr?.error?.("当前浏览器无法打开导出选项"),s(null)}})}async function na(t){const e=(Array.isArray(t)?t:[t]).map(y=>String(y||"").trim()).filter(Boolean);if(e.length===0)return globalThis.toastr?.warning?.("请先选择要导出的 User 人设"),!1;const a=st(),s=new Map(a.map(y=>[y.avatarId,y])),o=e.map(y=>s.get(y)).filter(Boolean);if(o.length===0)return globalThis.toastr?.warning?.("未找到要导出的 User 人设"),!1;const n=new Set;for(const y of o){y.lorebook&&n.add(y.lorebook);for(const $ of y.meta?.extraWorldbooks||[])$?.name&&n.add($.name);for(const $ of y.meta?.presets||[])$?.lorebook&&n.add($.lorebook)}const i=new Map(o.map(y=>[y.avatarId,ba({kind:"persona",id:y.avatarId})])),l=new Set([...i.values()].flatMap(y=>y.images.map($=>$.path))).size,d=l?await Ws(n.size,l):{rotation:!1,worldbooks:n.size>0&&await St("附带打包关联世界书？",`所选人设关联了 ${n.size} 本世界书。点「确定」一并打包；点「取消」只导出人设和头像。`)};if(!d)return!1;const b=d.rotation?gs():null,p=Y().powerUserSettings||globalThis.power_user||{},u=[];for(const y of o){let $=y.description||"";if(y.isActive){const L=document.querySelector("#persona_description");L&&typeof L.value=="string"&&($=L.value)}const E=p.persona_descriptions?.[y.avatarId]||{},{avatarDataUri:g,externalAvatarUrl:A}=await Ds(y);let _;if(b)try{_=await b.add(i.get(y.avatarId))}catch(L){return globalThis.toastr?.error?.(`没有导出分享包：${L.message}。也可以取消勾选头像轮换池再导出。`),!1}u.push({name:y.name,..._?{avatarRotation:_}:{},originalAvatarId:y.avatarId,avatarDataUri:g,externalAvatarUrl:A,description:$,lorebook:y.lorebook||"",position:E.position??0,depth:E.depth??2,role:E.role??0,title:E.title??y.title??"",profile:{favorite:!!y.meta?.favorite,group:it(y.meta)[0]||"",groups:[...it(y.meta)],tags:[...y.meta?.tags||[]],note:y.meta?.note||"",extraWorldbooks:structuredClone(y.meta?.extraWorldbooks||[]),traits:structuredClone(y.meta?.traits||[]),presets:structuredClone(y.meta?.presets||[]),activePresetId:y.meta?.activePresetId||""}})}const h={};if(d.worldbooks)for(const y of n)try{const $=await we(y);$&&typeof $=="object"&&(h[y]=$)}catch($){console.warn(`[${tt}] 导出分享包读取世界书「${y}」跳过:`,$)}const k={format:"st-persona-wardrobe-share-pack",version:1,exportedAt:new Date().toISOString(),personas:u,bundledWorldbooks:h,...b?.assets.length?{rotationImages:b.assets}:{}},f=new Date().toISOString().slice(0,10);let S=`persona-share-pack-${u.length}items-${f}.json`;return u.length===1&&(S=`persona-share-${String(u[0].name||"user").replace(/[\\/:*?"<>|]/g,"_").trim().slice(0,32)||"user"}.json`),js(S,k),globalThis.toastr?.success?.(`已导出 ${u.length} 个人设分享包${Object.keys(h).length?`（含 ${Object.keys(h).length} 本世界书）`:""}${b?.assets.length?`（含 ${b.assets.length} 张轮换图片）`:""}`),!0}async function Fa(t){if(!t||typeof t!="object")throw new Error("无效的 JSON 文件内容");if(!Array.isArray(t.personas)&&t.profiles&&typeof t.profiles=="object"){const p=Q();return Array.isArray(t.groups)&&(p.groups=[...new Set([...p.groups,...t.groups])]),Object.assign(p.profiles,t.profiles),F(),O(),B(),globalThis.toastr?.success?.("检测到整库配置备份，已合并恢复分组与配置"),[]}if(!Array.isArray(t.personas)||t.personas.length===0)throw new Error("分享包中未找到有效的人设数据 (personas)");await yt();const e=Y(),a=e.powerUserSettings||globalThis.power_user,s=Q();let o=0;if(t.bundledWorldbooks&&typeof t.bundledWorldbooks=="object"){const p=new Set(Xe());for(const[u,h]of Object.entries(t.bundledWorldbooks)){const k=String(u||"").trim();if(!(!k||!h||typeof h!="object")&&!p.has(k))try{await Mt(k,h),p.add(k),o++}catch(f){console.warn(`[${tt}] 导入附带世界书「${k}」跳过:`,f)}}}const n=ys(t.rotationImages,bs);let i=0;const l=[],d=Date.now();for(let p=0;p<t.personas.length;p++){const u=t.personas[p];if(!u||typeof u!="object")continue;const h=String(u.name||`导入人设_${p+1}`).trim()||`导入人设_${p+1}`,k=h.replace(/[^a-zA-Z0-9]/g,"").slice(0,18)||"persona",f=`${d+p}-${k}.png`;let S=u.avatarDataUri?Os(u.avatarDataUri):null,y=!!(S&&S.size>68);if(!S)try{const C=await fetch("/img/ai4.png");C.ok&&(S=await C.blob())}catch{}if(S)try{const C=new File([S],"avatar.png",{type:S.type||"image/png"}),P=new FormData;P.append("avatar",C),P.append("overwrite_name",f);const M=typeof e.getRequestHeaders=="function"?{...e.getRequestHeaders({omitContentType:!0})}:{};delete M["Content-Type"],delete M["content-type"],await fetch("/api/avatars/upload",{method:"POST",headers:M,cache:"no-cache",body:P})}catch(C){console.warn(`[${tt}] 导入人设头像上传告警 (${h}):`,C)}const $=String(u.description??""),E=String(u.lorebook??""),g=Number.isFinite(Number(u.position))?Number(u.position):0,A=Number.isFinite(Number(u.depth))?Number(u.depth):2,_=Number.isFinite(Number(u.role))?Number(u.role):0,L=String(u.title??"");if(typeof r.hostPersonasModule?.initPersona=="function")try{await r.hostPersonasModule.initPersona(f,h,$,L,{position:g,depth:A,role:_,lorebook:E})}catch{}a&&(a.personas||(a.personas={}),a.persona_descriptions||(a.persona_descriptions={}),a.personas[f]=h,a.persona_descriptions[f]={description:$,position:g,depth:A,role:_,lorebook:E,title:L,connections:[]});const N=u.profile&&typeof u.profile=="object"?u.profile:{},c=it(N);for(const C of c)s.groups.includes(C)||s.groups.push(C),r.collapsedSections.delete(`group:${C}`);!y&&/^https?:\/\//i.test(String(u.externalAvatarUrl||""))&&(s.avatarUrlCache[f]=String(u.externalAvatarUrl)),s.profiles[f]={favorite:!!N.favorite,group:c[0]||"",groups:[...c],tags:Array.isArray(N.tags)?N.tags.map(C=>String(C).trim()).filter(Boolean):[],boundCharacters:[],note:String(N.note||""),extraWorldbooks:Array.isArray(N.extraWorldbooks)?structuredClone(N.extraWorldbooks):[],traits:Array.isArray(N.traits)?structuredClone(N.traits):[],presets:Array.isArray(N.presets)?structuredClone(N.presets):[],activePresetId:String(N.activePresetId||""),lastUsedAt:Date.now(),usageStats:{chats:{},extraLiveMs:0}};const{rotation:m,skipped:w}=await n(u.avatarRotation);m&&us({kind:"persona",id:f},m),i+=w,r.diskAvatarSet instanceof Set&&r.diskAvatarSet.add(f),l.push(f)}$t(),O(),await ft();const b=l[l.length-1]||"";if(b){try{await r.hostPersonasModule?.getUserAvatars?.(!0,bt()||b)}catch{}r.selectedAvatarId=b}return F(),B(),globalThis.toastr?.success?.(`成功导入 ${l.length} 个人设${o?`（自动补齐 ${o} 本世界书）`:""}`),i&&globalThis.toastr?.warning?.(`有 ${i} 张轮换图片无法恢复；人设和其他可用图片已导入。`),l}function Fs(){let t=document.querySelector("#st_pw_share_pack_file_input");t||(t=document.createElement("input"),t.type="file",t.id="st_pw_share_pack_file_input",t.accept=".json,application/json",t.style.display="none",t.addEventListener("click",e=>e.stopPropagation()),t.addEventListener("change",async e=>{const a=e.target.files?.[0];if(a)try{const s=await a.text(),o=JSON.parse(s);await Fa(o)}catch(s){globalThis.toastr?.error?.(`导入分享包失败：${s.message}`)}finally{t.value=""}}),document.body.appendChild(t)),t.click()}async function xe(t,{fromWardrobeModal:e=!1,uid:a=null}={}){const s=String(t||"").trim();if(!s)return globalThis.toastr?.warning?.("当前未绑定世界书"),!1;await yt();const o=a!=null&&String(a).trim()!=="";let n=!1,i=!1;if(o&&typeof globalThis.__TAURITAVERN__?.api?.worldInfo?.openEntry=="function")try{const l=Number.isFinite(Number(a))?Number(a):String(a).trim();(await globalThis.__TAURITAVERN__.api.worldInfo.openEntry({world:s,uid:l}))?.opened&&(n=!0,i=!0)}catch(l){console.warn(`[${tt}] TauriTavern worldInfo.openEntry 降级:`,l)}if(!n&&typeof r.hostWorldInfoModule?.openWorldInfoEditor=="function")try{await r.hostWorldInfoModule.openWorldInfoEditor(s),n=!0}catch{}if(!n){const l=document.querySelector("#WorldInfo")||document.querySelector("#world_info");l&&!Ha(l)&&(document.querySelector("#WIDrawerIcon")||document.querySelector("#WI_button .drawer-toggle")||document.querySelector("#WI_button"))?.click();try{const b=Y();typeof b.reloadWorldInfoEditor=="function"&&b.reloadWorldInfoEditor(s,!0)}catch{}const d=document.querySelector("#world_editor_select");if(d){let b=null;for(const p of d.options){const u=(p.textContent||"").trim(),h=(p.value||"").trim();if(u===s||h===s){b=p.value;break}}b!==null&&(d.value=b,globalThis.jQuery?globalThis.jQuery(d).trigger("change"):d.dispatchEvent(new Event("change",{bubbles:!0})),n=!0)}}if(!n)return globalThis.toastr?.warning?.(`未找到世界书「${s}」`),!1;if(o&&!i){const l=String(a).trim();setTimeout(()=>{try{const d=CSS.escape?CSS.escape(l):l.replaceAll('"','\\"'),b=document.querySelector(`#world_popup_entries_list .world_entry[uid="${d}"], #world_popup_entries_list [uid="${d}"]`);b instanceof HTMLElement&&(b.scrollIntoView({behavior:"smooth",block:"center"}),b.style.outline="2px solid rgba(255, 215, 110, 0.75)",setTimeout(()=>{b.style.outline=""},1800))}catch{}},220)}if(e){const l=document.querySelector("#stm_pw_wardrobe_modal");l&&!l.classList.contains("st-pw-hidden")?(l.classList.add("st-pw-hidden"),ia(s,{returnTo:"modal"})):ia(s,{returnTo:"native"})}else ia(s,{returnTo:"native"});return!0}function Ha(t){if(!t)return!1;const e=window.getComputedStyle(t);return e.display!=="none"&&e.visibility!=="hidden"&&t.offsetHeight>0}function zt(t){!t||t.dataset.backdropBound==="1"||(t.dataset.backdropBound="1",t.addEventListener("click",e=>{e.target===t&&!t.classList.contains("stm-embedded-wardrobe")&&t.classList.add("st-pw-hidden")}),t.addEventListener("mousedown",e=>{e.stopPropagation()}),t.addEventListener("touchstart",e=>{e.stopPropagation()},{passive:!0}))}function Ba(){const t=["#st_pw_group_member_modal","#st_pw_chat_picker_modal","#st_pw_preview_modal","#st_pw_wb_inspector_modal","#stm_pw_wardrobe_modal"];for(const e of t){const a=document.querySelector(e);if(!(a&&e==="#stm_pw_wardrobe_modal"&&a.classList.contains("stm-embedded-wardrobe"))&&a&&!a.classList.contains("st-pw-hidden"))return a.classList.add("st-pw-hidden"),!0}return!1}function te({fromWandClick:t=!1}={}){if(ee(),!t){const s=document.querySelector("#extensionsMenu"),o=document.querySelector("#extensionsMenuButton");s&&window.getComputedStyle(s).display!=="none"&&(o?o.click():s.style.display="none")}(!r.diskAvatarFetched||!r.diskAvatarSet||r.diskAvatarSet.size===0)&&ft().then(()=>{F(),B()});const e=document.querySelector("#PersonaManagement"),a=document.querySelector("#persona-management-button > .drawer-toggle")||document.querySelector("#persona-management-button .drawer-icon");return e&&a?(e.classList.contains("openDrawer")||a.click(),xt(),!0):(Te(),!1)}function ia(t,{returnTo:e="native"}={}){ee();const a=document.createElement("div");a.id="st_pw_return_pill",a.className="menu_button st-pw-return-pill",a.innerHTML=`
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
      `,o.querySelector(".st-pw-fallback-jump-btn")?.addEventListener("click",()=>{a.classList.add("st-pw-hidden"),xe(e,{fromWardrobeModal:!0})}))}}function Bs(t,e,a){let s="",o="all",n=null;function i(){const p=a.entries||{};return Object.entries(p).map(([u,h])=>({_key:u,uid:h.uid??Number(u),comment:String(h.comment??""),keyList:Array.isArray(h.key)?h.key:[],content:String(h.content??""),constant:!!h.constant,disable:!!h.disable,order:Number(h.order??100),depth:Number(h.depth??4),raw:h})).sort((u,h)=>h.order-u.order||Number(u.uid)-Number(h.uid))}let l=[];function d(p=!1){const u=i(),h=u.filter(_=>!_.disable).length,k=u.filter(_=>!_.disable&&_.constant).length,f=h-k,S=u.length-h,y=s.trim().toLowerCase();l=u.filter(_=>o==="enabled"&&_.disable||o==="constant"&&(_.disable||!_.constant)||o==="keyword"&&(_.disable||_.constant)||o==="disabled"&&!_.disable?!1:y?_.comment.toLowerCase().includes(y)||_.keyList.join(", ").toLowerCase().includes(y)||_.content.toLowerCase().includes(y):!0);const $=`${l.length===0?'<div class="st-pw-empty-state">无匹配条目</div>':l.map(_=>{const L=n===String(_._key),N=_.constant?"is-constant":"is-keyword",c=_.constant?"常驻":"关键词",m=_.constant?"":_.keyList.length?_.keyList.join(", "):"未设关键词";return`
                      <div class="st-pw-wb-row ${_.disable?"is-disabled":""} ${L?"is-expanded":""}" data-entry-key="${v(_._key)}">
                        <div class="st-pw-wb-row-bar">
                          <input type="checkbox" class="st-pw-wb-toggle-enable" data-entry-key="${v(_._key)}" ${_.disable?"":"checked"} title="启用/停用" />
                          <button type="button" class="st-pw-mode-tag ${N} st-pw-wb-toggle-constant" data-entry-key="${v(_._key)}" title="点击切换常驻 / 关键词触发">
                            <span class="st-pw-dot"></span>${c}
                          </button>
                          <div class="st-pw-wb-row-title st-pw-wb-expand-trigger" data-entry-key="${v(_._key)}">
                            <span class="st-pw-entry-name">${q(_.comment||`(未命名 #${_.uid})`)}</span>
                            ${m?`<span class="st-pw-entry-keys">${q(m)}</span>`:""}
                          </div>
                          <span class="st-pw-entry-order" title="插入顺序 (Order)">#${_.order}</span>
                          <button type="button" class="st-pw-icon-btn st-pw-wb-jump-entry-btn" data-entry-uid="${v(_.uid??_._key)}" title="在酒馆世界书编辑器中定位此条目">
                            <i class="fa-solid fa-arrow-up-right-from-square"></i>
                          </button>
                          <button type="button" class="st-pw-icon-btn st-pw-wb-expand-trigger" data-entry-key="${v(_._key)}" title="展开/收起编辑">
                            <i class="fa-solid fa-chevron-${L?"up":"down"}"></i>
                          </button>
                        </div>
                        ${L?`
                              <div class="st-pw-wb-row-detail">
                                <div class="st-pw-wb-detail-grid">
                                  <div>
                                    <label>标题</label>
                                    <input type="text" class="text_pole st-pw-edit-comment" value="${v(_.comment)}" />
                                  </div>
                                  <div>
                                    <label>触发关键词（逗号分隔）</label>
                                    <input type="text" class="text_pole st-pw-edit-keys" value="${v(_.keyList.join(", "))}" placeholder="${_.constant?"当前为常驻模式，无需关键词":"输入触发词…"}" />
                                  </div>
                                  <div>
                                    <label>权重顺序 (Order)</label>
                                    <input type="number" class="text_pole st-pw-edit-order" value="${v(_.order)}" />
                                  </div>
                                </div>
                                <div class="st-pw-form-row">
                                  <label>内容 (${_.content.length} 字)</label>
                                  <textarea class="text_pole st-pw-edit-content" rows="6">${q(_.content)}</textarea>
                                </div>
                                <div class="st-pw-editor-footer">
                                  <button type="button" class="menu_button st-pw-delete-entry-btn" data-entry-key="${v(_._key)}">
                                    删除条目
                                  </button>
                                  <button type="button" class="menu_button st-pw-primary-btn st-pw-save-entry-btn" data-entry-key="${v(_._key)}">
                                    保存修改
                                  </button>
                                </div>
                              </div>
                            `:""}
                      </div>
                    `}).join("")}`;if(p){const _=t.querySelector(".st-pw-wb-list");_.innerHTML=$,_.scrollTop=0,b();return}t.innerHTML=`
      <div class="st-pw-wb-dialog" role="dialog" aria-modal="true">
        <div class="st-pw-modal-header">
          <div class="st-pw-header-left">
            <span class="st-pw-modal-title">${q(e)}</span>
            <span class="st-pw-header-meta">${h} / ${u.length} 启用</span>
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
          <input type="search" class="text_pole st-pw-wb-search-input st-pw-themed-search" placeholder="搜索标题、关键词或内容…" value="${v(s)}" />
          <div class="st-pw-wb-filter-tabs">
            <button type="button" class="st-pw-filter-pill ${o==="all"?"active":""}" data-filter="all">全部 (${u.length})</button>
            <button type="button" class="st-pw-filter-pill ${o==="constant"?"active":""}" data-filter="constant">常驻 (${k})</button>
            <button type="button" class="st-pw-filter-pill ${o==="keyword"?"active":""}" data-filter="keyword">关键词 (${f})</button>
            <button type="button" class="st-pw-filter-pill ${o==="disabled"?"active":""}" data-filter="disabled">停用 (${S})</button>
          </div>
          <div class="st-pw-wb-bulk-btns">
            <button type="button" class="menu_button st-pw-mini-btn st-pw-wb-enable-all">全开</button>
            <button type="button" class="menu_button st-pw-mini-btn st-pw-wb-disable-all">全关</button>
          </div>
        </div>

        <div class="st-pw-wb-list">
          ${$}
        </div>
      </div>
    `,t.querySelector(".st-pw-close-wb-modal")?.addEventListener("click",()=>{t.classList.add("st-pw-hidden")}),t.querySelector(".st-pw-wb-jump-host-btn")?.addEventListener("click",()=>{t.classList.add("st-pw-hidden"),xe(e,{fromWardrobeModal:!0})});const E=t.querySelector(".st-pw-wb-search-input");let g=!1;const A=_=>{s!==_.value&&(s=_.value,d(!0))};E?.addEventListener("compositionstart",()=>{g=!0}),E?.addEventListener("compositionend",_=>{g=!1,A(_.target)}),E?.addEventListener("input",_=>{g||_.isComposing||A(_.target)}),t.querySelectorAll(".st-pw-filter-pill").forEach(_=>{_.addEventListener("click",()=>{o=_.getAttribute("data-filter")||"all",d()})}),t.querySelector(".st-pw-wb-add-entry-btn")?.addEventListener("click",async()=>{const _=Object.keys(a.entries||{}).map(Number).filter(Number.isFinite),L=_.length?Math.max(..._)+1:0,N=String(L);a.entries[N]={uid:L,key:[],keysecondary:[],comment:`新条目 #${L+1}`,content:"",constant:!0,vectorized:!1,selective:!0,selectiveLogic:0,addMemo:!0,order:100,position:0,disable:!1,excludeRecursion:!1,preventRecursion:!1,delayUntilRecursion:!1,probability:100,useProbability:!0,depth:4,group:"",groupOverride:!1,groupWeight:100,scanDepth:null,caseSensitive:null,matchWholeWords:null,useGroupScoring:null,automationId:"",role:null,sticky:0,cooldown:0,delay:0},n=N,o="all",await Mt(e,a),d()}),t.querySelector(".st-pw-wb-enable-all")?.addEventListener("click",async()=>{for(const _ of l)a.entries?.[_._key]&&(a.entries[_._key].disable=!1);await Mt(e,a),d()}),t.querySelector(".st-pw-wb-disable-all")?.addEventListener("click",async()=>{for(const _ of l)a.entries?.[_._key]&&(a.entries[_._key].disable=!0);await Mt(e,a),d()}),b()}function b(){t.querySelectorAll(".st-pw-wb-toggle-enable").forEach(p=>{p.addEventListener("change",async u=>{const h=u.target.getAttribute("data-entry-key");h&&a.entries?.[h]&&(a.entries[h].disable=!u.target.checked,await Mt(e,a),d())})}),t.querySelectorAll(".st-pw-wb-toggle-constant").forEach(p=>{p.addEventListener("click",async u=>{u.stopPropagation();const h=p.getAttribute("data-entry-key");h&&a.entries?.[h]&&(a.entries[h].constant=!a.entries[h].constant,await Mt(e,a),d())})}),t.querySelectorAll(".st-pw-wb-jump-entry-btn").forEach(p=>{p.addEventListener("click",async u=>{u.stopPropagation();const h=p.getAttribute("data-entry-uid");t.classList.add("st-pw-hidden"),await xe(e,{fromWardrobeModal:!0,uid:h})})}),t.querySelectorAll(".st-pw-wb-expand-trigger").forEach(p=>{p.addEventListener("click",()=>{const u=p.getAttribute("data-entry-key");n=n===u?null:u,d()})}),t.querySelectorAll(".st-pw-save-entry-btn").forEach(p=>{p.addEventListener("click",async()=>{const u=p.getAttribute("data-entry-key"),h=p.closest(".st-pw-wb-row");if(!u||!h||!a.entries?.[u])return;const k=h.querySelector(".st-pw-edit-comment")?.value??"",f=h.querySelector(".st-pw-edit-keys")?.value??"",S=Number(h.querySelector(".st-pw-edit-order")?.value??100),y=h.querySelector(".st-pw-edit-content")?.value??"";a.entries[u].comment=k.trim(),a.entries[u].key=f.split(/[,，]/).map($=>$.trim()).filter(Boolean),Number.isFinite(S)&&(a.entries[u].order=S),a.entries[u].content=y,await Mt(e,a),globalThis.toastr?.success?.("已保存"),n=null,d()})}),t.querySelectorAll(".st-pw-delete-entry-btn").forEach(p=>{p.addEventListener("click",async()=>{const u=p.getAttribute("data-entry-key");if(!u||!a.entries?.[u])return;const h=a.entries[u].comment||`#${u}`;await St("删除世界书条目",`确定删除条目「${h}」吗？`)&&(delete a.entries[u],n=null,await Mt(e,a),d())})})}d()}async function za(t=[]){const e=Q();if(!e.enabled)return{blocks:[],summary:[]};const a=bt();if(!a)return{blocks:[],summary:[]};const s=lt(a),o=Math.max(1,Number(e.scanDepth)||5),n=t.filter(d=>d&&typeof d=="object"&&!d.is_system).slice(-o).map(d=>String(d?.mes??"")).join(`
`).toLowerCase(),i=[],l=[];for(const d of s.traits)if(!(!d||!d.enabled||!String(d.content||"").trim()))if(d.triggerMode==="keyword"){const b=String(d.keywords||"").split(/[,，]/).map(p=>p.trim().toLowerCase()).filter(Boolean).find(p=>n.includes(p));if(!b)continue;i.push(`[${d.title||"设定"}]
${d.content.trim()}`),l.push({type:"trait",title:d.title||"未命名设定",reason:`关键词: ${b}`})}else i.push(`[${d.title||"设定"}]
${d.content.trim()}`),l.push({type:"trait",title:d.title||"未命名设定",reason:"常驻"});for(const d of s.extraWorldbooks)if(!(!d||!d.enabled||!d.name))try{let b=r.worldbookCache.get(d.name)?.data;b||(b=await we(d.name));const p=Object.values(b?.entries||{});for(const u of p)if(!(!u||u.disable||!String(u.content||"").trim()))if(u.constant)i.push(u.content.trim()),l.push({type:"worldbook",book:d.name,title:u.comment||`#${u.uid}`,reason:"常驻"});else{const h=(Array.isArray(u.key)?u.key:[]).map(k=>String(k||"").trim().toLowerCase()).filter(Boolean).find(k=>n.includes(k));h&&(i.push(u.content.trim()),l.push({type:"worldbook",book:d.name,title:u.comment||`#${u.uid}`,reason:`关键词: ${h}`}))}}catch(b){console.warn(`[${tt}] 读取附加世界书「${d.name}」跳过:`,b)}return r.lastPromptInjectedSummary=l,{blocks:i,summary:l}}globalThis.PersonaWardrobe_interceptGeneration=async function(t,e,a,s){if(s!=="quiet")try{const{blocks:o}=await za(Array.isArray(t)?t:[]);if(!o.length||!Array.isArray(t)||t.length===0)return;const n={is_user:!1,is_system:!1,name:"Persona Wardrobe",send_date:Date.now(),mes:o.join(`

`),extra:{isSmallSys:!0,source:tt}},i=Math.max(0,t.length-1);t.splice(i,0,n)}catch(o){console.error(`[${tt}] 生成拦截器执行异常:`,o)}};function Te(t=null){ee();const e=document.querySelector("#extensionsMenu"),a=document.querySelector("#extensionsMenuButton");e&&window.getComputedStyle(e).display!=="none"&&(a?a.click():e.style.display="none"),(!r.diskAvatarFetched||!r.diskAvatarSet||r.diskAvatarSet.size===0)&&ft().then(()=>{F(),Lt({force:!0})});const s=st(),o=bt();t?r.selectedAvatarId=t:(!r.selectedAvatarId||!s.some(i=>i.avatarId===r.selectedAvatarId))&&(r.selectedAvatarId=o||s[0]?.avatarId||null);let n=document.querySelector("#stm_pw_wardrobe_modal");n||(n=document.createElement("div"),n.id="stm_pw_wardrobe_modal",n.className="st-pw-modal-backdrop",document.body.appendChild(n)),zt(n),qt(n),n.classList.remove("st-pw-hidden"),Lt({force:!0})}function zs(){return`<div class="st-pw-bulk-header">
    <span class="st-pw-multi-count" aria-live="polite">已选 <strong class="st-pw-multi-count-num">${r.multiSelectedIds.size}</strong> 项</span>
    <div class="st-pw-bulk-header-actions">
      <button type="button" class="st-pw-multi-select-visible" title="全选当前列表中的可见人设">全选</button>
      <button type="button" class="st-pw-multi-invert-visible" title="反选当前列表中的可见人设">反选</button>
      <button type="button" class="st-pw-multi-clear" ${r.multiSelectedIds.size?"":"disabled"}>清空</button>
      <button type="button" class="st-pw-multi-exit">完成</button>
    </div>
  </div><div class="st-pw-bulk-search">
    <input type="text" id="st_pw_search_input" class="text_pole st-pw-sidebar-search st-pw-themed-search" aria-label="搜索要勾选的人设"
      placeholder="搜索要勾选的人设…" value="${v(r.searchQuery)}" autocomplete="off" />
  </div>`}function Gs(t,e,a,s){const o=r.multiSelectedIds.size?"":"disabled",n=(h,k,f,S="")=>`<button type="button" class="${f}" ${S}><i class="fa-solid fa-${h}" aria-hidden="true"></i><span>${k}</span></button>`,i=(h,k)=>`<option value="${v(h)}">${q(k)}</option>`,l=(h,k,f)=>n(k,f,"st-pw-open-bulk-choice",`data-pw-bulk-choice="${h}" data-pw-needs-selection ${o}`),d=r.activeFilter.startsWith("group:")?r.activeFilter.slice(6):"",b=(t.groups||[]).map(h=>i("add:"+h,"加入分组："+h)).join("")+i("__new__","新建分组并加入")+(d?i("remove:"+d,"从当前分组移出"):"")+i("__ungroup__","清空所选的全部分组"),p=e.map(h=>i(h.name,h.name===a?"当前角色："+h.name:h.name)).join("")+i("__custom_char__","手动输入角色名")+i("__clear_all_chars__","清空所选的角色绑定"),u=s.map(h=>i(h,"设为主书："+h)).join("")+i("__clear_book__","解绑主世界书");return`<footer class="st-pw-bulk-footer" aria-label="批量操作">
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
    <template data-pw-bulk-options="group">${b}</template>
    <template data-pw-bulk-options="character">${p}</template>
    <template data-pw-bulk-options="book">${u}</template>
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
          ${(t.groups||[]).map(i=>`<option value="add:${v(i)}">加入分组：${q(i)}</option>`).join("")}
          <option value="__new__">+ 新建分组并加入…</option>
          ${r.activeFilter.startsWith("group:")?`<option value="remove:${v(r.activeFilter.slice(6))}">— 从当前分组「${q(r.activeFilter.slice(6))}」移出 —</option>`:""}
          <option value="__ungroup__">— 清空所选的全部自定义分组 —</option>
        </select>

        <select class="text_pole st-pw-multi-select-ctrl st-pw-multi-char-select" ${n} title="将已勾选的 User 一次性绑定到角色卡或清空绑定">
          <option value="">批量角色绑定…</option>
          ${a?`<option value="${v(a)}">★ 绑到当前：${q(a)}</option>`:""}
          ${e.filter(i=>i.name!==a).map(i=>`<option value="${v(i.name)}">绑到角色：${q(i.name)}</option>`).join("")}
          <option value="__custom_char__">+ 手动输入角色名绑定…</option>
          <option value="__clear_all_chars__">— 清空所选的全部角色绑定 —</option>
        </select>

        <select class="text_pole st-pw-multi-select-ctrl st-pw-multi-book-select" ${n} title="为已勾选的 User 批量设置或解绑主世界书">
          <option value="">批量设世界书…</option>
          ${s.map(i=>`<option value="${v(i)}">设为主书：${q(i)}</option>`).join("")}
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
  `}function Et(t,e,{currentGroupName:a=""}={}){const s=!!r.multiSelectMode,o=s&&r.multiSelectedIds.has(t.avatarId),n=!s&&e===t.avatarId,i=t.meta.extraWorldbooks.filter(k=>k.enabled).length,l=t.meta.traits.filter(k=>k.enabled).length,d=Array.isArray(t.meta.presets)?t.meta.presets.length:0,b=kt(t.avatarId),p=b.charCount>0||b.chatCount>0||b.durationMs>0,u=Ct(t.avatarId),h=r.whitePlaceholderIds.has(t.avatarId)&&!r.resolvedExternalAvatars.has(t.avatarId)&&!Q().avatarUrlCache?.[t.avatarId];return`
    <div class="st-pw-persona-item ${s?"is-multi-mode":""} ${o?"is-multi-checked":""} ${n?"is-selected":""} ${t.isActive?"is-active-user":""}" data-avatar-id="${v(t.avatarId)}">
      ${s?`<input type="checkbox" class="st-pw-multi-check" data-avatar-id="${v(t.avatarId)}" ${o?"checked":""} aria-label="勾选 ${v(t.name)}" />`:""}
      <img class="st-pw-item-avatar b-loaded loaded ${h?"st-pw-placeholder-pending":""}" src="${v(t.avatarUrl)}" data-real-src="${v(t.avatarUrl)}" data-no-lazy="1" data-loaded="true" data-avatar-id="${v(t.avatarId)}" data-fallback-src="${v(u)}" decoding="async" alt="" />
      <div class="st-pw-item-main">
        <div class="st-pw-item-title-line">
          <span class="st-pw-item-name" title="${v(t.name)}">${q(t.name)}</span>
          ${t.title?`<span class="st-pw-tiny-tag" title="人设称号/副标题：${v(t.title)}">${q(t.title)}</span>`:""}
          ${La(t.meta,{excludeGroup:a,maxVisible:1})}
          ${t.isLukerCharacterOnly?'<span class="st-pw-tiny-tag" title="Luker 角色卡专属人设 (Character Only)">卡内专属</span>':""}
        </div>
        <div class="st-pw-item-sub-line">
          ${t.lorebook?`<span class="st-pw-item-book">${q(t.lorebook)}</span>`:'<span class="st-pw-muted">未绑书</span>'}
          ${i?`<span>+${i}书</span>`:""}
          ${l?`<span>· ${l}设定</span>`:""}
          ${d?`<span>· ${d}快照</span>`:""}
          ${(t.meta.boundCharacters?.length||0)===1?`<span title="绑定角色：${v(t.meta.boundCharacters[0])}">· 绑:${q(t.meta.boundCharacters[0])}</span>`:(t.meta.boundCharacters?.length||0)>=2?`<span title="${v(t.meta.boundCharacters.join(" / "))}">· 绑${t.meta.boundCharacters.length}卡</span>`:""}
          ${p?`<span class="st-pw-usage-badge" title="已聊 ${b.charCount} 个角色卡 · ${b.chatCount} 个聊天档 · 累计 ${ze(b.durationMs)}">· ${b.charCount}角/${b.chatCount}档/${Be(b.durationMs)}</span>`:""}
        </div>
      </div>
      <div class="st-pw-item-actions">
        <button type="button" class="st-pw-fav-btn ${t.meta.favorite?"is-fav":""}" data-avatar-id="${v(t.avatarId)}" title="收藏">
          <i class="fa-${t.meta.favorite?"solid":"regular"} fa-star"></i>
        </button>
        ${t.isActive?'<span class="st-pw-active-label">当前</span>':s?"":`<button type="button" class="menu_button st-pw-mini-btn st-pw-use-persona-btn" data-avatar-id="${v(t.avatarId)}">使用</button>`}
      </div>
    </div>
  `}function wt(t,e){return e?[t.name,t.avatarId,t.description,t.lorebook,...it(t.meta),t.meta.note,...t.meta.tags||[],...t.meta.boundCharacters||[],...(t.meta.extraWorldbooks||[]).map(a=>a.name),...(t.meta.traits||[]).map(a=>`${a.title} ${a.keywords}`)].join(" ").toLowerCase().includes(e):!0}function Va(t,e,a,s,o=!1){const n=t.filter(f=>f.isLukerCharacterOnly).length,i=t.length-n,l=t.filter(f=>f.meta.favorite).length,d=t.filter(f=>{const S=kt(f.avatarId);return S.chatCount>0||S.durationMs>0}).length;if(o){const f=(S,y,$)=>`<button type="button" class="st-pw-filter-pill ${r.activeFilter===S?"active":""}"
      data-filter="${S}" aria-pressed="${r.activeFilter===S}"><span>${y}</span><small>${$}</small></button>`;return`<div class="st-pw-group-tabs st-pw-four-filters">
      ${f("all","全部",t.length)}
      ${f("global","全局",i)}
      ${f("dedicated","卡内专属",n)}
      ${f("chatted","已聊过",d)}
    </div>`}const b=[];r.lastExcludedOrphanCount>0&&b.push(`已过滤 ${r.lastExcludedOrphanCount} 条无头像残留`),r.lastMergedDuplicateCount>0&&b.push(`已合并 ${r.lastMergedDuplicateCount} 条跨卡同名重复`);const p=e.find(f=>f.isCurrentChar)||null,u=e.filter(f=>!f.isCurrentChar),h=u.length>=2,k=r.activeFilter.startsWith("char:")&&(!p||r.activeFilter!==p.id);return`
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
            <button type="button" class="st-pw-filter-pill ${r.activeFilter===p.id?"active":""}" data-filter="${v(p.id)}" title="当前打开角色绑定的 User">
              <i class="fa-solid fa-user-tag"></i> ${q(p.name)} (${p.members.length})
            </button>
          `:""}
      ${h?`
            <select class="text_pole st-pw-char-filter-select ${k?"is-active-select":""}" title="按绑定角色筛选 User（避免大量连线角色撑满屏幕）">
              <option value="all">按角色筛选 (${e.length})…</option>
              ${e.map(f=>`<option value="${v(f.id)}" ${r.activeFilter===f.id?"selected":""}>${f.isCurrentChar?"★ ":""}${q(f.name)} (${f.members.length})</option>`).join("")}
            </select>
          `:u.map(f=>`
                  <button type="button" class="st-pw-filter-pill ${r.activeFilter===f.id?"active":""}" data-filter="${v(f.id)}" title="角色绑定的 User 自动分组">
                    <i class="fa-solid fa-user-tag"></i> ${q(f.name)} (${f.members.length})
                  </button>
                `).join("")}
      ${(()=>{const f=Kt(a),S=r.activeFilter.startsWith("group:")||r.activeFilter.startsWith("gparent:");return f.length<=3&&a.length<=4?f.map(y=>y.kind==="parent"?`
                  <button type="button" class="st-pw-filter-pill ${r.activeFilter===y.sectionId?"active":""}" data-filter="${v(y.sectionId)}" title="筛选大类「${v(y.parentName)}」及其全部子分组">
                    <i class="fa-solid fa-folder-open"></i> ${q(y.parentName)} (${y.uniqueCount})
                  </button>
                `:`
                  <button type="button" class="st-pw-filter-pill ${r.activeFilter===y.group.id?"active":""}" data-filter="${v(y.group.id)}">
                    ${q(y.group.name)} (${y.group.members.length})
                  </button>
                `).join(""):`
          <select class="text_pole st-pw-char-filter-select st-pw-group-filter-select ${S?"is-active-select":""}" title="按自定义大类或子分组筛选 User">
            <option value="all">按分组筛选 (${a.length})…</option>
            ${f.map(y=>{if(y.kind==="leaf")return`<option value="${v(y.group.id)}" ${r.activeFilter===y.group.id?"selected":""}>📁 ${q(y.group.name)} (${y.group.members.length})</option>`;const $=`<option value="${v(y.sectionId)}" ${r.activeFilter===y.sectionId?"selected":""}>📁 ${q(y.parentName)} · 全部 (${y.uniqueCount})</option>`,E=y.children.map(g=>`<option value="${v(g.group.id)}" ${r.activeFilter===g.group.id?"selected":""}>　├ 📂 ${q(g.childName)} (${g.group.members.length})</option>`).join("");return $+E}).join("")}
          </select>
        `})()}
      ${(e.length>0||a.length>0)&&s.length>0?`<button type="button" class="st-pw-filter-pill ${r.activeFilter==="ungrouped"?"active":""}" data-filter="ungrouped">未分组 (${s.length})</button>`:""}
    </div>
    ${b.length>0?`<div class="st-pw-dedup-notice">${q(b.join(" · "))}</div>`:""}
  `}function Ka(t,e,a,s){const o=s.find(n=>n.id===a)||s[0];return`<div class="st-pw-choice-field">
    <span class="st-pw-choice-label">${q(e)}</span>
    <button type="button" class="st-pw-picker-trigger st-pw-open-filter-picker"
      data-pw-filter-picker="${t}" data-pw-filter-selected="${v(o.id)}"
      aria-label="${v(e+"："+o.label)}" aria-haspopup="dialog">
      <span>${q(o.label)}</span><i class="fa-solid fa-chevron-right" aria-hidden="true"></i>
    </button>
    <template>${s.map(n=>`<option value="${v(n.id)}">${q(n.label)}</option>`).join("")}</template>
  </div>`}function Vs(t,e,a,s){const o=r.activeFilter,n=!["all","global","dedicated","chatted"].includes(o),i=Kt(a),l=(p,u,h)=>`<button type="button" class="st-pw-filter-pill ${o===p?"active":""}"
    data-filter="${p}" aria-pressed="${o===p}">${u} (${h})</button>`,d=[{id:"all",label:`全部角色 (${e.length})`},...e.map(p=>({id:p.id,label:(p.isCurrentChar?"★ ":"")+p.name+" ("+p.members.length+")"}))],b=[{id:"all",label:`全部分组 (${a.length})`},...i.flatMap(p=>p.kind==="leaf"?[{id:p.group.id,label:p.group.name+" ("+p.uniqueCount+")"}]:[{id:p.sectionId,label:p.parentName+" · 全部 ("+p.uniqueCount+")"},...p.children.map(u=>({id:u.group.id,label:"　├ "+u.childName+" ("+u.group.members.length+")"}))])];return`<details class="st-pw-action-menu st-pw-quiet-menu st-pw-filter-menu ${n?"is-filtering":""}">
    <summary class="st-pw-quiet-icon st-pw-filter-trigger" aria-label="筛选"><i class="fa-solid fa-filter" aria-hidden="true"></i><span>筛选</span></summary>
    <div class="st-pw-action-menu-items st-pw-filter-card">
      <div class="st-pw-filter-heading"><strong>更多筛选</strong><button type="button" class="st-pw-filter-pill st-pw-filter-reset" data-filter="all">重置</button></div>
      <div class="st-pw-filter-field"><span>快捷标签</span><div class="st-pw-filter-chips">
        ${l("fav",'<i class="fa-solid fa-star" aria-hidden="true"></i> 收藏',t.filter(p=>p.meta.favorite).length)}
        ${l("ungrouped","未分组",s.length)}
      </div></div>
      ${Ka("character","按角色筛选",o,d)}
      ${Ka("group","按分组筛选",o,b)}
    </div>
  </details>`}function fe(t,e,a=""){return`<details class="st-pw-action-menu st-pw-quiet-menu">
    <summary class="${a?"menu_button st-pw-mini-btn st-pw-primary-btn":"st-pw-quiet-icon"}" aria-label="${v(t)}" title="${v(t)}">${a||'<i class="fa-solid fa-ellipsis" aria-hidden="true"></i>'}</summary>
    <div class="st-pw-action-menu-items">${e}</div>
  </details>`}function Ks(t,e){const a=Kt(t),s=a.find(l=>l.kind==="parent"&&l.parentName===e),o=(l,d,b,p,u,h)=>`<button type="button" class="st-pw-quiet-icon ${h?"st-pw-move-parent-group-btn":"st-pw-move-group-btn"}"
      ${h?"data-parent-name":"data-group-name"}="${v(l)}" data-move-dir="${d}"
      aria-label="${v(b+" "+l)}" title="${b}" ${u?"":"disabled"}><i class="fa-solid fa-${p}" aria-hidden="true"></i></button>`,n=({name:l,label:d,count:b,index:p,total:u,isTop:h,group:k,children:f})=>{const S=k?.isSameNameGroup?"fa-solid fa-user-group":"fa-regular fa-folder";return`<div class="st-pw-folder-section st-pw-reorder-unit" data-pw-order-name="${v(l)}">
      <div class="st-pw-folder-header">
        <button type="button" class="st-pw-folder-title-wrap st-pw-drag-group"
          title="拖动以调整顺序，也可用方向键" aria-label="${v("拖动 "+d)}">
          <span class="st-pw-drag-dots" aria-hidden="true">⠿</span><i class="${S} st-pw-folder-icon" aria-hidden="true"></i>
          <span class="st-pw-folder-name">${q(d)}</span>
          <span class="st-pw-folder-count">${b}</span>
          ${k?.isSameNameGroup?'<span class="st-pw-tiny-tag st-pw-samename-tag">同名</span>':""}
          ${f?`<span class="st-pw-tiny-tag">${f}子组</span>`:""}
        </button>
        <div class="st-pw-folder-actions st-pw-sort-arrows">
          ${o(l,"top","置顶","angles-up",p>0,h)}
          ${o(l,"up","上移","arrow-up",p>0,h)}
          ${o(l,"down","下移","arrow-down",p<u-1,h)}
        </div>
      </div>
    </div>`},i=s?s.children.map((l,d)=>n({name:l.group.name,label:l.childName,count:l.group.members.length,index:d,total:s.children.length,group:l.group,isTop:!1})):a.map((l,d)=>n({name:l.key,label:l.key,count:l.uniqueCount,index:d,total:a.length,group:l.kind==="leaf"?l.group:l.directGroup,children:l.children?.length,isTop:!0}));return`<section class="st-pw-reorder-body" aria-label="调整分组顺序" data-pw-order-parent="${v(s?.parentName||"")}">
    <header class="st-pw-reorder-head"><strong>${s?q(s.parentName)+" · 子组顺序":"调整分组顺序"}</strong>
      <button type="button" class="menu_button st-pw-mini-btn st-pw-primary-btn st-pw-finish-reorder">完成</button>
    </header>
    <div class="st-pw-reorder-rows">${i.join("")||'<p class="st-pw-muted-hint">还没有可调整的分组。</p>'}</div>
  </section>`}function Js(t){const e=t.querySelector(".st-pw-reorder-body"),a=e?.querySelector(".st-pw-reorder-rows");if(!a)return;const s=Array.from(a.children).filter(u=>u.hasAttribute("data-pw-order-name"));if(s.length<2)return;const o=e.dataset.pwOrderParent||"",n=(u,h,k)=>{const f=Q(),S=ke(f,!0),y=hs(S,u.dataset.pwOrderName,h.dataset.pwOrderName,k,o);y.length===S.length&&y.some(($,E)=>$!==S[E])&&Ge(f,y)};let i=null,l=0;const d=()=>{if(!i)return;const u=a.getBoundingClientRect();if(i.x<u.left-20||i.x>u.right+20||i.y<u.top-24||i.y>u.bottom+24){i.target?.removeAttribute("data-pw-drop"),i.target=null;return}const h=s.filter(y=>y!==i.source),k=h.find(y=>y.getBoundingClientRect().bottom>=i.y)||h.at(-1);if(!k)return;const f=k.getBoundingClientRect(),S=i.y>(f.top+f.bottom)/2;k!==i.target&&i.target?.removeAttribute("data-pw-drop"),i.target=k,i.after=S,k.dataset.pwDrop=S?"after":"before"},b=()=>{if(!i||!a.isConnected||!i.moved){l=0;return}const u=a.getBoundingClientRect();if(i.x>=u.left-20&&i.x<=u.right+20&&i.y>=u.top-24&&i.y<=u.bottom+24){const h=Math.min(48,u.height/4);i.y<u.top+h?a.scrollTop-=8:i.y>u.bottom-h&&(a.scrollTop+=8),d()}l=requestAnimationFrame(b)},p=(u,h)=>{if(!i||u.pointerId!==i.id)return;h&&i.moved&&d();const k=i;i=null,cancelAnimationFrame(l),l=0,k.source.classList.remove("is-group-dragging"),k.target?.removeAttribute("data-pw-drop"),h&&k.moved&&k.target&&n(k.source,k.target,k.after)};for(const[u,h]of s.entries()){const k=h.querySelector(".st-pw-drag-group");k.addEventListener("pointerdown",f=>{i||f.button!==0||!f.isPrimary||(k.setPointerCapture(f.pointerId),i={id:f.pointerId,source:h,initial:f.clientY,x:f.clientX,y:f.clientY,moved:!1,target:null})}),k.addEventListener("pointermove",f=>{!i||f.pointerId!==i.id||(i.x=f.clientX,i.y=f.clientY,!i.moved&&Math.abs(i.y-i.initial)>=5&&(i.moved=!0,h.classList.add("is-group-dragging"),l=requestAnimationFrame(b)),i.moved&&d())}),k.addEventListener("pointerup",f=>p(f,!0)),k.addEventListener("pointercancel",f=>p(f,!1)),k.addEventListener("lostpointercapture",f=>p(f,!1)),k.addEventListener("keydown",f=>{const S=f.key==="ArrowUp"?s[u-1]:f.key==="ArrowDown"?s[u+1]:null;S&&(f.preventDefault(),f.stopPropagation(),n(h,S,f.key==="ArrowDown"),Array.from(t.querySelectorAll("[data-pw-order-name]")).find(y=>y.dataset.pwOrderName===h.dataset.pwOrderName)?.querySelector(".st-pw-drag-group")?.focus({preventScroll:!0}))})}}function Ja(t,e,a=!1){const s=t.sortBy||"default",o=t.viewMode||"standard",n=[{id:"default",label:"默认排序"},{id:"recent",label:"最近使用"},{id:"duration",label:"聊天时长"},{id:"chats",label:"聊天档数"},{id:"fav",label:"收藏优先"},{id:"name",label:"名称 A-Z"}],i=`<details class="st-pw-action-menu st-pw-quiet-menu st-pw-inline-sort">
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
  `}function Ya({mode:t="inline",compact:e=!1,customGroups:a=[],filterMenu:s="",searchId:o,charSelectId:n,hostChars:i,currentCharName:l,settings:d,sameNameBuckets:b=[]}){const p=t==="inline",u=p?"st-pw-inline-create-btn":"st-pw-modal-create-btn",h=p?"st-pw-inline-upload-btn":"st-pw-modal-upload-btn",k=p?"st-pw-inline-add-group-btn":"st-pw-add-group-btn";d.sortBy,d.viewMode;const f=Array.isArray(b)?b.length:0,S=`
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
      <input type="text" id="${v(o)}" class="text_pole st-pw-sidebar-search st-pw-themed-search" placeholder="搜索人设、分组、世界书…" value="${v(r.searchQuery)}" autocomplete="off" />
      <button type="button" class="menu_button st-pw-mini-btn st-pw-toggle-multi-btn ${r.multiSelectMode?"is-active-mode":""}" title="开启多选模式，批量移入分组、绑卡、绑世界书、导出分享包或删除">
        ${r.multiSelectMode?`完成${r.multiSelectedIds.size>0?` (${r.multiSelectedIds.size})`:""}`:"多选"}
      </button>
      <details class="st-pw-action-menu">
        <summary class="menu_button st-pw-mini-btn st-pw-primary-btn" title="新建人设">+ 新建</summary>
        <div class="st-pw-action-menu-items">
          <button type="button" class="menu_button st-pw-mini-btn ${u}">空白人设</button>
          <button type="button" class="menu_button st-pw-mini-btn ${h}">用头像新建</button>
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
      <select id="${v(n)}" class="text_pole st-pw-flex-select" title="选一个角色卡，把多个人设绑到它下面自动归为一组">
        <option value="">+ 按角色绑一组人设…</option>
        ${l?`<option value="${v(l)}">当前角色：${q(l)}</option>`:""}
        ${i.filter(A=>A.name!==l).map(A=>`<option value="${v(A.name)}">${q(A.name)}</option>`).join("")}
      </select>
    </div>
    </div>

    ${Ja(d,k)}
  `;if(!e)return S;const y=S.indexOf('<div class="st-pw-inline-left-top">'),$=document.createElement("template");$.innerHTML=S.slice(y);const E=A=>$.content.querySelector(A)?.outerHTML||"",g=A=>`<i class="fa-solid fa-${A}" aria-hidden="true"></i> `;return S.slice(0,y)+`<div class="st-pw-compact-search">
      ${g("magnifying-glass")}${E(".st-pw-sidebar-search")}
      ${fe("新建菜单",E("."+u)+E("."+h),"+ 新建")}
    </div>
    <div class="st-pw-home-quick-actions">
      ${E(".st-pw-import-share-pack-btn")}
      ${E(".st-pw-toggle-multi-btn").replace(`>
        `,`>
        `+g("square-check"))}
      ${s}
      <div class="st-pw-organize-wrap">${fe("整理人设",`
        <span class="st-pw-menu-section">分组整理</span>
        <button type="button" class="st-pw-toggle-samename-btn ${d.autoGroupSameName?"is-active-mode":""}" aria-pressed="${!!d.autoGroupSameName}">
          ${g("user-group")}<span>同名成组</span>${f?`<small>${f}</small>`:""}
        </button>
        <button type="button" class="st-pw-open-character-picker" ${i.length?"":"disabled"}>
          ${g("link")}<span>按角色绑一组人设</span>${g("chevron-right")}
        </button>
        <button type="button" class="st-pw-fold-all-btn">${g("arrows-up-down")}<span>全部收起</span></button>
        <button type="button" class="st-pw-open-reorder" ${a.length?"":"disabled"}>${g("sort")}<span>调整分组顺序</span></button>
        <span class="st-pw-menu-section">数据维护</span>
        <button type="button" class="st-pw-preview-active-prompt-btn">${g("eye")}<span>生效预览</span></button>
        <button type="button" class="st-pw-scan-history-btn st-pw-home-scan-btn" ${r.isScanningHistory?"disabled":""}>${g("chart-simple")}<span>扫描使用统计</span></button>
        <button type="button" class="st-pw-sync-cloud-avatars-btn">${g("rotate-right")}<span>刷新头像</span></button>
        <button type="button" class="st-pw-open-native-persona-btn">${g("arrow-up-right-from-square")}<span>酒馆原生人设面板</span></button>
      `)}<span class="st-pw-scan-indicator" aria-hidden="true" hidden></span></div>
    </div>`}function Ys(t){if(!t)return'<div class="st-pw-active-banner">暂无生效人设，请从下方选择或新建</div>';const e=ha({kind:"persona",id:t.avatarId})||t.avatarUrl,a=ws(t.description)||"还没有人设描述，点此补充";return`<button type="button" class="st-pw-active-banner st-pw-active-persona-link" data-avatar-id="${v(t.avatarId)}"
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
  </button>`}function Lt({force:t=!1}={}){const e=document.querySelector("#stm_pw_wardrobe_modal");if(!e||e.classList.contains("st-pw-hidden")||!t&&document.activeElement&&e.contains(document.activeElement)&&(document.activeElement.tagName==="INPUT"||document.activeElement.tagName==="TEXTAREA"||document.activeElement.tagName==="SELECT")&&document.activeElement.type!=="checkbox")return;const a=Q(),s=st(),o=Xe(),n=Yt(),i=At()?.name||"",{characterGroups:l,customGroups:d,ungroupedMembers:b,sameNameBuckets:p}=Xt(s),u=s.find(x=>x.isActive)||null,h=s.find(x=>x.avatarId===r.selectedAvatarId)||u||s[0]||null;if(h&&r.selectedAvatarId!==h.avatarId&&(r.selectedAvatarId=h.avatarId),r.activeFilter.startsWith("char:")&&!l.some(x=>x.id===r.activeFilter)&&(r.activeFilter="all"),r.activeFilter.startsWith("group:")&&!d.some(x=>x.id===r.activeFilter)&&(r.activeFilter="all"),r.activeFilter.startsWith("gparent:")){const x=r.activeFilter.slice(8);d.some(R=>nt(R.name).parent===x)||(r.activeFilter="all")}const k=r.searchQuery.trim().toLowerCase(),f=u?u.meta:null,S=f?f.extraWorldbooks.filter(x=>x.enabled&&x.name):[],y=f?f.traits.filter(x=>x.enabled&&String(x.content||"").trim()):[],$=e.classList.contains("stm-embedded-wardrobe"),E=$&&r.multiSelectMode,g=$?r.inlineOptions:null,A=g?.detail,_=$&&!E&&(r.wardrobeDetailPage||!!A),L=$&&!E&&!A&&r.wardrobeReorderParent!==null;if(A){const{avatarId:x,name:R,title:D,avatarUrl:z}=h??{};A.select(h?{avatarId:x,name:R,title:D,avatarUrl:z}:null)}const N=$?Ja(a,"st-pw-add-group-btn",!0):"",c=$?`${Ys(u)}
  ${u?.lorebook||S.length||y.length?`<div class="st-pw-active-extras">
    ${u?.lorebook?`<span>世界书：${q(u.lorebook)}</span>
      <button type="button" class="st-pw-act-popup-book" data-book="${v(u.lorebook)}">条目</button>
      <button type="button" class="st-pw-act-jump-book" data-book="${v(u.lorebook)}">跳转</button>`:""}
    ${S.length||y.length?`<span>附加书 ${S.length} · 随身设定 ${y.length}</span>`:""}
  </div>`:""}`:"",m=`
    <div class="st-pw-wardrobe-dialog" role="dialog" aria-modal="true">
      ${$?"":`<div class="st-pw-modal-header">
        <div class="st-pw-header-left">
          ${$?"":'<span class="st-pw-modal-title">人设管理</span>'}
          <span class="st-pw-header-meta">当前生效：<strong>${q(u?u.name:"无")}</strong></span>
          ${u?.lorebook?`
                <span class="st-pw-header-divider">·</span>
                <span class="st-pw-header-meta">世界书：<strong>${q(u.lorebook)}</strong></span>
                <button type="button" class="menu_button st-pw-mini-btn st-pw-act-popup-book" data-book="${v(u.lorebook)}">条目</button>
                <button type="button" class="menu_button st-pw-mini-btn st-pw-act-jump-book" data-book="${v(u.lorebook)}">跳转</button>
              `:""}
          ${S.length||y.length?`<span class="st-pw-header-divider">·</span><span class="st-pw-header-meta">附加书 ${S.length} · 随身设定 ${y.length}</span>`:""}
        </div>
        <div class="st-pw-modal-header-actions">
          <button type="button" class="menu_button st-pw-mini-btn st-pw-preview-active-prompt-btn">生效预览</button>
          ${$?"":'<button type="button" class="menu_button st-pw-mini-btn st-pw-refresh-host-btn" title="同步列表"><i class="fa-solid fa-rotate"></i></button>'}
          <button type="button" class="menu_button st-pw-mini-btn st-pw-close-wardrobe-btn" title="关闭"><i class="fa-solid fa-xmark"></i> 关闭</button>
        </div>
      </div>`}

      <div class="st-pw-workbench ${E?"st-pw-bulk-mode":""} ${_?"st-pw-show-detail":"st-pw-show-list"}${A?" st-pw-external-detail":""}"${r.desktopSidebarWidth?` style="--st-pw-sidebar-w:${r.desktopSidebarWidth}px"`:""}>
        <aside class="st-pw-sidebar" tabindex="-1" aria-label="人设列表">
          ${E?zs():`${$?'<div class="st-pw-wardrobe-home-card">'+c:""}
          ${Ya({mode:"modal",compact:$,customGroups:d,filterMenu:$?Vs(s,l,d,b):"",searchId:"st_pw_search_input",charSelectId:"st_pw_create_char_group_select",hostChars:n,currentCharName:i,settings:a,sameNameBuckets:p})}

          ${Va(s,l,d,b,$)}
          ${$?`<div class="st-pw-scan-status" hidden>
            <div class="st-pw-scan-status-line"><i class="fa-solid fa-rotate-right" aria-hidden="true"></i>
              <span data-pw-scan-label role="status"></span><strong data-pw-scan-count></strong>
            </div><progress aria-label="扫描使用统计进度"></progress>
          </div></div>`:""}
          ${$&&!L?'<div class="st-pw-mobile-band" aria-hidden="true"></div>':""}
          ${L?"":N}
          ${L||$?"":Ga(a,n,i,o)}`}

          <!-- 分组树列表：同一角色下绑的多个 User 自动归在一组，自定义组也自动归在一组 -->
          <div class="st-pw-persona-list is-view-${v(E?"standard":a.viewMode||"standard")}" ${L?"hidden":""}>
            ${as(s,h?.avatarId,l,d,b,k,$)}
          </div>
          ${L?Ks(d,r.wardrobeReorderParent):""}
          ${E?Gs(a,n,i,o):""}
        </aside>

        <div class="st-pw-column-resize" role="separator" aria-label="调整人设列表宽度" aria-orientation="vertical" tabindex="0"></div>
        <main class="st-pw-detail-pane">
          ${h?A?"<div data-st-pw-inline-detail></div>":Xs(h,o,n,i,a,!!g?.openAvatarRotation,$):'<div class="st-pw-empty-state">未选择 User</div>'}
        </main>
      </div>
    </div>
  `;if(e.childElementCount>0&&m===r.lastModalRenderedHtml)return;const w=e.querySelector(".st-pw-persona-list"),C=e.querySelector(".st-pw-detail-pane"),P=w?.clientHeight?w.scrollTop:r.savedModalListScrollTop,M=e.querySelector(".st-pw-reorder-rows")?.scrollTop||0,j=C?C.scrollTop:r.savedModalDetailScrollTop;r.lastModalRenderedHtml=m,e.wardrobePopoverCleanup?.(),e.wardrobeCharacterPickerCleanup?.(),e.innerHTML=m,A&&e.querySelector("[data-st-pw-inline-detail]")?.append(A.element),qt(e),ca(e,h,s),Js(e),Ye(e),Zs(e),h&&g?.openAvatarRotation&&e.querySelector(".st-pw-avatar-rotation-btn")?.addEventListener("click",()=>{const x=r.wardrobeDraft;if(x?.id===h.avatarId&&(x.desc!==x.saved.desc||x.note!==x.saved.note)){oe("warning","人设有改动，请先保存再设置头像轮换。"),e.querySelector("#st_pw_save_base_desc_btn")?.focus({preventScroll:!0});return}g.openAvatarRotation(h.avatarId)});const W=e.querySelector(".st-pw-persona-list"),Z=e.querySelector(".st-pw-detail-pane"),X=e.querySelector(".st-pw-reorder-rows");X&&(X.scrollTop=M),W&&(W.clientHeight&&(W.scrollTop=P),W.addEventListener("scroll",()=>{r.savedModalListScrollTop=W.scrollTop},{passive:!0})),Z&&(Z.scrollTop=j,Z.addEventListener("scroll",()=>{r.savedModalDetailScrollTop=Z.scrollTop},{passive:!0}))}function Qa(t,e,a){return`
    <div class="st-pw-batch-box">
      <div class="st-pw-batch-head">
        <span>勾选要归入「<strong>${q(e)}</strong>」的 User：</span>
        <button type="button" class="st-pw-link-btn st-pw-close-batch">完成</button>
      </div>
      <div class="st-pw-batch-list">
        ${a.map(s=>{const o=t==="character"?s.meta.boundCharacters.some(n=>n.toLowerCase()===e.toLowerCase()):He(s.meta,e);return`
              <label class="st-pw-batch-item">
                <input type="checkbox" class="st-pw-batch-check" data-target-type="${v(t)}" data-target-name="${v(e)}" data-avatar-id="${v(s.avatarId)}" ${o?"checked":""} />
                <span>${q(s.name)}</span>
              </label>
            `}).join("")}
      </div>
    </div>
  `}function la(t,e,a=!1){const s=it(t?.meta),o=(e.groups||[]).filter(n=>!s.includes(n));return`
    <div class="st-pw-char-chips-row st-pw-group-chips-row">
      ${s.length===0?a?"":'<span class="st-pw-muted" style="font-size:0.82rem;">未加入自定义分组</span>':s.map(n=>`
                  <span class="st-pw-char-chip st-pw-group-chip">
                    <span class="st-pw-group-chip-jump" data-group="${v(n)}" title="点击在左侧筛选该分组下的所有 User"><i class="fa-solid fa-folder" style="opacity:0.75;margin-right:3px;"></i>${q(n)}</span>
                    <button type="button" class="st-pw-chip-remove st-pw-group-chip-remove" data-group="${v(n)}" title="从分组「${v(n)}」移出">×</button>
                  </span>
                `).join("")}
      ${a?`<button type="button" class="st-pw-persona-add st-pw-pick-detail-group" aria-label="添加分组">+ 分组</button>
        <template class="st-pw-detail-group-options">
          ${o.map(n=>`<option value="add:${v(n)}">${q(n)}</option>`).join("")}
          <option value="__new__">新建自定义分组</option>
          ${s.length>=2?'<option value="__clear_all__">清空所属分组</option>':""}
        </template>`:`<select id="st_pw_detail_group" class="text_pole st-pw-char-add-select" title="将此 User 加入自定义分组（支持同时属于多个分组）">
        <option value="">+ 加入自定义分组…</option>
        ${o.map(n=>`<option value="add:${v(n)}">加入分组：${q(n)}</option>`).join("")}
        <option value="__new__">+ 新建自定义分组…</option>
        ${s.length>=2?`<option value="__clear_all__">— 清空所属分组 (${s.length}) —</option>`:""}
      </select>`}
    </div>
  `}function It({mode:t="create_group",targetName:e="",presetParent:a="",preselectedIds:s=[],draftParent:o=void 0,draftCustomParent:n="",draftGroupName:i=void 0,onSaved:l=null}={}){const d=Q(),b=pt(st(),d.sortBy||"default"),p=String(e||"").trim(),u=String(a||"").split("/")[0].trim(),h=t==="create_group",k=t==="edit_group",f=t==="edit_group_meta",S=t==="edit_character",y=h||k||f,$=nt(p),E=Cs(d).filter(I=>h?!0:$.isSubgroup||I!==p);u&&!E.includes(u)&&E.unshift(u),$.isSubgroup&&$.parent&&!E.includes($.parent)&&E.unshift($.parent);const g=o!==void 0?String(o):h?u:$.isSubgroup?$.parent:"",A=String(n||""),_=i!==void 0?String(i):h?"":$.isSubgroup?$.child:$.fullName,L=Ee(b),N=new Set(s.filter(Boolean));if((k||f)&&p){const I=($.isSubgroup?$.child:$.fullName).toLowerCase();for(const U of b)(He(U.meta,p)||d.autoGroupSameName&&ra(U.name).toLowerCase()===I)&&N.add(U.avatarId)}else if(S&&p){const I=p.toLowerCase();for(const U of b)U.meta.boundCharacters.some(K=>K.toLowerCase()===I)&&N.add(U.avatarId)}const c=new Set(N);let m="",w="all",C="",P=[],M=document.querySelector("#st_pw_group_member_modal");M||(M=document.createElement("div"),M.id="st_pw_group_member_modal",M.className="st-pw-modal-backdrop st-pw-group-picker-backdrop",document.body.appendChild(M)),qe(M),M.style.setProperty("--pw-gp-open-height",Math.max(window.innerHeight,document.documentElement.clientHeight)+"px"),zt(M),M.classList.remove("st-pw-hidden");const j=h?"新建分组":f?`编辑分组「${p}」`:S?`管理角色「${p}」绑定的 User`:`编辑分组「${p}」与成员`,W=b.filter(I=>it(I.meta).length===0).length,Z=b.filter(I=>I.meta.favorite).length,X=g==="__custom_parent__",x=[{value:"",label:"无（一级分组）"},...E.map(I=>({value:I,label:I})),{value:"__custom_parent__",label:"新建上级大类…"}],R=x.find(I=>I.value===g)||x[0];M.innerHTML=`
    <div class="st-pw-group-picker-dialog st-pw-gp-polished ${f?"st-pw-gp-meta-only-dialog":""}" role="dialog" aria-modal="true" aria-label="${v(j)}">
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
        ${y?`
              <div class="st-pw-gp-name-wrap">
                <input type="text" id="st_pw_gp_group_name" class="text_pole st-pw-gp-name-input" aria-label="分组名称"
                  placeholder="输入分组名称（支持 大类/子组）" value="${v(_)}" autocomplete="off" />
                <div class="st-pw-gp-parent-row">
                  <span class="st-pw-gp-field-label">上级大类</span>
                  <select id="st_pw_gp_parent_select" hidden>
                    ${x.map(I=>`<option value="${v(I.value)}" ${I===R?"selected":""}>${q(I.label)}</option>`).join("")}
                  </select>
                  <button type="button" class="st-pw-gp-parent-trigger" aria-label="选择上级大类" aria-expanded="false"
                    aria-controls="st_pw_gp_parent_options"><span>${q(R.label)}</span><i class="fa-solid fa-chevron-down" aria-hidden="true"></i></button>
                  <button type="button" class="st-pw-link-btn st-pw-gp-quick-new-parent" title="创建新的上级大类">+ 新建大类</button>
                  <div id="st_pw_gp_parent_options" class="st-pw-gp-parent-options" hidden>
                    <input type="search" class="st-pw-themed-search" aria-label="搜索上级大类" placeholder="搜索上级大类…" autocomplete="off">
                    <div class="st-pw-gp-parent-matches">
                      ${x.map(I=>`<button type="button" data-pw-parent-value="${v(I.value)}"
                        aria-pressed="${I===R}">${q(I.label)}</button>`).join("")}
                      <div class="st-pw-gp-no-parent-match" role="status" hidden>没有匹配的大类</div>
                    </div>
                  </div>
                  <input type="text" id="st_pw_gp_custom_parent" class="text_pole st-pw-gp-custom-parent ${X?"":"st-pw-hidden"}"
                    aria-label="新建上级大类名称" placeholder="输入新大类名称…" value="${v(A)}" autocomplete="off" />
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
                                <button type="button" class="st-pw-filter-pill st-pw-gp-samename-chip" data-samename="${v(I.name)}" title="填入组名「${v(I.name)}」并自动勾选这 ${I.members.length} 个同名 User">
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
                  <button type="button" class="st-pw-filter-pill active" data-gp-tab="all">全部 ${b.length}</button>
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
  `;const D=M.querySelector(".st-pw-gp-list"),z=M.querySelector("#st_pw_gp_parent_select"),et=M.querySelector("#st_pw_gp_custom_parent"),gt=M.querySelector(".st-pw-gp-quick-new-parent"),at=M.querySelector("#st_pw_gp_group_name"),T=M.querySelector(".st-pw-gp-name-err"),H=M.querySelector("#st_pw_gp_search"),J=M.querySelector(".st-pw-gp-search-clear"),G=M.querySelector(".st-pw-gp-confirm-btn"),ot=M.querySelector(".st-pw-gp-select-visible"),ct=M.querySelector(".st-pw-gp-polished"),rt=M.querySelector(".st-pw-gp-parent-trigger"),dt=M.querySelector(".st-pw-gp-parent-options"),vt=dt?.querySelector("input"),Gt=[...dt?.querySelectorAll("[data-pw-parent-value]")||[]],Pe=M.querySelector(".st-pw-gp-samename-toggle"),Me=M.querySelector(".st-pw-gp-samename-chips");function is(){if(!(!rt||!z)){rt.querySelector("span").textContent=z.selectedOptions[0]?.textContent||x[0].label;for(const I of Gt)I.setAttribute("aria-pressed",String(I.dataset.pwParentValue===z.value))}}function se(I){if(!(!dt||!rt)&&(dt.hidden=!I,rt.setAttribute("aria-expanded",String(I)),I&&vt)){const U=rt.closest(".st-pw-gp-parent-row").getBoundingClientRect(),K=rt.getBoundingClientRect(),ut=ct.querySelector(".st-pw-gp-main").getBoundingClientRect().bottom,mt=K.bottom+5;dt.style.setProperty("--pw-gp-choices-top",mt-U.top+"px"),dt.style.setProperty("--pw-gp-choices-room",Math.max(82,ut-mt-6)+"px"),vt.value="",vt.dispatchEvent(new Event("input"))}}rt?.addEventListener("click",()=>se(dt.hidden)),dt?.addEventListener("keydown",I=>{I.key!=="Escape"||I.isComposing||(I.preventDefault(),I.stopPropagation(),se(!1),rt.focus({preventScroll:!0}))}),ct?.addEventListener("click",I=>{dt&&!dt.hidden&&!I.target.closest(".st-pw-gp-parent-row")&&se(!1)}),vt?.addEventListener("input",()=>{const I=vt.value.trim().toLowerCase();let U=!1;for(const K of Gt)K.hidden=!K.textContent.toLowerCase().includes(I),K.hidden||(U=!0);dt.querySelector('[role="status"]').hidden=U,dt.querySelector(".st-pw-gp-parent-matches").scrollTop=0});for(const I of Gt)I.addEventListener("click",()=>{z.value=I.dataset.pwParentValue,se(!1),z.dispatchEvent(new Event("change"))});Pe?.addEventListener("click",()=>{if(!Me)return;const I=Me.hidden=!Me.hidden;Pe.setAttribute("aria-expanded",String(!I)),Pe.setAttribute("aria-label",I?"展开同名建议":"收起同名建议")}),z?.addEventListener("change",()=>{const I=z.value==="__custom_parent__";et?.classList.toggle("st-pw-hidden",!I),et?.classList.remove("st-pw-input-invalid"),T?.classList.add("st-pw-hidden"),is(),I?et?.focus():at&&(at.placeholder=z.value?`在「${z.value}」下输入子分组名称…`:"输入分组名称（支持 大类/子组）")}),gt?.addEventListener("click",()=>{z&&(z.value="__custom_parent__",se(!1),z.dispatchEvent(new Event("change")))}),et?.addEventListener("input",()=>{et.classList.remove("st-pw-input-invalid"),T?.classList.add("st-pw-hidden")}),et?.addEventListener("keydown",I=>{I.key==="Enter"&&(I.preventDefault(),at&&!at.value.trim()?at.focus():G?.click())}),M.querySelectorAll(".st-pw-gp-samename-chip[data-samename]").forEach(I=>{I.addEventListener("click",()=>{const U=I.getAttribute("data-samename")||"";if(!U)return;const K=L.find(ut=>ut.keyLower===U.toLowerCase());if(at&&(at.value=U,at.classList.remove("st-pw-input-invalid"),T?.classList.add("st-pw-hidden")),K){c.clear();for(const ut of K.members)c.add(ut.avatarId);Ut()}})}),M.querySelector(".st-pw-gp-auto-all-samename")?.addEventListener("click",()=>{d.autoGroupSameName=!0;const{groupCount:I,memberCount:U}=Ns(b),K=document.querySelector("#st_pw_auto_group_samename");K&&(K.checked=!0),jt(),B(),I>0&&globalThis.toastr?.success?.(`已按同名自动创建/归并 ${I} 个分组（共整理 ${U} 个同名 User）`)}),M.querySelector(".st-pw-gp-switch-members")?.addEventListener("click",()=>{It({mode:"edit_group",targetName:p,draftParent:z?z.value:"",draftCustomParent:et?et.value:"",draftGroupName:at?at.value:_,onSaved:l})});function Ne(){if(z?.value==="__custom_parent__"&&!String(et?.value||"").replaceAll("/","·").trim())return T&&(T.textContent="请先输入新上级大类名称（若不需要大类，可将下拉框切回「无」）",T.classList.remove("st-pw-hidden")),et?.classList.add("st-pw-input-invalid"),et?.focus(),globalThis.toastr?.warning?.("请先输入新上级大类名称"),null;const I=String(at?.value||"").trim();if(!I)return T&&(T.textContent="请先填写分组名称",T.classList.remove("st-pw-hidden")),at?.classList.add("st-pw-input-invalid"),at?.focus(),globalThis.toastr?.warning?.("请先输入分组名称"),null;let U="";z&&(z.value==="__custom_parent__"?U=String(et?.value||"").replaceAll("/","·").trim():U=String(z.value||"").trim());const K=U?`${U}/${I.replaceAll("/","·").trim()}`:I;return Tt(K)||null}function ls(){const I=m.trim().toLowerCase();return b.filter(U=>w==="checked"&&!c.has(U.avatarId)||w==="ungrouped"&&it(U.meta).length>0||w==="fav"&&!U.meta.favorite?!1:wt(U,I))}function Ue(){const I=c.size;if(ot){const U=P.length>0&&P.every(K=>c.has(K));ot.disabled=!P.length,ot.textContent=U?"取消全选":"全选",ot.setAttribute("aria-pressed",String(U))}M.querySelectorAll(".st-pw-gp-count-num, .st-pw-gp-tab-checked-num").forEach(U=>{U.textContent=String(I)}),M.querySelectorAll("[data-gp-tab]").forEach(U=>{U.classList.toggle("active",U.getAttribute("data-gp-tab")===w)}),G&&(h?G.innerHTML=I>0?`创建分组（${I} 人）`:"创建空分组":f?G.innerHTML='<i class="fa-solid fa-check"></i> 保存修改':k?G.innerHTML=`<i class="fa-solid fa-check"></i> 保存修改 (${I})`:G.innerHTML=`<i class="fa-solid fa-check"></i> 保存成员 (${I})`)}function Ut(){const I=D?ls():[];if(P=I.map(U=>U.avatarId),Ue(),!!D){if(I.length===0){D.innerHTML=`<div class="st-pw-empty-state">${m.trim()?"没有匹配当前搜索词的 User，试试换个关键词":w==="checked"?"暂未勾选任何 User，切回「全部」点击任意行即可多选":"当前筛选下暂无 User"}</div>`;return}D.innerHTML=I.map(U=>{const K=c.has(U.avatarId),ut=Ct(U.avatarId),mt=it(U.meta),_t=k&&p?mt.filter(_e=>_e!==p):mt,Rt=_t.slice(0,2),Ot=_t.length-Rt.length,re=Rt.map(_e=>`<span class="st-pw-tiny-tag">${k?`也在:${q(_e)}`:q(_e)}</span>`).join("")+(Ot>0?`<span class="st-pw-tiny-tag" title="${v(_t.join(" / "))}">+${Ot}组</span>`:""),Vt=U.meta.boundCharacters?.length||0,$e=[];return $e.push(U.lorebook?`<span class="st-pw-item-book">${q(U.lorebook)}</span>`:'<span class="st-pw-muted">未绑书</span>'),Vt>0&&$e.push(`<span>· 绑${Vt}卡${Vt===1?`(${q(U.meta.boundCharacters[0])})`:""}</span>`),U.meta.tags?.length&&$e.push(`<span class="st-pw-muted">· #${q(U.meta.tags.slice(0,2).join(" #"))}</span>`),`
          <div class="st-pw-gp-item ${K?"is-checked":""}" data-avatar-id="${v(U.avatarId)}">
            <input type="checkbox" class="st-pw-gp-check" data-avatar-id="${v(U.avatarId)}" ${K?"checked":""} aria-label="勾选 ${v(U.name)}" />
            <img class="st-pw-item-avatar st-pw-gp-avatar b-loaded loaded" src="${v(U.avatarUrl)}" data-real-src="${v(U.avatarUrl)}" data-no-lazy="1" data-loaded="true" data-avatar-id="${v(U.avatarId)}" data-fallback-src="${v(ut)}" decoding="async" alt="" />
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
        `}).join(""),qt(D)}}function ua(I,U,K=!1){if(!I||!D)return;const ut=typeof U=="boolean"?U:!c.has(I);if(K&&C&&C!==I){const mt=P.indexOf(C),_t=P.indexOf(I);if(mt!==-1&&_t!==-1){const[Rt,Ot]=mt<_t?[mt,_t]:[_t,mt];for(let re=Rt;re<=Ot;re++){const Vt=P[re];ut?c.add(Vt):c.delete(Vt)}}else ut?c.add(I):c.delete(I)}else ut?c.add(I):c.delete(I);if(C=I,w==="checked"&&!ut){const mt=D.scrollTop;Ut(),D.scrollTop=mt;return}D.querySelectorAll(".st-pw-gp-item").forEach(mt=>{const _t=mt.getAttribute("data-avatar-id"),Rt=c.has(_t);mt.classList.toggle("is-checked",Rt);const Ot=mt.querySelector(".st-pw-gp-check");Ot&&Ot.checked!==Rt&&(Ot.checked=Rt)}),Ue()}const jt=()=>{M.classList.add("st-pw-hidden")};M.querySelector(".st-pw-gp-close-btn")?.addEventListener("click",jt),M.querySelector(".st-pw-gp-cancel-btn")?.addEventListener("click",jt),at?.addEventListener("input",()=>{T?.classList.add("st-pw-hidden"),at.classList.remove("st-pw-input-invalid")}),at?.addEventListener("keydown",I=>{I.key==="Enter"&&(I.preventDefault(),h&&c.size===0&&H?H.focus():G?.click())});let je=!1;H?.addEventListener("compositionstart",()=>{je=!0}),H?.addEventListener("compositionend",I=>{je=!1,m=I.target.value||"",J?.classList.toggle("st-pw-hidden",!m),D&&(D.scrollTop=0),Ut()}),H?.addEventListener("input",I=>{m=I.target.value||"",J?.classList.toggle("st-pw-hidden",!m),!je&&(D&&(D.scrollTop=0),Ut())}),J?.addEventListener("click",()=>{m="",H&&(H.value="",H.focus()),J.classList.add("st-pw-hidden"),D&&(D.scrollTop=0),Ut()}),M.querySelectorAll("[data-gp-tab]").forEach(I=>{I.addEventListener("click",()=>{const U=I.getAttribute("data-gp-tab")||"all";w!==U&&(w=U,D&&(D.scrollTop=0),Ut())})}),ot?.addEventListener("click",()=>{const I=P.length>0&&P.every(U=>c.has(U));for(const U of P)I?c.delete(U):c.add(U);if(w==="checked"&&I){Ut();return}D?.querySelectorAll(".st-pw-gp-item").forEach(U=>{const K=c.has(U.dataset.avatarId);U.classList.toggle("is-checked",K);const ut=U.querySelector(".st-pw-gp-check");ut&&(ut.checked=K)}),Ue()}),D?.addEventListener("click",I=>{const U=I.target.closest(".st-pw-gp-item");if(!U)return;const K=U.getAttribute("data-avatar-id");K&&(I.target.classList.contains("st-pw-gp-check")?ua(K,I.target.checked,!!I.shiftKey):(I.preventDefault(),ua(K,!c.has(K),!!I.shiftKey)))}),G?.addEventListener("click",async()=>{if(h){const I=Ne();if(!I)return;d.groups.includes(I)||d.groups.push(I);for(const K of c)Jt(lt(K),I);const U=nt(I);if(Array.isArray(d.excludedAutoSameNames)){const K=new Set([I.toLowerCase(),(U.child||U.fullName).toLowerCase()]);d.excludedAutoSameNames=d.excludedAutoSameNames.filter(ut=>!K.has(String(ut||"").trim().toLowerCase()))}r.batchAssignTarget=null,U.isSubgroup&&r.collapsedSections.delete(`gparent:${U.parent}`),r.collapsedSections.delete(`group:${I}`),$t(),F(),O(),jt(),B(),l?.(I,[...c]),globalThis.toastr?.success?.(c.size>0?`已创建分组「${I}」并加入 ${c.size} 个 User`:`已创建分组「${I}」`);return}if(f&&p){const I=Ne();if(!I)return;if(I===p){jt();return}Fe(new Map([[p,I]]));const U=nt(I);r.batchAssignTarget=null,$t(),F(),O(),jt(),B(),l?.(I,[...c]),globalThis.toastr?.success?.(!$.isSubgroup&&U.isSubgroup?`已将「${p}」归入大类「${U.parent}」`:$.isSubgroup&&!U.isSubgroup?`已将「${I}」移出大类，恢复为一级分组`:`已更新分组为「${I}」`);return}if(k&&p){const I=Ne();if(!I)return;I!==p?Fe(new Map([[p,I]])):d.groups.includes(I)||d.groups.push(I);for(const K of b){const ut=lt(K.avatarId),mt=N.has(K.avatarId);c.has(K.avatarId)?Jt(ut,I):(I===p||mt)&&ce(ut,I)}const U=nt(I);r.batchAssignTarget=null,U.isSubgroup&&r.collapsedSections.delete(`gparent:${U.parent}`),r.collapsedSections.delete(`group:${I}`),$t(),F(),O(),jt(),B(),l?.(I,[...c]),globalThis.toastr?.success?.(`已保存分组「${I}」（共 ${c.size} 人）`);return}if(S&&p){G.disabled=!0;for(const I of b){const U=N.has(I.avatarId),K=c.has(I.avatarId);!U&&K?await Pt(I.avatarId,p,{skipRefresh:!0}):U&&!K&&await Zt(I.avatarId,p,{skipRefresh:!0})}r.batchAssignTarget=null,r.collapsedSections.delete(`char:${p}`),$t(),F(),O(),jt(),B(),l?.(p,[...c]),globalThis.toastr?.success?.(`已更新角色「${p}」绑定的 User（共 ${c.size} 人）`)}}),Ut(),requestAnimationFrame(()=>{if(!(!ct?.isConnected||M.classList.contains("st-pw-hidden"))){if(matchMedia("(pointer: coarse)").matches){ct.querySelector(".st-pw-gp-close-btn")?.focus({preventScroll:!0});return}X&&et?et.focus({preventScroll:!0}):(h||f)&&at?at.focus({preventScroll:!0}):H&&H.focus({preventScroll:!0})}})}function Qs(t){const e=String(t||"").trim();if(!e)return;const a=st(),{customGroups:s}=Xt(a),o=new Map;for(const y of s){const $=nt(y.name);$.isSubgroup&&o.set($.parent,(o.get($.parent)||0)+1)}const n=s.filter(y=>{const $=nt(y.name);return $.isSubgroup&&$.parent===e}),i=s.filter(y=>!nt(y.name).isSubgroup&&y.name!==e&&!(o.get(y.name)>0)),l=[...n.map(y=>({fullName:y.name,displayName:nt(y.name).child,memberCount:y.members.length,wasChild:!0})),...i.map(y=>({fullName:y.name,displayName:y.name,memberCount:y.members.length,wasChild:!1}))],d=new Set(n.map(y=>y.name));let b=document.querySelector("#st_pw_group_member_modal");b||(b=document.createElement("div"),b.id="st_pw_group_member_modal",b.className="st-pw-modal-backdrop st-pw-group-picker-backdrop",document.body.appendChild(b)),zt(b),b.classList.remove("st-pw-hidden");const p=`编辑大类文件夹「${e}」`;b.innerHTML=`
    <div class="st-pw-group-picker-dialog" role="dialog" aria-modal="true" aria-label="${v(p)}">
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
          <input type="text" id="st_pw_parent_edit_name" class="text_pole st-pw-gp-name-input" value="${v(e)}" placeholder="输入大类名称…" autocomplete="off" />
          <div class="st-pw-gp-name-err st-pw-hidden">请先填写大类名称</div>
        </div>
        <div class="st-pw-gp-subhint">
          勾选下方已有独立分组可一键并入此大类；取消勾选现有子分组可将其移回一级独立分组。
        </div>
      </div>

      <div class="st-pw-gp-list">
        ${l.length===0?'<div class="st-pw-empty-state">暂无可调整的子分组或独立分组</div>':l.map(y=>{const $=d.has(y.fullName);return`
                    <div class="st-pw-gp-item ${$?"is-checked":""}" data-folder-name="${v(y.fullName)}">
                      <input type="checkbox" class="st-pw-gp-check" data-folder-name="${v(y.fullName)}" ${$?"checked":""} />
                      <div class="st-pw-item-main">
                        <div class="st-pw-item-title-line">
                          <i class="fa-${y.wasChild?"solid fa-folder-tree":"regular fa-folder"}" style="opacity:0.8;"></i>
                          <span class="st-pw-item-name">${q(y.displayName)}</span>
                          <span class="st-pw-tiny-tag">${y.memberCount} 人</span>
                          <span class="st-pw-tiny-tag">${y.wasChild?"当前子组":"独立分组"}</span>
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
  `;const u=()=>b.classList.add("st-pw-hidden");b.querySelector(".st-pw-gp-close-btn")?.addEventListener("click",u),b.querySelector(".st-pw-gp-cancel-btn")?.addEventListener("click",u);const h=b.querySelector("#st_pw_parent_edit_name"),k=b.querySelector(".st-pw-gp-name-err"),f=b.querySelector(".st-pw-gp-list"),S=b.querySelector(".st-pw-gp-count-num");h?.addEventListener("input",()=>{h.classList.remove("st-pw-input-invalid"),k?.classList.add("st-pw-hidden")}),f?.addEventListener("click",y=>{const $=y.target.closest(".st-pw-gp-item");if(!$)return;const E=$.getAttribute("data-folder-name");if(!E)return;const g=y.target.classList.contains("st-pw-gp-check")?y.target.checked:!d.has(E);y.target.classList.contains("st-pw-gp-check")||y.preventDefault(),g?d.add(E):d.delete(E),$.classList.toggle("is-checked",g);const A=$.querySelector(".st-pw-gp-check");A&&(A.checked=g),S&&(S.textContent=String(d.size))}),b.querySelector(".st-pw-gp-confirm-btn")?.addEventListener("click",()=>{const y=String(h?.value||"").replaceAll("/","·").trim();if(!y){k?.classList.remove("st-pw-hidden"),h?.classList.add("st-pw-input-invalid"),h?.focus(),globalThis.toastr?.warning?.("请填写大类名称");return}const $=new Map;if(y!==e){const E=Q();((E.groups||[]).includes(e)||Object.values(E.profiles||{}).some(g=>it(g).includes(e)))&&$.set(e,y)}for(const E of l){const g=d.has(E.fullName);if(E.wasChild){const A=g?`${y}/${E.displayName}`:E.displayName;A!==E.fullName&&$.set(E.fullName,A)}else g&&$.set(E.fullName,`${y}/${E.displayName}`)}$.size>0&&Fe($),r.activeFilter===`gparent:${e}`&&(r.activeFilter=d.size>0?`gparent:${y}`:"all"),r.collapsedSections.delete(`gparent:${y}`),$t(),F(),O(),u(),B(),globalThis.toastr?.success?.(`已保存大类「${y}」（共 ${d.size} 个子分组）`)}),requestAnimationFrame(()=>{h?.focus({preventScroll:!0})})}function Nt(t,e,a="",s=Dt(t)){return`
    <button type="button" class="st-pw-right-block-toggle" data-block-id="${v(t)}" aria-expanded="${!s}" title="点击折叠或展开此栏">
      <i class="fa-solid fa-chevron-${s?"right":"down"} st-pw-folder-arrow"></i>
      <span class="st-pw-block-title">${q(e)}</span>
      ${s&&a?`<span class="st-pw-block-summary-pill">${q(a)}</span>`:""}
    </button>
  `}function Xa(t,e,a="",s=!1){const o=Array.isArray(t?.meta?.boundCharacters)?t.meta.boundCharacters:[],n=String(a||"").toLowerCase(),i=[...o].sort((u,h)=>{const k=n&&u.toLowerCase()===n,f=n&&h.toLowerCase()===n;return k!==f?k?-1:1:0}),l=i.length,d=r.expandedBoundCharsForAvatar.has(t.avatarId),b=l>De&&!d,p=b?i.slice(0,De):i;return`
    <div class="st-pw-char-chips-row">
      ${l===0?'<span class="st-pw-muted" style="font-size:0.82rem;">未绑定角色</span>':p.map(u=>`
                  <span class="st-pw-char-chip">
                    <span class="st-pw-char-chip-jump" data-char="${v(u)}" title="点击在左侧筛选该角色组下的所有 User">${q(u)}</span>
                    <button type="button" class="st-pw-chip-remove" data-char="${v(u)}" title="移出该角色组">×</button>
                  </span>
                `).join("")}
      ${l>De?`
            <button type="button" class="menu_button st-pw-mini-btn st-pw-toggle-all-bound-chars" data-avatar-id="${v(t.avatarId)}">
              ${b?`展开全部 ${l} 个 ▾`:`收起 (${l}) ▴`}
            </button>
          `:""}
      ${l>=2?`
            <button type="button" class="menu_button st-pw-mini-btn st-pw-clear-persona-chars-btn" data-avatar-id="${v(t.avatarId)}" title="一键清空此 User 绑定的全部角色卡">
              清空绑定 (${l})
            </button>
          `:""}
      ${s?`<button type="button" class="st-pw-pick-detail-character st-pw-picker-trigger" aria-label="选择角色卡加入该角色组"><span>+ 选择角色卡加入该角色组</span><i class="fa-solid fa-chevron-down" aria-hidden="true"></i></button>
        <template class="st-pw-detail-character-options">
          ${e.map(u=>`<option value="${v(u.name)}">${q(u.name)}</option>`).join("")}
          <option value="__custom__">手动输入角色名…</option>
        </template>`:`<select id="st_pw_bind_char_select" class="text_pole st-pw-char-add-select">
        <option value="">+ 选择角色卡加入该角色组…</option>
        ${e.map(u=>`<option value="${v(u.name)}">${q(u.name)}</option>`).join("")}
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
                ${s.map(o=>{const n=a.activePresetId===o.id,i=Array.isArray(o.extraWorldbooks)?o.extraWorldbooks.filter(p=>p.enabled).length:0,l=Array.isArray(o.traits)?o.traits.filter(p=>p.enabled).length:0,d=o.primaryEntryStates&&typeof o.primaryEntryStates=="object"?Object.values(o.primaryEntryStates).filter(p=>p&&!p.disable).length:null,b=[o.lorebook?`${o.lorebook}${d!==null?`(${d}条开)`:""}`:"无主书"];return i&&b.push(`+${i}书`),l&&b.push(`${l}设定`),b.push(`${String(o.description||"").length}字`),`
                      <div class="st-pw-compact-row ${n?"is-active-preset":""}" data-preset-id="${v(o.id)}">
                        <span class="st-pw-mode-tag ${n?"is-constant":"is-keyword"} st-pw-apply-preset-btn" data-preset-id="${v(o.id)}" title="点击切换到此状态快照">
                          <span class="st-pw-dot"></span>${n?"当前快照":"快照"}
                        </span>
                        <span class="st-pw-row-main-text st-pw-apply-preset-btn" data-preset-id="${v(o.id)}" title="点击切换到此状态快照">
                          <strong>${q(o.name)}</strong>
                          <small class="st-pw-muted"> · ${q(b.join(" · "))}</small>
                        </span>
                        <button type="button" class="menu_button st-pw-mini-btn st-pw-apply-preset-btn" data-preset-id="${v(o.id)}" title="一键恢复此快照的描述、世界书条目开关与随身设定">
                          切换
                        </button>
                        <button type="button" class="menu_button st-pw-mini-btn st-pw-overwrite-preset-btn" data-preset-id="${v(o.id)}" title="用当前最新状态覆盖更新此快照">
                          更新
                        </button>
                        <button type="button" class="menu_button st-pw-mini-btn st-pw-preset-to-variant-btn" data-preset-id="${v(o.id)}" title="将此快照直接派生为一个新的独立 User 人设">
                          派生User
                        </button>
                        <button type="button" class="st-pw-icon-btn st-pw-delete-preset-btn" data-preset-id="${v(o.id)}" title="删除此快照">
                          <i class="fa-solid fa-xmark"></i>
                        </button>
                      </div>
                    `}).join("")}
              </div>
            `}
    </div>
  `}function es(t){return(t||[]).map(e=>`<span class="st-pw-persona-tag-chip">
    <span>${q(e)}</span><button type="button" class="st-pw-remove-persona-tag" data-tag="${v(e)}"
      aria-label="${v("移除标签 "+e)}">×</button></span>`).join("")}function Xs(t,e,a,s,o,n=!1,i=!1){const l=t.meta,d=['<option value="">— 未绑定 —</option>',...e.map(R=>`<option value="${v(R)}" ${t.lorebook===R?"selected":""}>${q(R)}</option>`)].join(""),b=s&&l.boundCharacters.some(R=>R.toLowerCase()===s.toLowerCase()),p=a.filter(R=>!l.boundCharacters.some(D=>D.toLowerCase()===R.name.toLowerCase())),u=R=>i?!r.wardrobeExpandedBlocks?.has(R):Dt(R),h=u("right:binding"),k=u("right:worldbooks"),f=u("right:traits"),S=Dt("right:desc"),y=l.extraWorldbooks.filter(R=>R.enabled).length,$=l.traits.filter(R=>R.enabled).length,E=i&&r.wardrobeDraft?.id===t.avatarId?r.wardrobeDraft:null,g=!!E?.noteTab,A=E?.desc??t.description??"",_=E?.note??l.note??"",L=`<section class="st-pw-profile-editor" data-persona="${v(t.avatarId)}">
    <div class="st-pw-profile-editor-top">
      <div class="st-pw-editor-tabs" role="group" aria-label="编辑内容">
        <button type="button" data-st-pw-editor-tab="description" aria-pressed="${!g}">人设描述</button>
        <button type="button" data-st-pw-editor-tab="note" aria-pressed="${g}">私密备注</button>
      </div>
      <button type="button" id="st_pw_save_base_desc_btn" class="menu_button st-pw-mini-btn">保存</button>
    </div>
    <textarea id="st_pw_base_description" class="text_pole" rows="6" aria-label="人设描述" placeholder="发送给 AI 的基础人设描述…" ${g?"hidden":""}>${q(A)}</textarea>
    <textarea id="st_pw_private_note" class="text_pole" rows="6" aria-label="私密备注" placeholder="仅自己可见，不发给 AI…" ${g?"":"hidden"}>${q(_)}</textarea>
  </section>`,N=i?kt(t.avatarId):null,c=`<img class="st-pw-detail-avatar b-loaded loaded" src="${v(t.avatarUrl)}" data-real-src="${v(t.avatarUrl)}" data-no-lazy="1" data-loaded="true" data-avatar-id="${v(t.avatarId)}" data-fallback-src="${v(Ct(t.avatarId))}" decoding="async" alt="" />`,m=`<button type="button" class="st-pw-rename-persona-btn${i?" st-pw-quiet-icon":" menu_button"}"
    aria-label="重命名人设" title="重命名人设"><i class="fa-solid fa-pencil" aria-hidden="true"></i></button>`,w=t.isActive||t.avatarId==="user-default.png"||t.avatarId.startsWith("luker_dedicated__"),C=(R,D,z,et="")=>`<button type="button" class="${R}" ${et}>
    <i class="fa-solid fa-${D}" aria-hidden="true"></i><span>${z}</span></button>`,P=C("st-pw-change-avatar-btn","camera","更换头像",`data-avatar-id="${v(t.avatarId)}"`),M=i&&n?ba({kind:"persona",id:t.avatarId}):null,j=Array.isArray(M?.images)&&M.images.length?`${M.enabled?"已开启":"未开启"} · ${M.images.length} 张`:"添加轮换头像",W=n?C("st-pw-avatar-rotation-btn","images","头像轮换",i?`title="${j}" aria-description="${j}"`:""):"",Z=C("st-pw-export-persona-btn","file-export","导出人设",`data-avatar-id="${v(t.avatarId)}"`)+C("st-pw-copy-persona-file","clipboard","复制文件名",`data-avatar-id="${v(t.avatarId)}"`)+C("st-pw-delete-persona-btn st-pw-danger","trash-can","删除人设",`data-avatar-id="${v(t.avatarId)}" ${w?'disabled title="当前使用中或受保护的人设不可删除"':""}`),X=t.isActive?'<span class="st-pw-current-pill">当前使用中</span>':`<button type="button" class="menu_button st-pw-primary-btn st-pw-detail-switch-btn" data-avatar-id="${v(t.avatarId)}">切换为此 User</button>`,x=`
    <div class="st-pw-profile-top">
      <div class="st-pw-persona-detail-nav">
        <button type="button" class="st-pw-detail-back"><i class="fa-solid fa-chevron-left" aria-hidden="true"></i> 人设衣柜</button>
        ${fe("更多人设操作",P+Z)}
      </div>
      <section class="st-pw-profile-hero">
        <div class="st-pw-avatar-stack">
          <button type="button" class="st-pw-change-avatar-btn st-pw-avatar-trigger st-pw-hero-avatar"
            data-avatar-id="${v(t.avatarId)}" aria-label="点击头像更换头像">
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
              <input type="text" id="st_pw_detail_tags" class="text_pole" placeholder="标签 (逗号分隔)" value="${v(l.tags.join(", "))}" />
            </div>
            ${la(t,o)}
          </div>
          <div>${X}</div>
        </div>
      </div>`}

    ${i?L+'<section class="st-pw-profile-settings">':""}

    <!-- 世界书绑定 -->
    <div class="st-pw-block st-pw-worldbook-block ${k?"is-block-collapsed":""}">
      <div class="st-pw-block-header">
        ${Nt("right:worldbooks","世界书绑定",`${t.lorebook?`主:${t.lorebook}`:"未绑主书"}${y?` · +${y}书`:""}`,k)}
      </div>
      ${k?"":`
            <div class="st-pw-wb-bind-row">
              <span class="st-pw-field-label">主世界书</span>
              ${i?`<button type="button" class="st-pw-picker-trigger st-pw-open-book-choice" data-book-select="st_pw_primary_book_select" aria-label="选择主世界书"><span>${q(t.lorebook||"— 未绑定 —")}</span><i class="fa-solid fa-chevron-down" aria-hidden="true"></i></button>`:""}
              <select id="st_pw_primary_book_select" class="text_pole st-pw-flex-select" ${i?"hidden":""}>
                ${d}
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
                ${e.filter(R=>R!==t.lorebook&&!l.extraWorldbooks.some(D=>D.name===R)).map(R=>`<option value="${v(R)}">${q(R)}</option>`).join("")}
              </select>
              <button type="button" id="st_pw_add_extra_book_btn" class="menu_button">添加</button>
            </div>

            ${l.extraWorldbooks.length>0?`
                  <div class="st-pw-compact-rows">
                    ${l.extraWorldbooks.map((R,D)=>`
                          <div class="st-pw-compact-row ${R.enabled?"":"is-disabled"}" data-idx="${D}">
                            <input type="checkbox" class="st-pw-toggle-extra-book" data-idx="${D}" ${R.enabled?"checked":""} />
                            <span class="st-pw-row-main-text">${q(R.name)}</span>
                            <button type="button" class="menu_button st-pw-mini-btn st-pw-act-popup-book" data-book="${v(R.name)}">条目</button>
                            <button type="button" class="menu_button st-pw-mini-btn st-pw-act-jump-book" data-book="${v(R.name)}">跳转</button>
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
        ${Nt("right:traits","随身设定",`${$} / ${l.traits.length} 启用`,f)}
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
                                  <input type="text" class="text_pole st-pw-trait-title" data-idx="${D}" placeholder="标题" value="${v(R.title)}" />
                                  <input type="text" class="text_pole st-pw-trait-keywords" data-idx="${D}" placeholder="触发关键词（逗号分隔，仅关键词模式生效）" value="${v(R.keywords||"")}" />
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
    <div class="st-pw-block ${h?"is-block-collapsed":""}">
      <div class="st-pw-block-header">
        ${Nt("right:binding","绑定角色卡",`已绑 ${l.boundCharacters.length} 卡`,h)}
        ${s&&!b&&(!i||!h)?`<button type="button" id="st_pw_bind_current_char_btn" class="menu_button st-pw-mini-btn" data-char="${v(s)}">+ 绑到当前角色「${q(s)}」</button>`:""}
      </div>
      ${h?"":Xa(t,p,s,i)}
    </div>

    <!-- 变体克隆 & 状态快照预设 -->
    ${ts(t,u("right:presets"))}

    <!-- 使用足迹统计 -->
    ${Za(t,u("right:stats"),i)}
    ${i?"</section>":""}

    <!-- 独立衣柜保留原版描述编辑器 -->
    ${i?"":`<div class="st-pw-block ${S?"is-block-collapsed":""}">
      <div class="st-pw-block-header">
        ${Nt("right:desc","人设描述 & 备注",`描述 ${(t.description||"").length} 字`)}
        ${S?"":'<button type="button" id="st_pw_save_base_desc_btn" class="menu_button st-pw-mini-btn">保存描述</button>'}
      </div>
      ${S?"":`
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
    <div class="st-pw-character-picker-search"><input class="st-pw-themed-search" type="search" aria-label="${v(a)}" placeholder="${v(a)}…" autocomplete="off"></div>
    <div class="st-pw-character-picker-list">
      ${s.map((y,$)=>`<button type="button" data-pw-choice-index="${$}" ${y.value===o?'aria-current="true"':""}>${q(y.label)}</button>`).join("")}
      <div class="st-pw-character-picker-empty" role="status" ${s.length?"hidden":""}>没有找到匹配项</div>
    </div>`,t.append(d);const b=d.querySelector(".st-pw-character-picker-list"),p=[...b.querySelectorAll("[data-pw-choice-index]")],u=s.map(y=>y.label.toLowerCase()),h=window.visualViewport;let k=!1;function f(){d.open&&(d.style.setProperty("--pw-picker-height",(h?.height||window.innerHeight)+"px"),d.style.setProperty("--pw-picker-top",(h?.offsetTop||0)+"px"))}const S=()=>{h?.removeEventListener("resize",f),h?.removeEventListener("scroll",f),t.wardrobeCharacterPickerCleanup===S&&(t.wardrobeCharacterPickerCleanup=null)};d.addEventListener("close",()=>{S(),d.remove(),k||n?.focus({preventScroll:!0})},{once:!0}),d.querySelector("[data-close]").addEventListener("click",()=>d.close()),d.addEventListener("click",y=>{y.target===d&&d.close()}),d.querySelector("input").addEventListener("input",y=>{const $=y.target.value.trim().toLowerCase();let E=!1;p.forEach((g,A)=>{g.hidden=!u[A].includes($),g.hidden||(E=!0)}),b.querySelector('[role="status"]').hidden=E,b.scrollTop=0}),b.addEventListener("click",y=>{const $=y.target.closest("[data-pw-choice-index]");$&&(k=!0,d.close(),i(s[Number($.dataset.pwChoiceIndex)].value))}),d.showModal(),f(),h?.addEventListener("resize",f),h?.addEventListener("scroll",f),t.wardrobeCharacterPickerCleanup=S}function qe(t){const e=document.querySelector("#stm_pw_wardrobe_modal.stm-embedded-wardrobe");t.classList.toggle("st-pw-themed-aux",!!e);const a=e&&getComputedStyle(e);for(const s of["text","em","accent","dialog-bg","input-bg","border","border-subtle","border-strong","hover-bg","selected-bg"]){const o="--st-pw-"+s,n=a?.getPropertyValue(o).trim();n?t.style.setProperty(o,n):t.style.removeProperty(o)}}function ca(t,e,a){const s=Q(),o=()=>{xt({forceRight:!0}),Lt({force:!0})},n=c=>{if(!c)return;if(t.classList.contains("stm-embedded-wardrobe")){r.wardrobeDetailPage=!0,r.wardrobeListRow=c,r.wardrobeListScrollers=[];for(let w=t.parentElement;w&&w!==document.body;w=w.parentElement)/(auto|scroll)/.test(getComputedStyle(w).overflowY)&&r.wardrobeListScrollers.push([w,w.scrollTop])}r.selectedAvatarId=c,r.expandedTraitIdx=null,r.savedModalDetailScrollTop=0,t.querySelector(".st-pw-detail-pane")&&(t.querySelector(".st-pw-detail-pane").scrollTop=0),Lt({force:!0});const m=t.querySelector(".st-pw-detail-back");m?.getClientRects().length&&(r.wardrobeListScrollers.forEach(([w])=>{w.scrollTop=0}),m.focus({preventScroll:!0}))};t.querySelector(".st-pw-active-persona-link")?.addEventListener("click",c=>n(c.currentTarget.dataset.avatarId)),t.querySelector(".st-pw-detail-back")?.addEventListener("click",()=>{r.wardrobeDetailPage=!1,r.wardrobeDraft&&r.wardrobeDraft.desc===e?.description&&r.wardrobeDraft.note===(e?.meta.note||"")&&(r.wardrobeDraft=null),Lt({force:!0}),r.wardrobeListScrollers?.forEach(([c,m])=>{c.isConnected&&(c.scrollTop=m)}),t.querySelector(".st-pw-sidebar")?.focus({preventScroll:!0})}),t.querySelectorAll(".st-pw-open-reorder").forEach(c=>{c.addEventListener("click",()=>{r.wardrobeReorderParent=c.dataset.orderParent||"",Lt({force:!0}),t.querySelector(".st-pw-finish-reorder")?.focus({preventScroll:!0})})}),t.querySelector(".st-pw-finish-reorder")?.addEventListener("click",()=>{r.wardrobeReorderParent=null,Lt({force:!0})});const i=t.querySelector(".st-pw-column-resize");if(i){const c=i.parentElement,m=c.querySelector(".st-pw-sidebar"),w=C=>{r.desktopSidebarWidth=Math.round(Math.max(260,Math.min(c.clientWidth-410,C))),c.style.setProperty("--st-pw-sidebar-w",`${r.desktopSidebarWidth}px`)};i.addEventListener("pointerdown",C=>{C.button===0&&(C.preventDefault(),i.setPointerCapture(C.pointerId))}),i.addEventListener("pointermove",C=>{i.hasPointerCapture(C.pointerId)&&w(C.clientX-c.getBoundingClientRect().left)}),i.addEventListener("keydown",C=>{["ArrowLeft","ArrowRight"].includes(C.key)&&(C.preventDefault(),w(m.clientWidth+(C.key==="ArrowRight"?24:-24)))})}t.querySelector(".st-pw-close-wardrobe-btn")?.addEventListener("click",()=>{t.classList.add("st-pw-hidden")}),t.querySelectorAll(".st-pw-do-self-update-btn").forEach(c=>{c.addEventListener("click",async m=>{m.stopPropagation(),await dr()})}),t.querySelectorAll(".st-pw-dismiss-update-btn").forEach(c=>{c.addEventListener("click",m=>{m.stopPropagation(),r.updateDismissedThisSession=!0,F(),o()})}),t.querySelectorAll(".st-pw-manual-check-update-btn").forEach(c=>{c.addEventListener("click",async m=>{m.stopPropagation(),await cr({manual:!0})})}),t.querySelector(".st-pw-refresh-host-btn")?.addEventListener("click",async()=>{await ft(),await ea({manual:!0})}),t.querySelector(".st-pw-modal-create-btn")?.addEventListener("click",()=>{document.querySelector("#create_dummy_persona")?.click()}),t.querySelector(".st-pw-modal-upload-btn")?.addEventListener("click",async()=>{await sa({targetAvatarId:""})}),t.querySelectorAll(".st-pw-sort-select").forEach(c=>{c.addEventListener("change",m=>{s.sortBy=m.target.value||"default",m.target.blur?.(),O(),F(),o()})}),t.querySelectorAll(".st-pw-view-seg-btn[data-view-mode]").forEach(c=>{c.addEventListener("click",m=>{m.stopPropagation();const w=c.getAttribute("data-view-mode")||"standard";s.viewMode!==w&&(s.viewMode=w,O(),F(),o())})});const l=()=>{const{characterGroups:c,customGroups:m}=Xt(a||st()),w=Kt(m),C=[];for(const P of c)C.push(P.id);for(const P of m)C.push(P.id);for(const P of w)P.kind==="parent"&&C.push(P.sectionId);return C.push("other_chars_archive","multi_char_general","ungrouped"),C};t.querySelectorAll(".st-pw-toggle-samename-btn").forEach(c=>{c.addEventListener("click",m=>{m.stopPropagation(),s.autoGroupSameName=!s.autoGroupSameName,s.autoGroupSameName&&(s.excludedAutoSameNames=[]);const w=document.querySelector("#st_pw_auto_group_samename");w&&(w.checked=!!s.autoGroupSameName),O(),F(),o();const C=Ee(a||st());s.autoGroupSameName?globalThis.toastr?.success?.(C.length>0?`已开启「同名自动成组」：已自动将 ${C.length} 组同名 User 归入对应分组`:"已开启「同名自动成组」（当存在 ≥2 个同名 User 时将自动归为一组）"):globalThis.toastr?.info?.("已关闭「同名自动成组」（已手动保存的自定义分组仍保留）")})});const d=t.querySelector(".st-pw-fold-all-btn");if(d){const c=t.classList.contains("stm-embedded-wardrobe"),m=[...t.querySelectorAll(".st-pw-persona-list .st-pw-folder-toggle")],w=l(),C=m.length?m.some(M=>!!M.querySelector(":scope > .fa-chevron-down")):c&&w.some(M=>!["other_chars_archive","multi_char_general","ungrouped"].includes(M)&&!r.collapsedSections.has(M)),P=d.querySelector("span")||d;P.textContent=C?"全部收起":"全部展开",d.disabled=!m.length&&(!c||w.length<=3),!c&&r.searchQuery.trim()&&(d.disabled=!0),d.addEventListener("click",M=>{M.stopPropagation(),c&&r.searchQuery.trim()&&(r.wardrobeSearchFolding=!0);for(const W of w)C?r.collapsedSections.add(W):r.collapsedSections.delete(W);$t(),F();const j=d.closest("details");j&&(j.open=!1),o()})}t.querySelectorAll(".st-pw-sync-cloud-avatars-btn").forEach(c=>{c.addEventListener("click",async m=>{m.stopPropagation();const w=c.closest("details");w&&(w.open=!1),await ft(),await ea({manual:!0})})}),t.querySelectorAll(".st-pw-open-native-persona-btn").forEach(c=>{c.addEventListener("click",m=>{m.stopPropagation();const w=c.closest("details");if(w&&(w.open=!1),typeof window.__starportOpenNativeDrawer=="function"){window.__starportOpenNativeDrawer("persona");return}const C=document.querySelector("#persona-management-button > .drawer-toggle");C&&(window.jQuery?window.jQuery(C).trigger("click"):C.click())})}),t.querySelectorAll(".st-pw-action-menu").forEach(c=>{if(c.classList.contains("st-pw-quiet-menu")){const m=c.querySelector("summary"),w=c.querySelector(".st-pw-action-menu-items");if(w&&typeof w.showPopover=="function"){w.popover="auto",w.addEventListener("toggle",W=>{W.newState==="closed"&&c.open&&(c.open=!1)});const C=window.visualViewport,P=w.classList.contains("st-pw-filter-card"),M=()=>{if(!c.isConnected||!c.open||!w.matches(":popover-open"))return;const W=m.getBoundingClientRect(),Z=t.querySelector(".st-pw-wardrobe-dialog").getBoundingClientRect(),X=C?.offsetTop||0,x=X+(C?.height||window.innerHeight),R=Math.max(8,Z.left+6),D=Math.min(window.innerWidth-8,Z.right-6);w.style.maxWidth=Math.max(100,D-R)+"px";const z=P?X+8:Math.max(X+6,Z.top+2),et=x-8,gt=Math.max(0,et-W.bottom-4),at=Math.max(0,W.top-z-4),T=gt<w.scrollHeight&&at>gt;w.style.maxHeight=Math.max(0,T?at:gt)+"px";const H=w.getBoundingClientRect();w.style.left=Math.max(R,Math.min(D-H.width,W.right-H.width))+"px",w.style.top=(T?Math.max(z,W.top-H.height-4):Math.max(z,W.bottom+4))+"px"},j=()=>{C?.removeEventListener("resize",M),C?.removeEventListener("scroll",M),window.removeEventListener("resize",M),t.wardrobePopoverCleanup===j&&(t.wardrobePopoverCleanup=null)};c.addEventListener("toggle",()=>{if(!c.isConnected)return j();if(!c.open)return w.matches(":popover-open")&&w.hidePopover(),j();t.wardrobePopoverCleanup?.(),w.showPopover(),M(),C?.addEventListener("resize",M),C?.addEventListener("scroll",M),window.addEventListener("resize",M),t.wardrobePopoverCleanup=j})}}c.addEventListener("focusout",m=>{m.relatedTarget&&!c.contains(m.relatedTarget)&&(c.open=!1)}),c.addEventListener("click",m=>{m.target.closest("button:not(:disabled)")&&(c.open=!1)}),c.addEventListener("keydown",m=>{m.key!=="Escape"||!c.open||(m.preventDefault(),c.open=!1,c.querySelector("summary")?.focus())})}),t.querySelectorAll(".st-pw-scan-history-btn").forEach(c=>{c.addEventListener("click",async m=>{m.stopPropagation();const w=c.closest("details");w&&(w.open=!1),await qa()})});const b=t.querySelector(".st-pw-rename-persona-btn");e&&b&&b.addEventListener("click",async()=>{b.disabled=!0;try{const c=(await ie("重命名人设",e.name))?.trim();if(!c||c===e.name)return;await ms(e.avatarId,c),oe("success","已重命名人设")}catch(c){oe("error",c instanceof Error?c.message:"人设改名失败，请重试。")}finally{b.disabled=!1,B()}}),t.querySelectorAll(".st-pw-delete-persona-btn").forEach(c=>{c.addEventListener("click",async()=>{const m=c.getAttribute("data-avatar-id");m&&await Da(m)})}),t.querySelectorAll(".st-pw-copy-persona-file").forEach(c=>{c.addEventListener("click",async()=>{try{await navigator.clipboard.writeText(c.dataset.avatarId),oe("success","已复制头像文件名")}catch{oe("warning","未能复制头像文件名")}})}),t.querySelectorAll(".st-pw-export-persona-btn").forEach(c=>{c.addEventListener("click",async m=>{m.stopPropagation();const w=c.getAttribute("data-avatar-id")||e?.avatarId||"";w&&await na([w])})}),t.querySelectorAll(".st-pw-import-share-pack-btn").forEach(c=>{c.addEventListener("click",m=>{m.stopPropagation(),Fs()})}),t.querySelectorAll(".st-pw-right-block-toggle").forEach(c=>{c.addEventListener("click",m=>{m.stopPropagation();const w=c.getAttribute("data-block-id");if(w){if(t.classList.contains("stm-embedded-wardrobe")){const C=r.wardrobeExpandedBlocks??=new Set;C.has(w)?C.delete(w):C.add(w)}else Es(w);o()}})}),t.querySelectorAll(".st-pw-toggle-all-bound-chars").forEach(c=>{c.addEventListener("click",m=>{m.stopPropagation();const w=c.getAttribute("data-avatar-id")||e?.avatarId||"";w&&(r.expandedBoundCharsForAvatar.has(w)?r.expandedBoundCharsForAvatar.delete(w):r.expandedBoundCharsForAvatar.add(w),F(),o())})}),t.querySelectorAll(".st-pw-clear-persona-chars-btn").forEach(c=>{c.addEventListener("click",async m=>{m.stopPropagation();const w=c.getAttribute("data-avatar-id")||e?.avatarId||"";w&&await Us(w)})}),t.querySelectorAll(".st-pw-change-avatar-btn").forEach(c=>{c.addEventListener("click",async m=>{m.stopPropagation();const w=c.getAttribute("data-avatar-id")||e?.avatarId||"";w&&await sa({targetAvatarId:w})})}),t.querySelector(".st-pw-preview-active-prompt-btn")?.addEventListener("click",c=>{const m=c.currentTarget;tr(m.closest("details")?.querySelector("summary")||m)});const p=t.querySelector("#st_pw_search_input");let u=!1;const h=c=>{const m=c.selectionStart;Lt({force:!0});const w=t.querySelector("#st_pw_search_input");w&&(w.focus({preventScroll:!0}),typeof m=="number"&&w.setSelectionRange(m,m))};p?.addEventListener("compositionstart",()=>{u=!0}),p?.addEventListener("compositionend",c=>{u=!1,r.searchQuery=c.target.value,h(c.target)}),p?.addEventListener("input",c=>{r.searchQuery=c.target.value,!(u||c.isComposing)&&(r.wardrobeSearchFolding=!1,h(c.target))});const k=c=>{r.activeFilter=c||"all",o()};t.querySelectorAll(".st-pw-filter-pill[data-filter]").forEach(c=>{c.addEventListener("click",()=>k(c.dataset.filter))}),t.querySelectorAll("[data-pw-filter-picker]").forEach(c=>{c.addEventListener("click",()=>{const m=c.closest("details");m&&(m.open=!1);const w=c.dataset.pwFilterPicker==="character";ae(t,{title:w?"按角色筛选":"按分组筛选",search:w?"搜索角色":"搜索分组",choices:ge(c.nextElementSibling?.content.querySelectorAll("option")),selected:c.dataset.pwFilterSelected,returnFocus:m?.querySelector("summary"),onPick:k})})}),t.querySelectorAll(".st-pw-char-filter-select").forEach(c=>{c.addEventListener("change",m=>{r.activeFilter=m.target.value||"all",m.target.blur?.(),o()})}),t.querySelectorAll(".st-pw-folder-toggle").forEach(c=>{c.addEventListener("click",()=>{const m=c.getAttribute("data-section-id");m&&(r.collapsedSections.has(m)?r.collapsedSections.delete(m):r.collapsedSections.add(m),$t(),o())})}),t.querySelector("#st_pw_create_char_group_select, #st_pw_inline_char_group_select")?.addEventListener("change",c=>{const m=c.target.value;c.target.value="",m&&It({mode:"edit_character",targetName:m,preselectedIds:e?[e.avatarId]:[]})}),t.querySelector(".st-pw-open-character-picker")?.addEventListener("click",c=>{const m=c.currentTarget.closest("details");m&&(m.open=!1);const w=At()?.name||"";ae(t,{title:"选择要绑定人设的角色",search:"搜索角色",returnFocus:m?.querySelector("summary"),choices:Yt().map(C=>({value:C.name,label:C.name===w?"当前角色："+C.name:C.name})),onPick:C=>It({mode:"edit_character",targetName:C,preselectedIds:e?[e.avatarId]:[]})})}),t.querySelectorAll("[data-pw-sort-choice]").forEach(c=>{c.addEventListener("click",()=>{s.sortBy=c.dataset.pwSortChoice||"default",O(),F(),o()})}),t.querySelectorAll(".st-pw-open-batch-char").forEach(c=>{c.addEventListener("click",m=>{m.stopPropagation();const w=c.getAttribute("data-char-name");w&&It({mode:"edit_character",targetName:w})})}),t.querySelectorAll(".st-pw-open-batch-group").forEach(c=>{c.addEventListener("click",m=>{m.stopPropagation();const w=c.getAttribute("data-group-name");w&&It({mode:"edit_group",targetName:w})})}),t.querySelectorAll(".st-pw-close-batch").forEach(c=>{c.addEventListener("click",()=>{r.batchAssignTarget=null,o()})}),t.querySelectorAll(".st-pw-batch-check").forEach(c=>{c.addEventListener("change",m=>{const w=m.target.getAttribute("data-target-type"),C=m.target.getAttribute("data-target-name"),P=m.target.getAttribute("data-avatar-id");if(!(!C||!P)){if(w==="character")m.target.checked?Pt(P,C):Zt(P,C);else if(w==="group"){const M=lt(P);m.target.checked?Jt(M,C):ce(M,C),O(),o()}}})}),t.querySelector(".st-pw-add-group-btn, .st-pw-inline-add-group-btn")?.addEventListener("click",()=>{It({mode:"create_group"})}),t.querySelectorAll(".st-pw-add-subgroup-btn").forEach(c=>{c.addEventListener("click",m=>{m.stopPropagation();const w=c.getAttribute("data-parent-name")||"";It({mode:"create_group",presetParent:w})})}),t.querySelectorAll(".st-pw-move-parent-group-btn").forEach(c=>{c.addEventListener("click",m=>{m.stopPropagation();const w=c.getAttribute("data-parent-name"),C=c.getAttribute("data-move-dir");w&&C&&Ia(w,m.shiftKey&&C==="up"?"top":C)})}),t.querySelectorAll(".st-pw-rename-parent-group-btn").forEach(c=>{c.addEventListener("click",m=>{m.stopPropagation();const w=c.getAttribute("data-parent-name");w&&Qs(w)})}),t.querySelectorAll(".st-pw-delete-parent-group-btn").forEach(c=>{c.addEventListener("click",async m=>{m.stopPropagation();const w=c.getAttribute("data-parent-name");if(!w||!await St(`删除大类文件夹「${w}」`,`将移除「${w}」及其下属全部子分组，组内 User 本身不会被删除（所属的其他分组不受影响）。`))return;const C=P=>nt(P).parent===w;s.groups=(s.groups||[]).filter(P=>!C(P));for(const P of Object.values(s.profiles)){if(!P)continue;const M=it(P);M.some(C)&&Ht(P,M.filter(j=>!C(j)))}(r.activeFilter===`gparent:${w}`||r.activeFilter===`group:${w}`||r.activeFilter.startsWith(`group:${w}/`))&&(r.activeFilter="all"),F(),O(),o()})}),t.querySelectorAll(".st-pw-move-group-btn").forEach(c=>{c.addEventListener("click",m=>{m.stopPropagation();const w=c.getAttribute("data-group-name"),C=c.getAttribute("data-move-dir");w&&C&&Ls(w,m.shiftKey&&C==="up"?"top":C)})}),t.querySelectorAll(".st-pw-rename-group-btn").forEach(c=>{c.addEventListener("click",m=>{m.stopPropagation();const w=c.getAttribute("data-group-name");w&&It({mode:"edit_group_meta",targetName:w})})}),t.querySelectorAll(".st-pw-delete-group-btn").forEach(c=>{c.addEventListener("click",async m=>{m.stopPropagation();const w=c.getAttribute("data-group-name");if(w&&await St(`删除自定义分组「${w}」`,"组内 User 本身不会被删除，仅从该分组移出（其他所属分组不受影响）。")){s.groups=s.groups.filter(C=>C!==w);for(const C of Object.values(s.profiles))C&&ce(C,w);if(s.autoGroupSameName){Array.isArray(s.excludedAutoSameNames)||(s.excludedAutoSameNames=[]);const C=nt(w);for(const P of[w.toLowerCase(),(C.child||C.fullName).toLowerCase()])P&&!s.excludedAutoSameNames.includes(P)&&s.excludedAutoSameNames.push(P)}r.activeFilter===`group:${w}`&&(r.activeFilter="all"),F(),O(),o()}})}),t.querySelectorAll(".st-pw-toggle-multi-btn").forEach(c=>{c.addEventListener("click",m=>{m.stopPropagation(),r.multiSelectMode=!r.multiSelectMode,r.multiSelectMode||(r.multiSelectedIds.clear(),r.lastMultiClickedAvatarId=""),F(),o()})}),t.querySelectorAll(".st-pw-multi-exit").forEach(c=>{c.addEventListener("click",m=>{m.stopPropagation(),r.multiSelectMode=!1,r.multiSelectedIds.clear(),r.lastMultiClickedAvatarId="",F(),o()})}),t.querySelectorAll(".st-pw-multi-select-visible").forEach(c=>{c.addEventListener("click",m=>{m.stopPropagation(),t.querySelectorAll(".st-pw-persona-list .st-pw-persona-item[data-avatar-id]").forEach(w=>{const C=w.getAttribute("data-avatar-id");C&&r.multiSelectedIds.add(C)}),be()})}),t.querySelectorAll(".st-pw-multi-invert-visible").forEach(c=>{c.addEventListener("click",m=>{m.stopPropagation();const w=new Set;t.querySelectorAll(".st-pw-persona-list .st-pw-persona-item[data-avatar-id]").forEach(C=>{const P=C.getAttribute("data-avatar-id");!P||w.has(P)||(w.add(P),r.multiSelectedIds.has(P)?r.multiSelectedIds.delete(P):r.multiSelectedIds.add(P))}),be()})}),t.querySelectorAll(".st-pw-multi-clear").forEach(c=>{c.addEventListener("click",m=>{m.stopPropagation(),r.multiSelectedIds.clear(),r.lastMultiClickedAvatarId="",be()})}),t.querySelectorAll(".st-pw-multi-select-section").forEach(c=>{c.addEventListener("click",m=>{m.stopPropagation();const w=c.closest(".st-pw-folder-section");if(!w)return;const C=Array.from(w.querySelectorAll(".st-pw-persona-item[data-avatar-id]")).map(M=>M.getAttribute("data-avatar-id")).filter(Boolean);if(C.length===0)return;const P=C.every(M=>r.multiSelectedIds.has(M));for(const M of C)P?r.multiSelectedIds.delete(M):r.multiSelectedIds.add(M);be()})});const f={group:["批量分组","搜索分组",Ua],character:["批量绑定角色","搜索角色卡",ja],book:["批量设世界书","搜索世界书",Ra]};if(t.querySelectorAll("[data-pw-bulk-choice]").forEach(c=>{c.addEventListener("click",()=>{if(!Ft().length)return;const m=c.dataset.pwBulkChoice,[w,C,P]=f[m],M=c.closest("details");M&&(M.open=!1),ae(t,{title:w,search:C,returnFocus:M?.querySelector("summary")||c,choices:ge(t.querySelector(`[data-pw-bulk-options="${m}"]`)?.content.querySelectorAll("option")),onPick:j=>{Ft().length&&P(j)}})})}),t.querySelectorAll(".st-pw-multi-group-select").forEach(c=>{c.addEventListener("change",async m=>{const w=m.target.value;m.target.value="",m.target.blur?.(),w&&await Ua(w)})}),t.querySelectorAll(".st-pw-multi-char-select").forEach(c=>{c.addEventListener("change",async m=>{const w=m.target.value;m.target.value="",m.target.blur?.(),w&&await ja(w)})}),t.querySelectorAll(".st-pw-multi-book-select").forEach(c=>{c.addEventListener("change",async m=>{const w=m.target.value;m.target.value="",m.target.blur?.(),w&&await Ra(w)})}),t.querySelectorAll(".st-pw-multi-fav-on").forEach(c=>{c.addEventListener("click",m=>{m.stopPropagation(),Oa(!0)})}),t.querySelectorAll(".st-pw-multi-fav-off").forEach(c=>{c.addEventListener("click",m=>{m.stopPropagation(),Oa(!1)})}),t.querySelectorAll(".st-pw-multi-export").forEach(c=>{c.addEventListener("click",async m=>{m.stopPropagation();const w=Ft();w.length>0&&await na(w)})}),t.querySelectorAll(".st-pw-multi-delete").forEach(c=>{c.addEventListener("click",async m=>{m.stopPropagation(),await Da()})}),t.querySelectorAll(".st-pw-persona-item").forEach(c=>{c.addEventListener("click",m=>{if(m.target.closest(".st-pw-fav-btn")||m.target.closest(".st-pw-use-persona-btn"))return;const w=c.getAttribute("data-avatar-id");if(w){if(r.multiSelectMode){const C=!r.multiSelectedIds.has(w);if(m.shiftKey&&r.lastMultiClickedAvatarId&&r.lastMultiClickedAvatarId!==w){const P=Array.from(t.querySelectorAll(".st-pw-persona-list .st-pw-persona-item[data-avatar-id]")),M=P.findIndex(W=>W.getAttribute("data-avatar-id")===r.lastMultiClickedAvatarId),j=P.findIndex(W=>W.getAttribute("data-avatar-id")===w);if(M!==-1&&j!==-1){const[W,Z]=M<j?[M,j]:[j,M];for(let X=W;X<=Z;X++){const x=P[X].getAttribute("data-avatar-id");x&&(C?r.multiSelectedIds.add(x):r.multiSelectedIds.delete(x))}}}C?r.multiSelectedIds.add(w):r.multiSelectedIds.delete(w),r.lastMultiClickedAvatarId=w,be();return}t.id==="stm_pw_wardrobe_modal"&&n(w)}})}),t.querySelectorAll(".st-pw-fav-btn").forEach(c=>{c.addEventListener("click",m=>{m.stopPropagation();const w=c.getAttribute("data-avatar-id");if(!w)return;const C=lt(w);C.favorite=!C.favorite,O(),o()})}),t.querySelectorAll(".st-pw-use-persona-btn, .st-pw-detail-switch-btn").forEach(c=>{c.addEventListener("click",async m=>{m.stopPropagation();const w=c.getAttribute("data-avatar-id");w&&(r.selectedAvatarId=w,await he(w))})}),t.querySelectorAll(".st-pw-act-jump-book").forEach(c=>{c.addEventListener("click",()=>{const m=c.getAttribute("data-book");if(m&&t.classList.contains("stm-embedded-wardrobe")&&r.inlineOptions?.openWorldbook){r.inlineOptions.openWorldbook(m);return}xe(m,{fromWardrobeModal:!0})})}),t.querySelectorAll(".st-pw-act-popup-book").forEach(c=>{c.addEventListener("click",()=>{const m=c.getAttribute("data-book");Hs(m)})}),!e)return;const S=e.meta,y=c=>{if(c){if(c==="__new__"){It({mode:"create_group",preselectedIds:[e.avatarId]});return}else if(c==="__clear_all__")Ht(S,[]);else{const m=c.replace(/^add:/,"").trim();if(!m)return;s.groups.includes(m)||s.groups.push(m),Jt(S,m)}F(),O(),o()}};t.querySelector("#st_pw_detail_group")?.addEventListener("change",c=>{const m=c.target.value;c.target.value="",y(m)}),t.querySelector(".st-pw-pick-detail-group")?.addEventListener("click",c=>{ae(t,{title:"添加人设分组",search:"搜索分组",returnFocus:c.currentTarget,choices:ge(t.querySelector(".st-pw-detail-group-options")?.content.querySelectorAll("option")),onPick:y})}),t.querySelectorAll(".st-pw-group-chip-remove").forEach(c=>{c.addEventListener("click",m=>{m.stopPropagation();const w=c.getAttribute("data-group");w&&(ce(S,w),F(),O(),o())})}),t.querySelectorAll(".st-pw-group-chip-jump").forEach(c=>{c.addEventListener("click",()=>{const m=c.getAttribute("data-group");m&&(r.activeFilter=`group:${m}`,r.collapsedSections.delete(`group:${m}`),$t(),o())})});const $=t.querySelector(".st-pw-persona-tag-input"),E=t.querySelector(".st-pw-persona-add-tag"),g=t.querySelector(".st-pw-persona-tag-list");if($&&E&&g){let c;const m=()=>{g.innerHTML=es(S.tags)},w=(C,P=!1)=>{if($.hidden)return;clearTimeout(c);const M=$.value;$.value="",M.trim()&&(S.tags=[...new Set([...S.tags,...M.split(/[,，]/).map(W=>W.trim()).filter(Boolean)])],O(),F());const j=()=>{!$.isConnected||document.activeElement===$||($.hidden=!0,E.setAttribute("aria-expanded","false"),m())};P?c=setTimeout(j,240):j()};E.addEventListener("click",()=>{clearTimeout(c),$.hidden=!1,E.setAttribute("aria-expanded","true"),$.focus()}),$.addEventListener("blur",()=>w(!0,!0)),$.addEventListener("keydown",C=>{C.isComposing||!["Enter","Escape"].includes(C.key)||(C.preventDefault(),C.stopPropagation(),C.key==="Escape"&&($.value=""),$.blur())}),g.addEventListener("click",C=>{const P=C.target.closest(".st-pw-remove-persona-tag");P&&(S.tags=S.tags.filter(M=>M!==P.dataset.tag),O(),F(),m())})}t.querySelector("#st_pw_detail_tags")?.addEventListener("change",c=>{S.tags=c.target.value.split(/[,，]/).map(m=>m.trim()).filter(Boolean),O(),o()}),t.querySelector("#st_pw_bind_current_char_btn")?.addEventListener("click",async c=>{const m=c.currentTarget.getAttribute("data-char");m&&await Pt(e.avatarId,m)});const A=async c=>{if(!c)return;const m=c==="__custom__"?await ie("手动输入角色卡名称","",{placeholder:"输入要绑定的角色卡名称…"})||"":c;m.trim()&&await Pt(e.avatarId,m.trim())};t.querySelector("#st_pw_bind_char_select")?.addEventListener("change",c=>{const m=c.target.value;c.target.value="",A(m)}),t.querySelector(".st-pw-pick-detail-character")?.addEventListener("click",c=>{ae(t,{title:"选择角色卡加入该角色组",search:"搜索角色卡",returnFocus:c.currentTarget,choices:ge(t.querySelector(".st-pw-detail-character-options")?.content.querySelectorAll("option")),onPick:m=>void A(m)})}),t.querySelectorAll(".st-pw-chip-remove").forEach(c=>{c.addEventListener("click",()=>{const m=c.getAttribute("data-char");m&&Zt(e.avatarId,m)})}),t.querySelectorAll(".st-pw-char-chip-jump").forEach(c=>{c.addEventListener("click",()=>{const m=c.getAttribute("data-char");m&&(r.activeFilter=`char:${m}`,o())})}),t.querySelectorAll(".st-pw-open-book-choice").forEach(c=>{c.addEventListener("click",()=>{const m=t.querySelector("#"+c.dataset.bookSelect);if(!m)return;const w=m.id==="st_pw_primary_book_select",C=ge(m.options).filter(P=>w||P.value);ae(t,{title:w?"选择主世界书":"选择附加世界书",search:"搜索世界书",choices:C,selected:m.value,returnFocus:c,onPick:P=>{m.value=P,c.querySelector("span").textContent=m.selectedOptions[0]?.textContent||"",m.dispatchEvent(new Event("change",{bubbles:!0}))}})})}),t.querySelector("#st_pw_primary_book_select")?.addEventListener("change",c=>{const m=c.target.value;Le(e.avatarId,{lorebook:m})}),t.querySelector("#st_pw_add_extra_book_btn")?.addEventListener("click",()=>{const c=t.querySelector("#st_pw_add_extra_book_select")?.value?.trim();c&&(S.extraWorldbooks.some(m=>m.name===c)||(S.extraWorldbooks.push({name:c,enabled:!0}),O(),o()))}),t.querySelectorAll(".st-pw-toggle-extra-book").forEach(c=>{c.addEventListener("change",m=>{const w=Number(m.target.getAttribute("data-idx"));S.extraWorldbooks[w]&&(S.extraWorldbooks[w].enabled=m.target.checked,O(),o())})}),t.querySelectorAll(".st-pw-remove-extra-book").forEach(c=>{c.addEventListener("click",()=>{const m=Number(c.getAttribute("data-idx"));S.extraWorldbooks.splice(m,1),O(),o()})}),t.querySelector("#st_pw_add_trait_btn")?.addEventListener("click",()=>{S.traits.push({id:`trait_${Date.now()}`,title:`设定 #${S.traits.length+1}`,content:"",enabled:!0,triggerMode:"always",keywords:""}),r.expandedTraitIdx=S.traits.length-1,O(),o()}),t.querySelectorAll(".st-pw-trait-enable").forEach(c=>{c.addEventListener("change",m=>{const w=Number(m.target.getAttribute("data-idx"));S.traits[w]&&(S.traits[w].enabled=m.target.checked,O(),o())})}),t.querySelectorAll(".st-pw-trait-toggle-mode").forEach(c=>{c.addEventListener("click",()=>{const m=Number(c.getAttribute("data-idx"));S.traits[m]&&(S.traits[m].triggerMode=S.traits[m].triggerMode==="keyword"?"always":"keyword",r.expandedTraitIdx=m,O(),o())})}),t.querySelectorAll(".st-pw-trait-expand").forEach(c=>{c.addEventListener("click",()=>{const m=Number(c.getAttribute("data-idx"));r.expandedTraitIdx=r.expandedTraitIdx===m?null:m,o()})}),t.querySelectorAll(".st-pw-trait-title").forEach(c=>{c.addEventListener("change",m=>{const w=Number(m.target.getAttribute("data-idx"));S.traits[w]&&(S.traits[w].title=m.target.value.trim(),O(),o())})}),t.querySelectorAll(".st-pw-trait-keywords").forEach(c=>{c.addEventListener("change",m=>{const w=Number(m.target.getAttribute("data-idx"));S.traits[w]&&(S.traits[w].keywords=m.target.value,O())})}),t.querySelectorAll(".st-pw-trait-content").forEach(c=>{c.addEventListener("change",m=>{const w=Number(m.target.getAttribute("data-idx"));S.traits[w]&&(S.traits[w].content=m.target.value,O())})}),t.querySelectorAll(".st-pw-trait-delete").forEach(c=>{c.addEventListener("click",()=>{const m=Number(c.getAttribute("data-idx"));S.traits.splice(m,1),r.expandedTraitIdx===m&&(r.expandedTraitIdx=null),O(),o()})});const _=t.querySelector(".st-pw-profile-editor"),L=t.querySelector("#st_pw_base_description"),N=t.querySelector("#st_pw_private_note");if(_&&L&&N){const c=r.wardrobeDraft?.id===e.avatarId?r.wardrobeDraft.saved:{desc:L.value,note:N.value},m=()=>{r.wardrobeDraft={id:e.avatarId,saved:c,noteTab:L.hidden,desc:L.value,note:N.value}};_.querySelectorAll("[data-st-pw-editor-tab]").forEach(w=>{w.addEventListener("click",()=>{const C=w.dataset.stPwEditorTab==="note";L.hidden=C,N.hidden=!C,_.querySelectorAll("[data-st-pw-editor-tab]").forEach(P=>{P.setAttribute("aria-pressed",String(P===w))}),m()})}),L.addEventListener("input",m),N.addEventListener("input",m)}t.querySelector("#st_pw_save_base_desc_btn")?.addEventListener("click",async c=>{const m=t.querySelector("#st_pw_base_description")?.value??"",w=t.querySelector("#st_pw_private_note")?.value??"",C=c.currentTarget;C.disabled=!0;try{if(!await Le(e.avatarId,{description:m})){globalThis.toastr?.error?.("人设描述未保存，请重试");return}S.note=w,O(),r.wardrobeDraft?.id===e.avatarId&&Object.assign(r.wardrobeDraft.saved,{desc:m,note:w}),globalThis.toastr?.success?.("已保存")}finally{C.disabled=!1}}),_||t.querySelector("#st_pw_private_note")?.addEventListener("change",c=>{S.note=c.target.value,O()}),t.querySelector(".st-pw-save-preset-btn")?.addEventListener("click",async()=>{const c=`状态 #${(S.presets?.length||0)+1}`,m=await ie("保存状态快照预设",c,{subtitle:"例如：日常态 / 战斗态 / IF线"});if(!m||!m.trim())return;const w=await Wa(e,m.trim());w&&(S.presets.push(w),S.activePresetId=w.id,O(),o(),globalThis.toastr?.success?.(`已保存状态快照「${w.name}」`))}),t.querySelector(".st-pw-clone-variant-btn")?.addEventListener("click",async()=>{await oa(e)}),t.querySelectorAll(".st-pw-apply-preset-btn").forEach(c=>{c.addEventListener("click",async m=>{m.stopPropagation();const w=c.getAttribute("data-preset-id");w&&await Ie(e,w)})}),t.querySelectorAll(".st-pw-overwrite-preset-btn").forEach(c=>{c.addEventListener("click",async m=>{m.stopPropagation();const w=c.getAttribute("data-preset-id"),C=S.presets.findIndex(j=>j.id===w);if(C===-1)return;const P=S.presets[C],M=await Wa(e,P.name,P.id);M&&(S.presets[C]=M,S.activePresetId=M.id,O(),o(),globalThis.toastr?.success?.(`已用当前状态更新快照「${M.name}」`))})}),t.querySelectorAll(".st-pw-preset-to-variant-btn").forEach(c=>{c.addEventListener("click",async m=>{m.stopPropagation();const w=c.getAttribute("data-preset-id"),C=S.presets.find(P=>P.id===w);C&&await oa(e,{fromPreset:C})})}),t.querySelectorAll(".st-pw-delete-preset-btn").forEach(c=>{c.addEventListener("click",async m=>{m.stopPropagation();const w=c.getAttribute("data-preset-id"),C=S.presets.find(P=>P.id===w);C&&await St("删除状态快照",`确定删除状态快照「${C.name}」吗？`)&&(S.presets=S.presets.filter(P=>P.id!==w),S.activePresetId===w&&(S.activePresetId=""),O(),o())})}),t.querySelectorAll(".st-pw-toggle-stats-detail-btn").forEach(c=>{c.addEventListener("click",m=>{m.stopPropagation(),r.showStatsDetail=!r.showStatsDetail,o()})}),t.querySelectorAll(".st-pw-reset-user-stats-btn").forEach(c=>{c.addEventListener("click",async m=>{m.stopPropagation(),await St("清空使用统计记录",`确定清空「${e.name}」的使用统计记录吗？`)&&(S.usageStats={chats:{},extraLiveMs:0},O(),o())})})}async function tr(t){const e=st().find(k=>k.isActive);let a=[];try{a=Y().chat||[]}catch{}const{blocks:s,summary:o}=await za(a);let n=document.querySelector("#st_pw_preview_modal");n||(n=document.createElement("div"),n.id="st_pw_preview_modal",n.className="st-pw-modal-backdrop",document.body.appendChild(n)),qe(n),zt(n),qt(n);const i=e&&(ha({kind:"persona",id:e.avatarId})||e.avatarUrl),l=o.map((k,f)=>{const S=k.book?`${k.book} · ${k.title}`:"随身设定";return`<div class="st-pw-preview-hit">
      <div class="st-pw-preview-meta">
        <i aria-hidden="true" class="fa-solid fa-${k.book?"book":"bookmark"}"></i>
        <strong>${v(S)}</strong>
        <span>${v(k.reason)}</span>
      </div>
      <div class="st-pw-preview-text">${v(s[f])}</div>
    </div>`}).join("");n.innerHTML=`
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
          本轮命中 <span>${o.length}</span>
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
  `;const d=n.querySelector(".st-pw-preview-sheet"),b=d.querySelector(".st-pw-close-preview-btn"),p=Array.from(d.querySelectorAll('[role="tab"]')),u=Array.from(d.querySelectorAll('[role="tabpanel"]')),h=k=>{p.forEach((f,S)=>{f.setAttribute("aria-selected",String(S===k)),f.tabIndex=S===k?0:-1,u[S].hidden=S!==k}),p[k].focus({preventScroll:!0})};p.forEach((k,f)=>k.addEventListener("click",()=>h(f))),b.addEventListener("click",()=>{n.classList.add("st-pw-hidden"),t?.focus({preventScroll:!0})}),d.addEventListener("keydown",k=>{if(k.key==="Escape")k.preventDefault(),k.stopPropagation(),b.click();else if(k.key==="Tab"){const f=u.find(S=>!S.hidden);k.shiftKey&&k.target===b?(k.preventDefault(),f.focus()):!k.shiftKey&&k.target===f&&(k.preventDefault(),b.focus())}else p.includes(k.target)&&["ArrowLeft","ArrowRight","Home","End"].includes(k.key)&&(k.preventDefault(),h(k.key==="Home"?0:k.key==="End"?1:1-p.indexOf(k.target)))}),n.classList.remove("st-pw-hidden"),p[0].focus({preventScroll:!0})}function as(t,e,a,s,o,n,i=!1){const l=Q().sortBy||"default";let d=r.activeFilter;const b=i?{global:g=>!g.isLukerCharacterOnly,dedicated:g=>g.isLukerCharacterOnly,fav:g=>g.meta.favorite,chatted:g=>{const A=kt(g.avatarId);return A.chatCount>0||A.durationMs>0}}[d]:null;if(b){t=t.filter(b);const g=new Set(t.map(L=>L.avatarId)),A=L=>g.has(L.avatarId),_=L=>L.map(N=>({...N,members:N.members.filter(A)})).filter(N=>N.members.length);a=_(a),s=_(s),o=o.filter(A),d="all"}const p=!n||i&&r.wardrobeSearchFolding;if(d==="fav"){const g=pt(t.filter(A=>A.meta.favorite&&wt(A,n)),l);return g.length?`<div class="st-pw-flat-list-body">${g.map(A=>Et(A,e)).join("")}</div>`:'<div class="st-pw-empty-state">暂无收藏的 User</div>'}if(d==="global"){const g=pt(t.filter(A=>!A.isLukerCharacterOnly&&wt(A,n)),l);return g.length?`<div class="st-pw-flat-list-body">${g.map(A=>Et(A,e)).join("")}</div>`:'<div class="st-pw-empty-state">无匹配的全局人设</div>'}if(d==="dedicated"){const g=pt(t.filter(A=>A.isLukerCharacterOnly&&wt(A,n)),l);return g.length?`<div class="st-pw-flat-list-body">${g.map(A=>Et(A,e)).join("")}</div>`:'<div class="st-pw-empty-state">无匹配的卡内专属人设</div>'}if(d==="chatted"){const g=pt(t.filter(A=>{const _=kt(A.avatarId);return(_.chatCount>0||_.durationMs>0)&&wt(A,n)}),l);return g.length?`<div class="st-pw-flat-list-body">${g.map(A=>Et(A,e)).join("")}</div>`:'<div class="st-pw-empty-state">暂无有聊天记录的 User，可在左侧列表工具点「扫描统计」回溯</div>'}const u=[],h=new Map;for(const g of a)if(!g.isCurrentChar&&g.members.length===1){const A=g.members[0].avatarId;h.set(A,(h.get(A)||0)+1)}const k=new Map,f=(g,{isNested:A=!1}={})=>{const _=r.batchAssignTarget?.type==="character"&&r.batchAssignTarget?.name.toLowerCase()===g.name.toLowerCase(),L=pt(g.members.filter(c=>wt(c,n)),l);if(n&&L.length===0)return"";const N=p&&r.collapsedSections.has(g.id);return`
      <div class="st-pw-folder-section ${A?"st-pw-subfolder-section":""}" data-section-id="${v(g.id)}">
        <div class="st-pw-folder-header">
          <div class="st-pw-folder-title-wrap st-pw-folder-toggle" data-section-id="${v(g.id)}">
            <i class="fa-solid fa-chevron-${N?"right":"down"} st-pw-folder-arrow"></i>
            ${g.avatarUrl?`<img class="st-pw-folder-char-avatar" src="${v(g.avatarUrl)}" loading="lazy" decoding="async" alt="" onerror="this.style.display='none'" />`:'<i class="fa-solid fa-user-tag st-pw-folder-icon"></i>'}
            <span class="st-pw-folder-name" title="${v(g.name)}">${q(g.name)}</span>
            <span class="st-pw-folder-count">${g.members.length}</span>
            ${g.isCurrentChar?'<span class="st-pw-tiny-tag">当前角色</span>':""}
          </div>
          <div class="st-pw-folder-actions">
            ${r.multiSelectMode&&!N&&L.length>0?'<button type="button" class="st-pw-link-btn st-pw-multi-select-section" title="全选或取消本组所有可见人设">全选本组</button>':""}
            <button type="button" class="st-pw-icon-btn st-pw-open-batch-char" data-char-name="${v(g.name)}" title="勾选/管理绑定到此角色下的多个 User">
              <i class="fa-solid fa-user-plus"></i>
            </button>
          </div>
        </div>
        ${_?Qa("character",g.name,t):""}
        ${N?"":`<div class="st-pw-folder-body">${L.length?L.map(c=>Et(c,e)).join(""):'<div class="st-pw-muted-hint">无匹配项</div>'}</div>`}
      </div>
    `},S=[],y=new Set;let $=0;for(const g of a){if(d!=="all"&&d!==g.id)continue;if(d===g.id||g.isCurrentChar){const _=f(g,{isNested:!1});_&&u.push(_);continue}if(!(r.batchAssignTarget?.type==="character"&&r.batchAssignTarget?.name.toLowerCase()===g.name.toLowerCase())&&g.members.length===1&&(h.get(g.members[0].avatarId)||0)>=3){const _=g.members[0];k.set(_.avatarId,_);continue}const A=f(g,{isNested:!0});if(A){S.push(A),$++;for(const _ of g.members)y.add(_.avatarId)}}if(d==="all"&&k.size>0){const g=pt([...k.values()].filter(A=>it(A.meta).length===0&&wt(A,n)),l);if(g.length>0){const A=p&&r.collapsedSections.has("multi_char_general");for(const _ of g)y.add(_.avatarId);$++,S.push(`
        <div class="st-pw-folder-section st-pw-subfolder-section" data-section-id="multi_char_general">
          <div class="st-pw-folder-header">
            <div class="st-pw-folder-title-wrap st-pw-folder-toggle" data-section-id="multi_char_general">
              <i class="fa-solid fa-chevron-${A?"right":"down"} st-pw-folder-arrow"></i>
              <i class="fa-solid fa-users-gear st-pw-folder-icon"></i>
              <span class="st-pw-folder-name">多角色通用绑定</span>
              <span class="st-pw-folder-count">${g.length}</span>
            </div>
            ${r.multiSelectMode&&!A&&g.length>0?'<div class="st-pw-folder-actions"><button type="button" class="st-pw-link-btn st-pw-multi-select-section">全选本组</button></div>':""}
          </div>
          ${A?"":`<div class="st-pw-folder-body">${g.map(_=>Et(_,e)).join("")}</div>`}
        </div>
      `)}}if(d==="all"&&S.length>0){const g=p&&r.collapsedSections.has("other_chars_archive");u.push(`
      <div class="st-pw-folder-section st-pw-parent-folder-section st-pw-char-archive-section" data-section-id="other_chars_archive">
        <div class="st-pw-folder-header">
          <div class="st-pw-folder-title-wrap st-pw-folder-toggle" data-section-id="other_chars_archive">
            <i class="fa-solid fa-chevron-${g?"right":"down"} st-pw-folder-arrow"></i>
            <i class="fa-solid fa-masks-theater st-pw-folder-icon"></i>
            <span class="st-pw-folder-name">其他角色绑定</span>
            <span class="st-pw-folder-count">${y.size}</span>
            <span class="st-pw-tiny-tag">${$}组</span>
          </div>
        </div>
        ${g?"":`<div class="st-pw-subfolders-wrap">${S.join("")}</div>`}
      </div>
    `)}const E=(g,{displayTitle:A=g.name,isSubfolder:_=!1,idx:L=0,total:N=1,allowReorder:c=!1}={})=>{const m=pt(g.members.filter(P=>wt(P,n)),l);if(n&&m.length===0)return"";const w=p&&r.collapsedSections.has(g.id),C=r.batchAssignTarget?.type==="group"&&r.batchAssignTarget?.name===g.name;return`
      <div class="st-pw-folder-section ${_?"st-pw-subfolder-section":""}" data-section-id="${v(g.id)}">
        <div class="st-pw-folder-header">
          <div class="st-pw-folder-title-wrap st-pw-folder-toggle" data-section-id="${v(g.id)}">
            <i class="fa-solid fa-chevron-${w?"right":"down"} st-pw-folder-arrow"></i>
            <i class="fa-${g.isSameNameGroup?"solid fa-user-group":_?"solid fa-folder-tree":"regular fa-folder"} st-pw-folder-icon"></i>
            <span class="st-pw-folder-name" title="${v(A)}">${q(A)}</span>
            <span class="st-pw-folder-count">${g.members.length}</span>
            ${g.isSameNameGroup?'<span class="st-pw-tiny-tag st-pw-samename-tag" title="同名 User 自动聚合分组">同名</span>':""}
          </div>
          <div class="st-pw-folder-actions">
            ${r.multiSelectMode&&!w&&m.length>0?'<button type="button" class="st-pw-link-btn st-pw-multi-select-section" title="全选或取消本组所有可见人设">全选本组</button>':""}
            ${i&&r.multiSelectMode?"":i?fe("分组操作："+A,`
              <button type="button" class="st-pw-open-reorder" data-order-parent="${v(_?nt(g.name).parent:"")}"><i aria-hidden="true" class="fa-solid fa-arrows-up-down"></i><span>调整分组顺序</span></button>
              <button type="button" class="st-pw-move-group-btn" data-group-name="${v(g.name)}" data-move-dir="top"><i aria-hidden="true" class="fa-solid fa-angles-up"></i><span>置顶此分组</span></button>
              <button type="button" class="st-pw-open-batch-group" data-group-name="${v(g.name)}"><i aria-hidden="true" class="fa-solid fa-user-plus"></i><span>添加成员</span></button>
              <button type="button" class="st-pw-rename-group-btn" data-group-name="${v(g.name)}"><i aria-hidden="true" class="fa-solid fa-pen"></i><span>重命名</span></button>
              <button type="button" class="st-pw-delete-group-btn st-pw-danger" data-group-name="${v(g.name)}"><i aria-hidden="true" class="fa-solid fa-trash-can"></i><span>删除分组</span></button>`):`
            ${c&&L>1?`<button type="button" class="st-pw-icon-btn st-pw-move-group-btn" data-group-name="${v(g.name)}" data-move-dir="top" title="置顶此分组"><i class="fa-solid fa-angles-up"></i></button>`:""}
            ${c&&L>0?`<button type="button" class="st-pw-icon-btn st-pw-move-group-btn" data-group-name="${v(g.name)}" data-move-dir="up" title="上移分组"><i class="fa-solid fa-arrow-up"></i></button>`:""}
            ${c&&L<N-1?`<button type="button" class="st-pw-icon-btn st-pw-move-group-btn" data-group-name="${v(g.name)}" data-move-dir="down" title="下移分组"><i class="fa-solid fa-arrow-down"></i></button>`:""}
            <button type="button" class="st-pw-icon-btn st-pw-open-batch-group" data-group-name="${v(g.name)}" title="编辑分组（可设上级大类、改名、批量增减组员）">
              <i class="fa-solid fa-user-plus"></i>
            </button>
            <button type="button" class="st-pw-icon-btn st-pw-rename-group-btn" data-group-name="${v(g.name)}" title="编辑分组名称与所属上级大类">
              <i class="fa-solid fa-pen"></i>
            </button>
            <button type="button" class="st-pw-icon-btn st-pw-delete-group-btn" data-group-name="${v(g.name)}" title="删除分组">
              <i class="fa-solid fa-trash-can"></i>
            </button>`}
          </div>
        </div>
        ${C?Qa("group",g.name,t):""}
        ${w?"":`<div class="st-pw-folder-body">${m.length?m.map(P=>Et(P,e,{currentGroupName:g.name})).join(""):`<div class="st-pw-muted-hint">组内暂无 User，${i?"在分组菜单里添加成员":"点右上角小人图标可批量勾选加入"}</div>`}</div>`}
      </div>
    `};if(d.startsWith("group:")){const g=s.find(A=>A.id===d);if(g){const A=E(g,{displayTitle:g.name,isSubfolder:!1,allowReorder:!1});A&&u.push(A)}}else if(d==="all"||d.startsWith("gparent:")){const g=Kt(s),A=d==="all"&&g.length>1;for(let _=0;_<g.length;_++){const L=g[_];if(d.startsWith("gparent:")&&d!==L.sectionId)continue;if(L.kind==="leaf"){const C=E(L.group,{displayTitle:L.group.name,isSubfolder:!1,idx:_,total:g.length,allowReorder:A});C&&u.push(C);continue}const N=L.directGroup?pt(L.directGroup.members.filter(C=>wt(C,n)),l):[],c=[],m=L.children.length>1;for(let C=0;C<L.children.length;C++){const P=L.children[C],M=E(P.group,{displayTitle:P.childName,isSubfolder:!0,idx:C,total:L.children.length,allowReorder:m});M&&c.push(M)}if(n&&N.length===0&&c.length===0)continue;const w=p&&(i||d!==L.sectionId)&&r.collapsedSections.has(L.sectionId);u.push(`
        <div class="st-pw-folder-section st-pw-parent-folder-section" data-section-id="${v(L.sectionId)}">
          <div class="st-pw-folder-header st-pw-parent-folder-header">
            <div class="st-pw-folder-title-wrap st-pw-folder-toggle" data-section-id="${v(L.sectionId)}">
              <i class="fa-solid fa-chevron-${w?"right":"down"} st-pw-folder-arrow"></i>
              <i class="fa-solid fa-folder${w?"":"-open"} st-pw-folder-icon"></i>
              <span class="st-pw-folder-name">${q(L.parentName)}</span>
              <span class="st-pw-folder-count">${L.uniqueCount}</span>
              <span class="st-pw-tiny-tag">${L.children.length}子组</span>
            </div>
            <div class="st-pw-folder-actions">
              ${i&&r.multiSelectMode?"":i?fe("分组操作："+L.parentName,`
                <button type="button" class="st-pw-open-reorder"><i aria-hidden="true" class="fa-solid fa-arrows-up-down"></i><span>调整分组顺序</span></button>
                <button type="button" class="st-pw-open-reorder" data-order-parent="${v(L.parentName)}"><i aria-hidden="true" class="fa-solid fa-list-ol"></i><span>调整子组顺序</span></button>
                <button type="button" class="st-pw-move-parent-group-btn" data-parent-name="${v(L.parentName)}" data-move-dir="top"><i aria-hidden="true" class="fa-solid fa-angles-up"></i><span>置顶此大类</span></button>
                <button type="button" class="st-pw-add-subgroup-btn" data-parent-name="${v(L.parentName)}"><i aria-hidden="true" class="fa-solid fa-folder-plus"></i><span>新建子组</span></button>
                <button type="button" class="st-pw-rename-parent-group-btn" data-parent-name="${v(L.parentName)}"><i aria-hidden="true" class="fa-solid fa-pen"></i><span>编辑大类</span></button>
                <button type="button" class="st-pw-delete-parent-group-btn st-pw-danger" data-parent-name="${v(L.parentName)}"><i aria-hidden="true" class="fa-solid fa-trash-can"></i><span>删除大类</span></button>`):`
              ${A&&_>1?`<button type="button" class="st-pw-icon-btn st-pw-move-parent-group-btn" data-parent-name="${v(L.parentName)}" data-move-dir="top" title="置顶此大类"><i class="fa-solid fa-angles-up"></i></button>`:""}
              ${A&&_>0?`<button type="button" class="st-pw-icon-btn st-pw-move-parent-group-btn" data-parent-name="${v(L.parentName)}" data-move-dir="up" title="上移大类"><i class="fa-solid fa-arrow-up"></i></button>`:""}
              ${A&&_<g.length-1?`<button type="button" class="st-pw-icon-btn st-pw-move-parent-group-btn" data-parent-name="${v(L.parentName)}" data-move-dir="down" title="下移大类"><i class="fa-solid fa-arrow-down"></i></button>`:""}
              <button type="button" class="st-pw-icon-btn st-pw-add-subgroup-btn" data-parent-name="${v(L.parentName)}" title="在「${v(L.parentName)}」下新建子分组">
                <i class="fa-solid fa-folder-plus"></i>
              </button>
              <button type="button" class="st-pw-icon-btn st-pw-rename-parent-group-btn" data-parent-name="${v(L.parentName)}" title="编辑大类「${v(L.parentName)}」（改名 / 批量勾选已有分组并入或移出）">
                <i class="fa-solid fa-pen"></i>
              </button>
              <button type="button" class="st-pw-icon-btn st-pw-delete-parent-group-btn" data-parent-name="${v(L.parentName)}" title="删除大类「${v(L.parentName)}」及其子分组">
                <i class="fa-solid fa-trash-can"></i>
              </button>`}
            </div>
          </div>
          ${w?"":`
                ${N.length>0?`<div class="st-pw-folder-body">${N.map(C=>Et(C,e,{currentGroupName:L.parentName})).join("")}</div>`:""}
                <div class="st-pw-subfolders-wrap">${c.join("")}</div>
              `}
        </div>
      `)}}if(d==="all"||d==="ungrouped"){const g=pt(o.filter(A=>wt(A,n)),l);if(a.length===0&&s.length===0)return g.length?`<div class="st-pw-flat-list-body">${g.map(A=>Et(A,e)).join("")}</div>`:'<div class="st-pw-empty-state">无匹配人设</div>';if(g.length>0||d==="ungrouped"){const A=r.collapsedSections.has("ungrouped");u.push(`
        <div class="st-pw-folder-section" data-section-id="ungrouped">
          <div class="st-pw-folder-header">
            <div class="st-pw-folder-title-wrap st-pw-folder-toggle" data-section-id="ungrouped">
              <i class="fa-solid fa-chevron-${A?"right":"down"} st-pw-folder-arrow"></i>
              <span class="st-pw-folder-name st-pw-muted">未分组</span>
              <span class="st-pw-folder-count">${g.length}</span>
            </div>
            ${r.multiSelectMode&&!A&&g.length>0?'<div class="st-pw-folder-actions"><button type="button" class="st-pw-link-btn st-pw-multi-select-section" title="一键全选未分组人设">全选本组</button></div>':""}
          </div>
          ${A?"":`<div class="st-pw-folder-body">${g.map(_=>Et(_,e)).join("")}</div>`}
        </div>
      `)}}return u.length?u.join(""):'<div class="st-pw-empty-state">无匹配人设</div>'}function xt({forceRight:t=!1}={}){const e=Q(),a=document.querySelector("#PersonaManagement .persona_management_left_column"),s=document.querySelector("#st_pw_inline_left_panel"),o=document.querySelector("#st_pw_native_persona_helper");if(!e.enhanceNativePersonaPanel){Ae(a),s?.remove(),o?.remove();return}const n=st(),i=n.find(x=>x.isActive)||null,l=Xe(),d=Yt(),b=At()?.name||"",{characterGroups:p,customGroups:u,ungroupedMembers:h,sameNameBuckets:k}=Xt(n);if(r.activeFilter.startsWith("char:")&&!p.some(x=>x.id===r.activeFilter)&&(r.activeFilter="all"),r.activeFilter.startsWith("group:")&&!u.some(x=>x.id===r.activeFilter)&&(r.activeFilter="all"),r.activeFilter.startsWith("gparent:")){const x=r.activeFilter.slice(8);u.some(R=>nt(R.name).parent===x)||(r.activeFilter="all")}const f=i||n.find(x=>x.avatarId===r.selectedAvatarId)||n[0]||null;f&&!r.selectedAvatarId&&(r.selectedAvatarId=f.avatarId);const S=document.querySelector("#PersonaManagement"),y=document.querySelector("#PersonaManagement .persona_management_right_column");if(a){let x=s;if(x||(x=document.createElement("div"),x.id="st_pw_inline_left_panel",x.className="st-pw-inline-left-panel",a.insertBefore(x,a.firstChild)),qt(x),!(!t&&document.activeElement&&x.contains(document.activeElement)&&document.activeElement.tagName==="SELECT"))if(r.useRawNativeLeftList){Ae(a);const R=`
          <div class="st-pw-raw-mode-bar">
            <span class="st-pw-muted">当前为原生平铺列表</span>
            <button type="button" class="menu_button st-pw-mini-btn st-pw-toggle-raw-list-btn">
              <i class="fa-solid fa-folder-tree"></i> 切回分组接管视图
            </button>
          </div>
        `;(x.childElementCount===0||r.lastLeftRenderedHtml!==R)&&(r.lastLeftRenderedHtml=R,x.innerHTML=R,x.querySelector(".st-pw-toggle-raw-list-btn")?.addEventListener("click",()=>{r.useRawNativeLeftList=!1,xt({forceRight:!0})}))}else{ta(a);const R=r.searchQuery.trim().toLowerCase(),D=document.activeElement&&document.activeElement.id==="st_pw_inline_search_input",z=D?document.activeElement.selectionStart:null,et=`
          ${Ya({mode:"inline",searchId:"st_pw_inline_search_input",charSelectId:"st_pw_inline_char_group_select",hostChars:d,currentCharName:b,settings:e,sameNameBuckets:k})}

          ${Va(n,p,u,h)}
          ${Ga(e,d,b,l)}

          <div class="st-pw-persona-list st-pw-inline-persona-list is-view-${v(e.viewMode||"standard")}">
            ${as(n,f?.avatarId,p,u,h,R)}
          </div>
        `;if(x.childElementCount===0||et!==r.lastLeftRenderedHtml){const gt=x.querySelector(".st-pw-inline-persona-list"),at=gt?gt.scrollTop:r.savedInlineListScrollTop,T=S?S.scrollTop:0,H=a?a.scrollTop:0,J=x.offsetHeight;if(J>0&&(x.style.minHeight=`${J}px`),r.lastLeftRenderedHtml=et,x.innerHTML=et,D){const rt=x.querySelector("#st_pw_inline_search_input");rt&&(rt.focus({preventScroll:!0}),typeof z=="number"&&rt.setSelectionRange(z,z))}const G=x.querySelector("#st_pw_inline_search_input");let ot=!1;G?.addEventListener("compositionstart",()=>{ot=!0}),G?.addEventListener("compositionend",rt=>{ot=!1,r.searchQuery=rt.target.value,r.savedInlineListScrollTop=0,xt()}),G?.addEventListener("input",rt=>{r.searchQuery=rt.target.value,!(ot||rt.isComposing)&&(r.savedInlineListScrollTop=0,xt())}),x.querySelector(".st-pw-inline-create-btn")?.addEventListener("click",()=>{document.querySelector("#create_dummy_persona")?.click()}),x.querySelector(".st-pw-inline-upload-btn")?.addEventListener("click",async()=>{await sa({targetAvatarId:""})}),x.querySelector(".st-pw-toggle-raw-list-btn")?.addEventListener("click",async()=>{r.useRawNativeLeftList=!0,xt({forceRight:!0});try{await r.hostPersonasModule?.getUserAvatars?.(!0,bt())}catch{}}),ca(x,f,n),x.querySelectorAll(".st-pw-persona-item").forEach(rt=>{rt.addEventListener("click",async dt=>{if(r.multiSelectMode||dt.target.closest(".st-pw-fav-btn")||dt.target.closest(".st-pw-use-persona-btn"))return;const vt=rt.getAttribute("data-avatar-id");vt&&(r.selectedAvatarId=vt,r.expandedTraitIdx=null,await he(vt),B())})});const ct=x.querySelector(".st-pw-inline-persona-list");ct&&(ct.scrollTop=at,ct.addEventListener("scroll",()=>{r.savedInlineListScrollTop=ct.scrollTop},{passive:!0})),a&&(a.scrollTop=H),S&&(S.scrollTop=T),requestAnimationFrame(()=>{x.style.minHeight="",ct&&Math.abs(ct.scrollTop-at)>2&&(ct.scrollTop=at),S&&Math.abs(S.scrollTop-T)>2&&(S.scrollTop=T)})}}}const $=document.querySelector("#persona_controls")||document.querySelector("#persona_description_lorebook")||document.querySelector("#persona_description");if(!$||!f)return;let E=o;if(E||(E=document.createElement("div"),E.id="st_pw_native_persona_helper",E.className="st-pw-inline-right-workbench"),E.className="st-pw-inline-right-workbench",$.id==="persona_description"?E.nextElementSibling!==$&&$.insertAdjacentElement("beforebegin",E):E.previousElementSibling!==$&&$.insertAdjacentElement("afterend",E),!t&&document.activeElement&&E.contains(document.activeElement)&&(document.activeElement.tagName==="INPUT"||document.activeElement.tagName==="TEXTAREA"||document.activeElement.tagName==="SELECT")&&document.activeElement.type!=="checkbox")return;const g=f.meta,A=f.lorebook||"",_=b&&g.boundCharacters.some(x=>x.toLowerCase()===b.toLowerCase()),L=d.filter(x=>!g.boundCharacters.some(R=>R.toLowerCase()===x.name.toLowerCase())),N=Dt("right:binding"),c=Dt("right:worldbooks"),m=Dt("right:traits"),w=g.extraWorldbooks.filter(x=>x.enabled).length,C=g.traits.filter(x=>x.enabled).length,P=it(g),M=`${P.length===0?"未分组":P.length===1?`组:${P[0]}`:`${P.length}组:${P[0]}+`} · 绑${g.boundCharacters.length}卡`,j=`
    <!-- 0. 使用足迹统计（聊过几个角色卡 · 几个聊天档 · 聊了多久） -->
    ${Za(f)}

    <!-- 1. 分组、标签与角色分组绑定 -->
    <div class="st-pw-block ${N?"is-block-collapsed":""}">
      <div class="st-pw-block-header">
        ${Nt("right:binding","分组与绑定角色卡",M)}
        <div class="st-pw-inline-header-btns">
          ${!N&&b&&!_?`<button type="button" id="st_pw_bind_current_char_btn" class="menu_button st-pw-mini-btn" data-char="${v(b)}">+ 绑到当前角色「${q(b)}」</button>`:""}
          <button type="button" class="menu_button st-pw-mini-btn st-pw-preview-active-prompt-btn">生效预览</button>
          <button type="button" class="menu_button st-pw-mini-btn st-pw-native-wardrobe-btn" title="打开独立双栏大窗口">独立窗口</button>
        </div>
      </div>

      ${N?"":`
            <div class="st-pw-detail-meta-inputs">
              <input type="text" id="st_pw_detail_tags" class="text_pole" placeholder="标签 (逗号分隔)" value="${v(g.tags.join(", "))}" />
            </div>

            ${la(f,e)}

            ${Xa(f,L,b)}
          `}
    </div>

    <!-- 1.5 变体克隆 & 状态快照预设 -->
    ${ts(f)}

    <!-- 2. 世界书绑定（主世界书 + 附加世界书） -->
    <div class="st-pw-block ${c?"is-block-collapsed":""}">
      <div class="st-pw-block-header">
        ${Nt("right:worldbooks","世界书绑定",`${A?`主:${A}`:"未绑主书"}${w?` · +${w}书`:""}`)}
      </div>
      ${c?"":`
            <div class="st-pw-wb-bind-row">
              <span class="st-pw-field-label">主世界书</span>
              <select id="st_pw_primary_book_select" class="text_pole st-pw-flex-select">
                <option value="">— 未绑定 —</option>
                ${l.map(x=>`<option value="${v(x)}" ${A===x?"selected":""}>${q(x)}</option>`).join("")}
              </select>
              <button type="button" class="menu_button st-pw-mini-btn st-pw-act-popup-book" data-book="${v(A)}" ${A?"":"disabled"}>
                查看条目
              </button>
              <button type="button" class="menu_button st-pw-mini-btn st-pw-act-jump-book" data-book="${v(A)}" ${A?"":"disabled"}>
                跳转编辑器
              </button>
            </div>

            <div class="st-pw-wb-bind-row">
              <span class="st-pw-field-label">附加书</span>
              <select id="st_pw_add_extra_book_select" class="text_pole st-pw-flex-select">
                <option value="">添加额外关联世界书…</option>
                ${l.filter(x=>x!==A&&!g.extraWorldbooks.some(R=>R.name===x)).map(x=>`<option value="${v(x)}">${q(x)}</option>`).join("")}
              </select>
              <button type="button" id="st_pw_add_extra_book_btn" class="menu_button st-pw-mini-btn">添加</button>
            </div>

            ${g.extraWorldbooks.length>0?`
                  <div class="st-pw-compact-rows">
                    ${g.extraWorldbooks.map((x,R)=>`
                          <div class="st-pw-compact-row ${x.enabled?"":"is-disabled"}" data-idx="${R}">
                            <input type="checkbox" class="st-pw-toggle-extra-book" data-idx="${R}" ${x.enabled?"checked":""} />
                            <span class="st-pw-row-main-text">${q(x.name)}</span>
                            <button type="button" class="menu_button st-pw-mini-btn st-pw-act-popup-book" data-book="${v(x.name)}">条目</button>
                            <button type="button" class="menu_button st-pw-mini-btn st-pw-act-jump-book" data-book="${v(x.name)}">跳转</button>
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
        ${Nt("right:traits",`随身设定 (${C}/${g.traits.length})`,`${C}/${g.traits.length} 启用${g.note?" · 有备注":""}`)}
        ${m?"":'<button type="button" id="st_pw_add_trait_btn" class="menu_button st-pw-mini-btn">+ 添加设定</button>'}
      </div>
      ${m?"":`
            ${g.traits.length===0?'<div class="st-pw-muted-hint">可添加随该 User 独立开关的补充设定片段（支持常驻或关键词触发）。</div>':`
                  <div class="st-pw-compact-rows">
                    ${g.traits.map((x,R)=>{const D=r.expandedTraitIdx===R,z=x.triggerMode==="keyword";return`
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
                                      <input type="text" class="text_pole st-pw-trait-title" data-idx="${R}" placeholder="标题" value="${v(x.title)}" />
                                      <input type="text" class="text_pole st-pw-trait-keywords" data-idx="${R}" placeholder="触发关键词（逗号分隔，仅关键词模式生效）" value="${v(x.keywords||"")}" />
                                    </div>
                                    <textarea class="text_pole st-pw-trait-content" data-idx="${R}" rows="4" placeholder="设定内容…">${q(x.content||"")}</textarea>
                                  </div>
                                `:""}
                          </div>
                        `}).join("")}
                  </div>
                `}
            <div class="st-pw-inline-note-row">
              <input type="text" id="st_pw_private_note" class="text_pole" placeholder="私密备注（仅自己可见，不发给 AI）…" value="${v(g.note)}" />
            </div>
          `}
    </div>
  `;if(E.childElementCount>0&&j===r.lastRightRenderedHtml)return;const W=S?S.scrollTop:0,Z=y?y.scrollTop:0,X=E.offsetHeight;X>0&&(E.style.minHeight=`${X}px`),r.lastRightRenderedHtml=j,E.innerHTML=j,qt(E),E.querySelector(".st-pw-native-wardrobe-btn")?.addEventListener("click",()=>{Te(f.avatarId)}),ca(E,f,n),y&&(y.scrollTop=Z),S&&(S.scrollTop=W),requestAnimationFrame(()=>{E.style.minHeight="",S&&Math.abs(S.scrollTop-W)>2&&(S.scrollTop=W)})}function B(){Se();const t=st().find(o=>o.isActive),e=document.querySelector("#st_pw_drawer_active_user"),a=document.querySelector("#st_pw_drawer_primary_book"),s=document.querySelector("#st_pw_drawer_extra_summary");if(e){const o=t?it(t.meta):[];e.textContent=t?`${t.name}${o.length?` (${o.join(" / ")})`:""}`:"未检测到"}if(a&&(a.textContent=t?.lorebook||"未绑定"),s){const o=t?t.meta.extraWorldbooks.filter(i=>i.enabled).length:0,n=t?t.meta.traits.filter(i=>i.enabled).length:0;s.textContent=`${o} 附加书 · ${n} 随身设定`}xt(),Lt()}function er(t,{isBoundToChar:e=!1,isHighlighted:a=!1,showUnlinkBtn:s=!1,selectedAvatarId:o=""}={}){const n=t.meta.extraWorldbooks.filter(h=>h.enabled).length,i=t.meta.traits.filter(h=>h.enabled).length,l=Array.isArray(t.meta.presets)?t.meta.presets:[],d=kt(t.avatarId),b=d.charCount>0||d.chatCount>0||d.durationMs>0,p=Ct(t.avatarId),u=o&&o===t.avatarId;return`
    <div class="st-pw-persona-item st-pw-picker-card ${u?"is-selected":""} ${t.isActive?"is-active-user":""}" data-avatar-id="${v(t.avatarId)}">
      <img class="st-pw-item-avatar b-loaded loaded" src="${v(t.avatarUrl)}" data-real-src="${v(t.avatarUrl)}" data-no-lazy="1" data-loaded="true" data-avatar-id="${v(t.avatarId)}" data-fallback-src="${v(p)}" decoding="async" alt="" />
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
          ${b?`<span class="st-pw-usage-badge">· ${d.charCount}角/${d.chatCount}档/${Be(d.durationMs)}</span>`:""}
          ${t.meta.note?`<span class="st-pw-muted">· ${q(t.meta.note)}</span>`:""}
        </div>
        ${l.length>0?`
              <div class="st-pw-picker-preset-row">
                ${l.map(h=>`
                      <button type="button" class="st-pw-picker-preset-pill ${t.meta.activePresetId===h.id?"is-active-preset":""}" data-avatar-id="${v(t.avatarId)}" data-preset-id="${v(h.id)}" title="选用此 User 并立即切换至状态快照「${v(h.name)}」">
                        <i class="fa-solid fa-bolt"></i> ${q(h.name)}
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
        <button type="button" class="menu_button st-pw-mini-btn ${u?"st-pw-primary-btn":""} st-pw-picker-choose-btn" data-avatar-id="${v(t.avatarId)}">
          ${u?"✓ 已选":"选用"}
        </button>
      </div>
    </div>
  `}function da(t,{title:e="选择本次聊天 User 人设",subtitle:a="",currentChar:s=null,connectedIds:o=[],highlightedIds:n=new Set,selectedAvatarId:i="",compactEmbed:l=!1,hasRemoveAllBtn:d=!1,onSelect:b=null,onKeepCurrent:p=null,onRemoveAll:u=null,onOpenWardrobe:h=null}={}){if(!t)return;const k=Q(),f=String(s?.name||"").trim();let S="",y=!1,$=new Set(r.collapsedSections);const E=L=>{const N=new Set(o.filter(Boolean));if(f){const c=f.toLowerCase();for(const m of L)m.meta.boundCharacters.some(w=>w.toLowerCase()===c)&&N.add(m.avatarId)}return N},g=st();let A=E(g).size>0?"char_bound":"all";function _(){const L=st(),N=L.find(T=>T.isActive)||null,c=E(L),{customGroups:m}=Xt(L),w=k.sortBy||"default",C=k.viewMode||"standard",P=S.trim().toLowerCase(),M=Kt(m);A==="char_bound"&&c.size===0&&(A="all"),A.startsWith("group:")&&!m.some(T=>T.id===A)&&(A=c.size>0?"char_bound":"all"),A.startsWith("gparent:")&&!M.some(T=>T.kind==="parent"&&T.sectionId===A)&&(A=c.size>0?"char_bound":"all");const j=L.filter(T=>T.meta.favorite).length,W=L.filter(T=>{const H=kt(T.avatarId);return H.chatCount>0||H.durationMs>0}).length,Z=document.activeElement&&t.contains(document.activeElement)&&document.activeElement.classList.contains("st-pw-picker-search"),X=Z?document.activeElement.selectionStart:null,x=t.querySelector(".st-pw-picker-list"),R=x?x.scrollTop:0;let D="";const z=T=>er(T,{isBoundToChar:c.has(T.avatarId),isHighlighted:n.has(T.avatarId),showUnlinkBtn:!!f,selectedAvatarId:i});if(A==="char_bound"){const T=pt(L.filter(H=>c.has(H.avatarId)&&wt(H,P)),w);D=T.length?`<div class="st-pw-flat-list-body">${T.map(z).join("")}</div>`:'<div class="st-pw-empty-state">无匹配的绑定人设，可切换上方「全部」或分组标签选用其他 User</div>'}else if(A==="fav"){const T=pt(L.filter(H=>H.meta.favorite&&wt(H,P)),w);D=T.length?`<div class="st-pw-flat-list-body">${T.map(z).join("")}</div>`:'<div class="st-pw-empty-state">暂无收藏的 User</div>'}else if(A==="chatted"){const T=pt(L.filter(H=>{const J=kt(H.avatarId);return(J.chatCount>0||J.durationMs>0)&&wt(H,P)}),w);D=T.length?`<div class="st-pw-flat-list-body">${T.map(z).join("")}</div>`:'<div class="st-pw-empty-state">暂无有聊天记录的 User</div>'}else if(A.startsWith("gparent:")){const T=A.slice(8),H=pt(L.filter(J=>it(J.meta).some(G=>nt(G).parent===T)&&wt(J,P)),w);D=H.length?`<div class="st-pw-flat-list-body">${H.map(z).join("")}</div>`:'<div class="st-pw-empty-state">该大类下无匹配 User</div>'}else if(A.startsWith("group:")){const T=m.find(J=>J.id===A),H=pt((T?T.members:[]).filter(J=>wt(J,P)),w);D=H.length?`<div class="st-pw-flat-list-body">${H.map(z).join("")}</div>`:'<div class="st-pw-empty-state">该分组下无匹配 User</div>'}else if(!P&&m.length>0){const T=[];if(c.size>0&&f){const G=`picker_char:${f}`,ot=$.has(G),ct=pt(L.filter(rt=>c.has(rt.avatarId)),w);T.push(`
            <div class="st-pw-folder-section" data-section-id="${v(G)}">
              <div class="st-pw-folder-header">
                <div class="st-pw-folder-title-wrap st-pw-picker-folder-toggle" data-section-id="${v(G)}">
                  <i class="fa-solid fa-chevron-${ot?"right":"down"} st-pw-folder-arrow"></i>
                  <i class="fa-solid fa-user-tag st-pw-folder-icon"></i>
                  <span class="st-pw-folder-name">${q(f)}（当前角色绑定）</span>
                  <span class="st-pw-folder-count">${ct.length}</span>
                </div>
              </div>
              ${ot?"":`<div class="st-pw-folder-body">${ct.map(z).join("")}</div>`}
            </div>
          `)}for(const G of M)if(G.kind==="leaf"){const ot=G.group,ct=$.has(ot.id),rt=pt(ot.members,w);if(rt.length===0)continue;T.push(`
              <div class="st-pw-folder-section" data-section-id="${v(ot.id)}">
                <div class="st-pw-folder-header">
                  <div class="st-pw-folder-title-wrap st-pw-picker-folder-toggle" data-section-id="${v(ot.id)}">
                    <i class="fa-solid fa-chevron-${ct?"right":"down"} st-pw-folder-arrow"></i>
                    <i class="fa-${ot.isSameNameGroup?"solid fa-user-group":"regular fa-folder"} st-pw-folder-icon"></i>
                    <span class="st-pw-folder-name">${q(ot.name)}</span>
                    <span class="st-pw-folder-count">${rt.length}</span>
                    ${ot.isSameNameGroup?'<span class="st-pw-tiny-tag st-pw-samename-tag">同名</span>':""}
                  </div>
                </div>
                ${ct?"":`<div class="st-pw-folder-body">${rt.map(z).join("")}</div>`}
              </div>
            `)}else{if(G.uniqueCount===0)continue;const ot=$.has(G.sectionId),ct=G.directGroup?pt(G.directGroup.members,w):[],rt=G.children.map(dt=>{const vt=pt(dt.group.members,w);if(vt.length===0)return"";const Gt=$.has(dt.group.id);return`
                  <div class="st-pw-folder-section st-pw-subfolder-section" data-section-id="${v(dt.group.id)}">
                    <div class="st-pw-folder-header">
                      <div class="st-pw-folder-title-wrap st-pw-picker-folder-toggle" data-section-id="${v(dt.group.id)}">
                        <i class="fa-solid fa-chevron-${Gt?"right":"down"} st-pw-folder-arrow"></i>
                        <i class="fa-solid fa-folder-tree st-pw-folder-icon"></i>
                        <span class="st-pw-folder-name">${q(dt.childName)}</span>
                        <span class="st-pw-folder-count">${vt.length}</span>
                      </div>
                    </div>
                    ${Gt?"":`<div class="st-pw-folder-body">${vt.map(z).join("")}</div>`}
                  </div>
                `}).filter(Boolean).join("");T.push(`
              <div class="st-pw-folder-section st-pw-parent-folder-section" data-section-id="${v(G.sectionId)}">
                <div class="st-pw-folder-header st-pw-parent-folder-header">
                  <div class="st-pw-folder-title-wrap st-pw-picker-folder-toggle" data-section-id="${v(G.sectionId)}">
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
            `)}const H=new Set(m.flatMap(G=>G.members.map(ot=>ot.avatarId))),J=pt(L.filter(G=>!H.has(G.avatarId)&&!c.has(G.avatarId)),w);if(J.length>0){const G=$.has("picker_ungrouped");T.push(`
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
                  ${s?.avatarUrl?`<img class="st-pw-picker-char-avatar" src="${v(s.avatarUrl)}" alt="" onerror="this.style.display='none'" />`:'<i class="fa-solid fa-masks-theater st-pw-picker-icon"></i>'}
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
          <input type="text" class="text_pole st-pw-picker-search st-pw-themed-search" placeholder="搜索 User、分组、标签、世界书…" value="${v(S)}" autocomplete="off" />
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
                <button type="button" class="st-pw-filter-pill ${A==="char_bound"?"active":""}" data-picker-tab="char_bound">
                  <i class="fa-solid fa-star"></i> 当前角色绑定 (${c.size})
                </button>
              `:""}
          <button type="button" class="st-pw-filter-pill ${A==="all"?"active":""}" data-picker-tab="all">
            全部 (${L.length})
          </button>
          ${W>0?`<button type="button" class="st-pw-filter-pill ${A==="chatted"?"active":""}" data-picker-tab="chatted">已聊过 (${W})</button>`:""}
          ${j>0?`<button type="button" class="st-pw-filter-pill ${A==="fav"?"active":""}" data-picker-tab="fav">收藏 (${j})</button>`:""}
          ${M.length<=3&&m.length<=4?M.map(T=>T.kind==="parent"?`
                        <button type="button" class="st-pw-filter-pill ${A===T.sectionId?"active":""}" data-picker-tab="${v(T.sectionId)}">
                          <i class="fa-solid fa-folder-open"></i> ${q(T.parentName)} (${T.uniqueCount})
                        </button>
                      `:`
                        <button type="button" class="st-pw-filter-pill ${A===T.group.id?"active":""}" data-picker-tab="${v(T.group.id)}">
                          ${q(T.group.name)} (${T.group.members.length})
                        </button>
                      `).join(""):`
                <select class="text_pole st-pw-char-filter-select st-pw-picker-group-select ${A.startsWith("group:")||A.startsWith("gparent:")?"is-active-select":""}">
                  <option value="all">按分组筛选 (${m.length})…</option>
                  ${M.map(T=>{if(T.kind==="leaf")return`<option value="${v(T.group.id)}" ${A===T.group.id?"selected":""}>📁 ${q(T.group.name)} (${T.group.members.length})</option>`;const H=`<option value="${v(T.sectionId)}" ${A===T.sectionId?"selected":""}>📁 ${q(T.parentName)} · 全部 (${T.uniqueCount})</option>`,J=T.children.map(G=>`<option value="${v(G.group.id)}" ${A===G.group.id?"selected":""}>　├ 📂 ${q(G.childName)} (${G.group.members.length})</option>`).join("");return H+J}).join("")}
                </select>
              `}
        </div>

        <div class="st-pw-persona-list st-pw-picker-list is-view-${v(C)}">
          ${D}
        </div>

        <div class="st-pw-picker-footer">
          <div class="st-pw-picker-footer-left">
            ${f?`
                  <label class="st-pw-picker-bind-chk" title="勾选后，若从「全部」或其他分组选用了尚未绑定此角色的 User，会自动将其加入「${v(f)}」的角色组">
                    <input type="checkbox" class="st-pw-picker-auto-bind" ${y?"checked":""} />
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
    `,qt(t),Z){const T=t.querySelector(".st-pw-picker-search");T&&(T.focus({preventScroll:!0}),typeof X=="number"&&T.setSelectionRange(X,X))}const et=t.querySelector(".st-pw-picker-list");et&&R>0&&(et.scrollTop=R);const gt=t.querySelector(".st-pw-picker-search");gt?.addEventListener("keydown",T=>{T.key==="Enter"&&(T.preventDefault(),T.stopPropagation())});let at=!1;gt?.addEventListener("compositionstart",()=>{at=!0}),gt?.addEventListener("compositionend",T=>{at=!1,S=T.target.value,_()}),gt?.addEventListener("input",T=>{S=T.target.value,!(at||T.isComposing)&&_()}),t.querySelector(".st-pw-picker-sort")?.addEventListener("change",T=>{k.sortBy=T.target.value||"default",T.target.blur?.(),O(),F(),_()}),t.querySelectorAll(".st-pw-view-seg-btn[data-view-mode]").forEach(T=>{T.addEventListener("click",H=>{H.stopPropagation(),k.viewMode=T.getAttribute("data-view-mode")||"standard",O(),F(),_()})}),t.querySelectorAll("[data-picker-tab]").forEach(T=>{T.addEventListener("click",H=>{H.stopPropagation(),A=T.getAttribute("data-picker-tab")||"all",_()})}),t.querySelector(".st-pw-picker-group-select")?.addEventListener("change",T=>{A=T.target.value||"all",T.target.blur?.(),_()}),t.querySelectorAll(".st-pw-picker-folder-toggle").forEach(T=>{T.addEventListener("click",H=>{H.stopPropagation();const J=T.getAttribute("data-section-id");J&&($.has(J)?$.delete(J):$.add(J),_())})}),t.querySelector(".st-pw-picker-auto-bind")?.addEventListener("change",T=>{y=!!T.target.checked}),t.querySelectorAll(".st-pw-fav-btn").forEach(T=>{T.addEventListener("click",H=>{H.stopPropagation();const J=T.getAttribute("data-avatar-id");if(!J)return;const G=lt(J);G.favorite=!G.favorite,O(),F(),_()})}),t.querySelectorAll(".st-pw-picker-unlink-one").forEach(T=>{T.addEventListener("click",async H=>{H.stopPropagation();const J=T.getAttribute("data-avatar-id");!J||!f||(await Zt(J,f),_())})}),t.querySelectorAll(".st-pw-picker-preset-pill").forEach(T=>{T.addEventListener("click",async H=>{H.stopPropagation();const J=T.getAttribute("data-avatar-id"),G=T.getAttribute("data-preset-id")||"";J&&await b?.({avatarId:J,presetId:G,autoBind:y})})}),t.querySelectorAll(".st-pw-picker-card").forEach(T=>{T.addEventListener("click",async H=>{if(H.target.closest(".st-pw-fav-btn")||H.target.closest(".st-pw-picker-unlink-one")||H.target.closest(".st-pw-picker-preset-pill"))return;H.stopPropagation();const J=T.getAttribute("data-avatar-id");J&&await b?.({avatarId:J,presetId:"",autoBind:y})})}),t.querySelector(".st-pw-picker-keep-btn")?.addEventListener("click",T=>{T.stopPropagation(),p?.()}),t.querySelector(".st-pw-picker-remove-all-btn")?.addEventListener("click",T=>{T.stopPropagation(),u?.()}),t.querySelector(".st-pw-picker-open-wardrobe-btn")?.addEventListener("click",T=>{T.stopPropagation(),h?.()})}_()}async function ve({avatarId:t,presetId:e="",autoBind:a=!1,charName:s="",lockToChatIfEnabled:o=!0}={}){if(t){if(await yt(),a&&s&&await Pt(t,s,{skipRefresh:!0}),await he(t,{allowChatAutoLock:o}),e){const n=st().find(i=>i.avatarId===t);n&&await Ie(n,e)}if(o)try{const n=Y();typeof r.hostPersonasModule?.lockPersona=="function"?await r.hostPersonasModule.lockPersona("chat"):typeof r.hostPersonasModule?.setPersonaLockState=="function"?await r.hostPersonasModule.setPersonaLockState(!0,"chat"):n.chatMetadata&&typeof n.chatMetadata=="object"&&(n.chatMetadata.persona=t,n.saveMetadataDebounced?.()),n.chatMetadata&&typeof n.chatMetadata=="object"&&!n.chatMetadata.persona&&(n.chatMetadata.persona=t,n.saveMetadataDebounced?.())}catch{}F(),B()}}function ye(t){let e=null,a,s=!1;try{e=Y().powerUserSettings||globalThis.power_user,e&&e.default_persona&&(a=e.default_persona,s=!0,e.default_persona=null)}catch{}const o=()=>{s&&e&&!e.default_persona&&(e.default_persona=a)};try{const i=(Y()?.Popup||r.hostPopupModule?.Popup)?.util?.popups?.find(l=>l?.dlg===t);if(i&&typeof i.complete=="function"){Promise.resolve(i.complete(null)).finally(()=>{setTimeout(o,35)});return}}catch{}const n=t.querySelector(".popup-button-ok");if(n)n.click();else try{t.close?.()}catch{}setTimeout(o,35)}function ar(t){if(!(t instanceof HTMLElement)||t.dataset.stPwTaken==="1"||!Q().takeoverChatPersonaSelector)return;const e=t.querySelector(".popup-content"),a=e?.querySelector(".persona-list.avatars_inline");if(!e||!a)return;t.dataset.stPwTaken="1";const s=new Map,o=new Set;if(a.querySelectorAll('.avatar[data-type="persona"][data-pid]').forEach(p=>{const u=String(p.getAttribute("data-pid")||"").trim();u&&(s.set(u,p),p.classList.contains("is_active")&&o.add(u))}),r.pendingNewChatPersonaChoice&&r.pendingNewChatPersonaChoice.confirmed&&r.pendingNewChatPersonaChoice.suppressPopupUntil>Date.now()){const p=r.pendingNewChatPersonaChoice;p.consumedByPopup=!0,r.pendingNewChatPersonaChoice=null,t.style.display="none",t.style.opacity="0",t.style.pointerEvents="none",setTimeout(async()=>{p.autoBind&&p.charName&&await Pt(p.avatarId,p.charName,{skipRefresh:!0});const u=s.get(p.avatarId);u?(u.click(),setTimeout(async()=>{if(lt(p.avatarId).lastUsedAt=Date.now(),p.presetId&&!p.appliedFallback){const h=st().find(k=>k.avatarId===p.avatarId);h&&await Ie(h,p.presetId)}O(),B()},50)):(ye(t),p.appliedFallback||setTimeout(async()=>{await ve({avatarId:p.avatarId,presetId:p.presetId,autoBind:!1,charName:p.charName,lockToChatIfEnabled:!0})},40))},0);return}const n=At(),i=t.querySelector('.popup-controls .popup-button-custom[data-result="2"]'),l=e.querySelector("h3")?.textContent?.trim()||"";t.classList.add("st-pw-chat-picker-dialog"),Array.from(e.children).forEach(p=>{p instanceof HTMLElement&&(p.style.display="none")});const d=document.createElement("div");d.className="st-pw-chat-picker-host",d.addEventListener("mousedown",p=>p.stopPropagation()),d.addEventListener("touchstart",p=>p.stopPropagation(),{passive:!0}),e.appendChild(d);const b=n?.name?`为「${n.name}」选择聊天 User`:l||"选择聊天 User 人设";da(d,{title:b,subtitle:s.size>0?`已关联 ${s.size} 套人设，也可切到全部分组任选`:"",currentChar:n,connectedIds:[...s.keys()],highlightedIds:o,hasRemoveAllBtn:!!i,onSelect:async({avatarId:p,presetId:u,autoBind:h})=>{h&&n?.name&&await Pt(p,n.name,{skipRefresh:!0});const k=s.get(p);k?(k.click(),setTimeout(async()=>{try{if(lt(p).lastUsedAt=Date.now(),u){const f=st().find(S=>S.avatarId===p);f&&await Ie(f,u)}O(),B()}catch{}},60)):(ye(t),setTimeout(async()=>{await ve({avatarId:p,presetId:u,autoBind:!1,charName:n?.name||"",lockToChatIfEnabled:!0})},40))},onKeepCurrent:()=>{ye(t)},onRemoveAll:async()=>{if(n?.name){const p=n.name.toLowerCase();for(const u of st())u.meta.boundCharacters.some(h=>h.toLowerCase()===p)&&(u.meta.boundCharacters=u.meta.boundCharacters.filter(h=>h.toLowerCase()!==p));O(),F()}i?i.click():ye(t),setTimeout(()=>B(),50)},onOpenWardrobe:()=>{ye(t),setTimeout(()=>te(),40)}})}function sr(t){if(!(t instanceof HTMLElement)||t.dataset.stPwNewChatEnhanced==="1"||!Q().takeoverChatPersonaSelector)return;const e=t.querySelector("#del_chat_checkbox"),a=t.querySelector(".popup-content");if(!e||!a)return;t.dataset.stPwNewChatEnhanced="1",r.pendingNewChatPersonaChoice=null;const s=At();let o=!1,n="",i="",l=!1;const d=document.createElement("div");d.className="st-pw-newchat-inline-box",d.addEventListener("mousedown",p=>p.stopPropagation()),d.addEventListener("touchstart",p=>p.stopPropagation(),{passive:!0}),a.appendChild(d),t.querySelector(".popup-button-ok")?.addEventListener("click",()=>{n&&(r.pendingNewChatPersonaChoice={avatarId:n,presetId:i,autoBind:l,charName:s?.name||"",confirmed:!0,consumedByPopup:!1,appliedFallback:!1,suppressPopupUntil:Date.now()+5e3})},!0),t.querySelector(".popup-button-cancel")?.addEventListener("click",()=>{r.pendingNewChatPersonaChoice=null}),t.addEventListener("cancel",()=>{r.pendingNewChatPersonaChoice=null});function b(){const p=st(),u=p.find(S=>S.isActive)||p[0]||null,h=n&&p.find(S=>S.avatarId===n)||u,k=i&&h?(h.meta?.presets||[]).find(S=>S.id===i):null,f=s?.name?p.filter(S=>S.meta.boundCharacters.some(y=>y.toLowerCase()===s.name.toLowerCase())).length:0;if(t.classList.toggle("st-pw-newchat-expanded-dialog",o),d.innerHTML=`
      <div class="st-pw-newchat-bar ${n?"has-explicit-choice":""}">
        <div class="st-pw-newchat-cur">
          ${h?`<img class="st-pw-newchat-avatar b-loaded loaded" src="${v(h.avatarUrl)}" data-avatar-id="${v(h.avatarId)}" data-fallback-src="${v(Ct(h.avatarId))}" alt="" />`:""}
          <div class="st-pw-newchat-info">
            <div class="st-pw-newchat-label">
              ${n?"已选新档 User：":"新聊天 User："}<strong>${q(h?.name||"默认")}</strong>
              ${k?`<span class="st-pw-tiny-tag">⚡ ${q(k.name)}</span>`:""}
            </div>
            <div class="st-pw-newchat-sub">
              ${!n&&f>=2?`该角色绑有 ${f} 套人设（点确定后将弹出人设选择，也可在此提前选定）`:h?.lorebook?`主世界书：${q(h.lorebook)}`:"可点右侧按分组切换新档人设"}
            </div>
          </div>
        </div>
        <button type="button" class="menu_button st-pw-mini-btn st-pw-newchat-toggle-btn">
          <i class="fa-solid fa-id-card-clip"></i> ${o?"收起列表 ▴":"按分组选人设 ▾"}
        </button>
      </div>
      ${o?'<div class="st-pw-newchat-picker-mount"></div>':""}
    `,qt(d),d.querySelector(".st-pw-newchat-toggle-btn")?.addEventListener("click",S=>{S.stopPropagation(),o=!o,b()}),o){const S=d.querySelector(".st-pw-newchat-picker-mount");da(S,{currentChar:s,selectedAvatarId:n||u?.avatarId||"",compactEmbed:!0,onSelect:async({avatarId:y,presetId:$,autoBind:E})=>{n=y,i=$||"",l=!!E,o=!1,b()}})}}b()}function rr(t,e=[]){let a=document.querySelector("#st_pw_chat_picker_modal");a||(a=document.createElement("div"),a.id="st_pw_chat_picker_modal",a.className="st-pw-modal-backdrop",document.body.appendChild(a)),qe(a),zt(a),a.classList.remove("st-pw-hidden"),a.innerHTML=`
    <div class="st-pw-wb-dialog st-pw-standalone-picker-dialog" role="dialog" aria-modal="true">
      <div class="st-pw-chat-picker-host"></div>
    </div>
  `;const s=a.querySelector(".st-pw-chat-picker-host");da(s,{title:t?.name?`为「${t.name}」选择本次聊天 User`:"选择聊天 User 人设",subtitle:e.length>0?`检测到 ${e.length} 套关联人设`:"",currentChar:t,connectedIds:e.map(o=>o.avatarId),onSelect:async({avatarId:o,presetId:n,autoBind:i})=>{a.classList.add("st-pw-hidden"),await ve({avatarId:o,presetId:n,autoBind:i,charName:t?.name||"",lockToChatIfEnabled:!0})},onKeepCurrent:()=>{a.classList.add("st-pw-hidden")},onOpenWardrobe:()=>{a.classList.add("st-pw-hidden"),te()}})}function ss(t){t instanceof HTMLElement&&t.matches?.("dialog.popup")&&(t.querySelector(".persona-list.avatars_inline")?ar(t):t.querySelector("#del_chat_checkbox")&&sr(t))}function or(){if(r.popupObserver||typeof MutationObserver!="function"||!document.body)return;try{document.querySelectorAll("dialog.popup").forEach(e=>ss(e))}catch{}const t=new MutationObserver(e=>{for(const a of e)for(const s of a.addedNodes||[])s instanceof HTMLElement&&ss(s)});try{t.observe(document.body,{childList:!0}),r.popupObserver=t,r.disposers.push(()=>{t.disconnect(),r.popupObserver=null})}catch{}}function nr(){Bt(),B();const t=Q();if(r.pendingNewChatPersonaChoice&&r.pendingNewChatPersonaChoice.confirmed&&r.pendingNewChatPersonaChoice.suppressPopupUntil>Date.now()){const e=r.pendingNewChatPersonaChoice;setTimeout(async()=>{e.consumedByPopup||e.appliedFallback||(e.appliedFallback=!0,await ve({avatarId:e.avatarId,presetId:e.presetId,autoBind:e.autoBind,charName:e.charName,lockToChatIfEnabled:!0}))},320);return}try{const e=At();if(!e?.name)return;const a=st().filter(s=>s.meta.boundCharacters.some(o=>o.toLowerCase()===e.name.toLowerCase()));if(typeof r.hostPersonasModule?.setCharacterDedicatedPersonaEntries=="function"&&a.length>=1){const s=Y();if(a.length>=2&&e.avatar){const l=(s.characters||[]).find(d=>d?.avatar===e.avatar);l&&me(l).length>0&&r.hostPersonasModule.setCharacterDedicatedPersonaEntries(e.avatar,[],{restoreRemovedToGlobal:!0}).catch(()=>{})}const o=(Array.isArray(s.chat)?s.chat:[]).some(l=>l?.is_user),n=!!s.chatMetadata?.persona,i=`${e.avatar||e.name}::${s.chatId||""}`;if(!o&&!n&&r.lastLukerPromptedChatKey!==i){if(a.length>=2&&t.takeoverChatPersonaSelector){r.lastLukerPromptedChatKey=i,setTimeout(()=>{document.querySelector("dialog.st-pw-chat-picker-dialog[open]")||rr(e,a)},90);return}if(a.length===1&&t.autoSwitchOnCharacterChat){r.lastLukerPromptedChatKey=i,setTimeout(()=>{ve({avatarId:a[0].avatarId,charName:e.name,lockToChatIfEnabled:!0})},90);return}}}if(!t.autoSwitchOnCharacterChat)return;if(a.length>0&&!a.some(s=>s.isActive)){const s=a.map(o=>o.name).join(" / ");globalThis.toastr?.info?.(`当前角色「${e.name}」组内有 ${a.length} 套人设：${s}`)}}catch{}}function ir(){try{const t=Y(),{SlashCommandParser:e,SlashCommand:a,SlashCommandArgument:s,ARGUMENT_TYPE:o}=t;if(!e?.addCommandObject||!a?.fromProps||e.commands?.pwardrobe)return;e.addCommandObject(a.fromProps({name:"pwardrobe",aliases:["userwardrobe"],callback:async(n,i)=>{const l=String(i??"").trim();if(!l)return te(),"";const d=st().find(b=>b.name.toLowerCase()===l.toLowerCase()||b.avatarId.toLowerCase()===l.toLowerCase());return d?(await he(d.avatarId),d.name):(te(),"")},unnamedArgumentList:s?.fromProps?[s.fromProps({description:"User 名字（留空打开管理面板）",typeList:o?.STRING?[o.STRING]:["string"],isRequired:!1})]:[],helpString:"<div>打开 User 人设管理，或直接按名字切换当前 User。</div>"}))}catch(t){console.warn(`[${tt}] 注册斜杠命令跳过:`,t)}}async function rs(t){const e=String(t||"").trim();if(!e)return;const a=[`User Avatars/${encodeURIComponent(e)}`];try{const s=Y();typeof s.getThumbnailUrl=="function"&&!r.personaThumbnailUnsupported&&a.push(s.getThumbnailUrl("persona",e))}catch{}await Promise.all(a.map(s=>fetch(s,{cache:"reload"}).catch(()=>{})))}function lr(){const t="__TAURITAVERN_HANDLE_BACK__";if(globalThis[t]?._stPwWrapped||!We()&&typeof globalThis[t]!="function")return;const e=typeof globalThis[t]=="function"?globalThis[t]:null,a=()=>ka()?e?!!e():!1:Ba()?!0:e?!!e():!1;a._stPwWrapped=!0,a._stPwPrev=e,globalThis[t]=a,r.disposers.push(()=>{globalThis[t]===a&&(e?globalThis[t]=e:delete globalThis[t])})}async function os(){try{const t=Y(),e=typeof t.getRequestHeaders=="function"?t.getRequestHeaders():{},a=await fetch("/api/extensions/discover",{method:"GET",headers:e});if(!a.ok)return{found:!1,isGlobal:!1};const s=await a.json();if(!Array.isArray(s))return{found:!1,isGlobal:!1};const o=s.find(n=>n?.name===$a||String(n?.name||"").endsWith(`/${tt}`));return{found:!!o,isGlobal:o?.type==="global"}}catch{return{found:!1,isGlobal:!1}}}async function cr({manual:t=!1}={}){if(r.isCheckingUpdate||r.isUpdatingExtension)return!1;if(!t){if(!Q().autoCheckUpdate)return!1;try{globalThis.sessionStorage?.getItem(ne)==="1"&&(r.updateAvailable=!0,F(),B());const s=Number(globalThis.sessionStorage?.getItem(Oe)||0);if(s>0&&Date.now()-s<_s)return r.updateAvailable}catch{}}r.isCheckingUpdate=!0,t&&(F(),B());const e=typeof AbortController<"u"?new AbortController:null,a=e?setTimeout(()=>e.abort(),12e3):null;try{const s=await os();r.updateScopeGlobal=s.isGlobal;const o=Y(),n=typeof o.getRequestHeaders=="function"?o.getRequestHeaders():{"Content-Type":"application/json"},i=await fetch("/api/extensions/version",{method:"POST",headers:n,body:JSON.stringify({extensionName:tt,global:s.isGlobal}),...e?{signal:e.signal}:{}});if(!i.ok)return t&&globalThis.toastr?.warning?.("无法连接更新检查接口，请确认酒馆网络通畅或在扩展管理中查看"),!1;const l=await i.json();try{globalThis.sessionStorage?.setItem(Oe,String(Date.now()))}catch{}if(!l?.remoteUrl){r.updateAvailable=!1;try{globalThis.sessionStorage?.removeItem(ne)}catch{}return t&&globalThis.toastr?.info?.("当前为本地文件夹拷贝安装（未绑定 Git 仓库），如需在线一键更新建议通过仓库链接安装"),!1}if(l.isUpToDate===!1){r.updateAvailable=!0,t&&(r.updateDismissedThisSession=!1);try{globalThis.sessionStorage?.setItem(ne,"1")}catch{}return(t||!r.hasShownAutoUpdateToast)&&(r.hasShownAutoUpdateToast=!0,globalThis.toastr?.info?.("检测到新版本可更新！打开人设栏点顶部「一键更新」即可直接升级。","User 人设管理 · 发现新版本 ✨",{timeOut:8500,onclick:()=>{te()}})),!0}r.updateAvailable=!1;try{globalThis.sessionStorage?.removeItem(ne)}catch{}if(t){const d=l.currentCommitHash?` · ${String(l.currentCommitHash).slice(0,7)}`:"";globalThis.toastr?.success?.(`当前已是最新版本 (v${$s}${d})`)}return!1}catch{return t&&globalThis.toastr?.warning?.("检查更新超时，请稍后再试或前往扩展管理手动更新"),!1}finally{a&&clearTimeout(a),r.isCheckingUpdate=!1,F(),B()}}async function dr(){if(r.isUpdatingExtension)return!1;r.isUpdatingExtension=!0,F(),B();try{const t=await os(),e=Y(),a=typeof e.getRequestHeaders=="function"?e.getRequestHeaders():{"Content-Type":"application/json"},s=await fetch("/api/extensions/update",{method:"POST",headers:a,body:JSON.stringify({extensionName:tt,global:t.isGlobal})});if(!s.ok){const o=await s.text().catch(()=>"");return globalThis.toastr?.error?.(`自动更新未完成：${o||s.statusText}（可前往酒馆扩展管理中手动更新）`),!1}r.updateAvailable=!1,r.updateDismissedThisSession=!1;try{globalThis.sessionStorage?.removeItem(ne),globalThis.sessionStorage?.setItem(Oe,String(Date.now()))}catch{}return await Promise.all(["index.js","style.css","manifest.json"].map(o=>fetch(`/scripts/extensions/${$a}/${o}`,{cache:"reload"}).catch(()=>{}))),r.isUpdatingExtension=!1,F(),B(),await St("更新已完成 ✨","User 人设管理已拉取最新版本并刷新缓存！现在立即重新加载页面使新功能生效吗？")?(O(),location.reload()):globalThis.toastr?.success?.("更新已完成，下次刷新页面后生效"),!0}catch(t){return globalThis.toastr?.error?.(`更新失败：${t?.message||t}`),!1}finally{r.isUpdatingExtension&&(r.isUpdatingExtension=!1,F(),B())}}async function ns(){if(r.initialized)return;r.initialized=!0,Ca(),await Sa(),await yt(),await ft(),Q(),pe(),ue(),ir(),Ms(),or(),Bt(),B(),de(450),r.updateCheckTimerId&&clearTimeout(r.updateCheckTimerId),r.updateCheckTimerId=setTimeout(()=>{r.updateCheckTimerId=null},3200);const t=i=>{if(r.lastUserInteractionAt=Date.now(),i.key==="Escape"){if(ka())return;Ba()&&i.stopPropagation()}};document.addEventListener("keydown",t),r.disposers.push(()=>document.removeEventListener("keydown",t));const e=()=>{r.lastUserInteractionAt=Date.now()};document.addEventListener("mousedown",e,{passive:!0}),document.addEventListener("touchstart",e,{passive:!0}),r.disposers.push(()=>{document.removeEventListener("mousedown",e),document.removeEventListener("touchstart",e)});const a=setInterval(()=>{try{if(document.hidden||Date.now()-r.lastUserInteractionAt>12e4)return;const i=Y(),l=bt();if(!l)return;let d="",b="";if(i.groupId){const h=(Array.isArray(i.groups)?i.groups:[]).find(k=>String(k?.id)===String(i.groupId));if(!h)return;d=String(h.avatar_url||`group:${h.id}`).trim(),b=String(h.chat_id||i.chatId||(typeof i.getCurrentChatId=="function"?i.getCurrentChatId():"")||"active_group_chat").replace(/\.jsonl$/i,"").trim()}else{const h=i.characterId;if(h==null||Number(h)<0)return;const k=i.characters?.[h];if(!k?.avatar)return;d=String(k.avatar).trim(),b=String(k.chat||i.chatId||(typeof i.getCurrentChatId=="function"?i.getCurrentChatId():"")||"active_chat").replace(/\.jsonl$/i,"").trim()}if(!d||!b)return;const p=lt(l),u=`${d}::${b}`;p.usageStats.chats[u]?(p.usageStats.chats[u].durationMs=(Number(p.usageStats.chats[u].durationMs)||0)+15e3,p.usageStats.chats[u].lastActive=Date.now()):p.usageStats.extraLiveMs=(Number(p.usageStats.extraLiveMs)||0)+15e3,r.lastUsageDirty=!0}catch{}},15e3);r.disposers.push(()=>clearInterval(a));const s=()=>{document.hidden&&r.lastUsageDirty&&(r.lastUsageDirty=!1,O())};document.addEventListener("visibilitychange",s),r.disposers.push(()=>document.removeEventListener("visibilitychange",s));const o=i=>{const l=i.target;if(!(l instanceof HTMLInputElement)||l.id!=="avatar_upload_file"||!l.files||l.files.length===0)return;const d=document.querySelector("#avatar_upload_overwrite")?.value?.trim()||bt();for(const b of[700,2e3,4200])setTimeout(async()=>{const p=Date.now();d&&(r.avatarCacheBust.set(d,p),await rs(d));const u=bt();u&&(r.avatarCacheBust.set(u,p),u!==d&&await rs(u)),await ft(),F(),B()},b)};document.addEventListener("change",o,!0),r.disposers.push(()=>document.removeEventListener("change",o,!0));const n=document.querySelector("#persona-management-button > .drawer-toggle");if(n){const i=l=>{l?.target&&document.querySelector("#PersonaManagement")?.contains(l.target)||setTimeout(()=>{xt(),de(120)},30)};n.addEventListener("click",i),r.disposers.push(()=>n.removeEventListener("click",i))}try{const i=Y(),{eventSource:l}=i,d=i.eventTypes||i.event_types;if(l&&d){const b=(h,k)=>{h&&(l.on(h,k),r.disposers.push(()=>l.removeListener?.(h,k)))},p=async()=>{await Sa(),await yt(),lr(),await ft(),pe(),ue(),F(),Bt(),B(),de(350)},u=()=>{r.lastUserInteractionAt=Date.now(),r.lastUsageDirty&&(r.lastUsageDirty=!1,O()),Bt(),B()};b(d.APP_READY,p),b(d.SETTINGS_LOADED_AFTER,p),b(d.EXTENSION_SETTINGS_LOADED,p),b(d.CHAT_LOADED,()=>{Bt(),B(),de(300)}),b(d.CHAT_CHANGED,()=>{r.lastUsageDirty&&(r.lastUsageDirty=!1,O()),nr(),de(300)}),b(d.MESSAGE_SENT,u),b(d.MESSAGE_RECEIVED,u),b(d.GENERATION_ENDED,u),b(d.SETTINGS_UPDATED,B),b(d.WORLDINFO_UPDATED,()=>{r.worldbookCache.clear(),B()}),b(d.PERSONA_CHANGED,()=>{Bt(),B()}),b(d.PERSONA_CREATED,async()=>{await ft(),F(),B()}),b(d.PERSONA_UPDATED,()=>{F(),B()}),b(d.PERSONA_RENAMED,()=>{F(),B()}),b(d.PERSONA_DELETED,async()=>{await ft(),F(),B()})}}catch(i){console.warn(`[${tt}] 事件订阅警告:`,i)}}async function pr(){await ns()}async function ur(){for(r.updateCheckTimerId&&(clearTimeout(r.updateCheckTimerId),r.updateCheckTimerId=null),r.harvestTimerId&&(clearTimeout(r.harvestTimerId),r.harvestTimerId=null),r.autoStatsScanTimerId&&(clearTimeout(r.autoStatsScanTimerId),r.autoStatsScanTimerId=null),r.avatarCacheSaveTimer&&(clearTimeout(r.avatarCacheSaveTimer),r.avatarCacheSaveTimer=null);r.disposers.length;){const t=r.disposers.pop();try{t?.()}catch{}}ee(),As(),document.querySelector("#PersonaManagement")?.classList.remove("st-pw-harvesting-drawer"),Ae(document.querySelector("#PersonaManagement .persona_management_left_column")),document.querySelector("#st_pw_inline_left_panel")?.remove(),document.querySelector("#st_pw_group_member_modal")?.remove(),document.querySelector("#st_pw_chat_picker_modal")?.remove(),document.querySelector("#stm_pw_wardrobe_modal")?.remove(),document.querySelector("#st_pw_wb_inspector_modal")?.remove(),document.querySelector("#st_pw_preview_modal")?.remove(),document.querySelector("#st_pw_native_persona_helper")?.remove(),document.querySelector("#st_pw_topbar_btn")?.remove(),document.querySelector("#st_pw_wand_btn")?.remove(),document.querySelector("#st_persona_wardrobe_settings")?.remove(),document.querySelector("#st_pw_share_pack_file_input")?.remove(),r.worldbookCache.clear(),r.initialized=!1}async function mr(){r.worldbookCache.clear()}async function pa({backgroundHooks:t=!1}={}){r.initialized||(t?await ns():(Ca(),await yt(),await ft(),Q(),pe()))}async function br(t,e={}){if(await pa({backgroundHooks:!1}),!t.isConnected)return;r.inlineOptions=e;const{initialAvatarId:a}=e;r.wardrobeDetailPage=!!a,a&&(r.savedModalDetailScrollTop=0,r.multiSelectMode=!1,r.multiSelectedIds.clear(),r.wardrobeDraft=null),r.wardrobeReorderParent=null,r.wardrobeListScrollers=[],r.wardrobeExpandedBlocks=new Set;const s=st(),o=bt();a?r.selectedAvatarId=a:(!r.selectedAvatarId||!s.some(i=>i.avatarId===r.selectedAvatarId))&&(r.selectedAvatarId=o||s[0]?.avatarId||null);let n=document.querySelector("#stm_pw_wardrobe_modal");n||(n=document.createElement("div"),n.id="stm_pw_wardrobe_modal"),n.className="st-pw-modal-backdrop stm-embedded-wardrobe",n.parentElement!==t&&(t.innerHTML="",t.appendChild(n)),zt(n),qt(n),n.classList.remove("st-pw-hidden"),F(),Lt({force:!0})}function hr(){const t=r.wardrobeDraft;return!!(t&&(t.desc!==t.saved.desc||t.note!==t.saved.note))}function wr(){r.editorResizeObserver?.disconnect(),r.editorResizeObserver=null,r.inlineOptions=null,r.wardrobeListScrollers=[],r.wardrobeDraft=null;const t=document.querySelector("#stm_pw_wardrobe_modal");t&&t.classList.contains("stm-embedded-wardrobe")&&(t.wardrobePopoverCleanup?.(),t.wardrobeCharacterPickerCleanup?.(),t.classList.add("st-pw-hidden"),t.remove())}async function fr(t=null){await pa({backgroundHooks:!1}),r.inlineOptions=null;const e=document.querySelector("#stm_pw_wardrobe_modal");e&&e.classList.contains("stm-embedded-wardrobe")&&(e.classList.remove("stm-embedded-wardrobe"),document.body.appendChild(e)),Te(t)}async function gr(t,e,a,s){typeof globalThis.PersonaWardrobe_interceptGeneration=="function"&&await globalThis.PersonaWardrobe_interceptGeneration(t,e,a,s)}export{oa as clonePersonaVariant,pa as ensureBundledWardrobeInitialized,na as exportPersonaSharePack,hr as hasInlineWardrobeDraft,Fa as importPersonaSharePackData,br as mountInlineWardrobe,pr as onActivate,mr as onClean,ur as onDisable,fr as openStandaloneWardrobeModal,gr as runBundledWardrobeInterceptor,wr as unmountInlineWardrobe};
