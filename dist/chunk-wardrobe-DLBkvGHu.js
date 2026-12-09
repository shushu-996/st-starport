import{bs as na,bt as Ya,bu as Za,bv as ts,bw as es,bx as as,by as ss,t as ve,bz as rs}from"./chunk-index-DzXn6L6a.js";function ia(t,e=[]){const a=new Set(t);return[...e.filter(s=>a.delete(s)),...a]}function os(t,e,a,s,r=""){if(e===a)return t;const n=c=>c.split("/")[0];if(r){const c=t.filter(b=>b!==r&&n(b)===r);if(!c.includes(e)||!c.includes(a))return t;const m=c.filter(b=>b!==e);m.splice(m.indexOf(a)+Number(s),0,e);let u=0;return t.map(b=>b!==r&&n(b)===r?m[u++]:b)}const i=new Map;for(const c of t){const m=n(c);i.has(m)||i.set(m,[]),i.get(m).push(c)}if(!i.has(e)||!i.has(a))return t;const l=[...i.keys()].filter(c=>c!==e);return l.splice(l.indexOf(a)+Number(s),0,e),l.flatMap(c=>i.get(c))}const Te=12*1024**2,la=64*1024**2,ns=["image/png","image/jpeg","image/webp","image/gif"];function ca(t){const e=(a,s=0)=>a.every((r,n)=>t[s+n]===r);if(e([137,80,78,71,13,10,26,10]))return"image/png";if(e([255,216,255]))return"image/jpeg";if(e([71,73,70,56])&&(t[4]===55||t[4]===57)&&t[5]===97)return"image/gif";if(e([82,73,70,70])&&e([87,69,66,80],8))return"image/webp"}const da=t=>({name:typeof t.name=="string"&&t.name?t.name.slice(0,300):"头像",...t.original===!0?{original:!0}:{},...typeof t.sourceHash=="string"?{sourceHash:t.sourceHash.slice(0,512)}:{}}),pa=t=>({enabled:t.enabled===!0,interval:Za(typeof t.interval=="number"?t.interval:1),mode:t.mode==="random"?"random":"ordered"});function is(t=fetch){const e=[],a=new Map;let s=0;return{assets:e,async add(r){if(!r.images.length)return;const n=[];for(const i of r.images){const l=na(i.path);if(!l)throw new Error("轮换池中有无法读取的图片地址");let c=a.get(l);if(c===void 0){const m=await t(l,{mode:"same-origin",redirect:"error"});if(!m.ok)throw new Error(`读不到轮换图片「${i.name}」`);const u=await m.blob();if(u.size>Te)throw new Error(`轮换图片「${i.name}」超过 12 MB`);const b=new Uint8Array(await u.arrayBuffer()),g=ca(b);if(!g)throw new Error(`轮换图片「${i.name}」不是支持的图片格式`);if(s+=Math.ceil(b.length/3)*4,s>la)throw new Error("轮换图片打包后超过 64 MB，请分批导出");c=e.push(`data:${g};base64,${Ya(b)}`)-1,a.set(l,c)}n.push({asset:c,...da({...i})})}return{...pa(r),images:n}}}}function ls(t){if(typeof t!="string"||t.length>Te*4/3+80)return;const e=t.indexOf(","),a=ns.find(r=>t.slice(0,e)===`data:${r};base64`);if(!a)return;const s=t.slice(e+1);if(!(!s||s.length%4!==0||/[^A-Za-z0-9+/=]/.test(s)))try{const r=atob(s);if(r.length>Te)return;const n=Uint8Array.from(r,i=>i.charCodeAt(0));return ca(n)!==a?void 0:new File([n],"头像",{type:a})}catch{return}}function cs(t,e){const a=new Map;let s=0;async function r(n){const i=Array.isArray(t)?t[n]:null;if(typeof i!="string"||s+i.length>la)return;s+=i.length;const l=ls(i);if(l)try{return na((await e(l)).path)}catch{return}}return async n=>{if(!n||typeof n!="object")return{skipped:0};const i=n;if(!Array.isArray(i.images))return{skipped:0};const l=[];for(const m of i.images){if(!m||typeof m!="object"||!Number.isSafeInteger(m.asset)||m.asset<0)continue;a.has(m.asset)||a.set(m.asset,r(m.asset));const u=await a.get(m.asset);u&&l.push({path:u,...da(m)})}const c=i.images.length-l.length;return l.length?{rotation:{...pa(i),images:l},skipped:c}:{skipped:c}}}const tt="st-persona-wardrobe",ua="third-party/st-persona-wardrobe",ds="1.8.0",ps=900*1e3,qe="st_pw_last_update_check_ts",ae="st_pw_update_available_cache",us=new Set(["现代都市","西幻奇幻","赛博科幻","古风仙侠","无限流/规则","古风","现代","西幻","科幻","无限流"]),ma=Object.freeze({enabled:!0,enhanceNativePersonaPanel:!0,takeoverChatPersonaSelector:!0,showTopbarButton:!1,showWandButton:!0,autoSwitchOnCharacterChat:!0,autoGroupSameName:!1,excludedAutoSameNames:[],autoCheckUpdate:!0,scanDepth:5,sortBy:"default",viewMode:"standard",collapsedSections:[],collapsedRightBlocks:[],groups:[],profiles:{},avatarUrlCache:{}}),Pe=6,o={initialized:!1,disposers:[],activeFilter:"all",collapsedSections:new Set,hydratedCollapsedFromSettings:!1,expandedBoundCharsForAvatar:new Set,popupObserver:null,pendingNewChatPersonaChoice:null,lastLukerPromptedChatKey:"",batchAssignTarget:null,searchQuery:"",selectedAvatarId:null,multiSelectMode:!1,multiSelectedIds:new Set,lastMultiClickedAvatarId:"",expandedTraitIdx:null,showStatsDetail:!1,isScanningHistory:!1,scanProgressText:"",wardrobeScanProgress:null,hasCompletedAutoStatsScan:!1,autoStatsScanTimerId:null,cachedHostCharacters:[],lastUserInteractionAt:Date.now(),useRawNativeLeftList:!1,diskAvatarSet:null,diskAvatarFetched:!1,personaThumbnailUnsupported:!1,avatarCacheBust:new Map,resolvedExternalAvatars:new Map,whitePlaceholderIds:new Set,isHarvestingAvatars:!1,hasCompletedFullHarvestThisSession:!1,harvestTimerId:null,avatarCacheSaveTimer:null,_probeCanvas:null,lastLeftRenderedHtml:"",lastRightRenderedHtml:"",lastModalRenderedHtml:"",inlineOptions:null,savedInlineListScrollTop:0,desktopSidebarWidth:0,editorResizeObserver:null,savedModalListScrollTop:0,savedModalDetailScrollTop:0,lastUsageDirty:!1,lastExcludedOrphanCount:0,lastMergedDuplicateCount:0,worldbookCache:new Map,lastPromptInjectedSummary:[],minimizedReturnPill:null,updateAvailable:!1,updateDismissedThisSession:!1,updateScopeGlobal:!1,isCheckingUpdate:!1,isUpdatingExtension:!1,updateCheckTimerId:null,hasShownAutoUpdateToast:!1,hostPersonasModule:null,hostWorldInfoModule:null,hostPopupModule:null};function Me(){return!!(globalThis.__TAURITAVERN__||globalThis.__TAURITAVERN_MAIN_READY__||globalThis.__TAURI_RUNNING__||globalThis.__TAURI__)}async function ba(){const t=globalThis.__TAURITAVERN__?.ready??globalThis.__TAURITAVERN_MAIN_READY__;if(t&&typeof t.then=="function")try{await Promise.race([t,new Promise(e=>setTimeout(e,8e3))])}catch(e){console.warn(`[${tt}] 等待 TauriTavern 就绪返回告警:`,e)}}function F(){o.lastLeftRenderedHtml="",o.lastRightRenderedHtml="",o.lastModalRenderedHtml=""}async function gt(){try{const t=X(),e=typeof t.getRequestHeaders=="function"?{...t.getRequestHeaders({omitContentType:!0})}:{};delete e["Content-Type"],delete e["content-type"];const a=await fetch("/api/avatars/get",{method:"POST",headers:e});if(a.ok){const s=await a.json();if(Array.isArray(s))return o.diskAvatarSet=new Set(s.map(r=>String(r||"").trim()).filter(Boolean)),o.diskAvatarFetched=!0,o.diskAvatarSet}}catch(t){console.warn(`[${tt}] 读取 /api/avatars/get 跳过:`,t)}return o.diskAvatarSet}function X(){const t=globalThis.SillyTavern?.getContext?.();if(!t)throw new Error(`[${tt}] SillyTavern.getContext() 不可用`);return t}async function yt(){if(!o.hostPersonasModule)try{o.hostPersonasModule=await import("/scripts/personas.js")}catch{try{o.hostPersonasModule=await import("/scripts/personas.js")}catch{}}if(!o.hostWorldInfoModule)try{o.hostWorldInfoModule=await import("/scripts/world-info.js")}catch{try{o.hostWorldInfoModule=await import("/scripts/world-info.js")}catch{}}if(!o.hostPopupModule)try{o.hostPopupModule=await import("/scripts/popup.js")}catch{try{o.hostPopupModule=await import("/scripts/popup.js")}catch{}}}function P(t){const e=globalThis.SillyTavern?.libs?.DOMPurify;return e?.sanitize?e.sanitize(String(t??"")):String(t??"").replaceAll("&","&amp;").replaceAll("<","&lt;").replaceAll(">","&gt;").replaceAll('"',"&quot;").replaceAll("'","&#39;")}function _(t){return String(t??"").replaceAll("&","&amp;").replaceAll('"',"&quot;").replaceAll("'","&#39;").replaceAll("<","&lt;").replaceAll(">","&gt;")}function ha(){if(document.querySelector("dialog[open]:not([closing])"))return!0;const t=document.querySelector("#dialogue_popup");return!!(t&&Ma(t))}async function se(t,e="",{subtitle:a="",placeholder:s=""}={}){const r=_(t||""),n=a?_(a):null,i=String(e??"");try{const l=X(),c=l.Popup||o.hostPopupModule?.Popup;if(typeof c?.show?.input=="function"){const b=await c.show.input(r,n,i,{placeholder:s,rows:1});return b==null?null:String(b)}const m=l.callGenericPopup||o.hostPopupModule?.callGenericPopup,u=l.POPUP_TYPE?.INPUT??o.hostPopupModule?.POPUP_TYPE?.INPUT??2;if(typeof m=="function"){const b=n?`<h3>${r}</h3><div>${n}</div>`:r,g=await m(b,u,i,{placeholder:s,rows:1});return g===!1||g===null||g===void 0?null:String(g)}}catch(l){console.warn(`[${tt}] Popup.show.input 降级:`,l)}return!Me()&&typeof window.prompt=="function"?window.prompt(a?`${t}
${a}`:t,i):null}async function St(t,e=""){const a=_(t||""),s=e?_(e):null;try{const r=X(),n=r.Popup||o.hostPopupModule?.Popup;if(typeof n?.show?.confirm=="function")return!!await n.show.confirm(a,s);const i=r.callGenericPopup||o.hostPopupModule?.callGenericPopup,l=r.POPUP_TYPE?.CONFIRM??o.hostPopupModule?.POPUP_TYPE?.CONFIRM??1;if(typeof i=="function"){const c=s?`<h3>${a}</h3><div>${s}</div>`:a;return!!await i(c,l)}}catch(r){console.warn(`[${tt}] Popup.show.confirm 降级:`,r)}return!Me()&&typeof window.confirm=="function"?window.confirm(e?`${t}
${e}`:t):!1}function Y(){const t=X();t.extensionSettings[tt]||(t.extensionSettings[tt]=structuredClone(ma));const e=t.extensionSettings[tt];for(const[a,s]of Object.entries(ma))(!Object.hasOwn(e,a)||e[a]===void 0)&&(e[a]=structuredClone(s));if(Array.isArray(e.groups)||(e.groups=[]),Array.isArray(e.excludedAutoSameNames)||(e.excludedAutoSameNames=[]),e.autoGroupSameName=!!e.autoGroupSameName,Array.isArray(e.collapsedSections)||(e.collapsedSections=[]),Array.isArray(e.collapsedRightBlocks)||(e.collapsedRightBlocks=[]),["default","recent","duration","chats","fav","name"].includes(e.sortBy)||(e.sortBy="default"),["standard","compact","grid"].includes(e.viewMode)||(e.viewMode="standard"),o.hydratedCollapsedFromSettings||(o.collapsedSections=new Set(e.collapsedSections.map(a=>String(a||"").trim()).filter(Boolean)),o.hydratedCollapsedFromSettings=!0),(!e.profiles||typeof e.profiles!="object")&&(e.profiles={}),!e.avatarUrlCache||typeof e.avatarUrlCache!="object")e.avatarUrlCache={};else for(const[a,s]of Object.entries(e.avatarUrlCache))mt(s)&&delete e.avatarUrlCache[a];if(!e._cleanedLegacyPresetGroups){const a=new Set(Object.values(e.profiles).flatMap(s=>Array.isArray(s?.groups)?s.groups:[s?.group]).map(s=>String(s||"").trim()).filter(Boolean));e.groups=e.groups.filter(s=>!us.has(s)||a.has(s)),e._cleanedLegacyPresetGroups=!0}return e._migratedHideRedundantTopbar||(e.showTopbarButton=!1,e._migratedHideRedundantTopbar=!0),e._defaultCollapsedOtherCharsArchive||(e.collapsedSections.includes("other_chars_archive")||e.collapsedSections.push("other_chars_archive"),o.collapsedSections.add("other_chars_archive"),e._defaultCollapsedOtherCharsArchive=!0),e}function D(){try{X().saveSettingsDebounced?.()}catch(t){console.warn(`[${tt}] saveSettingsDebounced 失败:`,t)}}const ms=["--st-pw-base-tint","--st-pw-chat-tint","--st-pw-text","--st-pw-em","--st-pw-accent","--st-pw-dialog-bg","--st-pw-card-bg","--st-pw-card-inner-bg","--st-pw-header-bg","--st-pw-parent-header-bg","--st-pw-subfolder-bg","--st-pw-input-bg","--st-pw-pill-bg","--st-pw-pill-active-bg","--st-pw-btn-bg","--st-pw-hover-bg","--st-pw-selected-bg","--st-pw-badge-bg","--st-pw-border","--st-pw-border-subtle","--st-pw-border-strong","--st-pw-shadow"];function wa(t){const e=String(t||"").trim();if(!e||e==="transparent"||e==="none")return null;const a=e.match(/^rgba?\(\s*([\d.]+)\s*[, ]\s*([\d.]+)\s*[, ]\s*([\d.]+)(?:\s*[,/]\s*([\d.]+%?))?\s*\)$/i);if(a){const r=Math.max(0,Math.min(255,Math.round(Number(a[1])||0))),n=Math.max(0,Math.min(255,Math.round(Number(a[2])||0))),i=Math.max(0,Math.min(255,Math.round(Number(a[3])||0)));let l=1;if(a[4]!==void 0){const c=String(a[4]).trim();l=c.endsWith("%")?parseFloat(c)/100:parseFloat(c),Number.isNaN(l)&&(l=1)}return{r,g:n,b:i,a:Math.max(0,Math.min(1,l))}}const s=e.match(/^#([0-9a-f]{3,8})$/i);if(s){const r=s[1];if(r.length===3||r.length===4){const n=parseInt(r[0]+r[0],16),i=parseInt(r[1]+r[1],16),l=parseInt(r[2]+r[2],16),c=r.length===4?parseInt(r[3]+r[3],16)/255:1;return{r:n,g:i,b:l,a:c}}if(r.length===6||r.length===8){const n=parseInt(r.slice(0,2),16),i=parseInt(r.slice(2,4),16),l=parseInt(r.slice(4,6),16),c=r.length===8?parseInt(r.slice(6,8),16)/255:1;return{r:n,g:i,b:l,a:c}}}return null}function re(t){if(!t)return .15;const e=a=>{const s=a/255;return s<=.03928?s/12.92:Math.pow((s+.055)/1.055,2.4)};return .2126*e(t.r)+.7152*e(t.g)+.0722*e(t.b)}function Q(t,e,a=.5,s=1){const r=Math.max(0,Math.min(1,a)),n=1-r,i=Math.round(t.r*r+e.r*n),l=Math.round(t.g*r+e.g*n),c=Math.round(t.b*r+e.b*n);return s>=.999?`rgb(${i}, ${l}, ${c})`:`rgba(${i}, ${l}, ${c}, ${Number(s.toFixed(3))})`}function ye(){try{let t=function(d,p,w){const k=`${p}|${Object.values(w).join("|")}`;if(k!==L){L=k,d.getAttribute("data-st-pw-theme")!==p&&d.setAttribute("data-st-pw-theme",p);for(const[q,M]of Object.entries(w))d.style.getPropertyValue(q)!==M&&d.style.setProperty(q,M)}};const e=document.documentElement;if(!e)return;const a=getComputedStyle(e),s=document.body?getComputedStyle(document.body):a,r=document.querySelector("#PersonaManagement")||document.querySelector(".drawer-content")||document.body,n=r?getComputedStyle(r):s;let i=null;try{i=X()?.powerUserSettings||globalThis.power_user||null}catch{i=globalThis.power_user||null}const l=(...d)=>{for(const p of d){const w=wa(p);if(w&&w.a>.04)return w}return null},c=l(a.getPropertyValue("--SmartThemeBlurTintColor"),i?.blur_tint_color,n?.backgroundColor,a.getPropertyValue("--SmartThemeChatTintColor"),i?.chat_tint_color,s?.backgroundColor)||{r:28,g:30,b:38,a:.95},m=l(a.getPropertyValue("--SmartThemeChatTintColor"),i?.chat_tint_color,c)||c,u=l(a.getPropertyValue("--SmartThemeBodyColor"),i?.main_text_color,n?.color,s?.color)||{r:230,g:233,b:240,a:1},b=l(a.getPropertyValue("--SmartThemeEmColor"),i?.italics_text_color,u)||u,g=l(a.getPropertyValue("--SmartThemeQuoteColor"),i?.quote_text_color,a.getPropertyValue("--SmartThemeUnderlinedColor"),i?.underlined_text_color,a.getPropertyValue("--SmartThemeEmColor"),i?.italics_text_color)||{r:96,g:165,b:250,a:1},A=re(c),h=re(m),C=re(u),v=A>.48||h>.52||C<.36,S=document.querySelector("#PersonaManagement select.text_pole:not(.st-pw-sort-select)")||document.querySelector("#persona_connections_filter")||document.querySelector("select.text_pole"),y=S?wa(getComputedStyle(S).backgroundColor):null,f={r:255,g:255,b:255},$={r:30,g:41,b:59},E=g;let L="";if(v){const d=A>.42?c:{r:236,g:240,b:246},p=h>.45?m:d,w=re(E)>.85?{r:Math.max(55,Math.min(165,d.r-75)),g:Math.max(70,Math.min(175,d.g-65)),b:Math.max(95,Math.min(195,d.b-45))}:E,k=y&&y.a>.15&&re(y)>.55?Q(y,f,.7,.94):Q(f,p,.88,.94);t(e,"light",{"--st-pw-base-tint":Q(d,f,.78,.96),"--st-pw-chat-tint":Q(p,f,.82,.95),"--st-pw-text":Q(u,$,.85,1),"--st-pw-em":Q(b,w,.7,1),"--st-pw-accent":Q(w,$,.88,1),"--st-pw-dialog-bg":Q(d,f,.65,.97),"--st-pw-card-bg":Q(f,d,.72,.86),"--st-pw-card-inner-bg":Q(f,p,.82,.88),"--st-pw-header-bg":Q(f,w,.84,.88),"--st-pw-parent-header-bg":Q(f,w,.77,.92),"--st-pw-subfolder-bg":Q(f,d,.8,.88),"--st-pw-input-bg":k,"--st-pw-pill-bg":Q(f,w,.89,.88),"--st-pw-pill-active-bg":Q(f,w,.73,.96),"--st-pw-btn-bg":Q(f,d,.78,.9),"--st-pw-hover-bg":Q(f,w,.82,.92),"--st-pw-selected-bg":Q(f,w,.76,.95),"--st-pw-badge-bg":Q(f,w,.83,.85),"--st-pw-border":Q(w,u,.62,.25),"--st-pw-border-subtle":Q(w,u,.55,.16),"--st-pw-border-strong":Q(w,u,.75,.52),"--st-pw-shadow":"0 10px 30px rgba(15, 23, 42, 0.14)"})}else t(e,"dark",{"--st-pw-base-tint":Q(c,E,.92,.96),"--st-pw-chat-tint":Q(m,E,.92,.94),"--st-pw-text":Q(u,f,.92,1),"--st-pw-em":Q(b,E,.78,1),"--st-pw-accent":Q(E,f,.9,1),"--st-pw-dialog-bg":Q(c,E,.91,.97),"--st-pw-card-bg":Q(m,E,.88,.72),"--st-pw-card-inner-bg":Q(c,E,.92,.58),"--st-pw-header-bg":Q(c,E,.82,.82),"--st-pw-parent-header-bg":Q(c,E,.75,.88),"--st-pw-subfolder-bg":Q(m,E,.9,.68),"--st-pw-input-bg":Q(c,E,.92,.78),"--st-pw-pill-bg":Q(m,E,.86,.76),"--st-pw-pill-active-bg":Q(c,E,.68,.9),"--st-pw-btn-bg":Q(m,E,.86,.78),"--st-pw-hover-bg":Q(c,E,.76,.84),"--st-pw-selected-bg":Q(c,E,.72,.88),"--st-pw-badge-bg":Q(c,E,.74,.65),"--st-pw-border":Q(E,f,.65,.24),"--st-pw-border-subtle":Q(E,f,.55,.15),"--st-pw-border-strong":Q(E,f,.8,.56),"--st-pw-shadow":"0 12px 38px rgba(0, 0, 0, 0.58)"})}catch(t){console.warn(`[${tt}] 同步宿主主题配色跳过:`,t)}}function bs(){try{lastAppliedPaletteSig="";const t=document.documentElement;if(!t)return;t.removeAttribute("data-st-pw-theme");for(const e of ms)t.style.removeProperty(e)}catch{}}function fa(){ye();let t=0;const e=()=>{t||(t=window.setTimeout(()=>{t=0,ye()},180))},a=new MutationObserver(e);document.documentElement&&a.observe(document.documentElement,{attributes:!0,attributeFilter:["class","data-theme"]}),document.body&&a.observe(document.body,{attributes:!0,attributeFilter:["class"]}),o.disposers.push(()=>{t&&clearTimeout(t),a.disconnect()})}function xt(t){const e=String(t??"").trim();if(!e)return"";const a=e.split("/").map(s=>s.trim()).filter(Boolean);return a.length===0?"":a.length===1?a[0]:`${a[0]}/${a.slice(1).join("·")}`}function rt(t){const e=xt(t),a=e.indexOf("/");return a>0&&a<e.length-1?{fullName:e,parent:e.slice(0,a),child:e.slice(a+1),isSubgroup:!0}:{fullName:e,parent:e,child:"",isSubgroup:!1}}function Gt(t){const e=new Map;for(const r of t){const n=rt(r.name);n.isSubgroup&&e.set(n.parent,(e.get(n.parent)||0)+1)}const a=[],s=new Map;for(const r of t){const n=rt(r.name),i=(e.get(n.parent)||0)>0;if(!n.isSubgroup&&!i){a.push({kind:"leaf",key:r.name,sectionId:r.id,group:r,uniqueCount:r.members.length});continue}let l=s.get(n.parent);l||(l={kind:"parent",key:n.parent,parentName:n.parent,sectionId:`gparent:${n.parent}`,directGroup:null,children:[],uniqueMemberIds:new Set,uniqueCount:0},s.set(n.parent,l),a.push(l));for(const c of r.members)l.uniqueMemberIds.add(c.avatarId);l.uniqueCount=l.uniqueMemberIds.size,n.isSubgroup?l.children.push({childName:n.child,group:r}):l.directGroup=r}return a}function hs(t){const e=[],a=new Set,s=r=>{const n=rt(r);!n.parent||a.has(n.parent)||(a.add(n.parent),e.push(n.parent))};for(const r of t?.groups||[])s(r);for(const r of Object.values(t?.profiles||{}))for(const n of ot(r))s(n);return e}function Ne(t){if(!(t instanceof Map)||t.size===0)return!1;const e=Y(),a=n=>t.has(n)?t.get(n):n,s=[],r=new Set;for(const n of e.groups||[]){const i=xt(a(n));i&&!r.has(i)&&(r.add(i),s.push(i))}for(const n of t.values()){const i=xt(n);i&&!r.has(i)&&(r.add(i),s.push(i))}e.groups=s;for(const n of Object.values(e.profiles||{})){if(!n||typeof n!="object")continue;const i=ot(n);i.some(l=>t.has(l))&&Wt(n,i.map(a))}if(o.activeFilter.startsWith("group:")){const n=o.activeFilter.slice(6);if(t.has(n)){const i=xt(t.get(n)),l=rt(n),c=rt(i);!l.isSubgroup&&c.isSubgroup?o.activeFilter=`gparent:${c.parent}`:i&&(o.activeFilter=`group:${i}`)}}for(const n of t.values()){const i=rt(n);i.isSubgroup&&o.collapsedSections.delete(`gparent:${i.parent}`),i.fullName&&o.collapsedSections.delete(`group:${i.fullName}`)}return!0}function ga(t,e=""){const a=[],s=new Set,r=n=>{const i=xt(n);!i||s.has(i)||(s.add(i),a.push(i))};if(Array.isArray(t))for(const n of t)r(n);else typeof e=="string"&&e.trim()&&r(e);return a}function ot(t){return!t||typeof t!="object"?[]:ga(t.groups,t.group)}function Wt(t,e){if(!t||typeof t!="object")return[];const a=ga(Array.isArray(e)?e:[e]);return t.groups=a,t.group=a[0]||"",a}function Ue(t,e){const a=String(e??"").trim();return a?ot(t).includes(a):!1}function Vt(t,e){const a=String(e??"").trim();if(!a||!t)return ot(t);const s=ot(t);return s.includes(a)||s.push(a),Wt(t,s)}function oe(t,e){const a=String(e??"").trim();if(!a||!t)return ot(t);const s=ot(t).filter(r=>r!==a);return Wt(t,s)}function va(t,{excludeGroup:e="",maxVisible:a=1}={}){const s=ot(t),r=e?s.filter(c=>c!==e):s;if(r.length===0)return"";const n=r.slice(0,a),i=r.length-n.length,l=e?"也在:":"";return n.map(c=>`<span class="st-pw-tiny-tag" title="所属分组：${_(s.join(" / "))}">${l}${P(c)}</span>`).join("")+(i>0?`<span class="st-pw-tiny-tag" title="所属分组：${_(s.join(" / "))}">+${i}组</span>`:"")}function nt(t){const e=Y();e.profiles[t]||(e.profiles[t]={favorite:!1,group:"",groups:[],tags:[],boundCharacters:[],note:"",extraWorldbooks:[],traits:[],presets:[],activePresetId:"",lastUsedAt:0,usageStats:{chats:{},extraLiveMs:0}});const a=e.profiles[t];return typeof a.favorite!="boolean"&&(a.favorite=!1),typeof a.group!="string"&&(a.group=""),Wt(a,Array.isArray(a.groups)?a.groups:a.group?[a.group]:[]),Array.isArray(a.tags)||(a.tags=[]),Array.isArray(a.boundCharacters)||(a.boundCharacters=[]),typeof a.note!="string"&&(a.note=""),Array.isArray(a.extraWorldbooks)||(a.extraWorldbooks=[]),Array.isArray(a.traits)||(a.traits=[]),Array.isArray(a.presets)||(a.presets=[]),typeof a.activePresetId!="string"&&(a.activePresetId=""),typeof a.lastUsedAt!="number"&&(a.lastUsedAt=0),(!a.usageStats||typeof a.usageStats!="object")&&(a.usageStats={chats:{},extraLiveMs:0}),(!a.usageStats.chats||typeof a.usageStats.chats!="object")&&(a.usageStats.chats={}),typeof a.usageStats.extraLiveMs!="number"&&(a.usageStats.extraLiveMs=0),a}function je(t){const e=Math.max(0,Number(t)||0);return e<=0?"0分":e<6e4?"<1分":e<36e5?`${Math.round(e/6e4)}分`:`${(e/36e5).toFixed(1).replace(/\.0$/,"")}h`}function Oe(t){const e=Math.max(0,Number(t)||0);if(e<=0)return"0 分";if(e<6e4)return`${Math.max(1,Math.round(e/1e3))} 秒`;const a=Math.floor(e/6e4);if(a<60){const n=Math.round(e%6e4/1e3);return n>0?`${a} 分 ${n} 秒`:`${a} 分钟`}const s=Math.floor(a/60),r=a%60;return r>0?`${s} 小时 ${r} 分`:`${s} 小时`}function kt(t){const e=nt(t),a=Object.values(e.usageStats?.chats||{}).filter(u=>u&&typeof u=="object"&&u.charName),s=new Map;let r=0,n=0,i=0,l=Math.max(0,Number(e.usageStats?.extraLiveMs)||0),c=0;for(const u of a){r++;const b=Math.max(0,Number(u.userMsgs)||0),g=Math.max(0,Number(u.aiMsgs)||0),A=Math.max(0,Number(u.durationMs)||0),h=Math.max(0,Number(u.lastChatAt)||0);n+=b,i+=g,l+=A,h>c&&(c=h);const C=String(u.charName).trim().toLowerCase();s.has(C)||s.set(C,{charName:u.charName,charAvatar:u.charAvatar||"",chatCount:0,userMsgs:0,aiMsgs:0,durationMs:0,lastChatAt:0});const v=s.get(C);v.chatCount++,v.userMsgs+=b,v.aiMsgs+=g,v.durationMs+=A,h>v.lastChatAt&&(v.lastChatAt=h)}const m=[...s.values()].sort((u,b)=>b.durationMs-u.durationMs||b.chatCount-u.chatCount);return{charCount:m.length,chatCount:r,userMsgs:n,aiMsgs:i,totalMsgs:n+i,durationMs:l,lastChatAt:c,byCharacter:m}}function $t(){try{const t=Y();t.collapsedSections=[...o.collapsedSections],D()}catch{}}function jt(t){try{const e=Y();return Array.isArray(e.collapsedRightBlocks)&&e.collapsedRightBlocks.includes(t)}catch{return!1}}function ws(t){if(!t)return;const e=Y();Array.isArray(e.collapsedRightBlocks)||(e.collapsedRightBlocks=[]);const a=e.collapsedRightBlocks.indexOf(t);a!==-1?e.collapsedRightBlocks.splice(a,1):e.collapsedRightBlocks.push(t),D(),F()}function lt(t,e="default"){if(!Array.isArray(t)||t.length<=1||!e||e==="default")return t;const a=new Map,s=r=>(a.has(r.avatarId)||a.set(r.avatarId,kt(r.avatarId)),a.get(r.avatarId));return[...t].sort((r,n)=>{if(e==="fav"){const i=!!r.meta?.favorite,l=!!n.meta?.favorite;if(i!==l)return i?-1:1}else if(e==="recent"){const i=s(r),l=s(n),c=Math.max(Number(r.meta?.lastUsedAt)||0,i.lastChatAt||0,r.isActive?1:0),m=Math.max(Number(n.meta?.lastUsedAt)||0,l.lastChatAt||0,n.isActive?1:0);if(m!==c)return m-c}else if(e==="duration"){const i=s(r),l=s(n);if(l.durationMs!==i.durationMs)return l.durationMs-i.durationMs;if(l.chatCount!==i.chatCount)return l.chatCount-i.chatCount}else if(e==="chats"){const i=s(r),l=s(n);if(l.chatCount!==i.chatCount)return l.chatCount-i.chatCount;if(l.charCount!==i.charCount)return l.charCount-i.charCount;if(l.durationMs!==i.durationMs)return l.durationMs-i.durationMs}else if(e==="name")return String(r.name||"").localeCompare(String(n.name||""),"zh-CN",{numeric:!0,sensitivity:"base"});return 0})}function $e(t,e=!1){const a=[...new Set((t.groups||[]).map(r=>xt(r)).filter(Boolean))];for(const r of Object.values(t.profiles||{}))for(const n of ot(r))n&&!a.includes(n)&&a.push(n);if(!e)return a;const{customGroups:s}=Xt(at());return ia([...new Set([...a,...s.map(r=>r.name)])],Array.isArray(t.wardrobeGroupOrder)?t.wardrobeGroupOrder:[])}function Re(t,e){const a=new Set($e(t));t.groups=e.filter(s=>a.has(s)),t.wardrobeGroupOrder=e,F(),D(),W()}function fs(t,e){const a=xt(t);if(!a)return;const s=Y(),r=$e(s,!0),n=rt(a);if(n.isSubgroup){const i=[];for(let m=0;m<r.length;m++){const u=rt(r[m]);u.isSubgroup&&u.parent===n.parent&&i.push(m)}const l=i.findIndex(m=>r[m]===a);if(l===-1)return;const c=i.map(m=>r[m]);if(e==="top"&&l>0)c.splice(l,1),c.unshift(a);else if(e==="up"&&l>0)[c[l-1],c[l]]=[c[l],c[l-1]];else if(e==="down"&&l<c.length-1)[c[l+1],c[l]]=[c[l],c[l+1]];else return;i.forEach((m,u)=>{r[m]=c[u]}),Re(s,r);return}ya(a,e)}function ya(t,e){const a=String(t||"").trim();if(!a)return;const s=Y(),r=$e(s,!0),n=[],i=new Map;for(const c of r){const m=rt(c).parent;let u=i.get(m);u||(u={key:m,items:[]},i.set(m,u),n.push(u)),u.items.push(c)}const l=n.findIndex(c=>c.key===a);if(l!==-1){if(e==="top"&&l>0){const[c]=n.splice(l,1);n.unshift(c)}else if(e==="up"&&l>0)[n[l-1],n[l]]=[n[l],n[l-1]];else if(e==="down"&&l<n.length-1)[n[l+1],n[l]]=[n[l],n[l+1]];else return;Re(s,n.flatMap(c=>c.items))}}const $a=new Set(["","unused","system","assistant","{{user}}","<user>"]);function De(t){if(t==null||t==="")return 0;if(typeof t=="number"&&Number.isFinite(t)&&t>0)return t<1e11?Math.round(t*1e3):t;const e=String(t).trim();if(!e)return 0;if(/^\d{10,13}$/.test(e)){const i=Number(e);if(Number.isFinite(i)&&i>0)return i<1e11?i*1e3:i}const a=Date.parse(e);if(Number.isFinite(a)&&a>0)return a;const s=e.replace(/(\d)(am|pm)\b/i,"$1 $2");if(s!==e){const i=Date.parse(s);if(Number.isFinite(i)&&i>0)return i}const r=e.match(/(\d{4})[-/](\d{1,2})[-/](\d{1,2})\s*@?\s*(\d{1,2})h\s*(\d{1,2})m(?:\s*(\d{1,2})s)?/i);if(r)return new Date(Number(r[1]),Number(r[2])-1,Number(r[3]),Number(r[4]),Number(r[5]),Number(r[6]||0)).getTime();const n=e.match(/(\d{4})年(\d{1,2})月(\d{1,2})日\s*(\d{1,2}):(\d{1,2})(?::(\d{1,2}))?/);return n?new Date(Number(n[1]),Number(n[2])-1,Number(n[3]),Number(n[4]),Number(n[5]),Number(n[6]||0)).getTime():0}function Fe(t){let e=String(t||"").trim();if(!e)return"";e=e.replace(/\\/g,"/");const a=e.lastIndexOf("/");a!==-1&&(e=e.slice(a+1));const s=e.indexOf("?");s!==-1&&(e=e.slice(0,s));const r=e.indexOf("#");return r!==-1&&(e=e.slice(0,r)),e.trim()}function gs(t){if(!t||typeof t=="boolean")return"";const e=String(t).trim();if(!e)return"";const a=e.toLowerCase();if(a==="false"||a==="true"||a==="null"||a==="undefined"||a==="unused")return"";if(e.includes("?"))try{const n=new URL(e,globalThis.location?.origin&&globalThis.location.origin!=="null"?globalThis.location.origin:"http://127.0.0.1/"),i=n.searchParams.get("file")||n.searchParams.get("avatar")||"";if(i.trim())return Fe(i)}catch{}let s=e;try{s=decodeURIComponent(e)}catch{}const r=Fe(s);return!r||r.toLowerCase()==="thumbnail"?"":r}function vs(t,e,a,s){const r=gs(t)||Fe(t);if(!r)return"";if(e.has(r))return r;const n=r.toLowerCase();if(a.has(n))return a.get(n);const i=n.replace(/\.(png|webp|jpg|jpeg|gif|avif)$/i,"");return i&&s.has(i)?s.get(i):""}function We({charName:t,charAvatar:e,chatId:a,headerObj:s,messages:r,allPersonas:n,fallbackAvatarId:i="",unattributedUserFallbackId:l=""}){if(!t||!a||!Array.isArray(r)||r.length===0)return!1;const c=new Map(n.map(U=>[U.avatarId,U])),m=new Map(n.map(U=>[U.avatarId.toLowerCase(),U.avatarId])),u=new Map;for(const U of n){const z=U.avatarId.toLowerCase().replace(/\.(png|webp|jpg|jpeg|gif|avif)$/i,"");z&&!u.has(z)&&u.set(z,U.avatarId)}const b=U=>vs(U,c,m,u),g=U=>{const z=String(U||"").trim().toLowerCase();if(!z||$a.has(z))return null;let J=n.filter(O=>O.name.trim().toLowerCase()===z);return J.length===0&&(J=n.filter(O=>O.title&&O.title.trim().toLowerCase()===z)),J.length===0?null:J.length===1?J[0].avatarId:(J.find(O=>O.meta.boundCharacters.some(I=>I.toLowerCase()===t.toLowerCase()))||J[0]).avatarId},A=b(i),h=b(l),C=s?.chat_metadata||{};let v="";const S=b(C?.luker_last_user_persona?.avatar),y=b(C?.persona||C?.user_avatar||C?.tainted_persona);S?v=S:y?v=y:C?.luker_last_user_persona?.name?v=g(C.luker_last_user_persona.name)||"":s?.user_name&&!$a.has(String(s.user_name).trim().toLowerCase())&&(v=g(s.user_name)||"");const f=[];let $=0,E=0,L=0,d=0;const p=new Map;for(const U of r){if(!U||typeof U!="object"||U.is_system)continue;const z=De(U.send_date??U.timestamp??U.date);z>0&&(f.push(z),z>d&&(d=z));const J=De(U.gen_started??U.extra?.gen_started),O=De(U.gen_finished??U.extra?.gen_finished);if(J>0&&O>J&&O-J<6e5&&($+=O-J),U.is_user){E++;let I=b(U.force_avatar)||b(U.extra?.persona||U.persona);!I&&U.name&&(I=g(U.name)||""),I||(I=v||A),I||(String(U.name||"").trim().toLowerCase()==="user"&&c.has("user-default.png")?I="user-default.png":h&&(I=h)),I&&c.has(I)&&p.set(I,(p.get(I)||0)+1)}else L++}if(p.size===0){const U=v||A;U&&c.has(U)&&(E>0||L>0)&&p.set(U,E)}if(p.size===0)return!1;f.sort((U,z)=>U-z);let w=0;if(f.length>=2){for(let U=1;U<f.length;U++){const z=f[U]-f[U-1];z>0&&(w+=z<=10*6e4?z:9e4)}w+=45e3}else(E>0||L>0)&&(w=E*6e4+L*2e4);const k=Math.max(w,$),q=Math.max(1,[...p.values()].reduce((U,z)=>U+z,0)),M=`${e||t}::${a}`;let j=!1;for(const[U,z]of p.entries()){const J=p.size===1?1:Math.max(.1,z/q),O=nt(U),I=O.usageStats.chats[M],R=Math.round(k*J),G=Math.round(L*J),V=Math.max(I?.durationMs||0,R),ft=d||I?.lastChatAt||Date.now();(!I||I.userMsgs!==z||I.aiMsgs!==G||V-(I.durationMs||0)>=3e4||I.charName!==t)&&(j=!0),O.usageStats.chats[M]={charName:t,charAvatar:e||"",chatId:a,userMsgs:z,aiMsgs:G,durationMs:V,lastChatAt:ft}}return j}function _a(t){if(Array.isArray(t))return t;if(t&&typeof t=="object"){if(Array.isArray(t.messages))return t.messages;if(Array.isArray(t.chat))return t.chat}return[]}function Bt(){try{const t=X(),e=Array.isArray(t.chat)?t.chat:[];if(e.length===0)return;let a="",s="",r="";if(t.groupId){const m=(Array.isArray(t.groups)?t.groups:[]).find(b=>String(b?.id)===String(t.groupId));if(!m)return;const u=String(m.name||m.id||"").trim();if(!u)return;a=`${u} (群聊)`,s=String(m.avatar_url||`group:${m.id}`).trim(),r=String(m.chat_id||t.chatId||(typeof t.getCurrentChatId=="function"?t.getCurrentChatId():"")||"").replace(/\.jsonl$/i,"").trim()}else{const m=At();if(!m?.name)return;const u=(Array.isArray(t.characters)?t.characters:[])[m.index];a=m.name,s=m.avatar,r=String(t.chatId||u?.chat||(typeof t.getCurrentChatId=="function"?t.getCurrentChatId():"")||"").replace(/\.jsonl$/i,"").trim()}if(!r)return;const n=at();if(n.length===0)return;const i=dt(),l=t.powerUserSettings||globalThis.power_user||{},c=i||l.default_persona||n[0]?.avatarId||"";We({charName:a,charAvatar:s,chatId:r,headerObj:{user_name:t.name1,chat_metadata:t.chatMetadata||globalThis.chat_metadata||{}},messages:e,allPersonas:n,fallbackAvatarId:i,unattributedUserFallbackId:c})&&(F(),D())}catch(t){console.warn(`[${tt}] 记录当前聊天统计跳过:`,t)}}function Be(t=document.querySelector("#stm_pw_wardrobe_modal")){const e=t?.querySelector(".st-pw-scan-status");if(!e)return;const a=o.wardrobeScanProgress;e.hidden=!a,e.querySelector("[data-pw-scan-label]").textContent=a?.name?`正在扫描统计 · ${a.name}`:"正在扫描统计",e.querySelector("[data-pw-scan-count]").textContent=a?.total?`${a.current} / ${a.total}`:"";const s=e.querySelector("progress");a?.total?(s.max=a.total,s.value=a.current):s.removeAttribute("value"),t.querySelector(".st-pw-home-scan-btn").disabled=o.isScanningHistory,t.querySelector(".st-pw-scan-indicator").hidden=!a}function He(t,e,a){o.wardrobeScanProgress={current:t,total:e,name:a},Be()}async function Sa({silent:t=!1}={}){if(!o.isScanningHistory){o.isScanningHistory=!0,t||(o.scanProgressText="准备扫描…",He(0,0,""),F(),W());try{await gt();const e=X(),a=typeof e.getRequestHeaders=="function"?e.getRequestHeaders():{"Content-Type":"application/json"};let s=Array.isArray(e.characters)?e.characters:[];if(s.length>0)o.cachedHostCharacters=s;else try{const g=await fetch("/api/characters/all",{method:"POST",headers:a,body:JSON.stringify({})});if(g.ok){const A=await g.json();Array.isArray(A)&&A.length>0&&(s=A,o.cachedHostCharacters=A)}}catch{}const r=Array.isArray(e.groups)?e.groups:[],n=at(),i=e.powerUserSettings||globalThis.power_user||{},l=dt(),c=i.default_persona||l||(n.length===1?n[0].avatarId:"");let m=0,u=0;const b=s.length+r.length;for(let g=0;g<s.length;g++){const A=s[g],h=String(A?.name||"").trim(),C=String(A?.avatar||"").trim();if(!h||!C)continue;t||(o.scanProgressText=`扫描中 (${g+1}/${b})：${h}`,He(g+1,b,h),It({forceRight:!0}));let v=[];try{const $=await fetch("/api/characters/chats",{method:"POST",headers:a,body:JSON.stringify({avatar_url:C,ch_name:h,metadata:!0})});if($.ok){const E=await $.json();v=Array.isArray(E)?E:Object.values(E||{})}}catch{}if(!Array.isArray(v)||v.length===0)continue;let S=!1;const y=n.filter($=>$.meta.boundCharacters.some(E=>E.toLowerCase()===h.toLowerCase())),f=y.length===1?y[0].avatarId:"";for(const $ of v){const E=String($?.file_name||$?.file_id||"").trim();if(!E)continue;const L=E.replace(/\.jsonl$/i,"");try{const d=await fetch("/api/chats/get",{method:"POST",headers:a,body:JSON.stringify({ch_name:h,file_name:L,avatar_url:C,allow_not_found:!0})});if(!d.ok)continue;const p=_a(await d.json());if(!Array.isArray(p)||p.length===0)continue;const w=p[0],k=w&&typeof w=="object"&&!Object.hasOwn(w,"mes")&&(Object.hasOwn(w,"user_name")||Object.hasOwn(w,"chat_metadata")),q=k?{...w,chat_metadata:{...$?.chat_metadata||{},...w.chat_metadata||{}}}:{chat_metadata:$?.chat_metadata||{}},M=k?p.slice(1):p;if(M.length===0)continue;We({charName:h,charAvatar:C,chatId:L,headerObj:q,messages:M,allPersonas:n,fallbackAvatarId:f,unattributedUserFallbackId:f||c})&&(u++,S=!0)}catch{}}S&&m++}for(let g=0;g<r.length;g++){const A=r[g],h=String(A?.name||A?.id||"").trim();if(!h)continue;const C=`${h} (群聊)`;t||He(s.length+g+1,b,C);const v=String(A?.avatar_url||`group:${A.id}`).trim(),S=new Set;if(A?.chat_id&&S.add(String(A.chat_id).replace(/\.jsonl$/i,"").trim()),Array.isArray(A?.chats))for(const E of A.chats){const L=String(E||"").replace(/\.jsonl$/i,"").trim();L&&S.add(L)}if(S.size===0)continue;const y=n.filter(E=>E.meta.boundCharacters.some(L=>L.toLowerCase()===h.toLowerCase())),f=y.length===1?y[0].avatarId:"";let $=!1;for(const E of S)try{const L=await fetch("/api/chats/group/get",{method:"POST",headers:a,body:JSON.stringify({id:E,allow_not_found:!0})});if(!L.ok)continue;const d=_a(await L.json());if(!Array.isArray(d)||d.length===0)continue;const p=d[0],w=p&&typeof p=="object"&&!Object.hasOwn(p,"mes")&&(Object.hasOwn(p,"user_name")||Object.hasOwn(p,"chat_metadata")),k=w?p:{chat_metadata:{}},q=w?d.slice(1):d;if(q.length===0)continue;We({charName:C,charAvatar:v,chatId:E,headerObj:k,messages:q,allPersonas:n,fallbackAvatarId:f,unattributedUserFallbackId:f||c})&&(u++,$=!0)}catch{}$&&m++}if(Bt(),s.length>0||r.length>0){const g=Y();g._autoScannedStatsVersion=2}D(),t||globalThis.toastr?.success?.(`历史统计回溯完成：共扫描识别 ${m} 个角色/群聊、${u} 个聊天档`)}catch(e){console.error(`[${tt}] 历史聊天扫描异常:`,e),t||globalThis.toastr?.error?.(`扫描出错：${e.message}`)}finally{o.isScanningHistory=!1,o.scanProgressText="",o.wardrobeScanProgress=null,Be(),F(),W()}}}function ne(t=500){if(!(o.isScanningHistory||o.hasCompletedAutoStatsScan)){if(Y()._autoScannedStatsVersion===2){o.hasCompletedAutoStatsScan=!0;return}o.autoStatsScanTimerId||(o.autoStatsScanTimerId=setTimeout(async()=>{if(o.autoStatsScanTimerId=null,!(o.isScanningHistory||o.hasCompletedAutoStatsScan))try{o.hasCompletedAutoStatsScan=!0,await Sa({silent:!0})}catch{}},t))}}function Qt(){try{const t=X(),e=Array.isArray(t.characters)&&t.characters.length>0?t.characters:o.cachedHostCharacters,a=t.characterId!==void 0&&t.characterId!==null?Number(t.characterId):-1,s=r=>r?typeof t.getThumbnailUrl=="function"?t.getThumbnailUrl("avatar",r):`/characters/${encodeURIComponent(r)}`:"";return e.map((r,n)=>({index:n,name:String(r?.name||"").trim(),avatar:String(r?.avatar||"").trim(),avatarUrl:s(r?.avatar),isCurrent:n===a&&Array.isArray(t.characters)&&t.characters.length>0})).filter(r=>r.name)}catch{return[]}}function At(){return Qt().find(t=>t.isCurrent)||null}function ze(){const t=new Set;try{const a=X();if(typeof a.getWorldInfoNames=="function")for(const s of a.getWorldInfoNames())typeof s=="string"&&s.trim()&&t.add(s.trim())}catch{}if(Array.isArray(o.hostWorldInfoModule?.world_names))for(const a of o.hostWorldInfoModule.world_names)typeof a=="string"&&a.trim()&&t.add(a.trim());if(Array.isArray(globalThis.world_names))for(const a of globalThis.world_names)typeof a=="string"&&a.trim()&&t.add(a.trim());const e=["#world_editor_select option","#persona_description_lorebook option","#character_world option"];for(const a of e)document.querySelectorAll(a).forEach(s=>{const r=(s.textContent||"").trim(),n=(s.value||"").trim();r&&!r.startsWith("---")&&!r.startsWith("Select")&&!r.includes("None")&&!r.includes("无")&&n!==""&&t.add(r)});return[...t].sort((a,s)=>a.localeCompare(s,"zh-CN"))}function dt(){if(typeof o.hostPersonasModule?.user_avatar=="string"&&o.hostPersonasModule.user_avatar.trim())return o.hostPersonasModule.user_avatar.trim();if(typeof globalThis.user_avatar=="string"&&globalThis.user_avatar.trim())return globalThis.user_avatar.trim();const t=document.querySelector("#user_avatar_block .avatar-container.selected[data-avatar-id]");if(t)return t.getAttribute("data-avatar-id")||"";try{const e=X(),a=e.powerUserSettings||globalThis.power_user;if(a?.chat_metadata?.persona)return a.chat_metadata.persona;if(e.chatMetadata?.persona)return e.chatMetadata.persona;if(a?.personas&&typeof a.personas=="object"){const s=Object.entries(a.personas),r=s.find(([i,l])=>{const c=a.persona_descriptions?.[i]?.description??"";return l===e.name1&&c===(a.persona_description??"")});if(r)return r[0];const n=s.find(([i,l])=>l===e.name1);if(n)return n[0]}if(a?.default_persona)return a.default_persona}catch{}return""}function ys(){if(!o.personaThumbnailUnsupported)try{const t=document.querySelector("#user_avatar_block .avatar-container[data-avatar-id] img[src]")?.getAttribute("src")||"";t&&t.includes("User Avatars/")&&!t.includes("thumbnail")&&(o.personaThumbnailUnsupported=!0)}catch{}}function Ot(t){const e=String(t||"").trim();if(!e)return"img/ai4.png";const a=o.avatarCacheBust.get(e);return`User Avatars/${encodeURIComponent(e)}${a?`?t=${a}`:""}`}function ka(t){const e=String(t||"").trim();if(!e||e==="none")return"";const a=e.match(/url\((['"]?)(.*?)\1\)/i)?.[2]?.trim()||"";return mt(a)?"":a}function mt(t){const e=String(t||"").trim();return!!(!e||e.includes("R0lGODlhAQAB")||e.includes("R0lGODdhAQAB")||e.includes("iVBORw0KGgoAAAANSUhEUgAAAAEAAAAB")||e.startsWith("data:image/")&&e.length<240||e==="about:blank")}function Ge(t){if(!t||typeof t.getAttribute!="function")return"";for(const e of["data-src","data-lazy-src","data-original","data-url","data-echo","data- lazy"]){const a=String(t.getAttribute(e)||"").trim();if(a&&!mt(a))return a}return""}function Aa(t){if(typeof t!="string")return!1;const e=t.trim();return!e||e.length>2e6||mt(e)?!1:e.startsWith("https://")||e.startsWith("http://")||e.startsWith("data:image/")||e.startsWith("blob:")||e.startsWith("/user/images/")||e.startsWith("user/images/")||e.startsWith("/assets/")||e.startsWith("assets/")?!0:/\.(png|webp|jpg|jpeg|gif|avif|svg)(\?.*)?$/i.test(e)}function Rt(t,e){const a=String(t||"").trim();if(!a||mt(a)||a.endsWith("img/ai4.png")||a==="img/ai4.png")return!1;if(a.startsWith("blob:")||a.startsWith("data:image/"))return!0;const s=String(e||"").trim(),r=encodeURIComponent(s);try{const n=new URL(a,globalThis.location?.href||"http://127.0.0.1/");if(!(!globalThis.location?.origin||globalThis.location.origin==="null"||n.origin===globalThis.location.origin))return!0;const i=n.pathname||"";if(i.endsWith("/thumbnail")&&n.searchParams.get("type")==="persona"){const l=n.searchParams.get("file")||"";return!!(s&&l&&l!==s)}return i.includes("/User%20Avatars/")||i.includes("/User Avatars/")?!!(s&&!i.endsWith(`/${r}`)&&!i.endsWith(`/${s}`)):!0}catch{return!a.includes("thumbnail?type=persona")&&!a.includes(`User Avatars/${r}`)&&!a.includes(`User Avatars/${s}`)}}function $s(t){const e=String(t||"").trim();return!e||e.startsWith("blob:")||mt(e)?!1:e.startsWith("data:image/")?e.length<=48e3:!0}function _s(){o.avatarCacheSaveTimer&&clearTimeout(o.avatarCacheSaveTimer),o.avatarCacheSaveTimer=setTimeout(()=>{o.avatarCacheSaveTimer=null,D()},1500)}function Kt(t,e){const a=String(t||"").trim(),s=String(e||"").trim();if(!a||!s||mt(s))return!1;const r=o.resolvedExternalAvatars.get(a);o.resolvedExternalAvatars.set(a,s),o.whitePlaceholderIds.delete(a);try{const n=Y();$s(s)&&n.avatarUrlCache[a]!==s&&(n.avatarUrlCache[a]=s,_s())}catch{}if(r!==s){try{const n=globalThis.CSS?.escape?globalThis.CSS.escape(a):a.replaceAll('"','\\"');document.querySelectorAll(`#st_pw_inline_left_panel img[data-avatar-id="${n}"], #stm_pw_wardrobe_modal img[data-avatar-id="${n}"], #st_pw_native_persona_helper img[data-avatar-id="${n}"]`).forEach(i=>{i.getAttribute("src")!==s&&(i.dataset.triedExt="1",i.classList.remove("st-pw-placeholder-pending"),i.setAttribute("src",s))})}catch{}return!0}return!1}function ie(){let t=0;try{const e=X(),a=e.powerUserSettings||globalThis.power_user||{},s=a.personas&&typeof a.personas=="object"?a.personas:{},r=a.persona_descriptions&&typeof a.persona_descriptions=="object"?a.persona_descriptions:{},n=new Set([...Object.keys(s),...Object.keys(r),...o.diskAvatarSet instanceof Set?[...o.diskAvatarSet]:[]]);if(n.size===0)return 0;const i=m=>{if(Aa(m))return m.trim();if(m&&typeof m=="object"&&!Array.isArray(m)){for(const u of["avatarUrl","avatar_url","cloudAvatar","cloud_avatar","customAvatar","custom_avatar","url","src","image","img","icon"])if(Aa(m[u]))return m[u].trim()}return""};for(const m of n){const u=r[m];if(!u||typeof u!="object")continue;const b=i(u);b&&Rt(b,m)&&Kt(m,b)&&t++}const l=(m,u=0)=>{if(!m||typeof m!="object"||u>3)return;if(Array.isArray(m)){if(m.length>2e3)return;for(const g of m){if(!g||typeof g!="object")continue;const A=String(g.avatarId||g.avatar||g.id||g.key||g.file||"").trim();if(A&&n.has(A)){const h=i(g);h&&Rt(h,A)&&Kt(A,h)&&t++}}return}const b=Object.entries(m);if(!(b.length>3e3))for(const[g,A]of b){if(n.has(g)){const h=i(A);if(h&&Rt(h,g)){Kt(g,h)&&t++;continue}}A&&typeof A=="object"&&l(A,u+1)}},c=e.extensionSettings||{};for(const[m,u]of Object.entries(c))m===tt||!u||typeof u!="object"||l(u,0);if(typeof globalThis.localStorage<"u")for(let m=0;m<globalThis.localStorage.length;m++){const u=globalThis.localStorage.key(m)||"";if(!/avatar|persona|tuchuang|cloud|img|pic|图床|头像|人设/i.test(u)||u.includes(tt))continue;const b=globalThis.localStorage.getItem(u)||"";if(!(!b||b.length>2e6||b[0]!=="{"&&b[0]!=="["))try{l(JSON.parse(b),0)}catch{}}}catch{}return t}function Ca(t){try{if(!(t instanceof HTMLImageElement)||!t.complete)return!1;const e=t.naturalWidth||0,a=t.naturalHeight||0;if(e===0||a===0)return!1;if(e<=4&&a<=4)return!0;if(!o._probeCanvas&&typeof document.createElement=="function"){const g=document.createElement("canvas");typeof g.getContext=="function"&&(g.width=6,g.height=6,o._probeCanvas=g)}const s=o._probeCanvas?.getContext?.("2d",{willReadFrequently:!0});if(!s)return!1;s.clearRect(0,0,6,6),s.drawImage(t,0,0,6,6);const r=s.getImageData(0,0,6,6).data;let n=255,i=0,l=255,c=0,m=255,u=0,b=255;for(let g=0;g<r.length;g+=4){const A=r[g],h=r[g+1],C=r[g+2],v=r[g+3];A<n&&(n=A),A>i&&(i=A),h<l&&(l=h),h>c&&(c=h),C<m&&(m=C),C>u&&(u=C),v<b&&(b=v)}return b===0&&i===0&&c===0&&u===0||b>=240&&n>=235&&l>=235&&m>=235&&i-n<=6&&c-l<=6&&u-m<=6}catch{return!1}}function le(){let t=0;try{const e=document.querySelector("#user_avatar_block");if(!e)return 0;e.querySelectorAll(".avatar-container[data-avatar-id]").forEach(a=>{const s=a.getAttribute("data-avatar-id")?.trim();if(!s)return;const r=a.querySelector(".avatar"),n=a.querySelectorAll("img");for(const i of n){const l=Ge(i),c=[l,i.getAttribute("src"),i.currentSrc];for(const u of c){const b=String(u||"").trim();if(!(!b||mt(b))&&Rt(b,s)){Kt(s,b)&&t++;return}}const m=String(l||i.currentSrc||i.getAttribute("src")||"").trim();if(m&&!mt(m)&&o.whitePlaceholderIds.has(s)&&(l||i.complete&&i.naturalWidth>4&&!Ca(i))){o.whitePlaceholderIds.delete(s),o.avatarCacheBust.set(s,Date.now()),Kt(s,`${m}${m.includes("?")?"&":"?"}t=${Date.now()}`),t++;return}}for(const i of[r,a]){if(!i)continue;const l=ka(i.style?.backgroundImage);if(l&&Rt(l,s)){Kt(s,l)&&t++;return}}})}catch{}return t}function _e(t){t&&(t.classList?.remove?.("st-pw-left-taken","st-pw-harvesting-col"),Array.from(t.children||[]).forEach(e=>{!e||!e.style||e.dataset?.stPwHiddenNative==="1"&&(delete e.dataset.stPwHiddenNative,e.style.removeProperty?.("display"),e.style.removeProperty?.("position"),e.style.removeProperty?.("left"),e.style.removeProperty?.("top"),e.style.removeProperty?.("width"),e.style.removeProperty?.("height"),e.style.removeProperty?.("overflow"),e.style.removeProperty?.("opacity"),e.style.removeProperty?.("pointer-events"),e.style.removeProperty?.("clip-path"),e.style.removeProperty?.("z-index"))}))}function Ve(t){if(t){if(!Y().enhanceNativePersonaPanel||o.useRawNativeLeftList){_e(t);return}t.classList?.add?.("st-pw-left-taken"),o.isHarvestingAvatars?t.classList?.add?.("st-pw-harvesting-col"):t.classList?.remove?.("st-pw-harvesting-col"),Array.from(t.children||[]).forEach(e=>{!e||!e.style||e.id==="st_pw_inline_left_panel"||e.id==="form_upload_avatar"||(e.dataset&&(e.dataset.stPwHiddenNative="1"),o.isHarvestingAvatars&&e.id==="user_avatar_block"?(e.style.removeProperty?.("display"),e.style.setProperty?.("position","fixed","important"),e.style.setProperty?.("left","0","important"),e.style.setProperty?.("top","0","important"),e.style.setProperty?.("width","1px","important"),e.style.setProperty?.("height","1px","important"),e.style.setProperty?.("overflow","hidden","important"),e.style.setProperty?.("opacity","0.0001","important"),e.style.setProperty?.("pointer-events","none","important"),e.style.setProperty?.("clip-path","inset(50%)","important"),e.style.setProperty?.("z-index","-9999","important")):e.style.setProperty?.("display","none","important"))})}}async function Qe({manual:t=!1}={}){if(ie(),le(),o.isHarvestingAvatars||!t&&o.hasCompletedFullHarvestThisSession&&o.whitePlaceholderIds.size===0)return;o.isHarvestingAvatars=!0,o.hasCompletedFullHarvestThisSession=!0;const e=o.resolvedExternalAvatars.size,a=document.querySelector("#PersonaManagement"),s=document.querySelector("#PersonaManagement .persona_management_left_column"),r=!!(a&&a.classList.contains("closedDrawer"));r&&a.classList.add("st-pw-harvesting-drawer"),Ve(s);try{await yt();const n=X().accountStorage||globalThis.localStorage,i="Personas_PerPage",l=n?.getItem?.(i)??null;if(!o.useRawNativeLeftList&&typeof o.hostPersonasModule?.getUserAvatars=="function")try{n?.setItem?.(i,"1000"),await o.hostPersonasModule.getUserAvatars(!0,dt())}catch(c){console.warn(`[${tt}] 唤醒原生 getUserAvatars 采集跳过:`,c)}finally{l!=null?n?.setItem?.(i,String(l)):n?.removeItem?.(i)}for(const c of[120,450,1100,2400])await new Promise(m=>setTimeout(m,c)),ie(),le()}finally{r&&a&&a.classList.remove("st-pw-harvesting-drawer"),o.isHarvestingAvatars=!1,Ve(s)}if(t){const n=Math.max(0,o.resolvedExternalAvatars.size-e);F(),W(),globalThis.toastr?.success?.(n>0?`已同步捕获 ${n} 个云端/美化头像（共缓存 ${o.resolvedExternalAvatars.size} 个）`:"已同步刷新人设与头像列表")}}function Ke(t=220){o.isHarvestingAvatars||o.hasCompletedFullHarvestThisSession||o.harvestTimerId||(o.harvestTimerId=setTimeout(()=>{o.harvestTimerId=null,Qe({manual:!1})},t))}function Ss(){if(typeof MutationObserver>"u")return;const t=document.querySelector("#PersonaManagement");if(!t)return;let e=null;const a=()=>{e&&clearTimeout(e),e=setTimeout(()=>{e=null,le()>0&&!o.hasCompletedFullHarvestThisSession&&Ke(180)},80)},s=new MutationObserver(r=>{let n=!1,i=!1;const l=document.querySelector("#user_avatar_block");for(const c of r)c.target===t&&c.attributeName==="class"?t.classList.contains("openDrawer")&&(n=!0):l&&(c.target===l||l.contains(c.target))&&(i=!0);n?(It(),a()):i&&a()});s.observe(t,{attributes:!0,attributeFilter:["class","src","style","data-src","data-lazy-src"],childList:!0,subtree:!0}),o.disposers.push(()=>{e&&clearTimeout(e),s.disconnect()})}function Se(t){const e=String(t||"").trim();if(!e)return"img/ai4.png";ys();const a=o.avatarCacheBust.get(e);if(!a){const s=o.resolvedExternalAvatars.get(e);if(s&&!mt(s))return s;try{const r=globalThis.CSS?.escape?globalThis.CSS.escape(e):e.replaceAll('"','\\"'),n=document.querySelector(`#user_avatar_block .avatar-container[data-avatar-id="${r}"]`);if(n){const i=n.querySelector("img"),l=Ge(i);if(l)return Rt(l,e)&&o.resolvedExternalAvatars.set(e,l),l;const c=i?.getAttribute("src")?.trim()||"";if(c&&!mt(c))return Rt(c,e)&&o.resolvedExternalAvatars.set(e,c),c;const m=ka(n.querySelector(".avatar")?.style?.backgroundImage||n.style?.backgroundImage);if(m&&Rt(m,e))return o.resolvedExternalAvatars.set(e,m),m}}catch{}try{const r=Y().avatarUrlCache?.[e];if(r&&!mt(r))return r}catch{}}if(!o.personaThumbnailUnsupported)try{const s=X();if(typeof s.getThumbnailUrl=="function"){const r=s.getThumbnailUrl("persona",e);return a?`${r}${r.includes("?")?"&":"?"}t=${a}`:r}}catch{}return Ot(e)}function Dt(t){!t||t.dataset.avatarErrBound==="1"||(t.dataset.avatarErrBound="1",t.addEventListener("load",e=>{const a=e.target;if(!(a instanceof HTMLImageElement))return;const s=a.getAttribute("data-avatar-id");if(!s)return;const r=a.getAttribute("src")||"";if(r.endsWith("img/ai4.png")){a.classList.remove("st-pw-placeholder-pending");return}if(mt(r)){const n=Ge(a)||a.getAttribute("data-real-src")||"";if(n&&!mt(n)&&!a.dataset.restoredRealSrc){a.dataset.restoredRealSrc="1",a.classList.remove("b-lazy","lazyload"),a.classList.add("b-loaded","loaded"),a.setAttribute("data-loaded","true"),a.setAttribute("src",n);return}}if(Ca(a)){const n=o.resolvedExternalAvatars.get(s)||Y().avatarUrlCache?.[s]||"";if(n&&n!==r&&!a.dataset.triedExt){a.dataset.triedExt="1",a.setAttribute("src",n);return}const i=a.getAttribute("data-fallback-src")||Ot(s);if(!a.dataset.triedDirect&&r!==i&&r.includes("thumbnail")){a.dataset.triedDirect="1",a.setAttribute("src",i);return}a.classList.add("st-pw-placeholder-pending"),o.whitePlaceholderIds.add(s),Ke(150)}else a.classList.remove("st-pw-placeholder-pending"),o.whitePlaceholderIds.delete(s)},!0),t.addEventListener("error",e=>{const a=e.target;if(!(a instanceof HTMLImageElement))return;const s=a.getAttribute("data-avatar-id");if(!s)return;const r=a.getAttribute("src")||"",n=a.getAttribute("data-fallback-src")||Ot(s);try{const i=Y();i.avatarUrlCache?.[s]===r&&(delete i.avatarUrlCache[s],o.resolvedExternalAvatars.delete(s),o.hasCompletedFullHarvestThisSession=!1,Ke(250))}catch{}if(!a.dataset.triedDirect&&r!==n){a.dataset.triedDirect="1",r.includes("thumbnail")&&r.includes("persona")&&(o.personaThumbnailUnsupported=!0,document.querySelectorAll("img[data-avatar-id][data-fallback-src]").forEach(i=>{const l=i.getAttribute("src")||"",c=i.getAttribute("data-fallback-src")||"";i!==a&&!i.dataset.triedDirect&&c&&l.includes("thumbnail")&&l.includes("persona")&&(i.dataset.triedDirect="1",i.setAttribute("src",c))})),a.setAttribute("src",n);return}a.dataset.triedDefault||(a.dataset.triedDefault="1",a.classList.remove("st-pw-placeholder-pending"),a.setAttribute("src","img/ai4.png"))},!0))}async function Xe({targetAvatarId:t=""}={}){if(t){const a=document.querySelector("#avatar_upload_overwrite"),s=document.querySelector("#avatar_upload_file");if(a&&s){a.value=t,s.click();return}dt()!==t&&await pe(t,{allowChatAutoLock:!1});const r=document.querySelector("#persona_set_image_button");if(r){r.click();return}return}const e=document.querySelector("#user_avatar_block .avatar_upload");if(e)e.click();else{const a=document.querySelector("#avatar_upload_overwrite");a&&(a.value=""),document.querySelector("#avatar_upload_file")?.click()}}function ce(t){if(!t||typeof t!="object")return[];if(typeof o.hostPersonasModule?.getDedicatedPersonaEntriesFromCharacter=="function")try{const a=o.hostPersonasModule.getDedicatedPersonaEntriesFromCharacter(t);if(Array.isArray(a))return a}catch{}const e=t?.data?.extensions?.luker?.dedicated_personas;if(Array.isArray(e))return e;if(typeof t?.json_data=="string"&&t.json_data.trim())try{const a=JSON.parse(t.json_data)?.data?.extensions?.luker?.dedicated_personas;if(Array.isArray(a))return a}catch{}return[]}function at(){let t=null;try{t=X()}catch{}const e=t?.powerUserSettings||globalThis.power_user||{},a=e.personas&&typeof e.personas=="object"?e.personas:{},s=e.persona_descriptions&&typeof e.persona_descriptions=="object"?e.persona_descriptions:{},r=Array.isArray(t?.characters)&&t.characters.length>0?t.characters:o.cachedHostCharacters,n=Qt(),i=new Map(n.map(S=>[S.avatar,S])),l=new Map(n.map(S=>[S.name.toLowerCase(),S])),c=Array.isArray(t?.groups)?t.groups:[],m=new Map(c.map(S=>[String(S.id),String(S.name||S.id)])),u=dt(),b=new Map,g=o.diskAvatarFetched&&o.diskAvatarSet instanceof Set&&o.diskAvatarSet.size>0;let A=0,h=0;for(const[S,y]of Object.entries(a)){const f=String(S||"").trim();if(!f)continue;const $=f===u;if(g&&!o.diskAvatarSet.has(f)&&!$){A++;continue}const E=s[f]||{},L=String(E.lorebook||$&&e.persona_description_lorebook||""),d=Array.isArray(E.connections)?E.connections:[];b.set(f,{avatarId:f,name:String(y||f),description:String(E.description??($?e.persona_description??"":"")),lorebook:L,position:E.position,depth:E.depth,role:E.role,title:String(E.title??""),connections:d,lukerDedicatedChars:[],isLukerCharacterOnly:!1,avatarUrl:Se(f),isActive:$})}const C=(S,y,f)=>{if(b.has(S))return b.get(S);const $=String(y||"").trim().toLowerCase(),E=String(f||"").trim();if(!$)return null;for(const L of b.values())if(L.name.trim().toLowerCase()===$&&L.description.trim()===E)return L;for(const L of b.values())if(L.name.trim().toLowerCase()===$&&(!E||!L.description.trim()))return L;return null};for(const S of r){const y=String(S?.name||"").trim(),f=String(S?.avatar||"").trim();if(!y)continue;const $=ce(S);for(const E of $){const L=String(E?.avatar||"").trim(),d=String(E?.name||L).trim();if(!L&&!d)continue;const p=String(E?.description??""),w=!!(L&&L===u),k=C(L,d,p);if(k)k.avatarId!==L&&h++,k.lukerDedicatedChars.includes(y)||k.lukerDedicatedChars.push(y),!k.description&&p&&(k.description=p),!k.lorebook&&E.lorebook&&(k.lorebook=String(E.lorebook)),w&&(k.isActive=!0);else{const q=L||`luker_dedicated__${y}__${d}.png`;if(g&&L&&!o.diskAvatarSet.has(L)&&!p.trim()&&!w){A++;continue}b.set(q,{avatarId:q,name:d||q,description:String(p||(w?e.persona_description??"":"")),lorebook:String(E.lorebook||w&&e.persona_description_lorebook||""),position:E.position,depth:E.depth,role:E.role,title:String(E.title??""),connections:[],lukerDedicatedChars:[y],lukerCharacterAvatars:f?[f]:[],isLukerCharacterOnly:!0,avatarUrl:Se(q),isActive:w})}}}if(o.lastExcludedOrphanCount=A,o.lastMergedDuplicateCount=h,document.querySelectorAll("#user_avatar_block .avatar-container[data-avatar-id]").forEach(S=>{const y=S.getAttribute("data-avatar-id");if(!y)return;const f=S.querySelector(".ch_name")?.textContent?.trim()||S.getAttribute("title")||y,$=S.querySelector(".ch_description")?.textContent?.trim()||"",E=Se(y),L=S.classList.contains("selected")||y===u,d=s[y]||{};if(!b.has(y))b.set(y,{avatarId:y,name:f,description:String(d.description??$),lorebook:String(d.lorebook??""),title:String(d.title??""),connections:Array.isArray(d.connections)?d.connections:[],lukerDedicatedChars:[],isLukerCharacterOnly:!1,avatarUrl:E,isActive:L});else{const p=b.get(y);L&&(p.isActive=!0),E&&(p.avatarUrl=E)}}),!(typeof o.hostPersonasModule?.getDedicatedPersonaEntriesFromCharacter=="function"||typeof o.hostPersonasModule?.setCharacterDedicatedPersonaEntries=="function")&&g){for(const S of o.diskAvatarSet)if(!b.has(S)){const y=s[S]||{},f=S==="user-default.png"||S===u&&t?.name1?String(t?.name1||"User"):S.replace(/\.(png|webp|jpg|jpeg|gif)$/i,"");b.set(S,{avatarId:S,name:String(a[S]||f),description:String(y.description??(S===u?e.persona_description??"":"")),lorebook:String(y.lorebook??(S===u?e.persona_description_lorebook??"":"")),title:String(y.title??""),connections:Array.isArray(y.connections)?y.connections:[],lukerDedicatedChars:[],isLukerCharacterOnly:!1,avatarUrl:Se(S),isActive:S===u})}}const v=[...b.values()];for(const S of v){const y=nt(S.avatarId),f=new Set(y.boundCharacters.filter(Boolean));for(const $ of S.lukerDedicatedChars||[])$&&f.add($);for(const $ of S.connections)if($?.id){if($.type==="character"){const E=i.get($.id)?.name||String($.id).replace(/\.(png|webp|jpg|jpeg)$/i,"");E&&f.add(E)}else if($.type==="group"){const E=m.get(String($.id));E&&f.add(E)}}y.boundCharacters=[...f],S.meta=y,S.resolvedChars=y.boundCharacters.map($=>{const E=l.get($.toLowerCase());return{name:$,avatar:E?.avatar||"",avatarUrl:E?.avatarUrl||"",isCurrent:!!E?.isCurrent}})}return v}function Je(t){return xt(String(t||"").replaceAll("/","·"))}function ke(t){const e=new Map;for(const a of t||[]){const s=Je(a?.name);if(!s)continue;const r=s.toLowerCase();e.has(r)||e.set(r,{name:s,keyLower:r,members:[]}),e.get(r).members.push(a)}return[...e.values()].filter(a=>a.members.length>=2).sort((a,s)=>s.members.length!==a.members.length?s.members.length-a.members.length:a.name.localeCompare(s.name,"zh-CN"))}function ks(t){const e=Y(),a=Array.isArray(t)?t:at(),s=ke(a);if(s.length===0)return{groupCount:0,memberCount:0};const r=[...new Set(e.groups.filter(Boolean))];let n=0,i=0;for(const l of s){const c=r.find(u=>{const b=rt(u);return u.toLowerCase()===l.keyLower||b.isSubgroup&&b.child.toLowerCase()===l.keyLower})||l.name;e.groups.includes(c)||e.groups.push(c),Array.isArray(e.excludedAutoSameNames)&&(e.excludedAutoSameNames=e.excludedAutoSameNames.filter(u=>String(u||"").trim().toLowerCase()!==l.keyLower));for(const u of l.members)Vt(nt(u.avatarId),c),i++;o.collapsedSections.delete(`group:${c}`);const m=rt(c);m.isSubgroup&&o.collapsedSections.delete(`gparent:${m.parent}`),n++}return $t(),F(),D(),{groupCount:n,memberCount:i}}function Xt(t){const e=Y(),a=Qt(),s=new Map(a.map(h=>[h.name.toLowerCase(),h])),r=At(),n=new Map;for(const h of t)for(const C of h.meta.boundCharacters){const v=String(C||"").trim();if(!v)continue;const S=v.toLowerCase();if(!n.has(S)){const y=s.get(S);n.set(S,{id:`char:${v}`,type:"character",name:y?.name||v,avatarUrl:y?.avatarUrl||"",isCurrentChar:!!(r&&r.name.toLowerCase()===S),members:[]})}n.get(S).members.push(h)}const i=[...n.values()].sort((h,C)=>h.isCurrentChar!==C.isCurrentChar?h.isCurrentChar?-1:1:C.members.length!==h.members.length?C.members.length-h.members.length:h.name.localeCompare(C.name,"zh-CN")),l=new Set(e.groups.filter(Boolean));for(const h of t)for(const C of ot(h.meta))l.add(C);const c=ke(t),m=new Map,u=new Map;if(e.autoGroupSameName&&c.length>0){const h=new Set((e.excludedAutoSameNames||[]).map(v=>String(v||"").trim().toLowerCase())),C=[...l];for(const v of c){const S=C.find(y=>{const f=rt(y);return y.toLowerCase()===v.keyLower||f.isSubgroup&&f.child.toLowerCase()===v.keyLower});S?(m.set(v.keyLower,S),u.set(S,{bucket:v,isAutoOnly:!1})):h.has(v.keyLower)||(l.add(v.name),m.set(v.keyLower,v.name),u.set(v.name,{bucket:v,isAutoOnly:!0}))}}const b=new Set,g=ia([...l],Array.isArray(e.wardrobeGroupOrder)?e.wardrobeGroupOrder:[]).map(h=>{const C=u.get(h)||null,v=t.filter(y=>{if(Ue(y.meta,h))return!0;if(e.autoGroupSameName){const f=Je(y.name).toLowerCase();if(f&&m.get(f)===h)return!0}return!1});for(const y of v)b.add(y.avatarId);const S=v.find(y=>y.isActive)||v[0]||null;return{id:`group:${h}`,type:"group",name:h,isSameNameGroup:!!C,isAutoSameNameOnly:!!C?.isAutoOnly,repAvatarUrl:C&&S?S.avatarUrl:"",members:v}}),A=t.filter(h=>h.meta.boundCharacters.length===0&&!b.has(h.avatarId));return{characterGroups:i,customGroups:g,ungroupedMembers:A,sameNameBuckets:c}}async function Tt(t,e,{skipRefresh:a=!1}={}){const s=String(e||"").trim();if(!t||!s)return;const r=nt(t);r.boundCharacters.some(n=>n.toLowerCase()===s.toLowerCase())||r.boundCharacters.push(s);try{const n=X(),i=Array.isArray(n.characters)&&n.characters.length>0?n.characters:o.cachedHostCharacters,l=At()?.avatar||"",c=i.filter(b=>String(b?.name||"").trim().toLowerCase()===s.toLowerCase()).sort((b,g)=>b?.avatar===l?-1:g?.avatar===l?1:0),m=n.powerUserSettings||globalThis.power_user;if(m){m.persona_allow_multi_connections=!0;const b=document.querySelector("#persona_allow_multi_connections");b&&(b.checked=!0)}const u=typeof o.hostPersonasModule?.setCharacterDedicatedPersonaEntries=="function";for(const b of c)if(u)ce(b).length>0&&Object.values(Y().profiles||{}).filter(g=>Array.isArray(g?.boundCharacters)&&g.boundCharacters.some(A=>String(A||"").trim().toLowerCase()===s.toLowerCase())).length>=2&&await o.hostPersonasModule.setCharacterDedicatedPersonaEntries(b.avatar,[],{restoreRemovedToGlobal:!0});else if(b?.avatar&&m){m.persona_descriptions||(m.persona_descriptions={}),m.persona_descriptions[t]||(m.persona_descriptions[t]={description:"",position:0,depth:2,role:0,lorebook:"",title:"",connections:[]}),Array.isArray(m.persona_descriptions[t].connections)||(m.persona_descriptions[t].connections=[]);const g=m.persona_descriptions[t].connections;g.some(A=>A.type==="character"&&A.id===b.avatar)||g.push({type:"character",id:b.avatar})}a||(o.hostPersonasModule?.updatePersonaConnectionsAvatarList?.(),o.hostPersonasModule?.updatePersonaUIStates?.())}catch{}a||(F(),D(),W())}async function Jt(t,e,{skipRefresh:a=!1}={}){const s=String(e||"").trim();if(!t||!s)return;const r=nt(t);r.boundCharacters=r.boundCharacters.filter(n=>n.toLowerCase()!==s.toLowerCase());try{const n=X(),i=Array.isArray(n.characters)&&n.characters.length>0?n.characters:o.cachedHostCharacters,l=At()?.avatar||"",c=i.filter(u=>String(u?.name||"").trim().toLowerCase()===s.toLowerCase()).sort((u,b)=>u?.avatar===l?-1:b?.avatar===l?1:0),m=n.powerUserSettings||globalThis.power_user;for(const u of c){if(u?.avatar&&typeof o.hostPersonasModule?.setCharacterDedicatedPersonaEntries=="function"){const b=ce(u),g=b.filter(A=>String(A?.avatar||"").trim()!==t);g.length!==b.length&&await o.hostPersonasModule.setCharacterDedicatedPersonaEntries(u.avatar,g,{restoreRemovedToGlobal:!0})}u?.avatar&&Array.isArray(m?.persona_descriptions?.[t]?.connections)&&(m.persona_descriptions[t].connections=m.persona_descriptions[t].connections.filter(b=>!(b.type==="character"&&b.id===u.avatar)))}a||(o.hostPersonasModule?.updatePersonaConnectionsAvatarList?.(),o.hostPersonasModule?.updatePersonaUIStates?.())}catch{}a||(F(),D(),W())}function Ft(){const t=new Set(at().map(e=>e.avatarId));for(const e of[...o.multiSelectedIds])t.has(e)||o.multiSelectedIds.delete(e);return[...o.multiSelectedIds]}function de(){const t=o.multiSelectedIds.size,e=t>0;document.querySelectorAll("#st_pw_inline_left_panel .st-pw-persona-item[data-avatar-id], #stm_pw_wardrobe_modal .st-pw-persona-item[data-avatar-id]").forEach(a=>{const s=a.getAttribute("data-avatar-id")||"",r=o.multiSelectedIds.has(s);a.classList.toggle("is-multi-checked",r);const n=a.querySelector(".st-pw-multi-check");n&&n.checked!==r&&(n.checked=r)}),document.querySelectorAll(".st-pw-multi-count-num").forEach(a=>{a.textContent=String(t)}),document.querySelectorAll(".st-pw-toggle-multi-btn").forEach(a=>{o.multiSelectMode?(a.classList.add("is-active-mode"),a.innerHTML=`<i class="fa-solid fa-check-double"></i> 完成${t>0?` (${t})`:""}`):(a.classList.remove("is-active-mode"),a.innerHTML='<i class="fa-solid fa-square-check"></i> 多选')}),document.querySelectorAll(".st-pw-multi-group-select, .st-pw-multi-char-select, .st-pw-multi-book-select, .st-pw-multi-fav-on, .st-pw-multi-fav-off, .st-pw-multi-export, .st-pw-multi-delete, .st-pw-multi-clear, [data-pw-needs-selection]").forEach(a=>{a.disabled=!e}),document.querySelectorAll("[data-pw-bulk-gate]").forEach(a=>a.setAttribute("aria-disabled",String(!e)))}async function Ea(t){const e=Ft();if(e.length===0)return;const a=Y();if(t==="__new__"){Lt({mode:"create_group",preselectedIds:e,onSaved:()=>{o.multiSelectedIds.clear(),W()}});return}if(t==="__ungroup__"){for(const r of e)Wt(nt(r),[]);o.multiSelectedIds.clear(),F(),D(),W(),globalThis.toastr?.success?.(`已清空 ${e.length} 个 User 的全部自定义分组`);return}if(String(t||"").startsWith("remove:")){const r=String(t).slice(7).trim();if(!r)return;for(const n of e)oe(nt(n),r);o.multiSelectedIds.clear(),F(),D(),W(),globalThis.toastr?.success?.(`已将 ${e.length} 个 User 从分组「${r}」移出`);return}const s=String(t||"").replace(/^add:/,"").trim();if(s){a.groups.includes(s)||a.groups.push(s);for(const r of e)Vt(nt(r),s);o.collapsedSections.delete(`group:${s}`),$t(),o.multiSelectedIds.clear(),F(),D(),W(),globalThis.toastr?.success?.(`已将 ${e.length} 个 User 加入分组「${s}」`)}}async function La(t){const e=Ft();if(e.length===0||!t)return;if(t==="__clear_all_chars__"){if(!await St("批量解绑角色卡",`确定清空所选 ${e.length} 个 User 身上的全部角色连线/绑定吗？`))return;const s=at(),r=new Map(s.map(n=>[n.avatarId,n]));for(const n of e){const i=[...r.get(n)?.meta?.boundCharacters||[]];for(const c of i)await Jt(n,c,{skipRefresh:!0});const l=nt(n);l.boundCharacters=[];try{const c=X().powerUserSettings||globalThis.power_user;Array.isArray(c?.persona_descriptions?.[n]?.connections)&&(c.persona_descriptions[n].connections=[])}catch{}}o.hostPersonasModule?.updatePersonaConnectionsAvatarList?.(),o.hostPersonasModule?.updatePersonaUIStates?.(),o.multiSelectedIds.clear(),F(),D(),W(),globalThis.toastr?.success?.(`已清空 ${e.length} 个 User 的全部角色绑定`);return}let a=t;if(t==="__custom_char__"){const s=await se("批量绑定到角色名","",{subtitle:`将选中的 ${e.length} 个 User 绑定到同一角色组`,placeholder:"输入角色名称…"});if(!s||!s.trim())return;a=s.trim()}await yt();for(const s of e)await Tt(s,a,{skipRefresh:!0});o.hostPersonasModule?.updatePersonaConnectionsAvatarList?.(),o.hostPersonasModule?.updatePersonaUIStates?.(),o.collapsedSections.delete(`char:${a}`),$t(),o.multiSelectedIds.clear(),F(),D(),W(),globalThis.toastr?.success?.(`已将 ${e.length} 个 User 绑定到角色「${a}」`)}async function As(t){if(!t)return!1;const e=at().find(r=>r.avatarId===t),a=[...e?.meta?.boundCharacters||[]];if(a.length===0||!await St("清空绑定角色卡",`确定清空「${e?.name||t}」绑定的全部 ${a.length} 张角色卡吗？`))return!1;await yt();for(const r of a)await Jt(t,r,{skipRefresh:!0});const s=nt(t);s.boundCharacters=[];try{const r=X().powerUserSettings||globalThis.power_user;Array.isArray(r?.persona_descriptions?.[t]?.connections)&&(r.persona_descriptions[t].connections=[])}catch{}return o.expandedBoundCharsForAvatar.delete(t),o.hostPersonasModule?.updatePersonaConnectionsAvatarList?.(),o.hostPersonasModule?.updatePersonaUIStates?.(),F(),D(),W(),globalThis.toastr?.success?.(`已清空「${e?.name||t}」的 ${a.length} 个角色绑定`),!0}async function Ia(t){const e=Ft();if(e.length===0||!t)return;const a=t==="__clear_book__"?"":String(t).trim();await yt();for(const s of e)await Ae(s,{lorebook:a});F(),D(),W(),globalThis.toastr?.success?.(a?`已为 ${e.length} 个 User 批量绑定主世界书「${a}」`:`已解绑 ${e.length} 个 User 的主世界书`)}function xa(t){const e=Ft();if(e.length!==0){for(const a of e){const s=nt(a);s.favorite=!!t}F(),D(),W(),globalThis.toastr?.success?.(t?`已批量收藏 ${e.length} 个 User`:`已取消 ${e.length} 个 User 的收藏`)}}async function Ta(t=null){const e=t?[t]:Ft();if(e.length===0)return;const a=dt(),s=[],r=[];for(const h of e)h==="user-default.png"||h===a||h.startsWith("luker_dedicated__")?s.push(h):r.push(h);if(r.length===0){globalThis.toastr?.warning?.("当前正在使用的人设与系统默认人设受保护，不可在批量操作中直接删除");return}const n=at(),i=new Map(n.map(h=>[h.avatarId,h.name])),l=r.slice(0,6).map(h=>i.get(h)||h).join("、"),c=s.length>0?`
（已自动跳过 ${s.length} 个当前使用中/默认保护人设）`:"";if(!await St(t?"删除人设":`批量删除 ${r.length} 个人设`,`确定永久删除「${l}${r.length>6?"…":""}」共 ${r.length} 个人设及其头像吗？此操作不可撤销！${c}`))return;const m=X(),u=typeof m.getRequestHeaders=="function"?m.getRequestHeaders():{"Content-Type":"application/json"},b=m.powerUserSettings||globalThis.power_user||{},g=Y();let A=0;for(const h of r)if(h!==dt())try{(await fetch("/api/avatars/delete",{method:"POST",headers:u,body:JSON.stringify({avatar:h})})).ok&&(A++,b.personas&&delete b.personas[h],b.persona_descriptions&&delete b.persona_descriptions[h],b.default_persona===h&&(b.default_persona=null),delete g.profiles[h],g.avatarUrlCache&&delete g.avatarUrlCache[h],o.multiSelectedIds.delete(h))}catch(C){console.warn(`[${tt}] 批量删除 ${h} 跳过:`,C)}await gt();try{await o.hostPersonasModule?.getUserAvatars?.(!0,dt())}catch{}if(F(),D(),W(),A===0){globalThis.toastr?.warning?.("未删除任何人设，请确认它没有在使用中。");return}globalThis.toastr?.success?.(`已删除 ${A} 个人设${s.length?`（保留 ${s.length} 个受保护项）`:""}`)}async function pe(t,{allowChatAutoLock:e=!1}={}){if(!t)return!1;await yt();const a=at().find(v=>v.avatarId===t),s=()=>{try{const v=nt(t);v.lastUsedAt=Date.now(),D()}catch{}},r=X(),n=r?.powerUserSettings||globalThis.power_user,i=r?.chatMetadata||globalThis.chat_metadata,l=!e&&!!(i&&typeof i=="object"),c=l?Object.hasOwn(i,"persona"):!1,m=l?i.persona:void 0,u=l?Object.hasOwn(i,"last_user_persona"):!1,b=l&&i.last_user_persona?structuredClone(i.last_user_persona):void 0,g=l?Object.hasOwn(i,"luker_last_user_persona"):!1,A=l&&i.luker_last_user_persona?structuredClone(i.luker_last_user_persona):void 0,h=n?.persona_auto_lock,C=()=>{l&&(n&&(n.persona_auto_lock=h),i&&(c?i.persona=m:delete i.persona,u?i.last_user_persona=b:delete i.last_user_persona,g?i.luker_last_user_persona=A:delete i.luker_last_user_persona))};l&&n&&(n.persona_auto_lock=!1);try{if(typeof o.hostPersonasModule?.setUserAvatar=="function")return await o.hostPersonasModule.setUserAvatar(t,l?{syncChatPersona:!1}:void 0),C(),s(),globalThis.toastr?.success?.(`已切换：${a?.name||t}`),W(),!0;const v=CSS.escape?CSS.escape(t):t.replaceAll('"','\\"'),S=document.querySelector(`#user_avatar_block .avatar-container[data-avatar-id="${v}"]`);if(S)return S.click(),C(),s(),globalThis.toastr?.success?.(`已切换：${a?.name||t}`),W(),!0;try{if(typeof r.executeSlashCommandsWithOptions=="function")return await r.executeSlashCommandsWithOptions(`/persona-set mode=lookup "${t}"`),C(),s(),globalThis.toastr?.success?.(`已切换：${a?.name||t}`),W(),!0}catch(y){console.warn(`[${tt}] /persona-set 切换失败:`,y)}}finally{C()}return!1}async function Ae(t,{description:e,lorebook:a}){try{const s=X(),r=s.powerUserSettings||globalThis.power_user,n=t===dt(),i=!!(r?.personas&&Object.hasOwn(r.personas,t));if(r&&((i||!r.persona_descriptions?.[t])&&(r.persona_descriptions||(r.persona_descriptions={}),i&&!r.persona_descriptions[t]&&(r.persona_descriptions[t]={description:"",position:0,depth:2,role:0,lorebook:"",title:"",connections:[]})),e!==void 0&&(r.persona_descriptions?.[t]&&(r.persona_descriptions[t].description=e),n&&(r.persona_description=e)),a!==void 0&&(r.persona_descriptions?.[t]&&(r.persona_descriptions[t].lorebook=a),n&&(r.persona_description_lorebook=a))),typeof o.hostPersonasModule?.setCharacterDedicatedPersonaEntries=="function"){const l=Array.isArray(s.characters)?s.characters:[];for(const c of l){if(!c?.avatar)continue;const m=ce(c),u=m.findIndex(b=>String(b?.avatar||"").trim()===t);if(u!==-1){const b=m.map((g,A)=>A!==u?g:{...g,...e!==void 0?{description:e}:{},...a!==void 0?{lorebook:a}:{}});await o.hostPersonasModule.setCharacterDedicatedPersonaEntries(c.avatar,b)}}}if(n){if(e!==void 0){const l=document.querySelector("#persona_description");l&&l.value!==e&&(l.value=e,l.dispatchEvent(new Event("input",{bubbles:!0})))}if(a!==void 0){const l=document.querySelector("#persona_lore_button");l&&l.classList.toggle("world_set",!!a);const c=document.querySelector("#persona_description_lorebook");c&&(c.value=a||"")}o.hostPersonasModule?.setPersonaDescription?.()}return D(),W(),!0}catch(s){return console.error(`[${tt}] 更新 Persona 数据失败:`,s),!1}}async function qa(t,e,a=null){const s=String(e||"").trim();if(!t||!s)return null;let r=t.description||"";if(t.isActive){const l=document.querySelector("#persona_description");l&&typeof l.value=="string"&&(r=l.value)}const n=t.lorebook||"",i={};if(n)try{const l=await ue(n);for(const[c,m]of Object.entries(l?.entries||{}))m&&typeof m=="object"&&(i[c]={disable:!!m.disable,constant:!!m.constant})}catch(l){console.warn(`[${tt}] 快照读取主世界书条目状态跳过:`,l)}return{id:a||`preset_${Date.now()}_${Math.random().toString(36).slice(2,6)}`,name:s,updatedAt:Date.now(),description:r,lorebook:n,primaryEntryStates:i,extraWorldbooks:structuredClone(t.meta.extraWorldbooks||[]),traits:structuredClone(t.meta.traits||[])}}async function Ce(t,e){if(!t)return!1;const a=nt(t.avatarId),s=a.presets.find(l=>l.id===e);if(!s)return!1;a.extraWorldbooks=structuredClone(s.extraWorldbooks||[]),a.traits=structuredClone(s.traits||[]),a.activePresetId=s.id;const r=s.lorebook!==void 0?s.lorebook:t.lorebook,n=s.description!==void 0?s.description:t.description;Ae(t.avatarId,{description:n,lorebook:r});const i=s.primaryEntryStates;if(r&&i&&typeof i=="object"&&Object.keys(i).length>0)try{const l=await ue(r);let c=!1;for(const[m,u]of Object.entries(i))l?.entries?.[m]&&u&&(!!l.entries[m].disable!=!!u.disable&&(l.entries[m].disable=!!u.disable,c=!0),!!l.entries[m].constant!=!!u.constant&&(l.entries[m].constant=!!u.constant,c=!0));c&&await qt(r,l)}catch(l){console.warn(`[${tt}] 还原快照主世界书条目开关失败:`,l)}return D(),W(),globalThis.toastr?.success?.(`已切换至状态快照「${s.name}」`),!0}async function Ye(t,{customName:e="",fromPreset:a=null}={}){if(!t)return null;await yt();const s=a?`${t.name} (${a.name})`:`${t.name} (变体)`,r=e||await se("输入克隆出的新 User 变体名称",s,{subtitle:"将连同头像、头像轮换、世界书、随身设定与状态快照完整克隆"});if(!r||!r.trim())return null;const n=r.trim(),i=n.replace(/[^a-zA-Z0-9]/g,"").slice(0,20)||"variant",l=`${Date.now()}-${i}.png`,c=X(),m=c.powerUserSettings;try{let f=null;for(const $ of[t.avatarUrl,`/User Avatars/${encodeURIComponent(t.avatarId)}`,"/img/ai4.png"])if($)try{const E=await fetch($);if(E.ok){f=await E.blob();break}}catch{}if(f){const $=new File([f],"avatar.png",{type:f.type||"image/png"}),E=new FormData;E.append("avatar",$),E.append("overwrite_name",l);const L=typeof c.getRequestHeaders=="function"?{...c.getRequestHeaders({omitContentType:!0})}:{};delete L["Content-Type"],delete L["content-type"],await fetch("/api/avatars/upload",{method:"POST",headers:L,cache:"no-cache",body:E})}}catch(f){console.warn(`[${tt}] 克隆头像上传警告（将继续写入人设记录）:`,f)}const u=a&&a.description!==void 0?a.description:t.description||"",b=a&&a.lorebook!==void 0?a.lorebook:t.lorebook||"",g=m?.persona_descriptions?.[t.avatarId]||{},A=g.position??0,h=g.depth??2,C=g.role??0;if(typeof o.hostPersonasModule?.initPersona=="function")try{await o.hostPersonasModule.initPersona(l,n,u,"",{position:A,depth:h,role:C,lorebook:b})}catch{}m&&(m.personas||(m.personas={}),m.persona_descriptions||(m.persona_descriptions={}),m.personas[l]=n,m.persona_descriptions[l]={description:u,position:A,depth:h,role:C,lorebook:b,title:"",connections:structuredClone(g.connections||[])});const v=Y(),S=t.meta,y=ot(S);v.profiles[l]={favorite:!!S.favorite,group:y[0]||"",groups:[...y],tags:[...S.tags||[]],boundCharacters:[...S.boundCharacters||[]],note:S.note||"",extraWorldbooks:structuredClone(a?a.extraWorldbooks||[]:S.extraWorldbooks||[]),traits:structuredClone(a?a.traits||[]:S.traits||[]),presets:structuredClone(S.presets||[]),activePresetId:a?a.id:S.activePresetId||""};for(const f of S.boundCharacters||[])await Tt(l,f);ts(t.avatarId,l),D(),o.diskAvatarSet instanceof Set&&o.diskAvatarSet.add(l),await gt();try{await o.hostPersonasModule?.getUserAvatars?.(!0,l)}catch{}return o.selectedAvatarId=l,W(),globalThis.toastr?.success?.(`已完整克隆变体「${n}」`),l}function Cs(t,e){const a=typeof e=="string"?e:JSON.stringify(e,null,2),s=new Blob([a],{type:"application/json"}),r=URL.createObjectURL(s),n=document.createElement("a");n.href=r,n.download=t,n.style.display="none",document.body.appendChild(n),n.click(),n.remove(),setTimeout(()=>URL.revokeObjectURL(r),3e5)}function Es(t){return new Promise((e,a)=>{if(typeof FileReader=="function"){const s=new FileReader;s.onload=()=>e(String(s.result||"")),s.onerror=()=>a(s.error||new Error("FileReader 读取失败")),s.readAsDataURL(t);return}t.arrayBuffer().then(s=>{const r=new Uint8Array(s);let n="";for(let l=0;l<r.length;l++)n+=String.fromCharCode(r[l]);const i=typeof btoa=="function"?btoa(n):globalThis.Buffer?.from(s).toString("base64")||"";e(`data:${t.type||"image/png"};base64,${i}`)}).catch(a)})}function Ls(t){const e=String(t||"").trim().match(/^data:([^;,]+)?(;base64)?,(.*)$/s);if(!e)return null;const a=e[1]||"image/png",s=!!e[2],r=e[3]||"";try{if(s){const n=typeof atob=="function"?atob(r):globalThis.Buffer?.from(r,"base64").toString("binary")||"",i=new Uint8Array(n.length);for(let l=0;l<n.length;l++)i[l]=n.charCodeAt(l);return new Blob([i],{type:a})}return new Blob([decodeURIComponent(r)],{type:a})}catch{return null}}async function Is(t){const e=/^https?:\/\//i.test(String(t.avatarUrl||""))?String(t.avatarUrl):"";if(String(t.avatarUrl||"").startsWith("data:image/")&&!mt(t.avatarUrl))return{avatarDataUri:t.avatarUrl,externalAvatarUrl:e};const a=[`/User Avatars/${encodeURIComponent(t.avatarId)}`,t.avatarUrl].filter(Boolean);for(const s of a)try{const r=await fetch(s);if(!r.ok)continue;const n=await r.blob();if(!n||n.size<=68)continue;const i=await Es(n);if(i&&!mt(i))return{avatarDataUri:i,externalAvatarUrl:e}}catch{}return{avatarDataUri:"",externalAvatarUrl:e}}function xs(t,e){if(document.querySelector("dialog.st-pw-share-options[open]"))return Promise.resolve(null);ye();const a=document.createElement("dialog");return a.className="st-pw-share-options",a.setAttribute("aria-labelledby","st-pw-share-options-title"),a.innerHTML=`
    <form method="dialog">
      <h3 id="st-pw-share-options-title">导出人设分享包</h3>
      <p>人设和头像会照常导出。还想一起带走什么？</p>
      ${t?`<label><input type="checkbox" name="worldbooks"><span>关联世界书 <small>${t} 本</small></span></label>`:""}
      ${e?`<label><input type="checkbox" name="rotation"><span>头像轮换池 <small>${e} 张图片及轮换设置 · 文件会变大</small></span></label>`:""}
      <footer>
        <button type="button" class="menu_button st-pw-mini-btn" autofocus>取消</button>
        <button type="submit" class="menu_button st-pw-mini-btn st-pw-primary-btn" value="export">导出</button>
      </footer>
    </form>`,document.body.append(a),new Promise(s=>{a.querySelector('button[type="button"]').addEventListener("click",()=>a.close()),a.addEventListener("close",()=>{const r=a.returnValue==="export"?{worldbooks:a.querySelector('input[name="worldbooks"]')?.checked===!0,rotation:a.querySelector('input[name="rotation"]')?.checked===!0}:null;a.remove(),s(r)},{once:!0});try{a.showModal()}catch{a.remove(),globalThis.toastr?.error?.("当前浏览器无法打开导出选项"),s(null)}})}async function Ze(t){const e=(Array.isArray(t)?t:[t]).map(v=>String(v||"").trim()).filter(Boolean);if(e.length===0)return globalThis.toastr?.warning?.("请先选择要导出的 User 人设"),!1;const a=at(),s=new Map(a.map(v=>[v.avatarId,v])),r=e.map(v=>s.get(v)).filter(Boolean);if(r.length===0)return globalThis.toastr?.warning?.("未找到要导出的 User 人设"),!1;const n=new Set;for(const v of r){v.lorebook&&n.add(v.lorebook);for(const S of v.meta?.extraWorldbooks||[])S?.name&&n.add(S.name);for(const S of v.meta?.presets||[])S?.lorebook&&n.add(S.lorebook)}const i=new Map(r.map(v=>[v.avatarId,es({kind:"persona",id:v.avatarId})])),l=new Set([...i.values()].flatMap(v=>v.images.map(S=>S.path))).size,c=l?await xs(n.size,l):{rotation:!1,worldbooks:n.size>0&&await St("附带打包关联世界书？",`所选人设关联了 ${n.size} 本世界书。点「确定」一并打包；点「取消」只导出人设和头像。`)};if(!c)return!1;const m=c.rotation?is():null,u=X().powerUserSettings||globalThis.power_user||{},b=[];for(const v of r){let S=v.description||"";if(v.isActive){const L=document.querySelector("#persona_description");L&&typeof L.value=="string"&&(S=L.value)}const y=u.persona_descriptions?.[v.avatarId]||{},{avatarDataUri:f,externalAvatarUrl:$}=await Is(v);let E;if(m)try{E=await m.add(i.get(v.avatarId))}catch(L){return globalThis.toastr?.error?.(`没有导出分享包：${L.message}。也可以取消勾选头像轮换池再导出。`),!1}b.push({name:v.name,...E?{avatarRotation:E}:{},originalAvatarId:v.avatarId,avatarDataUri:f,externalAvatarUrl:$,description:S,lorebook:v.lorebook||"",position:y.position??0,depth:y.depth??2,role:y.role??0,title:y.title??v.title??"",profile:{favorite:!!v.meta?.favorite,group:ot(v.meta)[0]||"",groups:[...ot(v.meta)],tags:[...v.meta?.tags||[]],note:v.meta?.note||"",extraWorldbooks:structuredClone(v.meta?.extraWorldbooks||[]),traits:structuredClone(v.meta?.traits||[]),presets:structuredClone(v.meta?.presets||[]),activePresetId:v.meta?.activePresetId||""}})}const g={};if(c.worldbooks)for(const v of n)try{const S=await ue(v);S&&typeof S=="object"&&(g[v]=S)}catch(S){console.warn(`[${tt}] 导出分享包读取世界书「${v}」跳过:`,S)}const A={format:"st-persona-wardrobe-share-pack",version:1,exportedAt:new Date().toISOString(),personas:b,bundledWorldbooks:g,...m?.assets.length?{rotationImages:m.assets}:{}},h=new Date().toISOString().slice(0,10);let C=`persona-share-pack-${b.length}items-${h}.json`;return b.length===1&&(C=`persona-share-${String(b[0].name||"user").replace(/[\\/:*?"<>|]/g,"_").trim().slice(0,32)||"user"}.json`),Cs(C,A),globalThis.toastr?.success?.(`已导出 ${b.length} 个人设分享包${Object.keys(g).length?`（含 ${Object.keys(g).length} 本世界书）`:""}${m?.assets.length?`（含 ${m.assets.length} 张轮换图片）`:""}`),!0}async function Pa(t){if(!t||typeof t!="object")throw new Error("无效的 JSON 文件内容");if(!Array.isArray(t.personas)&&t.profiles&&typeof t.profiles=="object"){const u=Y();return Array.isArray(t.groups)&&(u.groups=[...new Set([...u.groups,...t.groups])]),Object.assign(u.profiles,t.profiles),F(),D(),W(),globalThis.toastr?.success?.("检测到整库配置备份，已合并恢复分组与配置"),[]}if(!Array.isArray(t.personas)||t.personas.length===0)throw new Error("分享包中未找到有效的人设数据 (personas)");await yt();const e=X(),a=e.powerUserSettings||globalThis.power_user,s=Y();let r=0;if(t.bundledWorldbooks&&typeof t.bundledWorldbooks=="object"){const u=new Set(ze());for(const[b,g]of Object.entries(t.bundledWorldbooks)){const A=String(b||"").trim();if(!(!A||!g||typeof g!="object")&&!u.has(A))try{await qt(A,g),u.add(A),r++}catch(h){console.warn(`[${tt}] 导入附带世界书「${A}」跳过:`,h)}}}const n=cs(t.rotationImages,rs);let i=0;const l=[],c=Date.now();for(let u=0;u<t.personas.length;u++){const b=t.personas[u];if(!b||typeof b!="object")continue;const g=String(b.name||`导入人设_${u+1}`).trim()||`导入人设_${u+1}`,A=g.replace(/[^a-zA-Z0-9]/g,"").slice(0,18)||"persona",h=`${c+u}-${A}.png`;let C=b.avatarDataUri?Ls(b.avatarDataUri):null,v=!!(C&&C.size>68);if(!C)try{const q=await fetch("/img/ai4.png");q.ok&&(C=await q.blob())}catch{}if(C)try{const q=new File([C],"avatar.png",{type:C.type||"image/png"}),M=new FormData;M.append("avatar",q),M.append("overwrite_name",h);const j=typeof e.getRequestHeaders=="function"?{...e.getRequestHeaders({omitContentType:!0})}:{};delete j["Content-Type"],delete j["content-type"],await fetch("/api/avatars/upload",{method:"POST",headers:j,cache:"no-cache",body:M})}catch(q){console.warn(`[${tt}] 导入人设头像上传告警 (${g}):`,q)}const S=String(b.description??""),y=String(b.lorebook??""),f=Number.isFinite(Number(b.position))?Number(b.position):0,$=Number.isFinite(Number(b.depth))?Number(b.depth):2,E=Number.isFinite(Number(b.role))?Number(b.role):0,L=String(b.title??"");if(typeof o.hostPersonasModule?.initPersona=="function")try{await o.hostPersonasModule.initPersona(h,g,S,L,{position:f,depth:$,role:E,lorebook:y})}catch{}a&&(a.personas||(a.personas={}),a.persona_descriptions||(a.persona_descriptions={}),a.personas[h]=g,a.persona_descriptions[h]={description:S,position:f,depth:$,role:E,lorebook:y,title:L,connections:[]});const d=b.profile&&typeof b.profile=="object"?b.profile:{},p=ot(d);for(const q of p)s.groups.includes(q)||s.groups.push(q),o.collapsedSections.delete(`group:${q}`);!v&&/^https?:\/\//i.test(String(b.externalAvatarUrl||""))&&(s.avatarUrlCache[h]=String(b.externalAvatarUrl)),s.profiles[h]={favorite:!!d.favorite,group:p[0]||"",groups:[...p],tags:Array.isArray(d.tags)?d.tags.map(q=>String(q).trim()).filter(Boolean):[],boundCharacters:[],note:String(d.note||""),extraWorldbooks:Array.isArray(d.extraWorldbooks)?structuredClone(d.extraWorldbooks):[],traits:Array.isArray(d.traits)?structuredClone(d.traits):[],presets:Array.isArray(d.presets)?structuredClone(d.presets):[],activePresetId:String(d.activePresetId||""),lastUsedAt:Date.now(),usageStats:{chats:{},extraLiveMs:0}};const{rotation:w,skipped:k}=await n(b.avatarRotation);w&&as({kind:"persona",id:h},w),i+=k,o.diskAvatarSet instanceof Set&&o.diskAvatarSet.add(h),l.push(h)}$t(),D(),await gt();const m=l[l.length-1]||"";if(m){try{await o.hostPersonasModule?.getUserAvatars?.(!0,dt()||m)}catch{}o.selectedAvatarId=m}return F(),W(),globalThis.toastr?.success?.(`成功导入 ${l.length} 个人设${r?`（自动补齐 ${r} 本世界书）`:""}`),i&&globalThis.toastr?.warning?.(`有 ${i} 张轮换图片无法恢复；人设和其他可用图片已导入。`),l}function Ts(){let t=document.querySelector("#st_pw_share_pack_file_input");t||(t=document.createElement("input"),t.type="file",t.id="st_pw_share_pack_file_input",t.accept=".json,application/json",t.style.display="none",t.addEventListener("click",e=>e.stopPropagation()),t.addEventListener("change",async e=>{const a=e.target.files?.[0];if(a)try{const s=await a.text(),r=JSON.parse(s);await Pa(r)}catch(s){globalThis.toastr?.error?.(`导入分享包失败：${s.message}`)}finally{t.value=""}}),document.body.appendChild(t)),t.click()}async function Ee(t,{fromWardrobeModal:e=!1,uid:a=null}={}){const s=String(t||"").trim();if(!s)return globalThis.toastr?.warning?.("当前未绑定世界书"),!1;await yt();const r=a!=null&&String(a).trim()!=="";let n=!1,i=!1;if(r&&typeof globalThis.__TAURITAVERN__?.api?.worldInfo?.openEntry=="function")try{const l=Number.isFinite(Number(a))?Number(a):String(a).trim();(await globalThis.__TAURITAVERN__.api.worldInfo.openEntry({world:s,uid:l}))?.opened&&(n=!0,i=!0)}catch(l){console.warn(`[${tt}] TauriTavern worldInfo.openEntry 降级:`,l)}if(!n&&typeof o.hostWorldInfoModule?.openWorldInfoEditor=="function")try{await o.hostWorldInfoModule.openWorldInfoEditor(s),n=!0}catch{}if(!n){const l=document.querySelector("#WorldInfo")||document.querySelector("#world_info");l&&!Ma(l)&&(document.querySelector("#WIDrawerIcon")||document.querySelector("#WI_button .drawer-toggle")||document.querySelector("#WI_button"))?.click();try{const m=X();typeof m.reloadWorldInfoEditor=="function"&&m.reloadWorldInfoEditor(s,!0)}catch{}const c=document.querySelector("#world_editor_select");if(c){let m=null;for(const u of c.options){const b=(u.textContent||"").trim(),g=(u.value||"").trim();if(b===s||g===s){m=u.value;break}}m!==null&&(c.value=m,globalThis.jQuery?globalThis.jQuery(c).trigger("change"):c.dispatchEvent(new Event("change",{bubbles:!0})),n=!0)}}if(!n)return globalThis.toastr?.warning?.(`未找到世界书「${s}」`),!1;if(r&&!i){const l=String(a).trim();setTimeout(()=>{try{const c=CSS.escape?CSS.escape(l):l.replaceAll('"','\\"'),m=document.querySelector(`#world_popup_entries_list .world_entry[uid="${c}"], #world_popup_entries_list [uid="${c}"]`);m instanceof HTMLElement&&(m.scrollIntoView({behavior:"smooth",block:"center"}),m.style.outline="2px solid rgba(255, 215, 110, 0.75)",setTimeout(()=>{m.style.outline=""},1800))}catch{}},220)}if(e){const l=document.querySelector("#stm_pw_wardrobe_modal");l&&!l.classList.contains("st-pw-hidden")?(l.classList.add("st-pw-hidden"),ta(s,{returnTo:"modal"})):ta(s,{returnTo:"native"})}else ta(s,{returnTo:"native"});return!0}function Ma(t){if(!t)return!1;const e=window.getComputedStyle(t);return e.display!=="none"&&e.visibility!=="hidden"&&t.offsetHeight>0}function Ht(t){!t||t.dataset.backdropBound==="1"||(t.dataset.backdropBound="1",t.addEventListener("click",e=>{e.target===t&&!t.classList.contains("stm-embedded-wardrobe")&&t.classList.add("st-pw-hidden")}),t.addEventListener("mousedown",e=>{e.stopPropagation()}),t.addEventListener("touchstart",e=>{e.stopPropagation()},{passive:!0}))}function Na(){const t=["#st_pw_group_member_modal","#st_pw_chat_picker_modal","#st_pw_preview_modal","#st_pw_wb_inspector_modal","#stm_pw_wardrobe_modal"];for(const e of t){const a=document.querySelector(e);if(!(a&&e==="#stm_pw_wardrobe_modal"&&a.classList.contains("stm-embedded-wardrobe"))&&a&&!a.classList.contains("st-pw-hidden"))return a.classList.add("st-pw-hidden"),!0}return!1}function Yt({fromWandClick:t=!1}={}){if(Zt(),!t){const s=document.querySelector("#extensionsMenu"),r=document.querySelector("#extensionsMenuButton");s&&window.getComputedStyle(s).display!=="none"&&(r?r.click():s.style.display="none")}(!o.diskAvatarFetched||!o.diskAvatarSet||o.diskAvatarSet.size===0)&&gt().then(()=>{F(),W()});const e=document.querySelector("#PersonaManagement"),a=document.querySelector("#persona-management-button > .drawer-toggle")||document.querySelector("#persona-management-button .drawer-icon");return e&&a?(e.classList.contains("openDrawer")||a.click(),It(),!0):(Le(),!1)}function ta(t,{returnTo:e="native"}={}){Zt();const a=document.createElement("div");a.id="st_pw_return_pill",a.className="menu_button st-pw-return-pill",a.innerHTML=`
    <span class="st-pw-return-pill-main" title="返回 User 人设栏目">
      <i class="fa-solid fa-arrow-left"></i>
      <span>返回人设管理 (${P(t)})</span>
    </span>
    <span class="st-pw-return-pill-close" title="关闭此悬浮按钮">
      <i class="fa-solid fa-xmark"></i>
    </span>
  `,a.querySelector(".st-pw-return-pill-main")?.addEventListener("click",s=>{s.stopPropagation(),Zt(),e==="modal"?Le():Yt()}),a.querySelector(".st-pw-return-pill-close")?.addEventListener("click",s=>{s.stopPropagation(),Zt()}),document.body.appendChild(a),o.minimizedReturnPill=a}function Zt(){o.minimizedReturnPill&&(o.minimizedReturnPill.remove(),o.minimizedReturnPill=null),document.querySelector("#st_pw_return_pill")?.remove()}async function ue(t){const e=String(t||"").trim();if(!e)throw new Error("世界书名称为空");const a=X();if(typeof a.loadWorldInfo=="function"){const i=await a.loadWorldInfo(e);if(i&&typeof i=="object")return(!i.entries||typeof i.entries!="object")&&(i.entries={}),o.worldbookCache.set(e,{fetchedAt:Date.now(),data:i}),i}const s=typeof a.getRequestHeaders=="function"?a.getRequestHeaders():{"Content-Type":"application/json"},r=await fetch("/api/worldinfo/get",{method:"POST",headers:s,body:JSON.stringify({name:e})});if(!r.ok)throw new Error(`读取世界书「${e}」失败 (HTTP ${r.status})`);const n=await r.json();if(!n||typeof n!="object")throw new Error(`世界书「${e}」返回格式无效`);return(!n.entries||typeof n.entries!="object")&&(n.entries={}),o.worldbookCache.set(e,{fetchedAt:Date.now(),data:n}),n}async function qt(t,e){const a=String(t||"").trim();if(!a||!e)throw new Error("世界书名称或数据为空");const s=X();if(typeof s.saveWorldInfo=="function")return await s.saveWorldInfo(a,e,!0),o.worldbookCache.set(a,{fetchedAt:Date.now(),data:e}),s.reloadWorldInfoEditor?.(a,!1),!0;const r=typeof s.getRequestHeaders=="function"?s.getRequestHeaders():{"Content-Type":"application/json"},n=await fetch("/api/worldinfo/edit",{method:"POST",headers:r,body:JSON.stringify({name:a,data:e})});if(!n.ok)throw new Error(`保存世界书「${a}」失败 (HTTP ${n.status})`);o.worldbookCache.set(a,{fetchedAt:Date.now(),data:e});const i=document.querySelector("#world_editor_select");if(i){const l=i.options?.[i.selectedIndex];l&&(l.textContent.trim()===a||l.value===a)&&globalThis.jQuery?.(i).trigger("change")}return!0}async function qs(t){const e=String(t||"").trim();if(!e){globalThis.toastr?.warning?.("请先选择一本世界书");return}let a=document.querySelector("#st_pw_wb_inspector_modal");a||(a=document.createElement("div"),a.id="st_pw_wb_inspector_modal",a.className="st-pw-modal-backdrop",document.body.appendChild(a)),aa(a),Ht(a),a.classList.remove("st-pw-hidden"),a.innerHTML=`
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
  `,a.querySelector(".st-pw-close-wb-modal")?.addEventListener("click",()=>{a.classList.add("st-pw-hidden")});try{const s=await ue(e);Ps(a,e,s)}catch(s){const r=a.querySelector(".st-pw-wb-body");r&&(r.innerHTML=`
        <div class="st-pw-error-box">
          <p>读取失败：${P(s.message)}</p>
          <button type="button" class="menu_button st-pw-fallback-jump-btn">
            在酒馆世界书编辑器中打开
          </button>
        </div>
      `,r.querySelector(".st-pw-fallback-jump-btn")?.addEventListener("click",()=>{a.classList.add("st-pw-hidden"),Ee(e,{fromWardrobeModal:!0})}))}}function Ps(t,e,a){let s="",r="all",n=null;function i(){const c=a.entries||{};return Object.entries(c).map(([m,u])=>({_key:m,uid:u.uid??Number(m),comment:String(u.comment??""),keyList:Array.isArray(u.key)?u.key:[],content:String(u.content??""),constant:!!u.constant,disable:!!u.disable,order:Number(u.order??100),depth:Number(u.depth??4),raw:u})).sort((m,u)=>u.order-m.order||Number(m.uid)-Number(u.uid))}function l(){const c=i(),m=c.filter(y=>!y.disable).length,u=c.filter(y=>!y.disable&&y.constant).length,b=m-u,g=c.length-m,A=s.trim().toLowerCase(),h=c.filter(y=>r==="enabled"&&y.disable||r==="constant"&&(y.disable||!y.constant)||r==="keyword"&&(y.disable||y.constant)||r==="disabled"&&!y.disable?!1:A?y.comment.toLowerCase().includes(A)||y.keyList.join(", ").toLowerCase().includes(A)||y.content.toLowerCase().includes(A):!0);t.innerHTML=`
      <div class="st-pw-wb-dialog" role="dialog" aria-modal="true">
        <div class="st-pw-modal-header">
          <div class="st-pw-header-left">
            <span class="st-pw-modal-title">${P(e)}</span>
            <span class="st-pw-header-meta">${m} / ${c.length} 启用</span>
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
            <button type="button" class="st-pw-filter-pill ${r==="all"?"active":""}" data-filter="all">全部 (${c.length})</button>
            <button type="button" class="st-pw-filter-pill ${r==="constant"?"active":""}" data-filter="constant">常驻 (${u})</button>
            <button type="button" class="st-pw-filter-pill ${r==="keyword"?"active":""}" data-filter="keyword">关键词 (${b})</button>
            <button type="button" class="st-pw-filter-pill ${r==="disabled"?"active":""}" data-filter="disabled">停用 (${g})</button>
          </div>
          <div class="st-pw-wb-bulk-btns">
            <button type="button" class="menu_button st-pw-mini-btn st-pw-wb-enable-all">全开</button>
            <button type="button" class="menu_button st-pw-mini-btn st-pw-wb-disable-all">全关</button>
          </div>
        </div>

        <div class="st-pw-wb-list">
          ${h.length===0?'<div class="st-pw-empty-state">无匹配条目</div>':h.map(y=>{const f=n===String(y._key),$=y.constant?"is-constant":"is-keyword",E=y.constant?"常驻":"关键词",L=y.constant?"":y.keyList.length?y.keyList.join(", "):"未设关键词";return`
                      <div class="st-pw-wb-row ${y.disable?"is-disabled":""} ${f?"is-expanded":""}" data-entry-key="${_(y._key)}">
                        <div class="st-pw-wb-row-bar">
                          <input type="checkbox" class="st-pw-wb-toggle-enable" data-entry-key="${_(y._key)}" ${y.disable?"":"checked"} title="启用/停用" />
                          <button type="button" class="st-pw-mode-tag ${$} st-pw-wb-toggle-constant" data-entry-key="${_(y._key)}" title="点击切换常驻 / 关键词触发">
                            <span class="st-pw-dot"></span>${E}
                          </button>
                          <div class="st-pw-wb-row-title st-pw-wb-expand-trigger" data-entry-key="${_(y._key)}">
                            <span class="st-pw-entry-name">${P(y.comment||`(未命名 #${y.uid})`)}</span>
                            ${L?`<span class="st-pw-entry-keys">${P(L)}</span>`:""}
                          </div>
                          <span class="st-pw-entry-order" title="插入顺序 (Order)">#${y.order}</span>
                          <button type="button" class="st-pw-icon-btn st-pw-wb-jump-entry-btn" data-entry-uid="${_(y.uid??y._key)}" title="在酒馆世界书编辑器中定位此条目">
                            <i class="fa-solid fa-arrow-up-right-from-square"></i>
                          </button>
                          <button type="button" class="st-pw-icon-btn st-pw-wb-expand-trigger" data-entry-key="${_(y._key)}" title="展开/收起编辑">
                            <i class="fa-solid fa-chevron-${f?"up":"down"}"></i>
                          </button>
                        </div>
                        ${f?`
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
                                  <textarea class="text_pole st-pw-edit-content" rows="6">${P(y.content)}</textarea>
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
    `,t.querySelector(".st-pw-close-wb-modal")?.addEventListener("click",()=>{t.classList.add("st-pw-hidden")}),t.querySelector(".st-pw-wb-jump-host-btn")?.addEventListener("click",()=>{t.classList.add("st-pw-hidden"),Ee(e,{fromWardrobeModal:!0})});const C=t.querySelector(".st-pw-wb-search-input");let v=!1;const S=y=>{const f=y.selectionStart;l();const $=t.querySelector(".st-pw-wb-search-input");$&&($.focus({preventScroll:!0}),typeof f=="number"&&$.setSelectionRange(f,f))};C?.addEventListener("compositionstart",()=>{v=!0}),C?.addEventListener("compositionend",y=>{v=!1,s=y.target.value,S(y.target)}),C?.addEventListener("input",y=>{s=y.target.value,!(v||y.isComposing)&&S(y.target)}),t.querySelectorAll(".st-pw-filter-pill").forEach(y=>{y.addEventListener("click",()=>{r=y.getAttribute("data-filter")||"all",l()})}),t.querySelector(".st-pw-wb-add-entry-btn")?.addEventListener("click",async()=>{const y=Object.keys(a.entries||{}).map(Number).filter(Number.isFinite),f=y.length?Math.max(...y)+1:0,$=String(f);a.entries[$]={uid:f,key:[],keysecondary:[],comment:`新条目 #${f+1}`,content:"",constant:!0,vectorized:!1,selective:!0,selectiveLogic:0,addMemo:!0,order:100,position:0,disable:!1,excludeRecursion:!1,preventRecursion:!1,delayUntilRecursion:!1,probability:100,useProbability:!0,depth:4,group:"",groupOverride:!1,groupWeight:100,scanDepth:null,caseSensitive:null,matchWholeWords:null,useGroupScoring:null,automationId:"",role:null,sticky:0,cooldown:0,delay:0},n=$,r="all",await qt(e,a),l()}),t.querySelector(".st-pw-wb-enable-all")?.addEventListener("click",async()=>{for(const y of h)a.entries?.[y._key]&&(a.entries[y._key].disable=!1);await qt(e,a),l()}),t.querySelector(".st-pw-wb-disable-all")?.addEventListener("click",async()=>{for(const y of h)a.entries?.[y._key]&&(a.entries[y._key].disable=!0);await qt(e,a),l()}),t.querySelectorAll(".st-pw-wb-toggle-enable").forEach(y=>{y.addEventListener("change",async f=>{const $=f.target.getAttribute("data-entry-key");$&&a.entries?.[$]&&(a.entries[$].disable=!f.target.checked,await qt(e,a),l())})}),t.querySelectorAll(".st-pw-wb-toggle-constant").forEach(y=>{y.addEventListener("click",async f=>{f.stopPropagation();const $=y.getAttribute("data-entry-key");$&&a.entries?.[$]&&(a.entries[$].constant=!a.entries[$].constant,await qt(e,a),l())})}),t.querySelectorAll(".st-pw-wb-jump-entry-btn").forEach(y=>{y.addEventListener("click",async f=>{f.stopPropagation();const $=y.getAttribute("data-entry-uid");t.classList.add("st-pw-hidden"),await Ee(e,{fromWardrobeModal:!0,uid:$})})}),t.querySelectorAll(".st-pw-wb-expand-trigger").forEach(y=>{y.addEventListener("click",()=>{const f=y.getAttribute("data-entry-key");n=n===f?null:f,l()})}),t.querySelectorAll(".st-pw-save-entry-btn").forEach(y=>{y.addEventListener("click",async()=>{const f=y.getAttribute("data-entry-key"),$=y.closest(".st-pw-wb-row");if(!f||!$||!a.entries?.[f])return;const E=$.querySelector(".st-pw-edit-comment")?.value??"",L=$.querySelector(".st-pw-edit-keys")?.value??"",d=Number($.querySelector(".st-pw-edit-order")?.value??100),p=$.querySelector(".st-pw-edit-content")?.value??"";a.entries[f].comment=E.trim(),a.entries[f].key=L.split(/[,，]/).map(w=>w.trim()).filter(Boolean),Number.isFinite(d)&&(a.entries[f].order=d),a.entries[f].content=p,await qt(e,a),globalThis.toastr?.success?.("已保存"),n=null,l()})}),t.querySelectorAll(".st-pw-delete-entry-btn").forEach(y=>{y.addEventListener("click",async()=>{const f=y.getAttribute("data-entry-key");if(!f||!a.entries?.[f])return;const $=a.entries[f].comment||`#${f}`;await St("删除世界书条目",`确定删除条目「${$}」吗？`)&&(delete a.entries[f],n=null,await qt(e,a),l())})})}l()}async function Ua(t=[]){const e=Y();if(!e.enabled)return{blocks:[],summary:[]};const a=dt();if(!a)return{blocks:[],summary:[]};const s=nt(a),r=Math.max(1,Number(e.scanDepth)||5),n=t.filter(c=>c&&typeof c=="object"&&!c.is_system).slice(-r).map(c=>String(c?.mes??"")).join(`
`).toLowerCase(),i=[],l=[];for(const c of s.traits)if(!(!c||!c.enabled||!String(c.content||"").trim()))if(c.triggerMode==="keyword"){const m=String(c.keywords||"").split(/[,，]/).map(u=>u.trim().toLowerCase()).filter(Boolean).find(u=>n.includes(u));if(!m)continue;i.push(`[${c.title||"设定"}]
${c.content.trim()}`),l.push({type:"trait",title:c.title||"未命名设定",reason:`关键词: ${m}`})}else i.push(`[${c.title||"设定"}]
${c.content.trim()}`),l.push({type:"trait",title:c.title||"未命名设定",reason:"常驻"});for(const c of s.extraWorldbooks)if(!(!c||!c.enabled||!c.name))try{let m=o.worldbookCache.get(c.name)?.data;m||(m=await ue(c.name));const u=Object.values(m?.entries||{});for(const b of u)if(!(!b||b.disable||!String(b.content||"").trim()))if(b.constant)i.push(b.content.trim()),l.push({type:"worldbook",book:c.name,title:b.comment||`#${b.uid}`,reason:"常驻"});else{const g=(Array.isArray(b.key)?b.key:[]).map(A=>String(A||"").trim().toLowerCase()).filter(Boolean).find(A=>n.includes(A));g&&(i.push(b.content.trim()),l.push({type:"worldbook",book:c.name,title:b.comment||`#${b.uid}`,reason:`关键词: ${g}`}))}}catch(m){console.warn(`[${tt}] 读取附加世界书「${c.name}」跳过:`,m)}return o.lastPromptInjectedSummary=l,{blocks:i,summary:l}}globalThis.PersonaWardrobe_interceptGeneration=async function(t,e,a,s){if(s!=="quiet")try{const{blocks:r}=await Ua(Array.isArray(t)?t:[]);if(!r.length||!Array.isArray(t)||t.length===0)return;const n={is_user:!1,is_system:!1,name:"Persona Wardrobe",send_date:Date.now(),mes:r.join(`

`),extra:{isSmallSys:!0,source:tt}},i=Math.max(0,t.length-1);t.splice(i,0,n)}catch(r){console.error(`[${tt}] 生成拦截器执行异常:`,r)}};function Le(t=null){Zt();const e=document.querySelector("#extensionsMenu"),a=document.querySelector("#extensionsMenuButton");e&&window.getComputedStyle(e).display!=="none"&&(a?a.click():e.style.display="none"),(!o.diskAvatarFetched||!o.diskAvatarSet||o.diskAvatarSet.size===0)&&gt().then(()=>{F(),Et({force:!0})});const s=at(),r=dt();t?o.selectedAvatarId=t:(!o.selectedAvatarId||!s.some(i=>i.avatarId===o.selectedAvatarId))&&(o.selectedAvatarId=r||s[0]?.avatarId||null);let n=document.querySelector("#stm_pw_wardrobe_modal");n||(n=document.createElement("div"),n.id="stm_pw_wardrobe_modal",n.className="st-pw-modal-backdrop",document.body.appendChild(n)),Ht(n),Dt(n),n.classList.remove("st-pw-hidden"),Et({force:!0})}function Ms(){return`<div class="st-pw-bulk-header">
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
  </div>`}function Ns(t,e,a,s){const r=o.multiSelectedIds.size?"":"disabled",n=(g,A,h,C="")=>`<button type="button" class="${h}" ${C}><i class="fa-solid fa-${g}" aria-hidden="true"></i><span>${A}</span></button>`,i=(g,A)=>`<option value="${_(g)}">${P(A)}</option>`,l=(g,A,h)=>n(A,h,"st-pw-open-bulk-choice",`data-pw-bulk-choice="${g}" data-pw-needs-selection ${r}`),c=o.activeFilter.startsWith("group:")?o.activeFilter.slice(6):"",m=(t.groups||[]).map(g=>i("add:"+g,"加入分组："+g)).join("")+i("__new__","新建分组并加入")+(c?i("remove:"+c,"从当前分组移出"):"")+i("__ungroup__","清空所选的全部分组"),u=e.map(g=>i(g.name,g.name===a?"当前角色："+g.name:g.name)).join("")+i("__custom_char__","手动输入角色名")+i("__clear_all_chars__","清空所选的角色绑定"),b=s.map(g=>i(g,"设为主书："+g)).join("")+i("__clear_book__","解绑主世界书");return`<footer class="st-pw-bulk-footer" aria-label="批量操作">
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
    <template data-pw-bulk-options="group">${m}</template>
    <template data-pw-bulk-options="character">${u}</template>
    <template data-pw-bulk-options="book">${b}</template>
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
          ${(t.groups||[]).map(i=>`<option value="add:${_(i)}">加入分组：${P(i)}</option>`).join("")}
          <option value="__new__">+ 新建分组并加入…</option>
          ${o.activeFilter.startsWith("group:")?`<option value="remove:${_(o.activeFilter.slice(6))}">— 从当前分组「${P(o.activeFilter.slice(6))}」移出 —</option>`:""}
          <option value="__ungroup__">— 清空所选的全部自定义分组 —</option>
        </select>

        <select class="text_pole st-pw-multi-select-ctrl st-pw-multi-char-select" ${n} title="将已勾选的 User 一次性绑定到角色卡或清空绑定">
          <option value="">批量角色绑定…</option>
          ${a?`<option value="${_(a)}">★ 绑到当前：${P(a)}</option>`:""}
          ${e.filter(i=>i.name!==a).map(i=>`<option value="${_(i.name)}">绑到角色：${P(i.name)}</option>`).join("")}
          <option value="__custom_char__">+ 手动输入角色名绑定…</option>
          <option value="__clear_all_chars__">— 清空所选的全部角色绑定 —</option>
        </select>

        <select class="text_pole st-pw-multi-select-ctrl st-pw-multi-book-select" ${n} title="为已勾选的 User 批量设置或解绑主世界书">
          <option value="">批量设世界书…</option>
          ${s.map(i=>`<option value="${_(i)}">设为主书：${P(i)}</option>`).join("")}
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
  `}function Ct(t,e,{currentGroupName:a=""}={}){const s=!!o.multiSelectMode,r=s&&o.multiSelectedIds.has(t.avatarId),n=!s&&e===t.avatarId,i=t.meta.extraWorldbooks.filter(A=>A.enabled).length,l=t.meta.traits.filter(A=>A.enabled).length,c=Array.isArray(t.meta.presets)?t.meta.presets.length:0,m=kt(t.avatarId),u=m.charCount>0||m.chatCount>0||m.durationMs>0,b=Ot(t.avatarId),g=o.whitePlaceholderIds.has(t.avatarId)&&!o.resolvedExternalAvatars.has(t.avatarId)&&!Y().avatarUrlCache?.[t.avatarId];return`
    <div class="st-pw-persona-item ${s?"is-multi-mode":""} ${r?"is-multi-checked":""} ${n?"is-selected":""} ${t.isActive?"is-active-user":""}" data-avatar-id="${_(t.avatarId)}">
      ${s?`<input type="checkbox" class="st-pw-multi-check" data-avatar-id="${_(t.avatarId)}" ${r?"checked":""} aria-label="勾选 ${_(t.name)}" />`:""}
      <img class="st-pw-item-avatar b-loaded loaded ${g?"st-pw-placeholder-pending":""}" src="${_(t.avatarUrl)}" data-real-src="${_(t.avatarUrl)}" data-no-lazy="1" data-loaded="true" data-avatar-id="${_(t.avatarId)}" data-fallback-src="${_(b)}" decoding="async" alt="" />
      <div class="st-pw-item-main">
        <div class="st-pw-item-title-line">
          <span class="st-pw-item-name" title="${_(t.name)}">${P(t.name)}</span>
          ${t.title?`<span class="st-pw-tiny-tag" title="人设称号/副标题：${_(t.title)}">${P(t.title)}</span>`:""}
          ${va(t.meta,{excludeGroup:a,maxVisible:1})}
          ${t.isLukerCharacterOnly?'<span class="st-pw-tiny-tag" title="Luker 角色卡专属人设 (Character Only)">卡内专属</span>':""}
        </div>
        <div class="st-pw-item-sub-line">
          ${t.lorebook?`<span class="st-pw-item-book">${P(t.lorebook)}</span>`:'<span class="st-pw-muted">未绑书</span>'}
          ${i?`<span>+${i}书</span>`:""}
          ${l?`<span>· ${l}设定</span>`:""}
          ${c?`<span>· ${c}快照</span>`:""}
          ${(t.meta.boundCharacters?.length||0)===1?`<span title="绑定角色：${_(t.meta.boundCharacters[0])}">· 绑:${P(t.meta.boundCharacters[0])}</span>`:(t.meta.boundCharacters?.length||0)>=2?`<span title="${_(t.meta.boundCharacters.join(" / "))}">· 绑${t.meta.boundCharacters.length}卡</span>`:""}
          ${u?`<span class="st-pw-usage-badge" title="已聊 ${m.charCount} 个角色卡 · ${m.chatCount} 个聊天档 · 累计 ${Oe(m.durationMs)}">· ${m.charCount}角/${m.chatCount}档/${je(m.durationMs)}</span>`:""}
        </div>
      </div>
      <div class="st-pw-item-actions">
        <button type="button" class="st-pw-fav-btn ${t.meta.favorite?"is-fav":""}" data-avatar-id="${_(t.avatarId)}" title="收藏">
          <i class="fa-${t.meta.favorite?"solid":"regular"} fa-star"></i>
        </button>
        ${t.isActive?'<span class="st-pw-active-label">当前</span>':s?"":`<button type="button" class="menu_button st-pw-mini-btn st-pw-use-persona-btn" data-avatar-id="${_(t.avatarId)}">使用</button>`}
      </div>
    </div>
  `}function bt(t,e){return e?[t.name,t.avatarId,t.description,t.lorebook,...ot(t.meta),t.meta.note,...t.meta.tags||[],...t.meta.boundCharacters||[],...(t.meta.extraWorldbooks||[]).map(a=>a.name),...(t.meta.traits||[]).map(a=>`${a.title} ${a.keywords}`)].join(" ").toLowerCase().includes(e):!0}function Oa(t,e,a,s,r=!1){const n=t.filter(h=>h.isLukerCharacterOnly).length,i=t.length-n,l=t.filter(h=>h.meta.favorite).length,c=t.filter(h=>{const C=kt(h.avatarId);return C.chatCount>0||C.durationMs>0}).length;if(r){const h=(C,v,S)=>`<button type="button" class="st-pw-filter-pill ${o.activeFilter===C?"active":""}"
      data-filter="${C}" aria-pressed="${o.activeFilter===C}"><span>${v}</span><small>${S}</small></button>`;return`<div class="st-pw-group-tabs st-pw-four-filters">
      ${h("all","全部",t.length)}
      ${h("global","全局",i)}
      ${h("dedicated","卡内专属",n)}
      ${h("chatted","已聊过",c)}
    </div>`}const m=[];o.lastExcludedOrphanCount>0&&m.push(`已过滤 ${o.lastExcludedOrphanCount} 条无头像残留`),o.lastMergedDuplicateCount>0&&m.push(`已合并 ${o.lastMergedDuplicateCount} 条跨卡同名重复`);const u=e.find(h=>h.isCurrentChar)||null,b=e.filter(h=>!h.isCurrentChar),g=b.length>=2,A=o.activeFilter.startsWith("char:")&&(!u||o.activeFilter!==u.id);return`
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
      ${c>0?`
            <button type="button" class="st-pw-filter-pill ${o.activeFilter==="chatted"?"active":""}" data-filter="chatted" title="有过聊天档记录的 User">
              已聊过 (${c})
            </button>
          `:""}
      <button type="button" class="st-pw-filter-pill ${o.activeFilter==="fav"?"active":""}" data-filter="fav">
        收藏 (${l})
      </button>
      ${u?`
            <button type="button" class="st-pw-filter-pill ${o.activeFilter===u.id?"active":""}" data-filter="${_(u.id)}" title="当前打开角色绑定的 User">
              <i class="fa-solid fa-user-tag"></i> ${P(u.name)} (${u.members.length})
            </button>
          `:""}
      ${g?`
            <select class="text_pole st-pw-char-filter-select ${A?"is-active-select":""}" title="按绑定角色筛选 User（避免大量连线角色撑满屏幕）">
              <option value="all">按角色筛选 (${e.length})…</option>
              ${e.map(h=>`<option value="${_(h.id)}" ${o.activeFilter===h.id?"selected":""}>${h.isCurrentChar?"★ ":""}${P(h.name)} (${h.members.length})</option>`).join("")}
            </select>
          `:b.map(h=>`
                  <button type="button" class="st-pw-filter-pill ${o.activeFilter===h.id?"active":""}" data-filter="${_(h.id)}" title="角色绑定的 User 自动分组">
                    <i class="fa-solid fa-user-tag"></i> ${P(h.name)} (${h.members.length})
                  </button>
                `).join("")}
      ${(()=>{const h=Gt(a),C=o.activeFilter.startsWith("group:")||o.activeFilter.startsWith("gparent:");return h.length<=3&&a.length<=4?h.map(v=>v.kind==="parent"?`
                  <button type="button" class="st-pw-filter-pill ${o.activeFilter===v.sectionId?"active":""}" data-filter="${_(v.sectionId)}" title="筛选大类「${_(v.parentName)}」及其全部子分组">
                    <i class="fa-solid fa-folder-open"></i> ${P(v.parentName)} (${v.uniqueCount})
                  </button>
                `:`
                  <button type="button" class="st-pw-filter-pill ${o.activeFilter===v.group.id?"active":""}" data-filter="${_(v.group.id)}">
                    ${P(v.group.name)} (${v.group.members.length})
                  </button>
                `).join(""):`
          <select class="text_pole st-pw-char-filter-select st-pw-group-filter-select ${C?"is-active-select":""}" title="按自定义大类或子分组筛选 User">
            <option value="all">按分组筛选 (${a.length})…</option>
            ${h.map(v=>{if(v.kind==="leaf")return`<option value="${_(v.group.id)}" ${o.activeFilter===v.group.id?"selected":""}>📁 ${P(v.group.name)} (${v.group.members.length})</option>`;const S=`<option value="${_(v.sectionId)}" ${o.activeFilter===v.sectionId?"selected":""}>📁 ${P(v.parentName)} · 全部 (${v.uniqueCount})</option>`,y=v.children.map(f=>`<option value="${_(f.group.id)}" ${o.activeFilter===f.group.id?"selected":""}>　├ 📂 ${P(f.childName)} (${f.group.members.length})</option>`).join("");return S+y}).join("")}
          </select>
        `})()}
      ${(e.length>0||a.length>0)&&s.length>0?`<button type="button" class="st-pw-filter-pill ${o.activeFilter==="ungrouped"?"active":""}" data-filter="ungrouped">未分组 (${s.length})</button>`:""}
    </div>
    ${m.length>0?`<div class="st-pw-dedup-notice">${P(m.join(" · "))}</div>`:""}
  `}function Ra(t,e,a,s,{searchable:r=!1,hideFieldLabel:n=!1}={}){const i=a.find(l=>l.id===e)||a[0];return`<div class="st-pw-choice-field">
    ${n?"":`<span class="st-pw-choice-label">${P(t)}</span>`}
    <details class="st-pw-choice">
      <summary aria-label="${_(t+"："+i.label)}">
        <span>${P(i.label)}</span><i class="fa-solid fa-chevron-down" aria-hidden="true"></i>
      </summary>
      <div class="st-pw-choice-list">
        ${r?`<input class="st-pw-choice-search st-pw-themed-search" type="search" aria-label="${_(t+"的选项")}" placeholder="搜索选项…" autocomplete="off">`:""}
        ${a.map(l=>`<button type="button" ${s}="${_(l.id)}"
          aria-pressed="${l===i}">${P(l.label)}</button>`).join("")}
      </div>
    </details>
  </div>`}function Us(t,e,a,s){const r=o.activeFilter,n=!["all","global","dedicated","chatted"].includes(r),i=Gt(a),l=(u,b,g)=>`<button type="button" class="st-pw-filter-pill ${r===u?"active":""}"
    data-filter="${u}" aria-pressed="${r===u}">${b} (${g})</button>`,c=[{id:"all",label:`全部角色 (${e.length})`},...e.map(u=>({id:u.id,label:(u.isCurrentChar?"★ ":"")+u.name+" ("+u.members.length+")"}))],m=[{id:"all",label:`全部分组 (${a.length})`},...i.flatMap(u=>u.kind==="leaf"?[{id:u.group.id,label:u.group.name+" ("+u.uniqueCount+")"}]:[{id:u.sectionId,label:u.parentName+" · 全部 ("+u.uniqueCount+")"},...u.children.map(b=>({id:b.group.id,label:"　├ "+b.childName+" ("+b.group.members.length+")"}))])];return`<details class="st-pw-action-menu st-pw-quiet-menu st-pw-filter-menu ${n?"is-filtering":""}">
    <summary class="st-pw-quiet-icon st-pw-filter-trigger" aria-label="筛选"><i class="fa-solid fa-filter" aria-hidden="true"></i><span>筛选</span></summary>
    <div class="st-pw-action-menu-items st-pw-filter-card">
      <div class="st-pw-filter-heading"><strong>更多筛选</strong><button type="button" class="st-pw-filter-pill st-pw-filter-reset" data-filter="all">重置</button></div>
      <div class="st-pw-filter-field"><span>快捷标签</span><div class="st-pw-filter-chips">
        ${l("fav",'<i class="fa-solid fa-star" aria-hidden="true"></i> 收藏',t.filter(u=>u.meta.favorite).length)}
        ${l("ungrouped","未分组",s.length)}
      </div></div>
      ${Ra("按角色筛选",r,c,"data-pw-filter-choice",{searchable:!0})}
      ${Ra("按分组筛选",r,m,"data-pw-filter-choice",{searchable:!0})}
    </div>
  </details>`}function me(t,e,a=""){return`<details class="st-pw-action-menu st-pw-quiet-menu">
    <summary class="${a?"menu_button st-pw-mini-btn st-pw-primary-btn":"st-pw-quiet-icon"}" aria-label="${_(t)}" title="${_(t)}">${a||'<i class="fa-solid fa-ellipsis" aria-hidden="true"></i>'}</summary>
    <div class="st-pw-action-menu-items">${e}</div>
  </details>`}function js(t,e){const a=Gt(t),s=a.find(l=>l.kind==="parent"&&l.parentName===e),r=(l,c,m,u,b,g)=>`<button type="button" class="st-pw-quiet-icon ${g?"st-pw-move-parent-group-btn":"st-pw-move-group-btn"}"
      ${g?"data-parent-name":"data-group-name"}="${_(l)}" data-move-dir="${c}"
      aria-label="${_(m+" "+l)}" title="${m}" ${b?"":"disabled"}><i class="fa-solid fa-${u}" aria-hidden="true"></i></button>`,n=({name:l,label:c,count:m,index:u,total:b,isTop:g,group:A,children:h})=>{const C=A?.isSameNameGroup?"fa-solid fa-user-group":"fa-regular fa-folder";return`<div class="st-pw-folder-section st-pw-reorder-unit" data-pw-order-name="${_(l)}">
      <div class="st-pw-folder-header">
        <button type="button" class="st-pw-folder-title-wrap st-pw-drag-group"
          title="拖动以调整顺序，也可用方向键" aria-label="${_("拖动 "+c)}">
          <span class="st-pw-drag-dots" aria-hidden="true">⠿</span><i class="${C} st-pw-folder-icon" aria-hidden="true"></i>
          <span class="st-pw-folder-name">${P(c)}</span>
          <span class="st-pw-folder-count">${m}</span>
          ${A?.isSameNameGroup?'<span class="st-pw-tiny-tag st-pw-samename-tag">同名</span>':""}
          ${h?`<span class="st-pw-tiny-tag">${h}子组</span>`:""}
        </button>
        <div class="st-pw-folder-actions st-pw-sort-arrows">
          ${r(l,"top","置顶","angles-up",u>0,g)}
          ${r(l,"up","上移","arrow-up",u>0,g)}
          ${r(l,"down","下移","arrow-down",u<b-1,g)}
        </div>
      </div>
    </div>`},i=s?s.children.map((l,c)=>n({name:l.group.name,label:l.childName,count:l.group.members.length,index:c,total:s.children.length,group:l.group,isTop:!1})):a.map((l,c)=>n({name:l.key,label:l.key,count:l.uniqueCount,index:c,total:a.length,group:l.kind==="leaf"?l.group:l.directGroup,children:l.children?.length,isTop:!0}));return`<section class="st-pw-reorder-body" aria-label="调整分组顺序" data-pw-order-parent="${_(s?.parentName||"")}">
    <header class="st-pw-reorder-head"><strong>${s?P(s.parentName)+" · 子组顺序":"调整分组顺序"}</strong>
      <button type="button" class="menu_button st-pw-mini-btn st-pw-primary-btn st-pw-finish-reorder">完成</button>
    </header>
    <div class="st-pw-reorder-rows">${i.join("")||'<p class="st-pw-muted-hint">还没有可调整的分组。</p>'}</div>
  </section>`}function Os(t){const e=t.querySelector(".st-pw-reorder-body"),a=e?.querySelector(".st-pw-reorder-rows");if(!a)return;const s=Array.from(a.children).filter(b=>b.hasAttribute("data-pw-order-name"));if(s.length<2)return;const r=e.dataset.pwOrderParent||"",n=(b,g,A)=>{const h=Y(),C=$e(h,!0),v=os(C,b.dataset.pwOrderName,g.dataset.pwOrderName,A,r);v.length===C.length&&v.some((S,y)=>S!==C[y])&&Re(h,v)};let i=null,l=0;const c=()=>{if(!i)return;const b=a.getBoundingClientRect();if(i.x<b.left-20||i.x>b.right+20||i.y<b.top-24||i.y>b.bottom+24){i.target?.removeAttribute("data-pw-drop"),i.target=null;return}const g=s.filter(v=>v!==i.source),A=g.find(v=>v.getBoundingClientRect().bottom>=i.y)||g.at(-1);if(!A)return;const h=A.getBoundingClientRect(),C=i.y>(h.top+h.bottom)/2;A!==i.target&&i.target?.removeAttribute("data-pw-drop"),i.target=A,i.after=C,A.dataset.pwDrop=C?"after":"before"},m=()=>{if(!i||!a.isConnected||!i.moved){l=0;return}const b=a.getBoundingClientRect();if(i.x>=b.left-20&&i.x<=b.right+20&&i.y>=b.top-24&&i.y<=b.bottom+24){const g=Math.min(48,b.height/4);i.y<b.top+g?a.scrollTop-=8:i.y>b.bottom-g&&(a.scrollTop+=8),c()}l=requestAnimationFrame(m)},u=(b,g)=>{if(!i||b.pointerId!==i.id)return;g&&i.moved&&c();const A=i;i=null,cancelAnimationFrame(l),l=0,A.source.classList.remove("is-group-dragging"),A.target?.removeAttribute("data-pw-drop"),g&&A.moved&&A.target&&n(A.source,A.target,A.after)};for(const[b,g]of s.entries()){const A=g.querySelector(".st-pw-drag-group");A.addEventListener("pointerdown",h=>{i||h.button!==0||!h.isPrimary||(A.setPointerCapture(h.pointerId),i={id:h.pointerId,source:g,initial:h.clientY,x:h.clientX,y:h.clientY,moved:!1,target:null})}),A.addEventListener("pointermove",h=>{!i||h.pointerId!==i.id||(i.x=h.clientX,i.y=h.clientY,!i.moved&&Math.abs(i.y-i.initial)>=5&&(i.moved=!0,g.classList.add("is-group-dragging"),l=requestAnimationFrame(m)),i.moved&&c())}),A.addEventListener("pointerup",h=>u(h,!0)),A.addEventListener("pointercancel",h=>u(h,!1)),A.addEventListener("lostpointercapture",h=>u(h,!1)),A.addEventListener("keydown",h=>{const C=h.key==="ArrowUp"?s[b-1]:h.key==="ArrowDown"?s[b+1]:null;C&&(h.preventDefault(),h.stopPropagation(),n(g,C,h.key==="ArrowDown"),Array.from(t.querySelectorAll("[data-pw-order-name]")).find(v=>v.dataset.pwOrderName===g.dataset.pwOrderName)?.querySelector(".st-pw-drag-group")?.focus({preventScroll:!0}))})}}function Da(t,e,a=!1){const s=t.sortBy||"default",r=t.viewMode||"standard",n=[{id:"default",label:"默认排序"},{id:"recent",label:"最近使用"},{id:"duration",label:"聊天时长"},{id:"chats",label:"聊天档数"},{id:"fav",label:"收藏优先"},{id:"name",label:"名称 A-Z"}],i=`<details class="st-pw-action-menu st-pw-quiet-menu st-pw-inline-sort">
    <summary aria-label="人设排序">${P(n.find(l=>l.id===s)?.label||"默认排序")}<i class="fa-solid fa-chevron-down" aria-hidden="true"></i></summary>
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
  `}function Fa({mode:t="inline",compact:e=!1,customGroups:a=[],filterMenu:s="",searchId:r,charSelectId:n,hostChars:i,currentCharName:l,settings:c,sameNameBuckets:m=[]}){const u=t==="inline",b=u?"st-pw-inline-create-btn":"st-pw-modal-create-btn",g=u?"st-pw-inline-upload-btn":"st-pw-modal-upload-btn",A=u?"st-pw-inline-add-group-btn":"st-pw-add-group-btn";c.sortBy,c.viewMode;const h=Array.isArray(m)?m.length:0,C=`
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
      <input type="text" id="${_(r)}" class="text_pole st-pw-sidebar-search st-pw-themed-search" placeholder="搜索人设、分组、世界书…" value="${_(o.searchQuery)}" autocomplete="off" />
      <button type="button" class="menu_button st-pw-mini-btn st-pw-toggle-multi-btn ${o.multiSelectMode?"is-active-mode":""}" title="开启多选模式，批量移入分组、绑卡、绑世界书、导出分享包或删除">
        ${o.multiSelectMode?`完成${o.multiSelectedIds.size>0?` (${o.multiSelectedIds.size})`:""}`:"多选"}
      </button>
      <details class="st-pw-action-menu">
        <summary class="menu_button st-pw-mini-btn st-pw-primary-btn" title="新建人设">+ 新建</summary>
        <div class="st-pw-action-menu-items">
          <button type="button" class="menu_button st-pw-mini-btn ${b}">空白人设</button>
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
      <select id="${_(n)}" class="text_pole st-pw-flex-select" title="选一个角色卡，把多个人设绑到它下面自动归为一组">
        <option value="">+ 按角色绑一组人设…</option>
        ${l?`<option value="${_(l)}">当前角色：${P(l)}</option>`:""}
        ${i.filter($=>$.name!==l).map($=>`<option value="${_($.name)}">${P($.name)}</option>`).join("")}
      </select>
    </div>
    </div>

    ${Da(c,A)}
  `;if(!e)return C;const v=C.indexOf('<div class="st-pw-inline-left-top">'),S=document.createElement("template");S.innerHTML=C.slice(v);const y=$=>S.content.querySelector($)?.outerHTML||"",f=$=>`<i class="fa-solid fa-${$}" aria-hidden="true"></i> `;return C.slice(0,v)+`<div class="st-pw-compact-search">
      ${f("magnifying-glass")}${y(".st-pw-sidebar-search")}
      ${me("新建菜单",y("."+b)+y("."+g),"+ 新建")}
    </div>
    <div class="st-pw-home-quick-actions">
      ${y(".st-pw-import-share-pack-btn")}
      ${y(".st-pw-toggle-multi-btn").replace(`>
        `,`>
        `+f("square-check"))}
      ${s}
      <div class="st-pw-organize-wrap">${me("整理人设",`
        <span class="st-pw-menu-section">分组整理</span>
        <button type="button" class="st-pw-toggle-samename-btn ${c.autoGroupSameName?"is-active-mode":""}" aria-pressed="${!!c.autoGroupSameName}">
          ${f("user-group")}<span>同名成组</span>${h?`<small>${h}</small>`:""}
        </button>
        <button type="button" class="st-pw-open-character-picker" ${i.length?"":"disabled"}>
          ${f("link")}<span>按角色绑一组人设</span>${f("chevron-right")}
        </button>
        <button type="button" class="st-pw-fold-all-btn">${f("arrows-up-down")}<span>全部收起</span></button>
        <button type="button" class="st-pw-open-reorder" ${a.length?"":"disabled"}>${f("sort")}<span>调整分组顺序</span></button>
        <span class="st-pw-menu-section">数据维护</span>
        <button type="button" class="st-pw-scan-history-btn st-pw-home-scan-btn" ${o.isScanningHistory?"disabled":""}>${f("chart-simple")}<span>扫描使用统计</span></button>
        <button type="button" class="st-pw-sync-cloud-avatars-btn">${f("rotate-right")}<span>刷新头像</span></button>
      `)}<span class="st-pw-scan-indicator" aria-hidden="true" hidden></span></div>
    </div>`}function Et({force:t=!1}={}){const e=document.querySelector("#stm_pw_wardrobe_modal");if(!e||e.classList.contains("st-pw-hidden")||!t&&document.activeElement&&e.contains(document.activeElement)&&(document.activeElement.tagName==="INPUT"||document.activeElement.tagName==="TEXTAREA"||document.activeElement.tagName==="SELECT")&&document.activeElement.type!=="checkbox")return;const a=Y(),s=at(),r=ze(),n=Qt(),i=At()?.name||"",{characterGroups:l,customGroups:c,ungroupedMembers:m,sameNameBuckets:u}=Xt(s),b=s.find(I=>I.isActive)||null,g=s.find(I=>I.avatarId===o.selectedAvatarId)||b||s[0]||null;if(g&&o.selectedAvatarId!==g.avatarId&&(o.selectedAvatarId=g.avatarId),o.activeFilter.startsWith("char:")&&!l.some(I=>I.id===o.activeFilter)&&(o.activeFilter="all"),o.activeFilter.startsWith("group:")&&!c.some(I=>I.id===o.activeFilter)&&(o.activeFilter="all"),o.activeFilter.startsWith("gparent:")){const I=o.activeFilter.slice(8);c.some(R=>rt(R.name).parent===I)||(o.activeFilter="all")}const A=o.searchQuery.trim().toLowerCase(),h=b?b.meta:null,C=h?h.extraWorldbooks.filter(I=>I.enabled&&I.name):[],v=h?h.traits.filter(I=>I.enabled&&String(I.content||"").trim()):[],S=e.classList.contains("stm-embedded-wardrobe"),y=S&&o.multiSelectMode,f=S?o.inlineOptions:null,$=f?.detail,E=S&&!y&&(o.wardrobeDetailPage||!!$),L=S&&!y&&!$&&o.wardrobeReorderParent!==null;if($){const{avatarId:I,name:R,title:G,avatarUrl:V}=g??{};$.select(g?{avatarId:I,name:R,title:G,avatarUrl:V}:null)}const d=S?Da(a,"st-pw-add-group-btn",!0):"",p=S?`<div class="st-pw-active-banner">
    <span class="st-pw-active-dot" aria-hidden="true"></span>
    ${b?`<button type="button" class="st-pw-active-persona-link" data-avatar-id="${_(b.avatarId)}"
      title="打开当前 User 详情">${P(b.name)}</button>`:"<strong>无</strong>"}
    <span class="st-pw-active-label">当前生效</span>
    <button type="button" class="st-pw-preview-active-prompt-btn" aria-label="生效预览">预览 <i class="fa-solid fa-chevron-right" aria-hidden="true"></i></button>
  </div>
  ${b?.lorebook||C.length||v.length?`<div class="st-pw-active-extras">
    ${b?.lorebook?`<span>世界书：${P(b.lorebook)}</span>
      <button type="button" class="st-pw-act-popup-book" data-book="${_(b.lorebook)}">条目</button>
      <button type="button" class="st-pw-act-jump-book" data-book="${_(b.lorebook)}">跳转</button>`:""}
    ${C.length||v.length?`<span>附加书 ${C.length} · 随身设定 ${v.length}</span>`:""}
  </div>`:""}`:"",w=`
    <div class="st-pw-wardrobe-dialog" role="dialog" aria-modal="true">
      ${S?"":`<div class="st-pw-modal-header">
        <div class="st-pw-header-left">
          ${S?"":'<span class="st-pw-modal-title">人设管理</span>'}
          <span class="st-pw-header-meta">当前生效：<strong>${P(b?b.name:"无")}</strong></span>
          ${b?.lorebook?`
                <span class="st-pw-header-divider">·</span>
                <span class="st-pw-header-meta">世界书：<strong>${P(b.lorebook)}</strong></span>
                <button type="button" class="menu_button st-pw-mini-btn st-pw-act-popup-book" data-book="${_(b.lorebook)}">条目</button>
                <button type="button" class="menu_button st-pw-mini-btn st-pw-act-jump-book" data-book="${_(b.lorebook)}">跳转</button>
              `:""}
          ${C.length||v.length?`<span class="st-pw-header-divider">·</span><span class="st-pw-header-meta">附加书 ${C.length} · 随身设定 ${v.length}</span>`:""}
        </div>
        <div class="st-pw-modal-header-actions">
          <button type="button" class="menu_button st-pw-mini-btn st-pw-preview-active-prompt-btn">生效预览</button>
          ${S?"":'<button type="button" class="menu_button st-pw-mini-btn st-pw-refresh-host-btn" title="同步列表"><i class="fa-solid fa-rotate"></i></button>'}
          <button type="button" class="menu_button st-pw-mini-btn st-pw-close-wardrobe-btn" title="关闭"><i class="fa-solid fa-xmark"></i> 关闭</button>
        </div>
      </div>`}

      <div class="st-pw-workbench ${y?"st-pw-bulk-mode":""} ${E?"st-pw-show-detail":"st-pw-show-list"}${$?" st-pw-external-detail":""}"${o.desktopSidebarWidth?` style="--st-pw-sidebar-w:${o.desktopSidebarWidth}px"`:""}>
        <aside class="st-pw-sidebar" tabindex="-1" aria-label="人设列表">
          ${y?Ms():`${S?'<div class="st-pw-wardrobe-home-card">'+p:""}
          ${Fa({mode:"modal",compact:S,customGroups:c,filterMenu:S?Us(s,l,c,m):"",searchId:"st_pw_search_input",charSelectId:"st_pw_create_char_group_select",hostChars:n,currentCharName:i,settings:a,sameNameBuckets:u})}

          ${Oa(s,l,c,m,S)}
          ${S?`<div class="st-pw-scan-status" hidden>
            <div class="st-pw-scan-status-line"><i class="fa-solid fa-rotate-right" aria-hidden="true"></i>
              <span data-pw-scan-label role="status"></span><strong data-pw-scan-count></strong>
            </div><progress aria-label="扫描使用统计进度"></progress>
          </div></div>`:""}
          ${L?"":d}
          ${L||S?"":ja(a,n,i,r)}`}

          <!-- 分组树列表：同一角色下绑的多个 User 自动归在一组，自定义组也自动归在一组 -->
          <div class="st-pw-persona-list is-view-${_(y?"standard":a.viewMode||"standard")}" ${L?"hidden":""}>
            ${Va(s,g?.avatarId,l,c,m,A,S)}
          </div>
          ${L?js(c,o.wardrobeReorderParent):""}
          ${y?Ns(a,n,i,r):""}
        </aside>

        <div class="st-pw-column-resize" role="separator" aria-label="调整人设列表宽度" aria-orientation="vertical" tabindex="0"></div>
        <main class="st-pw-detail-pane">
          ${g?$?"<div data-st-pw-inline-detail></div>":Ds(g,r,n,i,a,!!f?.openAvatarRotation,S):'<div class="st-pw-empty-state">未选择 User</div>'}
        </main>
      </div>
    </div>
  `;if(e.childElementCount>0&&w===o.lastModalRenderedHtml)return;const k=e.querySelector(".st-pw-persona-list"),q=e.querySelector(".st-pw-detail-pane"),M=k?.clientHeight?k.scrollTop:o.savedModalListScrollTop,j=e.querySelector(".st-pw-reorder-rows")?.scrollTop||0,U=q?q.scrollTop:o.savedModalDetailScrollTop;o.lastModalRenderedHtml=w,e.wardrobePopoverCleanup?.(),e.wardrobeCharacterPickerCleanup?.(),e.innerHTML=w,$&&e.querySelector("[data-st-pw-inline-detail]")?.append($.element),Dt(e),sa(e,g,s),Os(e),Be(e),Fs(e),g&&f?.openAvatarRotation&&e.querySelectorAll(".st-pw-avatar-rotation-btn").forEach(I=>I.addEventListener("click",()=>{const R=I.closest("details");R&&(R.open=!1),f.openAvatarRotation(g.avatarId)}));const z=e.querySelector(".st-pw-persona-list"),J=e.querySelector(".st-pw-detail-pane"),O=e.querySelector(".st-pw-reorder-rows");O&&(O.scrollTop=j),z&&(z.clientHeight&&(z.scrollTop=M),z.addEventListener("scroll",()=>{o.savedModalListScrollTop=z.scrollTop},{passive:!0})),J&&(J.scrollTop=U,J.addEventListener("scroll",()=>{o.savedModalDetailScrollTop=J.scrollTop},{passive:!0}))}function Wa(t,e,a){return`
    <div class="st-pw-batch-box">
      <div class="st-pw-batch-head">
        <span>勾选要归入「<strong>${P(e)}</strong>」的 User：</span>
        <button type="button" class="st-pw-link-btn st-pw-close-batch">完成</button>
      </div>
      <div class="st-pw-batch-list">
        ${a.map(s=>{const r=t==="character"?s.meta.boundCharacters.some(n=>n.toLowerCase()===e.toLowerCase()):Ue(s.meta,e);return`
              <label class="st-pw-batch-item">
                <input type="checkbox" class="st-pw-batch-check" data-target-type="${_(t)}" data-target-name="${_(e)}" data-avatar-id="${_(s.avatarId)}" ${r?"checked":""} />
                <span>${P(s.name)}</span>
              </label>
            `}).join("")}
      </div>
    </div>
  `}function ea(t,e,a=!1){const s=ot(t?.meta),r=(e.groups||[]).filter(n=>!s.includes(n));return`
    <div class="st-pw-char-chips-row st-pw-group-chips-row">
      ${s.length===0?a?"":'<span class="st-pw-muted" style="font-size:0.82rem;">未加入自定义分组</span>':s.map(n=>`
                  <span class="st-pw-char-chip st-pw-group-chip">
                    <span class="st-pw-group-chip-jump" data-group="${_(n)}" title="点击在左侧筛选该分组下的所有 User"><i class="fa-solid fa-folder" style="opacity:0.75;margin-right:3px;"></i>${P(n)}</span>
                    <button type="button" class="st-pw-chip-remove st-pw-group-chip-remove" data-group="${_(n)}" title="从分组「${_(n)}」移出">×</button>
                  </span>
                `).join("")}
      ${a?`<button type="button" class="st-pw-persona-add st-pw-pick-detail-group" aria-label="添加分组">+ 分组</button>
        <template class="st-pw-detail-group-options">
          ${r.map(n=>`<option value="add:${_(n)}">${P(n)}</option>`).join("")}
          <option value="__new__">新建自定义分组</option>
          ${s.length>=2?'<option value="__clear_all__">清空所属分组</option>':""}
        </template>`:`<select id="st_pw_detail_group" class="text_pole st-pw-char-add-select" title="将此 User 加入自定义分组（支持同时属于多个分组）">
        <option value="">+ 加入自定义分组…</option>
        ${r.map(n=>`<option value="add:${_(n)}">加入分组：${P(n)}</option>`).join("")}
        <option value="__new__">+ 新建自定义分组…</option>
        ${s.length>=2?`<option value="__clear_all__">— 清空所属分组 (${s.length}) —</option>`:""}
      </select>`}
    </div>
  `}function Lt({mode:t="create_group",targetName:e="",presetParent:a="",preselectedIds:s=[],draftParent:r=void 0,draftCustomParent:n="",draftGroupName:i=void 0,onSaved:l=null}={}){const c=Y(),m=lt(at(),c.sortBy||"default"),u=String(e||"").trim(),b=String(a||"").split("/")[0].trim(),g=t==="create_group",A=t==="edit_group",h=t==="edit_group_meta",C=t==="edit_character",v=g||A||h,S=rt(u),y=hs(c).filter(T=>g?!0:S.isSubgroup||T!==u);b&&!y.includes(b)&&y.unshift(b),S.isSubgroup&&S.parent&&!y.includes(S.parent)&&y.unshift(S.parent);const f=r!==void 0?String(r):g?b:S.isSubgroup?S.parent:"",$=String(n||""),E=i!==void 0?String(i):g?"":S.isSubgroup?S.child:S.fullName,L=ke(m),d=new Set(s.filter(Boolean));if((A||h)&&u){const T=(S.isSubgroup?S.child:S.fullName).toLowerCase();for(const N of m)(Ue(N.meta,u)||c.autoGroupSameName&&Je(N.name).toLowerCase()===T)&&d.add(N.avatarId)}else if(C&&u){const T=u.toLowerCase();for(const N of m)N.meta.boundCharacters.some(Z=>Z.toLowerCase()===T)&&d.add(N.avatarId)}const p=new Set(d);let w="",k="all",q="",M=[],j=document.querySelector("#st_pw_group_member_modal");j||(j=document.createElement("div"),j.id="st_pw_group_member_modal",j.className="st-pw-modal-backdrop st-pw-group-picker-backdrop",document.body.appendChild(j)),aa(j),Ht(j),j.classList.remove("st-pw-hidden");const U=g?"新建分组并选择成员":h?`编辑分组「${u}」`:C?`管理角色「${u}」绑定的 User`:`编辑分组「${u}」与成员`,z=m.filter(T=>ot(T.meta).length===0).length,J=m.filter(T=>T.meta.favorite).length,O=f==="__custom_parent__",I=!g&&S.isSubgroup?`上级大类：无（移出「${P(S.parent)}」，恢复为一级分组）`:"上级大类：无（作为一级独立分组）";j.innerHTML=`
    <div class="st-pw-group-picker-dialog ${h?"st-pw-gp-meta-only-dialog":""}" role="dialog" aria-modal="true" aria-label="${_(U)}">
      <div class="st-pw-modal-header">
        <div class="st-pw-header-left">
          <span class="st-pw-modal-title">${P(U)}</span>
        </div>
        <div class="st-pw-modal-header-actions">
          <button type="button" class="menu_button st-pw-mini-btn st-pw-gp-close-btn" title="关闭"><i class="fa-solid fa-xmark"></i> 关闭</button>
        </div>
      </div>

      <div class="st-pw-gp-controls">
        ${v?`
              <div class="st-pw-gp-name-wrap">
                <div class="st-pw-gp-field-head">
                  <span class="st-pw-gp-field-label">所属上级大类</span>
                  <button type="button" class="st-pw-link-btn st-pw-gp-quick-new-parent" title="创建一个新的上级大类文件夹并将当前分组放进去">+ 新建大类</button>
                </div>
                <div class="st-pw-gp-parent-row">
                  <select id="st_pw_gp_parent_select" class="text_pole st-pw-gp-parent-select" title="选择已有上级大类、新建上级大类，或设为一级独立分组">
                    <option value="" ${f?"":"selected"}>${I}</option>
                    ${y.map(T=>`<option value="${_(T)}" ${f===T?"selected":""}>📁 归入大类：${P(T)}</option>`).join("")}
                    <option value="__custom_parent__" ${O?"selected":""}>+ 新建上级大类…</option>
                  </select>
                  <input type="text" id="st_pw_gp_custom_parent" class="text_pole st-pw-gp-custom-parent ${O?"":"st-pw-hidden"}" placeholder="输入新大类名称（如：古风）…" value="${_($)}" autocomplete="off" />
                </div>
                <div class="st-pw-gp-field-head">
                  <span class="st-pw-gp-field-label">分组名称</span>
                  <span class="st-pw-gp-path-preview"></span>
                </div>
                <input type="text" id="st_pw_gp_group_name" class="text_pole st-pw-gp-name-input" placeholder="${f&&!O?`在「${_(f)}」下输入子分组名称…`:"输入组名（也可直接写 大类/子组，如：古风/仙侠）…"}" value="${_(E)}" autocomplete="off" />
                <div class="st-pw-gp-name-err st-pw-hidden">请先填写分组名称</div>
                ${!h&&L.length>0?`
                      <div class="st-pw-gp-samename-bar">
                        <div class="st-pw-gp-samename-head">
                          <span><i class="fa-solid fa-user-group"></i> 发现同名 User（点名字一键填组名并勾选全部同名成员）：</span>
                          <button type="button" class="st-pw-link-btn st-pw-gp-auto-all-samename" title="将所有 ≥2 个同名的 User 直接按名字各自创建并保存为分组">一键全部按同名建组 (${L.length}组)</button>
                        </div>
                        <div class="st-pw-gp-samename-chips">
                          ${L.map(T=>`
                                <button type="button" class="st-pw-filter-pill st-pw-gp-samename-chip" data-samename="${_(T.name)}" title="填入组名「${_(T.name)}」并自动勾选这 ${T.members.length} 个同名 User">
                                  ${P(T.name)} (${T.members.length})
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
                  <input type="text" id="st_pw_gp_search" class="text_pole st-pw-gp-search-input st-pw-themed-search" placeholder="搜索 User 名称、分组、标签、世界书或角色…" autocomplete="off" />
                  <button type="button" class="st-pw-gp-search-clear st-pw-hidden" title="清空搜索">×</button>
                </div>
              </div>

              <div class="st-pw-gp-toolbar-row">
                <div class="st-pw-group-tabs st-pw-gp-tabs">
                  <button type="button" class="st-pw-filter-pill active" data-gp-tab="all">全部 (${m.length})</button>
                  <button type="button" class="st-pw-filter-pill" data-gp-tab="checked">已选 (<span class="st-pw-gp-tab-checked-num">${p.size}</span>)</button>
                  <button type="button" class="st-pw-filter-pill" data-gp-tab="ungrouped">未分组 (${z})</button>
                  ${J>0?`<button type="button" class="st-pw-filter-pill" data-gp-tab="fav">收藏 (${J})</button>`:""}
                </div>
                <div class="st-pw-gp-batch-btns">
                  <button type="button" class="menu_button st-pw-mini-btn st-pw-gp-select-visible">全选当前</button>
                  <button type="button" class="menu_button st-pw-mini-btn st-pw-gp-clear-visible">取消当前</button>
                </div>
              </div>

              <div class="st-pw-gp-subhint">
                ${C?"默认多选：点击整行即可勾选/取消绑定到此角色（支持 Shift 连选）":"默认多选：点击整行即可勾选，同一个 User 可同时放进多个分组（不会从原分组移出）"}
              </div>
            `}
      </div>

      ${h?"":'<div class="st-pw-gp-list"></div>'}

      <div class="st-pw-gp-footer">
        ${h?`
              <button type="button" class="st-pw-link-btn st-pw-gp-switch-members" title="展开成员列表，顺便批量勾选或移出组内 User">
                <i class="fa-solid fa-user-plus"></i> 顺便增减组内 User (${p.size})
              </button>
            `:`<span class="st-pw-gp-selected-summary">当前已勾选 <strong class="st-pw-gp-count-num">${p.size}</strong> 个 User</span>`}
        <div class="st-pw-gp-footer-btns">
          <button type="button" class="menu_button st-pw-gp-cancel-btn">取消</button>
          <button type="button" class="menu_button st-pw-primary-btn st-pw-gp-confirm-btn"></button>
        </div>
      </div>
    </div>
  `;const R=j.querySelector(".st-pw-gp-list"),G=j.querySelector("#st_pw_gp_parent_select"),V=j.querySelector("#st_pw_gp_custom_parent"),ft=j.querySelector(".st-pw-gp-quick-new-parent"),pt=j.querySelector(".st-pw-gp-path-preview"),et=j.querySelector("#st_pw_gp_group_name"),x=j.querySelector(".st-pw-gp-name-err"),B=j.querySelector("#st_pw_gp_search"),K=j.querySelector(".st-pw-gp-search-clear"),H=j.querySelector(".st-pw-gp-confirm-btn");function st(){if(!pt)return;let T="";G&&(G.value==="__custom_parent__"?T=String(V?.value||"").replaceAll("/","·").trim():T=String(G.value||"").trim());const N=String(et?.value||"").trim();if(G?.value==="__custom_parent__"&&!T){pt.textContent=`待输入新大类名称 ▸ 📂 ${N.replaceAll("/","·")||"子分组"}`;return}if(T){pt.textContent=`保存后：📁 ${T} / 📂 ${N.replaceAll("/","·")||"子分组"}`;return}if(N.includes("/")){const Z=rt(N);if(Z.isSubgroup){pt.textContent=`保存后：📁 ${Z.parent} / 📂 ${Z.child}`;return}}pt.textContent=`保存后：📁 ${N||"未命名"}（一级分组）`}G?.addEventListener("change",()=>{const T=G.value==="__custom_parent__";V?.classList.toggle("st-pw-hidden",!T),V?.classList.remove("st-pw-input-invalid"),x?.classList.add("st-pw-hidden"),st(),T?V?.focus():et&&(et.placeholder=G.value?`在「${G.value}」下输入子分组名称…`:"输入组名（也可直接写 大类/子组，如：古风/仙侠）…",et.focus())}),ft?.addEventListener("click",()=>{G&&(G.value="__custom_parent__",V?.classList.remove("st-pw-hidden"),V?.classList.remove("st-pw-input-invalid"),st(),V?.focus())}),V?.addEventListener("input",()=>{V.classList.remove("st-pw-input-invalid"),x?.classList.add("st-pw-hidden"),st()}),V?.addEventListener("keydown",T=>{T.key==="Enter"&&(T.preventDefault(),et&&!et.value.trim()?et.focus():H?.click())}),j.querySelectorAll(".st-pw-gp-samename-chip[data-samename]").forEach(T=>{T.addEventListener("click",()=>{const N=T.getAttribute("data-samename")||"";if(!N)return;const Z=L.find(ht=>ht.keyLower===N.toLowerCase());if(et&&(et.value=N,et.classList.remove("st-pw-input-invalid"),x?.classList.add("st-pw-hidden"),st()),Z){p.clear();for(const ht of Z.members)p.add(ht.avatarId);ut()}})}),j.querySelector(".st-pw-gp-auto-all-samename")?.addEventListener("click",()=>{c.autoGroupSameName=!0;const{groupCount:T,memberCount:N}=ks(m),Z=document.querySelector("#st_pw_auto_group_samename");Z&&(Z.checked=!0),Mt(),W(),T>0&&globalThis.toastr?.success?.(`已按同名自动创建/归并 ${T} 个分组（共整理 ${N} 个同名 User）`)}),j.querySelector(".st-pw-gp-switch-members")?.addEventListener("click",()=>{Lt({mode:"edit_group",targetName:u,draftParent:G?G.value:"",draftCustomParent:V?V.value:"",draftGroupName:et?et.value:E,onSaved:l})});function ct(){if(G?.value==="__custom_parent__"&&!String(V?.value||"").replaceAll("/","·").trim())return x&&(x.textContent="请先输入新上级大类名称（若不需要大类，可将下拉框切回「无」）",x.classList.remove("st-pw-hidden")),V?.classList.add("st-pw-input-invalid"),V?.focus(),globalThis.toastr?.warning?.("请先输入新上级大类名称"),null;const T=String(et?.value||"").trim();if(!T)return x&&(x.textContent="请先填写分组名称",x.classList.remove("st-pw-hidden")),et?.classList.add("st-pw-input-invalid"),et?.focus(),globalThis.toastr?.warning?.("请先输入分组名称"),null;let N="";G&&(G.value==="__custom_parent__"?N=String(V?.value||"").replaceAll("/","·").trim():N=String(G.value||"").trim());const Z=N?`${N}/${T.replaceAll("/","·").trim()}`:T;return xt(Z)||null}function it(){const T=w.trim().toLowerCase();return m.filter(N=>k==="checked"&&!p.has(N.avatarId)||k==="ungrouped"&&ot(N.meta).length>0||k==="fav"&&!N.meta.favorite?!1:bt(N,T))}function vt(){const T=p.size;j.querySelectorAll(".st-pw-gp-count-num, .st-pw-gp-tab-checked-num").forEach(N=>{N.textContent=String(T)}),j.querySelectorAll("[data-gp-tab]").forEach(N=>{N.classList.toggle("active",N.getAttribute("data-gp-tab")===k)}),H&&(g?H.innerHTML=T>0?`<i class="fa-solid fa-check"></i> 创建并加入 (${T})`:'<i class="fa-solid fa-folder-plus"></i> 创建空分组':h?H.innerHTML='<i class="fa-solid fa-check"></i> 保存修改':A?H.innerHTML=`<i class="fa-solid fa-check"></i> 保存修改 (${T})`:H.innerHTML=`<i class="fa-solid fa-check"></i> 保存成员 (${T})`)}function ut(){if(vt(),!R)return;const T=it();if(M=T.map(N=>N.avatarId),T.length===0){R.innerHTML=`<div class="st-pw-empty-state">${w.trim()?"没有匹配当前搜索词的 User，试试换个关键词":k==="checked"?"暂未勾选任何 User，切回「全部」点击任意行即可多选":"当前筛选下暂无 User"}</div>`;return}R.innerHTML=T.map(N=>{const Z=p.has(N.avatarId),ht=Ot(N.avatarId),wt=ot(N.meta),_t=A&&u?wt.filter(ge=>ge!==u):wt,Nt=_t.slice(0,2),Ut=_t.length-Nt.length,ee=Nt.map(ge=>`<span class="st-pw-tiny-tag">${A?`也在:${P(ge)}`:P(ge)}</span>`).join("")+(Ut>0?`<span class="st-pw-tiny-tag" title="${_(_t.join(" / "))}">+${Ut}组</span>`:""),zt=N.meta.boundCharacters?.length||0,fe=[];return fe.push(N.lorebook?`<span class="st-pw-item-book">${P(N.lorebook)}</span>`:'<span class="st-pw-muted">未绑书</span>'),zt>0&&fe.push(`<span>· 绑${zt}卡${zt===1?`(${P(N.meta.boundCharacters[0])})`:""}</span>`),N.meta.tags?.length&&fe.push(`<span class="st-pw-muted">· #${P(N.meta.tags.slice(0,2).join(" #"))}</span>`),`
          <div class="st-pw-gp-item ${Z?"is-checked":""}" data-avatar-id="${_(N.avatarId)}">
            <input type="checkbox" class="st-pw-gp-check" data-avatar-id="${_(N.avatarId)}" ${Z?"checked":""} aria-label="勾选 ${_(N.name)}" />
            <img class="st-pw-item-avatar st-pw-gp-avatar b-loaded loaded" src="${_(N.avatarUrl)}" data-real-src="${_(N.avatarUrl)}" data-no-lazy="1" data-loaded="true" data-avatar-id="${_(N.avatarId)}" data-fallback-src="${_(ht)}" decoding="async" alt="" />
            <div class="st-pw-item-main">
              <div class="st-pw-item-title-line">
                <span class="st-pw-item-name">${P(N.name)}</span>
                ${N.isActive?'<span class="st-pw-tiny-tag">当前</span>':""}
                ${ee}
              </div>
              <div class="st-pw-item-sub-line">
                ${fe.join(" ")}
              </div>
            </div>
          </div>
        `}).join(""),Dt(R)}function te(T,N,Z=!1){if(!T||!R)return;const ht=typeof N=="boolean"?N:!p.has(T);if(Z&&q&&q!==T){const wt=M.indexOf(q),_t=M.indexOf(T);if(wt!==-1&&_t!==-1){const[Nt,Ut]=wt<_t?[wt,_t]:[_t,wt];for(let ee=Nt;ee<=Ut;ee++){const zt=M[ee];ht?p.add(zt):p.delete(zt)}}else ht?p.add(T):p.delete(T)}else ht?p.add(T):p.delete(T);if(q=T,k==="checked"&&!ht){const wt=R.scrollTop;ut(),R.scrollTop=wt;return}R.querySelectorAll(".st-pw-gp-item").forEach(wt=>{const _t=wt.getAttribute("data-avatar-id"),Nt=p.has(_t);wt.classList.toggle("is-checked",Nt);const Ut=wt.querySelector(".st-pw-gp-check");Ut&&Ut.checked!==Nt&&(Ut.checked=Nt)}),vt()}const Mt=()=>{j.classList.add("st-pw-hidden")};j.querySelector(".st-pw-gp-close-btn")?.addEventListener("click",Mt),j.querySelector(".st-pw-gp-cancel-btn")?.addEventListener("click",Mt),et?.addEventListener("input",()=>{x?.classList.add("st-pw-hidden"),et.classList.remove("st-pw-input-invalid"),st()}),et?.addEventListener("keydown",T=>{T.key==="Enter"&&(T.preventDefault(),g&&p.size===0&&B?B.focus():H?.click())});let xe=!1;B?.addEventListener("compositionstart",()=>{xe=!0}),B?.addEventListener("compositionend",T=>{xe=!1,w=T.target.value||"",K?.classList.toggle("st-pw-hidden",!w),R&&(R.scrollTop=0),ut()}),B?.addEventListener("input",T=>{w=T.target.value||"",K?.classList.toggle("st-pw-hidden",!w),!xe&&(R&&(R.scrollTop=0),ut())}),K?.addEventListener("click",()=>{w="",B&&(B.value="",B.focus()),K.classList.add("st-pw-hidden"),R&&(R.scrollTop=0),ut()}),j.querySelectorAll("[data-gp-tab]").forEach(T=>{T.addEventListener("click",()=>{const N=T.getAttribute("data-gp-tab")||"all";k!==N&&(k=N,R&&(R.scrollTop=0),ut())})}),j.querySelector(".st-pw-gp-select-visible")?.addEventListener("click",()=>{if(R){for(const T of M)p.add(T);R.querySelectorAll(".st-pw-gp-item").forEach(T=>{T.classList.add("is-checked");const N=T.querySelector(".st-pw-gp-check");N&&(N.checked=!0)}),vt()}}),j.querySelector(".st-pw-gp-clear-visible")?.addEventListener("click",()=>{if(R){for(const T of M)p.delete(T);if(k==="checked"){ut();return}R.querySelectorAll(".st-pw-gp-item").forEach(T=>{T.classList.remove("is-checked");const N=T.querySelector(".st-pw-gp-check");N&&(N.checked=!1)}),vt()}}),R?.addEventListener("click",T=>{const N=T.target.closest(".st-pw-gp-item");if(!N)return;const Z=N.getAttribute("data-avatar-id");Z&&(T.target.classList.contains("st-pw-gp-check")?te(Z,T.target.checked,!!T.shiftKey):(T.preventDefault(),te(Z,!p.has(Z),!!T.shiftKey)))}),H?.addEventListener("click",async()=>{if(g){const T=ct();if(!T)return;c.groups.includes(T)||c.groups.push(T);for(const Z of p)Vt(nt(Z),T);const N=rt(T);if(Array.isArray(c.excludedAutoSameNames)){const Z=new Set([T.toLowerCase(),(N.child||N.fullName).toLowerCase()]);c.excludedAutoSameNames=c.excludedAutoSameNames.filter(ht=>!Z.has(String(ht||"").trim().toLowerCase()))}o.batchAssignTarget=null,N.isSubgroup&&o.collapsedSections.delete(`gparent:${N.parent}`),o.collapsedSections.delete(`group:${T}`),$t(),F(),D(),Mt(),W(),l?.(T,[...p]),globalThis.toastr?.success?.(p.size>0?`已创建分组「${T}」并加入 ${p.size} 个 User`:`已创建分组「${T}」`);return}if(h&&u){const T=ct();if(!T)return;if(T===u){Mt();return}Ne(new Map([[u,T]]));const N=rt(T);o.batchAssignTarget=null,$t(),F(),D(),Mt(),W(),l?.(T,[...p]),globalThis.toastr?.success?.(!S.isSubgroup&&N.isSubgroup?`已将「${u}」归入大类「${N.parent}」`:S.isSubgroup&&!N.isSubgroup?`已将「${T}」移出大类，恢复为一级分组`:`已更新分组为「${T}」`);return}if(A&&u){const T=ct();if(!T)return;T!==u?Ne(new Map([[u,T]])):c.groups.includes(T)||c.groups.push(T);for(const Z of m){const ht=nt(Z.avatarId),wt=d.has(Z.avatarId);p.has(Z.avatarId)?Vt(ht,T):(T===u||wt)&&oe(ht,T)}const N=rt(T);o.batchAssignTarget=null,N.isSubgroup&&o.collapsedSections.delete(`gparent:${N.parent}`),o.collapsedSections.delete(`group:${T}`),$t(),F(),D(),Mt(),W(),l?.(T,[...p]),globalThis.toastr?.success?.(`已保存分组「${T}」（共 ${p.size} 人）`);return}if(C&&u){H.disabled=!0;for(const T of m){const N=d.has(T.avatarId),Z=p.has(T.avatarId);!N&&Z?await Tt(T.avatarId,u,{skipRefresh:!0}):N&&!Z&&await Jt(T.avatarId,u,{skipRefresh:!0})}o.batchAssignTarget=null,o.collapsedSections.delete(`char:${u}`),$t(),F(),D(),Mt(),W(),l?.(u,[...p]),globalThis.toastr?.success?.(`已更新角色「${u}」绑定的 User（共 ${p.size} 人）`)}}),st(),ut(),requestAnimationFrame(()=>{O&&V?V.focus({preventScroll:!0}):(g||h)&&et?et.focus({preventScroll:!0}):B&&B.focus({preventScroll:!0})})}function Rs(t){const e=String(t||"").trim();if(!e)return;const a=at(),{customGroups:s}=Xt(a),r=new Map;for(const v of s){const S=rt(v.name);S.isSubgroup&&r.set(S.parent,(r.get(S.parent)||0)+1)}const n=s.filter(v=>{const S=rt(v.name);return S.isSubgroup&&S.parent===e}),i=s.filter(v=>!rt(v.name).isSubgroup&&v.name!==e&&!(r.get(v.name)>0)),l=[...n.map(v=>({fullName:v.name,displayName:rt(v.name).child,memberCount:v.members.length,wasChild:!0})),...i.map(v=>({fullName:v.name,displayName:v.name,memberCount:v.members.length,wasChild:!1}))],c=new Set(n.map(v=>v.name));let m=document.querySelector("#st_pw_group_member_modal");m||(m=document.createElement("div"),m.id="st_pw_group_member_modal",m.className="st-pw-modal-backdrop st-pw-group-picker-backdrop",document.body.appendChild(m)),Ht(m),m.classList.remove("st-pw-hidden");const u=`编辑大类文件夹「${e}」`;m.innerHTML=`
    <div class="st-pw-group-picker-dialog" role="dialog" aria-modal="true" aria-label="${_(u)}">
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
          <input type="text" id="st_pw_parent_edit_name" class="text_pole st-pw-gp-name-input" value="${_(e)}" placeholder="输入大类名称…" autocomplete="off" />
          <div class="st-pw-gp-name-err st-pw-hidden">请先填写大类名称</div>
        </div>
        <div class="st-pw-gp-subhint">
          勾选下方已有独立分组可一键并入此大类；取消勾选现有子分组可将其移回一级独立分组。
        </div>
      </div>

      <div class="st-pw-gp-list">
        ${l.length===0?'<div class="st-pw-empty-state">暂无可调整的子分组或独立分组</div>':l.map(v=>{const S=c.has(v.fullName);return`
                    <div class="st-pw-gp-item ${S?"is-checked":""}" data-folder-name="${_(v.fullName)}">
                      <input type="checkbox" class="st-pw-gp-check" data-folder-name="${_(v.fullName)}" ${S?"checked":""} />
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
  `;const b=()=>m.classList.add("st-pw-hidden");m.querySelector(".st-pw-gp-close-btn")?.addEventListener("click",b),m.querySelector(".st-pw-gp-cancel-btn")?.addEventListener("click",b);const g=m.querySelector("#st_pw_parent_edit_name"),A=m.querySelector(".st-pw-gp-name-err"),h=m.querySelector(".st-pw-gp-list"),C=m.querySelector(".st-pw-gp-count-num");g?.addEventListener("input",()=>{g.classList.remove("st-pw-input-invalid"),A?.classList.add("st-pw-hidden")}),h?.addEventListener("click",v=>{const S=v.target.closest(".st-pw-gp-item");if(!S)return;const y=S.getAttribute("data-folder-name");if(!y)return;const f=v.target.classList.contains("st-pw-gp-check")?v.target.checked:!c.has(y);v.target.classList.contains("st-pw-gp-check")||v.preventDefault(),f?c.add(y):c.delete(y),S.classList.toggle("is-checked",f);const $=S.querySelector(".st-pw-gp-check");$&&($.checked=f),C&&(C.textContent=String(c.size))}),m.querySelector(".st-pw-gp-confirm-btn")?.addEventListener("click",()=>{const v=String(g?.value||"").replaceAll("/","·").trim();if(!v){A?.classList.remove("st-pw-hidden"),g?.classList.add("st-pw-input-invalid"),g?.focus(),globalThis.toastr?.warning?.("请填写大类名称");return}const S=new Map;if(v!==e){const y=Y();((y.groups||[]).includes(e)||Object.values(y.profiles||{}).some(f=>ot(f).includes(e)))&&S.set(e,v)}for(const y of l){const f=c.has(y.fullName);if(y.wasChild){const $=f?`${v}/${y.displayName}`:y.displayName;$!==y.fullName&&S.set(y.fullName,$)}else f&&S.set(y.fullName,`${v}/${y.displayName}`)}S.size>0&&Ne(S),o.activeFilter===`gparent:${e}`&&(o.activeFilter=c.size>0?`gparent:${v}`:"all"),o.collapsedSections.delete(`gparent:${v}`),$t(),F(),D(),b(),W(),globalThis.toastr?.success?.(`已保存大类「${v}」（共 ${c.size} 个子分组）`)}),requestAnimationFrame(()=>{g?.focus({preventScroll:!0})})}function Pt(t,e,a="",s=jt(t)){return`
    <button type="button" class="st-pw-right-block-toggle" data-block-id="${_(t)}" aria-expanded="${!s}" title="点击折叠或展开此栏">
      <i class="fa-solid fa-chevron-${s?"right":"down"} st-pw-folder-arrow"></i>
      <span class="st-pw-block-title">${P(e)}</span>
      ${s&&a?`<span class="st-pw-block-summary-pill">${P(a)}</span>`:""}
    </button>
  `}function Ba(t,e,a="",s=!1){const r=Array.isArray(t?.meta?.boundCharacters)?t.meta.boundCharacters:[],n=String(a||"").toLowerCase(),i=[...r].sort((b,g)=>{const A=n&&b.toLowerCase()===n,h=n&&g.toLowerCase()===n;return A!==h?A?-1:1:0}),l=i.length,c=o.expandedBoundCharsForAvatar.has(t.avatarId),m=l>Pe&&!c,u=m?i.slice(0,Pe):i;return`
    <div class="st-pw-char-chips-row">
      ${l===0?'<span class="st-pw-muted" style="font-size:0.82rem;">未绑定角色</span>':u.map(b=>`
                  <span class="st-pw-char-chip">
                    <span class="st-pw-char-chip-jump" data-char="${_(b)}" title="点击在左侧筛选该角色组下的所有 User">${P(b)}</span>
                    <button type="button" class="st-pw-chip-remove" data-char="${_(b)}" title="移出该角色组">×</button>
                  </span>
                `).join("")}
      ${l>Pe?`
            <button type="button" class="menu_button st-pw-mini-btn st-pw-toggle-all-bound-chars" data-avatar-id="${_(t.avatarId)}">
              ${m?`展开全部 ${l} 个 ▾`:`收起 (${l}) ▴`}
            </button>
          `:""}
      ${l>=2?`
            <button type="button" class="menu_button st-pw-mini-btn st-pw-clear-persona-chars-btn" data-avatar-id="${_(t.avatarId)}" title="一键清空此 User 绑定的全部角色卡">
              清空绑定 (${l})
            </button>
          `:""}
      ${s?`<button type="button" class="st-pw-pick-detail-character st-pw-picker-trigger" aria-label="选择角色卡加入该角色组"><span>+ 选择角色卡加入该角色组</span><i class="fa-solid fa-chevron-down" aria-hidden="true"></i></button>
        <template class="st-pw-detail-character-options">
          ${e.map(b=>`<option value="${_(b.name)}">${P(b.name)}</option>`).join("")}
          <option value="__custom__">手动输入角色名…</option>
        </template>`:`<select id="st_pw_bind_char_select" class="text_pole st-pw-char-add-select">
        <option value="">+ 选择角色卡加入该角色组…</option>
        ${e.map(b=>`<option value="${_(b.name)}">${P(b.name)}</option>`).join("")}
        <option value="__custom__">手动输入角色名…</option>
      </select>`}
    </div>
  `}function Ha(t,e=jt("right:stats"),a=!1){const s=kt(t.avatarId),r=`${s.charCount}角 · ${s.chatCount}档 · ${je(s.durationMs)}`;return`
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
                <strong class="st-pw-stat-val">${P(Oe(s.durationMs))}</strong>
              </div>
            </div>

            ${!a&&o.showStatsDetail&&s.byCharacter.length>0?`
                  <div class="st-pw-compact-rows">
                    ${s.byCharacter.map(n=>`
                          <div class="st-pw-compact-row">
                            <span class="st-pw-row-main-text"><strong>${P(n.charName)}</strong></span>
                            <span class="st-pw-muted" style="font-size:0.8rem;">${n.chatCount} 个档 · ${n.userMsgs+n.aiMsgs} 条消息 · ${P(Oe(n.durationMs))}</span>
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
                ${s.map(r=>{const n=a.activePresetId===r.id,i=Array.isArray(r.extraWorldbooks)?r.extraWorldbooks.filter(u=>u.enabled).length:0,l=Array.isArray(r.traits)?r.traits.filter(u=>u.enabled).length:0,c=r.primaryEntryStates&&typeof r.primaryEntryStates=="object"?Object.values(r.primaryEntryStates).filter(u=>u&&!u.disable).length:null,m=[r.lorebook?`${r.lorebook}${c!==null?`(${c}条开)`:""}`:"无主书"];return i&&m.push(`+${i}书`),l&&m.push(`${l}设定`),m.push(`${String(r.description||"").length}字`),`
                      <div class="st-pw-compact-row ${n?"is-active-preset":""}" data-preset-id="${_(r.id)}">
                        <span class="st-pw-mode-tag ${n?"is-constant":"is-keyword"} st-pw-apply-preset-btn" data-preset-id="${_(r.id)}" title="点击切换到此状态快照">
                          <span class="st-pw-dot"></span>${n?"当前快照":"快照"}
                        </span>
                        <span class="st-pw-row-main-text st-pw-apply-preset-btn" data-preset-id="${_(r.id)}" title="点击切换到此状态快照">
                          <strong>${P(r.name)}</strong>
                          <small class="st-pw-muted"> · ${P(m.join(" · "))}</small>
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
  `}function Ga(t){return(t||[]).map(e=>`<span class="st-pw-persona-tag-chip">
    <span>${P(e)}</span><button type="button" class="st-pw-remove-persona-tag" data-tag="${_(e)}"
      aria-label="${_("移除标签 "+e)}">×</button></span>`).join("")}function Ds(t,e,a,s,r,n=!1,i=!1){const l=t.meta,c=['<option value="">— 未绑定 —</option>',...e.map(O=>`<option value="${_(O)}" ${t.lorebook===O?"selected":""}>${P(O)}</option>`)].join(""),m=s&&l.boundCharacters.some(O=>O.toLowerCase()===s.toLowerCase()),u=a.filter(O=>!l.boundCharacters.some(I=>I.toLowerCase()===O.name.toLowerCase())),b=O=>i?!o.wardrobeExpandedBlocks?.has(O):jt(O),g=b("right:binding"),A=b("right:worldbooks"),h=b("right:traits"),C=jt("right:desc"),v=l.extraWorldbooks.filter(O=>O.enabled).length,S=l.traits.filter(O=>O.enabled).length,y=i&&o.wardrobeDraft?.id===t.avatarId?o.wardrobeDraft:null,f=!!y?.noteTab,$=y?.desc??t.description??"",E=y?.note??l.note??"",L=`<section class="st-pw-profile-editor" data-persona="${_(t.avatarId)}">
    <div class="st-pw-profile-editor-top">
      <div class="st-pw-editor-tabs" role="group" aria-label="编辑内容">
        <button type="button" data-st-pw-editor-tab="description" aria-pressed="${!f}">人设描述</button>
        <button type="button" data-st-pw-editor-tab="note" aria-pressed="${f}">私密备注</button>
      </div>
      <button type="button" id="st_pw_save_base_desc_btn" class="menu_button st-pw-mini-btn">保存</button>
    </div>
    <textarea id="st_pw_base_description" class="text_pole" rows="6" aria-label="人设描述" placeholder="发送给 AI 的基础人设描述…" ${f?"hidden":""}>${P($)}</textarea>
    <textarea id="st_pw_private_note" class="text_pole" rows="6" aria-label="私密备注" placeholder="仅自己可见，不发给 AI…" ${f?"":"hidden"}>${P(E)}</textarea>
  </section>`,d=i?kt(t.avatarId):null,p=`<img class="st-pw-detail-avatar b-loaded loaded" src="${_(t.avatarUrl)}" data-real-src="${_(t.avatarUrl)}" data-no-lazy="1" data-loaded="true" data-avatar-id="${_(t.avatarId)}" data-fallback-src="${_(Ot(t.avatarId))}" decoding="async" alt="" />`,w=`<button type="button" class="st-pw-rename-persona-btn${i?" st-pw-quiet-icon":" menu_button"}"
    aria-label="重命名人设" title="重命名人设"><i class="fa-solid fa-pencil" aria-hidden="true"></i></button>`,k=t.isActive||t.avatarId==="user-default.png"||t.avatarId.startsWith("luker_dedicated__"),q=(O,I,R,G="")=>`<button type="button" class="${O}" ${G}>
    <i class="fa-solid fa-${I}" aria-hidden="true"></i><span>${R}</span></button>`,M=q("st-pw-change-avatar-btn","camera","更换头像",`data-avatar-id="${_(t.avatarId)}"`),j=n?q("st-pw-avatar-rotation-btn","images","头像轮换"):"",U=q("st-pw-export-persona-btn","file-export","导出人设",`data-avatar-id="${_(t.avatarId)}"`)+q("st-pw-copy-persona-file","clipboard","复制文件名",`data-avatar-id="${_(t.avatarId)}"`)+q("st-pw-delete-persona-btn st-pw-danger","trash-can","删除人设",`data-avatar-id="${_(t.avatarId)}" ${k?'disabled title="当前使用中或受保护的人设不可删除"':""}`),z=t.isActive?'<span class="st-pw-current-pill">当前使用中</span>':`<button type="button" class="menu_button st-pw-primary-btn st-pw-detail-switch-btn" data-avatar-id="${_(t.avatarId)}">切换为此 User</button>`,J=`
    <div class="st-pw-persona-detail-nav">
      <button type="button" class="st-pw-detail-back"><i class="fa-solid fa-chevron-left" aria-hidden="true"></i> 人设衣柜</button>
      ${me("更多人设操作",M+j+U)}
    </div>
    <section class="st-pw-profile-hero">
      <button type="button" class="st-pw-change-avatar-btn st-pw-avatar-trigger st-pw-hero-avatar"
        data-avatar-id="${_(t.avatarId)}" aria-label="点击头像更换头像">
        ${p}<span class="st-pw-camera-mark" aria-hidden="true"><i class="fa-solid fa-camera"></i></span>
      </button>
      <div class="st-pw-hero-info">
        <div class="st-pw-detail-name"><strong>${P(t.name)}</strong>${w}</div>
        <div class="st-pw-hero-statline">已绑 ${l.boundCharacters.length} 卡 · ${d?.charCount??0}角 / ${d?.chatCount??0}档</div>
        <div class="st-pw-hero-chips">
          ${ea(t,r,!0)}
          <div class="st-pw-persona-tag-list">${Ga(l.tags)}</div>
          <button type="button" class="st-pw-persona-add st-pw-persona-add-tag" aria-expanded="false">+ 标签</button>
        </div>
      </div>
      <input type="text" class="st-pw-persona-tag-input text_pole" hidden aria-label="添加标签" autocomplete="off"
        placeholder="输入标签，逗号分隔，如：古风，现代" />
      <div class="st-pw-hero-switch">${z}</div>
    </section>`;return`
    ${i?J:`
      <div class="st-pw-detail-top">
        <div class="st-pw-detail-user-row">
          ${p}
          <div class="st-pw-detail-user-info">
            <div class="st-pw-detail-name-line">
              <span class="st-pw-detail-name"><strong>${P(t.name)}</strong>${w}</span>
              <span class="st-pw-mono-id">${P(t.avatarId)}</span>
              ${M}${j}${U}
            </div>
            <div class="st-pw-detail-meta-inputs">
              <input type="text" id="st_pw_detail_tags" class="text_pole" placeholder="标签 (逗号分隔)" value="${_(l.tags.join(", "))}" />
            </div>
            ${ea(t,r)}
          </div>
          <div>${z}</div>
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
              ${i?`<button type="button" class="st-pw-picker-trigger st-pw-open-book-choice" data-book-select="st_pw_primary_book_select" aria-label="选择主世界书"><span>${P(t.lorebook||"— 未绑定 —")}</span><i class="fa-solid fa-chevron-down" aria-hidden="true"></i></button>`:""}
              <select id="st_pw_primary_book_select" class="text_pole st-pw-flex-select" ${i?"hidden":""}>
                ${c}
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
                ${e.filter(O=>O!==t.lorebook&&!l.extraWorldbooks.some(I=>I.name===O)).map(O=>`<option value="${_(O)}">${P(O)}</option>`).join("")}
              </select>
              <button type="button" id="st_pw_add_extra_book_btn" class="menu_button">添加</button>
            </div>

            ${l.extraWorldbooks.length>0?`
                  <div class="st-pw-compact-rows">
                    ${l.extraWorldbooks.map((O,I)=>`
                          <div class="st-pw-compact-row ${O.enabled?"":"is-disabled"}" data-idx="${I}">
                            <input type="checkbox" class="st-pw-toggle-extra-book" data-idx="${I}" ${O.enabled?"checked":""} />
                            <span class="st-pw-row-main-text">${P(O.name)}</span>
                            <button type="button" class="menu_button st-pw-mini-btn st-pw-act-popup-book" data-book="${_(O.name)}">条目</button>
                            <button type="button" class="menu_button st-pw-mini-btn st-pw-act-jump-book" data-book="${_(O.name)}">跳转</button>
                            <button type="button" class="st-pw-icon-btn st-pw-remove-extra-book" data-idx="${I}" title="移除"><i class="fa-solid fa-xmark"></i></button>
                          </div>
                        `).join("")}
                  </div>
                `:""}
          `}
    </div>

    <!-- 随身设定 -->
    <div class="st-pw-block ${h?"is-block-collapsed":""}">
      <div class="st-pw-block-header">
        ${Pt("right:traits","随身设定",`${S} / ${l.traits.length} 启用`,h)}
        ${h?"":'<button type="button" id="st_pw_add_trait_btn" class="menu_button st-pw-mini-btn">+ 添加设定</button>'}
      </div>
      ${h?"":l.traits.length===0?'<div class="st-pw-muted-hint">可添加随该 User 独立开关的补充设定片段（支持常驻或关键词触发）。</div>':`
              <div class="st-pw-compact-rows">
                ${l.traits.map((O,I)=>{const R=o.expandedTraitIdx===I,G=O.triggerMode==="keyword";return`
                      <div class="st-pw-trait-row ${O.enabled?"":"is-disabled"}" data-idx="${I}">
                        <div class="st-pw-compact-row">
                          <input type="checkbox" class="st-pw-trait-enable" data-idx="${I}" ${O.enabled?"checked":""} />
                          <button type="button" class="st-pw-mode-tag ${G?"is-keyword":"is-constant"} st-pw-trait-toggle-mode" data-idx="${I}" title="点击切换常驻 / 关键词">
                            <span class="st-pw-dot"></span>${G?"关键词":"常驻"}
                          </button>
                          <span class="st-pw-row-main-text st-pw-trait-expand" data-idx="${I}">
                            ${P(O.title||`设定 #${I+1}`)}
                            ${G&&O.keywords?`<small class="st-pw-muted"> (${P(O.keywords)})</small>`:""}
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
                                  <input type="text" class="text_pole st-pw-trait-title" data-idx="${I}" placeholder="标题" value="${_(O.title)}" />
                                  <input type="text" class="text_pole st-pw-trait-keywords" data-idx="${I}" placeholder="触发关键词（逗号分隔，仅关键词模式生效）" value="${_(O.keywords||"")}" />
                                </div>
                                <textarea class="text_pole st-pw-trait-content" data-idx="${I}" rows="4" placeholder="设定内容…">${P(O.content||"")}</textarea>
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
        ${Pt("right:binding","绑定角色卡",`已绑 ${l.boundCharacters.length} 卡`,g)}
        ${s&&!m&&(!i||!g)?`<button type="button" id="st_pw_bind_current_char_btn" class="menu_button st-pw-mini-btn" data-char="${_(s)}">+ 绑到当前角色「${P(s)}」</button>`:""}
      </div>
      ${g?"":Ba(t,u,s,i)}
    </div>

    <!-- 变体克隆 & 状态快照预设 -->
    ${za(t,b("right:presets"))}

    <!-- 使用足迹统计 -->
    ${Ha(t,b("right:stats"),i)}
    ${i?"</section>":""}

    <!-- 独立衣柜保留原版描述编辑器 -->
    ${i?"":`<div class="st-pw-block ${C?"is-block-collapsed":""}">
      <div class="st-pw-block-header">
        ${Pt("right:desc","人设描述 & 备注",`描述 ${(t.description||"").length} 字`)}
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
  `}function Fs(t){if(o.editorResizeObserver?.disconnect(),o.editorResizeObserver=null,!t.closest(".stn-wardrobe-resizable")||!window.matchMedia("(min-width: 1001px) and (pointer: fine)").matches)return;const e=t.querySelector("#st_pw_base_description"),a=t.querySelector(".st-pw-detail-pane");if(!e||!a)return;let s=e.style.height;o.editorResizeObserver=new MutationObserver(()=>{const r=e.style.height;if(r===s)return;const n=parseFloat(s)||0;if(s=r,!(parseFloat(r)>n)||!e.isConnected)return;const i=Math.ceil(e.getBoundingClientRect().bottom-a.getBoundingClientRect().bottom+12);i>0&&e.dispatchEvent(new CustomEvent("stm:wardrobe-editor-grow",{bubbles:!0,detail:i}))}),o.editorResizeObserver.observe(e,{attributes:!0,attributeFilter:["style"]})}function Ie(t){return Array.from(t||[],e=>({value:e.value,label:e.textContent.trim()}))}function be(t,{title:e,search:a,choices:s,selected:r,returnFocus:n,onPick:i}){const l=t.querySelector("dialog.st-pw-character-picker");l?.close(),l?.remove();const c=document.createElement("dialog");c.className="st-pw-character-picker",c.setAttribute("aria-label",e),c.innerHTML=`
    <div class="st-pw-character-picker-header">
      <strong>${P(e)}</strong>
      <button type="button" class="st-pw-quiet-icon" data-close aria-label="关闭" autofocus><i class="fa-solid fa-xmark" aria-hidden="true"></i></button>
    </div>
    <div class="st-pw-character-picker-search"><input class="st-pw-themed-search" type="search" aria-label="${_(a)}" placeholder="${_(a)}…" autocomplete="off"></div>
    <div class="st-pw-character-picker-list">
      ${s.map((v,S)=>`<button type="button" data-pw-choice-index="${S}" ${v.value===r?'aria-current="true"':""}>${P(v.label)}</button>`).join("")}
      <div class="st-pw-character-picker-empty" role="status" ${s.length?"hidden":""}>没有找到匹配项</div>
    </div>`,t.append(c);const m=c.querySelector(".st-pw-character-picker-list"),u=[...m.querySelectorAll("[data-pw-choice-index]")],b=s.map(v=>v.label.toLowerCase()),g=window.visualViewport;let A=!1;function h(){c.open&&(c.style.setProperty("--pw-picker-height",(g?.height||window.innerHeight)+"px"),c.style.setProperty("--pw-picker-top",(g?.offsetTop||0)+"px"))}const C=()=>{g?.removeEventListener("resize",h),g?.removeEventListener("scroll",h),t.wardrobeCharacterPickerCleanup===C&&(t.wardrobeCharacterPickerCleanup=null)};c.addEventListener("close",()=>{C(),c.remove(),A||n?.focus({preventScroll:!0})},{once:!0}),c.querySelector("[data-close]").addEventListener("click",()=>c.close()),c.addEventListener("click",v=>{v.target===c&&c.close()}),c.querySelector("input").addEventListener("input",v=>{const S=v.target.value.trim().toLowerCase();let y=!1;u.forEach((f,$)=>{f.hidden=!b[$].includes(S),f.hidden||(y=!0)}),m.querySelector('[role="status"]').hidden=y,m.scrollTop=0}),m.addEventListener("click",v=>{const S=v.target.closest("[data-pw-choice-index]");S&&(A=!0,c.close(),i(s[Number(S.dataset.pwChoiceIndex)].value))}),c.showModal(),h(),g?.addEventListener("resize",h),g?.addEventListener("scroll",h),t.wardrobeCharacterPickerCleanup=C}function aa(t){const e=document.querySelector("#stm_pw_wardrobe_modal.stm-embedded-wardrobe");t.classList.toggle("st-pw-themed-aux",!!e);const a=e&&getComputedStyle(e);for(const s of["text","em","accent","dialog-bg","input-bg","border","border-subtle","hover-bg"]){const r="--st-pw-"+s,n=a?.getPropertyValue(r).trim();n?t.style.setProperty(r,n):t.style.removeProperty(r)}}function sa(t,e,a){const s=Y(),r=()=>{It({forceRight:!0}),Et({force:!0})},n=d=>{if(!d)return;if(t.classList.contains("stm-embedded-wardrobe")){o.wardrobeDetailPage=!0,o.wardrobeListRow=d,o.wardrobeListScrollers=[];for(let w=t.parentElement;w&&w!==document.body;w=w.parentElement)/(auto|scroll)/.test(getComputedStyle(w).overflowY)&&o.wardrobeListScrollers.push([w,w.scrollTop])}o.selectedAvatarId=d,o.expandedTraitIdx=null,o.savedModalDetailScrollTop=0,t.querySelector(".st-pw-detail-pane")&&(t.querySelector(".st-pw-detail-pane").scrollTop=0),Et({force:!0});const p=t.querySelector(".st-pw-detail-back");p?.getClientRects().length&&(o.wardrobeListScrollers.forEach(([w])=>{w.scrollTop=0}),p.focus({preventScroll:!0}))};t.querySelector(".st-pw-active-persona-link")?.addEventListener("click",d=>n(d.currentTarget.dataset.avatarId)),t.querySelector(".st-pw-detail-back")?.addEventListener("click",()=>{o.wardrobeDetailPage=!1,o.wardrobeDraft&&o.wardrobeDraft.desc===e?.description&&o.wardrobeDraft.note===(e?.meta.note||"")&&(o.wardrobeDraft=null),Et({force:!0}),o.wardrobeListScrollers?.forEach(([d,p])=>{d.isConnected&&(d.scrollTop=p)}),t.querySelector(".st-pw-sidebar")?.focus({preventScroll:!0})}),t.querySelectorAll(".st-pw-open-reorder").forEach(d=>{d.addEventListener("click",()=>{o.wardrobeReorderParent=d.dataset.orderParent||"",Et({force:!0}),t.querySelector(".st-pw-finish-reorder")?.focus({preventScroll:!0})})}),t.querySelector(".st-pw-finish-reorder")?.addEventListener("click",()=>{o.wardrobeReorderParent=null,Et({force:!0})});const i=t.querySelector(".st-pw-column-resize");if(i){const d=i.parentElement,p=d.querySelector(".st-pw-sidebar"),w=k=>{o.desktopSidebarWidth=Math.round(Math.max(260,Math.min(d.clientWidth-410,k))),d.style.setProperty("--st-pw-sidebar-w",`${o.desktopSidebarWidth}px`)};i.addEventListener("pointerdown",k=>{k.button===0&&(k.preventDefault(),i.setPointerCapture(k.pointerId))}),i.addEventListener("pointermove",k=>{i.hasPointerCapture(k.pointerId)&&w(k.clientX-d.getBoundingClientRect().left)}),i.addEventListener("keydown",k=>{["ArrowLeft","ArrowRight"].includes(k.key)&&(k.preventDefault(),w(p.clientWidth+(k.key==="ArrowRight"?24:-24)))})}t.querySelector(".st-pw-close-wardrobe-btn")?.addEventListener("click",()=>{t.classList.add("st-pw-hidden")}),t.querySelectorAll(".st-pw-do-self-update-btn").forEach(d=>{d.addEventListener("click",async p=>{p.stopPropagation(),await Ys()})}),t.querySelectorAll(".st-pw-dismiss-update-btn").forEach(d=>{d.addEventListener("click",p=>{p.stopPropagation(),o.updateDismissedThisSession=!0,F(),r()})}),t.querySelectorAll(".st-pw-manual-check-update-btn").forEach(d=>{d.addEventListener("click",async p=>{p.stopPropagation(),await Js({manual:!0})})}),t.querySelector(".st-pw-refresh-host-btn")?.addEventListener("click",async()=>{await gt(),await Qe({manual:!0})}),t.querySelector(".st-pw-modal-create-btn")?.addEventListener("click",()=>{document.querySelector("#create_dummy_persona")?.click()}),t.querySelector(".st-pw-modal-upload-btn")?.addEventListener("click",async()=>{await Xe({targetAvatarId:""})}),t.querySelectorAll(".st-pw-sort-select").forEach(d=>{d.addEventListener("change",p=>{s.sortBy=p.target.value||"default",p.target.blur?.(),D(),F(),r()})}),t.querySelectorAll(".st-pw-view-seg-btn[data-view-mode]").forEach(d=>{d.addEventListener("click",p=>{p.stopPropagation();const w=d.getAttribute("data-view-mode")||"standard";s.viewMode!==w&&(s.viewMode=w,D(),F(),r())})});const l=()=>{const{characterGroups:d,customGroups:p}=Xt(a||at()),w=Gt(p),k=[];for(const q of d)k.push(q.id);for(const q of p)k.push(q.id);for(const q of w)q.kind==="parent"&&k.push(q.sectionId);return k.push("other_chars_archive","multi_char_general","ungrouped"),k};t.querySelectorAll(".st-pw-toggle-samename-btn").forEach(d=>{d.addEventListener("click",p=>{p.stopPropagation(),s.autoGroupSameName=!s.autoGroupSameName,s.autoGroupSameName&&(s.excludedAutoSameNames=[]);const w=document.querySelector("#st_pw_auto_group_samename");w&&(w.checked=!!s.autoGroupSameName),D(),F(),r();const k=ke(a||at());s.autoGroupSameName?globalThis.toastr?.success?.(k.length>0?`已开启「同名自动成组」：已自动将 ${k.length} 组同名 User 归入对应分组`:"已开启「同名自动成组」（当存在 ≥2 个同名 User 时将自动归为一组）"):globalThis.toastr?.info?.("已关闭「同名自动成组」（已手动保存的自定义分组仍保留）")})});const c=t.querySelector(".st-pw-fold-all-btn");if(c){const d=t.classList.contains("stm-embedded-wardrobe"),p=[...t.querySelectorAll(".st-pw-persona-list .st-pw-folder-toggle")],w=l(),k=p.length?p.some(M=>!!M.querySelector(":scope > .fa-chevron-down")):d&&w.some(M=>!["other_chars_archive","multi_char_general","ungrouped"].includes(M)&&!o.collapsedSections.has(M)),q=c.querySelector("span")||c;q.textContent=k?"全部收起":"全部展开",c.disabled=!p.length&&(!d||w.length<=3),!d&&o.searchQuery.trim()&&(c.disabled=!0),c.addEventListener("click",M=>{M.stopPropagation(),d&&o.searchQuery.trim()&&(o.wardrobeSearchFolding=!0);for(const j of w)k?o.collapsedSections.add(j):o.collapsedSections.delete(j);if($t(),F(),r(),d){const j=t.querySelector(".st-pw-fold-all-btn")?.closest("details");j&&(j.open=!0)}})}t.querySelectorAll(".st-pw-sync-cloud-avatars-btn").forEach(d=>{d.addEventListener("click",async p=>{p.stopPropagation(),await gt(),await Qe({manual:!0})})}),t.querySelectorAll(".st-pw-action-menu").forEach(d=>{if(d.classList.contains("st-pw-quiet-menu")){const p=d.querySelector("summary"),w=d.querySelector(".st-pw-action-menu-items");if(w&&typeof w.showPopover=="function"){w.popover="auto",w.addEventListener("toggle",U=>{U.newState==="closed"&&d.open&&(d.open=!1)});const k=window.visualViewport,q=w.classList.contains("st-pw-filter-card"),M=()=>{if(!d.isConnected||!d.open||!w.matches(":popover-open"))return;const U=p.getBoundingClientRect(),z=t.querySelector(".st-pw-wardrobe-dialog").getBoundingClientRect(),J=k?.offsetTop||0,O=J+(k?.height||window.innerHeight),I=Math.max(8,z.left+6),R=Math.min(window.innerWidth-8,z.right-6);w.style.maxWidth=Math.max(100,R-I)+"px";const G=q?J+8:Math.max(J+6,z.top+2),V=O-8,ft=Math.max(0,V-U.bottom-4),pt=Math.max(0,U.top-G-4),et=ft<w.scrollHeight&&pt>ft;w.style.maxHeight=Math.max(0,et?pt:ft)+"px";const x=w.getBoundingClientRect();w.style.left=Math.max(I,Math.min(R-x.width,U.right-x.width))+"px",w.style.top=(et?Math.max(G,U.top-x.height-4):Math.max(G,U.bottom+4))+"px"},j=()=>{k?.removeEventListener("resize",M),k?.removeEventListener("scroll",M),window.removeEventListener("resize",M),t.wardrobePopoverCleanup===j&&(t.wardrobePopoverCleanup=null)};if(q){const U=()=>requestAnimationFrame(M);w.addEventListener("toggle",U,!0),w.addEventListener("input",U)}d.addEventListener("toggle",()=>{if(!d.isConnected)return j();if(!d.open)return w.matches(":popover-open")&&w.hidePopover(),j();t.wardrobePopoverCleanup?.(),w.showPopover(),M(),k?.addEventListener("resize",M),k?.addEventListener("scroll",M),window.addEventListener("resize",M),t.wardrobePopoverCleanup=j})}}d.addEventListener("focusout",p=>{p.relatedTarget&&!d.contains(p.relatedTarget)&&(d.open=!1)}),d.addEventListener("click",p=>{p.target.closest("button:not(:disabled)")&&(d.open=!1)}),d.addEventListener("keydown",p=>{p.key!=="Escape"||!d.open||(p.preventDefault(),d.open=!1,d.querySelector("summary")?.focus())})}),t.querySelectorAll(".st-pw-scan-history-btn").forEach(d=>{d.addEventListener("click",async p=>{p.stopPropagation();const w=d.closest("details");w&&(w.open=!1),await Sa()})});const m=t.querySelector(".st-pw-rename-persona-btn");e&&m&&m.addEventListener("click",async()=>{m.disabled=!0;try{const d=(await se("重命名人设",e.name))?.trim();if(!d||d===e.name)return;await ss(e.avatarId,d),ve("success","已重命名人设")}catch(d){ve("error",d instanceof Error?d.message:"人设改名失败，请重试。")}finally{m.disabled=!1,W()}}),t.querySelectorAll(".st-pw-delete-persona-btn").forEach(d=>{d.addEventListener("click",async()=>{const p=d.getAttribute("data-avatar-id");p&&await Ta(p)})}),t.querySelectorAll(".st-pw-copy-persona-file").forEach(d=>{d.addEventListener("click",async()=>{try{await navigator.clipboard.writeText(d.dataset.avatarId),ve("success","已复制头像文件名")}catch{ve("warning","未能复制头像文件名")}})}),t.querySelectorAll(".st-pw-export-persona-btn").forEach(d=>{d.addEventListener("click",async p=>{p.stopPropagation();const w=d.getAttribute("data-avatar-id")||e?.avatarId||"";w&&await Ze([w])})}),t.querySelectorAll(".st-pw-import-share-pack-btn").forEach(d=>{d.addEventListener("click",p=>{p.stopPropagation(),Ts()})}),t.querySelectorAll(".st-pw-right-block-toggle").forEach(d=>{d.addEventListener("click",p=>{p.stopPropagation();const w=d.getAttribute("data-block-id");if(w){if(t.classList.contains("stm-embedded-wardrobe")){const k=o.wardrobeExpandedBlocks??=new Set;k.has(w)?k.delete(w):k.add(w)}else ws(w);r()}})}),t.querySelectorAll(".st-pw-toggle-all-bound-chars").forEach(d=>{d.addEventListener("click",p=>{p.stopPropagation();const w=d.getAttribute("data-avatar-id")||e?.avatarId||"";w&&(o.expandedBoundCharsForAvatar.has(w)?o.expandedBoundCharsForAvatar.delete(w):o.expandedBoundCharsForAvatar.add(w),F(),r())})}),t.querySelectorAll(".st-pw-clear-persona-chars-btn").forEach(d=>{d.addEventListener("click",async p=>{p.stopPropagation();const w=d.getAttribute("data-avatar-id")||e?.avatarId||"";w&&await As(w)})}),t.querySelectorAll(".st-pw-change-avatar-btn").forEach(d=>{d.addEventListener("click",async p=>{p.stopPropagation();const w=d.getAttribute("data-avatar-id")||e?.avatarId||"";w&&await Xe({targetAvatarId:w})})}),t.querySelector(".st-pw-preview-active-prompt-btn")?.addEventListener("click",async()=>{await Ws()});const u=t.querySelector("#st_pw_search_input");let b=!1;const g=d=>{const p=d.selectionStart;Et({force:!0});const w=t.querySelector("#st_pw_search_input");w&&(w.focus({preventScroll:!0}),typeof p=="number"&&w.setSelectionRange(p,p))};u?.addEventListener("compositionstart",()=>{b=!0}),u?.addEventListener("compositionend",d=>{b=!1,o.searchQuery=d.target.value,g(d.target)}),u?.addEventListener("input",d=>{o.searchQuery=d.target.value,!(b||d.isComposing)&&(o.wardrobeSearchFolding=!1,g(d.target))}),t.querySelectorAll(".st-pw-filter-pill[data-filter], [data-pw-filter-choice]").forEach(d=>{d.addEventListener("click",()=>{o.activeFilter=d.dataset.pwFilterChoice||d.dataset.filter||"all",r()})}),t.querySelectorAll(".st-pw-char-filter-select").forEach(d=>{d.addEventListener("change",p=>{o.activeFilter=p.target.value||"all",p.target.blur?.(),r()})}),t.querySelectorAll(".st-pw-folder-toggle").forEach(d=>{d.addEventListener("click",()=>{const p=d.getAttribute("data-section-id");p&&(o.collapsedSections.has(p)?o.collapsedSections.delete(p):o.collapsedSections.add(p),$t(),r())})}),t.querySelector("#st_pw_create_char_group_select, #st_pw_inline_char_group_select")?.addEventListener("change",d=>{const p=d.target.value;d.target.value="",p&&Lt({mode:"edit_character",targetName:p,preselectedIds:e?[e.avatarId]:[]})}),t.querySelector(".st-pw-open-character-picker")?.addEventListener("click",d=>{const p=d.currentTarget.closest("details");p&&(p.open=!1);const w=At()?.name||"";be(t,{title:"选择要绑定人设的角色",search:"搜索角色",returnFocus:p?.querySelector("summary"),choices:Qt().map(k=>({value:k.name,label:k.name===w?"当前角色："+k.name:k.name})),onPick:k=>Lt({mode:"edit_character",targetName:k,preselectedIds:e?[e.avatarId]:[]})})}),t.querySelectorAll("[data-pw-sort-choice]").forEach(d=>{d.addEventListener("click",()=>{s.sortBy=d.dataset.pwSortChoice||"default",D(),F(),r()})}),t.querySelectorAll(".st-pw-choice-search").forEach(d=>{d.addEventListener("input",()=>{const p=d.value.trim().toLowerCase();d.parentElement.querySelectorAll("button").forEach(w=>{w.hidden=!w.textContent.toLowerCase().includes(p)})})}),t.querySelectorAll(".st-pw-choice").forEach(d=>{d.addEventListener("toggle",()=>{d.open&&d.closest(".st-pw-action-menu-items")?.querySelectorAll(".st-pw-choice[open]").forEach(p=>{p!==d&&(p.open=!1)})})}),t.querySelectorAll(".st-pw-open-batch-char").forEach(d=>{d.addEventListener("click",p=>{p.stopPropagation();const w=d.getAttribute("data-char-name");w&&Lt({mode:"edit_character",targetName:w})})}),t.querySelectorAll(".st-pw-open-batch-group").forEach(d=>{d.addEventListener("click",p=>{p.stopPropagation();const w=d.getAttribute("data-group-name");w&&Lt({mode:"edit_group",targetName:w})})}),t.querySelectorAll(".st-pw-close-batch").forEach(d=>{d.addEventListener("click",()=>{o.batchAssignTarget=null,r()})}),t.querySelectorAll(".st-pw-batch-check").forEach(d=>{d.addEventListener("change",p=>{const w=p.target.getAttribute("data-target-type"),k=p.target.getAttribute("data-target-name"),q=p.target.getAttribute("data-avatar-id");if(!(!k||!q)){if(w==="character")p.target.checked?Tt(q,k):Jt(q,k);else if(w==="group"){const M=nt(q);p.target.checked?Vt(M,k):oe(M,k),D(),r()}}})}),t.querySelector(".st-pw-add-group-btn, .st-pw-inline-add-group-btn")?.addEventListener("click",()=>{Lt({mode:"create_group"})}),t.querySelectorAll(".st-pw-add-subgroup-btn").forEach(d=>{d.addEventListener("click",p=>{p.stopPropagation();const w=d.getAttribute("data-parent-name")||"";Lt({mode:"create_group",presetParent:w})})}),t.querySelectorAll(".st-pw-move-parent-group-btn").forEach(d=>{d.addEventListener("click",p=>{p.stopPropagation();const w=d.getAttribute("data-parent-name"),k=d.getAttribute("data-move-dir");w&&k&&ya(w,p.shiftKey&&k==="up"?"top":k)})}),t.querySelectorAll(".st-pw-rename-parent-group-btn").forEach(d=>{d.addEventListener("click",p=>{p.stopPropagation();const w=d.getAttribute("data-parent-name");w&&Rs(w)})}),t.querySelectorAll(".st-pw-delete-parent-group-btn").forEach(d=>{d.addEventListener("click",async p=>{p.stopPropagation();const w=d.getAttribute("data-parent-name");if(!w||!await St(`删除大类文件夹「${w}」`,`将移除「${w}」及其下属全部子分组，组内 User 本身不会被删除（所属的其他分组不受影响）。`))return;const k=q=>rt(q).parent===w;s.groups=(s.groups||[]).filter(q=>!k(q));for(const q of Object.values(s.profiles)){if(!q)continue;const M=ot(q);M.some(k)&&Wt(q,M.filter(j=>!k(j)))}(o.activeFilter===`gparent:${w}`||o.activeFilter===`group:${w}`||o.activeFilter.startsWith(`group:${w}/`))&&(o.activeFilter="all"),F(),D(),r()})}),t.querySelectorAll(".st-pw-move-group-btn").forEach(d=>{d.addEventListener("click",p=>{p.stopPropagation();const w=d.getAttribute("data-group-name"),k=d.getAttribute("data-move-dir");w&&k&&fs(w,p.shiftKey&&k==="up"?"top":k)})}),t.querySelectorAll(".st-pw-rename-group-btn").forEach(d=>{d.addEventListener("click",p=>{p.stopPropagation();const w=d.getAttribute("data-group-name");w&&Lt({mode:"edit_group_meta",targetName:w})})}),t.querySelectorAll(".st-pw-delete-group-btn").forEach(d=>{d.addEventListener("click",async p=>{p.stopPropagation();const w=d.getAttribute("data-group-name");if(w&&await St(`删除自定义分组「${w}」`,"组内 User 本身不会被删除，仅从该分组移出（其他所属分组不受影响）。")){s.groups=s.groups.filter(k=>k!==w);for(const k of Object.values(s.profiles))k&&oe(k,w);if(s.autoGroupSameName){Array.isArray(s.excludedAutoSameNames)||(s.excludedAutoSameNames=[]);const k=rt(w);for(const q of[w.toLowerCase(),(k.child||k.fullName).toLowerCase()])q&&!s.excludedAutoSameNames.includes(q)&&s.excludedAutoSameNames.push(q)}o.activeFilter===`group:${w}`&&(o.activeFilter="all"),F(),D(),r()}})}),t.querySelectorAll(".st-pw-toggle-multi-btn").forEach(d=>{d.addEventListener("click",p=>{p.stopPropagation(),o.multiSelectMode=!o.multiSelectMode,o.multiSelectMode||(o.multiSelectedIds.clear(),o.lastMultiClickedAvatarId=""),F(),r()})}),t.querySelectorAll(".st-pw-multi-exit").forEach(d=>{d.addEventListener("click",p=>{p.stopPropagation(),o.multiSelectMode=!1,o.multiSelectedIds.clear(),o.lastMultiClickedAvatarId="",F(),r()})}),t.querySelectorAll(".st-pw-multi-select-visible").forEach(d=>{d.addEventListener("click",p=>{p.stopPropagation(),t.querySelectorAll(".st-pw-persona-list .st-pw-persona-item[data-avatar-id]").forEach(w=>{const k=w.getAttribute("data-avatar-id");k&&o.multiSelectedIds.add(k)}),de()})}),t.querySelectorAll(".st-pw-multi-invert-visible").forEach(d=>{d.addEventListener("click",p=>{p.stopPropagation();const w=new Set;t.querySelectorAll(".st-pw-persona-list .st-pw-persona-item[data-avatar-id]").forEach(k=>{const q=k.getAttribute("data-avatar-id");!q||w.has(q)||(w.add(q),o.multiSelectedIds.has(q)?o.multiSelectedIds.delete(q):o.multiSelectedIds.add(q))}),de()})}),t.querySelectorAll(".st-pw-multi-clear").forEach(d=>{d.addEventListener("click",p=>{p.stopPropagation(),o.multiSelectedIds.clear(),o.lastMultiClickedAvatarId="",de()})}),t.querySelectorAll(".st-pw-multi-select-section").forEach(d=>{d.addEventListener("click",p=>{p.stopPropagation();const w=d.closest(".st-pw-folder-section");if(!w)return;const k=Array.from(w.querySelectorAll(".st-pw-persona-item[data-avatar-id]")).map(M=>M.getAttribute("data-avatar-id")).filter(Boolean);if(k.length===0)return;const q=k.every(M=>o.multiSelectedIds.has(M));for(const M of k)q?o.multiSelectedIds.delete(M):o.multiSelectedIds.add(M);de()})});const A={group:["批量分组","搜索分组",Ea],character:["批量绑定角色","搜索角色卡",La],book:["批量设世界书","搜索世界书",Ia]};if(t.querySelectorAll("[data-pw-bulk-choice]").forEach(d=>{d.addEventListener("click",()=>{if(!Ft().length)return;const p=d.dataset.pwBulkChoice,[w,k,q]=A[p],M=d.closest("details");M&&(M.open=!1),be(t,{title:w,search:k,returnFocus:M?.querySelector("summary")||d,choices:Ie(t.querySelector(`[data-pw-bulk-options="${p}"]`)?.content.querySelectorAll("option")),onPick:j=>{Ft().length&&q(j)}})})}),t.querySelectorAll(".st-pw-multi-group-select").forEach(d=>{d.addEventListener("change",async p=>{const w=p.target.value;p.target.value="",p.target.blur?.(),w&&await Ea(w)})}),t.querySelectorAll(".st-pw-multi-char-select").forEach(d=>{d.addEventListener("change",async p=>{const w=p.target.value;p.target.value="",p.target.blur?.(),w&&await La(w)})}),t.querySelectorAll(".st-pw-multi-book-select").forEach(d=>{d.addEventListener("change",async p=>{const w=p.target.value;p.target.value="",p.target.blur?.(),w&&await Ia(w)})}),t.querySelectorAll(".st-pw-multi-fav-on").forEach(d=>{d.addEventListener("click",p=>{p.stopPropagation(),xa(!0)})}),t.querySelectorAll(".st-pw-multi-fav-off").forEach(d=>{d.addEventListener("click",p=>{p.stopPropagation(),xa(!1)})}),t.querySelectorAll(".st-pw-multi-export").forEach(d=>{d.addEventListener("click",async p=>{p.stopPropagation();const w=Ft();w.length>0&&await Ze(w)})}),t.querySelectorAll(".st-pw-multi-delete").forEach(d=>{d.addEventListener("click",async p=>{p.stopPropagation(),await Ta()})}),t.querySelectorAll(".st-pw-persona-item").forEach(d=>{d.addEventListener("click",p=>{if(p.target.closest(".st-pw-fav-btn")||p.target.closest(".st-pw-use-persona-btn"))return;const w=d.getAttribute("data-avatar-id");if(w){if(o.multiSelectMode){const k=!o.multiSelectedIds.has(w);if(p.shiftKey&&o.lastMultiClickedAvatarId&&o.lastMultiClickedAvatarId!==w){const q=Array.from(t.querySelectorAll(".st-pw-persona-list .st-pw-persona-item[data-avatar-id]")),M=q.findIndex(U=>U.getAttribute("data-avatar-id")===o.lastMultiClickedAvatarId),j=q.findIndex(U=>U.getAttribute("data-avatar-id")===w);if(M!==-1&&j!==-1){const[U,z]=M<j?[M,j]:[j,M];for(let J=U;J<=z;J++){const O=q[J].getAttribute("data-avatar-id");O&&(k?o.multiSelectedIds.add(O):o.multiSelectedIds.delete(O))}}}k?o.multiSelectedIds.add(w):o.multiSelectedIds.delete(w),o.lastMultiClickedAvatarId=w,de();return}t.id==="stm_pw_wardrobe_modal"&&n(w)}})}),t.querySelectorAll(".st-pw-fav-btn").forEach(d=>{d.addEventListener("click",p=>{p.stopPropagation();const w=d.getAttribute("data-avatar-id");if(!w)return;const k=nt(w);k.favorite=!k.favorite,D(),r()})}),t.querySelectorAll(".st-pw-use-persona-btn, .st-pw-detail-switch-btn").forEach(d=>{d.addEventListener("click",async p=>{p.stopPropagation();const w=d.getAttribute("data-avatar-id");w&&(o.selectedAvatarId=w,await pe(w))})}),t.querySelectorAll(".st-pw-act-jump-book").forEach(d=>{d.addEventListener("click",()=>{const p=d.getAttribute("data-book");Ee(p,{fromWardrobeModal:!0})})}),t.querySelectorAll(".st-pw-act-popup-book").forEach(d=>{d.addEventListener("click",()=>{const p=d.getAttribute("data-book");qs(p)})}),!e)return;const h=e.meta,C=d=>{if(d){if(d==="__new__"){Lt({mode:"create_group",preselectedIds:[e.avatarId]});return}else if(d==="__clear_all__")Wt(h,[]);else{const p=d.replace(/^add:/,"").trim();if(!p)return;s.groups.includes(p)||s.groups.push(p),Vt(h,p)}F(),D(),r()}};t.querySelector("#st_pw_detail_group")?.addEventListener("change",d=>{const p=d.target.value;d.target.value="",C(p)}),t.querySelector(".st-pw-pick-detail-group")?.addEventListener("click",d=>{be(t,{title:"添加人设分组",search:"搜索分组",returnFocus:d.currentTarget,choices:Ie(t.querySelector(".st-pw-detail-group-options")?.content.querySelectorAll("option")),onPick:C})}),t.querySelectorAll(".st-pw-group-chip-remove").forEach(d=>{d.addEventListener("click",p=>{p.stopPropagation();const w=d.getAttribute("data-group");w&&(oe(h,w),F(),D(),r())})}),t.querySelectorAll(".st-pw-group-chip-jump").forEach(d=>{d.addEventListener("click",()=>{const p=d.getAttribute("data-group");p&&(o.activeFilter=`group:${p}`,o.collapsedSections.delete(`group:${p}`),$t(),r())})});const v=t.querySelector(".st-pw-persona-tag-input"),S=t.querySelector(".st-pw-persona-add-tag"),y=t.querySelector(".st-pw-persona-tag-list");if(v&&S&&y){let d;const p=()=>{y.innerHTML=Ga(h.tags)},w=(k,q=!1)=>{if(v.hidden)return;clearTimeout(d);const M=v.value;v.value="",M.trim()&&(h.tags=[...new Set([...h.tags,...M.split(/[,，]/).map(U=>U.trim()).filter(Boolean)])],D(),F());const j=()=>{!v.isConnected||document.activeElement===v||(v.hidden=!0,S.setAttribute("aria-expanded","false"),p())};q?d=setTimeout(j,240):j()};S.addEventListener("click",()=>{clearTimeout(d),v.hidden=!1,S.setAttribute("aria-expanded","true"),v.focus()}),v.addEventListener("blur",()=>w(!0,!0)),v.addEventListener("keydown",k=>{k.isComposing||!["Enter","Escape"].includes(k.key)||(k.preventDefault(),k.stopPropagation(),k.key==="Escape"&&(v.value=""),v.blur())}),y.addEventListener("click",k=>{const q=k.target.closest(".st-pw-remove-persona-tag");q&&(h.tags=h.tags.filter(M=>M!==q.dataset.tag),D(),F(),p())})}t.querySelector("#st_pw_detail_tags")?.addEventListener("change",d=>{h.tags=d.target.value.split(/[,，]/).map(p=>p.trim()).filter(Boolean),D(),r()}),t.querySelector("#st_pw_bind_current_char_btn")?.addEventListener("click",async d=>{const p=d.currentTarget.getAttribute("data-char");p&&await Tt(e.avatarId,p)});const f=async d=>{if(!d)return;const p=d==="__custom__"?await se("手动输入角色卡名称","",{placeholder:"输入要绑定的角色卡名称…"})||"":d;p.trim()&&await Tt(e.avatarId,p.trim())};t.querySelector("#st_pw_bind_char_select")?.addEventListener("change",d=>{const p=d.target.value;d.target.value="",f(p)}),t.querySelector(".st-pw-pick-detail-character")?.addEventListener("click",d=>{be(t,{title:"选择角色卡加入该角色组",search:"搜索角色卡",returnFocus:d.currentTarget,choices:Ie(t.querySelector(".st-pw-detail-character-options")?.content.querySelectorAll("option")),onPick:p=>void f(p)})}),t.querySelectorAll(".st-pw-chip-remove").forEach(d=>{d.addEventListener("click",()=>{const p=d.getAttribute("data-char");p&&Jt(e.avatarId,p)})}),t.querySelectorAll(".st-pw-char-chip-jump").forEach(d=>{d.addEventListener("click",()=>{const p=d.getAttribute("data-char");p&&(o.activeFilter=`char:${p}`,r())})}),t.querySelectorAll(".st-pw-open-book-choice").forEach(d=>{d.addEventListener("click",()=>{const p=t.querySelector("#"+d.dataset.bookSelect);if(!p)return;const w=p.id==="st_pw_primary_book_select",k=Ie(p.options).filter(q=>w||q.value);be(t,{title:w?"选择主世界书":"选择附加世界书",search:"搜索世界书",choices:k,selected:p.value,returnFocus:d,onPick:q=>{p.value=q,d.querySelector("span").textContent=p.selectedOptions[0]?.textContent||"",p.dispatchEvent(new Event("change",{bubbles:!0}))}})})}),t.querySelector("#st_pw_primary_book_select")?.addEventListener("change",d=>{const p=d.target.value;Ae(e.avatarId,{lorebook:p})}),t.querySelector("#st_pw_add_extra_book_btn")?.addEventListener("click",()=>{const d=t.querySelector("#st_pw_add_extra_book_select")?.value?.trim();d&&(h.extraWorldbooks.some(p=>p.name===d)||(h.extraWorldbooks.push({name:d,enabled:!0}),D(),r()))}),t.querySelectorAll(".st-pw-toggle-extra-book").forEach(d=>{d.addEventListener("change",p=>{const w=Number(p.target.getAttribute("data-idx"));h.extraWorldbooks[w]&&(h.extraWorldbooks[w].enabled=p.target.checked,D(),r())})}),t.querySelectorAll(".st-pw-remove-extra-book").forEach(d=>{d.addEventListener("click",()=>{const p=Number(d.getAttribute("data-idx"));h.extraWorldbooks.splice(p,1),D(),r()})}),t.querySelector("#st_pw_add_trait_btn")?.addEventListener("click",()=>{h.traits.push({id:`trait_${Date.now()}`,title:`设定 #${h.traits.length+1}`,content:"",enabled:!0,triggerMode:"always",keywords:""}),o.expandedTraitIdx=h.traits.length-1,D(),r()}),t.querySelectorAll(".st-pw-trait-enable").forEach(d=>{d.addEventListener("change",p=>{const w=Number(p.target.getAttribute("data-idx"));h.traits[w]&&(h.traits[w].enabled=p.target.checked,D(),r())})}),t.querySelectorAll(".st-pw-trait-toggle-mode").forEach(d=>{d.addEventListener("click",()=>{const p=Number(d.getAttribute("data-idx"));h.traits[p]&&(h.traits[p].triggerMode=h.traits[p].triggerMode==="keyword"?"always":"keyword",o.expandedTraitIdx=p,D(),r())})}),t.querySelectorAll(".st-pw-trait-expand").forEach(d=>{d.addEventListener("click",()=>{const p=Number(d.getAttribute("data-idx"));o.expandedTraitIdx=o.expandedTraitIdx===p?null:p,r()})}),t.querySelectorAll(".st-pw-trait-title").forEach(d=>{d.addEventListener("change",p=>{const w=Number(p.target.getAttribute("data-idx"));h.traits[w]&&(h.traits[w].title=p.target.value.trim(),D(),r())})}),t.querySelectorAll(".st-pw-trait-keywords").forEach(d=>{d.addEventListener("change",p=>{const w=Number(p.target.getAttribute("data-idx"));h.traits[w]&&(h.traits[w].keywords=p.target.value,D())})}),t.querySelectorAll(".st-pw-trait-content").forEach(d=>{d.addEventListener("change",p=>{const w=Number(p.target.getAttribute("data-idx"));h.traits[w]&&(h.traits[w].content=p.target.value,D())})}),t.querySelectorAll(".st-pw-trait-delete").forEach(d=>{d.addEventListener("click",()=>{const p=Number(d.getAttribute("data-idx"));h.traits.splice(p,1),o.expandedTraitIdx===p&&(o.expandedTraitIdx=null),D(),r()})});const $=t.querySelector(".st-pw-profile-editor"),E=t.querySelector("#st_pw_base_description"),L=t.querySelector("#st_pw_private_note");if($&&E&&L){const d=()=>{o.wardrobeDraft={id:e.avatarId,noteTab:E.hidden,desc:E.value,note:L.value}};$.querySelectorAll("[data-st-pw-editor-tab]").forEach(p=>{p.addEventListener("click",()=>{const w=p.dataset.stPwEditorTab==="note";E.hidden=w,L.hidden=!w,$.querySelectorAll("[data-st-pw-editor-tab]").forEach(k=>{k.setAttribute("aria-pressed",String(k===p))}),d()})}),E.addEventListener("input",d),L.addEventListener("input",d)}t.querySelector("#st_pw_save_base_desc_btn")?.addEventListener("click",async d=>{const p=t.querySelector("#st_pw_base_description")?.value??"",w=t.querySelector("#st_pw_private_note")?.value??"",k=d.currentTarget;k.disabled=!0;try{if(!await Ae(e.avatarId,{description:p})){globalThis.toastr?.error?.("人设描述未保存，请重试");return}h.note=w,D(),globalThis.toastr?.success?.("已保存")}finally{k.disabled=!1}}),$||t.querySelector("#st_pw_private_note")?.addEventListener("change",d=>{h.note=d.target.value,D()}),t.querySelector(".st-pw-save-preset-btn")?.addEventListener("click",async()=>{const d=`状态 #${(h.presets?.length||0)+1}`,p=await se("保存状态快照预设",d,{subtitle:"例如：日常态 / 战斗态 / IF线"});if(!p||!p.trim())return;const w=await qa(e,p.trim());w&&(h.presets.push(w),h.activePresetId=w.id,D(),r(),globalThis.toastr?.success?.(`已保存状态快照「${w.name}」`))}),t.querySelector(".st-pw-clone-variant-btn")?.addEventListener("click",async()=>{await Ye(e)}),t.querySelectorAll(".st-pw-apply-preset-btn").forEach(d=>{d.addEventListener("click",async p=>{p.stopPropagation();const w=d.getAttribute("data-preset-id");w&&await Ce(e,w)})}),t.querySelectorAll(".st-pw-overwrite-preset-btn").forEach(d=>{d.addEventListener("click",async p=>{p.stopPropagation();const w=d.getAttribute("data-preset-id"),k=h.presets.findIndex(j=>j.id===w);if(k===-1)return;const q=h.presets[k],M=await qa(e,q.name,q.id);M&&(h.presets[k]=M,h.activePresetId=M.id,D(),r(),globalThis.toastr?.success?.(`已用当前状态更新快照「${M.name}」`))})}),t.querySelectorAll(".st-pw-preset-to-variant-btn").forEach(d=>{d.addEventListener("click",async p=>{p.stopPropagation();const w=d.getAttribute("data-preset-id"),k=h.presets.find(q=>q.id===w);k&&await Ye(e,{fromPreset:k})})}),t.querySelectorAll(".st-pw-delete-preset-btn").forEach(d=>{d.addEventListener("click",async p=>{p.stopPropagation();const w=d.getAttribute("data-preset-id"),k=h.presets.find(q=>q.id===w);k&&await St("删除状态快照",`确定删除状态快照「${k.name}」吗？`)&&(h.presets=h.presets.filter(q=>q.id!==w),h.activePresetId===w&&(h.activePresetId=""),D(),r())})}),t.querySelectorAll(".st-pw-toggle-stats-detail-btn").forEach(d=>{d.addEventListener("click",p=>{p.stopPropagation(),o.showStatsDetail=!o.showStatsDetail,r()})}),t.querySelectorAll(".st-pw-reset-user-stats-btn").forEach(d=>{d.addEventListener("click",async p=>{p.stopPropagation(),await St("清空使用统计记录",`确定清空「${e.name}」的使用统计记录吗？`)&&(h.usageStats={chats:{},extraLiveMs:0},D(),r())})})}async function Ws(){const t=at().find(n=>n.isActive);let e=[];try{e=X().chat||[]}catch{}const{blocks:a,summary:s}=await Ua(e);let r=document.querySelector("#st_pw_preview_modal");r||(r=document.createElement("div"),r.id="st_pw_preview_modal",r.className="st-pw-modal-backdrop",document.body.appendChild(r)),Ht(r),r.classList.remove("st-pw-hidden"),r.innerHTML=`
    <div class="st-pw-wb-dialog" role="dialog" aria-modal="true">
      <div class="st-pw-modal-header">
        <div class="st-pw-header-left">
          <span class="st-pw-modal-title">当前生效预览：${P(t?.name||"无")}</span>
        </div>
        <div class="st-pw-modal-header-actions">
          <button type="button" class="menu_button st-pw-mini-btn st-pw-close-preview-btn" title="关闭"><i class="fa-solid fa-xmark"></i> 关闭</button>
        </div>
      </div>
      <div class="st-pw-wb-body">
        <div class="st-pw-block">
          <div class="st-pw-block-title">原生人设描述</div>
          <pre class="st-pw-code-preview">${P(t?.description||"（空）")}</pre>
        </div>
        <div class="st-pw-block">
          <div class="st-pw-block-title">主绑定世界书</div>
          <div>${t?.lorebook?P(t.lorebook):"未绑定"}</div>
        </div>
        <div class="st-pw-block">
          <div class="st-pw-block-title">本轮命中的附加书与随身设定 (${s.length})</div>
          ${s.length===0?'<div class="st-pw-muted">无额外命中项</div>':`
                <ul class="st-pw-hit-list">
                  ${s.map(n=>`<li><strong>${P(n.book?`[${n.book}] ${n.title}`:n.title)}</strong> <span class="st-pw-muted">(${P(n.reason)})</span></li>`).join("")}
                </ul>
                <pre class="st-pw-code-preview">${P(a.join(`

`))}</pre>
              `}
        </div>
      </div>
    </div>
  `,r.querySelector(".st-pw-close-preview-btn")?.addEventListener("click",()=>{r.classList.add("st-pw-hidden")})}function Va(t,e,a,s,r,n,i=!1){const l=Y().sortBy||"default";let c=o.activeFilter;const m=i?{global:f=>!f.isLukerCharacterOnly,dedicated:f=>f.isLukerCharacterOnly,fav:f=>f.meta.favorite,chatted:f=>{const $=kt(f.avatarId);return $.chatCount>0||$.durationMs>0}}[c]:null;if(m){t=t.filter(m);const f=new Set(t.map(L=>L.avatarId)),$=L=>f.has(L.avatarId),E=L=>L.map(d=>({...d,members:d.members.filter($)})).filter(d=>d.members.length);a=E(a),s=E(s),r=r.filter($),c="all"}const u=!n||i&&o.wardrobeSearchFolding;if(c==="fav"){const f=lt(t.filter($=>$.meta.favorite&&bt($,n)),l);return f.length?`<div class="st-pw-flat-list-body">${f.map($=>Ct($,e)).join("")}</div>`:'<div class="st-pw-empty-state">暂无收藏的 User</div>'}if(c==="global"){const f=lt(t.filter($=>!$.isLukerCharacterOnly&&bt($,n)),l);return f.length?`<div class="st-pw-flat-list-body">${f.map($=>Ct($,e)).join("")}</div>`:'<div class="st-pw-empty-state">无匹配的全局人设</div>'}if(c==="dedicated"){const f=lt(t.filter($=>$.isLukerCharacterOnly&&bt($,n)),l);return f.length?`<div class="st-pw-flat-list-body">${f.map($=>Ct($,e)).join("")}</div>`:'<div class="st-pw-empty-state">无匹配的卡内专属人设</div>'}if(c==="chatted"){const f=lt(t.filter($=>{const E=kt($.avatarId);return(E.chatCount>0||E.durationMs>0)&&bt($,n)}),l);return f.length?`<div class="st-pw-flat-list-body">${f.map($=>Ct($,e)).join("")}</div>`:'<div class="st-pw-empty-state">暂无有聊天记录的 User，可在左侧列表工具点「扫描统计」回溯</div>'}const b=[],g=new Map;for(const f of a)if(!f.isCurrentChar&&f.members.length===1){const $=f.members[0].avatarId;g.set($,(g.get($)||0)+1)}const A=new Map,h=(f,{isNested:$=!1}={})=>{const E=o.batchAssignTarget?.type==="character"&&o.batchAssignTarget?.name.toLowerCase()===f.name.toLowerCase(),L=lt(f.members.filter(p=>bt(p,n)),l);if(n&&L.length===0)return"";const d=u&&o.collapsedSections.has(f.id);return`
      <div class="st-pw-folder-section ${$?"st-pw-subfolder-section":""}" data-section-id="${_(f.id)}">
        <div class="st-pw-folder-header">
          <div class="st-pw-folder-title-wrap st-pw-folder-toggle" data-section-id="${_(f.id)}">
            <i class="fa-solid fa-chevron-${d?"right":"down"} st-pw-folder-arrow"></i>
            ${f.avatarUrl?`<img class="st-pw-folder-char-avatar" src="${_(f.avatarUrl)}" loading="lazy" decoding="async" alt="" onerror="this.style.display='none'" />`:'<i class="fa-solid fa-user-tag st-pw-folder-icon"></i>'}
            <span class="st-pw-folder-name" title="${_(f.name)}">${P(f.name)}</span>
            <span class="st-pw-folder-count">${f.members.length}</span>
            ${f.isCurrentChar?'<span class="st-pw-tiny-tag">当前角色</span>':""}
          </div>
          <div class="st-pw-folder-actions">
            ${o.multiSelectMode&&!d&&L.length>0?'<button type="button" class="st-pw-link-btn st-pw-multi-select-section" title="全选或取消本组所有可见人设">全选本组</button>':""}
            <button type="button" class="st-pw-icon-btn st-pw-open-batch-char" data-char-name="${_(f.name)}" title="勾选/管理绑定到此角色下的多个 User">
              <i class="fa-solid fa-user-plus"></i>
            </button>
          </div>
        </div>
        ${E?Wa("character",f.name,t):""}
        ${d?"":`<div class="st-pw-folder-body">${L.length?L.map(p=>Ct(p,e)).join(""):'<div class="st-pw-muted-hint">无匹配项</div>'}</div>`}
      </div>
    `},C=[],v=new Set;let S=0;for(const f of a){if(c!=="all"&&c!==f.id)continue;if(c===f.id||f.isCurrentChar){const E=h(f,{isNested:!1});E&&b.push(E);continue}if(!(o.batchAssignTarget?.type==="character"&&o.batchAssignTarget?.name.toLowerCase()===f.name.toLowerCase())&&f.members.length===1&&(g.get(f.members[0].avatarId)||0)>=3){const E=f.members[0];A.set(E.avatarId,E);continue}const $=h(f,{isNested:!0});if($){C.push($),S++;for(const E of f.members)v.add(E.avatarId)}}if(c==="all"&&A.size>0){const f=lt([...A.values()].filter($=>ot($.meta).length===0&&bt($,n)),l);if(f.length>0){const $=u&&o.collapsedSections.has("multi_char_general");for(const E of f)v.add(E.avatarId);S++,C.push(`
        <div class="st-pw-folder-section st-pw-subfolder-section" data-section-id="multi_char_general">
          <div class="st-pw-folder-header">
            <div class="st-pw-folder-title-wrap st-pw-folder-toggle" data-section-id="multi_char_general">
              <i class="fa-solid fa-chevron-${$?"right":"down"} st-pw-folder-arrow"></i>
              <i class="fa-solid fa-users-gear st-pw-folder-icon"></i>
              <span class="st-pw-folder-name">多角色通用绑定</span>
              <span class="st-pw-folder-count">${f.length}</span>
            </div>
            ${o.multiSelectMode&&!$&&f.length>0?'<div class="st-pw-folder-actions"><button type="button" class="st-pw-link-btn st-pw-multi-select-section">全选本组</button></div>':""}
          </div>
          ${$?"":`<div class="st-pw-folder-body">${f.map(E=>Ct(E,e)).join("")}</div>`}
        </div>
      `)}}if(c==="all"&&C.length>0){const f=u&&o.collapsedSections.has("other_chars_archive");b.push(`
      <div class="st-pw-folder-section st-pw-parent-folder-section st-pw-char-archive-section" data-section-id="other_chars_archive">
        <div class="st-pw-folder-header">
          <div class="st-pw-folder-title-wrap st-pw-folder-toggle" data-section-id="other_chars_archive">
            <i class="fa-solid fa-chevron-${f?"right":"down"} st-pw-folder-arrow"></i>
            <i class="fa-solid fa-masks-theater st-pw-folder-icon"></i>
            <span class="st-pw-folder-name">其他角色绑定</span>
            <span class="st-pw-folder-count">${v.size}</span>
            <span class="st-pw-tiny-tag">${S}组</span>
          </div>
        </div>
        ${f?"":`<div class="st-pw-subfolders-wrap">${C.join("")}</div>`}
      </div>
    `)}const y=(f,{displayTitle:$=f.name,isSubfolder:E=!1,idx:L=0,total:d=1,allowReorder:p=!1}={})=>{const w=lt(f.members.filter(M=>bt(M,n)),l);if(n&&w.length===0)return"";const k=u&&o.collapsedSections.has(f.id),q=o.batchAssignTarget?.type==="group"&&o.batchAssignTarget?.name===f.name;return`
      <div class="st-pw-folder-section ${E?"st-pw-subfolder-section":""}" data-section-id="${_(f.id)}">
        <div class="st-pw-folder-header">
          <div class="st-pw-folder-title-wrap st-pw-folder-toggle" data-section-id="${_(f.id)}">
            <i class="fa-solid fa-chevron-${k?"right":"down"} st-pw-folder-arrow"></i>
            <i class="fa-${f.isSameNameGroup?"solid fa-user-group":E?"solid fa-folder-tree":"regular fa-folder"} st-pw-folder-icon"></i>
            <span class="st-pw-folder-name" title="${_($)}">${P($)}</span>
            <span class="st-pw-folder-count">${f.members.length}</span>
            ${f.isSameNameGroup?'<span class="st-pw-tiny-tag st-pw-samename-tag" title="同名 User 自动聚合分组">同名</span>':""}
          </div>
          <div class="st-pw-folder-actions">
            ${o.multiSelectMode&&!k&&w.length>0?'<button type="button" class="st-pw-link-btn st-pw-multi-select-section" title="全选或取消本组所有可见人设">全选本组</button>':""}
            ${i&&o.multiSelectMode?"":i?me("分组操作："+$,`
              <button type="button" class="st-pw-open-reorder" data-order-parent="${_(E?rt(f.name).parent:"")}"><i aria-hidden="true" class="fa-solid fa-arrows-up-down"></i><span>调整分组顺序</span></button>
              <button type="button" class="st-pw-move-group-btn" data-group-name="${_(f.name)}" data-move-dir="top"><i aria-hidden="true" class="fa-solid fa-angles-up"></i><span>置顶此分组</span></button>
              <button type="button" class="st-pw-open-batch-group" data-group-name="${_(f.name)}"><i aria-hidden="true" class="fa-solid fa-user-plus"></i><span>添加成员</span></button>
              <button type="button" class="st-pw-rename-group-btn" data-group-name="${_(f.name)}"><i aria-hidden="true" class="fa-solid fa-pen"></i><span>重命名</span></button>
              <button type="button" class="st-pw-delete-group-btn st-pw-danger" data-group-name="${_(f.name)}"><i aria-hidden="true" class="fa-solid fa-trash-can"></i><span>删除分组</span></button>`):`
            ${p&&L>1?`<button type="button" class="st-pw-icon-btn st-pw-move-group-btn" data-group-name="${_(f.name)}" data-move-dir="top" title="置顶此分组"><i class="fa-solid fa-angles-up"></i></button>`:""}
            ${p&&L>0?`<button type="button" class="st-pw-icon-btn st-pw-move-group-btn" data-group-name="${_(f.name)}" data-move-dir="up" title="上移分组"><i class="fa-solid fa-arrow-up"></i></button>`:""}
            ${p&&L<d-1?`<button type="button" class="st-pw-icon-btn st-pw-move-group-btn" data-group-name="${_(f.name)}" data-move-dir="down" title="下移分组"><i class="fa-solid fa-arrow-down"></i></button>`:""}
            <button type="button" class="st-pw-icon-btn st-pw-open-batch-group" data-group-name="${_(f.name)}" title="编辑分组（可设上级大类、改名、批量增减组员）">
              <i class="fa-solid fa-user-plus"></i>
            </button>
            <button type="button" class="st-pw-icon-btn st-pw-rename-group-btn" data-group-name="${_(f.name)}" title="编辑分组名称与所属上级大类">
              <i class="fa-solid fa-pen"></i>
            </button>
            <button type="button" class="st-pw-icon-btn st-pw-delete-group-btn" data-group-name="${_(f.name)}" title="删除分组">
              <i class="fa-solid fa-trash-can"></i>
            </button>`}
          </div>
        </div>
        ${q?Wa("group",f.name,t):""}
        ${k?"":`<div class="st-pw-folder-body">${w.length?w.map(M=>Ct(M,e,{currentGroupName:f.name})).join(""):`<div class="st-pw-muted-hint">组内暂无 User，${i?"在分组菜单里添加成员":"点右上角小人图标可批量勾选加入"}</div>`}</div>`}
      </div>
    `};if(c.startsWith("group:")){const f=s.find($=>$.id===c);if(f){const $=y(f,{displayTitle:f.name,isSubfolder:!1,allowReorder:!1});$&&b.push($)}}else if(c==="all"||c.startsWith("gparent:")){const f=Gt(s),$=c==="all"&&f.length>1;for(let E=0;E<f.length;E++){const L=f[E];if(c.startsWith("gparent:")&&c!==L.sectionId)continue;if(L.kind==="leaf"){const q=y(L.group,{displayTitle:L.group.name,isSubfolder:!1,idx:E,total:f.length,allowReorder:$});q&&b.push(q);continue}const d=L.directGroup?lt(L.directGroup.members.filter(q=>bt(q,n)),l):[],p=[],w=L.children.length>1;for(let q=0;q<L.children.length;q++){const M=L.children[q],j=y(M.group,{displayTitle:M.childName,isSubfolder:!0,idx:q,total:L.children.length,allowReorder:w});j&&p.push(j)}if(n&&d.length===0&&p.length===0)continue;const k=u&&(i||c!==L.sectionId)&&o.collapsedSections.has(L.sectionId);b.push(`
        <div class="st-pw-folder-section st-pw-parent-folder-section" data-section-id="${_(L.sectionId)}">
          <div class="st-pw-folder-header st-pw-parent-folder-header">
            <div class="st-pw-folder-title-wrap st-pw-folder-toggle" data-section-id="${_(L.sectionId)}">
              <i class="fa-solid fa-chevron-${k?"right":"down"} st-pw-folder-arrow"></i>
              <i class="fa-solid fa-folder${k?"":"-open"} st-pw-folder-icon"></i>
              <span class="st-pw-folder-name">${P(L.parentName)}</span>
              <span class="st-pw-folder-count">${L.uniqueCount}</span>
              <span class="st-pw-tiny-tag">${L.children.length}子组</span>
            </div>
            <div class="st-pw-folder-actions">
              ${i&&o.multiSelectMode?"":i?me("分组操作："+L.parentName,`
                <button type="button" class="st-pw-open-reorder"><i aria-hidden="true" class="fa-solid fa-arrows-up-down"></i><span>调整分组顺序</span></button>
                <button type="button" class="st-pw-open-reorder" data-order-parent="${_(L.parentName)}"><i aria-hidden="true" class="fa-solid fa-list-ol"></i><span>调整子组顺序</span></button>
                <button type="button" class="st-pw-move-parent-group-btn" data-parent-name="${_(L.parentName)}" data-move-dir="top"><i aria-hidden="true" class="fa-solid fa-angles-up"></i><span>置顶此大类</span></button>
                <button type="button" class="st-pw-add-subgroup-btn" data-parent-name="${_(L.parentName)}"><i aria-hidden="true" class="fa-solid fa-folder-plus"></i><span>新建子组</span></button>
                <button type="button" class="st-pw-rename-parent-group-btn" data-parent-name="${_(L.parentName)}"><i aria-hidden="true" class="fa-solid fa-pen"></i><span>编辑大类</span></button>
                <button type="button" class="st-pw-delete-parent-group-btn st-pw-danger" data-parent-name="${_(L.parentName)}"><i aria-hidden="true" class="fa-solid fa-trash-can"></i><span>删除大类</span></button>`):`
              ${$&&E>1?`<button type="button" class="st-pw-icon-btn st-pw-move-parent-group-btn" data-parent-name="${_(L.parentName)}" data-move-dir="top" title="置顶此大类"><i class="fa-solid fa-angles-up"></i></button>`:""}
              ${$&&E>0?`<button type="button" class="st-pw-icon-btn st-pw-move-parent-group-btn" data-parent-name="${_(L.parentName)}" data-move-dir="up" title="上移大类"><i class="fa-solid fa-arrow-up"></i></button>`:""}
              ${$&&E<f.length-1?`<button type="button" class="st-pw-icon-btn st-pw-move-parent-group-btn" data-parent-name="${_(L.parentName)}" data-move-dir="down" title="下移大类"><i class="fa-solid fa-arrow-down"></i></button>`:""}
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
          ${k?"":`
                ${d.length>0?`<div class="st-pw-folder-body">${d.map(q=>Ct(q,e,{currentGroupName:L.parentName})).join("")}</div>`:""}
                <div class="st-pw-subfolders-wrap">${p.join("")}</div>
              `}
        </div>
      `)}}if(c==="all"||c==="ungrouped"){const f=lt(r.filter($=>bt($,n)),l);if(a.length===0&&s.length===0)return f.length?`<div class="st-pw-flat-list-body">${f.map($=>Ct($,e)).join("")}</div>`:'<div class="st-pw-empty-state">无匹配人设</div>';if(f.length>0||c==="ungrouped"){const $=o.collapsedSections.has("ungrouped");b.push(`
        <div class="st-pw-folder-section" data-section-id="ungrouped">
          <div class="st-pw-folder-header">
            <div class="st-pw-folder-title-wrap st-pw-folder-toggle" data-section-id="ungrouped">
              <i class="fa-solid fa-chevron-${$?"right":"down"} st-pw-folder-arrow"></i>
              <span class="st-pw-folder-name st-pw-muted">未分组</span>
              <span class="st-pw-folder-count">${f.length}</span>
            </div>
            ${o.multiSelectMode&&!$&&f.length>0?'<div class="st-pw-folder-actions"><button type="button" class="st-pw-link-btn st-pw-multi-select-section" title="一键全选未分组人设">全选本组</button></div>':""}
          </div>
          ${$?"":`<div class="st-pw-folder-body">${f.map(E=>Ct(E,e)).join("")}</div>`}
        </div>
      `)}}return b.length?b.join(""):'<div class="st-pw-empty-state">无匹配人设</div>'}function It({forceRight:t=!1}={}){const e=Y(),a=document.querySelector("#PersonaManagement .persona_management_left_column"),s=document.querySelector("#st_pw_inline_left_panel"),r=document.querySelector("#st_pw_native_persona_helper");if(!e.enhanceNativePersonaPanel){_e(a),s?.remove(),r?.remove();return}const n=at(),i=n.find(I=>I.isActive)||null,l=ze(),c=Qt(),m=At()?.name||"",{characterGroups:u,customGroups:b,ungroupedMembers:g,sameNameBuckets:A}=Xt(n);if(o.activeFilter.startsWith("char:")&&!u.some(I=>I.id===o.activeFilter)&&(o.activeFilter="all"),o.activeFilter.startsWith("group:")&&!b.some(I=>I.id===o.activeFilter)&&(o.activeFilter="all"),o.activeFilter.startsWith("gparent:")){const I=o.activeFilter.slice(8);b.some(R=>rt(R.name).parent===I)||(o.activeFilter="all")}const h=i||n.find(I=>I.avatarId===o.selectedAvatarId)||n[0]||null;h&&!o.selectedAvatarId&&(o.selectedAvatarId=h.avatarId);const C=document.querySelector("#PersonaManagement"),v=document.querySelector("#PersonaManagement .persona_management_right_column");if(a){let I=s;if(I||(I=document.createElement("div"),I.id="st_pw_inline_left_panel",I.className="st-pw-inline-left-panel",a.insertBefore(I,a.firstChild)),Dt(I),!(!t&&document.activeElement&&I.contains(document.activeElement)&&document.activeElement.tagName==="SELECT"))if(o.useRawNativeLeftList){_e(a);const R=`
          <div class="st-pw-raw-mode-bar">
            <span class="st-pw-muted">当前为原生平铺列表</span>
            <button type="button" class="menu_button st-pw-mini-btn st-pw-toggle-raw-list-btn">
              <i class="fa-solid fa-folder-tree"></i> 切回分组接管视图
            </button>
          </div>
        `;(I.childElementCount===0||o.lastLeftRenderedHtml!==R)&&(o.lastLeftRenderedHtml=R,I.innerHTML=R,I.querySelector(".st-pw-toggle-raw-list-btn")?.addEventListener("click",()=>{o.useRawNativeLeftList=!1,It({forceRight:!0})}))}else{Ve(a);const R=o.searchQuery.trim().toLowerCase(),G=document.activeElement&&document.activeElement.id==="st_pw_inline_search_input",V=G?document.activeElement.selectionStart:null,ft=`
          ${Fa({mode:"inline",searchId:"st_pw_inline_search_input",charSelectId:"st_pw_inline_char_group_select",hostChars:c,currentCharName:m,settings:e,sameNameBuckets:A})}

          ${Oa(n,u,b,g)}
          ${ja(e,c,m,l)}

          <div class="st-pw-persona-list st-pw-inline-persona-list is-view-${_(e.viewMode||"standard")}">
            ${Va(n,h?.avatarId,u,b,g,R)}
          </div>
        `;if(I.childElementCount===0||ft!==o.lastLeftRenderedHtml){const pt=I.querySelector(".st-pw-inline-persona-list"),et=pt?pt.scrollTop:o.savedInlineListScrollTop,x=C?C.scrollTop:0,B=a?a.scrollTop:0,K=I.offsetHeight;if(K>0&&(I.style.minHeight=`${K}px`),o.lastLeftRenderedHtml=ft,I.innerHTML=ft,G){const it=I.querySelector("#st_pw_inline_search_input");it&&(it.focus({preventScroll:!0}),typeof V=="number"&&it.setSelectionRange(V,V))}const H=I.querySelector("#st_pw_inline_search_input");let st=!1;H?.addEventListener("compositionstart",()=>{st=!0}),H?.addEventListener("compositionend",it=>{st=!1,o.searchQuery=it.target.value,o.savedInlineListScrollTop=0,It()}),H?.addEventListener("input",it=>{o.searchQuery=it.target.value,!(st||it.isComposing)&&(o.savedInlineListScrollTop=0,It())}),I.querySelector(".st-pw-inline-create-btn")?.addEventListener("click",()=>{document.querySelector("#create_dummy_persona")?.click()}),I.querySelector(".st-pw-inline-upload-btn")?.addEventListener("click",async()=>{await Xe({targetAvatarId:""})}),I.querySelector(".st-pw-toggle-raw-list-btn")?.addEventListener("click",async()=>{o.useRawNativeLeftList=!0,It({forceRight:!0});try{await o.hostPersonasModule?.getUserAvatars?.(!0,dt())}catch{}}),sa(I,h,n),I.querySelectorAll(".st-pw-persona-item").forEach(it=>{it.addEventListener("click",async vt=>{if(o.multiSelectMode||vt.target.closest(".st-pw-fav-btn")||vt.target.closest(".st-pw-use-persona-btn"))return;const ut=it.getAttribute("data-avatar-id");ut&&(o.selectedAvatarId=ut,o.expandedTraitIdx=null,await pe(ut),W())})});const ct=I.querySelector(".st-pw-inline-persona-list");ct&&(ct.scrollTop=et,ct.addEventListener("scroll",()=>{o.savedInlineListScrollTop=ct.scrollTop},{passive:!0})),a&&(a.scrollTop=B),C&&(C.scrollTop=x),requestAnimationFrame(()=>{I.style.minHeight="",ct&&Math.abs(ct.scrollTop-et)>2&&(ct.scrollTop=et),C&&Math.abs(C.scrollTop-x)>2&&(C.scrollTop=x)})}}}const S=document.querySelector("#persona_controls")||document.querySelector("#persona_description_lorebook")||document.querySelector("#persona_description");if(!S||!h)return;let y=r;if(y||(y=document.createElement("div"),y.id="st_pw_native_persona_helper",y.className="st-pw-inline-right-workbench"),y.className="st-pw-inline-right-workbench",S.id==="persona_description"?y.nextElementSibling!==S&&S.insertAdjacentElement("beforebegin",y):y.previousElementSibling!==S&&S.insertAdjacentElement("afterend",y),!t&&document.activeElement&&y.contains(document.activeElement)&&(document.activeElement.tagName==="INPUT"||document.activeElement.tagName==="TEXTAREA"||document.activeElement.tagName==="SELECT")&&document.activeElement.type!=="checkbox")return;const f=h.meta,$=h.lorebook||"",E=m&&f.boundCharacters.some(I=>I.toLowerCase()===m.toLowerCase()),L=c.filter(I=>!f.boundCharacters.some(R=>R.toLowerCase()===I.name.toLowerCase())),d=jt("right:binding"),p=jt("right:worldbooks"),w=jt("right:traits"),k=f.extraWorldbooks.filter(I=>I.enabled).length,q=f.traits.filter(I=>I.enabled).length,M=ot(f),j=`${M.length===0?"未分组":M.length===1?`组:${M[0]}`:`${M.length}组:${M[0]}+`} · 绑${f.boundCharacters.length}卡`,U=`
    <!-- 0. 使用足迹统计（聊过几个角色卡 · 几个聊天档 · 聊了多久） -->
    ${Ha(h)}

    <!-- 1. 分组、标签与角色分组绑定 -->
    <div class="st-pw-block ${d?"is-block-collapsed":""}">
      <div class="st-pw-block-header">
        ${Pt("right:binding","分组与绑定角色卡",j)}
        <div class="st-pw-inline-header-btns">
          ${!d&&m&&!E?`<button type="button" id="st_pw_bind_current_char_btn" class="menu_button st-pw-mini-btn" data-char="${_(m)}">+ 绑到当前角色「${P(m)}」</button>`:""}
          <button type="button" class="menu_button st-pw-mini-btn st-pw-preview-active-prompt-btn">生效预览</button>
          <button type="button" class="menu_button st-pw-mini-btn st-pw-native-wardrobe-btn" title="打开独立双栏大窗口">独立窗口</button>
        </div>
      </div>

      ${d?"":`
            <div class="st-pw-detail-meta-inputs">
              <input type="text" id="st_pw_detail_tags" class="text_pole" placeholder="标签 (逗号分隔)" value="${_(f.tags.join(", "))}" />
            </div>

            ${ea(h,e)}

            ${Ba(h,L,m)}
          `}
    </div>

    <!-- 1.5 变体克隆 & 状态快照预设 -->
    ${za(h)}

    <!-- 2. 世界书绑定（主世界书 + 附加世界书） -->
    <div class="st-pw-block ${p?"is-block-collapsed":""}">
      <div class="st-pw-block-header">
        ${Pt("right:worldbooks","世界书绑定",`${$?`主:${$}`:"未绑主书"}${k?` · +${k}书`:""}`)}
      </div>
      ${p?"":`
            <div class="st-pw-wb-bind-row">
              <span class="st-pw-field-label">主世界书</span>
              <select id="st_pw_primary_book_select" class="text_pole st-pw-flex-select">
                <option value="">— 未绑定 —</option>
                ${l.map(I=>`<option value="${_(I)}" ${$===I?"selected":""}>${P(I)}</option>`).join("")}
              </select>
              <button type="button" class="menu_button st-pw-mini-btn st-pw-act-popup-book" data-book="${_($)}" ${$?"":"disabled"}>
                查看条目
              </button>
              <button type="button" class="menu_button st-pw-mini-btn st-pw-act-jump-book" data-book="${_($)}" ${$?"":"disabled"}>
                跳转编辑器
              </button>
            </div>

            <div class="st-pw-wb-bind-row">
              <span class="st-pw-field-label">附加书</span>
              <select id="st_pw_add_extra_book_select" class="text_pole st-pw-flex-select">
                <option value="">添加额外关联世界书…</option>
                ${l.filter(I=>I!==$&&!f.extraWorldbooks.some(R=>R.name===I)).map(I=>`<option value="${_(I)}">${P(I)}</option>`).join("")}
              </select>
              <button type="button" id="st_pw_add_extra_book_btn" class="menu_button st-pw-mini-btn">添加</button>
            </div>

            ${f.extraWorldbooks.length>0?`
                  <div class="st-pw-compact-rows">
                    ${f.extraWorldbooks.map((I,R)=>`
                          <div class="st-pw-compact-row ${I.enabled?"":"is-disabled"}" data-idx="${R}">
                            <input type="checkbox" class="st-pw-toggle-extra-book" data-idx="${R}" ${I.enabled?"checked":""} />
                            <span class="st-pw-row-main-text">${P(I.name)}</span>
                            <button type="button" class="menu_button st-pw-mini-btn st-pw-act-popup-book" data-book="${_(I.name)}">条目</button>
                            <button type="button" class="menu_button st-pw-mini-btn st-pw-act-jump-book" data-book="${_(I.name)}">跳转</button>
                            <button type="button" class="st-pw-icon-btn st-pw-remove-extra-book" data-idx="${R}" title="移除"><i class="fa-solid fa-xmark"></i></button>
                          </div>
                        `).join("")}
                  </div>
                `:""}
          `}
    </div>

    <!-- 3. 随身设定 & 私密备注 -->
    <div class="st-pw-block ${w?"is-block-collapsed":""}">
      <div class="st-pw-block-header">
        ${Pt("right:traits",`随身设定 (${q}/${f.traits.length})`,`${q}/${f.traits.length} 启用${f.note?" · 有备注":""}`)}
        ${w?"":'<button type="button" id="st_pw_add_trait_btn" class="menu_button st-pw-mini-btn">+ 添加设定</button>'}
      </div>
      ${w?"":`
            ${f.traits.length===0?'<div class="st-pw-muted-hint">可添加随该 User 独立开关的补充设定片段（支持常驻或关键词触发）。</div>':`
                  <div class="st-pw-compact-rows">
                    ${f.traits.map((I,R)=>{const G=o.expandedTraitIdx===R,V=I.triggerMode==="keyword";return`
                          <div class="st-pw-trait-row ${I.enabled?"":"is-disabled"}" data-idx="${R}">
                            <div class="st-pw-compact-row">
                              <input type="checkbox" class="st-pw-trait-enable" data-idx="${R}" ${I.enabled?"checked":""} />
                              <button type="button" class="st-pw-mode-tag ${V?"is-keyword":"is-constant"} st-pw-trait-toggle-mode" data-idx="${R}" title="点击切换常驻 / 关键词">
                                <span class="st-pw-dot"></span>${V?"关键词":"常驻"}
                              </button>
                              <span class="st-pw-row-main-text st-pw-trait-expand" data-idx="${R}">
                                ${P(I.title||`设定 #${R+1}`)}
                                ${V&&I.keywords?`<small class="st-pw-muted"> (${P(I.keywords)})</small>`:""}
                              </span>
                              <button type="button" class="st-pw-icon-btn st-pw-trait-expand" data-idx="${R}">
                                <i class="fa-solid fa-chevron-${G?"up":"down"}"></i>
                              </button>
                              <button type="button" class="st-pw-icon-btn st-pw-trait-delete" data-idx="${R}" title="删除">
                                <i class="fa-solid fa-xmark"></i>
                              </button>
                            </div>
                            ${G?`
                                  <div class="st-pw-trait-editor">
                                    <div class="st-pw-form-grid">
                                      <input type="text" class="text_pole st-pw-trait-title" data-idx="${R}" placeholder="标题" value="${_(I.title)}" />
                                      <input type="text" class="text_pole st-pw-trait-keywords" data-idx="${R}" placeholder="触发关键词（逗号分隔，仅关键词模式生效）" value="${_(I.keywords||"")}" />
                                    </div>
                                    <textarea class="text_pole st-pw-trait-content" data-idx="${R}" rows="4" placeholder="设定内容…">${P(I.content||"")}</textarea>
                                  </div>
                                `:""}
                          </div>
                        `}).join("")}
                  </div>
                `}
            <div class="st-pw-inline-note-row">
              <input type="text" id="st_pw_private_note" class="text_pole" placeholder="私密备注（仅自己可见，不发给 AI）…" value="${_(f.note)}" />
            </div>
          `}
    </div>
  `;if(y.childElementCount>0&&U===o.lastRightRenderedHtml)return;const z=C?C.scrollTop:0,J=v?v.scrollTop:0,O=y.offsetHeight;O>0&&(y.style.minHeight=`${O}px`),o.lastRightRenderedHtml=U,y.innerHTML=U,Dt(y),y.querySelector(".st-pw-native-wardrobe-btn")?.addEventListener("click",()=>{Le(h.avatarId)}),sa(y,h,n),v&&(v.scrollTop=J),C&&(C.scrollTop=z),requestAnimationFrame(()=>{y.style.minHeight="",C&&Math.abs(C.scrollTop-z)>2&&(C.scrollTop=z)})}function W(){ye();const t=at().find(r=>r.isActive),e=document.querySelector("#st_pw_drawer_active_user"),a=document.querySelector("#st_pw_drawer_primary_book"),s=document.querySelector("#st_pw_drawer_extra_summary");if(e){const r=t?ot(t.meta):[];e.textContent=t?`${t.name}${r.length?` (${r.join(" / ")})`:""}`:"未检测到"}if(a&&(a.textContent=t?.lorebook||"未绑定"),s){const r=t?t.meta.extraWorldbooks.filter(i=>i.enabled).length:0,n=t?t.meta.traits.filter(i=>i.enabled).length:0;s.textContent=`${r} 附加书 · ${n} 随身设定`}It(),Et()}function Bs(t,{isBoundToChar:e=!1,isHighlighted:a=!1,showUnlinkBtn:s=!1,selectedAvatarId:r=""}={}){const n=t.meta.extraWorldbooks.filter(g=>g.enabled).length,i=t.meta.traits.filter(g=>g.enabled).length,l=Array.isArray(t.meta.presets)?t.meta.presets:[],c=kt(t.avatarId),m=c.charCount>0||c.chatCount>0||c.durationMs>0,u=Ot(t.avatarId),b=r&&r===t.avatarId;return`
    <div class="st-pw-persona-item st-pw-picker-card ${b?"is-selected":""} ${t.isActive?"is-active-user":""}" data-avatar-id="${_(t.avatarId)}">
      <img class="st-pw-item-avatar b-loaded loaded" src="${_(t.avatarUrl)}" data-real-src="${_(t.avatarUrl)}" data-no-lazy="1" data-loaded="true" data-avatar-id="${_(t.avatarId)}" data-fallback-src="${_(u)}" decoding="async" alt="" />
      <div class="st-pw-item-main">
        <div class="st-pw-item-title-line">
          <span class="st-pw-item-name">${P(t.name)}</span>
          ${va(t.meta)}
          ${a?'<span class="st-pw-tiny-tag st-pw-used-tag" title="本聊天档内曾使用过此 User">本档曾用</span>':""}
          ${t.isActive?'<span class="st-pw-tiny-tag">当前</span>':""}
        </div>
        <div class="st-pw-item-sub-line">
          ${t.lorebook?`<span class="st-pw-item-book">${P(t.lorebook)}</span>`:'<span class="st-pw-muted">未绑书</span>'}
          ${n?`<span>+${n}书</span>`:""}
          ${i?`<span>· ${i}设定</span>`:""}
          ${m?`<span class="st-pw-usage-badge">· ${c.charCount}角/${c.chatCount}档/${je(c.durationMs)}</span>`:""}
          ${t.meta.note?`<span class="st-pw-muted">· ${P(t.meta.note)}</span>`:""}
        </div>
        ${l.length>0?`
              <div class="st-pw-picker-preset-row">
                ${l.map(g=>`
                      <button type="button" class="st-pw-picker-preset-pill ${t.meta.activePresetId===g.id?"is-active-preset":""}" data-avatar-id="${_(t.avatarId)}" data-preset-id="${_(g.id)}" title="选用此 User 并立即切换至状态快照「${_(g.name)}」">
                        <i class="fa-solid fa-bolt"></i> ${P(g.name)}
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
  `}function ra(t,{title:e="选择本次聊天 User 人设",subtitle:a="",currentChar:s=null,connectedIds:r=[],highlightedIds:n=new Set,selectedAvatarId:i="",compactEmbed:l=!1,hasRemoveAllBtn:c=!1,onSelect:m=null,onKeepCurrent:u=null,onRemoveAll:b=null,onOpenWardrobe:g=null}={}){if(!t)return;const A=Y(),h=String(s?.name||"").trim();let C="",v=!1,S=new Set(o.collapsedSections);const y=L=>{const d=new Set(r.filter(Boolean));if(h){const p=h.toLowerCase();for(const w of L)w.meta.boundCharacters.some(k=>k.toLowerCase()===p)&&d.add(w.avatarId)}return d},f=at();let $=y(f).size>0?"char_bound":"all";function E(){const L=at(),d=L.find(x=>x.isActive)||null,p=y(L),{customGroups:w}=Xt(L),k=A.sortBy||"default",q=A.viewMode||"standard",M=C.trim().toLowerCase(),j=Gt(w);$==="char_bound"&&p.size===0&&($="all"),$.startsWith("group:")&&!w.some(x=>x.id===$)&&($=p.size>0?"char_bound":"all"),$.startsWith("gparent:")&&!j.some(x=>x.kind==="parent"&&x.sectionId===$)&&($=p.size>0?"char_bound":"all");const U=L.filter(x=>x.meta.favorite).length,z=L.filter(x=>{const B=kt(x.avatarId);return B.chatCount>0||B.durationMs>0}).length,J=document.activeElement&&t.contains(document.activeElement)&&document.activeElement.classList.contains("st-pw-picker-search"),O=J?document.activeElement.selectionStart:null,I=t.querySelector(".st-pw-picker-list"),R=I?I.scrollTop:0;let G="";const V=x=>Bs(x,{isBoundToChar:p.has(x.avatarId),isHighlighted:n.has(x.avatarId),showUnlinkBtn:!!h,selectedAvatarId:i});if($==="char_bound"){const x=lt(L.filter(B=>p.has(B.avatarId)&&bt(B,M)),k);G=x.length?`<div class="st-pw-flat-list-body">${x.map(V).join("")}</div>`:'<div class="st-pw-empty-state">无匹配的绑定人设，可切换上方「全部」或分组标签选用其他 User</div>'}else if($==="fav"){const x=lt(L.filter(B=>B.meta.favorite&&bt(B,M)),k);G=x.length?`<div class="st-pw-flat-list-body">${x.map(V).join("")}</div>`:'<div class="st-pw-empty-state">暂无收藏的 User</div>'}else if($==="chatted"){const x=lt(L.filter(B=>{const K=kt(B.avatarId);return(K.chatCount>0||K.durationMs>0)&&bt(B,M)}),k);G=x.length?`<div class="st-pw-flat-list-body">${x.map(V).join("")}</div>`:'<div class="st-pw-empty-state">暂无有聊天记录的 User</div>'}else if($.startsWith("gparent:")){const x=$.slice(8),B=lt(L.filter(K=>ot(K.meta).some(H=>rt(H).parent===x)&&bt(K,M)),k);G=B.length?`<div class="st-pw-flat-list-body">${B.map(V).join("")}</div>`:'<div class="st-pw-empty-state">该大类下无匹配 User</div>'}else if($.startsWith("group:")){const x=w.find(K=>K.id===$),B=lt((x?x.members:[]).filter(K=>bt(K,M)),k);G=B.length?`<div class="st-pw-flat-list-body">${B.map(V).join("")}</div>`:'<div class="st-pw-empty-state">该分组下无匹配 User</div>'}else if(!M&&w.length>0){const x=[];if(p.size>0&&h){const H=`picker_char:${h}`,st=S.has(H),ct=lt(L.filter(it=>p.has(it.avatarId)),k);x.push(`
            <div class="st-pw-folder-section" data-section-id="${_(H)}">
              <div class="st-pw-folder-header">
                <div class="st-pw-folder-title-wrap st-pw-picker-folder-toggle" data-section-id="${_(H)}">
                  <i class="fa-solid fa-chevron-${st?"right":"down"} st-pw-folder-arrow"></i>
                  <i class="fa-solid fa-user-tag st-pw-folder-icon"></i>
                  <span class="st-pw-folder-name">${P(h)}（当前角色绑定）</span>
                  <span class="st-pw-folder-count">${ct.length}</span>
                </div>
              </div>
              ${st?"":`<div class="st-pw-folder-body">${ct.map(V).join("")}</div>`}
            </div>
          `)}for(const H of j)if(H.kind==="leaf"){const st=H.group,ct=S.has(st.id),it=lt(st.members,k);if(it.length===0)continue;x.push(`
              <div class="st-pw-folder-section" data-section-id="${_(st.id)}">
                <div class="st-pw-folder-header">
                  <div class="st-pw-folder-title-wrap st-pw-picker-folder-toggle" data-section-id="${_(st.id)}">
                    <i class="fa-solid fa-chevron-${ct?"right":"down"} st-pw-folder-arrow"></i>
                    <i class="fa-${st.isSameNameGroup?"solid fa-user-group":"regular fa-folder"} st-pw-folder-icon"></i>
                    <span class="st-pw-folder-name">${P(st.name)}</span>
                    <span class="st-pw-folder-count">${it.length}</span>
                    ${st.isSameNameGroup?'<span class="st-pw-tiny-tag st-pw-samename-tag">同名</span>':""}
                  </div>
                </div>
                ${ct?"":`<div class="st-pw-folder-body">${it.map(V).join("")}</div>`}
              </div>
            `)}else{if(H.uniqueCount===0)continue;const st=S.has(H.sectionId),ct=H.directGroup?lt(H.directGroup.members,k):[],it=H.children.map(vt=>{const ut=lt(vt.group.members,k);if(ut.length===0)return"";const te=S.has(vt.group.id);return`
                  <div class="st-pw-folder-section st-pw-subfolder-section" data-section-id="${_(vt.group.id)}">
                    <div class="st-pw-folder-header">
                      <div class="st-pw-folder-title-wrap st-pw-picker-folder-toggle" data-section-id="${_(vt.group.id)}">
                        <i class="fa-solid fa-chevron-${te?"right":"down"} st-pw-folder-arrow"></i>
                        <i class="fa-solid fa-folder-tree st-pw-folder-icon"></i>
                        <span class="st-pw-folder-name">${P(vt.childName)}</span>
                        <span class="st-pw-folder-count">${ut.length}</span>
                      </div>
                    </div>
                    ${te?"":`<div class="st-pw-folder-body">${ut.map(V).join("")}</div>`}
                  </div>
                `}).filter(Boolean).join("");x.push(`
              <div class="st-pw-folder-section st-pw-parent-folder-section" data-section-id="${_(H.sectionId)}">
                <div class="st-pw-folder-header st-pw-parent-folder-header">
                  <div class="st-pw-folder-title-wrap st-pw-picker-folder-toggle" data-section-id="${_(H.sectionId)}">
                    <i class="fa-solid fa-chevron-${st?"right":"down"} st-pw-folder-arrow"></i>
                    <i class="fa-solid fa-folder${st?"":"-open"} st-pw-folder-icon"></i>
                    <span class="st-pw-folder-name">${P(H.parentName)}</span>
                    <span class="st-pw-folder-count">${H.uniqueCount}</span>
                    <span class="st-pw-tiny-tag">${H.children.length}子组</span>
                  </div>
                </div>
                ${st?"":`
                      ${ct.length?`<div class="st-pw-folder-body">${ct.map(V).join("")}</div>`:""}
                      <div class="st-pw-subfolders-wrap">${it}</div>
                    `}
              </div>
            `)}const B=new Set(w.flatMap(H=>H.members.map(st=>st.avatarId))),K=lt(L.filter(H=>!B.has(H.avatarId)&&!p.has(H.avatarId)),k);if(K.length>0){const H=S.has("picker_ungrouped");x.push(`
            <div class="st-pw-folder-section" data-section-id="picker_ungrouped">
              <div class="st-pw-folder-header">
                <div class="st-pw-folder-title-wrap st-pw-picker-folder-toggle" data-section-id="picker_ungrouped">
                  <i class="fa-solid fa-chevron-${H?"right":"down"} st-pw-folder-arrow"></i>
                  <span class="st-pw-folder-name st-pw-muted">其他未分组</span>
                  <span class="st-pw-folder-count">${K.length}</span>
                </div>
              </div>
              ${H?"":`<div class="st-pw-folder-body">${K.map(V).join("")}</div>`}
            </div>
          `)}G=x.length?x.join(""):'<div class="st-pw-empty-state">暂无人设</div>'}else{const x=lt(L.filter(B=>bt(B,M)),k);G=x.length?`<div class="st-pw-flat-list-body">${x.map(V).join("")}</div>`:'<div class="st-pw-empty-state">无匹配人设</div>'}if(t.innerHTML=`
      <div class="st-pw-picker-wrap ${l?"is-compact-embed":""}">
        ${l?"":`
              <div class="st-pw-picker-header">
                <div class="st-pw-picker-title-group">
                  ${s?.avatarUrl?`<img class="st-pw-picker-char-avatar" src="${_(s.avatarUrl)}" alt="" onerror="this.style.display='none'" />`:'<i class="fa-solid fa-masks-theater st-pw-picker-icon"></i>'}
                  <div class="st-pw-picker-titles">
                    <div class="st-pw-picker-main-title">${P(e)}</div>
                    <div class="st-pw-picker-sub-title">
                      ${a?`${P(a)} · `:""}当前使用：<strong>${P(d?.name||"无")}</strong>
                    </div>
                  </div>
                </div>
              </div>
            `}

        <div class="st-pw-picker-toolbar">
          <input type="text" class="text_pole st-pw-picker-search st-pw-themed-search" placeholder="搜索 User、分组、标签、世界书…" value="${_(C)}" autocomplete="off" />
          <select class="text_pole st-pw-sort-select st-pw-picker-sort" title="排序方式">
            <option value="default" ${k==="default"?"selected":""}>排序：默认</option>
            <option value="recent" ${k==="recent"?"selected":""}>排序：最近使用</option>
            <option value="duration" ${k==="duration"?"selected":""}>排序：聊天时长</option>
            <option value="chats" ${k==="chats"?"selected":""}>排序：聊天档数</option>
            <option value="fav" ${k==="fav"?"selected":""}>排序：收藏优先</option>
            <option value="name" ${k==="name"?"selected":""}>排序：名称 A-Z</option>
          </select>
          <div class="st-pw-view-seg" role="group" aria-label="视图切换">
            <button type="button" class="st-pw-view-seg-btn ${q==="standard"?"active":""}" data-view-mode="standard" title="标准双行视图"><i class="fa-solid fa-bars"></i></button>
            <button type="button" class="st-pw-view-seg-btn ${q==="compact"?"active":""}" data-view-mode="compact" title="紧凑单行视图"><i class="fa-solid fa-grip-lines"></i></button>
            <button type="button" class="st-pw-view-seg-btn ${q==="grid"?"active":""}" data-view-mode="grid" title="头像宫格视图"><i class="fa-solid fa-border-all"></i></button>
          </div>
        </div>

        <div class="st-pw-group-tabs st-pw-picker-tabs">
          ${p.size>0?`
                <button type="button" class="st-pw-filter-pill ${$==="char_bound"?"active":""}" data-picker-tab="char_bound">
                  <i class="fa-solid fa-star"></i> 当前角色绑定 (${p.size})
                </button>
              `:""}
          <button type="button" class="st-pw-filter-pill ${$==="all"?"active":""}" data-picker-tab="all">
            全部 (${L.length})
          </button>
          ${z>0?`<button type="button" class="st-pw-filter-pill ${$==="chatted"?"active":""}" data-picker-tab="chatted">已聊过 (${z})</button>`:""}
          ${U>0?`<button type="button" class="st-pw-filter-pill ${$==="fav"?"active":""}" data-picker-tab="fav">收藏 (${U})</button>`:""}
          ${j.length<=3&&w.length<=4?j.map(x=>x.kind==="parent"?`
                        <button type="button" class="st-pw-filter-pill ${$===x.sectionId?"active":""}" data-picker-tab="${_(x.sectionId)}">
                          <i class="fa-solid fa-folder-open"></i> ${P(x.parentName)} (${x.uniqueCount})
                        </button>
                      `:`
                        <button type="button" class="st-pw-filter-pill ${$===x.group.id?"active":""}" data-picker-tab="${_(x.group.id)}">
                          ${P(x.group.name)} (${x.group.members.length})
                        </button>
                      `).join(""):`
                <select class="text_pole st-pw-char-filter-select st-pw-picker-group-select ${$.startsWith("group:")||$.startsWith("gparent:")?"is-active-select":""}">
                  <option value="all">按分组筛选 (${w.length})…</option>
                  ${j.map(x=>{if(x.kind==="leaf")return`<option value="${_(x.group.id)}" ${$===x.group.id?"selected":""}>📁 ${P(x.group.name)} (${x.group.members.length})</option>`;const B=`<option value="${_(x.sectionId)}" ${$===x.sectionId?"selected":""}>📁 ${P(x.parentName)} · 全部 (${x.uniqueCount})</option>`,K=x.children.map(H=>`<option value="${_(H.group.id)}" ${$===H.group.id?"selected":""}>　├ 📂 ${P(H.childName)} (${H.group.members.length})</option>`).join("");return B+K}).join("")}
                </select>
              `}
        </div>

        <div class="st-pw-persona-list st-pw-picker-list is-view-${_(q)}">
          ${G}
        </div>

        <div class="st-pw-picker-footer">
          <div class="st-pw-picker-footer-left">
            ${h?`
                  <label class="st-pw-picker-bind-chk" title="勾选后，若从「全部」或其他分组选用了尚未绑定此角色的 User，会自动将其加入「${_(h)}」的角色组">
                    <input type="checkbox" class="st-pw-picker-auto-bind" ${v?"checked":""} />
                    <span>顺便绑到「${P(h)}」</span>
                  </label>
                `:""}
          </div>
          ${l?"":`
                <div class="st-pw-picker-footer-btns">
                  ${c&&p.size>0?'<button type="button" class="menu_button st-pw-mini-btn st-pw-picker-remove-all-btn">清空此卡绑定</button>':""}
                  <button type="button" class="menu_button st-pw-mini-btn st-pw-picker-open-wardrobe-btn">
                    <i class="fa-solid fa-id-card-clip"></i> 打开人设管理
                  </button>
                  <button type="button" class="menu_button st-pw-mini-btn st-pw-primary-btn st-pw-picker-keep-btn">
                    保持当前 (${P(d?.name||"不切换")})
                  </button>
                </div>
              `}
        </div>
      </div>
    `,Dt(t),J){const x=t.querySelector(".st-pw-picker-search");x&&(x.focus({preventScroll:!0}),typeof O=="number"&&x.setSelectionRange(O,O))}const ft=t.querySelector(".st-pw-picker-list");ft&&R>0&&(ft.scrollTop=R);const pt=t.querySelector(".st-pw-picker-search");pt?.addEventListener("keydown",x=>{x.key==="Enter"&&(x.preventDefault(),x.stopPropagation())});let et=!1;pt?.addEventListener("compositionstart",()=>{et=!0}),pt?.addEventListener("compositionend",x=>{et=!1,C=x.target.value,E()}),pt?.addEventListener("input",x=>{C=x.target.value,!(et||x.isComposing)&&E()}),t.querySelector(".st-pw-picker-sort")?.addEventListener("change",x=>{A.sortBy=x.target.value||"default",x.target.blur?.(),D(),F(),E()}),t.querySelectorAll(".st-pw-view-seg-btn[data-view-mode]").forEach(x=>{x.addEventListener("click",B=>{B.stopPropagation(),A.viewMode=x.getAttribute("data-view-mode")||"standard",D(),F(),E()})}),t.querySelectorAll("[data-picker-tab]").forEach(x=>{x.addEventListener("click",B=>{B.stopPropagation(),$=x.getAttribute("data-picker-tab")||"all",E()})}),t.querySelector(".st-pw-picker-group-select")?.addEventListener("change",x=>{$=x.target.value||"all",x.target.blur?.(),E()}),t.querySelectorAll(".st-pw-picker-folder-toggle").forEach(x=>{x.addEventListener("click",B=>{B.stopPropagation();const K=x.getAttribute("data-section-id");K&&(S.has(K)?S.delete(K):S.add(K),E())})}),t.querySelector(".st-pw-picker-auto-bind")?.addEventListener("change",x=>{v=!!x.target.checked}),t.querySelectorAll(".st-pw-fav-btn").forEach(x=>{x.addEventListener("click",B=>{B.stopPropagation();const K=x.getAttribute("data-avatar-id");if(!K)return;const H=nt(K);H.favorite=!H.favorite,D(),F(),E()})}),t.querySelectorAll(".st-pw-picker-unlink-one").forEach(x=>{x.addEventListener("click",async B=>{B.stopPropagation();const K=x.getAttribute("data-avatar-id");!K||!h||(await Jt(K,h),E())})}),t.querySelectorAll(".st-pw-picker-preset-pill").forEach(x=>{x.addEventListener("click",async B=>{B.stopPropagation();const K=x.getAttribute("data-avatar-id"),H=x.getAttribute("data-preset-id")||"";K&&await m?.({avatarId:K,presetId:H,autoBind:v})})}),t.querySelectorAll(".st-pw-picker-card").forEach(x=>{x.addEventListener("click",async B=>{if(B.target.closest(".st-pw-fav-btn")||B.target.closest(".st-pw-picker-unlink-one")||B.target.closest(".st-pw-picker-preset-pill"))return;B.stopPropagation();const K=x.getAttribute("data-avatar-id");K&&await m?.({avatarId:K,presetId:"",autoBind:v})})}),t.querySelector(".st-pw-picker-keep-btn")?.addEventListener("click",x=>{x.stopPropagation(),u?.()}),t.querySelector(".st-pw-picker-remove-all-btn")?.addEventListener("click",x=>{x.stopPropagation(),b?.()}),t.querySelector(".st-pw-picker-open-wardrobe-btn")?.addEventListener("click",x=>{x.stopPropagation(),g?.()})}E()}async function he({avatarId:t,presetId:e="",autoBind:a=!1,charName:s="",lockToChatIfEnabled:r=!0}={}){if(t){if(await yt(),a&&s&&await Tt(t,s,{skipRefresh:!0}),await pe(t,{allowChatAutoLock:r}),e){const n=at().find(i=>i.avatarId===t);n&&await Ce(n,e)}if(r)try{const n=X();typeof o.hostPersonasModule?.lockPersona=="function"?await o.hostPersonasModule.lockPersona("chat"):typeof o.hostPersonasModule?.setPersonaLockState=="function"?await o.hostPersonasModule.setPersonaLockState(!0,"chat"):n.chatMetadata&&typeof n.chatMetadata=="object"&&(n.chatMetadata.persona=t,n.saveMetadataDebounced?.()),n.chatMetadata&&typeof n.chatMetadata=="object"&&!n.chatMetadata.persona&&(n.chatMetadata.persona=t,n.saveMetadataDebounced?.())}catch{}F(),W()}}function we(t){let e=null,a,s=!1;try{e=X().powerUserSettings||globalThis.power_user,e&&e.default_persona&&(a=e.default_persona,s=!0,e.default_persona=null)}catch{}const r=()=>{s&&e&&!e.default_persona&&(e.default_persona=a)};try{const i=(X()?.Popup||o.hostPopupModule?.Popup)?.util?.popups?.find(l=>l?.dlg===t);if(i&&typeof i.complete=="function"){Promise.resolve(i.complete(null)).finally(()=>{setTimeout(r,35)});return}}catch{}const n=t.querySelector(".popup-button-ok");if(n)n.click();else try{t.close?.()}catch{}setTimeout(r,35)}function Hs(t){if(!(t instanceof HTMLElement)||t.dataset.stPwTaken==="1"||!Y().takeoverChatPersonaSelector)return;const e=t.querySelector(".popup-content"),a=e?.querySelector(".persona-list.avatars_inline");if(!e||!a)return;t.dataset.stPwTaken="1";const s=new Map,r=new Set;if(a.querySelectorAll('.avatar[data-type="persona"][data-pid]').forEach(u=>{const b=String(u.getAttribute("data-pid")||"").trim();b&&(s.set(b,u),u.classList.contains("is_active")&&r.add(b))}),o.pendingNewChatPersonaChoice&&o.pendingNewChatPersonaChoice.confirmed&&o.pendingNewChatPersonaChoice.suppressPopupUntil>Date.now()){const u=o.pendingNewChatPersonaChoice;u.consumedByPopup=!0,o.pendingNewChatPersonaChoice=null,t.style.display="none",t.style.opacity="0",t.style.pointerEvents="none",setTimeout(async()=>{u.autoBind&&u.charName&&await Tt(u.avatarId,u.charName,{skipRefresh:!0});const b=s.get(u.avatarId);b?(b.click(),setTimeout(async()=>{if(nt(u.avatarId).lastUsedAt=Date.now(),u.presetId&&!u.appliedFallback){const g=at().find(A=>A.avatarId===u.avatarId);g&&await Ce(g,u.presetId)}D(),W()},50)):(we(t),u.appliedFallback||setTimeout(async()=>{await he({avatarId:u.avatarId,presetId:u.presetId,autoBind:!1,charName:u.charName,lockToChatIfEnabled:!0})},40))},0);return}const n=At(),i=t.querySelector('.popup-controls .popup-button-custom[data-result="2"]'),l=e.querySelector("h3")?.textContent?.trim()||"";t.classList.add("st-pw-chat-picker-dialog"),Array.from(e.children).forEach(u=>{u instanceof HTMLElement&&(u.style.display="none")});const c=document.createElement("div");c.className="st-pw-chat-picker-host",c.addEventListener("mousedown",u=>u.stopPropagation()),c.addEventListener("touchstart",u=>u.stopPropagation(),{passive:!0}),e.appendChild(c);const m=n?.name?`为「${n.name}」选择聊天 User`:l||"选择聊天 User 人设";ra(c,{title:m,subtitle:s.size>0?`已关联 ${s.size} 套人设，也可切到全部分组任选`:"",currentChar:n,connectedIds:[...s.keys()],highlightedIds:r,hasRemoveAllBtn:!!i,onSelect:async({avatarId:u,presetId:b,autoBind:g})=>{g&&n?.name&&await Tt(u,n.name,{skipRefresh:!0});const A=s.get(u);A?(A.click(),setTimeout(async()=>{try{if(nt(u).lastUsedAt=Date.now(),b){const h=at().find(C=>C.avatarId===u);h&&await Ce(h,b)}D(),W()}catch{}},60)):(we(t),setTimeout(async()=>{await he({avatarId:u,presetId:b,autoBind:!1,charName:n?.name||"",lockToChatIfEnabled:!0})},40))},onKeepCurrent:()=>{we(t)},onRemoveAll:async()=>{if(n?.name){const u=n.name.toLowerCase();for(const b of at())b.meta.boundCharacters.some(g=>g.toLowerCase()===u)&&(b.meta.boundCharacters=b.meta.boundCharacters.filter(g=>g.toLowerCase()!==u));D(),F()}i?i.click():we(t),setTimeout(()=>W(),50)},onOpenWardrobe:()=>{we(t),setTimeout(()=>Yt(),40)}})}function zs(t){if(!(t instanceof HTMLElement)||t.dataset.stPwNewChatEnhanced==="1"||!Y().takeoverChatPersonaSelector)return;const e=t.querySelector("#del_chat_checkbox"),a=t.querySelector(".popup-content");if(!e||!a)return;t.dataset.stPwNewChatEnhanced="1",o.pendingNewChatPersonaChoice=null;const s=At();let r=!1,n="",i="",l=!1;const c=document.createElement("div");c.className="st-pw-newchat-inline-box",c.addEventListener("mousedown",u=>u.stopPropagation()),c.addEventListener("touchstart",u=>u.stopPropagation(),{passive:!0}),a.appendChild(c),t.querySelector(".popup-button-ok")?.addEventListener("click",()=>{n&&(o.pendingNewChatPersonaChoice={avatarId:n,presetId:i,autoBind:l,charName:s?.name||"",confirmed:!0,consumedByPopup:!1,appliedFallback:!1,suppressPopupUntil:Date.now()+5e3})},!0),t.querySelector(".popup-button-cancel")?.addEventListener("click",()=>{o.pendingNewChatPersonaChoice=null}),t.addEventListener("cancel",()=>{o.pendingNewChatPersonaChoice=null});function m(){const u=at(),b=u.find(C=>C.isActive)||u[0]||null,g=n&&u.find(C=>C.avatarId===n)||b,A=i&&g?(g.meta?.presets||[]).find(C=>C.id===i):null,h=s?.name?u.filter(C=>C.meta.boundCharacters.some(v=>v.toLowerCase()===s.name.toLowerCase())).length:0;if(t.classList.toggle("st-pw-newchat-expanded-dialog",r),c.innerHTML=`
      <div class="st-pw-newchat-bar ${n?"has-explicit-choice":""}">
        <div class="st-pw-newchat-cur">
          ${g?`<img class="st-pw-newchat-avatar b-loaded loaded" src="${_(g.avatarUrl)}" data-avatar-id="${_(g.avatarId)}" data-fallback-src="${_(Ot(g.avatarId))}" alt="" />`:""}
          <div class="st-pw-newchat-info">
            <div class="st-pw-newchat-label">
              ${n?"已选新档 User：":"新聊天 User："}<strong>${P(g?.name||"默认")}</strong>
              ${A?`<span class="st-pw-tiny-tag">⚡ ${P(A.name)}</span>`:""}
            </div>
            <div class="st-pw-newchat-sub">
              ${!n&&h>=2?`该角色绑有 ${h} 套人设（点确定后将弹出人设选择，也可在此提前选定）`:g?.lorebook?`主世界书：${P(g.lorebook)}`:"可点右侧按分组切换新档人设"}
            </div>
          </div>
        </div>
        <button type="button" class="menu_button st-pw-mini-btn st-pw-newchat-toggle-btn">
          <i class="fa-solid fa-id-card-clip"></i> ${r?"收起列表 ▴":"按分组选人设 ▾"}
        </button>
      </div>
      ${r?'<div class="st-pw-newchat-picker-mount"></div>':""}
    `,Dt(c),c.querySelector(".st-pw-newchat-toggle-btn")?.addEventListener("click",C=>{C.stopPropagation(),r=!r,m()}),r){const C=c.querySelector(".st-pw-newchat-picker-mount");ra(C,{currentChar:s,selectedAvatarId:n||b?.avatarId||"",compactEmbed:!0,onSelect:async({avatarId:v,presetId:S,autoBind:y})=>{n=v,i=S||"",l=!!y,r=!1,m()}})}}m()}function Gs(t,e=[]){let a=document.querySelector("#st_pw_chat_picker_modal");a||(a=document.createElement("div"),a.id="st_pw_chat_picker_modal",a.className="st-pw-modal-backdrop",document.body.appendChild(a)),aa(a),Ht(a),a.classList.remove("st-pw-hidden"),a.innerHTML=`
    <div class="st-pw-wb-dialog st-pw-standalone-picker-dialog" role="dialog" aria-modal="true">
      <div class="st-pw-chat-picker-host"></div>
    </div>
  `;const s=a.querySelector(".st-pw-chat-picker-host");ra(s,{title:t?.name?`为「${t.name}」选择本次聊天 User`:"选择聊天 User 人设",subtitle:e.length>0?`检测到 ${e.length} 套关联人设`:"",currentChar:t,connectedIds:e.map(r=>r.avatarId),onSelect:async({avatarId:r,presetId:n,autoBind:i})=>{a.classList.add("st-pw-hidden"),await he({avatarId:r,presetId:n,autoBind:i,charName:t?.name||"",lockToChatIfEnabled:!0})},onKeepCurrent:()=>{a.classList.add("st-pw-hidden")},onOpenWardrobe:()=>{a.classList.add("st-pw-hidden"),Yt()}})}function Qa(t){t instanceof HTMLElement&&t.matches?.("dialog.popup")&&(t.querySelector(".persona-list.avatars_inline")?Hs(t):t.querySelector("#del_chat_checkbox")&&zs(t))}function Vs(){if(o.popupObserver||typeof MutationObserver!="function"||!document.body)return;try{document.querySelectorAll("dialog.popup").forEach(e=>Qa(e))}catch{}const t=new MutationObserver(e=>{for(const a of e)for(const s of a.addedNodes||[])s instanceof HTMLElement&&Qa(s)});try{t.observe(document.body,{childList:!0}),o.popupObserver=t,o.disposers.push(()=>{t.disconnect(),o.popupObserver=null})}catch{}}function Qs(){Bt(),W();const t=Y();if(o.pendingNewChatPersonaChoice&&o.pendingNewChatPersonaChoice.confirmed&&o.pendingNewChatPersonaChoice.suppressPopupUntil>Date.now()){const e=o.pendingNewChatPersonaChoice;setTimeout(async()=>{e.consumedByPopup||e.appliedFallback||(e.appliedFallback=!0,await he({avatarId:e.avatarId,presetId:e.presetId,autoBind:e.autoBind,charName:e.charName,lockToChatIfEnabled:!0}))},320);return}try{const e=At();if(!e?.name)return;const a=at().filter(s=>s.meta.boundCharacters.some(r=>r.toLowerCase()===e.name.toLowerCase()));if(typeof o.hostPersonasModule?.setCharacterDedicatedPersonaEntries=="function"&&a.length>=1){const s=X();if(a.length>=2&&e.avatar){const l=(s.characters||[]).find(c=>c?.avatar===e.avatar);l&&ce(l).length>0&&o.hostPersonasModule.setCharacterDedicatedPersonaEntries(e.avatar,[],{restoreRemovedToGlobal:!0}).catch(()=>{})}const r=(Array.isArray(s.chat)?s.chat:[]).some(l=>l?.is_user),n=!!s.chatMetadata?.persona,i=`${e.avatar||e.name}::${s.chatId||""}`;if(!r&&!n&&o.lastLukerPromptedChatKey!==i){if(a.length>=2&&t.takeoverChatPersonaSelector){o.lastLukerPromptedChatKey=i,setTimeout(()=>{document.querySelector("dialog.st-pw-chat-picker-dialog[open]")||Gs(e,a)},90);return}if(a.length===1&&t.autoSwitchOnCharacterChat){o.lastLukerPromptedChatKey=i,setTimeout(()=>{he({avatarId:a[0].avatarId,charName:e.name,lockToChatIfEnabled:!0})},90);return}}}if(!t.autoSwitchOnCharacterChat)return;if(a.length>0&&!a.some(s=>s.isActive)){const s=a.map(r=>r.name).join(" / ");globalThis.toastr?.info?.(`当前角色「${e.name}」组内有 ${a.length} 套人设：${s}`)}}catch{}}function Ks(){try{const t=X(),{SlashCommandParser:e,SlashCommand:a,SlashCommandArgument:s,ARGUMENT_TYPE:r}=t;if(!e?.addCommandObject||!a?.fromProps||e.commands?.pwardrobe)return;e.addCommandObject(a.fromProps({name:"pwardrobe",aliases:["userwardrobe"],callback:async(n,i)=>{const l=String(i??"").trim();if(!l)return Yt(),"";const c=at().find(m=>m.name.toLowerCase()===l.toLowerCase()||m.avatarId.toLowerCase()===l.toLowerCase());return c?(await pe(c.avatarId),c.name):(Yt(),"")},unnamedArgumentList:s?.fromProps?[s.fromProps({description:"User 名字（留空打开管理面板）",typeList:r?.STRING?[r.STRING]:["string"],isRequired:!1})]:[],helpString:"<div>打开 User 人设管理，或直接按名字切换当前 User。</div>"}))}catch(t){console.warn(`[${tt}] 注册斜杠命令跳过:`,t)}}async function Ka(t){const e=String(t||"").trim();if(!e)return;const a=[`User Avatars/${encodeURIComponent(e)}`];try{const s=X();typeof s.getThumbnailUrl=="function"&&!o.personaThumbnailUnsupported&&a.push(s.getThumbnailUrl("persona",e))}catch{}await Promise.all(a.map(s=>fetch(s,{cache:"reload"}).catch(()=>{})))}function Xs(){const t="__TAURITAVERN_HANDLE_BACK__";if(globalThis[t]?._stPwWrapped||!Me()&&typeof globalThis[t]!="function")return;const e=typeof globalThis[t]=="function"?globalThis[t]:null,a=()=>ha()?e?!!e():!1:Na()?!0:e?!!e():!1;a._stPwWrapped=!0,a._stPwPrev=e,globalThis[t]=a,o.disposers.push(()=>{globalThis[t]===a&&(e?globalThis[t]=e:delete globalThis[t])})}async function Xa(){try{const t=X(),e=typeof t.getRequestHeaders=="function"?t.getRequestHeaders():{},a=await fetch("/api/extensions/discover",{method:"GET",headers:e});if(!a.ok)return{found:!1,isGlobal:!1};const s=await a.json();if(!Array.isArray(s))return{found:!1,isGlobal:!1};const r=s.find(n=>n?.name===ua||String(n?.name||"").endsWith(`/${tt}`));return{found:!!r,isGlobal:r?.type==="global"}}catch{return{found:!1,isGlobal:!1}}}async function Js({manual:t=!1}={}){if(o.isCheckingUpdate||o.isUpdatingExtension)return!1;if(!t){if(!Y().autoCheckUpdate)return!1;try{globalThis.sessionStorage?.getItem(ae)==="1"&&(o.updateAvailable=!0,F(),W());const s=Number(globalThis.sessionStorage?.getItem(qe)||0);if(s>0&&Date.now()-s<ps)return o.updateAvailable}catch{}}o.isCheckingUpdate=!0,t&&(F(),W());const e=typeof AbortController<"u"?new AbortController:null,a=e?setTimeout(()=>e.abort(),12e3):null;try{const s=await Xa();o.updateScopeGlobal=s.isGlobal;const r=X(),n=typeof r.getRequestHeaders=="function"?r.getRequestHeaders():{"Content-Type":"application/json"},i=await fetch("/api/extensions/version",{method:"POST",headers:n,body:JSON.stringify({extensionName:tt,global:s.isGlobal}),...e?{signal:e.signal}:{}});if(!i.ok)return t&&globalThis.toastr?.warning?.("无法连接更新检查接口，请确认酒馆网络通畅或在扩展管理中查看"),!1;const l=await i.json();try{globalThis.sessionStorage?.setItem(qe,String(Date.now()))}catch{}if(!l?.remoteUrl){o.updateAvailable=!1;try{globalThis.sessionStorage?.removeItem(ae)}catch{}return t&&globalThis.toastr?.info?.("当前为本地文件夹拷贝安装（未绑定 Git 仓库），如需在线一键更新建议通过仓库链接安装"),!1}if(l.isUpToDate===!1){o.updateAvailable=!0,t&&(o.updateDismissedThisSession=!1);try{globalThis.sessionStorage?.setItem(ae,"1")}catch{}return(t||!o.hasShownAutoUpdateToast)&&(o.hasShownAutoUpdateToast=!0,globalThis.toastr?.info?.("检测到新版本可更新！打开人设栏点顶部「一键更新」即可直接升级。","User 人设管理 · 发现新版本 ✨",{timeOut:8500,onclick:()=>{Yt()}})),!0}o.updateAvailable=!1;try{globalThis.sessionStorage?.removeItem(ae)}catch{}if(t){const c=l.currentCommitHash?` · ${String(l.currentCommitHash).slice(0,7)}`:"";globalThis.toastr?.success?.(`当前已是最新版本 (v${ds}${c})`)}return!1}catch{return t&&globalThis.toastr?.warning?.("检查更新超时，请稍后再试或前往扩展管理手动更新"),!1}finally{a&&clearTimeout(a),o.isCheckingUpdate=!1,F(),W()}}async function Ys(){if(o.isUpdatingExtension)return!1;o.isUpdatingExtension=!0,F(),W();try{const t=await Xa(),e=X(),a=typeof e.getRequestHeaders=="function"?e.getRequestHeaders():{"Content-Type":"application/json"},s=await fetch("/api/extensions/update",{method:"POST",headers:a,body:JSON.stringify({extensionName:tt,global:t.isGlobal})});if(!s.ok){const r=await s.text().catch(()=>"");return globalThis.toastr?.error?.(`自动更新未完成：${r||s.statusText}（可前往酒馆扩展管理中手动更新）`),!1}o.updateAvailable=!1,o.updateDismissedThisSession=!1;try{globalThis.sessionStorage?.removeItem(ae),globalThis.sessionStorage?.setItem(qe,String(Date.now()))}catch{}return await Promise.all(["index.js","style.css","manifest.json"].map(r=>fetch(`/scripts/extensions/${ua}/${r}`,{cache:"reload"}).catch(()=>{}))),o.isUpdatingExtension=!1,F(),W(),await St("更新已完成 ✨","User 人设管理已拉取最新版本并刷新缓存！现在立即重新加载页面使新功能生效吗？")?(D(),location.reload()):globalThis.toastr?.success?.("更新已完成，下次刷新页面后生效"),!0}catch(t){return globalThis.toastr?.error?.(`更新失败：${t?.message||t}`),!1}finally{o.isUpdatingExtension&&(o.isUpdatingExtension=!1,F(),W())}}async function Ja(){if(o.initialized)return;o.initialized=!0,fa(),await ba(),await yt(),await gt(),Y(),ie(),le(),Ks(),Ss(),Vs(),Bt(),W(),ne(450),o.updateCheckTimerId&&clearTimeout(o.updateCheckTimerId),o.updateCheckTimerId=setTimeout(()=>{o.updateCheckTimerId=null},3200);const t=i=>{if(o.lastUserInteractionAt=Date.now(),i.key==="Escape"){if(ha())return;Na()&&i.stopPropagation()}};document.addEventListener("keydown",t),o.disposers.push(()=>document.removeEventListener("keydown",t));const e=()=>{o.lastUserInteractionAt=Date.now()};document.addEventListener("mousedown",e,{passive:!0}),document.addEventListener("touchstart",e,{passive:!0}),o.disposers.push(()=>{document.removeEventListener("mousedown",e),document.removeEventListener("touchstart",e)});const a=setInterval(()=>{try{if(document.hidden||Date.now()-o.lastUserInteractionAt>12e4)return;const i=X(),l=dt();if(!l)return;let c="",m="";if(i.groupId){const g=(Array.isArray(i.groups)?i.groups:[]).find(A=>String(A?.id)===String(i.groupId));if(!g)return;c=String(g.avatar_url||`group:${g.id}`).trim(),m=String(g.chat_id||i.chatId||(typeof i.getCurrentChatId=="function"?i.getCurrentChatId():"")||"active_group_chat").replace(/\.jsonl$/i,"").trim()}else{const g=i.characterId;if(g==null||Number(g)<0)return;const A=i.characters?.[g];if(!A?.avatar)return;c=String(A.avatar).trim(),m=String(A.chat||i.chatId||(typeof i.getCurrentChatId=="function"?i.getCurrentChatId():"")||"active_chat").replace(/\.jsonl$/i,"").trim()}if(!c||!m)return;const u=nt(l),b=`${c}::${m}`;u.usageStats.chats[b]?(u.usageStats.chats[b].durationMs=(Number(u.usageStats.chats[b].durationMs)||0)+15e3,u.usageStats.chats[b].lastActive=Date.now()):u.usageStats.extraLiveMs=(Number(u.usageStats.extraLiveMs)||0)+15e3,o.lastUsageDirty=!0}catch{}},15e3);o.disposers.push(()=>clearInterval(a));const s=()=>{document.hidden&&o.lastUsageDirty&&(o.lastUsageDirty=!1,D())};document.addEventListener("visibilitychange",s),o.disposers.push(()=>document.removeEventListener("visibilitychange",s));const r=i=>{const l=i.target;if(!(l instanceof HTMLInputElement)||l.id!=="avatar_upload_file"||!l.files||l.files.length===0)return;const c=document.querySelector("#avatar_upload_overwrite")?.value?.trim()||dt();for(const m of[700,2e3,4200])setTimeout(async()=>{const u=Date.now();c&&(o.avatarCacheBust.set(c,u),await Ka(c));const b=dt();b&&(o.avatarCacheBust.set(b,u),b!==c&&await Ka(b)),await gt(),F(),W()},m)};document.addEventListener("change",r,!0),o.disposers.push(()=>document.removeEventListener("change",r,!0));const n=document.querySelector("#persona-management-button > .drawer-toggle");if(n){const i=l=>{l?.target&&document.querySelector("#PersonaManagement")?.contains(l.target)||setTimeout(()=>{It(),ne(120)},30)};n.addEventListener("click",i),o.disposers.push(()=>n.removeEventListener("click",i))}try{const i=X(),{eventSource:l}=i,c=i.eventTypes||i.event_types;if(l&&c){const m=(g,A)=>{g&&(l.on(g,A),o.disposers.push(()=>l.removeListener?.(g,A)))},u=async()=>{await ba(),await yt(),Xs(),await gt(),ie(),le(),F(),Bt(),W(),ne(350)},b=()=>{o.lastUserInteractionAt=Date.now(),o.lastUsageDirty&&(o.lastUsageDirty=!1,D()),Bt(),W()};m(c.APP_READY,u),m(c.SETTINGS_LOADED_AFTER,u),m(c.EXTENSION_SETTINGS_LOADED,u),m(c.CHAT_LOADED,()=>{Bt(),W(),ne(300)}),m(c.CHAT_CHANGED,()=>{o.lastUsageDirty&&(o.lastUsageDirty=!1,D()),Qs(),ne(300)}),m(c.MESSAGE_SENT,b),m(c.MESSAGE_RECEIVED,b),m(c.GENERATION_ENDED,b),m(c.SETTINGS_UPDATED,W),m(c.WORLDINFO_UPDATED,()=>{o.worldbookCache.clear(),W()}),m(c.PERSONA_CHANGED,()=>{Bt(),W()}),m(c.PERSONA_CREATED,async()=>{await gt(),F(),W()}),m(c.PERSONA_UPDATED,()=>{F(),W()}),m(c.PERSONA_RENAMED,()=>{F(),W()}),m(c.PERSONA_DELETED,async()=>{await gt(),F(),W()})}}catch(i){console.warn(`[${tt}] 事件订阅警告:`,i)}}async function Zs(){await Ja()}async function tr(){for(o.updateCheckTimerId&&(clearTimeout(o.updateCheckTimerId),o.updateCheckTimerId=null),o.harvestTimerId&&(clearTimeout(o.harvestTimerId),o.harvestTimerId=null),o.autoStatsScanTimerId&&(clearTimeout(o.autoStatsScanTimerId),o.autoStatsScanTimerId=null),o.avatarCacheSaveTimer&&(clearTimeout(o.avatarCacheSaveTimer),o.avatarCacheSaveTimer=null);o.disposers.length;){const t=o.disposers.pop();try{t?.()}catch{}}Zt(),bs(),document.querySelector("#PersonaManagement")?.classList.remove("st-pw-harvesting-drawer"),_e(document.querySelector("#PersonaManagement .persona_management_left_column")),document.querySelector("#st_pw_inline_left_panel")?.remove(),document.querySelector("#st_pw_group_member_modal")?.remove(),document.querySelector("#st_pw_chat_picker_modal")?.remove(),document.querySelector("#stm_pw_wardrobe_modal")?.remove(),document.querySelector("#st_pw_wb_inspector_modal")?.remove(),document.querySelector("#st_pw_preview_modal")?.remove(),document.querySelector("#st_pw_native_persona_helper")?.remove(),document.querySelector("#st_pw_topbar_btn")?.remove(),document.querySelector("#st_pw_wand_btn")?.remove(),document.querySelector("#st_persona_wardrobe_settings")?.remove(),document.querySelector("#st_pw_share_pack_file_input")?.remove(),o.worldbookCache.clear(),o.initialized=!1}async function er(){o.worldbookCache.clear()}async function oa({backgroundHooks:t=!1}={}){o.initialized||(t?await Ja():(fa(),await yt(),await gt(),Y(),ie()))}async function ar(t,e={}){if(await oa({backgroundHooks:!1}),!t.isConnected)return;o.inlineOptions=e;const{initialAvatarId:a}=e;o.wardrobeDetailPage=!!a,a&&(o.savedModalDetailScrollTop=0,o.multiSelectMode=!1,o.multiSelectedIds.clear(),o.wardrobeDraft=null),o.wardrobeReorderParent=null,o.wardrobeListScrollers=[],o.wardrobeExpandedBlocks=new Set;const s=at(),r=dt();a?o.selectedAvatarId=a:(!o.selectedAvatarId||!s.some(i=>i.avatarId===o.selectedAvatarId))&&(o.selectedAvatarId=r||s[0]?.avatarId||null);let n=document.querySelector("#stm_pw_wardrobe_modal");n||(n=document.createElement("div"),n.id="stm_pw_wardrobe_modal"),n.className="st-pw-modal-backdrop stm-embedded-wardrobe",n.parentElement!==t&&(t.innerHTML="",t.appendChild(n)),Ht(n),Dt(n),n.classList.remove("st-pw-hidden"),F(),Et({force:!0})}function sr(){o.editorResizeObserver?.disconnect(),o.editorResizeObserver=null,o.inlineOptions=null,o.wardrobeListScrollers=[],o.wardrobeDraft=null;const t=document.querySelector("#stm_pw_wardrobe_modal");t&&t.classList.contains("stm-embedded-wardrobe")&&(t.wardrobePopoverCleanup?.(),t.wardrobeCharacterPickerCleanup?.(),t.classList.add("st-pw-hidden"),t.remove())}async function rr(t=null){await oa({backgroundHooks:!1}),o.inlineOptions=null;const e=document.querySelector("#stm_pw_wardrobe_modal");e&&e.classList.contains("stm-embedded-wardrobe")&&(e.classList.remove("stm-embedded-wardrobe"),document.body.appendChild(e)),Le(t)}async function or(t,e,a,s){typeof globalThis.PersonaWardrobe_interceptGeneration=="function"&&await globalThis.PersonaWardrobe_interceptGeneration(t,e,a,s)}export{Ye as clonePersonaVariant,oa as ensureBundledWardrobeInitialized,Ze as exportPersonaSharePack,Pa as importPersonaSharePackData,ar as mountInlineWardrobe,Zs as onActivate,er as onClean,tr as onDisable,rr as openStandaloneWardrobeModal,or as runBundledWardrobeInterceptor,sr as unmountInlineWardrobe};
