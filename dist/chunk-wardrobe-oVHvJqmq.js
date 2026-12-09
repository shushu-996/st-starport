import{bs as Je,bt as ja,bu as Oa,bv as Ra,bw as Da,bx as Wa,by as Fa}from"./chunk-index-Der_I8px.js";const Ce=12*1024**2,Ye=64*1024**2,Ha=["image/png","image/jpeg","image/webp","image/gif"];function Xe(t){const e=(a,r=0)=>a.every((s,o)=>t[r+o]===s);if(e([137,80,78,71,13,10,26,10]))return"image/png";if(e([255,216,255]))return"image/jpeg";if(e([71,73,70,56])&&(t[4]===55||t[4]===57)&&t[5]===97)return"image/gif";if(e([82,73,70,70])&&e([87,69,66,80],8))return"image/webp"}const Ze=t=>({name:typeof t.name=="string"&&t.name?t.name.slice(0,300):"头像",...t.original===!0?{original:!0}:{},...typeof t.sourceHash=="string"?{sourceHash:t.sourceHash.slice(0,512)}:{}}),ta=t=>({enabled:t.enabled===!0,interval:Oa(typeof t.interval=="number"?t.interval:1),mode:t.mode==="random"?"random":"ordered"});function Ba(t=fetch){const e=[],a=new Map;let r=0;return{assets:e,async add(s){if(!s.images.length)return;const o=[];for(const l of s.images){const c=Je(l.path);if(!c)throw new Error("轮换池中有无法读取的图片地址");let u=a.get(c);if(u===void 0){const m=await t(c,{mode:"same-origin",redirect:"error"});if(!m.ok)throw new Error(`读不到轮换图片「${l.name}」`);const f=await m.blob();if(f.size>Ce)throw new Error(`轮换图片「${l.name}」超过 12 MB`);const g=new Uint8Array(await f.arrayBuffer()),i=Xe(g);if(!i)throw new Error(`轮换图片「${l.name}」不是支持的图片格式`);if(r+=Math.ceil(g.length/3)*4,r>Ye)throw new Error("轮换图片打包后超过 64 MB，请分批导出");u=e.push(`data:${i};base64,${ja(g)}`)-1,a.set(c,u)}o.push({asset:u,...Ze({...l})})}return{...ta(s),images:o}}}}function za(t){if(typeof t!="string"||t.length>Ce*4/3+80)return;const e=t.indexOf(","),a=Ha.find(s=>t.slice(0,e)===`data:${s};base64`);if(!a)return;const r=t.slice(e+1);if(!(!r||r.length%4!==0||/[^A-Za-z0-9+/=]/.test(r)))try{const s=atob(r);if(s.length>Ce)return;const o=Uint8Array.from(s,l=>l.charCodeAt(0));return Xe(o)!==a?void 0:new File([o],"头像",{type:a})}catch{return}}function Ga(t,e){const a=new Map;let r=0;async function s(o){const l=Array.isArray(t)?t[o]:null;if(typeof l!="string"||r+l.length>Ye)return;r+=l.length;const c=za(l);if(c)try{return Je((await e(c)).path)}catch{return}}return async o=>{if(!o||typeof o!="object")return{skipped:0};const l=o;if(!Array.isArray(l.images))return{skipped:0};const c=[];for(const m of l.images){if(!m||typeof m!="object"||!Number.isSafeInteger(m.asset)||m.asset<0)continue;a.has(m.asset)||a.set(m.asset,s(m.asset));const f=await a.get(m.asset);f&&c.push({path:f,...Ze(m)})}const u=l.images.length-c.length;return c.length?{rotation:{...ta(l),images:c},skipped:u}:{skipped:u}}}const X="st-persona-wardrobe",ea="third-party/st-persona-wardrobe",Va="1.8.0",Qa=900*1e3,Ee="st_pw_last_update_check_ts",Zt="st_pw_update_available_cache",Ka=new Set(["现代都市","西幻奇幻","赛博科幻","古风仙侠","无限流/规则","古风","现代","西幻","科幻","无限流"]),aa=Object.freeze({enabled:!0,enhanceNativePersonaPanel:!0,takeoverChatPersonaSelector:!0,showTopbarButton:!1,showWandButton:!0,autoSwitchOnCharacterChat:!0,autoGroupSameName:!1,excludedAutoSameNames:[],autoCheckUpdate:!0,scanDepth:5,sortBy:"default",viewMode:"standard",collapsedSections:[],collapsedRightBlocks:[],groups:[],profiles:{},avatarUrlCache:{}}),Le=6,n={initialized:!1,disposers:[],activeFilter:"all",collapsedSections:new Set,hydratedCollapsedFromSettings:!1,expandedBoundCharsForAvatar:new Set,popupObserver:null,pendingNewChatPersonaChoice:null,lastLukerPromptedChatKey:"",batchAssignTarget:null,searchQuery:"",selectedAvatarId:null,multiSelectMode:!1,multiSelectedIds:new Set,lastMultiClickedAvatarId:"",expandedTraitIdx:null,showStatsDetail:!1,isScanningHistory:!1,scanProgressText:"",hasCompletedAutoStatsScan:!1,autoStatsScanTimerId:null,cachedHostCharacters:[],lastUserInteractionAt:Date.now(),useRawNativeLeftList:!1,diskAvatarSet:null,diskAvatarFetched:!1,personaThumbnailUnsupported:!1,avatarCacheBust:new Map,resolvedExternalAvatars:new Map,whitePlaceholderIds:new Set,isHarvestingAvatars:!1,hasCompletedFullHarvestThisSession:!1,harvestTimerId:null,avatarCacheSaveTimer:null,_probeCanvas:null,lastLeftRenderedHtml:"",lastRightRenderedHtml:"",lastModalRenderedHtml:"",inlineOptions:null,savedInlineListScrollTop:0,desktopSidebarWidth:0,editorResizeObserver:null,savedModalListScrollTop:0,savedModalDetailScrollTop:0,lastUsageDirty:!1,lastExcludedOrphanCount:0,lastMergedDuplicateCount:0,worldbookCache:new Map,lastPromptInjectedSummary:[],minimizedReturnPill:null,updateAvailable:!1,updateDismissedThisSession:!1,updateScopeGlobal:!1,isCheckingUpdate:!1,isUpdatingExtension:!1,updateCheckTimerId:null,hasShownAutoUpdateToast:!1,hostPersonasModule:null,hostWorldInfoModule:null,hostPopupModule:null};function Ie(){return!!(globalThis.__TAURITAVERN__||globalThis.__TAURITAVERN_MAIN_READY__||globalThis.__TAURI_RUNNING__||globalThis.__TAURI__)}async function sa(){const t=globalThis.__TAURITAVERN__?.ready??globalThis.__TAURITAVERN_MAIN_READY__;if(t&&typeof t.then=="function")try{await Promise.race([t,new Promise(e=>setTimeout(e,8e3))])}catch(e){console.warn(`[${X}] 等待 TauriTavern 就绪返回告警:`,e)}}function N(){n.lastLeftRenderedHtml="",n.lastRightRenderedHtml="",n.lastModalRenderedHtml=""}async function ft(){try{const t=G(),e=typeof t.getRequestHeaders=="function"?{...t.getRequestHeaders({omitContentType:!0})}:{};delete e["Content-Type"],delete e["content-type"];const a=await fetch("/api/avatars/get",{method:"POST",headers:e});if(a.ok){const r=await a.json();if(Array.isArray(r))return n.diskAvatarSet=new Set(r.map(s=>String(s||"").trim()).filter(Boolean)),n.diskAvatarFetched=!0,n.diskAvatarSet}}catch(t){console.warn(`[${X}] 读取 /api/avatars/get 跳过:`,t)}return n.diskAvatarSet}function G(){const t=globalThis.SillyTavern?.getContext?.();if(!t)throw new Error(`[${X}] SillyTavern.getContext() 不可用`);return t}async function vt(){if(!n.hostPersonasModule)try{n.hostPersonasModule=await import("/scripts/personas.js")}catch{try{n.hostPersonasModule=await import("/scripts/personas.js")}catch{}}if(!n.hostWorldInfoModule)try{n.hostWorldInfoModule=await import("/scripts/world-info.js")}catch{try{n.hostWorldInfoModule=await import("/scripts/world-info.js")}catch{}}if(!n.hostPopupModule)try{n.hostPopupModule=await import("/scripts/popup.js")}catch{try{n.hostPopupModule=await import("/scripts/popup.js")}catch{}}}function C(t){const e=globalThis.SillyTavern?.libs?.DOMPurify;return e?.sanitize?e.sanitize(String(t??"")):String(t??"").replaceAll("&","&amp;").replaceAll("<","&lt;").replaceAll(">","&gt;").replaceAll('"',"&quot;").replaceAll("'","&#39;")}function _(t){return String(t??"").replaceAll("&","&amp;").replaceAll('"',"&quot;").replaceAll("'","&#39;").replaceAll("<","&lt;").replaceAll(">","&gt;")}function ra(){if(document.querySelector("dialog[open]:not([closing])"))return!0;const t=document.querySelector("#dialogue_popup");return!!(t&&_a(t))}async function he(t,e="",{subtitle:a="",placeholder:r=""}={}){const s=_(t||""),o=a?_(a):null,l=String(e??"");try{const c=G(),u=c.Popup||n.hostPopupModule?.Popup;if(typeof u?.show?.input=="function"){const g=await u.show.input(s,o,l,{placeholder:r,rows:1});return g==null?null:String(g)}const m=c.callGenericPopup||n.hostPopupModule?.callGenericPopup,f=c.POPUP_TYPE?.INPUT??n.hostPopupModule?.POPUP_TYPE?.INPUT??2;if(typeof m=="function"){const g=o?`<h3>${s}</h3><div>${o}</div>`:s,i=await m(g,f,l,{placeholder:r,rows:1});return i===!1||i===null||i===void 0?null:String(i)}}catch(c){console.warn(`[${X}] Popup.show.input 降级:`,c)}return!Ie()&&typeof window.prompt=="function"?window.prompt(a?`${t}
${a}`:t,l):null}async function St(t,e=""){const a=_(t||""),r=e?_(e):null;try{const s=G(),o=s.Popup||n.hostPopupModule?.Popup;if(typeof o?.show?.confirm=="function")return!!await o.show.confirm(a,r);const l=s.callGenericPopup||n.hostPopupModule?.callGenericPopup,c=s.POPUP_TYPE?.CONFIRM??n.hostPopupModule?.POPUP_TYPE?.CONFIRM??1;if(typeof l=="function"){const u=r?`<h3>${a}</h3><div>${r}</div>`:a;return!!await l(u,c)}}catch(s){console.warn(`[${X}] Popup.show.confirm 降级:`,s)}return!Ie()&&typeof window.confirm=="function"?window.confirm(e?`${t}
${e}`:t):!1}function V(){const t=G();t.extensionSettings[X]||(t.extensionSettings[X]=structuredClone(aa));const e=t.extensionSettings[X];for(const[a,r]of Object.entries(aa))(!Object.hasOwn(e,a)||e[a]===void 0)&&(e[a]=structuredClone(r));if(Array.isArray(e.groups)||(e.groups=[]),Array.isArray(e.excludedAutoSameNames)||(e.excludedAutoSameNames=[]),e.autoGroupSameName=!!e.autoGroupSameName,Array.isArray(e.collapsedSections)||(e.collapsedSections=[]),Array.isArray(e.collapsedRightBlocks)||(e.collapsedRightBlocks=[]),["default","recent","duration","chats","fav","name"].includes(e.sortBy)||(e.sortBy="default"),["standard","compact","grid"].includes(e.viewMode)||(e.viewMode="standard"),n.hydratedCollapsedFromSettings||(n.collapsedSections=new Set(e.collapsedSections.map(a=>String(a||"").trim()).filter(Boolean)),n.hydratedCollapsedFromSettings=!0),(!e.profiles||typeof e.profiles!="object")&&(e.profiles={}),!e.avatarUrlCache||typeof e.avatarUrlCache!="object")e.avatarUrlCache={};else for(const[a,r]of Object.entries(e.avatarUrlCache))ut(r)&&delete e.avatarUrlCache[a];if(!e._cleanedLegacyPresetGroups){const a=new Set(Object.values(e.profiles).flatMap(r=>Array.isArray(r?.groups)?r.groups:[r?.group]).map(r=>String(r||"").trim()).filter(Boolean));e.groups=e.groups.filter(r=>!Ka.has(r)||a.has(r)),e._cleanedLegacyPresetGroups=!0}return e._migratedHideRedundantTopbar||(e.showTopbarButton=!1,e._migratedHideRedundantTopbar=!0),e._defaultCollapsedOtherCharsArchive||(e.collapsedSections.includes("other_chars_archive")||e.collapsedSections.push("other_chars_archive"),n.collapsedSections.add("other_chars_archive"),e._defaultCollapsedOtherCharsArchive=!0),e}function q(){try{G().saveSettingsDebounced?.()}catch(t){console.warn(`[${X}] saveSettingsDebounced 失败:`,t)}}const Ja=["--st-pw-base-tint","--st-pw-chat-tint","--st-pw-text","--st-pw-em","--st-pw-accent","--st-pw-dialog-bg","--st-pw-card-bg","--st-pw-card-inner-bg","--st-pw-header-bg","--st-pw-parent-header-bg","--st-pw-subfolder-bg","--st-pw-input-bg","--st-pw-pill-bg","--st-pw-pill-active-bg","--st-pw-btn-bg","--st-pw-hover-bg","--st-pw-selected-bg","--st-pw-badge-bg","--st-pw-border","--st-pw-border-subtle","--st-pw-border-strong","--st-pw-shadow"];function na(t){const e=String(t||"").trim();if(!e||e==="transparent"||e==="none")return null;const a=e.match(/^rgba?\(\s*([\d.]+)\s*[, ]\s*([\d.]+)\s*[, ]\s*([\d.]+)(?:\s*[,/]\s*([\d.]+%?))?\s*\)$/i);if(a){const s=Math.max(0,Math.min(255,Math.round(Number(a[1])||0))),o=Math.max(0,Math.min(255,Math.round(Number(a[2])||0))),l=Math.max(0,Math.min(255,Math.round(Number(a[3])||0)));let c=1;if(a[4]!==void 0){const u=String(a[4]).trim();c=u.endsWith("%")?parseFloat(u)/100:parseFloat(u),Number.isNaN(c)&&(c=1)}return{r:s,g:o,b:l,a:Math.max(0,Math.min(1,c))}}const r=e.match(/^#([0-9a-f]{3,8})$/i);if(r){const s=r[1];if(s.length===3||s.length===4){const o=parseInt(s[0]+s[0],16),l=parseInt(s[1]+s[1],16),c=parseInt(s[2]+s[2],16),u=s.length===4?parseInt(s[3]+s[3],16)/255:1;return{r:o,g:l,b:c,a:u}}if(s.length===6||s.length===8){const o=parseInt(s.slice(0,2),16),l=parseInt(s.slice(2,4),16),c=parseInt(s.slice(4,6),16),u=s.length===8?parseInt(s.slice(6,8),16)/255:1;return{r:o,g:l,b:c,a:u}}}return null}function te(t){if(!t)return .15;const e=a=>{const r=a/255;return r<=.03928?r/12.92:Math.pow((r+.055)/1.055,2.4)};return .2126*e(t.r)+.7152*e(t.g)+.0722*e(t.b)}function H(t,e,a=.5,r=1){const s=Math.max(0,Math.min(1,a)),o=1-s,l=Math.round(t.r*s+e.r*o),c=Math.round(t.g*s+e.g*o),u=Math.round(t.b*s+e.b*o);return r>=.999?`rgb(${l}, ${c}, ${u})`:`rgba(${l}, ${c}, ${u}, ${Number(r.toFixed(3))})`}function fe(){try{let t=function(T,E,P){const M=`${E}|${Object.values(P).join("|")}`;if(M!==L){L=M,T.getAttribute("data-st-pw-theme")!==E&&T.setAttribute("data-st-pw-theme",E);for(const[j,Q]of Object.entries(P))T.style.getPropertyValue(j)!==Q&&T.style.setProperty(j,Q)}};const e=document.documentElement;if(!e)return;const a=getComputedStyle(e),r=document.body?getComputedStyle(document.body):a,s=document.querySelector("#PersonaManagement")||document.querySelector(".drawer-content")||document.body,o=s?getComputedStyle(s):r;let l=null;try{l=G()?.powerUserSettings||globalThis.power_user||null}catch{l=globalThis.power_user||null}const c=(...T)=>{for(const E of T){const P=na(E);if(P&&P.a>.04)return P}return null},u=c(a.getPropertyValue("--SmartThemeBlurTintColor"),l?.blur_tint_color,o?.backgroundColor,a.getPropertyValue("--SmartThemeChatTintColor"),l?.chat_tint_color,r?.backgroundColor)||{r:28,g:30,b:38,a:.95},m=c(a.getPropertyValue("--SmartThemeChatTintColor"),l?.chat_tint_color,u)||u,f=c(a.getPropertyValue("--SmartThemeBodyColor"),l?.main_text_color,o?.color,r?.color)||{r:230,g:233,b:240,a:1},g=c(a.getPropertyValue("--SmartThemeEmColor"),l?.italics_text_color,f)||f,i=c(a.getPropertyValue("--SmartThemeQuoteColor"),l?.quote_text_color,a.getPropertyValue("--SmartThemeUnderlinedColor"),l?.underlined_text_color,a.getPropertyValue("--SmartThemeEmColor"),l?.italics_text_color)||{r:96,g:165,b:250,a:1},d=te(u),p=te(m),h=te(f),b=d>.48||p>.52||h<.36,v=document.querySelector("#PersonaManagement select.text_pole:not(.st-pw-sort-select)")||document.querySelector("#persona_connections_filter")||document.querySelector("select.text_pole"),w=v?na(getComputedStyle(v).backgroundColor):null,y={r:255,g:255,b:255},$={r:30,g:41,b:59},k=i;let L="";if(b){const T=d>.42?u:{r:236,g:240,b:246},E=p>.45?m:T,P=te(k)>.85?{r:Math.max(55,Math.min(165,T.r-75)),g:Math.max(70,Math.min(175,T.g-65)),b:Math.max(95,Math.min(195,T.b-45))}:k,M=w&&w.a>.15&&te(w)>.55?H(w,y,.7,.94):H(y,E,.88,.94);t(e,"light",{"--st-pw-base-tint":H(T,y,.78,.96),"--st-pw-chat-tint":H(E,y,.82,.95),"--st-pw-text":H(f,$,.85,1),"--st-pw-em":H(g,P,.7,1),"--st-pw-accent":H(P,$,.88,1),"--st-pw-dialog-bg":H(T,y,.65,.97),"--st-pw-card-bg":H(y,T,.72,.86),"--st-pw-card-inner-bg":H(y,E,.82,.88),"--st-pw-header-bg":H(y,P,.84,.88),"--st-pw-parent-header-bg":H(y,P,.77,.92),"--st-pw-subfolder-bg":H(y,T,.8,.88),"--st-pw-input-bg":M,"--st-pw-pill-bg":H(y,P,.89,.88),"--st-pw-pill-active-bg":H(y,P,.73,.96),"--st-pw-btn-bg":H(y,T,.78,.9),"--st-pw-hover-bg":H(y,P,.82,.92),"--st-pw-selected-bg":H(y,P,.76,.95),"--st-pw-badge-bg":H(y,P,.83,.85),"--st-pw-border":H(P,f,.62,.25),"--st-pw-border-subtle":H(P,f,.55,.16),"--st-pw-border-strong":H(P,f,.75,.52),"--st-pw-shadow":"0 10px 30px rgba(15, 23, 42, 0.14)"})}else t(e,"dark",{"--st-pw-base-tint":H(u,k,.92,.96),"--st-pw-chat-tint":H(m,k,.92,.94),"--st-pw-text":H(f,y,.92,1),"--st-pw-em":H(g,k,.78,1),"--st-pw-accent":H(k,y,.9,1),"--st-pw-dialog-bg":H(u,k,.91,.97),"--st-pw-card-bg":H(m,k,.88,.72),"--st-pw-card-inner-bg":H(u,k,.92,.58),"--st-pw-header-bg":H(u,k,.82,.82),"--st-pw-parent-header-bg":H(u,k,.75,.88),"--st-pw-subfolder-bg":H(m,k,.9,.68),"--st-pw-input-bg":H(u,k,.92,.78),"--st-pw-pill-bg":H(m,k,.86,.76),"--st-pw-pill-active-bg":H(u,k,.68,.9),"--st-pw-btn-bg":H(m,k,.86,.78),"--st-pw-hover-bg":H(u,k,.76,.84),"--st-pw-selected-bg":H(u,k,.72,.88),"--st-pw-badge-bg":H(u,k,.74,.65),"--st-pw-border":H(k,y,.65,.24),"--st-pw-border-subtle":H(k,y,.55,.15),"--st-pw-border-strong":H(k,y,.8,.56),"--st-pw-shadow":"0 12px 38px rgba(0, 0, 0, 0.58)"})}catch(t){console.warn(`[${X}] 同步宿主主题配色跳过:`,t)}}function Ya(){try{lastAppliedPaletteSig="";const t=document.documentElement;if(!t)return;t.removeAttribute("data-st-pw-theme");for(const e of Ja)t.style.removeProperty(e)}catch{}}function oa(){fe();let t=0;const e=()=>{t||(t=window.setTimeout(()=>{t=0,fe()},180))},a=new MutationObserver(e);document.documentElement&&a.observe(document.documentElement,{attributes:!0,attributeFilter:["class","data-theme"]}),document.body&&a.observe(document.body,{attributes:!0,attributeFilter:["class"]}),n.disposers.push(()=>{t&&clearTimeout(t),a.disconnect()})}function Et(t){const e=String(t??"").trim();if(!e)return"";const a=e.split("/").map(r=>r.trim()).filter(Boolean);return a.length===0?"":a.length===1?a[0]:`${a[0]}/${a.slice(1).join("·")}`}function at(t){const e=Et(t),a=e.indexOf("/");return a>0&&a<e.length-1?{fullName:e,parent:e.slice(0,a),child:e.slice(a+1),isSubgroup:!0}:{fullName:e,parent:e,child:"",isSubgroup:!1}}function ge(t){const e=new Map;for(const s of t){const o=at(s.name);o.isSubgroup&&e.set(o.parent,(e.get(o.parent)||0)+1)}const a=[],r=new Map;for(const s of t){const o=at(s.name),l=(e.get(o.parent)||0)>0;if(!o.isSubgroup&&!l){a.push({kind:"leaf",key:s.name,sectionId:s.id,group:s,uniqueCount:s.members.length});continue}let c=r.get(o.parent);c||(c={kind:"parent",key:o.parent,parentName:o.parent,sectionId:`gparent:${o.parent}`,directGroup:null,children:[],uniqueMemberIds:new Set,uniqueCount:0},r.set(o.parent,c),a.push(c));for(const u of s.members)c.uniqueMemberIds.add(u.avatarId);c.uniqueCount=c.uniqueMemberIds.size,o.isSubgroup?c.children.push({childName:o.child,group:s}):c.directGroup=s}return a}function Xa(t){const e=[],a=new Set,r=s=>{const o=at(s);!o.parent||a.has(o.parent)||(a.add(o.parent),e.push(o.parent))};for(const s of t?.groups||[])r(s);for(const s of Object.values(t?.profiles||{}))for(const o of rt(s))r(o);return e}function Te(t){if(!(t instanceof Map)||t.size===0)return!1;const e=V(),a=o=>t.has(o)?t.get(o):o,r=[],s=new Set;for(const o of e.groups||[]){const l=Et(a(o));l&&!s.has(l)&&(s.add(l),r.push(l))}for(const o of t.values()){const l=Et(o);l&&!s.has(l)&&(s.add(l),r.push(l))}e.groups=r;for(const o of Object.values(e.profiles||{})){if(!o||typeof o!="object")continue;const l=rt(o);l.some(c=>t.has(c))&&Dt(o,l.map(a))}if(n.activeFilter.startsWith("group:")){const o=n.activeFilter.slice(6);if(t.has(o)){const l=Et(t.get(o)),c=at(o),u=at(l);!c.isSubgroup&&u.isSubgroup?n.activeFilter=`gparent:${u.parent}`:l&&(n.activeFilter=`group:${l}`)}}for(const o of t.values()){const l=at(o);l.isSubgroup&&n.collapsedSections.delete(`gparent:${l.parent}`),l.fullName&&n.collapsedSections.delete(`group:${l.fullName}`)}return!0}function ia(t,e=""){const a=[],r=new Set,s=o=>{const l=Et(o);!l||r.has(l)||(r.add(l),a.push(l))};if(Array.isArray(t))for(const o of t)s(o);else typeof e=="string"&&e.trim()&&s(e);return a}function rt(t){return!t||typeof t!="object"?[]:ia(t.groups,t.group)}function Dt(t,e){if(!t||typeof t!="object")return[];const a=ia(Array.isArray(e)?e:[e]);return t.groups=a,t.group=a[0]||"",a}function xe(t,e){const a=String(e??"").trim();return a?rt(t).includes(a):!1}function zt(t,e){const a=String(e??"").trim();if(!a||!t)return rt(t);const r=rt(t);return r.includes(a)||r.push(a),Dt(t,r)}function ee(t,e){const a=String(e??"").trim();if(!a||!t)return rt(t);const r=rt(t).filter(s=>s!==a);return Dt(t,r)}function la(t,{excludeGroup:e="",maxVisible:a=1}={}){const r=rt(t),s=e?r.filter(u=>u!==e):r;if(s.length===0)return"";const o=s.slice(0,a),l=s.length-o.length,c=e?"也在:":"";return o.map(u=>`<span class="st-pw-tiny-tag" title="所属分组：${_(r.join(" / "))}">${c}${C(u)}</span>`).join("")+(l>0?`<span class="st-pw-tiny-tag" title="所属分组：${_(r.join(" / "))}">+${l}组</span>`:"")}function ot(t){const e=V();e.profiles[t]||(e.profiles[t]={favorite:!1,group:"",groups:[],tags:[],boundCharacters:[],note:"",extraWorldbooks:[],traits:[],presets:[],activePresetId:"",lastUsedAt:0,usageStats:{chats:{},extraLiveMs:0}});const a=e.profiles[t];return typeof a.favorite!="boolean"&&(a.favorite=!1),typeof a.group!="string"&&(a.group=""),Dt(a,Array.isArray(a.groups)?a.groups:a.group?[a.group]:[]),Array.isArray(a.tags)||(a.tags=[]),Array.isArray(a.boundCharacters)||(a.boundCharacters=[]),typeof a.note!="string"&&(a.note=""),Array.isArray(a.extraWorldbooks)||(a.extraWorldbooks=[]),Array.isArray(a.traits)||(a.traits=[]),Array.isArray(a.presets)||(a.presets=[]),typeof a.activePresetId!="string"&&(a.activePresetId=""),typeof a.lastUsedAt!="number"&&(a.lastUsedAt=0),(!a.usageStats||typeof a.usageStats!="object")&&(a.usageStats={chats:{},extraLiveMs:0}),(!a.usageStats.chats||typeof a.usageStats.chats!="object")&&(a.usageStats.chats={}),typeof a.usageStats.extraLiveMs!="number"&&(a.usageStats.extraLiveMs=0),a}function Pe(t){const e=Math.max(0,Number(t)||0);return e<=0?"0分":e<6e4?"<1分":e<36e5?`${Math.round(e/6e4)}分`:`${(e/36e5).toFixed(1).replace(/\.0$/,"")}h`}function qe(t){const e=Math.max(0,Number(t)||0);if(e<=0)return"0 分";if(e<6e4)return`${Math.max(1,Math.round(e/1e3))} 秒`;const a=Math.floor(e/6e4);if(a<60){const o=Math.round(e%6e4/1e3);return o>0?`${a} 分 ${o} 秒`:`${a} 分钟`}const r=Math.floor(a/60),s=a%60;return s>0?`${r} 小时 ${s} 分`:`${r} 小时`}function Ut(t){const e=ot(t),a=Object.values(e.usageStats?.chats||{}).filter(f=>f&&typeof f=="object"&&f.charName),r=new Map;let s=0,o=0,l=0,c=Math.max(0,Number(e.usageStats?.extraLiveMs)||0),u=0;for(const f of a){s++;const g=Math.max(0,Number(f.userMsgs)||0),i=Math.max(0,Number(f.aiMsgs)||0),d=Math.max(0,Number(f.durationMs)||0),p=Math.max(0,Number(f.lastChatAt)||0);o+=g,l+=i,c+=d,p>u&&(u=p);const h=String(f.charName).trim().toLowerCase();r.has(h)||r.set(h,{charName:f.charName,charAvatar:f.charAvatar||"",chatCount:0,userMsgs:0,aiMsgs:0,durationMs:0,lastChatAt:0});const b=r.get(h);b.chatCount++,b.userMsgs+=g,b.aiMsgs+=i,b.durationMs+=d,p>b.lastChatAt&&(b.lastChatAt=p)}const m=[...r.values()].sort((f,g)=>g.durationMs-f.durationMs||g.chatCount-f.chatCount);return{charCount:m.length,chatCount:s,userMsgs:o,aiMsgs:l,totalMsgs:o+l,durationMs:c,lastChatAt:u,byCharacter:m}}function yt(){try{const t=V();t.collapsedSections=[...n.collapsedSections],q()}catch{}}function kt(t){try{const e=V();return Array.isArray(e.collapsedRightBlocks)&&e.collapsedRightBlocks.includes(t)}catch{return!1}}function Za(t){if(!t)return;const e=V();Array.isArray(e.collapsedRightBlocks)||(e.collapsedRightBlocks=[]);const a=e.collapsedRightBlocks.indexOf(t);a!==-1?e.collapsedRightBlocks.splice(a,1):e.collapsedRightBlocks.push(t),q(),N()}function lt(t,e="default"){if(!Array.isArray(t)||t.length<=1||!e||e==="default")return t;const a=new Map,r=s=>(a.has(s.avatarId)||a.set(s.avatarId,Ut(s.avatarId)),a.get(s.avatarId));return[...t].sort((s,o)=>{if(e==="fav"){const l=!!s.meta?.favorite,c=!!o.meta?.favorite;if(l!==c)return l?-1:1}else if(e==="recent"){const l=r(s),c=r(o),u=Math.max(Number(s.meta?.lastUsedAt)||0,l.lastChatAt||0,s.isActive?1:0),m=Math.max(Number(o.meta?.lastUsedAt)||0,c.lastChatAt||0,o.isActive?1:0);if(m!==u)return m-u}else if(e==="duration"){const l=r(s),c=r(o);if(c.durationMs!==l.durationMs)return c.durationMs-l.durationMs;if(c.chatCount!==l.chatCount)return c.chatCount-l.chatCount}else if(e==="chats"){const l=r(s),c=r(o);if(c.chatCount!==l.chatCount)return c.chatCount-l.chatCount;if(c.charCount!==l.charCount)return c.charCount-l.charCount;if(c.durationMs!==l.durationMs)return c.durationMs-l.durationMs}else if(e==="name")return String(s.name||"").localeCompare(String(o.name||""),"zh-CN",{numeric:!0,sensitivity:"base"});return 0})}function ca(t){const e=[...new Set((t.groups||[]).map(a=>Et(a)).filter(Boolean))];for(const a of Object.values(t.profiles||{}))for(const r of rt(a))r&&!e.includes(r)&&e.push(r);return e}function ts(t,e){const a=Et(t);if(!a)return;const r=V(),s=ca(r),o=at(a);if(o.isSubgroup){const l=[];for(let m=0;m<s.length;m++){const f=at(s[m]);f.isSubgroup&&f.parent===o.parent&&l.push(m)}const c=l.findIndex(m=>s[m]===a);if(c===-1)return;const u=l.map(m=>s[m]);if(e==="top"&&c>0)u.splice(c,1),u.unshift(a);else if(e==="up"&&c>0)[u[c-1],u[c]]=[u[c],u[c-1]];else if(e==="down"&&c<u.length-1)[u[c+1],u[c]]=[u[c],u[c+1]];else return;l.forEach((m,f)=>{s[m]=u[f]}),r.groups=s,N(),q(),O();return}da(a,e)}function da(t,e){const a=String(t||"").trim();if(!a)return;const r=V(),s=ca(r),o=[],l=new Map;for(const u of s){const m=at(u).parent;let f=l.get(m);f||(f={key:m,items:[]},l.set(m,f),o.push(f)),f.items.push(u)}const c=o.findIndex(u=>u.key===a);if(c!==-1){if(e==="top"&&c>0){const[u]=o.splice(c,1);o.unshift(u)}else if(e==="up"&&c>0)[o[c-1],o[c]]=[o[c],o[c-1]];else if(e==="down"&&c<o.length-1)[o[c+1],o[c]]=[o[c],o[c+1]];else return;r.groups=o.flatMap(u=>u.items),N(),q(),O()}}const pa=new Set(["","unused","system","assistant","{{user}}","<user>"]);function Me(t){if(t==null||t==="")return 0;if(typeof t=="number"&&Number.isFinite(t)&&t>0)return t<1e11?Math.round(t*1e3):t;const e=String(t).trim();if(!e)return 0;if(/^\d{10,13}$/.test(e)){const l=Number(e);if(Number.isFinite(l)&&l>0)return l<1e11?l*1e3:l}const a=Date.parse(e);if(Number.isFinite(a)&&a>0)return a;const r=e.replace(/(\d)(am|pm)\b/i,"$1 $2");if(r!==e){const l=Date.parse(r);if(Number.isFinite(l)&&l>0)return l}const s=e.match(/(\d{4})[-/](\d{1,2})[-/](\d{1,2})\s*@?\s*(\d{1,2})h\s*(\d{1,2})m(?:\s*(\d{1,2})s)?/i);if(s)return new Date(Number(s[1]),Number(s[2])-1,Number(s[3]),Number(s[4]),Number(s[5]),Number(s[6]||0)).getTime();const o=e.match(/(\d{4})年(\d{1,2})月(\d{1,2})日\s*(\d{1,2}):(\d{1,2})(?::(\d{1,2}))?/);return o?new Date(Number(o[1]),Number(o[2])-1,Number(o[3]),Number(o[4]),Number(o[5]),Number(o[6]||0)).getTime():0}function Ne(t){let e=String(t||"").trim();if(!e)return"";e=e.replace(/\\/g,"/");const a=e.lastIndexOf("/");a!==-1&&(e=e.slice(a+1));const r=e.indexOf("?");r!==-1&&(e=e.slice(0,r));const s=e.indexOf("#");return s!==-1&&(e=e.slice(0,s)),e.trim()}function es(t){if(!t||typeof t=="boolean")return"";const e=String(t).trim();if(!e)return"";const a=e.toLowerCase();if(a==="false"||a==="true"||a==="null"||a==="undefined"||a==="unused")return"";if(e.includes("?"))try{const o=new URL(e,globalThis.location?.origin&&globalThis.location.origin!=="null"?globalThis.location.origin:"http://127.0.0.1/"),l=o.searchParams.get("file")||o.searchParams.get("avatar")||"";if(l.trim())return Ne(l)}catch{}let r=e;try{r=decodeURIComponent(e)}catch{}const s=Ne(r);return!s||s.toLowerCase()==="thumbnail"?"":s}function as(t,e,a,r){const s=es(t)||Ne(t);if(!s)return"";if(e.has(s))return s;const o=s.toLowerCase();if(a.has(o))return a.get(o);const l=o.replace(/\.(png|webp|jpg|jpeg|gif|avif)$/i,"");return l&&r.has(l)?r.get(l):""}function Ue({charName:t,charAvatar:e,chatId:a,headerObj:r,messages:s,allPersonas:o,fallbackAvatarId:l="",unattributedUserFallbackId:c=""}){if(!t||!a||!Array.isArray(s)||s.length===0)return!1;const u=new Map(o.map(U=>[U.avatarId,U])),m=new Map(o.map(U=>[U.avatarId.toLowerCase(),U.avatarId])),f=new Map;for(const U of o){const K=U.avatarId.toLowerCase().replace(/\.(png|webp|jpg|jpeg|gif|avif)$/i,"");K&&!f.has(K)&&f.set(K,U.avatarId)}const g=U=>as(U,u,m,f),i=U=>{const K=String(U||"").trim().toLowerCase();if(!K||pa.has(K))return null;let nt=o.filter(st=>st.name.trim().toLowerCase()===K);return nt.length===0&&(nt=o.filter(st=>st.title&&st.title.trim().toLowerCase()===K)),nt.length===0?null:nt.length===1?nt[0].avatarId:(nt.find(st=>st.meta.boundCharacters.some(I=>I.toLowerCase()===t.toLowerCase()))||nt[0]).avatarId},d=g(l),p=g(c),h=r?.chat_metadata||{};let b="";const v=g(h?.luker_last_user_persona?.avatar),w=g(h?.persona||h?.user_avatar||h?.tainted_persona);v?b=v:w?b=w:h?.luker_last_user_persona?.name?b=i(h.luker_last_user_persona.name)||"":r?.user_name&&!pa.has(String(r.user_name).trim().toLowerCase())&&(b=i(r.user_name)||"");const y=[];let $=0,k=0,L=0,T=0;const E=new Map;for(const U of s){if(!U||typeof U!="object"||U.is_system)continue;const K=Me(U.send_date??U.timestamp??U.date);K>0&&(y.push(K),K>T&&(T=K));const nt=Me(U.gen_started??U.extra?.gen_started),st=Me(U.gen_finished??U.extra?.gen_finished);if(nt>0&&st>nt&&st-nt<6e5&&($+=st-nt),U.is_user){k++;let I=g(U.force_avatar)||g(U.extra?.persona||U.persona);!I&&U.name&&(I=i(U.name)||""),I||(I=b||d),I||(String(U.name||"").trim().toLowerCase()==="user"&&u.has("user-default.png")?I="user-default.png":p&&(I=p)),I&&u.has(I)&&E.set(I,(E.get(I)||0)+1)}else L++}if(E.size===0){const U=b||d;U&&u.has(U)&&(k>0||L>0)&&E.set(U,k)}if(E.size===0)return!1;y.sort((U,K)=>U-K);let P=0;if(y.length>=2){for(let U=1;U<y.length;U++){const K=y[U]-y[U-1];K>0&&(P+=K<=10*6e4?K:9e4)}P+=45e3}else(k>0||L>0)&&(P=k*6e4+L*2e4);const M=Math.max(P,$),j=Math.max(1,[...E.values()].reduce((U,K)=>U+K,0)),Q=`${e||t}::${a}`;let F=!1;for(const[U,K]of E.entries()){const nt=E.size===1?1:Math.max(.1,K/j),st=ot(U),I=st.usageStats.chats[Q],R=Math.round(M*nt),J=Math.round(L*nt),B=Math.max(I?.durationMs||0,R),_t=T||I?.lastChatAt||Date.now();(!I||I.userMsgs!==K||I.aiMsgs!==J||B-(I.durationMs||0)>=3e4||I.charName!==t)&&(F=!0),st.usageStats.chats[Q]={charName:t,charAvatar:e||"",chatId:a,userMsgs:K,aiMsgs:J,durationMs:B,lastChatAt:_t}}return F}function ua(t){if(Array.isArray(t))return t;if(t&&typeof t=="object"){if(Array.isArray(t.messages))return t.messages;if(Array.isArray(t.chat))return t.chat}return[]}function Wt(){try{const t=G(),e=Array.isArray(t.chat)?t.chat:[];if(e.length===0)return;let a="",r="",s="";if(t.groupId){const m=(Array.isArray(t.groups)?t.groups:[]).find(g=>String(g?.id)===String(t.groupId));if(!m)return;const f=String(m.name||m.id||"").trim();if(!f)return;a=`${f} (群聊)`,r=String(m.avatar_url||`group:${m.id}`).trim(),s=String(m.chat_id||t.chatId||(typeof t.getCurrentChatId=="function"?t.getCurrentChatId():"")||"").replace(/\.jsonl$/i,"").trim()}else{const m=Lt();if(!m?.name)return;const f=(Array.isArray(t.characters)?t.characters:[])[m.index];a=m.name,r=m.avatar,s=String(t.chatId||f?.chat||(typeof t.getCurrentChatId=="function"?t.getCurrentChatId():"")||"").replace(/\.jsonl$/i,"").trim()}if(!s)return;const o=tt();if(o.length===0)return;const l=dt(),c=t.powerUserSettings||globalThis.power_user||{},u=l||c.default_persona||o[0]?.avatarId||"";Ue({charName:a,charAvatar:r,chatId:s,headerObj:{user_name:t.name1,chat_metadata:t.chatMetadata||globalThis.chat_metadata||{}},messages:e,allPersonas:o,fallbackAvatarId:l,unattributedUserFallbackId:u})&&(N(),q())}catch(t){console.warn(`[${X}] 记录当前聊天统计跳过:`,t)}}async function ma({silent:t=!1}={}){if(!n.isScanningHistory){n.isScanningHistory=!0,t||(n.scanProgressText="准备扫描…",N(),O());try{await ft();const e=G(),a=typeof e.getRequestHeaders=="function"?e.getRequestHeaders():{"Content-Type":"application/json"};let r=Array.isArray(e.characters)?e.characters:[];if(r.length>0)n.cachedHostCharacters=r;else try{const g=await fetch("/api/characters/all",{method:"POST",headers:a,body:JSON.stringify({})});if(g.ok){const i=await g.json();Array.isArray(i)&&i.length>0&&(r=i,n.cachedHostCharacters=i)}}catch{}const s=Array.isArray(e.groups)?e.groups:[],o=tt(),l=e.powerUserSettings||globalThis.power_user||{},c=dt(),u=l.default_persona||c||(o.length===1?o[0].avatarId:"");let m=0,f=0;for(let g=0;g<r.length;g++){const i=r[g],d=String(i?.name||"").trim(),p=String(i?.avatar||"").trim();if(!d||!p)continue;t||(n.scanProgressText=`扫描中 (${g+1}/${r.length})：${d}`,Ct({forceRight:!0}));let h=[];try{const y=await fetch("/api/characters/chats",{method:"POST",headers:a,body:JSON.stringify({avatar_url:p,ch_name:d,metadata:!0})});if(y.ok){const $=await y.json();h=Array.isArray($)?$:Object.values($||{})}}catch{}if(!Array.isArray(h)||h.length===0)continue;let b=!1;const v=o.filter(y=>y.meta.boundCharacters.some($=>$.toLowerCase()===d.toLowerCase())),w=v.length===1?v[0].avatarId:"";for(const y of h){const $=String(y?.file_name||y?.file_id||"").trim();if(!$)continue;const k=$.replace(/\.jsonl$/i,"");try{const L=await fetch("/api/chats/get",{method:"POST",headers:a,body:JSON.stringify({ch_name:d,file_name:k,avatar_url:p,allow_not_found:!0})});if(!L.ok)continue;const T=ua(await L.json());if(!Array.isArray(T)||T.length===0)continue;const E=T[0],P=E&&typeof E=="object"&&!Object.hasOwn(E,"mes")&&(Object.hasOwn(E,"user_name")||Object.hasOwn(E,"chat_metadata")),M=P?{...E,chat_metadata:{...y?.chat_metadata||{},...E.chat_metadata||{}}}:{chat_metadata:y?.chat_metadata||{}},j=P?T.slice(1):T;if(j.length===0)continue;Ue({charName:d,charAvatar:p,chatId:k,headerObj:M,messages:j,allPersonas:o,fallbackAvatarId:w,unattributedUserFallbackId:w||u})&&(f++,b=!0)}catch{}}b&&m++}for(let g=0;g<s.length;g++){const i=s[g],d=String(i?.name||i?.id||"").trim();if(!d)continue;const p=`${d} (群聊)`,h=String(i?.avatar_url||`group:${i.id}`).trim(),b=new Set;if(i?.chat_id&&b.add(String(i.chat_id).replace(/\.jsonl$/i,"").trim()),Array.isArray(i?.chats))for(const $ of i.chats){const k=String($||"").replace(/\.jsonl$/i,"").trim();k&&b.add(k)}if(b.size===0)continue;const v=o.filter($=>$.meta.boundCharacters.some(k=>k.toLowerCase()===d.toLowerCase())),w=v.length===1?v[0].avatarId:"";let y=!1;for(const $ of b)try{const k=await fetch("/api/chats/group/get",{method:"POST",headers:a,body:JSON.stringify({id:$,allow_not_found:!0})});if(!k.ok)continue;const L=ua(await k.json());if(!Array.isArray(L)||L.length===0)continue;const T=L[0],E=T&&typeof T=="object"&&!Object.hasOwn(T,"mes")&&(Object.hasOwn(T,"user_name")||Object.hasOwn(T,"chat_metadata")),P=E?T:{chat_metadata:{}},M=E?L.slice(1):L;if(M.length===0)continue;Ue({charName:p,charAvatar:h,chatId:$,headerObj:P,messages:M,allPersonas:o,fallbackAvatarId:w,unattributedUserFallbackId:w||u})&&(f++,y=!0)}catch{}y&&m++}if(Wt(),r.length>0||s.length>0){const g=V();g._autoScannedStatsVersion=2}q(),t||globalThis.toastr?.success?.(`历史统计回溯完成：共扫描识别 ${m} 个角色/群聊、${f} 个聊天档`)}catch(e){console.error(`[${X}] 历史聊天扫描异常:`,e),t||globalThis.toastr?.error?.(`扫描出错：${e.message}`)}finally{n.isScanningHistory=!1,n.scanProgressText="",N(),O()}}}function ae(t=500){if(!(n.isScanningHistory||n.hasCompletedAutoStatsScan)){if(V()._autoScannedStatsVersion===2){n.hasCompletedAutoStatsScan=!0;return}n.autoStatsScanTimerId||(n.autoStatsScanTimerId=setTimeout(async()=>{if(n.autoStatsScanTimerId=null,!(n.isScanningHistory||n.hasCompletedAutoStatsScan))try{n.hasCompletedAutoStatsScan=!0,await ma({silent:!0})}catch{}},t))}}function se(){try{const t=G(),e=Array.isArray(t.characters)&&t.characters.length>0?t.characters:n.cachedHostCharacters,a=t.characterId!==void 0&&t.characterId!==null?Number(t.characterId):-1,r=s=>s?typeof t.getThumbnailUrl=="function"?t.getThumbnailUrl("avatar",s):`/characters/${encodeURIComponent(s)}`:"";return e.map((s,o)=>({index:o,name:String(s?.name||"").trim(),avatar:String(s?.avatar||"").trim(),avatarUrl:r(s?.avatar),isCurrent:o===a&&Array.isArray(t.characters)&&t.characters.length>0})).filter(s=>s.name)}catch{return[]}}function Lt(){return se().find(t=>t.isCurrent)||null}function je(){const t=new Set;try{const a=G();if(typeof a.getWorldInfoNames=="function")for(const r of a.getWorldInfoNames())typeof r=="string"&&r.trim()&&t.add(r.trim())}catch{}if(Array.isArray(n.hostWorldInfoModule?.world_names))for(const a of n.hostWorldInfoModule.world_names)typeof a=="string"&&a.trim()&&t.add(a.trim());if(Array.isArray(globalThis.world_names))for(const a of globalThis.world_names)typeof a=="string"&&a.trim()&&t.add(a.trim());const e=["#world_editor_select option","#persona_description_lorebook option","#character_world option"];for(const a of e)document.querySelectorAll(a).forEach(r=>{const s=(r.textContent||"").trim(),o=(r.value||"").trim();s&&!s.startsWith("---")&&!s.startsWith("Select")&&!s.includes("None")&&!s.includes("无")&&o!==""&&t.add(s)});return[...t].sort((a,r)=>a.localeCompare(r,"zh-CN"))}function dt(){if(typeof n.hostPersonasModule?.user_avatar=="string"&&n.hostPersonasModule.user_avatar.trim())return n.hostPersonasModule.user_avatar.trim();if(typeof globalThis.user_avatar=="string"&&globalThis.user_avatar.trim())return globalThis.user_avatar.trim();const t=document.querySelector("#user_avatar_block .avatar-container.selected[data-avatar-id]");if(t)return t.getAttribute("data-avatar-id")||"";try{const e=G(),a=e.powerUserSettings||globalThis.power_user;if(a?.chat_metadata?.persona)return a.chat_metadata.persona;if(e.chatMetadata?.persona)return e.chatMetadata.persona;if(a?.personas&&typeof a.personas=="object"){const r=Object.entries(a.personas),s=r.find(([l,c])=>{const u=a.persona_descriptions?.[l]?.description??"";return c===e.name1&&u===(a.persona_description??"")});if(s)return s[0];const o=r.find(([l,c])=>c===e.name1);if(o)return o[0]}if(a?.default_persona)return a.default_persona}catch{}return""}function ss(){if(!n.personaThumbnailUnsupported)try{const t=document.querySelector("#user_avatar_block .avatar-container[data-avatar-id] img[src]")?.getAttribute("src")||"";t&&t.includes("User Avatars/")&&!t.includes("thumbnail")&&(n.personaThumbnailUnsupported=!0)}catch{}}function jt(t){const e=String(t||"").trim();if(!e)return"img/ai4.png";const a=n.avatarCacheBust.get(e);return`User Avatars/${encodeURIComponent(e)}${a?`?t=${a}`:""}`}function ba(t){const e=String(t||"").trim();if(!e||e==="none")return"";const a=e.match(/url\((['"]?)(.*?)\1\)/i)?.[2]?.trim()||"";return ut(a)?"":a}function ut(t){const e=String(t||"").trim();return!!(!e||e.includes("R0lGODlhAQAB")||e.includes("R0lGODdhAQAB")||e.includes("iVBORw0KGgoAAAANSUhEUgAAAAEAAAAB")||e.startsWith("data:image/")&&e.length<240||e==="about:blank")}function Oe(t){if(!t||typeof t.getAttribute!="function")return"";for(const e of["data-src","data-lazy-src","data-original","data-url","data-echo","data- lazy"]){const a=String(t.getAttribute(e)||"").trim();if(a&&!ut(a))return a}return""}function ha(t){if(typeof t!="string")return!1;const e=t.trim();return!e||e.length>2e6||ut(e)?!1:e.startsWith("https://")||e.startsWith("http://")||e.startsWith("data:image/")||e.startsWith("blob:")||e.startsWith("/user/images/")||e.startsWith("user/images/")||e.startsWith("/assets/")||e.startsWith("assets/")?!0:/\.(png|webp|jpg|jpeg|gif|avif|svg)(\?.*)?$/i.test(e)}function Ot(t,e){const a=String(t||"").trim();if(!a||ut(a)||a.endsWith("img/ai4.png")||a==="img/ai4.png")return!1;if(a.startsWith("blob:")||a.startsWith("data:image/"))return!0;const r=String(e||"").trim(),s=encodeURIComponent(r);try{const o=new URL(a,globalThis.location?.href||"http://127.0.0.1/");if(!(!globalThis.location?.origin||globalThis.location.origin==="null"||o.origin===globalThis.location.origin))return!0;const l=o.pathname||"";if(l.endsWith("/thumbnail")&&o.searchParams.get("type")==="persona"){const c=o.searchParams.get("file")||"";return!!(r&&c&&c!==r)}return l.includes("/User%20Avatars/")||l.includes("/User Avatars/")?!!(r&&!l.endsWith(`/${s}`)&&!l.endsWith(`/${r}`)):!0}catch{return!a.includes("thumbnail?type=persona")&&!a.includes(`User Avatars/${s}`)&&!a.includes(`User Avatars/${r}`)}}function rs(t){const e=String(t||"").trim();return!e||e.startsWith("blob:")||ut(e)?!1:e.startsWith("data:image/")?e.length<=48e3:!0}function ns(){n.avatarCacheSaveTimer&&clearTimeout(n.avatarCacheSaveTimer),n.avatarCacheSaveTimer=setTimeout(()=>{n.avatarCacheSaveTimer=null,q()},1500)}function Gt(t,e){const a=String(t||"").trim(),r=String(e||"").trim();if(!a||!r||ut(r))return!1;const s=n.resolvedExternalAvatars.get(a);n.resolvedExternalAvatars.set(a,r),n.whitePlaceholderIds.delete(a);try{const o=V();rs(r)&&o.avatarUrlCache[a]!==r&&(o.avatarUrlCache[a]=r,ns())}catch{}if(s!==r){try{const o=globalThis.CSS?.escape?globalThis.CSS.escape(a):a.replaceAll('"','\\"');document.querySelectorAll(`#st_pw_inline_left_panel img[data-avatar-id="${o}"], #stm_pw_wardrobe_modal img[data-avatar-id="${o}"], #st_pw_native_persona_helper img[data-avatar-id="${o}"]`).forEach(l=>{l.getAttribute("src")!==r&&(l.dataset.triedExt="1",l.classList.remove("st-pw-placeholder-pending"),l.setAttribute("src",r))})}catch{}return!0}return!1}function re(){let t=0;try{const e=G(),a=e.powerUserSettings||globalThis.power_user||{},r=a.personas&&typeof a.personas=="object"?a.personas:{},s=a.persona_descriptions&&typeof a.persona_descriptions=="object"?a.persona_descriptions:{},o=new Set([...Object.keys(r),...Object.keys(s),...n.diskAvatarSet instanceof Set?[...n.diskAvatarSet]:[]]);if(o.size===0)return 0;const l=m=>{if(ha(m))return m.trim();if(m&&typeof m=="object"&&!Array.isArray(m)){for(const f of["avatarUrl","avatar_url","cloudAvatar","cloud_avatar","customAvatar","custom_avatar","url","src","image","img","icon"])if(ha(m[f]))return m[f].trim()}return""};for(const m of o){const f=s[m];if(!f||typeof f!="object")continue;const g=l(f);g&&Ot(g,m)&&Gt(m,g)&&t++}const c=(m,f=0)=>{if(!m||typeof m!="object"||f>3)return;if(Array.isArray(m)){if(m.length>2e3)return;for(const i of m){if(!i||typeof i!="object")continue;const d=String(i.avatarId||i.avatar||i.id||i.key||i.file||"").trim();if(d&&o.has(d)){const p=l(i);p&&Ot(p,d)&&Gt(d,p)&&t++}}return}const g=Object.entries(m);if(!(g.length>3e3))for(const[i,d]of g){if(o.has(i)){const p=l(d);if(p&&Ot(p,i)){Gt(i,p)&&t++;continue}}d&&typeof d=="object"&&c(d,f+1)}},u=e.extensionSettings||{};for(const[m,f]of Object.entries(u))m===X||!f||typeof f!="object"||c(f,0);if(typeof globalThis.localStorage<"u")for(let m=0;m<globalThis.localStorage.length;m++){const f=globalThis.localStorage.key(m)||"";if(!/avatar|persona|tuchuang|cloud|img|pic|图床|头像|人设/i.test(f)||f.includes(X))continue;const g=globalThis.localStorage.getItem(f)||"";if(!(!g||g.length>2e6||g[0]!=="{"&&g[0]!=="["))try{c(JSON.parse(g),0)}catch{}}}catch{}return t}function fa(t){try{if(!(t instanceof HTMLImageElement)||!t.complete)return!1;const e=t.naturalWidth||0,a=t.naturalHeight||0;if(e===0||a===0)return!1;if(e<=4&&a<=4)return!0;if(!n._probeCanvas&&typeof document.createElement=="function"){const i=document.createElement("canvas");typeof i.getContext=="function"&&(i.width=6,i.height=6,n._probeCanvas=i)}const r=n._probeCanvas?.getContext?.("2d",{willReadFrequently:!0});if(!r)return!1;r.clearRect(0,0,6,6),r.drawImage(t,0,0,6,6);const s=r.getImageData(0,0,6,6).data;let o=255,l=0,c=255,u=0,m=255,f=0,g=255;for(let i=0;i<s.length;i+=4){const d=s[i],p=s[i+1],h=s[i+2],b=s[i+3];d<o&&(o=d),d>l&&(l=d),p<c&&(c=p),p>u&&(u=p),h<m&&(m=h),h>f&&(f=h),b<g&&(g=b)}return g===0&&l===0&&u===0&&f===0||g>=240&&o>=235&&c>=235&&m>=235&&l-o<=6&&u-c<=6&&f-m<=6}catch{return!1}}function ne(){let t=0;try{const e=document.querySelector("#user_avatar_block");if(!e)return 0;e.querySelectorAll(".avatar-container[data-avatar-id]").forEach(a=>{const r=a.getAttribute("data-avatar-id")?.trim();if(!r)return;const s=a.querySelector(".avatar"),o=a.querySelectorAll("img");for(const l of o){const c=Oe(l),u=[c,l.getAttribute("src"),l.currentSrc];for(const f of u){const g=String(f||"").trim();if(!(!g||ut(g))&&Ot(g,r)){Gt(r,g)&&t++;return}}const m=String(c||l.currentSrc||l.getAttribute("src")||"").trim();if(m&&!ut(m)&&n.whitePlaceholderIds.has(r)&&(c||l.complete&&l.naturalWidth>4&&!fa(l))){n.whitePlaceholderIds.delete(r),n.avatarCacheBust.set(r,Date.now()),Gt(r,`${m}${m.includes("?")?"&":"?"}t=${Date.now()}`),t++;return}}for(const l of[s,a]){if(!l)continue;const c=ba(l.style?.backgroundImage);if(c&&Ot(c,r)){Gt(r,c)&&t++;return}}})}catch{}return t}function we(t){t&&(t.classList?.remove?.("st-pw-left-taken","st-pw-harvesting-col"),Array.from(t.children||[]).forEach(e=>{!e||!e.style||e.dataset?.stPwHiddenNative==="1"&&(delete e.dataset.stPwHiddenNative,e.style.removeProperty?.("display"),e.style.removeProperty?.("position"),e.style.removeProperty?.("left"),e.style.removeProperty?.("top"),e.style.removeProperty?.("width"),e.style.removeProperty?.("height"),e.style.removeProperty?.("overflow"),e.style.removeProperty?.("opacity"),e.style.removeProperty?.("pointer-events"),e.style.removeProperty?.("clip-path"),e.style.removeProperty?.("z-index"))}))}function Re(t){if(t){if(!V().enhanceNativePersonaPanel||n.useRawNativeLeftList){we(t);return}t.classList?.add?.("st-pw-left-taken"),n.isHarvestingAvatars?t.classList?.add?.("st-pw-harvesting-col"):t.classList?.remove?.("st-pw-harvesting-col"),Array.from(t.children||[]).forEach(e=>{!e||!e.style||e.id==="st_pw_inline_left_panel"||e.id==="form_upload_avatar"||(e.dataset&&(e.dataset.stPwHiddenNative="1"),n.isHarvestingAvatars&&e.id==="user_avatar_block"?(e.style.removeProperty?.("display"),e.style.setProperty?.("position","fixed","important"),e.style.setProperty?.("left","0","important"),e.style.setProperty?.("top","0","important"),e.style.setProperty?.("width","1px","important"),e.style.setProperty?.("height","1px","important"),e.style.setProperty?.("overflow","hidden","important"),e.style.setProperty?.("opacity","0.0001","important"),e.style.setProperty?.("pointer-events","none","important"),e.style.setProperty?.("clip-path","inset(50%)","important"),e.style.setProperty?.("z-index","-9999","important")):e.style.setProperty?.("display","none","important"))})}}async function De({manual:t=!1}={}){if(re(),ne(),n.isHarvestingAvatars||!t&&n.hasCompletedFullHarvestThisSession&&n.whitePlaceholderIds.size===0)return;n.isHarvestingAvatars=!0,n.hasCompletedFullHarvestThisSession=!0;const e=n.resolvedExternalAvatars.size,a=document.querySelector("#PersonaManagement"),r=document.querySelector("#PersonaManagement .persona_management_left_column"),s=!!(a&&a.classList.contains("closedDrawer"));s&&a.classList.add("st-pw-harvesting-drawer"),Re(r);try{await vt();const o=G().accountStorage||globalThis.localStorage,l="Personas_PerPage",c=o?.getItem?.(l)??null;if(!n.useRawNativeLeftList&&typeof n.hostPersonasModule?.getUserAvatars=="function")try{o?.setItem?.(l,"1000"),await n.hostPersonasModule.getUserAvatars(!0,dt())}catch(u){console.warn(`[${X}] 唤醒原生 getUserAvatars 采集跳过:`,u)}finally{c!=null?o?.setItem?.(l,String(c)):o?.removeItem?.(l)}for(const u of[120,450,1100,2400])await new Promise(m=>setTimeout(m,u)),re(),ne()}finally{s&&a&&a.classList.remove("st-pw-harvesting-drawer"),n.isHarvestingAvatars=!1,Re(r)}if(t){const o=Math.max(0,n.resolvedExternalAvatars.size-e);N(),O(),globalThis.toastr?.success?.(o>0?`已同步捕获 ${o} 个云端/美化头像（共缓存 ${n.resolvedExternalAvatars.size} 个）`:"已同步刷新人设与头像列表")}}function We(t=220){n.isHarvestingAvatars||n.hasCompletedFullHarvestThisSession||n.harvestTimerId||(n.harvestTimerId=setTimeout(()=>{n.harvestTimerId=null,De({manual:!1})},t))}function os(){if(typeof MutationObserver>"u")return;const t=document.querySelector("#PersonaManagement");if(!t)return;let e=null;const a=()=>{e&&clearTimeout(e),e=setTimeout(()=>{e=null,ne()>0&&!n.hasCompletedFullHarvestThisSession&&We(180)},80)},r=new MutationObserver(s=>{let o=!1,l=!1;const c=document.querySelector("#user_avatar_block");for(const u of s)u.target===t&&u.attributeName==="class"?t.classList.contains("openDrawer")&&(o=!0):c&&(u.target===c||c.contains(u.target))&&(l=!0);o?(Ct(),a()):l&&a()});r.observe(t,{attributes:!0,attributeFilter:["class","src","style","data-src","data-lazy-src"],childList:!0,subtree:!0}),n.disposers.push(()=>{e&&clearTimeout(e),r.disconnect()})}function ve(t){const e=String(t||"").trim();if(!e)return"img/ai4.png";ss();const a=n.avatarCacheBust.get(e);if(!a){const r=n.resolvedExternalAvatars.get(e);if(r&&!ut(r))return r;try{const s=globalThis.CSS?.escape?globalThis.CSS.escape(e):e.replaceAll('"','\\"'),o=document.querySelector(`#user_avatar_block .avatar-container[data-avatar-id="${s}"]`);if(o){const l=o.querySelector("img"),c=Oe(l);if(c)return Ot(c,e)&&n.resolvedExternalAvatars.set(e,c),c;const u=l?.getAttribute("src")?.trim()||"";if(u&&!ut(u))return Ot(u,e)&&n.resolvedExternalAvatars.set(e,u),u;const m=ba(o.querySelector(".avatar")?.style?.backgroundImage||o.style?.backgroundImage);if(m&&Ot(m,e))return n.resolvedExternalAvatars.set(e,m),m}}catch{}try{const s=V().avatarUrlCache?.[e];if(s&&!ut(s))return s}catch{}}if(!n.personaThumbnailUnsupported)try{const r=G();if(typeof r.getThumbnailUrl=="function"){const s=r.getThumbnailUrl("persona",e);return a?`${s}${s.includes("?")?"&":"?"}t=${a}`:s}}catch{}return jt(e)}function Rt(t){!t||t.dataset.avatarErrBound==="1"||(t.dataset.avatarErrBound="1",t.addEventListener("load",e=>{const a=e.target;if(!(a instanceof HTMLImageElement))return;const r=a.getAttribute("data-avatar-id");if(!r)return;const s=a.getAttribute("src")||"";if(s.endsWith("img/ai4.png")){a.classList.remove("st-pw-placeholder-pending");return}if(ut(s)){const o=Oe(a)||a.getAttribute("data-real-src")||"";if(o&&!ut(o)&&!a.dataset.restoredRealSrc){a.dataset.restoredRealSrc="1",a.classList.remove("b-lazy","lazyload"),a.classList.add("b-loaded","loaded"),a.setAttribute("data-loaded","true"),a.setAttribute("src",o);return}}if(fa(a)){const o=n.resolvedExternalAvatars.get(r)||V().avatarUrlCache?.[r]||"";if(o&&o!==s&&!a.dataset.triedExt){a.dataset.triedExt="1",a.setAttribute("src",o);return}const l=a.getAttribute("data-fallback-src")||jt(r);if(!a.dataset.triedDirect&&s!==l&&s.includes("thumbnail")){a.dataset.triedDirect="1",a.setAttribute("src",l);return}a.classList.add("st-pw-placeholder-pending"),n.whitePlaceholderIds.add(r),We(150)}else a.classList.remove("st-pw-placeholder-pending"),n.whitePlaceholderIds.delete(r)},!0),t.addEventListener("error",e=>{const a=e.target;if(!(a instanceof HTMLImageElement))return;const r=a.getAttribute("data-avatar-id");if(!r)return;const s=a.getAttribute("src")||"",o=a.getAttribute("data-fallback-src")||jt(r);try{const l=V();l.avatarUrlCache?.[r]===s&&(delete l.avatarUrlCache[r],n.resolvedExternalAvatars.delete(r),n.hasCompletedFullHarvestThisSession=!1,We(250))}catch{}if(!a.dataset.triedDirect&&s!==o){a.dataset.triedDirect="1",s.includes("thumbnail")&&s.includes("persona")&&(n.personaThumbnailUnsupported=!0,document.querySelectorAll("img[data-avatar-id][data-fallback-src]").forEach(l=>{const c=l.getAttribute("src")||"",u=l.getAttribute("data-fallback-src")||"";l!==a&&!l.dataset.triedDirect&&u&&c.includes("thumbnail")&&c.includes("persona")&&(l.dataset.triedDirect="1",l.setAttribute("src",u))})),a.setAttribute("src",o);return}a.dataset.triedDefault||(a.dataset.triedDefault="1",a.classList.remove("st-pw-placeholder-pending"),a.setAttribute("src","img/ai4.png"))},!0))}async function Fe({targetAvatarId:t=""}={}){if(t){const a=document.querySelector("#avatar_upload_overwrite"),r=document.querySelector("#avatar_upload_file");if(a&&r){a.value=t,r.click();return}dt()!==t&&await ce(t,{allowChatAutoLock:!1});const s=document.querySelector("#persona_set_image_button");if(s){s.click();return}return}const e=document.querySelector("#user_avatar_block .avatar_upload");if(e)e.click();else{const a=document.querySelector("#avatar_upload_overwrite");a&&(a.value=""),document.querySelector("#avatar_upload_file")?.click()}}function oe(t){if(!t||typeof t!="object")return[];if(typeof n.hostPersonasModule?.getDedicatedPersonaEntriesFromCharacter=="function")try{const a=n.hostPersonasModule.getDedicatedPersonaEntriesFromCharacter(t);if(Array.isArray(a))return a}catch{}const e=t?.data?.extensions?.luker?.dedicated_personas;if(Array.isArray(e))return e;if(typeof t?.json_data=="string"&&t.json_data.trim())try{const a=JSON.parse(t.json_data)?.data?.extensions?.luker?.dedicated_personas;if(Array.isArray(a))return a}catch{}return[]}function tt(){let t=null;try{t=G()}catch{}const e=t?.powerUserSettings||globalThis.power_user||{},a=e.personas&&typeof e.personas=="object"?e.personas:{},r=e.persona_descriptions&&typeof e.persona_descriptions=="object"?e.persona_descriptions:{},s=Array.isArray(t?.characters)&&t.characters.length>0?t.characters:n.cachedHostCharacters,o=se(),l=new Map(o.map(v=>[v.avatar,v])),c=new Map(o.map(v=>[v.name.toLowerCase(),v])),u=Array.isArray(t?.groups)?t.groups:[],m=new Map(u.map(v=>[String(v.id),String(v.name||v.id)])),f=dt(),g=new Map,i=n.diskAvatarFetched&&n.diskAvatarSet instanceof Set&&n.diskAvatarSet.size>0;let d=0,p=0;for(const[v,w]of Object.entries(a)){const y=String(v||"").trim();if(!y)continue;const $=y===f;if(i&&!n.diskAvatarSet.has(y)&&!$){d++;continue}const k=r[y]||{},L=String(k.lorebook||$&&e.persona_description_lorebook||""),T=Array.isArray(k.connections)?k.connections:[];g.set(y,{avatarId:y,name:String(w||y),description:String(k.description??($?e.persona_description??"":"")),lorebook:L,position:k.position,depth:k.depth,role:k.role,title:String(k.title??""),connections:T,lukerDedicatedChars:[],isLukerCharacterOnly:!1,avatarUrl:ve(y),isActive:$})}const h=(v,w,y)=>{if(g.has(v))return g.get(v);const $=String(w||"").trim().toLowerCase(),k=String(y||"").trim();if(!$)return null;for(const L of g.values())if(L.name.trim().toLowerCase()===$&&L.description.trim()===k)return L;for(const L of g.values())if(L.name.trim().toLowerCase()===$&&(!k||!L.description.trim()))return L;return null};for(const v of s){const w=String(v?.name||"").trim(),y=String(v?.avatar||"").trim();if(!w)continue;const $=oe(v);for(const k of $){const L=String(k?.avatar||"").trim(),T=String(k?.name||L).trim();if(!L&&!T)continue;const E=String(k?.description??""),P=!!(L&&L===f),M=h(L,T,E);if(M)M.avatarId!==L&&p++,M.lukerDedicatedChars.includes(w)||M.lukerDedicatedChars.push(w),!M.description&&E&&(M.description=E),!M.lorebook&&k.lorebook&&(M.lorebook=String(k.lorebook)),P&&(M.isActive=!0);else{const j=L||`luker_dedicated__${w}__${T}.png`;if(i&&L&&!n.diskAvatarSet.has(L)&&!E.trim()&&!P){d++;continue}g.set(j,{avatarId:j,name:T||j,description:String(E||(P?e.persona_description??"":"")),lorebook:String(k.lorebook||P&&e.persona_description_lorebook||""),position:k.position,depth:k.depth,role:k.role,title:String(k.title??""),connections:[],lukerDedicatedChars:[w],lukerCharacterAvatars:y?[y]:[],isLukerCharacterOnly:!0,avatarUrl:ve(j),isActive:P})}}}if(n.lastExcludedOrphanCount=d,n.lastMergedDuplicateCount=p,document.querySelectorAll("#user_avatar_block .avatar-container[data-avatar-id]").forEach(v=>{const w=v.getAttribute("data-avatar-id");if(!w)return;const y=v.querySelector(".ch_name")?.textContent?.trim()||v.getAttribute("title")||w,$=v.querySelector(".ch_description")?.textContent?.trim()||"",k=ve(w),L=v.classList.contains("selected")||w===f,T=r[w]||{};if(!g.has(w))g.set(w,{avatarId:w,name:y,description:String(T.description??$),lorebook:String(T.lorebook??""),title:String(T.title??""),connections:Array.isArray(T.connections)?T.connections:[],lukerDedicatedChars:[],isLukerCharacterOnly:!1,avatarUrl:k,isActive:L});else{const E=g.get(w);L&&(E.isActive=!0),k&&(E.avatarUrl=k)}}),!(typeof n.hostPersonasModule?.getDedicatedPersonaEntriesFromCharacter=="function"||typeof n.hostPersonasModule?.setCharacterDedicatedPersonaEntries=="function")&&i){for(const v of n.diskAvatarSet)if(!g.has(v)){const w=r[v]||{},y=v==="user-default.png"||v===f&&t?.name1?String(t?.name1||"User"):v.replace(/\.(png|webp|jpg|jpeg|gif)$/i,"");g.set(v,{avatarId:v,name:String(a[v]||y),description:String(w.description??(v===f?e.persona_description??"":"")),lorebook:String(w.lorebook??(v===f?e.persona_description_lorebook??"":"")),title:String(w.title??""),connections:Array.isArray(w.connections)?w.connections:[],lukerDedicatedChars:[],isLukerCharacterOnly:!1,avatarUrl:ve(v),isActive:v===f})}}const b=[...g.values()];for(const v of b){const w=ot(v.avatarId),y=new Set(w.boundCharacters.filter(Boolean));for(const $ of v.lukerDedicatedChars||[])$&&y.add($);for(const $ of v.connections)if($?.id){if($.type==="character"){const k=l.get($.id)?.name||String($.id).replace(/\.(png|webp|jpg|jpeg)$/i,"");k&&y.add(k)}else if($.type==="group"){const k=m.get(String($.id));k&&y.add(k)}}w.boundCharacters=[...y],v.meta=w,v.resolvedChars=w.boundCharacters.map($=>{const k=c.get($.toLowerCase());return{name:$,avatar:k?.avatar||"",avatarUrl:k?.avatarUrl||"",isCurrent:!!k?.isCurrent}})}return b}function He(t){return Et(String(t||"").replaceAll("/","·"))}function ye(t){const e=new Map;for(const a of t||[]){const r=He(a?.name);if(!r)continue;const s=r.toLowerCase();e.has(s)||e.set(s,{name:r,keyLower:s,members:[]}),e.get(s).members.push(a)}return[...e.values()].filter(a=>a.members.length>=2).sort((a,r)=>r.members.length!==a.members.length?r.members.length-a.members.length:a.name.localeCompare(r.name,"zh-CN"))}function is(t){const e=V(),a=Array.isArray(t)?t:tt(),r=ye(a);if(r.length===0)return{groupCount:0,memberCount:0};const s=[...new Set(e.groups.filter(Boolean))];let o=0,l=0;for(const c of r){const u=s.find(f=>{const g=at(f);return f.toLowerCase()===c.keyLower||g.isSubgroup&&g.child.toLowerCase()===c.keyLower})||c.name;e.groups.includes(u)||e.groups.push(u),Array.isArray(e.excludedAutoSameNames)&&(e.excludedAutoSameNames=e.excludedAutoSameNames.filter(f=>String(f||"").trim().toLowerCase()!==c.keyLower));for(const f of c.members)zt(ot(f.avatarId),u),l++;n.collapsedSections.delete(`group:${u}`);const m=at(u);m.isSubgroup&&n.collapsedSections.delete(`gparent:${m.parent}`),o++}return yt(),N(),q(),{groupCount:o,memberCount:l}}function ie(t){const e=V(),a=se(),r=new Map(a.map(p=>[p.name.toLowerCase(),p])),s=Lt(),o=new Map;for(const p of t)for(const h of p.meta.boundCharacters){const b=String(h||"").trim();if(!b)continue;const v=b.toLowerCase();if(!o.has(v)){const w=r.get(v);o.set(v,{id:`char:${b}`,type:"character",name:w?.name||b,avatarUrl:w?.avatarUrl||"",isCurrentChar:!!(s&&s.name.toLowerCase()===v),members:[]})}o.get(v).members.push(p)}const l=[...o.values()].sort((p,h)=>p.isCurrentChar!==h.isCurrentChar?p.isCurrentChar?-1:1:h.members.length!==p.members.length?h.members.length-p.members.length:p.name.localeCompare(h.name,"zh-CN")),c=new Set(e.groups.filter(Boolean));for(const p of t)for(const h of rt(p.meta))c.add(h);const u=ye(t),m=new Map,f=new Map;if(e.autoGroupSameName&&u.length>0){const p=new Set((e.excludedAutoSameNames||[]).map(b=>String(b||"").trim().toLowerCase())),h=[...c];for(const b of u){const v=h.find(w=>{const y=at(w);return w.toLowerCase()===b.keyLower||y.isSubgroup&&y.child.toLowerCase()===b.keyLower});v?(m.set(b.keyLower,v),f.set(v,{bucket:b,isAutoOnly:!1})):p.has(b.keyLower)||(c.add(b.name),m.set(b.keyLower,b.name),f.set(b.name,{bucket:b,isAutoOnly:!0}))}}const g=new Set,i=[...c].map(p=>{const h=f.get(p)||null,b=t.filter(w=>{if(xe(w.meta,p))return!0;if(e.autoGroupSameName){const y=He(w.name).toLowerCase();if(y&&m.get(y)===p)return!0}return!1});for(const w of b)g.add(w.avatarId);const v=b.find(w=>w.isActive)||b[0]||null;return{id:`group:${p}`,type:"group",name:p,isSameNameGroup:!!h,isAutoSameNameOnly:!!h?.isAutoOnly,repAvatarUrl:h&&v?v.avatarUrl:"",members:b}}),d=t.filter(p=>p.meta.boundCharacters.length===0&&!g.has(p.avatarId));return{characterGroups:l,customGroups:i,ungroupedMembers:d,sameNameBuckets:u}}async function It(t,e,{skipRefresh:a=!1}={}){const r=String(e||"").trim();if(!t||!r)return;const s=ot(t);s.boundCharacters.some(o=>o.toLowerCase()===r.toLowerCase())||s.boundCharacters.push(r);try{const o=G(),l=Array.isArray(o.characters)&&o.characters.length>0?o.characters:n.cachedHostCharacters,c=Lt()?.avatar||"",u=l.filter(g=>String(g?.name||"").trim().toLowerCase()===r.toLowerCase()).sort((g,i)=>g?.avatar===c?-1:i?.avatar===c?1:0),m=o.powerUserSettings||globalThis.power_user;if(m){m.persona_allow_multi_connections=!0;const g=document.querySelector("#persona_allow_multi_connections");g&&(g.checked=!0)}const f=typeof n.hostPersonasModule?.setCharacterDedicatedPersonaEntries=="function";for(const g of u)if(f)oe(g).length>0&&Object.values(V().profiles||{}).filter(i=>Array.isArray(i?.boundCharacters)&&i.boundCharacters.some(d=>String(d||"").trim().toLowerCase()===r.toLowerCase())).length>=2&&await n.hostPersonasModule.setCharacterDedicatedPersonaEntries(g.avatar,[],{restoreRemovedToGlobal:!0});else if(g?.avatar&&m){m.persona_descriptions||(m.persona_descriptions={}),m.persona_descriptions[t]||(m.persona_descriptions[t]={description:"",position:0,depth:2,role:0,lorebook:"",title:"",connections:[]}),Array.isArray(m.persona_descriptions[t].connections)||(m.persona_descriptions[t].connections=[]);const i=m.persona_descriptions[t].connections;i.some(d=>d.type==="character"&&d.id===g.avatar)||i.push({type:"character",id:g.avatar})}a||(n.hostPersonasModule?.updatePersonaConnectionsAvatarList?.(),n.hostPersonasModule?.updatePersonaUIStates?.())}catch{}a||(N(),q(),O())}async function Vt(t,e,{skipRefresh:a=!1}={}){const r=String(e||"").trim();if(!t||!r)return;const s=ot(t);s.boundCharacters=s.boundCharacters.filter(o=>o.toLowerCase()!==r.toLowerCase());try{const o=G(),l=Array.isArray(o.characters)&&o.characters.length>0?o.characters:n.cachedHostCharacters,c=Lt()?.avatar||"",u=l.filter(f=>String(f?.name||"").trim().toLowerCase()===r.toLowerCase()).sort((f,g)=>f?.avatar===c?-1:g?.avatar===c?1:0),m=o.powerUserSettings||globalThis.power_user;for(const f of u){if(f?.avatar&&typeof n.hostPersonasModule?.setCharacterDedicatedPersonaEntries=="function"){const g=oe(f),i=g.filter(d=>String(d?.avatar||"").trim()!==t);i.length!==g.length&&await n.hostPersonasModule.setCharacterDedicatedPersonaEntries(f.avatar,i,{restoreRemovedToGlobal:!0})}f?.avatar&&Array.isArray(m?.persona_descriptions?.[t]?.connections)&&(m.persona_descriptions[t].connections=m.persona_descriptions[t].connections.filter(g=>!(g.type==="character"&&g.id===f.avatar)))}a||(n.hostPersonasModule?.updatePersonaConnectionsAvatarList?.(),n.hostPersonasModule?.updatePersonaUIStates?.())}catch{}a||(N(),q(),O())}function Qt(){const t=new Set(tt().map(e=>e.avatarId));for(const e of[...n.multiSelectedIds])t.has(e)||n.multiSelectedIds.delete(e);return[...n.multiSelectedIds]}function le(){const t=n.multiSelectedIds.size,e=t>0;document.querySelectorAll("#st_pw_inline_left_panel .st-pw-persona-item[data-avatar-id], #stm_pw_wardrobe_modal .st-pw-persona-item[data-avatar-id]").forEach(a=>{const r=a.getAttribute("data-avatar-id")||"",s=n.multiSelectedIds.has(r);a.classList.toggle("is-multi-checked",s);const o=a.querySelector(".st-pw-multi-check");o&&o.checked!==s&&(o.checked=s)}),document.querySelectorAll(".st-pw-multi-count-num").forEach(a=>{a.textContent=String(t)}),document.querySelectorAll(".st-pw-toggle-multi-btn").forEach(a=>{n.multiSelectMode?(a.classList.add("is-active-mode"),a.innerHTML=`<i class="fa-solid fa-check-double"></i> 完成${t>0?` (${t})`:""}`):(a.classList.remove("is-active-mode"),a.innerHTML='<i class="fa-solid fa-square-check"></i> 多选')}),document.querySelectorAll(".st-pw-multi-group-select, .st-pw-multi-char-select, .st-pw-multi-book-select, .st-pw-multi-fav-on, .st-pw-multi-fav-off, .st-pw-multi-export, .st-pw-multi-delete, .st-pw-multi-clear").forEach(a=>{a.disabled=!e})}async function ls(t){const e=Qt();if(e.length===0)return;const a=V();if(t==="__new__"){xt({mode:"create_group",preselectedIds:e,onSaved:()=>{n.multiSelectedIds.clear(),O()}});return}if(t==="__ungroup__"){for(const s of e)Dt(ot(s),[]);n.multiSelectedIds.clear(),N(),q(),O(),globalThis.toastr?.success?.(`已清空 ${e.length} 个 User 的全部自定义分组`);return}if(String(t||"").startsWith("remove:")){const s=String(t).slice(7).trim();if(!s)return;for(const o of e)ee(ot(o),s);n.multiSelectedIds.clear(),N(),q(),O(),globalThis.toastr?.success?.(`已将 ${e.length} 个 User 从分组「${s}」移出`);return}const r=String(t||"").replace(/^add:/,"").trim();if(r){a.groups.includes(r)||a.groups.push(r);for(const s of e)zt(ot(s),r);n.collapsedSections.delete(`group:${r}`),yt(),n.multiSelectedIds.clear(),N(),q(),O(),globalThis.toastr?.success?.(`已将 ${e.length} 个 User 加入分组「${r}」`)}}async function cs(t){const e=Qt();if(e.length===0||!t)return;if(t==="__clear_all_chars__"){if(!await St("批量解绑角色卡",`确定清空所选 ${e.length} 个 User 身上的全部角色连线/绑定吗？`))return;const r=tt(),s=new Map(r.map(o=>[o.avatarId,o]));for(const o of e){const l=[...s.get(o)?.meta?.boundCharacters||[]];for(const u of l)await Vt(o,u,{skipRefresh:!0});const c=ot(o);c.boundCharacters=[];try{const u=G().powerUserSettings||globalThis.power_user;Array.isArray(u?.persona_descriptions?.[o]?.connections)&&(u.persona_descriptions[o].connections=[])}catch{}}n.hostPersonasModule?.updatePersonaConnectionsAvatarList?.(),n.hostPersonasModule?.updatePersonaUIStates?.(),n.multiSelectedIds.clear(),N(),q(),O(),globalThis.toastr?.success?.(`已清空 ${e.length} 个 User 的全部角色绑定`);return}let a=t;if(t==="__custom_char__"){const r=await he("批量绑定到角色名","",{subtitle:`将选中的 ${e.length} 个 User 绑定到同一角色组`,placeholder:"输入角色名称…"});if(!r||!r.trim())return;a=r.trim()}await vt();for(const r of e)await It(r,a,{skipRefresh:!0});n.hostPersonasModule?.updatePersonaConnectionsAvatarList?.(),n.hostPersonasModule?.updatePersonaUIStates?.(),n.collapsedSections.delete(`char:${a}`),yt(),n.multiSelectedIds.clear(),N(),q(),O(),globalThis.toastr?.success?.(`已将 ${e.length} 个 User 绑定到角色「${a}」`)}async function ds(t){if(!t)return!1;const e=tt().find(s=>s.avatarId===t),a=[...e?.meta?.boundCharacters||[]];if(a.length===0||!await St("清空绑定角色卡",`确定清空「${e?.name||t}」绑定的全部 ${a.length} 张角色卡吗？`))return!1;await vt();for(const s of a)await Vt(t,s,{skipRefresh:!0});const r=ot(t);r.boundCharacters=[];try{const s=G().powerUserSettings||globalThis.power_user;Array.isArray(s?.persona_descriptions?.[t]?.connections)&&(s.persona_descriptions[t].connections=[])}catch{}return n.expandedBoundCharsForAvatar.delete(t),n.hostPersonasModule?.updatePersonaConnectionsAvatarList?.(),n.hostPersonasModule?.updatePersonaUIStates?.(),N(),q(),O(),globalThis.toastr?.success?.(`已清空「${e?.name||t}」的 ${a.length} 个角色绑定`),!0}async function ps(t){const e=Qt();if(e.length===0||!t)return;const a=t==="__clear_book__"?"":String(t).trim();await vt();for(const r of e)await _e(r,{lorebook:a});N(),q(),O(),globalThis.toastr?.success?.(a?`已为 ${e.length} 个 User 批量绑定主世界书「${a}」`:`已解绑 ${e.length} 个 User 的主世界书`)}function ga(t){const e=Qt();if(e.length!==0){for(const a of e){const r=ot(a);r.favorite=!!t}N(),q(),O(),globalThis.toastr?.success?.(t?`已批量收藏 ${e.length} 个 User`:`已取消 ${e.length} 个 User 的收藏`)}}async function wa(t=null){const e=t?[t]:Qt();if(e.length===0)return;const a=dt(),r=[],s=[];for(const p of e)p==="user-default.png"||p===a||p.startsWith("luker_dedicated__")?r.push(p):s.push(p);if(s.length===0){globalThis.toastr?.warning?.("当前正在使用的人设与系统默认人设受保护，不可在批量操作中直接删除");return}const o=tt(),l=new Map(o.map(p=>[p.avatarId,p.name])),c=s.slice(0,6).map(p=>l.get(p)||p).join("、"),u=r.length>0?`
（已自动跳过 ${r.length} 个当前使用中/默认保护人设）`:"";if(!await St(t?"删除人设":`批量删除 ${s.length} 个人设`,`确定永久删除「${c}${s.length>6?"…":""}」共 ${s.length} 个人设及其头像吗？此操作不可撤销！${u}`))return;const m=G(),f=typeof m.getRequestHeaders=="function"?m.getRequestHeaders():{"Content-Type":"application/json"},g=m.powerUserSettings||globalThis.power_user||{},i=V();let d=0;for(const p of s)if(p!==dt())try{(await fetch("/api/avatars/delete",{method:"POST",headers:f,body:JSON.stringify({avatar:p})})).ok&&(d++,g.personas&&delete g.personas[p],g.persona_descriptions&&delete g.persona_descriptions[p],g.default_persona===p&&(g.default_persona=null),delete i.profiles[p],i.avatarUrlCache&&delete i.avatarUrlCache[p],n.multiSelectedIds.delete(p))}catch(h){console.warn(`[${X}] 批量删除 ${p} 跳过:`,h)}await ft();try{await n.hostPersonasModule?.getUserAvatars?.(!0,dt())}catch{}if(N(),q(),O(),d===0){globalThis.toastr?.warning?.("未删除任何人设，请确认它没有在使用中。");return}globalThis.toastr?.success?.(`已删除 ${d} 个人设${r.length?`（保留 ${r.length} 个受保护项）`:""}`)}async function ce(t,{allowChatAutoLock:e=!1}={}){if(!t)return!1;await vt();const a=tt().find(b=>b.avatarId===t),r=()=>{try{const b=ot(t);b.lastUsedAt=Date.now(),q()}catch{}},s=G(),o=s?.powerUserSettings||globalThis.power_user,l=s?.chatMetadata||globalThis.chat_metadata,c=!e&&!!(l&&typeof l=="object"),u=c?Object.hasOwn(l,"persona"):!1,m=c?l.persona:void 0,f=c?Object.hasOwn(l,"last_user_persona"):!1,g=c&&l.last_user_persona?structuredClone(l.last_user_persona):void 0,i=c?Object.hasOwn(l,"luker_last_user_persona"):!1,d=c&&l.luker_last_user_persona?structuredClone(l.luker_last_user_persona):void 0,p=o?.persona_auto_lock,h=()=>{c&&(o&&(o.persona_auto_lock=p),l&&(u?l.persona=m:delete l.persona,f?l.last_user_persona=g:delete l.last_user_persona,i?l.luker_last_user_persona=d:delete l.luker_last_user_persona))};c&&o&&(o.persona_auto_lock=!1);try{if(typeof n.hostPersonasModule?.setUserAvatar=="function")return await n.hostPersonasModule.setUserAvatar(t,c?{syncChatPersona:!1}:void 0),h(),r(),globalThis.toastr?.success?.(`已切换：${a?.name||t}`),O(),!0;const b=CSS.escape?CSS.escape(t):t.replaceAll('"','\\"'),v=document.querySelector(`#user_avatar_block .avatar-container[data-avatar-id="${b}"]`);if(v)return v.click(),h(),r(),globalThis.toastr?.success?.(`已切换：${a?.name||t}`),O(),!0;try{if(typeof s.executeSlashCommandsWithOptions=="function")return await s.executeSlashCommandsWithOptions(`/persona-set mode=lookup "${t}"`),h(),r(),globalThis.toastr?.success?.(`已切换：${a?.name||t}`),O(),!0}catch(w){console.warn(`[${X}] /persona-set 切换失败:`,w)}}finally{h()}return!1}async function _e(t,{description:e,lorebook:a}){try{const r=G(),s=r.powerUserSettings||globalThis.power_user,o=t===dt(),l=!!(s?.personas&&Object.hasOwn(s.personas,t));if(s&&((l||!s.persona_descriptions?.[t])&&(s.persona_descriptions||(s.persona_descriptions={}),l&&!s.persona_descriptions[t]&&(s.persona_descriptions[t]={description:"",position:0,depth:2,role:0,lorebook:"",title:"",connections:[]})),e!==void 0&&(s.persona_descriptions?.[t]&&(s.persona_descriptions[t].description=e),o&&(s.persona_description=e)),a!==void 0&&(s.persona_descriptions?.[t]&&(s.persona_descriptions[t].lorebook=a),o&&(s.persona_description_lorebook=a))),typeof n.hostPersonasModule?.setCharacterDedicatedPersonaEntries=="function"){const c=Array.isArray(r.characters)?r.characters:[];for(const u of c){if(!u?.avatar)continue;const m=oe(u),f=m.findIndex(g=>String(g?.avatar||"").trim()===t);if(f!==-1){const g=m.map((i,d)=>d!==f?i:{...i,...e!==void 0?{description:e}:{},...a!==void 0?{lorebook:a}:{}});await n.hostPersonasModule.setCharacterDedicatedPersonaEntries(u.avatar,g)}}}if(o){if(e!==void 0){const c=document.querySelector("#persona_description");c&&c.value!==e&&(c.value=e,c.dispatchEvent(new Event("input",{bubbles:!0})))}if(a!==void 0){const c=document.querySelector("#persona_lore_button");c&&c.classList.toggle("world_set",!!a);const u=document.querySelector("#persona_description_lorebook");u&&(u.value=a||"")}n.hostPersonasModule?.setPersonaDescription?.()}return q(),O(),!0}catch(r){return console.error(`[${X}] 更新 Persona 数据失败:`,r),!1}}async function va(t,e,a=null){const r=String(e||"").trim();if(!t||!r)return null;let s=t.description||"";if(t.isActive){const c=document.querySelector("#persona_description");c&&typeof c.value=="string"&&(s=c.value)}const o=t.lorebook||"",l={};if(o)try{const c=await de(o);for(const[u,m]of Object.entries(c?.entries||{}))m&&typeof m=="object"&&(l[u]={disable:!!m.disable,constant:!!m.constant})}catch(c){console.warn(`[${X}] 快照读取主世界书条目状态跳过:`,c)}return{id:a||`preset_${Date.now()}_${Math.random().toString(36).slice(2,6)}`,name:r,updatedAt:Date.now(),description:s,lorebook:o,primaryEntryStates:l,extraWorldbooks:structuredClone(t.meta.extraWorldbooks||[]),traits:structuredClone(t.meta.traits||[])}}async function $e(t,e){if(!t)return!1;const a=ot(t.avatarId),r=a.presets.find(c=>c.id===e);if(!r)return!1;a.extraWorldbooks=structuredClone(r.extraWorldbooks||[]),a.traits=structuredClone(r.traits||[]),a.activePresetId=r.id;const s=r.lorebook!==void 0?r.lorebook:t.lorebook,o=r.description!==void 0?r.description:t.description;_e(t.avatarId,{description:o,lorebook:s});const l=r.primaryEntryStates;if(s&&l&&typeof l=="object"&&Object.keys(l).length>0)try{const c=await de(s);let u=!1;for(const[m,f]of Object.entries(l))c?.entries?.[m]&&f&&(!!c.entries[m].disable!=!!f.disable&&(c.entries[m].disable=!!f.disable,u=!0),!!c.entries[m].constant!=!!f.constant&&(c.entries[m].constant=!!f.constant,u=!0));u&&await Tt(s,c)}catch(c){console.warn(`[${X}] 还原快照主世界书条目开关失败:`,c)}return q(),O(),globalThis.toastr?.success?.(`已切换至状态快照「${r.name}」`),!0}async function Be(t,{customName:e="",fromPreset:a=null}={}){if(!t)return null;await vt();const r=a?`${t.name} (${a.name})`:`${t.name} (变体)`,s=e||await he("输入克隆出的新 User 变体名称",r,{subtitle:"将连同头像、头像轮换、世界书、随身设定与状态快照完整克隆"});if(!s||!s.trim())return null;const o=s.trim(),l=o.replace(/[^a-zA-Z0-9]/g,"").slice(0,20)||"variant",c=`${Date.now()}-${l}.png`,u=G(),m=u.powerUserSettings;try{let y=null;for(const $ of[t.avatarUrl,`/User Avatars/${encodeURIComponent(t.avatarId)}`,"/img/ai4.png"])if($)try{const k=await fetch($);if(k.ok){y=await k.blob();break}}catch{}if(y){const $=new File([y],"avatar.png",{type:y.type||"image/png"}),k=new FormData;k.append("avatar",$),k.append("overwrite_name",c);const L=typeof u.getRequestHeaders=="function"?{...u.getRequestHeaders({omitContentType:!0})}:{};delete L["Content-Type"],delete L["content-type"],await fetch("/api/avatars/upload",{method:"POST",headers:L,cache:"no-cache",body:k})}}catch(y){console.warn(`[${X}] 克隆头像上传警告（将继续写入人设记录）:`,y)}const f=a&&a.description!==void 0?a.description:t.description||"",g=a&&a.lorebook!==void 0?a.lorebook:t.lorebook||"",i=m?.persona_descriptions?.[t.avatarId]||{},d=i.position??0,p=i.depth??2,h=i.role??0;if(typeof n.hostPersonasModule?.initPersona=="function")try{await n.hostPersonasModule.initPersona(c,o,f,"",{position:d,depth:p,role:h,lorebook:g})}catch{}m&&(m.personas||(m.personas={}),m.persona_descriptions||(m.persona_descriptions={}),m.personas[c]=o,m.persona_descriptions[c]={description:f,position:d,depth:p,role:h,lorebook:g,title:"",connections:structuredClone(i.connections||[])});const b=V(),v=t.meta,w=rt(v);b.profiles[c]={favorite:!!v.favorite,group:w[0]||"",groups:[...w],tags:[...v.tags||[]],boundCharacters:[...v.boundCharacters||[]],note:v.note||"",extraWorldbooks:structuredClone(a?a.extraWorldbooks||[]:v.extraWorldbooks||[]),traits:structuredClone(a?a.traits||[]:v.traits||[]),presets:structuredClone(v.presets||[]),activePresetId:a?a.id:v.activePresetId||""};for(const y of v.boundCharacters||[])await It(c,y);Ra(t.avatarId,c),q(),n.diskAvatarSet instanceof Set&&n.diskAvatarSet.add(c),await ft();try{await n.hostPersonasModule?.getUserAvatars?.(!0,c)}catch{}return n.selectedAvatarId=c,O(),globalThis.toastr?.success?.(`已完整克隆变体「${o}」`),c}function us(t,e){const a=typeof e=="string"?e:JSON.stringify(e,null,2),r=new Blob([a],{type:"application/json"}),s=URL.createObjectURL(r),o=document.createElement("a");o.href=s,o.download=t,o.style.display="none",document.body.appendChild(o),o.click(),o.remove(),setTimeout(()=>URL.revokeObjectURL(s),3e5)}function ms(t){return new Promise((e,a)=>{if(typeof FileReader=="function"){const r=new FileReader;r.onload=()=>e(String(r.result||"")),r.onerror=()=>a(r.error||new Error("FileReader 读取失败")),r.readAsDataURL(t);return}t.arrayBuffer().then(r=>{const s=new Uint8Array(r);let o="";for(let c=0;c<s.length;c++)o+=String.fromCharCode(s[c]);const l=typeof btoa=="function"?btoa(o):globalThis.Buffer?.from(r).toString("base64")||"";e(`data:${t.type||"image/png"};base64,${l}`)}).catch(a)})}function bs(t){const e=String(t||"").trim().match(/^data:([^;,]+)?(;base64)?,(.*)$/s);if(!e)return null;const a=e[1]||"image/png",r=!!e[2],s=e[3]||"";try{if(r){const o=typeof atob=="function"?atob(s):globalThis.Buffer?.from(s,"base64").toString("binary")||"",l=new Uint8Array(o.length);for(let c=0;c<o.length;c++)l[c]=o.charCodeAt(c);return new Blob([l],{type:a})}return new Blob([decodeURIComponent(s)],{type:a})}catch{return null}}async function hs(t){const e=/^https?:\/\//i.test(String(t.avatarUrl||""))?String(t.avatarUrl):"";if(String(t.avatarUrl||"").startsWith("data:image/")&&!ut(t.avatarUrl))return{avatarDataUri:t.avatarUrl,externalAvatarUrl:e};const a=[`/User Avatars/${encodeURIComponent(t.avatarId)}`,t.avatarUrl].filter(Boolean);for(const r of a)try{const s=await fetch(r);if(!s.ok)continue;const o=await s.blob();if(!o||o.size<=68)continue;const l=await ms(o);if(l&&!ut(l))return{avatarDataUri:l,externalAvatarUrl:e}}catch{}return{avatarDataUri:"",externalAvatarUrl:e}}function fs(t,e){if(document.querySelector("dialog.st-pw-share-options[open]"))return Promise.resolve(null);fe();const a=document.createElement("dialog");return a.className="st-pw-share-options",a.setAttribute("aria-labelledby","st-pw-share-options-title"),a.innerHTML=`
    <form method="dialog">
      <h3 id="st-pw-share-options-title">导出人设分享包</h3>
      <p>人设和头像会照常导出。还想一起带走什么？</p>
      ${t?`<label><input type="checkbox" name="worldbooks"><span>关联世界书 <small>${t} 本</small></span></label>`:""}
      ${e?`<label><input type="checkbox" name="rotation"><span>头像轮换池 <small>${e} 张图片及轮换设置 · 文件会变大</small></span></label>`:""}
      <footer>
        <button type="button" class="menu_button st-pw-mini-btn" autofocus>取消</button>
        <button type="submit" class="menu_button st-pw-mini-btn st-pw-primary-btn" value="export">导出</button>
      </footer>
    </form>`,document.body.append(a),new Promise(r=>{a.querySelector('button[type="button"]').addEventListener("click",()=>a.close()),a.addEventListener("close",()=>{const s=a.returnValue==="export"?{worldbooks:a.querySelector('input[name="worldbooks"]')?.checked===!0,rotation:a.querySelector('input[name="rotation"]')?.checked===!0}:null;a.remove(),r(s)},{once:!0});try{a.showModal()}catch{a.remove(),globalThis.toastr?.error?.("当前浏览器无法打开导出选项"),r(null)}})}async function ze(t){const e=(Array.isArray(t)?t:[t]).map(b=>String(b||"").trim()).filter(Boolean);if(e.length===0)return globalThis.toastr?.warning?.("请先选择要导出的 User 人设"),!1;const a=tt(),r=new Map(a.map(b=>[b.avatarId,b])),s=e.map(b=>r.get(b)).filter(Boolean);if(s.length===0)return globalThis.toastr?.warning?.("未找到要导出的 User 人设"),!1;const o=new Set;for(const b of s){b.lorebook&&o.add(b.lorebook);for(const v of b.meta?.extraWorldbooks||[])v?.name&&o.add(v.name);for(const v of b.meta?.presets||[])v?.lorebook&&o.add(v.lorebook)}const l=new Map(s.map(b=>[b.avatarId,Da({kind:"persona",id:b.avatarId})])),c=new Set([...l.values()].flatMap(b=>b.images.map(v=>v.path))).size,u=c?await fs(o.size,c):{rotation:!1,worldbooks:o.size>0&&await St("附带打包关联世界书？",`所选人设关联了 ${o.size} 本世界书。点「确定」一并打包；点「取消」只导出人设和头像。`)};if(!u)return!1;const m=u.rotation?Ba():null,f=G().powerUserSettings||globalThis.power_user||{},g=[];for(const b of s){let v=b.description||"";if(b.isActive){const L=document.querySelector("#persona_description");L&&typeof L.value=="string"&&(v=L.value)}const w=f.persona_descriptions?.[b.avatarId]||{},{avatarDataUri:y,externalAvatarUrl:$}=await hs(b);let k;if(m)try{k=await m.add(l.get(b.avatarId))}catch(L){return globalThis.toastr?.error?.(`没有导出分享包：${L.message}。也可以取消勾选头像轮换池再导出。`),!1}g.push({name:b.name,...k?{avatarRotation:k}:{},originalAvatarId:b.avatarId,avatarDataUri:y,externalAvatarUrl:$,description:v,lorebook:b.lorebook||"",position:w.position??0,depth:w.depth??2,role:w.role??0,title:w.title??b.title??"",profile:{favorite:!!b.meta?.favorite,group:rt(b.meta)[0]||"",groups:[...rt(b.meta)],tags:[...b.meta?.tags||[]],note:b.meta?.note||"",extraWorldbooks:structuredClone(b.meta?.extraWorldbooks||[]),traits:structuredClone(b.meta?.traits||[]),presets:structuredClone(b.meta?.presets||[]),activePresetId:b.meta?.activePresetId||""}})}const i={};if(u.worldbooks)for(const b of o)try{const v=await de(b);v&&typeof v=="object"&&(i[b]=v)}catch(v){console.warn(`[${X}] 导出分享包读取世界书「${b}」跳过:`,v)}const d={format:"st-persona-wardrobe-share-pack",version:1,exportedAt:new Date().toISOString(),personas:g,bundledWorldbooks:i,...m?.assets.length?{rotationImages:m.assets}:{}},p=new Date().toISOString().slice(0,10);let h=`persona-share-pack-${g.length}items-${p}.json`;return g.length===1&&(h=`persona-share-${String(g[0].name||"user").replace(/[\\/:*?"<>|]/g,"_").trim().slice(0,32)||"user"}.json`),us(h,d),globalThis.toastr?.success?.(`已导出 ${g.length} 个人设分享包${Object.keys(i).length?`（含 ${Object.keys(i).length} 本世界书）`:""}${m?.assets.length?`（含 ${m.assets.length} 张轮换图片）`:""}`),!0}async function ya(t){if(!t||typeof t!="object")throw new Error("无效的 JSON 文件内容");if(!Array.isArray(t.personas)&&t.profiles&&typeof t.profiles=="object"){const f=V();return Array.isArray(t.groups)&&(f.groups=[...new Set([...f.groups,...t.groups])]),Object.assign(f.profiles,t.profiles),N(),q(),O(),globalThis.toastr?.success?.("检测到整库配置备份，已合并恢复分组与配置"),[]}if(!Array.isArray(t.personas)||t.personas.length===0)throw new Error("分享包中未找到有效的人设数据 (personas)");await vt();const e=G(),a=e.powerUserSettings||globalThis.power_user,r=V();let s=0;if(t.bundledWorldbooks&&typeof t.bundledWorldbooks=="object"){const f=new Set(je());for(const[g,i]of Object.entries(t.bundledWorldbooks)){const d=String(g||"").trim();if(!(!d||!i||typeof i!="object")&&!f.has(d))try{await Tt(d,i),f.add(d),s++}catch(p){console.warn(`[${X}] 导入附带世界书「${d}」跳过:`,p)}}}const o=Ga(t.rotationImages,Fa);let l=0;const c=[],u=Date.now();for(let f=0;f<t.personas.length;f++){const g=t.personas[f];if(!g||typeof g!="object")continue;const i=String(g.name||`导入人设_${f+1}`).trim()||`导入人设_${f+1}`,d=i.replace(/[^a-zA-Z0-9]/g,"").slice(0,18)||"persona",p=`${u+f}-${d}.png`;let h=g.avatarDataUri?bs(g.avatarDataUri):null,b=!!(h&&h.size>68);if(!h)try{const j=await fetch("/img/ai4.png");j.ok&&(h=await j.blob())}catch{}if(h)try{const j=new File([h],"avatar.png",{type:h.type||"image/png"}),Q=new FormData;Q.append("avatar",j),Q.append("overwrite_name",p);const F=typeof e.getRequestHeaders=="function"?{...e.getRequestHeaders({omitContentType:!0})}:{};delete F["Content-Type"],delete F["content-type"],await fetch("/api/avatars/upload",{method:"POST",headers:F,cache:"no-cache",body:Q})}catch(j){console.warn(`[${X}] 导入人设头像上传告警 (${i}):`,j)}const v=String(g.description??""),w=String(g.lorebook??""),y=Number.isFinite(Number(g.position))?Number(g.position):0,$=Number.isFinite(Number(g.depth))?Number(g.depth):2,k=Number.isFinite(Number(g.role))?Number(g.role):0,L=String(g.title??"");if(typeof n.hostPersonasModule?.initPersona=="function")try{await n.hostPersonasModule.initPersona(p,i,v,L,{position:y,depth:$,role:k,lorebook:w})}catch{}a&&(a.personas||(a.personas={}),a.persona_descriptions||(a.persona_descriptions={}),a.personas[p]=i,a.persona_descriptions[p]={description:v,position:y,depth:$,role:k,lorebook:w,title:L,connections:[]});const T=g.profile&&typeof g.profile=="object"?g.profile:{},E=rt(T);for(const j of E)r.groups.includes(j)||r.groups.push(j),n.collapsedSections.delete(`group:${j}`);!b&&/^https?:\/\//i.test(String(g.externalAvatarUrl||""))&&(r.avatarUrlCache[p]=String(g.externalAvatarUrl)),r.profiles[p]={favorite:!!T.favorite,group:E[0]||"",groups:[...E],tags:Array.isArray(T.tags)?T.tags.map(j=>String(j).trim()).filter(Boolean):[],boundCharacters:[],note:String(T.note||""),extraWorldbooks:Array.isArray(T.extraWorldbooks)?structuredClone(T.extraWorldbooks):[],traits:Array.isArray(T.traits)?structuredClone(T.traits):[],presets:Array.isArray(T.presets)?structuredClone(T.presets):[],activePresetId:String(T.activePresetId||""),lastUsedAt:Date.now(),usageStats:{chats:{},extraLiveMs:0}};const{rotation:P,skipped:M}=await o(g.avatarRotation);P&&Wa({kind:"persona",id:p},P),l+=M,n.diskAvatarSet instanceof Set&&n.diskAvatarSet.add(p),c.push(p)}yt(),q(),await ft();const m=c[c.length-1]||"";if(m){try{await n.hostPersonasModule?.getUserAvatars?.(!0,dt()||m)}catch{}n.selectedAvatarId=m}return N(),O(),globalThis.toastr?.success?.(`成功导入 ${c.length} 个人设${s?`（自动补齐 ${s} 本世界书）`:""}`),l&&globalThis.toastr?.warning?.(`有 ${l} 张轮换图片无法恢复；人设和其他可用图片已导入。`),c}function gs(){let t=document.querySelector("#st_pw_share_pack_file_input");t||(t=document.createElement("input"),t.type="file",t.id="st_pw_share_pack_file_input",t.accept=".json,application/json",t.style.display="none",t.addEventListener("click",e=>e.stopPropagation()),t.addEventListener("change",async e=>{const a=e.target.files?.[0];if(a)try{const r=await a.text(),s=JSON.parse(r);await ya(s)}catch(r){globalThis.toastr?.error?.(`导入分享包失败：${r.message}`)}finally{t.value=""}}),document.body.appendChild(t)),t.click()}async function Se(t,{fromWardrobeModal:e=!1,uid:a=null}={}){const r=String(t||"").trim();if(!r)return globalThis.toastr?.warning?.("当前未绑定世界书"),!1;await vt();const s=a!=null&&String(a).trim()!=="";let o=!1,l=!1;if(s&&typeof globalThis.__TAURITAVERN__?.api?.worldInfo?.openEntry=="function")try{const c=Number.isFinite(Number(a))?Number(a):String(a).trim();(await globalThis.__TAURITAVERN__.api.worldInfo.openEntry({world:r,uid:c}))?.opened&&(o=!0,l=!0)}catch(c){console.warn(`[${X}] TauriTavern worldInfo.openEntry 降级:`,c)}if(!o&&typeof n.hostWorldInfoModule?.openWorldInfoEditor=="function")try{await n.hostWorldInfoModule.openWorldInfoEditor(r),o=!0}catch{}if(!o){const c=document.querySelector("#WorldInfo")||document.querySelector("#world_info");c&&!_a(c)&&(document.querySelector("#WIDrawerIcon")||document.querySelector("#WI_button .drawer-toggle")||document.querySelector("#WI_button"))?.click();try{const m=G();typeof m.reloadWorldInfoEditor=="function"&&m.reloadWorldInfoEditor(r,!0)}catch{}const u=document.querySelector("#world_editor_select");if(u){let m=null;for(const f of u.options){const g=(f.textContent||"").trim(),i=(f.value||"").trim();if(g===r||i===r){m=f.value;break}}m!==null&&(u.value=m,globalThis.jQuery?globalThis.jQuery(u).trigger("change"):u.dispatchEvent(new Event("change",{bubbles:!0})),o=!0)}}if(!o)return globalThis.toastr?.warning?.(`未找到世界书「${r}」`),!1;if(s&&!l){const c=String(a).trim();setTimeout(()=>{try{const u=CSS.escape?CSS.escape(c):c.replaceAll('"','\\"'),m=document.querySelector(`#world_popup_entries_list .world_entry[uid="${u}"], #world_popup_entries_list [uid="${u}"]`);m instanceof HTMLElement&&(m.scrollIntoView({behavior:"smooth",block:"center"}),m.style.outline="2px solid rgba(255, 215, 110, 0.75)",setTimeout(()=>{m.style.outline=""},1800))}catch{}},220)}if(e){const c=document.querySelector("#stm_pw_wardrobe_modal");c&&!c.classList.contains("st-pw-hidden")?(c.classList.add("st-pw-hidden"),Ge(r,{returnTo:"modal"})):Ge(r,{returnTo:"native"})}else Ge(r,{returnTo:"native"});return!0}function _a(t){if(!t)return!1;const e=window.getComputedStyle(t);return e.display!=="none"&&e.visibility!=="hidden"&&t.offsetHeight>0}function Ft(t){!t||t.dataset.backdropBound==="1"||(t.dataset.backdropBound="1",t.addEventListener("click",e=>{e.target===t&&!t.classList.contains("stm-embedded-wardrobe")&&t.classList.add("st-pw-hidden")}),t.addEventListener("mousedown",e=>{e.stopPropagation()}),t.addEventListener("touchstart",e=>{e.stopPropagation()},{passive:!0}))}function $a(){const t=["#st_pw_group_member_modal","#st_pw_chat_picker_modal","#st_pw_preview_modal","#st_pw_wb_inspector_modal","#stm_pw_wardrobe_modal"];for(const e of t){const a=document.querySelector(e);if(!(a&&e==="#stm_pw_wardrobe_modal"&&a.classList.contains("stm-embedded-wardrobe"))&&a&&!a.classList.contains("st-pw-hidden"))return a.classList.add("st-pw-hidden"),!0}return!1}function Kt({fromWandClick:t=!1}={}){if(Jt(),!t){const r=document.querySelector("#extensionsMenu"),s=document.querySelector("#extensionsMenuButton");r&&window.getComputedStyle(r).display!=="none"&&(s?s.click():r.style.display="none")}(!n.diskAvatarFetched||!n.diskAvatarSet||n.diskAvatarSet.size===0)&&ft().then(()=>{N(),O()});const e=document.querySelector("#PersonaManagement"),a=document.querySelector("#persona-management-button > .drawer-toggle")||document.querySelector("#persona-management-button .drawer-icon");return e&&a?(e.classList.contains("openDrawer")||a.click(),Ct(),!0):(ke(),!1)}function Ge(t,{returnTo:e="native"}={}){Jt();const a=document.createElement("div");a.id="st_pw_return_pill",a.className="menu_button st-pw-return-pill",a.innerHTML=`
    <span class="st-pw-return-pill-main" title="返回 User 人设栏目">
      <i class="fa-solid fa-arrow-left"></i>
      <span>返回人设管理 (${C(t)})</span>
    </span>
    <span class="st-pw-return-pill-close" title="关闭此悬浮按钮">
      <i class="fa-solid fa-xmark"></i>
    </span>
  `,a.querySelector(".st-pw-return-pill-main")?.addEventListener("click",r=>{r.stopPropagation(),Jt(),e==="modal"?ke():Kt()}),a.querySelector(".st-pw-return-pill-close")?.addEventListener("click",r=>{r.stopPropagation(),Jt()}),document.body.appendChild(a),n.minimizedReturnPill=a}function Jt(){n.minimizedReturnPill&&(n.minimizedReturnPill.remove(),n.minimizedReturnPill=null),document.querySelector("#st_pw_return_pill")?.remove()}async function de(t){const e=String(t||"").trim();if(!e)throw new Error("世界书名称为空");const a=G();if(typeof a.loadWorldInfo=="function"){const l=await a.loadWorldInfo(e);if(l&&typeof l=="object")return(!l.entries||typeof l.entries!="object")&&(l.entries={}),n.worldbookCache.set(e,{fetchedAt:Date.now(),data:l}),l}const r=typeof a.getRequestHeaders=="function"?a.getRequestHeaders():{"Content-Type":"application/json"},s=await fetch("/api/worldinfo/get",{method:"POST",headers:r,body:JSON.stringify({name:e})});if(!s.ok)throw new Error(`读取世界书「${e}」失败 (HTTP ${s.status})`);const o=await s.json();if(!o||typeof o!="object")throw new Error(`世界书「${e}」返回格式无效`);return(!o.entries||typeof o.entries!="object")&&(o.entries={}),n.worldbookCache.set(e,{fetchedAt:Date.now(),data:o}),o}async function Tt(t,e){const a=String(t||"").trim();if(!a||!e)throw new Error("世界书名称或数据为空");const r=G();if(typeof r.saveWorldInfo=="function")return await r.saveWorldInfo(a,e,!0),n.worldbookCache.set(a,{fetchedAt:Date.now(),data:e}),r.reloadWorldInfoEditor?.(a,!1),!0;const s=typeof r.getRequestHeaders=="function"?r.getRequestHeaders():{"Content-Type":"application/json"},o=await fetch("/api/worldinfo/edit",{method:"POST",headers:s,body:JSON.stringify({name:a,data:e})});if(!o.ok)throw new Error(`保存世界书「${a}」失败 (HTTP ${o.status})`);n.worldbookCache.set(a,{fetchedAt:Date.now(),data:e});const l=document.querySelector("#world_editor_select");if(l){const c=l.options?.[l.selectedIndex];c&&(c.textContent.trim()===a||c.value===a)&&globalThis.jQuery?.(l).trigger("change")}return!0}async function ws(t){const e=String(t||"").trim();if(!e){globalThis.toastr?.warning?.("请先选择一本世界书");return}let a=document.querySelector("#st_pw_wb_inspector_modal");a||(a=document.createElement("div"),a.id="st_pw_wb_inspector_modal",a.className="st-pw-modal-backdrop",document.body.appendChild(a)),Ft(a),a.classList.remove("st-pw-hidden"),a.innerHTML=`
    <div class="st-pw-wb-dialog" role="dialog" aria-modal="true">
      <div class="st-pw-modal-header">
        <div class="st-pw-header-left">
          <span class="st-pw-modal-title">${C(e)}</span>
          <span class="st-pw-header-meta">读取中…</span>
        </div>
        <div class="st-pw-modal-header-actions">
          <button type="button" class="menu_button st-pw-mini-btn st-pw-close-wb-modal" title="关闭"><i class="fa-solid fa-xmark"></i> 关闭</button>
        </div>
      </div>
      <div class="st-pw-wb-body st-pw-loading-state">
        正在加载「${C(e)}」…
      </div>
    </div>
  `,a.querySelector(".st-pw-close-wb-modal")?.addEventListener("click",()=>{a.classList.add("st-pw-hidden")});try{const r=await de(e);vs(a,e,r)}catch(r){const s=a.querySelector(".st-pw-wb-body");s&&(s.innerHTML=`
        <div class="st-pw-error-box">
          <p>读取失败：${C(r.message)}</p>
          <button type="button" class="menu_button st-pw-fallback-jump-btn">
            在酒馆世界书编辑器中打开
          </button>
        </div>
      `,s.querySelector(".st-pw-fallback-jump-btn")?.addEventListener("click",()=>{a.classList.add("st-pw-hidden"),Se(e,{fromWardrobeModal:!0})}))}}function vs(t,e,a){let r="",s="all",o=null;function l(){const u=a.entries||{};return Object.entries(u).map(([m,f])=>({_key:m,uid:f.uid??Number(m),comment:String(f.comment??""),keyList:Array.isArray(f.key)?f.key:[],content:String(f.content??""),constant:!!f.constant,disable:!!f.disable,order:Number(f.order??100),depth:Number(f.depth??4),raw:f})).sort((m,f)=>f.order-m.order||Number(m.uid)-Number(f.uid))}function c(){const u=l(),m=u.filter(w=>!w.disable).length,f=u.filter(w=>!w.disable&&w.constant).length,g=m-f,i=u.length-m,d=r.trim().toLowerCase(),p=u.filter(w=>s==="enabled"&&w.disable||s==="constant"&&(w.disable||!w.constant)||s==="keyword"&&(w.disable||w.constant)||s==="disabled"&&!w.disable?!1:d?w.comment.toLowerCase().includes(d)||w.keyList.join(", ").toLowerCase().includes(d)||w.content.toLowerCase().includes(d):!0);t.innerHTML=`
      <div class="st-pw-wb-dialog" role="dialog" aria-modal="true">
        <div class="st-pw-modal-header">
          <div class="st-pw-header-left">
            <span class="st-pw-modal-title">${C(e)}</span>
            <span class="st-pw-header-meta">${m} / ${u.length} 启用</span>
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
          <input type="search" class="text_pole st-pw-wb-search-input" placeholder="搜索标题、关键词或内容…" value="${_(r)}" />
          <div class="st-pw-wb-filter-tabs">
            <button type="button" class="st-pw-filter-pill ${s==="all"?"active":""}" data-filter="all">全部 (${u.length})</button>
            <button type="button" class="st-pw-filter-pill ${s==="constant"?"active":""}" data-filter="constant">常驻 (${f})</button>
            <button type="button" class="st-pw-filter-pill ${s==="keyword"?"active":""}" data-filter="keyword">关键词 (${g})</button>
            <button type="button" class="st-pw-filter-pill ${s==="disabled"?"active":""}" data-filter="disabled">停用 (${i})</button>
          </div>
          <div class="st-pw-wb-bulk-btns">
            <button type="button" class="menu_button st-pw-mini-btn st-pw-wb-enable-all">全开</button>
            <button type="button" class="menu_button st-pw-mini-btn st-pw-wb-disable-all">全关</button>
          </div>
        </div>

        <div class="st-pw-wb-list">
          ${p.length===0?'<div class="st-pw-empty-state">无匹配条目</div>':p.map(w=>{const y=o===String(w._key),$=w.constant?"is-constant":"is-keyword",k=w.constant?"常驻":"关键词",L=w.constant?"":w.keyList.length?w.keyList.join(", "):"未设关键词";return`
                      <div class="st-pw-wb-row ${w.disable?"is-disabled":""} ${y?"is-expanded":""}" data-entry-key="${_(w._key)}">
                        <div class="st-pw-wb-row-bar">
                          <input type="checkbox" class="st-pw-wb-toggle-enable" data-entry-key="${_(w._key)}" ${w.disable?"":"checked"} title="启用/停用" />
                          <button type="button" class="st-pw-mode-tag ${$} st-pw-wb-toggle-constant" data-entry-key="${_(w._key)}" title="点击切换常驻 / 关键词触发">
                            <span class="st-pw-dot"></span>${k}
                          </button>
                          <div class="st-pw-wb-row-title st-pw-wb-expand-trigger" data-entry-key="${_(w._key)}">
                            <span class="st-pw-entry-name">${C(w.comment||`(未命名 #${w.uid})`)}</span>
                            ${L?`<span class="st-pw-entry-keys">${C(L)}</span>`:""}
                          </div>
                          <span class="st-pw-entry-order" title="插入顺序 (Order)">#${w.order}</span>
                          <button type="button" class="st-pw-icon-btn st-pw-wb-jump-entry-btn" data-entry-uid="${_(w.uid??w._key)}" title="在酒馆世界书编辑器中定位此条目">
                            <i class="fa-solid fa-arrow-up-right-from-square"></i>
                          </button>
                          <button type="button" class="st-pw-icon-btn st-pw-wb-expand-trigger" data-entry-key="${_(w._key)}" title="展开/收起编辑">
                            <i class="fa-solid fa-chevron-${y?"up":"down"}"></i>
                          </button>
                        </div>
                        ${y?`
                              <div class="st-pw-wb-row-detail">
                                <div class="st-pw-wb-detail-grid">
                                  <div>
                                    <label>标题</label>
                                    <input type="text" class="text_pole st-pw-edit-comment" value="${_(w.comment)}" />
                                  </div>
                                  <div>
                                    <label>触发关键词（逗号分隔）</label>
                                    <input type="text" class="text_pole st-pw-edit-keys" value="${_(w.keyList.join(", "))}" placeholder="${w.constant?"当前为常驻模式，无需关键词":"输入触发词…"}" />
                                  </div>
                                  <div>
                                    <label>权重顺序 (Order)</label>
                                    <input type="number" class="text_pole st-pw-edit-order" value="${_(w.order)}" />
                                  </div>
                                </div>
                                <div class="st-pw-form-row">
                                  <label>内容 (${w.content.length} 字)</label>
                                  <textarea class="text_pole st-pw-edit-content" rows="6">${C(w.content)}</textarea>
                                </div>
                                <div class="st-pw-editor-footer">
                                  <button type="button" class="menu_button st-pw-delete-entry-btn" data-entry-key="${_(w._key)}">
                                    删除条目
                                  </button>
                                  <button type="button" class="menu_button st-pw-primary-btn st-pw-save-entry-btn" data-entry-key="${_(w._key)}">
                                    保存修改
                                  </button>
                                </div>
                              </div>
                            `:""}
                      </div>
                    `}).join("")}
        </div>
      </div>
    `,t.querySelector(".st-pw-close-wb-modal")?.addEventListener("click",()=>{t.classList.add("st-pw-hidden")}),t.querySelector(".st-pw-wb-jump-host-btn")?.addEventListener("click",()=>{t.classList.add("st-pw-hidden"),Se(e,{fromWardrobeModal:!0})});const h=t.querySelector(".st-pw-wb-search-input");let b=!1;const v=w=>{const y=w.selectionStart;c();const $=t.querySelector(".st-pw-wb-search-input");$&&($.focus({preventScroll:!0}),typeof y=="number"&&$.setSelectionRange(y,y))};h?.addEventListener("compositionstart",()=>{b=!0}),h?.addEventListener("compositionend",w=>{b=!1,r=w.target.value,v(w.target)}),h?.addEventListener("input",w=>{r=w.target.value,!(b||w.isComposing)&&v(w.target)}),t.querySelectorAll(".st-pw-filter-pill").forEach(w=>{w.addEventListener("click",()=>{s=w.getAttribute("data-filter")||"all",c()})}),t.querySelector(".st-pw-wb-add-entry-btn")?.addEventListener("click",async()=>{const w=Object.keys(a.entries||{}).map(Number).filter(Number.isFinite),y=w.length?Math.max(...w)+1:0,$=String(y);a.entries[$]={uid:y,key:[],keysecondary:[],comment:`新条目 #${y+1}`,content:"",constant:!0,vectorized:!1,selective:!0,selectiveLogic:0,addMemo:!0,order:100,position:0,disable:!1,excludeRecursion:!1,preventRecursion:!1,delayUntilRecursion:!1,probability:100,useProbability:!0,depth:4,group:"",groupOverride:!1,groupWeight:100,scanDepth:null,caseSensitive:null,matchWholeWords:null,useGroupScoring:null,automationId:"",role:null,sticky:0,cooldown:0,delay:0},o=$,s="all",await Tt(e,a),c()}),t.querySelector(".st-pw-wb-enable-all")?.addEventListener("click",async()=>{for(const w of p)a.entries?.[w._key]&&(a.entries[w._key].disable=!1);await Tt(e,a),c()}),t.querySelector(".st-pw-wb-disable-all")?.addEventListener("click",async()=>{for(const w of p)a.entries?.[w._key]&&(a.entries[w._key].disable=!0);await Tt(e,a),c()}),t.querySelectorAll(".st-pw-wb-toggle-enable").forEach(w=>{w.addEventListener("change",async y=>{const $=y.target.getAttribute("data-entry-key");$&&a.entries?.[$]&&(a.entries[$].disable=!y.target.checked,await Tt(e,a),c())})}),t.querySelectorAll(".st-pw-wb-toggle-constant").forEach(w=>{w.addEventListener("click",async y=>{y.stopPropagation();const $=w.getAttribute("data-entry-key");$&&a.entries?.[$]&&(a.entries[$].constant=!a.entries[$].constant,await Tt(e,a),c())})}),t.querySelectorAll(".st-pw-wb-jump-entry-btn").forEach(w=>{w.addEventListener("click",async y=>{y.stopPropagation();const $=w.getAttribute("data-entry-uid");t.classList.add("st-pw-hidden"),await Se(e,{fromWardrobeModal:!0,uid:$})})}),t.querySelectorAll(".st-pw-wb-expand-trigger").forEach(w=>{w.addEventListener("click",()=>{const y=w.getAttribute("data-entry-key");o=o===y?null:y,c()})}),t.querySelectorAll(".st-pw-save-entry-btn").forEach(w=>{w.addEventListener("click",async()=>{const y=w.getAttribute("data-entry-key"),$=w.closest(".st-pw-wb-row");if(!y||!$||!a.entries?.[y])return;const k=$.querySelector(".st-pw-edit-comment")?.value??"",L=$.querySelector(".st-pw-edit-keys")?.value??"",T=Number($.querySelector(".st-pw-edit-order")?.value??100),E=$.querySelector(".st-pw-edit-content")?.value??"";a.entries[y].comment=k.trim(),a.entries[y].key=L.split(/[,，]/).map(P=>P.trim()).filter(Boolean),Number.isFinite(T)&&(a.entries[y].order=T),a.entries[y].content=E,await Tt(e,a),globalThis.toastr?.success?.("已保存"),o=null,c()})}),t.querySelectorAll(".st-pw-delete-entry-btn").forEach(w=>{w.addEventListener("click",async()=>{const y=w.getAttribute("data-entry-key");if(!y||!a.entries?.[y])return;const $=a.entries[y].comment||`#${y}`;await St("删除世界书条目",`确定删除条目「${$}」吗？`)&&(delete a.entries[y],o=null,await Tt(e,a),c())})})}c()}async function Sa(t=[]){const e=V();if(!e.enabled)return{blocks:[],summary:[]};const a=dt();if(!a)return{blocks:[],summary:[]};const r=ot(a),s=Math.max(1,Number(e.scanDepth)||5),o=t.filter(u=>u&&typeof u=="object"&&!u.is_system).slice(-s).map(u=>String(u?.mes??"")).join(`
`).toLowerCase(),l=[],c=[];for(const u of r.traits)if(!(!u||!u.enabled||!String(u.content||"").trim()))if(u.triggerMode==="keyword"){const m=String(u.keywords||"").split(/[,，]/).map(f=>f.trim().toLowerCase()).filter(Boolean).find(f=>o.includes(f));if(!m)continue;l.push(`[${u.title||"设定"}]
${u.content.trim()}`),c.push({type:"trait",title:u.title||"未命名设定",reason:`关键词: ${m}`})}else l.push(`[${u.title||"设定"}]
${u.content.trim()}`),c.push({type:"trait",title:u.title||"未命名设定",reason:"常驻"});for(const u of r.extraWorldbooks)if(!(!u||!u.enabled||!u.name))try{let m=n.worldbookCache.get(u.name)?.data;m||(m=await de(u.name));const f=Object.values(m?.entries||{});for(const g of f)if(!(!g||g.disable||!String(g.content||"").trim()))if(g.constant)l.push(g.content.trim()),c.push({type:"worldbook",book:u.name,title:g.comment||`#${g.uid}`,reason:"常驻"});else{const i=(Array.isArray(g.key)?g.key:[]).map(d=>String(d||"").trim().toLowerCase()).filter(Boolean).find(d=>o.includes(d));i&&(l.push(g.content.trim()),c.push({type:"worldbook",book:u.name,title:g.comment||`#${g.uid}`,reason:`关键词: ${i}`}))}}catch(m){console.warn(`[${X}] 读取附加世界书「${u.name}」跳过:`,m)}return n.lastPromptInjectedSummary=c,{blocks:l,summary:c}}globalThis.PersonaWardrobe_interceptGeneration=async function(t,e,a,r){if(r!=="quiet")try{const{blocks:s}=await Sa(Array.isArray(t)?t:[]);if(!s.length||!Array.isArray(t)||t.length===0)return;const o={is_user:!1,is_system:!1,name:"Persona Wardrobe",send_date:Date.now(),mes:s.join(`

`),extra:{isSmallSys:!0,source:X}},l=Math.max(0,t.length-1);t.splice(l,0,o)}catch(s){console.error(`[${X}] 生成拦截器执行异常:`,s)}};function ke(t=null){Jt();const e=document.querySelector("#extensionsMenu"),a=document.querySelector("#extensionsMenuButton");e&&window.getComputedStyle(e).display!=="none"&&(a?a.click():e.style.display="none"),(!n.diskAvatarFetched||!n.diskAvatarSet||n.diskAvatarSet.size===0)&&ft().then(()=>{N(),Ht({force:!0})});const r=tt(),s=dt();t?n.selectedAvatarId=t:(!n.selectedAvatarId||!r.some(l=>l.avatarId===n.selectedAvatarId))&&(n.selectedAvatarId=s||r[0]?.avatarId||null);let o=document.querySelector("#stm_pw_wardrobe_modal");o||(o=document.createElement("div"),o.id="stm_pw_wardrobe_modal",o.className="st-pw-modal-backdrop",document.body.appendChild(o)),Ft(o),Rt(o),o.classList.remove("st-pw-hidden"),Ht({force:!0})}function ka(t,e,a,r){if(!n.multiSelectMode)return"";const s=n.multiSelectedIds.size,o=s===0?"disabled":"";return`
    <div class="st-pw-multi-bar">
      <div class="st-pw-multi-bar-top">
        <span class="st-pw-multi-count">已选 <strong class="st-pw-multi-count-num">${s}</strong> 项</span>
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
          ${(t.groups||[]).map(l=>`<option value="add:${_(l)}">加入分组：${C(l)}</option>`).join("")}
          <option value="__new__">+ 新建分组并加入…</option>
          ${n.activeFilter.startsWith("group:")?`<option value="remove:${_(n.activeFilter.slice(6))}">— 从当前分组「${C(n.activeFilter.slice(6))}」移出 —</option>`:""}
          <option value="__ungroup__">— 清空所选的全部自定义分组 —</option>
        </select>

        <select class="text_pole st-pw-multi-select-ctrl st-pw-multi-char-select" ${o} title="将已勾选的 User 一次性绑定到角色卡或清空绑定">
          <option value="">批量角色绑定…</option>
          ${a?`<option value="${_(a)}">★ 绑到当前：${C(a)}</option>`:""}
          ${e.filter(l=>l.name!==a).map(l=>`<option value="${_(l.name)}">绑到角色：${C(l.name)}</option>`).join("")}
          <option value="__custom_char__">+ 手动输入角色名绑定…</option>
          <option value="__clear_all_chars__">— 清空所选的全部角色绑定 —</option>
        </select>

        <select class="text_pole st-pw-multi-select-ctrl st-pw-multi-book-select" ${o} title="为已勾选的 User 批量设置或解绑主世界书">
          <option value="">批量设世界书…</option>
          ${r.map(l=>`<option value="${_(l)}">设为主书：${C(l)}</option>`).join("")}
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
  `}function At(t,e,{currentGroupName:a=""}={}){const r=!!n.multiSelectMode,s=r&&n.multiSelectedIds.has(t.avatarId),o=!r&&e===t.avatarId,l=t.meta.extraWorldbooks.filter(d=>d.enabled).length,c=t.meta.traits.filter(d=>d.enabled).length,u=Array.isArray(t.meta.presets)?t.meta.presets.length:0,m=Ut(t.avatarId),f=m.charCount>0||m.chatCount>0||m.durationMs>0,g=jt(t.avatarId),i=n.whitePlaceholderIds.has(t.avatarId)&&!n.resolvedExternalAvatars.has(t.avatarId)&&!V().avatarUrlCache?.[t.avatarId];return`
    <div class="st-pw-persona-item ${r?"is-multi-mode":""} ${s?"is-multi-checked":""} ${o?"is-selected":""} ${t.isActive?"is-active-user":""}" data-avatar-id="${_(t.avatarId)}">
      ${r?`<input type="checkbox" class="st-pw-multi-check" data-avatar-id="${_(t.avatarId)}" ${s?"checked":""} aria-label="勾选 ${_(t.name)}" />`:""}
      <img class="st-pw-item-avatar b-loaded loaded ${i?"st-pw-placeholder-pending":""}" src="${_(t.avatarUrl)}" data-real-src="${_(t.avatarUrl)}" data-no-lazy="1" data-loaded="true" data-avatar-id="${_(t.avatarId)}" data-fallback-src="${_(g)}" decoding="async" alt="" />
      <div class="st-pw-item-main">
        <div class="st-pw-item-title-line">
          <span class="st-pw-item-name" title="${_(t.name)}">${C(t.name)}</span>
          ${t.title?`<span class="st-pw-tiny-tag" title="人设称号/副标题：${_(t.title)}">${C(t.title)}</span>`:""}
          ${la(t.meta,{excludeGroup:a,maxVisible:1})}
          ${t.isLukerCharacterOnly?'<span class="st-pw-tiny-tag" title="Luker 角色卡专属人设 (Character Only)">卡内专属</span>':""}
        </div>
        <div class="st-pw-item-sub-line">
          ${t.lorebook?`<span class="st-pw-item-book">${C(t.lorebook)}</span>`:'<span class="st-pw-muted">未绑书</span>'}
          ${l?`<span>+${l}书</span>`:""}
          ${c?`<span>· ${c}设定</span>`:""}
          ${u?`<span>· ${u}快照</span>`:""}
          ${(t.meta.boundCharacters?.length||0)===1?`<span title="绑定角色：${_(t.meta.boundCharacters[0])}">· 绑:${C(t.meta.boundCharacters[0])}</span>`:(t.meta.boundCharacters?.length||0)>=2?`<span title="${_(t.meta.boundCharacters.join(" / "))}">· 绑${t.meta.boundCharacters.length}卡</span>`:""}
          ${f?`<span class="st-pw-usage-badge" title="已聊 ${m.charCount} 个角色卡 · ${m.chatCount} 个聊天档 · 累计 ${qe(m.durationMs)}">· ${m.charCount}角/${m.chatCount}档/${Pe(m.durationMs)}</span>`:""}
        </div>
      </div>
      <div class="st-pw-item-actions">
        <button type="button" class="st-pw-fav-btn ${t.meta.favorite?"is-fav":""}" data-avatar-id="${_(t.avatarId)}" title="收藏">
          <i class="fa-${t.meta.favorite?"solid":"regular"} fa-star"></i>
        </button>
        ${t.isActive?'<span class="st-pw-active-label">当前</span>':r?"":`<button type="button" class="menu_button st-pw-mini-btn st-pw-use-persona-btn" data-avatar-id="${_(t.avatarId)}">使用</button>`}
      </div>
    </div>
  `}function mt(t,e){return e?[t.name,t.avatarId,t.description,t.lorebook,...rt(t.meta),t.meta.note,...t.meta.tags||[],...t.meta.boundCharacters||[],...(t.meta.extraWorldbooks||[]).map(a=>a.name),...(t.meta.traits||[]).map(a=>`${a.title} ${a.keywords}`)].join(" ").toLowerCase().includes(e):!0}function Aa(t,e,a,r){const s=t.filter(d=>d.isLukerCharacterOnly).length,o=t.length-s,l=t.filter(d=>d.meta.favorite).length,c=t.filter(d=>{const p=Ut(d.avatarId);return p.chatCount>0||p.durationMs>0}).length,u=[];n.lastExcludedOrphanCount>0&&u.push(`已过滤 ${n.lastExcludedOrphanCount} 条无头像残留`),n.lastMergedDuplicateCount>0&&u.push(`已合并 ${n.lastMergedDuplicateCount} 条跨卡同名重复`);const m=e.find(d=>d.isCurrentChar)||null,f=e.filter(d=>!d.isCurrentChar),g=f.length>=2,i=n.activeFilter.startsWith("char:")&&(!m||n.activeFilter!==m.id);return`
    <div class="st-pw-group-tabs">
      <button type="button" class="st-pw-filter-pill ${n.activeFilter==="all"?"active":""}" data-filter="all" title="所有去重后的真实人设总数">
        全部 (${t.length})
      </button>
      ${s>0?`
            <button type="button" class="st-pw-filter-pill ${n.activeFilter==="global"?"active":""}" data-filter="global" title="全局人设列表中的人设数量（与 Luker 原生全局列表一致）">
              全局 (${o})
            </button>
            <button type="button" class="st-pw-filter-pill ${n.activeFilter==="dedicated"?"active":""}" data-filter="dedicated" title="Luker 中设为 Character Only 仅保存在角色卡内部的人设">
              卡内专属 (${s})
            </button>
          `:""}
      ${c>0?`
            <button type="button" class="st-pw-filter-pill ${n.activeFilter==="chatted"?"active":""}" data-filter="chatted" title="有过聊天档记录的 User">
              已聊过 (${c})
            </button>
          `:""}
      <button type="button" class="st-pw-filter-pill ${n.activeFilter==="fav"?"active":""}" data-filter="fav">
        收藏 (${l})
      </button>
      ${m?`
            <button type="button" class="st-pw-filter-pill ${n.activeFilter===m.id?"active":""}" data-filter="${_(m.id)}" title="当前打开角色绑定的 User">
              <i class="fa-solid fa-user-tag"></i> ${C(m.name)} (${m.members.length})
            </button>
          `:""}
      ${g?`
            <select class="text_pole st-pw-char-filter-select ${i?"is-active-select":""}" title="按绑定角色筛选 User（避免大量连线角色撑满屏幕）">
              <option value="all">按角色筛选 (${e.length})…</option>
              ${e.map(d=>`<option value="${_(d.id)}" ${n.activeFilter===d.id?"selected":""}>${d.isCurrentChar?"★ ":""}${C(d.name)} (${d.members.length})</option>`).join("")}
            </select>
          `:f.map(d=>`
                  <button type="button" class="st-pw-filter-pill ${n.activeFilter===d.id?"active":""}" data-filter="${_(d.id)}" title="角色绑定的 User 自动分组">
                    <i class="fa-solid fa-user-tag"></i> ${C(d.name)} (${d.members.length})
                  </button>
                `).join("")}
      ${(()=>{const d=ge(a),p=n.activeFilter.startsWith("group:")||n.activeFilter.startsWith("gparent:");return d.length<=3&&a.length<=4?d.map(h=>h.kind==="parent"?`
                  <button type="button" class="st-pw-filter-pill ${n.activeFilter===h.sectionId?"active":""}" data-filter="${_(h.sectionId)}" title="筛选大类「${_(h.parentName)}」及其全部子分组">
                    <i class="fa-solid fa-folder-open"></i> ${C(h.parentName)} (${h.uniqueCount})
                  </button>
                `:`
                  <button type="button" class="st-pw-filter-pill ${n.activeFilter===h.group.id?"active":""}" data-filter="${_(h.group.id)}">
                    ${C(h.group.name)} (${h.group.members.length})
                  </button>
                `).join(""):`
          <select class="text_pole st-pw-char-filter-select st-pw-group-filter-select ${p?"is-active-select":""}" title="按自定义大类或子分组筛选 User">
            <option value="all">按分组筛选 (${a.length})…</option>
            ${d.map(h=>{if(h.kind==="leaf")return`<option value="${_(h.group.id)}" ${n.activeFilter===h.group.id?"selected":""}>📁 ${C(h.group.name)} (${h.group.members.length})</option>`;const b=`<option value="${_(h.sectionId)}" ${n.activeFilter===h.sectionId?"selected":""}>📁 ${C(h.parentName)} · 全部 (${h.uniqueCount})</option>`,v=h.children.map(w=>`<option value="${_(w.group.id)}" ${n.activeFilter===w.group.id?"selected":""}>　├ 📂 ${C(w.childName)} (${w.group.members.length})</option>`).join("");return b+v}).join("")}
          </select>
        `})()}
      ${(e.length>0||a.length>0)&&r.length>0?`<button type="button" class="st-pw-filter-pill ${n.activeFilter==="ungrouped"?"active":""}" data-filter="ungrouped">未分组 (${r.length})</button>`:""}
    </div>
    ${u.length>0?`<div class="st-pw-dedup-notice">${C(u.join(" · "))}</div>`:""}
  `}function Ca({mode:t="inline",searchId:e,charSelectId:a,hostChars:r,currentCharName:s,settings:o,sameNameBuckets:l=[]}){const c=t==="inline",u=c?"st-pw-inline-create-btn":"st-pw-modal-create-btn",m=c?"st-pw-inline-upload-btn":"st-pw-modal-upload-btn",f=c?"st-pw-inline-add-group-btn":"st-pw-add-group-btn",g=o.sortBy||"default",i=o.viewMode||"standard",d=Array.isArray(l)?l.length:0;return`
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
      <input type="text" id="${_(e)}" class="text_pole st-pw-sidebar-search" placeholder="搜索人设、分组、世界书…" value="${_(n.searchQuery)}" autocomplete="off" />
      <button type="button" class="menu_button st-pw-mini-btn st-pw-toggle-multi-btn ${n.multiSelectMode?"is-active-mode":""}" title="开启多选模式，批量移入分组、绑卡、绑世界书、导出分享包或删除">
        ${n.multiSelectMode?`完成${n.multiSelectedIds.size>0?` (${n.multiSelectedIds.size})`:""}`:"多选"}
      </button>
      <details class="st-pw-action-menu">
        <summary class="menu_button st-pw-mini-btn st-pw-primary-btn" title="新建人设">+ 新建</summary>
        <div class="st-pw-action-menu-items">
          <button type="button" class="menu_button st-pw-mini-btn ${u}">空白人设</button>
          <button type="button" class="menu_button st-pw-mini-btn ${m}">用头像新建</button>
        </div>
      </details>
      <button type="button" class="menu_button st-pw-mini-btn st-pw-import-share-pack-btn" title="从分享包新建人设">
        <i class="fa-solid fa-file-import" aria-hidden="true"></i> 导入
      </button>
    </div>

    <div class="st-pw-list-tools">
      <div class="st-pw-list-tools-buttons">
      <button type="button" class="menu_button st-pw-mini-btn st-pw-scan-history-btn" ${n.isScanningHistory?"disabled":""} title="扫描全部历史聊天存档的使用时长与场次">
        <i class="fa-solid fa-${n.isScanningHistory?"spinner fa-spin":"chart-simple"}"></i> ${n.isScanningHistory?C(n.scanProgressText||"扫描中…"):"扫描统计"}
      </button>
      <button type="button" class="menu_button st-pw-mini-btn st-pw-toggle-samename-btn ${o.autoGroupSameName?"is-active-mode":""}" title="开启后，名字相同的多个人设（≥2 个同名）将自动归为一组">
        <i class="fa-solid fa-user-group"></i> 同名成组${d>0?` (${d})`:""}
      </button>
      <button type="button" class="menu_button st-pw-mini-btn st-pw-fold-all-btn">全部收起</button>
      <button type="button" class="menu_button st-pw-mini-btn st-pw-sync-cloud-avatars-btn" title="同步刷新图床或云端头像缓存">
        刷新头像
      </button>
      ${c?`
            <button type="button" class="menu_button st-pw-mini-btn st-pw-toggle-raw-list-btn" title="切换到酒馆原生平铺列表">
              原生列表
            </button>
          `:""}
    </div>
    <div class="st-pw-sidebar-create-bar">
      <select id="${_(a)}" class="text_pole st-pw-flex-select" title="选一个角色卡，把多个人设绑到它下面自动归为一组">
        <option value="">+ 按角色绑一组人设…</option>
        ${s?`<option value="${_(s)}">当前角色：${C(s)}</option>`:""}
        ${r.filter(p=>p.name!==s).map(p=>`<option value="${_(p.name)}">${C(p.name)}</option>`).join("")}
      </select>
    </div>
    </div>

    <div class="st-pw-list-prefs-bar">
      <select class="text_pole st-pw-sort-select" title="选择人设排序方式">
        <option value="default" ${g==="default"?"selected":""}>排序：默认</option>
        <option value="recent" ${g==="recent"?"selected":""}>排序：最近使用</option>
        <option value="duration" ${g==="duration"?"selected":""}>排序：聊天时长</option>
        <option value="chats" ${g==="chats"?"selected":""}>排序：聊天档数</option>
        <option value="fav" ${g==="fav"?"selected":""}>排序：收藏优先</option>
        <option value="name" ${g==="name"?"selected":""}>排序：名称 A-Z</option>
      </select>
      <div class="st-pw-view-seg" role="group" aria-label="列表视图切换">
        <button type="button" class="st-pw-view-seg-btn ${i==="standard"?"active":""}" data-view-mode="standard" title="标准卡片"><i class="fa-solid fa-bars"></i></button>
        <button type="button" class="st-pw-view-seg-btn ${i==="compact"?"active":""}" data-view-mode="compact" title="紧凑单行"><i class="fa-solid fa-grip-lines"></i></button>
        <button type="button" class="st-pw-view-seg-btn ${i==="grid"?"active":""}" data-view-mode="grid" title="头像宫格"><i class="fa-solid fa-border-all"></i></button>
      </div>
      <button type="button" class="menu_button st-pw-mini-btn ${f}" title="新建自定义分组">
        + 新建组
      </button>
    </div>
  `}function Ht({force:t=!1}={}){const e=document.querySelector("#stm_pw_wardrobe_modal");if(!e||e.classList.contains("st-pw-hidden")||!t&&document.activeElement&&e.contains(document.activeElement)&&(document.activeElement.tagName==="INPUT"||document.activeElement.tagName==="TEXTAREA"||document.activeElement.tagName==="SELECT")&&document.activeElement.type!=="checkbox")return;const a=V(),r=tt(),s=je(),o=se(),l=Lt()?.name||"",{characterGroups:c,customGroups:u,ungroupedMembers:m,sameNameBuckets:f}=ie(r),g=r.find(j=>j.isActive)||null,i=r.find(j=>j.avatarId===n.selectedAvatarId)||g||r[0]||null;if(i&&n.selectedAvatarId!==i.avatarId&&(n.selectedAvatarId=i.avatarId),n.activeFilter.startsWith("char:")&&!c.some(j=>j.id===n.activeFilter)&&(n.activeFilter="all"),n.activeFilter.startsWith("group:")&&!u.some(j=>j.id===n.activeFilter)&&(n.activeFilter="all"),n.activeFilter.startsWith("gparent:")){const j=n.activeFilter.slice(8);u.some(Q=>at(Q.name).parent===j)||(n.activeFilter="all")}const d=n.searchQuery.trim().toLowerCase(),p=g?g.meta:null,h=p?p.extraWorldbooks.filter(j=>j.enabled&&j.name):[],b=p?p.traits.filter(j=>j.enabled&&String(j.content||"").trim()):[],v=e.classList.contains("stm-embedded-wardrobe"),w=v?n.inlineOptions:null,y=w?.detail;if(y){const{avatarId:j,name:Q,title:F,avatarUrl:U}=i??{};y.select(i?{avatarId:j,name:Q,title:F,avatarUrl:U}:null)}const $=`
    <div class="st-pw-wardrobe-dialog" role="dialog" aria-modal="true">
      <div class="st-pw-modal-header">
        <div class="st-pw-header-left">
          ${v?"":'<span class="st-pw-modal-title">人设管理</span>'}
          <span class="st-pw-header-meta">当前生效：<strong>${C(g?g.name:"无")}</strong></span>
          ${g?.lorebook?`
                <span class="st-pw-header-divider">·</span>
                <span class="st-pw-header-meta">世界书：<strong>${C(g.lorebook)}</strong></span>
                <button type="button" class="menu_button st-pw-mini-btn st-pw-act-popup-book" data-book="${_(g.lorebook)}">条目</button>
                <button type="button" class="menu_button st-pw-mini-btn st-pw-act-jump-book" data-book="${_(g.lorebook)}">跳转</button>
              `:""}
          ${h.length||b.length?`<span class="st-pw-header-divider">·</span><span class="st-pw-header-meta">附加书 ${h.length} · 随身设定 ${b.length}</span>`:""}
        </div>
        <div class="st-pw-modal-header-actions">
          <button type="button" class="menu_button st-pw-mini-btn st-pw-preview-active-prompt-btn">生效预览</button>
          <button type="button" class="menu_button st-pw-mini-btn st-pw-refresh-host-btn" title="同步列表"><i class="fa-solid fa-rotate"></i></button>
          <button type="button" class="menu_button st-pw-mini-btn st-pw-close-wardrobe-btn" title="关闭"><i class="fa-solid fa-xmark"></i> 关闭</button>
        </div>
      </div>

      <div class="st-pw-workbench"${n.desktopSidebarWidth?` style="--st-pw-sidebar-w:${n.desktopSidebarWidth}px"`:""}>
        <aside class="st-pw-sidebar">
          ${Ca({mode:"modal",searchId:"st_pw_search_input",charSelectId:"st_pw_create_char_group_select",hostChars:o,currentCharName:l,settings:a,sameNameBuckets:f})}

          ${Aa(r,c,u,m)}
          ${ka(a,o,l,s)}

          <!-- 分组树列表：同一角色下绑的多个 User 自动归在一组，自定义组也自动归在一组 -->
          <div class="st-pw-persona-list is-view-${_(a.viewMode||"standard")}">
            ${Pa(r,i?.avatarId,c,u,m,d)}
          </div>
        </aside>

        <div class="st-pw-column-resize" role="separator" aria-label="调整人设列表宽度" aria-orientation="vertical" tabindex="0"></div>
        <main class="st-pw-detail-pane">
          ${i?y?"<div data-st-pw-inline-detail></div>":_s(i,s,o,l,a,!!w?.openAvatarRotation):'<div class="st-pw-empty-state">未选择 User</div>'}
        </main>
      </div>
    </div>
  `;if(e.childElementCount>0&&$===n.lastModalRenderedHtml)return;const k=e.querySelector(".st-pw-persona-list"),L=e.querySelector(".st-pw-detail-pane"),T=k?k.scrollTop:n.savedModalListScrollTop,E=L?L.scrollTop:n.savedModalDetailScrollTop;n.lastModalRenderedHtml=$,e.innerHTML=$,y&&e.querySelector("[data-st-pw-inline-detail]")?.append(y.element),Rt(e),Ve(e,i,r),$s(e),i&&w?.openAvatarRotation&&e.querySelector(".st-pw-avatar-rotation-btn")?.addEventListener("click",()=>w.openAvatarRotation(i.avatarId));const P=e.querySelector(".st-pw-persona-list"),M=e.querySelector(".st-pw-detail-pane");P&&(P.scrollTop=T,P.addEventListener("scroll",()=>{n.savedModalListScrollTop=P.scrollTop},{passive:!0})),M&&(M.scrollTop=E,M.addEventListener("scroll",()=>{n.savedModalDetailScrollTop=M.scrollTop},{passive:!0}))}function Ea(t,e,a){return`
    <div class="st-pw-batch-box">
      <div class="st-pw-batch-head">
        <span>勾选要归入「<strong>${C(e)}</strong>」的 User：</span>
        <button type="button" class="st-pw-link-btn st-pw-close-batch">完成</button>
      </div>
      <div class="st-pw-batch-list">
        ${a.map(r=>{const s=t==="character"?r.meta.boundCharacters.some(o=>o.toLowerCase()===e.toLowerCase()):xe(r.meta,e);return`
              <label class="st-pw-batch-item">
                <input type="checkbox" class="st-pw-batch-check" data-target-type="${_(t)}" data-target-name="${_(e)}" data-avatar-id="${_(r.avatarId)}" ${s?"checked":""} />
                <span>${C(r.name)}</span>
              </label>
            `}).join("")}
      </div>
    </div>
  `}function La(t,e){const a=rt(t?.meta),r=(e.groups||[]).filter(s=>!a.includes(s));return`
    <div class="st-pw-char-chips-row st-pw-group-chips-row">
      ${a.length===0?'<span class="st-pw-muted" style="font-size:0.82rem;">未加入自定义分组</span>':a.map(s=>`
                  <span class="st-pw-char-chip st-pw-group-chip">
                    <span class="st-pw-group-chip-jump" data-group="${_(s)}" title="点击在左侧筛选该分组下的所有 User"><i class="fa-solid fa-folder" style="opacity:0.75;margin-right:3px;"></i>${C(s)}</span>
                    <button type="button" class="st-pw-chip-remove st-pw-group-chip-remove" data-group="${_(s)}" title="从分组「${_(s)}」移出">×</button>
                  </span>
                `).join("")}
      <select id="st_pw_detail_group" class="text_pole st-pw-char-add-select" title="将此 User 加入自定义分组（支持同时属于多个分组）">
        <option value="">+ 加入自定义分组…</option>
        ${r.map(s=>`<option value="add:${_(s)}">加入分组：${C(s)}</option>`).join("")}
        <option value="__new__">+ 新建自定义分组…</option>
        ${a.length>=2?`<option value="__clear_all__">— 清空所属分组 (${a.length}) —</option>`:""}
      </select>
    </div>
  `}function xt({mode:t="create_group",targetName:e="",presetParent:a="",preselectedIds:r=[],draftParent:s=void 0,draftCustomParent:o="",draftGroupName:l=void 0,onSaved:c=null}={}){const u=V(),m=lt(tt(),u.sortBy||"default"),f=String(e||"").trim(),g=String(a||"").split("/")[0].trim(),i=t==="create_group",d=t==="edit_group",p=t==="edit_group_meta",h=t==="edit_character",b=i||d||p,v=at(f),w=Xa(u).filter(S=>i?!0:v.isSubgroup||S!==f);g&&!w.includes(g)&&w.unshift(g),v.isSubgroup&&v.parent&&!w.includes(v.parent)&&w.unshift(v.parent);const y=s!==void 0?String(s):i?g:v.isSubgroup?v.parent:"",$=String(o||""),k=l!==void 0?String(l):i?"":v.isSubgroup?v.child:v.fullName,L=ye(m),T=new Set(r.filter(Boolean));if((d||p)&&f){const S=(v.isSubgroup?v.child:v.fullName).toLowerCase();for(const x of m)(xe(x.meta,f)||u.autoGroupSameName&&He(x.name).toLowerCase()===S)&&T.add(x.avatarId)}else if(h&&f){const S=f.toLowerCase();for(const x of m)x.meta.boundCharacters.some(Y=>Y.toLowerCase()===S)&&T.add(x.avatarId)}const E=new Set(T);let P="",M="all",j="",Q=[],F=document.querySelector("#st_pw_group_member_modal");F||(F=document.createElement("div"),F.id="st_pw_group_member_modal",F.className="st-pw-modal-backdrop st-pw-group-picker-backdrop",document.body.appendChild(F)),Ft(F),F.classList.remove("st-pw-hidden");const U=i?"新建分组并选择成员":p?`编辑分组「${f}」`:h?`管理角色「${f}」绑定的 User`:`编辑分组「${f}」与成员`,K=m.filter(S=>rt(S.meta).length===0).length,nt=m.filter(S=>S.meta.favorite).length,st=y==="__custom_parent__",I=!i&&v.isSubgroup?`上级大类：无（移出「${C(v.parent)}」，恢复为一级分组）`:"上级大类：无（作为一级独立分组）";F.innerHTML=`
    <div class="st-pw-group-picker-dialog ${p?"st-pw-gp-meta-only-dialog":""}" role="dialog" aria-modal="true" aria-label="${_(U)}">
      <div class="st-pw-modal-header">
        <div class="st-pw-header-left">
          <span class="st-pw-modal-title">${C(U)}</span>
        </div>
        <div class="st-pw-modal-header-actions">
          <button type="button" class="menu_button st-pw-mini-btn st-pw-gp-close-btn" title="关闭"><i class="fa-solid fa-xmark"></i> 关闭</button>
        </div>
      </div>

      <div class="st-pw-gp-controls">
        ${b?`
              <div class="st-pw-gp-name-wrap">
                <div class="st-pw-gp-field-head">
                  <span class="st-pw-gp-field-label">所属上级大类</span>
                  <button type="button" class="st-pw-link-btn st-pw-gp-quick-new-parent" title="创建一个新的上级大类文件夹并将当前分组放进去">+ 新建大类</button>
                </div>
                <div class="st-pw-gp-parent-row">
                  <select id="st_pw_gp_parent_select" class="text_pole st-pw-gp-parent-select" title="选择已有上级大类、新建上级大类，或设为一级独立分组">
                    <option value="" ${y?"":"selected"}>${I}</option>
                    ${w.map(S=>`<option value="${_(S)}" ${y===S?"selected":""}>📁 归入大类：${C(S)}</option>`).join("")}
                    <option value="__custom_parent__" ${st?"selected":""}>+ 新建上级大类…</option>
                  </select>
                  <input type="text" id="st_pw_gp_custom_parent" class="text_pole st-pw-gp-custom-parent ${st?"":"st-pw-hidden"}" placeholder="输入新大类名称（如：古风）…" value="${_($)}" autocomplete="off" />
                </div>
                <div class="st-pw-gp-field-head">
                  <span class="st-pw-gp-field-label">分组名称</span>
                  <span class="st-pw-gp-path-preview"></span>
                </div>
                <input type="text" id="st_pw_gp_group_name" class="text_pole st-pw-gp-name-input" placeholder="${y&&!st?`在「${_(y)}」下输入子分组名称…`:"输入组名（也可直接写 大类/子组，如：古风/仙侠）…"}" value="${_(k)}" autocomplete="off" />
                <div class="st-pw-gp-name-err st-pw-hidden">请先填写分组名称</div>
                ${!p&&L.length>0?`
                      <div class="st-pw-gp-samename-bar">
                        <div class="st-pw-gp-samename-head">
                          <span><i class="fa-solid fa-user-group"></i> 发现同名 User（点名字一键填组名并勾选全部同名成员）：</span>
                          <button type="button" class="st-pw-link-btn st-pw-gp-auto-all-samename" title="将所有 ≥2 个同名的 User 直接按名字各自创建并保存为分组">一键全部按同名建组 (${L.length}组)</button>
                        </div>
                        <div class="st-pw-gp-samename-chips">
                          ${L.map(S=>`
                                <button type="button" class="st-pw-filter-pill st-pw-gp-samename-chip" data-samename="${_(S.name)}" title="填入组名「${_(S.name)}」并自动勾选这 ${S.members.length} 个同名 User">
                                  ${C(S.name)} (${S.members.length})
                                </button>
                              `).join("")}
                        </div>
                      </div>
                    `:""}
              </div>
            `:""}

        ${p?"":`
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
                  <button type="button" class="st-pw-filter-pill" data-gp-tab="checked">已选 (<span class="st-pw-gp-tab-checked-num">${E.size}</span>)</button>
                  <button type="button" class="st-pw-filter-pill" data-gp-tab="ungrouped">未分组 (${K})</button>
                  ${nt>0?`<button type="button" class="st-pw-filter-pill" data-gp-tab="fav">收藏 (${nt})</button>`:""}
                </div>
                <div class="st-pw-gp-batch-btns">
                  <button type="button" class="menu_button st-pw-mini-btn st-pw-gp-select-visible">全选当前</button>
                  <button type="button" class="menu_button st-pw-mini-btn st-pw-gp-clear-visible">取消当前</button>
                </div>
              </div>

              <div class="st-pw-gp-subhint">
                ${h?"默认多选：点击整行即可勾选/取消绑定到此角色（支持 Shift 连选）":"默认多选：点击整行即可勾选，同一个 User 可同时放进多个分组（不会从原分组移出）"}
              </div>
            `}
      </div>

      ${p?"":'<div class="st-pw-gp-list"></div>'}

      <div class="st-pw-gp-footer">
        ${p?`
              <button type="button" class="st-pw-link-btn st-pw-gp-switch-members" title="展开成员列表，顺便批量勾选或移出组内 User">
                <i class="fa-solid fa-user-plus"></i> 顺便增减组内 User (${E.size})
              </button>
            `:`<span class="st-pw-gp-selected-summary">当前已勾选 <strong class="st-pw-gp-count-num">${E.size}</strong> 个 User</span>`}
        <div class="st-pw-gp-footer-btns">
          <button type="button" class="menu_button st-pw-gp-cancel-btn">取消</button>
          <button type="button" class="menu_button st-pw-primary-btn st-pw-gp-confirm-btn"></button>
        </div>
      </div>
    </div>
  `;const R=F.querySelector(".st-pw-gp-list"),J=F.querySelector("#st_pw_gp_parent_select"),B=F.querySelector("#st_pw_gp_custom_parent"),_t=F.querySelector(".st-pw-gp-quick-new-parent"),gt=F.querySelector(".st-pw-gp-path-preview"),Z=F.querySelector("#st_pw_gp_group_name"),A=F.querySelector(".st-pw-gp-name-err"),D=F.querySelector("#st_pw_gp_search"),z=F.querySelector(".st-pw-gp-search-clear"),W=F.querySelector(".st-pw-gp-confirm-btn");function et(){if(!gt)return;let S="";J&&(J.value==="__custom_parent__"?S=String(B?.value||"").replaceAll("/","·").trim():S=String(J.value||"").trim());const x=String(Z?.value||"").trim();if(J?.value==="__custom_parent__"&&!S){gt.textContent=`待输入新大类名称 ▸ 📂 ${x.replaceAll("/","·")||"子分组"}`;return}if(S){gt.textContent=`保存后：📁 ${S} / 📂 ${x.replaceAll("/","·")||"子分组"}`;return}if(x.includes("/")){const Y=at(x);if(Y.isSubgroup){gt.textContent=`保存后：📁 ${Y.parent} / 📂 ${Y.child}`;return}}gt.textContent=`保存后：📁 ${x||"未命名"}（一级分组）`}J?.addEventListener("change",()=>{const S=J.value==="__custom_parent__";B?.classList.toggle("st-pw-hidden",!S),B?.classList.remove("st-pw-input-invalid"),A?.classList.add("st-pw-hidden"),et(),S?B?.focus():Z&&(Z.placeholder=J.value?`在「${J.value}」下输入子分组名称…`:"输入组名（也可直接写 大类/子组，如：古风/仙侠）…",Z.focus())}),_t?.addEventListener("click",()=>{J&&(J.value="__custom_parent__",B?.classList.remove("st-pw-hidden"),B?.classList.remove("st-pw-input-invalid"),et(),B?.focus())}),B?.addEventListener("input",()=>{B.classList.remove("st-pw-input-invalid"),A?.classList.add("st-pw-hidden"),et()}),B?.addEventListener("keydown",S=>{S.key==="Enter"&&(S.preventDefault(),Z&&!Z.value.trim()?Z.focus():W?.click())}),F.querySelectorAll(".st-pw-gp-samename-chip[data-samename]").forEach(S=>{S.addEventListener("click",()=>{const x=S.getAttribute("data-samename")||"";if(!x)return;const Y=L.find(bt=>bt.keyLower===x.toLowerCase());if(Z&&(Z.value=x,Z.classList.remove("st-pw-input-invalid"),A?.classList.add("st-pw-hidden"),et()),Y){E.clear();for(const bt of Y.members)E.add(bt.avatarId);pt()}})}),F.querySelector(".st-pw-gp-auto-all-samename")?.addEventListener("click",()=>{u.autoGroupSameName=!0;const{groupCount:S,memberCount:x}=is(m),Y=document.querySelector("#st_pw_auto_group_samename");Y&&(Y.checked=!0),qt(),O(),S>0&&globalThis.toastr?.success?.(`已按同名自动创建/归并 ${S} 个分组（共整理 ${x} 个同名 User）`)}),F.querySelector(".st-pw-gp-switch-members")?.addEventListener("click",()=>{xt({mode:"edit_group",targetName:f,draftParent:J?J.value:"",draftCustomParent:B?B.value:"",draftGroupName:Z?Z.value:k,onSaved:c})});function ct(){if(J?.value==="__custom_parent__"&&!String(B?.value||"").replaceAll("/","·").trim())return A&&(A.textContent="请先输入新上级大类名称（若不需要大类，可将下拉框切回「无」）",A.classList.remove("st-pw-hidden")),B?.classList.add("st-pw-input-invalid"),B?.focus(),globalThis.toastr?.warning?.("请先输入新上级大类名称"),null;const S=String(Z?.value||"").trim();if(!S)return A&&(A.textContent="请先填写分组名称",A.classList.remove("st-pw-hidden")),Z?.classList.add("st-pw-input-invalid"),Z?.focus(),globalThis.toastr?.warning?.("请先输入分组名称"),null;let x="";J&&(J.value==="__custom_parent__"?x=String(B?.value||"").replaceAll("/","·").trim():x=String(J.value||"").trim());const Y=x?`${x}/${S.replaceAll("/","·").trim()}`:S;return Et(Y)||null}function it(){const S=P.trim().toLowerCase();return m.filter(x=>M==="checked"&&!E.has(x.avatarId)||M==="ungrouped"&&rt(x.meta).length>0||M==="fav"&&!x.meta.favorite?!1:mt(x,S))}function wt(){const S=E.size;F.querySelectorAll(".st-pw-gp-count-num, .st-pw-gp-tab-checked-num").forEach(x=>{x.textContent=String(S)}),F.querySelectorAll("[data-gp-tab]").forEach(x=>{x.classList.toggle("active",x.getAttribute("data-gp-tab")===M)}),W&&(i?W.innerHTML=S>0?`<i class="fa-solid fa-check"></i> 创建并加入 (${S})`:'<i class="fa-solid fa-folder-plus"></i> 创建空分组':p?W.innerHTML='<i class="fa-solid fa-check"></i> 保存修改':d?W.innerHTML=`<i class="fa-solid fa-check"></i> 保存修改 (${S})`:W.innerHTML=`<i class="fa-solid fa-check"></i> 保存成员 (${S})`)}function pt(){if(wt(),!R)return;const S=it();if(Q=S.map(x=>x.avatarId),S.length===0){R.innerHTML=`<div class="st-pw-empty-state">${P.trim()?"没有匹配当前搜索词的 User，试试换个关键词":M==="checked"?"暂未勾选任何 User，切回「全部」点击任意行即可多选":"当前筛选下暂无 User"}</div>`;return}R.innerHTML=S.map(x=>{const Y=E.has(x.avatarId),bt=jt(x.avatarId),ht=rt(x.meta),$t=d&&f?ht.filter(be=>be!==f):ht,Mt=$t.slice(0,2),Nt=$t.length-Mt.length,Xt=Mt.map(be=>`<span class="st-pw-tiny-tag">${d?`也在:${C(be)}`:C(be)}</span>`).join("")+(Nt>0?`<span class="st-pw-tiny-tag" title="${_($t.join(" / "))}">+${Nt}组</span>`:""),Bt=x.meta.boundCharacters?.length||0,me=[];return me.push(x.lorebook?`<span class="st-pw-item-book">${C(x.lorebook)}</span>`:'<span class="st-pw-muted">未绑书</span>'),Bt>0&&me.push(`<span>· 绑${Bt}卡${Bt===1?`(${C(x.meta.boundCharacters[0])})`:""}</span>`),x.meta.tags?.length&&me.push(`<span class="st-pw-muted">· #${C(x.meta.tags.slice(0,2).join(" #"))}</span>`),`
          <div class="st-pw-gp-item ${Y?"is-checked":""}" data-avatar-id="${_(x.avatarId)}">
            <input type="checkbox" class="st-pw-gp-check" data-avatar-id="${_(x.avatarId)}" ${Y?"checked":""} aria-label="勾选 ${_(x.name)}" />
            <img class="st-pw-item-avatar st-pw-gp-avatar b-loaded loaded" src="${_(x.avatarUrl)}" data-real-src="${_(x.avatarUrl)}" data-no-lazy="1" data-loaded="true" data-avatar-id="${_(x.avatarId)}" data-fallback-src="${_(bt)}" decoding="async" alt="" />
            <div class="st-pw-item-main">
              <div class="st-pw-item-title-line">
                <span class="st-pw-item-name">${C(x.name)}</span>
                ${x.isActive?'<span class="st-pw-tiny-tag">当前</span>':""}
                ${Xt}
              </div>
              <div class="st-pw-item-sub-line">
                ${me.join(" ")}
              </div>
            </div>
          </div>
        `}).join(""),Rt(R)}function Yt(S,x,Y=!1){if(!S||!R)return;const bt=typeof x=="boolean"?x:!E.has(S);if(Y&&j&&j!==S){const ht=Q.indexOf(j),$t=Q.indexOf(S);if(ht!==-1&&$t!==-1){const[Mt,Nt]=ht<$t?[ht,$t]:[$t,ht];for(let Xt=Mt;Xt<=Nt;Xt++){const Bt=Q[Xt];bt?E.add(Bt):E.delete(Bt)}}else bt?E.add(S):E.delete(S)}else bt?E.add(S):E.delete(S);if(j=S,M==="checked"&&!bt){const ht=R.scrollTop;pt(),R.scrollTop=ht;return}R.querySelectorAll(".st-pw-gp-item").forEach(ht=>{const $t=ht.getAttribute("data-avatar-id"),Mt=E.has($t);ht.classList.toggle("is-checked",Mt);const Nt=ht.querySelector(".st-pw-gp-check");Nt&&Nt.checked!==Mt&&(Nt.checked=Mt)}),wt()}const qt=()=>{F.classList.add("st-pw-hidden")};F.querySelector(".st-pw-gp-close-btn")?.addEventListener("click",qt),F.querySelector(".st-pw-gp-cancel-btn")?.addEventListener("click",qt),Z?.addEventListener("input",()=>{A?.classList.add("st-pw-hidden"),Z.classList.remove("st-pw-input-invalid"),et()}),Z?.addEventListener("keydown",S=>{S.key==="Enter"&&(S.preventDefault(),i&&E.size===0&&D?D.focus():W?.click())});let Ae=!1;D?.addEventListener("compositionstart",()=>{Ae=!0}),D?.addEventListener("compositionend",S=>{Ae=!1,P=S.target.value||"",z?.classList.toggle("st-pw-hidden",!P),R&&(R.scrollTop=0),pt()}),D?.addEventListener("input",S=>{P=S.target.value||"",z?.classList.toggle("st-pw-hidden",!P),!Ae&&(R&&(R.scrollTop=0),pt())}),z?.addEventListener("click",()=>{P="",D&&(D.value="",D.focus()),z.classList.add("st-pw-hidden"),R&&(R.scrollTop=0),pt()}),F.querySelectorAll("[data-gp-tab]").forEach(S=>{S.addEventListener("click",()=>{const x=S.getAttribute("data-gp-tab")||"all";M!==x&&(M=x,R&&(R.scrollTop=0),pt())})}),F.querySelector(".st-pw-gp-select-visible")?.addEventListener("click",()=>{if(R){for(const S of Q)E.add(S);R.querySelectorAll(".st-pw-gp-item").forEach(S=>{S.classList.add("is-checked");const x=S.querySelector(".st-pw-gp-check");x&&(x.checked=!0)}),wt()}}),F.querySelector(".st-pw-gp-clear-visible")?.addEventListener("click",()=>{if(R){for(const S of Q)E.delete(S);if(M==="checked"){pt();return}R.querySelectorAll(".st-pw-gp-item").forEach(S=>{S.classList.remove("is-checked");const x=S.querySelector(".st-pw-gp-check");x&&(x.checked=!1)}),wt()}}),R?.addEventListener("click",S=>{const x=S.target.closest(".st-pw-gp-item");if(!x)return;const Y=x.getAttribute("data-avatar-id");Y&&(S.target.classList.contains("st-pw-gp-check")?Yt(Y,S.target.checked,!!S.shiftKey):(S.preventDefault(),Yt(Y,!E.has(Y),!!S.shiftKey)))}),W?.addEventListener("click",async()=>{if(i){const S=ct();if(!S)return;u.groups.includes(S)||u.groups.push(S);for(const Y of E)zt(ot(Y),S);const x=at(S);if(Array.isArray(u.excludedAutoSameNames)){const Y=new Set([S.toLowerCase(),(x.child||x.fullName).toLowerCase()]);u.excludedAutoSameNames=u.excludedAutoSameNames.filter(bt=>!Y.has(String(bt||"").trim().toLowerCase()))}n.batchAssignTarget=null,x.isSubgroup&&n.collapsedSections.delete(`gparent:${x.parent}`),n.collapsedSections.delete(`group:${S}`),yt(),N(),q(),qt(),O(),c?.(S,[...E]),globalThis.toastr?.success?.(E.size>0?`已创建分组「${S}」并加入 ${E.size} 个 User`:`已创建分组「${S}」`);return}if(p&&f){const S=ct();if(!S)return;if(S===f){qt();return}Te(new Map([[f,S]]));const x=at(S);n.batchAssignTarget=null,yt(),N(),q(),qt(),O(),c?.(S,[...E]),globalThis.toastr?.success?.(!v.isSubgroup&&x.isSubgroup?`已将「${f}」归入大类「${x.parent}」`:v.isSubgroup&&!x.isSubgroup?`已将「${S}」移出大类，恢复为一级分组`:`已更新分组为「${S}」`);return}if(d&&f){const S=ct();if(!S)return;S!==f?Te(new Map([[f,S]])):u.groups.includes(S)||u.groups.push(S);for(const Y of m){const bt=ot(Y.avatarId),ht=T.has(Y.avatarId);E.has(Y.avatarId)?zt(bt,S):(S===f||ht)&&ee(bt,S)}const x=at(S);n.batchAssignTarget=null,x.isSubgroup&&n.collapsedSections.delete(`gparent:${x.parent}`),n.collapsedSections.delete(`group:${S}`),yt(),N(),q(),qt(),O(),c?.(S,[...E]),globalThis.toastr?.success?.(`已保存分组「${S}」（共 ${E.size} 人）`);return}if(h&&f){W.disabled=!0;for(const S of m){const x=T.has(S.avatarId),Y=E.has(S.avatarId);!x&&Y?await It(S.avatarId,f,{skipRefresh:!0}):x&&!Y&&await Vt(S.avatarId,f,{skipRefresh:!0})}n.batchAssignTarget=null,n.collapsedSections.delete(`char:${f}`),yt(),N(),q(),qt(),O(),c?.(f,[...E]),globalThis.toastr?.success?.(`已更新角色「${f}」绑定的 User（共 ${E.size} 人）`)}}),et(),pt(),requestAnimationFrame(()=>{st&&B?B.focus({preventScroll:!0}):(i||p)&&Z?Z.focus({preventScroll:!0}):D&&D.focus({preventScroll:!0})})}function ys(t){const e=String(t||"").trim();if(!e)return;const a=tt(),{customGroups:r}=ie(a),s=new Map;for(const b of r){const v=at(b.name);v.isSubgroup&&s.set(v.parent,(s.get(v.parent)||0)+1)}const o=r.filter(b=>{const v=at(b.name);return v.isSubgroup&&v.parent===e}),l=r.filter(b=>!at(b.name).isSubgroup&&b.name!==e&&!(s.get(b.name)>0)),c=[...o.map(b=>({fullName:b.name,displayName:at(b.name).child,memberCount:b.members.length,wasChild:!0})),...l.map(b=>({fullName:b.name,displayName:b.name,memberCount:b.members.length,wasChild:!1}))],u=new Set(o.map(b=>b.name));let m=document.querySelector("#st_pw_group_member_modal");m||(m=document.createElement("div"),m.id="st_pw_group_member_modal",m.className="st-pw-modal-backdrop st-pw-group-picker-backdrop",document.body.appendChild(m)),Ft(m),m.classList.remove("st-pw-hidden");const f=`编辑大类文件夹「${e}」`;m.innerHTML=`
    <div class="st-pw-group-picker-dialog" role="dialog" aria-modal="true" aria-label="${_(f)}">
      <div class="st-pw-modal-header">
        <div class="st-pw-header-left">
          <span class="st-pw-modal-title">${C(f)}</span>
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
        ${c.length===0?'<div class="st-pw-empty-state">暂无可调整的子分组或独立分组</div>':c.map(b=>{const v=u.has(b.fullName);return`
                    <div class="st-pw-gp-item ${v?"is-checked":""}" data-folder-name="${_(b.fullName)}">
                      <input type="checkbox" class="st-pw-gp-check" data-folder-name="${_(b.fullName)}" ${v?"checked":""} />
                      <div class="st-pw-item-main">
                        <div class="st-pw-item-title-line">
                          <i class="fa-${b.wasChild?"solid fa-folder-tree":"regular fa-folder"}" style="opacity:0.8;"></i>
                          <span class="st-pw-item-name">${C(b.displayName)}</span>
                          <span class="st-pw-tiny-tag">${b.memberCount} 人</span>
                          <span class="st-pw-tiny-tag">${b.wasChild?"当前子组":"独立分组"}</span>
                        </div>
                      </div>
                    </div>
                  `}).join("")}
      </div>

      <div class="st-pw-gp-footer">
        <span class="st-pw-gp-selected-summary">归入此大类：<strong class="st-pw-gp-count-num">${u.size}</strong> 个子分组</span>
        <div class="st-pw-gp-footer-btns">
          <button type="button" class="menu_button st-pw-gp-cancel-btn">取消</button>
          <button type="button" class="menu_button st-pw-primary-btn st-pw-gp-confirm-btn"><i class="fa-solid fa-check"></i> 保存修改</button>
        </div>
      </div>
    </div>
  `;const g=()=>m.classList.add("st-pw-hidden");m.querySelector(".st-pw-gp-close-btn")?.addEventListener("click",g),m.querySelector(".st-pw-gp-cancel-btn")?.addEventListener("click",g);const i=m.querySelector("#st_pw_parent_edit_name"),d=m.querySelector(".st-pw-gp-name-err"),p=m.querySelector(".st-pw-gp-list"),h=m.querySelector(".st-pw-gp-count-num");i?.addEventListener("input",()=>{i.classList.remove("st-pw-input-invalid"),d?.classList.add("st-pw-hidden")}),p?.addEventListener("click",b=>{const v=b.target.closest(".st-pw-gp-item");if(!v)return;const w=v.getAttribute("data-folder-name");if(!w)return;const y=b.target.classList.contains("st-pw-gp-check")?b.target.checked:!u.has(w);b.target.classList.contains("st-pw-gp-check")||b.preventDefault(),y?u.add(w):u.delete(w),v.classList.toggle("is-checked",y);const $=v.querySelector(".st-pw-gp-check");$&&($.checked=y),h&&(h.textContent=String(u.size))}),m.querySelector(".st-pw-gp-confirm-btn")?.addEventListener("click",()=>{const b=String(i?.value||"").replaceAll("/","·").trim();if(!b){d?.classList.remove("st-pw-hidden"),i?.classList.add("st-pw-input-invalid"),i?.focus(),globalThis.toastr?.warning?.("请填写大类名称");return}const v=new Map;if(b!==e){const w=V();((w.groups||[]).includes(e)||Object.values(w.profiles||{}).some(y=>rt(y).includes(e)))&&v.set(e,b)}for(const w of c){const y=u.has(w.fullName);if(w.wasChild){const $=y?`${b}/${w.displayName}`:w.displayName;$!==w.fullName&&v.set(w.fullName,$)}else y&&v.set(w.fullName,`${b}/${w.displayName}`)}v.size>0&&Te(v),n.activeFilter===`gparent:${e}`&&(n.activeFilter=u.size>0?`gparent:${b}`:"all"),n.collapsedSections.delete(`gparent:${b}`),yt(),N(),q(),g(),O(),globalThis.toastr?.success?.(`已保存大类「${b}」（共 ${u.size} 个子分组）`)}),requestAnimationFrame(()=>{i?.focus({preventScroll:!0})})}function Pt(t,e,a=""){const r=kt(t);return`
    <button type="button" class="st-pw-right-block-toggle" data-block-id="${_(t)}" title="点击折叠或展开此栏（自动记住折叠状态）">
      <i class="fa-solid fa-chevron-${r?"right":"down"} st-pw-folder-arrow"></i>
      <span class="st-pw-block-title">${C(e)}</span>
      ${r&&a?`<span class="st-pw-block-summary-pill">${C(a)}</span>`:""}
    </button>
  `}function Ia(t,e,a=""){const r=Array.isArray(t?.meta?.boundCharacters)?t.meta.boundCharacters:[],s=String(a||"").toLowerCase(),o=[...r].sort((f,g)=>{const i=s&&f.toLowerCase()===s,d=s&&g.toLowerCase()===s;return i!==d?i?-1:1:0}),l=o.length,c=n.expandedBoundCharsForAvatar.has(t.avatarId),u=l>Le&&!c,m=u?o.slice(0,Le):o;return`
    <div class="st-pw-char-chips-row">
      ${l===0?'<span class="st-pw-muted" style="font-size:0.82rem;">未绑定角色</span>':m.map(f=>`
                  <span class="st-pw-char-chip">
                    <span class="st-pw-char-chip-jump" data-char="${_(f)}" title="点击在左侧筛选该角色组下的所有 User">${C(f)}</span>
                    <button type="button" class="st-pw-chip-remove" data-char="${_(f)}" title="移出该角色组">×</button>
                  </span>
                `).join("")}
      ${l>Le?`
            <button type="button" class="menu_button st-pw-mini-btn st-pw-toggle-all-bound-chars" data-avatar-id="${_(t.avatarId)}">
              ${u?`展开全部 ${l} 个 ▾`:`收起 (${l}) ▴`}
            </button>
          `:""}
      ${l>=2?`
            <button type="button" class="menu_button st-pw-mini-btn st-pw-clear-persona-chars-btn" data-avatar-id="${_(t.avatarId)}" title="一键清空此 User 绑定的全部角色卡">
              清空绑定 (${l})
            </button>
          `:""}
      <select id="st_pw_bind_char_select" class="text_pole st-pw-char-add-select">
        <option value="">+ 选择角色卡加入该角色组…</option>
        ${e.map(f=>`<option value="${_(f.name)}">${C(f.name)}</option>`).join("")}
        <option value="__custom__">手动输入角色名…</option>
      </select>
    </div>
  `}function Ta(t){const e=Ut(t.avatarId),a=kt("right:stats"),r=`${e.charCount}角 · ${e.chatCount}档 · ${Pe(e.durationMs)}`;return`
    <div class="st-pw-block ${a?"is-block-collapsed":""}">
      <div class="st-pw-block-header">
        ${Pt("right:stats","使用足迹统计",r)}
        <div class="st-pw-inline-header-btns">

          ${!a&&e.byCharacter.length>0?`
                <button type="button" class="menu_button st-pw-mini-btn st-pw-toggle-stats-detail-btn">
                  ${n.showStatsDetail?"收起明细":"角色明细"}
                </button>
              `:""}
          ${!a&&(e.chatCount>0||e.durationMs>0)?`
                <button type="button" class="menu_button st-pw-mini-btn st-pw-reset-user-stats-btn" title="清空此 User 的使用统计记录">
                  重置
                </button>
              `:""}
        </div>
      </div>

      ${a?"":`
            <div class="st-pw-stats-metrics-row">
              <div class="st-pw-stat-cell">
                <span class="st-pw-stat-label">聊过角色卡</span>
                <strong class="st-pw-stat-val">${e.charCount} <small>个</small></strong>
              </div>
              <div class="st-pw-stat-cell">
                <span class="st-pw-stat-label">聊天档数</span>
                <strong class="st-pw-stat-val">${e.chatCount} <small>个档</small></strong>
              </div>
              <div class="st-pw-stat-cell">
                <span class="st-pw-stat-label">互动消息</span>
                <strong class="st-pw-stat-val">${e.totalMsgs} <small>条</small></strong>
              </div>
              <div class="st-pw-stat-cell">
                <span class="st-pw-stat-label">累计聊天时长</span>
                <strong class="st-pw-stat-val">${C(qe(e.durationMs))}</strong>
              </div>
            </div>

            ${n.showStatsDetail&&e.byCharacter.length>0?`
                  <div class="st-pw-compact-rows">
                    ${e.byCharacter.map(s=>`
                          <div class="st-pw-compact-row">
                            <span class="st-pw-row-main-text"><strong>${C(s.charName)}</strong></span>
                            <span class="st-pw-muted" style="font-size:0.8rem;">${s.chatCount} 个档 · ${s.userMsgs+s.aiMsgs} 条消息 · ${C(qe(s.durationMs))}</span>
                          </div>
                        `).join("")}
                  </div>
                `:""}
          `}
    </div>
  `}function xa(t){const e=t.meta,a=Array.isArray(e.presets)?e.presets:[],r=kt("right:presets");return`
    <div class="st-pw-block ${r?"is-block-collapsed":""}">
      <div class="st-pw-block-header">
        ${Pt("right:presets",`变体与状态快照 (${a.length})`,`${a.length} 套快照`)}
        <div class="st-pw-inline-header-btns">
          <button type="button" class="menu_button st-pw-mini-btn st-pw-save-preset-btn" title="将当前人设描述、主世界书及条目开关、附加书与随身设定保存为一套状态快照">
            + 存快照
          </button>
          <button type="button" class="menu_button st-pw-mini-btn st-pw-clone-variant-btn" title="完整克隆此 User（连带头像、描述、世界书、随身设定、所属角色组/自定义组及快照）">
            <i class="fa-solid fa-copy"></i> 克隆变体
          </button>
        </div>
      </div>
      ${r?"":a.length===0?'<div class="st-pw-muted-hint">可保存多套「人设描述 + 主世界书条目开关 + 附加书 + 随身设定」状态快照（如日常态/战斗态/IF线）。</div>':`
              <div class="st-pw-compact-rows">
                ${a.map(s=>{const o=e.activePresetId===s.id,l=Array.isArray(s.extraWorldbooks)?s.extraWorldbooks.filter(f=>f.enabled).length:0,c=Array.isArray(s.traits)?s.traits.filter(f=>f.enabled).length:0,u=s.primaryEntryStates&&typeof s.primaryEntryStates=="object"?Object.values(s.primaryEntryStates).filter(f=>f&&!f.disable).length:null,m=[s.lorebook?`${s.lorebook}${u!==null?`(${u}条开)`:""}`:"无主书"];return l&&m.push(`+${l}书`),c&&m.push(`${c}设定`),m.push(`${String(s.description||"").length}字`),`
                      <div class="st-pw-compact-row ${o?"is-active-preset":""}" data-preset-id="${_(s.id)}">
                        <span class="st-pw-mode-tag ${o?"is-constant":"is-keyword"} st-pw-apply-preset-btn" data-preset-id="${_(s.id)}" title="点击切换到此状态快照">
                          <span class="st-pw-dot"></span>${o?"当前快照":"快照"}
                        </span>
                        <span class="st-pw-row-main-text st-pw-apply-preset-btn" data-preset-id="${_(s.id)}" title="点击切换到此状态快照">
                          <strong>${C(s.name)}</strong>
                          <small class="st-pw-muted"> · ${C(m.join(" · "))}</small>
                        </span>
                        <button type="button" class="menu_button st-pw-mini-btn st-pw-apply-preset-btn" data-preset-id="${_(s.id)}" title="一键恢复此快照的描述、世界书条目开关与随身设定">
                          切换
                        </button>
                        <button type="button" class="menu_button st-pw-mini-btn st-pw-overwrite-preset-btn" data-preset-id="${_(s.id)}" title="用当前最新状态覆盖更新此快照">
                          更新
                        </button>
                        <button type="button" class="menu_button st-pw-mini-btn st-pw-preset-to-variant-btn" data-preset-id="${_(s.id)}" title="将此快照直接派生为一个新的独立 User 人设">
                          派生User
                        </button>
                        <button type="button" class="st-pw-icon-btn st-pw-delete-preset-btn" data-preset-id="${_(s.id)}" title="删除此快照">
                          <i class="fa-solid fa-xmark"></i>
                        </button>
                      </div>
                    `}).join("")}
              </div>
            `}
    </div>
  `}function _s(t,e,a,r,s,o=!1){const l=t.meta,c=['<option value="">— 未绑定 —</option>',...e.map(b=>`<option value="${_(b)}" ${t.lorebook===b?"selected":""}>${C(b)}</option>`)].join(""),u=r&&l.boundCharacters.some(b=>b.toLowerCase()===r.toLowerCase()),m=a.filter(b=>!l.boundCharacters.some(v=>v.toLowerCase()===b.name.toLowerCase())),f=kt("right:binding"),g=kt("right:worldbooks"),i=kt("right:traits"),d=kt("right:desc"),p=l.extraWorldbooks.filter(b=>b.enabled).length,h=l.traits.filter(b=>b.enabled).length;return`
    <div class="st-pw-detail-top">
      <div class="st-pw-detail-user-row">
        <img class="st-pw-detail-avatar b-loaded loaded" src="${_(t.avatarUrl)}" data-real-src="${_(t.avatarUrl)}" data-no-lazy="1" data-loaded="true" data-avatar-id="${_(t.avatarId)}" data-fallback-src="${_(jt(t.avatarId))}" decoding="async" alt="" />
        <div class="st-pw-detail-user-info">
          <div class="st-pw-detail-name-line">
            <strong>${C(t.name)}</strong>
            <span class="st-pw-mono-id">${C(t.avatarId)}</span>
            <button type="button" class="menu_button st-pw-mini-btn st-pw-change-avatar-btn" data-avatar-id="${_(t.avatarId)}" title="直接上传更换该 User 的头像">
              <i class="fa-solid fa-image"></i> 换头像
            </button>
            ${o?`<button type="button" class="menu_button st-pw-mini-btn st-pw-avatar-rotation-btn">
              <i class="fa-solid fa-images" aria-hidden="true"></i> 头像轮换
            </button>`:""}
            <button type="button" class="menu_button st-pw-mini-btn st-pw-export-persona-btn" data-avatar-id="${_(t.avatarId)}" title="导出这个人设的分享包">
              <i class="fa-solid fa-file-export" aria-hidden="true"></i> 导出
            </button>
            <details class="st-pw-action-menu st-pw-persona-actions">
              <summary class="menu_button st-pw-mini-btn" title="人设操作" aria-label="人设操作"><i class="fa-solid fa-ellipsis" aria-hidden="true"></i></summary>
              <div class="st-pw-action-menu-items">
                <button type="button" class="menu_button st-pw-mini-btn st-pw-delete-persona-btn" data-avatar-id="${_(t.avatarId)}" ${t.isActive||t.avatarId==="user-default.png"||t.avatarId.startsWith("luker_dedicated__")?'disabled title="当前使用中或受保护的人设不可删除"':""}>删除</button>
              </div>
            </details>
          </div>
          <div class="st-pw-detail-meta-inputs">
            <input type="text" id="st_pw_detail_tags" class="text_pole" placeholder="标签 (逗号分隔)" value="${_(l.tags.join(", "))}" />
          </div>
          ${La(t,s)}
        </div>
        <div>
          ${t.isActive?'<span class="st-pw-current-pill">当前使用中</span>':`<button type="button" class="menu_button st-pw-primary-btn st-pw-detail-switch-btn" data-avatar-id="${_(t.avatarId)}">切换为此 User</button>`}
        </div>
      </div>
    </div>

    <!-- 使用足迹统计 -->
    ${Ta(t)}

    <!-- 绑定角色卡（绑在同一个角色卡下的多个 User 会自动在左侧归为一组） -->
    <div class="st-pw-block ${f?"is-block-collapsed":""}">
      <div class="st-pw-block-header">
        ${Pt("right:binding","绑定角色卡",`已绑 ${l.boundCharacters.length} 卡`)}
        ${r&&!u?`<button type="button" id="st_pw_bind_current_char_btn" class="menu_button st-pw-mini-btn" data-char="${_(r)}">+ 绑到当前角色「${C(r)}」</button>`:""}
      </div>
      ${f?"":Ia(t,m,r)}
    </div>

    <!-- 变体克隆 & 状态快照预设 -->
    ${xa(t)}

    <!-- 世界书绑定 -->
    <div class="st-pw-block ${g?"is-block-collapsed":""}">
      <div class="st-pw-block-header">
        ${Pt("right:worldbooks","世界书绑定",`${t.lorebook?`主:${t.lorebook}`:"未绑主书"}${p?` · +${p}书`:""}`)}
      </div>
      ${g?"":`
            <div class="st-pw-wb-bind-row">
              <span class="st-pw-field-label">主世界书</span>
              <select id="st_pw_primary_book_select" class="text_pole st-pw-flex-select">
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
              <select id="st_pw_add_extra_book_select" class="text_pole st-pw-flex-select">
                <option value="">添加额外关联世界书…</option>
                ${e.filter(b=>b!==t.lorebook&&!l.extraWorldbooks.some(v=>v.name===b)).map(b=>`<option value="${_(b)}">${C(b)}</option>`).join("")}
              </select>
              <button type="button" id="st_pw_add_extra_book_btn" class="menu_button">添加</button>
            </div>

            ${l.extraWorldbooks.length>0?`
                  <div class="st-pw-compact-rows">
                    ${l.extraWorldbooks.map((b,v)=>`
                          <div class="st-pw-compact-row ${b.enabled?"":"is-disabled"}" data-idx="${v}">
                            <input type="checkbox" class="st-pw-toggle-extra-book" data-idx="${v}" ${b.enabled?"checked":""} />
                            <span class="st-pw-row-main-text">${C(b.name)}</span>
                            <button type="button" class="menu_button st-pw-mini-btn st-pw-act-popup-book" data-book="${_(b.name)}">条目</button>
                            <button type="button" class="menu_button st-pw-mini-btn st-pw-act-jump-book" data-book="${_(b.name)}">跳转</button>
                            <button type="button" class="st-pw-icon-btn st-pw-remove-extra-book" data-idx="${v}" title="移除"><i class="fa-solid fa-xmark"></i></button>
                          </div>
                        `).join("")}
                  </div>
                `:""}
          `}
    </div>

    <!-- 随身设定 -->
    <div class="st-pw-block ${i?"is-block-collapsed":""}">
      <div class="st-pw-block-header">
        ${Pt("right:traits",`随身设定 (${h}/${l.traits.length})`,`${h}/${l.traits.length} 启用`)}
        ${i?"":'<button type="button" id="st_pw_add_trait_btn" class="menu_button st-pw-mini-btn">+ 添加设定</button>'}
      </div>
      ${i?"":l.traits.length===0?'<div class="st-pw-muted-hint">可添加随该 User 独立开关的补充设定片段（支持常驻或关键词触发）。</div>':`
              <div class="st-pw-compact-rows">
                ${l.traits.map((b,v)=>{const w=n.expandedTraitIdx===v,y=b.triggerMode==="keyword";return`
                      <div class="st-pw-trait-row ${b.enabled?"":"is-disabled"}" data-idx="${v}">
                        <div class="st-pw-compact-row">
                          <input type="checkbox" class="st-pw-trait-enable" data-idx="${v}" ${b.enabled?"checked":""} />
                          <button type="button" class="st-pw-mode-tag ${y?"is-keyword":"is-constant"} st-pw-trait-toggle-mode" data-idx="${v}" title="点击切换常驻 / 关键词">
                            <span class="st-pw-dot"></span>${y?"关键词":"常驻"}
                          </button>
                          <span class="st-pw-row-main-text st-pw-trait-expand" data-idx="${v}">
                            ${C(b.title||`设定 #${v+1}`)}
                            ${y&&b.keywords?`<small class="st-pw-muted"> (${C(b.keywords)})</small>`:""}
                          </span>
                          <button type="button" class="st-pw-icon-btn st-pw-trait-expand" data-idx="${v}">
                            <i class="fa-solid fa-chevron-${w?"up":"down"}"></i>
                          </button>
                          <button type="button" class="st-pw-icon-btn st-pw-trait-delete" data-idx="${v}" title="删除">
                            <i class="fa-solid fa-xmark"></i>
                          </button>
                        </div>
                        ${w?`
                              <div class="st-pw-trait-editor">
                                <div class="st-pw-form-grid">
                                  <input type="text" class="text_pole st-pw-trait-title" data-idx="${v}" placeholder="标题" value="${_(b.title)}" />
                                  <input type="text" class="text_pole st-pw-trait-keywords" data-idx="${v}" placeholder="触发关键词（逗号分隔，仅关键词模式生效）" value="${_(b.keywords||"")}" />
                                </div>
                                <textarea class="text_pole st-pw-trait-content" data-idx="${v}" rows="4" placeholder="设定内容…">${C(b.content||"")}</textarea>
                              </div>
                            `:""}
                      </div>
                    `}).join("")}
              </div>
            `}
    </div>

    <!-- 人设描述 & 备注 -->
    <div class="st-pw-block ${d?"is-block-collapsed":""}">
      <div class="st-pw-block-header">
        ${Pt("right:desc","人设描述 & 备注",`描述 ${(t.description||"").length} 字`)}
        ${d?"":'<button type="button" id="st_pw_save_base_desc_btn" class="menu_button st-pw-mini-btn">保存描述</button>'}
      </div>
      ${d?"":`
            <div class="st-pw-form-grid">
              <div>
                <label class="st-pw-sub-label">原生人设描述 (Persona Description)</label>
                <textarea id="st_pw_base_description" class="text_pole" rows="6" placeholder="发送给 AI 的基础人设描述…">${C(t.description)}</textarea>
              </div>
              <div>
                <label class="st-pw-sub-label">私密备注（仅自己可见，不发给 AI）</label>
                <textarea id="st_pw_private_note" class="text_pole" rows="6" placeholder="备注适用角色卡或剧情线…">${C(l.note)}</textarea>
              </div>
            </div>
          `}
    </div>
  `}function $s(t){if(n.editorResizeObserver?.disconnect(),n.editorResizeObserver=null,!t.closest(".stn-wardrobe-resizable")||!window.matchMedia("(min-width: 1001px) and (pointer: fine)").matches)return;const e=t.querySelector("#st_pw_base_description"),a=t.querySelector(".st-pw-detail-pane");if(!e||!a)return;let r=e.style.height;n.editorResizeObserver=new MutationObserver(()=>{const s=e.style.height;if(s===r)return;const o=parseFloat(r)||0;if(r=s,!(parseFloat(s)>o)||!e.isConnected)return;const l=Math.ceil(e.getBoundingClientRect().bottom-a.getBoundingClientRect().bottom+12);l>0&&e.dispatchEvent(new CustomEvent("stm:wardrobe-editor-grow",{bubbles:!0,detail:l}))}),n.editorResizeObserver.observe(e,{attributes:!0,attributeFilter:["style"]})}function Ve(t,e,a){const r=V(),s=()=>{Ct({forceRight:!0}),Ht({force:!0})},o=t.querySelector(".st-pw-column-resize");if(o){const i=o.parentElement,d=i.querySelector(".st-pw-sidebar"),p=h=>{n.desktopSidebarWidth=Math.round(Math.max(260,Math.min(i.clientWidth-410,h))),i.style.setProperty("--st-pw-sidebar-w",`${n.desktopSidebarWidth}px`)};o.addEventListener("pointerdown",h=>{h.button===0&&(h.preventDefault(),o.setPointerCapture(h.pointerId))}),o.addEventListener("pointermove",h=>{o.hasPointerCapture(h.pointerId)&&p(h.clientX-i.getBoundingClientRect().left)}),o.addEventListener("keydown",h=>{["ArrowLeft","ArrowRight"].includes(h.key)&&(h.preventDefault(),p(d.clientWidth+(h.key==="ArrowRight"?24:-24)))})}t.querySelector(".st-pw-close-wardrobe-btn")?.addEventListener("click",()=>{t.classList.add("st-pw-hidden")}),t.querySelectorAll(".st-pw-do-self-update-btn").forEach(i=>{i.addEventListener("click",async d=>{d.stopPropagation(),await qs()})}),t.querySelectorAll(".st-pw-dismiss-update-btn").forEach(i=>{i.addEventListener("click",d=>{d.stopPropagation(),n.updateDismissedThisSession=!0,N(),s()})}),t.querySelectorAll(".st-pw-manual-check-update-btn").forEach(i=>{i.addEventListener("click",async d=>{d.stopPropagation(),await Ps({manual:!0})})}),t.querySelector(".st-pw-refresh-host-btn")?.addEventListener("click",async()=>{await ft(),await De({manual:!0})}),t.querySelector(".st-pw-modal-create-btn")?.addEventListener("click",()=>{document.querySelector("#create_dummy_persona")?.click()}),t.querySelector(".st-pw-modal-upload-btn")?.addEventListener("click",async()=>{await Fe({targetAvatarId:""})}),t.querySelectorAll(".st-pw-sort-select").forEach(i=>{i.addEventListener("change",d=>{r.sortBy=d.target.value||"default",d.target.blur?.(),q(),N(),s()})}),t.querySelectorAll(".st-pw-view-seg-btn[data-view-mode]").forEach(i=>{i.addEventListener("click",d=>{d.stopPropagation();const p=i.getAttribute("data-view-mode")||"standard";r.viewMode!==p&&(r.viewMode=p,q(),N(),s())})});const l=()=>{const{characterGroups:i,customGroups:d}=ie(a||tt()),p=ge(d),h=[];for(const b of i)h.push(b.id);for(const b of d)h.push(b.id);for(const b of p)b.kind==="parent"&&h.push(b.sectionId);return h.push("other_chars_archive","multi_char_general","ungrouped"),h};t.querySelectorAll(".st-pw-toggle-samename-btn").forEach(i=>{i.addEventListener("click",d=>{d.stopPropagation(),r.autoGroupSameName=!r.autoGroupSameName,r.autoGroupSameName&&(r.excludedAutoSameNames=[]);const p=document.querySelector("#st_pw_auto_group_samename");p&&(p.checked=!!r.autoGroupSameName),q(),N(),s();const h=ye(a||tt());r.autoGroupSameName?globalThis.toastr?.success?.(h.length>0?`已开启「同名自动成组」：已自动将 ${h.length} 组同名 User 归入对应分组`:"已开启「同名自动成组」（当存在 ≥2 个同名 User 时将自动归为一组）"):globalThis.toastr?.info?.("已关闭「同名自动成组」（已手动保存的自定义分组仍保留）")})});const c=t.querySelector(".st-pw-fold-all-btn");if(c){const i=!!t.querySelector(".st-pw-folder-toggle > .fa-chevron-down"),d=!!t.querySelector(".st-pw-folder-toggle");c.textContent=i?"全部收起":"全部展开",c.disabled=!d||!!String(n.searchQuery||"").trim(),c.addEventListener("click",p=>{p.stopPropagation();for(const h of l())i?n.collapsedSections.add(h):n.collapsedSections.delete(h);yt(),N(),s()})}t.querySelectorAll(".st-pw-sync-cloud-avatars-btn").forEach(i=>{i.addEventListener("click",async d=>{d.stopPropagation(),await ft(),await De({manual:!0})})}),t.querySelectorAll(".st-pw-action-menu").forEach(i=>{i.addEventListener("focusout",d=>{d.relatedTarget&&!i.contains(d.relatedTarget)&&(i.open=!1)}),i.addEventListener("click",d=>{d.target.closest("button:not(:disabled)")&&(i.open=!1)}),i.addEventListener("keydown",d=>{d.key!=="Escape"||!i.open||(d.preventDefault(),i.open=!1,i.querySelector("summary")?.focus())})}),t.querySelectorAll(".st-pw-delete-persona-btn").forEach(i=>{i.addEventListener("click",async()=>{const d=i.getAttribute("data-avatar-id");d&&await wa(d)})}),t.querySelectorAll(".st-pw-export-persona-btn").forEach(i=>{i.addEventListener("click",async d=>{d.stopPropagation();const p=i.getAttribute("data-avatar-id")||e?.avatarId||"";p&&await ze([p])})}),t.querySelectorAll(".st-pw-import-share-pack-btn").forEach(i=>{i.addEventListener("click",d=>{d.stopPropagation(),gs()})}),t.querySelectorAll(".st-pw-right-block-toggle").forEach(i=>{i.addEventListener("click",d=>{d.stopPropagation();const p=i.getAttribute("data-block-id");p&&(Za(p),s())})}),t.querySelectorAll(".st-pw-toggle-all-bound-chars").forEach(i=>{i.addEventListener("click",d=>{d.stopPropagation();const p=i.getAttribute("data-avatar-id")||e?.avatarId||"";p&&(n.expandedBoundCharsForAvatar.has(p)?n.expandedBoundCharsForAvatar.delete(p):n.expandedBoundCharsForAvatar.add(p),N(),s())})}),t.querySelectorAll(".st-pw-clear-persona-chars-btn").forEach(i=>{i.addEventListener("click",async d=>{d.stopPropagation();const p=i.getAttribute("data-avatar-id")||e?.avatarId||"";p&&await ds(p)})}),t.querySelectorAll(".st-pw-change-avatar-btn").forEach(i=>{i.addEventListener("click",async d=>{d.stopPropagation();const p=i.getAttribute("data-avatar-id")||e?.avatarId||"";p&&await Fe({targetAvatarId:p})})}),t.querySelector(".st-pw-preview-active-prompt-btn")?.addEventListener("click",async()=>{await Ss()});const u=t.querySelector("#st_pw_search_input");let m=!1;const f=i=>{const d=i.selectionStart;Ht({force:!0});const p=t.querySelector("#st_pw_search_input");p&&(p.focus({preventScroll:!0}),typeof d=="number"&&p.setSelectionRange(d,d))};if(u?.addEventListener("compositionstart",()=>{m=!0}),u?.addEventListener("compositionend",i=>{m=!1,n.searchQuery=i.target.value,f(i.target)}),u?.addEventListener("input",i=>{n.searchQuery=i.target.value,!(m||i.isComposing)&&f(i.target)}),t.querySelectorAll(".st-pw-filter-pill[data-filter]").forEach(i=>{i.addEventListener("click",()=>{n.activeFilter=i.getAttribute("data-filter")||"all",s()})}),t.querySelectorAll(".st-pw-char-filter-select").forEach(i=>{i.addEventListener("change",d=>{n.activeFilter=d.target.value||"all",d.target.blur?.(),s()})}),t.querySelectorAll(".st-pw-folder-toggle").forEach(i=>{i.addEventListener("click",()=>{const d=i.getAttribute("data-section-id");d&&(n.collapsedSections.has(d)?n.collapsedSections.delete(d):n.collapsedSections.add(d),yt(),s())})}),t.querySelector("#st_pw_create_char_group_select, #st_pw_inline_char_group_select")?.addEventListener("change",i=>{const d=i.target.value;i.target.value="",d&&xt({mode:"edit_character",targetName:d,preselectedIds:e?[e.avatarId]:[]})}),t.querySelectorAll(".st-pw-open-batch-char").forEach(i=>{i.addEventListener("click",d=>{d.stopPropagation();const p=i.getAttribute("data-char-name");p&&xt({mode:"edit_character",targetName:p})})}),t.querySelectorAll(".st-pw-open-batch-group").forEach(i=>{i.addEventListener("click",d=>{d.stopPropagation();const p=i.getAttribute("data-group-name");p&&xt({mode:"edit_group",targetName:p})})}),t.querySelectorAll(".st-pw-close-batch").forEach(i=>{i.addEventListener("click",()=>{n.batchAssignTarget=null,s()})}),t.querySelectorAll(".st-pw-batch-check").forEach(i=>{i.addEventListener("change",d=>{const p=d.target.getAttribute("data-target-type"),h=d.target.getAttribute("data-target-name"),b=d.target.getAttribute("data-avatar-id");if(!(!h||!b)){if(p==="character")d.target.checked?It(b,h):Vt(b,h);else if(p==="group"){const v=ot(b);d.target.checked?zt(v,h):ee(v,h),q(),s()}}})}),t.querySelector(".st-pw-add-group-btn, .st-pw-inline-add-group-btn")?.addEventListener("click",()=>{xt({mode:"create_group"})}),t.querySelectorAll(".st-pw-add-subgroup-btn").forEach(i=>{i.addEventListener("click",d=>{d.stopPropagation();const p=i.getAttribute("data-parent-name")||"";xt({mode:"create_group",presetParent:p})})}),t.querySelectorAll(".st-pw-move-parent-group-btn").forEach(i=>{i.addEventListener("click",d=>{d.stopPropagation();const p=i.getAttribute("data-parent-name"),h=i.getAttribute("data-move-dir");p&&h&&da(p,d.shiftKey&&h==="up"?"top":h)})}),t.querySelectorAll(".st-pw-rename-parent-group-btn").forEach(i=>{i.addEventListener("click",d=>{d.stopPropagation();const p=i.getAttribute("data-parent-name");p&&ys(p)})}),t.querySelectorAll(".st-pw-delete-parent-group-btn").forEach(i=>{i.addEventListener("click",async d=>{d.stopPropagation();const p=i.getAttribute("data-parent-name");if(!p||!await St(`删除大类文件夹「${p}」`,`将移除「${p}」及其下属全部子分组，组内 User 本身不会被删除（所属的其他分组不受影响）。`))return;const h=b=>at(b).parent===p;r.groups=(r.groups||[]).filter(b=>!h(b));for(const b of Object.values(r.profiles)){if(!b)continue;const v=rt(b);v.some(h)&&Dt(b,v.filter(w=>!h(w)))}(n.activeFilter===`gparent:${p}`||n.activeFilter===`group:${p}`||n.activeFilter.startsWith(`group:${p}/`))&&(n.activeFilter="all"),N(),q(),s()})}),t.querySelectorAll(".st-pw-move-group-btn").forEach(i=>{i.addEventListener("click",d=>{d.stopPropagation();const p=i.getAttribute("data-group-name"),h=i.getAttribute("data-move-dir");p&&h&&ts(p,d.shiftKey&&h==="up"?"top":h)})}),t.querySelectorAll(".st-pw-rename-group-btn").forEach(i=>{i.addEventListener("click",d=>{d.stopPropagation();const p=i.getAttribute("data-group-name");p&&xt({mode:"edit_group_meta",targetName:p})})}),t.querySelectorAll(".st-pw-delete-group-btn").forEach(i=>{i.addEventListener("click",async d=>{d.stopPropagation();const p=i.getAttribute("data-group-name");if(p&&await St(`删除自定义分组「${p}」`,"组内 User 本身不会被删除，仅从该分组移出（其他所属分组不受影响）。")){r.groups=r.groups.filter(h=>h!==p);for(const h of Object.values(r.profiles))h&&ee(h,p);if(r.autoGroupSameName){Array.isArray(r.excludedAutoSameNames)||(r.excludedAutoSameNames=[]);const h=at(p);for(const b of[p.toLowerCase(),(h.child||h.fullName).toLowerCase()])b&&!r.excludedAutoSameNames.includes(b)&&r.excludedAutoSameNames.push(b)}n.activeFilter===`group:${p}`&&(n.activeFilter="all"),N(),q(),s()}})}),t.querySelectorAll(".st-pw-toggle-multi-btn").forEach(i=>{i.addEventListener("click",d=>{d.stopPropagation(),n.multiSelectMode=!n.multiSelectMode,n.multiSelectMode||(n.multiSelectedIds.clear(),n.lastMultiClickedAvatarId=""),N(),s()})}),t.querySelectorAll(".st-pw-multi-exit").forEach(i=>{i.addEventListener("click",d=>{d.stopPropagation(),n.multiSelectMode=!1,n.multiSelectedIds.clear(),n.lastMultiClickedAvatarId="",N(),s()})}),t.querySelectorAll(".st-pw-multi-select-visible").forEach(i=>{i.addEventListener("click",d=>{d.stopPropagation(),t.querySelectorAll(".st-pw-persona-list .st-pw-persona-item[data-avatar-id]").forEach(p=>{const h=p.getAttribute("data-avatar-id");h&&n.multiSelectedIds.add(h)}),le()})}),t.querySelectorAll(".st-pw-multi-invert-visible").forEach(i=>{i.addEventListener("click",d=>{d.stopPropagation();const p=new Set;t.querySelectorAll(".st-pw-persona-list .st-pw-persona-item[data-avatar-id]").forEach(h=>{const b=h.getAttribute("data-avatar-id");!b||p.has(b)||(p.add(b),n.multiSelectedIds.has(b)?n.multiSelectedIds.delete(b):n.multiSelectedIds.add(b))}),le()})}),t.querySelectorAll(".st-pw-multi-clear").forEach(i=>{i.addEventListener("click",d=>{d.stopPropagation(),n.multiSelectedIds.clear(),n.lastMultiClickedAvatarId="",le()})}),t.querySelectorAll(".st-pw-multi-select-section").forEach(i=>{i.addEventListener("click",d=>{d.stopPropagation();const p=i.closest(".st-pw-folder-section");if(!p)return;const h=Array.from(p.querySelectorAll(".st-pw-persona-item[data-avatar-id]")).map(v=>v.getAttribute("data-avatar-id")).filter(Boolean);if(h.length===0)return;const b=h.every(v=>n.multiSelectedIds.has(v));for(const v of h)b?n.multiSelectedIds.delete(v):n.multiSelectedIds.add(v);le()})}),t.querySelectorAll(".st-pw-multi-group-select").forEach(i=>{i.addEventListener("change",async d=>{const p=d.target.value;d.target.value="",d.target.blur?.(),p&&await ls(p)})}),t.querySelectorAll(".st-pw-multi-char-select").forEach(i=>{i.addEventListener("change",async d=>{const p=d.target.value;d.target.value="",d.target.blur?.(),p&&await cs(p)})}),t.querySelectorAll(".st-pw-multi-book-select").forEach(i=>{i.addEventListener("change",async d=>{const p=d.target.value;d.target.value="",d.target.blur?.(),p&&await ps(p)})}),t.querySelectorAll(".st-pw-multi-fav-on").forEach(i=>{i.addEventListener("click",d=>{d.stopPropagation(),ga(!0)})}),t.querySelectorAll(".st-pw-multi-fav-off").forEach(i=>{i.addEventListener("click",d=>{d.stopPropagation(),ga(!1)})}),t.querySelectorAll(".st-pw-multi-export").forEach(i=>{i.addEventListener("click",async d=>{d.stopPropagation();const p=Qt();p.length>0&&await ze(p)})}),t.querySelectorAll(".st-pw-multi-delete").forEach(i=>{i.addEventListener("click",async d=>{d.stopPropagation(),await wa()})}),t.querySelectorAll(".st-pw-persona-item").forEach(i=>{i.addEventListener("click",d=>{if(d.target.closest(".st-pw-fav-btn")||d.target.closest(".st-pw-use-persona-btn"))return;const p=i.getAttribute("data-avatar-id");if(p){if(n.multiSelectMode){const h=!n.multiSelectedIds.has(p);if(d.shiftKey&&n.lastMultiClickedAvatarId&&n.lastMultiClickedAvatarId!==p){const b=Array.from(t.querySelectorAll(".st-pw-persona-list .st-pw-persona-item[data-avatar-id]")),v=b.findIndex(y=>y.getAttribute("data-avatar-id")===n.lastMultiClickedAvatarId),w=b.findIndex(y=>y.getAttribute("data-avatar-id")===p);if(v!==-1&&w!==-1){const[y,$]=v<w?[v,w]:[w,v];for(let k=y;k<=$;k++){const L=b[k].getAttribute("data-avatar-id");L&&(h?n.multiSelectedIds.add(L):n.multiSelectedIds.delete(L))}}}h?n.multiSelectedIds.add(p):n.multiSelectedIds.delete(p),n.lastMultiClickedAvatarId=p,le();return}t.id==="stm_pw_wardrobe_modal"&&(n.selectedAvatarId=p,n.expandedTraitIdx=null,Ht())}})}),t.querySelectorAll(".st-pw-fav-btn").forEach(i=>{i.addEventListener("click",d=>{d.stopPropagation();const p=i.getAttribute("data-avatar-id");if(!p)return;const h=ot(p);h.favorite=!h.favorite,q(),s()})}),t.querySelectorAll(".st-pw-use-persona-btn, .st-pw-detail-switch-btn").forEach(i=>{i.addEventListener("click",async d=>{d.stopPropagation();const p=i.getAttribute("data-avatar-id");p&&(n.selectedAvatarId=p,await ce(p))})}),t.querySelectorAll(".st-pw-act-jump-book").forEach(i=>{i.addEventListener("click",()=>{const d=i.getAttribute("data-book");Se(d,{fromWardrobeModal:!0})})}),t.querySelectorAll(".st-pw-act-popup-book").forEach(i=>{i.addEventListener("click",()=>{const d=i.getAttribute("data-book");ws(d)})}),!e)return;const g=e.meta;t.querySelector("#st_pw_detail_group")?.addEventListener("change",async i=>{const d=i.target,p=d.value;if(d.value="",!!p){if(p==="__new__"){xt({mode:"create_group",preselectedIds:[e.avatarId]});return}else if(p==="__clear_all__")Dt(g,[]);else{const h=p.replace(/^add:/,"").trim();if(!h)return;r.groups.includes(h)||r.groups.push(h),zt(g,h)}N(),q(),s()}}),t.querySelectorAll(".st-pw-group-chip-remove").forEach(i=>{i.addEventListener("click",d=>{d.stopPropagation();const p=i.getAttribute("data-group");p&&(ee(g,p),N(),q(),s())})}),t.querySelectorAll(".st-pw-group-chip-jump").forEach(i=>{i.addEventListener("click",()=>{const d=i.getAttribute("data-group");d&&(n.activeFilter=`group:${d}`,n.collapsedSections.delete(`group:${d}`),yt(),s())})}),t.querySelector("#st_pw_detail_tags")?.addEventListener("change",i=>{g.tags=i.target.value.split(/[,，]/).map(d=>d.trim()).filter(Boolean),q(),s()}),t.querySelector("#st_pw_bind_current_char_btn")?.addEventListener("click",async i=>{const d=i.currentTarget.getAttribute("data-char");d&&await It(e.avatarId,d)}),t.querySelector("#st_pw_bind_char_select")?.addEventListener("change",async i=>{const d=i.target;let p=d.value;p&&(p==="__custom__"&&(p=await he("手动输入角色卡名称","",{placeholder:"输入要绑定的角色卡名称…"})||""),p.trim()?await It(e.avatarId,p.trim()):d.value="")}),t.querySelectorAll(".st-pw-chip-remove").forEach(i=>{i.addEventListener("click",()=>{const d=i.getAttribute("data-char");d&&Vt(e.avatarId,d)})}),t.querySelectorAll(".st-pw-char-chip-jump").forEach(i=>{i.addEventListener("click",()=>{const d=i.getAttribute("data-char");d&&(n.activeFilter=`char:${d}`,s())})}),t.querySelector("#st_pw_primary_book_select")?.addEventListener("change",i=>{const d=i.target.value;_e(e.avatarId,{lorebook:d})}),t.querySelector("#st_pw_add_extra_book_btn")?.addEventListener("click",()=>{const i=t.querySelector("#st_pw_add_extra_book_select")?.value?.trim();i&&(g.extraWorldbooks.some(d=>d.name===i)||(g.extraWorldbooks.push({name:i,enabled:!0}),q(),s()))}),t.querySelectorAll(".st-pw-toggle-extra-book").forEach(i=>{i.addEventListener("change",d=>{const p=Number(d.target.getAttribute("data-idx"));g.extraWorldbooks[p]&&(g.extraWorldbooks[p].enabled=d.target.checked,q(),s())})}),t.querySelectorAll(".st-pw-remove-extra-book").forEach(i=>{i.addEventListener("click",()=>{const d=Number(i.getAttribute("data-idx"));g.extraWorldbooks.splice(d,1),q(),s()})}),t.querySelector("#st_pw_add_trait_btn")?.addEventListener("click",()=>{g.traits.push({id:`trait_${Date.now()}`,title:`设定 #${g.traits.length+1}`,content:"",enabled:!0,triggerMode:"always",keywords:""}),n.expandedTraitIdx=g.traits.length-1,q(),s()}),t.querySelectorAll(".st-pw-trait-enable").forEach(i=>{i.addEventListener("change",d=>{const p=Number(d.target.getAttribute("data-idx"));g.traits[p]&&(g.traits[p].enabled=d.target.checked,q(),s())})}),t.querySelectorAll(".st-pw-trait-toggle-mode").forEach(i=>{i.addEventListener("click",()=>{const d=Number(i.getAttribute("data-idx"));g.traits[d]&&(g.traits[d].triggerMode=g.traits[d].triggerMode==="keyword"?"always":"keyword",n.expandedTraitIdx=d,q(),s())})}),t.querySelectorAll(".st-pw-trait-expand").forEach(i=>{i.addEventListener("click",()=>{const d=Number(i.getAttribute("data-idx"));n.expandedTraitIdx=n.expandedTraitIdx===d?null:d,s()})}),t.querySelectorAll(".st-pw-trait-title").forEach(i=>{i.addEventListener("change",d=>{const p=Number(d.target.getAttribute("data-idx"));g.traits[p]&&(g.traits[p].title=d.target.value.trim(),q(),s())})}),t.querySelectorAll(".st-pw-trait-keywords").forEach(i=>{i.addEventListener("change",d=>{const p=Number(d.target.getAttribute("data-idx"));g.traits[p]&&(g.traits[p].keywords=d.target.value,q())})}),t.querySelectorAll(".st-pw-trait-content").forEach(i=>{i.addEventListener("change",d=>{const p=Number(d.target.getAttribute("data-idx"));g.traits[p]&&(g.traits[p].content=d.target.value,q())})}),t.querySelectorAll(".st-pw-trait-delete").forEach(i=>{i.addEventListener("click",()=>{const d=Number(i.getAttribute("data-idx"));g.traits.splice(d,1),n.expandedTraitIdx===d&&(n.expandedTraitIdx=null),q(),s()})}),t.querySelector("#st_pw_save_base_desc_btn")?.addEventListener("click",()=>{const i=t.querySelector("#st_pw_base_description")?.value??"",d=t.querySelector("#st_pw_private_note")?.value??"";g.note=d,_e(e.avatarId,{description:i}),globalThis.toastr?.success?.("已保存")}),t.querySelector("#st_pw_private_note")?.addEventListener("change",i=>{g.note=i.target.value,q()}),t.querySelector(".st-pw-save-preset-btn")?.addEventListener("click",async()=>{const i=`状态 #${(g.presets?.length||0)+1}`,d=await he("保存状态快照预设",i,{subtitle:"例如：日常态 / 战斗态 / IF线"});if(!d||!d.trim())return;const p=await va(e,d.trim());p&&(g.presets.push(p),g.activePresetId=p.id,q(),s(),globalThis.toastr?.success?.(`已保存状态快照「${p.name}」`))}),t.querySelector(".st-pw-clone-variant-btn")?.addEventListener("click",async()=>{await Be(e)}),t.querySelectorAll(".st-pw-apply-preset-btn").forEach(i=>{i.addEventListener("click",async d=>{d.stopPropagation();const p=i.getAttribute("data-preset-id");p&&await $e(e,p)})}),t.querySelectorAll(".st-pw-overwrite-preset-btn").forEach(i=>{i.addEventListener("click",async d=>{d.stopPropagation();const p=i.getAttribute("data-preset-id"),h=g.presets.findIndex(w=>w.id===p);if(h===-1)return;const b=g.presets[h],v=await va(e,b.name,b.id);v&&(g.presets[h]=v,g.activePresetId=v.id,q(),s(),globalThis.toastr?.success?.(`已用当前状态更新快照「${v.name}」`))})}),t.querySelectorAll(".st-pw-preset-to-variant-btn").forEach(i=>{i.addEventListener("click",async d=>{d.stopPropagation();const p=i.getAttribute("data-preset-id"),h=g.presets.find(b=>b.id===p);h&&await Be(e,{fromPreset:h})})}),t.querySelectorAll(".st-pw-delete-preset-btn").forEach(i=>{i.addEventListener("click",async d=>{d.stopPropagation();const p=i.getAttribute("data-preset-id"),h=g.presets.find(b=>b.id===p);h&&await St("删除状态快照",`确定删除状态快照「${h.name}」吗？`)&&(g.presets=g.presets.filter(b=>b.id!==p),g.activePresetId===p&&(g.activePresetId=""),q(),s())})}),t.querySelectorAll(".st-pw-scan-history-btn").forEach(i=>{i.addEventListener("click",async d=>{d.stopPropagation(),await ma()})}),t.querySelectorAll(".st-pw-toggle-stats-detail-btn").forEach(i=>{i.addEventListener("click",d=>{d.stopPropagation(),n.showStatsDetail=!n.showStatsDetail,s()})}),t.querySelectorAll(".st-pw-reset-user-stats-btn").forEach(i=>{i.addEventListener("click",async d=>{d.stopPropagation(),await St("清空使用统计记录",`确定清空「${e.name}」的使用统计记录吗？`)&&(g.usageStats={chats:{},extraLiveMs:0},q(),s())})})}async function Ss(){const t=tt().find(o=>o.isActive);let e=[];try{e=G().chat||[]}catch{}const{blocks:a,summary:r}=await Sa(e);let s=document.querySelector("#st_pw_preview_modal");s||(s=document.createElement("div"),s.id="st_pw_preview_modal",s.className="st-pw-modal-backdrop",document.body.appendChild(s)),Ft(s),s.classList.remove("st-pw-hidden"),s.innerHTML=`
    <div class="st-pw-wb-dialog" role="dialog" aria-modal="true">
      <div class="st-pw-modal-header">
        <div class="st-pw-header-left">
          <span class="st-pw-modal-title">当前生效预览：${C(t?.name||"无")}</span>
        </div>
        <div class="st-pw-modal-header-actions">
          <button type="button" class="menu_button st-pw-mini-btn st-pw-close-preview-btn" title="关闭"><i class="fa-solid fa-xmark"></i> 关闭</button>
        </div>
      </div>
      <div class="st-pw-wb-body">
        <div class="st-pw-block">
          <div class="st-pw-block-title">原生人设描述</div>
          <pre class="st-pw-code-preview">${C(t?.description||"（空）")}</pre>
        </div>
        <div class="st-pw-block">
          <div class="st-pw-block-title">主绑定世界书</div>
          <div>${t?.lorebook?C(t.lorebook):"未绑定"}</div>
        </div>
        <div class="st-pw-block">
          <div class="st-pw-block-title">本轮命中的附加书与随身设定 (${r.length})</div>
          ${r.length===0?'<div class="st-pw-muted">无额外命中项</div>':`
                <ul class="st-pw-hit-list">
                  ${r.map(o=>`<li><strong>${C(o.book?`[${o.book}] ${o.title}`:o.title)}</strong> <span class="st-pw-muted">(${C(o.reason)})</span></li>`).join("")}
                </ul>
                <pre class="st-pw-code-preview">${C(a.join(`

`))}</pre>
              `}
        </div>
      </div>
    </div>
  `,s.querySelector(".st-pw-close-preview-btn")?.addEventListener("click",()=>{s.classList.add("st-pw-hidden")})}function Pa(t,e,a,r,s,o){const l=V().sortBy||"default";if(n.activeFilter==="fav"){const h=lt(t.filter(b=>b.meta.favorite&&mt(b,o)),l);return h.length?`<div class="st-pw-flat-list-body">${h.map(b=>At(b,e)).join("")}</div>`:'<div class="st-pw-empty-state">暂无收藏的 User</div>'}if(n.activeFilter==="global"){const h=lt(t.filter(b=>!b.isLukerCharacterOnly&&mt(b,o)),l);return h.length?`<div class="st-pw-flat-list-body">${h.map(b=>At(b,e)).join("")}</div>`:'<div class="st-pw-empty-state">无匹配的全局人设</div>'}if(n.activeFilter==="dedicated"){const h=lt(t.filter(b=>b.isLukerCharacterOnly&&mt(b,o)),l);return h.length?`<div class="st-pw-flat-list-body">${h.map(b=>At(b,e)).join("")}</div>`:'<div class="st-pw-empty-state">无匹配的卡内专属人设</div>'}if(n.activeFilter==="chatted"){const h=lt(t.filter(b=>{const v=Ut(b.avatarId);return(v.chatCount>0||v.durationMs>0)&&mt(b,o)}),l);return h.length?`<div class="st-pw-flat-list-body">${h.map(b=>At(b,e)).join("")}</div>`:'<div class="st-pw-empty-state">暂无有聊天记录的 User，可在左侧列表工具点「扫描统计」回溯</div>'}const c=[],u=new Map;for(const h of a)if(!h.isCurrentChar&&h.members.length===1){const b=h.members[0].avatarId;u.set(b,(u.get(b)||0)+1)}const m=new Map,f=(h,{isNested:b=!1}={})=>{const v=n.batchAssignTarget?.type==="character"&&n.batchAssignTarget?.name.toLowerCase()===h.name.toLowerCase(),w=lt(h.members.filter($=>mt($,o)),l);if(o&&w.length===0)return"";const y=!o&&n.collapsedSections.has(h.id);return`
      <div class="st-pw-folder-section ${b?"st-pw-subfolder-section":""}" data-section-id="${_(h.id)}">
        <div class="st-pw-folder-header">
          <div class="st-pw-folder-title-wrap st-pw-folder-toggle" data-section-id="${_(h.id)}">
            <i class="fa-solid fa-chevron-${y?"right":"down"} st-pw-folder-arrow"></i>
            ${h.avatarUrl?`<img class="st-pw-folder-char-avatar" src="${_(h.avatarUrl)}" loading="lazy" decoding="async" alt="" onerror="this.style.display='none'" />`:'<i class="fa-solid fa-user-tag st-pw-folder-icon"></i>'}
            <span class="st-pw-folder-name" title="${_(h.name)}">${C(h.name)}</span>
            <span class="st-pw-folder-count">${h.members.length}</span>
            ${h.isCurrentChar?'<span class="st-pw-tiny-tag">当前角色</span>':""}
          </div>
          <div class="st-pw-folder-actions">
            ${n.multiSelectMode&&!y&&w.length>0?'<button type="button" class="st-pw-link-btn st-pw-multi-select-section" title="全选或取消本组所有可见人设">全选本组</button>':""}
            <button type="button" class="st-pw-icon-btn st-pw-open-batch-char" data-char-name="${_(h.name)}" title="勾选/管理绑定到此角色下的多个 User">
              <i class="fa-solid fa-user-plus"></i>
            </button>
          </div>
        </div>
        ${v?Ea("character",h.name,t):""}
        ${y?"":`<div class="st-pw-folder-body">${w.length?w.map($=>At($,e)).join(""):'<div class="st-pw-muted-hint">无匹配项</div>'}</div>`}
      </div>
    `},g=[],i=new Set;let d=0;for(const h of a){if(n.activeFilter!=="all"&&n.activeFilter!==h.id)continue;if(n.activeFilter===h.id||h.isCurrentChar){const v=f(h,{isNested:!1});v&&c.push(v);continue}if(!(n.batchAssignTarget?.type==="character"&&n.batchAssignTarget?.name.toLowerCase()===h.name.toLowerCase())&&h.members.length===1&&(u.get(h.members[0].avatarId)||0)>=3){const v=h.members[0];m.set(v.avatarId,v);continue}const b=f(h,{isNested:!0});if(b){g.push(b),d++;for(const v of h.members)i.add(v.avatarId)}}if(n.activeFilter==="all"&&m.size>0){const h=lt([...m.values()].filter(b=>rt(b.meta).length===0&&mt(b,o)),l);if(h.length>0){const b=!o&&n.collapsedSections.has("multi_char_general");for(const v of h)i.add(v.avatarId);d++,g.push(`
        <div class="st-pw-folder-section st-pw-subfolder-section" data-section-id="multi_char_general">
          <div class="st-pw-folder-header">
            <div class="st-pw-folder-title-wrap st-pw-folder-toggle" data-section-id="multi_char_general">
              <i class="fa-solid fa-chevron-${b?"right":"down"} st-pw-folder-arrow"></i>
              <i class="fa-solid fa-users-gear st-pw-folder-icon"></i>
              <span class="st-pw-folder-name">多角色通用绑定</span>
              <span class="st-pw-folder-count">${h.length}</span>
            </div>
            ${n.multiSelectMode&&!b&&h.length>0?'<div class="st-pw-folder-actions"><button type="button" class="st-pw-link-btn st-pw-multi-select-section">全选本组</button></div>':""}
          </div>
          ${b?"":`<div class="st-pw-folder-body">${h.map(v=>At(v,e)).join("")}</div>`}
        </div>
      `)}}if(n.activeFilter==="all"&&g.length>0){const h=!o&&n.collapsedSections.has("other_chars_archive");c.push(`
      <div class="st-pw-folder-section st-pw-parent-folder-section st-pw-char-archive-section" data-section-id="other_chars_archive">
        <div class="st-pw-folder-header">
          <div class="st-pw-folder-title-wrap st-pw-folder-toggle" data-section-id="other_chars_archive">
            <i class="fa-solid fa-chevron-${h?"right":"down"} st-pw-folder-arrow"></i>
            <i class="fa-solid fa-masks-theater st-pw-folder-icon"></i>
            <span class="st-pw-folder-name">其他角色绑定</span>
            <span class="st-pw-folder-count">${i.size}</span>
            <span class="st-pw-tiny-tag">${d}组</span>
          </div>
        </div>
        ${h?"":`<div class="st-pw-subfolders-wrap">${g.join("")}</div>`}
      </div>
    `)}const p=(h,{displayTitle:b=h.name,isSubfolder:v=!1,idx:w=0,total:y=1,allowReorder:$=!1}={})=>{const k=lt(h.members.filter(E=>mt(E,o)),l);if(o&&k.length===0)return"";const L=!o&&n.collapsedSections.has(h.id),T=n.batchAssignTarget?.type==="group"&&n.batchAssignTarget?.name===h.name;return`
      <div class="st-pw-folder-section ${v?"st-pw-subfolder-section":""}" data-section-id="${_(h.id)}">
        <div class="st-pw-folder-header">
          <div class="st-pw-folder-title-wrap st-pw-folder-toggle" data-section-id="${_(h.id)}">
            <i class="fa-solid fa-chevron-${L?"right":"down"} st-pw-folder-arrow"></i>
            <i class="fa-${h.isSameNameGroup?"solid fa-user-group":v?"solid fa-folder-tree":"regular fa-folder"} st-pw-folder-icon"></i>
            <span class="st-pw-folder-name" title="${_(b)}">${C(b)}</span>
            <span class="st-pw-folder-count">${h.members.length}</span>
            ${h.isSameNameGroup?'<span class="st-pw-tiny-tag st-pw-samename-tag" title="同名 User 自动聚合分组">同名</span>':""}
          </div>
          <div class="st-pw-folder-actions">
            ${n.multiSelectMode&&!L&&k.length>0?'<button type="button" class="st-pw-link-btn st-pw-multi-select-section" title="全选或取消本组所有可见人设">全选本组</button>':""}
            ${$&&w>1?`<button type="button" class="st-pw-icon-btn st-pw-move-group-btn" data-group-name="${_(h.name)}" data-move-dir="top" title="置顶此分组"><i class="fa-solid fa-angles-up"></i></button>`:""}
            ${$&&w>0?`<button type="button" class="st-pw-icon-btn st-pw-move-group-btn" data-group-name="${_(h.name)}" data-move-dir="up" title="上移分组"><i class="fa-solid fa-arrow-up"></i></button>`:""}
            ${$&&w<y-1?`<button type="button" class="st-pw-icon-btn st-pw-move-group-btn" data-group-name="${_(h.name)}" data-move-dir="down" title="下移分组"><i class="fa-solid fa-arrow-down"></i></button>`:""}
            <button type="button" class="st-pw-icon-btn st-pw-open-batch-group" data-group-name="${_(h.name)}" title="编辑分组（可设上级大类、改名、批量增减组员）">
              <i class="fa-solid fa-user-plus"></i>
            </button>
            <button type="button" class="st-pw-icon-btn st-pw-rename-group-btn" data-group-name="${_(h.name)}" title="编辑分组名称与所属上级大类">
              <i class="fa-solid fa-pen"></i>
            </button>
            <button type="button" class="st-pw-icon-btn st-pw-delete-group-btn" data-group-name="${_(h.name)}" title="删除分组">
              <i class="fa-solid fa-trash-can"></i>
            </button>
          </div>
        </div>
        ${T?Ea("group",h.name,t):""}
        ${L?"":`<div class="st-pw-folder-body">${k.length?k.map(E=>At(E,e,{currentGroupName:h.name})).join(""):'<div class="st-pw-muted-hint">组内暂无 User，点右上角小人图标可批量勾选加入</div>'}</div>`}
      </div>
    `};if(n.activeFilter.startsWith("group:")){const h=r.find(b=>b.id===n.activeFilter);if(h){const b=p(h,{displayTitle:h.name,isSubfolder:!1,allowReorder:!1});b&&c.push(b)}}else if(n.activeFilter==="all"||n.activeFilter.startsWith("gparent:")){const h=ge(r),b=n.activeFilter==="all"&&h.length>1;for(let v=0;v<h.length;v++){const w=h[v];if(n.activeFilter.startsWith("gparent:")&&n.activeFilter!==w.sectionId)continue;if(w.kind==="leaf"){const T=p(w.group,{displayTitle:w.group.name,isSubfolder:!1,idx:v,total:h.length,allowReorder:b});T&&c.push(T);continue}const y=w.directGroup?lt(w.directGroup.members.filter(T=>mt(T,o)),l):[],$=[],k=w.children.length>1;for(let T=0;T<w.children.length;T++){const E=w.children[T],P=p(E.group,{displayTitle:E.childName,isSubfolder:!0,idx:T,total:w.children.length,allowReorder:k});P&&$.push(P)}if(o&&y.length===0&&$.length===0)continue;const L=!o&&n.activeFilter!==w.sectionId&&n.collapsedSections.has(w.sectionId);c.push(`
        <div class="st-pw-folder-section st-pw-parent-folder-section" data-section-id="${_(w.sectionId)}">
          <div class="st-pw-folder-header st-pw-parent-folder-header">
            <div class="st-pw-folder-title-wrap st-pw-folder-toggle" data-section-id="${_(w.sectionId)}">
              <i class="fa-solid fa-chevron-${L?"right":"down"} st-pw-folder-arrow"></i>
              <i class="fa-solid fa-folder${L?"":"-open"} st-pw-folder-icon"></i>
              <span class="st-pw-folder-name">${C(w.parentName)}</span>
              <span class="st-pw-folder-count">${w.uniqueCount}</span>
              <span class="st-pw-tiny-tag">${w.children.length}子组</span>
            </div>
            <div class="st-pw-folder-actions">
              ${b&&v>1?`<button type="button" class="st-pw-icon-btn st-pw-move-parent-group-btn" data-parent-name="${_(w.parentName)}" data-move-dir="top" title="置顶此大类"><i class="fa-solid fa-angles-up"></i></button>`:""}
              ${b&&v>0?`<button type="button" class="st-pw-icon-btn st-pw-move-parent-group-btn" data-parent-name="${_(w.parentName)}" data-move-dir="up" title="上移大类"><i class="fa-solid fa-arrow-up"></i></button>`:""}
              ${b&&v<h.length-1?`<button type="button" class="st-pw-icon-btn st-pw-move-parent-group-btn" data-parent-name="${_(w.parentName)}" data-move-dir="down" title="下移大类"><i class="fa-solid fa-arrow-down"></i></button>`:""}
              <button type="button" class="st-pw-icon-btn st-pw-add-subgroup-btn" data-parent-name="${_(w.parentName)}" title="在「${_(w.parentName)}」下新建子分组">
                <i class="fa-solid fa-folder-plus"></i>
              </button>
              <button type="button" class="st-pw-icon-btn st-pw-rename-parent-group-btn" data-parent-name="${_(w.parentName)}" title="编辑大类「${_(w.parentName)}」（改名 / 批量勾选已有分组并入或移出）">
                <i class="fa-solid fa-pen"></i>
              </button>
              <button type="button" class="st-pw-icon-btn st-pw-delete-parent-group-btn" data-parent-name="${_(w.parentName)}" title="删除大类「${_(w.parentName)}」及其子分组">
                <i class="fa-solid fa-trash-can"></i>
              </button>
            </div>
          </div>
          ${L?"":`
                ${y.length>0?`<div class="st-pw-folder-body">${y.map(T=>At(T,e,{currentGroupName:w.parentName})).join("")}</div>`:""}
                <div class="st-pw-subfolders-wrap">${$.join("")}</div>
              `}
        </div>
      `)}}if(n.activeFilter==="all"||n.activeFilter==="ungrouped"){const h=lt(s.filter(b=>mt(b,o)),l);if(a.length===0&&r.length===0)return h.length?`<div class="st-pw-flat-list-body">${h.map(b=>At(b,e)).join("")}</div>`:'<div class="st-pw-empty-state">无匹配人设</div>';if(h.length>0||n.activeFilter==="ungrouped"){const b=n.collapsedSections.has("ungrouped");c.push(`
        <div class="st-pw-folder-section" data-section-id="ungrouped">
          <div class="st-pw-folder-header">
            <div class="st-pw-folder-title-wrap st-pw-folder-toggle" data-section-id="ungrouped">
              <i class="fa-solid fa-chevron-${b?"right":"down"} st-pw-folder-arrow"></i>
              <span class="st-pw-folder-name st-pw-muted">未分组</span>
              <span class="st-pw-folder-count">${h.length}</span>
            </div>
            ${n.multiSelectMode&&!b&&h.length>0?'<div class="st-pw-folder-actions"><button type="button" class="st-pw-link-btn st-pw-multi-select-section" title="一键全选未分组人设">全选本组</button></div>':""}
          </div>
          ${b?"":`<div class="st-pw-folder-body">${h.map(v=>At(v,e)).join("")}</div>`}
        </div>
      `)}}return c.length?c.join(""):'<div class="st-pw-empty-state">无匹配人设</div>'}function Ct({forceRight:t=!1}={}){const e=V(),a=document.querySelector("#PersonaManagement .persona_management_left_column"),r=document.querySelector("#st_pw_inline_left_panel"),s=document.querySelector("#st_pw_native_persona_helper");if(!e.enhanceNativePersonaPanel){we(a),r?.remove(),s?.remove();return}const o=tt(),l=o.find(I=>I.isActive)||null,c=je(),u=se(),m=Lt()?.name||"",{characterGroups:f,customGroups:g,ungroupedMembers:i,sameNameBuckets:d}=ie(o);if(n.activeFilter.startsWith("char:")&&!f.some(I=>I.id===n.activeFilter)&&(n.activeFilter="all"),n.activeFilter.startsWith("group:")&&!g.some(I=>I.id===n.activeFilter)&&(n.activeFilter="all"),n.activeFilter.startsWith("gparent:")){const I=n.activeFilter.slice(8);g.some(R=>at(R.name).parent===I)||(n.activeFilter="all")}const p=l||o.find(I=>I.avatarId===n.selectedAvatarId)||o[0]||null;p&&!n.selectedAvatarId&&(n.selectedAvatarId=p.avatarId);const h=document.querySelector("#PersonaManagement"),b=document.querySelector("#PersonaManagement .persona_management_right_column");if(a){let I=r;if(I||(I=document.createElement("div"),I.id="st_pw_inline_left_panel",I.className="st-pw-inline-left-panel",a.insertBefore(I,a.firstChild)),Rt(I),!(!t&&document.activeElement&&I.contains(document.activeElement)&&document.activeElement.tagName==="SELECT"))if(n.useRawNativeLeftList){we(a);const R=`
          <div class="st-pw-raw-mode-bar">
            <span class="st-pw-muted">当前为原生平铺列表</span>
            <button type="button" class="menu_button st-pw-mini-btn st-pw-toggle-raw-list-btn">
              <i class="fa-solid fa-folder-tree"></i> 切回分组接管视图
            </button>
          </div>
        `;(I.childElementCount===0||n.lastLeftRenderedHtml!==R)&&(n.lastLeftRenderedHtml=R,I.innerHTML=R,I.querySelector(".st-pw-toggle-raw-list-btn")?.addEventListener("click",()=>{n.useRawNativeLeftList=!1,Ct({forceRight:!0})}))}else{Re(a);const R=n.searchQuery.trim().toLowerCase(),J=document.activeElement&&document.activeElement.id==="st_pw_inline_search_input",B=J?document.activeElement.selectionStart:null,_t=`
          ${Ca({mode:"inline",searchId:"st_pw_inline_search_input",charSelectId:"st_pw_inline_char_group_select",hostChars:u,currentCharName:m,settings:e,sameNameBuckets:d})}

          ${Aa(o,f,g,i)}
          ${ka(e,u,m,c)}

          <div class="st-pw-persona-list st-pw-inline-persona-list is-view-${_(e.viewMode||"standard")}">
            ${Pa(o,p?.avatarId,f,g,i,R)}
          </div>
        `;if(I.childElementCount===0||_t!==n.lastLeftRenderedHtml){const gt=I.querySelector(".st-pw-inline-persona-list"),Z=gt?gt.scrollTop:n.savedInlineListScrollTop,A=h?h.scrollTop:0,D=a?a.scrollTop:0,z=I.offsetHeight;if(z>0&&(I.style.minHeight=`${z}px`),n.lastLeftRenderedHtml=_t,I.innerHTML=_t,J){const it=I.querySelector("#st_pw_inline_search_input");it&&(it.focus({preventScroll:!0}),typeof B=="number"&&it.setSelectionRange(B,B))}const W=I.querySelector("#st_pw_inline_search_input");let et=!1;W?.addEventListener("compositionstart",()=>{et=!0}),W?.addEventListener("compositionend",it=>{et=!1,n.searchQuery=it.target.value,n.savedInlineListScrollTop=0,Ct()}),W?.addEventListener("input",it=>{n.searchQuery=it.target.value,!(et||it.isComposing)&&(n.savedInlineListScrollTop=0,Ct())}),I.querySelector(".st-pw-inline-create-btn")?.addEventListener("click",()=>{document.querySelector("#create_dummy_persona")?.click()}),I.querySelector(".st-pw-inline-upload-btn")?.addEventListener("click",async()=>{await Fe({targetAvatarId:""})}),I.querySelector(".st-pw-toggle-raw-list-btn")?.addEventListener("click",async()=>{n.useRawNativeLeftList=!0,Ct({forceRight:!0});try{await n.hostPersonasModule?.getUserAvatars?.(!0,dt())}catch{}}),Ve(I,p,o),I.querySelectorAll(".st-pw-persona-item").forEach(it=>{it.addEventListener("click",async wt=>{if(n.multiSelectMode||wt.target.closest(".st-pw-fav-btn")||wt.target.closest(".st-pw-use-persona-btn"))return;const pt=it.getAttribute("data-avatar-id");pt&&(n.selectedAvatarId=pt,n.expandedTraitIdx=null,await ce(pt),O())})});const ct=I.querySelector(".st-pw-inline-persona-list");ct&&(ct.scrollTop=Z,ct.addEventListener("scroll",()=>{n.savedInlineListScrollTop=ct.scrollTop},{passive:!0})),a&&(a.scrollTop=D),h&&(h.scrollTop=A),requestAnimationFrame(()=>{I.style.minHeight="",ct&&Math.abs(ct.scrollTop-Z)>2&&(ct.scrollTop=Z),h&&Math.abs(h.scrollTop-A)>2&&(h.scrollTop=A)})}}}const v=document.querySelector("#persona_controls")||document.querySelector("#persona_description_lorebook")||document.querySelector("#persona_description");if(!v||!p)return;let w=s;if(w||(w=document.createElement("div"),w.id="st_pw_native_persona_helper",w.className="st-pw-inline-right-workbench"),w.className="st-pw-inline-right-workbench",v.id==="persona_description"?w.nextElementSibling!==v&&v.insertAdjacentElement("beforebegin",w):w.previousElementSibling!==v&&v.insertAdjacentElement("afterend",w),!t&&document.activeElement&&w.contains(document.activeElement)&&(document.activeElement.tagName==="INPUT"||document.activeElement.tagName==="TEXTAREA"||document.activeElement.tagName==="SELECT")&&document.activeElement.type!=="checkbox")return;const y=p.meta,$=p.lorebook||"",k=m&&y.boundCharacters.some(I=>I.toLowerCase()===m.toLowerCase()),L=u.filter(I=>!y.boundCharacters.some(R=>R.toLowerCase()===I.name.toLowerCase())),T=kt("right:binding"),E=kt("right:worldbooks"),P=kt("right:traits"),M=y.extraWorldbooks.filter(I=>I.enabled).length,j=y.traits.filter(I=>I.enabled).length,Q=rt(y),F=`${Q.length===0?"未分组":Q.length===1?`组:${Q[0]}`:`${Q.length}组:${Q[0]}+`} · 绑${y.boundCharacters.length}卡`,U=`
    <!-- 0. 使用足迹统计（聊过几个角色卡 · 几个聊天档 · 聊了多久） -->
    ${Ta(p)}

    <!-- 1. 分组、标签与角色分组绑定 -->
    <div class="st-pw-block ${T?"is-block-collapsed":""}">
      <div class="st-pw-block-header">
        ${Pt("right:binding","分组与绑定角色卡",F)}
        <div class="st-pw-inline-header-btns">
          ${!T&&m&&!k?`<button type="button" id="st_pw_bind_current_char_btn" class="menu_button st-pw-mini-btn" data-char="${_(m)}">+ 绑到当前角色「${C(m)}」</button>`:""}
          <button type="button" class="menu_button st-pw-mini-btn st-pw-preview-active-prompt-btn">生效预览</button>
          <button type="button" class="menu_button st-pw-mini-btn st-pw-native-wardrobe-btn" title="打开独立双栏大窗口">独立窗口</button>
        </div>
      </div>

      ${T?"":`
            <div class="st-pw-detail-meta-inputs">
              <input type="text" id="st_pw_detail_tags" class="text_pole" placeholder="标签 (逗号分隔)" value="${_(y.tags.join(", "))}" />
            </div>

            ${La(p,e)}

            ${Ia(p,L,m)}
          `}
    </div>

    <!-- 1.5 变体克隆 & 状态快照预设 -->
    ${xa(p)}

    <!-- 2. 世界书绑定（主世界书 + 附加世界书） -->
    <div class="st-pw-block ${E?"is-block-collapsed":""}">
      <div class="st-pw-block-header">
        ${Pt("right:worldbooks","世界书绑定",`${$?`主:${$}`:"未绑主书"}${M?` · +${M}书`:""}`)}
      </div>
      ${E?"":`
            <div class="st-pw-wb-bind-row">
              <span class="st-pw-field-label">主世界书</span>
              <select id="st_pw_primary_book_select" class="text_pole st-pw-flex-select">
                <option value="">— 未绑定 —</option>
                ${c.map(I=>`<option value="${_(I)}" ${$===I?"selected":""}>${C(I)}</option>`).join("")}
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
                ${c.filter(I=>I!==$&&!y.extraWorldbooks.some(R=>R.name===I)).map(I=>`<option value="${_(I)}">${C(I)}</option>`).join("")}
              </select>
              <button type="button" id="st_pw_add_extra_book_btn" class="menu_button st-pw-mini-btn">添加</button>
            </div>

            ${y.extraWorldbooks.length>0?`
                  <div class="st-pw-compact-rows">
                    ${y.extraWorldbooks.map((I,R)=>`
                          <div class="st-pw-compact-row ${I.enabled?"":"is-disabled"}" data-idx="${R}">
                            <input type="checkbox" class="st-pw-toggle-extra-book" data-idx="${R}" ${I.enabled?"checked":""} />
                            <span class="st-pw-row-main-text">${C(I.name)}</span>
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
    <div class="st-pw-block ${P?"is-block-collapsed":""}">
      <div class="st-pw-block-header">
        ${Pt("right:traits",`随身设定 (${j}/${y.traits.length})`,`${j}/${y.traits.length} 启用${y.note?" · 有备注":""}`)}
        ${P?"":'<button type="button" id="st_pw_add_trait_btn" class="menu_button st-pw-mini-btn">+ 添加设定</button>'}
      </div>
      ${P?"":`
            ${y.traits.length===0?'<div class="st-pw-muted-hint">可添加随该 User 独立开关的补充设定片段（支持常驻或关键词触发）。</div>':`
                  <div class="st-pw-compact-rows">
                    ${y.traits.map((I,R)=>{const J=n.expandedTraitIdx===R,B=I.triggerMode==="keyword";return`
                          <div class="st-pw-trait-row ${I.enabled?"":"is-disabled"}" data-idx="${R}">
                            <div class="st-pw-compact-row">
                              <input type="checkbox" class="st-pw-trait-enable" data-idx="${R}" ${I.enabled?"checked":""} />
                              <button type="button" class="st-pw-mode-tag ${B?"is-keyword":"is-constant"} st-pw-trait-toggle-mode" data-idx="${R}" title="点击切换常驻 / 关键词">
                                <span class="st-pw-dot"></span>${B?"关键词":"常驻"}
                              </button>
                              <span class="st-pw-row-main-text st-pw-trait-expand" data-idx="${R}">
                                ${C(I.title||`设定 #${R+1}`)}
                                ${B&&I.keywords?`<small class="st-pw-muted"> (${C(I.keywords)})</small>`:""}
                              </span>
                              <button type="button" class="st-pw-icon-btn st-pw-trait-expand" data-idx="${R}">
                                <i class="fa-solid fa-chevron-${J?"up":"down"}"></i>
                              </button>
                              <button type="button" class="st-pw-icon-btn st-pw-trait-delete" data-idx="${R}" title="删除">
                                <i class="fa-solid fa-xmark"></i>
                              </button>
                            </div>
                            ${J?`
                                  <div class="st-pw-trait-editor">
                                    <div class="st-pw-form-grid">
                                      <input type="text" class="text_pole st-pw-trait-title" data-idx="${R}" placeholder="标题" value="${_(I.title)}" />
                                      <input type="text" class="text_pole st-pw-trait-keywords" data-idx="${R}" placeholder="触发关键词（逗号分隔，仅关键词模式生效）" value="${_(I.keywords||"")}" />
                                    </div>
                                    <textarea class="text_pole st-pw-trait-content" data-idx="${R}" rows="4" placeholder="设定内容…">${C(I.content||"")}</textarea>
                                  </div>
                                `:""}
                          </div>
                        `}).join("")}
                  </div>
                `}
            <div class="st-pw-inline-note-row">
              <input type="text" id="st_pw_private_note" class="text_pole" placeholder="私密备注（仅自己可见，不发给 AI）…" value="${_(y.note)}" />
            </div>
          `}
    </div>
  `;if(w.childElementCount>0&&U===n.lastRightRenderedHtml)return;const K=h?h.scrollTop:0,nt=b?b.scrollTop:0,st=w.offsetHeight;st>0&&(w.style.minHeight=`${st}px`),n.lastRightRenderedHtml=U,w.innerHTML=U,Rt(w),w.querySelector(".st-pw-native-wardrobe-btn")?.addEventListener("click",()=>{ke(p.avatarId)}),Ve(w,p,o),b&&(b.scrollTop=nt),h&&(h.scrollTop=K),requestAnimationFrame(()=>{w.style.minHeight="",h&&Math.abs(h.scrollTop-K)>2&&(h.scrollTop=K)})}function O(){fe();const t=tt().find(s=>s.isActive),e=document.querySelector("#st_pw_drawer_active_user"),a=document.querySelector("#st_pw_drawer_primary_book"),r=document.querySelector("#st_pw_drawer_extra_summary");if(e){const s=t?rt(t.meta):[];e.textContent=t?`${t.name}${s.length?` (${s.join(" / ")})`:""}`:"未检测到"}if(a&&(a.textContent=t?.lorebook||"未绑定"),r){const s=t?t.meta.extraWorldbooks.filter(l=>l.enabled).length:0,o=t?t.meta.traits.filter(l=>l.enabled).length:0;r.textContent=`${s} 附加书 · ${o} 随身设定`}Ct(),Ht()}function ks(t,{isBoundToChar:e=!1,isHighlighted:a=!1,showUnlinkBtn:r=!1,selectedAvatarId:s=""}={}){const o=t.meta.extraWorldbooks.filter(i=>i.enabled).length,l=t.meta.traits.filter(i=>i.enabled).length,c=Array.isArray(t.meta.presets)?t.meta.presets:[],u=Ut(t.avatarId),m=u.charCount>0||u.chatCount>0||u.durationMs>0,f=jt(t.avatarId),g=s&&s===t.avatarId;return`
    <div class="st-pw-persona-item st-pw-picker-card ${g?"is-selected":""} ${t.isActive?"is-active-user":""}" data-avatar-id="${_(t.avatarId)}">
      <img class="st-pw-item-avatar b-loaded loaded" src="${_(t.avatarUrl)}" data-real-src="${_(t.avatarUrl)}" data-no-lazy="1" data-loaded="true" data-avatar-id="${_(t.avatarId)}" data-fallback-src="${_(f)}" decoding="async" alt="" />
      <div class="st-pw-item-main">
        <div class="st-pw-item-title-line">
          <span class="st-pw-item-name">${C(t.name)}</span>
          ${la(t.meta)}
          ${a?'<span class="st-pw-tiny-tag st-pw-used-tag" title="本聊天档内曾使用过此 User">本档曾用</span>':""}
          ${t.isActive?'<span class="st-pw-tiny-tag">当前</span>':""}
        </div>
        <div class="st-pw-item-sub-line">
          ${t.lorebook?`<span class="st-pw-item-book">${C(t.lorebook)}</span>`:'<span class="st-pw-muted">未绑书</span>'}
          ${o?`<span>+${o}书</span>`:""}
          ${l?`<span>· ${l}设定</span>`:""}
          ${m?`<span class="st-pw-usage-badge">· ${u.charCount}角/${u.chatCount}档/${Pe(u.durationMs)}</span>`:""}
          ${t.meta.note?`<span class="st-pw-muted">· ${C(t.meta.note)}</span>`:""}
        </div>
        ${c.length>0?`
              <div class="st-pw-picker-preset-row">
                ${c.map(i=>`
                      <button type="button" class="st-pw-picker-preset-pill ${t.meta.activePresetId===i.id?"is-active-preset":""}" data-avatar-id="${_(t.avatarId)}" data-preset-id="${_(i.id)}" title="选用此 User 并立即切换至状态快照「${_(i.name)}」">
                        <i class="fa-solid fa-bolt"></i> ${C(i.name)}
                      </button>
                    `).join("")}
              </div>
            `:""}
      </div>
      <div class="st-pw-item-actions">
        <button type="button" class="st-pw-fav-btn ${t.meta.favorite?"is-fav":""}" data-avatar-id="${_(t.avatarId)}" title="收藏">
          <i class="fa-${t.meta.favorite?"solid":"regular"} fa-star"></i>
        </button>
        ${r&&e?`
              <button type="button" class="st-pw-icon-btn st-pw-picker-unlink-one" data-avatar-id="${_(t.avatarId)}" title="从当前角色移出此绑定">
                <i class="fa-solid fa-link-slash"></i>
              </button>
            `:""}
        <button type="button" class="menu_button st-pw-mini-btn ${g?"st-pw-primary-btn":""} st-pw-picker-choose-btn" data-avatar-id="${_(t.avatarId)}">
          ${g?"✓ 已选":"选用"}
        </button>
      </div>
    </div>
  `}function Qe(t,{title:e="选择本次聊天 User 人设",subtitle:a="",currentChar:r=null,connectedIds:s=[],highlightedIds:o=new Set,selectedAvatarId:l="",compactEmbed:c=!1,hasRemoveAllBtn:u=!1,onSelect:m=null,onKeepCurrent:f=null,onRemoveAll:g=null,onOpenWardrobe:i=null}={}){if(!t)return;const d=V(),p=String(r?.name||"").trim();let h="",b=!1,v=new Set(n.collapsedSections);const w=L=>{const T=new Set(s.filter(Boolean));if(p){const E=p.toLowerCase();for(const P of L)P.meta.boundCharacters.some(M=>M.toLowerCase()===E)&&T.add(P.avatarId)}return T},y=tt();let $=w(y).size>0?"char_bound":"all";function k(){const L=tt(),T=L.find(A=>A.isActive)||null,E=w(L),{customGroups:P}=ie(L),M=d.sortBy||"default",j=d.viewMode||"standard",Q=h.trim().toLowerCase(),F=ge(P);$==="char_bound"&&E.size===0&&($="all"),$.startsWith("group:")&&!P.some(A=>A.id===$)&&($=E.size>0?"char_bound":"all"),$.startsWith("gparent:")&&!F.some(A=>A.kind==="parent"&&A.sectionId===$)&&($=E.size>0?"char_bound":"all");const U=L.filter(A=>A.meta.favorite).length,K=L.filter(A=>{const D=Ut(A.avatarId);return D.chatCount>0||D.durationMs>0}).length,nt=document.activeElement&&t.contains(document.activeElement)&&document.activeElement.classList.contains("st-pw-picker-search"),st=nt?document.activeElement.selectionStart:null,I=t.querySelector(".st-pw-picker-list"),R=I?I.scrollTop:0;let J="";const B=A=>ks(A,{isBoundToChar:E.has(A.avatarId),isHighlighted:o.has(A.avatarId),showUnlinkBtn:!!p,selectedAvatarId:l});if($==="char_bound"){const A=lt(L.filter(D=>E.has(D.avatarId)&&mt(D,Q)),M);J=A.length?`<div class="st-pw-flat-list-body">${A.map(B).join("")}</div>`:'<div class="st-pw-empty-state">无匹配的绑定人设，可切换上方「全部」或分组标签选用其他 User</div>'}else if($==="fav"){const A=lt(L.filter(D=>D.meta.favorite&&mt(D,Q)),M);J=A.length?`<div class="st-pw-flat-list-body">${A.map(B).join("")}</div>`:'<div class="st-pw-empty-state">暂无收藏的 User</div>'}else if($==="chatted"){const A=lt(L.filter(D=>{const z=Ut(D.avatarId);return(z.chatCount>0||z.durationMs>0)&&mt(D,Q)}),M);J=A.length?`<div class="st-pw-flat-list-body">${A.map(B).join("")}</div>`:'<div class="st-pw-empty-state">暂无有聊天记录的 User</div>'}else if($.startsWith("gparent:")){const A=$.slice(8),D=lt(L.filter(z=>rt(z.meta).some(W=>at(W).parent===A)&&mt(z,Q)),M);J=D.length?`<div class="st-pw-flat-list-body">${D.map(B).join("")}</div>`:'<div class="st-pw-empty-state">该大类下无匹配 User</div>'}else if($.startsWith("group:")){const A=P.find(z=>z.id===$),D=lt((A?A.members:[]).filter(z=>mt(z,Q)),M);J=D.length?`<div class="st-pw-flat-list-body">${D.map(B).join("")}</div>`:'<div class="st-pw-empty-state">该分组下无匹配 User</div>'}else if(!Q&&P.length>0){const A=[];if(E.size>0&&p){const W=`picker_char:${p}`,et=v.has(W),ct=lt(L.filter(it=>E.has(it.avatarId)),M);A.push(`
            <div class="st-pw-folder-section" data-section-id="${_(W)}">
              <div class="st-pw-folder-header">
                <div class="st-pw-folder-title-wrap st-pw-picker-folder-toggle" data-section-id="${_(W)}">
                  <i class="fa-solid fa-chevron-${et?"right":"down"} st-pw-folder-arrow"></i>
                  <i class="fa-solid fa-user-tag st-pw-folder-icon"></i>
                  <span class="st-pw-folder-name">${C(p)}（当前角色绑定）</span>
                  <span class="st-pw-folder-count">${ct.length}</span>
                </div>
              </div>
              ${et?"":`<div class="st-pw-folder-body">${ct.map(B).join("")}</div>`}
            </div>
          `)}for(const W of F)if(W.kind==="leaf"){const et=W.group,ct=v.has(et.id),it=lt(et.members,M);if(it.length===0)continue;A.push(`
              <div class="st-pw-folder-section" data-section-id="${_(et.id)}">
                <div class="st-pw-folder-header">
                  <div class="st-pw-folder-title-wrap st-pw-picker-folder-toggle" data-section-id="${_(et.id)}">
                    <i class="fa-solid fa-chevron-${ct?"right":"down"} st-pw-folder-arrow"></i>
                    <i class="fa-${et.isSameNameGroup?"solid fa-user-group":"regular fa-folder"} st-pw-folder-icon"></i>
                    <span class="st-pw-folder-name">${C(et.name)}</span>
                    <span class="st-pw-folder-count">${it.length}</span>
                    ${et.isSameNameGroup?'<span class="st-pw-tiny-tag st-pw-samename-tag">同名</span>':""}
                  </div>
                </div>
                ${ct?"":`<div class="st-pw-folder-body">${it.map(B).join("")}</div>`}
              </div>
            `)}else{if(W.uniqueCount===0)continue;const et=v.has(W.sectionId),ct=W.directGroup?lt(W.directGroup.members,M):[],it=W.children.map(wt=>{const pt=lt(wt.group.members,M);if(pt.length===0)return"";const Yt=v.has(wt.group.id);return`
                  <div class="st-pw-folder-section st-pw-subfolder-section" data-section-id="${_(wt.group.id)}">
                    <div class="st-pw-folder-header">
                      <div class="st-pw-folder-title-wrap st-pw-picker-folder-toggle" data-section-id="${_(wt.group.id)}">
                        <i class="fa-solid fa-chevron-${Yt?"right":"down"} st-pw-folder-arrow"></i>
                        <i class="fa-solid fa-folder-tree st-pw-folder-icon"></i>
                        <span class="st-pw-folder-name">${C(wt.childName)}</span>
                        <span class="st-pw-folder-count">${pt.length}</span>
                      </div>
                    </div>
                    ${Yt?"":`<div class="st-pw-folder-body">${pt.map(B).join("")}</div>`}
                  </div>
                `}).filter(Boolean).join("");A.push(`
              <div class="st-pw-folder-section st-pw-parent-folder-section" data-section-id="${_(W.sectionId)}">
                <div class="st-pw-folder-header st-pw-parent-folder-header">
                  <div class="st-pw-folder-title-wrap st-pw-picker-folder-toggle" data-section-id="${_(W.sectionId)}">
                    <i class="fa-solid fa-chevron-${et?"right":"down"} st-pw-folder-arrow"></i>
                    <i class="fa-solid fa-folder${et?"":"-open"} st-pw-folder-icon"></i>
                    <span class="st-pw-folder-name">${C(W.parentName)}</span>
                    <span class="st-pw-folder-count">${W.uniqueCount}</span>
                    <span class="st-pw-tiny-tag">${W.children.length}子组</span>
                  </div>
                </div>
                ${et?"":`
                      ${ct.length?`<div class="st-pw-folder-body">${ct.map(B).join("")}</div>`:""}
                      <div class="st-pw-subfolders-wrap">${it}</div>
                    `}
              </div>
            `)}const D=new Set(P.flatMap(W=>W.members.map(et=>et.avatarId))),z=lt(L.filter(W=>!D.has(W.avatarId)&&!E.has(W.avatarId)),M);if(z.length>0){const W=v.has("picker_ungrouped");A.push(`
            <div class="st-pw-folder-section" data-section-id="picker_ungrouped">
              <div class="st-pw-folder-header">
                <div class="st-pw-folder-title-wrap st-pw-picker-folder-toggle" data-section-id="picker_ungrouped">
                  <i class="fa-solid fa-chevron-${W?"right":"down"} st-pw-folder-arrow"></i>
                  <span class="st-pw-folder-name st-pw-muted">其他未分组</span>
                  <span class="st-pw-folder-count">${z.length}</span>
                </div>
              </div>
              ${W?"":`<div class="st-pw-folder-body">${z.map(B).join("")}</div>`}
            </div>
          `)}J=A.length?A.join(""):'<div class="st-pw-empty-state">暂无人设</div>'}else{const A=lt(L.filter(D=>mt(D,Q)),M);J=A.length?`<div class="st-pw-flat-list-body">${A.map(B).join("")}</div>`:'<div class="st-pw-empty-state">无匹配人设</div>'}if(t.innerHTML=`
      <div class="st-pw-picker-wrap ${c?"is-compact-embed":""}">
        ${c?"":`
              <div class="st-pw-picker-header">
                <div class="st-pw-picker-title-group">
                  ${r?.avatarUrl?`<img class="st-pw-picker-char-avatar" src="${_(r.avatarUrl)}" alt="" onerror="this.style.display='none'" />`:'<i class="fa-solid fa-masks-theater st-pw-picker-icon"></i>'}
                  <div class="st-pw-picker-titles">
                    <div class="st-pw-picker-main-title">${C(e)}</div>
                    <div class="st-pw-picker-sub-title">
                      ${a?`${C(a)} · `:""}当前使用：<strong>${C(T?.name||"无")}</strong>
                    </div>
                  </div>
                </div>
              </div>
            `}

        <div class="st-pw-picker-toolbar">
          <input type="text" class="text_pole st-pw-picker-search" placeholder="搜索 User、分组、标签、世界书…" value="${_(h)}" autocomplete="off" />
          <select class="text_pole st-pw-sort-select st-pw-picker-sort" title="排序方式">
            <option value="default" ${M==="default"?"selected":""}>排序：默认</option>
            <option value="recent" ${M==="recent"?"selected":""}>排序：最近使用</option>
            <option value="duration" ${M==="duration"?"selected":""}>排序：聊天时长</option>
            <option value="chats" ${M==="chats"?"selected":""}>排序：聊天档数</option>
            <option value="fav" ${M==="fav"?"selected":""}>排序：收藏优先</option>
            <option value="name" ${M==="name"?"selected":""}>排序：名称 A-Z</option>
          </select>
          <div class="st-pw-view-seg" role="group" aria-label="视图切换">
            <button type="button" class="st-pw-view-seg-btn ${j==="standard"?"active":""}" data-view-mode="standard" title="标准双行视图"><i class="fa-solid fa-bars"></i></button>
            <button type="button" class="st-pw-view-seg-btn ${j==="compact"?"active":""}" data-view-mode="compact" title="紧凑单行视图"><i class="fa-solid fa-grip-lines"></i></button>
            <button type="button" class="st-pw-view-seg-btn ${j==="grid"?"active":""}" data-view-mode="grid" title="头像宫格视图"><i class="fa-solid fa-border-all"></i></button>
          </div>
        </div>

        <div class="st-pw-group-tabs st-pw-picker-tabs">
          ${E.size>0?`
                <button type="button" class="st-pw-filter-pill ${$==="char_bound"?"active":""}" data-picker-tab="char_bound">
                  <i class="fa-solid fa-star"></i> 当前角色绑定 (${E.size})
                </button>
              `:""}
          <button type="button" class="st-pw-filter-pill ${$==="all"?"active":""}" data-picker-tab="all">
            全部 (${L.length})
          </button>
          ${K>0?`<button type="button" class="st-pw-filter-pill ${$==="chatted"?"active":""}" data-picker-tab="chatted">已聊过 (${K})</button>`:""}
          ${U>0?`<button type="button" class="st-pw-filter-pill ${$==="fav"?"active":""}" data-picker-tab="fav">收藏 (${U})</button>`:""}
          ${F.length<=3&&P.length<=4?F.map(A=>A.kind==="parent"?`
                        <button type="button" class="st-pw-filter-pill ${$===A.sectionId?"active":""}" data-picker-tab="${_(A.sectionId)}">
                          <i class="fa-solid fa-folder-open"></i> ${C(A.parentName)} (${A.uniqueCount})
                        </button>
                      `:`
                        <button type="button" class="st-pw-filter-pill ${$===A.group.id?"active":""}" data-picker-tab="${_(A.group.id)}">
                          ${C(A.group.name)} (${A.group.members.length})
                        </button>
                      `).join(""):`
                <select class="text_pole st-pw-char-filter-select st-pw-picker-group-select ${$.startsWith("group:")||$.startsWith("gparent:")?"is-active-select":""}">
                  <option value="all">按分组筛选 (${P.length})…</option>
                  ${F.map(A=>{if(A.kind==="leaf")return`<option value="${_(A.group.id)}" ${$===A.group.id?"selected":""}>📁 ${C(A.group.name)} (${A.group.members.length})</option>`;const D=`<option value="${_(A.sectionId)}" ${$===A.sectionId?"selected":""}>📁 ${C(A.parentName)} · 全部 (${A.uniqueCount})</option>`,z=A.children.map(W=>`<option value="${_(W.group.id)}" ${$===W.group.id?"selected":""}>　├ 📂 ${C(W.childName)} (${W.group.members.length})</option>`).join("");return D+z}).join("")}
                </select>
              `}
        </div>

        <div class="st-pw-persona-list st-pw-picker-list is-view-${_(j)}">
          ${J}
        </div>

        <div class="st-pw-picker-footer">
          <div class="st-pw-picker-footer-left">
            ${p?`
                  <label class="st-pw-picker-bind-chk" title="勾选后，若从「全部」或其他分组选用了尚未绑定此角色的 User，会自动将其加入「${_(p)}」的角色组">
                    <input type="checkbox" class="st-pw-picker-auto-bind" ${b?"checked":""} />
                    <span>顺便绑到「${C(p)}」</span>
                  </label>
                `:""}
          </div>
          ${c?"":`
                <div class="st-pw-picker-footer-btns">
                  ${u&&E.size>0?'<button type="button" class="menu_button st-pw-mini-btn st-pw-picker-remove-all-btn">清空此卡绑定</button>':""}
                  <button type="button" class="menu_button st-pw-mini-btn st-pw-picker-open-wardrobe-btn">
                    <i class="fa-solid fa-id-card-clip"></i> 打开人设管理
                  </button>
                  <button type="button" class="menu_button st-pw-mini-btn st-pw-primary-btn st-pw-picker-keep-btn">
                    保持当前 (${C(T?.name||"不切换")})
                  </button>
                </div>
              `}
        </div>
      </div>
    `,Rt(t),nt){const A=t.querySelector(".st-pw-picker-search");A&&(A.focus({preventScroll:!0}),typeof st=="number"&&A.setSelectionRange(st,st))}const _t=t.querySelector(".st-pw-picker-list");_t&&R>0&&(_t.scrollTop=R);const gt=t.querySelector(".st-pw-picker-search");gt?.addEventListener("keydown",A=>{A.key==="Enter"&&(A.preventDefault(),A.stopPropagation())});let Z=!1;gt?.addEventListener("compositionstart",()=>{Z=!0}),gt?.addEventListener("compositionend",A=>{Z=!1,h=A.target.value,k()}),gt?.addEventListener("input",A=>{h=A.target.value,!(Z||A.isComposing)&&k()}),t.querySelector(".st-pw-picker-sort")?.addEventListener("change",A=>{d.sortBy=A.target.value||"default",A.target.blur?.(),q(),N(),k()}),t.querySelectorAll(".st-pw-view-seg-btn[data-view-mode]").forEach(A=>{A.addEventListener("click",D=>{D.stopPropagation(),d.viewMode=A.getAttribute("data-view-mode")||"standard",q(),N(),k()})}),t.querySelectorAll("[data-picker-tab]").forEach(A=>{A.addEventListener("click",D=>{D.stopPropagation(),$=A.getAttribute("data-picker-tab")||"all",k()})}),t.querySelector(".st-pw-picker-group-select")?.addEventListener("change",A=>{$=A.target.value||"all",A.target.blur?.(),k()}),t.querySelectorAll(".st-pw-picker-folder-toggle").forEach(A=>{A.addEventListener("click",D=>{D.stopPropagation();const z=A.getAttribute("data-section-id");z&&(v.has(z)?v.delete(z):v.add(z),k())})}),t.querySelector(".st-pw-picker-auto-bind")?.addEventListener("change",A=>{b=!!A.target.checked}),t.querySelectorAll(".st-pw-fav-btn").forEach(A=>{A.addEventListener("click",D=>{D.stopPropagation();const z=A.getAttribute("data-avatar-id");if(!z)return;const W=ot(z);W.favorite=!W.favorite,q(),N(),k()})}),t.querySelectorAll(".st-pw-picker-unlink-one").forEach(A=>{A.addEventListener("click",async D=>{D.stopPropagation();const z=A.getAttribute("data-avatar-id");!z||!p||(await Vt(z,p),k())})}),t.querySelectorAll(".st-pw-picker-preset-pill").forEach(A=>{A.addEventListener("click",async D=>{D.stopPropagation();const z=A.getAttribute("data-avatar-id"),W=A.getAttribute("data-preset-id")||"";z&&await m?.({avatarId:z,presetId:W,autoBind:b})})}),t.querySelectorAll(".st-pw-picker-card").forEach(A=>{A.addEventListener("click",async D=>{if(D.target.closest(".st-pw-fav-btn")||D.target.closest(".st-pw-picker-unlink-one")||D.target.closest(".st-pw-picker-preset-pill"))return;D.stopPropagation();const z=A.getAttribute("data-avatar-id");z&&await m?.({avatarId:z,presetId:"",autoBind:b})})}),t.querySelector(".st-pw-picker-keep-btn")?.addEventListener("click",A=>{A.stopPropagation(),f?.()}),t.querySelector(".st-pw-picker-remove-all-btn")?.addEventListener("click",A=>{A.stopPropagation(),g?.()}),t.querySelector(".st-pw-picker-open-wardrobe-btn")?.addEventListener("click",A=>{A.stopPropagation(),i?.()})}k()}async function pe({avatarId:t,presetId:e="",autoBind:a=!1,charName:r="",lockToChatIfEnabled:s=!0}={}){if(t){if(await vt(),a&&r&&await It(t,r,{skipRefresh:!0}),await ce(t,{allowChatAutoLock:s}),e){const o=tt().find(l=>l.avatarId===t);o&&await $e(o,e)}if(s)try{const o=G();typeof n.hostPersonasModule?.lockPersona=="function"?await n.hostPersonasModule.lockPersona("chat"):typeof n.hostPersonasModule?.setPersonaLockState=="function"?await n.hostPersonasModule.setPersonaLockState(!0,"chat"):o.chatMetadata&&typeof o.chatMetadata=="object"&&(o.chatMetadata.persona=t,o.saveMetadataDebounced?.()),o.chatMetadata&&typeof o.chatMetadata=="object"&&!o.chatMetadata.persona&&(o.chatMetadata.persona=t,o.saveMetadataDebounced?.())}catch{}N(),O()}}function ue(t){let e=null,a,r=!1;try{e=G().powerUserSettings||globalThis.power_user,e&&e.default_persona&&(a=e.default_persona,r=!0,e.default_persona=null)}catch{}const s=()=>{r&&e&&!e.default_persona&&(e.default_persona=a)};try{const l=(G()?.Popup||n.hostPopupModule?.Popup)?.util?.popups?.find(c=>c?.dlg===t);if(l&&typeof l.complete=="function"){Promise.resolve(l.complete(null)).finally(()=>{setTimeout(s,35)});return}}catch{}const o=t.querySelector(".popup-button-ok");if(o)o.click();else try{t.close?.()}catch{}setTimeout(s,35)}function As(t){if(!(t instanceof HTMLElement)||t.dataset.stPwTaken==="1"||!V().takeoverChatPersonaSelector)return;const e=t.querySelector(".popup-content"),a=e?.querySelector(".persona-list.avatars_inline");if(!e||!a)return;t.dataset.stPwTaken="1";const r=new Map,s=new Set;if(a.querySelectorAll('.avatar[data-type="persona"][data-pid]').forEach(f=>{const g=String(f.getAttribute("data-pid")||"").trim();g&&(r.set(g,f),f.classList.contains("is_active")&&s.add(g))}),n.pendingNewChatPersonaChoice&&n.pendingNewChatPersonaChoice.confirmed&&n.pendingNewChatPersonaChoice.suppressPopupUntil>Date.now()){const f=n.pendingNewChatPersonaChoice;f.consumedByPopup=!0,n.pendingNewChatPersonaChoice=null,t.style.display="none",t.style.opacity="0",t.style.pointerEvents="none",setTimeout(async()=>{f.autoBind&&f.charName&&await It(f.avatarId,f.charName,{skipRefresh:!0});const g=r.get(f.avatarId);g?(g.click(),setTimeout(async()=>{if(ot(f.avatarId).lastUsedAt=Date.now(),f.presetId&&!f.appliedFallback){const i=tt().find(d=>d.avatarId===f.avatarId);i&&await $e(i,f.presetId)}q(),O()},50)):(ue(t),f.appliedFallback||setTimeout(async()=>{await pe({avatarId:f.avatarId,presetId:f.presetId,autoBind:!1,charName:f.charName,lockToChatIfEnabled:!0})},40))},0);return}const o=Lt(),l=t.querySelector('.popup-controls .popup-button-custom[data-result="2"]'),c=e.querySelector("h3")?.textContent?.trim()||"";t.classList.add("st-pw-chat-picker-dialog"),Array.from(e.children).forEach(f=>{f instanceof HTMLElement&&(f.style.display="none")});const u=document.createElement("div");u.className="st-pw-chat-picker-host",u.addEventListener("mousedown",f=>f.stopPropagation()),u.addEventListener("touchstart",f=>f.stopPropagation(),{passive:!0}),e.appendChild(u);const m=o?.name?`为「${o.name}」选择聊天 User`:c||"选择聊天 User 人设";Qe(u,{title:m,subtitle:r.size>0?`已关联 ${r.size} 套人设，也可切到全部分组任选`:"",currentChar:o,connectedIds:[...r.keys()],highlightedIds:s,hasRemoveAllBtn:!!l,onSelect:async({avatarId:f,presetId:g,autoBind:i})=>{i&&o?.name&&await It(f,o.name,{skipRefresh:!0});const d=r.get(f);d?(d.click(),setTimeout(async()=>{try{if(ot(f).lastUsedAt=Date.now(),g){const p=tt().find(h=>h.avatarId===f);p&&await $e(p,g)}q(),O()}catch{}},60)):(ue(t),setTimeout(async()=>{await pe({avatarId:f,presetId:g,autoBind:!1,charName:o?.name||"",lockToChatIfEnabled:!0})},40))},onKeepCurrent:()=>{ue(t)},onRemoveAll:async()=>{if(o?.name){const f=o.name.toLowerCase();for(const g of tt())g.meta.boundCharacters.some(i=>i.toLowerCase()===f)&&(g.meta.boundCharacters=g.meta.boundCharacters.filter(i=>i.toLowerCase()!==f));q(),N()}l?l.click():ue(t),setTimeout(()=>O(),50)},onOpenWardrobe:()=>{ue(t),setTimeout(()=>Kt(),40)}})}function Cs(t){if(!(t instanceof HTMLElement)||t.dataset.stPwNewChatEnhanced==="1"||!V().takeoverChatPersonaSelector)return;const e=t.querySelector("#del_chat_checkbox"),a=t.querySelector(".popup-content");if(!e||!a)return;t.dataset.stPwNewChatEnhanced="1",n.pendingNewChatPersonaChoice=null;const r=Lt();let s=!1,o="",l="",c=!1;const u=document.createElement("div");u.className="st-pw-newchat-inline-box",u.addEventListener("mousedown",f=>f.stopPropagation()),u.addEventListener("touchstart",f=>f.stopPropagation(),{passive:!0}),a.appendChild(u),t.querySelector(".popup-button-ok")?.addEventListener("click",()=>{o&&(n.pendingNewChatPersonaChoice={avatarId:o,presetId:l,autoBind:c,charName:r?.name||"",confirmed:!0,consumedByPopup:!1,appliedFallback:!1,suppressPopupUntil:Date.now()+5e3})},!0),t.querySelector(".popup-button-cancel")?.addEventListener("click",()=>{n.pendingNewChatPersonaChoice=null}),t.addEventListener("cancel",()=>{n.pendingNewChatPersonaChoice=null});function m(){const f=tt(),g=f.find(h=>h.isActive)||f[0]||null,i=o&&f.find(h=>h.avatarId===o)||g,d=l&&i?(i.meta?.presets||[]).find(h=>h.id===l):null,p=r?.name?f.filter(h=>h.meta.boundCharacters.some(b=>b.toLowerCase()===r.name.toLowerCase())).length:0;if(t.classList.toggle("st-pw-newchat-expanded-dialog",s),u.innerHTML=`
      <div class="st-pw-newchat-bar ${o?"has-explicit-choice":""}">
        <div class="st-pw-newchat-cur">
          ${i?`<img class="st-pw-newchat-avatar b-loaded loaded" src="${_(i.avatarUrl)}" data-avatar-id="${_(i.avatarId)}" data-fallback-src="${_(jt(i.avatarId))}" alt="" />`:""}
          <div class="st-pw-newchat-info">
            <div class="st-pw-newchat-label">
              ${o?"已选新档 User：":"新聊天 User："}<strong>${C(i?.name||"默认")}</strong>
              ${d?`<span class="st-pw-tiny-tag">⚡ ${C(d.name)}</span>`:""}
            </div>
            <div class="st-pw-newchat-sub">
              ${!o&&p>=2?`该角色绑有 ${p} 套人设（点确定后将弹出人设选择，也可在此提前选定）`:i?.lorebook?`主世界书：${C(i.lorebook)}`:"可点右侧按分组切换新档人设"}
            </div>
          </div>
        </div>
        <button type="button" class="menu_button st-pw-mini-btn st-pw-newchat-toggle-btn">
          <i class="fa-solid fa-id-card-clip"></i> ${s?"收起列表 ▴":"按分组选人设 ▾"}
        </button>
      </div>
      ${s?'<div class="st-pw-newchat-picker-mount"></div>':""}
    `,Rt(u),u.querySelector(".st-pw-newchat-toggle-btn")?.addEventListener("click",h=>{h.stopPropagation(),s=!s,m()}),s){const h=u.querySelector(".st-pw-newchat-picker-mount");Qe(h,{currentChar:r,selectedAvatarId:o||g?.avatarId||"",compactEmbed:!0,onSelect:async({avatarId:b,presetId:v,autoBind:w})=>{o=b,l=v||"",c=!!w,s=!1,m()}})}}m()}function Es(t,e=[]){let a=document.querySelector("#st_pw_chat_picker_modal");a||(a=document.createElement("div"),a.id="st_pw_chat_picker_modal",a.className="st-pw-modal-backdrop",document.body.appendChild(a)),Ft(a),a.classList.remove("st-pw-hidden"),a.innerHTML=`
    <div class="st-pw-wb-dialog st-pw-standalone-picker-dialog" role="dialog" aria-modal="true">
      <div class="st-pw-chat-picker-host"></div>
    </div>
  `;const r=a.querySelector(".st-pw-chat-picker-host");Qe(r,{title:t?.name?`为「${t.name}」选择本次聊天 User`:"选择聊天 User 人设",subtitle:e.length>0?`检测到 ${e.length} 套关联人设`:"",currentChar:t,connectedIds:e.map(s=>s.avatarId),onSelect:async({avatarId:s,presetId:o,autoBind:l})=>{a.classList.add("st-pw-hidden"),await pe({avatarId:s,presetId:o,autoBind:l,charName:t?.name||"",lockToChatIfEnabled:!0})},onKeepCurrent:()=>{a.classList.add("st-pw-hidden")},onOpenWardrobe:()=>{a.classList.add("st-pw-hidden"),Kt()}})}function qa(t){t instanceof HTMLElement&&t.matches?.("dialog.popup")&&(t.querySelector(".persona-list.avatars_inline")?As(t):t.querySelector("#del_chat_checkbox")&&Cs(t))}function Ls(){if(n.popupObserver||typeof MutationObserver!="function"||!document.body)return;try{document.querySelectorAll("dialog.popup").forEach(e=>qa(e))}catch{}const t=new MutationObserver(e=>{for(const a of e)for(const r of a.addedNodes||[])r instanceof HTMLElement&&qa(r)});try{t.observe(document.body,{childList:!0}),n.popupObserver=t,n.disposers.push(()=>{t.disconnect(),n.popupObserver=null})}catch{}}function Is(){Wt(),O();const t=V();if(n.pendingNewChatPersonaChoice&&n.pendingNewChatPersonaChoice.confirmed&&n.pendingNewChatPersonaChoice.suppressPopupUntil>Date.now()){const e=n.pendingNewChatPersonaChoice;setTimeout(async()=>{e.consumedByPopup||e.appliedFallback||(e.appliedFallback=!0,await pe({avatarId:e.avatarId,presetId:e.presetId,autoBind:e.autoBind,charName:e.charName,lockToChatIfEnabled:!0}))},320);return}try{const e=Lt();if(!e?.name)return;const a=tt().filter(r=>r.meta.boundCharacters.some(s=>s.toLowerCase()===e.name.toLowerCase()));if(typeof n.hostPersonasModule?.setCharacterDedicatedPersonaEntries=="function"&&a.length>=1){const r=G();if(a.length>=2&&e.avatar){const c=(r.characters||[]).find(u=>u?.avatar===e.avatar);c&&oe(c).length>0&&n.hostPersonasModule.setCharacterDedicatedPersonaEntries(e.avatar,[],{restoreRemovedToGlobal:!0}).catch(()=>{})}const s=(Array.isArray(r.chat)?r.chat:[]).some(c=>c?.is_user),o=!!r.chatMetadata?.persona,l=`${e.avatar||e.name}::${r.chatId||""}`;if(!s&&!o&&n.lastLukerPromptedChatKey!==l){if(a.length>=2&&t.takeoverChatPersonaSelector){n.lastLukerPromptedChatKey=l,setTimeout(()=>{document.querySelector("dialog.st-pw-chat-picker-dialog[open]")||Es(e,a)},90);return}if(a.length===1&&t.autoSwitchOnCharacterChat){n.lastLukerPromptedChatKey=l,setTimeout(()=>{pe({avatarId:a[0].avatarId,charName:e.name,lockToChatIfEnabled:!0})},90);return}}}if(!t.autoSwitchOnCharacterChat)return;if(a.length>0&&!a.some(r=>r.isActive)){const r=a.map(s=>s.name).join(" / ");globalThis.toastr?.info?.(`当前角色「${e.name}」组内有 ${a.length} 套人设：${r}`)}}catch{}}function Ts(){try{const t=G(),{SlashCommandParser:e,SlashCommand:a,SlashCommandArgument:r,ARGUMENT_TYPE:s}=t;if(!e?.addCommandObject||!a?.fromProps||e.commands?.pwardrobe)return;e.addCommandObject(a.fromProps({name:"pwardrobe",aliases:["userwardrobe"],callback:async(o,l)=>{const c=String(l??"").trim();if(!c)return Kt(),"";const u=tt().find(m=>m.name.toLowerCase()===c.toLowerCase()||m.avatarId.toLowerCase()===c.toLowerCase());return u?(await ce(u.avatarId),u.name):(Kt(),"")},unnamedArgumentList:r?.fromProps?[r.fromProps({description:"User 名字（留空打开管理面板）",typeList:s?.STRING?[s.STRING]:["string"],isRequired:!1})]:[],helpString:"<div>打开 User 人设管理，或直接按名字切换当前 User。</div>"}))}catch(t){console.warn(`[${X}] 注册斜杠命令跳过:`,t)}}async function Ma(t){const e=String(t||"").trim();if(!e)return;const a=[`User Avatars/${encodeURIComponent(e)}`];try{const r=G();typeof r.getThumbnailUrl=="function"&&!n.personaThumbnailUnsupported&&a.push(r.getThumbnailUrl("persona",e))}catch{}await Promise.all(a.map(r=>fetch(r,{cache:"reload"}).catch(()=>{})))}function xs(){const t="__TAURITAVERN_HANDLE_BACK__";if(globalThis[t]?._stPwWrapped||!Ie()&&typeof globalThis[t]!="function")return;const e=typeof globalThis[t]=="function"?globalThis[t]:null,a=()=>ra()?e?!!e():!1:$a()?!0:e?!!e():!1;a._stPwWrapped=!0,a._stPwPrev=e,globalThis[t]=a,n.disposers.push(()=>{globalThis[t]===a&&(e?globalThis[t]=e:delete globalThis[t])})}async function Na(){try{const t=G(),e=typeof t.getRequestHeaders=="function"?t.getRequestHeaders():{},a=await fetch("/api/extensions/discover",{method:"GET",headers:e});if(!a.ok)return{found:!1,isGlobal:!1};const r=await a.json();if(!Array.isArray(r))return{found:!1,isGlobal:!1};const s=r.find(o=>o?.name===ea||String(o?.name||"").endsWith(`/${X}`));return{found:!!s,isGlobal:s?.type==="global"}}catch{return{found:!1,isGlobal:!1}}}async function Ps({manual:t=!1}={}){if(n.isCheckingUpdate||n.isUpdatingExtension)return!1;if(!t){if(!V().autoCheckUpdate)return!1;try{globalThis.sessionStorage?.getItem(Zt)==="1"&&(n.updateAvailable=!0,N(),O());const r=Number(globalThis.sessionStorage?.getItem(Ee)||0);if(r>0&&Date.now()-r<Qa)return n.updateAvailable}catch{}}n.isCheckingUpdate=!0,t&&(N(),O());const e=typeof AbortController<"u"?new AbortController:null,a=e?setTimeout(()=>e.abort(),12e3):null;try{const r=await Na();n.updateScopeGlobal=r.isGlobal;const s=G(),o=typeof s.getRequestHeaders=="function"?s.getRequestHeaders():{"Content-Type":"application/json"},l=await fetch("/api/extensions/version",{method:"POST",headers:o,body:JSON.stringify({extensionName:X,global:r.isGlobal}),...e?{signal:e.signal}:{}});if(!l.ok)return t&&globalThis.toastr?.warning?.("无法连接更新检查接口，请确认酒馆网络通畅或在扩展管理中查看"),!1;const c=await l.json();try{globalThis.sessionStorage?.setItem(Ee,String(Date.now()))}catch{}if(!c?.remoteUrl){n.updateAvailable=!1;try{globalThis.sessionStorage?.removeItem(Zt)}catch{}return t&&globalThis.toastr?.info?.("当前为本地文件夹拷贝安装（未绑定 Git 仓库），如需在线一键更新建议通过仓库链接安装"),!1}if(c.isUpToDate===!1){n.updateAvailable=!0,t&&(n.updateDismissedThisSession=!1);try{globalThis.sessionStorage?.setItem(Zt,"1")}catch{}return(t||!n.hasShownAutoUpdateToast)&&(n.hasShownAutoUpdateToast=!0,globalThis.toastr?.info?.("检测到新版本可更新！打开人设栏点顶部「一键更新」即可直接升级。","User 人设管理 · 发现新版本 ✨",{timeOut:8500,onclick:()=>{Kt()}})),!0}n.updateAvailable=!1;try{globalThis.sessionStorage?.removeItem(Zt)}catch{}if(t){const u=c.currentCommitHash?` · ${String(c.currentCommitHash).slice(0,7)}`:"";globalThis.toastr?.success?.(`当前已是最新版本 (v${Va}${u})`)}return!1}catch{return t&&globalThis.toastr?.warning?.("检查更新超时，请稍后再试或前往扩展管理手动更新"),!1}finally{a&&clearTimeout(a),n.isCheckingUpdate=!1,N(),O()}}async function qs(){if(n.isUpdatingExtension)return!1;n.isUpdatingExtension=!0,N(),O();try{const t=await Na(),e=G(),a=typeof e.getRequestHeaders=="function"?e.getRequestHeaders():{"Content-Type":"application/json"},r=await fetch("/api/extensions/update",{method:"POST",headers:a,body:JSON.stringify({extensionName:X,global:t.isGlobal})});if(!r.ok){const s=await r.text().catch(()=>"");return globalThis.toastr?.error?.(`自动更新未完成：${s||r.statusText}（可前往酒馆扩展管理中手动更新）`),!1}n.updateAvailable=!1,n.updateDismissedThisSession=!1;try{globalThis.sessionStorage?.removeItem(Zt),globalThis.sessionStorage?.setItem(Ee,String(Date.now()))}catch{}return await Promise.all(["index.js","style.css","manifest.json"].map(s=>fetch(`/scripts/extensions/${ea}/${s}`,{cache:"reload"}).catch(()=>{}))),n.isUpdatingExtension=!1,N(),O(),await St("更新已完成 ✨","User 人设管理已拉取最新版本并刷新缓存！现在立即重新加载页面使新功能生效吗？")?(q(),location.reload()):globalThis.toastr?.success?.("更新已完成，下次刷新页面后生效"),!0}catch(t){return globalThis.toastr?.error?.(`更新失败：${t?.message||t}`),!1}finally{n.isUpdatingExtension&&(n.isUpdatingExtension=!1,N(),O())}}async function Ua(){if(n.initialized)return;n.initialized=!0,oa(),await sa(),await vt(),await ft(),V(),re(),ne(),Ts(),os(),Ls(),Wt(),O(),ae(450),n.updateCheckTimerId&&clearTimeout(n.updateCheckTimerId),n.updateCheckTimerId=setTimeout(()=>{n.updateCheckTimerId=null},3200);const t=l=>{if(n.lastUserInteractionAt=Date.now(),l.key==="Escape"){if(ra())return;$a()&&l.stopPropagation()}};document.addEventListener("keydown",t),n.disposers.push(()=>document.removeEventListener("keydown",t));const e=()=>{n.lastUserInteractionAt=Date.now()};document.addEventListener("mousedown",e,{passive:!0}),document.addEventListener("touchstart",e,{passive:!0}),n.disposers.push(()=>{document.removeEventListener("mousedown",e),document.removeEventListener("touchstart",e)});const a=setInterval(()=>{try{if(document.hidden||Date.now()-n.lastUserInteractionAt>12e4)return;const l=G(),c=dt();if(!c)return;let u="",m="";if(l.groupId){const i=(Array.isArray(l.groups)?l.groups:[]).find(d=>String(d?.id)===String(l.groupId));if(!i)return;u=String(i.avatar_url||`group:${i.id}`).trim(),m=String(i.chat_id||l.chatId||(typeof l.getCurrentChatId=="function"?l.getCurrentChatId():"")||"active_group_chat").replace(/\.jsonl$/i,"").trim()}else{const i=l.characterId;if(i==null||Number(i)<0)return;const d=l.characters?.[i];if(!d?.avatar)return;u=String(d.avatar).trim(),m=String(d.chat||l.chatId||(typeof l.getCurrentChatId=="function"?l.getCurrentChatId():"")||"active_chat").replace(/\.jsonl$/i,"").trim()}if(!u||!m)return;const f=ot(c),g=`${u}::${m}`;f.usageStats.chats[g]?(f.usageStats.chats[g].durationMs=(Number(f.usageStats.chats[g].durationMs)||0)+15e3,f.usageStats.chats[g].lastActive=Date.now()):f.usageStats.extraLiveMs=(Number(f.usageStats.extraLiveMs)||0)+15e3,n.lastUsageDirty=!0}catch{}},15e3);n.disposers.push(()=>clearInterval(a));const r=()=>{document.hidden&&n.lastUsageDirty&&(n.lastUsageDirty=!1,q())};document.addEventListener("visibilitychange",r),n.disposers.push(()=>document.removeEventListener("visibilitychange",r));const s=l=>{const c=l.target;if(!(c instanceof HTMLInputElement)||c.id!=="avatar_upload_file"||!c.files||c.files.length===0)return;const u=document.querySelector("#avatar_upload_overwrite")?.value?.trim()||dt();for(const m of[700,2e3,4200])setTimeout(async()=>{const f=Date.now();u&&(n.avatarCacheBust.set(u,f),await Ma(u));const g=dt();g&&(n.avatarCacheBust.set(g,f),g!==u&&await Ma(g)),await ft(),N(),O()},m)};document.addEventListener("change",s,!0),n.disposers.push(()=>document.removeEventListener("change",s,!0));const o=document.querySelector("#persona-management-button > .drawer-toggle");if(o){const l=c=>{c?.target&&document.querySelector("#PersonaManagement")?.contains(c.target)||setTimeout(()=>{Ct(),ae(120)},30)};o.addEventListener("click",l),n.disposers.push(()=>o.removeEventListener("click",l))}try{const l=G(),{eventSource:c}=l,u=l.eventTypes||l.event_types;if(c&&u){const m=(i,d)=>{i&&(c.on(i,d),n.disposers.push(()=>c.removeListener?.(i,d)))},f=async()=>{await sa(),await vt(),xs(),await ft(),re(),ne(),N(),Wt(),O(),ae(350)},g=()=>{n.lastUserInteractionAt=Date.now(),n.lastUsageDirty&&(n.lastUsageDirty=!1,q()),Wt(),O()};m(u.APP_READY,f),m(u.SETTINGS_LOADED_AFTER,f),m(u.EXTENSION_SETTINGS_LOADED,f),m(u.CHAT_LOADED,()=>{Wt(),O(),ae(300)}),m(u.CHAT_CHANGED,()=>{n.lastUsageDirty&&(n.lastUsageDirty=!1,q()),Is(),ae(300)}),m(u.MESSAGE_SENT,g),m(u.MESSAGE_RECEIVED,g),m(u.GENERATION_ENDED,g),m(u.SETTINGS_UPDATED,O),m(u.WORLDINFO_UPDATED,()=>{n.worldbookCache.clear(),O()}),m(u.PERSONA_CHANGED,()=>{Wt(),O()}),m(u.PERSONA_CREATED,async()=>{await ft(),N(),O()}),m(u.PERSONA_UPDATED,()=>{N(),O()}),m(u.PERSONA_RENAMED,()=>{N(),O()}),m(u.PERSONA_DELETED,async()=>{await ft(),N(),O()})}}catch(l){console.warn(`[${X}] 事件订阅警告:`,l)}}async function Ms(){await Ua()}async function Ns(){for(n.updateCheckTimerId&&(clearTimeout(n.updateCheckTimerId),n.updateCheckTimerId=null),n.harvestTimerId&&(clearTimeout(n.harvestTimerId),n.harvestTimerId=null),n.autoStatsScanTimerId&&(clearTimeout(n.autoStatsScanTimerId),n.autoStatsScanTimerId=null),n.avatarCacheSaveTimer&&(clearTimeout(n.avatarCacheSaveTimer),n.avatarCacheSaveTimer=null);n.disposers.length;){const t=n.disposers.pop();try{t?.()}catch{}}Jt(),Ya(),document.querySelector("#PersonaManagement")?.classList.remove("st-pw-harvesting-drawer"),we(document.querySelector("#PersonaManagement .persona_management_left_column")),document.querySelector("#st_pw_inline_left_panel")?.remove(),document.querySelector("#st_pw_group_member_modal")?.remove(),document.querySelector("#st_pw_chat_picker_modal")?.remove(),document.querySelector("#stm_pw_wardrobe_modal")?.remove(),document.querySelector("#st_pw_wb_inspector_modal")?.remove(),document.querySelector("#st_pw_preview_modal")?.remove(),document.querySelector("#st_pw_native_persona_helper")?.remove(),document.querySelector("#st_pw_topbar_btn")?.remove(),document.querySelector("#st_pw_wand_btn")?.remove(),document.querySelector("#st_persona_wardrobe_settings")?.remove(),document.querySelector("#st_pw_share_pack_file_input")?.remove(),n.worldbookCache.clear(),n.initialized=!1}async function Us(){n.worldbookCache.clear()}async function Ke({backgroundHooks:t=!1}={}){n.initialized||(t?await Ua():(oa(),await vt(),await ft(),V(),re()))}async function js(t,e={}){if(await Ke({backgroundHooks:!1}),!t.isConnected)return;n.inlineOptions=e;const{initialAvatarId:a}=e,r=tt(),s=dt();a?n.selectedAvatarId=a:(!n.selectedAvatarId||!r.some(l=>l.avatarId===n.selectedAvatarId))&&(n.selectedAvatarId=s||r[0]?.avatarId||null);let o=document.querySelector("#stm_pw_wardrobe_modal");o||(o=document.createElement("div"),o.id="stm_pw_wardrobe_modal"),o.className="st-pw-modal-backdrop stm-embedded-wardrobe",o.parentElement!==t&&(t.innerHTML="",t.appendChild(o)),Ft(o),Rt(o),o.classList.remove("st-pw-hidden"),N(),Ht({force:!0})}function Os(){n.editorResizeObserver?.disconnect(),n.editorResizeObserver=null,n.inlineOptions=null;const t=document.querySelector("#stm_pw_wardrobe_modal");t&&t.classList.contains("stm-embedded-wardrobe")&&(t.classList.add("st-pw-hidden"),t.remove())}async function Rs(t=null){await Ke({backgroundHooks:!1}),n.inlineOptions=null;const e=document.querySelector("#stm_pw_wardrobe_modal");e&&e.classList.contains("stm-embedded-wardrobe")&&(e.classList.remove("stm-embedded-wardrobe"),document.body.appendChild(e)),ke(t)}async function Ds(t,e,a,r){typeof globalThis.PersonaWardrobe_interceptGeneration=="function"&&await globalThis.PersonaWardrobe_interceptGeneration(t,e,a,r)}export{Be as clonePersonaVariant,Ke as ensureBundledWardrobeInitialized,ze as exportPersonaSharePack,ya as importPersonaSharePackData,js as mountInlineWardrobe,Ms as onActivate,Us as onClean,Ns as onDisable,Rs as openStandaloneWardrobeModal,Ds as runBundledWardrobeInterceptor,Os as unmountInlineWardrobe};
