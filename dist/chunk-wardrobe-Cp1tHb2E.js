import{bs as na,bt as Ja,bu as Xa,bv as ts,bw as es,bx as as,by as ss,t as ye,bz as rs}from"./chunk-index-D07LoDmO.js";function ia(t,e=[]){const a=new Set(t);return[...e.filter(s=>a.delete(s)),...a]}function os(t,e,a,s,r=""){if(e===a)return t;const n=d=>d.split("/")[0];if(r){const d=t.filter(h=>h!==r&&n(h)===r);if(!d.includes(e)||!d.includes(a))return t;const u=d.filter(h=>h!==e);u.splice(u.indexOf(a)+Number(s),0,e);let p=0;return t.map(h=>h!==r&&n(h)===r?u[p++]:h)}const i=new Map;for(const d of t){const u=n(d);i.has(u)||i.set(u,[]),i.get(u).push(d)}if(!i.has(e)||!i.has(a))return t;const l=[...i.keys()].filter(d=>d!==e);return l.splice(l.indexOf(a)+Number(s),0,e),l.flatMap(d=>i.get(d))}const Te=12*1024**2,la=64*1024**2,ns=["image/png","image/jpeg","image/webp","image/gif"];function ca(t){const e=(a,s=0)=>a.every((r,n)=>t[s+n]===r);if(e([137,80,78,71,13,10,26,10]))return"image/png";if(e([255,216,255]))return"image/jpeg";if(e([71,73,70,56])&&(t[4]===55||t[4]===57)&&t[5]===97)return"image/gif";if(e([82,73,70,70])&&e([87,69,66,80],8))return"image/webp"}const da=t=>({name:typeof t.name=="string"&&t.name?t.name.slice(0,300):"头像",...t.original===!0?{original:!0}:{},...typeof t.sourceHash=="string"?{sourceHash:t.sourceHash.slice(0,512)}:{}}),pa=t=>({enabled:t.enabled===!0,interval:Xa(typeof t.interval=="number"?t.interval:1),mode:t.mode==="random"?"random":"ordered"});function is(t=fetch){const e=[],a=new Map;let s=0;return{assets:e,async add(r){if(!r.images.length)return;const n=[];for(const i of r.images){const l=na(i.path);if(!l)throw new Error("轮换池中有无法读取的图片地址");let d=a.get(l);if(d===void 0){const u=await t(l,{mode:"same-origin",redirect:"error"});if(!u.ok)throw new Error(`读不到轮换图片「${i.name}」`);const p=await u.blob();if(p.size>Te)throw new Error(`轮换图片「${i.name}」超过 12 MB`);const h=new Uint8Array(await p.arrayBuffer()),f=ca(h);if(!f)throw new Error(`轮换图片「${i.name}」不是支持的图片格式`);if(s+=Math.ceil(h.length/3)*4,s>la)throw new Error("轮换图片打包后超过 64 MB，请分批导出");d=e.push(`data:${f};base64,${Ja(h)}`)-1,a.set(l,d)}n.push({asset:d,...da({...i})})}return{...pa(r),images:n}}}}function ls(t){if(typeof t!="string"||t.length>Te*4/3+80)return;const e=t.indexOf(","),a=ns.find(r=>t.slice(0,e)===`data:${r};base64`);if(!a)return;const s=t.slice(e+1);if(!(!s||s.length%4!==0||/[^A-Za-z0-9+/=]/.test(s)))try{const r=atob(s);if(r.length>Te)return;const n=Uint8Array.from(r,i=>i.charCodeAt(0));return ca(n)!==a?void 0:new File([n],"头像",{type:a})}catch{return}}function cs(t,e){const a=new Map;let s=0;async function r(n){const i=Array.isArray(t)?t[n]:null;if(typeof i!="string"||s+i.length>la)return;s+=i.length;const l=ls(i);if(l)try{return na((await e(l)).path)}catch{return}}return async n=>{if(!n||typeof n!="object")return{skipped:0};const i=n;if(!Array.isArray(i.images))return{skipped:0};const l=[];for(const u of i.images){if(!u||typeof u!="object"||!Number.isSafeInteger(u.asset)||u.asset<0)continue;a.has(u.asset)||a.set(u.asset,r(u.asset));const p=await a.get(u.asset);p&&l.push({path:p,...da(u)})}const d=i.images.length-l.length;return l.length?{rotation:{...pa(i),images:l},skipped:d}:{skipped:d}}}const tt="st-persona-wardrobe",ua="third-party/st-persona-wardrobe",ds="1.8.0",ps=900*1e3,qe="st_pw_last_update_check_ts",se="st_pw_update_available_cache",us=new Set(["现代都市","西幻奇幻","赛博科幻","古风仙侠","无限流/规则","古风","现代","西幻","科幻","无限流"]),ma=Object.freeze({enabled:!0,enhanceNativePersonaPanel:!0,takeoverChatPersonaSelector:!0,showTopbarButton:!1,showWandButton:!0,autoSwitchOnCharacterChat:!0,autoGroupSameName:!1,excludedAutoSameNames:[],autoCheckUpdate:!0,scanDepth:5,sortBy:"default",viewMode:"standard",collapsedSections:[],collapsedRightBlocks:[],groups:[],profiles:{},avatarUrlCache:{}}),Pe=6,o={initialized:!1,disposers:[],activeFilter:"all",collapsedSections:new Set,hydratedCollapsedFromSettings:!1,expandedBoundCharsForAvatar:new Set,popupObserver:null,pendingNewChatPersonaChoice:null,lastLukerPromptedChatKey:"",batchAssignTarget:null,searchQuery:"",selectedAvatarId:null,multiSelectMode:!1,multiSelectedIds:new Set,lastMultiClickedAvatarId:"",expandedTraitIdx:null,showStatsDetail:!1,isScanningHistory:!1,scanProgressText:"",wardrobeScanProgress:null,hasCompletedAutoStatsScan:!1,autoStatsScanTimerId:null,cachedHostCharacters:[],lastUserInteractionAt:Date.now(),useRawNativeLeftList:!1,diskAvatarSet:null,diskAvatarFetched:!1,personaThumbnailUnsupported:!1,avatarCacheBust:new Map,resolvedExternalAvatars:new Map,whitePlaceholderIds:new Set,isHarvestingAvatars:!1,hasCompletedFullHarvestThisSession:!1,harvestTimerId:null,avatarCacheSaveTimer:null,_probeCanvas:null,lastLeftRenderedHtml:"",lastRightRenderedHtml:"",lastModalRenderedHtml:"",inlineOptions:null,savedInlineListScrollTop:0,desktopSidebarWidth:0,editorResizeObserver:null,savedModalListScrollTop:0,savedModalDetailScrollTop:0,lastUsageDirty:!1,lastExcludedOrphanCount:0,lastMergedDuplicateCount:0,worldbookCache:new Map,lastPromptInjectedSummary:[],minimizedReturnPill:null,updateAvailable:!1,updateDismissedThisSession:!1,updateScopeGlobal:!1,isCheckingUpdate:!1,isUpdatingExtension:!1,updateCheckTimerId:null,hasShownAutoUpdateToast:!1,hostPersonasModule:null,hostWorldInfoModule:null,hostPopupModule:null};function Me(){return!!(globalThis.__TAURITAVERN__||globalThis.__TAURITAVERN_MAIN_READY__||globalThis.__TAURI_RUNNING__||globalThis.__TAURI__)}async function ha(){const t=globalThis.__TAURITAVERN__?.ready??globalThis.__TAURITAVERN_MAIN_READY__;if(t&&typeof t.then=="function")try{await Promise.race([t,new Promise(e=>setTimeout(e,8e3))])}catch(e){console.warn(`[${tt}] 等待 TauriTavern 就绪返回告警:`,e)}}function F(){o.lastLeftRenderedHtml="",o.lastRightRenderedHtml="",o.lastModalRenderedHtml=""}async function ft(){try{const t=Q(),e=typeof t.getRequestHeaders=="function"?{...t.getRequestHeaders({omitContentType:!0})}:{};delete e["Content-Type"],delete e["content-type"];const a=await fetch("/api/avatars/get",{method:"POST",headers:e});if(a.ok){const s=await a.json();if(Array.isArray(s))return o.diskAvatarSet=new Set(s.map(r=>String(r||"").trim()).filter(Boolean)),o.diskAvatarFetched=!0,o.diskAvatarSet}}catch(t){console.warn(`[${tt}] 读取 /api/avatars/get 跳过:`,t)}return o.diskAvatarSet}function Q(){const t=globalThis.SillyTavern?.getContext?.();if(!t)throw new Error(`[${tt}] SillyTavern.getContext() 不可用`);return t}async function yt(){if(!o.hostPersonasModule)try{o.hostPersonasModule=await import("/scripts/personas.js")}catch{try{o.hostPersonasModule=await import("/scripts/personas.js")}catch{}}if(!o.hostWorldInfoModule)try{o.hostWorldInfoModule=await import("/scripts/world-info.js")}catch{try{o.hostWorldInfoModule=await import("/scripts/world-info.js")}catch{}}if(!o.hostPopupModule)try{o.hostPopupModule=await import("/scripts/popup.js")}catch{try{o.hostPopupModule=await import("/scripts/popup.js")}catch{}}}function q(t){const e=globalThis.SillyTavern?.libs?.DOMPurify;return e?.sanitize?e.sanitize(String(t??"")):String(t??"").replaceAll("&","&amp;").replaceAll("<","&lt;").replaceAll(">","&gt;").replaceAll('"',"&quot;").replaceAll("'","&#39;")}function S(t){return String(t??"").replaceAll("&","&amp;").replaceAll('"',"&quot;").replaceAll("'","&#39;").replaceAll("<","&lt;").replaceAll(">","&gt;")}function ba(){if(document.querySelector("dialog[open]:not([closing])"))return!0;const t=document.querySelector("#dialogue_popup");return!!(t&&Ma(t))}async function re(t,e="",{subtitle:a="",placeholder:s=""}={}){const r=S(t||""),n=a?S(a):null,i=String(e??"");try{const l=Q(),d=l.Popup||o.hostPopupModule?.Popup;if(typeof d?.show?.input=="function"){const h=await d.show.input(r,n,i,{placeholder:s,rows:1});return h==null?null:String(h)}const u=l.callGenericPopup||o.hostPopupModule?.callGenericPopup,p=l.POPUP_TYPE?.INPUT??o.hostPopupModule?.POPUP_TYPE?.INPUT??2;if(typeof u=="function"){const h=n?`<h3>${r}</h3><div>${n}</div>`:r,f=await u(h,p,i,{placeholder:s,rows:1});return f===!1||f===null||f===void 0?null:String(f)}}catch(l){console.warn(`[${tt}] Popup.show.input 降级:`,l)}return!Me()&&typeof window.prompt=="function"?window.prompt(a?`${t}
${a}`:t,i):null}async function St(t,e=""){const a=S(t||""),s=e?S(e):null;try{const r=Q(),n=r.Popup||o.hostPopupModule?.Popup;if(typeof n?.show?.confirm=="function")return!!await n.show.confirm(a,s);const i=r.callGenericPopup||o.hostPopupModule?.callGenericPopup,l=r.POPUP_TYPE?.CONFIRM??o.hostPopupModule?.POPUP_TYPE?.CONFIRM??1;if(typeof i=="function"){const d=s?`<h3>${a}</h3><div>${s}</div>`:a;return!!await i(d,l)}}catch(r){console.warn(`[${tt}] Popup.show.confirm 降级:`,r)}return!Me()&&typeof window.confirm=="function"?window.confirm(e?`${t}
${e}`:t):!1}function Z(){const t=Q();t.extensionSettings[tt]||(t.extensionSettings[tt]=structuredClone(ma));const e=t.extensionSettings[tt];for(const[a,s]of Object.entries(ma))(!Object.hasOwn(e,a)||e[a]===void 0)&&(e[a]=structuredClone(s));if(Array.isArray(e.groups)||(e.groups=[]),Array.isArray(e.excludedAutoSameNames)||(e.excludedAutoSameNames=[]),e.autoGroupSameName=!!e.autoGroupSameName,Array.isArray(e.collapsedSections)||(e.collapsedSections=[]),Array.isArray(e.collapsedRightBlocks)||(e.collapsedRightBlocks=[]),["default","recent","duration","chats","fav","name"].includes(e.sortBy)||(e.sortBy="default"),["standard","compact","grid"].includes(e.viewMode)||(e.viewMode="standard"),o.hydratedCollapsedFromSettings||(o.collapsedSections=new Set(e.collapsedSections.map(a=>String(a||"").trim()).filter(Boolean)),o.hydratedCollapsedFromSettings=!0),(!e.profiles||typeof e.profiles!="object")&&(e.profiles={}),!e.avatarUrlCache||typeof e.avatarUrlCache!="object")e.avatarUrlCache={};else for(const[a,s]of Object.entries(e.avatarUrlCache))mt(s)&&delete e.avatarUrlCache[a];if(!e._cleanedLegacyPresetGroups){const a=new Set(Object.values(e.profiles).flatMap(s=>Array.isArray(s?.groups)?s.groups:[s?.group]).map(s=>String(s||"").trim()).filter(Boolean));e.groups=e.groups.filter(s=>!us.has(s)||a.has(s)),e._cleanedLegacyPresetGroups=!0}return e._migratedHideRedundantTopbar||(e.showTopbarButton=!1,e._migratedHideRedundantTopbar=!0),e._defaultCollapsedOtherCharsArchive||(e.collapsedSections.includes("other_chars_archive")||e.collapsedSections.push("other_chars_archive"),o.collapsedSections.add("other_chars_archive"),e._defaultCollapsedOtherCharsArchive=!0),e}function D(){try{Q().saveSettingsDebounced?.()}catch(t){console.warn(`[${tt}] saveSettingsDebounced 失败:`,t)}}const ms=["--st-pw-base-tint","--st-pw-chat-tint","--st-pw-text","--st-pw-em","--st-pw-accent","--st-pw-dialog-bg","--st-pw-card-bg","--st-pw-card-inner-bg","--st-pw-header-bg","--st-pw-parent-header-bg","--st-pw-subfolder-bg","--st-pw-input-bg","--st-pw-pill-bg","--st-pw-pill-active-bg","--st-pw-btn-bg","--st-pw-hover-bg","--st-pw-selected-bg","--st-pw-badge-bg","--st-pw-border","--st-pw-border-subtle","--st-pw-border-strong","--st-pw-shadow"];function wa(t){const e=String(t||"").trim();if(!e||e==="transparent"||e==="none")return null;const a=e.match(/^rgba?\(\s*([\d.]+)\s*[, ]\s*([\d.]+)\s*[, ]\s*([\d.]+)(?:\s*[,/]\s*([\d.]+%?))?\s*\)$/i);if(a){const r=Math.max(0,Math.min(255,Math.round(Number(a[1])||0))),n=Math.max(0,Math.min(255,Math.round(Number(a[2])||0))),i=Math.max(0,Math.min(255,Math.round(Number(a[3])||0)));let l=1;if(a[4]!==void 0){const d=String(a[4]).trim();l=d.endsWith("%")?parseFloat(d)/100:parseFloat(d),Number.isNaN(l)&&(l=1)}return{r,g:n,b:i,a:Math.max(0,Math.min(1,l))}}const s=e.match(/^#([0-9a-f]{3,8})$/i);if(s){const r=s[1];if(r.length===3||r.length===4){const n=parseInt(r[0]+r[0],16),i=parseInt(r[1]+r[1],16),l=parseInt(r[2]+r[2],16),d=r.length===4?parseInt(r[3]+r[3],16)/255:1;return{r:n,g:i,b:l,a:d}}if(r.length===6||r.length===8){const n=parseInt(r.slice(0,2),16),i=parseInt(r.slice(2,4),16),l=parseInt(r.slice(4,6),16),d=r.length===8?parseInt(r.slice(6,8),16)/255:1;return{r:n,g:i,b:l,a:d}}}return null}function oe(t){if(!t)return .15;const e=a=>{const s=a/255;return s<=.03928?s/12.92:Math.pow((s+.055)/1.055,2.4)};return .2126*e(t.r)+.7152*e(t.g)+.0722*e(t.b)}function K(t,e,a=.5,s=1){const r=Math.max(0,Math.min(1,a)),n=1-r,i=Math.round(t.r*r+e.r*n),l=Math.round(t.g*r+e.g*n),d=Math.round(t.b*r+e.b*n);return s>=.999?`rgb(${i}, ${l}, ${d})`:`rgba(${i}, ${l}, ${d}, ${Number(s.toFixed(3))})`}function $e(){try{let t=function(N,c,m){const w=`${c}|${Object.values(m).join("|")}`;if(w!==L){L=w,N.getAttribute("data-st-pw-theme")!==c&&N.setAttribute("data-st-pw-theme",c);for(const[C,P]of Object.entries(m))N.style.getPropertyValue(C)!==P&&N.style.setProperty(C,P)}};const e=document.documentElement;if(!e)return;const a=getComputedStyle(e),s=document.body?getComputedStyle(document.body):a,r=document.querySelector("#PersonaManagement")||document.querySelector(".drawer-content")||document.body,n=r?getComputedStyle(r):s;let i=null;try{i=Q()?.powerUserSettings||globalThis.power_user||null}catch{i=globalThis.power_user||null}const l=(...N)=>{for(const c of N){const m=wa(c);if(m&&m.a>.04)return m}return null},d=l(a.getPropertyValue("--SmartThemeBlurTintColor"),i?.blur_tint_color,n?.backgroundColor,a.getPropertyValue("--SmartThemeChatTintColor"),i?.chat_tint_color,s?.backgroundColor)||{r:28,g:30,b:38,a:.95},u=l(a.getPropertyValue("--SmartThemeChatTintColor"),i?.chat_tint_color,d)||d,p=l(a.getPropertyValue("--SmartThemeBodyColor"),i?.main_text_color,n?.color,s?.color)||{r:230,g:233,b:240,a:1},h=l(a.getPropertyValue("--SmartThemeEmColor"),i?.italics_text_color,p)||p,f=l(a.getPropertyValue("--SmartThemeQuoteColor"),i?.quote_text_color,a.getPropertyValue("--SmartThemeUnderlinedColor"),i?.underlined_text_color,a.getPropertyValue("--SmartThemeEmColor"),i?.italics_text_color)||{r:96,g:165,b:250,a:1},A=oe(d),g=oe(u),k=oe(p),y=A>.48||g>.52||k<.36,$=document.querySelector("#PersonaManagement select.text_pole:not(.st-pw-sort-select)")||document.querySelector("#persona_connections_filter")||document.querySelector("select.text_pole"),v=$?wa(getComputedStyle($).backgroundColor):null,b={r:255,g:255,b:255},_={r:30,g:41,b:59},E=f;let L="";if(y){const N=A>.42?d:{r:236,g:240,b:246},c=g>.45?u:N,m=oe(E)>.85?{r:Math.max(55,Math.min(165,N.r-75)),g:Math.max(70,Math.min(175,N.g-65)),b:Math.max(95,Math.min(195,N.b-45))}:E,w=v&&v.a>.15&&oe(v)>.55?K(v,b,.7,.94):K(b,c,.88,.94);t(e,"light",{"--st-pw-base-tint":K(N,b,.78,.96),"--st-pw-chat-tint":K(c,b,.82,.95),"--st-pw-text":K(p,_,.85,1),"--st-pw-em":K(h,m,.7,1),"--st-pw-accent":K(m,_,.88,1),"--st-pw-dialog-bg":K(N,b,.65,.97),"--st-pw-card-bg":K(b,N,.72,.86),"--st-pw-card-inner-bg":K(b,c,.82,.88),"--st-pw-header-bg":K(b,m,.84,.88),"--st-pw-parent-header-bg":K(b,m,.77,.92),"--st-pw-subfolder-bg":K(b,N,.8,.88),"--st-pw-input-bg":w,"--st-pw-pill-bg":K(b,m,.89,.88),"--st-pw-pill-active-bg":K(b,m,.73,.96),"--st-pw-btn-bg":K(b,N,.78,.9),"--st-pw-hover-bg":K(b,m,.82,.92),"--st-pw-selected-bg":K(b,m,.76,.95),"--st-pw-badge-bg":K(b,m,.83,.85),"--st-pw-border":K(m,p,.62,.25),"--st-pw-border-subtle":K(m,p,.55,.16),"--st-pw-border-strong":K(m,p,.75,.52),"--st-pw-shadow":"0 10px 30px rgba(15, 23, 42, 0.14)"})}else t(e,"dark",{"--st-pw-base-tint":K(d,E,.92,.96),"--st-pw-chat-tint":K(u,E,.92,.94),"--st-pw-text":K(p,b,.92,1),"--st-pw-em":K(h,E,.78,1),"--st-pw-accent":K(E,b,.9,1),"--st-pw-dialog-bg":K(d,E,.91,.97),"--st-pw-card-bg":K(u,E,.88,.72),"--st-pw-card-inner-bg":K(d,E,.92,.58),"--st-pw-header-bg":K(d,E,.82,.82),"--st-pw-parent-header-bg":K(d,E,.75,.88),"--st-pw-subfolder-bg":K(u,E,.9,.68),"--st-pw-input-bg":K(d,E,.92,.78),"--st-pw-pill-bg":K(u,E,.86,.76),"--st-pw-pill-active-bg":K(d,E,.68,.9),"--st-pw-btn-bg":K(u,E,.86,.78),"--st-pw-hover-bg":K(d,E,.76,.84),"--st-pw-selected-bg":K(d,E,.72,.88),"--st-pw-badge-bg":K(d,E,.74,.65),"--st-pw-border":K(E,b,.65,.24),"--st-pw-border-subtle":K(E,b,.55,.15),"--st-pw-border-strong":K(E,b,.8,.56),"--st-pw-shadow":"0 12px 38px rgba(0, 0, 0, 0.58)"})}catch(t){console.warn(`[${tt}] 同步宿主主题配色跳过:`,t)}}function hs(){try{lastAppliedPaletteSig="";const t=document.documentElement;if(!t)return;t.removeAttribute("data-st-pw-theme");for(const e of ms)t.style.removeProperty(e)}catch{}}function fa(){$e();let t=0;const e=()=>{t||(t=window.setTimeout(()=>{t=0,$e()},180))},a=new MutationObserver(e);document.documentElement&&a.observe(document.documentElement,{attributes:!0,attributeFilter:["class","data-theme"]}),document.body&&a.observe(document.body,{attributes:!0,attributeFilter:["class"]}),o.disposers.push(()=>{t&&clearTimeout(t),a.disconnect()})}function xt(t){const e=String(t??"").trim();if(!e)return"";const a=e.split("/").map(s=>s.trim()).filter(Boolean);return a.length===0?"":a.length===1?a[0]:`${a[0]}/${a.slice(1).join("·")}`}function rt(t){const e=xt(t),a=e.indexOf("/");return a>0&&a<e.length-1?{fullName:e,parent:e.slice(0,a),child:e.slice(a+1),isSubgroup:!0}:{fullName:e,parent:e,child:"",isSubgroup:!1}}function Gt(t){const e=new Map;for(const r of t){const n=rt(r.name);n.isSubgroup&&e.set(n.parent,(e.get(n.parent)||0)+1)}const a=[],s=new Map;for(const r of t){const n=rt(r.name),i=(e.get(n.parent)||0)>0;if(!n.isSubgroup&&!i){a.push({kind:"leaf",key:r.name,sectionId:r.id,group:r,uniqueCount:r.members.length});continue}let l=s.get(n.parent);l||(l={kind:"parent",key:n.parent,parentName:n.parent,sectionId:`gparent:${n.parent}`,directGroup:null,children:[],uniqueMemberIds:new Set,uniqueCount:0},s.set(n.parent,l),a.push(l));for(const d of r.members)l.uniqueMemberIds.add(d.avatarId);l.uniqueCount=l.uniqueMemberIds.size,n.isSubgroup?l.children.push({childName:n.child,group:r}):l.directGroup=r}return a}function bs(t){const e=[],a=new Set,s=r=>{const n=rt(r);!n.parent||a.has(n.parent)||(a.add(n.parent),e.push(n.parent))};for(const r of t?.groups||[])s(r);for(const r of Object.values(t?.profiles||{}))for(const n of ot(r))s(n);return e}function Ne(t){if(!(t instanceof Map)||t.size===0)return!1;const e=Z(),a=n=>t.has(n)?t.get(n):n,s=[],r=new Set;for(const n of e.groups||[]){const i=xt(a(n));i&&!r.has(i)&&(r.add(i),s.push(i))}for(const n of t.values()){const i=xt(n);i&&!r.has(i)&&(r.add(i),s.push(i))}e.groups=s;for(const n of Object.values(e.profiles||{})){if(!n||typeof n!="object")continue;const i=ot(n);i.some(l=>t.has(l))&&Wt(n,i.map(a))}if(o.activeFilter.startsWith("group:")){const n=o.activeFilter.slice(6);if(t.has(n)){const i=xt(t.get(n)),l=rt(n),d=rt(i);!l.isSubgroup&&d.isSubgroup?o.activeFilter=`gparent:${d.parent}`:i&&(o.activeFilter=`group:${i}`)}}for(const n of t.values()){const i=rt(n);i.isSubgroup&&o.collapsedSections.delete(`gparent:${i.parent}`),i.fullName&&o.collapsedSections.delete(`group:${i.fullName}`)}return!0}function ga(t,e=""){const a=[],s=new Set,r=n=>{const i=xt(n);!i||s.has(i)||(s.add(i),a.push(i))};if(Array.isArray(t))for(const n of t)r(n);else typeof e=="string"&&e.trim()&&r(e);return a}function ot(t){return!t||typeof t!="object"?[]:ga(t.groups,t.group)}function Wt(t,e){if(!t||typeof t!="object")return[];const a=ga(Array.isArray(e)?e:[e]);return t.groups=a,t.group=a[0]||"",a}function Ue(t,e){const a=String(e??"").trim();return a?ot(t).includes(a):!1}function Vt(t,e){const a=String(e??"").trim();if(!a||!t)return ot(t);const s=ot(t);return s.includes(a)||s.push(a),Wt(t,s)}function ne(t,e){const a=String(e??"").trim();if(!a||!t)return ot(t);const s=ot(t).filter(r=>r!==a);return Wt(t,s)}function va(t,{excludeGroup:e="",maxVisible:a=1}={}){const s=ot(t),r=e?s.filter(d=>d!==e):s;if(r.length===0)return"";const n=r.slice(0,a),i=r.length-n.length,l=e?"也在:":"";return n.map(d=>`<span class="st-pw-tiny-tag" title="所属分组：${S(s.join(" / "))}">${l}${q(d)}</span>`).join("")+(i>0?`<span class="st-pw-tiny-tag" title="所属分组：${S(s.join(" / "))}">+${i}组</span>`:"")}function nt(t){const e=Z();e.profiles[t]||(e.profiles[t]={favorite:!1,group:"",groups:[],tags:[],boundCharacters:[],note:"",extraWorldbooks:[],traits:[],presets:[],activePresetId:"",lastUsedAt:0,usageStats:{chats:{},extraLiveMs:0}});const a=e.profiles[t];return typeof a.favorite!="boolean"&&(a.favorite=!1),typeof a.group!="string"&&(a.group=""),Wt(a,Array.isArray(a.groups)?a.groups:a.group?[a.group]:[]),Array.isArray(a.tags)||(a.tags=[]),Array.isArray(a.boundCharacters)||(a.boundCharacters=[]),typeof a.note!="string"&&(a.note=""),Array.isArray(a.extraWorldbooks)||(a.extraWorldbooks=[]),Array.isArray(a.traits)||(a.traits=[]),Array.isArray(a.presets)||(a.presets=[]),typeof a.activePresetId!="string"&&(a.activePresetId=""),typeof a.lastUsedAt!="number"&&(a.lastUsedAt=0),(!a.usageStats||typeof a.usageStats!="object")&&(a.usageStats={chats:{},extraLiveMs:0}),(!a.usageStats.chats||typeof a.usageStats.chats!="object")&&(a.usageStats.chats={}),typeof a.usageStats.extraLiveMs!="number"&&(a.usageStats.extraLiveMs=0),a}function je(t){const e=Math.max(0,Number(t)||0);return e<=0?"0分":e<6e4?"<1分":e<36e5?`${Math.round(e/6e4)}分`:`${(e/36e5).toFixed(1).replace(/\.0$/,"")}h`}function Oe(t){const e=Math.max(0,Number(t)||0);if(e<=0)return"0 分";if(e<6e4)return`${Math.max(1,Math.round(e/1e3))} 秒`;const a=Math.floor(e/6e4);if(a<60){const n=Math.round(e%6e4/1e3);return n>0?`${a} 分 ${n} 秒`:`${a} 分钟`}const s=Math.floor(a/60),r=a%60;return r>0?`${s} 小时 ${r} 分`:`${s} 小时`}function kt(t){const e=nt(t),a=Object.values(e.usageStats?.chats||{}).filter(p=>p&&typeof p=="object"&&p.charName),s=new Map;let r=0,n=0,i=0,l=Math.max(0,Number(e.usageStats?.extraLiveMs)||0),d=0;for(const p of a){r++;const h=Math.max(0,Number(p.userMsgs)||0),f=Math.max(0,Number(p.aiMsgs)||0),A=Math.max(0,Number(p.durationMs)||0),g=Math.max(0,Number(p.lastChatAt)||0);n+=h,i+=f,l+=A,g>d&&(d=g);const k=String(p.charName).trim().toLowerCase();s.has(k)||s.set(k,{charName:p.charName,charAvatar:p.charAvatar||"",chatCount:0,userMsgs:0,aiMsgs:0,durationMs:0,lastChatAt:0});const y=s.get(k);y.chatCount++,y.userMsgs+=h,y.aiMsgs+=f,y.durationMs+=A,g>y.lastChatAt&&(y.lastChatAt=g)}const u=[...s.values()].sort((p,h)=>h.durationMs-p.durationMs||h.chatCount-p.chatCount);return{charCount:u.length,chatCount:r,userMsgs:n,aiMsgs:i,totalMsgs:n+i,durationMs:l,lastChatAt:d,byCharacter:u}}function $t(){try{const t=Z();t.collapsedSections=[...o.collapsedSections],D()}catch{}}function jt(t){try{const e=Z();return Array.isArray(e.collapsedRightBlocks)&&e.collapsedRightBlocks.includes(t)}catch{return!1}}function ws(t){if(!t)return;const e=Z();Array.isArray(e.collapsedRightBlocks)||(e.collapsedRightBlocks=[]);const a=e.collapsedRightBlocks.indexOf(t);a!==-1?e.collapsedRightBlocks.splice(a,1):e.collapsedRightBlocks.push(t),D(),F()}function lt(t,e="default"){if(!Array.isArray(t)||t.length<=1||!e||e==="default")return t;const a=new Map,s=r=>(a.has(r.avatarId)||a.set(r.avatarId,kt(r.avatarId)),a.get(r.avatarId));return[...t].sort((r,n)=>{if(e==="fav"){const i=!!r.meta?.favorite,l=!!n.meta?.favorite;if(i!==l)return i?-1:1}else if(e==="recent"){const i=s(r),l=s(n),d=Math.max(Number(r.meta?.lastUsedAt)||0,i.lastChatAt||0,r.isActive?1:0),u=Math.max(Number(n.meta?.lastUsedAt)||0,l.lastChatAt||0,n.isActive?1:0);if(u!==d)return u-d}else if(e==="duration"){const i=s(r),l=s(n);if(l.durationMs!==i.durationMs)return l.durationMs-i.durationMs;if(l.chatCount!==i.chatCount)return l.chatCount-i.chatCount}else if(e==="chats"){const i=s(r),l=s(n);if(l.chatCount!==i.chatCount)return l.chatCount-i.chatCount;if(l.charCount!==i.charCount)return l.charCount-i.charCount;if(l.durationMs!==i.durationMs)return l.durationMs-i.durationMs}else if(e==="name")return String(r.name||"").localeCompare(String(n.name||""),"zh-CN",{numeric:!0,sensitivity:"base"});return 0})}function _e(t,e=!1){const a=[...new Set((t.groups||[]).map(r=>xt(r)).filter(Boolean))];for(const r of Object.values(t.profiles||{}))for(const n of ot(r))n&&!a.includes(n)&&a.push(n);if(!e)return a;const{customGroups:s}=Qt(at());return ia([...new Set([...a,...s.map(r=>r.name)])],Array.isArray(t.wardrobeGroupOrder)?t.wardrobeGroupOrder:[])}function Re(t,e){const a=new Set(_e(t));t.groups=e.filter(s=>a.has(s)),t.wardrobeGroupOrder=e,F(),D(),B()}function fs(t,e){const a=xt(t);if(!a)return;const s=Z(),r=_e(s,!0),n=rt(a);if(n.isSubgroup){const i=[];for(let u=0;u<r.length;u++){const p=rt(r[u]);p.isSubgroup&&p.parent===n.parent&&i.push(u)}const l=i.findIndex(u=>r[u]===a);if(l===-1)return;const d=i.map(u=>r[u]);if(e==="top"&&l>0)d.splice(l,1),d.unshift(a);else if(e==="up"&&l>0)[d[l-1],d[l]]=[d[l],d[l-1]];else if(e==="down"&&l<d.length-1)[d[l+1],d[l]]=[d[l],d[l+1]];else return;i.forEach((u,p)=>{r[u]=d[p]}),Re(s,r);return}ya(a,e)}function ya(t,e){const a=String(t||"").trim();if(!a)return;const s=Z(),r=_e(s,!0),n=[],i=new Map;for(const d of r){const u=rt(d).parent;let p=i.get(u);p||(p={key:u,items:[]},i.set(u,p),n.push(p)),p.items.push(d)}const l=n.findIndex(d=>d.key===a);if(l!==-1){if(e==="top"&&l>0){const[d]=n.splice(l,1);n.unshift(d)}else if(e==="up"&&l>0)[n[l-1],n[l]]=[n[l],n[l-1]];else if(e==="down"&&l<n.length-1)[n[l+1],n[l]]=[n[l],n[l+1]];else return;Re(s,n.flatMap(d=>d.items))}}const $a=new Set(["","unused","system","assistant","{{user}}","<user>"]);function De(t){if(t==null||t==="")return 0;if(typeof t=="number"&&Number.isFinite(t)&&t>0)return t<1e11?Math.round(t*1e3):t;const e=String(t).trim();if(!e)return 0;if(/^\d{10,13}$/.test(e)){const i=Number(e);if(Number.isFinite(i)&&i>0)return i<1e11?i*1e3:i}const a=Date.parse(e);if(Number.isFinite(a)&&a>0)return a;const s=e.replace(/(\d)(am|pm)\b/i,"$1 $2");if(s!==e){const i=Date.parse(s);if(Number.isFinite(i)&&i>0)return i}const r=e.match(/(\d{4})[-/](\d{1,2})[-/](\d{1,2})\s*@?\s*(\d{1,2})h\s*(\d{1,2})m(?:\s*(\d{1,2})s)?/i);if(r)return new Date(Number(r[1]),Number(r[2])-1,Number(r[3]),Number(r[4]),Number(r[5]),Number(r[6]||0)).getTime();const n=e.match(/(\d{4})年(\d{1,2})月(\d{1,2})日\s*(\d{1,2}):(\d{1,2})(?::(\d{1,2}))?/);return n?new Date(Number(n[1]),Number(n[2])-1,Number(n[3]),Number(n[4]),Number(n[5]),Number(n[6]||0)).getTime():0}function Fe(t){let e=String(t||"").trim();if(!e)return"";e=e.replace(/\\/g,"/");const a=e.lastIndexOf("/");a!==-1&&(e=e.slice(a+1));const s=e.indexOf("?");s!==-1&&(e=e.slice(0,s));const r=e.indexOf("#");return r!==-1&&(e=e.slice(0,r)),e.trim()}function gs(t){if(!t||typeof t=="boolean")return"";const e=String(t).trim();if(!e)return"";const a=e.toLowerCase();if(a==="false"||a==="true"||a==="null"||a==="undefined"||a==="unused")return"";if(e.includes("?"))try{const n=new URL(e,globalThis.location?.origin&&globalThis.location.origin!=="null"?globalThis.location.origin:"http://127.0.0.1/"),i=n.searchParams.get("file")||n.searchParams.get("avatar")||"";if(i.trim())return Fe(i)}catch{}let s=e;try{s=decodeURIComponent(e)}catch{}const r=Fe(s);return!r||r.toLowerCase()==="thumbnail"?"":r}function vs(t,e,a,s){const r=gs(t)||Fe(t);if(!r)return"";if(e.has(r))return r;const n=r.toLowerCase();if(a.has(n))return a.get(n);const i=n.replace(/\.(png|webp|jpg|jpeg|gif|avif)$/i,"");return i&&s.has(i)?s.get(i):""}function We({charName:t,charAvatar:e,chatId:a,headerObj:s,messages:r,allPersonas:n,fallbackAvatarId:i="",unattributedUserFallbackId:l=""}){if(!t||!a||!Array.isArray(r)||r.length===0)return!1;const d=new Map(n.map(U=>[U.avatarId,U])),u=new Map(n.map(U=>[U.avatarId.toLowerCase(),U.avatarId])),p=new Map;for(const U of n){const W=U.avatarId.toLowerCase().replace(/\.(png|webp|jpg|jpeg|gif|avif)$/i,"");W&&!p.has(W)&&p.set(W,U.avatarId)}const h=U=>vs(U,d,u,p),f=U=>{const W=String(U||"").trim().toLowerCase();if(!W||$a.has(W))return null;let J=n.filter(O=>O.name.trim().toLowerCase()===W);return J.length===0&&(J=n.filter(O=>O.title&&O.title.trim().toLowerCase()===W)),J.length===0?null:J.length===1?J[0].avatarId:(J.find(O=>O.meta.boundCharacters.some(I=>I.toLowerCase()===t.toLowerCase()))||J[0]).avatarId},A=h(i),g=h(l),k=s?.chat_metadata||{};let y="";const $=h(k?.luker_last_user_persona?.avatar),v=h(k?.persona||k?.user_avatar||k?.tainted_persona);$?y=$:v?y=v:k?.luker_last_user_persona?.name?y=f(k.luker_last_user_persona.name)||"":s?.user_name&&!$a.has(String(s.user_name).trim().toLowerCase())&&(y=f(s.user_name)||"");const b=[];let _=0,E=0,L=0,N=0;const c=new Map;for(const U of r){if(!U||typeof U!="object"||U.is_system)continue;const W=De(U.send_date??U.timestamp??U.date);W>0&&(b.push(W),W>N&&(N=W));const J=De(U.gen_started??U.extra?.gen_started),O=De(U.gen_finished??U.extra?.gen_finished);if(J>0&&O>J&&O-J<6e5&&(_+=O-J),U.is_user){E++;let I=h(U.force_avatar)||h(U.extra?.persona||U.persona);!I&&U.name&&(I=f(U.name)||""),I||(I=y||A),I||(String(U.name||"").trim().toLowerCase()==="user"&&d.has("user-default.png")?I="user-default.png":g&&(I=g)),I&&d.has(I)&&c.set(I,(c.get(I)||0)+1)}else L++}if(c.size===0){const U=y||A;U&&d.has(U)&&(E>0||L>0)&&c.set(U,E)}if(c.size===0)return!1;b.sort((U,W)=>U-W);let m=0;if(b.length>=2){for(let U=1;U<b.length;U++){const W=b[U]-b[U-1];W>0&&(m+=W<=10*6e4?W:9e4)}m+=45e3}else(E>0||L>0)&&(m=E*6e4+L*2e4);const w=Math.max(m,_),C=Math.max(1,[...c.values()].reduce((U,W)=>U+W,0)),P=`${e||t}::${a}`;let M=!1;for(const[U,W]of c.entries()){const J=c.size===1?1:Math.max(.1,W/C),O=nt(U),I=O.usageStats.chats[P],R=Math.round(w*J),V=Math.round(L*J),G=Math.max(I?.durationMs||0,R),vt=N||I?.lastChatAt||Date.now();(!I||I.userMsgs!==W||I.aiMsgs!==V||G-(I.durationMs||0)>=3e4||I.charName!==t)&&(M=!0),O.usageStats.chats[P]={charName:t,charAvatar:e||"",chatId:a,userMsgs:W,aiMsgs:V,durationMs:G,lastChatAt:vt}}return M}function _a(t){if(Array.isArray(t))return t;if(t&&typeof t=="object"){if(Array.isArray(t.messages))return t.messages;if(Array.isArray(t.chat))return t.chat}return[]}function Ht(){try{const t=Q(),e=Array.isArray(t.chat)?t.chat:[];if(e.length===0)return;let a="",s="",r="";if(t.groupId){const u=(Array.isArray(t.groups)?t.groups:[]).find(h=>String(h?.id)===String(t.groupId));if(!u)return;const p=String(u.name||u.id||"").trim();if(!p)return;a=`${p} (群聊)`,s=String(u.avatar_url||`group:${u.id}`).trim(),r=String(u.chat_id||t.chatId||(typeof t.getCurrentChatId=="function"?t.getCurrentChatId():"")||"").replace(/\.jsonl$/i,"").trim()}else{const u=At();if(!u?.name)return;const p=(Array.isArray(t.characters)?t.characters:[])[u.index];a=u.name,s=u.avatar,r=String(t.chatId||p?.chat||(typeof t.getCurrentChatId=="function"?t.getCurrentChatId():"")||"").replace(/\.jsonl$/i,"").trim()}if(!r)return;const n=at();if(n.length===0)return;const i=pt(),l=t.powerUserSettings||globalThis.power_user||{},d=i||l.default_persona||n[0]?.avatarId||"";We({charName:a,charAvatar:s,chatId:r,headerObj:{user_name:t.name1,chat_metadata:t.chatMetadata||globalThis.chat_metadata||{}},messages:e,allPersonas:n,fallbackAvatarId:i,unattributedUserFallbackId:d})&&(F(),D())}catch(t){console.warn(`[${tt}] 记录当前聊天统计跳过:`,t)}}function He(t=document.querySelector("#stm_pw_wardrobe_modal")){const e=t?.querySelector(".st-pw-scan-status");if(!e)return;const a=o.wardrobeScanProgress;e.hidden=!a,e.querySelector("[data-pw-scan-label]").textContent=a?.name?`正在扫描统计 · ${a.name}`:"正在扫描统计",e.querySelector("[data-pw-scan-count]").textContent=a?.total?`${a.current} / ${a.total}`:"";const s=e.querySelector("progress");a?.total?(s.max=a.total,s.value=a.current):s.removeAttribute("value"),t.querySelector(".st-pw-home-scan-btn").disabled=o.isScanningHistory,t.querySelector(".st-pw-scan-indicator").hidden=!a}function Be(t,e,a){o.wardrobeScanProgress={current:t,total:e,name:a},He()}async function Sa({silent:t=!1}={}){if(!o.isScanningHistory){o.isScanningHistory=!0,t||(o.scanProgressText="准备扫描…",Be(0,0,""),F(),B());try{await ft();const e=Q(),a=typeof e.getRequestHeaders=="function"?e.getRequestHeaders():{"Content-Type":"application/json"};let s=Array.isArray(e.characters)?e.characters:[];if(s.length>0)o.cachedHostCharacters=s;else try{const f=await fetch("/api/characters/all",{method:"POST",headers:a,body:JSON.stringify({})});if(f.ok){const A=await f.json();Array.isArray(A)&&A.length>0&&(s=A,o.cachedHostCharacters=A)}}catch{}const r=Array.isArray(e.groups)?e.groups:[],n=at(),i=e.powerUserSettings||globalThis.power_user||{},l=pt(),d=i.default_persona||l||(n.length===1?n[0].avatarId:"");let u=0,p=0;const h=s.length+r.length;for(let f=0;f<s.length;f++){const A=s[f],g=String(A?.name||"").trim(),k=String(A?.avatar||"").trim();if(!g||!k)continue;t||(o.scanProgressText=`扫描中 (${f+1}/${h})：${g}`,Be(f+1,h,g),It({forceRight:!0}));let y=[];try{const _=await fetch("/api/characters/chats",{method:"POST",headers:a,body:JSON.stringify({avatar_url:k,ch_name:g,metadata:!0})});if(_.ok){const E=await _.json();y=Array.isArray(E)?E:Object.values(E||{})}}catch{}if(!Array.isArray(y)||y.length===0)continue;let $=!1;const v=n.filter(_=>_.meta.boundCharacters.some(E=>E.toLowerCase()===g.toLowerCase())),b=v.length===1?v[0].avatarId:"";for(const _ of y){const E=String(_?.file_name||_?.file_id||"").trim();if(!E)continue;const L=E.replace(/\.jsonl$/i,"");try{const N=await fetch("/api/chats/get",{method:"POST",headers:a,body:JSON.stringify({ch_name:g,file_name:L,avatar_url:k,allow_not_found:!0})});if(!N.ok)continue;const c=_a(await N.json());if(!Array.isArray(c)||c.length===0)continue;const m=c[0],w=m&&typeof m=="object"&&!Object.hasOwn(m,"mes")&&(Object.hasOwn(m,"user_name")||Object.hasOwn(m,"chat_metadata")),C=w?{...m,chat_metadata:{..._?.chat_metadata||{},...m.chat_metadata||{}}}:{chat_metadata:_?.chat_metadata||{}},P=w?c.slice(1):c;if(P.length===0)continue;We({charName:g,charAvatar:k,chatId:L,headerObj:C,messages:P,allPersonas:n,fallbackAvatarId:b,unattributedUserFallbackId:b||d})&&(p++,$=!0)}catch{}}$&&u++}for(let f=0;f<r.length;f++){const A=r[f],g=String(A?.name||A?.id||"").trim();if(!g)continue;const k=`${g} (群聊)`;t||Be(s.length+f+1,h,k);const y=String(A?.avatar_url||`group:${A.id}`).trim(),$=new Set;if(A?.chat_id&&$.add(String(A.chat_id).replace(/\.jsonl$/i,"").trim()),Array.isArray(A?.chats))for(const E of A.chats){const L=String(E||"").replace(/\.jsonl$/i,"").trim();L&&$.add(L)}if($.size===0)continue;const v=n.filter(E=>E.meta.boundCharacters.some(L=>L.toLowerCase()===g.toLowerCase())),b=v.length===1?v[0].avatarId:"";let _=!1;for(const E of $)try{const L=await fetch("/api/chats/group/get",{method:"POST",headers:a,body:JSON.stringify({id:E,allow_not_found:!0})});if(!L.ok)continue;const N=_a(await L.json());if(!Array.isArray(N)||N.length===0)continue;const c=N[0],m=c&&typeof c=="object"&&!Object.hasOwn(c,"mes")&&(Object.hasOwn(c,"user_name")||Object.hasOwn(c,"chat_metadata")),w=m?c:{chat_metadata:{}},C=m?N.slice(1):N;if(C.length===0)continue;We({charName:k,charAvatar:y,chatId:E,headerObj:w,messages:C,allPersonas:n,fallbackAvatarId:b,unattributedUserFallbackId:b||d})&&(p++,_=!0)}catch{}_&&u++}if(Ht(),s.length>0||r.length>0){const f=Z();f._autoScannedStatsVersion=2}D(),t||globalThis.toastr?.success?.(`历史统计回溯完成：共扫描识别 ${u} 个角色/群聊、${p} 个聊天档`)}catch(e){console.error(`[${tt}] 历史聊天扫描异常:`,e),t||globalThis.toastr?.error?.(`扫描出错：${e.message}`)}finally{o.isScanningHistory=!1,o.scanProgressText="",o.wardrobeScanProgress=null,He(),F(),B()}}}function ie(t=500){if(!(o.isScanningHistory||o.hasCompletedAutoStatsScan)){if(Z()._autoScannedStatsVersion===2){o.hasCompletedAutoStatsScan=!0;return}o.autoStatsScanTimerId||(o.autoStatsScanTimerId=setTimeout(async()=>{if(o.autoStatsScanTimerId=null,!(o.isScanningHistory||o.hasCompletedAutoStatsScan))try{o.hasCompletedAutoStatsScan=!0,await Sa({silent:!0})}catch{}},t))}}function Kt(){try{const t=Q(),e=Array.isArray(t.characters)&&t.characters.length>0?t.characters:o.cachedHostCharacters,a=t.characterId!==void 0&&t.characterId!==null?Number(t.characterId):-1,s=r=>r?typeof t.getThumbnailUrl=="function"?t.getThumbnailUrl("avatar",r):`/characters/${encodeURIComponent(r)}`:"";return e.map((r,n)=>({index:n,name:String(r?.name||"").trim(),avatar:String(r?.avatar||"").trim(),avatarUrl:s(r?.avatar),isCurrent:n===a&&Array.isArray(t.characters)&&t.characters.length>0})).filter(r=>r.name)}catch{return[]}}function At(){return Kt().find(t=>t.isCurrent)||null}function ze(){const t=new Set;try{const a=Q();if(typeof a.getWorldInfoNames=="function")for(const s of a.getWorldInfoNames())typeof s=="string"&&s.trim()&&t.add(s.trim())}catch{}if(Array.isArray(o.hostWorldInfoModule?.world_names))for(const a of o.hostWorldInfoModule.world_names)typeof a=="string"&&a.trim()&&t.add(a.trim());if(Array.isArray(globalThis.world_names))for(const a of globalThis.world_names)typeof a=="string"&&a.trim()&&t.add(a.trim());const e=["#world_editor_select option","#persona_description_lorebook option","#character_world option"];for(const a of e)document.querySelectorAll(a).forEach(s=>{const r=(s.textContent||"").trim(),n=(s.value||"").trim();r&&!r.startsWith("---")&&!r.startsWith("Select")&&!r.includes("None")&&!r.includes("无")&&n!==""&&t.add(r)});return[...t].sort((a,s)=>a.localeCompare(s,"zh-CN"))}function pt(){if(typeof o.hostPersonasModule?.user_avatar=="string"&&o.hostPersonasModule.user_avatar.trim())return o.hostPersonasModule.user_avatar.trim();if(typeof globalThis.user_avatar=="string"&&globalThis.user_avatar.trim())return globalThis.user_avatar.trim();const t=document.querySelector("#user_avatar_block .avatar-container.selected[data-avatar-id]");if(t)return t.getAttribute("data-avatar-id")||"";try{const e=Q(),a=e.powerUserSettings||globalThis.power_user;if(a?.chat_metadata?.persona)return a.chat_metadata.persona;if(e.chatMetadata?.persona)return e.chatMetadata.persona;if(a?.personas&&typeof a.personas=="object"){const s=Object.entries(a.personas),r=s.find(([i,l])=>{const d=a.persona_descriptions?.[i]?.description??"";return l===e.name1&&d===(a.persona_description??"")});if(r)return r[0];const n=s.find(([i,l])=>l===e.name1);if(n)return n[0]}if(a?.default_persona)return a.default_persona}catch{}return""}function ys(){if(!o.personaThumbnailUnsupported)try{const t=document.querySelector("#user_avatar_block .avatar-container[data-avatar-id] img[src]")?.getAttribute("src")||"";t&&t.includes("User Avatars/")&&!t.includes("thumbnail")&&(o.personaThumbnailUnsupported=!0)}catch{}}function Ot(t){const e=String(t||"").trim();if(!e)return"img/ai4.png";const a=o.avatarCacheBust.get(e);return`User Avatars/${encodeURIComponent(e)}${a?`?t=${a}`:""}`}function ka(t){const e=String(t||"").trim();if(!e||e==="none")return"";const a=e.match(/url\((['"]?)(.*?)\1\)/i)?.[2]?.trim()||"";return mt(a)?"":a}function mt(t){const e=String(t||"").trim();return!!(!e||e.includes("R0lGODlhAQAB")||e.includes("R0lGODdhAQAB")||e.includes("iVBORw0KGgoAAAANSUhEUgAAAAEAAAAB")||e.startsWith("data:image/")&&e.length<240||e==="about:blank")}function Ge(t){if(!t||typeof t.getAttribute!="function")return"";for(const e of["data-src","data-lazy-src","data-original","data-url","data-echo","data- lazy"]){const a=String(t.getAttribute(e)||"").trim();if(a&&!mt(a))return a}return""}function Aa(t){if(typeof t!="string")return!1;const e=t.trim();return!e||e.length>2e6||mt(e)?!1:e.startsWith("https://")||e.startsWith("http://")||e.startsWith("data:image/")||e.startsWith("blob:")||e.startsWith("/user/images/")||e.startsWith("user/images/")||e.startsWith("/assets/")||e.startsWith("assets/")?!0:/\.(png|webp|jpg|jpeg|gif|avif|svg)(\?.*)?$/i.test(e)}function Rt(t,e){const a=String(t||"").trim();if(!a||mt(a)||a.endsWith("img/ai4.png")||a==="img/ai4.png")return!1;if(a.startsWith("blob:")||a.startsWith("data:image/"))return!0;const s=String(e||"").trim(),r=encodeURIComponent(s);try{const n=new URL(a,globalThis.location?.href||"http://127.0.0.1/");if(!(!globalThis.location?.origin||globalThis.location.origin==="null"||n.origin===globalThis.location.origin))return!0;const i=n.pathname||"";if(i.endsWith("/thumbnail")&&n.searchParams.get("type")==="persona"){const l=n.searchParams.get("file")||"";return!!(s&&l&&l!==s)}return i.includes("/User%20Avatars/")||i.includes("/User Avatars/")?!!(s&&!i.endsWith(`/${r}`)&&!i.endsWith(`/${s}`)):!0}catch{return!a.includes("thumbnail?type=persona")&&!a.includes(`User Avatars/${r}`)&&!a.includes(`User Avatars/${s}`)}}function $s(t){const e=String(t||"").trim();return!e||e.startsWith("blob:")||mt(e)?!1:e.startsWith("data:image/")?e.length<=48e3:!0}function _s(){o.avatarCacheSaveTimer&&clearTimeout(o.avatarCacheSaveTimer),o.avatarCacheSaveTimer=setTimeout(()=>{o.avatarCacheSaveTimer=null,D()},1500)}function Yt(t,e){const a=String(t||"").trim(),s=String(e||"").trim();if(!a||!s||mt(s))return!1;const r=o.resolvedExternalAvatars.get(a);o.resolvedExternalAvatars.set(a,s),o.whitePlaceholderIds.delete(a);try{const n=Z();$s(s)&&n.avatarUrlCache[a]!==s&&(n.avatarUrlCache[a]=s,_s())}catch{}if(r!==s){try{const n=globalThis.CSS?.escape?globalThis.CSS.escape(a):a.replaceAll('"','\\"');document.querySelectorAll(`#st_pw_inline_left_panel img[data-avatar-id="${n}"], #stm_pw_wardrobe_modal img[data-avatar-id="${n}"], #st_pw_native_persona_helper img[data-avatar-id="${n}"]`).forEach(i=>{i.getAttribute("src")!==s&&(i.dataset.triedExt="1",i.classList.remove("st-pw-placeholder-pending"),i.setAttribute("src",s))})}catch{}return!0}return!1}function le(){let t=0;try{const e=Q(),a=e.powerUserSettings||globalThis.power_user||{},s=a.personas&&typeof a.personas=="object"?a.personas:{},r=a.persona_descriptions&&typeof a.persona_descriptions=="object"?a.persona_descriptions:{},n=new Set([...Object.keys(s),...Object.keys(r),...o.diskAvatarSet instanceof Set?[...o.diskAvatarSet]:[]]);if(n.size===0)return 0;const i=u=>{if(Aa(u))return u.trim();if(u&&typeof u=="object"&&!Array.isArray(u)){for(const p of["avatarUrl","avatar_url","cloudAvatar","cloud_avatar","customAvatar","custom_avatar","url","src","image","img","icon"])if(Aa(u[p]))return u[p].trim()}return""};for(const u of n){const p=r[u];if(!p||typeof p!="object")continue;const h=i(p);h&&Rt(h,u)&&Yt(u,h)&&t++}const l=(u,p=0)=>{if(!u||typeof u!="object"||p>3)return;if(Array.isArray(u)){if(u.length>2e3)return;for(const f of u){if(!f||typeof f!="object")continue;const A=String(f.avatarId||f.avatar||f.id||f.key||f.file||"").trim();if(A&&n.has(A)){const g=i(f);g&&Rt(g,A)&&Yt(A,g)&&t++}}return}const h=Object.entries(u);if(!(h.length>3e3))for(const[f,A]of h){if(n.has(f)){const g=i(A);if(g&&Rt(g,f)){Yt(f,g)&&t++;continue}}A&&typeof A=="object"&&l(A,p+1)}},d=e.extensionSettings||{};for(const[u,p]of Object.entries(d))u===tt||!p||typeof p!="object"||l(p,0);if(typeof globalThis.localStorage<"u")for(let u=0;u<globalThis.localStorage.length;u++){const p=globalThis.localStorage.key(u)||"";if(!/avatar|persona|tuchuang|cloud|img|pic|图床|头像|人设/i.test(p)||p.includes(tt))continue;const h=globalThis.localStorage.getItem(p)||"";if(!(!h||h.length>2e6||h[0]!=="{"&&h[0]!=="["))try{l(JSON.parse(h),0)}catch{}}}catch{}return t}function Ca(t){try{if(!(t instanceof HTMLImageElement)||!t.complete)return!1;const e=t.naturalWidth||0,a=t.naturalHeight||0;if(e===0||a===0)return!1;if(e<=4&&a<=4)return!0;if(!o._probeCanvas&&typeof document.createElement=="function"){const f=document.createElement("canvas");typeof f.getContext=="function"&&(f.width=6,f.height=6,o._probeCanvas=f)}const s=o._probeCanvas?.getContext?.("2d",{willReadFrequently:!0});if(!s)return!1;s.clearRect(0,0,6,6),s.drawImage(t,0,0,6,6);const r=s.getImageData(0,0,6,6).data;let n=255,i=0,l=255,d=0,u=255,p=0,h=255;for(let f=0;f<r.length;f+=4){const A=r[f],g=r[f+1],k=r[f+2],y=r[f+3];A<n&&(n=A),A>i&&(i=A),g<l&&(l=g),g>d&&(d=g),k<u&&(u=k),k>p&&(p=k),y<h&&(h=y)}return h===0&&i===0&&d===0&&p===0||h>=240&&n>=235&&l>=235&&u>=235&&i-n<=6&&d-l<=6&&p-u<=6}catch{return!1}}function ce(){let t=0;try{const e=document.querySelector("#user_avatar_block");if(!e)return 0;e.querySelectorAll(".avatar-container[data-avatar-id]").forEach(a=>{const s=a.getAttribute("data-avatar-id")?.trim();if(!s)return;const r=a.querySelector(".avatar"),n=a.querySelectorAll("img");for(const i of n){const l=Ge(i),d=[l,i.getAttribute("src"),i.currentSrc];for(const p of d){const h=String(p||"").trim();if(!(!h||mt(h))&&Rt(h,s)){Yt(s,h)&&t++;return}}const u=String(l||i.currentSrc||i.getAttribute("src")||"").trim();if(u&&!mt(u)&&o.whitePlaceholderIds.has(s)&&(l||i.complete&&i.naturalWidth>4&&!Ca(i))){o.whitePlaceholderIds.delete(s),o.avatarCacheBust.set(s,Date.now()),Yt(s,`${u}${u.includes("?")?"&":"?"}t=${Date.now()}`),t++;return}}for(const i of[r,a]){if(!i)continue;const l=ka(i.style?.backgroundImage);if(l&&Rt(l,s)){Yt(s,l)&&t++;return}}})}catch{}return t}function Se(t){t&&(t.classList?.remove?.("st-pw-left-taken","st-pw-harvesting-col"),Array.from(t.children||[]).forEach(e=>{!e||!e.style||e.dataset?.stPwHiddenNative==="1"&&(delete e.dataset.stPwHiddenNative,e.style.removeProperty?.("display"),e.style.removeProperty?.("position"),e.style.removeProperty?.("left"),e.style.removeProperty?.("top"),e.style.removeProperty?.("width"),e.style.removeProperty?.("height"),e.style.removeProperty?.("overflow"),e.style.removeProperty?.("opacity"),e.style.removeProperty?.("pointer-events"),e.style.removeProperty?.("clip-path"),e.style.removeProperty?.("z-index"))}))}function Ve(t){if(t){if(!Z().enhanceNativePersonaPanel||o.useRawNativeLeftList){Se(t);return}t.classList?.add?.("st-pw-left-taken"),o.isHarvestingAvatars?t.classList?.add?.("st-pw-harvesting-col"):t.classList?.remove?.("st-pw-harvesting-col"),Array.from(t.children||[]).forEach(e=>{!e||!e.style||e.id==="st_pw_inline_left_panel"||e.id==="form_upload_avatar"||(e.dataset&&(e.dataset.stPwHiddenNative="1"),o.isHarvestingAvatars&&e.id==="user_avatar_block"?(e.style.removeProperty?.("display"),e.style.setProperty?.("position","fixed","important"),e.style.setProperty?.("left","0","important"),e.style.setProperty?.("top","0","important"),e.style.setProperty?.("width","1px","important"),e.style.setProperty?.("height","1px","important"),e.style.setProperty?.("overflow","hidden","important"),e.style.setProperty?.("opacity","0.0001","important"),e.style.setProperty?.("pointer-events","none","important"),e.style.setProperty?.("clip-path","inset(50%)","important"),e.style.setProperty?.("z-index","-9999","important")):e.style.setProperty?.("display","none","important"))})}}async function Ke({manual:t=!1}={}){if(le(),ce(),o.isHarvestingAvatars||!t&&o.hasCompletedFullHarvestThisSession&&o.whitePlaceholderIds.size===0)return;o.isHarvestingAvatars=!0,o.hasCompletedFullHarvestThisSession=!0;const e=o.resolvedExternalAvatars.size,a=document.querySelector("#PersonaManagement"),s=document.querySelector("#PersonaManagement .persona_management_left_column"),r=!!(a&&a.classList.contains("closedDrawer"));r&&a.classList.add("st-pw-harvesting-drawer"),Ve(s);try{await yt();const n=Q().accountStorage||globalThis.localStorage,i="Personas_PerPage",l=n?.getItem?.(i)??null;if(!o.useRawNativeLeftList&&typeof o.hostPersonasModule?.getUserAvatars=="function")try{n?.setItem?.(i,"1000"),await o.hostPersonasModule.getUserAvatars(!0,pt())}catch(d){console.warn(`[${tt}] 唤醒原生 getUserAvatars 采集跳过:`,d)}finally{l!=null?n?.setItem?.(i,String(l)):n?.removeItem?.(i)}for(const d of[120,450,1100,2400])await new Promise(u=>setTimeout(u,d)),le(),ce()}finally{r&&a&&a.classList.remove("st-pw-harvesting-drawer"),o.isHarvestingAvatars=!1,Ve(s)}if(t){const n=Math.max(0,o.resolvedExternalAvatars.size-e);F(),B(),globalThis.toastr?.success?.(n>0?`已同步捕获 ${n} 个云端/美化头像（共缓存 ${o.resolvedExternalAvatars.size} 个）`:"已同步刷新人设与头像列表")}}function Ye(t=220){o.isHarvestingAvatars||o.hasCompletedFullHarvestThisSession||o.harvestTimerId||(o.harvestTimerId=setTimeout(()=>{o.harvestTimerId=null,Ke({manual:!1})},t))}function Ss(){if(typeof MutationObserver>"u")return;const t=document.querySelector("#PersonaManagement");if(!t)return;let e=null;const a=()=>{e&&clearTimeout(e),e=setTimeout(()=>{e=null,ce()>0&&!o.hasCompletedFullHarvestThisSession&&Ye(180)},80)},s=new MutationObserver(r=>{let n=!1,i=!1;const l=document.querySelector("#user_avatar_block");for(const d of r)d.target===t&&d.attributeName==="class"?t.classList.contains("openDrawer")&&(n=!0):l&&(d.target===l||l.contains(d.target))&&(i=!0);n?(It(),a()):i&&a()});s.observe(t,{attributes:!0,attributeFilter:["class","src","style","data-src","data-lazy-src"],childList:!0,subtree:!0}),o.disposers.push(()=>{e&&clearTimeout(e),s.disconnect()})}function ke(t){const e=String(t||"").trim();if(!e)return"img/ai4.png";ys();const a=o.avatarCacheBust.get(e);if(!a){const s=o.resolvedExternalAvatars.get(e);if(s&&!mt(s))return s;try{const r=globalThis.CSS?.escape?globalThis.CSS.escape(e):e.replaceAll('"','\\"'),n=document.querySelector(`#user_avatar_block .avatar-container[data-avatar-id="${r}"]`);if(n){const i=n.querySelector("img"),l=Ge(i);if(l)return Rt(l,e)&&o.resolvedExternalAvatars.set(e,l),l;const d=i?.getAttribute("src")?.trim()||"";if(d&&!mt(d))return Rt(d,e)&&o.resolvedExternalAvatars.set(e,d),d;const u=ka(n.querySelector(".avatar")?.style?.backgroundImage||n.style?.backgroundImage);if(u&&Rt(u,e))return o.resolvedExternalAvatars.set(e,u),u}}catch{}try{const r=Z().avatarUrlCache?.[e];if(r&&!mt(r))return r}catch{}}if(!o.personaThumbnailUnsupported)try{const s=Q();if(typeof s.getThumbnailUrl=="function"){const r=s.getThumbnailUrl("persona",e);return a?`${r}${r.includes("?")?"&":"?"}t=${a}`:r}}catch{}return Ot(e)}function Dt(t){!t||t.dataset.avatarErrBound==="1"||(t.dataset.avatarErrBound="1",t.addEventListener("load",e=>{const a=e.target;if(!(a instanceof HTMLImageElement))return;const s=a.getAttribute("data-avatar-id");if(!s)return;const r=a.getAttribute("src")||"";if(r.endsWith("img/ai4.png")){a.classList.remove("st-pw-placeholder-pending");return}if(mt(r)){const n=Ge(a)||a.getAttribute("data-real-src")||"";if(n&&!mt(n)&&!a.dataset.restoredRealSrc){a.dataset.restoredRealSrc="1",a.classList.remove("b-lazy","lazyload"),a.classList.add("b-loaded","loaded"),a.setAttribute("data-loaded","true"),a.setAttribute("src",n);return}}if(Ca(a)){const n=o.resolvedExternalAvatars.get(s)||Z().avatarUrlCache?.[s]||"";if(n&&n!==r&&!a.dataset.triedExt){a.dataset.triedExt="1",a.setAttribute("src",n);return}const i=a.getAttribute("data-fallback-src")||Ot(s);if(!a.dataset.triedDirect&&r!==i&&r.includes("thumbnail")){a.dataset.triedDirect="1",a.setAttribute("src",i);return}a.classList.add("st-pw-placeholder-pending"),o.whitePlaceholderIds.add(s),Ye(150)}else a.classList.remove("st-pw-placeholder-pending"),o.whitePlaceholderIds.delete(s)},!0),t.addEventListener("error",e=>{const a=e.target;if(!(a instanceof HTMLImageElement))return;const s=a.getAttribute("data-avatar-id");if(!s)return;const r=a.getAttribute("src")||"",n=a.getAttribute("data-fallback-src")||Ot(s);try{const i=Z();i.avatarUrlCache?.[s]===r&&(delete i.avatarUrlCache[s],o.resolvedExternalAvatars.delete(s),o.hasCompletedFullHarvestThisSession=!1,Ye(250))}catch{}if(!a.dataset.triedDirect&&r!==n){a.dataset.triedDirect="1",r.includes("thumbnail")&&r.includes("persona")&&(o.personaThumbnailUnsupported=!0,document.querySelectorAll("img[data-avatar-id][data-fallback-src]").forEach(i=>{const l=i.getAttribute("src")||"",d=i.getAttribute("data-fallback-src")||"";i!==a&&!i.dataset.triedDirect&&d&&l.includes("thumbnail")&&l.includes("persona")&&(i.dataset.triedDirect="1",i.setAttribute("src",d))})),a.setAttribute("src",n);return}a.dataset.triedDefault||(a.dataset.triedDefault="1",a.classList.remove("st-pw-placeholder-pending"),a.setAttribute("src","img/ai4.png"))},!0))}async function Qe({targetAvatarId:t=""}={}){if(t){const a=document.querySelector("#avatar_upload_overwrite"),s=document.querySelector("#avatar_upload_file");if(a&&s){a.value=t,s.click();return}pt()!==t&&await ue(t,{allowChatAutoLock:!1});const r=document.querySelector("#persona_set_image_button");if(r){r.click();return}return}const e=document.querySelector("#user_avatar_block .avatar_upload");if(e)e.click();else{const a=document.querySelector("#avatar_upload_overwrite");a&&(a.value=""),document.querySelector("#avatar_upload_file")?.click()}}function de(t){if(!t||typeof t!="object")return[];if(typeof o.hostPersonasModule?.getDedicatedPersonaEntriesFromCharacter=="function")try{const a=o.hostPersonasModule.getDedicatedPersonaEntriesFromCharacter(t);if(Array.isArray(a))return a}catch{}const e=t?.data?.extensions?.luker?.dedicated_personas;if(Array.isArray(e))return e;if(typeof t?.json_data=="string"&&t.json_data.trim())try{const a=JSON.parse(t.json_data)?.data?.extensions?.luker?.dedicated_personas;if(Array.isArray(a))return a}catch{}return[]}function at(){let t=null;try{t=Q()}catch{}const e=t?.powerUserSettings||globalThis.power_user||{},a=e.personas&&typeof e.personas=="object"?e.personas:{},s=e.persona_descriptions&&typeof e.persona_descriptions=="object"?e.persona_descriptions:{},r=Array.isArray(t?.characters)&&t.characters.length>0?t.characters:o.cachedHostCharacters,n=Kt(),i=new Map(n.map($=>[$.avatar,$])),l=new Map(n.map($=>[$.name.toLowerCase(),$])),d=Array.isArray(t?.groups)?t.groups:[],u=new Map(d.map($=>[String($.id),String($.name||$.id)])),p=pt(),h=new Map,f=o.diskAvatarFetched&&o.diskAvatarSet instanceof Set&&o.diskAvatarSet.size>0;let A=0,g=0;for(const[$,v]of Object.entries(a)){const b=String($||"").trim();if(!b)continue;const _=b===p;if(f&&!o.diskAvatarSet.has(b)&&!_){A++;continue}const E=s[b]||{},L=String(E.lorebook||_&&e.persona_description_lorebook||""),N=Array.isArray(E.connections)?E.connections:[];h.set(b,{avatarId:b,name:String(v||b),description:String(E.description??(_?e.persona_description??"":"")),lorebook:L,position:E.position,depth:E.depth,role:E.role,title:String(E.title??""),connections:N,lukerDedicatedChars:[],isLukerCharacterOnly:!1,avatarUrl:ke(b),isActive:_})}const k=($,v,b)=>{if(h.has($))return h.get($);const _=String(v||"").trim().toLowerCase(),E=String(b||"").trim();if(!_)return null;for(const L of h.values())if(L.name.trim().toLowerCase()===_&&L.description.trim()===E)return L;for(const L of h.values())if(L.name.trim().toLowerCase()===_&&(!E||!L.description.trim()))return L;return null};for(const $ of r){const v=String($?.name||"").trim(),b=String($?.avatar||"").trim();if(!v)continue;const _=de($);for(const E of _){const L=String(E?.avatar||"").trim(),N=String(E?.name||L).trim();if(!L&&!N)continue;const c=String(E?.description??""),m=!!(L&&L===p),w=k(L,N,c);if(w)w.avatarId!==L&&g++,w.lukerDedicatedChars.includes(v)||w.lukerDedicatedChars.push(v),!w.description&&c&&(w.description=c),!w.lorebook&&E.lorebook&&(w.lorebook=String(E.lorebook)),m&&(w.isActive=!0);else{const C=L||`luker_dedicated__${v}__${N}.png`;if(f&&L&&!o.diskAvatarSet.has(L)&&!c.trim()&&!m){A++;continue}h.set(C,{avatarId:C,name:N||C,description:String(c||(m?e.persona_description??"":"")),lorebook:String(E.lorebook||m&&e.persona_description_lorebook||""),position:E.position,depth:E.depth,role:E.role,title:String(E.title??""),connections:[],lukerDedicatedChars:[v],lukerCharacterAvatars:b?[b]:[],isLukerCharacterOnly:!0,avatarUrl:ke(C),isActive:m})}}}if(o.lastExcludedOrphanCount=A,o.lastMergedDuplicateCount=g,document.querySelectorAll("#user_avatar_block .avatar-container[data-avatar-id]").forEach($=>{const v=$.getAttribute("data-avatar-id");if(!v)return;const b=$.querySelector(".ch_name")?.textContent?.trim()||$.getAttribute("title")||v,_=$.querySelector(".ch_description")?.textContent?.trim()||"",E=ke(v),L=$.classList.contains("selected")||v===p,N=s[v]||{};if(!h.has(v))h.set(v,{avatarId:v,name:b,description:String(N.description??_),lorebook:String(N.lorebook??""),title:String(N.title??""),connections:Array.isArray(N.connections)?N.connections:[],lukerDedicatedChars:[],isLukerCharacterOnly:!1,avatarUrl:E,isActive:L});else{const c=h.get(v);L&&(c.isActive=!0),E&&(c.avatarUrl=E)}}),!(typeof o.hostPersonasModule?.getDedicatedPersonaEntriesFromCharacter=="function"||typeof o.hostPersonasModule?.setCharacterDedicatedPersonaEntries=="function")&&f){for(const $ of o.diskAvatarSet)if(!h.has($)){const v=s[$]||{},b=$==="user-default.png"||$===p&&t?.name1?String(t?.name1||"User"):$.replace(/\.(png|webp|jpg|jpeg|gif)$/i,"");h.set($,{avatarId:$,name:String(a[$]||b),description:String(v.description??($===p?e.persona_description??"":"")),lorebook:String(v.lorebook??($===p?e.persona_description_lorebook??"":"")),title:String(v.title??""),connections:Array.isArray(v.connections)?v.connections:[],lukerDedicatedChars:[],isLukerCharacterOnly:!1,avatarUrl:ke($),isActive:$===p})}}const y=[...h.values()];for(const $ of y){const v=nt($.avatarId),b=new Set(v.boundCharacters.filter(Boolean));for(const _ of $.lukerDedicatedChars||[])_&&b.add(_);for(const _ of $.connections)if(_?.id){if(_.type==="character"){const E=i.get(_.id)?.name||String(_.id).replace(/\.(png|webp|jpg|jpeg)$/i,"");E&&b.add(E)}else if(_.type==="group"){const E=u.get(String(_.id));E&&b.add(E)}}v.boundCharacters=[...b],$.meta=v,$.resolvedChars=v.boundCharacters.map(_=>{const E=l.get(_.toLowerCase());return{name:_,avatar:E?.avatar||"",avatarUrl:E?.avatarUrl||"",isCurrent:!!E?.isCurrent}})}return y}function Ze(t){return xt(String(t||"").replaceAll("/","·"))}function Ae(t){const e=new Map;for(const a of t||[]){const s=Ze(a?.name);if(!s)continue;const r=s.toLowerCase();e.has(r)||e.set(r,{name:s,keyLower:r,members:[]}),e.get(r).members.push(a)}return[...e.values()].filter(a=>a.members.length>=2).sort((a,s)=>s.members.length!==a.members.length?s.members.length-a.members.length:a.name.localeCompare(s.name,"zh-CN"))}function ks(t){const e=Z(),a=Array.isArray(t)?t:at(),s=Ae(a);if(s.length===0)return{groupCount:0,memberCount:0};const r=[...new Set(e.groups.filter(Boolean))];let n=0,i=0;for(const l of s){const d=r.find(p=>{const h=rt(p);return p.toLowerCase()===l.keyLower||h.isSubgroup&&h.child.toLowerCase()===l.keyLower})||l.name;e.groups.includes(d)||e.groups.push(d),Array.isArray(e.excludedAutoSameNames)&&(e.excludedAutoSameNames=e.excludedAutoSameNames.filter(p=>String(p||"").trim().toLowerCase()!==l.keyLower));for(const p of l.members)Vt(nt(p.avatarId),d),i++;o.collapsedSections.delete(`group:${d}`);const u=rt(d);u.isSubgroup&&o.collapsedSections.delete(`gparent:${u.parent}`),n++}return $t(),F(),D(),{groupCount:n,memberCount:i}}function Qt(t){const e=Z(),a=Kt(),s=new Map(a.map(g=>[g.name.toLowerCase(),g])),r=At(),n=new Map;for(const g of t)for(const k of g.meta.boundCharacters){const y=String(k||"").trim();if(!y)continue;const $=y.toLowerCase();if(!n.has($)){const v=s.get($);n.set($,{id:`char:${y}`,type:"character",name:v?.name||y,avatarUrl:v?.avatarUrl||"",isCurrentChar:!!(r&&r.name.toLowerCase()===$),members:[]})}n.get($).members.push(g)}const i=[...n.values()].sort((g,k)=>g.isCurrentChar!==k.isCurrentChar?g.isCurrentChar?-1:1:k.members.length!==g.members.length?k.members.length-g.members.length:g.name.localeCompare(k.name,"zh-CN")),l=new Set(e.groups.filter(Boolean));for(const g of t)for(const k of ot(g.meta))l.add(k);const d=Ae(t),u=new Map,p=new Map;if(e.autoGroupSameName&&d.length>0){const g=new Set((e.excludedAutoSameNames||[]).map(y=>String(y||"").trim().toLowerCase())),k=[...l];for(const y of d){const $=k.find(v=>{const b=rt(v);return v.toLowerCase()===y.keyLower||b.isSubgroup&&b.child.toLowerCase()===y.keyLower});$?(u.set(y.keyLower,$),p.set($,{bucket:y,isAutoOnly:!1})):g.has(y.keyLower)||(l.add(y.name),u.set(y.keyLower,y.name),p.set(y.name,{bucket:y,isAutoOnly:!0}))}}const h=new Set,f=ia([...l],Array.isArray(e.wardrobeGroupOrder)?e.wardrobeGroupOrder:[]).map(g=>{const k=p.get(g)||null,y=t.filter(v=>{if(Ue(v.meta,g))return!0;if(e.autoGroupSameName){const b=Ze(v.name).toLowerCase();if(b&&u.get(b)===g)return!0}return!1});for(const v of y)h.add(v.avatarId);const $=y.find(v=>v.isActive)||y[0]||null;return{id:`group:${g}`,type:"group",name:g,isSameNameGroup:!!k,isAutoSameNameOnly:!!k?.isAutoOnly,repAvatarUrl:k&&$?$.avatarUrl:"",members:y}}),A=t.filter(g=>g.meta.boundCharacters.length===0&&!h.has(g.avatarId));return{characterGroups:i,customGroups:f,ungroupedMembers:A,sameNameBuckets:d}}async function Tt(t,e,{skipRefresh:a=!1}={}){const s=String(e||"").trim();if(!t||!s)return;const r=nt(t);r.boundCharacters.some(n=>n.toLowerCase()===s.toLowerCase())||r.boundCharacters.push(s);try{const n=Q(),i=Array.isArray(n.characters)&&n.characters.length>0?n.characters:o.cachedHostCharacters,l=At()?.avatar||"",d=i.filter(h=>String(h?.name||"").trim().toLowerCase()===s.toLowerCase()).sort((h,f)=>h?.avatar===l?-1:f?.avatar===l?1:0),u=n.powerUserSettings||globalThis.power_user;if(u){u.persona_allow_multi_connections=!0;const h=document.querySelector("#persona_allow_multi_connections");h&&(h.checked=!0)}const p=typeof o.hostPersonasModule?.setCharacterDedicatedPersonaEntries=="function";for(const h of d)if(p)de(h).length>0&&Object.values(Z().profiles||{}).filter(f=>Array.isArray(f?.boundCharacters)&&f.boundCharacters.some(A=>String(A||"").trim().toLowerCase()===s.toLowerCase())).length>=2&&await o.hostPersonasModule.setCharacterDedicatedPersonaEntries(h.avatar,[],{restoreRemovedToGlobal:!0});else if(h?.avatar&&u){u.persona_descriptions||(u.persona_descriptions={}),u.persona_descriptions[t]||(u.persona_descriptions[t]={description:"",position:0,depth:2,role:0,lorebook:"",title:"",connections:[]}),Array.isArray(u.persona_descriptions[t].connections)||(u.persona_descriptions[t].connections=[]);const f=u.persona_descriptions[t].connections;f.some(A=>A.type==="character"&&A.id===h.avatar)||f.push({type:"character",id:h.avatar})}a||(o.hostPersonasModule?.updatePersonaConnectionsAvatarList?.(),o.hostPersonasModule?.updatePersonaUIStates?.())}catch{}a||(F(),D(),B())}async function Zt(t,e,{skipRefresh:a=!1}={}){const s=String(e||"").trim();if(!t||!s)return;const r=nt(t);r.boundCharacters=r.boundCharacters.filter(n=>n.toLowerCase()!==s.toLowerCase());try{const n=Q(),i=Array.isArray(n.characters)&&n.characters.length>0?n.characters:o.cachedHostCharacters,l=At()?.avatar||"",d=i.filter(p=>String(p?.name||"").trim().toLowerCase()===s.toLowerCase()).sort((p,h)=>p?.avatar===l?-1:h?.avatar===l?1:0),u=n.powerUserSettings||globalThis.power_user;for(const p of d){if(p?.avatar&&typeof o.hostPersonasModule?.setCharacterDedicatedPersonaEntries=="function"){const h=de(p),f=h.filter(A=>String(A?.avatar||"").trim()!==t);f.length!==h.length&&await o.hostPersonasModule.setCharacterDedicatedPersonaEntries(p.avatar,f,{restoreRemovedToGlobal:!0})}p?.avatar&&Array.isArray(u?.persona_descriptions?.[t]?.connections)&&(u.persona_descriptions[t].connections=u.persona_descriptions[t].connections.filter(h=>!(h.type==="character"&&h.id===p.avatar)))}a||(o.hostPersonasModule?.updatePersonaConnectionsAvatarList?.(),o.hostPersonasModule?.updatePersonaUIStates?.())}catch{}a||(F(),D(),B())}function Ft(){const t=new Set(at().map(e=>e.avatarId));for(const e of[...o.multiSelectedIds])t.has(e)||o.multiSelectedIds.delete(e);return[...o.multiSelectedIds]}function pe(){const t=o.multiSelectedIds.size,e=t>0;document.querySelectorAll("#st_pw_inline_left_panel .st-pw-persona-item[data-avatar-id], #stm_pw_wardrobe_modal .st-pw-persona-item[data-avatar-id]").forEach(a=>{const s=a.getAttribute("data-avatar-id")||"",r=o.multiSelectedIds.has(s);a.classList.toggle("is-multi-checked",r);const n=a.querySelector(".st-pw-multi-check");n&&n.checked!==r&&(n.checked=r)}),document.querySelectorAll(".st-pw-multi-count-num").forEach(a=>{a.textContent=String(t)}),document.querySelectorAll(".st-pw-toggle-multi-btn").forEach(a=>{o.multiSelectMode?(a.classList.add("is-active-mode"),a.innerHTML=`<i class="fa-solid fa-check-double"></i> 完成${t>0?` (${t})`:""}`):(a.classList.remove("is-active-mode"),a.innerHTML='<i class="fa-solid fa-square-check"></i> 多选')}),document.querySelectorAll(".st-pw-multi-group-select, .st-pw-multi-char-select, .st-pw-multi-book-select, .st-pw-multi-fav-on, .st-pw-multi-fav-off, .st-pw-multi-export, .st-pw-multi-delete, .st-pw-multi-clear, [data-pw-needs-selection]").forEach(a=>{a.disabled=!e}),document.querySelectorAll("[data-pw-bulk-gate]").forEach(a=>a.setAttribute("aria-disabled",String(!e)))}async function Ea(t){const e=Ft();if(e.length===0)return;const a=Z();if(t==="__new__"){Lt({mode:"create_group",preselectedIds:e,onSaved:()=>{o.multiSelectedIds.clear(),B()}});return}if(t==="__ungroup__"){for(const r of e)Wt(nt(r),[]);o.multiSelectedIds.clear(),F(),D(),B(),globalThis.toastr?.success?.(`已清空 ${e.length} 个 User 的全部自定义分组`);return}if(String(t||"").startsWith("remove:")){const r=String(t).slice(7).trim();if(!r)return;for(const n of e)ne(nt(n),r);o.multiSelectedIds.clear(),F(),D(),B(),globalThis.toastr?.success?.(`已将 ${e.length} 个 User 从分组「${r}」移出`);return}const s=String(t||"").replace(/^add:/,"").trim();if(s){a.groups.includes(s)||a.groups.push(s);for(const r of e)Vt(nt(r),s);o.collapsedSections.delete(`group:${s}`),$t(),o.multiSelectedIds.clear(),F(),D(),B(),globalThis.toastr?.success?.(`已将 ${e.length} 个 User 加入分组「${s}」`)}}async function La(t){const e=Ft();if(e.length===0||!t)return;if(t==="__clear_all_chars__"){if(!await St("批量解绑角色卡",`确定清空所选 ${e.length} 个 User 身上的全部角色连线/绑定吗？`))return;const s=at(),r=new Map(s.map(n=>[n.avatarId,n]));for(const n of e){const i=[...r.get(n)?.meta?.boundCharacters||[]];for(const d of i)await Zt(n,d,{skipRefresh:!0});const l=nt(n);l.boundCharacters=[];try{const d=Q().powerUserSettings||globalThis.power_user;Array.isArray(d?.persona_descriptions?.[n]?.connections)&&(d.persona_descriptions[n].connections=[])}catch{}}o.hostPersonasModule?.updatePersonaConnectionsAvatarList?.(),o.hostPersonasModule?.updatePersonaUIStates?.(),o.multiSelectedIds.clear(),F(),D(),B(),globalThis.toastr?.success?.(`已清空 ${e.length} 个 User 的全部角色绑定`);return}let a=t;if(t==="__custom_char__"){const s=await re("批量绑定到角色名","",{subtitle:`将选中的 ${e.length} 个 User 绑定到同一角色组`,placeholder:"输入角色名称…"});if(!s||!s.trim())return;a=s.trim()}await yt();for(const s of e)await Tt(s,a,{skipRefresh:!0});o.hostPersonasModule?.updatePersonaConnectionsAvatarList?.(),o.hostPersonasModule?.updatePersonaUIStates?.(),o.collapsedSections.delete(`char:${a}`),$t(),o.multiSelectedIds.clear(),F(),D(),B(),globalThis.toastr?.success?.(`已将 ${e.length} 个 User 绑定到角色「${a}」`)}async function As(t){if(!t)return!1;const e=at().find(r=>r.avatarId===t),a=[...e?.meta?.boundCharacters||[]];if(a.length===0||!await St("清空绑定角色卡",`确定清空「${e?.name||t}」绑定的全部 ${a.length} 张角色卡吗？`))return!1;await yt();for(const r of a)await Zt(t,r,{skipRefresh:!0});const s=nt(t);s.boundCharacters=[];try{const r=Q().powerUserSettings||globalThis.power_user;Array.isArray(r?.persona_descriptions?.[t]?.connections)&&(r.persona_descriptions[t].connections=[])}catch{}return o.expandedBoundCharsForAvatar.delete(t),o.hostPersonasModule?.updatePersonaConnectionsAvatarList?.(),o.hostPersonasModule?.updatePersonaUIStates?.(),F(),D(),B(),globalThis.toastr?.success?.(`已清空「${e?.name||t}」的 ${a.length} 个角色绑定`),!0}async function Ia(t){const e=Ft();if(e.length===0||!t)return;const a=t==="__clear_book__"?"":String(t).trim();await yt();for(const s of e)await Ce(s,{lorebook:a});F(),D(),B(),globalThis.toastr?.success?.(a?`已为 ${e.length} 个 User 批量绑定主世界书「${a}」`:`已解绑 ${e.length} 个 User 的主世界书`)}function xa(t){const e=Ft();if(e.length!==0){for(const a of e){const s=nt(a);s.favorite=!!t}F(),D(),B(),globalThis.toastr?.success?.(t?`已批量收藏 ${e.length} 个 User`:`已取消 ${e.length} 个 User 的收藏`)}}async function Ta(t=null){const e=t?[t]:Ft();if(e.length===0)return;const a=pt(),s=[],r=[];for(const g of e)g==="user-default.png"||g===a||g.startsWith("luker_dedicated__")?s.push(g):r.push(g);if(r.length===0){globalThis.toastr?.warning?.("当前正在使用的人设与系统默认人设受保护，不可在批量操作中直接删除");return}const n=at(),i=new Map(n.map(g=>[g.avatarId,g.name])),l=r.slice(0,6).map(g=>i.get(g)||g).join("、"),d=s.length>0?`
（已自动跳过 ${s.length} 个当前使用中/默认保护人设）`:"";if(!await St(t?"删除人设":`批量删除 ${r.length} 个人设`,`确定永久删除「${l}${r.length>6?"…":""}」共 ${r.length} 个人设及其头像吗？此操作不可撤销！${d}`))return;const u=Q(),p=typeof u.getRequestHeaders=="function"?u.getRequestHeaders():{"Content-Type":"application/json"},h=u.powerUserSettings||globalThis.power_user||{},f=Z();let A=0;for(const g of r)if(g!==pt())try{(await fetch("/api/avatars/delete",{method:"POST",headers:p,body:JSON.stringify({avatar:g})})).ok&&(A++,h.personas&&delete h.personas[g],h.persona_descriptions&&delete h.persona_descriptions[g],h.default_persona===g&&(h.default_persona=null),delete f.profiles[g],f.avatarUrlCache&&delete f.avatarUrlCache[g],o.multiSelectedIds.delete(g))}catch(k){console.warn(`[${tt}] 批量删除 ${g} 跳过:`,k)}await ft();try{await o.hostPersonasModule?.getUserAvatars?.(!0,pt())}catch{}if(F(),D(),B(),A===0){globalThis.toastr?.warning?.("未删除任何人设，请确认它没有在使用中。");return}globalThis.toastr?.success?.(`已删除 ${A} 个人设${s.length?`（保留 ${s.length} 个受保护项）`:""}`)}async function ue(t,{allowChatAutoLock:e=!1}={}){if(!t)return!1;await yt();const a=at().find(y=>y.avatarId===t),s=()=>{try{const y=nt(t);y.lastUsedAt=Date.now(),D()}catch{}},r=Q(),n=r?.powerUserSettings||globalThis.power_user,i=r?.chatMetadata||globalThis.chat_metadata,l=!e&&!!(i&&typeof i=="object"),d=l?Object.hasOwn(i,"persona"):!1,u=l?i.persona:void 0,p=l?Object.hasOwn(i,"last_user_persona"):!1,h=l&&i.last_user_persona?structuredClone(i.last_user_persona):void 0,f=l?Object.hasOwn(i,"luker_last_user_persona"):!1,A=l&&i.luker_last_user_persona?structuredClone(i.luker_last_user_persona):void 0,g=n?.persona_auto_lock,k=()=>{l&&(n&&(n.persona_auto_lock=g),i&&(d?i.persona=u:delete i.persona,p?i.last_user_persona=h:delete i.last_user_persona,f?i.luker_last_user_persona=A:delete i.luker_last_user_persona))};l&&n&&(n.persona_auto_lock=!1);try{if(typeof o.hostPersonasModule?.setUserAvatar=="function")return await o.hostPersonasModule.setUserAvatar(t,l?{syncChatPersona:!1}:void 0),k(),s(),globalThis.toastr?.success?.(`已切换：${a?.name||t}`),B(),!0;const y=CSS.escape?CSS.escape(t):t.replaceAll('"','\\"'),$=document.querySelector(`#user_avatar_block .avatar-container[data-avatar-id="${y}"]`);if($)return $.click(),k(),s(),globalThis.toastr?.success?.(`已切换：${a?.name||t}`),B(),!0;try{if(typeof r.executeSlashCommandsWithOptions=="function")return await r.executeSlashCommandsWithOptions(`/persona-set mode=lookup "${t}"`),k(),s(),globalThis.toastr?.success?.(`已切换：${a?.name||t}`),B(),!0}catch(v){console.warn(`[${tt}] /persona-set 切换失败:`,v)}}finally{k()}return!1}async function Ce(t,{description:e,lorebook:a}){try{const s=Q(),r=s.powerUserSettings||globalThis.power_user,n=t===pt(),i=!!(r?.personas&&Object.hasOwn(r.personas,t));if(r&&((i||!r.persona_descriptions?.[t])&&(r.persona_descriptions||(r.persona_descriptions={}),i&&!r.persona_descriptions[t]&&(r.persona_descriptions[t]={description:"",position:0,depth:2,role:0,lorebook:"",title:"",connections:[]})),e!==void 0&&(r.persona_descriptions?.[t]&&(r.persona_descriptions[t].description=e),n&&(r.persona_description=e)),a!==void 0&&(r.persona_descriptions?.[t]&&(r.persona_descriptions[t].lorebook=a),n&&(r.persona_description_lorebook=a))),typeof o.hostPersonasModule?.setCharacterDedicatedPersonaEntries=="function"){const l=Array.isArray(s.characters)?s.characters:[];for(const d of l){if(!d?.avatar)continue;const u=de(d),p=u.findIndex(h=>String(h?.avatar||"").trim()===t);if(p!==-1){const h=u.map((f,A)=>A!==p?f:{...f,...e!==void 0?{description:e}:{},...a!==void 0?{lorebook:a}:{}});await o.hostPersonasModule.setCharacterDedicatedPersonaEntries(d.avatar,h)}}}if(n){if(e!==void 0){const l=document.querySelector("#persona_description");l&&l.value!==e&&(l.value=e,l.dispatchEvent(new Event("input",{bubbles:!0})))}if(a!==void 0){const l=document.querySelector("#persona_lore_button");l&&l.classList.toggle("world_set",!!a);const d=document.querySelector("#persona_description_lorebook");d&&(d.value=a||"")}o.hostPersonasModule?.setPersonaDescription?.()}return D(),B(),!0}catch(s){return console.error(`[${tt}] 更新 Persona 数据失败:`,s),!1}}async function qa(t,e,a=null){const s=String(e||"").trim();if(!t||!s)return null;let r=t.description||"";if(t.isActive){const l=document.querySelector("#persona_description");l&&typeof l.value=="string"&&(r=l.value)}const n=t.lorebook||"",i={};if(n)try{const l=await me(n);for(const[d,u]of Object.entries(l?.entries||{}))u&&typeof u=="object"&&(i[d]={disable:!!u.disable,constant:!!u.constant})}catch(l){console.warn(`[${tt}] 快照读取主世界书条目状态跳过:`,l)}return{id:a||`preset_${Date.now()}_${Math.random().toString(36).slice(2,6)}`,name:s,updatedAt:Date.now(),description:r,lorebook:n,primaryEntryStates:i,extraWorldbooks:structuredClone(t.meta.extraWorldbooks||[]),traits:structuredClone(t.meta.traits||[])}}async function Ee(t,e){if(!t)return!1;const a=nt(t.avatarId),s=a.presets.find(l=>l.id===e);if(!s)return!1;a.extraWorldbooks=structuredClone(s.extraWorldbooks||[]),a.traits=structuredClone(s.traits||[]),a.activePresetId=s.id;const r=s.lorebook!==void 0?s.lorebook:t.lorebook,n=s.description!==void 0?s.description:t.description;Ce(t.avatarId,{description:n,lorebook:r});const i=s.primaryEntryStates;if(r&&i&&typeof i=="object"&&Object.keys(i).length>0)try{const l=await me(r);let d=!1;for(const[u,p]of Object.entries(i))l?.entries?.[u]&&p&&(!!l.entries[u].disable!=!!p.disable&&(l.entries[u].disable=!!p.disable,d=!0),!!l.entries[u].constant!=!!p.constant&&(l.entries[u].constant=!!p.constant,d=!0));d&&await qt(r,l)}catch(l){console.warn(`[${tt}] 还原快照主世界书条目开关失败:`,l)}return D(),B(),globalThis.toastr?.success?.(`已切换至状态快照「${s.name}」`),!0}async function Je(t,{customName:e="",fromPreset:a=null}={}){if(!t)return null;await yt();const s=a?`${t.name} (${a.name})`:`${t.name} (变体)`,r=e||await re("输入克隆出的新 User 变体名称",s,{subtitle:"将连同头像、头像轮换、世界书、随身设定与状态快照完整克隆"});if(!r||!r.trim())return null;const n=r.trim(),i=n.replace(/[^a-zA-Z0-9]/g,"").slice(0,20)||"variant",l=`${Date.now()}-${i}.png`,d=Q(),u=d.powerUserSettings;try{let b=null;for(const _ of[t.avatarUrl,`/User Avatars/${encodeURIComponent(t.avatarId)}`,"/img/ai4.png"])if(_)try{const E=await fetch(_);if(E.ok){b=await E.blob();break}}catch{}if(b){const _=new File([b],"avatar.png",{type:b.type||"image/png"}),E=new FormData;E.append("avatar",_),E.append("overwrite_name",l);const L=typeof d.getRequestHeaders=="function"?{...d.getRequestHeaders({omitContentType:!0})}:{};delete L["Content-Type"],delete L["content-type"],await fetch("/api/avatars/upload",{method:"POST",headers:L,cache:"no-cache",body:E})}}catch(b){console.warn(`[${tt}] 克隆头像上传警告（将继续写入人设记录）:`,b)}const p=a&&a.description!==void 0?a.description:t.description||"",h=a&&a.lorebook!==void 0?a.lorebook:t.lorebook||"",f=u?.persona_descriptions?.[t.avatarId]||{},A=f.position??0,g=f.depth??2,k=f.role??0;if(typeof o.hostPersonasModule?.initPersona=="function")try{await o.hostPersonasModule.initPersona(l,n,p,"",{position:A,depth:g,role:k,lorebook:h})}catch{}u&&(u.personas||(u.personas={}),u.persona_descriptions||(u.persona_descriptions={}),u.personas[l]=n,u.persona_descriptions[l]={description:p,position:A,depth:g,role:k,lorebook:h,title:"",connections:structuredClone(f.connections||[])});const y=Z(),$=t.meta,v=ot($);y.profiles[l]={favorite:!!$.favorite,group:v[0]||"",groups:[...v],tags:[...$.tags||[]],boundCharacters:[...$.boundCharacters||[]],note:$.note||"",extraWorldbooks:structuredClone(a?a.extraWorldbooks||[]:$.extraWorldbooks||[]),traits:structuredClone(a?a.traits||[]:$.traits||[]),presets:structuredClone($.presets||[]),activePresetId:a?a.id:$.activePresetId||""};for(const b of $.boundCharacters||[])await Tt(l,b);ts(t.avatarId,l),D(),o.diskAvatarSet instanceof Set&&o.diskAvatarSet.add(l),await ft();try{await o.hostPersonasModule?.getUserAvatars?.(!0,l)}catch{}return o.selectedAvatarId=l,B(),globalThis.toastr?.success?.(`已完整克隆变体「${n}」`),l}function Cs(t,e){const a=typeof e=="string"?e:JSON.stringify(e,null,2),s=new Blob([a],{type:"application/json"}),r=URL.createObjectURL(s),n=document.createElement("a");n.href=r,n.download=t,n.style.display="none",document.body.appendChild(n),n.click(),n.remove(),setTimeout(()=>URL.revokeObjectURL(r),3e5)}function Es(t){return new Promise((e,a)=>{if(typeof FileReader=="function"){const s=new FileReader;s.onload=()=>e(String(s.result||"")),s.onerror=()=>a(s.error||new Error("FileReader 读取失败")),s.readAsDataURL(t);return}t.arrayBuffer().then(s=>{const r=new Uint8Array(s);let n="";for(let l=0;l<r.length;l++)n+=String.fromCharCode(r[l]);const i=typeof btoa=="function"?btoa(n):globalThis.Buffer?.from(s).toString("base64")||"";e(`data:${t.type||"image/png"};base64,${i}`)}).catch(a)})}function Ls(t){const e=String(t||"").trim().match(/^data:([^;,]+)?(;base64)?,(.*)$/s);if(!e)return null;const a=e[1]||"image/png",s=!!e[2],r=e[3]||"";try{if(s){const n=typeof atob=="function"?atob(r):globalThis.Buffer?.from(r,"base64").toString("binary")||"",i=new Uint8Array(n.length);for(let l=0;l<n.length;l++)i[l]=n.charCodeAt(l);return new Blob([i],{type:a})}return new Blob([decodeURIComponent(r)],{type:a})}catch{return null}}async function Is(t){const e=/^https?:\/\//i.test(String(t.avatarUrl||""))?String(t.avatarUrl):"";if(String(t.avatarUrl||"").startsWith("data:image/")&&!mt(t.avatarUrl))return{avatarDataUri:t.avatarUrl,externalAvatarUrl:e};const a=[`/User Avatars/${encodeURIComponent(t.avatarId)}`,t.avatarUrl].filter(Boolean);for(const s of a)try{const r=await fetch(s);if(!r.ok)continue;const n=await r.blob();if(!n||n.size<=68)continue;const i=await Es(n);if(i&&!mt(i))return{avatarDataUri:i,externalAvatarUrl:e}}catch{}return{avatarDataUri:"",externalAvatarUrl:e}}function xs(t,e){if(document.querySelector("dialog.st-pw-share-options[open]"))return Promise.resolve(null);$e();const a=document.createElement("dialog");return a.className="st-pw-share-options",a.setAttribute("aria-labelledby","st-pw-share-options-title"),a.innerHTML=`
    <form method="dialog">
      <h3 id="st-pw-share-options-title">导出人设分享包</h3>
      <p>人设和头像会照常导出。还想一起带走什么？</p>
      ${t?`<label><input type="checkbox" name="worldbooks"><span>关联世界书 <small>${t} 本</small></span></label>`:""}
      ${e?`<label><input type="checkbox" name="rotation"><span>头像轮换池 <small>${e} 张图片及轮换设置 · 文件会变大</small></span></label>`:""}
      <footer>
        <button type="button" class="menu_button st-pw-mini-btn" autofocus>取消</button>
        <button type="submit" class="menu_button st-pw-mini-btn st-pw-primary-btn" value="export">导出</button>
      </footer>
    </form>`,document.body.append(a),new Promise(s=>{a.querySelector('button[type="button"]').addEventListener("click",()=>a.close()),a.addEventListener("close",()=>{const r=a.returnValue==="export"?{worldbooks:a.querySelector('input[name="worldbooks"]')?.checked===!0,rotation:a.querySelector('input[name="rotation"]')?.checked===!0}:null;a.remove(),s(r)},{once:!0});try{a.showModal()}catch{a.remove(),globalThis.toastr?.error?.("当前浏览器无法打开导出选项"),s(null)}})}async function Xe(t){const e=(Array.isArray(t)?t:[t]).map(y=>String(y||"").trim()).filter(Boolean);if(e.length===0)return globalThis.toastr?.warning?.("请先选择要导出的 User 人设"),!1;const a=at(),s=new Map(a.map(y=>[y.avatarId,y])),r=e.map(y=>s.get(y)).filter(Boolean);if(r.length===0)return globalThis.toastr?.warning?.("未找到要导出的 User 人设"),!1;const n=new Set;for(const y of r){y.lorebook&&n.add(y.lorebook);for(const $ of y.meta?.extraWorldbooks||[])$?.name&&n.add($.name);for(const $ of y.meta?.presets||[])$?.lorebook&&n.add($.lorebook)}const i=new Map(r.map(y=>[y.avatarId,es({kind:"persona",id:y.avatarId})])),l=new Set([...i.values()].flatMap(y=>y.images.map($=>$.path))).size,d=l?await xs(n.size,l):{rotation:!1,worldbooks:n.size>0&&await St("附带打包关联世界书？",`所选人设关联了 ${n.size} 本世界书。点「确定」一并打包；点「取消」只导出人设和头像。`)};if(!d)return!1;const u=d.rotation?is():null,p=Q().powerUserSettings||globalThis.power_user||{},h=[];for(const y of r){let $=y.description||"";if(y.isActive){const L=document.querySelector("#persona_description");L&&typeof L.value=="string"&&($=L.value)}const v=p.persona_descriptions?.[y.avatarId]||{},{avatarDataUri:b,externalAvatarUrl:_}=await Is(y);let E;if(u)try{E=await u.add(i.get(y.avatarId))}catch(L){return globalThis.toastr?.error?.(`没有导出分享包：${L.message}。也可以取消勾选头像轮换池再导出。`),!1}h.push({name:y.name,...E?{avatarRotation:E}:{},originalAvatarId:y.avatarId,avatarDataUri:b,externalAvatarUrl:_,description:$,lorebook:y.lorebook||"",position:v.position??0,depth:v.depth??2,role:v.role??0,title:v.title??y.title??"",profile:{favorite:!!y.meta?.favorite,group:ot(y.meta)[0]||"",groups:[...ot(y.meta)],tags:[...y.meta?.tags||[]],note:y.meta?.note||"",extraWorldbooks:structuredClone(y.meta?.extraWorldbooks||[]),traits:structuredClone(y.meta?.traits||[]),presets:structuredClone(y.meta?.presets||[]),activePresetId:y.meta?.activePresetId||""}})}const f={};if(d.worldbooks)for(const y of n)try{const $=await me(y);$&&typeof $=="object"&&(f[y]=$)}catch($){console.warn(`[${tt}] 导出分享包读取世界书「${y}」跳过:`,$)}const A={format:"st-persona-wardrobe-share-pack",version:1,exportedAt:new Date().toISOString(),personas:h,bundledWorldbooks:f,...u?.assets.length?{rotationImages:u.assets}:{}},g=new Date().toISOString().slice(0,10);let k=`persona-share-pack-${h.length}items-${g}.json`;return h.length===1&&(k=`persona-share-${String(h[0].name||"user").replace(/[\\/:*?"<>|]/g,"_").trim().slice(0,32)||"user"}.json`),Cs(k,A),globalThis.toastr?.success?.(`已导出 ${h.length} 个人设分享包${Object.keys(f).length?`（含 ${Object.keys(f).length} 本世界书）`:""}${u?.assets.length?`（含 ${u.assets.length} 张轮换图片）`:""}`),!0}async function Pa(t){if(!t||typeof t!="object")throw new Error("无效的 JSON 文件内容");if(!Array.isArray(t.personas)&&t.profiles&&typeof t.profiles=="object"){const p=Z();return Array.isArray(t.groups)&&(p.groups=[...new Set([...p.groups,...t.groups])]),Object.assign(p.profiles,t.profiles),F(),D(),B(),globalThis.toastr?.success?.("检测到整库配置备份，已合并恢复分组与配置"),[]}if(!Array.isArray(t.personas)||t.personas.length===0)throw new Error("分享包中未找到有效的人设数据 (personas)");await yt();const e=Q(),a=e.powerUserSettings||globalThis.power_user,s=Z();let r=0;if(t.bundledWorldbooks&&typeof t.bundledWorldbooks=="object"){const p=new Set(ze());for(const[h,f]of Object.entries(t.bundledWorldbooks)){const A=String(h||"").trim();if(!(!A||!f||typeof f!="object")&&!p.has(A))try{await qt(A,f),p.add(A),r++}catch(g){console.warn(`[${tt}] 导入附带世界书「${A}」跳过:`,g)}}}const n=cs(t.rotationImages,rs);let i=0;const l=[],d=Date.now();for(let p=0;p<t.personas.length;p++){const h=t.personas[p];if(!h||typeof h!="object")continue;const f=String(h.name||`导入人设_${p+1}`).trim()||`导入人设_${p+1}`,A=f.replace(/[^a-zA-Z0-9]/g,"").slice(0,18)||"persona",g=`${d+p}-${A}.png`;let k=h.avatarDataUri?Ls(h.avatarDataUri):null,y=!!(k&&k.size>68);if(!k)try{const C=await fetch("/img/ai4.png");C.ok&&(k=await C.blob())}catch{}if(k)try{const C=new File([k],"avatar.png",{type:k.type||"image/png"}),P=new FormData;P.append("avatar",C),P.append("overwrite_name",g);const M=typeof e.getRequestHeaders=="function"?{...e.getRequestHeaders({omitContentType:!0})}:{};delete M["Content-Type"],delete M["content-type"],await fetch("/api/avatars/upload",{method:"POST",headers:M,cache:"no-cache",body:P})}catch(C){console.warn(`[${tt}] 导入人设头像上传告警 (${f}):`,C)}const $=String(h.description??""),v=String(h.lorebook??""),b=Number.isFinite(Number(h.position))?Number(h.position):0,_=Number.isFinite(Number(h.depth))?Number(h.depth):2,E=Number.isFinite(Number(h.role))?Number(h.role):0,L=String(h.title??"");if(typeof o.hostPersonasModule?.initPersona=="function")try{await o.hostPersonasModule.initPersona(g,f,$,L,{position:b,depth:_,role:E,lorebook:v})}catch{}a&&(a.personas||(a.personas={}),a.persona_descriptions||(a.persona_descriptions={}),a.personas[g]=f,a.persona_descriptions[g]={description:$,position:b,depth:_,role:E,lorebook:v,title:L,connections:[]});const N=h.profile&&typeof h.profile=="object"?h.profile:{},c=ot(N);for(const C of c)s.groups.includes(C)||s.groups.push(C),o.collapsedSections.delete(`group:${C}`);!y&&/^https?:\/\//i.test(String(h.externalAvatarUrl||""))&&(s.avatarUrlCache[g]=String(h.externalAvatarUrl)),s.profiles[g]={favorite:!!N.favorite,group:c[0]||"",groups:[...c],tags:Array.isArray(N.tags)?N.tags.map(C=>String(C).trim()).filter(Boolean):[],boundCharacters:[],note:String(N.note||""),extraWorldbooks:Array.isArray(N.extraWorldbooks)?structuredClone(N.extraWorldbooks):[],traits:Array.isArray(N.traits)?structuredClone(N.traits):[],presets:Array.isArray(N.presets)?structuredClone(N.presets):[],activePresetId:String(N.activePresetId||""),lastUsedAt:Date.now(),usageStats:{chats:{},extraLiveMs:0}};const{rotation:m,skipped:w}=await n(h.avatarRotation);m&&as({kind:"persona",id:g},m),i+=w,o.diskAvatarSet instanceof Set&&o.diskAvatarSet.add(g),l.push(g)}$t(),D(),await ft();const u=l[l.length-1]||"";if(u){try{await o.hostPersonasModule?.getUserAvatars?.(!0,pt()||u)}catch{}o.selectedAvatarId=u}return F(),B(),globalThis.toastr?.success?.(`成功导入 ${l.length} 个人设${r?`（自动补齐 ${r} 本世界书）`:""}`),i&&globalThis.toastr?.warning?.(`有 ${i} 张轮换图片无法恢复；人设和其他可用图片已导入。`),l}function Ts(){let t=document.querySelector("#st_pw_share_pack_file_input");t||(t=document.createElement("input"),t.type="file",t.id="st_pw_share_pack_file_input",t.accept=".json,application/json",t.style.display="none",t.addEventListener("click",e=>e.stopPropagation()),t.addEventListener("change",async e=>{const a=e.target.files?.[0];if(a)try{const s=await a.text(),r=JSON.parse(s);await Pa(r)}catch(s){globalThis.toastr?.error?.(`导入分享包失败：${s.message}`)}finally{t.value=""}}),document.body.appendChild(t)),t.click()}async function Le(t,{fromWardrobeModal:e=!1,uid:a=null}={}){const s=String(t||"").trim();if(!s)return globalThis.toastr?.warning?.("当前未绑定世界书"),!1;await yt();const r=a!=null&&String(a).trim()!=="";let n=!1,i=!1;if(r&&typeof globalThis.__TAURITAVERN__?.api?.worldInfo?.openEntry=="function")try{const l=Number.isFinite(Number(a))?Number(a):String(a).trim();(await globalThis.__TAURITAVERN__.api.worldInfo.openEntry({world:s,uid:l}))?.opened&&(n=!0,i=!0)}catch(l){console.warn(`[${tt}] TauriTavern worldInfo.openEntry 降级:`,l)}if(!n&&typeof o.hostWorldInfoModule?.openWorldInfoEditor=="function")try{await o.hostWorldInfoModule.openWorldInfoEditor(s),n=!0}catch{}if(!n){const l=document.querySelector("#WorldInfo")||document.querySelector("#world_info");l&&!Ma(l)&&(document.querySelector("#WIDrawerIcon")||document.querySelector("#WI_button .drawer-toggle")||document.querySelector("#WI_button"))?.click();try{const u=Q();typeof u.reloadWorldInfoEditor=="function"&&u.reloadWorldInfoEditor(s,!0)}catch{}const d=document.querySelector("#world_editor_select");if(d){let u=null;for(const p of d.options){const h=(p.textContent||"").trim(),f=(p.value||"").trim();if(h===s||f===s){u=p.value;break}}u!==null&&(d.value=u,globalThis.jQuery?globalThis.jQuery(d).trigger("change"):d.dispatchEvent(new Event("change",{bubbles:!0})),n=!0)}}if(!n)return globalThis.toastr?.warning?.(`未找到世界书「${s}」`),!1;if(r&&!i){const l=String(a).trim();setTimeout(()=>{try{const d=CSS.escape?CSS.escape(l):l.replaceAll('"','\\"'),u=document.querySelector(`#world_popup_entries_list .world_entry[uid="${d}"], #world_popup_entries_list [uid="${d}"]`);u instanceof HTMLElement&&(u.scrollIntoView({behavior:"smooth",block:"center"}),u.style.outline="2px solid rgba(255, 215, 110, 0.75)",setTimeout(()=>{u.style.outline=""},1800))}catch{}},220)}if(e){const l=document.querySelector("#stm_pw_wardrobe_modal");l&&!l.classList.contains("st-pw-hidden")?(l.classList.add("st-pw-hidden"),ta(s,{returnTo:"modal"})):ta(s,{returnTo:"native"})}else ta(s,{returnTo:"native"});return!0}function Ma(t){if(!t)return!1;const e=window.getComputedStyle(t);return e.display!=="none"&&e.visibility!=="hidden"&&t.offsetHeight>0}function Bt(t){!t||t.dataset.backdropBound==="1"||(t.dataset.backdropBound="1",t.addEventListener("click",e=>{e.target===t&&!t.classList.contains("stm-embedded-wardrobe")&&t.classList.add("st-pw-hidden")}),t.addEventListener("mousedown",e=>{e.stopPropagation()}),t.addEventListener("touchstart",e=>{e.stopPropagation()},{passive:!0}))}function Na(){const t=["#st_pw_group_member_modal","#st_pw_chat_picker_modal","#st_pw_preview_modal","#st_pw_wb_inspector_modal","#stm_pw_wardrobe_modal"];for(const e of t){const a=document.querySelector(e);if(!(a&&e==="#stm_pw_wardrobe_modal"&&a.classList.contains("stm-embedded-wardrobe"))&&a&&!a.classList.contains("st-pw-hidden"))return a.classList.add("st-pw-hidden"),!0}return!1}function Jt({fromWandClick:t=!1}={}){if(Xt(),!t){const s=document.querySelector("#extensionsMenu"),r=document.querySelector("#extensionsMenuButton");s&&window.getComputedStyle(s).display!=="none"&&(r?r.click():s.style.display="none")}(!o.diskAvatarFetched||!o.diskAvatarSet||o.diskAvatarSet.size===0)&&ft().then(()=>{F(),B()});const e=document.querySelector("#PersonaManagement"),a=document.querySelector("#persona-management-button > .drawer-toggle")||document.querySelector("#persona-management-button .drawer-icon");return e&&a?(e.classList.contains("openDrawer")||a.click(),It(),!0):(Ie(),!1)}function ta(t,{returnTo:e="native"}={}){Xt();const a=document.createElement("div");a.id="st_pw_return_pill",a.className="menu_button st-pw-return-pill",a.innerHTML=`
    <span class="st-pw-return-pill-main" title="返回 User 人设栏目">
      <i class="fa-solid fa-arrow-left"></i>
      <span>返回人设管理 (${q(t)})</span>
    </span>
    <span class="st-pw-return-pill-close" title="关闭此悬浮按钮">
      <i class="fa-solid fa-xmark"></i>
    </span>
  `,a.querySelector(".st-pw-return-pill-main")?.addEventListener("click",s=>{s.stopPropagation(),Xt(),e==="modal"?Ie():Jt()}),a.querySelector(".st-pw-return-pill-close")?.addEventListener("click",s=>{s.stopPropagation(),Xt()}),document.body.appendChild(a),o.minimizedReturnPill=a}function Xt(){o.minimizedReturnPill&&(o.minimizedReturnPill.remove(),o.minimizedReturnPill=null),document.querySelector("#st_pw_return_pill")?.remove()}async function me(t){const e=String(t||"").trim();if(!e)throw new Error("世界书名称为空");const a=Q();if(typeof a.loadWorldInfo=="function"){const i=await a.loadWorldInfo(e);if(i&&typeof i=="object")return(!i.entries||typeof i.entries!="object")&&(i.entries={}),o.worldbookCache.set(e,{fetchedAt:Date.now(),data:i}),i}const s=typeof a.getRequestHeaders=="function"?a.getRequestHeaders():{"Content-Type":"application/json"},r=await fetch("/api/worldinfo/get",{method:"POST",headers:s,body:JSON.stringify({name:e})});if(!r.ok)throw new Error(`读取世界书「${e}」失败 (HTTP ${r.status})`);const n=await r.json();if(!n||typeof n!="object")throw new Error(`世界书「${e}」返回格式无效`);return(!n.entries||typeof n.entries!="object")&&(n.entries={}),o.worldbookCache.set(e,{fetchedAt:Date.now(),data:n}),n}async function qt(t,e){const a=String(t||"").trim();if(!a||!e)throw new Error("世界书名称或数据为空");const s=Q();if(typeof s.saveWorldInfo=="function")return await s.saveWorldInfo(a,e,!0),o.worldbookCache.set(a,{fetchedAt:Date.now(),data:e}),s.reloadWorldInfoEditor?.(a,!1),!0;const r=typeof s.getRequestHeaders=="function"?s.getRequestHeaders():{"Content-Type":"application/json"},n=await fetch("/api/worldinfo/edit",{method:"POST",headers:r,body:JSON.stringify({name:a,data:e})});if(!n.ok)throw new Error(`保存世界书「${a}」失败 (HTTP ${n.status})`);o.worldbookCache.set(a,{fetchedAt:Date.now(),data:e});const i=document.querySelector("#world_editor_select");if(i){const l=i.options?.[i.selectedIndex];l&&(l.textContent.trim()===a||l.value===a)&&globalThis.jQuery?.(i).trigger("change")}return!0}async function qs(t){const e=String(t||"").trim();if(!e){globalThis.toastr?.warning?.("请先选择一本世界书");return}let a=document.querySelector("#st_pw_wb_inspector_modal");a||(a=document.createElement("div"),a.id="st_pw_wb_inspector_modal",a.className="st-pw-modal-backdrop",document.body.appendChild(a)),aa(a),Bt(a),a.classList.remove("st-pw-hidden"),a.innerHTML=`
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
  `,a.querySelector(".st-pw-close-wb-modal")?.addEventListener("click",()=>{a.classList.add("st-pw-hidden")});try{const s=await me(e);Ps(a,e,s)}catch(s){const r=a.querySelector(".st-pw-wb-body");r&&(r.innerHTML=`
        <div class="st-pw-error-box">
          <p>读取失败：${q(s.message)}</p>
          <button type="button" class="menu_button st-pw-fallback-jump-btn">
            在酒馆世界书编辑器中打开
          </button>
        </div>
      `,r.querySelector(".st-pw-fallback-jump-btn")?.addEventListener("click",()=>{a.classList.add("st-pw-hidden"),Le(e,{fromWardrobeModal:!0})}))}}function Ps(t,e,a){let s="",r="all",n=null;function i(){const d=a.entries||{};return Object.entries(d).map(([u,p])=>({_key:u,uid:p.uid??Number(u),comment:String(p.comment??""),keyList:Array.isArray(p.key)?p.key:[],content:String(p.content??""),constant:!!p.constant,disable:!!p.disable,order:Number(p.order??100),depth:Number(p.depth??4),raw:p})).sort((u,p)=>p.order-u.order||Number(u.uid)-Number(p.uid))}function l(){const d=i(),u=d.filter(v=>!v.disable).length,p=d.filter(v=>!v.disable&&v.constant).length,h=u-p,f=d.length-u,A=s.trim().toLowerCase(),g=d.filter(v=>r==="enabled"&&v.disable||r==="constant"&&(v.disable||!v.constant)||r==="keyword"&&(v.disable||v.constant)||r==="disabled"&&!v.disable?!1:A?v.comment.toLowerCase().includes(A)||v.keyList.join(", ").toLowerCase().includes(A)||v.content.toLowerCase().includes(A):!0);t.innerHTML=`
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
          <input type="search" class="text_pole st-pw-wb-search-input st-pw-themed-search" placeholder="搜索标题、关键词或内容…" value="${S(s)}" />
          <div class="st-pw-wb-filter-tabs">
            <button type="button" class="st-pw-filter-pill ${r==="all"?"active":""}" data-filter="all">全部 (${d.length})</button>
            <button type="button" class="st-pw-filter-pill ${r==="constant"?"active":""}" data-filter="constant">常驻 (${p})</button>
            <button type="button" class="st-pw-filter-pill ${r==="keyword"?"active":""}" data-filter="keyword">关键词 (${h})</button>
            <button type="button" class="st-pw-filter-pill ${r==="disabled"?"active":""}" data-filter="disabled">停用 (${f})</button>
          </div>
          <div class="st-pw-wb-bulk-btns">
            <button type="button" class="menu_button st-pw-mini-btn st-pw-wb-enable-all">全开</button>
            <button type="button" class="menu_button st-pw-mini-btn st-pw-wb-disable-all">全关</button>
          </div>
        </div>

        <div class="st-pw-wb-list">
          ${g.length===0?'<div class="st-pw-empty-state">无匹配条目</div>':g.map(v=>{const b=n===String(v._key),_=v.constant?"is-constant":"is-keyword",E=v.constant?"常驻":"关键词",L=v.constant?"":v.keyList.length?v.keyList.join(", "):"未设关键词";return`
                      <div class="st-pw-wb-row ${v.disable?"is-disabled":""} ${b?"is-expanded":""}" data-entry-key="${S(v._key)}">
                        <div class="st-pw-wb-row-bar">
                          <input type="checkbox" class="st-pw-wb-toggle-enable" data-entry-key="${S(v._key)}" ${v.disable?"":"checked"} title="启用/停用" />
                          <button type="button" class="st-pw-mode-tag ${_} st-pw-wb-toggle-constant" data-entry-key="${S(v._key)}" title="点击切换常驻 / 关键词触发">
                            <span class="st-pw-dot"></span>${E}
                          </button>
                          <div class="st-pw-wb-row-title st-pw-wb-expand-trigger" data-entry-key="${S(v._key)}">
                            <span class="st-pw-entry-name">${q(v.comment||`(未命名 #${v.uid})`)}</span>
                            ${L?`<span class="st-pw-entry-keys">${q(L)}</span>`:""}
                          </div>
                          <span class="st-pw-entry-order" title="插入顺序 (Order)">#${v.order}</span>
                          <button type="button" class="st-pw-icon-btn st-pw-wb-jump-entry-btn" data-entry-uid="${S(v.uid??v._key)}" title="在酒馆世界书编辑器中定位此条目">
                            <i class="fa-solid fa-arrow-up-right-from-square"></i>
                          </button>
                          <button type="button" class="st-pw-icon-btn st-pw-wb-expand-trigger" data-entry-key="${S(v._key)}" title="展开/收起编辑">
                            <i class="fa-solid fa-chevron-${b?"up":"down"}"></i>
                          </button>
                        </div>
                        ${b?`
                              <div class="st-pw-wb-row-detail">
                                <div class="st-pw-wb-detail-grid">
                                  <div>
                                    <label>标题</label>
                                    <input type="text" class="text_pole st-pw-edit-comment" value="${S(v.comment)}" />
                                  </div>
                                  <div>
                                    <label>触发关键词（逗号分隔）</label>
                                    <input type="text" class="text_pole st-pw-edit-keys" value="${S(v.keyList.join(", "))}" placeholder="${v.constant?"当前为常驻模式，无需关键词":"输入触发词…"}" />
                                  </div>
                                  <div>
                                    <label>权重顺序 (Order)</label>
                                    <input type="number" class="text_pole st-pw-edit-order" value="${S(v.order)}" />
                                  </div>
                                </div>
                                <div class="st-pw-form-row">
                                  <label>内容 (${v.content.length} 字)</label>
                                  <textarea class="text_pole st-pw-edit-content" rows="6">${q(v.content)}</textarea>
                                </div>
                                <div class="st-pw-editor-footer">
                                  <button type="button" class="menu_button st-pw-delete-entry-btn" data-entry-key="${S(v._key)}">
                                    删除条目
                                  </button>
                                  <button type="button" class="menu_button st-pw-primary-btn st-pw-save-entry-btn" data-entry-key="${S(v._key)}">
                                    保存修改
                                  </button>
                                </div>
                              </div>
                            `:""}
                      </div>
                    `}).join("")}
        </div>
      </div>
    `,t.querySelector(".st-pw-close-wb-modal")?.addEventListener("click",()=>{t.classList.add("st-pw-hidden")}),t.querySelector(".st-pw-wb-jump-host-btn")?.addEventListener("click",()=>{t.classList.add("st-pw-hidden"),Le(e,{fromWardrobeModal:!0})});const k=t.querySelector(".st-pw-wb-search-input");let y=!1;const $=v=>{const b=v.selectionStart;l();const _=t.querySelector(".st-pw-wb-search-input");_&&(_.focus({preventScroll:!0}),typeof b=="number"&&_.setSelectionRange(b,b))};k?.addEventListener("compositionstart",()=>{y=!0}),k?.addEventListener("compositionend",v=>{y=!1,s=v.target.value,$(v.target)}),k?.addEventListener("input",v=>{s=v.target.value,!(y||v.isComposing)&&$(v.target)}),t.querySelectorAll(".st-pw-filter-pill").forEach(v=>{v.addEventListener("click",()=>{r=v.getAttribute("data-filter")||"all",l()})}),t.querySelector(".st-pw-wb-add-entry-btn")?.addEventListener("click",async()=>{const v=Object.keys(a.entries||{}).map(Number).filter(Number.isFinite),b=v.length?Math.max(...v)+1:0,_=String(b);a.entries[_]={uid:b,key:[],keysecondary:[],comment:`新条目 #${b+1}`,content:"",constant:!0,vectorized:!1,selective:!0,selectiveLogic:0,addMemo:!0,order:100,position:0,disable:!1,excludeRecursion:!1,preventRecursion:!1,delayUntilRecursion:!1,probability:100,useProbability:!0,depth:4,group:"",groupOverride:!1,groupWeight:100,scanDepth:null,caseSensitive:null,matchWholeWords:null,useGroupScoring:null,automationId:"",role:null,sticky:0,cooldown:0,delay:0},n=_,r="all",await qt(e,a),l()}),t.querySelector(".st-pw-wb-enable-all")?.addEventListener("click",async()=>{for(const v of g)a.entries?.[v._key]&&(a.entries[v._key].disable=!1);await qt(e,a),l()}),t.querySelector(".st-pw-wb-disable-all")?.addEventListener("click",async()=>{for(const v of g)a.entries?.[v._key]&&(a.entries[v._key].disable=!0);await qt(e,a),l()}),t.querySelectorAll(".st-pw-wb-toggle-enable").forEach(v=>{v.addEventListener("change",async b=>{const _=b.target.getAttribute("data-entry-key");_&&a.entries?.[_]&&(a.entries[_].disable=!b.target.checked,await qt(e,a),l())})}),t.querySelectorAll(".st-pw-wb-toggle-constant").forEach(v=>{v.addEventListener("click",async b=>{b.stopPropagation();const _=v.getAttribute("data-entry-key");_&&a.entries?.[_]&&(a.entries[_].constant=!a.entries[_].constant,await qt(e,a),l())})}),t.querySelectorAll(".st-pw-wb-jump-entry-btn").forEach(v=>{v.addEventListener("click",async b=>{b.stopPropagation();const _=v.getAttribute("data-entry-uid");t.classList.add("st-pw-hidden"),await Le(e,{fromWardrobeModal:!0,uid:_})})}),t.querySelectorAll(".st-pw-wb-expand-trigger").forEach(v=>{v.addEventListener("click",()=>{const b=v.getAttribute("data-entry-key");n=n===b?null:b,l()})}),t.querySelectorAll(".st-pw-save-entry-btn").forEach(v=>{v.addEventListener("click",async()=>{const b=v.getAttribute("data-entry-key"),_=v.closest(".st-pw-wb-row");if(!b||!_||!a.entries?.[b])return;const E=_.querySelector(".st-pw-edit-comment")?.value??"",L=_.querySelector(".st-pw-edit-keys")?.value??"",N=Number(_.querySelector(".st-pw-edit-order")?.value??100),c=_.querySelector(".st-pw-edit-content")?.value??"";a.entries[b].comment=E.trim(),a.entries[b].key=L.split(/[,，]/).map(m=>m.trim()).filter(Boolean),Number.isFinite(N)&&(a.entries[b].order=N),a.entries[b].content=c,await qt(e,a),globalThis.toastr?.success?.("已保存"),n=null,l()})}),t.querySelectorAll(".st-pw-delete-entry-btn").forEach(v=>{v.addEventListener("click",async()=>{const b=v.getAttribute("data-entry-key");if(!b||!a.entries?.[b])return;const _=a.entries[b].comment||`#${b}`;await St("删除世界书条目",`确定删除条目「${_}」吗？`)&&(delete a.entries[b],n=null,await qt(e,a),l())})})}l()}async function Ua(t=[]){const e=Z();if(!e.enabled)return{blocks:[],summary:[]};const a=pt();if(!a)return{blocks:[],summary:[]};const s=nt(a),r=Math.max(1,Number(e.scanDepth)||5),n=t.filter(d=>d&&typeof d=="object"&&!d.is_system).slice(-r).map(d=>String(d?.mes??"")).join(`
`).toLowerCase(),i=[],l=[];for(const d of s.traits)if(!(!d||!d.enabled||!String(d.content||"").trim()))if(d.triggerMode==="keyword"){const u=String(d.keywords||"").split(/[,，]/).map(p=>p.trim().toLowerCase()).filter(Boolean).find(p=>n.includes(p));if(!u)continue;i.push(`[${d.title||"设定"}]
${d.content.trim()}`),l.push({type:"trait",title:d.title||"未命名设定",reason:`关键词: ${u}`})}else i.push(`[${d.title||"设定"}]
${d.content.trim()}`),l.push({type:"trait",title:d.title||"未命名设定",reason:"常驻"});for(const d of s.extraWorldbooks)if(!(!d||!d.enabled||!d.name))try{let u=o.worldbookCache.get(d.name)?.data;u||(u=await me(d.name));const p=Object.values(u?.entries||{});for(const h of p)if(!(!h||h.disable||!String(h.content||"").trim()))if(h.constant)i.push(h.content.trim()),l.push({type:"worldbook",book:d.name,title:h.comment||`#${h.uid}`,reason:"常驻"});else{const f=(Array.isArray(h.key)?h.key:[]).map(A=>String(A||"").trim().toLowerCase()).filter(Boolean).find(A=>n.includes(A));f&&(i.push(h.content.trim()),l.push({type:"worldbook",book:d.name,title:h.comment||`#${h.uid}`,reason:`关键词: ${f}`}))}}catch(u){console.warn(`[${tt}] 读取附加世界书「${d.name}」跳过:`,u)}return o.lastPromptInjectedSummary=l,{blocks:i,summary:l}}globalThis.PersonaWardrobe_interceptGeneration=async function(t,e,a,s){if(s!=="quiet")try{const{blocks:r}=await Ua(Array.isArray(t)?t:[]);if(!r.length||!Array.isArray(t)||t.length===0)return;const n={is_user:!1,is_system:!1,name:"Persona Wardrobe",send_date:Date.now(),mes:r.join(`

`),extra:{isSmallSys:!0,source:tt}},i=Math.max(0,t.length-1);t.splice(i,0,n)}catch(r){console.error(`[${tt}] 生成拦截器执行异常:`,r)}};function Ie(t=null){Xt();const e=document.querySelector("#extensionsMenu"),a=document.querySelector("#extensionsMenuButton");e&&window.getComputedStyle(e).display!=="none"&&(a?a.click():e.style.display="none"),(!o.diskAvatarFetched||!o.diskAvatarSet||o.diskAvatarSet.size===0)&&ft().then(()=>{F(),Et({force:!0})});const s=at(),r=pt();t?o.selectedAvatarId=t:(!o.selectedAvatarId||!s.some(i=>i.avatarId===o.selectedAvatarId))&&(o.selectedAvatarId=r||s[0]?.avatarId||null);let n=document.querySelector("#stm_pw_wardrobe_modal");n||(n=document.createElement("div"),n.id="stm_pw_wardrobe_modal",n.className="st-pw-modal-backdrop",document.body.appendChild(n)),Bt(n),Dt(n),n.classList.remove("st-pw-hidden"),Et({force:!0})}function Ms(){return`<div class="st-pw-bulk-header">
    <span class="st-pw-multi-count" aria-live="polite">已选 <strong class="st-pw-multi-count-num">${o.multiSelectedIds.size}</strong> 项</span>
    <div class="st-pw-bulk-header-actions">
      <button type="button" class="st-pw-multi-select-visible" title="全选当前列表中的可见人设">全选</button>
      <button type="button" class="st-pw-multi-invert-visible" title="反选当前列表中的可见人设">反选</button>
      <button type="button" class="st-pw-multi-clear" ${o.multiSelectedIds.size?"":"disabled"}>清空</button>
      <button type="button" class="st-pw-multi-exit">完成</button>
    </div>
  </div><div class="st-pw-bulk-search">
    <input type="text" id="st_pw_search_input" class="text_pole st-pw-sidebar-search st-pw-themed-search" aria-label="搜索要勾选的人设"
      placeholder="搜索要勾选的人设…" value="${S(o.searchQuery)}" autocomplete="off" />
  </div>`}function Ns(t,e,a,s){const r=o.multiSelectedIds.size?"":"disabled",n=(f,A,g,k="")=>`<button type="button" class="${g}" ${k}><i class="fa-solid fa-${f}" aria-hidden="true"></i><span>${A}</span></button>`,i=(f,A)=>`<option value="${S(f)}">${q(A)}</option>`,l=(f,A,g)=>n(A,g,"st-pw-open-bulk-choice",`data-pw-bulk-choice="${f}" data-pw-needs-selection ${r}`),d=o.activeFilter.startsWith("group:")?o.activeFilter.slice(6):"",u=(t.groups||[]).map(f=>i("add:"+f,"加入分组："+f)).join("")+i("__new__","新建分组并加入")+(d?i("remove:"+d,"从当前分组移出"):"")+i("__ungroup__","清空所选的全部分组"),p=e.map(f=>i(f.name,f.name===a?"当前角色："+f.name:f.name)).join("")+i("__custom_char__","手动输入角色名")+i("__clear_all_chars__","清空所选的角色绑定"),h=s.map(f=>i(f,"设为主书："+f)).join("")+i("__clear_book__","解绑主世界书");return`<footer class="st-pw-bulk-footer" aria-label="批量操作">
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
    <template data-pw-bulk-options="group">${u}</template>
    <template data-pw-bulk-options="character">${p}</template>
    <template data-pw-bulk-options="book">${h}</template>
  </footer>`}function ja(t,e,a,s){if(!o.multiSelectMode)return"";const r=o.multiSelectedIds.size,n=r===0?"disabled":"";return`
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
          ${(t.groups||[]).map(i=>`<option value="add:${S(i)}">加入分组：${q(i)}</option>`).join("")}
          <option value="__new__">+ 新建分组并加入…</option>
          ${o.activeFilter.startsWith("group:")?`<option value="remove:${S(o.activeFilter.slice(6))}">— 从当前分组「${q(o.activeFilter.slice(6))}」移出 —</option>`:""}
          <option value="__ungroup__">— 清空所选的全部自定义分组 —</option>
        </select>

        <select class="text_pole st-pw-multi-select-ctrl st-pw-multi-char-select" ${n} title="将已勾选的 User 一次性绑定到角色卡或清空绑定">
          <option value="">批量角色绑定…</option>
          ${a?`<option value="${S(a)}">★ 绑到当前：${q(a)}</option>`:""}
          ${e.filter(i=>i.name!==a).map(i=>`<option value="${S(i.name)}">绑到角色：${q(i.name)}</option>`).join("")}
          <option value="__custom_char__">+ 手动输入角色名绑定…</option>
          <option value="__clear_all_chars__">— 清空所选的全部角色绑定 —</option>
        </select>

        <select class="text_pole st-pw-multi-select-ctrl st-pw-multi-book-select" ${n} title="为已勾选的 User 批量设置或解绑主世界书">
          <option value="">批量设世界书…</option>
          ${s.map(i=>`<option value="${S(i)}">设为主书：${q(i)}</option>`).join("")}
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
  `}function Ct(t,e,{currentGroupName:a=""}={}){const s=!!o.multiSelectMode,r=s&&o.multiSelectedIds.has(t.avatarId),n=!s&&e===t.avatarId,i=t.meta.extraWorldbooks.filter(A=>A.enabled).length,l=t.meta.traits.filter(A=>A.enabled).length,d=Array.isArray(t.meta.presets)?t.meta.presets.length:0,u=kt(t.avatarId),p=u.charCount>0||u.chatCount>0||u.durationMs>0,h=Ot(t.avatarId),f=o.whitePlaceholderIds.has(t.avatarId)&&!o.resolvedExternalAvatars.has(t.avatarId)&&!Z().avatarUrlCache?.[t.avatarId];return`
    <div class="st-pw-persona-item ${s?"is-multi-mode":""} ${r?"is-multi-checked":""} ${n?"is-selected":""} ${t.isActive?"is-active-user":""}" data-avatar-id="${S(t.avatarId)}">
      ${s?`<input type="checkbox" class="st-pw-multi-check" data-avatar-id="${S(t.avatarId)}" ${r?"checked":""} aria-label="勾选 ${S(t.name)}" />`:""}
      <img class="st-pw-item-avatar b-loaded loaded ${f?"st-pw-placeholder-pending":""}" src="${S(t.avatarUrl)}" data-real-src="${S(t.avatarUrl)}" data-no-lazy="1" data-loaded="true" data-avatar-id="${S(t.avatarId)}" data-fallback-src="${S(h)}" decoding="async" alt="" />
      <div class="st-pw-item-main">
        <div class="st-pw-item-title-line">
          <span class="st-pw-item-name" title="${S(t.name)}">${q(t.name)}</span>
          ${t.title?`<span class="st-pw-tiny-tag" title="人设称号/副标题：${S(t.title)}">${q(t.title)}</span>`:""}
          ${va(t.meta,{excludeGroup:a,maxVisible:1})}
          ${t.isLukerCharacterOnly?'<span class="st-pw-tiny-tag" title="Luker 角色卡专属人设 (Character Only)">卡内专属</span>':""}
        </div>
        <div class="st-pw-item-sub-line">
          ${t.lorebook?`<span class="st-pw-item-book">${q(t.lorebook)}</span>`:'<span class="st-pw-muted">未绑书</span>'}
          ${i?`<span>+${i}书</span>`:""}
          ${l?`<span>· ${l}设定</span>`:""}
          ${d?`<span>· ${d}快照</span>`:""}
          ${(t.meta.boundCharacters?.length||0)===1?`<span title="绑定角色：${S(t.meta.boundCharacters[0])}">· 绑:${q(t.meta.boundCharacters[0])}</span>`:(t.meta.boundCharacters?.length||0)>=2?`<span title="${S(t.meta.boundCharacters.join(" / "))}">· 绑${t.meta.boundCharacters.length}卡</span>`:""}
          ${p?`<span class="st-pw-usage-badge" title="已聊 ${u.charCount} 个角色卡 · ${u.chatCount} 个聊天档 · 累计 ${Oe(u.durationMs)}">· ${u.charCount}角/${u.chatCount}档/${je(u.durationMs)}</span>`:""}
        </div>
      </div>
      <div class="st-pw-item-actions">
        <button type="button" class="st-pw-fav-btn ${t.meta.favorite?"is-fav":""}" data-avatar-id="${S(t.avatarId)}" title="收藏">
          <i class="fa-${t.meta.favorite?"solid":"regular"} fa-star"></i>
        </button>
        ${t.isActive?'<span class="st-pw-active-label">当前</span>':s?"":`<button type="button" class="menu_button st-pw-mini-btn st-pw-use-persona-btn" data-avatar-id="${S(t.avatarId)}">使用</button>`}
      </div>
    </div>
  `}function ht(t,e){return e?[t.name,t.avatarId,t.description,t.lorebook,...ot(t.meta),t.meta.note,...t.meta.tags||[],...t.meta.boundCharacters||[],...(t.meta.extraWorldbooks||[]).map(a=>a.name),...(t.meta.traits||[]).map(a=>`${a.title} ${a.keywords}`)].join(" ").toLowerCase().includes(e):!0}function Oa(t,e,a,s,r=!1){const n=t.filter(g=>g.isLukerCharacterOnly).length,i=t.length-n,l=t.filter(g=>g.meta.favorite).length,d=t.filter(g=>{const k=kt(g.avatarId);return k.chatCount>0||k.durationMs>0}).length;if(r){const g=(k,y,$)=>`<button type="button" class="st-pw-filter-pill ${o.activeFilter===k?"active":""}"
      data-filter="${k}" aria-pressed="${o.activeFilter===k}"><span>${y}</span><small>${$}</small></button>`;return`<div class="st-pw-group-tabs st-pw-four-filters">
      ${g("all","全部",t.length)}
      ${g("global","全局",i)}
      ${g("dedicated","卡内专属",n)}
      ${g("chatted","已聊过",d)}
    </div>`}const u=[];o.lastExcludedOrphanCount>0&&u.push(`已过滤 ${o.lastExcludedOrphanCount} 条无头像残留`),o.lastMergedDuplicateCount>0&&u.push(`已合并 ${o.lastMergedDuplicateCount} 条跨卡同名重复`);const p=e.find(g=>g.isCurrentChar)||null,h=e.filter(g=>!g.isCurrentChar),f=h.length>=2,A=o.activeFilter.startsWith("char:")&&(!p||o.activeFilter!==p.id);return`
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
      ${p?`
            <button type="button" class="st-pw-filter-pill ${o.activeFilter===p.id?"active":""}" data-filter="${S(p.id)}" title="当前打开角色绑定的 User">
              <i class="fa-solid fa-user-tag"></i> ${q(p.name)} (${p.members.length})
            </button>
          `:""}
      ${f?`
            <select class="text_pole st-pw-char-filter-select ${A?"is-active-select":""}" title="按绑定角色筛选 User（避免大量连线角色撑满屏幕）">
              <option value="all">按角色筛选 (${e.length})…</option>
              ${e.map(g=>`<option value="${S(g.id)}" ${o.activeFilter===g.id?"selected":""}>${g.isCurrentChar?"★ ":""}${q(g.name)} (${g.members.length})</option>`).join("")}
            </select>
          `:h.map(g=>`
                  <button type="button" class="st-pw-filter-pill ${o.activeFilter===g.id?"active":""}" data-filter="${S(g.id)}" title="角色绑定的 User 自动分组">
                    <i class="fa-solid fa-user-tag"></i> ${q(g.name)} (${g.members.length})
                  </button>
                `).join("")}
      ${(()=>{const g=Gt(a),k=o.activeFilter.startsWith("group:")||o.activeFilter.startsWith("gparent:");return g.length<=3&&a.length<=4?g.map(y=>y.kind==="parent"?`
                  <button type="button" class="st-pw-filter-pill ${o.activeFilter===y.sectionId?"active":""}" data-filter="${S(y.sectionId)}" title="筛选大类「${S(y.parentName)}」及其全部子分组">
                    <i class="fa-solid fa-folder-open"></i> ${q(y.parentName)} (${y.uniqueCount})
                  </button>
                `:`
                  <button type="button" class="st-pw-filter-pill ${o.activeFilter===y.group.id?"active":""}" data-filter="${S(y.group.id)}">
                    ${q(y.group.name)} (${y.group.members.length})
                  </button>
                `).join(""):`
          <select class="text_pole st-pw-char-filter-select st-pw-group-filter-select ${k?"is-active-select":""}" title="按自定义大类或子分组筛选 User">
            <option value="all">按分组筛选 (${a.length})…</option>
            ${g.map(y=>{if(y.kind==="leaf")return`<option value="${S(y.group.id)}" ${o.activeFilter===y.group.id?"selected":""}>📁 ${q(y.group.name)} (${y.group.members.length})</option>`;const $=`<option value="${S(y.sectionId)}" ${o.activeFilter===y.sectionId?"selected":""}>📁 ${q(y.parentName)} · 全部 (${y.uniqueCount})</option>`,v=y.children.map(b=>`<option value="${S(b.group.id)}" ${o.activeFilter===b.group.id?"selected":""}>　├ 📂 ${q(b.childName)} (${b.group.members.length})</option>`).join("");return $+v}).join("")}
          </select>
        `})()}
      ${(e.length>0||a.length>0)&&s.length>0?`<button type="button" class="st-pw-filter-pill ${o.activeFilter==="ungrouped"?"active":""}" data-filter="ungrouped">未分组 (${s.length})</button>`:""}
    </div>
    ${u.length>0?`<div class="st-pw-dedup-notice">${q(u.join(" · "))}</div>`:""}
  `}function Ra(t,e,a,s){const r=s.find(n=>n.id===a)||s[0];return`<div class="st-pw-choice-field">
    <span class="st-pw-choice-label">${q(e)}</span>
    <button type="button" class="st-pw-picker-trigger st-pw-open-filter-picker"
      data-pw-filter-picker="${t}" data-pw-filter-selected="${S(r.id)}"
      aria-label="${S(e+"："+r.label)}" aria-haspopup="dialog">
      <span>${q(r.label)}</span><i class="fa-solid fa-chevron-right" aria-hidden="true"></i>
    </button>
    <template>${s.map(n=>`<option value="${S(n.id)}">${q(n.label)}</option>`).join("")}</template>
  </div>`}function Us(t,e,a,s){const r=o.activeFilter,n=!["all","global","dedicated","chatted"].includes(r),i=Gt(a),l=(p,h,f)=>`<button type="button" class="st-pw-filter-pill ${r===p?"active":""}"
    data-filter="${p}" aria-pressed="${r===p}">${h} (${f})</button>`,d=[{id:"all",label:`全部角色 (${e.length})`},...e.map(p=>({id:p.id,label:(p.isCurrentChar?"★ ":"")+p.name+" ("+p.members.length+")"}))],u=[{id:"all",label:`全部分组 (${a.length})`},...i.flatMap(p=>p.kind==="leaf"?[{id:p.group.id,label:p.group.name+" ("+p.uniqueCount+")"}]:[{id:p.sectionId,label:p.parentName+" · 全部 ("+p.uniqueCount+")"},...p.children.map(h=>({id:h.group.id,label:"　├ "+h.childName+" ("+h.group.members.length+")"}))])];return`<details class="st-pw-action-menu st-pw-quiet-menu st-pw-filter-menu ${n?"is-filtering":""}">
    <summary class="st-pw-quiet-icon st-pw-filter-trigger" aria-label="筛选"><i class="fa-solid fa-filter" aria-hidden="true"></i><span>筛选</span></summary>
    <div class="st-pw-action-menu-items st-pw-filter-card">
      <div class="st-pw-filter-heading"><strong>更多筛选</strong><button type="button" class="st-pw-filter-pill st-pw-filter-reset" data-filter="all">重置</button></div>
      <div class="st-pw-filter-field"><span>快捷标签</span><div class="st-pw-filter-chips">
        ${l("fav",'<i class="fa-solid fa-star" aria-hidden="true"></i> 收藏',t.filter(p=>p.meta.favorite).length)}
        ${l("ungrouped","未分组",s.length)}
      </div></div>
      ${Ra("character","按角色筛选",r,d)}
      ${Ra("group","按分组筛选",r,u)}
    </div>
  </details>`}function he(t,e,a=""){return`<details class="st-pw-action-menu st-pw-quiet-menu">
    <summary class="${a?"menu_button st-pw-mini-btn st-pw-primary-btn":"st-pw-quiet-icon"}" aria-label="${S(t)}" title="${S(t)}">${a||'<i class="fa-solid fa-ellipsis" aria-hidden="true"></i>'}</summary>
    <div class="st-pw-action-menu-items">${e}</div>
  </details>`}function js(t,e){const a=Gt(t),s=a.find(l=>l.kind==="parent"&&l.parentName===e),r=(l,d,u,p,h,f)=>`<button type="button" class="st-pw-quiet-icon ${f?"st-pw-move-parent-group-btn":"st-pw-move-group-btn"}"
      ${f?"data-parent-name":"data-group-name"}="${S(l)}" data-move-dir="${d}"
      aria-label="${S(u+" "+l)}" title="${u}" ${h?"":"disabled"}><i class="fa-solid fa-${p}" aria-hidden="true"></i></button>`,n=({name:l,label:d,count:u,index:p,total:h,isTop:f,group:A,children:g})=>{const k=A?.isSameNameGroup?"fa-solid fa-user-group":"fa-regular fa-folder";return`<div class="st-pw-folder-section st-pw-reorder-unit" data-pw-order-name="${S(l)}">
      <div class="st-pw-folder-header">
        <button type="button" class="st-pw-folder-title-wrap st-pw-drag-group"
          title="拖动以调整顺序，也可用方向键" aria-label="${S("拖动 "+d)}">
          <span class="st-pw-drag-dots" aria-hidden="true">⠿</span><i class="${k} st-pw-folder-icon" aria-hidden="true"></i>
          <span class="st-pw-folder-name">${q(d)}</span>
          <span class="st-pw-folder-count">${u}</span>
          ${A?.isSameNameGroup?'<span class="st-pw-tiny-tag st-pw-samename-tag">同名</span>':""}
          ${g?`<span class="st-pw-tiny-tag">${g}子组</span>`:""}
        </button>
        <div class="st-pw-folder-actions st-pw-sort-arrows">
          ${r(l,"top","置顶","angles-up",p>0,f)}
          ${r(l,"up","上移","arrow-up",p>0,f)}
          ${r(l,"down","下移","arrow-down",p<h-1,f)}
        </div>
      </div>
    </div>`},i=s?s.children.map((l,d)=>n({name:l.group.name,label:l.childName,count:l.group.members.length,index:d,total:s.children.length,group:l.group,isTop:!1})):a.map((l,d)=>n({name:l.key,label:l.key,count:l.uniqueCount,index:d,total:a.length,group:l.kind==="leaf"?l.group:l.directGroup,children:l.children?.length,isTop:!0}));return`<section class="st-pw-reorder-body" aria-label="调整分组顺序" data-pw-order-parent="${S(s?.parentName||"")}">
    <header class="st-pw-reorder-head"><strong>${s?q(s.parentName)+" · 子组顺序":"调整分组顺序"}</strong>
      <button type="button" class="menu_button st-pw-mini-btn st-pw-primary-btn st-pw-finish-reorder">完成</button>
    </header>
    <div class="st-pw-reorder-rows">${i.join("")||'<p class="st-pw-muted-hint">还没有可调整的分组。</p>'}</div>
  </section>`}function Os(t){const e=t.querySelector(".st-pw-reorder-body"),a=e?.querySelector(".st-pw-reorder-rows");if(!a)return;const s=Array.from(a.children).filter(h=>h.hasAttribute("data-pw-order-name"));if(s.length<2)return;const r=e.dataset.pwOrderParent||"",n=(h,f,A)=>{const g=Z(),k=_e(g,!0),y=os(k,h.dataset.pwOrderName,f.dataset.pwOrderName,A,r);y.length===k.length&&y.some(($,v)=>$!==k[v])&&Re(g,y)};let i=null,l=0;const d=()=>{if(!i)return;const h=a.getBoundingClientRect();if(i.x<h.left-20||i.x>h.right+20||i.y<h.top-24||i.y>h.bottom+24){i.target?.removeAttribute("data-pw-drop"),i.target=null;return}const f=s.filter(y=>y!==i.source),A=f.find(y=>y.getBoundingClientRect().bottom>=i.y)||f.at(-1);if(!A)return;const g=A.getBoundingClientRect(),k=i.y>(g.top+g.bottom)/2;A!==i.target&&i.target?.removeAttribute("data-pw-drop"),i.target=A,i.after=k,A.dataset.pwDrop=k?"after":"before"},u=()=>{if(!i||!a.isConnected||!i.moved){l=0;return}const h=a.getBoundingClientRect();if(i.x>=h.left-20&&i.x<=h.right+20&&i.y>=h.top-24&&i.y<=h.bottom+24){const f=Math.min(48,h.height/4);i.y<h.top+f?a.scrollTop-=8:i.y>h.bottom-f&&(a.scrollTop+=8),d()}l=requestAnimationFrame(u)},p=(h,f)=>{if(!i||h.pointerId!==i.id)return;f&&i.moved&&d();const A=i;i=null,cancelAnimationFrame(l),l=0,A.source.classList.remove("is-group-dragging"),A.target?.removeAttribute("data-pw-drop"),f&&A.moved&&A.target&&n(A.source,A.target,A.after)};for(const[h,f]of s.entries()){const A=f.querySelector(".st-pw-drag-group");A.addEventListener("pointerdown",g=>{i||g.button!==0||!g.isPrimary||(A.setPointerCapture(g.pointerId),i={id:g.pointerId,source:f,initial:g.clientY,x:g.clientX,y:g.clientY,moved:!1,target:null})}),A.addEventListener("pointermove",g=>{!i||g.pointerId!==i.id||(i.x=g.clientX,i.y=g.clientY,!i.moved&&Math.abs(i.y-i.initial)>=5&&(i.moved=!0,f.classList.add("is-group-dragging"),l=requestAnimationFrame(u)),i.moved&&d())}),A.addEventListener("pointerup",g=>p(g,!0)),A.addEventListener("pointercancel",g=>p(g,!1)),A.addEventListener("lostpointercapture",g=>p(g,!1)),A.addEventListener("keydown",g=>{const k=g.key==="ArrowUp"?s[h-1]:g.key==="ArrowDown"?s[h+1]:null;k&&(g.preventDefault(),g.stopPropagation(),n(f,k,g.key==="ArrowDown"),Array.from(t.querySelectorAll("[data-pw-order-name]")).find(y=>y.dataset.pwOrderName===f.dataset.pwOrderName)?.querySelector(".st-pw-drag-group")?.focus({preventScroll:!0}))})}}function Da(t,e,a=!1){const s=t.sortBy||"default",r=t.viewMode||"standard",n=[{id:"default",label:"默认排序"},{id:"recent",label:"最近使用"},{id:"duration",label:"聊天时长"},{id:"chats",label:"聊天档数"},{id:"fav",label:"收藏优先"},{id:"name",label:"名称 A-Z"}],i=`<details class="st-pw-action-menu st-pw-quiet-menu st-pw-inline-sort">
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
  `}function Fa({mode:t="inline",compact:e=!1,customGroups:a=[],filterMenu:s="",searchId:r,charSelectId:n,hostChars:i,currentCharName:l,settings:d,sameNameBuckets:u=[]}){const p=t==="inline",h=p?"st-pw-inline-create-btn":"st-pw-modal-create-btn",f=p?"st-pw-inline-upload-btn":"st-pw-modal-upload-btn",A=p?"st-pw-inline-add-group-btn":"st-pw-add-group-btn";d.sortBy,d.viewMode;const g=Array.isArray(u)?u.length:0,k=`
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
      <input type="text" id="${S(r)}" class="text_pole st-pw-sidebar-search st-pw-themed-search" placeholder="搜索人设、分组、世界书…" value="${S(o.searchQuery)}" autocomplete="off" />
      <button type="button" class="menu_button st-pw-mini-btn st-pw-toggle-multi-btn ${o.multiSelectMode?"is-active-mode":""}" title="开启多选模式，批量移入分组、绑卡、绑世界书、导出分享包或删除">
        ${o.multiSelectMode?`完成${o.multiSelectedIds.size>0?` (${o.multiSelectedIds.size})`:""}`:"多选"}
      </button>
      <details class="st-pw-action-menu">
        <summary class="menu_button st-pw-mini-btn st-pw-primary-btn" title="新建人设">+ 新建</summary>
        <div class="st-pw-action-menu-items">
          <button type="button" class="menu_button st-pw-mini-btn ${h}">空白人设</button>
          <button type="button" class="menu_button st-pw-mini-btn ${f}">用头像新建</button>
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
      <button type="button" class="menu_button st-pw-mini-btn st-pw-toggle-samename-btn ${d.autoGroupSameName?"is-active-mode":""}" title="开启后，名字相同的多个人设（≥2 个同名）将自动归为一组">
        <i class="fa-solid fa-user-group"></i> 同名成组${g>0?` (${g})`:""}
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
      <select id="${S(n)}" class="text_pole st-pw-flex-select" title="选一个角色卡，把多个人设绑到它下面自动归为一组">
        <option value="">+ 按角色绑一组人设…</option>
        ${l?`<option value="${S(l)}">当前角色：${q(l)}</option>`:""}
        ${i.filter(_=>_.name!==l).map(_=>`<option value="${S(_.name)}">${q(_.name)}</option>`).join("")}
      </select>
    </div>
    </div>

    ${Da(d,A)}
  `;if(!e)return k;const y=k.indexOf('<div class="st-pw-inline-left-top">'),$=document.createElement("template");$.innerHTML=k.slice(y);const v=_=>$.content.querySelector(_)?.outerHTML||"",b=_=>`<i class="fa-solid fa-${_}" aria-hidden="true"></i> `;return k.slice(0,y)+`<div class="st-pw-compact-search">
      ${b("magnifying-glass")}${v(".st-pw-sidebar-search")}
      ${he("新建菜单",v("."+h)+v("."+f),"+ 新建")}
    </div>
    <div class="st-pw-home-quick-actions">
      ${v(".st-pw-import-share-pack-btn")}
      ${v(".st-pw-toggle-multi-btn").replace(`>
        `,`>
        `+b("square-check"))}
      ${s}
      <div class="st-pw-organize-wrap">${he("整理人设",`
        <span class="st-pw-menu-section">分组整理</span>
        <button type="button" class="st-pw-toggle-samename-btn ${d.autoGroupSameName?"is-active-mode":""}" aria-pressed="${!!d.autoGroupSameName}">
          ${b("user-group")}<span>同名成组</span>${g?`<small>${g}</small>`:""}
        </button>
        <button type="button" class="st-pw-open-character-picker" ${i.length?"":"disabled"}>
          ${b("link")}<span>按角色绑一组人设</span>${b("chevron-right")}
        </button>
        <button type="button" class="st-pw-fold-all-btn">${b("arrows-up-down")}<span>全部收起</span></button>
        <button type="button" class="st-pw-open-reorder" ${a.length?"":"disabled"}>${b("sort")}<span>调整分组顺序</span></button>
        <span class="st-pw-menu-section">数据维护</span>
        <button type="button" class="st-pw-scan-history-btn st-pw-home-scan-btn" ${o.isScanningHistory?"disabled":""}>${b("chart-simple")}<span>扫描使用统计</span></button>
        <button type="button" class="st-pw-sync-cloud-avatars-btn">${b("rotate-right")}<span>刷新头像</span></button>
      `)}<span class="st-pw-scan-indicator" aria-hidden="true" hidden></span></div>
    </div>`}function Et({force:t=!1}={}){const e=document.querySelector("#stm_pw_wardrobe_modal");if(!e||e.classList.contains("st-pw-hidden")||!t&&document.activeElement&&e.contains(document.activeElement)&&(document.activeElement.tagName==="INPUT"||document.activeElement.tagName==="TEXTAREA"||document.activeElement.tagName==="SELECT")&&document.activeElement.type!=="checkbox")return;const a=Z(),s=at(),r=ze(),n=Kt(),i=At()?.name||"",{characterGroups:l,customGroups:d,ungroupedMembers:u,sameNameBuckets:p}=Qt(s),h=s.find(I=>I.isActive)||null,f=s.find(I=>I.avatarId===o.selectedAvatarId)||h||s[0]||null;if(f&&o.selectedAvatarId!==f.avatarId&&(o.selectedAvatarId=f.avatarId),o.activeFilter.startsWith("char:")&&!l.some(I=>I.id===o.activeFilter)&&(o.activeFilter="all"),o.activeFilter.startsWith("group:")&&!d.some(I=>I.id===o.activeFilter)&&(o.activeFilter="all"),o.activeFilter.startsWith("gparent:")){const I=o.activeFilter.slice(8);d.some(R=>rt(R.name).parent===I)||(o.activeFilter="all")}const A=o.searchQuery.trim().toLowerCase(),g=h?h.meta:null,k=g?g.extraWorldbooks.filter(I=>I.enabled&&I.name):[],y=g?g.traits.filter(I=>I.enabled&&String(I.content||"").trim()):[],$=e.classList.contains("stm-embedded-wardrobe"),v=$&&o.multiSelectMode,b=$?o.inlineOptions:null,_=b?.detail,E=$&&!v&&(o.wardrobeDetailPage||!!_),L=$&&!v&&!_&&o.wardrobeReorderParent!==null;if(_){const{avatarId:I,name:R,title:V,avatarUrl:G}=f??{};_.select(f?{avatarId:I,name:R,title:V,avatarUrl:G}:null)}const N=$?Da(a,"st-pw-add-group-btn",!0):"",c=$?`<div class="st-pw-active-banner">
    <span class="st-pw-active-dot" aria-hidden="true"></span>
    ${h?`<button type="button" class="st-pw-active-persona-link" data-avatar-id="${S(h.avatarId)}"
      title="打开当前 User 详情">${q(h.name)}</button>`:"<strong>无</strong>"}
    <span class="st-pw-active-label">当前生效</span>
    <button type="button" class="st-pw-preview-active-prompt-btn" aria-label="生效预览">预览 <i class="fa-solid fa-chevron-right" aria-hidden="true"></i></button>
  </div>
  ${h?.lorebook||k.length||y.length?`<div class="st-pw-active-extras">
    ${h?.lorebook?`<span>世界书：${q(h.lorebook)}</span>
      <button type="button" class="st-pw-act-popup-book" data-book="${S(h.lorebook)}">条目</button>
      <button type="button" class="st-pw-act-jump-book" data-book="${S(h.lorebook)}">跳转</button>`:""}
    ${k.length||y.length?`<span>附加书 ${k.length} · 随身设定 ${y.length}</span>`:""}
  </div>`:""}`:"",m=`
    <div class="st-pw-wardrobe-dialog" role="dialog" aria-modal="true">
      ${$?"":`<div class="st-pw-modal-header">
        <div class="st-pw-header-left">
          ${$?"":'<span class="st-pw-modal-title">人设管理</span>'}
          <span class="st-pw-header-meta">当前生效：<strong>${q(h?h.name:"无")}</strong></span>
          ${h?.lorebook?`
                <span class="st-pw-header-divider">·</span>
                <span class="st-pw-header-meta">世界书：<strong>${q(h.lorebook)}</strong></span>
                <button type="button" class="menu_button st-pw-mini-btn st-pw-act-popup-book" data-book="${S(h.lorebook)}">条目</button>
                <button type="button" class="menu_button st-pw-mini-btn st-pw-act-jump-book" data-book="${S(h.lorebook)}">跳转</button>
              `:""}
          ${k.length||y.length?`<span class="st-pw-header-divider">·</span><span class="st-pw-header-meta">附加书 ${k.length} · 随身设定 ${y.length}</span>`:""}
        </div>
        <div class="st-pw-modal-header-actions">
          <button type="button" class="menu_button st-pw-mini-btn st-pw-preview-active-prompt-btn">生效预览</button>
          ${$?"":'<button type="button" class="menu_button st-pw-mini-btn st-pw-refresh-host-btn" title="同步列表"><i class="fa-solid fa-rotate"></i></button>'}
          <button type="button" class="menu_button st-pw-mini-btn st-pw-close-wardrobe-btn" title="关闭"><i class="fa-solid fa-xmark"></i> 关闭</button>
        </div>
      </div>`}

      <div class="st-pw-workbench ${v?"st-pw-bulk-mode":""} ${E?"st-pw-show-detail":"st-pw-show-list"}${_?" st-pw-external-detail":""}"${o.desktopSidebarWidth?` style="--st-pw-sidebar-w:${o.desktopSidebarWidth}px"`:""}>
        <aside class="st-pw-sidebar" tabindex="-1" aria-label="人设列表">
          ${v?Ms():`${$?'<div class="st-pw-wardrobe-home-card">'+c:""}
          ${Fa({mode:"modal",compact:$,customGroups:d,filterMenu:$?Us(s,l,d,u):"",searchId:"st_pw_search_input",charSelectId:"st_pw_create_char_group_select",hostChars:n,currentCharName:i,settings:a,sameNameBuckets:p})}

          ${Oa(s,l,d,u,$)}
          ${$?`<div class="st-pw-scan-status" hidden>
            <div class="st-pw-scan-status-line"><i class="fa-solid fa-rotate-right" aria-hidden="true"></i>
              <span data-pw-scan-label role="status"></span><strong data-pw-scan-count></strong>
            </div><progress aria-label="扫描使用统计进度"></progress>
          </div></div>`:""}
          ${L?"":N}
          ${L||$?"":ja(a,n,i,r)}`}

          <!-- 分组树列表：同一角色下绑的多个 User 自动归在一组，自定义组也自动归在一组 -->
          <div class="st-pw-persona-list is-view-${S(v?"standard":a.viewMode||"standard")}" ${L?"hidden":""}>
            ${Va(s,f?.avatarId,l,d,u,A,$)}
          </div>
          ${L?js(d,o.wardrobeReorderParent):""}
          ${v?Ns(a,n,i,r):""}
        </aside>

        <div class="st-pw-column-resize" role="separator" aria-label="调整人设列表宽度" aria-orientation="vertical" tabindex="0"></div>
        <main class="st-pw-detail-pane">
          ${f?_?"<div data-st-pw-inline-detail></div>":Ds(f,r,n,i,a,!!b?.openAvatarRotation,$):'<div class="st-pw-empty-state">未选择 User</div>'}
        </main>
      </div>
    </div>
  `;if(e.childElementCount>0&&m===o.lastModalRenderedHtml)return;const w=e.querySelector(".st-pw-persona-list"),C=e.querySelector(".st-pw-detail-pane"),P=w?.clientHeight?w.scrollTop:o.savedModalListScrollTop,M=e.querySelector(".st-pw-reorder-rows")?.scrollTop||0,U=C?C.scrollTop:o.savedModalDetailScrollTop;o.lastModalRenderedHtml=m,e.wardrobePopoverCleanup?.(),e.wardrobeCharacterPickerCleanup?.(),e.innerHTML=m,_&&e.querySelector("[data-st-pw-inline-detail]")?.append(_.element),Dt(e),sa(e,f,s),Os(e),He(e),Fs(e),f&&b?.openAvatarRotation&&e.querySelectorAll(".st-pw-avatar-rotation-btn").forEach(I=>I.addEventListener("click",()=>{const R=I.closest("details");R&&(R.open=!1),b.openAvatarRotation(f.avatarId)}));const W=e.querySelector(".st-pw-persona-list"),J=e.querySelector(".st-pw-detail-pane"),O=e.querySelector(".st-pw-reorder-rows");O&&(O.scrollTop=M),W&&(W.clientHeight&&(W.scrollTop=P),W.addEventListener("scroll",()=>{o.savedModalListScrollTop=W.scrollTop},{passive:!0})),J&&(J.scrollTop=U,J.addEventListener("scroll",()=>{o.savedModalDetailScrollTop=J.scrollTop},{passive:!0}))}function Wa(t,e,a){return`
    <div class="st-pw-batch-box">
      <div class="st-pw-batch-head">
        <span>勾选要归入「<strong>${q(e)}</strong>」的 User：</span>
        <button type="button" class="st-pw-link-btn st-pw-close-batch">完成</button>
      </div>
      <div class="st-pw-batch-list">
        ${a.map(s=>{const r=t==="character"?s.meta.boundCharacters.some(n=>n.toLowerCase()===e.toLowerCase()):Ue(s.meta,e);return`
              <label class="st-pw-batch-item">
                <input type="checkbox" class="st-pw-batch-check" data-target-type="${S(t)}" data-target-name="${S(e)}" data-avatar-id="${S(s.avatarId)}" ${r?"checked":""} />
                <span>${q(s.name)}</span>
              </label>
            `}).join("")}
      </div>
    </div>
  `}function ea(t,e,a=!1){const s=ot(t?.meta),r=(e.groups||[]).filter(n=>!s.includes(n));return`
    <div class="st-pw-char-chips-row st-pw-group-chips-row">
      ${s.length===0?a?"":'<span class="st-pw-muted" style="font-size:0.82rem;">未加入自定义分组</span>':s.map(n=>`
                  <span class="st-pw-char-chip st-pw-group-chip">
                    <span class="st-pw-group-chip-jump" data-group="${S(n)}" title="点击在左侧筛选该分组下的所有 User"><i class="fa-solid fa-folder" style="opacity:0.75;margin-right:3px;"></i>${q(n)}</span>
                    <button type="button" class="st-pw-chip-remove st-pw-group-chip-remove" data-group="${S(n)}" title="从分组「${S(n)}」移出">×</button>
                  </span>
                `).join("")}
      ${a?`<button type="button" class="st-pw-persona-add st-pw-pick-detail-group" aria-label="添加分组">+ 分组</button>
        <template class="st-pw-detail-group-options">
          ${r.map(n=>`<option value="add:${S(n)}">${q(n)}</option>`).join("")}
          <option value="__new__">新建自定义分组</option>
          ${s.length>=2?'<option value="__clear_all__">清空所属分组</option>':""}
        </template>`:`<select id="st_pw_detail_group" class="text_pole st-pw-char-add-select" title="将此 User 加入自定义分组（支持同时属于多个分组）">
        <option value="">+ 加入自定义分组…</option>
        ${r.map(n=>`<option value="add:${S(n)}">加入分组：${q(n)}</option>`).join("")}
        <option value="__new__">+ 新建自定义分组…</option>
        ${s.length>=2?`<option value="__clear_all__">— 清空所属分组 (${s.length}) —</option>`:""}
      </select>`}
    </div>
  `}function Lt({mode:t="create_group",targetName:e="",presetParent:a="",preselectedIds:s=[],draftParent:r=void 0,draftCustomParent:n="",draftGroupName:i=void 0,onSaved:l=null}={}){const d=Z(),u=lt(at(),d.sortBy||"default"),p=String(e||"").trim(),h=String(a||"").split("/")[0].trim(),f=t==="create_group",A=t==="edit_group",g=t==="edit_group_meta",k=t==="edit_character",y=f||A||g,$=rt(p),v=bs(d).filter(x=>f?!0:$.isSubgroup||x!==p);h&&!v.includes(h)&&v.unshift(h),$.isSubgroup&&$.parent&&!v.includes($.parent)&&v.unshift($.parent);const b=r!==void 0?String(r):f?h:$.isSubgroup?$.parent:"",_=String(n||""),E=i!==void 0?String(i):f?"":$.isSubgroup?$.child:$.fullName,L=Ae(u),N=new Set(s.filter(Boolean));if((A||g)&&p){const x=($.isSubgroup?$.child:$.fullName).toLowerCase();for(const j of u)(Ue(j.meta,p)||d.autoGroupSameName&&Ze(j.name).toLowerCase()===x)&&N.add(j.avatarId)}else if(k&&p){const x=p.toLowerCase();for(const j of u)j.meta.boundCharacters.some(X=>X.toLowerCase()===x)&&N.add(j.avatarId)}const c=new Set(N);let m="",w="all",C="",P=[],M=document.querySelector("#st_pw_group_member_modal");M||(M=document.createElement("div"),M.id="st_pw_group_member_modal",M.className="st-pw-modal-backdrop st-pw-group-picker-backdrop",document.body.appendChild(M)),aa(M),Bt(M),M.classList.remove("st-pw-hidden");const U=f?"新建分组并选择成员":g?`编辑分组「${p}」`:k?`管理角色「${p}」绑定的 User`:`编辑分组「${p}」与成员`,W=u.filter(x=>ot(x.meta).length===0).length,J=u.filter(x=>x.meta.favorite).length,O=b==="__custom_parent__",I=!f&&$.isSubgroup?`上级大类：无（移出「${q($.parent)}」，恢复为一级分组）`:"上级大类：无（作为一级独立分组）";M.innerHTML=`
    <div class="st-pw-group-picker-dialog ${g?"st-pw-gp-meta-only-dialog":""}" role="dialog" aria-modal="true" aria-label="${S(U)}">
      <div class="st-pw-modal-header">
        <div class="st-pw-header-left">
          <span class="st-pw-modal-title">${q(U)}</span>
        </div>
        <div class="st-pw-modal-header-actions">
          <button type="button" class="menu_button st-pw-mini-btn st-pw-gp-close-btn" title="关闭"><i class="fa-solid fa-xmark"></i> 关闭</button>
        </div>
      </div>

      <div class="st-pw-gp-controls">
        ${y?`
              <div class="st-pw-gp-name-wrap">
                <div class="st-pw-gp-field-head">
                  <span class="st-pw-gp-field-label">所属上级大类</span>
                  <button type="button" class="st-pw-link-btn st-pw-gp-quick-new-parent" title="创建一个新的上级大类文件夹并将当前分组放进去">+ 新建大类</button>
                </div>
                <div class="st-pw-gp-parent-row">
                  <select id="st_pw_gp_parent_select" class="text_pole st-pw-gp-parent-select" title="选择已有上级大类、新建上级大类，或设为一级独立分组">
                    <option value="" ${b?"":"selected"}>${I}</option>
                    ${v.map(x=>`<option value="${S(x)}" ${b===x?"selected":""}>📁 归入大类：${q(x)}</option>`).join("")}
                    <option value="__custom_parent__" ${O?"selected":""}>+ 新建上级大类…</option>
                  </select>
                  <input type="text" id="st_pw_gp_custom_parent" class="text_pole st-pw-gp-custom-parent ${O?"":"st-pw-hidden"}" placeholder="输入新大类名称（如：古风）…" value="${S(_)}" autocomplete="off" />
                </div>
                <div class="st-pw-gp-field-head">
                  <span class="st-pw-gp-field-label">分组名称</span>
                  <span class="st-pw-gp-path-preview"></span>
                </div>
                <input type="text" id="st_pw_gp_group_name" class="text_pole st-pw-gp-name-input" placeholder="${b&&!O?`在「${S(b)}」下输入子分组名称…`:"输入组名（也可直接写 大类/子组，如：古风/仙侠）…"}" value="${S(E)}" autocomplete="off" />
                <div class="st-pw-gp-name-err st-pw-hidden">请先填写分组名称</div>
                ${!g&&L.length>0?`
                      <div class="st-pw-gp-samename-bar">
                        <div class="st-pw-gp-samename-head">
                          <span><i class="fa-solid fa-user-group"></i> 发现同名 User（点名字一键填组名并勾选全部同名成员）：</span>
                          <button type="button" class="st-pw-link-btn st-pw-gp-auto-all-samename" title="将所有 ≥2 个同名的 User 直接按名字各自创建并保存为分组">一键全部按同名建组 (${L.length}组)</button>
                        </div>
                        <div class="st-pw-gp-samename-chips">
                          ${L.map(x=>`
                                <button type="button" class="st-pw-filter-pill st-pw-gp-samename-chip" data-samename="${S(x.name)}" title="填入组名「${S(x.name)}」并自动勾选这 ${x.members.length} 个同名 User">
                                  ${q(x.name)} (${x.members.length})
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
                  <input type="text" id="st_pw_gp_search" class="text_pole st-pw-gp-search-input st-pw-themed-search" placeholder="搜索 User 名称、分组、标签、世界书或角色…" autocomplete="off" />
                  <button type="button" class="st-pw-gp-search-clear st-pw-hidden" title="清空搜索">×</button>
                </div>
              </div>

              <div class="st-pw-gp-toolbar-row">
                <div class="st-pw-group-tabs st-pw-gp-tabs">
                  <button type="button" class="st-pw-filter-pill active" data-gp-tab="all">全部 (${u.length})</button>
                  <button type="button" class="st-pw-filter-pill" data-gp-tab="checked">已选 (<span class="st-pw-gp-tab-checked-num">${c.size}</span>)</button>
                  <button type="button" class="st-pw-filter-pill" data-gp-tab="ungrouped">未分组 (${W})</button>
                  ${J>0?`<button type="button" class="st-pw-filter-pill" data-gp-tab="fav">收藏 (${J})</button>`:""}
                </div>
                <div class="st-pw-gp-batch-btns">
                  <button type="button" class="menu_button st-pw-mini-btn st-pw-gp-select-visible">全选当前</button>
                  <button type="button" class="menu_button st-pw-mini-btn st-pw-gp-clear-visible">取消当前</button>
                </div>
              </div>

              <div class="st-pw-gp-subhint">
                ${k?"默认多选：点击整行即可勾选/取消绑定到此角色（支持 Shift 连选）":"默认多选：点击整行即可勾选，同一个 User 可同时放进多个分组（不会从原分组移出）"}
              </div>
            `}
      </div>

      ${g?"":'<div class="st-pw-gp-list"></div>'}

      <div class="st-pw-gp-footer">
        ${g?`
              <button type="button" class="st-pw-link-btn st-pw-gp-switch-members" title="展开成员列表，顺便批量勾选或移出组内 User">
                <i class="fa-solid fa-user-plus"></i> 顺便增减组内 User (${c.size})
              </button>
            `:`<span class="st-pw-gp-selected-summary">当前已勾选 <strong class="st-pw-gp-count-num">${c.size}</strong> 个 User</span>`}
        <div class="st-pw-gp-footer-btns">
          <button type="button" class="menu_button st-pw-gp-cancel-btn">取消</button>
          <button type="button" class="menu_button st-pw-primary-btn st-pw-gp-confirm-btn"></button>
        </div>
      </div>
    </div>
  `;const R=M.querySelector(".st-pw-gp-list"),V=M.querySelector("#st_pw_gp_parent_select"),G=M.querySelector("#st_pw_gp_custom_parent"),vt=M.querySelector(".st-pw-gp-quick-new-parent"),dt=M.querySelector(".st-pw-gp-path-preview"),et=M.querySelector("#st_pw_gp_group_name"),T=M.querySelector(".st-pw-gp-name-err"),H=M.querySelector("#st_pw_gp_search"),Y=M.querySelector(".st-pw-gp-search-clear"),z=M.querySelector(".st-pw-gp-confirm-btn");function st(){if(!dt)return;let x="";V&&(V.value==="__custom_parent__"?x=String(G?.value||"").replaceAll("/","·").trim():x=String(V.value||"").trim());const j=String(et?.value||"").trim();if(V?.value==="__custom_parent__"&&!x){dt.textContent=`待输入新大类名称 ▸ 📂 ${j.replaceAll("/","·")||"子分组"}`;return}if(x){dt.textContent=`保存后：📁 ${x} / 📂 ${j.replaceAll("/","·")||"子分组"}`;return}if(j.includes("/")){const X=rt(j);if(X.isSubgroup){dt.textContent=`保存后：📁 ${X.parent} / 📂 ${X.child}`;return}}dt.textContent=`保存后：📁 ${j||"未命名"}（一级分组）`}V?.addEventListener("change",()=>{const x=V.value==="__custom_parent__";G?.classList.toggle("st-pw-hidden",!x),G?.classList.remove("st-pw-input-invalid"),T?.classList.add("st-pw-hidden"),st(),x?G?.focus():et&&(et.placeholder=V.value?`在「${V.value}」下输入子分组名称…`:"输入组名（也可直接写 大类/子组，如：古风/仙侠）…",et.focus())}),vt?.addEventListener("click",()=>{V&&(V.value="__custom_parent__",G?.classList.remove("st-pw-hidden"),G?.classList.remove("st-pw-input-invalid"),st(),G?.focus())}),G?.addEventListener("input",()=>{G.classList.remove("st-pw-input-invalid"),T?.classList.add("st-pw-hidden"),st()}),G?.addEventListener("keydown",x=>{x.key==="Enter"&&(x.preventDefault(),et&&!et.value.trim()?et.focus():z?.click())}),M.querySelectorAll(".st-pw-gp-samename-chip[data-samename]").forEach(x=>{x.addEventListener("click",()=>{const j=x.getAttribute("data-samename")||"";if(!j)return;const X=L.find(bt=>bt.keyLower===j.toLowerCase());if(et&&(et.value=j,et.classList.remove("st-pw-input-invalid"),T?.classList.add("st-pw-hidden"),st()),X){c.clear();for(const bt of X.members)c.add(bt.avatarId);ut()}})}),M.querySelector(".st-pw-gp-auto-all-samename")?.addEventListener("click",()=>{d.autoGroupSameName=!0;const{groupCount:x,memberCount:j}=ks(u),X=document.querySelector("#st_pw_auto_group_samename");X&&(X.checked=!0),Mt(),B(),x>0&&globalThis.toastr?.success?.(`已按同名自动创建/归并 ${x} 个分组（共整理 ${j} 个同名 User）`)}),M.querySelector(".st-pw-gp-switch-members")?.addEventListener("click",()=>{Lt({mode:"edit_group",targetName:p,draftParent:V?V.value:"",draftCustomParent:G?G.value:"",draftGroupName:et?et.value:E,onSaved:l})});function ct(){if(V?.value==="__custom_parent__"&&!String(G?.value||"").replaceAll("/","·").trim())return T&&(T.textContent="请先输入新上级大类名称（若不需要大类，可将下拉框切回「无」）",T.classList.remove("st-pw-hidden")),G?.classList.add("st-pw-input-invalid"),G?.focus(),globalThis.toastr?.warning?.("请先输入新上级大类名称"),null;const x=String(et?.value||"").trim();if(!x)return T&&(T.textContent="请先填写分组名称",T.classList.remove("st-pw-hidden")),et?.classList.add("st-pw-input-invalid"),et?.focus(),globalThis.toastr?.warning?.("请先输入分组名称"),null;let j="";V&&(V.value==="__custom_parent__"?j=String(G?.value||"").replaceAll("/","·").trim():j=String(V.value||"").trim());const X=j?`${j}/${x.replaceAll("/","·").trim()}`:x;return xt(X)||null}function it(){const x=m.trim().toLowerCase();return u.filter(j=>w==="checked"&&!c.has(j.avatarId)||w==="ungrouped"&&ot(j.meta).length>0||w==="fav"&&!j.meta.favorite?!1:ht(j,x))}function gt(){const x=c.size;M.querySelectorAll(".st-pw-gp-count-num, .st-pw-gp-tab-checked-num").forEach(j=>{j.textContent=String(x)}),M.querySelectorAll("[data-gp-tab]").forEach(j=>{j.classList.toggle("active",j.getAttribute("data-gp-tab")===w)}),z&&(f?z.innerHTML=x>0?`<i class="fa-solid fa-check"></i> 创建并加入 (${x})`:'<i class="fa-solid fa-folder-plus"></i> 创建空分组':g?z.innerHTML='<i class="fa-solid fa-check"></i> 保存修改':A?z.innerHTML=`<i class="fa-solid fa-check"></i> 保存修改 (${x})`:z.innerHTML=`<i class="fa-solid fa-check"></i> 保存成员 (${x})`)}function ut(){if(gt(),!R)return;const x=it();if(P=x.map(j=>j.avatarId),x.length===0){R.innerHTML=`<div class="st-pw-empty-state">${m.trim()?"没有匹配当前搜索词的 User，试试换个关键词":w==="checked"?"暂未勾选任何 User，切回「全部」点击任意行即可多选":"当前筛选下暂无 User"}</div>`;return}R.innerHTML=x.map(j=>{const X=c.has(j.avatarId),bt=Ot(j.avatarId),wt=ot(j.meta),_t=A&&p?wt.filter(ve=>ve!==p):wt,Nt=_t.slice(0,2),Ut=_t.length-Nt.length,ae=Nt.map(ve=>`<span class="st-pw-tiny-tag">${A?`也在:${q(ve)}`:q(ve)}</span>`).join("")+(Ut>0?`<span class="st-pw-tiny-tag" title="${S(_t.join(" / "))}">+${Ut}组</span>`:""),zt=j.meta.boundCharacters?.length||0,ge=[];return ge.push(j.lorebook?`<span class="st-pw-item-book">${q(j.lorebook)}</span>`:'<span class="st-pw-muted">未绑书</span>'),zt>0&&ge.push(`<span>· 绑${zt}卡${zt===1?`(${q(j.meta.boundCharacters[0])})`:""}</span>`),j.meta.tags?.length&&ge.push(`<span class="st-pw-muted">· #${q(j.meta.tags.slice(0,2).join(" #"))}</span>`),`
          <div class="st-pw-gp-item ${X?"is-checked":""}" data-avatar-id="${S(j.avatarId)}">
            <input type="checkbox" class="st-pw-gp-check" data-avatar-id="${S(j.avatarId)}" ${X?"checked":""} aria-label="勾选 ${S(j.name)}" />
            <img class="st-pw-item-avatar st-pw-gp-avatar b-loaded loaded" src="${S(j.avatarUrl)}" data-real-src="${S(j.avatarUrl)}" data-no-lazy="1" data-loaded="true" data-avatar-id="${S(j.avatarId)}" data-fallback-src="${S(bt)}" decoding="async" alt="" />
            <div class="st-pw-item-main">
              <div class="st-pw-item-title-line">
                <span class="st-pw-item-name">${q(j.name)}</span>
                ${j.isActive?'<span class="st-pw-tiny-tag">当前</span>':""}
                ${ae}
              </div>
              <div class="st-pw-item-sub-line">
                ${ge.join(" ")}
              </div>
            </div>
          </div>
        `}).join(""),Dt(R)}function ee(x,j,X=!1){if(!x||!R)return;const bt=typeof j=="boolean"?j:!c.has(x);if(X&&C&&C!==x){const wt=P.indexOf(C),_t=P.indexOf(x);if(wt!==-1&&_t!==-1){const[Nt,Ut]=wt<_t?[wt,_t]:[_t,wt];for(let ae=Nt;ae<=Ut;ae++){const zt=P[ae];bt?c.add(zt):c.delete(zt)}}else bt?c.add(x):c.delete(x)}else bt?c.add(x):c.delete(x);if(C=x,w==="checked"&&!bt){const wt=R.scrollTop;ut(),R.scrollTop=wt;return}R.querySelectorAll(".st-pw-gp-item").forEach(wt=>{const _t=wt.getAttribute("data-avatar-id"),Nt=c.has(_t);wt.classList.toggle("is-checked",Nt);const Ut=wt.querySelector(".st-pw-gp-check");Ut&&Ut.checked!==Nt&&(Ut.checked=Nt)}),gt()}const Mt=()=>{M.classList.add("st-pw-hidden")};M.querySelector(".st-pw-gp-close-btn")?.addEventListener("click",Mt),M.querySelector(".st-pw-gp-cancel-btn")?.addEventListener("click",Mt),et?.addEventListener("input",()=>{T?.classList.add("st-pw-hidden"),et.classList.remove("st-pw-input-invalid"),st()}),et?.addEventListener("keydown",x=>{x.key==="Enter"&&(x.preventDefault(),f&&c.size===0&&H?H.focus():z?.click())});let xe=!1;H?.addEventListener("compositionstart",()=>{xe=!0}),H?.addEventListener("compositionend",x=>{xe=!1,m=x.target.value||"",Y?.classList.toggle("st-pw-hidden",!m),R&&(R.scrollTop=0),ut()}),H?.addEventListener("input",x=>{m=x.target.value||"",Y?.classList.toggle("st-pw-hidden",!m),!xe&&(R&&(R.scrollTop=0),ut())}),Y?.addEventListener("click",()=>{m="",H&&(H.value="",H.focus()),Y.classList.add("st-pw-hidden"),R&&(R.scrollTop=0),ut()}),M.querySelectorAll("[data-gp-tab]").forEach(x=>{x.addEventListener("click",()=>{const j=x.getAttribute("data-gp-tab")||"all";w!==j&&(w=j,R&&(R.scrollTop=0),ut())})}),M.querySelector(".st-pw-gp-select-visible")?.addEventListener("click",()=>{if(R){for(const x of P)c.add(x);R.querySelectorAll(".st-pw-gp-item").forEach(x=>{x.classList.add("is-checked");const j=x.querySelector(".st-pw-gp-check");j&&(j.checked=!0)}),gt()}}),M.querySelector(".st-pw-gp-clear-visible")?.addEventListener("click",()=>{if(R){for(const x of P)c.delete(x);if(w==="checked"){ut();return}R.querySelectorAll(".st-pw-gp-item").forEach(x=>{x.classList.remove("is-checked");const j=x.querySelector(".st-pw-gp-check");j&&(j.checked=!1)}),gt()}}),R?.addEventListener("click",x=>{const j=x.target.closest(".st-pw-gp-item");if(!j)return;const X=j.getAttribute("data-avatar-id");X&&(x.target.classList.contains("st-pw-gp-check")?ee(X,x.target.checked,!!x.shiftKey):(x.preventDefault(),ee(X,!c.has(X),!!x.shiftKey)))}),z?.addEventListener("click",async()=>{if(f){const x=ct();if(!x)return;d.groups.includes(x)||d.groups.push(x);for(const X of c)Vt(nt(X),x);const j=rt(x);if(Array.isArray(d.excludedAutoSameNames)){const X=new Set([x.toLowerCase(),(j.child||j.fullName).toLowerCase()]);d.excludedAutoSameNames=d.excludedAutoSameNames.filter(bt=>!X.has(String(bt||"").trim().toLowerCase()))}o.batchAssignTarget=null,j.isSubgroup&&o.collapsedSections.delete(`gparent:${j.parent}`),o.collapsedSections.delete(`group:${x}`),$t(),F(),D(),Mt(),B(),l?.(x,[...c]),globalThis.toastr?.success?.(c.size>0?`已创建分组「${x}」并加入 ${c.size} 个 User`:`已创建分组「${x}」`);return}if(g&&p){const x=ct();if(!x)return;if(x===p){Mt();return}Ne(new Map([[p,x]]));const j=rt(x);o.batchAssignTarget=null,$t(),F(),D(),Mt(),B(),l?.(x,[...c]),globalThis.toastr?.success?.(!$.isSubgroup&&j.isSubgroup?`已将「${p}」归入大类「${j.parent}」`:$.isSubgroup&&!j.isSubgroup?`已将「${x}」移出大类，恢复为一级分组`:`已更新分组为「${x}」`);return}if(A&&p){const x=ct();if(!x)return;x!==p?Ne(new Map([[p,x]])):d.groups.includes(x)||d.groups.push(x);for(const X of u){const bt=nt(X.avatarId),wt=N.has(X.avatarId);c.has(X.avatarId)?Vt(bt,x):(x===p||wt)&&ne(bt,x)}const j=rt(x);o.batchAssignTarget=null,j.isSubgroup&&o.collapsedSections.delete(`gparent:${j.parent}`),o.collapsedSections.delete(`group:${x}`),$t(),F(),D(),Mt(),B(),l?.(x,[...c]),globalThis.toastr?.success?.(`已保存分组「${x}」（共 ${c.size} 人）`);return}if(k&&p){z.disabled=!0;for(const x of u){const j=N.has(x.avatarId),X=c.has(x.avatarId);!j&&X?await Tt(x.avatarId,p,{skipRefresh:!0}):j&&!X&&await Zt(x.avatarId,p,{skipRefresh:!0})}o.batchAssignTarget=null,o.collapsedSections.delete(`char:${p}`),$t(),F(),D(),Mt(),B(),l?.(p,[...c]),globalThis.toastr?.success?.(`已更新角色「${p}」绑定的 User（共 ${c.size} 人）`)}}),st(),ut(),requestAnimationFrame(()=>{O&&G?G.focus({preventScroll:!0}):(f||g)&&et?et.focus({preventScroll:!0}):H&&H.focus({preventScroll:!0})})}function Rs(t){const e=String(t||"").trim();if(!e)return;const a=at(),{customGroups:s}=Qt(a),r=new Map;for(const y of s){const $=rt(y.name);$.isSubgroup&&r.set($.parent,(r.get($.parent)||0)+1)}const n=s.filter(y=>{const $=rt(y.name);return $.isSubgroup&&$.parent===e}),i=s.filter(y=>!rt(y.name).isSubgroup&&y.name!==e&&!(r.get(y.name)>0)),l=[...n.map(y=>({fullName:y.name,displayName:rt(y.name).child,memberCount:y.members.length,wasChild:!0})),...i.map(y=>({fullName:y.name,displayName:y.name,memberCount:y.members.length,wasChild:!1}))],d=new Set(n.map(y=>y.name));let u=document.querySelector("#st_pw_group_member_modal");u||(u=document.createElement("div"),u.id="st_pw_group_member_modal",u.className="st-pw-modal-backdrop st-pw-group-picker-backdrop",document.body.appendChild(u)),Bt(u),u.classList.remove("st-pw-hidden");const p=`编辑大类文件夹「${e}」`;u.innerHTML=`
    <div class="st-pw-group-picker-dialog" role="dialog" aria-modal="true" aria-label="${S(p)}">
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
          <input type="text" id="st_pw_parent_edit_name" class="text_pole st-pw-gp-name-input" value="${S(e)}" placeholder="输入大类名称…" autocomplete="off" />
          <div class="st-pw-gp-name-err st-pw-hidden">请先填写大类名称</div>
        </div>
        <div class="st-pw-gp-subhint">
          勾选下方已有独立分组可一键并入此大类；取消勾选现有子分组可将其移回一级独立分组。
        </div>
      </div>

      <div class="st-pw-gp-list">
        ${l.length===0?'<div class="st-pw-empty-state">暂无可调整的子分组或独立分组</div>':l.map(y=>{const $=d.has(y.fullName);return`
                    <div class="st-pw-gp-item ${$?"is-checked":""}" data-folder-name="${S(y.fullName)}">
                      <input type="checkbox" class="st-pw-gp-check" data-folder-name="${S(y.fullName)}" ${$?"checked":""} />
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
  `;const h=()=>u.classList.add("st-pw-hidden");u.querySelector(".st-pw-gp-close-btn")?.addEventListener("click",h),u.querySelector(".st-pw-gp-cancel-btn")?.addEventListener("click",h);const f=u.querySelector("#st_pw_parent_edit_name"),A=u.querySelector(".st-pw-gp-name-err"),g=u.querySelector(".st-pw-gp-list"),k=u.querySelector(".st-pw-gp-count-num");f?.addEventListener("input",()=>{f.classList.remove("st-pw-input-invalid"),A?.classList.add("st-pw-hidden")}),g?.addEventListener("click",y=>{const $=y.target.closest(".st-pw-gp-item");if(!$)return;const v=$.getAttribute("data-folder-name");if(!v)return;const b=y.target.classList.contains("st-pw-gp-check")?y.target.checked:!d.has(v);y.target.classList.contains("st-pw-gp-check")||y.preventDefault(),b?d.add(v):d.delete(v),$.classList.toggle("is-checked",b);const _=$.querySelector(".st-pw-gp-check");_&&(_.checked=b),k&&(k.textContent=String(d.size))}),u.querySelector(".st-pw-gp-confirm-btn")?.addEventListener("click",()=>{const y=String(f?.value||"").replaceAll("/","·").trim();if(!y){A?.classList.remove("st-pw-hidden"),f?.classList.add("st-pw-input-invalid"),f?.focus(),globalThis.toastr?.warning?.("请填写大类名称");return}const $=new Map;if(y!==e){const v=Z();((v.groups||[]).includes(e)||Object.values(v.profiles||{}).some(b=>ot(b).includes(e)))&&$.set(e,y)}for(const v of l){const b=d.has(v.fullName);if(v.wasChild){const _=b?`${y}/${v.displayName}`:v.displayName;_!==v.fullName&&$.set(v.fullName,_)}else b&&$.set(v.fullName,`${y}/${v.displayName}`)}$.size>0&&Ne($),o.activeFilter===`gparent:${e}`&&(o.activeFilter=d.size>0?`gparent:${y}`:"all"),o.collapsedSections.delete(`gparent:${y}`),$t(),F(),D(),h(),B(),globalThis.toastr?.success?.(`已保存大类「${y}」（共 ${d.size} 个子分组）`)}),requestAnimationFrame(()=>{f?.focus({preventScroll:!0})})}function Pt(t,e,a="",s=jt(t)){return`
    <button type="button" class="st-pw-right-block-toggle" data-block-id="${S(t)}" aria-expanded="${!s}" title="点击折叠或展开此栏">
      <i class="fa-solid fa-chevron-${s?"right":"down"} st-pw-folder-arrow"></i>
      <span class="st-pw-block-title">${q(e)}</span>
      ${s&&a?`<span class="st-pw-block-summary-pill">${q(a)}</span>`:""}
    </button>
  `}function Ha(t,e,a="",s=!1){const r=Array.isArray(t?.meta?.boundCharacters)?t.meta.boundCharacters:[],n=String(a||"").toLowerCase(),i=[...r].sort((h,f)=>{const A=n&&h.toLowerCase()===n,g=n&&f.toLowerCase()===n;return A!==g?A?-1:1:0}),l=i.length,d=o.expandedBoundCharsForAvatar.has(t.avatarId),u=l>Pe&&!d,p=u?i.slice(0,Pe):i;return`
    <div class="st-pw-char-chips-row">
      ${l===0?'<span class="st-pw-muted" style="font-size:0.82rem;">未绑定角色</span>':p.map(h=>`
                  <span class="st-pw-char-chip">
                    <span class="st-pw-char-chip-jump" data-char="${S(h)}" title="点击在左侧筛选该角色组下的所有 User">${q(h)}</span>
                    <button type="button" class="st-pw-chip-remove" data-char="${S(h)}" title="移出该角色组">×</button>
                  </span>
                `).join("")}
      ${l>Pe?`
            <button type="button" class="menu_button st-pw-mini-btn st-pw-toggle-all-bound-chars" data-avatar-id="${S(t.avatarId)}">
              ${u?`展开全部 ${l} 个 ▾`:`收起 (${l}) ▴`}
            </button>
          `:""}
      ${l>=2?`
            <button type="button" class="menu_button st-pw-mini-btn st-pw-clear-persona-chars-btn" data-avatar-id="${S(t.avatarId)}" title="一键清空此 User 绑定的全部角色卡">
              清空绑定 (${l})
            </button>
          `:""}
      ${s?`<button type="button" class="st-pw-pick-detail-character st-pw-picker-trigger" aria-label="选择角色卡加入该角色组"><span>+ 选择角色卡加入该角色组</span><i class="fa-solid fa-chevron-down" aria-hidden="true"></i></button>
        <template class="st-pw-detail-character-options">
          ${e.map(h=>`<option value="${S(h.name)}">${q(h.name)}</option>`).join("")}
          <option value="__custom__">手动输入角色名…</option>
        </template>`:`<select id="st_pw_bind_char_select" class="text_pole st-pw-char-add-select">
        <option value="">+ 选择角色卡加入该角色组…</option>
        ${e.map(h=>`<option value="${S(h.name)}">${q(h.name)}</option>`).join("")}
        <option value="__custom__">手动输入角色名…</option>
      </select>`}
    </div>
  `}function Ba(t,e=jt("right:stats"),a=!1){const s=kt(t.avatarId),r=`${s.charCount}角 · ${s.chatCount}档 · ${je(s.durationMs)}`;return`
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
                <strong class="st-pw-stat-val">${q(Oe(s.durationMs))}</strong>
              </div>
            </div>

            ${!a&&o.showStatsDetail&&s.byCharacter.length>0?`
                  <div class="st-pw-compact-rows">
                    ${s.byCharacter.map(n=>`
                          <div class="st-pw-compact-row">
                            <span class="st-pw-row-main-text"><strong>${q(n.charName)}</strong></span>
                            <span class="st-pw-muted" style="font-size:0.8rem;">${n.chatCount} 个档 · ${n.userMsgs+n.aiMsgs} 条消息 · ${q(Oe(n.durationMs))}</span>
                          </div>
                        `).join("")}
                  </div>
                `:""}
          `}
    </div>
  `}function za(t,e=jt("right:presets")){const a=t.meta,s=Array.isArray(a.presets)?a.presets:[];return`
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
                ${s.map(r=>{const n=a.activePresetId===r.id,i=Array.isArray(r.extraWorldbooks)?r.extraWorldbooks.filter(p=>p.enabled).length:0,l=Array.isArray(r.traits)?r.traits.filter(p=>p.enabled).length:0,d=r.primaryEntryStates&&typeof r.primaryEntryStates=="object"?Object.values(r.primaryEntryStates).filter(p=>p&&!p.disable).length:null,u=[r.lorebook?`${r.lorebook}${d!==null?`(${d}条开)`:""}`:"无主书"];return i&&u.push(`+${i}书`),l&&u.push(`${l}设定`),u.push(`${String(r.description||"").length}字`),`
                      <div class="st-pw-compact-row ${n?"is-active-preset":""}" data-preset-id="${S(r.id)}">
                        <span class="st-pw-mode-tag ${n?"is-constant":"is-keyword"} st-pw-apply-preset-btn" data-preset-id="${S(r.id)}" title="点击切换到此状态快照">
                          <span class="st-pw-dot"></span>${n?"当前快照":"快照"}
                        </span>
                        <span class="st-pw-row-main-text st-pw-apply-preset-btn" data-preset-id="${S(r.id)}" title="点击切换到此状态快照">
                          <strong>${q(r.name)}</strong>
                          <small class="st-pw-muted"> · ${q(u.join(" · "))}</small>
                        </span>
                        <button type="button" class="menu_button st-pw-mini-btn st-pw-apply-preset-btn" data-preset-id="${S(r.id)}" title="一键恢复此快照的描述、世界书条目开关与随身设定">
                          切换
                        </button>
                        <button type="button" class="menu_button st-pw-mini-btn st-pw-overwrite-preset-btn" data-preset-id="${S(r.id)}" title="用当前最新状态覆盖更新此快照">
                          更新
                        </button>
                        <button type="button" class="menu_button st-pw-mini-btn st-pw-preset-to-variant-btn" data-preset-id="${S(r.id)}" title="将此快照直接派生为一个新的独立 User 人设">
                          派生User
                        </button>
                        <button type="button" class="st-pw-icon-btn st-pw-delete-preset-btn" data-preset-id="${S(r.id)}" title="删除此快照">
                          <i class="fa-solid fa-xmark"></i>
                        </button>
                      </div>
                    `}).join("")}
              </div>
            `}
    </div>
  `}function Ga(t){return(t||[]).map(e=>`<span class="st-pw-persona-tag-chip">
    <span>${q(e)}</span><button type="button" class="st-pw-remove-persona-tag" data-tag="${S(e)}"
      aria-label="${S("移除标签 "+e)}">×</button></span>`).join("")}function Ds(t,e,a,s,r,n=!1,i=!1){const l=t.meta,d=['<option value="">— 未绑定 —</option>',...e.map(O=>`<option value="${S(O)}" ${t.lorebook===O?"selected":""}>${q(O)}</option>`)].join(""),u=s&&l.boundCharacters.some(O=>O.toLowerCase()===s.toLowerCase()),p=a.filter(O=>!l.boundCharacters.some(I=>I.toLowerCase()===O.name.toLowerCase())),h=O=>i?!o.wardrobeExpandedBlocks?.has(O):jt(O),f=h("right:binding"),A=h("right:worldbooks"),g=h("right:traits"),k=jt("right:desc"),y=l.extraWorldbooks.filter(O=>O.enabled).length,$=l.traits.filter(O=>O.enabled).length,v=i&&o.wardrobeDraft?.id===t.avatarId?o.wardrobeDraft:null,b=!!v?.noteTab,_=v?.desc??t.description??"",E=v?.note??l.note??"",L=`<section class="st-pw-profile-editor" data-persona="${S(t.avatarId)}">
    <div class="st-pw-profile-editor-top">
      <div class="st-pw-editor-tabs" role="group" aria-label="编辑内容">
        <button type="button" data-st-pw-editor-tab="description" aria-pressed="${!b}">人设描述</button>
        <button type="button" data-st-pw-editor-tab="note" aria-pressed="${b}">私密备注</button>
      </div>
      <button type="button" id="st_pw_save_base_desc_btn" class="menu_button st-pw-mini-btn">保存</button>
    </div>
    <textarea id="st_pw_base_description" class="text_pole" rows="6" aria-label="人设描述" placeholder="发送给 AI 的基础人设描述…" ${b?"hidden":""}>${q(_)}</textarea>
    <textarea id="st_pw_private_note" class="text_pole" rows="6" aria-label="私密备注" placeholder="仅自己可见，不发给 AI…" ${b?"":"hidden"}>${q(E)}</textarea>
  </section>`,N=i?kt(t.avatarId):null,c=`<img class="st-pw-detail-avatar b-loaded loaded" src="${S(t.avatarUrl)}" data-real-src="${S(t.avatarUrl)}" data-no-lazy="1" data-loaded="true" data-avatar-id="${S(t.avatarId)}" data-fallback-src="${S(Ot(t.avatarId))}" decoding="async" alt="" />`,m=`<button type="button" class="st-pw-rename-persona-btn${i?" st-pw-quiet-icon":" menu_button"}"
    aria-label="重命名人设" title="重命名人设"><i class="fa-solid fa-pencil" aria-hidden="true"></i></button>`,w=t.isActive||t.avatarId==="user-default.png"||t.avatarId.startsWith("luker_dedicated__"),C=(O,I,R,V="")=>`<button type="button" class="${O}" ${V}>
    <i class="fa-solid fa-${I}" aria-hidden="true"></i><span>${R}</span></button>`,P=C("st-pw-change-avatar-btn","camera","更换头像",`data-avatar-id="${S(t.avatarId)}"`),M=n?C("st-pw-avatar-rotation-btn","images","头像轮换"):"",U=C("st-pw-export-persona-btn","file-export","导出人设",`data-avatar-id="${S(t.avatarId)}"`)+C("st-pw-copy-persona-file","clipboard","复制文件名",`data-avatar-id="${S(t.avatarId)}"`)+C("st-pw-delete-persona-btn st-pw-danger","trash-can","删除人设",`data-avatar-id="${S(t.avatarId)}" ${w?'disabled title="当前使用中或受保护的人设不可删除"':""}`),W=t.isActive?'<span class="st-pw-current-pill">当前使用中</span>':`<button type="button" class="menu_button st-pw-primary-btn st-pw-detail-switch-btn" data-avatar-id="${S(t.avatarId)}">切换为此 User</button>`,J=`
    <div class="st-pw-profile-top">
      <div class="st-pw-persona-detail-nav">
        <button type="button" class="st-pw-detail-back"><i class="fa-solid fa-chevron-left" aria-hidden="true"></i> 人设衣柜</button>
        ${he("更多人设操作",P+M+U)}
      </div>
      <section class="st-pw-profile-hero">
        <button type="button" class="st-pw-change-avatar-btn st-pw-avatar-trigger st-pw-hero-avatar"
          data-avatar-id="${S(t.avatarId)}" aria-label="点击头像更换头像">
          ${c}<span class="st-pw-camera-mark" aria-hidden="true"><i class="fa-solid fa-camera"></i></span>
        </button>
        <div class="st-pw-hero-info">
          <div class="st-pw-detail-name"><strong>${q(t.name)}</strong>${m}</div>
          <div class="st-pw-hero-statline">已绑 ${l.boundCharacters.length} 卡 · ${N?.charCount??0}角 / ${N?.chatCount??0}档</div>
          <div class="st-pw-hero-chips">
            ${ea(t,r,!0)}
            <div class="st-pw-persona-tag-list">${Ga(l.tags)}</div>
            <button type="button" class="st-pw-persona-add st-pw-persona-add-tag" aria-expanded="false">+ 标签</button>
          </div>
        </div>
        <input type="text" class="st-pw-persona-tag-input text_pole" hidden aria-label="添加标签" autocomplete="off"
          placeholder="输入标签，逗号分隔，如：古风，现代" />
        <div class="st-pw-hero-switch">${W}</div>
      </section>
    </div>`;return`
    ${i?J:`
      <div class="st-pw-detail-top">
        <div class="st-pw-detail-user-row">
          ${c}
          <div class="st-pw-detail-user-info">
            <div class="st-pw-detail-name-line">
              <span class="st-pw-detail-name"><strong>${q(t.name)}</strong>${m}</span>
              <span class="st-pw-mono-id">${q(t.avatarId)}</span>
              ${P}${M}${U}
            </div>
            <div class="st-pw-detail-meta-inputs">
              <input type="text" id="st_pw_detail_tags" class="text_pole" placeholder="标签 (逗号分隔)" value="${S(l.tags.join(", "))}" />
            </div>
            ${ea(t,r)}
          </div>
          <div>${W}</div>
        </div>
      </div>`}

    ${i?L+'<section class="st-pw-profile-settings">':""}

    <!-- 世界书绑定 -->
    <div class="st-pw-block st-pw-worldbook-block ${A?"is-block-collapsed":""}">
      <div class="st-pw-block-header">
        ${Pt("right:worldbooks","世界书绑定",`${t.lorebook?`主:${t.lorebook}`:"未绑主书"}${y?` · +${y}书`:""}`,A)}
      </div>
      ${A?"":`
            <div class="st-pw-wb-bind-row">
              <span class="st-pw-field-label">主世界书</span>
              ${i?`<button type="button" class="st-pw-picker-trigger st-pw-open-book-choice" data-book-select="st_pw_primary_book_select" aria-label="选择主世界书"><span>${q(t.lorebook||"— 未绑定 —")}</span><i class="fa-solid fa-chevron-down" aria-hidden="true"></i></button>`:""}
              <select id="st_pw_primary_book_select" class="text_pole st-pw-flex-select" ${i?"hidden":""}>
                ${d}
              </select>
              <button type="button" class="menu_button st-pw-act-popup-book" data-book="${S(t.lorebook)}" ${t.lorebook?"":"disabled"}>
                查看条目
              </button>
              <button type="button" class="menu_button st-pw-act-jump-book" data-book="${S(t.lorebook)}" ${t.lorebook?"":"disabled"}>
                跳转编辑器
              </button>
            </div>

            <div class="st-pw-wb-bind-row">
              <span class="st-pw-field-label">附加书</span>
              ${i?'<button type="button" class="st-pw-picker-trigger st-pw-open-book-choice" data-book-select="st_pw_add_extra_book_select" aria-label="选择附加世界书"><span>添加额外关联世界书…</span><i class="fa-solid fa-chevron-down" aria-hidden="true"></i></button>':""}
              <select id="st_pw_add_extra_book_select" class="text_pole st-pw-flex-select" ${i?"hidden":""}>
                <option value="">添加额外关联世界书…</option>
                ${e.filter(O=>O!==t.lorebook&&!l.extraWorldbooks.some(I=>I.name===O)).map(O=>`<option value="${S(O)}">${q(O)}</option>`).join("")}
              </select>
              <button type="button" id="st_pw_add_extra_book_btn" class="menu_button">添加</button>
            </div>

            ${l.extraWorldbooks.length>0?`
                  <div class="st-pw-compact-rows">
                    ${l.extraWorldbooks.map((O,I)=>`
                          <div class="st-pw-compact-row ${O.enabled?"":"is-disabled"}" data-idx="${I}">
                            <input type="checkbox" class="st-pw-toggle-extra-book" data-idx="${I}" ${O.enabled?"checked":""} />
                            <span class="st-pw-row-main-text">${q(O.name)}</span>
                            <button type="button" class="menu_button st-pw-mini-btn st-pw-act-popup-book" data-book="${S(O.name)}">条目</button>
                            <button type="button" class="menu_button st-pw-mini-btn st-pw-act-jump-book" data-book="${S(O.name)}">跳转</button>
                            <button type="button" class="st-pw-icon-btn st-pw-remove-extra-book" data-idx="${I}" title="移除"><i class="fa-solid fa-xmark"></i></button>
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
                ${l.traits.map((O,I)=>{const R=o.expandedTraitIdx===I,V=O.triggerMode==="keyword";return`
                      <div class="st-pw-trait-row ${O.enabled?"":"is-disabled"}" data-idx="${I}">
                        <div class="st-pw-compact-row">
                          <input type="checkbox" class="st-pw-trait-enable" data-idx="${I}" ${O.enabled?"checked":""} />
                          <button type="button" class="st-pw-mode-tag ${V?"is-keyword":"is-constant"} st-pw-trait-toggle-mode" data-idx="${I}" title="点击切换常驻 / 关键词">
                            <span class="st-pw-dot"></span>${V?"关键词":"常驻"}
                          </button>
                          <span class="st-pw-row-main-text st-pw-trait-expand" data-idx="${I}">
                            ${q(O.title||`设定 #${I+1}`)}
                            ${V&&O.keywords?`<small class="st-pw-muted"> (${q(O.keywords)})</small>`:""}
                          </span>
                          <button type="button" class="st-pw-icon-btn st-pw-trait-expand" data-idx="${I}">
                            <i class="fa-solid fa-chevron-${R?"up":"down"}"></i>
                          </button>
                          <button type="button" class="st-pw-icon-btn st-pw-trait-delete" data-idx="${I}" title="删除">
                            <i class="fa-solid fa-xmark"></i>
                          </button>
                        </div>
                        ${R?`
                              <div class="st-pw-trait-editor">
                                <div class="st-pw-form-grid">
                                  <input type="text" class="text_pole st-pw-trait-title" data-idx="${I}" placeholder="标题" value="${S(O.title)}" />
                                  <input type="text" class="text_pole st-pw-trait-keywords" data-idx="${I}" placeholder="触发关键词（逗号分隔，仅关键词模式生效）" value="${S(O.keywords||"")}" />
                                </div>
                                <textarea class="text_pole st-pw-trait-content" data-idx="${I}" rows="4" placeholder="设定内容…">${q(O.content||"")}</textarea>
                              </div>
                            `:""}
                      </div>
                    `}).join("")}
              </div>
            `}
    </div>

    <!-- 绑定角色卡（绑在同一个角色卡下的多个 User 会自动在左侧归为一组） -->
    <div class="st-pw-block ${f?"is-block-collapsed":""}">
      <div class="st-pw-block-header">
        ${Pt("right:binding","绑定角色卡",`已绑 ${l.boundCharacters.length} 卡`,f)}
        ${s&&!u&&(!i||!f)?`<button type="button" id="st_pw_bind_current_char_btn" class="menu_button st-pw-mini-btn" data-char="${S(s)}">+ 绑到当前角色「${q(s)}」</button>`:""}
      </div>
      ${f?"":Ha(t,p,s,i)}
    </div>

    <!-- 变体克隆 & 状态快照预设 -->
    ${za(t,h("right:presets"))}

    <!-- 使用足迹统计 -->
    ${Ba(t,h("right:stats"),i)}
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
  `}function Fs(t){if(o.editorResizeObserver?.disconnect(),o.editorResizeObserver=null,!t.closest(".stn-wardrobe-resizable")||!window.matchMedia("(min-width: 1001px) and (pointer: fine)").matches)return;const e=t.querySelector("#st_pw_base_description"),a=t.querySelector(".st-pw-detail-pane");if(!e||!a)return;let s=e.style.height;o.editorResizeObserver=new MutationObserver(()=>{const r=e.style.height;if(r===s)return;const n=parseFloat(s)||0;if(s=r,!(parseFloat(r)>n)||!e.isConnected)return;const i=Math.ceil(e.getBoundingClientRect().bottom-a.getBoundingClientRect().bottom+12);i>0&&e.dispatchEvent(new CustomEvent("stm:wardrobe-editor-grow",{bubbles:!0,detail:i}))}),o.editorResizeObserver.observe(e,{attributes:!0,attributeFilter:["style"]})}function be(t){return Array.from(t||[],e=>({value:e.value,label:e.textContent.trim()}))}function te(t,{title:e,search:a,choices:s,selected:r,returnFocus:n,onPick:i}){const l=t.querySelector("dialog.st-pw-character-picker");l?.close(),l?.remove();const d=document.createElement("dialog");d.className="st-pw-character-picker",d.setAttribute("aria-label",e),d.innerHTML=`
    <div class="st-pw-character-picker-header">
      <strong>${q(e)}</strong>
      <button type="button" class="st-pw-quiet-icon" data-close aria-label="关闭" autofocus><i class="fa-solid fa-xmark" aria-hidden="true"></i></button>
    </div>
    <div class="st-pw-character-picker-search"><input class="st-pw-themed-search" type="search" aria-label="${S(a)}" placeholder="${S(a)}…" autocomplete="off"></div>
    <div class="st-pw-character-picker-list">
      ${s.map((y,$)=>`<button type="button" data-pw-choice-index="${$}" ${y.value===r?'aria-current="true"':""}>${q(y.label)}</button>`).join("")}
      <div class="st-pw-character-picker-empty" role="status" ${s.length?"hidden":""}>没有找到匹配项</div>
    </div>`,t.append(d);const u=d.querySelector(".st-pw-character-picker-list"),p=[...u.querySelectorAll("[data-pw-choice-index]")],h=s.map(y=>y.label.toLowerCase()),f=window.visualViewport;let A=!1;function g(){d.open&&(d.style.setProperty("--pw-picker-height",(f?.height||window.innerHeight)+"px"),d.style.setProperty("--pw-picker-top",(f?.offsetTop||0)+"px"))}const k=()=>{f?.removeEventListener("resize",g),f?.removeEventListener("scroll",g),t.wardrobeCharacterPickerCleanup===k&&(t.wardrobeCharacterPickerCleanup=null)};d.addEventListener("close",()=>{k(),d.remove(),A||n?.focus({preventScroll:!0})},{once:!0}),d.querySelector("[data-close]").addEventListener("click",()=>d.close()),d.addEventListener("click",y=>{y.target===d&&d.close()}),d.querySelector("input").addEventListener("input",y=>{const $=y.target.value.trim().toLowerCase();let v=!1;p.forEach((b,_)=>{b.hidden=!h[_].includes($),b.hidden||(v=!0)}),u.querySelector('[role="status"]').hidden=v,u.scrollTop=0}),u.addEventListener("click",y=>{const $=y.target.closest("[data-pw-choice-index]");$&&(A=!0,d.close(),i(s[Number($.dataset.pwChoiceIndex)].value))}),d.showModal(),g(),f?.addEventListener("resize",g),f?.addEventListener("scroll",g),t.wardrobeCharacterPickerCleanup=k}function aa(t){const e=document.querySelector("#stm_pw_wardrobe_modal.stm-embedded-wardrobe");t.classList.toggle("st-pw-themed-aux",!!e);const a=e&&getComputedStyle(e);for(const s of["text","em","accent","dialog-bg","input-bg","border","border-subtle","hover-bg"]){const r="--st-pw-"+s,n=a?.getPropertyValue(r).trim();n?t.style.setProperty(r,n):t.style.removeProperty(r)}}function sa(t,e,a){const s=Z(),r=()=>{It({forceRight:!0}),Et({force:!0})},n=c=>{if(!c)return;if(t.classList.contains("stm-embedded-wardrobe")){o.wardrobeDetailPage=!0,o.wardrobeListRow=c,o.wardrobeListScrollers=[];for(let w=t.parentElement;w&&w!==document.body;w=w.parentElement)/(auto|scroll)/.test(getComputedStyle(w).overflowY)&&o.wardrobeListScrollers.push([w,w.scrollTop])}o.selectedAvatarId=c,o.expandedTraitIdx=null,o.savedModalDetailScrollTop=0,t.querySelector(".st-pw-detail-pane")&&(t.querySelector(".st-pw-detail-pane").scrollTop=0),Et({force:!0});const m=t.querySelector(".st-pw-detail-back");m?.getClientRects().length&&(o.wardrobeListScrollers.forEach(([w])=>{w.scrollTop=0}),m.focus({preventScroll:!0}))};t.querySelector(".st-pw-active-persona-link")?.addEventListener("click",c=>n(c.currentTarget.dataset.avatarId)),t.querySelector(".st-pw-detail-back")?.addEventListener("click",()=>{o.wardrobeDetailPage=!1,o.wardrobeDraft&&o.wardrobeDraft.desc===e?.description&&o.wardrobeDraft.note===(e?.meta.note||"")&&(o.wardrobeDraft=null),Et({force:!0}),o.wardrobeListScrollers?.forEach(([c,m])=>{c.isConnected&&(c.scrollTop=m)}),t.querySelector(".st-pw-sidebar")?.focus({preventScroll:!0})}),t.querySelectorAll(".st-pw-open-reorder").forEach(c=>{c.addEventListener("click",()=>{o.wardrobeReorderParent=c.dataset.orderParent||"",Et({force:!0}),t.querySelector(".st-pw-finish-reorder")?.focus({preventScroll:!0})})}),t.querySelector(".st-pw-finish-reorder")?.addEventListener("click",()=>{o.wardrobeReorderParent=null,Et({force:!0})});const i=t.querySelector(".st-pw-column-resize");if(i){const c=i.parentElement,m=c.querySelector(".st-pw-sidebar"),w=C=>{o.desktopSidebarWidth=Math.round(Math.max(260,Math.min(c.clientWidth-410,C))),c.style.setProperty("--st-pw-sidebar-w",`${o.desktopSidebarWidth}px`)};i.addEventListener("pointerdown",C=>{C.button===0&&(C.preventDefault(),i.setPointerCapture(C.pointerId))}),i.addEventListener("pointermove",C=>{i.hasPointerCapture(C.pointerId)&&w(C.clientX-c.getBoundingClientRect().left)}),i.addEventListener("keydown",C=>{["ArrowLeft","ArrowRight"].includes(C.key)&&(C.preventDefault(),w(m.clientWidth+(C.key==="ArrowRight"?24:-24)))})}t.querySelector(".st-pw-close-wardrobe-btn")?.addEventListener("click",()=>{t.classList.add("st-pw-hidden")}),t.querySelectorAll(".st-pw-do-self-update-btn").forEach(c=>{c.addEventListener("click",async m=>{m.stopPropagation(),await Js()})}),t.querySelectorAll(".st-pw-dismiss-update-btn").forEach(c=>{c.addEventListener("click",m=>{m.stopPropagation(),o.updateDismissedThisSession=!0,F(),r()})}),t.querySelectorAll(".st-pw-manual-check-update-btn").forEach(c=>{c.addEventListener("click",async m=>{m.stopPropagation(),await Zs({manual:!0})})}),t.querySelector(".st-pw-refresh-host-btn")?.addEventListener("click",async()=>{await ft(),await Ke({manual:!0})}),t.querySelector(".st-pw-modal-create-btn")?.addEventListener("click",()=>{document.querySelector("#create_dummy_persona")?.click()}),t.querySelector(".st-pw-modal-upload-btn")?.addEventListener("click",async()=>{await Qe({targetAvatarId:""})}),t.querySelectorAll(".st-pw-sort-select").forEach(c=>{c.addEventListener("change",m=>{s.sortBy=m.target.value||"default",m.target.blur?.(),D(),F(),r()})}),t.querySelectorAll(".st-pw-view-seg-btn[data-view-mode]").forEach(c=>{c.addEventListener("click",m=>{m.stopPropagation();const w=c.getAttribute("data-view-mode")||"standard";s.viewMode!==w&&(s.viewMode=w,D(),F(),r())})});const l=()=>{const{characterGroups:c,customGroups:m}=Qt(a||at()),w=Gt(m),C=[];for(const P of c)C.push(P.id);for(const P of m)C.push(P.id);for(const P of w)P.kind==="parent"&&C.push(P.sectionId);return C.push("other_chars_archive","multi_char_general","ungrouped"),C};t.querySelectorAll(".st-pw-toggle-samename-btn").forEach(c=>{c.addEventListener("click",m=>{m.stopPropagation(),s.autoGroupSameName=!s.autoGroupSameName,s.autoGroupSameName&&(s.excludedAutoSameNames=[]);const w=document.querySelector("#st_pw_auto_group_samename");w&&(w.checked=!!s.autoGroupSameName),D(),F(),r();const C=Ae(a||at());s.autoGroupSameName?globalThis.toastr?.success?.(C.length>0?`已开启「同名自动成组」：已自动将 ${C.length} 组同名 User 归入对应分组`:"已开启「同名自动成组」（当存在 ≥2 个同名 User 时将自动归为一组）"):globalThis.toastr?.info?.("已关闭「同名自动成组」（已手动保存的自定义分组仍保留）")})});const d=t.querySelector(".st-pw-fold-all-btn");if(d){const c=t.classList.contains("stm-embedded-wardrobe"),m=[...t.querySelectorAll(".st-pw-persona-list .st-pw-folder-toggle")],w=l(),C=m.length?m.some(M=>!!M.querySelector(":scope > .fa-chevron-down")):c&&w.some(M=>!["other_chars_archive","multi_char_general","ungrouped"].includes(M)&&!o.collapsedSections.has(M)),P=d.querySelector("span")||d;P.textContent=C?"全部收起":"全部展开",d.disabled=!m.length&&(!c||w.length<=3),!c&&o.searchQuery.trim()&&(d.disabled=!0),d.addEventListener("click",M=>{M.stopPropagation(),c&&o.searchQuery.trim()&&(o.wardrobeSearchFolding=!0);for(const U of w)C?o.collapsedSections.add(U):o.collapsedSections.delete(U);if($t(),F(),r(),c){const U=t.querySelector(".st-pw-fold-all-btn")?.closest("details");U&&(U.open=!0)}})}t.querySelectorAll(".st-pw-sync-cloud-avatars-btn").forEach(c=>{c.addEventListener("click",async m=>{m.stopPropagation(),await ft(),await Ke({manual:!0})})}),t.querySelectorAll(".st-pw-action-menu").forEach(c=>{if(c.classList.contains("st-pw-quiet-menu")){const m=c.querySelector("summary"),w=c.querySelector(".st-pw-action-menu-items");if(w&&typeof w.showPopover=="function"){w.popover="auto",w.addEventListener("toggle",W=>{W.newState==="closed"&&c.open&&(c.open=!1)});const C=window.visualViewport,P=w.classList.contains("st-pw-filter-card"),M=()=>{if(!c.isConnected||!c.open||!w.matches(":popover-open"))return;const W=m.getBoundingClientRect(),J=t.querySelector(".st-pw-wardrobe-dialog").getBoundingClientRect(),O=C?.offsetTop||0,I=O+(C?.height||window.innerHeight),R=Math.max(8,J.left+6),V=Math.min(window.innerWidth-8,J.right-6);w.style.maxWidth=Math.max(100,V-R)+"px";const G=P?O+8:Math.max(O+6,J.top+2),vt=I-8,dt=Math.max(0,vt-W.bottom-4),et=Math.max(0,W.top-G-4),T=dt<w.scrollHeight&&et>dt;w.style.maxHeight=Math.max(0,T?et:dt)+"px";const H=w.getBoundingClientRect();w.style.left=Math.max(R,Math.min(V-H.width,W.right-H.width))+"px",w.style.top=(T?Math.max(G,W.top-H.height-4):Math.max(G,W.bottom+4))+"px"},U=()=>{C?.removeEventListener("resize",M),C?.removeEventListener("scroll",M),window.removeEventListener("resize",M),t.wardrobePopoverCleanup===U&&(t.wardrobePopoverCleanup=null)};c.addEventListener("toggle",()=>{if(!c.isConnected)return U();if(!c.open)return w.matches(":popover-open")&&w.hidePopover(),U();t.wardrobePopoverCleanup?.(),w.showPopover(),M(),C?.addEventListener("resize",M),C?.addEventListener("scroll",M),window.addEventListener("resize",M),t.wardrobePopoverCleanup=U})}}c.addEventListener("focusout",m=>{m.relatedTarget&&!c.contains(m.relatedTarget)&&(c.open=!1)}),c.addEventListener("click",m=>{m.target.closest("button:not(:disabled)")&&(c.open=!1)}),c.addEventListener("keydown",m=>{m.key!=="Escape"||!c.open||(m.preventDefault(),c.open=!1,c.querySelector("summary")?.focus())})}),t.querySelectorAll(".st-pw-scan-history-btn").forEach(c=>{c.addEventListener("click",async m=>{m.stopPropagation();const w=c.closest("details");w&&(w.open=!1),await Sa()})});const u=t.querySelector(".st-pw-rename-persona-btn");e&&u&&u.addEventListener("click",async()=>{u.disabled=!0;try{const c=(await re("重命名人设",e.name))?.trim();if(!c||c===e.name)return;await ss(e.avatarId,c),ye("success","已重命名人设")}catch(c){ye("error",c instanceof Error?c.message:"人设改名失败，请重试。")}finally{u.disabled=!1,B()}}),t.querySelectorAll(".st-pw-delete-persona-btn").forEach(c=>{c.addEventListener("click",async()=>{const m=c.getAttribute("data-avatar-id");m&&await Ta(m)})}),t.querySelectorAll(".st-pw-copy-persona-file").forEach(c=>{c.addEventListener("click",async()=>{try{await navigator.clipboard.writeText(c.dataset.avatarId),ye("success","已复制头像文件名")}catch{ye("warning","未能复制头像文件名")}})}),t.querySelectorAll(".st-pw-export-persona-btn").forEach(c=>{c.addEventListener("click",async m=>{m.stopPropagation();const w=c.getAttribute("data-avatar-id")||e?.avatarId||"";w&&await Xe([w])})}),t.querySelectorAll(".st-pw-import-share-pack-btn").forEach(c=>{c.addEventListener("click",m=>{m.stopPropagation(),Ts()})}),t.querySelectorAll(".st-pw-right-block-toggle").forEach(c=>{c.addEventListener("click",m=>{m.stopPropagation();const w=c.getAttribute("data-block-id");if(w){if(t.classList.contains("stm-embedded-wardrobe")){const C=o.wardrobeExpandedBlocks??=new Set;C.has(w)?C.delete(w):C.add(w)}else ws(w);r()}})}),t.querySelectorAll(".st-pw-toggle-all-bound-chars").forEach(c=>{c.addEventListener("click",m=>{m.stopPropagation();const w=c.getAttribute("data-avatar-id")||e?.avatarId||"";w&&(o.expandedBoundCharsForAvatar.has(w)?o.expandedBoundCharsForAvatar.delete(w):o.expandedBoundCharsForAvatar.add(w),F(),r())})}),t.querySelectorAll(".st-pw-clear-persona-chars-btn").forEach(c=>{c.addEventListener("click",async m=>{m.stopPropagation();const w=c.getAttribute("data-avatar-id")||e?.avatarId||"";w&&await As(w)})}),t.querySelectorAll(".st-pw-change-avatar-btn").forEach(c=>{c.addEventListener("click",async m=>{m.stopPropagation();const w=c.getAttribute("data-avatar-id")||e?.avatarId||"";w&&await Qe({targetAvatarId:w})})}),t.querySelector(".st-pw-preview-active-prompt-btn")?.addEventListener("click",async()=>{await Ws()});const p=t.querySelector("#st_pw_search_input");let h=!1;const f=c=>{const m=c.selectionStart;Et({force:!0});const w=t.querySelector("#st_pw_search_input");w&&(w.focus({preventScroll:!0}),typeof m=="number"&&w.setSelectionRange(m,m))};p?.addEventListener("compositionstart",()=>{h=!0}),p?.addEventListener("compositionend",c=>{h=!1,o.searchQuery=c.target.value,f(c.target)}),p?.addEventListener("input",c=>{o.searchQuery=c.target.value,!(h||c.isComposing)&&(o.wardrobeSearchFolding=!1,f(c.target))});const A=c=>{o.activeFilter=c||"all",r()};t.querySelectorAll(".st-pw-filter-pill[data-filter]").forEach(c=>{c.addEventListener("click",()=>A(c.dataset.filter))}),t.querySelectorAll("[data-pw-filter-picker]").forEach(c=>{c.addEventListener("click",()=>{const m=c.closest("details");m&&(m.open=!1);const w=c.dataset.pwFilterPicker==="character";te(t,{title:w?"按角色筛选":"按分组筛选",search:w?"搜索角色":"搜索分组",choices:be(c.nextElementSibling?.content.querySelectorAll("option")),selected:c.dataset.pwFilterSelected,returnFocus:m?.querySelector("summary"),onPick:A})})}),t.querySelectorAll(".st-pw-char-filter-select").forEach(c=>{c.addEventListener("change",m=>{o.activeFilter=m.target.value||"all",m.target.blur?.(),r()})}),t.querySelectorAll(".st-pw-folder-toggle").forEach(c=>{c.addEventListener("click",()=>{const m=c.getAttribute("data-section-id");m&&(o.collapsedSections.has(m)?o.collapsedSections.delete(m):o.collapsedSections.add(m),$t(),r())})}),t.querySelector("#st_pw_create_char_group_select, #st_pw_inline_char_group_select")?.addEventListener("change",c=>{const m=c.target.value;c.target.value="",m&&Lt({mode:"edit_character",targetName:m,preselectedIds:e?[e.avatarId]:[]})}),t.querySelector(".st-pw-open-character-picker")?.addEventListener("click",c=>{const m=c.currentTarget.closest("details");m&&(m.open=!1);const w=At()?.name||"";te(t,{title:"选择要绑定人设的角色",search:"搜索角色",returnFocus:m?.querySelector("summary"),choices:Kt().map(C=>({value:C.name,label:C.name===w?"当前角色："+C.name:C.name})),onPick:C=>Lt({mode:"edit_character",targetName:C,preselectedIds:e?[e.avatarId]:[]})})}),t.querySelectorAll("[data-pw-sort-choice]").forEach(c=>{c.addEventListener("click",()=>{s.sortBy=c.dataset.pwSortChoice||"default",D(),F(),r()})}),t.querySelectorAll(".st-pw-open-batch-char").forEach(c=>{c.addEventListener("click",m=>{m.stopPropagation();const w=c.getAttribute("data-char-name");w&&Lt({mode:"edit_character",targetName:w})})}),t.querySelectorAll(".st-pw-open-batch-group").forEach(c=>{c.addEventListener("click",m=>{m.stopPropagation();const w=c.getAttribute("data-group-name");w&&Lt({mode:"edit_group",targetName:w})})}),t.querySelectorAll(".st-pw-close-batch").forEach(c=>{c.addEventListener("click",()=>{o.batchAssignTarget=null,r()})}),t.querySelectorAll(".st-pw-batch-check").forEach(c=>{c.addEventListener("change",m=>{const w=m.target.getAttribute("data-target-type"),C=m.target.getAttribute("data-target-name"),P=m.target.getAttribute("data-avatar-id");if(!(!C||!P)){if(w==="character")m.target.checked?Tt(P,C):Zt(P,C);else if(w==="group"){const M=nt(P);m.target.checked?Vt(M,C):ne(M,C),D(),r()}}})}),t.querySelector(".st-pw-add-group-btn, .st-pw-inline-add-group-btn")?.addEventListener("click",()=>{Lt({mode:"create_group"})}),t.querySelectorAll(".st-pw-add-subgroup-btn").forEach(c=>{c.addEventListener("click",m=>{m.stopPropagation();const w=c.getAttribute("data-parent-name")||"";Lt({mode:"create_group",presetParent:w})})}),t.querySelectorAll(".st-pw-move-parent-group-btn").forEach(c=>{c.addEventListener("click",m=>{m.stopPropagation();const w=c.getAttribute("data-parent-name"),C=c.getAttribute("data-move-dir");w&&C&&ya(w,m.shiftKey&&C==="up"?"top":C)})}),t.querySelectorAll(".st-pw-rename-parent-group-btn").forEach(c=>{c.addEventListener("click",m=>{m.stopPropagation();const w=c.getAttribute("data-parent-name");w&&Rs(w)})}),t.querySelectorAll(".st-pw-delete-parent-group-btn").forEach(c=>{c.addEventListener("click",async m=>{m.stopPropagation();const w=c.getAttribute("data-parent-name");if(!w||!await St(`删除大类文件夹「${w}」`,`将移除「${w}」及其下属全部子分组，组内 User 本身不会被删除（所属的其他分组不受影响）。`))return;const C=P=>rt(P).parent===w;s.groups=(s.groups||[]).filter(P=>!C(P));for(const P of Object.values(s.profiles)){if(!P)continue;const M=ot(P);M.some(C)&&Wt(P,M.filter(U=>!C(U)))}(o.activeFilter===`gparent:${w}`||o.activeFilter===`group:${w}`||o.activeFilter.startsWith(`group:${w}/`))&&(o.activeFilter="all"),F(),D(),r()})}),t.querySelectorAll(".st-pw-move-group-btn").forEach(c=>{c.addEventListener("click",m=>{m.stopPropagation();const w=c.getAttribute("data-group-name"),C=c.getAttribute("data-move-dir");w&&C&&fs(w,m.shiftKey&&C==="up"?"top":C)})}),t.querySelectorAll(".st-pw-rename-group-btn").forEach(c=>{c.addEventListener("click",m=>{m.stopPropagation();const w=c.getAttribute("data-group-name");w&&Lt({mode:"edit_group_meta",targetName:w})})}),t.querySelectorAll(".st-pw-delete-group-btn").forEach(c=>{c.addEventListener("click",async m=>{m.stopPropagation();const w=c.getAttribute("data-group-name");if(w&&await St(`删除自定义分组「${w}」`,"组内 User 本身不会被删除，仅从该分组移出（其他所属分组不受影响）。")){s.groups=s.groups.filter(C=>C!==w);for(const C of Object.values(s.profiles))C&&ne(C,w);if(s.autoGroupSameName){Array.isArray(s.excludedAutoSameNames)||(s.excludedAutoSameNames=[]);const C=rt(w);for(const P of[w.toLowerCase(),(C.child||C.fullName).toLowerCase()])P&&!s.excludedAutoSameNames.includes(P)&&s.excludedAutoSameNames.push(P)}o.activeFilter===`group:${w}`&&(o.activeFilter="all"),F(),D(),r()}})}),t.querySelectorAll(".st-pw-toggle-multi-btn").forEach(c=>{c.addEventListener("click",m=>{m.stopPropagation(),o.multiSelectMode=!o.multiSelectMode,o.multiSelectMode||(o.multiSelectedIds.clear(),o.lastMultiClickedAvatarId=""),F(),r()})}),t.querySelectorAll(".st-pw-multi-exit").forEach(c=>{c.addEventListener("click",m=>{m.stopPropagation(),o.multiSelectMode=!1,o.multiSelectedIds.clear(),o.lastMultiClickedAvatarId="",F(),r()})}),t.querySelectorAll(".st-pw-multi-select-visible").forEach(c=>{c.addEventListener("click",m=>{m.stopPropagation(),t.querySelectorAll(".st-pw-persona-list .st-pw-persona-item[data-avatar-id]").forEach(w=>{const C=w.getAttribute("data-avatar-id");C&&o.multiSelectedIds.add(C)}),pe()})}),t.querySelectorAll(".st-pw-multi-invert-visible").forEach(c=>{c.addEventListener("click",m=>{m.stopPropagation();const w=new Set;t.querySelectorAll(".st-pw-persona-list .st-pw-persona-item[data-avatar-id]").forEach(C=>{const P=C.getAttribute("data-avatar-id");!P||w.has(P)||(w.add(P),o.multiSelectedIds.has(P)?o.multiSelectedIds.delete(P):o.multiSelectedIds.add(P))}),pe()})}),t.querySelectorAll(".st-pw-multi-clear").forEach(c=>{c.addEventListener("click",m=>{m.stopPropagation(),o.multiSelectedIds.clear(),o.lastMultiClickedAvatarId="",pe()})}),t.querySelectorAll(".st-pw-multi-select-section").forEach(c=>{c.addEventListener("click",m=>{m.stopPropagation();const w=c.closest(".st-pw-folder-section");if(!w)return;const C=Array.from(w.querySelectorAll(".st-pw-persona-item[data-avatar-id]")).map(M=>M.getAttribute("data-avatar-id")).filter(Boolean);if(C.length===0)return;const P=C.every(M=>o.multiSelectedIds.has(M));for(const M of C)P?o.multiSelectedIds.delete(M):o.multiSelectedIds.add(M);pe()})});const g={group:["批量分组","搜索分组",Ea],character:["批量绑定角色","搜索角色卡",La],book:["批量设世界书","搜索世界书",Ia]};if(t.querySelectorAll("[data-pw-bulk-choice]").forEach(c=>{c.addEventListener("click",()=>{if(!Ft().length)return;const m=c.dataset.pwBulkChoice,[w,C,P]=g[m],M=c.closest("details");M&&(M.open=!1),te(t,{title:w,search:C,returnFocus:M?.querySelector("summary")||c,choices:be(t.querySelector(`[data-pw-bulk-options="${m}"]`)?.content.querySelectorAll("option")),onPick:U=>{Ft().length&&P(U)}})})}),t.querySelectorAll(".st-pw-multi-group-select").forEach(c=>{c.addEventListener("change",async m=>{const w=m.target.value;m.target.value="",m.target.blur?.(),w&&await Ea(w)})}),t.querySelectorAll(".st-pw-multi-char-select").forEach(c=>{c.addEventListener("change",async m=>{const w=m.target.value;m.target.value="",m.target.blur?.(),w&&await La(w)})}),t.querySelectorAll(".st-pw-multi-book-select").forEach(c=>{c.addEventListener("change",async m=>{const w=m.target.value;m.target.value="",m.target.blur?.(),w&&await Ia(w)})}),t.querySelectorAll(".st-pw-multi-fav-on").forEach(c=>{c.addEventListener("click",m=>{m.stopPropagation(),xa(!0)})}),t.querySelectorAll(".st-pw-multi-fav-off").forEach(c=>{c.addEventListener("click",m=>{m.stopPropagation(),xa(!1)})}),t.querySelectorAll(".st-pw-multi-export").forEach(c=>{c.addEventListener("click",async m=>{m.stopPropagation();const w=Ft();w.length>0&&await Xe(w)})}),t.querySelectorAll(".st-pw-multi-delete").forEach(c=>{c.addEventListener("click",async m=>{m.stopPropagation(),await Ta()})}),t.querySelectorAll(".st-pw-persona-item").forEach(c=>{c.addEventListener("click",m=>{if(m.target.closest(".st-pw-fav-btn")||m.target.closest(".st-pw-use-persona-btn"))return;const w=c.getAttribute("data-avatar-id");if(w){if(o.multiSelectMode){const C=!o.multiSelectedIds.has(w);if(m.shiftKey&&o.lastMultiClickedAvatarId&&o.lastMultiClickedAvatarId!==w){const P=Array.from(t.querySelectorAll(".st-pw-persona-list .st-pw-persona-item[data-avatar-id]")),M=P.findIndex(W=>W.getAttribute("data-avatar-id")===o.lastMultiClickedAvatarId),U=P.findIndex(W=>W.getAttribute("data-avatar-id")===w);if(M!==-1&&U!==-1){const[W,J]=M<U?[M,U]:[U,M];for(let O=W;O<=J;O++){const I=P[O].getAttribute("data-avatar-id");I&&(C?o.multiSelectedIds.add(I):o.multiSelectedIds.delete(I))}}}C?o.multiSelectedIds.add(w):o.multiSelectedIds.delete(w),o.lastMultiClickedAvatarId=w,pe();return}t.id==="stm_pw_wardrobe_modal"&&n(w)}})}),t.querySelectorAll(".st-pw-fav-btn").forEach(c=>{c.addEventListener("click",m=>{m.stopPropagation();const w=c.getAttribute("data-avatar-id");if(!w)return;const C=nt(w);C.favorite=!C.favorite,D(),r()})}),t.querySelectorAll(".st-pw-use-persona-btn, .st-pw-detail-switch-btn").forEach(c=>{c.addEventListener("click",async m=>{m.stopPropagation();const w=c.getAttribute("data-avatar-id");w&&(o.selectedAvatarId=w,await ue(w))})}),t.querySelectorAll(".st-pw-act-jump-book").forEach(c=>{c.addEventListener("click",()=>{const m=c.getAttribute("data-book");Le(m,{fromWardrobeModal:!0})})}),t.querySelectorAll(".st-pw-act-popup-book").forEach(c=>{c.addEventListener("click",()=>{const m=c.getAttribute("data-book");qs(m)})}),!e)return;const k=e.meta,y=c=>{if(c){if(c==="__new__"){Lt({mode:"create_group",preselectedIds:[e.avatarId]});return}else if(c==="__clear_all__")Wt(k,[]);else{const m=c.replace(/^add:/,"").trim();if(!m)return;s.groups.includes(m)||s.groups.push(m),Vt(k,m)}F(),D(),r()}};t.querySelector("#st_pw_detail_group")?.addEventListener("change",c=>{const m=c.target.value;c.target.value="",y(m)}),t.querySelector(".st-pw-pick-detail-group")?.addEventListener("click",c=>{te(t,{title:"添加人设分组",search:"搜索分组",returnFocus:c.currentTarget,choices:be(t.querySelector(".st-pw-detail-group-options")?.content.querySelectorAll("option")),onPick:y})}),t.querySelectorAll(".st-pw-group-chip-remove").forEach(c=>{c.addEventListener("click",m=>{m.stopPropagation();const w=c.getAttribute("data-group");w&&(ne(k,w),F(),D(),r())})}),t.querySelectorAll(".st-pw-group-chip-jump").forEach(c=>{c.addEventListener("click",()=>{const m=c.getAttribute("data-group");m&&(o.activeFilter=`group:${m}`,o.collapsedSections.delete(`group:${m}`),$t(),r())})});const $=t.querySelector(".st-pw-persona-tag-input"),v=t.querySelector(".st-pw-persona-add-tag"),b=t.querySelector(".st-pw-persona-tag-list");if($&&v&&b){let c;const m=()=>{b.innerHTML=Ga(k.tags)},w=(C,P=!1)=>{if($.hidden)return;clearTimeout(c);const M=$.value;$.value="",M.trim()&&(k.tags=[...new Set([...k.tags,...M.split(/[,，]/).map(W=>W.trim()).filter(Boolean)])],D(),F());const U=()=>{!$.isConnected||document.activeElement===$||($.hidden=!0,v.setAttribute("aria-expanded","false"),m())};P?c=setTimeout(U,240):U()};v.addEventListener("click",()=>{clearTimeout(c),$.hidden=!1,v.setAttribute("aria-expanded","true"),$.focus()}),$.addEventListener("blur",()=>w(!0,!0)),$.addEventListener("keydown",C=>{C.isComposing||!["Enter","Escape"].includes(C.key)||(C.preventDefault(),C.stopPropagation(),C.key==="Escape"&&($.value=""),$.blur())}),b.addEventListener("click",C=>{const P=C.target.closest(".st-pw-remove-persona-tag");P&&(k.tags=k.tags.filter(M=>M!==P.dataset.tag),D(),F(),m())})}t.querySelector("#st_pw_detail_tags")?.addEventListener("change",c=>{k.tags=c.target.value.split(/[,，]/).map(m=>m.trim()).filter(Boolean),D(),r()}),t.querySelector("#st_pw_bind_current_char_btn")?.addEventListener("click",async c=>{const m=c.currentTarget.getAttribute("data-char");m&&await Tt(e.avatarId,m)});const _=async c=>{if(!c)return;const m=c==="__custom__"?await re("手动输入角色卡名称","",{placeholder:"输入要绑定的角色卡名称…"})||"":c;m.trim()&&await Tt(e.avatarId,m.trim())};t.querySelector("#st_pw_bind_char_select")?.addEventListener("change",c=>{const m=c.target.value;c.target.value="",_(m)}),t.querySelector(".st-pw-pick-detail-character")?.addEventListener("click",c=>{te(t,{title:"选择角色卡加入该角色组",search:"搜索角色卡",returnFocus:c.currentTarget,choices:be(t.querySelector(".st-pw-detail-character-options")?.content.querySelectorAll("option")),onPick:m=>void _(m)})}),t.querySelectorAll(".st-pw-chip-remove").forEach(c=>{c.addEventListener("click",()=>{const m=c.getAttribute("data-char");m&&Zt(e.avatarId,m)})}),t.querySelectorAll(".st-pw-char-chip-jump").forEach(c=>{c.addEventListener("click",()=>{const m=c.getAttribute("data-char");m&&(o.activeFilter=`char:${m}`,r())})}),t.querySelectorAll(".st-pw-open-book-choice").forEach(c=>{c.addEventListener("click",()=>{const m=t.querySelector("#"+c.dataset.bookSelect);if(!m)return;const w=m.id==="st_pw_primary_book_select",C=be(m.options).filter(P=>w||P.value);te(t,{title:w?"选择主世界书":"选择附加世界书",search:"搜索世界书",choices:C,selected:m.value,returnFocus:c,onPick:P=>{m.value=P,c.querySelector("span").textContent=m.selectedOptions[0]?.textContent||"",m.dispatchEvent(new Event("change",{bubbles:!0}))}})})}),t.querySelector("#st_pw_primary_book_select")?.addEventListener("change",c=>{const m=c.target.value;Ce(e.avatarId,{lorebook:m})}),t.querySelector("#st_pw_add_extra_book_btn")?.addEventListener("click",()=>{const c=t.querySelector("#st_pw_add_extra_book_select")?.value?.trim();c&&(k.extraWorldbooks.some(m=>m.name===c)||(k.extraWorldbooks.push({name:c,enabled:!0}),D(),r()))}),t.querySelectorAll(".st-pw-toggle-extra-book").forEach(c=>{c.addEventListener("change",m=>{const w=Number(m.target.getAttribute("data-idx"));k.extraWorldbooks[w]&&(k.extraWorldbooks[w].enabled=m.target.checked,D(),r())})}),t.querySelectorAll(".st-pw-remove-extra-book").forEach(c=>{c.addEventListener("click",()=>{const m=Number(c.getAttribute("data-idx"));k.extraWorldbooks.splice(m,1),D(),r()})}),t.querySelector("#st_pw_add_trait_btn")?.addEventListener("click",()=>{k.traits.push({id:`trait_${Date.now()}`,title:`设定 #${k.traits.length+1}`,content:"",enabled:!0,triggerMode:"always",keywords:""}),o.expandedTraitIdx=k.traits.length-1,D(),r()}),t.querySelectorAll(".st-pw-trait-enable").forEach(c=>{c.addEventListener("change",m=>{const w=Number(m.target.getAttribute("data-idx"));k.traits[w]&&(k.traits[w].enabled=m.target.checked,D(),r())})}),t.querySelectorAll(".st-pw-trait-toggle-mode").forEach(c=>{c.addEventListener("click",()=>{const m=Number(c.getAttribute("data-idx"));k.traits[m]&&(k.traits[m].triggerMode=k.traits[m].triggerMode==="keyword"?"always":"keyword",o.expandedTraitIdx=m,D(),r())})}),t.querySelectorAll(".st-pw-trait-expand").forEach(c=>{c.addEventListener("click",()=>{const m=Number(c.getAttribute("data-idx"));o.expandedTraitIdx=o.expandedTraitIdx===m?null:m,r()})}),t.querySelectorAll(".st-pw-trait-title").forEach(c=>{c.addEventListener("change",m=>{const w=Number(m.target.getAttribute("data-idx"));k.traits[w]&&(k.traits[w].title=m.target.value.trim(),D(),r())})}),t.querySelectorAll(".st-pw-trait-keywords").forEach(c=>{c.addEventListener("change",m=>{const w=Number(m.target.getAttribute("data-idx"));k.traits[w]&&(k.traits[w].keywords=m.target.value,D())})}),t.querySelectorAll(".st-pw-trait-content").forEach(c=>{c.addEventListener("change",m=>{const w=Number(m.target.getAttribute("data-idx"));k.traits[w]&&(k.traits[w].content=m.target.value,D())})}),t.querySelectorAll(".st-pw-trait-delete").forEach(c=>{c.addEventListener("click",()=>{const m=Number(c.getAttribute("data-idx"));k.traits.splice(m,1),o.expandedTraitIdx===m&&(o.expandedTraitIdx=null),D(),r()})});const E=t.querySelector(".st-pw-profile-editor"),L=t.querySelector("#st_pw_base_description"),N=t.querySelector("#st_pw_private_note");if(E&&L&&N){const c=()=>{o.wardrobeDraft={id:e.avatarId,noteTab:L.hidden,desc:L.value,note:N.value}};E.querySelectorAll("[data-st-pw-editor-tab]").forEach(m=>{m.addEventListener("click",()=>{const w=m.dataset.stPwEditorTab==="note";L.hidden=w,N.hidden=!w,E.querySelectorAll("[data-st-pw-editor-tab]").forEach(C=>{C.setAttribute("aria-pressed",String(C===m))}),c()})}),L.addEventListener("input",c),N.addEventListener("input",c)}t.querySelector("#st_pw_save_base_desc_btn")?.addEventListener("click",async c=>{const m=t.querySelector("#st_pw_base_description")?.value??"",w=t.querySelector("#st_pw_private_note")?.value??"",C=c.currentTarget;C.disabled=!0;try{if(!await Ce(e.avatarId,{description:m})){globalThis.toastr?.error?.("人设描述未保存，请重试");return}k.note=w,D(),globalThis.toastr?.success?.("已保存")}finally{C.disabled=!1}}),E||t.querySelector("#st_pw_private_note")?.addEventListener("change",c=>{k.note=c.target.value,D()}),t.querySelector(".st-pw-save-preset-btn")?.addEventListener("click",async()=>{const c=`状态 #${(k.presets?.length||0)+1}`,m=await re("保存状态快照预设",c,{subtitle:"例如：日常态 / 战斗态 / IF线"});if(!m||!m.trim())return;const w=await qa(e,m.trim());w&&(k.presets.push(w),k.activePresetId=w.id,D(),r(),globalThis.toastr?.success?.(`已保存状态快照「${w.name}」`))}),t.querySelector(".st-pw-clone-variant-btn")?.addEventListener("click",async()=>{await Je(e)}),t.querySelectorAll(".st-pw-apply-preset-btn").forEach(c=>{c.addEventListener("click",async m=>{m.stopPropagation();const w=c.getAttribute("data-preset-id");w&&await Ee(e,w)})}),t.querySelectorAll(".st-pw-overwrite-preset-btn").forEach(c=>{c.addEventListener("click",async m=>{m.stopPropagation();const w=c.getAttribute("data-preset-id"),C=k.presets.findIndex(U=>U.id===w);if(C===-1)return;const P=k.presets[C],M=await qa(e,P.name,P.id);M&&(k.presets[C]=M,k.activePresetId=M.id,D(),r(),globalThis.toastr?.success?.(`已用当前状态更新快照「${M.name}」`))})}),t.querySelectorAll(".st-pw-preset-to-variant-btn").forEach(c=>{c.addEventListener("click",async m=>{m.stopPropagation();const w=c.getAttribute("data-preset-id"),C=k.presets.find(P=>P.id===w);C&&await Je(e,{fromPreset:C})})}),t.querySelectorAll(".st-pw-delete-preset-btn").forEach(c=>{c.addEventListener("click",async m=>{m.stopPropagation();const w=c.getAttribute("data-preset-id"),C=k.presets.find(P=>P.id===w);C&&await St("删除状态快照",`确定删除状态快照「${C.name}」吗？`)&&(k.presets=k.presets.filter(P=>P.id!==w),k.activePresetId===w&&(k.activePresetId=""),D(),r())})}),t.querySelectorAll(".st-pw-toggle-stats-detail-btn").forEach(c=>{c.addEventListener("click",m=>{m.stopPropagation(),o.showStatsDetail=!o.showStatsDetail,r()})}),t.querySelectorAll(".st-pw-reset-user-stats-btn").forEach(c=>{c.addEventListener("click",async m=>{m.stopPropagation(),await St("清空使用统计记录",`确定清空「${e.name}」的使用统计记录吗？`)&&(k.usageStats={chats:{},extraLiveMs:0},D(),r())})})}async function Ws(){const t=at().find(n=>n.isActive);let e=[];try{e=Q().chat||[]}catch{}const{blocks:a,summary:s}=await Ua(e);let r=document.querySelector("#st_pw_preview_modal");r||(r=document.createElement("div"),r.id="st_pw_preview_modal",r.className="st-pw-modal-backdrop",document.body.appendChild(r)),Bt(r),r.classList.remove("st-pw-hidden"),r.innerHTML=`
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
  `,r.querySelector(".st-pw-close-preview-btn")?.addEventListener("click",()=>{r.classList.add("st-pw-hidden")})}function Va(t,e,a,s,r,n,i=!1){const l=Z().sortBy||"default";let d=o.activeFilter;const u=i?{global:b=>!b.isLukerCharacterOnly,dedicated:b=>b.isLukerCharacterOnly,fav:b=>b.meta.favorite,chatted:b=>{const _=kt(b.avatarId);return _.chatCount>0||_.durationMs>0}}[d]:null;if(u){t=t.filter(u);const b=new Set(t.map(L=>L.avatarId)),_=L=>b.has(L.avatarId),E=L=>L.map(N=>({...N,members:N.members.filter(_)})).filter(N=>N.members.length);a=E(a),s=E(s),r=r.filter(_),d="all"}const p=!n||i&&o.wardrobeSearchFolding;if(d==="fav"){const b=lt(t.filter(_=>_.meta.favorite&&ht(_,n)),l);return b.length?`<div class="st-pw-flat-list-body">${b.map(_=>Ct(_,e)).join("")}</div>`:'<div class="st-pw-empty-state">暂无收藏的 User</div>'}if(d==="global"){const b=lt(t.filter(_=>!_.isLukerCharacterOnly&&ht(_,n)),l);return b.length?`<div class="st-pw-flat-list-body">${b.map(_=>Ct(_,e)).join("")}</div>`:'<div class="st-pw-empty-state">无匹配的全局人设</div>'}if(d==="dedicated"){const b=lt(t.filter(_=>_.isLukerCharacterOnly&&ht(_,n)),l);return b.length?`<div class="st-pw-flat-list-body">${b.map(_=>Ct(_,e)).join("")}</div>`:'<div class="st-pw-empty-state">无匹配的卡内专属人设</div>'}if(d==="chatted"){const b=lt(t.filter(_=>{const E=kt(_.avatarId);return(E.chatCount>0||E.durationMs>0)&&ht(_,n)}),l);return b.length?`<div class="st-pw-flat-list-body">${b.map(_=>Ct(_,e)).join("")}</div>`:'<div class="st-pw-empty-state">暂无有聊天记录的 User，可在左侧列表工具点「扫描统计」回溯</div>'}const h=[],f=new Map;for(const b of a)if(!b.isCurrentChar&&b.members.length===1){const _=b.members[0].avatarId;f.set(_,(f.get(_)||0)+1)}const A=new Map,g=(b,{isNested:_=!1}={})=>{const E=o.batchAssignTarget?.type==="character"&&o.batchAssignTarget?.name.toLowerCase()===b.name.toLowerCase(),L=lt(b.members.filter(c=>ht(c,n)),l);if(n&&L.length===0)return"";const N=p&&o.collapsedSections.has(b.id);return`
      <div class="st-pw-folder-section ${_?"st-pw-subfolder-section":""}" data-section-id="${S(b.id)}">
        <div class="st-pw-folder-header">
          <div class="st-pw-folder-title-wrap st-pw-folder-toggle" data-section-id="${S(b.id)}">
            <i class="fa-solid fa-chevron-${N?"right":"down"} st-pw-folder-arrow"></i>
            ${b.avatarUrl?`<img class="st-pw-folder-char-avatar" src="${S(b.avatarUrl)}" loading="lazy" decoding="async" alt="" onerror="this.style.display='none'" />`:'<i class="fa-solid fa-user-tag st-pw-folder-icon"></i>'}
            <span class="st-pw-folder-name" title="${S(b.name)}">${q(b.name)}</span>
            <span class="st-pw-folder-count">${b.members.length}</span>
            ${b.isCurrentChar?'<span class="st-pw-tiny-tag">当前角色</span>':""}
          </div>
          <div class="st-pw-folder-actions">
            ${o.multiSelectMode&&!N&&L.length>0?'<button type="button" class="st-pw-link-btn st-pw-multi-select-section" title="全选或取消本组所有可见人设">全选本组</button>':""}
            <button type="button" class="st-pw-icon-btn st-pw-open-batch-char" data-char-name="${S(b.name)}" title="勾选/管理绑定到此角色下的多个 User">
              <i class="fa-solid fa-user-plus"></i>
            </button>
          </div>
        </div>
        ${E?Wa("character",b.name,t):""}
        ${N?"":`<div class="st-pw-folder-body">${L.length?L.map(c=>Ct(c,e)).join(""):'<div class="st-pw-muted-hint">无匹配项</div>'}</div>`}
      </div>
    `},k=[],y=new Set;let $=0;for(const b of a){if(d!=="all"&&d!==b.id)continue;if(d===b.id||b.isCurrentChar){const E=g(b,{isNested:!1});E&&h.push(E);continue}if(!(o.batchAssignTarget?.type==="character"&&o.batchAssignTarget?.name.toLowerCase()===b.name.toLowerCase())&&b.members.length===1&&(f.get(b.members[0].avatarId)||0)>=3){const E=b.members[0];A.set(E.avatarId,E);continue}const _=g(b,{isNested:!0});if(_){k.push(_),$++;for(const E of b.members)y.add(E.avatarId)}}if(d==="all"&&A.size>0){const b=lt([...A.values()].filter(_=>ot(_.meta).length===0&&ht(_,n)),l);if(b.length>0){const _=p&&o.collapsedSections.has("multi_char_general");for(const E of b)y.add(E.avatarId);$++,k.push(`
        <div class="st-pw-folder-section st-pw-subfolder-section" data-section-id="multi_char_general">
          <div class="st-pw-folder-header">
            <div class="st-pw-folder-title-wrap st-pw-folder-toggle" data-section-id="multi_char_general">
              <i class="fa-solid fa-chevron-${_?"right":"down"} st-pw-folder-arrow"></i>
              <i class="fa-solid fa-users-gear st-pw-folder-icon"></i>
              <span class="st-pw-folder-name">多角色通用绑定</span>
              <span class="st-pw-folder-count">${b.length}</span>
            </div>
            ${o.multiSelectMode&&!_&&b.length>0?'<div class="st-pw-folder-actions"><button type="button" class="st-pw-link-btn st-pw-multi-select-section">全选本组</button></div>':""}
          </div>
          ${_?"":`<div class="st-pw-folder-body">${b.map(E=>Ct(E,e)).join("")}</div>`}
        </div>
      `)}}if(d==="all"&&k.length>0){const b=p&&o.collapsedSections.has("other_chars_archive");h.push(`
      <div class="st-pw-folder-section st-pw-parent-folder-section st-pw-char-archive-section" data-section-id="other_chars_archive">
        <div class="st-pw-folder-header">
          <div class="st-pw-folder-title-wrap st-pw-folder-toggle" data-section-id="other_chars_archive">
            <i class="fa-solid fa-chevron-${b?"right":"down"} st-pw-folder-arrow"></i>
            <i class="fa-solid fa-masks-theater st-pw-folder-icon"></i>
            <span class="st-pw-folder-name">其他角色绑定</span>
            <span class="st-pw-folder-count">${y.size}</span>
            <span class="st-pw-tiny-tag">${$}组</span>
          </div>
        </div>
        ${b?"":`<div class="st-pw-subfolders-wrap">${k.join("")}</div>`}
      </div>
    `)}const v=(b,{displayTitle:_=b.name,isSubfolder:E=!1,idx:L=0,total:N=1,allowReorder:c=!1}={})=>{const m=lt(b.members.filter(P=>ht(P,n)),l);if(n&&m.length===0)return"";const w=p&&o.collapsedSections.has(b.id),C=o.batchAssignTarget?.type==="group"&&o.batchAssignTarget?.name===b.name;return`
      <div class="st-pw-folder-section ${E?"st-pw-subfolder-section":""}" data-section-id="${S(b.id)}">
        <div class="st-pw-folder-header">
          <div class="st-pw-folder-title-wrap st-pw-folder-toggle" data-section-id="${S(b.id)}">
            <i class="fa-solid fa-chevron-${w?"right":"down"} st-pw-folder-arrow"></i>
            <i class="fa-${b.isSameNameGroup?"solid fa-user-group":E?"solid fa-folder-tree":"regular fa-folder"} st-pw-folder-icon"></i>
            <span class="st-pw-folder-name" title="${S(_)}">${q(_)}</span>
            <span class="st-pw-folder-count">${b.members.length}</span>
            ${b.isSameNameGroup?'<span class="st-pw-tiny-tag st-pw-samename-tag" title="同名 User 自动聚合分组">同名</span>':""}
          </div>
          <div class="st-pw-folder-actions">
            ${o.multiSelectMode&&!w&&m.length>0?'<button type="button" class="st-pw-link-btn st-pw-multi-select-section" title="全选或取消本组所有可见人设">全选本组</button>':""}
            ${i&&o.multiSelectMode?"":i?he("分组操作："+_,`
              <button type="button" class="st-pw-open-reorder" data-order-parent="${S(E?rt(b.name).parent:"")}"><i aria-hidden="true" class="fa-solid fa-arrows-up-down"></i><span>调整分组顺序</span></button>
              <button type="button" class="st-pw-move-group-btn" data-group-name="${S(b.name)}" data-move-dir="top"><i aria-hidden="true" class="fa-solid fa-angles-up"></i><span>置顶此分组</span></button>
              <button type="button" class="st-pw-open-batch-group" data-group-name="${S(b.name)}"><i aria-hidden="true" class="fa-solid fa-user-plus"></i><span>添加成员</span></button>
              <button type="button" class="st-pw-rename-group-btn" data-group-name="${S(b.name)}"><i aria-hidden="true" class="fa-solid fa-pen"></i><span>重命名</span></button>
              <button type="button" class="st-pw-delete-group-btn st-pw-danger" data-group-name="${S(b.name)}"><i aria-hidden="true" class="fa-solid fa-trash-can"></i><span>删除分组</span></button>`):`
            ${c&&L>1?`<button type="button" class="st-pw-icon-btn st-pw-move-group-btn" data-group-name="${S(b.name)}" data-move-dir="top" title="置顶此分组"><i class="fa-solid fa-angles-up"></i></button>`:""}
            ${c&&L>0?`<button type="button" class="st-pw-icon-btn st-pw-move-group-btn" data-group-name="${S(b.name)}" data-move-dir="up" title="上移分组"><i class="fa-solid fa-arrow-up"></i></button>`:""}
            ${c&&L<N-1?`<button type="button" class="st-pw-icon-btn st-pw-move-group-btn" data-group-name="${S(b.name)}" data-move-dir="down" title="下移分组"><i class="fa-solid fa-arrow-down"></i></button>`:""}
            <button type="button" class="st-pw-icon-btn st-pw-open-batch-group" data-group-name="${S(b.name)}" title="编辑分组（可设上级大类、改名、批量增减组员）">
              <i class="fa-solid fa-user-plus"></i>
            </button>
            <button type="button" class="st-pw-icon-btn st-pw-rename-group-btn" data-group-name="${S(b.name)}" title="编辑分组名称与所属上级大类">
              <i class="fa-solid fa-pen"></i>
            </button>
            <button type="button" class="st-pw-icon-btn st-pw-delete-group-btn" data-group-name="${S(b.name)}" title="删除分组">
              <i class="fa-solid fa-trash-can"></i>
            </button>`}
          </div>
        </div>
        ${C?Wa("group",b.name,t):""}
        ${w?"":`<div class="st-pw-folder-body">${m.length?m.map(P=>Ct(P,e,{currentGroupName:b.name})).join(""):`<div class="st-pw-muted-hint">组内暂无 User，${i?"在分组菜单里添加成员":"点右上角小人图标可批量勾选加入"}</div>`}</div>`}
      </div>
    `};if(d.startsWith("group:")){const b=s.find(_=>_.id===d);if(b){const _=v(b,{displayTitle:b.name,isSubfolder:!1,allowReorder:!1});_&&h.push(_)}}else if(d==="all"||d.startsWith("gparent:")){const b=Gt(s),_=d==="all"&&b.length>1;for(let E=0;E<b.length;E++){const L=b[E];if(d.startsWith("gparent:")&&d!==L.sectionId)continue;if(L.kind==="leaf"){const C=v(L.group,{displayTitle:L.group.name,isSubfolder:!1,idx:E,total:b.length,allowReorder:_});C&&h.push(C);continue}const N=L.directGroup?lt(L.directGroup.members.filter(C=>ht(C,n)),l):[],c=[],m=L.children.length>1;for(let C=0;C<L.children.length;C++){const P=L.children[C],M=v(P.group,{displayTitle:P.childName,isSubfolder:!0,idx:C,total:L.children.length,allowReorder:m});M&&c.push(M)}if(n&&N.length===0&&c.length===0)continue;const w=p&&(i||d!==L.sectionId)&&o.collapsedSections.has(L.sectionId);h.push(`
        <div class="st-pw-folder-section st-pw-parent-folder-section" data-section-id="${S(L.sectionId)}">
          <div class="st-pw-folder-header st-pw-parent-folder-header">
            <div class="st-pw-folder-title-wrap st-pw-folder-toggle" data-section-id="${S(L.sectionId)}">
              <i class="fa-solid fa-chevron-${w?"right":"down"} st-pw-folder-arrow"></i>
              <i class="fa-solid fa-folder${w?"":"-open"} st-pw-folder-icon"></i>
              <span class="st-pw-folder-name">${q(L.parentName)}</span>
              <span class="st-pw-folder-count">${L.uniqueCount}</span>
              <span class="st-pw-tiny-tag">${L.children.length}子组</span>
            </div>
            <div class="st-pw-folder-actions">
              ${i&&o.multiSelectMode?"":i?he("分组操作："+L.parentName,`
                <button type="button" class="st-pw-open-reorder"><i aria-hidden="true" class="fa-solid fa-arrows-up-down"></i><span>调整分组顺序</span></button>
                <button type="button" class="st-pw-open-reorder" data-order-parent="${S(L.parentName)}"><i aria-hidden="true" class="fa-solid fa-list-ol"></i><span>调整子组顺序</span></button>
                <button type="button" class="st-pw-move-parent-group-btn" data-parent-name="${S(L.parentName)}" data-move-dir="top"><i aria-hidden="true" class="fa-solid fa-angles-up"></i><span>置顶此大类</span></button>
                <button type="button" class="st-pw-add-subgroup-btn" data-parent-name="${S(L.parentName)}"><i aria-hidden="true" class="fa-solid fa-folder-plus"></i><span>新建子组</span></button>
                <button type="button" class="st-pw-rename-parent-group-btn" data-parent-name="${S(L.parentName)}"><i aria-hidden="true" class="fa-solid fa-pen"></i><span>编辑大类</span></button>
                <button type="button" class="st-pw-delete-parent-group-btn st-pw-danger" data-parent-name="${S(L.parentName)}"><i aria-hidden="true" class="fa-solid fa-trash-can"></i><span>删除大类</span></button>`):`
              ${_&&E>1?`<button type="button" class="st-pw-icon-btn st-pw-move-parent-group-btn" data-parent-name="${S(L.parentName)}" data-move-dir="top" title="置顶此大类"><i class="fa-solid fa-angles-up"></i></button>`:""}
              ${_&&E>0?`<button type="button" class="st-pw-icon-btn st-pw-move-parent-group-btn" data-parent-name="${S(L.parentName)}" data-move-dir="up" title="上移大类"><i class="fa-solid fa-arrow-up"></i></button>`:""}
              ${_&&E<b.length-1?`<button type="button" class="st-pw-icon-btn st-pw-move-parent-group-btn" data-parent-name="${S(L.parentName)}" data-move-dir="down" title="下移大类"><i class="fa-solid fa-arrow-down"></i></button>`:""}
              <button type="button" class="st-pw-icon-btn st-pw-add-subgroup-btn" data-parent-name="${S(L.parentName)}" title="在「${S(L.parentName)}」下新建子分组">
                <i class="fa-solid fa-folder-plus"></i>
              </button>
              <button type="button" class="st-pw-icon-btn st-pw-rename-parent-group-btn" data-parent-name="${S(L.parentName)}" title="编辑大类「${S(L.parentName)}」（改名 / 批量勾选已有分组并入或移出）">
                <i class="fa-solid fa-pen"></i>
              </button>
              <button type="button" class="st-pw-icon-btn st-pw-delete-parent-group-btn" data-parent-name="${S(L.parentName)}" title="删除大类「${S(L.parentName)}」及其子分组">
                <i class="fa-solid fa-trash-can"></i>
              </button>`}
            </div>
          </div>
          ${w?"":`
                ${N.length>0?`<div class="st-pw-folder-body">${N.map(C=>Ct(C,e,{currentGroupName:L.parentName})).join("")}</div>`:""}
                <div class="st-pw-subfolders-wrap">${c.join("")}</div>
              `}
        </div>
      `)}}if(d==="all"||d==="ungrouped"){const b=lt(r.filter(_=>ht(_,n)),l);if(a.length===0&&s.length===0)return b.length?`<div class="st-pw-flat-list-body">${b.map(_=>Ct(_,e)).join("")}</div>`:'<div class="st-pw-empty-state">无匹配人设</div>';if(b.length>0||d==="ungrouped"){const _=o.collapsedSections.has("ungrouped");h.push(`
        <div class="st-pw-folder-section" data-section-id="ungrouped">
          <div class="st-pw-folder-header">
            <div class="st-pw-folder-title-wrap st-pw-folder-toggle" data-section-id="ungrouped">
              <i class="fa-solid fa-chevron-${_?"right":"down"} st-pw-folder-arrow"></i>
              <span class="st-pw-folder-name st-pw-muted">未分组</span>
              <span class="st-pw-folder-count">${b.length}</span>
            </div>
            ${o.multiSelectMode&&!_&&b.length>0?'<div class="st-pw-folder-actions"><button type="button" class="st-pw-link-btn st-pw-multi-select-section" title="一键全选未分组人设">全选本组</button></div>':""}
          </div>
          ${_?"":`<div class="st-pw-folder-body">${b.map(E=>Ct(E,e)).join("")}</div>`}
        </div>
      `)}}return h.length?h.join(""):'<div class="st-pw-empty-state">无匹配人设</div>'}function It({forceRight:t=!1}={}){const e=Z(),a=document.querySelector("#PersonaManagement .persona_management_left_column"),s=document.querySelector("#st_pw_inline_left_panel"),r=document.querySelector("#st_pw_native_persona_helper");if(!e.enhanceNativePersonaPanel){Se(a),s?.remove(),r?.remove();return}const n=at(),i=n.find(I=>I.isActive)||null,l=ze(),d=Kt(),u=At()?.name||"",{characterGroups:p,customGroups:h,ungroupedMembers:f,sameNameBuckets:A}=Qt(n);if(o.activeFilter.startsWith("char:")&&!p.some(I=>I.id===o.activeFilter)&&(o.activeFilter="all"),o.activeFilter.startsWith("group:")&&!h.some(I=>I.id===o.activeFilter)&&(o.activeFilter="all"),o.activeFilter.startsWith("gparent:")){const I=o.activeFilter.slice(8);h.some(R=>rt(R.name).parent===I)||(o.activeFilter="all")}const g=i||n.find(I=>I.avatarId===o.selectedAvatarId)||n[0]||null;g&&!o.selectedAvatarId&&(o.selectedAvatarId=g.avatarId);const k=document.querySelector("#PersonaManagement"),y=document.querySelector("#PersonaManagement .persona_management_right_column");if(a){let I=s;if(I||(I=document.createElement("div"),I.id="st_pw_inline_left_panel",I.className="st-pw-inline-left-panel",a.insertBefore(I,a.firstChild)),Dt(I),!(!t&&document.activeElement&&I.contains(document.activeElement)&&document.activeElement.tagName==="SELECT"))if(o.useRawNativeLeftList){Se(a);const R=`
          <div class="st-pw-raw-mode-bar">
            <span class="st-pw-muted">当前为原生平铺列表</span>
            <button type="button" class="menu_button st-pw-mini-btn st-pw-toggle-raw-list-btn">
              <i class="fa-solid fa-folder-tree"></i> 切回分组接管视图
            </button>
          </div>
        `;(I.childElementCount===0||o.lastLeftRenderedHtml!==R)&&(o.lastLeftRenderedHtml=R,I.innerHTML=R,I.querySelector(".st-pw-toggle-raw-list-btn")?.addEventListener("click",()=>{o.useRawNativeLeftList=!1,It({forceRight:!0})}))}else{Ve(a);const R=o.searchQuery.trim().toLowerCase(),V=document.activeElement&&document.activeElement.id==="st_pw_inline_search_input",G=V?document.activeElement.selectionStart:null,vt=`
          ${Fa({mode:"inline",searchId:"st_pw_inline_search_input",charSelectId:"st_pw_inline_char_group_select",hostChars:d,currentCharName:u,settings:e,sameNameBuckets:A})}

          ${Oa(n,p,h,f)}
          ${ja(e,d,u,l)}

          <div class="st-pw-persona-list st-pw-inline-persona-list is-view-${S(e.viewMode||"standard")}">
            ${Va(n,g?.avatarId,p,h,f,R)}
          </div>
        `;if(I.childElementCount===0||vt!==o.lastLeftRenderedHtml){const dt=I.querySelector(".st-pw-inline-persona-list"),et=dt?dt.scrollTop:o.savedInlineListScrollTop,T=k?k.scrollTop:0,H=a?a.scrollTop:0,Y=I.offsetHeight;if(Y>0&&(I.style.minHeight=`${Y}px`),o.lastLeftRenderedHtml=vt,I.innerHTML=vt,V){const it=I.querySelector("#st_pw_inline_search_input");it&&(it.focus({preventScroll:!0}),typeof G=="number"&&it.setSelectionRange(G,G))}const z=I.querySelector("#st_pw_inline_search_input");let st=!1;z?.addEventListener("compositionstart",()=>{st=!0}),z?.addEventListener("compositionend",it=>{st=!1,o.searchQuery=it.target.value,o.savedInlineListScrollTop=0,It()}),z?.addEventListener("input",it=>{o.searchQuery=it.target.value,!(st||it.isComposing)&&(o.savedInlineListScrollTop=0,It())}),I.querySelector(".st-pw-inline-create-btn")?.addEventListener("click",()=>{document.querySelector("#create_dummy_persona")?.click()}),I.querySelector(".st-pw-inline-upload-btn")?.addEventListener("click",async()=>{await Qe({targetAvatarId:""})}),I.querySelector(".st-pw-toggle-raw-list-btn")?.addEventListener("click",async()=>{o.useRawNativeLeftList=!0,It({forceRight:!0});try{await o.hostPersonasModule?.getUserAvatars?.(!0,pt())}catch{}}),sa(I,g,n),I.querySelectorAll(".st-pw-persona-item").forEach(it=>{it.addEventListener("click",async gt=>{if(o.multiSelectMode||gt.target.closest(".st-pw-fav-btn")||gt.target.closest(".st-pw-use-persona-btn"))return;const ut=it.getAttribute("data-avatar-id");ut&&(o.selectedAvatarId=ut,o.expandedTraitIdx=null,await ue(ut),B())})});const ct=I.querySelector(".st-pw-inline-persona-list");ct&&(ct.scrollTop=et,ct.addEventListener("scroll",()=>{o.savedInlineListScrollTop=ct.scrollTop},{passive:!0})),a&&(a.scrollTop=H),k&&(k.scrollTop=T),requestAnimationFrame(()=>{I.style.minHeight="",ct&&Math.abs(ct.scrollTop-et)>2&&(ct.scrollTop=et),k&&Math.abs(k.scrollTop-T)>2&&(k.scrollTop=T)})}}}const $=document.querySelector("#persona_controls")||document.querySelector("#persona_description_lorebook")||document.querySelector("#persona_description");if(!$||!g)return;let v=r;if(v||(v=document.createElement("div"),v.id="st_pw_native_persona_helper",v.className="st-pw-inline-right-workbench"),v.className="st-pw-inline-right-workbench",$.id==="persona_description"?v.nextElementSibling!==$&&$.insertAdjacentElement("beforebegin",v):v.previousElementSibling!==$&&$.insertAdjacentElement("afterend",v),!t&&document.activeElement&&v.contains(document.activeElement)&&(document.activeElement.tagName==="INPUT"||document.activeElement.tagName==="TEXTAREA"||document.activeElement.tagName==="SELECT")&&document.activeElement.type!=="checkbox")return;const b=g.meta,_=g.lorebook||"",E=u&&b.boundCharacters.some(I=>I.toLowerCase()===u.toLowerCase()),L=d.filter(I=>!b.boundCharacters.some(R=>R.toLowerCase()===I.name.toLowerCase())),N=jt("right:binding"),c=jt("right:worldbooks"),m=jt("right:traits"),w=b.extraWorldbooks.filter(I=>I.enabled).length,C=b.traits.filter(I=>I.enabled).length,P=ot(b),M=`${P.length===0?"未分组":P.length===1?`组:${P[0]}`:`${P.length}组:${P[0]}+`} · 绑${b.boundCharacters.length}卡`,U=`
    <!-- 0. 使用足迹统计（聊过几个角色卡 · 几个聊天档 · 聊了多久） -->
    ${Ba(g)}

    <!-- 1. 分组、标签与角色分组绑定 -->
    <div class="st-pw-block ${N?"is-block-collapsed":""}">
      <div class="st-pw-block-header">
        ${Pt("right:binding","分组与绑定角色卡",M)}
        <div class="st-pw-inline-header-btns">
          ${!N&&u&&!E?`<button type="button" id="st_pw_bind_current_char_btn" class="menu_button st-pw-mini-btn" data-char="${S(u)}">+ 绑到当前角色「${q(u)}」</button>`:""}
          <button type="button" class="menu_button st-pw-mini-btn st-pw-preview-active-prompt-btn">生效预览</button>
          <button type="button" class="menu_button st-pw-mini-btn st-pw-native-wardrobe-btn" title="打开独立双栏大窗口">独立窗口</button>
        </div>
      </div>

      ${N?"":`
            <div class="st-pw-detail-meta-inputs">
              <input type="text" id="st_pw_detail_tags" class="text_pole" placeholder="标签 (逗号分隔)" value="${S(b.tags.join(", "))}" />
            </div>

            ${ea(g,e)}

            ${Ha(g,L,u)}
          `}
    </div>

    <!-- 1.5 变体克隆 & 状态快照预设 -->
    ${za(g)}

    <!-- 2. 世界书绑定（主世界书 + 附加世界书） -->
    <div class="st-pw-block ${c?"is-block-collapsed":""}">
      <div class="st-pw-block-header">
        ${Pt("right:worldbooks","世界书绑定",`${_?`主:${_}`:"未绑主书"}${w?` · +${w}书`:""}`)}
      </div>
      ${c?"":`
            <div class="st-pw-wb-bind-row">
              <span class="st-pw-field-label">主世界书</span>
              <select id="st_pw_primary_book_select" class="text_pole st-pw-flex-select">
                <option value="">— 未绑定 —</option>
                ${l.map(I=>`<option value="${S(I)}" ${_===I?"selected":""}>${q(I)}</option>`).join("")}
              </select>
              <button type="button" class="menu_button st-pw-mini-btn st-pw-act-popup-book" data-book="${S(_)}" ${_?"":"disabled"}>
                查看条目
              </button>
              <button type="button" class="menu_button st-pw-mini-btn st-pw-act-jump-book" data-book="${S(_)}" ${_?"":"disabled"}>
                跳转编辑器
              </button>
            </div>

            <div class="st-pw-wb-bind-row">
              <span class="st-pw-field-label">附加书</span>
              <select id="st_pw_add_extra_book_select" class="text_pole st-pw-flex-select">
                <option value="">添加额外关联世界书…</option>
                ${l.filter(I=>I!==_&&!b.extraWorldbooks.some(R=>R.name===I)).map(I=>`<option value="${S(I)}">${q(I)}</option>`).join("")}
              </select>
              <button type="button" id="st_pw_add_extra_book_btn" class="menu_button st-pw-mini-btn">添加</button>
            </div>

            ${b.extraWorldbooks.length>0?`
                  <div class="st-pw-compact-rows">
                    ${b.extraWorldbooks.map((I,R)=>`
                          <div class="st-pw-compact-row ${I.enabled?"":"is-disabled"}" data-idx="${R}">
                            <input type="checkbox" class="st-pw-toggle-extra-book" data-idx="${R}" ${I.enabled?"checked":""} />
                            <span class="st-pw-row-main-text">${q(I.name)}</span>
                            <button type="button" class="menu_button st-pw-mini-btn st-pw-act-popup-book" data-book="${S(I.name)}">条目</button>
                            <button type="button" class="menu_button st-pw-mini-btn st-pw-act-jump-book" data-book="${S(I.name)}">跳转</button>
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
        ${Pt("right:traits",`随身设定 (${C}/${b.traits.length})`,`${C}/${b.traits.length} 启用${b.note?" · 有备注":""}`)}
        ${m?"":'<button type="button" id="st_pw_add_trait_btn" class="menu_button st-pw-mini-btn">+ 添加设定</button>'}
      </div>
      ${m?"":`
            ${b.traits.length===0?'<div class="st-pw-muted-hint">可添加随该 User 独立开关的补充设定片段（支持常驻或关键词触发）。</div>':`
                  <div class="st-pw-compact-rows">
                    ${b.traits.map((I,R)=>{const V=o.expandedTraitIdx===R,G=I.triggerMode==="keyword";return`
                          <div class="st-pw-trait-row ${I.enabled?"":"is-disabled"}" data-idx="${R}">
                            <div class="st-pw-compact-row">
                              <input type="checkbox" class="st-pw-trait-enable" data-idx="${R}" ${I.enabled?"checked":""} />
                              <button type="button" class="st-pw-mode-tag ${G?"is-keyword":"is-constant"} st-pw-trait-toggle-mode" data-idx="${R}" title="点击切换常驻 / 关键词">
                                <span class="st-pw-dot"></span>${G?"关键词":"常驻"}
                              </button>
                              <span class="st-pw-row-main-text st-pw-trait-expand" data-idx="${R}">
                                ${q(I.title||`设定 #${R+1}`)}
                                ${G&&I.keywords?`<small class="st-pw-muted"> (${q(I.keywords)})</small>`:""}
                              </span>
                              <button type="button" class="st-pw-icon-btn st-pw-trait-expand" data-idx="${R}">
                                <i class="fa-solid fa-chevron-${V?"up":"down"}"></i>
                              </button>
                              <button type="button" class="st-pw-icon-btn st-pw-trait-delete" data-idx="${R}" title="删除">
                                <i class="fa-solid fa-xmark"></i>
                              </button>
                            </div>
                            ${V?`
                                  <div class="st-pw-trait-editor">
                                    <div class="st-pw-form-grid">
                                      <input type="text" class="text_pole st-pw-trait-title" data-idx="${R}" placeholder="标题" value="${S(I.title)}" />
                                      <input type="text" class="text_pole st-pw-trait-keywords" data-idx="${R}" placeholder="触发关键词（逗号分隔，仅关键词模式生效）" value="${S(I.keywords||"")}" />
                                    </div>
                                    <textarea class="text_pole st-pw-trait-content" data-idx="${R}" rows="4" placeholder="设定内容…">${q(I.content||"")}</textarea>
                                  </div>
                                `:""}
                          </div>
                        `}).join("")}
                  </div>
                `}
            <div class="st-pw-inline-note-row">
              <input type="text" id="st_pw_private_note" class="text_pole" placeholder="私密备注（仅自己可见，不发给 AI）…" value="${S(b.note)}" />
            </div>
          `}
    </div>
  `;if(v.childElementCount>0&&U===o.lastRightRenderedHtml)return;const W=k?k.scrollTop:0,J=y?y.scrollTop:0,O=v.offsetHeight;O>0&&(v.style.minHeight=`${O}px`),o.lastRightRenderedHtml=U,v.innerHTML=U,Dt(v),v.querySelector(".st-pw-native-wardrobe-btn")?.addEventListener("click",()=>{Ie(g.avatarId)}),sa(v,g,n),y&&(y.scrollTop=J),k&&(k.scrollTop=W),requestAnimationFrame(()=>{v.style.minHeight="",k&&Math.abs(k.scrollTop-W)>2&&(k.scrollTop=W)})}function B(){$e();const t=at().find(r=>r.isActive),e=document.querySelector("#st_pw_drawer_active_user"),a=document.querySelector("#st_pw_drawer_primary_book"),s=document.querySelector("#st_pw_drawer_extra_summary");if(e){const r=t?ot(t.meta):[];e.textContent=t?`${t.name}${r.length?` (${r.join(" / ")})`:""}`:"未检测到"}if(a&&(a.textContent=t?.lorebook||"未绑定"),s){const r=t?t.meta.extraWorldbooks.filter(i=>i.enabled).length:0,n=t?t.meta.traits.filter(i=>i.enabled).length:0;s.textContent=`${r} 附加书 · ${n} 随身设定`}It(),Et()}function Hs(t,{isBoundToChar:e=!1,isHighlighted:a=!1,showUnlinkBtn:s=!1,selectedAvatarId:r=""}={}){const n=t.meta.extraWorldbooks.filter(f=>f.enabled).length,i=t.meta.traits.filter(f=>f.enabled).length,l=Array.isArray(t.meta.presets)?t.meta.presets:[],d=kt(t.avatarId),u=d.charCount>0||d.chatCount>0||d.durationMs>0,p=Ot(t.avatarId),h=r&&r===t.avatarId;return`
    <div class="st-pw-persona-item st-pw-picker-card ${h?"is-selected":""} ${t.isActive?"is-active-user":""}" data-avatar-id="${S(t.avatarId)}">
      <img class="st-pw-item-avatar b-loaded loaded" src="${S(t.avatarUrl)}" data-real-src="${S(t.avatarUrl)}" data-no-lazy="1" data-loaded="true" data-avatar-id="${S(t.avatarId)}" data-fallback-src="${S(p)}" decoding="async" alt="" />
      <div class="st-pw-item-main">
        <div class="st-pw-item-title-line">
          <span class="st-pw-item-name">${q(t.name)}</span>
          ${va(t.meta)}
          ${a?'<span class="st-pw-tiny-tag st-pw-used-tag" title="本聊天档内曾使用过此 User">本档曾用</span>':""}
          ${t.isActive?'<span class="st-pw-tiny-tag">当前</span>':""}
        </div>
        <div class="st-pw-item-sub-line">
          ${t.lorebook?`<span class="st-pw-item-book">${q(t.lorebook)}</span>`:'<span class="st-pw-muted">未绑书</span>'}
          ${n?`<span>+${n}书</span>`:""}
          ${i?`<span>· ${i}设定</span>`:""}
          ${u?`<span class="st-pw-usage-badge">· ${d.charCount}角/${d.chatCount}档/${je(d.durationMs)}</span>`:""}
          ${t.meta.note?`<span class="st-pw-muted">· ${q(t.meta.note)}</span>`:""}
        </div>
        ${l.length>0?`
              <div class="st-pw-picker-preset-row">
                ${l.map(f=>`
                      <button type="button" class="st-pw-picker-preset-pill ${t.meta.activePresetId===f.id?"is-active-preset":""}" data-avatar-id="${S(t.avatarId)}" data-preset-id="${S(f.id)}" title="选用此 User 并立即切换至状态快照「${S(f.name)}」">
                        <i class="fa-solid fa-bolt"></i> ${q(f.name)}
                      </button>
                    `).join("")}
              </div>
            `:""}
      </div>
      <div class="st-pw-item-actions">
        <button type="button" class="st-pw-fav-btn ${t.meta.favorite?"is-fav":""}" data-avatar-id="${S(t.avatarId)}" title="收藏">
          <i class="fa-${t.meta.favorite?"solid":"regular"} fa-star"></i>
        </button>
        ${s&&e?`
              <button type="button" class="st-pw-icon-btn st-pw-picker-unlink-one" data-avatar-id="${S(t.avatarId)}" title="从当前角色移出此绑定">
                <i class="fa-solid fa-link-slash"></i>
              </button>
            `:""}
        <button type="button" class="menu_button st-pw-mini-btn ${h?"st-pw-primary-btn":""} st-pw-picker-choose-btn" data-avatar-id="${S(t.avatarId)}">
          ${h?"✓ 已选":"选用"}
        </button>
      </div>
    </div>
  `}function ra(t,{title:e="选择本次聊天 User 人设",subtitle:a="",currentChar:s=null,connectedIds:r=[],highlightedIds:n=new Set,selectedAvatarId:i="",compactEmbed:l=!1,hasRemoveAllBtn:d=!1,onSelect:u=null,onKeepCurrent:p=null,onRemoveAll:h=null,onOpenWardrobe:f=null}={}){if(!t)return;const A=Z(),g=String(s?.name||"").trim();let k="",y=!1,$=new Set(o.collapsedSections);const v=L=>{const N=new Set(r.filter(Boolean));if(g){const c=g.toLowerCase();for(const m of L)m.meta.boundCharacters.some(w=>w.toLowerCase()===c)&&N.add(m.avatarId)}return N},b=at();let _=v(b).size>0?"char_bound":"all";function E(){const L=at(),N=L.find(T=>T.isActive)||null,c=v(L),{customGroups:m}=Qt(L),w=A.sortBy||"default",C=A.viewMode||"standard",P=k.trim().toLowerCase(),M=Gt(m);_==="char_bound"&&c.size===0&&(_="all"),_.startsWith("group:")&&!m.some(T=>T.id===_)&&(_=c.size>0?"char_bound":"all"),_.startsWith("gparent:")&&!M.some(T=>T.kind==="parent"&&T.sectionId===_)&&(_=c.size>0?"char_bound":"all");const U=L.filter(T=>T.meta.favorite).length,W=L.filter(T=>{const H=kt(T.avatarId);return H.chatCount>0||H.durationMs>0}).length,J=document.activeElement&&t.contains(document.activeElement)&&document.activeElement.classList.contains("st-pw-picker-search"),O=J?document.activeElement.selectionStart:null,I=t.querySelector(".st-pw-picker-list"),R=I?I.scrollTop:0;let V="";const G=T=>Hs(T,{isBoundToChar:c.has(T.avatarId),isHighlighted:n.has(T.avatarId),showUnlinkBtn:!!g,selectedAvatarId:i});if(_==="char_bound"){const T=lt(L.filter(H=>c.has(H.avatarId)&&ht(H,P)),w);V=T.length?`<div class="st-pw-flat-list-body">${T.map(G).join("")}</div>`:'<div class="st-pw-empty-state">无匹配的绑定人设，可切换上方「全部」或分组标签选用其他 User</div>'}else if(_==="fav"){const T=lt(L.filter(H=>H.meta.favorite&&ht(H,P)),w);V=T.length?`<div class="st-pw-flat-list-body">${T.map(G).join("")}</div>`:'<div class="st-pw-empty-state">暂无收藏的 User</div>'}else if(_==="chatted"){const T=lt(L.filter(H=>{const Y=kt(H.avatarId);return(Y.chatCount>0||Y.durationMs>0)&&ht(H,P)}),w);V=T.length?`<div class="st-pw-flat-list-body">${T.map(G).join("")}</div>`:'<div class="st-pw-empty-state">暂无有聊天记录的 User</div>'}else if(_.startsWith("gparent:")){const T=_.slice(8),H=lt(L.filter(Y=>ot(Y.meta).some(z=>rt(z).parent===T)&&ht(Y,P)),w);V=H.length?`<div class="st-pw-flat-list-body">${H.map(G).join("")}</div>`:'<div class="st-pw-empty-state">该大类下无匹配 User</div>'}else if(_.startsWith("group:")){const T=m.find(Y=>Y.id===_),H=lt((T?T.members:[]).filter(Y=>ht(Y,P)),w);V=H.length?`<div class="st-pw-flat-list-body">${H.map(G).join("")}</div>`:'<div class="st-pw-empty-state">该分组下无匹配 User</div>'}else if(!P&&m.length>0){const T=[];if(c.size>0&&g){const z=`picker_char:${g}`,st=$.has(z),ct=lt(L.filter(it=>c.has(it.avatarId)),w);T.push(`
            <div class="st-pw-folder-section" data-section-id="${S(z)}">
              <div class="st-pw-folder-header">
                <div class="st-pw-folder-title-wrap st-pw-picker-folder-toggle" data-section-id="${S(z)}">
                  <i class="fa-solid fa-chevron-${st?"right":"down"} st-pw-folder-arrow"></i>
                  <i class="fa-solid fa-user-tag st-pw-folder-icon"></i>
                  <span class="st-pw-folder-name">${q(g)}（当前角色绑定）</span>
                  <span class="st-pw-folder-count">${ct.length}</span>
                </div>
              </div>
              ${st?"":`<div class="st-pw-folder-body">${ct.map(G).join("")}</div>`}
            </div>
          `)}for(const z of M)if(z.kind==="leaf"){const st=z.group,ct=$.has(st.id),it=lt(st.members,w);if(it.length===0)continue;T.push(`
              <div class="st-pw-folder-section" data-section-id="${S(st.id)}">
                <div class="st-pw-folder-header">
                  <div class="st-pw-folder-title-wrap st-pw-picker-folder-toggle" data-section-id="${S(st.id)}">
                    <i class="fa-solid fa-chevron-${ct?"right":"down"} st-pw-folder-arrow"></i>
                    <i class="fa-${st.isSameNameGroup?"solid fa-user-group":"regular fa-folder"} st-pw-folder-icon"></i>
                    <span class="st-pw-folder-name">${q(st.name)}</span>
                    <span class="st-pw-folder-count">${it.length}</span>
                    ${st.isSameNameGroup?'<span class="st-pw-tiny-tag st-pw-samename-tag">同名</span>':""}
                  </div>
                </div>
                ${ct?"":`<div class="st-pw-folder-body">${it.map(G).join("")}</div>`}
              </div>
            `)}else{if(z.uniqueCount===0)continue;const st=$.has(z.sectionId),ct=z.directGroup?lt(z.directGroup.members,w):[],it=z.children.map(gt=>{const ut=lt(gt.group.members,w);if(ut.length===0)return"";const ee=$.has(gt.group.id);return`
                  <div class="st-pw-folder-section st-pw-subfolder-section" data-section-id="${S(gt.group.id)}">
                    <div class="st-pw-folder-header">
                      <div class="st-pw-folder-title-wrap st-pw-picker-folder-toggle" data-section-id="${S(gt.group.id)}">
                        <i class="fa-solid fa-chevron-${ee?"right":"down"} st-pw-folder-arrow"></i>
                        <i class="fa-solid fa-folder-tree st-pw-folder-icon"></i>
                        <span class="st-pw-folder-name">${q(gt.childName)}</span>
                        <span class="st-pw-folder-count">${ut.length}</span>
                      </div>
                    </div>
                    ${ee?"":`<div class="st-pw-folder-body">${ut.map(G).join("")}</div>`}
                  </div>
                `}).filter(Boolean).join("");T.push(`
              <div class="st-pw-folder-section st-pw-parent-folder-section" data-section-id="${S(z.sectionId)}">
                <div class="st-pw-folder-header st-pw-parent-folder-header">
                  <div class="st-pw-folder-title-wrap st-pw-picker-folder-toggle" data-section-id="${S(z.sectionId)}">
                    <i class="fa-solid fa-chevron-${st?"right":"down"} st-pw-folder-arrow"></i>
                    <i class="fa-solid fa-folder${st?"":"-open"} st-pw-folder-icon"></i>
                    <span class="st-pw-folder-name">${q(z.parentName)}</span>
                    <span class="st-pw-folder-count">${z.uniqueCount}</span>
                    <span class="st-pw-tiny-tag">${z.children.length}子组</span>
                  </div>
                </div>
                ${st?"":`
                      ${ct.length?`<div class="st-pw-folder-body">${ct.map(G).join("")}</div>`:""}
                      <div class="st-pw-subfolders-wrap">${it}</div>
                    `}
              </div>
            `)}const H=new Set(m.flatMap(z=>z.members.map(st=>st.avatarId))),Y=lt(L.filter(z=>!H.has(z.avatarId)&&!c.has(z.avatarId)),w);if(Y.length>0){const z=$.has("picker_ungrouped");T.push(`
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
          `)}V=T.length?T.join(""):'<div class="st-pw-empty-state">暂无人设</div>'}else{const T=lt(L.filter(H=>ht(H,P)),w);V=T.length?`<div class="st-pw-flat-list-body">${T.map(G).join("")}</div>`:'<div class="st-pw-empty-state">无匹配人设</div>'}if(t.innerHTML=`
      <div class="st-pw-picker-wrap ${l?"is-compact-embed":""}">
        ${l?"":`
              <div class="st-pw-picker-header">
                <div class="st-pw-picker-title-group">
                  ${s?.avatarUrl?`<img class="st-pw-picker-char-avatar" src="${S(s.avatarUrl)}" alt="" onerror="this.style.display='none'" />`:'<i class="fa-solid fa-masks-theater st-pw-picker-icon"></i>'}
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
          <input type="text" class="text_pole st-pw-picker-search st-pw-themed-search" placeholder="搜索 User、分组、标签、世界书…" value="${S(k)}" autocomplete="off" />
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
                <button type="button" class="st-pw-filter-pill ${_==="char_bound"?"active":""}" data-picker-tab="char_bound">
                  <i class="fa-solid fa-star"></i> 当前角色绑定 (${c.size})
                </button>
              `:""}
          <button type="button" class="st-pw-filter-pill ${_==="all"?"active":""}" data-picker-tab="all">
            全部 (${L.length})
          </button>
          ${W>0?`<button type="button" class="st-pw-filter-pill ${_==="chatted"?"active":""}" data-picker-tab="chatted">已聊过 (${W})</button>`:""}
          ${U>0?`<button type="button" class="st-pw-filter-pill ${_==="fav"?"active":""}" data-picker-tab="fav">收藏 (${U})</button>`:""}
          ${M.length<=3&&m.length<=4?M.map(T=>T.kind==="parent"?`
                        <button type="button" class="st-pw-filter-pill ${_===T.sectionId?"active":""}" data-picker-tab="${S(T.sectionId)}">
                          <i class="fa-solid fa-folder-open"></i> ${q(T.parentName)} (${T.uniqueCount})
                        </button>
                      `:`
                        <button type="button" class="st-pw-filter-pill ${_===T.group.id?"active":""}" data-picker-tab="${S(T.group.id)}">
                          ${q(T.group.name)} (${T.group.members.length})
                        </button>
                      `).join(""):`
                <select class="text_pole st-pw-char-filter-select st-pw-picker-group-select ${_.startsWith("group:")||_.startsWith("gparent:")?"is-active-select":""}">
                  <option value="all">按分组筛选 (${m.length})…</option>
                  ${M.map(T=>{if(T.kind==="leaf")return`<option value="${S(T.group.id)}" ${_===T.group.id?"selected":""}>📁 ${q(T.group.name)} (${T.group.members.length})</option>`;const H=`<option value="${S(T.sectionId)}" ${_===T.sectionId?"selected":""}>📁 ${q(T.parentName)} · 全部 (${T.uniqueCount})</option>`,Y=T.children.map(z=>`<option value="${S(z.group.id)}" ${_===z.group.id?"selected":""}>　├ 📂 ${q(z.childName)} (${z.group.members.length})</option>`).join("");return H+Y}).join("")}
                </select>
              `}
        </div>

        <div class="st-pw-persona-list st-pw-picker-list is-view-${S(C)}">
          ${V}
        </div>

        <div class="st-pw-picker-footer">
          <div class="st-pw-picker-footer-left">
            ${g?`
                  <label class="st-pw-picker-bind-chk" title="勾选后，若从「全部」或其他分组选用了尚未绑定此角色的 User，会自动将其加入「${S(g)}」的角色组">
                    <input type="checkbox" class="st-pw-picker-auto-bind" ${y?"checked":""} />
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
    `,Dt(t),J){const T=t.querySelector(".st-pw-picker-search");T&&(T.focus({preventScroll:!0}),typeof O=="number"&&T.setSelectionRange(O,O))}const vt=t.querySelector(".st-pw-picker-list");vt&&R>0&&(vt.scrollTop=R);const dt=t.querySelector(".st-pw-picker-search");dt?.addEventListener("keydown",T=>{T.key==="Enter"&&(T.preventDefault(),T.stopPropagation())});let et=!1;dt?.addEventListener("compositionstart",()=>{et=!0}),dt?.addEventListener("compositionend",T=>{et=!1,k=T.target.value,E()}),dt?.addEventListener("input",T=>{k=T.target.value,!(et||T.isComposing)&&E()}),t.querySelector(".st-pw-picker-sort")?.addEventListener("change",T=>{A.sortBy=T.target.value||"default",T.target.blur?.(),D(),F(),E()}),t.querySelectorAll(".st-pw-view-seg-btn[data-view-mode]").forEach(T=>{T.addEventListener("click",H=>{H.stopPropagation(),A.viewMode=T.getAttribute("data-view-mode")||"standard",D(),F(),E()})}),t.querySelectorAll("[data-picker-tab]").forEach(T=>{T.addEventListener("click",H=>{H.stopPropagation(),_=T.getAttribute("data-picker-tab")||"all",E()})}),t.querySelector(".st-pw-picker-group-select")?.addEventListener("change",T=>{_=T.target.value||"all",T.target.blur?.(),E()}),t.querySelectorAll(".st-pw-picker-folder-toggle").forEach(T=>{T.addEventListener("click",H=>{H.stopPropagation();const Y=T.getAttribute("data-section-id");Y&&($.has(Y)?$.delete(Y):$.add(Y),E())})}),t.querySelector(".st-pw-picker-auto-bind")?.addEventListener("change",T=>{y=!!T.target.checked}),t.querySelectorAll(".st-pw-fav-btn").forEach(T=>{T.addEventListener("click",H=>{H.stopPropagation();const Y=T.getAttribute("data-avatar-id");if(!Y)return;const z=nt(Y);z.favorite=!z.favorite,D(),F(),E()})}),t.querySelectorAll(".st-pw-picker-unlink-one").forEach(T=>{T.addEventListener("click",async H=>{H.stopPropagation();const Y=T.getAttribute("data-avatar-id");!Y||!g||(await Zt(Y,g),E())})}),t.querySelectorAll(".st-pw-picker-preset-pill").forEach(T=>{T.addEventListener("click",async H=>{H.stopPropagation();const Y=T.getAttribute("data-avatar-id"),z=T.getAttribute("data-preset-id")||"";Y&&await u?.({avatarId:Y,presetId:z,autoBind:y})})}),t.querySelectorAll(".st-pw-picker-card").forEach(T=>{T.addEventListener("click",async H=>{if(H.target.closest(".st-pw-fav-btn")||H.target.closest(".st-pw-picker-unlink-one")||H.target.closest(".st-pw-picker-preset-pill"))return;H.stopPropagation();const Y=T.getAttribute("data-avatar-id");Y&&await u?.({avatarId:Y,presetId:"",autoBind:y})})}),t.querySelector(".st-pw-picker-keep-btn")?.addEventListener("click",T=>{T.stopPropagation(),p?.()}),t.querySelector(".st-pw-picker-remove-all-btn")?.addEventListener("click",T=>{T.stopPropagation(),h?.()}),t.querySelector(".st-pw-picker-open-wardrobe-btn")?.addEventListener("click",T=>{T.stopPropagation(),f?.()})}E()}async function we({avatarId:t,presetId:e="",autoBind:a=!1,charName:s="",lockToChatIfEnabled:r=!0}={}){if(t){if(await yt(),a&&s&&await Tt(t,s,{skipRefresh:!0}),await ue(t,{allowChatAutoLock:r}),e){const n=at().find(i=>i.avatarId===t);n&&await Ee(n,e)}if(r)try{const n=Q();typeof o.hostPersonasModule?.lockPersona=="function"?await o.hostPersonasModule.lockPersona("chat"):typeof o.hostPersonasModule?.setPersonaLockState=="function"?await o.hostPersonasModule.setPersonaLockState(!0,"chat"):n.chatMetadata&&typeof n.chatMetadata=="object"&&(n.chatMetadata.persona=t,n.saveMetadataDebounced?.()),n.chatMetadata&&typeof n.chatMetadata=="object"&&!n.chatMetadata.persona&&(n.chatMetadata.persona=t,n.saveMetadataDebounced?.())}catch{}F(),B()}}function fe(t){let e=null,a,s=!1;try{e=Q().powerUserSettings||globalThis.power_user,e&&e.default_persona&&(a=e.default_persona,s=!0,e.default_persona=null)}catch{}const r=()=>{s&&e&&!e.default_persona&&(e.default_persona=a)};try{const i=(Q()?.Popup||o.hostPopupModule?.Popup)?.util?.popups?.find(l=>l?.dlg===t);if(i&&typeof i.complete=="function"){Promise.resolve(i.complete(null)).finally(()=>{setTimeout(r,35)});return}}catch{}const n=t.querySelector(".popup-button-ok");if(n)n.click();else try{t.close?.()}catch{}setTimeout(r,35)}function Bs(t){if(!(t instanceof HTMLElement)||t.dataset.stPwTaken==="1"||!Z().takeoverChatPersonaSelector)return;const e=t.querySelector(".popup-content"),a=e?.querySelector(".persona-list.avatars_inline");if(!e||!a)return;t.dataset.stPwTaken="1";const s=new Map,r=new Set;if(a.querySelectorAll('.avatar[data-type="persona"][data-pid]').forEach(p=>{const h=String(p.getAttribute("data-pid")||"").trim();h&&(s.set(h,p),p.classList.contains("is_active")&&r.add(h))}),o.pendingNewChatPersonaChoice&&o.pendingNewChatPersonaChoice.confirmed&&o.pendingNewChatPersonaChoice.suppressPopupUntil>Date.now()){const p=o.pendingNewChatPersonaChoice;p.consumedByPopup=!0,o.pendingNewChatPersonaChoice=null,t.style.display="none",t.style.opacity="0",t.style.pointerEvents="none",setTimeout(async()=>{p.autoBind&&p.charName&&await Tt(p.avatarId,p.charName,{skipRefresh:!0});const h=s.get(p.avatarId);h?(h.click(),setTimeout(async()=>{if(nt(p.avatarId).lastUsedAt=Date.now(),p.presetId&&!p.appliedFallback){const f=at().find(A=>A.avatarId===p.avatarId);f&&await Ee(f,p.presetId)}D(),B()},50)):(fe(t),p.appliedFallback||setTimeout(async()=>{await we({avatarId:p.avatarId,presetId:p.presetId,autoBind:!1,charName:p.charName,lockToChatIfEnabled:!0})},40))},0);return}const n=At(),i=t.querySelector('.popup-controls .popup-button-custom[data-result="2"]'),l=e.querySelector("h3")?.textContent?.trim()||"";t.classList.add("st-pw-chat-picker-dialog"),Array.from(e.children).forEach(p=>{p instanceof HTMLElement&&(p.style.display="none")});const d=document.createElement("div");d.className="st-pw-chat-picker-host",d.addEventListener("mousedown",p=>p.stopPropagation()),d.addEventListener("touchstart",p=>p.stopPropagation(),{passive:!0}),e.appendChild(d);const u=n?.name?`为「${n.name}」选择聊天 User`:l||"选择聊天 User 人设";ra(d,{title:u,subtitle:s.size>0?`已关联 ${s.size} 套人设，也可切到全部分组任选`:"",currentChar:n,connectedIds:[...s.keys()],highlightedIds:r,hasRemoveAllBtn:!!i,onSelect:async({avatarId:p,presetId:h,autoBind:f})=>{f&&n?.name&&await Tt(p,n.name,{skipRefresh:!0});const A=s.get(p);A?(A.click(),setTimeout(async()=>{try{if(nt(p).lastUsedAt=Date.now(),h){const g=at().find(k=>k.avatarId===p);g&&await Ee(g,h)}D(),B()}catch{}},60)):(fe(t),setTimeout(async()=>{await we({avatarId:p,presetId:h,autoBind:!1,charName:n?.name||"",lockToChatIfEnabled:!0})},40))},onKeepCurrent:()=>{fe(t)},onRemoveAll:async()=>{if(n?.name){const p=n.name.toLowerCase();for(const h of at())h.meta.boundCharacters.some(f=>f.toLowerCase()===p)&&(h.meta.boundCharacters=h.meta.boundCharacters.filter(f=>f.toLowerCase()!==p));D(),F()}i?i.click():fe(t),setTimeout(()=>B(),50)},onOpenWardrobe:()=>{fe(t),setTimeout(()=>Jt(),40)}})}function zs(t){if(!(t instanceof HTMLElement)||t.dataset.stPwNewChatEnhanced==="1"||!Z().takeoverChatPersonaSelector)return;const e=t.querySelector("#del_chat_checkbox"),a=t.querySelector(".popup-content");if(!e||!a)return;t.dataset.stPwNewChatEnhanced="1",o.pendingNewChatPersonaChoice=null;const s=At();let r=!1,n="",i="",l=!1;const d=document.createElement("div");d.className="st-pw-newchat-inline-box",d.addEventListener("mousedown",p=>p.stopPropagation()),d.addEventListener("touchstart",p=>p.stopPropagation(),{passive:!0}),a.appendChild(d),t.querySelector(".popup-button-ok")?.addEventListener("click",()=>{n&&(o.pendingNewChatPersonaChoice={avatarId:n,presetId:i,autoBind:l,charName:s?.name||"",confirmed:!0,consumedByPopup:!1,appliedFallback:!1,suppressPopupUntil:Date.now()+5e3})},!0),t.querySelector(".popup-button-cancel")?.addEventListener("click",()=>{o.pendingNewChatPersonaChoice=null}),t.addEventListener("cancel",()=>{o.pendingNewChatPersonaChoice=null});function u(){const p=at(),h=p.find(k=>k.isActive)||p[0]||null,f=n&&p.find(k=>k.avatarId===n)||h,A=i&&f?(f.meta?.presets||[]).find(k=>k.id===i):null,g=s?.name?p.filter(k=>k.meta.boundCharacters.some(y=>y.toLowerCase()===s.name.toLowerCase())).length:0;if(t.classList.toggle("st-pw-newchat-expanded-dialog",r),d.innerHTML=`
      <div class="st-pw-newchat-bar ${n?"has-explicit-choice":""}">
        <div class="st-pw-newchat-cur">
          ${f?`<img class="st-pw-newchat-avatar b-loaded loaded" src="${S(f.avatarUrl)}" data-avatar-id="${S(f.avatarId)}" data-fallback-src="${S(Ot(f.avatarId))}" alt="" />`:""}
          <div class="st-pw-newchat-info">
            <div class="st-pw-newchat-label">
              ${n?"已选新档 User：":"新聊天 User："}<strong>${q(f?.name||"默认")}</strong>
              ${A?`<span class="st-pw-tiny-tag">⚡ ${q(A.name)}</span>`:""}
            </div>
            <div class="st-pw-newchat-sub">
              ${!n&&g>=2?`该角色绑有 ${g} 套人设（点确定后将弹出人设选择，也可在此提前选定）`:f?.lorebook?`主世界书：${q(f.lorebook)}`:"可点右侧按分组切换新档人设"}
            </div>
          </div>
        </div>
        <button type="button" class="menu_button st-pw-mini-btn st-pw-newchat-toggle-btn">
          <i class="fa-solid fa-id-card-clip"></i> ${r?"收起列表 ▴":"按分组选人设 ▾"}
        </button>
      </div>
      ${r?'<div class="st-pw-newchat-picker-mount"></div>':""}
    `,Dt(d),d.querySelector(".st-pw-newchat-toggle-btn")?.addEventListener("click",k=>{k.stopPropagation(),r=!r,u()}),r){const k=d.querySelector(".st-pw-newchat-picker-mount");ra(k,{currentChar:s,selectedAvatarId:n||h?.avatarId||"",compactEmbed:!0,onSelect:async({avatarId:y,presetId:$,autoBind:v})=>{n=y,i=$||"",l=!!v,r=!1,u()}})}}u()}function Gs(t,e=[]){let a=document.querySelector("#st_pw_chat_picker_modal");a||(a=document.createElement("div"),a.id="st_pw_chat_picker_modal",a.className="st-pw-modal-backdrop",document.body.appendChild(a)),aa(a),Bt(a),a.classList.remove("st-pw-hidden"),a.innerHTML=`
    <div class="st-pw-wb-dialog st-pw-standalone-picker-dialog" role="dialog" aria-modal="true">
      <div class="st-pw-chat-picker-host"></div>
    </div>
  `;const s=a.querySelector(".st-pw-chat-picker-host");ra(s,{title:t?.name?`为「${t.name}」选择本次聊天 User`:"选择聊天 User 人设",subtitle:e.length>0?`检测到 ${e.length} 套关联人设`:"",currentChar:t,connectedIds:e.map(r=>r.avatarId),onSelect:async({avatarId:r,presetId:n,autoBind:i})=>{a.classList.add("st-pw-hidden"),await we({avatarId:r,presetId:n,autoBind:i,charName:t?.name||"",lockToChatIfEnabled:!0})},onKeepCurrent:()=>{a.classList.add("st-pw-hidden")},onOpenWardrobe:()=>{a.classList.add("st-pw-hidden"),Jt()}})}function Ka(t){t instanceof HTMLElement&&t.matches?.("dialog.popup")&&(t.querySelector(".persona-list.avatars_inline")?Bs(t):t.querySelector("#del_chat_checkbox")&&zs(t))}function Vs(){if(o.popupObserver||typeof MutationObserver!="function"||!document.body)return;try{document.querySelectorAll("dialog.popup").forEach(e=>Ka(e))}catch{}const t=new MutationObserver(e=>{for(const a of e)for(const s of a.addedNodes||[])s instanceof HTMLElement&&Ka(s)});try{t.observe(document.body,{childList:!0}),o.popupObserver=t,o.disposers.push(()=>{t.disconnect(),o.popupObserver=null})}catch{}}function Ks(){Ht(),B();const t=Z();if(o.pendingNewChatPersonaChoice&&o.pendingNewChatPersonaChoice.confirmed&&o.pendingNewChatPersonaChoice.suppressPopupUntil>Date.now()){const e=o.pendingNewChatPersonaChoice;setTimeout(async()=>{e.consumedByPopup||e.appliedFallback||(e.appliedFallback=!0,await we({avatarId:e.avatarId,presetId:e.presetId,autoBind:e.autoBind,charName:e.charName,lockToChatIfEnabled:!0}))},320);return}try{const e=At();if(!e?.name)return;const a=at().filter(s=>s.meta.boundCharacters.some(r=>r.toLowerCase()===e.name.toLowerCase()));if(typeof o.hostPersonasModule?.setCharacterDedicatedPersonaEntries=="function"&&a.length>=1){const s=Q();if(a.length>=2&&e.avatar){const l=(s.characters||[]).find(d=>d?.avatar===e.avatar);l&&de(l).length>0&&o.hostPersonasModule.setCharacterDedicatedPersonaEntries(e.avatar,[],{restoreRemovedToGlobal:!0}).catch(()=>{})}const r=(Array.isArray(s.chat)?s.chat:[]).some(l=>l?.is_user),n=!!s.chatMetadata?.persona,i=`${e.avatar||e.name}::${s.chatId||""}`;if(!r&&!n&&o.lastLukerPromptedChatKey!==i){if(a.length>=2&&t.takeoverChatPersonaSelector){o.lastLukerPromptedChatKey=i,setTimeout(()=>{document.querySelector("dialog.st-pw-chat-picker-dialog[open]")||Gs(e,a)},90);return}if(a.length===1&&t.autoSwitchOnCharacterChat){o.lastLukerPromptedChatKey=i,setTimeout(()=>{we({avatarId:a[0].avatarId,charName:e.name,lockToChatIfEnabled:!0})},90);return}}}if(!t.autoSwitchOnCharacterChat)return;if(a.length>0&&!a.some(s=>s.isActive)){const s=a.map(r=>r.name).join(" / ");globalThis.toastr?.info?.(`当前角色「${e.name}」组内有 ${a.length} 套人设：${s}`)}}catch{}}function Ys(){try{const t=Q(),{SlashCommandParser:e,SlashCommand:a,SlashCommandArgument:s,ARGUMENT_TYPE:r}=t;if(!e?.addCommandObject||!a?.fromProps||e.commands?.pwardrobe)return;e.addCommandObject(a.fromProps({name:"pwardrobe",aliases:["userwardrobe"],callback:async(n,i)=>{const l=String(i??"").trim();if(!l)return Jt(),"";const d=at().find(u=>u.name.toLowerCase()===l.toLowerCase()||u.avatarId.toLowerCase()===l.toLowerCase());return d?(await ue(d.avatarId),d.name):(Jt(),"")},unnamedArgumentList:s?.fromProps?[s.fromProps({description:"User 名字（留空打开管理面板）",typeList:r?.STRING?[r.STRING]:["string"],isRequired:!1})]:[],helpString:"<div>打开 User 人设管理，或直接按名字切换当前 User。</div>"}))}catch(t){console.warn(`[${tt}] 注册斜杠命令跳过:`,t)}}async function Ya(t){const e=String(t||"").trim();if(!e)return;const a=[`User Avatars/${encodeURIComponent(e)}`];try{const s=Q();typeof s.getThumbnailUrl=="function"&&!o.personaThumbnailUnsupported&&a.push(s.getThumbnailUrl("persona",e))}catch{}await Promise.all(a.map(s=>fetch(s,{cache:"reload"}).catch(()=>{})))}function Qs(){const t="__TAURITAVERN_HANDLE_BACK__";if(globalThis[t]?._stPwWrapped||!Me()&&typeof globalThis[t]!="function")return;const e=typeof globalThis[t]=="function"?globalThis[t]:null,a=()=>ba()?e?!!e():!1:Na()?!0:e?!!e():!1;a._stPwWrapped=!0,a._stPwPrev=e,globalThis[t]=a,o.disposers.push(()=>{globalThis[t]===a&&(e?globalThis[t]=e:delete globalThis[t])})}async function Qa(){try{const t=Q(),e=typeof t.getRequestHeaders=="function"?t.getRequestHeaders():{},a=await fetch("/api/extensions/discover",{method:"GET",headers:e});if(!a.ok)return{found:!1,isGlobal:!1};const s=await a.json();if(!Array.isArray(s))return{found:!1,isGlobal:!1};const r=s.find(n=>n?.name===ua||String(n?.name||"").endsWith(`/${tt}`));return{found:!!r,isGlobal:r?.type==="global"}}catch{return{found:!1,isGlobal:!1}}}async function Zs({manual:t=!1}={}){if(o.isCheckingUpdate||o.isUpdatingExtension)return!1;if(!t){if(!Z().autoCheckUpdate)return!1;try{globalThis.sessionStorage?.getItem(se)==="1"&&(o.updateAvailable=!0,F(),B());const s=Number(globalThis.sessionStorage?.getItem(qe)||0);if(s>0&&Date.now()-s<ps)return o.updateAvailable}catch{}}o.isCheckingUpdate=!0,t&&(F(),B());const e=typeof AbortController<"u"?new AbortController:null,a=e?setTimeout(()=>e.abort(),12e3):null;try{const s=await Qa();o.updateScopeGlobal=s.isGlobal;const r=Q(),n=typeof r.getRequestHeaders=="function"?r.getRequestHeaders():{"Content-Type":"application/json"},i=await fetch("/api/extensions/version",{method:"POST",headers:n,body:JSON.stringify({extensionName:tt,global:s.isGlobal}),...e?{signal:e.signal}:{}});if(!i.ok)return t&&globalThis.toastr?.warning?.("无法连接更新检查接口，请确认酒馆网络通畅或在扩展管理中查看"),!1;const l=await i.json();try{globalThis.sessionStorage?.setItem(qe,String(Date.now()))}catch{}if(!l?.remoteUrl){o.updateAvailable=!1;try{globalThis.sessionStorage?.removeItem(se)}catch{}return t&&globalThis.toastr?.info?.("当前为本地文件夹拷贝安装（未绑定 Git 仓库），如需在线一键更新建议通过仓库链接安装"),!1}if(l.isUpToDate===!1){o.updateAvailable=!0,t&&(o.updateDismissedThisSession=!1);try{globalThis.sessionStorage?.setItem(se,"1")}catch{}return(t||!o.hasShownAutoUpdateToast)&&(o.hasShownAutoUpdateToast=!0,globalThis.toastr?.info?.("检测到新版本可更新！打开人设栏点顶部「一键更新」即可直接升级。","User 人设管理 · 发现新版本 ✨",{timeOut:8500,onclick:()=>{Jt()}})),!0}o.updateAvailable=!1;try{globalThis.sessionStorage?.removeItem(se)}catch{}if(t){const d=l.currentCommitHash?` · ${String(l.currentCommitHash).slice(0,7)}`:"";globalThis.toastr?.success?.(`当前已是最新版本 (v${ds}${d})`)}return!1}catch{return t&&globalThis.toastr?.warning?.("检查更新超时，请稍后再试或前往扩展管理手动更新"),!1}finally{a&&clearTimeout(a),o.isCheckingUpdate=!1,F(),B()}}async function Js(){if(o.isUpdatingExtension)return!1;o.isUpdatingExtension=!0,F(),B();try{const t=await Qa(),e=Q(),a=typeof e.getRequestHeaders=="function"?e.getRequestHeaders():{"Content-Type":"application/json"},s=await fetch("/api/extensions/update",{method:"POST",headers:a,body:JSON.stringify({extensionName:tt,global:t.isGlobal})});if(!s.ok){const r=await s.text().catch(()=>"");return globalThis.toastr?.error?.(`自动更新未完成：${r||s.statusText}（可前往酒馆扩展管理中手动更新）`),!1}o.updateAvailable=!1,o.updateDismissedThisSession=!1;try{globalThis.sessionStorage?.removeItem(se),globalThis.sessionStorage?.setItem(qe,String(Date.now()))}catch{}return await Promise.all(["index.js","style.css","manifest.json"].map(r=>fetch(`/scripts/extensions/${ua}/${r}`,{cache:"reload"}).catch(()=>{}))),o.isUpdatingExtension=!1,F(),B(),await St("更新已完成 ✨","User 人设管理已拉取最新版本并刷新缓存！现在立即重新加载页面使新功能生效吗？")?(D(),location.reload()):globalThis.toastr?.success?.("更新已完成，下次刷新页面后生效"),!0}catch(t){return globalThis.toastr?.error?.(`更新失败：${t?.message||t}`),!1}finally{o.isUpdatingExtension&&(o.isUpdatingExtension=!1,F(),B())}}async function Za(){if(o.initialized)return;o.initialized=!0,fa(),await ha(),await yt(),await ft(),Z(),le(),ce(),Ys(),Ss(),Vs(),Ht(),B(),ie(450),o.updateCheckTimerId&&clearTimeout(o.updateCheckTimerId),o.updateCheckTimerId=setTimeout(()=>{o.updateCheckTimerId=null},3200);const t=i=>{if(o.lastUserInteractionAt=Date.now(),i.key==="Escape"){if(ba())return;Na()&&i.stopPropagation()}};document.addEventListener("keydown",t),o.disposers.push(()=>document.removeEventListener("keydown",t));const e=()=>{o.lastUserInteractionAt=Date.now()};document.addEventListener("mousedown",e,{passive:!0}),document.addEventListener("touchstart",e,{passive:!0}),o.disposers.push(()=>{document.removeEventListener("mousedown",e),document.removeEventListener("touchstart",e)});const a=setInterval(()=>{try{if(document.hidden||Date.now()-o.lastUserInteractionAt>12e4)return;const i=Q(),l=pt();if(!l)return;let d="",u="";if(i.groupId){const f=(Array.isArray(i.groups)?i.groups:[]).find(A=>String(A?.id)===String(i.groupId));if(!f)return;d=String(f.avatar_url||`group:${f.id}`).trim(),u=String(f.chat_id||i.chatId||(typeof i.getCurrentChatId=="function"?i.getCurrentChatId():"")||"active_group_chat").replace(/\.jsonl$/i,"").trim()}else{const f=i.characterId;if(f==null||Number(f)<0)return;const A=i.characters?.[f];if(!A?.avatar)return;d=String(A.avatar).trim(),u=String(A.chat||i.chatId||(typeof i.getCurrentChatId=="function"?i.getCurrentChatId():"")||"active_chat").replace(/\.jsonl$/i,"").trim()}if(!d||!u)return;const p=nt(l),h=`${d}::${u}`;p.usageStats.chats[h]?(p.usageStats.chats[h].durationMs=(Number(p.usageStats.chats[h].durationMs)||0)+15e3,p.usageStats.chats[h].lastActive=Date.now()):p.usageStats.extraLiveMs=(Number(p.usageStats.extraLiveMs)||0)+15e3,o.lastUsageDirty=!0}catch{}},15e3);o.disposers.push(()=>clearInterval(a));const s=()=>{document.hidden&&o.lastUsageDirty&&(o.lastUsageDirty=!1,D())};document.addEventListener("visibilitychange",s),o.disposers.push(()=>document.removeEventListener("visibilitychange",s));const r=i=>{const l=i.target;if(!(l instanceof HTMLInputElement)||l.id!=="avatar_upload_file"||!l.files||l.files.length===0)return;const d=document.querySelector("#avatar_upload_overwrite")?.value?.trim()||pt();for(const u of[700,2e3,4200])setTimeout(async()=>{const p=Date.now();d&&(o.avatarCacheBust.set(d,p),await Ya(d));const h=pt();h&&(o.avatarCacheBust.set(h,p),h!==d&&await Ya(h)),await ft(),F(),B()},u)};document.addEventListener("change",r,!0),o.disposers.push(()=>document.removeEventListener("change",r,!0));const n=document.querySelector("#persona-management-button > .drawer-toggle");if(n){const i=l=>{l?.target&&document.querySelector("#PersonaManagement")?.contains(l.target)||setTimeout(()=>{It(),ie(120)},30)};n.addEventListener("click",i),o.disposers.push(()=>n.removeEventListener("click",i))}try{const i=Q(),{eventSource:l}=i,d=i.eventTypes||i.event_types;if(l&&d){const u=(f,A)=>{f&&(l.on(f,A),o.disposers.push(()=>l.removeListener?.(f,A)))},p=async()=>{await ha(),await yt(),Qs(),await ft(),le(),ce(),F(),Ht(),B(),ie(350)},h=()=>{o.lastUserInteractionAt=Date.now(),o.lastUsageDirty&&(o.lastUsageDirty=!1,D()),Ht(),B()};u(d.APP_READY,p),u(d.SETTINGS_LOADED_AFTER,p),u(d.EXTENSION_SETTINGS_LOADED,p),u(d.CHAT_LOADED,()=>{Ht(),B(),ie(300)}),u(d.CHAT_CHANGED,()=>{o.lastUsageDirty&&(o.lastUsageDirty=!1,D()),Ks(),ie(300)}),u(d.MESSAGE_SENT,h),u(d.MESSAGE_RECEIVED,h),u(d.GENERATION_ENDED,h),u(d.SETTINGS_UPDATED,B),u(d.WORLDINFO_UPDATED,()=>{o.worldbookCache.clear(),B()}),u(d.PERSONA_CHANGED,()=>{Ht(),B()}),u(d.PERSONA_CREATED,async()=>{await ft(),F(),B()}),u(d.PERSONA_UPDATED,()=>{F(),B()}),u(d.PERSONA_RENAMED,()=>{F(),B()}),u(d.PERSONA_DELETED,async()=>{await ft(),F(),B()})}}catch(i){console.warn(`[${tt}] 事件订阅警告:`,i)}}async function Xs(){await Za()}async function tr(){for(o.updateCheckTimerId&&(clearTimeout(o.updateCheckTimerId),o.updateCheckTimerId=null),o.harvestTimerId&&(clearTimeout(o.harvestTimerId),o.harvestTimerId=null),o.autoStatsScanTimerId&&(clearTimeout(o.autoStatsScanTimerId),o.autoStatsScanTimerId=null),o.avatarCacheSaveTimer&&(clearTimeout(o.avatarCacheSaveTimer),o.avatarCacheSaveTimer=null);o.disposers.length;){const t=o.disposers.pop();try{t?.()}catch{}}Xt(),hs(),document.querySelector("#PersonaManagement")?.classList.remove("st-pw-harvesting-drawer"),Se(document.querySelector("#PersonaManagement .persona_management_left_column")),document.querySelector("#st_pw_inline_left_panel")?.remove(),document.querySelector("#st_pw_group_member_modal")?.remove(),document.querySelector("#st_pw_chat_picker_modal")?.remove(),document.querySelector("#stm_pw_wardrobe_modal")?.remove(),document.querySelector("#st_pw_wb_inspector_modal")?.remove(),document.querySelector("#st_pw_preview_modal")?.remove(),document.querySelector("#st_pw_native_persona_helper")?.remove(),document.querySelector("#st_pw_topbar_btn")?.remove(),document.querySelector("#st_pw_wand_btn")?.remove(),document.querySelector("#st_persona_wardrobe_settings")?.remove(),document.querySelector("#st_pw_share_pack_file_input")?.remove(),o.worldbookCache.clear(),o.initialized=!1}async function er(){o.worldbookCache.clear()}async function oa({backgroundHooks:t=!1}={}){o.initialized||(t?await Za():(fa(),await yt(),await ft(),Z(),le()))}async function ar(t,e={}){if(await oa({backgroundHooks:!1}),!t.isConnected)return;o.inlineOptions=e;const{initialAvatarId:a}=e;o.wardrobeDetailPage=!!a,a&&(o.savedModalDetailScrollTop=0,o.multiSelectMode=!1,o.multiSelectedIds.clear(),o.wardrobeDraft=null),o.wardrobeReorderParent=null,o.wardrobeListScrollers=[],o.wardrobeExpandedBlocks=new Set;const s=at(),r=pt();a?o.selectedAvatarId=a:(!o.selectedAvatarId||!s.some(i=>i.avatarId===o.selectedAvatarId))&&(o.selectedAvatarId=r||s[0]?.avatarId||null);let n=document.querySelector("#stm_pw_wardrobe_modal");n||(n=document.createElement("div"),n.id="stm_pw_wardrobe_modal"),n.className="st-pw-modal-backdrop stm-embedded-wardrobe",n.parentElement!==t&&(t.innerHTML="",t.appendChild(n)),Bt(n),Dt(n),n.classList.remove("st-pw-hidden"),F(),Et({force:!0})}function sr(){o.editorResizeObserver?.disconnect(),o.editorResizeObserver=null,o.inlineOptions=null,o.wardrobeListScrollers=[],o.wardrobeDraft=null;const t=document.querySelector("#stm_pw_wardrobe_modal");t&&t.classList.contains("stm-embedded-wardrobe")&&(t.wardrobePopoverCleanup?.(),t.wardrobeCharacterPickerCleanup?.(),t.classList.add("st-pw-hidden"),t.remove())}async function rr(t=null){await oa({backgroundHooks:!1}),o.inlineOptions=null;const e=document.querySelector("#stm_pw_wardrobe_modal");e&&e.classList.contains("stm-embedded-wardrobe")&&(e.classList.remove("stm-embedded-wardrobe"),document.body.appendChild(e)),Ie(t)}async function or(t,e,a,s){typeof globalThis.PersonaWardrobe_interceptGeneration=="function"&&await globalThis.PersonaWardrobe_interceptGeneration(t,e,a,s)}export{Je as clonePersonaVariant,oa as ensureBundledWardrobeInitialized,Xe as exportPersonaSharePack,Pa as importPersonaSharePackData,ar as mountInlineWardrobe,Xs as onActivate,er as onClean,tr as onDisable,rr as openStandaloneWardrobeModal,or as runBundledWardrobeInterceptor,sr as unmountInlineWardrobe};
