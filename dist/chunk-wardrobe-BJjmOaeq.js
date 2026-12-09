import{bs as Je,bt as Oa,bu as Ra,bv as Da,bw as Wa,bx as Fa,by as Ha,t as Ye,bz as Ba}from"./chunk-index-BXkXaEo2.js";const Ce=12*1024**2,Xe=64*1024**2,za=["image/png","image/jpeg","image/webp","image/gif"];function Ze(t){const e=(a,r=0)=>a.every((s,o)=>t[r+o]===s);if(e([137,80,78,71,13,10,26,10]))return"image/png";if(e([255,216,255]))return"image/jpeg";if(e([71,73,70,56])&&(t[4]===55||t[4]===57)&&t[5]===97)return"image/gif";if(e([82,73,70,70])&&e([87,69,66,80],8))return"image/webp"}const ta=t=>({name:typeof t.name=="string"&&t.name?t.name.slice(0,300):"头像",...t.original===!0?{original:!0}:{},...typeof t.sourceHash=="string"?{sourceHash:t.sourceHash.slice(0,512)}:{}}),ea=t=>({enabled:t.enabled===!0,interval:Ra(typeof t.interval=="number"?t.interval:1),mode:t.mode==="random"?"random":"ordered"});function Ga(t=fetch){const e=[],a=new Map;let r=0;return{assets:e,async add(s){if(!s.images.length)return;const o=[];for(const i of s.images){const p=Je(i.path);if(!p)throw new Error("轮换池中有无法读取的图片地址");let m=a.get(p);if(m===void 0){const h=await t(p,{mode:"same-origin",redirect:"error"});if(!h.ok)throw new Error(`读不到轮换图片「${i.name}」`);const b=await h.blob();if(b.size>Ce)throw new Error(`轮换图片「${i.name}」超过 12 MB`);const g=new Uint8Array(await b.arrayBuffer()),v=Ze(g);if(!v)throw new Error(`轮换图片「${i.name}」不是支持的图片格式`);if(r+=Math.ceil(g.length/3)*4,r>Xe)throw new Error("轮换图片打包后超过 64 MB，请分批导出");m=e.push(`data:${v};base64,${Oa(g)}`)-1,a.set(p,m)}o.push({asset:m,...ta({...i})})}return{...ea(s),images:o}}}}function Va(t){if(typeof t!="string"||t.length>Ce*4/3+80)return;const e=t.indexOf(","),a=za.find(s=>t.slice(0,e)===`data:${s};base64`);if(!a)return;const r=t.slice(e+1);if(!(!r||r.length%4!==0||/[^A-Za-z0-9+/=]/.test(r)))try{const s=atob(r);if(s.length>Ce)return;const o=Uint8Array.from(s,i=>i.charCodeAt(0));return Ze(o)!==a?void 0:new File([o],"头像",{type:a})}catch{return}}function Qa(t,e){const a=new Map;let r=0;async function s(o){const i=Array.isArray(t)?t[o]:null;if(typeof i!="string"||r+i.length>Xe)return;r+=i.length;const p=Va(i);if(p)try{return Je((await e(p)).path)}catch{return}}return async o=>{if(!o||typeof o!="object")return{skipped:0};const i=o;if(!Array.isArray(i.images))return{skipped:0};const p=[];for(const h of i.images){if(!h||typeof h!="object"||!Number.isSafeInteger(h.asset)||h.asset<0)continue;a.has(h.asset)||a.set(h.asset,s(h.asset));const b=await a.get(h.asset);b&&p.push({path:b,...ta(h)})}const m=i.images.length-p.length;return p.length?{rotation:{...ea(i),images:p},skipped:m}:{skipped:m}}}const X="st-persona-wardrobe",aa="third-party/st-persona-wardrobe",Ka="1.8.0",Ja=900*1e3,Ee="st_pw_last_update_check_ts",Zt="st_pw_update_available_cache",Ya=new Set(["现代都市","西幻奇幻","赛博科幻","古风仙侠","无限流/规则","古风","现代","西幻","科幻","无限流"]),sa=Object.freeze({enabled:!0,enhanceNativePersonaPanel:!0,takeoverChatPersonaSelector:!0,showTopbarButton:!1,showWandButton:!0,autoSwitchOnCharacterChat:!0,autoGroupSameName:!1,excludedAutoSameNames:[],autoCheckUpdate:!0,scanDepth:5,sortBy:"default",viewMode:"standard",collapsedSections:[],collapsedRightBlocks:[],groups:[],profiles:{},avatarUrlCache:{}}),Le=6,n={initialized:!1,disposers:[],activeFilter:"all",collapsedSections:new Set,hydratedCollapsedFromSettings:!1,expandedBoundCharsForAvatar:new Set,popupObserver:null,pendingNewChatPersonaChoice:null,lastLukerPromptedChatKey:"",batchAssignTarget:null,searchQuery:"",selectedAvatarId:null,multiSelectMode:!1,multiSelectedIds:new Set,lastMultiClickedAvatarId:"",expandedTraitIdx:null,showStatsDetail:!1,isScanningHistory:!1,scanProgressText:"",hasCompletedAutoStatsScan:!1,autoStatsScanTimerId:null,cachedHostCharacters:[],lastUserInteractionAt:Date.now(),useRawNativeLeftList:!1,diskAvatarSet:null,diskAvatarFetched:!1,personaThumbnailUnsupported:!1,avatarCacheBust:new Map,resolvedExternalAvatars:new Map,whitePlaceholderIds:new Set,isHarvestingAvatars:!1,hasCompletedFullHarvestThisSession:!1,harvestTimerId:null,avatarCacheSaveTimer:null,_probeCanvas:null,lastLeftRenderedHtml:"",lastRightRenderedHtml:"",lastModalRenderedHtml:"",inlineOptions:null,savedInlineListScrollTop:0,desktopSidebarWidth:0,editorResizeObserver:null,savedModalListScrollTop:0,savedModalDetailScrollTop:0,lastUsageDirty:!1,lastExcludedOrphanCount:0,lastMergedDuplicateCount:0,worldbookCache:new Map,lastPromptInjectedSummary:[],minimizedReturnPill:null,updateAvailable:!1,updateDismissedThisSession:!1,updateScopeGlobal:!1,isCheckingUpdate:!1,isUpdatingExtension:!1,updateCheckTimerId:null,hasShownAutoUpdateToast:!1,hostPersonasModule:null,hostWorldInfoModule:null,hostPopupModule:null};function Ie(){return!!(globalThis.__TAURITAVERN__||globalThis.__TAURITAVERN_MAIN_READY__||globalThis.__TAURI_RUNNING__||globalThis.__TAURI__)}async function ra(){const t=globalThis.__TAURITAVERN__?.ready??globalThis.__TAURITAVERN_MAIN_READY__;if(t&&typeof t.then=="function")try{await Promise.race([t,new Promise(e=>setTimeout(e,8e3))])}catch(e){console.warn(`[${X}] 等待 TauriTavern 就绪返回告警:`,e)}}function N(){n.lastLeftRenderedHtml="",n.lastRightRenderedHtml="",n.lastModalRenderedHtml=""}async function ft(){try{const t=G(),e=typeof t.getRequestHeaders=="function"?{...t.getRequestHeaders({omitContentType:!0})}:{};delete e["Content-Type"],delete e["content-type"];const a=await fetch("/api/avatars/get",{method:"POST",headers:e});if(a.ok){const r=await a.json();if(Array.isArray(r))return n.diskAvatarSet=new Set(r.map(s=>String(s||"").trim()).filter(Boolean)),n.diskAvatarFetched=!0,n.diskAvatarSet}}catch(t){console.warn(`[${X}] 读取 /api/avatars/get 跳过:`,t)}return n.diskAvatarSet}function G(){const t=globalThis.SillyTavern?.getContext?.();if(!t)throw new Error(`[${X}] SillyTavern.getContext() 不可用`);return t}async function vt(){if(!n.hostPersonasModule)try{n.hostPersonasModule=await import("/scripts/personas.js")}catch{try{n.hostPersonasModule=await import("/scripts/personas.js")}catch{}}if(!n.hostWorldInfoModule)try{n.hostWorldInfoModule=await import("/scripts/world-info.js")}catch{try{n.hostWorldInfoModule=await import("/scripts/world-info.js")}catch{}}if(!n.hostPopupModule)try{n.hostPopupModule=await import("/scripts/popup.js")}catch{try{n.hostPopupModule=await import("/scripts/popup.js")}catch{}}}function C(t){const e=globalThis.SillyTavern?.libs?.DOMPurify;return e?.sanitize?e.sanitize(String(t??"")):String(t??"").replaceAll("&","&amp;").replaceAll("<","&lt;").replaceAll(">","&gt;").replaceAll('"',"&quot;").replaceAll("'","&#39;")}function $(t){return String(t??"").replaceAll("&","&amp;").replaceAll('"',"&quot;").replaceAll("'","&#39;").replaceAll("<","&lt;").replaceAll(">","&gt;")}function na(){if(document.querySelector("dialog[open]:not([closing])"))return!0;const t=document.querySelector("#dialogue_popup");return!!(t&&_a(t))}async function te(t,e="",{subtitle:a="",placeholder:r=""}={}){const s=$(t||""),o=a?$(a):null,i=String(e??"");try{const p=G(),m=p.Popup||n.hostPopupModule?.Popup;if(typeof m?.show?.input=="function"){const g=await m.show.input(s,o,i,{placeholder:r,rows:1});return g==null?null:String(g)}const h=p.callGenericPopup||n.hostPopupModule?.callGenericPopup,b=p.POPUP_TYPE?.INPUT??n.hostPopupModule?.POPUP_TYPE?.INPUT??2;if(typeof h=="function"){const g=o?`<h3>${s}</h3><div>${o}</div>`:s,v=await h(g,b,i,{placeholder:r,rows:1});return v===!1||v===null||v===void 0?null:String(v)}}catch(p){console.warn(`[${X}] Popup.show.input 降级:`,p)}return!Ie()&&typeof window.prompt=="function"?window.prompt(a?`${t}
${a}`:t,i):null}async function St(t,e=""){const a=$(t||""),r=e?$(e):null;try{const s=G(),o=s.Popup||n.hostPopupModule?.Popup;if(typeof o?.show?.confirm=="function")return!!await o.show.confirm(a,r);const i=s.callGenericPopup||n.hostPopupModule?.callGenericPopup,p=s.POPUP_TYPE?.CONFIRM??n.hostPopupModule?.POPUP_TYPE?.CONFIRM??1;if(typeof i=="function"){const m=r?`<h3>${a}</h3><div>${r}</div>`:a;return!!await i(m,p)}}catch(s){console.warn(`[${X}] Popup.show.confirm 降级:`,s)}return!Ie()&&typeof window.confirm=="function"?window.confirm(e?`${t}
${e}`:t):!1}function V(){const t=G();t.extensionSettings[X]||(t.extensionSettings[X]=structuredClone(sa));const e=t.extensionSettings[X];for(const[a,r]of Object.entries(sa))(!Object.hasOwn(e,a)||e[a]===void 0)&&(e[a]=structuredClone(r));if(Array.isArray(e.groups)||(e.groups=[]),Array.isArray(e.excludedAutoSameNames)||(e.excludedAutoSameNames=[]),e.autoGroupSameName=!!e.autoGroupSameName,Array.isArray(e.collapsedSections)||(e.collapsedSections=[]),Array.isArray(e.collapsedRightBlocks)||(e.collapsedRightBlocks=[]),["default","recent","duration","chats","fav","name"].includes(e.sortBy)||(e.sortBy="default"),["standard","compact","grid"].includes(e.viewMode)||(e.viewMode="standard"),n.hydratedCollapsedFromSettings||(n.collapsedSections=new Set(e.collapsedSections.map(a=>String(a||"").trim()).filter(Boolean)),n.hydratedCollapsedFromSettings=!0),(!e.profiles||typeof e.profiles!="object")&&(e.profiles={}),!e.avatarUrlCache||typeof e.avatarUrlCache!="object")e.avatarUrlCache={};else for(const[a,r]of Object.entries(e.avatarUrlCache))ut(r)&&delete e.avatarUrlCache[a];if(!e._cleanedLegacyPresetGroups){const a=new Set(Object.values(e.profiles).flatMap(r=>Array.isArray(r?.groups)?r.groups:[r?.group]).map(r=>String(r||"").trim()).filter(Boolean));e.groups=e.groups.filter(r=>!Ya.has(r)||a.has(r)),e._cleanedLegacyPresetGroups=!0}return e._migratedHideRedundantTopbar||(e.showTopbarButton=!1,e._migratedHideRedundantTopbar=!0),e._defaultCollapsedOtherCharsArchive||(e.collapsedSections.includes("other_chars_archive")||e.collapsedSections.push("other_chars_archive"),n.collapsedSections.add("other_chars_archive"),e._defaultCollapsedOtherCharsArchive=!0),e}function q(){try{G().saveSettingsDebounced?.()}catch(t){console.warn(`[${X}] saveSettingsDebounced 失败:`,t)}}const Xa=["--st-pw-base-tint","--st-pw-chat-tint","--st-pw-text","--st-pw-em","--st-pw-accent","--st-pw-dialog-bg","--st-pw-card-bg","--st-pw-card-inner-bg","--st-pw-header-bg","--st-pw-parent-header-bg","--st-pw-subfolder-bg","--st-pw-input-bg","--st-pw-pill-bg","--st-pw-pill-active-bg","--st-pw-btn-bg","--st-pw-hover-bg","--st-pw-selected-bg","--st-pw-badge-bg","--st-pw-border","--st-pw-border-subtle","--st-pw-border-strong","--st-pw-shadow"];function oa(t){const e=String(t||"").trim();if(!e||e==="transparent"||e==="none")return null;const a=e.match(/^rgba?\(\s*([\d.]+)\s*[, ]\s*([\d.]+)\s*[, ]\s*([\d.]+)(?:\s*[,/]\s*([\d.]+%?))?\s*\)$/i);if(a){const s=Math.max(0,Math.min(255,Math.round(Number(a[1])||0))),o=Math.max(0,Math.min(255,Math.round(Number(a[2])||0))),i=Math.max(0,Math.min(255,Math.round(Number(a[3])||0)));let p=1;if(a[4]!==void 0){const m=String(a[4]).trim();p=m.endsWith("%")?parseFloat(m)/100:parseFloat(m),Number.isNaN(p)&&(p=1)}return{r:s,g:o,b:i,a:Math.max(0,Math.min(1,p))}}const r=e.match(/^#([0-9a-f]{3,8})$/i);if(r){const s=r[1];if(s.length===3||s.length===4){const o=parseInt(s[0]+s[0],16),i=parseInt(s[1]+s[1],16),p=parseInt(s[2]+s[2],16),m=s.length===4?parseInt(s[3]+s[3],16)/255:1;return{r:o,g:i,b:p,a:m}}if(s.length===6||s.length===8){const o=parseInt(s.slice(0,2),16),i=parseInt(s.slice(2,4),16),p=parseInt(s.slice(4,6),16),m=s.length===8?parseInt(s.slice(6,8),16)/255:1;return{r:o,g:i,b:p,a:m}}}return null}function ee(t){if(!t)return .15;const e=a=>{const r=a/255;return r<=.03928?r/12.92:Math.pow((r+.055)/1.055,2.4)};return .2126*e(t.r)+.7152*e(t.g)+.0722*e(t.b)}function H(t,e,a=.5,r=1){const s=Math.max(0,Math.min(1,a)),o=1-s,i=Math.round(t.r*s+e.r*o),p=Math.round(t.g*s+e.g*o),m=Math.round(t.b*s+e.b*o);return r>=.999?`rgb(${i}, ${p}, ${m})`:`rgba(${i}, ${p}, ${m}, ${Number(r.toFixed(3))})`}function fe(){try{let t=function(L,E,P){const M=`${E}|${Object.values(P).join("|")}`;if(M!==I){I=M,L.getAttribute("data-st-pw-theme")!==E&&L.setAttribute("data-st-pw-theme",E);for(const[O,Q]of Object.entries(P))L.style.getPropertyValue(O)!==Q&&L.style.setProperty(O,Q)}};const e=document.documentElement;if(!e)return;const a=getComputedStyle(e),r=document.body?getComputedStyle(document.body):a,s=document.querySelector("#PersonaManagement")||document.querySelector(".drawer-content")||document.body,o=s?getComputedStyle(s):r;let i=null;try{i=G()?.powerUserSettings||globalThis.power_user||null}catch{i=globalThis.power_user||null}const p=(...L)=>{for(const E of L){const P=oa(E);if(P&&P.a>.04)return P}return null},m=p(a.getPropertyValue("--SmartThemeBlurTintColor"),i?.blur_tint_color,o?.backgroundColor,a.getPropertyValue("--SmartThemeChatTintColor"),i?.chat_tint_color,r?.backgroundColor)||{r:28,g:30,b:38,a:.95},h=p(a.getPropertyValue("--SmartThemeChatTintColor"),i?.chat_tint_color,m)||m,b=p(a.getPropertyValue("--SmartThemeBodyColor"),i?.main_text_color,o?.color,r?.color)||{r:230,g:233,b:240,a:1},g=p(a.getPropertyValue("--SmartThemeEmColor"),i?.italics_text_color,b)||b,v=p(a.getPropertyValue("--SmartThemeQuoteColor"),i?.quote_text_color,a.getPropertyValue("--SmartThemeUnderlinedColor"),i?.underlined_text_color,a.getPropertyValue("--SmartThemeEmColor"),i?.italics_text_color)||{r:96,g:165,b:250,a:1},l=ee(m),c=ee(h),d=ee(b),u=l>.48||c>.52||d<.36,w=document.querySelector("#PersonaManagement select.text_pole:not(.st-pw-sort-select)")||document.querySelector("#persona_connections_filter")||document.querySelector("select.text_pole"),f=w?oa(getComputedStyle(w).backgroundColor):null,y={r:255,g:255,b:255},_={r:30,g:41,b:59},A=v;let I="";if(u){const L=l>.42?m:{r:236,g:240,b:246},E=c>.45?h:L,P=ee(A)>.85?{r:Math.max(55,Math.min(165,L.r-75)),g:Math.max(70,Math.min(175,L.g-65)),b:Math.max(95,Math.min(195,L.b-45))}:A,M=f&&f.a>.15&&ee(f)>.55?H(f,y,.7,.94):H(y,E,.88,.94);t(e,"light",{"--st-pw-base-tint":H(L,y,.78,.96),"--st-pw-chat-tint":H(E,y,.82,.95),"--st-pw-text":H(b,_,.85,1),"--st-pw-em":H(g,P,.7,1),"--st-pw-accent":H(P,_,.88,1),"--st-pw-dialog-bg":H(L,y,.65,.97),"--st-pw-card-bg":H(y,L,.72,.86),"--st-pw-card-inner-bg":H(y,E,.82,.88),"--st-pw-header-bg":H(y,P,.84,.88),"--st-pw-parent-header-bg":H(y,P,.77,.92),"--st-pw-subfolder-bg":H(y,L,.8,.88),"--st-pw-input-bg":M,"--st-pw-pill-bg":H(y,P,.89,.88),"--st-pw-pill-active-bg":H(y,P,.73,.96),"--st-pw-btn-bg":H(y,L,.78,.9),"--st-pw-hover-bg":H(y,P,.82,.92),"--st-pw-selected-bg":H(y,P,.76,.95),"--st-pw-badge-bg":H(y,P,.83,.85),"--st-pw-border":H(P,b,.62,.25),"--st-pw-border-subtle":H(P,b,.55,.16),"--st-pw-border-strong":H(P,b,.75,.52),"--st-pw-shadow":"0 10px 30px rgba(15, 23, 42, 0.14)"})}else t(e,"dark",{"--st-pw-base-tint":H(m,A,.92,.96),"--st-pw-chat-tint":H(h,A,.92,.94),"--st-pw-text":H(b,y,.92,1),"--st-pw-em":H(g,A,.78,1),"--st-pw-accent":H(A,y,.9,1),"--st-pw-dialog-bg":H(m,A,.91,.97),"--st-pw-card-bg":H(h,A,.88,.72),"--st-pw-card-inner-bg":H(m,A,.92,.58),"--st-pw-header-bg":H(m,A,.82,.82),"--st-pw-parent-header-bg":H(m,A,.75,.88),"--st-pw-subfolder-bg":H(h,A,.9,.68),"--st-pw-input-bg":H(m,A,.92,.78),"--st-pw-pill-bg":H(h,A,.86,.76),"--st-pw-pill-active-bg":H(m,A,.68,.9),"--st-pw-btn-bg":H(h,A,.86,.78),"--st-pw-hover-bg":H(m,A,.76,.84),"--st-pw-selected-bg":H(m,A,.72,.88),"--st-pw-badge-bg":H(m,A,.74,.65),"--st-pw-border":H(A,y,.65,.24),"--st-pw-border-subtle":H(A,y,.55,.15),"--st-pw-border-strong":H(A,y,.8,.56),"--st-pw-shadow":"0 12px 38px rgba(0, 0, 0, 0.58)"})}catch(t){console.warn(`[${X}] 同步宿主主题配色跳过:`,t)}}function Za(){try{lastAppliedPaletteSig="";const t=document.documentElement;if(!t)return;t.removeAttribute("data-st-pw-theme");for(const e of Xa)t.style.removeProperty(e)}catch{}}function ia(){fe();let t=0;const e=()=>{t||(t=window.setTimeout(()=>{t=0,fe()},180))},a=new MutationObserver(e);document.documentElement&&a.observe(document.documentElement,{attributes:!0,attributeFilter:["class","data-theme"]}),document.body&&a.observe(document.body,{attributes:!0,attributeFilter:["class"]}),n.disposers.push(()=>{t&&clearTimeout(t),a.disconnect()})}function Et(t){const e=String(t??"").trim();if(!e)return"";const a=e.split("/").map(r=>r.trim()).filter(Boolean);return a.length===0?"":a.length===1?a[0]:`${a[0]}/${a.slice(1).join("·")}`}function at(t){const e=Et(t),a=e.indexOf("/");return a>0&&a<e.length-1?{fullName:e,parent:e.slice(0,a),child:e.slice(a+1),isSubgroup:!0}:{fullName:e,parent:e,child:"",isSubgroup:!1}}function we(t){const e=new Map;for(const s of t){const o=at(s.name);o.isSubgroup&&e.set(o.parent,(e.get(o.parent)||0)+1)}const a=[],r=new Map;for(const s of t){const o=at(s.name),i=(e.get(o.parent)||0)>0;if(!o.isSubgroup&&!i){a.push({kind:"leaf",key:s.name,sectionId:s.id,group:s,uniqueCount:s.members.length});continue}let p=r.get(o.parent);p||(p={kind:"parent",key:o.parent,parentName:o.parent,sectionId:`gparent:${o.parent}`,directGroup:null,children:[],uniqueMemberIds:new Set,uniqueCount:0},r.set(o.parent,p),a.push(p));for(const m of s.members)p.uniqueMemberIds.add(m.avatarId);p.uniqueCount=p.uniqueMemberIds.size,o.isSubgroup?p.children.push({childName:o.child,group:s}):p.directGroup=s}return a}function ts(t){const e=[],a=new Set,r=s=>{const o=at(s);!o.parent||a.has(o.parent)||(a.add(o.parent),e.push(o.parent))};for(const s of t?.groups||[])r(s);for(const s of Object.values(t?.profiles||{}))for(const o of rt(s))r(o);return e}function Te(t){if(!(t instanceof Map)||t.size===0)return!1;const e=V(),a=o=>t.has(o)?t.get(o):o,r=[],s=new Set;for(const o of e.groups||[]){const i=Et(a(o));i&&!s.has(i)&&(s.add(i),r.push(i))}for(const o of t.values()){const i=Et(o);i&&!s.has(i)&&(s.add(i),r.push(i))}e.groups=r;for(const o of Object.values(e.profiles||{})){if(!o||typeof o!="object")continue;const i=rt(o);i.some(p=>t.has(p))&&Dt(o,i.map(a))}if(n.activeFilter.startsWith("group:")){const o=n.activeFilter.slice(6);if(t.has(o)){const i=Et(t.get(o)),p=at(o),m=at(i);!p.isSubgroup&&m.isSubgroup?n.activeFilter=`gparent:${m.parent}`:i&&(n.activeFilter=`group:${i}`)}}for(const o of t.values()){const i=at(o);i.isSubgroup&&n.collapsedSections.delete(`gparent:${i.parent}`),i.fullName&&n.collapsedSections.delete(`group:${i.fullName}`)}return!0}function la(t,e=""){const a=[],r=new Set,s=o=>{const i=Et(o);!i||r.has(i)||(r.add(i),a.push(i))};if(Array.isArray(t))for(const o of t)s(o);else typeof e=="string"&&e.trim()&&s(e);return a}function rt(t){return!t||typeof t!="object"?[]:la(t.groups,t.group)}function Dt(t,e){if(!t||typeof t!="object")return[];const a=la(Array.isArray(e)?e:[e]);return t.groups=a,t.group=a[0]||"",a}function xe(t,e){const a=String(e??"").trim();return a?rt(t).includes(a):!1}function zt(t,e){const a=String(e??"").trim();if(!a||!t)return rt(t);const r=rt(t);return r.includes(a)||r.push(a),Dt(t,r)}function ae(t,e){const a=String(e??"").trim();if(!a||!t)return rt(t);const r=rt(t).filter(s=>s!==a);return Dt(t,r)}function ca(t,{excludeGroup:e="",maxVisible:a=1}={}){const r=rt(t),s=e?r.filter(m=>m!==e):r;if(s.length===0)return"";const o=s.slice(0,a),i=s.length-o.length,p=e?"也在:":"";return o.map(m=>`<span class="st-pw-tiny-tag" title="所属分组：${$(r.join(" / "))}">${p}${C(m)}</span>`).join("")+(i>0?`<span class="st-pw-tiny-tag" title="所属分组：${$(r.join(" / "))}">+${i}组</span>`:"")}function ot(t){const e=V();e.profiles[t]||(e.profiles[t]={favorite:!1,group:"",groups:[],tags:[],boundCharacters:[],note:"",extraWorldbooks:[],traits:[],presets:[],activePresetId:"",lastUsedAt:0,usageStats:{chats:{},extraLiveMs:0}});const a=e.profiles[t];return typeof a.favorite!="boolean"&&(a.favorite=!1),typeof a.group!="string"&&(a.group=""),Dt(a,Array.isArray(a.groups)?a.groups:a.group?[a.group]:[]),Array.isArray(a.tags)||(a.tags=[]),Array.isArray(a.boundCharacters)||(a.boundCharacters=[]),typeof a.note!="string"&&(a.note=""),Array.isArray(a.extraWorldbooks)||(a.extraWorldbooks=[]),Array.isArray(a.traits)||(a.traits=[]),Array.isArray(a.presets)||(a.presets=[]),typeof a.activePresetId!="string"&&(a.activePresetId=""),typeof a.lastUsedAt!="number"&&(a.lastUsedAt=0),(!a.usageStats||typeof a.usageStats!="object")&&(a.usageStats={chats:{},extraLiveMs:0}),(!a.usageStats.chats||typeof a.usageStats.chats!="object")&&(a.usageStats.chats={}),typeof a.usageStats.extraLiveMs!="number"&&(a.usageStats.extraLiveMs=0),a}function Pe(t){const e=Math.max(0,Number(t)||0);return e<=0?"0分":e<6e4?"<1分":e<36e5?`${Math.round(e/6e4)}分`:`${(e/36e5).toFixed(1).replace(/\.0$/,"")}h`}function qe(t){const e=Math.max(0,Number(t)||0);if(e<=0)return"0 分";if(e<6e4)return`${Math.max(1,Math.round(e/1e3))} 秒`;const a=Math.floor(e/6e4);if(a<60){const o=Math.round(e%6e4/1e3);return o>0?`${a} 分 ${o} 秒`:`${a} 分钟`}const r=Math.floor(a/60),s=a%60;return s>0?`${r} 小时 ${s} 分`:`${r} 小时`}function Ut(t){const e=ot(t),a=Object.values(e.usageStats?.chats||{}).filter(b=>b&&typeof b=="object"&&b.charName),r=new Map;let s=0,o=0,i=0,p=Math.max(0,Number(e.usageStats?.extraLiveMs)||0),m=0;for(const b of a){s++;const g=Math.max(0,Number(b.userMsgs)||0),v=Math.max(0,Number(b.aiMsgs)||0),l=Math.max(0,Number(b.durationMs)||0),c=Math.max(0,Number(b.lastChatAt)||0);o+=g,i+=v,p+=l,c>m&&(m=c);const d=String(b.charName).trim().toLowerCase();r.has(d)||r.set(d,{charName:b.charName,charAvatar:b.charAvatar||"",chatCount:0,userMsgs:0,aiMsgs:0,durationMs:0,lastChatAt:0});const u=r.get(d);u.chatCount++,u.userMsgs+=g,u.aiMsgs+=v,u.durationMs+=l,c>u.lastChatAt&&(u.lastChatAt=c)}const h=[...r.values()].sort((b,g)=>g.durationMs-b.durationMs||g.chatCount-b.chatCount);return{charCount:h.length,chatCount:s,userMsgs:o,aiMsgs:i,totalMsgs:o+i,durationMs:p,lastChatAt:m,byCharacter:h}}function yt(){try{const t=V();t.collapsedSections=[...n.collapsedSections],q()}catch{}}function kt(t){try{const e=V();return Array.isArray(e.collapsedRightBlocks)&&e.collapsedRightBlocks.includes(t)}catch{return!1}}function es(t){if(!t)return;const e=V();Array.isArray(e.collapsedRightBlocks)||(e.collapsedRightBlocks=[]);const a=e.collapsedRightBlocks.indexOf(t);a!==-1?e.collapsedRightBlocks.splice(a,1):e.collapsedRightBlocks.push(t),q(),N()}function lt(t,e="default"){if(!Array.isArray(t)||t.length<=1||!e||e==="default")return t;const a=new Map,r=s=>(a.has(s.avatarId)||a.set(s.avatarId,Ut(s.avatarId)),a.get(s.avatarId));return[...t].sort((s,o)=>{if(e==="fav"){const i=!!s.meta?.favorite,p=!!o.meta?.favorite;if(i!==p)return i?-1:1}else if(e==="recent"){const i=r(s),p=r(o),m=Math.max(Number(s.meta?.lastUsedAt)||0,i.lastChatAt||0,s.isActive?1:0),h=Math.max(Number(o.meta?.lastUsedAt)||0,p.lastChatAt||0,o.isActive?1:0);if(h!==m)return h-m}else if(e==="duration"){const i=r(s),p=r(o);if(p.durationMs!==i.durationMs)return p.durationMs-i.durationMs;if(p.chatCount!==i.chatCount)return p.chatCount-i.chatCount}else if(e==="chats"){const i=r(s),p=r(o);if(p.chatCount!==i.chatCount)return p.chatCount-i.chatCount;if(p.charCount!==i.charCount)return p.charCount-i.charCount;if(p.durationMs!==i.durationMs)return p.durationMs-i.durationMs}else if(e==="name")return String(s.name||"").localeCompare(String(o.name||""),"zh-CN",{numeric:!0,sensitivity:"base"});return 0})}function da(t){const e=[...new Set((t.groups||[]).map(a=>Et(a)).filter(Boolean))];for(const a of Object.values(t.profiles||{}))for(const r of rt(a))r&&!e.includes(r)&&e.push(r);return e}function as(t,e){const a=Et(t);if(!a)return;const r=V(),s=da(r),o=at(a);if(o.isSubgroup){const i=[];for(let h=0;h<s.length;h++){const b=at(s[h]);b.isSubgroup&&b.parent===o.parent&&i.push(h)}const p=i.findIndex(h=>s[h]===a);if(p===-1)return;const m=i.map(h=>s[h]);if(e==="top"&&p>0)m.splice(p,1),m.unshift(a);else if(e==="up"&&p>0)[m[p-1],m[p]]=[m[p],m[p-1]];else if(e==="down"&&p<m.length-1)[m[p+1],m[p]]=[m[p],m[p+1]];else return;i.forEach((h,b)=>{s[h]=m[b]}),r.groups=s,N(),q(),j();return}pa(a,e)}function pa(t,e){const a=String(t||"").trim();if(!a)return;const r=V(),s=da(r),o=[],i=new Map;for(const m of s){const h=at(m).parent;let b=i.get(h);b||(b={key:h,items:[]},i.set(h,b),o.push(b)),b.items.push(m)}const p=o.findIndex(m=>m.key===a);if(p!==-1){if(e==="top"&&p>0){const[m]=o.splice(p,1);o.unshift(m)}else if(e==="up"&&p>0)[o[p-1],o[p]]=[o[p],o[p-1]];else if(e==="down"&&p<o.length-1)[o[p+1],o[p]]=[o[p],o[p+1]];else return;r.groups=o.flatMap(m=>m.items),N(),q(),j()}}const ua=new Set(["","unused","system","assistant","{{user}}","<user>"]);function Me(t){if(t==null||t==="")return 0;if(typeof t=="number"&&Number.isFinite(t)&&t>0)return t<1e11?Math.round(t*1e3):t;const e=String(t).trim();if(!e)return 0;if(/^\d{10,13}$/.test(e)){const i=Number(e);if(Number.isFinite(i)&&i>0)return i<1e11?i*1e3:i}const a=Date.parse(e);if(Number.isFinite(a)&&a>0)return a;const r=e.replace(/(\d)(am|pm)\b/i,"$1 $2");if(r!==e){const i=Date.parse(r);if(Number.isFinite(i)&&i>0)return i}const s=e.match(/(\d{4})[-/](\d{1,2})[-/](\d{1,2})\s*@?\s*(\d{1,2})h\s*(\d{1,2})m(?:\s*(\d{1,2})s)?/i);if(s)return new Date(Number(s[1]),Number(s[2])-1,Number(s[3]),Number(s[4]),Number(s[5]),Number(s[6]||0)).getTime();const o=e.match(/(\d{4})年(\d{1,2})月(\d{1,2})日\s*(\d{1,2}):(\d{1,2})(?::(\d{1,2}))?/);return o?new Date(Number(o[1]),Number(o[2])-1,Number(o[3]),Number(o[4]),Number(o[5]),Number(o[6]||0)).getTime():0}function Ne(t){let e=String(t||"").trim();if(!e)return"";e=e.replace(/\\/g,"/");const a=e.lastIndexOf("/");a!==-1&&(e=e.slice(a+1));const r=e.indexOf("?");r!==-1&&(e=e.slice(0,r));const s=e.indexOf("#");return s!==-1&&(e=e.slice(0,s)),e.trim()}function ss(t){if(!t||typeof t=="boolean")return"";const e=String(t).trim();if(!e)return"";const a=e.toLowerCase();if(a==="false"||a==="true"||a==="null"||a==="undefined"||a==="unused")return"";if(e.includes("?"))try{const o=new URL(e,globalThis.location?.origin&&globalThis.location.origin!=="null"?globalThis.location.origin:"http://127.0.0.1/"),i=o.searchParams.get("file")||o.searchParams.get("avatar")||"";if(i.trim())return Ne(i)}catch{}let r=e;try{r=decodeURIComponent(e)}catch{}const s=Ne(r);return!s||s.toLowerCase()==="thumbnail"?"":s}function rs(t,e,a,r){const s=ss(t)||Ne(t);if(!s)return"";if(e.has(s))return s;const o=s.toLowerCase();if(a.has(o))return a.get(o);const i=o.replace(/\.(png|webp|jpg|jpeg|gif|avif)$/i,"");return i&&r.has(i)?r.get(i):""}function Ue({charName:t,charAvatar:e,chatId:a,headerObj:r,messages:s,allPersonas:o,fallbackAvatarId:i="",unattributedUserFallbackId:p=""}){if(!t||!a||!Array.isArray(s)||s.length===0)return!1;const m=new Map(o.map(U=>[U.avatarId,U])),h=new Map(o.map(U=>[U.avatarId.toLowerCase(),U.avatarId])),b=new Map;for(const U of o){const K=U.avatarId.toLowerCase().replace(/\.(png|webp|jpg|jpeg|gif|avif)$/i,"");K&&!b.has(K)&&b.set(K,U.avatarId)}const g=U=>rs(U,m,h,b),v=U=>{const K=String(U||"").trim().toLowerCase();if(!K||ua.has(K))return null;let nt=o.filter(st=>st.name.trim().toLowerCase()===K);return nt.length===0&&(nt=o.filter(st=>st.title&&st.title.trim().toLowerCase()===K)),nt.length===0?null:nt.length===1?nt[0].avatarId:(nt.find(st=>st.meta.boundCharacters.some(T=>T.toLowerCase()===t.toLowerCase()))||nt[0]).avatarId},l=g(i),c=g(p),d=r?.chat_metadata||{};let u="";const w=g(d?.luker_last_user_persona?.avatar),f=g(d?.persona||d?.user_avatar||d?.tainted_persona);w?u=w:f?u=f:d?.luker_last_user_persona?.name?u=v(d.luker_last_user_persona.name)||"":r?.user_name&&!ua.has(String(r.user_name).trim().toLowerCase())&&(u=v(r.user_name)||"");const y=[];let _=0,A=0,I=0,L=0;const E=new Map;for(const U of s){if(!U||typeof U!="object"||U.is_system)continue;const K=Me(U.send_date??U.timestamp??U.date);K>0&&(y.push(K),K>L&&(L=K));const nt=Me(U.gen_started??U.extra?.gen_started),st=Me(U.gen_finished??U.extra?.gen_finished);if(nt>0&&st>nt&&st-nt<6e5&&(_+=st-nt),U.is_user){A++;let T=g(U.force_avatar)||g(U.extra?.persona||U.persona);!T&&U.name&&(T=v(U.name)||""),T||(T=u||l),T||(String(U.name||"").trim().toLowerCase()==="user"&&m.has("user-default.png")?T="user-default.png":c&&(T=c)),T&&m.has(T)&&E.set(T,(E.get(T)||0)+1)}else I++}if(E.size===0){const U=u||l;U&&m.has(U)&&(A>0||I>0)&&E.set(U,A)}if(E.size===0)return!1;y.sort((U,K)=>U-K);let P=0;if(y.length>=2){for(let U=1;U<y.length;U++){const K=y[U]-y[U-1];K>0&&(P+=K<=10*6e4?K:9e4)}P+=45e3}else(A>0||I>0)&&(P=A*6e4+I*2e4);const M=Math.max(P,_),O=Math.max(1,[...E.values()].reduce((U,K)=>U+K,0)),Q=`${e||t}::${a}`;let F=!1;for(const[U,K]of E.entries()){const nt=E.size===1?1:Math.max(.1,K/O),st=ot(U),T=st.usageStats.chats[Q],R=Math.round(M*nt),J=Math.round(I*nt),B=Math.max(T?.durationMs||0,R),$t=L||T?.lastChatAt||Date.now();(!T||T.userMsgs!==K||T.aiMsgs!==J||B-(T.durationMs||0)>=3e4||T.charName!==t)&&(F=!0),st.usageStats.chats[Q]={charName:t,charAvatar:e||"",chatId:a,userMsgs:K,aiMsgs:J,durationMs:B,lastChatAt:$t}}return F}function ma(t){if(Array.isArray(t))return t;if(t&&typeof t=="object"){if(Array.isArray(t.messages))return t.messages;if(Array.isArray(t.chat))return t.chat}return[]}function Wt(){try{const t=G(),e=Array.isArray(t.chat)?t.chat:[];if(e.length===0)return;let a="",r="",s="";if(t.groupId){const h=(Array.isArray(t.groups)?t.groups:[]).find(g=>String(g?.id)===String(t.groupId));if(!h)return;const b=String(h.name||h.id||"").trim();if(!b)return;a=`${b} (群聊)`,r=String(h.avatar_url||`group:${h.id}`).trim(),s=String(h.chat_id||t.chatId||(typeof t.getCurrentChatId=="function"?t.getCurrentChatId():"")||"").replace(/\.jsonl$/i,"").trim()}else{const h=Lt();if(!h?.name)return;const b=(Array.isArray(t.characters)?t.characters:[])[h.index];a=h.name,r=h.avatar,s=String(t.chatId||b?.chat||(typeof t.getCurrentChatId=="function"?t.getCurrentChatId():"")||"").replace(/\.jsonl$/i,"").trim()}if(!s)return;const o=tt();if(o.length===0)return;const i=dt(),p=t.powerUserSettings||globalThis.power_user||{},m=i||p.default_persona||o[0]?.avatarId||"";Ue({charName:a,charAvatar:r,chatId:s,headerObj:{user_name:t.name1,chat_metadata:t.chatMetadata||globalThis.chat_metadata||{}},messages:e,allPersonas:o,fallbackAvatarId:i,unattributedUserFallbackId:m})&&(N(),q())}catch(t){console.warn(`[${X}] 记录当前聊天统计跳过:`,t)}}async function ha({silent:t=!1}={}){if(!n.isScanningHistory){n.isScanningHistory=!0,t||(n.scanProgressText="准备扫描…",N(),j());try{await ft();const e=G(),a=typeof e.getRequestHeaders=="function"?e.getRequestHeaders():{"Content-Type":"application/json"};let r=Array.isArray(e.characters)?e.characters:[];if(r.length>0)n.cachedHostCharacters=r;else try{const g=await fetch("/api/characters/all",{method:"POST",headers:a,body:JSON.stringify({})});if(g.ok){const v=await g.json();Array.isArray(v)&&v.length>0&&(r=v,n.cachedHostCharacters=v)}}catch{}const s=Array.isArray(e.groups)?e.groups:[],o=tt(),i=e.powerUserSettings||globalThis.power_user||{},p=dt(),m=i.default_persona||p||(o.length===1?o[0].avatarId:"");let h=0,b=0;for(let g=0;g<r.length;g++){const v=r[g],l=String(v?.name||"").trim(),c=String(v?.avatar||"").trim();if(!l||!c)continue;t||(n.scanProgressText=`扫描中 (${g+1}/${r.length})：${l}`,Ct({forceRight:!0}));let d=[];try{const y=await fetch("/api/characters/chats",{method:"POST",headers:a,body:JSON.stringify({avatar_url:c,ch_name:l,metadata:!0})});if(y.ok){const _=await y.json();d=Array.isArray(_)?_:Object.values(_||{})}}catch{}if(!Array.isArray(d)||d.length===0)continue;let u=!1;const w=o.filter(y=>y.meta.boundCharacters.some(_=>_.toLowerCase()===l.toLowerCase())),f=w.length===1?w[0].avatarId:"";for(const y of d){const _=String(y?.file_name||y?.file_id||"").trim();if(!_)continue;const A=_.replace(/\.jsonl$/i,"");try{const I=await fetch("/api/chats/get",{method:"POST",headers:a,body:JSON.stringify({ch_name:l,file_name:A,avatar_url:c,allow_not_found:!0})});if(!I.ok)continue;const L=ma(await I.json());if(!Array.isArray(L)||L.length===0)continue;const E=L[0],P=E&&typeof E=="object"&&!Object.hasOwn(E,"mes")&&(Object.hasOwn(E,"user_name")||Object.hasOwn(E,"chat_metadata")),M=P?{...E,chat_metadata:{...y?.chat_metadata||{},...E.chat_metadata||{}}}:{chat_metadata:y?.chat_metadata||{}},O=P?L.slice(1):L;if(O.length===0)continue;Ue({charName:l,charAvatar:c,chatId:A,headerObj:M,messages:O,allPersonas:o,fallbackAvatarId:f,unattributedUserFallbackId:f||m})&&(b++,u=!0)}catch{}}u&&h++}for(let g=0;g<s.length;g++){const v=s[g],l=String(v?.name||v?.id||"").trim();if(!l)continue;const c=`${l} (群聊)`,d=String(v?.avatar_url||`group:${v.id}`).trim(),u=new Set;if(v?.chat_id&&u.add(String(v.chat_id).replace(/\.jsonl$/i,"").trim()),Array.isArray(v?.chats))for(const _ of v.chats){const A=String(_||"").replace(/\.jsonl$/i,"").trim();A&&u.add(A)}if(u.size===0)continue;const w=o.filter(_=>_.meta.boundCharacters.some(A=>A.toLowerCase()===l.toLowerCase())),f=w.length===1?w[0].avatarId:"";let y=!1;for(const _ of u)try{const A=await fetch("/api/chats/group/get",{method:"POST",headers:a,body:JSON.stringify({id:_,allow_not_found:!0})});if(!A.ok)continue;const I=ma(await A.json());if(!Array.isArray(I)||I.length===0)continue;const L=I[0],E=L&&typeof L=="object"&&!Object.hasOwn(L,"mes")&&(Object.hasOwn(L,"user_name")||Object.hasOwn(L,"chat_metadata")),P=E?L:{chat_metadata:{}},M=E?I.slice(1):I;if(M.length===0)continue;Ue({charName:c,charAvatar:d,chatId:_,headerObj:P,messages:M,allPersonas:o,fallbackAvatarId:f,unattributedUserFallbackId:f||m})&&(b++,y=!0)}catch{}y&&h++}if(Wt(),r.length>0||s.length>0){const g=V();g._autoScannedStatsVersion=2}q(),t||globalThis.toastr?.success?.(`历史统计回溯完成：共扫描识别 ${h} 个角色/群聊、${b} 个聊天档`)}catch(e){console.error(`[${X}] 历史聊天扫描异常:`,e),t||globalThis.toastr?.error?.(`扫描出错：${e.message}`)}finally{n.isScanningHistory=!1,n.scanProgressText="",N(),j()}}}function se(t=500){if(!(n.isScanningHistory||n.hasCompletedAutoStatsScan)){if(V()._autoScannedStatsVersion===2){n.hasCompletedAutoStatsScan=!0;return}n.autoStatsScanTimerId||(n.autoStatsScanTimerId=setTimeout(async()=>{if(n.autoStatsScanTimerId=null,!(n.isScanningHistory||n.hasCompletedAutoStatsScan))try{n.hasCompletedAutoStatsScan=!0,await ha({silent:!0})}catch{}},t))}}function re(){try{const t=G(),e=Array.isArray(t.characters)&&t.characters.length>0?t.characters:n.cachedHostCharacters,a=t.characterId!==void 0&&t.characterId!==null?Number(t.characterId):-1,r=s=>s?typeof t.getThumbnailUrl=="function"?t.getThumbnailUrl("avatar",s):`/characters/${encodeURIComponent(s)}`:"";return e.map((s,o)=>({index:o,name:String(s?.name||"").trim(),avatar:String(s?.avatar||"").trim(),avatarUrl:r(s?.avatar),isCurrent:o===a&&Array.isArray(t.characters)&&t.characters.length>0})).filter(s=>s.name)}catch{return[]}}function Lt(){return re().find(t=>t.isCurrent)||null}function je(){const t=new Set;try{const a=G();if(typeof a.getWorldInfoNames=="function")for(const r of a.getWorldInfoNames())typeof r=="string"&&r.trim()&&t.add(r.trim())}catch{}if(Array.isArray(n.hostWorldInfoModule?.world_names))for(const a of n.hostWorldInfoModule.world_names)typeof a=="string"&&a.trim()&&t.add(a.trim());if(Array.isArray(globalThis.world_names))for(const a of globalThis.world_names)typeof a=="string"&&a.trim()&&t.add(a.trim());const e=["#world_editor_select option","#persona_description_lorebook option","#character_world option"];for(const a of e)document.querySelectorAll(a).forEach(r=>{const s=(r.textContent||"").trim(),o=(r.value||"").trim();s&&!s.startsWith("---")&&!s.startsWith("Select")&&!s.includes("None")&&!s.includes("无")&&o!==""&&t.add(s)});return[...t].sort((a,r)=>a.localeCompare(r,"zh-CN"))}function dt(){if(typeof n.hostPersonasModule?.user_avatar=="string"&&n.hostPersonasModule.user_avatar.trim())return n.hostPersonasModule.user_avatar.trim();if(typeof globalThis.user_avatar=="string"&&globalThis.user_avatar.trim())return globalThis.user_avatar.trim();const t=document.querySelector("#user_avatar_block .avatar-container.selected[data-avatar-id]");if(t)return t.getAttribute("data-avatar-id")||"";try{const e=G(),a=e.powerUserSettings||globalThis.power_user;if(a?.chat_metadata?.persona)return a.chat_metadata.persona;if(e.chatMetadata?.persona)return e.chatMetadata.persona;if(a?.personas&&typeof a.personas=="object"){const r=Object.entries(a.personas),s=r.find(([i,p])=>{const m=a.persona_descriptions?.[i]?.description??"";return p===e.name1&&m===(a.persona_description??"")});if(s)return s[0];const o=r.find(([i,p])=>p===e.name1);if(o)return o[0]}if(a?.default_persona)return a.default_persona}catch{}return""}function ns(){if(!n.personaThumbnailUnsupported)try{const t=document.querySelector("#user_avatar_block .avatar-container[data-avatar-id] img[src]")?.getAttribute("src")||"";t&&t.includes("User Avatars/")&&!t.includes("thumbnail")&&(n.personaThumbnailUnsupported=!0)}catch{}}function jt(t){const e=String(t||"").trim();if(!e)return"img/ai4.png";const a=n.avatarCacheBust.get(e);return`User Avatars/${encodeURIComponent(e)}${a?`?t=${a}`:""}`}function ba(t){const e=String(t||"").trim();if(!e||e==="none")return"";const a=e.match(/url\((['"]?)(.*?)\1\)/i)?.[2]?.trim()||"";return ut(a)?"":a}function ut(t){const e=String(t||"").trim();return!!(!e||e.includes("R0lGODlhAQAB")||e.includes("R0lGODdhAQAB")||e.includes("iVBORw0KGgoAAAANSUhEUgAAAAEAAAAB")||e.startsWith("data:image/")&&e.length<240||e==="about:blank")}function Oe(t){if(!t||typeof t.getAttribute!="function")return"";for(const e of["data-src","data-lazy-src","data-original","data-url","data-echo","data- lazy"]){const a=String(t.getAttribute(e)||"").trim();if(a&&!ut(a))return a}return""}function fa(t){if(typeof t!="string")return!1;const e=t.trim();return!e||e.length>2e6||ut(e)?!1:e.startsWith("https://")||e.startsWith("http://")||e.startsWith("data:image/")||e.startsWith("blob:")||e.startsWith("/user/images/")||e.startsWith("user/images/")||e.startsWith("/assets/")||e.startsWith("assets/")?!0:/\.(png|webp|jpg|jpeg|gif|avif|svg)(\?.*)?$/i.test(e)}function Ot(t,e){const a=String(t||"").trim();if(!a||ut(a)||a.endsWith("img/ai4.png")||a==="img/ai4.png")return!1;if(a.startsWith("blob:")||a.startsWith("data:image/"))return!0;const r=String(e||"").trim(),s=encodeURIComponent(r);try{const o=new URL(a,globalThis.location?.href||"http://127.0.0.1/");if(!(!globalThis.location?.origin||globalThis.location.origin==="null"||o.origin===globalThis.location.origin))return!0;const i=o.pathname||"";if(i.endsWith("/thumbnail")&&o.searchParams.get("type")==="persona"){const p=o.searchParams.get("file")||"";return!!(r&&p&&p!==r)}return i.includes("/User%20Avatars/")||i.includes("/User Avatars/")?!!(r&&!i.endsWith(`/${s}`)&&!i.endsWith(`/${r}`)):!0}catch{return!a.includes("thumbnail?type=persona")&&!a.includes(`User Avatars/${s}`)&&!a.includes(`User Avatars/${r}`)}}function os(t){const e=String(t||"").trim();return!e||e.startsWith("blob:")||ut(e)?!1:e.startsWith("data:image/")?e.length<=48e3:!0}function is(){n.avatarCacheSaveTimer&&clearTimeout(n.avatarCacheSaveTimer),n.avatarCacheSaveTimer=setTimeout(()=>{n.avatarCacheSaveTimer=null,q()},1500)}function Gt(t,e){const a=String(t||"").trim(),r=String(e||"").trim();if(!a||!r||ut(r))return!1;const s=n.resolvedExternalAvatars.get(a);n.resolvedExternalAvatars.set(a,r),n.whitePlaceholderIds.delete(a);try{const o=V();os(r)&&o.avatarUrlCache[a]!==r&&(o.avatarUrlCache[a]=r,is())}catch{}if(s!==r){try{const o=globalThis.CSS?.escape?globalThis.CSS.escape(a):a.replaceAll('"','\\"');document.querySelectorAll(`#st_pw_inline_left_panel img[data-avatar-id="${o}"], #stm_pw_wardrobe_modal img[data-avatar-id="${o}"], #st_pw_native_persona_helper img[data-avatar-id="${o}"]`).forEach(i=>{i.getAttribute("src")!==r&&(i.dataset.triedExt="1",i.classList.remove("st-pw-placeholder-pending"),i.setAttribute("src",r))})}catch{}return!0}return!1}function ne(){let t=0;try{const e=G(),a=e.powerUserSettings||globalThis.power_user||{},r=a.personas&&typeof a.personas=="object"?a.personas:{},s=a.persona_descriptions&&typeof a.persona_descriptions=="object"?a.persona_descriptions:{},o=new Set([...Object.keys(r),...Object.keys(s),...n.diskAvatarSet instanceof Set?[...n.diskAvatarSet]:[]]);if(o.size===0)return 0;const i=h=>{if(fa(h))return h.trim();if(h&&typeof h=="object"&&!Array.isArray(h)){for(const b of["avatarUrl","avatar_url","cloudAvatar","cloud_avatar","customAvatar","custom_avatar","url","src","image","img","icon"])if(fa(h[b]))return h[b].trim()}return""};for(const h of o){const b=s[h];if(!b||typeof b!="object")continue;const g=i(b);g&&Ot(g,h)&&Gt(h,g)&&t++}const p=(h,b=0)=>{if(!h||typeof h!="object"||b>3)return;if(Array.isArray(h)){if(h.length>2e3)return;for(const v of h){if(!v||typeof v!="object")continue;const l=String(v.avatarId||v.avatar||v.id||v.key||v.file||"").trim();if(l&&o.has(l)){const c=i(v);c&&Ot(c,l)&&Gt(l,c)&&t++}}return}const g=Object.entries(h);if(!(g.length>3e3))for(const[v,l]of g){if(o.has(v)){const c=i(l);if(c&&Ot(c,v)){Gt(v,c)&&t++;continue}}l&&typeof l=="object"&&p(l,b+1)}},m=e.extensionSettings||{};for(const[h,b]of Object.entries(m))h===X||!b||typeof b!="object"||p(b,0);if(typeof globalThis.localStorage<"u")for(let h=0;h<globalThis.localStorage.length;h++){const b=globalThis.localStorage.key(h)||"";if(!/avatar|persona|tuchuang|cloud|img|pic|图床|头像|人设/i.test(b)||b.includes(X))continue;const g=globalThis.localStorage.getItem(b)||"";if(!(!g||g.length>2e6||g[0]!=="{"&&g[0]!=="["))try{p(JSON.parse(g),0)}catch{}}}catch{}return t}function wa(t){try{if(!(t instanceof HTMLImageElement)||!t.complete)return!1;const e=t.naturalWidth||0,a=t.naturalHeight||0;if(e===0||a===0)return!1;if(e<=4&&a<=4)return!0;if(!n._probeCanvas&&typeof document.createElement=="function"){const v=document.createElement("canvas");typeof v.getContext=="function"&&(v.width=6,v.height=6,n._probeCanvas=v)}const r=n._probeCanvas?.getContext?.("2d",{willReadFrequently:!0});if(!r)return!1;r.clearRect(0,0,6,6),r.drawImage(t,0,0,6,6);const s=r.getImageData(0,0,6,6).data;let o=255,i=0,p=255,m=0,h=255,b=0,g=255;for(let v=0;v<s.length;v+=4){const l=s[v],c=s[v+1],d=s[v+2],u=s[v+3];l<o&&(o=l),l>i&&(i=l),c<p&&(p=c),c>m&&(m=c),d<h&&(h=d),d>b&&(b=d),u<g&&(g=u)}return g===0&&i===0&&m===0&&b===0||g>=240&&o>=235&&p>=235&&h>=235&&i-o<=6&&m-p<=6&&b-h<=6}catch{return!1}}function oe(){let t=0;try{const e=document.querySelector("#user_avatar_block");if(!e)return 0;e.querySelectorAll(".avatar-container[data-avatar-id]").forEach(a=>{const r=a.getAttribute("data-avatar-id")?.trim();if(!r)return;const s=a.querySelector(".avatar"),o=a.querySelectorAll("img");for(const i of o){const p=Oe(i),m=[p,i.getAttribute("src"),i.currentSrc];for(const b of m){const g=String(b||"").trim();if(!(!g||ut(g))&&Ot(g,r)){Gt(r,g)&&t++;return}}const h=String(p||i.currentSrc||i.getAttribute("src")||"").trim();if(h&&!ut(h)&&n.whitePlaceholderIds.has(r)&&(p||i.complete&&i.naturalWidth>4&&!wa(i))){n.whitePlaceholderIds.delete(r),n.avatarCacheBust.set(r,Date.now()),Gt(r,`${h}${h.includes("?")?"&":"?"}t=${Date.now()}`),t++;return}}for(const i of[s,a]){if(!i)continue;const p=ba(i.style?.backgroundImage);if(p&&Ot(p,r)){Gt(r,p)&&t++;return}}})}catch{}return t}function ge(t){t&&(t.classList?.remove?.("st-pw-left-taken","st-pw-harvesting-col"),Array.from(t.children||[]).forEach(e=>{!e||!e.style||e.dataset?.stPwHiddenNative==="1"&&(delete e.dataset.stPwHiddenNative,e.style.removeProperty?.("display"),e.style.removeProperty?.("position"),e.style.removeProperty?.("left"),e.style.removeProperty?.("top"),e.style.removeProperty?.("width"),e.style.removeProperty?.("height"),e.style.removeProperty?.("overflow"),e.style.removeProperty?.("opacity"),e.style.removeProperty?.("pointer-events"),e.style.removeProperty?.("clip-path"),e.style.removeProperty?.("z-index"))}))}function Re(t){if(t){if(!V().enhanceNativePersonaPanel||n.useRawNativeLeftList){ge(t);return}t.classList?.add?.("st-pw-left-taken"),n.isHarvestingAvatars?t.classList?.add?.("st-pw-harvesting-col"):t.classList?.remove?.("st-pw-harvesting-col"),Array.from(t.children||[]).forEach(e=>{!e||!e.style||e.id==="st_pw_inline_left_panel"||e.id==="form_upload_avatar"||(e.dataset&&(e.dataset.stPwHiddenNative="1"),n.isHarvestingAvatars&&e.id==="user_avatar_block"?(e.style.removeProperty?.("display"),e.style.setProperty?.("position","fixed","important"),e.style.setProperty?.("left","0","important"),e.style.setProperty?.("top","0","important"),e.style.setProperty?.("width","1px","important"),e.style.setProperty?.("height","1px","important"),e.style.setProperty?.("overflow","hidden","important"),e.style.setProperty?.("opacity","0.0001","important"),e.style.setProperty?.("pointer-events","none","important"),e.style.setProperty?.("clip-path","inset(50%)","important"),e.style.setProperty?.("z-index","-9999","important")):e.style.setProperty?.("display","none","important"))})}}async function De({manual:t=!1}={}){if(ne(),oe(),n.isHarvestingAvatars||!t&&n.hasCompletedFullHarvestThisSession&&n.whitePlaceholderIds.size===0)return;n.isHarvestingAvatars=!0,n.hasCompletedFullHarvestThisSession=!0;const e=n.resolvedExternalAvatars.size,a=document.querySelector("#PersonaManagement"),r=document.querySelector("#PersonaManagement .persona_management_left_column"),s=!!(a&&a.classList.contains("closedDrawer"));s&&a.classList.add("st-pw-harvesting-drawer"),Re(r);try{await vt();const o=G().accountStorage||globalThis.localStorage,i="Personas_PerPage",p=o?.getItem?.(i)??null;if(!n.useRawNativeLeftList&&typeof n.hostPersonasModule?.getUserAvatars=="function")try{o?.setItem?.(i,"1000"),await n.hostPersonasModule.getUserAvatars(!0,dt())}catch(m){console.warn(`[${X}] 唤醒原生 getUserAvatars 采集跳过:`,m)}finally{p!=null?o?.setItem?.(i,String(p)):o?.removeItem?.(i)}for(const m of[120,450,1100,2400])await new Promise(h=>setTimeout(h,m)),ne(),oe()}finally{s&&a&&a.classList.remove("st-pw-harvesting-drawer"),n.isHarvestingAvatars=!1,Re(r)}if(t){const o=Math.max(0,n.resolvedExternalAvatars.size-e);N(),j(),globalThis.toastr?.success?.(o>0?`已同步捕获 ${o} 个云端/美化头像（共缓存 ${n.resolvedExternalAvatars.size} 个）`:"已同步刷新人设与头像列表")}}function We(t=220){n.isHarvestingAvatars||n.hasCompletedFullHarvestThisSession||n.harvestTimerId||(n.harvestTimerId=setTimeout(()=>{n.harvestTimerId=null,De({manual:!1})},t))}function ls(){if(typeof MutationObserver>"u")return;const t=document.querySelector("#PersonaManagement");if(!t)return;let e=null;const a=()=>{e&&clearTimeout(e),e=setTimeout(()=>{e=null,oe()>0&&!n.hasCompletedFullHarvestThisSession&&We(180)},80)},r=new MutationObserver(s=>{let o=!1,i=!1;const p=document.querySelector("#user_avatar_block");for(const m of s)m.target===t&&m.attributeName==="class"?t.classList.contains("openDrawer")&&(o=!0):p&&(m.target===p||p.contains(m.target))&&(i=!0);o?(Ct(),a()):i&&a()});r.observe(t,{attributes:!0,attributeFilter:["class","src","style","data-src","data-lazy-src"],childList:!0,subtree:!0}),n.disposers.push(()=>{e&&clearTimeout(e),r.disconnect()})}function ve(t){const e=String(t||"").trim();if(!e)return"img/ai4.png";ns();const a=n.avatarCacheBust.get(e);if(!a){const r=n.resolvedExternalAvatars.get(e);if(r&&!ut(r))return r;try{const s=globalThis.CSS?.escape?globalThis.CSS.escape(e):e.replaceAll('"','\\"'),o=document.querySelector(`#user_avatar_block .avatar-container[data-avatar-id="${s}"]`);if(o){const i=o.querySelector("img"),p=Oe(i);if(p)return Ot(p,e)&&n.resolvedExternalAvatars.set(e,p),p;const m=i?.getAttribute("src")?.trim()||"";if(m&&!ut(m))return Ot(m,e)&&n.resolvedExternalAvatars.set(e,m),m;const h=ba(o.querySelector(".avatar")?.style?.backgroundImage||o.style?.backgroundImage);if(h&&Ot(h,e))return n.resolvedExternalAvatars.set(e,h),h}}catch{}try{const s=V().avatarUrlCache?.[e];if(s&&!ut(s))return s}catch{}}if(!n.personaThumbnailUnsupported)try{const r=G();if(typeof r.getThumbnailUrl=="function"){const s=r.getThumbnailUrl("persona",e);return a?`${s}${s.includes("?")?"&":"?"}t=${a}`:s}}catch{}return jt(e)}function Rt(t){!t||t.dataset.avatarErrBound==="1"||(t.dataset.avatarErrBound="1",t.addEventListener("load",e=>{const a=e.target;if(!(a instanceof HTMLImageElement))return;const r=a.getAttribute("data-avatar-id");if(!r)return;const s=a.getAttribute("src")||"";if(s.endsWith("img/ai4.png")){a.classList.remove("st-pw-placeholder-pending");return}if(ut(s)){const o=Oe(a)||a.getAttribute("data-real-src")||"";if(o&&!ut(o)&&!a.dataset.restoredRealSrc){a.dataset.restoredRealSrc="1",a.classList.remove("b-lazy","lazyload"),a.classList.add("b-loaded","loaded"),a.setAttribute("data-loaded","true"),a.setAttribute("src",o);return}}if(wa(a)){const o=n.resolvedExternalAvatars.get(r)||V().avatarUrlCache?.[r]||"";if(o&&o!==s&&!a.dataset.triedExt){a.dataset.triedExt="1",a.setAttribute("src",o);return}const i=a.getAttribute("data-fallback-src")||jt(r);if(!a.dataset.triedDirect&&s!==i&&s.includes("thumbnail")){a.dataset.triedDirect="1",a.setAttribute("src",i);return}a.classList.add("st-pw-placeholder-pending"),n.whitePlaceholderIds.add(r),We(150)}else a.classList.remove("st-pw-placeholder-pending"),n.whitePlaceholderIds.delete(r)},!0),t.addEventListener("error",e=>{const a=e.target;if(!(a instanceof HTMLImageElement))return;const r=a.getAttribute("data-avatar-id");if(!r)return;const s=a.getAttribute("src")||"",o=a.getAttribute("data-fallback-src")||jt(r);try{const i=V();i.avatarUrlCache?.[r]===s&&(delete i.avatarUrlCache[r],n.resolvedExternalAvatars.delete(r),n.hasCompletedFullHarvestThisSession=!1,We(250))}catch{}if(!a.dataset.triedDirect&&s!==o){a.dataset.triedDirect="1",s.includes("thumbnail")&&s.includes("persona")&&(n.personaThumbnailUnsupported=!0,document.querySelectorAll("img[data-avatar-id][data-fallback-src]").forEach(i=>{const p=i.getAttribute("src")||"",m=i.getAttribute("data-fallback-src")||"";i!==a&&!i.dataset.triedDirect&&m&&p.includes("thumbnail")&&p.includes("persona")&&(i.dataset.triedDirect="1",i.setAttribute("src",m))})),a.setAttribute("src",o);return}a.dataset.triedDefault||(a.dataset.triedDefault="1",a.classList.remove("st-pw-placeholder-pending"),a.setAttribute("src","img/ai4.png"))},!0))}async function Fe({targetAvatarId:t=""}={}){if(t){const a=document.querySelector("#avatar_upload_overwrite"),r=document.querySelector("#avatar_upload_file");if(a&&r){a.value=t,r.click();return}dt()!==t&&await de(t,{allowChatAutoLock:!1});const s=document.querySelector("#persona_set_image_button");if(s){s.click();return}return}const e=document.querySelector("#user_avatar_block .avatar_upload");if(e)e.click();else{const a=document.querySelector("#avatar_upload_overwrite");a&&(a.value=""),document.querySelector("#avatar_upload_file")?.click()}}function ie(t){if(!t||typeof t!="object")return[];if(typeof n.hostPersonasModule?.getDedicatedPersonaEntriesFromCharacter=="function")try{const a=n.hostPersonasModule.getDedicatedPersonaEntriesFromCharacter(t);if(Array.isArray(a))return a}catch{}const e=t?.data?.extensions?.luker?.dedicated_personas;if(Array.isArray(e))return e;if(typeof t?.json_data=="string"&&t.json_data.trim())try{const a=JSON.parse(t.json_data)?.data?.extensions?.luker?.dedicated_personas;if(Array.isArray(a))return a}catch{}return[]}function tt(){let t=null;try{t=G()}catch{}const e=t?.powerUserSettings||globalThis.power_user||{},a=e.personas&&typeof e.personas=="object"?e.personas:{},r=e.persona_descriptions&&typeof e.persona_descriptions=="object"?e.persona_descriptions:{},s=Array.isArray(t?.characters)&&t.characters.length>0?t.characters:n.cachedHostCharacters,o=re(),i=new Map(o.map(w=>[w.avatar,w])),p=new Map(o.map(w=>[w.name.toLowerCase(),w])),m=Array.isArray(t?.groups)?t.groups:[],h=new Map(m.map(w=>[String(w.id),String(w.name||w.id)])),b=dt(),g=new Map,v=n.diskAvatarFetched&&n.diskAvatarSet instanceof Set&&n.diskAvatarSet.size>0;let l=0,c=0;for(const[w,f]of Object.entries(a)){const y=String(w||"").trim();if(!y)continue;const _=y===b;if(v&&!n.diskAvatarSet.has(y)&&!_){l++;continue}const A=r[y]||{},I=String(A.lorebook||_&&e.persona_description_lorebook||""),L=Array.isArray(A.connections)?A.connections:[];g.set(y,{avatarId:y,name:String(f||y),description:String(A.description??(_?e.persona_description??"":"")),lorebook:I,position:A.position,depth:A.depth,role:A.role,title:String(A.title??""),connections:L,lukerDedicatedChars:[],isLukerCharacterOnly:!1,avatarUrl:ve(y),isActive:_})}const d=(w,f,y)=>{if(g.has(w))return g.get(w);const _=String(f||"").trim().toLowerCase(),A=String(y||"").trim();if(!_)return null;for(const I of g.values())if(I.name.trim().toLowerCase()===_&&I.description.trim()===A)return I;for(const I of g.values())if(I.name.trim().toLowerCase()===_&&(!A||!I.description.trim()))return I;return null};for(const w of s){const f=String(w?.name||"").trim(),y=String(w?.avatar||"").trim();if(!f)continue;const _=ie(w);for(const A of _){const I=String(A?.avatar||"").trim(),L=String(A?.name||I).trim();if(!I&&!L)continue;const E=String(A?.description??""),P=!!(I&&I===b),M=d(I,L,E);if(M)M.avatarId!==I&&c++,M.lukerDedicatedChars.includes(f)||M.lukerDedicatedChars.push(f),!M.description&&E&&(M.description=E),!M.lorebook&&A.lorebook&&(M.lorebook=String(A.lorebook)),P&&(M.isActive=!0);else{const O=I||`luker_dedicated__${f}__${L}.png`;if(v&&I&&!n.diskAvatarSet.has(I)&&!E.trim()&&!P){l++;continue}g.set(O,{avatarId:O,name:L||O,description:String(E||(P?e.persona_description??"":"")),lorebook:String(A.lorebook||P&&e.persona_description_lorebook||""),position:A.position,depth:A.depth,role:A.role,title:String(A.title??""),connections:[],lukerDedicatedChars:[f],lukerCharacterAvatars:y?[y]:[],isLukerCharacterOnly:!0,avatarUrl:ve(O),isActive:P})}}}if(n.lastExcludedOrphanCount=l,n.lastMergedDuplicateCount=c,document.querySelectorAll("#user_avatar_block .avatar-container[data-avatar-id]").forEach(w=>{const f=w.getAttribute("data-avatar-id");if(!f)return;const y=w.querySelector(".ch_name")?.textContent?.trim()||w.getAttribute("title")||f,_=w.querySelector(".ch_description")?.textContent?.trim()||"",A=ve(f),I=w.classList.contains("selected")||f===b,L=r[f]||{};if(!g.has(f))g.set(f,{avatarId:f,name:y,description:String(L.description??_),lorebook:String(L.lorebook??""),title:String(L.title??""),connections:Array.isArray(L.connections)?L.connections:[],lukerDedicatedChars:[],isLukerCharacterOnly:!1,avatarUrl:A,isActive:I});else{const E=g.get(f);I&&(E.isActive=!0),A&&(E.avatarUrl=A)}}),!(typeof n.hostPersonasModule?.getDedicatedPersonaEntriesFromCharacter=="function"||typeof n.hostPersonasModule?.setCharacterDedicatedPersonaEntries=="function")&&v){for(const w of n.diskAvatarSet)if(!g.has(w)){const f=r[w]||{},y=w==="user-default.png"||w===b&&t?.name1?String(t?.name1||"User"):w.replace(/\.(png|webp|jpg|jpeg|gif)$/i,"");g.set(w,{avatarId:w,name:String(a[w]||y),description:String(f.description??(w===b?e.persona_description??"":"")),lorebook:String(f.lorebook??(w===b?e.persona_description_lorebook??"":"")),title:String(f.title??""),connections:Array.isArray(f.connections)?f.connections:[],lukerDedicatedChars:[],isLukerCharacterOnly:!1,avatarUrl:ve(w),isActive:w===b})}}const u=[...g.values()];for(const w of u){const f=ot(w.avatarId),y=new Set(f.boundCharacters.filter(Boolean));for(const _ of w.lukerDedicatedChars||[])_&&y.add(_);for(const _ of w.connections)if(_?.id){if(_.type==="character"){const A=i.get(_.id)?.name||String(_.id).replace(/\.(png|webp|jpg|jpeg)$/i,"");A&&y.add(A)}else if(_.type==="group"){const A=h.get(String(_.id));A&&y.add(A)}}f.boundCharacters=[...y],w.meta=f,w.resolvedChars=f.boundCharacters.map(_=>{const A=p.get(_.toLowerCase());return{name:_,avatar:A?.avatar||"",avatarUrl:A?.avatarUrl||"",isCurrent:!!A?.isCurrent}})}return u}function He(t){return Et(String(t||"").replaceAll("/","·"))}function ye(t){const e=new Map;for(const a of t||[]){const r=He(a?.name);if(!r)continue;const s=r.toLowerCase();e.has(s)||e.set(s,{name:r,keyLower:s,members:[]}),e.get(s).members.push(a)}return[...e.values()].filter(a=>a.members.length>=2).sort((a,r)=>r.members.length!==a.members.length?r.members.length-a.members.length:a.name.localeCompare(r.name,"zh-CN"))}function cs(t){const e=V(),a=Array.isArray(t)?t:tt(),r=ye(a);if(r.length===0)return{groupCount:0,memberCount:0};const s=[...new Set(e.groups.filter(Boolean))];let o=0,i=0;for(const p of r){const m=s.find(b=>{const g=at(b);return b.toLowerCase()===p.keyLower||g.isSubgroup&&g.child.toLowerCase()===p.keyLower})||p.name;e.groups.includes(m)||e.groups.push(m),Array.isArray(e.excludedAutoSameNames)&&(e.excludedAutoSameNames=e.excludedAutoSameNames.filter(b=>String(b||"").trim().toLowerCase()!==p.keyLower));for(const b of p.members)zt(ot(b.avatarId),m),i++;n.collapsedSections.delete(`group:${m}`);const h=at(m);h.isSubgroup&&n.collapsedSections.delete(`gparent:${h.parent}`),o++}return yt(),N(),q(),{groupCount:o,memberCount:i}}function le(t){const e=V(),a=re(),r=new Map(a.map(c=>[c.name.toLowerCase(),c])),s=Lt(),o=new Map;for(const c of t)for(const d of c.meta.boundCharacters){const u=String(d||"").trim();if(!u)continue;const w=u.toLowerCase();if(!o.has(w)){const f=r.get(w);o.set(w,{id:`char:${u}`,type:"character",name:f?.name||u,avatarUrl:f?.avatarUrl||"",isCurrentChar:!!(s&&s.name.toLowerCase()===w),members:[]})}o.get(w).members.push(c)}const i=[...o.values()].sort((c,d)=>c.isCurrentChar!==d.isCurrentChar?c.isCurrentChar?-1:1:d.members.length!==c.members.length?d.members.length-c.members.length:c.name.localeCompare(d.name,"zh-CN")),p=new Set(e.groups.filter(Boolean));for(const c of t)for(const d of rt(c.meta))p.add(d);const m=ye(t),h=new Map,b=new Map;if(e.autoGroupSameName&&m.length>0){const c=new Set((e.excludedAutoSameNames||[]).map(u=>String(u||"").trim().toLowerCase())),d=[...p];for(const u of m){const w=d.find(f=>{const y=at(f);return f.toLowerCase()===u.keyLower||y.isSubgroup&&y.child.toLowerCase()===u.keyLower});w?(h.set(u.keyLower,w),b.set(w,{bucket:u,isAutoOnly:!1})):c.has(u.keyLower)||(p.add(u.name),h.set(u.keyLower,u.name),b.set(u.name,{bucket:u,isAutoOnly:!0}))}}const g=new Set,v=[...p].map(c=>{const d=b.get(c)||null,u=t.filter(f=>{if(xe(f.meta,c))return!0;if(e.autoGroupSameName){const y=He(f.name).toLowerCase();if(y&&h.get(y)===c)return!0}return!1});for(const f of u)g.add(f.avatarId);const w=u.find(f=>f.isActive)||u[0]||null;return{id:`group:${c}`,type:"group",name:c,isSameNameGroup:!!d,isAutoSameNameOnly:!!d?.isAutoOnly,repAvatarUrl:d&&w?w.avatarUrl:"",members:u}}),l=t.filter(c=>c.meta.boundCharacters.length===0&&!g.has(c.avatarId));return{characterGroups:i,customGroups:v,ungroupedMembers:l,sameNameBuckets:m}}async function It(t,e,{skipRefresh:a=!1}={}){const r=String(e||"").trim();if(!t||!r)return;const s=ot(t);s.boundCharacters.some(o=>o.toLowerCase()===r.toLowerCase())||s.boundCharacters.push(r);try{const o=G(),i=Array.isArray(o.characters)&&o.characters.length>0?o.characters:n.cachedHostCharacters,p=Lt()?.avatar||"",m=i.filter(g=>String(g?.name||"").trim().toLowerCase()===r.toLowerCase()).sort((g,v)=>g?.avatar===p?-1:v?.avatar===p?1:0),h=o.powerUserSettings||globalThis.power_user;if(h){h.persona_allow_multi_connections=!0;const g=document.querySelector("#persona_allow_multi_connections");g&&(g.checked=!0)}const b=typeof n.hostPersonasModule?.setCharacterDedicatedPersonaEntries=="function";for(const g of m)if(b)ie(g).length>0&&Object.values(V().profiles||{}).filter(v=>Array.isArray(v?.boundCharacters)&&v.boundCharacters.some(l=>String(l||"").trim().toLowerCase()===r.toLowerCase())).length>=2&&await n.hostPersonasModule.setCharacterDedicatedPersonaEntries(g.avatar,[],{restoreRemovedToGlobal:!0});else if(g?.avatar&&h){h.persona_descriptions||(h.persona_descriptions={}),h.persona_descriptions[t]||(h.persona_descriptions[t]={description:"",position:0,depth:2,role:0,lorebook:"",title:"",connections:[]}),Array.isArray(h.persona_descriptions[t].connections)||(h.persona_descriptions[t].connections=[]);const v=h.persona_descriptions[t].connections;v.some(l=>l.type==="character"&&l.id===g.avatar)||v.push({type:"character",id:g.avatar})}a||(n.hostPersonasModule?.updatePersonaConnectionsAvatarList?.(),n.hostPersonasModule?.updatePersonaUIStates?.())}catch{}a||(N(),q(),j())}async function Vt(t,e,{skipRefresh:a=!1}={}){const r=String(e||"").trim();if(!t||!r)return;const s=ot(t);s.boundCharacters=s.boundCharacters.filter(o=>o.toLowerCase()!==r.toLowerCase());try{const o=G(),i=Array.isArray(o.characters)&&o.characters.length>0?o.characters:n.cachedHostCharacters,p=Lt()?.avatar||"",m=i.filter(b=>String(b?.name||"").trim().toLowerCase()===r.toLowerCase()).sort((b,g)=>b?.avatar===p?-1:g?.avatar===p?1:0),h=o.powerUserSettings||globalThis.power_user;for(const b of m){if(b?.avatar&&typeof n.hostPersonasModule?.setCharacterDedicatedPersonaEntries=="function"){const g=ie(b),v=g.filter(l=>String(l?.avatar||"").trim()!==t);v.length!==g.length&&await n.hostPersonasModule.setCharacterDedicatedPersonaEntries(b.avatar,v,{restoreRemovedToGlobal:!0})}b?.avatar&&Array.isArray(h?.persona_descriptions?.[t]?.connections)&&(h.persona_descriptions[t].connections=h.persona_descriptions[t].connections.filter(g=>!(g.type==="character"&&g.id===b.avatar)))}a||(n.hostPersonasModule?.updatePersonaConnectionsAvatarList?.(),n.hostPersonasModule?.updatePersonaUIStates?.())}catch{}a||(N(),q(),j())}function Qt(){const t=new Set(tt().map(e=>e.avatarId));for(const e of[...n.multiSelectedIds])t.has(e)||n.multiSelectedIds.delete(e);return[...n.multiSelectedIds]}function ce(){const t=n.multiSelectedIds.size,e=t>0;document.querySelectorAll("#st_pw_inline_left_panel .st-pw-persona-item[data-avatar-id], #stm_pw_wardrobe_modal .st-pw-persona-item[data-avatar-id]").forEach(a=>{const r=a.getAttribute("data-avatar-id")||"",s=n.multiSelectedIds.has(r);a.classList.toggle("is-multi-checked",s);const o=a.querySelector(".st-pw-multi-check");o&&o.checked!==s&&(o.checked=s)}),document.querySelectorAll(".st-pw-multi-count-num").forEach(a=>{a.textContent=String(t)}),document.querySelectorAll(".st-pw-toggle-multi-btn").forEach(a=>{n.multiSelectMode?(a.classList.add("is-active-mode"),a.innerHTML=`<i class="fa-solid fa-check-double"></i> 完成${t>0?` (${t})`:""}`):(a.classList.remove("is-active-mode"),a.innerHTML='<i class="fa-solid fa-square-check"></i> 多选')}),document.querySelectorAll(".st-pw-multi-group-select, .st-pw-multi-char-select, .st-pw-multi-book-select, .st-pw-multi-fav-on, .st-pw-multi-fav-off, .st-pw-multi-export, .st-pw-multi-delete, .st-pw-multi-clear").forEach(a=>{a.disabled=!e})}async function ds(t){const e=Qt();if(e.length===0)return;const a=V();if(t==="__new__"){xt({mode:"create_group",preselectedIds:e,onSaved:()=>{n.multiSelectedIds.clear(),j()}});return}if(t==="__ungroup__"){for(const s of e)Dt(ot(s),[]);n.multiSelectedIds.clear(),N(),q(),j(),globalThis.toastr?.success?.(`已清空 ${e.length} 个 User 的全部自定义分组`);return}if(String(t||"").startsWith("remove:")){const s=String(t).slice(7).trim();if(!s)return;for(const o of e)ae(ot(o),s);n.multiSelectedIds.clear(),N(),q(),j(),globalThis.toastr?.success?.(`已将 ${e.length} 个 User 从分组「${s}」移出`);return}const r=String(t||"").replace(/^add:/,"").trim();if(r){a.groups.includes(r)||a.groups.push(r);for(const s of e)zt(ot(s),r);n.collapsedSections.delete(`group:${r}`),yt(),n.multiSelectedIds.clear(),N(),q(),j(),globalThis.toastr?.success?.(`已将 ${e.length} 个 User 加入分组「${r}」`)}}async function ps(t){const e=Qt();if(e.length===0||!t)return;if(t==="__clear_all_chars__"){if(!await St("批量解绑角色卡",`确定清空所选 ${e.length} 个 User 身上的全部角色连线/绑定吗？`))return;const r=tt(),s=new Map(r.map(o=>[o.avatarId,o]));for(const o of e){const i=[...s.get(o)?.meta?.boundCharacters||[]];for(const m of i)await Vt(o,m,{skipRefresh:!0});const p=ot(o);p.boundCharacters=[];try{const m=G().powerUserSettings||globalThis.power_user;Array.isArray(m?.persona_descriptions?.[o]?.connections)&&(m.persona_descriptions[o].connections=[])}catch{}}n.hostPersonasModule?.updatePersonaConnectionsAvatarList?.(),n.hostPersonasModule?.updatePersonaUIStates?.(),n.multiSelectedIds.clear(),N(),q(),j(),globalThis.toastr?.success?.(`已清空 ${e.length} 个 User 的全部角色绑定`);return}let a=t;if(t==="__custom_char__"){const r=await te("批量绑定到角色名","",{subtitle:`将选中的 ${e.length} 个 User 绑定到同一角色组`,placeholder:"输入角色名称…"});if(!r||!r.trim())return;a=r.trim()}await vt();for(const r of e)await It(r,a,{skipRefresh:!0});n.hostPersonasModule?.updatePersonaConnectionsAvatarList?.(),n.hostPersonasModule?.updatePersonaUIStates?.(),n.collapsedSections.delete(`char:${a}`),yt(),n.multiSelectedIds.clear(),N(),q(),j(),globalThis.toastr?.success?.(`已将 ${e.length} 个 User 绑定到角色「${a}」`)}async function us(t){if(!t)return!1;const e=tt().find(s=>s.avatarId===t),a=[...e?.meta?.boundCharacters||[]];if(a.length===0||!await St("清空绑定角色卡",`确定清空「${e?.name||t}」绑定的全部 ${a.length} 张角色卡吗？`))return!1;await vt();for(const s of a)await Vt(t,s,{skipRefresh:!0});const r=ot(t);r.boundCharacters=[];try{const s=G().powerUserSettings||globalThis.power_user;Array.isArray(s?.persona_descriptions?.[t]?.connections)&&(s.persona_descriptions[t].connections=[])}catch{}return n.expandedBoundCharsForAvatar.delete(t),n.hostPersonasModule?.updatePersonaConnectionsAvatarList?.(),n.hostPersonasModule?.updatePersonaUIStates?.(),N(),q(),j(),globalThis.toastr?.success?.(`已清空「${e?.name||t}」的 ${a.length} 个角色绑定`),!0}async function ms(t){const e=Qt();if(e.length===0||!t)return;const a=t==="__clear_book__"?"":String(t).trim();await vt();for(const r of e)await $e(r,{lorebook:a});N(),q(),j(),globalThis.toastr?.success?.(a?`已为 ${e.length} 个 User 批量绑定主世界书「${a}」`:`已解绑 ${e.length} 个 User 的主世界书`)}function ga(t){const e=Qt();if(e.length!==0){for(const a of e){const r=ot(a);r.favorite=!!t}N(),q(),j(),globalThis.toastr?.success?.(t?`已批量收藏 ${e.length} 个 User`:`已取消 ${e.length} 个 User 的收藏`)}}async function va(t=null){const e=t?[t]:Qt();if(e.length===0)return;const a=dt(),r=[],s=[];for(const c of e)c==="user-default.png"||c===a||c.startsWith("luker_dedicated__")?r.push(c):s.push(c);if(s.length===0){globalThis.toastr?.warning?.("当前正在使用的人设与系统默认人设受保护，不可在批量操作中直接删除");return}const o=tt(),i=new Map(o.map(c=>[c.avatarId,c.name])),p=s.slice(0,6).map(c=>i.get(c)||c).join("、"),m=r.length>0?`
（已自动跳过 ${r.length} 个当前使用中/默认保护人设）`:"";if(!await St(t?"删除人设":`批量删除 ${s.length} 个人设`,`确定永久删除「${p}${s.length>6?"…":""}」共 ${s.length} 个人设及其头像吗？此操作不可撤销！${m}`))return;const h=G(),b=typeof h.getRequestHeaders=="function"?h.getRequestHeaders():{"Content-Type":"application/json"},g=h.powerUserSettings||globalThis.power_user||{},v=V();let l=0;for(const c of s)if(c!==dt())try{(await fetch("/api/avatars/delete",{method:"POST",headers:b,body:JSON.stringify({avatar:c})})).ok&&(l++,g.personas&&delete g.personas[c],g.persona_descriptions&&delete g.persona_descriptions[c],g.default_persona===c&&(g.default_persona=null),delete v.profiles[c],v.avatarUrlCache&&delete v.avatarUrlCache[c],n.multiSelectedIds.delete(c))}catch(d){console.warn(`[${X}] 批量删除 ${c} 跳过:`,d)}await ft();try{await n.hostPersonasModule?.getUserAvatars?.(!0,dt())}catch{}if(N(),q(),j(),l===0){globalThis.toastr?.warning?.("未删除任何人设，请确认它没有在使用中。");return}globalThis.toastr?.success?.(`已删除 ${l} 个人设${r.length?`（保留 ${r.length} 个受保护项）`:""}`)}async function de(t,{allowChatAutoLock:e=!1}={}){if(!t)return!1;await vt();const a=tt().find(u=>u.avatarId===t),r=()=>{try{const u=ot(t);u.lastUsedAt=Date.now(),q()}catch{}},s=G(),o=s?.powerUserSettings||globalThis.power_user,i=s?.chatMetadata||globalThis.chat_metadata,p=!e&&!!(i&&typeof i=="object"),m=p?Object.hasOwn(i,"persona"):!1,h=p?i.persona:void 0,b=p?Object.hasOwn(i,"last_user_persona"):!1,g=p&&i.last_user_persona?structuredClone(i.last_user_persona):void 0,v=p?Object.hasOwn(i,"luker_last_user_persona"):!1,l=p&&i.luker_last_user_persona?structuredClone(i.luker_last_user_persona):void 0,c=o?.persona_auto_lock,d=()=>{p&&(o&&(o.persona_auto_lock=c),i&&(m?i.persona=h:delete i.persona,b?i.last_user_persona=g:delete i.last_user_persona,v?i.luker_last_user_persona=l:delete i.luker_last_user_persona))};p&&o&&(o.persona_auto_lock=!1);try{if(typeof n.hostPersonasModule?.setUserAvatar=="function")return await n.hostPersonasModule.setUserAvatar(t,p?{syncChatPersona:!1}:void 0),d(),r(),globalThis.toastr?.success?.(`已切换：${a?.name||t}`),j(),!0;const u=CSS.escape?CSS.escape(t):t.replaceAll('"','\\"'),w=document.querySelector(`#user_avatar_block .avatar-container[data-avatar-id="${u}"]`);if(w)return w.click(),d(),r(),globalThis.toastr?.success?.(`已切换：${a?.name||t}`),j(),!0;try{if(typeof s.executeSlashCommandsWithOptions=="function")return await s.executeSlashCommandsWithOptions(`/persona-set mode=lookup "${t}"`),d(),r(),globalThis.toastr?.success?.(`已切换：${a?.name||t}`),j(),!0}catch(f){console.warn(`[${X}] /persona-set 切换失败:`,f)}}finally{d()}return!1}async function $e(t,{description:e,lorebook:a}){try{const r=G(),s=r.powerUserSettings||globalThis.power_user,o=t===dt(),i=!!(s?.personas&&Object.hasOwn(s.personas,t));if(s&&((i||!s.persona_descriptions?.[t])&&(s.persona_descriptions||(s.persona_descriptions={}),i&&!s.persona_descriptions[t]&&(s.persona_descriptions[t]={description:"",position:0,depth:2,role:0,lorebook:"",title:"",connections:[]})),e!==void 0&&(s.persona_descriptions?.[t]&&(s.persona_descriptions[t].description=e),o&&(s.persona_description=e)),a!==void 0&&(s.persona_descriptions?.[t]&&(s.persona_descriptions[t].lorebook=a),o&&(s.persona_description_lorebook=a))),typeof n.hostPersonasModule?.setCharacterDedicatedPersonaEntries=="function"){const p=Array.isArray(r.characters)?r.characters:[];for(const m of p){if(!m?.avatar)continue;const h=ie(m),b=h.findIndex(g=>String(g?.avatar||"").trim()===t);if(b!==-1){const g=h.map((v,l)=>l!==b?v:{...v,...e!==void 0?{description:e}:{},...a!==void 0?{lorebook:a}:{}});await n.hostPersonasModule.setCharacterDedicatedPersonaEntries(m.avatar,g)}}}if(o){if(e!==void 0){const p=document.querySelector("#persona_description");p&&p.value!==e&&(p.value=e,p.dispatchEvent(new Event("input",{bubbles:!0})))}if(a!==void 0){const p=document.querySelector("#persona_lore_button");p&&p.classList.toggle("world_set",!!a);const m=document.querySelector("#persona_description_lorebook");m&&(m.value=a||"")}n.hostPersonasModule?.setPersonaDescription?.()}return q(),j(),!0}catch(r){return console.error(`[${X}] 更新 Persona 数据失败:`,r),!1}}async function ya(t,e,a=null){const r=String(e||"").trim();if(!t||!r)return null;let s=t.description||"";if(t.isActive){const p=document.querySelector("#persona_description");p&&typeof p.value=="string"&&(s=p.value)}const o=t.lorebook||"",i={};if(o)try{const p=await pe(o);for(const[m,h]of Object.entries(p?.entries||{}))h&&typeof h=="object"&&(i[m]={disable:!!h.disable,constant:!!h.constant})}catch(p){console.warn(`[${X}] 快照读取主世界书条目状态跳过:`,p)}return{id:a||`preset_${Date.now()}_${Math.random().toString(36).slice(2,6)}`,name:r,updatedAt:Date.now(),description:s,lorebook:o,primaryEntryStates:i,extraWorldbooks:structuredClone(t.meta.extraWorldbooks||[]),traits:structuredClone(t.meta.traits||[])}}async function _e(t,e){if(!t)return!1;const a=ot(t.avatarId),r=a.presets.find(p=>p.id===e);if(!r)return!1;a.extraWorldbooks=structuredClone(r.extraWorldbooks||[]),a.traits=structuredClone(r.traits||[]),a.activePresetId=r.id;const s=r.lorebook!==void 0?r.lorebook:t.lorebook,o=r.description!==void 0?r.description:t.description;$e(t.avatarId,{description:o,lorebook:s});const i=r.primaryEntryStates;if(s&&i&&typeof i=="object"&&Object.keys(i).length>0)try{const p=await pe(s);let m=!1;for(const[h,b]of Object.entries(i))p?.entries?.[h]&&b&&(!!p.entries[h].disable!=!!b.disable&&(p.entries[h].disable=!!b.disable,m=!0),!!p.entries[h].constant!=!!b.constant&&(p.entries[h].constant=!!b.constant,m=!0));m&&await Tt(s,p)}catch(p){console.warn(`[${X}] 还原快照主世界书条目开关失败:`,p)}return q(),j(),globalThis.toastr?.success?.(`已切换至状态快照「${r.name}」`),!0}async function Be(t,{customName:e="",fromPreset:a=null}={}){if(!t)return null;await vt();const r=a?`${t.name} (${a.name})`:`${t.name} (变体)`,s=e||await te("输入克隆出的新 User 变体名称",r,{subtitle:"将连同头像、头像轮换、世界书、随身设定与状态快照完整克隆"});if(!s||!s.trim())return null;const o=s.trim(),i=o.replace(/[^a-zA-Z0-9]/g,"").slice(0,20)||"variant",p=`${Date.now()}-${i}.png`,m=G(),h=m.powerUserSettings;try{let y=null;for(const _ of[t.avatarUrl,`/User Avatars/${encodeURIComponent(t.avatarId)}`,"/img/ai4.png"])if(_)try{const A=await fetch(_);if(A.ok){y=await A.blob();break}}catch{}if(y){const _=new File([y],"avatar.png",{type:y.type||"image/png"}),A=new FormData;A.append("avatar",_),A.append("overwrite_name",p);const I=typeof m.getRequestHeaders=="function"?{...m.getRequestHeaders({omitContentType:!0})}:{};delete I["Content-Type"],delete I["content-type"],await fetch("/api/avatars/upload",{method:"POST",headers:I,cache:"no-cache",body:A})}}catch(y){console.warn(`[${X}] 克隆头像上传警告（将继续写入人设记录）:`,y)}const b=a&&a.description!==void 0?a.description:t.description||"",g=a&&a.lorebook!==void 0?a.lorebook:t.lorebook||"",v=h?.persona_descriptions?.[t.avatarId]||{},l=v.position??0,c=v.depth??2,d=v.role??0;if(typeof n.hostPersonasModule?.initPersona=="function")try{await n.hostPersonasModule.initPersona(p,o,b,"",{position:l,depth:c,role:d,lorebook:g})}catch{}h&&(h.personas||(h.personas={}),h.persona_descriptions||(h.persona_descriptions={}),h.personas[p]=o,h.persona_descriptions[p]={description:b,position:l,depth:c,role:d,lorebook:g,title:"",connections:structuredClone(v.connections||[])});const u=V(),w=t.meta,f=rt(w);u.profiles[p]={favorite:!!w.favorite,group:f[0]||"",groups:[...f],tags:[...w.tags||[]],boundCharacters:[...w.boundCharacters||[]],note:w.note||"",extraWorldbooks:structuredClone(a?a.extraWorldbooks||[]:w.extraWorldbooks||[]),traits:structuredClone(a?a.traits||[]:w.traits||[]),presets:structuredClone(w.presets||[]),activePresetId:a?a.id:w.activePresetId||""};for(const y of w.boundCharacters||[])await It(p,y);Da(t.avatarId,p),q(),n.diskAvatarSet instanceof Set&&n.diskAvatarSet.add(p),await ft();try{await n.hostPersonasModule?.getUserAvatars?.(!0,p)}catch{}return n.selectedAvatarId=p,j(),globalThis.toastr?.success?.(`已完整克隆变体「${o}」`),p}function hs(t,e){const a=typeof e=="string"?e:JSON.stringify(e,null,2),r=new Blob([a],{type:"application/json"}),s=URL.createObjectURL(r),o=document.createElement("a");o.href=s,o.download=t,o.style.display="none",document.body.appendChild(o),o.click(),o.remove(),setTimeout(()=>URL.revokeObjectURL(s),3e5)}function bs(t){return new Promise((e,a)=>{if(typeof FileReader=="function"){const r=new FileReader;r.onload=()=>e(String(r.result||"")),r.onerror=()=>a(r.error||new Error("FileReader 读取失败")),r.readAsDataURL(t);return}t.arrayBuffer().then(r=>{const s=new Uint8Array(r);let o="";for(let p=0;p<s.length;p++)o+=String.fromCharCode(s[p]);const i=typeof btoa=="function"?btoa(o):globalThis.Buffer?.from(r).toString("base64")||"";e(`data:${t.type||"image/png"};base64,${i}`)}).catch(a)})}function fs(t){const e=String(t||"").trim().match(/^data:([^;,]+)?(;base64)?,(.*)$/s);if(!e)return null;const a=e[1]||"image/png",r=!!e[2],s=e[3]||"";try{if(r){const o=typeof atob=="function"?atob(s):globalThis.Buffer?.from(s,"base64").toString("binary")||"",i=new Uint8Array(o.length);for(let p=0;p<o.length;p++)i[p]=o.charCodeAt(p);return new Blob([i],{type:a})}return new Blob([decodeURIComponent(s)],{type:a})}catch{return null}}async function ws(t){const e=/^https?:\/\//i.test(String(t.avatarUrl||""))?String(t.avatarUrl):"";if(String(t.avatarUrl||"").startsWith("data:image/")&&!ut(t.avatarUrl))return{avatarDataUri:t.avatarUrl,externalAvatarUrl:e};const a=[`/User Avatars/${encodeURIComponent(t.avatarId)}`,t.avatarUrl].filter(Boolean);for(const r of a)try{const s=await fetch(r);if(!s.ok)continue;const o=await s.blob();if(!o||o.size<=68)continue;const i=await bs(o);if(i&&!ut(i))return{avatarDataUri:i,externalAvatarUrl:e}}catch{}return{avatarDataUri:"",externalAvatarUrl:e}}function gs(t,e){if(document.querySelector("dialog.st-pw-share-options[open]"))return Promise.resolve(null);fe();const a=document.createElement("dialog");return a.className="st-pw-share-options",a.setAttribute("aria-labelledby","st-pw-share-options-title"),a.innerHTML=`
    <form method="dialog">
      <h3 id="st-pw-share-options-title">导出人设分享包</h3>
      <p>人设和头像会照常导出。还想一起带走什么？</p>
      ${t?`<label><input type="checkbox" name="worldbooks"><span>关联世界书 <small>${t} 本</small></span></label>`:""}
      ${e?`<label><input type="checkbox" name="rotation"><span>头像轮换池 <small>${e} 张图片及轮换设置 · 文件会变大</small></span></label>`:""}
      <footer>
        <button type="button" class="menu_button st-pw-mini-btn" autofocus>取消</button>
        <button type="submit" class="menu_button st-pw-mini-btn st-pw-primary-btn" value="export">导出</button>
      </footer>
    </form>`,document.body.append(a),new Promise(r=>{a.querySelector('button[type="button"]').addEventListener("click",()=>a.close()),a.addEventListener("close",()=>{const s=a.returnValue==="export"?{worldbooks:a.querySelector('input[name="worldbooks"]')?.checked===!0,rotation:a.querySelector('input[name="rotation"]')?.checked===!0}:null;a.remove(),r(s)},{once:!0});try{a.showModal()}catch{a.remove(),globalThis.toastr?.error?.("当前浏览器无法打开导出选项"),r(null)}})}async function ze(t){const e=(Array.isArray(t)?t:[t]).map(u=>String(u||"").trim()).filter(Boolean);if(e.length===0)return globalThis.toastr?.warning?.("请先选择要导出的 User 人设"),!1;const a=tt(),r=new Map(a.map(u=>[u.avatarId,u])),s=e.map(u=>r.get(u)).filter(Boolean);if(s.length===0)return globalThis.toastr?.warning?.("未找到要导出的 User 人设"),!1;const o=new Set;for(const u of s){u.lorebook&&o.add(u.lorebook);for(const w of u.meta?.extraWorldbooks||[])w?.name&&o.add(w.name);for(const w of u.meta?.presets||[])w?.lorebook&&o.add(w.lorebook)}const i=new Map(s.map(u=>[u.avatarId,Wa({kind:"persona",id:u.avatarId})])),p=new Set([...i.values()].flatMap(u=>u.images.map(w=>w.path))).size,m=p?await gs(o.size,p):{rotation:!1,worldbooks:o.size>0&&await St("附带打包关联世界书？",`所选人设关联了 ${o.size} 本世界书。点「确定」一并打包；点「取消」只导出人设和头像。`)};if(!m)return!1;const h=m.rotation?Ga():null,b=G().powerUserSettings||globalThis.power_user||{},g=[];for(const u of s){let w=u.description||"";if(u.isActive){const I=document.querySelector("#persona_description");I&&typeof I.value=="string"&&(w=I.value)}const f=b.persona_descriptions?.[u.avatarId]||{},{avatarDataUri:y,externalAvatarUrl:_}=await ws(u);let A;if(h)try{A=await h.add(i.get(u.avatarId))}catch(I){return globalThis.toastr?.error?.(`没有导出分享包：${I.message}。也可以取消勾选头像轮换池再导出。`),!1}g.push({name:u.name,...A?{avatarRotation:A}:{},originalAvatarId:u.avatarId,avatarDataUri:y,externalAvatarUrl:_,description:w,lorebook:u.lorebook||"",position:f.position??0,depth:f.depth??2,role:f.role??0,title:f.title??u.title??"",profile:{favorite:!!u.meta?.favorite,group:rt(u.meta)[0]||"",groups:[...rt(u.meta)],tags:[...u.meta?.tags||[]],note:u.meta?.note||"",extraWorldbooks:structuredClone(u.meta?.extraWorldbooks||[]),traits:structuredClone(u.meta?.traits||[]),presets:structuredClone(u.meta?.presets||[]),activePresetId:u.meta?.activePresetId||""}})}const v={};if(m.worldbooks)for(const u of o)try{const w=await pe(u);w&&typeof w=="object"&&(v[u]=w)}catch(w){console.warn(`[${X}] 导出分享包读取世界书「${u}」跳过:`,w)}const l={format:"st-persona-wardrobe-share-pack",version:1,exportedAt:new Date().toISOString(),personas:g,bundledWorldbooks:v,...h?.assets.length?{rotationImages:h.assets}:{}},c=new Date().toISOString().slice(0,10);let d=`persona-share-pack-${g.length}items-${c}.json`;return g.length===1&&(d=`persona-share-${String(g[0].name||"user").replace(/[\\/:*?"<>|]/g,"_").trim().slice(0,32)||"user"}.json`),hs(d,l),globalThis.toastr?.success?.(`已导出 ${g.length} 个人设分享包${Object.keys(v).length?`（含 ${Object.keys(v).length} 本世界书）`:""}${h?.assets.length?`（含 ${h.assets.length} 张轮换图片）`:""}`),!0}async function $a(t){if(!t||typeof t!="object")throw new Error("无效的 JSON 文件内容");if(!Array.isArray(t.personas)&&t.profiles&&typeof t.profiles=="object"){const b=V();return Array.isArray(t.groups)&&(b.groups=[...new Set([...b.groups,...t.groups])]),Object.assign(b.profiles,t.profiles),N(),q(),j(),globalThis.toastr?.success?.("检测到整库配置备份，已合并恢复分组与配置"),[]}if(!Array.isArray(t.personas)||t.personas.length===0)throw new Error("分享包中未找到有效的人设数据 (personas)");await vt();const e=G(),a=e.powerUserSettings||globalThis.power_user,r=V();let s=0;if(t.bundledWorldbooks&&typeof t.bundledWorldbooks=="object"){const b=new Set(je());for(const[g,v]of Object.entries(t.bundledWorldbooks)){const l=String(g||"").trim();if(!(!l||!v||typeof v!="object")&&!b.has(l))try{await Tt(l,v),b.add(l),s++}catch(c){console.warn(`[${X}] 导入附带世界书「${l}」跳过:`,c)}}}const o=Qa(t.rotationImages,Ba);let i=0;const p=[],m=Date.now();for(let b=0;b<t.personas.length;b++){const g=t.personas[b];if(!g||typeof g!="object")continue;const v=String(g.name||`导入人设_${b+1}`).trim()||`导入人设_${b+1}`,l=v.replace(/[^a-zA-Z0-9]/g,"").slice(0,18)||"persona",c=`${m+b}-${l}.png`;let d=g.avatarDataUri?fs(g.avatarDataUri):null,u=!!(d&&d.size>68);if(!d)try{const O=await fetch("/img/ai4.png");O.ok&&(d=await O.blob())}catch{}if(d)try{const O=new File([d],"avatar.png",{type:d.type||"image/png"}),Q=new FormData;Q.append("avatar",O),Q.append("overwrite_name",c);const F=typeof e.getRequestHeaders=="function"?{...e.getRequestHeaders({omitContentType:!0})}:{};delete F["Content-Type"],delete F["content-type"],await fetch("/api/avatars/upload",{method:"POST",headers:F,cache:"no-cache",body:Q})}catch(O){console.warn(`[${X}] 导入人设头像上传告警 (${v}):`,O)}const w=String(g.description??""),f=String(g.lorebook??""),y=Number.isFinite(Number(g.position))?Number(g.position):0,_=Number.isFinite(Number(g.depth))?Number(g.depth):2,A=Number.isFinite(Number(g.role))?Number(g.role):0,I=String(g.title??"");if(typeof n.hostPersonasModule?.initPersona=="function")try{await n.hostPersonasModule.initPersona(c,v,w,I,{position:y,depth:_,role:A,lorebook:f})}catch{}a&&(a.personas||(a.personas={}),a.persona_descriptions||(a.persona_descriptions={}),a.personas[c]=v,a.persona_descriptions[c]={description:w,position:y,depth:_,role:A,lorebook:f,title:I,connections:[]});const L=g.profile&&typeof g.profile=="object"?g.profile:{},E=rt(L);for(const O of E)r.groups.includes(O)||r.groups.push(O),n.collapsedSections.delete(`group:${O}`);!u&&/^https?:\/\//i.test(String(g.externalAvatarUrl||""))&&(r.avatarUrlCache[c]=String(g.externalAvatarUrl)),r.profiles[c]={favorite:!!L.favorite,group:E[0]||"",groups:[...E],tags:Array.isArray(L.tags)?L.tags.map(O=>String(O).trim()).filter(Boolean):[],boundCharacters:[],note:String(L.note||""),extraWorldbooks:Array.isArray(L.extraWorldbooks)?structuredClone(L.extraWorldbooks):[],traits:Array.isArray(L.traits)?structuredClone(L.traits):[],presets:Array.isArray(L.presets)?structuredClone(L.presets):[],activePresetId:String(L.activePresetId||""),lastUsedAt:Date.now(),usageStats:{chats:{},extraLiveMs:0}};const{rotation:P,skipped:M}=await o(g.avatarRotation);P&&Fa({kind:"persona",id:c},P),i+=M,n.diskAvatarSet instanceof Set&&n.diskAvatarSet.add(c),p.push(c)}yt(),q(),await ft();const h=p[p.length-1]||"";if(h){try{await n.hostPersonasModule?.getUserAvatars?.(!0,dt()||h)}catch{}n.selectedAvatarId=h}return N(),j(),globalThis.toastr?.success?.(`成功导入 ${p.length} 个人设${s?`（自动补齐 ${s} 本世界书）`:""}`),i&&globalThis.toastr?.warning?.(`有 ${i} 张轮换图片无法恢复；人设和其他可用图片已导入。`),p}function vs(){let t=document.querySelector("#st_pw_share_pack_file_input");t||(t=document.createElement("input"),t.type="file",t.id="st_pw_share_pack_file_input",t.accept=".json,application/json",t.style.display="none",t.addEventListener("click",e=>e.stopPropagation()),t.addEventListener("change",async e=>{const a=e.target.files?.[0];if(a)try{const r=await a.text(),s=JSON.parse(r);await $a(s)}catch(r){globalThis.toastr?.error?.(`导入分享包失败：${r.message}`)}finally{t.value=""}}),document.body.appendChild(t)),t.click()}async function Se(t,{fromWardrobeModal:e=!1,uid:a=null}={}){const r=String(t||"").trim();if(!r)return globalThis.toastr?.warning?.("当前未绑定世界书"),!1;await vt();const s=a!=null&&String(a).trim()!=="";let o=!1,i=!1;if(s&&typeof globalThis.__TAURITAVERN__?.api?.worldInfo?.openEntry=="function")try{const p=Number.isFinite(Number(a))?Number(a):String(a).trim();(await globalThis.__TAURITAVERN__.api.worldInfo.openEntry({world:r,uid:p}))?.opened&&(o=!0,i=!0)}catch(p){console.warn(`[${X}] TauriTavern worldInfo.openEntry 降级:`,p)}if(!o&&typeof n.hostWorldInfoModule?.openWorldInfoEditor=="function")try{await n.hostWorldInfoModule.openWorldInfoEditor(r),o=!0}catch{}if(!o){const p=document.querySelector("#WorldInfo")||document.querySelector("#world_info");p&&!_a(p)&&(document.querySelector("#WIDrawerIcon")||document.querySelector("#WI_button .drawer-toggle")||document.querySelector("#WI_button"))?.click();try{const h=G();typeof h.reloadWorldInfoEditor=="function"&&h.reloadWorldInfoEditor(r,!0)}catch{}const m=document.querySelector("#world_editor_select");if(m){let h=null;for(const b of m.options){const g=(b.textContent||"").trim(),v=(b.value||"").trim();if(g===r||v===r){h=b.value;break}}h!==null&&(m.value=h,globalThis.jQuery?globalThis.jQuery(m).trigger("change"):m.dispatchEvent(new Event("change",{bubbles:!0})),o=!0)}}if(!o)return globalThis.toastr?.warning?.(`未找到世界书「${r}」`),!1;if(s&&!i){const p=String(a).trim();setTimeout(()=>{try{const m=CSS.escape?CSS.escape(p):p.replaceAll('"','\\"'),h=document.querySelector(`#world_popup_entries_list .world_entry[uid="${m}"], #world_popup_entries_list [uid="${m}"]`);h instanceof HTMLElement&&(h.scrollIntoView({behavior:"smooth",block:"center"}),h.style.outline="2px solid rgba(255, 215, 110, 0.75)",setTimeout(()=>{h.style.outline=""},1800))}catch{}},220)}if(e){const p=document.querySelector("#stm_pw_wardrobe_modal");p&&!p.classList.contains("st-pw-hidden")?(p.classList.add("st-pw-hidden"),Ge(r,{returnTo:"modal"})):Ge(r,{returnTo:"native"})}else Ge(r,{returnTo:"native"});return!0}function _a(t){if(!t)return!1;const e=window.getComputedStyle(t);return e.display!=="none"&&e.visibility!=="hidden"&&t.offsetHeight>0}function Ft(t){!t||t.dataset.backdropBound==="1"||(t.dataset.backdropBound="1",t.addEventListener("click",e=>{e.target===t&&!t.classList.contains("stm-embedded-wardrobe")&&t.classList.add("st-pw-hidden")}),t.addEventListener("mousedown",e=>{e.stopPropagation()}),t.addEventListener("touchstart",e=>{e.stopPropagation()},{passive:!0}))}function Sa(){const t=["#st_pw_group_member_modal","#st_pw_chat_picker_modal","#st_pw_preview_modal","#st_pw_wb_inspector_modal","#stm_pw_wardrobe_modal"];for(const e of t){const a=document.querySelector(e);if(!(a&&e==="#stm_pw_wardrobe_modal"&&a.classList.contains("stm-embedded-wardrobe"))&&a&&!a.classList.contains("st-pw-hidden"))return a.classList.add("st-pw-hidden"),!0}return!1}function Kt({fromWandClick:t=!1}={}){if(Jt(),!t){const r=document.querySelector("#extensionsMenu"),s=document.querySelector("#extensionsMenuButton");r&&window.getComputedStyle(r).display!=="none"&&(s?s.click():r.style.display="none")}(!n.diskAvatarFetched||!n.diskAvatarSet||n.diskAvatarSet.size===0)&&ft().then(()=>{N(),j()});const e=document.querySelector("#PersonaManagement"),a=document.querySelector("#persona-management-button > .drawer-toggle")||document.querySelector("#persona-management-button .drawer-icon");return e&&a?(e.classList.contains("openDrawer")||a.click(),Ct(),!0):(ke(),!1)}function Ge(t,{returnTo:e="native"}={}){Jt();const a=document.createElement("div");a.id="st_pw_return_pill",a.className="menu_button st-pw-return-pill",a.innerHTML=`
    <span class="st-pw-return-pill-main" title="返回 User 人设栏目">
      <i class="fa-solid fa-arrow-left"></i>
      <span>返回人设管理 (${C(t)})</span>
    </span>
    <span class="st-pw-return-pill-close" title="关闭此悬浮按钮">
      <i class="fa-solid fa-xmark"></i>
    </span>
  `,a.querySelector(".st-pw-return-pill-main")?.addEventListener("click",r=>{r.stopPropagation(),Jt(),e==="modal"?ke():Kt()}),a.querySelector(".st-pw-return-pill-close")?.addEventListener("click",r=>{r.stopPropagation(),Jt()}),document.body.appendChild(a),n.minimizedReturnPill=a}function Jt(){n.minimizedReturnPill&&(n.minimizedReturnPill.remove(),n.minimizedReturnPill=null),document.querySelector("#st_pw_return_pill")?.remove()}async function pe(t){const e=String(t||"").trim();if(!e)throw new Error("世界书名称为空");const a=G();if(typeof a.loadWorldInfo=="function"){const i=await a.loadWorldInfo(e);if(i&&typeof i=="object")return(!i.entries||typeof i.entries!="object")&&(i.entries={}),n.worldbookCache.set(e,{fetchedAt:Date.now(),data:i}),i}const r=typeof a.getRequestHeaders=="function"?a.getRequestHeaders():{"Content-Type":"application/json"},s=await fetch("/api/worldinfo/get",{method:"POST",headers:r,body:JSON.stringify({name:e})});if(!s.ok)throw new Error(`读取世界书「${e}」失败 (HTTP ${s.status})`);const o=await s.json();if(!o||typeof o!="object")throw new Error(`世界书「${e}」返回格式无效`);return(!o.entries||typeof o.entries!="object")&&(o.entries={}),n.worldbookCache.set(e,{fetchedAt:Date.now(),data:o}),o}async function Tt(t,e){const a=String(t||"").trim();if(!a||!e)throw new Error("世界书名称或数据为空");const r=G();if(typeof r.saveWorldInfo=="function")return await r.saveWorldInfo(a,e,!0),n.worldbookCache.set(a,{fetchedAt:Date.now(),data:e}),r.reloadWorldInfoEditor?.(a,!1),!0;const s=typeof r.getRequestHeaders=="function"?r.getRequestHeaders():{"Content-Type":"application/json"},o=await fetch("/api/worldinfo/edit",{method:"POST",headers:s,body:JSON.stringify({name:a,data:e})});if(!o.ok)throw new Error(`保存世界书「${a}」失败 (HTTP ${o.status})`);n.worldbookCache.set(a,{fetchedAt:Date.now(),data:e});const i=document.querySelector("#world_editor_select");if(i){const p=i.options?.[i.selectedIndex];p&&(p.textContent.trim()===a||p.value===a)&&globalThis.jQuery?.(i).trigger("change")}return!0}async function ys(t){const e=String(t||"").trim();if(!e){globalThis.toastr?.warning?.("请先选择一本世界书");return}let a=document.querySelector("#st_pw_wb_inspector_modal");a||(a=document.createElement("div"),a.id="st_pw_wb_inspector_modal",a.className="st-pw-modal-backdrop",document.body.appendChild(a)),Ft(a),a.classList.remove("st-pw-hidden"),a.innerHTML=`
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
  `,a.querySelector(".st-pw-close-wb-modal")?.addEventListener("click",()=>{a.classList.add("st-pw-hidden")});try{const r=await pe(e);$s(a,e,r)}catch(r){const s=a.querySelector(".st-pw-wb-body");s&&(s.innerHTML=`
        <div class="st-pw-error-box">
          <p>读取失败：${C(r.message)}</p>
          <button type="button" class="menu_button st-pw-fallback-jump-btn">
            在酒馆世界书编辑器中打开
          </button>
        </div>
      `,s.querySelector(".st-pw-fallback-jump-btn")?.addEventListener("click",()=>{a.classList.add("st-pw-hidden"),Se(e,{fromWardrobeModal:!0})}))}}function $s(t,e,a){let r="",s="all",o=null;function i(){const m=a.entries||{};return Object.entries(m).map(([h,b])=>({_key:h,uid:b.uid??Number(h),comment:String(b.comment??""),keyList:Array.isArray(b.key)?b.key:[],content:String(b.content??""),constant:!!b.constant,disable:!!b.disable,order:Number(b.order??100),depth:Number(b.depth??4),raw:b})).sort((h,b)=>b.order-h.order||Number(h.uid)-Number(b.uid))}function p(){const m=i(),h=m.filter(f=>!f.disable).length,b=m.filter(f=>!f.disable&&f.constant).length,g=h-b,v=m.length-h,l=r.trim().toLowerCase(),c=m.filter(f=>s==="enabled"&&f.disable||s==="constant"&&(f.disable||!f.constant)||s==="keyword"&&(f.disable||f.constant)||s==="disabled"&&!f.disable?!1:l?f.comment.toLowerCase().includes(l)||f.keyList.join(", ").toLowerCase().includes(l)||f.content.toLowerCase().includes(l):!0);t.innerHTML=`
      <div class="st-pw-wb-dialog" role="dialog" aria-modal="true">
        <div class="st-pw-modal-header">
          <div class="st-pw-header-left">
            <span class="st-pw-modal-title">${C(e)}</span>
            <span class="st-pw-header-meta">${h} / ${m.length} 启用</span>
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
          <input type="search" class="text_pole st-pw-wb-search-input" placeholder="搜索标题、关键词或内容…" value="${$(r)}" />
          <div class="st-pw-wb-filter-tabs">
            <button type="button" class="st-pw-filter-pill ${s==="all"?"active":""}" data-filter="all">全部 (${m.length})</button>
            <button type="button" class="st-pw-filter-pill ${s==="constant"?"active":""}" data-filter="constant">常驻 (${b})</button>
            <button type="button" class="st-pw-filter-pill ${s==="keyword"?"active":""}" data-filter="keyword">关键词 (${g})</button>
            <button type="button" class="st-pw-filter-pill ${s==="disabled"?"active":""}" data-filter="disabled">停用 (${v})</button>
          </div>
          <div class="st-pw-wb-bulk-btns">
            <button type="button" class="menu_button st-pw-mini-btn st-pw-wb-enable-all">全开</button>
            <button type="button" class="menu_button st-pw-mini-btn st-pw-wb-disable-all">全关</button>
          </div>
        </div>

        <div class="st-pw-wb-list">
          ${c.length===0?'<div class="st-pw-empty-state">无匹配条目</div>':c.map(f=>{const y=o===String(f._key),_=f.constant?"is-constant":"is-keyword",A=f.constant?"常驻":"关键词",I=f.constant?"":f.keyList.length?f.keyList.join(", "):"未设关键词";return`
                      <div class="st-pw-wb-row ${f.disable?"is-disabled":""} ${y?"is-expanded":""}" data-entry-key="${$(f._key)}">
                        <div class="st-pw-wb-row-bar">
                          <input type="checkbox" class="st-pw-wb-toggle-enable" data-entry-key="${$(f._key)}" ${f.disable?"":"checked"} title="启用/停用" />
                          <button type="button" class="st-pw-mode-tag ${_} st-pw-wb-toggle-constant" data-entry-key="${$(f._key)}" title="点击切换常驻 / 关键词触发">
                            <span class="st-pw-dot"></span>${A}
                          </button>
                          <div class="st-pw-wb-row-title st-pw-wb-expand-trigger" data-entry-key="${$(f._key)}">
                            <span class="st-pw-entry-name">${C(f.comment||`(未命名 #${f.uid})`)}</span>
                            ${I?`<span class="st-pw-entry-keys">${C(I)}</span>`:""}
                          </div>
                          <span class="st-pw-entry-order" title="插入顺序 (Order)">#${f.order}</span>
                          <button type="button" class="st-pw-icon-btn st-pw-wb-jump-entry-btn" data-entry-uid="${$(f.uid??f._key)}" title="在酒馆世界书编辑器中定位此条目">
                            <i class="fa-solid fa-arrow-up-right-from-square"></i>
                          </button>
                          <button type="button" class="st-pw-icon-btn st-pw-wb-expand-trigger" data-entry-key="${$(f._key)}" title="展开/收起编辑">
                            <i class="fa-solid fa-chevron-${y?"up":"down"}"></i>
                          </button>
                        </div>
                        ${y?`
                              <div class="st-pw-wb-row-detail">
                                <div class="st-pw-wb-detail-grid">
                                  <div>
                                    <label>标题</label>
                                    <input type="text" class="text_pole st-pw-edit-comment" value="${$(f.comment)}" />
                                  </div>
                                  <div>
                                    <label>触发关键词（逗号分隔）</label>
                                    <input type="text" class="text_pole st-pw-edit-keys" value="${$(f.keyList.join(", "))}" placeholder="${f.constant?"当前为常驻模式，无需关键词":"输入触发词…"}" />
                                  </div>
                                  <div>
                                    <label>权重顺序 (Order)</label>
                                    <input type="number" class="text_pole st-pw-edit-order" value="${$(f.order)}" />
                                  </div>
                                </div>
                                <div class="st-pw-form-row">
                                  <label>内容 (${f.content.length} 字)</label>
                                  <textarea class="text_pole st-pw-edit-content" rows="6">${C(f.content)}</textarea>
                                </div>
                                <div class="st-pw-editor-footer">
                                  <button type="button" class="menu_button st-pw-delete-entry-btn" data-entry-key="${$(f._key)}">
                                    删除条目
                                  </button>
                                  <button type="button" class="menu_button st-pw-primary-btn st-pw-save-entry-btn" data-entry-key="${$(f._key)}">
                                    保存修改
                                  </button>
                                </div>
                              </div>
                            `:""}
                      </div>
                    `}).join("")}
        </div>
      </div>
    `,t.querySelector(".st-pw-close-wb-modal")?.addEventListener("click",()=>{t.classList.add("st-pw-hidden")}),t.querySelector(".st-pw-wb-jump-host-btn")?.addEventListener("click",()=>{t.classList.add("st-pw-hidden"),Se(e,{fromWardrobeModal:!0})});const d=t.querySelector(".st-pw-wb-search-input");let u=!1;const w=f=>{const y=f.selectionStart;p();const _=t.querySelector(".st-pw-wb-search-input");_&&(_.focus({preventScroll:!0}),typeof y=="number"&&_.setSelectionRange(y,y))};d?.addEventListener("compositionstart",()=>{u=!0}),d?.addEventListener("compositionend",f=>{u=!1,r=f.target.value,w(f.target)}),d?.addEventListener("input",f=>{r=f.target.value,!(u||f.isComposing)&&w(f.target)}),t.querySelectorAll(".st-pw-filter-pill").forEach(f=>{f.addEventListener("click",()=>{s=f.getAttribute("data-filter")||"all",p()})}),t.querySelector(".st-pw-wb-add-entry-btn")?.addEventListener("click",async()=>{const f=Object.keys(a.entries||{}).map(Number).filter(Number.isFinite),y=f.length?Math.max(...f)+1:0,_=String(y);a.entries[_]={uid:y,key:[],keysecondary:[],comment:`新条目 #${y+1}`,content:"",constant:!0,vectorized:!1,selective:!0,selectiveLogic:0,addMemo:!0,order:100,position:0,disable:!1,excludeRecursion:!1,preventRecursion:!1,delayUntilRecursion:!1,probability:100,useProbability:!0,depth:4,group:"",groupOverride:!1,groupWeight:100,scanDepth:null,caseSensitive:null,matchWholeWords:null,useGroupScoring:null,automationId:"",role:null,sticky:0,cooldown:0,delay:0},o=_,s="all",await Tt(e,a),p()}),t.querySelector(".st-pw-wb-enable-all")?.addEventListener("click",async()=>{for(const f of c)a.entries?.[f._key]&&(a.entries[f._key].disable=!1);await Tt(e,a),p()}),t.querySelector(".st-pw-wb-disable-all")?.addEventListener("click",async()=>{for(const f of c)a.entries?.[f._key]&&(a.entries[f._key].disable=!0);await Tt(e,a),p()}),t.querySelectorAll(".st-pw-wb-toggle-enable").forEach(f=>{f.addEventListener("change",async y=>{const _=y.target.getAttribute("data-entry-key");_&&a.entries?.[_]&&(a.entries[_].disable=!y.target.checked,await Tt(e,a),p())})}),t.querySelectorAll(".st-pw-wb-toggle-constant").forEach(f=>{f.addEventListener("click",async y=>{y.stopPropagation();const _=f.getAttribute("data-entry-key");_&&a.entries?.[_]&&(a.entries[_].constant=!a.entries[_].constant,await Tt(e,a),p())})}),t.querySelectorAll(".st-pw-wb-jump-entry-btn").forEach(f=>{f.addEventListener("click",async y=>{y.stopPropagation();const _=f.getAttribute("data-entry-uid");t.classList.add("st-pw-hidden"),await Se(e,{fromWardrobeModal:!0,uid:_})})}),t.querySelectorAll(".st-pw-wb-expand-trigger").forEach(f=>{f.addEventListener("click",()=>{const y=f.getAttribute("data-entry-key");o=o===y?null:y,p()})}),t.querySelectorAll(".st-pw-save-entry-btn").forEach(f=>{f.addEventListener("click",async()=>{const y=f.getAttribute("data-entry-key"),_=f.closest(".st-pw-wb-row");if(!y||!_||!a.entries?.[y])return;const A=_.querySelector(".st-pw-edit-comment")?.value??"",I=_.querySelector(".st-pw-edit-keys")?.value??"",L=Number(_.querySelector(".st-pw-edit-order")?.value??100),E=_.querySelector(".st-pw-edit-content")?.value??"";a.entries[y].comment=A.trim(),a.entries[y].key=I.split(/[,，]/).map(P=>P.trim()).filter(Boolean),Number.isFinite(L)&&(a.entries[y].order=L),a.entries[y].content=E,await Tt(e,a),globalThis.toastr?.success?.("已保存"),o=null,p()})}),t.querySelectorAll(".st-pw-delete-entry-btn").forEach(f=>{f.addEventListener("click",async()=>{const y=f.getAttribute("data-entry-key");if(!y||!a.entries?.[y])return;const _=a.entries[y].comment||`#${y}`;await St("删除世界书条目",`确定删除条目「${_}」吗？`)&&(delete a.entries[y],o=null,await Tt(e,a),p())})})}p()}async function ka(t=[]){const e=V();if(!e.enabled)return{blocks:[],summary:[]};const a=dt();if(!a)return{blocks:[],summary:[]};const r=ot(a),s=Math.max(1,Number(e.scanDepth)||5),o=t.filter(m=>m&&typeof m=="object"&&!m.is_system).slice(-s).map(m=>String(m?.mes??"")).join(`
`).toLowerCase(),i=[],p=[];for(const m of r.traits)if(!(!m||!m.enabled||!String(m.content||"").trim()))if(m.triggerMode==="keyword"){const h=String(m.keywords||"").split(/[,，]/).map(b=>b.trim().toLowerCase()).filter(Boolean).find(b=>o.includes(b));if(!h)continue;i.push(`[${m.title||"设定"}]
${m.content.trim()}`),p.push({type:"trait",title:m.title||"未命名设定",reason:`关键词: ${h}`})}else i.push(`[${m.title||"设定"}]
${m.content.trim()}`),p.push({type:"trait",title:m.title||"未命名设定",reason:"常驻"});for(const m of r.extraWorldbooks)if(!(!m||!m.enabled||!m.name))try{let h=n.worldbookCache.get(m.name)?.data;h||(h=await pe(m.name));const b=Object.values(h?.entries||{});for(const g of b)if(!(!g||g.disable||!String(g.content||"").trim()))if(g.constant)i.push(g.content.trim()),p.push({type:"worldbook",book:m.name,title:g.comment||`#${g.uid}`,reason:"常驻"});else{const v=(Array.isArray(g.key)?g.key:[]).map(l=>String(l||"").trim().toLowerCase()).filter(Boolean).find(l=>o.includes(l));v&&(i.push(g.content.trim()),p.push({type:"worldbook",book:m.name,title:g.comment||`#${g.uid}`,reason:`关键词: ${v}`}))}}catch(h){console.warn(`[${X}] 读取附加世界书「${m.name}」跳过:`,h)}return n.lastPromptInjectedSummary=p,{blocks:i,summary:p}}globalThis.PersonaWardrobe_interceptGeneration=async function(t,e,a,r){if(r!=="quiet")try{const{blocks:s}=await ka(Array.isArray(t)?t:[]);if(!s.length||!Array.isArray(t)||t.length===0)return;const o={is_user:!1,is_system:!1,name:"Persona Wardrobe",send_date:Date.now(),mes:s.join(`

`),extra:{isSmallSys:!0,source:X}},i=Math.max(0,t.length-1);t.splice(i,0,o)}catch(s){console.error(`[${X}] 生成拦截器执行异常:`,s)}};function ke(t=null){Jt();const e=document.querySelector("#extensionsMenu"),a=document.querySelector("#extensionsMenuButton");e&&window.getComputedStyle(e).display!=="none"&&(a?a.click():e.style.display="none"),(!n.diskAvatarFetched||!n.diskAvatarSet||n.diskAvatarSet.size===0)&&ft().then(()=>{N(),Ht({force:!0})});const r=tt(),s=dt();t?n.selectedAvatarId=t:(!n.selectedAvatarId||!r.some(i=>i.avatarId===n.selectedAvatarId))&&(n.selectedAvatarId=s||r[0]?.avatarId||null);let o=document.querySelector("#stm_pw_wardrobe_modal");o||(o=document.createElement("div"),o.id="stm_pw_wardrobe_modal",o.className="st-pw-modal-backdrop",document.body.appendChild(o)),Ft(o),Rt(o),o.classList.remove("st-pw-hidden"),Ht({force:!0})}function Aa(t,e,a,r){if(!n.multiSelectMode)return"";const s=n.multiSelectedIds.size,o=s===0?"disabled":"";return`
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
          ${(t.groups||[]).map(i=>`<option value="add:${$(i)}">加入分组：${C(i)}</option>`).join("")}
          <option value="__new__">+ 新建分组并加入…</option>
          ${n.activeFilter.startsWith("group:")?`<option value="remove:${$(n.activeFilter.slice(6))}">— 从当前分组「${C(n.activeFilter.slice(6))}」移出 —</option>`:""}
          <option value="__ungroup__">— 清空所选的全部自定义分组 —</option>
        </select>

        <select class="text_pole st-pw-multi-select-ctrl st-pw-multi-char-select" ${o} title="将已勾选的 User 一次性绑定到角色卡或清空绑定">
          <option value="">批量角色绑定…</option>
          ${a?`<option value="${$(a)}">★ 绑到当前：${C(a)}</option>`:""}
          ${e.filter(i=>i.name!==a).map(i=>`<option value="${$(i.name)}">绑到角色：${C(i.name)}</option>`).join("")}
          <option value="__custom_char__">+ 手动输入角色名绑定…</option>
          <option value="__clear_all_chars__">— 清空所选的全部角色绑定 —</option>
        </select>

        <select class="text_pole st-pw-multi-select-ctrl st-pw-multi-book-select" ${o} title="为已勾选的 User 批量设置或解绑主世界书">
          <option value="">批量设世界书…</option>
          ${r.map(i=>`<option value="${$(i)}">设为主书：${C(i)}</option>`).join("")}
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
  `}function At(t,e,{currentGroupName:a=""}={}){const r=!!n.multiSelectMode,s=r&&n.multiSelectedIds.has(t.avatarId),o=!r&&e===t.avatarId,i=t.meta.extraWorldbooks.filter(l=>l.enabled).length,p=t.meta.traits.filter(l=>l.enabled).length,m=Array.isArray(t.meta.presets)?t.meta.presets.length:0,h=Ut(t.avatarId),b=h.charCount>0||h.chatCount>0||h.durationMs>0,g=jt(t.avatarId),v=n.whitePlaceholderIds.has(t.avatarId)&&!n.resolvedExternalAvatars.has(t.avatarId)&&!V().avatarUrlCache?.[t.avatarId];return`
    <div class="st-pw-persona-item ${r?"is-multi-mode":""} ${s?"is-multi-checked":""} ${o?"is-selected":""} ${t.isActive?"is-active-user":""}" data-avatar-id="${$(t.avatarId)}">
      ${r?`<input type="checkbox" class="st-pw-multi-check" data-avatar-id="${$(t.avatarId)}" ${s?"checked":""} aria-label="勾选 ${$(t.name)}" />`:""}
      <img class="st-pw-item-avatar b-loaded loaded ${v?"st-pw-placeholder-pending":""}" src="${$(t.avatarUrl)}" data-real-src="${$(t.avatarUrl)}" data-no-lazy="1" data-loaded="true" data-avatar-id="${$(t.avatarId)}" data-fallback-src="${$(g)}" decoding="async" alt="" />
      <div class="st-pw-item-main">
        <div class="st-pw-item-title-line">
          <span class="st-pw-item-name" title="${$(t.name)}">${C(t.name)}</span>
          ${t.title?`<span class="st-pw-tiny-tag" title="人设称号/副标题：${$(t.title)}">${C(t.title)}</span>`:""}
          ${ca(t.meta,{excludeGroup:a,maxVisible:1})}
          ${t.isLukerCharacterOnly?'<span class="st-pw-tiny-tag" title="Luker 角色卡专属人设 (Character Only)">卡内专属</span>':""}
        </div>
        <div class="st-pw-item-sub-line">
          ${t.lorebook?`<span class="st-pw-item-book">${C(t.lorebook)}</span>`:'<span class="st-pw-muted">未绑书</span>'}
          ${i?`<span>+${i}书</span>`:""}
          ${p?`<span>· ${p}设定</span>`:""}
          ${m?`<span>· ${m}快照</span>`:""}
          ${(t.meta.boundCharacters?.length||0)===1?`<span title="绑定角色：${$(t.meta.boundCharacters[0])}">· 绑:${C(t.meta.boundCharacters[0])}</span>`:(t.meta.boundCharacters?.length||0)>=2?`<span title="${$(t.meta.boundCharacters.join(" / "))}">· 绑${t.meta.boundCharacters.length}卡</span>`:""}
          ${b?`<span class="st-pw-usage-badge" title="已聊 ${h.charCount} 个角色卡 · ${h.chatCount} 个聊天档 · 累计 ${qe(h.durationMs)}">· ${h.charCount}角/${h.chatCount}档/${Pe(h.durationMs)}</span>`:""}
        </div>
      </div>
      <div class="st-pw-item-actions">
        <button type="button" class="st-pw-fav-btn ${t.meta.favorite?"is-fav":""}" data-avatar-id="${$(t.avatarId)}" title="收藏">
          <i class="fa-${t.meta.favorite?"solid":"regular"} fa-star"></i>
        </button>
        ${t.isActive?'<span class="st-pw-active-label">当前</span>':r?"":`<button type="button" class="menu_button st-pw-mini-btn st-pw-use-persona-btn" data-avatar-id="${$(t.avatarId)}">使用</button>`}
      </div>
    </div>
  `}function mt(t,e){return e?[t.name,t.avatarId,t.description,t.lorebook,...rt(t.meta),t.meta.note,...t.meta.tags||[],...t.meta.boundCharacters||[],...(t.meta.extraWorldbooks||[]).map(a=>a.name),...(t.meta.traits||[]).map(a=>`${a.title} ${a.keywords}`)].join(" ").toLowerCase().includes(e):!0}function Ca(t,e,a,r){const s=t.filter(l=>l.isLukerCharacterOnly).length,o=t.length-s,i=t.filter(l=>l.meta.favorite).length,p=t.filter(l=>{const c=Ut(l.avatarId);return c.chatCount>0||c.durationMs>0}).length,m=[];n.lastExcludedOrphanCount>0&&m.push(`已过滤 ${n.lastExcludedOrphanCount} 条无头像残留`),n.lastMergedDuplicateCount>0&&m.push(`已合并 ${n.lastMergedDuplicateCount} 条跨卡同名重复`);const h=e.find(l=>l.isCurrentChar)||null,b=e.filter(l=>!l.isCurrentChar),g=b.length>=2,v=n.activeFilter.startsWith("char:")&&(!h||n.activeFilter!==h.id);return`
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
      ${p>0?`
            <button type="button" class="st-pw-filter-pill ${n.activeFilter==="chatted"?"active":""}" data-filter="chatted" title="有过聊天档记录的 User">
              已聊过 (${p})
            </button>
          `:""}
      <button type="button" class="st-pw-filter-pill ${n.activeFilter==="fav"?"active":""}" data-filter="fav">
        收藏 (${i})
      </button>
      ${h?`
            <button type="button" class="st-pw-filter-pill ${n.activeFilter===h.id?"active":""}" data-filter="${$(h.id)}" title="当前打开角色绑定的 User">
              <i class="fa-solid fa-user-tag"></i> ${C(h.name)} (${h.members.length})
            </button>
          `:""}
      ${g?`
            <select class="text_pole st-pw-char-filter-select ${v?"is-active-select":""}" title="按绑定角色筛选 User（避免大量连线角色撑满屏幕）">
              <option value="all">按角色筛选 (${e.length})…</option>
              ${e.map(l=>`<option value="${$(l.id)}" ${n.activeFilter===l.id?"selected":""}>${l.isCurrentChar?"★ ":""}${C(l.name)} (${l.members.length})</option>`).join("")}
            </select>
          `:b.map(l=>`
                  <button type="button" class="st-pw-filter-pill ${n.activeFilter===l.id?"active":""}" data-filter="${$(l.id)}" title="角色绑定的 User 自动分组">
                    <i class="fa-solid fa-user-tag"></i> ${C(l.name)} (${l.members.length})
                  </button>
                `).join("")}
      ${(()=>{const l=we(a),c=n.activeFilter.startsWith("group:")||n.activeFilter.startsWith("gparent:");return l.length<=3&&a.length<=4?l.map(d=>d.kind==="parent"?`
                  <button type="button" class="st-pw-filter-pill ${n.activeFilter===d.sectionId?"active":""}" data-filter="${$(d.sectionId)}" title="筛选大类「${$(d.parentName)}」及其全部子分组">
                    <i class="fa-solid fa-folder-open"></i> ${C(d.parentName)} (${d.uniqueCount})
                  </button>
                `:`
                  <button type="button" class="st-pw-filter-pill ${n.activeFilter===d.group.id?"active":""}" data-filter="${$(d.group.id)}">
                    ${C(d.group.name)} (${d.group.members.length})
                  </button>
                `).join(""):`
          <select class="text_pole st-pw-char-filter-select st-pw-group-filter-select ${c?"is-active-select":""}" title="按自定义大类或子分组筛选 User">
            <option value="all">按分组筛选 (${a.length})…</option>
            ${l.map(d=>{if(d.kind==="leaf")return`<option value="${$(d.group.id)}" ${n.activeFilter===d.group.id?"selected":""}>📁 ${C(d.group.name)} (${d.group.members.length})</option>`;const u=`<option value="${$(d.sectionId)}" ${n.activeFilter===d.sectionId?"selected":""}>📁 ${C(d.parentName)} · 全部 (${d.uniqueCount})</option>`,w=d.children.map(f=>`<option value="${$(f.group.id)}" ${n.activeFilter===f.group.id?"selected":""}>　├ 📂 ${C(f.childName)} (${f.group.members.length})</option>`).join("");return u+w}).join("")}
          </select>
        `})()}
      ${(e.length>0||a.length>0)&&r.length>0?`<button type="button" class="st-pw-filter-pill ${n.activeFilter==="ungrouped"?"active":""}" data-filter="ungrouped">未分组 (${r.length})</button>`:""}
    </div>
    ${m.length>0?`<div class="st-pw-dedup-notice">${C(m.join(" · "))}</div>`:""}
  `}function Ea({mode:t="inline",searchId:e,charSelectId:a,hostChars:r,currentCharName:s,settings:o,sameNameBuckets:i=[]}){const p=t==="inline",m=p?"st-pw-inline-create-btn":"st-pw-modal-create-btn",h=p?"st-pw-inline-upload-btn":"st-pw-modal-upload-btn",b=p?"st-pw-inline-add-group-btn":"st-pw-add-group-btn",g=o.sortBy||"default",v=o.viewMode||"standard",l=Array.isArray(i)?i.length:0;return`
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
      <input type="text" id="${$(e)}" class="text_pole st-pw-sidebar-search" placeholder="搜索人设、分组、世界书…" value="${$(n.searchQuery)}" autocomplete="off" />
      <button type="button" class="menu_button st-pw-mini-btn st-pw-toggle-multi-btn ${n.multiSelectMode?"is-active-mode":""}" title="开启多选模式，批量移入分组、绑卡、绑世界书、导出分享包或删除">
        ${n.multiSelectMode?`完成${n.multiSelectedIds.size>0?` (${n.multiSelectedIds.size})`:""}`:"多选"}
      </button>
      <details class="st-pw-action-menu">
        <summary class="menu_button st-pw-mini-btn st-pw-primary-btn" title="新建人设">+ 新建</summary>
        <div class="st-pw-action-menu-items">
          <button type="button" class="menu_button st-pw-mini-btn ${m}">空白人设</button>
          <button type="button" class="menu_button st-pw-mini-btn ${h}">用头像新建</button>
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
        <i class="fa-solid fa-user-group"></i> 同名成组${l>0?` (${l})`:""}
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
      <select id="${$(a)}" class="text_pole st-pw-flex-select" title="选一个角色卡，把多个人设绑到它下面自动归为一组">
        <option value="">+ 按角色绑一组人设…</option>
        ${s?`<option value="${$(s)}">当前角色：${C(s)}</option>`:""}
        ${r.filter(c=>c.name!==s).map(c=>`<option value="${$(c.name)}">${C(c.name)}</option>`).join("")}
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
        <button type="button" class="st-pw-view-seg-btn ${v==="standard"?"active":""}" data-view-mode="standard" title="标准卡片"><i class="fa-solid fa-bars"></i></button>
        <button type="button" class="st-pw-view-seg-btn ${v==="compact"?"active":""}" data-view-mode="compact" title="紧凑单行"><i class="fa-solid fa-grip-lines"></i></button>
        <button type="button" class="st-pw-view-seg-btn ${v==="grid"?"active":""}" data-view-mode="grid" title="头像宫格"><i class="fa-solid fa-border-all"></i></button>
      </div>
      <button type="button" class="menu_button st-pw-mini-btn ${b}" title="新建自定义分组">
        + 新建组
      </button>
    </div>
  `}function Ht({force:t=!1}={}){const e=document.querySelector("#stm_pw_wardrobe_modal");if(!e||e.classList.contains("st-pw-hidden")||!t&&document.activeElement&&e.contains(document.activeElement)&&(document.activeElement.tagName==="INPUT"||document.activeElement.tagName==="TEXTAREA"||document.activeElement.tagName==="SELECT")&&document.activeElement.type!=="checkbox")return;const a=V(),r=tt(),s=je(),o=re(),i=Lt()?.name||"",{characterGroups:p,customGroups:m,ungroupedMembers:h,sameNameBuckets:b}=le(r),g=r.find(O=>O.isActive)||null,v=r.find(O=>O.avatarId===n.selectedAvatarId)||g||r[0]||null;if(v&&n.selectedAvatarId!==v.avatarId&&(n.selectedAvatarId=v.avatarId),n.activeFilter.startsWith("char:")&&!p.some(O=>O.id===n.activeFilter)&&(n.activeFilter="all"),n.activeFilter.startsWith("group:")&&!m.some(O=>O.id===n.activeFilter)&&(n.activeFilter="all"),n.activeFilter.startsWith("gparent:")){const O=n.activeFilter.slice(8);m.some(Q=>at(Q.name).parent===O)||(n.activeFilter="all")}const l=n.searchQuery.trim().toLowerCase(),c=g?g.meta:null,d=c?c.extraWorldbooks.filter(O=>O.enabled&&O.name):[],u=c?c.traits.filter(O=>O.enabled&&String(O.content||"").trim()):[],w=e.classList.contains("stm-embedded-wardrobe"),f=w?n.inlineOptions:null,y=f?.detail;if(y){const{avatarId:O,name:Q,title:F,avatarUrl:U}=v??{};y.select(v?{avatarId:O,name:Q,title:F,avatarUrl:U}:null)}const _=`
    <div class="st-pw-wardrobe-dialog" role="dialog" aria-modal="true">
      <div class="st-pw-modal-header">
        <div class="st-pw-header-left">
          ${w?"":'<span class="st-pw-modal-title">人设管理</span>'}
          <span class="st-pw-header-meta">当前生效：<strong>${C(g?g.name:"无")}</strong></span>
          ${g?.lorebook?`
                <span class="st-pw-header-divider">·</span>
                <span class="st-pw-header-meta">世界书：<strong>${C(g.lorebook)}</strong></span>
                <button type="button" class="menu_button st-pw-mini-btn st-pw-act-popup-book" data-book="${$(g.lorebook)}">条目</button>
                <button type="button" class="menu_button st-pw-mini-btn st-pw-act-jump-book" data-book="${$(g.lorebook)}">跳转</button>
              `:""}
          ${d.length||u.length?`<span class="st-pw-header-divider">·</span><span class="st-pw-header-meta">附加书 ${d.length} · 随身设定 ${u.length}</span>`:""}
        </div>
        <div class="st-pw-modal-header-actions">
          <button type="button" class="menu_button st-pw-mini-btn st-pw-preview-active-prompt-btn">生效预览</button>
          <button type="button" class="menu_button st-pw-mini-btn st-pw-refresh-host-btn" title="同步列表"><i class="fa-solid fa-rotate"></i></button>
          <button type="button" class="menu_button st-pw-mini-btn st-pw-close-wardrobe-btn" title="关闭"><i class="fa-solid fa-xmark"></i> 关闭</button>
        </div>
      </div>

      <div class="st-pw-workbench"${n.desktopSidebarWidth?` style="--st-pw-sidebar-w:${n.desktopSidebarWidth}px"`:""}>
        <aside class="st-pw-sidebar">
          ${Ea({mode:"modal",searchId:"st_pw_search_input",charSelectId:"st_pw_create_char_group_select",hostChars:o,currentCharName:i,settings:a,sameNameBuckets:b})}

          ${Ca(r,p,m,h)}
          ${Aa(a,o,i,s)}

          <!-- 分组树列表：同一角色下绑的多个 User 自动归在一组，自定义组也自动归在一组 -->
          <div class="st-pw-persona-list is-view-${$(a.viewMode||"standard")}">
            ${qa(r,v?.avatarId,p,m,h,l)}
          </div>
        </aside>

        <div class="st-pw-column-resize" role="separator" aria-label="调整人设列表宽度" aria-orientation="vertical" tabindex="0"></div>
        <main class="st-pw-detail-pane">
          ${v?y?"<div data-st-pw-inline-detail></div>":Ss(v,s,o,i,a,!!f?.openAvatarRotation):'<div class="st-pw-empty-state">未选择 User</div>'}
        </main>
      </div>
    </div>
  `;if(e.childElementCount>0&&_===n.lastModalRenderedHtml)return;const A=e.querySelector(".st-pw-persona-list"),I=e.querySelector(".st-pw-detail-pane"),L=A?A.scrollTop:n.savedModalListScrollTop,E=I?I.scrollTop:n.savedModalDetailScrollTop;n.lastModalRenderedHtml=_,e.innerHTML=_,y&&e.querySelector("[data-st-pw-inline-detail]")?.append(y.element),Rt(e),Ve(e,v,r),ks(e),v&&f?.openAvatarRotation&&e.querySelector(".st-pw-avatar-rotation-btn")?.addEventListener("click",()=>f.openAvatarRotation(v.avatarId));const P=e.querySelector(".st-pw-persona-list"),M=e.querySelector(".st-pw-detail-pane");P&&(P.scrollTop=L,P.addEventListener("scroll",()=>{n.savedModalListScrollTop=P.scrollTop},{passive:!0})),M&&(M.scrollTop=E,M.addEventListener("scroll",()=>{n.savedModalDetailScrollTop=M.scrollTop},{passive:!0}))}function La(t,e,a){return`
    <div class="st-pw-batch-box">
      <div class="st-pw-batch-head">
        <span>勾选要归入「<strong>${C(e)}</strong>」的 User：</span>
        <button type="button" class="st-pw-link-btn st-pw-close-batch">完成</button>
      </div>
      <div class="st-pw-batch-list">
        ${a.map(r=>{const s=t==="character"?r.meta.boundCharacters.some(o=>o.toLowerCase()===e.toLowerCase()):xe(r.meta,e);return`
              <label class="st-pw-batch-item">
                <input type="checkbox" class="st-pw-batch-check" data-target-type="${$(t)}" data-target-name="${$(e)}" data-avatar-id="${$(r.avatarId)}" ${s?"checked":""} />
                <span>${C(r.name)}</span>
              </label>
            `}).join("")}
      </div>
    </div>
  `}function Ia(t,e){const a=rt(t?.meta),r=(e.groups||[]).filter(s=>!a.includes(s));return`
    <div class="st-pw-char-chips-row st-pw-group-chips-row">
      ${a.length===0?'<span class="st-pw-muted" style="font-size:0.82rem;">未加入自定义分组</span>':a.map(s=>`
                  <span class="st-pw-char-chip st-pw-group-chip">
                    <span class="st-pw-group-chip-jump" data-group="${$(s)}" title="点击在左侧筛选该分组下的所有 User"><i class="fa-solid fa-folder" style="opacity:0.75;margin-right:3px;"></i>${C(s)}</span>
                    <button type="button" class="st-pw-chip-remove st-pw-group-chip-remove" data-group="${$(s)}" title="从分组「${$(s)}」移出">×</button>
                  </span>
                `).join("")}
      <select id="st_pw_detail_group" class="text_pole st-pw-char-add-select" title="将此 User 加入自定义分组（支持同时属于多个分组）">
        <option value="">+ 加入自定义分组…</option>
        ${r.map(s=>`<option value="add:${$(s)}">加入分组：${C(s)}</option>`).join("")}
        <option value="__new__">+ 新建自定义分组…</option>
        ${a.length>=2?`<option value="__clear_all__">— 清空所属分组 (${a.length}) —</option>`:""}
      </select>
    </div>
  `}function xt({mode:t="create_group",targetName:e="",presetParent:a="",preselectedIds:r=[],draftParent:s=void 0,draftCustomParent:o="",draftGroupName:i=void 0,onSaved:p=null}={}){const m=V(),h=lt(tt(),m.sortBy||"default"),b=String(e||"").trim(),g=String(a||"").split("/")[0].trim(),v=t==="create_group",l=t==="edit_group",c=t==="edit_group_meta",d=t==="edit_character",u=v||l||c,w=at(b),f=ts(m).filter(S=>v?!0:w.isSubgroup||S!==b);g&&!f.includes(g)&&f.unshift(g),w.isSubgroup&&w.parent&&!f.includes(w.parent)&&f.unshift(w.parent);const y=s!==void 0?String(s):v?g:w.isSubgroup?w.parent:"",_=String(o||""),A=i!==void 0?String(i):v?"":w.isSubgroup?w.child:w.fullName,I=ye(h),L=new Set(r.filter(Boolean));if((l||c)&&b){const S=(w.isSubgroup?w.child:w.fullName).toLowerCase();for(const x of h)(xe(x.meta,b)||m.autoGroupSameName&&He(x.name).toLowerCase()===S)&&L.add(x.avatarId)}else if(d&&b){const S=b.toLowerCase();for(const x of h)x.meta.boundCharacters.some(Y=>Y.toLowerCase()===S)&&L.add(x.avatarId)}const E=new Set(L);let P="",M="all",O="",Q=[],F=document.querySelector("#st_pw_group_member_modal");F||(F=document.createElement("div"),F.id="st_pw_group_member_modal",F.className="st-pw-modal-backdrop st-pw-group-picker-backdrop",document.body.appendChild(F)),Ft(F),F.classList.remove("st-pw-hidden");const U=v?"新建分组并选择成员":c?`编辑分组「${b}」`:d?`管理角色「${b}」绑定的 User`:`编辑分组「${b}」与成员`,K=h.filter(S=>rt(S.meta).length===0).length,nt=h.filter(S=>S.meta.favorite).length,st=y==="__custom_parent__",T=!v&&w.isSubgroup?`上级大类：无（移出「${C(w.parent)}」，恢复为一级分组）`:"上级大类：无（作为一级独立分组）";F.innerHTML=`
    <div class="st-pw-group-picker-dialog ${c?"st-pw-gp-meta-only-dialog":""}" role="dialog" aria-modal="true" aria-label="${$(U)}">
      <div class="st-pw-modal-header">
        <div class="st-pw-header-left">
          <span class="st-pw-modal-title">${C(U)}</span>
        </div>
        <div class="st-pw-modal-header-actions">
          <button type="button" class="menu_button st-pw-mini-btn st-pw-gp-close-btn" title="关闭"><i class="fa-solid fa-xmark"></i> 关闭</button>
        </div>
      </div>

      <div class="st-pw-gp-controls">
        ${u?`
              <div class="st-pw-gp-name-wrap">
                <div class="st-pw-gp-field-head">
                  <span class="st-pw-gp-field-label">所属上级大类</span>
                  <button type="button" class="st-pw-link-btn st-pw-gp-quick-new-parent" title="创建一个新的上级大类文件夹并将当前分组放进去">+ 新建大类</button>
                </div>
                <div class="st-pw-gp-parent-row">
                  <select id="st_pw_gp_parent_select" class="text_pole st-pw-gp-parent-select" title="选择已有上级大类、新建上级大类，或设为一级独立分组">
                    <option value="" ${y?"":"selected"}>${T}</option>
                    ${f.map(S=>`<option value="${$(S)}" ${y===S?"selected":""}>📁 归入大类：${C(S)}</option>`).join("")}
                    <option value="__custom_parent__" ${st?"selected":""}>+ 新建上级大类…</option>
                  </select>
                  <input type="text" id="st_pw_gp_custom_parent" class="text_pole st-pw-gp-custom-parent ${st?"":"st-pw-hidden"}" placeholder="输入新大类名称（如：古风）…" value="${$(_)}" autocomplete="off" />
                </div>
                <div class="st-pw-gp-field-head">
                  <span class="st-pw-gp-field-label">分组名称</span>
                  <span class="st-pw-gp-path-preview"></span>
                </div>
                <input type="text" id="st_pw_gp_group_name" class="text_pole st-pw-gp-name-input" placeholder="${y&&!st?`在「${$(y)}」下输入子分组名称…`:"输入组名（也可直接写 大类/子组，如：古风/仙侠）…"}" value="${$(A)}" autocomplete="off" />
                <div class="st-pw-gp-name-err st-pw-hidden">请先填写分组名称</div>
                ${!c&&I.length>0?`
                      <div class="st-pw-gp-samename-bar">
                        <div class="st-pw-gp-samename-head">
                          <span><i class="fa-solid fa-user-group"></i> 发现同名 User（点名字一键填组名并勾选全部同名成员）：</span>
                          <button type="button" class="st-pw-link-btn st-pw-gp-auto-all-samename" title="将所有 ≥2 个同名的 User 直接按名字各自创建并保存为分组">一键全部按同名建组 (${I.length}组)</button>
                        </div>
                        <div class="st-pw-gp-samename-chips">
                          ${I.map(S=>`
                                <button type="button" class="st-pw-filter-pill st-pw-gp-samename-chip" data-samename="${$(S.name)}" title="填入组名「${$(S.name)}」并自动勾选这 ${S.members.length} 个同名 User">
                                  ${C(S.name)} (${S.members.length})
                                </button>
                              `).join("")}
                        </div>
                      </div>
                    `:""}
              </div>
            `:""}

        ${c?"":`
              <div class="st-pw-gp-search-row">
                <div class="st-pw-gp-search-input-wrap">
                  <i class="fa-solid fa-magnifying-glass st-pw-gp-search-icon"></i>
                  <input type="text" id="st_pw_gp_search" class="text_pole st-pw-gp-search-input" placeholder="搜索 User 名称、分组、标签、世界书或角色…" autocomplete="off" />
                  <button type="button" class="st-pw-gp-search-clear st-pw-hidden" title="清空搜索">×</button>
                </div>
              </div>

              <div class="st-pw-gp-toolbar-row">
                <div class="st-pw-group-tabs st-pw-gp-tabs">
                  <button type="button" class="st-pw-filter-pill active" data-gp-tab="all">全部 (${h.length})</button>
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
                ${d?"默认多选：点击整行即可勾选/取消绑定到此角色（支持 Shift 连选）":"默认多选：点击整行即可勾选，同一个 User 可同时放进多个分组（不会从原分组移出）"}
              </div>
            `}
      </div>

      ${c?"":'<div class="st-pw-gp-list"></div>'}

      <div class="st-pw-gp-footer">
        ${c?`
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
  `;const R=F.querySelector(".st-pw-gp-list"),J=F.querySelector("#st_pw_gp_parent_select"),B=F.querySelector("#st_pw_gp_custom_parent"),$t=F.querySelector(".st-pw-gp-quick-new-parent"),wt=F.querySelector(".st-pw-gp-path-preview"),Z=F.querySelector("#st_pw_gp_group_name"),k=F.querySelector(".st-pw-gp-name-err"),D=F.querySelector("#st_pw_gp_search"),z=F.querySelector(".st-pw-gp-search-clear"),W=F.querySelector(".st-pw-gp-confirm-btn");function et(){if(!wt)return;let S="";J&&(J.value==="__custom_parent__"?S=String(B?.value||"").replaceAll("/","·").trim():S=String(J.value||"").trim());const x=String(Z?.value||"").trim();if(J?.value==="__custom_parent__"&&!S){wt.textContent=`待输入新大类名称 ▸ 📂 ${x.replaceAll("/","·")||"子分组"}`;return}if(S){wt.textContent=`保存后：📁 ${S} / 📂 ${x.replaceAll("/","·")||"子分组"}`;return}if(x.includes("/")){const Y=at(x);if(Y.isSubgroup){wt.textContent=`保存后：📁 ${Y.parent} / 📂 ${Y.child}`;return}}wt.textContent=`保存后：📁 ${x||"未命名"}（一级分组）`}J?.addEventListener("change",()=>{const S=J.value==="__custom_parent__";B?.classList.toggle("st-pw-hidden",!S),B?.classList.remove("st-pw-input-invalid"),k?.classList.add("st-pw-hidden"),et(),S?B?.focus():Z&&(Z.placeholder=J.value?`在「${J.value}」下输入子分组名称…`:"输入组名（也可直接写 大类/子组，如：古风/仙侠）…",Z.focus())}),$t?.addEventListener("click",()=>{J&&(J.value="__custom_parent__",B?.classList.remove("st-pw-hidden"),B?.classList.remove("st-pw-input-invalid"),et(),B?.focus())}),B?.addEventListener("input",()=>{B.classList.remove("st-pw-input-invalid"),k?.classList.add("st-pw-hidden"),et()}),B?.addEventListener("keydown",S=>{S.key==="Enter"&&(S.preventDefault(),Z&&!Z.value.trim()?Z.focus():W?.click())}),F.querySelectorAll(".st-pw-gp-samename-chip[data-samename]").forEach(S=>{S.addEventListener("click",()=>{const x=S.getAttribute("data-samename")||"";if(!x)return;const Y=I.find(ht=>ht.keyLower===x.toLowerCase());if(Z&&(Z.value=x,Z.classList.remove("st-pw-input-invalid"),k?.classList.add("st-pw-hidden"),et()),Y){E.clear();for(const ht of Y.members)E.add(ht.avatarId);pt()}})}),F.querySelector(".st-pw-gp-auto-all-samename")?.addEventListener("click",()=>{m.autoGroupSameName=!0;const{groupCount:S,memberCount:x}=cs(h),Y=document.querySelector("#st_pw_auto_group_samename");Y&&(Y.checked=!0),qt(),j(),S>0&&globalThis.toastr?.success?.(`已按同名自动创建/归并 ${S} 个分组（共整理 ${x} 个同名 User）`)}),F.querySelector(".st-pw-gp-switch-members")?.addEventListener("click",()=>{xt({mode:"edit_group",targetName:b,draftParent:J?J.value:"",draftCustomParent:B?B.value:"",draftGroupName:Z?Z.value:A,onSaved:p})});function ct(){if(J?.value==="__custom_parent__"&&!String(B?.value||"").replaceAll("/","·").trim())return k&&(k.textContent="请先输入新上级大类名称（若不需要大类，可将下拉框切回「无」）",k.classList.remove("st-pw-hidden")),B?.classList.add("st-pw-input-invalid"),B?.focus(),globalThis.toastr?.warning?.("请先输入新上级大类名称"),null;const S=String(Z?.value||"").trim();if(!S)return k&&(k.textContent="请先填写分组名称",k.classList.remove("st-pw-hidden")),Z?.classList.add("st-pw-input-invalid"),Z?.focus(),globalThis.toastr?.warning?.("请先输入分组名称"),null;let x="";J&&(J.value==="__custom_parent__"?x=String(B?.value||"").replaceAll("/","·").trim():x=String(J.value||"").trim());const Y=x?`${x}/${S.replaceAll("/","·").trim()}`:S;return Et(Y)||null}function it(){const S=P.trim().toLowerCase();return h.filter(x=>M==="checked"&&!E.has(x.avatarId)||M==="ungrouped"&&rt(x.meta).length>0||M==="fav"&&!x.meta.favorite?!1:mt(x,S))}function gt(){const S=E.size;F.querySelectorAll(".st-pw-gp-count-num, .st-pw-gp-tab-checked-num").forEach(x=>{x.textContent=String(S)}),F.querySelectorAll("[data-gp-tab]").forEach(x=>{x.classList.toggle("active",x.getAttribute("data-gp-tab")===M)}),W&&(v?W.innerHTML=S>0?`<i class="fa-solid fa-check"></i> 创建并加入 (${S})`:'<i class="fa-solid fa-folder-plus"></i> 创建空分组':c?W.innerHTML='<i class="fa-solid fa-check"></i> 保存修改':l?W.innerHTML=`<i class="fa-solid fa-check"></i> 保存修改 (${S})`:W.innerHTML=`<i class="fa-solid fa-check"></i> 保存成员 (${S})`)}function pt(){if(gt(),!R)return;const S=it();if(Q=S.map(x=>x.avatarId),S.length===0){R.innerHTML=`<div class="st-pw-empty-state">${P.trim()?"没有匹配当前搜索词的 User，试试换个关键词":M==="checked"?"暂未勾选任何 User，切回「全部」点击任意行即可多选":"当前筛选下暂无 User"}</div>`;return}R.innerHTML=S.map(x=>{const Y=E.has(x.avatarId),ht=jt(x.avatarId),bt=rt(x.meta),_t=l&&b?bt.filter(be=>be!==b):bt,Mt=_t.slice(0,2),Nt=_t.length-Mt.length,Xt=Mt.map(be=>`<span class="st-pw-tiny-tag">${l?`也在:${C(be)}`:C(be)}</span>`).join("")+(Nt>0?`<span class="st-pw-tiny-tag" title="${$(_t.join(" / "))}">+${Nt}组</span>`:""),Bt=x.meta.boundCharacters?.length||0,he=[];return he.push(x.lorebook?`<span class="st-pw-item-book">${C(x.lorebook)}</span>`:'<span class="st-pw-muted">未绑书</span>'),Bt>0&&he.push(`<span>· 绑${Bt}卡${Bt===1?`(${C(x.meta.boundCharacters[0])})`:""}</span>`),x.meta.tags?.length&&he.push(`<span class="st-pw-muted">· #${C(x.meta.tags.slice(0,2).join(" #"))}</span>`),`
          <div class="st-pw-gp-item ${Y?"is-checked":""}" data-avatar-id="${$(x.avatarId)}">
            <input type="checkbox" class="st-pw-gp-check" data-avatar-id="${$(x.avatarId)}" ${Y?"checked":""} aria-label="勾选 ${$(x.name)}" />
            <img class="st-pw-item-avatar st-pw-gp-avatar b-loaded loaded" src="${$(x.avatarUrl)}" data-real-src="${$(x.avatarUrl)}" data-no-lazy="1" data-loaded="true" data-avatar-id="${$(x.avatarId)}" data-fallback-src="${$(ht)}" decoding="async" alt="" />
            <div class="st-pw-item-main">
              <div class="st-pw-item-title-line">
                <span class="st-pw-item-name">${C(x.name)}</span>
                ${x.isActive?'<span class="st-pw-tiny-tag">当前</span>':""}
                ${Xt}
              </div>
              <div class="st-pw-item-sub-line">
                ${he.join(" ")}
              </div>
            </div>
          </div>
        `}).join(""),Rt(R)}function Yt(S,x,Y=!1){if(!S||!R)return;const ht=typeof x=="boolean"?x:!E.has(S);if(Y&&O&&O!==S){const bt=Q.indexOf(O),_t=Q.indexOf(S);if(bt!==-1&&_t!==-1){const[Mt,Nt]=bt<_t?[bt,_t]:[_t,bt];for(let Xt=Mt;Xt<=Nt;Xt++){const Bt=Q[Xt];ht?E.add(Bt):E.delete(Bt)}}else ht?E.add(S):E.delete(S)}else ht?E.add(S):E.delete(S);if(O=S,M==="checked"&&!ht){const bt=R.scrollTop;pt(),R.scrollTop=bt;return}R.querySelectorAll(".st-pw-gp-item").forEach(bt=>{const _t=bt.getAttribute("data-avatar-id"),Mt=E.has(_t);bt.classList.toggle("is-checked",Mt);const Nt=bt.querySelector(".st-pw-gp-check");Nt&&Nt.checked!==Mt&&(Nt.checked=Mt)}),gt()}const qt=()=>{F.classList.add("st-pw-hidden")};F.querySelector(".st-pw-gp-close-btn")?.addEventListener("click",qt),F.querySelector(".st-pw-gp-cancel-btn")?.addEventListener("click",qt),Z?.addEventListener("input",()=>{k?.classList.add("st-pw-hidden"),Z.classList.remove("st-pw-input-invalid"),et()}),Z?.addEventListener("keydown",S=>{S.key==="Enter"&&(S.preventDefault(),v&&E.size===0&&D?D.focus():W?.click())});let Ae=!1;D?.addEventListener("compositionstart",()=>{Ae=!0}),D?.addEventListener("compositionend",S=>{Ae=!1,P=S.target.value||"",z?.classList.toggle("st-pw-hidden",!P),R&&(R.scrollTop=0),pt()}),D?.addEventListener("input",S=>{P=S.target.value||"",z?.classList.toggle("st-pw-hidden",!P),!Ae&&(R&&(R.scrollTop=0),pt())}),z?.addEventListener("click",()=>{P="",D&&(D.value="",D.focus()),z.classList.add("st-pw-hidden"),R&&(R.scrollTop=0),pt()}),F.querySelectorAll("[data-gp-tab]").forEach(S=>{S.addEventListener("click",()=>{const x=S.getAttribute("data-gp-tab")||"all";M!==x&&(M=x,R&&(R.scrollTop=0),pt())})}),F.querySelector(".st-pw-gp-select-visible")?.addEventListener("click",()=>{if(R){for(const S of Q)E.add(S);R.querySelectorAll(".st-pw-gp-item").forEach(S=>{S.classList.add("is-checked");const x=S.querySelector(".st-pw-gp-check");x&&(x.checked=!0)}),gt()}}),F.querySelector(".st-pw-gp-clear-visible")?.addEventListener("click",()=>{if(R){for(const S of Q)E.delete(S);if(M==="checked"){pt();return}R.querySelectorAll(".st-pw-gp-item").forEach(S=>{S.classList.remove("is-checked");const x=S.querySelector(".st-pw-gp-check");x&&(x.checked=!1)}),gt()}}),R?.addEventListener("click",S=>{const x=S.target.closest(".st-pw-gp-item");if(!x)return;const Y=x.getAttribute("data-avatar-id");Y&&(S.target.classList.contains("st-pw-gp-check")?Yt(Y,S.target.checked,!!S.shiftKey):(S.preventDefault(),Yt(Y,!E.has(Y),!!S.shiftKey)))}),W?.addEventListener("click",async()=>{if(v){const S=ct();if(!S)return;m.groups.includes(S)||m.groups.push(S);for(const Y of E)zt(ot(Y),S);const x=at(S);if(Array.isArray(m.excludedAutoSameNames)){const Y=new Set([S.toLowerCase(),(x.child||x.fullName).toLowerCase()]);m.excludedAutoSameNames=m.excludedAutoSameNames.filter(ht=>!Y.has(String(ht||"").trim().toLowerCase()))}n.batchAssignTarget=null,x.isSubgroup&&n.collapsedSections.delete(`gparent:${x.parent}`),n.collapsedSections.delete(`group:${S}`),yt(),N(),q(),qt(),j(),p?.(S,[...E]),globalThis.toastr?.success?.(E.size>0?`已创建分组「${S}」并加入 ${E.size} 个 User`:`已创建分组「${S}」`);return}if(c&&b){const S=ct();if(!S)return;if(S===b){qt();return}Te(new Map([[b,S]]));const x=at(S);n.batchAssignTarget=null,yt(),N(),q(),qt(),j(),p?.(S,[...E]),globalThis.toastr?.success?.(!w.isSubgroup&&x.isSubgroup?`已将「${b}」归入大类「${x.parent}」`:w.isSubgroup&&!x.isSubgroup?`已将「${S}」移出大类，恢复为一级分组`:`已更新分组为「${S}」`);return}if(l&&b){const S=ct();if(!S)return;S!==b?Te(new Map([[b,S]])):m.groups.includes(S)||m.groups.push(S);for(const Y of h){const ht=ot(Y.avatarId),bt=L.has(Y.avatarId);E.has(Y.avatarId)?zt(ht,S):(S===b||bt)&&ae(ht,S)}const x=at(S);n.batchAssignTarget=null,x.isSubgroup&&n.collapsedSections.delete(`gparent:${x.parent}`),n.collapsedSections.delete(`group:${S}`),yt(),N(),q(),qt(),j(),p?.(S,[...E]),globalThis.toastr?.success?.(`已保存分组「${S}」（共 ${E.size} 人）`);return}if(d&&b){W.disabled=!0;for(const S of h){const x=L.has(S.avatarId),Y=E.has(S.avatarId);!x&&Y?await It(S.avatarId,b,{skipRefresh:!0}):x&&!Y&&await Vt(S.avatarId,b,{skipRefresh:!0})}n.batchAssignTarget=null,n.collapsedSections.delete(`char:${b}`),yt(),N(),q(),qt(),j(),p?.(b,[...E]),globalThis.toastr?.success?.(`已更新角色「${b}」绑定的 User（共 ${E.size} 人）`)}}),et(),pt(),requestAnimationFrame(()=>{st&&B?B.focus({preventScroll:!0}):(v||c)&&Z?Z.focus({preventScroll:!0}):D&&D.focus({preventScroll:!0})})}function _s(t){const e=String(t||"").trim();if(!e)return;const a=tt(),{customGroups:r}=le(a),s=new Map;for(const u of r){const w=at(u.name);w.isSubgroup&&s.set(w.parent,(s.get(w.parent)||0)+1)}const o=r.filter(u=>{const w=at(u.name);return w.isSubgroup&&w.parent===e}),i=r.filter(u=>!at(u.name).isSubgroup&&u.name!==e&&!(s.get(u.name)>0)),p=[...o.map(u=>({fullName:u.name,displayName:at(u.name).child,memberCount:u.members.length,wasChild:!0})),...i.map(u=>({fullName:u.name,displayName:u.name,memberCount:u.members.length,wasChild:!1}))],m=new Set(o.map(u=>u.name));let h=document.querySelector("#st_pw_group_member_modal");h||(h=document.createElement("div"),h.id="st_pw_group_member_modal",h.className="st-pw-modal-backdrop st-pw-group-picker-backdrop",document.body.appendChild(h)),Ft(h),h.classList.remove("st-pw-hidden");const b=`编辑大类文件夹「${e}」`;h.innerHTML=`
    <div class="st-pw-group-picker-dialog" role="dialog" aria-modal="true" aria-label="${$(b)}">
      <div class="st-pw-modal-header">
        <div class="st-pw-header-left">
          <span class="st-pw-modal-title">${C(b)}</span>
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
          <input type="text" id="st_pw_parent_edit_name" class="text_pole st-pw-gp-name-input" value="${$(e)}" placeholder="输入大类名称…" autocomplete="off" />
          <div class="st-pw-gp-name-err st-pw-hidden">请先填写大类名称</div>
        </div>
        <div class="st-pw-gp-subhint">
          勾选下方已有独立分组可一键并入此大类；取消勾选现有子分组可将其移回一级独立分组。
        </div>
      </div>

      <div class="st-pw-gp-list">
        ${p.length===0?'<div class="st-pw-empty-state">暂无可调整的子分组或独立分组</div>':p.map(u=>{const w=m.has(u.fullName);return`
                    <div class="st-pw-gp-item ${w?"is-checked":""}" data-folder-name="${$(u.fullName)}">
                      <input type="checkbox" class="st-pw-gp-check" data-folder-name="${$(u.fullName)}" ${w?"checked":""} />
                      <div class="st-pw-item-main">
                        <div class="st-pw-item-title-line">
                          <i class="fa-${u.wasChild?"solid fa-folder-tree":"regular fa-folder"}" style="opacity:0.8;"></i>
                          <span class="st-pw-item-name">${C(u.displayName)}</span>
                          <span class="st-pw-tiny-tag">${u.memberCount} 人</span>
                          <span class="st-pw-tiny-tag">${u.wasChild?"当前子组":"独立分组"}</span>
                        </div>
                      </div>
                    </div>
                  `}).join("")}
      </div>

      <div class="st-pw-gp-footer">
        <span class="st-pw-gp-selected-summary">归入此大类：<strong class="st-pw-gp-count-num">${m.size}</strong> 个子分组</span>
        <div class="st-pw-gp-footer-btns">
          <button type="button" class="menu_button st-pw-gp-cancel-btn">取消</button>
          <button type="button" class="menu_button st-pw-primary-btn st-pw-gp-confirm-btn"><i class="fa-solid fa-check"></i> 保存修改</button>
        </div>
      </div>
    </div>
  `;const g=()=>h.classList.add("st-pw-hidden");h.querySelector(".st-pw-gp-close-btn")?.addEventListener("click",g),h.querySelector(".st-pw-gp-cancel-btn")?.addEventListener("click",g);const v=h.querySelector("#st_pw_parent_edit_name"),l=h.querySelector(".st-pw-gp-name-err"),c=h.querySelector(".st-pw-gp-list"),d=h.querySelector(".st-pw-gp-count-num");v?.addEventListener("input",()=>{v.classList.remove("st-pw-input-invalid"),l?.classList.add("st-pw-hidden")}),c?.addEventListener("click",u=>{const w=u.target.closest(".st-pw-gp-item");if(!w)return;const f=w.getAttribute("data-folder-name");if(!f)return;const y=u.target.classList.contains("st-pw-gp-check")?u.target.checked:!m.has(f);u.target.classList.contains("st-pw-gp-check")||u.preventDefault(),y?m.add(f):m.delete(f),w.classList.toggle("is-checked",y);const _=w.querySelector(".st-pw-gp-check");_&&(_.checked=y),d&&(d.textContent=String(m.size))}),h.querySelector(".st-pw-gp-confirm-btn")?.addEventListener("click",()=>{const u=String(v?.value||"").replaceAll("/","·").trim();if(!u){l?.classList.remove("st-pw-hidden"),v?.classList.add("st-pw-input-invalid"),v?.focus(),globalThis.toastr?.warning?.("请填写大类名称");return}const w=new Map;if(u!==e){const f=V();((f.groups||[]).includes(e)||Object.values(f.profiles||{}).some(y=>rt(y).includes(e)))&&w.set(e,u)}for(const f of p){const y=m.has(f.fullName);if(f.wasChild){const _=y?`${u}/${f.displayName}`:f.displayName;_!==f.fullName&&w.set(f.fullName,_)}else y&&w.set(f.fullName,`${u}/${f.displayName}`)}w.size>0&&Te(w),n.activeFilter===`gparent:${e}`&&(n.activeFilter=m.size>0?`gparent:${u}`:"all"),n.collapsedSections.delete(`gparent:${u}`),yt(),N(),q(),g(),j(),globalThis.toastr?.success?.(`已保存大类「${u}」（共 ${m.size} 个子分组）`)}),requestAnimationFrame(()=>{v?.focus({preventScroll:!0})})}function Pt(t,e,a=""){const r=kt(t);return`
    <button type="button" class="st-pw-right-block-toggle" data-block-id="${$(t)}" title="点击折叠或展开此栏（自动记住折叠状态）">
      <i class="fa-solid fa-chevron-${r?"right":"down"} st-pw-folder-arrow"></i>
      <span class="st-pw-block-title">${C(e)}</span>
      ${r&&a?`<span class="st-pw-block-summary-pill">${C(a)}</span>`:""}
    </button>
  `}function Ta(t,e,a=""){const r=Array.isArray(t?.meta?.boundCharacters)?t.meta.boundCharacters:[],s=String(a||"").toLowerCase(),o=[...r].sort((b,g)=>{const v=s&&b.toLowerCase()===s,l=s&&g.toLowerCase()===s;return v!==l?v?-1:1:0}),i=o.length,p=n.expandedBoundCharsForAvatar.has(t.avatarId),m=i>Le&&!p,h=m?o.slice(0,Le):o;return`
    <div class="st-pw-char-chips-row">
      ${i===0?'<span class="st-pw-muted" style="font-size:0.82rem;">未绑定角色</span>':h.map(b=>`
                  <span class="st-pw-char-chip">
                    <span class="st-pw-char-chip-jump" data-char="${$(b)}" title="点击在左侧筛选该角色组下的所有 User">${C(b)}</span>
                    <button type="button" class="st-pw-chip-remove" data-char="${$(b)}" title="移出该角色组">×</button>
                  </span>
                `).join("")}
      ${i>Le?`
            <button type="button" class="menu_button st-pw-mini-btn st-pw-toggle-all-bound-chars" data-avatar-id="${$(t.avatarId)}">
              ${m?`展开全部 ${i} 个 ▾`:`收起 (${i}) ▴`}
            </button>
          `:""}
      ${i>=2?`
            <button type="button" class="menu_button st-pw-mini-btn st-pw-clear-persona-chars-btn" data-avatar-id="${$(t.avatarId)}" title="一键清空此 User 绑定的全部角色卡">
              清空绑定 (${i})
            </button>
          `:""}
      <select id="st_pw_bind_char_select" class="text_pole st-pw-char-add-select">
        <option value="">+ 选择角色卡加入该角色组…</option>
        ${e.map(b=>`<option value="${$(b.name)}">${C(b.name)}</option>`).join("")}
        <option value="__custom__">手动输入角色名…</option>
      </select>
    </div>
  `}function xa(t){const e=Ut(t.avatarId),a=kt("right:stats"),r=`${e.charCount}角 · ${e.chatCount}档 · ${Pe(e.durationMs)}`;return`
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
  `}function Pa(t){const e=t.meta,a=Array.isArray(e.presets)?e.presets:[],r=kt("right:presets");return`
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
                ${a.map(s=>{const o=e.activePresetId===s.id,i=Array.isArray(s.extraWorldbooks)?s.extraWorldbooks.filter(b=>b.enabled).length:0,p=Array.isArray(s.traits)?s.traits.filter(b=>b.enabled).length:0,m=s.primaryEntryStates&&typeof s.primaryEntryStates=="object"?Object.values(s.primaryEntryStates).filter(b=>b&&!b.disable).length:null,h=[s.lorebook?`${s.lorebook}${m!==null?`(${m}条开)`:""}`:"无主书"];return i&&h.push(`+${i}书`),p&&h.push(`${p}设定`),h.push(`${String(s.description||"").length}字`),`
                      <div class="st-pw-compact-row ${o?"is-active-preset":""}" data-preset-id="${$(s.id)}">
                        <span class="st-pw-mode-tag ${o?"is-constant":"is-keyword"} st-pw-apply-preset-btn" data-preset-id="${$(s.id)}" title="点击切换到此状态快照">
                          <span class="st-pw-dot"></span>${o?"当前快照":"快照"}
                        </span>
                        <span class="st-pw-row-main-text st-pw-apply-preset-btn" data-preset-id="${$(s.id)}" title="点击切换到此状态快照">
                          <strong>${C(s.name)}</strong>
                          <small class="st-pw-muted"> · ${C(h.join(" · "))}</small>
                        </span>
                        <button type="button" class="menu_button st-pw-mini-btn st-pw-apply-preset-btn" data-preset-id="${$(s.id)}" title="一键恢复此快照的描述、世界书条目开关与随身设定">
                          切换
                        </button>
                        <button type="button" class="menu_button st-pw-mini-btn st-pw-overwrite-preset-btn" data-preset-id="${$(s.id)}" title="用当前最新状态覆盖更新此快照">
                          更新
                        </button>
                        <button type="button" class="menu_button st-pw-mini-btn st-pw-preset-to-variant-btn" data-preset-id="${$(s.id)}" title="将此快照直接派生为一个新的独立 User 人设">
                          派生User
                        </button>
                        <button type="button" class="st-pw-icon-btn st-pw-delete-preset-btn" data-preset-id="${$(s.id)}" title="删除此快照">
                          <i class="fa-solid fa-xmark"></i>
                        </button>
                      </div>
                    `}).join("")}
              </div>
            `}
    </div>
  `}function Ss(t,e,a,r,s,o=!1){const i=t.meta,p=['<option value="">— 未绑定 —</option>',...e.map(u=>`<option value="${$(u)}" ${t.lorebook===u?"selected":""}>${C(u)}</option>`)].join(""),m=r&&i.boundCharacters.some(u=>u.toLowerCase()===r.toLowerCase()),h=a.filter(u=>!i.boundCharacters.some(w=>w.toLowerCase()===u.name.toLowerCase())),b=kt("right:binding"),g=kt("right:worldbooks"),v=kt("right:traits"),l=kt("right:desc"),c=i.extraWorldbooks.filter(u=>u.enabled).length,d=i.traits.filter(u=>u.enabled).length;return`
    <div class="st-pw-detail-top">
      <div class="st-pw-detail-user-row">
        <img class="st-pw-detail-avatar b-loaded loaded" src="${$(t.avatarUrl)}" data-real-src="${$(t.avatarUrl)}" data-no-lazy="1" data-loaded="true" data-avatar-id="${$(t.avatarId)}" data-fallback-src="${$(jt(t.avatarId))}" decoding="async" alt="" />
        <div class="st-pw-detail-user-info">
          <div class="st-pw-detail-name-line">
            <span class="st-pw-detail-name">
              <strong>${C(t.name)}</strong>
              <button type="button" class="st-pw-icon-btn st-pw-rename-persona-btn" title="重命名人设" aria-label="重命名人设">
                <i class="fa-solid fa-pencil" aria-hidden="true"></i>
              </button>
            </span>
            <span class="st-pw-mono-id">${C(t.avatarId)}</span>
            <button type="button" class="menu_button st-pw-mini-btn st-pw-change-avatar-btn" data-avatar-id="${$(t.avatarId)}" title="直接上传更换该 User 的头像">
              <i class="fa-solid fa-image"></i> 换头像
            </button>
            ${o?`<button type="button" class="menu_button st-pw-mini-btn st-pw-avatar-rotation-btn">
              <i class="fa-solid fa-images" aria-hidden="true"></i> 头像轮换
            </button>`:""}
            <button type="button" class="menu_button st-pw-mini-btn st-pw-export-persona-btn" data-avatar-id="${$(t.avatarId)}" title="导出这个人设的分享包">
              <i class="fa-solid fa-file-export" aria-hidden="true"></i> 导出
            </button>
            <button type="button" class="menu_button st-pw-mini-btn st-pw-delete-persona-btn" data-avatar-id="${$(t.avatarId)}" ${t.isActive||t.avatarId==="user-default.png"||t.avatarId.startsWith("luker_dedicated__")?'disabled title="当前使用中或受保护的人设不可删除"':'title="删除此人设（需确认）"'}>
              <i class="fa-solid fa-trash-can" aria-hidden="true"></i> 删除
            </button>
          </div>
          <div class="st-pw-detail-meta-inputs">
            <input type="text" id="st_pw_detail_tags" class="text_pole" placeholder="标签 (逗号分隔)" value="${$(i.tags.join(", "))}" />
          </div>
          ${Ia(t,s)}
        </div>
        <div>
          ${t.isActive?'<span class="st-pw-current-pill">当前使用中</span>':`<button type="button" class="menu_button st-pw-primary-btn st-pw-detail-switch-btn" data-avatar-id="${$(t.avatarId)}">切换为此 User</button>`}
        </div>
      </div>
    </div>

    <!-- 使用足迹统计 -->
    ${xa(t)}

    <!-- 绑定角色卡（绑在同一个角色卡下的多个 User 会自动在左侧归为一组） -->
    <div class="st-pw-block ${b?"is-block-collapsed":""}">
      <div class="st-pw-block-header">
        ${Pt("right:binding","绑定角色卡",`已绑 ${i.boundCharacters.length} 卡`)}
        ${r&&!m?`<button type="button" id="st_pw_bind_current_char_btn" class="menu_button st-pw-mini-btn" data-char="${$(r)}">+ 绑到当前角色「${C(r)}」</button>`:""}
      </div>
      ${b?"":Ta(t,h,r)}
    </div>

    <!-- 变体克隆 & 状态快照预设 -->
    ${Pa(t)}

    <!-- 世界书绑定 -->
    <div class="st-pw-block ${g?"is-block-collapsed":""}">
      <div class="st-pw-block-header">
        ${Pt("right:worldbooks","世界书绑定",`${t.lorebook?`主:${t.lorebook}`:"未绑主书"}${c?` · +${c}书`:""}`)}
      </div>
      ${g?"":`
            <div class="st-pw-wb-bind-row">
              <span class="st-pw-field-label">主世界书</span>
              <select id="st_pw_primary_book_select" class="text_pole st-pw-flex-select">
                ${p}
              </select>
              <button type="button" class="menu_button st-pw-act-popup-book" data-book="${$(t.lorebook)}" ${t.lorebook?"":"disabled"}>
                查看条目
              </button>
              <button type="button" class="menu_button st-pw-act-jump-book" data-book="${$(t.lorebook)}" ${t.lorebook?"":"disabled"}>
                跳转编辑器
              </button>
            </div>

            <div class="st-pw-wb-bind-row">
              <span class="st-pw-field-label">附加书</span>
              <select id="st_pw_add_extra_book_select" class="text_pole st-pw-flex-select">
                <option value="">添加额外关联世界书…</option>
                ${e.filter(u=>u!==t.lorebook&&!i.extraWorldbooks.some(w=>w.name===u)).map(u=>`<option value="${$(u)}">${C(u)}</option>`).join("")}
              </select>
              <button type="button" id="st_pw_add_extra_book_btn" class="menu_button">添加</button>
            </div>

            ${i.extraWorldbooks.length>0?`
                  <div class="st-pw-compact-rows">
                    ${i.extraWorldbooks.map((u,w)=>`
                          <div class="st-pw-compact-row ${u.enabled?"":"is-disabled"}" data-idx="${w}">
                            <input type="checkbox" class="st-pw-toggle-extra-book" data-idx="${w}" ${u.enabled?"checked":""} />
                            <span class="st-pw-row-main-text">${C(u.name)}</span>
                            <button type="button" class="menu_button st-pw-mini-btn st-pw-act-popup-book" data-book="${$(u.name)}">条目</button>
                            <button type="button" class="menu_button st-pw-mini-btn st-pw-act-jump-book" data-book="${$(u.name)}">跳转</button>
                            <button type="button" class="st-pw-icon-btn st-pw-remove-extra-book" data-idx="${w}" title="移除"><i class="fa-solid fa-xmark"></i></button>
                          </div>
                        `).join("")}
                  </div>
                `:""}
          `}
    </div>

    <!-- 随身设定 -->
    <div class="st-pw-block ${v?"is-block-collapsed":""}">
      <div class="st-pw-block-header">
        ${Pt("right:traits",`随身设定 (${d}/${i.traits.length})`,`${d}/${i.traits.length} 启用`)}
        ${v?"":'<button type="button" id="st_pw_add_trait_btn" class="menu_button st-pw-mini-btn">+ 添加设定</button>'}
      </div>
      ${v?"":i.traits.length===0?'<div class="st-pw-muted-hint">可添加随该 User 独立开关的补充设定片段（支持常驻或关键词触发）。</div>':`
              <div class="st-pw-compact-rows">
                ${i.traits.map((u,w)=>{const f=n.expandedTraitIdx===w,y=u.triggerMode==="keyword";return`
                      <div class="st-pw-trait-row ${u.enabled?"":"is-disabled"}" data-idx="${w}">
                        <div class="st-pw-compact-row">
                          <input type="checkbox" class="st-pw-trait-enable" data-idx="${w}" ${u.enabled?"checked":""} />
                          <button type="button" class="st-pw-mode-tag ${y?"is-keyword":"is-constant"} st-pw-trait-toggle-mode" data-idx="${w}" title="点击切换常驻 / 关键词">
                            <span class="st-pw-dot"></span>${y?"关键词":"常驻"}
                          </button>
                          <span class="st-pw-row-main-text st-pw-trait-expand" data-idx="${w}">
                            ${C(u.title||`设定 #${w+1}`)}
                            ${y&&u.keywords?`<small class="st-pw-muted"> (${C(u.keywords)})</small>`:""}
                          </span>
                          <button type="button" class="st-pw-icon-btn st-pw-trait-expand" data-idx="${w}">
                            <i class="fa-solid fa-chevron-${f?"up":"down"}"></i>
                          </button>
                          <button type="button" class="st-pw-icon-btn st-pw-trait-delete" data-idx="${w}" title="删除">
                            <i class="fa-solid fa-xmark"></i>
                          </button>
                        </div>
                        ${f?`
                              <div class="st-pw-trait-editor">
                                <div class="st-pw-form-grid">
                                  <input type="text" class="text_pole st-pw-trait-title" data-idx="${w}" placeholder="标题" value="${$(u.title)}" />
                                  <input type="text" class="text_pole st-pw-trait-keywords" data-idx="${w}" placeholder="触发关键词（逗号分隔，仅关键词模式生效）" value="${$(u.keywords||"")}" />
                                </div>
                                <textarea class="text_pole st-pw-trait-content" data-idx="${w}" rows="4" placeholder="设定内容…">${C(u.content||"")}</textarea>
                              </div>
                            `:""}
                      </div>
                    `}).join("")}
              </div>
            `}
    </div>

    <!-- 人设描述 & 备注 -->
    <div class="st-pw-block ${l?"is-block-collapsed":""}">
      <div class="st-pw-block-header">
        ${Pt("right:desc","人设描述 & 备注",`描述 ${(t.description||"").length} 字`)}
        ${l?"":'<button type="button" id="st_pw_save_base_desc_btn" class="menu_button st-pw-mini-btn">保存描述</button>'}
      </div>
      ${l?"":`
            <div class="st-pw-form-grid">
              <div>
                <label class="st-pw-sub-label">原生人设描述 (Persona Description)</label>
                <textarea id="st_pw_base_description" class="text_pole" rows="6" placeholder="发送给 AI 的基础人设描述…">${C(t.description)}</textarea>
              </div>
              <div>
                <label class="st-pw-sub-label">私密备注（仅自己可见，不发给 AI）</label>
                <textarea id="st_pw_private_note" class="text_pole" rows="6" placeholder="备注适用角色卡或剧情线…">${C(i.note)}</textarea>
              </div>
            </div>
          `}
    </div>
  `}function ks(t){if(n.editorResizeObserver?.disconnect(),n.editorResizeObserver=null,!t.closest(".stn-wardrobe-resizable")||!window.matchMedia("(min-width: 1001px) and (pointer: fine)").matches)return;const e=t.querySelector("#st_pw_base_description"),a=t.querySelector(".st-pw-detail-pane");if(!e||!a)return;let r=e.style.height;n.editorResizeObserver=new MutationObserver(()=>{const s=e.style.height;if(s===r)return;const o=parseFloat(r)||0;if(r=s,!(parseFloat(s)>o)||!e.isConnected)return;const i=Math.ceil(e.getBoundingClientRect().bottom-a.getBoundingClientRect().bottom+12);i>0&&e.dispatchEvent(new CustomEvent("stm:wardrobe-editor-grow",{bubbles:!0,detail:i}))}),n.editorResizeObserver.observe(e,{attributes:!0,attributeFilter:["style"]})}function Ve(t,e,a){const r=V(),s=()=>{Ct({forceRight:!0}),Ht({force:!0})},o=t.querySelector(".st-pw-column-resize");if(o){const l=o.parentElement,c=l.querySelector(".st-pw-sidebar"),d=u=>{n.desktopSidebarWidth=Math.round(Math.max(260,Math.min(l.clientWidth-410,u))),l.style.setProperty("--st-pw-sidebar-w",`${n.desktopSidebarWidth}px`)};o.addEventListener("pointerdown",u=>{u.button===0&&(u.preventDefault(),o.setPointerCapture(u.pointerId))}),o.addEventListener("pointermove",u=>{o.hasPointerCapture(u.pointerId)&&d(u.clientX-l.getBoundingClientRect().left)}),o.addEventListener("keydown",u=>{["ArrowLeft","ArrowRight"].includes(u.key)&&(u.preventDefault(),d(c.clientWidth+(u.key==="ArrowRight"?24:-24)))})}t.querySelector(".st-pw-close-wardrobe-btn")?.addEventListener("click",()=>{t.classList.add("st-pw-hidden")}),t.querySelectorAll(".st-pw-do-self-update-btn").forEach(l=>{l.addEventListener("click",async c=>{c.stopPropagation(),await Ns()})}),t.querySelectorAll(".st-pw-dismiss-update-btn").forEach(l=>{l.addEventListener("click",c=>{c.stopPropagation(),n.updateDismissedThisSession=!0,N(),s()})}),t.querySelectorAll(".st-pw-manual-check-update-btn").forEach(l=>{l.addEventListener("click",async c=>{c.stopPropagation(),await Ms({manual:!0})})}),t.querySelector(".st-pw-refresh-host-btn")?.addEventListener("click",async()=>{await ft(),await De({manual:!0})}),t.querySelector(".st-pw-modal-create-btn")?.addEventListener("click",()=>{document.querySelector("#create_dummy_persona")?.click()}),t.querySelector(".st-pw-modal-upload-btn")?.addEventListener("click",async()=>{await Fe({targetAvatarId:""})}),t.querySelectorAll(".st-pw-sort-select").forEach(l=>{l.addEventListener("change",c=>{r.sortBy=c.target.value||"default",c.target.blur?.(),q(),N(),s()})}),t.querySelectorAll(".st-pw-view-seg-btn[data-view-mode]").forEach(l=>{l.addEventListener("click",c=>{c.stopPropagation();const d=l.getAttribute("data-view-mode")||"standard";r.viewMode!==d&&(r.viewMode=d,q(),N(),s())})});const i=()=>{const{characterGroups:l,customGroups:c}=le(a||tt()),d=we(c),u=[];for(const w of l)u.push(w.id);for(const w of c)u.push(w.id);for(const w of d)w.kind==="parent"&&u.push(w.sectionId);return u.push("other_chars_archive","multi_char_general","ungrouped"),u};t.querySelectorAll(".st-pw-toggle-samename-btn").forEach(l=>{l.addEventListener("click",c=>{c.stopPropagation(),r.autoGroupSameName=!r.autoGroupSameName,r.autoGroupSameName&&(r.excludedAutoSameNames=[]);const d=document.querySelector("#st_pw_auto_group_samename");d&&(d.checked=!!r.autoGroupSameName),q(),N(),s();const u=ye(a||tt());r.autoGroupSameName?globalThis.toastr?.success?.(u.length>0?`已开启「同名自动成组」：已自动将 ${u.length} 组同名 User 归入对应分组`:"已开启「同名自动成组」（当存在 ≥2 个同名 User 时将自动归为一组）"):globalThis.toastr?.info?.("已关闭「同名自动成组」（已手动保存的自定义分组仍保留）")})});const p=t.querySelector(".st-pw-fold-all-btn");if(p){const l=!!t.querySelector(".st-pw-folder-toggle > .fa-chevron-down"),c=!!t.querySelector(".st-pw-folder-toggle");p.textContent=l?"全部收起":"全部展开",p.disabled=!c||!!String(n.searchQuery||"").trim(),p.addEventListener("click",d=>{d.stopPropagation();for(const u of i())l?n.collapsedSections.add(u):n.collapsedSections.delete(u);yt(),N(),s()})}t.querySelectorAll(".st-pw-sync-cloud-avatars-btn").forEach(l=>{l.addEventListener("click",async c=>{c.stopPropagation(),await ft(),await De({manual:!0})})}),t.querySelectorAll(".st-pw-action-menu").forEach(l=>{l.addEventListener("focusout",c=>{c.relatedTarget&&!l.contains(c.relatedTarget)&&(l.open=!1)}),l.addEventListener("click",c=>{c.target.closest("button:not(:disabled)")&&(l.open=!1)}),l.addEventListener("keydown",c=>{c.key!=="Escape"||!l.open||(c.preventDefault(),l.open=!1,l.querySelector("summary")?.focus())})});const m=t.querySelector(".st-pw-rename-persona-btn");e&&m&&m.addEventListener("click",async()=>{m.disabled=!0;try{const l=(await te("重命名人设",e.name))?.trim();if(!l||l===e.name)return;await Ha(e.avatarId,l),Ye("success","已重命名人设")}catch(l){Ye("error",l instanceof Error?l.message:"人设改名失败，请重试。")}finally{m.disabled=!1,j()}}),t.querySelectorAll(".st-pw-delete-persona-btn").forEach(l=>{l.addEventListener("click",async()=>{const c=l.getAttribute("data-avatar-id");c&&await va(c)})}),t.querySelectorAll(".st-pw-export-persona-btn").forEach(l=>{l.addEventListener("click",async c=>{c.stopPropagation();const d=l.getAttribute("data-avatar-id")||e?.avatarId||"";d&&await ze([d])})}),t.querySelectorAll(".st-pw-import-share-pack-btn").forEach(l=>{l.addEventListener("click",c=>{c.stopPropagation(),vs()})}),t.querySelectorAll(".st-pw-right-block-toggle").forEach(l=>{l.addEventListener("click",c=>{c.stopPropagation();const d=l.getAttribute("data-block-id");d&&(es(d),s())})}),t.querySelectorAll(".st-pw-toggle-all-bound-chars").forEach(l=>{l.addEventListener("click",c=>{c.stopPropagation();const d=l.getAttribute("data-avatar-id")||e?.avatarId||"";d&&(n.expandedBoundCharsForAvatar.has(d)?n.expandedBoundCharsForAvatar.delete(d):n.expandedBoundCharsForAvatar.add(d),N(),s())})}),t.querySelectorAll(".st-pw-clear-persona-chars-btn").forEach(l=>{l.addEventListener("click",async c=>{c.stopPropagation();const d=l.getAttribute("data-avatar-id")||e?.avatarId||"";d&&await us(d)})}),t.querySelectorAll(".st-pw-change-avatar-btn").forEach(l=>{l.addEventListener("click",async c=>{c.stopPropagation();const d=l.getAttribute("data-avatar-id")||e?.avatarId||"";d&&await Fe({targetAvatarId:d})})}),t.querySelector(".st-pw-preview-active-prompt-btn")?.addEventListener("click",async()=>{await As()});const h=t.querySelector("#st_pw_search_input");let b=!1;const g=l=>{const c=l.selectionStart;Ht({force:!0});const d=t.querySelector("#st_pw_search_input");d&&(d.focus({preventScroll:!0}),typeof c=="number"&&d.setSelectionRange(c,c))};if(h?.addEventListener("compositionstart",()=>{b=!0}),h?.addEventListener("compositionend",l=>{b=!1,n.searchQuery=l.target.value,g(l.target)}),h?.addEventListener("input",l=>{n.searchQuery=l.target.value,!(b||l.isComposing)&&g(l.target)}),t.querySelectorAll(".st-pw-filter-pill[data-filter]").forEach(l=>{l.addEventListener("click",()=>{n.activeFilter=l.getAttribute("data-filter")||"all",s()})}),t.querySelectorAll(".st-pw-char-filter-select").forEach(l=>{l.addEventListener("change",c=>{n.activeFilter=c.target.value||"all",c.target.blur?.(),s()})}),t.querySelectorAll(".st-pw-folder-toggle").forEach(l=>{l.addEventListener("click",()=>{const c=l.getAttribute("data-section-id");c&&(n.collapsedSections.has(c)?n.collapsedSections.delete(c):n.collapsedSections.add(c),yt(),s())})}),t.querySelector("#st_pw_create_char_group_select, #st_pw_inline_char_group_select")?.addEventListener("change",l=>{const c=l.target.value;l.target.value="",c&&xt({mode:"edit_character",targetName:c,preselectedIds:e?[e.avatarId]:[]})}),t.querySelectorAll(".st-pw-open-batch-char").forEach(l=>{l.addEventListener("click",c=>{c.stopPropagation();const d=l.getAttribute("data-char-name");d&&xt({mode:"edit_character",targetName:d})})}),t.querySelectorAll(".st-pw-open-batch-group").forEach(l=>{l.addEventListener("click",c=>{c.stopPropagation();const d=l.getAttribute("data-group-name");d&&xt({mode:"edit_group",targetName:d})})}),t.querySelectorAll(".st-pw-close-batch").forEach(l=>{l.addEventListener("click",()=>{n.batchAssignTarget=null,s()})}),t.querySelectorAll(".st-pw-batch-check").forEach(l=>{l.addEventListener("change",c=>{const d=c.target.getAttribute("data-target-type"),u=c.target.getAttribute("data-target-name"),w=c.target.getAttribute("data-avatar-id");if(!(!u||!w)){if(d==="character")c.target.checked?It(w,u):Vt(w,u);else if(d==="group"){const f=ot(w);c.target.checked?zt(f,u):ae(f,u),q(),s()}}})}),t.querySelector(".st-pw-add-group-btn, .st-pw-inline-add-group-btn")?.addEventListener("click",()=>{xt({mode:"create_group"})}),t.querySelectorAll(".st-pw-add-subgroup-btn").forEach(l=>{l.addEventListener("click",c=>{c.stopPropagation();const d=l.getAttribute("data-parent-name")||"";xt({mode:"create_group",presetParent:d})})}),t.querySelectorAll(".st-pw-move-parent-group-btn").forEach(l=>{l.addEventListener("click",c=>{c.stopPropagation();const d=l.getAttribute("data-parent-name"),u=l.getAttribute("data-move-dir");d&&u&&pa(d,c.shiftKey&&u==="up"?"top":u)})}),t.querySelectorAll(".st-pw-rename-parent-group-btn").forEach(l=>{l.addEventListener("click",c=>{c.stopPropagation();const d=l.getAttribute("data-parent-name");d&&_s(d)})}),t.querySelectorAll(".st-pw-delete-parent-group-btn").forEach(l=>{l.addEventListener("click",async c=>{c.stopPropagation();const d=l.getAttribute("data-parent-name");if(!d||!await St(`删除大类文件夹「${d}」`,`将移除「${d}」及其下属全部子分组，组内 User 本身不会被删除（所属的其他分组不受影响）。`))return;const u=w=>at(w).parent===d;r.groups=(r.groups||[]).filter(w=>!u(w));for(const w of Object.values(r.profiles)){if(!w)continue;const f=rt(w);f.some(u)&&Dt(w,f.filter(y=>!u(y)))}(n.activeFilter===`gparent:${d}`||n.activeFilter===`group:${d}`||n.activeFilter.startsWith(`group:${d}/`))&&(n.activeFilter="all"),N(),q(),s()})}),t.querySelectorAll(".st-pw-move-group-btn").forEach(l=>{l.addEventListener("click",c=>{c.stopPropagation();const d=l.getAttribute("data-group-name"),u=l.getAttribute("data-move-dir");d&&u&&as(d,c.shiftKey&&u==="up"?"top":u)})}),t.querySelectorAll(".st-pw-rename-group-btn").forEach(l=>{l.addEventListener("click",c=>{c.stopPropagation();const d=l.getAttribute("data-group-name");d&&xt({mode:"edit_group_meta",targetName:d})})}),t.querySelectorAll(".st-pw-delete-group-btn").forEach(l=>{l.addEventListener("click",async c=>{c.stopPropagation();const d=l.getAttribute("data-group-name");if(d&&await St(`删除自定义分组「${d}」`,"组内 User 本身不会被删除，仅从该分组移出（其他所属分组不受影响）。")){r.groups=r.groups.filter(u=>u!==d);for(const u of Object.values(r.profiles))u&&ae(u,d);if(r.autoGroupSameName){Array.isArray(r.excludedAutoSameNames)||(r.excludedAutoSameNames=[]);const u=at(d);for(const w of[d.toLowerCase(),(u.child||u.fullName).toLowerCase()])w&&!r.excludedAutoSameNames.includes(w)&&r.excludedAutoSameNames.push(w)}n.activeFilter===`group:${d}`&&(n.activeFilter="all"),N(),q(),s()}})}),t.querySelectorAll(".st-pw-toggle-multi-btn").forEach(l=>{l.addEventListener("click",c=>{c.stopPropagation(),n.multiSelectMode=!n.multiSelectMode,n.multiSelectMode||(n.multiSelectedIds.clear(),n.lastMultiClickedAvatarId=""),N(),s()})}),t.querySelectorAll(".st-pw-multi-exit").forEach(l=>{l.addEventListener("click",c=>{c.stopPropagation(),n.multiSelectMode=!1,n.multiSelectedIds.clear(),n.lastMultiClickedAvatarId="",N(),s()})}),t.querySelectorAll(".st-pw-multi-select-visible").forEach(l=>{l.addEventListener("click",c=>{c.stopPropagation(),t.querySelectorAll(".st-pw-persona-list .st-pw-persona-item[data-avatar-id]").forEach(d=>{const u=d.getAttribute("data-avatar-id");u&&n.multiSelectedIds.add(u)}),ce()})}),t.querySelectorAll(".st-pw-multi-invert-visible").forEach(l=>{l.addEventListener("click",c=>{c.stopPropagation();const d=new Set;t.querySelectorAll(".st-pw-persona-list .st-pw-persona-item[data-avatar-id]").forEach(u=>{const w=u.getAttribute("data-avatar-id");!w||d.has(w)||(d.add(w),n.multiSelectedIds.has(w)?n.multiSelectedIds.delete(w):n.multiSelectedIds.add(w))}),ce()})}),t.querySelectorAll(".st-pw-multi-clear").forEach(l=>{l.addEventListener("click",c=>{c.stopPropagation(),n.multiSelectedIds.clear(),n.lastMultiClickedAvatarId="",ce()})}),t.querySelectorAll(".st-pw-multi-select-section").forEach(l=>{l.addEventListener("click",c=>{c.stopPropagation();const d=l.closest(".st-pw-folder-section");if(!d)return;const u=Array.from(d.querySelectorAll(".st-pw-persona-item[data-avatar-id]")).map(f=>f.getAttribute("data-avatar-id")).filter(Boolean);if(u.length===0)return;const w=u.every(f=>n.multiSelectedIds.has(f));for(const f of u)w?n.multiSelectedIds.delete(f):n.multiSelectedIds.add(f);ce()})}),t.querySelectorAll(".st-pw-multi-group-select").forEach(l=>{l.addEventListener("change",async c=>{const d=c.target.value;c.target.value="",c.target.blur?.(),d&&await ds(d)})}),t.querySelectorAll(".st-pw-multi-char-select").forEach(l=>{l.addEventListener("change",async c=>{const d=c.target.value;c.target.value="",c.target.blur?.(),d&&await ps(d)})}),t.querySelectorAll(".st-pw-multi-book-select").forEach(l=>{l.addEventListener("change",async c=>{const d=c.target.value;c.target.value="",c.target.blur?.(),d&&await ms(d)})}),t.querySelectorAll(".st-pw-multi-fav-on").forEach(l=>{l.addEventListener("click",c=>{c.stopPropagation(),ga(!0)})}),t.querySelectorAll(".st-pw-multi-fav-off").forEach(l=>{l.addEventListener("click",c=>{c.stopPropagation(),ga(!1)})}),t.querySelectorAll(".st-pw-multi-export").forEach(l=>{l.addEventListener("click",async c=>{c.stopPropagation();const d=Qt();d.length>0&&await ze(d)})}),t.querySelectorAll(".st-pw-multi-delete").forEach(l=>{l.addEventListener("click",async c=>{c.stopPropagation(),await va()})}),t.querySelectorAll(".st-pw-persona-item").forEach(l=>{l.addEventListener("click",c=>{if(c.target.closest(".st-pw-fav-btn")||c.target.closest(".st-pw-use-persona-btn"))return;const d=l.getAttribute("data-avatar-id");if(d){if(n.multiSelectMode){const u=!n.multiSelectedIds.has(d);if(c.shiftKey&&n.lastMultiClickedAvatarId&&n.lastMultiClickedAvatarId!==d){const w=Array.from(t.querySelectorAll(".st-pw-persona-list .st-pw-persona-item[data-avatar-id]")),f=w.findIndex(_=>_.getAttribute("data-avatar-id")===n.lastMultiClickedAvatarId),y=w.findIndex(_=>_.getAttribute("data-avatar-id")===d);if(f!==-1&&y!==-1){const[_,A]=f<y?[f,y]:[y,f];for(let I=_;I<=A;I++){const L=w[I].getAttribute("data-avatar-id");L&&(u?n.multiSelectedIds.add(L):n.multiSelectedIds.delete(L))}}}u?n.multiSelectedIds.add(d):n.multiSelectedIds.delete(d),n.lastMultiClickedAvatarId=d,ce();return}t.id==="stm_pw_wardrobe_modal"&&(n.selectedAvatarId=d,n.expandedTraitIdx=null,Ht())}})}),t.querySelectorAll(".st-pw-fav-btn").forEach(l=>{l.addEventListener("click",c=>{c.stopPropagation();const d=l.getAttribute("data-avatar-id");if(!d)return;const u=ot(d);u.favorite=!u.favorite,q(),s()})}),t.querySelectorAll(".st-pw-use-persona-btn, .st-pw-detail-switch-btn").forEach(l=>{l.addEventListener("click",async c=>{c.stopPropagation();const d=l.getAttribute("data-avatar-id");d&&(n.selectedAvatarId=d,await de(d))})}),t.querySelectorAll(".st-pw-act-jump-book").forEach(l=>{l.addEventListener("click",()=>{const c=l.getAttribute("data-book");Se(c,{fromWardrobeModal:!0})})}),t.querySelectorAll(".st-pw-act-popup-book").forEach(l=>{l.addEventListener("click",()=>{const c=l.getAttribute("data-book");ys(c)})}),!e)return;const v=e.meta;t.querySelector("#st_pw_detail_group")?.addEventListener("change",async l=>{const c=l.target,d=c.value;if(c.value="",!!d){if(d==="__new__"){xt({mode:"create_group",preselectedIds:[e.avatarId]});return}else if(d==="__clear_all__")Dt(v,[]);else{const u=d.replace(/^add:/,"").trim();if(!u)return;r.groups.includes(u)||r.groups.push(u),zt(v,u)}N(),q(),s()}}),t.querySelectorAll(".st-pw-group-chip-remove").forEach(l=>{l.addEventListener("click",c=>{c.stopPropagation();const d=l.getAttribute("data-group");d&&(ae(v,d),N(),q(),s())})}),t.querySelectorAll(".st-pw-group-chip-jump").forEach(l=>{l.addEventListener("click",()=>{const c=l.getAttribute("data-group");c&&(n.activeFilter=`group:${c}`,n.collapsedSections.delete(`group:${c}`),yt(),s())})}),t.querySelector("#st_pw_detail_tags")?.addEventListener("change",l=>{v.tags=l.target.value.split(/[,，]/).map(c=>c.trim()).filter(Boolean),q(),s()}),t.querySelector("#st_pw_bind_current_char_btn")?.addEventListener("click",async l=>{const c=l.currentTarget.getAttribute("data-char");c&&await It(e.avatarId,c)}),t.querySelector("#st_pw_bind_char_select")?.addEventListener("change",async l=>{const c=l.target;let d=c.value;d&&(d==="__custom__"&&(d=await te("手动输入角色卡名称","",{placeholder:"输入要绑定的角色卡名称…"})||""),d.trim()?await It(e.avatarId,d.trim()):c.value="")}),t.querySelectorAll(".st-pw-chip-remove").forEach(l=>{l.addEventListener("click",()=>{const c=l.getAttribute("data-char");c&&Vt(e.avatarId,c)})}),t.querySelectorAll(".st-pw-char-chip-jump").forEach(l=>{l.addEventListener("click",()=>{const c=l.getAttribute("data-char");c&&(n.activeFilter=`char:${c}`,s())})}),t.querySelector("#st_pw_primary_book_select")?.addEventListener("change",l=>{const c=l.target.value;$e(e.avatarId,{lorebook:c})}),t.querySelector("#st_pw_add_extra_book_btn")?.addEventListener("click",()=>{const l=t.querySelector("#st_pw_add_extra_book_select")?.value?.trim();l&&(v.extraWorldbooks.some(c=>c.name===l)||(v.extraWorldbooks.push({name:l,enabled:!0}),q(),s()))}),t.querySelectorAll(".st-pw-toggle-extra-book").forEach(l=>{l.addEventListener("change",c=>{const d=Number(c.target.getAttribute("data-idx"));v.extraWorldbooks[d]&&(v.extraWorldbooks[d].enabled=c.target.checked,q(),s())})}),t.querySelectorAll(".st-pw-remove-extra-book").forEach(l=>{l.addEventListener("click",()=>{const c=Number(l.getAttribute("data-idx"));v.extraWorldbooks.splice(c,1),q(),s()})}),t.querySelector("#st_pw_add_trait_btn")?.addEventListener("click",()=>{v.traits.push({id:`trait_${Date.now()}`,title:`设定 #${v.traits.length+1}`,content:"",enabled:!0,triggerMode:"always",keywords:""}),n.expandedTraitIdx=v.traits.length-1,q(),s()}),t.querySelectorAll(".st-pw-trait-enable").forEach(l=>{l.addEventListener("change",c=>{const d=Number(c.target.getAttribute("data-idx"));v.traits[d]&&(v.traits[d].enabled=c.target.checked,q(),s())})}),t.querySelectorAll(".st-pw-trait-toggle-mode").forEach(l=>{l.addEventListener("click",()=>{const c=Number(l.getAttribute("data-idx"));v.traits[c]&&(v.traits[c].triggerMode=v.traits[c].triggerMode==="keyword"?"always":"keyword",n.expandedTraitIdx=c,q(),s())})}),t.querySelectorAll(".st-pw-trait-expand").forEach(l=>{l.addEventListener("click",()=>{const c=Number(l.getAttribute("data-idx"));n.expandedTraitIdx=n.expandedTraitIdx===c?null:c,s()})}),t.querySelectorAll(".st-pw-trait-title").forEach(l=>{l.addEventListener("change",c=>{const d=Number(c.target.getAttribute("data-idx"));v.traits[d]&&(v.traits[d].title=c.target.value.trim(),q(),s())})}),t.querySelectorAll(".st-pw-trait-keywords").forEach(l=>{l.addEventListener("change",c=>{const d=Number(c.target.getAttribute("data-idx"));v.traits[d]&&(v.traits[d].keywords=c.target.value,q())})}),t.querySelectorAll(".st-pw-trait-content").forEach(l=>{l.addEventListener("change",c=>{const d=Number(c.target.getAttribute("data-idx"));v.traits[d]&&(v.traits[d].content=c.target.value,q())})}),t.querySelectorAll(".st-pw-trait-delete").forEach(l=>{l.addEventListener("click",()=>{const c=Number(l.getAttribute("data-idx"));v.traits.splice(c,1),n.expandedTraitIdx===c&&(n.expandedTraitIdx=null),q(),s()})}),t.querySelector("#st_pw_save_base_desc_btn")?.addEventListener("click",()=>{const l=t.querySelector("#st_pw_base_description")?.value??"",c=t.querySelector("#st_pw_private_note")?.value??"";v.note=c,$e(e.avatarId,{description:l}),globalThis.toastr?.success?.("已保存")}),t.querySelector("#st_pw_private_note")?.addEventListener("change",l=>{v.note=l.target.value,q()}),t.querySelector(".st-pw-save-preset-btn")?.addEventListener("click",async()=>{const l=`状态 #${(v.presets?.length||0)+1}`,c=await te("保存状态快照预设",l,{subtitle:"例如：日常态 / 战斗态 / IF线"});if(!c||!c.trim())return;const d=await ya(e,c.trim());d&&(v.presets.push(d),v.activePresetId=d.id,q(),s(),globalThis.toastr?.success?.(`已保存状态快照「${d.name}」`))}),t.querySelector(".st-pw-clone-variant-btn")?.addEventListener("click",async()=>{await Be(e)}),t.querySelectorAll(".st-pw-apply-preset-btn").forEach(l=>{l.addEventListener("click",async c=>{c.stopPropagation();const d=l.getAttribute("data-preset-id");d&&await _e(e,d)})}),t.querySelectorAll(".st-pw-overwrite-preset-btn").forEach(l=>{l.addEventListener("click",async c=>{c.stopPropagation();const d=l.getAttribute("data-preset-id"),u=v.presets.findIndex(y=>y.id===d);if(u===-1)return;const w=v.presets[u],f=await ya(e,w.name,w.id);f&&(v.presets[u]=f,v.activePresetId=f.id,q(),s(),globalThis.toastr?.success?.(`已用当前状态更新快照「${f.name}」`))})}),t.querySelectorAll(".st-pw-preset-to-variant-btn").forEach(l=>{l.addEventListener("click",async c=>{c.stopPropagation();const d=l.getAttribute("data-preset-id"),u=v.presets.find(w=>w.id===d);u&&await Be(e,{fromPreset:u})})}),t.querySelectorAll(".st-pw-delete-preset-btn").forEach(l=>{l.addEventListener("click",async c=>{c.stopPropagation();const d=l.getAttribute("data-preset-id"),u=v.presets.find(w=>w.id===d);u&&await St("删除状态快照",`确定删除状态快照「${u.name}」吗？`)&&(v.presets=v.presets.filter(w=>w.id!==d),v.activePresetId===d&&(v.activePresetId=""),q(),s())})}),t.querySelectorAll(".st-pw-scan-history-btn").forEach(l=>{l.addEventListener("click",async c=>{c.stopPropagation(),await ha()})}),t.querySelectorAll(".st-pw-toggle-stats-detail-btn").forEach(l=>{l.addEventListener("click",c=>{c.stopPropagation(),n.showStatsDetail=!n.showStatsDetail,s()})}),t.querySelectorAll(".st-pw-reset-user-stats-btn").forEach(l=>{l.addEventListener("click",async c=>{c.stopPropagation(),await St("清空使用统计记录",`确定清空「${e.name}」的使用统计记录吗？`)&&(v.usageStats={chats:{},extraLiveMs:0},q(),s())})})}async function As(){const t=tt().find(o=>o.isActive);let e=[];try{e=G().chat||[]}catch{}const{blocks:a,summary:r}=await ka(e);let s=document.querySelector("#st_pw_preview_modal");s||(s=document.createElement("div"),s.id="st_pw_preview_modal",s.className="st-pw-modal-backdrop",document.body.appendChild(s)),Ft(s),s.classList.remove("st-pw-hidden"),s.innerHTML=`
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
  `,s.querySelector(".st-pw-close-preview-btn")?.addEventListener("click",()=>{s.classList.add("st-pw-hidden")})}function qa(t,e,a,r,s,o){const i=V().sortBy||"default";if(n.activeFilter==="fav"){const d=lt(t.filter(u=>u.meta.favorite&&mt(u,o)),i);return d.length?`<div class="st-pw-flat-list-body">${d.map(u=>At(u,e)).join("")}</div>`:'<div class="st-pw-empty-state">暂无收藏的 User</div>'}if(n.activeFilter==="global"){const d=lt(t.filter(u=>!u.isLukerCharacterOnly&&mt(u,o)),i);return d.length?`<div class="st-pw-flat-list-body">${d.map(u=>At(u,e)).join("")}</div>`:'<div class="st-pw-empty-state">无匹配的全局人设</div>'}if(n.activeFilter==="dedicated"){const d=lt(t.filter(u=>u.isLukerCharacterOnly&&mt(u,o)),i);return d.length?`<div class="st-pw-flat-list-body">${d.map(u=>At(u,e)).join("")}</div>`:'<div class="st-pw-empty-state">无匹配的卡内专属人设</div>'}if(n.activeFilter==="chatted"){const d=lt(t.filter(u=>{const w=Ut(u.avatarId);return(w.chatCount>0||w.durationMs>0)&&mt(u,o)}),i);return d.length?`<div class="st-pw-flat-list-body">${d.map(u=>At(u,e)).join("")}</div>`:'<div class="st-pw-empty-state">暂无有聊天记录的 User，可在左侧列表工具点「扫描统计」回溯</div>'}const p=[],m=new Map;for(const d of a)if(!d.isCurrentChar&&d.members.length===1){const u=d.members[0].avatarId;m.set(u,(m.get(u)||0)+1)}const h=new Map,b=(d,{isNested:u=!1}={})=>{const w=n.batchAssignTarget?.type==="character"&&n.batchAssignTarget?.name.toLowerCase()===d.name.toLowerCase(),f=lt(d.members.filter(_=>mt(_,o)),i);if(o&&f.length===0)return"";const y=!o&&n.collapsedSections.has(d.id);return`
      <div class="st-pw-folder-section ${u?"st-pw-subfolder-section":""}" data-section-id="${$(d.id)}">
        <div class="st-pw-folder-header">
          <div class="st-pw-folder-title-wrap st-pw-folder-toggle" data-section-id="${$(d.id)}">
            <i class="fa-solid fa-chevron-${y?"right":"down"} st-pw-folder-arrow"></i>
            ${d.avatarUrl?`<img class="st-pw-folder-char-avatar" src="${$(d.avatarUrl)}" loading="lazy" decoding="async" alt="" onerror="this.style.display='none'" />`:'<i class="fa-solid fa-user-tag st-pw-folder-icon"></i>'}
            <span class="st-pw-folder-name" title="${$(d.name)}">${C(d.name)}</span>
            <span class="st-pw-folder-count">${d.members.length}</span>
            ${d.isCurrentChar?'<span class="st-pw-tiny-tag">当前角色</span>':""}
          </div>
          <div class="st-pw-folder-actions">
            ${n.multiSelectMode&&!y&&f.length>0?'<button type="button" class="st-pw-link-btn st-pw-multi-select-section" title="全选或取消本组所有可见人设">全选本组</button>':""}
            <button type="button" class="st-pw-icon-btn st-pw-open-batch-char" data-char-name="${$(d.name)}" title="勾选/管理绑定到此角色下的多个 User">
              <i class="fa-solid fa-user-plus"></i>
            </button>
          </div>
        </div>
        ${w?La("character",d.name,t):""}
        ${y?"":`<div class="st-pw-folder-body">${f.length?f.map(_=>At(_,e)).join(""):'<div class="st-pw-muted-hint">无匹配项</div>'}</div>`}
      </div>
    `},g=[],v=new Set;let l=0;for(const d of a){if(n.activeFilter!=="all"&&n.activeFilter!==d.id)continue;if(n.activeFilter===d.id||d.isCurrentChar){const w=b(d,{isNested:!1});w&&p.push(w);continue}if(!(n.batchAssignTarget?.type==="character"&&n.batchAssignTarget?.name.toLowerCase()===d.name.toLowerCase())&&d.members.length===1&&(m.get(d.members[0].avatarId)||0)>=3){const w=d.members[0];h.set(w.avatarId,w);continue}const u=b(d,{isNested:!0});if(u){g.push(u),l++;for(const w of d.members)v.add(w.avatarId)}}if(n.activeFilter==="all"&&h.size>0){const d=lt([...h.values()].filter(u=>rt(u.meta).length===0&&mt(u,o)),i);if(d.length>0){const u=!o&&n.collapsedSections.has("multi_char_general");for(const w of d)v.add(w.avatarId);l++,g.push(`
        <div class="st-pw-folder-section st-pw-subfolder-section" data-section-id="multi_char_general">
          <div class="st-pw-folder-header">
            <div class="st-pw-folder-title-wrap st-pw-folder-toggle" data-section-id="multi_char_general">
              <i class="fa-solid fa-chevron-${u?"right":"down"} st-pw-folder-arrow"></i>
              <i class="fa-solid fa-users-gear st-pw-folder-icon"></i>
              <span class="st-pw-folder-name">多角色通用绑定</span>
              <span class="st-pw-folder-count">${d.length}</span>
            </div>
            ${n.multiSelectMode&&!u&&d.length>0?'<div class="st-pw-folder-actions"><button type="button" class="st-pw-link-btn st-pw-multi-select-section">全选本组</button></div>':""}
          </div>
          ${u?"":`<div class="st-pw-folder-body">${d.map(w=>At(w,e)).join("")}</div>`}
        </div>
      `)}}if(n.activeFilter==="all"&&g.length>0){const d=!o&&n.collapsedSections.has("other_chars_archive");p.push(`
      <div class="st-pw-folder-section st-pw-parent-folder-section st-pw-char-archive-section" data-section-id="other_chars_archive">
        <div class="st-pw-folder-header">
          <div class="st-pw-folder-title-wrap st-pw-folder-toggle" data-section-id="other_chars_archive">
            <i class="fa-solid fa-chevron-${d?"right":"down"} st-pw-folder-arrow"></i>
            <i class="fa-solid fa-masks-theater st-pw-folder-icon"></i>
            <span class="st-pw-folder-name">其他角色绑定</span>
            <span class="st-pw-folder-count">${v.size}</span>
            <span class="st-pw-tiny-tag">${l}组</span>
          </div>
        </div>
        ${d?"":`<div class="st-pw-subfolders-wrap">${g.join("")}</div>`}
      </div>
    `)}const c=(d,{displayTitle:u=d.name,isSubfolder:w=!1,idx:f=0,total:y=1,allowReorder:_=!1}={})=>{const A=lt(d.members.filter(E=>mt(E,o)),i);if(o&&A.length===0)return"";const I=!o&&n.collapsedSections.has(d.id),L=n.batchAssignTarget?.type==="group"&&n.batchAssignTarget?.name===d.name;return`
      <div class="st-pw-folder-section ${w?"st-pw-subfolder-section":""}" data-section-id="${$(d.id)}">
        <div class="st-pw-folder-header">
          <div class="st-pw-folder-title-wrap st-pw-folder-toggle" data-section-id="${$(d.id)}">
            <i class="fa-solid fa-chevron-${I?"right":"down"} st-pw-folder-arrow"></i>
            <i class="fa-${d.isSameNameGroup?"solid fa-user-group":w?"solid fa-folder-tree":"regular fa-folder"} st-pw-folder-icon"></i>
            <span class="st-pw-folder-name" title="${$(u)}">${C(u)}</span>
            <span class="st-pw-folder-count">${d.members.length}</span>
            ${d.isSameNameGroup?'<span class="st-pw-tiny-tag st-pw-samename-tag" title="同名 User 自动聚合分组">同名</span>':""}
          </div>
          <div class="st-pw-folder-actions">
            ${n.multiSelectMode&&!I&&A.length>0?'<button type="button" class="st-pw-link-btn st-pw-multi-select-section" title="全选或取消本组所有可见人设">全选本组</button>':""}
            ${_&&f>1?`<button type="button" class="st-pw-icon-btn st-pw-move-group-btn" data-group-name="${$(d.name)}" data-move-dir="top" title="置顶此分组"><i class="fa-solid fa-angles-up"></i></button>`:""}
            ${_&&f>0?`<button type="button" class="st-pw-icon-btn st-pw-move-group-btn" data-group-name="${$(d.name)}" data-move-dir="up" title="上移分组"><i class="fa-solid fa-arrow-up"></i></button>`:""}
            ${_&&f<y-1?`<button type="button" class="st-pw-icon-btn st-pw-move-group-btn" data-group-name="${$(d.name)}" data-move-dir="down" title="下移分组"><i class="fa-solid fa-arrow-down"></i></button>`:""}
            <button type="button" class="st-pw-icon-btn st-pw-open-batch-group" data-group-name="${$(d.name)}" title="编辑分组（可设上级大类、改名、批量增减组员）">
              <i class="fa-solid fa-user-plus"></i>
            </button>
            <button type="button" class="st-pw-icon-btn st-pw-rename-group-btn" data-group-name="${$(d.name)}" title="编辑分组名称与所属上级大类">
              <i class="fa-solid fa-pen"></i>
            </button>
            <button type="button" class="st-pw-icon-btn st-pw-delete-group-btn" data-group-name="${$(d.name)}" title="删除分组">
              <i class="fa-solid fa-trash-can"></i>
            </button>
          </div>
        </div>
        ${L?La("group",d.name,t):""}
        ${I?"":`<div class="st-pw-folder-body">${A.length?A.map(E=>At(E,e,{currentGroupName:d.name})).join(""):'<div class="st-pw-muted-hint">组内暂无 User，点右上角小人图标可批量勾选加入</div>'}</div>`}
      </div>
    `};if(n.activeFilter.startsWith("group:")){const d=r.find(u=>u.id===n.activeFilter);if(d){const u=c(d,{displayTitle:d.name,isSubfolder:!1,allowReorder:!1});u&&p.push(u)}}else if(n.activeFilter==="all"||n.activeFilter.startsWith("gparent:")){const d=we(r),u=n.activeFilter==="all"&&d.length>1;for(let w=0;w<d.length;w++){const f=d[w];if(n.activeFilter.startsWith("gparent:")&&n.activeFilter!==f.sectionId)continue;if(f.kind==="leaf"){const L=c(f.group,{displayTitle:f.group.name,isSubfolder:!1,idx:w,total:d.length,allowReorder:u});L&&p.push(L);continue}const y=f.directGroup?lt(f.directGroup.members.filter(L=>mt(L,o)),i):[],_=[],A=f.children.length>1;for(let L=0;L<f.children.length;L++){const E=f.children[L],P=c(E.group,{displayTitle:E.childName,isSubfolder:!0,idx:L,total:f.children.length,allowReorder:A});P&&_.push(P)}if(o&&y.length===0&&_.length===0)continue;const I=!o&&n.activeFilter!==f.sectionId&&n.collapsedSections.has(f.sectionId);p.push(`
        <div class="st-pw-folder-section st-pw-parent-folder-section" data-section-id="${$(f.sectionId)}">
          <div class="st-pw-folder-header st-pw-parent-folder-header">
            <div class="st-pw-folder-title-wrap st-pw-folder-toggle" data-section-id="${$(f.sectionId)}">
              <i class="fa-solid fa-chevron-${I?"right":"down"} st-pw-folder-arrow"></i>
              <i class="fa-solid fa-folder${I?"":"-open"} st-pw-folder-icon"></i>
              <span class="st-pw-folder-name">${C(f.parentName)}</span>
              <span class="st-pw-folder-count">${f.uniqueCount}</span>
              <span class="st-pw-tiny-tag">${f.children.length}子组</span>
            </div>
            <div class="st-pw-folder-actions">
              ${u&&w>1?`<button type="button" class="st-pw-icon-btn st-pw-move-parent-group-btn" data-parent-name="${$(f.parentName)}" data-move-dir="top" title="置顶此大类"><i class="fa-solid fa-angles-up"></i></button>`:""}
              ${u&&w>0?`<button type="button" class="st-pw-icon-btn st-pw-move-parent-group-btn" data-parent-name="${$(f.parentName)}" data-move-dir="up" title="上移大类"><i class="fa-solid fa-arrow-up"></i></button>`:""}
              ${u&&w<d.length-1?`<button type="button" class="st-pw-icon-btn st-pw-move-parent-group-btn" data-parent-name="${$(f.parentName)}" data-move-dir="down" title="下移大类"><i class="fa-solid fa-arrow-down"></i></button>`:""}
              <button type="button" class="st-pw-icon-btn st-pw-add-subgroup-btn" data-parent-name="${$(f.parentName)}" title="在「${$(f.parentName)}」下新建子分组">
                <i class="fa-solid fa-folder-plus"></i>
              </button>
              <button type="button" class="st-pw-icon-btn st-pw-rename-parent-group-btn" data-parent-name="${$(f.parentName)}" title="编辑大类「${$(f.parentName)}」（改名 / 批量勾选已有分组并入或移出）">
                <i class="fa-solid fa-pen"></i>
              </button>
              <button type="button" class="st-pw-icon-btn st-pw-delete-parent-group-btn" data-parent-name="${$(f.parentName)}" title="删除大类「${$(f.parentName)}」及其子分组">
                <i class="fa-solid fa-trash-can"></i>
              </button>
            </div>
          </div>
          ${I?"":`
                ${y.length>0?`<div class="st-pw-folder-body">${y.map(L=>At(L,e,{currentGroupName:f.parentName})).join("")}</div>`:""}
                <div class="st-pw-subfolders-wrap">${_.join("")}</div>
              `}
        </div>
      `)}}if(n.activeFilter==="all"||n.activeFilter==="ungrouped"){const d=lt(s.filter(u=>mt(u,o)),i);if(a.length===0&&r.length===0)return d.length?`<div class="st-pw-flat-list-body">${d.map(u=>At(u,e)).join("")}</div>`:'<div class="st-pw-empty-state">无匹配人设</div>';if(d.length>0||n.activeFilter==="ungrouped"){const u=n.collapsedSections.has("ungrouped");p.push(`
        <div class="st-pw-folder-section" data-section-id="ungrouped">
          <div class="st-pw-folder-header">
            <div class="st-pw-folder-title-wrap st-pw-folder-toggle" data-section-id="ungrouped">
              <i class="fa-solid fa-chevron-${u?"right":"down"} st-pw-folder-arrow"></i>
              <span class="st-pw-folder-name st-pw-muted">未分组</span>
              <span class="st-pw-folder-count">${d.length}</span>
            </div>
            ${n.multiSelectMode&&!u&&d.length>0?'<div class="st-pw-folder-actions"><button type="button" class="st-pw-link-btn st-pw-multi-select-section" title="一键全选未分组人设">全选本组</button></div>':""}
          </div>
          ${u?"":`<div class="st-pw-folder-body">${d.map(w=>At(w,e)).join("")}</div>`}
        </div>
      `)}}return p.length?p.join(""):'<div class="st-pw-empty-state">无匹配人设</div>'}function Ct({forceRight:t=!1}={}){const e=V(),a=document.querySelector("#PersonaManagement .persona_management_left_column"),r=document.querySelector("#st_pw_inline_left_panel"),s=document.querySelector("#st_pw_native_persona_helper");if(!e.enhanceNativePersonaPanel){ge(a),r?.remove(),s?.remove();return}const o=tt(),i=o.find(T=>T.isActive)||null,p=je(),m=re(),h=Lt()?.name||"",{characterGroups:b,customGroups:g,ungroupedMembers:v,sameNameBuckets:l}=le(o);if(n.activeFilter.startsWith("char:")&&!b.some(T=>T.id===n.activeFilter)&&(n.activeFilter="all"),n.activeFilter.startsWith("group:")&&!g.some(T=>T.id===n.activeFilter)&&(n.activeFilter="all"),n.activeFilter.startsWith("gparent:")){const T=n.activeFilter.slice(8);g.some(R=>at(R.name).parent===T)||(n.activeFilter="all")}const c=i||o.find(T=>T.avatarId===n.selectedAvatarId)||o[0]||null;c&&!n.selectedAvatarId&&(n.selectedAvatarId=c.avatarId);const d=document.querySelector("#PersonaManagement"),u=document.querySelector("#PersonaManagement .persona_management_right_column");if(a){let T=r;if(T||(T=document.createElement("div"),T.id="st_pw_inline_left_panel",T.className="st-pw-inline-left-panel",a.insertBefore(T,a.firstChild)),Rt(T),!(!t&&document.activeElement&&T.contains(document.activeElement)&&document.activeElement.tagName==="SELECT"))if(n.useRawNativeLeftList){ge(a);const R=`
          <div class="st-pw-raw-mode-bar">
            <span class="st-pw-muted">当前为原生平铺列表</span>
            <button type="button" class="menu_button st-pw-mini-btn st-pw-toggle-raw-list-btn">
              <i class="fa-solid fa-folder-tree"></i> 切回分组接管视图
            </button>
          </div>
        `;(T.childElementCount===0||n.lastLeftRenderedHtml!==R)&&(n.lastLeftRenderedHtml=R,T.innerHTML=R,T.querySelector(".st-pw-toggle-raw-list-btn")?.addEventListener("click",()=>{n.useRawNativeLeftList=!1,Ct({forceRight:!0})}))}else{Re(a);const R=n.searchQuery.trim().toLowerCase(),J=document.activeElement&&document.activeElement.id==="st_pw_inline_search_input",B=J?document.activeElement.selectionStart:null,$t=`
          ${Ea({mode:"inline",searchId:"st_pw_inline_search_input",charSelectId:"st_pw_inline_char_group_select",hostChars:m,currentCharName:h,settings:e,sameNameBuckets:l})}

          ${Ca(o,b,g,v)}
          ${Aa(e,m,h,p)}

          <div class="st-pw-persona-list st-pw-inline-persona-list is-view-${$(e.viewMode||"standard")}">
            ${qa(o,c?.avatarId,b,g,v,R)}
          </div>
        `;if(T.childElementCount===0||$t!==n.lastLeftRenderedHtml){const wt=T.querySelector(".st-pw-inline-persona-list"),Z=wt?wt.scrollTop:n.savedInlineListScrollTop,k=d?d.scrollTop:0,D=a?a.scrollTop:0,z=T.offsetHeight;if(z>0&&(T.style.minHeight=`${z}px`),n.lastLeftRenderedHtml=$t,T.innerHTML=$t,J){const it=T.querySelector("#st_pw_inline_search_input");it&&(it.focus({preventScroll:!0}),typeof B=="number"&&it.setSelectionRange(B,B))}const W=T.querySelector("#st_pw_inline_search_input");let et=!1;W?.addEventListener("compositionstart",()=>{et=!0}),W?.addEventListener("compositionend",it=>{et=!1,n.searchQuery=it.target.value,n.savedInlineListScrollTop=0,Ct()}),W?.addEventListener("input",it=>{n.searchQuery=it.target.value,!(et||it.isComposing)&&(n.savedInlineListScrollTop=0,Ct())}),T.querySelector(".st-pw-inline-create-btn")?.addEventListener("click",()=>{document.querySelector("#create_dummy_persona")?.click()}),T.querySelector(".st-pw-inline-upload-btn")?.addEventListener("click",async()=>{await Fe({targetAvatarId:""})}),T.querySelector(".st-pw-toggle-raw-list-btn")?.addEventListener("click",async()=>{n.useRawNativeLeftList=!0,Ct({forceRight:!0});try{await n.hostPersonasModule?.getUserAvatars?.(!0,dt())}catch{}}),Ve(T,c,o),T.querySelectorAll(".st-pw-persona-item").forEach(it=>{it.addEventListener("click",async gt=>{if(n.multiSelectMode||gt.target.closest(".st-pw-fav-btn")||gt.target.closest(".st-pw-use-persona-btn"))return;const pt=it.getAttribute("data-avatar-id");pt&&(n.selectedAvatarId=pt,n.expandedTraitIdx=null,await de(pt),j())})});const ct=T.querySelector(".st-pw-inline-persona-list");ct&&(ct.scrollTop=Z,ct.addEventListener("scroll",()=>{n.savedInlineListScrollTop=ct.scrollTop},{passive:!0})),a&&(a.scrollTop=D),d&&(d.scrollTop=k),requestAnimationFrame(()=>{T.style.minHeight="",ct&&Math.abs(ct.scrollTop-Z)>2&&(ct.scrollTop=Z),d&&Math.abs(d.scrollTop-k)>2&&(d.scrollTop=k)})}}}const w=document.querySelector("#persona_controls")||document.querySelector("#persona_description_lorebook")||document.querySelector("#persona_description");if(!w||!c)return;let f=s;if(f||(f=document.createElement("div"),f.id="st_pw_native_persona_helper",f.className="st-pw-inline-right-workbench"),f.className="st-pw-inline-right-workbench",w.id==="persona_description"?f.nextElementSibling!==w&&w.insertAdjacentElement("beforebegin",f):f.previousElementSibling!==w&&w.insertAdjacentElement("afterend",f),!t&&document.activeElement&&f.contains(document.activeElement)&&(document.activeElement.tagName==="INPUT"||document.activeElement.tagName==="TEXTAREA"||document.activeElement.tagName==="SELECT")&&document.activeElement.type!=="checkbox")return;const y=c.meta,_=c.lorebook||"",A=h&&y.boundCharacters.some(T=>T.toLowerCase()===h.toLowerCase()),I=m.filter(T=>!y.boundCharacters.some(R=>R.toLowerCase()===T.name.toLowerCase())),L=kt("right:binding"),E=kt("right:worldbooks"),P=kt("right:traits"),M=y.extraWorldbooks.filter(T=>T.enabled).length,O=y.traits.filter(T=>T.enabled).length,Q=rt(y),F=`${Q.length===0?"未分组":Q.length===1?`组:${Q[0]}`:`${Q.length}组:${Q[0]}+`} · 绑${y.boundCharacters.length}卡`,U=`
    <!-- 0. 使用足迹统计（聊过几个角色卡 · 几个聊天档 · 聊了多久） -->
    ${xa(c)}

    <!-- 1. 分组、标签与角色分组绑定 -->
    <div class="st-pw-block ${L?"is-block-collapsed":""}">
      <div class="st-pw-block-header">
        ${Pt("right:binding","分组与绑定角色卡",F)}
        <div class="st-pw-inline-header-btns">
          ${!L&&h&&!A?`<button type="button" id="st_pw_bind_current_char_btn" class="menu_button st-pw-mini-btn" data-char="${$(h)}">+ 绑到当前角色「${C(h)}」</button>`:""}
          <button type="button" class="menu_button st-pw-mini-btn st-pw-preview-active-prompt-btn">生效预览</button>
          <button type="button" class="menu_button st-pw-mini-btn st-pw-native-wardrobe-btn" title="打开独立双栏大窗口">独立窗口</button>
        </div>
      </div>

      ${L?"":`
            <div class="st-pw-detail-meta-inputs">
              <input type="text" id="st_pw_detail_tags" class="text_pole" placeholder="标签 (逗号分隔)" value="${$(y.tags.join(", "))}" />
            </div>

            ${Ia(c,e)}

            ${Ta(c,I,h)}
          `}
    </div>

    <!-- 1.5 变体克隆 & 状态快照预设 -->
    ${Pa(c)}

    <!-- 2. 世界书绑定（主世界书 + 附加世界书） -->
    <div class="st-pw-block ${E?"is-block-collapsed":""}">
      <div class="st-pw-block-header">
        ${Pt("right:worldbooks","世界书绑定",`${_?`主:${_}`:"未绑主书"}${M?` · +${M}书`:""}`)}
      </div>
      ${E?"":`
            <div class="st-pw-wb-bind-row">
              <span class="st-pw-field-label">主世界书</span>
              <select id="st_pw_primary_book_select" class="text_pole st-pw-flex-select">
                <option value="">— 未绑定 —</option>
                ${p.map(T=>`<option value="${$(T)}" ${_===T?"selected":""}>${C(T)}</option>`).join("")}
              </select>
              <button type="button" class="menu_button st-pw-mini-btn st-pw-act-popup-book" data-book="${$(_)}" ${_?"":"disabled"}>
                查看条目
              </button>
              <button type="button" class="menu_button st-pw-mini-btn st-pw-act-jump-book" data-book="${$(_)}" ${_?"":"disabled"}>
                跳转编辑器
              </button>
            </div>

            <div class="st-pw-wb-bind-row">
              <span class="st-pw-field-label">附加书</span>
              <select id="st_pw_add_extra_book_select" class="text_pole st-pw-flex-select">
                <option value="">添加额外关联世界书…</option>
                ${p.filter(T=>T!==_&&!y.extraWorldbooks.some(R=>R.name===T)).map(T=>`<option value="${$(T)}">${C(T)}</option>`).join("")}
              </select>
              <button type="button" id="st_pw_add_extra_book_btn" class="menu_button st-pw-mini-btn">添加</button>
            </div>

            ${y.extraWorldbooks.length>0?`
                  <div class="st-pw-compact-rows">
                    ${y.extraWorldbooks.map((T,R)=>`
                          <div class="st-pw-compact-row ${T.enabled?"":"is-disabled"}" data-idx="${R}">
                            <input type="checkbox" class="st-pw-toggle-extra-book" data-idx="${R}" ${T.enabled?"checked":""} />
                            <span class="st-pw-row-main-text">${C(T.name)}</span>
                            <button type="button" class="menu_button st-pw-mini-btn st-pw-act-popup-book" data-book="${$(T.name)}">条目</button>
                            <button type="button" class="menu_button st-pw-mini-btn st-pw-act-jump-book" data-book="${$(T.name)}">跳转</button>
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
        ${Pt("right:traits",`随身设定 (${O}/${y.traits.length})`,`${O}/${y.traits.length} 启用${y.note?" · 有备注":""}`)}
        ${P?"":'<button type="button" id="st_pw_add_trait_btn" class="menu_button st-pw-mini-btn">+ 添加设定</button>'}
      </div>
      ${P?"":`
            ${y.traits.length===0?'<div class="st-pw-muted-hint">可添加随该 User 独立开关的补充设定片段（支持常驻或关键词触发）。</div>':`
                  <div class="st-pw-compact-rows">
                    ${y.traits.map((T,R)=>{const J=n.expandedTraitIdx===R,B=T.triggerMode==="keyword";return`
                          <div class="st-pw-trait-row ${T.enabled?"":"is-disabled"}" data-idx="${R}">
                            <div class="st-pw-compact-row">
                              <input type="checkbox" class="st-pw-trait-enable" data-idx="${R}" ${T.enabled?"checked":""} />
                              <button type="button" class="st-pw-mode-tag ${B?"is-keyword":"is-constant"} st-pw-trait-toggle-mode" data-idx="${R}" title="点击切换常驻 / 关键词">
                                <span class="st-pw-dot"></span>${B?"关键词":"常驻"}
                              </button>
                              <span class="st-pw-row-main-text st-pw-trait-expand" data-idx="${R}">
                                ${C(T.title||`设定 #${R+1}`)}
                                ${B&&T.keywords?`<small class="st-pw-muted"> (${C(T.keywords)})</small>`:""}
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
                                      <input type="text" class="text_pole st-pw-trait-title" data-idx="${R}" placeholder="标题" value="${$(T.title)}" />
                                      <input type="text" class="text_pole st-pw-trait-keywords" data-idx="${R}" placeholder="触发关键词（逗号分隔，仅关键词模式生效）" value="${$(T.keywords||"")}" />
                                    </div>
                                    <textarea class="text_pole st-pw-trait-content" data-idx="${R}" rows="4" placeholder="设定内容…">${C(T.content||"")}</textarea>
                                  </div>
                                `:""}
                          </div>
                        `}).join("")}
                  </div>
                `}
            <div class="st-pw-inline-note-row">
              <input type="text" id="st_pw_private_note" class="text_pole" placeholder="私密备注（仅自己可见，不发给 AI）…" value="${$(y.note)}" />
            </div>
          `}
    </div>
  `;if(f.childElementCount>0&&U===n.lastRightRenderedHtml)return;const K=d?d.scrollTop:0,nt=u?u.scrollTop:0,st=f.offsetHeight;st>0&&(f.style.minHeight=`${st}px`),n.lastRightRenderedHtml=U,f.innerHTML=U,Rt(f),f.querySelector(".st-pw-native-wardrobe-btn")?.addEventListener("click",()=>{ke(c.avatarId)}),Ve(f,c,o),u&&(u.scrollTop=nt),d&&(d.scrollTop=K),requestAnimationFrame(()=>{f.style.minHeight="",d&&Math.abs(d.scrollTop-K)>2&&(d.scrollTop=K)})}function j(){fe();const t=tt().find(s=>s.isActive),e=document.querySelector("#st_pw_drawer_active_user"),a=document.querySelector("#st_pw_drawer_primary_book"),r=document.querySelector("#st_pw_drawer_extra_summary");if(e){const s=t?rt(t.meta):[];e.textContent=t?`${t.name}${s.length?` (${s.join(" / ")})`:""}`:"未检测到"}if(a&&(a.textContent=t?.lorebook||"未绑定"),r){const s=t?t.meta.extraWorldbooks.filter(i=>i.enabled).length:0,o=t?t.meta.traits.filter(i=>i.enabled).length:0;r.textContent=`${s} 附加书 · ${o} 随身设定`}Ct(),Ht()}function Cs(t,{isBoundToChar:e=!1,isHighlighted:a=!1,showUnlinkBtn:r=!1,selectedAvatarId:s=""}={}){const o=t.meta.extraWorldbooks.filter(v=>v.enabled).length,i=t.meta.traits.filter(v=>v.enabled).length,p=Array.isArray(t.meta.presets)?t.meta.presets:[],m=Ut(t.avatarId),h=m.charCount>0||m.chatCount>0||m.durationMs>0,b=jt(t.avatarId),g=s&&s===t.avatarId;return`
    <div class="st-pw-persona-item st-pw-picker-card ${g?"is-selected":""} ${t.isActive?"is-active-user":""}" data-avatar-id="${$(t.avatarId)}">
      <img class="st-pw-item-avatar b-loaded loaded" src="${$(t.avatarUrl)}" data-real-src="${$(t.avatarUrl)}" data-no-lazy="1" data-loaded="true" data-avatar-id="${$(t.avatarId)}" data-fallback-src="${$(b)}" decoding="async" alt="" />
      <div class="st-pw-item-main">
        <div class="st-pw-item-title-line">
          <span class="st-pw-item-name">${C(t.name)}</span>
          ${ca(t.meta)}
          ${a?'<span class="st-pw-tiny-tag st-pw-used-tag" title="本聊天档内曾使用过此 User">本档曾用</span>':""}
          ${t.isActive?'<span class="st-pw-tiny-tag">当前</span>':""}
        </div>
        <div class="st-pw-item-sub-line">
          ${t.lorebook?`<span class="st-pw-item-book">${C(t.lorebook)}</span>`:'<span class="st-pw-muted">未绑书</span>'}
          ${o?`<span>+${o}书</span>`:""}
          ${i?`<span>· ${i}设定</span>`:""}
          ${h?`<span class="st-pw-usage-badge">· ${m.charCount}角/${m.chatCount}档/${Pe(m.durationMs)}</span>`:""}
          ${t.meta.note?`<span class="st-pw-muted">· ${C(t.meta.note)}</span>`:""}
        </div>
        ${p.length>0?`
              <div class="st-pw-picker-preset-row">
                ${p.map(v=>`
                      <button type="button" class="st-pw-picker-preset-pill ${t.meta.activePresetId===v.id?"is-active-preset":""}" data-avatar-id="${$(t.avatarId)}" data-preset-id="${$(v.id)}" title="选用此 User 并立即切换至状态快照「${$(v.name)}」">
                        <i class="fa-solid fa-bolt"></i> ${C(v.name)}
                      </button>
                    `).join("")}
              </div>
            `:""}
      </div>
      <div class="st-pw-item-actions">
        <button type="button" class="st-pw-fav-btn ${t.meta.favorite?"is-fav":""}" data-avatar-id="${$(t.avatarId)}" title="收藏">
          <i class="fa-${t.meta.favorite?"solid":"regular"} fa-star"></i>
        </button>
        ${r&&e?`
              <button type="button" class="st-pw-icon-btn st-pw-picker-unlink-one" data-avatar-id="${$(t.avatarId)}" title="从当前角色移出此绑定">
                <i class="fa-solid fa-link-slash"></i>
              </button>
            `:""}
        <button type="button" class="menu_button st-pw-mini-btn ${g?"st-pw-primary-btn":""} st-pw-picker-choose-btn" data-avatar-id="${$(t.avatarId)}">
          ${g?"✓ 已选":"选用"}
        </button>
      </div>
    </div>
  `}function Qe(t,{title:e="选择本次聊天 User 人设",subtitle:a="",currentChar:r=null,connectedIds:s=[],highlightedIds:o=new Set,selectedAvatarId:i="",compactEmbed:p=!1,hasRemoveAllBtn:m=!1,onSelect:h=null,onKeepCurrent:b=null,onRemoveAll:g=null,onOpenWardrobe:v=null}={}){if(!t)return;const l=V(),c=String(r?.name||"").trim();let d="",u=!1,w=new Set(n.collapsedSections);const f=I=>{const L=new Set(s.filter(Boolean));if(c){const E=c.toLowerCase();for(const P of I)P.meta.boundCharacters.some(M=>M.toLowerCase()===E)&&L.add(P.avatarId)}return L},y=tt();let _=f(y).size>0?"char_bound":"all";function A(){const I=tt(),L=I.find(k=>k.isActive)||null,E=f(I),{customGroups:P}=le(I),M=l.sortBy||"default",O=l.viewMode||"standard",Q=d.trim().toLowerCase(),F=we(P);_==="char_bound"&&E.size===0&&(_="all"),_.startsWith("group:")&&!P.some(k=>k.id===_)&&(_=E.size>0?"char_bound":"all"),_.startsWith("gparent:")&&!F.some(k=>k.kind==="parent"&&k.sectionId===_)&&(_=E.size>0?"char_bound":"all");const U=I.filter(k=>k.meta.favorite).length,K=I.filter(k=>{const D=Ut(k.avatarId);return D.chatCount>0||D.durationMs>0}).length,nt=document.activeElement&&t.contains(document.activeElement)&&document.activeElement.classList.contains("st-pw-picker-search"),st=nt?document.activeElement.selectionStart:null,T=t.querySelector(".st-pw-picker-list"),R=T?T.scrollTop:0;let J="";const B=k=>Cs(k,{isBoundToChar:E.has(k.avatarId),isHighlighted:o.has(k.avatarId),showUnlinkBtn:!!c,selectedAvatarId:i});if(_==="char_bound"){const k=lt(I.filter(D=>E.has(D.avatarId)&&mt(D,Q)),M);J=k.length?`<div class="st-pw-flat-list-body">${k.map(B).join("")}</div>`:'<div class="st-pw-empty-state">无匹配的绑定人设，可切换上方「全部」或分组标签选用其他 User</div>'}else if(_==="fav"){const k=lt(I.filter(D=>D.meta.favorite&&mt(D,Q)),M);J=k.length?`<div class="st-pw-flat-list-body">${k.map(B).join("")}</div>`:'<div class="st-pw-empty-state">暂无收藏的 User</div>'}else if(_==="chatted"){const k=lt(I.filter(D=>{const z=Ut(D.avatarId);return(z.chatCount>0||z.durationMs>0)&&mt(D,Q)}),M);J=k.length?`<div class="st-pw-flat-list-body">${k.map(B).join("")}</div>`:'<div class="st-pw-empty-state">暂无有聊天记录的 User</div>'}else if(_.startsWith("gparent:")){const k=_.slice(8),D=lt(I.filter(z=>rt(z.meta).some(W=>at(W).parent===k)&&mt(z,Q)),M);J=D.length?`<div class="st-pw-flat-list-body">${D.map(B).join("")}</div>`:'<div class="st-pw-empty-state">该大类下无匹配 User</div>'}else if(_.startsWith("group:")){const k=P.find(z=>z.id===_),D=lt((k?k.members:[]).filter(z=>mt(z,Q)),M);J=D.length?`<div class="st-pw-flat-list-body">${D.map(B).join("")}</div>`:'<div class="st-pw-empty-state">该分组下无匹配 User</div>'}else if(!Q&&P.length>0){const k=[];if(E.size>0&&c){const W=`picker_char:${c}`,et=w.has(W),ct=lt(I.filter(it=>E.has(it.avatarId)),M);k.push(`
            <div class="st-pw-folder-section" data-section-id="${$(W)}">
              <div class="st-pw-folder-header">
                <div class="st-pw-folder-title-wrap st-pw-picker-folder-toggle" data-section-id="${$(W)}">
                  <i class="fa-solid fa-chevron-${et?"right":"down"} st-pw-folder-arrow"></i>
                  <i class="fa-solid fa-user-tag st-pw-folder-icon"></i>
                  <span class="st-pw-folder-name">${C(c)}（当前角色绑定）</span>
                  <span class="st-pw-folder-count">${ct.length}</span>
                </div>
              </div>
              ${et?"":`<div class="st-pw-folder-body">${ct.map(B).join("")}</div>`}
            </div>
          `)}for(const W of F)if(W.kind==="leaf"){const et=W.group,ct=w.has(et.id),it=lt(et.members,M);if(it.length===0)continue;k.push(`
              <div class="st-pw-folder-section" data-section-id="${$(et.id)}">
                <div class="st-pw-folder-header">
                  <div class="st-pw-folder-title-wrap st-pw-picker-folder-toggle" data-section-id="${$(et.id)}">
                    <i class="fa-solid fa-chevron-${ct?"right":"down"} st-pw-folder-arrow"></i>
                    <i class="fa-${et.isSameNameGroup?"solid fa-user-group":"regular fa-folder"} st-pw-folder-icon"></i>
                    <span class="st-pw-folder-name">${C(et.name)}</span>
                    <span class="st-pw-folder-count">${it.length}</span>
                    ${et.isSameNameGroup?'<span class="st-pw-tiny-tag st-pw-samename-tag">同名</span>':""}
                  </div>
                </div>
                ${ct?"":`<div class="st-pw-folder-body">${it.map(B).join("")}</div>`}
              </div>
            `)}else{if(W.uniqueCount===0)continue;const et=w.has(W.sectionId),ct=W.directGroup?lt(W.directGroup.members,M):[],it=W.children.map(gt=>{const pt=lt(gt.group.members,M);if(pt.length===0)return"";const Yt=w.has(gt.group.id);return`
                  <div class="st-pw-folder-section st-pw-subfolder-section" data-section-id="${$(gt.group.id)}">
                    <div class="st-pw-folder-header">
                      <div class="st-pw-folder-title-wrap st-pw-picker-folder-toggle" data-section-id="${$(gt.group.id)}">
                        <i class="fa-solid fa-chevron-${Yt?"right":"down"} st-pw-folder-arrow"></i>
                        <i class="fa-solid fa-folder-tree st-pw-folder-icon"></i>
                        <span class="st-pw-folder-name">${C(gt.childName)}</span>
                        <span class="st-pw-folder-count">${pt.length}</span>
                      </div>
                    </div>
                    ${Yt?"":`<div class="st-pw-folder-body">${pt.map(B).join("")}</div>`}
                  </div>
                `}).filter(Boolean).join("");k.push(`
              <div class="st-pw-folder-section st-pw-parent-folder-section" data-section-id="${$(W.sectionId)}">
                <div class="st-pw-folder-header st-pw-parent-folder-header">
                  <div class="st-pw-folder-title-wrap st-pw-picker-folder-toggle" data-section-id="${$(W.sectionId)}">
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
            `)}const D=new Set(P.flatMap(W=>W.members.map(et=>et.avatarId))),z=lt(I.filter(W=>!D.has(W.avatarId)&&!E.has(W.avatarId)),M);if(z.length>0){const W=w.has("picker_ungrouped");k.push(`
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
          `)}J=k.length?k.join(""):'<div class="st-pw-empty-state">暂无人设</div>'}else{const k=lt(I.filter(D=>mt(D,Q)),M);J=k.length?`<div class="st-pw-flat-list-body">${k.map(B).join("")}</div>`:'<div class="st-pw-empty-state">无匹配人设</div>'}if(t.innerHTML=`
      <div class="st-pw-picker-wrap ${p?"is-compact-embed":""}">
        ${p?"":`
              <div class="st-pw-picker-header">
                <div class="st-pw-picker-title-group">
                  ${r?.avatarUrl?`<img class="st-pw-picker-char-avatar" src="${$(r.avatarUrl)}" alt="" onerror="this.style.display='none'" />`:'<i class="fa-solid fa-masks-theater st-pw-picker-icon"></i>'}
                  <div class="st-pw-picker-titles">
                    <div class="st-pw-picker-main-title">${C(e)}</div>
                    <div class="st-pw-picker-sub-title">
                      ${a?`${C(a)} · `:""}当前使用：<strong>${C(L?.name||"无")}</strong>
                    </div>
                  </div>
                </div>
              </div>
            `}

        <div class="st-pw-picker-toolbar">
          <input type="text" class="text_pole st-pw-picker-search" placeholder="搜索 User、分组、标签、世界书…" value="${$(d)}" autocomplete="off" />
          <select class="text_pole st-pw-sort-select st-pw-picker-sort" title="排序方式">
            <option value="default" ${M==="default"?"selected":""}>排序：默认</option>
            <option value="recent" ${M==="recent"?"selected":""}>排序：最近使用</option>
            <option value="duration" ${M==="duration"?"selected":""}>排序：聊天时长</option>
            <option value="chats" ${M==="chats"?"selected":""}>排序：聊天档数</option>
            <option value="fav" ${M==="fav"?"selected":""}>排序：收藏优先</option>
            <option value="name" ${M==="name"?"selected":""}>排序：名称 A-Z</option>
          </select>
          <div class="st-pw-view-seg" role="group" aria-label="视图切换">
            <button type="button" class="st-pw-view-seg-btn ${O==="standard"?"active":""}" data-view-mode="standard" title="标准双行视图"><i class="fa-solid fa-bars"></i></button>
            <button type="button" class="st-pw-view-seg-btn ${O==="compact"?"active":""}" data-view-mode="compact" title="紧凑单行视图"><i class="fa-solid fa-grip-lines"></i></button>
            <button type="button" class="st-pw-view-seg-btn ${O==="grid"?"active":""}" data-view-mode="grid" title="头像宫格视图"><i class="fa-solid fa-border-all"></i></button>
          </div>
        </div>

        <div class="st-pw-group-tabs st-pw-picker-tabs">
          ${E.size>0?`
                <button type="button" class="st-pw-filter-pill ${_==="char_bound"?"active":""}" data-picker-tab="char_bound">
                  <i class="fa-solid fa-star"></i> 当前角色绑定 (${E.size})
                </button>
              `:""}
          <button type="button" class="st-pw-filter-pill ${_==="all"?"active":""}" data-picker-tab="all">
            全部 (${I.length})
          </button>
          ${K>0?`<button type="button" class="st-pw-filter-pill ${_==="chatted"?"active":""}" data-picker-tab="chatted">已聊过 (${K})</button>`:""}
          ${U>0?`<button type="button" class="st-pw-filter-pill ${_==="fav"?"active":""}" data-picker-tab="fav">收藏 (${U})</button>`:""}
          ${F.length<=3&&P.length<=4?F.map(k=>k.kind==="parent"?`
                        <button type="button" class="st-pw-filter-pill ${_===k.sectionId?"active":""}" data-picker-tab="${$(k.sectionId)}">
                          <i class="fa-solid fa-folder-open"></i> ${C(k.parentName)} (${k.uniqueCount})
                        </button>
                      `:`
                        <button type="button" class="st-pw-filter-pill ${_===k.group.id?"active":""}" data-picker-tab="${$(k.group.id)}">
                          ${C(k.group.name)} (${k.group.members.length})
                        </button>
                      `).join(""):`
                <select class="text_pole st-pw-char-filter-select st-pw-picker-group-select ${_.startsWith("group:")||_.startsWith("gparent:")?"is-active-select":""}">
                  <option value="all">按分组筛选 (${P.length})…</option>
                  ${F.map(k=>{if(k.kind==="leaf")return`<option value="${$(k.group.id)}" ${_===k.group.id?"selected":""}>📁 ${C(k.group.name)} (${k.group.members.length})</option>`;const D=`<option value="${$(k.sectionId)}" ${_===k.sectionId?"selected":""}>📁 ${C(k.parentName)} · 全部 (${k.uniqueCount})</option>`,z=k.children.map(W=>`<option value="${$(W.group.id)}" ${_===W.group.id?"selected":""}>　├ 📂 ${C(W.childName)} (${W.group.members.length})</option>`).join("");return D+z}).join("")}
                </select>
              `}
        </div>

        <div class="st-pw-persona-list st-pw-picker-list is-view-${$(O)}">
          ${J}
        </div>

        <div class="st-pw-picker-footer">
          <div class="st-pw-picker-footer-left">
            ${c?`
                  <label class="st-pw-picker-bind-chk" title="勾选后，若从「全部」或其他分组选用了尚未绑定此角色的 User，会自动将其加入「${$(c)}」的角色组">
                    <input type="checkbox" class="st-pw-picker-auto-bind" ${u?"checked":""} />
                    <span>顺便绑到「${C(c)}」</span>
                  </label>
                `:""}
          </div>
          ${p?"":`
                <div class="st-pw-picker-footer-btns">
                  ${m&&E.size>0?'<button type="button" class="menu_button st-pw-mini-btn st-pw-picker-remove-all-btn">清空此卡绑定</button>':""}
                  <button type="button" class="menu_button st-pw-mini-btn st-pw-picker-open-wardrobe-btn">
                    <i class="fa-solid fa-id-card-clip"></i> 打开人设管理
                  </button>
                  <button type="button" class="menu_button st-pw-mini-btn st-pw-primary-btn st-pw-picker-keep-btn">
                    保持当前 (${C(L?.name||"不切换")})
                  </button>
                </div>
              `}
        </div>
      </div>
    `,Rt(t),nt){const k=t.querySelector(".st-pw-picker-search");k&&(k.focus({preventScroll:!0}),typeof st=="number"&&k.setSelectionRange(st,st))}const $t=t.querySelector(".st-pw-picker-list");$t&&R>0&&($t.scrollTop=R);const wt=t.querySelector(".st-pw-picker-search");wt?.addEventListener("keydown",k=>{k.key==="Enter"&&(k.preventDefault(),k.stopPropagation())});let Z=!1;wt?.addEventListener("compositionstart",()=>{Z=!0}),wt?.addEventListener("compositionend",k=>{Z=!1,d=k.target.value,A()}),wt?.addEventListener("input",k=>{d=k.target.value,!(Z||k.isComposing)&&A()}),t.querySelector(".st-pw-picker-sort")?.addEventListener("change",k=>{l.sortBy=k.target.value||"default",k.target.blur?.(),q(),N(),A()}),t.querySelectorAll(".st-pw-view-seg-btn[data-view-mode]").forEach(k=>{k.addEventListener("click",D=>{D.stopPropagation(),l.viewMode=k.getAttribute("data-view-mode")||"standard",q(),N(),A()})}),t.querySelectorAll("[data-picker-tab]").forEach(k=>{k.addEventListener("click",D=>{D.stopPropagation(),_=k.getAttribute("data-picker-tab")||"all",A()})}),t.querySelector(".st-pw-picker-group-select")?.addEventListener("change",k=>{_=k.target.value||"all",k.target.blur?.(),A()}),t.querySelectorAll(".st-pw-picker-folder-toggle").forEach(k=>{k.addEventListener("click",D=>{D.stopPropagation();const z=k.getAttribute("data-section-id");z&&(w.has(z)?w.delete(z):w.add(z),A())})}),t.querySelector(".st-pw-picker-auto-bind")?.addEventListener("change",k=>{u=!!k.target.checked}),t.querySelectorAll(".st-pw-fav-btn").forEach(k=>{k.addEventListener("click",D=>{D.stopPropagation();const z=k.getAttribute("data-avatar-id");if(!z)return;const W=ot(z);W.favorite=!W.favorite,q(),N(),A()})}),t.querySelectorAll(".st-pw-picker-unlink-one").forEach(k=>{k.addEventListener("click",async D=>{D.stopPropagation();const z=k.getAttribute("data-avatar-id");!z||!c||(await Vt(z,c),A())})}),t.querySelectorAll(".st-pw-picker-preset-pill").forEach(k=>{k.addEventListener("click",async D=>{D.stopPropagation();const z=k.getAttribute("data-avatar-id"),W=k.getAttribute("data-preset-id")||"";z&&await h?.({avatarId:z,presetId:W,autoBind:u})})}),t.querySelectorAll(".st-pw-picker-card").forEach(k=>{k.addEventListener("click",async D=>{if(D.target.closest(".st-pw-fav-btn")||D.target.closest(".st-pw-picker-unlink-one")||D.target.closest(".st-pw-picker-preset-pill"))return;D.stopPropagation();const z=k.getAttribute("data-avatar-id");z&&await h?.({avatarId:z,presetId:"",autoBind:u})})}),t.querySelector(".st-pw-picker-keep-btn")?.addEventListener("click",k=>{k.stopPropagation(),b?.()}),t.querySelector(".st-pw-picker-remove-all-btn")?.addEventListener("click",k=>{k.stopPropagation(),g?.()}),t.querySelector(".st-pw-picker-open-wardrobe-btn")?.addEventListener("click",k=>{k.stopPropagation(),v?.()})}A()}async function ue({avatarId:t,presetId:e="",autoBind:a=!1,charName:r="",lockToChatIfEnabled:s=!0}={}){if(t){if(await vt(),a&&r&&await It(t,r,{skipRefresh:!0}),await de(t,{allowChatAutoLock:s}),e){const o=tt().find(i=>i.avatarId===t);o&&await _e(o,e)}if(s)try{const o=G();typeof n.hostPersonasModule?.lockPersona=="function"?await n.hostPersonasModule.lockPersona("chat"):typeof n.hostPersonasModule?.setPersonaLockState=="function"?await n.hostPersonasModule.setPersonaLockState(!0,"chat"):o.chatMetadata&&typeof o.chatMetadata=="object"&&(o.chatMetadata.persona=t,o.saveMetadataDebounced?.()),o.chatMetadata&&typeof o.chatMetadata=="object"&&!o.chatMetadata.persona&&(o.chatMetadata.persona=t,o.saveMetadataDebounced?.())}catch{}N(),j()}}function me(t){let e=null,a,r=!1;try{e=G().powerUserSettings||globalThis.power_user,e&&e.default_persona&&(a=e.default_persona,r=!0,e.default_persona=null)}catch{}const s=()=>{r&&e&&!e.default_persona&&(e.default_persona=a)};try{const i=(G()?.Popup||n.hostPopupModule?.Popup)?.util?.popups?.find(p=>p?.dlg===t);if(i&&typeof i.complete=="function"){Promise.resolve(i.complete(null)).finally(()=>{setTimeout(s,35)});return}}catch{}const o=t.querySelector(".popup-button-ok");if(o)o.click();else try{t.close?.()}catch{}setTimeout(s,35)}function Es(t){if(!(t instanceof HTMLElement)||t.dataset.stPwTaken==="1"||!V().takeoverChatPersonaSelector)return;const e=t.querySelector(".popup-content"),a=e?.querySelector(".persona-list.avatars_inline");if(!e||!a)return;t.dataset.stPwTaken="1";const r=new Map,s=new Set;if(a.querySelectorAll('.avatar[data-type="persona"][data-pid]').forEach(b=>{const g=String(b.getAttribute("data-pid")||"").trim();g&&(r.set(g,b),b.classList.contains("is_active")&&s.add(g))}),n.pendingNewChatPersonaChoice&&n.pendingNewChatPersonaChoice.confirmed&&n.pendingNewChatPersonaChoice.suppressPopupUntil>Date.now()){const b=n.pendingNewChatPersonaChoice;b.consumedByPopup=!0,n.pendingNewChatPersonaChoice=null,t.style.display="none",t.style.opacity="0",t.style.pointerEvents="none",setTimeout(async()=>{b.autoBind&&b.charName&&await It(b.avatarId,b.charName,{skipRefresh:!0});const g=r.get(b.avatarId);g?(g.click(),setTimeout(async()=>{if(ot(b.avatarId).lastUsedAt=Date.now(),b.presetId&&!b.appliedFallback){const v=tt().find(l=>l.avatarId===b.avatarId);v&&await _e(v,b.presetId)}q(),j()},50)):(me(t),b.appliedFallback||setTimeout(async()=>{await ue({avatarId:b.avatarId,presetId:b.presetId,autoBind:!1,charName:b.charName,lockToChatIfEnabled:!0})},40))},0);return}const o=Lt(),i=t.querySelector('.popup-controls .popup-button-custom[data-result="2"]'),p=e.querySelector("h3")?.textContent?.trim()||"";t.classList.add("st-pw-chat-picker-dialog"),Array.from(e.children).forEach(b=>{b instanceof HTMLElement&&(b.style.display="none")});const m=document.createElement("div");m.className="st-pw-chat-picker-host",m.addEventListener("mousedown",b=>b.stopPropagation()),m.addEventListener("touchstart",b=>b.stopPropagation(),{passive:!0}),e.appendChild(m);const h=o?.name?`为「${o.name}」选择聊天 User`:p||"选择聊天 User 人设";Qe(m,{title:h,subtitle:r.size>0?`已关联 ${r.size} 套人设，也可切到全部分组任选`:"",currentChar:o,connectedIds:[...r.keys()],highlightedIds:s,hasRemoveAllBtn:!!i,onSelect:async({avatarId:b,presetId:g,autoBind:v})=>{v&&o?.name&&await It(b,o.name,{skipRefresh:!0});const l=r.get(b);l?(l.click(),setTimeout(async()=>{try{if(ot(b).lastUsedAt=Date.now(),g){const c=tt().find(d=>d.avatarId===b);c&&await _e(c,g)}q(),j()}catch{}},60)):(me(t),setTimeout(async()=>{await ue({avatarId:b,presetId:g,autoBind:!1,charName:o?.name||"",lockToChatIfEnabled:!0})},40))},onKeepCurrent:()=>{me(t)},onRemoveAll:async()=>{if(o?.name){const b=o.name.toLowerCase();for(const g of tt())g.meta.boundCharacters.some(v=>v.toLowerCase()===b)&&(g.meta.boundCharacters=g.meta.boundCharacters.filter(v=>v.toLowerCase()!==b));q(),N()}i?i.click():me(t),setTimeout(()=>j(),50)},onOpenWardrobe:()=>{me(t),setTimeout(()=>Kt(),40)}})}function Ls(t){if(!(t instanceof HTMLElement)||t.dataset.stPwNewChatEnhanced==="1"||!V().takeoverChatPersonaSelector)return;const e=t.querySelector("#del_chat_checkbox"),a=t.querySelector(".popup-content");if(!e||!a)return;t.dataset.stPwNewChatEnhanced="1",n.pendingNewChatPersonaChoice=null;const r=Lt();let s=!1,o="",i="",p=!1;const m=document.createElement("div");m.className="st-pw-newchat-inline-box",m.addEventListener("mousedown",b=>b.stopPropagation()),m.addEventListener("touchstart",b=>b.stopPropagation(),{passive:!0}),a.appendChild(m),t.querySelector(".popup-button-ok")?.addEventListener("click",()=>{o&&(n.pendingNewChatPersonaChoice={avatarId:o,presetId:i,autoBind:p,charName:r?.name||"",confirmed:!0,consumedByPopup:!1,appliedFallback:!1,suppressPopupUntil:Date.now()+5e3})},!0),t.querySelector(".popup-button-cancel")?.addEventListener("click",()=>{n.pendingNewChatPersonaChoice=null}),t.addEventListener("cancel",()=>{n.pendingNewChatPersonaChoice=null});function h(){const b=tt(),g=b.find(d=>d.isActive)||b[0]||null,v=o&&b.find(d=>d.avatarId===o)||g,l=i&&v?(v.meta?.presets||[]).find(d=>d.id===i):null,c=r?.name?b.filter(d=>d.meta.boundCharacters.some(u=>u.toLowerCase()===r.name.toLowerCase())).length:0;if(t.classList.toggle("st-pw-newchat-expanded-dialog",s),m.innerHTML=`
      <div class="st-pw-newchat-bar ${o?"has-explicit-choice":""}">
        <div class="st-pw-newchat-cur">
          ${v?`<img class="st-pw-newchat-avatar b-loaded loaded" src="${$(v.avatarUrl)}" data-avatar-id="${$(v.avatarId)}" data-fallback-src="${$(jt(v.avatarId))}" alt="" />`:""}
          <div class="st-pw-newchat-info">
            <div class="st-pw-newchat-label">
              ${o?"已选新档 User：":"新聊天 User："}<strong>${C(v?.name||"默认")}</strong>
              ${l?`<span class="st-pw-tiny-tag">⚡ ${C(l.name)}</span>`:""}
            </div>
            <div class="st-pw-newchat-sub">
              ${!o&&c>=2?`该角色绑有 ${c} 套人设（点确定后将弹出人设选择，也可在此提前选定）`:v?.lorebook?`主世界书：${C(v.lorebook)}`:"可点右侧按分组切换新档人设"}
            </div>
          </div>
        </div>
        <button type="button" class="menu_button st-pw-mini-btn st-pw-newchat-toggle-btn">
          <i class="fa-solid fa-id-card-clip"></i> ${s?"收起列表 ▴":"按分组选人设 ▾"}
        </button>
      </div>
      ${s?'<div class="st-pw-newchat-picker-mount"></div>':""}
    `,Rt(m),m.querySelector(".st-pw-newchat-toggle-btn")?.addEventListener("click",d=>{d.stopPropagation(),s=!s,h()}),s){const d=m.querySelector(".st-pw-newchat-picker-mount");Qe(d,{currentChar:r,selectedAvatarId:o||g?.avatarId||"",compactEmbed:!0,onSelect:async({avatarId:u,presetId:w,autoBind:f})=>{o=u,i=w||"",p=!!f,s=!1,h()}})}}h()}function Is(t,e=[]){let a=document.querySelector("#st_pw_chat_picker_modal");a||(a=document.createElement("div"),a.id="st_pw_chat_picker_modal",a.className="st-pw-modal-backdrop",document.body.appendChild(a)),Ft(a),a.classList.remove("st-pw-hidden"),a.innerHTML=`
    <div class="st-pw-wb-dialog st-pw-standalone-picker-dialog" role="dialog" aria-modal="true">
      <div class="st-pw-chat-picker-host"></div>
    </div>
  `;const r=a.querySelector(".st-pw-chat-picker-host");Qe(r,{title:t?.name?`为「${t.name}」选择本次聊天 User`:"选择聊天 User 人设",subtitle:e.length>0?`检测到 ${e.length} 套关联人设`:"",currentChar:t,connectedIds:e.map(s=>s.avatarId),onSelect:async({avatarId:s,presetId:o,autoBind:i})=>{a.classList.add("st-pw-hidden"),await ue({avatarId:s,presetId:o,autoBind:i,charName:t?.name||"",lockToChatIfEnabled:!0})},onKeepCurrent:()=>{a.classList.add("st-pw-hidden")},onOpenWardrobe:()=>{a.classList.add("st-pw-hidden"),Kt()}})}function Ma(t){t instanceof HTMLElement&&t.matches?.("dialog.popup")&&(t.querySelector(".persona-list.avatars_inline")?Es(t):t.querySelector("#del_chat_checkbox")&&Ls(t))}function Ts(){if(n.popupObserver||typeof MutationObserver!="function"||!document.body)return;try{document.querySelectorAll("dialog.popup").forEach(e=>Ma(e))}catch{}const t=new MutationObserver(e=>{for(const a of e)for(const r of a.addedNodes||[])r instanceof HTMLElement&&Ma(r)});try{t.observe(document.body,{childList:!0}),n.popupObserver=t,n.disposers.push(()=>{t.disconnect(),n.popupObserver=null})}catch{}}function xs(){Wt(),j();const t=V();if(n.pendingNewChatPersonaChoice&&n.pendingNewChatPersonaChoice.confirmed&&n.pendingNewChatPersonaChoice.suppressPopupUntil>Date.now()){const e=n.pendingNewChatPersonaChoice;setTimeout(async()=>{e.consumedByPopup||e.appliedFallback||(e.appliedFallback=!0,await ue({avatarId:e.avatarId,presetId:e.presetId,autoBind:e.autoBind,charName:e.charName,lockToChatIfEnabled:!0}))},320);return}try{const e=Lt();if(!e?.name)return;const a=tt().filter(r=>r.meta.boundCharacters.some(s=>s.toLowerCase()===e.name.toLowerCase()));if(typeof n.hostPersonasModule?.setCharacterDedicatedPersonaEntries=="function"&&a.length>=1){const r=G();if(a.length>=2&&e.avatar){const p=(r.characters||[]).find(m=>m?.avatar===e.avatar);p&&ie(p).length>0&&n.hostPersonasModule.setCharacterDedicatedPersonaEntries(e.avatar,[],{restoreRemovedToGlobal:!0}).catch(()=>{})}const s=(Array.isArray(r.chat)?r.chat:[]).some(p=>p?.is_user),o=!!r.chatMetadata?.persona,i=`${e.avatar||e.name}::${r.chatId||""}`;if(!s&&!o&&n.lastLukerPromptedChatKey!==i){if(a.length>=2&&t.takeoverChatPersonaSelector){n.lastLukerPromptedChatKey=i,setTimeout(()=>{document.querySelector("dialog.st-pw-chat-picker-dialog[open]")||Is(e,a)},90);return}if(a.length===1&&t.autoSwitchOnCharacterChat){n.lastLukerPromptedChatKey=i,setTimeout(()=>{ue({avatarId:a[0].avatarId,charName:e.name,lockToChatIfEnabled:!0})},90);return}}}if(!t.autoSwitchOnCharacterChat)return;if(a.length>0&&!a.some(r=>r.isActive)){const r=a.map(s=>s.name).join(" / ");globalThis.toastr?.info?.(`当前角色「${e.name}」组内有 ${a.length} 套人设：${r}`)}}catch{}}function Ps(){try{const t=G(),{SlashCommandParser:e,SlashCommand:a,SlashCommandArgument:r,ARGUMENT_TYPE:s}=t;if(!e?.addCommandObject||!a?.fromProps||e.commands?.pwardrobe)return;e.addCommandObject(a.fromProps({name:"pwardrobe",aliases:["userwardrobe"],callback:async(o,i)=>{const p=String(i??"").trim();if(!p)return Kt(),"";const m=tt().find(h=>h.name.toLowerCase()===p.toLowerCase()||h.avatarId.toLowerCase()===p.toLowerCase());return m?(await de(m.avatarId),m.name):(Kt(),"")},unnamedArgumentList:r?.fromProps?[r.fromProps({description:"User 名字（留空打开管理面板）",typeList:s?.STRING?[s.STRING]:["string"],isRequired:!1})]:[],helpString:"<div>打开 User 人设管理，或直接按名字切换当前 User。</div>"}))}catch(t){console.warn(`[${X}] 注册斜杠命令跳过:`,t)}}async function Na(t){const e=String(t||"").trim();if(!e)return;const a=[`User Avatars/${encodeURIComponent(e)}`];try{const r=G();typeof r.getThumbnailUrl=="function"&&!n.personaThumbnailUnsupported&&a.push(r.getThumbnailUrl("persona",e))}catch{}await Promise.all(a.map(r=>fetch(r,{cache:"reload"}).catch(()=>{})))}function qs(){const t="__TAURITAVERN_HANDLE_BACK__";if(globalThis[t]?._stPwWrapped||!Ie()&&typeof globalThis[t]!="function")return;const e=typeof globalThis[t]=="function"?globalThis[t]:null,a=()=>na()?e?!!e():!1:Sa()?!0:e?!!e():!1;a._stPwWrapped=!0,a._stPwPrev=e,globalThis[t]=a,n.disposers.push(()=>{globalThis[t]===a&&(e?globalThis[t]=e:delete globalThis[t])})}async function Ua(){try{const t=G(),e=typeof t.getRequestHeaders=="function"?t.getRequestHeaders():{},a=await fetch("/api/extensions/discover",{method:"GET",headers:e});if(!a.ok)return{found:!1,isGlobal:!1};const r=await a.json();if(!Array.isArray(r))return{found:!1,isGlobal:!1};const s=r.find(o=>o?.name===aa||String(o?.name||"").endsWith(`/${X}`));return{found:!!s,isGlobal:s?.type==="global"}}catch{return{found:!1,isGlobal:!1}}}async function Ms({manual:t=!1}={}){if(n.isCheckingUpdate||n.isUpdatingExtension)return!1;if(!t){if(!V().autoCheckUpdate)return!1;try{globalThis.sessionStorage?.getItem(Zt)==="1"&&(n.updateAvailable=!0,N(),j());const r=Number(globalThis.sessionStorage?.getItem(Ee)||0);if(r>0&&Date.now()-r<Ja)return n.updateAvailable}catch{}}n.isCheckingUpdate=!0,t&&(N(),j());const e=typeof AbortController<"u"?new AbortController:null,a=e?setTimeout(()=>e.abort(),12e3):null;try{const r=await Ua();n.updateScopeGlobal=r.isGlobal;const s=G(),o=typeof s.getRequestHeaders=="function"?s.getRequestHeaders():{"Content-Type":"application/json"},i=await fetch("/api/extensions/version",{method:"POST",headers:o,body:JSON.stringify({extensionName:X,global:r.isGlobal}),...e?{signal:e.signal}:{}});if(!i.ok)return t&&globalThis.toastr?.warning?.("无法连接更新检查接口，请确认酒馆网络通畅或在扩展管理中查看"),!1;const p=await i.json();try{globalThis.sessionStorage?.setItem(Ee,String(Date.now()))}catch{}if(!p?.remoteUrl){n.updateAvailable=!1;try{globalThis.sessionStorage?.removeItem(Zt)}catch{}return t&&globalThis.toastr?.info?.("当前为本地文件夹拷贝安装（未绑定 Git 仓库），如需在线一键更新建议通过仓库链接安装"),!1}if(p.isUpToDate===!1){n.updateAvailable=!0,t&&(n.updateDismissedThisSession=!1);try{globalThis.sessionStorage?.setItem(Zt,"1")}catch{}return(t||!n.hasShownAutoUpdateToast)&&(n.hasShownAutoUpdateToast=!0,globalThis.toastr?.info?.("检测到新版本可更新！打开人设栏点顶部「一键更新」即可直接升级。","User 人设管理 · 发现新版本 ✨",{timeOut:8500,onclick:()=>{Kt()}})),!0}n.updateAvailable=!1;try{globalThis.sessionStorage?.removeItem(Zt)}catch{}if(t){const m=p.currentCommitHash?` · ${String(p.currentCommitHash).slice(0,7)}`:"";globalThis.toastr?.success?.(`当前已是最新版本 (v${Ka}${m})`)}return!1}catch{return t&&globalThis.toastr?.warning?.("检查更新超时，请稍后再试或前往扩展管理手动更新"),!1}finally{a&&clearTimeout(a),n.isCheckingUpdate=!1,N(),j()}}async function Ns(){if(n.isUpdatingExtension)return!1;n.isUpdatingExtension=!0,N(),j();try{const t=await Ua(),e=G(),a=typeof e.getRequestHeaders=="function"?e.getRequestHeaders():{"Content-Type":"application/json"},r=await fetch("/api/extensions/update",{method:"POST",headers:a,body:JSON.stringify({extensionName:X,global:t.isGlobal})});if(!r.ok){const s=await r.text().catch(()=>"");return globalThis.toastr?.error?.(`自动更新未完成：${s||r.statusText}（可前往酒馆扩展管理中手动更新）`),!1}n.updateAvailable=!1,n.updateDismissedThisSession=!1;try{globalThis.sessionStorage?.removeItem(Zt),globalThis.sessionStorage?.setItem(Ee,String(Date.now()))}catch{}return await Promise.all(["index.js","style.css","manifest.json"].map(s=>fetch(`/scripts/extensions/${aa}/${s}`,{cache:"reload"}).catch(()=>{}))),n.isUpdatingExtension=!1,N(),j(),await St("更新已完成 ✨","User 人设管理已拉取最新版本并刷新缓存！现在立即重新加载页面使新功能生效吗？")?(q(),location.reload()):globalThis.toastr?.success?.("更新已完成，下次刷新页面后生效"),!0}catch(t){return globalThis.toastr?.error?.(`更新失败：${t?.message||t}`),!1}finally{n.isUpdatingExtension&&(n.isUpdatingExtension=!1,N(),j())}}async function ja(){if(n.initialized)return;n.initialized=!0,ia(),await ra(),await vt(),await ft(),V(),ne(),oe(),Ps(),ls(),Ts(),Wt(),j(),se(450),n.updateCheckTimerId&&clearTimeout(n.updateCheckTimerId),n.updateCheckTimerId=setTimeout(()=>{n.updateCheckTimerId=null},3200);const t=i=>{if(n.lastUserInteractionAt=Date.now(),i.key==="Escape"){if(na())return;Sa()&&i.stopPropagation()}};document.addEventListener("keydown",t),n.disposers.push(()=>document.removeEventListener("keydown",t));const e=()=>{n.lastUserInteractionAt=Date.now()};document.addEventListener("mousedown",e,{passive:!0}),document.addEventListener("touchstart",e,{passive:!0}),n.disposers.push(()=>{document.removeEventListener("mousedown",e),document.removeEventListener("touchstart",e)});const a=setInterval(()=>{try{if(document.hidden||Date.now()-n.lastUserInteractionAt>12e4)return;const i=G(),p=dt();if(!p)return;let m="",h="";if(i.groupId){const v=(Array.isArray(i.groups)?i.groups:[]).find(l=>String(l?.id)===String(i.groupId));if(!v)return;m=String(v.avatar_url||`group:${v.id}`).trim(),h=String(v.chat_id||i.chatId||(typeof i.getCurrentChatId=="function"?i.getCurrentChatId():"")||"active_group_chat").replace(/\.jsonl$/i,"").trim()}else{const v=i.characterId;if(v==null||Number(v)<0)return;const l=i.characters?.[v];if(!l?.avatar)return;m=String(l.avatar).trim(),h=String(l.chat||i.chatId||(typeof i.getCurrentChatId=="function"?i.getCurrentChatId():"")||"active_chat").replace(/\.jsonl$/i,"").trim()}if(!m||!h)return;const b=ot(p),g=`${m}::${h}`;b.usageStats.chats[g]?(b.usageStats.chats[g].durationMs=(Number(b.usageStats.chats[g].durationMs)||0)+15e3,b.usageStats.chats[g].lastActive=Date.now()):b.usageStats.extraLiveMs=(Number(b.usageStats.extraLiveMs)||0)+15e3,n.lastUsageDirty=!0}catch{}},15e3);n.disposers.push(()=>clearInterval(a));const r=()=>{document.hidden&&n.lastUsageDirty&&(n.lastUsageDirty=!1,q())};document.addEventListener("visibilitychange",r),n.disposers.push(()=>document.removeEventListener("visibilitychange",r));const s=i=>{const p=i.target;if(!(p instanceof HTMLInputElement)||p.id!=="avatar_upload_file"||!p.files||p.files.length===0)return;const m=document.querySelector("#avatar_upload_overwrite")?.value?.trim()||dt();for(const h of[700,2e3,4200])setTimeout(async()=>{const b=Date.now();m&&(n.avatarCacheBust.set(m,b),await Na(m));const g=dt();g&&(n.avatarCacheBust.set(g,b),g!==m&&await Na(g)),await ft(),N(),j()},h)};document.addEventListener("change",s,!0),n.disposers.push(()=>document.removeEventListener("change",s,!0));const o=document.querySelector("#persona-management-button > .drawer-toggle");if(o){const i=p=>{p?.target&&document.querySelector("#PersonaManagement")?.contains(p.target)||setTimeout(()=>{Ct(),se(120)},30)};o.addEventListener("click",i),n.disposers.push(()=>o.removeEventListener("click",i))}try{const i=G(),{eventSource:p}=i,m=i.eventTypes||i.event_types;if(p&&m){const h=(v,l)=>{v&&(p.on(v,l),n.disposers.push(()=>p.removeListener?.(v,l)))},b=async()=>{await ra(),await vt(),qs(),await ft(),ne(),oe(),N(),Wt(),j(),se(350)},g=()=>{n.lastUserInteractionAt=Date.now(),n.lastUsageDirty&&(n.lastUsageDirty=!1,q()),Wt(),j()};h(m.APP_READY,b),h(m.SETTINGS_LOADED_AFTER,b),h(m.EXTENSION_SETTINGS_LOADED,b),h(m.CHAT_LOADED,()=>{Wt(),j(),se(300)}),h(m.CHAT_CHANGED,()=>{n.lastUsageDirty&&(n.lastUsageDirty=!1,q()),xs(),se(300)}),h(m.MESSAGE_SENT,g),h(m.MESSAGE_RECEIVED,g),h(m.GENERATION_ENDED,g),h(m.SETTINGS_UPDATED,j),h(m.WORLDINFO_UPDATED,()=>{n.worldbookCache.clear(),j()}),h(m.PERSONA_CHANGED,()=>{Wt(),j()}),h(m.PERSONA_CREATED,async()=>{await ft(),N(),j()}),h(m.PERSONA_UPDATED,()=>{N(),j()}),h(m.PERSONA_RENAMED,()=>{N(),j()}),h(m.PERSONA_DELETED,async()=>{await ft(),N(),j()})}}catch(i){console.warn(`[${X}] 事件订阅警告:`,i)}}async function Us(){await ja()}async function js(){for(n.updateCheckTimerId&&(clearTimeout(n.updateCheckTimerId),n.updateCheckTimerId=null),n.harvestTimerId&&(clearTimeout(n.harvestTimerId),n.harvestTimerId=null),n.autoStatsScanTimerId&&(clearTimeout(n.autoStatsScanTimerId),n.autoStatsScanTimerId=null),n.avatarCacheSaveTimer&&(clearTimeout(n.avatarCacheSaveTimer),n.avatarCacheSaveTimer=null);n.disposers.length;){const t=n.disposers.pop();try{t?.()}catch{}}Jt(),Za(),document.querySelector("#PersonaManagement")?.classList.remove("st-pw-harvesting-drawer"),ge(document.querySelector("#PersonaManagement .persona_management_left_column")),document.querySelector("#st_pw_inline_left_panel")?.remove(),document.querySelector("#st_pw_group_member_modal")?.remove(),document.querySelector("#st_pw_chat_picker_modal")?.remove(),document.querySelector("#stm_pw_wardrobe_modal")?.remove(),document.querySelector("#st_pw_wb_inspector_modal")?.remove(),document.querySelector("#st_pw_preview_modal")?.remove(),document.querySelector("#st_pw_native_persona_helper")?.remove(),document.querySelector("#st_pw_topbar_btn")?.remove(),document.querySelector("#st_pw_wand_btn")?.remove(),document.querySelector("#st_persona_wardrobe_settings")?.remove(),document.querySelector("#st_pw_share_pack_file_input")?.remove(),n.worldbookCache.clear(),n.initialized=!1}async function Os(){n.worldbookCache.clear()}async function Ke({backgroundHooks:t=!1}={}){n.initialized||(t?await ja():(ia(),await vt(),await ft(),V(),ne()))}async function Rs(t,e={}){if(await Ke({backgroundHooks:!1}),!t.isConnected)return;n.inlineOptions=e;const{initialAvatarId:a}=e,r=tt(),s=dt();a?n.selectedAvatarId=a:(!n.selectedAvatarId||!r.some(i=>i.avatarId===n.selectedAvatarId))&&(n.selectedAvatarId=s||r[0]?.avatarId||null);let o=document.querySelector("#stm_pw_wardrobe_modal");o||(o=document.createElement("div"),o.id="stm_pw_wardrobe_modal"),o.className="st-pw-modal-backdrop stm-embedded-wardrobe",o.parentElement!==t&&(t.innerHTML="",t.appendChild(o)),Ft(o),Rt(o),o.classList.remove("st-pw-hidden"),N(),Ht({force:!0})}function Ds(){n.editorResizeObserver?.disconnect(),n.editorResizeObserver=null,n.inlineOptions=null;const t=document.querySelector("#stm_pw_wardrobe_modal");t&&t.classList.contains("stm-embedded-wardrobe")&&(t.classList.add("st-pw-hidden"),t.remove())}async function Ws(t=null){await Ke({backgroundHooks:!1}),n.inlineOptions=null;const e=document.querySelector("#stm_pw_wardrobe_modal");e&&e.classList.contains("stm-embedded-wardrobe")&&(e.classList.remove("stm-embedded-wardrobe"),document.body.appendChild(e)),ke(t)}async function Fs(t,e,a,r){typeof globalThis.PersonaWardrobe_interceptGeneration=="function"&&await globalThis.PersonaWardrobe_interceptGeneration(t,e,a,r)}export{Be as clonePersonaVariant,Ke as ensureBundledWardrobeInitialized,ze as exportPersonaSharePack,$a as importPersonaSharePackData,Rs as mountInlineWardrobe,Us as onActivate,Os as onClean,js as onDisable,Ws as openStandaloneWardrobeModal,Fs as runBundledWardrobeInterceptor,Ds as unmountInlineWardrobe};
