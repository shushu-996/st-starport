import{bs as Qe,bt as Ua,bu as ja,bv as Oa,bw as Ra,bx as Da,by as Wa}from"./chunk-index-D-sqttgG.js";const Ce=12*1024**2,Ye=64*1024**2,Fa=["image/png","image/jpeg","image/webp","image/gif"];function Xe(t){const e=(a,n=0)=>a.every((s,i)=>t[n+i]===s);if(e([137,80,78,71,13,10,26,10]))return"image/png";if(e([255,216,255]))return"image/jpeg";if(e([71,73,70,56])&&(t[4]===55||t[4]===57)&&t[5]===97)return"image/gif";if(e([82,73,70,70])&&e([87,69,66,80],8))return"image/webp"}const Ze=t=>({name:typeof t.name=="string"&&t.name?t.name.slice(0,300):"头像",...t.original===!0?{original:!0}:{},...typeof t.sourceHash=="string"?{sourceHash:t.sourceHash.slice(0,512)}:{}}),ta=t=>({enabled:t.enabled===!0,interval:ja(typeof t.interval=="number"?t.interval:1),mode:t.mode==="random"?"random":"ordered"});function Ha(t=fetch){const e=[],a=new Map;let n=0;return{assets:e,async add(s){if(!s.images.length)return;const i=[];for(const c of s.images){const d=Qe(c.path);if(!d)throw new Error("轮换池中有无法读取的图片地址");let m=a.get(d);if(m===void 0){const u=await t(d,{mode:"same-origin",redirect:"error"});if(!u.ok)throw new Error(`读不到轮换图片「${c.name}」`);const o=await u.blob();if(o.size>Ce)throw new Error(`轮换图片「${c.name}」超过 12 MB`);const l=new Uint8Array(await o.arrayBuffer()),p=Xe(l);if(!p)throw new Error(`轮换图片「${c.name}」不是支持的图片格式`);if(n+=Math.ceil(l.length/3)*4,n>Ye)throw new Error("轮换图片打包后超过 64 MB，请分批导出");m=e.push(`data:${p};base64,${Ua(l)}`)-1,a.set(d,m)}i.push({asset:m,...Ze({...c})})}return{...ta(s),images:i}}}}function Ba(t){if(typeof t!="string"||t.length>Ce*4/3+80)return;const e=t.indexOf(","),a=Fa.find(s=>t.slice(0,e)===`data:${s};base64`);if(!a)return;const n=t.slice(e+1);if(!(!n||n.length%4!==0||/[^A-Za-z0-9+/=]/.test(n)))try{const s=atob(n);if(s.length>Ce)return;const i=Uint8Array.from(s,c=>c.charCodeAt(0));return Xe(i)!==a?void 0:new File([i],"头像",{type:a})}catch{return}}function za(t,e){const a=new Map;let n=0;async function s(i){const c=Array.isArray(t)?t[i]:null;if(typeof c!="string"||n+c.length>Ye)return;n+=c.length;const d=Ba(c);if(d)try{return Qe((await e(d)).path)}catch{return}}return async i=>{if(!i||typeof i!="object")return{skipped:0};const c=i;if(!Array.isArray(c.images))return{skipped:0};const d=[];for(const u of c.images){if(!u||typeof u!="object"||!Number.isSafeInteger(u.asset)||u.asset<0)continue;a.has(u.asset)||a.set(u.asset,s(u.asset));const o=await a.get(u.asset);o&&d.push({path:o,...Ze(u)})}const m=c.images.length-d.length;return d.length?{rotation:{...ta(c),images:d},skipped:m}:{skipped:m}}}const X="st-persona-wardrobe",ea="third-party/st-persona-wardrobe",Ga="1.8.0",Va=900*1e3,Ie="st_pw_last_update_check_ts",te="st_pw_update_available_cache",Ja=new Set(["现代都市","西幻奇幻","赛博科幻","古风仙侠","无限流/规则","古风","现代","西幻","科幻","无限流"]),aa=Object.freeze({enabled:!0,enhanceNativePersonaPanel:!0,takeoverChatPersonaSelector:!0,showTopbarButton:!1,showWandButton:!0,autoSwitchOnCharacterChat:!0,autoGroupSameName:!1,excludedAutoSameNames:[],autoCheckUpdate:!0,scanDepth:5,sortBy:"default",viewMode:"standard",collapsedSections:[],collapsedRightBlocks:[],groups:[],profiles:{},avatarUrlCache:{}}),Le=6,r={initialized:!1,disposers:[],activeFilter:"all",collapsedSections:new Set,hydratedCollapsedFromSettings:!1,showLeftMoreTools:!1,expandedBoundCharsForAvatar:new Set,popupObserver:null,pendingNewChatPersonaChoice:null,lastLukerPromptedChatKey:"",batchAssignTarget:null,searchQuery:"",selectedAvatarId:null,multiSelectMode:!1,multiSelectedIds:new Set,lastMultiClickedAvatarId:"",expandedTraitIdx:null,showStatsDetail:!1,isScanningHistory:!1,scanProgressText:"",hasCompletedAutoStatsScan:!1,autoStatsScanTimerId:null,cachedHostCharacters:[],lastUserInteractionAt:Date.now(),useRawNativeLeftList:!1,diskAvatarSet:null,diskAvatarFetched:!1,personaThumbnailUnsupported:!1,avatarCacheBust:new Map,resolvedExternalAvatars:new Map,whitePlaceholderIds:new Set,isHarvestingAvatars:!1,hasCompletedFullHarvestThisSession:!1,harvestTimerId:null,avatarCacheSaveTimer:null,_probeCanvas:null,lastLeftRenderedHtml:"",lastRightRenderedHtml:"",lastModalRenderedHtml:"",inlineOptions:null,savedInlineListScrollTop:0,savedModalListScrollTop:0,savedModalDetailScrollTop:0,lastUsageDirty:!1,lastExcludedOrphanCount:0,lastMergedDuplicateCount:0,worldbookCache:new Map,lastPromptInjectedSummary:[],minimizedReturnPill:null,updateAvailable:!1,updateDismissedThisSession:!1,updateScopeGlobal:!1,isCheckingUpdate:!1,isUpdatingExtension:!1,updateCheckTimerId:null,hasShownAutoUpdateToast:!1,hostPersonasModule:null,hostWorldInfoModule:null,hostPopupModule:null};function Ee(){return!!(globalThis.__TAURITAVERN__||globalThis.__TAURITAVERN_MAIN_READY__||globalThis.__TAURI_RUNNING__||globalThis.__TAURI__)}async function sa(){const t=globalThis.__TAURITAVERN__?.ready??globalThis.__TAURITAVERN_MAIN_READY__;if(t&&typeof t.then=="function")try{await Promise.race([t,new Promise(e=>setTimeout(e,8e3))])}catch(e){console.warn(`[${X}] 等待 TauriTavern 就绪返回告警:`,e)}}function N(){r.lastLeftRenderedHtml="",r.lastRightRenderedHtml="",r.lastModalRenderedHtml=""}async function ft(){try{const t=G(),e=typeof t.getRequestHeaders=="function"?{...t.getRequestHeaders({omitContentType:!0})}:{};delete e["Content-Type"],delete e["content-type"];const a=await fetch("/api/avatars/get",{method:"POST",headers:e});if(a.ok){const n=await a.json();if(Array.isArray(n))return r.diskAvatarSet=new Set(n.map(s=>String(s||"").trim()).filter(Boolean)),r.diskAvatarFetched=!0,r.diskAvatarSet}}catch(t){console.warn(`[${X}] 读取 /api/avatars/get 跳过:`,t)}return r.diskAvatarSet}function G(){const t=globalThis.SillyTavern?.getContext?.();if(!t)throw new Error(`[${X}] SillyTavern.getContext() 不可用`);return t}async function yt(){if(!r.hostPersonasModule)try{r.hostPersonasModule=await import("/scripts/personas.js")}catch{try{r.hostPersonasModule=await import("/scripts/personas.js")}catch{}}if(!r.hostWorldInfoModule)try{r.hostWorldInfoModule=await import("/scripts/world-info.js")}catch{try{r.hostWorldInfoModule=await import("/scripts/world-info.js")}catch{}}if(!r.hostPopupModule)try{r.hostPopupModule=await import("/scripts/popup.js")}catch{try{r.hostPopupModule=await import("/scripts/popup.js")}catch{}}}function C(t){const e=globalThis.SillyTavern?.libs?.DOMPurify;return e?.sanitize?e.sanitize(String(t??"")):String(t??"").replaceAll("&","&amp;").replaceAll("<","&lt;").replaceAll(">","&gt;").replaceAll('"',"&quot;").replaceAll("'","&#39;")}function y(t){return String(t??"").replaceAll("&","&amp;").replaceAll('"',"&quot;").replaceAll("'","&#39;").replaceAll("<","&lt;").replaceAll(">","&gt;")}function ra(){if(document.querySelector("dialog[open]:not([closing])"))return!0;const t=document.querySelector("#dialogue_popup");return!!(t&&ya(t))}async function fe(t,e="",{subtitle:a="",placeholder:n=""}={}){const s=y(t||""),i=a?y(a):null,c=String(e??"");try{const d=G(),m=d.Popup||r.hostPopupModule?.Popup;if(typeof m?.show?.input=="function"){const l=await m.show.input(s,i,c,{placeholder:n,rows:1});return l==null?null:String(l)}const u=d.callGenericPopup||r.hostPopupModule?.callGenericPopup,o=d.POPUP_TYPE?.INPUT??r.hostPopupModule?.POPUP_TYPE?.INPUT??2;if(typeof u=="function"){const l=i?`<h3>${s}</h3><div>${i}</div>`:s,p=await u(l,o,c,{placeholder:n,rows:1});return p===!1||p===null||p===void 0?null:String(p)}}catch(d){console.warn(`[${X}] Popup.show.input 降级:`,d)}return!Ee()&&typeof window.prompt=="function"?window.prompt(a?`${t}
${a}`:t,c):null}async function St(t,e=""){const a=y(t||""),n=e?y(e):null;try{const s=G(),i=s.Popup||r.hostPopupModule?.Popup;if(typeof i?.show?.confirm=="function")return!!await i.show.confirm(a,n);const c=s.callGenericPopup||r.hostPopupModule?.callGenericPopup,d=s.POPUP_TYPE?.CONFIRM??r.hostPopupModule?.POPUP_TYPE?.CONFIRM??1;if(typeof c=="function"){const m=n?`<h3>${a}</h3><div>${n}</div>`:a;return!!await c(m,d)}}catch(s){console.warn(`[${X}] Popup.show.confirm 降级:`,s)}return!Ee()&&typeof window.confirm=="function"?window.confirm(e?`${t}
${e}`:t):!1}function V(){const t=G();t.extensionSettings[X]||(t.extensionSettings[X]=structuredClone(aa));const e=t.extensionSettings[X];for(const[a,n]of Object.entries(aa))(!Object.hasOwn(e,a)||e[a]===void 0)&&(e[a]=structuredClone(n));if(Array.isArray(e.groups)||(e.groups=[]),Array.isArray(e.excludedAutoSameNames)||(e.excludedAutoSameNames=[]),e.autoGroupSameName=!!e.autoGroupSameName,Array.isArray(e.collapsedSections)||(e.collapsedSections=[]),Array.isArray(e.collapsedRightBlocks)||(e.collapsedRightBlocks=[]),["default","recent","duration","chats","fav","name"].includes(e.sortBy)||(e.sortBy="default"),["standard","compact","grid"].includes(e.viewMode)||(e.viewMode="standard"),r.hydratedCollapsedFromSettings||(r.collapsedSections=new Set(e.collapsedSections.map(a=>String(a||"").trim()).filter(Boolean)),r.hydratedCollapsedFromSettings=!0),(!e.profiles||typeof e.profiles!="object")&&(e.profiles={}),!e.avatarUrlCache||typeof e.avatarUrlCache!="object")e.avatarUrlCache={};else for(const[a,n]of Object.entries(e.avatarUrlCache))ut(n)&&delete e.avatarUrlCache[a];if(!e._cleanedLegacyPresetGroups){const a=new Set(Object.values(e.profiles).flatMap(n=>Array.isArray(n?.groups)?n.groups:[n?.group]).map(n=>String(n||"").trim()).filter(Boolean));e.groups=e.groups.filter(n=>!Ja.has(n)||a.has(n)),e._cleanedLegacyPresetGroups=!0}return e._migratedHideRedundantTopbar||(e.showTopbarButton=!1,e._migratedHideRedundantTopbar=!0),e._defaultCollapsedOtherCharsArchive||(e.collapsedSections.includes("other_chars_archive")||e.collapsedSections.push("other_chars_archive"),r.collapsedSections.add("other_chars_archive"),e._defaultCollapsedOtherCharsArchive=!0),e}function q(){try{G().saveSettingsDebounced?.()}catch(t){console.warn(`[${X}] saveSettingsDebounced 失败:`,t)}}const Ka=["--st-pw-base-tint","--st-pw-chat-tint","--st-pw-text","--st-pw-em","--st-pw-accent","--st-pw-dialog-bg","--st-pw-card-bg","--st-pw-card-inner-bg","--st-pw-header-bg","--st-pw-parent-header-bg","--st-pw-subfolder-bg","--st-pw-input-bg","--st-pw-pill-bg","--st-pw-pill-active-bg","--st-pw-btn-bg","--st-pw-hover-bg","--st-pw-selected-bg","--st-pw-badge-bg","--st-pw-border","--st-pw-border-subtle","--st-pw-border-strong","--st-pw-shadow"];function na(t){const e=String(t||"").trim();if(!e||e==="transparent"||e==="none")return null;const a=e.match(/^rgba?\(\s*([\d.]+)\s*[, ]\s*([\d.]+)\s*[, ]\s*([\d.]+)(?:\s*[,/]\s*([\d.]+%?))?\s*\)$/i);if(a){const s=Math.max(0,Math.min(255,Math.round(Number(a[1])||0))),i=Math.max(0,Math.min(255,Math.round(Number(a[2])||0))),c=Math.max(0,Math.min(255,Math.round(Number(a[3])||0)));let d=1;if(a[4]!==void 0){const m=String(a[4]).trim();d=m.endsWith("%")?parseFloat(m)/100:parseFloat(m),Number.isNaN(d)&&(d=1)}return{r:s,g:i,b:c,a:Math.max(0,Math.min(1,d))}}const n=e.match(/^#([0-9a-f]{3,8})$/i);if(n){const s=n[1];if(s.length===3||s.length===4){const i=parseInt(s[0]+s[0],16),c=parseInt(s[1]+s[1],16),d=parseInt(s[2]+s[2],16),m=s.length===4?parseInt(s[3]+s[3],16)/255:1;return{r:i,g:c,b:d,a:m}}if(s.length===6||s.length===8){const i=parseInt(s.slice(0,2),16),c=parseInt(s.slice(2,4),16),d=parseInt(s.slice(4,6),16),m=s.length===8?parseInt(s.slice(6,8),16)/255:1;return{r:i,g:c,b:d,a:m}}}return null}function ee(t){if(!t)return .15;const e=a=>{const n=a/255;return n<=.03928?n/12.92:Math.pow((n+.055)/1.055,2.4)};return .2126*e(t.r)+.7152*e(t.g)+.0722*e(t.b)}function H(t,e,a=.5,n=1){const s=Math.max(0,Math.min(1,a)),i=1-s,c=Math.round(t.r*s+e.r*i),d=Math.round(t.g*s+e.g*i),m=Math.round(t.b*s+e.b*i);return n>=.999?`rgb(${c}, ${d}, ${m})`:`rgba(${c}, ${d}, ${m}, ${Number(n.toFixed(3))})`}function we(){try{let t=function(E,I,P){const M=`${I}|${Object.values(P).join("|")}`;if(M!==T){T=M,E.getAttribute("data-st-pw-theme")!==I&&E.setAttribute("data-st-pw-theme",I);for(const[j,J]of Object.entries(P))E.style.getPropertyValue(j)!==J&&E.style.setProperty(j,J)}};const e=document.documentElement;if(!e)return;const a=getComputedStyle(e),n=document.body?getComputedStyle(document.body):a,s=document.querySelector("#PersonaManagement")||document.querySelector(".drawer-content")||document.body,i=s?getComputedStyle(s):n;let c=null;try{c=G()?.powerUserSettings||globalThis.power_user||null}catch{c=globalThis.power_user||null}const d=(...E)=>{for(const I of E){const P=na(I);if(P&&P.a>.04)return P}return null},m=d(a.getPropertyValue("--SmartThemeBlurTintColor"),c?.blur_tint_color,i?.backgroundColor,a.getPropertyValue("--SmartThemeChatTintColor"),c?.chat_tint_color,n?.backgroundColor)||{r:28,g:30,b:38,a:.95},u=d(a.getPropertyValue("--SmartThemeChatTintColor"),c?.chat_tint_color,m)||m,o=d(a.getPropertyValue("--SmartThemeBodyColor"),c?.main_text_color,i?.color,n?.color)||{r:230,g:233,b:240,a:1},l=d(a.getPropertyValue("--SmartThemeEmColor"),c?.italics_text_color,o)||o,p=d(a.getPropertyValue("--SmartThemeQuoteColor"),c?.quote_text_color,a.getPropertyValue("--SmartThemeUnderlinedColor"),c?.underlined_text_color,a.getPropertyValue("--SmartThemeEmColor"),c?.italics_text_color)||{r:96,g:165,b:250,a:1},w=ee(m),v=ee(u),f=ee(o),h=w>.48||v>.52||f<.36,g=document.querySelector("#PersonaManagement select.text_pole:not(.st-pw-sort-select)")||document.querySelector("#persona_connections_filter")||document.querySelector("select.text_pole"),b=g?na(getComputedStyle(g).backgroundColor):null,_={r:255,g:255,b:255},$={r:30,g:41,b:59},A=p;let T="";if(h){const E=w>.42?m:{r:236,g:240,b:246},I=v>.45?u:E,P=ee(A)>.85?{r:Math.max(55,Math.min(165,E.r-75)),g:Math.max(70,Math.min(175,E.g-65)),b:Math.max(95,Math.min(195,E.b-45))}:A,M=b&&b.a>.15&&ee(b)>.55?H(b,_,.7,.94):H(_,I,.88,.94);t(e,"light",{"--st-pw-base-tint":H(E,_,.78,.96),"--st-pw-chat-tint":H(I,_,.82,.95),"--st-pw-text":H(o,$,.85,1),"--st-pw-em":H(l,P,.7,1),"--st-pw-accent":H(P,$,.88,1),"--st-pw-dialog-bg":H(E,_,.65,.97),"--st-pw-card-bg":H(_,E,.72,.86),"--st-pw-card-inner-bg":H(_,I,.82,.88),"--st-pw-header-bg":H(_,P,.84,.88),"--st-pw-parent-header-bg":H(_,P,.77,.92),"--st-pw-subfolder-bg":H(_,E,.8,.88),"--st-pw-input-bg":M,"--st-pw-pill-bg":H(_,P,.89,.88),"--st-pw-pill-active-bg":H(_,P,.73,.96),"--st-pw-btn-bg":H(_,E,.78,.9),"--st-pw-hover-bg":H(_,P,.82,.92),"--st-pw-selected-bg":H(_,P,.76,.95),"--st-pw-badge-bg":H(_,P,.83,.85),"--st-pw-border":H(P,o,.62,.25),"--st-pw-border-subtle":H(P,o,.55,.16),"--st-pw-border-strong":H(P,o,.75,.52),"--st-pw-shadow":"0 10px 30px rgba(15, 23, 42, 0.14)"})}else t(e,"dark",{"--st-pw-base-tint":H(m,A,.92,.96),"--st-pw-chat-tint":H(u,A,.92,.94),"--st-pw-text":H(o,_,.92,1),"--st-pw-em":H(l,A,.78,1),"--st-pw-accent":H(A,_,.9,1),"--st-pw-dialog-bg":H(m,A,.91,.97),"--st-pw-card-bg":H(u,A,.88,.72),"--st-pw-card-inner-bg":H(m,A,.92,.58),"--st-pw-header-bg":H(m,A,.82,.82),"--st-pw-parent-header-bg":H(m,A,.75,.88),"--st-pw-subfolder-bg":H(u,A,.9,.68),"--st-pw-input-bg":H(m,A,.92,.78),"--st-pw-pill-bg":H(u,A,.86,.76),"--st-pw-pill-active-bg":H(m,A,.68,.9),"--st-pw-btn-bg":H(u,A,.86,.78),"--st-pw-hover-bg":H(m,A,.76,.84),"--st-pw-selected-bg":H(m,A,.72,.88),"--st-pw-badge-bg":H(m,A,.74,.65),"--st-pw-border":H(A,_,.65,.24),"--st-pw-border-subtle":H(A,_,.55,.15),"--st-pw-border-strong":H(A,_,.8,.56),"--st-pw-shadow":"0 12px 38px rgba(0, 0, 0, 0.58)"})}catch(t){console.warn(`[${X}] 同步宿主主题配色跳过:`,t)}}function Qa(){try{lastAppliedPaletteSig="";const t=document.documentElement;if(!t)return;t.removeAttribute("data-st-pw-theme");for(const e of Ka)t.style.removeProperty(e)}catch{}}function oa(){we();let t=0;const e=()=>{t||(t=window.setTimeout(()=>{t=0,we()},180))},a=new MutationObserver(e);document.documentElement&&a.observe(document.documentElement,{attributes:!0,attributeFilter:["class","data-theme"]}),document.body&&a.observe(document.body,{attributes:!0,attributeFilter:["class"]}),r.disposers.push(()=>{t&&clearTimeout(t),a.disconnect()})}function It(t){const e=String(t??"").trim();if(!e)return"";const a=e.split("/").map(n=>n.trim()).filter(Boolean);return a.length===0?"":a.length===1?a[0]:`${a[0]}/${a.slice(1).join("·")}`}function at(t){const e=It(t),a=e.indexOf("/");return a>0&&a<e.length-1?{fullName:e,parent:e.slice(0,a),child:e.slice(a+1),isSubgroup:!0}:{fullName:e,parent:e,child:"",isSubgroup:!1}}function ae(t){const e=new Map;for(const s of t){const i=at(s.name);i.isSubgroup&&e.set(i.parent,(e.get(i.parent)||0)+1)}const a=[],n=new Map;for(const s of t){const i=at(s.name),c=(e.get(i.parent)||0)>0;if(!i.isSubgroup&&!c){a.push({kind:"leaf",key:s.name,sectionId:s.id,group:s,uniqueCount:s.members.length});continue}let d=n.get(i.parent);d||(d={kind:"parent",key:i.parent,parentName:i.parent,sectionId:`gparent:${i.parent}`,directGroup:null,children:[],uniqueMemberIds:new Set,uniqueCount:0},n.set(i.parent,d),a.push(d));for(const m of s.members)d.uniqueMemberIds.add(m.avatarId);d.uniqueCount=d.uniqueMemberIds.size,i.isSubgroup?d.children.push({childName:i.child,group:s}):d.directGroup=s}return a}function Ya(t){const e=[],a=new Set,n=s=>{const i=at(s);!i.parent||a.has(i.parent)||(a.add(i.parent),e.push(i.parent))};for(const s of t?.groups||[])n(s);for(const s of Object.values(t?.profiles||{}))for(const i of rt(s))n(i);return e}function Te(t){if(!(t instanceof Map)||t.size===0)return!1;const e=V(),a=i=>t.has(i)?t.get(i):i,n=[],s=new Set;for(const i of e.groups||[]){const c=It(a(i));c&&!s.has(c)&&(s.add(c),n.push(c))}for(const i of t.values()){const c=It(i);c&&!s.has(c)&&(s.add(c),n.push(c))}e.groups=n;for(const i of Object.values(e.profiles||{})){if(!i||typeof i!="object")continue;const c=rt(i);c.some(d=>t.has(d))&&Dt(i,c.map(a))}if(r.activeFilter.startsWith("group:")){const i=r.activeFilter.slice(6);if(t.has(i)){const c=It(t.get(i)),d=at(i),m=at(c);!d.isSubgroup&&m.isSubgroup?r.activeFilter=`gparent:${m.parent}`:c&&(r.activeFilter=`group:${c}`)}}for(const i of t.values()){const c=at(i);c.isSubgroup&&r.collapsedSections.delete(`gparent:${c.parent}`),c.fullName&&r.collapsedSections.delete(`group:${c.fullName}`)}return!0}function ia(t,e=""){const a=[],n=new Set,s=i=>{const c=It(i);!c||n.has(c)||(n.add(c),a.push(c))};if(Array.isArray(t))for(const i of t)s(i);else typeof e=="string"&&e.trim()&&s(e);return a}function rt(t){return!t||typeof t!="object"?[]:ia(t.groups,t.group)}function Dt(t,e){if(!t||typeof t!="object")return[];const a=ia(Array.isArray(e)?e:[e]);return t.groups=a,t.group=a[0]||"",a}function xe(t,e){const a=String(e??"").trim();return a?rt(t).includes(a):!1}function zt(t,e){const a=String(e??"").trim();if(!a||!t)return rt(t);const n=rt(t);return n.includes(a)||n.push(a),Dt(t,n)}function se(t,e){const a=String(e??"").trim();if(!a||!t)return rt(t);const n=rt(t).filter(s=>s!==a);return Dt(t,n)}function la(t,{excludeGroup:e="",maxVisible:a=1}={}){const n=rt(t),s=e?n.filter(m=>m!==e):n;if(s.length===0)return"";const i=s.slice(0,a),c=s.length-i.length,d=e?"也在:":"";return i.map(m=>`<span class="st-pw-tiny-tag" title="所属分组：${y(n.join(" / "))}">${d}${C(m)}</span>`).join("")+(c>0?`<span class="st-pw-tiny-tag" title="所属分组：${y(n.join(" / "))}">+${c}组</span>`:"")}function ot(t){const e=V();e.profiles[t]||(e.profiles[t]={favorite:!1,group:"",groups:[],tags:[],boundCharacters:[],note:"",extraWorldbooks:[],traits:[],presets:[],activePresetId:"",lastUsedAt:0,usageStats:{chats:{},extraLiveMs:0}});const a=e.profiles[t];return typeof a.favorite!="boolean"&&(a.favorite=!1),typeof a.group!="string"&&(a.group=""),Dt(a,Array.isArray(a.groups)?a.groups:a.group?[a.group]:[]),Array.isArray(a.tags)||(a.tags=[]),Array.isArray(a.boundCharacters)||(a.boundCharacters=[]),typeof a.note!="string"&&(a.note=""),Array.isArray(a.extraWorldbooks)||(a.extraWorldbooks=[]),Array.isArray(a.traits)||(a.traits=[]),Array.isArray(a.presets)||(a.presets=[]),typeof a.activePresetId!="string"&&(a.activePresetId=""),typeof a.lastUsedAt!="number"&&(a.lastUsedAt=0),(!a.usageStats||typeof a.usageStats!="object")&&(a.usageStats={chats:{},extraLiveMs:0}),(!a.usageStats.chats||typeof a.usageStats.chats!="object")&&(a.usageStats.chats={}),typeof a.usageStats.extraLiveMs!="number"&&(a.usageStats.extraLiveMs=0),a}function Pe(t){const e=Math.max(0,Number(t)||0);return e<=0?"0分":e<6e4?"<1分":e<36e5?`${Math.round(e/6e4)}分`:`${(e/36e5).toFixed(1).replace(/\.0$/,"")}h`}function qe(t){const e=Math.max(0,Number(t)||0);if(e<=0)return"0 分";if(e<6e4)return`${Math.max(1,Math.round(e/1e3))} 秒`;const a=Math.floor(e/6e4);if(a<60){const i=Math.round(e%6e4/1e3);return i>0?`${a} 分 ${i} 秒`:`${a} 分钟`}const n=Math.floor(a/60),s=a%60;return s>0?`${n} 小时 ${s} 分`:`${n} 小时`}function Ut(t){const e=ot(t),a=Object.values(e.usageStats?.chats||{}).filter(o=>o&&typeof o=="object"&&o.charName),n=new Map;let s=0,i=0,c=0,d=Math.max(0,Number(e.usageStats?.extraLiveMs)||0),m=0;for(const o of a){s++;const l=Math.max(0,Number(o.userMsgs)||0),p=Math.max(0,Number(o.aiMsgs)||0),w=Math.max(0,Number(o.durationMs)||0),v=Math.max(0,Number(o.lastChatAt)||0);i+=l,c+=p,d+=w,v>m&&(m=v);const f=String(o.charName).trim().toLowerCase();n.has(f)||n.set(f,{charName:o.charName,charAvatar:o.charAvatar||"",chatCount:0,userMsgs:0,aiMsgs:0,durationMs:0,lastChatAt:0});const h=n.get(f);h.chatCount++,h.userMsgs+=l,h.aiMsgs+=p,h.durationMs+=w,v>h.lastChatAt&&(h.lastChatAt=v)}const u=[...n.values()].sort((o,l)=>l.durationMs-o.durationMs||l.chatCount-o.chatCount);return{charCount:u.length,chatCount:s,userMsgs:i,aiMsgs:c,totalMsgs:i+c,durationMs:d,lastChatAt:m,byCharacter:u}}function wt(){try{const t=V();t.collapsedSections=[...r.collapsedSections],q()}catch{}}function kt(t){try{const e=V();return Array.isArray(e.collapsedRightBlocks)&&e.collapsedRightBlocks.includes(t)}catch{return!1}}function Xa(t){if(!t)return;const e=V();Array.isArray(e.collapsedRightBlocks)||(e.collapsedRightBlocks=[]);const a=e.collapsedRightBlocks.indexOf(t);a!==-1?e.collapsedRightBlocks.splice(a,1):e.collapsedRightBlocks.push(t),q(),N()}function lt(t,e="default"){if(!Array.isArray(t)||t.length<=1||!e||e==="default")return t;const a=new Map,n=s=>(a.has(s.avatarId)||a.set(s.avatarId,Ut(s.avatarId)),a.get(s.avatarId));return[...t].sort((s,i)=>{if(e==="fav"){const c=!!s.meta?.favorite,d=!!i.meta?.favorite;if(c!==d)return c?-1:1}else if(e==="recent"){const c=n(s),d=n(i),m=Math.max(Number(s.meta?.lastUsedAt)||0,c.lastChatAt||0,s.isActive?1:0),u=Math.max(Number(i.meta?.lastUsedAt)||0,d.lastChatAt||0,i.isActive?1:0);if(u!==m)return u-m}else if(e==="duration"){const c=n(s),d=n(i);if(d.durationMs!==c.durationMs)return d.durationMs-c.durationMs;if(d.chatCount!==c.chatCount)return d.chatCount-c.chatCount}else if(e==="chats"){const c=n(s),d=n(i);if(d.chatCount!==c.chatCount)return d.chatCount-c.chatCount;if(d.charCount!==c.charCount)return d.charCount-c.charCount;if(d.durationMs!==c.durationMs)return d.durationMs-c.durationMs}else if(e==="name")return String(s.name||"").localeCompare(String(i.name||""),"zh-CN",{numeric:!0,sensitivity:"base"});return 0})}function ca(t){const e=[...new Set((t.groups||[]).map(a=>It(a)).filter(Boolean))];for(const a of Object.values(t.profiles||{}))for(const n of rt(a))n&&!e.includes(n)&&e.push(n);return e}function Za(t,e){const a=It(t);if(!a)return;const n=V(),s=ca(n),i=at(a);if(i.isSubgroup){const c=[];for(let u=0;u<s.length;u++){const o=at(s[u]);o.isSubgroup&&o.parent===i.parent&&c.push(u)}const d=c.findIndex(u=>s[u]===a);if(d===-1)return;const m=c.map(u=>s[u]);if(e==="top"&&d>0)m.splice(d,1),m.unshift(a);else if(e==="up"&&d>0)[m[d-1],m[d]]=[m[d],m[d-1]];else if(e==="down"&&d<m.length-1)[m[d+1],m[d]]=[m[d],m[d+1]];else return;c.forEach((u,o)=>{s[u]=m[o]}),n.groups=s,N(),q(),O();return}da(a,e)}function da(t,e){const a=String(t||"").trim();if(!a)return;const n=V(),s=ca(n),i=[],c=new Map;for(const m of s){const u=at(m).parent;let o=c.get(u);o||(o={key:u,items:[]},c.set(u,o),i.push(o)),o.items.push(m)}const d=i.findIndex(m=>m.key===a);if(d!==-1){if(e==="top"&&d>0){const[m]=i.splice(d,1);i.unshift(m)}else if(e==="up"&&d>0)[i[d-1],i[d]]=[i[d],i[d-1]];else if(e==="down"&&d<i.length-1)[i[d+1],i[d]]=[i[d],i[d+1]];else return;n.groups=i.flatMap(m=>m.items),N(),q(),O()}}const pa=new Set(["","unused","system","assistant","{{user}}","<user>"]);function Me(t){if(t==null||t==="")return 0;if(typeof t=="number"&&Number.isFinite(t)&&t>0)return t<1e11?Math.round(t*1e3):t;const e=String(t).trim();if(!e)return 0;if(/^\d{10,13}$/.test(e)){const c=Number(e);if(Number.isFinite(c)&&c>0)return c<1e11?c*1e3:c}const a=Date.parse(e);if(Number.isFinite(a)&&a>0)return a;const n=e.replace(/(\d)(am|pm)\b/i,"$1 $2");if(n!==e){const c=Date.parse(n);if(Number.isFinite(c)&&c>0)return c}const s=e.match(/(\d{4})[-/](\d{1,2})[-/](\d{1,2})\s*@?\s*(\d{1,2})h\s*(\d{1,2})m(?:\s*(\d{1,2})s)?/i);if(s)return new Date(Number(s[1]),Number(s[2])-1,Number(s[3]),Number(s[4]),Number(s[5]),Number(s[6]||0)).getTime();const i=e.match(/(\d{4})年(\d{1,2})月(\d{1,2})日\s*(\d{1,2}):(\d{1,2})(?::(\d{1,2}))?/);return i?new Date(Number(i[1]),Number(i[2])-1,Number(i[3]),Number(i[4]),Number(i[5]),Number(i[6]||0)).getTime():0}function Ne(t){let e=String(t||"").trim();if(!e)return"";e=e.replace(/\\/g,"/");const a=e.lastIndexOf("/");a!==-1&&(e=e.slice(a+1));const n=e.indexOf("?");n!==-1&&(e=e.slice(0,n));const s=e.indexOf("#");return s!==-1&&(e=e.slice(0,s)),e.trim()}function ts(t){if(!t||typeof t=="boolean")return"";const e=String(t).trim();if(!e)return"";const a=e.toLowerCase();if(a==="false"||a==="true"||a==="null"||a==="undefined"||a==="unused")return"";if(e.includes("?"))try{const i=new URL(e,globalThis.location?.origin&&globalThis.location.origin!=="null"?globalThis.location.origin:"http://127.0.0.1/"),c=i.searchParams.get("file")||i.searchParams.get("avatar")||"";if(c.trim())return Ne(c)}catch{}let n=e;try{n=decodeURIComponent(e)}catch{}const s=Ne(n);return!s||s.toLowerCase()==="thumbnail"?"":s}function es(t,e,a,n){const s=ts(t)||Ne(t);if(!s)return"";if(e.has(s))return s;const i=s.toLowerCase();if(a.has(i))return a.get(i);const c=i.replace(/\.(png|webp|jpg|jpeg|gif|avif)$/i,"");return c&&n.has(c)?n.get(c):""}function Ue({charName:t,charAvatar:e,chatId:a,headerObj:n,messages:s,allPersonas:i,fallbackAvatarId:c="",unattributedUserFallbackId:d=""}){if(!t||!a||!Array.isArray(s)||s.length===0)return!1;const m=new Map(i.map(U=>[U.avatarId,U])),u=new Map(i.map(U=>[U.avatarId.toLowerCase(),U.avatarId])),o=new Map;for(const U of i){const K=U.avatarId.toLowerCase().replace(/\.(png|webp|jpg|jpeg|gif|avif)$/i,"");K&&!o.has(K)&&o.set(K,U.avatarId)}const l=U=>es(U,m,u,o),p=U=>{const K=String(U||"").trim().toLowerCase();if(!K||pa.has(K))return null;let nt=i.filter(st=>st.name.trim().toLowerCase()===K);return nt.length===0&&(nt=i.filter(st=>st.title&&st.title.trim().toLowerCase()===K)),nt.length===0?null:nt.length===1?nt[0].avatarId:(nt.find(st=>st.meta.boundCharacters.some(L=>L.toLowerCase()===t.toLowerCase()))||nt[0]).avatarId},w=l(c),v=l(d),f=n?.chat_metadata||{};let h="";const g=l(f?.luker_last_user_persona?.avatar),b=l(f?.persona||f?.user_avatar||f?.tainted_persona);g?h=g:b?h=b:f?.luker_last_user_persona?.name?h=p(f.luker_last_user_persona.name)||"":n?.user_name&&!pa.has(String(n.user_name).trim().toLowerCase())&&(h=p(n.user_name)||"");const _=[];let $=0,A=0,T=0,E=0;const I=new Map;for(const U of s){if(!U||typeof U!="object"||U.is_system)continue;const K=Me(U.send_date??U.timestamp??U.date);K>0&&(_.push(K),K>E&&(E=K));const nt=Me(U.gen_started??U.extra?.gen_started),st=Me(U.gen_finished??U.extra?.gen_finished);if(nt>0&&st>nt&&st-nt<6e5&&($+=st-nt),U.is_user){A++;let L=l(U.force_avatar)||l(U.extra?.persona||U.persona);!L&&U.name&&(L=p(U.name)||""),L||(L=h||w),L||(String(U.name||"").trim().toLowerCase()==="user"&&m.has("user-default.png")?L="user-default.png":v&&(L=v)),L&&m.has(L)&&I.set(L,(I.get(L)||0)+1)}else T++}if(I.size===0){const U=h||w;U&&m.has(U)&&(A>0||T>0)&&I.set(U,A)}if(I.size===0)return!1;_.sort((U,K)=>U-K);let P=0;if(_.length>=2){for(let U=1;U<_.length;U++){const K=_[U]-_[U-1];K>0&&(P+=K<=10*6e4?K:9e4)}P+=45e3}else(A>0||T>0)&&(P=A*6e4+T*2e4);const M=Math.max(P,$),j=Math.max(1,[...I.values()].reduce((U,K)=>U+K,0)),J=`${e||t}::${a}`;let F=!1;for(const[U,K]of I.entries()){const nt=I.size===1?1:Math.max(.1,K/j),st=ot(U),L=st.usageStats.chats[J],R=Math.round(M*nt),Q=Math.round(T*nt),B=Math.max(L?.durationMs||0,R),_t=E||L?.lastChatAt||Date.now();(!L||L.userMsgs!==K||L.aiMsgs!==Q||B-(L.durationMs||0)>=3e4||L.charName!==t)&&(F=!0),st.usageStats.chats[J]={charName:t,charAvatar:e||"",chatId:a,userMsgs:K,aiMsgs:Q,durationMs:B,lastChatAt:_t}}return F}function ua(t){if(Array.isArray(t))return t;if(t&&typeof t=="object"){if(Array.isArray(t.messages))return t.messages;if(Array.isArray(t.chat))return t.chat}return[]}function Wt(){try{const t=G(),e=Array.isArray(t.chat)?t.chat:[];if(e.length===0)return;let a="",n="",s="";if(t.groupId){const u=(Array.isArray(t.groups)?t.groups:[]).find(l=>String(l?.id)===String(t.groupId));if(!u)return;const o=String(u.name||u.id||"").trim();if(!o)return;a=`${o} (群聊)`,n=String(u.avatar_url||`group:${u.id}`).trim(),s=String(u.chat_id||t.chatId||(typeof t.getCurrentChatId=="function"?t.getCurrentChatId():"")||"").replace(/\.jsonl$/i,"").trim()}else{const u=Lt();if(!u?.name)return;const o=(Array.isArray(t.characters)?t.characters:[])[u.index];a=u.name,n=u.avatar,s=String(t.chatId||o?.chat||(typeof t.getCurrentChatId=="function"?t.getCurrentChatId():"")||"").replace(/\.jsonl$/i,"").trim()}if(!s)return;const i=Z();if(i.length===0)return;const c=pt(),d=t.powerUserSettings||globalThis.power_user||{},m=c||d.default_persona||i[0]?.avatarId||"";Ue({charName:a,charAvatar:n,chatId:s,headerObj:{user_name:t.name1,chat_metadata:t.chatMetadata||globalThis.chat_metadata||{}},messages:e,allPersonas:i,fallbackAvatarId:c,unattributedUserFallbackId:m})&&(N(),q())}catch(t){console.warn(`[${X}] 记录当前聊天统计跳过:`,t)}}async function ma({silent:t=!1}={}){if(!r.isScanningHistory){r.isScanningHistory=!0,t||(r.scanProgressText="准备扫描…",N(),O());try{await ft();const e=G(),a=typeof e.getRequestHeaders=="function"?e.getRequestHeaders():{"Content-Type":"application/json"};let n=Array.isArray(e.characters)?e.characters:[];if(n.length>0)r.cachedHostCharacters=n;else try{const l=await fetch("/api/characters/all",{method:"POST",headers:a,body:JSON.stringify({})});if(l.ok){const p=await l.json();Array.isArray(p)&&p.length>0&&(n=p,r.cachedHostCharacters=p)}}catch{}const s=Array.isArray(e.groups)?e.groups:[],i=Z(),c=e.powerUserSettings||globalThis.power_user||{},d=pt(),m=c.default_persona||d||(i.length===1?i[0].avatarId:"");let u=0,o=0;for(let l=0;l<n.length;l++){const p=n[l],w=String(p?.name||"").trim(),v=String(p?.avatar||"").trim();if(!w||!v)continue;t||(r.scanProgressText=`扫描中 (${l+1}/${n.length})：${w}`,Ct({forceRight:!0}));let f=[];try{const _=await fetch("/api/characters/chats",{method:"POST",headers:a,body:JSON.stringify({avatar_url:v,ch_name:w,metadata:!0})});if(_.ok){const $=await _.json();f=Array.isArray($)?$:Object.values($||{})}}catch{}if(!Array.isArray(f)||f.length===0)continue;let h=!1;const g=i.filter(_=>_.meta.boundCharacters.some($=>$.toLowerCase()===w.toLowerCase())),b=g.length===1?g[0].avatarId:"";for(const _ of f){const $=String(_?.file_name||_?.file_id||"").trim();if(!$)continue;const A=$.replace(/\.jsonl$/i,"");try{const T=await fetch("/api/chats/get",{method:"POST",headers:a,body:JSON.stringify({ch_name:w,file_name:A,avatar_url:v,allow_not_found:!0})});if(!T.ok)continue;const E=ua(await T.json());if(!Array.isArray(E)||E.length===0)continue;const I=E[0],P=I&&typeof I=="object"&&!Object.hasOwn(I,"mes")&&(Object.hasOwn(I,"user_name")||Object.hasOwn(I,"chat_metadata")),M=P?{...I,chat_metadata:{..._?.chat_metadata||{},...I.chat_metadata||{}}}:{chat_metadata:_?.chat_metadata||{}},j=P?E.slice(1):E;if(j.length===0)continue;Ue({charName:w,charAvatar:v,chatId:A,headerObj:M,messages:j,allPersonas:i,fallbackAvatarId:b,unattributedUserFallbackId:b||m})&&(o++,h=!0)}catch{}}h&&u++}for(let l=0;l<s.length;l++){const p=s[l],w=String(p?.name||p?.id||"").trim();if(!w)continue;const v=`${w} (群聊)`,f=String(p?.avatar_url||`group:${p.id}`).trim(),h=new Set;if(p?.chat_id&&h.add(String(p.chat_id).replace(/\.jsonl$/i,"").trim()),Array.isArray(p?.chats))for(const $ of p.chats){const A=String($||"").replace(/\.jsonl$/i,"").trim();A&&h.add(A)}if(h.size===0)continue;const g=i.filter($=>$.meta.boundCharacters.some(A=>A.toLowerCase()===w.toLowerCase())),b=g.length===1?g[0].avatarId:"";let _=!1;for(const $ of h)try{const A=await fetch("/api/chats/group/get",{method:"POST",headers:a,body:JSON.stringify({id:$,allow_not_found:!0})});if(!A.ok)continue;const T=ua(await A.json());if(!Array.isArray(T)||T.length===0)continue;const E=T[0],I=E&&typeof E=="object"&&!Object.hasOwn(E,"mes")&&(Object.hasOwn(E,"user_name")||Object.hasOwn(E,"chat_metadata")),P=I?E:{chat_metadata:{}},M=I?T.slice(1):T;if(M.length===0)continue;Ue({charName:v,charAvatar:f,chatId:$,headerObj:P,messages:M,allPersonas:i,fallbackAvatarId:b,unattributedUserFallbackId:b||m})&&(o++,_=!0)}catch{}_&&u++}if(Wt(),n.length>0||s.length>0){const l=V();l._autoScannedStatsVersion=2}q(),t||globalThis.toastr?.success?.(`历史统计回溯完成：共扫描识别 ${u} 个角色/群聊、${o} 个聊天档`)}catch(e){console.error(`[${X}] 历史聊天扫描异常:`,e),t||globalThis.toastr?.error?.(`扫描出错：${e.message}`)}finally{r.isScanningHistory=!1,r.scanProgressText="",N(),O()}}}function re(t=500){if(!(r.isScanningHistory||r.hasCompletedAutoStatsScan)){if(V()._autoScannedStatsVersion===2){r.hasCompletedAutoStatsScan=!0;return}r.autoStatsScanTimerId||(r.autoStatsScanTimerId=setTimeout(async()=>{if(r.autoStatsScanTimerId=null,!(r.isScanningHistory||r.hasCompletedAutoStatsScan))try{r.hasCompletedAutoStatsScan=!0,await ma({silent:!0})}catch{}},t))}}function ne(){try{const t=G(),e=Array.isArray(t.characters)&&t.characters.length>0?t.characters:r.cachedHostCharacters,a=t.characterId!==void 0&&t.characterId!==null?Number(t.characterId):-1,n=s=>s?typeof t.getThumbnailUrl=="function"?t.getThumbnailUrl("avatar",s):`/characters/${encodeURIComponent(s)}`:"";return e.map((s,i)=>({index:i,name:String(s?.name||"").trim(),avatar:String(s?.avatar||"").trim(),avatarUrl:n(s?.avatar),isCurrent:i===a&&Array.isArray(t.characters)&&t.characters.length>0})).filter(s=>s.name)}catch{return[]}}function Lt(){return ne().find(t=>t.isCurrent)||null}function je(){const t=new Set;try{const a=G();if(typeof a.getWorldInfoNames=="function")for(const n of a.getWorldInfoNames())typeof n=="string"&&n.trim()&&t.add(n.trim())}catch{}if(Array.isArray(r.hostWorldInfoModule?.world_names))for(const a of r.hostWorldInfoModule.world_names)typeof a=="string"&&a.trim()&&t.add(a.trim());if(Array.isArray(globalThis.world_names))for(const a of globalThis.world_names)typeof a=="string"&&a.trim()&&t.add(a.trim());const e=["#world_editor_select option","#persona_description_lorebook option","#character_world option"];for(const a of e)document.querySelectorAll(a).forEach(n=>{const s=(n.textContent||"").trim(),i=(n.value||"").trim();s&&!s.startsWith("---")&&!s.startsWith("Select")&&!s.includes("None")&&!s.includes("无")&&i!==""&&t.add(s)});return[...t].sort((a,n)=>a.localeCompare(n,"zh-CN"))}function pt(){if(typeof r.hostPersonasModule?.user_avatar=="string"&&r.hostPersonasModule.user_avatar.trim())return r.hostPersonasModule.user_avatar.trim();if(typeof globalThis.user_avatar=="string"&&globalThis.user_avatar.trim())return globalThis.user_avatar.trim();const t=document.querySelector("#user_avatar_block .avatar-container.selected[data-avatar-id]");if(t)return t.getAttribute("data-avatar-id")||"";try{const e=G(),a=e.powerUserSettings||globalThis.power_user;if(a?.chat_metadata?.persona)return a.chat_metadata.persona;if(e.chatMetadata?.persona)return e.chatMetadata.persona;if(a?.personas&&typeof a.personas=="object"){const n=Object.entries(a.personas),s=n.find(([c,d])=>{const m=a.persona_descriptions?.[c]?.description??"";return d===e.name1&&m===(a.persona_description??"")});if(s)return s[0];const i=n.find(([c,d])=>d===e.name1);if(i)return i[0]}if(a?.default_persona)return a.default_persona}catch{}return""}function as(){if(!r.personaThumbnailUnsupported)try{const t=document.querySelector("#user_avatar_block .avatar-container[data-avatar-id] img[src]")?.getAttribute("src")||"";t&&t.includes("User Avatars/")&&!t.includes("thumbnail")&&(r.personaThumbnailUnsupported=!0)}catch{}}function jt(t){const e=String(t||"").trim();if(!e)return"img/ai4.png";const a=r.avatarCacheBust.get(e);return`User Avatars/${encodeURIComponent(e)}${a?`?t=${a}`:""}`}function ha(t){const e=String(t||"").trim();if(!e||e==="none")return"";const a=e.match(/url\((['"]?)(.*?)\1\)/i)?.[2]?.trim()||"";return ut(a)?"":a}function ut(t){const e=String(t||"").trim();return!!(!e||e.includes("R0lGODlhAQAB")||e.includes("R0lGODdhAQAB")||e.includes("iVBORw0KGgoAAAANSUhEUgAAAAEAAAAB")||e.startsWith("data:image/")&&e.length<240||e==="about:blank")}function Oe(t){if(!t||typeof t.getAttribute!="function")return"";for(const e of["data-src","data-lazy-src","data-original","data-url","data-echo","data- lazy"]){const a=String(t.getAttribute(e)||"").trim();if(a&&!ut(a))return a}return""}function ba(t){if(typeof t!="string")return!1;const e=t.trim();return!e||e.length>2e6||ut(e)?!1:e.startsWith("https://")||e.startsWith("http://")||e.startsWith("data:image/")||e.startsWith("blob:")||e.startsWith("/user/images/")||e.startsWith("user/images/")||e.startsWith("/assets/")||e.startsWith("assets/")?!0:/\.(png|webp|jpg|jpeg|gif|avif|svg)(\?.*)?$/i.test(e)}function Ot(t,e){const a=String(t||"").trim();if(!a||ut(a)||a.endsWith("img/ai4.png")||a==="img/ai4.png")return!1;if(a.startsWith("blob:")||a.startsWith("data:image/"))return!0;const n=String(e||"").trim(),s=encodeURIComponent(n);try{const i=new URL(a,globalThis.location?.href||"http://127.0.0.1/");if(!(!globalThis.location?.origin||globalThis.location.origin==="null"||i.origin===globalThis.location.origin))return!0;const c=i.pathname||"";if(c.endsWith("/thumbnail")&&i.searchParams.get("type")==="persona"){const d=i.searchParams.get("file")||"";return!!(n&&d&&d!==n)}return c.includes("/User%20Avatars/")||c.includes("/User Avatars/")?!!(n&&!c.endsWith(`/${s}`)&&!c.endsWith(`/${n}`)):!0}catch{return!a.includes("thumbnail?type=persona")&&!a.includes(`User Avatars/${s}`)&&!a.includes(`User Avatars/${n}`)}}function ss(t){const e=String(t||"").trim();return!e||e.startsWith("blob:")||ut(e)?!1:e.startsWith("data:image/")?e.length<=48e3:!0}function rs(){r.avatarCacheSaveTimer&&clearTimeout(r.avatarCacheSaveTimer),r.avatarCacheSaveTimer=setTimeout(()=>{r.avatarCacheSaveTimer=null,q()},1500)}function Gt(t,e){const a=String(t||"").trim(),n=String(e||"").trim();if(!a||!n||ut(n))return!1;const s=r.resolvedExternalAvatars.get(a);r.resolvedExternalAvatars.set(a,n),r.whitePlaceholderIds.delete(a);try{const i=V();ss(n)&&i.avatarUrlCache[a]!==n&&(i.avatarUrlCache[a]=n,rs())}catch{}if(s!==n){try{const i=globalThis.CSS?.escape?globalThis.CSS.escape(a):a.replaceAll('"','\\"');document.querySelectorAll(`#st_pw_inline_left_panel img[data-avatar-id="${i}"], #stm_pw_wardrobe_modal img[data-avatar-id="${i}"], #st_pw_native_persona_helper img[data-avatar-id="${i}"]`).forEach(c=>{c.getAttribute("src")!==n&&(c.dataset.triedExt="1",c.classList.remove("st-pw-placeholder-pending"),c.setAttribute("src",n))})}catch{}return!0}return!1}function oe(){let t=0;try{const e=G(),a=e.powerUserSettings||globalThis.power_user||{},n=a.personas&&typeof a.personas=="object"?a.personas:{},s=a.persona_descriptions&&typeof a.persona_descriptions=="object"?a.persona_descriptions:{},i=new Set([...Object.keys(n),...Object.keys(s),...r.diskAvatarSet instanceof Set?[...r.diskAvatarSet]:[]]);if(i.size===0)return 0;const c=u=>{if(ba(u))return u.trim();if(u&&typeof u=="object"&&!Array.isArray(u)){for(const o of["avatarUrl","avatar_url","cloudAvatar","cloud_avatar","customAvatar","custom_avatar","url","src","image","img","icon"])if(ba(u[o]))return u[o].trim()}return""};for(const u of i){const o=s[u];if(!o||typeof o!="object")continue;const l=c(o);l&&Ot(l,u)&&Gt(u,l)&&t++}const d=(u,o=0)=>{if(!u||typeof u!="object"||o>3)return;if(Array.isArray(u)){if(u.length>2e3)return;for(const p of u){if(!p||typeof p!="object")continue;const w=String(p.avatarId||p.avatar||p.id||p.key||p.file||"").trim();if(w&&i.has(w)){const v=c(p);v&&Ot(v,w)&&Gt(w,v)&&t++}}return}const l=Object.entries(u);if(!(l.length>3e3))for(const[p,w]of l){if(i.has(p)){const v=c(w);if(v&&Ot(v,p)){Gt(p,v)&&t++;continue}}w&&typeof w=="object"&&d(w,o+1)}},m=e.extensionSettings||{};for(const[u,o]of Object.entries(m))u===X||!o||typeof o!="object"||d(o,0);if(typeof globalThis.localStorage<"u")for(let u=0;u<globalThis.localStorage.length;u++){const o=globalThis.localStorage.key(u)||"";if(!/avatar|persona|tuchuang|cloud|img|pic|图床|头像|人设/i.test(o)||o.includes(X))continue;const l=globalThis.localStorage.getItem(o)||"";if(!(!l||l.length>2e6||l[0]!=="{"&&l[0]!=="["))try{d(JSON.parse(l),0)}catch{}}}catch{}return t}function fa(t){try{if(!(t instanceof HTMLImageElement)||!t.complete)return!1;const e=t.naturalWidth||0,a=t.naturalHeight||0;if(e===0||a===0)return!1;if(e<=4&&a<=4)return!0;if(!r._probeCanvas&&typeof document.createElement=="function"){const p=document.createElement("canvas");typeof p.getContext=="function"&&(p.width=6,p.height=6,r._probeCanvas=p)}const n=r._probeCanvas?.getContext?.("2d",{willReadFrequently:!0});if(!n)return!1;n.clearRect(0,0,6,6),n.drawImage(t,0,0,6,6);const s=n.getImageData(0,0,6,6).data;let i=255,c=0,d=255,m=0,u=255,o=0,l=255;for(let p=0;p<s.length;p+=4){const w=s[p],v=s[p+1],f=s[p+2],h=s[p+3];w<i&&(i=w),w>c&&(c=w),v<d&&(d=v),v>m&&(m=v),f<u&&(u=f),f>o&&(o=f),h<l&&(l=h)}return l===0&&c===0&&m===0&&o===0||l>=240&&i>=235&&d>=235&&u>=235&&c-i<=6&&m-d<=6&&o-u<=6}catch{return!1}}function ie(){let t=0;try{const e=document.querySelector("#user_avatar_block");if(!e)return 0;e.querySelectorAll(".avatar-container[data-avatar-id]").forEach(a=>{const n=a.getAttribute("data-avatar-id")?.trim();if(!n)return;const s=a.querySelector(".avatar"),i=a.querySelectorAll("img");for(const c of i){const d=Oe(c),m=[d,c.getAttribute("src"),c.currentSrc];for(const o of m){const l=String(o||"").trim();if(!(!l||ut(l))&&Ot(l,n)){Gt(n,l)&&t++;return}}const u=String(d||c.currentSrc||c.getAttribute("src")||"").trim();if(u&&!ut(u)&&r.whitePlaceholderIds.has(n)&&(d||c.complete&&c.naturalWidth>4&&!fa(c))){r.whitePlaceholderIds.delete(n),r.avatarCacheBust.set(n,Date.now()),Gt(n,`${u}${u.includes("?")?"&":"?"}t=${Date.now()}`),t++;return}}for(const c of[s,a]){if(!c)continue;const d=ha(c.style?.backgroundImage);if(d&&Ot(d,n)){Gt(n,d)&&t++;return}}})}catch{}return t}function ge(t){t&&(t.classList?.remove?.("st-pw-left-taken","st-pw-harvesting-col"),Array.from(t.children||[]).forEach(e=>{!e||!e.style||e.dataset?.stPwHiddenNative==="1"&&(delete e.dataset.stPwHiddenNative,e.style.removeProperty?.("display"),e.style.removeProperty?.("position"),e.style.removeProperty?.("left"),e.style.removeProperty?.("top"),e.style.removeProperty?.("width"),e.style.removeProperty?.("height"),e.style.removeProperty?.("overflow"),e.style.removeProperty?.("opacity"),e.style.removeProperty?.("pointer-events"),e.style.removeProperty?.("clip-path"),e.style.removeProperty?.("z-index"))}))}function Re(t){if(t){if(!V().enhanceNativePersonaPanel||r.useRawNativeLeftList){ge(t);return}t.classList?.add?.("st-pw-left-taken"),r.isHarvestingAvatars?t.classList?.add?.("st-pw-harvesting-col"):t.classList?.remove?.("st-pw-harvesting-col"),Array.from(t.children||[]).forEach(e=>{!e||!e.style||e.id==="st_pw_inline_left_panel"||e.id==="form_upload_avatar"||(e.dataset&&(e.dataset.stPwHiddenNative="1"),r.isHarvestingAvatars&&e.id==="user_avatar_block"?(e.style.removeProperty?.("display"),e.style.setProperty?.("position","fixed","important"),e.style.setProperty?.("left","0","important"),e.style.setProperty?.("top","0","important"),e.style.setProperty?.("width","1px","important"),e.style.setProperty?.("height","1px","important"),e.style.setProperty?.("overflow","hidden","important"),e.style.setProperty?.("opacity","0.0001","important"),e.style.setProperty?.("pointer-events","none","important"),e.style.setProperty?.("clip-path","inset(50%)","important"),e.style.setProperty?.("z-index","-9999","important")):e.style.setProperty?.("display","none","important"))})}}async function De({manual:t=!1}={}){if(oe(),ie(),r.isHarvestingAvatars||!t&&r.hasCompletedFullHarvestThisSession&&r.whitePlaceholderIds.size===0)return;r.isHarvestingAvatars=!0,r.hasCompletedFullHarvestThisSession=!0;const e=r.resolvedExternalAvatars.size,a=document.querySelector("#PersonaManagement"),n=document.querySelector("#PersonaManagement .persona_management_left_column"),s=!!(a&&a.classList.contains("closedDrawer"));s&&a.classList.add("st-pw-harvesting-drawer"),Re(n);try{await yt();const i=G().accountStorage||globalThis.localStorage,c="Personas_PerPage",d=i?.getItem?.(c)??null;if(!r.useRawNativeLeftList&&typeof r.hostPersonasModule?.getUserAvatars=="function")try{i?.setItem?.(c,"1000"),await r.hostPersonasModule.getUserAvatars(!0,pt())}catch(m){console.warn(`[${X}] 唤醒原生 getUserAvatars 采集跳过:`,m)}finally{d!=null?i?.setItem?.(c,String(d)):i?.removeItem?.(c)}for(const m of[120,450,1100,2400])await new Promise(u=>setTimeout(u,m)),oe(),ie()}finally{s&&a&&a.classList.remove("st-pw-harvesting-drawer"),r.isHarvestingAvatars=!1,Re(n)}if(t){const i=Math.max(0,r.resolvedExternalAvatars.size-e);N(),O(),globalThis.toastr?.success?.(i>0?`已同步捕获 ${i} 个云端/美化头像（共缓存 ${r.resolvedExternalAvatars.size} 个）`:"已同步刷新人设与头像列表")}}function We(t=220){r.isHarvestingAvatars||r.hasCompletedFullHarvestThisSession||r.harvestTimerId||(r.harvestTimerId=setTimeout(()=>{r.harvestTimerId=null,De({manual:!1})},t))}function ns(){if(typeof MutationObserver>"u")return;const t=document.querySelector("#PersonaManagement");if(!t)return;let e=null;const a=()=>{e&&clearTimeout(e),e=setTimeout(()=>{e=null,ie()>0&&!r.hasCompletedFullHarvestThisSession&&We(180)},80)},n=new MutationObserver(s=>{let i=!1,c=!1;const d=document.querySelector("#user_avatar_block");for(const m of s)m.target===t&&m.attributeName==="class"?t.classList.contains("openDrawer")&&(i=!0):d&&(m.target===d||d.contains(m.target))&&(c=!0);i?(Ct(),a()):c&&a()});n.observe(t,{attributes:!0,attributeFilter:["class","src","style","data-src","data-lazy-src"],childList:!0,subtree:!0}),r.disposers.push(()=>{e&&clearTimeout(e),n.disconnect()})}function ve(t){const e=String(t||"").trim();if(!e)return"img/ai4.png";as();const a=r.avatarCacheBust.get(e);if(!a){const n=r.resolvedExternalAvatars.get(e);if(n&&!ut(n))return n;try{const s=globalThis.CSS?.escape?globalThis.CSS.escape(e):e.replaceAll('"','\\"'),i=document.querySelector(`#user_avatar_block .avatar-container[data-avatar-id="${s}"]`);if(i){const c=i.querySelector("img"),d=Oe(c);if(d)return Ot(d,e)&&r.resolvedExternalAvatars.set(e,d),d;const m=c?.getAttribute("src")?.trim()||"";if(m&&!ut(m))return Ot(m,e)&&r.resolvedExternalAvatars.set(e,m),m;const u=ha(i.querySelector(".avatar")?.style?.backgroundImage||i.style?.backgroundImage);if(u&&Ot(u,e))return r.resolvedExternalAvatars.set(e,u),u}}catch{}try{const s=V().avatarUrlCache?.[e];if(s&&!ut(s))return s}catch{}}if(!r.personaThumbnailUnsupported)try{const n=G();if(typeof n.getThumbnailUrl=="function"){const s=n.getThumbnailUrl("persona",e);return a?`${s}${s.includes("?")?"&":"?"}t=${a}`:s}}catch{}return jt(e)}function Rt(t){!t||t.dataset.avatarErrBound==="1"||(t.dataset.avatarErrBound="1",t.addEventListener("load",e=>{const a=e.target;if(!(a instanceof HTMLImageElement))return;const n=a.getAttribute("data-avatar-id");if(!n)return;const s=a.getAttribute("src")||"";if(s.endsWith("img/ai4.png")){a.classList.remove("st-pw-placeholder-pending");return}if(ut(s)){const i=Oe(a)||a.getAttribute("data-real-src")||"";if(i&&!ut(i)&&!a.dataset.restoredRealSrc){a.dataset.restoredRealSrc="1",a.classList.remove("b-lazy","lazyload"),a.classList.add("b-loaded","loaded"),a.setAttribute("data-loaded","true"),a.setAttribute("src",i);return}}if(fa(a)){const i=r.resolvedExternalAvatars.get(n)||V().avatarUrlCache?.[n]||"";if(i&&i!==s&&!a.dataset.triedExt){a.dataset.triedExt="1",a.setAttribute("src",i);return}const c=a.getAttribute("data-fallback-src")||jt(n);if(!a.dataset.triedDirect&&s!==c&&s.includes("thumbnail")){a.dataset.triedDirect="1",a.setAttribute("src",c);return}a.classList.add("st-pw-placeholder-pending"),r.whitePlaceholderIds.add(n),We(150)}else a.classList.remove("st-pw-placeholder-pending"),r.whitePlaceholderIds.delete(n)},!0),t.addEventListener("error",e=>{const a=e.target;if(!(a instanceof HTMLImageElement))return;const n=a.getAttribute("data-avatar-id");if(!n)return;const s=a.getAttribute("src")||"",i=a.getAttribute("data-fallback-src")||jt(n);try{const c=V();c.avatarUrlCache?.[n]===s&&(delete c.avatarUrlCache[n],r.resolvedExternalAvatars.delete(n),r.hasCompletedFullHarvestThisSession=!1,We(250))}catch{}if(!a.dataset.triedDirect&&s!==i){a.dataset.triedDirect="1",s.includes("thumbnail")&&s.includes("persona")&&(r.personaThumbnailUnsupported=!0,document.querySelectorAll("img[data-avatar-id][data-fallback-src]").forEach(c=>{const d=c.getAttribute("src")||"",m=c.getAttribute("data-fallback-src")||"";c!==a&&!c.dataset.triedDirect&&m&&d.includes("thumbnail")&&d.includes("persona")&&(c.dataset.triedDirect="1",c.setAttribute("src",m))})),a.setAttribute("src",i);return}a.dataset.triedDefault||(a.dataset.triedDefault="1",a.classList.remove("st-pw-placeholder-pending"),a.setAttribute("src","img/ai4.png"))},!0))}async function Fe({targetAvatarId:t=""}={}){if(t){const a=document.querySelector("#avatar_upload_overwrite"),n=document.querySelector("#avatar_upload_file");if(a&&n){a.value=t,n.click();return}pt()!==t&&await de(t,{allowChatAutoLock:!1});const s=document.querySelector("#persona_set_image_button");if(s){s.click();return}return}const e=document.querySelector("#user_avatar_block .avatar_upload");if(e)e.click();else{const a=document.querySelector("#avatar_upload_overwrite");a&&(a.value=""),document.querySelector("#avatar_upload_file")?.click()}}function le(t){if(!t||typeof t!="object")return[];if(typeof r.hostPersonasModule?.getDedicatedPersonaEntriesFromCharacter=="function")try{const a=r.hostPersonasModule.getDedicatedPersonaEntriesFromCharacter(t);if(Array.isArray(a))return a}catch{}const e=t?.data?.extensions?.luker?.dedicated_personas;if(Array.isArray(e))return e;if(typeof t?.json_data=="string"&&t.json_data.trim())try{const a=JSON.parse(t.json_data)?.data?.extensions?.luker?.dedicated_personas;if(Array.isArray(a))return a}catch{}return[]}function Z(){let t=null;try{t=G()}catch{}const e=t?.powerUserSettings||globalThis.power_user||{},a=e.personas&&typeof e.personas=="object"?e.personas:{},n=e.persona_descriptions&&typeof e.persona_descriptions=="object"?e.persona_descriptions:{},s=Array.isArray(t?.characters)&&t.characters.length>0?t.characters:r.cachedHostCharacters,i=ne(),c=new Map(i.map(g=>[g.avatar,g])),d=new Map(i.map(g=>[g.name.toLowerCase(),g])),m=Array.isArray(t?.groups)?t.groups:[],u=new Map(m.map(g=>[String(g.id),String(g.name||g.id)])),o=pt(),l=new Map,p=r.diskAvatarFetched&&r.diskAvatarSet instanceof Set&&r.diskAvatarSet.size>0;let w=0,v=0;for(const[g,b]of Object.entries(a)){const _=String(g||"").trim();if(!_)continue;const $=_===o;if(p&&!r.diskAvatarSet.has(_)&&!$){w++;continue}const A=n[_]||{},T=String(A.lorebook||$&&e.persona_description_lorebook||""),E=Array.isArray(A.connections)?A.connections:[];l.set(_,{avatarId:_,name:String(b||_),description:String(A.description??($?e.persona_description??"":"")),lorebook:T,position:A.position,depth:A.depth,role:A.role,title:String(A.title??""),connections:E,lukerDedicatedChars:[],isLukerCharacterOnly:!1,avatarUrl:ve(_),isActive:$})}const f=(g,b,_)=>{if(l.has(g))return l.get(g);const $=String(b||"").trim().toLowerCase(),A=String(_||"").trim();if(!$)return null;for(const T of l.values())if(T.name.trim().toLowerCase()===$&&T.description.trim()===A)return T;for(const T of l.values())if(T.name.trim().toLowerCase()===$&&(!A||!T.description.trim()))return T;return null};for(const g of s){const b=String(g?.name||"").trim(),_=String(g?.avatar||"").trim();if(!b)continue;const $=le(g);for(const A of $){const T=String(A?.avatar||"").trim(),E=String(A?.name||T).trim();if(!T&&!E)continue;const I=String(A?.description??""),P=!!(T&&T===o),M=f(T,E,I);if(M)M.avatarId!==T&&v++,M.lukerDedicatedChars.includes(b)||M.lukerDedicatedChars.push(b),!M.description&&I&&(M.description=I),!M.lorebook&&A.lorebook&&(M.lorebook=String(A.lorebook)),P&&(M.isActive=!0);else{const j=T||`luker_dedicated__${b}__${E}.png`;if(p&&T&&!r.diskAvatarSet.has(T)&&!I.trim()&&!P){w++;continue}l.set(j,{avatarId:j,name:E||j,description:String(I||(P?e.persona_description??"":"")),lorebook:String(A.lorebook||P&&e.persona_description_lorebook||""),position:A.position,depth:A.depth,role:A.role,title:String(A.title??""),connections:[],lukerDedicatedChars:[b],lukerCharacterAvatars:_?[_]:[],isLukerCharacterOnly:!0,avatarUrl:ve(j),isActive:P})}}}if(r.lastExcludedOrphanCount=w,r.lastMergedDuplicateCount=v,document.querySelectorAll("#user_avatar_block .avatar-container[data-avatar-id]").forEach(g=>{const b=g.getAttribute("data-avatar-id");if(!b)return;const _=g.querySelector(".ch_name")?.textContent?.trim()||g.getAttribute("title")||b,$=g.querySelector(".ch_description")?.textContent?.trim()||"",A=ve(b),T=g.classList.contains("selected")||b===o,E=n[b]||{};if(!l.has(b))l.set(b,{avatarId:b,name:_,description:String(E.description??$),lorebook:String(E.lorebook??""),title:String(E.title??""),connections:Array.isArray(E.connections)?E.connections:[],lukerDedicatedChars:[],isLukerCharacterOnly:!1,avatarUrl:A,isActive:T});else{const I=l.get(b);T&&(I.isActive=!0),A&&(I.avatarUrl=A)}}),!(typeof r.hostPersonasModule?.getDedicatedPersonaEntriesFromCharacter=="function"||typeof r.hostPersonasModule?.setCharacterDedicatedPersonaEntries=="function")&&p){for(const g of r.diskAvatarSet)if(!l.has(g)){const b=n[g]||{},_=g==="user-default.png"||g===o&&t?.name1?String(t?.name1||"User"):g.replace(/\.(png|webp|jpg|jpeg|gif)$/i,"");l.set(g,{avatarId:g,name:String(a[g]||_),description:String(b.description??(g===o?e.persona_description??"":"")),lorebook:String(b.lorebook??(g===o?e.persona_description_lorebook??"":"")),title:String(b.title??""),connections:Array.isArray(b.connections)?b.connections:[],lukerDedicatedChars:[],isLukerCharacterOnly:!1,avatarUrl:ve(g),isActive:g===o})}}const h=[...l.values()];for(const g of h){const b=ot(g.avatarId),_=new Set(b.boundCharacters.filter(Boolean));for(const $ of g.lukerDedicatedChars||[])$&&_.add($);for(const $ of g.connections)if($?.id){if($.type==="character"){const A=c.get($.id)?.name||String($.id).replace(/\.(png|webp|jpg|jpeg)$/i,"");A&&_.add(A)}else if($.type==="group"){const A=u.get(String($.id));A&&_.add(A)}}b.boundCharacters=[..._],g.meta=b,g.resolvedChars=b.boundCharacters.map($=>{const A=d.get($.toLowerCase());return{name:$,avatar:A?.avatar||"",avatarUrl:A?.avatarUrl||"",isCurrent:!!A?.isCurrent}})}return h}function He(t){return It(String(t||"").replaceAll("/","·"))}function ye(t){const e=new Map;for(const a of t||[]){const n=He(a?.name);if(!n)continue;const s=n.toLowerCase();e.has(s)||e.set(s,{name:n,keyLower:s,members:[]}),e.get(s).members.push(a)}return[...e.values()].filter(a=>a.members.length>=2).sort((a,n)=>n.members.length!==a.members.length?n.members.length-a.members.length:a.name.localeCompare(n.name,"zh-CN"))}function os(t){const e=V(),a=Array.isArray(t)?t:Z(),n=ye(a);if(n.length===0)return{groupCount:0,memberCount:0};const s=[...new Set(e.groups.filter(Boolean))];let i=0,c=0;for(const d of n){const m=s.find(o=>{const l=at(o);return o.toLowerCase()===d.keyLower||l.isSubgroup&&l.child.toLowerCase()===d.keyLower})||d.name;e.groups.includes(m)||e.groups.push(m),Array.isArray(e.excludedAutoSameNames)&&(e.excludedAutoSameNames=e.excludedAutoSameNames.filter(o=>String(o||"").trim().toLowerCase()!==d.keyLower));for(const o of d.members)zt(ot(o.avatarId),m),c++;r.collapsedSections.delete(`group:${m}`);const u=at(m);u.isSubgroup&&r.collapsedSections.delete(`gparent:${u.parent}`),i++}return wt(),N(),q(),{groupCount:i,memberCount:c}}function Vt(t){const e=V(),a=ne(),n=new Map(a.map(v=>[v.name.toLowerCase(),v])),s=Lt(),i=new Map;for(const v of t)for(const f of v.meta.boundCharacters){const h=String(f||"").trim();if(!h)continue;const g=h.toLowerCase();if(!i.has(g)){const b=n.get(g);i.set(g,{id:`char:${h}`,type:"character",name:b?.name||h,avatarUrl:b?.avatarUrl||"",isCurrentChar:!!(s&&s.name.toLowerCase()===g),members:[]})}i.get(g).members.push(v)}const c=[...i.values()].sort((v,f)=>v.isCurrentChar!==f.isCurrentChar?v.isCurrentChar?-1:1:f.members.length!==v.members.length?f.members.length-v.members.length:v.name.localeCompare(f.name,"zh-CN")),d=new Set(e.groups.filter(Boolean));for(const v of t)for(const f of rt(v.meta))d.add(f);const m=ye(t),u=new Map,o=new Map;if(e.autoGroupSameName&&m.length>0){const v=new Set((e.excludedAutoSameNames||[]).map(h=>String(h||"").trim().toLowerCase())),f=[...d];for(const h of m){const g=f.find(b=>{const _=at(b);return b.toLowerCase()===h.keyLower||_.isSubgroup&&_.child.toLowerCase()===h.keyLower});g?(u.set(h.keyLower,g),o.set(g,{bucket:h,isAutoOnly:!1})):v.has(h.keyLower)||(d.add(h.name),u.set(h.keyLower,h.name),o.set(h.name,{bucket:h,isAutoOnly:!0}))}}const l=new Set,p=[...d].map(v=>{const f=o.get(v)||null,h=t.filter(b=>{if(xe(b.meta,v))return!0;if(e.autoGroupSameName){const _=He(b.name).toLowerCase();if(_&&u.get(_)===v)return!0}return!1});for(const b of h)l.add(b.avatarId);const g=h.find(b=>b.isActive)||h[0]||null;return{id:`group:${v}`,type:"group",name:v,isSameNameGroup:!!f,isAutoSameNameOnly:!!f?.isAutoOnly,repAvatarUrl:f&&g?g.avatarUrl:"",members:h}}),w=t.filter(v=>v.meta.boundCharacters.length===0&&!l.has(v.avatarId));return{characterGroups:c,customGroups:p,ungroupedMembers:w,sameNameBuckets:m}}async function Et(t,e,{skipRefresh:a=!1}={}){const n=String(e||"").trim();if(!t||!n)return;const s=ot(t);s.boundCharacters.some(i=>i.toLowerCase()===n.toLowerCase())||s.boundCharacters.push(n);try{const i=G(),c=Array.isArray(i.characters)&&i.characters.length>0?i.characters:r.cachedHostCharacters,d=Lt()?.avatar||"",m=c.filter(l=>String(l?.name||"").trim().toLowerCase()===n.toLowerCase()).sort((l,p)=>l?.avatar===d?-1:p?.avatar===d?1:0),u=i.powerUserSettings||globalThis.power_user;if(u){u.persona_allow_multi_connections=!0;const l=document.querySelector("#persona_allow_multi_connections");l&&(l.checked=!0)}const o=typeof r.hostPersonasModule?.setCharacterDedicatedPersonaEntries=="function";for(const l of m)if(o)le(l).length>0&&Object.values(V().profiles||{}).filter(p=>Array.isArray(p?.boundCharacters)&&p.boundCharacters.some(w=>String(w||"").trim().toLowerCase()===n.toLowerCase())).length>=2&&await r.hostPersonasModule.setCharacterDedicatedPersonaEntries(l.avatar,[],{restoreRemovedToGlobal:!0});else if(l?.avatar&&u){u.persona_descriptions||(u.persona_descriptions={}),u.persona_descriptions[t]||(u.persona_descriptions[t]={description:"",position:0,depth:2,role:0,lorebook:"",title:"",connections:[]}),Array.isArray(u.persona_descriptions[t].connections)||(u.persona_descriptions[t].connections=[]);const p=u.persona_descriptions[t].connections;p.some(w=>w.type==="character"&&w.id===l.avatar)||p.push({type:"character",id:l.avatar})}a||(r.hostPersonasModule?.updatePersonaConnectionsAvatarList?.(),r.hostPersonasModule?.updatePersonaUIStates?.())}catch{}a||(N(),q(),O())}async function Jt(t,e,{skipRefresh:a=!1}={}){const n=String(e||"").trim();if(!t||!n)return;const s=ot(t);s.boundCharacters=s.boundCharacters.filter(i=>i.toLowerCase()!==n.toLowerCase());try{const i=G(),c=Array.isArray(i.characters)&&i.characters.length>0?i.characters:r.cachedHostCharacters,d=Lt()?.avatar||"",m=c.filter(o=>String(o?.name||"").trim().toLowerCase()===n.toLowerCase()).sort((o,l)=>o?.avatar===d?-1:l?.avatar===d?1:0),u=i.powerUserSettings||globalThis.power_user;for(const o of m){if(o?.avatar&&typeof r.hostPersonasModule?.setCharacterDedicatedPersonaEntries=="function"){const l=le(o),p=l.filter(w=>String(w?.avatar||"").trim()!==t);p.length!==l.length&&await r.hostPersonasModule.setCharacterDedicatedPersonaEntries(o.avatar,p,{restoreRemovedToGlobal:!0})}o?.avatar&&Array.isArray(u?.persona_descriptions?.[t]?.connections)&&(u.persona_descriptions[t].connections=u.persona_descriptions[t].connections.filter(l=>!(l.type==="character"&&l.id===o.avatar)))}a||(r.hostPersonasModule?.updatePersonaConnectionsAvatarList?.(),r.hostPersonasModule?.updatePersonaUIStates?.())}catch{}a||(N(),q(),O())}function Kt(){const t=new Set(Z().map(e=>e.avatarId));for(const e of[...r.multiSelectedIds])t.has(e)||r.multiSelectedIds.delete(e);return[...r.multiSelectedIds]}function ce(){const t=r.multiSelectedIds.size,e=t>0;document.querySelectorAll("#st_pw_inline_left_panel .st-pw-persona-item[data-avatar-id], #stm_pw_wardrobe_modal .st-pw-persona-item[data-avatar-id]").forEach(a=>{const n=a.getAttribute("data-avatar-id")||"",s=r.multiSelectedIds.has(n);a.classList.toggle("is-multi-checked",s);const i=a.querySelector(".st-pw-multi-check");i&&i.checked!==s&&(i.checked=s)}),document.querySelectorAll(".st-pw-multi-count-num").forEach(a=>{a.textContent=String(t)}),document.querySelectorAll(".st-pw-toggle-multi-btn").forEach(a=>{r.multiSelectMode?(a.classList.add("is-active-mode"),a.innerHTML=`<i class="fa-solid fa-check-double"></i> 完成${t>0?` (${t})`:""}`):(a.classList.remove("is-active-mode"),a.innerHTML='<i class="fa-solid fa-square-check"></i> 多选')}),document.querySelectorAll(".st-pw-multi-group-select, .st-pw-multi-char-select, .st-pw-multi-book-select, .st-pw-multi-fav-on, .st-pw-multi-fav-off, .st-pw-multi-export, .st-pw-multi-delete, .st-pw-multi-clear").forEach(a=>{a.disabled=!e})}async function is(t){const e=Kt();if(e.length===0)return;const a=V();if(t==="__new__"){xt({mode:"create_group",preselectedIds:e,onSaved:()=>{r.multiSelectedIds.clear(),O()}});return}if(t==="__ungroup__"){for(const s of e)Dt(ot(s),[]);r.multiSelectedIds.clear(),N(),q(),O(),globalThis.toastr?.success?.(`已清空 ${e.length} 个 User 的全部自定义分组`);return}if(String(t||"").startsWith("remove:")){const s=String(t).slice(7).trim();if(!s)return;for(const i of e)se(ot(i),s);r.multiSelectedIds.clear(),N(),q(),O(),globalThis.toastr?.success?.(`已将 ${e.length} 个 User 从分组「${s}」移出`);return}const n=String(t||"").replace(/^add:/,"").trim();if(n){a.groups.includes(n)||a.groups.push(n);for(const s of e)zt(ot(s),n);r.collapsedSections.delete(`group:${n}`),wt(),r.multiSelectedIds.clear(),N(),q(),O(),globalThis.toastr?.success?.(`已将 ${e.length} 个 User 加入分组「${n}」`)}}async function ls(t){const e=Kt();if(e.length===0||!t)return;if(t==="__clear_all_chars__"){if(!await St("批量解绑角色卡",`确定清空所选 ${e.length} 个 User 身上的全部角色连线/绑定吗？`))return;const n=Z(),s=new Map(n.map(i=>[i.avatarId,i]));for(const i of e){const c=[...s.get(i)?.meta?.boundCharacters||[]];for(const m of c)await Jt(i,m,{skipRefresh:!0});const d=ot(i);d.boundCharacters=[];try{const m=G().powerUserSettings||globalThis.power_user;Array.isArray(m?.persona_descriptions?.[i]?.connections)&&(m.persona_descriptions[i].connections=[])}catch{}}r.hostPersonasModule?.updatePersonaConnectionsAvatarList?.(),r.hostPersonasModule?.updatePersonaUIStates?.(),r.multiSelectedIds.clear(),N(),q(),O(),globalThis.toastr?.success?.(`已清空 ${e.length} 个 User 的全部角色绑定`);return}let a=t;if(t==="__custom_char__"){const n=await fe("批量绑定到角色名","",{subtitle:`将选中的 ${e.length} 个 User 绑定到同一角色组`,placeholder:"输入角色名称…"});if(!n||!n.trim())return;a=n.trim()}await yt();for(const n of e)await Et(n,a,{skipRefresh:!0});r.hostPersonasModule?.updatePersonaConnectionsAvatarList?.(),r.hostPersonasModule?.updatePersonaUIStates?.(),r.collapsedSections.delete(`char:${a}`),wt(),r.multiSelectedIds.clear(),N(),q(),O(),globalThis.toastr?.success?.(`已将 ${e.length} 个 User 绑定到角色「${a}」`)}async function cs(t){if(!t)return!1;const e=Z().find(s=>s.avatarId===t),a=[...e?.meta?.boundCharacters||[]];if(a.length===0||!await St("清空绑定角色卡",`确定清空「${e?.name||t}」绑定的全部 ${a.length} 张角色卡吗？`))return!1;await yt();for(const s of a)await Jt(t,s,{skipRefresh:!0});const n=ot(t);n.boundCharacters=[];try{const s=G().powerUserSettings||globalThis.power_user;Array.isArray(s?.persona_descriptions?.[t]?.connections)&&(s.persona_descriptions[t].connections=[])}catch{}return r.expandedBoundCharsForAvatar.delete(t),r.hostPersonasModule?.updatePersonaConnectionsAvatarList?.(),r.hostPersonasModule?.updatePersonaUIStates?.(),N(),q(),O(),globalThis.toastr?.success?.(`已清空「${e?.name||t}」的 ${a.length} 个角色绑定`),!0}async function ds(t){const e=Kt();if(e.length===0||!t)return;const a=t==="__clear_book__"?"":String(t).trim();await yt();for(const n of e)await _e(n,{lorebook:a});N(),q(),O(),globalThis.toastr?.success?.(a?`已为 ${e.length} 个 User 批量绑定主世界书「${a}」`:`已解绑 ${e.length} 个 User 的主世界书`)}function wa(t){const e=Kt();if(e.length!==0){for(const a of e){const n=ot(a);n.favorite=!!t}N(),q(),O(),globalThis.toastr?.success?.(t?`已批量收藏 ${e.length} 个 User`:`已取消 ${e.length} 个 User 的收藏`)}}async function ps(){const t=Kt();if(t.length===0)return;const e=pt(),a=[],n=[];for(const w of t)w==="user-default.png"||w===e||w.startsWith("luker_dedicated__")?a.push(w):n.push(w);if(n.length===0){globalThis.toastr?.warning?.("当前正在使用的人设与系统默认人设受保护，不可在批量操作中直接删除");return}const s=Z(),i=new Map(s.map(w=>[w.avatarId,w.name])),c=n.slice(0,6).map(w=>i.get(w)||w).join("、"),d=a.length>0?`
（已自动跳过 ${a.length} 个当前使用中/默认保护人设）`:"";if(!await St(`批量删除 ${n.length} 个人设`,`确定永久删除「${c}${n.length>6?"…":""}」共 ${n.length} 个人设及其头像吗？此操作不可撤销！${d}`))return;const m=G(),u=typeof m.getRequestHeaders=="function"?m.getRequestHeaders():{"Content-Type":"application/json"},o=m.powerUserSettings||globalThis.power_user||{},l=V();let p=0;for(const w of n)try{(await fetch("/api/avatars/delete",{method:"POST",headers:u,body:JSON.stringify({avatar:w})})).ok&&(p++,o.personas&&delete o.personas[w],o.persona_descriptions&&delete o.persona_descriptions[w],o.default_persona===w&&(o.default_persona=null),delete l.profiles[w],l.avatarUrlCache&&delete l.avatarUrlCache[w],r.multiSelectedIds.delete(w))}catch(v){console.warn(`[${X}] 批量删除 ${w} 跳过:`,v)}await ft();try{await r.hostPersonasModule?.getUserAvatars?.(!0,pt())}catch{}N(),q(),O(),globalThis.toastr?.success?.(`已成功批量删除 ${p} 个人设${a.length?`（保留 ${a.length} 个受保护项）`:""}`)}async function de(t,{allowChatAutoLock:e=!1}={}){if(!t)return!1;await yt();const a=Z().find(h=>h.avatarId===t),n=()=>{try{const h=ot(t);h.lastUsedAt=Date.now(),q()}catch{}},s=G(),i=s?.powerUserSettings||globalThis.power_user,c=s?.chatMetadata||globalThis.chat_metadata,d=!e&&!!(c&&typeof c=="object"),m=d?Object.hasOwn(c,"persona"):!1,u=d?c.persona:void 0,o=d?Object.hasOwn(c,"last_user_persona"):!1,l=d&&c.last_user_persona?structuredClone(c.last_user_persona):void 0,p=d?Object.hasOwn(c,"luker_last_user_persona"):!1,w=d&&c.luker_last_user_persona?structuredClone(c.luker_last_user_persona):void 0,v=i?.persona_auto_lock,f=()=>{d&&(i&&(i.persona_auto_lock=v),c&&(m?c.persona=u:delete c.persona,o?c.last_user_persona=l:delete c.last_user_persona,p?c.luker_last_user_persona=w:delete c.luker_last_user_persona))};d&&i&&(i.persona_auto_lock=!1);try{if(typeof r.hostPersonasModule?.setUserAvatar=="function")return await r.hostPersonasModule.setUserAvatar(t,d?{syncChatPersona:!1}:void 0),f(),n(),globalThis.toastr?.success?.(`已切换：${a?.name||t}`),O(),!0;const h=CSS.escape?CSS.escape(t):t.replaceAll('"','\\"'),g=document.querySelector(`#user_avatar_block .avatar-container[data-avatar-id="${h}"]`);if(g)return g.click(),f(),n(),globalThis.toastr?.success?.(`已切换：${a?.name||t}`),O(),!0;try{if(typeof s.executeSlashCommandsWithOptions=="function")return await s.executeSlashCommandsWithOptions(`/persona-set mode=lookup "${t}"`),f(),n(),globalThis.toastr?.success?.(`已切换：${a?.name||t}`),O(),!0}catch(b){console.warn(`[${X}] /persona-set 切换失败:`,b)}}finally{f()}return!1}async function _e(t,{description:e,lorebook:a}){try{const n=G(),s=n.powerUserSettings||globalThis.power_user,i=t===pt(),c=!!(s?.personas&&Object.hasOwn(s.personas,t));if(s&&((c||!s.persona_descriptions?.[t])&&(s.persona_descriptions||(s.persona_descriptions={}),c&&!s.persona_descriptions[t]&&(s.persona_descriptions[t]={description:"",position:0,depth:2,role:0,lorebook:"",title:"",connections:[]})),e!==void 0&&(s.persona_descriptions?.[t]&&(s.persona_descriptions[t].description=e),i&&(s.persona_description=e)),a!==void 0&&(s.persona_descriptions?.[t]&&(s.persona_descriptions[t].lorebook=a),i&&(s.persona_description_lorebook=a))),typeof r.hostPersonasModule?.setCharacterDedicatedPersonaEntries=="function"){const d=Array.isArray(n.characters)?n.characters:[];for(const m of d){if(!m?.avatar)continue;const u=le(m),o=u.findIndex(l=>String(l?.avatar||"").trim()===t);if(o!==-1){const l=u.map((p,w)=>w!==o?p:{...p,...e!==void 0?{description:e}:{},...a!==void 0?{lorebook:a}:{}});await r.hostPersonasModule.setCharacterDedicatedPersonaEntries(m.avatar,l)}}}if(i){if(e!==void 0){const d=document.querySelector("#persona_description");d&&d.value!==e&&(d.value=e,d.dispatchEvent(new Event("input",{bubbles:!0})))}if(a!==void 0){const d=document.querySelector("#persona_lore_button");d&&d.classList.toggle("world_set",!!a);const m=document.querySelector("#persona_description_lorebook");m&&(m.value=a||"")}r.hostPersonasModule?.setPersonaDescription?.()}return q(),O(),!0}catch(n){return console.error(`[${X}] 更新 Persona 数据失败:`,n),!1}}async function ga(t,e,a=null){const n=String(e||"").trim();if(!t||!n)return null;let s=t.description||"";if(t.isActive){const d=document.querySelector("#persona_description");d&&typeof d.value=="string"&&(s=d.value)}const i=t.lorebook||"",c={};if(i)try{const d=await pe(i);for(const[m,u]of Object.entries(d?.entries||{}))u&&typeof u=="object"&&(c[m]={disable:!!u.disable,constant:!!u.constant})}catch(d){console.warn(`[${X}] 快照读取主世界书条目状态跳过:`,d)}return{id:a||`preset_${Date.now()}_${Math.random().toString(36).slice(2,6)}`,name:n,updatedAt:Date.now(),description:s,lorebook:i,primaryEntryStates:c,extraWorldbooks:structuredClone(t.meta.extraWorldbooks||[]),traits:structuredClone(t.meta.traits||[])}}async function $e(t,e){if(!t)return!1;const a=ot(t.avatarId),n=a.presets.find(d=>d.id===e);if(!n)return!1;a.extraWorldbooks=structuredClone(n.extraWorldbooks||[]),a.traits=structuredClone(n.traits||[]),a.activePresetId=n.id;const s=n.lorebook!==void 0?n.lorebook:t.lorebook,i=n.description!==void 0?n.description:t.description;_e(t.avatarId,{description:i,lorebook:s});const c=n.primaryEntryStates;if(s&&c&&typeof c=="object"&&Object.keys(c).length>0)try{const d=await pe(s);let m=!1;for(const[u,o]of Object.entries(c))d?.entries?.[u]&&o&&(!!d.entries[u].disable!=!!o.disable&&(d.entries[u].disable=!!o.disable,m=!0),!!d.entries[u].constant!=!!o.constant&&(d.entries[u].constant=!!o.constant,m=!0));m&&await Tt(s,d)}catch(d){console.warn(`[${X}] 还原快照主世界书条目开关失败:`,d)}return q(),O(),globalThis.toastr?.success?.(`已切换至状态快照「${n.name}」`),!0}async function Be(t,{customName:e="",fromPreset:a=null}={}){if(!t)return null;await yt();const n=a?`${t.name} (${a.name})`:`${t.name} (变体)`,s=e||await fe("输入克隆出的新 User 变体名称",n,{subtitle:"将连同头像、头像轮换、世界书、随身设定与状态快照完整克隆"});if(!s||!s.trim())return null;const i=s.trim(),c=i.replace(/[^a-zA-Z0-9]/g,"").slice(0,20)||"variant",d=`${Date.now()}-${c}.png`,m=G(),u=m.powerUserSettings;try{let _=null;for(const $ of[t.avatarUrl,`/User Avatars/${encodeURIComponent(t.avatarId)}`,"/img/ai4.png"])if($)try{const A=await fetch($);if(A.ok){_=await A.blob();break}}catch{}if(_){const $=new File([_],"avatar.png",{type:_.type||"image/png"}),A=new FormData;A.append("avatar",$),A.append("overwrite_name",d);const T=typeof m.getRequestHeaders=="function"?{...m.getRequestHeaders({omitContentType:!0})}:{};delete T["Content-Type"],delete T["content-type"],await fetch("/api/avatars/upload",{method:"POST",headers:T,cache:"no-cache",body:A})}}catch(_){console.warn(`[${X}] 克隆头像上传警告（将继续写入人设记录）:`,_)}const o=a&&a.description!==void 0?a.description:t.description||"",l=a&&a.lorebook!==void 0?a.lorebook:t.lorebook||"",p=u?.persona_descriptions?.[t.avatarId]||{},w=p.position??0,v=p.depth??2,f=p.role??0;if(typeof r.hostPersonasModule?.initPersona=="function")try{await r.hostPersonasModule.initPersona(d,i,o,"",{position:w,depth:v,role:f,lorebook:l})}catch{}u&&(u.personas||(u.personas={}),u.persona_descriptions||(u.persona_descriptions={}),u.personas[d]=i,u.persona_descriptions[d]={description:o,position:w,depth:v,role:f,lorebook:l,title:"",connections:structuredClone(p.connections||[])});const h=V(),g=t.meta,b=rt(g);h.profiles[d]={favorite:!!g.favorite,group:b[0]||"",groups:[...b],tags:[...g.tags||[]],boundCharacters:[...g.boundCharacters||[]],note:g.note||"",extraWorldbooks:structuredClone(a?a.extraWorldbooks||[]:g.extraWorldbooks||[]),traits:structuredClone(a?a.traits||[]:g.traits||[]),presets:structuredClone(g.presets||[]),activePresetId:a?a.id:g.activePresetId||""};for(const _ of g.boundCharacters||[])await Et(d,_);Oa(t.avatarId,d),q(),r.diskAvatarSet instanceof Set&&r.diskAvatarSet.add(d),await ft();try{await r.hostPersonasModule?.getUserAvatars?.(!0,d)}catch{}return r.selectedAvatarId=d,O(),globalThis.toastr?.success?.(`已完整克隆变体「${i}」`),d}function us(t,e){const a=typeof e=="string"?e:JSON.stringify(e,null,2),n=new Blob([a],{type:"application/json"}),s=URL.createObjectURL(n),i=document.createElement("a");i.href=s,i.download=t,i.style.display="none",document.body.appendChild(i),i.click(),i.remove(),setTimeout(()=>URL.revokeObjectURL(s),3e5)}function ms(t){return new Promise((e,a)=>{if(typeof FileReader=="function"){const n=new FileReader;n.onload=()=>e(String(n.result||"")),n.onerror=()=>a(n.error||new Error("FileReader 读取失败")),n.readAsDataURL(t);return}t.arrayBuffer().then(n=>{const s=new Uint8Array(n);let i="";for(let d=0;d<s.length;d++)i+=String.fromCharCode(s[d]);const c=typeof btoa=="function"?btoa(i):globalThis.Buffer?.from(n).toString("base64")||"";e(`data:${t.type||"image/png"};base64,${c}`)}).catch(a)})}function hs(t){const e=String(t||"").trim().match(/^data:([^;,]+)?(;base64)?,(.*)$/s);if(!e)return null;const a=e[1]||"image/png",n=!!e[2],s=e[3]||"";try{if(n){const i=typeof atob=="function"?atob(s):globalThis.Buffer?.from(s,"base64").toString("binary")||"",c=new Uint8Array(i.length);for(let d=0;d<i.length;d++)c[d]=i.charCodeAt(d);return new Blob([c],{type:a})}return new Blob([decodeURIComponent(s)],{type:a})}catch{return null}}async function bs(t){const e=/^https?:\/\//i.test(String(t.avatarUrl||""))?String(t.avatarUrl):"";if(String(t.avatarUrl||"").startsWith("data:image/")&&!ut(t.avatarUrl))return{avatarDataUri:t.avatarUrl,externalAvatarUrl:e};const a=[`/User Avatars/${encodeURIComponent(t.avatarId)}`,t.avatarUrl].filter(Boolean);for(const n of a)try{const s=await fetch(n);if(!s.ok)continue;const i=await s.blob();if(!i||i.size<=68)continue;const c=await ms(i);if(c&&!ut(c))return{avatarDataUri:c,externalAvatarUrl:e}}catch{}return{avatarDataUri:"",externalAvatarUrl:e}}function fs(t,e){if(document.querySelector("dialog.st-pw-share-options[open]"))return Promise.resolve(null);we();const a=document.createElement("dialog");return a.className="st-pw-share-options",a.setAttribute("aria-labelledby","st-pw-share-options-title"),a.innerHTML=`
    <form method="dialog">
      <h3 id="st-pw-share-options-title">导出人设分享包</h3>
      <p>人设和头像会照常导出。还想一起带走什么？</p>
      ${t?`<label><input type="checkbox" name="worldbooks"><span>关联世界书 <small>${t} 本</small></span></label>`:""}
      ${e?`<label><input type="checkbox" name="rotation"><span>头像轮换池 <small>${e} 张图片及轮换设置 · 文件会变大</small></span></label>`:""}
      <footer>
        <button type="button" class="menu_button st-pw-mini-btn" autofocus>取消</button>
        <button type="submit" class="menu_button st-pw-mini-btn st-pw-primary-btn" value="export">导出</button>
      </footer>
    </form>`,document.body.append(a),new Promise(n=>{a.querySelector('button[type="button"]').addEventListener("click",()=>a.close()),a.addEventListener("close",()=>{const s=a.returnValue==="export"?{worldbooks:a.querySelector('input[name="worldbooks"]')?.checked===!0,rotation:a.querySelector('input[name="rotation"]')?.checked===!0}:null;a.remove(),n(s)},{once:!0});try{a.showModal()}catch{a.remove(),globalThis.toastr?.error?.("当前浏览器无法打开导出选项"),n(null)}})}async function ze(t){const e=(Array.isArray(t)?t:[t]).map(h=>String(h||"").trim()).filter(Boolean);if(e.length===0)return globalThis.toastr?.warning?.("请先选择要导出的 User 人设"),!1;const a=Z(),n=new Map(a.map(h=>[h.avatarId,h])),s=e.map(h=>n.get(h)).filter(Boolean);if(s.length===0)return globalThis.toastr?.warning?.("未找到要导出的 User 人设"),!1;const i=new Set;for(const h of s){h.lorebook&&i.add(h.lorebook);for(const g of h.meta?.extraWorldbooks||[])g?.name&&i.add(g.name);for(const g of h.meta?.presets||[])g?.lorebook&&i.add(g.lorebook)}const c=new Map(s.map(h=>[h.avatarId,Ra({kind:"persona",id:h.avatarId})])),d=new Set([...c.values()].flatMap(h=>h.images.map(g=>g.path))).size,m=d?await fs(i.size,d):{rotation:!1,worldbooks:i.size>0&&await St("附带打包关联世界书？",`所选人设关联了 ${i.size} 本世界书。点「确定」一并打包；点「取消」只导出人设和头像。`)};if(!m)return!1;const u=m.rotation?Ha():null,o=G().powerUserSettings||globalThis.power_user||{},l=[];for(const h of s){let g=h.description||"";if(h.isActive){const T=document.querySelector("#persona_description");T&&typeof T.value=="string"&&(g=T.value)}const b=o.persona_descriptions?.[h.avatarId]||{},{avatarDataUri:_,externalAvatarUrl:$}=await bs(h);let A;if(u)try{A=await u.add(c.get(h.avatarId))}catch(T){return globalThis.toastr?.error?.(`没有导出分享包：${T.message}。也可以取消勾选头像轮换池再导出。`),!1}l.push({name:h.name,...A?{avatarRotation:A}:{},originalAvatarId:h.avatarId,avatarDataUri:_,externalAvatarUrl:$,description:g,lorebook:h.lorebook||"",position:b.position??0,depth:b.depth??2,role:b.role??0,title:b.title??h.title??"",profile:{favorite:!!h.meta?.favorite,group:rt(h.meta)[0]||"",groups:[...rt(h.meta)],tags:[...h.meta?.tags||[]],note:h.meta?.note||"",extraWorldbooks:structuredClone(h.meta?.extraWorldbooks||[]),traits:structuredClone(h.meta?.traits||[]),presets:structuredClone(h.meta?.presets||[]),activePresetId:h.meta?.activePresetId||""}})}const p={};if(m.worldbooks)for(const h of i)try{const g=await pe(h);g&&typeof g=="object"&&(p[h]=g)}catch(g){console.warn(`[${X}] 导出分享包读取世界书「${h}」跳过:`,g)}const w={format:"st-persona-wardrobe-share-pack",version:1,exportedAt:new Date().toISOString(),personas:l,bundledWorldbooks:p,...u?.assets.length?{rotationImages:u.assets}:{}},v=new Date().toISOString().slice(0,10);let f=`persona-share-pack-${l.length}items-${v}.json`;return l.length===1&&(f=`persona-share-${String(l[0].name||"user").replace(/[\\/:*?"<>|]/g,"_").trim().slice(0,32)||"user"}.json`),us(f,w),globalThis.toastr?.success?.(`已导出 ${l.length} 个人设分享包${Object.keys(p).length?`（含 ${Object.keys(p).length} 本世界书）`:""}${u?.assets.length?`（含 ${u.assets.length} 张轮换图片）`:""}`),!0}async function va(t){if(!t||typeof t!="object")throw new Error("无效的 JSON 文件内容");if(!Array.isArray(t.personas)&&t.profiles&&typeof t.profiles=="object"){const o=V();return Array.isArray(t.groups)&&(o.groups=[...new Set([...o.groups,...t.groups])]),Object.assign(o.profiles,t.profiles),N(),q(),O(),globalThis.toastr?.success?.("检测到整库配置备份，已合并恢复分组与配置"),[]}if(!Array.isArray(t.personas)||t.personas.length===0)throw new Error("分享包中未找到有效的人设数据 (personas)");await yt();const e=G(),a=e.powerUserSettings||globalThis.power_user,n=V();let s=0;if(t.bundledWorldbooks&&typeof t.bundledWorldbooks=="object"){const o=new Set(je());for(const[l,p]of Object.entries(t.bundledWorldbooks)){const w=String(l||"").trim();if(!(!w||!p||typeof p!="object")&&!o.has(w))try{await Tt(w,p),o.add(w),s++}catch(v){console.warn(`[${X}] 导入附带世界书「${w}」跳过:`,v)}}}const i=za(t.rotationImages,Wa);let c=0;const d=[],m=Date.now();for(let o=0;o<t.personas.length;o++){const l=t.personas[o];if(!l||typeof l!="object")continue;const p=String(l.name||`导入人设_${o+1}`).trim()||`导入人设_${o+1}`,w=p.replace(/[^a-zA-Z0-9]/g,"").slice(0,18)||"persona",v=`${m+o}-${w}.png`;let f=l.avatarDataUri?hs(l.avatarDataUri):null,h=!!(f&&f.size>68);if(!f)try{const j=await fetch("/img/ai4.png");j.ok&&(f=await j.blob())}catch{}if(f)try{const j=new File([f],"avatar.png",{type:f.type||"image/png"}),J=new FormData;J.append("avatar",j),J.append("overwrite_name",v);const F=typeof e.getRequestHeaders=="function"?{...e.getRequestHeaders({omitContentType:!0})}:{};delete F["Content-Type"],delete F["content-type"],await fetch("/api/avatars/upload",{method:"POST",headers:F,cache:"no-cache",body:J})}catch(j){console.warn(`[${X}] 导入人设头像上传告警 (${p}):`,j)}const g=String(l.description??""),b=String(l.lorebook??""),_=Number.isFinite(Number(l.position))?Number(l.position):0,$=Number.isFinite(Number(l.depth))?Number(l.depth):2,A=Number.isFinite(Number(l.role))?Number(l.role):0,T=String(l.title??"");if(typeof r.hostPersonasModule?.initPersona=="function")try{await r.hostPersonasModule.initPersona(v,p,g,T,{position:_,depth:$,role:A,lorebook:b})}catch{}a&&(a.personas||(a.personas={}),a.persona_descriptions||(a.persona_descriptions={}),a.personas[v]=p,a.persona_descriptions[v]={description:g,position:_,depth:$,role:A,lorebook:b,title:T,connections:[]});const E=l.profile&&typeof l.profile=="object"?l.profile:{},I=rt(E);for(const j of I)n.groups.includes(j)||n.groups.push(j),r.collapsedSections.delete(`group:${j}`);!h&&/^https?:\/\//i.test(String(l.externalAvatarUrl||""))&&(n.avatarUrlCache[v]=String(l.externalAvatarUrl)),n.profiles[v]={favorite:!!E.favorite,group:I[0]||"",groups:[...I],tags:Array.isArray(E.tags)?E.tags.map(j=>String(j).trim()).filter(Boolean):[],boundCharacters:[],note:String(E.note||""),extraWorldbooks:Array.isArray(E.extraWorldbooks)?structuredClone(E.extraWorldbooks):[],traits:Array.isArray(E.traits)?structuredClone(E.traits):[],presets:Array.isArray(E.presets)?structuredClone(E.presets):[],activePresetId:String(E.activePresetId||""),lastUsedAt:Date.now(),usageStats:{chats:{},extraLiveMs:0}};const{rotation:P,skipped:M}=await i(l.avatarRotation);P&&Da({kind:"persona",id:v},P),c+=M,r.diskAvatarSet instanceof Set&&r.diskAvatarSet.add(v),d.push(v)}wt(),q(),await ft();const u=d[d.length-1]||"";if(u){try{await r.hostPersonasModule?.getUserAvatars?.(!0,pt()||u)}catch{}r.selectedAvatarId=u}return N(),O(),globalThis.toastr?.success?.(`成功导入 ${d.length} 个人设${s?`（自动补齐 ${s} 本世界书）`:""}`),c&&globalThis.toastr?.warning?.(`有 ${c} 张轮换图片无法恢复；人设和其他可用图片已导入。`),d}function ws(){let t=document.querySelector("#st_pw_share_pack_file_input");t||(t=document.createElement("input"),t.type="file",t.id="st_pw_share_pack_file_input",t.accept=".json,application/json",t.style.display="none",t.addEventListener("click",e=>e.stopPropagation()),t.addEventListener("change",async e=>{const a=e.target.files?.[0];if(a)try{const n=await a.text(),s=JSON.parse(n);await va(s)}catch(n){globalThis.toastr?.error?.(`导入分享包失败：${n.message}`)}finally{t.value=""}}),document.body.appendChild(t)),t.click()}async function Se(t,{fromWardrobeModal:e=!1,uid:a=null}={}){const n=String(t||"").trim();if(!n)return globalThis.toastr?.warning?.("当前未绑定世界书"),!1;await yt();const s=a!=null&&String(a).trim()!=="";let i=!1,c=!1;if(s&&typeof globalThis.__TAURITAVERN__?.api?.worldInfo?.openEntry=="function")try{const d=Number.isFinite(Number(a))?Number(a):String(a).trim();(await globalThis.__TAURITAVERN__.api.worldInfo.openEntry({world:n,uid:d}))?.opened&&(i=!0,c=!0)}catch(d){console.warn(`[${X}] TauriTavern worldInfo.openEntry 降级:`,d)}if(!i&&typeof r.hostWorldInfoModule?.openWorldInfoEditor=="function")try{await r.hostWorldInfoModule.openWorldInfoEditor(n),i=!0}catch{}if(!i){const d=document.querySelector("#WorldInfo")||document.querySelector("#world_info");d&&!ya(d)&&(document.querySelector("#WIDrawerIcon")||document.querySelector("#WI_button .drawer-toggle")||document.querySelector("#WI_button"))?.click();try{const u=G();typeof u.reloadWorldInfoEditor=="function"&&u.reloadWorldInfoEditor(n,!0)}catch{}const m=document.querySelector("#world_editor_select");if(m){let u=null;for(const o of m.options){const l=(o.textContent||"").trim(),p=(o.value||"").trim();if(l===n||p===n){u=o.value;break}}u!==null&&(m.value=u,globalThis.jQuery?globalThis.jQuery(m).trigger("change"):m.dispatchEvent(new Event("change",{bubbles:!0})),i=!0)}}if(!i)return globalThis.toastr?.warning?.(`未找到世界书「${n}」`),!1;if(s&&!c){const d=String(a).trim();setTimeout(()=>{try{const m=CSS.escape?CSS.escape(d):d.replaceAll('"','\\"'),u=document.querySelector(`#world_popup_entries_list .world_entry[uid="${m}"], #world_popup_entries_list [uid="${m}"]`);u instanceof HTMLElement&&(u.scrollIntoView({behavior:"smooth",block:"center"}),u.style.outline="2px solid rgba(255, 215, 110, 0.75)",setTimeout(()=>{u.style.outline=""},1800))}catch{}},220)}if(e){const d=document.querySelector("#stm_pw_wardrobe_modal");d&&!d.classList.contains("st-pw-hidden")?(d.classList.add("st-pw-hidden"),Ge(n,{returnTo:"modal"})):Ge(n,{returnTo:"native"})}else Ge(n,{returnTo:"native"});return!0}function ya(t){if(!t)return!1;const e=window.getComputedStyle(t);return e.display!=="none"&&e.visibility!=="hidden"&&t.offsetHeight>0}function Ft(t){!t||t.dataset.backdropBound==="1"||(t.dataset.backdropBound="1",t.addEventListener("click",e=>{e.target===t&&!t.classList.contains("stm-embedded-wardrobe")&&t.classList.add("st-pw-hidden")}),t.addEventListener("mousedown",e=>{e.stopPropagation()}),t.addEventListener("touchstart",e=>{e.stopPropagation()},{passive:!0}))}function _a(){const t=["#st_pw_group_member_modal","#st_pw_chat_picker_modal","#st_pw_preview_modal","#st_pw_wb_inspector_modal","#stm_pw_wardrobe_modal"];for(const e of t){const a=document.querySelector(e);if(!(a&&e==="#stm_pw_wardrobe_modal"&&a.classList.contains("stm-embedded-wardrobe"))&&a&&!a.classList.contains("st-pw-hidden"))return a.classList.add("st-pw-hidden"),!0}return!1}function Qt({fromWandClick:t=!1}={}){if(Yt(),!t){const n=document.querySelector("#extensionsMenu"),s=document.querySelector("#extensionsMenuButton");n&&window.getComputedStyle(n).display!=="none"&&(s?s.click():n.style.display="none")}(!r.diskAvatarFetched||!r.diskAvatarSet||r.diskAvatarSet.size===0)&&ft().then(()=>{N(),O()});const e=document.querySelector("#PersonaManagement"),a=document.querySelector("#persona-management-button > .drawer-toggle")||document.querySelector("#persona-management-button .drawer-icon");return e&&a?(e.classList.contains("openDrawer")||a.click(),Ct(),!0):(ke(),!1)}function Ge(t,{returnTo:e="native"}={}){Yt();const a=document.createElement("div");a.id="st_pw_return_pill",a.className="menu_button st-pw-return-pill",a.innerHTML=`
    <span class="st-pw-return-pill-main" title="返回 User 人设栏目">
      <i class="fa-solid fa-arrow-left"></i>
      <span>返回人设管理 (${C(t)})</span>
    </span>
    <span class="st-pw-return-pill-close" title="关闭此悬浮按钮">
      <i class="fa-solid fa-xmark"></i>
    </span>
  `,a.querySelector(".st-pw-return-pill-main")?.addEventListener("click",n=>{n.stopPropagation(),Yt(),e==="modal"?ke():Qt()}),a.querySelector(".st-pw-return-pill-close")?.addEventListener("click",n=>{n.stopPropagation(),Yt()}),document.body.appendChild(a),r.minimizedReturnPill=a}function Yt(){r.minimizedReturnPill&&(r.minimizedReturnPill.remove(),r.minimizedReturnPill=null),document.querySelector("#st_pw_return_pill")?.remove()}async function pe(t){const e=String(t||"").trim();if(!e)throw new Error("世界书名称为空");const a=G();if(typeof a.loadWorldInfo=="function"){const c=await a.loadWorldInfo(e);if(c&&typeof c=="object")return(!c.entries||typeof c.entries!="object")&&(c.entries={}),r.worldbookCache.set(e,{fetchedAt:Date.now(),data:c}),c}const n=typeof a.getRequestHeaders=="function"?a.getRequestHeaders():{"Content-Type":"application/json"},s=await fetch("/api/worldinfo/get",{method:"POST",headers:n,body:JSON.stringify({name:e})});if(!s.ok)throw new Error(`读取世界书「${e}」失败 (HTTP ${s.status})`);const i=await s.json();if(!i||typeof i!="object")throw new Error(`世界书「${e}」返回格式无效`);return(!i.entries||typeof i.entries!="object")&&(i.entries={}),r.worldbookCache.set(e,{fetchedAt:Date.now(),data:i}),i}async function Tt(t,e){const a=String(t||"").trim();if(!a||!e)throw new Error("世界书名称或数据为空");const n=G();if(typeof n.saveWorldInfo=="function")return await n.saveWorldInfo(a,e,!0),r.worldbookCache.set(a,{fetchedAt:Date.now(),data:e}),n.reloadWorldInfoEditor?.(a,!1),!0;const s=typeof n.getRequestHeaders=="function"?n.getRequestHeaders():{"Content-Type":"application/json"},i=await fetch("/api/worldinfo/edit",{method:"POST",headers:s,body:JSON.stringify({name:a,data:e})});if(!i.ok)throw new Error(`保存世界书「${a}」失败 (HTTP ${i.status})`);r.worldbookCache.set(a,{fetchedAt:Date.now(),data:e});const c=document.querySelector("#world_editor_select");if(c){const d=c.options?.[c.selectedIndex];d&&(d.textContent.trim()===a||d.value===a)&&globalThis.jQuery?.(c).trigger("change")}return!0}async function gs(t){const e=String(t||"").trim();if(!e){globalThis.toastr?.warning?.("请先选择一本世界书");return}let a=document.querySelector("#st_pw_wb_inspector_modal");a||(a=document.createElement("div"),a.id="st_pw_wb_inspector_modal",a.className="st-pw-modal-backdrop",document.body.appendChild(a)),Ft(a),a.classList.remove("st-pw-hidden"),a.innerHTML=`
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
  `,a.querySelector(".st-pw-close-wb-modal")?.addEventListener("click",()=>{a.classList.add("st-pw-hidden")});try{const n=await pe(e);vs(a,e,n)}catch(n){const s=a.querySelector(".st-pw-wb-body");s&&(s.innerHTML=`
        <div class="st-pw-error-box">
          <p>读取失败：${C(n.message)}</p>
          <button type="button" class="menu_button st-pw-fallback-jump-btn">
            在酒馆世界书编辑器中打开
          </button>
        </div>
      `,s.querySelector(".st-pw-fallback-jump-btn")?.addEventListener("click",()=>{a.classList.add("st-pw-hidden"),Se(e,{fromWardrobeModal:!0})}))}}function vs(t,e,a){let n="",s="all",i=null;function c(){const m=a.entries||{};return Object.entries(m).map(([u,o])=>({_key:u,uid:o.uid??Number(u),comment:String(o.comment??""),keyList:Array.isArray(o.key)?o.key:[],content:String(o.content??""),constant:!!o.constant,disable:!!o.disable,order:Number(o.order??100),depth:Number(o.depth??4),raw:o})).sort((u,o)=>o.order-u.order||Number(u.uid)-Number(o.uid))}function d(){const m=c(),u=m.filter(b=>!b.disable).length,o=m.filter(b=>!b.disable&&b.constant).length,l=u-o,p=m.length-u,w=n.trim().toLowerCase(),v=m.filter(b=>s==="enabled"&&b.disable||s==="constant"&&(b.disable||!b.constant)||s==="keyword"&&(b.disable||b.constant)||s==="disabled"&&!b.disable?!1:w?b.comment.toLowerCase().includes(w)||b.keyList.join(", ").toLowerCase().includes(w)||b.content.toLowerCase().includes(w):!0);t.innerHTML=`
      <div class="st-pw-wb-dialog" role="dialog" aria-modal="true">
        <div class="st-pw-modal-header">
          <div class="st-pw-header-left">
            <span class="st-pw-modal-title">${C(e)}</span>
            <span class="st-pw-header-meta">${u} / ${m.length} 启用</span>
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
          <input type="search" class="text_pole st-pw-wb-search-input" placeholder="搜索标题、关键词或内容…" value="${y(n)}" />
          <div class="st-pw-wb-filter-tabs">
            <button type="button" class="st-pw-filter-pill ${s==="all"?"active":""}" data-filter="all">全部 (${m.length})</button>
            <button type="button" class="st-pw-filter-pill ${s==="constant"?"active":""}" data-filter="constant">常驻 (${o})</button>
            <button type="button" class="st-pw-filter-pill ${s==="keyword"?"active":""}" data-filter="keyword">关键词 (${l})</button>
            <button type="button" class="st-pw-filter-pill ${s==="disabled"?"active":""}" data-filter="disabled">停用 (${p})</button>
          </div>
          <div class="st-pw-wb-bulk-btns">
            <button type="button" class="menu_button st-pw-mini-btn st-pw-wb-enable-all">全开</button>
            <button type="button" class="menu_button st-pw-mini-btn st-pw-wb-disable-all">全关</button>
          </div>
        </div>

        <div class="st-pw-wb-list">
          ${v.length===0?'<div class="st-pw-empty-state">无匹配条目</div>':v.map(b=>{const _=i===String(b._key),$=b.constant?"is-constant":"is-keyword",A=b.constant?"常驻":"关键词",T=b.constant?"":b.keyList.length?b.keyList.join(", "):"未设关键词";return`
                      <div class="st-pw-wb-row ${b.disable?"is-disabled":""} ${_?"is-expanded":""}" data-entry-key="${y(b._key)}">
                        <div class="st-pw-wb-row-bar">
                          <input type="checkbox" class="st-pw-wb-toggle-enable" data-entry-key="${y(b._key)}" ${b.disable?"":"checked"} title="启用/停用" />
                          <button type="button" class="st-pw-mode-tag ${$} st-pw-wb-toggle-constant" data-entry-key="${y(b._key)}" title="点击切换常驻 / 关键词触发">
                            <span class="st-pw-dot"></span>${A}
                          </button>
                          <div class="st-pw-wb-row-title st-pw-wb-expand-trigger" data-entry-key="${y(b._key)}">
                            <span class="st-pw-entry-name">${C(b.comment||`(未命名 #${b.uid})`)}</span>
                            ${T?`<span class="st-pw-entry-keys">${C(T)}</span>`:""}
                          </div>
                          <span class="st-pw-entry-order" title="插入顺序 (Order)">#${b.order}</span>
                          <button type="button" class="st-pw-icon-btn st-pw-wb-jump-entry-btn" data-entry-uid="${y(b.uid??b._key)}" title="在酒馆世界书编辑器中定位此条目">
                            <i class="fa-solid fa-arrow-up-right-from-square"></i>
                          </button>
                          <button type="button" class="st-pw-icon-btn st-pw-wb-expand-trigger" data-entry-key="${y(b._key)}" title="展开/收起编辑">
                            <i class="fa-solid fa-chevron-${_?"up":"down"}"></i>
                          </button>
                        </div>
                        ${_?`
                              <div class="st-pw-wb-row-detail">
                                <div class="st-pw-wb-detail-grid">
                                  <div>
                                    <label>标题</label>
                                    <input type="text" class="text_pole st-pw-edit-comment" value="${y(b.comment)}" />
                                  </div>
                                  <div>
                                    <label>触发关键词（逗号分隔）</label>
                                    <input type="text" class="text_pole st-pw-edit-keys" value="${y(b.keyList.join(", "))}" placeholder="${b.constant?"当前为常驻模式，无需关键词":"输入触发词…"}" />
                                  </div>
                                  <div>
                                    <label>权重顺序 (Order)</label>
                                    <input type="number" class="text_pole st-pw-edit-order" value="${y(b.order)}" />
                                  </div>
                                </div>
                                <div class="st-pw-form-row">
                                  <label>内容 (${b.content.length} 字)</label>
                                  <textarea class="text_pole st-pw-edit-content" rows="6">${C(b.content)}</textarea>
                                </div>
                                <div class="st-pw-editor-footer">
                                  <button type="button" class="menu_button st-pw-delete-entry-btn" data-entry-key="${y(b._key)}">
                                    删除条目
                                  </button>
                                  <button type="button" class="menu_button st-pw-primary-btn st-pw-save-entry-btn" data-entry-key="${y(b._key)}">
                                    保存修改
                                  </button>
                                </div>
                              </div>
                            `:""}
                      </div>
                    `}).join("")}
        </div>
      </div>
    `,t.querySelector(".st-pw-close-wb-modal")?.addEventListener("click",()=>{t.classList.add("st-pw-hidden")}),t.querySelector(".st-pw-wb-jump-host-btn")?.addEventListener("click",()=>{t.classList.add("st-pw-hidden"),Se(e,{fromWardrobeModal:!0})});const f=t.querySelector(".st-pw-wb-search-input");let h=!1;const g=b=>{const _=b.selectionStart;d();const $=t.querySelector(".st-pw-wb-search-input");$&&($.focus({preventScroll:!0}),typeof _=="number"&&$.setSelectionRange(_,_))};f?.addEventListener("compositionstart",()=>{h=!0}),f?.addEventListener("compositionend",b=>{h=!1,n=b.target.value,g(b.target)}),f?.addEventListener("input",b=>{n=b.target.value,!(h||b.isComposing)&&g(b.target)}),t.querySelectorAll(".st-pw-filter-pill").forEach(b=>{b.addEventListener("click",()=>{s=b.getAttribute("data-filter")||"all",d()})}),t.querySelector(".st-pw-wb-add-entry-btn")?.addEventListener("click",async()=>{const b=Object.keys(a.entries||{}).map(Number).filter(Number.isFinite),_=b.length?Math.max(...b)+1:0,$=String(_);a.entries[$]={uid:_,key:[],keysecondary:[],comment:`新条目 #${_+1}`,content:"",constant:!0,vectorized:!1,selective:!0,selectiveLogic:0,addMemo:!0,order:100,position:0,disable:!1,excludeRecursion:!1,preventRecursion:!1,delayUntilRecursion:!1,probability:100,useProbability:!0,depth:4,group:"",groupOverride:!1,groupWeight:100,scanDepth:null,caseSensitive:null,matchWholeWords:null,useGroupScoring:null,automationId:"",role:null,sticky:0,cooldown:0,delay:0},i=$,s="all",await Tt(e,a),d()}),t.querySelector(".st-pw-wb-enable-all")?.addEventListener("click",async()=>{for(const b of v)a.entries?.[b._key]&&(a.entries[b._key].disable=!1);await Tt(e,a),d()}),t.querySelector(".st-pw-wb-disable-all")?.addEventListener("click",async()=>{for(const b of v)a.entries?.[b._key]&&(a.entries[b._key].disable=!0);await Tt(e,a),d()}),t.querySelectorAll(".st-pw-wb-toggle-enable").forEach(b=>{b.addEventListener("change",async _=>{const $=_.target.getAttribute("data-entry-key");$&&a.entries?.[$]&&(a.entries[$].disable=!_.target.checked,await Tt(e,a),d())})}),t.querySelectorAll(".st-pw-wb-toggle-constant").forEach(b=>{b.addEventListener("click",async _=>{_.stopPropagation();const $=b.getAttribute("data-entry-key");$&&a.entries?.[$]&&(a.entries[$].constant=!a.entries[$].constant,await Tt(e,a),d())})}),t.querySelectorAll(".st-pw-wb-jump-entry-btn").forEach(b=>{b.addEventListener("click",async _=>{_.stopPropagation();const $=b.getAttribute("data-entry-uid");t.classList.add("st-pw-hidden"),await Se(e,{fromWardrobeModal:!0,uid:$})})}),t.querySelectorAll(".st-pw-wb-expand-trigger").forEach(b=>{b.addEventListener("click",()=>{const _=b.getAttribute("data-entry-key");i=i===_?null:_,d()})}),t.querySelectorAll(".st-pw-save-entry-btn").forEach(b=>{b.addEventListener("click",async()=>{const _=b.getAttribute("data-entry-key"),$=b.closest(".st-pw-wb-row");if(!_||!$||!a.entries?.[_])return;const A=$.querySelector(".st-pw-edit-comment")?.value??"",T=$.querySelector(".st-pw-edit-keys")?.value??"",E=Number($.querySelector(".st-pw-edit-order")?.value??100),I=$.querySelector(".st-pw-edit-content")?.value??"";a.entries[_].comment=A.trim(),a.entries[_].key=T.split(/[,，]/).map(P=>P.trim()).filter(Boolean),Number.isFinite(E)&&(a.entries[_].order=E),a.entries[_].content=I,await Tt(e,a),globalThis.toastr?.success?.("已保存"),i=null,d()})}),t.querySelectorAll(".st-pw-delete-entry-btn").forEach(b=>{b.addEventListener("click",async()=>{const _=b.getAttribute("data-entry-key");if(!_||!a.entries?.[_])return;const $=a.entries[_].comment||`#${_}`;await St("删除世界书条目",`确定删除条目「${$}」吗？`)&&(delete a.entries[_],i=null,await Tt(e,a),d())})})}d()}async function $a(t=[]){const e=V();if(!e.enabled)return{blocks:[],summary:[]};const a=pt();if(!a)return{blocks:[],summary:[]};const n=ot(a),s=Math.max(1,Number(e.scanDepth)||5),i=t.filter(m=>m&&typeof m=="object"&&!m.is_system).slice(-s).map(m=>String(m?.mes??"")).join(`
`).toLowerCase(),c=[],d=[];for(const m of n.traits)if(!(!m||!m.enabled||!String(m.content||"").trim()))if(m.triggerMode==="keyword"){const u=String(m.keywords||"").split(/[,，]/).map(o=>o.trim().toLowerCase()).filter(Boolean).find(o=>i.includes(o));if(!u)continue;c.push(`[${m.title||"设定"}]
${m.content.trim()}`),d.push({type:"trait",title:m.title||"未命名设定",reason:`关键词: ${u}`})}else c.push(`[${m.title||"设定"}]
${m.content.trim()}`),d.push({type:"trait",title:m.title||"未命名设定",reason:"常驻"});for(const m of n.extraWorldbooks)if(!(!m||!m.enabled||!m.name))try{let u=r.worldbookCache.get(m.name)?.data;u||(u=await pe(m.name));const o=Object.values(u?.entries||{});for(const l of o)if(!(!l||l.disable||!String(l.content||"").trim()))if(l.constant)c.push(l.content.trim()),d.push({type:"worldbook",book:m.name,title:l.comment||`#${l.uid}`,reason:"常驻"});else{const p=(Array.isArray(l.key)?l.key:[]).map(w=>String(w||"").trim().toLowerCase()).filter(Boolean).find(w=>i.includes(w));p&&(c.push(l.content.trim()),d.push({type:"worldbook",book:m.name,title:l.comment||`#${l.uid}`,reason:`关键词: ${p}`}))}}catch(u){console.warn(`[${X}] 读取附加世界书「${m.name}」跳过:`,u)}return r.lastPromptInjectedSummary=d,{blocks:c,summary:d}}globalThis.PersonaWardrobe_interceptGeneration=async function(t,e,a,n){if(n!=="quiet")try{const{blocks:s}=await $a(Array.isArray(t)?t:[]);if(!s.length||!Array.isArray(t)||t.length===0)return;const i={is_user:!1,is_system:!1,name:"Persona Wardrobe",send_date:Date.now(),mes:s.join(`

`),extra:{isSmallSys:!0,source:X}},c=Math.max(0,t.length-1);t.splice(c,0,i)}catch(s){console.error(`[${X}] 生成拦截器执行异常:`,s)}};function ke(t=null){Yt();const e=document.querySelector("#extensionsMenu"),a=document.querySelector("#extensionsMenuButton");e&&window.getComputedStyle(e).display!=="none"&&(a?a.click():e.style.display="none"),(!r.diskAvatarFetched||!r.diskAvatarSet||r.diskAvatarSet.size===0)&&ft().then(()=>{N(),Ht({force:!0})});const n=Z(),s=pt();t?r.selectedAvatarId=t:(!r.selectedAvatarId||!n.some(c=>c.avatarId===r.selectedAvatarId))&&(r.selectedAvatarId=s||n[0]?.avatarId||null);let i=document.querySelector("#stm_pw_wardrobe_modal");i||(i=document.createElement("div"),i.id="stm_pw_wardrobe_modal",i.className="st-pw-modal-backdrop",document.body.appendChild(i)),Ft(i),Rt(i),i.classList.remove("st-pw-hidden"),Ht({force:!0})}function Sa(t,e,a,n){if(!r.multiSelectMode)return"";const s=r.multiSelectedIds.size,i=s===0?"disabled":"";return`
    <div class="st-pw-multi-bar">
      <div class="st-pw-multi-bar-top">
        <span class="st-pw-multi-count">已选 <strong class="st-pw-multi-count-num">${s}</strong> 项</span>
        <div class="st-pw-multi-quick-btns">
          <button type="button" class="menu_button st-pw-mini-btn st-pw-multi-select-visible" title="全选当前列表中的所有可见人设（配合搜索框使用更高效）">全选当前</button>
          <button type="button" class="menu_button st-pw-mini-btn st-pw-multi-invert-visible" title="反选当前列表中的可见人设">反选</button>
          <button type="button" class="menu_button st-pw-mini-btn st-pw-multi-clear" ${i}>清空</button>
          <button type="button" class="menu_button st-pw-mini-btn st-pw-multi-exit">退出</button>
        </div>
      </div>

      <div class="st-pw-multi-bar-actions">
        <select class="text_pole st-pw-multi-select-ctrl st-pw-multi-group-select" ${i} title="将已勾选的 User 一次性批量加入或移出分组（支持同时属于多个分组）">
          <option value="">批量分组操作…</option>
          ${(t.groups||[]).map(c=>`<option value="add:${y(c)}">加入分组：${C(c)}</option>`).join("")}
          <option value="__new__">+ 新建分组并加入…</option>
          ${r.activeFilter.startsWith("group:")?`<option value="remove:${y(r.activeFilter.slice(6))}">— 从当前分组「${C(r.activeFilter.slice(6))}」移出 —</option>`:""}
          <option value="__ungroup__">— 清空所选的全部自定义分组 —</option>
        </select>

        <select class="text_pole st-pw-multi-select-ctrl st-pw-multi-char-select" ${i} title="将已勾选的 User 一次性绑定到角色卡或清空绑定">
          <option value="">批量角色绑定…</option>
          ${a?`<option value="${y(a)}">★ 绑到当前：${C(a)}</option>`:""}
          ${e.filter(c=>c.name!==a).map(c=>`<option value="${y(c.name)}">绑到角色：${C(c.name)}</option>`).join("")}
          <option value="__custom_char__">+ 手动输入角色名绑定…</option>
          <option value="__clear_all_chars__">— 清空所选的全部角色绑定 —</option>
        </select>

        <select class="text_pole st-pw-multi-select-ctrl st-pw-multi-book-select" ${i} title="为已勾选的 User 批量设置或解绑主世界书">
          <option value="">批量设世界书…</option>
          ${n.map(c=>`<option value="${y(c)}">设为主书：${C(c)}</option>`).join("")}
          <option value="__clear_book__">— 解绑主世界书 —</option>
        </select>

        <button type="button" class="menu_button st-pw-mini-btn st-pw-multi-fav-on" ${i} title="批量设为收藏">
          <i class="fa-solid fa-star"></i> 收藏
        </button>
        <button type="button" class="menu_button st-pw-mini-btn st-pw-multi-fav-off" ${i} title="批量取消收藏">
          <i class="fa-solid fa-star"></i> 取消收藏
        </button>
        <button type="button" class="menu_button st-pw-mini-btn st-pw-multi-export" ${i} title="将已勾选的多个 User（含头像、描述、随身设定、状态快照）一键打包导出为分享包">
          <i class="fa-solid fa-file-export"></i> 导出分享包
        </button>
        <button type="button" class="menu_button st-pw-mini-btn st-pw-multi-delete" ${i} title="批量删除已勾选人设（自动保护当前使用中人设与系统默认人设）">
          <i class="fa-solid fa-trash-can"></i> 删除
        </button>
      </div>
    </div>
  `}function At(t,e,{currentGroupName:a=""}={}){const n=!!r.multiSelectMode,s=n&&r.multiSelectedIds.has(t.avatarId),i=!n&&e===t.avatarId,c=t.meta.extraWorldbooks.filter(w=>w.enabled).length,d=t.meta.traits.filter(w=>w.enabled).length,m=Array.isArray(t.meta.presets)?t.meta.presets.length:0,u=Ut(t.avatarId),o=u.charCount>0||u.chatCount>0||u.durationMs>0,l=jt(t.avatarId),p=r.whitePlaceholderIds.has(t.avatarId)&&!r.resolvedExternalAvatars.has(t.avatarId)&&!V().avatarUrlCache?.[t.avatarId];return`
    <div class="st-pw-persona-item ${n?"is-multi-mode":""} ${s?"is-multi-checked":""} ${i?"is-selected":""} ${t.isActive?"is-active-user":""}" data-avatar-id="${y(t.avatarId)}">
      ${n?`<input type="checkbox" class="st-pw-multi-check" data-avatar-id="${y(t.avatarId)}" ${s?"checked":""} aria-label="勾选 ${y(t.name)}" />`:""}
      <img class="st-pw-item-avatar b-loaded loaded ${p?"st-pw-placeholder-pending":""}" src="${y(t.avatarUrl)}" data-real-src="${y(t.avatarUrl)}" data-no-lazy="1" data-loaded="true" data-avatar-id="${y(t.avatarId)}" data-fallback-src="${y(l)}" decoding="async" alt="" />
      <div class="st-pw-item-main">
        <div class="st-pw-item-title-line">
          <span class="st-pw-item-name" title="${y(t.name)}">${C(t.name)}</span>
          ${t.title?`<span class="st-pw-tiny-tag" title="人设称号/副标题：${y(t.title)}">${C(t.title)}</span>`:""}
          ${la(t.meta,{excludeGroup:a,maxVisible:1})}
          ${t.isLukerCharacterOnly?'<span class="st-pw-tiny-tag" title="Luker 角色卡专属人设 (Character Only)">卡内专属</span>':""}
        </div>
        <div class="st-pw-item-sub-line">
          ${t.lorebook?`<span class="st-pw-item-book">${C(t.lorebook)}</span>`:'<span class="st-pw-muted">未绑书</span>'}
          ${c?`<span>+${c}书</span>`:""}
          ${d?`<span>· ${d}设定</span>`:""}
          ${m?`<span>· ${m}快照</span>`:""}
          ${(t.meta.boundCharacters?.length||0)===1?`<span title="绑定角色：${y(t.meta.boundCharacters[0])}">· 绑:${C(t.meta.boundCharacters[0])}</span>`:(t.meta.boundCharacters?.length||0)>=2?`<span title="${y(t.meta.boundCharacters.join(" / "))}">· 绑${t.meta.boundCharacters.length}卡</span>`:""}
          ${o?`<span class="st-pw-usage-badge" title="已聊 ${u.charCount} 个角色卡 · ${u.chatCount} 个聊天档 · 累计 ${qe(u.durationMs)}">· ${u.charCount}角/${u.chatCount}档/${Pe(u.durationMs)}</span>`:""}
        </div>
      </div>
      <div class="st-pw-item-actions">
        <button type="button" class="st-pw-fav-btn ${t.meta.favorite?"is-fav":""}" data-avatar-id="${y(t.avatarId)}" title="收藏">
          <i class="fa-${t.meta.favorite?"solid":"regular"} fa-star"></i>
        </button>
        ${t.isActive?'<span class="st-pw-active-label">当前</span>':n?"":`<button type="button" class="menu_button st-pw-mini-btn st-pw-use-persona-btn" data-avatar-id="${y(t.avatarId)}">使用</button>`}
      </div>
    </div>
  `}function mt(t,e){return e?[t.name,t.avatarId,t.description,t.lorebook,...rt(t.meta),t.meta.note,...t.meta.tags||[],...t.meta.boundCharacters||[],...(t.meta.extraWorldbooks||[]).map(a=>a.name),...(t.meta.traits||[]).map(a=>`${a.title} ${a.keywords}`)].join(" ").toLowerCase().includes(e):!0}function ka(t,e,a,n){const s=t.filter(w=>w.isLukerCharacterOnly).length,i=t.length-s,c=t.filter(w=>w.meta.favorite).length,d=t.filter(w=>{const v=Ut(w.avatarId);return v.chatCount>0||v.durationMs>0}).length,m=[];r.lastExcludedOrphanCount>0&&m.push(`已过滤 ${r.lastExcludedOrphanCount} 条无头像残留`),r.lastMergedDuplicateCount>0&&m.push(`已合并 ${r.lastMergedDuplicateCount} 条跨卡同名重复`);const u=e.find(w=>w.isCurrentChar)||null,o=e.filter(w=>!w.isCurrentChar),l=o.length>=2,p=r.activeFilter.startsWith("char:")&&(!u||r.activeFilter!==u.id);return`
    <div class="st-pw-group-tabs">
      <button type="button" class="st-pw-filter-pill ${r.activeFilter==="all"?"active":""}" data-filter="all" title="所有去重后的真实人设总数">
        全部 (${t.length})
      </button>
      ${s>0?`
            <button type="button" class="st-pw-filter-pill ${r.activeFilter==="global"?"active":""}" data-filter="global" title="全局人设列表中的人设数量（与 Luker 原生全局列表一致）">
              全局 (${i})
            </button>
            <button type="button" class="st-pw-filter-pill ${r.activeFilter==="dedicated"?"active":""}" data-filter="dedicated" title="Luker 中设为 Character Only 仅保存在角色卡内部的人设">
              卡内专属 (${s})
            </button>
          `:""}
      ${d>0?`
            <button type="button" class="st-pw-filter-pill ${r.activeFilter==="chatted"?"active":""}" data-filter="chatted" title="有过聊天档记录的 User">
              已聊过 (${d})
            </button>
          `:""}
      <button type="button" class="st-pw-filter-pill ${r.activeFilter==="fav"?"active":""}" data-filter="fav">
        收藏 (${c})
      </button>
      ${u?`
            <button type="button" class="st-pw-filter-pill ${r.activeFilter===u.id?"active":""}" data-filter="${y(u.id)}" title="当前打开角色绑定的 User">
              <i class="fa-solid fa-user-tag"></i> ${C(u.name)} (${u.members.length})
            </button>
          `:""}
      ${l?`
            <select class="text_pole st-pw-char-filter-select ${p?"is-active-select":""}" title="按绑定角色筛选 User（避免大量连线角色撑满屏幕）">
              <option value="all">按角色筛选 (${e.length})…</option>
              ${e.map(w=>`<option value="${y(w.id)}" ${r.activeFilter===w.id?"selected":""}>${w.isCurrentChar?"★ ":""}${C(w.name)} (${w.members.length})</option>`).join("")}
            </select>
          `:o.map(w=>`
                  <button type="button" class="st-pw-filter-pill ${r.activeFilter===w.id?"active":""}" data-filter="${y(w.id)}" title="角色绑定的 User 自动分组">
                    <i class="fa-solid fa-user-tag"></i> ${C(w.name)} (${w.members.length})
                  </button>
                `).join("")}
      ${(()=>{const w=ae(a),v=r.activeFilter.startsWith("group:")||r.activeFilter.startsWith("gparent:");return w.length<=3&&a.length<=4?w.map(f=>f.kind==="parent"?`
                  <button type="button" class="st-pw-filter-pill ${r.activeFilter===f.sectionId?"active":""}" data-filter="${y(f.sectionId)}" title="筛选大类「${y(f.parentName)}」及其全部子分组">
                    <i class="fa-solid fa-folder-open"></i> ${C(f.parentName)} (${f.uniqueCount})
                  </button>
                `:`
                  <button type="button" class="st-pw-filter-pill ${r.activeFilter===f.group.id?"active":""}" data-filter="${y(f.group.id)}">
                    ${C(f.group.name)} (${f.group.members.length})
                  </button>
                `).join(""):`
          <select class="text_pole st-pw-char-filter-select st-pw-group-filter-select ${v?"is-active-select":""}" title="按自定义大类或子分组筛选 User">
            <option value="all">按分组筛选 (${a.length})…</option>
            ${w.map(f=>{if(f.kind==="leaf")return`<option value="${y(f.group.id)}" ${r.activeFilter===f.group.id?"selected":""}>📁 ${C(f.group.name)} (${f.group.members.length})</option>`;const h=`<option value="${y(f.sectionId)}" ${r.activeFilter===f.sectionId?"selected":""}>📁 ${C(f.parentName)} · 全部 (${f.uniqueCount})</option>`,g=f.children.map(b=>`<option value="${y(b.group.id)}" ${r.activeFilter===b.group.id?"selected":""}>　├ 📂 ${C(b.childName)} (${b.group.members.length})</option>`).join("");return h+g}).join("")}
          </select>
        `})()}
      ${(e.length>0||a.length>0)&&n.length>0?`<button type="button" class="st-pw-filter-pill ${r.activeFilter==="ungrouped"?"active":""}" data-filter="ungrouped">未分组 (${n.length})</button>`:""}
    </div>
    ${m.length>0?`<div class="st-pw-dedup-notice">${C(m.join(" · "))}</div>`:""}
  `}function Aa({mode:t="inline",searchId:e,charSelectId:a,targetPersona:n,hostChars:s,currentCharName:i,settings:c,sameNameBuckets:d=[]}){const m=t==="inline",u=m?"st-pw-inline-create-btn":"st-pw-modal-create-btn",o=m?"st-pw-inline-upload-btn":"st-pw-modal-upload-btn",l=m?"st-pw-inline-add-group-btn":"st-pw-add-group-btn",p=c.sortBy||"default",w=c.viewMode||"standard",v=Array.isArray(d)?d.length:0;return`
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
      <input type="text" id="${y(e)}" class="text_pole st-pw-sidebar-search" placeholder="搜索人设、分组、世界书…" value="${y(r.searchQuery)}" autocomplete="off" />
      <button type="button" class="menu_button st-pw-mini-btn st-pw-toggle-multi-btn ${r.multiSelectMode?"is-active-mode":""}" title="开启多选模式，批量移入分组、绑卡、绑世界书、导出分享包或删除">
        ${r.multiSelectMode?`完成${r.multiSelectedIds.size>0?` (${r.multiSelectedIds.size})`:""}`:"多选"}
      </button>
      <button type="button" class="menu_button st-pw-mini-btn st-pw-primary-btn ${u}" title="新建人设">
        + 新建
      </button>
      <button type="button" class="menu_button st-pw-mini-btn st-pw-toggle-more-tools-btn ${r.showLeftMoreTools?"is-active-mode":""}" title="更多工具（导入/导出、扫描聊天统计、同名成组、展开收起分组、更换头像等）">
        <i class="fa-solid fa-ellipsis"></i>
      </button>
    </div>

    ${r.showLeftMoreTools?`
          <div class="st-pw-left-more-drawer">
            <div class="st-pw-left-more-btns">
              <button type="button" class="menu_button st-pw-mini-btn ${o}" title="上传头像直接新建人设">
                <i class="fa-solid fa-image"></i> 头像新建
              </button>
              ${n?`
                    <button type="button" class="menu_button st-pw-mini-btn st-pw-change-avatar-btn" data-avatar-id="${y(n.avatarId)}" title="更换当前选中人设的头像">
                      <i class="fa-solid fa-camera-rotate"></i> 换头像
                    </button>
                    <button type="button" class="menu_button st-pw-mini-btn st-pw-export-persona-btn" data-avatar-id="${y(n.avatarId)}" title="将当前人设连同头像、描述、随身设定与快照导出为分享包">
                      <i class="fa-solid fa-file-export"></i> 导出当前
                    </button>
                  `:""}
              <button type="button" class="menu_button st-pw-mini-btn st-pw-import-share-pack-btn" title="导入单人设或多选人设分享包 (.json)">
                <i class="fa-solid fa-file-import"></i> 导入分享包
              </button>
              <button type="button" class="menu_button st-pw-mini-btn st-pw-scan-history-btn" ${r.isScanningHistory?"disabled":""} title="扫描全部历史聊天存档的使用时长与场次">
                <i class="fa-solid fa-${r.isScanningHistory?"spinner fa-spin":"chart-simple"}"></i> ${r.isScanningHistory?C(r.scanProgressText||"扫描中…"):"扫描统计"}
              </button>
              <button type="button" class="menu_button st-pw-mini-btn st-pw-toggle-samename-btn ${c.autoGroupSameName?"is-active-mode":""}" title="开启后，名字相同的多个人设（≥2 个同名）将自动归为一组">
                <i class="fa-solid fa-user-group"></i> 同名成组${v>0?` (${v})`:""}
              </button>
              <button type="button" class="menu_button st-pw-mini-btn st-pw-collapse-all-folders-btn" title="一键收起所有分组文件夹">
                收起分组
              </button>
              <button type="button" class="menu_button st-pw-mini-btn st-pw-expand-all-folders-btn" title="一键展开所有分组文件夹">
                展开分组
              </button>
              <button type="button" class="menu_button st-pw-mini-btn st-pw-sync-cloud-avatars-btn" title="同步刷新图床或云端头像缓存">
                刷新头像
              </button>
              ${m?`
                    <button type="button" class="menu_button st-pw-mini-btn st-pw-toggle-raw-list-btn" title="切换到酒馆原生平铺列表">
                      原生列表
                    </button>
                  `:""}
            </div>
            <div class="st-pw-sidebar-create-bar">
              <select id="${y(a)}" class="text_pole st-pw-flex-select" title="选一个角色卡，把多个人设绑到它下面自动归为一组">
                <option value="">+ 按角色绑一组人设…</option>
                ${i?`<option value="${y(i)}">当前角色：${C(i)}</option>`:""}
                ${s.filter(f=>f.name!==i).map(f=>`<option value="${y(f.name)}">${C(f.name)}</option>`).join("")}
              </select>
            </div>
          </div>
        `:""}

    <div class="st-pw-list-prefs-bar">
      <select class="text_pole st-pw-sort-select" title="选择人设排序方式">
        <option value="default" ${p==="default"?"selected":""}>排序：默认</option>
        <option value="recent" ${p==="recent"?"selected":""}>排序：最近使用</option>
        <option value="duration" ${p==="duration"?"selected":""}>排序：聊天时长</option>
        <option value="chats" ${p==="chats"?"selected":""}>排序：聊天档数</option>
        <option value="fav" ${p==="fav"?"selected":""}>排序：收藏优先</option>
        <option value="name" ${p==="name"?"selected":""}>排序：名称 A-Z</option>
      </select>
      <div class="st-pw-view-seg" role="group" aria-label="列表视图切换">
        <button type="button" class="st-pw-view-seg-btn ${w==="standard"?"active":""}" data-view-mode="standard" title="标准卡片"><i class="fa-solid fa-bars"></i></button>
        <button type="button" class="st-pw-view-seg-btn ${w==="compact"?"active":""}" data-view-mode="compact" title="紧凑单行"><i class="fa-solid fa-grip-lines"></i></button>
        <button type="button" class="st-pw-view-seg-btn ${w==="grid"?"active":""}" data-view-mode="grid" title="头像宫格"><i class="fa-solid fa-border-all"></i></button>
      </div>
      <button type="button" class="menu_button st-pw-mini-btn ${l}" title="新建自定义分组">
        + 新建组
      </button>
    </div>
  `}function Ht({force:t=!1}={}){const e=document.querySelector("#stm_pw_wardrobe_modal");if(!e||e.classList.contains("st-pw-hidden")||!t&&document.activeElement&&e.contains(document.activeElement)&&(document.activeElement.tagName==="INPUT"||document.activeElement.tagName==="TEXTAREA"||document.activeElement.tagName==="SELECT")&&document.activeElement.type!=="checkbox")return;const a=V(),n=Z(),s=je(),i=ne(),c=Lt()?.name||"",{characterGroups:d,customGroups:m,ungroupedMembers:u,sameNameBuckets:o}=Vt(n),l=n.find(j=>j.isActive)||null,p=n.find(j=>j.avatarId===r.selectedAvatarId)||l||n[0]||null;if(p&&r.selectedAvatarId!==p.avatarId&&(r.selectedAvatarId=p.avatarId),r.activeFilter.startsWith("char:")&&!d.some(j=>j.id===r.activeFilter)&&(r.activeFilter="all"),r.activeFilter.startsWith("group:")&&!m.some(j=>j.id===r.activeFilter)&&(r.activeFilter="all"),r.activeFilter.startsWith("gparent:")){const j=r.activeFilter.slice(8);m.some(J=>at(J.name).parent===j)||(r.activeFilter="all")}const w=r.searchQuery.trim().toLowerCase(),v=l?l.meta:null,f=v?v.extraWorldbooks.filter(j=>j.enabled&&j.name):[],h=v?v.traits.filter(j=>j.enabled&&String(j.content||"").trim()):[],g=e.classList.contains("stm-embedded-wardrobe"),b=g?r.inlineOptions:null,_=b?.detail;if(_){const{avatarId:j,name:J,title:F,avatarUrl:U}=p??{};_.select(p?{avatarId:j,name:J,title:F,avatarUrl:U}:null)}const $=`
    <div class="st-pw-wardrobe-dialog" role="dialog" aria-modal="true">
      <div class="st-pw-modal-header">
        <div class="st-pw-header-left">
          ${g?"":'<span class="st-pw-modal-title">人设管理</span>'}
          <span class="st-pw-header-meta">当前生效：<strong>${C(l?l.name:"无")}</strong></span>
          ${l?.lorebook?`
                <span class="st-pw-header-divider">·</span>
                <span class="st-pw-header-meta">世界书：<strong>${C(l.lorebook)}</strong></span>
                <button type="button" class="menu_button st-pw-mini-btn st-pw-act-popup-book" data-book="${y(l.lorebook)}">条目</button>
                <button type="button" class="menu_button st-pw-mini-btn st-pw-act-jump-book" data-book="${y(l.lorebook)}">跳转</button>
              `:""}
          ${f.length||h.length?`<span class="st-pw-header-divider">·</span><span class="st-pw-header-meta">附加书 ${f.length} · 随身设定 ${h.length}</span>`:""}
        </div>
        <div class="st-pw-modal-header-actions">
          ${g?"":`
                <button type="button" class="menu_button st-pw-mini-btn st-pw-import-share-pack-btn" title="导入单人设或多选人设分享包 (.json)">
                  导入分享
                </button>
                <button type="button" class="menu_button st-pw-mini-btn st-pw-scan-history-btn" ${r.isScanningHistory?"disabled":""}>
                  ${r.isScanningHistory?C(r.scanProgressText||"扫描中…"):"扫描统计"}
                </button>
              `}
          <button type="button" class="menu_button st-pw-mini-btn st-pw-preview-active-prompt-btn">生效预览</button>
          <button type="button" class="menu_button st-pw-mini-btn st-pw-refresh-host-btn" title="同步列表"><i class="fa-solid fa-rotate"></i></button>
          <button type="button" class="menu_button st-pw-mini-btn st-pw-close-wardrobe-btn" title="关闭"><i class="fa-solid fa-xmark"></i> 关闭</button>
        </div>
      </div>

      <div class="st-pw-workbench">
        <aside class="st-pw-sidebar">
          ${Aa({mode:"modal",searchId:"st_pw_search_input",charSelectId:"st_pw_create_char_group_select",targetPersona:p,hostChars:i,currentCharName:c,settings:a,sameNameBuckets:o})}

          ${ka(n,d,m,u)}
          ${Sa(a,i,c,s)}

          <!-- 分组树列表：同一角色下绑的多个 User 自动归在一组，自定义组也自动归在一组 -->
          <div class="st-pw-persona-list is-view-${y(a.viewMode||"standard")}">
            ${xa(n,p?.avatarId,d,m,u,w)}
          </div>
        </aside>

        <main class="st-pw-detail-pane">
          ${p?_?"<div data-st-pw-inline-detail></div>":_s(p,s,i,c,a,!!b?.openAvatarRotation):'<div class="st-pw-empty-state">未选择 User</div>'}
        </main>
      </div>
    </div>
  `;if(e.childElementCount>0&&$===r.lastModalRenderedHtml)return;const A=e.querySelector(".st-pw-persona-list"),T=e.querySelector(".st-pw-detail-pane"),E=A?A.scrollTop:r.savedModalListScrollTop,I=T?T.scrollTop:r.savedModalDetailScrollTop;r.lastModalRenderedHtml=$,e.innerHTML=$,_&&e.querySelector("[data-st-pw-inline-detail]")?.append(_.element),Rt(e),Ve(e,p,n),p&&b?.openAvatarRotation&&e.querySelector(".st-pw-avatar-rotation-btn")?.addEventListener("click",()=>b.openAvatarRotation(p.avatarId));const P=e.querySelector(".st-pw-persona-list"),M=e.querySelector(".st-pw-detail-pane");P&&(P.scrollTop=E,P.addEventListener("scroll",()=>{r.savedModalListScrollTop=P.scrollTop},{passive:!0})),M&&(M.scrollTop=I,M.addEventListener("scroll",()=>{r.savedModalDetailScrollTop=M.scrollTop},{passive:!0}))}function Ca(t,e,a){return`
    <div class="st-pw-batch-box">
      <div class="st-pw-batch-head">
        <span>勾选要归入「<strong>${C(e)}</strong>」的 User：</span>
        <button type="button" class="st-pw-link-btn st-pw-close-batch">完成</button>
      </div>
      <div class="st-pw-batch-list">
        ${a.map(n=>{const s=t==="character"?n.meta.boundCharacters.some(i=>i.toLowerCase()===e.toLowerCase()):xe(n.meta,e);return`
              <label class="st-pw-batch-item">
                <input type="checkbox" class="st-pw-batch-check" data-target-type="${y(t)}" data-target-name="${y(e)}" data-avatar-id="${y(n.avatarId)}" ${s?"checked":""} />
                <span>${C(n.name)}</span>
              </label>
            `}).join("")}
      </div>
    </div>
  `}function Ia(t,e){const a=rt(t?.meta),n=(e.groups||[]).filter(s=>!a.includes(s));return`
    <div class="st-pw-char-chips-row st-pw-group-chips-row">
      ${a.length===0?'<span class="st-pw-muted" style="font-size:0.82rem;">未加入自定义分组</span>':a.map(s=>`
                  <span class="st-pw-char-chip st-pw-group-chip">
                    <span class="st-pw-group-chip-jump" data-group="${y(s)}" title="点击在左侧筛选该分组下的所有 User"><i class="fa-solid fa-folder" style="opacity:0.75;margin-right:3px;"></i>${C(s)}</span>
                    <button type="button" class="st-pw-chip-remove st-pw-group-chip-remove" data-group="${y(s)}" title="从分组「${y(s)}」移出">×</button>
                  </span>
                `).join("")}
      <select id="st_pw_detail_group" class="text_pole st-pw-char-add-select" title="将此 User 加入自定义分组（支持同时属于多个分组）">
        <option value="">+ 加入自定义分组…</option>
        ${n.map(s=>`<option value="add:${y(s)}">加入分组：${C(s)}</option>`).join("")}
        <option value="__new__">+ 新建自定义分组…</option>
        ${a.length>=2?`<option value="__clear_all__">— 清空所属分组 (${a.length}) —</option>`:""}
      </select>
    </div>
  `}function xt({mode:t="create_group",targetName:e="",presetParent:a="",preselectedIds:n=[],draftParent:s=void 0,draftCustomParent:i="",draftGroupName:c=void 0,onSaved:d=null}={}){const m=V(),u=lt(Z(),m.sortBy||"default"),o=String(e||"").trim(),l=String(a||"").split("/")[0].trim(),p=t==="create_group",w=t==="edit_group",v=t==="edit_group_meta",f=t==="edit_character",h=p||w||v,g=at(o),b=Ya(m).filter(S=>p?!0:g.isSubgroup||S!==o);l&&!b.includes(l)&&b.unshift(l),g.isSubgroup&&g.parent&&!b.includes(g.parent)&&b.unshift(g.parent);const _=s!==void 0?String(s):p?l:g.isSubgroup?g.parent:"",$=String(i||""),A=c!==void 0?String(c):p?"":g.isSubgroup?g.child:g.fullName,T=ye(u),E=new Set(n.filter(Boolean));if((w||v)&&o){const S=(g.isSubgroup?g.child:g.fullName).toLowerCase();for(const x of u)(xe(x.meta,o)||m.autoGroupSameName&&He(x.name).toLowerCase()===S)&&E.add(x.avatarId)}else if(f&&o){const S=o.toLowerCase();for(const x of u)x.meta.boundCharacters.some(Y=>Y.toLowerCase()===S)&&E.add(x.avatarId)}const I=new Set(E);let P="",M="all",j="",J=[],F=document.querySelector("#st_pw_group_member_modal");F||(F=document.createElement("div"),F.id="st_pw_group_member_modal",F.className="st-pw-modal-backdrop st-pw-group-picker-backdrop",document.body.appendChild(F)),Ft(F),F.classList.remove("st-pw-hidden");const U=p?"新建分组并选择成员":v?`编辑分组「${o}」`:f?`管理角色「${o}」绑定的 User`:`编辑分组「${o}」与成员`,K=u.filter(S=>rt(S.meta).length===0).length,nt=u.filter(S=>S.meta.favorite).length,st=_==="__custom_parent__",L=!p&&g.isSubgroup?`上级大类：无（移出「${C(g.parent)}」，恢复为一级分组）`:"上级大类：无（作为一级独立分组）";F.innerHTML=`
    <div class="st-pw-group-picker-dialog ${v?"st-pw-gp-meta-only-dialog":""}" role="dialog" aria-modal="true" aria-label="${y(U)}">
      <div class="st-pw-modal-header">
        <div class="st-pw-header-left">
          <span class="st-pw-modal-title">${C(U)}</span>
        </div>
        <div class="st-pw-modal-header-actions">
          <button type="button" class="menu_button st-pw-mini-btn st-pw-gp-close-btn" title="关闭"><i class="fa-solid fa-xmark"></i> 关闭</button>
        </div>
      </div>

      <div class="st-pw-gp-controls">
        ${h?`
              <div class="st-pw-gp-name-wrap">
                <div class="st-pw-gp-field-head">
                  <span class="st-pw-gp-field-label">所属上级大类</span>
                  <button type="button" class="st-pw-link-btn st-pw-gp-quick-new-parent" title="创建一个新的上级大类文件夹并将当前分组放进去">+ 新建大类</button>
                </div>
                <div class="st-pw-gp-parent-row">
                  <select id="st_pw_gp_parent_select" class="text_pole st-pw-gp-parent-select" title="选择已有上级大类、新建上级大类，或设为一级独立分组">
                    <option value="" ${_?"":"selected"}>${L}</option>
                    ${b.map(S=>`<option value="${y(S)}" ${_===S?"selected":""}>📁 归入大类：${C(S)}</option>`).join("")}
                    <option value="__custom_parent__" ${st?"selected":""}>+ 新建上级大类…</option>
                  </select>
                  <input type="text" id="st_pw_gp_custom_parent" class="text_pole st-pw-gp-custom-parent ${st?"":"st-pw-hidden"}" placeholder="输入新大类名称（如：古风）…" value="${y($)}" autocomplete="off" />
                </div>
                <div class="st-pw-gp-field-head">
                  <span class="st-pw-gp-field-label">分组名称</span>
                  <span class="st-pw-gp-path-preview"></span>
                </div>
                <input type="text" id="st_pw_gp_group_name" class="text_pole st-pw-gp-name-input" placeholder="${_&&!st?`在「${y(_)}」下输入子分组名称…`:"输入组名（也可直接写 大类/子组，如：古风/仙侠）…"}" value="${y(A)}" autocomplete="off" />
                <div class="st-pw-gp-name-err st-pw-hidden">请先填写分组名称</div>
                ${!v&&T.length>0?`
                      <div class="st-pw-gp-samename-bar">
                        <div class="st-pw-gp-samename-head">
                          <span><i class="fa-solid fa-user-group"></i> 发现同名 User（点名字一键填组名并勾选全部同名成员）：</span>
                          <button type="button" class="st-pw-link-btn st-pw-gp-auto-all-samename" title="将所有 ≥2 个同名的 User 直接按名字各自创建并保存为分组">一键全部按同名建组 (${T.length}组)</button>
                        </div>
                        <div class="st-pw-gp-samename-chips">
                          ${T.map(S=>`
                                <button type="button" class="st-pw-filter-pill st-pw-gp-samename-chip" data-samename="${y(S.name)}" title="填入组名「${y(S.name)}」并自动勾选这 ${S.members.length} 个同名 User">
                                  ${C(S.name)} (${S.members.length})
                                </button>
                              `).join("")}
                        </div>
                      </div>
                    `:""}
              </div>
            `:""}

        ${v?"":`
              <div class="st-pw-gp-search-row">
                <div class="st-pw-gp-search-input-wrap">
                  <i class="fa-solid fa-magnifying-glass st-pw-gp-search-icon"></i>
                  <input type="text" id="st_pw_gp_search" class="text_pole st-pw-gp-search-input" placeholder="搜索 User 名称、分组、标签、世界书或角色…" autocomplete="off" />
                  <button type="button" class="st-pw-gp-search-clear st-pw-hidden" title="清空搜索">×</button>
                </div>
              </div>

              <div class="st-pw-gp-toolbar-row">
                <div class="st-pw-group-tabs st-pw-gp-tabs">
                  <button type="button" class="st-pw-filter-pill active" data-gp-tab="all">全部 (${u.length})</button>
                  <button type="button" class="st-pw-filter-pill" data-gp-tab="checked">已选 (<span class="st-pw-gp-tab-checked-num">${I.size}</span>)</button>
                  <button type="button" class="st-pw-filter-pill" data-gp-tab="ungrouped">未分组 (${K})</button>
                  ${nt>0?`<button type="button" class="st-pw-filter-pill" data-gp-tab="fav">收藏 (${nt})</button>`:""}
                </div>
                <div class="st-pw-gp-batch-btns">
                  <button type="button" class="menu_button st-pw-mini-btn st-pw-gp-select-visible">全选当前</button>
                  <button type="button" class="menu_button st-pw-mini-btn st-pw-gp-clear-visible">取消当前</button>
                </div>
              </div>

              <div class="st-pw-gp-subhint">
                ${f?"默认多选：点击整行即可勾选/取消绑定到此角色（支持 Shift 连选）":"默认多选：点击整行即可勾选，同一个 User 可同时放进多个分组（不会从原分组移出）"}
              </div>
            `}
      </div>

      ${v?"":'<div class="st-pw-gp-list"></div>'}

      <div class="st-pw-gp-footer">
        ${v?`
              <button type="button" class="st-pw-link-btn st-pw-gp-switch-members" title="展开成员列表，顺便批量勾选或移出组内 User">
                <i class="fa-solid fa-user-plus"></i> 顺便增减组内 User (${I.size})
              </button>
            `:`<span class="st-pw-gp-selected-summary">当前已勾选 <strong class="st-pw-gp-count-num">${I.size}</strong> 个 User</span>`}
        <div class="st-pw-gp-footer-btns">
          <button type="button" class="menu_button st-pw-gp-cancel-btn">取消</button>
          <button type="button" class="menu_button st-pw-primary-btn st-pw-gp-confirm-btn"></button>
        </div>
      </div>
    </div>
  `;const R=F.querySelector(".st-pw-gp-list"),Q=F.querySelector("#st_pw_gp_parent_select"),B=F.querySelector("#st_pw_gp_custom_parent"),_t=F.querySelector(".st-pw-gp-quick-new-parent"),gt=F.querySelector(".st-pw-gp-path-preview"),tt=F.querySelector("#st_pw_gp_group_name"),k=F.querySelector(".st-pw-gp-name-err"),D=F.querySelector("#st_pw_gp_search"),z=F.querySelector(".st-pw-gp-search-clear"),W=F.querySelector(".st-pw-gp-confirm-btn");function et(){if(!gt)return;let S="";Q&&(Q.value==="__custom_parent__"?S=String(B?.value||"").replaceAll("/","·").trim():S=String(Q.value||"").trim());const x=String(tt?.value||"").trim();if(Q?.value==="__custom_parent__"&&!S){gt.textContent=`待输入新大类名称 ▸ 📂 ${x.replaceAll("/","·")||"子分组"}`;return}if(S){gt.textContent=`保存后：📁 ${S} / 📂 ${x.replaceAll("/","·")||"子分组"}`;return}if(x.includes("/")){const Y=at(x);if(Y.isSubgroup){gt.textContent=`保存后：📁 ${Y.parent} / 📂 ${Y.child}`;return}}gt.textContent=`保存后：📁 ${x||"未命名"}（一级分组）`}Q?.addEventListener("change",()=>{const S=Q.value==="__custom_parent__";B?.classList.toggle("st-pw-hidden",!S),B?.classList.remove("st-pw-input-invalid"),k?.classList.add("st-pw-hidden"),et(),S?B?.focus():tt&&(tt.placeholder=Q.value?`在「${Q.value}」下输入子分组名称…`:"输入组名（也可直接写 大类/子组，如：古风/仙侠）…",tt.focus())}),_t?.addEventListener("click",()=>{Q&&(Q.value="__custom_parent__",B?.classList.remove("st-pw-hidden"),B?.classList.remove("st-pw-input-invalid"),et(),B?.focus())}),B?.addEventListener("input",()=>{B.classList.remove("st-pw-input-invalid"),k?.classList.add("st-pw-hidden"),et()}),B?.addEventListener("keydown",S=>{S.key==="Enter"&&(S.preventDefault(),tt&&!tt.value.trim()?tt.focus():W?.click())}),F.querySelectorAll(".st-pw-gp-samename-chip[data-samename]").forEach(S=>{S.addEventListener("click",()=>{const x=S.getAttribute("data-samename")||"";if(!x)return;const Y=T.find(ht=>ht.keyLower===x.toLowerCase());if(tt&&(tt.value=x,tt.classList.remove("st-pw-input-invalid"),k?.classList.add("st-pw-hidden"),et()),Y){I.clear();for(const ht of Y.members)I.add(ht.avatarId);dt()}})}),F.querySelector(".st-pw-gp-auto-all-samename")?.addEventListener("click",()=>{m.autoGroupSameName=!0;const{groupCount:S,memberCount:x}=os(u),Y=document.querySelector("#st_pw_auto_group_samename");Y&&(Y.checked=!0),qt(),O(),S>0&&globalThis.toastr?.success?.(`已按同名自动创建/归并 ${S} 个分组（共整理 ${x} 个同名 User）`)}),F.querySelector(".st-pw-gp-switch-members")?.addEventListener("click",()=>{xt({mode:"edit_group",targetName:o,draftParent:Q?Q.value:"",draftCustomParent:B?B.value:"",draftGroupName:tt?tt.value:A,onSaved:d})});function ct(){if(Q?.value==="__custom_parent__"&&!String(B?.value||"").replaceAll("/","·").trim())return k&&(k.textContent="请先输入新上级大类名称（若不需要大类，可将下拉框切回「无」）",k.classList.remove("st-pw-hidden")),B?.classList.add("st-pw-input-invalid"),B?.focus(),globalThis.toastr?.warning?.("请先输入新上级大类名称"),null;const S=String(tt?.value||"").trim();if(!S)return k&&(k.textContent="请先填写分组名称",k.classList.remove("st-pw-hidden")),tt?.classList.add("st-pw-input-invalid"),tt?.focus(),globalThis.toastr?.warning?.("请先输入分组名称"),null;let x="";Q&&(Q.value==="__custom_parent__"?x=String(B?.value||"").replaceAll("/","·").trim():x=String(Q.value||"").trim());const Y=x?`${x}/${S.replaceAll("/","·").trim()}`:S;return It(Y)||null}function it(){const S=P.trim().toLowerCase();return u.filter(x=>M==="checked"&&!I.has(x.avatarId)||M==="ungrouped"&&rt(x.meta).length>0||M==="fav"&&!x.meta.favorite?!1:mt(x,S))}function vt(){const S=I.size;F.querySelectorAll(".st-pw-gp-count-num, .st-pw-gp-tab-checked-num").forEach(x=>{x.textContent=String(S)}),F.querySelectorAll("[data-gp-tab]").forEach(x=>{x.classList.toggle("active",x.getAttribute("data-gp-tab")===M)}),W&&(p?W.innerHTML=S>0?`<i class="fa-solid fa-check"></i> 创建并加入 (${S})`:'<i class="fa-solid fa-folder-plus"></i> 创建空分组':v?W.innerHTML='<i class="fa-solid fa-check"></i> 保存修改':w?W.innerHTML=`<i class="fa-solid fa-check"></i> 保存修改 (${S})`:W.innerHTML=`<i class="fa-solid fa-check"></i> 保存成员 (${S})`)}function dt(){if(vt(),!R)return;const S=it();if(J=S.map(x=>x.avatarId),S.length===0){R.innerHTML=`<div class="st-pw-empty-state">${P.trim()?"没有匹配当前搜索词的 User，试试换个关键词":M==="checked"?"暂未勾选任何 User，切回「全部」点击任意行即可多选":"当前筛选下暂无 User"}</div>`;return}R.innerHTML=S.map(x=>{const Y=I.has(x.avatarId),ht=jt(x.avatarId),bt=rt(x.meta),$t=w&&o?bt.filter(be=>be!==o):bt,Mt=$t.slice(0,2),Nt=$t.length-Mt.length,Zt=Mt.map(be=>`<span class="st-pw-tiny-tag">${w?`也在:${C(be)}`:C(be)}</span>`).join("")+(Nt>0?`<span class="st-pw-tiny-tag" title="${y($t.join(" / "))}">+${Nt}组</span>`:""),Bt=x.meta.boundCharacters?.length||0,he=[];return he.push(x.lorebook?`<span class="st-pw-item-book">${C(x.lorebook)}</span>`:'<span class="st-pw-muted">未绑书</span>'),Bt>0&&he.push(`<span>· 绑${Bt}卡${Bt===1?`(${C(x.meta.boundCharacters[0])})`:""}</span>`),x.meta.tags?.length&&he.push(`<span class="st-pw-muted">· #${C(x.meta.tags.slice(0,2).join(" #"))}</span>`),`
          <div class="st-pw-gp-item ${Y?"is-checked":""}" data-avatar-id="${y(x.avatarId)}">
            <input type="checkbox" class="st-pw-gp-check" data-avatar-id="${y(x.avatarId)}" ${Y?"checked":""} aria-label="勾选 ${y(x.name)}" />
            <img class="st-pw-item-avatar st-pw-gp-avatar b-loaded loaded" src="${y(x.avatarUrl)}" data-real-src="${y(x.avatarUrl)}" data-no-lazy="1" data-loaded="true" data-avatar-id="${y(x.avatarId)}" data-fallback-src="${y(ht)}" decoding="async" alt="" />
            <div class="st-pw-item-main">
              <div class="st-pw-item-title-line">
                <span class="st-pw-item-name">${C(x.name)}</span>
                ${x.isActive?'<span class="st-pw-tiny-tag">当前</span>':""}
                ${Zt}
              </div>
              <div class="st-pw-item-sub-line">
                ${he.join(" ")}
              </div>
            </div>
          </div>
        `}).join(""),Rt(R)}function Xt(S,x,Y=!1){if(!S||!R)return;const ht=typeof x=="boolean"?x:!I.has(S);if(Y&&j&&j!==S){const bt=J.indexOf(j),$t=J.indexOf(S);if(bt!==-1&&$t!==-1){const[Mt,Nt]=bt<$t?[bt,$t]:[$t,bt];for(let Zt=Mt;Zt<=Nt;Zt++){const Bt=J[Zt];ht?I.add(Bt):I.delete(Bt)}}else ht?I.add(S):I.delete(S)}else ht?I.add(S):I.delete(S);if(j=S,M==="checked"&&!ht){const bt=R.scrollTop;dt(),R.scrollTop=bt;return}R.querySelectorAll(".st-pw-gp-item").forEach(bt=>{const $t=bt.getAttribute("data-avatar-id"),Mt=I.has($t);bt.classList.toggle("is-checked",Mt);const Nt=bt.querySelector(".st-pw-gp-check");Nt&&Nt.checked!==Mt&&(Nt.checked=Mt)}),vt()}const qt=()=>{F.classList.add("st-pw-hidden")};F.querySelector(".st-pw-gp-close-btn")?.addEventListener("click",qt),F.querySelector(".st-pw-gp-cancel-btn")?.addEventListener("click",qt),tt?.addEventListener("input",()=>{k?.classList.add("st-pw-hidden"),tt.classList.remove("st-pw-input-invalid"),et()}),tt?.addEventListener("keydown",S=>{S.key==="Enter"&&(S.preventDefault(),p&&I.size===0&&D?D.focus():W?.click())});let Ae=!1;D?.addEventListener("compositionstart",()=>{Ae=!0}),D?.addEventListener("compositionend",S=>{Ae=!1,P=S.target.value||"",z?.classList.toggle("st-pw-hidden",!P),R&&(R.scrollTop=0),dt()}),D?.addEventListener("input",S=>{P=S.target.value||"",z?.classList.toggle("st-pw-hidden",!P),!Ae&&(R&&(R.scrollTop=0),dt())}),z?.addEventListener("click",()=>{P="",D&&(D.value="",D.focus()),z.classList.add("st-pw-hidden"),R&&(R.scrollTop=0),dt()}),F.querySelectorAll("[data-gp-tab]").forEach(S=>{S.addEventListener("click",()=>{const x=S.getAttribute("data-gp-tab")||"all";M!==x&&(M=x,R&&(R.scrollTop=0),dt())})}),F.querySelector(".st-pw-gp-select-visible")?.addEventListener("click",()=>{if(R){for(const S of J)I.add(S);R.querySelectorAll(".st-pw-gp-item").forEach(S=>{S.classList.add("is-checked");const x=S.querySelector(".st-pw-gp-check");x&&(x.checked=!0)}),vt()}}),F.querySelector(".st-pw-gp-clear-visible")?.addEventListener("click",()=>{if(R){for(const S of J)I.delete(S);if(M==="checked"){dt();return}R.querySelectorAll(".st-pw-gp-item").forEach(S=>{S.classList.remove("is-checked");const x=S.querySelector(".st-pw-gp-check");x&&(x.checked=!1)}),vt()}}),R?.addEventListener("click",S=>{const x=S.target.closest(".st-pw-gp-item");if(!x)return;const Y=x.getAttribute("data-avatar-id");Y&&(S.target.classList.contains("st-pw-gp-check")?Xt(Y,S.target.checked,!!S.shiftKey):(S.preventDefault(),Xt(Y,!I.has(Y),!!S.shiftKey)))}),W?.addEventListener("click",async()=>{if(p){const S=ct();if(!S)return;m.groups.includes(S)||m.groups.push(S);for(const Y of I)zt(ot(Y),S);const x=at(S);if(Array.isArray(m.excludedAutoSameNames)){const Y=new Set([S.toLowerCase(),(x.child||x.fullName).toLowerCase()]);m.excludedAutoSameNames=m.excludedAutoSameNames.filter(ht=>!Y.has(String(ht||"").trim().toLowerCase()))}r.batchAssignTarget=null,x.isSubgroup&&r.collapsedSections.delete(`gparent:${x.parent}`),r.collapsedSections.delete(`group:${S}`),wt(),N(),q(),qt(),O(),d?.(S,[...I]),globalThis.toastr?.success?.(I.size>0?`已创建分组「${S}」并加入 ${I.size} 个 User`:`已创建分组「${S}」`);return}if(v&&o){const S=ct();if(!S)return;if(S===o){qt();return}Te(new Map([[o,S]]));const x=at(S);r.batchAssignTarget=null,wt(),N(),q(),qt(),O(),d?.(S,[...I]),globalThis.toastr?.success?.(!g.isSubgroup&&x.isSubgroup?`已将「${o}」归入大类「${x.parent}」`:g.isSubgroup&&!x.isSubgroup?`已将「${S}」移出大类，恢复为一级分组`:`已更新分组为「${S}」`);return}if(w&&o){const S=ct();if(!S)return;S!==o?Te(new Map([[o,S]])):m.groups.includes(S)||m.groups.push(S);for(const Y of u){const ht=ot(Y.avatarId),bt=E.has(Y.avatarId);I.has(Y.avatarId)?zt(ht,S):(S===o||bt)&&se(ht,S)}const x=at(S);r.batchAssignTarget=null,x.isSubgroup&&r.collapsedSections.delete(`gparent:${x.parent}`),r.collapsedSections.delete(`group:${S}`),wt(),N(),q(),qt(),O(),d?.(S,[...I]),globalThis.toastr?.success?.(`已保存分组「${S}」（共 ${I.size} 人）`);return}if(f&&o){W.disabled=!0;for(const S of u){const x=E.has(S.avatarId),Y=I.has(S.avatarId);!x&&Y?await Et(S.avatarId,o,{skipRefresh:!0}):x&&!Y&&await Jt(S.avatarId,o,{skipRefresh:!0})}r.batchAssignTarget=null,r.collapsedSections.delete(`char:${o}`),wt(),N(),q(),qt(),O(),d?.(o,[...I]),globalThis.toastr?.success?.(`已更新角色「${o}」绑定的 User（共 ${I.size} 人）`)}}),et(),dt(),requestAnimationFrame(()=>{st&&B?B.focus({preventScroll:!0}):(p||v)&&tt?tt.focus({preventScroll:!0}):D&&D.focus({preventScroll:!0})})}function ys(t){const e=String(t||"").trim();if(!e)return;const a=Z(),{customGroups:n}=Vt(a),s=new Map;for(const h of n){const g=at(h.name);g.isSubgroup&&s.set(g.parent,(s.get(g.parent)||0)+1)}const i=n.filter(h=>{const g=at(h.name);return g.isSubgroup&&g.parent===e}),c=n.filter(h=>!at(h.name).isSubgroup&&h.name!==e&&!(s.get(h.name)>0)),d=[...i.map(h=>({fullName:h.name,displayName:at(h.name).child,memberCount:h.members.length,wasChild:!0})),...c.map(h=>({fullName:h.name,displayName:h.name,memberCount:h.members.length,wasChild:!1}))],m=new Set(i.map(h=>h.name));let u=document.querySelector("#st_pw_group_member_modal");u||(u=document.createElement("div"),u.id="st_pw_group_member_modal",u.className="st-pw-modal-backdrop st-pw-group-picker-backdrop",document.body.appendChild(u)),Ft(u),u.classList.remove("st-pw-hidden");const o=`编辑大类文件夹「${e}」`;u.innerHTML=`
    <div class="st-pw-group-picker-dialog" role="dialog" aria-modal="true" aria-label="${y(o)}">
      <div class="st-pw-modal-header">
        <div class="st-pw-header-left">
          <span class="st-pw-modal-title">${C(o)}</span>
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
        ${d.length===0?'<div class="st-pw-empty-state">暂无可调整的子分组或独立分组</div>':d.map(h=>{const g=m.has(h.fullName);return`
                    <div class="st-pw-gp-item ${g?"is-checked":""}" data-folder-name="${y(h.fullName)}">
                      <input type="checkbox" class="st-pw-gp-check" data-folder-name="${y(h.fullName)}" ${g?"checked":""} />
                      <div class="st-pw-item-main">
                        <div class="st-pw-item-title-line">
                          <i class="fa-${h.wasChild?"solid fa-folder-tree":"regular fa-folder"}" style="opacity:0.8;"></i>
                          <span class="st-pw-item-name">${C(h.displayName)}</span>
                          <span class="st-pw-tiny-tag">${h.memberCount} 人</span>
                          <span class="st-pw-tiny-tag">${h.wasChild?"当前子组":"独立分组"}</span>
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
  `;const l=()=>u.classList.add("st-pw-hidden");u.querySelector(".st-pw-gp-close-btn")?.addEventListener("click",l),u.querySelector(".st-pw-gp-cancel-btn")?.addEventListener("click",l);const p=u.querySelector("#st_pw_parent_edit_name"),w=u.querySelector(".st-pw-gp-name-err"),v=u.querySelector(".st-pw-gp-list"),f=u.querySelector(".st-pw-gp-count-num");p?.addEventListener("input",()=>{p.classList.remove("st-pw-input-invalid"),w?.classList.add("st-pw-hidden")}),v?.addEventListener("click",h=>{const g=h.target.closest(".st-pw-gp-item");if(!g)return;const b=g.getAttribute("data-folder-name");if(!b)return;const _=h.target.classList.contains("st-pw-gp-check")?h.target.checked:!m.has(b);h.target.classList.contains("st-pw-gp-check")||h.preventDefault(),_?m.add(b):m.delete(b),g.classList.toggle("is-checked",_);const $=g.querySelector(".st-pw-gp-check");$&&($.checked=_),f&&(f.textContent=String(m.size))}),u.querySelector(".st-pw-gp-confirm-btn")?.addEventListener("click",()=>{const h=String(p?.value||"").replaceAll("/","·").trim();if(!h){w?.classList.remove("st-pw-hidden"),p?.classList.add("st-pw-input-invalid"),p?.focus(),globalThis.toastr?.warning?.("请填写大类名称");return}const g=new Map;if(h!==e){const b=V();((b.groups||[]).includes(e)||Object.values(b.profiles||{}).some(_=>rt(_).includes(e)))&&g.set(e,h)}for(const b of d){const _=m.has(b.fullName);if(b.wasChild){const $=_?`${h}/${b.displayName}`:b.displayName;$!==b.fullName&&g.set(b.fullName,$)}else _&&g.set(b.fullName,`${h}/${b.displayName}`)}g.size>0&&Te(g),r.activeFilter===`gparent:${e}`&&(r.activeFilter=m.size>0?`gparent:${h}`:"all"),r.collapsedSections.delete(`gparent:${h}`),wt(),N(),q(),l(),O(),globalThis.toastr?.success?.(`已保存大类「${h}」（共 ${m.size} 个子分组）`)}),requestAnimationFrame(()=>{p?.focus({preventScroll:!0})})}function Pt(t,e,a=""){const n=kt(t);return`
    <button type="button" class="st-pw-right-block-toggle" data-block-id="${y(t)}" title="点击折叠或展开此栏（自动记住折叠状态）">
      <i class="fa-solid fa-chevron-${n?"right":"down"} st-pw-folder-arrow"></i>
      <span class="st-pw-block-title">${C(e)}</span>
      ${n&&a?`<span class="st-pw-block-summary-pill">${C(a)}</span>`:""}
    </button>
  `}function La(t,e,a=""){const n=Array.isArray(t?.meta?.boundCharacters)?t.meta.boundCharacters:[],s=String(a||"").toLowerCase(),i=[...n].sort((o,l)=>{const p=s&&o.toLowerCase()===s,w=s&&l.toLowerCase()===s;return p!==w?p?-1:1:0}),c=i.length,d=r.expandedBoundCharsForAvatar.has(t.avatarId),m=c>Le&&!d,u=m?i.slice(0,Le):i;return`
    <div class="st-pw-char-chips-row">
      ${c===0?'<span class="st-pw-muted" style="font-size:0.82rem;">未绑定角色</span>':u.map(o=>`
                  <span class="st-pw-char-chip">
                    <span class="st-pw-char-chip-jump" data-char="${y(o)}" title="点击在左侧筛选该角色组下的所有 User">${C(o)}</span>
                    <button type="button" class="st-pw-chip-remove" data-char="${y(o)}" title="移出该角色组">×</button>
                  </span>
                `).join("")}
      ${c>Le?`
            <button type="button" class="menu_button st-pw-mini-btn st-pw-toggle-all-bound-chars" data-avatar-id="${y(t.avatarId)}">
              ${m?`展开全部 ${c} 个 ▾`:`收起 (${c}) ▴`}
            </button>
          `:""}
      ${c>=2?`
            <button type="button" class="menu_button st-pw-mini-btn st-pw-clear-persona-chars-btn" data-avatar-id="${y(t.avatarId)}" title="一键清空此 User 绑定的全部角色卡">
              清空绑定 (${c})
            </button>
          `:""}
      <select id="st_pw_bind_char_select" class="text_pole st-pw-char-add-select">
        <option value="">+ 选择角色卡加入该角色组…</option>
        ${e.map(o=>`<option value="${y(o.name)}">${C(o.name)}</option>`).join("")}
        <option value="__custom__">手动输入角色名…</option>
      </select>
    </div>
  `}function Ea(t){const e=Ut(t.avatarId),a=kt("right:stats"),n=`${e.charCount}角 · ${e.chatCount}档 · ${Pe(e.durationMs)}`;return`
    <div class="st-pw-block ${a?"is-block-collapsed":""}">
      <div class="st-pw-block-header">
        ${Pt("right:stats","使用足迹统计",n)}
        <div class="st-pw-inline-header-btns">
          <button type="button" class="menu_button st-pw-mini-btn st-pw-scan-history-btn" ${r.isScanningHistory?"disabled":""} title="扫描酒馆内所有角色卡的历史聊天档，自动回溯统计每个 User 聊过的角色卡、档数与时长">
            <i class="fa-solid fa-${r.isScanningHistory?"spinner fa-spin":"chart-simple"}"></i>
            ${r.isScanningHistory?C(r.scanProgressText||"扫描中…"):"扫描历史档"}
          </button>
          ${!a&&e.byCharacter.length>0?`
                <button type="button" class="menu_button st-pw-mini-btn st-pw-toggle-stats-detail-btn">
                  ${r.showStatsDetail?"收起明细":"角色明细"}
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

            ${r.showStatsDetail&&e.byCharacter.length>0?`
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
  `}function Ta(t){const e=t.meta,a=Array.isArray(e.presets)?e.presets:[],n=kt("right:presets");return`
    <div class="st-pw-block ${n?"is-block-collapsed":""}">
      <div class="st-pw-block-header">
        ${Pt("right:presets",`变体、分享包 & 状态快照 (${a.length})`,`${a.length} 套快照`)}
        <div class="st-pw-inline-header-btns">
          <button type="button" class="menu_button st-pw-mini-btn st-pw-save-preset-btn" title="将当前人设描述、主世界书及条目开关、附加书与随身设定保存为一套状态快照">
            + 存快照
          </button>
          <button type="button" class="menu_button st-pw-mini-btn st-pw-clone-variant-btn" title="完整克隆此 User（连带头像、描述、世界书、随身设定、所属角色组/自定义组及快照）">
            <i class="fa-solid fa-copy"></i> 克隆变体
          </button>
          <button type="button" class="menu_button st-pw-mini-btn st-pw-export-persona-btn" data-avatar-id="${y(t.avatarId)}" title="导出当前人设分享包（含头像、描述、随身设定、状态快照，可选打包关联世界书）">
            <i class="fa-solid fa-file-export"></i> 导出分享
          </button>
          <button type="button" class="menu_button st-pw-mini-btn st-pw-import-share-pack-btn" title="导入单人设或多选人设分享包 (.json)">
            <i class="fa-solid fa-file-import"></i> 导入分享
          </button>
        </div>
      </div>
      ${n?"":a.length===0?'<div class="st-pw-muted-hint">可保存多套「人设描述 + 主世界书条目开关 + 附加书 + 随身设定」状态快照（如日常态/战斗态/IF线），也可一键导出人设分享包发给好友。</div>':`
              <div class="st-pw-compact-rows">
                ${a.map(s=>{const i=e.activePresetId===s.id,c=Array.isArray(s.extraWorldbooks)?s.extraWorldbooks.filter(o=>o.enabled).length:0,d=Array.isArray(s.traits)?s.traits.filter(o=>o.enabled).length:0,m=s.primaryEntryStates&&typeof s.primaryEntryStates=="object"?Object.values(s.primaryEntryStates).filter(o=>o&&!o.disable).length:null,u=[s.lorebook?`${s.lorebook}${m!==null?`(${m}条开)`:""}`:"无主书"];return c&&u.push(`+${c}书`),d&&u.push(`${d}设定`),u.push(`${String(s.description||"").length}字`),`
                      <div class="st-pw-compact-row ${i?"is-active-preset":""}" data-preset-id="${y(s.id)}">
                        <span class="st-pw-mode-tag ${i?"is-constant":"is-keyword"} st-pw-apply-preset-btn" data-preset-id="${y(s.id)}" title="点击切换到此状态快照">
                          <span class="st-pw-dot"></span>${i?"当前快照":"快照"}
                        </span>
                        <span class="st-pw-row-main-text st-pw-apply-preset-btn" data-preset-id="${y(s.id)}" title="点击切换到此状态快照">
                          <strong>${C(s.name)}</strong>
                          <small class="st-pw-muted"> · ${C(u.join(" · "))}</small>
                        </span>
                        <button type="button" class="menu_button st-pw-mini-btn st-pw-apply-preset-btn" data-preset-id="${y(s.id)}" title="一键恢复此快照的描述、世界书条目开关与随身设定">
                          切换
                        </button>
                        <button type="button" class="menu_button st-pw-mini-btn st-pw-overwrite-preset-btn" data-preset-id="${y(s.id)}" title="用当前最新状态覆盖更新此快照">
                          更新
                        </button>
                        <button type="button" class="menu_button st-pw-mini-btn st-pw-preset-to-variant-btn" data-preset-id="${y(s.id)}" title="将此快照直接派生为一个新的独立 User 人设">
                          派生User
                        </button>
                        <button type="button" class="st-pw-icon-btn st-pw-delete-preset-btn" data-preset-id="${y(s.id)}" title="删除此快照">
                          <i class="fa-solid fa-xmark"></i>
                        </button>
                      </div>
                    `}).join("")}
              </div>
            `}
    </div>
  `}function _s(t,e,a,n,s,i=!1){const c=t.meta,d=['<option value="">— 未绑定 —</option>',...e.map(h=>`<option value="${y(h)}" ${t.lorebook===h?"selected":""}>${C(h)}</option>`)].join(""),m=n&&c.boundCharacters.some(h=>h.toLowerCase()===n.toLowerCase()),u=a.filter(h=>!c.boundCharacters.some(g=>g.toLowerCase()===h.name.toLowerCase())),o=kt("right:binding"),l=kt("right:worldbooks"),p=kt("right:traits"),w=kt("right:desc"),v=c.extraWorldbooks.filter(h=>h.enabled).length,f=c.traits.filter(h=>h.enabled).length;return`
    <div class="st-pw-detail-top">
      <div class="st-pw-detail-user-row">
        <img class="st-pw-detail-avatar b-loaded loaded" src="${y(t.avatarUrl)}" data-real-src="${y(t.avatarUrl)}" data-no-lazy="1" data-loaded="true" data-avatar-id="${y(t.avatarId)}" data-fallback-src="${y(jt(t.avatarId))}" decoding="async" alt="" />
        <div class="st-pw-detail-user-info">
          <div class="st-pw-detail-name-line">
            <strong>${C(t.name)}</strong>
            <span class="st-pw-mono-id">${C(t.avatarId)}</span>
            <button type="button" class="menu_button st-pw-mini-btn st-pw-change-avatar-btn" data-avatar-id="${y(t.avatarId)}" title="直接上传更换该 User 的头像">
              <i class="fa-solid fa-image"></i> 换头像
            </button>
            <button type="button" class="menu_button st-pw-mini-btn st-pw-export-persona-btn" data-avatar-id="${y(t.avatarId)}" title="导出此人设分享包">
              <i class="fa-solid fa-file-export"></i> 导出分享包
            </button>
            ${i?`<button type="button" class="menu_button st-pw-mini-btn st-pw-avatar-rotation-btn">
              <i class="fa-solid fa-images" aria-hidden="true"></i> 头像轮换
            </button>`:""}
          </div>
          <div class="st-pw-detail-meta-inputs">
            <input type="text" id="st_pw_detail_tags" class="text_pole" placeholder="标签 (逗号分隔)" value="${y(c.tags.join(", "))}" />
          </div>
          ${Ia(t,s)}
        </div>
        <div>
          ${t.isActive?'<span class="st-pw-current-pill">当前使用中</span>':`<button type="button" class="menu_button st-pw-primary-btn st-pw-detail-switch-btn" data-avatar-id="${y(t.avatarId)}">切换为此 User</button>`}
        </div>
      </div>
    </div>

    <!-- 使用足迹统计 -->
    ${Ea(t)}

    <!-- 绑定角色卡（绑在同一个角色卡下的多个 User 会自动在左侧归为一组） -->
    <div class="st-pw-block ${o?"is-block-collapsed":""}">
      <div class="st-pw-block-header">
        ${Pt("right:binding","绑定角色卡",`已绑 ${c.boundCharacters.length} 卡`)}
        ${n&&!m?`<button type="button" id="st_pw_bind_current_char_btn" class="menu_button st-pw-mini-btn" data-char="${y(n)}">+ 绑到当前角色「${C(n)}」</button>`:""}
      </div>
      ${o?"":La(t,u,n)}
    </div>

    <!-- 变体克隆 & 状态快照预设 -->
    ${Ta(t)}

    <!-- 世界书绑定 -->
    <div class="st-pw-block ${l?"is-block-collapsed":""}">
      <div class="st-pw-block-header">
        ${Pt("right:worldbooks","世界书绑定",`${t.lorebook?`主:${t.lorebook}`:"未绑主书"}${v?` · +${v}书`:""}`)}
      </div>
      ${l?"":`
            <div class="st-pw-wb-bind-row">
              <span class="st-pw-field-label">主世界书</span>
              <select id="st_pw_primary_book_select" class="text_pole st-pw-flex-select">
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
              <select id="st_pw_add_extra_book_select" class="text_pole st-pw-flex-select">
                <option value="">添加额外关联世界书…</option>
                ${e.filter(h=>h!==t.lorebook&&!c.extraWorldbooks.some(g=>g.name===h)).map(h=>`<option value="${y(h)}">${C(h)}</option>`).join("")}
              </select>
              <button type="button" id="st_pw_add_extra_book_btn" class="menu_button">添加</button>
            </div>

            ${c.extraWorldbooks.length>0?`
                  <div class="st-pw-compact-rows">
                    ${c.extraWorldbooks.map((h,g)=>`
                          <div class="st-pw-compact-row ${h.enabled?"":"is-disabled"}" data-idx="${g}">
                            <input type="checkbox" class="st-pw-toggle-extra-book" data-idx="${g}" ${h.enabled?"checked":""} />
                            <span class="st-pw-row-main-text">${C(h.name)}</span>
                            <button type="button" class="menu_button st-pw-mini-btn st-pw-act-popup-book" data-book="${y(h.name)}">条目</button>
                            <button type="button" class="menu_button st-pw-mini-btn st-pw-act-jump-book" data-book="${y(h.name)}">跳转</button>
                            <button type="button" class="st-pw-icon-btn st-pw-remove-extra-book" data-idx="${g}" title="移除"><i class="fa-solid fa-xmark"></i></button>
                          </div>
                        `).join("")}
                  </div>
                `:""}
          `}
    </div>

    <!-- 随身设定 -->
    <div class="st-pw-block ${p?"is-block-collapsed":""}">
      <div class="st-pw-block-header">
        ${Pt("right:traits",`随身设定 (${f}/${c.traits.length})`,`${f}/${c.traits.length} 启用`)}
        ${p?"":'<button type="button" id="st_pw_add_trait_btn" class="menu_button st-pw-mini-btn">+ 添加设定</button>'}
      </div>
      ${p?"":c.traits.length===0?'<div class="st-pw-muted-hint">可添加随该 User 独立开关的补充设定片段（支持常驻或关键词触发）。</div>':`
              <div class="st-pw-compact-rows">
                ${c.traits.map((h,g)=>{const b=r.expandedTraitIdx===g,_=h.triggerMode==="keyword";return`
                      <div class="st-pw-trait-row ${h.enabled?"":"is-disabled"}" data-idx="${g}">
                        <div class="st-pw-compact-row">
                          <input type="checkbox" class="st-pw-trait-enable" data-idx="${g}" ${h.enabled?"checked":""} />
                          <button type="button" class="st-pw-mode-tag ${_?"is-keyword":"is-constant"} st-pw-trait-toggle-mode" data-idx="${g}" title="点击切换常驻 / 关键词">
                            <span class="st-pw-dot"></span>${_?"关键词":"常驻"}
                          </button>
                          <span class="st-pw-row-main-text st-pw-trait-expand" data-idx="${g}">
                            ${C(h.title||`设定 #${g+1}`)}
                            ${_&&h.keywords?`<small class="st-pw-muted"> (${C(h.keywords)})</small>`:""}
                          </span>
                          <button type="button" class="st-pw-icon-btn st-pw-trait-expand" data-idx="${g}">
                            <i class="fa-solid fa-chevron-${b?"up":"down"}"></i>
                          </button>
                          <button type="button" class="st-pw-icon-btn st-pw-trait-delete" data-idx="${g}" title="删除">
                            <i class="fa-solid fa-xmark"></i>
                          </button>
                        </div>
                        ${b?`
                              <div class="st-pw-trait-editor">
                                <div class="st-pw-form-grid">
                                  <input type="text" class="text_pole st-pw-trait-title" data-idx="${g}" placeholder="标题" value="${y(h.title)}" />
                                  <input type="text" class="text_pole st-pw-trait-keywords" data-idx="${g}" placeholder="触发关键词（逗号分隔，仅关键词模式生效）" value="${y(h.keywords||"")}" />
                                </div>
                                <textarea class="text_pole st-pw-trait-content" data-idx="${g}" rows="4" placeholder="设定内容…">${C(h.content||"")}</textarea>
                              </div>
                            `:""}
                      </div>
                    `}).join("")}
              </div>
            `}
    </div>

    <!-- 人设描述 & 备注 -->
    <div class="st-pw-block ${w?"is-block-collapsed":""}">
      <div class="st-pw-block-header">
        ${Pt("right:desc","人设描述 & 备注",`描述 ${(t.description||"").length} 字`)}
        ${w?"":'<button type="button" id="st_pw_save_base_desc_btn" class="menu_button st-pw-mini-btn">保存描述</button>'}
      </div>
      ${w?"":`
            <div class="st-pw-form-grid">
              <div>
                <label class="st-pw-sub-label">原生人设描述 (Persona Description)</label>
                <textarea id="st_pw_base_description" class="text_pole" rows="6" placeholder="发送给 AI 的基础人设描述…">${C(t.description)}</textarea>
              </div>
              <div>
                <label class="st-pw-sub-label">私密备注（仅自己可见，不发给 AI）</label>
                <textarea id="st_pw_private_note" class="text_pole" rows="6" placeholder="备注适用角色卡或剧情线…">${C(c.note)}</textarea>
              </div>
            </div>
          `}
    </div>
  `}function Ve(t,e,a){const n=V(),s=()=>{Ct({forceRight:!0}),Ht({force:!0})};t.querySelector(".st-pw-close-wardrobe-btn")?.addEventListener("click",()=>{t.classList.add("st-pw-hidden")}),t.querySelectorAll(".st-pw-do-self-update-btn").forEach(o=>{o.addEventListener("click",async l=>{l.stopPropagation(),await Ps()})}),t.querySelectorAll(".st-pw-dismiss-update-btn").forEach(o=>{o.addEventListener("click",l=>{l.stopPropagation(),r.updateDismissedThisSession=!0,N(),s()})}),t.querySelectorAll(".st-pw-manual-check-update-btn").forEach(o=>{o.addEventListener("click",async l=>{l.stopPropagation(),await xs({manual:!0})})}),t.querySelector(".st-pw-refresh-host-btn")?.addEventListener("click",async()=>{await ft(),await De({manual:!0})}),t.querySelector(".st-pw-modal-create-btn")?.addEventListener("click",()=>{document.querySelector("#create_dummy_persona")?.click()}),t.querySelector(".st-pw-modal-upload-btn")?.addEventListener("click",async()=>{await Fe({targetAvatarId:""})}),t.querySelectorAll(".st-pw-toggle-more-tools-btn").forEach(o=>{o.addEventListener("click",l=>{l.stopPropagation(),r.showLeftMoreTools=!r.showLeftMoreTools,N(),s()})}),t.querySelectorAll(".st-pw-sort-select").forEach(o=>{o.addEventListener("change",l=>{n.sortBy=l.target.value||"default",l.target.blur?.(),q(),N(),s()})}),t.querySelectorAll(".st-pw-view-seg-btn[data-view-mode]").forEach(o=>{o.addEventListener("click",l=>{l.stopPropagation();const p=o.getAttribute("data-view-mode")||"standard";n.viewMode!==p&&(n.viewMode=p,q(),N(),s())})});const i=()=>{const{characterGroups:o,customGroups:l}=Vt(a||Z()),p=ae(l),w=[];for(const v of o)w.push(v.id);for(const v of l)w.push(v.id);for(const v of p)v.kind==="parent"&&w.push(v.sectionId);return w.push("other_chars_archive","multi_char_general","ungrouped"),w};t.querySelectorAll(".st-pw-quick-fold-toggle-btn").forEach(o=>{o.addEventListener("click",l=>{l.stopPropagation();const{customGroups:p}=Vt(a||Z());if([...ae(p).map(w=>w.sectionId),"ungrouped"].some(w=>!r.collapsedSections.has(w)))for(const w of i())r.collapsedSections.add(w);else r.collapsedSections.clear(),r.collapsedSections.add("other_chars_archive");wt(),N(),s()})}),t.querySelectorAll(".st-pw-toggle-samename-btn").forEach(o=>{o.addEventListener("click",l=>{l.stopPropagation(),n.autoGroupSameName=!n.autoGroupSameName,n.autoGroupSameName&&(n.excludedAutoSameNames=[]);const p=document.querySelector("#st_pw_auto_group_samename");p&&(p.checked=!!n.autoGroupSameName),q(),N(),s();const w=ye(a||Z());n.autoGroupSameName?globalThis.toastr?.success?.(w.length>0?`已开启「同名自动成组」：已自动将 ${w.length} 组同名 User 归入对应分组`:"已开启「同名自动成组」（当存在 ≥2 个同名 User 时将自动归为一组）"):globalThis.toastr?.info?.("已关闭「同名自动成组」（已手动保存的自定义分组仍保留）")})}),t.querySelectorAll(".st-pw-collapse-all-folders-btn").forEach(o=>{o.addEventListener("click",l=>{l.stopPropagation();for(const p of i())r.collapsedSections.add(p);wt(),N(),s()})}),t.querySelectorAll(".st-pw-expand-all-folders-btn").forEach(o=>{o.addEventListener("click",l=>{l.stopPropagation(),r.collapsedSections.clear(),wt(),N(),s()})}),t.querySelectorAll(".st-pw-sync-cloud-avatars-btn").forEach(o=>{o.addEventListener("click",async l=>{l.stopPropagation(),await ft(),await De({manual:!0})})}),t.querySelectorAll(".st-pw-export-persona-btn").forEach(o=>{o.addEventListener("click",async l=>{l.stopPropagation();const p=o.getAttribute("data-avatar-id")||e?.avatarId||"";p&&await ze([p])})}),t.querySelectorAll(".st-pw-import-share-pack-btn").forEach(o=>{o.addEventListener("click",l=>{l.stopPropagation(),ws()})}),t.querySelectorAll(".st-pw-right-block-toggle").forEach(o=>{o.addEventListener("click",l=>{l.stopPropagation();const p=o.getAttribute("data-block-id");p&&(Xa(p),s())})}),t.querySelectorAll(".st-pw-toggle-all-bound-chars").forEach(o=>{o.addEventListener("click",l=>{l.stopPropagation();const p=o.getAttribute("data-avatar-id")||e?.avatarId||"";p&&(r.expandedBoundCharsForAvatar.has(p)?r.expandedBoundCharsForAvatar.delete(p):r.expandedBoundCharsForAvatar.add(p),N(),s())})}),t.querySelectorAll(".st-pw-clear-persona-chars-btn").forEach(o=>{o.addEventListener("click",async l=>{l.stopPropagation();const p=o.getAttribute("data-avatar-id")||e?.avatarId||"";p&&await cs(p)})}),t.querySelectorAll(".st-pw-change-avatar-btn").forEach(o=>{o.addEventListener("click",async l=>{l.stopPropagation();const p=o.getAttribute("data-avatar-id")||e?.avatarId||"";p&&await Fe({targetAvatarId:p})})}),t.querySelector(".st-pw-preview-active-prompt-btn")?.addEventListener("click",async()=>{await $s()});const c=t.querySelector("#st_pw_search_input");let d=!1;const m=o=>{const l=o.selectionStart;Ht({force:!0});const p=t.querySelector("#st_pw_search_input");p&&(p.focus({preventScroll:!0}),typeof l=="number"&&p.setSelectionRange(l,l))};if(c?.addEventListener("compositionstart",()=>{d=!0}),c?.addEventListener("compositionend",o=>{d=!1,r.searchQuery=o.target.value,m(o.target)}),c?.addEventListener("input",o=>{r.searchQuery=o.target.value,!(d||o.isComposing)&&m(o.target)}),t.querySelectorAll(".st-pw-filter-pill[data-filter]").forEach(o=>{o.addEventListener("click",()=>{r.activeFilter=o.getAttribute("data-filter")||"all",s()})}),t.querySelectorAll(".st-pw-char-filter-select").forEach(o=>{o.addEventListener("change",l=>{r.activeFilter=l.target.value||"all",l.target.blur?.(),s()})}),t.querySelectorAll(".st-pw-folder-toggle").forEach(o=>{o.addEventListener("click",()=>{const l=o.getAttribute("data-section-id");l&&(r.collapsedSections.has(l)?r.collapsedSections.delete(l):r.collapsedSections.add(l),wt(),s())})}),t.querySelector("#st_pw_create_char_group_select, #st_pw_inline_char_group_select")?.addEventListener("change",o=>{const l=o.target.value;o.target.value="",l&&xt({mode:"edit_character",targetName:l,preselectedIds:e?[e.avatarId]:[]})}),t.querySelectorAll(".st-pw-open-batch-char").forEach(o=>{o.addEventListener("click",l=>{l.stopPropagation();const p=o.getAttribute("data-char-name");p&&xt({mode:"edit_character",targetName:p})})}),t.querySelectorAll(".st-pw-open-batch-group").forEach(o=>{o.addEventListener("click",l=>{l.stopPropagation();const p=o.getAttribute("data-group-name");p&&xt({mode:"edit_group",targetName:p})})}),t.querySelectorAll(".st-pw-close-batch").forEach(o=>{o.addEventListener("click",()=>{r.batchAssignTarget=null,s()})}),t.querySelectorAll(".st-pw-batch-check").forEach(o=>{o.addEventListener("change",l=>{const p=l.target.getAttribute("data-target-type"),w=l.target.getAttribute("data-target-name"),v=l.target.getAttribute("data-avatar-id");if(!(!w||!v)){if(p==="character")l.target.checked?Et(v,w):Jt(v,w);else if(p==="group"){const f=ot(v);l.target.checked?zt(f,w):se(f,w),q(),s()}}})}),t.querySelector(".st-pw-add-group-btn, .st-pw-inline-add-group-btn")?.addEventListener("click",()=>{xt({mode:"create_group"})}),t.querySelectorAll(".st-pw-add-subgroup-btn").forEach(o=>{o.addEventListener("click",l=>{l.stopPropagation();const p=o.getAttribute("data-parent-name")||"";xt({mode:"create_group",presetParent:p})})}),t.querySelectorAll(".st-pw-move-parent-group-btn").forEach(o=>{o.addEventListener("click",l=>{l.stopPropagation();const p=o.getAttribute("data-parent-name"),w=o.getAttribute("data-move-dir");p&&w&&da(p,l.shiftKey&&w==="up"?"top":w)})}),t.querySelectorAll(".st-pw-rename-parent-group-btn").forEach(o=>{o.addEventListener("click",l=>{l.stopPropagation();const p=o.getAttribute("data-parent-name");p&&ys(p)})}),t.querySelectorAll(".st-pw-delete-parent-group-btn").forEach(o=>{o.addEventListener("click",async l=>{l.stopPropagation();const p=o.getAttribute("data-parent-name");if(!p||!await St(`删除大类文件夹「${p}」`,`将移除「${p}」及其下属全部子分组，组内 User 本身不会被删除（所属的其他分组不受影响）。`))return;const w=v=>at(v).parent===p;n.groups=(n.groups||[]).filter(v=>!w(v));for(const v of Object.values(n.profiles)){if(!v)continue;const f=rt(v);f.some(w)&&Dt(v,f.filter(h=>!w(h)))}(r.activeFilter===`gparent:${p}`||r.activeFilter===`group:${p}`||r.activeFilter.startsWith(`group:${p}/`))&&(r.activeFilter="all"),N(),q(),s()})}),t.querySelectorAll(".st-pw-move-group-btn").forEach(o=>{o.addEventListener("click",l=>{l.stopPropagation();const p=o.getAttribute("data-group-name"),w=o.getAttribute("data-move-dir");p&&w&&Za(p,l.shiftKey&&w==="up"?"top":w)})}),t.querySelectorAll(".st-pw-rename-group-btn").forEach(o=>{o.addEventListener("click",l=>{l.stopPropagation();const p=o.getAttribute("data-group-name");p&&xt({mode:"edit_group_meta",targetName:p})})}),t.querySelectorAll(".st-pw-delete-group-btn").forEach(o=>{o.addEventListener("click",async l=>{l.stopPropagation();const p=o.getAttribute("data-group-name");if(p&&await St(`删除自定义分组「${p}」`,"组内 User 本身不会被删除，仅从该分组移出（其他所属分组不受影响）。")){n.groups=n.groups.filter(w=>w!==p);for(const w of Object.values(n.profiles))w&&se(w,p);if(n.autoGroupSameName){Array.isArray(n.excludedAutoSameNames)||(n.excludedAutoSameNames=[]);const w=at(p);for(const v of[p.toLowerCase(),(w.child||w.fullName).toLowerCase()])v&&!n.excludedAutoSameNames.includes(v)&&n.excludedAutoSameNames.push(v)}r.activeFilter===`group:${p}`&&(r.activeFilter="all"),N(),q(),s()}})}),t.querySelectorAll(".st-pw-toggle-multi-btn").forEach(o=>{o.addEventListener("click",l=>{l.stopPropagation(),r.multiSelectMode=!r.multiSelectMode,r.multiSelectMode||(r.multiSelectedIds.clear(),r.lastMultiClickedAvatarId=""),N(),s()})}),t.querySelectorAll(".st-pw-multi-exit").forEach(o=>{o.addEventListener("click",l=>{l.stopPropagation(),r.multiSelectMode=!1,r.multiSelectedIds.clear(),r.lastMultiClickedAvatarId="",N(),s()})}),t.querySelectorAll(".st-pw-multi-select-visible").forEach(o=>{o.addEventListener("click",l=>{l.stopPropagation(),t.querySelectorAll(".st-pw-persona-list .st-pw-persona-item[data-avatar-id]").forEach(p=>{const w=p.getAttribute("data-avatar-id");w&&r.multiSelectedIds.add(w)}),ce()})}),t.querySelectorAll(".st-pw-multi-invert-visible").forEach(o=>{o.addEventListener("click",l=>{l.stopPropagation();const p=new Set;t.querySelectorAll(".st-pw-persona-list .st-pw-persona-item[data-avatar-id]").forEach(w=>{const v=w.getAttribute("data-avatar-id");!v||p.has(v)||(p.add(v),r.multiSelectedIds.has(v)?r.multiSelectedIds.delete(v):r.multiSelectedIds.add(v))}),ce()})}),t.querySelectorAll(".st-pw-multi-clear").forEach(o=>{o.addEventListener("click",l=>{l.stopPropagation(),r.multiSelectedIds.clear(),r.lastMultiClickedAvatarId="",ce()})}),t.querySelectorAll(".st-pw-multi-select-section").forEach(o=>{o.addEventListener("click",l=>{l.stopPropagation();const p=o.closest(".st-pw-folder-section");if(!p)return;const w=Array.from(p.querySelectorAll(".st-pw-persona-item[data-avatar-id]")).map(f=>f.getAttribute("data-avatar-id")).filter(Boolean);if(w.length===0)return;const v=w.every(f=>r.multiSelectedIds.has(f));for(const f of w)v?r.multiSelectedIds.delete(f):r.multiSelectedIds.add(f);ce()})}),t.querySelectorAll(".st-pw-multi-group-select").forEach(o=>{o.addEventListener("change",async l=>{const p=l.target.value;l.target.value="",l.target.blur?.(),p&&await is(p)})}),t.querySelectorAll(".st-pw-multi-char-select").forEach(o=>{o.addEventListener("change",async l=>{const p=l.target.value;l.target.value="",l.target.blur?.(),p&&await ls(p)})}),t.querySelectorAll(".st-pw-multi-book-select").forEach(o=>{o.addEventListener("change",async l=>{const p=l.target.value;l.target.value="",l.target.blur?.(),p&&await ds(p)})}),t.querySelectorAll(".st-pw-multi-fav-on").forEach(o=>{o.addEventListener("click",l=>{l.stopPropagation(),wa(!0)})}),t.querySelectorAll(".st-pw-multi-fav-off").forEach(o=>{o.addEventListener("click",l=>{l.stopPropagation(),wa(!1)})}),t.querySelectorAll(".st-pw-multi-export").forEach(o=>{o.addEventListener("click",async l=>{l.stopPropagation();const p=Kt();p.length>0&&await ze(p)})}),t.querySelectorAll(".st-pw-multi-delete").forEach(o=>{o.addEventListener("click",async l=>{l.stopPropagation(),await ps()})}),t.querySelectorAll(".st-pw-persona-item").forEach(o=>{o.addEventListener("click",l=>{if(l.target.closest(".st-pw-fav-btn")||l.target.closest(".st-pw-use-persona-btn"))return;const p=o.getAttribute("data-avatar-id");if(p){if(r.multiSelectMode){const w=!r.multiSelectedIds.has(p);if(l.shiftKey&&r.lastMultiClickedAvatarId&&r.lastMultiClickedAvatarId!==p){const v=Array.from(t.querySelectorAll(".st-pw-persona-list .st-pw-persona-item[data-avatar-id]")),f=v.findIndex(g=>g.getAttribute("data-avatar-id")===r.lastMultiClickedAvatarId),h=v.findIndex(g=>g.getAttribute("data-avatar-id")===p);if(f!==-1&&h!==-1){const[g,b]=f<h?[f,h]:[h,f];for(let _=g;_<=b;_++){const $=v[_].getAttribute("data-avatar-id");$&&(w?r.multiSelectedIds.add($):r.multiSelectedIds.delete($))}}}w?r.multiSelectedIds.add(p):r.multiSelectedIds.delete(p),r.lastMultiClickedAvatarId=p,ce();return}t.id==="stm_pw_wardrobe_modal"&&(r.selectedAvatarId=p,r.expandedTraitIdx=null,Ht())}})}),t.querySelectorAll(".st-pw-fav-btn").forEach(o=>{o.addEventListener("click",l=>{l.stopPropagation();const p=o.getAttribute("data-avatar-id");if(!p)return;const w=ot(p);w.favorite=!w.favorite,q(),s()})}),t.querySelectorAll(".st-pw-use-persona-btn, .st-pw-detail-switch-btn").forEach(o=>{o.addEventListener("click",async l=>{l.stopPropagation();const p=o.getAttribute("data-avatar-id");p&&(r.selectedAvatarId=p,await de(p))})}),t.querySelectorAll(".st-pw-act-jump-book").forEach(o=>{o.addEventListener("click",()=>{const l=o.getAttribute("data-book");Se(l,{fromWardrobeModal:!0})})}),t.querySelectorAll(".st-pw-act-popup-book").forEach(o=>{o.addEventListener("click",()=>{const l=o.getAttribute("data-book");gs(l)})}),!e)return;const u=e.meta;t.querySelector("#st_pw_detail_group")?.addEventListener("change",async o=>{const l=o.target,p=l.value;if(l.value="",!!p){if(p==="__new__"){xt({mode:"create_group",preselectedIds:[e.avatarId]});return}else if(p==="__clear_all__")Dt(u,[]);else{const w=p.replace(/^add:/,"").trim();if(!w)return;n.groups.includes(w)||n.groups.push(w),zt(u,w)}N(),q(),s()}}),t.querySelectorAll(".st-pw-group-chip-remove").forEach(o=>{o.addEventListener("click",l=>{l.stopPropagation();const p=o.getAttribute("data-group");p&&(se(u,p),N(),q(),s())})}),t.querySelectorAll(".st-pw-group-chip-jump").forEach(o=>{o.addEventListener("click",()=>{const l=o.getAttribute("data-group");l&&(r.activeFilter=`group:${l}`,r.collapsedSections.delete(`group:${l}`),wt(),s())})}),t.querySelector("#st_pw_detail_tags")?.addEventListener("change",o=>{u.tags=o.target.value.split(/[,，]/).map(l=>l.trim()).filter(Boolean),q(),s()}),t.querySelector("#st_pw_bind_current_char_btn")?.addEventListener("click",async o=>{const l=o.currentTarget.getAttribute("data-char");l&&await Et(e.avatarId,l)}),t.querySelector("#st_pw_bind_char_select")?.addEventListener("change",async o=>{const l=o.target;let p=l.value;p&&(p==="__custom__"&&(p=await fe("手动输入角色卡名称","",{placeholder:"输入要绑定的角色卡名称…"})||""),p.trim()?await Et(e.avatarId,p.trim()):l.value="")}),t.querySelectorAll(".st-pw-chip-remove").forEach(o=>{o.addEventListener("click",()=>{const l=o.getAttribute("data-char");l&&Jt(e.avatarId,l)})}),t.querySelectorAll(".st-pw-char-chip-jump").forEach(o=>{o.addEventListener("click",()=>{const l=o.getAttribute("data-char");l&&(r.activeFilter=`char:${l}`,s())})}),t.querySelector("#st_pw_primary_book_select")?.addEventListener("change",o=>{const l=o.target.value;_e(e.avatarId,{lorebook:l})}),t.querySelector("#st_pw_add_extra_book_btn")?.addEventListener("click",()=>{const o=t.querySelector("#st_pw_add_extra_book_select")?.value?.trim();o&&(u.extraWorldbooks.some(l=>l.name===o)||(u.extraWorldbooks.push({name:o,enabled:!0}),q(),s()))}),t.querySelectorAll(".st-pw-toggle-extra-book").forEach(o=>{o.addEventListener("change",l=>{const p=Number(l.target.getAttribute("data-idx"));u.extraWorldbooks[p]&&(u.extraWorldbooks[p].enabled=l.target.checked,q(),s())})}),t.querySelectorAll(".st-pw-remove-extra-book").forEach(o=>{o.addEventListener("click",()=>{const l=Number(o.getAttribute("data-idx"));u.extraWorldbooks.splice(l,1),q(),s()})}),t.querySelector("#st_pw_add_trait_btn")?.addEventListener("click",()=>{u.traits.push({id:`trait_${Date.now()}`,title:`设定 #${u.traits.length+1}`,content:"",enabled:!0,triggerMode:"always",keywords:""}),r.expandedTraitIdx=u.traits.length-1,q(),s()}),t.querySelectorAll(".st-pw-trait-enable").forEach(o=>{o.addEventListener("change",l=>{const p=Number(l.target.getAttribute("data-idx"));u.traits[p]&&(u.traits[p].enabled=l.target.checked,q(),s())})}),t.querySelectorAll(".st-pw-trait-toggle-mode").forEach(o=>{o.addEventListener("click",()=>{const l=Number(o.getAttribute("data-idx"));u.traits[l]&&(u.traits[l].triggerMode=u.traits[l].triggerMode==="keyword"?"always":"keyword",r.expandedTraitIdx=l,q(),s())})}),t.querySelectorAll(".st-pw-trait-expand").forEach(o=>{o.addEventListener("click",()=>{const l=Number(o.getAttribute("data-idx"));r.expandedTraitIdx=r.expandedTraitIdx===l?null:l,s()})}),t.querySelectorAll(".st-pw-trait-title").forEach(o=>{o.addEventListener("change",l=>{const p=Number(l.target.getAttribute("data-idx"));u.traits[p]&&(u.traits[p].title=l.target.value.trim(),q(),s())})}),t.querySelectorAll(".st-pw-trait-keywords").forEach(o=>{o.addEventListener("change",l=>{const p=Number(l.target.getAttribute("data-idx"));u.traits[p]&&(u.traits[p].keywords=l.target.value,q())})}),t.querySelectorAll(".st-pw-trait-content").forEach(o=>{o.addEventListener("change",l=>{const p=Number(l.target.getAttribute("data-idx"));u.traits[p]&&(u.traits[p].content=l.target.value,q())})}),t.querySelectorAll(".st-pw-trait-delete").forEach(o=>{o.addEventListener("click",()=>{const l=Number(o.getAttribute("data-idx"));u.traits.splice(l,1),r.expandedTraitIdx===l&&(r.expandedTraitIdx=null),q(),s()})}),t.querySelector("#st_pw_save_base_desc_btn")?.addEventListener("click",()=>{const o=t.querySelector("#st_pw_base_description")?.value??"",l=t.querySelector("#st_pw_private_note")?.value??"";u.note=l,_e(e.avatarId,{description:o}),globalThis.toastr?.success?.("已保存")}),t.querySelector("#st_pw_private_note")?.addEventListener("change",o=>{u.note=o.target.value,q()}),t.querySelector(".st-pw-save-preset-btn")?.addEventListener("click",async()=>{const o=`状态 #${(u.presets?.length||0)+1}`,l=await fe("保存状态快照预设",o,{subtitle:"例如：日常态 / 战斗态 / IF线"});if(!l||!l.trim())return;const p=await ga(e,l.trim());p&&(u.presets.push(p),u.activePresetId=p.id,q(),s(),globalThis.toastr?.success?.(`已保存状态快照「${p.name}」`))}),t.querySelector(".st-pw-clone-variant-btn")?.addEventListener("click",async()=>{await Be(e)}),t.querySelectorAll(".st-pw-apply-preset-btn").forEach(o=>{o.addEventListener("click",async l=>{l.stopPropagation();const p=o.getAttribute("data-preset-id");p&&await $e(e,p)})}),t.querySelectorAll(".st-pw-overwrite-preset-btn").forEach(o=>{o.addEventListener("click",async l=>{l.stopPropagation();const p=o.getAttribute("data-preset-id"),w=u.presets.findIndex(h=>h.id===p);if(w===-1)return;const v=u.presets[w],f=await ga(e,v.name,v.id);f&&(u.presets[w]=f,u.activePresetId=f.id,q(),s(),globalThis.toastr?.success?.(`已用当前状态更新快照「${f.name}」`))})}),t.querySelectorAll(".st-pw-preset-to-variant-btn").forEach(o=>{o.addEventListener("click",async l=>{l.stopPropagation();const p=o.getAttribute("data-preset-id"),w=u.presets.find(v=>v.id===p);w&&await Be(e,{fromPreset:w})})}),t.querySelectorAll(".st-pw-delete-preset-btn").forEach(o=>{o.addEventListener("click",async l=>{l.stopPropagation();const p=o.getAttribute("data-preset-id"),w=u.presets.find(v=>v.id===p);w&&await St("删除状态快照",`确定删除状态快照「${w.name}」吗？`)&&(u.presets=u.presets.filter(v=>v.id!==p),u.activePresetId===p&&(u.activePresetId=""),q(),s())})}),t.querySelectorAll(".st-pw-scan-history-btn").forEach(o=>{o.addEventListener("click",async l=>{l.stopPropagation(),await ma()})}),t.querySelectorAll(".st-pw-toggle-stats-detail-btn").forEach(o=>{o.addEventListener("click",l=>{l.stopPropagation(),r.showStatsDetail=!r.showStatsDetail,s()})}),t.querySelectorAll(".st-pw-reset-user-stats-btn").forEach(o=>{o.addEventListener("click",async l=>{l.stopPropagation(),await St("清空使用统计记录",`确定清空「${e.name}」的使用统计记录吗？`)&&(u.usageStats={chats:{},extraLiveMs:0},q(),s())})})}async function $s(){const t=Z().find(i=>i.isActive);let e=[];try{e=G().chat||[]}catch{}const{blocks:a,summary:n}=await $a(e);let s=document.querySelector("#st_pw_preview_modal");s||(s=document.createElement("div"),s.id="st_pw_preview_modal",s.className="st-pw-modal-backdrop",document.body.appendChild(s)),Ft(s),s.classList.remove("st-pw-hidden"),s.innerHTML=`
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
          <div class="st-pw-block-title">本轮命中的附加书与随身设定 (${n.length})</div>
          ${n.length===0?'<div class="st-pw-muted">无额外命中项</div>':`
                <ul class="st-pw-hit-list">
                  ${n.map(i=>`<li><strong>${C(i.book?`[${i.book}] ${i.title}`:i.title)}</strong> <span class="st-pw-muted">(${C(i.reason)})</span></li>`).join("")}
                </ul>
                <pre class="st-pw-code-preview">${C(a.join(`

`))}</pre>
              `}
        </div>
      </div>
    </div>
  `,s.querySelector(".st-pw-close-preview-btn")?.addEventListener("click",()=>{s.classList.add("st-pw-hidden")})}function xa(t,e,a,n,s,i){const c=V().sortBy||"default";if(r.activeFilter==="fav"){const f=lt(t.filter(h=>h.meta.favorite&&mt(h,i)),c);return f.length?`<div class="st-pw-flat-list-body">${f.map(h=>At(h,e)).join("")}</div>`:'<div class="st-pw-empty-state">暂无收藏的 User</div>'}if(r.activeFilter==="global"){const f=lt(t.filter(h=>!h.isLukerCharacterOnly&&mt(h,i)),c);return f.length?`<div class="st-pw-flat-list-body">${f.map(h=>At(h,e)).join("")}</div>`:'<div class="st-pw-empty-state">无匹配的全局人设</div>'}if(r.activeFilter==="dedicated"){const f=lt(t.filter(h=>h.isLukerCharacterOnly&&mt(h,i)),c);return f.length?`<div class="st-pw-flat-list-body">${f.map(h=>At(h,e)).join("")}</div>`:'<div class="st-pw-empty-state">无匹配的卡内专属人设</div>'}if(r.activeFilter==="chatted"){const f=lt(t.filter(h=>{const g=Ut(h.avatarId);return(g.chatCount>0||g.durationMs>0)&&mt(h,i)}),c);return f.length?`<div class="st-pw-flat-list-body">${f.map(h=>At(h,e)).join("")}</div>`:'<div class="st-pw-empty-state">暂无有聊天记录的 User，可点右侧「扫描历史档」回溯</div>'}const d=[],m=new Map;for(const f of a)if(!f.isCurrentChar&&f.members.length===1){const h=f.members[0].avatarId;m.set(h,(m.get(h)||0)+1)}const u=new Map,o=(f,{isNested:h=!1}={})=>{const g=r.batchAssignTarget?.type==="character"&&r.batchAssignTarget?.name.toLowerCase()===f.name.toLowerCase(),b=lt(f.members.filter($=>mt($,i)),c);if(i&&b.length===0)return"";const _=!i&&r.collapsedSections.has(f.id);return`
      <div class="st-pw-folder-section ${h?"st-pw-subfolder-section":""}" data-section-id="${y(f.id)}">
        <div class="st-pw-folder-header">
          <div class="st-pw-folder-title-wrap st-pw-folder-toggle" data-section-id="${y(f.id)}">
            <i class="fa-solid fa-chevron-${_?"right":"down"} st-pw-folder-arrow"></i>
            ${f.avatarUrl?`<img class="st-pw-folder-char-avatar" src="${y(f.avatarUrl)}" loading="lazy" decoding="async" alt="" onerror="this.style.display='none'" />`:'<i class="fa-solid fa-user-tag st-pw-folder-icon"></i>'}
            <span class="st-pw-folder-name">${C(f.name)}</span>
            <span class="st-pw-folder-count">${f.members.length}</span>
            ${f.isCurrentChar?'<span class="st-pw-tiny-tag">当前角色</span>':""}
          </div>
          <div class="st-pw-folder-actions">
            ${r.multiSelectMode&&!_&&b.length>0?'<button type="button" class="st-pw-link-btn st-pw-multi-select-section" title="全选或取消本组所有可见人设">全选本组</button>':""}
            <button type="button" class="st-pw-icon-btn st-pw-open-batch-char" data-char-name="${y(f.name)}" title="勾选/管理绑定到此角色下的多个 User">
              <i class="fa-solid fa-user-plus"></i>
            </button>
          </div>
        </div>
        ${g?Ca("character",f.name,t):""}
        ${_?"":`<div class="st-pw-folder-body">${b.length?b.map($=>At($,e)).join(""):'<div class="st-pw-muted-hint">无匹配项</div>'}</div>`}
      </div>
    `},l=[],p=new Set;let w=0;for(const f of a){if(r.activeFilter!=="all"&&r.activeFilter!==f.id)continue;if(r.activeFilter===f.id||f.isCurrentChar){const g=o(f,{isNested:!1});g&&d.push(g);continue}if(!(r.batchAssignTarget?.type==="character"&&r.batchAssignTarget?.name.toLowerCase()===f.name.toLowerCase())&&f.members.length===1&&(m.get(f.members[0].avatarId)||0)>=3){const g=f.members[0];u.set(g.avatarId,g);continue}const h=o(f,{isNested:!0});if(h){l.push(h),w++;for(const g of f.members)p.add(g.avatarId)}}if(r.activeFilter==="all"&&u.size>0){const f=lt([...u.values()].filter(h=>rt(h.meta).length===0&&mt(h,i)),c);if(f.length>0){const h=!i&&r.collapsedSections.has("multi_char_general");for(const g of f)p.add(g.avatarId);w++,l.push(`
        <div class="st-pw-folder-section st-pw-subfolder-section" data-section-id="multi_char_general">
          <div class="st-pw-folder-header">
            <div class="st-pw-folder-title-wrap st-pw-folder-toggle" data-section-id="multi_char_general">
              <i class="fa-solid fa-chevron-${h?"right":"down"} st-pw-folder-arrow"></i>
              <i class="fa-solid fa-users-gear st-pw-folder-icon"></i>
              <span class="st-pw-folder-name">多角色通用绑定</span>
              <span class="st-pw-folder-count">${f.length}</span>
            </div>
            ${r.multiSelectMode&&!h&&f.length>0?'<div class="st-pw-folder-actions"><button type="button" class="st-pw-link-btn st-pw-multi-select-section">全选本组</button></div>':""}
          </div>
          ${h?"":`<div class="st-pw-folder-body">${f.map(g=>At(g,e)).join("")}</div>`}
        </div>
      `)}}if(r.activeFilter==="all"&&l.length>0){const f=!i&&r.collapsedSections.has("other_chars_archive");d.push(`
      <div class="st-pw-folder-section st-pw-parent-folder-section st-pw-char-archive-section" data-section-id="other_chars_archive">
        <div class="st-pw-folder-header">
          <div class="st-pw-folder-title-wrap st-pw-folder-toggle" data-section-id="other_chars_archive">
            <i class="fa-solid fa-chevron-${f?"right":"down"} st-pw-folder-arrow"></i>
            <i class="fa-solid fa-masks-theater st-pw-folder-icon"></i>
            <span class="st-pw-folder-name">其他角色绑定</span>
            <span class="st-pw-folder-count">${p.size}</span>
            <span class="st-pw-tiny-tag">${w}组</span>
          </div>
        </div>
        ${f?"":`<div class="st-pw-subfolders-wrap">${l.join("")}</div>`}
      </div>
    `)}const v=(f,{displayTitle:h=f.name,isSubfolder:g=!1,idx:b=0,total:_=1,allowReorder:$=!1}={})=>{const A=lt(f.members.filter(I=>mt(I,i)),c);if(i&&A.length===0)return"";const T=!i&&r.collapsedSections.has(f.id),E=r.batchAssignTarget?.type==="group"&&r.batchAssignTarget?.name===f.name;return`
      <div class="st-pw-folder-section ${g?"st-pw-subfolder-section":""}" data-section-id="${y(f.id)}">
        <div class="st-pw-folder-header">
          <div class="st-pw-folder-title-wrap st-pw-folder-toggle" data-section-id="${y(f.id)}">
            <i class="fa-solid fa-chevron-${T?"right":"down"} st-pw-folder-arrow"></i>
            <i class="fa-${f.isSameNameGroup?"solid fa-user-group":g?"solid fa-folder-tree":"regular fa-folder"} st-pw-folder-icon"></i>
            <span class="st-pw-folder-name">${C(h)}</span>
            <span class="st-pw-folder-count">${f.members.length}</span>
            ${f.isSameNameGroup?'<span class="st-pw-tiny-tag st-pw-samename-tag" title="同名 User 自动聚合分组">同名</span>':""}
          </div>
          <div class="st-pw-folder-actions">
            ${r.multiSelectMode&&!T&&A.length>0?'<button type="button" class="st-pw-link-btn st-pw-multi-select-section" title="全选或取消本组所有可见人设">全选本组</button>':""}
            ${$&&b>1?`<button type="button" class="st-pw-icon-btn st-pw-move-group-btn" data-group-name="${y(f.name)}" data-move-dir="top" title="置顶此分组"><i class="fa-solid fa-angles-up"></i></button>`:""}
            ${$&&b>0?`<button type="button" class="st-pw-icon-btn st-pw-move-group-btn" data-group-name="${y(f.name)}" data-move-dir="up" title="上移分组"><i class="fa-solid fa-arrow-up"></i></button>`:""}
            ${$&&b<_-1?`<button type="button" class="st-pw-icon-btn st-pw-move-group-btn" data-group-name="${y(f.name)}" data-move-dir="down" title="下移分组"><i class="fa-solid fa-arrow-down"></i></button>`:""}
            <button type="button" class="st-pw-icon-btn st-pw-open-batch-group" data-group-name="${y(f.name)}" title="编辑分组（可设上级大类、改名、批量增减组员）">
              <i class="fa-solid fa-user-plus"></i>
            </button>
            <button type="button" class="st-pw-icon-btn st-pw-rename-group-btn" data-group-name="${y(f.name)}" title="编辑分组名称与所属上级大类">
              <i class="fa-solid fa-pen"></i>
            </button>
            <button type="button" class="st-pw-icon-btn st-pw-delete-group-btn" data-group-name="${y(f.name)}" title="删除分组">
              <i class="fa-solid fa-trash-can"></i>
            </button>
          </div>
        </div>
        ${E?Ca("group",f.name,t):""}
        ${T?"":`<div class="st-pw-folder-body">${A.length?A.map(I=>At(I,e,{currentGroupName:f.name})).join(""):'<div class="st-pw-muted-hint">组内暂无 User，点右上角小人图标可批量勾选加入</div>'}</div>`}
      </div>
    `};if(r.activeFilter.startsWith("group:")){const f=n.find(h=>h.id===r.activeFilter);if(f){const h=v(f,{displayTitle:f.name,isSubfolder:!1,allowReorder:!1});h&&d.push(h)}}else if(r.activeFilter==="all"||r.activeFilter.startsWith("gparent:")){const f=ae(n),h=r.activeFilter==="all"&&f.length>1;for(let g=0;g<f.length;g++){const b=f[g];if(r.activeFilter.startsWith("gparent:")&&r.activeFilter!==b.sectionId)continue;if(b.kind==="leaf"){const E=v(b.group,{displayTitle:b.group.name,isSubfolder:!1,idx:g,total:f.length,allowReorder:h});E&&d.push(E);continue}const _=b.directGroup?lt(b.directGroup.members.filter(E=>mt(E,i)),c):[],$=[],A=b.children.length>1;for(let E=0;E<b.children.length;E++){const I=b.children[E],P=v(I.group,{displayTitle:I.childName,isSubfolder:!0,idx:E,total:b.children.length,allowReorder:A});P&&$.push(P)}if(i&&_.length===0&&$.length===0)continue;const T=!i&&r.activeFilter!==b.sectionId&&r.collapsedSections.has(b.sectionId);d.push(`
        <div class="st-pw-folder-section st-pw-parent-folder-section" data-section-id="${y(b.sectionId)}">
          <div class="st-pw-folder-header st-pw-parent-folder-header">
            <div class="st-pw-folder-title-wrap st-pw-folder-toggle" data-section-id="${y(b.sectionId)}">
              <i class="fa-solid fa-chevron-${T?"right":"down"} st-pw-folder-arrow"></i>
              <i class="fa-solid fa-folder${T?"":"-open"} st-pw-folder-icon"></i>
              <span class="st-pw-folder-name">${C(b.parentName)}</span>
              <span class="st-pw-folder-count">${b.uniqueCount}</span>
              <span class="st-pw-tiny-tag">${b.children.length}子组</span>
            </div>
            <div class="st-pw-folder-actions">
              ${h&&g>1?`<button type="button" class="st-pw-icon-btn st-pw-move-parent-group-btn" data-parent-name="${y(b.parentName)}" data-move-dir="top" title="置顶此大类"><i class="fa-solid fa-angles-up"></i></button>`:""}
              ${h&&g>0?`<button type="button" class="st-pw-icon-btn st-pw-move-parent-group-btn" data-parent-name="${y(b.parentName)}" data-move-dir="up" title="上移大类"><i class="fa-solid fa-arrow-up"></i></button>`:""}
              ${h&&g<f.length-1?`<button type="button" class="st-pw-icon-btn st-pw-move-parent-group-btn" data-parent-name="${y(b.parentName)}" data-move-dir="down" title="下移大类"><i class="fa-solid fa-arrow-down"></i></button>`:""}
              <button type="button" class="st-pw-icon-btn st-pw-add-subgroup-btn" data-parent-name="${y(b.parentName)}" title="在「${y(b.parentName)}」下新建子分组">
                <i class="fa-solid fa-folder-plus"></i>
              </button>
              <button type="button" class="st-pw-icon-btn st-pw-rename-parent-group-btn" data-parent-name="${y(b.parentName)}" title="编辑大类「${y(b.parentName)}」（改名 / 批量勾选已有分组并入或移出）">
                <i class="fa-solid fa-pen"></i>
              </button>
              <button type="button" class="st-pw-icon-btn st-pw-delete-parent-group-btn" data-parent-name="${y(b.parentName)}" title="删除大类「${y(b.parentName)}」及其子分组">
                <i class="fa-solid fa-trash-can"></i>
              </button>
            </div>
          </div>
          ${T?"":`
                ${_.length>0?`<div class="st-pw-folder-body">${_.map(E=>At(E,e,{currentGroupName:b.parentName})).join("")}</div>`:""}
                <div class="st-pw-subfolders-wrap">${$.join("")}</div>
              `}
        </div>
      `)}}if(r.activeFilter==="all"||r.activeFilter==="ungrouped"){const f=lt(s.filter(h=>mt(h,i)),c);if(a.length===0&&n.length===0)return f.length?`<div class="st-pw-flat-list-body">${f.map(h=>At(h,e)).join("")}</div>`:'<div class="st-pw-empty-state">无匹配人设</div>';if(f.length>0||r.activeFilter==="ungrouped"){const h=r.collapsedSections.has("ungrouped");d.push(`
        <div class="st-pw-folder-section" data-section-id="ungrouped">
          <div class="st-pw-folder-header">
            <div class="st-pw-folder-title-wrap st-pw-folder-toggle" data-section-id="ungrouped">
              <i class="fa-solid fa-chevron-${h?"right":"down"} st-pw-folder-arrow"></i>
              <span class="st-pw-folder-name st-pw-muted">未分组</span>
              <span class="st-pw-folder-count">${f.length}</span>
            </div>
            ${r.multiSelectMode&&!h&&f.length>0?'<div class="st-pw-folder-actions"><button type="button" class="st-pw-link-btn st-pw-multi-select-section" title="一键全选未分组人设">全选本组</button></div>':""}
          </div>
          ${h?"":`<div class="st-pw-folder-body">${f.map(g=>At(g,e)).join("")}</div>`}
        </div>
      `)}}return d.length?d.join(""):'<div class="st-pw-empty-state">无匹配人设</div>'}function Ct({forceRight:t=!1}={}){const e=V(),a=document.querySelector("#PersonaManagement .persona_management_left_column"),n=document.querySelector("#st_pw_inline_left_panel"),s=document.querySelector("#st_pw_native_persona_helper");if(!e.enhanceNativePersonaPanel){ge(a),n?.remove(),s?.remove();return}const i=Z(),c=i.find(L=>L.isActive)||null,d=je(),m=ne(),u=Lt()?.name||"",{characterGroups:o,customGroups:l,ungroupedMembers:p,sameNameBuckets:w}=Vt(i);if(r.activeFilter.startsWith("char:")&&!o.some(L=>L.id===r.activeFilter)&&(r.activeFilter="all"),r.activeFilter.startsWith("group:")&&!l.some(L=>L.id===r.activeFilter)&&(r.activeFilter="all"),r.activeFilter.startsWith("gparent:")){const L=r.activeFilter.slice(8);l.some(R=>at(R.name).parent===L)||(r.activeFilter="all")}const v=c||i.find(L=>L.avatarId===r.selectedAvatarId)||i[0]||null;v&&!r.selectedAvatarId&&(r.selectedAvatarId=v.avatarId);const f=document.querySelector("#PersonaManagement"),h=document.querySelector("#PersonaManagement .persona_management_right_column");if(a){let L=n;if(L||(L=document.createElement("div"),L.id="st_pw_inline_left_panel",L.className="st-pw-inline-left-panel",a.insertBefore(L,a.firstChild)),Rt(L),!(!t&&document.activeElement&&L.contains(document.activeElement)&&document.activeElement.tagName==="SELECT"))if(r.useRawNativeLeftList){ge(a);const R=`
          <div class="st-pw-raw-mode-bar">
            <span class="st-pw-muted">当前为原生平铺列表</span>
            <button type="button" class="menu_button st-pw-mini-btn st-pw-toggle-raw-list-btn">
              <i class="fa-solid fa-folder-tree"></i> 切回分组接管视图
            </button>
          </div>
        `;(L.childElementCount===0||r.lastLeftRenderedHtml!==R)&&(r.lastLeftRenderedHtml=R,L.innerHTML=R,L.querySelector(".st-pw-toggle-raw-list-btn")?.addEventListener("click",()=>{r.useRawNativeLeftList=!1,Ct({forceRight:!0})}))}else{Re(a);const R=r.searchQuery.trim().toLowerCase(),Q=document.activeElement&&document.activeElement.id==="st_pw_inline_search_input",B=Q?document.activeElement.selectionStart:null,_t=`
          ${Aa({mode:"inline",searchId:"st_pw_inline_search_input",charSelectId:"st_pw_inline_char_group_select",targetPersona:v,hostChars:m,currentCharName:u,settings:e,sameNameBuckets:w})}

          ${ka(i,o,l,p)}
          ${Sa(e,m,u,d)}

          <div class="st-pw-persona-list st-pw-inline-persona-list is-view-${y(e.viewMode||"standard")}">
            ${xa(i,v?.avatarId,o,l,p,R)}
          </div>
        `;if(L.childElementCount===0||_t!==r.lastLeftRenderedHtml){const gt=L.querySelector(".st-pw-inline-persona-list"),tt=gt?gt.scrollTop:r.savedInlineListScrollTop,k=f?f.scrollTop:0,D=a?a.scrollTop:0,z=L.offsetHeight;if(z>0&&(L.style.minHeight=`${z}px`),r.lastLeftRenderedHtml=_t,L.innerHTML=_t,Q){const it=L.querySelector("#st_pw_inline_search_input");it&&(it.focus({preventScroll:!0}),typeof B=="number"&&it.setSelectionRange(B,B))}const W=L.querySelector("#st_pw_inline_search_input");let et=!1;W?.addEventListener("compositionstart",()=>{et=!0}),W?.addEventListener("compositionend",it=>{et=!1,r.searchQuery=it.target.value,r.savedInlineListScrollTop=0,Ct()}),W?.addEventListener("input",it=>{r.searchQuery=it.target.value,!(et||it.isComposing)&&(r.savedInlineListScrollTop=0,Ct())}),L.querySelector(".st-pw-inline-create-btn")?.addEventListener("click",()=>{document.querySelector("#create_dummy_persona")?.click()}),L.querySelector(".st-pw-inline-upload-btn")?.addEventListener("click",async()=>{await Fe({targetAvatarId:""})}),L.querySelector(".st-pw-toggle-raw-list-btn")?.addEventListener("click",async()=>{r.useRawNativeLeftList=!0,Ct({forceRight:!0});try{await r.hostPersonasModule?.getUserAvatars?.(!0,pt())}catch{}}),Ve(L,v,i),L.querySelectorAll(".st-pw-persona-item").forEach(it=>{it.addEventListener("click",async vt=>{if(r.multiSelectMode||vt.target.closest(".st-pw-fav-btn")||vt.target.closest(".st-pw-use-persona-btn"))return;const dt=it.getAttribute("data-avatar-id");dt&&(r.selectedAvatarId=dt,r.expandedTraitIdx=null,await de(dt),O())})});const ct=L.querySelector(".st-pw-inline-persona-list");ct&&(ct.scrollTop=tt,ct.addEventListener("scroll",()=>{r.savedInlineListScrollTop=ct.scrollTop},{passive:!0})),a&&(a.scrollTop=D),f&&(f.scrollTop=k),requestAnimationFrame(()=>{L.style.minHeight="",ct&&Math.abs(ct.scrollTop-tt)>2&&(ct.scrollTop=tt),f&&Math.abs(f.scrollTop-k)>2&&(f.scrollTop=k)})}}}const g=document.querySelector("#persona_controls")||document.querySelector("#persona_description_lorebook")||document.querySelector("#persona_description");if(!g||!v)return;let b=s;if(b||(b=document.createElement("div"),b.id="st_pw_native_persona_helper",b.className="st-pw-inline-right-workbench"),b.className="st-pw-inline-right-workbench",g.id==="persona_description"?b.nextElementSibling!==g&&g.insertAdjacentElement("beforebegin",b):b.previousElementSibling!==g&&g.insertAdjacentElement("afterend",b),!t&&document.activeElement&&b.contains(document.activeElement)&&(document.activeElement.tagName==="INPUT"||document.activeElement.tagName==="TEXTAREA"||document.activeElement.tagName==="SELECT")&&document.activeElement.type!=="checkbox")return;const _=v.meta,$=v.lorebook||"",A=u&&_.boundCharacters.some(L=>L.toLowerCase()===u.toLowerCase()),T=m.filter(L=>!_.boundCharacters.some(R=>R.toLowerCase()===L.name.toLowerCase())),E=kt("right:binding"),I=kt("right:worldbooks"),P=kt("right:traits"),M=_.extraWorldbooks.filter(L=>L.enabled).length,j=_.traits.filter(L=>L.enabled).length,J=rt(_),F=`${J.length===0?"未分组":J.length===1?`组:${J[0]}`:`${J.length}组:${J[0]}+`} · 绑${_.boundCharacters.length}卡`,U=`
    <!-- 0. 使用足迹统计（聊过几个角色卡 · 几个聊天档 · 聊了多久） -->
    ${Ea(v)}

    <!-- 1. 分组、标签与角色分组绑定 -->
    <div class="st-pw-block ${E?"is-block-collapsed":""}">
      <div class="st-pw-block-header">
        ${Pt("right:binding","分组与绑定角色卡",F)}
        <div class="st-pw-inline-header-btns">
          ${!E&&u&&!A?`<button type="button" id="st_pw_bind_current_char_btn" class="menu_button st-pw-mini-btn" data-char="${y(u)}">+ 绑到当前角色「${C(u)}」</button>`:""}
          <button type="button" class="menu_button st-pw-mini-btn st-pw-preview-active-prompt-btn">生效预览</button>
          <button type="button" class="menu_button st-pw-mini-btn st-pw-native-wardrobe-btn" title="打开独立双栏大窗口">独立窗口</button>
        </div>
      </div>

      ${E?"":`
            <div class="st-pw-detail-meta-inputs">
              <input type="text" id="st_pw_detail_tags" class="text_pole" placeholder="标签 (逗号分隔)" value="${y(_.tags.join(", "))}" />
            </div>

            ${Ia(v,e)}

            ${La(v,T,u)}
          `}
    </div>

    <!-- 1.5 变体克隆 & 状态快照预设 -->
    ${Ta(v)}

    <!-- 2. 世界书绑定（主世界书 + 附加世界书） -->
    <div class="st-pw-block ${I?"is-block-collapsed":""}">
      <div class="st-pw-block-header">
        ${Pt("right:worldbooks","世界书绑定",`${$?`主:${$}`:"未绑主书"}${M?` · +${M}书`:""}`)}
      </div>
      ${I?"":`
            <div class="st-pw-wb-bind-row">
              <span class="st-pw-field-label">主世界书</span>
              <select id="st_pw_primary_book_select" class="text_pole st-pw-flex-select">
                <option value="">— 未绑定 —</option>
                ${d.map(L=>`<option value="${y(L)}" ${$===L?"selected":""}>${C(L)}</option>`).join("")}
              </select>
              <button type="button" class="menu_button st-pw-mini-btn st-pw-act-popup-book" data-book="${y($)}" ${$?"":"disabled"}>
                查看条目
              </button>
              <button type="button" class="menu_button st-pw-mini-btn st-pw-act-jump-book" data-book="${y($)}" ${$?"":"disabled"}>
                跳转编辑器
              </button>
            </div>

            <div class="st-pw-wb-bind-row">
              <span class="st-pw-field-label">附加书</span>
              <select id="st_pw_add_extra_book_select" class="text_pole st-pw-flex-select">
                <option value="">添加额外关联世界书…</option>
                ${d.filter(L=>L!==$&&!_.extraWorldbooks.some(R=>R.name===L)).map(L=>`<option value="${y(L)}">${C(L)}</option>`).join("")}
              </select>
              <button type="button" id="st_pw_add_extra_book_btn" class="menu_button st-pw-mini-btn">添加</button>
            </div>

            ${_.extraWorldbooks.length>0?`
                  <div class="st-pw-compact-rows">
                    ${_.extraWorldbooks.map((L,R)=>`
                          <div class="st-pw-compact-row ${L.enabled?"":"is-disabled"}" data-idx="${R}">
                            <input type="checkbox" class="st-pw-toggle-extra-book" data-idx="${R}" ${L.enabled?"checked":""} />
                            <span class="st-pw-row-main-text">${C(L.name)}</span>
                            <button type="button" class="menu_button st-pw-mini-btn st-pw-act-popup-book" data-book="${y(L.name)}">条目</button>
                            <button type="button" class="menu_button st-pw-mini-btn st-pw-act-jump-book" data-book="${y(L.name)}">跳转</button>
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
        ${Pt("right:traits",`随身设定 (${j}/${_.traits.length})`,`${j}/${_.traits.length} 启用${_.note?" · 有备注":""}`)}
        ${P?"":'<button type="button" id="st_pw_add_trait_btn" class="menu_button st-pw-mini-btn">+ 添加设定</button>'}
      </div>
      ${P?"":`
            ${_.traits.length===0?'<div class="st-pw-muted-hint">可添加随该 User 独立开关的补充设定片段（支持常驻或关键词触发）。</div>':`
                  <div class="st-pw-compact-rows">
                    ${_.traits.map((L,R)=>{const Q=r.expandedTraitIdx===R,B=L.triggerMode==="keyword";return`
                          <div class="st-pw-trait-row ${L.enabled?"":"is-disabled"}" data-idx="${R}">
                            <div class="st-pw-compact-row">
                              <input type="checkbox" class="st-pw-trait-enable" data-idx="${R}" ${L.enabled?"checked":""} />
                              <button type="button" class="st-pw-mode-tag ${B?"is-keyword":"is-constant"} st-pw-trait-toggle-mode" data-idx="${R}" title="点击切换常驻 / 关键词">
                                <span class="st-pw-dot"></span>${B?"关键词":"常驻"}
                              </button>
                              <span class="st-pw-row-main-text st-pw-trait-expand" data-idx="${R}">
                                ${C(L.title||`设定 #${R+1}`)}
                                ${B&&L.keywords?`<small class="st-pw-muted"> (${C(L.keywords)})</small>`:""}
                              </span>
                              <button type="button" class="st-pw-icon-btn st-pw-trait-expand" data-idx="${R}">
                                <i class="fa-solid fa-chevron-${Q?"up":"down"}"></i>
                              </button>
                              <button type="button" class="st-pw-icon-btn st-pw-trait-delete" data-idx="${R}" title="删除">
                                <i class="fa-solid fa-xmark"></i>
                              </button>
                            </div>
                            ${Q?`
                                  <div class="st-pw-trait-editor">
                                    <div class="st-pw-form-grid">
                                      <input type="text" class="text_pole st-pw-trait-title" data-idx="${R}" placeholder="标题" value="${y(L.title)}" />
                                      <input type="text" class="text_pole st-pw-trait-keywords" data-idx="${R}" placeholder="触发关键词（逗号分隔，仅关键词模式生效）" value="${y(L.keywords||"")}" />
                                    </div>
                                    <textarea class="text_pole st-pw-trait-content" data-idx="${R}" rows="4" placeholder="设定内容…">${C(L.content||"")}</textarea>
                                  </div>
                                `:""}
                          </div>
                        `}).join("")}
                  </div>
                `}
            <div class="st-pw-inline-note-row">
              <input type="text" id="st_pw_private_note" class="text_pole" placeholder="私密备注（仅自己可见，不发给 AI）…" value="${y(_.note)}" />
            </div>
          `}
    </div>
  `;if(b.childElementCount>0&&U===r.lastRightRenderedHtml)return;const K=f?f.scrollTop:0,nt=h?h.scrollTop:0,st=b.offsetHeight;st>0&&(b.style.minHeight=`${st}px`),r.lastRightRenderedHtml=U,b.innerHTML=U,Rt(b),b.querySelector(".st-pw-native-wardrobe-btn")?.addEventListener("click",()=>{ke(v.avatarId)}),Ve(b,v,i),h&&(h.scrollTop=nt),f&&(f.scrollTop=K),requestAnimationFrame(()=>{b.style.minHeight="",f&&Math.abs(f.scrollTop-K)>2&&(f.scrollTop=K)})}function O(){we();const t=Z().find(s=>s.isActive),e=document.querySelector("#st_pw_drawer_active_user"),a=document.querySelector("#st_pw_drawer_primary_book"),n=document.querySelector("#st_pw_drawer_extra_summary");if(e){const s=t?rt(t.meta):[];e.textContent=t?`${t.name}${s.length?` (${s.join(" / ")})`:""}`:"未检测到"}if(a&&(a.textContent=t?.lorebook||"未绑定"),n){const s=t?t.meta.extraWorldbooks.filter(c=>c.enabled).length:0,i=t?t.meta.traits.filter(c=>c.enabled).length:0;n.textContent=`${s} 附加书 · ${i} 随身设定`}Ct(),Ht()}function Ss(t,{isBoundToChar:e=!1,isHighlighted:a=!1,showUnlinkBtn:n=!1,selectedAvatarId:s=""}={}){const i=t.meta.extraWorldbooks.filter(p=>p.enabled).length,c=t.meta.traits.filter(p=>p.enabled).length,d=Array.isArray(t.meta.presets)?t.meta.presets:[],m=Ut(t.avatarId),u=m.charCount>0||m.chatCount>0||m.durationMs>0,o=jt(t.avatarId),l=s&&s===t.avatarId;return`
    <div class="st-pw-persona-item st-pw-picker-card ${l?"is-selected":""} ${t.isActive?"is-active-user":""}" data-avatar-id="${y(t.avatarId)}">
      <img class="st-pw-item-avatar b-loaded loaded" src="${y(t.avatarUrl)}" data-real-src="${y(t.avatarUrl)}" data-no-lazy="1" data-loaded="true" data-avatar-id="${y(t.avatarId)}" data-fallback-src="${y(o)}" decoding="async" alt="" />
      <div class="st-pw-item-main">
        <div class="st-pw-item-title-line">
          <span class="st-pw-item-name">${C(t.name)}</span>
          ${la(t.meta)}
          ${a?'<span class="st-pw-tiny-tag st-pw-used-tag" title="本聊天档内曾使用过此 User">本档曾用</span>':""}
          ${t.isActive?'<span class="st-pw-tiny-tag">当前</span>':""}
        </div>
        <div class="st-pw-item-sub-line">
          ${t.lorebook?`<span class="st-pw-item-book">${C(t.lorebook)}</span>`:'<span class="st-pw-muted">未绑书</span>'}
          ${i?`<span>+${i}书</span>`:""}
          ${c?`<span>· ${c}设定</span>`:""}
          ${u?`<span class="st-pw-usage-badge">· ${m.charCount}角/${m.chatCount}档/${Pe(m.durationMs)}</span>`:""}
          ${t.meta.note?`<span class="st-pw-muted">· ${C(t.meta.note)}</span>`:""}
        </div>
        ${d.length>0?`
              <div class="st-pw-picker-preset-row">
                ${d.map(p=>`
                      <button type="button" class="st-pw-picker-preset-pill ${t.meta.activePresetId===p.id?"is-active-preset":""}" data-avatar-id="${y(t.avatarId)}" data-preset-id="${y(p.id)}" title="选用此 User 并立即切换至状态快照「${y(p.name)}」">
                        <i class="fa-solid fa-bolt"></i> ${C(p.name)}
                      </button>
                    `).join("")}
              </div>
            `:""}
      </div>
      <div class="st-pw-item-actions">
        <button type="button" class="st-pw-fav-btn ${t.meta.favorite?"is-fav":""}" data-avatar-id="${y(t.avatarId)}" title="收藏">
          <i class="fa-${t.meta.favorite?"solid":"regular"} fa-star"></i>
        </button>
        ${n&&e?`
              <button type="button" class="st-pw-icon-btn st-pw-picker-unlink-one" data-avatar-id="${y(t.avatarId)}" title="从当前角色移出此绑定">
                <i class="fa-solid fa-link-slash"></i>
              </button>
            `:""}
        <button type="button" class="menu_button st-pw-mini-btn ${l?"st-pw-primary-btn":""} st-pw-picker-choose-btn" data-avatar-id="${y(t.avatarId)}">
          ${l?"✓ 已选":"选用"}
        </button>
      </div>
    </div>
  `}function Je(t,{title:e="选择本次聊天 User 人设",subtitle:a="",currentChar:n=null,connectedIds:s=[],highlightedIds:i=new Set,selectedAvatarId:c="",compactEmbed:d=!1,hasRemoveAllBtn:m=!1,onSelect:u=null,onKeepCurrent:o=null,onRemoveAll:l=null,onOpenWardrobe:p=null}={}){if(!t)return;const w=V(),v=String(n?.name||"").trim();let f="",h=!1,g=new Set(r.collapsedSections);const b=T=>{const E=new Set(s.filter(Boolean));if(v){const I=v.toLowerCase();for(const P of T)P.meta.boundCharacters.some(M=>M.toLowerCase()===I)&&E.add(P.avatarId)}return E},_=Z();let $=b(_).size>0?"char_bound":"all";function A(){const T=Z(),E=T.find(k=>k.isActive)||null,I=b(T),{customGroups:P}=Vt(T),M=w.sortBy||"default",j=w.viewMode||"standard",J=f.trim().toLowerCase(),F=ae(P);$==="char_bound"&&I.size===0&&($="all"),$.startsWith("group:")&&!P.some(k=>k.id===$)&&($=I.size>0?"char_bound":"all"),$.startsWith("gparent:")&&!F.some(k=>k.kind==="parent"&&k.sectionId===$)&&($=I.size>0?"char_bound":"all");const U=T.filter(k=>k.meta.favorite).length,K=T.filter(k=>{const D=Ut(k.avatarId);return D.chatCount>0||D.durationMs>0}).length,nt=document.activeElement&&t.contains(document.activeElement)&&document.activeElement.classList.contains("st-pw-picker-search"),st=nt?document.activeElement.selectionStart:null,L=t.querySelector(".st-pw-picker-list"),R=L?L.scrollTop:0;let Q="";const B=k=>Ss(k,{isBoundToChar:I.has(k.avatarId),isHighlighted:i.has(k.avatarId),showUnlinkBtn:!!v,selectedAvatarId:c});if($==="char_bound"){const k=lt(T.filter(D=>I.has(D.avatarId)&&mt(D,J)),M);Q=k.length?`<div class="st-pw-flat-list-body">${k.map(B).join("")}</div>`:'<div class="st-pw-empty-state">无匹配的绑定人设，可切换上方「全部」或分组标签选用其他 User</div>'}else if($==="fav"){const k=lt(T.filter(D=>D.meta.favorite&&mt(D,J)),M);Q=k.length?`<div class="st-pw-flat-list-body">${k.map(B).join("")}</div>`:'<div class="st-pw-empty-state">暂无收藏的 User</div>'}else if($==="chatted"){const k=lt(T.filter(D=>{const z=Ut(D.avatarId);return(z.chatCount>0||z.durationMs>0)&&mt(D,J)}),M);Q=k.length?`<div class="st-pw-flat-list-body">${k.map(B).join("")}</div>`:'<div class="st-pw-empty-state">暂无有聊天记录的 User</div>'}else if($.startsWith("gparent:")){const k=$.slice(8),D=lt(T.filter(z=>rt(z.meta).some(W=>at(W).parent===k)&&mt(z,J)),M);Q=D.length?`<div class="st-pw-flat-list-body">${D.map(B).join("")}</div>`:'<div class="st-pw-empty-state">该大类下无匹配 User</div>'}else if($.startsWith("group:")){const k=P.find(z=>z.id===$),D=lt((k?k.members:[]).filter(z=>mt(z,J)),M);Q=D.length?`<div class="st-pw-flat-list-body">${D.map(B).join("")}</div>`:'<div class="st-pw-empty-state">该分组下无匹配 User</div>'}else if(!J&&P.length>0){const k=[];if(I.size>0&&v){const W=`picker_char:${v}`,et=g.has(W),ct=lt(T.filter(it=>I.has(it.avatarId)),M);k.push(`
            <div class="st-pw-folder-section" data-section-id="${y(W)}">
              <div class="st-pw-folder-header">
                <div class="st-pw-folder-title-wrap st-pw-picker-folder-toggle" data-section-id="${y(W)}">
                  <i class="fa-solid fa-chevron-${et?"right":"down"} st-pw-folder-arrow"></i>
                  <i class="fa-solid fa-user-tag st-pw-folder-icon"></i>
                  <span class="st-pw-folder-name">${C(v)}（当前角色绑定）</span>
                  <span class="st-pw-folder-count">${ct.length}</span>
                </div>
              </div>
              ${et?"":`<div class="st-pw-folder-body">${ct.map(B).join("")}</div>`}
            </div>
          `)}for(const W of F)if(W.kind==="leaf"){const et=W.group,ct=g.has(et.id),it=lt(et.members,M);if(it.length===0)continue;k.push(`
              <div class="st-pw-folder-section" data-section-id="${y(et.id)}">
                <div class="st-pw-folder-header">
                  <div class="st-pw-folder-title-wrap st-pw-picker-folder-toggle" data-section-id="${y(et.id)}">
                    <i class="fa-solid fa-chevron-${ct?"right":"down"} st-pw-folder-arrow"></i>
                    <i class="fa-${et.isSameNameGroup?"solid fa-user-group":"regular fa-folder"} st-pw-folder-icon"></i>
                    <span class="st-pw-folder-name">${C(et.name)}</span>
                    <span class="st-pw-folder-count">${it.length}</span>
                    ${et.isSameNameGroup?'<span class="st-pw-tiny-tag st-pw-samename-tag">同名</span>':""}
                  </div>
                </div>
                ${ct?"":`<div class="st-pw-folder-body">${it.map(B).join("")}</div>`}
              </div>
            `)}else{if(W.uniqueCount===0)continue;const et=g.has(W.sectionId),ct=W.directGroup?lt(W.directGroup.members,M):[],it=W.children.map(vt=>{const dt=lt(vt.group.members,M);if(dt.length===0)return"";const Xt=g.has(vt.group.id);return`
                  <div class="st-pw-folder-section st-pw-subfolder-section" data-section-id="${y(vt.group.id)}">
                    <div class="st-pw-folder-header">
                      <div class="st-pw-folder-title-wrap st-pw-picker-folder-toggle" data-section-id="${y(vt.group.id)}">
                        <i class="fa-solid fa-chevron-${Xt?"right":"down"} st-pw-folder-arrow"></i>
                        <i class="fa-solid fa-folder-tree st-pw-folder-icon"></i>
                        <span class="st-pw-folder-name">${C(vt.childName)}</span>
                        <span class="st-pw-folder-count">${dt.length}</span>
                      </div>
                    </div>
                    ${Xt?"":`<div class="st-pw-folder-body">${dt.map(B).join("")}</div>`}
                  </div>
                `}).filter(Boolean).join("");k.push(`
              <div class="st-pw-folder-section st-pw-parent-folder-section" data-section-id="${y(W.sectionId)}">
                <div class="st-pw-folder-header st-pw-parent-folder-header">
                  <div class="st-pw-folder-title-wrap st-pw-picker-folder-toggle" data-section-id="${y(W.sectionId)}">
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
            `)}const D=new Set(P.flatMap(W=>W.members.map(et=>et.avatarId))),z=lt(T.filter(W=>!D.has(W.avatarId)&&!I.has(W.avatarId)),M);if(z.length>0){const W=g.has("picker_ungrouped");k.push(`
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
          `)}Q=k.length?k.join(""):'<div class="st-pw-empty-state">暂无人设</div>'}else{const k=lt(T.filter(D=>mt(D,J)),M);Q=k.length?`<div class="st-pw-flat-list-body">${k.map(B).join("")}</div>`:'<div class="st-pw-empty-state">无匹配人设</div>'}if(t.innerHTML=`
      <div class="st-pw-picker-wrap ${d?"is-compact-embed":""}">
        ${d?"":`
              <div class="st-pw-picker-header">
                <div class="st-pw-picker-title-group">
                  ${n?.avatarUrl?`<img class="st-pw-picker-char-avatar" src="${y(n.avatarUrl)}" alt="" onerror="this.style.display='none'" />`:'<i class="fa-solid fa-masks-theater st-pw-picker-icon"></i>'}
                  <div class="st-pw-picker-titles">
                    <div class="st-pw-picker-main-title">${C(e)}</div>
                    <div class="st-pw-picker-sub-title">
                      ${a?`${C(a)} · `:""}当前使用：<strong>${C(E?.name||"无")}</strong>
                    </div>
                  </div>
                </div>
              </div>
            `}

        <div class="st-pw-picker-toolbar">
          <input type="text" class="text_pole st-pw-picker-search" placeholder="搜索 User、分组、标签、世界书…" value="${y(f)}" autocomplete="off" />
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
          ${I.size>0?`
                <button type="button" class="st-pw-filter-pill ${$==="char_bound"?"active":""}" data-picker-tab="char_bound">
                  <i class="fa-solid fa-star"></i> 当前角色绑定 (${I.size})
                </button>
              `:""}
          <button type="button" class="st-pw-filter-pill ${$==="all"?"active":""}" data-picker-tab="all">
            全部 (${T.length})
          </button>
          ${K>0?`<button type="button" class="st-pw-filter-pill ${$==="chatted"?"active":""}" data-picker-tab="chatted">已聊过 (${K})</button>`:""}
          ${U>0?`<button type="button" class="st-pw-filter-pill ${$==="fav"?"active":""}" data-picker-tab="fav">收藏 (${U})</button>`:""}
          ${F.length<=3&&P.length<=4?F.map(k=>k.kind==="parent"?`
                        <button type="button" class="st-pw-filter-pill ${$===k.sectionId?"active":""}" data-picker-tab="${y(k.sectionId)}">
                          <i class="fa-solid fa-folder-open"></i> ${C(k.parentName)} (${k.uniqueCount})
                        </button>
                      `:`
                        <button type="button" class="st-pw-filter-pill ${$===k.group.id?"active":""}" data-picker-tab="${y(k.group.id)}">
                          ${C(k.group.name)} (${k.group.members.length})
                        </button>
                      `).join(""):`
                <select class="text_pole st-pw-char-filter-select st-pw-picker-group-select ${$.startsWith("group:")||$.startsWith("gparent:")?"is-active-select":""}">
                  <option value="all">按分组筛选 (${P.length})…</option>
                  ${F.map(k=>{if(k.kind==="leaf")return`<option value="${y(k.group.id)}" ${$===k.group.id?"selected":""}>📁 ${C(k.group.name)} (${k.group.members.length})</option>`;const D=`<option value="${y(k.sectionId)}" ${$===k.sectionId?"selected":""}>📁 ${C(k.parentName)} · 全部 (${k.uniqueCount})</option>`,z=k.children.map(W=>`<option value="${y(W.group.id)}" ${$===W.group.id?"selected":""}>　├ 📂 ${C(W.childName)} (${W.group.members.length})</option>`).join("");return D+z}).join("")}
                </select>
              `}
        </div>

        <div class="st-pw-persona-list st-pw-picker-list is-view-${y(j)}">
          ${Q}
        </div>

        <div class="st-pw-picker-footer">
          <div class="st-pw-picker-footer-left">
            ${v?`
                  <label class="st-pw-picker-bind-chk" title="勾选后，若从「全部」或其他分组选用了尚未绑定此角色的 User，会自动将其加入「${y(v)}」的角色组">
                    <input type="checkbox" class="st-pw-picker-auto-bind" ${h?"checked":""} />
                    <span>顺便绑到「${C(v)}」</span>
                  </label>
                `:""}
          </div>
          ${d?"":`
                <div class="st-pw-picker-footer-btns">
                  ${m&&I.size>0?'<button type="button" class="menu_button st-pw-mini-btn st-pw-picker-remove-all-btn">清空此卡绑定</button>':""}
                  <button type="button" class="menu_button st-pw-mini-btn st-pw-picker-open-wardrobe-btn">
                    <i class="fa-solid fa-id-card-clip"></i> 打开人设管理
                  </button>
                  <button type="button" class="menu_button st-pw-mini-btn st-pw-primary-btn st-pw-picker-keep-btn">
                    保持当前 (${C(E?.name||"不切换")})
                  </button>
                </div>
              `}
        </div>
      </div>
    `,Rt(t),nt){const k=t.querySelector(".st-pw-picker-search");k&&(k.focus({preventScroll:!0}),typeof st=="number"&&k.setSelectionRange(st,st))}const _t=t.querySelector(".st-pw-picker-list");_t&&R>0&&(_t.scrollTop=R);const gt=t.querySelector(".st-pw-picker-search");gt?.addEventListener("keydown",k=>{k.key==="Enter"&&(k.preventDefault(),k.stopPropagation())});let tt=!1;gt?.addEventListener("compositionstart",()=>{tt=!0}),gt?.addEventListener("compositionend",k=>{tt=!1,f=k.target.value,A()}),gt?.addEventListener("input",k=>{f=k.target.value,!(tt||k.isComposing)&&A()}),t.querySelector(".st-pw-picker-sort")?.addEventListener("change",k=>{w.sortBy=k.target.value||"default",k.target.blur?.(),q(),N(),A()}),t.querySelectorAll(".st-pw-view-seg-btn[data-view-mode]").forEach(k=>{k.addEventListener("click",D=>{D.stopPropagation(),w.viewMode=k.getAttribute("data-view-mode")||"standard",q(),N(),A()})}),t.querySelectorAll("[data-picker-tab]").forEach(k=>{k.addEventListener("click",D=>{D.stopPropagation(),$=k.getAttribute("data-picker-tab")||"all",A()})}),t.querySelector(".st-pw-picker-group-select")?.addEventListener("change",k=>{$=k.target.value||"all",k.target.blur?.(),A()}),t.querySelectorAll(".st-pw-picker-folder-toggle").forEach(k=>{k.addEventListener("click",D=>{D.stopPropagation();const z=k.getAttribute("data-section-id");z&&(g.has(z)?g.delete(z):g.add(z),A())})}),t.querySelector(".st-pw-picker-auto-bind")?.addEventListener("change",k=>{h=!!k.target.checked}),t.querySelectorAll(".st-pw-fav-btn").forEach(k=>{k.addEventListener("click",D=>{D.stopPropagation();const z=k.getAttribute("data-avatar-id");if(!z)return;const W=ot(z);W.favorite=!W.favorite,q(),N(),A()})}),t.querySelectorAll(".st-pw-picker-unlink-one").forEach(k=>{k.addEventListener("click",async D=>{D.stopPropagation();const z=k.getAttribute("data-avatar-id");!z||!v||(await Jt(z,v),A())})}),t.querySelectorAll(".st-pw-picker-preset-pill").forEach(k=>{k.addEventListener("click",async D=>{D.stopPropagation();const z=k.getAttribute("data-avatar-id"),W=k.getAttribute("data-preset-id")||"";z&&await u?.({avatarId:z,presetId:W,autoBind:h})})}),t.querySelectorAll(".st-pw-picker-card").forEach(k=>{k.addEventListener("click",async D=>{if(D.target.closest(".st-pw-fav-btn")||D.target.closest(".st-pw-picker-unlink-one")||D.target.closest(".st-pw-picker-preset-pill"))return;D.stopPropagation();const z=k.getAttribute("data-avatar-id");z&&await u?.({avatarId:z,presetId:"",autoBind:h})})}),t.querySelector(".st-pw-picker-keep-btn")?.addEventListener("click",k=>{k.stopPropagation(),o?.()}),t.querySelector(".st-pw-picker-remove-all-btn")?.addEventListener("click",k=>{k.stopPropagation(),l?.()}),t.querySelector(".st-pw-picker-open-wardrobe-btn")?.addEventListener("click",k=>{k.stopPropagation(),p?.()})}A()}async function ue({avatarId:t,presetId:e="",autoBind:a=!1,charName:n="",lockToChatIfEnabled:s=!0}={}){if(t){if(await yt(),a&&n&&await Et(t,n,{skipRefresh:!0}),await de(t,{allowChatAutoLock:s}),e){const i=Z().find(c=>c.avatarId===t);i&&await $e(i,e)}if(s)try{const i=G();typeof r.hostPersonasModule?.lockPersona=="function"?await r.hostPersonasModule.lockPersona("chat"):typeof r.hostPersonasModule?.setPersonaLockState=="function"?await r.hostPersonasModule.setPersonaLockState(!0,"chat"):i.chatMetadata&&typeof i.chatMetadata=="object"&&(i.chatMetadata.persona=t,i.saveMetadataDebounced?.()),i.chatMetadata&&typeof i.chatMetadata=="object"&&!i.chatMetadata.persona&&(i.chatMetadata.persona=t,i.saveMetadataDebounced?.())}catch{}N(),O()}}function me(t){let e=null,a,n=!1;try{e=G().powerUserSettings||globalThis.power_user,e&&e.default_persona&&(a=e.default_persona,n=!0,e.default_persona=null)}catch{}const s=()=>{n&&e&&!e.default_persona&&(e.default_persona=a)};try{const c=(G()?.Popup||r.hostPopupModule?.Popup)?.util?.popups?.find(d=>d?.dlg===t);if(c&&typeof c.complete=="function"){Promise.resolve(c.complete(null)).finally(()=>{setTimeout(s,35)});return}}catch{}const i=t.querySelector(".popup-button-ok");if(i)i.click();else try{t.close?.()}catch{}setTimeout(s,35)}function ks(t){if(!(t instanceof HTMLElement)||t.dataset.stPwTaken==="1"||!V().takeoverChatPersonaSelector)return;const e=t.querySelector(".popup-content"),a=e?.querySelector(".persona-list.avatars_inline");if(!e||!a)return;t.dataset.stPwTaken="1";const n=new Map,s=new Set;if(a.querySelectorAll('.avatar[data-type="persona"][data-pid]').forEach(o=>{const l=String(o.getAttribute("data-pid")||"").trim();l&&(n.set(l,o),o.classList.contains("is_active")&&s.add(l))}),r.pendingNewChatPersonaChoice&&r.pendingNewChatPersonaChoice.confirmed&&r.pendingNewChatPersonaChoice.suppressPopupUntil>Date.now()){const o=r.pendingNewChatPersonaChoice;o.consumedByPopup=!0,r.pendingNewChatPersonaChoice=null,t.style.display="none",t.style.opacity="0",t.style.pointerEvents="none",setTimeout(async()=>{o.autoBind&&o.charName&&await Et(o.avatarId,o.charName,{skipRefresh:!0});const l=n.get(o.avatarId);l?(l.click(),setTimeout(async()=>{if(ot(o.avatarId).lastUsedAt=Date.now(),o.presetId&&!o.appliedFallback){const p=Z().find(w=>w.avatarId===o.avatarId);p&&await $e(p,o.presetId)}q(),O()},50)):(me(t),o.appliedFallback||setTimeout(async()=>{await ue({avatarId:o.avatarId,presetId:o.presetId,autoBind:!1,charName:o.charName,lockToChatIfEnabled:!0})},40))},0);return}const i=Lt(),c=t.querySelector('.popup-controls .popup-button-custom[data-result="2"]'),d=e.querySelector("h3")?.textContent?.trim()||"";t.classList.add("st-pw-chat-picker-dialog"),Array.from(e.children).forEach(o=>{o instanceof HTMLElement&&(o.style.display="none")});const m=document.createElement("div");m.className="st-pw-chat-picker-host",m.addEventListener("mousedown",o=>o.stopPropagation()),m.addEventListener("touchstart",o=>o.stopPropagation(),{passive:!0}),e.appendChild(m);const u=i?.name?`为「${i.name}」选择聊天 User`:d||"选择聊天 User 人设";Je(m,{title:u,subtitle:n.size>0?`已关联 ${n.size} 套人设，也可切到全部分组任选`:"",currentChar:i,connectedIds:[...n.keys()],highlightedIds:s,hasRemoveAllBtn:!!c,onSelect:async({avatarId:o,presetId:l,autoBind:p})=>{p&&i?.name&&await Et(o,i.name,{skipRefresh:!0});const w=n.get(o);w?(w.click(),setTimeout(async()=>{try{if(ot(o).lastUsedAt=Date.now(),l){const v=Z().find(f=>f.avatarId===o);v&&await $e(v,l)}q(),O()}catch{}},60)):(me(t),setTimeout(async()=>{await ue({avatarId:o,presetId:l,autoBind:!1,charName:i?.name||"",lockToChatIfEnabled:!0})},40))},onKeepCurrent:()=>{me(t)},onRemoveAll:async()=>{if(i?.name){const o=i.name.toLowerCase();for(const l of Z())l.meta.boundCharacters.some(p=>p.toLowerCase()===o)&&(l.meta.boundCharacters=l.meta.boundCharacters.filter(p=>p.toLowerCase()!==o));q(),N()}c?c.click():me(t),setTimeout(()=>O(),50)},onOpenWardrobe:()=>{me(t),setTimeout(()=>Qt(),40)}})}function As(t){if(!(t instanceof HTMLElement)||t.dataset.stPwNewChatEnhanced==="1"||!V().takeoverChatPersonaSelector)return;const e=t.querySelector("#del_chat_checkbox"),a=t.querySelector(".popup-content");if(!e||!a)return;t.dataset.stPwNewChatEnhanced="1",r.pendingNewChatPersonaChoice=null;const n=Lt();let s=!1,i="",c="",d=!1;const m=document.createElement("div");m.className="st-pw-newchat-inline-box",m.addEventListener("mousedown",o=>o.stopPropagation()),m.addEventListener("touchstart",o=>o.stopPropagation(),{passive:!0}),a.appendChild(m),t.querySelector(".popup-button-ok")?.addEventListener("click",()=>{i&&(r.pendingNewChatPersonaChoice={avatarId:i,presetId:c,autoBind:d,charName:n?.name||"",confirmed:!0,consumedByPopup:!1,appliedFallback:!1,suppressPopupUntil:Date.now()+5e3})},!0),t.querySelector(".popup-button-cancel")?.addEventListener("click",()=>{r.pendingNewChatPersonaChoice=null}),t.addEventListener("cancel",()=>{r.pendingNewChatPersonaChoice=null});function u(){const o=Z(),l=o.find(f=>f.isActive)||o[0]||null,p=i&&o.find(f=>f.avatarId===i)||l,w=c&&p?(p.meta?.presets||[]).find(f=>f.id===c):null,v=n?.name?o.filter(f=>f.meta.boundCharacters.some(h=>h.toLowerCase()===n.name.toLowerCase())).length:0;if(t.classList.toggle("st-pw-newchat-expanded-dialog",s),m.innerHTML=`
      <div class="st-pw-newchat-bar ${i?"has-explicit-choice":""}">
        <div class="st-pw-newchat-cur">
          ${p?`<img class="st-pw-newchat-avatar b-loaded loaded" src="${y(p.avatarUrl)}" data-avatar-id="${y(p.avatarId)}" data-fallback-src="${y(jt(p.avatarId))}" alt="" />`:""}
          <div class="st-pw-newchat-info">
            <div class="st-pw-newchat-label">
              ${i?"已选新档 User：":"新聊天 User："}<strong>${C(p?.name||"默认")}</strong>
              ${w?`<span class="st-pw-tiny-tag">⚡ ${C(w.name)}</span>`:""}
            </div>
            <div class="st-pw-newchat-sub">
              ${!i&&v>=2?`该角色绑有 ${v} 套人设（点确定后将弹出人设选择，也可在此提前选定）`:p?.lorebook?`主世界书：${C(p.lorebook)}`:"可点右侧按分组切换新档人设"}
            </div>
          </div>
        </div>
        <button type="button" class="menu_button st-pw-mini-btn st-pw-newchat-toggle-btn">
          <i class="fa-solid fa-id-card-clip"></i> ${s?"收起列表 ▴":"按分组选人设 ▾"}
        </button>
      </div>
      ${s?'<div class="st-pw-newchat-picker-mount"></div>':""}
    `,Rt(m),m.querySelector(".st-pw-newchat-toggle-btn")?.addEventListener("click",f=>{f.stopPropagation(),s=!s,u()}),s){const f=m.querySelector(".st-pw-newchat-picker-mount");Je(f,{currentChar:n,selectedAvatarId:i||l?.avatarId||"",compactEmbed:!0,onSelect:async({avatarId:h,presetId:g,autoBind:b})=>{i=h,c=g||"",d=!!b,s=!1,u()}})}}u()}function Cs(t,e=[]){let a=document.querySelector("#st_pw_chat_picker_modal");a||(a=document.createElement("div"),a.id="st_pw_chat_picker_modal",a.className="st-pw-modal-backdrop",document.body.appendChild(a)),Ft(a),a.classList.remove("st-pw-hidden"),a.innerHTML=`
    <div class="st-pw-wb-dialog st-pw-standalone-picker-dialog" role="dialog" aria-modal="true">
      <div class="st-pw-chat-picker-host"></div>
    </div>
  `;const n=a.querySelector(".st-pw-chat-picker-host");Je(n,{title:t?.name?`为「${t.name}」选择本次聊天 User`:"选择聊天 User 人设",subtitle:e.length>0?`检测到 ${e.length} 套关联人设`:"",currentChar:t,connectedIds:e.map(s=>s.avatarId),onSelect:async({avatarId:s,presetId:i,autoBind:c})=>{a.classList.add("st-pw-hidden"),await ue({avatarId:s,presetId:i,autoBind:c,charName:t?.name||"",lockToChatIfEnabled:!0})},onKeepCurrent:()=>{a.classList.add("st-pw-hidden")},onOpenWardrobe:()=>{a.classList.add("st-pw-hidden"),Qt()}})}function Pa(t){t instanceof HTMLElement&&t.matches?.("dialog.popup")&&(t.querySelector(".persona-list.avatars_inline")?ks(t):t.querySelector("#del_chat_checkbox")&&As(t))}function Is(){if(r.popupObserver||typeof MutationObserver!="function"||!document.body)return;try{document.querySelectorAll("dialog.popup").forEach(e=>Pa(e))}catch{}const t=new MutationObserver(e=>{for(const a of e)for(const n of a.addedNodes||[])n instanceof HTMLElement&&Pa(n)});try{t.observe(document.body,{childList:!0}),r.popupObserver=t,r.disposers.push(()=>{t.disconnect(),r.popupObserver=null})}catch{}}function Ls(){Wt(),O();const t=V();if(r.pendingNewChatPersonaChoice&&r.pendingNewChatPersonaChoice.confirmed&&r.pendingNewChatPersonaChoice.suppressPopupUntil>Date.now()){const e=r.pendingNewChatPersonaChoice;setTimeout(async()=>{e.consumedByPopup||e.appliedFallback||(e.appliedFallback=!0,await ue({avatarId:e.avatarId,presetId:e.presetId,autoBind:e.autoBind,charName:e.charName,lockToChatIfEnabled:!0}))},320);return}try{const e=Lt();if(!e?.name)return;const a=Z().filter(n=>n.meta.boundCharacters.some(s=>s.toLowerCase()===e.name.toLowerCase()));if(typeof r.hostPersonasModule?.setCharacterDedicatedPersonaEntries=="function"&&a.length>=1){const n=G();if(a.length>=2&&e.avatar){const d=(n.characters||[]).find(m=>m?.avatar===e.avatar);d&&le(d).length>0&&r.hostPersonasModule.setCharacterDedicatedPersonaEntries(e.avatar,[],{restoreRemovedToGlobal:!0}).catch(()=>{})}const s=(Array.isArray(n.chat)?n.chat:[]).some(d=>d?.is_user),i=!!n.chatMetadata?.persona,c=`${e.avatar||e.name}::${n.chatId||""}`;if(!s&&!i&&r.lastLukerPromptedChatKey!==c){if(a.length>=2&&t.takeoverChatPersonaSelector){r.lastLukerPromptedChatKey=c,setTimeout(()=>{document.querySelector("dialog.st-pw-chat-picker-dialog[open]")||Cs(e,a)},90);return}if(a.length===1&&t.autoSwitchOnCharacterChat){r.lastLukerPromptedChatKey=c,setTimeout(()=>{ue({avatarId:a[0].avatarId,charName:e.name,lockToChatIfEnabled:!0})},90);return}}}if(!t.autoSwitchOnCharacterChat)return;if(a.length>0&&!a.some(n=>n.isActive)){const n=a.map(s=>s.name).join(" / ");globalThis.toastr?.info?.(`当前角色「${e.name}」组内有 ${a.length} 套人设：${n}`)}}catch{}}function Es(){try{const t=G(),{SlashCommandParser:e,SlashCommand:a,SlashCommandArgument:n,ARGUMENT_TYPE:s}=t;if(!e?.addCommandObject||!a?.fromProps||e.commands?.pwardrobe)return;e.addCommandObject(a.fromProps({name:"pwardrobe",aliases:["userwardrobe"],callback:async(i,c)=>{const d=String(c??"").trim();if(!d)return Qt(),"";const m=Z().find(u=>u.name.toLowerCase()===d.toLowerCase()||u.avatarId.toLowerCase()===d.toLowerCase());return m?(await de(m.avatarId),m.name):(Qt(),"")},unnamedArgumentList:n?.fromProps?[n.fromProps({description:"User 名字（留空打开管理面板）",typeList:s?.STRING?[s.STRING]:["string"],isRequired:!1})]:[],helpString:"<div>打开 User 人设管理，或直接按名字切换当前 User。</div>"}))}catch(t){console.warn(`[${X}] 注册斜杠命令跳过:`,t)}}async function qa(t){const e=String(t||"").trim();if(!e)return;const a=[`User Avatars/${encodeURIComponent(e)}`];try{const n=G();typeof n.getThumbnailUrl=="function"&&!r.personaThumbnailUnsupported&&a.push(n.getThumbnailUrl("persona",e))}catch{}await Promise.all(a.map(n=>fetch(n,{cache:"reload"}).catch(()=>{})))}function Ts(){const t="__TAURITAVERN_HANDLE_BACK__";if(globalThis[t]?._stPwWrapped||!Ee()&&typeof globalThis[t]!="function")return;const e=typeof globalThis[t]=="function"?globalThis[t]:null,a=()=>ra()?e?!!e():!1:_a()?!0:e?!!e():!1;a._stPwWrapped=!0,a._stPwPrev=e,globalThis[t]=a,r.disposers.push(()=>{globalThis[t]===a&&(e?globalThis[t]=e:delete globalThis[t])})}async function Ma(){try{const t=G(),e=typeof t.getRequestHeaders=="function"?t.getRequestHeaders():{},a=await fetch("/api/extensions/discover",{method:"GET",headers:e});if(!a.ok)return{found:!1,isGlobal:!1};const n=await a.json();if(!Array.isArray(n))return{found:!1,isGlobal:!1};const s=n.find(i=>i?.name===ea||String(i?.name||"").endsWith(`/${X}`));return{found:!!s,isGlobal:s?.type==="global"}}catch{return{found:!1,isGlobal:!1}}}async function xs({manual:t=!1}={}){if(r.isCheckingUpdate||r.isUpdatingExtension)return!1;if(!t){if(!V().autoCheckUpdate)return!1;try{globalThis.sessionStorage?.getItem(te)==="1"&&(r.updateAvailable=!0,N(),O());const n=Number(globalThis.sessionStorage?.getItem(Ie)||0);if(n>0&&Date.now()-n<Va)return r.updateAvailable}catch{}}r.isCheckingUpdate=!0,t&&(N(),O());const e=typeof AbortController<"u"?new AbortController:null,a=e?setTimeout(()=>e.abort(),12e3):null;try{const n=await Ma();r.updateScopeGlobal=n.isGlobal;const s=G(),i=typeof s.getRequestHeaders=="function"?s.getRequestHeaders():{"Content-Type":"application/json"},c=await fetch("/api/extensions/version",{method:"POST",headers:i,body:JSON.stringify({extensionName:X,global:n.isGlobal}),...e?{signal:e.signal}:{}});if(!c.ok)return t&&globalThis.toastr?.warning?.("无法连接更新检查接口，请确认酒馆网络通畅或在扩展管理中查看"),!1;const d=await c.json();try{globalThis.sessionStorage?.setItem(Ie,String(Date.now()))}catch{}if(!d?.remoteUrl){r.updateAvailable=!1;try{globalThis.sessionStorage?.removeItem(te)}catch{}return t&&globalThis.toastr?.info?.("当前为本地文件夹拷贝安装（未绑定 Git 仓库），如需在线一键更新建议通过仓库链接安装"),!1}if(d.isUpToDate===!1){r.updateAvailable=!0,t&&(r.updateDismissedThisSession=!1);try{globalThis.sessionStorage?.setItem(te,"1")}catch{}return(t||!r.hasShownAutoUpdateToast)&&(r.hasShownAutoUpdateToast=!0,globalThis.toastr?.info?.("检测到新版本可更新！打开人设栏点顶部「一键更新」即可直接升级。","User 人设管理 · 发现新版本 ✨",{timeOut:8500,onclick:()=>{Qt()}})),!0}r.updateAvailable=!1;try{globalThis.sessionStorage?.removeItem(te)}catch{}if(t){const m=d.currentCommitHash?` · ${String(d.currentCommitHash).slice(0,7)}`:"";globalThis.toastr?.success?.(`当前已是最新版本 (v${Ga}${m})`)}return!1}catch{return t&&globalThis.toastr?.warning?.("检查更新超时，请稍后再试或前往扩展管理手动更新"),!1}finally{a&&clearTimeout(a),r.isCheckingUpdate=!1,N(),O()}}async function Ps(){if(r.isUpdatingExtension)return!1;r.isUpdatingExtension=!0,N(),O();try{const t=await Ma(),e=G(),a=typeof e.getRequestHeaders=="function"?e.getRequestHeaders():{"Content-Type":"application/json"},n=await fetch("/api/extensions/update",{method:"POST",headers:a,body:JSON.stringify({extensionName:X,global:t.isGlobal})});if(!n.ok){const s=await n.text().catch(()=>"");return globalThis.toastr?.error?.(`自动更新未完成：${s||n.statusText}（可前往酒馆扩展管理中手动更新）`),!1}r.updateAvailable=!1,r.updateDismissedThisSession=!1;try{globalThis.sessionStorage?.removeItem(te),globalThis.sessionStorage?.setItem(Ie,String(Date.now()))}catch{}return await Promise.all(["index.js","style.css","manifest.json"].map(s=>fetch(`/scripts/extensions/${ea}/${s}`,{cache:"reload"}).catch(()=>{}))),r.isUpdatingExtension=!1,N(),O(),await St("更新已完成 ✨","User 人设管理已拉取最新版本并刷新缓存！现在立即重新加载页面使新功能生效吗？")?(q(),location.reload()):globalThis.toastr?.success?.("更新已完成，下次刷新页面后生效"),!0}catch(t){return globalThis.toastr?.error?.(`更新失败：${t?.message||t}`),!1}finally{r.isUpdatingExtension&&(r.isUpdatingExtension=!1,N(),O())}}async function Na(){if(r.initialized)return;r.initialized=!0,oa(),await sa(),await yt(),await ft(),V(),oe(),ie(),Es(),ns(),Is(),Wt(),O(),re(450),r.updateCheckTimerId&&clearTimeout(r.updateCheckTimerId),r.updateCheckTimerId=setTimeout(()=>{r.updateCheckTimerId=null},3200);const t=c=>{if(r.lastUserInteractionAt=Date.now(),c.key==="Escape"){if(ra())return;_a()&&c.stopPropagation()}};document.addEventListener("keydown",t),r.disposers.push(()=>document.removeEventListener("keydown",t));const e=()=>{r.lastUserInteractionAt=Date.now()};document.addEventListener("mousedown",e,{passive:!0}),document.addEventListener("touchstart",e,{passive:!0}),r.disposers.push(()=>{document.removeEventListener("mousedown",e),document.removeEventListener("touchstart",e)});const a=setInterval(()=>{try{if(document.hidden||Date.now()-r.lastUserInteractionAt>12e4)return;const c=G(),d=pt();if(!d)return;let m="",u="";if(c.groupId){const p=(Array.isArray(c.groups)?c.groups:[]).find(w=>String(w?.id)===String(c.groupId));if(!p)return;m=String(p.avatar_url||`group:${p.id}`).trim(),u=String(p.chat_id||c.chatId||(typeof c.getCurrentChatId=="function"?c.getCurrentChatId():"")||"active_group_chat").replace(/\.jsonl$/i,"").trim()}else{const p=c.characterId;if(p==null||Number(p)<0)return;const w=c.characters?.[p];if(!w?.avatar)return;m=String(w.avatar).trim(),u=String(w.chat||c.chatId||(typeof c.getCurrentChatId=="function"?c.getCurrentChatId():"")||"active_chat").replace(/\.jsonl$/i,"").trim()}if(!m||!u)return;const o=ot(d),l=`${m}::${u}`;o.usageStats.chats[l]?(o.usageStats.chats[l].durationMs=(Number(o.usageStats.chats[l].durationMs)||0)+15e3,o.usageStats.chats[l].lastActive=Date.now()):o.usageStats.extraLiveMs=(Number(o.usageStats.extraLiveMs)||0)+15e3,r.lastUsageDirty=!0}catch{}},15e3);r.disposers.push(()=>clearInterval(a));const n=()=>{document.hidden&&r.lastUsageDirty&&(r.lastUsageDirty=!1,q())};document.addEventListener("visibilitychange",n),r.disposers.push(()=>document.removeEventListener("visibilitychange",n));const s=c=>{const d=c.target;if(!(d instanceof HTMLInputElement)||d.id!=="avatar_upload_file"||!d.files||d.files.length===0)return;const m=document.querySelector("#avatar_upload_overwrite")?.value?.trim()||pt();for(const u of[700,2e3,4200])setTimeout(async()=>{const o=Date.now();m&&(r.avatarCacheBust.set(m,o),await qa(m));const l=pt();l&&(r.avatarCacheBust.set(l,o),l!==m&&await qa(l)),await ft(),N(),O()},u)};document.addEventListener("change",s,!0),r.disposers.push(()=>document.removeEventListener("change",s,!0));const i=document.querySelector("#persona-management-button > .drawer-toggle");if(i){const c=d=>{d?.target&&document.querySelector("#PersonaManagement")?.contains(d.target)||setTimeout(()=>{Ct(),re(120)},30)};i.addEventListener("click",c),r.disposers.push(()=>i.removeEventListener("click",c))}try{const c=G(),{eventSource:d}=c,m=c.eventTypes||c.event_types;if(d&&m){const u=(p,w)=>{p&&(d.on(p,w),r.disposers.push(()=>d.removeListener?.(p,w)))},o=async()=>{await sa(),await yt(),Ts(),await ft(),oe(),ie(),N(),Wt(),O(),re(350)},l=()=>{r.lastUserInteractionAt=Date.now(),r.lastUsageDirty&&(r.lastUsageDirty=!1,q()),Wt(),O()};u(m.APP_READY,o),u(m.SETTINGS_LOADED_AFTER,o),u(m.EXTENSION_SETTINGS_LOADED,o),u(m.CHAT_LOADED,()=>{Wt(),O(),re(300)}),u(m.CHAT_CHANGED,()=>{r.lastUsageDirty&&(r.lastUsageDirty=!1,q()),Ls(),re(300)}),u(m.MESSAGE_SENT,l),u(m.MESSAGE_RECEIVED,l),u(m.GENERATION_ENDED,l),u(m.SETTINGS_UPDATED,O),u(m.WORLDINFO_UPDATED,()=>{r.worldbookCache.clear(),O()}),u(m.PERSONA_CHANGED,()=>{Wt(),O()}),u(m.PERSONA_CREATED,async()=>{await ft(),N(),O()}),u(m.PERSONA_UPDATED,()=>{N(),O()}),u(m.PERSONA_RENAMED,()=>{N(),O()}),u(m.PERSONA_DELETED,async()=>{await ft(),N(),O()})}}catch(c){console.warn(`[${X}] 事件订阅警告:`,c)}}async function qs(){await Na()}async function Ms(){for(r.updateCheckTimerId&&(clearTimeout(r.updateCheckTimerId),r.updateCheckTimerId=null),r.harvestTimerId&&(clearTimeout(r.harvestTimerId),r.harvestTimerId=null),r.autoStatsScanTimerId&&(clearTimeout(r.autoStatsScanTimerId),r.autoStatsScanTimerId=null),r.avatarCacheSaveTimer&&(clearTimeout(r.avatarCacheSaveTimer),r.avatarCacheSaveTimer=null);r.disposers.length;){const t=r.disposers.pop();try{t?.()}catch{}}Yt(),Qa(),document.querySelector("#PersonaManagement")?.classList.remove("st-pw-harvesting-drawer"),ge(document.querySelector("#PersonaManagement .persona_management_left_column")),document.querySelector("#st_pw_inline_left_panel")?.remove(),document.querySelector("#st_pw_group_member_modal")?.remove(),document.querySelector("#st_pw_chat_picker_modal")?.remove(),document.querySelector("#stm_pw_wardrobe_modal")?.remove(),document.querySelector("#st_pw_wb_inspector_modal")?.remove(),document.querySelector("#st_pw_preview_modal")?.remove(),document.querySelector("#st_pw_native_persona_helper")?.remove(),document.querySelector("#st_pw_topbar_btn")?.remove(),document.querySelector("#st_pw_wand_btn")?.remove(),document.querySelector("#st_persona_wardrobe_settings")?.remove(),document.querySelector("#st_pw_share_pack_file_input")?.remove(),r.worldbookCache.clear(),r.initialized=!1}async function Ns(){r.worldbookCache.clear()}async function Ke({backgroundHooks:t=!1}={}){r.initialized||(t?await Na():(oa(),await yt(),await ft(),V(),oe()))}async function Us(t,e={}){if(await Ke({backgroundHooks:!1}),!t.isConnected)return;r.inlineOptions=e;const{initialAvatarId:a}=e,n=Z(),s=pt();a?r.selectedAvatarId=a:(!r.selectedAvatarId||!n.some(c=>c.avatarId===r.selectedAvatarId))&&(r.selectedAvatarId=s||n[0]?.avatarId||null);let i=document.querySelector("#stm_pw_wardrobe_modal");i||(i=document.createElement("div"),i.id="stm_pw_wardrobe_modal"),i.className="st-pw-modal-backdrop stm-embedded-wardrobe",i.parentElement!==t&&(t.innerHTML="",t.appendChild(i)),Ft(i),Rt(i),i.classList.remove("st-pw-hidden"),N(),Ht({force:!0})}function js(){r.inlineOptions=null;const t=document.querySelector("#stm_pw_wardrobe_modal");t&&t.classList.contains("stm-embedded-wardrobe")&&(t.classList.add("st-pw-hidden"),t.remove())}async function Os(t=null){await Ke({backgroundHooks:!1}),r.inlineOptions=null;const e=document.querySelector("#stm_pw_wardrobe_modal");e&&e.classList.contains("stm-embedded-wardrobe")&&(e.classList.remove("stm-embedded-wardrobe"),document.body.appendChild(e)),ke(t)}async function Rs(t,e,a,n){typeof globalThis.PersonaWardrobe_interceptGeneration=="function"&&await globalThis.PersonaWardrobe_interceptGeneration(t,e,a,n)}export{Be as clonePersonaVariant,Ke as ensureBundledWardrobeInitialized,ze as exportPersonaSharePack,va as importPersonaSharePackData,Us as mountInlineWardrobe,qs as onActivate,Ns as onClean,Ms as onDisable,Os as openStandaloneWardrobeModal,Rs as runBundledWardrobeInterceptor,js as unmountInlineWardrobe};
