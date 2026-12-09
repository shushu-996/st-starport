import{bs as sa,bt as Ya,bu as Ka,bv as Ja,bw as Za,bx as Xa,by as ts,t as ge,bz as es}from"./chunk-index-Ds-SLqaW.js";function ra(t,e=[]){const a=new Set(t);return[...e.filter(s=>a.delete(s)),...a]}function as(t,e,a,s,r=""){if(e===a)return t;const o=d=>d.split("/")[0];if(r){const d=t.filter(b=>b!==r&&o(b)===r);if(!d.includes(e)||!d.includes(a))return t;const m=d.filter(b=>b!==e);m.splice(m.indexOf(a)+Number(s),0,e);let p=0;return t.map(b=>b!==r&&o(b)===r?m[p++]:b)}const i=new Map;for(const d of t){const m=o(d);i.has(m)||i.set(m,[]),i.get(m).push(d)}if(!i.has(e)||!i.has(a))return t;const c=[...i.keys()].filter(d=>d!==e);return c.splice(c.indexOf(a)+Number(s),0,e),c.flatMap(d=>i.get(d))}const Ie=12*1024**2,na=64*1024**2,ss=["image/png","image/jpeg","image/webp","image/gif"];function oa(t){const e=(a,s=0)=>a.every((r,o)=>t[s+o]===r);if(e([137,80,78,71,13,10,26,10]))return"image/png";if(e([255,216,255]))return"image/jpeg";if(e([71,73,70,56])&&(t[4]===55||t[4]===57)&&t[5]===97)return"image/gif";if(e([82,73,70,70])&&e([87,69,66,80],8))return"image/webp"}const ia=t=>({name:typeof t.name=="string"&&t.name?t.name.slice(0,300):"头像",...t.original===!0?{original:!0}:{},...typeof t.sourceHash=="string"?{sourceHash:t.sourceHash.slice(0,512)}:{}}),la=t=>({enabled:t.enabled===!0,interval:Ka(typeof t.interval=="number"?t.interval:1),mode:t.mode==="random"?"random":"ordered"});function rs(t=fetch){const e=[],a=new Map;let s=0;return{assets:e,async add(r){if(!r.images.length)return;const o=[];for(const i of r.images){const c=sa(i.path);if(!c)throw new Error("轮换池中有无法读取的图片地址");let d=a.get(c);if(d===void 0){const m=await t(c,{mode:"same-origin",redirect:"error"});if(!m.ok)throw new Error(`读不到轮换图片「${i.name}」`);const p=await m.blob();if(p.size>Ie)throw new Error(`轮换图片「${i.name}」超过 12 MB`);const b=new Uint8Array(await p.arrayBuffer()),f=oa(b);if(!f)throw new Error(`轮换图片「${i.name}」不是支持的图片格式`);if(s+=Math.ceil(b.length/3)*4,s>na)throw new Error("轮换图片打包后超过 64 MB，请分批导出");d=e.push(`data:${f};base64,${Ya(b)}`)-1,a.set(c,d)}o.push({asset:d,...ia({...i})})}return{...la(r),images:o}}}}function ns(t){if(typeof t!="string"||t.length>Ie*4/3+80)return;const e=t.indexOf(","),a=ss.find(r=>t.slice(0,e)===`data:${r};base64`);if(!a)return;const s=t.slice(e+1);if(!(!s||s.length%4!==0||/[^A-Za-z0-9+/=]/.test(s)))try{const r=atob(s);if(r.length>Ie)return;const o=Uint8Array.from(r,i=>i.charCodeAt(0));return oa(o)!==a?void 0:new File([o],"头像",{type:a})}catch{return}}function os(t,e){const a=new Map;let s=0;async function r(o){const i=Array.isArray(t)?t[o]:null;if(typeof i!="string"||s+i.length>na)return;s+=i.length;const c=ns(i);if(c)try{return sa((await e(c)).path)}catch{return}}return async o=>{if(!o||typeof o!="object")return{skipped:0};const i=o;if(!Array.isArray(i.images))return{skipped:0};const c=[];for(const m of i.images){if(!m||typeof m!="object"||!Number.isSafeInteger(m.asset)||m.asset<0)continue;a.has(m.asset)||a.set(m.asset,r(m.asset));const p=await a.get(m.asset);p&&c.push({path:p,...ia(m)})}const d=i.images.length-c.length;return c.length?{rotation:{...la(i),images:c},skipped:d}:{skipped:d}}}const tt="st-persona-wardrobe",ca="third-party/st-persona-wardrobe",is="1.8.0",ls=900*1e3,xe="st_pw_last_update_check_ts",ae="st_pw_update_available_cache",cs=new Set(["现代都市","西幻奇幻","赛博科幻","古风仙侠","无限流/规则","古风","现代","西幻","科幻","无限流"]),da=Object.freeze({enabled:!0,enhanceNativePersonaPanel:!0,takeoverChatPersonaSelector:!0,showTopbarButton:!1,showWandButton:!0,autoSwitchOnCharacterChat:!0,autoGroupSameName:!1,excludedAutoSameNames:[],autoCheckUpdate:!0,scanDepth:5,sortBy:"default",viewMode:"standard",collapsedSections:[],collapsedRightBlocks:[],groups:[],profiles:{},avatarUrlCache:{}}),Te=6,n={initialized:!1,disposers:[],activeFilter:"all",collapsedSections:new Set,hydratedCollapsedFromSettings:!1,expandedBoundCharsForAvatar:new Set,popupObserver:null,pendingNewChatPersonaChoice:null,lastLukerPromptedChatKey:"",batchAssignTarget:null,searchQuery:"",selectedAvatarId:null,multiSelectMode:!1,multiSelectedIds:new Set,lastMultiClickedAvatarId:"",expandedTraitIdx:null,showStatsDetail:!1,isScanningHistory:!1,scanProgressText:"",wardrobeScanProgress:null,hasCompletedAutoStatsScan:!1,autoStatsScanTimerId:null,cachedHostCharacters:[],lastUserInteractionAt:Date.now(),useRawNativeLeftList:!1,diskAvatarSet:null,diskAvatarFetched:!1,personaThumbnailUnsupported:!1,avatarCacheBust:new Map,resolvedExternalAvatars:new Map,whitePlaceholderIds:new Set,isHarvestingAvatars:!1,hasCompletedFullHarvestThisSession:!1,harvestTimerId:null,avatarCacheSaveTimer:null,_probeCanvas:null,lastLeftRenderedHtml:"",lastRightRenderedHtml:"",lastModalRenderedHtml:"",inlineOptions:null,savedInlineListScrollTop:0,desktopSidebarWidth:0,editorResizeObserver:null,savedModalListScrollTop:0,savedModalDetailScrollTop:0,lastUsageDirty:!1,lastExcludedOrphanCount:0,lastMergedDuplicateCount:0,worldbookCache:new Map,lastPromptInjectedSummary:[],minimizedReturnPill:null,updateAvailable:!1,updateDismissedThisSession:!1,updateScopeGlobal:!1,isCheckingUpdate:!1,isUpdatingExtension:!1,updateCheckTimerId:null,hasShownAutoUpdateToast:!1,hostPersonasModule:null,hostWorldInfoModule:null,hostPopupModule:null};function qe(){return!!(globalThis.__TAURITAVERN__||globalThis.__TAURITAVERN_MAIN_READY__||globalThis.__TAURI_RUNNING__||globalThis.__TAURI__)}async function pa(){const t=globalThis.__TAURITAVERN__?.ready??globalThis.__TAURITAVERN_MAIN_READY__;if(t&&typeof t.then=="function")try{await Promise.race([t,new Promise(e=>setTimeout(e,8e3))])}catch(e){console.warn(`[${tt}] 等待 TauriTavern 就绪返回告警:`,e)}}function W(){n.lastLeftRenderedHtml="",n.lastRightRenderedHtml="",n.lastModalRenderedHtml=""}async function ft(){try{const t=J(),e=typeof t.getRequestHeaders=="function"?{...t.getRequestHeaders({omitContentType:!0})}:{};delete e["Content-Type"],delete e["content-type"];const a=await fetch("/api/avatars/get",{method:"POST",headers:e});if(a.ok){const s=await a.json();if(Array.isArray(s))return n.diskAvatarSet=new Set(s.map(r=>String(r||"").trim()).filter(Boolean)),n.diskAvatarFetched=!0,n.diskAvatarSet}}catch(t){console.warn(`[${tt}] 读取 /api/avatars/get 跳过:`,t)}return n.diskAvatarSet}function J(){const t=globalThis.SillyTavern?.getContext?.();if(!t)throw new Error(`[${tt}] SillyTavern.getContext() 不可用`);return t}async function yt(){if(!n.hostPersonasModule)try{n.hostPersonasModule=await import("/scripts/personas.js")}catch{try{n.hostPersonasModule=await import("/scripts/personas.js")}catch{}}if(!n.hostWorldInfoModule)try{n.hostWorldInfoModule=await import("/scripts/world-info.js")}catch{try{n.hostWorldInfoModule=await import("/scripts/world-info.js")}catch{}}if(!n.hostPopupModule)try{n.hostPopupModule=await import("/scripts/popup.js")}catch{try{n.hostPopupModule=await import("/scripts/popup.js")}catch{}}}function q(t){const e=globalThis.SillyTavern?.libs?.DOMPurify;return e?.sanitize?e.sanitize(String(t??"")):String(t??"").replaceAll("&","&amp;").replaceAll("<","&lt;").replaceAll(">","&gt;").replaceAll('"',"&quot;").replaceAll("'","&#39;")}function S(t){return String(t??"").replaceAll("&","&amp;").replaceAll('"',"&quot;").replaceAll("'","&#39;").replaceAll("<","&lt;").replaceAll(">","&gt;")}function ua(){if(document.querySelector("dialog[open]:not([closing])"))return!0;const t=document.querySelector("#dialogue_popup");return!!(t&&Ta(t))}async function se(t,e="",{subtitle:a="",placeholder:s=""}={}){const r=S(t||""),o=a?S(a):null,i=String(e??"");try{const c=J(),d=c.Popup||n.hostPopupModule?.Popup;if(typeof d?.show?.input=="function"){const b=await d.show.input(r,o,i,{placeholder:s,rows:1});return b==null?null:String(b)}const m=c.callGenericPopup||n.hostPopupModule?.callGenericPopup,p=c.POPUP_TYPE?.INPUT??n.hostPopupModule?.POPUP_TYPE?.INPUT??2;if(typeof m=="function"){const b=o?`<h3>${r}</h3><div>${o}</div>`:r,f=await m(b,p,i,{placeholder:s,rows:1});return f===!1||f===null||f===void 0?null:String(f)}}catch(c){console.warn(`[${tt}] Popup.show.input 降级:`,c)}return!qe()&&typeof window.prompt=="function"?window.prompt(a?`${t}
${a}`:t,i):null}async function St(t,e=""){const a=S(t||""),s=e?S(e):null;try{const r=J(),o=r.Popup||n.hostPopupModule?.Popup;if(typeof o?.show?.confirm=="function")return!!await o.show.confirm(a,s);const i=r.callGenericPopup||n.hostPopupModule?.callGenericPopup,c=r.POPUP_TYPE?.CONFIRM??n.hostPopupModule?.POPUP_TYPE?.CONFIRM??1;if(typeof i=="function"){const d=s?`<h3>${a}</h3><div>${s}</div>`:a;return!!await i(d,c)}}catch(r){console.warn(`[${tt}] Popup.show.confirm 降级:`,r)}return!qe()&&typeof window.confirm=="function"?window.confirm(e?`${t}
${e}`:t):!1}function Z(){const t=J();t.extensionSettings[tt]||(t.extensionSettings[tt]=structuredClone(da));const e=t.extensionSettings[tt];for(const[a,s]of Object.entries(da))(!Object.hasOwn(e,a)||e[a]===void 0)&&(e[a]=structuredClone(s));if(Array.isArray(e.groups)||(e.groups=[]),Array.isArray(e.excludedAutoSameNames)||(e.excludedAutoSameNames=[]),e.autoGroupSameName=!!e.autoGroupSameName,Array.isArray(e.collapsedSections)||(e.collapsedSections=[]),Array.isArray(e.collapsedRightBlocks)||(e.collapsedRightBlocks=[]),["default","recent","duration","chats","fav","name"].includes(e.sortBy)||(e.sortBy="default"),["standard","compact","grid"].includes(e.viewMode)||(e.viewMode="standard"),n.hydratedCollapsedFromSettings||(n.collapsedSections=new Set(e.collapsedSections.map(a=>String(a||"").trim()).filter(Boolean)),n.hydratedCollapsedFromSettings=!0),(!e.profiles||typeof e.profiles!="object")&&(e.profiles={}),!e.avatarUrlCache||typeof e.avatarUrlCache!="object")e.avatarUrlCache={};else for(const[a,s]of Object.entries(e.avatarUrlCache))mt(s)&&delete e.avatarUrlCache[a];if(!e._cleanedLegacyPresetGroups){const a=new Set(Object.values(e.profiles).flatMap(s=>Array.isArray(s?.groups)?s.groups:[s?.group]).map(s=>String(s||"").trim()).filter(Boolean));e.groups=e.groups.filter(s=>!cs.has(s)||a.has(s)),e._cleanedLegacyPresetGroups=!0}return e._migratedHideRedundantTopbar||(e.showTopbarButton=!1,e._migratedHideRedundantTopbar=!0),e._defaultCollapsedOtherCharsArchive||(e.collapsedSections.includes("other_chars_archive")||e.collapsedSections.push("other_chars_archive"),n.collapsedSections.add("other_chars_archive"),e._defaultCollapsedOtherCharsArchive=!0),e}function D(){try{J().saveSettingsDebounced?.()}catch(t){console.warn(`[${tt}] saveSettingsDebounced 失败:`,t)}}const ds=["--st-pw-base-tint","--st-pw-chat-tint","--st-pw-text","--st-pw-em","--st-pw-accent","--st-pw-dialog-bg","--st-pw-card-bg","--st-pw-card-inner-bg","--st-pw-header-bg","--st-pw-parent-header-bg","--st-pw-subfolder-bg","--st-pw-input-bg","--st-pw-pill-bg","--st-pw-pill-active-bg","--st-pw-btn-bg","--st-pw-hover-bg","--st-pw-selected-bg","--st-pw-badge-bg","--st-pw-border","--st-pw-border-subtle","--st-pw-border-strong","--st-pw-shadow"];function ma(t){const e=String(t||"").trim();if(!e||e==="transparent"||e==="none")return null;const a=e.match(/^rgba?\(\s*([\d.]+)\s*[, ]\s*([\d.]+)\s*[, ]\s*([\d.]+)(?:\s*[,/]\s*([\d.]+%?))?\s*\)$/i);if(a){const r=Math.max(0,Math.min(255,Math.round(Number(a[1])||0))),o=Math.max(0,Math.min(255,Math.round(Number(a[2])||0))),i=Math.max(0,Math.min(255,Math.round(Number(a[3])||0)));let c=1;if(a[4]!==void 0){const d=String(a[4]).trim();c=d.endsWith("%")?parseFloat(d)/100:parseFloat(d),Number.isNaN(c)&&(c=1)}return{r,g:o,b:i,a:Math.max(0,Math.min(1,c))}}const s=e.match(/^#([0-9a-f]{3,8})$/i);if(s){const r=s[1];if(r.length===3||r.length===4){const o=parseInt(r[0]+r[0],16),i=parseInt(r[1]+r[1],16),c=parseInt(r[2]+r[2],16),d=r.length===4?parseInt(r[3]+r[3],16)/255:1;return{r:o,g:i,b:c,a:d}}if(r.length===6||r.length===8){const o=parseInt(r.slice(0,2),16),i=parseInt(r.slice(2,4),16),c=parseInt(r.slice(4,6),16),d=r.length===8?parseInt(r.slice(6,8),16)/255:1;return{r:o,g:i,b:c,a:d}}}return null}function re(t){if(!t)return .15;const e=a=>{const s=a/255;return s<=.03928?s/12.92:Math.pow((s+.055)/1.055,2.4)};return .2126*e(t.r)+.7152*e(t.g)+.0722*e(t.b)}function Q(t,e,a=.5,s=1){const r=Math.max(0,Math.min(1,a)),o=1-r,i=Math.round(t.r*r+e.r*o),c=Math.round(t.g*r+e.g*o),d=Math.round(t.b*r+e.b*o);return s>=.999?`rgb(${i}, ${c}, ${d})`:`rgba(${i}, ${c}, ${d}, ${Number(s.toFixed(3))})`}function ve(){try{let t=function(u,h,A){const L=`${h}|${Object.values(A).join("|")}`;if(L!==l){l=L,u.getAttribute("data-st-pw-theme")!==h&&u.setAttribute("data-st-pw-theme",h);for(const[P,O]of Object.entries(A))u.style.getPropertyValue(P)!==O&&u.style.setProperty(P,O)}};const e=document.documentElement;if(!e)return;const a=getComputedStyle(e),s=document.body?getComputedStyle(document.body):a,r=document.querySelector("#PersonaManagement")||document.querySelector(".drawer-content")||document.body,o=r?getComputedStyle(r):s;let i=null;try{i=J()?.powerUserSettings||globalThis.power_user||null}catch{i=globalThis.power_user||null}const c=(...u)=>{for(const h of u){const A=ma(h);if(A&&A.a>.04)return A}return null},d=c(a.getPropertyValue("--SmartThemeBlurTintColor"),i?.blur_tint_color,o?.backgroundColor,a.getPropertyValue("--SmartThemeChatTintColor"),i?.chat_tint_color,s?.backgroundColor)||{r:28,g:30,b:38,a:.95},m=c(a.getPropertyValue("--SmartThemeChatTintColor"),i?.chat_tint_color,d)||d,p=c(a.getPropertyValue("--SmartThemeBodyColor"),i?.main_text_color,o?.color,s?.color)||{r:230,g:233,b:240,a:1},b=c(a.getPropertyValue("--SmartThemeEmColor"),i?.italics_text_color,p)||p,f=c(a.getPropertyValue("--SmartThemeQuoteColor"),i?.quote_text_color,a.getPropertyValue("--SmartThemeUnderlinedColor"),i?.underlined_text_color,a.getPropertyValue("--SmartThemeEmColor"),i?.italics_text_color)||{r:96,g:165,b:250,a:1},$=re(d),g=re(m),C=re(p),y=$>.48||g>.52||C<.36,k=document.querySelector("#PersonaManagement select.text_pole:not(.st-pw-sort-select)")||document.querySelector("#persona_connections_filter")||document.querySelector("select.text_pole"),v=k?ma(getComputedStyle(k).backgroundColor):null,w={r:255,g:255,b:255},_={r:30,g:41,b:59},E=f;let l="";if(y){const u=$>.42?d:{r:236,g:240,b:246},h=g>.45?m:u,A=re(E)>.85?{r:Math.max(55,Math.min(165,u.r-75)),g:Math.max(70,Math.min(175,u.g-65)),b:Math.max(95,Math.min(195,u.b-45))}:E,L=v&&v.a>.15&&re(v)>.55?Q(v,w,.7,.94):Q(w,h,.88,.94);t(e,"light",{"--st-pw-base-tint":Q(u,w,.78,.96),"--st-pw-chat-tint":Q(h,w,.82,.95),"--st-pw-text":Q(p,_,.85,1),"--st-pw-em":Q(b,A,.7,1),"--st-pw-accent":Q(A,_,.88,1),"--st-pw-dialog-bg":Q(u,w,.65,.97),"--st-pw-card-bg":Q(w,u,.72,.86),"--st-pw-card-inner-bg":Q(w,h,.82,.88),"--st-pw-header-bg":Q(w,A,.84,.88),"--st-pw-parent-header-bg":Q(w,A,.77,.92),"--st-pw-subfolder-bg":Q(w,u,.8,.88),"--st-pw-input-bg":L,"--st-pw-pill-bg":Q(w,A,.89,.88),"--st-pw-pill-active-bg":Q(w,A,.73,.96),"--st-pw-btn-bg":Q(w,u,.78,.9),"--st-pw-hover-bg":Q(w,A,.82,.92),"--st-pw-selected-bg":Q(w,A,.76,.95),"--st-pw-badge-bg":Q(w,A,.83,.85),"--st-pw-border":Q(A,p,.62,.25),"--st-pw-border-subtle":Q(A,p,.55,.16),"--st-pw-border-strong":Q(A,p,.75,.52),"--st-pw-shadow":"0 10px 30px rgba(15, 23, 42, 0.14)"})}else t(e,"dark",{"--st-pw-base-tint":Q(d,E,.92,.96),"--st-pw-chat-tint":Q(m,E,.92,.94),"--st-pw-text":Q(p,w,.92,1),"--st-pw-em":Q(b,E,.78,1),"--st-pw-accent":Q(E,w,.9,1),"--st-pw-dialog-bg":Q(d,E,.91,.97),"--st-pw-card-bg":Q(m,E,.88,.72),"--st-pw-card-inner-bg":Q(d,E,.92,.58),"--st-pw-header-bg":Q(d,E,.82,.82),"--st-pw-parent-header-bg":Q(d,E,.75,.88),"--st-pw-subfolder-bg":Q(m,E,.9,.68),"--st-pw-input-bg":Q(d,E,.92,.78),"--st-pw-pill-bg":Q(m,E,.86,.76),"--st-pw-pill-active-bg":Q(d,E,.68,.9),"--st-pw-btn-bg":Q(m,E,.86,.78),"--st-pw-hover-bg":Q(d,E,.76,.84),"--st-pw-selected-bg":Q(d,E,.72,.88),"--st-pw-badge-bg":Q(d,E,.74,.65),"--st-pw-border":Q(E,w,.65,.24),"--st-pw-border-subtle":Q(E,w,.55,.15),"--st-pw-border-strong":Q(E,w,.8,.56),"--st-pw-shadow":"0 12px 38px rgba(0, 0, 0, 0.58)"})}catch(t){console.warn(`[${tt}] 同步宿主主题配色跳过:`,t)}}function ps(){try{lastAppliedPaletteSig="";const t=document.documentElement;if(!t)return;t.removeAttribute("data-st-pw-theme");for(const e of ds)t.style.removeProperty(e)}catch{}}function ba(){ve();let t=0;const e=()=>{t||(t=window.setTimeout(()=>{t=0,ve()},180))},a=new MutationObserver(e);document.documentElement&&a.observe(document.documentElement,{attributes:!0,attributeFilter:["class","data-theme"]}),document.body&&a.observe(document.body,{attributes:!0,attributeFilter:["class"]}),n.disposers.push(()=>{t&&clearTimeout(t),a.disconnect()})}function xt(t){const e=String(t??"").trim();if(!e)return"";const a=e.split("/").map(s=>s.trim()).filter(Boolean);return a.length===0?"":a.length===1?a[0]:`${a[0]}/${a.slice(1).join("·")}`}function rt(t){const e=xt(t),a=e.indexOf("/");return a>0&&a<e.length-1?{fullName:e,parent:e.slice(0,a),child:e.slice(a+1),isSubgroup:!0}:{fullName:e,parent:e,child:"",isSubgroup:!1}}function Gt(t){const e=new Map;for(const r of t){const o=rt(r.name);o.isSubgroup&&e.set(o.parent,(e.get(o.parent)||0)+1)}const a=[],s=new Map;for(const r of t){const o=rt(r.name),i=(e.get(o.parent)||0)>0;if(!o.isSubgroup&&!i){a.push({kind:"leaf",key:r.name,sectionId:r.id,group:r,uniqueCount:r.members.length});continue}let c=s.get(o.parent);c||(c={kind:"parent",key:o.parent,parentName:o.parent,sectionId:`gparent:${o.parent}`,directGroup:null,children:[],uniqueMemberIds:new Set,uniqueCount:0},s.set(o.parent,c),a.push(c));for(const d of r.members)c.uniqueMemberIds.add(d.avatarId);c.uniqueCount=c.uniqueMemberIds.size,o.isSubgroup?c.children.push({childName:o.child,group:r}):c.directGroup=r}return a}function us(t){const e=[],a=new Set,s=r=>{const o=rt(r);!o.parent||a.has(o.parent)||(a.add(o.parent),e.push(o.parent))};for(const r of t?.groups||[])s(r);for(const r of Object.values(t?.profiles||{}))for(const o of nt(r))s(o);return e}function Pe(t){if(!(t instanceof Map)||t.size===0)return!1;const e=Z(),a=o=>t.has(o)?t.get(o):o,s=[],r=new Set;for(const o of e.groups||[]){const i=xt(a(o));i&&!r.has(i)&&(r.add(i),s.push(i))}for(const o of t.values()){const i=xt(o);i&&!r.has(i)&&(r.add(i),s.push(i))}e.groups=s;for(const o of Object.values(e.profiles||{})){if(!o||typeof o!="object")continue;const i=nt(o);i.some(c=>t.has(c))&&Wt(o,i.map(a))}if(n.activeFilter.startsWith("group:")){const o=n.activeFilter.slice(6);if(t.has(o)){const i=xt(t.get(o)),c=rt(o),d=rt(i);!c.isSubgroup&&d.isSubgroup?n.activeFilter=`gparent:${d.parent}`:i&&(n.activeFilter=`group:${i}`)}}for(const o of t.values()){const i=rt(o);i.isSubgroup&&n.collapsedSections.delete(`gparent:${i.parent}`),i.fullName&&n.collapsedSections.delete(`group:${i.fullName}`)}return!0}function ha(t,e=""){const a=[],s=new Set,r=o=>{const i=xt(o);!i||s.has(i)||(s.add(i),a.push(i))};if(Array.isArray(t))for(const o of t)r(o);else typeof e=="string"&&e.trim()&&r(e);return a}function nt(t){return!t||typeof t!="object"?[]:ha(t.groups,t.group)}function Wt(t,e){if(!t||typeof t!="object")return[];const a=ha(Array.isArray(e)?e:[e]);return t.groups=a,t.group=a[0]||"",a}function Me(t,e){const a=String(e??"").trim();return a?nt(t).includes(a):!1}function Vt(t,e){const a=String(e??"").trim();if(!a||!t)return nt(t);const s=nt(t);return s.includes(a)||s.push(a),Wt(t,s)}function ne(t,e){const a=String(e??"").trim();if(!a||!t)return nt(t);const s=nt(t).filter(r=>r!==a);return Wt(t,s)}function wa(t,{excludeGroup:e="",maxVisible:a=1}={}){const s=nt(t),r=e?s.filter(d=>d!==e):s;if(r.length===0)return"";const o=r.slice(0,a),i=r.length-o.length,c=e?"也在:":"";return o.map(d=>`<span class="st-pw-tiny-tag" title="所属分组：${S(s.join(" / "))}">${c}${q(d)}</span>`).join("")+(i>0?`<span class="st-pw-tiny-tag" title="所属分组：${S(s.join(" / "))}">+${i}组</span>`:"")}function ot(t){const e=Z();e.profiles[t]||(e.profiles[t]={favorite:!1,group:"",groups:[],tags:[],boundCharacters:[],note:"",extraWorldbooks:[],traits:[],presets:[],activePresetId:"",lastUsedAt:0,usageStats:{chats:{},extraLiveMs:0}});const a=e.profiles[t];return typeof a.favorite!="boolean"&&(a.favorite=!1),typeof a.group!="string"&&(a.group=""),Wt(a,Array.isArray(a.groups)?a.groups:a.group?[a.group]:[]),Array.isArray(a.tags)||(a.tags=[]),Array.isArray(a.boundCharacters)||(a.boundCharacters=[]),typeof a.note!="string"&&(a.note=""),Array.isArray(a.extraWorldbooks)||(a.extraWorldbooks=[]),Array.isArray(a.traits)||(a.traits=[]),Array.isArray(a.presets)||(a.presets=[]),typeof a.activePresetId!="string"&&(a.activePresetId=""),typeof a.lastUsedAt!="number"&&(a.lastUsedAt=0),(!a.usageStats||typeof a.usageStats!="object")&&(a.usageStats={chats:{},extraLiveMs:0}),(!a.usageStats.chats||typeof a.usageStats.chats!="object")&&(a.usageStats.chats={}),typeof a.usageStats.extraLiveMs!="number"&&(a.usageStats.extraLiveMs=0),a}function Ne(t){const e=Math.max(0,Number(t)||0);return e<=0?"0分":e<6e4?"<1分":e<36e5?`${Math.round(e/6e4)}分`:`${(e/36e5).toFixed(1).replace(/\.0$/,"")}h`}function Ue(t){const e=Math.max(0,Number(t)||0);if(e<=0)return"0 分";if(e<6e4)return`${Math.max(1,Math.round(e/1e3))} 秒`;const a=Math.floor(e/6e4);if(a<60){const o=Math.round(e%6e4/1e3);return o>0?`${a} 分 ${o} 秒`:`${a} 分钟`}const s=Math.floor(a/60),r=a%60;return r>0?`${s} 小时 ${r} 分`:`${s} 小时`}function kt(t){const e=ot(t),a=Object.values(e.usageStats?.chats||{}).filter(p=>p&&typeof p=="object"&&p.charName),s=new Map;let r=0,o=0,i=0,c=Math.max(0,Number(e.usageStats?.extraLiveMs)||0),d=0;for(const p of a){r++;const b=Math.max(0,Number(p.userMsgs)||0),f=Math.max(0,Number(p.aiMsgs)||0),$=Math.max(0,Number(p.durationMs)||0),g=Math.max(0,Number(p.lastChatAt)||0);o+=b,i+=f,c+=$,g>d&&(d=g);const C=String(p.charName).trim().toLowerCase();s.has(C)||s.set(C,{charName:p.charName,charAvatar:p.charAvatar||"",chatCount:0,userMsgs:0,aiMsgs:0,durationMs:0,lastChatAt:0});const y=s.get(C);y.chatCount++,y.userMsgs+=b,y.aiMsgs+=f,y.durationMs+=$,g>y.lastChatAt&&(y.lastChatAt=g)}const m=[...s.values()].sort((p,b)=>b.durationMs-p.durationMs||b.chatCount-p.chatCount);return{charCount:m.length,chatCount:r,userMsgs:o,aiMsgs:i,totalMsgs:o+i,durationMs:c,lastChatAt:d,byCharacter:m}}function $t(){try{const t=Z();t.collapsedSections=[...n.collapsedSections],D()}catch{}}function jt(t){try{const e=Z();return Array.isArray(e.collapsedRightBlocks)&&e.collapsedRightBlocks.includes(t)}catch{return!1}}function ms(t){if(!t)return;const e=Z();Array.isArray(e.collapsedRightBlocks)||(e.collapsedRightBlocks=[]);const a=e.collapsedRightBlocks.indexOf(t);a!==-1?e.collapsedRightBlocks.splice(a,1):e.collapsedRightBlocks.push(t),D(),W()}function lt(t,e="default"){if(!Array.isArray(t)||t.length<=1||!e||e==="default")return t;const a=new Map,s=r=>(a.has(r.avatarId)||a.set(r.avatarId,kt(r.avatarId)),a.get(r.avatarId));return[...t].sort((r,o)=>{if(e==="fav"){const i=!!r.meta?.favorite,c=!!o.meta?.favorite;if(i!==c)return i?-1:1}else if(e==="recent"){const i=s(r),c=s(o),d=Math.max(Number(r.meta?.lastUsedAt)||0,i.lastChatAt||0,r.isActive?1:0),m=Math.max(Number(o.meta?.lastUsedAt)||0,c.lastChatAt||0,o.isActive?1:0);if(m!==d)return m-d}else if(e==="duration"){const i=s(r),c=s(o);if(c.durationMs!==i.durationMs)return c.durationMs-i.durationMs;if(c.chatCount!==i.chatCount)return c.chatCount-i.chatCount}else if(e==="chats"){const i=s(r),c=s(o);if(c.chatCount!==i.chatCount)return c.chatCount-i.chatCount;if(c.charCount!==i.charCount)return c.charCount-i.charCount;if(c.durationMs!==i.durationMs)return c.durationMs-i.durationMs}else if(e==="name")return String(r.name||"").localeCompare(String(o.name||""),"zh-CN",{numeric:!0,sensitivity:"base"});return 0})}function ye(t,e=!1){const a=[...new Set((t.groups||[]).map(r=>xt(r)).filter(Boolean))];for(const r of Object.values(t.profiles||{}))for(const o of nt(r))o&&!a.includes(o)&&a.push(o);if(!e)return a;const{customGroups:s}=Kt(at());return ra([...new Set([...a,...s.map(r=>r.name)])],Array.isArray(t.wardrobeGroupOrder)?t.wardrobeGroupOrder:[])}function je(t,e){const a=new Set(ye(t));t.groups=e.filter(s=>a.has(s)),t.wardrobeGroupOrder=e,W(),D(),H()}function bs(t,e){const a=xt(t);if(!a)return;const s=Z(),r=ye(s,!0),o=rt(a);if(o.isSubgroup){const i=[];for(let m=0;m<r.length;m++){const p=rt(r[m]);p.isSubgroup&&p.parent===o.parent&&i.push(m)}const c=i.findIndex(m=>r[m]===a);if(c===-1)return;const d=i.map(m=>r[m]);if(e==="top"&&c>0)d.splice(c,1),d.unshift(a);else if(e==="up"&&c>0)[d[c-1],d[c]]=[d[c],d[c-1]];else if(e==="down"&&c<d.length-1)[d[c+1],d[c]]=[d[c],d[c+1]];else return;i.forEach((m,p)=>{r[m]=d[p]}),je(s,r);return}fa(a,e)}function fa(t,e){const a=String(t||"").trim();if(!a)return;const s=Z(),r=ye(s,!0),o=[],i=new Map;for(const d of r){const m=rt(d).parent;let p=i.get(m);p||(p={key:m,items:[]},i.set(m,p),o.push(p)),p.items.push(d)}const c=o.findIndex(d=>d.key===a);if(c!==-1){if(e==="top"&&c>0){const[d]=o.splice(c,1);o.unshift(d)}else if(e==="up"&&c>0)[o[c-1],o[c]]=[o[c],o[c-1]];else if(e==="down"&&c<o.length-1)[o[c+1],o[c]]=[o[c],o[c+1]];else return;je(s,o.flatMap(d=>d.items))}}const ga=new Set(["","unused","system","assistant","{{user}}","<user>"]);function Re(t){if(t==null||t==="")return 0;if(typeof t=="number"&&Number.isFinite(t)&&t>0)return t<1e11?Math.round(t*1e3):t;const e=String(t).trim();if(!e)return 0;if(/^\d{10,13}$/.test(e)){const i=Number(e);if(Number.isFinite(i)&&i>0)return i<1e11?i*1e3:i}const a=Date.parse(e);if(Number.isFinite(a)&&a>0)return a;const s=e.replace(/(\d)(am|pm)\b/i,"$1 $2");if(s!==e){const i=Date.parse(s);if(Number.isFinite(i)&&i>0)return i}const r=e.match(/(\d{4})[-/](\d{1,2})[-/](\d{1,2})\s*@?\s*(\d{1,2})h\s*(\d{1,2})m(?:\s*(\d{1,2})s)?/i);if(r)return new Date(Number(r[1]),Number(r[2])-1,Number(r[3]),Number(r[4]),Number(r[5]),Number(r[6]||0)).getTime();const o=e.match(/(\d{4})年(\d{1,2})月(\d{1,2})日\s*(\d{1,2}):(\d{1,2})(?::(\d{1,2}))?/);return o?new Date(Number(o[1]),Number(o[2])-1,Number(o[3]),Number(o[4]),Number(o[5]),Number(o[6]||0)).getTime():0}function Oe(t){let e=String(t||"").trim();if(!e)return"";e=e.replace(/\\/g,"/");const a=e.lastIndexOf("/");a!==-1&&(e=e.slice(a+1));const s=e.indexOf("?");s!==-1&&(e=e.slice(0,s));const r=e.indexOf("#");return r!==-1&&(e=e.slice(0,r)),e.trim()}function hs(t){if(!t||typeof t=="boolean")return"";const e=String(t).trim();if(!e)return"";const a=e.toLowerCase();if(a==="false"||a==="true"||a==="null"||a==="undefined"||a==="unused")return"";if(e.includes("?"))try{const o=new URL(e,globalThis.location?.origin&&globalThis.location.origin!=="null"?globalThis.location.origin:"http://127.0.0.1/"),i=o.searchParams.get("file")||o.searchParams.get("avatar")||"";if(i.trim())return Oe(i)}catch{}let s=e;try{s=decodeURIComponent(e)}catch{}const r=Oe(s);return!r||r.toLowerCase()==="thumbnail"?"":r}function ws(t,e,a,s){const r=hs(t)||Oe(t);if(!r)return"";if(e.has(r))return r;const o=r.toLowerCase();if(a.has(o))return a.get(o);const i=o.replace(/\.(png|webp|jpg|jpeg|gif|avif)$/i,"");return i&&s.has(i)?s.get(i):""}function De({charName:t,charAvatar:e,chatId:a,headerObj:s,messages:r,allPersonas:o,fallbackAvatarId:i="",unattributedUserFallbackId:c=""}){if(!t||!a||!Array.isArray(r)||r.length===0)return!1;const d=new Map(o.map(j=>[j.avatarId,j])),m=new Map(o.map(j=>[j.avatarId.toLowerCase(),j.avatarId])),p=new Map;for(const j of o){const F=j.avatarId.toLowerCase().replace(/\.(png|webp|jpg|jpeg|gif|avif)$/i,"");F&&!p.has(F)&&p.set(F,j.avatarId)}const b=j=>ws(j,d,m,p),f=j=>{const F=String(j||"").trim().toLowerCase();if(!F||ga.has(F))return null;let Y=o.filter(M=>M.name.trim().toLowerCase()===F);return Y.length===0&&(Y=o.filter(M=>M.title&&M.title.trim().toLowerCase()===F)),Y.length===0?null:Y.length===1?Y[0].avatarId:(Y.find(M=>M.meta.boundCharacters.some(I=>I.toLowerCase()===t.toLowerCase()))||Y[0]).avatarId},$=b(i),g=b(c),C=s?.chat_metadata||{};let y="";const k=b(C?.luker_last_user_persona?.avatar),v=b(C?.persona||C?.user_avatar||C?.tainted_persona);k?y=k:v?y=v:C?.luker_last_user_persona?.name?y=f(C.luker_last_user_persona.name)||"":s?.user_name&&!ga.has(String(s.user_name).trim().toLowerCase())&&(y=f(s.user_name)||"");const w=[];let _=0,E=0,l=0,u=0;const h=new Map;for(const j of r){if(!j||typeof j!="object"||j.is_system)continue;const F=Re(j.send_date??j.timestamp??j.date);F>0&&(w.push(F),F>u&&(u=F));const Y=Re(j.gen_started??j.extra?.gen_started),M=Re(j.gen_finished??j.extra?.gen_finished);if(Y>0&&M>Y&&M-Y<6e5&&(_+=M-Y),j.is_user){E++;let I=b(j.force_avatar)||b(j.extra?.persona||j.persona);!I&&j.name&&(I=f(j.name)||""),I||(I=y||$),I||(String(j.name||"").trim().toLowerCase()==="user"&&d.has("user-default.png")?I="user-default.png":g&&(I=g)),I&&d.has(I)&&h.set(I,(h.get(I)||0)+1)}else l++}if(h.size===0){const j=y||$;j&&d.has(j)&&(E>0||l>0)&&h.set(j,E)}if(h.size===0)return!1;w.sort((j,F)=>j-F);let A=0;if(w.length>=2){for(let j=1;j<w.length;j++){const F=w[j]-w[j-1];F>0&&(A+=F<=10*6e4?F:9e4)}A+=45e3}else(E>0||l>0)&&(A=E*6e4+l*2e4);const L=Math.max(A,_),P=Math.max(1,[...h.values()].reduce((j,F)=>j+F,0)),O=`${e||t}::${a}`;let U=!1;for(const[j,F]of h.entries()){const Y=h.size===1?1:Math.max(.1,F/P),M=ot(j),I=M.usageStats.chats[O],R=Math.round(L*Y),G=Math.round(l*Y),V=Math.max(I?.durationMs||0,R),gt=u||I?.lastChatAt||Date.now();(!I||I.userMsgs!==F||I.aiMsgs!==G||V-(I.durationMs||0)>=3e4||I.charName!==t)&&(U=!0),M.usageStats.chats[O]={charName:t,charAvatar:e||"",chatId:a,userMsgs:F,aiMsgs:G,durationMs:V,lastChatAt:gt}}return U}function va(t){if(Array.isArray(t))return t;if(t&&typeof t=="object"){if(Array.isArray(t.messages))return t.messages;if(Array.isArray(t.chat))return t.chat}return[]}function Ft(){try{const t=J(),e=Array.isArray(t.chat)?t.chat:[];if(e.length===0)return;let a="",s="",r="";if(t.groupId){const m=(Array.isArray(t.groups)?t.groups:[]).find(b=>String(b?.id)===String(t.groupId));if(!m)return;const p=String(m.name||m.id||"").trim();if(!p)return;a=`${p} (群聊)`,s=String(m.avatar_url||`group:${m.id}`).trim(),r=String(m.chat_id||t.chatId||(typeof t.getCurrentChatId=="function"?t.getCurrentChatId():"")||"").replace(/\.jsonl$/i,"").trim()}else{const m=At();if(!m?.name)return;const p=(Array.isArray(t.characters)?t.characters:[])[m.index];a=m.name,s=m.avatar,r=String(t.chatId||p?.chat||(typeof t.getCurrentChatId=="function"?t.getCurrentChatId():"")||"").replace(/\.jsonl$/i,"").trim()}if(!r)return;const o=at();if(o.length===0)return;const i=dt(),c=t.powerUserSettings||globalThis.power_user||{},d=i||c.default_persona||o[0]?.avatarId||"";De({charName:a,charAvatar:s,chatId:r,headerObj:{user_name:t.name1,chat_metadata:t.chatMetadata||globalThis.chat_metadata||{}},messages:e,allPersonas:o,fallbackAvatarId:i,unattributedUserFallbackId:d})&&(W(),D())}catch(t){console.warn(`[${tt}] 记录当前聊天统计跳过:`,t)}}function We(t=document.querySelector("#stm_pw_wardrobe_modal")){const e=t?.querySelector(".st-pw-scan-status");if(!e)return;const a=n.wardrobeScanProgress;e.hidden=!a,e.querySelector("[data-pw-scan-label]").textContent=a?.name?`正在扫描统计 · ${a.name}`:"正在扫描统计",e.querySelector("[data-pw-scan-count]").textContent=a?.total?`${a.current} / ${a.total}`:"";const s=e.querySelector("progress");a?.total?(s.max=a.total,s.value=a.current):s.removeAttribute("value"),t.querySelector(".st-pw-home-scan-btn").disabled=n.isScanningHistory,t.querySelector(".st-pw-scan-indicator").hidden=!a}function Fe(t,e,a){n.wardrobeScanProgress={current:t,total:e,name:a},We()}async function ya({silent:t=!1}={}){if(!n.isScanningHistory){n.isScanningHistory=!0,t||(n.scanProgressText="准备扫描…",Fe(0,0,""),W(),H());try{await ft();const e=J(),a=typeof e.getRequestHeaders=="function"?e.getRequestHeaders():{"Content-Type":"application/json"};let s=Array.isArray(e.characters)?e.characters:[];if(s.length>0)n.cachedHostCharacters=s;else try{const f=await fetch("/api/characters/all",{method:"POST",headers:a,body:JSON.stringify({})});if(f.ok){const $=await f.json();Array.isArray($)&&$.length>0&&(s=$,n.cachedHostCharacters=$)}}catch{}const r=Array.isArray(e.groups)?e.groups:[],o=at(),i=e.powerUserSettings||globalThis.power_user||{},c=dt(),d=i.default_persona||c||(o.length===1?o[0].avatarId:"");let m=0,p=0;const b=s.length+r.length;for(let f=0;f<s.length;f++){const $=s[f],g=String($?.name||"").trim(),C=String($?.avatar||"").trim();if(!g||!C)continue;t||(n.scanProgressText=`扫描中 (${f+1}/${b})：${g}`,Fe(f+1,b,g),It({forceRight:!0}));let y=[];try{const _=await fetch("/api/characters/chats",{method:"POST",headers:a,body:JSON.stringify({avatar_url:C,ch_name:g,metadata:!0})});if(_.ok){const E=await _.json();y=Array.isArray(E)?E:Object.values(E||{})}}catch{}if(!Array.isArray(y)||y.length===0)continue;let k=!1;const v=o.filter(_=>_.meta.boundCharacters.some(E=>E.toLowerCase()===g.toLowerCase())),w=v.length===1?v[0].avatarId:"";for(const _ of y){const E=String(_?.file_name||_?.file_id||"").trim();if(!E)continue;const l=E.replace(/\.jsonl$/i,"");try{const u=await fetch("/api/chats/get",{method:"POST",headers:a,body:JSON.stringify({ch_name:g,file_name:l,avatar_url:C,allow_not_found:!0})});if(!u.ok)continue;const h=va(await u.json());if(!Array.isArray(h)||h.length===0)continue;const A=h[0],L=A&&typeof A=="object"&&!Object.hasOwn(A,"mes")&&(Object.hasOwn(A,"user_name")||Object.hasOwn(A,"chat_metadata")),P=L?{...A,chat_metadata:{..._?.chat_metadata||{},...A.chat_metadata||{}}}:{chat_metadata:_?.chat_metadata||{}},O=L?h.slice(1):h;if(O.length===0)continue;De({charName:g,charAvatar:C,chatId:l,headerObj:P,messages:O,allPersonas:o,fallbackAvatarId:w,unattributedUserFallbackId:w||d})&&(p++,k=!0)}catch{}}k&&m++}for(let f=0;f<r.length;f++){const $=r[f],g=String($?.name||$?.id||"").trim();if(!g)continue;const C=`${g} (群聊)`;t||Fe(s.length+f+1,b,C);const y=String($?.avatar_url||`group:${$.id}`).trim(),k=new Set;if($?.chat_id&&k.add(String($.chat_id).replace(/\.jsonl$/i,"").trim()),Array.isArray($?.chats))for(const E of $.chats){const l=String(E||"").replace(/\.jsonl$/i,"").trim();l&&k.add(l)}if(k.size===0)continue;const v=o.filter(E=>E.meta.boundCharacters.some(l=>l.toLowerCase()===g.toLowerCase())),w=v.length===1?v[0].avatarId:"";let _=!1;for(const E of k)try{const l=await fetch("/api/chats/group/get",{method:"POST",headers:a,body:JSON.stringify({id:E,allow_not_found:!0})});if(!l.ok)continue;const u=va(await l.json());if(!Array.isArray(u)||u.length===0)continue;const h=u[0],A=h&&typeof h=="object"&&!Object.hasOwn(h,"mes")&&(Object.hasOwn(h,"user_name")||Object.hasOwn(h,"chat_metadata")),L=A?h:{chat_metadata:{}},P=A?u.slice(1):u;if(P.length===0)continue;De({charName:C,charAvatar:y,chatId:E,headerObj:L,messages:P,allPersonas:o,fallbackAvatarId:w,unattributedUserFallbackId:w||d})&&(p++,_=!0)}catch{}_&&m++}if(Ft(),s.length>0||r.length>0){const f=Z();f._autoScannedStatsVersion=2}D(),t||globalThis.toastr?.success?.(`历史统计回溯完成：共扫描识别 ${m} 个角色/群聊、${p} 个聊天档`)}catch(e){console.error(`[${tt}] 历史聊天扫描异常:`,e),t||globalThis.toastr?.error?.(`扫描出错：${e.message}`)}finally{n.isScanningHistory=!1,n.scanProgressText="",n.wardrobeScanProgress=null,We(),W(),H()}}}function oe(t=500){if(!(n.isScanningHistory||n.hasCompletedAutoStatsScan)){if(Z()._autoScannedStatsVersion===2){n.hasCompletedAutoStatsScan=!0;return}n.autoStatsScanTimerId||(n.autoStatsScanTimerId=setTimeout(async()=>{if(n.autoStatsScanTimerId=null,!(n.isScanningHistory||n.hasCompletedAutoStatsScan))try{n.hasCompletedAutoStatsScan=!0,await ya({silent:!0})}catch{}},t))}}function Qt(){try{const t=J(),e=Array.isArray(t.characters)&&t.characters.length>0?t.characters:n.cachedHostCharacters,a=t.characterId!==void 0&&t.characterId!==null?Number(t.characterId):-1,s=r=>r?typeof t.getThumbnailUrl=="function"?t.getThumbnailUrl("avatar",r):`/characters/${encodeURIComponent(r)}`:"";return e.map((r,o)=>({index:o,name:String(r?.name||"").trim(),avatar:String(r?.avatar||"").trim(),avatarUrl:s(r?.avatar),isCurrent:o===a&&Array.isArray(t.characters)&&t.characters.length>0})).filter(r=>r.name)}catch{return[]}}function At(){return Qt().find(t=>t.isCurrent)||null}function He(){const t=new Set;try{const a=J();if(typeof a.getWorldInfoNames=="function")for(const s of a.getWorldInfoNames())typeof s=="string"&&s.trim()&&t.add(s.trim())}catch{}if(Array.isArray(n.hostWorldInfoModule?.world_names))for(const a of n.hostWorldInfoModule.world_names)typeof a=="string"&&a.trim()&&t.add(a.trim());if(Array.isArray(globalThis.world_names))for(const a of globalThis.world_names)typeof a=="string"&&a.trim()&&t.add(a.trim());const e=["#world_editor_select option","#persona_description_lorebook option","#character_world option"];for(const a of e)document.querySelectorAll(a).forEach(s=>{const r=(s.textContent||"").trim(),o=(s.value||"").trim();r&&!r.startsWith("---")&&!r.startsWith("Select")&&!r.includes("None")&&!r.includes("无")&&o!==""&&t.add(r)});return[...t].sort((a,s)=>a.localeCompare(s,"zh-CN"))}function dt(){if(typeof n.hostPersonasModule?.user_avatar=="string"&&n.hostPersonasModule.user_avatar.trim())return n.hostPersonasModule.user_avatar.trim();if(typeof globalThis.user_avatar=="string"&&globalThis.user_avatar.trim())return globalThis.user_avatar.trim();const t=document.querySelector("#user_avatar_block .avatar-container.selected[data-avatar-id]");if(t)return t.getAttribute("data-avatar-id")||"";try{const e=J(),a=e.powerUserSettings||globalThis.power_user;if(a?.chat_metadata?.persona)return a.chat_metadata.persona;if(e.chatMetadata?.persona)return e.chatMetadata.persona;if(a?.personas&&typeof a.personas=="object"){const s=Object.entries(a.personas),r=s.find(([i,c])=>{const d=a.persona_descriptions?.[i]?.description??"";return c===e.name1&&d===(a.persona_description??"")});if(r)return r[0];const o=s.find(([i,c])=>c===e.name1);if(o)return o[0]}if(a?.default_persona)return a.default_persona}catch{}return""}function fs(){if(!n.personaThumbnailUnsupported)try{const t=document.querySelector("#user_avatar_block .avatar-container[data-avatar-id] img[src]")?.getAttribute("src")||"";t&&t.includes("User Avatars/")&&!t.includes("thumbnail")&&(n.personaThumbnailUnsupported=!0)}catch{}}function Rt(t){const e=String(t||"").trim();if(!e)return"img/ai4.png";const a=n.avatarCacheBust.get(e);return`User Avatars/${encodeURIComponent(e)}${a?`?t=${a}`:""}`}function $a(t){const e=String(t||"").trim();if(!e||e==="none")return"";const a=e.match(/url\((['"]?)(.*?)\1\)/i)?.[2]?.trim()||"";return mt(a)?"":a}function mt(t){const e=String(t||"").trim();return!!(!e||e.includes("R0lGODlhAQAB")||e.includes("R0lGODdhAQAB")||e.includes("iVBORw0KGgoAAAANSUhEUgAAAAEAAAAB")||e.startsWith("data:image/")&&e.length<240||e==="about:blank")}function Be(t){if(!t||typeof t.getAttribute!="function")return"";for(const e of["data-src","data-lazy-src","data-original","data-url","data-echo","data- lazy"]){const a=String(t.getAttribute(e)||"").trim();if(a&&!mt(a))return a}return""}function _a(t){if(typeof t!="string")return!1;const e=t.trim();return!e||e.length>2e6||mt(e)?!1:e.startsWith("https://")||e.startsWith("http://")||e.startsWith("data:image/")||e.startsWith("blob:")||e.startsWith("/user/images/")||e.startsWith("user/images/")||e.startsWith("/assets/")||e.startsWith("assets/")?!0:/\.(png|webp|jpg|jpeg|gif|avif|svg)(\?.*)?$/i.test(e)}function Ot(t,e){const a=String(t||"").trim();if(!a||mt(a)||a.endsWith("img/ai4.png")||a==="img/ai4.png")return!1;if(a.startsWith("blob:")||a.startsWith("data:image/"))return!0;const s=String(e||"").trim(),r=encodeURIComponent(s);try{const o=new URL(a,globalThis.location?.href||"http://127.0.0.1/");if(!(!globalThis.location?.origin||globalThis.location.origin==="null"||o.origin===globalThis.location.origin))return!0;const i=o.pathname||"";if(i.endsWith("/thumbnail")&&o.searchParams.get("type")==="persona"){const c=o.searchParams.get("file")||"";return!!(s&&c&&c!==s)}return i.includes("/User%20Avatars/")||i.includes("/User Avatars/")?!!(s&&!i.endsWith(`/${r}`)&&!i.endsWith(`/${s}`)):!0}catch{return!a.includes("thumbnail?type=persona")&&!a.includes(`User Avatars/${r}`)&&!a.includes(`User Avatars/${s}`)}}function gs(t){const e=String(t||"").trim();return!e||e.startsWith("blob:")||mt(e)?!1:e.startsWith("data:image/")?e.length<=48e3:!0}function vs(){n.avatarCacheSaveTimer&&clearTimeout(n.avatarCacheSaveTimer),n.avatarCacheSaveTimer=setTimeout(()=>{n.avatarCacheSaveTimer=null,D()},1500)}function Yt(t,e){const a=String(t||"").trim(),s=String(e||"").trim();if(!a||!s||mt(s))return!1;const r=n.resolvedExternalAvatars.get(a);n.resolvedExternalAvatars.set(a,s),n.whitePlaceholderIds.delete(a);try{const o=Z();gs(s)&&o.avatarUrlCache[a]!==s&&(o.avatarUrlCache[a]=s,vs())}catch{}if(r!==s){try{const o=globalThis.CSS?.escape?globalThis.CSS.escape(a):a.replaceAll('"','\\"');document.querySelectorAll(`#st_pw_inline_left_panel img[data-avatar-id="${o}"], #stm_pw_wardrobe_modal img[data-avatar-id="${o}"], #st_pw_native_persona_helper img[data-avatar-id="${o}"]`).forEach(i=>{i.getAttribute("src")!==s&&(i.dataset.triedExt="1",i.classList.remove("st-pw-placeholder-pending"),i.setAttribute("src",s))})}catch{}return!0}return!1}function ie(){let t=0;try{const e=J(),a=e.powerUserSettings||globalThis.power_user||{},s=a.personas&&typeof a.personas=="object"?a.personas:{},r=a.persona_descriptions&&typeof a.persona_descriptions=="object"?a.persona_descriptions:{},o=new Set([...Object.keys(s),...Object.keys(r),...n.diskAvatarSet instanceof Set?[...n.diskAvatarSet]:[]]);if(o.size===0)return 0;const i=m=>{if(_a(m))return m.trim();if(m&&typeof m=="object"&&!Array.isArray(m)){for(const p of["avatarUrl","avatar_url","cloudAvatar","cloud_avatar","customAvatar","custom_avatar","url","src","image","img","icon"])if(_a(m[p]))return m[p].trim()}return""};for(const m of o){const p=r[m];if(!p||typeof p!="object")continue;const b=i(p);b&&Ot(b,m)&&Yt(m,b)&&t++}const c=(m,p=0)=>{if(!m||typeof m!="object"||p>3)return;if(Array.isArray(m)){if(m.length>2e3)return;for(const f of m){if(!f||typeof f!="object")continue;const $=String(f.avatarId||f.avatar||f.id||f.key||f.file||"").trim();if($&&o.has($)){const g=i(f);g&&Ot(g,$)&&Yt($,g)&&t++}}return}const b=Object.entries(m);if(!(b.length>3e3))for(const[f,$]of b){if(o.has(f)){const g=i($);if(g&&Ot(g,f)){Yt(f,g)&&t++;continue}}$&&typeof $=="object"&&c($,p+1)}},d=e.extensionSettings||{};for(const[m,p]of Object.entries(d))m===tt||!p||typeof p!="object"||c(p,0);if(typeof globalThis.localStorage<"u")for(let m=0;m<globalThis.localStorage.length;m++){const p=globalThis.localStorage.key(m)||"";if(!/avatar|persona|tuchuang|cloud|img|pic|图床|头像|人设/i.test(p)||p.includes(tt))continue;const b=globalThis.localStorage.getItem(p)||"";if(!(!b||b.length>2e6||b[0]!=="{"&&b[0]!=="["))try{c(JSON.parse(b),0)}catch{}}}catch{}return t}function Sa(t){try{if(!(t instanceof HTMLImageElement)||!t.complete)return!1;const e=t.naturalWidth||0,a=t.naturalHeight||0;if(e===0||a===0)return!1;if(e<=4&&a<=4)return!0;if(!n._probeCanvas&&typeof document.createElement=="function"){const f=document.createElement("canvas");typeof f.getContext=="function"&&(f.width=6,f.height=6,n._probeCanvas=f)}const s=n._probeCanvas?.getContext?.("2d",{willReadFrequently:!0});if(!s)return!1;s.clearRect(0,0,6,6),s.drawImage(t,0,0,6,6);const r=s.getImageData(0,0,6,6).data;let o=255,i=0,c=255,d=0,m=255,p=0,b=255;for(let f=0;f<r.length;f+=4){const $=r[f],g=r[f+1],C=r[f+2],y=r[f+3];$<o&&(o=$),$>i&&(i=$),g<c&&(c=g),g>d&&(d=g),C<m&&(m=C),C>p&&(p=C),y<b&&(b=y)}return b===0&&i===0&&d===0&&p===0||b>=240&&o>=235&&c>=235&&m>=235&&i-o<=6&&d-c<=6&&p-m<=6}catch{return!1}}function le(){let t=0;try{const e=document.querySelector("#user_avatar_block");if(!e)return 0;e.querySelectorAll(".avatar-container[data-avatar-id]").forEach(a=>{const s=a.getAttribute("data-avatar-id")?.trim();if(!s)return;const r=a.querySelector(".avatar"),o=a.querySelectorAll("img");for(const i of o){const c=Be(i),d=[c,i.getAttribute("src"),i.currentSrc];for(const p of d){const b=String(p||"").trim();if(!(!b||mt(b))&&Ot(b,s)){Yt(s,b)&&t++;return}}const m=String(c||i.currentSrc||i.getAttribute("src")||"").trim();if(m&&!mt(m)&&n.whitePlaceholderIds.has(s)&&(c||i.complete&&i.naturalWidth>4&&!Sa(i))){n.whitePlaceholderIds.delete(s),n.avatarCacheBust.set(s,Date.now()),Yt(s,`${m}${m.includes("?")?"&":"?"}t=${Date.now()}`),t++;return}}for(const i of[r,a]){if(!i)continue;const c=$a(i.style?.backgroundImage);if(c&&Ot(c,s)){Yt(s,c)&&t++;return}}})}catch{}return t}function $e(t){t&&(t.classList?.remove?.("st-pw-left-taken","st-pw-harvesting-col"),Array.from(t.children||[]).forEach(e=>{!e||!e.style||e.dataset?.stPwHiddenNative==="1"&&(delete e.dataset.stPwHiddenNative,e.style.removeProperty?.("display"),e.style.removeProperty?.("position"),e.style.removeProperty?.("left"),e.style.removeProperty?.("top"),e.style.removeProperty?.("width"),e.style.removeProperty?.("height"),e.style.removeProperty?.("overflow"),e.style.removeProperty?.("opacity"),e.style.removeProperty?.("pointer-events"),e.style.removeProperty?.("clip-path"),e.style.removeProperty?.("z-index"))}))}function ze(t){if(t){if(!Z().enhanceNativePersonaPanel||n.useRawNativeLeftList){$e(t);return}t.classList?.add?.("st-pw-left-taken"),n.isHarvestingAvatars?t.classList?.add?.("st-pw-harvesting-col"):t.classList?.remove?.("st-pw-harvesting-col"),Array.from(t.children||[]).forEach(e=>{!e||!e.style||e.id==="st_pw_inline_left_panel"||e.id==="form_upload_avatar"||(e.dataset&&(e.dataset.stPwHiddenNative="1"),n.isHarvestingAvatars&&e.id==="user_avatar_block"?(e.style.removeProperty?.("display"),e.style.setProperty?.("position","fixed","important"),e.style.setProperty?.("left","0","important"),e.style.setProperty?.("top","0","important"),e.style.setProperty?.("width","1px","important"),e.style.setProperty?.("height","1px","important"),e.style.setProperty?.("overflow","hidden","important"),e.style.setProperty?.("opacity","0.0001","important"),e.style.setProperty?.("pointer-events","none","important"),e.style.setProperty?.("clip-path","inset(50%)","important"),e.style.setProperty?.("z-index","-9999","important")):e.style.setProperty?.("display","none","important"))})}}async function Ge({manual:t=!1}={}){if(ie(),le(),n.isHarvestingAvatars||!t&&n.hasCompletedFullHarvestThisSession&&n.whitePlaceholderIds.size===0)return;n.isHarvestingAvatars=!0,n.hasCompletedFullHarvestThisSession=!0;const e=n.resolvedExternalAvatars.size,a=document.querySelector("#PersonaManagement"),s=document.querySelector("#PersonaManagement .persona_management_left_column"),r=!!(a&&a.classList.contains("closedDrawer"));r&&a.classList.add("st-pw-harvesting-drawer"),ze(s);try{await yt();const o=J().accountStorage||globalThis.localStorage,i="Personas_PerPage",c=o?.getItem?.(i)??null;if(!n.useRawNativeLeftList&&typeof n.hostPersonasModule?.getUserAvatars=="function")try{o?.setItem?.(i,"1000"),await n.hostPersonasModule.getUserAvatars(!0,dt())}catch(d){console.warn(`[${tt}] 唤醒原生 getUserAvatars 采集跳过:`,d)}finally{c!=null?o?.setItem?.(i,String(c)):o?.removeItem?.(i)}for(const d of[120,450,1100,2400])await new Promise(m=>setTimeout(m,d)),ie(),le()}finally{r&&a&&a.classList.remove("st-pw-harvesting-drawer"),n.isHarvestingAvatars=!1,ze(s)}if(t){const o=Math.max(0,n.resolvedExternalAvatars.size-e);W(),H(),globalThis.toastr?.success?.(o>0?`已同步捕获 ${o} 个云端/美化头像（共缓存 ${n.resolvedExternalAvatars.size} 个）`:"已同步刷新人设与头像列表")}}function Ve(t=220){n.isHarvestingAvatars||n.hasCompletedFullHarvestThisSession||n.harvestTimerId||(n.harvestTimerId=setTimeout(()=>{n.harvestTimerId=null,Ge({manual:!1})},t))}function ys(){if(typeof MutationObserver>"u")return;const t=document.querySelector("#PersonaManagement");if(!t)return;let e=null;const a=()=>{e&&clearTimeout(e),e=setTimeout(()=>{e=null,le()>0&&!n.hasCompletedFullHarvestThisSession&&Ve(180)},80)},s=new MutationObserver(r=>{let o=!1,i=!1;const c=document.querySelector("#user_avatar_block");for(const d of r)d.target===t&&d.attributeName==="class"?t.classList.contains("openDrawer")&&(o=!0):c&&(d.target===c||c.contains(d.target))&&(i=!0);o?(It(),a()):i&&a()});s.observe(t,{attributes:!0,attributeFilter:["class","src","style","data-src","data-lazy-src"],childList:!0,subtree:!0}),n.disposers.push(()=>{e&&clearTimeout(e),s.disconnect()})}function _e(t){const e=String(t||"").trim();if(!e)return"img/ai4.png";fs();const a=n.avatarCacheBust.get(e);if(!a){const s=n.resolvedExternalAvatars.get(e);if(s&&!mt(s))return s;try{const r=globalThis.CSS?.escape?globalThis.CSS.escape(e):e.replaceAll('"','\\"'),o=document.querySelector(`#user_avatar_block .avatar-container[data-avatar-id="${r}"]`);if(o){const i=o.querySelector("img"),c=Be(i);if(c)return Ot(c,e)&&n.resolvedExternalAvatars.set(e,c),c;const d=i?.getAttribute("src")?.trim()||"";if(d&&!mt(d))return Ot(d,e)&&n.resolvedExternalAvatars.set(e,d),d;const m=$a(o.querySelector(".avatar")?.style?.backgroundImage||o.style?.backgroundImage);if(m&&Ot(m,e))return n.resolvedExternalAvatars.set(e,m),m}}catch{}try{const r=Z().avatarUrlCache?.[e];if(r&&!mt(r))return r}catch{}}if(!n.personaThumbnailUnsupported)try{const s=J();if(typeof s.getThumbnailUrl=="function"){const r=s.getThumbnailUrl("persona",e);return a?`${r}${r.includes("?")?"&":"?"}t=${a}`:r}}catch{}return Rt(e)}function Dt(t){!t||t.dataset.avatarErrBound==="1"||(t.dataset.avatarErrBound="1",t.addEventListener("load",e=>{const a=e.target;if(!(a instanceof HTMLImageElement))return;const s=a.getAttribute("data-avatar-id");if(!s)return;const r=a.getAttribute("src")||"";if(r.endsWith("img/ai4.png")){a.classList.remove("st-pw-placeholder-pending");return}if(mt(r)){const o=Be(a)||a.getAttribute("data-real-src")||"";if(o&&!mt(o)&&!a.dataset.restoredRealSrc){a.dataset.restoredRealSrc="1",a.classList.remove("b-lazy","lazyload"),a.classList.add("b-loaded","loaded"),a.setAttribute("data-loaded","true"),a.setAttribute("src",o);return}}if(Sa(a)){const o=n.resolvedExternalAvatars.get(s)||Z().avatarUrlCache?.[s]||"";if(o&&o!==r&&!a.dataset.triedExt){a.dataset.triedExt="1",a.setAttribute("src",o);return}const i=a.getAttribute("data-fallback-src")||Rt(s);if(!a.dataset.triedDirect&&r!==i&&r.includes("thumbnail")){a.dataset.triedDirect="1",a.setAttribute("src",i);return}a.classList.add("st-pw-placeholder-pending"),n.whitePlaceholderIds.add(s),Ve(150)}else a.classList.remove("st-pw-placeholder-pending"),n.whitePlaceholderIds.delete(s)},!0),t.addEventListener("error",e=>{const a=e.target;if(!(a instanceof HTMLImageElement))return;const s=a.getAttribute("data-avatar-id");if(!s)return;const r=a.getAttribute("src")||"",o=a.getAttribute("data-fallback-src")||Rt(s);try{const i=Z();i.avatarUrlCache?.[s]===r&&(delete i.avatarUrlCache[s],n.resolvedExternalAvatars.delete(s),n.hasCompletedFullHarvestThisSession=!1,Ve(250))}catch{}if(!a.dataset.triedDirect&&r!==o){a.dataset.triedDirect="1",r.includes("thumbnail")&&r.includes("persona")&&(n.personaThumbnailUnsupported=!0,document.querySelectorAll("img[data-avatar-id][data-fallback-src]").forEach(i=>{const c=i.getAttribute("src")||"",d=i.getAttribute("data-fallback-src")||"";i!==a&&!i.dataset.triedDirect&&d&&c.includes("thumbnail")&&c.includes("persona")&&(i.dataset.triedDirect="1",i.setAttribute("src",d))})),a.setAttribute("src",o);return}a.dataset.triedDefault||(a.dataset.triedDefault="1",a.classList.remove("st-pw-placeholder-pending"),a.setAttribute("src","img/ai4.png"))},!0))}async function Qe({targetAvatarId:t=""}={}){if(t){const a=document.querySelector("#avatar_upload_overwrite"),s=document.querySelector("#avatar_upload_file");if(a&&s){a.value=t,s.click();return}dt()!==t&&await pe(t,{allowChatAutoLock:!1});const r=document.querySelector("#persona_set_image_button");if(r){r.click();return}return}const e=document.querySelector("#user_avatar_block .avatar_upload");if(e)e.click();else{const a=document.querySelector("#avatar_upload_overwrite");a&&(a.value=""),document.querySelector("#avatar_upload_file")?.click()}}function ce(t){if(!t||typeof t!="object")return[];if(typeof n.hostPersonasModule?.getDedicatedPersonaEntriesFromCharacter=="function")try{const a=n.hostPersonasModule.getDedicatedPersonaEntriesFromCharacter(t);if(Array.isArray(a))return a}catch{}const e=t?.data?.extensions?.luker?.dedicated_personas;if(Array.isArray(e))return e;if(typeof t?.json_data=="string"&&t.json_data.trim())try{const a=JSON.parse(t.json_data)?.data?.extensions?.luker?.dedicated_personas;if(Array.isArray(a))return a}catch{}return[]}function at(){let t=null;try{t=J()}catch{}const e=t?.powerUserSettings||globalThis.power_user||{},a=e.personas&&typeof e.personas=="object"?e.personas:{},s=e.persona_descriptions&&typeof e.persona_descriptions=="object"?e.persona_descriptions:{},r=Array.isArray(t?.characters)&&t.characters.length>0?t.characters:n.cachedHostCharacters,o=Qt(),i=new Map(o.map(k=>[k.avatar,k])),c=new Map(o.map(k=>[k.name.toLowerCase(),k])),d=Array.isArray(t?.groups)?t.groups:[],m=new Map(d.map(k=>[String(k.id),String(k.name||k.id)])),p=dt(),b=new Map,f=n.diskAvatarFetched&&n.diskAvatarSet instanceof Set&&n.diskAvatarSet.size>0;let $=0,g=0;for(const[k,v]of Object.entries(a)){const w=String(k||"").trim();if(!w)continue;const _=w===p;if(f&&!n.diskAvatarSet.has(w)&&!_){$++;continue}const E=s[w]||{},l=String(E.lorebook||_&&e.persona_description_lorebook||""),u=Array.isArray(E.connections)?E.connections:[];b.set(w,{avatarId:w,name:String(v||w),description:String(E.description??(_?e.persona_description??"":"")),lorebook:l,position:E.position,depth:E.depth,role:E.role,title:String(E.title??""),connections:u,lukerDedicatedChars:[],isLukerCharacterOnly:!1,avatarUrl:_e(w),isActive:_})}const C=(k,v,w)=>{if(b.has(k))return b.get(k);const _=String(v||"").trim().toLowerCase(),E=String(w||"").trim();if(!_)return null;for(const l of b.values())if(l.name.trim().toLowerCase()===_&&l.description.trim()===E)return l;for(const l of b.values())if(l.name.trim().toLowerCase()===_&&(!E||!l.description.trim()))return l;return null};for(const k of r){const v=String(k?.name||"").trim(),w=String(k?.avatar||"").trim();if(!v)continue;const _=ce(k);for(const E of _){const l=String(E?.avatar||"").trim(),u=String(E?.name||l).trim();if(!l&&!u)continue;const h=String(E?.description??""),A=!!(l&&l===p),L=C(l,u,h);if(L)L.avatarId!==l&&g++,L.lukerDedicatedChars.includes(v)||L.lukerDedicatedChars.push(v),!L.description&&h&&(L.description=h),!L.lorebook&&E.lorebook&&(L.lorebook=String(E.lorebook)),A&&(L.isActive=!0);else{const P=l||`luker_dedicated__${v}__${u}.png`;if(f&&l&&!n.diskAvatarSet.has(l)&&!h.trim()&&!A){$++;continue}b.set(P,{avatarId:P,name:u||P,description:String(h||(A?e.persona_description??"":"")),lorebook:String(E.lorebook||A&&e.persona_description_lorebook||""),position:E.position,depth:E.depth,role:E.role,title:String(E.title??""),connections:[],lukerDedicatedChars:[v],lukerCharacterAvatars:w?[w]:[],isLukerCharacterOnly:!0,avatarUrl:_e(P),isActive:A})}}}if(n.lastExcludedOrphanCount=$,n.lastMergedDuplicateCount=g,document.querySelectorAll("#user_avatar_block .avatar-container[data-avatar-id]").forEach(k=>{const v=k.getAttribute("data-avatar-id");if(!v)return;const w=k.querySelector(".ch_name")?.textContent?.trim()||k.getAttribute("title")||v,_=k.querySelector(".ch_description")?.textContent?.trim()||"",E=_e(v),l=k.classList.contains("selected")||v===p,u=s[v]||{};if(!b.has(v))b.set(v,{avatarId:v,name:w,description:String(u.description??_),lorebook:String(u.lorebook??""),title:String(u.title??""),connections:Array.isArray(u.connections)?u.connections:[],lukerDedicatedChars:[],isLukerCharacterOnly:!1,avatarUrl:E,isActive:l});else{const h=b.get(v);l&&(h.isActive=!0),E&&(h.avatarUrl=E)}}),!(typeof n.hostPersonasModule?.getDedicatedPersonaEntriesFromCharacter=="function"||typeof n.hostPersonasModule?.setCharacterDedicatedPersonaEntries=="function")&&f){for(const k of n.diskAvatarSet)if(!b.has(k)){const v=s[k]||{},w=k==="user-default.png"||k===p&&t?.name1?String(t?.name1||"User"):k.replace(/\.(png|webp|jpg|jpeg|gif)$/i,"");b.set(k,{avatarId:k,name:String(a[k]||w),description:String(v.description??(k===p?e.persona_description??"":"")),lorebook:String(v.lorebook??(k===p?e.persona_description_lorebook??"":"")),title:String(v.title??""),connections:Array.isArray(v.connections)?v.connections:[],lukerDedicatedChars:[],isLukerCharacterOnly:!1,avatarUrl:_e(k),isActive:k===p})}}const y=[...b.values()];for(const k of y){const v=ot(k.avatarId),w=new Set(v.boundCharacters.filter(Boolean));for(const _ of k.lukerDedicatedChars||[])_&&w.add(_);for(const _ of k.connections)if(_?.id){if(_.type==="character"){const E=i.get(_.id)?.name||String(_.id).replace(/\.(png|webp|jpg|jpeg)$/i,"");E&&w.add(E)}else if(_.type==="group"){const E=m.get(String(_.id));E&&w.add(E)}}v.boundCharacters=[...w],k.meta=v,k.resolvedChars=v.boundCharacters.map(_=>{const E=c.get(_.toLowerCase());return{name:_,avatar:E?.avatar||"",avatarUrl:E?.avatarUrl||"",isCurrent:!!E?.isCurrent}})}return y}function Ye(t){return xt(String(t||"").replaceAll("/","·"))}function Se(t){const e=new Map;for(const a of t||[]){const s=Ye(a?.name);if(!s)continue;const r=s.toLowerCase();e.has(r)||e.set(r,{name:s,keyLower:r,members:[]}),e.get(r).members.push(a)}return[...e.values()].filter(a=>a.members.length>=2).sort((a,s)=>s.members.length!==a.members.length?s.members.length-a.members.length:a.name.localeCompare(s.name,"zh-CN"))}function $s(t){const e=Z(),a=Array.isArray(t)?t:at(),s=Se(a);if(s.length===0)return{groupCount:0,memberCount:0};const r=[...new Set(e.groups.filter(Boolean))];let o=0,i=0;for(const c of s){const d=r.find(p=>{const b=rt(p);return p.toLowerCase()===c.keyLower||b.isSubgroup&&b.child.toLowerCase()===c.keyLower})||c.name;e.groups.includes(d)||e.groups.push(d),Array.isArray(e.excludedAutoSameNames)&&(e.excludedAutoSameNames=e.excludedAutoSameNames.filter(p=>String(p||"").trim().toLowerCase()!==c.keyLower));for(const p of c.members)Vt(ot(p.avatarId),d),i++;n.collapsedSections.delete(`group:${d}`);const m=rt(d);m.isSubgroup&&n.collapsedSections.delete(`gparent:${m.parent}`),o++}return $t(),W(),D(),{groupCount:o,memberCount:i}}function Kt(t){const e=Z(),a=Qt(),s=new Map(a.map(g=>[g.name.toLowerCase(),g])),r=At(),o=new Map;for(const g of t)for(const C of g.meta.boundCharacters){const y=String(C||"").trim();if(!y)continue;const k=y.toLowerCase();if(!o.has(k)){const v=s.get(k);o.set(k,{id:`char:${y}`,type:"character",name:v?.name||y,avatarUrl:v?.avatarUrl||"",isCurrentChar:!!(r&&r.name.toLowerCase()===k),members:[]})}o.get(k).members.push(g)}const i=[...o.values()].sort((g,C)=>g.isCurrentChar!==C.isCurrentChar?g.isCurrentChar?-1:1:C.members.length!==g.members.length?C.members.length-g.members.length:g.name.localeCompare(C.name,"zh-CN")),c=new Set(e.groups.filter(Boolean));for(const g of t)for(const C of nt(g.meta))c.add(C);const d=Se(t),m=new Map,p=new Map;if(e.autoGroupSameName&&d.length>0){const g=new Set((e.excludedAutoSameNames||[]).map(y=>String(y||"").trim().toLowerCase())),C=[...c];for(const y of d){const k=C.find(v=>{const w=rt(v);return v.toLowerCase()===y.keyLower||w.isSubgroup&&w.child.toLowerCase()===y.keyLower});k?(m.set(y.keyLower,k),p.set(k,{bucket:y,isAutoOnly:!1})):g.has(y.keyLower)||(c.add(y.name),m.set(y.keyLower,y.name),p.set(y.name,{bucket:y,isAutoOnly:!0}))}}const b=new Set,f=ra([...c],Array.isArray(e.wardrobeGroupOrder)?e.wardrobeGroupOrder:[]).map(g=>{const C=p.get(g)||null,y=t.filter(v=>{if(Me(v.meta,g))return!0;if(e.autoGroupSameName){const w=Ye(v.name).toLowerCase();if(w&&m.get(w)===g)return!0}return!1});for(const v of y)b.add(v.avatarId);const k=y.find(v=>v.isActive)||y[0]||null;return{id:`group:${g}`,type:"group",name:g,isSameNameGroup:!!C,isAutoSameNameOnly:!!C?.isAutoOnly,repAvatarUrl:C&&k?k.avatarUrl:"",members:y}}),$=t.filter(g=>g.meta.boundCharacters.length===0&&!b.has(g.avatarId));return{characterGroups:i,customGroups:f,ungroupedMembers:$,sameNameBuckets:d}}async function Tt(t,e,{skipRefresh:a=!1}={}){const s=String(e||"").trim();if(!t||!s)return;const r=ot(t);r.boundCharacters.some(o=>o.toLowerCase()===s.toLowerCase())||r.boundCharacters.push(s);try{const o=J(),i=Array.isArray(o.characters)&&o.characters.length>0?o.characters:n.cachedHostCharacters,c=At()?.avatar||"",d=i.filter(b=>String(b?.name||"").trim().toLowerCase()===s.toLowerCase()).sort((b,f)=>b?.avatar===c?-1:f?.avatar===c?1:0),m=o.powerUserSettings||globalThis.power_user;if(m){m.persona_allow_multi_connections=!0;const b=document.querySelector("#persona_allow_multi_connections");b&&(b.checked=!0)}const p=typeof n.hostPersonasModule?.setCharacterDedicatedPersonaEntries=="function";for(const b of d)if(p)ce(b).length>0&&Object.values(Z().profiles||{}).filter(f=>Array.isArray(f?.boundCharacters)&&f.boundCharacters.some($=>String($||"").trim().toLowerCase()===s.toLowerCase())).length>=2&&await n.hostPersonasModule.setCharacterDedicatedPersonaEntries(b.avatar,[],{restoreRemovedToGlobal:!0});else if(b?.avatar&&m){m.persona_descriptions||(m.persona_descriptions={}),m.persona_descriptions[t]||(m.persona_descriptions[t]={description:"",position:0,depth:2,role:0,lorebook:"",title:"",connections:[]}),Array.isArray(m.persona_descriptions[t].connections)||(m.persona_descriptions[t].connections=[]);const f=m.persona_descriptions[t].connections;f.some($=>$.type==="character"&&$.id===b.avatar)||f.push({type:"character",id:b.avatar})}a||(n.hostPersonasModule?.updatePersonaConnectionsAvatarList?.(),n.hostPersonasModule?.updatePersonaUIStates?.())}catch{}a||(W(),D(),H())}async function Jt(t,e,{skipRefresh:a=!1}={}){const s=String(e||"").trim();if(!t||!s)return;const r=ot(t);r.boundCharacters=r.boundCharacters.filter(o=>o.toLowerCase()!==s.toLowerCase());try{const o=J(),i=Array.isArray(o.characters)&&o.characters.length>0?o.characters:n.cachedHostCharacters,c=At()?.avatar||"",d=i.filter(p=>String(p?.name||"").trim().toLowerCase()===s.toLowerCase()).sort((p,b)=>p?.avatar===c?-1:b?.avatar===c?1:0),m=o.powerUserSettings||globalThis.power_user;for(const p of d){if(p?.avatar&&typeof n.hostPersonasModule?.setCharacterDedicatedPersonaEntries=="function"){const b=ce(p),f=b.filter($=>String($?.avatar||"").trim()!==t);f.length!==b.length&&await n.hostPersonasModule.setCharacterDedicatedPersonaEntries(p.avatar,f,{restoreRemovedToGlobal:!0})}p?.avatar&&Array.isArray(m?.persona_descriptions?.[t]?.connections)&&(m.persona_descriptions[t].connections=m.persona_descriptions[t].connections.filter(b=>!(b.type==="character"&&b.id===p.avatar)))}a||(n.hostPersonasModule?.updatePersonaConnectionsAvatarList?.(),n.hostPersonasModule?.updatePersonaUIStates?.())}catch{}a||(W(),D(),H())}function Ht(){const t=new Set(at().map(e=>e.avatarId));for(const e of[...n.multiSelectedIds])t.has(e)||n.multiSelectedIds.delete(e);return[...n.multiSelectedIds]}function de(){const t=n.multiSelectedIds.size,e=t>0;document.querySelectorAll("#st_pw_inline_left_panel .st-pw-persona-item[data-avatar-id], #stm_pw_wardrobe_modal .st-pw-persona-item[data-avatar-id]").forEach(a=>{const s=a.getAttribute("data-avatar-id")||"",r=n.multiSelectedIds.has(s);a.classList.toggle("is-multi-checked",r);const o=a.querySelector(".st-pw-multi-check");o&&o.checked!==r&&(o.checked=r)}),document.querySelectorAll(".st-pw-multi-count-num").forEach(a=>{a.textContent=String(t)}),document.querySelectorAll(".st-pw-toggle-multi-btn").forEach(a=>{n.multiSelectMode?(a.classList.add("is-active-mode"),a.innerHTML=`<i class="fa-solid fa-check-double"></i> 完成${t>0?` (${t})`:""}`):(a.classList.remove("is-active-mode"),a.innerHTML='<i class="fa-solid fa-square-check"></i> 多选')}),document.querySelectorAll(".st-pw-multi-group-select, .st-pw-multi-char-select, .st-pw-multi-book-select, .st-pw-multi-fav-on, .st-pw-multi-fav-off, .st-pw-multi-export, .st-pw-multi-delete, .st-pw-multi-clear, [data-pw-needs-selection]").forEach(a=>{a.disabled=!e}),document.querySelectorAll("[data-pw-bulk-gate]").forEach(a=>a.setAttribute("aria-disabled",String(!e)))}async function ka(t){const e=Ht();if(e.length===0)return;const a=Z();if(t==="__new__"){Lt({mode:"create_group",preselectedIds:e,onSaved:()=>{n.multiSelectedIds.clear(),H()}});return}if(t==="__ungroup__"){for(const r of e)Wt(ot(r),[]);n.multiSelectedIds.clear(),W(),D(),H(),globalThis.toastr?.success?.(`已清空 ${e.length} 个 User 的全部自定义分组`);return}if(String(t||"").startsWith("remove:")){const r=String(t).slice(7).trim();if(!r)return;for(const o of e)ne(ot(o),r);n.multiSelectedIds.clear(),W(),D(),H(),globalThis.toastr?.success?.(`已将 ${e.length} 个 User 从分组「${r}」移出`);return}const s=String(t||"").replace(/^add:/,"").trim();if(s){a.groups.includes(s)||a.groups.push(s);for(const r of e)Vt(ot(r),s);n.collapsedSections.delete(`group:${s}`),$t(),n.multiSelectedIds.clear(),W(),D(),H(),globalThis.toastr?.success?.(`已将 ${e.length} 个 User 加入分组「${s}」`)}}async function Aa(t){const e=Ht();if(e.length===0||!t)return;if(t==="__clear_all_chars__"){if(!await St("批量解绑角色卡",`确定清空所选 ${e.length} 个 User 身上的全部角色连线/绑定吗？`))return;const s=at(),r=new Map(s.map(o=>[o.avatarId,o]));for(const o of e){const i=[...r.get(o)?.meta?.boundCharacters||[]];for(const d of i)await Jt(o,d,{skipRefresh:!0});const c=ot(o);c.boundCharacters=[];try{const d=J().powerUserSettings||globalThis.power_user;Array.isArray(d?.persona_descriptions?.[o]?.connections)&&(d.persona_descriptions[o].connections=[])}catch{}}n.hostPersonasModule?.updatePersonaConnectionsAvatarList?.(),n.hostPersonasModule?.updatePersonaUIStates?.(),n.multiSelectedIds.clear(),W(),D(),H(),globalThis.toastr?.success?.(`已清空 ${e.length} 个 User 的全部角色绑定`);return}let a=t;if(t==="__custom_char__"){const s=await se("批量绑定到角色名","",{subtitle:`将选中的 ${e.length} 个 User 绑定到同一角色组`,placeholder:"输入角色名称…"});if(!s||!s.trim())return;a=s.trim()}await yt();for(const s of e)await Tt(s,a,{skipRefresh:!0});n.hostPersonasModule?.updatePersonaConnectionsAvatarList?.(),n.hostPersonasModule?.updatePersonaUIStates?.(),n.collapsedSections.delete(`char:${a}`),$t(),n.multiSelectedIds.clear(),W(),D(),H(),globalThis.toastr?.success?.(`已将 ${e.length} 个 User 绑定到角色「${a}」`)}async function _s(t){if(!t)return!1;const e=at().find(r=>r.avatarId===t),a=[...e?.meta?.boundCharacters||[]];if(a.length===0||!await St("清空绑定角色卡",`确定清空「${e?.name||t}」绑定的全部 ${a.length} 张角色卡吗？`))return!1;await yt();for(const r of a)await Jt(t,r,{skipRefresh:!0});const s=ot(t);s.boundCharacters=[];try{const r=J().powerUserSettings||globalThis.power_user;Array.isArray(r?.persona_descriptions?.[t]?.connections)&&(r.persona_descriptions[t].connections=[])}catch{}return n.expandedBoundCharsForAvatar.delete(t),n.hostPersonasModule?.updatePersonaConnectionsAvatarList?.(),n.hostPersonasModule?.updatePersonaUIStates?.(),W(),D(),H(),globalThis.toastr?.success?.(`已清空「${e?.name||t}」的 ${a.length} 个角色绑定`),!0}async function Ca(t){const e=Ht();if(e.length===0||!t)return;const a=t==="__clear_book__"?"":String(t).trim();await yt();for(const s of e)await ke(s,{lorebook:a});W(),D(),H(),globalThis.toastr?.success?.(a?`已为 ${e.length} 个 User 批量绑定主世界书「${a}」`:`已解绑 ${e.length} 个 User 的主世界书`)}function Ea(t){const e=Ht();if(e.length!==0){for(const a of e){const s=ot(a);s.favorite=!!t}W(),D(),H(),globalThis.toastr?.success?.(t?`已批量收藏 ${e.length} 个 User`:`已取消 ${e.length} 个 User 的收藏`)}}async function La(t=null){const e=t?[t]:Ht();if(e.length===0)return;const a=dt(),s=[],r=[];for(const g of e)g==="user-default.png"||g===a||g.startsWith("luker_dedicated__")?s.push(g):r.push(g);if(r.length===0){globalThis.toastr?.warning?.("当前正在使用的人设与系统默认人设受保护，不可在批量操作中直接删除");return}const o=at(),i=new Map(o.map(g=>[g.avatarId,g.name])),c=r.slice(0,6).map(g=>i.get(g)||g).join("、"),d=s.length>0?`
（已自动跳过 ${s.length} 个当前使用中/默认保护人设）`:"";if(!await St(t?"删除人设":`批量删除 ${r.length} 个人设`,`确定永久删除「${c}${r.length>6?"…":""}」共 ${r.length} 个人设及其头像吗？此操作不可撤销！${d}`))return;const m=J(),p=typeof m.getRequestHeaders=="function"?m.getRequestHeaders():{"Content-Type":"application/json"},b=m.powerUserSettings||globalThis.power_user||{},f=Z();let $=0;for(const g of r)if(g!==dt())try{(await fetch("/api/avatars/delete",{method:"POST",headers:p,body:JSON.stringify({avatar:g})})).ok&&($++,b.personas&&delete b.personas[g],b.persona_descriptions&&delete b.persona_descriptions[g],b.default_persona===g&&(b.default_persona=null),delete f.profiles[g],f.avatarUrlCache&&delete f.avatarUrlCache[g],n.multiSelectedIds.delete(g))}catch(C){console.warn(`[${tt}] 批量删除 ${g} 跳过:`,C)}await ft();try{await n.hostPersonasModule?.getUserAvatars?.(!0,dt())}catch{}if(W(),D(),H(),$===0){globalThis.toastr?.warning?.("未删除任何人设，请确认它没有在使用中。");return}globalThis.toastr?.success?.(`已删除 ${$} 个人设${s.length?`（保留 ${s.length} 个受保护项）`:""}`)}async function pe(t,{allowChatAutoLock:e=!1}={}){if(!t)return!1;await yt();const a=at().find(y=>y.avatarId===t),s=()=>{try{const y=ot(t);y.lastUsedAt=Date.now(),D()}catch{}},r=J(),o=r?.powerUserSettings||globalThis.power_user,i=r?.chatMetadata||globalThis.chat_metadata,c=!e&&!!(i&&typeof i=="object"),d=c?Object.hasOwn(i,"persona"):!1,m=c?i.persona:void 0,p=c?Object.hasOwn(i,"last_user_persona"):!1,b=c&&i.last_user_persona?structuredClone(i.last_user_persona):void 0,f=c?Object.hasOwn(i,"luker_last_user_persona"):!1,$=c&&i.luker_last_user_persona?structuredClone(i.luker_last_user_persona):void 0,g=o?.persona_auto_lock,C=()=>{c&&(o&&(o.persona_auto_lock=g),i&&(d?i.persona=m:delete i.persona,p?i.last_user_persona=b:delete i.last_user_persona,f?i.luker_last_user_persona=$:delete i.luker_last_user_persona))};c&&o&&(o.persona_auto_lock=!1);try{if(typeof n.hostPersonasModule?.setUserAvatar=="function")return await n.hostPersonasModule.setUserAvatar(t,c?{syncChatPersona:!1}:void 0),C(),s(),globalThis.toastr?.success?.(`已切换：${a?.name||t}`),H(),!0;const y=CSS.escape?CSS.escape(t):t.replaceAll('"','\\"'),k=document.querySelector(`#user_avatar_block .avatar-container[data-avatar-id="${y}"]`);if(k)return k.click(),C(),s(),globalThis.toastr?.success?.(`已切换：${a?.name||t}`),H(),!0;try{if(typeof r.executeSlashCommandsWithOptions=="function")return await r.executeSlashCommandsWithOptions(`/persona-set mode=lookup "${t}"`),C(),s(),globalThis.toastr?.success?.(`已切换：${a?.name||t}`),H(),!0}catch(v){console.warn(`[${tt}] /persona-set 切换失败:`,v)}}finally{C()}return!1}async function ke(t,{description:e,lorebook:a}){try{const s=J(),r=s.powerUserSettings||globalThis.power_user,o=t===dt(),i=!!(r?.personas&&Object.hasOwn(r.personas,t));if(r&&((i||!r.persona_descriptions?.[t])&&(r.persona_descriptions||(r.persona_descriptions={}),i&&!r.persona_descriptions[t]&&(r.persona_descriptions[t]={description:"",position:0,depth:2,role:0,lorebook:"",title:"",connections:[]})),e!==void 0&&(r.persona_descriptions?.[t]&&(r.persona_descriptions[t].description=e),o&&(r.persona_description=e)),a!==void 0&&(r.persona_descriptions?.[t]&&(r.persona_descriptions[t].lorebook=a),o&&(r.persona_description_lorebook=a))),typeof n.hostPersonasModule?.setCharacterDedicatedPersonaEntries=="function"){const c=Array.isArray(s.characters)?s.characters:[];for(const d of c){if(!d?.avatar)continue;const m=ce(d),p=m.findIndex(b=>String(b?.avatar||"").trim()===t);if(p!==-1){const b=m.map((f,$)=>$!==p?f:{...f,...e!==void 0?{description:e}:{},...a!==void 0?{lorebook:a}:{}});await n.hostPersonasModule.setCharacterDedicatedPersonaEntries(d.avatar,b)}}}if(o){if(e!==void 0){const c=document.querySelector("#persona_description");c&&c.value!==e&&(c.value=e,c.dispatchEvent(new Event("input",{bubbles:!0})))}if(a!==void 0){const c=document.querySelector("#persona_lore_button");c&&c.classList.toggle("world_set",!!a);const d=document.querySelector("#persona_description_lorebook");d&&(d.value=a||"")}n.hostPersonasModule?.setPersonaDescription?.()}return D(),H(),!0}catch(s){return console.error(`[${tt}] 更新 Persona 数据失败:`,s),!1}}async function Ia(t,e,a=null){const s=String(e||"").trim();if(!t||!s)return null;let r=t.description||"";if(t.isActive){const c=document.querySelector("#persona_description");c&&typeof c.value=="string"&&(r=c.value)}const o=t.lorebook||"",i={};if(o)try{const c=await ue(o);for(const[d,m]of Object.entries(c?.entries||{}))m&&typeof m=="object"&&(i[d]={disable:!!m.disable,constant:!!m.constant})}catch(c){console.warn(`[${tt}] 快照读取主世界书条目状态跳过:`,c)}return{id:a||`preset_${Date.now()}_${Math.random().toString(36).slice(2,6)}`,name:s,updatedAt:Date.now(),description:r,lorebook:o,primaryEntryStates:i,extraWorldbooks:structuredClone(t.meta.extraWorldbooks||[]),traits:structuredClone(t.meta.traits||[])}}async function Ae(t,e){if(!t)return!1;const a=ot(t.avatarId),s=a.presets.find(c=>c.id===e);if(!s)return!1;a.extraWorldbooks=structuredClone(s.extraWorldbooks||[]),a.traits=structuredClone(s.traits||[]),a.activePresetId=s.id;const r=s.lorebook!==void 0?s.lorebook:t.lorebook,o=s.description!==void 0?s.description:t.description;ke(t.avatarId,{description:o,lorebook:r});const i=s.primaryEntryStates;if(r&&i&&typeof i=="object"&&Object.keys(i).length>0)try{const c=await ue(r);let d=!1;for(const[m,p]of Object.entries(i))c?.entries?.[m]&&p&&(!!c.entries[m].disable!=!!p.disable&&(c.entries[m].disable=!!p.disable,d=!0),!!c.entries[m].constant!=!!p.constant&&(c.entries[m].constant=!!p.constant,d=!0));d&&await qt(r,c)}catch(c){console.warn(`[${tt}] 还原快照主世界书条目开关失败:`,c)}return D(),H(),globalThis.toastr?.success?.(`已切换至状态快照「${s.name}」`),!0}async function Ke(t,{customName:e="",fromPreset:a=null}={}){if(!t)return null;await yt();const s=a?`${t.name} (${a.name})`:`${t.name} (变体)`,r=e||await se("输入克隆出的新 User 变体名称",s,{subtitle:"将连同头像、头像轮换、世界书、随身设定与状态快照完整克隆"});if(!r||!r.trim())return null;const o=r.trim(),i=o.replace(/[^a-zA-Z0-9]/g,"").slice(0,20)||"variant",c=`${Date.now()}-${i}.png`,d=J(),m=d.powerUserSettings;try{let w=null;for(const _ of[t.avatarUrl,`/User Avatars/${encodeURIComponent(t.avatarId)}`,"/img/ai4.png"])if(_)try{const E=await fetch(_);if(E.ok){w=await E.blob();break}}catch{}if(w){const _=new File([w],"avatar.png",{type:w.type||"image/png"}),E=new FormData;E.append("avatar",_),E.append("overwrite_name",c);const l=typeof d.getRequestHeaders=="function"?{...d.getRequestHeaders({omitContentType:!0})}:{};delete l["Content-Type"],delete l["content-type"],await fetch("/api/avatars/upload",{method:"POST",headers:l,cache:"no-cache",body:E})}}catch(w){console.warn(`[${tt}] 克隆头像上传警告（将继续写入人设记录）:`,w)}const p=a&&a.description!==void 0?a.description:t.description||"",b=a&&a.lorebook!==void 0?a.lorebook:t.lorebook||"",f=m?.persona_descriptions?.[t.avatarId]||{},$=f.position??0,g=f.depth??2,C=f.role??0;if(typeof n.hostPersonasModule?.initPersona=="function")try{await n.hostPersonasModule.initPersona(c,o,p,"",{position:$,depth:g,role:C,lorebook:b})}catch{}m&&(m.personas||(m.personas={}),m.persona_descriptions||(m.persona_descriptions={}),m.personas[c]=o,m.persona_descriptions[c]={description:p,position:$,depth:g,role:C,lorebook:b,title:"",connections:structuredClone(f.connections||[])});const y=Z(),k=t.meta,v=nt(k);y.profiles[c]={favorite:!!k.favorite,group:v[0]||"",groups:[...v],tags:[...k.tags||[]],boundCharacters:[...k.boundCharacters||[]],note:k.note||"",extraWorldbooks:structuredClone(a?a.extraWorldbooks||[]:k.extraWorldbooks||[]),traits:structuredClone(a?a.traits||[]:k.traits||[]),presets:structuredClone(k.presets||[]),activePresetId:a?a.id:k.activePresetId||""};for(const w of k.boundCharacters||[])await Tt(c,w);Ja(t.avatarId,c),D(),n.diskAvatarSet instanceof Set&&n.diskAvatarSet.add(c),await ft();try{await n.hostPersonasModule?.getUserAvatars?.(!0,c)}catch{}return n.selectedAvatarId=c,H(),globalThis.toastr?.success?.(`已完整克隆变体「${o}」`),c}function Ss(t,e){const a=typeof e=="string"?e:JSON.stringify(e,null,2),s=new Blob([a],{type:"application/json"}),r=URL.createObjectURL(s),o=document.createElement("a");o.href=r,o.download=t,o.style.display="none",document.body.appendChild(o),o.click(),o.remove(),setTimeout(()=>URL.revokeObjectURL(r),3e5)}function ks(t){return new Promise((e,a)=>{if(typeof FileReader=="function"){const s=new FileReader;s.onload=()=>e(String(s.result||"")),s.onerror=()=>a(s.error||new Error("FileReader 读取失败")),s.readAsDataURL(t);return}t.arrayBuffer().then(s=>{const r=new Uint8Array(s);let o="";for(let c=0;c<r.length;c++)o+=String.fromCharCode(r[c]);const i=typeof btoa=="function"?btoa(o):globalThis.Buffer?.from(s).toString("base64")||"";e(`data:${t.type||"image/png"};base64,${i}`)}).catch(a)})}function As(t){const e=String(t||"").trim().match(/^data:([^;,]+)?(;base64)?,(.*)$/s);if(!e)return null;const a=e[1]||"image/png",s=!!e[2],r=e[3]||"";try{if(s){const o=typeof atob=="function"?atob(r):globalThis.Buffer?.from(r,"base64").toString("binary")||"",i=new Uint8Array(o.length);for(let c=0;c<o.length;c++)i[c]=o.charCodeAt(c);return new Blob([i],{type:a})}return new Blob([decodeURIComponent(r)],{type:a})}catch{return null}}async function Cs(t){const e=/^https?:\/\//i.test(String(t.avatarUrl||""))?String(t.avatarUrl):"";if(String(t.avatarUrl||"").startsWith("data:image/")&&!mt(t.avatarUrl))return{avatarDataUri:t.avatarUrl,externalAvatarUrl:e};const a=[`/User Avatars/${encodeURIComponent(t.avatarId)}`,t.avatarUrl].filter(Boolean);for(const s of a)try{const r=await fetch(s);if(!r.ok)continue;const o=await r.blob();if(!o||o.size<=68)continue;const i=await ks(o);if(i&&!mt(i))return{avatarDataUri:i,externalAvatarUrl:e}}catch{}return{avatarDataUri:"",externalAvatarUrl:e}}function Es(t,e){if(document.querySelector("dialog.st-pw-share-options[open]"))return Promise.resolve(null);ve();const a=document.createElement("dialog");return a.className="st-pw-share-options",a.setAttribute("aria-labelledby","st-pw-share-options-title"),a.innerHTML=`
    <form method="dialog">
      <h3 id="st-pw-share-options-title">导出人设分享包</h3>
      <p>人设和头像会照常导出。还想一起带走什么？</p>
      ${t?`<label><input type="checkbox" name="worldbooks"><span>关联世界书 <small>${t} 本</small></span></label>`:""}
      ${e?`<label><input type="checkbox" name="rotation"><span>头像轮换池 <small>${e} 张图片及轮换设置 · 文件会变大</small></span></label>`:""}
      <footer>
        <button type="button" class="menu_button st-pw-mini-btn" autofocus>取消</button>
        <button type="submit" class="menu_button st-pw-mini-btn st-pw-primary-btn" value="export">导出</button>
      </footer>
    </form>`,document.body.append(a),new Promise(s=>{a.querySelector('button[type="button"]').addEventListener("click",()=>a.close()),a.addEventListener("close",()=>{const r=a.returnValue==="export"?{worldbooks:a.querySelector('input[name="worldbooks"]')?.checked===!0,rotation:a.querySelector('input[name="rotation"]')?.checked===!0}:null;a.remove(),s(r)},{once:!0});try{a.showModal()}catch{a.remove(),globalThis.toastr?.error?.("当前浏览器无法打开导出选项"),s(null)}})}async function Je(t){const e=(Array.isArray(t)?t:[t]).map(y=>String(y||"").trim()).filter(Boolean);if(e.length===0)return globalThis.toastr?.warning?.("请先选择要导出的 User 人设"),!1;const a=at(),s=new Map(a.map(y=>[y.avatarId,y])),r=e.map(y=>s.get(y)).filter(Boolean);if(r.length===0)return globalThis.toastr?.warning?.("未找到要导出的 User 人设"),!1;const o=new Set;for(const y of r){y.lorebook&&o.add(y.lorebook);for(const k of y.meta?.extraWorldbooks||[])k?.name&&o.add(k.name);for(const k of y.meta?.presets||[])k?.lorebook&&o.add(k.lorebook)}const i=new Map(r.map(y=>[y.avatarId,Za({kind:"persona",id:y.avatarId})])),c=new Set([...i.values()].flatMap(y=>y.images.map(k=>k.path))).size,d=c?await Es(o.size,c):{rotation:!1,worldbooks:o.size>0&&await St("附带打包关联世界书？",`所选人设关联了 ${o.size} 本世界书。点「确定」一并打包；点「取消」只导出人设和头像。`)};if(!d)return!1;const m=d.rotation?rs():null,p=J().powerUserSettings||globalThis.power_user||{},b=[];for(const y of r){let k=y.description||"";if(y.isActive){const l=document.querySelector("#persona_description");l&&typeof l.value=="string"&&(k=l.value)}const v=p.persona_descriptions?.[y.avatarId]||{},{avatarDataUri:w,externalAvatarUrl:_}=await Cs(y);let E;if(m)try{E=await m.add(i.get(y.avatarId))}catch(l){return globalThis.toastr?.error?.(`没有导出分享包：${l.message}。也可以取消勾选头像轮换池再导出。`),!1}b.push({name:y.name,...E?{avatarRotation:E}:{},originalAvatarId:y.avatarId,avatarDataUri:w,externalAvatarUrl:_,description:k,lorebook:y.lorebook||"",position:v.position??0,depth:v.depth??2,role:v.role??0,title:v.title??y.title??"",profile:{favorite:!!y.meta?.favorite,group:nt(y.meta)[0]||"",groups:[...nt(y.meta)],tags:[...y.meta?.tags||[]],note:y.meta?.note||"",extraWorldbooks:structuredClone(y.meta?.extraWorldbooks||[]),traits:structuredClone(y.meta?.traits||[]),presets:structuredClone(y.meta?.presets||[]),activePresetId:y.meta?.activePresetId||""}})}const f={};if(d.worldbooks)for(const y of o)try{const k=await ue(y);k&&typeof k=="object"&&(f[y]=k)}catch(k){console.warn(`[${tt}] 导出分享包读取世界书「${y}」跳过:`,k)}const $={format:"st-persona-wardrobe-share-pack",version:1,exportedAt:new Date().toISOString(),personas:b,bundledWorldbooks:f,...m?.assets.length?{rotationImages:m.assets}:{}},g=new Date().toISOString().slice(0,10);let C=`persona-share-pack-${b.length}items-${g}.json`;return b.length===1&&(C=`persona-share-${String(b[0].name||"user").replace(/[\\/:*?"<>|]/g,"_").trim().slice(0,32)||"user"}.json`),Ss(C,$),globalThis.toastr?.success?.(`已导出 ${b.length} 个人设分享包${Object.keys(f).length?`（含 ${Object.keys(f).length} 本世界书）`:""}${m?.assets.length?`（含 ${m.assets.length} 张轮换图片）`:""}`),!0}async function xa(t){if(!t||typeof t!="object")throw new Error("无效的 JSON 文件内容");if(!Array.isArray(t.personas)&&t.profiles&&typeof t.profiles=="object"){const p=Z();return Array.isArray(t.groups)&&(p.groups=[...new Set([...p.groups,...t.groups])]),Object.assign(p.profiles,t.profiles),W(),D(),H(),globalThis.toastr?.success?.("检测到整库配置备份，已合并恢复分组与配置"),[]}if(!Array.isArray(t.personas)||t.personas.length===0)throw new Error("分享包中未找到有效的人设数据 (personas)");await yt();const e=J(),a=e.powerUserSettings||globalThis.power_user,s=Z();let r=0;if(t.bundledWorldbooks&&typeof t.bundledWorldbooks=="object"){const p=new Set(He());for(const[b,f]of Object.entries(t.bundledWorldbooks)){const $=String(b||"").trim();if(!(!$||!f||typeof f!="object")&&!p.has($))try{await qt($,f),p.add($),r++}catch(g){console.warn(`[${tt}] 导入附带世界书「${$}」跳过:`,g)}}}const o=os(t.rotationImages,es);let i=0;const c=[],d=Date.now();for(let p=0;p<t.personas.length;p++){const b=t.personas[p];if(!b||typeof b!="object")continue;const f=String(b.name||`导入人设_${p+1}`).trim()||`导入人设_${p+1}`,$=f.replace(/[^a-zA-Z0-9]/g,"").slice(0,18)||"persona",g=`${d+p}-${$}.png`;let C=b.avatarDataUri?As(b.avatarDataUri):null,y=!!(C&&C.size>68);if(!C)try{const P=await fetch("/img/ai4.png");P.ok&&(C=await P.blob())}catch{}if(C)try{const P=new File([C],"avatar.png",{type:C.type||"image/png"}),O=new FormData;O.append("avatar",P),O.append("overwrite_name",g);const U=typeof e.getRequestHeaders=="function"?{...e.getRequestHeaders({omitContentType:!0})}:{};delete U["Content-Type"],delete U["content-type"],await fetch("/api/avatars/upload",{method:"POST",headers:U,cache:"no-cache",body:O})}catch(P){console.warn(`[${tt}] 导入人设头像上传告警 (${f}):`,P)}const k=String(b.description??""),v=String(b.lorebook??""),w=Number.isFinite(Number(b.position))?Number(b.position):0,_=Number.isFinite(Number(b.depth))?Number(b.depth):2,E=Number.isFinite(Number(b.role))?Number(b.role):0,l=String(b.title??"");if(typeof n.hostPersonasModule?.initPersona=="function")try{await n.hostPersonasModule.initPersona(g,f,k,l,{position:w,depth:_,role:E,lorebook:v})}catch{}a&&(a.personas||(a.personas={}),a.persona_descriptions||(a.persona_descriptions={}),a.personas[g]=f,a.persona_descriptions[g]={description:k,position:w,depth:_,role:E,lorebook:v,title:l,connections:[]});const u=b.profile&&typeof b.profile=="object"?b.profile:{},h=nt(u);for(const P of h)s.groups.includes(P)||s.groups.push(P),n.collapsedSections.delete(`group:${P}`);!y&&/^https?:\/\//i.test(String(b.externalAvatarUrl||""))&&(s.avatarUrlCache[g]=String(b.externalAvatarUrl)),s.profiles[g]={favorite:!!u.favorite,group:h[0]||"",groups:[...h],tags:Array.isArray(u.tags)?u.tags.map(P=>String(P).trim()).filter(Boolean):[],boundCharacters:[],note:String(u.note||""),extraWorldbooks:Array.isArray(u.extraWorldbooks)?structuredClone(u.extraWorldbooks):[],traits:Array.isArray(u.traits)?structuredClone(u.traits):[],presets:Array.isArray(u.presets)?structuredClone(u.presets):[],activePresetId:String(u.activePresetId||""),lastUsedAt:Date.now(),usageStats:{chats:{},extraLiveMs:0}};const{rotation:A,skipped:L}=await o(b.avatarRotation);A&&Xa({kind:"persona",id:g},A),i+=L,n.diskAvatarSet instanceof Set&&n.diskAvatarSet.add(g),c.push(g)}$t(),D(),await ft();const m=c[c.length-1]||"";if(m){try{await n.hostPersonasModule?.getUserAvatars?.(!0,dt()||m)}catch{}n.selectedAvatarId=m}return W(),H(),globalThis.toastr?.success?.(`成功导入 ${c.length} 个人设${r?`（自动补齐 ${r} 本世界书）`:""}`),i&&globalThis.toastr?.warning?.(`有 ${i} 张轮换图片无法恢复；人设和其他可用图片已导入。`),c}function Ls(){let t=document.querySelector("#st_pw_share_pack_file_input");t||(t=document.createElement("input"),t.type="file",t.id="st_pw_share_pack_file_input",t.accept=".json,application/json",t.style.display="none",t.addEventListener("click",e=>e.stopPropagation()),t.addEventListener("change",async e=>{const a=e.target.files?.[0];if(a)try{const s=await a.text(),r=JSON.parse(s);await xa(r)}catch(s){globalThis.toastr?.error?.(`导入分享包失败：${s.message}`)}finally{t.value=""}}),document.body.appendChild(t)),t.click()}async function Ce(t,{fromWardrobeModal:e=!1,uid:a=null}={}){const s=String(t||"").trim();if(!s)return globalThis.toastr?.warning?.("当前未绑定世界书"),!1;await yt();const r=a!=null&&String(a).trim()!=="";let o=!1,i=!1;if(r&&typeof globalThis.__TAURITAVERN__?.api?.worldInfo?.openEntry=="function")try{const c=Number.isFinite(Number(a))?Number(a):String(a).trim();(await globalThis.__TAURITAVERN__.api.worldInfo.openEntry({world:s,uid:c}))?.opened&&(o=!0,i=!0)}catch(c){console.warn(`[${tt}] TauriTavern worldInfo.openEntry 降级:`,c)}if(!o&&typeof n.hostWorldInfoModule?.openWorldInfoEditor=="function")try{await n.hostWorldInfoModule.openWorldInfoEditor(s),o=!0}catch{}if(!o){const c=document.querySelector("#WorldInfo")||document.querySelector("#world_info");c&&!Ta(c)&&(document.querySelector("#WIDrawerIcon")||document.querySelector("#WI_button .drawer-toggle")||document.querySelector("#WI_button"))?.click();try{const m=J();typeof m.reloadWorldInfoEditor=="function"&&m.reloadWorldInfoEditor(s,!0)}catch{}const d=document.querySelector("#world_editor_select");if(d){let m=null;for(const p of d.options){const b=(p.textContent||"").trim(),f=(p.value||"").trim();if(b===s||f===s){m=p.value;break}}m!==null&&(d.value=m,globalThis.jQuery?globalThis.jQuery(d).trigger("change"):d.dispatchEvent(new Event("change",{bubbles:!0})),o=!0)}}if(!o)return globalThis.toastr?.warning?.(`未找到世界书「${s}」`),!1;if(r&&!i){const c=String(a).trim();setTimeout(()=>{try{const d=CSS.escape?CSS.escape(c):c.replaceAll('"','\\"'),m=document.querySelector(`#world_popup_entries_list .world_entry[uid="${d}"], #world_popup_entries_list [uid="${d}"]`);m instanceof HTMLElement&&(m.scrollIntoView({behavior:"smooth",block:"center"}),m.style.outline="2px solid rgba(255, 215, 110, 0.75)",setTimeout(()=>{m.style.outline=""},1800))}catch{}},220)}if(e){const c=document.querySelector("#stm_pw_wardrobe_modal");c&&!c.classList.contains("st-pw-hidden")?(c.classList.add("st-pw-hidden"),Ze(s,{returnTo:"modal"})):Ze(s,{returnTo:"native"})}else Ze(s,{returnTo:"native"});return!0}function Ta(t){if(!t)return!1;const e=window.getComputedStyle(t);return e.display!=="none"&&e.visibility!=="hidden"&&t.offsetHeight>0}function Bt(t){!t||t.dataset.backdropBound==="1"||(t.dataset.backdropBound="1",t.addEventListener("click",e=>{e.target===t&&!t.classList.contains("stm-embedded-wardrobe")&&t.classList.add("st-pw-hidden")}),t.addEventListener("mousedown",e=>{e.stopPropagation()}),t.addEventListener("touchstart",e=>{e.stopPropagation()},{passive:!0}))}function qa(){const t=["#st_pw_group_member_modal","#st_pw_chat_picker_modal","#st_pw_preview_modal","#st_pw_wb_inspector_modal","#stm_pw_wardrobe_modal"];for(const e of t){const a=document.querySelector(e);if(!(a&&e==="#stm_pw_wardrobe_modal"&&a.classList.contains("stm-embedded-wardrobe"))&&a&&!a.classList.contains("st-pw-hidden"))return a.classList.add("st-pw-hidden"),!0}return!1}function Zt({fromWandClick:t=!1}={}){if(Xt(),!t){const s=document.querySelector("#extensionsMenu"),r=document.querySelector("#extensionsMenuButton");s&&window.getComputedStyle(s).display!=="none"&&(r?r.click():s.style.display="none")}(!n.diskAvatarFetched||!n.diskAvatarSet||n.diskAvatarSet.size===0)&&ft().then(()=>{W(),H()});const e=document.querySelector("#PersonaManagement"),a=document.querySelector("#persona-management-button > .drawer-toggle")||document.querySelector("#persona-management-button .drawer-icon");return e&&a?(e.classList.contains("openDrawer")||a.click(),It(),!0):(Ee(),!1)}function Ze(t,{returnTo:e="native"}={}){Xt();const a=document.createElement("div");a.id="st_pw_return_pill",a.className="menu_button st-pw-return-pill",a.innerHTML=`
    <span class="st-pw-return-pill-main" title="返回 User 人设栏目">
      <i class="fa-solid fa-arrow-left"></i>
      <span>返回人设管理 (${q(t)})</span>
    </span>
    <span class="st-pw-return-pill-close" title="关闭此悬浮按钮">
      <i class="fa-solid fa-xmark"></i>
    </span>
  `,a.querySelector(".st-pw-return-pill-main")?.addEventListener("click",s=>{s.stopPropagation(),Xt(),e==="modal"?Ee():Zt()}),a.querySelector(".st-pw-return-pill-close")?.addEventListener("click",s=>{s.stopPropagation(),Xt()}),document.body.appendChild(a),n.minimizedReturnPill=a}function Xt(){n.minimizedReturnPill&&(n.minimizedReturnPill.remove(),n.minimizedReturnPill=null),document.querySelector("#st_pw_return_pill")?.remove()}async function ue(t){const e=String(t||"").trim();if(!e)throw new Error("世界书名称为空");const a=J();if(typeof a.loadWorldInfo=="function"){const i=await a.loadWorldInfo(e);if(i&&typeof i=="object")return(!i.entries||typeof i.entries!="object")&&(i.entries={}),n.worldbookCache.set(e,{fetchedAt:Date.now(),data:i}),i}const s=typeof a.getRequestHeaders=="function"?a.getRequestHeaders():{"Content-Type":"application/json"},r=await fetch("/api/worldinfo/get",{method:"POST",headers:s,body:JSON.stringify({name:e})});if(!r.ok)throw new Error(`读取世界书「${e}」失败 (HTTP ${r.status})`);const o=await r.json();if(!o||typeof o!="object")throw new Error(`世界书「${e}」返回格式无效`);return(!o.entries||typeof o.entries!="object")&&(o.entries={}),n.worldbookCache.set(e,{fetchedAt:Date.now(),data:o}),o}async function qt(t,e){const a=String(t||"").trim();if(!a||!e)throw new Error("世界书名称或数据为空");const s=J();if(typeof s.saveWorldInfo=="function")return await s.saveWorldInfo(a,e,!0),n.worldbookCache.set(a,{fetchedAt:Date.now(),data:e}),s.reloadWorldInfoEditor?.(a,!1),!0;const r=typeof s.getRequestHeaders=="function"?s.getRequestHeaders():{"Content-Type":"application/json"},o=await fetch("/api/worldinfo/edit",{method:"POST",headers:r,body:JSON.stringify({name:a,data:e})});if(!o.ok)throw new Error(`保存世界书「${a}」失败 (HTTP ${o.status})`);n.worldbookCache.set(a,{fetchedAt:Date.now(),data:e});const i=document.querySelector("#world_editor_select");if(i){const c=i.options?.[i.selectedIndex];c&&(c.textContent.trim()===a||c.value===a)&&globalThis.jQuery?.(i).trigger("change")}return!0}async function Is(t){const e=String(t||"").trim();if(!e){globalThis.toastr?.warning?.("请先选择一本世界书");return}let a=document.querySelector("#st_pw_wb_inspector_modal");a||(a=document.createElement("div"),a.id="st_pw_wb_inspector_modal",a.className="st-pw-modal-backdrop",document.body.appendChild(a)),Bt(a),a.classList.remove("st-pw-hidden"),a.innerHTML=`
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
  `,a.querySelector(".st-pw-close-wb-modal")?.addEventListener("click",()=>{a.classList.add("st-pw-hidden")});try{const s=await ue(e);xs(a,e,s)}catch(s){const r=a.querySelector(".st-pw-wb-body");r&&(r.innerHTML=`
        <div class="st-pw-error-box">
          <p>读取失败：${q(s.message)}</p>
          <button type="button" class="menu_button st-pw-fallback-jump-btn">
            在酒馆世界书编辑器中打开
          </button>
        </div>
      `,r.querySelector(".st-pw-fallback-jump-btn")?.addEventListener("click",()=>{a.classList.add("st-pw-hidden"),Ce(e,{fromWardrobeModal:!0})}))}}function xs(t,e,a){let s="",r="all",o=null;function i(){const d=a.entries||{};return Object.entries(d).map(([m,p])=>({_key:m,uid:p.uid??Number(m),comment:String(p.comment??""),keyList:Array.isArray(p.key)?p.key:[],content:String(p.content??""),constant:!!p.constant,disable:!!p.disable,order:Number(p.order??100),depth:Number(p.depth??4),raw:p})).sort((m,p)=>p.order-m.order||Number(m.uid)-Number(p.uid))}function c(){const d=i(),m=d.filter(v=>!v.disable).length,p=d.filter(v=>!v.disable&&v.constant).length,b=m-p,f=d.length-m,$=s.trim().toLowerCase(),g=d.filter(v=>r==="enabled"&&v.disable||r==="constant"&&(v.disable||!v.constant)||r==="keyword"&&(v.disable||v.constant)||r==="disabled"&&!v.disable?!1:$?v.comment.toLowerCase().includes($)||v.keyList.join(", ").toLowerCase().includes($)||v.content.toLowerCase().includes($):!0);t.innerHTML=`
      <div class="st-pw-wb-dialog" role="dialog" aria-modal="true">
        <div class="st-pw-modal-header">
          <div class="st-pw-header-left">
            <span class="st-pw-modal-title">${q(e)}</span>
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
          <input type="search" class="text_pole st-pw-wb-search-input" placeholder="搜索标题、关键词或内容…" value="${S(s)}" />
          <div class="st-pw-wb-filter-tabs">
            <button type="button" class="st-pw-filter-pill ${r==="all"?"active":""}" data-filter="all">全部 (${d.length})</button>
            <button type="button" class="st-pw-filter-pill ${r==="constant"?"active":""}" data-filter="constant">常驻 (${p})</button>
            <button type="button" class="st-pw-filter-pill ${r==="keyword"?"active":""}" data-filter="keyword">关键词 (${b})</button>
            <button type="button" class="st-pw-filter-pill ${r==="disabled"?"active":""}" data-filter="disabled">停用 (${f})</button>
          </div>
          <div class="st-pw-wb-bulk-btns">
            <button type="button" class="menu_button st-pw-mini-btn st-pw-wb-enable-all">全开</button>
            <button type="button" class="menu_button st-pw-mini-btn st-pw-wb-disable-all">全关</button>
          </div>
        </div>

        <div class="st-pw-wb-list">
          ${g.length===0?'<div class="st-pw-empty-state">无匹配条目</div>':g.map(v=>{const w=o===String(v._key),_=v.constant?"is-constant":"is-keyword",E=v.constant?"常驻":"关键词",l=v.constant?"":v.keyList.length?v.keyList.join(", "):"未设关键词";return`
                      <div class="st-pw-wb-row ${v.disable?"is-disabled":""} ${w?"is-expanded":""}" data-entry-key="${S(v._key)}">
                        <div class="st-pw-wb-row-bar">
                          <input type="checkbox" class="st-pw-wb-toggle-enable" data-entry-key="${S(v._key)}" ${v.disable?"":"checked"} title="启用/停用" />
                          <button type="button" class="st-pw-mode-tag ${_} st-pw-wb-toggle-constant" data-entry-key="${S(v._key)}" title="点击切换常驻 / 关键词触发">
                            <span class="st-pw-dot"></span>${E}
                          </button>
                          <div class="st-pw-wb-row-title st-pw-wb-expand-trigger" data-entry-key="${S(v._key)}">
                            <span class="st-pw-entry-name">${q(v.comment||`(未命名 #${v.uid})`)}</span>
                            ${l?`<span class="st-pw-entry-keys">${q(l)}</span>`:""}
                          </div>
                          <span class="st-pw-entry-order" title="插入顺序 (Order)">#${v.order}</span>
                          <button type="button" class="st-pw-icon-btn st-pw-wb-jump-entry-btn" data-entry-uid="${S(v.uid??v._key)}" title="在酒馆世界书编辑器中定位此条目">
                            <i class="fa-solid fa-arrow-up-right-from-square"></i>
                          </button>
                          <button type="button" class="st-pw-icon-btn st-pw-wb-expand-trigger" data-entry-key="${S(v._key)}" title="展开/收起编辑">
                            <i class="fa-solid fa-chevron-${w?"up":"down"}"></i>
                          </button>
                        </div>
                        ${w?`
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
    `,t.querySelector(".st-pw-close-wb-modal")?.addEventListener("click",()=>{t.classList.add("st-pw-hidden")}),t.querySelector(".st-pw-wb-jump-host-btn")?.addEventListener("click",()=>{t.classList.add("st-pw-hidden"),Ce(e,{fromWardrobeModal:!0})});const C=t.querySelector(".st-pw-wb-search-input");let y=!1;const k=v=>{const w=v.selectionStart;c();const _=t.querySelector(".st-pw-wb-search-input");_&&(_.focus({preventScroll:!0}),typeof w=="number"&&_.setSelectionRange(w,w))};C?.addEventListener("compositionstart",()=>{y=!0}),C?.addEventListener("compositionend",v=>{y=!1,s=v.target.value,k(v.target)}),C?.addEventListener("input",v=>{s=v.target.value,!(y||v.isComposing)&&k(v.target)}),t.querySelectorAll(".st-pw-filter-pill").forEach(v=>{v.addEventListener("click",()=>{r=v.getAttribute("data-filter")||"all",c()})}),t.querySelector(".st-pw-wb-add-entry-btn")?.addEventListener("click",async()=>{const v=Object.keys(a.entries||{}).map(Number).filter(Number.isFinite),w=v.length?Math.max(...v)+1:0,_=String(w);a.entries[_]={uid:w,key:[],keysecondary:[],comment:`新条目 #${w+1}`,content:"",constant:!0,vectorized:!1,selective:!0,selectiveLogic:0,addMemo:!0,order:100,position:0,disable:!1,excludeRecursion:!1,preventRecursion:!1,delayUntilRecursion:!1,probability:100,useProbability:!0,depth:4,group:"",groupOverride:!1,groupWeight:100,scanDepth:null,caseSensitive:null,matchWholeWords:null,useGroupScoring:null,automationId:"",role:null,sticky:0,cooldown:0,delay:0},o=_,r="all",await qt(e,a),c()}),t.querySelector(".st-pw-wb-enable-all")?.addEventListener("click",async()=>{for(const v of g)a.entries?.[v._key]&&(a.entries[v._key].disable=!1);await qt(e,a),c()}),t.querySelector(".st-pw-wb-disable-all")?.addEventListener("click",async()=>{for(const v of g)a.entries?.[v._key]&&(a.entries[v._key].disable=!0);await qt(e,a),c()}),t.querySelectorAll(".st-pw-wb-toggle-enable").forEach(v=>{v.addEventListener("change",async w=>{const _=w.target.getAttribute("data-entry-key");_&&a.entries?.[_]&&(a.entries[_].disable=!w.target.checked,await qt(e,a),c())})}),t.querySelectorAll(".st-pw-wb-toggle-constant").forEach(v=>{v.addEventListener("click",async w=>{w.stopPropagation();const _=v.getAttribute("data-entry-key");_&&a.entries?.[_]&&(a.entries[_].constant=!a.entries[_].constant,await qt(e,a),c())})}),t.querySelectorAll(".st-pw-wb-jump-entry-btn").forEach(v=>{v.addEventListener("click",async w=>{w.stopPropagation();const _=v.getAttribute("data-entry-uid");t.classList.add("st-pw-hidden"),await Ce(e,{fromWardrobeModal:!0,uid:_})})}),t.querySelectorAll(".st-pw-wb-expand-trigger").forEach(v=>{v.addEventListener("click",()=>{const w=v.getAttribute("data-entry-key");o=o===w?null:w,c()})}),t.querySelectorAll(".st-pw-save-entry-btn").forEach(v=>{v.addEventListener("click",async()=>{const w=v.getAttribute("data-entry-key"),_=v.closest(".st-pw-wb-row");if(!w||!_||!a.entries?.[w])return;const E=_.querySelector(".st-pw-edit-comment")?.value??"",l=_.querySelector(".st-pw-edit-keys")?.value??"",u=Number(_.querySelector(".st-pw-edit-order")?.value??100),h=_.querySelector(".st-pw-edit-content")?.value??"";a.entries[w].comment=E.trim(),a.entries[w].key=l.split(/[,，]/).map(A=>A.trim()).filter(Boolean),Number.isFinite(u)&&(a.entries[w].order=u),a.entries[w].content=h,await qt(e,a),globalThis.toastr?.success?.("已保存"),o=null,c()})}),t.querySelectorAll(".st-pw-delete-entry-btn").forEach(v=>{v.addEventListener("click",async()=>{const w=v.getAttribute("data-entry-key");if(!w||!a.entries?.[w])return;const _=a.entries[w].comment||`#${w}`;await St("删除世界书条目",`确定删除条目「${_}」吗？`)&&(delete a.entries[w],o=null,await qt(e,a),c())})})}c()}async function Pa(t=[]){const e=Z();if(!e.enabled)return{blocks:[],summary:[]};const a=dt();if(!a)return{blocks:[],summary:[]};const s=ot(a),r=Math.max(1,Number(e.scanDepth)||5),o=t.filter(d=>d&&typeof d=="object"&&!d.is_system).slice(-r).map(d=>String(d?.mes??"")).join(`
`).toLowerCase(),i=[],c=[];for(const d of s.traits)if(!(!d||!d.enabled||!String(d.content||"").trim()))if(d.triggerMode==="keyword"){const m=String(d.keywords||"").split(/[,，]/).map(p=>p.trim().toLowerCase()).filter(Boolean).find(p=>o.includes(p));if(!m)continue;i.push(`[${d.title||"设定"}]
${d.content.trim()}`),c.push({type:"trait",title:d.title||"未命名设定",reason:`关键词: ${m}`})}else i.push(`[${d.title||"设定"}]
${d.content.trim()}`),c.push({type:"trait",title:d.title||"未命名设定",reason:"常驻"});for(const d of s.extraWorldbooks)if(!(!d||!d.enabled||!d.name))try{let m=n.worldbookCache.get(d.name)?.data;m||(m=await ue(d.name));const p=Object.values(m?.entries||{});for(const b of p)if(!(!b||b.disable||!String(b.content||"").trim()))if(b.constant)i.push(b.content.trim()),c.push({type:"worldbook",book:d.name,title:b.comment||`#${b.uid}`,reason:"常驻"});else{const f=(Array.isArray(b.key)?b.key:[]).map($=>String($||"").trim().toLowerCase()).filter(Boolean).find($=>o.includes($));f&&(i.push(b.content.trim()),c.push({type:"worldbook",book:d.name,title:b.comment||`#${b.uid}`,reason:`关键词: ${f}`}))}}catch(m){console.warn(`[${tt}] 读取附加世界书「${d.name}」跳过:`,m)}return n.lastPromptInjectedSummary=c,{blocks:i,summary:c}}globalThis.PersonaWardrobe_interceptGeneration=async function(t,e,a,s){if(s!=="quiet")try{const{blocks:r}=await Pa(Array.isArray(t)?t:[]);if(!r.length||!Array.isArray(t)||t.length===0)return;const o={is_user:!1,is_system:!1,name:"Persona Wardrobe",send_date:Date.now(),mes:r.join(`

`),extra:{isSmallSys:!0,source:tt}},i=Math.max(0,t.length-1);t.splice(i,0,o)}catch(r){console.error(`[${tt}] 生成拦截器执行异常:`,r)}};function Ee(t=null){Xt();const e=document.querySelector("#extensionsMenu"),a=document.querySelector("#extensionsMenuButton");e&&window.getComputedStyle(e).display!=="none"&&(a?a.click():e.style.display="none"),(!n.diskAvatarFetched||!n.diskAvatarSet||n.diskAvatarSet.size===0)&&ft().then(()=>{W(),Et({force:!0})});const s=at(),r=dt();t?n.selectedAvatarId=t:(!n.selectedAvatarId||!s.some(i=>i.avatarId===n.selectedAvatarId))&&(n.selectedAvatarId=r||s[0]?.avatarId||null);let o=document.querySelector("#stm_pw_wardrobe_modal");o||(o=document.createElement("div"),o.id="stm_pw_wardrobe_modal",o.className="st-pw-modal-backdrop",document.body.appendChild(o)),Bt(o),Dt(o),o.classList.remove("st-pw-hidden"),Et({force:!0})}function Ts(){return`<div class="st-pw-bulk-header">
    <span class="st-pw-multi-count" aria-live="polite">已选 <strong class="st-pw-multi-count-num">${n.multiSelectedIds.size}</strong> 项</span>
    <div class="st-pw-bulk-header-actions">
      <button type="button" class="st-pw-multi-select-visible" title="全选当前列表中的可见人设">全选</button>
      <button type="button" class="st-pw-multi-invert-visible" title="反选当前列表中的可见人设">反选</button>
      <button type="button" class="st-pw-multi-clear" ${n.multiSelectedIds.size?"":"disabled"}>清空</button>
      <button type="button" class="st-pw-multi-exit">完成</button>
    </div>
  </div><div class="st-pw-bulk-search">
    <input type="text" id="st_pw_search_input" class="text_pole st-pw-sidebar-search" aria-label="搜索要勾选的人设"
      placeholder="搜索要勾选的人设…" value="${S(n.searchQuery)}" autocomplete="off" />
  </div>`}function qs(t,e,a,s){const r=n.multiSelectedIds.size?"":"disabled",o=(f,$,g,C="")=>`<button type="button" class="${g}" ${C}><i class="fa-solid fa-${f}" aria-hidden="true"></i><span>${$}</span></button>`,i=(f,$,g,C)=>`<button type="button" data-pw-multi-kind="${f}"
    data-pw-multi-value="${S($)}" data-pw-needs-selection ${r}>
    ${C?`<i class="fa-solid fa-${C}" aria-hidden="true"></i>`:""}<span>${q(g)}</span></button>`,c=(f,$,g,C,y=!1)=>`<details class="st-pw-action-menu st-pw-quiet-menu st-pw-bulk-menu">
    <summary aria-label="${$}" ${y?"":`data-pw-bulk-gate aria-disabled="${!!r}"`}><i class="fa-solid fa-${f}" aria-hidden="true"></i><span>${$}</span></summary>
    <div class="st-pw-action-menu-items"><span class="st-pw-menu-section">${g}</span>${C}</div>
  </details>`,d=n.activeFilter.startsWith("group:")?n.activeFilter.slice(6):"",m=(t.groups||[]).map(f=>i("group","add:"+f,"加入分组："+f)).join("")+i("group","__new__","新建分组并加入","folder-plus")+(d?i("group","remove:"+d,"从当前分组移出"):"")+i("group","__ungroup__","清空所选的全部分组"),p=e.map(f=>i("character",f.name,f.name===a?"当前角色："+f.name:f.name)).join("")+i("character","__custom_char__","手动输入角色名")+i("character","__clear_all_chars__","清空所选的角色绑定"),b=`<details class="st-pw-choice st-pw-bulk-book">
    <summary><i class="fa-solid fa-book-open" aria-hidden="true"></i><span>批量设世界书</span><i class="fa-solid fa-chevron-right" aria-hidden="true"></i></summary>
    <div class="st-pw-choice-list">
      ${s.map(f=>i("book",f,"设为主书："+f)).join("")}
      ${i("book","__clear_book__","解绑主世界书")}
    </div>
  </details>`;return`<footer class="st-pw-bulk-footer" aria-label="批量操作">
    ${c("folder","分组","批量分组",m)}
    ${c("link","绑卡","批量绑定角色",p)}
    ${o("file-export","导出","st-pw-multi-export",r)}
    ${o("trash-can","删除","st-pw-multi-delete st-pw-danger",r)}
    ${c("ellipsis","更多","更多批量操作",b+o("star","批量收藏","st-pw-multi-fav-on",r)+o("star-half-stroke","批量取消收藏","st-pw-multi-fav-off",r),!0)}
  </footer>`}function Ma(t,e,a,s){if(!n.multiSelectMode)return"";const r=n.multiSelectedIds.size,o=r===0?"disabled":"";return`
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
          ${(t.groups||[]).map(i=>`<option value="add:${S(i)}">加入分组：${q(i)}</option>`).join("")}
          <option value="__new__">+ 新建分组并加入…</option>
          ${n.activeFilter.startsWith("group:")?`<option value="remove:${S(n.activeFilter.slice(6))}">— 从当前分组「${q(n.activeFilter.slice(6))}」移出 —</option>`:""}
          <option value="__ungroup__">— 清空所选的全部自定义分组 —</option>
        </select>

        <select class="text_pole st-pw-multi-select-ctrl st-pw-multi-char-select" ${o} title="将已勾选的 User 一次性绑定到角色卡或清空绑定">
          <option value="">批量角色绑定…</option>
          ${a?`<option value="${S(a)}">★ 绑到当前：${q(a)}</option>`:""}
          ${e.filter(i=>i.name!==a).map(i=>`<option value="${S(i.name)}">绑到角色：${q(i.name)}</option>`).join("")}
          <option value="__custom_char__">+ 手动输入角色名绑定…</option>
          <option value="__clear_all_chars__">— 清空所选的全部角色绑定 —</option>
        </select>

        <select class="text_pole st-pw-multi-select-ctrl st-pw-multi-book-select" ${o} title="为已勾选的 User 批量设置或解绑主世界书">
          <option value="">批量设世界书…</option>
          ${s.map(i=>`<option value="${S(i)}">设为主书：${q(i)}</option>`).join("")}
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
  `}function Ct(t,e,{currentGroupName:a=""}={}){const s=!!n.multiSelectMode,r=s&&n.multiSelectedIds.has(t.avatarId),o=!s&&e===t.avatarId,i=t.meta.extraWorldbooks.filter($=>$.enabled).length,c=t.meta.traits.filter($=>$.enabled).length,d=Array.isArray(t.meta.presets)?t.meta.presets.length:0,m=kt(t.avatarId),p=m.charCount>0||m.chatCount>0||m.durationMs>0,b=Rt(t.avatarId),f=n.whitePlaceholderIds.has(t.avatarId)&&!n.resolvedExternalAvatars.has(t.avatarId)&&!Z().avatarUrlCache?.[t.avatarId];return`
    <div class="st-pw-persona-item ${s?"is-multi-mode":""} ${r?"is-multi-checked":""} ${o?"is-selected":""} ${t.isActive?"is-active-user":""}" data-avatar-id="${S(t.avatarId)}">
      ${s?`<input type="checkbox" class="st-pw-multi-check" data-avatar-id="${S(t.avatarId)}" ${r?"checked":""} aria-label="勾选 ${S(t.name)}" />`:""}
      <img class="st-pw-item-avatar b-loaded loaded ${f?"st-pw-placeholder-pending":""}" src="${S(t.avatarUrl)}" data-real-src="${S(t.avatarUrl)}" data-no-lazy="1" data-loaded="true" data-avatar-id="${S(t.avatarId)}" data-fallback-src="${S(b)}" decoding="async" alt="" />
      <div class="st-pw-item-main">
        <div class="st-pw-item-title-line">
          <span class="st-pw-item-name" title="${S(t.name)}">${q(t.name)}</span>
          ${t.title?`<span class="st-pw-tiny-tag" title="人设称号/副标题：${S(t.title)}">${q(t.title)}</span>`:""}
          ${wa(t.meta,{excludeGroup:a,maxVisible:1})}
          ${t.isLukerCharacterOnly?'<span class="st-pw-tiny-tag" title="Luker 角色卡专属人设 (Character Only)">卡内专属</span>':""}
        </div>
        <div class="st-pw-item-sub-line">
          ${t.lorebook?`<span class="st-pw-item-book">${q(t.lorebook)}</span>`:'<span class="st-pw-muted">未绑书</span>'}
          ${i?`<span>+${i}书</span>`:""}
          ${c?`<span>· ${c}设定</span>`:""}
          ${d?`<span>· ${d}快照</span>`:""}
          ${(t.meta.boundCharacters?.length||0)===1?`<span title="绑定角色：${S(t.meta.boundCharacters[0])}">· 绑:${q(t.meta.boundCharacters[0])}</span>`:(t.meta.boundCharacters?.length||0)>=2?`<span title="${S(t.meta.boundCharacters.join(" / "))}">· 绑${t.meta.boundCharacters.length}卡</span>`:""}
          ${p?`<span class="st-pw-usage-badge" title="已聊 ${m.charCount} 个角色卡 · ${m.chatCount} 个聊天档 · 累计 ${Ue(m.durationMs)}">· ${m.charCount}角/${m.chatCount}档/${Ne(m.durationMs)}</span>`:""}
        </div>
      </div>
      <div class="st-pw-item-actions">
        <button type="button" class="st-pw-fav-btn ${t.meta.favorite?"is-fav":""}" data-avatar-id="${S(t.avatarId)}" title="收藏">
          <i class="fa-${t.meta.favorite?"solid":"regular"} fa-star"></i>
        </button>
        ${t.isActive?'<span class="st-pw-active-label">当前</span>':s?"":`<button type="button" class="menu_button st-pw-mini-btn st-pw-use-persona-btn" data-avatar-id="${S(t.avatarId)}">使用</button>`}
      </div>
    </div>
  `}function bt(t,e){return e?[t.name,t.avatarId,t.description,t.lorebook,...nt(t.meta),t.meta.note,...t.meta.tags||[],...t.meta.boundCharacters||[],...(t.meta.extraWorldbooks||[]).map(a=>a.name),...(t.meta.traits||[]).map(a=>`${a.title} ${a.keywords}`)].join(" ").toLowerCase().includes(e):!0}function Na(t,e,a,s,r=!1){const o=t.filter(g=>g.isLukerCharacterOnly).length,i=t.length-o,c=t.filter(g=>g.meta.favorite).length,d=t.filter(g=>{const C=kt(g.avatarId);return C.chatCount>0||C.durationMs>0}).length;if(r){const g=(C,y,k)=>`<button type="button" class="st-pw-filter-pill ${n.activeFilter===C?"active":""}"
      data-filter="${C}" aria-pressed="${n.activeFilter===C}"><span>${y}</span><small>${k}</small></button>`;return`<div class="st-pw-group-tabs st-pw-four-filters">
      ${g("all","全部",t.length)}
      ${g("global","全局",i)}
      ${g("dedicated","卡内专属",o)}
      ${g("chatted","已聊过",d)}
    </div>`}const m=[];n.lastExcludedOrphanCount>0&&m.push(`已过滤 ${n.lastExcludedOrphanCount} 条无头像残留`),n.lastMergedDuplicateCount>0&&m.push(`已合并 ${n.lastMergedDuplicateCount} 条跨卡同名重复`);const p=e.find(g=>g.isCurrentChar)||null,b=e.filter(g=>!g.isCurrentChar),f=b.length>=2,$=n.activeFilter.startsWith("char:")&&(!p||n.activeFilter!==p.id);return`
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
      ${p?`
            <button type="button" class="st-pw-filter-pill ${n.activeFilter===p.id?"active":""}" data-filter="${S(p.id)}" title="当前打开角色绑定的 User">
              <i class="fa-solid fa-user-tag"></i> ${q(p.name)} (${p.members.length})
            </button>
          `:""}
      ${f?`
            <select class="text_pole st-pw-char-filter-select ${$?"is-active-select":""}" title="按绑定角色筛选 User（避免大量连线角色撑满屏幕）">
              <option value="all">按角色筛选 (${e.length})…</option>
              ${e.map(g=>`<option value="${S(g.id)}" ${n.activeFilter===g.id?"selected":""}>${g.isCurrentChar?"★ ":""}${q(g.name)} (${g.members.length})</option>`).join("")}
            </select>
          `:b.map(g=>`
                  <button type="button" class="st-pw-filter-pill ${n.activeFilter===g.id?"active":""}" data-filter="${S(g.id)}" title="角色绑定的 User 自动分组">
                    <i class="fa-solid fa-user-tag"></i> ${q(g.name)} (${g.members.length})
                  </button>
                `).join("")}
      ${(()=>{const g=Gt(a),C=n.activeFilter.startsWith("group:")||n.activeFilter.startsWith("gparent:");return g.length<=3&&a.length<=4?g.map(y=>y.kind==="parent"?`
                  <button type="button" class="st-pw-filter-pill ${n.activeFilter===y.sectionId?"active":""}" data-filter="${S(y.sectionId)}" title="筛选大类「${S(y.parentName)}」及其全部子分组">
                    <i class="fa-solid fa-folder-open"></i> ${q(y.parentName)} (${y.uniqueCount})
                  </button>
                `:`
                  <button type="button" class="st-pw-filter-pill ${n.activeFilter===y.group.id?"active":""}" data-filter="${S(y.group.id)}">
                    ${q(y.group.name)} (${y.group.members.length})
                  </button>
                `).join(""):`
          <select class="text_pole st-pw-char-filter-select st-pw-group-filter-select ${C?"is-active-select":""}" title="按自定义大类或子分组筛选 User">
            <option value="all">按分组筛选 (${a.length})…</option>
            ${g.map(y=>{if(y.kind==="leaf")return`<option value="${S(y.group.id)}" ${n.activeFilter===y.group.id?"selected":""}>📁 ${q(y.group.name)} (${y.group.members.length})</option>`;const k=`<option value="${S(y.sectionId)}" ${n.activeFilter===y.sectionId?"selected":""}>📁 ${q(y.parentName)} · 全部 (${y.uniqueCount})</option>`,v=y.children.map(w=>`<option value="${S(w.group.id)}" ${n.activeFilter===w.group.id?"selected":""}>　├ 📂 ${q(w.childName)} (${w.group.members.length})</option>`).join("");return k+v}).join("")}
          </select>
        `})()}
      ${(e.length>0||a.length>0)&&s.length>0?`<button type="button" class="st-pw-filter-pill ${n.activeFilter==="ungrouped"?"active":""}" data-filter="ungrouped">未分组 (${s.length})</button>`:""}
    </div>
    ${m.length>0?`<div class="st-pw-dedup-notice">${q(m.join(" · "))}</div>`:""}
  `}function Ua(t,e,a,s,{searchable:r=!1,hideFieldLabel:o=!1}={}){const i=a.find(c=>c.id===e)||a[0];return`<div class="st-pw-choice-field">
    ${o?"":`<span class="st-pw-choice-label">${q(t)}</span>`}
    <details class="st-pw-choice">
      <summary aria-label="${S(t+"："+i.label)}">
        <span>${q(i.label)}</span><i class="fa-solid fa-chevron-down" aria-hidden="true"></i>
      </summary>
      <div class="st-pw-choice-list">
        ${r&&a.length>6?`<input class="st-pw-choice-search" type="search" aria-label="${S(t+"的选项")}" placeholder="搜索选项…" autocomplete="off">`:""}
        ${a.map(c=>`<button type="button" ${s}="${S(c.id)}"
          aria-pressed="${c===i}">${q(c.label)}</button>`).join("")}
      </div>
    </details>
  </div>`}function Ps(t,e,a,s){const r=n.activeFilter,o=!["all","global","dedicated","chatted"].includes(r),i=Gt(a),c=(p,b,f)=>`<button type="button" class="st-pw-filter-pill ${r===p?"active":""}"
    data-filter="${p}" aria-pressed="${r===p}">${b} (${f})</button>`,d=[{id:"all",label:`全部角色 (${e.length})`},...e.map(p=>({id:p.id,label:(p.isCurrentChar?"★ ":"")+p.name+" ("+p.members.length+")"}))],m=[{id:"all",label:`全部分组 (${a.length})`},...i.flatMap(p=>p.kind==="leaf"?[{id:p.group.id,label:p.group.name+" ("+p.uniqueCount+")"}]:[{id:p.sectionId,label:p.parentName+" · 全部 ("+p.uniqueCount+")"},...p.children.map(b=>({id:b.group.id,label:"　├ "+b.childName+" ("+b.group.members.length+")"}))])];return`<details class="st-pw-action-menu st-pw-quiet-menu st-pw-filter-menu ${o?"is-filtering":""}">
    <summary class="st-pw-quiet-icon st-pw-filter-trigger" aria-label="筛选"><i class="fa-solid fa-filter" aria-hidden="true"></i><span>筛选</span></summary>
    <div class="st-pw-action-menu-items st-pw-filter-card">
      <div class="st-pw-filter-heading"><strong>更多筛选</strong><button type="button" class="st-pw-filter-pill st-pw-filter-reset" data-filter="all">重置</button></div>
      <div class="st-pw-filter-field"><span>快捷标签</span><div class="st-pw-filter-chips">
        ${c("fav",'<i class="fa-solid fa-star" aria-hidden="true"></i> 收藏',t.filter(p=>p.meta.favorite).length)}
        ${c("ungrouped","未分组",s.length)}
      </div></div>
      ${Ua("按角色筛选",r,d,"data-pw-filter-choice",{searchable:!0})}
      ${Ua("按分组筛选",r,m,"data-pw-filter-choice",{searchable:!0})}
    </div>
  </details>`}function me(t,e,a=""){return`<details class="st-pw-action-menu st-pw-quiet-menu">
    <summary class="${a?"menu_button st-pw-mini-btn st-pw-primary-btn":"st-pw-quiet-icon"}" aria-label="${S(t)}" title="${S(t)}">${a||'<i class="fa-solid fa-ellipsis" aria-hidden="true"></i>'}</summary>
    <div class="st-pw-action-menu-items">${e}</div>
  </details>`}function Ms(t,e){const a=Gt(t),s=a.find(c=>c.kind==="parent"&&c.parentName===e),r=(c,d,m,p,b,f)=>`<button type="button" class="st-pw-quiet-icon ${f?"st-pw-move-parent-group-btn":"st-pw-move-group-btn"}"
      ${f?"data-parent-name":"data-group-name"}="${S(c)}" data-move-dir="${d}"
      aria-label="${S(m+" "+c)}" title="${m}" ${b?"":"disabled"}><i class="fa-solid fa-${p}" aria-hidden="true"></i></button>`,o=({name:c,label:d,count:m,index:p,total:b,isTop:f,group:$,children:g})=>{const C=$?.isSameNameGroup?"fa-solid fa-user-group":"fa-regular fa-folder";return`<div class="st-pw-folder-section st-pw-reorder-unit" data-pw-order-name="${S(c)}">
      <div class="st-pw-folder-header">
        <button type="button" class="st-pw-folder-title-wrap st-pw-drag-group"
          title="拖动以调整顺序，也可用方向键" aria-label="${S("拖动 "+d)}">
          <span class="st-pw-drag-dots" aria-hidden="true">⠿</span><i class="${C} st-pw-folder-icon" aria-hidden="true"></i>
          <span class="st-pw-folder-name">${q(d)}</span>
          <span class="st-pw-folder-count">${m}</span>
          ${$?.isSameNameGroup?'<span class="st-pw-tiny-tag st-pw-samename-tag">同名</span>':""}
          ${g?`<span class="st-pw-tiny-tag">${g}子组</span>`:""}
        </button>
        <div class="st-pw-folder-actions st-pw-sort-arrows">
          ${r(c,"top","置顶","angles-up",p>0,f)}
          ${r(c,"up","上移","arrow-up",p>0,f)}
          ${r(c,"down","下移","arrow-down",p<b-1,f)}
        </div>
      </div>
    </div>`},i=s?s.children.map((c,d)=>o({name:c.group.name,label:c.childName,count:c.group.members.length,index:d,total:s.children.length,group:c.group,isTop:!1})):a.map((c,d)=>o({name:c.key,label:c.key,count:c.uniqueCount,index:d,total:a.length,group:c.kind==="leaf"?c.group:c.directGroup,children:c.children?.length,isTop:!0}));return`<section class="st-pw-reorder-body" aria-label="调整分组顺序" data-pw-order-parent="${S(s?.parentName||"")}">
    <header class="st-pw-reorder-head"><strong>${s?q(s.parentName)+" · 子组顺序":"调整分组顺序"}</strong>
      <button type="button" class="menu_button st-pw-mini-btn st-pw-primary-btn st-pw-finish-reorder">完成</button>
    </header>
    <div class="st-pw-reorder-rows">${i.join("")||'<p class="st-pw-muted-hint">还没有可调整的分组。</p>'}</div>
  </section>`}function Ns(t){const e=t.querySelector(".st-pw-reorder-body"),a=e?.querySelector(".st-pw-reorder-rows");if(!a)return;const s=Array.from(a.children).filter(b=>b.hasAttribute("data-pw-order-name"));if(s.length<2)return;const r=e.dataset.pwOrderParent||"",o=(b,f,$)=>{const g=Z(),C=ye(g,!0),y=as(C,b.dataset.pwOrderName,f.dataset.pwOrderName,$,r);y.length===C.length&&y.some((k,v)=>k!==C[v])&&je(g,y)};let i=null,c=0;const d=()=>{if(!i)return;const b=a.getBoundingClientRect();if(i.x<b.left-20||i.x>b.right+20||i.y<b.top-24||i.y>b.bottom+24){i.target?.removeAttribute("data-pw-drop"),i.target=null;return}const f=s.filter(y=>y!==i.source),$=f.find(y=>y.getBoundingClientRect().bottom>=i.y)||f.at(-1);if(!$)return;const g=$.getBoundingClientRect(),C=i.y>(g.top+g.bottom)/2;$!==i.target&&i.target?.removeAttribute("data-pw-drop"),i.target=$,i.after=C,$.dataset.pwDrop=C?"after":"before"},m=()=>{if(!i||!a.isConnected||!i.moved){c=0;return}const b=a.getBoundingClientRect();if(i.x>=b.left-20&&i.x<=b.right+20&&i.y>=b.top-24&&i.y<=b.bottom+24){const f=Math.min(48,b.height/4);i.y<b.top+f?a.scrollTop-=8:i.y>b.bottom-f&&(a.scrollTop+=8),d()}c=requestAnimationFrame(m)},p=(b,f)=>{if(!i||b.pointerId!==i.id)return;f&&i.moved&&d();const $=i;i=null,cancelAnimationFrame(c),c=0,$.source.classList.remove("is-group-dragging"),$.target?.removeAttribute("data-pw-drop"),f&&$.moved&&$.target&&o($.source,$.target,$.after)};for(const[b,f]of s.entries()){const $=f.querySelector(".st-pw-drag-group");$.addEventListener("pointerdown",g=>{i||g.button!==0||!g.isPrimary||($.setPointerCapture(g.pointerId),i={id:g.pointerId,source:f,initial:g.clientY,x:g.clientX,y:g.clientY,moved:!1,target:null})}),$.addEventListener("pointermove",g=>{!i||g.pointerId!==i.id||(i.x=g.clientX,i.y=g.clientY,!i.moved&&Math.abs(i.y-i.initial)>=5&&(i.moved=!0,f.classList.add("is-group-dragging"),c=requestAnimationFrame(m)),i.moved&&d())}),$.addEventListener("pointerup",g=>p(g,!0)),$.addEventListener("pointercancel",g=>p(g,!1)),$.addEventListener("lostpointercapture",g=>p(g,!1)),$.addEventListener("keydown",g=>{const C=g.key==="ArrowUp"?s[b-1]:g.key==="ArrowDown"?s[b+1]:null;C&&(g.preventDefault(),g.stopPropagation(),o(f,C,g.key==="ArrowDown"),Array.from(t.querySelectorAll("[data-pw-order-name]")).find(y=>y.dataset.pwOrderName===f.dataset.pwOrderName)?.querySelector(".st-pw-drag-group")?.focus({preventScroll:!0}))})}}function ja(t,e,a=!1){const s=t.sortBy||"default",r=t.viewMode||"standard",o=[{id:"default",label:"默认排序"},{id:"recent",label:"最近使用"},{id:"duration",label:"聊天时长"},{id:"chats",label:"聊天档数"},{id:"fav",label:"收藏优先"},{id:"name",label:"名称 A-Z"}],i=`<details class="st-pw-action-menu st-pw-quiet-menu st-pw-inline-sort">
    <summary aria-label="人设排序">${q(o.find(c=>c.id===s)?.label||"默认排序")}<i class="fa-solid fa-chevron-down" aria-hidden="true"></i></summary>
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
  `}function Ra({mode:t="inline",compact:e=!1,customGroups:a=[],filterMenu:s="",searchId:r,charSelectId:o,hostChars:i,currentCharName:c,settings:d,sameNameBuckets:m=[]}){const p=t==="inline",b=p?"st-pw-inline-create-btn":"st-pw-modal-create-btn",f=p?"st-pw-inline-upload-btn":"st-pw-modal-upload-btn",$=p?"st-pw-inline-add-group-btn":"st-pw-add-group-btn";d.sortBy,d.viewMode;const g=Array.isArray(m)?m.length:0,C=`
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
      <input type="text" id="${S(r)}" class="text_pole st-pw-sidebar-search" placeholder="搜索人设、分组、世界书…" value="${S(n.searchQuery)}" autocomplete="off" />
      <button type="button" class="menu_button st-pw-mini-btn st-pw-toggle-multi-btn ${n.multiSelectMode?"is-active-mode":""}" title="开启多选模式，批量移入分组、绑卡、绑世界书、导出分享包或删除">
        ${n.multiSelectMode?`完成${n.multiSelectedIds.size>0?` (${n.multiSelectedIds.size})`:""}`:"多选"}
      </button>
      <details class="st-pw-action-menu">
        <summary class="menu_button st-pw-mini-btn st-pw-primary-btn" title="新建人设">+ 新建</summary>
        <div class="st-pw-action-menu-items">
          <button type="button" class="menu_button st-pw-mini-btn ${b}">空白人设</button>
          <button type="button" class="menu_button st-pw-mini-btn ${f}">用头像新建</button>
        </div>
      </details>
      <button type="button" class="menu_button st-pw-mini-btn st-pw-import-share-pack-btn" title="从分享包新建人设">
        <i class="fa-solid fa-file-import" aria-hidden="true"></i> 导入
      </button>
    </div>

    <div class="st-pw-list-tools">
      <div class="st-pw-list-tools-buttons">
      <button type="button" class="menu_button st-pw-mini-btn st-pw-scan-history-btn" ${n.isScanningHistory?"disabled":""} title="扫描全部历史聊天存档的使用时长与场次">
        <i class="fa-solid fa-${n.isScanningHistory?"spinner fa-spin":"chart-simple"}"></i> ${n.isScanningHistory?q(n.scanProgressText||"扫描中…"):"扫描统计"}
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
      <select id="${S(o)}" class="text_pole st-pw-flex-select" title="选一个角色卡，把多个人设绑到它下面自动归为一组">
        <option value="">+ 按角色绑一组人设…</option>
        ${c?`<option value="${S(c)}">当前角色：${q(c)}</option>`:""}
        ${i.filter(_=>_.name!==c).map(_=>`<option value="${S(_.name)}">${q(_.name)}</option>`).join("")}
      </select>
    </div>
    </div>

    ${ja(d,$)}
  `;if(!e)return C;const y=C.indexOf('<div class="st-pw-inline-left-top">'),k=document.createElement("template");k.innerHTML=C.slice(y);const v=_=>k.content.querySelector(_)?.outerHTML||"",w=_=>`<i class="fa-solid fa-${_}" aria-hidden="true"></i> `;return C.slice(0,y)+`<div class="st-pw-compact-search">
      ${w("magnifying-glass")}${v(".st-pw-sidebar-search")}
      ${me("新建菜单",v("."+b)+v("."+f),"+ 新建")}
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
          ${w("user-group")}<span>同名成组</span>${g?`<small>${g}</small>`:""}
        </button>
        <button type="button" class="st-pw-open-character-picker" ${i.length?"":"disabled"}>
          ${w("link")}<span>按角色绑一组人设</span>${w("chevron-right")}
        </button>
        <button type="button" class="st-pw-fold-all-btn">${w("arrows-up-down")}<span>全部收起</span></button>
        <button type="button" class="st-pw-open-reorder" ${a.length?"":"disabled"}>${w("sort")}<span>调整分组顺序</span></button>
        <span class="st-pw-menu-section">数据维护</span>
        <button type="button" class="st-pw-scan-history-btn st-pw-home-scan-btn" ${n.isScanningHistory?"disabled":""}>${w("chart-simple")}<span>扫描使用统计</span></button>
        <button type="button" class="st-pw-sync-cloud-avatars-btn">${w("rotate-right")}<span>刷新头像</span></button>
      `)}<span class="st-pw-scan-indicator" aria-hidden="true" hidden></span></div>
    </div>`}function Et({force:t=!1}={}){const e=document.querySelector("#stm_pw_wardrobe_modal");if(!e||e.classList.contains("st-pw-hidden")||!t&&document.activeElement&&e.contains(document.activeElement)&&(document.activeElement.tagName==="INPUT"||document.activeElement.tagName==="TEXTAREA"||document.activeElement.tagName==="SELECT")&&document.activeElement.type!=="checkbox")return;const a=Z(),s=at(),r=He(),o=Qt(),i=At()?.name||"",{characterGroups:c,customGroups:d,ungroupedMembers:m,sameNameBuckets:p}=Kt(s),b=s.find(I=>I.isActive)||null,f=s.find(I=>I.avatarId===n.selectedAvatarId)||b||s[0]||null;if(f&&n.selectedAvatarId!==f.avatarId&&(n.selectedAvatarId=f.avatarId),n.activeFilter.startsWith("char:")&&!c.some(I=>I.id===n.activeFilter)&&(n.activeFilter="all"),n.activeFilter.startsWith("group:")&&!d.some(I=>I.id===n.activeFilter)&&(n.activeFilter="all"),n.activeFilter.startsWith("gparent:")){const I=n.activeFilter.slice(8);d.some(R=>rt(R.name).parent===I)||(n.activeFilter="all")}const $=n.searchQuery.trim().toLowerCase(),g=b?b.meta:null,C=g?g.extraWorldbooks.filter(I=>I.enabled&&I.name):[],y=g?g.traits.filter(I=>I.enabled&&String(I.content||"").trim()):[],k=e.classList.contains("stm-embedded-wardrobe"),v=k&&n.multiSelectMode,w=k?n.inlineOptions:null,_=w?.detail,E=k&&!v&&(n.wardrobeDetailPage||!!_),l=k&&!v&&!_&&n.wardrobeReorderParent!==null;if(_){const{avatarId:I,name:R,title:G,avatarUrl:V}=f??{};_.select(f?{avatarId:I,name:R,title:G,avatarUrl:V}:null)}const u=k?ja(a,"st-pw-add-group-btn",!0):"",h=k?`<div class="st-pw-active-banner">
    <span class="st-pw-active-dot" aria-hidden="true"></span>
    ${b?`<button type="button" class="st-pw-active-persona-link" data-avatar-id="${S(b.avatarId)}"
      title="打开当前 User 详情">${q(b.name)}</button>`:"<strong>无</strong>"}
    <span class="st-pw-active-label">当前生效</span>
    <button type="button" class="st-pw-preview-active-prompt-btn" aria-label="生效预览">预览 <i class="fa-solid fa-chevron-right" aria-hidden="true"></i></button>
  </div>
  ${b?.lorebook||C.length||y.length?`<div class="st-pw-active-extras">
    ${b?.lorebook?`<span>世界书：${q(b.lorebook)}</span>
      <button type="button" class="st-pw-act-popup-book" data-book="${S(b.lorebook)}">条目</button>
      <button type="button" class="st-pw-act-jump-book" data-book="${S(b.lorebook)}">跳转</button>`:""}
    ${C.length||y.length?`<span>附加书 ${C.length} · 随身设定 ${y.length}</span>`:""}
  </div>`:""}`:"",A=`
    <div class="st-pw-wardrobe-dialog" role="dialog" aria-modal="true">
      ${k?"":`<div class="st-pw-modal-header">
        <div class="st-pw-header-left">
          ${k?"":'<span class="st-pw-modal-title">人设管理</span>'}
          <span class="st-pw-header-meta">当前生效：<strong>${q(b?b.name:"无")}</strong></span>
          ${b?.lorebook?`
                <span class="st-pw-header-divider">·</span>
                <span class="st-pw-header-meta">世界书：<strong>${q(b.lorebook)}</strong></span>
                <button type="button" class="menu_button st-pw-mini-btn st-pw-act-popup-book" data-book="${S(b.lorebook)}">条目</button>
                <button type="button" class="menu_button st-pw-mini-btn st-pw-act-jump-book" data-book="${S(b.lorebook)}">跳转</button>
              `:""}
          ${C.length||y.length?`<span class="st-pw-header-divider">·</span><span class="st-pw-header-meta">附加书 ${C.length} · 随身设定 ${y.length}</span>`:""}
        </div>
        <div class="st-pw-modal-header-actions">
          <button type="button" class="menu_button st-pw-mini-btn st-pw-preview-active-prompt-btn">生效预览</button>
          ${k?"":'<button type="button" class="menu_button st-pw-mini-btn st-pw-refresh-host-btn" title="同步列表"><i class="fa-solid fa-rotate"></i></button>'}
          <button type="button" class="menu_button st-pw-mini-btn st-pw-close-wardrobe-btn" title="关闭"><i class="fa-solid fa-xmark"></i> 关闭</button>
        </div>
      </div>`}

      <div class="st-pw-workbench ${v?"st-pw-bulk-mode":""} ${E?"st-pw-show-detail":"st-pw-show-list"}${_?" st-pw-external-detail":""}"${n.desktopSidebarWidth?` style="--st-pw-sidebar-w:${n.desktopSidebarWidth}px"`:""}>
        <aside class="st-pw-sidebar" tabindex="-1" aria-label="人设列表">
          ${v?Ts():`${k?'<div class="st-pw-wardrobe-home-card">'+h:""}
          ${Ra({mode:"modal",compact:k,customGroups:d,filterMenu:k?Ps(s,c,d,m):"",searchId:"st_pw_search_input",charSelectId:"st_pw_create_char_group_select",hostChars:o,currentCharName:i,settings:a,sameNameBuckets:p})}

          ${Na(s,c,d,m,k)}
          ${k?`<div class="st-pw-scan-status" hidden>
            <div class="st-pw-scan-status-line"><i class="fa-solid fa-rotate-right" aria-hidden="true"></i>
              <span data-pw-scan-label role="status"></span><strong data-pw-scan-count></strong>
            </div><progress aria-label="扫描使用统计进度"></progress>
          </div></div>`:""}
          ${l?"":u}
          ${l||k?"":Ma(a,o,i,r)}`}

          <!-- 分组树列表：同一角色下绑的多个 User 自动归在一组，自定义组也自动归在一组 -->
          <div class="st-pw-persona-list is-view-${S(v?"standard":a.viewMode||"standard")}" ${l?"hidden":""}>
            ${Ba(s,f?.avatarId,c,d,m,$,k)}
          </div>
          ${l?Ms(d,n.wardrobeReorderParent):""}
          ${v?qs(a,o,i,r):""}
        </aside>

        <div class="st-pw-column-resize" role="separator" aria-label="调整人设列表宽度" aria-orientation="vertical" tabindex="0"></div>
        <main class="st-pw-detail-pane">
          ${f?_?"<div data-st-pw-inline-detail></div>":js(f,r,o,i,a,!!w?.openAvatarRotation,k):'<div class="st-pw-empty-state">未选择 User</div>'}
        </main>
      </div>
    </div>
  `;if(e.childElementCount>0&&A===n.lastModalRenderedHtml)return;const L=e.querySelector(".st-pw-persona-list"),P=e.querySelector(".st-pw-detail-pane"),O=L?.clientHeight?L.scrollTop:n.savedModalListScrollTop,U=e.querySelector(".st-pw-reorder-rows")?.scrollTop||0,j=P?P.scrollTop:n.savedModalDetailScrollTop;n.lastModalRenderedHtml=A,e.wardrobePopoverCleanup?.(),e.wardrobeCharacterPickerCleanup?.(),e.innerHTML=A,_&&e.querySelector("[data-st-pw-inline-detail]")?.append(_.element),Dt(e),ta(e,f,s),Ns(e),We(e),Rs(e),f&&w?.openAvatarRotation&&e.querySelectorAll(".st-pw-avatar-rotation-btn").forEach(I=>I.addEventListener("click",()=>{const R=I.closest("details");R&&(R.open=!1),w.openAvatarRotation(f.avatarId)}));const F=e.querySelector(".st-pw-persona-list"),Y=e.querySelector(".st-pw-detail-pane"),M=e.querySelector(".st-pw-reorder-rows");M&&(M.scrollTop=U),F&&(F.clientHeight&&(F.scrollTop=O),F.addEventListener("scroll",()=>{n.savedModalListScrollTop=F.scrollTop},{passive:!0})),Y&&(Y.scrollTop=j,Y.addEventListener("scroll",()=>{n.savedModalDetailScrollTop=Y.scrollTop},{passive:!0}))}function Oa(t,e,a){return`
    <div class="st-pw-batch-box">
      <div class="st-pw-batch-head">
        <span>勾选要归入「<strong>${q(e)}</strong>」的 User：</span>
        <button type="button" class="st-pw-link-btn st-pw-close-batch">完成</button>
      </div>
      <div class="st-pw-batch-list">
        ${a.map(s=>{const r=t==="character"?s.meta.boundCharacters.some(o=>o.toLowerCase()===e.toLowerCase()):Me(s.meta,e);return`
              <label class="st-pw-batch-item">
                <input type="checkbox" class="st-pw-batch-check" data-target-type="${S(t)}" data-target-name="${S(e)}" data-avatar-id="${S(s.avatarId)}" ${r?"checked":""} />
                <span>${q(s.name)}</span>
              </label>
            `}).join("")}
      </div>
    </div>
  `}function Xe(t,e,a=!1){const s=nt(t?.meta),r=(e.groups||[]).filter(o=>!s.includes(o));return`
    <div class="st-pw-char-chips-row st-pw-group-chips-row">
      ${s.length===0?a?"":'<span class="st-pw-muted" style="font-size:0.82rem;">未加入自定义分组</span>':s.map(o=>`
                  <span class="st-pw-char-chip st-pw-group-chip">
                    <span class="st-pw-group-chip-jump" data-group="${S(o)}" title="点击在左侧筛选该分组下的所有 User"><i class="fa-solid fa-folder" style="opacity:0.75;margin-right:3px;"></i>${q(o)}</span>
                    <button type="button" class="st-pw-chip-remove st-pw-group-chip-remove" data-group="${S(o)}" title="从分组「${S(o)}」移出">×</button>
                  </span>
                `).join("")}
      ${a?`<details class="st-pw-action-menu st-pw-quiet-menu st-pw-persona-groups">
        <summary class="st-pw-persona-add" aria-label="添加分组">+ 分组</summary>
        <div class="st-pw-action-menu-items">
          ${r.map(o=>`<button type="button" data-pw-detail-group="add:${S(o)}">${q(o)}</button>`).join("")}
          <button type="button" data-pw-detail-group="__new__">新建自定义分组</button>
          ${s.length>=2?'<button type="button" data-pw-detail-group="__clear_all__">清空所属分组</button>':""}
        </div>
      </details>`:`<select id="st_pw_detail_group" class="text_pole st-pw-char-add-select" title="将此 User 加入自定义分组（支持同时属于多个分组）">
        <option value="">+ 加入自定义分组…</option>
        ${r.map(o=>`<option value="add:${S(o)}">加入分组：${q(o)}</option>`).join("")}
        <option value="__new__">+ 新建自定义分组…</option>
        ${s.length>=2?`<option value="__clear_all__">— 清空所属分组 (${s.length}) —</option>`:""}
      </select>`}
    </div>
  `}function Lt({mode:t="create_group",targetName:e="",presetParent:a="",preselectedIds:s=[],draftParent:r=void 0,draftCustomParent:o="",draftGroupName:i=void 0,onSaved:c=null}={}){const d=Z(),m=lt(at(),d.sortBy||"default"),p=String(e||"").trim(),b=String(a||"").split("/")[0].trim(),f=t==="create_group",$=t==="edit_group",g=t==="edit_group_meta",C=t==="edit_character",y=f||$||g,k=rt(p),v=us(d).filter(x=>f?!0:k.isSubgroup||x!==p);b&&!v.includes(b)&&v.unshift(b),k.isSubgroup&&k.parent&&!v.includes(k.parent)&&v.unshift(k.parent);const w=r!==void 0?String(r):f?b:k.isSubgroup?k.parent:"",_=String(o||""),E=i!==void 0?String(i):f?"":k.isSubgroup?k.child:k.fullName,l=Se(m),u=new Set(s.filter(Boolean));if(($||g)&&p){const x=(k.isSubgroup?k.child:k.fullName).toLowerCase();for(const N of m)(Me(N.meta,p)||d.autoGroupSameName&&Ye(N.name).toLowerCase()===x)&&u.add(N.avatarId)}else if(C&&p){const x=p.toLowerCase();for(const N of m)N.meta.boundCharacters.some(X=>X.toLowerCase()===x)&&u.add(N.avatarId)}const h=new Set(u);let A="",L="all",P="",O=[],U=document.querySelector("#st_pw_group_member_modal");U||(U=document.createElement("div"),U.id="st_pw_group_member_modal",U.className="st-pw-modal-backdrop st-pw-group-picker-backdrop",document.body.appendChild(U)),Bt(U),U.classList.remove("st-pw-hidden");const j=f?"新建分组并选择成员":g?`编辑分组「${p}」`:C?`管理角色「${p}」绑定的 User`:`编辑分组「${p}」与成员`,F=m.filter(x=>nt(x.meta).length===0).length,Y=m.filter(x=>x.meta.favorite).length,M=w==="__custom_parent__",I=!f&&k.isSubgroup?`上级大类：无（移出「${q(k.parent)}」，恢复为一级分组）`:"上级大类：无（作为一级独立分组）";U.innerHTML=`
    <div class="st-pw-group-picker-dialog ${g?"st-pw-gp-meta-only-dialog":""}" role="dialog" aria-modal="true" aria-label="${S(j)}">
      <div class="st-pw-modal-header">
        <div class="st-pw-header-left">
          <span class="st-pw-modal-title">${q(j)}</span>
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
                    ${v.map(x=>`<option value="${S(x)}" ${w===x?"selected":""}>📁 归入大类：${q(x)}</option>`).join("")}
                    <option value="__custom_parent__" ${M?"selected":""}>+ 新建上级大类…</option>
                  </select>
                  <input type="text" id="st_pw_gp_custom_parent" class="text_pole st-pw-gp-custom-parent ${M?"":"st-pw-hidden"}" placeholder="输入新大类名称（如：古风）…" value="${S(_)}" autocomplete="off" />
                </div>
                <div class="st-pw-gp-field-head">
                  <span class="st-pw-gp-field-label">分组名称</span>
                  <span class="st-pw-gp-path-preview"></span>
                </div>
                <input type="text" id="st_pw_gp_group_name" class="text_pole st-pw-gp-name-input" placeholder="${w&&!M?`在「${S(w)}」下输入子分组名称…`:"输入组名（也可直接写 大类/子组，如：古风/仙侠）…"}" value="${S(E)}" autocomplete="off" />
                <div class="st-pw-gp-name-err st-pw-hidden">请先填写分组名称</div>
                ${!g&&l.length>0?`
                      <div class="st-pw-gp-samename-bar">
                        <div class="st-pw-gp-samename-head">
                          <span><i class="fa-solid fa-user-group"></i> 发现同名 User（点名字一键填组名并勾选全部同名成员）：</span>
                          <button type="button" class="st-pw-link-btn st-pw-gp-auto-all-samename" title="将所有 ≥2 个同名的 User 直接按名字各自创建并保存为分组">一键全部按同名建组 (${l.length}组)</button>
                        </div>
                        <div class="st-pw-gp-samename-chips">
                          ${l.map(x=>`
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
                  <input type="text" id="st_pw_gp_search" class="text_pole st-pw-gp-search-input" placeholder="搜索 User 名称、分组、标签、世界书或角色…" autocomplete="off" />
                  <button type="button" class="st-pw-gp-search-clear st-pw-hidden" title="清空搜索">×</button>
                </div>
              </div>

              <div class="st-pw-gp-toolbar-row">
                <div class="st-pw-group-tabs st-pw-gp-tabs">
                  <button type="button" class="st-pw-filter-pill active" data-gp-tab="all">全部 (${m.length})</button>
                  <button type="button" class="st-pw-filter-pill" data-gp-tab="checked">已选 (<span class="st-pw-gp-tab-checked-num">${h.size}</span>)</button>
                  <button type="button" class="st-pw-filter-pill" data-gp-tab="ungrouped">未分组 (${F})</button>
                  ${Y>0?`<button type="button" class="st-pw-filter-pill" data-gp-tab="fav">收藏 (${Y})</button>`:""}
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

      ${g?"":'<div class="st-pw-gp-list"></div>'}

      <div class="st-pw-gp-footer">
        ${g?`
              <button type="button" class="st-pw-link-btn st-pw-gp-switch-members" title="展开成员列表，顺便批量勾选或移出组内 User">
                <i class="fa-solid fa-user-plus"></i> 顺便增减组内 User (${h.size})
              </button>
            `:`<span class="st-pw-gp-selected-summary">当前已勾选 <strong class="st-pw-gp-count-num">${h.size}</strong> 个 User</span>`}
        <div class="st-pw-gp-footer-btns">
          <button type="button" class="menu_button st-pw-gp-cancel-btn">取消</button>
          <button type="button" class="menu_button st-pw-primary-btn st-pw-gp-confirm-btn"></button>
        </div>
      </div>
    </div>
  `;const R=U.querySelector(".st-pw-gp-list"),G=U.querySelector("#st_pw_gp_parent_select"),V=U.querySelector("#st_pw_gp_custom_parent"),gt=U.querySelector(".st-pw-gp-quick-new-parent"),pt=U.querySelector(".st-pw-gp-path-preview"),et=U.querySelector("#st_pw_gp_group_name"),T=U.querySelector(".st-pw-gp-name-err"),B=U.querySelector("#st_pw_gp_search"),K=U.querySelector(".st-pw-gp-search-clear"),z=U.querySelector(".st-pw-gp-confirm-btn");function st(){if(!pt)return;let x="";G&&(G.value==="__custom_parent__"?x=String(V?.value||"").replaceAll("/","·").trim():x=String(G.value||"").trim());const N=String(et?.value||"").trim();if(G?.value==="__custom_parent__"&&!x){pt.textContent=`待输入新大类名称 ▸ 📂 ${N.replaceAll("/","·")||"子分组"}`;return}if(x){pt.textContent=`保存后：📁 ${x} / 📂 ${N.replaceAll("/","·")||"子分组"}`;return}if(N.includes("/")){const X=rt(N);if(X.isSubgroup){pt.textContent=`保存后：📁 ${X.parent} / 📂 ${X.child}`;return}}pt.textContent=`保存后：📁 ${N||"未命名"}（一级分组）`}G?.addEventListener("change",()=>{const x=G.value==="__custom_parent__";V?.classList.toggle("st-pw-hidden",!x),V?.classList.remove("st-pw-input-invalid"),T?.classList.add("st-pw-hidden"),st(),x?V?.focus():et&&(et.placeholder=G.value?`在「${G.value}」下输入子分组名称…`:"输入组名（也可直接写 大类/子组，如：古风/仙侠）…",et.focus())}),gt?.addEventListener("click",()=>{G&&(G.value="__custom_parent__",V?.classList.remove("st-pw-hidden"),V?.classList.remove("st-pw-input-invalid"),st(),V?.focus())}),V?.addEventListener("input",()=>{V.classList.remove("st-pw-input-invalid"),T?.classList.add("st-pw-hidden"),st()}),V?.addEventListener("keydown",x=>{x.key==="Enter"&&(x.preventDefault(),et&&!et.value.trim()?et.focus():z?.click())}),U.querySelectorAll(".st-pw-gp-samename-chip[data-samename]").forEach(x=>{x.addEventListener("click",()=>{const N=x.getAttribute("data-samename")||"";if(!N)return;const X=l.find(ht=>ht.keyLower===N.toLowerCase());if(et&&(et.value=N,et.classList.remove("st-pw-input-invalid"),T?.classList.add("st-pw-hidden"),st()),X){h.clear();for(const ht of X.members)h.add(ht.avatarId);ut()}})}),U.querySelector(".st-pw-gp-auto-all-samename")?.addEventListener("click",()=>{d.autoGroupSameName=!0;const{groupCount:x,memberCount:N}=$s(m),X=document.querySelector("#st_pw_auto_group_samename");X&&(X.checked=!0),Mt(),H(),x>0&&globalThis.toastr?.success?.(`已按同名自动创建/归并 ${x} 个分组（共整理 ${N} 个同名 User）`)}),U.querySelector(".st-pw-gp-switch-members")?.addEventListener("click",()=>{Lt({mode:"edit_group",targetName:p,draftParent:G?G.value:"",draftCustomParent:V?V.value:"",draftGroupName:et?et.value:E,onSaved:c})});function ct(){if(G?.value==="__custom_parent__"&&!String(V?.value||"").replaceAll("/","·").trim())return T&&(T.textContent="请先输入新上级大类名称（若不需要大类，可将下拉框切回「无」）",T.classList.remove("st-pw-hidden")),V?.classList.add("st-pw-input-invalid"),V?.focus(),globalThis.toastr?.warning?.("请先输入新上级大类名称"),null;const x=String(et?.value||"").trim();if(!x)return T&&(T.textContent="请先填写分组名称",T.classList.remove("st-pw-hidden")),et?.classList.add("st-pw-input-invalid"),et?.focus(),globalThis.toastr?.warning?.("请先输入分组名称"),null;let N="";G&&(G.value==="__custom_parent__"?N=String(V?.value||"").replaceAll("/","·").trim():N=String(G.value||"").trim());const X=N?`${N}/${x.replaceAll("/","·").trim()}`:x;return xt(X)||null}function it(){const x=A.trim().toLowerCase();return m.filter(N=>L==="checked"&&!h.has(N.avatarId)||L==="ungrouped"&&nt(N.meta).length>0||L==="fav"&&!N.meta.favorite?!1:bt(N,x))}function vt(){const x=h.size;U.querySelectorAll(".st-pw-gp-count-num, .st-pw-gp-tab-checked-num").forEach(N=>{N.textContent=String(x)}),U.querySelectorAll("[data-gp-tab]").forEach(N=>{N.classList.toggle("active",N.getAttribute("data-gp-tab")===L)}),z&&(f?z.innerHTML=x>0?`<i class="fa-solid fa-check"></i> 创建并加入 (${x})`:'<i class="fa-solid fa-folder-plus"></i> 创建空分组':g?z.innerHTML='<i class="fa-solid fa-check"></i> 保存修改':$?z.innerHTML=`<i class="fa-solid fa-check"></i> 保存修改 (${x})`:z.innerHTML=`<i class="fa-solid fa-check"></i> 保存成员 (${x})`)}function ut(){if(vt(),!R)return;const x=it();if(O=x.map(N=>N.avatarId),x.length===0){R.innerHTML=`<div class="st-pw-empty-state">${A.trim()?"没有匹配当前搜索词的 User，试试换个关键词":L==="checked"?"暂未勾选任何 User，切回「全部」点击任意行即可多选":"当前筛选下暂无 User"}</div>`;return}R.innerHTML=x.map(N=>{const X=h.has(N.avatarId),ht=Rt(N.avatarId),wt=nt(N.meta),_t=$&&p?wt.filter(fe=>fe!==p):wt,Nt=_t.slice(0,2),Ut=_t.length-Nt.length,ee=Nt.map(fe=>`<span class="st-pw-tiny-tag">${$?`也在:${q(fe)}`:q(fe)}</span>`).join("")+(Ut>0?`<span class="st-pw-tiny-tag" title="${S(_t.join(" / "))}">+${Ut}组</span>`:""),zt=N.meta.boundCharacters?.length||0,we=[];return we.push(N.lorebook?`<span class="st-pw-item-book">${q(N.lorebook)}</span>`:'<span class="st-pw-muted">未绑书</span>'),zt>0&&we.push(`<span>· 绑${zt}卡${zt===1?`(${q(N.meta.boundCharacters[0])})`:""}</span>`),N.meta.tags?.length&&we.push(`<span class="st-pw-muted">· #${q(N.meta.tags.slice(0,2).join(" #"))}</span>`),`
          <div class="st-pw-gp-item ${X?"is-checked":""}" data-avatar-id="${S(N.avatarId)}">
            <input type="checkbox" class="st-pw-gp-check" data-avatar-id="${S(N.avatarId)}" ${X?"checked":""} aria-label="勾选 ${S(N.name)}" />
            <img class="st-pw-item-avatar st-pw-gp-avatar b-loaded loaded" src="${S(N.avatarUrl)}" data-real-src="${S(N.avatarUrl)}" data-no-lazy="1" data-loaded="true" data-avatar-id="${S(N.avatarId)}" data-fallback-src="${S(ht)}" decoding="async" alt="" />
            <div class="st-pw-item-main">
              <div class="st-pw-item-title-line">
                <span class="st-pw-item-name">${q(N.name)}</span>
                ${N.isActive?'<span class="st-pw-tiny-tag">当前</span>':""}
                ${ee}
              </div>
              <div class="st-pw-item-sub-line">
                ${we.join(" ")}
              </div>
            </div>
          </div>
        `}).join(""),Dt(R)}function te(x,N,X=!1){if(!x||!R)return;const ht=typeof N=="boolean"?N:!h.has(x);if(X&&P&&P!==x){const wt=O.indexOf(P),_t=O.indexOf(x);if(wt!==-1&&_t!==-1){const[Nt,Ut]=wt<_t?[wt,_t]:[_t,wt];for(let ee=Nt;ee<=Ut;ee++){const zt=O[ee];ht?h.add(zt):h.delete(zt)}}else ht?h.add(x):h.delete(x)}else ht?h.add(x):h.delete(x);if(P=x,L==="checked"&&!ht){const wt=R.scrollTop;ut(),R.scrollTop=wt;return}R.querySelectorAll(".st-pw-gp-item").forEach(wt=>{const _t=wt.getAttribute("data-avatar-id"),Nt=h.has(_t);wt.classList.toggle("is-checked",Nt);const Ut=wt.querySelector(".st-pw-gp-check");Ut&&Ut.checked!==Nt&&(Ut.checked=Nt)}),vt()}const Mt=()=>{U.classList.add("st-pw-hidden")};U.querySelector(".st-pw-gp-close-btn")?.addEventListener("click",Mt),U.querySelector(".st-pw-gp-cancel-btn")?.addEventListener("click",Mt),et?.addEventListener("input",()=>{T?.classList.add("st-pw-hidden"),et.classList.remove("st-pw-input-invalid"),st()}),et?.addEventListener("keydown",x=>{x.key==="Enter"&&(x.preventDefault(),f&&h.size===0&&B?B.focus():z?.click())});let Le=!1;B?.addEventListener("compositionstart",()=>{Le=!0}),B?.addEventListener("compositionend",x=>{Le=!1,A=x.target.value||"",K?.classList.toggle("st-pw-hidden",!A),R&&(R.scrollTop=0),ut()}),B?.addEventListener("input",x=>{A=x.target.value||"",K?.classList.toggle("st-pw-hidden",!A),!Le&&(R&&(R.scrollTop=0),ut())}),K?.addEventListener("click",()=>{A="",B&&(B.value="",B.focus()),K.classList.add("st-pw-hidden"),R&&(R.scrollTop=0),ut()}),U.querySelectorAll("[data-gp-tab]").forEach(x=>{x.addEventListener("click",()=>{const N=x.getAttribute("data-gp-tab")||"all";L!==N&&(L=N,R&&(R.scrollTop=0),ut())})}),U.querySelector(".st-pw-gp-select-visible")?.addEventListener("click",()=>{if(R){for(const x of O)h.add(x);R.querySelectorAll(".st-pw-gp-item").forEach(x=>{x.classList.add("is-checked");const N=x.querySelector(".st-pw-gp-check");N&&(N.checked=!0)}),vt()}}),U.querySelector(".st-pw-gp-clear-visible")?.addEventListener("click",()=>{if(R){for(const x of O)h.delete(x);if(L==="checked"){ut();return}R.querySelectorAll(".st-pw-gp-item").forEach(x=>{x.classList.remove("is-checked");const N=x.querySelector(".st-pw-gp-check");N&&(N.checked=!1)}),vt()}}),R?.addEventListener("click",x=>{const N=x.target.closest(".st-pw-gp-item");if(!N)return;const X=N.getAttribute("data-avatar-id");X&&(x.target.classList.contains("st-pw-gp-check")?te(X,x.target.checked,!!x.shiftKey):(x.preventDefault(),te(X,!h.has(X),!!x.shiftKey)))}),z?.addEventListener("click",async()=>{if(f){const x=ct();if(!x)return;d.groups.includes(x)||d.groups.push(x);for(const X of h)Vt(ot(X),x);const N=rt(x);if(Array.isArray(d.excludedAutoSameNames)){const X=new Set([x.toLowerCase(),(N.child||N.fullName).toLowerCase()]);d.excludedAutoSameNames=d.excludedAutoSameNames.filter(ht=>!X.has(String(ht||"").trim().toLowerCase()))}n.batchAssignTarget=null,N.isSubgroup&&n.collapsedSections.delete(`gparent:${N.parent}`),n.collapsedSections.delete(`group:${x}`),$t(),W(),D(),Mt(),H(),c?.(x,[...h]),globalThis.toastr?.success?.(h.size>0?`已创建分组「${x}」并加入 ${h.size} 个 User`:`已创建分组「${x}」`);return}if(g&&p){const x=ct();if(!x)return;if(x===p){Mt();return}Pe(new Map([[p,x]]));const N=rt(x);n.batchAssignTarget=null,$t(),W(),D(),Mt(),H(),c?.(x,[...h]),globalThis.toastr?.success?.(!k.isSubgroup&&N.isSubgroup?`已将「${p}」归入大类「${N.parent}」`:k.isSubgroup&&!N.isSubgroup?`已将「${x}」移出大类，恢复为一级分组`:`已更新分组为「${x}」`);return}if($&&p){const x=ct();if(!x)return;x!==p?Pe(new Map([[p,x]])):d.groups.includes(x)||d.groups.push(x);for(const X of m){const ht=ot(X.avatarId),wt=u.has(X.avatarId);h.has(X.avatarId)?Vt(ht,x):(x===p||wt)&&ne(ht,x)}const N=rt(x);n.batchAssignTarget=null,N.isSubgroup&&n.collapsedSections.delete(`gparent:${N.parent}`),n.collapsedSections.delete(`group:${x}`),$t(),W(),D(),Mt(),H(),c?.(x,[...h]),globalThis.toastr?.success?.(`已保存分组「${x}」（共 ${h.size} 人）`);return}if(C&&p){z.disabled=!0;for(const x of m){const N=u.has(x.avatarId),X=h.has(x.avatarId);!N&&X?await Tt(x.avatarId,p,{skipRefresh:!0}):N&&!X&&await Jt(x.avatarId,p,{skipRefresh:!0})}n.batchAssignTarget=null,n.collapsedSections.delete(`char:${p}`),$t(),W(),D(),Mt(),H(),c?.(p,[...h]),globalThis.toastr?.success?.(`已更新角色「${p}」绑定的 User（共 ${h.size} 人）`)}}),st(),ut(),requestAnimationFrame(()=>{M&&V?V.focus({preventScroll:!0}):(f||g)&&et?et.focus({preventScroll:!0}):B&&B.focus({preventScroll:!0})})}function Us(t){const e=String(t||"").trim();if(!e)return;const a=at(),{customGroups:s}=Kt(a),r=new Map;for(const y of s){const k=rt(y.name);k.isSubgroup&&r.set(k.parent,(r.get(k.parent)||0)+1)}const o=s.filter(y=>{const k=rt(y.name);return k.isSubgroup&&k.parent===e}),i=s.filter(y=>!rt(y.name).isSubgroup&&y.name!==e&&!(r.get(y.name)>0)),c=[...o.map(y=>({fullName:y.name,displayName:rt(y.name).child,memberCount:y.members.length,wasChild:!0})),...i.map(y=>({fullName:y.name,displayName:y.name,memberCount:y.members.length,wasChild:!1}))],d=new Set(o.map(y=>y.name));let m=document.querySelector("#st_pw_group_member_modal");m||(m=document.createElement("div"),m.id="st_pw_group_member_modal",m.className="st-pw-modal-backdrop st-pw-group-picker-backdrop",document.body.appendChild(m)),Bt(m),m.classList.remove("st-pw-hidden");const p=`编辑大类文件夹「${e}」`;m.innerHTML=`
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
        ${c.length===0?'<div class="st-pw-empty-state">暂无可调整的子分组或独立分组</div>':c.map(y=>{const k=d.has(y.fullName);return`
                    <div class="st-pw-gp-item ${k?"is-checked":""}" data-folder-name="${S(y.fullName)}">
                      <input type="checkbox" class="st-pw-gp-check" data-folder-name="${S(y.fullName)}" ${k?"checked":""} />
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
  `;const b=()=>m.classList.add("st-pw-hidden");m.querySelector(".st-pw-gp-close-btn")?.addEventListener("click",b),m.querySelector(".st-pw-gp-cancel-btn")?.addEventListener("click",b);const f=m.querySelector("#st_pw_parent_edit_name"),$=m.querySelector(".st-pw-gp-name-err"),g=m.querySelector(".st-pw-gp-list"),C=m.querySelector(".st-pw-gp-count-num");f?.addEventListener("input",()=>{f.classList.remove("st-pw-input-invalid"),$?.classList.add("st-pw-hidden")}),g?.addEventListener("click",y=>{const k=y.target.closest(".st-pw-gp-item");if(!k)return;const v=k.getAttribute("data-folder-name");if(!v)return;const w=y.target.classList.contains("st-pw-gp-check")?y.target.checked:!d.has(v);y.target.classList.contains("st-pw-gp-check")||y.preventDefault(),w?d.add(v):d.delete(v),k.classList.toggle("is-checked",w);const _=k.querySelector(".st-pw-gp-check");_&&(_.checked=w),C&&(C.textContent=String(d.size))}),m.querySelector(".st-pw-gp-confirm-btn")?.addEventListener("click",()=>{const y=String(f?.value||"").replaceAll("/","·").trim();if(!y){$?.classList.remove("st-pw-hidden"),f?.classList.add("st-pw-input-invalid"),f?.focus(),globalThis.toastr?.warning?.("请填写大类名称");return}const k=new Map;if(y!==e){const v=Z();((v.groups||[]).includes(e)||Object.values(v.profiles||{}).some(w=>nt(w).includes(e)))&&k.set(e,y)}for(const v of c){const w=d.has(v.fullName);if(v.wasChild){const _=w?`${y}/${v.displayName}`:v.displayName;_!==v.fullName&&k.set(v.fullName,_)}else w&&k.set(v.fullName,`${y}/${v.displayName}`)}k.size>0&&Pe(k),n.activeFilter===`gparent:${e}`&&(n.activeFilter=d.size>0?`gparent:${y}`:"all"),n.collapsedSections.delete(`gparent:${y}`),$t(),W(),D(),b(),H(),globalThis.toastr?.success?.(`已保存大类「${y}」（共 ${d.size} 个子分组）`)}),requestAnimationFrame(()=>{f?.focus({preventScroll:!0})})}function Pt(t,e,a="",s=jt(t)){return`
    <button type="button" class="st-pw-right-block-toggle" data-block-id="${S(t)}" aria-expanded="${!s}" title="点击折叠或展开此栏">
      <i class="fa-solid fa-chevron-${s?"right":"down"} st-pw-folder-arrow"></i>
      <span class="st-pw-block-title">${q(e)}</span>
      ${s&&a?`<span class="st-pw-block-summary-pill">${q(a)}</span>`:""}
    </button>
  `}function Da(t,e,a="",s=!1){const r=Array.isArray(t?.meta?.boundCharacters)?t.meta.boundCharacters:[],o=String(a||"").toLowerCase(),i=[...r].sort((b,f)=>{const $=o&&b.toLowerCase()===o,g=o&&f.toLowerCase()===o;return $!==g?$?-1:1:0}),c=i.length,d=n.expandedBoundCharsForAvatar.has(t.avatarId),m=c>Te&&!d,p=m?i.slice(0,Te):i;return`
    <div class="st-pw-char-chips-row">
      ${c===0?'<span class="st-pw-muted" style="font-size:0.82rem;">未绑定角色</span>':p.map(b=>`
                  <span class="st-pw-char-chip">
                    <span class="st-pw-char-chip-jump" data-char="${S(b)}" title="点击在左侧筛选该角色组下的所有 User">${q(b)}</span>
                    <button type="button" class="st-pw-chip-remove" data-char="${S(b)}" title="移出该角色组">×</button>
                  </span>
                `).join("")}
      ${c>Te?`
            <button type="button" class="menu_button st-pw-mini-btn st-pw-toggle-all-bound-chars" data-avatar-id="${S(t.avatarId)}">
              ${m?`展开全部 ${c} 个 ▾`:`收起 (${c}) ▴`}
            </button>
          `:""}
      ${c>=2?`
            <button type="button" class="menu_button st-pw-mini-btn st-pw-clear-persona-chars-btn" data-avatar-id="${S(t.avatarId)}" title="一键清空此 User 绑定的全部角色卡">
              清空绑定 (${c})
            </button>
          `:""}
      ${s?`<details class="st-pw-action-menu st-pw-quiet-menu st-pw-detail-char-picker">
        <summary aria-label="选择角色卡加入该角色组">+ 选择角色卡加入该角色组 <i class="fa-solid fa-chevron-down" aria-hidden="true"></i></summary>
        <div class="st-pw-action-menu-items">
          <input type="search" class="st-pw-choice-search" aria-label="搜索角色卡" placeholder="搜索角色卡…" autocomplete="off">
          ${e.map(b=>`<button type="button" data-pw-detail-bind-char="${S(b.name)}">${q(b.name)}</button>`).join("")}
          <button type="button" data-pw-detail-bind-char="__custom__">手动输入角色名…</button>
        </div>
      </details>`:`<select id="st_pw_bind_char_select" class="text_pole st-pw-char-add-select">
        <option value="">+ 选择角色卡加入该角色组…</option>
        ${e.map(b=>`<option value="${S(b.name)}">${q(b.name)}</option>`).join("")}
        <option value="__custom__">手动输入角色名…</option>
      </select>`}
    </div>
  `}function Wa(t,e=jt("right:stats"),a=!1){const s=kt(t.avatarId),r=`${s.charCount}角 · ${s.chatCount}档 · ${Ne(s.durationMs)}`;return`
    <div class="st-pw-block ${e?"is-block-collapsed":""}">
      <div class="st-pw-block-header">
        ${Pt("right:stats","使用足迹统计",r,e)}
        <div class="st-pw-inline-header-btns">

          ${!a&&!e&&s.byCharacter.length>0?`
                <button type="button" class="menu_button st-pw-mini-btn st-pw-toggle-stats-detail-btn">
                  ${n.showStatsDetail?"收起明细":"角色明细"}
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
                <strong class="st-pw-stat-val">${q(Ue(s.durationMs))}</strong>
              </div>
            </div>

            ${!a&&n.showStatsDetail&&s.byCharacter.length>0?`
                  <div class="st-pw-compact-rows">
                    ${s.byCharacter.map(o=>`
                          <div class="st-pw-compact-row">
                            <span class="st-pw-row-main-text"><strong>${q(o.charName)}</strong></span>
                            <span class="st-pw-muted" style="font-size:0.8rem;">${o.chatCount} 个档 · ${o.userMsgs+o.aiMsgs} 条消息 · ${q(Ue(o.durationMs))}</span>
                          </div>
                        `).join("")}
                  </div>
                `:""}
          `}
    </div>
  `}function Fa(t,e=jt("right:presets")){const a=t.meta,s=Array.isArray(a.presets)?a.presets:[];return`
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
                ${s.map(r=>{const o=a.activePresetId===r.id,i=Array.isArray(r.extraWorldbooks)?r.extraWorldbooks.filter(p=>p.enabled).length:0,c=Array.isArray(r.traits)?r.traits.filter(p=>p.enabled).length:0,d=r.primaryEntryStates&&typeof r.primaryEntryStates=="object"?Object.values(r.primaryEntryStates).filter(p=>p&&!p.disable).length:null,m=[r.lorebook?`${r.lorebook}${d!==null?`(${d}条开)`:""}`:"无主书"];return i&&m.push(`+${i}书`),c&&m.push(`${c}设定`),m.push(`${String(r.description||"").length}字`),`
                      <div class="st-pw-compact-row ${o?"is-active-preset":""}" data-preset-id="${S(r.id)}">
                        <span class="st-pw-mode-tag ${o?"is-constant":"is-keyword"} st-pw-apply-preset-btn" data-preset-id="${S(r.id)}" title="点击切换到此状态快照">
                          <span class="st-pw-dot"></span>${o?"当前快照":"快照"}
                        </span>
                        <span class="st-pw-row-main-text st-pw-apply-preset-btn" data-preset-id="${S(r.id)}" title="点击切换到此状态快照">
                          <strong>${q(r.name)}</strong>
                          <small class="st-pw-muted"> · ${q(m.join(" · "))}</small>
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
  `}function Ha(t){return(t||[]).map(e=>`<span class="st-pw-persona-tag-chip">
    <span>${q(e)}</span><button type="button" class="st-pw-remove-persona-tag" data-tag="${S(e)}"
      aria-label="${S("移除标签 "+e)}">×</button></span>`).join("")}function js(t,e,a,s,r,o=!1,i=!1){const c=t.meta,d=['<option value="">— 未绑定 —</option>',...e.map(M=>`<option value="${S(M)}" ${t.lorebook===M?"selected":""}>${q(M)}</option>`)].join(""),m=s&&c.boundCharacters.some(M=>M.toLowerCase()===s.toLowerCase()),p=a.filter(M=>!c.boundCharacters.some(I=>I.toLowerCase()===M.name.toLowerCase())),b=M=>i?!n.wardrobeExpandedBlocks?.has(M):jt(M),f=b("right:binding"),$=b("right:worldbooks"),g=b("right:traits"),C=jt("right:desc"),y=c.extraWorldbooks.filter(M=>M.enabled).length,k=c.traits.filter(M=>M.enabled).length,v=i&&n.wardrobeDraft?.id===t.avatarId?n.wardrobeDraft:null,w=!!v?.noteTab,_=v?.desc??t.description??"",E=v?.note??c.note??"",l=`<section class="st-pw-profile-editor" data-persona="${S(t.avatarId)}">
    <div class="st-pw-profile-editor-top">
      <div class="st-pw-editor-tabs" role="group" aria-label="编辑内容">
        <button type="button" data-st-pw-editor-tab="description" aria-pressed="${!w}">人设描述</button>
        <button type="button" data-st-pw-editor-tab="note" aria-pressed="${w}">私密备注</button>
      </div>
      <button type="button" id="st_pw_save_base_desc_btn" class="menu_button st-pw-mini-btn">保存</button>
    </div>
    <textarea id="st_pw_base_description" class="text_pole" rows="6" aria-label="人设描述" placeholder="发送给 AI 的基础人设描述…" ${w?"hidden":""}>${q(_)}</textarea>
    <textarea id="st_pw_private_note" class="text_pole" rows="6" aria-label="私密备注" placeholder="仅自己可见，不发给 AI…" ${w?"":"hidden"}>${q(E)}</textarea>
  </section>`,u=i?kt(t.avatarId):null,h=`<img class="st-pw-detail-avatar b-loaded loaded" src="${S(t.avatarUrl)}" data-real-src="${S(t.avatarUrl)}" data-no-lazy="1" data-loaded="true" data-avatar-id="${S(t.avatarId)}" data-fallback-src="${S(Rt(t.avatarId))}" decoding="async" alt="" />`,A=`<button type="button" class="st-pw-rename-persona-btn${i?" st-pw-quiet-icon":" menu_button"}"
    aria-label="重命名人设" title="重命名人设"><i class="fa-solid fa-pencil" aria-hidden="true"></i></button>`,L=t.isActive||t.avatarId==="user-default.png"||t.avatarId.startsWith("luker_dedicated__"),P=(M,I,R,G="")=>`<button type="button" class="${M}" ${G}>
    <i class="fa-solid fa-${I}" aria-hidden="true"></i><span>${R}</span></button>`,O=P("st-pw-change-avatar-btn","camera","更换头像",`data-avatar-id="${S(t.avatarId)}"`),U=o?P("st-pw-avatar-rotation-btn","images","头像轮换"):"",j=P("st-pw-export-persona-btn","file-export","导出人设",`data-avatar-id="${S(t.avatarId)}"`)+P("st-pw-copy-persona-file","clipboard","复制文件名",`data-avatar-id="${S(t.avatarId)}"`)+P("st-pw-delete-persona-btn st-pw-danger","trash-can","删除人设",`data-avatar-id="${S(t.avatarId)}" ${L?'disabled title="当前使用中或受保护的人设不可删除"':""}`),F=t.isActive?'<span class="st-pw-current-pill">当前使用中</span>':`<button type="button" class="menu_button st-pw-primary-btn st-pw-detail-switch-btn" data-avatar-id="${S(t.avatarId)}">切换为此 User</button>`,Y=`
    <div class="st-pw-persona-detail-nav">
      <button type="button" class="st-pw-detail-back"><i class="fa-solid fa-chevron-left" aria-hidden="true"></i> 人设衣柜</button>
      ${me("更多人设操作",O+U+j)}
    </div>
    <section class="st-pw-profile-hero">
      <button type="button" class="st-pw-change-avatar-btn st-pw-avatar-trigger st-pw-hero-avatar"
        data-avatar-id="${S(t.avatarId)}" aria-label="点击头像更换头像">
        ${h}<span class="st-pw-camera-mark" aria-hidden="true"><i class="fa-solid fa-camera"></i></span>
      </button>
      <div class="st-pw-hero-info">
        <div class="st-pw-detail-name"><strong>${q(t.name)}</strong>${A}</div>
        <div class="st-pw-hero-statline">已绑 ${c.boundCharacters.length} 卡 · ${u?.charCount??0}角 / ${u?.chatCount??0}档</div>
        <div class="st-pw-hero-chips">
          ${Xe(t,r,!0)}
          <div class="st-pw-persona-tag-list">${Ha(c.tags)}</div>
          <button type="button" class="st-pw-persona-add st-pw-persona-add-tag" aria-expanded="false">+ 标签</button>
        </div>
      </div>
      <input type="text" class="st-pw-persona-tag-input text_pole" hidden aria-label="添加标签" autocomplete="off"
        placeholder="输入标签，逗号分隔，如：古风，现代" />
      <div class="st-pw-hero-switch">${F}</div>
    </section>`;return`
    ${i?Y:`
      <div class="st-pw-detail-top">
        <div class="st-pw-detail-user-row">
          ${h}
          <div class="st-pw-detail-user-info">
            <div class="st-pw-detail-name-line">
              <span class="st-pw-detail-name"><strong>${q(t.name)}</strong>${A}</span>
              <span class="st-pw-mono-id">${q(t.avatarId)}</span>
              ${O}${U}${j}
            </div>
            <div class="st-pw-detail-meta-inputs">
              <input type="text" id="st_pw_detail_tags" class="text_pole" placeholder="标签 (逗号分隔)" value="${S(c.tags.join(", "))}" />
            </div>
            ${Xe(t,r)}
          </div>
          <div>${F}</div>
        </div>
      </div>`}

    ${i?l+'<section class="st-pw-profile-settings">':""}

    <!-- 世界书绑定 -->
    <div class="st-pw-block ${$?"is-block-collapsed":""}">
      <div class="st-pw-block-header">
        ${Pt("right:worldbooks","世界书绑定",`${t.lorebook?`主:${t.lorebook}`:"未绑主书"}${y?` · +${y}书`:""}`,$)}
      </div>
      ${$?"":`
            <div class="st-pw-wb-bind-row">
              <span class="st-pw-field-label">主世界书</span>
              <select id="st_pw_primary_book_select" class="text_pole st-pw-flex-select">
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
              <select id="st_pw_add_extra_book_select" class="text_pole st-pw-flex-select">
                <option value="">添加额外关联世界书…</option>
                ${e.filter(M=>M!==t.lorebook&&!c.extraWorldbooks.some(I=>I.name===M)).map(M=>`<option value="${S(M)}">${q(M)}</option>`).join("")}
              </select>
              <button type="button" id="st_pw_add_extra_book_btn" class="menu_button">添加</button>
            </div>

            ${c.extraWorldbooks.length>0?`
                  <div class="st-pw-compact-rows">
                    ${c.extraWorldbooks.map((M,I)=>`
                          <div class="st-pw-compact-row ${M.enabled?"":"is-disabled"}" data-idx="${I}">
                            <input type="checkbox" class="st-pw-toggle-extra-book" data-idx="${I}" ${M.enabled?"checked":""} />
                            <span class="st-pw-row-main-text">${q(M.name)}</span>
                            <button type="button" class="menu_button st-pw-mini-btn st-pw-act-popup-book" data-book="${S(M.name)}">条目</button>
                            <button type="button" class="menu_button st-pw-mini-btn st-pw-act-jump-book" data-book="${S(M.name)}">跳转</button>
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
        ${Pt("right:traits","随身设定",`${k} / ${c.traits.length} 启用`,g)}
        ${g?"":'<button type="button" id="st_pw_add_trait_btn" class="menu_button st-pw-mini-btn">+ 添加设定</button>'}
      </div>
      ${g?"":c.traits.length===0?'<div class="st-pw-muted-hint">可添加随该 User 独立开关的补充设定片段（支持常驻或关键词触发）。</div>':`
              <div class="st-pw-compact-rows">
                ${c.traits.map((M,I)=>{const R=n.expandedTraitIdx===I,G=M.triggerMode==="keyword";return`
                      <div class="st-pw-trait-row ${M.enabled?"":"is-disabled"}" data-idx="${I}">
                        <div class="st-pw-compact-row">
                          <input type="checkbox" class="st-pw-trait-enable" data-idx="${I}" ${M.enabled?"checked":""} />
                          <button type="button" class="st-pw-mode-tag ${G?"is-keyword":"is-constant"} st-pw-trait-toggle-mode" data-idx="${I}" title="点击切换常驻 / 关键词">
                            <span class="st-pw-dot"></span>${G?"关键词":"常驻"}
                          </button>
                          <span class="st-pw-row-main-text st-pw-trait-expand" data-idx="${I}">
                            ${q(M.title||`设定 #${I+1}`)}
                            ${G&&M.keywords?`<small class="st-pw-muted"> (${q(M.keywords)})</small>`:""}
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
                                  <input type="text" class="text_pole st-pw-trait-title" data-idx="${I}" placeholder="标题" value="${S(M.title)}" />
                                  <input type="text" class="text_pole st-pw-trait-keywords" data-idx="${I}" placeholder="触发关键词（逗号分隔，仅关键词模式生效）" value="${S(M.keywords||"")}" />
                                </div>
                                <textarea class="text_pole st-pw-trait-content" data-idx="${I}" rows="4" placeholder="设定内容…">${q(M.content||"")}</textarea>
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
        ${Pt("right:binding","绑定角色卡",`已绑 ${c.boundCharacters.length} 卡`,f)}
        ${s&&!m&&(!i||!f)?`<button type="button" id="st_pw_bind_current_char_btn" class="menu_button st-pw-mini-btn" data-char="${S(s)}">+ 绑到当前角色「${q(s)}」</button>`:""}
      </div>
      ${f?"":Da(t,p,s,i)}
    </div>

    <!-- 变体克隆 & 状态快照预设 -->
    ${Fa(t,b("right:presets"))}

    <!-- 使用足迹统计 -->
    ${Wa(t,b("right:stats"),i)}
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
                <textarea id="st_pw_base_description" class="text_pole" rows="6" placeholder="发送给 AI 的基础人设描述…">${q(t.description)}</textarea>
              </div>
              <div>
                <label class="st-pw-sub-label">私密备注（仅自己可见，不发给 AI）</label>
                <textarea id="st_pw_private_note" class="text_pole" rows="6" placeholder="备注适用角色卡或剧情线…">${q(c.note)}</textarea>
              </div>
            </div>
          `}
    </div>`}
  `}function Rs(t){if(n.editorResizeObserver?.disconnect(),n.editorResizeObserver=null,!t.closest(".stn-wardrobe-resizable")||!window.matchMedia("(min-width: 1001px) and (pointer: fine)").matches)return;const e=t.querySelector("#st_pw_base_description"),a=t.querySelector(".st-pw-detail-pane");if(!e||!a)return;let s=e.style.height;n.editorResizeObserver=new MutationObserver(()=>{const r=e.style.height;if(r===s)return;const o=parseFloat(s)||0;if(s=r,!(parseFloat(r)>o)||!e.isConnected)return;const i=Math.ceil(e.getBoundingClientRect().bottom-a.getBoundingClientRect().bottom+12);i>0&&e.dispatchEvent(new CustomEvent("stm:wardrobe-editor-grow",{bubbles:!0,detail:i}))}),n.editorResizeObserver.observe(e,{attributes:!0,attributeFilter:["style"]})}function ta(t,e,a){const s=Z(),r=()=>{It({forceRight:!0}),Et({force:!0})},o=l=>{if(!l)return;if(t.classList.contains("stm-embedded-wardrobe")){n.wardrobeDetailPage=!0,n.wardrobeListRow=l,n.wardrobeListScrollers=[];for(let h=t.parentElement;h&&h!==document.body;h=h.parentElement)/(auto|scroll)/.test(getComputedStyle(h).overflowY)&&n.wardrobeListScrollers.push([h,h.scrollTop])}n.selectedAvatarId=l,n.expandedTraitIdx=null,n.savedModalDetailScrollTop=0,t.querySelector(".st-pw-detail-pane")&&(t.querySelector(".st-pw-detail-pane").scrollTop=0),Et({force:!0});const u=t.querySelector(".st-pw-detail-back");u?.getClientRects().length&&(n.wardrobeListScrollers.forEach(([h])=>{h.scrollTop=0}),u.focus({preventScroll:!0}))};t.querySelector(".st-pw-active-persona-link")?.addEventListener("click",l=>o(l.currentTarget.dataset.avatarId)),t.querySelector(".st-pw-detail-back")?.addEventListener("click",()=>{n.wardrobeDetailPage=!1,n.wardrobeDraft&&n.wardrobeDraft.desc===e?.description&&n.wardrobeDraft.note===(e?.meta.note||"")&&(n.wardrobeDraft=null),Et({force:!0}),n.wardrobeListScrollers?.forEach(([l,u])=>{l.isConnected&&(l.scrollTop=u)}),t.querySelector(".st-pw-sidebar")?.focus({preventScroll:!0})}),t.querySelectorAll(".st-pw-open-reorder").forEach(l=>{l.addEventListener("click",()=>{n.wardrobeReorderParent=l.dataset.orderParent||"",Et({force:!0}),t.querySelector(".st-pw-finish-reorder")?.focus({preventScroll:!0})})}),t.querySelector(".st-pw-finish-reorder")?.addEventListener("click",()=>{n.wardrobeReorderParent=null,Et({force:!0})});const i=t.querySelector(".st-pw-column-resize");if(i){const l=i.parentElement,u=l.querySelector(".st-pw-sidebar"),h=A=>{n.desktopSidebarWidth=Math.round(Math.max(260,Math.min(l.clientWidth-410,A))),l.style.setProperty("--st-pw-sidebar-w",`${n.desktopSidebarWidth}px`)};i.addEventListener("pointerdown",A=>{A.button===0&&(A.preventDefault(),i.setPointerCapture(A.pointerId))}),i.addEventListener("pointermove",A=>{i.hasPointerCapture(A.pointerId)&&h(A.clientX-l.getBoundingClientRect().left)}),i.addEventListener("keydown",A=>{["ArrowLeft","ArrowRight"].includes(A.key)&&(A.preventDefault(),h(u.clientWidth+(A.key==="ArrowRight"?24:-24)))})}t.querySelector(".st-pw-close-wardrobe-btn")?.addEventListener("click",()=>{t.classList.add("st-pw-hidden")}),t.querySelectorAll(".st-pw-do-self-update-btn").forEach(l=>{l.addEventListener("click",async u=>{u.stopPropagation(),await Ys()})}),t.querySelectorAll(".st-pw-dismiss-update-btn").forEach(l=>{l.addEventListener("click",u=>{u.stopPropagation(),n.updateDismissedThisSession=!0,W(),r()})}),t.querySelectorAll(".st-pw-manual-check-update-btn").forEach(l=>{l.addEventListener("click",async u=>{u.stopPropagation(),await Qs({manual:!0})})}),t.querySelector(".st-pw-refresh-host-btn")?.addEventListener("click",async()=>{await ft(),await Ge({manual:!0})}),t.querySelector(".st-pw-modal-create-btn")?.addEventListener("click",()=>{document.querySelector("#create_dummy_persona")?.click()}),t.querySelector(".st-pw-modal-upload-btn")?.addEventListener("click",async()=>{await Qe({targetAvatarId:""})}),t.querySelectorAll(".st-pw-sort-select").forEach(l=>{l.addEventListener("change",u=>{s.sortBy=u.target.value||"default",u.target.blur?.(),D(),W(),r()})}),t.querySelectorAll(".st-pw-view-seg-btn[data-view-mode]").forEach(l=>{l.addEventListener("click",u=>{u.stopPropagation();const h=l.getAttribute("data-view-mode")||"standard";s.viewMode!==h&&(s.viewMode=h,D(),W(),r())})});const c=()=>{const{characterGroups:l,customGroups:u}=Kt(a||at()),h=Gt(u),A=[];for(const L of l)A.push(L.id);for(const L of u)A.push(L.id);for(const L of h)L.kind==="parent"&&A.push(L.sectionId);return A.push("other_chars_archive","multi_char_general","ungrouped"),A};t.querySelectorAll(".st-pw-toggle-samename-btn").forEach(l=>{l.addEventListener("click",u=>{u.stopPropagation(),s.autoGroupSameName=!s.autoGroupSameName,s.autoGroupSameName&&(s.excludedAutoSameNames=[]);const h=document.querySelector("#st_pw_auto_group_samename");h&&(h.checked=!!s.autoGroupSameName),D(),W(),r();const A=Se(a||at());s.autoGroupSameName?globalThis.toastr?.success?.(A.length>0?`已开启「同名自动成组」：已自动将 ${A.length} 组同名 User 归入对应分组`:"已开启「同名自动成组」（当存在 ≥2 个同名 User 时将自动归为一组）"):globalThis.toastr?.info?.("已关闭「同名自动成组」（已手动保存的自定义分组仍保留）")})});const d=t.querySelector(".st-pw-fold-all-btn");if(d){const l=t.classList.contains("stm-embedded-wardrobe"),u=[...t.querySelectorAll(".st-pw-persona-list .st-pw-folder-toggle")],h=c(),A=u.length?u.some(P=>!!P.querySelector(":scope > .fa-chevron-down")):l&&h.some(P=>!["other_chars_archive","multi_char_general","ungrouped"].includes(P)&&!n.collapsedSections.has(P)),L=d.querySelector("span")||d;L.textContent=A?"全部收起":"全部展开",d.disabled=!u.length&&(!l||h.length<=3),!l&&n.searchQuery.trim()&&(d.disabled=!0),d.addEventListener("click",P=>{P.stopPropagation(),l&&n.searchQuery.trim()&&(n.wardrobeSearchFolding=!0);for(const O of h)A?n.collapsedSections.add(O):n.collapsedSections.delete(O);if($t(),W(),r(),l){const O=t.querySelector(".st-pw-fold-all-btn")?.closest("details");O&&(O.open=!0)}})}t.querySelectorAll(".st-pw-sync-cloud-avatars-btn").forEach(l=>{l.addEventListener("click",async u=>{u.stopPropagation(),await ft(),await Ge({manual:!0})})}),t.querySelectorAll(".st-pw-action-menu").forEach(l=>{if(l.classList.contains("st-pw-quiet-menu")){const u=l.querySelector("summary"),h=l.querySelector(".st-pw-action-menu-items");if(h&&typeof h.showPopover=="function"){h.popover="auto",h.addEventListener("toggle",U=>{U.newState==="closed"&&l.open&&(l.open=!1)});const A=window.visualViewport,L=h.classList.contains("st-pw-filter-card"),P=()=>{if(!l.isConnected||!l.open||!h.matches(":popover-open"))return;const U=u.getBoundingClientRect(),j=t.querySelector(".st-pw-wardrobe-dialog").getBoundingClientRect(),F=A?.offsetTop||0,Y=F+(A?.height||window.innerHeight),M=Math.max(8,j.left+6),I=Math.min(window.innerWidth-8,j.right-6);h.style.maxWidth=Math.max(100,I-M)+"px";const R=L?F+8:Math.max(F+6,j.top+2),G=Y-8,V=Math.max(0,G-U.bottom-4),gt=Math.max(0,U.top-R-4),pt=V<h.scrollHeight&&gt>V;h.style.maxHeight=Math.max(0,pt?gt:V)+"px";const et=h.getBoundingClientRect();h.style.left=Math.max(M,Math.min(I-et.width,U.right-et.width))+"px",h.style.top=(pt?Math.max(R,U.top-et.height-4):Math.max(R,U.bottom+4))+"px"},O=()=>{A?.removeEventListener("resize",P),A?.removeEventListener("scroll",P),window.removeEventListener("resize",P),t.wardrobePopoverCleanup===O&&(t.wardrobePopoverCleanup=null)};if(L){const U=()=>requestAnimationFrame(P);h.addEventListener("toggle",U,!0),h.addEventListener("input",U)}l.addEventListener("toggle",()=>{if(!l.isConnected)return O();if(!l.open)return h.matches(":popover-open")&&h.hidePopover(),O();t.wardrobePopoverCleanup?.(),h.showPopover(),P(),A?.addEventListener("resize",P),A?.addEventListener("scroll",P),window.addEventListener("resize",P),t.wardrobePopoverCleanup=O})}}l.addEventListener("focusout",u=>{u.relatedTarget&&!l.contains(u.relatedTarget)&&(l.open=!1)}),l.addEventListener("click",u=>{u.target.closest("button:not(:disabled)")&&(l.open=!1)}),l.addEventListener("keydown",u=>{u.key!=="Escape"||!l.open||(u.preventDefault(),l.open=!1,l.querySelector("summary")?.focus())})}),t.querySelectorAll(".st-pw-scan-history-btn").forEach(l=>{l.addEventListener("click",async u=>{u.stopPropagation();const h=l.closest("details");h&&(h.open=!1),await ya()})});const m=t.querySelector(".st-pw-rename-persona-btn");e&&m&&m.addEventListener("click",async()=>{m.disabled=!0;try{const l=(await se("重命名人设",e.name))?.trim();if(!l||l===e.name)return;await ts(e.avatarId,l),ge("success","已重命名人设")}catch(l){ge("error",l instanceof Error?l.message:"人设改名失败，请重试。")}finally{m.disabled=!1,H()}}),t.querySelectorAll(".st-pw-delete-persona-btn").forEach(l=>{l.addEventListener("click",async()=>{const u=l.getAttribute("data-avatar-id");u&&await La(u)})}),t.querySelectorAll(".st-pw-copy-persona-file").forEach(l=>{l.addEventListener("click",async()=>{try{await navigator.clipboard.writeText(l.dataset.avatarId),ge("success","已复制头像文件名")}catch{ge("warning","未能复制头像文件名")}})}),t.querySelectorAll(".st-pw-export-persona-btn").forEach(l=>{l.addEventListener("click",async u=>{u.stopPropagation();const h=l.getAttribute("data-avatar-id")||e?.avatarId||"";h&&await Je([h])})}),t.querySelectorAll(".st-pw-import-share-pack-btn").forEach(l=>{l.addEventListener("click",u=>{u.stopPropagation(),Ls()})}),t.querySelectorAll(".st-pw-right-block-toggle").forEach(l=>{l.addEventListener("click",u=>{u.stopPropagation();const h=l.getAttribute("data-block-id");if(h){if(t.classList.contains("stm-embedded-wardrobe")){const A=n.wardrobeExpandedBlocks??=new Set;A.has(h)?A.delete(h):A.add(h)}else ms(h);r()}})}),t.querySelectorAll(".st-pw-toggle-all-bound-chars").forEach(l=>{l.addEventListener("click",u=>{u.stopPropagation();const h=l.getAttribute("data-avatar-id")||e?.avatarId||"";h&&(n.expandedBoundCharsForAvatar.has(h)?n.expandedBoundCharsForAvatar.delete(h):n.expandedBoundCharsForAvatar.add(h),W(),r())})}),t.querySelectorAll(".st-pw-clear-persona-chars-btn").forEach(l=>{l.addEventListener("click",async u=>{u.stopPropagation();const h=l.getAttribute("data-avatar-id")||e?.avatarId||"";h&&await _s(h)})}),t.querySelectorAll(".st-pw-change-avatar-btn").forEach(l=>{l.addEventListener("click",async u=>{u.stopPropagation();const h=l.getAttribute("data-avatar-id")||e?.avatarId||"";h&&await Qe({targetAvatarId:h})})}),t.querySelector(".st-pw-preview-active-prompt-btn")?.addEventListener("click",async()=>{await Os()});const p=t.querySelector("#st_pw_search_input");let b=!1;const f=l=>{const u=l.selectionStart;Et({force:!0});const h=t.querySelector("#st_pw_search_input");h&&(h.focus({preventScroll:!0}),typeof u=="number"&&h.setSelectionRange(u,u))};if(p?.addEventListener("compositionstart",()=>{b=!0}),p?.addEventListener("compositionend",l=>{b=!1,n.searchQuery=l.target.value,f(l.target)}),p?.addEventListener("input",l=>{n.searchQuery=l.target.value,!(b||l.isComposing)&&(n.wardrobeSearchFolding=!1,f(l.target))}),t.querySelectorAll(".st-pw-filter-pill[data-filter], [data-pw-filter-choice]").forEach(l=>{l.addEventListener("click",()=>{n.activeFilter=l.dataset.pwFilterChoice||l.dataset.filter||"all",r()})}),t.querySelectorAll(".st-pw-char-filter-select").forEach(l=>{l.addEventListener("change",u=>{n.activeFilter=u.target.value||"all",u.target.blur?.(),r()})}),t.querySelectorAll(".st-pw-folder-toggle").forEach(l=>{l.addEventListener("click",()=>{const u=l.getAttribute("data-section-id");u&&(n.collapsedSections.has(u)?n.collapsedSections.delete(u):n.collapsedSections.add(u),$t(),r())})}),t.querySelector("#st_pw_create_char_group_select, #st_pw_inline_char_group_select")?.addEventListener("change",l=>{const u=l.target.value;l.target.value="",u&&Lt({mode:"edit_character",targetName:u,preselectedIds:e?[e.avatarId]:[]})}),t.querySelector(".st-pw-open-character-picker")?.addEventListener("click",l=>{const u=l.currentTarget.closest("details");u&&(u.open=!1);const h=Qt(),A=At()?.name||"",L=document.createElement("dialog");L.className="st-pw-character-picker",L.setAttribute("aria-label","选择要绑定人设的角色"),L.innerHTML=`
      <div class="st-pw-character-picker-header">
        <strong>选择要绑定人设的角色</strong>
        <button type="button" class="st-pw-quiet-icon" data-close aria-label="关闭" autofocus><i class="fa-solid fa-xmark" aria-hidden="true"></i></button>
      </div>
      <div class="st-pw-character-picker-search"><input type="search" aria-label="搜索角色" placeholder="搜索角色…" autocomplete="off"></div>
      <div class="st-pw-character-picker-list">
        ${h.map(M=>`<button type="button" data-pw-bind-char="${S(M.name)}">${q(M.name===A?"当前角色："+M.name:M.name)}</button>`).join("")}
        <div class="st-pw-character-picker-empty" role="status" ${h.length?"hidden":""}>没有找到角色</div>
      </div>`,t.append(L);const P=L.querySelector(".st-pw-character-picker-list"),O=[...L.querySelectorAll("[data-pw-bind-char]")];let U=!1;L.addEventListener("close",()=>{L.remove(),U||u?.querySelector("summary")?.focus({preventScroll:!0})},{once:!0}),L.querySelector("[data-close]").addEventListener("click",()=>L.close()),L.addEventListener("click",M=>{M.target===L&&L.close()}),L.querySelector("input").addEventListener("input",M=>{const I=M.target.value.trim().toLowerCase();let R=!1;for(const G of O)G.hidden=!G.dataset.pwBindChar.toLowerCase().includes(I),G.hidden||(R=!0);P.querySelector('[role="status"]').hidden=R,P.scrollTop=0}),P.addEventListener("click",M=>{const I=M.target.closest("[data-pw-bind-char]");I&&(U=!0,L.close(),Lt({mode:"edit_character",targetName:I.dataset.pwBindChar,preselectedIds:e?[e.avatarId]:[]}))}),L.showModal();const j=window.visualViewport,F=()=>{if(!L.open)return;const M=j?.height||window.innerHeight;L.style.setProperty("--pw-picker-height",M+"px"),L.style.setProperty("--pw-picker-top",(j?.offsetTop||0)+"px")};F(),j?.addEventListener("resize",F),j?.addEventListener("scroll",F);const Y=()=>{j?.removeEventListener("resize",F),j?.removeEventListener("scroll",F),t.wardrobeCharacterPickerCleanup===Y&&(t.wardrobeCharacterPickerCleanup=null)};t.wardrobeCharacterPickerCleanup=Y,L.addEventListener("close",Y,{once:!0})}),t.querySelectorAll("[data-pw-sort-choice]").forEach(l=>{l.addEventListener("click",()=>{s.sortBy=l.dataset.pwSortChoice||"default",D(),W(),r()})}),t.querySelectorAll(".st-pw-choice-search").forEach(l=>{l.addEventListener("input",()=>{const u=l.value.trim().toLowerCase();l.parentElement.querySelectorAll("button").forEach(h=>{h.hidden=!h.textContent.toLowerCase().includes(u)})})}),t.querySelectorAll(".st-pw-choice").forEach(l=>{l.addEventListener("toggle",()=>{l.open&&l.closest(".st-pw-action-menu-items")?.querySelectorAll(".st-pw-choice[open]").forEach(u=>{u!==l&&(u.open=!1)})})}),t.querySelectorAll(".st-pw-open-batch-char").forEach(l=>{l.addEventListener("click",u=>{u.stopPropagation();const h=l.getAttribute("data-char-name");h&&Lt({mode:"edit_character",targetName:h})})}),t.querySelectorAll(".st-pw-open-batch-group").forEach(l=>{l.addEventListener("click",u=>{u.stopPropagation();const h=l.getAttribute("data-group-name");h&&Lt({mode:"edit_group",targetName:h})})}),t.querySelectorAll(".st-pw-close-batch").forEach(l=>{l.addEventListener("click",()=>{n.batchAssignTarget=null,r()})}),t.querySelectorAll(".st-pw-batch-check").forEach(l=>{l.addEventListener("change",u=>{const h=u.target.getAttribute("data-target-type"),A=u.target.getAttribute("data-target-name"),L=u.target.getAttribute("data-avatar-id");if(!(!A||!L)){if(h==="character")u.target.checked?Tt(L,A):Jt(L,A);else if(h==="group"){const P=ot(L);u.target.checked?Vt(P,A):ne(P,A),D(),r()}}})}),t.querySelector(".st-pw-add-group-btn, .st-pw-inline-add-group-btn")?.addEventListener("click",()=>{Lt({mode:"create_group"})}),t.querySelectorAll(".st-pw-add-subgroup-btn").forEach(l=>{l.addEventListener("click",u=>{u.stopPropagation();const h=l.getAttribute("data-parent-name")||"";Lt({mode:"create_group",presetParent:h})})}),t.querySelectorAll(".st-pw-move-parent-group-btn").forEach(l=>{l.addEventListener("click",u=>{u.stopPropagation();const h=l.getAttribute("data-parent-name"),A=l.getAttribute("data-move-dir");h&&A&&fa(h,u.shiftKey&&A==="up"?"top":A)})}),t.querySelectorAll(".st-pw-rename-parent-group-btn").forEach(l=>{l.addEventListener("click",u=>{u.stopPropagation();const h=l.getAttribute("data-parent-name");h&&Us(h)})}),t.querySelectorAll(".st-pw-delete-parent-group-btn").forEach(l=>{l.addEventListener("click",async u=>{u.stopPropagation();const h=l.getAttribute("data-parent-name");if(!h||!await St(`删除大类文件夹「${h}」`,`将移除「${h}」及其下属全部子分组，组内 User 本身不会被删除（所属的其他分组不受影响）。`))return;const A=L=>rt(L).parent===h;s.groups=(s.groups||[]).filter(L=>!A(L));for(const L of Object.values(s.profiles)){if(!L)continue;const P=nt(L);P.some(A)&&Wt(L,P.filter(O=>!A(O)))}(n.activeFilter===`gparent:${h}`||n.activeFilter===`group:${h}`||n.activeFilter.startsWith(`group:${h}/`))&&(n.activeFilter="all"),W(),D(),r()})}),t.querySelectorAll(".st-pw-move-group-btn").forEach(l=>{l.addEventListener("click",u=>{u.stopPropagation();const h=l.getAttribute("data-group-name"),A=l.getAttribute("data-move-dir");h&&A&&bs(h,u.shiftKey&&A==="up"?"top":A)})}),t.querySelectorAll(".st-pw-rename-group-btn").forEach(l=>{l.addEventListener("click",u=>{u.stopPropagation();const h=l.getAttribute("data-group-name");h&&Lt({mode:"edit_group_meta",targetName:h})})}),t.querySelectorAll(".st-pw-delete-group-btn").forEach(l=>{l.addEventListener("click",async u=>{u.stopPropagation();const h=l.getAttribute("data-group-name");if(h&&await St(`删除自定义分组「${h}」`,"组内 User 本身不会被删除，仅从该分组移出（其他所属分组不受影响）。")){s.groups=s.groups.filter(A=>A!==h);for(const A of Object.values(s.profiles))A&&ne(A,h);if(s.autoGroupSameName){Array.isArray(s.excludedAutoSameNames)||(s.excludedAutoSameNames=[]);const A=rt(h);for(const L of[h.toLowerCase(),(A.child||A.fullName).toLowerCase()])L&&!s.excludedAutoSameNames.includes(L)&&s.excludedAutoSameNames.push(L)}n.activeFilter===`group:${h}`&&(n.activeFilter="all"),W(),D(),r()}})}),t.querySelectorAll(".st-pw-toggle-multi-btn").forEach(l=>{l.addEventListener("click",u=>{u.stopPropagation(),n.multiSelectMode=!n.multiSelectMode,n.multiSelectMode||(n.multiSelectedIds.clear(),n.lastMultiClickedAvatarId=""),W(),r()})}),t.querySelectorAll(".st-pw-multi-exit").forEach(l=>{l.addEventListener("click",u=>{u.stopPropagation(),n.multiSelectMode=!1,n.multiSelectedIds.clear(),n.lastMultiClickedAvatarId="",W(),r()})}),t.querySelectorAll(".st-pw-multi-select-visible").forEach(l=>{l.addEventListener("click",u=>{u.stopPropagation(),t.querySelectorAll(".st-pw-persona-list .st-pw-persona-item[data-avatar-id]").forEach(h=>{const A=h.getAttribute("data-avatar-id");A&&n.multiSelectedIds.add(A)}),de()})}),t.querySelectorAll(".st-pw-multi-invert-visible").forEach(l=>{l.addEventListener("click",u=>{u.stopPropagation();const h=new Set;t.querySelectorAll(".st-pw-persona-list .st-pw-persona-item[data-avatar-id]").forEach(A=>{const L=A.getAttribute("data-avatar-id");!L||h.has(L)||(h.add(L),n.multiSelectedIds.has(L)?n.multiSelectedIds.delete(L):n.multiSelectedIds.add(L))}),de()})}),t.querySelectorAll(".st-pw-multi-clear").forEach(l=>{l.addEventListener("click",u=>{u.stopPropagation(),n.multiSelectedIds.clear(),n.lastMultiClickedAvatarId="",de()})}),t.querySelectorAll(".st-pw-multi-select-section").forEach(l=>{l.addEventListener("click",u=>{u.stopPropagation();const h=l.closest(".st-pw-folder-section");if(!h)return;const A=Array.from(h.querySelectorAll(".st-pw-persona-item[data-avatar-id]")).map(P=>P.getAttribute("data-avatar-id")).filter(Boolean);if(A.length===0)return;const L=A.every(P=>n.multiSelectedIds.has(P));for(const P of A)L?n.multiSelectedIds.delete(P):n.multiSelectedIds.add(P);de()})}),t.querySelectorAll("[data-pw-bulk-gate]").forEach(l=>{l.addEventListener("click",u=>{n.multiSelectedIds.size||u.preventDefault()})}),t.querySelectorAll("[data-pw-multi-kind]").forEach(l=>{l.addEventListener("click",async()=>{if(!Ht().length)return;const u=l.dataset.pwMultiValue;l.dataset.pwMultiKind==="group"?await ka(u):l.dataset.pwMultiKind==="character"?await Aa(u):l.dataset.pwMultiKind==="book"&&await Ca(u)})}),t.querySelectorAll(".st-pw-multi-group-select").forEach(l=>{l.addEventListener("change",async u=>{const h=u.target.value;u.target.value="",u.target.blur?.(),h&&await ka(h)})}),t.querySelectorAll(".st-pw-multi-char-select").forEach(l=>{l.addEventListener("change",async u=>{const h=u.target.value;u.target.value="",u.target.blur?.(),h&&await Aa(h)})}),t.querySelectorAll(".st-pw-multi-book-select").forEach(l=>{l.addEventListener("change",async u=>{const h=u.target.value;u.target.value="",u.target.blur?.(),h&&await Ca(h)})}),t.querySelectorAll(".st-pw-multi-fav-on").forEach(l=>{l.addEventListener("click",u=>{u.stopPropagation(),Ea(!0)})}),t.querySelectorAll(".st-pw-multi-fav-off").forEach(l=>{l.addEventListener("click",u=>{u.stopPropagation(),Ea(!1)})}),t.querySelectorAll(".st-pw-multi-export").forEach(l=>{l.addEventListener("click",async u=>{u.stopPropagation();const h=Ht();h.length>0&&await Je(h)})}),t.querySelectorAll(".st-pw-multi-delete").forEach(l=>{l.addEventListener("click",async u=>{u.stopPropagation(),await La()})}),t.querySelectorAll(".st-pw-persona-item").forEach(l=>{l.addEventListener("click",u=>{if(u.target.closest(".st-pw-fav-btn")||u.target.closest(".st-pw-use-persona-btn"))return;const h=l.getAttribute("data-avatar-id");if(h){if(n.multiSelectMode){const A=!n.multiSelectedIds.has(h);if(u.shiftKey&&n.lastMultiClickedAvatarId&&n.lastMultiClickedAvatarId!==h){const L=Array.from(t.querySelectorAll(".st-pw-persona-list .st-pw-persona-item[data-avatar-id]")),P=L.findIndex(U=>U.getAttribute("data-avatar-id")===n.lastMultiClickedAvatarId),O=L.findIndex(U=>U.getAttribute("data-avatar-id")===h);if(P!==-1&&O!==-1){const[U,j]=P<O?[P,O]:[O,P];for(let F=U;F<=j;F++){const Y=L[F].getAttribute("data-avatar-id");Y&&(A?n.multiSelectedIds.add(Y):n.multiSelectedIds.delete(Y))}}}A?n.multiSelectedIds.add(h):n.multiSelectedIds.delete(h),n.lastMultiClickedAvatarId=h,de();return}t.id==="stm_pw_wardrobe_modal"&&o(h)}})}),t.querySelectorAll(".st-pw-fav-btn").forEach(l=>{l.addEventListener("click",u=>{u.stopPropagation();const h=l.getAttribute("data-avatar-id");if(!h)return;const A=ot(h);A.favorite=!A.favorite,D(),r()})}),t.querySelectorAll(".st-pw-use-persona-btn, .st-pw-detail-switch-btn").forEach(l=>{l.addEventListener("click",async u=>{u.stopPropagation();const h=l.getAttribute("data-avatar-id");h&&(n.selectedAvatarId=h,await pe(h))})}),t.querySelectorAll(".st-pw-act-jump-book").forEach(l=>{l.addEventListener("click",()=>{const u=l.getAttribute("data-book");Ce(u,{fromWardrobeModal:!0})})}),t.querySelectorAll(".st-pw-act-popup-book").forEach(l=>{l.addEventListener("click",()=>{const u=l.getAttribute("data-book");Is(u)})}),!e)return;const $=e.meta,g=l=>{if(l){if(l==="__new__"){Lt({mode:"create_group",preselectedIds:[e.avatarId]});return}else if(l==="__clear_all__")Wt($,[]);else{const u=l.replace(/^add:/,"").trim();if(!u)return;s.groups.includes(u)||s.groups.push(u),Vt($,u)}W(),D(),r()}};t.querySelector("#st_pw_detail_group")?.addEventListener("change",l=>{const u=l.target.value;l.target.value="",g(u)}),t.querySelectorAll("[data-pw-detail-group]").forEach(l=>{l.addEventListener("click",()=>g(l.dataset.pwDetailGroup))}),t.querySelectorAll(".st-pw-group-chip-remove").forEach(l=>{l.addEventListener("click",u=>{u.stopPropagation();const h=l.getAttribute("data-group");h&&(ne($,h),W(),D(),r())})}),t.querySelectorAll(".st-pw-group-chip-jump").forEach(l=>{l.addEventListener("click",()=>{const u=l.getAttribute("data-group");u&&(n.activeFilter=`group:${u}`,n.collapsedSections.delete(`group:${u}`),$t(),r())})});const C=t.querySelector(".st-pw-persona-tag-input"),y=t.querySelector(".st-pw-persona-add-tag"),k=t.querySelector(".st-pw-persona-tag-list");if(C&&y&&k){let l;const u=()=>{k.innerHTML=Ha($.tags)},h=(A,L=!1)=>{if(C.hidden)return;clearTimeout(l);const P=C.value;C.value="",P.trim()&&($.tags=[...new Set([...$.tags,...P.split(/[,，]/).map(U=>U.trim()).filter(Boolean)])],D(),W());const O=()=>{!C.isConnected||document.activeElement===C||(C.hidden=!0,y.setAttribute("aria-expanded","false"),u())};L?l=setTimeout(O,240):O()};y.addEventListener("click",()=>{clearTimeout(l),C.hidden=!1,y.setAttribute("aria-expanded","true"),C.focus()}),C.addEventListener("blur",()=>h(!0,!0)),C.addEventListener("keydown",A=>{A.isComposing||!["Enter","Escape"].includes(A.key)||(A.preventDefault(),A.stopPropagation(),A.key==="Escape"&&(C.value=""),C.blur())}),k.addEventListener("click",A=>{const L=A.target.closest(".st-pw-remove-persona-tag");L&&($.tags=$.tags.filter(P=>P!==L.dataset.tag),D(),W(),u())})}t.querySelector("#st_pw_detail_tags")?.addEventListener("change",l=>{$.tags=l.target.value.split(/[,，]/).map(u=>u.trim()).filter(Boolean),D(),r()}),t.querySelector("#st_pw_bind_current_char_btn")?.addEventListener("click",async l=>{const u=l.currentTarget.getAttribute("data-char");u&&await Tt(e.avatarId,u)});const v=async l=>{if(!l)return;const u=l==="__custom__"?await se("手动输入角色卡名称","",{placeholder:"输入要绑定的角色卡名称…"})||"":l;u.trim()&&await Tt(e.avatarId,u.trim())};t.querySelector("#st_pw_bind_char_select")?.addEventListener("change",l=>{const u=l.target.value;l.target.value="",v(u)}),t.querySelectorAll("[data-pw-detail-bind-char]").forEach(l=>{l.addEventListener("click",()=>{const u=l.closest("details");u&&(u.open=!1),v(l.dataset.pwDetailBindChar)})}),t.querySelectorAll(".st-pw-chip-remove").forEach(l=>{l.addEventListener("click",()=>{const u=l.getAttribute("data-char");u&&Jt(e.avatarId,u)})}),t.querySelectorAll(".st-pw-char-chip-jump").forEach(l=>{l.addEventListener("click",()=>{const u=l.getAttribute("data-char");u&&(n.activeFilter=`char:${u}`,r())})}),t.querySelector("#st_pw_primary_book_select")?.addEventListener("change",l=>{const u=l.target.value;ke(e.avatarId,{lorebook:u})}),t.querySelector("#st_pw_add_extra_book_btn")?.addEventListener("click",()=>{const l=t.querySelector("#st_pw_add_extra_book_select")?.value?.trim();l&&($.extraWorldbooks.some(u=>u.name===l)||($.extraWorldbooks.push({name:l,enabled:!0}),D(),r()))}),t.querySelectorAll(".st-pw-toggle-extra-book").forEach(l=>{l.addEventListener("change",u=>{const h=Number(u.target.getAttribute("data-idx"));$.extraWorldbooks[h]&&($.extraWorldbooks[h].enabled=u.target.checked,D(),r())})}),t.querySelectorAll(".st-pw-remove-extra-book").forEach(l=>{l.addEventListener("click",()=>{const u=Number(l.getAttribute("data-idx"));$.extraWorldbooks.splice(u,1),D(),r()})}),t.querySelector("#st_pw_add_trait_btn")?.addEventListener("click",()=>{$.traits.push({id:`trait_${Date.now()}`,title:`设定 #${$.traits.length+1}`,content:"",enabled:!0,triggerMode:"always",keywords:""}),n.expandedTraitIdx=$.traits.length-1,D(),r()}),t.querySelectorAll(".st-pw-trait-enable").forEach(l=>{l.addEventListener("change",u=>{const h=Number(u.target.getAttribute("data-idx"));$.traits[h]&&($.traits[h].enabled=u.target.checked,D(),r())})}),t.querySelectorAll(".st-pw-trait-toggle-mode").forEach(l=>{l.addEventListener("click",()=>{const u=Number(l.getAttribute("data-idx"));$.traits[u]&&($.traits[u].triggerMode=$.traits[u].triggerMode==="keyword"?"always":"keyword",n.expandedTraitIdx=u,D(),r())})}),t.querySelectorAll(".st-pw-trait-expand").forEach(l=>{l.addEventListener("click",()=>{const u=Number(l.getAttribute("data-idx"));n.expandedTraitIdx=n.expandedTraitIdx===u?null:u,r()})}),t.querySelectorAll(".st-pw-trait-title").forEach(l=>{l.addEventListener("change",u=>{const h=Number(u.target.getAttribute("data-idx"));$.traits[h]&&($.traits[h].title=u.target.value.trim(),D(),r())})}),t.querySelectorAll(".st-pw-trait-keywords").forEach(l=>{l.addEventListener("change",u=>{const h=Number(u.target.getAttribute("data-idx"));$.traits[h]&&($.traits[h].keywords=u.target.value,D())})}),t.querySelectorAll(".st-pw-trait-content").forEach(l=>{l.addEventListener("change",u=>{const h=Number(u.target.getAttribute("data-idx"));$.traits[h]&&($.traits[h].content=u.target.value,D())})}),t.querySelectorAll(".st-pw-trait-delete").forEach(l=>{l.addEventListener("click",()=>{const u=Number(l.getAttribute("data-idx"));$.traits.splice(u,1),n.expandedTraitIdx===u&&(n.expandedTraitIdx=null),D(),r()})});const w=t.querySelector(".st-pw-profile-editor"),_=t.querySelector("#st_pw_base_description"),E=t.querySelector("#st_pw_private_note");if(w&&_&&E){const l=()=>{n.wardrobeDraft={id:e.avatarId,noteTab:_.hidden,desc:_.value,note:E.value}};w.querySelectorAll("[data-st-pw-editor-tab]").forEach(u=>{u.addEventListener("click",()=>{const h=u.dataset.stPwEditorTab==="note";_.hidden=h,E.hidden=!h,w.querySelectorAll("[data-st-pw-editor-tab]").forEach(A=>{A.setAttribute("aria-pressed",String(A===u))}),l()})}),_.addEventListener("input",l),E.addEventListener("input",l)}t.querySelector("#st_pw_save_base_desc_btn")?.addEventListener("click",async l=>{const u=t.querySelector("#st_pw_base_description")?.value??"",h=t.querySelector("#st_pw_private_note")?.value??"",A=l.currentTarget;A.disabled=!0;try{if(!await ke(e.avatarId,{description:u})){globalThis.toastr?.error?.("人设描述未保存，请重试");return}$.note=h,D(),globalThis.toastr?.success?.("已保存")}finally{A.disabled=!1}}),w||t.querySelector("#st_pw_private_note")?.addEventListener("change",l=>{$.note=l.target.value,D()}),t.querySelector(".st-pw-save-preset-btn")?.addEventListener("click",async()=>{const l=`状态 #${($.presets?.length||0)+1}`,u=await se("保存状态快照预设",l,{subtitle:"例如：日常态 / 战斗态 / IF线"});if(!u||!u.trim())return;const h=await Ia(e,u.trim());h&&($.presets.push(h),$.activePresetId=h.id,D(),r(),globalThis.toastr?.success?.(`已保存状态快照「${h.name}」`))}),t.querySelector(".st-pw-clone-variant-btn")?.addEventListener("click",async()=>{await Ke(e)}),t.querySelectorAll(".st-pw-apply-preset-btn").forEach(l=>{l.addEventListener("click",async u=>{u.stopPropagation();const h=l.getAttribute("data-preset-id");h&&await Ae(e,h)})}),t.querySelectorAll(".st-pw-overwrite-preset-btn").forEach(l=>{l.addEventListener("click",async u=>{u.stopPropagation();const h=l.getAttribute("data-preset-id"),A=$.presets.findIndex(O=>O.id===h);if(A===-1)return;const L=$.presets[A],P=await Ia(e,L.name,L.id);P&&($.presets[A]=P,$.activePresetId=P.id,D(),r(),globalThis.toastr?.success?.(`已用当前状态更新快照「${P.name}」`))})}),t.querySelectorAll(".st-pw-preset-to-variant-btn").forEach(l=>{l.addEventListener("click",async u=>{u.stopPropagation();const h=l.getAttribute("data-preset-id"),A=$.presets.find(L=>L.id===h);A&&await Ke(e,{fromPreset:A})})}),t.querySelectorAll(".st-pw-delete-preset-btn").forEach(l=>{l.addEventListener("click",async u=>{u.stopPropagation();const h=l.getAttribute("data-preset-id"),A=$.presets.find(L=>L.id===h);A&&await St("删除状态快照",`确定删除状态快照「${A.name}」吗？`)&&($.presets=$.presets.filter(L=>L.id!==h),$.activePresetId===h&&($.activePresetId=""),D(),r())})}),t.querySelectorAll(".st-pw-toggle-stats-detail-btn").forEach(l=>{l.addEventListener("click",u=>{u.stopPropagation(),n.showStatsDetail=!n.showStatsDetail,r()})}),t.querySelectorAll(".st-pw-reset-user-stats-btn").forEach(l=>{l.addEventListener("click",async u=>{u.stopPropagation(),await St("清空使用统计记录",`确定清空「${e.name}」的使用统计记录吗？`)&&($.usageStats={chats:{},extraLiveMs:0},D(),r())})})}async function Os(){const t=at().find(o=>o.isActive);let e=[];try{e=J().chat||[]}catch{}const{blocks:a,summary:s}=await Pa(e);let r=document.querySelector("#st_pw_preview_modal");r||(r=document.createElement("div"),r.id="st_pw_preview_modal",r.className="st-pw-modal-backdrop",document.body.appendChild(r)),Bt(r),r.classList.remove("st-pw-hidden"),r.innerHTML=`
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
                  ${s.map(o=>`<li><strong>${q(o.book?`[${o.book}] ${o.title}`:o.title)}</strong> <span class="st-pw-muted">(${q(o.reason)})</span></li>`).join("")}
                </ul>
                <pre class="st-pw-code-preview">${q(a.join(`

`))}</pre>
              `}
        </div>
      </div>
    </div>
  `,r.querySelector(".st-pw-close-preview-btn")?.addEventListener("click",()=>{r.classList.add("st-pw-hidden")})}function Ba(t,e,a,s,r,o,i=!1){const c=Z().sortBy||"default";let d=n.activeFilter;const m=i?{global:w=>!w.isLukerCharacterOnly,dedicated:w=>w.isLukerCharacterOnly,fav:w=>w.meta.favorite,chatted:w=>{const _=kt(w.avatarId);return _.chatCount>0||_.durationMs>0}}[d]:null;if(m){t=t.filter(m);const w=new Set(t.map(l=>l.avatarId)),_=l=>w.has(l.avatarId),E=l=>l.map(u=>({...u,members:u.members.filter(_)})).filter(u=>u.members.length);a=E(a),s=E(s),r=r.filter(_),d="all"}const p=!o||i&&n.wardrobeSearchFolding;if(d==="fav"){const w=lt(t.filter(_=>_.meta.favorite&&bt(_,o)),c);return w.length?`<div class="st-pw-flat-list-body">${w.map(_=>Ct(_,e)).join("")}</div>`:'<div class="st-pw-empty-state">暂无收藏的 User</div>'}if(d==="global"){const w=lt(t.filter(_=>!_.isLukerCharacterOnly&&bt(_,o)),c);return w.length?`<div class="st-pw-flat-list-body">${w.map(_=>Ct(_,e)).join("")}</div>`:'<div class="st-pw-empty-state">无匹配的全局人设</div>'}if(d==="dedicated"){const w=lt(t.filter(_=>_.isLukerCharacterOnly&&bt(_,o)),c);return w.length?`<div class="st-pw-flat-list-body">${w.map(_=>Ct(_,e)).join("")}</div>`:'<div class="st-pw-empty-state">无匹配的卡内专属人设</div>'}if(d==="chatted"){const w=lt(t.filter(_=>{const E=kt(_.avatarId);return(E.chatCount>0||E.durationMs>0)&&bt(_,o)}),c);return w.length?`<div class="st-pw-flat-list-body">${w.map(_=>Ct(_,e)).join("")}</div>`:'<div class="st-pw-empty-state">暂无有聊天记录的 User，可在左侧列表工具点「扫描统计」回溯</div>'}const b=[],f=new Map;for(const w of a)if(!w.isCurrentChar&&w.members.length===1){const _=w.members[0].avatarId;f.set(_,(f.get(_)||0)+1)}const $=new Map,g=(w,{isNested:_=!1}={})=>{const E=n.batchAssignTarget?.type==="character"&&n.batchAssignTarget?.name.toLowerCase()===w.name.toLowerCase(),l=lt(w.members.filter(h=>bt(h,o)),c);if(o&&l.length===0)return"";const u=p&&n.collapsedSections.has(w.id);return`
      <div class="st-pw-folder-section ${_?"st-pw-subfolder-section":""}" data-section-id="${S(w.id)}">
        <div class="st-pw-folder-header">
          <div class="st-pw-folder-title-wrap st-pw-folder-toggle" data-section-id="${S(w.id)}">
            <i class="fa-solid fa-chevron-${u?"right":"down"} st-pw-folder-arrow"></i>
            ${w.avatarUrl?`<img class="st-pw-folder-char-avatar" src="${S(w.avatarUrl)}" loading="lazy" decoding="async" alt="" onerror="this.style.display='none'" />`:'<i class="fa-solid fa-user-tag st-pw-folder-icon"></i>'}
            <span class="st-pw-folder-name" title="${S(w.name)}">${q(w.name)}</span>
            <span class="st-pw-folder-count">${w.members.length}</span>
            ${w.isCurrentChar?'<span class="st-pw-tiny-tag">当前角色</span>':""}
          </div>
          <div class="st-pw-folder-actions">
            ${n.multiSelectMode&&!u&&l.length>0?'<button type="button" class="st-pw-link-btn st-pw-multi-select-section" title="全选或取消本组所有可见人设">全选本组</button>':""}
            <button type="button" class="st-pw-icon-btn st-pw-open-batch-char" data-char-name="${S(w.name)}" title="勾选/管理绑定到此角色下的多个 User">
              <i class="fa-solid fa-user-plus"></i>
            </button>
          </div>
        </div>
        ${E?Oa("character",w.name,t):""}
        ${u?"":`<div class="st-pw-folder-body">${l.length?l.map(h=>Ct(h,e)).join(""):'<div class="st-pw-muted-hint">无匹配项</div>'}</div>`}
      </div>
    `},C=[],y=new Set;let k=0;for(const w of a){if(d!=="all"&&d!==w.id)continue;if(d===w.id||w.isCurrentChar){const E=g(w,{isNested:!1});E&&b.push(E);continue}if(!(n.batchAssignTarget?.type==="character"&&n.batchAssignTarget?.name.toLowerCase()===w.name.toLowerCase())&&w.members.length===1&&(f.get(w.members[0].avatarId)||0)>=3){const E=w.members[0];$.set(E.avatarId,E);continue}const _=g(w,{isNested:!0});if(_){C.push(_),k++;for(const E of w.members)y.add(E.avatarId)}}if(d==="all"&&$.size>0){const w=lt([...$.values()].filter(_=>nt(_.meta).length===0&&bt(_,o)),c);if(w.length>0){const _=p&&n.collapsedSections.has("multi_char_general");for(const E of w)y.add(E.avatarId);k++,C.push(`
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
          ${_?"":`<div class="st-pw-folder-body">${w.map(E=>Ct(E,e)).join("")}</div>`}
        </div>
      `)}}if(d==="all"&&C.length>0){const w=p&&n.collapsedSections.has("other_chars_archive");b.push(`
      <div class="st-pw-folder-section st-pw-parent-folder-section st-pw-char-archive-section" data-section-id="other_chars_archive">
        <div class="st-pw-folder-header">
          <div class="st-pw-folder-title-wrap st-pw-folder-toggle" data-section-id="other_chars_archive">
            <i class="fa-solid fa-chevron-${w?"right":"down"} st-pw-folder-arrow"></i>
            <i class="fa-solid fa-masks-theater st-pw-folder-icon"></i>
            <span class="st-pw-folder-name">其他角色绑定</span>
            <span class="st-pw-folder-count">${y.size}</span>
            <span class="st-pw-tiny-tag">${k}组</span>
          </div>
        </div>
        ${w?"":`<div class="st-pw-subfolders-wrap">${C.join("")}</div>`}
      </div>
    `)}const v=(w,{displayTitle:_=w.name,isSubfolder:E=!1,idx:l=0,total:u=1,allowReorder:h=!1}={})=>{const A=lt(w.members.filter(O=>bt(O,o)),c);if(o&&A.length===0)return"";const L=p&&n.collapsedSections.has(w.id),P=n.batchAssignTarget?.type==="group"&&n.batchAssignTarget?.name===w.name;return`
      <div class="st-pw-folder-section ${E?"st-pw-subfolder-section":""}" data-section-id="${S(w.id)}">
        <div class="st-pw-folder-header">
          <div class="st-pw-folder-title-wrap st-pw-folder-toggle" data-section-id="${S(w.id)}">
            <i class="fa-solid fa-chevron-${L?"right":"down"} st-pw-folder-arrow"></i>
            <i class="fa-${w.isSameNameGroup?"solid fa-user-group":E?"solid fa-folder-tree":"regular fa-folder"} st-pw-folder-icon"></i>
            <span class="st-pw-folder-name" title="${S(_)}">${q(_)}</span>
            <span class="st-pw-folder-count">${w.members.length}</span>
            ${w.isSameNameGroup?'<span class="st-pw-tiny-tag st-pw-samename-tag" title="同名 User 自动聚合分组">同名</span>':""}
          </div>
          <div class="st-pw-folder-actions">
            ${n.multiSelectMode&&!L&&A.length>0?'<button type="button" class="st-pw-link-btn st-pw-multi-select-section" title="全选或取消本组所有可见人设">全选本组</button>':""}
            ${i&&n.multiSelectMode?"":i?me("分组操作："+_,`
              <button type="button" class="st-pw-open-reorder" data-order-parent="${S(E?rt(w.name).parent:"")}"><i aria-hidden="true" class="fa-solid fa-arrows-up-down"></i><span>调整分组顺序</span></button>
              <button type="button" class="st-pw-move-group-btn" data-group-name="${S(w.name)}" data-move-dir="top"><i aria-hidden="true" class="fa-solid fa-angles-up"></i><span>置顶此分组</span></button>
              <button type="button" class="st-pw-open-batch-group" data-group-name="${S(w.name)}"><i aria-hidden="true" class="fa-solid fa-user-plus"></i><span>添加成员</span></button>
              <button type="button" class="st-pw-rename-group-btn" data-group-name="${S(w.name)}"><i aria-hidden="true" class="fa-solid fa-pen"></i><span>重命名</span></button>
              <button type="button" class="st-pw-delete-group-btn st-pw-danger" data-group-name="${S(w.name)}"><i aria-hidden="true" class="fa-solid fa-trash-can"></i><span>删除分组</span></button>`):`
            ${h&&l>1?`<button type="button" class="st-pw-icon-btn st-pw-move-group-btn" data-group-name="${S(w.name)}" data-move-dir="top" title="置顶此分组"><i class="fa-solid fa-angles-up"></i></button>`:""}
            ${h&&l>0?`<button type="button" class="st-pw-icon-btn st-pw-move-group-btn" data-group-name="${S(w.name)}" data-move-dir="up" title="上移分组"><i class="fa-solid fa-arrow-up"></i></button>`:""}
            ${h&&l<u-1?`<button type="button" class="st-pw-icon-btn st-pw-move-group-btn" data-group-name="${S(w.name)}" data-move-dir="down" title="下移分组"><i class="fa-solid fa-arrow-down"></i></button>`:""}
            <button type="button" class="st-pw-icon-btn st-pw-open-batch-group" data-group-name="${S(w.name)}" title="编辑分组（可设上级大类、改名、批量增减组员）">
              <i class="fa-solid fa-user-plus"></i>
            </button>
            <button type="button" class="st-pw-icon-btn st-pw-rename-group-btn" data-group-name="${S(w.name)}" title="编辑分组名称与所属上级大类">
              <i class="fa-solid fa-pen"></i>
            </button>
            <button type="button" class="st-pw-icon-btn st-pw-delete-group-btn" data-group-name="${S(w.name)}" title="删除分组">
              <i class="fa-solid fa-trash-can"></i>
            </button>`}
          </div>
        </div>
        ${P?Oa("group",w.name,t):""}
        ${L?"":`<div class="st-pw-folder-body">${A.length?A.map(O=>Ct(O,e,{currentGroupName:w.name})).join(""):`<div class="st-pw-muted-hint">组内暂无 User，${i?"在分组菜单里添加成员":"点右上角小人图标可批量勾选加入"}</div>`}</div>`}
      </div>
    `};if(d.startsWith("group:")){const w=s.find(_=>_.id===d);if(w){const _=v(w,{displayTitle:w.name,isSubfolder:!1,allowReorder:!1});_&&b.push(_)}}else if(d==="all"||d.startsWith("gparent:")){const w=Gt(s),_=d==="all"&&w.length>1;for(let E=0;E<w.length;E++){const l=w[E];if(d.startsWith("gparent:")&&d!==l.sectionId)continue;if(l.kind==="leaf"){const P=v(l.group,{displayTitle:l.group.name,isSubfolder:!1,idx:E,total:w.length,allowReorder:_});P&&b.push(P);continue}const u=l.directGroup?lt(l.directGroup.members.filter(P=>bt(P,o)),c):[],h=[],A=l.children.length>1;for(let P=0;P<l.children.length;P++){const O=l.children[P],U=v(O.group,{displayTitle:O.childName,isSubfolder:!0,idx:P,total:l.children.length,allowReorder:A});U&&h.push(U)}if(o&&u.length===0&&h.length===0)continue;const L=p&&(i||d!==l.sectionId)&&n.collapsedSections.has(l.sectionId);b.push(`
        <div class="st-pw-folder-section st-pw-parent-folder-section" data-section-id="${S(l.sectionId)}">
          <div class="st-pw-folder-header st-pw-parent-folder-header">
            <div class="st-pw-folder-title-wrap st-pw-folder-toggle" data-section-id="${S(l.sectionId)}">
              <i class="fa-solid fa-chevron-${L?"right":"down"} st-pw-folder-arrow"></i>
              <i class="fa-solid fa-folder${L?"":"-open"} st-pw-folder-icon"></i>
              <span class="st-pw-folder-name">${q(l.parentName)}</span>
              <span class="st-pw-folder-count">${l.uniqueCount}</span>
              <span class="st-pw-tiny-tag">${l.children.length}子组</span>
            </div>
            <div class="st-pw-folder-actions">
              ${i&&n.multiSelectMode?"":i?me("分组操作："+l.parentName,`
                <button type="button" class="st-pw-open-reorder"><i aria-hidden="true" class="fa-solid fa-arrows-up-down"></i><span>调整分组顺序</span></button>
                <button type="button" class="st-pw-open-reorder" data-order-parent="${S(l.parentName)}"><i aria-hidden="true" class="fa-solid fa-list-ol"></i><span>调整子组顺序</span></button>
                <button type="button" class="st-pw-move-parent-group-btn" data-parent-name="${S(l.parentName)}" data-move-dir="top"><i aria-hidden="true" class="fa-solid fa-angles-up"></i><span>置顶此大类</span></button>
                <button type="button" class="st-pw-add-subgroup-btn" data-parent-name="${S(l.parentName)}"><i aria-hidden="true" class="fa-solid fa-folder-plus"></i><span>新建子组</span></button>
                <button type="button" class="st-pw-rename-parent-group-btn" data-parent-name="${S(l.parentName)}"><i aria-hidden="true" class="fa-solid fa-pen"></i><span>编辑大类</span></button>
                <button type="button" class="st-pw-delete-parent-group-btn st-pw-danger" data-parent-name="${S(l.parentName)}"><i aria-hidden="true" class="fa-solid fa-trash-can"></i><span>删除大类</span></button>`):`
              ${_&&E>1?`<button type="button" class="st-pw-icon-btn st-pw-move-parent-group-btn" data-parent-name="${S(l.parentName)}" data-move-dir="top" title="置顶此大类"><i class="fa-solid fa-angles-up"></i></button>`:""}
              ${_&&E>0?`<button type="button" class="st-pw-icon-btn st-pw-move-parent-group-btn" data-parent-name="${S(l.parentName)}" data-move-dir="up" title="上移大类"><i class="fa-solid fa-arrow-up"></i></button>`:""}
              ${_&&E<w.length-1?`<button type="button" class="st-pw-icon-btn st-pw-move-parent-group-btn" data-parent-name="${S(l.parentName)}" data-move-dir="down" title="下移大类"><i class="fa-solid fa-arrow-down"></i></button>`:""}
              <button type="button" class="st-pw-icon-btn st-pw-add-subgroup-btn" data-parent-name="${S(l.parentName)}" title="在「${S(l.parentName)}」下新建子分组">
                <i class="fa-solid fa-folder-plus"></i>
              </button>
              <button type="button" class="st-pw-icon-btn st-pw-rename-parent-group-btn" data-parent-name="${S(l.parentName)}" title="编辑大类「${S(l.parentName)}」（改名 / 批量勾选已有分组并入或移出）">
                <i class="fa-solid fa-pen"></i>
              </button>
              <button type="button" class="st-pw-icon-btn st-pw-delete-parent-group-btn" data-parent-name="${S(l.parentName)}" title="删除大类「${S(l.parentName)}」及其子分组">
                <i class="fa-solid fa-trash-can"></i>
              </button>`}
            </div>
          </div>
          ${L?"":`
                ${u.length>0?`<div class="st-pw-folder-body">${u.map(P=>Ct(P,e,{currentGroupName:l.parentName})).join("")}</div>`:""}
                <div class="st-pw-subfolders-wrap">${h.join("")}</div>
              `}
        </div>
      `)}}if(d==="all"||d==="ungrouped"){const w=lt(r.filter(_=>bt(_,o)),c);if(a.length===0&&s.length===0)return w.length?`<div class="st-pw-flat-list-body">${w.map(_=>Ct(_,e)).join("")}</div>`:'<div class="st-pw-empty-state">无匹配人设</div>';if(w.length>0||d==="ungrouped"){const _=n.collapsedSections.has("ungrouped");b.push(`
        <div class="st-pw-folder-section" data-section-id="ungrouped">
          <div class="st-pw-folder-header">
            <div class="st-pw-folder-title-wrap st-pw-folder-toggle" data-section-id="ungrouped">
              <i class="fa-solid fa-chevron-${_?"right":"down"} st-pw-folder-arrow"></i>
              <span class="st-pw-folder-name st-pw-muted">未分组</span>
              <span class="st-pw-folder-count">${w.length}</span>
            </div>
            ${n.multiSelectMode&&!_&&w.length>0?'<div class="st-pw-folder-actions"><button type="button" class="st-pw-link-btn st-pw-multi-select-section" title="一键全选未分组人设">全选本组</button></div>':""}
          </div>
          ${_?"":`<div class="st-pw-folder-body">${w.map(E=>Ct(E,e)).join("")}</div>`}
        </div>
      `)}}return b.length?b.join(""):'<div class="st-pw-empty-state">无匹配人设</div>'}function It({forceRight:t=!1}={}){const e=Z(),a=document.querySelector("#PersonaManagement .persona_management_left_column"),s=document.querySelector("#st_pw_inline_left_panel"),r=document.querySelector("#st_pw_native_persona_helper");if(!e.enhanceNativePersonaPanel){$e(a),s?.remove(),r?.remove();return}const o=at(),i=o.find(I=>I.isActive)||null,c=He(),d=Qt(),m=At()?.name||"",{characterGroups:p,customGroups:b,ungroupedMembers:f,sameNameBuckets:$}=Kt(o);if(n.activeFilter.startsWith("char:")&&!p.some(I=>I.id===n.activeFilter)&&(n.activeFilter="all"),n.activeFilter.startsWith("group:")&&!b.some(I=>I.id===n.activeFilter)&&(n.activeFilter="all"),n.activeFilter.startsWith("gparent:")){const I=n.activeFilter.slice(8);b.some(R=>rt(R.name).parent===I)||(n.activeFilter="all")}const g=i||o.find(I=>I.avatarId===n.selectedAvatarId)||o[0]||null;g&&!n.selectedAvatarId&&(n.selectedAvatarId=g.avatarId);const C=document.querySelector("#PersonaManagement"),y=document.querySelector("#PersonaManagement .persona_management_right_column");if(a){let I=s;if(I||(I=document.createElement("div"),I.id="st_pw_inline_left_panel",I.className="st-pw-inline-left-panel",a.insertBefore(I,a.firstChild)),Dt(I),!(!t&&document.activeElement&&I.contains(document.activeElement)&&document.activeElement.tagName==="SELECT"))if(n.useRawNativeLeftList){$e(a);const R=`
          <div class="st-pw-raw-mode-bar">
            <span class="st-pw-muted">当前为原生平铺列表</span>
            <button type="button" class="menu_button st-pw-mini-btn st-pw-toggle-raw-list-btn">
              <i class="fa-solid fa-folder-tree"></i> 切回分组接管视图
            </button>
          </div>
        `;(I.childElementCount===0||n.lastLeftRenderedHtml!==R)&&(n.lastLeftRenderedHtml=R,I.innerHTML=R,I.querySelector(".st-pw-toggle-raw-list-btn")?.addEventListener("click",()=>{n.useRawNativeLeftList=!1,It({forceRight:!0})}))}else{ze(a);const R=n.searchQuery.trim().toLowerCase(),G=document.activeElement&&document.activeElement.id==="st_pw_inline_search_input",V=G?document.activeElement.selectionStart:null,gt=`
          ${Ra({mode:"inline",searchId:"st_pw_inline_search_input",charSelectId:"st_pw_inline_char_group_select",hostChars:d,currentCharName:m,settings:e,sameNameBuckets:$})}

          ${Na(o,p,b,f)}
          ${Ma(e,d,m,c)}

          <div class="st-pw-persona-list st-pw-inline-persona-list is-view-${S(e.viewMode||"standard")}">
            ${Ba(o,g?.avatarId,p,b,f,R)}
          </div>
        `;if(I.childElementCount===0||gt!==n.lastLeftRenderedHtml){const pt=I.querySelector(".st-pw-inline-persona-list"),et=pt?pt.scrollTop:n.savedInlineListScrollTop,T=C?C.scrollTop:0,B=a?a.scrollTop:0,K=I.offsetHeight;if(K>0&&(I.style.minHeight=`${K}px`),n.lastLeftRenderedHtml=gt,I.innerHTML=gt,G){const it=I.querySelector("#st_pw_inline_search_input");it&&(it.focus({preventScroll:!0}),typeof V=="number"&&it.setSelectionRange(V,V))}const z=I.querySelector("#st_pw_inline_search_input");let st=!1;z?.addEventListener("compositionstart",()=>{st=!0}),z?.addEventListener("compositionend",it=>{st=!1,n.searchQuery=it.target.value,n.savedInlineListScrollTop=0,It()}),z?.addEventListener("input",it=>{n.searchQuery=it.target.value,!(st||it.isComposing)&&(n.savedInlineListScrollTop=0,It())}),I.querySelector(".st-pw-inline-create-btn")?.addEventListener("click",()=>{document.querySelector("#create_dummy_persona")?.click()}),I.querySelector(".st-pw-inline-upload-btn")?.addEventListener("click",async()=>{await Qe({targetAvatarId:""})}),I.querySelector(".st-pw-toggle-raw-list-btn")?.addEventListener("click",async()=>{n.useRawNativeLeftList=!0,It({forceRight:!0});try{await n.hostPersonasModule?.getUserAvatars?.(!0,dt())}catch{}}),ta(I,g,o),I.querySelectorAll(".st-pw-persona-item").forEach(it=>{it.addEventListener("click",async vt=>{if(n.multiSelectMode||vt.target.closest(".st-pw-fav-btn")||vt.target.closest(".st-pw-use-persona-btn"))return;const ut=it.getAttribute("data-avatar-id");ut&&(n.selectedAvatarId=ut,n.expandedTraitIdx=null,await pe(ut),H())})});const ct=I.querySelector(".st-pw-inline-persona-list");ct&&(ct.scrollTop=et,ct.addEventListener("scroll",()=>{n.savedInlineListScrollTop=ct.scrollTop},{passive:!0})),a&&(a.scrollTop=B),C&&(C.scrollTop=T),requestAnimationFrame(()=>{I.style.minHeight="",ct&&Math.abs(ct.scrollTop-et)>2&&(ct.scrollTop=et),C&&Math.abs(C.scrollTop-T)>2&&(C.scrollTop=T)})}}}const k=document.querySelector("#persona_controls")||document.querySelector("#persona_description_lorebook")||document.querySelector("#persona_description");if(!k||!g)return;let v=r;if(v||(v=document.createElement("div"),v.id="st_pw_native_persona_helper",v.className="st-pw-inline-right-workbench"),v.className="st-pw-inline-right-workbench",k.id==="persona_description"?v.nextElementSibling!==k&&k.insertAdjacentElement("beforebegin",v):v.previousElementSibling!==k&&k.insertAdjacentElement("afterend",v),!t&&document.activeElement&&v.contains(document.activeElement)&&(document.activeElement.tagName==="INPUT"||document.activeElement.tagName==="TEXTAREA"||document.activeElement.tagName==="SELECT")&&document.activeElement.type!=="checkbox")return;const w=g.meta,_=g.lorebook||"",E=m&&w.boundCharacters.some(I=>I.toLowerCase()===m.toLowerCase()),l=d.filter(I=>!w.boundCharacters.some(R=>R.toLowerCase()===I.name.toLowerCase())),u=jt("right:binding"),h=jt("right:worldbooks"),A=jt("right:traits"),L=w.extraWorldbooks.filter(I=>I.enabled).length,P=w.traits.filter(I=>I.enabled).length,O=nt(w),U=`${O.length===0?"未分组":O.length===1?`组:${O[0]}`:`${O.length}组:${O[0]}+`} · 绑${w.boundCharacters.length}卡`,j=`
    <!-- 0. 使用足迹统计（聊过几个角色卡 · 几个聊天档 · 聊了多久） -->
    ${Wa(g)}

    <!-- 1. 分组、标签与角色分组绑定 -->
    <div class="st-pw-block ${u?"is-block-collapsed":""}">
      <div class="st-pw-block-header">
        ${Pt("right:binding","分组与绑定角色卡",U)}
        <div class="st-pw-inline-header-btns">
          ${!u&&m&&!E?`<button type="button" id="st_pw_bind_current_char_btn" class="menu_button st-pw-mini-btn" data-char="${S(m)}">+ 绑到当前角色「${q(m)}」</button>`:""}
          <button type="button" class="menu_button st-pw-mini-btn st-pw-preview-active-prompt-btn">生效预览</button>
          <button type="button" class="menu_button st-pw-mini-btn st-pw-native-wardrobe-btn" title="打开独立双栏大窗口">独立窗口</button>
        </div>
      </div>

      ${u?"":`
            <div class="st-pw-detail-meta-inputs">
              <input type="text" id="st_pw_detail_tags" class="text_pole" placeholder="标签 (逗号分隔)" value="${S(w.tags.join(", "))}" />
            </div>

            ${Xe(g,e)}

            ${Da(g,l,m)}
          `}
    </div>

    <!-- 1.5 变体克隆 & 状态快照预设 -->
    ${Fa(g)}

    <!-- 2. 世界书绑定（主世界书 + 附加世界书） -->
    <div class="st-pw-block ${h?"is-block-collapsed":""}">
      <div class="st-pw-block-header">
        ${Pt("right:worldbooks","世界书绑定",`${_?`主:${_}`:"未绑主书"}${L?` · +${L}书`:""}`)}
      </div>
      ${h?"":`
            <div class="st-pw-wb-bind-row">
              <span class="st-pw-field-label">主世界书</span>
              <select id="st_pw_primary_book_select" class="text_pole st-pw-flex-select">
                <option value="">— 未绑定 —</option>
                ${c.map(I=>`<option value="${S(I)}" ${_===I?"selected":""}>${q(I)}</option>`).join("")}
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
                ${c.filter(I=>I!==_&&!w.extraWorldbooks.some(R=>R.name===I)).map(I=>`<option value="${S(I)}">${q(I)}</option>`).join("")}
              </select>
              <button type="button" id="st_pw_add_extra_book_btn" class="menu_button st-pw-mini-btn">添加</button>
            </div>

            ${w.extraWorldbooks.length>0?`
                  <div class="st-pw-compact-rows">
                    ${w.extraWorldbooks.map((I,R)=>`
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
    <div class="st-pw-block ${A?"is-block-collapsed":""}">
      <div class="st-pw-block-header">
        ${Pt("right:traits",`随身设定 (${P}/${w.traits.length})`,`${P}/${w.traits.length} 启用${w.note?" · 有备注":""}`)}
        ${A?"":'<button type="button" id="st_pw_add_trait_btn" class="menu_button st-pw-mini-btn">+ 添加设定</button>'}
      </div>
      ${A?"":`
            ${w.traits.length===0?'<div class="st-pw-muted-hint">可添加随该 User 独立开关的补充设定片段（支持常驻或关键词触发）。</div>':`
                  <div class="st-pw-compact-rows">
                    ${w.traits.map((I,R)=>{const G=n.expandedTraitIdx===R,V=I.triggerMode==="keyword";return`
                          <div class="st-pw-trait-row ${I.enabled?"":"is-disabled"}" data-idx="${R}">
                            <div class="st-pw-compact-row">
                              <input type="checkbox" class="st-pw-trait-enable" data-idx="${R}" ${I.enabled?"checked":""} />
                              <button type="button" class="st-pw-mode-tag ${V?"is-keyword":"is-constant"} st-pw-trait-toggle-mode" data-idx="${R}" title="点击切换常驻 / 关键词">
                                <span class="st-pw-dot"></span>${V?"关键词":"常驻"}
                              </button>
                              <span class="st-pw-row-main-text st-pw-trait-expand" data-idx="${R}">
                                ${q(I.title||`设定 #${R+1}`)}
                                ${V&&I.keywords?`<small class="st-pw-muted"> (${q(I.keywords)})</small>`:""}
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
              <input type="text" id="st_pw_private_note" class="text_pole" placeholder="私密备注（仅自己可见，不发给 AI）…" value="${S(w.note)}" />
            </div>
          `}
    </div>
  `;if(v.childElementCount>0&&j===n.lastRightRenderedHtml)return;const F=C?C.scrollTop:0,Y=y?y.scrollTop:0,M=v.offsetHeight;M>0&&(v.style.minHeight=`${M}px`),n.lastRightRenderedHtml=j,v.innerHTML=j,Dt(v),v.querySelector(".st-pw-native-wardrobe-btn")?.addEventListener("click",()=>{Ee(g.avatarId)}),ta(v,g,o),y&&(y.scrollTop=Y),C&&(C.scrollTop=F),requestAnimationFrame(()=>{v.style.minHeight="",C&&Math.abs(C.scrollTop-F)>2&&(C.scrollTop=F)})}function H(){ve();const t=at().find(r=>r.isActive),e=document.querySelector("#st_pw_drawer_active_user"),a=document.querySelector("#st_pw_drawer_primary_book"),s=document.querySelector("#st_pw_drawer_extra_summary");if(e){const r=t?nt(t.meta):[];e.textContent=t?`${t.name}${r.length?` (${r.join(" / ")})`:""}`:"未检测到"}if(a&&(a.textContent=t?.lorebook||"未绑定"),s){const r=t?t.meta.extraWorldbooks.filter(i=>i.enabled).length:0,o=t?t.meta.traits.filter(i=>i.enabled).length:0;s.textContent=`${r} 附加书 · ${o} 随身设定`}It(),Et()}function Ds(t,{isBoundToChar:e=!1,isHighlighted:a=!1,showUnlinkBtn:s=!1,selectedAvatarId:r=""}={}){const o=t.meta.extraWorldbooks.filter(f=>f.enabled).length,i=t.meta.traits.filter(f=>f.enabled).length,c=Array.isArray(t.meta.presets)?t.meta.presets:[],d=kt(t.avatarId),m=d.charCount>0||d.chatCount>0||d.durationMs>0,p=Rt(t.avatarId),b=r&&r===t.avatarId;return`
    <div class="st-pw-persona-item st-pw-picker-card ${b?"is-selected":""} ${t.isActive?"is-active-user":""}" data-avatar-id="${S(t.avatarId)}">
      <img class="st-pw-item-avatar b-loaded loaded" src="${S(t.avatarUrl)}" data-real-src="${S(t.avatarUrl)}" data-no-lazy="1" data-loaded="true" data-avatar-id="${S(t.avatarId)}" data-fallback-src="${S(p)}" decoding="async" alt="" />
      <div class="st-pw-item-main">
        <div class="st-pw-item-title-line">
          <span class="st-pw-item-name">${q(t.name)}</span>
          ${wa(t.meta)}
          ${a?'<span class="st-pw-tiny-tag st-pw-used-tag" title="本聊天档内曾使用过此 User">本档曾用</span>':""}
          ${t.isActive?'<span class="st-pw-tiny-tag">当前</span>':""}
        </div>
        <div class="st-pw-item-sub-line">
          ${t.lorebook?`<span class="st-pw-item-book">${q(t.lorebook)}</span>`:'<span class="st-pw-muted">未绑书</span>'}
          ${o?`<span>+${o}书</span>`:""}
          ${i?`<span>· ${i}设定</span>`:""}
          ${m?`<span class="st-pw-usage-badge">· ${d.charCount}角/${d.chatCount}档/${Ne(d.durationMs)}</span>`:""}
          ${t.meta.note?`<span class="st-pw-muted">· ${q(t.meta.note)}</span>`:""}
        </div>
        ${c.length>0?`
              <div class="st-pw-picker-preset-row">
                ${c.map(f=>`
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
        <button type="button" class="menu_button st-pw-mini-btn ${b?"st-pw-primary-btn":""} st-pw-picker-choose-btn" data-avatar-id="${S(t.avatarId)}">
          ${b?"✓ 已选":"选用"}
        </button>
      </div>
    </div>
  `}function ea(t,{title:e="选择本次聊天 User 人设",subtitle:a="",currentChar:s=null,connectedIds:r=[],highlightedIds:o=new Set,selectedAvatarId:i="",compactEmbed:c=!1,hasRemoveAllBtn:d=!1,onSelect:m=null,onKeepCurrent:p=null,onRemoveAll:b=null,onOpenWardrobe:f=null}={}){if(!t)return;const $=Z(),g=String(s?.name||"").trim();let C="",y=!1,k=new Set(n.collapsedSections);const v=l=>{const u=new Set(r.filter(Boolean));if(g){const h=g.toLowerCase();for(const A of l)A.meta.boundCharacters.some(L=>L.toLowerCase()===h)&&u.add(A.avatarId)}return u},w=at();let _=v(w).size>0?"char_bound":"all";function E(){const l=at(),u=l.find(T=>T.isActive)||null,h=v(l),{customGroups:A}=Kt(l),L=$.sortBy||"default",P=$.viewMode||"standard",O=C.trim().toLowerCase(),U=Gt(A);_==="char_bound"&&h.size===0&&(_="all"),_.startsWith("group:")&&!A.some(T=>T.id===_)&&(_=h.size>0?"char_bound":"all"),_.startsWith("gparent:")&&!U.some(T=>T.kind==="parent"&&T.sectionId===_)&&(_=h.size>0?"char_bound":"all");const j=l.filter(T=>T.meta.favorite).length,F=l.filter(T=>{const B=kt(T.avatarId);return B.chatCount>0||B.durationMs>0}).length,Y=document.activeElement&&t.contains(document.activeElement)&&document.activeElement.classList.contains("st-pw-picker-search"),M=Y?document.activeElement.selectionStart:null,I=t.querySelector(".st-pw-picker-list"),R=I?I.scrollTop:0;let G="";const V=T=>Ds(T,{isBoundToChar:h.has(T.avatarId),isHighlighted:o.has(T.avatarId),showUnlinkBtn:!!g,selectedAvatarId:i});if(_==="char_bound"){const T=lt(l.filter(B=>h.has(B.avatarId)&&bt(B,O)),L);G=T.length?`<div class="st-pw-flat-list-body">${T.map(V).join("")}</div>`:'<div class="st-pw-empty-state">无匹配的绑定人设，可切换上方「全部」或分组标签选用其他 User</div>'}else if(_==="fav"){const T=lt(l.filter(B=>B.meta.favorite&&bt(B,O)),L);G=T.length?`<div class="st-pw-flat-list-body">${T.map(V).join("")}</div>`:'<div class="st-pw-empty-state">暂无收藏的 User</div>'}else if(_==="chatted"){const T=lt(l.filter(B=>{const K=kt(B.avatarId);return(K.chatCount>0||K.durationMs>0)&&bt(B,O)}),L);G=T.length?`<div class="st-pw-flat-list-body">${T.map(V).join("")}</div>`:'<div class="st-pw-empty-state">暂无有聊天记录的 User</div>'}else if(_.startsWith("gparent:")){const T=_.slice(8),B=lt(l.filter(K=>nt(K.meta).some(z=>rt(z).parent===T)&&bt(K,O)),L);G=B.length?`<div class="st-pw-flat-list-body">${B.map(V).join("")}</div>`:'<div class="st-pw-empty-state">该大类下无匹配 User</div>'}else if(_.startsWith("group:")){const T=A.find(K=>K.id===_),B=lt((T?T.members:[]).filter(K=>bt(K,O)),L);G=B.length?`<div class="st-pw-flat-list-body">${B.map(V).join("")}</div>`:'<div class="st-pw-empty-state">该分组下无匹配 User</div>'}else if(!O&&A.length>0){const T=[];if(h.size>0&&g){const z=`picker_char:${g}`,st=k.has(z),ct=lt(l.filter(it=>h.has(it.avatarId)),L);T.push(`
            <div class="st-pw-folder-section" data-section-id="${S(z)}">
              <div class="st-pw-folder-header">
                <div class="st-pw-folder-title-wrap st-pw-picker-folder-toggle" data-section-id="${S(z)}">
                  <i class="fa-solid fa-chevron-${st?"right":"down"} st-pw-folder-arrow"></i>
                  <i class="fa-solid fa-user-tag st-pw-folder-icon"></i>
                  <span class="st-pw-folder-name">${q(g)}（当前角色绑定）</span>
                  <span class="st-pw-folder-count">${ct.length}</span>
                </div>
              </div>
              ${st?"":`<div class="st-pw-folder-body">${ct.map(V).join("")}</div>`}
            </div>
          `)}for(const z of U)if(z.kind==="leaf"){const st=z.group,ct=k.has(st.id),it=lt(st.members,L);if(it.length===0)continue;T.push(`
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
                ${ct?"":`<div class="st-pw-folder-body">${it.map(V).join("")}</div>`}
              </div>
            `)}else{if(z.uniqueCount===0)continue;const st=k.has(z.sectionId),ct=z.directGroup?lt(z.directGroup.members,L):[],it=z.children.map(vt=>{const ut=lt(vt.group.members,L);if(ut.length===0)return"";const te=k.has(vt.group.id);return`
                  <div class="st-pw-folder-section st-pw-subfolder-section" data-section-id="${S(vt.group.id)}">
                    <div class="st-pw-folder-header">
                      <div class="st-pw-folder-title-wrap st-pw-picker-folder-toggle" data-section-id="${S(vt.group.id)}">
                        <i class="fa-solid fa-chevron-${te?"right":"down"} st-pw-folder-arrow"></i>
                        <i class="fa-solid fa-folder-tree st-pw-folder-icon"></i>
                        <span class="st-pw-folder-name">${q(vt.childName)}</span>
                        <span class="st-pw-folder-count">${ut.length}</span>
                      </div>
                    </div>
                    ${te?"":`<div class="st-pw-folder-body">${ut.map(V).join("")}</div>`}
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
                      ${ct.length?`<div class="st-pw-folder-body">${ct.map(V).join("")}</div>`:""}
                      <div class="st-pw-subfolders-wrap">${it}</div>
                    `}
              </div>
            `)}const B=new Set(A.flatMap(z=>z.members.map(st=>st.avatarId))),K=lt(l.filter(z=>!B.has(z.avatarId)&&!h.has(z.avatarId)),L);if(K.length>0){const z=k.has("picker_ungrouped");T.push(`
            <div class="st-pw-folder-section" data-section-id="picker_ungrouped">
              <div class="st-pw-folder-header">
                <div class="st-pw-folder-title-wrap st-pw-picker-folder-toggle" data-section-id="picker_ungrouped">
                  <i class="fa-solid fa-chevron-${z?"right":"down"} st-pw-folder-arrow"></i>
                  <span class="st-pw-folder-name st-pw-muted">其他未分组</span>
                  <span class="st-pw-folder-count">${K.length}</span>
                </div>
              </div>
              ${z?"":`<div class="st-pw-folder-body">${K.map(V).join("")}</div>`}
            </div>
          `)}G=T.length?T.join(""):'<div class="st-pw-empty-state">暂无人设</div>'}else{const T=lt(l.filter(B=>bt(B,O)),L);G=T.length?`<div class="st-pw-flat-list-body">${T.map(V).join("")}</div>`:'<div class="st-pw-empty-state">无匹配人设</div>'}if(t.innerHTML=`
      <div class="st-pw-picker-wrap ${c?"is-compact-embed":""}">
        ${c?"":`
              <div class="st-pw-picker-header">
                <div class="st-pw-picker-title-group">
                  ${s?.avatarUrl?`<img class="st-pw-picker-char-avatar" src="${S(s.avatarUrl)}" alt="" onerror="this.style.display='none'" />`:'<i class="fa-solid fa-masks-theater st-pw-picker-icon"></i>'}
                  <div class="st-pw-picker-titles">
                    <div class="st-pw-picker-main-title">${q(e)}</div>
                    <div class="st-pw-picker-sub-title">
                      ${a?`${q(a)} · `:""}当前使用：<strong>${q(u?.name||"无")}</strong>
                    </div>
                  </div>
                </div>
              </div>
            `}

        <div class="st-pw-picker-toolbar">
          <input type="text" class="text_pole st-pw-picker-search" placeholder="搜索 User、分组、标签、世界书…" value="${S(C)}" autocomplete="off" />
          <select class="text_pole st-pw-sort-select st-pw-picker-sort" title="排序方式">
            <option value="default" ${L==="default"?"selected":""}>排序：默认</option>
            <option value="recent" ${L==="recent"?"selected":""}>排序：最近使用</option>
            <option value="duration" ${L==="duration"?"selected":""}>排序：聊天时长</option>
            <option value="chats" ${L==="chats"?"selected":""}>排序：聊天档数</option>
            <option value="fav" ${L==="fav"?"selected":""}>排序：收藏优先</option>
            <option value="name" ${L==="name"?"selected":""}>排序：名称 A-Z</option>
          </select>
          <div class="st-pw-view-seg" role="group" aria-label="视图切换">
            <button type="button" class="st-pw-view-seg-btn ${P==="standard"?"active":""}" data-view-mode="standard" title="标准双行视图"><i class="fa-solid fa-bars"></i></button>
            <button type="button" class="st-pw-view-seg-btn ${P==="compact"?"active":""}" data-view-mode="compact" title="紧凑单行视图"><i class="fa-solid fa-grip-lines"></i></button>
            <button type="button" class="st-pw-view-seg-btn ${P==="grid"?"active":""}" data-view-mode="grid" title="头像宫格视图"><i class="fa-solid fa-border-all"></i></button>
          </div>
        </div>

        <div class="st-pw-group-tabs st-pw-picker-tabs">
          ${h.size>0?`
                <button type="button" class="st-pw-filter-pill ${_==="char_bound"?"active":""}" data-picker-tab="char_bound">
                  <i class="fa-solid fa-star"></i> 当前角色绑定 (${h.size})
                </button>
              `:""}
          <button type="button" class="st-pw-filter-pill ${_==="all"?"active":""}" data-picker-tab="all">
            全部 (${l.length})
          </button>
          ${F>0?`<button type="button" class="st-pw-filter-pill ${_==="chatted"?"active":""}" data-picker-tab="chatted">已聊过 (${F})</button>`:""}
          ${j>0?`<button type="button" class="st-pw-filter-pill ${_==="fav"?"active":""}" data-picker-tab="fav">收藏 (${j})</button>`:""}
          ${U.length<=3&&A.length<=4?U.map(T=>T.kind==="parent"?`
                        <button type="button" class="st-pw-filter-pill ${_===T.sectionId?"active":""}" data-picker-tab="${S(T.sectionId)}">
                          <i class="fa-solid fa-folder-open"></i> ${q(T.parentName)} (${T.uniqueCount})
                        </button>
                      `:`
                        <button type="button" class="st-pw-filter-pill ${_===T.group.id?"active":""}" data-picker-tab="${S(T.group.id)}">
                          ${q(T.group.name)} (${T.group.members.length})
                        </button>
                      `).join(""):`
                <select class="text_pole st-pw-char-filter-select st-pw-picker-group-select ${_.startsWith("group:")||_.startsWith("gparent:")?"is-active-select":""}">
                  <option value="all">按分组筛选 (${A.length})…</option>
                  ${U.map(T=>{if(T.kind==="leaf")return`<option value="${S(T.group.id)}" ${_===T.group.id?"selected":""}>📁 ${q(T.group.name)} (${T.group.members.length})</option>`;const B=`<option value="${S(T.sectionId)}" ${_===T.sectionId?"selected":""}>📁 ${q(T.parentName)} · 全部 (${T.uniqueCount})</option>`,K=T.children.map(z=>`<option value="${S(z.group.id)}" ${_===z.group.id?"selected":""}>　├ 📂 ${q(z.childName)} (${z.group.members.length})</option>`).join("");return B+K}).join("")}
                </select>
              `}
        </div>

        <div class="st-pw-persona-list st-pw-picker-list is-view-${S(P)}">
          ${G}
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
          ${c?"":`
                <div class="st-pw-picker-footer-btns">
                  ${d&&h.size>0?'<button type="button" class="menu_button st-pw-mini-btn st-pw-picker-remove-all-btn">清空此卡绑定</button>':""}
                  <button type="button" class="menu_button st-pw-mini-btn st-pw-picker-open-wardrobe-btn">
                    <i class="fa-solid fa-id-card-clip"></i> 打开人设管理
                  </button>
                  <button type="button" class="menu_button st-pw-mini-btn st-pw-primary-btn st-pw-picker-keep-btn">
                    保持当前 (${q(u?.name||"不切换")})
                  </button>
                </div>
              `}
        </div>
      </div>
    `,Dt(t),Y){const T=t.querySelector(".st-pw-picker-search");T&&(T.focus({preventScroll:!0}),typeof M=="number"&&T.setSelectionRange(M,M))}const gt=t.querySelector(".st-pw-picker-list");gt&&R>0&&(gt.scrollTop=R);const pt=t.querySelector(".st-pw-picker-search");pt?.addEventListener("keydown",T=>{T.key==="Enter"&&(T.preventDefault(),T.stopPropagation())});let et=!1;pt?.addEventListener("compositionstart",()=>{et=!0}),pt?.addEventListener("compositionend",T=>{et=!1,C=T.target.value,E()}),pt?.addEventListener("input",T=>{C=T.target.value,!(et||T.isComposing)&&E()}),t.querySelector(".st-pw-picker-sort")?.addEventListener("change",T=>{$.sortBy=T.target.value||"default",T.target.blur?.(),D(),W(),E()}),t.querySelectorAll(".st-pw-view-seg-btn[data-view-mode]").forEach(T=>{T.addEventListener("click",B=>{B.stopPropagation(),$.viewMode=T.getAttribute("data-view-mode")||"standard",D(),W(),E()})}),t.querySelectorAll("[data-picker-tab]").forEach(T=>{T.addEventListener("click",B=>{B.stopPropagation(),_=T.getAttribute("data-picker-tab")||"all",E()})}),t.querySelector(".st-pw-picker-group-select")?.addEventListener("change",T=>{_=T.target.value||"all",T.target.blur?.(),E()}),t.querySelectorAll(".st-pw-picker-folder-toggle").forEach(T=>{T.addEventListener("click",B=>{B.stopPropagation();const K=T.getAttribute("data-section-id");K&&(k.has(K)?k.delete(K):k.add(K),E())})}),t.querySelector(".st-pw-picker-auto-bind")?.addEventListener("change",T=>{y=!!T.target.checked}),t.querySelectorAll(".st-pw-fav-btn").forEach(T=>{T.addEventListener("click",B=>{B.stopPropagation();const K=T.getAttribute("data-avatar-id");if(!K)return;const z=ot(K);z.favorite=!z.favorite,D(),W(),E()})}),t.querySelectorAll(".st-pw-picker-unlink-one").forEach(T=>{T.addEventListener("click",async B=>{B.stopPropagation();const K=T.getAttribute("data-avatar-id");!K||!g||(await Jt(K,g),E())})}),t.querySelectorAll(".st-pw-picker-preset-pill").forEach(T=>{T.addEventListener("click",async B=>{B.stopPropagation();const K=T.getAttribute("data-avatar-id"),z=T.getAttribute("data-preset-id")||"";K&&await m?.({avatarId:K,presetId:z,autoBind:y})})}),t.querySelectorAll(".st-pw-picker-card").forEach(T=>{T.addEventListener("click",async B=>{if(B.target.closest(".st-pw-fav-btn")||B.target.closest(".st-pw-picker-unlink-one")||B.target.closest(".st-pw-picker-preset-pill"))return;B.stopPropagation();const K=T.getAttribute("data-avatar-id");K&&await m?.({avatarId:K,presetId:"",autoBind:y})})}),t.querySelector(".st-pw-picker-keep-btn")?.addEventListener("click",T=>{T.stopPropagation(),p?.()}),t.querySelector(".st-pw-picker-remove-all-btn")?.addEventListener("click",T=>{T.stopPropagation(),b?.()}),t.querySelector(".st-pw-picker-open-wardrobe-btn")?.addEventListener("click",T=>{T.stopPropagation(),f?.()})}E()}async function be({avatarId:t,presetId:e="",autoBind:a=!1,charName:s="",lockToChatIfEnabled:r=!0}={}){if(t){if(await yt(),a&&s&&await Tt(t,s,{skipRefresh:!0}),await pe(t,{allowChatAutoLock:r}),e){const o=at().find(i=>i.avatarId===t);o&&await Ae(o,e)}if(r)try{const o=J();typeof n.hostPersonasModule?.lockPersona=="function"?await n.hostPersonasModule.lockPersona("chat"):typeof n.hostPersonasModule?.setPersonaLockState=="function"?await n.hostPersonasModule.setPersonaLockState(!0,"chat"):o.chatMetadata&&typeof o.chatMetadata=="object"&&(o.chatMetadata.persona=t,o.saveMetadataDebounced?.()),o.chatMetadata&&typeof o.chatMetadata=="object"&&!o.chatMetadata.persona&&(o.chatMetadata.persona=t,o.saveMetadataDebounced?.())}catch{}W(),H()}}function he(t){let e=null,a,s=!1;try{e=J().powerUserSettings||globalThis.power_user,e&&e.default_persona&&(a=e.default_persona,s=!0,e.default_persona=null)}catch{}const r=()=>{s&&e&&!e.default_persona&&(e.default_persona=a)};try{const i=(J()?.Popup||n.hostPopupModule?.Popup)?.util?.popups?.find(c=>c?.dlg===t);if(i&&typeof i.complete=="function"){Promise.resolve(i.complete(null)).finally(()=>{setTimeout(r,35)});return}}catch{}const o=t.querySelector(".popup-button-ok");if(o)o.click();else try{t.close?.()}catch{}setTimeout(r,35)}function Ws(t){if(!(t instanceof HTMLElement)||t.dataset.stPwTaken==="1"||!Z().takeoverChatPersonaSelector)return;const e=t.querySelector(".popup-content"),a=e?.querySelector(".persona-list.avatars_inline");if(!e||!a)return;t.dataset.stPwTaken="1";const s=new Map,r=new Set;if(a.querySelectorAll('.avatar[data-type="persona"][data-pid]').forEach(p=>{const b=String(p.getAttribute("data-pid")||"").trim();b&&(s.set(b,p),p.classList.contains("is_active")&&r.add(b))}),n.pendingNewChatPersonaChoice&&n.pendingNewChatPersonaChoice.confirmed&&n.pendingNewChatPersonaChoice.suppressPopupUntil>Date.now()){const p=n.pendingNewChatPersonaChoice;p.consumedByPopup=!0,n.pendingNewChatPersonaChoice=null,t.style.display="none",t.style.opacity="0",t.style.pointerEvents="none",setTimeout(async()=>{p.autoBind&&p.charName&&await Tt(p.avatarId,p.charName,{skipRefresh:!0});const b=s.get(p.avatarId);b?(b.click(),setTimeout(async()=>{if(ot(p.avatarId).lastUsedAt=Date.now(),p.presetId&&!p.appliedFallback){const f=at().find($=>$.avatarId===p.avatarId);f&&await Ae(f,p.presetId)}D(),H()},50)):(he(t),p.appliedFallback||setTimeout(async()=>{await be({avatarId:p.avatarId,presetId:p.presetId,autoBind:!1,charName:p.charName,lockToChatIfEnabled:!0})},40))},0);return}const o=At(),i=t.querySelector('.popup-controls .popup-button-custom[data-result="2"]'),c=e.querySelector("h3")?.textContent?.trim()||"";t.classList.add("st-pw-chat-picker-dialog"),Array.from(e.children).forEach(p=>{p instanceof HTMLElement&&(p.style.display="none")});const d=document.createElement("div");d.className="st-pw-chat-picker-host",d.addEventListener("mousedown",p=>p.stopPropagation()),d.addEventListener("touchstart",p=>p.stopPropagation(),{passive:!0}),e.appendChild(d);const m=o?.name?`为「${o.name}」选择聊天 User`:c||"选择聊天 User 人设";ea(d,{title:m,subtitle:s.size>0?`已关联 ${s.size} 套人设，也可切到全部分组任选`:"",currentChar:o,connectedIds:[...s.keys()],highlightedIds:r,hasRemoveAllBtn:!!i,onSelect:async({avatarId:p,presetId:b,autoBind:f})=>{f&&o?.name&&await Tt(p,o.name,{skipRefresh:!0});const $=s.get(p);$?($.click(),setTimeout(async()=>{try{if(ot(p).lastUsedAt=Date.now(),b){const g=at().find(C=>C.avatarId===p);g&&await Ae(g,b)}D(),H()}catch{}},60)):(he(t),setTimeout(async()=>{await be({avatarId:p,presetId:b,autoBind:!1,charName:o?.name||"",lockToChatIfEnabled:!0})},40))},onKeepCurrent:()=>{he(t)},onRemoveAll:async()=>{if(o?.name){const p=o.name.toLowerCase();for(const b of at())b.meta.boundCharacters.some(f=>f.toLowerCase()===p)&&(b.meta.boundCharacters=b.meta.boundCharacters.filter(f=>f.toLowerCase()!==p));D(),W()}i?i.click():he(t),setTimeout(()=>H(),50)},onOpenWardrobe:()=>{he(t),setTimeout(()=>Zt(),40)}})}function Fs(t){if(!(t instanceof HTMLElement)||t.dataset.stPwNewChatEnhanced==="1"||!Z().takeoverChatPersonaSelector)return;const e=t.querySelector("#del_chat_checkbox"),a=t.querySelector(".popup-content");if(!e||!a)return;t.dataset.stPwNewChatEnhanced="1",n.pendingNewChatPersonaChoice=null;const s=At();let r=!1,o="",i="",c=!1;const d=document.createElement("div");d.className="st-pw-newchat-inline-box",d.addEventListener("mousedown",p=>p.stopPropagation()),d.addEventListener("touchstart",p=>p.stopPropagation(),{passive:!0}),a.appendChild(d),t.querySelector(".popup-button-ok")?.addEventListener("click",()=>{o&&(n.pendingNewChatPersonaChoice={avatarId:o,presetId:i,autoBind:c,charName:s?.name||"",confirmed:!0,consumedByPopup:!1,appliedFallback:!1,suppressPopupUntil:Date.now()+5e3})},!0),t.querySelector(".popup-button-cancel")?.addEventListener("click",()=>{n.pendingNewChatPersonaChoice=null}),t.addEventListener("cancel",()=>{n.pendingNewChatPersonaChoice=null});function m(){const p=at(),b=p.find(C=>C.isActive)||p[0]||null,f=o&&p.find(C=>C.avatarId===o)||b,$=i&&f?(f.meta?.presets||[]).find(C=>C.id===i):null,g=s?.name?p.filter(C=>C.meta.boundCharacters.some(y=>y.toLowerCase()===s.name.toLowerCase())).length:0;if(t.classList.toggle("st-pw-newchat-expanded-dialog",r),d.innerHTML=`
      <div class="st-pw-newchat-bar ${o?"has-explicit-choice":""}">
        <div class="st-pw-newchat-cur">
          ${f?`<img class="st-pw-newchat-avatar b-loaded loaded" src="${S(f.avatarUrl)}" data-avatar-id="${S(f.avatarId)}" data-fallback-src="${S(Rt(f.avatarId))}" alt="" />`:""}
          <div class="st-pw-newchat-info">
            <div class="st-pw-newchat-label">
              ${o?"已选新档 User：":"新聊天 User："}<strong>${q(f?.name||"默认")}</strong>
              ${$?`<span class="st-pw-tiny-tag">⚡ ${q($.name)}</span>`:""}
            </div>
            <div class="st-pw-newchat-sub">
              ${!o&&g>=2?`该角色绑有 ${g} 套人设（点确定后将弹出人设选择，也可在此提前选定）`:f?.lorebook?`主世界书：${q(f.lorebook)}`:"可点右侧按分组切换新档人设"}
            </div>
          </div>
        </div>
        <button type="button" class="menu_button st-pw-mini-btn st-pw-newchat-toggle-btn">
          <i class="fa-solid fa-id-card-clip"></i> ${r?"收起列表 ▴":"按分组选人设 ▾"}
        </button>
      </div>
      ${r?'<div class="st-pw-newchat-picker-mount"></div>':""}
    `,Dt(d),d.querySelector(".st-pw-newchat-toggle-btn")?.addEventListener("click",C=>{C.stopPropagation(),r=!r,m()}),r){const C=d.querySelector(".st-pw-newchat-picker-mount");ea(C,{currentChar:s,selectedAvatarId:o||b?.avatarId||"",compactEmbed:!0,onSelect:async({avatarId:y,presetId:k,autoBind:v})=>{o=y,i=k||"",c=!!v,r=!1,m()}})}}m()}function Hs(t,e=[]){let a=document.querySelector("#st_pw_chat_picker_modal");a||(a=document.createElement("div"),a.id="st_pw_chat_picker_modal",a.className="st-pw-modal-backdrop",document.body.appendChild(a)),Bt(a),a.classList.remove("st-pw-hidden"),a.innerHTML=`
    <div class="st-pw-wb-dialog st-pw-standalone-picker-dialog" role="dialog" aria-modal="true">
      <div class="st-pw-chat-picker-host"></div>
    </div>
  `;const s=a.querySelector(".st-pw-chat-picker-host");ea(s,{title:t?.name?`为「${t.name}」选择本次聊天 User`:"选择聊天 User 人设",subtitle:e.length>0?`检测到 ${e.length} 套关联人设`:"",currentChar:t,connectedIds:e.map(r=>r.avatarId),onSelect:async({avatarId:r,presetId:o,autoBind:i})=>{a.classList.add("st-pw-hidden"),await be({avatarId:r,presetId:o,autoBind:i,charName:t?.name||"",lockToChatIfEnabled:!0})},onKeepCurrent:()=>{a.classList.add("st-pw-hidden")},onOpenWardrobe:()=>{a.classList.add("st-pw-hidden"),Zt()}})}function za(t){t instanceof HTMLElement&&t.matches?.("dialog.popup")&&(t.querySelector(".persona-list.avatars_inline")?Ws(t):t.querySelector("#del_chat_checkbox")&&Fs(t))}function Bs(){if(n.popupObserver||typeof MutationObserver!="function"||!document.body)return;try{document.querySelectorAll("dialog.popup").forEach(e=>za(e))}catch{}const t=new MutationObserver(e=>{for(const a of e)for(const s of a.addedNodes||[])s instanceof HTMLElement&&za(s)});try{t.observe(document.body,{childList:!0}),n.popupObserver=t,n.disposers.push(()=>{t.disconnect(),n.popupObserver=null})}catch{}}function zs(){Ft(),H();const t=Z();if(n.pendingNewChatPersonaChoice&&n.pendingNewChatPersonaChoice.confirmed&&n.pendingNewChatPersonaChoice.suppressPopupUntil>Date.now()){const e=n.pendingNewChatPersonaChoice;setTimeout(async()=>{e.consumedByPopup||e.appliedFallback||(e.appliedFallback=!0,await be({avatarId:e.avatarId,presetId:e.presetId,autoBind:e.autoBind,charName:e.charName,lockToChatIfEnabled:!0}))},320);return}try{const e=At();if(!e?.name)return;const a=at().filter(s=>s.meta.boundCharacters.some(r=>r.toLowerCase()===e.name.toLowerCase()));if(typeof n.hostPersonasModule?.setCharacterDedicatedPersonaEntries=="function"&&a.length>=1){const s=J();if(a.length>=2&&e.avatar){const c=(s.characters||[]).find(d=>d?.avatar===e.avatar);c&&ce(c).length>0&&n.hostPersonasModule.setCharacterDedicatedPersonaEntries(e.avatar,[],{restoreRemovedToGlobal:!0}).catch(()=>{})}const r=(Array.isArray(s.chat)?s.chat:[]).some(c=>c?.is_user),o=!!s.chatMetadata?.persona,i=`${e.avatar||e.name}::${s.chatId||""}`;if(!r&&!o&&n.lastLukerPromptedChatKey!==i){if(a.length>=2&&t.takeoverChatPersonaSelector){n.lastLukerPromptedChatKey=i,setTimeout(()=>{document.querySelector("dialog.st-pw-chat-picker-dialog[open]")||Hs(e,a)},90);return}if(a.length===1&&t.autoSwitchOnCharacterChat){n.lastLukerPromptedChatKey=i,setTimeout(()=>{be({avatarId:a[0].avatarId,charName:e.name,lockToChatIfEnabled:!0})},90);return}}}if(!t.autoSwitchOnCharacterChat)return;if(a.length>0&&!a.some(s=>s.isActive)){const s=a.map(r=>r.name).join(" / ");globalThis.toastr?.info?.(`当前角色「${e.name}」组内有 ${a.length} 套人设：${s}`)}}catch{}}function Gs(){try{const t=J(),{SlashCommandParser:e,SlashCommand:a,SlashCommandArgument:s,ARGUMENT_TYPE:r}=t;if(!e?.addCommandObject||!a?.fromProps||e.commands?.pwardrobe)return;e.addCommandObject(a.fromProps({name:"pwardrobe",aliases:["userwardrobe"],callback:async(o,i)=>{const c=String(i??"").trim();if(!c)return Zt(),"";const d=at().find(m=>m.name.toLowerCase()===c.toLowerCase()||m.avatarId.toLowerCase()===c.toLowerCase());return d?(await pe(d.avatarId),d.name):(Zt(),"")},unnamedArgumentList:s?.fromProps?[s.fromProps({description:"User 名字（留空打开管理面板）",typeList:r?.STRING?[r.STRING]:["string"],isRequired:!1})]:[],helpString:"<div>打开 User 人设管理，或直接按名字切换当前 User。</div>"}))}catch(t){console.warn(`[${tt}] 注册斜杠命令跳过:`,t)}}async function Ga(t){const e=String(t||"").trim();if(!e)return;const a=[`User Avatars/${encodeURIComponent(e)}`];try{const s=J();typeof s.getThumbnailUrl=="function"&&!n.personaThumbnailUnsupported&&a.push(s.getThumbnailUrl("persona",e))}catch{}await Promise.all(a.map(s=>fetch(s,{cache:"reload"}).catch(()=>{})))}function Vs(){const t="__TAURITAVERN_HANDLE_BACK__";if(globalThis[t]?._stPwWrapped||!qe()&&typeof globalThis[t]!="function")return;const e=typeof globalThis[t]=="function"?globalThis[t]:null,a=()=>ua()?e?!!e():!1:qa()?!0:e?!!e():!1;a._stPwWrapped=!0,a._stPwPrev=e,globalThis[t]=a,n.disposers.push(()=>{globalThis[t]===a&&(e?globalThis[t]=e:delete globalThis[t])})}async function Va(){try{const t=J(),e=typeof t.getRequestHeaders=="function"?t.getRequestHeaders():{},a=await fetch("/api/extensions/discover",{method:"GET",headers:e});if(!a.ok)return{found:!1,isGlobal:!1};const s=await a.json();if(!Array.isArray(s))return{found:!1,isGlobal:!1};const r=s.find(o=>o?.name===ca||String(o?.name||"").endsWith(`/${tt}`));return{found:!!r,isGlobal:r?.type==="global"}}catch{return{found:!1,isGlobal:!1}}}async function Qs({manual:t=!1}={}){if(n.isCheckingUpdate||n.isUpdatingExtension)return!1;if(!t){if(!Z().autoCheckUpdate)return!1;try{globalThis.sessionStorage?.getItem(ae)==="1"&&(n.updateAvailable=!0,W(),H());const s=Number(globalThis.sessionStorage?.getItem(xe)||0);if(s>0&&Date.now()-s<ls)return n.updateAvailable}catch{}}n.isCheckingUpdate=!0,t&&(W(),H());const e=typeof AbortController<"u"?new AbortController:null,a=e?setTimeout(()=>e.abort(),12e3):null;try{const s=await Va();n.updateScopeGlobal=s.isGlobal;const r=J(),o=typeof r.getRequestHeaders=="function"?r.getRequestHeaders():{"Content-Type":"application/json"},i=await fetch("/api/extensions/version",{method:"POST",headers:o,body:JSON.stringify({extensionName:tt,global:s.isGlobal}),...e?{signal:e.signal}:{}});if(!i.ok)return t&&globalThis.toastr?.warning?.("无法连接更新检查接口，请确认酒馆网络通畅或在扩展管理中查看"),!1;const c=await i.json();try{globalThis.sessionStorage?.setItem(xe,String(Date.now()))}catch{}if(!c?.remoteUrl){n.updateAvailable=!1;try{globalThis.sessionStorage?.removeItem(ae)}catch{}return t&&globalThis.toastr?.info?.("当前为本地文件夹拷贝安装（未绑定 Git 仓库），如需在线一键更新建议通过仓库链接安装"),!1}if(c.isUpToDate===!1){n.updateAvailable=!0,t&&(n.updateDismissedThisSession=!1);try{globalThis.sessionStorage?.setItem(ae,"1")}catch{}return(t||!n.hasShownAutoUpdateToast)&&(n.hasShownAutoUpdateToast=!0,globalThis.toastr?.info?.("检测到新版本可更新！打开人设栏点顶部「一键更新」即可直接升级。","User 人设管理 · 发现新版本 ✨",{timeOut:8500,onclick:()=>{Zt()}})),!0}n.updateAvailable=!1;try{globalThis.sessionStorage?.removeItem(ae)}catch{}if(t){const d=c.currentCommitHash?` · ${String(c.currentCommitHash).slice(0,7)}`:"";globalThis.toastr?.success?.(`当前已是最新版本 (v${is}${d})`)}return!1}catch{return t&&globalThis.toastr?.warning?.("检查更新超时，请稍后再试或前往扩展管理手动更新"),!1}finally{a&&clearTimeout(a),n.isCheckingUpdate=!1,W(),H()}}async function Ys(){if(n.isUpdatingExtension)return!1;n.isUpdatingExtension=!0,W(),H();try{const t=await Va(),e=J(),a=typeof e.getRequestHeaders=="function"?e.getRequestHeaders():{"Content-Type":"application/json"},s=await fetch("/api/extensions/update",{method:"POST",headers:a,body:JSON.stringify({extensionName:tt,global:t.isGlobal})});if(!s.ok){const r=await s.text().catch(()=>"");return globalThis.toastr?.error?.(`自动更新未完成：${r||s.statusText}（可前往酒馆扩展管理中手动更新）`),!1}n.updateAvailable=!1,n.updateDismissedThisSession=!1;try{globalThis.sessionStorage?.removeItem(ae),globalThis.sessionStorage?.setItem(xe,String(Date.now()))}catch{}return await Promise.all(["index.js","style.css","manifest.json"].map(r=>fetch(`/scripts/extensions/${ca}/${r}`,{cache:"reload"}).catch(()=>{}))),n.isUpdatingExtension=!1,W(),H(),await St("更新已完成 ✨","User 人设管理已拉取最新版本并刷新缓存！现在立即重新加载页面使新功能生效吗？")?(D(),location.reload()):globalThis.toastr?.success?.("更新已完成，下次刷新页面后生效"),!0}catch(t){return globalThis.toastr?.error?.(`更新失败：${t?.message||t}`),!1}finally{n.isUpdatingExtension&&(n.isUpdatingExtension=!1,W(),H())}}async function Qa(){if(n.initialized)return;n.initialized=!0,ba(),await pa(),await yt(),await ft(),Z(),ie(),le(),Gs(),ys(),Bs(),Ft(),H(),oe(450),n.updateCheckTimerId&&clearTimeout(n.updateCheckTimerId),n.updateCheckTimerId=setTimeout(()=>{n.updateCheckTimerId=null},3200);const t=i=>{if(n.lastUserInteractionAt=Date.now(),i.key==="Escape"){if(ua())return;qa()&&i.stopPropagation()}};document.addEventListener("keydown",t),n.disposers.push(()=>document.removeEventListener("keydown",t));const e=()=>{n.lastUserInteractionAt=Date.now()};document.addEventListener("mousedown",e,{passive:!0}),document.addEventListener("touchstart",e,{passive:!0}),n.disposers.push(()=>{document.removeEventListener("mousedown",e),document.removeEventListener("touchstart",e)});const a=setInterval(()=>{try{if(document.hidden||Date.now()-n.lastUserInteractionAt>12e4)return;const i=J(),c=dt();if(!c)return;let d="",m="";if(i.groupId){const f=(Array.isArray(i.groups)?i.groups:[]).find($=>String($?.id)===String(i.groupId));if(!f)return;d=String(f.avatar_url||`group:${f.id}`).trim(),m=String(f.chat_id||i.chatId||(typeof i.getCurrentChatId=="function"?i.getCurrentChatId():"")||"active_group_chat").replace(/\.jsonl$/i,"").trim()}else{const f=i.characterId;if(f==null||Number(f)<0)return;const $=i.characters?.[f];if(!$?.avatar)return;d=String($.avatar).trim(),m=String($.chat||i.chatId||(typeof i.getCurrentChatId=="function"?i.getCurrentChatId():"")||"active_chat").replace(/\.jsonl$/i,"").trim()}if(!d||!m)return;const p=ot(c),b=`${d}::${m}`;p.usageStats.chats[b]?(p.usageStats.chats[b].durationMs=(Number(p.usageStats.chats[b].durationMs)||0)+15e3,p.usageStats.chats[b].lastActive=Date.now()):p.usageStats.extraLiveMs=(Number(p.usageStats.extraLiveMs)||0)+15e3,n.lastUsageDirty=!0}catch{}},15e3);n.disposers.push(()=>clearInterval(a));const s=()=>{document.hidden&&n.lastUsageDirty&&(n.lastUsageDirty=!1,D())};document.addEventListener("visibilitychange",s),n.disposers.push(()=>document.removeEventListener("visibilitychange",s));const r=i=>{const c=i.target;if(!(c instanceof HTMLInputElement)||c.id!=="avatar_upload_file"||!c.files||c.files.length===0)return;const d=document.querySelector("#avatar_upload_overwrite")?.value?.trim()||dt();for(const m of[700,2e3,4200])setTimeout(async()=>{const p=Date.now();d&&(n.avatarCacheBust.set(d,p),await Ga(d));const b=dt();b&&(n.avatarCacheBust.set(b,p),b!==d&&await Ga(b)),await ft(),W(),H()},m)};document.addEventListener("change",r,!0),n.disposers.push(()=>document.removeEventListener("change",r,!0));const o=document.querySelector("#persona-management-button > .drawer-toggle");if(o){const i=c=>{c?.target&&document.querySelector("#PersonaManagement")?.contains(c.target)||setTimeout(()=>{It(),oe(120)},30)};o.addEventListener("click",i),n.disposers.push(()=>o.removeEventListener("click",i))}try{const i=J(),{eventSource:c}=i,d=i.eventTypes||i.event_types;if(c&&d){const m=(f,$)=>{f&&(c.on(f,$),n.disposers.push(()=>c.removeListener?.(f,$)))},p=async()=>{await pa(),await yt(),Vs(),await ft(),ie(),le(),W(),Ft(),H(),oe(350)},b=()=>{n.lastUserInteractionAt=Date.now(),n.lastUsageDirty&&(n.lastUsageDirty=!1,D()),Ft(),H()};m(d.APP_READY,p),m(d.SETTINGS_LOADED_AFTER,p),m(d.EXTENSION_SETTINGS_LOADED,p),m(d.CHAT_LOADED,()=>{Ft(),H(),oe(300)}),m(d.CHAT_CHANGED,()=>{n.lastUsageDirty&&(n.lastUsageDirty=!1,D()),zs(),oe(300)}),m(d.MESSAGE_SENT,b),m(d.MESSAGE_RECEIVED,b),m(d.GENERATION_ENDED,b),m(d.SETTINGS_UPDATED,H),m(d.WORLDINFO_UPDATED,()=>{n.worldbookCache.clear(),H()}),m(d.PERSONA_CHANGED,()=>{Ft(),H()}),m(d.PERSONA_CREATED,async()=>{await ft(),W(),H()}),m(d.PERSONA_UPDATED,()=>{W(),H()}),m(d.PERSONA_RENAMED,()=>{W(),H()}),m(d.PERSONA_DELETED,async()=>{await ft(),W(),H()})}}catch(i){console.warn(`[${tt}] 事件订阅警告:`,i)}}async function Ks(){await Qa()}async function Js(){for(n.updateCheckTimerId&&(clearTimeout(n.updateCheckTimerId),n.updateCheckTimerId=null),n.harvestTimerId&&(clearTimeout(n.harvestTimerId),n.harvestTimerId=null),n.autoStatsScanTimerId&&(clearTimeout(n.autoStatsScanTimerId),n.autoStatsScanTimerId=null),n.avatarCacheSaveTimer&&(clearTimeout(n.avatarCacheSaveTimer),n.avatarCacheSaveTimer=null);n.disposers.length;){const t=n.disposers.pop();try{t?.()}catch{}}Xt(),ps(),document.querySelector("#PersonaManagement")?.classList.remove("st-pw-harvesting-drawer"),$e(document.querySelector("#PersonaManagement .persona_management_left_column")),document.querySelector("#st_pw_inline_left_panel")?.remove(),document.querySelector("#st_pw_group_member_modal")?.remove(),document.querySelector("#st_pw_chat_picker_modal")?.remove(),document.querySelector("#stm_pw_wardrobe_modal")?.remove(),document.querySelector("#st_pw_wb_inspector_modal")?.remove(),document.querySelector("#st_pw_preview_modal")?.remove(),document.querySelector("#st_pw_native_persona_helper")?.remove(),document.querySelector("#st_pw_topbar_btn")?.remove(),document.querySelector("#st_pw_wand_btn")?.remove(),document.querySelector("#st_persona_wardrobe_settings")?.remove(),document.querySelector("#st_pw_share_pack_file_input")?.remove(),n.worldbookCache.clear(),n.initialized=!1}async function Zs(){n.worldbookCache.clear()}async function aa({backgroundHooks:t=!1}={}){n.initialized||(t?await Qa():(ba(),await yt(),await ft(),Z(),ie()))}async function Xs(t,e={}){if(await aa({backgroundHooks:!1}),!t.isConnected)return;n.inlineOptions=e;const{initialAvatarId:a}=e;n.wardrobeDetailPage=!!a,a&&(n.savedModalDetailScrollTop=0,n.multiSelectMode=!1,n.multiSelectedIds.clear(),n.wardrobeDraft=null),n.wardrobeReorderParent=null,n.wardrobeListScrollers=[],n.wardrobeExpandedBlocks=new Set;const s=at(),r=dt();a?n.selectedAvatarId=a:(!n.selectedAvatarId||!s.some(i=>i.avatarId===n.selectedAvatarId))&&(n.selectedAvatarId=r||s[0]?.avatarId||null);let o=document.querySelector("#stm_pw_wardrobe_modal");o||(o=document.createElement("div"),o.id="stm_pw_wardrobe_modal"),o.className="st-pw-modal-backdrop stm-embedded-wardrobe",o.parentElement!==t&&(t.innerHTML="",t.appendChild(o)),Bt(o),Dt(o),o.classList.remove("st-pw-hidden"),W(),Et({force:!0})}function tr(){n.editorResizeObserver?.disconnect(),n.editorResizeObserver=null,n.inlineOptions=null,n.wardrobeListScrollers=[],n.wardrobeDraft=null;const t=document.querySelector("#stm_pw_wardrobe_modal");t&&t.classList.contains("stm-embedded-wardrobe")&&(t.wardrobePopoverCleanup?.(),t.wardrobeCharacterPickerCleanup?.(),t.classList.add("st-pw-hidden"),t.remove())}async function er(t=null){await aa({backgroundHooks:!1}),n.inlineOptions=null;const e=document.querySelector("#stm_pw_wardrobe_modal");e&&e.classList.contains("stm-embedded-wardrobe")&&(e.classList.remove("stm-embedded-wardrobe"),document.body.appendChild(e)),Ee(t)}async function ar(t,e,a,s){typeof globalThis.PersonaWardrobe_interceptGeneration=="function"&&await globalThis.PersonaWardrobe_interceptGeneration(t,e,a,s)}export{Ke as clonePersonaVariant,aa as ensureBundledWardrobeInitialized,Je as exportPersonaSharePack,xa as importPersonaSharePackData,Xs as mountInlineWardrobe,Ks as onActivate,Zs as onClean,Js as onDisable,er as openStandaloneWardrobeModal,ar as runBundledWardrobeInterceptor,tr as unmountInlineWardrobe};
