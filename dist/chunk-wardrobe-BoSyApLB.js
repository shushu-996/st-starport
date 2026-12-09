import{bs as sa,bt as Ga,bu as Va,bv as Ya,bw as Ja,bx as Qa,by as Za,t as ge,bz as Ka}from"./chunk-index-CTE0G15h.js";function ra(t,e=[]){const a=new Set(t);return[...e.filter(s=>a.delete(s)),...a]}function Xa(t,e,a,s,r=""){if(e===a)return t;const o=d=>d.split("/")[0];if(r){const d=t.filter(b=>b!==r&&o(b)===r);if(!d.includes(e)||!d.includes(a))return t;const m=d.filter(b=>b!==e);m.splice(m.indexOf(a)+Number(s),0,e);let u=0;return t.map(b=>b!==r&&o(b)===r?m[u++]:b)}const i=new Map;for(const d of t){const m=o(d);i.has(m)||i.set(m,[]),i.get(m).push(d)}if(!i.has(e)||!i.has(a))return t;const c=[...i.keys()].filter(d=>d!==e);return c.splice(c.indexOf(a)+Number(s),0,e),c.flatMap(d=>i.get(d))}const Le=12*1024**2,na=64*1024**2,ts=["image/png","image/jpeg","image/webp","image/gif"];function oa(t){const e=(a,s=0)=>a.every((r,o)=>t[s+o]===r);if(e([137,80,78,71,13,10,26,10]))return"image/png";if(e([255,216,255]))return"image/jpeg";if(e([71,73,70,56])&&(t[4]===55||t[4]===57)&&t[5]===97)return"image/gif";if(e([82,73,70,70])&&e([87,69,66,80],8))return"image/webp"}const ia=t=>({name:typeof t.name=="string"&&t.name?t.name.slice(0,300):"头像",...t.original===!0?{original:!0}:{},...typeof t.sourceHash=="string"?{sourceHash:t.sourceHash.slice(0,512)}:{}}),la=t=>({enabled:t.enabled===!0,interval:Va(typeof t.interval=="number"?t.interval:1),mode:t.mode==="random"?"random":"ordered"});function es(t=fetch){const e=[],a=new Map;let s=0;return{assets:e,async add(r){if(!r.images.length)return;const o=[];for(const i of r.images){const c=sa(i.path);if(!c)throw new Error("轮换池中有无法读取的图片地址");let d=a.get(c);if(d===void 0){const m=await t(c,{mode:"same-origin",redirect:"error"});if(!m.ok)throw new Error(`读不到轮换图片「${i.name}」`);const u=await m.blob();if(u.size>Le)throw new Error(`轮换图片「${i.name}」超过 12 MB`);const b=new Uint8Array(await u.arrayBuffer()),g=oa(b);if(!g)throw new Error(`轮换图片「${i.name}」不是支持的图片格式`);if(s+=Math.ceil(b.length/3)*4,s>na)throw new Error("轮换图片打包后超过 64 MB，请分批导出");d=e.push(`data:${g};base64,${Ga(b)}`)-1,a.set(c,d)}o.push({asset:d,...ia({...i})})}return{...la(r),images:o}}}}function as(t){if(typeof t!="string"||t.length>Le*4/3+80)return;const e=t.indexOf(","),a=ts.find(r=>t.slice(0,e)===`data:${r};base64`);if(!a)return;const s=t.slice(e+1);if(!(!s||s.length%4!==0||/[^A-Za-z0-9+/=]/.test(s)))try{const r=atob(s);if(r.length>Le)return;const o=Uint8Array.from(r,i=>i.charCodeAt(0));return oa(o)!==a?void 0:new File([o],"头像",{type:a})}catch{return}}function ss(t,e){const a=new Map;let s=0;async function r(o){const i=Array.isArray(t)?t[o]:null;if(typeof i!="string"||s+i.length>na)return;s+=i.length;const c=as(i);if(c)try{return sa((await e(c)).path)}catch{return}}return async o=>{if(!o||typeof o!="object")return{skipped:0};const i=o;if(!Array.isArray(i.images))return{skipped:0};const c=[];for(const m of i.images){if(!m||typeof m!="object"||!Number.isSafeInteger(m.asset)||m.asset<0)continue;a.has(m.asset)||a.set(m.asset,r(m.asset));const u=await a.get(m.asset);u&&c.push({path:u,...ia(m)})}const d=i.images.length-c.length;return c.length?{rotation:{...la(i),images:c},skipped:d}:{skipped:d}}}const X="st-persona-wardrobe",ca="third-party/st-persona-wardrobe",rs="1.8.0",ns=900*1e3,Te="st_pw_last_update_check_ts",ee="st_pw_update_available_cache",os=new Set(["现代都市","西幻奇幻","赛博科幻","古风仙侠","无限流/规则","古风","现代","西幻","科幻","无限流"]),da=Object.freeze({enabled:!0,enhanceNativePersonaPanel:!0,takeoverChatPersonaSelector:!0,showTopbarButton:!1,showWandButton:!0,autoSwitchOnCharacterChat:!0,autoGroupSameName:!1,excludedAutoSameNames:[],autoCheckUpdate:!0,scanDepth:5,sortBy:"default",viewMode:"standard",collapsedSections:[],collapsedRightBlocks:[],groups:[],profiles:{},avatarUrlCache:{}}),xe=6,n={initialized:!1,disposers:[],activeFilter:"all",collapsedSections:new Set,hydratedCollapsedFromSettings:!1,expandedBoundCharsForAvatar:new Set,popupObserver:null,pendingNewChatPersonaChoice:null,lastLukerPromptedChatKey:"",batchAssignTarget:null,searchQuery:"",selectedAvatarId:null,multiSelectMode:!1,multiSelectedIds:new Set,lastMultiClickedAvatarId:"",expandedTraitIdx:null,showStatsDetail:!1,isScanningHistory:!1,scanProgressText:"",wardrobeScanProgress:null,hasCompletedAutoStatsScan:!1,autoStatsScanTimerId:null,cachedHostCharacters:[],lastUserInteractionAt:Date.now(),useRawNativeLeftList:!1,diskAvatarSet:null,diskAvatarFetched:!1,personaThumbnailUnsupported:!1,avatarCacheBust:new Map,resolvedExternalAvatars:new Map,whitePlaceholderIds:new Set,isHarvestingAvatars:!1,hasCompletedFullHarvestThisSession:!1,harvestTimerId:null,avatarCacheSaveTimer:null,_probeCanvas:null,lastLeftRenderedHtml:"",lastRightRenderedHtml:"",lastModalRenderedHtml:"",inlineOptions:null,savedInlineListScrollTop:0,desktopSidebarWidth:0,editorResizeObserver:null,savedModalListScrollTop:0,savedModalDetailScrollTop:0,lastUsageDirty:!1,lastExcludedOrphanCount:0,lastMergedDuplicateCount:0,worldbookCache:new Map,lastPromptInjectedSummary:[],minimizedReturnPill:null,updateAvailable:!1,updateDismissedThisSession:!1,updateScopeGlobal:!1,isCheckingUpdate:!1,isUpdatingExtension:!1,updateCheckTimerId:null,hasShownAutoUpdateToast:!1,hostPersonasModule:null,hostWorldInfoModule:null,hostPopupModule:null};function qe(){return!!(globalThis.__TAURITAVERN__||globalThis.__TAURITAVERN_MAIN_READY__||globalThis.__TAURI_RUNNING__||globalThis.__TAURI__)}async function pa(){const t=globalThis.__TAURITAVERN__?.ready??globalThis.__TAURITAVERN_MAIN_READY__;if(t&&typeof t.then=="function")try{await Promise.race([t,new Promise(e=>setTimeout(e,8e3))])}catch(e){console.warn(`[${X}] 等待 TauriTavern 就绪返回告警:`,e)}}function O(){n.lastLeftRenderedHtml="",n.lastRightRenderedHtml="",n.lastModalRenderedHtml=""}async function wt(){try{const t=Q(),e=typeof t.getRequestHeaders=="function"?{...t.getRequestHeaders({omitContentType:!0})}:{};delete e["Content-Type"],delete e["content-type"];const a=await fetch("/api/avatars/get",{method:"POST",headers:e});if(a.ok){const s=await a.json();if(Array.isArray(s))return n.diskAvatarSet=new Set(s.map(r=>String(r||"").trim()).filter(Boolean)),n.diskAvatarFetched=!0,n.diskAvatarSet}}catch(t){console.warn(`[${X}] 读取 /api/avatars/get 跳过:`,t)}return n.diskAvatarSet}function Q(){const t=globalThis.SillyTavern?.getContext?.();if(!t)throw new Error(`[${X}] SillyTavern.getContext() 不可用`);return t}async function vt(){if(!n.hostPersonasModule)try{n.hostPersonasModule=await import("/scripts/personas.js")}catch{try{n.hostPersonasModule=await import("/scripts/personas.js")}catch{}}if(!n.hostWorldInfoModule)try{n.hostWorldInfoModule=await import("/scripts/world-info.js")}catch{try{n.hostWorldInfoModule=await import("/scripts/world-info.js")}catch{}}if(!n.hostPopupModule)try{n.hostPopupModule=await import("/scripts/popup.js")}catch{try{n.hostPopupModule=await import("/scripts/popup.js")}catch{}}}function x(t){const e=globalThis.SillyTavern?.libs?.DOMPurify;return e?.sanitize?e.sanitize(String(t??"")):String(t??"").replaceAll("&","&amp;").replaceAll("<","&lt;").replaceAll(">","&gt;").replaceAll('"',"&quot;").replaceAll("'","&#39;")}function k(t){return String(t??"").replaceAll("&","&amp;").replaceAll('"',"&quot;").replaceAll("'","&#39;").replaceAll("<","&lt;").replaceAll(">","&gt;")}function ua(){if(document.querySelector("dialog[open]:not([closing])"))return!0;const t=document.querySelector("#dialogue_popup");return!!(t&&Ia(t))}async function ae(t,e="",{subtitle:a="",placeholder:s=""}={}){const r=k(t||""),o=a?k(a):null,i=String(e??"");try{const c=Q(),d=c.Popup||n.hostPopupModule?.Popup;if(typeof d?.show?.input=="function"){const b=await d.show.input(r,o,i,{placeholder:s,rows:1});return b==null?null:String(b)}const m=c.callGenericPopup||n.hostPopupModule?.callGenericPopup,u=c.POPUP_TYPE?.INPUT??n.hostPopupModule?.POPUP_TYPE?.INPUT??2;if(typeof m=="function"){const b=o?`<h3>${r}</h3><div>${o}</div>`:r,g=await m(b,u,i,{placeholder:s,rows:1});return g===!1||g===null||g===void 0?null:String(g)}}catch(c){console.warn(`[${X}] Popup.show.input 降级:`,c)}return!qe()&&typeof window.prompt=="function"?window.prompt(a?`${t}
${a}`:t,i):null}async function St(t,e=""){const a=k(t||""),s=e?k(e):null;try{const r=Q(),o=r.Popup||n.hostPopupModule?.Popup;if(typeof o?.show?.confirm=="function")return!!await o.show.confirm(a,s);const i=r.callGenericPopup||n.hostPopupModule?.callGenericPopup,c=r.POPUP_TYPE?.CONFIRM??n.hostPopupModule?.POPUP_TYPE?.CONFIRM??1;if(typeof i=="function"){const d=s?`<h3>${a}</h3><div>${s}</div>`:a;return!!await i(d,c)}}catch(r){console.warn(`[${X}] Popup.show.confirm 降级:`,r)}return!qe()&&typeof window.confirm=="function"?window.confirm(e?`${t}
${e}`:t):!1}function Z(){const t=Q();t.extensionSettings[X]||(t.extensionSettings[X]=structuredClone(da));const e=t.extensionSettings[X];for(const[a,s]of Object.entries(da))(!Object.hasOwn(e,a)||e[a]===void 0)&&(e[a]=structuredClone(s));if(Array.isArray(e.groups)||(e.groups=[]),Array.isArray(e.excludedAutoSameNames)||(e.excludedAutoSameNames=[]),e.autoGroupSameName=!!e.autoGroupSameName,Array.isArray(e.collapsedSections)||(e.collapsedSections=[]),Array.isArray(e.collapsedRightBlocks)||(e.collapsedRightBlocks=[]),["default","recent","duration","chats","fav","name"].includes(e.sortBy)||(e.sortBy="default"),["standard","compact","grid"].includes(e.viewMode)||(e.viewMode="standard"),n.hydratedCollapsedFromSettings||(n.collapsedSections=new Set(e.collapsedSections.map(a=>String(a||"").trim()).filter(Boolean)),n.hydratedCollapsedFromSettings=!0),(!e.profiles||typeof e.profiles!="object")&&(e.profiles={}),!e.avatarUrlCache||typeof e.avatarUrlCache!="object")e.avatarUrlCache={};else for(const[a,s]of Object.entries(e.avatarUrlCache))ut(s)&&delete e.avatarUrlCache[a];if(!e._cleanedLegacyPresetGroups){const a=new Set(Object.values(e.profiles).flatMap(s=>Array.isArray(s?.groups)?s.groups:[s?.group]).map(s=>String(s||"").trim()).filter(Boolean));e.groups=e.groups.filter(s=>!os.has(s)||a.has(s)),e._cleanedLegacyPresetGroups=!0}return e._migratedHideRedundantTopbar||(e.showTopbarButton=!1,e._migratedHideRedundantTopbar=!0),e._defaultCollapsedOtherCharsArchive||(e.collapsedSections.includes("other_chars_archive")||e.collapsedSections.push("other_chars_archive"),n.collapsedSections.add("other_chars_archive"),e._defaultCollapsedOtherCharsArchive=!0),e}function j(){try{Q().saveSettingsDebounced?.()}catch(t){console.warn(`[${X}] saveSettingsDebounced 失败:`,t)}}const is=["--st-pw-base-tint","--st-pw-chat-tint","--st-pw-text","--st-pw-em","--st-pw-accent","--st-pw-dialog-bg","--st-pw-card-bg","--st-pw-card-inner-bg","--st-pw-header-bg","--st-pw-parent-header-bg","--st-pw-subfolder-bg","--st-pw-input-bg","--st-pw-pill-bg","--st-pw-pill-active-bg","--st-pw-btn-bg","--st-pw-hover-bg","--st-pw-selected-bg","--st-pw-badge-bg","--st-pw-border","--st-pw-border-subtle","--st-pw-border-strong","--st-pw-shadow"];function ma(t){const e=String(t||"").trim();if(!e||e==="transparent"||e==="none")return null;const a=e.match(/^rgba?\(\s*([\d.]+)\s*[, ]\s*([\d.]+)\s*[, ]\s*([\d.]+)(?:\s*[,/]\s*([\d.]+%?))?\s*\)$/i);if(a){const r=Math.max(0,Math.min(255,Math.round(Number(a[1])||0))),o=Math.max(0,Math.min(255,Math.round(Number(a[2])||0))),i=Math.max(0,Math.min(255,Math.round(Number(a[3])||0)));let c=1;if(a[4]!==void 0){const d=String(a[4]).trim();c=d.endsWith("%")?parseFloat(d)/100:parseFloat(d),Number.isNaN(c)&&(c=1)}return{r,g:o,b:i,a:Math.max(0,Math.min(1,c))}}const s=e.match(/^#([0-9a-f]{3,8})$/i);if(s){const r=s[1];if(r.length===3||r.length===4){const o=parseInt(r[0]+r[0],16),i=parseInt(r[1]+r[1],16),c=parseInt(r[2]+r[2],16),d=r.length===4?parseInt(r[3]+r[3],16)/255:1;return{r:o,g:i,b:c,a:d}}if(r.length===6||r.length===8){const o=parseInt(r.slice(0,2),16),i=parseInt(r.slice(2,4),16),c=parseInt(r.slice(4,6),16),d=r.length===8?parseInt(r.slice(6,8),16)/255:1;return{r:o,g:i,b:c,a:d}}}return null}function se(t){if(!t)return .15;const e=a=>{const s=a/255;return s<=.03928?s/12.92:Math.pow((s+.055)/1.055,2.4)};return .2126*e(t.r)+.7152*e(t.g)+.0722*e(t.b)}function V(t,e,a=.5,s=1){const r=Math.max(0,Math.min(1,a)),o=1-r,i=Math.round(t.r*r+e.r*o),c=Math.round(t.g*r+e.g*o),d=Math.round(t.b*r+e.b*o);return s>=.999?`rgb(${i}, ${c}, ${d})`:`rgba(${i}, ${c}, ${d}, ${Number(s.toFixed(3))})`}function ve(){try{let t=function(h,$,E){const q=`${$}|${Object.values(E).join("|")}`;if(q!==p){p=q,h.getAttribute("data-st-pw-theme")!==$&&h.setAttribute("data-st-pw-theme",$);for(const[M,D]of Object.entries(E))h.style.getPropertyValue(M)!==D&&h.style.setProperty(M,D)}};const e=document.documentElement;if(!e)return;const a=getComputedStyle(e),s=document.body?getComputedStyle(document.body):a,r=document.querySelector("#PersonaManagement")||document.querySelector(".drawer-content")||document.body,o=r?getComputedStyle(r):s;let i=null;try{i=Q()?.powerUserSettings||globalThis.power_user||null}catch{i=globalThis.power_user||null}const c=(...h)=>{for(const $ of h){const E=ma($);if(E&&E.a>.04)return E}return null},d=c(a.getPropertyValue("--SmartThemeBlurTintColor"),i?.blur_tint_color,o?.backgroundColor,a.getPropertyValue("--SmartThemeChatTintColor"),i?.chat_tint_color,s?.backgroundColor)||{r:28,g:30,b:38,a:.95},m=c(a.getPropertyValue("--SmartThemeChatTintColor"),i?.chat_tint_color,d)||d,u=c(a.getPropertyValue("--SmartThemeBodyColor"),i?.main_text_color,o?.color,s?.color)||{r:230,g:233,b:240,a:1},b=c(a.getPropertyValue("--SmartThemeEmColor"),i?.italics_text_color,u)||u,g=c(a.getPropertyValue("--SmartThemeQuoteColor"),i?.quote_text_color,a.getPropertyValue("--SmartThemeUnderlinedColor"),i?.underlined_text_color,a.getPropertyValue("--SmartThemeEmColor"),i?.italics_text_color)||{r:96,g:165,b:250,a:1},S=se(d),f=se(m),C=se(u),y=S>.48||f>.52||C<.36,A=document.querySelector("#PersonaManagement select.text_pole:not(.st-pw-sort-select)")||document.querySelector("#persona_connections_filter")||document.querySelector("select.text_pole"),v=A?ma(getComputedStyle(A).backgroundColor):null,w={r:255,g:255,b:255},_={r:30,g:41,b:59},l=g;let p="";if(y){const h=S>.42?d:{r:236,g:240,b:246},$=f>.45?m:h,E=se(l)>.85?{r:Math.max(55,Math.min(165,h.r-75)),g:Math.max(70,Math.min(175,h.g-65)),b:Math.max(95,Math.min(195,h.b-45))}:l,q=v&&v.a>.15&&se(v)>.55?V(v,w,.7,.94):V(w,$,.88,.94);t(e,"light",{"--st-pw-base-tint":V(h,w,.78,.96),"--st-pw-chat-tint":V($,w,.82,.95),"--st-pw-text":V(u,_,.85,1),"--st-pw-em":V(b,E,.7,1),"--st-pw-accent":V(E,_,.88,1),"--st-pw-dialog-bg":V(h,w,.65,.97),"--st-pw-card-bg":V(w,h,.72,.86),"--st-pw-card-inner-bg":V(w,$,.82,.88),"--st-pw-header-bg":V(w,E,.84,.88),"--st-pw-parent-header-bg":V(w,E,.77,.92),"--st-pw-subfolder-bg":V(w,h,.8,.88),"--st-pw-input-bg":q,"--st-pw-pill-bg":V(w,E,.89,.88),"--st-pw-pill-active-bg":V(w,E,.73,.96),"--st-pw-btn-bg":V(w,h,.78,.9),"--st-pw-hover-bg":V(w,E,.82,.92),"--st-pw-selected-bg":V(w,E,.76,.95),"--st-pw-badge-bg":V(w,E,.83,.85),"--st-pw-border":V(E,u,.62,.25),"--st-pw-border-subtle":V(E,u,.55,.16),"--st-pw-border-strong":V(E,u,.75,.52),"--st-pw-shadow":"0 10px 30px rgba(15, 23, 42, 0.14)"})}else t(e,"dark",{"--st-pw-base-tint":V(d,l,.92,.96),"--st-pw-chat-tint":V(m,l,.92,.94),"--st-pw-text":V(u,w,.92,1),"--st-pw-em":V(b,l,.78,1),"--st-pw-accent":V(l,w,.9,1),"--st-pw-dialog-bg":V(d,l,.91,.97),"--st-pw-card-bg":V(m,l,.88,.72),"--st-pw-card-inner-bg":V(d,l,.92,.58),"--st-pw-header-bg":V(d,l,.82,.82),"--st-pw-parent-header-bg":V(d,l,.75,.88),"--st-pw-subfolder-bg":V(m,l,.9,.68),"--st-pw-input-bg":V(d,l,.92,.78),"--st-pw-pill-bg":V(m,l,.86,.76),"--st-pw-pill-active-bg":V(d,l,.68,.9),"--st-pw-btn-bg":V(m,l,.86,.78),"--st-pw-hover-bg":V(d,l,.76,.84),"--st-pw-selected-bg":V(d,l,.72,.88),"--st-pw-badge-bg":V(d,l,.74,.65),"--st-pw-border":V(l,w,.65,.24),"--st-pw-border-subtle":V(l,w,.55,.15),"--st-pw-border-strong":V(l,w,.8,.56),"--st-pw-shadow":"0 12px 38px rgba(0, 0, 0, 0.58)"})}catch(t){console.warn(`[${X}] 同步宿主主题配色跳过:`,t)}}function ls(){try{lastAppliedPaletteSig="";const t=document.documentElement;if(!t)return;t.removeAttribute("data-st-pw-theme");for(const e of is)t.style.removeProperty(e)}catch{}}function ba(){ve();let t=0;const e=()=>{t||(t=window.setTimeout(()=>{t=0,ve()},180))},a=new MutationObserver(e);document.documentElement&&a.observe(document.documentElement,{attributes:!0,attributeFilter:["class","data-theme"]}),document.body&&a.observe(document.body,{attributes:!0,attributeFilter:["class"]}),n.disposers.push(()=>{t&&clearTimeout(t),a.disconnect()})}function Lt(t){const e=String(t??"").trim();if(!e)return"";const a=e.split("/").map(s=>s.trim()).filter(Boolean);return a.length===0?"":a.length===1?a[0]:`${a[0]}/${a.slice(1).join("·")}`}function rt(t){const e=Lt(t),a=e.indexOf("/");return a>0&&a<e.length-1?{fullName:e,parent:e.slice(0,a),child:e.slice(a+1),isSubgroup:!0}:{fullName:e,parent:e,child:"",isSubgroup:!1}}function zt(t){const e=new Map;for(const r of t){const o=rt(r.name);o.isSubgroup&&e.set(o.parent,(e.get(o.parent)||0)+1)}const a=[],s=new Map;for(const r of t){const o=rt(r.name),i=(e.get(o.parent)||0)>0;if(!o.isSubgroup&&!i){a.push({kind:"leaf",key:r.name,sectionId:r.id,group:r,uniqueCount:r.members.length});continue}let c=s.get(o.parent);c||(c={kind:"parent",key:o.parent,parentName:o.parent,sectionId:`gparent:${o.parent}`,directGroup:null,children:[],uniqueMemberIds:new Set,uniqueCount:0},s.set(o.parent,c),a.push(c));for(const d of r.members)c.uniqueMemberIds.add(d.avatarId);c.uniqueCount=c.uniqueMemberIds.size,o.isSubgroup?c.children.push({childName:o.child,group:r}):c.directGroup=r}return a}function cs(t){const e=[],a=new Set,s=r=>{const o=rt(r);!o.parent||a.has(o.parent)||(a.add(o.parent),e.push(o.parent))};for(const r of t?.groups||[])s(r);for(const r of Object.values(t?.profiles||{}))for(const o of nt(r))s(o);return e}function Pe(t){if(!(t instanceof Map)||t.size===0)return!1;const e=Z(),a=o=>t.has(o)?t.get(o):o,s=[],r=new Set;for(const o of e.groups||[]){const i=Lt(a(o));i&&!r.has(i)&&(r.add(i),s.push(i))}for(const o of t.values()){const i=Lt(o);i&&!r.has(i)&&(r.add(i),s.push(i))}e.groups=s;for(const o of Object.values(e.profiles||{})){if(!o||typeof o!="object")continue;const i=nt(o);i.some(c=>t.has(c))&&Wt(o,i.map(a))}if(n.activeFilter.startsWith("group:")){const o=n.activeFilter.slice(6);if(t.has(o)){const i=Lt(t.get(o)),c=rt(o),d=rt(i);!c.isSubgroup&&d.isSubgroup?n.activeFilter=`gparent:${d.parent}`:i&&(n.activeFilter=`group:${i}`)}}for(const o of t.values()){const i=rt(o);i.isSubgroup&&n.collapsedSections.delete(`gparent:${i.parent}`),i.fullName&&n.collapsedSections.delete(`group:${i.fullName}`)}return!0}function ha(t,e=""){const a=[],s=new Set,r=o=>{const i=Lt(o);!i||s.has(i)||(s.add(i),a.push(i))};if(Array.isArray(t))for(const o of t)r(o);else typeof e=="string"&&e.trim()&&r(e);return a}function nt(t){return!t||typeof t!="object"?[]:ha(t.groups,t.group)}function Wt(t,e){if(!t||typeof t!="object")return[];const a=ha(Array.isArray(e)?e:[e]);return t.groups=a,t.group=a[0]||"",a}function Me(t,e){const a=String(e??"").trim();return a?nt(t).includes(a):!1}function Gt(t,e){const a=String(e??"").trim();if(!a||!t)return nt(t);const s=nt(t);return s.includes(a)||s.push(a),Wt(t,s)}function re(t,e){const a=String(e??"").trim();if(!a||!t)return nt(t);const s=nt(t).filter(r=>r!==a);return Wt(t,s)}function wa(t,{excludeGroup:e="",maxVisible:a=1}={}){const s=nt(t),r=e?s.filter(d=>d!==e):s;if(r.length===0)return"";const o=r.slice(0,a),i=r.length-o.length,c=e?"也在:":"";return o.map(d=>`<span class="st-pw-tiny-tag" title="所属分组：${k(s.join(" / "))}">${c}${x(d)}</span>`).join("")+(i>0?`<span class="st-pw-tiny-tag" title="所属分组：${k(s.join(" / "))}">+${i}组</span>`:"")}function ot(t){const e=Z();e.profiles[t]||(e.profiles[t]={favorite:!1,group:"",groups:[],tags:[],boundCharacters:[],note:"",extraWorldbooks:[],traits:[],presets:[],activePresetId:"",lastUsedAt:0,usageStats:{chats:{},extraLiveMs:0}});const a=e.profiles[t];return typeof a.favorite!="boolean"&&(a.favorite=!1),typeof a.group!="string"&&(a.group=""),Wt(a,Array.isArray(a.groups)?a.groups:a.group?[a.group]:[]),Array.isArray(a.tags)||(a.tags=[]),Array.isArray(a.boundCharacters)||(a.boundCharacters=[]),typeof a.note!="string"&&(a.note=""),Array.isArray(a.extraWorldbooks)||(a.extraWorldbooks=[]),Array.isArray(a.traits)||(a.traits=[]),Array.isArray(a.presets)||(a.presets=[]),typeof a.activePresetId!="string"&&(a.activePresetId=""),typeof a.lastUsedAt!="number"&&(a.lastUsedAt=0),(!a.usageStats||typeof a.usageStats!="object")&&(a.usageStats={chats:{},extraLiveMs:0}),(!a.usageStats.chats||typeof a.usageStats.chats!="object")&&(a.usageStats.chats={}),typeof a.usageStats.extraLiveMs!="number"&&(a.usageStats.extraLiveMs=0),a}function Ne(t){const e=Math.max(0,Number(t)||0);return e<=0?"0分":e<6e4?"<1分":e<36e5?`${Math.round(e/6e4)}分`:`${(e/36e5).toFixed(1).replace(/\.0$/,"")}h`}function Ue(t){const e=Math.max(0,Number(t)||0);if(e<=0)return"0 分";if(e<6e4)return`${Math.max(1,Math.round(e/1e3))} 秒`;const a=Math.floor(e/6e4);if(a<60){const o=Math.round(e%6e4/1e3);return o>0?`${a} 分 ${o} 秒`:`${a} 分钟`}const s=Math.floor(a/60),r=a%60;return r>0?`${s} 小时 ${r} 分`:`${s} 小时`}function kt(t){const e=ot(t),a=Object.values(e.usageStats?.chats||{}).filter(u=>u&&typeof u=="object"&&u.charName),s=new Map;let r=0,o=0,i=0,c=Math.max(0,Number(e.usageStats?.extraLiveMs)||0),d=0;for(const u of a){r++;const b=Math.max(0,Number(u.userMsgs)||0),g=Math.max(0,Number(u.aiMsgs)||0),S=Math.max(0,Number(u.durationMs)||0),f=Math.max(0,Number(u.lastChatAt)||0);o+=b,i+=g,c+=S,f>d&&(d=f);const C=String(u.charName).trim().toLowerCase();s.has(C)||s.set(C,{charName:u.charName,charAvatar:u.charAvatar||"",chatCount:0,userMsgs:0,aiMsgs:0,durationMs:0,lastChatAt:0});const y=s.get(C);y.chatCount++,y.userMsgs+=b,y.aiMsgs+=g,y.durationMs+=S,f>y.lastChatAt&&(y.lastChatAt=f)}const m=[...s.values()].sort((u,b)=>b.durationMs-u.durationMs||b.chatCount-u.chatCount);return{charCount:m.length,chatCount:r,userMsgs:o,aiMsgs:i,totalMsgs:o+i,durationMs:c,lastChatAt:d,byCharacter:m}}function yt(){try{const t=Z();t.collapsedSections=[...n.collapsedSections],j()}catch{}}function jt(t){try{const e=Z();return Array.isArray(e.collapsedRightBlocks)&&e.collapsedRightBlocks.includes(t)}catch{return!1}}function ds(t){if(!t)return;const e=Z();Array.isArray(e.collapsedRightBlocks)||(e.collapsedRightBlocks=[]);const a=e.collapsedRightBlocks.indexOf(t);a!==-1?e.collapsedRightBlocks.splice(a,1):e.collapsedRightBlocks.push(t),j(),O()}function lt(t,e="default"){if(!Array.isArray(t)||t.length<=1||!e||e==="default")return t;const a=new Map,s=r=>(a.has(r.avatarId)||a.set(r.avatarId,kt(r.avatarId)),a.get(r.avatarId));return[...t].sort((r,o)=>{if(e==="fav"){const i=!!r.meta?.favorite,c=!!o.meta?.favorite;if(i!==c)return i?-1:1}else if(e==="recent"){const i=s(r),c=s(o),d=Math.max(Number(r.meta?.lastUsedAt)||0,i.lastChatAt||0,r.isActive?1:0),m=Math.max(Number(o.meta?.lastUsedAt)||0,c.lastChatAt||0,o.isActive?1:0);if(m!==d)return m-d}else if(e==="duration"){const i=s(r),c=s(o);if(c.durationMs!==i.durationMs)return c.durationMs-i.durationMs;if(c.chatCount!==i.chatCount)return c.chatCount-i.chatCount}else if(e==="chats"){const i=s(r),c=s(o);if(c.chatCount!==i.chatCount)return c.chatCount-i.chatCount;if(c.charCount!==i.charCount)return c.charCount-i.charCount;if(c.durationMs!==i.durationMs)return c.durationMs-i.durationMs}else if(e==="name")return String(r.name||"").localeCompare(String(o.name||""),"zh-CN",{numeric:!0,sensitivity:"base"});return 0})}function ye(t,e=!1){const a=[...new Set((t.groups||[]).map(r=>Lt(r)).filter(Boolean))];for(const r of Object.values(t.profiles||{}))for(const o of nt(r))o&&!a.includes(o)&&a.push(o);if(!e)return a;const{customGroups:s}=Yt(et());return ra([...new Set([...a,...s.map(r=>r.name)])],Array.isArray(t.wardrobeGroupOrder)?t.wardrobeGroupOrder:[])}function je(t,e){const a=new Set(ye(t));t.groups=e.filter(s=>a.has(s)),t.wardrobeGroupOrder=e,O(),j(),F()}function ps(t,e){const a=Lt(t);if(!a)return;const s=Z(),r=ye(s,!0),o=rt(a);if(o.isSubgroup){const i=[];for(let m=0;m<r.length;m++){const u=rt(r[m]);u.isSubgroup&&u.parent===o.parent&&i.push(m)}const c=i.findIndex(m=>r[m]===a);if(c===-1)return;const d=i.map(m=>r[m]);if(e==="top"&&c>0)d.splice(c,1),d.unshift(a);else if(e==="up"&&c>0)[d[c-1],d[c]]=[d[c],d[c-1]];else if(e==="down"&&c<d.length-1)[d[c+1],d[c]]=[d[c],d[c+1]];else return;i.forEach((m,u)=>{r[m]=d[u]}),je(s,r);return}fa(a,e)}function fa(t,e){const a=String(t||"").trim();if(!a)return;const s=Z(),r=ye(s,!0),o=[],i=new Map;for(const d of r){const m=rt(d).parent;let u=i.get(m);u||(u={key:m,items:[]},i.set(m,u),o.push(u)),u.items.push(d)}const c=o.findIndex(d=>d.key===a);if(c!==-1){if(e==="top"&&c>0){const[d]=o.splice(c,1);o.unshift(d)}else if(e==="up"&&c>0)[o[c-1],o[c]]=[o[c],o[c-1]];else if(e==="down"&&c<o.length-1)[o[c+1],o[c]]=[o[c],o[c+1]];else return;je(s,o.flatMap(d=>d.items))}}const ga=new Set(["","unused","system","assistant","{{user}}","<user>"]);function Re(t){if(t==null||t==="")return 0;if(typeof t=="number"&&Number.isFinite(t)&&t>0)return t<1e11?Math.round(t*1e3):t;const e=String(t).trim();if(!e)return 0;if(/^\d{10,13}$/.test(e)){const i=Number(e);if(Number.isFinite(i)&&i>0)return i<1e11?i*1e3:i}const a=Date.parse(e);if(Number.isFinite(a)&&a>0)return a;const s=e.replace(/(\d)(am|pm)\b/i,"$1 $2");if(s!==e){const i=Date.parse(s);if(Number.isFinite(i)&&i>0)return i}const r=e.match(/(\d{4})[-/](\d{1,2})[-/](\d{1,2})\s*@?\s*(\d{1,2})h\s*(\d{1,2})m(?:\s*(\d{1,2})s)?/i);if(r)return new Date(Number(r[1]),Number(r[2])-1,Number(r[3]),Number(r[4]),Number(r[5]),Number(r[6]||0)).getTime();const o=e.match(/(\d{4})年(\d{1,2})月(\d{1,2})日\s*(\d{1,2}):(\d{1,2})(?::(\d{1,2}))?/);return o?new Date(Number(o[1]),Number(o[2])-1,Number(o[3]),Number(o[4]),Number(o[5]),Number(o[6]||0)).getTime():0}function Oe(t){let e=String(t||"").trim();if(!e)return"";e=e.replace(/\\/g,"/");const a=e.lastIndexOf("/");a!==-1&&(e=e.slice(a+1));const s=e.indexOf("?");s!==-1&&(e=e.slice(0,s));const r=e.indexOf("#");return r!==-1&&(e=e.slice(0,r)),e.trim()}function us(t){if(!t||typeof t=="boolean")return"";const e=String(t).trim();if(!e)return"";const a=e.toLowerCase();if(a==="false"||a==="true"||a==="null"||a==="undefined"||a==="unused")return"";if(e.includes("?"))try{const o=new URL(e,globalThis.location?.origin&&globalThis.location.origin!=="null"?globalThis.location.origin:"http://127.0.0.1/"),i=o.searchParams.get("file")||o.searchParams.get("avatar")||"";if(i.trim())return Oe(i)}catch{}let s=e;try{s=decodeURIComponent(e)}catch{}const r=Oe(s);return!r||r.toLowerCase()==="thumbnail"?"":r}function ms(t,e,a,s){const r=us(t)||Oe(t);if(!r)return"";if(e.has(r))return r;const o=r.toLowerCase();if(a.has(o))return a.get(o);const i=o.replace(/\.(png|webp|jpg|jpeg|gif|avif)$/i,"");return i&&s.has(i)?s.get(i):""}function De({charName:t,charAvatar:e,chatId:a,headerObj:s,messages:r,allPersonas:o,fallbackAvatarId:i="",unattributedUserFallbackId:c=""}){if(!t||!a||!Array.isArray(r)||r.length===0)return!1;const d=new Map(o.map(U=>[U.avatarId,U])),m=new Map(o.map(U=>[U.avatarId.toLowerCase(),U.avatarId])),u=new Map;for(const U of o){const z=U.avatarId.toLowerCase().replace(/\.(png|webp|jpg|jpeg|gif|avif)$/i,"");z&&!u.has(z)&&u.set(z,U.avatarId)}const b=U=>ms(U,d,m,u),g=U=>{const z=String(U||"").trim().toLowerCase();if(!z||ga.has(z))return null;let tt=o.filter(P=>P.name.trim().toLowerCase()===z);return tt.length===0&&(tt=o.filter(P=>P.title&&P.title.trim().toLowerCase()===z)),tt.length===0?null:tt.length===1?tt[0].avatarId:(tt.find(P=>P.meta.boundCharacters.some(I=>I.toLowerCase()===t.toLowerCase()))||tt[0]).avatarId},S=b(i),f=b(c),C=s?.chat_metadata||{};let y="";const A=b(C?.luker_last_user_persona?.avatar),v=b(C?.persona||C?.user_avatar||C?.tainted_persona);A?y=A:v?y=v:C?.luker_last_user_persona?.name?y=g(C.luker_last_user_persona.name)||"":s?.user_name&&!ga.has(String(s.user_name).trim().toLowerCase())&&(y=g(s.user_name)||"");const w=[];let _=0,l=0,p=0,h=0;const $=new Map;for(const U of r){if(!U||typeof U!="object"||U.is_system)continue;const z=Re(U.send_date??U.timestamp??U.date);z>0&&(w.push(z),z>h&&(h=z));const tt=Re(U.gen_started??U.extra?.gen_started),P=Re(U.gen_finished??U.extra?.gen_finished);if(tt>0&&P>tt&&P-tt<6e5&&(_+=P-tt),U.is_user){l++;let I=b(U.force_avatar)||b(U.extra?.persona||U.persona);!I&&U.name&&(I=g(U.name)||""),I||(I=y||S),I||(String(U.name||"").trim().toLowerCase()==="user"&&d.has("user-default.png")?I="user-default.png":f&&(I=f)),I&&d.has(I)&&$.set(I,($.get(I)||0)+1)}else p++}if($.size===0){const U=y||S;U&&d.has(U)&&(l>0||p>0)&&$.set(U,l)}if($.size===0)return!1;w.sort((U,z)=>U-z);let E=0;if(w.length>=2){for(let U=1;U<w.length;U++){const z=w[U]-w[U-1];z>0&&(E+=z<=10*6e4?z:9e4)}E+=45e3}else(l>0||p>0)&&(E=l*6e4+p*2e4);const q=Math.max(E,_),M=Math.max(1,[...$.values()].reduce((U,z)=>U+z,0)),D=`${e||t}::${a}`;let W=!1;for(const[U,z]of $.entries()){const tt=$.size===1?1:Math.max(.1,z/M),P=ot(U),I=P.usageStats.chats[D],R=Math.round(q*tt),G=Math.round(p*tt),Y=Math.max(I?.durationMs||0,R),$t=h||I?.lastChatAt||Date.now();(!I||I.userMsgs!==z||I.aiMsgs!==G||Y-(I.durationMs||0)>=3e4||I.charName!==t)&&(W=!0),P.usageStats.chats[D]={charName:t,charAvatar:e||"",chatId:a,userMsgs:z,aiMsgs:G,durationMs:Y,lastChatAt:$t}}return W}function va(t){if(Array.isArray(t))return t;if(t&&typeof t=="object"){if(Array.isArray(t.messages))return t.messages;if(Array.isArray(t.chat))return t.chat}return[]}function Ft(){try{const t=Q(),e=Array.isArray(t.chat)?t.chat:[];if(e.length===0)return;let a="",s="",r="";if(t.groupId){const m=(Array.isArray(t.groups)?t.groups:[]).find(b=>String(b?.id)===String(t.groupId));if(!m)return;const u=String(m.name||m.id||"").trim();if(!u)return;a=`${u} (群聊)`,s=String(m.avatar_url||`group:${m.id}`).trim(),r=String(m.chat_id||t.chatId||(typeof t.getCurrentChatId=="function"?t.getCurrentChatId():"")||"").replace(/\.jsonl$/i,"").trim()}else{const m=Tt();if(!m?.name)return;const u=(Array.isArray(t.characters)?t.characters:[])[m.index];a=m.name,s=m.avatar,r=String(t.chatId||u?.chat||(typeof t.getCurrentChatId=="function"?t.getCurrentChatId():"")||"").replace(/\.jsonl$/i,"").trim()}if(!r)return;const o=et();if(o.length===0)return;const i=dt(),c=t.powerUserSettings||globalThis.power_user||{},d=i||c.default_persona||o[0]?.avatarId||"";De({charName:a,charAvatar:s,chatId:r,headerObj:{user_name:t.name1,chat_metadata:t.chatMetadata||globalThis.chat_metadata||{}},messages:e,allPersonas:o,fallbackAvatarId:i,unattributedUserFallbackId:d})&&(O(),j())}catch(t){console.warn(`[${X}] 记录当前聊天统计跳过:`,t)}}function We(t=document.querySelector("#stm_pw_wardrobe_modal")){const e=t?.querySelector(".st-pw-scan-status");if(!e)return;const a=n.wardrobeScanProgress;e.hidden=!a,e.querySelector("[data-pw-scan-label]").textContent=a?.name?`正在扫描统计 · ${a.name}`:"正在扫描统计",e.querySelector("[data-pw-scan-count]").textContent=a?.total?`${a.current} / ${a.total}`:"";const s=e.querySelector("progress");a?.total?(s.max=a.total,s.value=a.current):s.removeAttribute("value"),t.querySelector(".st-pw-home-scan-btn").disabled=n.isScanningHistory,t.querySelector(".st-pw-scan-indicator").hidden=!a}function Fe(t,e,a){n.wardrobeScanProgress={current:t,total:e,name:a},We()}async function ya({silent:t=!1}={}){if(!n.isScanningHistory){n.isScanningHistory=!0,t||(n.scanProgressText="准备扫描…",Fe(0,0,""),O(),F());try{await wt();const e=Q(),a=typeof e.getRequestHeaders=="function"?e.getRequestHeaders():{"Content-Type":"application/json"};let s=Array.isArray(e.characters)?e.characters:[];if(s.length>0)n.cachedHostCharacters=s;else try{const g=await fetch("/api/characters/all",{method:"POST",headers:a,body:JSON.stringify({})});if(g.ok){const S=await g.json();Array.isArray(S)&&S.length>0&&(s=S,n.cachedHostCharacters=S)}}catch{}const r=Array.isArray(e.groups)?e.groups:[],o=et(),i=e.powerUserSettings||globalThis.power_user||{},c=dt(),d=i.default_persona||c||(o.length===1?o[0].avatarId:"");let m=0,u=0;const b=s.length+r.length;for(let g=0;g<s.length;g++){const S=s[g],f=String(S?.name||"").trim(),C=String(S?.avatar||"").trim();if(!f||!C)continue;t||(n.scanProgressText=`扫描中 (${g+1}/${b})：${f}`,Fe(g+1,b,f),It({forceRight:!0}));let y=[];try{const _=await fetch("/api/characters/chats",{method:"POST",headers:a,body:JSON.stringify({avatar_url:C,ch_name:f,metadata:!0})});if(_.ok){const l=await _.json();y=Array.isArray(l)?l:Object.values(l||{})}}catch{}if(!Array.isArray(y)||y.length===0)continue;let A=!1;const v=o.filter(_=>_.meta.boundCharacters.some(l=>l.toLowerCase()===f.toLowerCase())),w=v.length===1?v[0].avatarId:"";for(const _ of y){const l=String(_?.file_name||_?.file_id||"").trim();if(!l)continue;const p=l.replace(/\.jsonl$/i,"");try{const h=await fetch("/api/chats/get",{method:"POST",headers:a,body:JSON.stringify({ch_name:f,file_name:p,avatar_url:C,allow_not_found:!0})});if(!h.ok)continue;const $=va(await h.json());if(!Array.isArray($)||$.length===0)continue;const E=$[0],q=E&&typeof E=="object"&&!Object.hasOwn(E,"mes")&&(Object.hasOwn(E,"user_name")||Object.hasOwn(E,"chat_metadata")),M=q?{...E,chat_metadata:{..._?.chat_metadata||{},...E.chat_metadata||{}}}:{chat_metadata:_?.chat_metadata||{}},D=q?$.slice(1):$;if(D.length===0)continue;De({charName:f,charAvatar:C,chatId:p,headerObj:M,messages:D,allPersonas:o,fallbackAvatarId:w,unattributedUserFallbackId:w||d})&&(u++,A=!0)}catch{}}A&&m++}for(let g=0;g<r.length;g++){const S=r[g],f=String(S?.name||S?.id||"").trim();if(!f)continue;const C=`${f} (群聊)`;t||Fe(s.length+g+1,b,C);const y=String(S?.avatar_url||`group:${S.id}`).trim(),A=new Set;if(S?.chat_id&&A.add(String(S.chat_id).replace(/\.jsonl$/i,"").trim()),Array.isArray(S?.chats))for(const l of S.chats){const p=String(l||"").replace(/\.jsonl$/i,"").trim();p&&A.add(p)}if(A.size===0)continue;const v=o.filter(l=>l.meta.boundCharacters.some(p=>p.toLowerCase()===f.toLowerCase())),w=v.length===1?v[0].avatarId:"";let _=!1;for(const l of A)try{const p=await fetch("/api/chats/group/get",{method:"POST",headers:a,body:JSON.stringify({id:l,allow_not_found:!0})});if(!p.ok)continue;const h=va(await p.json());if(!Array.isArray(h)||h.length===0)continue;const $=h[0],E=$&&typeof $=="object"&&!Object.hasOwn($,"mes")&&(Object.hasOwn($,"user_name")||Object.hasOwn($,"chat_metadata")),q=E?$:{chat_metadata:{}},M=E?h.slice(1):h;if(M.length===0)continue;De({charName:C,charAvatar:y,chatId:l,headerObj:q,messages:M,allPersonas:o,fallbackAvatarId:w,unattributedUserFallbackId:w||d})&&(u++,_=!0)}catch{}_&&m++}if(Ft(),s.length>0||r.length>0){const g=Z();g._autoScannedStatsVersion=2}j(),t||globalThis.toastr?.success?.(`历史统计回溯完成：共扫描识别 ${m} 个角色/群聊、${u} 个聊天档`)}catch(e){console.error(`[${X}] 历史聊天扫描异常:`,e),t||globalThis.toastr?.error?.(`扫描出错：${e.message}`)}finally{n.isScanningHistory=!1,n.scanProgressText="",n.wardrobeScanProgress=null,We(),O(),F()}}}function ne(t=500){if(!(n.isScanningHistory||n.hasCompletedAutoStatsScan)){if(Z()._autoScannedStatsVersion===2){n.hasCompletedAutoStatsScan=!0;return}n.autoStatsScanTimerId||(n.autoStatsScanTimerId=setTimeout(async()=>{if(n.autoStatsScanTimerId=null,!(n.isScanningHistory||n.hasCompletedAutoStatsScan))try{n.hasCompletedAutoStatsScan=!0,await ya({silent:!0})}catch{}},t))}}function oe(){try{const t=Q(),e=Array.isArray(t.characters)&&t.characters.length>0?t.characters:n.cachedHostCharacters,a=t.characterId!==void 0&&t.characterId!==null?Number(t.characterId):-1,s=r=>r?typeof t.getThumbnailUrl=="function"?t.getThumbnailUrl("avatar",r):`/characters/${encodeURIComponent(r)}`:"";return e.map((r,o)=>({index:o,name:String(r?.name||"").trim(),avatar:String(r?.avatar||"").trim(),avatarUrl:s(r?.avatar),isCurrent:o===a&&Array.isArray(t.characters)&&t.characters.length>0})).filter(r=>r.name)}catch{return[]}}function Tt(){return oe().find(t=>t.isCurrent)||null}function He(){const t=new Set;try{const a=Q();if(typeof a.getWorldInfoNames=="function")for(const s of a.getWorldInfoNames())typeof s=="string"&&s.trim()&&t.add(s.trim())}catch{}if(Array.isArray(n.hostWorldInfoModule?.world_names))for(const a of n.hostWorldInfoModule.world_names)typeof a=="string"&&a.trim()&&t.add(a.trim());if(Array.isArray(globalThis.world_names))for(const a of globalThis.world_names)typeof a=="string"&&a.trim()&&t.add(a.trim());const e=["#world_editor_select option","#persona_description_lorebook option","#character_world option"];for(const a of e)document.querySelectorAll(a).forEach(s=>{const r=(s.textContent||"").trim(),o=(s.value||"").trim();r&&!r.startsWith("---")&&!r.startsWith("Select")&&!r.includes("None")&&!r.includes("无")&&o!==""&&t.add(r)});return[...t].sort((a,s)=>a.localeCompare(s,"zh-CN"))}function dt(){if(typeof n.hostPersonasModule?.user_avatar=="string"&&n.hostPersonasModule.user_avatar.trim())return n.hostPersonasModule.user_avatar.trim();if(typeof globalThis.user_avatar=="string"&&globalThis.user_avatar.trim())return globalThis.user_avatar.trim();const t=document.querySelector("#user_avatar_block .avatar-container.selected[data-avatar-id]");if(t)return t.getAttribute("data-avatar-id")||"";try{const e=Q(),a=e.powerUserSettings||globalThis.power_user;if(a?.chat_metadata?.persona)return a.chat_metadata.persona;if(e.chatMetadata?.persona)return e.chatMetadata.persona;if(a?.personas&&typeof a.personas=="object"){const s=Object.entries(a.personas),r=s.find(([i,c])=>{const d=a.persona_descriptions?.[i]?.description??"";return c===e.name1&&d===(a.persona_description??"")});if(r)return r[0];const o=s.find(([i,c])=>c===e.name1);if(o)return o[0]}if(a?.default_persona)return a.default_persona}catch{}return""}function bs(){if(!n.personaThumbnailUnsupported)try{const t=document.querySelector("#user_avatar_block .avatar-container[data-avatar-id] img[src]")?.getAttribute("src")||"";t&&t.includes("User Avatars/")&&!t.includes("thumbnail")&&(n.personaThumbnailUnsupported=!0)}catch{}}function Rt(t){const e=String(t||"").trim();if(!e)return"img/ai4.png";const a=n.avatarCacheBust.get(e);return`User Avatars/${encodeURIComponent(e)}${a?`?t=${a}`:""}`}function $a(t){const e=String(t||"").trim();if(!e||e==="none")return"";const a=e.match(/url\((['"]?)(.*?)\1\)/i)?.[2]?.trim()||"";return ut(a)?"":a}function ut(t){const e=String(t||"").trim();return!!(!e||e.includes("R0lGODlhAQAB")||e.includes("R0lGODdhAQAB")||e.includes("iVBORw0KGgoAAAANSUhEUgAAAAEAAAAB")||e.startsWith("data:image/")&&e.length<240||e==="about:blank")}function Be(t){if(!t||typeof t.getAttribute!="function")return"";for(const e of["data-src","data-lazy-src","data-original","data-url","data-echo","data- lazy"]){const a=String(t.getAttribute(e)||"").trim();if(a&&!ut(a))return a}return""}function _a(t){if(typeof t!="string")return!1;const e=t.trim();return!e||e.length>2e6||ut(e)?!1:e.startsWith("https://")||e.startsWith("http://")||e.startsWith("data:image/")||e.startsWith("blob:")||e.startsWith("/user/images/")||e.startsWith("user/images/")||e.startsWith("/assets/")||e.startsWith("assets/")?!0:/\.(png|webp|jpg|jpeg|gif|avif|svg)(\?.*)?$/i.test(e)}function Ot(t,e){const a=String(t||"").trim();if(!a||ut(a)||a.endsWith("img/ai4.png")||a==="img/ai4.png")return!1;if(a.startsWith("blob:")||a.startsWith("data:image/"))return!0;const s=String(e||"").trim(),r=encodeURIComponent(s);try{const o=new URL(a,globalThis.location?.href||"http://127.0.0.1/");if(!(!globalThis.location?.origin||globalThis.location.origin==="null"||o.origin===globalThis.location.origin))return!0;const i=o.pathname||"";if(i.endsWith("/thumbnail")&&o.searchParams.get("type")==="persona"){const c=o.searchParams.get("file")||"";return!!(s&&c&&c!==s)}return i.includes("/User%20Avatars/")||i.includes("/User Avatars/")?!!(s&&!i.endsWith(`/${r}`)&&!i.endsWith(`/${s}`)):!0}catch{return!a.includes("thumbnail?type=persona")&&!a.includes(`User Avatars/${r}`)&&!a.includes(`User Avatars/${s}`)}}function hs(t){const e=String(t||"").trim();return!e||e.startsWith("blob:")||ut(e)?!1:e.startsWith("data:image/")?e.length<=48e3:!0}function ws(){n.avatarCacheSaveTimer&&clearTimeout(n.avatarCacheSaveTimer),n.avatarCacheSaveTimer=setTimeout(()=>{n.avatarCacheSaveTimer=null,j()},1500)}function Vt(t,e){const a=String(t||"").trim(),s=String(e||"").trim();if(!a||!s||ut(s))return!1;const r=n.resolvedExternalAvatars.get(a);n.resolvedExternalAvatars.set(a,s),n.whitePlaceholderIds.delete(a);try{const o=Z();hs(s)&&o.avatarUrlCache[a]!==s&&(o.avatarUrlCache[a]=s,ws())}catch{}if(r!==s){try{const o=globalThis.CSS?.escape?globalThis.CSS.escape(a):a.replaceAll('"','\\"');document.querySelectorAll(`#st_pw_inline_left_panel img[data-avatar-id="${o}"], #stm_pw_wardrobe_modal img[data-avatar-id="${o}"], #st_pw_native_persona_helper img[data-avatar-id="${o}"]`).forEach(i=>{i.getAttribute("src")!==s&&(i.dataset.triedExt="1",i.classList.remove("st-pw-placeholder-pending"),i.setAttribute("src",s))})}catch{}return!0}return!1}function ie(){let t=0;try{const e=Q(),a=e.powerUserSettings||globalThis.power_user||{},s=a.personas&&typeof a.personas=="object"?a.personas:{},r=a.persona_descriptions&&typeof a.persona_descriptions=="object"?a.persona_descriptions:{},o=new Set([...Object.keys(s),...Object.keys(r),...n.diskAvatarSet instanceof Set?[...n.diskAvatarSet]:[]]);if(o.size===0)return 0;const i=m=>{if(_a(m))return m.trim();if(m&&typeof m=="object"&&!Array.isArray(m)){for(const u of["avatarUrl","avatar_url","cloudAvatar","cloud_avatar","customAvatar","custom_avatar","url","src","image","img","icon"])if(_a(m[u]))return m[u].trim()}return""};for(const m of o){const u=r[m];if(!u||typeof u!="object")continue;const b=i(u);b&&Ot(b,m)&&Vt(m,b)&&t++}const c=(m,u=0)=>{if(!m||typeof m!="object"||u>3)return;if(Array.isArray(m)){if(m.length>2e3)return;for(const g of m){if(!g||typeof g!="object")continue;const S=String(g.avatarId||g.avatar||g.id||g.key||g.file||"").trim();if(S&&o.has(S)){const f=i(g);f&&Ot(f,S)&&Vt(S,f)&&t++}}return}const b=Object.entries(m);if(!(b.length>3e3))for(const[g,S]of b){if(o.has(g)){const f=i(S);if(f&&Ot(f,g)){Vt(g,f)&&t++;continue}}S&&typeof S=="object"&&c(S,u+1)}},d=e.extensionSettings||{};for(const[m,u]of Object.entries(d))m===X||!u||typeof u!="object"||c(u,0);if(typeof globalThis.localStorage<"u")for(let m=0;m<globalThis.localStorage.length;m++){const u=globalThis.localStorage.key(m)||"";if(!/avatar|persona|tuchuang|cloud|img|pic|图床|头像|人设/i.test(u)||u.includes(X))continue;const b=globalThis.localStorage.getItem(u)||"";if(!(!b||b.length>2e6||b[0]!=="{"&&b[0]!=="["))try{c(JSON.parse(b),0)}catch{}}}catch{}return t}function Sa(t){try{if(!(t instanceof HTMLImageElement)||!t.complete)return!1;const e=t.naturalWidth||0,a=t.naturalHeight||0;if(e===0||a===0)return!1;if(e<=4&&a<=4)return!0;if(!n._probeCanvas&&typeof document.createElement=="function"){const g=document.createElement("canvas");typeof g.getContext=="function"&&(g.width=6,g.height=6,n._probeCanvas=g)}const s=n._probeCanvas?.getContext?.("2d",{willReadFrequently:!0});if(!s)return!1;s.clearRect(0,0,6,6),s.drawImage(t,0,0,6,6);const r=s.getImageData(0,0,6,6).data;let o=255,i=0,c=255,d=0,m=255,u=0,b=255;for(let g=0;g<r.length;g+=4){const S=r[g],f=r[g+1],C=r[g+2],y=r[g+3];S<o&&(o=S),S>i&&(i=S),f<c&&(c=f),f>d&&(d=f),C<m&&(m=C),C>u&&(u=C),y<b&&(b=y)}return b===0&&i===0&&d===0&&u===0||b>=240&&o>=235&&c>=235&&m>=235&&i-o<=6&&d-c<=6&&u-m<=6}catch{return!1}}function le(){let t=0;try{const e=document.querySelector("#user_avatar_block");if(!e)return 0;e.querySelectorAll(".avatar-container[data-avatar-id]").forEach(a=>{const s=a.getAttribute("data-avatar-id")?.trim();if(!s)return;const r=a.querySelector(".avatar"),o=a.querySelectorAll("img");for(const i of o){const c=Be(i),d=[c,i.getAttribute("src"),i.currentSrc];for(const u of d){const b=String(u||"").trim();if(!(!b||ut(b))&&Ot(b,s)){Vt(s,b)&&t++;return}}const m=String(c||i.currentSrc||i.getAttribute("src")||"").trim();if(m&&!ut(m)&&n.whitePlaceholderIds.has(s)&&(c||i.complete&&i.naturalWidth>4&&!Sa(i))){n.whitePlaceholderIds.delete(s),n.avatarCacheBust.set(s,Date.now()),Vt(s,`${m}${m.includes("?")?"&":"?"}t=${Date.now()}`),t++;return}}for(const i of[r,a]){if(!i)continue;const c=$a(i.style?.backgroundImage);if(c&&Ot(c,s)){Vt(s,c)&&t++;return}}})}catch{}return t}function $e(t){t&&(t.classList?.remove?.("st-pw-left-taken","st-pw-harvesting-col"),Array.from(t.children||[]).forEach(e=>{!e||!e.style||e.dataset?.stPwHiddenNative==="1"&&(delete e.dataset.stPwHiddenNative,e.style.removeProperty?.("display"),e.style.removeProperty?.("position"),e.style.removeProperty?.("left"),e.style.removeProperty?.("top"),e.style.removeProperty?.("width"),e.style.removeProperty?.("height"),e.style.removeProperty?.("overflow"),e.style.removeProperty?.("opacity"),e.style.removeProperty?.("pointer-events"),e.style.removeProperty?.("clip-path"),e.style.removeProperty?.("z-index"))}))}function ze(t){if(t){if(!Z().enhanceNativePersonaPanel||n.useRawNativeLeftList){$e(t);return}t.classList?.add?.("st-pw-left-taken"),n.isHarvestingAvatars?t.classList?.add?.("st-pw-harvesting-col"):t.classList?.remove?.("st-pw-harvesting-col"),Array.from(t.children||[]).forEach(e=>{!e||!e.style||e.id==="st_pw_inline_left_panel"||e.id==="form_upload_avatar"||(e.dataset&&(e.dataset.stPwHiddenNative="1"),n.isHarvestingAvatars&&e.id==="user_avatar_block"?(e.style.removeProperty?.("display"),e.style.setProperty?.("position","fixed","important"),e.style.setProperty?.("left","0","important"),e.style.setProperty?.("top","0","important"),e.style.setProperty?.("width","1px","important"),e.style.setProperty?.("height","1px","important"),e.style.setProperty?.("overflow","hidden","important"),e.style.setProperty?.("opacity","0.0001","important"),e.style.setProperty?.("pointer-events","none","important"),e.style.setProperty?.("clip-path","inset(50%)","important"),e.style.setProperty?.("z-index","-9999","important")):e.style.setProperty?.("display","none","important"))})}}async function Ge({manual:t=!1}={}){if(ie(),le(),n.isHarvestingAvatars||!t&&n.hasCompletedFullHarvestThisSession&&n.whitePlaceholderIds.size===0)return;n.isHarvestingAvatars=!0,n.hasCompletedFullHarvestThisSession=!0;const e=n.resolvedExternalAvatars.size,a=document.querySelector("#PersonaManagement"),s=document.querySelector("#PersonaManagement .persona_management_left_column"),r=!!(a&&a.classList.contains("closedDrawer"));r&&a.classList.add("st-pw-harvesting-drawer"),ze(s);try{await vt();const o=Q().accountStorage||globalThis.localStorage,i="Personas_PerPage",c=o?.getItem?.(i)??null;if(!n.useRawNativeLeftList&&typeof n.hostPersonasModule?.getUserAvatars=="function")try{o?.setItem?.(i,"1000"),await n.hostPersonasModule.getUserAvatars(!0,dt())}catch(d){console.warn(`[${X}] 唤醒原生 getUserAvatars 采集跳过:`,d)}finally{c!=null?o?.setItem?.(i,String(c)):o?.removeItem?.(i)}for(const d of[120,450,1100,2400])await new Promise(m=>setTimeout(m,d)),ie(),le()}finally{r&&a&&a.classList.remove("st-pw-harvesting-drawer"),n.isHarvestingAvatars=!1,ze(s)}if(t){const o=Math.max(0,n.resolvedExternalAvatars.size-e);O(),F(),globalThis.toastr?.success?.(o>0?`已同步捕获 ${o} 个云端/美化头像（共缓存 ${n.resolvedExternalAvatars.size} 个）`:"已同步刷新人设与头像列表")}}function Ve(t=220){n.isHarvestingAvatars||n.hasCompletedFullHarvestThisSession||n.harvestTimerId||(n.harvestTimerId=setTimeout(()=>{n.harvestTimerId=null,Ge({manual:!1})},t))}function fs(){if(typeof MutationObserver>"u")return;const t=document.querySelector("#PersonaManagement");if(!t)return;let e=null;const a=()=>{e&&clearTimeout(e),e=setTimeout(()=>{e=null,le()>0&&!n.hasCompletedFullHarvestThisSession&&Ve(180)},80)},s=new MutationObserver(r=>{let o=!1,i=!1;const c=document.querySelector("#user_avatar_block");for(const d of r)d.target===t&&d.attributeName==="class"?t.classList.contains("openDrawer")&&(o=!0):c&&(d.target===c||c.contains(d.target))&&(i=!0);o?(It(),a()):i&&a()});s.observe(t,{attributes:!0,attributeFilter:["class","src","style","data-src","data-lazy-src"],childList:!0,subtree:!0}),n.disposers.push(()=>{e&&clearTimeout(e),s.disconnect()})}function _e(t){const e=String(t||"").trim();if(!e)return"img/ai4.png";bs();const a=n.avatarCacheBust.get(e);if(!a){const s=n.resolvedExternalAvatars.get(e);if(s&&!ut(s))return s;try{const r=globalThis.CSS?.escape?globalThis.CSS.escape(e):e.replaceAll('"','\\"'),o=document.querySelector(`#user_avatar_block .avatar-container[data-avatar-id="${r}"]`);if(o){const i=o.querySelector("img"),c=Be(i);if(c)return Ot(c,e)&&n.resolvedExternalAvatars.set(e,c),c;const d=i?.getAttribute("src")?.trim()||"";if(d&&!ut(d))return Ot(d,e)&&n.resolvedExternalAvatars.set(e,d),d;const m=$a(o.querySelector(".avatar")?.style?.backgroundImage||o.style?.backgroundImage);if(m&&Ot(m,e))return n.resolvedExternalAvatars.set(e,m),m}}catch{}try{const r=Z().avatarUrlCache?.[e];if(r&&!ut(r))return r}catch{}}if(!n.personaThumbnailUnsupported)try{const s=Q();if(typeof s.getThumbnailUrl=="function"){const r=s.getThumbnailUrl("persona",e);return a?`${r}${r.includes("?")?"&":"?"}t=${a}`:r}}catch{}return Rt(e)}function Dt(t){!t||t.dataset.avatarErrBound==="1"||(t.dataset.avatarErrBound="1",t.addEventListener("load",e=>{const a=e.target;if(!(a instanceof HTMLImageElement))return;const s=a.getAttribute("data-avatar-id");if(!s)return;const r=a.getAttribute("src")||"";if(r.endsWith("img/ai4.png")){a.classList.remove("st-pw-placeholder-pending");return}if(ut(r)){const o=Be(a)||a.getAttribute("data-real-src")||"";if(o&&!ut(o)&&!a.dataset.restoredRealSrc){a.dataset.restoredRealSrc="1",a.classList.remove("b-lazy","lazyload"),a.classList.add("b-loaded","loaded"),a.setAttribute("data-loaded","true"),a.setAttribute("src",o);return}}if(Sa(a)){const o=n.resolvedExternalAvatars.get(s)||Z().avatarUrlCache?.[s]||"";if(o&&o!==r&&!a.dataset.triedExt){a.dataset.triedExt="1",a.setAttribute("src",o);return}const i=a.getAttribute("data-fallback-src")||Rt(s);if(!a.dataset.triedDirect&&r!==i&&r.includes("thumbnail")){a.dataset.triedDirect="1",a.setAttribute("src",i);return}a.classList.add("st-pw-placeholder-pending"),n.whitePlaceholderIds.add(s),Ve(150)}else a.classList.remove("st-pw-placeholder-pending"),n.whitePlaceholderIds.delete(s)},!0),t.addEventListener("error",e=>{const a=e.target;if(!(a instanceof HTMLImageElement))return;const s=a.getAttribute("data-avatar-id");if(!s)return;const r=a.getAttribute("src")||"",o=a.getAttribute("data-fallback-src")||Rt(s);try{const i=Z();i.avatarUrlCache?.[s]===r&&(delete i.avatarUrlCache[s],n.resolvedExternalAvatars.delete(s),n.hasCompletedFullHarvestThisSession=!1,Ve(250))}catch{}if(!a.dataset.triedDirect&&r!==o){a.dataset.triedDirect="1",r.includes("thumbnail")&&r.includes("persona")&&(n.personaThumbnailUnsupported=!0,document.querySelectorAll("img[data-avatar-id][data-fallback-src]").forEach(i=>{const c=i.getAttribute("src")||"",d=i.getAttribute("data-fallback-src")||"";i!==a&&!i.dataset.triedDirect&&d&&c.includes("thumbnail")&&c.includes("persona")&&(i.dataset.triedDirect="1",i.setAttribute("src",d))})),a.setAttribute("src",o);return}a.dataset.triedDefault||(a.dataset.triedDefault="1",a.classList.remove("st-pw-placeholder-pending"),a.setAttribute("src","img/ai4.png"))},!0))}async function Ye({targetAvatarId:t=""}={}){if(t){const a=document.querySelector("#avatar_upload_overwrite"),s=document.querySelector("#avatar_upload_file");if(a&&s){a.value=t,s.click();return}dt()!==t&&await pe(t,{allowChatAutoLock:!1});const r=document.querySelector("#persona_set_image_button");if(r){r.click();return}return}const e=document.querySelector("#user_avatar_block .avatar_upload");if(e)e.click();else{const a=document.querySelector("#avatar_upload_overwrite");a&&(a.value=""),document.querySelector("#avatar_upload_file")?.click()}}function ce(t){if(!t||typeof t!="object")return[];if(typeof n.hostPersonasModule?.getDedicatedPersonaEntriesFromCharacter=="function")try{const a=n.hostPersonasModule.getDedicatedPersonaEntriesFromCharacter(t);if(Array.isArray(a))return a}catch{}const e=t?.data?.extensions?.luker?.dedicated_personas;if(Array.isArray(e))return e;if(typeof t?.json_data=="string"&&t.json_data.trim())try{const a=JSON.parse(t.json_data)?.data?.extensions?.luker?.dedicated_personas;if(Array.isArray(a))return a}catch{}return[]}function et(){let t=null;try{t=Q()}catch{}const e=t?.powerUserSettings||globalThis.power_user||{},a=e.personas&&typeof e.personas=="object"?e.personas:{},s=e.persona_descriptions&&typeof e.persona_descriptions=="object"?e.persona_descriptions:{},r=Array.isArray(t?.characters)&&t.characters.length>0?t.characters:n.cachedHostCharacters,o=oe(),i=new Map(o.map(A=>[A.avatar,A])),c=new Map(o.map(A=>[A.name.toLowerCase(),A])),d=Array.isArray(t?.groups)?t.groups:[],m=new Map(d.map(A=>[String(A.id),String(A.name||A.id)])),u=dt(),b=new Map,g=n.diskAvatarFetched&&n.diskAvatarSet instanceof Set&&n.diskAvatarSet.size>0;let S=0,f=0;for(const[A,v]of Object.entries(a)){const w=String(A||"").trim();if(!w)continue;const _=w===u;if(g&&!n.diskAvatarSet.has(w)&&!_){S++;continue}const l=s[w]||{},p=String(l.lorebook||_&&e.persona_description_lorebook||""),h=Array.isArray(l.connections)?l.connections:[];b.set(w,{avatarId:w,name:String(v||w),description:String(l.description??(_?e.persona_description??"":"")),lorebook:p,position:l.position,depth:l.depth,role:l.role,title:String(l.title??""),connections:h,lukerDedicatedChars:[],isLukerCharacterOnly:!1,avatarUrl:_e(w),isActive:_})}const C=(A,v,w)=>{if(b.has(A))return b.get(A);const _=String(v||"").trim().toLowerCase(),l=String(w||"").trim();if(!_)return null;for(const p of b.values())if(p.name.trim().toLowerCase()===_&&p.description.trim()===l)return p;for(const p of b.values())if(p.name.trim().toLowerCase()===_&&(!l||!p.description.trim()))return p;return null};for(const A of r){const v=String(A?.name||"").trim(),w=String(A?.avatar||"").trim();if(!v)continue;const _=ce(A);for(const l of _){const p=String(l?.avatar||"").trim(),h=String(l?.name||p).trim();if(!p&&!h)continue;const $=String(l?.description??""),E=!!(p&&p===u),q=C(p,h,$);if(q)q.avatarId!==p&&f++,q.lukerDedicatedChars.includes(v)||q.lukerDedicatedChars.push(v),!q.description&&$&&(q.description=$),!q.lorebook&&l.lorebook&&(q.lorebook=String(l.lorebook)),E&&(q.isActive=!0);else{const M=p||`luker_dedicated__${v}__${h}.png`;if(g&&p&&!n.diskAvatarSet.has(p)&&!$.trim()&&!E){S++;continue}b.set(M,{avatarId:M,name:h||M,description:String($||(E?e.persona_description??"":"")),lorebook:String(l.lorebook||E&&e.persona_description_lorebook||""),position:l.position,depth:l.depth,role:l.role,title:String(l.title??""),connections:[],lukerDedicatedChars:[v],lukerCharacterAvatars:w?[w]:[],isLukerCharacterOnly:!0,avatarUrl:_e(M),isActive:E})}}}if(n.lastExcludedOrphanCount=S,n.lastMergedDuplicateCount=f,document.querySelectorAll("#user_avatar_block .avatar-container[data-avatar-id]").forEach(A=>{const v=A.getAttribute("data-avatar-id");if(!v)return;const w=A.querySelector(".ch_name")?.textContent?.trim()||A.getAttribute("title")||v,_=A.querySelector(".ch_description")?.textContent?.trim()||"",l=_e(v),p=A.classList.contains("selected")||v===u,h=s[v]||{};if(!b.has(v))b.set(v,{avatarId:v,name:w,description:String(h.description??_),lorebook:String(h.lorebook??""),title:String(h.title??""),connections:Array.isArray(h.connections)?h.connections:[],lukerDedicatedChars:[],isLukerCharacterOnly:!1,avatarUrl:l,isActive:p});else{const $=b.get(v);p&&($.isActive=!0),l&&($.avatarUrl=l)}}),!(typeof n.hostPersonasModule?.getDedicatedPersonaEntriesFromCharacter=="function"||typeof n.hostPersonasModule?.setCharacterDedicatedPersonaEntries=="function")&&g){for(const A of n.diskAvatarSet)if(!b.has(A)){const v=s[A]||{},w=A==="user-default.png"||A===u&&t?.name1?String(t?.name1||"User"):A.replace(/\.(png|webp|jpg|jpeg|gif)$/i,"");b.set(A,{avatarId:A,name:String(a[A]||w),description:String(v.description??(A===u?e.persona_description??"":"")),lorebook:String(v.lorebook??(A===u?e.persona_description_lorebook??"":"")),title:String(v.title??""),connections:Array.isArray(v.connections)?v.connections:[],lukerDedicatedChars:[],isLukerCharacterOnly:!1,avatarUrl:_e(A),isActive:A===u})}}const y=[...b.values()];for(const A of y){const v=ot(A.avatarId),w=new Set(v.boundCharacters.filter(Boolean));for(const _ of A.lukerDedicatedChars||[])_&&w.add(_);for(const _ of A.connections)if(_?.id){if(_.type==="character"){const l=i.get(_.id)?.name||String(_.id).replace(/\.(png|webp|jpg|jpeg)$/i,"");l&&w.add(l)}else if(_.type==="group"){const l=m.get(String(_.id));l&&w.add(l)}}v.boundCharacters=[...w],A.meta=v,A.resolvedChars=v.boundCharacters.map(_=>{const l=c.get(_.toLowerCase());return{name:_,avatar:l?.avatar||"",avatarUrl:l?.avatarUrl||"",isCurrent:!!l?.isCurrent}})}return y}function Je(t){return Lt(String(t||"").replaceAll("/","·"))}function Se(t){const e=new Map;for(const a of t||[]){const s=Je(a?.name);if(!s)continue;const r=s.toLowerCase();e.has(r)||e.set(r,{name:s,keyLower:r,members:[]}),e.get(r).members.push(a)}return[...e.values()].filter(a=>a.members.length>=2).sort((a,s)=>s.members.length!==a.members.length?s.members.length-a.members.length:a.name.localeCompare(s.name,"zh-CN"))}function gs(t){const e=Z(),a=Array.isArray(t)?t:et(),s=Se(a);if(s.length===0)return{groupCount:0,memberCount:0};const r=[...new Set(e.groups.filter(Boolean))];let o=0,i=0;for(const c of s){const d=r.find(u=>{const b=rt(u);return u.toLowerCase()===c.keyLower||b.isSubgroup&&b.child.toLowerCase()===c.keyLower})||c.name;e.groups.includes(d)||e.groups.push(d),Array.isArray(e.excludedAutoSameNames)&&(e.excludedAutoSameNames=e.excludedAutoSameNames.filter(u=>String(u||"").trim().toLowerCase()!==c.keyLower));for(const u of c.members)Gt(ot(u.avatarId),d),i++;n.collapsedSections.delete(`group:${d}`);const m=rt(d);m.isSubgroup&&n.collapsedSections.delete(`gparent:${m.parent}`),o++}return yt(),O(),j(),{groupCount:o,memberCount:i}}function Yt(t){const e=Z(),a=oe(),s=new Map(a.map(f=>[f.name.toLowerCase(),f])),r=Tt(),o=new Map;for(const f of t)for(const C of f.meta.boundCharacters){const y=String(C||"").trim();if(!y)continue;const A=y.toLowerCase();if(!o.has(A)){const v=s.get(A);o.set(A,{id:`char:${y}`,type:"character",name:v?.name||y,avatarUrl:v?.avatarUrl||"",isCurrentChar:!!(r&&r.name.toLowerCase()===A),members:[]})}o.get(A).members.push(f)}const i=[...o.values()].sort((f,C)=>f.isCurrentChar!==C.isCurrentChar?f.isCurrentChar?-1:1:C.members.length!==f.members.length?C.members.length-f.members.length:f.name.localeCompare(C.name,"zh-CN")),c=new Set(e.groups.filter(Boolean));for(const f of t)for(const C of nt(f.meta))c.add(C);const d=Se(t),m=new Map,u=new Map;if(e.autoGroupSameName&&d.length>0){const f=new Set((e.excludedAutoSameNames||[]).map(y=>String(y||"").trim().toLowerCase())),C=[...c];for(const y of d){const A=C.find(v=>{const w=rt(v);return v.toLowerCase()===y.keyLower||w.isSubgroup&&w.child.toLowerCase()===y.keyLower});A?(m.set(y.keyLower,A),u.set(A,{bucket:y,isAutoOnly:!1})):f.has(y.keyLower)||(c.add(y.name),m.set(y.keyLower,y.name),u.set(y.name,{bucket:y,isAutoOnly:!0}))}}const b=new Set,g=ra([...c],Array.isArray(e.wardrobeGroupOrder)?e.wardrobeGroupOrder:[]).map(f=>{const C=u.get(f)||null,y=t.filter(v=>{if(Me(v.meta,f))return!0;if(e.autoGroupSameName){const w=Je(v.name).toLowerCase();if(w&&m.get(w)===f)return!0}return!1});for(const v of y)b.add(v.avatarId);const A=y.find(v=>v.isActive)||y[0]||null;return{id:`group:${f}`,type:"group",name:f,isSameNameGroup:!!C,isAutoSameNameOnly:!!C?.isAutoOnly,repAvatarUrl:C&&A?A.avatarUrl:"",members:y}}),S=t.filter(f=>f.meta.boundCharacters.length===0&&!b.has(f.avatarId));return{characterGroups:i,customGroups:g,ungroupedMembers:S,sameNameBuckets:d}}async function xt(t,e,{skipRefresh:a=!1}={}){const s=String(e||"").trim();if(!t||!s)return;const r=ot(t);r.boundCharacters.some(o=>o.toLowerCase()===s.toLowerCase())||r.boundCharacters.push(s);try{const o=Q(),i=Array.isArray(o.characters)&&o.characters.length>0?o.characters:n.cachedHostCharacters,c=Tt()?.avatar||"",d=i.filter(b=>String(b?.name||"").trim().toLowerCase()===s.toLowerCase()).sort((b,g)=>b?.avatar===c?-1:g?.avatar===c?1:0),m=o.powerUserSettings||globalThis.power_user;if(m){m.persona_allow_multi_connections=!0;const b=document.querySelector("#persona_allow_multi_connections");b&&(b.checked=!0)}const u=typeof n.hostPersonasModule?.setCharacterDedicatedPersonaEntries=="function";for(const b of d)if(u)ce(b).length>0&&Object.values(Z().profiles||{}).filter(g=>Array.isArray(g?.boundCharacters)&&g.boundCharacters.some(S=>String(S||"").trim().toLowerCase()===s.toLowerCase())).length>=2&&await n.hostPersonasModule.setCharacterDedicatedPersonaEntries(b.avatar,[],{restoreRemovedToGlobal:!0});else if(b?.avatar&&m){m.persona_descriptions||(m.persona_descriptions={}),m.persona_descriptions[t]||(m.persona_descriptions[t]={description:"",position:0,depth:2,role:0,lorebook:"",title:"",connections:[]}),Array.isArray(m.persona_descriptions[t].connections)||(m.persona_descriptions[t].connections=[]);const g=m.persona_descriptions[t].connections;g.some(S=>S.type==="character"&&S.id===b.avatar)||g.push({type:"character",id:b.avatar})}a||(n.hostPersonasModule?.updatePersonaConnectionsAvatarList?.(),n.hostPersonasModule?.updatePersonaUIStates?.())}catch{}a||(O(),j(),F())}async function Jt(t,e,{skipRefresh:a=!1}={}){const s=String(e||"").trim();if(!t||!s)return;const r=ot(t);r.boundCharacters=r.boundCharacters.filter(o=>o.toLowerCase()!==s.toLowerCase());try{const o=Q(),i=Array.isArray(o.characters)&&o.characters.length>0?o.characters:n.cachedHostCharacters,c=Tt()?.avatar||"",d=i.filter(u=>String(u?.name||"").trim().toLowerCase()===s.toLowerCase()).sort((u,b)=>u?.avatar===c?-1:b?.avatar===c?1:0),m=o.powerUserSettings||globalThis.power_user;for(const u of d){if(u?.avatar&&typeof n.hostPersonasModule?.setCharacterDedicatedPersonaEntries=="function"){const b=ce(u),g=b.filter(S=>String(S?.avatar||"").trim()!==t);g.length!==b.length&&await n.hostPersonasModule.setCharacterDedicatedPersonaEntries(u.avatar,g,{restoreRemovedToGlobal:!0})}u?.avatar&&Array.isArray(m?.persona_descriptions?.[t]?.connections)&&(m.persona_descriptions[t].connections=m.persona_descriptions[t].connections.filter(b=>!(b.type==="character"&&b.id===u.avatar)))}a||(n.hostPersonasModule?.updatePersonaConnectionsAvatarList?.(),n.hostPersonasModule?.updatePersonaUIStates?.())}catch{}a||(O(),j(),F())}function Qt(){const t=new Set(et().map(e=>e.avatarId));for(const e of[...n.multiSelectedIds])t.has(e)||n.multiSelectedIds.delete(e);return[...n.multiSelectedIds]}function de(){const t=n.multiSelectedIds.size,e=t>0;document.querySelectorAll("#st_pw_inline_left_panel .st-pw-persona-item[data-avatar-id], #stm_pw_wardrobe_modal .st-pw-persona-item[data-avatar-id]").forEach(a=>{const s=a.getAttribute("data-avatar-id")||"",r=n.multiSelectedIds.has(s);a.classList.toggle("is-multi-checked",r);const o=a.querySelector(".st-pw-multi-check");o&&o.checked!==r&&(o.checked=r)}),document.querySelectorAll(".st-pw-multi-count-num").forEach(a=>{a.textContent=String(t)}),document.querySelectorAll(".st-pw-toggle-multi-btn").forEach(a=>{n.multiSelectMode?(a.classList.add("is-active-mode"),a.innerHTML=`<i class="fa-solid fa-check-double"></i> 完成${t>0?` (${t})`:""}`):(a.classList.remove("is-active-mode"),a.innerHTML='<i class="fa-solid fa-square-check"></i> 多选')}),document.querySelectorAll(".st-pw-multi-group-select, .st-pw-multi-char-select, .st-pw-multi-book-select, .st-pw-multi-fav-on, .st-pw-multi-fav-off, .st-pw-multi-export, .st-pw-multi-delete, .st-pw-multi-clear").forEach(a=>{a.disabled=!e})}async function vs(t){const e=Qt();if(e.length===0)return;const a=Z();if(t==="__new__"){Et({mode:"create_group",preselectedIds:e,onSaved:()=>{n.multiSelectedIds.clear(),F()}});return}if(t==="__ungroup__"){for(const r of e)Wt(ot(r),[]);n.multiSelectedIds.clear(),O(),j(),F(),globalThis.toastr?.success?.(`已清空 ${e.length} 个 User 的全部自定义分组`);return}if(String(t||"").startsWith("remove:")){const r=String(t).slice(7).trim();if(!r)return;for(const o of e)re(ot(o),r);n.multiSelectedIds.clear(),O(),j(),F(),globalThis.toastr?.success?.(`已将 ${e.length} 个 User 从分组「${r}」移出`);return}const s=String(t||"").replace(/^add:/,"").trim();if(s){a.groups.includes(s)||a.groups.push(s);for(const r of e)Gt(ot(r),s);n.collapsedSections.delete(`group:${s}`),yt(),n.multiSelectedIds.clear(),O(),j(),F(),globalThis.toastr?.success?.(`已将 ${e.length} 个 User 加入分组「${s}」`)}}async function ys(t){const e=Qt();if(e.length===0||!t)return;if(t==="__clear_all_chars__"){if(!await St("批量解绑角色卡",`确定清空所选 ${e.length} 个 User 身上的全部角色连线/绑定吗？`))return;const s=et(),r=new Map(s.map(o=>[o.avatarId,o]));for(const o of e){const i=[...r.get(o)?.meta?.boundCharacters||[]];for(const d of i)await Jt(o,d,{skipRefresh:!0});const c=ot(o);c.boundCharacters=[];try{const d=Q().powerUserSettings||globalThis.power_user;Array.isArray(d?.persona_descriptions?.[o]?.connections)&&(d.persona_descriptions[o].connections=[])}catch{}}n.hostPersonasModule?.updatePersonaConnectionsAvatarList?.(),n.hostPersonasModule?.updatePersonaUIStates?.(),n.multiSelectedIds.clear(),O(),j(),F(),globalThis.toastr?.success?.(`已清空 ${e.length} 个 User 的全部角色绑定`);return}let a=t;if(t==="__custom_char__"){const s=await ae("批量绑定到角色名","",{subtitle:`将选中的 ${e.length} 个 User 绑定到同一角色组`,placeholder:"输入角色名称…"});if(!s||!s.trim())return;a=s.trim()}await vt();for(const s of e)await xt(s,a,{skipRefresh:!0});n.hostPersonasModule?.updatePersonaConnectionsAvatarList?.(),n.hostPersonasModule?.updatePersonaUIStates?.(),n.collapsedSections.delete(`char:${a}`),yt(),n.multiSelectedIds.clear(),O(),j(),F(),globalThis.toastr?.success?.(`已将 ${e.length} 个 User 绑定到角色「${a}」`)}async function $s(t){if(!t)return!1;const e=et().find(r=>r.avatarId===t),a=[...e?.meta?.boundCharacters||[]];if(a.length===0||!await St("清空绑定角色卡",`确定清空「${e?.name||t}」绑定的全部 ${a.length} 张角色卡吗？`))return!1;await vt();for(const r of a)await Jt(t,r,{skipRefresh:!0});const s=ot(t);s.boundCharacters=[];try{const r=Q().powerUserSettings||globalThis.power_user;Array.isArray(r?.persona_descriptions?.[t]?.connections)&&(r.persona_descriptions[t].connections=[])}catch{}return n.expandedBoundCharsForAvatar.delete(t),n.hostPersonasModule?.updatePersonaConnectionsAvatarList?.(),n.hostPersonasModule?.updatePersonaUIStates?.(),O(),j(),F(),globalThis.toastr?.success?.(`已清空「${e?.name||t}」的 ${a.length} 个角色绑定`),!0}async function _s(t){const e=Qt();if(e.length===0||!t)return;const a=t==="__clear_book__"?"":String(t).trim();await vt();for(const s of e)await ke(s,{lorebook:a});O(),j(),F(),globalThis.toastr?.success?.(a?`已为 ${e.length} 个 User 批量绑定主世界书「${a}」`:`已解绑 ${e.length} 个 User 的主世界书`)}function ka(t){const e=Qt();if(e.length!==0){for(const a of e){const s=ot(a);s.favorite=!!t}O(),j(),F(),globalThis.toastr?.success?.(t?`已批量收藏 ${e.length} 个 User`:`已取消 ${e.length} 个 User 的收藏`)}}async function Aa(t=null){const e=t?[t]:Qt();if(e.length===0)return;const a=dt(),s=[],r=[];for(const f of e)f==="user-default.png"||f===a||f.startsWith("luker_dedicated__")?s.push(f):r.push(f);if(r.length===0){globalThis.toastr?.warning?.("当前正在使用的人设与系统默认人设受保护，不可在批量操作中直接删除");return}const o=et(),i=new Map(o.map(f=>[f.avatarId,f.name])),c=r.slice(0,6).map(f=>i.get(f)||f).join("、"),d=s.length>0?`
（已自动跳过 ${s.length} 个当前使用中/默认保护人设）`:"";if(!await St(t?"删除人设":`批量删除 ${r.length} 个人设`,`确定永久删除「${c}${r.length>6?"…":""}」共 ${r.length} 个人设及其头像吗？此操作不可撤销！${d}`))return;const m=Q(),u=typeof m.getRequestHeaders=="function"?m.getRequestHeaders():{"Content-Type":"application/json"},b=m.powerUserSettings||globalThis.power_user||{},g=Z();let S=0;for(const f of r)if(f!==dt())try{(await fetch("/api/avatars/delete",{method:"POST",headers:u,body:JSON.stringify({avatar:f})})).ok&&(S++,b.personas&&delete b.personas[f],b.persona_descriptions&&delete b.persona_descriptions[f],b.default_persona===f&&(b.default_persona=null),delete g.profiles[f],g.avatarUrlCache&&delete g.avatarUrlCache[f],n.multiSelectedIds.delete(f))}catch(C){console.warn(`[${X}] 批量删除 ${f} 跳过:`,C)}await wt();try{await n.hostPersonasModule?.getUserAvatars?.(!0,dt())}catch{}if(O(),j(),F(),S===0){globalThis.toastr?.warning?.("未删除任何人设，请确认它没有在使用中。");return}globalThis.toastr?.success?.(`已删除 ${S} 个人设${s.length?`（保留 ${s.length} 个受保护项）`:""}`)}async function pe(t,{allowChatAutoLock:e=!1}={}){if(!t)return!1;await vt();const a=et().find(y=>y.avatarId===t),s=()=>{try{const y=ot(t);y.lastUsedAt=Date.now(),j()}catch{}},r=Q(),o=r?.powerUserSettings||globalThis.power_user,i=r?.chatMetadata||globalThis.chat_metadata,c=!e&&!!(i&&typeof i=="object"),d=c?Object.hasOwn(i,"persona"):!1,m=c?i.persona:void 0,u=c?Object.hasOwn(i,"last_user_persona"):!1,b=c&&i.last_user_persona?structuredClone(i.last_user_persona):void 0,g=c?Object.hasOwn(i,"luker_last_user_persona"):!1,S=c&&i.luker_last_user_persona?structuredClone(i.luker_last_user_persona):void 0,f=o?.persona_auto_lock,C=()=>{c&&(o&&(o.persona_auto_lock=f),i&&(d?i.persona=m:delete i.persona,u?i.last_user_persona=b:delete i.last_user_persona,g?i.luker_last_user_persona=S:delete i.luker_last_user_persona))};c&&o&&(o.persona_auto_lock=!1);try{if(typeof n.hostPersonasModule?.setUserAvatar=="function")return await n.hostPersonasModule.setUserAvatar(t,c?{syncChatPersona:!1}:void 0),C(),s(),globalThis.toastr?.success?.(`已切换：${a?.name||t}`),F(),!0;const y=CSS.escape?CSS.escape(t):t.replaceAll('"','\\"'),A=document.querySelector(`#user_avatar_block .avatar-container[data-avatar-id="${y}"]`);if(A)return A.click(),C(),s(),globalThis.toastr?.success?.(`已切换：${a?.name||t}`),F(),!0;try{if(typeof r.executeSlashCommandsWithOptions=="function")return await r.executeSlashCommandsWithOptions(`/persona-set mode=lookup "${t}"`),C(),s(),globalThis.toastr?.success?.(`已切换：${a?.name||t}`),F(),!0}catch(v){console.warn(`[${X}] /persona-set 切换失败:`,v)}}finally{C()}return!1}async function ke(t,{description:e,lorebook:a}){try{const s=Q(),r=s.powerUserSettings||globalThis.power_user,o=t===dt(),i=!!(r?.personas&&Object.hasOwn(r.personas,t));if(r&&((i||!r.persona_descriptions?.[t])&&(r.persona_descriptions||(r.persona_descriptions={}),i&&!r.persona_descriptions[t]&&(r.persona_descriptions[t]={description:"",position:0,depth:2,role:0,lorebook:"",title:"",connections:[]})),e!==void 0&&(r.persona_descriptions?.[t]&&(r.persona_descriptions[t].description=e),o&&(r.persona_description=e)),a!==void 0&&(r.persona_descriptions?.[t]&&(r.persona_descriptions[t].lorebook=a),o&&(r.persona_description_lorebook=a))),typeof n.hostPersonasModule?.setCharacterDedicatedPersonaEntries=="function"){const c=Array.isArray(s.characters)?s.characters:[];for(const d of c){if(!d?.avatar)continue;const m=ce(d),u=m.findIndex(b=>String(b?.avatar||"").trim()===t);if(u!==-1){const b=m.map((g,S)=>S!==u?g:{...g,...e!==void 0?{description:e}:{},...a!==void 0?{lorebook:a}:{}});await n.hostPersonasModule.setCharacterDedicatedPersonaEntries(d.avatar,b)}}}if(o){if(e!==void 0){const c=document.querySelector("#persona_description");c&&c.value!==e&&(c.value=e,c.dispatchEvent(new Event("input",{bubbles:!0})))}if(a!==void 0){const c=document.querySelector("#persona_lore_button");c&&c.classList.toggle("world_set",!!a);const d=document.querySelector("#persona_description_lorebook");d&&(d.value=a||"")}n.hostPersonasModule?.setPersonaDescription?.()}return j(),F(),!0}catch(s){return console.error(`[${X}] 更新 Persona 数据失败:`,s),!1}}async function Ca(t,e,a=null){const s=String(e||"").trim();if(!t||!s)return null;let r=t.description||"";if(t.isActive){const c=document.querySelector("#persona_description");c&&typeof c.value=="string"&&(r=c.value)}const o=t.lorebook||"",i={};if(o)try{const c=await ue(o);for(const[d,m]of Object.entries(c?.entries||{}))m&&typeof m=="object"&&(i[d]={disable:!!m.disable,constant:!!m.constant})}catch(c){console.warn(`[${X}] 快照读取主世界书条目状态跳过:`,c)}return{id:a||`preset_${Date.now()}_${Math.random().toString(36).slice(2,6)}`,name:s,updatedAt:Date.now(),description:r,lorebook:o,primaryEntryStates:i,extraWorldbooks:structuredClone(t.meta.extraWorldbooks||[]),traits:structuredClone(t.meta.traits||[])}}async function Ae(t,e){if(!t)return!1;const a=ot(t.avatarId),s=a.presets.find(c=>c.id===e);if(!s)return!1;a.extraWorldbooks=structuredClone(s.extraWorldbooks||[]),a.traits=structuredClone(s.traits||[]),a.activePresetId=s.id;const r=s.lorebook!==void 0?s.lorebook:t.lorebook,o=s.description!==void 0?s.description:t.description;ke(t.avatarId,{description:o,lorebook:r});const i=s.primaryEntryStates;if(r&&i&&typeof i=="object"&&Object.keys(i).length>0)try{const c=await ue(r);let d=!1;for(const[m,u]of Object.entries(i))c?.entries?.[m]&&u&&(!!c.entries[m].disable!=!!u.disable&&(c.entries[m].disable=!!u.disable,d=!0),!!c.entries[m].constant!=!!u.constant&&(c.entries[m].constant=!!u.constant,d=!0));d&&await qt(r,c)}catch(c){console.warn(`[${X}] 还原快照主世界书条目开关失败:`,c)}return j(),F(),globalThis.toastr?.success?.(`已切换至状态快照「${s.name}」`),!0}async function Qe(t,{customName:e="",fromPreset:a=null}={}){if(!t)return null;await vt();const s=a?`${t.name} (${a.name})`:`${t.name} (变体)`,r=e||await ae("输入克隆出的新 User 变体名称",s,{subtitle:"将连同头像、头像轮换、世界书、随身设定与状态快照完整克隆"});if(!r||!r.trim())return null;const o=r.trim(),i=o.replace(/[^a-zA-Z0-9]/g,"").slice(0,20)||"variant",c=`${Date.now()}-${i}.png`,d=Q(),m=d.powerUserSettings;try{let w=null;for(const _ of[t.avatarUrl,`/User Avatars/${encodeURIComponent(t.avatarId)}`,"/img/ai4.png"])if(_)try{const l=await fetch(_);if(l.ok){w=await l.blob();break}}catch{}if(w){const _=new File([w],"avatar.png",{type:w.type||"image/png"}),l=new FormData;l.append("avatar",_),l.append("overwrite_name",c);const p=typeof d.getRequestHeaders=="function"?{...d.getRequestHeaders({omitContentType:!0})}:{};delete p["Content-Type"],delete p["content-type"],await fetch("/api/avatars/upload",{method:"POST",headers:p,cache:"no-cache",body:l})}}catch(w){console.warn(`[${X}] 克隆头像上传警告（将继续写入人设记录）:`,w)}const u=a&&a.description!==void 0?a.description:t.description||"",b=a&&a.lorebook!==void 0?a.lorebook:t.lorebook||"",g=m?.persona_descriptions?.[t.avatarId]||{},S=g.position??0,f=g.depth??2,C=g.role??0;if(typeof n.hostPersonasModule?.initPersona=="function")try{await n.hostPersonasModule.initPersona(c,o,u,"",{position:S,depth:f,role:C,lorebook:b})}catch{}m&&(m.personas||(m.personas={}),m.persona_descriptions||(m.persona_descriptions={}),m.personas[c]=o,m.persona_descriptions[c]={description:u,position:S,depth:f,role:C,lorebook:b,title:"",connections:structuredClone(g.connections||[])});const y=Z(),A=t.meta,v=nt(A);y.profiles[c]={favorite:!!A.favorite,group:v[0]||"",groups:[...v],tags:[...A.tags||[]],boundCharacters:[...A.boundCharacters||[]],note:A.note||"",extraWorldbooks:structuredClone(a?a.extraWorldbooks||[]:A.extraWorldbooks||[]),traits:structuredClone(a?a.traits||[]:A.traits||[]),presets:structuredClone(A.presets||[]),activePresetId:a?a.id:A.activePresetId||""};for(const w of A.boundCharacters||[])await xt(c,w);Ya(t.avatarId,c),j(),n.diskAvatarSet instanceof Set&&n.diskAvatarSet.add(c),await wt();try{await n.hostPersonasModule?.getUserAvatars?.(!0,c)}catch{}return n.selectedAvatarId=c,F(),globalThis.toastr?.success?.(`已完整克隆变体「${o}」`),c}function Ss(t,e){const a=typeof e=="string"?e:JSON.stringify(e,null,2),s=new Blob([a],{type:"application/json"}),r=URL.createObjectURL(s),o=document.createElement("a");o.href=r,o.download=t,o.style.display="none",document.body.appendChild(o),o.click(),o.remove(),setTimeout(()=>URL.revokeObjectURL(r),3e5)}function ks(t){return new Promise((e,a)=>{if(typeof FileReader=="function"){const s=new FileReader;s.onload=()=>e(String(s.result||"")),s.onerror=()=>a(s.error||new Error("FileReader 读取失败")),s.readAsDataURL(t);return}t.arrayBuffer().then(s=>{const r=new Uint8Array(s);let o="";for(let c=0;c<r.length;c++)o+=String.fromCharCode(r[c]);const i=typeof btoa=="function"?btoa(o):globalThis.Buffer?.from(s).toString("base64")||"";e(`data:${t.type||"image/png"};base64,${i}`)}).catch(a)})}function As(t){const e=String(t||"").trim().match(/^data:([^;,]+)?(;base64)?,(.*)$/s);if(!e)return null;const a=e[1]||"image/png",s=!!e[2],r=e[3]||"";try{if(s){const o=typeof atob=="function"?atob(r):globalThis.Buffer?.from(r,"base64").toString("binary")||"",i=new Uint8Array(o.length);for(let c=0;c<o.length;c++)i[c]=o.charCodeAt(c);return new Blob([i],{type:a})}return new Blob([decodeURIComponent(r)],{type:a})}catch{return null}}async function Cs(t){const e=/^https?:\/\//i.test(String(t.avatarUrl||""))?String(t.avatarUrl):"";if(String(t.avatarUrl||"").startsWith("data:image/")&&!ut(t.avatarUrl))return{avatarDataUri:t.avatarUrl,externalAvatarUrl:e};const a=[`/User Avatars/${encodeURIComponent(t.avatarId)}`,t.avatarUrl].filter(Boolean);for(const s of a)try{const r=await fetch(s);if(!r.ok)continue;const o=await r.blob();if(!o||o.size<=68)continue;const i=await ks(o);if(i&&!ut(i))return{avatarDataUri:i,externalAvatarUrl:e}}catch{}return{avatarDataUri:"",externalAvatarUrl:e}}function Es(t,e){if(document.querySelector("dialog.st-pw-share-options[open]"))return Promise.resolve(null);ve();const a=document.createElement("dialog");return a.className="st-pw-share-options",a.setAttribute("aria-labelledby","st-pw-share-options-title"),a.innerHTML=`
    <form method="dialog">
      <h3 id="st-pw-share-options-title">导出人设分享包</h3>
      <p>人设和头像会照常导出。还想一起带走什么？</p>
      ${t?`<label><input type="checkbox" name="worldbooks"><span>关联世界书 <small>${t} 本</small></span></label>`:""}
      ${e?`<label><input type="checkbox" name="rotation"><span>头像轮换池 <small>${e} 张图片及轮换设置 · 文件会变大</small></span></label>`:""}
      <footer>
        <button type="button" class="menu_button st-pw-mini-btn" autofocus>取消</button>
        <button type="submit" class="menu_button st-pw-mini-btn st-pw-primary-btn" value="export">导出</button>
      </footer>
    </form>`,document.body.append(a),new Promise(s=>{a.querySelector('button[type="button"]').addEventListener("click",()=>a.close()),a.addEventListener("close",()=>{const r=a.returnValue==="export"?{worldbooks:a.querySelector('input[name="worldbooks"]')?.checked===!0,rotation:a.querySelector('input[name="rotation"]')?.checked===!0}:null;a.remove(),s(r)},{once:!0});try{a.showModal()}catch{a.remove(),globalThis.toastr?.error?.("当前浏览器无法打开导出选项"),s(null)}})}async function Ze(t){const e=(Array.isArray(t)?t:[t]).map(y=>String(y||"").trim()).filter(Boolean);if(e.length===0)return globalThis.toastr?.warning?.("请先选择要导出的 User 人设"),!1;const a=et(),s=new Map(a.map(y=>[y.avatarId,y])),r=e.map(y=>s.get(y)).filter(Boolean);if(r.length===0)return globalThis.toastr?.warning?.("未找到要导出的 User 人设"),!1;const o=new Set;for(const y of r){y.lorebook&&o.add(y.lorebook);for(const A of y.meta?.extraWorldbooks||[])A?.name&&o.add(A.name);for(const A of y.meta?.presets||[])A?.lorebook&&o.add(A.lorebook)}const i=new Map(r.map(y=>[y.avatarId,Ja({kind:"persona",id:y.avatarId})])),c=new Set([...i.values()].flatMap(y=>y.images.map(A=>A.path))).size,d=c?await Es(o.size,c):{rotation:!1,worldbooks:o.size>0&&await St("附带打包关联世界书？",`所选人设关联了 ${o.size} 本世界书。点「确定」一并打包；点「取消」只导出人设和头像。`)};if(!d)return!1;const m=d.rotation?es():null,u=Q().powerUserSettings||globalThis.power_user||{},b=[];for(const y of r){let A=y.description||"";if(y.isActive){const p=document.querySelector("#persona_description");p&&typeof p.value=="string"&&(A=p.value)}const v=u.persona_descriptions?.[y.avatarId]||{},{avatarDataUri:w,externalAvatarUrl:_}=await Cs(y);let l;if(m)try{l=await m.add(i.get(y.avatarId))}catch(p){return globalThis.toastr?.error?.(`没有导出分享包：${p.message}。也可以取消勾选头像轮换池再导出。`),!1}b.push({name:y.name,...l?{avatarRotation:l}:{},originalAvatarId:y.avatarId,avatarDataUri:w,externalAvatarUrl:_,description:A,lorebook:y.lorebook||"",position:v.position??0,depth:v.depth??2,role:v.role??0,title:v.title??y.title??"",profile:{favorite:!!y.meta?.favorite,group:nt(y.meta)[0]||"",groups:[...nt(y.meta)],tags:[...y.meta?.tags||[]],note:y.meta?.note||"",extraWorldbooks:structuredClone(y.meta?.extraWorldbooks||[]),traits:structuredClone(y.meta?.traits||[]),presets:structuredClone(y.meta?.presets||[]),activePresetId:y.meta?.activePresetId||""}})}const g={};if(d.worldbooks)for(const y of o)try{const A=await ue(y);A&&typeof A=="object"&&(g[y]=A)}catch(A){console.warn(`[${X}] 导出分享包读取世界书「${y}」跳过:`,A)}const S={format:"st-persona-wardrobe-share-pack",version:1,exportedAt:new Date().toISOString(),personas:b,bundledWorldbooks:g,...m?.assets.length?{rotationImages:m.assets}:{}},f=new Date().toISOString().slice(0,10);let C=`persona-share-pack-${b.length}items-${f}.json`;return b.length===1&&(C=`persona-share-${String(b[0].name||"user").replace(/[\\/:*?"<>|]/g,"_").trim().slice(0,32)||"user"}.json`),Ss(C,S),globalThis.toastr?.success?.(`已导出 ${b.length} 个人设分享包${Object.keys(g).length?`（含 ${Object.keys(g).length} 本世界书）`:""}${m?.assets.length?`（含 ${m.assets.length} 张轮换图片）`:""}`),!0}async function Ea(t){if(!t||typeof t!="object")throw new Error("无效的 JSON 文件内容");if(!Array.isArray(t.personas)&&t.profiles&&typeof t.profiles=="object"){const u=Z();return Array.isArray(t.groups)&&(u.groups=[...new Set([...u.groups,...t.groups])]),Object.assign(u.profiles,t.profiles),O(),j(),F(),globalThis.toastr?.success?.("检测到整库配置备份，已合并恢复分组与配置"),[]}if(!Array.isArray(t.personas)||t.personas.length===0)throw new Error("分享包中未找到有效的人设数据 (personas)");await vt();const e=Q(),a=e.powerUserSettings||globalThis.power_user,s=Z();let r=0;if(t.bundledWorldbooks&&typeof t.bundledWorldbooks=="object"){const u=new Set(He());for(const[b,g]of Object.entries(t.bundledWorldbooks)){const S=String(b||"").trim();if(!(!S||!g||typeof g!="object")&&!u.has(S))try{await qt(S,g),u.add(S),r++}catch(f){console.warn(`[${X}] 导入附带世界书「${S}」跳过:`,f)}}}const o=ss(t.rotationImages,Ka);let i=0;const c=[],d=Date.now();for(let u=0;u<t.personas.length;u++){const b=t.personas[u];if(!b||typeof b!="object")continue;const g=String(b.name||`导入人设_${u+1}`).trim()||`导入人设_${u+1}`,S=g.replace(/[^a-zA-Z0-9]/g,"").slice(0,18)||"persona",f=`${d+u}-${S}.png`;let C=b.avatarDataUri?As(b.avatarDataUri):null,y=!!(C&&C.size>68);if(!C)try{const M=await fetch("/img/ai4.png");M.ok&&(C=await M.blob())}catch{}if(C)try{const M=new File([C],"avatar.png",{type:C.type||"image/png"}),D=new FormData;D.append("avatar",M),D.append("overwrite_name",f);const W=typeof e.getRequestHeaders=="function"?{...e.getRequestHeaders({omitContentType:!0})}:{};delete W["Content-Type"],delete W["content-type"],await fetch("/api/avatars/upload",{method:"POST",headers:W,cache:"no-cache",body:D})}catch(M){console.warn(`[${X}] 导入人设头像上传告警 (${g}):`,M)}const A=String(b.description??""),v=String(b.lorebook??""),w=Number.isFinite(Number(b.position))?Number(b.position):0,_=Number.isFinite(Number(b.depth))?Number(b.depth):2,l=Number.isFinite(Number(b.role))?Number(b.role):0,p=String(b.title??"");if(typeof n.hostPersonasModule?.initPersona=="function")try{await n.hostPersonasModule.initPersona(f,g,A,p,{position:w,depth:_,role:l,lorebook:v})}catch{}a&&(a.personas||(a.personas={}),a.persona_descriptions||(a.persona_descriptions={}),a.personas[f]=g,a.persona_descriptions[f]={description:A,position:w,depth:_,role:l,lorebook:v,title:p,connections:[]});const h=b.profile&&typeof b.profile=="object"?b.profile:{},$=nt(h);for(const M of $)s.groups.includes(M)||s.groups.push(M),n.collapsedSections.delete(`group:${M}`);!y&&/^https?:\/\//i.test(String(b.externalAvatarUrl||""))&&(s.avatarUrlCache[f]=String(b.externalAvatarUrl)),s.profiles[f]={favorite:!!h.favorite,group:$[0]||"",groups:[...$],tags:Array.isArray(h.tags)?h.tags.map(M=>String(M).trim()).filter(Boolean):[],boundCharacters:[],note:String(h.note||""),extraWorldbooks:Array.isArray(h.extraWorldbooks)?structuredClone(h.extraWorldbooks):[],traits:Array.isArray(h.traits)?structuredClone(h.traits):[],presets:Array.isArray(h.presets)?structuredClone(h.presets):[],activePresetId:String(h.activePresetId||""),lastUsedAt:Date.now(),usageStats:{chats:{},extraLiveMs:0}};const{rotation:E,skipped:q}=await o(b.avatarRotation);E&&Qa({kind:"persona",id:f},E),i+=q,n.diskAvatarSet instanceof Set&&n.diskAvatarSet.add(f),c.push(f)}yt(),j(),await wt();const m=c[c.length-1]||"";if(m){try{await n.hostPersonasModule?.getUserAvatars?.(!0,dt()||m)}catch{}n.selectedAvatarId=m}return O(),F(),globalThis.toastr?.success?.(`成功导入 ${c.length} 个人设${r?`（自动补齐 ${r} 本世界书）`:""}`),i&&globalThis.toastr?.warning?.(`有 ${i} 张轮换图片无法恢复；人设和其他可用图片已导入。`),c}function Is(){let t=document.querySelector("#st_pw_share_pack_file_input");t||(t=document.createElement("input"),t.type="file",t.id="st_pw_share_pack_file_input",t.accept=".json,application/json",t.style.display="none",t.addEventListener("click",e=>e.stopPropagation()),t.addEventListener("change",async e=>{const a=e.target.files?.[0];if(a)try{const s=await a.text(),r=JSON.parse(s);await Ea(r)}catch(s){globalThis.toastr?.error?.(`导入分享包失败：${s.message}`)}finally{t.value=""}}),document.body.appendChild(t)),t.click()}async function Ce(t,{fromWardrobeModal:e=!1,uid:a=null}={}){const s=String(t||"").trim();if(!s)return globalThis.toastr?.warning?.("当前未绑定世界书"),!1;await vt();const r=a!=null&&String(a).trim()!=="";let o=!1,i=!1;if(r&&typeof globalThis.__TAURITAVERN__?.api?.worldInfo?.openEntry=="function")try{const c=Number.isFinite(Number(a))?Number(a):String(a).trim();(await globalThis.__TAURITAVERN__.api.worldInfo.openEntry({world:s,uid:c}))?.opened&&(o=!0,i=!0)}catch(c){console.warn(`[${X}] TauriTavern worldInfo.openEntry 降级:`,c)}if(!o&&typeof n.hostWorldInfoModule?.openWorldInfoEditor=="function")try{await n.hostWorldInfoModule.openWorldInfoEditor(s),o=!0}catch{}if(!o){const c=document.querySelector("#WorldInfo")||document.querySelector("#world_info");c&&!Ia(c)&&(document.querySelector("#WIDrawerIcon")||document.querySelector("#WI_button .drawer-toggle")||document.querySelector("#WI_button"))?.click();try{const m=Q();typeof m.reloadWorldInfoEditor=="function"&&m.reloadWorldInfoEditor(s,!0)}catch{}const d=document.querySelector("#world_editor_select");if(d){let m=null;for(const u of d.options){const b=(u.textContent||"").trim(),g=(u.value||"").trim();if(b===s||g===s){m=u.value;break}}m!==null&&(d.value=m,globalThis.jQuery?globalThis.jQuery(d).trigger("change"):d.dispatchEvent(new Event("change",{bubbles:!0})),o=!0)}}if(!o)return globalThis.toastr?.warning?.(`未找到世界书「${s}」`),!1;if(r&&!i){const c=String(a).trim();setTimeout(()=>{try{const d=CSS.escape?CSS.escape(c):c.replaceAll('"','\\"'),m=document.querySelector(`#world_popup_entries_list .world_entry[uid="${d}"], #world_popup_entries_list [uid="${d}"]`);m instanceof HTMLElement&&(m.scrollIntoView({behavior:"smooth",block:"center"}),m.style.outline="2px solid rgba(255, 215, 110, 0.75)",setTimeout(()=>{m.style.outline=""},1800))}catch{}},220)}if(e){const c=document.querySelector("#stm_pw_wardrobe_modal");c&&!c.classList.contains("st-pw-hidden")?(c.classList.add("st-pw-hidden"),Ke(s,{returnTo:"modal"})):Ke(s,{returnTo:"native"})}else Ke(s,{returnTo:"native"});return!0}function Ia(t){if(!t)return!1;const e=window.getComputedStyle(t);return e.display!=="none"&&e.visibility!=="hidden"&&t.offsetHeight>0}function Ht(t){!t||t.dataset.backdropBound==="1"||(t.dataset.backdropBound="1",t.addEventListener("click",e=>{e.target===t&&!t.classList.contains("stm-embedded-wardrobe")&&t.classList.add("st-pw-hidden")}),t.addEventListener("mousedown",e=>{e.stopPropagation()}),t.addEventListener("touchstart",e=>{e.stopPropagation()},{passive:!0}))}function La(){const t=["#st_pw_group_member_modal","#st_pw_chat_picker_modal","#st_pw_preview_modal","#st_pw_wb_inspector_modal","#stm_pw_wardrobe_modal"];for(const e of t){const a=document.querySelector(e);if(!(a&&e==="#stm_pw_wardrobe_modal"&&a.classList.contains("stm-embedded-wardrobe"))&&a&&!a.classList.contains("st-pw-hidden"))return a.classList.add("st-pw-hidden"),!0}return!1}function Zt({fromWandClick:t=!1}={}){if(Kt(),!t){const s=document.querySelector("#extensionsMenu"),r=document.querySelector("#extensionsMenuButton");s&&window.getComputedStyle(s).display!=="none"&&(r?r.click():s.style.display="none")}(!n.diskAvatarFetched||!n.diskAvatarSet||n.diskAvatarSet.size===0)&&wt().then(()=>{O(),F()});const e=document.querySelector("#PersonaManagement"),a=document.querySelector("#persona-management-button > .drawer-toggle")||document.querySelector("#persona-management-button .drawer-icon");return e&&a?(e.classList.contains("openDrawer")||a.click(),It(),!0):(Ee(),!1)}function Ke(t,{returnTo:e="native"}={}){Kt();const a=document.createElement("div");a.id="st_pw_return_pill",a.className="menu_button st-pw-return-pill",a.innerHTML=`
    <span class="st-pw-return-pill-main" title="返回 User 人设栏目">
      <i class="fa-solid fa-arrow-left"></i>
      <span>返回人设管理 (${x(t)})</span>
    </span>
    <span class="st-pw-return-pill-close" title="关闭此悬浮按钮">
      <i class="fa-solid fa-xmark"></i>
    </span>
  `,a.querySelector(".st-pw-return-pill-main")?.addEventListener("click",s=>{s.stopPropagation(),Kt(),e==="modal"?Ee():Zt()}),a.querySelector(".st-pw-return-pill-close")?.addEventListener("click",s=>{s.stopPropagation(),Kt()}),document.body.appendChild(a),n.minimizedReturnPill=a}function Kt(){n.minimizedReturnPill&&(n.minimizedReturnPill.remove(),n.minimizedReturnPill=null),document.querySelector("#st_pw_return_pill")?.remove()}async function ue(t){const e=String(t||"").trim();if(!e)throw new Error("世界书名称为空");const a=Q();if(typeof a.loadWorldInfo=="function"){const i=await a.loadWorldInfo(e);if(i&&typeof i=="object")return(!i.entries||typeof i.entries!="object")&&(i.entries={}),n.worldbookCache.set(e,{fetchedAt:Date.now(),data:i}),i}const s=typeof a.getRequestHeaders=="function"?a.getRequestHeaders():{"Content-Type":"application/json"},r=await fetch("/api/worldinfo/get",{method:"POST",headers:s,body:JSON.stringify({name:e})});if(!r.ok)throw new Error(`读取世界书「${e}」失败 (HTTP ${r.status})`);const o=await r.json();if(!o||typeof o!="object")throw new Error(`世界书「${e}」返回格式无效`);return(!o.entries||typeof o.entries!="object")&&(o.entries={}),n.worldbookCache.set(e,{fetchedAt:Date.now(),data:o}),o}async function qt(t,e){const a=String(t||"").trim();if(!a||!e)throw new Error("世界书名称或数据为空");const s=Q();if(typeof s.saveWorldInfo=="function")return await s.saveWorldInfo(a,e,!0),n.worldbookCache.set(a,{fetchedAt:Date.now(),data:e}),s.reloadWorldInfoEditor?.(a,!1),!0;const r=typeof s.getRequestHeaders=="function"?s.getRequestHeaders():{"Content-Type":"application/json"},o=await fetch("/api/worldinfo/edit",{method:"POST",headers:r,body:JSON.stringify({name:a,data:e})});if(!o.ok)throw new Error(`保存世界书「${a}」失败 (HTTP ${o.status})`);n.worldbookCache.set(a,{fetchedAt:Date.now(),data:e});const i=document.querySelector("#world_editor_select");if(i){const c=i.options?.[i.selectedIndex];c&&(c.textContent.trim()===a||c.value===a)&&globalThis.jQuery?.(i).trigger("change")}return!0}async function Ls(t){const e=String(t||"").trim();if(!e){globalThis.toastr?.warning?.("请先选择一本世界书");return}let a=document.querySelector("#st_pw_wb_inspector_modal");a||(a=document.createElement("div"),a.id="st_pw_wb_inspector_modal",a.className="st-pw-modal-backdrop",document.body.appendChild(a)),Ht(a),a.classList.remove("st-pw-hidden"),a.innerHTML=`
    <div class="st-pw-wb-dialog" role="dialog" aria-modal="true">
      <div class="st-pw-modal-header">
        <div class="st-pw-header-left">
          <span class="st-pw-modal-title">${x(e)}</span>
          <span class="st-pw-header-meta">读取中…</span>
        </div>
        <div class="st-pw-modal-header-actions">
          <button type="button" class="menu_button st-pw-mini-btn st-pw-close-wb-modal" title="关闭"><i class="fa-solid fa-xmark"></i> 关闭</button>
        </div>
      </div>
      <div class="st-pw-wb-body st-pw-loading-state">
        正在加载「${x(e)}」…
      </div>
    </div>
  `,a.querySelector(".st-pw-close-wb-modal")?.addEventListener("click",()=>{a.classList.add("st-pw-hidden")});try{const s=await ue(e);Ts(a,e,s)}catch(s){const r=a.querySelector(".st-pw-wb-body");r&&(r.innerHTML=`
        <div class="st-pw-error-box">
          <p>读取失败：${x(s.message)}</p>
          <button type="button" class="menu_button st-pw-fallback-jump-btn">
            在酒馆世界书编辑器中打开
          </button>
        </div>
      `,r.querySelector(".st-pw-fallback-jump-btn")?.addEventListener("click",()=>{a.classList.add("st-pw-hidden"),Ce(e,{fromWardrobeModal:!0})}))}}function Ts(t,e,a){let s="",r="all",o=null;function i(){const d=a.entries||{};return Object.entries(d).map(([m,u])=>({_key:m,uid:u.uid??Number(m),comment:String(u.comment??""),keyList:Array.isArray(u.key)?u.key:[],content:String(u.content??""),constant:!!u.constant,disable:!!u.disable,order:Number(u.order??100),depth:Number(u.depth??4),raw:u})).sort((m,u)=>u.order-m.order||Number(m.uid)-Number(u.uid))}function c(){const d=i(),m=d.filter(v=>!v.disable).length,u=d.filter(v=>!v.disable&&v.constant).length,b=m-u,g=d.length-m,S=s.trim().toLowerCase(),f=d.filter(v=>r==="enabled"&&v.disable||r==="constant"&&(v.disable||!v.constant)||r==="keyword"&&(v.disable||v.constant)||r==="disabled"&&!v.disable?!1:S?v.comment.toLowerCase().includes(S)||v.keyList.join(", ").toLowerCase().includes(S)||v.content.toLowerCase().includes(S):!0);t.innerHTML=`
      <div class="st-pw-wb-dialog" role="dialog" aria-modal="true">
        <div class="st-pw-modal-header">
          <div class="st-pw-header-left">
            <span class="st-pw-modal-title">${x(e)}</span>
            <span class="st-pw-header-meta">${m} / ${d.length} 启用</span>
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
          <input type="search" class="text_pole st-pw-wb-search-input" placeholder="搜索标题、关键词或内容…" value="${k(s)}" />
          <div class="st-pw-wb-filter-tabs">
            <button type="button" class="st-pw-filter-pill ${r==="all"?"active":""}" data-filter="all">全部 (${d.length})</button>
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
          ${f.length===0?'<div class="st-pw-empty-state">无匹配条目</div>':f.map(v=>{const w=o===String(v._key),_=v.constant?"is-constant":"is-keyword",l=v.constant?"常驻":"关键词",p=v.constant?"":v.keyList.length?v.keyList.join(", "):"未设关键词";return`
                      <div class="st-pw-wb-row ${v.disable?"is-disabled":""} ${w?"is-expanded":""}" data-entry-key="${k(v._key)}">
                        <div class="st-pw-wb-row-bar">
                          <input type="checkbox" class="st-pw-wb-toggle-enable" data-entry-key="${k(v._key)}" ${v.disable?"":"checked"} title="启用/停用" />
                          <button type="button" class="st-pw-mode-tag ${_} st-pw-wb-toggle-constant" data-entry-key="${k(v._key)}" title="点击切换常驻 / 关键词触发">
                            <span class="st-pw-dot"></span>${l}
                          </button>
                          <div class="st-pw-wb-row-title st-pw-wb-expand-trigger" data-entry-key="${k(v._key)}">
                            <span class="st-pw-entry-name">${x(v.comment||`(未命名 #${v.uid})`)}</span>
                            ${p?`<span class="st-pw-entry-keys">${x(p)}</span>`:""}
                          </div>
                          <span class="st-pw-entry-order" title="插入顺序 (Order)">#${v.order}</span>
                          <button type="button" class="st-pw-icon-btn st-pw-wb-jump-entry-btn" data-entry-uid="${k(v.uid??v._key)}" title="在酒馆世界书编辑器中定位此条目">
                            <i class="fa-solid fa-arrow-up-right-from-square"></i>
                          </button>
                          <button type="button" class="st-pw-icon-btn st-pw-wb-expand-trigger" data-entry-key="${k(v._key)}" title="展开/收起编辑">
                            <i class="fa-solid fa-chevron-${w?"up":"down"}"></i>
                          </button>
                        </div>
                        ${w?`
                              <div class="st-pw-wb-row-detail">
                                <div class="st-pw-wb-detail-grid">
                                  <div>
                                    <label>标题</label>
                                    <input type="text" class="text_pole st-pw-edit-comment" value="${k(v.comment)}" />
                                  </div>
                                  <div>
                                    <label>触发关键词（逗号分隔）</label>
                                    <input type="text" class="text_pole st-pw-edit-keys" value="${k(v.keyList.join(", "))}" placeholder="${v.constant?"当前为常驻模式，无需关键词":"输入触发词…"}" />
                                  </div>
                                  <div>
                                    <label>权重顺序 (Order)</label>
                                    <input type="number" class="text_pole st-pw-edit-order" value="${k(v.order)}" />
                                  </div>
                                </div>
                                <div class="st-pw-form-row">
                                  <label>内容 (${v.content.length} 字)</label>
                                  <textarea class="text_pole st-pw-edit-content" rows="6">${x(v.content)}</textarea>
                                </div>
                                <div class="st-pw-editor-footer">
                                  <button type="button" class="menu_button st-pw-delete-entry-btn" data-entry-key="${k(v._key)}">
                                    删除条目
                                  </button>
                                  <button type="button" class="menu_button st-pw-primary-btn st-pw-save-entry-btn" data-entry-key="${k(v._key)}">
                                    保存修改
                                  </button>
                                </div>
                              </div>
                            `:""}
                      </div>
                    `}).join("")}
        </div>
      </div>
    `,t.querySelector(".st-pw-close-wb-modal")?.addEventListener("click",()=>{t.classList.add("st-pw-hidden")}),t.querySelector(".st-pw-wb-jump-host-btn")?.addEventListener("click",()=>{t.classList.add("st-pw-hidden"),Ce(e,{fromWardrobeModal:!0})});const C=t.querySelector(".st-pw-wb-search-input");let y=!1;const A=v=>{const w=v.selectionStart;c();const _=t.querySelector(".st-pw-wb-search-input");_&&(_.focus({preventScroll:!0}),typeof w=="number"&&_.setSelectionRange(w,w))};C?.addEventListener("compositionstart",()=>{y=!0}),C?.addEventListener("compositionend",v=>{y=!1,s=v.target.value,A(v.target)}),C?.addEventListener("input",v=>{s=v.target.value,!(y||v.isComposing)&&A(v.target)}),t.querySelectorAll(".st-pw-filter-pill").forEach(v=>{v.addEventListener("click",()=>{r=v.getAttribute("data-filter")||"all",c()})}),t.querySelector(".st-pw-wb-add-entry-btn")?.addEventListener("click",async()=>{const v=Object.keys(a.entries||{}).map(Number).filter(Number.isFinite),w=v.length?Math.max(...v)+1:0,_=String(w);a.entries[_]={uid:w,key:[],keysecondary:[],comment:`新条目 #${w+1}`,content:"",constant:!0,vectorized:!1,selective:!0,selectiveLogic:0,addMemo:!0,order:100,position:0,disable:!1,excludeRecursion:!1,preventRecursion:!1,delayUntilRecursion:!1,probability:100,useProbability:!0,depth:4,group:"",groupOverride:!1,groupWeight:100,scanDepth:null,caseSensitive:null,matchWholeWords:null,useGroupScoring:null,automationId:"",role:null,sticky:0,cooldown:0,delay:0},o=_,r="all",await qt(e,a),c()}),t.querySelector(".st-pw-wb-enable-all")?.addEventListener("click",async()=>{for(const v of f)a.entries?.[v._key]&&(a.entries[v._key].disable=!1);await qt(e,a),c()}),t.querySelector(".st-pw-wb-disable-all")?.addEventListener("click",async()=>{for(const v of f)a.entries?.[v._key]&&(a.entries[v._key].disable=!0);await qt(e,a),c()}),t.querySelectorAll(".st-pw-wb-toggle-enable").forEach(v=>{v.addEventListener("change",async w=>{const _=w.target.getAttribute("data-entry-key");_&&a.entries?.[_]&&(a.entries[_].disable=!w.target.checked,await qt(e,a),c())})}),t.querySelectorAll(".st-pw-wb-toggle-constant").forEach(v=>{v.addEventListener("click",async w=>{w.stopPropagation();const _=v.getAttribute("data-entry-key");_&&a.entries?.[_]&&(a.entries[_].constant=!a.entries[_].constant,await qt(e,a),c())})}),t.querySelectorAll(".st-pw-wb-jump-entry-btn").forEach(v=>{v.addEventListener("click",async w=>{w.stopPropagation();const _=v.getAttribute("data-entry-uid");t.classList.add("st-pw-hidden"),await Ce(e,{fromWardrobeModal:!0,uid:_})})}),t.querySelectorAll(".st-pw-wb-expand-trigger").forEach(v=>{v.addEventListener("click",()=>{const w=v.getAttribute("data-entry-key");o=o===w?null:w,c()})}),t.querySelectorAll(".st-pw-save-entry-btn").forEach(v=>{v.addEventListener("click",async()=>{const w=v.getAttribute("data-entry-key"),_=v.closest(".st-pw-wb-row");if(!w||!_||!a.entries?.[w])return;const l=_.querySelector(".st-pw-edit-comment")?.value??"",p=_.querySelector(".st-pw-edit-keys")?.value??"",h=Number(_.querySelector(".st-pw-edit-order")?.value??100),$=_.querySelector(".st-pw-edit-content")?.value??"";a.entries[w].comment=l.trim(),a.entries[w].key=p.split(/[,，]/).map(E=>E.trim()).filter(Boolean),Number.isFinite(h)&&(a.entries[w].order=h),a.entries[w].content=$,await qt(e,a),globalThis.toastr?.success?.("已保存"),o=null,c()})}),t.querySelectorAll(".st-pw-delete-entry-btn").forEach(v=>{v.addEventListener("click",async()=>{const w=v.getAttribute("data-entry-key");if(!w||!a.entries?.[w])return;const _=a.entries[w].comment||`#${w}`;await St("删除世界书条目",`确定删除条目「${_}」吗？`)&&(delete a.entries[w],o=null,await qt(e,a),c())})})}c()}async function Ta(t=[]){const e=Z();if(!e.enabled)return{blocks:[],summary:[]};const a=dt();if(!a)return{blocks:[],summary:[]};const s=ot(a),r=Math.max(1,Number(e.scanDepth)||5),o=t.filter(d=>d&&typeof d=="object"&&!d.is_system).slice(-r).map(d=>String(d?.mes??"")).join(`
`).toLowerCase(),i=[],c=[];for(const d of s.traits)if(!(!d||!d.enabled||!String(d.content||"").trim()))if(d.triggerMode==="keyword"){const m=String(d.keywords||"").split(/[,，]/).map(u=>u.trim().toLowerCase()).filter(Boolean).find(u=>o.includes(u));if(!m)continue;i.push(`[${d.title||"设定"}]
${d.content.trim()}`),c.push({type:"trait",title:d.title||"未命名设定",reason:`关键词: ${m}`})}else i.push(`[${d.title||"设定"}]
${d.content.trim()}`),c.push({type:"trait",title:d.title||"未命名设定",reason:"常驻"});for(const d of s.extraWorldbooks)if(!(!d||!d.enabled||!d.name))try{let m=n.worldbookCache.get(d.name)?.data;m||(m=await ue(d.name));const u=Object.values(m?.entries||{});for(const b of u)if(!(!b||b.disable||!String(b.content||"").trim()))if(b.constant)i.push(b.content.trim()),c.push({type:"worldbook",book:d.name,title:b.comment||`#${b.uid}`,reason:"常驻"});else{const g=(Array.isArray(b.key)?b.key:[]).map(S=>String(S||"").trim().toLowerCase()).filter(Boolean).find(S=>o.includes(S));g&&(i.push(b.content.trim()),c.push({type:"worldbook",book:d.name,title:b.comment||`#${b.uid}`,reason:`关键词: ${g}`}))}}catch(m){console.warn(`[${X}] 读取附加世界书「${d.name}」跳过:`,m)}return n.lastPromptInjectedSummary=c,{blocks:i,summary:c}}globalThis.PersonaWardrobe_interceptGeneration=async function(t,e,a,s){if(s!=="quiet")try{const{blocks:r}=await Ta(Array.isArray(t)?t:[]);if(!r.length||!Array.isArray(t)||t.length===0)return;const o={is_user:!1,is_system:!1,name:"Persona Wardrobe",send_date:Date.now(),mes:r.join(`

`),extra:{isSmallSys:!0,source:X}},i=Math.max(0,t.length-1);t.splice(i,0,o)}catch(r){console.error(`[${X}] 生成拦截器执行异常:`,r)}};function Ee(t=null){Kt();const e=document.querySelector("#extensionsMenu"),a=document.querySelector("#extensionsMenuButton");e&&window.getComputedStyle(e).display!=="none"&&(a?a.click():e.style.display="none"),(!n.diskAvatarFetched||!n.diskAvatarSet||n.diskAvatarSet.size===0)&&wt().then(()=>{O(),Ct({force:!0})});const s=et(),r=dt();t?n.selectedAvatarId=t:(!n.selectedAvatarId||!s.some(i=>i.avatarId===n.selectedAvatarId))&&(n.selectedAvatarId=r||s[0]?.avatarId||null);let o=document.querySelector("#stm_pw_wardrobe_modal");o||(o=document.createElement("div"),o.id="stm_pw_wardrobe_modal",o.className="st-pw-modal-backdrop",document.body.appendChild(o)),Ht(o),Dt(o),o.classList.remove("st-pw-hidden"),Ct({force:!0})}function xa(t,e,a,s){if(!n.multiSelectMode)return"";const r=n.multiSelectedIds.size,o=r===0?"disabled":"";return`
    <div class="st-pw-multi-bar">
      <div class="st-pw-multi-bar-top">
        <span class="st-pw-multi-count">已选 <strong class="st-pw-multi-count-num">${r}</strong> 项</span>
        <div class="st-pw-multi-quick-btns">
          <button type="button" class="menu_button st-pw-mini-btn st-pw-multi-select-visible" title="全选当前列表中的所有可见人设（配合搜索框使用更高效）">全选当前</button>
          <button type="button" class="menu_button st-pw-mini-btn st-pw-multi-invert-visible" title="反选当前列表中的可见人设">反选</button>
          <button type="button" class="menu_button st-pw-mini-btn st-pw-multi-clear" ${o}>清空</button>
          <button type="button" class="menu_button st-pw-mini-btn st-pw-multi-exit">退出</button>
        </div>
      </div>

      <div class="st-pw-multi-bar-actions">
        <select class="text_pole st-pw-multi-select-ctrl st-pw-multi-group-select" ${o} title="将已勾选的 User 一次性批量加入或移出分组（支持同时属于多个分组）">
          <option value="">批量分组操作…</option>
          ${(t.groups||[]).map(i=>`<option value="add:${k(i)}">加入分组：${x(i)}</option>`).join("")}
          <option value="__new__">+ 新建分组并加入…</option>
          ${n.activeFilter.startsWith("group:")?`<option value="remove:${k(n.activeFilter.slice(6))}">— 从当前分组「${x(n.activeFilter.slice(6))}」移出 —</option>`:""}
          <option value="__ungroup__">— 清空所选的全部自定义分组 —</option>
        </select>

        <select class="text_pole st-pw-multi-select-ctrl st-pw-multi-char-select" ${o} title="将已勾选的 User 一次性绑定到角色卡或清空绑定">
          <option value="">批量角色绑定…</option>
          ${a?`<option value="${k(a)}">★ 绑到当前：${x(a)}</option>`:""}
          ${e.filter(i=>i.name!==a).map(i=>`<option value="${k(i.name)}">绑到角色：${x(i.name)}</option>`).join("")}
          <option value="__custom_char__">+ 手动输入角色名绑定…</option>
          <option value="__clear_all_chars__">— 清空所选的全部角色绑定 —</option>
        </select>

        <select class="text_pole st-pw-multi-select-ctrl st-pw-multi-book-select" ${o} title="为已勾选的 User 批量设置或解绑主世界书">
          <option value="">批量设世界书…</option>
          ${s.map(i=>`<option value="${k(i)}">设为主书：${x(i)}</option>`).join("")}
          <option value="__clear_book__">— 解绑主世界书 —</option>
        </select>

        <button type="button" class="menu_button st-pw-mini-btn st-pw-multi-fav-on" ${o} title="批量设为收藏">
          <i class="fa-solid fa-star"></i> 收藏
        </button>
        <button type="button" class="menu_button st-pw-mini-btn st-pw-multi-fav-off" ${o} title="批量取消收藏">
          <i class="fa-solid fa-star"></i> 取消收藏
        </button>
        <button type="button" class="menu_button st-pw-mini-btn st-pw-multi-export" ${o} title="将已勾选的多个 User（含头像、描述、随身设定、状态快照）一键打包导出为分享包">
          <i class="fa-solid fa-file-export"></i> 导出分享包
        </button>
        <button type="button" class="menu_button st-pw-mini-btn st-pw-multi-delete" ${o} title="批量删除已勾选人设（自动保护当前使用中人设与系统默认人设）">
          <i class="fa-solid fa-trash-can"></i> 删除
        </button>
      </div>
    </div>
  `}function At(t,e,{currentGroupName:a=""}={}){const s=!!n.multiSelectMode,r=s&&n.multiSelectedIds.has(t.avatarId),o=!s&&e===t.avatarId,i=t.meta.extraWorldbooks.filter(S=>S.enabled).length,c=t.meta.traits.filter(S=>S.enabled).length,d=Array.isArray(t.meta.presets)?t.meta.presets.length:0,m=kt(t.avatarId),u=m.charCount>0||m.chatCount>0||m.durationMs>0,b=Rt(t.avatarId),g=n.whitePlaceholderIds.has(t.avatarId)&&!n.resolvedExternalAvatars.has(t.avatarId)&&!Z().avatarUrlCache?.[t.avatarId];return`
    <div class="st-pw-persona-item ${s?"is-multi-mode":""} ${r?"is-multi-checked":""} ${o?"is-selected":""} ${t.isActive?"is-active-user":""}" data-avatar-id="${k(t.avatarId)}">
      ${s?`<input type="checkbox" class="st-pw-multi-check" data-avatar-id="${k(t.avatarId)}" ${r?"checked":""} aria-label="勾选 ${k(t.name)}" />`:""}
      <img class="st-pw-item-avatar b-loaded loaded ${g?"st-pw-placeholder-pending":""}" src="${k(t.avatarUrl)}" data-real-src="${k(t.avatarUrl)}" data-no-lazy="1" data-loaded="true" data-avatar-id="${k(t.avatarId)}" data-fallback-src="${k(b)}" decoding="async" alt="" />
      <div class="st-pw-item-main">
        <div class="st-pw-item-title-line">
          <span class="st-pw-item-name" title="${k(t.name)}">${x(t.name)}</span>
          ${t.title?`<span class="st-pw-tiny-tag" title="人设称号/副标题：${k(t.title)}">${x(t.title)}</span>`:""}
          ${wa(t.meta,{excludeGroup:a,maxVisible:1})}
          ${t.isLukerCharacterOnly?'<span class="st-pw-tiny-tag" title="Luker 角色卡专属人设 (Character Only)">卡内专属</span>':""}
        </div>
        <div class="st-pw-item-sub-line">
          ${t.lorebook?`<span class="st-pw-item-book">${x(t.lorebook)}</span>`:'<span class="st-pw-muted">未绑书</span>'}
          ${i?`<span>+${i}书</span>`:""}
          ${c?`<span>· ${c}设定</span>`:""}
          ${d?`<span>· ${d}快照</span>`:""}
          ${(t.meta.boundCharacters?.length||0)===1?`<span title="绑定角色：${k(t.meta.boundCharacters[0])}">· 绑:${x(t.meta.boundCharacters[0])}</span>`:(t.meta.boundCharacters?.length||0)>=2?`<span title="${k(t.meta.boundCharacters.join(" / "))}">· 绑${t.meta.boundCharacters.length}卡</span>`:""}
          ${u?`<span class="st-pw-usage-badge" title="已聊 ${m.charCount} 个角色卡 · ${m.chatCount} 个聊天档 · 累计 ${Ue(m.durationMs)}">· ${m.charCount}角/${m.chatCount}档/${Ne(m.durationMs)}</span>`:""}
        </div>
      </div>
      <div class="st-pw-item-actions">
        <button type="button" class="st-pw-fav-btn ${t.meta.favorite?"is-fav":""}" data-avatar-id="${k(t.avatarId)}" title="收藏">
          <i class="fa-${t.meta.favorite?"solid":"regular"} fa-star"></i>
        </button>
        ${t.isActive?'<span class="st-pw-active-label">当前</span>':s?"":`<button type="button" class="menu_button st-pw-mini-btn st-pw-use-persona-btn" data-avatar-id="${k(t.avatarId)}">使用</button>`}
      </div>
    </div>
  `}function mt(t,e){return e?[t.name,t.avatarId,t.description,t.lorebook,...nt(t.meta),t.meta.note,...t.meta.tags||[],...t.meta.boundCharacters||[],...(t.meta.extraWorldbooks||[]).map(a=>a.name),...(t.meta.traits||[]).map(a=>`${a.title} ${a.keywords}`)].join(" ").toLowerCase().includes(e):!0}function qa(t,e,a,s,r=!1){const o=t.filter(f=>f.isLukerCharacterOnly).length,i=t.length-o,c=t.filter(f=>f.meta.favorite).length,d=t.filter(f=>{const C=kt(f.avatarId);return C.chatCount>0||C.durationMs>0}).length;if(r){const f=(C,y,A)=>`<button type="button" class="st-pw-filter-pill ${n.activeFilter===C?"active":""}"
      data-filter="${C}" aria-pressed="${n.activeFilter===C}"><span>${y}</span><small>${A}</small></button>`;return`<div class="st-pw-group-tabs st-pw-four-filters">
      ${f("all","全部",t.length)}
      ${f("global","全局",i)}
      ${f("dedicated","卡内专属",o)}
      ${f("chatted","已聊过",d)}
    </div>`}const m=[];n.lastExcludedOrphanCount>0&&m.push(`已过滤 ${n.lastExcludedOrphanCount} 条无头像残留`),n.lastMergedDuplicateCount>0&&m.push(`已合并 ${n.lastMergedDuplicateCount} 条跨卡同名重复`);const u=e.find(f=>f.isCurrentChar)||null,b=e.filter(f=>!f.isCurrentChar),g=b.length>=2,S=n.activeFilter.startsWith("char:")&&(!u||n.activeFilter!==u.id);return`
    <div class="st-pw-group-tabs">
      <button type="button" class="st-pw-filter-pill ${n.activeFilter==="all"?"active":""}" data-filter="all" title="所有去重后的真实人设总数">
        全部 (${t.length})
      </button>
      ${o>0?`
            <button type="button" class="st-pw-filter-pill ${n.activeFilter==="global"?"active":""}" data-filter="global" title="全局人设列表中的人设数量（与 Luker 原生全局列表一致）">
              全局 (${i})
            </button>
            <button type="button" class="st-pw-filter-pill ${n.activeFilter==="dedicated"?"active":""}" data-filter="dedicated" title="Luker 中设为 Character Only 仅保存在角色卡内部的人设">
              卡内专属 (${o})
            </button>
          `:""}
      ${d>0?`
            <button type="button" class="st-pw-filter-pill ${n.activeFilter==="chatted"?"active":""}" data-filter="chatted" title="有过聊天档记录的 User">
              已聊过 (${d})
            </button>
          `:""}
      <button type="button" class="st-pw-filter-pill ${n.activeFilter==="fav"?"active":""}" data-filter="fav">
        收藏 (${c})
      </button>
      ${u?`
            <button type="button" class="st-pw-filter-pill ${n.activeFilter===u.id?"active":""}" data-filter="${k(u.id)}" title="当前打开角色绑定的 User">
              <i class="fa-solid fa-user-tag"></i> ${x(u.name)} (${u.members.length})
            </button>
          `:""}
      ${g?`
            <select class="text_pole st-pw-char-filter-select ${S?"is-active-select":""}" title="按绑定角色筛选 User（避免大量连线角色撑满屏幕）">
              <option value="all">按角色筛选 (${e.length})…</option>
              ${e.map(f=>`<option value="${k(f.id)}" ${n.activeFilter===f.id?"selected":""}>${f.isCurrentChar?"★ ":""}${x(f.name)} (${f.members.length})</option>`).join("")}
            </select>
          `:b.map(f=>`
                  <button type="button" class="st-pw-filter-pill ${n.activeFilter===f.id?"active":""}" data-filter="${k(f.id)}" title="角色绑定的 User 自动分组">
                    <i class="fa-solid fa-user-tag"></i> ${x(f.name)} (${f.members.length})
                  </button>
                `).join("")}
      ${(()=>{const f=zt(a),C=n.activeFilter.startsWith("group:")||n.activeFilter.startsWith("gparent:");return f.length<=3&&a.length<=4?f.map(y=>y.kind==="parent"?`
                  <button type="button" class="st-pw-filter-pill ${n.activeFilter===y.sectionId?"active":""}" data-filter="${k(y.sectionId)}" title="筛选大类「${k(y.parentName)}」及其全部子分组">
                    <i class="fa-solid fa-folder-open"></i> ${x(y.parentName)} (${y.uniqueCount})
                  </button>
                `:`
                  <button type="button" class="st-pw-filter-pill ${n.activeFilter===y.group.id?"active":""}" data-filter="${k(y.group.id)}">
                    ${x(y.group.name)} (${y.group.members.length})
                  </button>
                `).join(""):`
          <select class="text_pole st-pw-char-filter-select st-pw-group-filter-select ${C?"is-active-select":""}" title="按自定义大类或子分组筛选 User">
            <option value="all">按分组筛选 (${a.length})…</option>
            ${f.map(y=>{if(y.kind==="leaf")return`<option value="${k(y.group.id)}" ${n.activeFilter===y.group.id?"selected":""}>📁 ${x(y.group.name)} (${y.group.members.length})</option>`;const A=`<option value="${k(y.sectionId)}" ${n.activeFilter===y.sectionId?"selected":""}>📁 ${x(y.parentName)} · 全部 (${y.uniqueCount})</option>`,v=y.children.map(w=>`<option value="${k(w.group.id)}" ${n.activeFilter===w.group.id?"selected":""}>　├ 📂 ${x(w.childName)} (${w.group.members.length})</option>`).join("");return A+v}).join("")}
          </select>
        `})()}
      ${(e.length>0||a.length>0)&&s.length>0?`<button type="button" class="st-pw-filter-pill ${n.activeFilter==="ungrouped"?"active":""}" data-filter="ungrouped">未分组 (${s.length})</button>`:""}
    </div>
    ${m.length>0?`<div class="st-pw-dedup-notice">${x(m.join(" · "))}</div>`:""}
  `}function Pa(t,e,a,s,{searchable:r=!1,hideFieldLabel:o=!1}={}){const i=a.find(c=>c.id===e)||a[0];return`<div class="st-pw-choice-field">
    ${o?"":`<span class="st-pw-choice-label">${x(t)}</span>`}
    <details class="st-pw-choice">
      <summary aria-label="${k(t+"："+i.label)}">
        <span>${x(i.label)}</span><i class="fa-solid fa-chevron-down" aria-hidden="true"></i>
      </summary>
      <div class="st-pw-choice-list">
        ${r&&a.length>6?`<input class="st-pw-choice-search" type="search" aria-label="${k(t+"的选项")}" placeholder="搜索选项…" autocomplete="off">`:""}
        ${a.map(c=>`<button type="button" ${s}="${k(c.id)}"
          aria-pressed="${c===i}">${x(c.label)}</button>`).join("")}
      </div>
    </details>
  </div>`}function xs(t,e,a,s){const r=n.activeFilter,o=!["all","global","dedicated","chatted"].includes(r),i=zt(a),c=(u,b,g)=>`<button type="button" class="st-pw-filter-pill ${r===u?"active":""}"
    data-filter="${u}" aria-pressed="${r===u}">${b} (${g})</button>`,d=[{id:"all",label:`全部角色 (${e.length})`},...e.map(u=>({id:u.id,label:(u.isCurrentChar?"★ ":"")+u.name+" ("+u.members.length+")"}))],m=[{id:"all",label:`全部分组 (${a.length})`},...i.flatMap(u=>u.kind==="leaf"?[{id:u.group.id,label:u.group.name+" ("+u.uniqueCount+")"}]:[{id:u.sectionId,label:u.parentName+" · 全部 ("+u.uniqueCount+")"},...u.children.map(b=>({id:b.group.id,label:"　├ "+b.childName+" ("+b.group.members.length+")"}))])];return`<details class="st-pw-action-menu st-pw-quiet-menu st-pw-filter-menu ${o?"is-filtering":""}">
    <summary class="st-pw-quiet-icon st-pw-filter-trigger" aria-label="筛选"><i class="fa-solid fa-filter" aria-hidden="true"></i><span>筛选</span></summary>
    <div class="st-pw-action-menu-items st-pw-filter-card">
      <div class="st-pw-filter-heading"><strong>更多筛选</strong><button type="button" class="st-pw-filter-pill st-pw-filter-reset" data-filter="all">重置</button></div>
      <div class="st-pw-filter-field"><span>快捷标签</span><div class="st-pw-filter-chips">
        ${c("fav",'<i class="fa-solid fa-star" aria-hidden="true"></i> 收藏',t.filter(u=>u.meta.favorite).length)}
        ${c("ungrouped","未分组",s.length)}
      </div></div>
      ${Pa("按角色筛选",r,d,"data-pw-filter-choice",{searchable:!0})}
      ${Pa("按分组筛选",r,m,"data-pw-filter-choice",{searchable:!0})}
    </div>
  </details>`}function me(t,e,a=""){return`<details class="st-pw-action-menu st-pw-quiet-menu">
    <summary class="${a?"menu_button st-pw-mini-btn st-pw-primary-btn":"st-pw-quiet-icon"}" aria-label="${k(t)}" title="${k(t)}">${a||'<i class="fa-solid fa-ellipsis" aria-hidden="true"></i>'}</summary>
    <div class="st-pw-action-menu-items">${e}</div>
  </details>`}function qs(t,e){const a=zt(t),s=a.find(c=>c.kind==="parent"&&c.parentName===e),r=(c,d,m,u,b,g)=>`<button type="button" class="st-pw-quiet-icon ${g?"st-pw-move-parent-group-btn":"st-pw-move-group-btn"}"
      ${g?"data-parent-name":"data-group-name"}="${k(c)}" data-move-dir="${d}"
      aria-label="${k(m+" "+c)}" title="${m}" ${b?"":"disabled"}><i class="fa-solid fa-${u}" aria-hidden="true"></i></button>`,o=({name:c,label:d,count:m,index:u,total:b,isTop:g,group:S,children:f})=>{const C=S?.isSameNameGroup?"fa-solid fa-user-group":"fa-regular fa-folder";return`<div class="st-pw-folder-section st-pw-reorder-unit" data-pw-order-name="${k(c)}">
      <div class="st-pw-folder-header">
        <button type="button" class="st-pw-folder-title-wrap st-pw-drag-group"
          title="拖动以调整顺序，也可用方向键" aria-label="${k("拖动 "+d)}">
          <span class="st-pw-drag-dots" aria-hidden="true">⠿</span><i class="${C} st-pw-folder-icon" aria-hidden="true"></i>
          <span class="st-pw-folder-name">${x(d)}</span>
          <span class="st-pw-folder-count">${m}</span>
          ${S?.isSameNameGroup?'<span class="st-pw-tiny-tag st-pw-samename-tag">同名</span>':""}
          ${f?`<span class="st-pw-tiny-tag">${f}子组</span>`:""}
        </button>
        <div class="st-pw-folder-actions st-pw-sort-arrows">
          ${r(c,"top","置顶","angles-up",u>0,g)}
          ${r(c,"up","上移","arrow-up",u>0,g)}
          ${r(c,"down","下移","arrow-down",u<b-1,g)}
        </div>
      </div>
    </div>`},i=s?s.children.map((c,d)=>o({name:c.group.name,label:c.childName,count:c.group.members.length,index:d,total:s.children.length,group:c.group,isTop:!1})):a.map((c,d)=>o({name:c.key,label:c.key,count:c.uniqueCount,index:d,total:a.length,group:c.kind==="leaf"?c.group:c.directGroup,children:c.children?.length,isTop:!0}));return`<section class="st-pw-reorder-body" aria-label="调整分组顺序" data-pw-order-parent="${k(s?.parentName||"")}">
    <header class="st-pw-reorder-head"><strong>${s?x(s.parentName)+" · 子组顺序":"调整分组顺序"}</strong>
      <button type="button" class="menu_button st-pw-mini-btn st-pw-primary-btn st-pw-finish-reorder">完成</button>
    </header>
    <div class="st-pw-reorder-rows">${i.join("")||'<p class="st-pw-muted-hint">还没有可调整的分组。</p>'}</div>
  </section>`}function Ps(t){const e=t.querySelector(".st-pw-reorder-body"),a=e?.querySelector(".st-pw-reorder-rows");if(!a)return;const s=Array.from(a.children).filter(b=>b.hasAttribute("data-pw-order-name"));if(s.length<2)return;const r=e.dataset.pwOrderParent||"",o=(b,g,S)=>{const f=Z(),C=ye(f,!0),y=Xa(C,b.dataset.pwOrderName,g.dataset.pwOrderName,S,r);y.length===C.length&&y.some((A,v)=>A!==C[v])&&je(f,y)};let i=null,c=0;const d=()=>{if(!i)return;const b=a.getBoundingClientRect();if(i.x<b.left-20||i.x>b.right+20||i.y<b.top-24||i.y>b.bottom+24){i.target?.removeAttribute("data-pw-drop"),i.target=null;return}const g=s.filter(y=>y!==i.source),S=g.find(y=>y.getBoundingClientRect().bottom>=i.y)||g.at(-1);if(!S)return;const f=S.getBoundingClientRect(),C=i.y>(f.top+f.bottom)/2;S!==i.target&&i.target?.removeAttribute("data-pw-drop"),i.target=S,i.after=C,S.dataset.pwDrop=C?"after":"before"},m=()=>{if(!i||!a.isConnected||!i.moved){c=0;return}const b=a.getBoundingClientRect();if(i.x>=b.left-20&&i.x<=b.right+20&&i.y>=b.top-24&&i.y<=b.bottom+24){const g=Math.min(48,b.height/4);i.y<b.top+g?a.scrollTop-=8:i.y>b.bottom-g&&(a.scrollTop+=8),d()}c=requestAnimationFrame(m)},u=(b,g)=>{if(!i||b.pointerId!==i.id)return;g&&i.moved&&d();const S=i;i=null,cancelAnimationFrame(c),c=0,S.source.classList.remove("is-group-dragging"),S.target?.removeAttribute("data-pw-drop"),g&&S.moved&&S.target&&o(S.source,S.target,S.after)};for(const[b,g]of s.entries()){const S=g.querySelector(".st-pw-drag-group");S.addEventListener("pointerdown",f=>{i||f.button!==0||!f.isPrimary||(S.setPointerCapture(f.pointerId),i={id:f.pointerId,source:g,initial:f.clientY,x:f.clientX,y:f.clientY,moved:!1,target:null})}),S.addEventListener("pointermove",f=>{!i||f.pointerId!==i.id||(i.x=f.clientX,i.y=f.clientY,!i.moved&&Math.abs(i.y-i.initial)>=5&&(i.moved=!0,g.classList.add("is-group-dragging"),c=requestAnimationFrame(m)),i.moved&&d())}),S.addEventListener("pointerup",f=>u(f,!0)),S.addEventListener("pointercancel",f=>u(f,!1)),S.addEventListener("lostpointercapture",f=>u(f,!1)),S.addEventListener("keydown",f=>{const C=f.key==="ArrowUp"?s[b-1]:f.key==="ArrowDown"?s[b+1]:null;C&&(f.preventDefault(),f.stopPropagation(),o(g,C,f.key==="ArrowDown"),Array.from(t.querySelectorAll("[data-pw-order-name]")).find(y=>y.dataset.pwOrderName===g.dataset.pwOrderName)?.querySelector(".st-pw-drag-group")?.focus({preventScroll:!0}))})}}function Ma(t,e,a=!1){const s=t.sortBy||"default",r=t.viewMode||"standard",o=[{id:"default",label:"默认排序"},{id:"recent",label:"最近使用"},{id:"duration",label:"聊天时长"},{id:"chats",label:"聊天档数"},{id:"fav",label:"收藏优先"},{id:"name",label:"名称 A-Z"}],i=`<details class="st-pw-action-menu st-pw-quiet-menu st-pw-inline-sort">
    <summary aria-label="人设排序">${x(o.find(c=>c.id===s)?.label||"默认排序")}<i class="fa-solid fa-chevron-down" aria-hidden="true"></i></summary>
    <div class="st-pw-action-menu-items">${o.map(c=>`<button type="button" data-pw-sort-choice="${c.id}" aria-pressed="${c.id===s}">${c.label}</button>`).join("")}</div>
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
  `}function Na({mode:t="inline",compact:e=!1,customGroups:a=[],filterMenu:s="",searchId:r,charSelectId:o,hostChars:i,currentCharName:c,settings:d,sameNameBuckets:m=[]}){const u=t==="inline",b=u?"st-pw-inline-create-btn":"st-pw-modal-create-btn",g=u?"st-pw-inline-upload-btn":"st-pw-modal-upload-btn",S=u?"st-pw-inline-add-group-btn":"st-pw-add-group-btn";d.sortBy,d.viewMode;const f=Array.isArray(m)?m.length:0,C=`
    ${n.updateAvailable&&!n.updateDismissedThisSession?`
          <div class="st-pw-update-banner">
            <span class="st-pw-update-banner-text">
              <i class="fa-solid fa-bell"></i> 检测到 User 人设管理有新版本
            </span>
            <div class="st-pw-update-banner-actions">
              <button type="button" class="menu_button st-pw-mini-btn st-pw-primary-btn st-pw-do-self-update-btn" ${n.isUpdatingExtension?"disabled":""}>
                <i class="fa-solid fa-${n.isUpdatingExtension?"spinner fa-spin":"cloud-arrow-down"}"></i>
                ${n.isUpdatingExtension?"更新中…":"一键更新"}
              </button>
              <button type="button" class="st-pw-icon-btn st-pw-dismiss-update-btn" title="本次会话隐藏此更新条">
                <i class="fa-solid fa-xmark"></i>
              </button>
            </div>
          </div>
        `:""}
    <div class="st-pw-inline-left-top">
      <input type="text" id="${k(r)}" class="text_pole st-pw-sidebar-search" placeholder="搜索人设、分组、世界书…" value="${k(n.searchQuery)}" autocomplete="off" />
      <button type="button" class="menu_button st-pw-mini-btn st-pw-toggle-multi-btn ${n.multiSelectMode?"is-active-mode":""}" title="开启多选模式，批量移入分组、绑卡、绑世界书、导出分享包或删除">
        ${n.multiSelectMode?`完成${n.multiSelectedIds.size>0?` (${n.multiSelectedIds.size})`:""}`:"多选"}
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
      <button type="button" class="menu_button st-pw-mini-btn st-pw-scan-history-btn" ${n.isScanningHistory?"disabled":""} title="扫描全部历史聊天存档的使用时长与场次">
        <i class="fa-solid fa-${n.isScanningHistory?"spinner fa-spin":"chart-simple"}"></i> ${n.isScanningHistory?x(n.scanProgressText||"扫描中…"):"扫描统计"}
      </button>
      <button type="button" class="menu_button st-pw-mini-btn st-pw-toggle-samename-btn ${d.autoGroupSameName?"is-active-mode":""}" title="开启后，名字相同的多个人设（≥2 个同名）将自动归为一组">
        <i class="fa-solid fa-user-group"></i> 同名成组${f>0?` (${f})`:""}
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
      <select id="${k(o)}" class="text_pole st-pw-flex-select" title="选一个角色卡，把多个人设绑到它下面自动归为一组">
        <option value="">+ 按角色绑一组人设…</option>
        ${c?`<option value="${k(c)}">当前角色：${x(c)}</option>`:""}
        ${i.filter(_=>_.name!==c).map(_=>`<option value="${k(_.name)}">${x(_.name)}</option>`).join("")}
      </select>
    </div>
    </div>

    ${Ma(d,S)}
  `;if(!e)return C;const y=C.indexOf('<div class="st-pw-inline-left-top">'),A=document.createElement("template");A.innerHTML=C.slice(y);const v=_=>A.content.querySelector(_)?.outerHTML||"",w=_=>`<i class="fa-solid fa-${_}" aria-hidden="true"></i> `;return C.slice(0,y)+`<div class="st-pw-compact-search">
      ${w("magnifying-glass")}${v(".st-pw-sidebar-search")}
      ${me("新建菜单",v("."+b)+v("."+g),"+ 新建")}
    </div>
    <div class="st-pw-home-quick-actions">
      ${v(".st-pw-import-share-pack-btn")}
      ${v(".st-pw-toggle-multi-btn").replace(`>
        `,`>
        `+w("square-check"))}
      ${s}
      <div class="st-pw-organize-wrap">${me("整理人设",`
        <span class="st-pw-menu-section">分组整理</span>
        <button type="button" class="st-pw-toggle-samename-btn ${d.autoGroupSameName?"is-active-mode":""}" aria-pressed="${!!d.autoGroupSameName}">
          ${w("user-group")}<span>同名成组</span>${f?`<small>${f}</small>`:""}
        </button>
        <details class="st-pw-choice st-pw-organize-by-character">
          <summary>${w("link")}<span>按角色绑一组人设</span>${w("chevron-right")}</summary>
          <div class="st-pw-choice-list">${i.length?i.map(_=>`<button type="button" data-pw-bind-char="${k(_.name)}">${x(_.name===c?"当前角色："+_.name:_.name)}</button>`).join(""):'<span class="st-pw-choice-empty">暂无角色</span>'}</div>
        </details>
        <button type="button" class="st-pw-fold-all-btn">${w("arrows-up-down")}<span>全部收起</span></button>
        <button type="button" class="st-pw-open-reorder" ${a.length?"":"disabled"}>${w("sort")}<span>调整分组顺序</span></button>
        <span class="st-pw-menu-section">数据维护</span>
        <button type="button" class="st-pw-scan-history-btn st-pw-home-scan-btn" ${n.isScanningHistory?"disabled":""}>${w("chart-simple")}<span>扫描使用统计</span></button>
        <button type="button" class="st-pw-sync-cloud-avatars-btn">${w("rotate-right")}<span>刷新头像</span></button>
      `)}<span class="st-pw-scan-indicator" aria-hidden="true" hidden></span></div>
    </div>`}function Ct({force:t=!1}={}){const e=document.querySelector("#stm_pw_wardrobe_modal");if(!e||e.classList.contains("st-pw-hidden")||!t&&document.activeElement&&e.contains(document.activeElement)&&(document.activeElement.tagName==="INPUT"||document.activeElement.tagName==="TEXTAREA"||document.activeElement.tagName==="SELECT")&&document.activeElement.type!=="checkbox")return;const a=Z(),s=et(),r=He(),o=oe(),i=Tt()?.name||"",{characterGroups:c,customGroups:d,ungroupedMembers:m,sameNameBuckets:u}=Yt(s),b=s.find(P=>P.isActive)||null,g=s.find(P=>P.avatarId===n.selectedAvatarId)||b||s[0]||null;if(g&&n.selectedAvatarId!==g.avatarId&&(n.selectedAvatarId=g.avatarId),n.activeFilter.startsWith("char:")&&!c.some(P=>P.id===n.activeFilter)&&(n.activeFilter="all"),n.activeFilter.startsWith("group:")&&!d.some(P=>P.id===n.activeFilter)&&(n.activeFilter="all"),n.activeFilter.startsWith("gparent:")){const P=n.activeFilter.slice(8);d.some(I=>rt(I.name).parent===P)||(n.activeFilter="all")}const S=n.searchQuery.trim().toLowerCase(),f=b?b.meta:null,C=f?f.extraWorldbooks.filter(P=>P.enabled&&P.name):[],y=f?f.traits.filter(P=>P.enabled&&String(P.content||"").trim()):[],A=e.classList.contains("stm-embedded-wardrobe"),v=A?n.inlineOptions:null,w=v?.detail,_=A&&(n.wardrobeDetailPage||!!w),l=A&&!w&&n.wardrobeReorderParent!==null;if(w){const{avatarId:P,name:I,title:R,avatarUrl:G}=g??{};w.select(g?{avatarId:P,name:I,title:R,avatarUrl:G}:null)}const p=A?Ma(a,"st-pw-add-group-btn",!0):"",h=A?`<div class="st-pw-active-banner">
    <span class="st-pw-active-dot" aria-hidden="true"></span>
    ${b?`<button type="button" class="st-pw-active-persona-link" data-avatar-id="${k(b.avatarId)}"
      title="打开当前 User 详情">${x(b.name)}</button>`:"<strong>无</strong>"}
    <span class="st-pw-active-label">当前生效</span>
    <button type="button" class="st-pw-preview-active-prompt-btn" aria-label="生效预览">预览 <i class="fa-solid fa-chevron-right" aria-hidden="true"></i></button>
  </div>
  ${b?.lorebook||C.length||y.length?`<div class="st-pw-active-extras">
    ${b?.lorebook?`<span>世界书：${x(b.lorebook)}</span>
      <button type="button" class="st-pw-act-popup-book" data-book="${k(b.lorebook)}">条目</button>
      <button type="button" class="st-pw-act-jump-book" data-book="${k(b.lorebook)}">跳转</button>`:""}
    ${C.length||y.length?`<span>附加书 ${C.length} · 随身设定 ${y.length}</span>`:""}
  </div>`:""}`:"",$=`
    <div class="st-pw-wardrobe-dialog" role="dialog" aria-modal="true">
      ${A?"":`<div class="st-pw-modal-header">
        <div class="st-pw-header-left">
          ${A?"":'<span class="st-pw-modal-title">人设管理</span>'}
          <span class="st-pw-header-meta">当前生效：<strong>${x(b?b.name:"无")}</strong></span>
          ${b?.lorebook?`
                <span class="st-pw-header-divider">·</span>
                <span class="st-pw-header-meta">世界书：<strong>${x(b.lorebook)}</strong></span>
                <button type="button" class="menu_button st-pw-mini-btn st-pw-act-popup-book" data-book="${k(b.lorebook)}">条目</button>
                <button type="button" class="menu_button st-pw-mini-btn st-pw-act-jump-book" data-book="${k(b.lorebook)}">跳转</button>
              `:""}
          ${C.length||y.length?`<span class="st-pw-header-divider">·</span><span class="st-pw-header-meta">附加书 ${C.length} · 随身设定 ${y.length}</span>`:""}
        </div>
        <div class="st-pw-modal-header-actions">
          <button type="button" class="menu_button st-pw-mini-btn st-pw-preview-active-prompt-btn">生效预览</button>
          ${A?"":'<button type="button" class="menu_button st-pw-mini-btn st-pw-refresh-host-btn" title="同步列表"><i class="fa-solid fa-rotate"></i></button>'}
          <button type="button" class="menu_button st-pw-mini-btn st-pw-close-wardrobe-btn" title="关闭"><i class="fa-solid fa-xmark"></i> 关闭</button>
        </div>
      </div>`}

      <div class="st-pw-workbench ${_?"st-pw-show-detail":"st-pw-show-list"}${w?" st-pw-external-detail":""}"${n.desktopSidebarWidth?` style="--st-pw-sidebar-w:${n.desktopSidebarWidth}px"`:""}>
        <aside class="st-pw-sidebar" tabindex="-1" aria-label="人设列表">
          ${A?'<div class="st-pw-wardrobe-home-card">'+h:""}
          ${Na({mode:"modal",compact:A,customGroups:d,filterMenu:A?xs(s,c,d,m):"",searchId:"st_pw_search_input",charSelectId:"st_pw_create_char_group_select",hostChars:o,currentCharName:i,settings:a,sameNameBuckets:u})}

          ${qa(s,c,d,m,A)}
          ${A?`<div class="st-pw-scan-status" hidden>
            <div class="st-pw-scan-status-line"><i class="fa-solid fa-rotate-right" aria-hidden="true"></i>
              <span data-pw-scan-label role="status"></span><strong data-pw-scan-count></strong>
            </div><progress aria-label="扫描使用统计进度"></progress>
          </div></div>`:""}
          ${l?"":p}
          ${l?"":xa(a,o,i,r)}

          <!-- 分组树列表：同一角色下绑的多个 User 自动归在一组，自定义组也自动归在一组 -->
          <div class="st-pw-persona-list is-view-${k(a.viewMode||"standard")}" ${l?"hidden":""}>
            ${Wa(s,g?.avatarId,c,d,m,S,A)}
          </div>
          ${l?qs(d,n.wardrobeReorderParent):""}
        </aside>

        <div class="st-pw-column-resize" role="separator" aria-label="调整人设列表宽度" aria-orientation="vertical" tabindex="0"></div>
        <main class="st-pw-detail-pane">
          ${g?w?"<div data-st-pw-inline-detail></div>":Ns(g,r,o,i,a,!!v?.openAvatarRotation,A):'<div class="st-pw-empty-state">未选择 User</div>'}
        </main>
      </div>
    </div>
  `;if(e.childElementCount>0&&$===n.lastModalRenderedHtml)return;const E=e.querySelector(".st-pw-persona-list"),q=e.querySelector(".st-pw-detail-pane"),M=E?.clientHeight?E.scrollTop:n.savedModalListScrollTop,D=e.querySelector(".st-pw-reorder-rows")?.scrollTop||0,W=q?q.scrollTop:n.savedModalDetailScrollTop;n.lastModalRenderedHtml=$,e.wardrobePopoverCleanup?.(),e.innerHTML=$,w&&e.querySelector("[data-st-pw-inline-detail]")?.append(w.element),Dt(e),ta(e,g,s),Ps(e),We(e),Us(e),g&&v?.openAvatarRotation&&e.querySelectorAll(".st-pw-avatar-rotation-btn").forEach(P=>P.addEventListener("click",()=>{const I=P.closest("details");I&&(I.open=!1),v.openAvatarRotation(g.avatarId)}));const U=e.querySelector(".st-pw-persona-list"),z=e.querySelector(".st-pw-detail-pane"),tt=e.querySelector(".st-pw-reorder-rows");tt&&(tt.scrollTop=D),U&&(U.clientHeight&&(U.scrollTop=M),U.addEventListener("scroll",()=>{n.savedModalListScrollTop=U.scrollTop},{passive:!0})),z&&(z.scrollTop=W,z.addEventListener("scroll",()=>{n.savedModalDetailScrollTop=z.scrollTop},{passive:!0}))}function Ua(t,e,a){return`
    <div class="st-pw-batch-box">
      <div class="st-pw-batch-head">
        <span>勾选要归入「<strong>${x(e)}</strong>」的 User：</span>
        <button type="button" class="st-pw-link-btn st-pw-close-batch">完成</button>
      </div>
      <div class="st-pw-batch-list">
        ${a.map(s=>{const r=t==="character"?s.meta.boundCharacters.some(o=>o.toLowerCase()===e.toLowerCase()):Me(s.meta,e);return`
              <label class="st-pw-batch-item">
                <input type="checkbox" class="st-pw-batch-check" data-target-type="${k(t)}" data-target-name="${k(e)}" data-avatar-id="${k(s.avatarId)}" ${r?"checked":""} />
                <span>${x(s.name)}</span>
              </label>
            `}).join("")}
      </div>
    </div>
  `}function Xe(t,e,a=!1){const s=nt(t?.meta),r=(e.groups||[]).filter(o=>!s.includes(o));return`
    <div class="st-pw-char-chips-row st-pw-group-chips-row">
      ${s.length===0?a?"":'<span class="st-pw-muted" style="font-size:0.82rem;">未加入自定义分组</span>':s.map(o=>`
                  <span class="st-pw-char-chip st-pw-group-chip">
                    <span class="st-pw-group-chip-jump" data-group="${k(o)}" title="点击在左侧筛选该分组下的所有 User"><i class="fa-solid fa-folder" style="opacity:0.75;margin-right:3px;"></i>${x(o)}</span>
                    <button type="button" class="st-pw-chip-remove st-pw-group-chip-remove" data-group="${k(o)}" title="从分组「${k(o)}」移出">×</button>
                  </span>
                `).join("")}
      ${a?`<details class="st-pw-action-menu st-pw-quiet-menu st-pw-persona-groups">
        <summary class="st-pw-persona-add" aria-label="添加分组">+ 分组</summary>
        <div class="st-pw-action-menu-items">
          ${r.map(o=>`<button type="button" data-pw-detail-group="add:${k(o)}">${x(o)}</button>`).join("")}
          <button type="button" data-pw-detail-group="__new__">新建自定义分组</button>
          ${s.length>=2?'<button type="button" data-pw-detail-group="__clear_all__">清空所属分组</button>':""}
        </div>
      </details>`:`<select id="st_pw_detail_group" class="text_pole st-pw-char-add-select" title="将此 User 加入自定义分组（支持同时属于多个分组）">
        <option value="">+ 加入自定义分组…</option>
        ${r.map(o=>`<option value="add:${k(o)}">加入分组：${x(o)}</option>`).join("")}
        <option value="__new__">+ 新建自定义分组…</option>
        ${s.length>=2?`<option value="__clear_all__">— 清空所属分组 (${s.length}) —</option>`:""}
      </select>`}
    </div>
  `}function Et({mode:t="create_group",targetName:e="",presetParent:a="",preselectedIds:s=[],draftParent:r=void 0,draftCustomParent:o="",draftGroupName:i=void 0,onSaved:c=null}={}){const d=Z(),m=lt(et(),d.sortBy||"default"),u=String(e||"").trim(),b=String(a||"").split("/")[0].trim(),g=t==="create_group",S=t==="edit_group",f=t==="edit_group_meta",C=t==="edit_character",y=g||S||f,A=rt(u),v=cs(d).filter(L=>g?!0:A.isSubgroup||L!==u);b&&!v.includes(b)&&v.unshift(b),A.isSubgroup&&A.parent&&!v.includes(A.parent)&&v.unshift(A.parent);const w=r!==void 0?String(r):g?b:A.isSubgroup?A.parent:"",_=String(o||""),l=i!==void 0?String(i):g?"":A.isSubgroup?A.child:A.fullName,p=Se(m),h=new Set(s.filter(Boolean));if((S||f)&&u){const L=(A.isSubgroup?A.child:A.fullName).toLowerCase();for(const N of m)(Me(N.meta,u)||d.autoGroupSameName&&Je(N.name).toLowerCase()===L)&&h.add(N.avatarId)}else if(C&&u){const L=u.toLowerCase();for(const N of m)N.meta.boundCharacters.some(K=>K.toLowerCase()===L)&&h.add(N.avatarId)}const $=new Set(h);let E="",q="all",M="",D=[],W=document.querySelector("#st_pw_group_member_modal");W||(W=document.createElement("div"),W.id="st_pw_group_member_modal",W.className="st-pw-modal-backdrop st-pw-group-picker-backdrop",document.body.appendChild(W)),Ht(W),W.classList.remove("st-pw-hidden");const U=g?"新建分组并选择成员":f?`编辑分组「${u}」`:C?`管理角色「${u}」绑定的 User`:`编辑分组「${u}」与成员`,z=m.filter(L=>nt(L.meta).length===0).length,tt=m.filter(L=>L.meta.favorite).length,P=w==="__custom_parent__",I=!g&&A.isSubgroup?`上级大类：无（移出「${x(A.parent)}」，恢复为一级分组）`:"上级大类：无（作为一级独立分组）";W.innerHTML=`
    <div class="st-pw-group-picker-dialog ${f?"st-pw-gp-meta-only-dialog":""}" role="dialog" aria-modal="true" aria-label="${k(U)}">
      <div class="st-pw-modal-header">
        <div class="st-pw-header-left">
          <span class="st-pw-modal-title">${x(U)}</span>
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
                    <option value="" ${w?"":"selected"}>${I}</option>
                    ${v.map(L=>`<option value="${k(L)}" ${w===L?"selected":""}>📁 归入大类：${x(L)}</option>`).join("")}
                    <option value="__custom_parent__" ${P?"selected":""}>+ 新建上级大类…</option>
                  </select>
                  <input type="text" id="st_pw_gp_custom_parent" class="text_pole st-pw-gp-custom-parent ${P?"":"st-pw-hidden"}" placeholder="输入新大类名称（如：古风）…" value="${k(_)}" autocomplete="off" />
                </div>
                <div class="st-pw-gp-field-head">
                  <span class="st-pw-gp-field-label">分组名称</span>
                  <span class="st-pw-gp-path-preview"></span>
                </div>
                <input type="text" id="st_pw_gp_group_name" class="text_pole st-pw-gp-name-input" placeholder="${w&&!P?`在「${k(w)}」下输入子分组名称…`:"输入组名（也可直接写 大类/子组，如：古风/仙侠）…"}" value="${k(l)}" autocomplete="off" />
                <div class="st-pw-gp-name-err st-pw-hidden">请先填写分组名称</div>
                ${!f&&p.length>0?`
                      <div class="st-pw-gp-samename-bar">
                        <div class="st-pw-gp-samename-head">
                          <span><i class="fa-solid fa-user-group"></i> 发现同名 User（点名字一键填组名并勾选全部同名成员）：</span>
                          <button type="button" class="st-pw-link-btn st-pw-gp-auto-all-samename" title="将所有 ≥2 个同名的 User 直接按名字各自创建并保存为分组">一键全部按同名建组 (${p.length}组)</button>
                        </div>
                        <div class="st-pw-gp-samename-chips">
                          ${p.map(L=>`
                                <button type="button" class="st-pw-filter-pill st-pw-gp-samename-chip" data-samename="${k(L.name)}" title="填入组名「${k(L.name)}」并自动勾选这 ${L.members.length} 个同名 User">
                                  ${x(L.name)} (${L.members.length})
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
                  <input type="text" id="st_pw_gp_search" class="text_pole st-pw-gp-search-input" placeholder="搜索 User 名称、分组、标签、世界书或角色…" autocomplete="off" />
                  <button type="button" class="st-pw-gp-search-clear st-pw-hidden" title="清空搜索">×</button>
                </div>
              </div>

              <div class="st-pw-gp-toolbar-row">
                <div class="st-pw-group-tabs st-pw-gp-tabs">
                  <button type="button" class="st-pw-filter-pill active" data-gp-tab="all">全部 (${m.length})</button>
                  <button type="button" class="st-pw-filter-pill" data-gp-tab="checked">已选 (<span class="st-pw-gp-tab-checked-num">${$.size}</span>)</button>
                  <button type="button" class="st-pw-filter-pill" data-gp-tab="ungrouped">未分组 (${z})</button>
                  ${tt>0?`<button type="button" class="st-pw-filter-pill" data-gp-tab="fav">收藏 (${tt})</button>`:""}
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

      ${f?"":'<div class="st-pw-gp-list"></div>'}

      <div class="st-pw-gp-footer">
        ${f?`
              <button type="button" class="st-pw-link-btn st-pw-gp-switch-members" title="展开成员列表，顺便批量勾选或移出组内 User">
                <i class="fa-solid fa-user-plus"></i> 顺便增减组内 User (${$.size})
              </button>
            `:`<span class="st-pw-gp-selected-summary">当前已勾选 <strong class="st-pw-gp-count-num">${$.size}</strong> 个 User</span>`}
        <div class="st-pw-gp-footer-btns">
          <button type="button" class="menu_button st-pw-gp-cancel-btn">取消</button>
          <button type="button" class="menu_button st-pw-primary-btn st-pw-gp-confirm-btn"></button>
        </div>
      </div>
    </div>
  `;const R=W.querySelector(".st-pw-gp-list"),G=W.querySelector("#st_pw_gp_parent_select"),Y=W.querySelector("#st_pw_gp_custom_parent"),$t=W.querySelector(".st-pw-gp-quick-new-parent"),ft=W.querySelector(".st-pw-gp-path-preview"),at=W.querySelector("#st_pw_gp_group_name"),T=W.querySelector(".st-pw-gp-name-err"),H=W.querySelector("#st_pw_gp_search"),J=W.querySelector(".st-pw-gp-search-clear"),B=W.querySelector(".st-pw-gp-confirm-btn");function st(){if(!ft)return;let L="";G&&(G.value==="__custom_parent__"?L=String(Y?.value||"").replaceAll("/","·").trim():L=String(G.value||"").trim());const N=String(at?.value||"").trim();if(G?.value==="__custom_parent__"&&!L){ft.textContent=`待输入新大类名称 ▸ 📂 ${N.replaceAll("/","·")||"子分组"}`;return}if(L){ft.textContent=`保存后：📁 ${L} / 📂 ${N.replaceAll("/","·")||"子分组"}`;return}if(N.includes("/")){const K=rt(N);if(K.isSubgroup){ft.textContent=`保存后：📁 ${K.parent} / 📂 ${K.child}`;return}}ft.textContent=`保存后：📁 ${N||"未命名"}（一级分组）`}G?.addEventListener("change",()=>{const L=G.value==="__custom_parent__";Y?.classList.toggle("st-pw-hidden",!L),Y?.classList.remove("st-pw-input-invalid"),T?.classList.add("st-pw-hidden"),st(),L?Y?.focus():at&&(at.placeholder=G.value?`在「${G.value}」下输入子分组名称…`:"输入组名（也可直接写 大类/子组，如：古风/仙侠）…",at.focus())}),$t?.addEventListener("click",()=>{G&&(G.value="__custom_parent__",Y?.classList.remove("st-pw-hidden"),Y?.classList.remove("st-pw-input-invalid"),st(),Y?.focus())}),Y?.addEventListener("input",()=>{Y.classList.remove("st-pw-input-invalid"),T?.classList.add("st-pw-hidden"),st()}),Y?.addEventListener("keydown",L=>{L.key==="Enter"&&(L.preventDefault(),at&&!at.value.trim()?at.focus():B?.click())}),W.querySelectorAll(".st-pw-gp-samename-chip[data-samename]").forEach(L=>{L.addEventListener("click",()=>{const N=L.getAttribute("data-samename")||"";if(!N)return;const K=p.find(bt=>bt.keyLower===N.toLowerCase());if(at&&(at.value=N,at.classList.remove("st-pw-input-invalid"),T?.classList.add("st-pw-hidden"),st()),K){$.clear();for(const bt of K.members)$.add(bt.avatarId);pt()}})}),W.querySelector(".st-pw-gp-auto-all-samename")?.addEventListener("click",()=>{d.autoGroupSameName=!0;const{groupCount:L,memberCount:N}=gs(m),K=document.querySelector("#st_pw_auto_group_samename");K&&(K.checked=!0),Mt(),F(),L>0&&globalThis.toastr?.success?.(`已按同名自动创建/归并 ${L} 个分组（共整理 ${N} 个同名 User）`)}),W.querySelector(".st-pw-gp-switch-members")?.addEventListener("click",()=>{Et({mode:"edit_group",targetName:u,draftParent:G?G.value:"",draftCustomParent:Y?Y.value:"",draftGroupName:at?at.value:l,onSaved:c})});function ct(){if(G?.value==="__custom_parent__"&&!String(Y?.value||"").replaceAll("/","·").trim())return T&&(T.textContent="请先输入新上级大类名称（若不需要大类，可将下拉框切回「无」）",T.classList.remove("st-pw-hidden")),Y?.classList.add("st-pw-input-invalid"),Y?.focus(),globalThis.toastr?.warning?.("请先输入新上级大类名称"),null;const L=String(at?.value||"").trim();if(!L)return T&&(T.textContent="请先填写分组名称",T.classList.remove("st-pw-hidden")),at?.classList.add("st-pw-input-invalid"),at?.focus(),globalThis.toastr?.warning?.("请先输入分组名称"),null;let N="";G&&(G.value==="__custom_parent__"?N=String(Y?.value||"").replaceAll("/","·").trim():N=String(G.value||"").trim());const K=N?`${N}/${L.replaceAll("/","·").trim()}`:L;return Lt(K)||null}function it(){const L=E.trim().toLowerCase();return m.filter(N=>q==="checked"&&!$.has(N.avatarId)||q==="ungrouped"&&nt(N.meta).length>0||q==="fav"&&!N.meta.favorite?!1:mt(N,L))}function gt(){const L=$.size;W.querySelectorAll(".st-pw-gp-count-num, .st-pw-gp-tab-checked-num").forEach(N=>{N.textContent=String(L)}),W.querySelectorAll("[data-gp-tab]").forEach(N=>{N.classList.toggle("active",N.getAttribute("data-gp-tab")===q)}),B&&(g?B.innerHTML=L>0?`<i class="fa-solid fa-check"></i> 创建并加入 (${L})`:'<i class="fa-solid fa-folder-plus"></i> 创建空分组':f?B.innerHTML='<i class="fa-solid fa-check"></i> 保存修改':S?B.innerHTML=`<i class="fa-solid fa-check"></i> 保存修改 (${L})`:B.innerHTML=`<i class="fa-solid fa-check"></i> 保存成员 (${L})`)}function pt(){if(gt(),!R)return;const L=it();if(D=L.map(N=>N.avatarId),L.length===0){R.innerHTML=`<div class="st-pw-empty-state">${E.trim()?"没有匹配当前搜索词的 User，试试换个关键词":q==="checked"?"暂未勾选任何 User，切回「全部」点击任意行即可多选":"当前筛选下暂无 User"}</div>`;return}R.innerHTML=L.map(N=>{const K=$.has(N.avatarId),bt=Rt(N.avatarId),ht=nt(N.meta),_t=S&&u?ht.filter(fe=>fe!==u):ht,Nt=_t.slice(0,2),Ut=_t.length-Nt.length,te=Nt.map(fe=>`<span class="st-pw-tiny-tag">${S?`也在:${x(fe)}`:x(fe)}</span>`).join("")+(Ut>0?`<span class="st-pw-tiny-tag" title="${k(_t.join(" / "))}">+${Ut}组</span>`:""),Bt=N.meta.boundCharacters?.length||0,we=[];return we.push(N.lorebook?`<span class="st-pw-item-book">${x(N.lorebook)}</span>`:'<span class="st-pw-muted">未绑书</span>'),Bt>0&&we.push(`<span>· 绑${Bt}卡${Bt===1?`(${x(N.meta.boundCharacters[0])})`:""}</span>`),N.meta.tags?.length&&we.push(`<span class="st-pw-muted">· #${x(N.meta.tags.slice(0,2).join(" #"))}</span>`),`
          <div class="st-pw-gp-item ${K?"is-checked":""}" data-avatar-id="${k(N.avatarId)}">
            <input type="checkbox" class="st-pw-gp-check" data-avatar-id="${k(N.avatarId)}" ${K?"checked":""} aria-label="勾选 ${k(N.name)}" />
            <img class="st-pw-item-avatar st-pw-gp-avatar b-loaded loaded" src="${k(N.avatarUrl)}" data-real-src="${k(N.avatarUrl)}" data-no-lazy="1" data-loaded="true" data-avatar-id="${k(N.avatarId)}" data-fallback-src="${k(bt)}" decoding="async" alt="" />
            <div class="st-pw-item-main">
              <div class="st-pw-item-title-line">
                <span class="st-pw-item-name">${x(N.name)}</span>
                ${N.isActive?'<span class="st-pw-tiny-tag">当前</span>':""}
                ${te}
              </div>
              <div class="st-pw-item-sub-line">
                ${we.join(" ")}
              </div>
            </div>
          </div>
        `}).join(""),Dt(R)}function Xt(L,N,K=!1){if(!L||!R)return;const bt=typeof N=="boolean"?N:!$.has(L);if(K&&M&&M!==L){const ht=D.indexOf(M),_t=D.indexOf(L);if(ht!==-1&&_t!==-1){const[Nt,Ut]=ht<_t?[ht,_t]:[_t,ht];for(let te=Nt;te<=Ut;te++){const Bt=D[te];bt?$.add(Bt):$.delete(Bt)}}else bt?$.add(L):$.delete(L)}else bt?$.add(L):$.delete(L);if(M=L,q==="checked"&&!bt){const ht=R.scrollTop;pt(),R.scrollTop=ht;return}R.querySelectorAll(".st-pw-gp-item").forEach(ht=>{const _t=ht.getAttribute("data-avatar-id"),Nt=$.has(_t);ht.classList.toggle("is-checked",Nt);const Ut=ht.querySelector(".st-pw-gp-check");Ut&&Ut.checked!==Nt&&(Ut.checked=Nt)}),gt()}const Mt=()=>{W.classList.add("st-pw-hidden")};W.querySelector(".st-pw-gp-close-btn")?.addEventListener("click",Mt),W.querySelector(".st-pw-gp-cancel-btn")?.addEventListener("click",Mt),at?.addEventListener("input",()=>{T?.classList.add("st-pw-hidden"),at.classList.remove("st-pw-input-invalid"),st()}),at?.addEventListener("keydown",L=>{L.key==="Enter"&&(L.preventDefault(),g&&$.size===0&&H?H.focus():B?.click())});let Ie=!1;H?.addEventListener("compositionstart",()=>{Ie=!0}),H?.addEventListener("compositionend",L=>{Ie=!1,E=L.target.value||"",J?.classList.toggle("st-pw-hidden",!E),R&&(R.scrollTop=0),pt()}),H?.addEventListener("input",L=>{E=L.target.value||"",J?.classList.toggle("st-pw-hidden",!E),!Ie&&(R&&(R.scrollTop=0),pt())}),J?.addEventListener("click",()=>{E="",H&&(H.value="",H.focus()),J.classList.add("st-pw-hidden"),R&&(R.scrollTop=0),pt()}),W.querySelectorAll("[data-gp-tab]").forEach(L=>{L.addEventListener("click",()=>{const N=L.getAttribute("data-gp-tab")||"all";q!==N&&(q=N,R&&(R.scrollTop=0),pt())})}),W.querySelector(".st-pw-gp-select-visible")?.addEventListener("click",()=>{if(R){for(const L of D)$.add(L);R.querySelectorAll(".st-pw-gp-item").forEach(L=>{L.classList.add("is-checked");const N=L.querySelector(".st-pw-gp-check");N&&(N.checked=!0)}),gt()}}),W.querySelector(".st-pw-gp-clear-visible")?.addEventListener("click",()=>{if(R){for(const L of D)$.delete(L);if(q==="checked"){pt();return}R.querySelectorAll(".st-pw-gp-item").forEach(L=>{L.classList.remove("is-checked");const N=L.querySelector(".st-pw-gp-check");N&&(N.checked=!1)}),gt()}}),R?.addEventListener("click",L=>{const N=L.target.closest(".st-pw-gp-item");if(!N)return;const K=N.getAttribute("data-avatar-id");K&&(L.target.classList.contains("st-pw-gp-check")?Xt(K,L.target.checked,!!L.shiftKey):(L.preventDefault(),Xt(K,!$.has(K),!!L.shiftKey)))}),B?.addEventListener("click",async()=>{if(g){const L=ct();if(!L)return;d.groups.includes(L)||d.groups.push(L);for(const K of $)Gt(ot(K),L);const N=rt(L);if(Array.isArray(d.excludedAutoSameNames)){const K=new Set([L.toLowerCase(),(N.child||N.fullName).toLowerCase()]);d.excludedAutoSameNames=d.excludedAutoSameNames.filter(bt=>!K.has(String(bt||"").trim().toLowerCase()))}n.batchAssignTarget=null,N.isSubgroup&&n.collapsedSections.delete(`gparent:${N.parent}`),n.collapsedSections.delete(`group:${L}`),yt(),O(),j(),Mt(),F(),c?.(L,[...$]),globalThis.toastr?.success?.($.size>0?`已创建分组「${L}」并加入 ${$.size} 个 User`:`已创建分组「${L}」`);return}if(f&&u){const L=ct();if(!L)return;if(L===u){Mt();return}Pe(new Map([[u,L]]));const N=rt(L);n.batchAssignTarget=null,yt(),O(),j(),Mt(),F(),c?.(L,[...$]),globalThis.toastr?.success?.(!A.isSubgroup&&N.isSubgroup?`已将「${u}」归入大类「${N.parent}」`:A.isSubgroup&&!N.isSubgroup?`已将「${L}」移出大类，恢复为一级分组`:`已更新分组为「${L}」`);return}if(S&&u){const L=ct();if(!L)return;L!==u?Pe(new Map([[u,L]])):d.groups.includes(L)||d.groups.push(L);for(const K of m){const bt=ot(K.avatarId),ht=h.has(K.avatarId);$.has(K.avatarId)?Gt(bt,L):(L===u||ht)&&re(bt,L)}const N=rt(L);n.batchAssignTarget=null,N.isSubgroup&&n.collapsedSections.delete(`gparent:${N.parent}`),n.collapsedSections.delete(`group:${L}`),yt(),O(),j(),Mt(),F(),c?.(L,[...$]),globalThis.toastr?.success?.(`已保存分组「${L}」（共 ${$.size} 人）`);return}if(C&&u){B.disabled=!0;for(const L of m){const N=h.has(L.avatarId),K=$.has(L.avatarId);!N&&K?await xt(L.avatarId,u,{skipRefresh:!0}):N&&!K&&await Jt(L.avatarId,u,{skipRefresh:!0})}n.batchAssignTarget=null,n.collapsedSections.delete(`char:${u}`),yt(),O(),j(),Mt(),F(),c?.(u,[...$]),globalThis.toastr?.success?.(`已更新角色「${u}」绑定的 User（共 ${$.size} 人）`)}}),st(),pt(),requestAnimationFrame(()=>{P&&Y?Y.focus({preventScroll:!0}):(g||f)&&at?at.focus({preventScroll:!0}):H&&H.focus({preventScroll:!0})})}function Ms(t){const e=String(t||"").trim();if(!e)return;const a=et(),{customGroups:s}=Yt(a),r=new Map;for(const y of s){const A=rt(y.name);A.isSubgroup&&r.set(A.parent,(r.get(A.parent)||0)+1)}const o=s.filter(y=>{const A=rt(y.name);return A.isSubgroup&&A.parent===e}),i=s.filter(y=>!rt(y.name).isSubgroup&&y.name!==e&&!(r.get(y.name)>0)),c=[...o.map(y=>({fullName:y.name,displayName:rt(y.name).child,memberCount:y.members.length,wasChild:!0})),...i.map(y=>({fullName:y.name,displayName:y.name,memberCount:y.members.length,wasChild:!1}))],d=new Set(o.map(y=>y.name));let m=document.querySelector("#st_pw_group_member_modal");m||(m=document.createElement("div"),m.id="st_pw_group_member_modal",m.className="st-pw-modal-backdrop st-pw-group-picker-backdrop",document.body.appendChild(m)),Ht(m),m.classList.remove("st-pw-hidden");const u=`编辑大类文件夹「${e}」`;m.innerHTML=`
    <div class="st-pw-group-picker-dialog" role="dialog" aria-modal="true" aria-label="${k(u)}">
      <div class="st-pw-modal-header">
        <div class="st-pw-header-left">
          <span class="st-pw-modal-title">${x(u)}</span>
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
          <input type="text" id="st_pw_parent_edit_name" class="text_pole st-pw-gp-name-input" value="${k(e)}" placeholder="输入大类名称…" autocomplete="off" />
          <div class="st-pw-gp-name-err st-pw-hidden">请先填写大类名称</div>
        </div>
        <div class="st-pw-gp-subhint">
          勾选下方已有独立分组可一键并入此大类；取消勾选现有子分组可将其移回一级独立分组。
        </div>
      </div>

      <div class="st-pw-gp-list">
        ${c.length===0?'<div class="st-pw-empty-state">暂无可调整的子分组或独立分组</div>':c.map(y=>{const A=d.has(y.fullName);return`
                    <div class="st-pw-gp-item ${A?"is-checked":""}" data-folder-name="${k(y.fullName)}">
                      <input type="checkbox" class="st-pw-gp-check" data-folder-name="${k(y.fullName)}" ${A?"checked":""} />
                      <div class="st-pw-item-main">
                        <div class="st-pw-item-title-line">
                          <i class="fa-${y.wasChild?"solid fa-folder-tree":"regular fa-folder"}" style="opacity:0.8;"></i>
                          <span class="st-pw-item-name">${x(y.displayName)}</span>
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
  `;const b=()=>m.classList.add("st-pw-hidden");m.querySelector(".st-pw-gp-close-btn")?.addEventListener("click",b),m.querySelector(".st-pw-gp-cancel-btn")?.addEventListener("click",b);const g=m.querySelector("#st_pw_parent_edit_name"),S=m.querySelector(".st-pw-gp-name-err"),f=m.querySelector(".st-pw-gp-list"),C=m.querySelector(".st-pw-gp-count-num");g?.addEventListener("input",()=>{g.classList.remove("st-pw-input-invalid"),S?.classList.add("st-pw-hidden")}),f?.addEventListener("click",y=>{const A=y.target.closest(".st-pw-gp-item");if(!A)return;const v=A.getAttribute("data-folder-name");if(!v)return;const w=y.target.classList.contains("st-pw-gp-check")?y.target.checked:!d.has(v);y.target.classList.contains("st-pw-gp-check")||y.preventDefault(),w?d.add(v):d.delete(v),A.classList.toggle("is-checked",w);const _=A.querySelector(".st-pw-gp-check");_&&(_.checked=w),C&&(C.textContent=String(d.size))}),m.querySelector(".st-pw-gp-confirm-btn")?.addEventListener("click",()=>{const y=String(g?.value||"").replaceAll("/","·").trim();if(!y){S?.classList.remove("st-pw-hidden"),g?.classList.add("st-pw-input-invalid"),g?.focus(),globalThis.toastr?.warning?.("请填写大类名称");return}const A=new Map;if(y!==e){const v=Z();((v.groups||[]).includes(e)||Object.values(v.profiles||{}).some(w=>nt(w).includes(e)))&&A.set(e,y)}for(const v of c){const w=d.has(v.fullName);if(v.wasChild){const _=w?`${y}/${v.displayName}`:v.displayName;_!==v.fullName&&A.set(v.fullName,_)}else w&&A.set(v.fullName,`${y}/${v.displayName}`)}A.size>0&&Pe(A),n.activeFilter===`gparent:${e}`&&(n.activeFilter=d.size>0?`gparent:${y}`:"all"),n.collapsedSections.delete(`gparent:${y}`),yt(),O(),j(),b(),F(),globalThis.toastr?.success?.(`已保存大类「${y}」（共 ${d.size} 个子分组）`)}),requestAnimationFrame(()=>{g?.focus({preventScroll:!0})})}function Pt(t,e,a="",s=jt(t)){return`
    <button type="button" class="st-pw-right-block-toggle" data-block-id="${k(t)}" aria-expanded="${!s}" title="点击折叠或展开此栏">
      <i class="fa-solid fa-chevron-${s?"right":"down"} st-pw-folder-arrow"></i>
      <span class="st-pw-block-title">${x(e)}</span>
      ${s&&a?`<span class="st-pw-block-summary-pill">${x(a)}</span>`:""}
    </button>
  `}function ja(t,e,a=""){const s=Array.isArray(t?.meta?.boundCharacters)?t.meta.boundCharacters:[],r=String(a||"").toLowerCase(),o=[...s].sort((u,b)=>{const g=r&&u.toLowerCase()===r,S=r&&b.toLowerCase()===r;return g!==S?g?-1:1:0}),i=o.length,c=n.expandedBoundCharsForAvatar.has(t.avatarId),d=i>xe&&!c,m=d?o.slice(0,xe):o;return`
    <div class="st-pw-char-chips-row">
      ${i===0?'<span class="st-pw-muted" style="font-size:0.82rem;">未绑定角色</span>':m.map(u=>`
                  <span class="st-pw-char-chip">
                    <span class="st-pw-char-chip-jump" data-char="${k(u)}" title="点击在左侧筛选该角色组下的所有 User">${x(u)}</span>
                    <button type="button" class="st-pw-chip-remove" data-char="${k(u)}" title="移出该角色组">×</button>
                  </span>
                `).join("")}
      ${i>xe?`
            <button type="button" class="menu_button st-pw-mini-btn st-pw-toggle-all-bound-chars" data-avatar-id="${k(t.avatarId)}">
              ${d?`展开全部 ${i} 个 ▾`:`收起 (${i}) ▴`}
            </button>
          `:""}
      ${i>=2?`
            <button type="button" class="menu_button st-pw-mini-btn st-pw-clear-persona-chars-btn" data-avatar-id="${k(t.avatarId)}" title="一键清空此 User 绑定的全部角色卡">
              清空绑定 (${i})
            </button>
          `:""}
      <select id="st_pw_bind_char_select" class="text_pole st-pw-char-add-select">
        <option value="">+ 选择角色卡加入该角色组…</option>
        ${e.map(u=>`<option value="${k(u.name)}">${x(u.name)}</option>`).join("")}
        <option value="__custom__">手动输入角色名…</option>
      </select>
    </div>
  `}function Ra(t,e=jt("right:stats")){const a=kt(t.avatarId),s=`${a.charCount}角 · ${a.chatCount}档 · ${Ne(a.durationMs)}`;return`
    <div class="st-pw-block ${e?"is-block-collapsed":""}">
      <div class="st-pw-block-header">
        ${Pt("right:stats","使用足迹统计",s,e)}
        <div class="st-pw-inline-header-btns">

          ${!e&&a.byCharacter.length>0?`
                <button type="button" class="menu_button st-pw-mini-btn st-pw-toggle-stats-detail-btn">
                  ${n.showStatsDetail?"收起明细":"角色明细"}
                </button>
              `:""}
          ${!e&&(a.chatCount>0||a.durationMs>0)?`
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
                <strong class="st-pw-stat-val">${a.charCount} <small>个</small></strong>
              </div>
              <div class="st-pw-stat-cell">
                <span class="st-pw-stat-label">聊天档数</span>
                <strong class="st-pw-stat-val">${a.chatCount} <small>个档</small></strong>
              </div>
              <div class="st-pw-stat-cell">
                <span class="st-pw-stat-label">互动消息</span>
                <strong class="st-pw-stat-val">${a.totalMsgs} <small>条</small></strong>
              </div>
              <div class="st-pw-stat-cell">
                <span class="st-pw-stat-label">累计聊天时长</span>
                <strong class="st-pw-stat-val">${x(Ue(a.durationMs))}</strong>
              </div>
            </div>

            ${n.showStatsDetail&&a.byCharacter.length>0?`
                  <div class="st-pw-compact-rows">
                    ${a.byCharacter.map(r=>`
                          <div class="st-pw-compact-row">
                            <span class="st-pw-row-main-text"><strong>${x(r.charName)}</strong></span>
                            <span class="st-pw-muted" style="font-size:0.8rem;">${r.chatCount} 个档 · ${r.userMsgs+r.aiMsgs} 条消息 · ${x(Ue(r.durationMs))}</span>
                          </div>
                        `).join("")}
                  </div>
                `:""}
          `}
    </div>
  `}function Oa(t,e=jt("right:presets")){const a=t.meta,s=Array.isArray(a.presets)?a.presets:[];return`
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
                ${s.map(r=>{const o=a.activePresetId===r.id,i=Array.isArray(r.extraWorldbooks)?r.extraWorldbooks.filter(u=>u.enabled).length:0,c=Array.isArray(r.traits)?r.traits.filter(u=>u.enabled).length:0,d=r.primaryEntryStates&&typeof r.primaryEntryStates=="object"?Object.values(r.primaryEntryStates).filter(u=>u&&!u.disable).length:null,m=[r.lorebook?`${r.lorebook}${d!==null?`(${d}条开)`:""}`:"无主书"];return i&&m.push(`+${i}书`),c&&m.push(`${c}设定`),m.push(`${String(r.description||"").length}字`),`
                      <div class="st-pw-compact-row ${o?"is-active-preset":""}" data-preset-id="${k(r.id)}">
                        <span class="st-pw-mode-tag ${o?"is-constant":"is-keyword"} st-pw-apply-preset-btn" data-preset-id="${k(r.id)}" title="点击切换到此状态快照">
                          <span class="st-pw-dot"></span>${o?"当前快照":"快照"}
                        </span>
                        <span class="st-pw-row-main-text st-pw-apply-preset-btn" data-preset-id="${k(r.id)}" title="点击切换到此状态快照">
                          <strong>${x(r.name)}</strong>
                          <small class="st-pw-muted"> · ${x(m.join(" · "))}</small>
                        </span>
                        <button type="button" class="menu_button st-pw-mini-btn st-pw-apply-preset-btn" data-preset-id="${k(r.id)}" title="一键恢复此快照的描述、世界书条目开关与随身设定">
                          切换
                        </button>
                        <button type="button" class="menu_button st-pw-mini-btn st-pw-overwrite-preset-btn" data-preset-id="${k(r.id)}" title="用当前最新状态覆盖更新此快照">
                          更新
                        </button>
                        <button type="button" class="menu_button st-pw-mini-btn st-pw-preset-to-variant-btn" data-preset-id="${k(r.id)}" title="将此快照直接派生为一个新的独立 User 人设">
                          派生User
                        </button>
                        <button type="button" class="st-pw-icon-btn st-pw-delete-preset-btn" data-preset-id="${k(r.id)}" title="删除此快照">
                          <i class="fa-solid fa-xmark"></i>
                        </button>
                      </div>
                    `}).join("")}
              </div>
            `}
    </div>
  `}function Da(t){return(t||[]).map(e=>`<span class="st-pw-persona-tag-chip">
    <span>${x(e)}</span><button type="button" class="st-pw-remove-persona-tag" data-tag="${k(e)}"
      aria-label="${k("移除标签 "+e)}">×</button></span>`).join("")}function Ns(t,e,a,s,r,o=!1,i=!1){const c=t.meta,d=['<option value="">— 未绑定 —</option>',...e.map(P=>`<option value="${k(P)}" ${t.lorebook===P?"selected":""}>${x(P)}</option>`)].join(""),m=s&&c.boundCharacters.some(P=>P.toLowerCase()===s.toLowerCase()),u=a.filter(P=>!c.boundCharacters.some(I=>I.toLowerCase()===P.name.toLowerCase())),b=P=>i?!n.wardrobeExpandedBlocks?.has(P):jt(P),g=b("right:binding"),S=b("right:worldbooks"),f=b("right:traits"),C=jt("right:desc"),y=c.extraWorldbooks.filter(P=>P.enabled).length,A=c.traits.filter(P=>P.enabled).length,v=i&&n.wardrobeDraft?.id===t.avatarId?n.wardrobeDraft:null,w=!!v?.noteTab,_=v?.desc??t.description??"",l=v?.note??c.note??"",p=`<section class="st-pw-profile-editor" data-persona="${k(t.avatarId)}">
    <div class="st-pw-profile-editor-top">
      <div class="st-pw-editor-tabs" role="group" aria-label="编辑内容">
        <button type="button" data-st-pw-editor-tab="description" aria-pressed="${!w}">人设描述</button>
        <button type="button" data-st-pw-editor-tab="note" aria-pressed="${w}">私密备注</button>
      </div>
      <button type="button" id="st_pw_save_base_desc_btn" class="menu_button st-pw-mini-btn">保存</button>
    </div>
    <textarea id="st_pw_base_description" class="text_pole" rows="6" aria-label="人设描述" placeholder="发送给 AI 的基础人设描述…" ${w?"hidden":""}>${x(_)}</textarea>
    <textarea id="st_pw_private_note" class="text_pole" rows="6" aria-label="私密备注" placeholder="仅自己可见，不发给 AI…" ${w?"":"hidden"}>${x(l)}</textarea>
  </section>`,h=i?kt(t.avatarId):null,$=`<img class="st-pw-detail-avatar b-loaded loaded" src="${k(t.avatarUrl)}" data-real-src="${k(t.avatarUrl)}" data-no-lazy="1" data-loaded="true" data-avatar-id="${k(t.avatarId)}" data-fallback-src="${k(Rt(t.avatarId))}" decoding="async" alt="" />`,E="",q=t.isActive||t.avatarId==="user-default.png"||t.avatarId.startsWith("luker_dedicated__"),M=(P,I,R,G="")=>`<button type="button" class="${P}" ${G}>
    <i class="fa-solid fa-${I}" aria-hidden="true"></i><span>${R}</span></button>`,D=M("st-pw-change-avatar-btn","camera","更换头像",`data-avatar-id="${k(t.avatarId)}"`),W=o?M("st-pw-avatar-rotation-btn","images","头像轮换"):"",U=M("st-pw-export-persona-btn","file-export","导出人设",`data-avatar-id="${k(t.avatarId)}"`)+M("st-pw-copy-persona-file","clipboard","复制文件名",`data-avatar-id="${k(t.avatarId)}"`)+M("st-pw-delete-persona-btn st-pw-danger","trash-can","删除人设",`data-avatar-id="${k(t.avatarId)}" ${q?'disabled title="当前使用中或受保护的人设不可删除"':""}`),z=t.isActive?'<span class="st-pw-current-pill">当前使用中</span>':`<button type="button" class="menu_button st-pw-primary-btn st-pw-detail-switch-btn" data-avatar-id="${k(t.avatarId)}">切换为此 User</button>`,tt=`
    <div class="st-pw-persona-detail-nav">
      <button type="button" class="st-pw-detail-back"><i class="fa-solid fa-chevron-left" aria-hidden="true"></i> 人设衣柜</button>
      ${me("更多人设操作",D+W+U)}
    </div>
    <section class="st-pw-profile-hero">
      <button type="button" class="st-pw-change-avatar-btn st-pw-avatar-trigger st-pw-hero-avatar"
        data-avatar-id="${k(t.avatarId)}" aria-label="点击头像更换头像">
        ${$}<span class="st-pw-camera-mark" aria-hidden="true"><i class="fa-solid fa-camera"></i></span>
      </button>
      <div class="st-pw-hero-info">
        <div class="st-pw-detail-name"><strong>${x(t.name)}</strong>${E}</div>
        <div class="st-pw-hero-statline">已绑 ${c.boundCharacters.length} 卡 · ${h?.charCount??0}角 / ${h?.chatCount??0}档</div>
        <div class="st-pw-hero-chips">
          ${Xe(t,r,!0)}
          <div class="st-pw-persona-tag-list">${Da(c.tags)}</div>
          <button type="button" class="st-pw-persona-add st-pw-persona-add-tag" aria-expanded="false">+ 标签</button>
        </div>
      </div>
      <input type="text" class="st-pw-persona-tag-input text_pole" hidden aria-label="添加标签" autocomplete="off"
        placeholder="输入标签，逗号分隔，如：古风，现代" />
      <div class="st-pw-hero-switch">${z}</div>
    </section>`;return`
    ${i?tt:`
      <div class="st-pw-detail-top">
        <div class="st-pw-detail-user-row">
          ${$}
          <div class="st-pw-detail-user-info">
            <div class="st-pw-detail-name-line">
              <span class="st-pw-detail-name"><strong>${x(t.name)}</strong>${E}</span>
              <span class="st-pw-mono-id">${x(t.avatarId)}</span>
              ${D}${W}${U}
            </div>
            <div class="st-pw-detail-meta-inputs">
              <input type="text" id="st_pw_detail_tags" class="text_pole" placeholder="标签 (逗号分隔)" value="${k(c.tags.join(", "))}" />
            </div>
            ${Xe(t,r)}
          </div>
          <div>${z}</div>
        </div>
      </div>`}

    ${i?p+'<section class="st-pw-profile-settings">':""}

    <!-- 世界书绑定 -->
    <div class="st-pw-block ${S?"is-block-collapsed":""}">
      <div class="st-pw-block-header">
        ${Pt("right:worldbooks","世界书绑定",`${t.lorebook?`主:${t.lorebook}`:"未绑主书"}${y?` · +${y}书`:""}`,S)}
      </div>
      ${S?"":`
            <div class="st-pw-wb-bind-row">
              <span class="st-pw-field-label">主世界书</span>
              <select id="st_pw_primary_book_select" class="text_pole st-pw-flex-select">
                ${d}
              </select>
              <button type="button" class="menu_button st-pw-act-popup-book" data-book="${k(t.lorebook)}" ${t.lorebook?"":"disabled"}>
                查看条目
              </button>
              <button type="button" class="menu_button st-pw-act-jump-book" data-book="${k(t.lorebook)}" ${t.lorebook?"":"disabled"}>
                跳转编辑器
              </button>
            </div>

            <div class="st-pw-wb-bind-row">
              <span class="st-pw-field-label">附加书</span>
              <select id="st_pw_add_extra_book_select" class="text_pole st-pw-flex-select">
                <option value="">添加额外关联世界书…</option>
                ${e.filter(P=>P!==t.lorebook&&!c.extraWorldbooks.some(I=>I.name===P)).map(P=>`<option value="${k(P)}">${x(P)}</option>`).join("")}
              </select>
              <button type="button" id="st_pw_add_extra_book_btn" class="menu_button">添加</button>
            </div>

            ${c.extraWorldbooks.length>0?`
                  <div class="st-pw-compact-rows">
                    ${c.extraWorldbooks.map((P,I)=>`
                          <div class="st-pw-compact-row ${P.enabled?"":"is-disabled"}" data-idx="${I}">
                            <input type="checkbox" class="st-pw-toggle-extra-book" data-idx="${I}" ${P.enabled?"checked":""} />
                            <span class="st-pw-row-main-text">${x(P.name)}</span>
                            <button type="button" class="menu_button st-pw-mini-btn st-pw-act-popup-book" data-book="${k(P.name)}">条目</button>
                            <button type="button" class="menu_button st-pw-mini-btn st-pw-act-jump-book" data-book="${k(P.name)}">跳转</button>
                            <button type="button" class="st-pw-icon-btn st-pw-remove-extra-book" data-idx="${I}" title="移除"><i class="fa-solid fa-xmark"></i></button>
                          </div>
                        `).join("")}
                  </div>
                `:""}
          `}
    </div>

    <!-- 随身设定 -->
    <div class="st-pw-block ${f?"is-block-collapsed":""}">
      <div class="st-pw-block-header">
        ${Pt("right:traits","随身设定",`${A} / ${c.traits.length} 启用`,f)}
        ${f?"":'<button type="button" id="st_pw_add_trait_btn" class="menu_button st-pw-mini-btn">+ 添加设定</button>'}
      </div>
      ${f?"":c.traits.length===0?'<div class="st-pw-muted-hint">可添加随该 User 独立开关的补充设定片段（支持常驻或关键词触发）。</div>':`
              <div class="st-pw-compact-rows">
                ${c.traits.map((P,I)=>{const R=n.expandedTraitIdx===I,G=P.triggerMode==="keyword";return`
                      <div class="st-pw-trait-row ${P.enabled?"":"is-disabled"}" data-idx="${I}">
                        <div class="st-pw-compact-row">
                          <input type="checkbox" class="st-pw-trait-enable" data-idx="${I}" ${P.enabled?"checked":""} />
                          <button type="button" class="st-pw-mode-tag ${G?"is-keyword":"is-constant"} st-pw-trait-toggle-mode" data-idx="${I}" title="点击切换常驻 / 关键词">
                            <span class="st-pw-dot"></span>${G?"关键词":"常驻"}
                          </button>
                          <span class="st-pw-row-main-text st-pw-trait-expand" data-idx="${I}">
                            ${x(P.title||`设定 #${I+1}`)}
                            ${G&&P.keywords?`<small class="st-pw-muted"> (${x(P.keywords)})</small>`:""}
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
                                  <input type="text" class="text_pole st-pw-trait-title" data-idx="${I}" placeholder="标题" value="${k(P.title)}" />
                                  <input type="text" class="text_pole st-pw-trait-keywords" data-idx="${I}" placeholder="触发关键词（逗号分隔，仅关键词模式生效）" value="${k(P.keywords||"")}" />
                                </div>
                                <textarea class="text_pole st-pw-trait-content" data-idx="${I}" rows="4" placeholder="设定内容…">${x(P.content||"")}</textarea>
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
        ${Pt("right:binding","绑定角色卡",`已绑 ${c.boundCharacters.length} 卡`,g)}
        ${s&&!m&&(!i||!g)?`<button type="button" id="st_pw_bind_current_char_btn" class="menu_button st-pw-mini-btn" data-char="${k(s)}">+ 绑到当前角色「${x(s)}」</button>`:""}
      </div>
      ${g?"":ja(t,u,s)}
    </div>

    <!-- 变体克隆 & 状态快照预设 -->
    ${Oa(t,b("right:presets"))}

    <!-- 使用足迹统计 -->
    ${Ra(t,b("right:stats"))}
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
                <textarea id="st_pw_base_description" class="text_pole" rows="6" placeholder="发送给 AI 的基础人设描述…">${x(t.description)}</textarea>
              </div>
              <div>
                <label class="st-pw-sub-label">私密备注（仅自己可见，不发给 AI）</label>
                <textarea id="st_pw_private_note" class="text_pole" rows="6" placeholder="备注适用角色卡或剧情线…">${x(c.note)}</textarea>
              </div>
            </div>
          `}
    </div>`}
  `}function Us(t){if(n.editorResizeObserver?.disconnect(),n.editorResizeObserver=null,!t.closest(".stn-wardrobe-resizable")||!window.matchMedia("(min-width: 1001px) and (pointer: fine)").matches)return;const e=t.querySelector("#st_pw_base_description"),a=t.querySelector(".st-pw-detail-pane");if(!e||!a)return;let s=e.style.height;n.editorResizeObserver=new MutationObserver(()=>{const r=e.style.height;if(r===s)return;const o=parseFloat(s)||0;if(s=r,!(parseFloat(r)>o)||!e.isConnected)return;const i=Math.ceil(e.getBoundingClientRect().bottom-a.getBoundingClientRect().bottom+12);i>0&&e.dispatchEvent(new CustomEvent("stm:wardrobe-editor-grow",{bubbles:!0,detail:i}))}),n.editorResizeObserver.observe(e,{attributes:!0,attributeFilter:["style"]})}function ta(t,e,a){const s=Z(),r=()=>{It({forceRight:!0}),Ct({force:!0})},o=l=>{if(!l)return;if(t.classList.contains("stm-embedded-wardrobe")){n.wardrobeDetailPage=!0,n.wardrobeListRow=l,n.wardrobeListScrollers=[];for(let h=t.parentElement;h&&h!==document.body;h=h.parentElement)/(auto|scroll)/.test(getComputedStyle(h).overflowY)&&n.wardrobeListScrollers.push([h,h.scrollTop])}n.selectedAvatarId=l,n.expandedTraitIdx=null,n.savedModalDetailScrollTop=0,t.querySelector(".st-pw-detail-pane")&&(t.querySelector(".st-pw-detail-pane").scrollTop=0),Ct({force:!0});const p=t.querySelector(".st-pw-detail-back");p?.getClientRects().length&&(n.wardrobeListScrollers.forEach(([h])=>{h.scrollTop=0}),p.focus({preventScroll:!0}))};t.querySelector(".st-pw-active-persona-link")?.addEventListener("click",l=>o(l.currentTarget.dataset.avatarId)),t.querySelector(".st-pw-detail-back")?.addEventListener("click",()=>{n.wardrobeDetailPage=!1,n.wardrobeDraft&&n.wardrobeDraft.desc===e?.description&&n.wardrobeDraft.note===(e?.meta.note||"")&&(n.wardrobeDraft=null),Ct({force:!0}),n.wardrobeListScrollers?.forEach(([l,p])=>{l.isConnected&&(l.scrollTop=p)}),t.querySelector(".st-pw-sidebar")?.focus({preventScroll:!0})}),t.querySelectorAll(".st-pw-open-reorder").forEach(l=>{l.addEventListener("click",()=>{n.wardrobeReorderParent=l.dataset.orderParent||"",Ct({force:!0}),t.querySelector(".st-pw-finish-reorder")?.focus({preventScroll:!0})})}),t.querySelector(".st-pw-finish-reorder")?.addEventListener("click",()=>{n.wardrobeReorderParent=null,Ct({force:!0})});const i=t.querySelector(".st-pw-column-resize");if(i){const l=i.parentElement,p=l.querySelector(".st-pw-sidebar"),h=$=>{n.desktopSidebarWidth=Math.round(Math.max(260,Math.min(l.clientWidth-410,$))),l.style.setProperty("--st-pw-sidebar-w",`${n.desktopSidebarWidth}px`)};i.addEventListener("pointerdown",$=>{$.button===0&&($.preventDefault(),i.setPointerCapture($.pointerId))}),i.addEventListener("pointermove",$=>{i.hasPointerCapture($.pointerId)&&h($.clientX-l.getBoundingClientRect().left)}),i.addEventListener("keydown",$=>{["ArrowLeft","ArrowRight"].includes($.key)&&($.preventDefault(),h(p.clientWidth+($.key==="ArrowRight"?24:-24)))})}t.querySelector(".st-pw-close-wardrobe-btn")?.addEventListener("click",()=>{t.classList.add("st-pw-hidden")}),t.querySelectorAll(".st-pw-do-self-update-btn").forEach(l=>{l.addEventListener("click",async p=>{p.stopPropagation(),await Vs()})}),t.querySelectorAll(".st-pw-dismiss-update-btn").forEach(l=>{l.addEventListener("click",p=>{p.stopPropagation(),n.updateDismissedThisSession=!0,O(),r()})}),t.querySelectorAll(".st-pw-manual-check-update-btn").forEach(l=>{l.addEventListener("click",async p=>{p.stopPropagation(),await Gs({manual:!0})})}),t.querySelector(".st-pw-refresh-host-btn")?.addEventListener("click",async()=>{await wt(),await Ge({manual:!0})}),t.querySelector(".st-pw-modal-create-btn")?.addEventListener("click",()=>{document.querySelector("#create_dummy_persona")?.click()}),t.querySelector(".st-pw-modal-upload-btn")?.addEventListener("click",async()=>{await Ye({targetAvatarId:""})}),t.querySelectorAll(".st-pw-sort-select").forEach(l=>{l.addEventListener("change",p=>{s.sortBy=p.target.value||"default",p.target.blur?.(),j(),O(),r()})}),t.querySelectorAll(".st-pw-view-seg-btn[data-view-mode]").forEach(l=>{l.addEventListener("click",p=>{p.stopPropagation();const h=l.getAttribute("data-view-mode")||"standard";s.viewMode!==h&&(s.viewMode=h,j(),O(),r())})});const c=()=>{const{characterGroups:l,customGroups:p}=Yt(a||et()),h=zt(p),$=[];for(const E of l)$.push(E.id);for(const E of p)$.push(E.id);for(const E of h)E.kind==="parent"&&$.push(E.sectionId);return $.push("other_chars_archive","multi_char_general","ungrouped"),$};t.querySelectorAll(".st-pw-toggle-samename-btn").forEach(l=>{l.addEventListener("click",p=>{p.stopPropagation(),s.autoGroupSameName=!s.autoGroupSameName,s.autoGroupSameName&&(s.excludedAutoSameNames=[]);const h=document.querySelector("#st_pw_auto_group_samename");h&&(h.checked=!!s.autoGroupSameName),j(),O(),r();const $=Se(a||et());s.autoGroupSameName?globalThis.toastr?.success?.($.length>0?`已开启「同名自动成组」：已自动将 ${$.length} 组同名 User 归入对应分组`:"已开启「同名自动成组」（当存在 ≥2 个同名 User 时将自动归为一组）"):globalThis.toastr?.info?.("已关闭「同名自动成组」（已手动保存的自定义分组仍保留）")})});const d=t.querySelector(".st-pw-fold-all-btn");if(d){const l=t.classList.contains("stm-embedded-wardrobe"),p=[...t.querySelectorAll(".st-pw-persona-list .st-pw-folder-toggle")],h=c(),$=p.length?p.some(q=>!!q.querySelector(":scope > .fa-chevron-down")):l&&h.some(q=>!["other_chars_archive","multi_char_general","ungrouped"].includes(q)&&!n.collapsedSections.has(q)),E=d.querySelector("span")||d;E.textContent=$?"全部收起":"全部展开",d.disabled=!p.length&&(!l||h.length<=3),!l&&n.searchQuery.trim()&&(d.disabled=!0),d.addEventListener("click",q=>{q.stopPropagation(),l&&n.searchQuery.trim()&&(n.wardrobeSearchFolding=!0);for(const M of h)$?n.collapsedSections.add(M):n.collapsedSections.delete(M);if(yt(),O(),r(),l){const M=t.querySelector(".st-pw-fold-all-btn")?.closest("details");M&&(M.open=!0)}})}t.querySelectorAll(".st-pw-sync-cloud-avatars-btn").forEach(l=>{l.addEventListener("click",async p=>{p.stopPropagation(),await wt(),await Ge({manual:!0})})}),t.querySelectorAll(".st-pw-action-menu").forEach(l=>{if(l.classList.contains("st-pw-quiet-menu")){const p=l.querySelector("summary"),h=l.querySelector(".st-pw-action-menu-items");if(h&&typeof h.showPopover=="function"){h.popover="auto",h.addEventListener("toggle",M=>{M.newState==="closed"&&l.open&&(l.open=!1)});const $=window.visualViewport,E=()=>{if(!l.isConnected||!l.open||!h.matches(":popover-open"))return;const M=p.getBoundingClientRect(),D=t.querySelector(".st-pw-wardrobe-dialog").getBoundingClientRect(),W=$?.offsetTop||0,U=W+($?.height||window.innerHeight),z=Math.max(8,D.left+6),tt=Math.min(window.innerWidth-8,D.right-6);h.style.maxWidth=Math.max(100,tt-z)+"px";const P=U-M.bottom-10,I=M.top-Math.max(W,D.top)-10,R=P<h.scrollHeight&&I>P;h.style.maxHeight=Math.max(48,R?I:P)+"px";const G=h.getBoundingClientRect();h.style.left=Math.max(z,Math.min(tt-G.width,M.right-G.width))+"px",h.style.top=(R?Math.max(W+6,D.top+2,M.top-G.height-4):M.bottom+4)+"px"},q=()=>{$?.removeEventListener("resize",E),$?.removeEventListener("scroll",E),window.removeEventListener("resize",E),t.wardrobePopoverCleanup===q&&(t.wardrobePopoverCleanup=null)};l.addEventListener("toggle",()=>{if(!l.isConnected)return q();if(!l.open)return h.matches(":popover-open")&&h.hidePopover(),q();t.wardrobePopoverCleanup?.(),h.showPopover(),E(),$?.addEventListener("resize",E),$?.addEventListener("scroll",E),window.addEventListener("resize",E),t.wardrobePopoverCleanup=q})}}l.addEventListener("focusout",p=>{p.relatedTarget&&!l.contains(p.relatedTarget)&&(l.open=!1)}),l.addEventListener("click",p=>{p.target.closest("button:not(:disabled)")&&(l.open=!1)}),l.addEventListener("keydown",p=>{p.key!=="Escape"||!l.open||(p.preventDefault(),l.open=!1,l.querySelector("summary")?.focus())})}),t.querySelectorAll(".st-pw-scan-history-btn").forEach(l=>{l.addEventListener("click",async p=>{p.stopPropagation();const h=l.closest("details");h&&(h.open=!1),await ya()})});const m=t.querySelector(".st-pw-rename-persona-btn");e&&m&&m.addEventListener("click",async()=>{m.disabled=!0;try{const l=(await ae("重命名人设",e.name))?.trim();if(!l||l===e.name)return;await Za(e.avatarId,l),ge("success","已重命名人设")}catch(l){ge("error",l instanceof Error?l.message:"人设改名失败，请重试。")}finally{m.disabled=!1,F()}}),t.querySelectorAll(".st-pw-delete-persona-btn").forEach(l=>{l.addEventListener("click",async()=>{const p=l.getAttribute("data-avatar-id");p&&await Aa(p)})}),t.querySelectorAll(".st-pw-copy-persona-file").forEach(l=>{l.addEventListener("click",async()=>{try{await navigator.clipboard.writeText(l.dataset.avatarId),ge("success","已复制头像文件名")}catch{ge("warning","未能复制头像文件名")}})}),t.querySelectorAll(".st-pw-export-persona-btn").forEach(l=>{l.addEventListener("click",async p=>{p.stopPropagation();const h=l.getAttribute("data-avatar-id")||e?.avatarId||"";h&&await Ze([h])})}),t.querySelectorAll(".st-pw-import-share-pack-btn").forEach(l=>{l.addEventListener("click",p=>{p.stopPropagation(),Is()})}),t.querySelectorAll(".st-pw-right-block-toggle").forEach(l=>{l.addEventListener("click",p=>{p.stopPropagation();const h=l.getAttribute("data-block-id");if(h){if(t.classList.contains("stm-embedded-wardrobe")){const $=n.wardrobeExpandedBlocks??=new Set;$.has(h)?$.delete(h):$.add(h)}else ds(h);r()}})}),t.querySelectorAll(".st-pw-toggle-all-bound-chars").forEach(l=>{l.addEventListener("click",p=>{p.stopPropagation();const h=l.getAttribute("data-avatar-id")||e?.avatarId||"";h&&(n.expandedBoundCharsForAvatar.has(h)?n.expandedBoundCharsForAvatar.delete(h):n.expandedBoundCharsForAvatar.add(h),O(),r())})}),t.querySelectorAll(".st-pw-clear-persona-chars-btn").forEach(l=>{l.addEventListener("click",async p=>{p.stopPropagation();const h=l.getAttribute("data-avatar-id")||e?.avatarId||"";h&&await $s(h)})}),t.querySelectorAll(".st-pw-change-avatar-btn").forEach(l=>{l.addEventListener("click",async p=>{p.stopPropagation();const h=l.getAttribute("data-avatar-id")||e?.avatarId||"";h&&await Ye({targetAvatarId:h})})}),t.querySelector(".st-pw-preview-active-prompt-btn")?.addEventListener("click",async()=>{await js()});const u=t.querySelector("#st_pw_search_input");let b=!1;const g=l=>{const p=l.selectionStart;Ct({force:!0});const h=t.querySelector("#st_pw_search_input");h&&(h.focus({preventScroll:!0}),typeof p=="number"&&h.setSelectionRange(p,p))};if(u?.addEventListener("compositionstart",()=>{b=!0}),u?.addEventListener("compositionend",l=>{b=!1,n.searchQuery=l.target.value,g(l.target)}),u?.addEventListener("input",l=>{n.searchQuery=l.target.value,!(b||l.isComposing)&&(n.wardrobeSearchFolding=!1,g(l.target))}),t.querySelectorAll(".st-pw-filter-pill[data-filter], [data-pw-filter-choice]").forEach(l=>{l.addEventListener("click",()=>{n.activeFilter=l.dataset.pwFilterChoice||l.dataset.filter||"all",r()})}),t.querySelectorAll(".st-pw-char-filter-select").forEach(l=>{l.addEventListener("change",p=>{n.activeFilter=p.target.value||"all",p.target.blur?.(),r()})}),t.querySelectorAll(".st-pw-folder-toggle").forEach(l=>{l.addEventListener("click",()=>{const p=l.getAttribute("data-section-id");p&&(n.collapsedSections.has(p)?n.collapsedSections.delete(p):n.collapsedSections.add(p),yt(),r())})}),t.querySelector("#st_pw_create_char_group_select, #st_pw_inline_char_group_select")?.addEventListener("change",l=>{const p=l.target.value;l.target.value="",p&&Et({mode:"edit_character",targetName:p,preselectedIds:e?[e.avatarId]:[]})}),t.querySelectorAll("[data-pw-bind-char]").forEach(l=>{l.addEventListener("click",()=>{Et({mode:"edit_character",targetName:l.dataset.pwBindChar,preselectedIds:e?[e.avatarId]:[]})})}),t.querySelectorAll("[data-pw-sort-choice]").forEach(l=>{l.addEventListener("click",()=>{s.sortBy=l.dataset.pwSortChoice||"default",j(),O(),r()})}),t.querySelectorAll(".st-pw-choice-search").forEach(l=>{l.addEventListener("input",()=>{const p=l.value.trim().toLowerCase();l.parentElement.querySelectorAll("button").forEach(h=>{h.hidden=!h.textContent.toLowerCase().includes(p)})})}),t.querySelectorAll(".st-pw-choice").forEach(l=>{l.addEventListener("toggle",()=>{l.open&&l.closest(".st-pw-action-menu-items")?.querySelectorAll(".st-pw-choice[open]").forEach(p=>{p!==l&&(p.open=!1)})})}),t.querySelectorAll(".st-pw-open-batch-char").forEach(l=>{l.addEventListener("click",p=>{p.stopPropagation();const h=l.getAttribute("data-char-name");h&&Et({mode:"edit_character",targetName:h})})}),t.querySelectorAll(".st-pw-open-batch-group").forEach(l=>{l.addEventListener("click",p=>{p.stopPropagation();const h=l.getAttribute("data-group-name");h&&Et({mode:"edit_group",targetName:h})})}),t.querySelectorAll(".st-pw-close-batch").forEach(l=>{l.addEventListener("click",()=>{n.batchAssignTarget=null,r()})}),t.querySelectorAll(".st-pw-batch-check").forEach(l=>{l.addEventListener("change",p=>{const h=p.target.getAttribute("data-target-type"),$=p.target.getAttribute("data-target-name"),E=p.target.getAttribute("data-avatar-id");if(!(!$||!E)){if(h==="character")p.target.checked?xt(E,$):Jt(E,$);else if(h==="group"){const q=ot(E);p.target.checked?Gt(q,$):re(q,$),j(),r()}}})}),t.querySelector(".st-pw-add-group-btn, .st-pw-inline-add-group-btn")?.addEventListener("click",()=>{Et({mode:"create_group"})}),t.querySelectorAll(".st-pw-add-subgroup-btn").forEach(l=>{l.addEventListener("click",p=>{p.stopPropagation();const h=l.getAttribute("data-parent-name")||"";Et({mode:"create_group",presetParent:h})})}),t.querySelectorAll(".st-pw-move-parent-group-btn").forEach(l=>{l.addEventListener("click",p=>{p.stopPropagation();const h=l.getAttribute("data-parent-name"),$=l.getAttribute("data-move-dir");h&&$&&fa(h,p.shiftKey&&$==="up"?"top":$)})}),t.querySelectorAll(".st-pw-rename-parent-group-btn").forEach(l=>{l.addEventListener("click",p=>{p.stopPropagation();const h=l.getAttribute("data-parent-name");h&&Ms(h)})}),t.querySelectorAll(".st-pw-delete-parent-group-btn").forEach(l=>{l.addEventListener("click",async p=>{p.stopPropagation();const h=l.getAttribute("data-parent-name");if(!h||!await St(`删除大类文件夹「${h}」`,`将移除「${h}」及其下属全部子分组，组内 User 本身不会被删除（所属的其他分组不受影响）。`))return;const $=E=>rt(E).parent===h;s.groups=(s.groups||[]).filter(E=>!$(E));for(const E of Object.values(s.profiles)){if(!E)continue;const q=nt(E);q.some($)&&Wt(E,q.filter(M=>!$(M)))}(n.activeFilter===`gparent:${h}`||n.activeFilter===`group:${h}`||n.activeFilter.startsWith(`group:${h}/`))&&(n.activeFilter="all"),O(),j(),r()})}),t.querySelectorAll(".st-pw-move-group-btn").forEach(l=>{l.addEventListener("click",p=>{p.stopPropagation();const h=l.getAttribute("data-group-name"),$=l.getAttribute("data-move-dir");h&&$&&ps(h,p.shiftKey&&$==="up"?"top":$)})}),t.querySelectorAll(".st-pw-rename-group-btn").forEach(l=>{l.addEventListener("click",p=>{p.stopPropagation();const h=l.getAttribute("data-group-name");h&&Et({mode:"edit_group_meta",targetName:h})})}),t.querySelectorAll(".st-pw-delete-group-btn").forEach(l=>{l.addEventListener("click",async p=>{p.stopPropagation();const h=l.getAttribute("data-group-name");if(h&&await St(`删除自定义分组「${h}」`,"组内 User 本身不会被删除，仅从该分组移出（其他所属分组不受影响）。")){s.groups=s.groups.filter($=>$!==h);for(const $ of Object.values(s.profiles))$&&re($,h);if(s.autoGroupSameName){Array.isArray(s.excludedAutoSameNames)||(s.excludedAutoSameNames=[]);const $=rt(h);for(const E of[h.toLowerCase(),($.child||$.fullName).toLowerCase()])E&&!s.excludedAutoSameNames.includes(E)&&s.excludedAutoSameNames.push(E)}n.activeFilter===`group:${h}`&&(n.activeFilter="all"),O(),j(),r()}})}),t.querySelectorAll(".st-pw-toggle-multi-btn").forEach(l=>{l.addEventListener("click",p=>{p.stopPropagation(),n.multiSelectMode=!n.multiSelectMode,n.multiSelectMode||(n.multiSelectedIds.clear(),n.lastMultiClickedAvatarId=""),O(),r()})}),t.querySelectorAll(".st-pw-multi-exit").forEach(l=>{l.addEventListener("click",p=>{p.stopPropagation(),n.multiSelectMode=!1,n.multiSelectedIds.clear(),n.lastMultiClickedAvatarId="",O(),r()})}),t.querySelectorAll(".st-pw-multi-select-visible").forEach(l=>{l.addEventListener("click",p=>{p.stopPropagation(),t.querySelectorAll(".st-pw-persona-list .st-pw-persona-item[data-avatar-id]").forEach(h=>{const $=h.getAttribute("data-avatar-id");$&&n.multiSelectedIds.add($)}),de()})}),t.querySelectorAll(".st-pw-multi-invert-visible").forEach(l=>{l.addEventListener("click",p=>{p.stopPropagation();const h=new Set;t.querySelectorAll(".st-pw-persona-list .st-pw-persona-item[data-avatar-id]").forEach($=>{const E=$.getAttribute("data-avatar-id");!E||h.has(E)||(h.add(E),n.multiSelectedIds.has(E)?n.multiSelectedIds.delete(E):n.multiSelectedIds.add(E))}),de()})}),t.querySelectorAll(".st-pw-multi-clear").forEach(l=>{l.addEventListener("click",p=>{p.stopPropagation(),n.multiSelectedIds.clear(),n.lastMultiClickedAvatarId="",de()})}),t.querySelectorAll(".st-pw-multi-select-section").forEach(l=>{l.addEventListener("click",p=>{p.stopPropagation();const h=l.closest(".st-pw-folder-section");if(!h)return;const $=Array.from(h.querySelectorAll(".st-pw-persona-item[data-avatar-id]")).map(q=>q.getAttribute("data-avatar-id")).filter(Boolean);if($.length===0)return;const E=$.every(q=>n.multiSelectedIds.has(q));for(const q of $)E?n.multiSelectedIds.delete(q):n.multiSelectedIds.add(q);de()})}),t.querySelectorAll(".st-pw-multi-group-select").forEach(l=>{l.addEventListener("change",async p=>{const h=p.target.value;p.target.value="",p.target.blur?.(),h&&await vs(h)})}),t.querySelectorAll(".st-pw-multi-char-select").forEach(l=>{l.addEventListener("change",async p=>{const h=p.target.value;p.target.value="",p.target.blur?.(),h&&await ys(h)})}),t.querySelectorAll(".st-pw-multi-book-select").forEach(l=>{l.addEventListener("change",async p=>{const h=p.target.value;p.target.value="",p.target.blur?.(),h&&await _s(h)})}),t.querySelectorAll(".st-pw-multi-fav-on").forEach(l=>{l.addEventListener("click",p=>{p.stopPropagation(),ka(!0)})}),t.querySelectorAll(".st-pw-multi-fav-off").forEach(l=>{l.addEventListener("click",p=>{p.stopPropagation(),ka(!1)})}),t.querySelectorAll(".st-pw-multi-export").forEach(l=>{l.addEventListener("click",async p=>{p.stopPropagation();const h=Qt();h.length>0&&await Ze(h)})}),t.querySelectorAll(".st-pw-multi-delete").forEach(l=>{l.addEventListener("click",async p=>{p.stopPropagation(),await Aa()})}),t.querySelectorAll(".st-pw-persona-item").forEach(l=>{l.addEventListener("click",p=>{if(p.target.closest(".st-pw-fav-btn")||p.target.closest(".st-pw-use-persona-btn"))return;const h=l.getAttribute("data-avatar-id");if(h){if(n.multiSelectMode){const $=!n.multiSelectedIds.has(h);if(p.shiftKey&&n.lastMultiClickedAvatarId&&n.lastMultiClickedAvatarId!==h){const E=Array.from(t.querySelectorAll(".st-pw-persona-list .st-pw-persona-item[data-avatar-id]")),q=E.findIndex(D=>D.getAttribute("data-avatar-id")===n.lastMultiClickedAvatarId),M=E.findIndex(D=>D.getAttribute("data-avatar-id")===h);if(q!==-1&&M!==-1){const[D,W]=q<M?[q,M]:[M,q];for(let U=D;U<=W;U++){const z=E[U].getAttribute("data-avatar-id");z&&($?n.multiSelectedIds.add(z):n.multiSelectedIds.delete(z))}}}$?n.multiSelectedIds.add(h):n.multiSelectedIds.delete(h),n.lastMultiClickedAvatarId=h,de();return}t.id==="stm_pw_wardrobe_modal"&&o(h)}})}),t.querySelectorAll(".st-pw-fav-btn").forEach(l=>{l.addEventListener("click",p=>{p.stopPropagation();const h=l.getAttribute("data-avatar-id");if(!h)return;const $=ot(h);$.favorite=!$.favorite,j(),r()})}),t.querySelectorAll(".st-pw-use-persona-btn, .st-pw-detail-switch-btn").forEach(l=>{l.addEventListener("click",async p=>{p.stopPropagation();const h=l.getAttribute("data-avatar-id");h&&(n.selectedAvatarId=h,await pe(h))})}),t.querySelectorAll(".st-pw-act-jump-book").forEach(l=>{l.addEventListener("click",()=>{const p=l.getAttribute("data-book");Ce(p,{fromWardrobeModal:!0})})}),t.querySelectorAll(".st-pw-act-popup-book").forEach(l=>{l.addEventListener("click",()=>{const p=l.getAttribute("data-book");Ls(p)})}),!e)return;const S=e.meta,f=l=>{if(l){if(l==="__new__"){Et({mode:"create_group",preselectedIds:[e.avatarId]});return}else if(l==="__clear_all__")Wt(S,[]);else{const p=l.replace(/^add:/,"").trim();if(!p)return;s.groups.includes(p)||s.groups.push(p),Gt(S,p)}O(),j(),r()}};t.querySelector("#st_pw_detail_group")?.addEventListener("change",l=>{const p=l.target.value;l.target.value="",f(p)}),t.querySelectorAll("[data-pw-detail-group]").forEach(l=>{l.addEventListener("click",()=>f(l.dataset.pwDetailGroup))}),t.querySelectorAll(".st-pw-group-chip-remove").forEach(l=>{l.addEventListener("click",p=>{p.stopPropagation();const h=l.getAttribute("data-group");h&&(re(S,h),O(),j(),r())})}),t.querySelectorAll(".st-pw-group-chip-jump").forEach(l=>{l.addEventListener("click",()=>{const p=l.getAttribute("data-group");p&&(n.activeFilter=`group:${p}`,n.collapsedSections.delete(`group:${p}`),yt(),r())})});const C=t.querySelector(".st-pw-persona-tag-input"),y=t.querySelector(".st-pw-persona-add-tag"),A=t.querySelector(".st-pw-persona-tag-list");if(C&&y&&A){let l;const p=()=>{A.innerHTML=Da(S.tags)},h=($,E=!1)=>{if(C.hidden)return;clearTimeout(l);const q=C.value;C.value="",q.trim()&&(S.tags=[...new Set([...S.tags,...q.split(/[,，]/).map(D=>D.trim()).filter(Boolean)])],j(),O());const M=()=>{!C.isConnected||document.activeElement===C||(C.hidden=!0,y.setAttribute("aria-expanded","false"),p())};E?l=setTimeout(M,240):M()};y.addEventListener("click",()=>{clearTimeout(l),C.hidden=!1,y.setAttribute("aria-expanded","true"),C.focus()}),C.addEventListener("blur",()=>h(!0,!0)),C.addEventListener("keydown",$=>{$.isComposing||!["Enter","Escape"].includes($.key)||($.preventDefault(),$.stopPropagation(),$.key==="Escape"&&(C.value=""),C.blur())}),A.addEventListener("click",$=>{const E=$.target.closest(".st-pw-remove-persona-tag");E&&(S.tags=S.tags.filter(q=>q!==E.dataset.tag),j(),O(),p())})}t.querySelector("#st_pw_detail_tags")?.addEventListener("change",l=>{S.tags=l.target.value.split(/[,，]/).map(p=>p.trim()).filter(Boolean),j(),r()}),t.querySelector("#st_pw_bind_current_char_btn")?.addEventListener("click",async l=>{const p=l.currentTarget.getAttribute("data-char");p&&await xt(e.avatarId,p)}),t.querySelector("#st_pw_bind_char_select")?.addEventListener("change",async l=>{const p=l.target;let h=p.value;h&&(h==="__custom__"&&(h=await ae("手动输入角色卡名称","",{placeholder:"输入要绑定的角色卡名称…"})||""),h.trim()?await xt(e.avatarId,h.trim()):p.value="")}),t.querySelectorAll(".st-pw-chip-remove").forEach(l=>{l.addEventListener("click",()=>{const p=l.getAttribute("data-char");p&&Jt(e.avatarId,p)})}),t.querySelectorAll(".st-pw-char-chip-jump").forEach(l=>{l.addEventListener("click",()=>{const p=l.getAttribute("data-char");p&&(n.activeFilter=`char:${p}`,r())})}),t.querySelector("#st_pw_primary_book_select")?.addEventListener("change",l=>{const p=l.target.value;ke(e.avatarId,{lorebook:p})}),t.querySelector("#st_pw_add_extra_book_btn")?.addEventListener("click",()=>{const l=t.querySelector("#st_pw_add_extra_book_select")?.value?.trim();l&&(S.extraWorldbooks.some(p=>p.name===l)||(S.extraWorldbooks.push({name:l,enabled:!0}),j(),r()))}),t.querySelectorAll(".st-pw-toggle-extra-book").forEach(l=>{l.addEventListener("change",p=>{const h=Number(p.target.getAttribute("data-idx"));S.extraWorldbooks[h]&&(S.extraWorldbooks[h].enabled=p.target.checked,j(),r())})}),t.querySelectorAll(".st-pw-remove-extra-book").forEach(l=>{l.addEventListener("click",()=>{const p=Number(l.getAttribute("data-idx"));S.extraWorldbooks.splice(p,1),j(),r()})}),t.querySelector("#st_pw_add_trait_btn")?.addEventListener("click",()=>{S.traits.push({id:`trait_${Date.now()}`,title:`设定 #${S.traits.length+1}`,content:"",enabled:!0,triggerMode:"always",keywords:""}),n.expandedTraitIdx=S.traits.length-1,j(),r()}),t.querySelectorAll(".st-pw-trait-enable").forEach(l=>{l.addEventListener("change",p=>{const h=Number(p.target.getAttribute("data-idx"));S.traits[h]&&(S.traits[h].enabled=p.target.checked,j(),r())})}),t.querySelectorAll(".st-pw-trait-toggle-mode").forEach(l=>{l.addEventListener("click",()=>{const p=Number(l.getAttribute("data-idx"));S.traits[p]&&(S.traits[p].triggerMode=S.traits[p].triggerMode==="keyword"?"always":"keyword",n.expandedTraitIdx=p,j(),r())})}),t.querySelectorAll(".st-pw-trait-expand").forEach(l=>{l.addEventListener("click",()=>{const p=Number(l.getAttribute("data-idx"));n.expandedTraitIdx=n.expandedTraitIdx===p?null:p,r()})}),t.querySelectorAll(".st-pw-trait-title").forEach(l=>{l.addEventListener("change",p=>{const h=Number(p.target.getAttribute("data-idx"));S.traits[h]&&(S.traits[h].title=p.target.value.trim(),j(),r())})}),t.querySelectorAll(".st-pw-trait-keywords").forEach(l=>{l.addEventListener("change",p=>{const h=Number(p.target.getAttribute("data-idx"));S.traits[h]&&(S.traits[h].keywords=p.target.value,j())})}),t.querySelectorAll(".st-pw-trait-content").forEach(l=>{l.addEventListener("change",p=>{const h=Number(p.target.getAttribute("data-idx"));S.traits[h]&&(S.traits[h].content=p.target.value,j())})}),t.querySelectorAll(".st-pw-trait-delete").forEach(l=>{l.addEventListener("click",()=>{const p=Number(l.getAttribute("data-idx"));S.traits.splice(p,1),n.expandedTraitIdx===p&&(n.expandedTraitIdx=null),j(),r()})});const v=t.querySelector(".st-pw-profile-editor"),w=t.querySelector("#st_pw_base_description"),_=t.querySelector("#st_pw_private_note");if(v&&w&&_){const l=()=>{n.wardrobeDraft={id:e.avatarId,noteTab:w.hidden,desc:w.value,note:_.value}};v.querySelectorAll("[data-st-pw-editor-tab]").forEach(p=>{p.addEventListener("click",()=>{const h=p.dataset.stPwEditorTab==="note";w.hidden=h,_.hidden=!h,v.querySelectorAll("[data-st-pw-editor-tab]").forEach($=>{$.setAttribute("aria-pressed",String($===p))}),l()})}),w.addEventListener("input",l),_.addEventListener("input",l)}t.querySelector("#st_pw_save_base_desc_btn")?.addEventListener("click",async l=>{const p=t.querySelector("#st_pw_base_description")?.value??"",h=t.querySelector("#st_pw_private_note")?.value??"",$=l.currentTarget;$.disabled=!0;try{if(!await ke(e.avatarId,{description:p})){globalThis.toastr?.error?.("人设描述未保存，请重试");return}S.note=h,j(),globalThis.toastr?.success?.("已保存")}finally{$.disabled=!1}}),v||t.querySelector("#st_pw_private_note")?.addEventListener("change",l=>{S.note=l.target.value,j()}),t.querySelector(".st-pw-save-preset-btn")?.addEventListener("click",async()=>{const l=`状态 #${(S.presets?.length||0)+1}`,p=await ae("保存状态快照预设",l,{subtitle:"例如：日常态 / 战斗态 / IF线"});if(!p||!p.trim())return;const h=await Ca(e,p.trim());h&&(S.presets.push(h),S.activePresetId=h.id,j(),r(),globalThis.toastr?.success?.(`已保存状态快照「${h.name}」`))}),t.querySelector(".st-pw-clone-variant-btn")?.addEventListener("click",async()=>{await Qe(e)}),t.querySelectorAll(".st-pw-apply-preset-btn").forEach(l=>{l.addEventListener("click",async p=>{p.stopPropagation();const h=l.getAttribute("data-preset-id");h&&await Ae(e,h)})}),t.querySelectorAll(".st-pw-overwrite-preset-btn").forEach(l=>{l.addEventListener("click",async p=>{p.stopPropagation();const h=l.getAttribute("data-preset-id"),$=S.presets.findIndex(M=>M.id===h);if($===-1)return;const E=S.presets[$],q=await Ca(e,E.name,E.id);q&&(S.presets[$]=q,S.activePresetId=q.id,j(),r(),globalThis.toastr?.success?.(`已用当前状态更新快照「${q.name}」`))})}),t.querySelectorAll(".st-pw-preset-to-variant-btn").forEach(l=>{l.addEventListener("click",async p=>{p.stopPropagation();const h=l.getAttribute("data-preset-id"),$=S.presets.find(E=>E.id===h);$&&await Qe(e,{fromPreset:$})})}),t.querySelectorAll(".st-pw-delete-preset-btn").forEach(l=>{l.addEventListener("click",async p=>{p.stopPropagation();const h=l.getAttribute("data-preset-id"),$=S.presets.find(E=>E.id===h);$&&await St("删除状态快照",`确定删除状态快照「${$.name}」吗？`)&&(S.presets=S.presets.filter(E=>E.id!==h),S.activePresetId===h&&(S.activePresetId=""),j(),r())})}),t.querySelectorAll(".st-pw-toggle-stats-detail-btn").forEach(l=>{l.addEventListener("click",p=>{p.stopPropagation(),n.showStatsDetail=!n.showStatsDetail,r()})}),t.querySelectorAll(".st-pw-reset-user-stats-btn").forEach(l=>{l.addEventListener("click",async p=>{p.stopPropagation(),await St("清空使用统计记录",`确定清空「${e.name}」的使用统计记录吗？`)&&(S.usageStats={chats:{},extraLiveMs:0},j(),r())})})}async function js(){const t=et().find(o=>o.isActive);let e=[];try{e=Q().chat||[]}catch{}const{blocks:a,summary:s}=await Ta(e);let r=document.querySelector("#st_pw_preview_modal");r||(r=document.createElement("div"),r.id="st_pw_preview_modal",r.className="st-pw-modal-backdrop",document.body.appendChild(r)),Ht(r),r.classList.remove("st-pw-hidden"),r.innerHTML=`
    <div class="st-pw-wb-dialog" role="dialog" aria-modal="true">
      <div class="st-pw-modal-header">
        <div class="st-pw-header-left">
          <span class="st-pw-modal-title">当前生效预览：${x(t?.name||"无")}</span>
        </div>
        <div class="st-pw-modal-header-actions">
          <button type="button" class="menu_button st-pw-mini-btn st-pw-close-preview-btn" title="关闭"><i class="fa-solid fa-xmark"></i> 关闭</button>
        </div>
      </div>
      <div class="st-pw-wb-body">
        <div class="st-pw-block">
          <div class="st-pw-block-title">原生人设描述</div>
          <pre class="st-pw-code-preview">${x(t?.description||"（空）")}</pre>
        </div>
        <div class="st-pw-block">
          <div class="st-pw-block-title">主绑定世界书</div>
          <div>${t?.lorebook?x(t.lorebook):"未绑定"}</div>
        </div>
        <div class="st-pw-block">
          <div class="st-pw-block-title">本轮命中的附加书与随身设定 (${s.length})</div>
          ${s.length===0?'<div class="st-pw-muted">无额外命中项</div>':`
                <ul class="st-pw-hit-list">
                  ${s.map(o=>`<li><strong>${x(o.book?`[${o.book}] ${o.title}`:o.title)}</strong> <span class="st-pw-muted">(${x(o.reason)})</span></li>`).join("")}
                </ul>
                <pre class="st-pw-code-preview">${x(a.join(`

`))}</pre>
              `}
        </div>
      </div>
    </div>
  `,r.querySelector(".st-pw-close-preview-btn")?.addEventListener("click",()=>{r.classList.add("st-pw-hidden")})}function Wa(t,e,a,s,r,o,i=!1){const c=Z().sortBy||"default";let d=n.activeFilter;const m=i?{global:w=>!w.isLukerCharacterOnly,dedicated:w=>w.isLukerCharacterOnly,fav:w=>w.meta.favorite,chatted:w=>{const _=kt(w.avatarId);return _.chatCount>0||_.durationMs>0}}[d]:null;if(m){t=t.filter(m);const w=new Set(t.map(p=>p.avatarId)),_=p=>w.has(p.avatarId),l=p=>p.map(h=>({...h,members:h.members.filter(_)})).filter(h=>h.members.length);a=l(a),s=l(s),r=r.filter(_),d="all"}const u=!o||i&&n.wardrobeSearchFolding;if(d==="fav"){const w=lt(t.filter(_=>_.meta.favorite&&mt(_,o)),c);return w.length?`<div class="st-pw-flat-list-body">${w.map(_=>At(_,e)).join("")}</div>`:'<div class="st-pw-empty-state">暂无收藏的 User</div>'}if(d==="global"){const w=lt(t.filter(_=>!_.isLukerCharacterOnly&&mt(_,o)),c);return w.length?`<div class="st-pw-flat-list-body">${w.map(_=>At(_,e)).join("")}</div>`:'<div class="st-pw-empty-state">无匹配的全局人设</div>'}if(d==="dedicated"){const w=lt(t.filter(_=>_.isLukerCharacterOnly&&mt(_,o)),c);return w.length?`<div class="st-pw-flat-list-body">${w.map(_=>At(_,e)).join("")}</div>`:'<div class="st-pw-empty-state">无匹配的卡内专属人设</div>'}if(d==="chatted"){const w=lt(t.filter(_=>{const l=kt(_.avatarId);return(l.chatCount>0||l.durationMs>0)&&mt(_,o)}),c);return w.length?`<div class="st-pw-flat-list-body">${w.map(_=>At(_,e)).join("")}</div>`:'<div class="st-pw-empty-state">暂无有聊天记录的 User，可在左侧列表工具点「扫描统计」回溯</div>'}const b=[],g=new Map;for(const w of a)if(!w.isCurrentChar&&w.members.length===1){const _=w.members[0].avatarId;g.set(_,(g.get(_)||0)+1)}const S=new Map,f=(w,{isNested:_=!1}={})=>{const l=n.batchAssignTarget?.type==="character"&&n.batchAssignTarget?.name.toLowerCase()===w.name.toLowerCase(),p=lt(w.members.filter($=>mt($,o)),c);if(o&&p.length===0)return"";const h=u&&n.collapsedSections.has(w.id);return`
      <div class="st-pw-folder-section ${_?"st-pw-subfolder-section":""}" data-section-id="${k(w.id)}">
        <div class="st-pw-folder-header">
          <div class="st-pw-folder-title-wrap st-pw-folder-toggle" data-section-id="${k(w.id)}">
            <i class="fa-solid fa-chevron-${h?"right":"down"} st-pw-folder-arrow"></i>
            ${w.avatarUrl?`<img class="st-pw-folder-char-avatar" src="${k(w.avatarUrl)}" loading="lazy" decoding="async" alt="" onerror="this.style.display='none'" />`:'<i class="fa-solid fa-user-tag st-pw-folder-icon"></i>'}
            <span class="st-pw-folder-name" title="${k(w.name)}">${x(w.name)}</span>
            <span class="st-pw-folder-count">${w.members.length}</span>
            ${w.isCurrentChar?'<span class="st-pw-tiny-tag">当前角色</span>':""}
          </div>
          <div class="st-pw-folder-actions">
            ${n.multiSelectMode&&!h&&p.length>0?'<button type="button" class="st-pw-link-btn st-pw-multi-select-section" title="全选或取消本组所有可见人设">全选本组</button>':""}
            <button type="button" class="st-pw-icon-btn st-pw-open-batch-char" data-char-name="${k(w.name)}" title="勾选/管理绑定到此角色下的多个 User">
              <i class="fa-solid fa-user-plus"></i>
            </button>
          </div>
        </div>
        ${l?Ua("character",w.name,t):""}
        ${h?"":`<div class="st-pw-folder-body">${p.length?p.map($=>At($,e)).join(""):'<div class="st-pw-muted-hint">无匹配项</div>'}</div>`}
      </div>
    `},C=[],y=new Set;let A=0;for(const w of a){if(d!=="all"&&d!==w.id)continue;if(d===w.id||w.isCurrentChar){const l=f(w,{isNested:!1});l&&b.push(l);continue}if(!(n.batchAssignTarget?.type==="character"&&n.batchAssignTarget?.name.toLowerCase()===w.name.toLowerCase())&&w.members.length===1&&(g.get(w.members[0].avatarId)||0)>=3){const l=w.members[0];S.set(l.avatarId,l);continue}const _=f(w,{isNested:!0});if(_){C.push(_),A++;for(const l of w.members)y.add(l.avatarId)}}if(d==="all"&&S.size>0){const w=lt([...S.values()].filter(_=>nt(_.meta).length===0&&mt(_,o)),c);if(w.length>0){const _=u&&n.collapsedSections.has("multi_char_general");for(const l of w)y.add(l.avatarId);A++,C.push(`
        <div class="st-pw-folder-section st-pw-subfolder-section" data-section-id="multi_char_general">
          <div class="st-pw-folder-header">
            <div class="st-pw-folder-title-wrap st-pw-folder-toggle" data-section-id="multi_char_general">
              <i class="fa-solid fa-chevron-${_?"right":"down"} st-pw-folder-arrow"></i>
              <i class="fa-solid fa-users-gear st-pw-folder-icon"></i>
              <span class="st-pw-folder-name">多角色通用绑定</span>
              <span class="st-pw-folder-count">${w.length}</span>
            </div>
            ${n.multiSelectMode&&!_&&w.length>0?'<div class="st-pw-folder-actions"><button type="button" class="st-pw-link-btn st-pw-multi-select-section">全选本组</button></div>':""}
          </div>
          ${_?"":`<div class="st-pw-folder-body">${w.map(l=>At(l,e)).join("")}</div>`}
        </div>
      `)}}if(d==="all"&&C.length>0){const w=u&&n.collapsedSections.has("other_chars_archive");b.push(`
      <div class="st-pw-folder-section st-pw-parent-folder-section st-pw-char-archive-section" data-section-id="other_chars_archive">
        <div class="st-pw-folder-header">
          <div class="st-pw-folder-title-wrap st-pw-folder-toggle" data-section-id="other_chars_archive">
            <i class="fa-solid fa-chevron-${w?"right":"down"} st-pw-folder-arrow"></i>
            <i class="fa-solid fa-masks-theater st-pw-folder-icon"></i>
            <span class="st-pw-folder-name">其他角色绑定</span>
            <span class="st-pw-folder-count">${y.size}</span>
            <span class="st-pw-tiny-tag">${A}组</span>
          </div>
        </div>
        ${w?"":`<div class="st-pw-subfolders-wrap">${C.join("")}</div>`}
      </div>
    `)}const v=(w,{displayTitle:_=w.name,isSubfolder:l=!1,idx:p=0,total:h=1,allowReorder:$=!1}={})=>{const E=lt(w.members.filter(D=>mt(D,o)),c);if(o&&E.length===0)return"";const q=u&&n.collapsedSections.has(w.id),M=n.batchAssignTarget?.type==="group"&&n.batchAssignTarget?.name===w.name;return`
      <div class="st-pw-folder-section ${l?"st-pw-subfolder-section":""}" data-section-id="${k(w.id)}">
        <div class="st-pw-folder-header">
          <div class="st-pw-folder-title-wrap st-pw-folder-toggle" data-section-id="${k(w.id)}">
            <i class="fa-solid fa-chevron-${q?"right":"down"} st-pw-folder-arrow"></i>
            <i class="fa-${w.isSameNameGroup?"solid fa-user-group":l?"solid fa-folder-tree":"regular fa-folder"} st-pw-folder-icon"></i>
            <span class="st-pw-folder-name" title="${k(_)}">${x(_)}</span>
            <span class="st-pw-folder-count">${w.members.length}</span>
            ${w.isSameNameGroup?'<span class="st-pw-tiny-tag st-pw-samename-tag" title="同名 User 自动聚合分组">同名</span>':""}
          </div>
          <div class="st-pw-folder-actions">
            ${n.multiSelectMode&&!q&&E.length>0?'<button type="button" class="st-pw-link-btn st-pw-multi-select-section" title="全选或取消本组所有可见人设">全选本组</button>':""}
            ${i?me("分组操作："+_,`
              <button type="button" class="st-pw-open-reorder" data-order-parent="${k(l?rt(w.name).parent:"")}"><i aria-hidden="true" class="fa-solid fa-arrows-up-down"></i><span>调整分组顺序</span></button>
              <button type="button" class="st-pw-move-group-btn" data-group-name="${k(w.name)}" data-move-dir="top"><i aria-hidden="true" class="fa-solid fa-angles-up"></i><span>置顶此分组</span></button>
              <button type="button" class="st-pw-open-batch-group" data-group-name="${k(w.name)}"><i aria-hidden="true" class="fa-solid fa-user-plus"></i><span>添加成员</span></button>
              <button type="button" class="st-pw-rename-group-btn" data-group-name="${k(w.name)}"><i aria-hidden="true" class="fa-solid fa-pen"></i><span>重命名</span></button>
              <button type="button" class="st-pw-delete-group-btn st-pw-danger" data-group-name="${k(w.name)}"><i aria-hidden="true" class="fa-solid fa-trash-can"></i><span>删除分组</span></button>`):`
            ${$&&p>1?`<button type="button" class="st-pw-icon-btn st-pw-move-group-btn" data-group-name="${k(w.name)}" data-move-dir="top" title="置顶此分组"><i class="fa-solid fa-angles-up"></i></button>`:""}
            ${$&&p>0?`<button type="button" class="st-pw-icon-btn st-pw-move-group-btn" data-group-name="${k(w.name)}" data-move-dir="up" title="上移分组"><i class="fa-solid fa-arrow-up"></i></button>`:""}
            ${$&&p<h-1?`<button type="button" class="st-pw-icon-btn st-pw-move-group-btn" data-group-name="${k(w.name)}" data-move-dir="down" title="下移分组"><i class="fa-solid fa-arrow-down"></i></button>`:""}
            <button type="button" class="st-pw-icon-btn st-pw-open-batch-group" data-group-name="${k(w.name)}" title="编辑分组（可设上级大类、改名、批量增减组员）">
              <i class="fa-solid fa-user-plus"></i>
            </button>
            <button type="button" class="st-pw-icon-btn st-pw-rename-group-btn" data-group-name="${k(w.name)}" title="编辑分组名称与所属上级大类">
              <i class="fa-solid fa-pen"></i>
            </button>
            <button type="button" class="st-pw-icon-btn st-pw-delete-group-btn" data-group-name="${k(w.name)}" title="删除分组">
              <i class="fa-solid fa-trash-can"></i>
            </button>`}
          </div>
        </div>
        ${M?Ua("group",w.name,t):""}
        ${q?"":`<div class="st-pw-folder-body">${E.length?E.map(D=>At(D,e,{currentGroupName:w.name})).join(""):`<div class="st-pw-muted-hint">组内暂无 User，${i?"在分组菜单里添加成员":"点右上角小人图标可批量勾选加入"}</div>`}</div>`}
      </div>
    `};if(d.startsWith("group:")){const w=s.find(_=>_.id===d);if(w){const _=v(w,{displayTitle:w.name,isSubfolder:!1,allowReorder:!1});_&&b.push(_)}}else if(d==="all"||d.startsWith("gparent:")){const w=zt(s),_=d==="all"&&w.length>1;for(let l=0;l<w.length;l++){const p=w[l];if(d.startsWith("gparent:")&&d!==p.sectionId)continue;if(p.kind==="leaf"){const M=v(p.group,{displayTitle:p.group.name,isSubfolder:!1,idx:l,total:w.length,allowReorder:_});M&&b.push(M);continue}const h=p.directGroup?lt(p.directGroup.members.filter(M=>mt(M,o)),c):[],$=[],E=p.children.length>1;for(let M=0;M<p.children.length;M++){const D=p.children[M],W=v(D.group,{displayTitle:D.childName,isSubfolder:!0,idx:M,total:p.children.length,allowReorder:E});W&&$.push(W)}if(o&&h.length===0&&$.length===0)continue;const q=u&&(i||d!==p.sectionId)&&n.collapsedSections.has(p.sectionId);b.push(`
        <div class="st-pw-folder-section st-pw-parent-folder-section" data-section-id="${k(p.sectionId)}">
          <div class="st-pw-folder-header st-pw-parent-folder-header">
            <div class="st-pw-folder-title-wrap st-pw-folder-toggle" data-section-id="${k(p.sectionId)}">
              <i class="fa-solid fa-chevron-${q?"right":"down"} st-pw-folder-arrow"></i>
              <i class="fa-solid fa-folder${q?"":"-open"} st-pw-folder-icon"></i>
              <span class="st-pw-folder-name">${x(p.parentName)}</span>
              <span class="st-pw-folder-count">${p.uniqueCount}</span>
              <span class="st-pw-tiny-tag">${p.children.length}子组</span>
            </div>
            <div class="st-pw-folder-actions">
              ${i?me("分组操作："+p.parentName,`
                <button type="button" class="st-pw-open-reorder"><i aria-hidden="true" class="fa-solid fa-arrows-up-down"></i><span>调整分组顺序</span></button>
                <button type="button" class="st-pw-open-reorder" data-order-parent="${k(p.parentName)}"><i aria-hidden="true" class="fa-solid fa-list-ol"></i><span>调整子组顺序</span></button>
                <button type="button" class="st-pw-move-parent-group-btn" data-parent-name="${k(p.parentName)}" data-move-dir="top"><i aria-hidden="true" class="fa-solid fa-angles-up"></i><span>置顶此大类</span></button>
                <button type="button" class="st-pw-add-subgroup-btn" data-parent-name="${k(p.parentName)}"><i aria-hidden="true" class="fa-solid fa-folder-plus"></i><span>新建子组</span></button>
                <button type="button" class="st-pw-rename-parent-group-btn" data-parent-name="${k(p.parentName)}"><i aria-hidden="true" class="fa-solid fa-pen"></i><span>编辑大类</span></button>
                <button type="button" class="st-pw-delete-parent-group-btn st-pw-danger" data-parent-name="${k(p.parentName)}"><i aria-hidden="true" class="fa-solid fa-trash-can"></i><span>删除大类</span></button>`):`
              ${_&&l>1?`<button type="button" class="st-pw-icon-btn st-pw-move-parent-group-btn" data-parent-name="${k(p.parentName)}" data-move-dir="top" title="置顶此大类"><i class="fa-solid fa-angles-up"></i></button>`:""}
              ${_&&l>0?`<button type="button" class="st-pw-icon-btn st-pw-move-parent-group-btn" data-parent-name="${k(p.parentName)}" data-move-dir="up" title="上移大类"><i class="fa-solid fa-arrow-up"></i></button>`:""}
              ${_&&l<w.length-1?`<button type="button" class="st-pw-icon-btn st-pw-move-parent-group-btn" data-parent-name="${k(p.parentName)}" data-move-dir="down" title="下移大类"><i class="fa-solid fa-arrow-down"></i></button>`:""}
              <button type="button" class="st-pw-icon-btn st-pw-add-subgroup-btn" data-parent-name="${k(p.parentName)}" title="在「${k(p.parentName)}」下新建子分组">
                <i class="fa-solid fa-folder-plus"></i>
              </button>
              <button type="button" class="st-pw-icon-btn st-pw-rename-parent-group-btn" data-parent-name="${k(p.parentName)}" title="编辑大类「${k(p.parentName)}」（改名 / 批量勾选已有分组并入或移出）">
                <i class="fa-solid fa-pen"></i>
              </button>
              <button type="button" class="st-pw-icon-btn st-pw-delete-parent-group-btn" data-parent-name="${k(p.parentName)}" title="删除大类「${k(p.parentName)}」及其子分组">
                <i class="fa-solid fa-trash-can"></i>
              </button>`}
            </div>
          </div>
          ${q?"":`
                ${h.length>0?`<div class="st-pw-folder-body">${h.map(M=>At(M,e,{currentGroupName:p.parentName})).join("")}</div>`:""}
                <div class="st-pw-subfolders-wrap">${$.join("")}</div>
              `}
        </div>
      `)}}if(d==="all"||d==="ungrouped"){const w=lt(r.filter(_=>mt(_,o)),c);if(a.length===0&&s.length===0)return w.length?`<div class="st-pw-flat-list-body">${w.map(_=>At(_,e)).join("")}</div>`:'<div class="st-pw-empty-state">无匹配人设</div>';if(w.length>0||d==="ungrouped"){const _=n.collapsedSections.has("ungrouped");b.push(`
        <div class="st-pw-folder-section" data-section-id="ungrouped">
          <div class="st-pw-folder-header">
            <div class="st-pw-folder-title-wrap st-pw-folder-toggle" data-section-id="ungrouped">
              <i class="fa-solid fa-chevron-${_?"right":"down"} st-pw-folder-arrow"></i>
              <span class="st-pw-folder-name st-pw-muted">未分组</span>
              <span class="st-pw-folder-count">${w.length}</span>
            </div>
            ${n.multiSelectMode&&!_&&w.length>0?'<div class="st-pw-folder-actions"><button type="button" class="st-pw-link-btn st-pw-multi-select-section" title="一键全选未分组人设">全选本组</button></div>':""}
          </div>
          ${_?"":`<div class="st-pw-folder-body">${w.map(l=>At(l,e)).join("")}</div>`}
        </div>
      `)}}return b.length?b.join(""):'<div class="st-pw-empty-state">无匹配人设</div>'}function It({forceRight:t=!1}={}){const e=Z(),a=document.querySelector("#PersonaManagement .persona_management_left_column"),s=document.querySelector("#st_pw_inline_left_panel"),r=document.querySelector("#st_pw_native_persona_helper");if(!e.enhanceNativePersonaPanel){$e(a),s?.remove(),r?.remove();return}const o=et(),i=o.find(I=>I.isActive)||null,c=He(),d=oe(),m=Tt()?.name||"",{characterGroups:u,customGroups:b,ungroupedMembers:g,sameNameBuckets:S}=Yt(o);if(n.activeFilter.startsWith("char:")&&!u.some(I=>I.id===n.activeFilter)&&(n.activeFilter="all"),n.activeFilter.startsWith("group:")&&!b.some(I=>I.id===n.activeFilter)&&(n.activeFilter="all"),n.activeFilter.startsWith("gparent:")){const I=n.activeFilter.slice(8);b.some(R=>rt(R.name).parent===I)||(n.activeFilter="all")}const f=i||o.find(I=>I.avatarId===n.selectedAvatarId)||o[0]||null;f&&!n.selectedAvatarId&&(n.selectedAvatarId=f.avatarId);const C=document.querySelector("#PersonaManagement"),y=document.querySelector("#PersonaManagement .persona_management_right_column");if(a){let I=s;if(I||(I=document.createElement("div"),I.id="st_pw_inline_left_panel",I.className="st-pw-inline-left-panel",a.insertBefore(I,a.firstChild)),Dt(I),!(!t&&document.activeElement&&I.contains(document.activeElement)&&document.activeElement.tagName==="SELECT"))if(n.useRawNativeLeftList){$e(a);const R=`
          <div class="st-pw-raw-mode-bar">
            <span class="st-pw-muted">当前为原生平铺列表</span>
            <button type="button" class="menu_button st-pw-mini-btn st-pw-toggle-raw-list-btn">
              <i class="fa-solid fa-folder-tree"></i> 切回分组接管视图
            </button>
          </div>
        `;(I.childElementCount===0||n.lastLeftRenderedHtml!==R)&&(n.lastLeftRenderedHtml=R,I.innerHTML=R,I.querySelector(".st-pw-toggle-raw-list-btn")?.addEventListener("click",()=>{n.useRawNativeLeftList=!1,It({forceRight:!0})}))}else{ze(a);const R=n.searchQuery.trim().toLowerCase(),G=document.activeElement&&document.activeElement.id==="st_pw_inline_search_input",Y=G?document.activeElement.selectionStart:null,$t=`
          ${Na({mode:"inline",searchId:"st_pw_inline_search_input",charSelectId:"st_pw_inline_char_group_select",hostChars:d,currentCharName:m,settings:e,sameNameBuckets:S})}

          ${qa(o,u,b,g)}
          ${xa(e,d,m,c)}

          <div class="st-pw-persona-list st-pw-inline-persona-list is-view-${k(e.viewMode||"standard")}">
            ${Wa(o,f?.avatarId,u,b,g,R)}
          </div>
        `;if(I.childElementCount===0||$t!==n.lastLeftRenderedHtml){const ft=I.querySelector(".st-pw-inline-persona-list"),at=ft?ft.scrollTop:n.savedInlineListScrollTop,T=C?C.scrollTop:0,H=a?a.scrollTop:0,J=I.offsetHeight;if(J>0&&(I.style.minHeight=`${J}px`),n.lastLeftRenderedHtml=$t,I.innerHTML=$t,G){const it=I.querySelector("#st_pw_inline_search_input");it&&(it.focus({preventScroll:!0}),typeof Y=="number"&&it.setSelectionRange(Y,Y))}const B=I.querySelector("#st_pw_inline_search_input");let st=!1;B?.addEventListener("compositionstart",()=>{st=!0}),B?.addEventListener("compositionend",it=>{st=!1,n.searchQuery=it.target.value,n.savedInlineListScrollTop=0,It()}),B?.addEventListener("input",it=>{n.searchQuery=it.target.value,!(st||it.isComposing)&&(n.savedInlineListScrollTop=0,It())}),I.querySelector(".st-pw-inline-create-btn")?.addEventListener("click",()=>{document.querySelector("#create_dummy_persona")?.click()}),I.querySelector(".st-pw-inline-upload-btn")?.addEventListener("click",async()=>{await Ye({targetAvatarId:""})}),I.querySelector(".st-pw-toggle-raw-list-btn")?.addEventListener("click",async()=>{n.useRawNativeLeftList=!0,It({forceRight:!0});try{await n.hostPersonasModule?.getUserAvatars?.(!0,dt())}catch{}}),ta(I,f,o),I.querySelectorAll(".st-pw-persona-item").forEach(it=>{it.addEventListener("click",async gt=>{if(n.multiSelectMode||gt.target.closest(".st-pw-fav-btn")||gt.target.closest(".st-pw-use-persona-btn"))return;const pt=it.getAttribute("data-avatar-id");pt&&(n.selectedAvatarId=pt,n.expandedTraitIdx=null,await pe(pt),F())})});const ct=I.querySelector(".st-pw-inline-persona-list");ct&&(ct.scrollTop=at,ct.addEventListener("scroll",()=>{n.savedInlineListScrollTop=ct.scrollTop},{passive:!0})),a&&(a.scrollTop=H),C&&(C.scrollTop=T),requestAnimationFrame(()=>{I.style.minHeight="",ct&&Math.abs(ct.scrollTop-at)>2&&(ct.scrollTop=at),C&&Math.abs(C.scrollTop-T)>2&&(C.scrollTop=T)})}}}const A=document.querySelector("#persona_controls")||document.querySelector("#persona_description_lorebook")||document.querySelector("#persona_description");if(!A||!f)return;let v=r;if(v||(v=document.createElement("div"),v.id="st_pw_native_persona_helper",v.className="st-pw-inline-right-workbench"),v.className="st-pw-inline-right-workbench",A.id==="persona_description"?v.nextElementSibling!==A&&A.insertAdjacentElement("beforebegin",v):v.previousElementSibling!==A&&A.insertAdjacentElement("afterend",v),!t&&document.activeElement&&v.contains(document.activeElement)&&(document.activeElement.tagName==="INPUT"||document.activeElement.tagName==="TEXTAREA"||document.activeElement.tagName==="SELECT")&&document.activeElement.type!=="checkbox")return;const w=f.meta,_=f.lorebook||"",l=m&&w.boundCharacters.some(I=>I.toLowerCase()===m.toLowerCase()),p=d.filter(I=>!w.boundCharacters.some(R=>R.toLowerCase()===I.name.toLowerCase())),h=jt("right:binding"),$=jt("right:worldbooks"),E=jt("right:traits"),q=w.extraWorldbooks.filter(I=>I.enabled).length,M=w.traits.filter(I=>I.enabled).length,D=nt(w),W=`${D.length===0?"未分组":D.length===1?`组:${D[0]}`:`${D.length}组:${D[0]}+`} · 绑${w.boundCharacters.length}卡`,U=`
    <!-- 0. 使用足迹统计（聊过几个角色卡 · 几个聊天档 · 聊了多久） -->
    ${Ra(f)}

    <!-- 1. 分组、标签与角色分组绑定 -->
    <div class="st-pw-block ${h?"is-block-collapsed":""}">
      <div class="st-pw-block-header">
        ${Pt("right:binding","分组与绑定角色卡",W)}
        <div class="st-pw-inline-header-btns">
          ${!h&&m&&!l?`<button type="button" id="st_pw_bind_current_char_btn" class="menu_button st-pw-mini-btn" data-char="${k(m)}">+ 绑到当前角色「${x(m)}」</button>`:""}
          <button type="button" class="menu_button st-pw-mini-btn st-pw-preview-active-prompt-btn">生效预览</button>
          <button type="button" class="menu_button st-pw-mini-btn st-pw-native-wardrobe-btn" title="打开独立双栏大窗口">独立窗口</button>
        </div>
      </div>

      ${h?"":`
            <div class="st-pw-detail-meta-inputs">
              <input type="text" id="st_pw_detail_tags" class="text_pole" placeholder="标签 (逗号分隔)" value="${k(w.tags.join(", "))}" />
            </div>

            ${Xe(f,e)}

            ${ja(f,p,m)}
          `}
    </div>

    <!-- 1.5 变体克隆 & 状态快照预设 -->
    ${Oa(f)}

    <!-- 2. 世界书绑定（主世界书 + 附加世界书） -->
    <div class="st-pw-block ${$?"is-block-collapsed":""}">
      <div class="st-pw-block-header">
        ${Pt("right:worldbooks","世界书绑定",`${_?`主:${_}`:"未绑主书"}${q?` · +${q}书`:""}`)}
      </div>
      ${$?"":`
            <div class="st-pw-wb-bind-row">
              <span class="st-pw-field-label">主世界书</span>
              <select id="st_pw_primary_book_select" class="text_pole st-pw-flex-select">
                <option value="">— 未绑定 —</option>
                ${c.map(I=>`<option value="${k(I)}" ${_===I?"selected":""}>${x(I)}</option>`).join("")}
              </select>
              <button type="button" class="menu_button st-pw-mini-btn st-pw-act-popup-book" data-book="${k(_)}" ${_?"":"disabled"}>
                查看条目
              </button>
              <button type="button" class="menu_button st-pw-mini-btn st-pw-act-jump-book" data-book="${k(_)}" ${_?"":"disabled"}>
                跳转编辑器
              </button>
            </div>

            <div class="st-pw-wb-bind-row">
              <span class="st-pw-field-label">附加书</span>
              <select id="st_pw_add_extra_book_select" class="text_pole st-pw-flex-select">
                <option value="">添加额外关联世界书…</option>
                ${c.filter(I=>I!==_&&!w.extraWorldbooks.some(R=>R.name===I)).map(I=>`<option value="${k(I)}">${x(I)}</option>`).join("")}
              </select>
              <button type="button" id="st_pw_add_extra_book_btn" class="menu_button st-pw-mini-btn">添加</button>
            </div>

            ${w.extraWorldbooks.length>0?`
                  <div class="st-pw-compact-rows">
                    ${w.extraWorldbooks.map((I,R)=>`
                          <div class="st-pw-compact-row ${I.enabled?"":"is-disabled"}" data-idx="${R}">
                            <input type="checkbox" class="st-pw-toggle-extra-book" data-idx="${R}" ${I.enabled?"checked":""} />
                            <span class="st-pw-row-main-text">${x(I.name)}</span>
                            <button type="button" class="menu_button st-pw-mini-btn st-pw-act-popup-book" data-book="${k(I.name)}">条目</button>
                            <button type="button" class="menu_button st-pw-mini-btn st-pw-act-jump-book" data-book="${k(I.name)}">跳转</button>
                            <button type="button" class="st-pw-icon-btn st-pw-remove-extra-book" data-idx="${R}" title="移除"><i class="fa-solid fa-xmark"></i></button>
                          </div>
                        `).join("")}
                  </div>
                `:""}
          `}
    </div>

    <!-- 3. 随身设定 & 私密备注 -->
    <div class="st-pw-block ${E?"is-block-collapsed":""}">
      <div class="st-pw-block-header">
        ${Pt("right:traits",`随身设定 (${M}/${w.traits.length})`,`${M}/${w.traits.length} 启用${w.note?" · 有备注":""}`)}
        ${E?"":'<button type="button" id="st_pw_add_trait_btn" class="menu_button st-pw-mini-btn">+ 添加设定</button>'}
      </div>
      ${E?"":`
            ${w.traits.length===0?'<div class="st-pw-muted-hint">可添加随该 User 独立开关的补充设定片段（支持常驻或关键词触发）。</div>':`
                  <div class="st-pw-compact-rows">
                    ${w.traits.map((I,R)=>{const G=n.expandedTraitIdx===R,Y=I.triggerMode==="keyword";return`
                          <div class="st-pw-trait-row ${I.enabled?"":"is-disabled"}" data-idx="${R}">
                            <div class="st-pw-compact-row">
                              <input type="checkbox" class="st-pw-trait-enable" data-idx="${R}" ${I.enabled?"checked":""} />
                              <button type="button" class="st-pw-mode-tag ${Y?"is-keyword":"is-constant"} st-pw-trait-toggle-mode" data-idx="${R}" title="点击切换常驻 / 关键词">
                                <span class="st-pw-dot"></span>${Y?"关键词":"常驻"}
                              </button>
                              <span class="st-pw-row-main-text st-pw-trait-expand" data-idx="${R}">
                                ${x(I.title||`设定 #${R+1}`)}
                                ${Y&&I.keywords?`<small class="st-pw-muted"> (${x(I.keywords)})</small>`:""}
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
                                      <input type="text" class="text_pole st-pw-trait-title" data-idx="${R}" placeholder="标题" value="${k(I.title)}" />
                                      <input type="text" class="text_pole st-pw-trait-keywords" data-idx="${R}" placeholder="触发关键词（逗号分隔，仅关键词模式生效）" value="${k(I.keywords||"")}" />
                                    </div>
                                    <textarea class="text_pole st-pw-trait-content" data-idx="${R}" rows="4" placeholder="设定内容…">${x(I.content||"")}</textarea>
                                  </div>
                                `:""}
                          </div>
                        `}).join("")}
                  </div>
                `}
            <div class="st-pw-inline-note-row">
              <input type="text" id="st_pw_private_note" class="text_pole" placeholder="私密备注（仅自己可见，不发给 AI）…" value="${k(w.note)}" />
            </div>
          `}
    </div>
  `;if(v.childElementCount>0&&U===n.lastRightRenderedHtml)return;const z=C?C.scrollTop:0,tt=y?y.scrollTop:0,P=v.offsetHeight;P>0&&(v.style.minHeight=`${P}px`),n.lastRightRenderedHtml=U,v.innerHTML=U,Dt(v),v.querySelector(".st-pw-native-wardrobe-btn")?.addEventListener("click",()=>{Ee(f.avatarId)}),ta(v,f,o),y&&(y.scrollTop=tt),C&&(C.scrollTop=z),requestAnimationFrame(()=>{v.style.minHeight="",C&&Math.abs(C.scrollTop-z)>2&&(C.scrollTop=z)})}function F(){ve();const t=et().find(r=>r.isActive),e=document.querySelector("#st_pw_drawer_active_user"),a=document.querySelector("#st_pw_drawer_primary_book"),s=document.querySelector("#st_pw_drawer_extra_summary");if(e){const r=t?nt(t.meta):[];e.textContent=t?`${t.name}${r.length?` (${r.join(" / ")})`:""}`:"未检测到"}if(a&&(a.textContent=t?.lorebook||"未绑定"),s){const r=t?t.meta.extraWorldbooks.filter(i=>i.enabled).length:0,o=t?t.meta.traits.filter(i=>i.enabled).length:0;s.textContent=`${r} 附加书 · ${o} 随身设定`}It(),Ct()}function Rs(t,{isBoundToChar:e=!1,isHighlighted:a=!1,showUnlinkBtn:s=!1,selectedAvatarId:r=""}={}){const o=t.meta.extraWorldbooks.filter(g=>g.enabled).length,i=t.meta.traits.filter(g=>g.enabled).length,c=Array.isArray(t.meta.presets)?t.meta.presets:[],d=kt(t.avatarId),m=d.charCount>0||d.chatCount>0||d.durationMs>0,u=Rt(t.avatarId),b=r&&r===t.avatarId;return`
    <div class="st-pw-persona-item st-pw-picker-card ${b?"is-selected":""} ${t.isActive?"is-active-user":""}" data-avatar-id="${k(t.avatarId)}">
      <img class="st-pw-item-avatar b-loaded loaded" src="${k(t.avatarUrl)}" data-real-src="${k(t.avatarUrl)}" data-no-lazy="1" data-loaded="true" data-avatar-id="${k(t.avatarId)}" data-fallback-src="${k(u)}" decoding="async" alt="" />
      <div class="st-pw-item-main">
        <div class="st-pw-item-title-line">
          <span class="st-pw-item-name">${x(t.name)}</span>
          ${wa(t.meta)}
          ${a?'<span class="st-pw-tiny-tag st-pw-used-tag" title="本聊天档内曾使用过此 User">本档曾用</span>':""}
          ${t.isActive?'<span class="st-pw-tiny-tag">当前</span>':""}
        </div>
        <div class="st-pw-item-sub-line">
          ${t.lorebook?`<span class="st-pw-item-book">${x(t.lorebook)}</span>`:'<span class="st-pw-muted">未绑书</span>'}
          ${o?`<span>+${o}书</span>`:""}
          ${i?`<span>· ${i}设定</span>`:""}
          ${m?`<span class="st-pw-usage-badge">· ${d.charCount}角/${d.chatCount}档/${Ne(d.durationMs)}</span>`:""}
          ${t.meta.note?`<span class="st-pw-muted">· ${x(t.meta.note)}</span>`:""}
        </div>
        ${c.length>0?`
              <div class="st-pw-picker-preset-row">
                ${c.map(g=>`
                      <button type="button" class="st-pw-picker-preset-pill ${t.meta.activePresetId===g.id?"is-active-preset":""}" data-avatar-id="${k(t.avatarId)}" data-preset-id="${k(g.id)}" title="选用此 User 并立即切换至状态快照「${k(g.name)}」">
                        <i class="fa-solid fa-bolt"></i> ${x(g.name)}
                      </button>
                    `).join("")}
              </div>
            `:""}
      </div>
      <div class="st-pw-item-actions">
        <button type="button" class="st-pw-fav-btn ${t.meta.favorite?"is-fav":""}" data-avatar-id="${k(t.avatarId)}" title="收藏">
          <i class="fa-${t.meta.favorite?"solid":"regular"} fa-star"></i>
        </button>
        ${s&&e?`
              <button type="button" class="st-pw-icon-btn st-pw-picker-unlink-one" data-avatar-id="${k(t.avatarId)}" title="从当前角色移出此绑定">
                <i class="fa-solid fa-link-slash"></i>
              </button>
            `:""}
        <button type="button" class="menu_button st-pw-mini-btn ${b?"st-pw-primary-btn":""} st-pw-picker-choose-btn" data-avatar-id="${k(t.avatarId)}">
          ${b?"✓ 已选":"选用"}
        </button>
      </div>
    </div>
  `}function ea(t,{title:e="选择本次聊天 User 人设",subtitle:a="",currentChar:s=null,connectedIds:r=[],highlightedIds:o=new Set,selectedAvatarId:i="",compactEmbed:c=!1,hasRemoveAllBtn:d=!1,onSelect:m=null,onKeepCurrent:u=null,onRemoveAll:b=null,onOpenWardrobe:g=null}={}){if(!t)return;const S=Z(),f=String(s?.name||"").trim();let C="",y=!1,A=new Set(n.collapsedSections);const v=p=>{const h=new Set(r.filter(Boolean));if(f){const $=f.toLowerCase();for(const E of p)E.meta.boundCharacters.some(q=>q.toLowerCase()===$)&&h.add(E.avatarId)}return h},w=et();let _=v(w).size>0?"char_bound":"all";function l(){const p=et(),h=p.find(T=>T.isActive)||null,$=v(p),{customGroups:E}=Yt(p),q=S.sortBy||"default",M=S.viewMode||"standard",D=C.trim().toLowerCase(),W=zt(E);_==="char_bound"&&$.size===0&&(_="all"),_.startsWith("group:")&&!E.some(T=>T.id===_)&&(_=$.size>0?"char_bound":"all"),_.startsWith("gparent:")&&!W.some(T=>T.kind==="parent"&&T.sectionId===_)&&(_=$.size>0?"char_bound":"all");const U=p.filter(T=>T.meta.favorite).length,z=p.filter(T=>{const H=kt(T.avatarId);return H.chatCount>0||H.durationMs>0}).length,tt=document.activeElement&&t.contains(document.activeElement)&&document.activeElement.classList.contains("st-pw-picker-search"),P=tt?document.activeElement.selectionStart:null,I=t.querySelector(".st-pw-picker-list"),R=I?I.scrollTop:0;let G="";const Y=T=>Rs(T,{isBoundToChar:$.has(T.avatarId),isHighlighted:o.has(T.avatarId),showUnlinkBtn:!!f,selectedAvatarId:i});if(_==="char_bound"){const T=lt(p.filter(H=>$.has(H.avatarId)&&mt(H,D)),q);G=T.length?`<div class="st-pw-flat-list-body">${T.map(Y).join("")}</div>`:'<div class="st-pw-empty-state">无匹配的绑定人设，可切换上方「全部」或分组标签选用其他 User</div>'}else if(_==="fav"){const T=lt(p.filter(H=>H.meta.favorite&&mt(H,D)),q);G=T.length?`<div class="st-pw-flat-list-body">${T.map(Y).join("")}</div>`:'<div class="st-pw-empty-state">暂无收藏的 User</div>'}else if(_==="chatted"){const T=lt(p.filter(H=>{const J=kt(H.avatarId);return(J.chatCount>0||J.durationMs>0)&&mt(H,D)}),q);G=T.length?`<div class="st-pw-flat-list-body">${T.map(Y).join("")}</div>`:'<div class="st-pw-empty-state">暂无有聊天记录的 User</div>'}else if(_.startsWith("gparent:")){const T=_.slice(8),H=lt(p.filter(J=>nt(J.meta).some(B=>rt(B).parent===T)&&mt(J,D)),q);G=H.length?`<div class="st-pw-flat-list-body">${H.map(Y).join("")}</div>`:'<div class="st-pw-empty-state">该大类下无匹配 User</div>'}else if(_.startsWith("group:")){const T=E.find(J=>J.id===_),H=lt((T?T.members:[]).filter(J=>mt(J,D)),q);G=H.length?`<div class="st-pw-flat-list-body">${H.map(Y).join("")}</div>`:'<div class="st-pw-empty-state">该分组下无匹配 User</div>'}else if(!D&&E.length>0){const T=[];if($.size>0&&f){const B=`picker_char:${f}`,st=A.has(B),ct=lt(p.filter(it=>$.has(it.avatarId)),q);T.push(`
            <div class="st-pw-folder-section" data-section-id="${k(B)}">
              <div class="st-pw-folder-header">
                <div class="st-pw-folder-title-wrap st-pw-picker-folder-toggle" data-section-id="${k(B)}">
                  <i class="fa-solid fa-chevron-${st?"right":"down"} st-pw-folder-arrow"></i>
                  <i class="fa-solid fa-user-tag st-pw-folder-icon"></i>
                  <span class="st-pw-folder-name">${x(f)}（当前角色绑定）</span>
                  <span class="st-pw-folder-count">${ct.length}</span>
                </div>
              </div>
              ${st?"":`<div class="st-pw-folder-body">${ct.map(Y).join("")}</div>`}
            </div>
          `)}for(const B of W)if(B.kind==="leaf"){const st=B.group,ct=A.has(st.id),it=lt(st.members,q);if(it.length===0)continue;T.push(`
              <div class="st-pw-folder-section" data-section-id="${k(st.id)}">
                <div class="st-pw-folder-header">
                  <div class="st-pw-folder-title-wrap st-pw-picker-folder-toggle" data-section-id="${k(st.id)}">
                    <i class="fa-solid fa-chevron-${ct?"right":"down"} st-pw-folder-arrow"></i>
                    <i class="fa-${st.isSameNameGroup?"solid fa-user-group":"regular fa-folder"} st-pw-folder-icon"></i>
                    <span class="st-pw-folder-name">${x(st.name)}</span>
                    <span class="st-pw-folder-count">${it.length}</span>
                    ${st.isSameNameGroup?'<span class="st-pw-tiny-tag st-pw-samename-tag">同名</span>':""}
                  </div>
                </div>
                ${ct?"":`<div class="st-pw-folder-body">${it.map(Y).join("")}</div>`}
              </div>
            `)}else{if(B.uniqueCount===0)continue;const st=A.has(B.sectionId),ct=B.directGroup?lt(B.directGroup.members,q):[],it=B.children.map(gt=>{const pt=lt(gt.group.members,q);if(pt.length===0)return"";const Xt=A.has(gt.group.id);return`
                  <div class="st-pw-folder-section st-pw-subfolder-section" data-section-id="${k(gt.group.id)}">
                    <div class="st-pw-folder-header">
                      <div class="st-pw-folder-title-wrap st-pw-picker-folder-toggle" data-section-id="${k(gt.group.id)}">
                        <i class="fa-solid fa-chevron-${Xt?"right":"down"} st-pw-folder-arrow"></i>
                        <i class="fa-solid fa-folder-tree st-pw-folder-icon"></i>
                        <span class="st-pw-folder-name">${x(gt.childName)}</span>
                        <span class="st-pw-folder-count">${pt.length}</span>
                      </div>
                    </div>
                    ${Xt?"":`<div class="st-pw-folder-body">${pt.map(Y).join("")}</div>`}
                  </div>
                `}).filter(Boolean).join("");T.push(`
              <div class="st-pw-folder-section st-pw-parent-folder-section" data-section-id="${k(B.sectionId)}">
                <div class="st-pw-folder-header st-pw-parent-folder-header">
                  <div class="st-pw-folder-title-wrap st-pw-picker-folder-toggle" data-section-id="${k(B.sectionId)}">
                    <i class="fa-solid fa-chevron-${st?"right":"down"} st-pw-folder-arrow"></i>
                    <i class="fa-solid fa-folder${st?"":"-open"} st-pw-folder-icon"></i>
                    <span class="st-pw-folder-name">${x(B.parentName)}</span>
                    <span class="st-pw-folder-count">${B.uniqueCount}</span>
                    <span class="st-pw-tiny-tag">${B.children.length}子组</span>
                  </div>
                </div>
                ${st?"":`
                      ${ct.length?`<div class="st-pw-folder-body">${ct.map(Y).join("")}</div>`:""}
                      <div class="st-pw-subfolders-wrap">${it}</div>
                    `}
              </div>
            `)}const H=new Set(E.flatMap(B=>B.members.map(st=>st.avatarId))),J=lt(p.filter(B=>!H.has(B.avatarId)&&!$.has(B.avatarId)),q);if(J.length>0){const B=A.has("picker_ungrouped");T.push(`
            <div class="st-pw-folder-section" data-section-id="picker_ungrouped">
              <div class="st-pw-folder-header">
                <div class="st-pw-folder-title-wrap st-pw-picker-folder-toggle" data-section-id="picker_ungrouped">
                  <i class="fa-solid fa-chevron-${B?"right":"down"} st-pw-folder-arrow"></i>
                  <span class="st-pw-folder-name st-pw-muted">其他未分组</span>
                  <span class="st-pw-folder-count">${J.length}</span>
                </div>
              </div>
              ${B?"":`<div class="st-pw-folder-body">${J.map(Y).join("")}</div>`}
            </div>
          `)}G=T.length?T.join(""):'<div class="st-pw-empty-state">暂无人设</div>'}else{const T=lt(p.filter(H=>mt(H,D)),q);G=T.length?`<div class="st-pw-flat-list-body">${T.map(Y).join("")}</div>`:'<div class="st-pw-empty-state">无匹配人设</div>'}if(t.innerHTML=`
      <div class="st-pw-picker-wrap ${c?"is-compact-embed":""}">
        ${c?"":`
              <div class="st-pw-picker-header">
                <div class="st-pw-picker-title-group">
                  ${s?.avatarUrl?`<img class="st-pw-picker-char-avatar" src="${k(s.avatarUrl)}" alt="" onerror="this.style.display='none'" />`:'<i class="fa-solid fa-masks-theater st-pw-picker-icon"></i>'}
                  <div class="st-pw-picker-titles">
                    <div class="st-pw-picker-main-title">${x(e)}</div>
                    <div class="st-pw-picker-sub-title">
                      ${a?`${x(a)} · `:""}当前使用：<strong>${x(h?.name||"无")}</strong>
                    </div>
                  </div>
                </div>
              </div>
            `}

        <div class="st-pw-picker-toolbar">
          <input type="text" class="text_pole st-pw-picker-search" placeholder="搜索 User、分组、标签、世界书…" value="${k(C)}" autocomplete="off" />
          <select class="text_pole st-pw-sort-select st-pw-picker-sort" title="排序方式">
            <option value="default" ${q==="default"?"selected":""}>排序：默认</option>
            <option value="recent" ${q==="recent"?"selected":""}>排序：最近使用</option>
            <option value="duration" ${q==="duration"?"selected":""}>排序：聊天时长</option>
            <option value="chats" ${q==="chats"?"selected":""}>排序：聊天档数</option>
            <option value="fav" ${q==="fav"?"selected":""}>排序：收藏优先</option>
            <option value="name" ${q==="name"?"selected":""}>排序：名称 A-Z</option>
          </select>
          <div class="st-pw-view-seg" role="group" aria-label="视图切换">
            <button type="button" class="st-pw-view-seg-btn ${M==="standard"?"active":""}" data-view-mode="standard" title="标准双行视图"><i class="fa-solid fa-bars"></i></button>
            <button type="button" class="st-pw-view-seg-btn ${M==="compact"?"active":""}" data-view-mode="compact" title="紧凑单行视图"><i class="fa-solid fa-grip-lines"></i></button>
            <button type="button" class="st-pw-view-seg-btn ${M==="grid"?"active":""}" data-view-mode="grid" title="头像宫格视图"><i class="fa-solid fa-border-all"></i></button>
          </div>
        </div>

        <div class="st-pw-group-tabs st-pw-picker-tabs">
          ${$.size>0?`
                <button type="button" class="st-pw-filter-pill ${_==="char_bound"?"active":""}" data-picker-tab="char_bound">
                  <i class="fa-solid fa-star"></i> 当前角色绑定 (${$.size})
                </button>
              `:""}
          <button type="button" class="st-pw-filter-pill ${_==="all"?"active":""}" data-picker-tab="all">
            全部 (${p.length})
          </button>
          ${z>0?`<button type="button" class="st-pw-filter-pill ${_==="chatted"?"active":""}" data-picker-tab="chatted">已聊过 (${z})</button>`:""}
          ${U>0?`<button type="button" class="st-pw-filter-pill ${_==="fav"?"active":""}" data-picker-tab="fav">收藏 (${U})</button>`:""}
          ${W.length<=3&&E.length<=4?W.map(T=>T.kind==="parent"?`
                        <button type="button" class="st-pw-filter-pill ${_===T.sectionId?"active":""}" data-picker-tab="${k(T.sectionId)}">
                          <i class="fa-solid fa-folder-open"></i> ${x(T.parentName)} (${T.uniqueCount})
                        </button>
                      `:`
                        <button type="button" class="st-pw-filter-pill ${_===T.group.id?"active":""}" data-picker-tab="${k(T.group.id)}">
                          ${x(T.group.name)} (${T.group.members.length})
                        </button>
                      `).join(""):`
                <select class="text_pole st-pw-char-filter-select st-pw-picker-group-select ${_.startsWith("group:")||_.startsWith("gparent:")?"is-active-select":""}">
                  <option value="all">按分组筛选 (${E.length})…</option>
                  ${W.map(T=>{if(T.kind==="leaf")return`<option value="${k(T.group.id)}" ${_===T.group.id?"selected":""}>📁 ${x(T.group.name)} (${T.group.members.length})</option>`;const H=`<option value="${k(T.sectionId)}" ${_===T.sectionId?"selected":""}>📁 ${x(T.parentName)} · 全部 (${T.uniqueCount})</option>`,J=T.children.map(B=>`<option value="${k(B.group.id)}" ${_===B.group.id?"selected":""}>　├ 📂 ${x(B.childName)} (${B.group.members.length})</option>`).join("");return H+J}).join("")}
                </select>
              `}
        </div>

        <div class="st-pw-persona-list st-pw-picker-list is-view-${k(M)}">
          ${G}
        </div>

        <div class="st-pw-picker-footer">
          <div class="st-pw-picker-footer-left">
            ${f?`
                  <label class="st-pw-picker-bind-chk" title="勾选后，若从「全部」或其他分组选用了尚未绑定此角色的 User，会自动将其加入「${k(f)}」的角色组">
                    <input type="checkbox" class="st-pw-picker-auto-bind" ${y?"checked":""} />
                    <span>顺便绑到「${x(f)}」</span>
                  </label>
                `:""}
          </div>
          ${c?"":`
                <div class="st-pw-picker-footer-btns">
                  ${d&&$.size>0?'<button type="button" class="menu_button st-pw-mini-btn st-pw-picker-remove-all-btn">清空此卡绑定</button>':""}
                  <button type="button" class="menu_button st-pw-mini-btn st-pw-picker-open-wardrobe-btn">
                    <i class="fa-solid fa-id-card-clip"></i> 打开人设管理
                  </button>
                  <button type="button" class="menu_button st-pw-mini-btn st-pw-primary-btn st-pw-picker-keep-btn">
                    保持当前 (${x(h?.name||"不切换")})
                  </button>
                </div>
              `}
        </div>
      </div>
    `,Dt(t),tt){const T=t.querySelector(".st-pw-picker-search");T&&(T.focus({preventScroll:!0}),typeof P=="number"&&T.setSelectionRange(P,P))}const $t=t.querySelector(".st-pw-picker-list");$t&&R>0&&($t.scrollTop=R);const ft=t.querySelector(".st-pw-picker-search");ft?.addEventListener("keydown",T=>{T.key==="Enter"&&(T.preventDefault(),T.stopPropagation())});let at=!1;ft?.addEventListener("compositionstart",()=>{at=!0}),ft?.addEventListener("compositionend",T=>{at=!1,C=T.target.value,l()}),ft?.addEventListener("input",T=>{C=T.target.value,!(at||T.isComposing)&&l()}),t.querySelector(".st-pw-picker-sort")?.addEventListener("change",T=>{S.sortBy=T.target.value||"default",T.target.blur?.(),j(),O(),l()}),t.querySelectorAll(".st-pw-view-seg-btn[data-view-mode]").forEach(T=>{T.addEventListener("click",H=>{H.stopPropagation(),S.viewMode=T.getAttribute("data-view-mode")||"standard",j(),O(),l()})}),t.querySelectorAll("[data-picker-tab]").forEach(T=>{T.addEventListener("click",H=>{H.stopPropagation(),_=T.getAttribute("data-picker-tab")||"all",l()})}),t.querySelector(".st-pw-picker-group-select")?.addEventListener("change",T=>{_=T.target.value||"all",T.target.blur?.(),l()}),t.querySelectorAll(".st-pw-picker-folder-toggle").forEach(T=>{T.addEventListener("click",H=>{H.stopPropagation();const J=T.getAttribute("data-section-id");J&&(A.has(J)?A.delete(J):A.add(J),l())})}),t.querySelector(".st-pw-picker-auto-bind")?.addEventListener("change",T=>{y=!!T.target.checked}),t.querySelectorAll(".st-pw-fav-btn").forEach(T=>{T.addEventListener("click",H=>{H.stopPropagation();const J=T.getAttribute("data-avatar-id");if(!J)return;const B=ot(J);B.favorite=!B.favorite,j(),O(),l()})}),t.querySelectorAll(".st-pw-picker-unlink-one").forEach(T=>{T.addEventListener("click",async H=>{H.stopPropagation();const J=T.getAttribute("data-avatar-id");!J||!f||(await Jt(J,f),l())})}),t.querySelectorAll(".st-pw-picker-preset-pill").forEach(T=>{T.addEventListener("click",async H=>{H.stopPropagation();const J=T.getAttribute("data-avatar-id"),B=T.getAttribute("data-preset-id")||"";J&&await m?.({avatarId:J,presetId:B,autoBind:y})})}),t.querySelectorAll(".st-pw-picker-card").forEach(T=>{T.addEventListener("click",async H=>{if(H.target.closest(".st-pw-fav-btn")||H.target.closest(".st-pw-picker-unlink-one")||H.target.closest(".st-pw-picker-preset-pill"))return;H.stopPropagation();const J=T.getAttribute("data-avatar-id");J&&await m?.({avatarId:J,presetId:"",autoBind:y})})}),t.querySelector(".st-pw-picker-keep-btn")?.addEventListener("click",T=>{T.stopPropagation(),u?.()}),t.querySelector(".st-pw-picker-remove-all-btn")?.addEventListener("click",T=>{T.stopPropagation(),b?.()}),t.querySelector(".st-pw-picker-open-wardrobe-btn")?.addEventListener("click",T=>{T.stopPropagation(),g?.()})}l()}async function be({avatarId:t,presetId:e="",autoBind:a=!1,charName:s="",lockToChatIfEnabled:r=!0}={}){if(t){if(await vt(),a&&s&&await xt(t,s,{skipRefresh:!0}),await pe(t,{allowChatAutoLock:r}),e){const o=et().find(i=>i.avatarId===t);o&&await Ae(o,e)}if(r)try{const o=Q();typeof n.hostPersonasModule?.lockPersona=="function"?await n.hostPersonasModule.lockPersona("chat"):typeof n.hostPersonasModule?.setPersonaLockState=="function"?await n.hostPersonasModule.setPersonaLockState(!0,"chat"):o.chatMetadata&&typeof o.chatMetadata=="object"&&(o.chatMetadata.persona=t,o.saveMetadataDebounced?.()),o.chatMetadata&&typeof o.chatMetadata=="object"&&!o.chatMetadata.persona&&(o.chatMetadata.persona=t,o.saveMetadataDebounced?.())}catch{}O(),F()}}function he(t){let e=null,a,s=!1;try{e=Q().powerUserSettings||globalThis.power_user,e&&e.default_persona&&(a=e.default_persona,s=!0,e.default_persona=null)}catch{}const r=()=>{s&&e&&!e.default_persona&&(e.default_persona=a)};try{const i=(Q()?.Popup||n.hostPopupModule?.Popup)?.util?.popups?.find(c=>c?.dlg===t);if(i&&typeof i.complete=="function"){Promise.resolve(i.complete(null)).finally(()=>{setTimeout(r,35)});return}}catch{}const o=t.querySelector(".popup-button-ok");if(o)o.click();else try{t.close?.()}catch{}setTimeout(r,35)}function Os(t){if(!(t instanceof HTMLElement)||t.dataset.stPwTaken==="1"||!Z().takeoverChatPersonaSelector)return;const e=t.querySelector(".popup-content"),a=e?.querySelector(".persona-list.avatars_inline");if(!e||!a)return;t.dataset.stPwTaken="1";const s=new Map,r=new Set;if(a.querySelectorAll('.avatar[data-type="persona"][data-pid]').forEach(u=>{const b=String(u.getAttribute("data-pid")||"").trim();b&&(s.set(b,u),u.classList.contains("is_active")&&r.add(b))}),n.pendingNewChatPersonaChoice&&n.pendingNewChatPersonaChoice.confirmed&&n.pendingNewChatPersonaChoice.suppressPopupUntil>Date.now()){const u=n.pendingNewChatPersonaChoice;u.consumedByPopup=!0,n.pendingNewChatPersonaChoice=null,t.style.display="none",t.style.opacity="0",t.style.pointerEvents="none",setTimeout(async()=>{u.autoBind&&u.charName&&await xt(u.avatarId,u.charName,{skipRefresh:!0});const b=s.get(u.avatarId);b?(b.click(),setTimeout(async()=>{if(ot(u.avatarId).lastUsedAt=Date.now(),u.presetId&&!u.appliedFallback){const g=et().find(S=>S.avatarId===u.avatarId);g&&await Ae(g,u.presetId)}j(),F()},50)):(he(t),u.appliedFallback||setTimeout(async()=>{await be({avatarId:u.avatarId,presetId:u.presetId,autoBind:!1,charName:u.charName,lockToChatIfEnabled:!0})},40))},0);return}const o=Tt(),i=t.querySelector('.popup-controls .popup-button-custom[data-result="2"]'),c=e.querySelector("h3")?.textContent?.trim()||"";t.classList.add("st-pw-chat-picker-dialog"),Array.from(e.children).forEach(u=>{u instanceof HTMLElement&&(u.style.display="none")});const d=document.createElement("div");d.className="st-pw-chat-picker-host",d.addEventListener("mousedown",u=>u.stopPropagation()),d.addEventListener("touchstart",u=>u.stopPropagation(),{passive:!0}),e.appendChild(d);const m=o?.name?`为「${o.name}」选择聊天 User`:c||"选择聊天 User 人设";ea(d,{title:m,subtitle:s.size>0?`已关联 ${s.size} 套人设，也可切到全部分组任选`:"",currentChar:o,connectedIds:[...s.keys()],highlightedIds:r,hasRemoveAllBtn:!!i,onSelect:async({avatarId:u,presetId:b,autoBind:g})=>{g&&o?.name&&await xt(u,o.name,{skipRefresh:!0});const S=s.get(u);S?(S.click(),setTimeout(async()=>{try{if(ot(u).lastUsedAt=Date.now(),b){const f=et().find(C=>C.avatarId===u);f&&await Ae(f,b)}j(),F()}catch{}},60)):(he(t),setTimeout(async()=>{await be({avatarId:u,presetId:b,autoBind:!1,charName:o?.name||"",lockToChatIfEnabled:!0})},40))},onKeepCurrent:()=>{he(t)},onRemoveAll:async()=>{if(o?.name){const u=o.name.toLowerCase();for(const b of et())b.meta.boundCharacters.some(g=>g.toLowerCase()===u)&&(b.meta.boundCharacters=b.meta.boundCharacters.filter(g=>g.toLowerCase()!==u));j(),O()}i?i.click():he(t),setTimeout(()=>F(),50)},onOpenWardrobe:()=>{he(t),setTimeout(()=>Zt(),40)}})}function Ds(t){if(!(t instanceof HTMLElement)||t.dataset.stPwNewChatEnhanced==="1"||!Z().takeoverChatPersonaSelector)return;const e=t.querySelector("#del_chat_checkbox"),a=t.querySelector(".popup-content");if(!e||!a)return;t.dataset.stPwNewChatEnhanced="1",n.pendingNewChatPersonaChoice=null;const s=Tt();let r=!1,o="",i="",c=!1;const d=document.createElement("div");d.className="st-pw-newchat-inline-box",d.addEventListener("mousedown",u=>u.stopPropagation()),d.addEventListener("touchstart",u=>u.stopPropagation(),{passive:!0}),a.appendChild(d),t.querySelector(".popup-button-ok")?.addEventListener("click",()=>{o&&(n.pendingNewChatPersonaChoice={avatarId:o,presetId:i,autoBind:c,charName:s?.name||"",confirmed:!0,consumedByPopup:!1,appliedFallback:!1,suppressPopupUntil:Date.now()+5e3})},!0),t.querySelector(".popup-button-cancel")?.addEventListener("click",()=>{n.pendingNewChatPersonaChoice=null}),t.addEventListener("cancel",()=>{n.pendingNewChatPersonaChoice=null});function m(){const u=et(),b=u.find(C=>C.isActive)||u[0]||null,g=o&&u.find(C=>C.avatarId===o)||b,S=i&&g?(g.meta?.presets||[]).find(C=>C.id===i):null,f=s?.name?u.filter(C=>C.meta.boundCharacters.some(y=>y.toLowerCase()===s.name.toLowerCase())).length:0;if(t.classList.toggle("st-pw-newchat-expanded-dialog",r),d.innerHTML=`
      <div class="st-pw-newchat-bar ${o?"has-explicit-choice":""}">
        <div class="st-pw-newchat-cur">
          ${g?`<img class="st-pw-newchat-avatar b-loaded loaded" src="${k(g.avatarUrl)}" data-avatar-id="${k(g.avatarId)}" data-fallback-src="${k(Rt(g.avatarId))}" alt="" />`:""}
          <div class="st-pw-newchat-info">
            <div class="st-pw-newchat-label">
              ${o?"已选新档 User：":"新聊天 User："}<strong>${x(g?.name||"默认")}</strong>
              ${S?`<span class="st-pw-tiny-tag">⚡ ${x(S.name)}</span>`:""}
            </div>
            <div class="st-pw-newchat-sub">
              ${!o&&f>=2?`该角色绑有 ${f} 套人设（点确定后将弹出人设选择，也可在此提前选定）`:g?.lorebook?`主世界书：${x(g.lorebook)}`:"可点右侧按分组切换新档人设"}
            </div>
          </div>
        </div>
        <button type="button" class="menu_button st-pw-mini-btn st-pw-newchat-toggle-btn">
          <i class="fa-solid fa-id-card-clip"></i> ${r?"收起列表 ▴":"按分组选人设 ▾"}
        </button>
      </div>
      ${r?'<div class="st-pw-newchat-picker-mount"></div>':""}
    `,Dt(d),d.querySelector(".st-pw-newchat-toggle-btn")?.addEventListener("click",C=>{C.stopPropagation(),r=!r,m()}),r){const C=d.querySelector(".st-pw-newchat-picker-mount");ea(C,{currentChar:s,selectedAvatarId:o||b?.avatarId||"",compactEmbed:!0,onSelect:async({avatarId:y,presetId:A,autoBind:v})=>{o=y,i=A||"",c=!!v,r=!1,m()}})}}m()}function Ws(t,e=[]){let a=document.querySelector("#st_pw_chat_picker_modal");a||(a=document.createElement("div"),a.id="st_pw_chat_picker_modal",a.className="st-pw-modal-backdrop",document.body.appendChild(a)),Ht(a),a.classList.remove("st-pw-hidden"),a.innerHTML=`
    <div class="st-pw-wb-dialog st-pw-standalone-picker-dialog" role="dialog" aria-modal="true">
      <div class="st-pw-chat-picker-host"></div>
    </div>
  `;const s=a.querySelector(".st-pw-chat-picker-host");ea(s,{title:t?.name?`为「${t.name}」选择本次聊天 User`:"选择聊天 User 人设",subtitle:e.length>0?`检测到 ${e.length} 套关联人设`:"",currentChar:t,connectedIds:e.map(r=>r.avatarId),onSelect:async({avatarId:r,presetId:o,autoBind:i})=>{a.classList.add("st-pw-hidden"),await be({avatarId:r,presetId:o,autoBind:i,charName:t?.name||"",lockToChatIfEnabled:!0})},onKeepCurrent:()=>{a.classList.add("st-pw-hidden")},onOpenWardrobe:()=>{a.classList.add("st-pw-hidden"),Zt()}})}function Fa(t){t instanceof HTMLElement&&t.matches?.("dialog.popup")&&(t.querySelector(".persona-list.avatars_inline")?Os(t):t.querySelector("#del_chat_checkbox")&&Ds(t))}function Fs(){if(n.popupObserver||typeof MutationObserver!="function"||!document.body)return;try{document.querySelectorAll("dialog.popup").forEach(e=>Fa(e))}catch{}const t=new MutationObserver(e=>{for(const a of e)for(const s of a.addedNodes||[])s instanceof HTMLElement&&Fa(s)});try{t.observe(document.body,{childList:!0}),n.popupObserver=t,n.disposers.push(()=>{t.disconnect(),n.popupObserver=null})}catch{}}function Hs(){Ft(),F();const t=Z();if(n.pendingNewChatPersonaChoice&&n.pendingNewChatPersonaChoice.confirmed&&n.pendingNewChatPersonaChoice.suppressPopupUntil>Date.now()){const e=n.pendingNewChatPersonaChoice;setTimeout(async()=>{e.consumedByPopup||e.appliedFallback||(e.appliedFallback=!0,await be({avatarId:e.avatarId,presetId:e.presetId,autoBind:e.autoBind,charName:e.charName,lockToChatIfEnabled:!0}))},320);return}try{const e=Tt();if(!e?.name)return;const a=et().filter(s=>s.meta.boundCharacters.some(r=>r.toLowerCase()===e.name.toLowerCase()));if(typeof n.hostPersonasModule?.setCharacterDedicatedPersonaEntries=="function"&&a.length>=1){const s=Q();if(a.length>=2&&e.avatar){const c=(s.characters||[]).find(d=>d?.avatar===e.avatar);c&&ce(c).length>0&&n.hostPersonasModule.setCharacterDedicatedPersonaEntries(e.avatar,[],{restoreRemovedToGlobal:!0}).catch(()=>{})}const r=(Array.isArray(s.chat)?s.chat:[]).some(c=>c?.is_user),o=!!s.chatMetadata?.persona,i=`${e.avatar||e.name}::${s.chatId||""}`;if(!r&&!o&&n.lastLukerPromptedChatKey!==i){if(a.length>=2&&t.takeoverChatPersonaSelector){n.lastLukerPromptedChatKey=i,setTimeout(()=>{document.querySelector("dialog.st-pw-chat-picker-dialog[open]")||Ws(e,a)},90);return}if(a.length===1&&t.autoSwitchOnCharacterChat){n.lastLukerPromptedChatKey=i,setTimeout(()=>{be({avatarId:a[0].avatarId,charName:e.name,lockToChatIfEnabled:!0})},90);return}}}if(!t.autoSwitchOnCharacterChat)return;if(a.length>0&&!a.some(s=>s.isActive)){const s=a.map(r=>r.name).join(" / ");globalThis.toastr?.info?.(`当前角色「${e.name}」组内有 ${a.length} 套人设：${s}`)}}catch{}}function Bs(){try{const t=Q(),{SlashCommandParser:e,SlashCommand:a,SlashCommandArgument:s,ARGUMENT_TYPE:r}=t;if(!e?.addCommandObject||!a?.fromProps||e.commands?.pwardrobe)return;e.addCommandObject(a.fromProps({name:"pwardrobe",aliases:["userwardrobe"],callback:async(o,i)=>{const c=String(i??"").trim();if(!c)return Zt(),"";const d=et().find(m=>m.name.toLowerCase()===c.toLowerCase()||m.avatarId.toLowerCase()===c.toLowerCase());return d?(await pe(d.avatarId),d.name):(Zt(),"")},unnamedArgumentList:s?.fromProps?[s.fromProps({description:"User 名字（留空打开管理面板）",typeList:r?.STRING?[r.STRING]:["string"],isRequired:!1})]:[],helpString:"<div>打开 User 人设管理，或直接按名字切换当前 User。</div>"}))}catch(t){console.warn(`[${X}] 注册斜杠命令跳过:`,t)}}async function Ha(t){const e=String(t||"").trim();if(!e)return;const a=[`User Avatars/${encodeURIComponent(e)}`];try{const s=Q();typeof s.getThumbnailUrl=="function"&&!n.personaThumbnailUnsupported&&a.push(s.getThumbnailUrl("persona",e))}catch{}await Promise.all(a.map(s=>fetch(s,{cache:"reload"}).catch(()=>{})))}function zs(){const t="__TAURITAVERN_HANDLE_BACK__";if(globalThis[t]?._stPwWrapped||!qe()&&typeof globalThis[t]!="function")return;const e=typeof globalThis[t]=="function"?globalThis[t]:null,a=()=>ua()?e?!!e():!1:La()?!0:e?!!e():!1;a._stPwWrapped=!0,a._stPwPrev=e,globalThis[t]=a,n.disposers.push(()=>{globalThis[t]===a&&(e?globalThis[t]=e:delete globalThis[t])})}async function Ba(){try{const t=Q(),e=typeof t.getRequestHeaders=="function"?t.getRequestHeaders():{},a=await fetch("/api/extensions/discover",{method:"GET",headers:e});if(!a.ok)return{found:!1,isGlobal:!1};const s=await a.json();if(!Array.isArray(s))return{found:!1,isGlobal:!1};const r=s.find(o=>o?.name===ca||String(o?.name||"").endsWith(`/${X}`));return{found:!!r,isGlobal:r?.type==="global"}}catch{return{found:!1,isGlobal:!1}}}async function Gs({manual:t=!1}={}){if(n.isCheckingUpdate||n.isUpdatingExtension)return!1;if(!t){if(!Z().autoCheckUpdate)return!1;try{globalThis.sessionStorage?.getItem(ee)==="1"&&(n.updateAvailable=!0,O(),F());const s=Number(globalThis.sessionStorage?.getItem(Te)||0);if(s>0&&Date.now()-s<ns)return n.updateAvailable}catch{}}n.isCheckingUpdate=!0,t&&(O(),F());const e=typeof AbortController<"u"?new AbortController:null,a=e?setTimeout(()=>e.abort(),12e3):null;try{const s=await Ba();n.updateScopeGlobal=s.isGlobal;const r=Q(),o=typeof r.getRequestHeaders=="function"?r.getRequestHeaders():{"Content-Type":"application/json"},i=await fetch("/api/extensions/version",{method:"POST",headers:o,body:JSON.stringify({extensionName:X,global:s.isGlobal}),...e?{signal:e.signal}:{}});if(!i.ok)return t&&globalThis.toastr?.warning?.("无法连接更新检查接口，请确认酒馆网络通畅或在扩展管理中查看"),!1;const c=await i.json();try{globalThis.sessionStorage?.setItem(Te,String(Date.now()))}catch{}if(!c?.remoteUrl){n.updateAvailable=!1;try{globalThis.sessionStorage?.removeItem(ee)}catch{}return t&&globalThis.toastr?.info?.("当前为本地文件夹拷贝安装（未绑定 Git 仓库），如需在线一键更新建议通过仓库链接安装"),!1}if(c.isUpToDate===!1){n.updateAvailable=!0,t&&(n.updateDismissedThisSession=!1);try{globalThis.sessionStorage?.setItem(ee,"1")}catch{}return(t||!n.hasShownAutoUpdateToast)&&(n.hasShownAutoUpdateToast=!0,globalThis.toastr?.info?.("检测到新版本可更新！打开人设栏点顶部「一键更新」即可直接升级。","User 人设管理 · 发现新版本 ✨",{timeOut:8500,onclick:()=>{Zt()}})),!0}n.updateAvailable=!1;try{globalThis.sessionStorage?.removeItem(ee)}catch{}if(t){const d=c.currentCommitHash?` · ${String(c.currentCommitHash).slice(0,7)}`:"";globalThis.toastr?.success?.(`当前已是最新版本 (v${rs}${d})`)}return!1}catch{return t&&globalThis.toastr?.warning?.("检查更新超时，请稍后再试或前往扩展管理手动更新"),!1}finally{a&&clearTimeout(a),n.isCheckingUpdate=!1,O(),F()}}async function Vs(){if(n.isUpdatingExtension)return!1;n.isUpdatingExtension=!0,O(),F();try{const t=await Ba(),e=Q(),a=typeof e.getRequestHeaders=="function"?e.getRequestHeaders():{"Content-Type":"application/json"},s=await fetch("/api/extensions/update",{method:"POST",headers:a,body:JSON.stringify({extensionName:X,global:t.isGlobal})});if(!s.ok){const r=await s.text().catch(()=>"");return globalThis.toastr?.error?.(`自动更新未完成：${r||s.statusText}（可前往酒馆扩展管理中手动更新）`),!1}n.updateAvailable=!1,n.updateDismissedThisSession=!1;try{globalThis.sessionStorage?.removeItem(ee),globalThis.sessionStorage?.setItem(Te,String(Date.now()))}catch{}return await Promise.all(["index.js","style.css","manifest.json"].map(r=>fetch(`/scripts/extensions/${ca}/${r}`,{cache:"reload"}).catch(()=>{}))),n.isUpdatingExtension=!1,O(),F(),await St("更新已完成 ✨","User 人设管理已拉取最新版本并刷新缓存！现在立即重新加载页面使新功能生效吗？")?(j(),location.reload()):globalThis.toastr?.success?.("更新已完成，下次刷新页面后生效"),!0}catch(t){return globalThis.toastr?.error?.(`更新失败：${t?.message||t}`),!1}finally{n.isUpdatingExtension&&(n.isUpdatingExtension=!1,O(),F())}}async function za(){if(n.initialized)return;n.initialized=!0,ba(),await pa(),await vt(),await wt(),Z(),ie(),le(),Bs(),fs(),Fs(),Ft(),F(),ne(450),n.updateCheckTimerId&&clearTimeout(n.updateCheckTimerId),n.updateCheckTimerId=setTimeout(()=>{n.updateCheckTimerId=null},3200);const t=i=>{if(n.lastUserInteractionAt=Date.now(),i.key==="Escape"){if(ua())return;La()&&i.stopPropagation()}};document.addEventListener("keydown",t),n.disposers.push(()=>document.removeEventListener("keydown",t));const e=()=>{n.lastUserInteractionAt=Date.now()};document.addEventListener("mousedown",e,{passive:!0}),document.addEventListener("touchstart",e,{passive:!0}),n.disposers.push(()=>{document.removeEventListener("mousedown",e),document.removeEventListener("touchstart",e)});const a=setInterval(()=>{try{if(document.hidden||Date.now()-n.lastUserInteractionAt>12e4)return;const i=Q(),c=dt();if(!c)return;let d="",m="";if(i.groupId){const g=(Array.isArray(i.groups)?i.groups:[]).find(S=>String(S?.id)===String(i.groupId));if(!g)return;d=String(g.avatar_url||`group:${g.id}`).trim(),m=String(g.chat_id||i.chatId||(typeof i.getCurrentChatId=="function"?i.getCurrentChatId():"")||"active_group_chat").replace(/\.jsonl$/i,"").trim()}else{const g=i.characterId;if(g==null||Number(g)<0)return;const S=i.characters?.[g];if(!S?.avatar)return;d=String(S.avatar).trim(),m=String(S.chat||i.chatId||(typeof i.getCurrentChatId=="function"?i.getCurrentChatId():"")||"active_chat").replace(/\.jsonl$/i,"").trim()}if(!d||!m)return;const u=ot(c),b=`${d}::${m}`;u.usageStats.chats[b]?(u.usageStats.chats[b].durationMs=(Number(u.usageStats.chats[b].durationMs)||0)+15e3,u.usageStats.chats[b].lastActive=Date.now()):u.usageStats.extraLiveMs=(Number(u.usageStats.extraLiveMs)||0)+15e3,n.lastUsageDirty=!0}catch{}},15e3);n.disposers.push(()=>clearInterval(a));const s=()=>{document.hidden&&n.lastUsageDirty&&(n.lastUsageDirty=!1,j())};document.addEventListener("visibilitychange",s),n.disposers.push(()=>document.removeEventListener("visibilitychange",s));const r=i=>{const c=i.target;if(!(c instanceof HTMLInputElement)||c.id!=="avatar_upload_file"||!c.files||c.files.length===0)return;const d=document.querySelector("#avatar_upload_overwrite")?.value?.trim()||dt();for(const m of[700,2e3,4200])setTimeout(async()=>{const u=Date.now();d&&(n.avatarCacheBust.set(d,u),await Ha(d));const b=dt();b&&(n.avatarCacheBust.set(b,u),b!==d&&await Ha(b)),await wt(),O(),F()},m)};document.addEventListener("change",r,!0),n.disposers.push(()=>document.removeEventListener("change",r,!0));const o=document.querySelector("#persona-management-button > .drawer-toggle");if(o){const i=c=>{c?.target&&document.querySelector("#PersonaManagement")?.contains(c.target)||setTimeout(()=>{It(),ne(120)},30)};o.addEventListener("click",i),n.disposers.push(()=>o.removeEventListener("click",i))}try{const i=Q(),{eventSource:c}=i,d=i.eventTypes||i.event_types;if(c&&d){const m=(g,S)=>{g&&(c.on(g,S),n.disposers.push(()=>c.removeListener?.(g,S)))},u=async()=>{await pa(),await vt(),zs(),await wt(),ie(),le(),O(),Ft(),F(),ne(350)},b=()=>{n.lastUserInteractionAt=Date.now(),n.lastUsageDirty&&(n.lastUsageDirty=!1,j()),Ft(),F()};m(d.APP_READY,u),m(d.SETTINGS_LOADED_AFTER,u),m(d.EXTENSION_SETTINGS_LOADED,u),m(d.CHAT_LOADED,()=>{Ft(),F(),ne(300)}),m(d.CHAT_CHANGED,()=>{n.lastUsageDirty&&(n.lastUsageDirty=!1,j()),Hs(),ne(300)}),m(d.MESSAGE_SENT,b),m(d.MESSAGE_RECEIVED,b),m(d.GENERATION_ENDED,b),m(d.SETTINGS_UPDATED,F),m(d.WORLDINFO_UPDATED,()=>{n.worldbookCache.clear(),F()}),m(d.PERSONA_CHANGED,()=>{Ft(),F()}),m(d.PERSONA_CREATED,async()=>{await wt(),O(),F()}),m(d.PERSONA_UPDATED,()=>{O(),F()}),m(d.PERSONA_RENAMED,()=>{O(),F()}),m(d.PERSONA_DELETED,async()=>{await wt(),O(),F()})}}catch(i){console.warn(`[${X}] 事件订阅警告:`,i)}}async function Ys(){await za()}async function Js(){for(n.updateCheckTimerId&&(clearTimeout(n.updateCheckTimerId),n.updateCheckTimerId=null),n.harvestTimerId&&(clearTimeout(n.harvestTimerId),n.harvestTimerId=null),n.autoStatsScanTimerId&&(clearTimeout(n.autoStatsScanTimerId),n.autoStatsScanTimerId=null),n.avatarCacheSaveTimer&&(clearTimeout(n.avatarCacheSaveTimer),n.avatarCacheSaveTimer=null);n.disposers.length;){const t=n.disposers.pop();try{t?.()}catch{}}Kt(),ls(),document.querySelector("#PersonaManagement")?.classList.remove("st-pw-harvesting-drawer"),$e(document.querySelector("#PersonaManagement .persona_management_left_column")),document.querySelector("#st_pw_inline_left_panel")?.remove(),document.querySelector("#st_pw_group_member_modal")?.remove(),document.querySelector("#st_pw_chat_picker_modal")?.remove(),document.querySelector("#stm_pw_wardrobe_modal")?.remove(),document.querySelector("#st_pw_wb_inspector_modal")?.remove(),document.querySelector("#st_pw_preview_modal")?.remove(),document.querySelector("#st_pw_native_persona_helper")?.remove(),document.querySelector("#st_pw_topbar_btn")?.remove(),document.querySelector("#st_pw_wand_btn")?.remove(),document.querySelector("#st_persona_wardrobe_settings")?.remove(),document.querySelector("#st_pw_share_pack_file_input")?.remove(),n.worldbookCache.clear(),n.initialized=!1}async function Qs(){n.worldbookCache.clear()}async function aa({backgroundHooks:t=!1}={}){n.initialized||(t?await za():(ba(),await vt(),await wt(),Z(),ie()))}async function Zs(t,e={}){if(await aa({backgroundHooks:!1}),!t.isConnected)return;n.inlineOptions=e;const{initialAvatarId:a}=e;n.wardrobeDetailPage=!!a,n.wardrobeReorderParent=null,n.wardrobeListScrollers=[],n.wardrobeExpandedBlocks=new Set;const s=et(),r=dt();a?n.selectedAvatarId=a:(!n.selectedAvatarId||!s.some(i=>i.avatarId===n.selectedAvatarId))&&(n.selectedAvatarId=r||s[0]?.avatarId||null);let o=document.querySelector("#stm_pw_wardrobe_modal");o||(o=document.createElement("div"),o.id="stm_pw_wardrobe_modal"),o.className="st-pw-modal-backdrop stm-embedded-wardrobe",o.parentElement!==t&&(t.innerHTML="",t.appendChild(o)),Ht(o),Dt(o),o.classList.remove("st-pw-hidden"),O(),Ct({force:!0})}function Ks(){n.editorResizeObserver?.disconnect(),n.editorResizeObserver=null,n.inlineOptions=null,n.wardrobeListScrollers=[],n.wardrobeDraft=null;const t=document.querySelector("#stm_pw_wardrobe_modal");t&&t.classList.contains("stm-embedded-wardrobe")&&(t.wardrobePopoverCleanup?.(),t.classList.add("st-pw-hidden"),t.remove())}async function Xs(t=null){await aa({backgroundHooks:!1}),n.inlineOptions=null;const e=document.querySelector("#stm_pw_wardrobe_modal");e&&e.classList.contains("stm-embedded-wardrobe")&&(e.classList.remove("stm-embedded-wardrobe"),document.body.appendChild(e)),Ee(t)}async function tr(t,e,a,s){typeof globalThis.PersonaWardrobe_interceptGeneration=="function"&&await globalThis.PersonaWardrobe_interceptGeneration(t,e,a,s)}export{Qe as clonePersonaVariant,aa as ensureBundledWardrobeInitialized,Ze as exportPersonaSharePack,Ea as importPersonaSharePackData,Zs as mountInlineWardrobe,Ys as onActivate,Qs as onClean,Js as onDisable,Xs as openStandaloneWardrobeModal,tr as runBundledWardrobeInterceptor,Ks as unmountInlineWardrobe};
