import{bs as Ze,bt as Fa,bu as Ha,bv as Ba,bw as za,bx as Ga,by as Va,t as ta,bz as Ya}from"./chunk-index-D7q0F1r8.js";function ea(t,e=[]){const a=new Set(t);return[...e.filter(n=>a.delete(n)),...a]}function Ja(t,e,a,n,s=""){if(e===a)return t;const i=u=>u.split("/")[0];if(s){const u=t.filter(f=>f!==s&&i(f)===s);if(!u.includes(e)||!u.includes(a))return t;const m=u.filter(f=>f!==e);m.splice(m.indexOf(a)+Number(n),0,e);let b=0;return t.map(f=>f!==s&&i(f)===s?m[b++]:f)}const c=new Map;for(const u of t){const m=i(u);c.has(m)||c.set(m,[]),c.get(m).push(u)}if(!c.has(e)||!c.has(a))return t;const p=[...c.keys()].filter(u=>u!==e);return p.splice(p.indexOf(a)+Number(n),0,e),p.flatMap(u=>c.get(u))}const Ie=12*1024**2,aa=64*1024**2,Qa=["image/png","image/jpeg","image/webp","image/gif"];function sa(t){const e=(a,n=0)=>a.every((s,i)=>t[n+i]===s);if(e([137,80,78,71,13,10,26,10]))return"image/png";if(e([255,216,255]))return"image/jpeg";if(e([71,73,70,56])&&(t[4]===55||t[4]===57)&&t[5]===97)return"image/gif";if(e([82,73,70,70])&&e([87,69,66,80],8))return"image/webp"}const ra=t=>({name:typeof t.name=="string"&&t.name?t.name.slice(0,300):"头像",...t.original===!0?{original:!0}:{},...typeof t.sourceHash=="string"?{sourceHash:t.sourceHash.slice(0,512)}:{}}),na=t=>({enabled:t.enabled===!0,interval:Ha(typeof t.interval=="number"?t.interval:1),mode:t.mode==="random"?"random":"ordered"});function Ka(t=fetch){const e=[],a=new Map;let n=0;return{assets:e,async add(s){if(!s.images.length)return;const i=[];for(const c of s.images){const p=Ze(c.path);if(!p)throw new Error("轮换池中有无法读取的图片地址");let u=a.get(p);if(u===void 0){const m=await t(p,{mode:"same-origin",redirect:"error"});if(!m.ok)throw new Error(`读不到轮换图片「${c.name}」`);const b=await m.blob();if(b.size>Ie)throw new Error(`轮换图片「${c.name}」超过 12 MB`);const f=new Uint8Array(await b.arrayBuffer()),w=sa(f);if(!w)throw new Error(`轮换图片「${c.name}」不是支持的图片格式`);if(n+=Math.ceil(f.length/3)*4,n>aa)throw new Error("轮换图片打包后超过 64 MB，请分批导出");u=e.push(`data:${w};base64,${Fa(f)}`)-1,a.set(p,u)}i.push({asset:u,...ra({...c})})}return{...na(s),images:i}}}}function Xa(t){if(typeof t!="string"||t.length>Ie*4/3+80)return;const e=t.indexOf(","),a=Qa.find(s=>t.slice(0,e)===`data:${s};base64`);if(!a)return;const n=t.slice(e+1);if(!(!n||n.length%4!==0||/[^A-Za-z0-9+/=]/.test(n)))try{const s=atob(n);if(s.length>Ie)return;const i=Uint8Array.from(s,c=>c.charCodeAt(0));return sa(i)!==a?void 0:new File([i],"头像",{type:a})}catch{return}}function Za(t,e){const a=new Map;let n=0;async function s(i){const c=Array.isArray(t)?t[i]:null;if(typeof c!="string"||n+c.length>aa)return;n+=c.length;const p=Xa(c);if(p)try{return Ze((await e(p)).path)}catch{return}}return async i=>{if(!i||typeof i!="object")return{skipped:0};const c=i;if(!Array.isArray(c.images))return{skipped:0};const p=[];for(const m of c.images){if(!m||typeof m!="object"||!Number.isSafeInteger(m.asset)||m.asset<0)continue;a.has(m.asset)||a.set(m.asset,s(m.asset));const b=await a.get(m.asset);b&&p.push({path:b,...ra(m)})}const u=c.images.length-p.length;return p.length?{rotation:{...na(c),images:p},skipped:u}:{skipped:u}}}const Z="st-persona-wardrobe",oa="third-party/st-persona-wardrobe",ts="1.8.0",es=900*1e3,Ee="st_pw_last_update_check_ts",ee="st_pw_update_available_cache",as=new Set(["现代都市","西幻奇幻","赛博科幻","古风仙侠","无限流/规则","古风","现代","西幻","科幻","无限流"]),ia=Object.freeze({enabled:!0,enhanceNativePersonaPanel:!0,takeoverChatPersonaSelector:!0,showTopbarButton:!1,showWandButton:!0,autoSwitchOnCharacterChat:!0,autoGroupSameName:!1,excludedAutoSameNames:[],autoCheckUpdate:!0,scanDepth:5,sortBy:"default",viewMode:"standard",collapsedSections:[],collapsedRightBlocks:[],groups:[],profiles:{},avatarUrlCache:{}}),xe=6,r={initialized:!1,disposers:[],activeFilter:"all",collapsedSections:new Set,hydratedCollapsedFromSettings:!1,expandedBoundCharsForAvatar:new Set,popupObserver:null,pendingNewChatPersonaChoice:null,lastLukerPromptedChatKey:"",batchAssignTarget:null,searchQuery:"",selectedAvatarId:null,multiSelectMode:!1,multiSelectedIds:new Set,lastMultiClickedAvatarId:"",expandedTraitIdx:null,showStatsDetail:!1,isScanningHistory:!1,scanProgressText:"",hasCompletedAutoStatsScan:!1,autoStatsScanTimerId:null,cachedHostCharacters:[],lastUserInteractionAt:Date.now(),useRawNativeLeftList:!1,diskAvatarSet:null,diskAvatarFetched:!1,personaThumbnailUnsupported:!1,avatarCacheBust:new Map,resolvedExternalAvatars:new Map,whitePlaceholderIds:new Set,isHarvestingAvatars:!1,hasCompletedFullHarvestThisSession:!1,harvestTimerId:null,avatarCacheSaveTimer:null,_probeCanvas:null,lastLeftRenderedHtml:"",lastRightRenderedHtml:"",lastModalRenderedHtml:"",inlineOptions:null,savedInlineListScrollTop:0,desktopSidebarWidth:0,editorResizeObserver:null,savedModalListScrollTop:0,savedModalDetailScrollTop:0,lastUsageDirty:!1,lastExcludedOrphanCount:0,lastMergedDuplicateCount:0,worldbookCache:new Map,lastPromptInjectedSummary:[],minimizedReturnPill:null,updateAvailable:!1,updateDismissedThisSession:!1,updateScopeGlobal:!1,isCheckingUpdate:!1,isUpdatingExtension:!1,updateCheckTimerId:null,hasShownAutoUpdateToast:!1,hostPersonasModule:null,hostWorldInfoModule:null,hostPopupModule:null};function Te(){return!!(globalThis.__TAURITAVERN__||globalThis.__TAURITAVERN_MAIN_READY__||globalThis.__TAURI_RUNNING__||globalThis.__TAURI__)}async function la(){const t=globalThis.__TAURITAVERN__?.ready??globalThis.__TAURITAVERN_MAIN_READY__;if(t&&typeof t.then=="function")try{await Promise.race([t,new Promise(e=>setTimeout(e,8e3))])}catch(e){console.warn(`[${Z}] 等待 TauriTavern 就绪返回告警:`,e)}}function U(){r.lastLeftRenderedHtml="",r.lastRightRenderedHtml="",r.lastModalRenderedHtml=""}async function ft(){try{const t=V(),e=typeof t.getRequestHeaders=="function"?{...t.getRequestHeaders({omitContentType:!0})}:{};delete e["Content-Type"],delete e["content-type"];const a=await fetch("/api/avatars/get",{method:"POST",headers:e});if(a.ok){const n=await a.json();if(Array.isArray(n))return r.diskAvatarSet=new Set(n.map(s=>String(s||"").trim()).filter(Boolean)),r.diskAvatarFetched=!0,r.diskAvatarSet}}catch(t){console.warn(`[${Z}] 读取 /api/avatars/get 跳过:`,t)}return r.diskAvatarSet}function V(){const t=globalThis.SillyTavern?.getContext?.();if(!t)throw new Error(`[${Z}] SillyTavern.getContext() 不可用`);return t}async function vt(){if(!r.hostPersonasModule)try{r.hostPersonasModule=await import("/scripts/personas.js")}catch{try{r.hostPersonasModule=await import("/scripts/personas.js")}catch{}}if(!r.hostWorldInfoModule)try{r.hostWorldInfoModule=await import("/scripts/world-info.js")}catch{try{r.hostWorldInfoModule=await import("/scripts/world-info.js")}catch{}}if(!r.hostPopupModule)try{r.hostPopupModule=await import("/scripts/popup.js")}catch{try{r.hostPopupModule=await import("/scripts/popup.js")}catch{}}}function I(t){const e=globalThis.SillyTavern?.libs?.DOMPurify;return e?.sanitize?e.sanitize(String(t??"")):String(t??"").replaceAll("&","&amp;").replaceAll("<","&lt;").replaceAll(">","&gt;").replaceAll('"',"&quot;").replaceAll("'","&#39;")}function y(t){return String(t??"").replaceAll("&","&amp;").replaceAll('"',"&quot;").replaceAll("'","&#39;").replaceAll("<","&lt;").replaceAll(">","&gt;")}function ca(){if(document.querySelector("dialog[open]:not([closing])"))return!0;const t=document.querySelector("#dialogue_popup");return!!(t&&Aa(t))}async function ae(t,e="",{subtitle:a="",placeholder:n=""}={}){const s=y(t||""),i=a?y(a):null,c=String(e??"");try{const p=V(),u=p.Popup||r.hostPopupModule?.Popup;if(typeof u?.show?.input=="function"){const f=await u.show.input(s,i,c,{placeholder:n,rows:1});return f==null?null:String(f)}const m=p.callGenericPopup||r.hostPopupModule?.callGenericPopup,b=p.POPUP_TYPE?.INPUT??r.hostPopupModule?.POPUP_TYPE?.INPUT??2;if(typeof m=="function"){const f=i?`<h3>${s}</h3><div>${i}</div>`:s,w=await m(f,b,c,{placeholder:n,rows:1});return w===!1||w===null||w===void 0?null:String(w)}}catch(p){console.warn(`[${Z}] Popup.show.input 降级:`,p)}return!Te()&&typeof window.prompt=="function"?window.prompt(a?`${t}
${a}`:t,c):null}async function St(t,e=""){const a=y(t||""),n=e?y(e):null;try{const s=V(),i=s.Popup||r.hostPopupModule?.Popup;if(typeof i?.show?.confirm=="function")return!!await i.show.confirm(a,n);const c=s.callGenericPopup||r.hostPopupModule?.callGenericPopup,p=s.POPUP_TYPE?.CONFIRM??r.hostPopupModule?.POPUP_TYPE?.CONFIRM??1;if(typeof c=="function"){const u=n?`<h3>${a}</h3><div>${n}</div>`:a;return!!await c(u,p)}}catch(s){console.warn(`[${Z}] Popup.show.confirm 降级:`,s)}return!Te()&&typeof window.confirm=="function"?window.confirm(e?`${t}
${e}`:t):!1}function Y(){const t=V();t.extensionSettings[Z]||(t.extensionSettings[Z]=structuredClone(ia));const e=t.extensionSettings[Z];for(const[a,n]of Object.entries(ia))(!Object.hasOwn(e,a)||e[a]===void 0)&&(e[a]=structuredClone(n));if(Array.isArray(e.groups)||(e.groups=[]),Array.isArray(e.excludedAutoSameNames)||(e.excludedAutoSameNames=[]),e.autoGroupSameName=!!e.autoGroupSameName,Array.isArray(e.collapsedSections)||(e.collapsedSections=[]),Array.isArray(e.collapsedRightBlocks)||(e.collapsedRightBlocks=[]),["default","recent","duration","chats","fav","name"].includes(e.sortBy)||(e.sortBy="default"),["standard","compact","grid"].includes(e.viewMode)||(e.viewMode="standard"),r.hydratedCollapsedFromSettings||(r.collapsedSections=new Set(e.collapsedSections.map(a=>String(a||"").trim()).filter(Boolean)),r.hydratedCollapsedFromSettings=!0),(!e.profiles||typeof e.profiles!="object")&&(e.profiles={}),!e.avatarUrlCache||typeof e.avatarUrlCache!="object")e.avatarUrlCache={};else for(const[a,n]of Object.entries(e.avatarUrlCache))ut(n)&&delete e.avatarUrlCache[a];if(!e._cleanedLegacyPresetGroups){const a=new Set(Object.values(e.profiles).flatMap(n=>Array.isArray(n?.groups)?n.groups:[n?.group]).map(n=>String(n||"").trim()).filter(Boolean));e.groups=e.groups.filter(n=>!as.has(n)||a.has(n)),e._cleanedLegacyPresetGroups=!0}return e._migratedHideRedundantTopbar||(e.showTopbarButton=!1,e._migratedHideRedundantTopbar=!0),e._defaultCollapsedOtherCharsArchive||(e.collapsedSections.includes("other_chars_archive")||e.collapsedSections.push("other_chars_archive"),r.collapsedSections.add("other_chars_archive"),e._defaultCollapsedOtherCharsArchive=!0),e}function M(){try{V().saveSettingsDebounced?.()}catch(t){console.warn(`[${Z}] saveSettingsDebounced 失败:`,t)}}const ss=["--st-pw-base-tint","--st-pw-chat-tint","--st-pw-text","--st-pw-em","--st-pw-accent","--st-pw-dialog-bg","--st-pw-card-bg","--st-pw-card-inner-bg","--st-pw-header-bg","--st-pw-parent-header-bg","--st-pw-subfolder-bg","--st-pw-input-bg","--st-pw-pill-bg","--st-pw-pill-active-bg","--st-pw-btn-bg","--st-pw-hover-bg","--st-pw-selected-bg","--st-pw-badge-bg","--st-pw-border","--st-pw-border-subtle","--st-pw-border-strong","--st-pw-shadow"];function da(t){const e=String(t||"").trim();if(!e||e==="transparent"||e==="none")return null;const a=e.match(/^rgba?\(\s*([\d.]+)\s*[, ]\s*([\d.]+)\s*[, ]\s*([\d.]+)(?:\s*[,/]\s*([\d.]+%?))?\s*\)$/i);if(a){const s=Math.max(0,Math.min(255,Math.round(Number(a[1])||0))),i=Math.max(0,Math.min(255,Math.round(Number(a[2])||0))),c=Math.max(0,Math.min(255,Math.round(Number(a[3])||0)));let p=1;if(a[4]!==void 0){const u=String(a[4]).trim();p=u.endsWith("%")?parseFloat(u)/100:parseFloat(u),Number.isNaN(p)&&(p=1)}return{r:s,g:i,b:c,a:Math.max(0,Math.min(1,p))}}const n=e.match(/^#([0-9a-f]{3,8})$/i);if(n){const s=n[1];if(s.length===3||s.length===4){const i=parseInt(s[0]+s[0],16),c=parseInt(s[1]+s[1],16),p=parseInt(s[2]+s[2],16),u=s.length===4?parseInt(s[3]+s[3],16)/255:1;return{r:i,g:c,b:p,a:u}}if(s.length===6||s.length===8){const i=parseInt(s.slice(0,2),16),c=parseInt(s.slice(2,4),16),p=parseInt(s.slice(4,6),16),u=s.length===8?parseInt(s.slice(6,8),16)/255:1;return{r:i,g:c,b:p,a:u}}}return null}function se(t){if(!t)return .15;const e=a=>{const n=a/255;return n<=.03928?n/12.92:Math.pow((n+.055)/1.055,2.4)};return .2126*e(t.r)+.7152*e(t.g)+.0722*e(t.b)}function H(t,e,a=.5,n=1){const s=Math.max(0,Math.min(1,a)),i=1-s,c=Math.round(t.r*s+e.r*i),p=Math.round(t.g*s+e.g*i),u=Math.round(t.b*s+e.b*i);return n>=.999?`rgb(${c}, ${p}, ${u})`:`rgba(${c}, ${p}, ${u}, ${Number(n.toFixed(3))})`}function ge(){try{let t=function(x,L,C){const P=`${L}|${Object.values(C).join("|")}`;if(P!==E){E=P,x.getAttribute("data-st-pw-theme")!==L&&x.setAttribute("data-st-pw-theme",L);for(const[F,Q]of Object.entries(C))x.style.getPropertyValue(F)!==Q&&x.style.setProperty(F,Q)}};const e=document.documentElement;if(!e)return;const a=getComputedStyle(e),n=document.body?getComputedStyle(document.body):a,s=document.querySelector("#PersonaManagement")||document.querySelector(".drawer-content")||document.body,i=s?getComputedStyle(s):n;let c=null;try{c=V()?.powerUserSettings||globalThis.power_user||null}catch{c=globalThis.power_user||null}const p=(...x)=>{for(const L of x){const C=da(L);if(C&&C.a>.04)return C}return null},u=p(a.getPropertyValue("--SmartThemeBlurTintColor"),c?.blur_tint_color,i?.backgroundColor,a.getPropertyValue("--SmartThemeChatTintColor"),c?.chat_tint_color,n?.backgroundColor)||{r:28,g:30,b:38,a:.95},m=p(a.getPropertyValue("--SmartThemeChatTintColor"),c?.chat_tint_color,u)||u,b=p(a.getPropertyValue("--SmartThemeBodyColor"),c?.main_text_color,i?.color,n?.color)||{r:230,g:233,b:240,a:1},f=p(a.getPropertyValue("--SmartThemeEmColor"),c?.italics_text_color,b)||b,w=p(a.getPropertyValue("--SmartThemeQuoteColor"),c?.quote_text_color,a.getPropertyValue("--SmartThemeUnderlinedColor"),c?.underlined_text_color,a.getPropertyValue("--SmartThemeEmColor"),c?.italics_text_color)||{r:96,g:165,b:250,a:1},$=se(u),g=se(m),_=se(b),o=$>.48||g>.52||_<.36,l=document.querySelector("#PersonaManagement select.text_pole:not(.st-pw-sort-select)")||document.querySelector("#persona_connections_filter")||document.querySelector("select.text_pole"),d=l?da(getComputedStyle(l).backgroundColor):null,h={r:255,g:255,b:255},v={r:30,g:41,b:59},S=w;let E="";if(o){const x=$>.42?u:{r:236,g:240,b:246},L=g>.45?m:x,C=se(S)>.85?{r:Math.max(55,Math.min(165,x.r-75)),g:Math.max(70,Math.min(175,x.g-65)),b:Math.max(95,Math.min(195,x.b-45))}:S,P=d&&d.a>.15&&se(d)>.55?H(d,h,.7,.94):H(h,L,.88,.94);t(e,"light",{"--st-pw-base-tint":H(x,h,.78,.96),"--st-pw-chat-tint":H(L,h,.82,.95),"--st-pw-text":H(b,v,.85,1),"--st-pw-em":H(f,C,.7,1),"--st-pw-accent":H(C,v,.88,1),"--st-pw-dialog-bg":H(x,h,.65,.97),"--st-pw-card-bg":H(h,x,.72,.86),"--st-pw-card-inner-bg":H(h,L,.82,.88),"--st-pw-header-bg":H(h,C,.84,.88),"--st-pw-parent-header-bg":H(h,C,.77,.92),"--st-pw-subfolder-bg":H(h,x,.8,.88),"--st-pw-input-bg":P,"--st-pw-pill-bg":H(h,C,.89,.88),"--st-pw-pill-active-bg":H(h,C,.73,.96),"--st-pw-btn-bg":H(h,x,.78,.9),"--st-pw-hover-bg":H(h,C,.82,.92),"--st-pw-selected-bg":H(h,C,.76,.95),"--st-pw-badge-bg":H(h,C,.83,.85),"--st-pw-border":H(C,b,.62,.25),"--st-pw-border-subtle":H(C,b,.55,.16),"--st-pw-border-strong":H(C,b,.75,.52),"--st-pw-shadow":"0 10px 30px rgba(15, 23, 42, 0.14)"})}else t(e,"dark",{"--st-pw-base-tint":H(u,S,.92,.96),"--st-pw-chat-tint":H(m,S,.92,.94),"--st-pw-text":H(b,h,.92,1),"--st-pw-em":H(f,S,.78,1),"--st-pw-accent":H(S,h,.9,1),"--st-pw-dialog-bg":H(u,S,.91,.97),"--st-pw-card-bg":H(m,S,.88,.72),"--st-pw-card-inner-bg":H(u,S,.92,.58),"--st-pw-header-bg":H(u,S,.82,.82),"--st-pw-parent-header-bg":H(u,S,.75,.88),"--st-pw-subfolder-bg":H(m,S,.9,.68),"--st-pw-input-bg":H(u,S,.92,.78),"--st-pw-pill-bg":H(m,S,.86,.76),"--st-pw-pill-active-bg":H(u,S,.68,.9),"--st-pw-btn-bg":H(m,S,.86,.78),"--st-pw-hover-bg":H(u,S,.76,.84),"--st-pw-selected-bg":H(u,S,.72,.88),"--st-pw-badge-bg":H(u,S,.74,.65),"--st-pw-border":H(S,h,.65,.24),"--st-pw-border-subtle":H(S,h,.55,.15),"--st-pw-border-strong":H(S,h,.8,.56),"--st-pw-shadow":"0 12px 38px rgba(0, 0, 0, 0.58)"})}catch(t){console.warn(`[${Z}] 同步宿主主题配色跳过:`,t)}}function rs(){try{lastAppliedPaletteSig="";const t=document.documentElement;if(!t)return;t.removeAttribute("data-st-pw-theme");for(const e of ss)t.style.removeProperty(e)}catch{}}function pa(){ge();let t=0;const e=()=>{t||(t=window.setTimeout(()=>{t=0,ge()},180))},a=new MutationObserver(e);document.documentElement&&a.observe(document.documentElement,{attributes:!0,attributeFilter:["class","data-theme"]}),document.body&&a.observe(document.body,{attributes:!0,attributeFilter:["class"]}),r.disposers.push(()=>{t&&clearTimeout(t),a.disconnect()})}function Lt(t){const e=String(t??"").trim();if(!e)return"";const a=e.split("/").map(n=>n.trim()).filter(Boolean);return a.length===0?"":a.length===1?a[0]:`${a[0]}/${a.slice(1).join("·")}`}function rt(t){const e=Lt(t),a=e.indexOf("/");return a>0&&a<e.length-1?{fullName:e,parent:e.slice(0,a),child:e.slice(a+1),isSubgroup:!0}:{fullName:e,parent:e,child:"",isSubgroup:!1}}function re(t){const e=new Map;for(const s of t){const i=rt(s.name);i.isSubgroup&&e.set(i.parent,(e.get(i.parent)||0)+1)}const a=[],n=new Map;for(const s of t){const i=rt(s.name),c=(e.get(i.parent)||0)>0;if(!i.isSubgroup&&!c){a.push({kind:"leaf",key:s.name,sectionId:s.id,group:s,uniqueCount:s.members.length});continue}let p=n.get(i.parent);p||(p={kind:"parent",key:i.parent,parentName:i.parent,sectionId:`gparent:${i.parent}`,directGroup:null,children:[],uniqueMemberIds:new Set,uniqueCount:0},n.set(i.parent,p),a.push(p));for(const u of s.members)p.uniqueMemberIds.add(u.avatarId);p.uniqueCount=p.uniqueMemberIds.size,i.isSubgroup?p.children.push({childName:i.child,group:s}):p.directGroup=s}return a}function ns(t){const e=[],a=new Set,n=s=>{const i=rt(s);!i.parent||a.has(i.parent)||(a.add(i.parent),e.push(i.parent))};for(const s of t?.groups||[])n(s);for(const s of Object.values(t?.profiles||{}))for(const i of nt(s))n(i);return e}function Pe(t){if(!(t instanceof Map)||t.size===0)return!1;const e=Y(),a=i=>t.has(i)?t.get(i):i,n=[],s=new Set;for(const i of e.groups||[]){const c=Lt(a(i));c&&!s.has(c)&&(s.add(c),n.push(c))}for(const i of t.values()){const c=Lt(i);c&&!s.has(c)&&(s.add(c),n.push(c))}e.groups=n;for(const i of Object.values(e.profiles||{})){if(!i||typeof i!="object")continue;const c=nt(i);c.some(p=>t.has(p))&&Wt(i,c.map(a))}if(r.activeFilter.startsWith("group:")){const i=r.activeFilter.slice(6);if(t.has(i)){const c=Lt(t.get(i)),p=rt(i),u=rt(c);!p.isSubgroup&&u.isSubgroup?r.activeFilter=`gparent:${u.parent}`:c&&(r.activeFilter=`group:${c}`)}}for(const i of t.values()){const c=rt(i);c.isSubgroup&&r.collapsedSections.delete(`gparent:${c.parent}`),c.fullName&&r.collapsedSections.delete(`group:${c.fullName}`)}return!0}function ua(t,e=""){const a=[],n=new Set,s=i=>{const c=Lt(i);!c||n.has(c)||(n.add(c),a.push(c))};if(Array.isArray(t))for(const i of t)s(i);else typeof e=="string"&&e.trim()&&s(e);return a}function nt(t){return!t||typeof t!="object"?[]:ua(t.groups,t.group)}function Wt(t,e){if(!t||typeof t!="object")return[];const a=ua(Array.isArray(e)?e:[e]);return t.groups=a,t.group=a[0]||"",a}function qe(t,e){const a=String(e??"").trim();return a?nt(t).includes(a):!1}function zt(t,e){const a=String(e??"").trim();if(!a||!t)return nt(t);const n=nt(t);return n.includes(a)||n.push(a),Wt(t,n)}function ne(t,e){const a=String(e??"").trim();if(!a||!t)return nt(t);const n=nt(t).filter(s=>s!==a);return Wt(t,n)}function ma(t,{excludeGroup:e="",maxVisible:a=1}={}){const n=nt(t),s=e?n.filter(u=>u!==e):n;if(s.length===0)return"";const i=s.slice(0,a),c=s.length-i.length,p=e?"也在:":"";return i.map(u=>`<span class="st-pw-tiny-tag" title="所属分组：${y(n.join(" / "))}">${p}${I(u)}</span>`).join("")+(c>0?`<span class="st-pw-tiny-tag" title="所属分组：${y(n.join(" / "))}">+${c}组</span>`:"")}function ot(t){const e=Y();e.profiles[t]||(e.profiles[t]={favorite:!1,group:"",groups:[],tags:[],boundCharacters:[],note:"",extraWorldbooks:[],traits:[],presets:[],activePresetId:"",lastUsedAt:0,usageStats:{chats:{},extraLiveMs:0}});const a=e.profiles[t];return typeof a.favorite!="boolean"&&(a.favorite=!1),typeof a.group!="string"&&(a.group=""),Wt(a,Array.isArray(a.groups)?a.groups:a.group?[a.group]:[]),Array.isArray(a.tags)||(a.tags=[]),Array.isArray(a.boundCharacters)||(a.boundCharacters=[]),typeof a.note!="string"&&(a.note=""),Array.isArray(a.extraWorldbooks)||(a.extraWorldbooks=[]),Array.isArray(a.traits)||(a.traits=[]),Array.isArray(a.presets)||(a.presets=[]),typeof a.activePresetId!="string"&&(a.activePresetId=""),typeof a.lastUsedAt!="number"&&(a.lastUsedAt=0),(!a.usageStats||typeof a.usageStats!="object")&&(a.usageStats={chats:{},extraLiveMs:0}),(!a.usageStats.chats||typeof a.usageStats.chats!="object")&&(a.usageStats.chats={}),typeof a.usageStats.extraLiveMs!="number"&&(a.usageStats.extraLiveMs=0),a}function Me(t){const e=Math.max(0,Number(t)||0);return e<=0?"0分":e<6e4?"<1分":e<36e5?`${Math.round(e/6e4)}分`:`${(e/36e5).toFixed(1).replace(/\.0$/,"")}h`}function Ne(t){const e=Math.max(0,Number(t)||0);if(e<=0)return"0 分";if(e<6e4)return`${Math.max(1,Math.round(e/1e3))} 秒`;const a=Math.floor(e/6e4);if(a<60){const i=Math.round(e%6e4/1e3);return i>0?`${a} 分 ${i} 秒`:`${a} 分钟`}const n=Math.floor(a/60),s=a%60;return s>0?`${n} 小时 ${s} 分`:`${n} 小时`}function Ut(t){const e=ot(t),a=Object.values(e.usageStats?.chats||{}).filter(b=>b&&typeof b=="object"&&b.charName),n=new Map;let s=0,i=0,c=0,p=Math.max(0,Number(e.usageStats?.extraLiveMs)||0),u=0;for(const b of a){s++;const f=Math.max(0,Number(b.userMsgs)||0),w=Math.max(0,Number(b.aiMsgs)||0),$=Math.max(0,Number(b.durationMs)||0),g=Math.max(0,Number(b.lastChatAt)||0);i+=f,c+=w,p+=$,g>u&&(u=g);const _=String(b.charName).trim().toLowerCase();n.has(_)||n.set(_,{charName:b.charName,charAvatar:b.charAvatar||"",chatCount:0,userMsgs:0,aiMsgs:0,durationMs:0,lastChatAt:0});const o=n.get(_);o.chatCount++,o.userMsgs+=f,o.aiMsgs+=w,o.durationMs+=$,g>o.lastChatAt&&(o.lastChatAt=g)}const m=[...n.values()].sort((b,f)=>f.durationMs-b.durationMs||f.chatCount-b.chatCount);return{charCount:m.length,chatCount:s,userMsgs:i,aiMsgs:c,totalMsgs:i+c,durationMs:p,lastChatAt:u,byCharacter:m}}function yt(){try{const t=Y();t.collapsedSections=[...r.collapsedSections],M()}catch{}}function jt(t){try{const e=Y();return Array.isArray(e.collapsedRightBlocks)&&e.collapsedRightBlocks.includes(t)}catch{return!1}}function os(t){if(!t)return;const e=Y();Array.isArray(e.collapsedRightBlocks)||(e.collapsedRightBlocks=[]);const a=e.collapsedRightBlocks.indexOf(t);a!==-1?e.collapsedRightBlocks.splice(a,1):e.collapsedRightBlocks.push(t),M(),U()}function lt(t,e="default"){if(!Array.isArray(t)||t.length<=1||!e||e==="default")return t;const a=new Map,n=s=>(a.has(s.avatarId)||a.set(s.avatarId,Ut(s.avatarId)),a.get(s.avatarId));return[...t].sort((s,i)=>{if(e==="fav"){const c=!!s.meta?.favorite,p=!!i.meta?.favorite;if(c!==p)return c?-1:1}else if(e==="recent"){const c=n(s),p=n(i),u=Math.max(Number(s.meta?.lastUsedAt)||0,c.lastChatAt||0,s.isActive?1:0),m=Math.max(Number(i.meta?.lastUsedAt)||0,p.lastChatAt||0,i.isActive?1:0);if(m!==u)return m-u}else if(e==="duration"){const c=n(s),p=n(i);if(p.durationMs!==c.durationMs)return p.durationMs-c.durationMs;if(p.chatCount!==c.chatCount)return p.chatCount-c.chatCount}else if(e==="chats"){const c=n(s),p=n(i);if(p.chatCount!==c.chatCount)return p.chatCount-c.chatCount;if(p.charCount!==c.charCount)return p.charCount-c.charCount;if(p.durationMs!==c.durationMs)return p.durationMs-c.durationMs}else if(e==="name")return String(s.name||"").localeCompare(String(i.name||""),"zh-CN",{numeric:!0,sensitivity:"base"});return 0})}function ve(t,e=!1){const a=[...new Set((t.groups||[]).map(s=>Lt(s)).filter(Boolean))];for(const s of Object.values(t.profiles||{}))for(const i of nt(s))i&&!a.includes(i)&&a.push(i);if(!e)return a;const{customGroups:n}=Vt(et());return ea([...new Set([...a,...n.map(s=>s.name)])],Array.isArray(t.wardrobeGroupOrder)?t.wardrobeGroupOrder:[])}function Ue(t,e){const a=new Set(ve(t));t.groups=e.filter(n=>a.has(n)),t.wardrobeGroupOrder=e,U(),M(),R()}function is(t,e){const a=Lt(t);if(!a)return;const n=Y(),s=ve(n,!0),i=rt(a);if(i.isSubgroup){const c=[];for(let m=0;m<s.length;m++){const b=rt(s[m]);b.isSubgroup&&b.parent===i.parent&&c.push(m)}const p=c.findIndex(m=>s[m]===a);if(p===-1)return;const u=c.map(m=>s[m]);if(e==="top"&&p>0)u.splice(p,1),u.unshift(a);else if(e==="up"&&p>0)[u[p-1],u[p]]=[u[p],u[p-1]];else if(e==="down"&&p<u.length-1)[u[p+1],u[p]]=[u[p],u[p+1]];else return;c.forEach((m,b)=>{s[m]=u[b]}),Ue(n,s);return}ba(a,e)}function ba(t,e){const a=String(t||"").trim();if(!a)return;const n=Y(),s=ve(n,!0),i=[],c=new Map;for(const u of s){const m=rt(u).parent;let b=c.get(m);b||(b={key:m,items:[]},c.set(m,b),i.push(b)),b.items.push(u)}const p=i.findIndex(u=>u.key===a);if(p!==-1){if(e==="top"&&p>0){const[u]=i.splice(p,1);i.unshift(u)}else if(e==="up"&&p>0)[i[p-1],i[p]]=[i[p],i[p-1]];else if(e==="down"&&p<i.length-1)[i[p+1],i[p]]=[i[p],i[p+1]];else return;Ue(n,i.flatMap(u=>u.items))}}const ha=new Set(["","unused","system","assistant","{{user}}","<user>"]);function je(t){if(t==null||t==="")return 0;if(typeof t=="number"&&Number.isFinite(t)&&t>0)return t<1e11?Math.round(t*1e3):t;const e=String(t).trim();if(!e)return 0;if(/^\d{10,13}$/.test(e)){const c=Number(e);if(Number.isFinite(c)&&c>0)return c<1e11?c*1e3:c}const a=Date.parse(e);if(Number.isFinite(a)&&a>0)return a;const n=e.replace(/(\d)(am|pm)\b/i,"$1 $2");if(n!==e){const c=Date.parse(n);if(Number.isFinite(c)&&c>0)return c}const s=e.match(/(\d{4})[-/](\d{1,2})[-/](\d{1,2})\s*@?\s*(\d{1,2})h\s*(\d{1,2})m(?:\s*(\d{1,2})s)?/i);if(s)return new Date(Number(s[1]),Number(s[2])-1,Number(s[3]),Number(s[4]),Number(s[5]),Number(s[6]||0)).getTime();const i=e.match(/(\d{4})年(\d{1,2})月(\d{1,2})日\s*(\d{1,2}):(\d{1,2})(?::(\d{1,2}))?/);return i?new Date(Number(i[1]),Number(i[2])-1,Number(i[3]),Number(i[4]),Number(i[5]),Number(i[6]||0)).getTime():0}function Re(t){let e=String(t||"").trim();if(!e)return"";e=e.replace(/\\/g,"/");const a=e.lastIndexOf("/");a!==-1&&(e=e.slice(a+1));const n=e.indexOf("?");n!==-1&&(e=e.slice(0,n));const s=e.indexOf("#");return s!==-1&&(e=e.slice(0,s)),e.trim()}function ls(t){if(!t||typeof t=="boolean")return"";const e=String(t).trim();if(!e)return"";const a=e.toLowerCase();if(a==="false"||a==="true"||a==="null"||a==="undefined"||a==="unused")return"";if(e.includes("?"))try{const i=new URL(e,globalThis.location?.origin&&globalThis.location.origin!=="null"?globalThis.location.origin:"http://127.0.0.1/"),c=i.searchParams.get("file")||i.searchParams.get("avatar")||"";if(c.trim())return Re(c)}catch{}let n=e;try{n=decodeURIComponent(e)}catch{}const s=Re(n);return!s||s.toLowerCase()==="thumbnail"?"":s}function cs(t,e,a,n){const s=ls(t)||Re(t);if(!s)return"";if(e.has(s))return s;const i=s.toLowerCase();if(a.has(i))return a.get(i);const c=i.replace(/\.(png|webp|jpg|jpeg|gif|avif)$/i,"");return c&&n.has(c)?n.get(c):""}function Oe({charName:t,charAvatar:e,chatId:a,headerObj:n,messages:s,allPersonas:i,fallbackAvatarId:c="",unattributedUserFallbackId:p=""}){if(!t||!a||!Array.isArray(s)||s.length===0)return!1;const u=new Map(i.map(N=>[N.avatarId,N])),m=new Map(i.map(N=>[N.avatarId.toLowerCase(),N.avatarId])),b=new Map;for(const N of i){const J=N.avatarId.toLowerCase().replace(/\.(png|webp|jpg|jpeg|gif|avif)$/i,"");J&&!b.has(J)&&b.set(J,N.avatarId)}const f=N=>cs(N,u,m,b),w=N=>{const J=String(N||"").trim().toLowerCase();if(!J||ha.has(J))return null;let B=i.filter(tt=>tt.name.trim().toLowerCase()===J);return B.length===0&&(B=i.filter(tt=>tt.title&&tt.title.trim().toLowerCase()===J)),B.length===0?null:B.length===1?B[0].avatarId:(B.find(tt=>tt.meta.boundCharacters.some(T=>T.toLowerCase()===t.toLowerCase()))||B[0]).avatarId},$=f(c),g=f(p),_=n?.chat_metadata||{};let o="";const l=f(_?.luker_last_user_persona?.avatar),d=f(_?.persona||_?.user_avatar||_?.tainted_persona);l?o=l:d?o=d:_?.luker_last_user_persona?.name?o=w(_.luker_last_user_persona.name)||"":n?.user_name&&!ha.has(String(n.user_name).trim().toLowerCase())&&(o=w(n.user_name)||"");const h=[];let v=0,S=0,E=0,x=0;const L=new Map;for(const N of s){if(!N||typeof N!="object"||N.is_system)continue;const J=je(N.send_date??N.timestamp??N.date);J>0&&(h.push(J),J>x&&(x=J));const B=je(N.gen_started??N.extra?.gen_started),tt=je(N.gen_finished??N.extra?.gen_finished);if(B>0&&tt>B&&tt-B<6e5&&(v+=tt-B),N.is_user){S++;let T=f(N.force_avatar)||f(N.extra?.persona||N.persona);!T&&N.name&&(T=w(N.name)||""),T||(T=o||$),T||(String(N.name||"").trim().toLowerCase()==="user"&&u.has("user-default.png")?T="user-default.png":g&&(T=g)),T&&u.has(T)&&L.set(T,(L.get(T)||0)+1)}else E++}if(L.size===0){const N=o||$;N&&u.has(N)&&(S>0||E>0)&&L.set(N,S)}if(L.size===0)return!1;h.sort((N,J)=>N-J);let C=0;if(h.length>=2){for(let N=1;N<h.length;N++){const J=h[N]-h[N-1];J>0&&(C+=J<=10*6e4?J:9e4)}C+=45e3}else(S>0||E>0)&&(C=S*6e4+E*2e4);const P=Math.max(C,v),F=Math.max(1,[...L.values()].reduce((N,J)=>N+J,0)),Q=`${e||t}::${a}`;let D=!1;for(const[N,J]of L.entries()){const B=L.size===1?1:Math.max(.1,J/F),tt=ot(N),T=tt.usageStats.chats[Q],j=Math.round(P*B),K=Math.round(E*B),z=Math.max(T?.durationMs||0,j),$t=x||T?.lastChatAt||Date.now();(!T||T.userMsgs!==J||T.aiMsgs!==K||z-(T.durationMs||0)>=3e4||T.charName!==t)&&(D=!0),tt.usageStats.chats[Q]={charName:t,charAvatar:e||"",chatId:a,userMsgs:J,aiMsgs:K,durationMs:z,lastChatAt:$t}}return D}function fa(t){if(Array.isArray(t))return t;if(t&&typeof t=="object"){if(Array.isArray(t.messages))return t.messages;if(Array.isArray(t.chat))return t.chat}return[]}function Ft(){try{const t=V(),e=Array.isArray(t.chat)?t.chat:[];if(e.length===0)return;let a="",n="",s="";if(t.groupId){const m=(Array.isArray(t.groups)?t.groups:[]).find(f=>String(f?.id)===String(t.groupId));if(!m)return;const b=String(m.name||m.id||"").trim();if(!b)return;a=`${b} (群聊)`,n=String(m.avatar_url||`group:${m.id}`).trim(),s=String(m.chat_id||t.chatId||(typeof t.getCurrentChatId=="function"?t.getCurrentChatId():"")||"").replace(/\.jsonl$/i,"").trim()}else{const m=It();if(!m?.name)return;const b=(Array.isArray(t.characters)?t.characters:[])[m.index];a=m.name,n=m.avatar,s=String(t.chatId||b?.chat||(typeof t.getCurrentChatId=="function"?t.getCurrentChatId():"")||"").replace(/\.jsonl$/i,"").trim()}if(!s)return;const i=et();if(i.length===0)return;const c=dt(),p=t.powerUserSettings||globalThis.power_user||{},u=c||p.default_persona||i[0]?.avatarId||"";Oe({charName:a,charAvatar:n,chatId:s,headerObj:{user_name:t.name1,chat_metadata:t.chatMetadata||globalThis.chat_metadata||{}},messages:e,allPersonas:i,fallbackAvatarId:c,unattributedUserFallbackId:u})&&(U(),M())}catch(t){console.warn(`[${Z}] 记录当前聊天统计跳过:`,t)}}async function wa({silent:t=!1}={}){if(!r.isScanningHistory){r.isScanningHistory=!0,t||(r.scanProgressText="准备扫描…",U(),R());try{await ft();const e=V(),a=typeof e.getRequestHeaders=="function"?e.getRequestHeaders():{"Content-Type":"application/json"};let n=Array.isArray(e.characters)?e.characters:[];if(n.length>0)r.cachedHostCharacters=n;else try{const f=await fetch("/api/characters/all",{method:"POST",headers:a,body:JSON.stringify({})});if(f.ok){const w=await f.json();Array.isArray(w)&&w.length>0&&(n=w,r.cachedHostCharacters=w)}}catch{}const s=Array.isArray(e.groups)?e.groups:[],i=et(),c=e.powerUserSettings||globalThis.power_user||{},p=dt(),u=c.default_persona||p||(i.length===1?i[0].avatarId:"");let m=0,b=0;for(let f=0;f<n.length;f++){const w=n[f],$=String(w?.name||"").trim(),g=String(w?.avatar||"").trim();if(!$||!g)continue;t||(r.scanProgressText=`扫描中 (${f+1}/${n.length})：${$}`,Ct({forceRight:!0}));let _=[];try{const h=await fetch("/api/characters/chats",{method:"POST",headers:a,body:JSON.stringify({avatar_url:g,ch_name:$,metadata:!0})});if(h.ok){const v=await h.json();_=Array.isArray(v)?v:Object.values(v||{})}}catch{}if(!Array.isArray(_)||_.length===0)continue;let o=!1;const l=i.filter(h=>h.meta.boundCharacters.some(v=>v.toLowerCase()===$.toLowerCase())),d=l.length===1?l[0].avatarId:"";for(const h of _){const v=String(h?.file_name||h?.file_id||"").trim();if(!v)continue;const S=v.replace(/\.jsonl$/i,"");try{const E=await fetch("/api/chats/get",{method:"POST",headers:a,body:JSON.stringify({ch_name:$,file_name:S,avatar_url:g,allow_not_found:!0})});if(!E.ok)continue;const x=fa(await E.json());if(!Array.isArray(x)||x.length===0)continue;const L=x[0],C=L&&typeof L=="object"&&!Object.hasOwn(L,"mes")&&(Object.hasOwn(L,"user_name")||Object.hasOwn(L,"chat_metadata")),P=C?{...L,chat_metadata:{...h?.chat_metadata||{},...L.chat_metadata||{}}}:{chat_metadata:h?.chat_metadata||{}},F=C?x.slice(1):x;if(F.length===0)continue;Oe({charName:$,charAvatar:g,chatId:S,headerObj:P,messages:F,allPersonas:i,fallbackAvatarId:d,unattributedUserFallbackId:d||u})&&(b++,o=!0)}catch{}}o&&m++}for(let f=0;f<s.length;f++){const w=s[f],$=String(w?.name||w?.id||"").trim();if(!$)continue;const g=`${$} (群聊)`,_=String(w?.avatar_url||`group:${w.id}`).trim(),o=new Set;if(w?.chat_id&&o.add(String(w.chat_id).replace(/\.jsonl$/i,"").trim()),Array.isArray(w?.chats))for(const v of w.chats){const S=String(v||"").replace(/\.jsonl$/i,"").trim();S&&o.add(S)}if(o.size===0)continue;const l=i.filter(v=>v.meta.boundCharacters.some(S=>S.toLowerCase()===$.toLowerCase())),d=l.length===1?l[0].avatarId:"";let h=!1;for(const v of o)try{const S=await fetch("/api/chats/group/get",{method:"POST",headers:a,body:JSON.stringify({id:v,allow_not_found:!0})});if(!S.ok)continue;const E=fa(await S.json());if(!Array.isArray(E)||E.length===0)continue;const x=E[0],L=x&&typeof x=="object"&&!Object.hasOwn(x,"mes")&&(Object.hasOwn(x,"user_name")||Object.hasOwn(x,"chat_metadata")),C=L?x:{chat_metadata:{}},P=L?E.slice(1):E;if(P.length===0)continue;Oe({charName:g,charAvatar:_,chatId:v,headerObj:C,messages:P,allPersonas:i,fallbackAvatarId:d,unattributedUserFallbackId:d||u})&&(b++,h=!0)}catch{}h&&m++}if(Ft(),n.length>0||s.length>0){const f=Y();f._autoScannedStatsVersion=2}M(),t||globalThis.toastr?.success?.(`历史统计回溯完成：共扫描识别 ${m} 个角色/群聊、${b} 个聊天档`)}catch(e){console.error(`[${Z}] 历史聊天扫描异常:`,e),t||globalThis.toastr?.error?.(`扫描出错：${e.message}`)}finally{r.isScanningHistory=!1,r.scanProgressText="",U(),R()}}}function oe(t=500){if(!(r.isScanningHistory||r.hasCompletedAutoStatsScan)){if(Y()._autoScannedStatsVersion===2){r.hasCompletedAutoStatsScan=!0;return}r.autoStatsScanTimerId||(r.autoStatsScanTimerId=setTimeout(async()=>{if(r.autoStatsScanTimerId=null,!(r.isScanningHistory||r.hasCompletedAutoStatsScan))try{r.hasCompletedAutoStatsScan=!0,await wa({silent:!0})}catch{}},t))}}function ie(){try{const t=V(),e=Array.isArray(t.characters)&&t.characters.length>0?t.characters:r.cachedHostCharacters,a=t.characterId!==void 0&&t.characterId!==null?Number(t.characterId):-1,n=s=>s?typeof t.getThumbnailUrl=="function"?t.getThumbnailUrl("avatar",s):`/characters/${encodeURIComponent(s)}`:"";return e.map((s,i)=>({index:i,name:String(s?.name||"").trim(),avatar:String(s?.avatar||"").trim(),avatarUrl:n(s?.avatar),isCurrent:i===a&&Array.isArray(t.characters)&&t.characters.length>0})).filter(s=>s.name)}catch{return[]}}function It(){return ie().find(t=>t.isCurrent)||null}function De(){const t=new Set;try{const a=V();if(typeof a.getWorldInfoNames=="function")for(const n of a.getWorldInfoNames())typeof n=="string"&&n.trim()&&t.add(n.trim())}catch{}if(Array.isArray(r.hostWorldInfoModule?.world_names))for(const a of r.hostWorldInfoModule.world_names)typeof a=="string"&&a.trim()&&t.add(a.trim());if(Array.isArray(globalThis.world_names))for(const a of globalThis.world_names)typeof a=="string"&&a.trim()&&t.add(a.trim());const e=["#world_editor_select option","#persona_description_lorebook option","#character_world option"];for(const a of e)document.querySelectorAll(a).forEach(n=>{const s=(n.textContent||"").trim(),i=(n.value||"").trim();s&&!s.startsWith("---")&&!s.startsWith("Select")&&!s.includes("None")&&!s.includes("无")&&i!==""&&t.add(s)});return[...t].sort((a,n)=>a.localeCompare(n,"zh-CN"))}function dt(){if(typeof r.hostPersonasModule?.user_avatar=="string"&&r.hostPersonasModule.user_avatar.trim())return r.hostPersonasModule.user_avatar.trim();if(typeof globalThis.user_avatar=="string"&&globalThis.user_avatar.trim())return globalThis.user_avatar.trim();const t=document.querySelector("#user_avatar_block .avatar-container.selected[data-avatar-id]");if(t)return t.getAttribute("data-avatar-id")||"";try{const e=V(),a=e.powerUserSettings||globalThis.power_user;if(a?.chat_metadata?.persona)return a.chat_metadata.persona;if(e.chatMetadata?.persona)return e.chatMetadata.persona;if(a?.personas&&typeof a.personas=="object"){const n=Object.entries(a.personas),s=n.find(([c,p])=>{const u=a.persona_descriptions?.[c]?.description??"";return p===e.name1&&u===(a.persona_description??"")});if(s)return s[0];const i=n.find(([c,p])=>p===e.name1);if(i)return i[0]}if(a?.default_persona)return a.default_persona}catch{}return""}function ds(){if(!r.personaThumbnailUnsupported)try{const t=document.querySelector("#user_avatar_block .avatar-container[data-avatar-id] img[src]")?.getAttribute("src")||"";t&&t.includes("User Avatars/")&&!t.includes("thumbnail")&&(r.personaThumbnailUnsupported=!0)}catch{}}function Rt(t){const e=String(t||"").trim();if(!e)return"img/ai4.png";const a=r.avatarCacheBust.get(e);return`User Avatars/${encodeURIComponent(e)}${a?`?t=${a}`:""}`}function ga(t){const e=String(t||"").trim();if(!e||e==="none")return"";const a=e.match(/url\((['"]?)(.*?)\1\)/i)?.[2]?.trim()||"";return ut(a)?"":a}function ut(t){const e=String(t||"").trim();return!!(!e||e.includes("R0lGODlhAQAB")||e.includes("R0lGODdhAQAB")||e.includes("iVBORw0KGgoAAAANSUhEUgAAAAEAAAAB")||e.startsWith("data:image/")&&e.length<240||e==="about:blank")}function We(t){if(!t||typeof t.getAttribute!="function")return"";for(const e of["data-src","data-lazy-src","data-original","data-url","data-echo","data- lazy"]){const a=String(t.getAttribute(e)||"").trim();if(a&&!ut(a))return a}return""}function va(t){if(typeof t!="string")return!1;const e=t.trim();return!e||e.length>2e6||ut(e)?!1:e.startsWith("https://")||e.startsWith("http://")||e.startsWith("data:image/")||e.startsWith("blob:")||e.startsWith("/user/images/")||e.startsWith("user/images/")||e.startsWith("/assets/")||e.startsWith("assets/")?!0:/\.(png|webp|jpg|jpeg|gif|avif|svg)(\?.*)?$/i.test(e)}function Ot(t,e){const a=String(t||"").trim();if(!a||ut(a)||a.endsWith("img/ai4.png")||a==="img/ai4.png")return!1;if(a.startsWith("blob:")||a.startsWith("data:image/"))return!0;const n=String(e||"").trim(),s=encodeURIComponent(n);try{const i=new URL(a,globalThis.location?.href||"http://127.0.0.1/");if(!(!globalThis.location?.origin||globalThis.location.origin==="null"||i.origin===globalThis.location.origin))return!0;const c=i.pathname||"";if(c.endsWith("/thumbnail")&&i.searchParams.get("type")==="persona"){const p=i.searchParams.get("file")||"";return!!(n&&p&&p!==n)}return c.includes("/User%20Avatars/")||c.includes("/User Avatars/")?!!(n&&!c.endsWith(`/${s}`)&&!c.endsWith(`/${n}`)):!0}catch{return!a.includes("thumbnail?type=persona")&&!a.includes(`User Avatars/${s}`)&&!a.includes(`User Avatars/${n}`)}}function ps(t){const e=String(t||"").trim();return!e||e.startsWith("blob:")||ut(e)?!1:e.startsWith("data:image/")?e.length<=48e3:!0}function us(){r.avatarCacheSaveTimer&&clearTimeout(r.avatarCacheSaveTimer),r.avatarCacheSaveTimer=setTimeout(()=>{r.avatarCacheSaveTimer=null,M()},1500)}function Gt(t,e){const a=String(t||"").trim(),n=String(e||"").trim();if(!a||!n||ut(n))return!1;const s=r.resolvedExternalAvatars.get(a);r.resolvedExternalAvatars.set(a,n),r.whitePlaceholderIds.delete(a);try{const i=Y();ps(n)&&i.avatarUrlCache[a]!==n&&(i.avatarUrlCache[a]=n,us())}catch{}if(s!==n){try{const i=globalThis.CSS?.escape?globalThis.CSS.escape(a):a.replaceAll('"','\\"');document.querySelectorAll(`#st_pw_inline_left_panel img[data-avatar-id="${i}"], #stm_pw_wardrobe_modal img[data-avatar-id="${i}"], #st_pw_native_persona_helper img[data-avatar-id="${i}"]`).forEach(c=>{c.getAttribute("src")!==n&&(c.dataset.triedExt="1",c.classList.remove("st-pw-placeholder-pending"),c.setAttribute("src",n))})}catch{}return!0}return!1}function le(){let t=0;try{const e=V(),a=e.powerUserSettings||globalThis.power_user||{},n=a.personas&&typeof a.personas=="object"?a.personas:{},s=a.persona_descriptions&&typeof a.persona_descriptions=="object"?a.persona_descriptions:{},i=new Set([...Object.keys(n),...Object.keys(s),...r.diskAvatarSet instanceof Set?[...r.diskAvatarSet]:[]]);if(i.size===0)return 0;const c=m=>{if(va(m))return m.trim();if(m&&typeof m=="object"&&!Array.isArray(m)){for(const b of["avatarUrl","avatar_url","cloudAvatar","cloud_avatar","customAvatar","custom_avatar","url","src","image","img","icon"])if(va(m[b]))return m[b].trim()}return""};for(const m of i){const b=s[m];if(!b||typeof b!="object")continue;const f=c(b);f&&Ot(f,m)&&Gt(m,f)&&t++}const p=(m,b=0)=>{if(!m||typeof m!="object"||b>3)return;if(Array.isArray(m)){if(m.length>2e3)return;for(const w of m){if(!w||typeof w!="object")continue;const $=String(w.avatarId||w.avatar||w.id||w.key||w.file||"").trim();if($&&i.has($)){const g=c(w);g&&Ot(g,$)&&Gt($,g)&&t++}}return}const f=Object.entries(m);if(!(f.length>3e3))for(const[w,$]of f){if(i.has(w)){const g=c($);if(g&&Ot(g,w)){Gt(w,g)&&t++;continue}}$&&typeof $=="object"&&p($,b+1)}},u=e.extensionSettings||{};for(const[m,b]of Object.entries(u))m===Z||!b||typeof b!="object"||p(b,0);if(typeof globalThis.localStorage<"u")for(let m=0;m<globalThis.localStorage.length;m++){const b=globalThis.localStorage.key(m)||"";if(!/avatar|persona|tuchuang|cloud|img|pic|图床|头像|人设/i.test(b)||b.includes(Z))continue;const f=globalThis.localStorage.getItem(b)||"";if(!(!f||f.length>2e6||f[0]!=="{"&&f[0]!=="["))try{p(JSON.parse(f),0)}catch{}}}catch{}return t}function ya(t){try{if(!(t instanceof HTMLImageElement)||!t.complete)return!1;const e=t.naturalWidth||0,a=t.naturalHeight||0;if(e===0||a===0)return!1;if(e<=4&&a<=4)return!0;if(!r._probeCanvas&&typeof document.createElement=="function"){const w=document.createElement("canvas");typeof w.getContext=="function"&&(w.width=6,w.height=6,r._probeCanvas=w)}const n=r._probeCanvas?.getContext?.("2d",{willReadFrequently:!0});if(!n)return!1;n.clearRect(0,0,6,6),n.drawImage(t,0,0,6,6);const s=n.getImageData(0,0,6,6).data;let i=255,c=0,p=255,u=0,m=255,b=0,f=255;for(let w=0;w<s.length;w+=4){const $=s[w],g=s[w+1],_=s[w+2],o=s[w+3];$<i&&(i=$),$>c&&(c=$),g<p&&(p=g),g>u&&(u=g),_<m&&(m=_),_>b&&(b=_),o<f&&(f=o)}return f===0&&c===0&&u===0&&b===0||f>=240&&i>=235&&p>=235&&m>=235&&c-i<=6&&u-p<=6&&b-m<=6}catch{return!1}}function ce(){let t=0;try{const e=document.querySelector("#user_avatar_block");if(!e)return 0;e.querySelectorAll(".avatar-container[data-avatar-id]").forEach(a=>{const n=a.getAttribute("data-avatar-id")?.trim();if(!n)return;const s=a.querySelector(".avatar"),i=a.querySelectorAll("img");for(const c of i){const p=We(c),u=[p,c.getAttribute("src"),c.currentSrc];for(const b of u){const f=String(b||"").trim();if(!(!f||ut(f))&&Ot(f,n)){Gt(n,f)&&t++;return}}const m=String(p||c.currentSrc||c.getAttribute("src")||"").trim();if(m&&!ut(m)&&r.whitePlaceholderIds.has(n)&&(p||c.complete&&c.naturalWidth>4&&!ya(c))){r.whitePlaceholderIds.delete(n),r.avatarCacheBust.set(n,Date.now()),Gt(n,`${m}${m.includes("?")?"&":"?"}t=${Date.now()}`),t++;return}}for(const c of[s,a]){if(!c)continue;const p=ga(c.style?.backgroundImage);if(p&&Ot(p,n)){Gt(n,p)&&t++;return}}})}catch{}return t}function ye(t){t&&(t.classList?.remove?.("st-pw-left-taken","st-pw-harvesting-col"),Array.from(t.children||[]).forEach(e=>{!e||!e.style||e.dataset?.stPwHiddenNative==="1"&&(delete e.dataset.stPwHiddenNative,e.style.removeProperty?.("display"),e.style.removeProperty?.("position"),e.style.removeProperty?.("left"),e.style.removeProperty?.("top"),e.style.removeProperty?.("width"),e.style.removeProperty?.("height"),e.style.removeProperty?.("overflow"),e.style.removeProperty?.("opacity"),e.style.removeProperty?.("pointer-events"),e.style.removeProperty?.("clip-path"),e.style.removeProperty?.("z-index"))}))}function Fe(t){if(t){if(!Y().enhanceNativePersonaPanel||r.useRawNativeLeftList){ye(t);return}t.classList?.add?.("st-pw-left-taken"),r.isHarvestingAvatars?t.classList?.add?.("st-pw-harvesting-col"):t.classList?.remove?.("st-pw-harvesting-col"),Array.from(t.children||[]).forEach(e=>{!e||!e.style||e.id==="st_pw_inline_left_panel"||e.id==="form_upload_avatar"||(e.dataset&&(e.dataset.stPwHiddenNative="1"),r.isHarvestingAvatars&&e.id==="user_avatar_block"?(e.style.removeProperty?.("display"),e.style.setProperty?.("position","fixed","important"),e.style.setProperty?.("left","0","important"),e.style.setProperty?.("top","0","important"),e.style.setProperty?.("width","1px","important"),e.style.setProperty?.("height","1px","important"),e.style.setProperty?.("overflow","hidden","important"),e.style.setProperty?.("opacity","0.0001","important"),e.style.setProperty?.("pointer-events","none","important"),e.style.setProperty?.("clip-path","inset(50%)","important"),e.style.setProperty?.("z-index","-9999","important")):e.style.setProperty?.("display","none","important"))})}}async function He({manual:t=!1}={}){if(le(),ce(),r.isHarvestingAvatars||!t&&r.hasCompletedFullHarvestThisSession&&r.whitePlaceholderIds.size===0)return;r.isHarvestingAvatars=!0,r.hasCompletedFullHarvestThisSession=!0;const e=r.resolvedExternalAvatars.size,a=document.querySelector("#PersonaManagement"),n=document.querySelector("#PersonaManagement .persona_management_left_column"),s=!!(a&&a.classList.contains("closedDrawer"));s&&a.classList.add("st-pw-harvesting-drawer"),Fe(n);try{await vt();const i=V().accountStorage||globalThis.localStorage,c="Personas_PerPage",p=i?.getItem?.(c)??null;if(!r.useRawNativeLeftList&&typeof r.hostPersonasModule?.getUserAvatars=="function")try{i?.setItem?.(c,"1000"),await r.hostPersonasModule.getUserAvatars(!0,dt())}catch(u){console.warn(`[${Z}] 唤醒原生 getUserAvatars 采集跳过:`,u)}finally{p!=null?i?.setItem?.(c,String(p)):i?.removeItem?.(c)}for(const u of[120,450,1100,2400])await new Promise(m=>setTimeout(m,u)),le(),ce()}finally{s&&a&&a.classList.remove("st-pw-harvesting-drawer"),r.isHarvestingAvatars=!1,Fe(n)}if(t){const i=Math.max(0,r.resolvedExternalAvatars.size-e);U(),R(),globalThis.toastr?.success?.(i>0?`已同步捕获 ${i} 个云端/美化头像（共缓存 ${r.resolvedExternalAvatars.size} 个）`:"已同步刷新人设与头像列表")}}function Be(t=220){r.isHarvestingAvatars||r.hasCompletedFullHarvestThisSession||r.harvestTimerId||(r.harvestTimerId=setTimeout(()=>{r.harvestTimerId=null,He({manual:!1})},t))}function ms(){if(typeof MutationObserver>"u")return;const t=document.querySelector("#PersonaManagement");if(!t)return;let e=null;const a=()=>{e&&clearTimeout(e),e=setTimeout(()=>{e=null,ce()>0&&!r.hasCompletedFullHarvestThisSession&&Be(180)},80)},n=new MutationObserver(s=>{let i=!1,c=!1;const p=document.querySelector("#user_avatar_block");for(const u of s)u.target===t&&u.attributeName==="class"?t.classList.contains("openDrawer")&&(i=!0):p&&(u.target===p||p.contains(u.target))&&(c=!0);i?(Ct(),a()):c&&a()});n.observe(t,{attributes:!0,attributeFilter:["class","src","style","data-src","data-lazy-src"],childList:!0,subtree:!0}),r.disposers.push(()=>{e&&clearTimeout(e),n.disconnect()})}function $e(t){const e=String(t||"").trim();if(!e)return"img/ai4.png";ds();const a=r.avatarCacheBust.get(e);if(!a){const n=r.resolvedExternalAvatars.get(e);if(n&&!ut(n))return n;try{const s=globalThis.CSS?.escape?globalThis.CSS.escape(e):e.replaceAll('"','\\"'),i=document.querySelector(`#user_avatar_block .avatar-container[data-avatar-id="${s}"]`);if(i){const c=i.querySelector("img"),p=We(c);if(p)return Ot(p,e)&&r.resolvedExternalAvatars.set(e,p),p;const u=c?.getAttribute("src")?.trim()||"";if(u&&!ut(u))return Ot(u,e)&&r.resolvedExternalAvatars.set(e,u),u;const m=ga(i.querySelector(".avatar")?.style?.backgroundImage||i.style?.backgroundImage);if(m&&Ot(m,e))return r.resolvedExternalAvatars.set(e,m),m}}catch{}try{const s=Y().avatarUrlCache?.[e];if(s&&!ut(s))return s}catch{}}if(!r.personaThumbnailUnsupported)try{const n=V();if(typeof n.getThumbnailUrl=="function"){const s=n.getThumbnailUrl("persona",e);return a?`${s}${s.includes("?")?"&":"?"}t=${a}`:s}}catch{}return Rt(e)}function Dt(t){!t||t.dataset.avatarErrBound==="1"||(t.dataset.avatarErrBound="1",t.addEventListener("load",e=>{const a=e.target;if(!(a instanceof HTMLImageElement))return;const n=a.getAttribute("data-avatar-id");if(!n)return;const s=a.getAttribute("src")||"";if(s.endsWith("img/ai4.png")){a.classList.remove("st-pw-placeholder-pending");return}if(ut(s)){const i=We(a)||a.getAttribute("data-real-src")||"";if(i&&!ut(i)&&!a.dataset.restoredRealSrc){a.dataset.restoredRealSrc="1",a.classList.remove("b-lazy","lazyload"),a.classList.add("b-loaded","loaded"),a.setAttribute("data-loaded","true"),a.setAttribute("src",i);return}}if(ya(a)){const i=r.resolvedExternalAvatars.get(n)||Y().avatarUrlCache?.[n]||"";if(i&&i!==s&&!a.dataset.triedExt){a.dataset.triedExt="1",a.setAttribute("src",i);return}const c=a.getAttribute("data-fallback-src")||Rt(n);if(!a.dataset.triedDirect&&s!==c&&s.includes("thumbnail")){a.dataset.triedDirect="1",a.setAttribute("src",c);return}a.classList.add("st-pw-placeholder-pending"),r.whitePlaceholderIds.add(n),Be(150)}else a.classList.remove("st-pw-placeholder-pending"),r.whitePlaceholderIds.delete(n)},!0),t.addEventListener("error",e=>{const a=e.target;if(!(a instanceof HTMLImageElement))return;const n=a.getAttribute("data-avatar-id");if(!n)return;const s=a.getAttribute("src")||"",i=a.getAttribute("data-fallback-src")||Rt(n);try{const c=Y();c.avatarUrlCache?.[n]===s&&(delete c.avatarUrlCache[n],r.resolvedExternalAvatars.delete(n),r.hasCompletedFullHarvestThisSession=!1,Be(250))}catch{}if(!a.dataset.triedDirect&&s!==i){a.dataset.triedDirect="1",s.includes("thumbnail")&&s.includes("persona")&&(r.personaThumbnailUnsupported=!0,document.querySelectorAll("img[data-avatar-id][data-fallback-src]").forEach(c=>{const p=c.getAttribute("src")||"",u=c.getAttribute("data-fallback-src")||"";c!==a&&!c.dataset.triedDirect&&u&&p.includes("thumbnail")&&p.includes("persona")&&(c.dataset.triedDirect="1",c.setAttribute("src",u))})),a.setAttribute("src",i);return}a.dataset.triedDefault||(a.dataset.triedDefault="1",a.classList.remove("st-pw-placeholder-pending"),a.setAttribute("src","img/ai4.png"))},!0))}async function ze({targetAvatarId:t=""}={}){if(t){const a=document.querySelector("#avatar_upload_overwrite"),n=document.querySelector("#avatar_upload_file");if(a&&n){a.value=t,n.click();return}dt()!==t&&await ue(t,{allowChatAutoLock:!1});const s=document.querySelector("#persona_set_image_button");if(s){s.click();return}return}const e=document.querySelector("#user_avatar_block .avatar_upload");if(e)e.click();else{const a=document.querySelector("#avatar_upload_overwrite");a&&(a.value=""),document.querySelector("#avatar_upload_file")?.click()}}function de(t){if(!t||typeof t!="object")return[];if(typeof r.hostPersonasModule?.getDedicatedPersonaEntriesFromCharacter=="function")try{const a=r.hostPersonasModule.getDedicatedPersonaEntriesFromCharacter(t);if(Array.isArray(a))return a}catch{}const e=t?.data?.extensions?.luker?.dedicated_personas;if(Array.isArray(e))return e;if(typeof t?.json_data=="string"&&t.json_data.trim())try{const a=JSON.parse(t.json_data)?.data?.extensions?.luker?.dedicated_personas;if(Array.isArray(a))return a}catch{}return[]}function et(){let t=null;try{t=V()}catch{}const e=t?.powerUserSettings||globalThis.power_user||{},a=e.personas&&typeof e.personas=="object"?e.personas:{},n=e.persona_descriptions&&typeof e.persona_descriptions=="object"?e.persona_descriptions:{},s=Array.isArray(t?.characters)&&t.characters.length>0?t.characters:r.cachedHostCharacters,i=ie(),c=new Map(i.map(l=>[l.avatar,l])),p=new Map(i.map(l=>[l.name.toLowerCase(),l])),u=Array.isArray(t?.groups)?t.groups:[],m=new Map(u.map(l=>[String(l.id),String(l.name||l.id)])),b=dt(),f=new Map,w=r.diskAvatarFetched&&r.diskAvatarSet instanceof Set&&r.diskAvatarSet.size>0;let $=0,g=0;for(const[l,d]of Object.entries(a)){const h=String(l||"").trim();if(!h)continue;const v=h===b;if(w&&!r.diskAvatarSet.has(h)&&!v){$++;continue}const S=n[h]||{},E=String(S.lorebook||v&&e.persona_description_lorebook||""),x=Array.isArray(S.connections)?S.connections:[];f.set(h,{avatarId:h,name:String(d||h),description:String(S.description??(v?e.persona_description??"":"")),lorebook:E,position:S.position,depth:S.depth,role:S.role,title:String(S.title??""),connections:x,lukerDedicatedChars:[],isLukerCharacterOnly:!1,avatarUrl:$e(h),isActive:v})}const _=(l,d,h)=>{if(f.has(l))return f.get(l);const v=String(d||"").trim().toLowerCase(),S=String(h||"").trim();if(!v)return null;for(const E of f.values())if(E.name.trim().toLowerCase()===v&&E.description.trim()===S)return E;for(const E of f.values())if(E.name.trim().toLowerCase()===v&&(!S||!E.description.trim()))return E;return null};for(const l of s){const d=String(l?.name||"").trim(),h=String(l?.avatar||"").trim();if(!d)continue;const v=de(l);for(const S of v){const E=String(S?.avatar||"").trim(),x=String(S?.name||E).trim();if(!E&&!x)continue;const L=String(S?.description??""),C=!!(E&&E===b),P=_(E,x,L);if(P)P.avatarId!==E&&g++,P.lukerDedicatedChars.includes(d)||P.lukerDedicatedChars.push(d),!P.description&&L&&(P.description=L),!P.lorebook&&S.lorebook&&(P.lorebook=String(S.lorebook)),C&&(P.isActive=!0);else{const F=E||`luker_dedicated__${d}__${x}.png`;if(w&&E&&!r.diskAvatarSet.has(E)&&!L.trim()&&!C){$++;continue}f.set(F,{avatarId:F,name:x||F,description:String(L||(C?e.persona_description??"":"")),lorebook:String(S.lorebook||C&&e.persona_description_lorebook||""),position:S.position,depth:S.depth,role:S.role,title:String(S.title??""),connections:[],lukerDedicatedChars:[d],lukerCharacterAvatars:h?[h]:[],isLukerCharacterOnly:!0,avatarUrl:$e(F),isActive:C})}}}if(r.lastExcludedOrphanCount=$,r.lastMergedDuplicateCount=g,document.querySelectorAll("#user_avatar_block .avatar-container[data-avatar-id]").forEach(l=>{const d=l.getAttribute("data-avatar-id");if(!d)return;const h=l.querySelector(".ch_name")?.textContent?.trim()||l.getAttribute("title")||d,v=l.querySelector(".ch_description")?.textContent?.trim()||"",S=$e(d),E=l.classList.contains("selected")||d===b,x=n[d]||{};if(!f.has(d))f.set(d,{avatarId:d,name:h,description:String(x.description??v),lorebook:String(x.lorebook??""),title:String(x.title??""),connections:Array.isArray(x.connections)?x.connections:[],lukerDedicatedChars:[],isLukerCharacterOnly:!1,avatarUrl:S,isActive:E});else{const L=f.get(d);E&&(L.isActive=!0),S&&(L.avatarUrl=S)}}),!(typeof r.hostPersonasModule?.getDedicatedPersonaEntriesFromCharacter=="function"||typeof r.hostPersonasModule?.setCharacterDedicatedPersonaEntries=="function")&&w){for(const l of r.diskAvatarSet)if(!f.has(l)){const d=n[l]||{},h=l==="user-default.png"||l===b&&t?.name1?String(t?.name1||"User"):l.replace(/\.(png|webp|jpg|jpeg|gif)$/i,"");f.set(l,{avatarId:l,name:String(a[l]||h),description:String(d.description??(l===b?e.persona_description??"":"")),lorebook:String(d.lorebook??(l===b?e.persona_description_lorebook??"":"")),title:String(d.title??""),connections:Array.isArray(d.connections)?d.connections:[],lukerDedicatedChars:[],isLukerCharacterOnly:!1,avatarUrl:$e(l),isActive:l===b})}}const o=[...f.values()];for(const l of o){const d=ot(l.avatarId),h=new Set(d.boundCharacters.filter(Boolean));for(const v of l.lukerDedicatedChars||[])v&&h.add(v);for(const v of l.connections)if(v?.id){if(v.type==="character"){const S=c.get(v.id)?.name||String(v.id).replace(/\.(png|webp|jpg|jpeg)$/i,"");S&&h.add(S)}else if(v.type==="group"){const S=m.get(String(v.id));S&&h.add(S)}}d.boundCharacters=[...h],l.meta=d,l.resolvedChars=d.boundCharacters.map(v=>{const S=p.get(v.toLowerCase());return{name:v,avatar:S?.avatar||"",avatarUrl:S?.avatarUrl||"",isCurrent:!!S?.isCurrent}})}return o}function Ge(t){return Lt(String(t||"").replaceAll("/","·"))}function _e(t){const e=new Map;for(const a of t||[]){const n=Ge(a?.name);if(!n)continue;const s=n.toLowerCase();e.has(s)||e.set(s,{name:n,keyLower:s,members:[]}),e.get(s).members.push(a)}return[...e.values()].filter(a=>a.members.length>=2).sort((a,n)=>n.members.length!==a.members.length?n.members.length-a.members.length:a.name.localeCompare(n.name,"zh-CN"))}function bs(t){const e=Y(),a=Array.isArray(t)?t:et(),n=_e(a);if(n.length===0)return{groupCount:0,memberCount:0};const s=[...new Set(e.groups.filter(Boolean))];let i=0,c=0;for(const p of n){const u=s.find(b=>{const f=rt(b);return b.toLowerCase()===p.keyLower||f.isSubgroup&&f.child.toLowerCase()===p.keyLower})||p.name;e.groups.includes(u)||e.groups.push(u),Array.isArray(e.excludedAutoSameNames)&&(e.excludedAutoSameNames=e.excludedAutoSameNames.filter(b=>String(b||"").trim().toLowerCase()!==p.keyLower));for(const b of p.members)zt(ot(b.avatarId),u),c++;r.collapsedSections.delete(`group:${u}`);const m=rt(u);m.isSubgroup&&r.collapsedSections.delete(`gparent:${m.parent}`),i++}return yt(),U(),M(),{groupCount:i,memberCount:c}}function Vt(t){const e=Y(),a=ie(),n=new Map(a.map(g=>[g.name.toLowerCase(),g])),s=It(),i=new Map;for(const g of t)for(const _ of g.meta.boundCharacters){const o=String(_||"").trim();if(!o)continue;const l=o.toLowerCase();if(!i.has(l)){const d=n.get(l);i.set(l,{id:`char:${o}`,type:"character",name:d?.name||o,avatarUrl:d?.avatarUrl||"",isCurrentChar:!!(s&&s.name.toLowerCase()===l),members:[]})}i.get(l).members.push(g)}const c=[...i.values()].sort((g,_)=>g.isCurrentChar!==_.isCurrentChar?g.isCurrentChar?-1:1:_.members.length!==g.members.length?_.members.length-g.members.length:g.name.localeCompare(_.name,"zh-CN")),p=new Set(e.groups.filter(Boolean));for(const g of t)for(const _ of nt(g.meta))p.add(_);const u=_e(t),m=new Map,b=new Map;if(e.autoGroupSameName&&u.length>0){const g=new Set((e.excludedAutoSameNames||[]).map(o=>String(o||"").trim().toLowerCase())),_=[...p];for(const o of u){const l=_.find(d=>{const h=rt(d);return d.toLowerCase()===o.keyLower||h.isSubgroup&&h.child.toLowerCase()===o.keyLower});l?(m.set(o.keyLower,l),b.set(l,{bucket:o,isAutoOnly:!1})):g.has(o.keyLower)||(p.add(o.name),m.set(o.keyLower,o.name),b.set(o.name,{bucket:o,isAutoOnly:!0}))}}const f=new Set,w=ea([...p],Array.isArray(e.wardrobeGroupOrder)?e.wardrobeGroupOrder:[]).map(g=>{const _=b.get(g)||null,o=t.filter(d=>{if(qe(d.meta,g))return!0;if(e.autoGroupSameName){const h=Ge(d.name).toLowerCase();if(h&&m.get(h)===g)return!0}return!1});for(const d of o)f.add(d.avatarId);const l=o.find(d=>d.isActive)||o[0]||null;return{id:`group:${g}`,type:"group",name:g,isSameNameGroup:!!_,isAutoSameNameOnly:!!_?.isAutoOnly,repAvatarUrl:_&&l?l.avatarUrl:"",members:o}}),$=t.filter(g=>g.meta.boundCharacters.length===0&&!f.has(g.avatarId));return{characterGroups:c,customGroups:w,ungroupedMembers:$,sameNameBuckets:u}}async function Et(t,e,{skipRefresh:a=!1}={}){const n=String(e||"").trim();if(!t||!n)return;const s=ot(t);s.boundCharacters.some(i=>i.toLowerCase()===n.toLowerCase())||s.boundCharacters.push(n);try{const i=V(),c=Array.isArray(i.characters)&&i.characters.length>0?i.characters:r.cachedHostCharacters,p=It()?.avatar||"",u=c.filter(f=>String(f?.name||"").trim().toLowerCase()===n.toLowerCase()).sort((f,w)=>f?.avatar===p?-1:w?.avatar===p?1:0),m=i.powerUserSettings||globalThis.power_user;if(m){m.persona_allow_multi_connections=!0;const f=document.querySelector("#persona_allow_multi_connections");f&&(f.checked=!0)}const b=typeof r.hostPersonasModule?.setCharacterDedicatedPersonaEntries=="function";for(const f of u)if(b)de(f).length>0&&Object.values(Y().profiles||{}).filter(w=>Array.isArray(w?.boundCharacters)&&w.boundCharacters.some($=>String($||"").trim().toLowerCase()===n.toLowerCase())).length>=2&&await r.hostPersonasModule.setCharacterDedicatedPersonaEntries(f.avatar,[],{restoreRemovedToGlobal:!0});else if(f?.avatar&&m){m.persona_descriptions||(m.persona_descriptions={}),m.persona_descriptions[t]||(m.persona_descriptions[t]={description:"",position:0,depth:2,role:0,lorebook:"",title:"",connections:[]}),Array.isArray(m.persona_descriptions[t].connections)||(m.persona_descriptions[t].connections=[]);const w=m.persona_descriptions[t].connections;w.some($=>$.type==="character"&&$.id===f.avatar)||w.push({type:"character",id:f.avatar})}a||(r.hostPersonasModule?.updatePersonaConnectionsAvatarList?.(),r.hostPersonasModule?.updatePersonaUIStates?.())}catch{}a||(U(),M(),R())}async function Yt(t,e,{skipRefresh:a=!1}={}){const n=String(e||"").trim();if(!t||!n)return;const s=ot(t);s.boundCharacters=s.boundCharacters.filter(i=>i.toLowerCase()!==n.toLowerCase());try{const i=V(),c=Array.isArray(i.characters)&&i.characters.length>0?i.characters:r.cachedHostCharacters,p=It()?.avatar||"",u=c.filter(b=>String(b?.name||"").trim().toLowerCase()===n.toLowerCase()).sort((b,f)=>b?.avatar===p?-1:f?.avatar===p?1:0),m=i.powerUserSettings||globalThis.power_user;for(const b of u){if(b?.avatar&&typeof r.hostPersonasModule?.setCharacterDedicatedPersonaEntries=="function"){const f=de(b),w=f.filter($=>String($?.avatar||"").trim()!==t);w.length!==f.length&&await r.hostPersonasModule.setCharacterDedicatedPersonaEntries(b.avatar,w,{restoreRemovedToGlobal:!0})}b?.avatar&&Array.isArray(m?.persona_descriptions?.[t]?.connections)&&(m.persona_descriptions[t].connections=m.persona_descriptions[t].connections.filter(f=>!(f.type==="character"&&f.id===b.avatar)))}a||(r.hostPersonasModule?.updatePersonaConnectionsAvatarList?.(),r.hostPersonasModule?.updatePersonaUIStates?.())}catch{}a||(U(),M(),R())}function Jt(){const t=new Set(et().map(e=>e.avatarId));for(const e of[...r.multiSelectedIds])t.has(e)||r.multiSelectedIds.delete(e);return[...r.multiSelectedIds]}function pe(){const t=r.multiSelectedIds.size,e=t>0;document.querySelectorAll("#st_pw_inline_left_panel .st-pw-persona-item[data-avatar-id], #stm_pw_wardrobe_modal .st-pw-persona-item[data-avatar-id]").forEach(a=>{const n=a.getAttribute("data-avatar-id")||"",s=r.multiSelectedIds.has(n);a.classList.toggle("is-multi-checked",s);const i=a.querySelector(".st-pw-multi-check");i&&i.checked!==s&&(i.checked=s)}),document.querySelectorAll(".st-pw-multi-count-num").forEach(a=>{a.textContent=String(t)}),document.querySelectorAll(".st-pw-toggle-multi-btn").forEach(a=>{r.multiSelectMode?(a.classList.add("is-active-mode"),a.innerHTML=`<i class="fa-solid fa-check-double"></i> 完成${t>0?` (${t})`:""}`):(a.classList.remove("is-active-mode"),a.innerHTML='<i class="fa-solid fa-square-check"></i> 多选')}),document.querySelectorAll(".st-pw-multi-group-select, .st-pw-multi-char-select, .st-pw-multi-book-select, .st-pw-multi-fav-on, .st-pw-multi-fav-off, .st-pw-multi-export, .st-pw-multi-delete, .st-pw-multi-clear").forEach(a=>{a.disabled=!e})}async function hs(t){const e=Jt();if(e.length===0)return;const a=Y();if(t==="__new__"){Tt({mode:"create_group",preselectedIds:e,onSaved:()=>{r.multiSelectedIds.clear(),R()}});return}if(t==="__ungroup__"){for(const s of e)Wt(ot(s),[]);r.multiSelectedIds.clear(),U(),M(),R(),globalThis.toastr?.success?.(`已清空 ${e.length} 个 User 的全部自定义分组`);return}if(String(t||"").startsWith("remove:")){const s=String(t).slice(7).trim();if(!s)return;for(const i of e)ne(ot(i),s);r.multiSelectedIds.clear(),U(),M(),R(),globalThis.toastr?.success?.(`已将 ${e.length} 个 User 从分组「${s}」移出`);return}const n=String(t||"").replace(/^add:/,"").trim();if(n){a.groups.includes(n)||a.groups.push(n);for(const s of e)zt(ot(s),n);r.collapsedSections.delete(`group:${n}`),yt(),r.multiSelectedIds.clear(),U(),M(),R(),globalThis.toastr?.success?.(`已将 ${e.length} 个 User 加入分组「${n}」`)}}async function fs(t){const e=Jt();if(e.length===0||!t)return;if(t==="__clear_all_chars__"){if(!await St("批量解绑角色卡",`确定清空所选 ${e.length} 个 User 身上的全部角色连线/绑定吗？`))return;const n=et(),s=new Map(n.map(i=>[i.avatarId,i]));for(const i of e){const c=[...s.get(i)?.meta?.boundCharacters||[]];for(const u of c)await Yt(i,u,{skipRefresh:!0});const p=ot(i);p.boundCharacters=[];try{const u=V().powerUserSettings||globalThis.power_user;Array.isArray(u?.persona_descriptions?.[i]?.connections)&&(u.persona_descriptions[i].connections=[])}catch{}}r.hostPersonasModule?.updatePersonaConnectionsAvatarList?.(),r.hostPersonasModule?.updatePersonaUIStates?.(),r.multiSelectedIds.clear(),U(),M(),R(),globalThis.toastr?.success?.(`已清空 ${e.length} 个 User 的全部角色绑定`);return}let a=t;if(t==="__custom_char__"){const n=await ae("批量绑定到角色名","",{subtitle:`将选中的 ${e.length} 个 User 绑定到同一角色组`,placeholder:"输入角色名称…"});if(!n||!n.trim())return;a=n.trim()}await vt();for(const n of e)await Et(n,a,{skipRefresh:!0});r.hostPersonasModule?.updatePersonaConnectionsAvatarList?.(),r.hostPersonasModule?.updatePersonaUIStates?.(),r.collapsedSections.delete(`char:${a}`),yt(),r.multiSelectedIds.clear(),U(),M(),R(),globalThis.toastr?.success?.(`已将 ${e.length} 个 User 绑定到角色「${a}」`)}async function ws(t){if(!t)return!1;const e=et().find(s=>s.avatarId===t),a=[...e?.meta?.boundCharacters||[]];if(a.length===0||!await St("清空绑定角色卡",`确定清空「${e?.name||t}」绑定的全部 ${a.length} 张角色卡吗？`))return!1;await vt();for(const s of a)await Yt(t,s,{skipRefresh:!0});const n=ot(t);n.boundCharacters=[];try{const s=V().powerUserSettings||globalThis.power_user;Array.isArray(s?.persona_descriptions?.[t]?.connections)&&(s.persona_descriptions[t].connections=[])}catch{}return r.expandedBoundCharsForAvatar.delete(t),r.hostPersonasModule?.updatePersonaConnectionsAvatarList?.(),r.hostPersonasModule?.updatePersonaUIStates?.(),U(),M(),R(),globalThis.toastr?.success?.(`已清空「${e?.name||t}」的 ${a.length} 个角色绑定`),!0}async function gs(t){const e=Jt();if(e.length===0||!t)return;const a=t==="__clear_book__"?"":String(t).trim();await vt();for(const n of e)await Se(n,{lorebook:a});U(),M(),R(),globalThis.toastr?.success?.(a?`已为 ${e.length} 个 User 批量绑定主世界书「${a}」`:`已解绑 ${e.length} 个 User 的主世界书`)}function $a(t){const e=Jt();if(e.length!==0){for(const a of e){const n=ot(a);n.favorite=!!t}U(),M(),R(),globalThis.toastr?.success?.(t?`已批量收藏 ${e.length} 个 User`:`已取消 ${e.length} 个 User 的收藏`)}}async function _a(t=null){const e=t?[t]:Jt();if(e.length===0)return;const a=dt(),n=[],s=[];for(const g of e)g==="user-default.png"||g===a||g.startsWith("luker_dedicated__")?n.push(g):s.push(g);if(s.length===0){globalThis.toastr?.warning?.("当前正在使用的人设与系统默认人设受保护，不可在批量操作中直接删除");return}const i=et(),c=new Map(i.map(g=>[g.avatarId,g.name])),p=s.slice(0,6).map(g=>c.get(g)||g).join("、"),u=n.length>0?`
（已自动跳过 ${n.length} 个当前使用中/默认保护人设）`:"";if(!await St(t?"删除人设":`批量删除 ${s.length} 个人设`,`确定永久删除「${p}${s.length>6?"…":""}」共 ${s.length} 个人设及其头像吗？此操作不可撤销！${u}`))return;const m=V(),b=typeof m.getRequestHeaders=="function"?m.getRequestHeaders():{"Content-Type":"application/json"},f=m.powerUserSettings||globalThis.power_user||{},w=Y();let $=0;for(const g of s)if(g!==dt())try{(await fetch("/api/avatars/delete",{method:"POST",headers:b,body:JSON.stringify({avatar:g})})).ok&&($++,f.personas&&delete f.personas[g],f.persona_descriptions&&delete f.persona_descriptions[g],f.default_persona===g&&(f.default_persona=null),delete w.profiles[g],w.avatarUrlCache&&delete w.avatarUrlCache[g],r.multiSelectedIds.delete(g))}catch(_){console.warn(`[${Z}] 批量删除 ${g} 跳过:`,_)}await ft();try{await r.hostPersonasModule?.getUserAvatars?.(!0,dt())}catch{}if(U(),M(),R(),$===0){globalThis.toastr?.warning?.("未删除任何人设，请确认它没有在使用中。");return}globalThis.toastr?.success?.(`已删除 ${$} 个人设${n.length?`（保留 ${n.length} 个受保护项）`:""}`)}async function ue(t,{allowChatAutoLock:e=!1}={}){if(!t)return!1;await vt();const a=et().find(o=>o.avatarId===t),n=()=>{try{const o=ot(t);o.lastUsedAt=Date.now(),M()}catch{}},s=V(),i=s?.powerUserSettings||globalThis.power_user,c=s?.chatMetadata||globalThis.chat_metadata,p=!e&&!!(c&&typeof c=="object"),u=p?Object.hasOwn(c,"persona"):!1,m=p?c.persona:void 0,b=p?Object.hasOwn(c,"last_user_persona"):!1,f=p&&c.last_user_persona?structuredClone(c.last_user_persona):void 0,w=p?Object.hasOwn(c,"luker_last_user_persona"):!1,$=p&&c.luker_last_user_persona?structuredClone(c.luker_last_user_persona):void 0,g=i?.persona_auto_lock,_=()=>{p&&(i&&(i.persona_auto_lock=g),c&&(u?c.persona=m:delete c.persona,b?c.last_user_persona=f:delete c.last_user_persona,w?c.luker_last_user_persona=$:delete c.luker_last_user_persona))};p&&i&&(i.persona_auto_lock=!1);try{if(typeof r.hostPersonasModule?.setUserAvatar=="function")return await r.hostPersonasModule.setUserAvatar(t,p?{syncChatPersona:!1}:void 0),_(),n(),globalThis.toastr?.success?.(`已切换：${a?.name||t}`),R(),!0;const o=CSS.escape?CSS.escape(t):t.replaceAll('"','\\"'),l=document.querySelector(`#user_avatar_block .avatar-container[data-avatar-id="${o}"]`);if(l)return l.click(),_(),n(),globalThis.toastr?.success?.(`已切换：${a?.name||t}`),R(),!0;try{if(typeof s.executeSlashCommandsWithOptions=="function")return await s.executeSlashCommandsWithOptions(`/persona-set mode=lookup "${t}"`),_(),n(),globalThis.toastr?.success?.(`已切换：${a?.name||t}`),R(),!0}catch(d){console.warn(`[${Z}] /persona-set 切换失败:`,d)}}finally{_()}return!1}async function Se(t,{description:e,lorebook:a}){try{const n=V(),s=n.powerUserSettings||globalThis.power_user,i=t===dt(),c=!!(s?.personas&&Object.hasOwn(s.personas,t));if(s&&((c||!s.persona_descriptions?.[t])&&(s.persona_descriptions||(s.persona_descriptions={}),c&&!s.persona_descriptions[t]&&(s.persona_descriptions[t]={description:"",position:0,depth:2,role:0,lorebook:"",title:"",connections:[]})),e!==void 0&&(s.persona_descriptions?.[t]&&(s.persona_descriptions[t].description=e),i&&(s.persona_description=e)),a!==void 0&&(s.persona_descriptions?.[t]&&(s.persona_descriptions[t].lorebook=a),i&&(s.persona_description_lorebook=a))),typeof r.hostPersonasModule?.setCharacterDedicatedPersonaEntries=="function"){const p=Array.isArray(n.characters)?n.characters:[];for(const u of p){if(!u?.avatar)continue;const m=de(u),b=m.findIndex(f=>String(f?.avatar||"").trim()===t);if(b!==-1){const f=m.map((w,$)=>$!==b?w:{...w,...e!==void 0?{description:e}:{},...a!==void 0?{lorebook:a}:{}});await r.hostPersonasModule.setCharacterDedicatedPersonaEntries(u.avatar,f)}}}if(i){if(e!==void 0){const p=document.querySelector("#persona_description");p&&p.value!==e&&(p.value=e,p.dispatchEvent(new Event("input",{bubbles:!0})))}if(a!==void 0){const p=document.querySelector("#persona_lore_button");p&&p.classList.toggle("world_set",!!a);const u=document.querySelector("#persona_description_lorebook");u&&(u.value=a||"")}r.hostPersonasModule?.setPersonaDescription?.()}return M(),R(),!0}catch(n){return console.error(`[${Z}] 更新 Persona 数据失败:`,n),!1}}async function Sa(t,e,a=null){const n=String(e||"").trim();if(!t||!n)return null;let s=t.description||"";if(t.isActive){const p=document.querySelector("#persona_description");p&&typeof p.value=="string"&&(s=p.value)}const i=t.lorebook||"",c={};if(i)try{const p=await me(i);for(const[u,m]of Object.entries(p?.entries||{}))m&&typeof m=="object"&&(c[u]={disable:!!m.disable,constant:!!m.constant})}catch(p){console.warn(`[${Z}] 快照读取主世界书条目状态跳过:`,p)}return{id:a||`preset_${Date.now()}_${Math.random().toString(36).slice(2,6)}`,name:n,updatedAt:Date.now(),description:s,lorebook:i,primaryEntryStates:c,extraWorldbooks:structuredClone(t.meta.extraWorldbooks||[]),traits:structuredClone(t.meta.traits||[])}}async function ke(t,e){if(!t)return!1;const a=ot(t.avatarId),n=a.presets.find(p=>p.id===e);if(!n)return!1;a.extraWorldbooks=structuredClone(n.extraWorldbooks||[]),a.traits=structuredClone(n.traits||[]),a.activePresetId=n.id;const s=n.lorebook!==void 0?n.lorebook:t.lorebook,i=n.description!==void 0?n.description:t.description;Se(t.avatarId,{description:i,lorebook:s});const c=n.primaryEntryStates;if(s&&c&&typeof c=="object"&&Object.keys(c).length>0)try{const p=await me(s);let u=!1;for(const[m,b]of Object.entries(c))p?.entries?.[m]&&b&&(!!p.entries[m].disable!=!!b.disable&&(p.entries[m].disable=!!b.disable,u=!0),!!p.entries[m].constant!=!!b.constant&&(p.entries[m].constant=!!b.constant,u=!0));u&&await xt(s,p)}catch(p){console.warn(`[${Z}] 还原快照主世界书条目开关失败:`,p)}return M(),R(),globalThis.toastr?.success?.(`已切换至状态快照「${n.name}」`),!0}async function Ve(t,{customName:e="",fromPreset:a=null}={}){if(!t)return null;await vt();const n=a?`${t.name} (${a.name})`:`${t.name} (变体)`,s=e||await ae("输入克隆出的新 User 变体名称",n,{subtitle:"将连同头像、头像轮换、世界书、随身设定与状态快照完整克隆"});if(!s||!s.trim())return null;const i=s.trim(),c=i.replace(/[^a-zA-Z0-9]/g,"").slice(0,20)||"variant",p=`${Date.now()}-${c}.png`,u=V(),m=u.powerUserSettings;try{let h=null;for(const v of[t.avatarUrl,`/User Avatars/${encodeURIComponent(t.avatarId)}`,"/img/ai4.png"])if(v)try{const S=await fetch(v);if(S.ok){h=await S.blob();break}}catch{}if(h){const v=new File([h],"avatar.png",{type:h.type||"image/png"}),S=new FormData;S.append("avatar",v),S.append("overwrite_name",p);const E=typeof u.getRequestHeaders=="function"?{...u.getRequestHeaders({omitContentType:!0})}:{};delete E["Content-Type"],delete E["content-type"],await fetch("/api/avatars/upload",{method:"POST",headers:E,cache:"no-cache",body:S})}}catch(h){console.warn(`[${Z}] 克隆头像上传警告（将继续写入人设记录）:`,h)}const b=a&&a.description!==void 0?a.description:t.description||"",f=a&&a.lorebook!==void 0?a.lorebook:t.lorebook||"",w=m?.persona_descriptions?.[t.avatarId]||{},$=w.position??0,g=w.depth??2,_=w.role??0;if(typeof r.hostPersonasModule?.initPersona=="function")try{await r.hostPersonasModule.initPersona(p,i,b,"",{position:$,depth:g,role:_,lorebook:f})}catch{}m&&(m.personas||(m.personas={}),m.persona_descriptions||(m.persona_descriptions={}),m.personas[p]=i,m.persona_descriptions[p]={description:b,position:$,depth:g,role:_,lorebook:f,title:"",connections:structuredClone(w.connections||[])});const o=Y(),l=t.meta,d=nt(l);o.profiles[p]={favorite:!!l.favorite,group:d[0]||"",groups:[...d],tags:[...l.tags||[]],boundCharacters:[...l.boundCharacters||[]],note:l.note||"",extraWorldbooks:structuredClone(a?a.extraWorldbooks||[]:l.extraWorldbooks||[]),traits:structuredClone(a?a.traits||[]:l.traits||[]),presets:structuredClone(l.presets||[]),activePresetId:a?a.id:l.activePresetId||""};for(const h of l.boundCharacters||[])await Et(p,h);Ba(t.avatarId,p),M(),r.diskAvatarSet instanceof Set&&r.diskAvatarSet.add(p),await ft();try{await r.hostPersonasModule?.getUserAvatars?.(!0,p)}catch{}return r.selectedAvatarId=p,R(),globalThis.toastr?.success?.(`已完整克隆变体「${i}」`),p}function vs(t,e){const a=typeof e=="string"?e:JSON.stringify(e,null,2),n=new Blob([a],{type:"application/json"}),s=URL.createObjectURL(n),i=document.createElement("a");i.href=s,i.download=t,i.style.display="none",document.body.appendChild(i),i.click(),i.remove(),setTimeout(()=>URL.revokeObjectURL(s),3e5)}function ys(t){return new Promise((e,a)=>{if(typeof FileReader=="function"){const n=new FileReader;n.onload=()=>e(String(n.result||"")),n.onerror=()=>a(n.error||new Error("FileReader 读取失败")),n.readAsDataURL(t);return}t.arrayBuffer().then(n=>{const s=new Uint8Array(n);let i="";for(let p=0;p<s.length;p++)i+=String.fromCharCode(s[p]);const c=typeof btoa=="function"?btoa(i):globalThis.Buffer?.from(n).toString("base64")||"";e(`data:${t.type||"image/png"};base64,${c}`)}).catch(a)})}function $s(t){const e=String(t||"").trim().match(/^data:([^;,]+)?(;base64)?,(.*)$/s);if(!e)return null;const a=e[1]||"image/png",n=!!e[2],s=e[3]||"";try{if(n){const i=typeof atob=="function"?atob(s):globalThis.Buffer?.from(s,"base64").toString("binary")||"",c=new Uint8Array(i.length);for(let p=0;p<i.length;p++)c[p]=i.charCodeAt(p);return new Blob([c],{type:a})}return new Blob([decodeURIComponent(s)],{type:a})}catch{return null}}async function _s(t){const e=/^https?:\/\//i.test(String(t.avatarUrl||""))?String(t.avatarUrl):"";if(String(t.avatarUrl||"").startsWith("data:image/")&&!ut(t.avatarUrl))return{avatarDataUri:t.avatarUrl,externalAvatarUrl:e};const a=[`/User Avatars/${encodeURIComponent(t.avatarId)}`,t.avatarUrl].filter(Boolean);for(const n of a)try{const s=await fetch(n);if(!s.ok)continue;const i=await s.blob();if(!i||i.size<=68)continue;const c=await ys(i);if(c&&!ut(c))return{avatarDataUri:c,externalAvatarUrl:e}}catch{}return{avatarDataUri:"",externalAvatarUrl:e}}function Ss(t,e){if(document.querySelector("dialog.st-pw-share-options[open]"))return Promise.resolve(null);ge();const a=document.createElement("dialog");return a.className="st-pw-share-options",a.setAttribute("aria-labelledby","st-pw-share-options-title"),a.innerHTML=`
    <form method="dialog">
      <h3 id="st-pw-share-options-title">导出人设分享包</h3>
      <p>人设和头像会照常导出。还想一起带走什么？</p>
      ${t?`<label><input type="checkbox" name="worldbooks"><span>关联世界书 <small>${t} 本</small></span></label>`:""}
      ${e?`<label><input type="checkbox" name="rotation"><span>头像轮换池 <small>${e} 张图片及轮换设置 · 文件会变大</small></span></label>`:""}
      <footer>
        <button type="button" class="menu_button st-pw-mini-btn" autofocus>取消</button>
        <button type="submit" class="menu_button st-pw-mini-btn st-pw-primary-btn" value="export">导出</button>
      </footer>
    </form>`,document.body.append(a),new Promise(n=>{a.querySelector('button[type="button"]').addEventListener("click",()=>a.close()),a.addEventListener("close",()=>{const s=a.returnValue==="export"?{worldbooks:a.querySelector('input[name="worldbooks"]')?.checked===!0,rotation:a.querySelector('input[name="rotation"]')?.checked===!0}:null;a.remove(),n(s)},{once:!0});try{a.showModal()}catch{a.remove(),globalThis.toastr?.error?.("当前浏览器无法打开导出选项"),n(null)}})}async function Ye(t){const e=(Array.isArray(t)?t:[t]).map(o=>String(o||"").trim()).filter(Boolean);if(e.length===0)return globalThis.toastr?.warning?.("请先选择要导出的 User 人设"),!1;const a=et(),n=new Map(a.map(o=>[o.avatarId,o])),s=e.map(o=>n.get(o)).filter(Boolean);if(s.length===0)return globalThis.toastr?.warning?.("未找到要导出的 User 人设"),!1;const i=new Set;for(const o of s){o.lorebook&&i.add(o.lorebook);for(const l of o.meta?.extraWorldbooks||[])l?.name&&i.add(l.name);for(const l of o.meta?.presets||[])l?.lorebook&&i.add(l.lorebook)}const c=new Map(s.map(o=>[o.avatarId,za({kind:"persona",id:o.avatarId})])),p=new Set([...c.values()].flatMap(o=>o.images.map(l=>l.path))).size,u=p?await Ss(i.size,p):{rotation:!1,worldbooks:i.size>0&&await St("附带打包关联世界书？",`所选人设关联了 ${i.size} 本世界书。点「确定」一并打包；点「取消」只导出人设和头像。`)};if(!u)return!1;const m=u.rotation?Ka():null,b=V().powerUserSettings||globalThis.power_user||{},f=[];for(const o of s){let l=o.description||"";if(o.isActive){const E=document.querySelector("#persona_description");E&&typeof E.value=="string"&&(l=E.value)}const d=b.persona_descriptions?.[o.avatarId]||{},{avatarDataUri:h,externalAvatarUrl:v}=await _s(o);let S;if(m)try{S=await m.add(c.get(o.avatarId))}catch(E){return globalThis.toastr?.error?.(`没有导出分享包：${E.message}。也可以取消勾选头像轮换池再导出。`),!1}f.push({name:o.name,...S?{avatarRotation:S}:{},originalAvatarId:o.avatarId,avatarDataUri:h,externalAvatarUrl:v,description:l,lorebook:o.lorebook||"",position:d.position??0,depth:d.depth??2,role:d.role??0,title:d.title??o.title??"",profile:{favorite:!!o.meta?.favorite,group:nt(o.meta)[0]||"",groups:[...nt(o.meta)],tags:[...o.meta?.tags||[]],note:o.meta?.note||"",extraWorldbooks:structuredClone(o.meta?.extraWorldbooks||[]),traits:structuredClone(o.meta?.traits||[]),presets:structuredClone(o.meta?.presets||[]),activePresetId:o.meta?.activePresetId||""}})}const w={};if(u.worldbooks)for(const o of i)try{const l=await me(o);l&&typeof l=="object"&&(w[o]=l)}catch(l){console.warn(`[${Z}] 导出分享包读取世界书「${o}」跳过:`,l)}const $={format:"st-persona-wardrobe-share-pack",version:1,exportedAt:new Date().toISOString(),personas:f,bundledWorldbooks:w,...m?.assets.length?{rotationImages:m.assets}:{}},g=new Date().toISOString().slice(0,10);let _=`persona-share-pack-${f.length}items-${g}.json`;return f.length===1&&(_=`persona-share-${String(f[0].name||"user").replace(/[\\/:*?"<>|]/g,"_").trim().slice(0,32)||"user"}.json`),vs(_,$),globalThis.toastr?.success?.(`已导出 ${f.length} 个人设分享包${Object.keys(w).length?`（含 ${Object.keys(w).length} 本世界书）`:""}${m?.assets.length?`（含 ${m.assets.length} 张轮换图片）`:""}`),!0}async function ka(t){if(!t||typeof t!="object")throw new Error("无效的 JSON 文件内容");if(!Array.isArray(t.personas)&&t.profiles&&typeof t.profiles=="object"){const b=Y();return Array.isArray(t.groups)&&(b.groups=[...new Set([...b.groups,...t.groups])]),Object.assign(b.profiles,t.profiles),U(),M(),R(),globalThis.toastr?.success?.("检测到整库配置备份，已合并恢复分组与配置"),[]}if(!Array.isArray(t.personas)||t.personas.length===0)throw new Error("分享包中未找到有效的人设数据 (personas)");await vt();const e=V(),a=e.powerUserSettings||globalThis.power_user,n=Y();let s=0;if(t.bundledWorldbooks&&typeof t.bundledWorldbooks=="object"){const b=new Set(De());for(const[f,w]of Object.entries(t.bundledWorldbooks)){const $=String(f||"").trim();if(!(!$||!w||typeof w!="object")&&!b.has($))try{await xt($,w),b.add($),s++}catch(g){console.warn(`[${Z}] 导入附带世界书「${$}」跳过:`,g)}}}const i=Za(t.rotationImages,Ya);let c=0;const p=[],u=Date.now();for(let b=0;b<t.personas.length;b++){const f=t.personas[b];if(!f||typeof f!="object")continue;const w=String(f.name||`导入人设_${b+1}`).trim()||`导入人设_${b+1}`,$=w.replace(/[^a-zA-Z0-9]/g,"").slice(0,18)||"persona",g=`${u+b}-${$}.png`;let _=f.avatarDataUri?$s(f.avatarDataUri):null,o=!!(_&&_.size>68);if(!_)try{const F=await fetch("/img/ai4.png");F.ok&&(_=await F.blob())}catch{}if(_)try{const F=new File([_],"avatar.png",{type:_.type||"image/png"}),Q=new FormData;Q.append("avatar",F),Q.append("overwrite_name",g);const D=typeof e.getRequestHeaders=="function"?{...e.getRequestHeaders({omitContentType:!0})}:{};delete D["Content-Type"],delete D["content-type"],await fetch("/api/avatars/upload",{method:"POST",headers:D,cache:"no-cache",body:Q})}catch(F){console.warn(`[${Z}] 导入人设头像上传告警 (${w}):`,F)}const l=String(f.description??""),d=String(f.lorebook??""),h=Number.isFinite(Number(f.position))?Number(f.position):0,v=Number.isFinite(Number(f.depth))?Number(f.depth):2,S=Number.isFinite(Number(f.role))?Number(f.role):0,E=String(f.title??"");if(typeof r.hostPersonasModule?.initPersona=="function")try{await r.hostPersonasModule.initPersona(g,w,l,E,{position:h,depth:v,role:S,lorebook:d})}catch{}a&&(a.personas||(a.personas={}),a.persona_descriptions||(a.persona_descriptions={}),a.personas[g]=w,a.persona_descriptions[g]={description:l,position:h,depth:v,role:S,lorebook:d,title:E,connections:[]});const x=f.profile&&typeof f.profile=="object"?f.profile:{},L=nt(x);for(const F of L)n.groups.includes(F)||n.groups.push(F),r.collapsedSections.delete(`group:${F}`);!o&&/^https?:\/\//i.test(String(f.externalAvatarUrl||""))&&(n.avatarUrlCache[g]=String(f.externalAvatarUrl)),n.profiles[g]={favorite:!!x.favorite,group:L[0]||"",groups:[...L],tags:Array.isArray(x.tags)?x.tags.map(F=>String(F).trim()).filter(Boolean):[],boundCharacters:[],note:String(x.note||""),extraWorldbooks:Array.isArray(x.extraWorldbooks)?structuredClone(x.extraWorldbooks):[],traits:Array.isArray(x.traits)?structuredClone(x.traits):[],presets:Array.isArray(x.presets)?structuredClone(x.presets):[],activePresetId:String(x.activePresetId||""),lastUsedAt:Date.now(),usageStats:{chats:{},extraLiveMs:0}};const{rotation:C,skipped:P}=await i(f.avatarRotation);C&&Ga({kind:"persona",id:g},C),c+=P,r.diskAvatarSet instanceof Set&&r.diskAvatarSet.add(g),p.push(g)}yt(),M(),await ft();const m=p[p.length-1]||"";if(m){try{await r.hostPersonasModule?.getUserAvatars?.(!0,dt()||m)}catch{}r.selectedAvatarId=m}return U(),R(),globalThis.toastr?.success?.(`成功导入 ${p.length} 个人设${s?`（自动补齐 ${s} 本世界书）`:""}`),c&&globalThis.toastr?.warning?.(`有 ${c} 张轮换图片无法恢复；人设和其他可用图片已导入。`),p}function ks(){let t=document.querySelector("#st_pw_share_pack_file_input");t||(t=document.createElement("input"),t.type="file",t.id="st_pw_share_pack_file_input",t.accept=".json,application/json",t.style.display="none",t.addEventListener("click",e=>e.stopPropagation()),t.addEventListener("change",async e=>{const a=e.target.files?.[0];if(a)try{const n=await a.text(),s=JSON.parse(n);await ka(s)}catch(n){globalThis.toastr?.error?.(`导入分享包失败：${n.message}`)}finally{t.value=""}}),document.body.appendChild(t)),t.click()}async function Ae(t,{fromWardrobeModal:e=!1,uid:a=null}={}){const n=String(t||"").trim();if(!n)return globalThis.toastr?.warning?.("当前未绑定世界书"),!1;await vt();const s=a!=null&&String(a).trim()!=="";let i=!1,c=!1;if(s&&typeof globalThis.__TAURITAVERN__?.api?.worldInfo?.openEntry=="function")try{const p=Number.isFinite(Number(a))?Number(a):String(a).trim();(await globalThis.__TAURITAVERN__.api.worldInfo.openEntry({world:n,uid:p}))?.opened&&(i=!0,c=!0)}catch(p){console.warn(`[${Z}] TauriTavern worldInfo.openEntry 降级:`,p)}if(!i&&typeof r.hostWorldInfoModule?.openWorldInfoEditor=="function")try{await r.hostWorldInfoModule.openWorldInfoEditor(n),i=!0}catch{}if(!i){const p=document.querySelector("#WorldInfo")||document.querySelector("#world_info");p&&!Aa(p)&&(document.querySelector("#WIDrawerIcon")||document.querySelector("#WI_button .drawer-toggle")||document.querySelector("#WI_button"))?.click();try{const m=V();typeof m.reloadWorldInfoEditor=="function"&&m.reloadWorldInfoEditor(n,!0)}catch{}const u=document.querySelector("#world_editor_select");if(u){let m=null;for(const b of u.options){const f=(b.textContent||"").trim(),w=(b.value||"").trim();if(f===n||w===n){m=b.value;break}}m!==null&&(u.value=m,globalThis.jQuery?globalThis.jQuery(u).trigger("change"):u.dispatchEvent(new Event("change",{bubbles:!0})),i=!0)}}if(!i)return globalThis.toastr?.warning?.(`未找到世界书「${n}」`),!1;if(s&&!c){const p=String(a).trim();setTimeout(()=>{try{const u=CSS.escape?CSS.escape(p):p.replaceAll('"','\\"'),m=document.querySelector(`#world_popup_entries_list .world_entry[uid="${u}"], #world_popup_entries_list [uid="${u}"]`);m instanceof HTMLElement&&(m.scrollIntoView({behavior:"smooth",block:"center"}),m.style.outline="2px solid rgba(255, 215, 110, 0.75)",setTimeout(()=>{m.style.outline=""},1800))}catch{}},220)}if(e){const p=document.querySelector("#stm_pw_wardrobe_modal");p&&!p.classList.contains("st-pw-hidden")?(p.classList.add("st-pw-hidden"),Je(n,{returnTo:"modal"})):Je(n,{returnTo:"native"})}else Je(n,{returnTo:"native"});return!0}function Aa(t){if(!t)return!1;const e=window.getComputedStyle(t);return e.display!=="none"&&e.visibility!=="hidden"&&t.offsetHeight>0}function Ht(t){!t||t.dataset.backdropBound==="1"||(t.dataset.backdropBound="1",t.addEventListener("click",e=>{e.target===t&&!t.classList.contains("stm-embedded-wardrobe")&&t.classList.add("st-pw-hidden")}),t.addEventListener("mousedown",e=>{e.stopPropagation()}),t.addEventListener("touchstart",e=>{e.stopPropagation()},{passive:!0}))}function Ca(){const t=["#st_pw_group_member_modal","#st_pw_chat_picker_modal","#st_pw_preview_modal","#st_pw_wb_inspector_modal","#stm_pw_wardrobe_modal"];for(const e of t){const a=document.querySelector(e);if(!(a&&e==="#stm_pw_wardrobe_modal"&&a.classList.contains("stm-embedded-wardrobe"))&&a&&!a.classList.contains("st-pw-hidden"))return a.classList.add("st-pw-hidden"),!0}return!1}function Qt({fromWandClick:t=!1}={}){if(Kt(),!t){const n=document.querySelector("#extensionsMenu"),s=document.querySelector("#extensionsMenuButton");n&&window.getComputedStyle(n).display!=="none"&&(s?s.click():n.style.display="none")}(!r.diskAvatarFetched||!r.diskAvatarSet||r.diskAvatarSet.size===0)&&ft().then(()=>{U(),R()});const e=document.querySelector("#PersonaManagement"),a=document.querySelector("#persona-management-button > .drawer-toggle")||document.querySelector("#persona-management-button .drawer-icon");return e&&a?(e.classList.contains("openDrawer")||a.click(),Ct(),!0):(Ce(),!1)}function Je(t,{returnTo:e="native"}={}){Kt();const a=document.createElement("div");a.id="st_pw_return_pill",a.className="menu_button st-pw-return-pill",a.innerHTML=`
    <span class="st-pw-return-pill-main" title="返回 User 人设栏目">
      <i class="fa-solid fa-arrow-left"></i>
      <span>返回人设管理 (${I(t)})</span>
    </span>
    <span class="st-pw-return-pill-close" title="关闭此悬浮按钮">
      <i class="fa-solid fa-xmark"></i>
    </span>
  `,a.querySelector(".st-pw-return-pill-main")?.addEventListener("click",n=>{n.stopPropagation(),Kt(),e==="modal"?Ce():Qt()}),a.querySelector(".st-pw-return-pill-close")?.addEventListener("click",n=>{n.stopPropagation(),Kt()}),document.body.appendChild(a),r.minimizedReturnPill=a}function Kt(){r.minimizedReturnPill&&(r.minimizedReturnPill.remove(),r.minimizedReturnPill=null),document.querySelector("#st_pw_return_pill")?.remove()}async function me(t){const e=String(t||"").trim();if(!e)throw new Error("世界书名称为空");const a=V();if(typeof a.loadWorldInfo=="function"){const c=await a.loadWorldInfo(e);if(c&&typeof c=="object")return(!c.entries||typeof c.entries!="object")&&(c.entries={}),r.worldbookCache.set(e,{fetchedAt:Date.now(),data:c}),c}const n=typeof a.getRequestHeaders=="function"?a.getRequestHeaders():{"Content-Type":"application/json"},s=await fetch("/api/worldinfo/get",{method:"POST",headers:n,body:JSON.stringify({name:e})});if(!s.ok)throw new Error(`读取世界书「${e}」失败 (HTTP ${s.status})`);const i=await s.json();if(!i||typeof i!="object")throw new Error(`世界书「${e}」返回格式无效`);return(!i.entries||typeof i.entries!="object")&&(i.entries={}),r.worldbookCache.set(e,{fetchedAt:Date.now(),data:i}),i}async function xt(t,e){const a=String(t||"").trim();if(!a||!e)throw new Error("世界书名称或数据为空");const n=V();if(typeof n.saveWorldInfo=="function")return await n.saveWorldInfo(a,e,!0),r.worldbookCache.set(a,{fetchedAt:Date.now(),data:e}),n.reloadWorldInfoEditor?.(a,!1),!0;const s=typeof n.getRequestHeaders=="function"?n.getRequestHeaders():{"Content-Type":"application/json"},i=await fetch("/api/worldinfo/edit",{method:"POST",headers:s,body:JSON.stringify({name:a,data:e})});if(!i.ok)throw new Error(`保存世界书「${a}」失败 (HTTP ${i.status})`);r.worldbookCache.set(a,{fetchedAt:Date.now(),data:e});const c=document.querySelector("#world_editor_select");if(c){const p=c.options?.[c.selectedIndex];p&&(p.textContent.trim()===a||p.value===a)&&globalThis.jQuery?.(c).trigger("change")}return!0}async function As(t){const e=String(t||"").trim();if(!e){globalThis.toastr?.warning?.("请先选择一本世界书");return}let a=document.querySelector("#st_pw_wb_inspector_modal");a||(a=document.createElement("div"),a.id="st_pw_wb_inspector_modal",a.className="st-pw-modal-backdrop",document.body.appendChild(a)),Ht(a),a.classList.remove("st-pw-hidden"),a.innerHTML=`
    <div class="st-pw-wb-dialog" role="dialog" aria-modal="true">
      <div class="st-pw-modal-header">
        <div class="st-pw-header-left">
          <span class="st-pw-modal-title">${I(e)}</span>
          <span class="st-pw-header-meta">读取中…</span>
        </div>
        <div class="st-pw-modal-header-actions">
          <button type="button" class="menu_button st-pw-mini-btn st-pw-close-wb-modal" title="关闭"><i class="fa-solid fa-xmark"></i> 关闭</button>
        </div>
      </div>
      <div class="st-pw-wb-body st-pw-loading-state">
        正在加载「${I(e)}」…
      </div>
    </div>
  `,a.querySelector(".st-pw-close-wb-modal")?.addEventListener("click",()=>{a.classList.add("st-pw-hidden")});try{const n=await me(e);Cs(a,e,n)}catch(n){const s=a.querySelector(".st-pw-wb-body");s&&(s.innerHTML=`
        <div class="st-pw-error-box">
          <p>读取失败：${I(n.message)}</p>
          <button type="button" class="menu_button st-pw-fallback-jump-btn">
            在酒馆世界书编辑器中打开
          </button>
        </div>
      `,s.querySelector(".st-pw-fallback-jump-btn")?.addEventListener("click",()=>{a.classList.add("st-pw-hidden"),Ae(e,{fromWardrobeModal:!0})}))}}function Cs(t,e,a){let n="",s="all",i=null;function c(){const u=a.entries||{};return Object.entries(u).map(([m,b])=>({_key:m,uid:b.uid??Number(m),comment:String(b.comment??""),keyList:Array.isArray(b.key)?b.key:[],content:String(b.content??""),constant:!!b.constant,disable:!!b.disable,order:Number(b.order??100),depth:Number(b.depth??4),raw:b})).sort((m,b)=>b.order-m.order||Number(m.uid)-Number(b.uid))}function p(){const u=c(),m=u.filter(d=>!d.disable).length,b=u.filter(d=>!d.disable&&d.constant).length,f=m-b,w=u.length-m,$=n.trim().toLowerCase(),g=u.filter(d=>s==="enabled"&&d.disable||s==="constant"&&(d.disable||!d.constant)||s==="keyword"&&(d.disable||d.constant)||s==="disabled"&&!d.disable?!1:$?d.comment.toLowerCase().includes($)||d.keyList.join(", ").toLowerCase().includes($)||d.content.toLowerCase().includes($):!0);t.innerHTML=`
      <div class="st-pw-wb-dialog" role="dialog" aria-modal="true">
        <div class="st-pw-modal-header">
          <div class="st-pw-header-left">
            <span class="st-pw-modal-title">${I(e)}</span>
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
          <input type="search" class="text_pole st-pw-wb-search-input" placeholder="搜索标题、关键词或内容…" value="${y(n)}" />
          <div class="st-pw-wb-filter-tabs">
            <button type="button" class="st-pw-filter-pill ${s==="all"?"active":""}" data-filter="all">全部 (${u.length})</button>
            <button type="button" class="st-pw-filter-pill ${s==="constant"?"active":""}" data-filter="constant">常驻 (${b})</button>
            <button type="button" class="st-pw-filter-pill ${s==="keyword"?"active":""}" data-filter="keyword">关键词 (${f})</button>
            <button type="button" class="st-pw-filter-pill ${s==="disabled"?"active":""}" data-filter="disabled">停用 (${w})</button>
          </div>
          <div class="st-pw-wb-bulk-btns">
            <button type="button" class="menu_button st-pw-mini-btn st-pw-wb-enable-all">全开</button>
            <button type="button" class="menu_button st-pw-mini-btn st-pw-wb-disable-all">全关</button>
          </div>
        </div>

        <div class="st-pw-wb-list">
          ${g.length===0?'<div class="st-pw-empty-state">无匹配条目</div>':g.map(d=>{const h=i===String(d._key),v=d.constant?"is-constant":"is-keyword",S=d.constant?"常驻":"关键词",E=d.constant?"":d.keyList.length?d.keyList.join(", "):"未设关键词";return`
                      <div class="st-pw-wb-row ${d.disable?"is-disabled":""} ${h?"is-expanded":""}" data-entry-key="${y(d._key)}">
                        <div class="st-pw-wb-row-bar">
                          <input type="checkbox" class="st-pw-wb-toggle-enable" data-entry-key="${y(d._key)}" ${d.disable?"":"checked"} title="启用/停用" />
                          <button type="button" class="st-pw-mode-tag ${v} st-pw-wb-toggle-constant" data-entry-key="${y(d._key)}" title="点击切换常驻 / 关键词触发">
                            <span class="st-pw-dot"></span>${S}
                          </button>
                          <div class="st-pw-wb-row-title st-pw-wb-expand-trigger" data-entry-key="${y(d._key)}">
                            <span class="st-pw-entry-name">${I(d.comment||`(未命名 #${d.uid})`)}</span>
                            ${E?`<span class="st-pw-entry-keys">${I(E)}</span>`:""}
                          </div>
                          <span class="st-pw-entry-order" title="插入顺序 (Order)">#${d.order}</span>
                          <button type="button" class="st-pw-icon-btn st-pw-wb-jump-entry-btn" data-entry-uid="${y(d.uid??d._key)}" title="在酒馆世界书编辑器中定位此条目">
                            <i class="fa-solid fa-arrow-up-right-from-square"></i>
                          </button>
                          <button type="button" class="st-pw-icon-btn st-pw-wb-expand-trigger" data-entry-key="${y(d._key)}" title="展开/收起编辑">
                            <i class="fa-solid fa-chevron-${h?"up":"down"}"></i>
                          </button>
                        </div>
                        ${h?`
                              <div class="st-pw-wb-row-detail">
                                <div class="st-pw-wb-detail-grid">
                                  <div>
                                    <label>标题</label>
                                    <input type="text" class="text_pole st-pw-edit-comment" value="${y(d.comment)}" />
                                  </div>
                                  <div>
                                    <label>触发关键词（逗号分隔）</label>
                                    <input type="text" class="text_pole st-pw-edit-keys" value="${y(d.keyList.join(", "))}" placeholder="${d.constant?"当前为常驻模式，无需关键词":"输入触发词…"}" />
                                  </div>
                                  <div>
                                    <label>权重顺序 (Order)</label>
                                    <input type="number" class="text_pole st-pw-edit-order" value="${y(d.order)}" />
                                  </div>
                                </div>
                                <div class="st-pw-form-row">
                                  <label>内容 (${d.content.length} 字)</label>
                                  <textarea class="text_pole st-pw-edit-content" rows="6">${I(d.content)}</textarea>
                                </div>
                                <div class="st-pw-editor-footer">
                                  <button type="button" class="menu_button st-pw-delete-entry-btn" data-entry-key="${y(d._key)}">
                                    删除条目
                                  </button>
                                  <button type="button" class="menu_button st-pw-primary-btn st-pw-save-entry-btn" data-entry-key="${y(d._key)}">
                                    保存修改
                                  </button>
                                </div>
                              </div>
                            `:""}
                      </div>
                    `}).join("")}
        </div>
      </div>
    `,t.querySelector(".st-pw-close-wb-modal")?.addEventListener("click",()=>{t.classList.add("st-pw-hidden")}),t.querySelector(".st-pw-wb-jump-host-btn")?.addEventListener("click",()=>{t.classList.add("st-pw-hidden"),Ae(e,{fromWardrobeModal:!0})});const _=t.querySelector(".st-pw-wb-search-input");let o=!1;const l=d=>{const h=d.selectionStart;p();const v=t.querySelector(".st-pw-wb-search-input");v&&(v.focus({preventScroll:!0}),typeof h=="number"&&v.setSelectionRange(h,h))};_?.addEventListener("compositionstart",()=>{o=!0}),_?.addEventListener("compositionend",d=>{o=!1,n=d.target.value,l(d.target)}),_?.addEventListener("input",d=>{n=d.target.value,!(o||d.isComposing)&&l(d.target)}),t.querySelectorAll(".st-pw-filter-pill").forEach(d=>{d.addEventListener("click",()=>{s=d.getAttribute("data-filter")||"all",p()})}),t.querySelector(".st-pw-wb-add-entry-btn")?.addEventListener("click",async()=>{const d=Object.keys(a.entries||{}).map(Number).filter(Number.isFinite),h=d.length?Math.max(...d)+1:0,v=String(h);a.entries[v]={uid:h,key:[],keysecondary:[],comment:`新条目 #${h+1}`,content:"",constant:!0,vectorized:!1,selective:!0,selectiveLogic:0,addMemo:!0,order:100,position:0,disable:!1,excludeRecursion:!1,preventRecursion:!1,delayUntilRecursion:!1,probability:100,useProbability:!0,depth:4,group:"",groupOverride:!1,groupWeight:100,scanDepth:null,caseSensitive:null,matchWholeWords:null,useGroupScoring:null,automationId:"",role:null,sticky:0,cooldown:0,delay:0},i=v,s="all",await xt(e,a),p()}),t.querySelector(".st-pw-wb-enable-all")?.addEventListener("click",async()=>{for(const d of g)a.entries?.[d._key]&&(a.entries[d._key].disable=!1);await xt(e,a),p()}),t.querySelector(".st-pw-wb-disable-all")?.addEventListener("click",async()=>{for(const d of g)a.entries?.[d._key]&&(a.entries[d._key].disable=!0);await xt(e,a),p()}),t.querySelectorAll(".st-pw-wb-toggle-enable").forEach(d=>{d.addEventListener("change",async h=>{const v=h.target.getAttribute("data-entry-key");v&&a.entries?.[v]&&(a.entries[v].disable=!h.target.checked,await xt(e,a),p())})}),t.querySelectorAll(".st-pw-wb-toggle-constant").forEach(d=>{d.addEventListener("click",async h=>{h.stopPropagation();const v=d.getAttribute("data-entry-key");v&&a.entries?.[v]&&(a.entries[v].constant=!a.entries[v].constant,await xt(e,a),p())})}),t.querySelectorAll(".st-pw-wb-jump-entry-btn").forEach(d=>{d.addEventListener("click",async h=>{h.stopPropagation();const v=d.getAttribute("data-entry-uid");t.classList.add("st-pw-hidden"),await Ae(e,{fromWardrobeModal:!0,uid:v})})}),t.querySelectorAll(".st-pw-wb-expand-trigger").forEach(d=>{d.addEventListener("click",()=>{const h=d.getAttribute("data-entry-key");i=i===h?null:h,p()})}),t.querySelectorAll(".st-pw-save-entry-btn").forEach(d=>{d.addEventListener("click",async()=>{const h=d.getAttribute("data-entry-key"),v=d.closest(".st-pw-wb-row");if(!h||!v||!a.entries?.[h])return;const S=v.querySelector(".st-pw-edit-comment")?.value??"",E=v.querySelector(".st-pw-edit-keys")?.value??"",x=Number(v.querySelector(".st-pw-edit-order")?.value??100),L=v.querySelector(".st-pw-edit-content")?.value??"";a.entries[h].comment=S.trim(),a.entries[h].key=E.split(/[,，]/).map(C=>C.trim()).filter(Boolean),Number.isFinite(x)&&(a.entries[h].order=x),a.entries[h].content=L,await xt(e,a),globalThis.toastr?.success?.("已保存"),i=null,p()})}),t.querySelectorAll(".st-pw-delete-entry-btn").forEach(d=>{d.addEventListener("click",async()=>{const h=d.getAttribute("data-entry-key");if(!h||!a.entries?.[h])return;const v=a.entries[h].comment||`#${h}`;await St("删除世界书条目",`确定删除条目「${v}」吗？`)&&(delete a.entries[h],i=null,await xt(e,a),p())})})}p()}async function La(t=[]){const e=Y();if(!e.enabled)return{blocks:[],summary:[]};const a=dt();if(!a)return{blocks:[],summary:[]};const n=ot(a),s=Math.max(1,Number(e.scanDepth)||5),i=t.filter(u=>u&&typeof u=="object"&&!u.is_system).slice(-s).map(u=>String(u?.mes??"")).join(`
`).toLowerCase(),c=[],p=[];for(const u of n.traits)if(!(!u||!u.enabled||!String(u.content||"").trim()))if(u.triggerMode==="keyword"){const m=String(u.keywords||"").split(/[,，]/).map(b=>b.trim().toLowerCase()).filter(Boolean).find(b=>i.includes(b));if(!m)continue;c.push(`[${u.title||"设定"}]
${u.content.trim()}`),p.push({type:"trait",title:u.title||"未命名设定",reason:`关键词: ${m}`})}else c.push(`[${u.title||"设定"}]
${u.content.trim()}`),p.push({type:"trait",title:u.title||"未命名设定",reason:"常驻"});for(const u of n.extraWorldbooks)if(!(!u||!u.enabled||!u.name))try{let m=r.worldbookCache.get(u.name)?.data;m||(m=await me(u.name));const b=Object.values(m?.entries||{});for(const f of b)if(!(!f||f.disable||!String(f.content||"").trim()))if(f.constant)c.push(f.content.trim()),p.push({type:"worldbook",book:u.name,title:f.comment||`#${f.uid}`,reason:"常驻"});else{const w=(Array.isArray(f.key)?f.key:[]).map($=>String($||"").trim().toLowerCase()).filter(Boolean).find($=>i.includes($));w&&(c.push(f.content.trim()),p.push({type:"worldbook",book:u.name,title:f.comment||`#${f.uid}`,reason:`关键词: ${w}`}))}}catch(m){console.warn(`[${Z}] 读取附加世界书「${u.name}」跳过:`,m)}return r.lastPromptInjectedSummary=p,{blocks:c,summary:p}}globalThis.PersonaWardrobe_interceptGeneration=async function(t,e,a,n){if(n!=="quiet")try{const{blocks:s}=await La(Array.isArray(t)?t:[]);if(!s.length||!Array.isArray(t)||t.length===0)return;const i={is_user:!1,is_system:!1,name:"Persona Wardrobe",send_date:Date.now(),mes:s.join(`

`),extra:{isSmallSys:!0,source:Z}},c=Math.max(0,t.length-1);t.splice(c,0,i)}catch(s){console.error(`[${Z}] 生成拦截器执行异常:`,s)}};function Ce(t=null){Kt();const e=document.querySelector("#extensionsMenu"),a=document.querySelector("#extensionsMenuButton");e&&window.getComputedStyle(e).display!=="none"&&(a?a.click():e.style.display="none"),(!r.diskAvatarFetched||!r.diskAvatarSet||r.diskAvatarSet.size===0)&&ft().then(()=>{U(),At({force:!0})});const n=et(),s=dt();t?r.selectedAvatarId=t:(!r.selectedAvatarId||!n.some(c=>c.avatarId===r.selectedAvatarId))&&(r.selectedAvatarId=s||n[0]?.avatarId||null);let i=document.querySelector("#stm_pw_wardrobe_modal");i||(i=document.createElement("div"),i.id="stm_pw_wardrobe_modal",i.className="st-pw-modal-backdrop",document.body.appendChild(i)),Ht(i),Dt(i),i.classList.remove("st-pw-hidden"),At({force:!0})}function Ia(t,e,a,n){if(!r.multiSelectMode)return"";const s=r.multiSelectedIds.size,i=s===0?"disabled":"";return`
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
          ${(t.groups||[]).map(c=>`<option value="add:${y(c)}">加入分组：${I(c)}</option>`).join("")}
          <option value="__new__">+ 新建分组并加入…</option>
          ${r.activeFilter.startsWith("group:")?`<option value="remove:${y(r.activeFilter.slice(6))}">— 从当前分组「${I(r.activeFilter.slice(6))}」移出 —</option>`:""}
          <option value="__ungroup__">— 清空所选的全部自定义分组 —</option>
        </select>

        <select class="text_pole st-pw-multi-select-ctrl st-pw-multi-char-select" ${i} title="将已勾选的 User 一次性绑定到角色卡或清空绑定">
          <option value="">批量角色绑定…</option>
          ${a?`<option value="${y(a)}">★ 绑到当前：${I(a)}</option>`:""}
          ${e.filter(c=>c.name!==a).map(c=>`<option value="${y(c.name)}">绑到角色：${I(c.name)}</option>`).join("")}
          <option value="__custom_char__">+ 手动输入角色名绑定…</option>
          <option value="__clear_all_chars__">— 清空所选的全部角色绑定 —</option>
        </select>

        <select class="text_pole st-pw-multi-select-ctrl st-pw-multi-book-select" ${i} title="为已勾选的 User 批量设置或解绑主世界书">
          <option value="">批量设世界书…</option>
          ${n.map(c=>`<option value="${y(c)}">设为主书：${I(c)}</option>`).join("")}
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
  `}function kt(t,e,{currentGroupName:a=""}={}){const n=!!r.multiSelectMode,s=n&&r.multiSelectedIds.has(t.avatarId),i=!n&&e===t.avatarId,c=t.meta.extraWorldbooks.filter($=>$.enabled).length,p=t.meta.traits.filter($=>$.enabled).length,u=Array.isArray(t.meta.presets)?t.meta.presets.length:0,m=Ut(t.avatarId),b=m.charCount>0||m.chatCount>0||m.durationMs>0,f=Rt(t.avatarId),w=r.whitePlaceholderIds.has(t.avatarId)&&!r.resolvedExternalAvatars.has(t.avatarId)&&!Y().avatarUrlCache?.[t.avatarId];return`
    <div class="st-pw-persona-item ${n?"is-multi-mode":""} ${s?"is-multi-checked":""} ${i?"is-selected":""} ${t.isActive?"is-active-user":""}" data-avatar-id="${y(t.avatarId)}">
      ${n?`<input type="checkbox" class="st-pw-multi-check" data-avatar-id="${y(t.avatarId)}" ${s?"checked":""} aria-label="勾选 ${y(t.name)}" />`:""}
      <img class="st-pw-item-avatar b-loaded loaded ${w?"st-pw-placeholder-pending":""}" src="${y(t.avatarUrl)}" data-real-src="${y(t.avatarUrl)}" data-no-lazy="1" data-loaded="true" data-avatar-id="${y(t.avatarId)}" data-fallback-src="${y(f)}" decoding="async" alt="" />
      <div class="st-pw-item-main">
        <div class="st-pw-item-title-line">
          <span class="st-pw-item-name" title="${y(t.name)}">${I(t.name)}</span>
          ${t.title?`<span class="st-pw-tiny-tag" title="人设称号/副标题：${y(t.title)}">${I(t.title)}</span>`:""}
          ${ma(t.meta,{excludeGroup:a,maxVisible:1})}
          ${t.isLukerCharacterOnly?'<span class="st-pw-tiny-tag" title="Luker 角色卡专属人设 (Character Only)">卡内专属</span>':""}
        </div>
        <div class="st-pw-item-sub-line">
          ${t.lorebook?`<span class="st-pw-item-book">${I(t.lorebook)}</span>`:'<span class="st-pw-muted">未绑书</span>'}
          ${c?`<span>+${c}书</span>`:""}
          ${p?`<span>· ${p}设定</span>`:""}
          ${u?`<span>· ${u}快照</span>`:""}
          ${(t.meta.boundCharacters?.length||0)===1?`<span title="绑定角色：${y(t.meta.boundCharacters[0])}">· 绑:${I(t.meta.boundCharacters[0])}</span>`:(t.meta.boundCharacters?.length||0)>=2?`<span title="${y(t.meta.boundCharacters.join(" / "))}">· 绑${t.meta.boundCharacters.length}卡</span>`:""}
          ${b?`<span class="st-pw-usage-badge" title="已聊 ${m.charCount} 个角色卡 · ${m.chatCount} 个聊天档 · 累计 ${Ne(m.durationMs)}">· ${m.charCount}角/${m.chatCount}档/${Me(m.durationMs)}</span>`:""}
        </div>
      </div>
      <div class="st-pw-item-actions">
        <button type="button" class="st-pw-fav-btn ${t.meta.favorite?"is-fav":""}" data-avatar-id="${y(t.avatarId)}" title="收藏">
          <i class="fa-${t.meta.favorite?"solid":"regular"} fa-star"></i>
        </button>
        ${t.isActive?'<span class="st-pw-active-label">当前</span>':n?"":`<button type="button" class="menu_button st-pw-mini-btn st-pw-use-persona-btn" data-avatar-id="${y(t.avatarId)}">使用</button>`}
      </div>
    </div>
  `}function mt(t,e){return e?[t.name,t.avatarId,t.description,t.lorebook,...nt(t.meta),t.meta.note,...t.meta.tags||[],...t.meta.boundCharacters||[],...(t.meta.extraWorldbooks||[]).map(a=>a.name),...(t.meta.traits||[]).map(a=>`${a.title} ${a.keywords}`)].join(" ").toLowerCase().includes(e):!0}function Ea(t,e,a,n){const s=t.filter($=>$.isLukerCharacterOnly).length,i=t.length-s,c=t.filter($=>$.meta.favorite).length,p=t.filter($=>{const g=Ut($.avatarId);return g.chatCount>0||g.durationMs>0}).length,u=[];r.lastExcludedOrphanCount>0&&u.push(`已过滤 ${r.lastExcludedOrphanCount} 条无头像残留`),r.lastMergedDuplicateCount>0&&u.push(`已合并 ${r.lastMergedDuplicateCount} 条跨卡同名重复`);const m=e.find($=>$.isCurrentChar)||null,b=e.filter($=>!$.isCurrentChar),f=b.length>=2,w=r.activeFilter.startsWith("char:")&&(!m||r.activeFilter!==m.id);return`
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
      ${p>0?`
            <button type="button" class="st-pw-filter-pill ${r.activeFilter==="chatted"?"active":""}" data-filter="chatted" title="有过聊天档记录的 User">
              已聊过 (${p})
            </button>
          `:""}
      <button type="button" class="st-pw-filter-pill ${r.activeFilter==="fav"?"active":""}" data-filter="fav">
        收藏 (${c})
      </button>
      ${m?`
            <button type="button" class="st-pw-filter-pill ${r.activeFilter===m.id?"active":""}" data-filter="${y(m.id)}" title="当前打开角色绑定的 User">
              <i class="fa-solid fa-user-tag"></i> ${I(m.name)} (${m.members.length})
            </button>
          `:""}
      ${f?`
            <select class="text_pole st-pw-char-filter-select ${w?"is-active-select":""}" title="按绑定角色筛选 User（避免大量连线角色撑满屏幕）">
              <option value="all">按角色筛选 (${e.length})…</option>
              ${e.map($=>`<option value="${y($.id)}" ${r.activeFilter===$.id?"selected":""}>${$.isCurrentChar?"★ ":""}${I($.name)} (${$.members.length})</option>`).join("")}
            </select>
          `:b.map($=>`
                  <button type="button" class="st-pw-filter-pill ${r.activeFilter===$.id?"active":""}" data-filter="${y($.id)}" title="角色绑定的 User 自动分组">
                    <i class="fa-solid fa-user-tag"></i> ${I($.name)} (${$.members.length})
                  </button>
                `).join("")}
      ${(()=>{const $=re(a),g=r.activeFilter.startsWith("group:")||r.activeFilter.startsWith("gparent:");return $.length<=3&&a.length<=4?$.map(_=>_.kind==="parent"?`
                  <button type="button" class="st-pw-filter-pill ${r.activeFilter===_.sectionId?"active":""}" data-filter="${y(_.sectionId)}" title="筛选大类「${y(_.parentName)}」及其全部子分组">
                    <i class="fa-solid fa-folder-open"></i> ${I(_.parentName)} (${_.uniqueCount})
                  </button>
                `:`
                  <button type="button" class="st-pw-filter-pill ${r.activeFilter===_.group.id?"active":""}" data-filter="${y(_.group.id)}">
                    ${I(_.group.name)} (${_.group.members.length})
                  </button>
                `).join(""):`
          <select class="text_pole st-pw-char-filter-select st-pw-group-filter-select ${g?"is-active-select":""}" title="按自定义大类或子分组筛选 User">
            <option value="all">按分组筛选 (${a.length})…</option>
            ${$.map(_=>{if(_.kind==="leaf")return`<option value="${y(_.group.id)}" ${r.activeFilter===_.group.id?"selected":""}>📁 ${I(_.group.name)} (${_.group.members.length})</option>`;const o=`<option value="${y(_.sectionId)}" ${r.activeFilter===_.sectionId?"selected":""}>📁 ${I(_.parentName)} · 全部 (${_.uniqueCount})</option>`,l=_.children.map(d=>`<option value="${y(d.group.id)}" ${r.activeFilter===d.group.id?"selected":""}>　├ 📂 ${I(d.childName)} (${d.group.members.length})</option>`).join("");return o+l}).join("")}
          </select>
        `})()}
      ${(e.length>0||a.length>0)&&n.length>0?`<button type="button" class="st-pw-filter-pill ${r.activeFilter==="ungrouped"?"active":""}" data-filter="ungrouped">未分组 (${n.length})</button>`:""}
    </div>
    ${u.length>0?`<div class="st-pw-dedup-notice">${I(u.join(" · "))}</div>`:""}
  `}function Xt(t,e,a=""){return`<details class="st-pw-action-menu st-pw-quiet-menu">
    <summary class="${a?"menu_button st-pw-mini-btn st-pw-primary-btn":"st-pw-quiet-icon"}" aria-label="${y(t)}" title="${y(t)}">${a||'<i class="fa-solid fa-ellipsis" aria-hidden="true"></i>'}</summary>
    <div class="st-pw-action-menu-items">${e}</div>
  </details>`}function Ls(t,e){const a=re(t),n=a.find(p=>p.kind==="parent"&&p.parentName===e),s=(p,u,m,b,f)=>`<button type="button" class="${f?"st-pw-move-parent-group-btn":"st-pw-move-group-btn"}"
      ${f?"data-parent-name":"data-group-name"}="${y(p)}" data-move-dir="${u}"
      aria-label="${y(m+" "+p)}" ${b?"":"disabled"}>${m}</button>`,i=({name:p,label:u,count:m,index:b,total:f,isTop:w,group:$,children:g})=>{const _=$?.isSameNameGroup?"fa-solid fa-user-group":"fa-regular fa-folder";return`<div class="st-pw-folder-section st-pw-reorder-unit" data-pw-order-name="${y(p)}">
      <div class="st-pw-folder-header">
        <button type="button" class="st-pw-folder-title-wrap st-pw-drag-group"
          title="拖动以调整顺序，也可用方向键" aria-label="${y("拖动 "+u)}">
          <span class="st-pw-drag-dots" aria-hidden="true">⠿</span><i class="${_} st-pw-folder-icon" aria-hidden="true"></i>
          <span class="st-pw-folder-name">${I(u)}</span>
          <span class="st-pw-folder-count">${m}</span>
          ${$?.isSameNameGroup?'<span class="st-pw-tiny-tag st-pw-samename-tag">同名</span>':""}
          ${g?`<span class="st-pw-tiny-tag">${g}子组</span>`:""}
        </button>
        <div class="st-pw-folder-actions">${Xt("移动分组："+u,s(p,"top","置顶",b>0,w)+s(p,"up","上移",b>0,w)+s(p,"down","下移",b<f-1,w)+(g&&w?`<button type="button" class="st-pw-open-reorder" data-order-parent="${y(p)}">调整子组顺序</button>`:""))}</div>
      </div>
    </div>`},c=n?n.children.map((p,u)=>i({name:p.group.name,label:p.childName,count:p.group.members.length,index:u,total:n.children.length,group:p.group,isTop:!1})):a.map((p,u)=>i({name:p.key,label:p.key,count:p.uniqueCount,index:u,total:a.length,group:p.kind==="leaf"?p.group:p.directGroup,children:p.children?.length,isTop:!0}));return`<section class="st-pw-reorder-body" aria-label="调整分组顺序" data-pw-order-parent="${y(n?.parentName||"")}">
    <header class="st-pw-reorder-head"><strong>${n?I(n.parentName)+" · 子组顺序":"调整分组顺序"}</strong>
      <button type="button" class="menu_button st-pw-mini-btn st-pw-primary-btn st-pw-finish-reorder">完成</button>
    </header>
    <div class="st-pw-reorder-rows">${c.join("")||'<p class="st-pw-muted-hint">还没有可调整的分组。</p>'}</div>
  </section>`}function Is(t){const e=t.querySelector(".st-pw-reorder-body"),a=e?.querySelector(".st-pw-reorder-rows");if(!a)return;const n=Array.from(a.children).filter(f=>f.hasAttribute("data-pw-order-name"));if(n.length<2)return;const s=e.dataset.pwOrderParent||"",i=(f,w,$)=>{const g=Y(),_=ve(g,!0),o=Ja(_,f.dataset.pwOrderName,w.dataset.pwOrderName,$,s);o.length===_.length&&o.some((l,d)=>l!==_[d])&&Ue(g,o)};let c=null,p=0;const u=()=>{if(!c)return;const f=a.getBoundingClientRect();if(c.x<f.left-20||c.x>f.right+20||c.y<f.top-24||c.y>f.bottom+24){c.target?.removeAttribute("data-pw-drop"),c.target=null;return}const w=n.filter(o=>o!==c.source),$=w.find(o=>o.getBoundingClientRect().bottom>=c.y)||w.at(-1);if(!$)return;const g=$.getBoundingClientRect(),_=c.y>(g.top+g.bottom)/2;$!==c.target&&c.target?.removeAttribute("data-pw-drop"),c.target=$,c.after=_,$.dataset.pwDrop=_?"after":"before"},m=()=>{if(!c||!a.isConnected||!c.moved){p=0;return}const f=a.getBoundingClientRect();if(c.x>=f.left-20&&c.x<=f.right+20&&c.y>=f.top-24&&c.y<=f.bottom+24){const w=Math.min(48,f.height/4);c.y<f.top+w?a.scrollTop-=8:c.y>f.bottom-w&&(a.scrollTop+=8),u()}p=requestAnimationFrame(m)},b=(f,w)=>{if(!c||f.pointerId!==c.id)return;w&&c.moved&&u();const $=c;c=null,cancelAnimationFrame(p),p=0,$.source.classList.remove("is-group-dragging"),$.target?.removeAttribute("data-pw-drop"),w&&$.moved&&$.target&&i($.source,$.target,$.after)};for(const[f,w]of n.entries()){const $=w.querySelector(".st-pw-drag-group");$.addEventListener("pointerdown",g=>{c||g.button!==0||!g.isPrimary||($.setPointerCapture(g.pointerId),c={id:g.pointerId,source:w,initial:g.clientY,x:g.clientX,y:g.clientY,moved:!1,target:null})}),$.addEventListener("pointermove",g=>{!c||g.pointerId!==c.id||(c.x=g.clientX,c.y=g.clientY,!c.moved&&Math.abs(c.y-c.initial)>=5&&(c.moved=!0,w.classList.add("is-group-dragging"),p=requestAnimationFrame(m)),c.moved&&u())}),$.addEventListener("pointerup",g=>b(g,!0)),$.addEventListener("pointercancel",g=>b(g,!1)),$.addEventListener("lostpointercapture",g=>b(g,!1)),$.addEventListener("keydown",g=>{const _=g.key==="ArrowUp"?n[f-1]:g.key==="ArrowDown"?n[f+1]:null;_&&(g.preventDefault(),g.stopPropagation(),i(w,_,g.key==="ArrowDown"),Array.from(t.querySelectorAll("[data-pw-order-name]")).find(o=>o.dataset.pwOrderName===w.dataset.pwOrderName)?.querySelector(".st-pw-drag-group")?.focus({preventScroll:!0}))})}}function xa(t,e){const a=t.sortBy||"default",n=t.viewMode||"standard";return`
    <div class="st-pw-list-prefs-bar">
      <select class="text_pole st-pw-sort-select" title="选择人设排序方式">
        <option value="default" ${a==="default"?"selected":""}>排序：默认</option>
        <option value="recent" ${a==="recent"?"selected":""}>排序：最近使用</option>
        <option value="duration" ${a==="duration"?"selected":""}>排序：聊天时长</option>
        <option value="chats" ${a==="chats"?"selected":""}>排序：聊天档数</option>
        <option value="fav" ${a==="fav"?"selected":""}>排序：收藏优先</option>
        <option value="name" ${a==="name"?"selected":""}>排序：名称 A-Z</option>
      </select>
      <div class="st-pw-view-seg" role="group" aria-label="列表视图切换">
        <button type="button" class="st-pw-view-seg-btn ${n==="standard"?"active":""}" data-view-mode="standard" title="标准卡片"><i class="fa-solid fa-bars"></i></button>
        <button type="button" class="st-pw-view-seg-btn ${n==="compact"?"active":""}" data-view-mode="compact" title="紧凑单行"><i class="fa-solid fa-grip-lines"></i></button>
        <button type="button" class="st-pw-view-seg-btn ${n==="grid"?"active":""}" data-view-mode="grid" title="头像宫格"><i class="fa-solid fa-border-all"></i></button>
      </div>
      <button type="button" class="menu_button st-pw-mini-btn ${e}" title="新建自定义分组">
        + 新建组
      </button>
    </div>
  `}function Ta({mode:t="inline",compact:e=!1,customGroups:a=[],searchId:n,charSelectId:s,hostChars:i,currentCharName:c,settings:p,sameNameBuckets:u=[]}){const m=t==="inline",b=m?"st-pw-inline-create-btn":"st-pw-modal-create-btn",f=m?"st-pw-inline-upload-btn":"st-pw-modal-upload-btn",w=m?"st-pw-inline-add-group-btn":"st-pw-add-group-btn";p.sortBy,p.viewMode;const $=Array.isArray(u)?u.length:0,g=`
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
      <input type="text" id="${y(n)}" class="text_pole st-pw-sidebar-search" placeholder="搜索人设、分组、世界书…" value="${y(r.searchQuery)}" autocomplete="off" />
      <button type="button" class="menu_button st-pw-mini-btn st-pw-toggle-multi-btn ${r.multiSelectMode?"is-active-mode":""}" title="开启多选模式，批量移入分组、绑卡、绑世界书、导出分享包或删除">
        ${r.multiSelectMode?`完成${r.multiSelectedIds.size>0?` (${r.multiSelectedIds.size})`:""}`:"多选"}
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
      <button type="button" class="menu_button st-pw-mini-btn st-pw-scan-history-btn" ${r.isScanningHistory?"disabled":""} title="扫描全部历史聊天存档的使用时长与场次">
        <i class="fa-solid fa-${r.isScanningHistory?"spinner fa-spin":"chart-simple"}"></i> ${r.isScanningHistory?I(r.scanProgressText||"扫描中…"):"扫描统计"}
      </button>
      <button type="button" class="menu_button st-pw-mini-btn st-pw-toggle-samename-btn ${p.autoGroupSameName?"is-active-mode":""}" title="开启后，名字相同的多个人设（≥2 个同名）将自动归为一组">
        <i class="fa-solid fa-user-group"></i> 同名成组${$>0?` (${$})`:""}
      </button>
      <button type="button" class="menu_button st-pw-mini-btn st-pw-fold-all-btn">全部收起</button>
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
      <select id="${y(s)}" class="text_pole st-pw-flex-select" title="选一个角色卡，把多个人设绑到它下面自动归为一组">
        <option value="">+ 按角色绑一组人设…</option>
        ${c?`<option value="${y(c)}">当前角色：${I(c)}</option>`:""}
        ${i.filter(d=>d.name!==c).map(d=>`<option value="${y(d.name)}">${I(d.name)}</option>`).join("")}
      </select>
    </div>
    </div>

    ${xa(p,w)}
  `;if(!e)return g;const _=g.indexOf('<div class="st-pw-inline-left-top">'),o=document.createElement("template");o.innerHTML=g.slice(_);const l=d=>o.content.querySelector(d)?.outerHTML||"";return g.slice(0,_)+`<div class="st-pw-compact-search">
      ${l(".st-pw-sidebar-search")}
      ${Xt("新建菜单",l("."+b)+l("."+f),'+ 新建 <i class="fa-solid fa-chevron-down" aria-hidden="true"></i>')}
    </div>
    <div class="st-pw-home-quick-actions">
      ${l(".st-pw-import-share-pack-btn")}
      ${l(".st-pw-toggle-multi-btn")}
      ${l(".st-pw-scan-history-btn")}
      ${Xt("整理人设",l(".st-pw-fold-all-btn")+l(".st-pw-sync-cloud-avatars-btn")+l(".st-pw-toggle-samename-btn")+l(".st-pw-sidebar-create-bar")+`<button type="button" class="st-pw-open-reorder" ${a.length?"":"disabled"}>调整分组顺序</button>`)}
    </div>
    `}function At({force:t=!1}={}){const e=document.querySelector("#stm_pw_wardrobe_modal");if(!e||e.classList.contains("st-pw-hidden")||!t&&document.activeElement&&e.contains(document.activeElement)&&(document.activeElement.tagName==="INPUT"||document.activeElement.tagName==="TEXTAREA"||document.activeElement.tagName==="SELECT")&&document.activeElement.type!=="checkbox")return;const a=Y(),n=et(),s=De(),i=ie(),c=It()?.name||"",{characterGroups:p,customGroups:u,ungroupedMembers:m,sameNameBuckets:b}=Vt(n),f=n.find(B=>B.isActive)||null,w=n.find(B=>B.avatarId===r.selectedAvatarId)||f||n[0]||null;if(w&&r.selectedAvatarId!==w.avatarId&&(r.selectedAvatarId=w.avatarId),r.activeFilter.startsWith("char:")&&!p.some(B=>B.id===r.activeFilter)&&(r.activeFilter="all"),r.activeFilter.startsWith("group:")&&!u.some(B=>B.id===r.activeFilter)&&(r.activeFilter="all"),r.activeFilter.startsWith("gparent:")){const B=r.activeFilter.slice(8);u.some(tt=>rt(tt.name).parent===B)||(r.activeFilter="all")}const $=r.searchQuery.trim().toLowerCase(),g=f?f.meta:null,_=g?g.extraWorldbooks.filter(B=>B.enabled&&B.name):[],o=g?g.traits.filter(B=>B.enabled&&String(B.content||"").trim()):[],l=e.classList.contains("stm-embedded-wardrobe"),d=l?r.inlineOptions:null,h=d?.detail,v=l&&(r.wardrobeDetailPage||!!h),S=l&&!h&&r.wardrobeReorderParent!==null;if(h){const{avatarId:B,name:tt,title:T,avatarUrl:j}=w??{};h.select(w?{avatarId:B,name:tt,title:T,avatarUrl:j}:null)}const E=l?xa(a,"st-pw-add-group-btn"):"",x=`
    <div class="st-pw-wardrobe-dialog" role="dialog" aria-modal="true">
      <div class="st-pw-modal-header">
        <div class="st-pw-header-left">
          ${l?"":'<span class="st-pw-modal-title">人设管理</span>'}
          <span class="st-pw-header-meta">当前生效：<strong>${I(f?f.name:"无")}</strong></span>
          ${f?.lorebook?`
                <span class="st-pw-header-divider">·</span>
                <span class="st-pw-header-meta">世界书：<strong>${I(f.lorebook)}</strong></span>
                <button type="button" class="menu_button st-pw-mini-btn st-pw-act-popup-book" data-book="${y(f.lorebook)}">条目</button>
                <button type="button" class="menu_button st-pw-mini-btn st-pw-act-jump-book" data-book="${y(f.lorebook)}">跳转</button>
              `:""}
          ${_.length||o.length?`<span class="st-pw-header-divider">·</span><span class="st-pw-header-meta">附加书 ${_.length} · 随身设定 ${o.length}</span>`:""}
        </div>
        <div class="st-pw-modal-header-actions">
          <button type="button" class="menu_button st-pw-mini-btn st-pw-preview-active-prompt-btn">生效预览</button>
          ${l?"":'<button type="button" class="menu_button st-pw-mini-btn st-pw-refresh-host-btn" title="同步列表"><i class="fa-solid fa-rotate"></i></button>'}
          <button type="button" class="menu_button st-pw-mini-btn st-pw-close-wardrobe-btn" title="关闭"><i class="fa-solid fa-xmark"></i> 关闭</button>
        </div>
      </div>

      <div class="st-pw-workbench ${v?"st-pw-show-detail":"st-pw-show-list"}${h?" st-pw-external-detail":""}"${r.desktopSidebarWidth?` style="--st-pw-sidebar-w:${r.desktopSidebarWidth}px"`:""}>
        <aside class="st-pw-sidebar" tabindex="-1" aria-label="人设列表">
          ${Ta({mode:"modal",compact:l,customGroups:u,searchId:"st_pw_search_input",charSelectId:"st_pw_create_char_group_select",hostChars:i,currentCharName:c,settings:a,sameNameBuckets:b})}

          ${Ea(n,p,u,m)}
          ${S?"":E}
          ${S?"":Ia(a,i,c,s)}

          <!-- 分组树列表：同一角色下绑的多个 User 自动归在一组，自定义组也自动归在一组 -->
          <div class="st-pw-persona-list is-view-${y(a.viewMode||"standard")}" ${S?"hidden":""}>
            ${ja(n,w?.avatarId,p,u,m,$,l)}
          </div>
          ${S?Ls(u,r.wardrobeReorderParent):""}
        </aside>

        <div class="st-pw-column-resize" role="separator" aria-label="调整人设列表宽度" aria-orientation="vertical" tabindex="0"></div>
        <main class="st-pw-detail-pane">
          ${l&&!h?'<button type="button" class="st-pw-detail-back"><i class="fa-solid fa-chevron-left" aria-hidden="true"></i> 人设衣柜</button>':""}
          ${w?h?"<div data-st-pw-inline-detail></div>":xs(w,s,i,c,a,!!d?.openAvatarRotation,l):'<div class="st-pw-empty-state">未选择 User</div>'}
        </main>
      </div>
    </div>
  `;if(e.childElementCount>0&&x===r.lastModalRenderedHtml)return;const L=e.querySelector(".st-pw-persona-list"),C=e.querySelector(".st-pw-detail-pane"),P=L?.clientHeight?L.scrollTop:r.savedModalListScrollTop,F=e.querySelector(".st-pw-reorder-rows")?.scrollTop||0,Q=C?C.scrollTop:r.savedModalDetailScrollTop;r.lastModalRenderedHtml=x,e.innerHTML=x,h&&e.querySelector("[data-st-pw-inline-detail]")?.append(h.element),Dt(e),Qe(e,w,n),Is(e),Ts(e),w&&d?.openAvatarRotation&&e.querySelector(".st-pw-avatar-rotation-btn")?.addEventListener("click",()=>d.openAvatarRotation(w.avatarId));const D=e.querySelector(".st-pw-persona-list"),N=e.querySelector(".st-pw-detail-pane"),J=e.querySelector(".st-pw-reorder-rows");J&&(J.scrollTop=F),D&&(D.clientHeight&&(D.scrollTop=P),D.addEventListener("scroll",()=>{r.savedModalListScrollTop=D.scrollTop},{passive:!0})),N&&(N.scrollTop=Q,N.addEventListener("scroll",()=>{r.savedModalDetailScrollTop=N.scrollTop},{passive:!0}))}function Pa(t,e,a){return`
    <div class="st-pw-batch-box">
      <div class="st-pw-batch-head">
        <span>勾选要归入「<strong>${I(e)}</strong>」的 User：</span>
        <button type="button" class="st-pw-link-btn st-pw-close-batch">完成</button>
      </div>
      <div class="st-pw-batch-list">
        ${a.map(n=>{const s=t==="character"?n.meta.boundCharacters.some(i=>i.toLowerCase()===e.toLowerCase()):qe(n.meta,e);return`
              <label class="st-pw-batch-item">
                <input type="checkbox" class="st-pw-batch-check" data-target-type="${y(t)}" data-target-name="${y(e)}" data-avatar-id="${y(n.avatarId)}" ${s?"checked":""} />
                <span>${I(n.name)}</span>
              </label>
            `}).join("")}
      </div>
    </div>
  `}function qa(t,e){const a=nt(t?.meta),n=(e.groups||[]).filter(s=>!a.includes(s));return`
    <div class="st-pw-char-chips-row st-pw-group-chips-row">
      ${a.length===0?'<span class="st-pw-muted" style="font-size:0.82rem;">未加入自定义分组</span>':a.map(s=>`
                  <span class="st-pw-char-chip st-pw-group-chip">
                    <span class="st-pw-group-chip-jump" data-group="${y(s)}" title="点击在左侧筛选该分组下的所有 User"><i class="fa-solid fa-folder" style="opacity:0.75;margin-right:3px;"></i>${I(s)}</span>
                    <button type="button" class="st-pw-chip-remove st-pw-group-chip-remove" data-group="${y(s)}" title="从分组「${y(s)}」移出">×</button>
                  </span>
                `).join("")}
      <select id="st_pw_detail_group" class="text_pole st-pw-char-add-select" title="将此 User 加入自定义分组（支持同时属于多个分组）">
        <option value="">+ 加入自定义分组…</option>
        ${n.map(s=>`<option value="add:${y(s)}">加入分组：${I(s)}</option>`).join("")}
        <option value="__new__">+ 新建自定义分组…</option>
        ${a.length>=2?`<option value="__clear_all__">— 清空所属分组 (${a.length}) —</option>`:""}
      </select>
    </div>
  `}function Tt({mode:t="create_group",targetName:e="",presetParent:a="",preselectedIds:n=[],draftParent:s=void 0,draftCustomParent:i="",draftGroupName:c=void 0,onSaved:p=null}={}){const u=Y(),m=lt(et(),u.sortBy||"default"),b=String(e||"").trim(),f=String(a||"").split("/")[0].trim(),w=t==="create_group",$=t==="edit_group",g=t==="edit_group_meta",_=t==="edit_character",o=w||$||g,l=rt(b),d=ns(u).filter(k=>w?!0:l.isSubgroup||k!==b);f&&!d.includes(f)&&d.unshift(f),l.isSubgroup&&l.parent&&!d.includes(l.parent)&&d.unshift(l.parent);const h=s!==void 0?String(s):w?f:l.isSubgroup?l.parent:"",v=String(i||""),S=c!==void 0?String(c):w?"":l.isSubgroup?l.child:l.fullName,E=_e(m),x=new Set(n.filter(Boolean));if(($||g)&&b){const k=(l.isSubgroup?l.child:l.fullName).toLowerCase();for(const q of m)(qe(q.meta,b)||u.autoGroupSameName&&Ge(q.name).toLowerCase()===k)&&x.add(q.avatarId)}else if(_&&b){const k=b.toLowerCase();for(const q of m)q.meta.boundCharacters.some(X=>X.toLowerCase()===k)&&x.add(q.avatarId)}const L=new Set(x);let C="",P="all",F="",Q=[],D=document.querySelector("#st_pw_group_member_modal");D||(D=document.createElement("div"),D.id="st_pw_group_member_modal",D.className="st-pw-modal-backdrop st-pw-group-picker-backdrop",document.body.appendChild(D)),Ht(D),D.classList.remove("st-pw-hidden");const N=w?"新建分组并选择成员":g?`编辑分组「${b}」`:_?`管理角色「${b}」绑定的 User`:`编辑分组「${b}」与成员`,J=m.filter(k=>nt(k.meta).length===0).length,B=m.filter(k=>k.meta.favorite).length,tt=h==="__custom_parent__",T=!w&&l.isSubgroup?`上级大类：无（移出「${I(l.parent)}」，恢复为一级分组）`:"上级大类：无（作为一级独立分组）";D.innerHTML=`
    <div class="st-pw-group-picker-dialog ${g?"st-pw-gp-meta-only-dialog":""}" role="dialog" aria-modal="true" aria-label="${y(N)}">
      <div class="st-pw-modal-header">
        <div class="st-pw-header-left">
          <span class="st-pw-modal-title">${I(N)}</span>
        </div>
        <div class="st-pw-modal-header-actions">
          <button type="button" class="menu_button st-pw-mini-btn st-pw-gp-close-btn" title="关闭"><i class="fa-solid fa-xmark"></i> 关闭</button>
        </div>
      </div>

      <div class="st-pw-gp-controls">
        ${o?`
              <div class="st-pw-gp-name-wrap">
                <div class="st-pw-gp-field-head">
                  <span class="st-pw-gp-field-label">所属上级大类</span>
                  <button type="button" class="st-pw-link-btn st-pw-gp-quick-new-parent" title="创建一个新的上级大类文件夹并将当前分组放进去">+ 新建大类</button>
                </div>
                <div class="st-pw-gp-parent-row">
                  <select id="st_pw_gp_parent_select" class="text_pole st-pw-gp-parent-select" title="选择已有上级大类、新建上级大类，或设为一级独立分组">
                    <option value="" ${h?"":"selected"}>${T}</option>
                    ${d.map(k=>`<option value="${y(k)}" ${h===k?"selected":""}>📁 归入大类：${I(k)}</option>`).join("")}
                    <option value="__custom_parent__" ${tt?"selected":""}>+ 新建上级大类…</option>
                  </select>
                  <input type="text" id="st_pw_gp_custom_parent" class="text_pole st-pw-gp-custom-parent ${tt?"":"st-pw-hidden"}" placeholder="输入新大类名称（如：古风）…" value="${y(v)}" autocomplete="off" />
                </div>
                <div class="st-pw-gp-field-head">
                  <span class="st-pw-gp-field-label">分组名称</span>
                  <span class="st-pw-gp-path-preview"></span>
                </div>
                <input type="text" id="st_pw_gp_group_name" class="text_pole st-pw-gp-name-input" placeholder="${h&&!tt?`在「${y(h)}」下输入子分组名称…`:"输入组名（也可直接写 大类/子组，如：古风/仙侠）…"}" value="${y(S)}" autocomplete="off" />
                <div class="st-pw-gp-name-err st-pw-hidden">请先填写分组名称</div>
                ${!g&&E.length>0?`
                      <div class="st-pw-gp-samename-bar">
                        <div class="st-pw-gp-samename-head">
                          <span><i class="fa-solid fa-user-group"></i> 发现同名 User（点名字一键填组名并勾选全部同名成员）：</span>
                          <button type="button" class="st-pw-link-btn st-pw-gp-auto-all-samename" title="将所有 ≥2 个同名的 User 直接按名字各自创建并保存为分组">一键全部按同名建组 (${E.length}组)</button>
                        </div>
                        <div class="st-pw-gp-samename-chips">
                          ${E.map(k=>`
                                <button type="button" class="st-pw-filter-pill st-pw-gp-samename-chip" data-samename="${y(k.name)}" title="填入组名「${y(k.name)}」并自动勾选这 ${k.members.length} 个同名 User">
                                  ${I(k.name)} (${k.members.length})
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
                  <button type="button" class="st-pw-filter-pill" data-gp-tab="checked">已选 (<span class="st-pw-gp-tab-checked-num">${L.size}</span>)</button>
                  <button type="button" class="st-pw-filter-pill" data-gp-tab="ungrouped">未分组 (${J})</button>
                  ${B>0?`<button type="button" class="st-pw-filter-pill" data-gp-tab="fav">收藏 (${B})</button>`:""}
                </div>
                <div class="st-pw-gp-batch-btns">
                  <button type="button" class="menu_button st-pw-mini-btn st-pw-gp-select-visible">全选当前</button>
                  <button type="button" class="menu_button st-pw-mini-btn st-pw-gp-clear-visible">取消当前</button>
                </div>
              </div>

              <div class="st-pw-gp-subhint">
                ${_?"默认多选：点击整行即可勾选/取消绑定到此角色（支持 Shift 连选）":"默认多选：点击整行即可勾选，同一个 User 可同时放进多个分组（不会从原分组移出）"}
              </div>
            `}
      </div>

      ${g?"":'<div class="st-pw-gp-list"></div>'}

      <div class="st-pw-gp-footer">
        ${g?`
              <button type="button" class="st-pw-link-btn st-pw-gp-switch-members" title="展开成员列表，顺便批量勾选或移出组内 User">
                <i class="fa-solid fa-user-plus"></i> 顺便增减组内 User (${L.size})
              </button>
            `:`<span class="st-pw-gp-selected-summary">当前已勾选 <strong class="st-pw-gp-count-num">${L.size}</strong> 个 User</span>`}
        <div class="st-pw-gp-footer-btns">
          <button type="button" class="menu_button st-pw-gp-cancel-btn">取消</button>
          <button type="button" class="menu_button st-pw-primary-btn st-pw-gp-confirm-btn"></button>
        </div>
      </div>
    </div>
  `;const j=D.querySelector(".st-pw-gp-list"),K=D.querySelector("#st_pw_gp_parent_select"),z=D.querySelector("#st_pw_gp_custom_parent"),$t=D.querySelector(".st-pw-gp-quick-new-parent"),wt=D.querySelector(".st-pw-gp-path-preview"),at=D.querySelector("#st_pw_gp_group_name"),A=D.querySelector(".st-pw-gp-name-err"),O=D.querySelector("#st_pw_gp_search"),G=D.querySelector(".st-pw-gp-search-clear"),W=D.querySelector(".st-pw-gp-confirm-btn");function st(){if(!wt)return;let k="";K&&(K.value==="__custom_parent__"?k=String(z?.value||"").replaceAll("/","·").trim():k=String(K.value||"").trim());const q=String(at?.value||"").trim();if(K?.value==="__custom_parent__"&&!k){wt.textContent=`待输入新大类名称 ▸ 📂 ${q.replaceAll("/","·")||"子分组"}`;return}if(k){wt.textContent=`保存后：📁 ${k} / 📂 ${q.replaceAll("/","·")||"子分组"}`;return}if(q.includes("/")){const X=rt(q);if(X.isSubgroup){wt.textContent=`保存后：📁 ${X.parent} / 📂 ${X.child}`;return}}wt.textContent=`保存后：📁 ${q||"未命名"}（一级分组）`}K?.addEventListener("change",()=>{const k=K.value==="__custom_parent__";z?.classList.toggle("st-pw-hidden",!k),z?.classList.remove("st-pw-input-invalid"),A?.classList.add("st-pw-hidden"),st(),k?z?.focus():at&&(at.placeholder=K.value?`在「${K.value}」下输入子分组名称…`:"输入组名（也可直接写 大类/子组，如：古风/仙侠）…",at.focus())}),$t?.addEventListener("click",()=>{K&&(K.value="__custom_parent__",z?.classList.remove("st-pw-hidden"),z?.classList.remove("st-pw-input-invalid"),st(),z?.focus())}),z?.addEventListener("input",()=>{z.classList.remove("st-pw-input-invalid"),A?.classList.add("st-pw-hidden"),st()}),z?.addEventListener("keydown",k=>{k.key==="Enter"&&(k.preventDefault(),at&&!at.value.trim()?at.focus():W?.click())}),D.querySelectorAll(".st-pw-gp-samename-chip[data-samename]").forEach(k=>{k.addEventListener("click",()=>{const q=k.getAttribute("data-samename")||"";if(!q)return;const X=E.find(bt=>bt.keyLower===q.toLowerCase());if(at&&(at.value=q,at.classList.remove("st-pw-input-invalid"),A?.classList.add("st-pw-hidden"),st()),X){L.clear();for(const bt of X.members)L.add(bt.avatarId);pt()}})}),D.querySelector(".st-pw-gp-auto-all-samename")?.addEventListener("click",()=>{u.autoGroupSameName=!0;const{groupCount:k,memberCount:q}=bs(m),X=document.querySelector("#st_pw_auto_group_samename");X&&(X.checked=!0),qt(),R(),k>0&&globalThis.toastr?.success?.(`已按同名自动创建/归并 ${k} 个分组（共整理 ${q} 个同名 User）`)}),D.querySelector(".st-pw-gp-switch-members")?.addEventListener("click",()=>{Tt({mode:"edit_group",targetName:b,draftParent:K?K.value:"",draftCustomParent:z?z.value:"",draftGroupName:at?at.value:S,onSaved:p})});function ct(){if(K?.value==="__custom_parent__"&&!String(z?.value||"").replaceAll("/","·").trim())return A&&(A.textContent="请先输入新上级大类名称（若不需要大类，可将下拉框切回「无」）",A.classList.remove("st-pw-hidden")),z?.classList.add("st-pw-input-invalid"),z?.focus(),globalThis.toastr?.warning?.("请先输入新上级大类名称"),null;const k=String(at?.value||"").trim();if(!k)return A&&(A.textContent="请先填写分组名称",A.classList.remove("st-pw-hidden")),at?.classList.add("st-pw-input-invalid"),at?.focus(),globalThis.toastr?.warning?.("请先输入分组名称"),null;let q="";K&&(K.value==="__custom_parent__"?q=String(z?.value||"").replaceAll("/","·").trim():q=String(K.value||"").trim());const X=q?`${q}/${k.replaceAll("/","·").trim()}`:k;return Lt(X)||null}function it(){const k=C.trim().toLowerCase();return m.filter(q=>P==="checked"&&!L.has(q.avatarId)||P==="ungrouped"&&nt(q.meta).length>0||P==="fav"&&!q.meta.favorite?!1:mt(q,k))}function gt(){const k=L.size;D.querySelectorAll(".st-pw-gp-count-num, .st-pw-gp-tab-checked-num").forEach(q=>{q.textContent=String(k)}),D.querySelectorAll("[data-gp-tab]").forEach(q=>{q.classList.toggle("active",q.getAttribute("data-gp-tab")===P)}),W&&(w?W.innerHTML=k>0?`<i class="fa-solid fa-check"></i> 创建并加入 (${k})`:'<i class="fa-solid fa-folder-plus"></i> 创建空分组':g?W.innerHTML='<i class="fa-solid fa-check"></i> 保存修改':$?W.innerHTML=`<i class="fa-solid fa-check"></i> 保存修改 (${k})`:W.innerHTML=`<i class="fa-solid fa-check"></i> 保存成员 (${k})`)}function pt(){if(gt(),!j)return;const k=it();if(Q=k.map(q=>q.avatarId),k.length===0){j.innerHTML=`<div class="st-pw-empty-state">${C.trim()?"没有匹配当前搜索词的 User，试试换个关键词":P==="checked"?"暂未勾选任何 User，切回「全部」点击任意行即可多选":"当前筛选下暂无 User"}</div>`;return}j.innerHTML=k.map(q=>{const X=L.has(q.avatarId),bt=Rt(q.avatarId),ht=nt(q.meta),_t=$&&b?ht.filter(we=>we!==b):ht,Mt=_t.slice(0,2),Nt=_t.length-Mt.length,te=Mt.map(we=>`<span class="st-pw-tiny-tag">${$?`也在:${I(we)}`:I(we)}</span>`).join("")+(Nt>0?`<span class="st-pw-tiny-tag" title="${y(_t.join(" / "))}">+${Nt}组</span>`:""),Bt=q.meta.boundCharacters?.length||0,fe=[];return fe.push(q.lorebook?`<span class="st-pw-item-book">${I(q.lorebook)}</span>`:'<span class="st-pw-muted">未绑书</span>'),Bt>0&&fe.push(`<span>· 绑${Bt}卡${Bt===1?`(${I(q.meta.boundCharacters[0])})`:""}</span>`),q.meta.tags?.length&&fe.push(`<span class="st-pw-muted">· #${I(q.meta.tags.slice(0,2).join(" #"))}</span>`),`
          <div class="st-pw-gp-item ${X?"is-checked":""}" data-avatar-id="${y(q.avatarId)}">
            <input type="checkbox" class="st-pw-gp-check" data-avatar-id="${y(q.avatarId)}" ${X?"checked":""} aria-label="勾选 ${y(q.name)}" />
            <img class="st-pw-item-avatar st-pw-gp-avatar b-loaded loaded" src="${y(q.avatarUrl)}" data-real-src="${y(q.avatarUrl)}" data-no-lazy="1" data-loaded="true" data-avatar-id="${y(q.avatarId)}" data-fallback-src="${y(bt)}" decoding="async" alt="" />
            <div class="st-pw-item-main">
              <div class="st-pw-item-title-line">
                <span class="st-pw-item-name">${I(q.name)}</span>
                ${q.isActive?'<span class="st-pw-tiny-tag">当前</span>':""}
                ${te}
              </div>
              <div class="st-pw-item-sub-line">
                ${fe.join(" ")}
              </div>
            </div>
          </div>
        `}).join(""),Dt(j)}function Zt(k,q,X=!1){if(!k||!j)return;const bt=typeof q=="boolean"?q:!L.has(k);if(X&&F&&F!==k){const ht=Q.indexOf(F),_t=Q.indexOf(k);if(ht!==-1&&_t!==-1){const[Mt,Nt]=ht<_t?[ht,_t]:[_t,ht];for(let te=Mt;te<=Nt;te++){const Bt=Q[te];bt?L.add(Bt):L.delete(Bt)}}else bt?L.add(k):L.delete(k)}else bt?L.add(k):L.delete(k);if(F=k,P==="checked"&&!bt){const ht=j.scrollTop;pt(),j.scrollTop=ht;return}j.querySelectorAll(".st-pw-gp-item").forEach(ht=>{const _t=ht.getAttribute("data-avatar-id"),Mt=L.has(_t);ht.classList.toggle("is-checked",Mt);const Nt=ht.querySelector(".st-pw-gp-check");Nt&&Nt.checked!==Mt&&(Nt.checked=Mt)}),gt()}const qt=()=>{D.classList.add("st-pw-hidden")};D.querySelector(".st-pw-gp-close-btn")?.addEventListener("click",qt),D.querySelector(".st-pw-gp-cancel-btn")?.addEventListener("click",qt),at?.addEventListener("input",()=>{A?.classList.add("st-pw-hidden"),at.classList.remove("st-pw-input-invalid"),st()}),at?.addEventListener("keydown",k=>{k.key==="Enter"&&(k.preventDefault(),w&&L.size===0&&O?O.focus():W?.click())});let Le=!1;O?.addEventListener("compositionstart",()=>{Le=!0}),O?.addEventListener("compositionend",k=>{Le=!1,C=k.target.value||"",G?.classList.toggle("st-pw-hidden",!C),j&&(j.scrollTop=0),pt()}),O?.addEventListener("input",k=>{C=k.target.value||"",G?.classList.toggle("st-pw-hidden",!C),!Le&&(j&&(j.scrollTop=0),pt())}),G?.addEventListener("click",()=>{C="",O&&(O.value="",O.focus()),G.classList.add("st-pw-hidden"),j&&(j.scrollTop=0),pt()}),D.querySelectorAll("[data-gp-tab]").forEach(k=>{k.addEventListener("click",()=>{const q=k.getAttribute("data-gp-tab")||"all";P!==q&&(P=q,j&&(j.scrollTop=0),pt())})}),D.querySelector(".st-pw-gp-select-visible")?.addEventListener("click",()=>{if(j){for(const k of Q)L.add(k);j.querySelectorAll(".st-pw-gp-item").forEach(k=>{k.classList.add("is-checked");const q=k.querySelector(".st-pw-gp-check");q&&(q.checked=!0)}),gt()}}),D.querySelector(".st-pw-gp-clear-visible")?.addEventListener("click",()=>{if(j){for(const k of Q)L.delete(k);if(P==="checked"){pt();return}j.querySelectorAll(".st-pw-gp-item").forEach(k=>{k.classList.remove("is-checked");const q=k.querySelector(".st-pw-gp-check");q&&(q.checked=!1)}),gt()}}),j?.addEventListener("click",k=>{const q=k.target.closest(".st-pw-gp-item");if(!q)return;const X=q.getAttribute("data-avatar-id");X&&(k.target.classList.contains("st-pw-gp-check")?Zt(X,k.target.checked,!!k.shiftKey):(k.preventDefault(),Zt(X,!L.has(X),!!k.shiftKey)))}),W?.addEventListener("click",async()=>{if(w){const k=ct();if(!k)return;u.groups.includes(k)||u.groups.push(k);for(const X of L)zt(ot(X),k);const q=rt(k);if(Array.isArray(u.excludedAutoSameNames)){const X=new Set([k.toLowerCase(),(q.child||q.fullName).toLowerCase()]);u.excludedAutoSameNames=u.excludedAutoSameNames.filter(bt=>!X.has(String(bt||"").trim().toLowerCase()))}r.batchAssignTarget=null,q.isSubgroup&&r.collapsedSections.delete(`gparent:${q.parent}`),r.collapsedSections.delete(`group:${k}`),yt(),U(),M(),qt(),R(),p?.(k,[...L]),globalThis.toastr?.success?.(L.size>0?`已创建分组「${k}」并加入 ${L.size} 个 User`:`已创建分组「${k}」`);return}if(g&&b){const k=ct();if(!k)return;if(k===b){qt();return}Pe(new Map([[b,k]]));const q=rt(k);r.batchAssignTarget=null,yt(),U(),M(),qt(),R(),p?.(k,[...L]),globalThis.toastr?.success?.(!l.isSubgroup&&q.isSubgroup?`已将「${b}」归入大类「${q.parent}」`:l.isSubgroup&&!q.isSubgroup?`已将「${k}」移出大类，恢复为一级分组`:`已更新分组为「${k}」`);return}if($&&b){const k=ct();if(!k)return;k!==b?Pe(new Map([[b,k]])):u.groups.includes(k)||u.groups.push(k);for(const X of m){const bt=ot(X.avatarId),ht=x.has(X.avatarId);L.has(X.avatarId)?zt(bt,k):(k===b||ht)&&ne(bt,k)}const q=rt(k);r.batchAssignTarget=null,q.isSubgroup&&r.collapsedSections.delete(`gparent:${q.parent}`),r.collapsedSections.delete(`group:${k}`),yt(),U(),M(),qt(),R(),p?.(k,[...L]),globalThis.toastr?.success?.(`已保存分组「${k}」（共 ${L.size} 人）`);return}if(_&&b){W.disabled=!0;for(const k of m){const q=x.has(k.avatarId),X=L.has(k.avatarId);!q&&X?await Et(k.avatarId,b,{skipRefresh:!0}):q&&!X&&await Yt(k.avatarId,b,{skipRefresh:!0})}r.batchAssignTarget=null,r.collapsedSections.delete(`char:${b}`),yt(),U(),M(),qt(),R(),p?.(b,[...L]),globalThis.toastr?.success?.(`已更新角色「${b}」绑定的 User（共 ${L.size} 人）`)}}),st(),pt(),requestAnimationFrame(()=>{tt&&z?z.focus({preventScroll:!0}):(w||g)&&at?at.focus({preventScroll:!0}):O&&O.focus({preventScroll:!0})})}function Es(t){const e=String(t||"").trim();if(!e)return;const a=et(),{customGroups:n}=Vt(a),s=new Map;for(const o of n){const l=rt(o.name);l.isSubgroup&&s.set(l.parent,(s.get(l.parent)||0)+1)}const i=n.filter(o=>{const l=rt(o.name);return l.isSubgroup&&l.parent===e}),c=n.filter(o=>!rt(o.name).isSubgroup&&o.name!==e&&!(s.get(o.name)>0)),p=[...i.map(o=>({fullName:o.name,displayName:rt(o.name).child,memberCount:o.members.length,wasChild:!0})),...c.map(o=>({fullName:o.name,displayName:o.name,memberCount:o.members.length,wasChild:!1}))],u=new Set(i.map(o=>o.name));let m=document.querySelector("#st_pw_group_member_modal");m||(m=document.createElement("div"),m.id="st_pw_group_member_modal",m.className="st-pw-modal-backdrop st-pw-group-picker-backdrop",document.body.appendChild(m)),Ht(m),m.classList.remove("st-pw-hidden");const b=`编辑大类文件夹「${e}」`;m.innerHTML=`
    <div class="st-pw-group-picker-dialog" role="dialog" aria-modal="true" aria-label="${y(b)}">
      <div class="st-pw-modal-header">
        <div class="st-pw-header-left">
          <span class="st-pw-modal-title">${I(b)}</span>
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
        ${p.length===0?'<div class="st-pw-empty-state">暂无可调整的子分组或独立分组</div>':p.map(o=>{const l=u.has(o.fullName);return`
                    <div class="st-pw-gp-item ${l?"is-checked":""}" data-folder-name="${y(o.fullName)}">
                      <input type="checkbox" class="st-pw-gp-check" data-folder-name="${y(o.fullName)}" ${l?"checked":""} />
                      <div class="st-pw-item-main">
                        <div class="st-pw-item-title-line">
                          <i class="fa-${o.wasChild?"solid fa-folder-tree":"regular fa-folder"}" style="opacity:0.8;"></i>
                          <span class="st-pw-item-name">${I(o.displayName)}</span>
                          <span class="st-pw-tiny-tag">${o.memberCount} 人</span>
                          <span class="st-pw-tiny-tag">${o.wasChild?"当前子组":"独立分组"}</span>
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
  `;const f=()=>m.classList.add("st-pw-hidden");m.querySelector(".st-pw-gp-close-btn")?.addEventListener("click",f),m.querySelector(".st-pw-gp-cancel-btn")?.addEventListener("click",f);const w=m.querySelector("#st_pw_parent_edit_name"),$=m.querySelector(".st-pw-gp-name-err"),g=m.querySelector(".st-pw-gp-list"),_=m.querySelector(".st-pw-gp-count-num");w?.addEventListener("input",()=>{w.classList.remove("st-pw-input-invalid"),$?.classList.add("st-pw-hidden")}),g?.addEventListener("click",o=>{const l=o.target.closest(".st-pw-gp-item");if(!l)return;const d=l.getAttribute("data-folder-name");if(!d)return;const h=o.target.classList.contains("st-pw-gp-check")?o.target.checked:!u.has(d);o.target.classList.contains("st-pw-gp-check")||o.preventDefault(),h?u.add(d):u.delete(d),l.classList.toggle("is-checked",h);const v=l.querySelector(".st-pw-gp-check");v&&(v.checked=h),_&&(_.textContent=String(u.size))}),m.querySelector(".st-pw-gp-confirm-btn")?.addEventListener("click",()=>{const o=String(w?.value||"").replaceAll("/","·").trim();if(!o){$?.classList.remove("st-pw-hidden"),w?.classList.add("st-pw-input-invalid"),w?.focus(),globalThis.toastr?.warning?.("请填写大类名称");return}const l=new Map;if(o!==e){const d=Y();((d.groups||[]).includes(e)||Object.values(d.profiles||{}).some(h=>nt(h).includes(e)))&&l.set(e,o)}for(const d of p){const h=u.has(d.fullName);if(d.wasChild){const v=h?`${o}/${d.displayName}`:d.displayName;v!==d.fullName&&l.set(d.fullName,v)}else h&&l.set(d.fullName,`${o}/${d.displayName}`)}l.size>0&&Pe(l),r.activeFilter===`gparent:${e}`&&(r.activeFilter=u.size>0?`gparent:${o}`:"all"),r.collapsedSections.delete(`gparent:${o}`),yt(),U(),M(),f(),R(),globalThis.toastr?.success?.(`已保存大类「${o}」（共 ${u.size} 个子分组）`)}),requestAnimationFrame(()=>{w?.focus({preventScroll:!0})})}function Pt(t,e,a=""){const n=jt(t);return`
    <button type="button" class="st-pw-right-block-toggle" data-block-id="${y(t)}" title="点击折叠或展开此栏（自动记住折叠状态）">
      <i class="fa-solid fa-chevron-${n?"right":"down"} st-pw-folder-arrow"></i>
      <span class="st-pw-block-title">${I(e)}</span>
      ${n&&a?`<span class="st-pw-block-summary-pill">${I(a)}</span>`:""}
    </button>
  `}function Ma(t,e,a=""){const n=Array.isArray(t?.meta?.boundCharacters)?t.meta.boundCharacters:[],s=String(a||"").toLowerCase(),i=[...n].sort((b,f)=>{const w=s&&b.toLowerCase()===s,$=s&&f.toLowerCase()===s;return w!==$?w?-1:1:0}),c=i.length,p=r.expandedBoundCharsForAvatar.has(t.avatarId),u=c>xe&&!p,m=u?i.slice(0,xe):i;return`
    <div class="st-pw-char-chips-row">
      ${c===0?'<span class="st-pw-muted" style="font-size:0.82rem;">未绑定角色</span>':m.map(b=>`
                  <span class="st-pw-char-chip">
                    <span class="st-pw-char-chip-jump" data-char="${y(b)}" title="点击在左侧筛选该角色组下的所有 User">${I(b)}</span>
                    <button type="button" class="st-pw-chip-remove" data-char="${y(b)}" title="移出该角色组">×</button>
                  </span>
                `).join("")}
      ${c>xe?`
            <button type="button" class="menu_button st-pw-mini-btn st-pw-toggle-all-bound-chars" data-avatar-id="${y(t.avatarId)}">
              ${u?`展开全部 ${c} 个 ▾`:`收起 (${c}) ▴`}
            </button>
          `:""}
      ${c>=2?`
            <button type="button" class="menu_button st-pw-mini-btn st-pw-clear-persona-chars-btn" data-avatar-id="${y(t.avatarId)}" title="一键清空此 User 绑定的全部角色卡">
              清空绑定 (${c})
            </button>
          `:""}
      <select id="st_pw_bind_char_select" class="text_pole st-pw-char-add-select">
        <option value="">+ 选择角色卡加入该角色组…</option>
        ${e.map(b=>`<option value="${y(b.name)}">${I(b.name)}</option>`).join("")}
        <option value="__custom__">手动输入角色名…</option>
      </select>
    </div>
  `}function Na(t,e=jt("right:stats")){const a=Ut(t.avatarId),n=`${a.charCount}角 · ${a.chatCount}档 · ${Me(a.durationMs)}`;return`
    <div class="st-pw-block ${e?"is-block-collapsed":""}">
      <div class="st-pw-block-header">
        ${Pt("right:stats","使用足迹统计",n)}
        <div class="st-pw-inline-header-btns">

          ${!e&&a.byCharacter.length>0?`
                <button type="button" class="menu_button st-pw-mini-btn st-pw-toggle-stats-detail-btn">
                  ${r.showStatsDetail?"收起明细":"角色明细"}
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
                <strong class="st-pw-stat-val">${I(Ne(a.durationMs))}</strong>
              </div>
            </div>

            ${r.showStatsDetail&&a.byCharacter.length>0?`
                  <div class="st-pw-compact-rows">
                    ${a.byCharacter.map(s=>`
                          <div class="st-pw-compact-row">
                            <span class="st-pw-row-main-text"><strong>${I(s.charName)}</strong></span>
                            <span class="st-pw-muted" style="font-size:0.8rem;">${s.chatCount} 个档 · ${s.userMsgs+s.aiMsgs} 条消息 · ${I(Ne(s.durationMs))}</span>
                          </div>
                        `).join("")}
                  </div>
                `:""}
          `}
    </div>
  `}function Ua(t,e=jt("right:presets")){const a=t.meta,n=Array.isArray(a.presets)?a.presets:[];return`
    <div class="st-pw-block ${e?"is-block-collapsed":""}">
      <div class="st-pw-block-header">
        ${Pt("right:presets",`变体与状态快照 (${n.length})`,`${n.length} 套快照`)}
        ${e?"":`        <div class="st-pw-inline-header-btns">
          <button type="button" class="menu_button st-pw-mini-btn st-pw-save-preset-btn" title="将当前人设描述、主世界书及条目开关、附加书与随身设定保存为一套状态快照">
            + 存快照
          </button>
          <button type="button" class="menu_button st-pw-mini-btn st-pw-clone-variant-btn" title="完整克隆此 User（连带头像、描述、世界书、随身设定、所属角色组/自定义组及快照）">
            <i class="fa-solid fa-copy"></i> 克隆变体
          </button>
        </div>`}
      </div>
      ${e?"":n.length===0?'<div class="st-pw-muted-hint">可保存多套「人设描述 + 主世界书条目开关 + 附加书 + 随身设定」状态快照（如日常态/战斗态/IF线）。</div>':`
              <div class="st-pw-compact-rows">
                ${n.map(s=>{const i=a.activePresetId===s.id,c=Array.isArray(s.extraWorldbooks)?s.extraWorldbooks.filter(b=>b.enabled).length:0,p=Array.isArray(s.traits)?s.traits.filter(b=>b.enabled).length:0,u=s.primaryEntryStates&&typeof s.primaryEntryStates=="object"?Object.values(s.primaryEntryStates).filter(b=>b&&!b.disable).length:null,m=[s.lorebook?`${s.lorebook}${u!==null?`(${u}条开)`:""}`:"无主书"];return c&&m.push(`+${c}书`),p&&m.push(`${p}设定`),m.push(`${String(s.description||"").length}字`),`
                      <div class="st-pw-compact-row ${i?"is-active-preset":""}" data-preset-id="${y(s.id)}">
                        <span class="st-pw-mode-tag ${i?"is-constant":"is-keyword"} st-pw-apply-preset-btn" data-preset-id="${y(s.id)}" title="点击切换到此状态快照">
                          <span class="st-pw-dot"></span>${i?"当前快照":"快照"}
                        </span>
                        <span class="st-pw-row-main-text st-pw-apply-preset-btn" data-preset-id="${y(s.id)}" title="点击切换到此状态快照">
                          <strong>${I(s.name)}</strong>
                          <small class="st-pw-muted"> · ${I(m.join(" · "))}</small>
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
  `}function xs(t,e,a,n,s,i=!1,c=!1){const p=t.meta,u=['<option value="">— 未绑定 —</option>',...e.map(C=>`<option value="${y(C)}" ${t.lorebook===C?"selected":""}>${I(C)}</option>`)].join(""),m=n&&p.boundCharacters.some(C=>C.toLowerCase()===n.toLowerCase()),b=a.filter(C=>!p.boundCharacters.some(P=>P.toLowerCase()===C.name.toLowerCase())),f=C=>c?!r.wardrobeExpandedBlocks?.has(C):jt(C),w=f("right:binding"),$=f("right:worldbooks"),g=f("right:traits"),_=jt("right:desc"),o=p.extraWorldbooks.filter(C=>C.enabled).length,l=p.traits.filter(C=>C.enabled).length,d=c&&r.wardrobeDraft?.id===t.avatarId?r.wardrobeDraft:null,h=!!d?.noteTab,v=d?.desc??t.description??"",S=d?.note??p.note??"",E=`<section class="st-pw-profile-editor" data-persona="${y(t.avatarId)}">
    <div class="st-pw-profile-editor-top">
      <div class="st-pw-editor-tabs" role="group" aria-label="编辑内容">
        <button type="button" data-st-pw-editor-tab="description" aria-pressed="${!h}">人设描述</button>
        <button type="button" data-st-pw-editor-tab="note" aria-pressed="${h}">私密备注</button>
      </div>
      <button type="button" id="st_pw_save_base_desc_btn" class="menu_button st-pw-mini-btn">保存</button>
    </div>
    <textarea id="st_pw_base_description" class="text_pole" rows="6" aria-label="人设描述" placeholder="发送给 AI 的基础人设描述…" ${h?"hidden":""}>${I(v)}</textarea>
    <textarea id="st_pw_private_note" class="text_pole" rows="6" aria-label="私密备注" placeholder="仅自己可见，不发给 AI…" ${h?"":"hidden"}>${I(S)}</textarea>
  </section>`,x=c?`<button type="button" class="st-pw-change-avatar-btn st-pw-avatar-trigger" data-avatar-id="${y(t.avatarId)}" title="点击更换头像" aria-label="更换头像">`:"",L=i?'<button type="button" class="menu_button st-pw-mini-btn st-pw-avatar-rotation-btn"><i class="fa-solid fa-images" aria-hidden="true"></i> 头像轮换</button>':"";return`
    <div class="st-pw-detail-top">
      <div class="st-pw-detail-user-row">
        ${c?'<div class="st-pw-avatar-stack">':""}${x}<img class="st-pw-detail-avatar b-loaded loaded" src="${y(t.avatarUrl)}" data-real-src="${y(t.avatarUrl)}" data-no-lazy="1" data-loaded="true" data-avatar-id="${y(t.avatarId)}" data-fallback-src="${y(Rt(t.avatarId))}" decoding="async" alt="" />${c?"</button>"+L+"</div>":""}
        <div class="st-pw-detail-user-info">
          <div class="st-pw-detail-name-line">
            <span class="st-pw-detail-name">
              <strong>${I(t.name)}</strong>
              <button type="button" class="st-pw-icon-btn st-pw-rename-persona-btn" title="重命名人设" aria-label="重命名人设">
                <i class="fa-solid fa-pencil" aria-hidden="true"></i>
              </button>
            </span>
            <span class="st-pw-mono-id">${I(t.avatarId)}</span>
            ${c?"":`<button type="button" class="menu_button st-pw-mini-btn st-pw-change-avatar-btn" data-avatar-id="${y(t.avatarId)}" title="直接上传更换该 User 的头像">
              <i class="fa-solid fa-image"></i> 换头像
            </button>`}
            ${c?"":L}
            ${(C=>c?Xt("更多人设操作",C):C)(`<button type="button" class="menu_button st-pw-mini-btn st-pw-export-persona-btn" data-avatar-id="${y(t.avatarId)}" title="导出这个人设的分享包">
              <i class="fa-solid fa-file-export" aria-hidden="true"></i> 导出人设
            </button>
            <button type="button" class="menu_button st-pw-mini-btn st-pw-delete-persona-btn" data-avatar-id="${y(t.avatarId)}" ${t.isActive||t.avatarId==="user-default.png"||t.avatarId.startsWith("luker_dedicated__")?'disabled title="当前使用中或受保护的人设不可删除"':'title="删除此人设（需确认）"'}>
              <i class="fa-solid fa-trash-can" aria-hidden="true"></i> 删除人设
            </button>`)}
          </div>
          <div class="st-pw-detail-meta-inputs">
            <input type="text" id="st_pw_detail_tags" class="text_pole" placeholder="标签 (逗号分隔)" value="${y(p.tags.join(", "))}" />
          </div>
          ${qa(t,s)}
        </div>
        <div>
          ${t.isActive?'<span class="st-pw-current-pill">当前使用中</span>':`<button type="button" class="menu_button st-pw-primary-btn st-pw-detail-switch-btn" data-avatar-id="${y(t.avatarId)}">切换为此 User</button>`}
        </div>
      </div>
    </div>

    ${c?E:""}

    <!-- 世界书绑定 -->
    <div class="st-pw-block ${$?"is-block-collapsed":""}">
      <div class="st-pw-block-header">
        ${Pt("right:worldbooks","世界书绑定",`${t.lorebook?`主:${t.lorebook}`:"未绑主书"}${o?` · +${o}书`:""}`)}
      </div>
      ${$?"":`
            <div class="st-pw-wb-bind-row">
              <span class="st-pw-field-label">主世界书</span>
              <select id="st_pw_primary_book_select" class="text_pole st-pw-flex-select">
                ${u}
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
                ${e.filter(C=>C!==t.lorebook&&!p.extraWorldbooks.some(P=>P.name===C)).map(C=>`<option value="${y(C)}">${I(C)}</option>`).join("")}
              </select>
              <button type="button" id="st_pw_add_extra_book_btn" class="menu_button">添加</button>
            </div>

            ${p.extraWorldbooks.length>0?`
                  <div class="st-pw-compact-rows">
                    ${p.extraWorldbooks.map((C,P)=>`
                          <div class="st-pw-compact-row ${C.enabled?"":"is-disabled"}" data-idx="${P}">
                            <input type="checkbox" class="st-pw-toggle-extra-book" data-idx="${P}" ${C.enabled?"checked":""} />
                            <span class="st-pw-row-main-text">${I(C.name)}</span>
                            <button type="button" class="menu_button st-pw-mini-btn st-pw-act-popup-book" data-book="${y(C.name)}">条目</button>
                            <button type="button" class="menu_button st-pw-mini-btn st-pw-act-jump-book" data-book="${y(C.name)}">跳转</button>
                            <button type="button" class="st-pw-icon-btn st-pw-remove-extra-book" data-idx="${P}" title="移除"><i class="fa-solid fa-xmark"></i></button>
                          </div>
                        `).join("")}
                  </div>
                `:""}
          `}
    </div>

    <!-- 随身设定 -->
    <div class="st-pw-block ${g?"is-block-collapsed":""}">
      <div class="st-pw-block-header">
        ${Pt("right:traits",`随身设定 (${l}/${p.traits.length})`,`${l}/${p.traits.length} 启用`)}
        ${g?"":'<button type="button" id="st_pw_add_trait_btn" class="menu_button st-pw-mini-btn">+ 添加设定</button>'}
      </div>
      ${g?"":p.traits.length===0?'<div class="st-pw-muted-hint">可添加随该 User 独立开关的补充设定片段（支持常驻或关键词触发）。</div>':`
              <div class="st-pw-compact-rows">
                ${p.traits.map((C,P)=>{const F=r.expandedTraitIdx===P,Q=C.triggerMode==="keyword";return`
                      <div class="st-pw-trait-row ${C.enabled?"":"is-disabled"}" data-idx="${P}">
                        <div class="st-pw-compact-row">
                          <input type="checkbox" class="st-pw-trait-enable" data-idx="${P}" ${C.enabled?"checked":""} />
                          <button type="button" class="st-pw-mode-tag ${Q?"is-keyword":"is-constant"} st-pw-trait-toggle-mode" data-idx="${P}" title="点击切换常驻 / 关键词">
                            <span class="st-pw-dot"></span>${Q?"关键词":"常驻"}
                          </button>
                          <span class="st-pw-row-main-text st-pw-trait-expand" data-idx="${P}">
                            ${I(C.title||`设定 #${P+1}`)}
                            ${Q&&C.keywords?`<small class="st-pw-muted"> (${I(C.keywords)})</small>`:""}
                          </span>
                          <button type="button" class="st-pw-icon-btn st-pw-trait-expand" data-idx="${P}">
                            <i class="fa-solid fa-chevron-${F?"up":"down"}"></i>
                          </button>
                          <button type="button" class="st-pw-icon-btn st-pw-trait-delete" data-idx="${P}" title="删除">
                            <i class="fa-solid fa-xmark"></i>
                          </button>
                        </div>
                        ${F?`
                              <div class="st-pw-trait-editor">
                                <div class="st-pw-form-grid">
                                  <input type="text" class="text_pole st-pw-trait-title" data-idx="${P}" placeholder="标题" value="${y(C.title)}" />
                                  <input type="text" class="text_pole st-pw-trait-keywords" data-idx="${P}" placeholder="触发关键词（逗号分隔，仅关键词模式生效）" value="${y(C.keywords||"")}" />
                                </div>
                                <textarea class="text_pole st-pw-trait-content" data-idx="${P}" rows="4" placeholder="设定内容…">${I(C.content||"")}</textarea>
                              </div>
                            `:""}
                      </div>
                    `}).join("")}
              </div>
            `}
    </div>

    <!-- 绑定角色卡（绑在同一个角色卡下的多个 User 会自动在左侧归为一组） -->
    <div class="st-pw-block ${w?"is-block-collapsed":""}">
      <div class="st-pw-block-header">
        ${Pt("right:binding","绑定角色卡",`已绑 ${p.boundCharacters.length} 卡`)}
        ${n&&!m&&(!c||!w)?`<button type="button" id="st_pw_bind_current_char_btn" class="menu_button st-pw-mini-btn" data-char="${y(n)}">+ 绑到当前角色「${I(n)}」</button>`:""}
      </div>
      ${w?"":Ma(t,b,n)}
    </div>

    <!-- 变体克隆 & 状态快照预设 -->
    ${Ua(t,f("right:presets"))}

    <!-- 使用足迹统计 -->
    ${Na(t,f("right:stats"))}

    <!-- 独立衣柜保留原版描述编辑器 -->
    ${c?"":`<div class="st-pw-block ${_?"is-block-collapsed":""}">
      <div class="st-pw-block-header">
        ${Pt("right:desc","人设描述 & 备注",`描述 ${(t.description||"").length} 字`)}
        ${_?"":'<button type="button" id="st_pw_save_base_desc_btn" class="menu_button st-pw-mini-btn">保存描述</button>'}
      </div>
      ${_?"":`
            <div class="st-pw-form-grid">
              <div>
                <label class="st-pw-sub-label">原生人设描述 (Persona Description)</label>
                <textarea id="st_pw_base_description" class="text_pole" rows="6" placeholder="发送给 AI 的基础人设描述…">${I(t.description)}</textarea>
              </div>
              <div>
                <label class="st-pw-sub-label">私密备注（仅自己可见，不发给 AI）</label>
                <textarea id="st_pw_private_note" class="text_pole" rows="6" placeholder="备注适用角色卡或剧情线…">${I(p.note)}</textarea>
              </div>
            </div>
          `}
    </div>`}
  `}function Ts(t){if(r.editorResizeObserver?.disconnect(),r.editorResizeObserver=null,!t.closest(".stn-wardrobe-resizable")||!window.matchMedia("(min-width: 1001px) and (pointer: fine)").matches)return;const e=t.querySelector("#st_pw_base_description"),a=t.querySelector(".st-pw-detail-pane");if(!e||!a)return;let n=e.style.height;r.editorResizeObserver=new MutationObserver(()=>{const s=e.style.height;if(s===n)return;const i=parseFloat(n)||0;if(n=s,!(parseFloat(s)>i)||!e.isConnected)return;const c=Math.ceil(e.getBoundingClientRect().bottom-a.getBoundingClientRect().bottom+12);c>0&&e.dispatchEvent(new CustomEvent("stm:wardrobe-editor-grow",{bubbles:!0,detail:c}))}),r.editorResizeObserver.observe(e,{attributes:!0,attributeFilter:["style"]})}function Qe(t,e,a){const n=Y(),s=()=>{Ct({forceRight:!0}),At({force:!0})};t.querySelector(".st-pw-detail-back")?.addEventListener("click",()=>{r.wardrobeDetailPage=!1,r.wardrobeDraft&&r.wardrobeDraft.desc===e?.description&&r.wardrobeDraft.note===(e?.meta.note||"")&&(r.wardrobeDraft=null),At({force:!0}),r.wardrobeListScrollers?.forEach(([o,l])=>{o.isConnected&&(o.scrollTop=l)}),t.querySelector(".st-pw-sidebar")?.focus({preventScroll:!0})}),t.querySelectorAll(".st-pw-open-reorder").forEach(o=>{o.addEventListener("click",()=>{r.wardrobeReorderParent=o.dataset.orderParent||"",At({force:!0}),t.querySelector(".st-pw-finish-reorder")?.focus({preventScroll:!0})})}),t.querySelector(".st-pw-finish-reorder")?.addEventListener("click",()=>{r.wardrobeReorderParent=null,At({force:!0})});const i=t.querySelector(".st-pw-column-resize");if(i){const o=i.parentElement,l=o.querySelector(".st-pw-sidebar"),d=h=>{r.desktopSidebarWidth=Math.round(Math.max(260,Math.min(o.clientWidth-410,h))),o.style.setProperty("--st-pw-sidebar-w",`${r.desktopSidebarWidth}px`)};i.addEventListener("pointerdown",h=>{h.button===0&&(h.preventDefault(),i.setPointerCapture(h.pointerId))}),i.addEventListener("pointermove",h=>{i.hasPointerCapture(h.pointerId)&&d(h.clientX-o.getBoundingClientRect().left)}),i.addEventListener("keydown",h=>{["ArrowLeft","ArrowRight"].includes(h.key)&&(h.preventDefault(),d(l.clientWidth+(h.key==="ArrowRight"?24:-24)))})}t.querySelector(".st-pw-close-wardrobe-btn")?.addEventListener("click",()=>{t.classList.add("st-pw-hidden")}),t.querySelectorAll(".st-pw-do-self-update-btn").forEach(o=>{o.addEventListener("click",async l=>{l.stopPropagation(),await Fs()})}),t.querySelectorAll(".st-pw-dismiss-update-btn").forEach(o=>{o.addEventListener("click",l=>{l.stopPropagation(),r.updateDismissedThisSession=!0,U(),s()})}),t.querySelectorAll(".st-pw-manual-check-update-btn").forEach(o=>{o.addEventListener("click",async l=>{l.stopPropagation(),await Ws({manual:!0})})}),t.querySelector(".st-pw-refresh-host-btn")?.addEventListener("click",async()=>{await ft(),await He({manual:!0})}),t.querySelector(".st-pw-modal-create-btn")?.addEventListener("click",()=>{document.querySelector("#create_dummy_persona")?.click()}),t.querySelector(".st-pw-modal-upload-btn")?.addEventListener("click",async()=>{await ze({targetAvatarId:""})}),t.querySelectorAll(".st-pw-sort-select").forEach(o=>{o.addEventListener("change",l=>{n.sortBy=l.target.value||"default",l.target.blur?.(),M(),U(),s()})}),t.querySelectorAll(".st-pw-view-seg-btn[data-view-mode]").forEach(o=>{o.addEventListener("click",l=>{l.stopPropagation();const d=o.getAttribute("data-view-mode")||"standard";n.viewMode!==d&&(n.viewMode=d,M(),U(),s())})});const c=()=>{const{characterGroups:o,customGroups:l}=Vt(a||et()),d=re(l),h=[];for(const v of o)h.push(v.id);for(const v of l)h.push(v.id);for(const v of d)v.kind==="parent"&&h.push(v.sectionId);return h.push("other_chars_archive","multi_char_general","ungrouped"),h};t.querySelectorAll(".st-pw-toggle-samename-btn").forEach(o=>{o.addEventListener("click",l=>{l.stopPropagation(),n.autoGroupSameName=!n.autoGroupSameName,n.autoGroupSameName&&(n.excludedAutoSameNames=[]);const d=document.querySelector("#st_pw_auto_group_samename");d&&(d.checked=!!n.autoGroupSameName),M(),U(),s();const h=_e(a||et());n.autoGroupSameName?globalThis.toastr?.success?.(h.length>0?`已开启「同名自动成组」：已自动将 ${h.length} 组同名 User 归入对应分组`:"已开启「同名自动成组」（当存在 ≥2 个同名 User 时将自动归为一组）"):globalThis.toastr?.info?.("已关闭「同名自动成组」（已手动保存的自定义分组仍保留）")})});const p=t.querySelector(".st-pw-fold-all-btn");if(p){const o=!!t.querySelector(".st-pw-folder-toggle > .fa-chevron-down"),l=!!t.querySelector(".st-pw-folder-toggle");p.textContent=o?"全部收起":"全部展开",p.disabled=!l||!!String(r.searchQuery||"").trim(),p.addEventListener("click",d=>{d.stopPropagation();for(const h of c())o?r.collapsedSections.add(h):r.collapsedSections.delete(h);yt(),U(),s()})}t.querySelectorAll(".st-pw-sync-cloud-avatars-btn").forEach(o=>{o.addEventListener("click",async l=>{l.stopPropagation(),await ft(),await He({manual:!0})})}),t.querySelectorAll(".st-pw-action-menu").forEach(o=>{if(o.classList.contains("st-pw-quiet-menu")){const l=o.querySelector("summary"),d=o.querySelector(".st-pw-action-menu-items");d&&typeof d.showPopover=="function"&&(d.popover="auto",d.addEventListener("toggle",h=>{h.newState==="closed"&&o.open&&(o.open=!1)}),o.addEventListener("toggle",()=>{if(!o.isConnected)return;if(!o.open){d.matches(":popover-open")&&d.hidePopover();return}d.showPopover();const h=l.getBoundingClientRect(),v=t.querySelector(".st-pw-wardrobe-dialog").getBoundingClientRect(),S=Math.max(8,v.left+6),E=Math.min(window.innerWidth-8,v.right-6);d.style.maxWidth=Math.max(100,E-S)+"px";const x=window.innerHeight-h.bottom-10,L=h.top-10,C=x<d.scrollHeight&&L>x;d.style.maxHeight=Math.max(48,C?L:x)+"px";const P=d.getBoundingClientRect();d.style.left=Math.max(S,Math.min(E-P.width,h.right-P.width))+"px",d.style.top=(C?Math.max(6,h.top-P.height-4):h.bottom+4)+"px"}))}o.addEventListener("focusout",l=>{l.relatedTarget&&!o.contains(l.relatedTarget)&&(o.open=!1)}),o.addEventListener("click",l=>{l.target.closest("button:not(:disabled)")&&(o.open=!1)}),o.addEventListener("keydown",l=>{l.key!=="Escape"||!o.open||(l.preventDefault(),o.open=!1,o.querySelector("summary")?.focus())})});const u=t.querySelector(".st-pw-rename-persona-btn");e&&u&&u.addEventListener("click",async()=>{u.disabled=!0;try{const o=(await ae("重命名人设",e.name))?.trim();if(!o||o===e.name)return;await Va(e.avatarId,o),ta("success","已重命名人设")}catch(o){ta("error",o instanceof Error?o.message:"人设改名失败，请重试。")}finally{u.disabled=!1,R()}}),t.querySelectorAll(".st-pw-delete-persona-btn").forEach(o=>{o.addEventListener("click",async()=>{const l=o.getAttribute("data-avatar-id");l&&await _a(l)})}),t.querySelectorAll(".st-pw-export-persona-btn").forEach(o=>{o.addEventListener("click",async l=>{l.stopPropagation();const d=o.getAttribute("data-avatar-id")||e?.avatarId||"";d&&await Ye([d])})}),t.querySelectorAll(".st-pw-import-share-pack-btn").forEach(o=>{o.addEventListener("click",l=>{l.stopPropagation(),ks()})}),t.querySelectorAll(".st-pw-right-block-toggle").forEach(o=>{o.addEventListener("click",l=>{l.stopPropagation();const d=o.getAttribute("data-block-id");if(d){if(t.classList.contains("stm-embedded-wardrobe")){const h=r.wardrobeExpandedBlocks??=new Set;h.has(d)?h.delete(d):h.add(d)}else os(d);s()}})}),t.querySelectorAll(".st-pw-toggle-all-bound-chars").forEach(o=>{o.addEventListener("click",l=>{l.stopPropagation();const d=o.getAttribute("data-avatar-id")||e?.avatarId||"";d&&(r.expandedBoundCharsForAvatar.has(d)?r.expandedBoundCharsForAvatar.delete(d):r.expandedBoundCharsForAvatar.add(d),U(),s())})}),t.querySelectorAll(".st-pw-clear-persona-chars-btn").forEach(o=>{o.addEventListener("click",async l=>{l.stopPropagation();const d=o.getAttribute("data-avatar-id")||e?.avatarId||"";d&&await ws(d)})}),t.querySelectorAll(".st-pw-change-avatar-btn").forEach(o=>{o.addEventListener("click",async l=>{l.stopPropagation();const d=o.getAttribute("data-avatar-id")||e?.avatarId||"";d&&await ze({targetAvatarId:d})})}),t.querySelector(".st-pw-preview-active-prompt-btn")?.addEventListener("click",async()=>{await Ps()});const m=t.querySelector("#st_pw_search_input");let b=!1;const f=o=>{const l=o.selectionStart;At({force:!0});const d=t.querySelector("#st_pw_search_input");d&&(d.focus({preventScroll:!0}),typeof l=="number"&&d.setSelectionRange(l,l))};if(m?.addEventListener("compositionstart",()=>{b=!0}),m?.addEventListener("compositionend",o=>{b=!1,r.searchQuery=o.target.value,f(o.target)}),m?.addEventListener("input",o=>{r.searchQuery=o.target.value,!(b||o.isComposing)&&f(o.target)}),t.querySelectorAll(".st-pw-filter-pill[data-filter]").forEach(o=>{o.addEventListener("click",()=>{r.activeFilter=o.getAttribute("data-filter")||"all",s()})}),t.querySelectorAll(".st-pw-char-filter-select").forEach(o=>{o.addEventListener("change",l=>{r.activeFilter=l.target.value||"all",l.target.blur?.(),s()})}),t.querySelectorAll(".st-pw-folder-toggle").forEach(o=>{o.addEventListener("click",()=>{const l=o.getAttribute("data-section-id");l&&(r.collapsedSections.has(l)?r.collapsedSections.delete(l):r.collapsedSections.add(l),yt(),s())})}),t.querySelector("#st_pw_create_char_group_select, #st_pw_inline_char_group_select")?.addEventListener("change",o=>{const l=o.target.value;o.target.value="",l&&Tt({mode:"edit_character",targetName:l,preselectedIds:e?[e.avatarId]:[]})}),t.querySelectorAll(".st-pw-open-batch-char").forEach(o=>{o.addEventListener("click",l=>{l.stopPropagation();const d=o.getAttribute("data-char-name");d&&Tt({mode:"edit_character",targetName:d})})}),t.querySelectorAll(".st-pw-open-batch-group").forEach(o=>{o.addEventListener("click",l=>{l.stopPropagation();const d=o.getAttribute("data-group-name");d&&Tt({mode:"edit_group",targetName:d})})}),t.querySelectorAll(".st-pw-close-batch").forEach(o=>{o.addEventListener("click",()=>{r.batchAssignTarget=null,s()})}),t.querySelectorAll(".st-pw-batch-check").forEach(o=>{o.addEventListener("change",l=>{const d=l.target.getAttribute("data-target-type"),h=l.target.getAttribute("data-target-name"),v=l.target.getAttribute("data-avatar-id");if(!(!h||!v)){if(d==="character")l.target.checked?Et(v,h):Yt(v,h);else if(d==="group"){const S=ot(v);l.target.checked?zt(S,h):ne(S,h),M(),s()}}})}),t.querySelector(".st-pw-add-group-btn, .st-pw-inline-add-group-btn")?.addEventListener("click",()=>{Tt({mode:"create_group"})}),t.querySelectorAll(".st-pw-add-subgroup-btn").forEach(o=>{o.addEventListener("click",l=>{l.stopPropagation();const d=o.getAttribute("data-parent-name")||"";Tt({mode:"create_group",presetParent:d})})}),t.querySelectorAll(".st-pw-move-parent-group-btn").forEach(o=>{o.addEventListener("click",l=>{l.stopPropagation();const d=o.getAttribute("data-parent-name"),h=o.getAttribute("data-move-dir");d&&h&&ba(d,l.shiftKey&&h==="up"?"top":h)})}),t.querySelectorAll(".st-pw-rename-parent-group-btn").forEach(o=>{o.addEventListener("click",l=>{l.stopPropagation();const d=o.getAttribute("data-parent-name");d&&Es(d)})}),t.querySelectorAll(".st-pw-delete-parent-group-btn").forEach(o=>{o.addEventListener("click",async l=>{l.stopPropagation();const d=o.getAttribute("data-parent-name");if(!d||!await St(`删除大类文件夹「${d}」`,`将移除「${d}」及其下属全部子分组，组内 User 本身不会被删除（所属的其他分组不受影响）。`))return;const h=v=>rt(v).parent===d;n.groups=(n.groups||[]).filter(v=>!h(v));for(const v of Object.values(n.profiles)){if(!v)continue;const S=nt(v);S.some(h)&&Wt(v,S.filter(E=>!h(E)))}(r.activeFilter===`gparent:${d}`||r.activeFilter===`group:${d}`||r.activeFilter.startsWith(`group:${d}/`))&&(r.activeFilter="all"),U(),M(),s()})}),t.querySelectorAll(".st-pw-move-group-btn").forEach(o=>{o.addEventListener("click",l=>{l.stopPropagation();const d=o.getAttribute("data-group-name"),h=o.getAttribute("data-move-dir");d&&h&&is(d,l.shiftKey&&h==="up"?"top":h)})}),t.querySelectorAll(".st-pw-rename-group-btn").forEach(o=>{o.addEventListener("click",l=>{l.stopPropagation();const d=o.getAttribute("data-group-name");d&&Tt({mode:"edit_group_meta",targetName:d})})}),t.querySelectorAll(".st-pw-delete-group-btn").forEach(o=>{o.addEventListener("click",async l=>{l.stopPropagation();const d=o.getAttribute("data-group-name");if(d&&await St(`删除自定义分组「${d}」`,"组内 User 本身不会被删除，仅从该分组移出（其他所属分组不受影响）。")){n.groups=n.groups.filter(h=>h!==d);for(const h of Object.values(n.profiles))h&&ne(h,d);if(n.autoGroupSameName){Array.isArray(n.excludedAutoSameNames)||(n.excludedAutoSameNames=[]);const h=rt(d);for(const v of[d.toLowerCase(),(h.child||h.fullName).toLowerCase()])v&&!n.excludedAutoSameNames.includes(v)&&n.excludedAutoSameNames.push(v)}r.activeFilter===`group:${d}`&&(r.activeFilter="all"),U(),M(),s()}})}),t.querySelectorAll(".st-pw-toggle-multi-btn").forEach(o=>{o.addEventListener("click",l=>{l.stopPropagation(),r.multiSelectMode=!r.multiSelectMode,r.multiSelectMode||(r.multiSelectedIds.clear(),r.lastMultiClickedAvatarId=""),U(),s()})}),t.querySelectorAll(".st-pw-multi-exit").forEach(o=>{o.addEventListener("click",l=>{l.stopPropagation(),r.multiSelectMode=!1,r.multiSelectedIds.clear(),r.lastMultiClickedAvatarId="",U(),s()})}),t.querySelectorAll(".st-pw-multi-select-visible").forEach(o=>{o.addEventListener("click",l=>{l.stopPropagation(),t.querySelectorAll(".st-pw-persona-list .st-pw-persona-item[data-avatar-id]").forEach(d=>{const h=d.getAttribute("data-avatar-id");h&&r.multiSelectedIds.add(h)}),pe()})}),t.querySelectorAll(".st-pw-multi-invert-visible").forEach(o=>{o.addEventListener("click",l=>{l.stopPropagation();const d=new Set;t.querySelectorAll(".st-pw-persona-list .st-pw-persona-item[data-avatar-id]").forEach(h=>{const v=h.getAttribute("data-avatar-id");!v||d.has(v)||(d.add(v),r.multiSelectedIds.has(v)?r.multiSelectedIds.delete(v):r.multiSelectedIds.add(v))}),pe()})}),t.querySelectorAll(".st-pw-multi-clear").forEach(o=>{o.addEventListener("click",l=>{l.stopPropagation(),r.multiSelectedIds.clear(),r.lastMultiClickedAvatarId="",pe()})}),t.querySelectorAll(".st-pw-multi-select-section").forEach(o=>{o.addEventListener("click",l=>{l.stopPropagation();const d=o.closest(".st-pw-folder-section");if(!d)return;const h=Array.from(d.querySelectorAll(".st-pw-persona-item[data-avatar-id]")).map(S=>S.getAttribute("data-avatar-id")).filter(Boolean);if(h.length===0)return;const v=h.every(S=>r.multiSelectedIds.has(S));for(const S of h)v?r.multiSelectedIds.delete(S):r.multiSelectedIds.add(S);pe()})}),t.querySelectorAll(".st-pw-multi-group-select").forEach(o=>{o.addEventListener("change",async l=>{const d=l.target.value;l.target.value="",l.target.blur?.(),d&&await hs(d)})}),t.querySelectorAll(".st-pw-multi-char-select").forEach(o=>{o.addEventListener("change",async l=>{const d=l.target.value;l.target.value="",l.target.blur?.(),d&&await fs(d)})}),t.querySelectorAll(".st-pw-multi-book-select").forEach(o=>{o.addEventListener("change",async l=>{const d=l.target.value;l.target.value="",l.target.blur?.(),d&&await gs(d)})}),t.querySelectorAll(".st-pw-multi-fav-on").forEach(o=>{o.addEventListener("click",l=>{l.stopPropagation(),$a(!0)})}),t.querySelectorAll(".st-pw-multi-fav-off").forEach(o=>{o.addEventListener("click",l=>{l.stopPropagation(),$a(!1)})}),t.querySelectorAll(".st-pw-multi-export").forEach(o=>{o.addEventListener("click",async l=>{l.stopPropagation();const d=Jt();d.length>0&&await Ye(d)})}),t.querySelectorAll(".st-pw-multi-delete").forEach(o=>{o.addEventListener("click",async l=>{l.stopPropagation(),await _a()})}),t.querySelectorAll(".st-pw-persona-item").forEach(o=>{o.addEventListener("click",l=>{if(l.target.closest(".st-pw-fav-btn")||l.target.closest(".st-pw-use-persona-btn"))return;const d=o.getAttribute("data-avatar-id");if(d){if(r.multiSelectMode){const h=!r.multiSelectedIds.has(d);if(l.shiftKey&&r.lastMultiClickedAvatarId&&r.lastMultiClickedAvatarId!==d){const v=Array.from(t.querySelectorAll(".st-pw-persona-list .st-pw-persona-item[data-avatar-id]")),S=v.findIndex(x=>x.getAttribute("data-avatar-id")===r.lastMultiClickedAvatarId),E=v.findIndex(x=>x.getAttribute("data-avatar-id")===d);if(S!==-1&&E!==-1){const[x,L]=S<E?[S,E]:[E,S];for(let C=x;C<=L;C++){const P=v[C].getAttribute("data-avatar-id");P&&(h?r.multiSelectedIds.add(P):r.multiSelectedIds.delete(P))}}}h?r.multiSelectedIds.add(d):r.multiSelectedIds.delete(d),r.lastMultiClickedAvatarId=d,pe();return}if(t.id==="stm_pw_wardrobe_modal"){if(t.classList.contains("stm-embedded-wardrobe")){r.wardrobeDetailPage=!0,r.wardrobeListRow=d,r.wardrobeListScrollers=[];for(let v=t.parentElement;v&&v!==document.body;v=v.parentElement)/(auto|scroll)/.test(getComputedStyle(v).overflowY)&&r.wardrobeListScrollers.push([v,v.scrollTop])}r.selectedAvatarId=d,r.expandedTraitIdx=null,r.savedModalDetailScrollTop=0,t.querySelector(".st-pw-detail-pane")&&(t.querySelector(".st-pw-detail-pane").scrollTop=0),At({force:!0});const h=t.querySelector(".st-pw-detail-back");h?.getClientRects().length&&(r.wardrobeListScrollers.forEach(([v])=>{v.scrollTop=0}),h.focus({preventScroll:!0}))}}})}),t.querySelectorAll(".st-pw-fav-btn").forEach(o=>{o.addEventListener("click",l=>{l.stopPropagation();const d=o.getAttribute("data-avatar-id");if(!d)return;const h=ot(d);h.favorite=!h.favorite,M(),s()})}),t.querySelectorAll(".st-pw-use-persona-btn, .st-pw-detail-switch-btn").forEach(o=>{o.addEventListener("click",async l=>{l.stopPropagation();const d=o.getAttribute("data-avatar-id");d&&(r.selectedAvatarId=d,await ue(d))})}),t.querySelectorAll(".st-pw-act-jump-book").forEach(o=>{o.addEventListener("click",()=>{const l=o.getAttribute("data-book");Ae(l,{fromWardrobeModal:!0})})}),t.querySelectorAll(".st-pw-act-popup-book").forEach(o=>{o.addEventListener("click",()=>{const l=o.getAttribute("data-book");As(l)})}),!e)return;const w=e.meta;t.querySelector("#st_pw_detail_group")?.addEventListener("change",async o=>{const l=o.target,d=l.value;if(l.value="",!!d){if(d==="__new__"){Tt({mode:"create_group",preselectedIds:[e.avatarId]});return}else if(d==="__clear_all__")Wt(w,[]);else{const h=d.replace(/^add:/,"").trim();if(!h)return;n.groups.includes(h)||n.groups.push(h),zt(w,h)}U(),M(),s()}}),t.querySelectorAll(".st-pw-group-chip-remove").forEach(o=>{o.addEventListener("click",l=>{l.stopPropagation();const d=o.getAttribute("data-group");d&&(ne(w,d),U(),M(),s())})}),t.querySelectorAll(".st-pw-group-chip-jump").forEach(o=>{o.addEventListener("click",()=>{const l=o.getAttribute("data-group");l&&(r.activeFilter=`group:${l}`,r.collapsedSections.delete(`group:${l}`),yt(),s())})}),t.querySelector("#st_pw_detail_tags")?.addEventListener("change",o=>{w.tags=o.target.value.split(/[,，]/).map(l=>l.trim()).filter(Boolean),M(),s()}),t.querySelector("#st_pw_bind_current_char_btn")?.addEventListener("click",async o=>{const l=o.currentTarget.getAttribute("data-char");l&&await Et(e.avatarId,l)}),t.querySelector("#st_pw_bind_char_select")?.addEventListener("change",async o=>{const l=o.target;let d=l.value;d&&(d==="__custom__"&&(d=await ae("手动输入角色卡名称","",{placeholder:"输入要绑定的角色卡名称…"})||""),d.trim()?await Et(e.avatarId,d.trim()):l.value="")}),t.querySelectorAll(".st-pw-chip-remove").forEach(o=>{o.addEventListener("click",()=>{const l=o.getAttribute("data-char");l&&Yt(e.avatarId,l)})}),t.querySelectorAll(".st-pw-char-chip-jump").forEach(o=>{o.addEventListener("click",()=>{const l=o.getAttribute("data-char");l&&(r.activeFilter=`char:${l}`,s())})}),t.querySelector("#st_pw_primary_book_select")?.addEventListener("change",o=>{const l=o.target.value;Se(e.avatarId,{lorebook:l})}),t.querySelector("#st_pw_add_extra_book_btn")?.addEventListener("click",()=>{const o=t.querySelector("#st_pw_add_extra_book_select")?.value?.trim();o&&(w.extraWorldbooks.some(l=>l.name===o)||(w.extraWorldbooks.push({name:o,enabled:!0}),M(),s()))}),t.querySelectorAll(".st-pw-toggle-extra-book").forEach(o=>{o.addEventListener("change",l=>{const d=Number(l.target.getAttribute("data-idx"));w.extraWorldbooks[d]&&(w.extraWorldbooks[d].enabled=l.target.checked,M(),s())})}),t.querySelectorAll(".st-pw-remove-extra-book").forEach(o=>{o.addEventListener("click",()=>{const l=Number(o.getAttribute("data-idx"));w.extraWorldbooks.splice(l,1),M(),s()})}),t.querySelector("#st_pw_add_trait_btn")?.addEventListener("click",()=>{w.traits.push({id:`trait_${Date.now()}`,title:`设定 #${w.traits.length+1}`,content:"",enabled:!0,triggerMode:"always",keywords:""}),r.expandedTraitIdx=w.traits.length-1,M(),s()}),t.querySelectorAll(".st-pw-trait-enable").forEach(o=>{o.addEventListener("change",l=>{const d=Number(l.target.getAttribute("data-idx"));w.traits[d]&&(w.traits[d].enabled=l.target.checked,M(),s())})}),t.querySelectorAll(".st-pw-trait-toggle-mode").forEach(o=>{o.addEventListener("click",()=>{const l=Number(o.getAttribute("data-idx"));w.traits[l]&&(w.traits[l].triggerMode=w.traits[l].triggerMode==="keyword"?"always":"keyword",r.expandedTraitIdx=l,M(),s())})}),t.querySelectorAll(".st-pw-trait-expand").forEach(o=>{o.addEventListener("click",()=>{const l=Number(o.getAttribute("data-idx"));r.expandedTraitIdx=r.expandedTraitIdx===l?null:l,s()})}),t.querySelectorAll(".st-pw-trait-title").forEach(o=>{o.addEventListener("change",l=>{const d=Number(l.target.getAttribute("data-idx"));w.traits[d]&&(w.traits[d].title=l.target.value.trim(),M(),s())})}),t.querySelectorAll(".st-pw-trait-keywords").forEach(o=>{o.addEventListener("change",l=>{const d=Number(l.target.getAttribute("data-idx"));w.traits[d]&&(w.traits[d].keywords=l.target.value,M())})}),t.querySelectorAll(".st-pw-trait-content").forEach(o=>{o.addEventListener("change",l=>{const d=Number(l.target.getAttribute("data-idx"));w.traits[d]&&(w.traits[d].content=l.target.value,M())})}),t.querySelectorAll(".st-pw-trait-delete").forEach(o=>{o.addEventListener("click",()=>{const l=Number(o.getAttribute("data-idx"));w.traits.splice(l,1),r.expandedTraitIdx===l&&(r.expandedTraitIdx=null),M(),s()})});const $=t.querySelector(".st-pw-profile-editor"),g=t.querySelector("#st_pw_base_description"),_=t.querySelector("#st_pw_private_note");if($&&g&&_){const o=()=>{r.wardrobeDraft={id:e.avatarId,noteTab:g.hidden,desc:g.value,note:_.value}};$.querySelectorAll("[data-st-pw-editor-tab]").forEach(l=>{l.addEventListener("click",()=>{const d=l.dataset.stPwEditorTab==="note";g.hidden=d,_.hidden=!d,$.querySelectorAll("[data-st-pw-editor-tab]").forEach(h=>{h.setAttribute("aria-pressed",String(h===l))}),o()})}),g.addEventListener("input",o),_.addEventListener("input",o)}t.querySelector("#st_pw_save_base_desc_btn")?.addEventListener("click",async o=>{const l=t.querySelector("#st_pw_base_description")?.value??"",d=t.querySelector("#st_pw_private_note")?.value??"",h=o.currentTarget;h.disabled=!0;try{if(!await Se(e.avatarId,{description:l})){globalThis.toastr?.error?.("人设描述未保存，请重试");return}w.note=d,M(),globalThis.toastr?.success?.("已保存")}finally{h.disabled=!1}}),$||t.querySelector("#st_pw_private_note")?.addEventListener("change",o=>{w.note=o.target.value,M()}),t.querySelector(".st-pw-save-preset-btn")?.addEventListener("click",async()=>{const o=`状态 #${(w.presets?.length||0)+1}`,l=await ae("保存状态快照预设",o,{subtitle:"例如：日常态 / 战斗态 / IF线"});if(!l||!l.trim())return;const d=await Sa(e,l.trim());d&&(w.presets.push(d),w.activePresetId=d.id,M(),s(),globalThis.toastr?.success?.(`已保存状态快照「${d.name}」`))}),t.querySelector(".st-pw-clone-variant-btn")?.addEventListener("click",async()=>{await Ve(e)}),t.querySelectorAll(".st-pw-apply-preset-btn").forEach(o=>{o.addEventListener("click",async l=>{l.stopPropagation();const d=o.getAttribute("data-preset-id");d&&await ke(e,d)})}),t.querySelectorAll(".st-pw-overwrite-preset-btn").forEach(o=>{o.addEventListener("click",async l=>{l.stopPropagation();const d=o.getAttribute("data-preset-id"),h=w.presets.findIndex(E=>E.id===d);if(h===-1)return;const v=w.presets[h],S=await Sa(e,v.name,v.id);S&&(w.presets[h]=S,w.activePresetId=S.id,M(),s(),globalThis.toastr?.success?.(`已用当前状态更新快照「${S.name}」`))})}),t.querySelectorAll(".st-pw-preset-to-variant-btn").forEach(o=>{o.addEventListener("click",async l=>{l.stopPropagation();const d=o.getAttribute("data-preset-id"),h=w.presets.find(v=>v.id===d);h&&await Ve(e,{fromPreset:h})})}),t.querySelectorAll(".st-pw-delete-preset-btn").forEach(o=>{o.addEventListener("click",async l=>{l.stopPropagation();const d=o.getAttribute("data-preset-id"),h=w.presets.find(v=>v.id===d);h&&await St("删除状态快照",`确定删除状态快照「${h.name}」吗？`)&&(w.presets=w.presets.filter(v=>v.id!==d),w.activePresetId===d&&(w.activePresetId=""),M(),s())})}),t.querySelectorAll(".st-pw-scan-history-btn").forEach(o=>{o.addEventListener("click",async l=>{l.stopPropagation(),await wa()})}),t.querySelectorAll(".st-pw-toggle-stats-detail-btn").forEach(o=>{o.addEventListener("click",l=>{l.stopPropagation(),r.showStatsDetail=!r.showStatsDetail,s()})}),t.querySelectorAll(".st-pw-reset-user-stats-btn").forEach(o=>{o.addEventListener("click",async l=>{l.stopPropagation(),await St("清空使用统计记录",`确定清空「${e.name}」的使用统计记录吗？`)&&(w.usageStats={chats:{},extraLiveMs:0},M(),s())})})}async function Ps(){const t=et().find(i=>i.isActive);let e=[];try{e=V().chat||[]}catch{}const{blocks:a,summary:n}=await La(e);let s=document.querySelector("#st_pw_preview_modal");s||(s=document.createElement("div"),s.id="st_pw_preview_modal",s.className="st-pw-modal-backdrop",document.body.appendChild(s)),Ht(s),s.classList.remove("st-pw-hidden"),s.innerHTML=`
    <div class="st-pw-wb-dialog" role="dialog" aria-modal="true">
      <div class="st-pw-modal-header">
        <div class="st-pw-header-left">
          <span class="st-pw-modal-title">当前生效预览：${I(t?.name||"无")}</span>
        </div>
        <div class="st-pw-modal-header-actions">
          <button type="button" class="menu_button st-pw-mini-btn st-pw-close-preview-btn" title="关闭"><i class="fa-solid fa-xmark"></i> 关闭</button>
        </div>
      </div>
      <div class="st-pw-wb-body">
        <div class="st-pw-block">
          <div class="st-pw-block-title">原生人设描述</div>
          <pre class="st-pw-code-preview">${I(t?.description||"（空）")}</pre>
        </div>
        <div class="st-pw-block">
          <div class="st-pw-block-title">主绑定世界书</div>
          <div>${t?.lorebook?I(t.lorebook):"未绑定"}</div>
        </div>
        <div class="st-pw-block">
          <div class="st-pw-block-title">本轮命中的附加书与随身设定 (${n.length})</div>
          ${n.length===0?'<div class="st-pw-muted">无额外命中项</div>':`
                <ul class="st-pw-hit-list">
                  ${n.map(i=>`<li><strong>${I(i.book?`[${i.book}] ${i.title}`:i.title)}</strong> <span class="st-pw-muted">(${I(i.reason)})</span></li>`).join("")}
                </ul>
                <pre class="st-pw-code-preview">${I(a.join(`

`))}</pre>
              `}
        </div>
      </div>
    </div>
  `,s.querySelector(".st-pw-close-preview-btn")?.addEventListener("click",()=>{s.classList.add("st-pw-hidden")})}function ja(t,e,a,n,s,i,c=!1){const p=Y().sortBy||"default";if(r.activeFilter==="fav"){const o=lt(t.filter(l=>l.meta.favorite&&mt(l,i)),p);return o.length?`<div class="st-pw-flat-list-body">${o.map(l=>kt(l,e)).join("")}</div>`:'<div class="st-pw-empty-state">暂无收藏的 User</div>'}if(r.activeFilter==="global"){const o=lt(t.filter(l=>!l.isLukerCharacterOnly&&mt(l,i)),p);return o.length?`<div class="st-pw-flat-list-body">${o.map(l=>kt(l,e)).join("")}</div>`:'<div class="st-pw-empty-state">无匹配的全局人设</div>'}if(r.activeFilter==="dedicated"){const o=lt(t.filter(l=>l.isLukerCharacterOnly&&mt(l,i)),p);return o.length?`<div class="st-pw-flat-list-body">${o.map(l=>kt(l,e)).join("")}</div>`:'<div class="st-pw-empty-state">无匹配的卡内专属人设</div>'}if(r.activeFilter==="chatted"){const o=lt(t.filter(l=>{const d=Ut(l.avatarId);return(d.chatCount>0||d.durationMs>0)&&mt(l,i)}),p);return o.length?`<div class="st-pw-flat-list-body">${o.map(l=>kt(l,e)).join("")}</div>`:'<div class="st-pw-empty-state">暂无有聊天记录的 User，可在左侧列表工具点「扫描统计」回溯</div>'}const u=[],m=new Map;for(const o of a)if(!o.isCurrentChar&&o.members.length===1){const l=o.members[0].avatarId;m.set(l,(m.get(l)||0)+1)}const b=new Map,f=(o,{isNested:l=!1}={})=>{const d=r.batchAssignTarget?.type==="character"&&r.batchAssignTarget?.name.toLowerCase()===o.name.toLowerCase(),h=lt(o.members.filter(S=>mt(S,i)),p);if(i&&h.length===0)return"";const v=!i&&r.collapsedSections.has(o.id);return`
      <div class="st-pw-folder-section ${l?"st-pw-subfolder-section":""}" data-section-id="${y(o.id)}">
        <div class="st-pw-folder-header">
          <div class="st-pw-folder-title-wrap st-pw-folder-toggle" data-section-id="${y(o.id)}">
            <i class="fa-solid fa-chevron-${v?"right":"down"} st-pw-folder-arrow"></i>
            ${o.avatarUrl?`<img class="st-pw-folder-char-avatar" src="${y(o.avatarUrl)}" loading="lazy" decoding="async" alt="" onerror="this.style.display='none'" />`:'<i class="fa-solid fa-user-tag st-pw-folder-icon"></i>'}
            <span class="st-pw-folder-name" title="${y(o.name)}">${I(o.name)}</span>
            <span class="st-pw-folder-count">${o.members.length}</span>
            ${o.isCurrentChar?'<span class="st-pw-tiny-tag">当前角色</span>':""}
          </div>
          <div class="st-pw-folder-actions">
            ${r.multiSelectMode&&!v&&h.length>0?'<button type="button" class="st-pw-link-btn st-pw-multi-select-section" title="全选或取消本组所有可见人设">全选本组</button>':""}
            <button type="button" class="st-pw-icon-btn st-pw-open-batch-char" data-char-name="${y(o.name)}" title="勾选/管理绑定到此角色下的多个 User">
              <i class="fa-solid fa-user-plus"></i>
            </button>
          </div>
        </div>
        ${d?Pa("character",o.name,t):""}
        ${v?"":`<div class="st-pw-folder-body">${h.length?h.map(S=>kt(S,e)).join(""):'<div class="st-pw-muted-hint">无匹配项</div>'}</div>`}
      </div>
    `},w=[],$=new Set;let g=0;for(const o of a){if(r.activeFilter!=="all"&&r.activeFilter!==o.id)continue;if(r.activeFilter===o.id||o.isCurrentChar){const d=f(o,{isNested:!1});d&&u.push(d);continue}if(!(r.batchAssignTarget?.type==="character"&&r.batchAssignTarget?.name.toLowerCase()===o.name.toLowerCase())&&o.members.length===1&&(m.get(o.members[0].avatarId)||0)>=3){const d=o.members[0];b.set(d.avatarId,d);continue}const l=f(o,{isNested:!0});if(l){w.push(l),g++;for(const d of o.members)$.add(d.avatarId)}}if(r.activeFilter==="all"&&b.size>0){const o=lt([...b.values()].filter(l=>nt(l.meta).length===0&&mt(l,i)),p);if(o.length>0){const l=!i&&r.collapsedSections.has("multi_char_general");for(const d of o)$.add(d.avatarId);g++,w.push(`
        <div class="st-pw-folder-section st-pw-subfolder-section" data-section-id="multi_char_general">
          <div class="st-pw-folder-header">
            <div class="st-pw-folder-title-wrap st-pw-folder-toggle" data-section-id="multi_char_general">
              <i class="fa-solid fa-chevron-${l?"right":"down"} st-pw-folder-arrow"></i>
              <i class="fa-solid fa-users-gear st-pw-folder-icon"></i>
              <span class="st-pw-folder-name">多角色通用绑定</span>
              <span class="st-pw-folder-count">${o.length}</span>
            </div>
            ${r.multiSelectMode&&!l&&o.length>0?'<div class="st-pw-folder-actions"><button type="button" class="st-pw-link-btn st-pw-multi-select-section">全选本组</button></div>':""}
          </div>
          ${l?"":`<div class="st-pw-folder-body">${o.map(d=>kt(d,e)).join("")}</div>`}
        </div>
      `)}}if(r.activeFilter==="all"&&w.length>0){const o=!i&&r.collapsedSections.has("other_chars_archive");u.push(`
      <div class="st-pw-folder-section st-pw-parent-folder-section st-pw-char-archive-section" data-section-id="other_chars_archive">
        <div class="st-pw-folder-header">
          <div class="st-pw-folder-title-wrap st-pw-folder-toggle" data-section-id="other_chars_archive">
            <i class="fa-solid fa-chevron-${o?"right":"down"} st-pw-folder-arrow"></i>
            <i class="fa-solid fa-masks-theater st-pw-folder-icon"></i>
            <span class="st-pw-folder-name">其他角色绑定</span>
            <span class="st-pw-folder-count">${$.size}</span>
            <span class="st-pw-tiny-tag">${g}组</span>
          </div>
        </div>
        ${o?"":`<div class="st-pw-subfolders-wrap">${w.join("")}</div>`}
      </div>
    `)}const _=(o,{displayTitle:l=o.name,isSubfolder:d=!1,idx:h=0,total:v=1,allowReorder:S=!1}={})=>{const E=lt(o.members.filter(C=>mt(C,i)),p);if(i&&E.length===0)return"";const x=!i&&r.collapsedSections.has(o.id),L=r.batchAssignTarget?.type==="group"&&r.batchAssignTarget?.name===o.name;return`
      <div class="st-pw-folder-section ${d?"st-pw-subfolder-section":""}" data-section-id="${y(o.id)}">
        <div class="st-pw-folder-header">
          <div class="st-pw-folder-title-wrap st-pw-folder-toggle" data-section-id="${y(o.id)}">
            <i class="fa-solid fa-chevron-${x?"right":"down"} st-pw-folder-arrow"></i>
            <i class="fa-${o.isSameNameGroup?"solid fa-user-group":d?"solid fa-folder-tree":"regular fa-folder"} st-pw-folder-icon"></i>
            <span class="st-pw-folder-name" title="${y(l)}">${I(l)}</span>
            <span class="st-pw-folder-count">${o.members.length}</span>
            ${o.isSameNameGroup?'<span class="st-pw-tiny-tag st-pw-samename-tag" title="同名 User 自动聚合分组">同名</span>':""}
          </div>
          <div class="st-pw-folder-actions">
            ${r.multiSelectMode&&!x&&E.length>0?'<button type="button" class="st-pw-link-btn st-pw-multi-select-section" title="全选或取消本组所有可见人设">全选本组</button>':""}
            ${c?Xt("分组操作："+l,`
              <button type="button" class="st-pw-open-reorder" data-order-parent="${y(d?rt(o.name).parent:"")}"><i aria-hidden="true" class="fa-solid fa-arrows-up-down"></i><span>调整分组顺序</span></button>
              <button type="button" class="st-pw-move-group-btn" data-group-name="${y(o.name)}" data-move-dir="top"><i aria-hidden="true" class="fa-solid fa-angles-up"></i><span>置顶此分组</span></button>
              <button type="button" class="st-pw-open-batch-group" data-group-name="${y(o.name)}"><i aria-hidden="true" class="fa-solid fa-user-plus"></i><span>添加成员</span></button>
              <button type="button" class="st-pw-rename-group-btn" data-group-name="${y(o.name)}"><i aria-hidden="true" class="fa-solid fa-pen"></i><span>重命名</span></button>
              <button type="button" class="st-pw-delete-group-btn st-pw-danger" data-group-name="${y(o.name)}"><i aria-hidden="true" class="fa-solid fa-trash-can"></i><span>删除分组</span></button>`):`
            ${S&&h>1?`<button type="button" class="st-pw-icon-btn st-pw-move-group-btn" data-group-name="${y(o.name)}" data-move-dir="top" title="置顶此分组"><i class="fa-solid fa-angles-up"></i></button>`:""}
            ${S&&h>0?`<button type="button" class="st-pw-icon-btn st-pw-move-group-btn" data-group-name="${y(o.name)}" data-move-dir="up" title="上移分组"><i class="fa-solid fa-arrow-up"></i></button>`:""}
            ${S&&h<v-1?`<button type="button" class="st-pw-icon-btn st-pw-move-group-btn" data-group-name="${y(o.name)}" data-move-dir="down" title="下移分组"><i class="fa-solid fa-arrow-down"></i></button>`:""}
            <button type="button" class="st-pw-icon-btn st-pw-open-batch-group" data-group-name="${y(o.name)}" title="编辑分组（可设上级大类、改名、批量增减组员）">
              <i class="fa-solid fa-user-plus"></i>
            </button>
            <button type="button" class="st-pw-icon-btn st-pw-rename-group-btn" data-group-name="${y(o.name)}" title="编辑分组名称与所属上级大类">
              <i class="fa-solid fa-pen"></i>
            </button>
            <button type="button" class="st-pw-icon-btn st-pw-delete-group-btn" data-group-name="${y(o.name)}" title="删除分组">
              <i class="fa-solid fa-trash-can"></i>
            </button>`}
          </div>
        </div>
        ${L?Pa("group",o.name,t):""}
        ${x?"":`<div class="st-pw-folder-body">${E.length?E.map(C=>kt(C,e,{currentGroupName:o.name})).join(""):`<div class="st-pw-muted-hint">组内暂无 User，${c?"在分组菜单里添加成员":"点右上角小人图标可批量勾选加入"}</div>`}</div>`}
      </div>
    `};if(r.activeFilter.startsWith("group:")){const o=n.find(l=>l.id===r.activeFilter);if(o){const l=_(o,{displayTitle:o.name,isSubfolder:!1,allowReorder:!1});l&&u.push(l)}}else if(r.activeFilter==="all"||r.activeFilter.startsWith("gparent:")){const o=re(n),l=r.activeFilter==="all"&&o.length>1;for(let d=0;d<o.length;d++){const h=o[d];if(r.activeFilter.startsWith("gparent:")&&r.activeFilter!==h.sectionId)continue;if(h.kind==="leaf"){const L=_(h.group,{displayTitle:h.group.name,isSubfolder:!1,idx:d,total:o.length,allowReorder:l});L&&u.push(L);continue}const v=h.directGroup?lt(h.directGroup.members.filter(L=>mt(L,i)),p):[],S=[],E=h.children.length>1;for(let L=0;L<h.children.length;L++){const C=h.children[L],P=_(C.group,{displayTitle:C.childName,isSubfolder:!0,idx:L,total:h.children.length,allowReorder:E});P&&S.push(P)}if(i&&v.length===0&&S.length===0)continue;const x=!i&&r.activeFilter!==h.sectionId&&r.collapsedSections.has(h.sectionId);u.push(`
        <div class="st-pw-folder-section st-pw-parent-folder-section" data-section-id="${y(h.sectionId)}">
          <div class="st-pw-folder-header st-pw-parent-folder-header">
            <div class="st-pw-folder-title-wrap st-pw-folder-toggle" data-section-id="${y(h.sectionId)}">
              <i class="fa-solid fa-chevron-${x?"right":"down"} st-pw-folder-arrow"></i>
              <i class="fa-solid fa-folder${x?"":"-open"} st-pw-folder-icon"></i>
              <span class="st-pw-folder-name">${I(h.parentName)}</span>
              <span class="st-pw-folder-count">${h.uniqueCount}</span>
              <span class="st-pw-tiny-tag">${h.children.length}子组</span>
            </div>
            <div class="st-pw-folder-actions">
              ${c?Xt("分组操作："+h.parentName,`
                <button type="button" class="st-pw-open-reorder"><i aria-hidden="true" class="fa-solid fa-arrows-up-down"></i><span>调整分组顺序</span></button>
                <button type="button" class="st-pw-move-parent-group-btn" data-parent-name="${y(h.parentName)}" data-move-dir="top"><i aria-hidden="true" class="fa-solid fa-angles-up"></i><span>置顶此大类</span></button>
                <button type="button" class="st-pw-add-subgroup-btn" data-parent-name="${y(h.parentName)}"><i aria-hidden="true" class="fa-solid fa-folder-plus"></i><span>新建子组</span></button>
                <button type="button" class="st-pw-rename-parent-group-btn" data-parent-name="${y(h.parentName)}"><i aria-hidden="true" class="fa-solid fa-pen"></i><span>编辑大类</span></button>
                <button type="button" class="st-pw-delete-parent-group-btn st-pw-danger" data-parent-name="${y(h.parentName)}"><i aria-hidden="true" class="fa-solid fa-trash-can"></i><span>删除大类</span></button>`):`
              ${l&&d>1?`<button type="button" class="st-pw-icon-btn st-pw-move-parent-group-btn" data-parent-name="${y(h.parentName)}" data-move-dir="top" title="置顶此大类"><i class="fa-solid fa-angles-up"></i></button>`:""}
              ${l&&d>0?`<button type="button" class="st-pw-icon-btn st-pw-move-parent-group-btn" data-parent-name="${y(h.parentName)}" data-move-dir="up" title="上移大类"><i class="fa-solid fa-arrow-up"></i></button>`:""}
              ${l&&d<o.length-1?`<button type="button" class="st-pw-icon-btn st-pw-move-parent-group-btn" data-parent-name="${y(h.parentName)}" data-move-dir="down" title="下移大类"><i class="fa-solid fa-arrow-down"></i></button>`:""}
              <button type="button" class="st-pw-icon-btn st-pw-add-subgroup-btn" data-parent-name="${y(h.parentName)}" title="在「${y(h.parentName)}」下新建子分组">
                <i class="fa-solid fa-folder-plus"></i>
              </button>
              <button type="button" class="st-pw-icon-btn st-pw-rename-parent-group-btn" data-parent-name="${y(h.parentName)}" title="编辑大类「${y(h.parentName)}」（改名 / 批量勾选已有分组并入或移出）">
                <i class="fa-solid fa-pen"></i>
              </button>
              <button type="button" class="st-pw-icon-btn st-pw-delete-parent-group-btn" data-parent-name="${y(h.parentName)}" title="删除大类「${y(h.parentName)}」及其子分组">
                <i class="fa-solid fa-trash-can"></i>
              </button>`}
            </div>
          </div>
          ${x?"":`
                ${v.length>0?`<div class="st-pw-folder-body">${v.map(L=>kt(L,e,{currentGroupName:h.parentName})).join("")}</div>`:""}
                <div class="st-pw-subfolders-wrap">${S.join("")}</div>
              `}
        </div>
      `)}}if(r.activeFilter==="all"||r.activeFilter==="ungrouped"){const o=lt(s.filter(l=>mt(l,i)),p);if(a.length===0&&n.length===0)return o.length?`<div class="st-pw-flat-list-body">${o.map(l=>kt(l,e)).join("")}</div>`:'<div class="st-pw-empty-state">无匹配人设</div>';if(o.length>0||r.activeFilter==="ungrouped"){const l=r.collapsedSections.has("ungrouped");u.push(`
        <div class="st-pw-folder-section" data-section-id="ungrouped">
          <div class="st-pw-folder-header">
            <div class="st-pw-folder-title-wrap st-pw-folder-toggle" data-section-id="ungrouped">
              <i class="fa-solid fa-chevron-${l?"right":"down"} st-pw-folder-arrow"></i>
              <span class="st-pw-folder-name st-pw-muted">未分组</span>
              <span class="st-pw-folder-count">${o.length}</span>
            </div>
            ${r.multiSelectMode&&!l&&o.length>0?'<div class="st-pw-folder-actions"><button type="button" class="st-pw-link-btn st-pw-multi-select-section" title="一键全选未分组人设">全选本组</button></div>':""}
          </div>
          ${l?"":`<div class="st-pw-folder-body">${o.map(d=>kt(d,e)).join("")}</div>`}
        </div>
      `)}}return u.length?u.join(""):'<div class="st-pw-empty-state">无匹配人设</div>'}function Ct({forceRight:t=!1}={}){const e=Y(),a=document.querySelector("#PersonaManagement .persona_management_left_column"),n=document.querySelector("#st_pw_inline_left_panel"),s=document.querySelector("#st_pw_native_persona_helper");if(!e.enhanceNativePersonaPanel){ye(a),n?.remove(),s?.remove();return}const i=et(),c=i.find(T=>T.isActive)||null,p=De(),u=ie(),m=It()?.name||"",{characterGroups:b,customGroups:f,ungroupedMembers:w,sameNameBuckets:$}=Vt(i);if(r.activeFilter.startsWith("char:")&&!b.some(T=>T.id===r.activeFilter)&&(r.activeFilter="all"),r.activeFilter.startsWith("group:")&&!f.some(T=>T.id===r.activeFilter)&&(r.activeFilter="all"),r.activeFilter.startsWith("gparent:")){const T=r.activeFilter.slice(8);f.some(j=>rt(j.name).parent===T)||(r.activeFilter="all")}const g=c||i.find(T=>T.avatarId===r.selectedAvatarId)||i[0]||null;g&&!r.selectedAvatarId&&(r.selectedAvatarId=g.avatarId);const _=document.querySelector("#PersonaManagement"),o=document.querySelector("#PersonaManagement .persona_management_right_column");if(a){let T=n;if(T||(T=document.createElement("div"),T.id="st_pw_inline_left_panel",T.className="st-pw-inline-left-panel",a.insertBefore(T,a.firstChild)),Dt(T),!(!t&&document.activeElement&&T.contains(document.activeElement)&&document.activeElement.tagName==="SELECT"))if(r.useRawNativeLeftList){ye(a);const j=`
          <div class="st-pw-raw-mode-bar">
            <span class="st-pw-muted">当前为原生平铺列表</span>
            <button type="button" class="menu_button st-pw-mini-btn st-pw-toggle-raw-list-btn">
              <i class="fa-solid fa-folder-tree"></i> 切回分组接管视图
            </button>
          </div>
        `;(T.childElementCount===0||r.lastLeftRenderedHtml!==j)&&(r.lastLeftRenderedHtml=j,T.innerHTML=j,T.querySelector(".st-pw-toggle-raw-list-btn")?.addEventListener("click",()=>{r.useRawNativeLeftList=!1,Ct({forceRight:!0})}))}else{Fe(a);const j=r.searchQuery.trim().toLowerCase(),K=document.activeElement&&document.activeElement.id==="st_pw_inline_search_input",z=K?document.activeElement.selectionStart:null,$t=`
          ${Ta({mode:"inline",searchId:"st_pw_inline_search_input",charSelectId:"st_pw_inline_char_group_select",hostChars:u,currentCharName:m,settings:e,sameNameBuckets:$})}

          ${Ea(i,b,f,w)}
          ${Ia(e,u,m,p)}

          <div class="st-pw-persona-list st-pw-inline-persona-list is-view-${y(e.viewMode||"standard")}">
            ${ja(i,g?.avatarId,b,f,w,j)}
          </div>
        `;if(T.childElementCount===0||$t!==r.lastLeftRenderedHtml){const wt=T.querySelector(".st-pw-inline-persona-list"),at=wt?wt.scrollTop:r.savedInlineListScrollTop,A=_?_.scrollTop:0,O=a?a.scrollTop:0,G=T.offsetHeight;if(G>0&&(T.style.minHeight=`${G}px`),r.lastLeftRenderedHtml=$t,T.innerHTML=$t,K){const it=T.querySelector("#st_pw_inline_search_input");it&&(it.focus({preventScroll:!0}),typeof z=="number"&&it.setSelectionRange(z,z))}const W=T.querySelector("#st_pw_inline_search_input");let st=!1;W?.addEventListener("compositionstart",()=>{st=!0}),W?.addEventListener("compositionend",it=>{st=!1,r.searchQuery=it.target.value,r.savedInlineListScrollTop=0,Ct()}),W?.addEventListener("input",it=>{r.searchQuery=it.target.value,!(st||it.isComposing)&&(r.savedInlineListScrollTop=0,Ct())}),T.querySelector(".st-pw-inline-create-btn")?.addEventListener("click",()=>{document.querySelector("#create_dummy_persona")?.click()}),T.querySelector(".st-pw-inline-upload-btn")?.addEventListener("click",async()=>{await ze({targetAvatarId:""})}),T.querySelector(".st-pw-toggle-raw-list-btn")?.addEventListener("click",async()=>{r.useRawNativeLeftList=!0,Ct({forceRight:!0});try{await r.hostPersonasModule?.getUserAvatars?.(!0,dt())}catch{}}),Qe(T,g,i),T.querySelectorAll(".st-pw-persona-item").forEach(it=>{it.addEventListener("click",async gt=>{if(r.multiSelectMode||gt.target.closest(".st-pw-fav-btn")||gt.target.closest(".st-pw-use-persona-btn"))return;const pt=it.getAttribute("data-avatar-id");pt&&(r.selectedAvatarId=pt,r.expandedTraitIdx=null,await ue(pt),R())})});const ct=T.querySelector(".st-pw-inline-persona-list");ct&&(ct.scrollTop=at,ct.addEventListener("scroll",()=>{r.savedInlineListScrollTop=ct.scrollTop},{passive:!0})),a&&(a.scrollTop=O),_&&(_.scrollTop=A),requestAnimationFrame(()=>{T.style.minHeight="",ct&&Math.abs(ct.scrollTop-at)>2&&(ct.scrollTop=at),_&&Math.abs(_.scrollTop-A)>2&&(_.scrollTop=A)})}}}const l=document.querySelector("#persona_controls")||document.querySelector("#persona_description_lorebook")||document.querySelector("#persona_description");if(!l||!g)return;let d=s;if(d||(d=document.createElement("div"),d.id="st_pw_native_persona_helper",d.className="st-pw-inline-right-workbench"),d.className="st-pw-inline-right-workbench",l.id==="persona_description"?d.nextElementSibling!==l&&l.insertAdjacentElement("beforebegin",d):d.previousElementSibling!==l&&l.insertAdjacentElement("afterend",d),!t&&document.activeElement&&d.contains(document.activeElement)&&(document.activeElement.tagName==="INPUT"||document.activeElement.tagName==="TEXTAREA"||document.activeElement.tagName==="SELECT")&&document.activeElement.type!=="checkbox")return;const h=g.meta,v=g.lorebook||"",S=m&&h.boundCharacters.some(T=>T.toLowerCase()===m.toLowerCase()),E=u.filter(T=>!h.boundCharacters.some(j=>j.toLowerCase()===T.name.toLowerCase())),x=jt("right:binding"),L=jt("right:worldbooks"),C=jt("right:traits"),P=h.extraWorldbooks.filter(T=>T.enabled).length,F=h.traits.filter(T=>T.enabled).length,Q=nt(h),D=`${Q.length===0?"未分组":Q.length===1?`组:${Q[0]}`:`${Q.length}组:${Q[0]}+`} · 绑${h.boundCharacters.length}卡`,N=`
    <!-- 0. 使用足迹统计（聊过几个角色卡 · 几个聊天档 · 聊了多久） -->
    ${Na(g)}

    <!-- 1. 分组、标签与角色分组绑定 -->
    <div class="st-pw-block ${x?"is-block-collapsed":""}">
      <div class="st-pw-block-header">
        ${Pt("right:binding","分组与绑定角色卡",D)}
        <div class="st-pw-inline-header-btns">
          ${!x&&m&&!S?`<button type="button" id="st_pw_bind_current_char_btn" class="menu_button st-pw-mini-btn" data-char="${y(m)}">+ 绑到当前角色「${I(m)}」</button>`:""}
          <button type="button" class="menu_button st-pw-mini-btn st-pw-preview-active-prompt-btn">生效预览</button>
          <button type="button" class="menu_button st-pw-mini-btn st-pw-native-wardrobe-btn" title="打开独立双栏大窗口">独立窗口</button>
        </div>
      </div>

      ${x?"":`
            <div class="st-pw-detail-meta-inputs">
              <input type="text" id="st_pw_detail_tags" class="text_pole" placeholder="标签 (逗号分隔)" value="${y(h.tags.join(", "))}" />
            </div>

            ${qa(g,e)}

            ${Ma(g,E,m)}
          `}
    </div>

    <!-- 1.5 变体克隆 & 状态快照预设 -->
    ${Ua(g)}

    <!-- 2. 世界书绑定（主世界书 + 附加世界书） -->
    <div class="st-pw-block ${L?"is-block-collapsed":""}">
      <div class="st-pw-block-header">
        ${Pt("right:worldbooks","世界书绑定",`${v?`主:${v}`:"未绑主书"}${P?` · +${P}书`:""}`)}
      </div>
      ${L?"":`
            <div class="st-pw-wb-bind-row">
              <span class="st-pw-field-label">主世界书</span>
              <select id="st_pw_primary_book_select" class="text_pole st-pw-flex-select">
                <option value="">— 未绑定 —</option>
                ${p.map(T=>`<option value="${y(T)}" ${v===T?"selected":""}>${I(T)}</option>`).join("")}
              </select>
              <button type="button" class="menu_button st-pw-mini-btn st-pw-act-popup-book" data-book="${y(v)}" ${v?"":"disabled"}>
                查看条目
              </button>
              <button type="button" class="menu_button st-pw-mini-btn st-pw-act-jump-book" data-book="${y(v)}" ${v?"":"disabled"}>
                跳转编辑器
              </button>
            </div>

            <div class="st-pw-wb-bind-row">
              <span class="st-pw-field-label">附加书</span>
              <select id="st_pw_add_extra_book_select" class="text_pole st-pw-flex-select">
                <option value="">添加额外关联世界书…</option>
                ${p.filter(T=>T!==v&&!h.extraWorldbooks.some(j=>j.name===T)).map(T=>`<option value="${y(T)}">${I(T)}</option>`).join("")}
              </select>
              <button type="button" id="st_pw_add_extra_book_btn" class="menu_button st-pw-mini-btn">添加</button>
            </div>

            ${h.extraWorldbooks.length>0?`
                  <div class="st-pw-compact-rows">
                    ${h.extraWorldbooks.map((T,j)=>`
                          <div class="st-pw-compact-row ${T.enabled?"":"is-disabled"}" data-idx="${j}">
                            <input type="checkbox" class="st-pw-toggle-extra-book" data-idx="${j}" ${T.enabled?"checked":""} />
                            <span class="st-pw-row-main-text">${I(T.name)}</span>
                            <button type="button" class="menu_button st-pw-mini-btn st-pw-act-popup-book" data-book="${y(T.name)}">条目</button>
                            <button type="button" class="menu_button st-pw-mini-btn st-pw-act-jump-book" data-book="${y(T.name)}">跳转</button>
                            <button type="button" class="st-pw-icon-btn st-pw-remove-extra-book" data-idx="${j}" title="移除"><i class="fa-solid fa-xmark"></i></button>
                          </div>
                        `).join("")}
                  </div>
                `:""}
          `}
    </div>

    <!-- 3. 随身设定 & 私密备注 -->
    <div class="st-pw-block ${C?"is-block-collapsed":""}">
      <div class="st-pw-block-header">
        ${Pt("right:traits",`随身设定 (${F}/${h.traits.length})`,`${F}/${h.traits.length} 启用${h.note?" · 有备注":""}`)}
        ${C?"":'<button type="button" id="st_pw_add_trait_btn" class="menu_button st-pw-mini-btn">+ 添加设定</button>'}
      </div>
      ${C?"":`
            ${h.traits.length===0?'<div class="st-pw-muted-hint">可添加随该 User 独立开关的补充设定片段（支持常驻或关键词触发）。</div>':`
                  <div class="st-pw-compact-rows">
                    ${h.traits.map((T,j)=>{const K=r.expandedTraitIdx===j,z=T.triggerMode==="keyword";return`
                          <div class="st-pw-trait-row ${T.enabled?"":"is-disabled"}" data-idx="${j}">
                            <div class="st-pw-compact-row">
                              <input type="checkbox" class="st-pw-trait-enable" data-idx="${j}" ${T.enabled?"checked":""} />
                              <button type="button" class="st-pw-mode-tag ${z?"is-keyword":"is-constant"} st-pw-trait-toggle-mode" data-idx="${j}" title="点击切换常驻 / 关键词">
                                <span class="st-pw-dot"></span>${z?"关键词":"常驻"}
                              </button>
                              <span class="st-pw-row-main-text st-pw-trait-expand" data-idx="${j}">
                                ${I(T.title||`设定 #${j+1}`)}
                                ${z&&T.keywords?`<small class="st-pw-muted"> (${I(T.keywords)})</small>`:""}
                              </span>
                              <button type="button" class="st-pw-icon-btn st-pw-trait-expand" data-idx="${j}">
                                <i class="fa-solid fa-chevron-${K?"up":"down"}"></i>
                              </button>
                              <button type="button" class="st-pw-icon-btn st-pw-trait-delete" data-idx="${j}" title="删除">
                                <i class="fa-solid fa-xmark"></i>
                              </button>
                            </div>
                            ${K?`
                                  <div class="st-pw-trait-editor">
                                    <div class="st-pw-form-grid">
                                      <input type="text" class="text_pole st-pw-trait-title" data-idx="${j}" placeholder="标题" value="${y(T.title)}" />
                                      <input type="text" class="text_pole st-pw-trait-keywords" data-idx="${j}" placeholder="触发关键词（逗号分隔，仅关键词模式生效）" value="${y(T.keywords||"")}" />
                                    </div>
                                    <textarea class="text_pole st-pw-trait-content" data-idx="${j}" rows="4" placeholder="设定内容…">${I(T.content||"")}</textarea>
                                  </div>
                                `:""}
                          </div>
                        `}).join("")}
                  </div>
                `}
            <div class="st-pw-inline-note-row">
              <input type="text" id="st_pw_private_note" class="text_pole" placeholder="私密备注（仅自己可见，不发给 AI）…" value="${y(h.note)}" />
            </div>
          `}
    </div>
  `;if(d.childElementCount>0&&N===r.lastRightRenderedHtml)return;const J=_?_.scrollTop:0,B=o?o.scrollTop:0,tt=d.offsetHeight;tt>0&&(d.style.minHeight=`${tt}px`),r.lastRightRenderedHtml=N,d.innerHTML=N,Dt(d),d.querySelector(".st-pw-native-wardrobe-btn")?.addEventListener("click",()=>{Ce(g.avatarId)}),Qe(d,g,i),o&&(o.scrollTop=B),_&&(_.scrollTop=J),requestAnimationFrame(()=>{d.style.minHeight="",_&&Math.abs(_.scrollTop-J)>2&&(_.scrollTop=J)})}function R(){ge();const t=et().find(s=>s.isActive),e=document.querySelector("#st_pw_drawer_active_user"),a=document.querySelector("#st_pw_drawer_primary_book"),n=document.querySelector("#st_pw_drawer_extra_summary");if(e){const s=t?nt(t.meta):[];e.textContent=t?`${t.name}${s.length?` (${s.join(" / ")})`:""}`:"未检测到"}if(a&&(a.textContent=t?.lorebook||"未绑定"),n){const s=t?t.meta.extraWorldbooks.filter(c=>c.enabled).length:0,i=t?t.meta.traits.filter(c=>c.enabled).length:0;n.textContent=`${s} 附加书 · ${i} 随身设定`}Ct(),At()}function qs(t,{isBoundToChar:e=!1,isHighlighted:a=!1,showUnlinkBtn:n=!1,selectedAvatarId:s=""}={}){const i=t.meta.extraWorldbooks.filter(w=>w.enabled).length,c=t.meta.traits.filter(w=>w.enabled).length,p=Array.isArray(t.meta.presets)?t.meta.presets:[],u=Ut(t.avatarId),m=u.charCount>0||u.chatCount>0||u.durationMs>0,b=Rt(t.avatarId),f=s&&s===t.avatarId;return`
    <div class="st-pw-persona-item st-pw-picker-card ${f?"is-selected":""} ${t.isActive?"is-active-user":""}" data-avatar-id="${y(t.avatarId)}">
      <img class="st-pw-item-avatar b-loaded loaded" src="${y(t.avatarUrl)}" data-real-src="${y(t.avatarUrl)}" data-no-lazy="1" data-loaded="true" data-avatar-id="${y(t.avatarId)}" data-fallback-src="${y(b)}" decoding="async" alt="" />
      <div class="st-pw-item-main">
        <div class="st-pw-item-title-line">
          <span class="st-pw-item-name">${I(t.name)}</span>
          ${ma(t.meta)}
          ${a?'<span class="st-pw-tiny-tag st-pw-used-tag" title="本聊天档内曾使用过此 User">本档曾用</span>':""}
          ${t.isActive?'<span class="st-pw-tiny-tag">当前</span>':""}
        </div>
        <div class="st-pw-item-sub-line">
          ${t.lorebook?`<span class="st-pw-item-book">${I(t.lorebook)}</span>`:'<span class="st-pw-muted">未绑书</span>'}
          ${i?`<span>+${i}书</span>`:""}
          ${c?`<span>· ${c}设定</span>`:""}
          ${m?`<span class="st-pw-usage-badge">· ${u.charCount}角/${u.chatCount}档/${Me(u.durationMs)}</span>`:""}
          ${t.meta.note?`<span class="st-pw-muted">· ${I(t.meta.note)}</span>`:""}
        </div>
        ${p.length>0?`
              <div class="st-pw-picker-preset-row">
                ${p.map(w=>`
                      <button type="button" class="st-pw-picker-preset-pill ${t.meta.activePresetId===w.id?"is-active-preset":""}" data-avatar-id="${y(t.avatarId)}" data-preset-id="${y(w.id)}" title="选用此 User 并立即切换至状态快照「${y(w.name)}」">
                        <i class="fa-solid fa-bolt"></i> ${I(w.name)}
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
        <button type="button" class="menu_button st-pw-mini-btn ${f?"st-pw-primary-btn":""} st-pw-picker-choose-btn" data-avatar-id="${y(t.avatarId)}">
          ${f?"✓ 已选":"选用"}
        </button>
      </div>
    </div>
  `}function Ke(t,{title:e="选择本次聊天 User 人设",subtitle:a="",currentChar:n=null,connectedIds:s=[],highlightedIds:i=new Set,selectedAvatarId:c="",compactEmbed:p=!1,hasRemoveAllBtn:u=!1,onSelect:m=null,onKeepCurrent:b=null,onRemoveAll:f=null,onOpenWardrobe:w=null}={}){if(!t)return;const $=Y(),g=String(n?.name||"").trim();let _="",o=!1,l=new Set(r.collapsedSections);const d=E=>{const x=new Set(s.filter(Boolean));if(g){const L=g.toLowerCase();for(const C of E)C.meta.boundCharacters.some(P=>P.toLowerCase()===L)&&x.add(C.avatarId)}return x},h=et();let v=d(h).size>0?"char_bound":"all";function S(){const E=et(),x=E.find(A=>A.isActive)||null,L=d(E),{customGroups:C}=Vt(E),P=$.sortBy||"default",F=$.viewMode||"standard",Q=_.trim().toLowerCase(),D=re(C);v==="char_bound"&&L.size===0&&(v="all"),v.startsWith("group:")&&!C.some(A=>A.id===v)&&(v=L.size>0?"char_bound":"all"),v.startsWith("gparent:")&&!D.some(A=>A.kind==="parent"&&A.sectionId===v)&&(v=L.size>0?"char_bound":"all");const N=E.filter(A=>A.meta.favorite).length,J=E.filter(A=>{const O=Ut(A.avatarId);return O.chatCount>0||O.durationMs>0}).length,B=document.activeElement&&t.contains(document.activeElement)&&document.activeElement.classList.contains("st-pw-picker-search"),tt=B?document.activeElement.selectionStart:null,T=t.querySelector(".st-pw-picker-list"),j=T?T.scrollTop:0;let K="";const z=A=>qs(A,{isBoundToChar:L.has(A.avatarId),isHighlighted:i.has(A.avatarId),showUnlinkBtn:!!g,selectedAvatarId:c});if(v==="char_bound"){const A=lt(E.filter(O=>L.has(O.avatarId)&&mt(O,Q)),P);K=A.length?`<div class="st-pw-flat-list-body">${A.map(z).join("")}</div>`:'<div class="st-pw-empty-state">无匹配的绑定人设，可切换上方「全部」或分组标签选用其他 User</div>'}else if(v==="fav"){const A=lt(E.filter(O=>O.meta.favorite&&mt(O,Q)),P);K=A.length?`<div class="st-pw-flat-list-body">${A.map(z).join("")}</div>`:'<div class="st-pw-empty-state">暂无收藏的 User</div>'}else if(v==="chatted"){const A=lt(E.filter(O=>{const G=Ut(O.avatarId);return(G.chatCount>0||G.durationMs>0)&&mt(O,Q)}),P);K=A.length?`<div class="st-pw-flat-list-body">${A.map(z).join("")}</div>`:'<div class="st-pw-empty-state">暂无有聊天记录的 User</div>'}else if(v.startsWith("gparent:")){const A=v.slice(8),O=lt(E.filter(G=>nt(G.meta).some(W=>rt(W).parent===A)&&mt(G,Q)),P);K=O.length?`<div class="st-pw-flat-list-body">${O.map(z).join("")}</div>`:'<div class="st-pw-empty-state">该大类下无匹配 User</div>'}else if(v.startsWith("group:")){const A=C.find(G=>G.id===v),O=lt((A?A.members:[]).filter(G=>mt(G,Q)),P);K=O.length?`<div class="st-pw-flat-list-body">${O.map(z).join("")}</div>`:'<div class="st-pw-empty-state">该分组下无匹配 User</div>'}else if(!Q&&C.length>0){const A=[];if(L.size>0&&g){const W=`picker_char:${g}`,st=l.has(W),ct=lt(E.filter(it=>L.has(it.avatarId)),P);A.push(`
            <div class="st-pw-folder-section" data-section-id="${y(W)}">
              <div class="st-pw-folder-header">
                <div class="st-pw-folder-title-wrap st-pw-picker-folder-toggle" data-section-id="${y(W)}">
                  <i class="fa-solid fa-chevron-${st?"right":"down"} st-pw-folder-arrow"></i>
                  <i class="fa-solid fa-user-tag st-pw-folder-icon"></i>
                  <span class="st-pw-folder-name">${I(g)}（当前角色绑定）</span>
                  <span class="st-pw-folder-count">${ct.length}</span>
                </div>
              </div>
              ${st?"":`<div class="st-pw-folder-body">${ct.map(z).join("")}</div>`}
            </div>
          `)}for(const W of D)if(W.kind==="leaf"){const st=W.group,ct=l.has(st.id),it=lt(st.members,P);if(it.length===0)continue;A.push(`
              <div class="st-pw-folder-section" data-section-id="${y(st.id)}">
                <div class="st-pw-folder-header">
                  <div class="st-pw-folder-title-wrap st-pw-picker-folder-toggle" data-section-id="${y(st.id)}">
                    <i class="fa-solid fa-chevron-${ct?"right":"down"} st-pw-folder-arrow"></i>
                    <i class="fa-${st.isSameNameGroup?"solid fa-user-group":"regular fa-folder"} st-pw-folder-icon"></i>
                    <span class="st-pw-folder-name">${I(st.name)}</span>
                    <span class="st-pw-folder-count">${it.length}</span>
                    ${st.isSameNameGroup?'<span class="st-pw-tiny-tag st-pw-samename-tag">同名</span>':""}
                  </div>
                </div>
                ${ct?"":`<div class="st-pw-folder-body">${it.map(z).join("")}</div>`}
              </div>
            `)}else{if(W.uniqueCount===0)continue;const st=l.has(W.sectionId),ct=W.directGroup?lt(W.directGroup.members,P):[],it=W.children.map(gt=>{const pt=lt(gt.group.members,P);if(pt.length===0)return"";const Zt=l.has(gt.group.id);return`
                  <div class="st-pw-folder-section st-pw-subfolder-section" data-section-id="${y(gt.group.id)}">
                    <div class="st-pw-folder-header">
                      <div class="st-pw-folder-title-wrap st-pw-picker-folder-toggle" data-section-id="${y(gt.group.id)}">
                        <i class="fa-solid fa-chevron-${Zt?"right":"down"} st-pw-folder-arrow"></i>
                        <i class="fa-solid fa-folder-tree st-pw-folder-icon"></i>
                        <span class="st-pw-folder-name">${I(gt.childName)}</span>
                        <span class="st-pw-folder-count">${pt.length}</span>
                      </div>
                    </div>
                    ${Zt?"":`<div class="st-pw-folder-body">${pt.map(z).join("")}</div>`}
                  </div>
                `}).filter(Boolean).join("");A.push(`
              <div class="st-pw-folder-section st-pw-parent-folder-section" data-section-id="${y(W.sectionId)}">
                <div class="st-pw-folder-header st-pw-parent-folder-header">
                  <div class="st-pw-folder-title-wrap st-pw-picker-folder-toggle" data-section-id="${y(W.sectionId)}">
                    <i class="fa-solid fa-chevron-${st?"right":"down"} st-pw-folder-arrow"></i>
                    <i class="fa-solid fa-folder${st?"":"-open"} st-pw-folder-icon"></i>
                    <span class="st-pw-folder-name">${I(W.parentName)}</span>
                    <span class="st-pw-folder-count">${W.uniqueCount}</span>
                    <span class="st-pw-tiny-tag">${W.children.length}子组</span>
                  </div>
                </div>
                ${st?"":`
                      ${ct.length?`<div class="st-pw-folder-body">${ct.map(z).join("")}</div>`:""}
                      <div class="st-pw-subfolders-wrap">${it}</div>
                    `}
              </div>
            `)}const O=new Set(C.flatMap(W=>W.members.map(st=>st.avatarId))),G=lt(E.filter(W=>!O.has(W.avatarId)&&!L.has(W.avatarId)),P);if(G.length>0){const W=l.has("picker_ungrouped");A.push(`
            <div class="st-pw-folder-section" data-section-id="picker_ungrouped">
              <div class="st-pw-folder-header">
                <div class="st-pw-folder-title-wrap st-pw-picker-folder-toggle" data-section-id="picker_ungrouped">
                  <i class="fa-solid fa-chevron-${W?"right":"down"} st-pw-folder-arrow"></i>
                  <span class="st-pw-folder-name st-pw-muted">其他未分组</span>
                  <span class="st-pw-folder-count">${G.length}</span>
                </div>
              </div>
              ${W?"":`<div class="st-pw-folder-body">${G.map(z).join("")}</div>`}
            </div>
          `)}K=A.length?A.join(""):'<div class="st-pw-empty-state">暂无人设</div>'}else{const A=lt(E.filter(O=>mt(O,Q)),P);K=A.length?`<div class="st-pw-flat-list-body">${A.map(z).join("")}</div>`:'<div class="st-pw-empty-state">无匹配人设</div>'}if(t.innerHTML=`
      <div class="st-pw-picker-wrap ${p?"is-compact-embed":""}">
        ${p?"":`
              <div class="st-pw-picker-header">
                <div class="st-pw-picker-title-group">
                  ${n?.avatarUrl?`<img class="st-pw-picker-char-avatar" src="${y(n.avatarUrl)}" alt="" onerror="this.style.display='none'" />`:'<i class="fa-solid fa-masks-theater st-pw-picker-icon"></i>'}
                  <div class="st-pw-picker-titles">
                    <div class="st-pw-picker-main-title">${I(e)}</div>
                    <div class="st-pw-picker-sub-title">
                      ${a?`${I(a)} · `:""}当前使用：<strong>${I(x?.name||"无")}</strong>
                    </div>
                  </div>
                </div>
              </div>
            `}

        <div class="st-pw-picker-toolbar">
          <input type="text" class="text_pole st-pw-picker-search" placeholder="搜索 User、分组、标签、世界书…" value="${y(_)}" autocomplete="off" />
          <select class="text_pole st-pw-sort-select st-pw-picker-sort" title="排序方式">
            <option value="default" ${P==="default"?"selected":""}>排序：默认</option>
            <option value="recent" ${P==="recent"?"selected":""}>排序：最近使用</option>
            <option value="duration" ${P==="duration"?"selected":""}>排序：聊天时长</option>
            <option value="chats" ${P==="chats"?"selected":""}>排序：聊天档数</option>
            <option value="fav" ${P==="fav"?"selected":""}>排序：收藏优先</option>
            <option value="name" ${P==="name"?"selected":""}>排序：名称 A-Z</option>
          </select>
          <div class="st-pw-view-seg" role="group" aria-label="视图切换">
            <button type="button" class="st-pw-view-seg-btn ${F==="standard"?"active":""}" data-view-mode="standard" title="标准双行视图"><i class="fa-solid fa-bars"></i></button>
            <button type="button" class="st-pw-view-seg-btn ${F==="compact"?"active":""}" data-view-mode="compact" title="紧凑单行视图"><i class="fa-solid fa-grip-lines"></i></button>
            <button type="button" class="st-pw-view-seg-btn ${F==="grid"?"active":""}" data-view-mode="grid" title="头像宫格视图"><i class="fa-solid fa-border-all"></i></button>
          </div>
        </div>

        <div class="st-pw-group-tabs st-pw-picker-tabs">
          ${L.size>0?`
                <button type="button" class="st-pw-filter-pill ${v==="char_bound"?"active":""}" data-picker-tab="char_bound">
                  <i class="fa-solid fa-star"></i> 当前角色绑定 (${L.size})
                </button>
              `:""}
          <button type="button" class="st-pw-filter-pill ${v==="all"?"active":""}" data-picker-tab="all">
            全部 (${E.length})
          </button>
          ${J>0?`<button type="button" class="st-pw-filter-pill ${v==="chatted"?"active":""}" data-picker-tab="chatted">已聊过 (${J})</button>`:""}
          ${N>0?`<button type="button" class="st-pw-filter-pill ${v==="fav"?"active":""}" data-picker-tab="fav">收藏 (${N})</button>`:""}
          ${D.length<=3&&C.length<=4?D.map(A=>A.kind==="parent"?`
                        <button type="button" class="st-pw-filter-pill ${v===A.sectionId?"active":""}" data-picker-tab="${y(A.sectionId)}">
                          <i class="fa-solid fa-folder-open"></i> ${I(A.parentName)} (${A.uniqueCount})
                        </button>
                      `:`
                        <button type="button" class="st-pw-filter-pill ${v===A.group.id?"active":""}" data-picker-tab="${y(A.group.id)}">
                          ${I(A.group.name)} (${A.group.members.length})
                        </button>
                      `).join(""):`
                <select class="text_pole st-pw-char-filter-select st-pw-picker-group-select ${v.startsWith("group:")||v.startsWith("gparent:")?"is-active-select":""}">
                  <option value="all">按分组筛选 (${C.length})…</option>
                  ${D.map(A=>{if(A.kind==="leaf")return`<option value="${y(A.group.id)}" ${v===A.group.id?"selected":""}>📁 ${I(A.group.name)} (${A.group.members.length})</option>`;const O=`<option value="${y(A.sectionId)}" ${v===A.sectionId?"selected":""}>📁 ${I(A.parentName)} · 全部 (${A.uniqueCount})</option>`,G=A.children.map(W=>`<option value="${y(W.group.id)}" ${v===W.group.id?"selected":""}>　├ 📂 ${I(W.childName)} (${W.group.members.length})</option>`).join("");return O+G}).join("")}
                </select>
              `}
        </div>

        <div class="st-pw-persona-list st-pw-picker-list is-view-${y(F)}">
          ${K}
        </div>

        <div class="st-pw-picker-footer">
          <div class="st-pw-picker-footer-left">
            ${g?`
                  <label class="st-pw-picker-bind-chk" title="勾选后，若从「全部」或其他分组选用了尚未绑定此角色的 User，会自动将其加入「${y(g)}」的角色组">
                    <input type="checkbox" class="st-pw-picker-auto-bind" ${o?"checked":""} />
                    <span>顺便绑到「${I(g)}」</span>
                  </label>
                `:""}
          </div>
          ${p?"":`
                <div class="st-pw-picker-footer-btns">
                  ${u&&L.size>0?'<button type="button" class="menu_button st-pw-mini-btn st-pw-picker-remove-all-btn">清空此卡绑定</button>':""}
                  <button type="button" class="menu_button st-pw-mini-btn st-pw-picker-open-wardrobe-btn">
                    <i class="fa-solid fa-id-card-clip"></i> 打开人设管理
                  </button>
                  <button type="button" class="menu_button st-pw-mini-btn st-pw-primary-btn st-pw-picker-keep-btn">
                    保持当前 (${I(x?.name||"不切换")})
                  </button>
                </div>
              `}
        </div>
      </div>
    `,Dt(t),B){const A=t.querySelector(".st-pw-picker-search");A&&(A.focus({preventScroll:!0}),typeof tt=="number"&&A.setSelectionRange(tt,tt))}const $t=t.querySelector(".st-pw-picker-list");$t&&j>0&&($t.scrollTop=j);const wt=t.querySelector(".st-pw-picker-search");wt?.addEventListener("keydown",A=>{A.key==="Enter"&&(A.preventDefault(),A.stopPropagation())});let at=!1;wt?.addEventListener("compositionstart",()=>{at=!0}),wt?.addEventListener("compositionend",A=>{at=!1,_=A.target.value,S()}),wt?.addEventListener("input",A=>{_=A.target.value,!(at||A.isComposing)&&S()}),t.querySelector(".st-pw-picker-sort")?.addEventListener("change",A=>{$.sortBy=A.target.value||"default",A.target.blur?.(),M(),U(),S()}),t.querySelectorAll(".st-pw-view-seg-btn[data-view-mode]").forEach(A=>{A.addEventListener("click",O=>{O.stopPropagation(),$.viewMode=A.getAttribute("data-view-mode")||"standard",M(),U(),S()})}),t.querySelectorAll("[data-picker-tab]").forEach(A=>{A.addEventListener("click",O=>{O.stopPropagation(),v=A.getAttribute("data-picker-tab")||"all",S()})}),t.querySelector(".st-pw-picker-group-select")?.addEventListener("change",A=>{v=A.target.value||"all",A.target.blur?.(),S()}),t.querySelectorAll(".st-pw-picker-folder-toggle").forEach(A=>{A.addEventListener("click",O=>{O.stopPropagation();const G=A.getAttribute("data-section-id");G&&(l.has(G)?l.delete(G):l.add(G),S())})}),t.querySelector(".st-pw-picker-auto-bind")?.addEventListener("change",A=>{o=!!A.target.checked}),t.querySelectorAll(".st-pw-fav-btn").forEach(A=>{A.addEventListener("click",O=>{O.stopPropagation();const G=A.getAttribute("data-avatar-id");if(!G)return;const W=ot(G);W.favorite=!W.favorite,M(),U(),S()})}),t.querySelectorAll(".st-pw-picker-unlink-one").forEach(A=>{A.addEventListener("click",async O=>{O.stopPropagation();const G=A.getAttribute("data-avatar-id");!G||!g||(await Yt(G,g),S())})}),t.querySelectorAll(".st-pw-picker-preset-pill").forEach(A=>{A.addEventListener("click",async O=>{O.stopPropagation();const G=A.getAttribute("data-avatar-id"),W=A.getAttribute("data-preset-id")||"";G&&await m?.({avatarId:G,presetId:W,autoBind:o})})}),t.querySelectorAll(".st-pw-picker-card").forEach(A=>{A.addEventListener("click",async O=>{if(O.target.closest(".st-pw-fav-btn")||O.target.closest(".st-pw-picker-unlink-one")||O.target.closest(".st-pw-picker-preset-pill"))return;O.stopPropagation();const G=A.getAttribute("data-avatar-id");G&&await m?.({avatarId:G,presetId:"",autoBind:o})})}),t.querySelector(".st-pw-picker-keep-btn")?.addEventListener("click",A=>{A.stopPropagation(),b?.()}),t.querySelector(".st-pw-picker-remove-all-btn")?.addEventListener("click",A=>{A.stopPropagation(),f?.()}),t.querySelector(".st-pw-picker-open-wardrobe-btn")?.addEventListener("click",A=>{A.stopPropagation(),w?.()})}S()}async function be({avatarId:t,presetId:e="",autoBind:a=!1,charName:n="",lockToChatIfEnabled:s=!0}={}){if(t){if(await vt(),a&&n&&await Et(t,n,{skipRefresh:!0}),await ue(t,{allowChatAutoLock:s}),e){const i=et().find(c=>c.avatarId===t);i&&await ke(i,e)}if(s)try{const i=V();typeof r.hostPersonasModule?.lockPersona=="function"?await r.hostPersonasModule.lockPersona("chat"):typeof r.hostPersonasModule?.setPersonaLockState=="function"?await r.hostPersonasModule.setPersonaLockState(!0,"chat"):i.chatMetadata&&typeof i.chatMetadata=="object"&&(i.chatMetadata.persona=t,i.saveMetadataDebounced?.()),i.chatMetadata&&typeof i.chatMetadata=="object"&&!i.chatMetadata.persona&&(i.chatMetadata.persona=t,i.saveMetadataDebounced?.())}catch{}U(),R()}}function he(t){let e=null,a,n=!1;try{e=V().powerUserSettings||globalThis.power_user,e&&e.default_persona&&(a=e.default_persona,n=!0,e.default_persona=null)}catch{}const s=()=>{n&&e&&!e.default_persona&&(e.default_persona=a)};try{const c=(V()?.Popup||r.hostPopupModule?.Popup)?.util?.popups?.find(p=>p?.dlg===t);if(c&&typeof c.complete=="function"){Promise.resolve(c.complete(null)).finally(()=>{setTimeout(s,35)});return}}catch{}const i=t.querySelector(".popup-button-ok");if(i)i.click();else try{t.close?.()}catch{}setTimeout(s,35)}function Ms(t){if(!(t instanceof HTMLElement)||t.dataset.stPwTaken==="1"||!Y().takeoverChatPersonaSelector)return;const e=t.querySelector(".popup-content"),a=e?.querySelector(".persona-list.avatars_inline");if(!e||!a)return;t.dataset.stPwTaken="1";const n=new Map,s=new Set;if(a.querySelectorAll('.avatar[data-type="persona"][data-pid]').forEach(b=>{const f=String(b.getAttribute("data-pid")||"").trim();f&&(n.set(f,b),b.classList.contains("is_active")&&s.add(f))}),r.pendingNewChatPersonaChoice&&r.pendingNewChatPersonaChoice.confirmed&&r.pendingNewChatPersonaChoice.suppressPopupUntil>Date.now()){const b=r.pendingNewChatPersonaChoice;b.consumedByPopup=!0,r.pendingNewChatPersonaChoice=null,t.style.display="none",t.style.opacity="0",t.style.pointerEvents="none",setTimeout(async()=>{b.autoBind&&b.charName&&await Et(b.avatarId,b.charName,{skipRefresh:!0});const f=n.get(b.avatarId);f?(f.click(),setTimeout(async()=>{if(ot(b.avatarId).lastUsedAt=Date.now(),b.presetId&&!b.appliedFallback){const w=et().find($=>$.avatarId===b.avatarId);w&&await ke(w,b.presetId)}M(),R()},50)):(he(t),b.appliedFallback||setTimeout(async()=>{await be({avatarId:b.avatarId,presetId:b.presetId,autoBind:!1,charName:b.charName,lockToChatIfEnabled:!0})},40))},0);return}const i=It(),c=t.querySelector('.popup-controls .popup-button-custom[data-result="2"]'),p=e.querySelector("h3")?.textContent?.trim()||"";t.classList.add("st-pw-chat-picker-dialog"),Array.from(e.children).forEach(b=>{b instanceof HTMLElement&&(b.style.display="none")});const u=document.createElement("div");u.className="st-pw-chat-picker-host",u.addEventListener("mousedown",b=>b.stopPropagation()),u.addEventListener("touchstart",b=>b.stopPropagation(),{passive:!0}),e.appendChild(u);const m=i?.name?`为「${i.name}」选择聊天 User`:p||"选择聊天 User 人设";Ke(u,{title:m,subtitle:n.size>0?`已关联 ${n.size} 套人设，也可切到全部分组任选`:"",currentChar:i,connectedIds:[...n.keys()],highlightedIds:s,hasRemoveAllBtn:!!c,onSelect:async({avatarId:b,presetId:f,autoBind:w})=>{w&&i?.name&&await Et(b,i.name,{skipRefresh:!0});const $=n.get(b);$?($.click(),setTimeout(async()=>{try{if(ot(b).lastUsedAt=Date.now(),f){const g=et().find(_=>_.avatarId===b);g&&await ke(g,f)}M(),R()}catch{}},60)):(he(t),setTimeout(async()=>{await be({avatarId:b,presetId:f,autoBind:!1,charName:i?.name||"",lockToChatIfEnabled:!0})},40))},onKeepCurrent:()=>{he(t)},onRemoveAll:async()=>{if(i?.name){const b=i.name.toLowerCase();for(const f of et())f.meta.boundCharacters.some(w=>w.toLowerCase()===b)&&(f.meta.boundCharacters=f.meta.boundCharacters.filter(w=>w.toLowerCase()!==b));M(),U()}c?c.click():he(t),setTimeout(()=>R(),50)},onOpenWardrobe:()=>{he(t),setTimeout(()=>Qt(),40)}})}function Ns(t){if(!(t instanceof HTMLElement)||t.dataset.stPwNewChatEnhanced==="1"||!Y().takeoverChatPersonaSelector)return;const e=t.querySelector("#del_chat_checkbox"),a=t.querySelector(".popup-content");if(!e||!a)return;t.dataset.stPwNewChatEnhanced="1",r.pendingNewChatPersonaChoice=null;const n=It();let s=!1,i="",c="",p=!1;const u=document.createElement("div");u.className="st-pw-newchat-inline-box",u.addEventListener("mousedown",b=>b.stopPropagation()),u.addEventListener("touchstart",b=>b.stopPropagation(),{passive:!0}),a.appendChild(u),t.querySelector(".popup-button-ok")?.addEventListener("click",()=>{i&&(r.pendingNewChatPersonaChoice={avatarId:i,presetId:c,autoBind:p,charName:n?.name||"",confirmed:!0,consumedByPopup:!1,appliedFallback:!1,suppressPopupUntil:Date.now()+5e3})},!0),t.querySelector(".popup-button-cancel")?.addEventListener("click",()=>{r.pendingNewChatPersonaChoice=null}),t.addEventListener("cancel",()=>{r.pendingNewChatPersonaChoice=null});function m(){const b=et(),f=b.find(_=>_.isActive)||b[0]||null,w=i&&b.find(_=>_.avatarId===i)||f,$=c&&w?(w.meta?.presets||[]).find(_=>_.id===c):null,g=n?.name?b.filter(_=>_.meta.boundCharacters.some(o=>o.toLowerCase()===n.name.toLowerCase())).length:0;if(t.classList.toggle("st-pw-newchat-expanded-dialog",s),u.innerHTML=`
      <div class="st-pw-newchat-bar ${i?"has-explicit-choice":""}">
        <div class="st-pw-newchat-cur">
          ${w?`<img class="st-pw-newchat-avatar b-loaded loaded" src="${y(w.avatarUrl)}" data-avatar-id="${y(w.avatarId)}" data-fallback-src="${y(Rt(w.avatarId))}" alt="" />`:""}
          <div class="st-pw-newchat-info">
            <div class="st-pw-newchat-label">
              ${i?"已选新档 User：":"新聊天 User："}<strong>${I(w?.name||"默认")}</strong>
              ${$?`<span class="st-pw-tiny-tag">⚡ ${I($.name)}</span>`:""}
            </div>
            <div class="st-pw-newchat-sub">
              ${!i&&g>=2?`该角色绑有 ${g} 套人设（点确定后将弹出人设选择，也可在此提前选定）`:w?.lorebook?`主世界书：${I(w.lorebook)}`:"可点右侧按分组切换新档人设"}
            </div>
          </div>
        </div>
        <button type="button" class="menu_button st-pw-mini-btn st-pw-newchat-toggle-btn">
          <i class="fa-solid fa-id-card-clip"></i> ${s?"收起列表 ▴":"按分组选人设 ▾"}
        </button>
      </div>
      ${s?'<div class="st-pw-newchat-picker-mount"></div>':""}
    `,Dt(u),u.querySelector(".st-pw-newchat-toggle-btn")?.addEventListener("click",_=>{_.stopPropagation(),s=!s,m()}),s){const _=u.querySelector(".st-pw-newchat-picker-mount");Ke(_,{currentChar:n,selectedAvatarId:i||f?.avatarId||"",compactEmbed:!0,onSelect:async({avatarId:o,presetId:l,autoBind:d})=>{i=o,c=l||"",p=!!d,s=!1,m()}})}}m()}function Us(t,e=[]){let a=document.querySelector("#st_pw_chat_picker_modal");a||(a=document.createElement("div"),a.id="st_pw_chat_picker_modal",a.className="st-pw-modal-backdrop",document.body.appendChild(a)),Ht(a),a.classList.remove("st-pw-hidden"),a.innerHTML=`
    <div class="st-pw-wb-dialog st-pw-standalone-picker-dialog" role="dialog" aria-modal="true">
      <div class="st-pw-chat-picker-host"></div>
    </div>
  `;const n=a.querySelector(".st-pw-chat-picker-host");Ke(n,{title:t?.name?`为「${t.name}」选择本次聊天 User`:"选择聊天 User 人设",subtitle:e.length>0?`检测到 ${e.length} 套关联人设`:"",currentChar:t,connectedIds:e.map(s=>s.avatarId),onSelect:async({avatarId:s,presetId:i,autoBind:c})=>{a.classList.add("st-pw-hidden"),await be({avatarId:s,presetId:i,autoBind:c,charName:t?.name||"",lockToChatIfEnabled:!0})},onKeepCurrent:()=>{a.classList.add("st-pw-hidden")},onOpenWardrobe:()=>{a.classList.add("st-pw-hidden"),Qt()}})}function Ra(t){t instanceof HTMLElement&&t.matches?.("dialog.popup")&&(t.querySelector(".persona-list.avatars_inline")?Ms(t):t.querySelector("#del_chat_checkbox")&&Ns(t))}function js(){if(r.popupObserver||typeof MutationObserver!="function"||!document.body)return;try{document.querySelectorAll("dialog.popup").forEach(e=>Ra(e))}catch{}const t=new MutationObserver(e=>{for(const a of e)for(const n of a.addedNodes||[])n instanceof HTMLElement&&Ra(n)});try{t.observe(document.body,{childList:!0}),r.popupObserver=t,r.disposers.push(()=>{t.disconnect(),r.popupObserver=null})}catch{}}function Rs(){Ft(),R();const t=Y();if(r.pendingNewChatPersonaChoice&&r.pendingNewChatPersonaChoice.confirmed&&r.pendingNewChatPersonaChoice.suppressPopupUntil>Date.now()){const e=r.pendingNewChatPersonaChoice;setTimeout(async()=>{e.consumedByPopup||e.appliedFallback||(e.appliedFallback=!0,await be({avatarId:e.avatarId,presetId:e.presetId,autoBind:e.autoBind,charName:e.charName,lockToChatIfEnabled:!0}))},320);return}try{const e=It();if(!e?.name)return;const a=et().filter(n=>n.meta.boundCharacters.some(s=>s.toLowerCase()===e.name.toLowerCase()));if(typeof r.hostPersonasModule?.setCharacterDedicatedPersonaEntries=="function"&&a.length>=1){const n=V();if(a.length>=2&&e.avatar){const p=(n.characters||[]).find(u=>u?.avatar===e.avatar);p&&de(p).length>0&&r.hostPersonasModule.setCharacterDedicatedPersonaEntries(e.avatar,[],{restoreRemovedToGlobal:!0}).catch(()=>{})}const s=(Array.isArray(n.chat)?n.chat:[]).some(p=>p?.is_user),i=!!n.chatMetadata?.persona,c=`${e.avatar||e.name}::${n.chatId||""}`;if(!s&&!i&&r.lastLukerPromptedChatKey!==c){if(a.length>=2&&t.takeoverChatPersonaSelector){r.lastLukerPromptedChatKey=c,setTimeout(()=>{document.querySelector("dialog.st-pw-chat-picker-dialog[open]")||Us(e,a)},90);return}if(a.length===1&&t.autoSwitchOnCharacterChat){r.lastLukerPromptedChatKey=c,setTimeout(()=>{be({avatarId:a[0].avatarId,charName:e.name,lockToChatIfEnabled:!0})},90);return}}}if(!t.autoSwitchOnCharacterChat)return;if(a.length>0&&!a.some(n=>n.isActive)){const n=a.map(s=>s.name).join(" / ");globalThis.toastr?.info?.(`当前角色「${e.name}」组内有 ${a.length} 套人设：${n}`)}}catch{}}function Os(){try{const t=V(),{SlashCommandParser:e,SlashCommand:a,SlashCommandArgument:n,ARGUMENT_TYPE:s}=t;if(!e?.addCommandObject||!a?.fromProps||e.commands?.pwardrobe)return;e.addCommandObject(a.fromProps({name:"pwardrobe",aliases:["userwardrobe"],callback:async(i,c)=>{const p=String(c??"").trim();if(!p)return Qt(),"";const u=et().find(m=>m.name.toLowerCase()===p.toLowerCase()||m.avatarId.toLowerCase()===p.toLowerCase());return u?(await ue(u.avatarId),u.name):(Qt(),"")},unnamedArgumentList:n?.fromProps?[n.fromProps({description:"User 名字（留空打开管理面板）",typeList:s?.STRING?[s.STRING]:["string"],isRequired:!1})]:[],helpString:"<div>打开 User 人设管理，或直接按名字切换当前 User。</div>"}))}catch(t){console.warn(`[${Z}] 注册斜杠命令跳过:`,t)}}async function Oa(t){const e=String(t||"").trim();if(!e)return;const a=[`User Avatars/${encodeURIComponent(e)}`];try{const n=V();typeof n.getThumbnailUrl=="function"&&!r.personaThumbnailUnsupported&&a.push(n.getThumbnailUrl("persona",e))}catch{}await Promise.all(a.map(n=>fetch(n,{cache:"reload"}).catch(()=>{})))}function Ds(){const t="__TAURITAVERN_HANDLE_BACK__";if(globalThis[t]?._stPwWrapped||!Te()&&typeof globalThis[t]!="function")return;const e=typeof globalThis[t]=="function"?globalThis[t]:null,a=()=>ca()?e?!!e():!1:Ca()?!0:e?!!e():!1;a._stPwWrapped=!0,a._stPwPrev=e,globalThis[t]=a,r.disposers.push(()=>{globalThis[t]===a&&(e?globalThis[t]=e:delete globalThis[t])})}async function Da(){try{const t=V(),e=typeof t.getRequestHeaders=="function"?t.getRequestHeaders():{},a=await fetch("/api/extensions/discover",{method:"GET",headers:e});if(!a.ok)return{found:!1,isGlobal:!1};const n=await a.json();if(!Array.isArray(n))return{found:!1,isGlobal:!1};const s=n.find(i=>i?.name===oa||String(i?.name||"").endsWith(`/${Z}`));return{found:!!s,isGlobal:s?.type==="global"}}catch{return{found:!1,isGlobal:!1}}}async function Ws({manual:t=!1}={}){if(r.isCheckingUpdate||r.isUpdatingExtension)return!1;if(!t){if(!Y().autoCheckUpdate)return!1;try{globalThis.sessionStorage?.getItem(ee)==="1"&&(r.updateAvailable=!0,U(),R());const n=Number(globalThis.sessionStorage?.getItem(Ee)||0);if(n>0&&Date.now()-n<es)return r.updateAvailable}catch{}}r.isCheckingUpdate=!0,t&&(U(),R());const e=typeof AbortController<"u"?new AbortController:null,a=e?setTimeout(()=>e.abort(),12e3):null;try{const n=await Da();r.updateScopeGlobal=n.isGlobal;const s=V(),i=typeof s.getRequestHeaders=="function"?s.getRequestHeaders():{"Content-Type":"application/json"},c=await fetch("/api/extensions/version",{method:"POST",headers:i,body:JSON.stringify({extensionName:Z,global:n.isGlobal}),...e?{signal:e.signal}:{}});if(!c.ok)return t&&globalThis.toastr?.warning?.("无法连接更新检查接口，请确认酒馆网络通畅或在扩展管理中查看"),!1;const p=await c.json();try{globalThis.sessionStorage?.setItem(Ee,String(Date.now()))}catch{}if(!p?.remoteUrl){r.updateAvailable=!1;try{globalThis.sessionStorage?.removeItem(ee)}catch{}return t&&globalThis.toastr?.info?.("当前为本地文件夹拷贝安装（未绑定 Git 仓库），如需在线一键更新建议通过仓库链接安装"),!1}if(p.isUpToDate===!1){r.updateAvailable=!0,t&&(r.updateDismissedThisSession=!1);try{globalThis.sessionStorage?.setItem(ee,"1")}catch{}return(t||!r.hasShownAutoUpdateToast)&&(r.hasShownAutoUpdateToast=!0,globalThis.toastr?.info?.("检测到新版本可更新！打开人设栏点顶部「一键更新」即可直接升级。","User 人设管理 · 发现新版本 ✨",{timeOut:8500,onclick:()=>{Qt()}})),!0}r.updateAvailable=!1;try{globalThis.sessionStorage?.removeItem(ee)}catch{}if(t){const u=p.currentCommitHash?` · ${String(p.currentCommitHash).slice(0,7)}`:"";globalThis.toastr?.success?.(`当前已是最新版本 (v${ts}${u})`)}return!1}catch{return t&&globalThis.toastr?.warning?.("检查更新超时，请稍后再试或前往扩展管理手动更新"),!1}finally{a&&clearTimeout(a),r.isCheckingUpdate=!1,U(),R()}}async function Fs(){if(r.isUpdatingExtension)return!1;r.isUpdatingExtension=!0,U(),R();try{const t=await Da(),e=V(),a=typeof e.getRequestHeaders=="function"?e.getRequestHeaders():{"Content-Type":"application/json"},n=await fetch("/api/extensions/update",{method:"POST",headers:a,body:JSON.stringify({extensionName:Z,global:t.isGlobal})});if(!n.ok){const s=await n.text().catch(()=>"");return globalThis.toastr?.error?.(`自动更新未完成：${s||n.statusText}（可前往酒馆扩展管理中手动更新）`),!1}r.updateAvailable=!1,r.updateDismissedThisSession=!1;try{globalThis.sessionStorage?.removeItem(ee),globalThis.sessionStorage?.setItem(Ee,String(Date.now()))}catch{}return await Promise.all(["index.js","style.css","manifest.json"].map(s=>fetch(`/scripts/extensions/${oa}/${s}`,{cache:"reload"}).catch(()=>{}))),r.isUpdatingExtension=!1,U(),R(),await St("更新已完成 ✨","User 人设管理已拉取最新版本并刷新缓存！现在立即重新加载页面使新功能生效吗？")?(M(),location.reload()):globalThis.toastr?.success?.("更新已完成，下次刷新页面后生效"),!0}catch(t){return globalThis.toastr?.error?.(`更新失败：${t?.message||t}`),!1}finally{r.isUpdatingExtension&&(r.isUpdatingExtension=!1,U(),R())}}async function Wa(){if(r.initialized)return;r.initialized=!0,pa(),await la(),await vt(),await ft(),Y(),le(),ce(),Os(),ms(),js(),Ft(),R(),oe(450),r.updateCheckTimerId&&clearTimeout(r.updateCheckTimerId),r.updateCheckTimerId=setTimeout(()=>{r.updateCheckTimerId=null},3200);const t=c=>{if(r.lastUserInteractionAt=Date.now(),c.key==="Escape"){if(ca())return;Ca()&&c.stopPropagation()}};document.addEventListener("keydown",t),r.disposers.push(()=>document.removeEventListener("keydown",t));const e=()=>{r.lastUserInteractionAt=Date.now()};document.addEventListener("mousedown",e,{passive:!0}),document.addEventListener("touchstart",e,{passive:!0}),r.disposers.push(()=>{document.removeEventListener("mousedown",e),document.removeEventListener("touchstart",e)});const a=setInterval(()=>{try{if(document.hidden||Date.now()-r.lastUserInteractionAt>12e4)return;const c=V(),p=dt();if(!p)return;let u="",m="";if(c.groupId){const w=(Array.isArray(c.groups)?c.groups:[]).find($=>String($?.id)===String(c.groupId));if(!w)return;u=String(w.avatar_url||`group:${w.id}`).trim(),m=String(w.chat_id||c.chatId||(typeof c.getCurrentChatId=="function"?c.getCurrentChatId():"")||"active_group_chat").replace(/\.jsonl$/i,"").trim()}else{const w=c.characterId;if(w==null||Number(w)<0)return;const $=c.characters?.[w];if(!$?.avatar)return;u=String($.avatar).trim(),m=String($.chat||c.chatId||(typeof c.getCurrentChatId=="function"?c.getCurrentChatId():"")||"active_chat").replace(/\.jsonl$/i,"").trim()}if(!u||!m)return;const b=ot(p),f=`${u}::${m}`;b.usageStats.chats[f]?(b.usageStats.chats[f].durationMs=(Number(b.usageStats.chats[f].durationMs)||0)+15e3,b.usageStats.chats[f].lastActive=Date.now()):b.usageStats.extraLiveMs=(Number(b.usageStats.extraLiveMs)||0)+15e3,r.lastUsageDirty=!0}catch{}},15e3);r.disposers.push(()=>clearInterval(a));const n=()=>{document.hidden&&r.lastUsageDirty&&(r.lastUsageDirty=!1,M())};document.addEventListener("visibilitychange",n),r.disposers.push(()=>document.removeEventListener("visibilitychange",n));const s=c=>{const p=c.target;if(!(p instanceof HTMLInputElement)||p.id!=="avatar_upload_file"||!p.files||p.files.length===0)return;const u=document.querySelector("#avatar_upload_overwrite")?.value?.trim()||dt();for(const m of[700,2e3,4200])setTimeout(async()=>{const b=Date.now();u&&(r.avatarCacheBust.set(u,b),await Oa(u));const f=dt();f&&(r.avatarCacheBust.set(f,b),f!==u&&await Oa(f)),await ft(),U(),R()},m)};document.addEventListener("change",s,!0),r.disposers.push(()=>document.removeEventListener("change",s,!0));const i=document.querySelector("#persona-management-button > .drawer-toggle");if(i){const c=p=>{p?.target&&document.querySelector("#PersonaManagement")?.contains(p.target)||setTimeout(()=>{Ct(),oe(120)},30)};i.addEventListener("click",c),r.disposers.push(()=>i.removeEventListener("click",c))}try{const c=V(),{eventSource:p}=c,u=c.eventTypes||c.event_types;if(p&&u){const m=(w,$)=>{w&&(p.on(w,$),r.disposers.push(()=>p.removeListener?.(w,$)))},b=async()=>{await la(),await vt(),Ds(),await ft(),le(),ce(),U(),Ft(),R(),oe(350)},f=()=>{r.lastUserInteractionAt=Date.now(),r.lastUsageDirty&&(r.lastUsageDirty=!1,M()),Ft(),R()};m(u.APP_READY,b),m(u.SETTINGS_LOADED_AFTER,b),m(u.EXTENSION_SETTINGS_LOADED,b),m(u.CHAT_LOADED,()=>{Ft(),R(),oe(300)}),m(u.CHAT_CHANGED,()=>{r.lastUsageDirty&&(r.lastUsageDirty=!1,M()),Rs(),oe(300)}),m(u.MESSAGE_SENT,f),m(u.MESSAGE_RECEIVED,f),m(u.GENERATION_ENDED,f),m(u.SETTINGS_UPDATED,R),m(u.WORLDINFO_UPDATED,()=>{r.worldbookCache.clear(),R()}),m(u.PERSONA_CHANGED,()=>{Ft(),R()}),m(u.PERSONA_CREATED,async()=>{await ft(),U(),R()}),m(u.PERSONA_UPDATED,()=>{U(),R()}),m(u.PERSONA_RENAMED,()=>{U(),R()}),m(u.PERSONA_DELETED,async()=>{await ft(),U(),R()})}}catch(c){console.warn(`[${Z}] 事件订阅警告:`,c)}}async function Hs(){await Wa()}async function Bs(){for(r.updateCheckTimerId&&(clearTimeout(r.updateCheckTimerId),r.updateCheckTimerId=null),r.harvestTimerId&&(clearTimeout(r.harvestTimerId),r.harvestTimerId=null),r.autoStatsScanTimerId&&(clearTimeout(r.autoStatsScanTimerId),r.autoStatsScanTimerId=null),r.avatarCacheSaveTimer&&(clearTimeout(r.avatarCacheSaveTimer),r.avatarCacheSaveTimer=null);r.disposers.length;){const t=r.disposers.pop();try{t?.()}catch{}}Kt(),rs(),document.querySelector("#PersonaManagement")?.classList.remove("st-pw-harvesting-drawer"),ye(document.querySelector("#PersonaManagement .persona_management_left_column")),document.querySelector("#st_pw_inline_left_panel")?.remove(),document.querySelector("#st_pw_group_member_modal")?.remove(),document.querySelector("#st_pw_chat_picker_modal")?.remove(),document.querySelector("#stm_pw_wardrobe_modal")?.remove(),document.querySelector("#st_pw_wb_inspector_modal")?.remove(),document.querySelector("#st_pw_preview_modal")?.remove(),document.querySelector("#st_pw_native_persona_helper")?.remove(),document.querySelector("#st_pw_topbar_btn")?.remove(),document.querySelector("#st_pw_wand_btn")?.remove(),document.querySelector("#st_persona_wardrobe_settings")?.remove(),document.querySelector("#st_pw_share_pack_file_input")?.remove(),r.worldbookCache.clear(),r.initialized=!1}async function zs(){r.worldbookCache.clear()}async function Xe({backgroundHooks:t=!1}={}){r.initialized||(t?await Wa():(pa(),await vt(),await ft(),Y(),le()))}async function Gs(t,e={}){if(await Xe({backgroundHooks:!1}),!t.isConnected)return;r.inlineOptions=e;const{initialAvatarId:a}=e;r.wardrobeDetailPage=!!a,r.wardrobeReorderParent=null,r.wardrobeListScrollers=[],r.wardrobeExpandedBlocks=new Set;const n=et(),s=dt();a?r.selectedAvatarId=a:(!r.selectedAvatarId||!n.some(c=>c.avatarId===r.selectedAvatarId))&&(r.selectedAvatarId=s||n[0]?.avatarId||null);let i=document.querySelector("#stm_pw_wardrobe_modal");i||(i=document.createElement("div"),i.id="stm_pw_wardrobe_modal"),i.className="st-pw-modal-backdrop stm-embedded-wardrobe",i.parentElement!==t&&(t.innerHTML="",t.appendChild(i)),Ht(i),Dt(i),i.classList.remove("st-pw-hidden"),U(),At({force:!0})}function Vs(){r.editorResizeObserver?.disconnect(),r.editorResizeObserver=null,r.inlineOptions=null,r.wardrobeListScrollers=[],r.wardrobeDraft=null;const t=document.querySelector("#stm_pw_wardrobe_modal");t&&t.classList.contains("stm-embedded-wardrobe")&&(t.classList.add("st-pw-hidden"),t.remove())}async function Ys(t=null){await Xe({backgroundHooks:!1}),r.inlineOptions=null;const e=document.querySelector("#stm_pw_wardrobe_modal");e&&e.classList.contains("stm-embedded-wardrobe")&&(e.classList.remove("stm-embedded-wardrobe"),document.body.appendChild(e)),Ce(t)}async function Js(t,e,a,n){typeof globalThis.PersonaWardrobe_interceptGeneration=="function"&&await globalThis.PersonaWardrobe_interceptGeneration(t,e,a,n)}export{Ve as clonePersonaVariant,Xe as ensureBundledWardrobeInitialized,Ye as exportPersonaSharePack,ka as importPersonaSharePackData,Gs as mountInlineWardrobe,Hs as onActivate,zs as onClean,Bs as onDisable,Ys as openStandaloneWardrobeModal,Js as runBundledWardrobeInterceptor,Vs as unmountInlineWardrobe};
