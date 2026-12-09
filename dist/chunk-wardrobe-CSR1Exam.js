import{bs as ea,bt as Ba,bu as Ga,bv as za,bw as Va,bx as Qa,by as Ka,t as aa,bz as Ya}from"./chunk-index-DumXdI1S.js";function sa(t,e=[]){const a=new Set(t);return[...e.filter(r=>a.delete(r)),...a]}function Ja(t,e,a,r,n=""){if(e===a)return t;const i=u=>u.split("/")[0];if(n){const u=t.filter(f=>f!==n&&i(f)===n);if(!u.includes(e)||!u.includes(a))return t;const m=u.filter(f=>f!==e);m.splice(m.indexOf(a)+Number(r),0,e);let b=0;return t.map(f=>f!==n&&i(f)===n?m[b++]:f)}const c=new Map;for(const u of t){const m=i(u);c.has(m)||c.set(m,[]),c.get(m).push(u)}if(!c.has(e)||!c.has(a))return t;const p=[...c.keys()].filter(u=>u!==e);return p.splice(p.indexOf(a)+Number(r),0,e),p.flatMap(u=>c.get(u))}const Ie=12*1024**2,ra=64*1024**2,Xa=["image/png","image/jpeg","image/webp","image/gif"];function na(t){const e=(a,r=0)=>a.every((n,i)=>t[r+i]===n);if(e([137,80,78,71,13,10,26,10]))return"image/png";if(e([255,216,255]))return"image/jpeg";if(e([71,73,70,56])&&(t[4]===55||t[4]===57)&&t[5]===97)return"image/gif";if(e([82,73,70,70])&&e([87,69,66,80],8))return"image/webp"}const oa=t=>({name:typeof t.name=="string"&&t.name?t.name.slice(0,300):"头像",...t.original===!0?{original:!0}:{},...typeof t.sourceHash=="string"?{sourceHash:t.sourceHash.slice(0,512)}:{}}),ia=t=>({enabled:t.enabled===!0,interval:Ga(typeof t.interval=="number"?t.interval:1),mode:t.mode==="random"?"random":"ordered"});function Za(t=fetch){const e=[],a=new Map;let r=0;return{assets:e,async add(n){if(!n.images.length)return;const i=[];for(const c of n.images){const p=ea(c.path);if(!p)throw new Error("轮换池中有无法读取的图片地址");let u=a.get(p);if(u===void 0){const m=await t(p,{mode:"same-origin",redirect:"error"});if(!m.ok)throw new Error(`读不到轮换图片「${c.name}」`);const b=await m.blob();if(b.size>Ie)throw new Error(`轮换图片「${c.name}」超过 12 MB`);const f=new Uint8Array(await b.arrayBuffer()),w=na(f);if(!w)throw new Error(`轮换图片「${c.name}」不是支持的图片格式`);if(r+=Math.ceil(f.length/3)*4,r>ra)throw new Error("轮换图片打包后超过 64 MB，请分批导出");u=e.push(`data:${w};base64,${Ba(f)}`)-1,a.set(p,u)}i.push({asset:u,...oa({...c})})}return{...ia(n),images:i}}}}function ts(t){if(typeof t!="string"||t.length>Ie*4/3+80)return;const e=t.indexOf(","),a=Xa.find(n=>t.slice(0,e)===`data:${n};base64`);if(!a)return;const r=t.slice(e+1);if(!(!r||r.length%4!==0||/[^A-Za-z0-9+/=]/.test(r)))try{const n=atob(r);if(n.length>Ie)return;const i=Uint8Array.from(n,c=>c.charCodeAt(0));return na(i)!==a?void 0:new File([i],"头像",{type:a})}catch{return}}function es(t,e){const a=new Map;let r=0;async function n(i){const c=Array.isArray(t)?t[i]:null;if(typeof c!="string"||r+c.length>ra)return;r+=c.length;const p=ts(c);if(p)try{return ea((await e(p)).path)}catch{return}}return async i=>{if(!i||typeof i!="object")return{skipped:0};const c=i;if(!Array.isArray(c.images))return{skipped:0};const p=[];for(const m of c.images){if(!m||typeof m!="object"||!Number.isSafeInteger(m.asset)||m.asset<0)continue;a.has(m.asset)||a.set(m.asset,n(m.asset));const b=await a.get(m.asset);b&&p.push({path:b,...oa(m)})}const u=c.images.length-p.length;return p.length?{rotation:{...ia(c),images:p},skipped:u}:{skipped:u}}}const Z="st-persona-wardrobe",la="third-party/st-persona-wardrobe",as="1.8.0",ss=900*1e3,Ee="st_pw_last_update_check_ts",ee="st_pw_update_available_cache",rs=new Set(["现代都市","西幻奇幻","赛博科幻","古风仙侠","无限流/规则","古风","现代","西幻","科幻","无限流"]),ca=Object.freeze({enabled:!0,enhanceNativePersonaPanel:!0,takeoverChatPersonaSelector:!0,showTopbarButton:!1,showWandButton:!0,autoSwitchOnCharacterChat:!0,autoGroupSameName:!1,excludedAutoSameNames:[],autoCheckUpdate:!0,scanDepth:5,sortBy:"default",viewMode:"standard",collapsedSections:[],collapsedRightBlocks:[],groups:[],profiles:{},avatarUrlCache:{}}),xe=6,s={initialized:!1,disposers:[],activeFilter:"all",collapsedSections:new Set,hydratedCollapsedFromSettings:!1,expandedBoundCharsForAvatar:new Set,popupObserver:null,pendingNewChatPersonaChoice:null,lastLukerPromptedChatKey:"",batchAssignTarget:null,searchQuery:"",selectedAvatarId:null,multiSelectMode:!1,multiSelectedIds:new Set,lastMultiClickedAvatarId:"",expandedTraitIdx:null,showStatsDetail:!1,isScanningHistory:!1,scanProgressText:"",wardrobeScanProgress:null,hasCompletedAutoStatsScan:!1,autoStatsScanTimerId:null,cachedHostCharacters:[],lastUserInteractionAt:Date.now(),useRawNativeLeftList:!1,diskAvatarSet:null,diskAvatarFetched:!1,personaThumbnailUnsupported:!1,avatarCacheBust:new Map,resolvedExternalAvatars:new Map,whitePlaceholderIds:new Set,isHarvestingAvatars:!1,hasCompletedFullHarvestThisSession:!1,harvestTimerId:null,avatarCacheSaveTimer:null,_probeCanvas:null,lastLeftRenderedHtml:"",lastRightRenderedHtml:"",lastModalRenderedHtml:"",inlineOptions:null,savedInlineListScrollTop:0,desktopSidebarWidth:0,editorResizeObserver:null,savedModalListScrollTop:0,savedModalDetailScrollTop:0,lastUsageDirty:!1,lastExcludedOrphanCount:0,lastMergedDuplicateCount:0,worldbookCache:new Map,lastPromptInjectedSummary:[],minimizedReturnPill:null,updateAvailable:!1,updateDismissedThisSession:!1,updateScopeGlobal:!1,isCheckingUpdate:!1,isUpdatingExtension:!1,updateCheckTimerId:null,hasShownAutoUpdateToast:!1,hostPersonasModule:null,hostWorldInfoModule:null,hostPopupModule:null};function Te(){return!!(globalThis.__TAURITAVERN__||globalThis.__TAURITAVERN_MAIN_READY__||globalThis.__TAURI_RUNNING__||globalThis.__TAURI__)}async function da(){const t=globalThis.__TAURITAVERN__?.ready??globalThis.__TAURITAVERN_MAIN_READY__;if(t&&typeof t.then=="function")try{await Promise.race([t,new Promise(e=>setTimeout(e,8e3))])}catch(e){console.warn(`[${Z}] 等待 TauriTavern 就绪返回告警:`,e)}}function U(){s.lastLeftRenderedHtml="",s.lastRightRenderedHtml="",s.lastModalRenderedHtml=""}async function ft(){try{const t=V(),e=typeof t.getRequestHeaders=="function"?{...t.getRequestHeaders({omitContentType:!0})}:{};delete e["Content-Type"],delete e["content-type"];const a=await fetch("/api/avatars/get",{method:"POST",headers:e});if(a.ok){const r=await a.json();if(Array.isArray(r))return s.diskAvatarSet=new Set(r.map(n=>String(n||"").trim()).filter(Boolean)),s.diskAvatarFetched=!0,s.diskAvatarSet}}catch(t){console.warn(`[${Z}] 读取 /api/avatars/get 跳过:`,t)}return s.diskAvatarSet}function V(){const t=globalThis.SillyTavern?.getContext?.();if(!t)throw new Error(`[${Z}] SillyTavern.getContext() 不可用`);return t}async function vt(){if(!s.hostPersonasModule)try{s.hostPersonasModule=await import("/scripts/personas.js")}catch{try{s.hostPersonasModule=await import("/scripts/personas.js")}catch{}}if(!s.hostWorldInfoModule)try{s.hostWorldInfoModule=await import("/scripts/world-info.js")}catch{try{s.hostWorldInfoModule=await import("/scripts/world-info.js")}catch{}}if(!s.hostPopupModule)try{s.hostPopupModule=await import("/scripts/popup.js")}catch{try{s.hostPopupModule=await import("/scripts/popup.js")}catch{}}}function I(t){const e=globalThis.SillyTavern?.libs?.DOMPurify;return e?.sanitize?e.sanitize(String(t??"")):String(t??"").replaceAll("&","&amp;").replaceAll("<","&lt;").replaceAll(">","&gt;").replaceAll('"',"&quot;").replaceAll("'","&#39;")}function y(t){return String(t??"").replaceAll("&","&amp;").replaceAll('"',"&quot;").replaceAll("'","&#39;").replaceAll("<","&lt;").replaceAll(">","&gt;")}function pa(){if(document.querySelector("dialog[open]:not([closing])"))return!0;const t=document.querySelector("#dialogue_popup");return!!(t&&La(t))}async function ae(t,e="",{subtitle:a="",placeholder:r=""}={}){const n=y(t||""),i=a?y(a):null,c=String(e??"");try{const p=V(),u=p.Popup||s.hostPopupModule?.Popup;if(typeof u?.show?.input=="function"){const f=await u.show.input(n,i,c,{placeholder:r,rows:1});return f==null?null:String(f)}const m=p.callGenericPopup||s.hostPopupModule?.callGenericPopup,b=p.POPUP_TYPE?.INPUT??s.hostPopupModule?.POPUP_TYPE?.INPUT??2;if(typeof m=="function"){const f=i?`<h3>${n}</h3><div>${i}</div>`:n,w=await m(f,b,c,{placeholder:r,rows:1});return w===!1||w===null||w===void 0?null:String(w)}}catch(p){console.warn(`[${Z}] Popup.show.input 降级:`,p)}return!Te()&&typeof window.prompt=="function"?window.prompt(a?`${t}
${a}`:t,c):null}async function St(t,e=""){const a=y(t||""),r=e?y(e):null;try{const n=V(),i=n.Popup||s.hostPopupModule?.Popup;if(typeof i?.show?.confirm=="function")return!!await i.show.confirm(a,r);const c=n.callGenericPopup||s.hostPopupModule?.callGenericPopup,p=n.POPUP_TYPE?.CONFIRM??s.hostPopupModule?.POPUP_TYPE?.CONFIRM??1;if(typeof c=="function"){const u=r?`<h3>${a}</h3><div>${r}</div>`:a;return!!await c(u,p)}}catch(n){console.warn(`[${Z}] Popup.show.confirm 降级:`,n)}return!Te()&&typeof window.confirm=="function"?window.confirm(e?`${t}
${e}`:t):!1}function Y(){const t=V();t.extensionSettings[Z]||(t.extensionSettings[Z]=structuredClone(ca));const e=t.extensionSettings[Z];for(const[a,r]of Object.entries(ca))(!Object.hasOwn(e,a)||e[a]===void 0)&&(e[a]=structuredClone(r));if(Array.isArray(e.groups)||(e.groups=[]),Array.isArray(e.excludedAutoSameNames)||(e.excludedAutoSameNames=[]),e.autoGroupSameName=!!e.autoGroupSameName,Array.isArray(e.collapsedSections)||(e.collapsedSections=[]),Array.isArray(e.collapsedRightBlocks)||(e.collapsedRightBlocks=[]),["default","recent","duration","chats","fav","name"].includes(e.sortBy)||(e.sortBy="default"),["standard","compact","grid"].includes(e.viewMode)||(e.viewMode="standard"),s.hydratedCollapsedFromSettings||(s.collapsedSections=new Set(e.collapsedSections.map(a=>String(a||"").trim()).filter(Boolean)),s.hydratedCollapsedFromSettings=!0),(!e.profiles||typeof e.profiles!="object")&&(e.profiles={}),!e.avatarUrlCache||typeof e.avatarUrlCache!="object")e.avatarUrlCache={};else for(const[a,r]of Object.entries(e.avatarUrlCache))ut(r)&&delete e.avatarUrlCache[a];if(!e._cleanedLegacyPresetGroups){const a=new Set(Object.values(e.profiles).flatMap(r=>Array.isArray(r?.groups)?r.groups:[r?.group]).map(r=>String(r||"").trim()).filter(Boolean));e.groups=e.groups.filter(r=>!rs.has(r)||a.has(r)),e._cleanedLegacyPresetGroups=!0}return e._migratedHideRedundantTopbar||(e.showTopbarButton=!1,e._migratedHideRedundantTopbar=!0),e._defaultCollapsedOtherCharsArchive||(e.collapsedSections.includes("other_chars_archive")||e.collapsedSections.push("other_chars_archive"),s.collapsedSections.add("other_chars_archive"),e._defaultCollapsedOtherCharsArchive=!0),e}function M(){try{V().saveSettingsDebounced?.()}catch(t){console.warn(`[${Z}] saveSettingsDebounced 失败:`,t)}}const ns=["--st-pw-base-tint","--st-pw-chat-tint","--st-pw-text","--st-pw-em","--st-pw-accent","--st-pw-dialog-bg","--st-pw-card-bg","--st-pw-card-inner-bg","--st-pw-header-bg","--st-pw-parent-header-bg","--st-pw-subfolder-bg","--st-pw-input-bg","--st-pw-pill-bg","--st-pw-pill-active-bg","--st-pw-btn-bg","--st-pw-hover-bg","--st-pw-selected-bg","--st-pw-badge-bg","--st-pw-border","--st-pw-border-subtle","--st-pw-border-strong","--st-pw-shadow"];function ua(t){const e=String(t||"").trim();if(!e||e==="transparent"||e==="none")return null;const a=e.match(/^rgba?\(\s*([\d.]+)\s*[, ]\s*([\d.]+)\s*[, ]\s*([\d.]+)(?:\s*[,/]\s*([\d.]+%?))?\s*\)$/i);if(a){const n=Math.max(0,Math.min(255,Math.round(Number(a[1])||0))),i=Math.max(0,Math.min(255,Math.round(Number(a[2])||0))),c=Math.max(0,Math.min(255,Math.round(Number(a[3])||0)));let p=1;if(a[4]!==void 0){const u=String(a[4]).trim();p=u.endsWith("%")?parseFloat(u)/100:parseFloat(u),Number.isNaN(p)&&(p=1)}return{r:n,g:i,b:c,a:Math.max(0,Math.min(1,p))}}const r=e.match(/^#([0-9a-f]{3,8})$/i);if(r){const n=r[1];if(n.length===3||n.length===4){const i=parseInt(n[0]+n[0],16),c=parseInt(n[1]+n[1],16),p=parseInt(n[2]+n[2],16),u=n.length===4?parseInt(n[3]+n[3],16)/255:1;return{r:i,g:c,b:p,a:u}}if(n.length===6||n.length===8){const i=parseInt(n.slice(0,2),16),c=parseInt(n.slice(2,4),16),p=parseInt(n.slice(4,6),16),u=n.length===8?parseInt(n.slice(6,8),16)/255:1;return{r:i,g:c,b:p,a:u}}}return null}function se(t){if(!t)return .15;const e=a=>{const r=a/255;return r<=.03928?r/12.92:Math.pow((r+.055)/1.055,2.4)};return .2126*e(t.r)+.7152*e(t.g)+.0722*e(t.b)}function B(t,e,a=.5,r=1){const n=Math.max(0,Math.min(1,a)),i=1-n,c=Math.round(t.r*n+e.r*i),p=Math.round(t.g*n+e.g*i),u=Math.round(t.b*n+e.b*i);return r>=.999?`rgb(${c}, ${p}, ${u})`:`rgba(${c}, ${p}, ${u}, ${Number(r.toFixed(3))})`}function ge(){try{let t=function(T,L,A){const q=`${L}|${Object.values(A).join("|")}`;if(q!==E){E=q,T.getAttribute("data-st-pw-theme")!==L&&T.setAttribute("data-st-pw-theme",L);for(const[W,Q]of Object.entries(A))T.style.getPropertyValue(W)!==Q&&T.style.setProperty(W,Q)}};const e=document.documentElement;if(!e)return;const a=getComputedStyle(e),r=document.body?getComputedStyle(document.body):a,n=document.querySelector("#PersonaManagement")||document.querySelector(".drawer-content")||document.body,i=n?getComputedStyle(n):r;let c=null;try{c=V()?.powerUserSettings||globalThis.power_user||null}catch{c=globalThis.power_user||null}const p=(...T)=>{for(const L of T){const A=ua(L);if(A&&A.a>.04)return A}return null},u=p(a.getPropertyValue("--SmartThemeBlurTintColor"),c?.blur_tint_color,i?.backgroundColor,a.getPropertyValue("--SmartThemeChatTintColor"),c?.chat_tint_color,r?.backgroundColor)||{r:28,g:30,b:38,a:.95},m=p(a.getPropertyValue("--SmartThemeChatTintColor"),c?.chat_tint_color,u)||u,b=p(a.getPropertyValue("--SmartThemeBodyColor"),c?.main_text_color,i?.color,r?.color)||{r:230,g:233,b:240,a:1},f=p(a.getPropertyValue("--SmartThemeEmColor"),c?.italics_text_color,b)||b,w=p(a.getPropertyValue("--SmartThemeQuoteColor"),c?.quote_text_color,a.getPropertyValue("--SmartThemeUnderlinedColor"),c?.underlined_text_color,a.getPropertyValue("--SmartThemeEmColor"),c?.italics_text_color)||{r:96,g:165,b:250,a:1},$=se(u),g=se(m),S=se(b),o=$>.48||g>.52||S<.36,l=document.querySelector("#PersonaManagement select.text_pole:not(.st-pw-sort-select)")||document.querySelector("#persona_connections_filter")||document.querySelector("select.text_pole"),d=l?ua(getComputedStyle(l).backgroundColor):null,h={r:255,g:255,b:255},v={r:30,g:41,b:59},_=w;let E="";if(o){const T=$>.42?u:{r:236,g:240,b:246},L=g>.45?m:T,A=se(_)>.85?{r:Math.max(55,Math.min(165,T.r-75)),g:Math.max(70,Math.min(175,T.g-65)),b:Math.max(95,Math.min(195,T.b-45))}:_,q=d&&d.a>.15&&se(d)>.55?B(d,h,.7,.94):B(h,L,.88,.94);t(e,"light",{"--st-pw-base-tint":B(T,h,.78,.96),"--st-pw-chat-tint":B(L,h,.82,.95),"--st-pw-text":B(b,v,.85,1),"--st-pw-em":B(f,A,.7,1),"--st-pw-accent":B(A,v,.88,1),"--st-pw-dialog-bg":B(T,h,.65,.97),"--st-pw-card-bg":B(h,T,.72,.86),"--st-pw-card-inner-bg":B(h,L,.82,.88),"--st-pw-header-bg":B(h,A,.84,.88),"--st-pw-parent-header-bg":B(h,A,.77,.92),"--st-pw-subfolder-bg":B(h,T,.8,.88),"--st-pw-input-bg":q,"--st-pw-pill-bg":B(h,A,.89,.88),"--st-pw-pill-active-bg":B(h,A,.73,.96),"--st-pw-btn-bg":B(h,T,.78,.9),"--st-pw-hover-bg":B(h,A,.82,.92),"--st-pw-selected-bg":B(h,A,.76,.95),"--st-pw-badge-bg":B(h,A,.83,.85),"--st-pw-border":B(A,b,.62,.25),"--st-pw-border-subtle":B(A,b,.55,.16),"--st-pw-border-strong":B(A,b,.75,.52),"--st-pw-shadow":"0 10px 30px rgba(15, 23, 42, 0.14)"})}else t(e,"dark",{"--st-pw-base-tint":B(u,_,.92,.96),"--st-pw-chat-tint":B(m,_,.92,.94),"--st-pw-text":B(b,h,.92,1),"--st-pw-em":B(f,_,.78,1),"--st-pw-accent":B(_,h,.9,1),"--st-pw-dialog-bg":B(u,_,.91,.97),"--st-pw-card-bg":B(m,_,.88,.72),"--st-pw-card-inner-bg":B(u,_,.92,.58),"--st-pw-header-bg":B(u,_,.82,.82),"--st-pw-parent-header-bg":B(u,_,.75,.88),"--st-pw-subfolder-bg":B(m,_,.9,.68),"--st-pw-input-bg":B(u,_,.92,.78),"--st-pw-pill-bg":B(m,_,.86,.76),"--st-pw-pill-active-bg":B(u,_,.68,.9),"--st-pw-btn-bg":B(m,_,.86,.78),"--st-pw-hover-bg":B(u,_,.76,.84),"--st-pw-selected-bg":B(u,_,.72,.88),"--st-pw-badge-bg":B(u,_,.74,.65),"--st-pw-border":B(_,h,.65,.24),"--st-pw-border-subtle":B(_,h,.55,.15),"--st-pw-border-strong":B(_,h,.8,.56),"--st-pw-shadow":"0 12px 38px rgba(0, 0, 0, 0.58)"})}catch(t){console.warn(`[${Z}] 同步宿主主题配色跳过:`,t)}}function os(){try{lastAppliedPaletteSig="";const t=document.documentElement;if(!t)return;t.removeAttribute("data-st-pw-theme");for(const e of ns)t.style.removeProperty(e)}catch{}}function ma(){ge();let t=0;const e=()=>{t||(t=window.setTimeout(()=>{t=0,ge()},180))},a=new MutationObserver(e);document.documentElement&&a.observe(document.documentElement,{attributes:!0,attributeFilter:["class","data-theme"]}),document.body&&a.observe(document.body,{attributes:!0,attributeFilter:["class"]}),s.disposers.push(()=>{t&&clearTimeout(t),a.disconnect()})}function Lt(t){const e=String(t??"").trim();if(!e)return"";const a=e.split("/").map(r=>r.trim()).filter(Boolean);return a.length===0?"":a.length===1?a[0]:`${a[0]}/${a.slice(1).join("·")}`}function st(t){const e=Lt(t),a=e.indexOf("/");return a>0&&a<e.length-1?{fullName:e,parent:e.slice(0,a),child:e.slice(a+1),isSubgroup:!0}:{fullName:e,parent:e,child:"",isSubgroup:!1}}function Gt(t){const e=new Map;for(const n of t){const i=st(n.name);i.isSubgroup&&e.set(i.parent,(e.get(i.parent)||0)+1)}const a=[],r=new Map;for(const n of t){const i=st(n.name),c=(e.get(i.parent)||0)>0;if(!i.isSubgroup&&!c){a.push({kind:"leaf",key:n.name,sectionId:n.id,group:n,uniqueCount:n.members.length});continue}let p=r.get(i.parent);p||(p={kind:"parent",key:i.parent,parentName:i.parent,sectionId:`gparent:${i.parent}`,directGroup:null,children:[],uniqueMemberIds:new Set,uniqueCount:0},r.set(i.parent,p),a.push(p));for(const u of n.members)p.uniqueMemberIds.add(u.avatarId);p.uniqueCount=p.uniqueMemberIds.size,i.isSubgroup?p.children.push({childName:i.child,group:n}):p.directGroup=n}return a}function is(t){const e=[],a=new Set,r=n=>{const i=st(n);!i.parent||a.has(i.parent)||(a.add(i.parent),e.push(i.parent))};for(const n of t?.groups||[])r(n);for(const n of Object.values(t?.profiles||{}))for(const i of nt(n))r(i);return e}function qe(t){if(!(t instanceof Map)||t.size===0)return!1;const e=Y(),a=i=>t.has(i)?t.get(i):i,r=[],n=new Set;for(const i of e.groups||[]){const c=Lt(a(i));c&&!n.has(c)&&(n.add(c),r.push(c))}for(const i of t.values()){const c=Lt(i);c&&!n.has(c)&&(n.add(c),r.push(c))}e.groups=r;for(const i of Object.values(e.profiles||{})){if(!i||typeof i!="object")continue;const c=nt(i);c.some(p=>t.has(p))&&Ft(i,c.map(a))}if(s.activeFilter.startsWith("group:")){const i=s.activeFilter.slice(6);if(t.has(i)){const c=Lt(t.get(i)),p=st(i),u=st(c);!p.isSubgroup&&u.isSubgroup?s.activeFilter=`gparent:${u.parent}`:c&&(s.activeFilter=`group:${c}`)}}for(const i of t.values()){const c=st(i);c.isSubgroup&&s.collapsedSections.delete(`gparent:${c.parent}`),c.fullName&&s.collapsedSections.delete(`group:${c.fullName}`)}return!0}function ba(t,e=""){const a=[],r=new Set,n=i=>{const c=Lt(i);!c||r.has(c)||(r.add(c),a.push(c))};if(Array.isArray(t))for(const i of t)n(i);else typeof e=="string"&&e.trim()&&n(e);return a}function nt(t){return!t||typeof t!="object"?[]:ba(t.groups,t.group)}function Ft(t,e){if(!t||typeof t!="object")return[];const a=ba(Array.isArray(e)?e:[e]);return t.groups=a,t.group=a[0]||"",a}function Pe(t,e){const a=String(e??"").trim();return a?nt(t).includes(a):!1}function zt(t,e){const a=String(e??"").trim();if(!a||!t)return nt(t);const r=nt(t);return r.includes(a)||r.push(a),Ft(t,r)}function re(t,e){const a=String(e??"").trim();if(!a||!t)return nt(t);const r=nt(t).filter(n=>n!==a);return Ft(t,r)}function ha(t,{excludeGroup:e="",maxVisible:a=1}={}){const r=nt(t),n=e?r.filter(u=>u!==e):r;if(n.length===0)return"";const i=n.slice(0,a),c=n.length-i.length,p=e?"也在:":"";return i.map(u=>`<span class="st-pw-tiny-tag" title="所属分组：${y(r.join(" / "))}">${p}${I(u)}</span>`).join("")+(c>0?`<span class="st-pw-tiny-tag" title="所属分组：${y(r.join(" / "))}">+${c}组</span>`:"")}function ot(t){const e=Y();e.profiles[t]||(e.profiles[t]={favorite:!1,group:"",groups:[],tags:[],boundCharacters:[],note:"",extraWorldbooks:[],traits:[],presets:[],activePresetId:"",lastUsedAt:0,usageStats:{chats:{},extraLiveMs:0}});const a=e.profiles[t];return typeof a.favorite!="boolean"&&(a.favorite=!1),typeof a.group!="string"&&(a.group=""),Ft(a,Array.isArray(a.groups)?a.groups:a.group?[a.group]:[]),Array.isArray(a.tags)||(a.tags=[]),Array.isArray(a.boundCharacters)||(a.boundCharacters=[]),typeof a.note!="string"&&(a.note=""),Array.isArray(a.extraWorldbooks)||(a.extraWorldbooks=[]),Array.isArray(a.traits)||(a.traits=[]),Array.isArray(a.presets)||(a.presets=[]),typeof a.activePresetId!="string"&&(a.activePresetId=""),typeof a.lastUsedAt!="number"&&(a.lastUsedAt=0),(!a.usageStats||typeof a.usageStats!="object")&&(a.usageStats={chats:{},extraLiveMs:0}),(!a.usageStats.chats||typeof a.usageStats.chats!="object")&&(a.usageStats.chats={}),typeof a.usageStats.extraLiveMs!="number"&&(a.usageStats.extraLiveMs=0),a}function Me(t){const e=Math.max(0,Number(t)||0);return e<=0?"0分":e<6e4?"<1分":e<36e5?`${Math.round(e/6e4)}分`:`${(e/36e5).toFixed(1).replace(/\.0$/,"")}h`}function Ne(t){const e=Math.max(0,Number(t)||0);if(e<=0)return"0 分";if(e<6e4)return`${Math.max(1,Math.round(e/1e3))} 秒`;const a=Math.floor(e/6e4);if(a<60){const i=Math.round(e%6e4/1e3);return i>0?`${a} 分 ${i} 秒`:`${a} 分钟`}const r=Math.floor(a/60),n=a%60;return n>0?`${r} 小时 ${n} 分`:`${r} 小时`}function Ut(t){const e=ot(t),a=Object.values(e.usageStats?.chats||{}).filter(b=>b&&typeof b=="object"&&b.charName),r=new Map;let n=0,i=0,c=0,p=Math.max(0,Number(e.usageStats?.extraLiveMs)||0),u=0;for(const b of a){n++;const f=Math.max(0,Number(b.userMsgs)||0),w=Math.max(0,Number(b.aiMsgs)||0),$=Math.max(0,Number(b.durationMs)||0),g=Math.max(0,Number(b.lastChatAt)||0);i+=f,c+=w,p+=$,g>u&&(u=g);const S=String(b.charName).trim().toLowerCase();r.has(S)||r.set(S,{charName:b.charName,charAvatar:b.charAvatar||"",chatCount:0,userMsgs:0,aiMsgs:0,durationMs:0,lastChatAt:0});const o=r.get(S);o.chatCount++,o.userMsgs+=f,o.aiMsgs+=w,o.durationMs+=$,g>o.lastChatAt&&(o.lastChatAt=g)}const m=[...r.values()].sort((b,f)=>f.durationMs-b.durationMs||f.chatCount-b.chatCount);return{charCount:m.length,chatCount:n,userMsgs:i,aiMsgs:c,totalMsgs:i+c,durationMs:p,lastChatAt:u,byCharacter:m}}function yt(){try{const t=Y();t.collapsedSections=[...s.collapsedSections],M()}catch{}}function jt(t){try{const e=Y();return Array.isArray(e.collapsedRightBlocks)&&e.collapsedRightBlocks.includes(t)}catch{return!1}}function ls(t){if(!t)return;const e=Y();Array.isArray(e.collapsedRightBlocks)||(e.collapsedRightBlocks=[]);const a=e.collapsedRightBlocks.indexOf(t);a!==-1?e.collapsedRightBlocks.splice(a,1):e.collapsedRightBlocks.push(t),M(),U()}function lt(t,e="default"){if(!Array.isArray(t)||t.length<=1||!e||e==="default")return t;const a=new Map,r=n=>(a.has(n.avatarId)||a.set(n.avatarId,Ut(n.avatarId)),a.get(n.avatarId));return[...t].sort((n,i)=>{if(e==="fav"){const c=!!n.meta?.favorite,p=!!i.meta?.favorite;if(c!==p)return c?-1:1}else if(e==="recent"){const c=r(n),p=r(i),u=Math.max(Number(n.meta?.lastUsedAt)||0,c.lastChatAt||0,n.isActive?1:0),m=Math.max(Number(i.meta?.lastUsedAt)||0,p.lastChatAt||0,i.isActive?1:0);if(m!==u)return m-u}else if(e==="duration"){const c=r(n),p=r(i);if(p.durationMs!==c.durationMs)return p.durationMs-c.durationMs;if(p.chatCount!==c.chatCount)return p.chatCount-c.chatCount}else if(e==="chats"){const c=r(n),p=r(i);if(p.chatCount!==c.chatCount)return p.chatCount-c.chatCount;if(p.charCount!==c.charCount)return p.charCount-c.charCount;if(p.durationMs!==c.durationMs)return p.durationMs-c.durationMs}else if(e==="name")return String(n.name||"").localeCompare(String(i.name||""),"zh-CN",{numeric:!0,sensitivity:"base"});return 0})}function ve(t,e=!1){const a=[...new Set((t.groups||[]).map(n=>Lt(n)).filter(Boolean))];for(const n of Object.values(t.profiles||{}))for(const i of nt(n))i&&!a.includes(i)&&a.push(i);if(!e)return a;const{customGroups:r}=Qt(tt());return sa([...new Set([...a,...r.map(n=>n.name)])],Array.isArray(t.wardrobeGroupOrder)?t.wardrobeGroupOrder:[])}function Ue(t,e){const a=new Set(ve(t));t.groups=e.filter(r=>a.has(r)),t.wardrobeGroupOrder=e,U(),M(),O()}function cs(t,e){const a=Lt(t);if(!a)return;const r=Y(),n=ve(r,!0),i=st(a);if(i.isSubgroup){const c=[];for(let m=0;m<n.length;m++){const b=st(n[m]);b.isSubgroup&&b.parent===i.parent&&c.push(m)}const p=c.findIndex(m=>n[m]===a);if(p===-1)return;const u=c.map(m=>n[m]);if(e==="top"&&p>0)u.splice(p,1),u.unshift(a);else if(e==="up"&&p>0)[u[p-1],u[p]]=[u[p],u[p-1]];else if(e==="down"&&p<u.length-1)[u[p+1],u[p]]=[u[p],u[p+1]];else return;c.forEach((m,b)=>{n[m]=u[b]}),Ue(r,n);return}fa(a,e)}function fa(t,e){const a=String(t||"").trim();if(!a)return;const r=Y(),n=ve(r,!0),i=[],c=new Map;for(const u of n){const m=st(u).parent;let b=c.get(m);b||(b={key:m,items:[]},c.set(m,b),i.push(b)),b.items.push(u)}const p=i.findIndex(u=>u.key===a);if(p!==-1){if(e==="top"&&p>0){const[u]=i.splice(p,1);i.unshift(u)}else if(e==="up"&&p>0)[i[p-1],i[p]]=[i[p],i[p-1]];else if(e==="down"&&p<i.length-1)[i[p+1],i[p]]=[i[p],i[p+1]];else return;Ue(r,i.flatMap(u=>u.items))}}const wa=new Set(["","unused","system","assistant","{{user}}","<user>"]);function je(t){if(t==null||t==="")return 0;if(typeof t=="number"&&Number.isFinite(t)&&t>0)return t<1e11?Math.round(t*1e3):t;const e=String(t).trim();if(!e)return 0;if(/^\d{10,13}$/.test(e)){const c=Number(e);if(Number.isFinite(c)&&c>0)return c<1e11?c*1e3:c}const a=Date.parse(e);if(Number.isFinite(a)&&a>0)return a;const r=e.replace(/(\d)(am|pm)\b/i,"$1 $2");if(r!==e){const c=Date.parse(r);if(Number.isFinite(c)&&c>0)return c}const n=e.match(/(\d{4})[-/](\d{1,2})[-/](\d{1,2})\s*@?\s*(\d{1,2})h\s*(\d{1,2})m(?:\s*(\d{1,2})s)?/i);if(n)return new Date(Number(n[1]),Number(n[2])-1,Number(n[3]),Number(n[4]),Number(n[5]),Number(n[6]||0)).getTime();const i=e.match(/(\d{4})年(\d{1,2})月(\d{1,2})日\s*(\d{1,2}):(\d{1,2})(?::(\d{1,2}))?/);return i?new Date(Number(i[1]),Number(i[2])-1,Number(i[3]),Number(i[4]),Number(i[5]),Number(i[6]||0)).getTime():0}function Oe(t){let e=String(t||"").trim();if(!e)return"";e=e.replace(/\\/g,"/");const a=e.lastIndexOf("/");a!==-1&&(e=e.slice(a+1));const r=e.indexOf("?");r!==-1&&(e=e.slice(0,r));const n=e.indexOf("#");return n!==-1&&(e=e.slice(0,n)),e.trim()}function ds(t){if(!t||typeof t=="boolean")return"";const e=String(t).trim();if(!e)return"";const a=e.toLowerCase();if(a==="false"||a==="true"||a==="null"||a==="undefined"||a==="unused")return"";if(e.includes("?"))try{const i=new URL(e,globalThis.location?.origin&&globalThis.location.origin!=="null"?globalThis.location.origin:"http://127.0.0.1/"),c=i.searchParams.get("file")||i.searchParams.get("avatar")||"";if(c.trim())return Oe(c)}catch{}let r=e;try{r=decodeURIComponent(e)}catch{}const n=Oe(r);return!n||n.toLowerCase()==="thumbnail"?"":n}function ps(t,e,a,r){const n=ds(t)||Oe(t);if(!n)return"";if(e.has(n))return n;const i=n.toLowerCase();if(a.has(i))return a.get(i);const c=i.replace(/\.(png|webp|jpg|jpeg|gif|avif)$/i,"");return c&&r.has(c)?r.get(c):""}function Re({charName:t,charAvatar:e,chatId:a,headerObj:r,messages:n,allPersonas:i,fallbackAvatarId:c="",unattributedUserFallbackId:p=""}){if(!t||!a||!Array.isArray(n)||n.length===0)return!1;const u=new Map(i.map(N=>[N.avatarId,N])),m=new Map(i.map(N=>[N.avatarId.toLowerCase(),N.avatarId])),b=new Map;for(const N of i){const K=N.avatarId.toLowerCase().replace(/\.(png|webp|jpg|jpeg|gif|avif)$/i,"");K&&!b.has(K)&&b.set(K,N.avatarId)}const f=N=>ps(N,u,m,b),w=N=>{const K=String(N||"").trim().toLowerCase();if(!K||wa.has(K))return null;let rt=i.filter(H=>H.name.trim().toLowerCase()===K);return rt.length===0&&(rt=i.filter(H=>H.title&&H.title.trim().toLowerCase()===K)),rt.length===0?null:rt.length===1?rt[0].avatarId:(rt.find(H=>H.meta.boundCharacters.some(x=>x.toLowerCase()===t.toLowerCase()))||rt[0]).avatarId},$=f(c),g=f(p),S=r?.chat_metadata||{};let o="";const l=f(S?.luker_last_user_persona?.avatar),d=f(S?.persona||S?.user_avatar||S?.tainted_persona);l?o=l:d?o=d:S?.luker_last_user_persona?.name?o=w(S.luker_last_user_persona.name)||"":r?.user_name&&!wa.has(String(r.user_name).trim().toLowerCase())&&(o=w(r.user_name)||"");const h=[];let v=0,_=0,E=0,T=0;const L=new Map;for(const N of n){if(!N||typeof N!="object"||N.is_system)continue;const K=je(N.send_date??N.timestamp??N.date);K>0&&(h.push(K),K>T&&(T=K));const rt=je(N.gen_started??N.extra?.gen_started),H=je(N.gen_finished??N.extra?.gen_finished);if(rt>0&&H>rt&&H-rt<6e5&&(v+=H-rt),N.is_user){_++;let x=f(N.force_avatar)||f(N.extra?.persona||N.persona);!x&&N.name&&(x=w(N.name)||""),x||(x=o||$),x||(String(N.name||"").trim().toLowerCase()==="user"&&u.has("user-default.png")?x="user-default.png":g&&(x=g)),x&&u.has(x)&&L.set(x,(L.get(x)||0)+1)}else E++}if(L.size===0){const N=o||$;N&&u.has(N)&&(_>0||E>0)&&L.set(N,_)}if(L.size===0)return!1;h.sort((N,K)=>N-K);let A=0;if(h.length>=2){for(let N=1;N<h.length;N++){const K=h[N]-h[N-1];K>0&&(A+=K<=10*6e4?K:9e4)}A+=45e3}else(_>0||E>0)&&(A=_*6e4+E*2e4);const q=Math.max(A,v),W=Math.max(1,[...L.values()].reduce((N,K)=>N+K,0)),Q=`${e||t}::${a}`;let F=!1;for(const[N,K]of L.entries()){const rt=L.size===1?1:Math.max(.1,K/W),H=ot(N),x=H.usageStats.chats[Q],j=Math.round(q*rt),J=Math.round(E*rt),G=Math.max(x?.durationMs||0,j),$t=T||x?.lastChatAt||Date.now();(!x||x.userMsgs!==K||x.aiMsgs!==J||G-(x.durationMs||0)>=3e4||x.charName!==t)&&(F=!0),H.usageStats.chats[Q]={charName:t,charAvatar:e||"",chatId:a,userMsgs:K,aiMsgs:J,durationMs:G,lastChatAt:$t}}return F}function ga(t){if(Array.isArray(t))return t;if(t&&typeof t=="object"){if(Array.isArray(t.messages))return t.messages;if(Array.isArray(t.chat))return t.chat}return[]}function Wt(){try{const t=V(),e=Array.isArray(t.chat)?t.chat:[];if(e.length===0)return;let a="",r="",n="";if(t.groupId){const m=(Array.isArray(t.groups)?t.groups:[]).find(f=>String(f?.id)===String(t.groupId));if(!m)return;const b=String(m.name||m.id||"").trim();if(!b)return;a=`${b} (群聊)`,r=String(m.avatar_url||`group:${m.id}`).trim(),n=String(m.chat_id||t.chatId||(typeof t.getCurrentChatId=="function"?t.getCurrentChatId():"")||"").replace(/\.jsonl$/i,"").trim()}else{const m=It();if(!m?.name)return;const b=(Array.isArray(t.characters)?t.characters:[])[m.index];a=m.name,r=m.avatar,n=String(t.chatId||b?.chat||(typeof t.getCurrentChatId=="function"?t.getCurrentChatId():"")||"").replace(/\.jsonl$/i,"").trim()}if(!n)return;const i=tt();if(i.length===0)return;const c=dt(),p=t.powerUserSettings||globalThis.power_user||{},u=c||p.default_persona||i[0]?.avatarId||"";Re({charName:a,charAvatar:r,chatId:n,headerObj:{user_name:t.name1,chat_metadata:t.chatMetadata||globalThis.chat_metadata||{}},messages:e,allPersonas:i,fallbackAvatarId:c,unattributedUserFallbackId:u})&&(U(),M())}catch(t){console.warn(`[${Z}] 记录当前聊天统计跳过:`,t)}}function De(t=document.querySelector("#stm_pw_wardrobe_modal")){const e=t?.querySelector(".st-pw-scan-status");if(!e)return;const a=s.wardrobeScanProgress;e.hidden=!a,e.querySelector("[data-pw-scan-label]").textContent=a?.name?`正在扫描统计 · ${a.name}`:"正在扫描统计",e.querySelector("[data-pw-scan-count]").textContent=a?.total?`${a.current} / ${a.total}`:"";const r=e.querySelector("progress");a?.total?(r.max=a.total,r.value=a.current):r.removeAttribute("value"),t.querySelector(".st-pw-home-scan-btn").disabled=s.isScanningHistory,t.querySelector(".st-pw-scan-indicator").hidden=!a}function Fe(t,e,a){s.wardrobeScanProgress={current:t,total:e,name:a},De()}async function va({silent:t=!1}={}){if(!s.isScanningHistory){s.isScanningHistory=!0,t||(s.scanProgressText="准备扫描…",Fe(0,0,""),U(),O());try{await ft();const e=V(),a=typeof e.getRequestHeaders=="function"?e.getRequestHeaders():{"Content-Type":"application/json"};let r=Array.isArray(e.characters)?e.characters:[];if(r.length>0)s.cachedHostCharacters=r;else try{const w=await fetch("/api/characters/all",{method:"POST",headers:a,body:JSON.stringify({})});if(w.ok){const $=await w.json();Array.isArray($)&&$.length>0&&(r=$,s.cachedHostCharacters=$)}}catch{}const n=Array.isArray(e.groups)?e.groups:[],i=tt(),c=e.powerUserSettings||globalThis.power_user||{},p=dt(),u=c.default_persona||p||(i.length===1?i[0].avatarId:"");let m=0,b=0;const f=r.length+n.length;for(let w=0;w<r.length;w++){const $=r[w],g=String($?.name||"").trim(),S=String($?.avatar||"").trim();if(!g||!S)continue;t||(s.scanProgressText=`扫描中 (${w+1}/${f})：${g}`,Fe(w+1,f,g),Ct({forceRight:!0}));let o=[];try{const v=await fetch("/api/characters/chats",{method:"POST",headers:a,body:JSON.stringify({avatar_url:S,ch_name:g,metadata:!0})});if(v.ok){const _=await v.json();o=Array.isArray(_)?_:Object.values(_||{})}}catch{}if(!Array.isArray(o)||o.length===0)continue;let l=!1;const d=i.filter(v=>v.meta.boundCharacters.some(_=>_.toLowerCase()===g.toLowerCase())),h=d.length===1?d[0].avatarId:"";for(const v of o){const _=String(v?.file_name||v?.file_id||"").trim();if(!_)continue;const E=_.replace(/\.jsonl$/i,"");try{const T=await fetch("/api/chats/get",{method:"POST",headers:a,body:JSON.stringify({ch_name:g,file_name:E,avatar_url:S,allow_not_found:!0})});if(!T.ok)continue;const L=ga(await T.json());if(!Array.isArray(L)||L.length===0)continue;const A=L[0],q=A&&typeof A=="object"&&!Object.hasOwn(A,"mes")&&(Object.hasOwn(A,"user_name")||Object.hasOwn(A,"chat_metadata")),W=q?{...A,chat_metadata:{...v?.chat_metadata||{},...A.chat_metadata||{}}}:{chat_metadata:v?.chat_metadata||{}},Q=q?L.slice(1):L;if(Q.length===0)continue;Re({charName:g,charAvatar:S,chatId:E,headerObj:W,messages:Q,allPersonas:i,fallbackAvatarId:h,unattributedUserFallbackId:h||u})&&(b++,l=!0)}catch{}}l&&m++}for(let w=0;w<n.length;w++){const $=n[w],g=String($?.name||$?.id||"").trim();if(!g)continue;const S=`${g} (群聊)`;t||Fe(r.length+w+1,f,S);const o=String($?.avatar_url||`group:${$.id}`).trim(),l=new Set;if($?.chat_id&&l.add(String($.chat_id).replace(/\.jsonl$/i,"").trim()),Array.isArray($?.chats))for(const _ of $.chats){const E=String(_||"").replace(/\.jsonl$/i,"").trim();E&&l.add(E)}if(l.size===0)continue;const d=i.filter(_=>_.meta.boundCharacters.some(E=>E.toLowerCase()===g.toLowerCase())),h=d.length===1?d[0].avatarId:"";let v=!1;for(const _ of l)try{const E=await fetch("/api/chats/group/get",{method:"POST",headers:a,body:JSON.stringify({id:_,allow_not_found:!0})});if(!E.ok)continue;const T=ga(await E.json());if(!Array.isArray(T)||T.length===0)continue;const L=T[0],A=L&&typeof L=="object"&&!Object.hasOwn(L,"mes")&&(Object.hasOwn(L,"user_name")||Object.hasOwn(L,"chat_metadata")),q=A?L:{chat_metadata:{}},W=A?T.slice(1):T;if(W.length===0)continue;Re({charName:S,charAvatar:o,chatId:_,headerObj:q,messages:W,allPersonas:i,fallbackAvatarId:h,unattributedUserFallbackId:h||u})&&(b++,v=!0)}catch{}v&&m++}if(Wt(),r.length>0||n.length>0){const w=Y();w._autoScannedStatsVersion=2}M(),t||globalThis.toastr?.success?.(`历史统计回溯完成：共扫描识别 ${m} 个角色/群聊、${b} 个聊天档`)}catch(e){console.error(`[${Z}] 历史聊天扫描异常:`,e),t||globalThis.toastr?.error?.(`扫描出错：${e.message}`)}finally{s.isScanningHistory=!1,s.scanProgressText="",s.wardrobeScanProgress=null,De(),U(),O()}}}function ne(t=500){if(!(s.isScanningHistory||s.hasCompletedAutoStatsScan)){if(Y()._autoScannedStatsVersion===2){s.hasCompletedAutoStatsScan=!0;return}s.autoStatsScanTimerId||(s.autoStatsScanTimerId=setTimeout(async()=>{if(s.autoStatsScanTimerId=null,!(s.isScanningHistory||s.hasCompletedAutoStatsScan))try{s.hasCompletedAutoStatsScan=!0,await va({silent:!0})}catch{}},t))}}function oe(){try{const t=V(),e=Array.isArray(t.characters)&&t.characters.length>0?t.characters:s.cachedHostCharacters,a=t.characterId!==void 0&&t.characterId!==null?Number(t.characterId):-1,r=n=>n?typeof t.getThumbnailUrl=="function"?t.getThumbnailUrl("avatar",n):`/characters/${encodeURIComponent(n)}`:"";return e.map((n,i)=>({index:i,name:String(n?.name||"").trim(),avatar:String(n?.avatar||"").trim(),avatarUrl:r(n?.avatar),isCurrent:i===a&&Array.isArray(t.characters)&&t.characters.length>0})).filter(n=>n.name)}catch{return[]}}function It(){return oe().find(t=>t.isCurrent)||null}function We(){const t=new Set;try{const a=V();if(typeof a.getWorldInfoNames=="function")for(const r of a.getWorldInfoNames())typeof r=="string"&&r.trim()&&t.add(r.trim())}catch{}if(Array.isArray(s.hostWorldInfoModule?.world_names))for(const a of s.hostWorldInfoModule.world_names)typeof a=="string"&&a.trim()&&t.add(a.trim());if(Array.isArray(globalThis.world_names))for(const a of globalThis.world_names)typeof a=="string"&&a.trim()&&t.add(a.trim());const e=["#world_editor_select option","#persona_description_lorebook option","#character_world option"];for(const a of e)document.querySelectorAll(a).forEach(r=>{const n=(r.textContent||"").trim(),i=(r.value||"").trim();n&&!n.startsWith("---")&&!n.startsWith("Select")&&!n.includes("None")&&!n.includes("无")&&i!==""&&t.add(n)});return[...t].sort((a,r)=>a.localeCompare(r,"zh-CN"))}function dt(){if(typeof s.hostPersonasModule?.user_avatar=="string"&&s.hostPersonasModule.user_avatar.trim())return s.hostPersonasModule.user_avatar.trim();if(typeof globalThis.user_avatar=="string"&&globalThis.user_avatar.trim())return globalThis.user_avatar.trim();const t=document.querySelector("#user_avatar_block .avatar-container.selected[data-avatar-id]");if(t)return t.getAttribute("data-avatar-id")||"";try{const e=V(),a=e.powerUserSettings||globalThis.power_user;if(a?.chat_metadata?.persona)return a.chat_metadata.persona;if(e.chatMetadata?.persona)return e.chatMetadata.persona;if(a?.personas&&typeof a.personas=="object"){const r=Object.entries(a.personas),n=r.find(([c,p])=>{const u=a.persona_descriptions?.[c]?.description??"";return p===e.name1&&u===(a.persona_description??"")});if(n)return n[0];const i=r.find(([c,p])=>p===e.name1);if(i)return i[0]}if(a?.default_persona)return a.default_persona}catch{}return""}function us(){if(!s.personaThumbnailUnsupported)try{const t=document.querySelector("#user_avatar_block .avatar-container[data-avatar-id] img[src]")?.getAttribute("src")||"";t&&t.includes("User Avatars/")&&!t.includes("thumbnail")&&(s.personaThumbnailUnsupported=!0)}catch{}}function Ot(t){const e=String(t||"").trim();if(!e)return"img/ai4.png";const a=s.avatarCacheBust.get(e);return`User Avatars/${encodeURIComponent(e)}${a?`?t=${a}`:""}`}function ya(t){const e=String(t||"").trim();if(!e||e==="none")return"";const a=e.match(/url\((['"]?)(.*?)\1\)/i)?.[2]?.trim()||"";return ut(a)?"":a}function ut(t){const e=String(t||"").trim();return!!(!e||e.includes("R0lGODlhAQAB")||e.includes("R0lGODdhAQAB")||e.includes("iVBORw0KGgoAAAANSUhEUgAAAAEAAAAB")||e.startsWith("data:image/")&&e.length<240||e==="about:blank")}function He(t){if(!t||typeof t.getAttribute!="function")return"";for(const e of["data-src","data-lazy-src","data-original","data-url","data-echo","data- lazy"]){const a=String(t.getAttribute(e)||"").trim();if(a&&!ut(a))return a}return""}function $a(t){if(typeof t!="string")return!1;const e=t.trim();return!e||e.length>2e6||ut(e)?!1:e.startsWith("https://")||e.startsWith("http://")||e.startsWith("data:image/")||e.startsWith("blob:")||e.startsWith("/user/images/")||e.startsWith("user/images/")||e.startsWith("/assets/")||e.startsWith("assets/")?!0:/\.(png|webp|jpg|jpeg|gif|avif|svg)(\?.*)?$/i.test(e)}function Rt(t,e){const a=String(t||"").trim();if(!a||ut(a)||a.endsWith("img/ai4.png")||a==="img/ai4.png")return!1;if(a.startsWith("blob:")||a.startsWith("data:image/"))return!0;const r=String(e||"").trim(),n=encodeURIComponent(r);try{const i=new URL(a,globalThis.location?.href||"http://127.0.0.1/");if(!(!globalThis.location?.origin||globalThis.location.origin==="null"||i.origin===globalThis.location.origin))return!0;const c=i.pathname||"";if(c.endsWith("/thumbnail")&&i.searchParams.get("type")==="persona"){const p=i.searchParams.get("file")||"";return!!(r&&p&&p!==r)}return c.includes("/User%20Avatars/")||c.includes("/User Avatars/")?!!(r&&!c.endsWith(`/${n}`)&&!c.endsWith(`/${r}`)):!0}catch{return!a.includes("thumbnail?type=persona")&&!a.includes(`User Avatars/${n}`)&&!a.includes(`User Avatars/${r}`)}}function ms(t){const e=String(t||"").trim();return!e||e.startsWith("blob:")||ut(e)?!1:e.startsWith("data:image/")?e.length<=48e3:!0}function bs(){s.avatarCacheSaveTimer&&clearTimeout(s.avatarCacheSaveTimer),s.avatarCacheSaveTimer=setTimeout(()=>{s.avatarCacheSaveTimer=null,M()},1500)}function Vt(t,e){const a=String(t||"").trim(),r=String(e||"").trim();if(!a||!r||ut(r))return!1;const n=s.resolvedExternalAvatars.get(a);s.resolvedExternalAvatars.set(a,r),s.whitePlaceholderIds.delete(a);try{const i=Y();ms(r)&&i.avatarUrlCache[a]!==r&&(i.avatarUrlCache[a]=r,bs())}catch{}if(n!==r){try{const i=globalThis.CSS?.escape?globalThis.CSS.escape(a):a.replaceAll('"','\\"');document.querySelectorAll(`#st_pw_inline_left_panel img[data-avatar-id="${i}"], #stm_pw_wardrobe_modal img[data-avatar-id="${i}"], #st_pw_native_persona_helper img[data-avatar-id="${i}"]`).forEach(c=>{c.getAttribute("src")!==r&&(c.dataset.triedExt="1",c.classList.remove("st-pw-placeholder-pending"),c.setAttribute("src",r))})}catch{}return!0}return!1}function ie(){let t=0;try{const e=V(),a=e.powerUserSettings||globalThis.power_user||{},r=a.personas&&typeof a.personas=="object"?a.personas:{},n=a.persona_descriptions&&typeof a.persona_descriptions=="object"?a.persona_descriptions:{},i=new Set([...Object.keys(r),...Object.keys(n),...s.diskAvatarSet instanceof Set?[...s.diskAvatarSet]:[]]);if(i.size===0)return 0;const c=m=>{if($a(m))return m.trim();if(m&&typeof m=="object"&&!Array.isArray(m)){for(const b of["avatarUrl","avatar_url","cloudAvatar","cloud_avatar","customAvatar","custom_avatar","url","src","image","img","icon"])if($a(m[b]))return m[b].trim()}return""};for(const m of i){const b=n[m];if(!b||typeof b!="object")continue;const f=c(b);f&&Rt(f,m)&&Vt(m,f)&&t++}const p=(m,b=0)=>{if(!m||typeof m!="object"||b>3)return;if(Array.isArray(m)){if(m.length>2e3)return;for(const w of m){if(!w||typeof w!="object")continue;const $=String(w.avatarId||w.avatar||w.id||w.key||w.file||"").trim();if($&&i.has($)){const g=c(w);g&&Rt(g,$)&&Vt($,g)&&t++}}return}const f=Object.entries(m);if(!(f.length>3e3))for(const[w,$]of f){if(i.has(w)){const g=c($);if(g&&Rt(g,w)){Vt(w,g)&&t++;continue}}$&&typeof $=="object"&&p($,b+1)}},u=e.extensionSettings||{};for(const[m,b]of Object.entries(u))m===Z||!b||typeof b!="object"||p(b,0);if(typeof globalThis.localStorage<"u")for(let m=0;m<globalThis.localStorage.length;m++){const b=globalThis.localStorage.key(m)||"";if(!/avatar|persona|tuchuang|cloud|img|pic|图床|头像|人设/i.test(b)||b.includes(Z))continue;const f=globalThis.localStorage.getItem(b)||"";if(!(!f||f.length>2e6||f[0]!=="{"&&f[0]!=="["))try{p(JSON.parse(f),0)}catch{}}}catch{}return t}function _a(t){try{if(!(t instanceof HTMLImageElement)||!t.complete)return!1;const e=t.naturalWidth||0,a=t.naturalHeight||0;if(e===0||a===0)return!1;if(e<=4&&a<=4)return!0;if(!s._probeCanvas&&typeof document.createElement=="function"){const w=document.createElement("canvas");typeof w.getContext=="function"&&(w.width=6,w.height=6,s._probeCanvas=w)}const r=s._probeCanvas?.getContext?.("2d",{willReadFrequently:!0});if(!r)return!1;r.clearRect(0,0,6,6),r.drawImage(t,0,0,6,6);const n=r.getImageData(0,0,6,6).data;let i=255,c=0,p=255,u=0,m=255,b=0,f=255;for(let w=0;w<n.length;w+=4){const $=n[w],g=n[w+1],S=n[w+2],o=n[w+3];$<i&&(i=$),$>c&&(c=$),g<p&&(p=g),g>u&&(u=g),S<m&&(m=S),S>b&&(b=S),o<f&&(f=o)}return f===0&&c===0&&u===0&&b===0||f>=240&&i>=235&&p>=235&&m>=235&&c-i<=6&&u-p<=6&&b-m<=6}catch{return!1}}function le(){let t=0;try{const e=document.querySelector("#user_avatar_block");if(!e)return 0;e.querySelectorAll(".avatar-container[data-avatar-id]").forEach(a=>{const r=a.getAttribute("data-avatar-id")?.trim();if(!r)return;const n=a.querySelector(".avatar"),i=a.querySelectorAll("img");for(const c of i){const p=He(c),u=[p,c.getAttribute("src"),c.currentSrc];for(const b of u){const f=String(b||"").trim();if(!(!f||ut(f))&&Rt(f,r)){Vt(r,f)&&t++;return}}const m=String(p||c.currentSrc||c.getAttribute("src")||"").trim();if(m&&!ut(m)&&s.whitePlaceholderIds.has(r)&&(p||c.complete&&c.naturalWidth>4&&!_a(c))){s.whitePlaceholderIds.delete(r),s.avatarCacheBust.set(r,Date.now()),Vt(r,`${m}${m.includes("?")?"&":"?"}t=${Date.now()}`),t++;return}}for(const c of[n,a]){if(!c)continue;const p=ya(c.style?.backgroundImage);if(p&&Rt(p,r)){Vt(r,p)&&t++;return}}})}catch{}return t}function ye(t){t&&(t.classList?.remove?.("st-pw-left-taken","st-pw-harvesting-col"),Array.from(t.children||[]).forEach(e=>{!e||!e.style||e.dataset?.stPwHiddenNative==="1"&&(delete e.dataset.stPwHiddenNative,e.style.removeProperty?.("display"),e.style.removeProperty?.("position"),e.style.removeProperty?.("left"),e.style.removeProperty?.("top"),e.style.removeProperty?.("width"),e.style.removeProperty?.("height"),e.style.removeProperty?.("overflow"),e.style.removeProperty?.("opacity"),e.style.removeProperty?.("pointer-events"),e.style.removeProperty?.("clip-path"),e.style.removeProperty?.("z-index"))}))}function Be(t){if(t){if(!Y().enhanceNativePersonaPanel||s.useRawNativeLeftList){ye(t);return}t.classList?.add?.("st-pw-left-taken"),s.isHarvestingAvatars?t.classList?.add?.("st-pw-harvesting-col"):t.classList?.remove?.("st-pw-harvesting-col"),Array.from(t.children||[]).forEach(e=>{!e||!e.style||e.id==="st_pw_inline_left_panel"||e.id==="form_upload_avatar"||(e.dataset&&(e.dataset.stPwHiddenNative="1"),s.isHarvestingAvatars&&e.id==="user_avatar_block"?(e.style.removeProperty?.("display"),e.style.setProperty?.("position","fixed","important"),e.style.setProperty?.("left","0","important"),e.style.setProperty?.("top","0","important"),e.style.setProperty?.("width","1px","important"),e.style.setProperty?.("height","1px","important"),e.style.setProperty?.("overflow","hidden","important"),e.style.setProperty?.("opacity","0.0001","important"),e.style.setProperty?.("pointer-events","none","important"),e.style.setProperty?.("clip-path","inset(50%)","important"),e.style.setProperty?.("z-index","-9999","important")):e.style.setProperty?.("display","none","important"))})}}async function Ge({manual:t=!1}={}){if(ie(),le(),s.isHarvestingAvatars||!t&&s.hasCompletedFullHarvestThisSession&&s.whitePlaceholderIds.size===0)return;s.isHarvestingAvatars=!0,s.hasCompletedFullHarvestThisSession=!0;const e=s.resolvedExternalAvatars.size,a=document.querySelector("#PersonaManagement"),r=document.querySelector("#PersonaManagement .persona_management_left_column"),n=!!(a&&a.classList.contains("closedDrawer"));n&&a.classList.add("st-pw-harvesting-drawer"),Be(r);try{await vt();const i=V().accountStorage||globalThis.localStorage,c="Personas_PerPage",p=i?.getItem?.(c)??null;if(!s.useRawNativeLeftList&&typeof s.hostPersonasModule?.getUserAvatars=="function")try{i?.setItem?.(c,"1000"),await s.hostPersonasModule.getUserAvatars(!0,dt())}catch(u){console.warn(`[${Z}] 唤醒原生 getUserAvatars 采集跳过:`,u)}finally{p!=null?i?.setItem?.(c,String(p)):i?.removeItem?.(c)}for(const u of[120,450,1100,2400])await new Promise(m=>setTimeout(m,u)),ie(),le()}finally{n&&a&&a.classList.remove("st-pw-harvesting-drawer"),s.isHarvestingAvatars=!1,Be(r)}if(t){const i=Math.max(0,s.resolvedExternalAvatars.size-e);U(),O(),globalThis.toastr?.success?.(i>0?`已同步捕获 ${i} 个云端/美化头像（共缓存 ${s.resolvedExternalAvatars.size} 个）`:"已同步刷新人设与头像列表")}}function ze(t=220){s.isHarvestingAvatars||s.hasCompletedFullHarvestThisSession||s.harvestTimerId||(s.harvestTimerId=setTimeout(()=>{s.harvestTimerId=null,Ge({manual:!1})},t))}function hs(){if(typeof MutationObserver>"u")return;const t=document.querySelector("#PersonaManagement");if(!t)return;let e=null;const a=()=>{e&&clearTimeout(e),e=setTimeout(()=>{e=null,le()>0&&!s.hasCompletedFullHarvestThisSession&&ze(180)},80)},r=new MutationObserver(n=>{let i=!1,c=!1;const p=document.querySelector("#user_avatar_block");for(const u of n)u.target===t&&u.attributeName==="class"?t.classList.contains("openDrawer")&&(i=!0):p&&(u.target===p||p.contains(u.target))&&(c=!0);i?(Ct(),a()):c&&a()});r.observe(t,{attributes:!0,attributeFilter:["class","src","style","data-src","data-lazy-src"],childList:!0,subtree:!0}),s.disposers.push(()=>{e&&clearTimeout(e),r.disconnect()})}function $e(t){const e=String(t||"").trim();if(!e)return"img/ai4.png";us();const a=s.avatarCacheBust.get(e);if(!a){const r=s.resolvedExternalAvatars.get(e);if(r&&!ut(r))return r;try{const n=globalThis.CSS?.escape?globalThis.CSS.escape(e):e.replaceAll('"','\\"'),i=document.querySelector(`#user_avatar_block .avatar-container[data-avatar-id="${n}"]`);if(i){const c=i.querySelector("img"),p=He(c);if(p)return Rt(p,e)&&s.resolvedExternalAvatars.set(e,p),p;const u=c?.getAttribute("src")?.trim()||"";if(u&&!ut(u))return Rt(u,e)&&s.resolvedExternalAvatars.set(e,u),u;const m=ya(i.querySelector(".avatar")?.style?.backgroundImage||i.style?.backgroundImage);if(m&&Rt(m,e))return s.resolvedExternalAvatars.set(e,m),m}}catch{}try{const n=Y().avatarUrlCache?.[e];if(n&&!ut(n))return n}catch{}}if(!s.personaThumbnailUnsupported)try{const r=V();if(typeof r.getThumbnailUrl=="function"){const n=r.getThumbnailUrl("persona",e);return a?`${n}${n.includes("?")?"&":"?"}t=${a}`:n}}catch{}return Ot(e)}function Dt(t){!t||t.dataset.avatarErrBound==="1"||(t.dataset.avatarErrBound="1",t.addEventListener("load",e=>{const a=e.target;if(!(a instanceof HTMLImageElement))return;const r=a.getAttribute("data-avatar-id");if(!r)return;const n=a.getAttribute("src")||"";if(n.endsWith("img/ai4.png")){a.classList.remove("st-pw-placeholder-pending");return}if(ut(n)){const i=He(a)||a.getAttribute("data-real-src")||"";if(i&&!ut(i)&&!a.dataset.restoredRealSrc){a.dataset.restoredRealSrc="1",a.classList.remove("b-lazy","lazyload"),a.classList.add("b-loaded","loaded"),a.setAttribute("data-loaded","true"),a.setAttribute("src",i);return}}if(_a(a)){const i=s.resolvedExternalAvatars.get(r)||Y().avatarUrlCache?.[r]||"";if(i&&i!==n&&!a.dataset.triedExt){a.dataset.triedExt="1",a.setAttribute("src",i);return}const c=a.getAttribute("data-fallback-src")||Ot(r);if(!a.dataset.triedDirect&&n!==c&&n.includes("thumbnail")){a.dataset.triedDirect="1",a.setAttribute("src",c);return}a.classList.add("st-pw-placeholder-pending"),s.whitePlaceholderIds.add(r),ze(150)}else a.classList.remove("st-pw-placeholder-pending"),s.whitePlaceholderIds.delete(r)},!0),t.addEventListener("error",e=>{const a=e.target;if(!(a instanceof HTMLImageElement))return;const r=a.getAttribute("data-avatar-id");if(!r)return;const n=a.getAttribute("src")||"",i=a.getAttribute("data-fallback-src")||Ot(r);try{const c=Y();c.avatarUrlCache?.[r]===n&&(delete c.avatarUrlCache[r],s.resolvedExternalAvatars.delete(r),s.hasCompletedFullHarvestThisSession=!1,ze(250))}catch{}if(!a.dataset.triedDirect&&n!==i){a.dataset.triedDirect="1",n.includes("thumbnail")&&n.includes("persona")&&(s.personaThumbnailUnsupported=!0,document.querySelectorAll("img[data-avatar-id][data-fallback-src]").forEach(c=>{const p=c.getAttribute("src")||"",u=c.getAttribute("data-fallback-src")||"";c!==a&&!c.dataset.triedDirect&&u&&p.includes("thumbnail")&&p.includes("persona")&&(c.dataset.triedDirect="1",c.setAttribute("src",u))})),a.setAttribute("src",i);return}a.dataset.triedDefault||(a.dataset.triedDefault="1",a.classList.remove("st-pw-placeholder-pending"),a.setAttribute("src","img/ai4.png"))},!0))}async function Ve({targetAvatarId:t=""}={}){if(t){const a=document.querySelector("#avatar_upload_overwrite"),r=document.querySelector("#avatar_upload_file");if(a&&r){a.value=t,r.click();return}dt()!==t&&await pe(t,{allowChatAutoLock:!1});const n=document.querySelector("#persona_set_image_button");if(n){n.click();return}return}const e=document.querySelector("#user_avatar_block .avatar_upload");if(e)e.click();else{const a=document.querySelector("#avatar_upload_overwrite");a&&(a.value=""),document.querySelector("#avatar_upload_file")?.click()}}function ce(t){if(!t||typeof t!="object")return[];if(typeof s.hostPersonasModule?.getDedicatedPersonaEntriesFromCharacter=="function")try{const a=s.hostPersonasModule.getDedicatedPersonaEntriesFromCharacter(t);if(Array.isArray(a))return a}catch{}const e=t?.data?.extensions?.luker?.dedicated_personas;if(Array.isArray(e))return e;if(typeof t?.json_data=="string"&&t.json_data.trim())try{const a=JSON.parse(t.json_data)?.data?.extensions?.luker?.dedicated_personas;if(Array.isArray(a))return a}catch{}return[]}function tt(){let t=null;try{t=V()}catch{}const e=t?.powerUserSettings||globalThis.power_user||{},a=e.personas&&typeof e.personas=="object"?e.personas:{},r=e.persona_descriptions&&typeof e.persona_descriptions=="object"?e.persona_descriptions:{},n=Array.isArray(t?.characters)&&t.characters.length>0?t.characters:s.cachedHostCharacters,i=oe(),c=new Map(i.map(l=>[l.avatar,l])),p=new Map(i.map(l=>[l.name.toLowerCase(),l])),u=Array.isArray(t?.groups)?t.groups:[],m=new Map(u.map(l=>[String(l.id),String(l.name||l.id)])),b=dt(),f=new Map,w=s.diskAvatarFetched&&s.diskAvatarSet instanceof Set&&s.diskAvatarSet.size>0;let $=0,g=0;for(const[l,d]of Object.entries(a)){const h=String(l||"").trim();if(!h)continue;const v=h===b;if(w&&!s.diskAvatarSet.has(h)&&!v){$++;continue}const _=r[h]||{},E=String(_.lorebook||v&&e.persona_description_lorebook||""),T=Array.isArray(_.connections)?_.connections:[];f.set(h,{avatarId:h,name:String(d||h),description:String(_.description??(v?e.persona_description??"":"")),lorebook:E,position:_.position,depth:_.depth,role:_.role,title:String(_.title??""),connections:T,lukerDedicatedChars:[],isLukerCharacterOnly:!1,avatarUrl:$e(h),isActive:v})}const S=(l,d,h)=>{if(f.has(l))return f.get(l);const v=String(d||"").trim().toLowerCase(),_=String(h||"").trim();if(!v)return null;for(const E of f.values())if(E.name.trim().toLowerCase()===v&&E.description.trim()===_)return E;for(const E of f.values())if(E.name.trim().toLowerCase()===v&&(!_||!E.description.trim()))return E;return null};for(const l of n){const d=String(l?.name||"").trim(),h=String(l?.avatar||"").trim();if(!d)continue;const v=ce(l);for(const _ of v){const E=String(_?.avatar||"").trim(),T=String(_?.name||E).trim();if(!E&&!T)continue;const L=String(_?.description??""),A=!!(E&&E===b),q=S(E,T,L);if(q)q.avatarId!==E&&g++,q.lukerDedicatedChars.includes(d)||q.lukerDedicatedChars.push(d),!q.description&&L&&(q.description=L),!q.lorebook&&_.lorebook&&(q.lorebook=String(_.lorebook)),A&&(q.isActive=!0);else{const W=E||`luker_dedicated__${d}__${T}.png`;if(w&&E&&!s.diskAvatarSet.has(E)&&!L.trim()&&!A){$++;continue}f.set(W,{avatarId:W,name:T||W,description:String(L||(A?e.persona_description??"":"")),lorebook:String(_.lorebook||A&&e.persona_description_lorebook||""),position:_.position,depth:_.depth,role:_.role,title:String(_.title??""),connections:[],lukerDedicatedChars:[d],lukerCharacterAvatars:h?[h]:[],isLukerCharacterOnly:!0,avatarUrl:$e(W),isActive:A})}}}if(s.lastExcludedOrphanCount=$,s.lastMergedDuplicateCount=g,document.querySelectorAll("#user_avatar_block .avatar-container[data-avatar-id]").forEach(l=>{const d=l.getAttribute("data-avatar-id");if(!d)return;const h=l.querySelector(".ch_name")?.textContent?.trim()||l.getAttribute("title")||d,v=l.querySelector(".ch_description")?.textContent?.trim()||"",_=$e(d),E=l.classList.contains("selected")||d===b,T=r[d]||{};if(!f.has(d))f.set(d,{avatarId:d,name:h,description:String(T.description??v),lorebook:String(T.lorebook??""),title:String(T.title??""),connections:Array.isArray(T.connections)?T.connections:[],lukerDedicatedChars:[],isLukerCharacterOnly:!1,avatarUrl:_,isActive:E});else{const L=f.get(d);E&&(L.isActive=!0),_&&(L.avatarUrl=_)}}),!(typeof s.hostPersonasModule?.getDedicatedPersonaEntriesFromCharacter=="function"||typeof s.hostPersonasModule?.setCharacterDedicatedPersonaEntries=="function")&&w){for(const l of s.diskAvatarSet)if(!f.has(l)){const d=r[l]||{},h=l==="user-default.png"||l===b&&t?.name1?String(t?.name1||"User"):l.replace(/\.(png|webp|jpg|jpeg|gif)$/i,"");f.set(l,{avatarId:l,name:String(a[l]||h),description:String(d.description??(l===b?e.persona_description??"":"")),lorebook:String(d.lorebook??(l===b?e.persona_description_lorebook??"":"")),title:String(d.title??""),connections:Array.isArray(d.connections)?d.connections:[],lukerDedicatedChars:[],isLukerCharacterOnly:!1,avatarUrl:$e(l),isActive:l===b})}}const o=[...f.values()];for(const l of o){const d=ot(l.avatarId),h=new Set(d.boundCharacters.filter(Boolean));for(const v of l.lukerDedicatedChars||[])v&&h.add(v);for(const v of l.connections)if(v?.id){if(v.type==="character"){const _=c.get(v.id)?.name||String(v.id).replace(/\.(png|webp|jpg|jpeg)$/i,"");_&&h.add(_)}else if(v.type==="group"){const _=m.get(String(v.id));_&&h.add(_)}}d.boundCharacters=[...h],l.meta=d,l.resolvedChars=d.boundCharacters.map(v=>{const _=p.get(v.toLowerCase());return{name:v,avatar:_?.avatar||"",avatarUrl:_?.avatarUrl||"",isCurrent:!!_?.isCurrent}})}return o}function Qe(t){return Lt(String(t||"").replaceAll("/","·"))}function _e(t){const e=new Map;for(const a of t||[]){const r=Qe(a?.name);if(!r)continue;const n=r.toLowerCase();e.has(n)||e.set(n,{name:r,keyLower:n,members:[]}),e.get(n).members.push(a)}return[...e.values()].filter(a=>a.members.length>=2).sort((a,r)=>r.members.length!==a.members.length?r.members.length-a.members.length:a.name.localeCompare(r.name,"zh-CN"))}function fs(t){const e=Y(),a=Array.isArray(t)?t:tt(),r=_e(a);if(r.length===0)return{groupCount:0,memberCount:0};const n=[...new Set(e.groups.filter(Boolean))];let i=0,c=0;for(const p of r){const u=n.find(b=>{const f=st(b);return b.toLowerCase()===p.keyLower||f.isSubgroup&&f.child.toLowerCase()===p.keyLower})||p.name;e.groups.includes(u)||e.groups.push(u),Array.isArray(e.excludedAutoSameNames)&&(e.excludedAutoSameNames=e.excludedAutoSameNames.filter(b=>String(b||"").trim().toLowerCase()!==p.keyLower));for(const b of p.members)zt(ot(b.avatarId),u),c++;s.collapsedSections.delete(`group:${u}`);const m=st(u);m.isSubgroup&&s.collapsedSections.delete(`gparent:${m.parent}`),i++}return yt(),U(),M(),{groupCount:i,memberCount:c}}function Qt(t){const e=Y(),a=oe(),r=new Map(a.map(g=>[g.name.toLowerCase(),g])),n=It(),i=new Map;for(const g of t)for(const S of g.meta.boundCharacters){const o=String(S||"").trim();if(!o)continue;const l=o.toLowerCase();if(!i.has(l)){const d=r.get(l);i.set(l,{id:`char:${o}`,type:"character",name:d?.name||o,avatarUrl:d?.avatarUrl||"",isCurrentChar:!!(n&&n.name.toLowerCase()===l),members:[]})}i.get(l).members.push(g)}const c=[...i.values()].sort((g,S)=>g.isCurrentChar!==S.isCurrentChar?g.isCurrentChar?-1:1:S.members.length!==g.members.length?S.members.length-g.members.length:g.name.localeCompare(S.name,"zh-CN")),p=new Set(e.groups.filter(Boolean));for(const g of t)for(const S of nt(g.meta))p.add(S);const u=_e(t),m=new Map,b=new Map;if(e.autoGroupSameName&&u.length>0){const g=new Set((e.excludedAutoSameNames||[]).map(o=>String(o||"").trim().toLowerCase())),S=[...p];for(const o of u){const l=S.find(d=>{const h=st(d);return d.toLowerCase()===o.keyLower||h.isSubgroup&&h.child.toLowerCase()===o.keyLower});l?(m.set(o.keyLower,l),b.set(l,{bucket:o,isAutoOnly:!1})):g.has(o.keyLower)||(p.add(o.name),m.set(o.keyLower,o.name),b.set(o.name,{bucket:o,isAutoOnly:!0}))}}const f=new Set,w=sa([...p],Array.isArray(e.wardrobeGroupOrder)?e.wardrobeGroupOrder:[]).map(g=>{const S=b.get(g)||null,o=t.filter(d=>{if(Pe(d.meta,g))return!0;if(e.autoGroupSameName){const h=Qe(d.name).toLowerCase();if(h&&m.get(h)===g)return!0}return!1});for(const d of o)f.add(d.avatarId);const l=o.find(d=>d.isActive)||o[0]||null;return{id:`group:${g}`,type:"group",name:g,isSameNameGroup:!!S,isAutoSameNameOnly:!!S?.isAutoOnly,repAvatarUrl:S&&l?l.avatarUrl:"",members:o}}),$=t.filter(g=>g.meta.boundCharacters.length===0&&!f.has(g.avatarId));return{characterGroups:c,customGroups:w,ungroupedMembers:$,sameNameBuckets:u}}async function Et(t,e,{skipRefresh:a=!1}={}){const r=String(e||"").trim();if(!t||!r)return;const n=ot(t);n.boundCharacters.some(i=>i.toLowerCase()===r.toLowerCase())||n.boundCharacters.push(r);try{const i=V(),c=Array.isArray(i.characters)&&i.characters.length>0?i.characters:s.cachedHostCharacters,p=It()?.avatar||"",u=c.filter(f=>String(f?.name||"").trim().toLowerCase()===r.toLowerCase()).sort((f,w)=>f?.avatar===p?-1:w?.avatar===p?1:0),m=i.powerUserSettings||globalThis.power_user;if(m){m.persona_allow_multi_connections=!0;const f=document.querySelector("#persona_allow_multi_connections");f&&(f.checked=!0)}const b=typeof s.hostPersonasModule?.setCharacterDedicatedPersonaEntries=="function";for(const f of u)if(b)ce(f).length>0&&Object.values(Y().profiles||{}).filter(w=>Array.isArray(w?.boundCharacters)&&w.boundCharacters.some($=>String($||"").trim().toLowerCase()===r.toLowerCase())).length>=2&&await s.hostPersonasModule.setCharacterDedicatedPersonaEntries(f.avatar,[],{restoreRemovedToGlobal:!0});else if(f?.avatar&&m){m.persona_descriptions||(m.persona_descriptions={}),m.persona_descriptions[t]||(m.persona_descriptions[t]={description:"",position:0,depth:2,role:0,lorebook:"",title:"",connections:[]}),Array.isArray(m.persona_descriptions[t].connections)||(m.persona_descriptions[t].connections=[]);const w=m.persona_descriptions[t].connections;w.some($=>$.type==="character"&&$.id===f.avatar)||w.push({type:"character",id:f.avatar})}a||(s.hostPersonasModule?.updatePersonaConnectionsAvatarList?.(),s.hostPersonasModule?.updatePersonaUIStates?.())}catch{}a||(U(),M(),O())}async function Kt(t,e,{skipRefresh:a=!1}={}){const r=String(e||"").trim();if(!t||!r)return;const n=ot(t);n.boundCharacters=n.boundCharacters.filter(i=>i.toLowerCase()!==r.toLowerCase());try{const i=V(),c=Array.isArray(i.characters)&&i.characters.length>0?i.characters:s.cachedHostCharacters,p=It()?.avatar||"",u=c.filter(b=>String(b?.name||"").trim().toLowerCase()===r.toLowerCase()).sort((b,f)=>b?.avatar===p?-1:f?.avatar===p?1:0),m=i.powerUserSettings||globalThis.power_user;for(const b of u){if(b?.avatar&&typeof s.hostPersonasModule?.setCharacterDedicatedPersonaEntries=="function"){const f=ce(b),w=f.filter($=>String($?.avatar||"").trim()!==t);w.length!==f.length&&await s.hostPersonasModule.setCharacterDedicatedPersonaEntries(b.avatar,w,{restoreRemovedToGlobal:!0})}b?.avatar&&Array.isArray(m?.persona_descriptions?.[t]?.connections)&&(m.persona_descriptions[t].connections=m.persona_descriptions[t].connections.filter(f=>!(f.type==="character"&&f.id===b.avatar)))}a||(s.hostPersonasModule?.updatePersonaConnectionsAvatarList?.(),s.hostPersonasModule?.updatePersonaUIStates?.())}catch{}a||(U(),M(),O())}function Yt(){const t=new Set(tt().map(e=>e.avatarId));for(const e of[...s.multiSelectedIds])t.has(e)||s.multiSelectedIds.delete(e);return[...s.multiSelectedIds]}function de(){const t=s.multiSelectedIds.size,e=t>0;document.querySelectorAll("#st_pw_inline_left_panel .st-pw-persona-item[data-avatar-id], #stm_pw_wardrobe_modal .st-pw-persona-item[data-avatar-id]").forEach(a=>{const r=a.getAttribute("data-avatar-id")||"",n=s.multiSelectedIds.has(r);a.classList.toggle("is-multi-checked",n);const i=a.querySelector(".st-pw-multi-check");i&&i.checked!==n&&(i.checked=n)}),document.querySelectorAll(".st-pw-multi-count-num").forEach(a=>{a.textContent=String(t)}),document.querySelectorAll(".st-pw-toggle-multi-btn").forEach(a=>{s.multiSelectMode?(a.classList.add("is-active-mode"),a.innerHTML=`<i class="fa-solid fa-check-double"></i> 完成${t>0?` (${t})`:""}`):(a.classList.remove("is-active-mode"),a.innerHTML='<i class="fa-solid fa-square-check"></i> 多选')}),document.querySelectorAll(".st-pw-multi-group-select, .st-pw-multi-char-select, .st-pw-multi-book-select, .st-pw-multi-fav-on, .st-pw-multi-fav-off, .st-pw-multi-export, .st-pw-multi-delete, .st-pw-multi-clear").forEach(a=>{a.disabled=!e})}async function ws(t){const e=Yt();if(e.length===0)return;const a=Y();if(t==="__new__"){Tt({mode:"create_group",preselectedIds:e,onSaved:()=>{s.multiSelectedIds.clear(),O()}});return}if(t==="__ungroup__"){for(const n of e)Ft(ot(n),[]);s.multiSelectedIds.clear(),U(),M(),O(),globalThis.toastr?.success?.(`已清空 ${e.length} 个 User 的全部自定义分组`);return}if(String(t||"").startsWith("remove:")){const n=String(t).slice(7).trim();if(!n)return;for(const i of e)re(ot(i),n);s.multiSelectedIds.clear(),U(),M(),O(),globalThis.toastr?.success?.(`已将 ${e.length} 个 User 从分组「${n}」移出`);return}const r=String(t||"").replace(/^add:/,"").trim();if(r){a.groups.includes(r)||a.groups.push(r);for(const n of e)zt(ot(n),r);s.collapsedSections.delete(`group:${r}`),yt(),s.multiSelectedIds.clear(),U(),M(),O(),globalThis.toastr?.success?.(`已将 ${e.length} 个 User 加入分组「${r}」`)}}async function gs(t){const e=Yt();if(e.length===0||!t)return;if(t==="__clear_all_chars__"){if(!await St("批量解绑角色卡",`确定清空所选 ${e.length} 个 User 身上的全部角色连线/绑定吗？`))return;const r=tt(),n=new Map(r.map(i=>[i.avatarId,i]));for(const i of e){const c=[...n.get(i)?.meta?.boundCharacters||[]];for(const u of c)await Kt(i,u,{skipRefresh:!0});const p=ot(i);p.boundCharacters=[];try{const u=V().powerUserSettings||globalThis.power_user;Array.isArray(u?.persona_descriptions?.[i]?.connections)&&(u.persona_descriptions[i].connections=[])}catch{}}s.hostPersonasModule?.updatePersonaConnectionsAvatarList?.(),s.hostPersonasModule?.updatePersonaUIStates?.(),s.multiSelectedIds.clear(),U(),M(),O(),globalThis.toastr?.success?.(`已清空 ${e.length} 个 User 的全部角色绑定`);return}let a=t;if(t==="__custom_char__"){const r=await ae("批量绑定到角色名","",{subtitle:`将选中的 ${e.length} 个 User 绑定到同一角色组`,placeholder:"输入角色名称…"});if(!r||!r.trim())return;a=r.trim()}await vt();for(const r of e)await Et(r,a,{skipRefresh:!0});s.hostPersonasModule?.updatePersonaConnectionsAvatarList?.(),s.hostPersonasModule?.updatePersonaUIStates?.(),s.collapsedSections.delete(`char:${a}`),yt(),s.multiSelectedIds.clear(),U(),M(),O(),globalThis.toastr?.success?.(`已将 ${e.length} 个 User 绑定到角色「${a}」`)}async function vs(t){if(!t)return!1;const e=tt().find(n=>n.avatarId===t),a=[...e?.meta?.boundCharacters||[]];if(a.length===0||!await St("清空绑定角色卡",`确定清空「${e?.name||t}」绑定的全部 ${a.length} 张角色卡吗？`))return!1;await vt();for(const n of a)await Kt(t,n,{skipRefresh:!0});const r=ot(t);r.boundCharacters=[];try{const n=V().powerUserSettings||globalThis.power_user;Array.isArray(n?.persona_descriptions?.[t]?.connections)&&(n.persona_descriptions[t].connections=[])}catch{}return s.expandedBoundCharsForAvatar.delete(t),s.hostPersonasModule?.updatePersonaConnectionsAvatarList?.(),s.hostPersonasModule?.updatePersonaUIStates?.(),U(),M(),O(),globalThis.toastr?.success?.(`已清空「${e?.name||t}」的 ${a.length} 个角色绑定`),!0}async function ys(t){const e=Yt();if(e.length===0||!t)return;const a=t==="__clear_book__"?"":String(t).trim();await vt();for(const r of e)await Se(r,{lorebook:a});U(),M(),O(),globalThis.toastr?.success?.(a?`已为 ${e.length} 个 User 批量绑定主世界书「${a}」`:`已解绑 ${e.length} 个 User 的主世界书`)}function Sa(t){const e=Yt();if(e.length!==0){for(const a of e){const r=ot(a);r.favorite=!!t}U(),M(),O(),globalThis.toastr?.success?.(t?`已批量收藏 ${e.length} 个 User`:`已取消 ${e.length} 个 User 的收藏`)}}async function ka(t=null){const e=t?[t]:Yt();if(e.length===0)return;const a=dt(),r=[],n=[];for(const g of e)g==="user-default.png"||g===a||g.startsWith("luker_dedicated__")?r.push(g):n.push(g);if(n.length===0){globalThis.toastr?.warning?.("当前正在使用的人设与系统默认人设受保护，不可在批量操作中直接删除");return}const i=tt(),c=new Map(i.map(g=>[g.avatarId,g.name])),p=n.slice(0,6).map(g=>c.get(g)||g).join("、"),u=r.length>0?`
（已自动跳过 ${r.length} 个当前使用中/默认保护人设）`:"";if(!await St(t?"删除人设":`批量删除 ${n.length} 个人设`,`确定永久删除「${p}${n.length>6?"…":""}」共 ${n.length} 个人设及其头像吗？此操作不可撤销！${u}`))return;const m=V(),b=typeof m.getRequestHeaders=="function"?m.getRequestHeaders():{"Content-Type":"application/json"},f=m.powerUserSettings||globalThis.power_user||{},w=Y();let $=0;for(const g of n)if(g!==dt())try{(await fetch("/api/avatars/delete",{method:"POST",headers:b,body:JSON.stringify({avatar:g})})).ok&&($++,f.personas&&delete f.personas[g],f.persona_descriptions&&delete f.persona_descriptions[g],f.default_persona===g&&(f.default_persona=null),delete w.profiles[g],w.avatarUrlCache&&delete w.avatarUrlCache[g],s.multiSelectedIds.delete(g))}catch(S){console.warn(`[${Z}] 批量删除 ${g} 跳过:`,S)}await ft();try{await s.hostPersonasModule?.getUserAvatars?.(!0,dt())}catch{}if(U(),M(),O(),$===0){globalThis.toastr?.warning?.("未删除任何人设，请确认它没有在使用中。");return}globalThis.toastr?.success?.(`已删除 ${$} 个人设${r.length?`（保留 ${r.length} 个受保护项）`:""}`)}async function pe(t,{allowChatAutoLock:e=!1}={}){if(!t)return!1;await vt();const a=tt().find(o=>o.avatarId===t),r=()=>{try{const o=ot(t);o.lastUsedAt=Date.now(),M()}catch{}},n=V(),i=n?.powerUserSettings||globalThis.power_user,c=n?.chatMetadata||globalThis.chat_metadata,p=!e&&!!(c&&typeof c=="object"),u=p?Object.hasOwn(c,"persona"):!1,m=p?c.persona:void 0,b=p?Object.hasOwn(c,"last_user_persona"):!1,f=p&&c.last_user_persona?structuredClone(c.last_user_persona):void 0,w=p?Object.hasOwn(c,"luker_last_user_persona"):!1,$=p&&c.luker_last_user_persona?structuredClone(c.luker_last_user_persona):void 0,g=i?.persona_auto_lock,S=()=>{p&&(i&&(i.persona_auto_lock=g),c&&(u?c.persona=m:delete c.persona,b?c.last_user_persona=f:delete c.last_user_persona,w?c.luker_last_user_persona=$:delete c.luker_last_user_persona))};p&&i&&(i.persona_auto_lock=!1);try{if(typeof s.hostPersonasModule?.setUserAvatar=="function")return await s.hostPersonasModule.setUserAvatar(t,p?{syncChatPersona:!1}:void 0),S(),r(),globalThis.toastr?.success?.(`已切换：${a?.name||t}`),O(),!0;const o=CSS.escape?CSS.escape(t):t.replaceAll('"','\\"'),l=document.querySelector(`#user_avatar_block .avatar-container[data-avatar-id="${o}"]`);if(l)return l.click(),S(),r(),globalThis.toastr?.success?.(`已切换：${a?.name||t}`),O(),!0;try{if(typeof n.executeSlashCommandsWithOptions=="function")return await n.executeSlashCommandsWithOptions(`/persona-set mode=lookup "${t}"`),S(),r(),globalThis.toastr?.success?.(`已切换：${a?.name||t}`),O(),!0}catch(d){console.warn(`[${Z}] /persona-set 切换失败:`,d)}}finally{S()}return!1}async function Se(t,{description:e,lorebook:a}){try{const r=V(),n=r.powerUserSettings||globalThis.power_user,i=t===dt(),c=!!(n?.personas&&Object.hasOwn(n.personas,t));if(n&&((c||!n.persona_descriptions?.[t])&&(n.persona_descriptions||(n.persona_descriptions={}),c&&!n.persona_descriptions[t]&&(n.persona_descriptions[t]={description:"",position:0,depth:2,role:0,lorebook:"",title:"",connections:[]})),e!==void 0&&(n.persona_descriptions?.[t]&&(n.persona_descriptions[t].description=e),i&&(n.persona_description=e)),a!==void 0&&(n.persona_descriptions?.[t]&&(n.persona_descriptions[t].lorebook=a),i&&(n.persona_description_lorebook=a))),typeof s.hostPersonasModule?.setCharacterDedicatedPersonaEntries=="function"){const p=Array.isArray(r.characters)?r.characters:[];for(const u of p){if(!u?.avatar)continue;const m=ce(u),b=m.findIndex(f=>String(f?.avatar||"").trim()===t);if(b!==-1){const f=m.map((w,$)=>$!==b?w:{...w,...e!==void 0?{description:e}:{},...a!==void 0?{lorebook:a}:{}});await s.hostPersonasModule.setCharacterDedicatedPersonaEntries(u.avatar,f)}}}if(i){if(e!==void 0){const p=document.querySelector("#persona_description");p&&p.value!==e&&(p.value=e,p.dispatchEvent(new Event("input",{bubbles:!0})))}if(a!==void 0){const p=document.querySelector("#persona_lore_button");p&&p.classList.toggle("world_set",!!a);const u=document.querySelector("#persona_description_lorebook");u&&(u.value=a||"")}s.hostPersonasModule?.setPersonaDescription?.()}return M(),O(),!0}catch(r){return console.error(`[${Z}] 更新 Persona 数据失败:`,r),!1}}async function Aa(t,e,a=null){const r=String(e||"").trim();if(!t||!r)return null;let n=t.description||"";if(t.isActive){const p=document.querySelector("#persona_description");p&&typeof p.value=="string"&&(n=p.value)}const i=t.lorebook||"",c={};if(i)try{const p=await ue(i);for(const[u,m]of Object.entries(p?.entries||{}))m&&typeof m=="object"&&(c[u]={disable:!!m.disable,constant:!!m.constant})}catch(p){console.warn(`[${Z}] 快照读取主世界书条目状态跳过:`,p)}return{id:a||`preset_${Date.now()}_${Math.random().toString(36).slice(2,6)}`,name:r,updatedAt:Date.now(),description:n,lorebook:i,primaryEntryStates:c,extraWorldbooks:structuredClone(t.meta.extraWorldbooks||[]),traits:structuredClone(t.meta.traits||[])}}async function ke(t,e){if(!t)return!1;const a=ot(t.avatarId),r=a.presets.find(p=>p.id===e);if(!r)return!1;a.extraWorldbooks=structuredClone(r.extraWorldbooks||[]),a.traits=structuredClone(r.traits||[]),a.activePresetId=r.id;const n=r.lorebook!==void 0?r.lorebook:t.lorebook,i=r.description!==void 0?r.description:t.description;Se(t.avatarId,{description:i,lorebook:n});const c=r.primaryEntryStates;if(n&&c&&typeof c=="object"&&Object.keys(c).length>0)try{const p=await ue(n);let u=!1;for(const[m,b]of Object.entries(c))p?.entries?.[m]&&b&&(!!p.entries[m].disable!=!!b.disable&&(p.entries[m].disable=!!b.disable,u=!0),!!p.entries[m].constant!=!!b.constant&&(p.entries[m].constant=!!b.constant,u=!0));u&&await xt(n,p)}catch(p){console.warn(`[${Z}] 还原快照主世界书条目开关失败:`,p)}return M(),O(),globalThis.toastr?.success?.(`已切换至状态快照「${r.name}」`),!0}async function Ke(t,{customName:e="",fromPreset:a=null}={}){if(!t)return null;await vt();const r=a?`${t.name} (${a.name})`:`${t.name} (变体)`,n=e||await ae("输入克隆出的新 User 变体名称",r,{subtitle:"将连同头像、头像轮换、世界书、随身设定与状态快照完整克隆"});if(!n||!n.trim())return null;const i=n.trim(),c=i.replace(/[^a-zA-Z0-9]/g,"").slice(0,20)||"variant",p=`${Date.now()}-${c}.png`,u=V(),m=u.powerUserSettings;try{let h=null;for(const v of[t.avatarUrl,`/User Avatars/${encodeURIComponent(t.avatarId)}`,"/img/ai4.png"])if(v)try{const _=await fetch(v);if(_.ok){h=await _.blob();break}}catch{}if(h){const v=new File([h],"avatar.png",{type:h.type||"image/png"}),_=new FormData;_.append("avatar",v),_.append("overwrite_name",p);const E=typeof u.getRequestHeaders=="function"?{...u.getRequestHeaders({omitContentType:!0})}:{};delete E["Content-Type"],delete E["content-type"],await fetch("/api/avatars/upload",{method:"POST",headers:E,cache:"no-cache",body:_})}}catch(h){console.warn(`[${Z}] 克隆头像上传警告（将继续写入人设记录）:`,h)}const b=a&&a.description!==void 0?a.description:t.description||"",f=a&&a.lorebook!==void 0?a.lorebook:t.lorebook||"",w=m?.persona_descriptions?.[t.avatarId]||{},$=w.position??0,g=w.depth??2,S=w.role??0;if(typeof s.hostPersonasModule?.initPersona=="function")try{await s.hostPersonasModule.initPersona(p,i,b,"",{position:$,depth:g,role:S,lorebook:f})}catch{}m&&(m.personas||(m.personas={}),m.persona_descriptions||(m.persona_descriptions={}),m.personas[p]=i,m.persona_descriptions[p]={description:b,position:$,depth:g,role:S,lorebook:f,title:"",connections:structuredClone(w.connections||[])});const o=Y(),l=t.meta,d=nt(l);o.profiles[p]={favorite:!!l.favorite,group:d[0]||"",groups:[...d],tags:[...l.tags||[]],boundCharacters:[...l.boundCharacters||[]],note:l.note||"",extraWorldbooks:structuredClone(a?a.extraWorldbooks||[]:l.extraWorldbooks||[]),traits:structuredClone(a?a.traits||[]:l.traits||[]),presets:structuredClone(l.presets||[]),activePresetId:a?a.id:l.activePresetId||""};for(const h of l.boundCharacters||[])await Et(p,h);za(t.avatarId,p),M(),s.diskAvatarSet instanceof Set&&s.diskAvatarSet.add(p),await ft();try{await s.hostPersonasModule?.getUserAvatars?.(!0,p)}catch{}return s.selectedAvatarId=p,O(),globalThis.toastr?.success?.(`已完整克隆变体「${i}」`),p}function $s(t,e){const a=typeof e=="string"?e:JSON.stringify(e,null,2),r=new Blob([a],{type:"application/json"}),n=URL.createObjectURL(r),i=document.createElement("a");i.href=n,i.download=t,i.style.display="none",document.body.appendChild(i),i.click(),i.remove(),setTimeout(()=>URL.revokeObjectURL(n),3e5)}function _s(t){return new Promise((e,a)=>{if(typeof FileReader=="function"){const r=new FileReader;r.onload=()=>e(String(r.result||"")),r.onerror=()=>a(r.error||new Error("FileReader 读取失败")),r.readAsDataURL(t);return}t.arrayBuffer().then(r=>{const n=new Uint8Array(r);let i="";for(let p=0;p<n.length;p++)i+=String.fromCharCode(n[p]);const c=typeof btoa=="function"?btoa(i):globalThis.Buffer?.from(r).toString("base64")||"";e(`data:${t.type||"image/png"};base64,${c}`)}).catch(a)})}function Ss(t){const e=String(t||"").trim().match(/^data:([^;,]+)?(;base64)?,(.*)$/s);if(!e)return null;const a=e[1]||"image/png",r=!!e[2],n=e[3]||"";try{if(r){const i=typeof atob=="function"?atob(n):globalThis.Buffer?.from(n,"base64").toString("binary")||"",c=new Uint8Array(i.length);for(let p=0;p<i.length;p++)c[p]=i.charCodeAt(p);return new Blob([c],{type:a})}return new Blob([decodeURIComponent(n)],{type:a})}catch{return null}}async function ks(t){const e=/^https?:\/\//i.test(String(t.avatarUrl||""))?String(t.avatarUrl):"";if(String(t.avatarUrl||"").startsWith("data:image/")&&!ut(t.avatarUrl))return{avatarDataUri:t.avatarUrl,externalAvatarUrl:e};const a=[`/User Avatars/${encodeURIComponent(t.avatarId)}`,t.avatarUrl].filter(Boolean);for(const r of a)try{const n=await fetch(r);if(!n.ok)continue;const i=await n.blob();if(!i||i.size<=68)continue;const c=await _s(i);if(c&&!ut(c))return{avatarDataUri:c,externalAvatarUrl:e}}catch{}return{avatarDataUri:"",externalAvatarUrl:e}}function As(t,e){if(document.querySelector("dialog.st-pw-share-options[open]"))return Promise.resolve(null);ge();const a=document.createElement("dialog");return a.className="st-pw-share-options",a.setAttribute("aria-labelledby","st-pw-share-options-title"),a.innerHTML=`
    <form method="dialog">
      <h3 id="st-pw-share-options-title">导出人设分享包</h3>
      <p>人设和头像会照常导出。还想一起带走什么？</p>
      ${t?`<label><input type="checkbox" name="worldbooks"><span>关联世界书 <small>${t} 本</small></span></label>`:""}
      ${e?`<label><input type="checkbox" name="rotation"><span>头像轮换池 <small>${e} 张图片及轮换设置 · 文件会变大</small></span></label>`:""}
      <footer>
        <button type="button" class="menu_button st-pw-mini-btn" autofocus>取消</button>
        <button type="submit" class="menu_button st-pw-mini-btn st-pw-primary-btn" value="export">导出</button>
      </footer>
    </form>`,document.body.append(a),new Promise(r=>{a.querySelector('button[type="button"]').addEventListener("click",()=>a.close()),a.addEventListener("close",()=>{const n=a.returnValue==="export"?{worldbooks:a.querySelector('input[name="worldbooks"]')?.checked===!0,rotation:a.querySelector('input[name="rotation"]')?.checked===!0}:null;a.remove(),r(n)},{once:!0});try{a.showModal()}catch{a.remove(),globalThis.toastr?.error?.("当前浏览器无法打开导出选项"),r(null)}})}async function Ye(t){const e=(Array.isArray(t)?t:[t]).map(o=>String(o||"").trim()).filter(Boolean);if(e.length===0)return globalThis.toastr?.warning?.("请先选择要导出的 User 人设"),!1;const a=tt(),r=new Map(a.map(o=>[o.avatarId,o])),n=e.map(o=>r.get(o)).filter(Boolean);if(n.length===0)return globalThis.toastr?.warning?.("未找到要导出的 User 人设"),!1;const i=new Set;for(const o of n){o.lorebook&&i.add(o.lorebook);for(const l of o.meta?.extraWorldbooks||[])l?.name&&i.add(l.name);for(const l of o.meta?.presets||[])l?.lorebook&&i.add(l.lorebook)}const c=new Map(n.map(o=>[o.avatarId,Va({kind:"persona",id:o.avatarId})])),p=new Set([...c.values()].flatMap(o=>o.images.map(l=>l.path))).size,u=p?await As(i.size,p):{rotation:!1,worldbooks:i.size>0&&await St("附带打包关联世界书？",`所选人设关联了 ${i.size} 本世界书。点「确定」一并打包；点「取消」只导出人设和头像。`)};if(!u)return!1;const m=u.rotation?Za():null,b=V().powerUserSettings||globalThis.power_user||{},f=[];for(const o of n){let l=o.description||"";if(o.isActive){const E=document.querySelector("#persona_description");E&&typeof E.value=="string"&&(l=E.value)}const d=b.persona_descriptions?.[o.avatarId]||{},{avatarDataUri:h,externalAvatarUrl:v}=await ks(o);let _;if(m)try{_=await m.add(c.get(o.avatarId))}catch(E){return globalThis.toastr?.error?.(`没有导出分享包：${E.message}。也可以取消勾选头像轮换池再导出。`),!1}f.push({name:o.name,..._?{avatarRotation:_}:{},originalAvatarId:o.avatarId,avatarDataUri:h,externalAvatarUrl:v,description:l,lorebook:o.lorebook||"",position:d.position??0,depth:d.depth??2,role:d.role??0,title:d.title??o.title??"",profile:{favorite:!!o.meta?.favorite,group:nt(o.meta)[0]||"",groups:[...nt(o.meta)],tags:[...o.meta?.tags||[]],note:o.meta?.note||"",extraWorldbooks:structuredClone(o.meta?.extraWorldbooks||[]),traits:structuredClone(o.meta?.traits||[]),presets:structuredClone(o.meta?.presets||[]),activePresetId:o.meta?.activePresetId||""}})}const w={};if(u.worldbooks)for(const o of i)try{const l=await ue(o);l&&typeof l=="object"&&(w[o]=l)}catch(l){console.warn(`[${Z}] 导出分享包读取世界书「${o}」跳过:`,l)}const $={format:"st-persona-wardrobe-share-pack",version:1,exportedAt:new Date().toISOString(),personas:f,bundledWorldbooks:w,...m?.assets.length?{rotationImages:m.assets}:{}},g=new Date().toISOString().slice(0,10);let S=`persona-share-pack-${f.length}items-${g}.json`;return f.length===1&&(S=`persona-share-${String(f[0].name||"user").replace(/[\\/:*?"<>|]/g,"_").trim().slice(0,32)||"user"}.json`),$s(S,$),globalThis.toastr?.success?.(`已导出 ${f.length} 个人设分享包${Object.keys(w).length?`（含 ${Object.keys(w).length} 本世界书）`:""}${m?.assets.length?`（含 ${m.assets.length} 张轮换图片）`:""}`),!0}async function Ca(t){if(!t||typeof t!="object")throw new Error("无效的 JSON 文件内容");if(!Array.isArray(t.personas)&&t.profiles&&typeof t.profiles=="object"){const b=Y();return Array.isArray(t.groups)&&(b.groups=[...new Set([...b.groups,...t.groups])]),Object.assign(b.profiles,t.profiles),U(),M(),O(),globalThis.toastr?.success?.("检测到整库配置备份，已合并恢复分组与配置"),[]}if(!Array.isArray(t.personas)||t.personas.length===0)throw new Error("分享包中未找到有效的人设数据 (personas)");await vt();const e=V(),a=e.powerUserSettings||globalThis.power_user,r=Y();let n=0;if(t.bundledWorldbooks&&typeof t.bundledWorldbooks=="object"){const b=new Set(We());for(const[f,w]of Object.entries(t.bundledWorldbooks)){const $=String(f||"").trim();if(!(!$||!w||typeof w!="object")&&!b.has($))try{await xt($,w),b.add($),n++}catch(g){console.warn(`[${Z}] 导入附带世界书「${$}」跳过:`,g)}}}const i=es(t.rotationImages,Ya);let c=0;const p=[],u=Date.now();for(let b=0;b<t.personas.length;b++){const f=t.personas[b];if(!f||typeof f!="object")continue;const w=String(f.name||`导入人设_${b+1}`).trim()||`导入人设_${b+1}`,$=w.replace(/[^a-zA-Z0-9]/g,"").slice(0,18)||"persona",g=`${u+b}-${$}.png`;let S=f.avatarDataUri?Ss(f.avatarDataUri):null,o=!!(S&&S.size>68);if(!S)try{const W=await fetch("/img/ai4.png");W.ok&&(S=await W.blob())}catch{}if(S)try{const W=new File([S],"avatar.png",{type:S.type||"image/png"}),Q=new FormData;Q.append("avatar",W),Q.append("overwrite_name",g);const F=typeof e.getRequestHeaders=="function"?{...e.getRequestHeaders({omitContentType:!0})}:{};delete F["Content-Type"],delete F["content-type"],await fetch("/api/avatars/upload",{method:"POST",headers:F,cache:"no-cache",body:Q})}catch(W){console.warn(`[${Z}] 导入人设头像上传告警 (${w}):`,W)}const l=String(f.description??""),d=String(f.lorebook??""),h=Number.isFinite(Number(f.position))?Number(f.position):0,v=Number.isFinite(Number(f.depth))?Number(f.depth):2,_=Number.isFinite(Number(f.role))?Number(f.role):0,E=String(f.title??"");if(typeof s.hostPersonasModule?.initPersona=="function")try{await s.hostPersonasModule.initPersona(g,w,l,E,{position:h,depth:v,role:_,lorebook:d})}catch{}a&&(a.personas||(a.personas={}),a.persona_descriptions||(a.persona_descriptions={}),a.personas[g]=w,a.persona_descriptions[g]={description:l,position:h,depth:v,role:_,lorebook:d,title:E,connections:[]});const T=f.profile&&typeof f.profile=="object"?f.profile:{},L=nt(T);for(const W of L)r.groups.includes(W)||r.groups.push(W),s.collapsedSections.delete(`group:${W}`);!o&&/^https?:\/\//i.test(String(f.externalAvatarUrl||""))&&(r.avatarUrlCache[g]=String(f.externalAvatarUrl)),r.profiles[g]={favorite:!!T.favorite,group:L[0]||"",groups:[...L],tags:Array.isArray(T.tags)?T.tags.map(W=>String(W).trim()).filter(Boolean):[],boundCharacters:[],note:String(T.note||""),extraWorldbooks:Array.isArray(T.extraWorldbooks)?structuredClone(T.extraWorldbooks):[],traits:Array.isArray(T.traits)?structuredClone(T.traits):[],presets:Array.isArray(T.presets)?structuredClone(T.presets):[],activePresetId:String(T.activePresetId||""),lastUsedAt:Date.now(),usageStats:{chats:{},extraLiveMs:0}};const{rotation:A,skipped:q}=await i(f.avatarRotation);A&&Qa({kind:"persona",id:g},A),c+=q,s.diskAvatarSet instanceof Set&&s.diskAvatarSet.add(g),p.push(g)}yt(),M(),await ft();const m=p[p.length-1]||"";if(m){try{await s.hostPersonasModule?.getUserAvatars?.(!0,dt()||m)}catch{}s.selectedAvatarId=m}return U(),O(),globalThis.toastr?.success?.(`成功导入 ${p.length} 个人设${n?`（自动补齐 ${n} 本世界书）`:""}`),c&&globalThis.toastr?.warning?.(`有 ${c} 张轮换图片无法恢复；人设和其他可用图片已导入。`),p}function Cs(){let t=document.querySelector("#st_pw_share_pack_file_input");t||(t=document.createElement("input"),t.type="file",t.id="st_pw_share_pack_file_input",t.accept=".json,application/json",t.style.display="none",t.addEventListener("click",e=>e.stopPropagation()),t.addEventListener("change",async e=>{const a=e.target.files?.[0];if(a)try{const r=await a.text(),n=JSON.parse(r);await Ca(n)}catch(r){globalThis.toastr?.error?.(`导入分享包失败：${r.message}`)}finally{t.value=""}}),document.body.appendChild(t)),t.click()}async function Ae(t,{fromWardrobeModal:e=!1,uid:a=null}={}){const r=String(t||"").trim();if(!r)return globalThis.toastr?.warning?.("当前未绑定世界书"),!1;await vt();const n=a!=null&&String(a).trim()!=="";let i=!1,c=!1;if(n&&typeof globalThis.__TAURITAVERN__?.api?.worldInfo?.openEntry=="function")try{const p=Number.isFinite(Number(a))?Number(a):String(a).trim();(await globalThis.__TAURITAVERN__.api.worldInfo.openEntry({world:r,uid:p}))?.opened&&(i=!0,c=!0)}catch(p){console.warn(`[${Z}] TauriTavern worldInfo.openEntry 降级:`,p)}if(!i&&typeof s.hostWorldInfoModule?.openWorldInfoEditor=="function")try{await s.hostWorldInfoModule.openWorldInfoEditor(r),i=!0}catch{}if(!i){const p=document.querySelector("#WorldInfo")||document.querySelector("#world_info");p&&!La(p)&&(document.querySelector("#WIDrawerIcon")||document.querySelector("#WI_button .drawer-toggle")||document.querySelector("#WI_button"))?.click();try{const m=V();typeof m.reloadWorldInfoEditor=="function"&&m.reloadWorldInfoEditor(r,!0)}catch{}const u=document.querySelector("#world_editor_select");if(u){let m=null;for(const b of u.options){const f=(b.textContent||"").trim(),w=(b.value||"").trim();if(f===r||w===r){m=b.value;break}}m!==null&&(u.value=m,globalThis.jQuery?globalThis.jQuery(u).trigger("change"):u.dispatchEvent(new Event("change",{bubbles:!0})),i=!0)}}if(!i)return globalThis.toastr?.warning?.(`未找到世界书「${r}」`),!1;if(n&&!c){const p=String(a).trim();setTimeout(()=>{try{const u=CSS.escape?CSS.escape(p):p.replaceAll('"','\\"'),m=document.querySelector(`#world_popup_entries_list .world_entry[uid="${u}"], #world_popup_entries_list [uid="${u}"]`);m instanceof HTMLElement&&(m.scrollIntoView({behavior:"smooth",block:"center"}),m.style.outline="2px solid rgba(255, 215, 110, 0.75)",setTimeout(()=>{m.style.outline=""},1800))}catch{}},220)}if(e){const p=document.querySelector("#stm_pw_wardrobe_modal");p&&!p.classList.contains("st-pw-hidden")?(p.classList.add("st-pw-hidden"),Je(r,{returnTo:"modal"})):Je(r,{returnTo:"native"})}else Je(r,{returnTo:"native"});return!0}function La(t){if(!t)return!1;const e=window.getComputedStyle(t);return e.display!=="none"&&e.visibility!=="hidden"&&t.offsetHeight>0}function Ht(t){!t||t.dataset.backdropBound==="1"||(t.dataset.backdropBound="1",t.addEventListener("click",e=>{e.target===t&&!t.classList.contains("stm-embedded-wardrobe")&&t.classList.add("st-pw-hidden")}),t.addEventListener("mousedown",e=>{e.stopPropagation()}),t.addEventListener("touchstart",e=>{e.stopPropagation()},{passive:!0}))}function Ia(){const t=["#st_pw_group_member_modal","#st_pw_chat_picker_modal","#st_pw_preview_modal","#st_pw_wb_inspector_modal","#stm_pw_wardrobe_modal"];for(const e of t){const a=document.querySelector(e);if(!(a&&e==="#stm_pw_wardrobe_modal"&&a.classList.contains("stm-embedded-wardrobe"))&&a&&!a.classList.contains("st-pw-hidden"))return a.classList.add("st-pw-hidden"),!0}return!1}function Jt({fromWandClick:t=!1}={}){if(Xt(),!t){const r=document.querySelector("#extensionsMenu"),n=document.querySelector("#extensionsMenuButton");r&&window.getComputedStyle(r).display!=="none"&&(n?n.click():r.style.display="none")}(!s.diskAvatarFetched||!s.diskAvatarSet||s.diskAvatarSet.size===0)&&ft().then(()=>{U(),O()});const e=document.querySelector("#PersonaManagement"),a=document.querySelector("#persona-management-button > .drawer-toggle")||document.querySelector("#persona-management-button .drawer-icon");return e&&a?(e.classList.contains("openDrawer")||a.click(),Ct(),!0):(Ce(),!1)}function Je(t,{returnTo:e="native"}={}){Xt();const a=document.createElement("div");a.id="st_pw_return_pill",a.className="menu_button st-pw-return-pill",a.innerHTML=`
    <span class="st-pw-return-pill-main" title="返回 User 人设栏目">
      <i class="fa-solid fa-arrow-left"></i>
      <span>返回人设管理 (${I(t)})</span>
    </span>
    <span class="st-pw-return-pill-close" title="关闭此悬浮按钮">
      <i class="fa-solid fa-xmark"></i>
    </span>
  `,a.querySelector(".st-pw-return-pill-main")?.addEventListener("click",r=>{r.stopPropagation(),Xt(),e==="modal"?Ce():Jt()}),a.querySelector(".st-pw-return-pill-close")?.addEventListener("click",r=>{r.stopPropagation(),Xt()}),document.body.appendChild(a),s.minimizedReturnPill=a}function Xt(){s.minimizedReturnPill&&(s.minimizedReturnPill.remove(),s.minimizedReturnPill=null),document.querySelector("#st_pw_return_pill")?.remove()}async function ue(t){const e=String(t||"").trim();if(!e)throw new Error("世界书名称为空");const a=V();if(typeof a.loadWorldInfo=="function"){const c=await a.loadWorldInfo(e);if(c&&typeof c=="object")return(!c.entries||typeof c.entries!="object")&&(c.entries={}),s.worldbookCache.set(e,{fetchedAt:Date.now(),data:c}),c}const r=typeof a.getRequestHeaders=="function"?a.getRequestHeaders():{"Content-Type":"application/json"},n=await fetch("/api/worldinfo/get",{method:"POST",headers:r,body:JSON.stringify({name:e})});if(!n.ok)throw new Error(`读取世界书「${e}」失败 (HTTP ${n.status})`);const i=await n.json();if(!i||typeof i!="object")throw new Error(`世界书「${e}」返回格式无效`);return(!i.entries||typeof i.entries!="object")&&(i.entries={}),s.worldbookCache.set(e,{fetchedAt:Date.now(),data:i}),i}async function xt(t,e){const a=String(t||"").trim();if(!a||!e)throw new Error("世界书名称或数据为空");const r=V();if(typeof r.saveWorldInfo=="function")return await r.saveWorldInfo(a,e,!0),s.worldbookCache.set(a,{fetchedAt:Date.now(),data:e}),r.reloadWorldInfoEditor?.(a,!1),!0;const n=typeof r.getRequestHeaders=="function"?r.getRequestHeaders():{"Content-Type":"application/json"},i=await fetch("/api/worldinfo/edit",{method:"POST",headers:n,body:JSON.stringify({name:a,data:e})});if(!i.ok)throw new Error(`保存世界书「${a}」失败 (HTTP ${i.status})`);s.worldbookCache.set(a,{fetchedAt:Date.now(),data:e});const c=document.querySelector("#world_editor_select");if(c){const p=c.options?.[c.selectedIndex];p&&(p.textContent.trim()===a||p.value===a)&&globalThis.jQuery?.(c).trigger("change")}return!0}async function Ls(t){const e=String(t||"").trim();if(!e){globalThis.toastr?.warning?.("请先选择一本世界书");return}let a=document.querySelector("#st_pw_wb_inspector_modal");a||(a=document.createElement("div"),a.id="st_pw_wb_inspector_modal",a.className="st-pw-modal-backdrop",document.body.appendChild(a)),Ht(a),a.classList.remove("st-pw-hidden"),a.innerHTML=`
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
  `,a.querySelector(".st-pw-close-wb-modal")?.addEventListener("click",()=>{a.classList.add("st-pw-hidden")});try{const r=await ue(e);Is(a,e,r)}catch(r){const n=a.querySelector(".st-pw-wb-body");n&&(n.innerHTML=`
        <div class="st-pw-error-box">
          <p>读取失败：${I(r.message)}</p>
          <button type="button" class="menu_button st-pw-fallback-jump-btn">
            在酒馆世界书编辑器中打开
          </button>
        </div>
      `,n.querySelector(".st-pw-fallback-jump-btn")?.addEventListener("click",()=>{a.classList.add("st-pw-hidden"),Ae(e,{fromWardrobeModal:!0})}))}}function Is(t,e,a){let r="",n="all",i=null;function c(){const u=a.entries||{};return Object.entries(u).map(([m,b])=>({_key:m,uid:b.uid??Number(m),comment:String(b.comment??""),keyList:Array.isArray(b.key)?b.key:[],content:String(b.content??""),constant:!!b.constant,disable:!!b.disable,order:Number(b.order??100),depth:Number(b.depth??4),raw:b})).sort((m,b)=>b.order-m.order||Number(m.uid)-Number(b.uid))}function p(){const u=c(),m=u.filter(d=>!d.disable).length,b=u.filter(d=>!d.disable&&d.constant).length,f=m-b,w=u.length-m,$=r.trim().toLowerCase(),g=u.filter(d=>n==="enabled"&&d.disable||n==="constant"&&(d.disable||!d.constant)||n==="keyword"&&(d.disable||d.constant)||n==="disabled"&&!d.disable?!1:$?d.comment.toLowerCase().includes($)||d.keyList.join(", ").toLowerCase().includes($)||d.content.toLowerCase().includes($):!0);t.innerHTML=`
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
          <input type="search" class="text_pole st-pw-wb-search-input" placeholder="搜索标题、关键词或内容…" value="${y(r)}" />
          <div class="st-pw-wb-filter-tabs">
            <button type="button" class="st-pw-filter-pill ${n==="all"?"active":""}" data-filter="all">全部 (${u.length})</button>
            <button type="button" class="st-pw-filter-pill ${n==="constant"?"active":""}" data-filter="constant">常驻 (${b})</button>
            <button type="button" class="st-pw-filter-pill ${n==="keyword"?"active":""}" data-filter="keyword">关键词 (${f})</button>
            <button type="button" class="st-pw-filter-pill ${n==="disabled"?"active":""}" data-filter="disabled">停用 (${w})</button>
          </div>
          <div class="st-pw-wb-bulk-btns">
            <button type="button" class="menu_button st-pw-mini-btn st-pw-wb-enable-all">全开</button>
            <button type="button" class="menu_button st-pw-mini-btn st-pw-wb-disable-all">全关</button>
          </div>
        </div>

        <div class="st-pw-wb-list">
          ${g.length===0?'<div class="st-pw-empty-state">无匹配条目</div>':g.map(d=>{const h=i===String(d._key),v=d.constant?"is-constant":"is-keyword",_=d.constant?"常驻":"关键词",E=d.constant?"":d.keyList.length?d.keyList.join(", "):"未设关键词";return`
                      <div class="st-pw-wb-row ${d.disable?"is-disabled":""} ${h?"is-expanded":""}" data-entry-key="${y(d._key)}">
                        <div class="st-pw-wb-row-bar">
                          <input type="checkbox" class="st-pw-wb-toggle-enable" data-entry-key="${y(d._key)}" ${d.disable?"":"checked"} title="启用/停用" />
                          <button type="button" class="st-pw-mode-tag ${v} st-pw-wb-toggle-constant" data-entry-key="${y(d._key)}" title="点击切换常驻 / 关键词触发">
                            <span class="st-pw-dot"></span>${_}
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
    `,t.querySelector(".st-pw-close-wb-modal")?.addEventListener("click",()=>{t.classList.add("st-pw-hidden")}),t.querySelector(".st-pw-wb-jump-host-btn")?.addEventListener("click",()=>{t.classList.add("st-pw-hidden"),Ae(e,{fromWardrobeModal:!0})});const S=t.querySelector(".st-pw-wb-search-input");let o=!1;const l=d=>{const h=d.selectionStart;p();const v=t.querySelector(".st-pw-wb-search-input");v&&(v.focus({preventScroll:!0}),typeof h=="number"&&v.setSelectionRange(h,h))};S?.addEventListener("compositionstart",()=>{o=!0}),S?.addEventListener("compositionend",d=>{o=!1,r=d.target.value,l(d.target)}),S?.addEventListener("input",d=>{r=d.target.value,!(o||d.isComposing)&&l(d.target)}),t.querySelectorAll(".st-pw-filter-pill").forEach(d=>{d.addEventListener("click",()=>{n=d.getAttribute("data-filter")||"all",p()})}),t.querySelector(".st-pw-wb-add-entry-btn")?.addEventListener("click",async()=>{const d=Object.keys(a.entries||{}).map(Number).filter(Number.isFinite),h=d.length?Math.max(...d)+1:0,v=String(h);a.entries[v]={uid:h,key:[],keysecondary:[],comment:`新条目 #${h+1}`,content:"",constant:!0,vectorized:!1,selective:!0,selectiveLogic:0,addMemo:!0,order:100,position:0,disable:!1,excludeRecursion:!1,preventRecursion:!1,delayUntilRecursion:!1,probability:100,useProbability:!0,depth:4,group:"",groupOverride:!1,groupWeight:100,scanDepth:null,caseSensitive:null,matchWholeWords:null,useGroupScoring:null,automationId:"",role:null,sticky:0,cooldown:0,delay:0},i=v,n="all",await xt(e,a),p()}),t.querySelector(".st-pw-wb-enable-all")?.addEventListener("click",async()=>{for(const d of g)a.entries?.[d._key]&&(a.entries[d._key].disable=!1);await xt(e,a),p()}),t.querySelector(".st-pw-wb-disable-all")?.addEventListener("click",async()=>{for(const d of g)a.entries?.[d._key]&&(a.entries[d._key].disable=!0);await xt(e,a),p()}),t.querySelectorAll(".st-pw-wb-toggle-enable").forEach(d=>{d.addEventListener("change",async h=>{const v=h.target.getAttribute("data-entry-key");v&&a.entries?.[v]&&(a.entries[v].disable=!h.target.checked,await xt(e,a),p())})}),t.querySelectorAll(".st-pw-wb-toggle-constant").forEach(d=>{d.addEventListener("click",async h=>{h.stopPropagation();const v=d.getAttribute("data-entry-key");v&&a.entries?.[v]&&(a.entries[v].constant=!a.entries[v].constant,await xt(e,a),p())})}),t.querySelectorAll(".st-pw-wb-jump-entry-btn").forEach(d=>{d.addEventListener("click",async h=>{h.stopPropagation();const v=d.getAttribute("data-entry-uid");t.classList.add("st-pw-hidden"),await Ae(e,{fromWardrobeModal:!0,uid:v})})}),t.querySelectorAll(".st-pw-wb-expand-trigger").forEach(d=>{d.addEventListener("click",()=>{const h=d.getAttribute("data-entry-key");i=i===h?null:h,p()})}),t.querySelectorAll(".st-pw-save-entry-btn").forEach(d=>{d.addEventListener("click",async()=>{const h=d.getAttribute("data-entry-key"),v=d.closest(".st-pw-wb-row");if(!h||!v||!a.entries?.[h])return;const _=v.querySelector(".st-pw-edit-comment")?.value??"",E=v.querySelector(".st-pw-edit-keys")?.value??"",T=Number(v.querySelector(".st-pw-edit-order")?.value??100),L=v.querySelector(".st-pw-edit-content")?.value??"";a.entries[h].comment=_.trim(),a.entries[h].key=E.split(/[,，]/).map(A=>A.trim()).filter(Boolean),Number.isFinite(T)&&(a.entries[h].order=T),a.entries[h].content=L,await xt(e,a),globalThis.toastr?.success?.("已保存"),i=null,p()})}),t.querySelectorAll(".st-pw-delete-entry-btn").forEach(d=>{d.addEventListener("click",async()=>{const h=d.getAttribute("data-entry-key");if(!h||!a.entries?.[h])return;const v=a.entries[h].comment||`#${h}`;await St("删除世界书条目",`确定删除条目「${v}」吗？`)&&(delete a.entries[h],i=null,await xt(e,a),p())})})}p()}async function Ea(t=[]){const e=Y();if(!e.enabled)return{blocks:[],summary:[]};const a=dt();if(!a)return{blocks:[],summary:[]};const r=ot(a),n=Math.max(1,Number(e.scanDepth)||5),i=t.filter(u=>u&&typeof u=="object"&&!u.is_system).slice(-n).map(u=>String(u?.mes??"")).join(`
`).toLowerCase(),c=[],p=[];for(const u of r.traits)if(!(!u||!u.enabled||!String(u.content||"").trim()))if(u.triggerMode==="keyword"){const m=String(u.keywords||"").split(/[,，]/).map(b=>b.trim().toLowerCase()).filter(Boolean).find(b=>i.includes(b));if(!m)continue;c.push(`[${u.title||"设定"}]
${u.content.trim()}`),p.push({type:"trait",title:u.title||"未命名设定",reason:`关键词: ${m}`})}else c.push(`[${u.title||"设定"}]
${u.content.trim()}`),p.push({type:"trait",title:u.title||"未命名设定",reason:"常驻"});for(const u of r.extraWorldbooks)if(!(!u||!u.enabled||!u.name))try{let m=s.worldbookCache.get(u.name)?.data;m||(m=await ue(u.name));const b=Object.values(m?.entries||{});for(const f of b)if(!(!f||f.disable||!String(f.content||"").trim()))if(f.constant)c.push(f.content.trim()),p.push({type:"worldbook",book:u.name,title:f.comment||`#${f.uid}`,reason:"常驻"});else{const w=(Array.isArray(f.key)?f.key:[]).map($=>String($||"").trim().toLowerCase()).filter(Boolean).find($=>i.includes($));w&&(c.push(f.content.trim()),p.push({type:"worldbook",book:u.name,title:f.comment||`#${f.uid}`,reason:`关键词: ${w}`}))}}catch(m){console.warn(`[${Z}] 读取附加世界书「${u.name}」跳过:`,m)}return s.lastPromptInjectedSummary=p,{blocks:c,summary:p}}globalThis.PersonaWardrobe_interceptGeneration=async function(t,e,a,r){if(r!=="quiet")try{const{blocks:n}=await Ea(Array.isArray(t)?t:[]);if(!n.length||!Array.isArray(t)||t.length===0)return;const i={is_user:!1,is_system:!1,name:"Persona Wardrobe",send_date:Date.now(),mes:n.join(`

`),extra:{isSmallSys:!0,source:Z}},c=Math.max(0,t.length-1);t.splice(c,0,i)}catch(n){console.error(`[${Z}] 生成拦截器执行异常:`,n)}};function Ce(t=null){Xt();const e=document.querySelector("#extensionsMenu"),a=document.querySelector("#extensionsMenuButton");e&&window.getComputedStyle(e).display!=="none"&&(a?a.click():e.style.display="none"),(!s.diskAvatarFetched||!s.diskAvatarSet||s.diskAvatarSet.size===0)&&ft().then(()=>{U(),At({force:!0})});const r=tt(),n=dt();t?s.selectedAvatarId=t:(!s.selectedAvatarId||!r.some(c=>c.avatarId===s.selectedAvatarId))&&(s.selectedAvatarId=n||r[0]?.avatarId||null);let i=document.querySelector("#stm_pw_wardrobe_modal");i||(i=document.createElement("div"),i.id="stm_pw_wardrobe_modal",i.className="st-pw-modal-backdrop",document.body.appendChild(i)),Ht(i),Dt(i),i.classList.remove("st-pw-hidden"),At({force:!0})}function xa(t,e,a,r){if(!s.multiSelectMode)return"";const n=s.multiSelectedIds.size,i=n===0?"disabled":"";return`
    <div class="st-pw-multi-bar">
      <div class="st-pw-multi-bar-top">
        <span class="st-pw-multi-count">已选 <strong class="st-pw-multi-count-num">${n}</strong> 项</span>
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
          ${s.activeFilter.startsWith("group:")?`<option value="remove:${y(s.activeFilter.slice(6))}">— 从当前分组「${I(s.activeFilter.slice(6))}」移出 —</option>`:""}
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
          ${r.map(c=>`<option value="${y(c)}">设为主书：${I(c)}</option>`).join("")}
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
  `}function kt(t,e,{currentGroupName:a=""}={}){const r=!!s.multiSelectMode,n=r&&s.multiSelectedIds.has(t.avatarId),i=!r&&e===t.avatarId,c=t.meta.extraWorldbooks.filter($=>$.enabled).length,p=t.meta.traits.filter($=>$.enabled).length,u=Array.isArray(t.meta.presets)?t.meta.presets.length:0,m=Ut(t.avatarId),b=m.charCount>0||m.chatCount>0||m.durationMs>0,f=Ot(t.avatarId),w=s.whitePlaceholderIds.has(t.avatarId)&&!s.resolvedExternalAvatars.has(t.avatarId)&&!Y().avatarUrlCache?.[t.avatarId];return`
    <div class="st-pw-persona-item ${r?"is-multi-mode":""} ${n?"is-multi-checked":""} ${i?"is-selected":""} ${t.isActive?"is-active-user":""}" data-avatar-id="${y(t.avatarId)}">
      ${r?`<input type="checkbox" class="st-pw-multi-check" data-avatar-id="${y(t.avatarId)}" ${n?"checked":""} aria-label="勾选 ${y(t.name)}" />`:""}
      <img class="st-pw-item-avatar b-loaded loaded ${w?"st-pw-placeholder-pending":""}" src="${y(t.avatarUrl)}" data-real-src="${y(t.avatarUrl)}" data-no-lazy="1" data-loaded="true" data-avatar-id="${y(t.avatarId)}" data-fallback-src="${y(f)}" decoding="async" alt="" />
      <div class="st-pw-item-main">
        <div class="st-pw-item-title-line">
          <span class="st-pw-item-name" title="${y(t.name)}">${I(t.name)}</span>
          ${t.title?`<span class="st-pw-tiny-tag" title="人设称号/副标题：${y(t.title)}">${I(t.title)}</span>`:""}
          ${ha(t.meta,{excludeGroup:a,maxVisible:1})}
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
        ${t.isActive?'<span class="st-pw-active-label">当前</span>':r?"":`<button type="button" class="menu_button st-pw-mini-btn st-pw-use-persona-btn" data-avatar-id="${y(t.avatarId)}">使用</button>`}
      </div>
    </div>
  `}function mt(t,e){return e?[t.name,t.avatarId,t.description,t.lorebook,...nt(t.meta),t.meta.note,...t.meta.tags||[],...t.meta.boundCharacters||[],...(t.meta.extraWorldbooks||[]).map(a=>a.name),...(t.meta.traits||[]).map(a=>`${a.title} ${a.keywords}`)].join(" ").toLowerCase().includes(e):!0}function Ta(t,e,a,r,n=!1){const i=t.filter(g=>g.isLukerCharacterOnly).length,c=t.length-i,p=t.filter(g=>g.meta.favorite).length,u=t.filter(g=>{const S=Ut(g.avatarId);return S.chatCount>0||S.durationMs>0}).length;if(n){const g=(S,o,l)=>`<button type="button" class="st-pw-filter-pill ${s.activeFilter===S?"active":""}"
      data-filter="${S}" aria-pressed="${s.activeFilter===S}"><span>${o}</span><small>${l}</small></button>`;return`<div class="st-pw-group-tabs st-pw-four-filters">
      ${g("all","全部",t.length)}
      ${g("global","全局",c)}
      ${g("dedicated","卡内专属",i)}
      ${g("chatted","已聊过",u)}
    </div>`}const m=[];s.lastExcludedOrphanCount>0&&m.push(`已过滤 ${s.lastExcludedOrphanCount} 条无头像残留`),s.lastMergedDuplicateCount>0&&m.push(`已合并 ${s.lastMergedDuplicateCount} 条跨卡同名重复`);const b=e.find(g=>g.isCurrentChar)||null,f=e.filter(g=>!g.isCurrentChar),w=f.length>=2,$=s.activeFilter.startsWith("char:")&&(!b||s.activeFilter!==b.id);return`
    <div class="st-pw-group-tabs">
      <button type="button" class="st-pw-filter-pill ${s.activeFilter==="all"?"active":""}" data-filter="all" title="所有去重后的真实人设总数">
        全部 (${t.length})
      </button>
      ${i>0?`
            <button type="button" class="st-pw-filter-pill ${s.activeFilter==="global"?"active":""}" data-filter="global" title="全局人设列表中的人设数量（与 Luker 原生全局列表一致）">
              全局 (${c})
            </button>
            <button type="button" class="st-pw-filter-pill ${s.activeFilter==="dedicated"?"active":""}" data-filter="dedicated" title="Luker 中设为 Character Only 仅保存在角色卡内部的人设">
              卡内专属 (${i})
            </button>
          `:""}
      ${u>0?`
            <button type="button" class="st-pw-filter-pill ${s.activeFilter==="chatted"?"active":""}" data-filter="chatted" title="有过聊天档记录的 User">
              已聊过 (${u})
            </button>
          `:""}
      <button type="button" class="st-pw-filter-pill ${s.activeFilter==="fav"?"active":""}" data-filter="fav">
        收藏 (${p})
      </button>
      ${b?`
            <button type="button" class="st-pw-filter-pill ${s.activeFilter===b.id?"active":""}" data-filter="${y(b.id)}" title="当前打开角色绑定的 User">
              <i class="fa-solid fa-user-tag"></i> ${I(b.name)} (${b.members.length})
            </button>
          `:""}
      ${w?`
            <select class="text_pole st-pw-char-filter-select ${$?"is-active-select":""}" title="按绑定角色筛选 User（避免大量连线角色撑满屏幕）">
              <option value="all">按角色筛选 (${e.length})…</option>
              ${e.map(g=>`<option value="${y(g.id)}" ${s.activeFilter===g.id?"selected":""}>${g.isCurrentChar?"★ ":""}${I(g.name)} (${g.members.length})</option>`).join("")}
            </select>
          `:f.map(g=>`
                  <button type="button" class="st-pw-filter-pill ${s.activeFilter===g.id?"active":""}" data-filter="${y(g.id)}" title="角色绑定的 User 自动分组">
                    <i class="fa-solid fa-user-tag"></i> ${I(g.name)} (${g.members.length})
                  </button>
                `).join("")}
      ${(()=>{const g=Gt(a),S=s.activeFilter.startsWith("group:")||s.activeFilter.startsWith("gparent:");return g.length<=3&&a.length<=4?g.map(o=>o.kind==="parent"?`
                  <button type="button" class="st-pw-filter-pill ${s.activeFilter===o.sectionId?"active":""}" data-filter="${y(o.sectionId)}" title="筛选大类「${y(o.parentName)}」及其全部子分组">
                    <i class="fa-solid fa-folder-open"></i> ${I(o.parentName)} (${o.uniqueCount})
                  </button>
                `:`
                  <button type="button" class="st-pw-filter-pill ${s.activeFilter===o.group.id?"active":""}" data-filter="${y(o.group.id)}">
                    ${I(o.group.name)} (${o.group.members.length})
                  </button>
                `).join(""):`
          <select class="text_pole st-pw-char-filter-select st-pw-group-filter-select ${S?"is-active-select":""}" title="按自定义大类或子分组筛选 User">
            <option value="all">按分组筛选 (${a.length})…</option>
            ${g.map(o=>{if(o.kind==="leaf")return`<option value="${y(o.group.id)}" ${s.activeFilter===o.group.id?"selected":""}>📁 ${I(o.group.name)} (${o.group.members.length})</option>`;const l=`<option value="${y(o.sectionId)}" ${s.activeFilter===o.sectionId?"selected":""}>📁 ${I(o.parentName)} · 全部 (${o.uniqueCount})</option>`,d=o.children.map(h=>`<option value="${y(h.group.id)}" ${s.activeFilter===h.group.id?"selected":""}>　├ 📂 ${I(h.childName)} (${h.group.members.length})</option>`).join("");return l+d}).join("")}
          </select>
        `})()}
      ${(e.length>0||a.length>0)&&r.length>0?`<button type="button" class="st-pw-filter-pill ${s.activeFilter==="ungrouped"?"active":""}" data-filter="ungrouped">未分组 (${r.length})</button>`:""}
    </div>
    ${m.length>0?`<div class="st-pw-dedup-notice">${I(m.join(" · "))}</div>`:""}
  `}function Es(t,e,a,r){const n=s.activeFilter,i=!["all","global","dedicated","chatted"].includes(n),c=Gt(a),p=(m,b)=>`<option value="${y(m)}" ${n===m?"selected":""}>${I(b)}</option>`,u=(m,b,f)=>`<button type="button" class="st-pw-filter-pill ${n===m?"active":""}"
    data-filter="${m}" aria-pressed="${n===m}">${b} (${f})</button>`;return`<details class="st-pw-action-menu st-pw-quiet-menu st-pw-filter-menu ${i?"is-filtering":""}">
    <summary class="st-pw-quiet-icon st-pw-filter-trigger" aria-label="筛选"><i class="fa-solid fa-filter" aria-hidden="true"></i> 筛选</summary>
    <div class="st-pw-action-menu-items st-pw-filter-card">
      <div class="st-pw-filter-heading"><strong>更多筛选</strong><button type="button" class="st-pw-filter-pill st-pw-filter-reset" data-filter="all">重置</button></div>
      <div class="st-pw-filter-field"><span>快捷标签</span><div class="st-pw-filter-chips">
        ${u("fav",'<i class="fa-solid fa-star" aria-hidden="true"></i> 收藏',t.filter(m=>m.meta.favorite).length)}
        ${u("ungrouped","未分组",r.length)}
      </div></div>
      <label class="st-pw-filter-field"><span>按角色筛选</span>
        <select class="text_pole st-pw-char-filter-select" aria-label="按角色筛选">
          <option value="all">全部角色 (${e.length})</option>
          ${e.map(m=>p(m.id,(m.isCurrentChar?"★ ":"")+m.name+" ("+m.members.length+")")).join("")}
        </select>
      </label>
      <label class="st-pw-filter-field"><span>按分组筛选</span>
        <select class="text_pole st-pw-char-filter-select st-pw-group-filter-select" aria-label="按分组筛选">
          <option value="all">全部分组 (${a.length})</option>
          ${c.map(m=>m.kind==="leaf"?p(m.group.id,m.group.name+" ("+m.uniqueCount+")"):p(m.sectionId,m.parentName+" · 全部 ("+m.uniqueCount+")")+m.children.map(b=>p(b.group.id,"　├ "+b.childName+" ("+b.group.members.length+")")).join("")).join("")}
        </select>
      </label>
    </div>
  </details>`}function me(t,e,a=""){return`<details class="st-pw-action-menu st-pw-quiet-menu">
    <summary class="${a?"menu_button st-pw-mini-btn st-pw-primary-btn":"st-pw-quiet-icon"}" aria-label="${y(t)}" title="${y(t)}">${a||'<i class="fa-solid fa-ellipsis" aria-hidden="true"></i>'}</summary>
    <div class="st-pw-action-menu-items">${e}</div>
  </details>`}function xs(t,e){const a=Gt(t),r=a.find(p=>p.kind==="parent"&&p.parentName===e),n=(p,u,m,b,f,w)=>`<button type="button" class="st-pw-quiet-icon ${w?"st-pw-move-parent-group-btn":"st-pw-move-group-btn"}"
      ${w?"data-parent-name":"data-group-name"}="${y(p)}" data-move-dir="${u}"
      aria-label="${y(m+" "+p)}" title="${m}" ${f?"":"disabled"}><i class="fa-solid fa-${b}" aria-hidden="true"></i></button>`,i=({name:p,label:u,count:m,index:b,total:f,isTop:w,group:$,children:g})=>{const S=$?.isSameNameGroup?"fa-solid fa-user-group":"fa-regular fa-folder";return`<div class="st-pw-folder-section st-pw-reorder-unit" data-pw-order-name="${y(p)}">
      <div class="st-pw-folder-header">
        <button type="button" class="st-pw-folder-title-wrap st-pw-drag-group"
          title="拖动以调整顺序，也可用方向键" aria-label="${y("拖动 "+u)}">
          <span class="st-pw-drag-dots" aria-hidden="true">⠿</span><i class="${S} st-pw-folder-icon" aria-hidden="true"></i>
          <span class="st-pw-folder-name">${I(u)}</span>
          <span class="st-pw-folder-count">${m}</span>
          ${$?.isSameNameGroup?'<span class="st-pw-tiny-tag st-pw-samename-tag">同名</span>':""}
          ${g?`<span class="st-pw-tiny-tag">${g}子组</span>`:""}
        </button>
        <div class="st-pw-folder-actions st-pw-sort-arrows">
          ${n(p,"top","置顶","angles-up",b>0,w)}
          ${n(p,"up","上移","arrow-up",b>0,w)}
          ${n(p,"down","下移","arrow-down",b<f-1,w)}
        </div>
      </div>
    </div>`},c=r?r.children.map((p,u)=>i({name:p.group.name,label:p.childName,count:p.group.members.length,index:u,total:r.children.length,group:p.group,isTop:!1})):a.map((p,u)=>i({name:p.key,label:p.key,count:p.uniqueCount,index:u,total:a.length,group:p.kind==="leaf"?p.group:p.directGroup,children:p.children?.length,isTop:!0}));return`<section class="st-pw-reorder-body" aria-label="调整分组顺序" data-pw-order-parent="${y(r?.parentName||"")}">
    <header class="st-pw-reorder-head"><strong>${r?I(r.parentName)+" · 子组顺序":"调整分组顺序"}</strong>
      <button type="button" class="menu_button st-pw-mini-btn st-pw-primary-btn st-pw-finish-reorder">完成</button>
    </header>
    <div class="st-pw-reorder-rows">${c.join("")||'<p class="st-pw-muted-hint">还没有可调整的分组。</p>'}</div>
  </section>`}function Ts(t){const e=t.querySelector(".st-pw-reorder-body"),a=e?.querySelector(".st-pw-reorder-rows");if(!a)return;const r=Array.from(a.children).filter(f=>f.hasAttribute("data-pw-order-name"));if(r.length<2)return;const n=e.dataset.pwOrderParent||"",i=(f,w,$)=>{const g=Y(),S=ve(g,!0),o=Ja(S,f.dataset.pwOrderName,w.dataset.pwOrderName,$,n);o.length===S.length&&o.some((l,d)=>l!==S[d])&&Ue(g,o)};let c=null,p=0;const u=()=>{if(!c)return;const f=a.getBoundingClientRect();if(c.x<f.left-20||c.x>f.right+20||c.y<f.top-24||c.y>f.bottom+24){c.target?.removeAttribute("data-pw-drop"),c.target=null;return}const w=r.filter(o=>o!==c.source),$=w.find(o=>o.getBoundingClientRect().bottom>=c.y)||w.at(-1);if(!$)return;const g=$.getBoundingClientRect(),S=c.y>(g.top+g.bottom)/2;$!==c.target&&c.target?.removeAttribute("data-pw-drop"),c.target=$,c.after=S,$.dataset.pwDrop=S?"after":"before"},m=()=>{if(!c||!a.isConnected||!c.moved){p=0;return}const f=a.getBoundingClientRect();if(c.x>=f.left-20&&c.x<=f.right+20&&c.y>=f.top-24&&c.y<=f.bottom+24){const w=Math.min(48,f.height/4);c.y<f.top+w?a.scrollTop-=8:c.y>f.bottom-w&&(a.scrollTop+=8),u()}p=requestAnimationFrame(m)},b=(f,w)=>{if(!c||f.pointerId!==c.id)return;w&&c.moved&&u();const $=c;c=null,cancelAnimationFrame(p),p=0,$.source.classList.remove("is-group-dragging"),$.target?.removeAttribute("data-pw-drop"),w&&$.moved&&$.target&&i($.source,$.target,$.after)};for(const[f,w]of r.entries()){const $=w.querySelector(".st-pw-drag-group");$.addEventListener("pointerdown",g=>{c||g.button!==0||!g.isPrimary||($.setPointerCapture(g.pointerId),c={id:g.pointerId,source:w,initial:g.clientY,x:g.clientX,y:g.clientY,moved:!1,target:null})}),$.addEventListener("pointermove",g=>{!c||g.pointerId!==c.id||(c.x=g.clientX,c.y=g.clientY,!c.moved&&Math.abs(c.y-c.initial)>=5&&(c.moved=!0,w.classList.add("is-group-dragging"),p=requestAnimationFrame(m)),c.moved&&u())}),$.addEventListener("pointerup",g=>b(g,!0)),$.addEventListener("pointercancel",g=>b(g,!1)),$.addEventListener("lostpointercapture",g=>b(g,!1)),$.addEventListener("keydown",g=>{const S=g.key==="ArrowUp"?r[f-1]:g.key==="ArrowDown"?r[f+1]:null;S&&(g.preventDefault(),g.stopPropagation(),i(w,S,g.key==="ArrowDown"),Array.from(t.querySelectorAll("[data-pw-order-name]")).find(o=>o.dataset.pwOrderName===w.dataset.pwOrderName)?.querySelector(".st-pw-drag-group")?.focus({preventScroll:!0}))})}}function qa(t,e){const a=t.sortBy||"default",r=t.viewMode||"standard";return`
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
        <button type="button" class="st-pw-view-seg-btn ${r==="standard"?"active":""}" data-view-mode="standard" title="标准卡片"><i class="fa-solid fa-bars"></i></button>
        <button type="button" class="st-pw-view-seg-btn ${r==="compact"?"active":""}" data-view-mode="compact" title="紧凑单行"><i class="fa-solid fa-grip-lines"></i></button>
        <button type="button" class="st-pw-view-seg-btn ${r==="grid"?"active":""}" data-view-mode="grid" title="头像宫格"><i class="fa-solid fa-border-all"></i></button>
      </div>
      <button type="button" class="menu_button st-pw-mini-btn ${e}" title="新建自定义分组">
        + 新建组
      </button>
    </div>
  `}function Pa({mode:t="inline",compact:e=!1,customGroups:a=[],filterMenu:r="",searchId:n,charSelectId:i,hostChars:c,currentCharName:p,settings:u,sameNameBuckets:m=[]}){const b=t==="inline",f=b?"st-pw-inline-create-btn":"st-pw-modal-create-btn",w=b?"st-pw-inline-upload-btn":"st-pw-modal-upload-btn",$=b?"st-pw-inline-add-group-btn":"st-pw-add-group-btn";u.sortBy,u.viewMode;const g=Array.isArray(m)?m.length:0,S=`
    ${s.updateAvailable&&!s.updateDismissedThisSession?`
          <div class="st-pw-update-banner">
            <span class="st-pw-update-banner-text">
              <i class="fa-solid fa-bell"></i> 检测到 User 人设管理有新版本
            </span>
            <div class="st-pw-update-banner-actions">
              <button type="button" class="menu_button st-pw-mini-btn st-pw-primary-btn st-pw-do-self-update-btn" ${s.isUpdatingExtension?"disabled":""}>
                <i class="fa-solid fa-${s.isUpdatingExtension?"spinner fa-spin":"cloud-arrow-down"}"></i>
                ${s.isUpdatingExtension?"更新中…":"一键更新"}
              </button>
              <button type="button" class="st-pw-icon-btn st-pw-dismiss-update-btn" title="本次会话隐藏此更新条">
                <i class="fa-solid fa-xmark"></i>
              </button>
            </div>
          </div>
        `:""}
    <div class="st-pw-inline-left-top">
      <input type="text" id="${y(n)}" class="text_pole st-pw-sidebar-search" placeholder="搜索人设、分组、世界书…" value="${y(s.searchQuery)}" autocomplete="off" />
      <button type="button" class="menu_button st-pw-mini-btn st-pw-toggle-multi-btn ${s.multiSelectMode?"is-active-mode":""}" title="开启多选模式，批量移入分组、绑卡、绑世界书、导出分享包或删除">
        ${s.multiSelectMode?`完成${s.multiSelectedIds.size>0?` (${s.multiSelectedIds.size})`:""}`:"多选"}
      </button>
      <details class="st-pw-action-menu">
        <summary class="menu_button st-pw-mini-btn st-pw-primary-btn" title="新建人设">+ 新建</summary>
        <div class="st-pw-action-menu-items">
          <button type="button" class="menu_button st-pw-mini-btn ${f}">空白人设</button>
          <button type="button" class="menu_button st-pw-mini-btn ${w}">用头像新建</button>
        </div>
      </details>
      <button type="button" class="menu_button st-pw-mini-btn st-pw-import-share-pack-btn" title="从分享包新建人设">
        <i class="fa-solid fa-file-import" aria-hidden="true"></i> 导入
      </button>
    </div>

    <div class="st-pw-list-tools">
      <div class="st-pw-list-tools-buttons">
      <button type="button" class="menu_button st-pw-mini-btn st-pw-scan-history-btn" ${s.isScanningHistory?"disabled":""} title="扫描全部历史聊天存档的使用时长与场次">
        <i class="fa-solid fa-${s.isScanningHistory?"spinner fa-spin":"chart-simple"}"></i> ${s.isScanningHistory?I(s.scanProgressText||"扫描中…"):"扫描统计"}
      </button>
      <button type="button" class="menu_button st-pw-mini-btn st-pw-toggle-samename-btn ${u.autoGroupSameName?"is-active-mode":""}" title="开启后，名字相同的多个人设（≥2 个同名）将自动归为一组">
        <i class="fa-solid fa-user-group"></i> 同名成组${g>0?` (${g})`:""}
      </button>
      <button type="button" class="menu_button st-pw-mini-btn st-pw-fold-all-btn">全部收起</button>
      <button type="button" class="menu_button st-pw-mini-btn st-pw-sync-cloud-avatars-btn" title="同步刷新图床或云端头像缓存">
        刷新头像
      </button>
      ${b?`
            <button type="button" class="menu_button st-pw-mini-btn st-pw-toggle-raw-list-btn" title="切换到酒馆原生平铺列表">
              原生列表
            </button>
          `:""}
    </div>
    <div class="st-pw-sidebar-create-bar">
      <select id="${y(i)}" class="text_pole st-pw-flex-select" title="选一个角色卡，把多个人设绑到它下面自动归为一组">
        <option value="">+ 按角色绑一组人设…</option>
        ${p?`<option value="${y(p)}">当前角色：${I(p)}</option>`:""}
        ${c.filter(v=>v.name!==p).map(v=>`<option value="${y(v.name)}">${I(v.name)}</option>`).join("")}
      </select>
    </div>
    </div>

    ${qa(u,$)}
  `;if(!e)return S;const o=S.indexOf('<div class="st-pw-inline-left-top">'),l=document.createElement("template");l.innerHTML=S.slice(o);const d=v=>l.content.querySelector(v)?.outerHTML||"",h=v=>`<i class="fa-solid fa-${v}" aria-hidden="true"></i> `;return S.slice(0,o)+`<div class="st-pw-compact-search">
      ${h("magnifying-glass")}${d(".st-pw-sidebar-search")}
      ${me("新建菜单",d("."+f)+d("."+w),"+ 新建")}
    </div>
    <div class="st-pw-home-quick-actions">
      ${d(".st-pw-import-share-pack-btn")}
      ${d(".st-pw-toggle-multi-btn").replace(`>
        `,`>
        `+h("square-check"))}
      ${r}
      <div class="st-pw-organize-wrap">${me("整理人设",`
        <span class="st-pw-menu-section">分组整理</span>
        <button type="button" class="st-pw-toggle-samename-btn ${u.autoGroupSameName?"is-active-mode":""}" aria-pressed="${!!u.autoGroupSameName}">
          ${h("user-group")}<span>同名成组</span>${g?`<small>${g}</small>`:""}
        </button>
        <label class="st-pw-organize-by-character">${h("link")}<span>按角色绑一组人设</span>${h("chevron-right")}${d(".st-pw-sidebar-create-bar").replace('title="选一个角色卡','aria-label="按角色绑一组人设" title="选一个角色卡')}</label>
        <button type="button" class="st-pw-fold-all-btn">${h("arrows-up-down")}<span>全部收起</span></button>
        <button type="button" class="st-pw-open-reorder" ${a.length?"":"disabled"}>${h("sort")}<span>调整分组顺序</span></button>
        <span class="st-pw-menu-section">数据维护</span>
        <button type="button" class="st-pw-scan-history-btn st-pw-home-scan-btn" ${s.isScanningHistory?"disabled":""}>${h("chart-simple")}<span>扫描使用统计</span></button>
        <button type="button" class="st-pw-sync-cloud-avatars-btn">${h("rotate-right")}<span>刷新头像</span></button>
      `)}<span class="st-pw-scan-indicator" aria-hidden="true" hidden></span></div>
    </div>`}function At({force:t=!1}={}){const e=document.querySelector("#stm_pw_wardrobe_modal");if(!e||e.classList.contains("st-pw-hidden")||!t&&document.activeElement&&e.contains(document.activeElement)&&(document.activeElement.tagName==="INPUT"||document.activeElement.tagName==="TEXTAREA"||document.activeElement.tagName==="SELECT")&&document.activeElement.type!=="checkbox")return;const a=Y(),r=tt(),n=We(),i=oe(),c=It()?.name||"",{characterGroups:p,customGroups:u,ungroupedMembers:m,sameNameBuckets:b}=Qt(r),f=r.find(H=>H.isActive)||null,w=r.find(H=>H.avatarId===s.selectedAvatarId)||f||r[0]||null;if(w&&s.selectedAvatarId!==w.avatarId&&(s.selectedAvatarId=w.avatarId),s.activeFilter.startsWith("char:")&&!p.some(H=>H.id===s.activeFilter)&&(s.activeFilter="all"),s.activeFilter.startsWith("group:")&&!u.some(H=>H.id===s.activeFilter)&&(s.activeFilter="all"),s.activeFilter.startsWith("gparent:")){const H=s.activeFilter.slice(8);u.some(x=>st(x.name).parent===H)||(s.activeFilter="all")}const $=s.searchQuery.trim().toLowerCase(),g=f?f.meta:null,S=g?g.extraWorldbooks.filter(H=>H.enabled&&H.name):[],o=g?g.traits.filter(H=>H.enabled&&String(H.content||"").trim()):[],l=e.classList.contains("stm-embedded-wardrobe"),d=l?s.inlineOptions:null,h=d?.detail,v=l&&(s.wardrobeDetailPage||!!h),_=l&&!h&&s.wardrobeReorderParent!==null;if(h){const{avatarId:H,name:x,title:j,avatarUrl:J}=w??{};h.select(w?{avatarId:H,name:x,title:j,avatarUrl:J}:null)}const E=l?qa(a,"st-pw-add-group-btn"):"",T=l?`<div class="st-pw-active-banner">
    <span class="st-pw-active-dot" aria-hidden="true"></span>
    <strong title="${y(f?.name||"无")}">${I(f?.name||"无")}</strong>
    <span class="st-pw-active-label">当前生效</span>
    <button type="button" class="st-pw-preview-active-prompt-btn" aria-label="生效预览">预览 <i class="fa-solid fa-chevron-right" aria-hidden="true"></i></button>
  </div>
  ${f?.lorebook||S.length||o.length?`<div class="st-pw-active-extras">
    ${f?.lorebook?`<span>世界书：${I(f.lorebook)}</span>
      <button type="button" class="st-pw-act-popup-book" data-book="${y(f.lorebook)}">条目</button>
      <button type="button" class="st-pw-act-jump-book" data-book="${y(f.lorebook)}">跳转</button>`:""}
    ${S.length||o.length?`<span>附加书 ${S.length} · 随身设定 ${o.length}</span>`:""}
  </div>`:""}`:"",L=`
    <div class="st-pw-wardrobe-dialog" role="dialog" aria-modal="true">
      ${l?"":`<div class="st-pw-modal-header">
        <div class="st-pw-header-left">
          ${l?"":'<span class="st-pw-modal-title">人设管理</span>'}
          <span class="st-pw-header-meta">当前生效：<strong>${I(f?f.name:"无")}</strong></span>
          ${f?.lorebook?`
                <span class="st-pw-header-divider">·</span>
                <span class="st-pw-header-meta">世界书：<strong>${I(f.lorebook)}</strong></span>
                <button type="button" class="menu_button st-pw-mini-btn st-pw-act-popup-book" data-book="${y(f.lorebook)}">条目</button>
                <button type="button" class="menu_button st-pw-mini-btn st-pw-act-jump-book" data-book="${y(f.lorebook)}">跳转</button>
              `:""}
          ${S.length||o.length?`<span class="st-pw-header-divider">·</span><span class="st-pw-header-meta">附加书 ${S.length} · 随身设定 ${o.length}</span>`:""}
        </div>
        <div class="st-pw-modal-header-actions">
          <button type="button" class="menu_button st-pw-mini-btn st-pw-preview-active-prompt-btn">生效预览</button>
          ${l?"":'<button type="button" class="menu_button st-pw-mini-btn st-pw-refresh-host-btn" title="同步列表"><i class="fa-solid fa-rotate"></i></button>'}
          <button type="button" class="menu_button st-pw-mini-btn st-pw-close-wardrobe-btn" title="关闭"><i class="fa-solid fa-xmark"></i> 关闭</button>
        </div>
      </div>`}

      <div class="st-pw-workbench ${v?"st-pw-show-detail":"st-pw-show-list"}${h?" st-pw-external-detail":""}"${s.desktopSidebarWidth?` style="--st-pw-sidebar-w:${s.desktopSidebarWidth}px"`:""}>
        <aside class="st-pw-sidebar" tabindex="-1" aria-label="人设列表">
          ${l?'<div class="st-pw-wardrobe-home-card">'+T:""}
          ${Pa({mode:"modal",compact:l,customGroups:u,filterMenu:l?Es(r,p,u,m):"",searchId:"st_pw_search_input",charSelectId:"st_pw_create_char_group_select",hostChars:i,currentCharName:c,settings:a,sameNameBuckets:b})}

          ${Ta(r,p,u,m,l)}
          ${l?`<div class="st-pw-scan-status" hidden>
            <div class="st-pw-scan-status-line"><i class="fa-solid fa-rotate-right" aria-hidden="true"></i>
              <span data-pw-scan-label role="status"></span><strong data-pw-scan-count></strong>
            </div><progress aria-label="扫描使用统计进度"></progress>
          </div></div>`:""}
          ${_?"":E}
          ${_?"":xa(a,i,c,n)}

          <!-- 分组树列表：同一角色下绑的多个 User 自动归在一组，自定义组也自动归在一组 -->
          <div class="st-pw-persona-list is-view-${y(a.viewMode||"standard")}" ${_?"hidden":""}>
            ${Ra(r,w?.avatarId,p,u,m,$,l)}
          </div>
          ${_?xs(u,s.wardrobeReorderParent):""}
        </aside>

        <div class="st-pw-column-resize" role="separator" aria-label="调整人设列表宽度" aria-orientation="vertical" tabindex="0"></div>
        <main class="st-pw-detail-pane">
          ${l&&!h?'<button type="button" class="st-pw-detail-back"><i class="fa-solid fa-chevron-left" aria-hidden="true"></i> 人设衣柜</button>':""}
          ${w?h?"<div data-st-pw-inline-detail></div>":Ps(w,n,i,c,a,!!d?.openAvatarRotation,l):'<div class="st-pw-empty-state">未选择 User</div>'}
        </main>
      </div>
    </div>
  `;if(e.childElementCount>0&&L===s.lastModalRenderedHtml)return;const A=e.querySelector(".st-pw-persona-list"),q=e.querySelector(".st-pw-detail-pane"),W=A?.clientHeight?A.scrollTop:s.savedModalListScrollTop,Q=e.querySelector(".st-pw-reorder-rows")?.scrollTop||0,F=q?q.scrollTop:s.savedModalDetailScrollTop;s.lastModalRenderedHtml=L,e.innerHTML=L,h&&e.querySelector("[data-st-pw-inline-detail]")?.append(h.element),Dt(e),Xe(e,w,r),Ts(e),De(e),Ms(e),w&&d?.openAvatarRotation&&e.querySelector(".st-pw-avatar-rotation-btn")?.addEventListener("click",()=>d.openAvatarRotation(w.avatarId));const N=e.querySelector(".st-pw-persona-list"),K=e.querySelector(".st-pw-detail-pane"),rt=e.querySelector(".st-pw-reorder-rows");rt&&(rt.scrollTop=Q),N&&(N.clientHeight&&(N.scrollTop=W),N.addEventListener("scroll",()=>{s.savedModalListScrollTop=N.scrollTop},{passive:!0})),K&&(K.scrollTop=F,K.addEventListener("scroll",()=>{s.savedModalDetailScrollTop=K.scrollTop},{passive:!0}))}function Ma(t,e,a){return`
    <div class="st-pw-batch-box">
      <div class="st-pw-batch-head">
        <span>勾选要归入「<strong>${I(e)}</strong>」的 User：</span>
        <button type="button" class="st-pw-link-btn st-pw-close-batch">完成</button>
      </div>
      <div class="st-pw-batch-list">
        ${a.map(r=>{const n=t==="character"?r.meta.boundCharacters.some(i=>i.toLowerCase()===e.toLowerCase()):Pe(r.meta,e);return`
              <label class="st-pw-batch-item">
                <input type="checkbox" class="st-pw-batch-check" data-target-type="${y(t)}" data-target-name="${y(e)}" data-avatar-id="${y(r.avatarId)}" ${n?"checked":""} />
                <span>${I(r.name)}</span>
              </label>
            `}).join("")}
      </div>
    </div>
  `}function Na(t,e){const a=nt(t?.meta),r=(e.groups||[]).filter(n=>!a.includes(n));return`
    <div class="st-pw-char-chips-row st-pw-group-chips-row">
      ${a.length===0?'<span class="st-pw-muted" style="font-size:0.82rem;">未加入自定义分组</span>':a.map(n=>`
                  <span class="st-pw-char-chip st-pw-group-chip">
                    <span class="st-pw-group-chip-jump" data-group="${y(n)}" title="点击在左侧筛选该分组下的所有 User"><i class="fa-solid fa-folder" style="opacity:0.75;margin-right:3px;"></i>${I(n)}</span>
                    <button type="button" class="st-pw-chip-remove st-pw-group-chip-remove" data-group="${y(n)}" title="从分组「${y(n)}」移出">×</button>
                  </span>
                `).join("")}
      <select id="st_pw_detail_group" class="text_pole st-pw-char-add-select" title="将此 User 加入自定义分组（支持同时属于多个分组）">
        <option value="">+ 加入自定义分组…</option>
        ${r.map(n=>`<option value="add:${y(n)}">加入分组：${I(n)}</option>`).join("")}
        <option value="__new__">+ 新建自定义分组…</option>
        ${a.length>=2?`<option value="__clear_all__">— 清空所属分组 (${a.length}) —</option>`:""}
      </select>
    </div>
  `}function Tt({mode:t="create_group",targetName:e="",presetParent:a="",preselectedIds:r=[],draftParent:n=void 0,draftCustomParent:i="",draftGroupName:c=void 0,onSaved:p=null}={}){const u=Y(),m=lt(tt(),u.sortBy||"default"),b=String(e||"").trim(),f=String(a||"").split("/")[0].trim(),w=t==="create_group",$=t==="edit_group",g=t==="edit_group_meta",S=t==="edit_character",o=w||$||g,l=st(b),d=is(u).filter(k=>w?!0:l.isSubgroup||k!==b);f&&!d.includes(f)&&d.unshift(f),l.isSubgroup&&l.parent&&!d.includes(l.parent)&&d.unshift(l.parent);const h=n!==void 0?String(n):w?f:l.isSubgroup?l.parent:"",v=String(i||""),_=c!==void 0?String(c):w?"":l.isSubgroup?l.child:l.fullName,E=_e(m),T=new Set(r.filter(Boolean));if(($||g)&&b){const k=(l.isSubgroup?l.child:l.fullName).toLowerCase();for(const P of m)(Pe(P.meta,b)||u.autoGroupSameName&&Qe(P.name).toLowerCase()===k)&&T.add(P.avatarId)}else if(S&&b){const k=b.toLowerCase();for(const P of m)P.meta.boundCharacters.some(X=>X.toLowerCase()===k)&&T.add(P.avatarId)}const L=new Set(T);let A="",q="all",W="",Q=[],F=document.querySelector("#st_pw_group_member_modal");F||(F=document.createElement("div"),F.id="st_pw_group_member_modal",F.className="st-pw-modal-backdrop st-pw-group-picker-backdrop",document.body.appendChild(F)),Ht(F),F.classList.remove("st-pw-hidden");const N=w?"新建分组并选择成员":g?`编辑分组「${b}」`:S?`管理角色「${b}」绑定的 User`:`编辑分组「${b}」与成员`,K=m.filter(k=>nt(k.meta).length===0).length,rt=m.filter(k=>k.meta.favorite).length,H=h==="__custom_parent__",x=!w&&l.isSubgroup?`上级大类：无（移出「${I(l.parent)}」，恢复为一级分组）`:"上级大类：无（作为一级独立分组）";F.innerHTML=`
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
                    <option value="" ${h?"":"selected"}>${x}</option>
                    ${d.map(k=>`<option value="${y(k)}" ${h===k?"selected":""}>📁 归入大类：${I(k)}</option>`).join("")}
                    <option value="__custom_parent__" ${H?"selected":""}>+ 新建上级大类…</option>
                  </select>
                  <input type="text" id="st_pw_gp_custom_parent" class="text_pole st-pw-gp-custom-parent ${H?"":"st-pw-hidden"}" placeholder="输入新大类名称（如：古风）…" value="${y(v)}" autocomplete="off" />
                </div>
                <div class="st-pw-gp-field-head">
                  <span class="st-pw-gp-field-label">分组名称</span>
                  <span class="st-pw-gp-path-preview"></span>
                </div>
                <input type="text" id="st_pw_gp_group_name" class="text_pole st-pw-gp-name-input" placeholder="${h&&!H?`在「${y(h)}」下输入子分组名称…`:"输入组名（也可直接写 大类/子组，如：古风/仙侠）…"}" value="${y(_)}" autocomplete="off" />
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
                  <button type="button" class="st-pw-filter-pill" data-gp-tab="ungrouped">未分组 (${K})</button>
                  ${rt>0?`<button type="button" class="st-pw-filter-pill" data-gp-tab="fav">收藏 (${rt})</button>`:""}
                </div>
                <div class="st-pw-gp-batch-btns">
                  <button type="button" class="menu_button st-pw-mini-btn st-pw-gp-select-visible">全选当前</button>
                  <button type="button" class="menu_button st-pw-mini-btn st-pw-gp-clear-visible">取消当前</button>
                </div>
              </div>

              <div class="st-pw-gp-subhint">
                ${S?"默认多选：点击整行即可勾选/取消绑定到此角色（支持 Shift 连选）":"默认多选：点击整行即可勾选，同一个 User 可同时放进多个分组（不会从原分组移出）"}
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
  `;const j=F.querySelector(".st-pw-gp-list"),J=F.querySelector("#st_pw_gp_parent_select"),G=F.querySelector("#st_pw_gp_custom_parent"),$t=F.querySelector(".st-pw-gp-quick-new-parent"),wt=F.querySelector(".st-pw-gp-path-preview"),et=F.querySelector("#st_pw_gp_group_name"),C=F.querySelector(".st-pw-gp-name-err"),R=F.querySelector("#st_pw_gp_search"),z=F.querySelector(".st-pw-gp-search-clear"),D=F.querySelector(".st-pw-gp-confirm-btn");function at(){if(!wt)return;let k="";J&&(J.value==="__custom_parent__"?k=String(G?.value||"").replaceAll("/","·").trim():k=String(J.value||"").trim());const P=String(et?.value||"").trim();if(J?.value==="__custom_parent__"&&!k){wt.textContent=`待输入新大类名称 ▸ 📂 ${P.replaceAll("/","·")||"子分组"}`;return}if(k){wt.textContent=`保存后：📁 ${k} / 📂 ${P.replaceAll("/","·")||"子分组"}`;return}if(P.includes("/")){const X=st(P);if(X.isSubgroup){wt.textContent=`保存后：📁 ${X.parent} / 📂 ${X.child}`;return}}wt.textContent=`保存后：📁 ${P||"未命名"}（一级分组）`}J?.addEventListener("change",()=>{const k=J.value==="__custom_parent__";G?.classList.toggle("st-pw-hidden",!k),G?.classList.remove("st-pw-input-invalid"),C?.classList.add("st-pw-hidden"),at(),k?G?.focus():et&&(et.placeholder=J.value?`在「${J.value}」下输入子分组名称…`:"输入组名（也可直接写 大类/子组，如：古风/仙侠）…",et.focus())}),$t?.addEventListener("click",()=>{J&&(J.value="__custom_parent__",G?.classList.remove("st-pw-hidden"),G?.classList.remove("st-pw-input-invalid"),at(),G?.focus())}),G?.addEventListener("input",()=>{G.classList.remove("st-pw-input-invalid"),C?.classList.add("st-pw-hidden"),at()}),G?.addEventListener("keydown",k=>{k.key==="Enter"&&(k.preventDefault(),et&&!et.value.trim()?et.focus():D?.click())}),F.querySelectorAll(".st-pw-gp-samename-chip[data-samename]").forEach(k=>{k.addEventListener("click",()=>{const P=k.getAttribute("data-samename")||"";if(!P)return;const X=E.find(bt=>bt.keyLower===P.toLowerCase());if(et&&(et.value=P,et.classList.remove("st-pw-input-invalid"),C?.classList.add("st-pw-hidden"),at()),X){L.clear();for(const bt of X.members)L.add(bt.avatarId);pt()}})}),F.querySelector(".st-pw-gp-auto-all-samename")?.addEventListener("click",()=>{u.autoGroupSameName=!0;const{groupCount:k,memberCount:P}=fs(m),X=document.querySelector("#st_pw_auto_group_samename");X&&(X.checked=!0),Pt(),O(),k>0&&globalThis.toastr?.success?.(`已按同名自动创建/归并 ${k} 个分组（共整理 ${P} 个同名 User）`)}),F.querySelector(".st-pw-gp-switch-members")?.addEventListener("click",()=>{Tt({mode:"edit_group",targetName:b,draftParent:J?J.value:"",draftCustomParent:G?G.value:"",draftGroupName:et?et.value:_,onSaved:p})});function ct(){if(J?.value==="__custom_parent__"&&!String(G?.value||"").replaceAll("/","·").trim())return C&&(C.textContent="请先输入新上级大类名称（若不需要大类，可将下拉框切回「无」）",C.classList.remove("st-pw-hidden")),G?.classList.add("st-pw-input-invalid"),G?.focus(),globalThis.toastr?.warning?.("请先输入新上级大类名称"),null;const k=String(et?.value||"").trim();if(!k)return C&&(C.textContent="请先填写分组名称",C.classList.remove("st-pw-hidden")),et?.classList.add("st-pw-input-invalid"),et?.focus(),globalThis.toastr?.warning?.("请先输入分组名称"),null;let P="";J&&(J.value==="__custom_parent__"?P=String(G?.value||"").replaceAll("/","·").trim():P=String(J.value||"").trim());const X=P?`${P}/${k.replaceAll("/","·").trim()}`:k;return Lt(X)||null}function it(){const k=A.trim().toLowerCase();return m.filter(P=>q==="checked"&&!L.has(P.avatarId)||q==="ungrouped"&&nt(P.meta).length>0||q==="fav"&&!P.meta.favorite?!1:mt(P,k))}function gt(){const k=L.size;F.querySelectorAll(".st-pw-gp-count-num, .st-pw-gp-tab-checked-num").forEach(P=>{P.textContent=String(k)}),F.querySelectorAll("[data-gp-tab]").forEach(P=>{P.classList.toggle("active",P.getAttribute("data-gp-tab")===q)}),D&&(w?D.innerHTML=k>0?`<i class="fa-solid fa-check"></i> 创建并加入 (${k})`:'<i class="fa-solid fa-folder-plus"></i> 创建空分组':g?D.innerHTML='<i class="fa-solid fa-check"></i> 保存修改':$?D.innerHTML=`<i class="fa-solid fa-check"></i> 保存修改 (${k})`:D.innerHTML=`<i class="fa-solid fa-check"></i> 保存成员 (${k})`)}function pt(){if(gt(),!j)return;const k=it();if(Q=k.map(P=>P.avatarId),k.length===0){j.innerHTML=`<div class="st-pw-empty-state">${A.trim()?"没有匹配当前搜索词的 User，试试换个关键词":q==="checked"?"暂未勾选任何 User，切回「全部」点击任意行即可多选":"当前筛选下暂无 User"}</div>`;return}j.innerHTML=k.map(P=>{const X=L.has(P.avatarId),bt=Ot(P.avatarId),ht=nt(P.meta),_t=$&&b?ht.filter(we=>we!==b):ht,Mt=_t.slice(0,2),Nt=_t.length-Mt.length,te=Mt.map(we=>`<span class="st-pw-tiny-tag">${$?`也在:${I(we)}`:I(we)}</span>`).join("")+(Nt>0?`<span class="st-pw-tiny-tag" title="${y(_t.join(" / "))}">+${Nt}组</span>`:""),Bt=P.meta.boundCharacters?.length||0,fe=[];return fe.push(P.lorebook?`<span class="st-pw-item-book">${I(P.lorebook)}</span>`:'<span class="st-pw-muted">未绑书</span>'),Bt>0&&fe.push(`<span>· 绑${Bt}卡${Bt===1?`(${I(P.meta.boundCharacters[0])})`:""}</span>`),P.meta.tags?.length&&fe.push(`<span class="st-pw-muted">· #${I(P.meta.tags.slice(0,2).join(" #"))}</span>`),`
          <div class="st-pw-gp-item ${X?"is-checked":""}" data-avatar-id="${y(P.avatarId)}">
            <input type="checkbox" class="st-pw-gp-check" data-avatar-id="${y(P.avatarId)}" ${X?"checked":""} aria-label="勾选 ${y(P.name)}" />
            <img class="st-pw-item-avatar st-pw-gp-avatar b-loaded loaded" src="${y(P.avatarUrl)}" data-real-src="${y(P.avatarUrl)}" data-no-lazy="1" data-loaded="true" data-avatar-id="${y(P.avatarId)}" data-fallback-src="${y(bt)}" decoding="async" alt="" />
            <div class="st-pw-item-main">
              <div class="st-pw-item-title-line">
                <span class="st-pw-item-name">${I(P.name)}</span>
                ${P.isActive?'<span class="st-pw-tiny-tag">当前</span>':""}
                ${te}
              </div>
              <div class="st-pw-item-sub-line">
                ${fe.join(" ")}
              </div>
            </div>
          </div>
        `}).join(""),Dt(j)}function Zt(k,P,X=!1){if(!k||!j)return;const bt=typeof P=="boolean"?P:!L.has(k);if(X&&W&&W!==k){const ht=Q.indexOf(W),_t=Q.indexOf(k);if(ht!==-1&&_t!==-1){const[Mt,Nt]=ht<_t?[ht,_t]:[_t,ht];for(let te=Mt;te<=Nt;te++){const Bt=Q[te];bt?L.add(Bt):L.delete(Bt)}}else bt?L.add(k):L.delete(k)}else bt?L.add(k):L.delete(k);if(W=k,q==="checked"&&!bt){const ht=j.scrollTop;pt(),j.scrollTop=ht;return}j.querySelectorAll(".st-pw-gp-item").forEach(ht=>{const _t=ht.getAttribute("data-avatar-id"),Mt=L.has(_t);ht.classList.toggle("is-checked",Mt);const Nt=ht.querySelector(".st-pw-gp-check");Nt&&Nt.checked!==Mt&&(Nt.checked=Mt)}),gt()}const Pt=()=>{F.classList.add("st-pw-hidden")};F.querySelector(".st-pw-gp-close-btn")?.addEventListener("click",Pt),F.querySelector(".st-pw-gp-cancel-btn")?.addEventListener("click",Pt),et?.addEventListener("input",()=>{C?.classList.add("st-pw-hidden"),et.classList.remove("st-pw-input-invalid"),at()}),et?.addEventListener("keydown",k=>{k.key==="Enter"&&(k.preventDefault(),w&&L.size===0&&R?R.focus():D?.click())});let Le=!1;R?.addEventListener("compositionstart",()=>{Le=!0}),R?.addEventListener("compositionend",k=>{Le=!1,A=k.target.value||"",z?.classList.toggle("st-pw-hidden",!A),j&&(j.scrollTop=0),pt()}),R?.addEventListener("input",k=>{A=k.target.value||"",z?.classList.toggle("st-pw-hidden",!A),!Le&&(j&&(j.scrollTop=0),pt())}),z?.addEventListener("click",()=>{A="",R&&(R.value="",R.focus()),z.classList.add("st-pw-hidden"),j&&(j.scrollTop=0),pt()}),F.querySelectorAll("[data-gp-tab]").forEach(k=>{k.addEventListener("click",()=>{const P=k.getAttribute("data-gp-tab")||"all";q!==P&&(q=P,j&&(j.scrollTop=0),pt())})}),F.querySelector(".st-pw-gp-select-visible")?.addEventListener("click",()=>{if(j){for(const k of Q)L.add(k);j.querySelectorAll(".st-pw-gp-item").forEach(k=>{k.classList.add("is-checked");const P=k.querySelector(".st-pw-gp-check");P&&(P.checked=!0)}),gt()}}),F.querySelector(".st-pw-gp-clear-visible")?.addEventListener("click",()=>{if(j){for(const k of Q)L.delete(k);if(q==="checked"){pt();return}j.querySelectorAll(".st-pw-gp-item").forEach(k=>{k.classList.remove("is-checked");const P=k.querySelector(".st-pw-gp-check");P&&(P.checked=!1)}),gt()}}),j?.addEventListener("click",k=>{const P=k.target.closest(".st-pw-gp-item");if(!P)return;const X=P.getAttribute("data-avatar-id");X&&(k.target.classList.contains("st-pw-gp-check")?Zt(X,k.target.checked,!!k.shiftKey):(k.preventDefault(),Zt(X,!L.has(X),!!k.shiftKey)))}),D?.addEventListener("click",async()=>{if(w){const k=ct();if(!k)return;u.groups.includes(k)||u.groups.push(k);for(const X of L)zt(ot(X),k);const P=st(k);if(Array.isArray(u.excludedAutoSameNames)){const X=new Set([k.toLowerCase(),(P.child||P.fullName).toLowerCase()]);u.excludedAutoSameNames=u.excludedAutoSameNames.filter(bt=>!X.has(String(bt||"").trim().toLowerCase()))}s.batchAssignTarget=null,P.isSubgroup&&s.collapsedSections.delete(`gparent:${P.parent}`),s.collapsedSections.delete(`group:${k}`),yt(),U(),M(),Pt(),O(),p?.(k,[...L]),globalThis.toastr?.success?.(L.size>0?`已创建分组「${k}」并加入 ${L.size} 个 User`:`已创建分组「${k}」`);return}if(g&&b){const k=ct();if(!k)return;if(k===b){Pt();return}qe(new Map([[b,k]]));const P=st(k);s.batchAssignTarget=null,yt(),U(),M(),Pt(),O(),p?.(k,[...L]),globalThis.toastr?.success?.(!l.isSubgroup&&P.isSubgroup?`已将「${b}」归入大类「${P.parent}」`:l.isSubgroup&&!P.isSubgroup?`已将「${k}」移出大类，恢复为一级分组`:`已更新分组为「${k}」`);return}if($&&b){const k=ct();if(!k)return;k!==b?qe(new Map([[b,k]])):u.groups.includes(k)||u.groups.push(k);for(const X of m){const bt=ot(X.avatarId),ht=T.has(X.avatarId);L.has(X.avatarId)?zt(bt,k):(k===b||ht)&&re(bt,k)}const P=st(k);s.batchAssignTarget=null,P.isSubgroup&&s.collapsedSections.delete(`gparent:${P.parent}`),s.collapsedSections.delete(`group:${k}`),yt(),U(),M(),Pt(),O(),p?.(k,[...L]),globalThis.toastr?.success?.(`已保存分组「${k}」（共 ${L.size} 人）`);return}if(S&&b){D.disabled=!0;for(const k of m){const P=T.has(k.avatarId),X=L.has(k.avatarId);!P&&X?await Et(k.avatarId,b,{skipRefresh:!0}):P&&!X&&await Kt(k.avatarId,b,{skipRefresh:!0})}s.batchAssignTarget=null,s.collapsedSections.delete(`char:${b}`),yt(),U(),M(),Pt(),O(),p?.(b,[...L]),globalThis.toastr?.success?.(`已更新角色「${b}」绑定的 User（共 ${L.size} 人）`)}}),at(),pt(),requestAnimationFrame(()=>{H&&G?G.focus({preventScroll:!0}):(w||g)&&et?et.focus({preventScroll:!0}):R&&R.focus({preventScroll:!0})})}function qs(t){const e=String(t||"").trim();if(!e)return;const a=tt(),{customGroups:r}=Qt(a),n=new Map;for(const o of r){const l=st(o.name);l.isSubgroup&&n.set(l.parent,(n.get(l.parent)||0)+1)}const i=r.filter(o=>{const l=st(o.name);return l.isSubgroup&&l.parent===e}),c=r.filter(o=>!st(o.name).isSubgroup&&o.name!==e&&!(n.get(o.name)>0)),p=[...i.map(o=>({fullName:o.name,displayName:st(o.name).child,memberCount:o.members.length,wasChild:!0})),...c.map(o=>({fullName:o.name,displayName:o.name,memberCount:o.members.length,wasChild:!1}))],u=new Set(i.map(o=>o.name));let m=document.querySelector("#st_pw_group_member_modal");m||(m=document.createElement("div"),m.id="st_pw_group_member_modal",m.className="st-pw-modal-backdrop st-pw-group-picker-backdrop",document.body.appendChild(m)),Ht(m),m.classList.remove("st-pw-hidden");const b=`编辑大类文件夹「${e}」`;m.innerHTML=`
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
  `;const f=()=>m.classList.add("st-pw-hidden");m.querySelector(".st-pw-gp-close-btn")?.addEventListener("click",f),m.querySelector(".st-pw-gp-cancel-btn")?.addEventListener("click",f);const w=m.querySelector("#st_pw_parent_edit_name"),$=m.querySelector(".st-pw-gp-name-err"),g=m.querySelector(".st-pw-gp-list"),S=m.querySelector(".st-pw-gp-count-num");w?.addEventListener("input",()=>{w.classList.remove("st-pw-input-invalid"),$?.classList.add("st-pw-hidden")}),g?.addEventListener("click",o=>{const l=o.target.closest(".st-pw-gp-item");if(!l)return;const d=l.getAttribute("data-folder-name");if(!d)return;const h=o.target.classList.contains("st-pw-gp-check")?o.target.checked:!u.has(d);o.target.classList.contains("st-pw-gp-check")||o.preventDefault(),h?u.add(d):u.delete(d),l.classList.toggle("is-checked",h);const v=l.querySelector(".st-pw-gp-check");v&&(v.checked=h),S&&(S.textContent=String(u.size))}),m.querySelector(".st-pw-gp-confirm-btn")?.addEventListener("click",()=>{const o=String(w?.value||"").replaceAll("/","·").trim();if(!o){$?.classList.remove("st-pw-hidden"),w?.classList.add("st-pw-input-invalid"),w?.focus(),globalThis.toastr?.warning?.("请填写大类名称");return}const l=new Map;if(o!==e){const d=Y();((d.groups||[]).includes(e)||Object.values(d.profiles||{}).some(h=>nt(h).includes(e)))&&l.set(e,o)}for(const d of p){const h=u.has(d.fullName);if(d.wasChild){const v=h?`${o}/${d.displayName}`:d.displayName;v!==d.fullName&&l.set(d.fullName,v)}else h&&l.set(d.fullName,`${o}/${d.displayName}`)}l.size>0&&qe(l),s.activeFilter===`gparent:${e}`&&(s.activeFilter=u.size>0?`gparent:${o}`:"all"),s.collapsedSections.delete(`gparent:${o}`),yt(),U(),M(),f(),O(),globalThis.toastr?.success?.(`已保存大类「${o}」（共 ${u.size} 个子分组）`)}),requestAnimationFrame(()=>{w?.focus({preventScroll:!0})})}function qt(t,e,a=""){const r=jt(t);return`
    <button type="button" class="st-pw-right-block-toggle" data-block-id="${y(t)}" title="点击折叠或展开此栏（自动记住折叠状态）">
      <i class="fa-solid fa-chevron-${r?"right":"down"} st-pw-folder-arrow"></i>
      <span class="st-pw-block-title">${I(e)}</span>
      ${r&&a?`<span class="st-pw-block-summary-pill">${I(a)}</span>`:""}
    </button>
  `}function Ua(t,e,a=""){const r=Array.isArray(t?.meta?.boundCharacters)?t.meta.boundCharacters:[],n=String(a||"").toLowerCase(),i=[...r].sort((b,f)=>{const w=n&&b.toLowerCase()===n,$=n&&f.toLowerCase()===n;return w!==$?w?-1:1:0}),c=i.length,p=s.expandedBoundCharsForAvatar.has(t.avatarId),u=c>xe&&!p,m=u?i.slice(0,xe):i;return`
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
  `}function ja(t,e=jt("right:stats")){const a=Ut(t.avatarId),r=`${a.charCount}角 · ${a.chatCount}档 · ${Me(a.durationMs)}`;return`
    <div class="st-pw-block ${e?"is-block-collapsed":""}">
      <div class="st-pw-block-header">
        ${qt("right:stats","使用足迹统计",r)}
        <div class="st-pw-inline-header-btns">

          ${!e&&a.byCharacter.length>0?`
                <button type="button" class="menu_button st-pw-mini-btn st-pw-toggle-stats-detail-btn">
                  ${s.showStatsDetail?"收起明细":"角色明细"}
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

            ${s.showStatsDetail&&a.byCharacter.length>0?`
                  <div class="st-pw-compact-rows">
                    ${a.byCharacter.map(n=>`
                          <div class="st-pw-compact-row">
                            <span class="st-pw-row-main-text"><strong>${I(n.charName)}</strong></span>
                            <span class="st-pw-muted" style="font-size:0.8rem;">${n.chatCount} 个档 · ${n.userMsgs+n.aiMsgs} 条消息 · ${I(Ne(n.durationMs))}</span>
                          </div>
                        `).join("")}
                  </div>
                `:""}
          `}
    </div>
  `}function Oa(t,e=jt("right:presets")){const a=t.meta,r=Array.isArray(a.presets)?a.presets:[];return`
    <div class="st-pw-block ${e?"is-block-collapsed":""}">
      <div class="st-pw-block-header">
        ${qt("right:presets",`变体与状态快照 (${r.length})`,`${r.length} 套快照`)}
        ${e?"":`        <div class="st-pw-inline-header-btns">
          <button type="button" class="menu_button st-pw-mini-btn st-pw-save-preset-btn" title="将当前人设描述、主世界书及条目开关、附加书与随身设定保存为一套状态快照">
            + 存快照
          </button>
          <button type="button" class="menu_button st-pw-mini-btn st-pw-clone-variant-btn" title="完整克隆此 User（连带头像、描述、世界书、随身设定、所属角色组/自定义组及快照）">
            <i class="fa-solid fa-copy"></i> 克隆变体
          </button>
        </div>`}
      </div>
      ${e?"":r.length===0?'<div class="st-pw-muted-hint">可保存多套「人设描述 + 主世界书条目开关 + 附加书 + 随身设定」状态快照（如日常态/战斗态/IF线）。</div>':`
              <div class="st-pw-compact-rows">
                ${r.map(n=>{const i=a.activePresetId===n.id,c=Array.isArray(n.extraWorldbooks)?n.extraWorldbooks.filter(b=>b.enabled).length:0,p=Array.isArray(n.traits)?n.traits.filter(b=>b.enabled).length:0,u=n.primaryEntryStates&&typeof n.primaryEntryStates=="object"?Object.values(n.primaryEntryStates).filter(b=>b&&!b.disable).length:null,m=[n.lorebook?`${n.lorebook}${u!==null?`(${u}条开)`:""}`:"无主书"];return c&&m.push(`+${c}书`),p&&m.push(`${p}设定`),m.push(`${String(n.description||"").length}字`),`
                      <div class="st-pw-compact-row ${i?"is-active-preset":""}" data-preset-id="${y(n.id)}">
                        <span class="st-pw-mode-tag ${i?"is-constant":"is-keyword"} st-pw-apply-preset-btn" data-preset-id="${y(n.id)}" title="点击切换到此状态快照">
                          <span class="st-pw-dot"></span>${i?"当前快照":"快照"}
                        </span>
                        <span class="st-pw-row-main-text st-pw-apply-preset-btn" data-preset-id="${y(n.id)}" title="点击切换到此状态快照">
                          <strong>${I(n.name)}</strong>
                          <small class="st-pw-muted"> · ${I(m.join(" · "))}</small>
                        </span>
                        <button type="button" class="menu_button st-pw-mini-btn st-pw-apply-preset-btn" data-preset-id="${y(n.id)}" title="一键恢复此快照的描述、世界书条目开关与随身设定">
                          切换
                        </button>
                        <button type="button" class="menu_button st-pw-mini-btn st-pw-overwrite-preset-btn" data-preset-id="${y(n.id)}" title="用当前最新状态覆盖更新此快照">
                          更新
                        </button>
                        <button type="button" class="menu_button st-pw-mini-btn st-pw-preset-to-variant-btn" data-preset-id="${y(n.id)}" title="将此快照直接派生为一个新的独立 User 人设">
                          派生User
                        </button>
                        <button type="button" class="st-pw-icon-btn st-pw-delete-preset-btn" data-preset-id="${y(n.id)}" title="删除此快照">
                          <i class="fa-solid fa-xmark"></i>
                        </button>
                      </div>
                    `}).join("")}
              </div>
            `}
    </div>
  `}function Ps(t,e,a,r,n,i=!1,c=!1){const p=t.meta,u=['<option value="">— 未绑定 —</option>',...e.map(A=>`<option value="${y(A)}" ${t.lorebook===A?"selected":""}>${I(A)}</option>`)].join(""),m=r&&p.boundCharacters.some(A=>A.toLowerCase()===r.toLowerCase()),b=a.filter(A=>!p.boundCharacters.some(q=>q.toLowerCase()===A.name.toLowerCase())),f=A=>c?!s.wardrobeExpandedBlocks?.has(A):jt(A),w=f("right:binding"),$=f("right:worldbooks"),g=f("right:traits"),S=jt("right:desc"),o=p.extraWorldbooks.filter(A=>A.enabled).length,l=p.traits.filter(A=>A.enabled).length,d=c&&s.wardrobeDraft?.id===t.avatarId?s.wardrobeDraft:null,h=!!d?.noteTab,v=d?.desc??t.description??"",_=d?.note??p.note??"",E=`<section class="st-pw-profile-editor" data-persona="${y(t.avatarId)}">
    <div class="st-pw-profile-editor-top">
      <div class="st-pw-editor-tabs" role="group" aria-label="编辑内容">
        <button type="button" data-st-pw-editor-tab="description" aria-pressed="${!h}">人设描述</button>
        <button type="button" data-st-pw-editor-tab="note" aria-pressed="${h}">私密备注</button>
      </div>
      <button type="button" id="st_pw_save_base_desc_btn" class="menu_button st-pw-mini-btn">保存</button>
    </div>
    <textarea id="st_pw_base_description" class="text_pole" rows="6" aria-label="人设描述" placeholder="发送给 AI 的基础人设描述…" ${h?"hidden":""}>${I(v)}</textarea>
    <textarea id="st_pw_private_note" class="text_pole" rows="6" aria-label="私密备注" placeholder="仅自己可见，不发给 AI…" ${h?"":"hidden"}>${I(_)}</textarea>
  </section>`,T=c?`<button type="button" class="st-pw-change-avatar-btn st-pw-avatar-trigger" data-avatar-id="${y(t.avatarId)}" title="点击更换头像" aria-label="更换头像">`:"",L=i?'<button type="button" class="menu_button st-pw-mini-btn st-pw-avatar-rotation-btn"><i class="fa-solid fa-images" aria-hidden="true"></i> 头像轮换</button>':"";return`
    <div class="st-pw-detail-top">
      <div class="st-pw-detail-user-row">
        ${c?'<div class="st-pw-avatar-stack">':""}${T}<img class="st-pw-detail-avatar b-loaded loaded" src="${y(t.avatarUrl)}" data-real-src="${y(t.avatarUrl)}" data-no-lazy="1" data-loaded="true" data-avatar-id="${y(t.avatarId)}" data-fallback-src="${y(Ot(t.avatarId))}" decoding="async" alt="" />${c?"</button>"+L+"</div>":""}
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
            ${(A=>c?me("更多人设操作",A):A)(`<button type="button" class="menu_button st-pw-mini-btn st-pw-export-persona-btn" data-avatar-id="${y(t.avatarId)}" title="导出这个人设的分享包">
              <i class="fa-solid fa-file-export" aria-hidden="true"></i> 导出人设
            </button>
            <button type="button" class="menu_button st-pw-mini-btn st-pw-delete-persona-btn" data-avatar-id="${y(t.avatarId)}" ${t.isActive||t.avatarId==="user-default.png"||t.avatarId.startsWith("luker_dedicated__")?'disabled title="当前使用中或受保护的人设不可删除"':'title="删除此人设（需确认）"'}>
              <i class="fa-solid fa-trash-can" aria-hidden="true"></i> 删除人设
            </button>`)}
          </div>
          <div class="st-pw-detail-meta-inputs">
            <input type="text" id="st_pw_detail_tags" class="text_pole" placeholder="标签 (逗号分隔)" value="${y(p.tags.join(", "))}" />
          </div>
          ${Na(t,n)}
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
        ${qt("right:worldbooks","世界书绑定",`${t.lorebook?`主:${t.lorebook}`:"未绑主书"}${o?` · +${o}书`:""}`)}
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
                ${e.filter(A=>A!==t.lorebook&&!p.extraWorldbooks.some(q=>q.name===A)).map(A=>`<option value="${y(A)}">${I(A)}</option>`).join("")}
              </select>
              <button type="button" id="st_pw_add_extra_book_btn" class="menu_button">添加</button>
            </div>

            ${p.extraWorldbooks.length>0?`
                  <div class="st-pw-compact-rows">
                    ${p.extraWorldbooks.map((A,q)=>`
                          <div class="st-pw-compact-row ${A.enabled?"":"is-disabled"}" data-idx="${q}">
                            <input type="checkbox" class="st-pw-toggle-extra-book" data-idx="${q}" ${A.enabled?"checked":""} />
                            <span class="st-pw-row-main-text">${I(A.name)}</span>
                            <button type="button" class="menu_button st-pw-mini-btn st-pw-act-popup-book" data-book="${y(A.name)}">条目</button>
                            <button type="button" class="menu_button st-pw-mini-btn st-pw-act-jump-book" data-book="${y(A.name)}">跳转</button>
                            <button type="button" class="st-pw-icon-btn st-pw-remove-extra-book" data-idx="${q}" title="移除"><i class="fa-solid fa-xmark"></i></button>
                          </div>
                        `).join("")}
                  </div>
                `:""}
          `}
    </div>

    <!-- 随身设定 -->
    <div class="st-pw-block ${g?"is-block-collapsed":""}">
      <div class="st-pw-block-header">
        ${qt("right:traits",`随身设定 (${l}/${p.traits.length})`,`${l}/${p.traits.length} 启用`)}
        ${g?"":'<button type="button" id="st_pw_add_trait_btn" class="menu_button st-pw-mini-btn">+ 添加设定</button>'}
      </div>
      ${g?"":p.traits.length===0?'<div class="st-pw-muted-hint">可添加随该 User 独立开关的补充设定片段（支持常驻或关键词触发）。</div>':`
              <div class="st-pw-compact-rows">
                ${p.traits.map((A,q)=>{const W=s.expandedTraitIdx===q,Q=A.triggerMode==="keyword";return`
                      <div class="st-pw-trait-row ${A.enabled?"":"is-disabled"}" data-idx="${q}">
                        <div class="st-pw-compact-row">
                          <input type="checkbox" class="st-pw-trait-enable" data-idx="${q}" ${A.enabled?"checked":""} />
                          <button type="button" class="st-pw-mode-tag ${Q?"is-keyword":"is-constant"} st-pw-trait-toggle-mode" data-idx="${q}" title="点击切换常驻 / 关键词">
                            <span class="st-pw-dot"></span>${Q?"关键词":"常驻"}
                          </button>
                          <span class="st-pw-row-main-text st-pw-trait-expand" data-idx="${q}">
                            ${I(A.title||`设定 #${q+1}`)}
                            ${Q&&A.keywords?`<small class="st-pw-muted"> (${I(A.keywords)})</small>`:""}
                          </span>
                          <button type="button" class="st-pw-icon-btn st-pw-trait-expand" data-idx="${q}">
                            <i class="fa-solid fa-chevron-${W?"up":"down"}"></i>
                          </button>
                          <button type="button" class="st-pw-icon-btn st-pw-trait-delete" data-idx="${q}" title="删除">
                            <i class="fa-solid fa-xmark"></i>
                          </button>
                        </div>
                        ${W?`
                              <div class="st-pw-trait-editor">
                                <div class="st-pw-form-grid">
                                  <input type="text" class="text_pole st-pw-trait-title" data-idx="${q}" placeholder="标题" value="${y(A.title)}" />
                                  <input type="text" class="text_pole st-pw-trait-keywords" data-idx="${q}" placeholder="触发关键词（逗号分隔，仅关键词模式生效）" value="${y(A.keywords||"")}" />
                                </div>
                                <textarea class="text_pole st-pw-trait-content" data-idx="${q}" rows="4" placeholder="设定内容…">${I(A.content||"")}</textarea>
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
        ${qt("right:binding","绑定角色卡",`已绑 ${p.boundCharacters.length} 卡`)}
        ${r&&!m&&(!c||!w)?`<button type="button" id="st_pw_bind_current_char_btn" class="menu_button st-pw-mini-btn" data-char="${y(r)}">+ 绑到当前角色「${I(r)}」</button>`:""}
      </div>
      ${w?"":Ua(t,b,r)}
    </div>

    <!-- 变体克隆 & 状态快照预设 -->
    ${Oa(t,f("right:presets"))}

    <!-- 使用足迹统计 -->
    ${ja(t,f("right:stats"))}

    <!-- 独立衣柜保留原版描述编辑器 -->
    ${c?"":`<div class="st-pw-block ${S?"is-block-collapsed":""}">
      <div class="st-pw-block-header">
        ${qt("right:desc","人设描述 & 备注",`描述 ${(t.description||"").length} 字`)}
        ${S?"":'<button type="button" id="st_pw_save_base_desc_btn" class="menu_button st-pw-mini-btn">保存描述</button>'}
      </div>
      ${S?"":`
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
  `}function Ms(t){if(s.editorResizeObserver?.disconnect(),s.editorResizeObserver=null,!t.closest(".stn-wardrobe-resizable")||!window.matchMedia("(min-width: 1001px) and (pointer: fine)").matches)return;const e=t.querySelector("#st_pw_base_description"),a=t.querySelector(".st-pw-detail-pane");if(!e||!a)return;let r=e.style.height;s.editorResizeObserver=new MutationObserver(()=>{const n=e.style.height;if(n===r)return;const i=parseFloat(r)||0;if(r=n,!(parseFloat(n)>i)||!e.isConnected)return;const c=Math.ceil(e.getBoundingClientRect().bottom-a.getBoundingClientRect().bottom+12);c>0&&e.dispatchEvent(new CustomEvent("stm:wardrobe-editor-grow",{bubbles:!0,detail:c}))}),s.editorResizeObserver.observe(e,{attributes:!0,attributeFilter:["style"]})}function Xe(t,e,a){const r=Y(),n=()=>{Ct({forceRight:!0}),At({force:!0})};t.querySelector(".st-pw-detail-back")?.addEventListener("click",()=>{s.wardrobeDetailPage=!1,s.wardrobeDraft&&s.wardrobeDraft.desc===e?.description&&s.wardrobeDraft.note===(e?.meta.note||"")&&(s.wardrobeDraft=null),At({force:!0}),s.wardrobeListScrollers?.forEach(([o,l])=>{o.isConnected&&(o.scrollTop=l)}),t.querySelector(".st-pw-sidebar")?.focus({preventScroll:!0})}),t.querySelectorAll(".st-pw-open-reorder").forEach(o=>{o.addEventListener("click",()=>{s.wardrobeReorderParent=o.dataset.orderParent||"",At({force:!0}),t.querySelector(".st-pw-finish-reorder")?.focus({preventScroll:!0})})}),t.querySelector(".st-pw-finish-reorder")?.addEventListener("click",()=>{s.wardrobeReorderParent=null,At({force:!0})});const i=t.querySelector(".st-pw-column-resize");if(i){const o=i.parentElement,l=o.querySelector(".st-pw-sidebar"),d=h=>{s.desktopSidebarWidth=Math.round(Math.max(260,Math.min(o.clientWidth-410,h))),o.style.setProperty("--st-pw-sidebar-w",`${s.desktopSidebarWidth}px`)};i.addEventListener("pointerdown",h=>{h.button===0&&(h.preventDefault(),i.setPointerCapture(h.pointerId))}),i.addEventListener("pointermove",h=>{i.hasPointerCapture(h.pointerId)&&d(h.clientX-o.getBoundingClientRect().left)}),i.addEventListener("keydown",h=>{["ArrowLeft","ArrowRight"].includes(h.key)&&(h.preventDefault(),d(l.clientWidth+(h.key==="ArrowRight"?24:-24)))})}t.querySelector(".st-pw-close-wardrobe-btn")?.addEventListener("click",()=>{t.classList.add("st-pw-hidden")}),t.querySelectorAll(".st-pw-do-self-update-btn").forEach(o=>{o.addEventListener("click",async l=>{l.stopPropagation(),await Gs()})}),t.querySelectorAll(".st-pw-dismiss-update-btn").forEach(o=>{o.addEventListener("click",l=>{l.stopPropagation(),s.updateDismissedThisSession=!0,U(),n()})}),t.querySelectorAll(".st-pw-manual-check-update-btn").forEach(o=>{o.addEventListener("click",async l=>{l.stopPropagation(),await Bs({manual:!0})})}),t.querySelector(".st-pw-refresh-host-btn")?.addEventListener("click",async()=>{await ft(),await Ge({manual:!0})}),t.querySelector(".st-pw-modal-create-btn")?.addEventListener("click",()=>{document.querySelector("#create_dummy_persona")?.click()}),t.querySelector(".st-pw-modal-upload-btn")?.addEventListener("click",async()=>{await Ve({targetAvatarId:""})}),t.querySelectorAll(".st-pw-sort-select").forEach(o=>{o.addEventListener("change",l=>{r.sortBy=l.target.value||"default",l.target.blur?.(),M(),U(),n()})}),t.querySelectorAll(".st-pw-view-seg-btn[data-view-mode]").forEach(o=>{o.addEventListener("click",l=>{l.stopPropagation();const d=o.getAttribute("data-view-mode")||"standard";r.viewMode!==d&&(r.viewMode=d,M(),U(),n())})});const c=()=>{const{characterGroups:o,customGroups:l}=Qt(a||tt()),d=Gt(l),h=[];for(const v of o)h.push(v.id);for(const v of l)h.push(v.id);for(const v of d)v.kind==="parent"&&h.push(v.sectionId);return h.push("other_chars_archive","multi_char_general","ungrouped"),h};t.querySelectorAll(".st-pw-toggle-samename-btn").forEach(o=>{o.addEventListener("click",l=>{l.stopPropagation(),r.autoGroupSameName=!r.autoGroupSameName,r.autoGroupSameName&&(r.excludedAutoSameNames=[]);const d=document.querySelector("#st_pw_auto_group_samename");d&&(d.checked=!!r.autoGroupSameName),M(),U(),n();const h=_e(a||tt());r.autoGroupSameName?globalThis.toastr?.success?.(h.length>0?`已开启「同名自动成组」：已自动将 ${h.length} 组同名 User 归入对应分组`:"已开启「同名自动成组」（当存在 ≥2 个同名 User 时将自动归为一组）"):globalThis.toastr?.info?.("已关闭「同名自动成组」（已手动保存的自定义分组仍保留）")})});const p=t.querySelector(".st-pw-fold-all-btn");if(p){const o=!!t.querySelector(".st-pw-folder-toggle > .fa-chevron-down"),l=!!t.querySelector(".st-pw-folder-toggle"),d=p.querySelector("span")||p;d.textContent=o?"全部收起":"全部展开",p.disabled=!l||!!String(s.searchQuery||"").trim(),p.addEventListener("click",h=>{h.stopPropagation();for(const v of c())o?s.collapsedSections.add(v):s.collapsedSections.delete(v);yt(),U(),n()})}t.querySelectorAll(".st-pw-sync-cloud-avatars-btn").forEach(o=>{o.addEventListener("click",async l=>{l.stopPropagation(),await ft(),await Ge({manual:!0})})}),t.querySelectorAll(".st-pw-action-menu").forEach(o=>{if(o.classList.contains("st-pw-quiet-menu")){const l=o.querySelector("summary"),d=o.querySelector(".st-pw-action-menu-items");d&&typeof d.showPopover=="function"&&(d.popover="auto",d.addEventListener("toggle",h=>{h.newState==="closed"&&o.open&&(o.open=!1)}),o.addEventListener("toggle",()=>{if(!o.isConnected)return;if(!o.open){d.matches(":popover-open")&&d.hidePopover();return}d.showPopover();const h=l.getBoundingClientRect(),v=t.querySelector(".st-pw-wardrobe-dialog").getBoundingClientRect(),_=Math.max(8,v.left+6),E=Math.min(window.innerWidth-8,v.right-6);d.style.maxWidth=Math.max(100,E-_)+"px";const T=window.innerHeight-h.bottom-10,L=h.top-10,A=T<d.scrollHeight&&L>T;d.style.maxHeight=Math.max(48,A?L:T)+"px";const q=d.getBoundingClientRect();d.style.left=Math.max(_,Math.min(E-q.width,h.right-q.width))+"px",d.style.top=(A?Math.max(6,h.top-q.height-4):h.bottom+4)+"px"}))}o.addEventListener("focusout",l=>{l.relatedTarget&&!o.contains(l.relatedTarget)&&(o.open=!1)}),o.addEventListener("click",l=>{l.target.closest("button:not(:disabled)")&&(o.open=!1)}),o.addEventListener("keydown",l=>{l.key!=="Escape"||!o.open||(l.preventDefault(),o.open=!1,o.querySelector("summary")?.focus())})}),t.querySelectorAll(".st-pw-scan-history-btn").forEach(o=>{o.addEventListener("click",async l=>{l.stopPropagation();const d=o.closest("details");d&&(d.open=!1),await va()})});const u=t.querySelector(".st-pw-rename-persona-btn");e&&u&&u.addEventListener("click",async()=>{u.disabled=!0;try{const o=(await ae("重命名人设",e.name))?.trim();if(!o||o===e.name)return;await Ka(e.avatarId,o),aa("success","已重命名人设")}catch(o){aa("error",o instanceof Error?o.message:"人设改名失败，请重试。")}finally{u.disabled=!1,O()}}),t.querySelectorAll(".st-pw-delete-persona-btn").forEach(o=>{o.addEventListener("click",async()=>{const l=o.getAttribute("data-avatar-id");l&&await ka(l)})}),t.querySelectorAll(".st-pw-export-persona-btn").forEach(o=>{o.addEventListener("click",async l=>{l.stopPropagation();const d=o.getAttribute("data-avatar-id")||e?.avatarId||"";d&&await Ye([d])})}),t.querySelectorAll(".st-pw-import-share-pack-btn").forEach(o=>{o.addEventListener("click",l=>{l.stopPropagation(),Cs()})}),t.querySelectorAll(".st-pw-right-block-toggle").forEach(o=>{o.addEventListener("click",l=>{l.stopPropagation();const d=o.getAttribute("data-block-id");if(d){if(t.classList.contains("stm-embedded-wardrobe")){const h=s.wardrobeExpandedBlocks??=new Set;h.has(d)?h.delete(d):h.add(d)}else ls(d);n()}})}),t.querySelectorAll(".st-pw-toggle-all-bound-chars").forEach(o=>{o.addEventListener("click",l=>{l.stopPropagation();const d=o.getAttribute("data-avatar-id")||e?.avatarId||"";d&&(s.expandedBoundCharsForAvatar.has(d)?s.expandedBoundCharsForAvatar.delete(d):s.expandedBoundCharsForAvatar.add(d),U(),n())})}),t.querySelectorAll(".st-pw-clear-persona-chars-btn").forEach(o=>{o.addEventListener("click",async l=>{l.stopPropagation();const d=o.getAttribute("data-avatar-id")||e?.avatarId||"";d&&await vs(d)})}),t.querySelectorAll(".st-pw-change-avatar-btn").forEach(o=>{o.addEventListener("click",async l=>{l.stopPropagation();const d=o.getAttribute("data-avatar-id")||e?.avatarId||"";d&&await Ve({targetAvatarId:d})})}),t.querySelector(".st-pw-preview-active-prompt-btn")?.addEventListener("click",async()=>{await Ns()});const m=t.querySelector("#st_pw_search_input");let b=!1;const f=o=>{const l=o.selectionStart;At({force:!0});const d=t.querySelector("#st_pw_search_input");d&&(d.focus({preventScroll:!0}),typeof l=="number"&&d.setSelectionRange(l,l))};if(m?.addEventListener("compositionstart",()=>{b=!0}),m?.addEventListener("compositionend",o=>{b=!1,s.searchQuery=o.target.value,f(o.target)}),m?.addEventListener("input",o=>{s.searchQuery=o.target.value,!(b||o.isComposing)&&f(o.target)}),t.querySelectorAll(".st-pw-filter-pill[data-filter]").forEach(o=>{o.addEventListener("click",()=>{s.activeFilter=o.getAttribute("data-filter")||"all",n()})}),t.querySelectorAll(".st-pw-char-filter-select").forEach(o=>{o.addEventListener("change",l=>{s.activeFilter=l.target.value||"all",l.target.blur?.(),n()})}),t.querySelectorAll(".st-pw-folder-toggle").forEach(o=>{o.addEventListener("click",()=>{const l=o.getAttribute("data-section-id");l&&(s.collapsedSections.has(l)?s.collapsedSections.delete(l):s.collapsedSections.add(l),yt(),n())})}),t.querySelector("#st_pw_create_char_group_select, #st_pw_inline_char_group_select")?.addEventListener("change",o=>{const l=o.target.value;o.target.value="",l&&Tt({mode:"edit_character",targetName:l,preselectedIds:e?[e.avatarId]:[]})}),t.querySelectorAll(".st-pw-open-batch-char").forEach(o=>{o.addEventListener("click",l=>{l.stopPropagation();const d=o.getAttribute("data-char-name");d&&Tt({mode:"edit_character",targetName:d})})}),t.querySelectorAll(".st-pw-open-batch-group").forEach(o=>{o.addEventListener("click",l=>{l.stopPropagation();const d=o.getAttribute("data-group-name");d&&Tt({mode:"edit_group",targetName:d})})}),t.querySelectorAll(".st-pw-close-batch").forEach(o=>{o.addEventListener("click",()=>{s.batchAssignTarget=null,n()})}),t.querySelectorAll(".st-pw-batch-check").forEach(o=>{o.addEventListener("change",l=>{const d=l.target.getAttribute("data-target-type"),h=l.target.getAttribute("data-target-name"),v=l.target.getAttribute("data-avatar-id");if(!(!h||!v)){if(d==="character")l.target.checked?Et(v,h):Kt(v,h);else if(d==="group"){const _=ot(v);l.target.checked?zt(_,h):re(_,h),M(),n()}}})}),t.querySelector(".st-pw-add-group-btn, .st-pw-inline-add-group-btn")?.addEventListener("click",()=>{Tt({mode:"create_group"})}),t.querySelectorAll(".st-pw-add-subgroup-btn").forEach(o=>{o.addEventListener("click",l=>{l.stopPropagation();const d=o.getAttribute("data-parent-name")||"";Tt({mode:"create_group",presetParent:d})})}),t.querySelectorAll(".st-pw-move-parent-group-btn").forEach(o=>{o.addEventListener("click",l=>{l.stopPropagation();const d=o.getAttribute("data-parent-name"),h=o.getAttribute("data-move-dir");d&&h&&fa(d,l.shiftKey&&h==="up"?"top":h)})}),t.querySelectorAll(".st-pw-rename-parent-group-btn").forEach(o=>{o.addEventListener("click",l=>{l.stopPropagation();const d=o.getAttribute("data-parent-name");d&&qs(d)})}),t.querySelectorAll(".st-pw-delete-parent-group-btn").forEach(o=>{o.addEventListener("click",async l=>{l.stopPropagation();const d=o.getAttribute("data-parent-name");if(!d||!await St(`删除大类文件夹「${d}」`,`将移除「${d}」及其下属全部子分组，组内 User 本身不会被删除（所属的其他分组不受影响）。`))return;const h=v=>st(v).parent===d;r.groups=(r.groups||[]).filter(v=>!h(v));for(const v of Object.values(r.profiles)){if(!v)continue;const _=nt(v);_.some(h)&&Ft(v,_.filter(E=>!h(E)))}(s.activeFilter===`gparent:${d}`||s.activeFilter===`group:${d}`||s.activeFilter.startsWith(`group:${d}/`))&&(s.activeFilter="all"),U(),M(),n()})}),t.querySelectorAll(".st-pw-move-group-btn").forEach(o=>{o.addEventListener("click",l=>{l.stopPropagation();const d=o.getAttribute("data-group-name"),h=o.getAttribute("data-move-dir");d&&h&&cs(d,l.shiftKey&&h==="up"?"top":h)})}),t.querySelectorAll(".st-pw-rename-group-btn").forEach(o=>{o.addEventListener("click",l=>{l.stopPropagation();const d=o.getAttribute("data-group-name");d&&Tt({mode:"edit_group_meta",targetName:d})})}),t.querySelectorAll(".st-pw-delete-group-btn").forEach(o=>{o.addEventListener("click",async l=>{l.stopPropagation();const d=o.getAttribute("data-group-name");if(d&&await St(`删除自定义分组「${d}」`,"组内 User 本身不会被删除，仅从该分组移出（其他所属分组不受影响）。")){r.groups=r.groups.filter(h=>h!==d);for(const h of Object.values(r.profiles))h&&re(h,d);if(r.autoGroupSameName){Array.isArray(r.excludedAutoSameNames)||(r.excludedAutoSameNames=[]);const h=st(d);for(const v of[d.toLowerCase(),(h.child||h.fullName).toLowerCase()])v&&!r.excludedAutoSameNames.includes(v)&&r.excludedAutoSameNames.push(v)}s.activeFilter===`group:${d}`&&(s.activeFilter="all"),U(),M(),n()}})}),t.querySelectorAll(".st-pw-toggle-multi-btn").forEach(o=>{o.addEventListener("click",l=>{l.stopPropagation(),s.multiSelectMode=!s.multiSelectMode,s.multiSelectMode||(s.multiSelectedIds.clear(),s.lastMultiClickedAvatarId=""),U(),n()})}),t.querySelectorAll(".st-pw-multi-exit").forEach(o=>{o.addEventListener("click",l=>{l.stopPropagation(),s.multiSelectMode=!1,s.multiSelectedIds.clear(),s.lastMultiClickedAvatarId="",U(),n()})}),t.querySelectorAll(".st-pw-multi-select-visible").forEach(o=>{o.addEventListener("click",l=>{l.stopPropagation(),t.querySelectorAll(".st-pw-persona-list .st-pw-persona-item[data-avatar-id]").forEach(d=>{const h=d.getAttribute("data-avatar-id");h&&s.multiSelectedIds.add(h)}),de()})}),t.querySelectorAll(".st-pw-multi-invert-visible").forEach(o=>{o.addEventListener("click",l=>{l.stopPropagation();const d=new Set;t.querySelectorAll(".st-pw-persona-list .st-pw-persona-item[data-avatar-id]").forEach(h=>{const v=h.getAttribute("data-avatar-id");!v||d.has(v)||(d.add(v),s.multiSelectedIds.has(v)?s.multiSelectedIds.delete(v):s.multiSelectedIds.add(v))}),de()})}),t.querySelectorAll(".st-pw-multi-clear").forEach(o=>{o.addEventListener("click",l=>{l.stopPropagation(),s.multiSelectedIds.clear(),s.lastMultiClickedAvatarId="",de()})}),t.querySelectorAll(".st-pw-multi-select-section").forEach(o=>{o.addEventListener("click",l=>{l.stopPropagation();const d=o.closest(".st-pw-folder-section");if(!d)return;const h=Array.from(d.querySelectorAll(".st-pw-persona-item[data-avatar-id]")).map(_=>_.getAttribute("data-avatar-id")).filter(Boolean);if(h.length===0)return;const v=h.every(_=>s.multiSelectedIds.has(_));for(const _ of h)v?s.multiSelectedIds.delete(_):s.multiSelectedIds.add(_);de()})}),t.querySelectorAll(".st-pw-multi-group-select").forEach(o=>{o.addEventListener("change",async l=>{const d=l.target.value;l.target.value="",l.target.blur?.(),d&&await ws(d)})}),t.querySelectorAll(".st-pw-multi-char-select").forEach(o=>{o.addEventListener("change",async l=>{const d=l.target.value;l.target.value="",l.target.blur?.(),d&&await gs(d)})}),t.querySelectorAll(".st-pw-multi-book-select").forEach(o=>{o.addEventListener("change",async l=>{const d=l.target.value;l.target.value="",l.target.blur?.(),d&&await ys(d)})}),t.querySelectorAll(".st-pw-multi-fav-on").forEach(o=>{o.addEventListener("click",l=>{l.stopPropagation(),Sa(!0)})}),t.querySelectorAll(".st-pw-multi-fav-off").forEach(o=>{o.addEventListener("click",l=>{l.stopPropagation(),Sa(!1)})}),t.querySelectorAll(".st-pw-multi-export").forEach(o=>{o.addEventListener("click",async l=>{l.stopPropagation();const d=Yt();d.length>0&&await Ye(d)})}),t.querySelectorAll(".st-pw-multi-delete").forEach(o=>{o.addEventListener("click",async l=>{l.stopPropagation(),await ka()})}),t.querySelectorAll(".st-pw-persona-item").forEach(o=>{o.addEventListener("click",l=>{if(l.target.closest(".st-pw-fav-btn")||l.target.closest(".st-pw-use-persona-btn"))return;const d=o.getAttribute("data-avatar-id");if(d){if(s.multiSelectMode){const h=!s.multiSelectedIds.has(d);if(l.shiftKey&&s.lastMultiClickedAvatarId&&s.lastMultiClickedAvatarId!==d){const v=Array.from(t.querySelectorAll(".st-pw-persona-list .st-pw-persona-item[data-avatar-id]")),_=v.findIndex(T=>T.getAttribute("data-avatar-id")===s.lastMultiClickedAvatarId),E=v.findIndex(T=>T.getAttribute("data-avatar-id")===d);if(_!==-1&&E!==-1){const[T,L]=_<E?[_,E]:[E,_];for(let A=T;A<=L;A++){const q=v[A].getAttribute("data-avatar-id");q&&(h?s.multiSelectedIds.add(q):s.multiSelectedIds.delete(q))}}}h?s.multiSelectedIds.add(d):s.multiSelectedIds.delete(d),s.lastMultiClickedAvatarId=d,de();return}if(t.id==="stm_pw_wardrobe_modal"){if(t.classList.contains("stm-embedded-wardrobe")){s.wardrobeDetailPage=!0,s.wardrobeListRow=d,s.wardrobeListScrollers=[];for(let v=t.parentElement;v&&v!==document.body;v=v.parentElement)/(auto|scroll)/.test(getComputedStyle(v).overflowY)&&s.wardrobeListScrollers.push([v,v.scrollTop])}s.selectedAvatarId=d,s.expandedTraitIdx=null,s.savedModalDetailScrollTop=0,t.querySelector(".st-pw-detail-pane")&&(t.querySelector(".st-pw-detail-pane").scrollTop=0),At({force:!0});const h=t.querySelector(".st-pw-detail-back");h?.getClientRects().length&&(s.wardrobeListScrollers.forEach(([v])=>{v.scrollTop=0}),h.focus({preventScroll:!0}))}}})}),t.querySelectorAll(".st-pw-fav-btn").forEach(o=>{o.addEventListener("click",l=>{l.stopPropagation();const d=o.getAttribute("data-avatar-id");if(!d)return;const h=ot(d);h.favorite=!h.favorite,M(),n()})}),t.querySelectorAll(".st-pw-use-persona-btn, .st-pw-detail-switch-btn").forEach(o=>{o.addEventListener("click",async l=>{l.stopPropagation();const d=o.getAttribute("data-avatar-id");d&&(s.selectedAvatarId=d,await pe(d))})}),t.querySelectorAll(".st-pw-act-jump-book").forEach(o=>{o.addEventListener("click",()=>{const l=o.getAttribute("data-book");Ae(l,{fromWardrobeModal:!0})})}),t.querySelectorAll(".st-pw-act-popup-book").forEach(o=>{o.addEventListener("click",()=>{const l=o.getAttribute("data-book");Ls(l)})}),!e)return;const w=e.meta;t.querySelector("#st_pw_detail_group")?.addEventListener("change",async o=>{const l=o.target,d=l.value;if(l.value="",!!d){if(d==="__new__"){Tt({mode:"create_group",preselectedIds:[e.avatarId]});return}else if(d==="__clear_all__")Ft(w,[]);else{const h=d.replace(/^add:/,"").trim();if(!h)return;r.groups.includes(h)||r.groups.push(h),zt(w,h)}U(),M(),n()}}),t.querySelectorAll(".st-pw-group-chip-remove").forEach(o=>{o.addEventListener("click",l=>{l.stopPropagation();const d=o.getAttribute("data-group");d&&(re(w,d),U(),M(),n())})}),t.querySelectorAll(".st-pw-group-chip-jump").forEach(o=>{o.addEventListener("click",()=>{const l=o.getAttribute("data-group");l&&(s.activeFilter=`group:${l}`,s.collapsedSections.delete(`group:${l}`),yt(),n())})}),t.querySelector("#st_pw_detail_tags")?.addEventListener("change",o=>{w.tags=o.target.value.split(/[,，]/).map(l=>l.trim()).filter(Boolean),M(),n()}),t.querySelector("#st_pw_bind_current_char_btn")?.addEventListener("click",async o=>{const l=o.currentTarget.getAttribute("data-char");l&&await Et(e.avatarId,l)}),t.querySelector("#st_pw_bind_char_select")?.addEventListener("change",async o=>{const l=o.target;let d=l.value;d&&(d==="__custom__"&&(d=await ae("手动输入角色卡名称","",{placeholder:"输入要绑定的角色卡名称…"})||""),d.trim()?await Et(e.avatarId,d.trim()):l.value="")}),t.querySelectorAll(".st-pw-chip-remove").forEach(o=>{o.addEventListener("click",()=>{const l=o.getAttribute("data-char");l&&Kt(e.avatarId,l)})}),t.querySelectorAll(".st-pw-char-chip-jump").forEach(o=>{o.addEventListener("click",()=>{const l=o.getAttribute("data-char");l&&(s.activeFilter=`char:${l}`,n())})}),t.querySelector("#st_pw_primary_book_select")?.addEventListener("change",o=>{const l=o.target.value;Se(e.avatarId,{lorebook:l})}),t.querySelector("#st_pw_add_extra_book_btn")?.addEventListener("click",()=>{const o=t.querySelector("#st_pw_add_extra_book_select")?.value?.trim();o&&(w.extraWorldbooks.some(l=>l.name===o)||(w.extraWorldbooks.push({name:o,enabled:!0}),M(),n()))}),t.querySelectorAll(".st-pw-toggle-extra-book").forEach(o=>{o.addEventListener("change",l=>{const d=Number(l.target.getAttribute("data-idx"));w.extraWorldbooks[d]&&(w.extraWorldbooks[d].enabled=l.target.checked,M(),n())})}),t.querySelectorAll(".st-pw-remove-extra-book").forEach(o=>{o.addEventListener("click",()=>{const l=Number(o.getAttribute("data-idx"));w.extraWorldbooks.splice(l,1),M(),n()})}),t.querySelector("#st_pw_add_trait_btn")?.addEventListener("click",()=>{w.traits.push({id:`trait_${Date.now()}`,title:`设定 #${w.traits.length+1}`,content:"",enabled:!0,triggerMode:"always",keywords:""}),s.expandedTraitIdx=w.traits.length-1,M(),n()}),t.querySelectorAll(".st-pw-trait-enable").forEach(o=>{o.addEventListener("change",l=>{const d=Number(l.target.getAttribute("data-idx"));w.traits[d]&&(w.traits[d].enabled=l.target.checked,M(),n())})}),t.querySelectorAll(".st-pw-trait-toggle-mode").forEach(o=>{o.addEventListener("click",()=>{const l=Number(o.getAttribute("data-idx"));w.traits[l]&&(w.traits[l].triggerMode=w.traits[l].triggerMode==="keyword"?"always":"keyword",s.expandedTraitIdx=l,M(),n())})}),t.querySelectorAll(".st-pw-trait-expand").forEach(o=>{o.addEventListener("click",()=>{const l=Number(o.getAttribute("data-idx"));s.expandedTraitIdx=s.expandedTraitIdx===l?null:l,n()})}),t.querySelectorAll(".st-pw-trait-title").forEach(o=>{o.addEventListener("change",l=>{const d=Number(l.target.getAttribute("data-idx"));w.traits[d]&&(w.traits[d].title=l.target.value.trim(),M(),n())})}),t.querySelectorAll(".st-pw-trait-keywords").forEach(o=>{o.addEventListener("change",l=>{const d=Number(l.target.getAttribute("data-idx"));w.traits[d]&&(w.traits[d].keywords=l.target.value,M())})}),t.querySelectorAll(".st-pw-trait-content").forEach(o=>{o.addEventListener("change",l=>{const d=Number(l.target.getAttribute("data-idx"));w.traits[d]&&(w.traits[d].content=l.target.value,M())})}),t.querySelectorAll(".st-pw-trait-delete").forEach(o=>{o.addEventListener("click",()=>{const l=Number(o.getAttribute("data-idx"));w.traits.splice(l,1),s.expandedTraitIdx===l&&(s.expandedTraitIdx=null),M(),n()})});const $=t.querySelector(".st-pw-profile-editor"),g=t.querySelector("#st_pw_base_description"),S=t.querySelector("#st_pw_private_note");if($&&g&&S){const o=()=>{s.wardrobeDraft={id:e.avatarId,noteTab:g.hidden,desc:g.value,note:S.value}};$.querySelectorAll("[data-st-pw-editor-tab]").forEach(l=>{l.addEventListener("click",()=>{const d=l.dataset.stPwEditorTab==="note";g.hidden=d,S.hidden=!d,$.querySelectorAll("[data-st-pw-editor-tab]").forEach(h=>{h.setAttribute("aria-pressed",String(h===l))}),o()})}),g.addEventListener("input",o),S.addEventListener("input",o)}t.querySelector("#st_pw_save_base_desc_btn")?.addEventListener("click",async o=>{const l=t.querySelector("#st_pw_base_description")?.value??"",d=t.querySelector("#st_pw_private_note")?.value??"",h=o.currentTarget;h.disabled=!0;try{if(!await Se(e.avatarId,{description:l})){globalThis.toastr?.error?.("人设描述未保存，请重试");return}w.note=d,M(),globalThis.toastr?.success?.("已保存")}finally{h.disabled=!1}}),$||t.querySelector("#st_pw_private_note")?.addEventListener("change",o=>{w.note=o.target.value,M()}),t.querySelector(".st-pw-save-preset-btn")?.addEventListener("click",async()=>{const o=`状态 #${(w.presets?.length||0)+1}`,l=await ae("保存状态快照预设",o,{subtitle:"例如：日常态 / 战斗态 / IF线"});if(!l||!l.trim())return;const d=await Aa(e,l.trim());d&&(w.presets.push(d),w.activePresetId=d.id,M(),n(),globalThis.toastr?.success?.(`已保存状态快照「${d.name}」`))}),t.querySelector(".st-pw-clone-variant-btn")?.addEventListener("click",async()=>{await Ke(e)}),t.querySelectorAll(".st-pw-apply-preset-btn").forEach(o=>{o.addEventListener("click",async l=>{l.stopPropagation();const d=o.getAttribute("data-preset-id");d&&await ke(e,d)})}),t.querySelectorAll(".st-pw-overwrite-preset-btn").forEach(o=>{o.addEventListener("click",async l=>{l.stopPropagation();const d=o.getAttribute("data-preset-id"),h=w.presets.findIndex(E=>E.id===d);if(h===-1)return;const v=w.presets[h],_=await Aa(e,v.name,v.id);_&&(w.presets[h]=_,w.activePresetId=_.id,M(),n(),globalThis.toastr?.success?.(`已用当前状态更新快照「${_.name}」`))})}),t.querySelectorAll(".st-pw-preset-to-variant-btn").forEach(o=>{o.addEventListener("click",async l=>{l.stopPropagation();const d=o.getAttribute("data-preset-id"),h=w.presets.find(v=>v.id===d);h&&await Ke(e,{fromPreset:h})})}),t.querySelectorAll(".st-pw-delete-preset-btn").forEach(o=>{o.addEventListener("click",async l=>{l.stopPropagation();const d=o.getAttribute("data-preset-id"),h=w.presets.find(v=>v.id===d);h&&await St("删除状态快照",`确定删除状态快照「${h.name}」吗？`)&&(w.presets=w.presets.filter(v=>v.id!==d),w.activePresetId===d&&(w.activePresetId=""),M(),n())})}),t.querySelectorAll(".st-pw-toggle-stats-detail-btn").forEach(o=>{o.addEventListener("click",l=>{l.stopPropagation(),s.showStatsDetail=!s.showStatsDetail,n()})}),t.querySelectorAll(".st-pw-reset-user-stats-btn").forEach(o=>{o.addEventListener("click",async l=>{l.stopPropagation(),await St("清空使用统计记录",`确定清空「${e.name}」的使用统计记录吗？`)&&(w.usageStats={chats:{},extraLiveMs:0},M(),n())})})}async function Ns(){const t=tt().find(i=>i.isActive);let e=[];try{e=V().chat||[]}catch{}const{blocks:a,summary:r}=await Ea(e);let n=document.querySelector("#st_pw_preview_modal");n||(n=document.createElement("div"),n.id="st_pw_preview_modal",n.className="st-pw-modal-backdrop",document.body.appendChild(n)),Ht(n),n.classList.remove("st-pw-hidden"),n.innerHTML=`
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
          <div class="st-pw-block-title">本轮命中的附加书与随身设定 (${r.length})</div>
          ${r.length===0?'<div class="st-pw-muted">无额外命中项</div>':`
                <ul class="st-pw-hit-list">
                  ${r.map(i=>`<li><strong>${I(i.book?`[${i.book}] ${i.title}`:i.title)}</strong> <span class="st-pw-muted">(${I(i.reason)})</span></li>`).join("")}
                </ul>
                <pre class="st-pw-code-preview">${I(a.join(`

`))}</pre>
              `}
        </div>
      </div>
    </div>
  `,n.querySelector(".st-pw-close-preview-btn")?.addEventListener("click",()=>{n.classList.add("st-pw-hidden")})}function Ra(t,e,a,r,n,i,c=!1){const p=Y().sortBy||"default";if(s.activeFilter==="fav"){const o=lt(t.filter(l=>l.meta.favorite&&mt(l,i)),p);return o.length?`<div class="st-pw-flat-list-body">${o.map(l=>kt(l,e)).join("")}</div>`:'<div class="st-pw-empty-state">暂无收藏的 User</div>'}if(s.activeFilter==="global"){const o=lt(t.filter(l=>!l.isLukerCharacterOnly&&mt(l,i)),p);return o.length?`<div class="st-pw-flat-list-body">${o.map(l=>kt(l,e)).join("")}</div>`:'<div class="st-pw-empty-state">无匹配的全局人设</div>'}if(s.activeFilter==="dedicated"){const o=lt(t.filter(l=>l.isLukerCharacterOnly&&mt(l,i)),p);return o.length?`<div class="st-pw-flat-list-body">${o.map(l=>kt(l,e)).join("")}</div>`:'<div class="st-pw-empty-state">无匹配的卡内专属人设</div>'}if(s.activeFilter==="chatted"){const o=lt(t.filter(l=>{const d=Ut(l.avatarId);return(d.chatCount>0||d.durationMs>0)&&mt(l,i)}),p);return o.length?`<div class="st-pw-flat-list-body">${o.map(l=>kt(l,e)).join("")}</div>`:'<div class="st-pw-empty-state">暂无有聊天记录的 User，可在左侧列表工具点「扫描统计」回溯</div>'}const u=[],m=new Map;for(const o of a)if(!o.isCurrentChar&&o.members.length===1){const l=o.members[0].avatarId;m.set(l,(m.get(l)||0)+1)}const b=new Map,f=(o,{isNested:l=!1}={})=>{const d=s.batchAssignTarget?.type==="character"&&s.batchAssignTarget?.name.toLowerCase()===o.name.toLowerCase(),h=lt(o.members.filter(_=>mt(_,i)),p);if(i&&h.length===0)return"";const v=!i&&s.collapsedSections.has(o.id);return`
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
            ${s.multiSelectMode&&!v&&h.length>0?'<button type="button" class="st-pw-link-btn st-pw-multi-select-section" title="全选或取消本组所有可见人设">全选本组</button>':""}
            <button type="button" class="st-pw-icon-btn st-pw-open-batch-char" data-char-name="${y(o.name)}" title="勾选/管理绑定到此角色下的多个 User">
              <i class="fa-solid fa-user-plus"></i>
            </button>
          </div>
        </div>
        ${d?Ma("character",o.name,t):""}
        ${v?"":`<div class="st-pw-folder-body">${h.length?h.map(_=>kt(_,e)).join(""):'<div class="st-pw-muted-hint">无匹配项</div>'}</div>`}
      </div>
    `},w=[],$=new Set;let g=0;for(const o of a){if(s.activeFilter!=="all"&&s.activeFilter!==o.id)continue;if(s.activeFilter===o.id||o.isCurrentChar){const d=f(o,{isNested:!1});d&&u.push(d);continue}if(!(s.batchAssignTarget?.type==="character"&&s.batchAssignTarget?.name.toLowerCase()===o.name.toLowerCase())&&o.members.length===1&&(m.get(o.members[0].avatarId)||0)>=3){const d=o.members[0];b.set(d.avatarId,d);continue}const l=f(o,{isNested:!0});if(l){w.push(l),g++;for(const d of o.members)$.add(d.avatarId)}}if(s.activeFilter==="all"&&b.size>0){const o=lt([...b.values()].filter(l=>nt(l.meta).length===0&&mt(l,i)),p);if(o.length>0){const l=!i&&s.collapsedSections.has("multi_char_general");for(const d of o)$.add(d.avatarId);g++,w.push(`
        <div class="st-pw-folder-section st-pw-subfolder-section" data-section-id="multi_char_general">
          <div class="st-pw-folder-header">
            <div class="st-pw-folder-title-wrap st-pw-folder-toggle" data-section-id="multi_char_general">
              <i class="fa-solid fa-chevron-${l?"right":"down"} st-pw-folder-arrow"></i>
              <i class="fa-solid fa-users-gear st-pw-folder-icon"></i>
              <span class="st-pw-folder-name">多角色通用绑定</span>
              <span class="st-pw-folder-count">${o.length}</span>
            </div>
            ${s.multiSelectMode&&!l&&o.length>0?'<div class="st-pw-folder-actions"><button type="button" class="st-pw-link-btn st-pw-multi-select-section">全选本组</button></div>':""}
          </div>
          ${l?"":`<div class="st-pw-folder-body">${o.map(d=>kt(d,e)).join("")}</div>`}
        </div>
      `)}}if(s.activeFilter==="all"&&w.length>0){const o=!i&&s.collapsedSections.has("other_chars_archive");u.push(`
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
    `)}const S=(o,{displayTitle:l=o.name,isSubfolder:d=!1,idx:h=0,total:v=1,allowReorder:_=!1}={})=>{const E=lt(o.members.filter(A=>mt(A,i)),p);if(i&&E.length===0)return"";const T=!i&&s.collapsedSections.has(o.id),L=s.batchAssignTarget?.type==="group"&&s.batchAssignTarget?.name===o.name;return`
      <div class="st-pw-folder-section ${d?"st-pw-subfolder-section":""}" data-section-id="${y(o.id)}">
        <div class="st-pw-folder-header">
          <div class="st-pw-folder-title-wrap st-pw-folder-toggle" data-section-id="${y(o.id)}">
            <i class="fa-solid fa-chevron-${T?"right":"down"} st-pw-folder-arrow"></i>
            <i class="fa-${o.isSameNameGroup?"solid fa-user-group":d?"solid fa-folder-tree":"regular fa-folder"} st-pw-folder-icon"></i>
            <span class="st-pw-folder-name" title="${y(l)}">${I(l)}</span>
            <span class="st-pw-folder-count">${o.members.length}</span>
            ${o.isSameNameGroup?'<span class="st-pw-tiny-tag st-pw-samename-tag" title="同名 User 自动聚合分组">同名</span>':""}
          </div>
          <div class="st-pw-folder-actions">
            ${s.multiSelectMode&&!T&&E.length>0?'<button type="button" class="st-pw-link-btn st-pw-multi-select-section" title="全选或取消本组所有可见人设">全选本组</button>':""}
            ${c?me("分组操作："+l,`
              <button type="button" class="st-pw-open-reorder" data-order-parent="${y(d?st(o.name).parent:"")}"><i aria-hidden="true" class="fa-solid fa-arrows-up-down"></i><span>调整分组顺序</span></button>
              <button type="button" class="st-pw-move-group-btn" data-group-name="${y(o.name)}" data-move-dir="top"><i aria-hidden="true" class="fa-solid fa-angles-up"></i><span>置顶此分组</span></button>
              <button type="button" class="st-pw-open-batch-group" data-group-name="${y(o.name)}"><i aria-hidden="true" class="fa-solid fa-user-plus"></i><span>添加成员</span></button>
              <button type="button" class="st-pw-rename-group-btn" data-group-name="${y(o.name)}"><i aria-hidden="true" class="fa-solid fa-pen"></i><span>重命名</span></button>
              <button type="button" class="st-pw-delete-group-btn st-pw-danger" data-group-name="${y(o.name)}"><i aria-hidden="true" class="fa-solid fa-trash-can"></i><span>删除分组</span></button>`):`
            ${_&&h>1?`<button type="button" class="st-pw-icon-btn st-pw-move-group-btn" data-group-name="${y(o.name)}" data-move-dir="top" title="置顶此分组"><i class="fa-solid fa-angles-up"></i></button>`:""}
            ${_&&h>0?`<button type="button" class="st-pw-icon-btn st-pw-move-group-btn" data-group-name="${y(o.name)}" data-move-dir="up" title="上移分组"><i class="fa-solid fa-arrow-up"></i></button>`:""}
            ${_&&h<v-1?`<button type="button" class="st-pw-icon-btn st-pw-move-group-btn" data-group-name="${y(o.name)}" data-move-dir="down" title="下移分组"><i class="fa-solid fa-arrow-down"></i></button>`:""}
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
        ${L?Ma("group",o.name,t):""}
        ${T?"":`<div class="st-pw-folder-body">${E.length?E.map(A=>kt(A,e,{currentGroupName:o.name})).join(""):`<div class="st-pw-muted-hint">组内暂无 User，${c?"在分组菜单里添加成员":"点右上角小人图标可批量勾选加入"}</div>`}</div>`}
      </div>
    `};if(s.activeFilter.startsWith("group:")){const o=r.find(l=>l.id===s.activeFilter);if(o){const l=S(o,{displayTitle:o.name,isSubfolder:!1,allowReorder:!1});l&&u.push(l)}}else if(s.activeFilter==="all"||s.activeFilter.startsWith("gparent:")){const o=Gt(r),l=s.activeFilter==="all"&&o.length>1;for(let d=0;d<o.length;d++){const h=o[d];if(s.activeFilter.startsWith("gparent:")&&s.activeFilter!==h.sectionId)continue;if(h.kind==="leaf"){const L=S(h.group,{displayTitle:h.group.name,isSubfolder:!1,idx:d,total:o.length,allowReorder:l});L&&u.push(L);continue}const v=h.directGroup?lt(h.directGroup.members.filter(L=>mt(L,i)),p):[],_=[],E=h.children.length>1;for(let L=0;L<h.children.length;L++){const A=h.children[L],q=S(A.group,{displayTitle:A.childName,isSubfolder:!0,idx:L,total:h.children.length,allowReorder:E});q&&_.push(q)}if(i&&v.length===0&&_.length===0)continue;const T=!i&&s.activeFilter!==h.sectionId&&s.collapsedSections.has(h.sectionId);u.push(`
        <div class="st-pw-folder-section st-pw-parent-folder-section" data-section-id="${y(h.sectionId)}">
          <div class="st-pw-folder-header st-pw-parent-folder-header">
            <div class="st-pw-folder-title-wrap st-pw-folder-toggle" data-section-id="${y(h.sectionId)}">
              <i class="fa-solid fa-chevron-${T?"right":"down"} st-pw-folder-arrow"></i>
              <i class="fa-solid fa-folder${T?"":"-open"} st-pw-folder-icon"></i>
              <span class="st-pw-folder-name">${I(h.parentName)}</span>
              <span class="st-pw-folder-count">${h.uniqueCount}</span>
              <span class="st-pw-tiny-tag">${h.children.length}子组</span>
            </div>
            <div class="st-pw-folder-actions">
              ${c?me("分组操作："+h.parentName,`
                <button type="button" class="st-pw-open-reorder"><i aria-hidden="true" class="fa-solid fa-arrows-up-down"></i><span>调整分组顺序</span></button>
                <button type="button" class="st-pw-open-reorder" data-order-parent="${y(h.parentName)}"><i aria-hidden="true" class="fa-solid fa-list-ol"></i><span>调整子组顺序</span></button>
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
          ${T?"":`
                ${v.length>0?`<div class="st-pw-folder-body">${v.map(L=>kt(L,e,{currentGroupName:h.parentName})).join("")}</div>`:""}
                <div class="st-pw-subfolders-wrap">${_.join("")}</div>
              `}
        </div>
      `)}}if(s.activeFilter==="all"||s.activeFilter==="ungrouped"){const o=lt(n.filter(l=>mt(l,i)),p);if(a.length===0&&r.length===0)return o.length?`<div class="st-pw-flat-list-body">${o.map(l=>kt(l,e)).join("")}</div>`:'<div class="st-pw-empty-state">无匹配人设</div>';if(o.length>0||s.activeFilter==="ungrouped"){const l=s.collapsedSections.has("ungrouped");u.push(`
        <div class="st-pw-folder-section" data-section-id="ungrouped">
          <div class="st-pw-folder-header">
            <div class="st-pw-folder-title-wrap st-pw-folder-toggle" data-section-id="ungrouped">
              <i class="fa-solid fa-chevron-${l?"right":"down"} st-pw-folder-arrow"></i>
              <span class="st-pw-folder-name st-pw-muted">未分组</span>
              <span class="st-pw-folder-count">${o.length}</span>
            </div>
            ${s.multiSelectMode&&!l&&o.length>0?'<div class="st-pw-folder-actions"><button type="button" class="st-pw-link-btn st-pw-multi-select-section" title="一键全选未分组人设">全选本组</button></div>':""}
          </div>
          ${l?"":`<div class="st-pw-folder-body">${o.map(d=>kt(d,e)).join("")}</div>`}
        </div>
      `)}}return u.length?u.join(""):'<div class="st-pw-empty-state">无匹配人设</div>'}function Ct({forceRight:t=!1}={}){const e=Y(),a=document.querySelector("#PersonaManagement .persona_management_left_column"),r=document.querySelector("#st_pw_inline_left_panel"),n=document.querySelector("#st_pw_native_persona_helper");if(!e.enhanceNativePersonaPanel){ye(a),r?.remove(),n?.remove();return}const i=tt(),c=i.find(x=>x.isActive)||null,p=We(),u=oe(),m=It()?.name||"",{characterGroups:b,customGroups:f,ungroupedMembers:w,sameNameBuckets:$}=Qt(i);if(s.activeFilter.startsWith("char:")&&!b.some(x=>x.id===s.activeFilter)&&(s.activeFilter="all"),s.activeFilter.startsWith("group:")&&!f.some(x=>x.id===s.activeFilter)&&(s.activeFilter="all"),s.activeFilter.startsWith("gparent:")){const x=s.activeFilter.slice(8);f.some(j=>st(j.name).parent===x)||(s.activeFilter="all")}const g=c||i.find(x=>x.avatarId===s.selectedAvatarId)||i[0]||null;g&&!s.selectedAvatarId&&(s.selectedAvatarId=g.avatarId);const S=document.querySelector("#PersonaManagement"),o=document.querySelector("#PersonaManagement .persona_management_right_column");if(a){let x=r;if(x||(x=document.createElement("div"),x.id="st_pw_inline_left_panel",x.className="st-pw-inline-left-panel",a.insertBefore(x,a.firstChild)),Dt(x),!(!t&&document.activeElement&&x.contains(document.activeElement)&&document.activeElement.tagName==="SELECT"))if(s.useRawNativeLeftList){ye(a);const j=`
          <div class="st-pw-raw-mode-bar">
            <span class="st-pw-muted">当前为原生平铺列表</span>
            <button type="button" class="menu_button st-pw-mini-btn st-pw-toggle-raw-list-btn">
              <i class="fa-solid fa-folder-tree"></i> 切回分组接管视图
            </button>
          </div>
        `;(x.childElementCount===0||s.lastLeftRenderedHtml!==j)&&(s.lastLeftRenderedHtml=j,x.innerHTML=j,x.querySelector(".st-pw-toggle-raw-list-btn")?.addEventListener("click",()=>{s.useRawNativeLeftList=!1,Ct({forceRight:!0})}))}else{Be(a);const j=s.searchQuery.trim().toLowerCase(),J=document.activeElement&&document.activeElement.id==="st_pw_inline_search_input",G=J?document.activeElement.selectionStart:null,$t=`
          ${Pa({mode:"inline",searchId:"st_pw_inline_search_input",charSelectId:"st_pw_inline_char_group_select",hostChars:u,currentCharName:m,settings:e,sameNameBuckets:$})}

          ${Ta(i,b,f,w)}
          ${xa(e,u,m,p)}

          <div class="st-pw-persona-list st-pw-inline-persona-list is-view-${y(e.viewMode||"standard")}">
            ${Ra(i,g?.avatarId,b,f,w,j)}
          </div>
        `;if(x.childElementCount===0||$t!==s.lastLeftRenderedHtml){const wt=x.querySelector(".st-pw-inline-persona-list"),et=wt?wt.scrollTop:s.savedInlineListScrollTop,C=S?S.scrollTop:0,R=a?a.scrollTop:0,z=x.offsetHeight;if(z>0&&(x.style.minHeight=`${z}px`),s.lastLeftRenderedHtml=$t,x.innerHTML=$t,J){const it=x.querySelector("#st_pw_inline_search_input");it&&(it.focus({preventScroll:!0}),typeof G=="number"&&it.setSelectionRange(G,G))}const D=x.querySelector("#st_pw_inline_search_input");let at=!1;D?.addEventListener("compositionstart",()=>{at=!0}),D?.addEventListener("compositionend",it=>{at=!1,s.searchQuery=it.target.value,s.savedInlineListScrollTop=0,Ct()}),D?.addEventListener("input",it=>{s.searchQuery=it.target.value,!(at||it.isComposing)&&(s.savedInlineListScrollTop=0,Ct())}),x.querySelector(".st-pw-inline-create-btn")?.addEventListener("click",()=>{document.querySelector("#create_dummy_persona")?.click()}),x.querySelector(".st-pw-inline-upload-btn")?.addEventListener("click",async()=>{await Ve({targetAvatarId:""})}),x.querySelector(".st-pw-toggle-raw-list-btn")?.addEventListener("click",async()=>{s.useRawNativeLeftList=!0,Ct({forceRight:!0});try{await s.hostPersonasModule?.getUserAvatars?.(!0,dt())}catch{}}),Xe(x,g,i),x.querySelectorAll(".st-pw-persona-item").forEach(it=>{it.addEventListener("click",async gt=>{if(s.multiSelectMode||gt.target.closest(".st-pw-fav-btn")||gt.target.closest(".st-pw-use-persona-btn"))return;const pt=it.getAttribute("data-avatar-id");pt&&(s.selectedAvatarId=pt,s.expandedTraitIdx=null,await pe(pt),O())})});const ct=x.querySelector(".st-pw-inline-persona-list");ct&&(ct.scrollTop=et,ct.addEventListener("scroll",()=>{s.savedInlineListScrollTop=ct.scrollTop},{passive:!0})),a&&(a.scrollTop=R),S&&(S.scrollTop=C),requestAnimationFrame(()=>{x.style.minHeight="",ct&&Math.abs(ct.scrollTop-et)>2&&(ct.scrollTop=et),S&&Math.abs(S.scrollTop-C)>2&&(S.scrollTop=C)})}}}const l=document.querySelector("#persona_controls")||document.querySelector("#persona_description_lorebook")||document.querySelector("#persona_description");if(!l||!g)return;let d=n;if(d||(d=document.createElement("div"),d.id="st_pw_native_persona_helper",d.className="st-pw-inline-right-workbench"),d.className="st-pw-inline-right-workbench",l.id==="persona_description"?d.nextElementSibling!==l&&l.insertAdjacentElement("beforebegin",d):d.previousElementSibling!==l&&l.insertAdjacentElement("afterend",d),!t&&document.activeElement&&d.contains(document.activeElement)&&(document.activeElement.tagName==="INPUT"||document.activeElement.tagName==="TEXTAREA"||document.activeElement.tagName==="SELECT")&&document.activeElement.type!=="checkbox")return;const h=g.meta,v=g.lorebook||"",_=m&&h.boundCharacters.some(x=>x.toLowerCase()===m.toLowerCase()),E=u.filter(x=>!h.boundCharacters.some(j=>j.toLowerCase()===x.name.toLowerCase())),T=jt("right:binding"),L=jt("right:worldbooks"),A=jt("right:traits"),q=h.extraWorldbooks.filter(x=>x.enabled).length,W=h.traits.filter(x=>x.enabled).length,Q=nt(h),F=`${Q.length===0?"未分组":Q.length===1?`组:${Q[0]}`:`${Q.length}组:${Q[0]}+`} · 绑${h.boundCharacters.length}卡`,N=`
    <!-- 0. 使用足迹统计（聊过几个角色卡 · 几个聊天档 · 聊了多久） -->
    ${ja(g)}

    <!-- 1. 分组、标签与角色分组绑定 -->
    <div class="st-pw-block ${T?"is-block-collapsed":""}">
      <div class="st-pw-block-header">
        ${qt("right:binding","分组与绑定角色卡",F)}
        <div class="st-pw-inline-header-btns">
          ${!T&&m&&!_?`<button type="button" id="st_pw_bind_current_char_btn" class="menu_button st-pw-mini-btn" data-char="${y(m)}">+ 绑到当前角色「${I(m)}」</button>`:""}
          <button type="button" class="menu_button st-pw-mini-btn st-pw-preview-active-prompt-btn">生效预览</button>
          <button type="button" class="menu_button st-pw-mini-btn st-pw-native-wardrobe-btn" title="打开独立双栏大窗口">独立窗口</button>
        </div>
      </div>

      ${T?"":`
            <div class="st-pw-detail-meta-inputs">
              <input type="text" id="st_pw_detail_tags" class="text_pole" placeholder="标签 (逗号分隔)" value="${y(h.tags.join(", "))}" />
            </div>

            ${Na(g,e)}

            ${Ua(g,E,m)}
          `}
    </div>

    <!-- 1.5 变体克隆 & 状态快照预设 -->
    ${Oa(g)}

    <!-- 2. 世界书绑定（主世界书 + 附加世界书） -->
    <div class="st-pw-block ${L?"is-block-collapsed":""}">
      <div class="st-pw-block-header">
        ${qt("right:worldbooks","世界书绑定",`${v?`主:${v}`:"未绑主书"}${q?` · +${q}书`:""}`)}
      </div>
      ${L?"":`
            <div class="st-pw-wb-bind-row">
              <span class="st-pw-field-label">主世界书</span>
              <select id="st_pw_primary_book_select" class="text_pole st-pw-flex-select">
                <option value="">— 未绑定 —</option>
                ${p.map(x=>`<option value="${y(x)}" ${v===x?"selected":""}>${I(x)}</option>`).join("")}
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
                ${p.filter(x=>x!==v&&!h.extraWorldbooks.some(j=>j.name===x)).map(x=>`<option value="${y(x)}">${I(x)}</option>`).join("")}
              </select>
              <button type="button" id="st_pw_add_extra_book_btn" class="menu_button st-pw-mini-btn">添加</button>
            </div>

            ${h.extraWorldbooks.length>0?`
                  <div class="st-pw-compact-rows">
                    ${h.extraWorldbooks.map((x,j)=>`
                          <div class="st-pw-compact-row ${x.enabled?"":"is-disabled"}" data-idx="${j}">
                            <input type="checkbox" class="st-pw-toggle-extra-book" data-idx="${j}" ${x.enabled?"checked":""} />
                            <span class="st-pw-row-main-text">${I(x.name)}</span>
                            <button type="button" class="menu_button st-pw-mini-btn st-pw-act-popup-book" data-book="${y(x.name)}">条目</button>
                            <button type="button" class="menu_button st-pw-mini-btn st-pw-act-jump-book" data-book="${y(x.name)}">跳转</button>
                            <button type="button" class="st-pw-icon-btn st-pw-remove-extra-book" data-idx="${j}" title="移除"><i class="fa-solid fa-xmark"></i></button>
                          </div>
                        `).join("")}
                  </div>
                `:""}
          `}
    </div>

    <!-- 3. 随身设定 & 私密备注 -->
    <div class="st-pw-block ${A?"is-block-collapsed":""}">
      <div class="st-pw-block-header">
        ${qt("right:traits",`随身设定 (${W}/${h.traits.length})`,`${W}/${h.traits.length} 启用${h.note?" · 有备注":""}`)}
        ${A?"":'<button type="button" id="st_pw_add_trait_btn" class="menu_button st-pw-mini-btn">+ 添加设定</button>'}
      </div>
      ${A?"":`
            ${h.traits.length===0?'<div class="st-pw-muted-hint">可添加随该 User 独立开关的补充设定片段（支持常驻或关键词触发）。</div>':`
                  <div class="st-pw-compact-rows">
                    ${h.traits.map((x,j)=>{const J=s.expandedTraitIdx===j,G=x.triggerMode==="keyword";return`
                          <div class="st-pw-trait-row ${x.enabled?"":"is-disabled"}" data-idx="${j}">
                            <div class="st-pw-compact-row">
                              <input type="checkbox" class="st-pw-trait-enable" data-idx="${j}" ${x.enabled?"checked":""} />
                              <button type="button" class="st-pw-mode-tag ${G?"is-keyword":"is-constant"} st-pw-trait-toggle-mode" data-idx="${j}" title="点击切换常驻 / 关键词">
                                <span class="st-pw-dot"></span>${G?"关键词":"常驻"}
                              </button>
                              <span class="st-pw-row-main-text st-pw-trait-expand" data-idx="${j}">
                                ${I(x.title||`设定 #${j+1}`)}
                                ${G&&x.keywords?`<small class="st-pw-muted"> (${I(x.keywords)})</small>`:""}
                              </span>
                              <button type="button" class="st-pw-icon-btn st-pw-trait-expand" data-idx="${j}">
                                <i class="fa-solid fa-chevron-${J?"up":"down"}"></i>
                              </button>
                              <button type="button" class="st-pw-icon-btn st-pw-trait-delete" data-idx="${j}" title="删除">
                                <i class="fa-solid fa-xmark"></i>
                              </button>
                            </div>
                            ${J?`
                                  <div class="st-pw-trait-editor">
                                    <div class="st-pw-form-grid">
                                      <input type="text" class="text_pole st-pw-trait-title" data-idx="${j}" placeholder="标题" value="${y(x.title)}" />
                                      <input type="text" class="text_pole st-pw-trait-keywords" data-idx="${j}" placeholder="触发关键词（逗号分隔，仅关键词模式生效）" value="${y(x.keywords||"")}" />
                                    </div>
                                    <textarea class="text_pole st-pw-trait-content" data-idx="${j}" rows="4" placeholder="设定内容…">${I(x.content||"")}</textarea>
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
  `;if(d.childElementCount>0&&N===s.lastRightRenderedHtml)return;const K=S?S.scrollTop:0,rt=o?o.scrollTop:0,H=d.offsetHeight;H>0&&(d.style.minHeight=`${H}px`),s.lastRightRenderedHtml=N,d.innerHTML=N,Dt(d),d.querySelector(".st-pw-native-wardrobe-btn")?.addEventListener("click",()=>{Ce(g.avatarId)}),Xe(d,g,i),o&&(o.scrollTop=rt),S&&(S.scrollTop=K),requestAnimationFrame(()=>{d.style.minHeight="",S&&Math.abs(S.scrollTop-K)>2&&(S.scrollTop=K)})}function O(){ge();const t=tt().find(n=>n.isActive),e=document.querySelector("#st_pw_drawer_active_user"),a=document.querySelector("#st_pw_drawer_primary_book"),r=document.querySelector("#st_pw_drawer_extra_summary");if(e){const n=t?nt(t.meta):[];e.textContent=t?`${t.name}${n.length?` (${n.join(" / ")})`:""}`:"未检测到"}if(a&&(a.textContent=t?.lorebook||"未绑定"),r){const n=t?t.meta.extraWorldbooks.filter(c=>c.enabled).length:0,i=t?t.meta.traits.filter(c=>c.enabled).length:0;r.textContent=`${n} 附加书 · ${i} 随身设定`}Ct(),At()}function Us(t,{isBoundToChar:e=!1,isHighlighted:a=!1,showUnlinkBtn:r=!1,selectedAvatarId:n=""}={}){const i=t.meta.extraWorldbooks.filter(w=>w.enabled).length,c=t.meta.traits.filter(w=>w.enabled).length,p=Array.isArray(t.meta.presets)?t.meta.presets:[],u=Ut(t.avatarId),m=u.charCount>0||u.chatCount>0||u.durationMs>0,b=Ot(t.avatarId),f=n&&n===t.avatarId;return`
    <div class="st-pw-persona-item st-pw-picker-card ${f?"is-selected":""} ${t.isActive?"is-active-user":""}" data-avatar-id="${y(t.avatarId)}">
      <img class="st-pw-item-avatar b-loaded loaded" src="${y(t.avatarUrl)}" data-real-src="${y(t.avatarUrl)}" data-no-lazy="1" data-loaded="true" data-avatar-id="${y(t.avatarId)}" data-fallback-src="${y(b)}" decoding="async" alt="" />
      <div class="st-pw-item-main">
        <div class="st-pw-item-title-line">
          <span class="st-pw-item-name">${I(t.name)}</span>
          ${ha(t.meta)}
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
        ${r&&e?`
              <button type="button" class="st-pw-icon-btn st-pw-picker-unlink-one" data-avatar-id="${y(t.avatarId)}" title="从当前角色移出此绑定">
                <i class="fa-solid fa-link-slash"></i>
              </button>
            `:""}
        <button type="button" class="menu_button st-pw-mini-btn ${f?"st-pw-primary-btn":""} st-pw-picker-choose-btn" data-avatar-id="${y(t.avatarId)}">
          ${f?"✓ 已选":"选用"}
        </button>
      </div>
    </div>
  `}function Ze(t,{title:e="选择本次聊天 User 人设",subtitle:a="",currentChar:r=null,connectedIds:n=[],highlightedIds:i=new Set,selectedAvatarId:c="",compactEmbed:p=!1,hasRemoveAllBtn:u=!1,onSelect:m=null,onKeepCurrent:b=null,onRemoveAll:f=null,onOpenWardrobe:w=null}={}){if(!t)return;const $=Y(),g=String(r?.name||"").trim();let S="",o=!1,l=new Set(s.collapsedSections);const d=E=>{const T=new Set(n.filter(Boolean));if(g){const L=g.toLowerCase();for(const A of E)A.meta.boundCharacters.some(q=>q.toLowerCase()===L)&&T.add(A.avatarId)}return T},h=tt();let v=d(h).size>0?"char_bound":"all";function _(){const E=tt(),T=E.find(C=>C.isActive)||null,L=d(E),{customGroups:A}=Qt(E),q=$.sortBy||"default",W=$.viewMode||"standard",Q=S.trim().toLowerCase(),F=Gt(A);v==="char_bound"&&L.size===0&&(v="all"),v.startsWith("group:")&&!A.some(C=>C.id===v)&&(v=L.size>0?"char_bound":"all"),v.startsWith("gparent:")&&!F.some(C=>C.kind==="parent"&&C.sectionId===v)&&(v=L.size>0?"char_bound":"all");const N=E.filter(C=>C.meta.favorite).length,K=E.filter(C=>{const R=Ut(C.avatarId);return R.chatCount>0||R.durationMs>0}).length,rt=document.activeElement&&t.contains(document.activeElement)&&document.activeElement.classList.contains("st-pw-picker-search"),H=rt?document.activeElement.selectionStart:null,x=t.querySelector(".st-pw-picker-list"),j=x?x.scrollTop:0;let J="";const G=C=>Us(C,{isBoundToChar:L.has(C.avatarId),isHighlighted:i.has(C.avatarId),showUnlinkBtn:!!g,selectedAvatarId:c});if(v==="char_bound"){const C=lt(E.filter(R=>L.has(R.avatarId)&&mt(R,Q)),q);J=C.length?`<div class="st-pw-flat-list-body">${C.map(G).join("")}</div>`:'<div class="st-pw-empty-state">无匹配的绑定人设，可切换上方「全部」或分组标签选用其他 User</div>'}else if(v==="fav"){const C=lt(E.filter(R=>R.meta.favorite&&mt(R,Q)),q);J=C.length?`<div class="st-pw-flat-list-body">${C.map(G).join("")}</div>`:'<div class="st-pw-empty-state">暂无收藏的 User</div>'}else if(v==="chatted"){const C=lt(E.filter(R=>{const z=Ut(R.avatarId);return(z.chatCount>0||z.durationMs>0)&&mt(R,Q)}),q);J=C.length?`<div class="st-pw-flat-list-body">${C.map(G).join("")}</div>`:'<div class="st-pw-empty-state">暂无有聊天记录的 User</div>'}else if(v.startsWith("gparent:")){const C=v.slice(8),R=lt(E.filter(z=>nt(z.meta).some(D=>st(D).parent===C)&&mt(z,Q)),q);J=R.length?`<div class="st-pw-flat-list-body">${R.map(G).join("")}</div>`:'<div class="st-pw-empty-state">该大类下无匹配 User</div>'}else if(v.startsWith("group:")){const C=A.find(z=>z.id===v),R=lt((C?C.members:[]).filter(z=>mt(z,Q)),q);J=R.length?`<div class="st-pw-flat-list-body">${R.map(G).join("")}</div>`:'<div class="st-pw-empty-state">该分组下无匹配 User</div>'}else if(!Q&&A.length>0){const C=[];if(L.size>0&&g){const D=`picker_char:${g}`,at=l.has(D),ct=lt(E.filter(it=>L.has(it.avatarId)),q);C.push(`
            <div class="st-pw-folder-section" data-section-id="${y(D)}">
              <div class="st-pw-folder-header">
                <div class="st-pw-folder-title-wrap st-pw-picker-folder-toggle" data-section-id="${y(D)}">
                  <i class="fa-solid fa-chevron-${at?"right":"down"} st-pw-folder-arrow"></i>
                  <i class="fa-solid fa-user-tag st-pw-folder-icon"></i>
                  <span class="st-pw-folder-name">${I(g)}（当前角色绑定）</span>
                  <span class="st-pw-folder-count">${ct.length}</span>
                </div>
              </div>
              ${at?"":`<div class="st-pw-folder-body">${ct.map(G).join("")}</div>`}
            </div>
          `)}for(const D of F)if(D.kind==="leaf"){const at=D.group,ct=l.has(at.id),it=lt(at.members,q);if(it.length===0)continue;C.push(`
              <div class="st-pw-folder-section" data-section-id="${y(at.id)}">
                <div class="st-pw-folder-header">
                  <div class="st-pw-folder-title-wrap st-pw-picker-folder-toggle" data-section-id="${y(at.id)}">
                    <i class="fa-solid fa-chevron-${ct?"right":"down"} st-pw-folder-arrow"></i>
                    <i class="fa-${at.isSameNameGroup?"solid fa-user-group":"regular fa-folder"} st-pw-folder-icon"></i>
                    <span class="st-pw-folder-name">${I(at.name)}</span>
                    <span class="st-pw-folder-count">${it.length}</span>
                    ${at.isSameNameGroup?'<span class="st-pw-tiny-tag st-pw-samename-tag">同名</span>':""}
                  </div>
                </div>
                ${ct?"":`<div class="st-pw-folder-body">${it.map(G).join("")}</div>`}
              </div>
            `)}else{if(D.uniqueCount===0)continue;const at=l.has(D.sectionId),ct=D.directGroup?lt(D.directGroup.members,q):[],it=D.children.map(gt=>{const pt=lt(gt.group.members,q);if(pt.length===0)return"";const Zt=l.has(gt.group.id);return`
                  <div class="st-pw-folder-section st-pw-subfolder-section" data-section-id="${y(gt.group.id)}">
                    <div class="st-pw-folder-header">
                      <div class="st-pw-folder-title-wrap st-pw-picker-folder-toggle" data-section-id="${y(gt.group.id)}">
                        <i class="fa-solid fa-chevron-${Zt?"right":"down"} st-pw-folder-arrow"></i>
                        <i class="fa-solid fa-folder-tree st-pw-folder-icon"></i>
                        <span class="st-pw-folder-name">${I(gt.childName)}</span>
                        <span class="st-pw-folder-count">${pt.length}</span>
                      </div>
                    </div>
                    ${Zt?"":`<div class="st-pw-folder-body">${pt.map(G).join("")}</div>`}
                  </div>
                `}).filter(Boolean).join("");C.push(`
              <div class="st-pw-folder-section st-pw-parent-folder-section" data-section-id="${y(D.sectionId)}">
                <div class="st-pw-folder-header st-pw-parent-folder-header">
                  <div class="st-pw-folder-title-wrap st-pw-picker-folder-toggle" data-section-id="${y(D.sectionId)}">
                    <i class="fa-solid fa-chevron-${at?"right":"down"} st-pw-folder-arrow"></i>
                    <i class="fa-solid fa-folder${at?"":"-open"} st-pw-folder-icon"></i>
                    <span class="st-pw-folder-name">${I(D.parentName)}</span>
                    <span class="st-pw-folder-count">${D.uniqueCount}</span>
                    <span class="st-pw-tiny-tag">${D.children.length}子组</span>
                  </div>
                </div>
                ${at?"":`
                      ${ct.length?`<div class="st-pw-folder-body">${ct.map(G).join("")}</div>`:""}
                      <div class="st-pw-subfolders-wrap">${it}</div>
                    `}
              </div>
            `)}const R=new Set(A.flatMap(D=>D.members.map(at=>at.avatarId))),z=lt(E.filter(D=>!R.has(D.avatarId)&&!L.has(D.avatarId)),q);if(z.length>0){const D=l.has("picker_ungrouped");C.push(`
            <div class="st-pw-folder-section" data-section-id="picker_ungrouped">
              <div class="st-pw-folder-header">
                <div class="st-pw-folder-title-wrap st-pw-picker-folder-toggle" data-section-id="picker_ungrouped">
                  <i class="fa-solid fa-chevron-${D?"right":"down"} st-pw-folder-arrow"></i>
                  <span class="st-pw-folder-name st-pw-muted">其他未分组</span>
                  <span class="st-pw-folder-count">${z.length}</span>
                </div>
              </div>
              ${D?"":`<div class="st-pw-folder-body">${z.map(G).join("")}</div>`}
            </div>
          `)}J=C.length?C.join(""):'<div class="st-pw-empty-state">暂无人设</div>'}else{const C=lt(E.filter(R=>mt(R,Q)),q);J=C.length?`<div class="st-pw-flat-list-body">${C.map(G).join("")}</div>`:'<div class="st-pw-empty-state">无匹配人设</div>'}if(t.innerHTML=`
      <div class="st-pw-picker-wrap ${p?"is-compact-embed":""}">
        ${p?"":`
              <div class="st-pw-picker-header">
                <div class="st-pw-picker-title-group">
                  ${r?.avatarUrl?`<img class="st-pw-picker-char-avatar" src="${y(r.avatarUrl)}" alt="" onerror="this.style.display='none'" />`:'<i class="fa-solid fa-masks-theater st-pw-picker-icon"></i>'}
                  <div class="st-pw-picker-titles">
                    <div class="st-pw-picker-main-title">${I(e)}</div>
                    <div class="st-pw-picker-sub-title">
                      ${a?`${I(a)} · `:""}当前使用：<strong>${I(T?.name||"无")}</strong>
                    </div>
                  </div>
                </div>
              </div>
            `}

        <div class="st-pw-picker-toolbar">
          <input type="text" class="text_pole st-pw-picker-search" placeholder="搜索 User、分组、标签、世界书…" value="${y(S)}" autocomplete="off" />
          <select class="text_pole st-pw-sort-select st-pw-picker-sort" title="排序方式">
            <option value="default" ${q==="default"?"selected":""}>排序：默认</option>
            <option value="recent" ${q==="recent"?"selected":""}>排序：最近使用</option>
            <option value="duration" ${q==="duration"?"selected":""}>排序：聊天时长</option>
            <option value="chats" ${q==="chats"?"selected":""}>排序：聊天档数</option>
            <option value="fav" ${q==="fav"?"selected":""}>排序：收藏优先</option>
            <option value="name" ${q==="name"?"selected":""}>排序：名称 A-Z</option>
          </select>
          <div class="st-pw-view-seg" role="group" aria-label="视图切换">
            <button type="button" class="st-pw-view-seg-btn ${W==="standard"?"active":""}" data-view-mode="standard" title="标准双行视图"><i class="fa-solid fa-bars"></i></button>
            <button type="button" class="st-pw-view-seg-btn ${W==="compact"?"active":""}" data-view-mode="compact" title="紧凑单行视图"><i class="fa-solid fa-grip-lines"></i></button>
            <button type="button" class="st-pw-view-seg-btn ${W==="grid"?"active":""}" data-view-mode="grid" title="头像宫格视图"><i class="fa-solid fa-border-all"></i></button>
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
          ${K>0?`<button type="button" class="st-pw-filter-pill ${v==="chatted"?"active":""}" data-picker-tab="chatted">已聊过 (${K})</button>`:""}
          ${N>0?`<button type="button" class="st-pw-filter-pill ${v==="fav"?"active":""}" data-picker-tab="fav">收藏 (${N})</button>`:""}
          ${F.length<=3&&A.length<=4?F.map(C=>C.kind==="parent"?`
                        <button type="button" class="st-pw-filter-pill ${v===C.sectionId?"active":""}" data-picker-tab="${y(C.sectionId)}">
                          <i class="fa-solid fa-folder-open"></i> ${I(C.parentName)} (${C.uniqueCount})
                        </button>
                      `:`
                        <button type="button" class="st-pw-filter-pill ${v===C.group.id?"active":""}" data-picker-tab="${y(C.group.id)}">
                          ${I(C.group.name)} (${C.group.members.length})
                        </button>
                      `).join(""):`
                <select class="text_pole st-pw-char-filter-select st-pw-picker-group-select ${v.startsWith("group:")||v.startsWith("gparent:")?"is-active-select":""}">
                  <option value="all">按分组筛选 (${A.length})…</option>
                  ${F.map(C=>{if(C.kind==="leaf")return`<option value="${y(C.group.id)}" ${v===C.group.id?"selected":""}>📁 ${I(C.group.name)} (${C.group.members.length})</option>`;const R=`<option value="${y(C.sectionId)}" ${v===C.sectionId?"selected":""}>📁 ${I(C.parentName)} · 全部 (${C.uniqueCount})</option>`,z=C.children.map(D=>`<option value="${y(D.group.id)}" ${v===D.group.id?"selected":""}>　├ 📂 ${I(D.childName)} (${D.group.members.length})</option>`).join("");return R+z}).join("")}
                </select>
              `}
        </div>

        <div class="st-pw-persona-list st-pw-picker-list is-view-${y(W)}">
          ${J}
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
                    保持当前 (${I(T?.name||"不切换")})
                  </button>
                </div>
              `}
        </div>
      </div>
    `,Dt(t),rt){const C=t.querySelector(".st-pw-picker-search");C&&(C.focus({preventScroll:!0}),typeof H=="number"&&C.setSelectionRange(H,H))}const $t=t.querySelector(".st-pw-picker-list");$t&&j>0&&($t.scrollTop=j);const wt=t.querySelector(".st-pw-picker-search");wt?.addEventListener("keydown",C=>{C.key==="Enter"&&(C.preventDefault(),C.stopPropagation())});let et=!1;wt?.addEventListener("compositionstart",()=>{et=!0}),wt?.addEventListener("compositionend",C=>{et=!1,S=C.target.value,_()}),wt?.addEventListener("input",C=>{S=C.target.value,!(et||C.isComposing)&&_()}),t.querySelector(".st-pw-picker-sort")?.addEventListener("change",C=>{$.sortBy=C.target.value||"default",C.target.blur?.(),M(),U(),_()}),t.querySelectorAll(".st-pw-view-seg-btn[data-view-mode]").forEach(C=>{C.addEventListener("click",R=>{R.stopPropagation(),$.viewMode=C.getAttribute("data-view-mode")||"standard",M(),U(),_()})}),t.querySelectorAll("[data-picker-tab]").forEach(C=>{C.addEventListener("click",R=>{R.stopPropagation(),v=C.getAttribute("data-picker-tab")||"all",_()})}),t.querySelector(".st-pw-picker-group-select")?.addEventListener("change",C=>{v=C.target.value||"all",C.target.blur?.(),_()}),t.querySelectorAll(".st-pw-picker-folder-toggle").forEach(C=>{C.addEventListener("click",R=>{R.stopPropagation();const z=C.getAttribute("data-section-id");z&&(l.has(z)?l.delete(z):l.add(z),_())})}),t.querySelector(".st-pw-picker-auto-bind")?.addEventListener("change",C=>{o=!!C.target.checked}),t.querySelectorAll(".st-pw-fav-btn").forEach(C=>{C.addEventListener("click",R=>{R.stopPropagation();const z=C.getAttribute("data-avatar-id");if(!z)return;const D=ot(z);D.favorite=!D.favorite,M(),U(),_()})}),t.querySelectorAll(".st-pw-picker-unlink-one").forEach(C=>{C.addEventListener("click",async R=>{R.stopPropagation();const z=C.getAttribute("data-avatar-id");!z||!g||(await Kt(z,g),_())})}),t.querySelectorAll(".st-pw-picker-preset-pill").forEach(C=>{C.addEventListener("click",async R=>{R.stopPropagation();const z=C.getAttribute("data-avatar-id"),D=C.getAttribute("data-preset-id")||"";z&&await m?.({avatarId:z,presetId:D,autoBind:o})})}),t.querySelectorAll(".st-pw-picker-card").forEach(C=>{C.addEventListener("click",async R=>{if(R.target.closest(".st-pw-fav-btn")||R.target.closest(".st-pw-picker-unlink-one")||R.target.closest(".st-pw-picker-preset-pill"))return;R.stopPropagation();const z=C.getAttribute("data-avatar-id");z&&await m?.({avatarId:z,presetId:"",autoBind:o})})}),t.querySelector(".st-pw-picker-keep-btn")?.addEventListener("click",C=>{C.stopPropagation(),b?.()}),t.querySelector(".st-pw-picker-remove-all-btn")?.addEventListener("click",C=>{C.stopPropagation(),f?.()}),t.querySelector(".st-pw-picker-open-wardrobe-btn")?.addEventListener("click",C=>{C.stopPropagation(),w?.()})}_()}async function be({avatarId:t,presetId:e="",autoBind:a=!1,charName:r="",lockToChatIfEnabled:n=!0}={}){if(t){if(await vt(),a&&r&&await Et(t,r,{skipRefresh:!0}),await pe(t,{allowChatAutoLock:n}),e){const i=tt().find(c=>c.avatarId===t);i&&await ke(i,e)}if(n)try{const i=V();typeof s.hostPersonasModule?.lockPersona=="function"?await s.hostPersonasModule.lockPersona("chat"):typeof s.hostPersonasModule?.setPersonaLockState=="function"?await s.hostPersonasModule.setPersonaLockState(!0,"chat"):i.chatMetadata&&typeof i.chatMetadata=="object"&&(i.chatMetadata.persona=t,i.saveMetadataDebounced?.()),i.chatMetadata&&typeof i.chatMetadata=="object"&&!i.chatMetadata.persona&&(i.chatMetadata.persona=t,i.saveMetadataDebounced?.())}catch{}U(),O()}}function he(t){let e=null,a,r=!1;try{e=V().powerUserSettings||globalThis.power_user,e&&e.default_persona&&(a=e.default_persona,r=!0,e.default_persona=null)}catch{}const n=()=>{r&&e&&!e.default_persona&&(e.default_persona=a)};try{const c=(V()?.Popup||s.hostPopupModule?.Popup)?.util?.popups?.find(p=>p?.dlg===t);if(c&&typeof c.complete=="function"){Promise.resolve(c.complete(null)).finally(()=>{setTimeout(n,35)});return}}catch{}const i=t.querySelector(".popup-button-ok");if(i)i.click();else try{t.close?.()}catch{}setTimeout(n,35)}function js(t){if(!(t instanceof HTMLElement)||t.dataset.stPwTaken==="1"||!Y().takeoverChatPersonaSelector)return;const e=t.querySelector(".popup-content"),a=e?.querySelector(".persona-list.avatars_inline");if(!e||!a)return;t.dataset.stPwTaken="1";const r=new Map,n=new Set;if(a.querySelectorAll('.avatar[data-type="persona"][data-pid]').forEach(b=>{const f=String(b.getAttribute("data-pid")||"").trim();f&&(r.set(f,b),b.classList.contains("is_active")&&n.add(f))}),s.pendingNewChatPersonaChoice&&s.pendingNewChatPersonaChoice.confirmed&&s.pendingNewChatPersonaChoice.suppressPopupUntil>Date.now()){const b=s.pendingNewChatPersonaChoice;b.consumedByPopup=!0,s.pendingNewChatPersonaChoice=null,t.style.display="none",t.style.opacity="0",t.style.pointerEvents="none",setTimeout(async()=>{b.autoBind&&b.charName&&await Et(b.avatarId,b.charName,{skipRefresh:!0});const f=r.get(b.avatarId);f?(f.click(),setTimeout(async()=>{if(ot(b.avatarId).lastUsedAt=Date.now(),b.presetId&&!b.appliedFallback){const w=tt().find($=>$.avatarId===b.avatarId);w&&await ke(w,b.presetId)}M(),O()},50)):(he(t),b.appliedFallback||setTimeout(async()=>{await be({avatarId:b.avatarId,presetId:b.presetId,autoBind:!1,charName:b.charName,lockToChatIfEnabled:!0})},40))},0);return}const i=It(),c=t.querySelector('.popup-controls .popup-button-custom[data-result="2"]'),p=e.querySelector("h3")?.textContent?.trim()||"";t.classList.add("st-pw-chat-picker-dialog"),Array.from(e.children).forEach(b=>{b instanceof HTMLElement&&(b.style.display="none")});const u=document.createElement("div");u.className="st-pw-chat-picker-host",u.addEventListener("mousedown",b=>b.stopPropagation()),u.addEventListener("touchstart",b=>b.stopPropagation(),{passive:!0}),e.appendChild(u);const m=i?.name?`为「${i.name}」选择聊天 User`:p||"选择聊天 User 人设";Ze(u,{title:m,subtitle:r.size>0?`已关联 ${r.size} 套人设，也可切到全部分组任选`:"",currentChar:i,connectedIds:[...r.keys()],highlightedIds:n,hasRemoveAllBtn:!!c,onSelect:async({avatarId:b,presetId:f,autoBind:w})=>{w&&i?.name&&await Et(b,i.name,{skipRefresh:!0});const $=r.get(b);$?($.click(),setTimeout(async()=>{try{if(ot(b).lastUsedAt=Date.now(),f){const g=tt().find(S=>S.avatarId===b);g&&await ke(g,f)}M(),O()}catch{}},60)):(he(t),setTimeout(async()=>{await be({avatarId:b,presetId:f,autoBind:!1,charName:i?.name||"",lockToChatIfEnabled:!0})},40))},onKeepCurrent:()=>{he(t)},onRemoveAll:async()=>{if(i?.name){const b=i.name.toLowerCase();for(const f of tt())f.meta.boundCharacters.some(w=>w.toLowerCase()===b)&&(f.meta.boundCharacters=f.meta.boundCharacters.filter(w=>w.toLowerCase()!==b));M(),U()}c?c.click():he(t),setTimeout(()=>O(),50)},onOpenWardrobe:()=>{he(t),setTimeout(()=>Jt(),40)}})}function Os(t){if(!(t instanceof HTMLElement)||t.dataset.stPwNewChatEnhanced==="1"||!Y().takeoverChatPersonaSelector)return;const e=t.querySelector("#del_chat_checkbox"),a=t.querySelector(".popup-content");if(!e||!a)return;t.dataset.stPwNewChatEnhanced="1",s.pendingNewChatPersonaChoice=null;const r=It();let n=!1,i="",c="",p=!1;const u=document.createElement("div");u.className="st-pw-newchat-inline-box",u.addEventListener("mousedown",b=>b.stopPropagation()),u.addEventListener("touchstart",b=>b.stopPropagation(),{passive:!0}),a.appendChild(u),t.querySelector(".popup-button-ok")?.addEventListener("click",()=>{i&&(s.pendingNewChatPersonaChoice={avatarId:i,presetId:c,autoBind:p,charName:r?.name||"",confirmed:!0,consumedByPopup:!1,appliedFallback:!1,suppressPopupUntil:Date.now()+5e3})},!0),t.querySelector(".popup-button-cancel")?.addEventListener("click",()=>{s.pendingNewChatPersonaChoice=null}),t.addEventListener("cancel",()=>{s.pendingNewChatPersonaChoice=null});function m(){const b=tt(),f=b.find(S=>S.isActive)||b[0]||null,w=i&&b.find(S=>S.avatarId===i)||f,$=c&&w?(w.meta?.presets||[]).find(S=>S.id===c):null,g=r?.name?b.filter(S=>S.meta.boundCharacters.some(o=>o.toLowerCase()===r.name.toLowerCase())).length:0;if(t.classList.toggle("st-pw-newchat-expanded-dialog",n),u.innerHTML=`
      <div class="st-pw-newchat-bar ${i?"has-explicit-choice":""}">
        <div class="st-pw-newchat-cur">
          ${w?`<img class="st-pw-newchat-avatar b-loaded loaded" src="${y(w.avatarUrl)}" data-avatar-id="${y(w.avatarId)}" data-fallback-src="${y(Ot(w.avatarId))}" alt="" />`:""}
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
          <i class="fa-solid fa-id-card-clip"></i> ${n?"收起列表 ▴":"按分组选人设 ▾"}
        </button>
      </div>
      ${n?'<div class="st-pw-newchat-picker-mount"></div>':""}
    `,Dt(u),u.querySelector(".st-pw-newchat-toggle-btn")?.addEventListener("click",S=>{S.stopPropagation(),n=!n,m()}),n){const S=u.querySelector(".st-pw-newchat-picker-mount");Ze(S,{currentChar:r,selectedAvatarId:i||f?.avatarId||"",compactEmbed:!0,onSelect:async({avatarId:o,presetId:l,autoBind:d})=>{i=o,c=l||"",p=!!d,n=!1,m()}})}}m()}function Rs(t,e=[]){let a=document.querySelector("#st_pw_chat_picker_modal");a||(a=document.createElement("div"),a.id="st_pw_chat_picker_modal",a.className="st-pw-modal-backdrop",document.body.appendChild(a)),Ht(a),a.classList.remove("st-pw-hidden"),a.innerHTML=`
    <div class="st-pw-wb-dialog st-pw-standalone-picker-dialog" role="dialog" aria-modal="true">
      <div class="st-pw-chat-picker-host"></div>
    </div>
  `;const r=a.querySelector(".st-pw-chat-picker-host");Ze(r,{title:t?.name?`为「${t.name}」选择本次聊天 User`:"选择聊天 User 人设",subtitle:e.length>0?`检测到 ${e.length} 套关联人设`:"",currentChar:t,connectedIds:e.map(n=>n.avatarId),onSelect:async({avatarId:n,presetId:i,autoBind:c})=>{a.classList.add("st-pw-hidden"),await be({avatarId:n,presetId:i,autoBind:c,charName:t?.name||"",lockToChatIfEnabled:!0})},onKeepCurrent:()=>{a.classList.add("st-pw-hidden")},onOpenWardrobe:()=>{a.classList.add("st-pw-hidden"),Jt()}})}function Da(t){t instanceof HTMLElement&&t.matches?.("dialog.popup")&&(t.querySelector(".persona-list.avatars_inline")?js(t):t.querySelector("#del_chat_checkbox")&&Os(t))}function Ds(){if(s.popupObserver||typeof MutationObserver!="function"||!document.body)return;try{document.querySelectorAll("dialog.popup").forEach(e=>Da(e))}catch{}const t=new MutationObserver(e=>{for(const a of e)for(const r of a.addedNodes||[])r instanceof HTMLElement&&Da(r)});try{t.observe(document.body,{childList:!0}),s.popupObserver=t,s.disposers.push(()=>{t.disconnect(),s.popupObserver=null})}catch{}}function Fs(){Wt(),O();const t=Y();if(s.pendingNewChatPersonaChoice&&s.pendingNewChatPersonaChoice.confirmed&&s.pendingNewChatPersonaChoice.suppressPopupUntil>Date.now()){const e=s.pendingNewChatPersonaChoice;setTimeout(async()=>{e.consumedByPopup||e.appliedFallback||(e.appliedFallback=!0,await be({avatarId:e.avatarId,presetId:e.presetId,autoBind:e.autoBind,charName:e.charName,lockToChatIfEnabled:!0}))},320);return}try{const e=It();if(!e?.name)return;const a=tt().filter(r=>r.meta.boundCharacters.some(n=>n.toLowerCase()===e.name.toLowerCase()));if(typeof s.hostPersonasModule?.setCharacterDedicatedPersonaEntries=="function"&&a.length>=1){const r=V();if(a.length>=2&&e.avatar){const p=(r.characters||[]).find(u=>u?.avatar===e.avatar);p&&ce(p).length>0&&s.hostPersonasModule.setCharacterDedicatedPersonaEntries(e.avatar,[],{restoreRemovedToGlobal:!0}).catch(()=>{})}const n=(Array.isArray(r.chat)?r.chat:[]).some(p=>p?.is_user),i=!!r.chatMetadata?.persona,c=`${e.avatar||e.name}::${r.chatId||""}`;if(!n&&!i&&s.lastLukerPromptedChatKey!==c){if(a.length>=2&&t.takeoverChatPersonaSelector){s.lastLukerPromptedChatKey=c,setTimeout(()=>{document.querySelector("dialog.st-pw-chat-picker-dialog[open]")||Rs(e,a)},90);return}if(a.length===1&&t.autoSwitchOnCharacterChat){s.lastLukerPromptedChatKey=c,setTimeout(()=>{be({avatarId:a[0].avatarId,charName:e.name,lockToChatIfEnabled:!0})},90);return}}}if(!t.autoSwitchOnCharacterChat)return;if(a.length>0&&!a.some(r=>r.isActive)){const r=a.map(n=>n.name).join(" / ");globalThis.toastr?.info?.(`当前角色「${e.name}」组内有 ${a.length} 套人设：${r}`)}}catch{}}function Ws(){try{const t=V(),{SlashCommandParser:e,SlashCommand:a,SlashCommandArgument:r,ARGUMENT_TYPE:n}=t;if(!e?.addCommandObject||!a?.fromProps||e.commands?.pwardrobe)return;e.addCommandObject(a.fromProps({name:"pwardrobe",aliases:["userwardrobe"],callback:async(i,c)=>{const p=String(c??"").trim();if(!p)return Jt(),"";const u=tt().find(m=>m.name.toLowerCase()===p.toLowerCase()||m.avatarId.toLowerCase()===p.toLowerCase());return u?(await pe(u.avatarId),u.name):(Jt(),"")},unnamedArgumentList:r?.fromProps?[r.fromProps({description:"User 名字（留空打开管理面板）",typeList:n?.STRING?[n.STRING]:["string"],isRequired:!1})]:[],helpString:"<div>打开 User 人设管理，或直接按名字切换当前 User。</div>"}))}catch(t){console.warn(`[${Z}] 注册斜杠命令跳过:`,t)}}async function Fa(t){const e=String(t||"").trim();if(!e)return;const a=[`User Avatars/${encodeURIComponent(e)}`];try{const r=V();typeof r.getThumbnailUrl=="function"&&!s.personaThumbnailUnsupported&&a.push(r.getThumbnailUrl("persona",e))}catch{}await Promise.all(a.map(r=>fetch(r,{cache:"reload"}).catch(()=>{})))}function Hs(){const t="__TAURITAVERN_HANDLE_BACK__";if(globalThis[t]?._stPwWrapped||!Te()&&typeof globalThis[t]!="function")return;const e=typeof globalThis[t]=="function"?globalThis[t]:null,a=()=>pa()?e?!!e():!1:Ia()?!0:e?!!e():!1;a._stPwWrapped=!0,a._stPwPrev=e,globalThis[t]=a,s.disposers.push(()=>{globalThis[t]===a&&(e?globalThis[t]=e:delete globalThis[t])})}async function Wa(){try{const t=V(),e=typeof t.getRequestHeaders=="function"?t.getRequestHeaders():{},a=await fetch("/api/extensions/discover",{method:"GET",headers:e});if(!a.ok)return{found:!1,isGlobal:!1};const r=await a.json();if(!Array.isArray(r))return{found:!1,isGlobal:!1};const n=r.find(i=>i?.name===la||String(i?.name||"").endsWith(`/${Z}`));return{found:!!n,isGlobal:n?.type==="global"}}catch{return{found:!1,isGlobal:!1}}}async function Bs({manual:t=!1}={}){if(s.isCheckingUpdate||s.isUpdatingExtension)return!1;if(!t){if(!Y().autoCheckUpdate)return!1;try{globalThis.sessionStorage?.getItem(ee)==="1"&&(s.updateAvailable=!0,U(),O());const r=Number(globalThis.sessionStorage?.getItem(Ee)||0);if(r>0&&Date.now()-r<ss)return s.updateAvailable}catch{}}s.isCheckingUpdate=!0,t&&(U(),O());const e=typeof AbortController<"u"?new AbortController:null,a=e?setTimeout(()=>e.abort(),12e3):null;try{const r=await Wa();s.updateScopeGlobal=r.isGlobal;const n=V(),i=typeof n.getRequestHeaders=="function"?n.getRequestHeaders():{"Content-Type":"application/json"},c=await fetch("/api/extensions/version",{method:"POST",headers:i,body:JSON.stringify({extensionName:Z,global:r.isGlobal}),...e?{signal:e.signal}:{}});if(!c.ok)return t&&globalThis.toastr?.warning?.("无法连接更新检查接口，请确认酒馆网络通畅或在扩展管理中查看"),!1;const p=await c.json();try{globalThis.sessionStorage?.setItem(Ee,String(Date.now()))}catch{}if(!p?.remoteUrl){s.updateAvailable=!1;try{globalThis.sessionStorage?.removeItem(ee)}catch{}return t&&globalThis.toastr?.info?.("当前为本地文件夹拷贝安装（未绑定 Git 仓库），如需在线一键更新建议通过仓库链接安装"),!1}if(p.isUpToDate===!1){s.updateAvailable=!0,t&&(s.updateDismissedThisSession=!1);try{globalThis.sessionStorage?.setItem(ee,"1")}catch{}return(t||!s.hasShownAutoUpdateToast)&&(s.hasShownAutoUpdateToast=!0,globalThis.toastr?.info?.("检测到新版本可更新！打开人设栏点顶部「一键更新」即可直接升级。","User 人设管理 · 发现新版本 ✨",{timeOut:8500,onclick:()=>{Jt()}})),!0}s.updateAvailable=!1;try{globalThis.sessionStorage?.removeItem(ee)}catch{}if(t){const u=p.currentCommitHash?` · ${String(p.currentCommitHash).slice(0,7)}`:"";globalThis.toastr?.success?.(`当前已是最新版本 (v${as}${u})`)}return!1}catch{return t&&globalThis.toastr?.warning?.("检查更新超时，请稍后再试或前往扩展管理手动更新"),!1}finally{a&&clearTimeout(a),s.isCheckingUpdate=!1,U(),O()}}async function Gs(){if(s.isUpdatingExtension)return!1;s.isUpdatingExtension=!0,U(),O();try{const t=await Wa(),e=V(),a=typeof e.getRequestHeaders=="function"?e.getRequestHeaders():{"Content-Type":"application/json"},r=await fetch("/api/extensions/update",{method:"POST",headers:a,body:JSON.stringify({extensionName:Z,global:t.isGlobal})});if(!r.ok){const n=await r.text().catch(()=>"");return globalThis.toastr?.error?.(`自动更新未完成：${n||r.statusText}（可前往酒馆扩展管理中手动更新）`),!1}s.updateAvailable=!1,s.updateDismissedThisSession=!1;try{globalThis.sessionStorage?.removeItem(ee),globalThis.sessionStorage?.setItem(Ee,String(Date.now()))}catch{}return await Promise.all(["index.js","style.css","manifest.json"].map(n=>fetch(`/scripts/extensions/${la}/${n}`,{cache:"reload"}).catch(()=>{}))),s.isUpdatingExtension=!1,U(),O(),await St("更新已完成 ✨","User 人设管理已拉取最新版本并刷新缓存！现在立即重新加载页面使新功能生效吗？")?(M(),location.reload()):globalThis.toastr?.success?.("更新已完成，下次刷新页面后生效"),!0}catch(t){return globalThis.toastr?.error?.(`更新失败：${t?.message||t}`),!1}finally{s.isUpdatingExtension&&(s.isUpdatingExtension=!1,U(),O())}}async function Ha(){if(s.initialized)return;s.initialized=!0,ma(),await da(),await vt(),await ft(),Y(),ie(),le(),Ws(),hs(),Ds(),Wt(),O(),ne(450),s.updateCheckTimerId&&clearTimeout(s.updateCheckTimerId),s.updateCheckTimerId=setTimeout(()=>{s.updateCheckTimerId=null},3200);const t=c=>{if(s.lastUserInteractionAt=Date.now(),c.key==="Escape"){if(pa())return;Ia()&&c.stopPropagation()}};document.addEventListener("keydown",t),s.disposers.push(()=>document.removeEventListener("keydown",t));const e=()=>{s.lastUserInteractionAt=Date.now()};document.addEventListener("mousedown",e,{passive:!0}),document.addEventListener("touchstart",e,{passive:!0}),s.disposers.push(()=>{document.removeEventListener("mousedown",e),document.removeEventListener("touchstart",e)});const a=setInterval(()=>{try{if(document.hidden||Date.now()-s.lastUserInteractionAt>12e4)return;const c=V(),p=dt();if(!p)return;let u="",m="";if(c.groupId){const w=(Array.isArray(c.groups)?c.groups:[]).find($=>String($?.id)===String(c.groupId));if(!w)return;u=String(w.avatar_url||`group:${w.id}`).trim(),m=String(w.chat_id||c.chatId||(typeof c.getCurrentChatId=="function"?c.getCurrentChatId():"")||"active_group_chat").replace(/\.jsonl$/i,"").trim()}else{const w=c.characterId;if(w==null||Number(w)<0)return;const $=c.characters?.[w];if(!$?.avatar)return;u=String($.avatar).trim(),m=String($.chat||c.chatId||(typeof c.getCurrentChatId=="function"?c.getCurrentChatId():"")||"active_chat").replace(/\.jsonl$/i,"").trim()}if(!u||!m)return;const b=ot(p),f=`${u}::${m}`;b.usageStats.chats[f]?(b.usageStats.chats[f].durationMs=(Number(b.usageStats.chats[f].durationMs)||0)+15e3,b.usageStats.chats[f].lastActive=Date.now()):b.usageStats.extraLiveMs=(Number(b.usageStats.extraLiveMs)||0)+15e3,s.lastUsageDirty=!0}catch{}},15e3);s.disposers.push(()=>clearInterval(a));const r=()=>{document.hidden&&s.lastUsageDirty&&(s.lastUsageDirty=!1,M())};document.addEventListener("visibilitychange",r),s.disposers.push(()=>document.removeEventListener("visibilitychange",r));const n=c=>{const p=c.target;if(!(p instanceof HTMLInputElement)||p.id!=="avatar_upload_file"||!p.files||p.files.length===0)return;const u=document.querySelector("#avatar_upload_overwrite")?.value?.trim()||dt();for(const m of[700,2e3,4200])setTimeout(async()=>{const b=Date.now();u&&(s.avatarCacheBust.set(u,b),await Fa(u));const f=dt();f&&(s.avatarCacheBust.set(f,b),f!==u&&await Fa(f)),await ft(),U(),O()},m)};document.addEventListener("change",n,!0),s.disposers.push(()=>document.removeEventListener("change",n,!0));const i=document.querySelector("#persona-management-button > .drawer-toggle");if(i){const c=p=>{p?.target&&document.querySelector("#PersonaManagement")?.contains(p.target)||setTimeout(()=>{Ct(),ne(120)},30)};i.addEventListener("click",c),s.disposers.push(()=>i.removeEventListener("click",c))}try{const c=V(),{eventSource:p}=c,u=c.eventTypes||c.event_types;if(p&&u){const m=(w,$)=>{w&&(p.on(w,$),s.disposers.push(()=>p.removeListener?.(w,$)))},b=async()=>{await da(),await vt(),Hs(),await ft(),ie(),le(),U(),Wt(),O(),ne(350)},f=()=>{s.lastUserInteractionAt=Date.now(),s.lastUsageDirty&&(s.lastUsageDirty=!1,M()),Wt(),O()};m(u.APP_READY,b),m(u.SETTINGS_LOADED_AFTER,b),m(u.EXTENSION_SETTINGS_LOADED,b),m(u.CHAT_LOADED,()=>{Wt(),O(),ne(300)}),m(u.CHAT_CHANGED,()=>{s.lastUsageDirty&&(s.lastUsageDirty=!1,M()),Fs(),ne(300)}),m(u.MESSAGE_SENT,f),m(u.MESSAGE_RECEIVED,f),m(u.GENERATION_ENDED,f),m(u.SETTINGS_UPDATED,O),m(u.WORLDINFO_UPDATED,()=>{s.worldbookCache.clear(),O()}),m(u.PERSONA_CHANGED,()=>{Wt(),O()}),m(u.PERSONA_CREATED,async()=>{await ft(),U(),O()}),m(u.PERSONA_UPDATED,()=>{U(),O()}),m(u.PERSONA_RENAMED,()=>{U(),O()}),m(u.PERSONA_DELETED,async()=>{await ft(),U(),O()})}}catch(c){console.warn(`[${Z}] 事件订阅警告:`,c)}}async function zs(){await Ha()}async function Vs(){for(s.updateCheckTimerId&&(clearTimeout(s.updateCheckTimerId),s.updateCheckTimerId=null),s.harvestTimerId&&(clearTimeout(s.harvestTimerId),s.harvestTimerId=null),s.autoStatsScanTimerId&&(clearTimeout(s.autoStatsScanTimerId),s.autoStatsScanTimerId=null),s.avatarCacheSaveTimer&&(clearTimeout(s.avatarCacheSaveTimer),s.avatarCacheSaveTimer=null);s.disposers.length;){const t=s.disposers.pop();try{t?.()}catch{}}Xt(),os(),document.querySelector("#PersonaManagement")?.classList.remove("st-pw-harvesting-drawer"),ye(document.querySelector("#PersonaManagement .persona_management_left_column")),document.querySelector("#st_pw_inline_left_panel")?.remove(),document.querySelector("#st_pw_group_member_modal")?.remove(),document.querySelector("#st_pw_chat_picker_modal")?.remove(),document.querySelector("#stm_pw_wardrobe_modal")?.remove(),document.querySelector("#st_pw_wb_inspector_modal")?.remove(),document.querySelector("#st_pw_preview_modal")?.remove(),document.querySelector("#st_pw_native_persona_helper")?.remove(),document.querySelector("#st_pw_topbar_btn")?.remove(),document.querySelector("#st_pw_wand_btn")?.remove(),document.querySelector("#st_persona_wardrobe_settings")?.remove(),document.querySelector("#st_pw_share_pack_file_input")?.remove(),s.worldbookCache.clear(),s.initialized=!1}async function Qs(){s.worldbookCache.clear()}async function ta({backgroundHooks:t=!1}={}){s.initialized||(t?await Ha():(ma(),await vt(),await ft(),Y(),ie()))}async function Ks(t,e={}){if(await ta({backgroundHooks:!1}),!t.isConnected)return;s.inlineOptions=e;const{initialAvatarId:a}=e;s.wardrobeDetailPage=!!a,s.wardrobeReorderParent=null,s.wardrobeListScrollers=[],s.wardrobeExpandedBlocks=new Set;const r=tt(),n=dt();a?s.selectedAvatarId=a:(!s.selectedAvatarId||!r.some(c=>c.avatarId===s.selectedAvatarId))&&(s.selectedAvatarId=n||r[0]?.avatarId||null);let i=document.querySelector("#stm_pw_wardrobe_modal");i||(i=document.createElement("div"),i.id="stm_pw_wardrobe_modal"),i.className="st-pw-modal-backdrop stm-embedded-wardrobe",i.parentElement!==t&&(t.innerHTML="",t.appendChild(i)),Ht(i),Dt(i),i.classList.remove("st-pw-hidden"),U(),At({force:!0})}function Ys(){s.editorResizeObserver?.disconnect(),s.editorResizeObserver=null,s.inlineOptions=null,s.wardrobeListScrollers=[],s.wardrobeDraft=null;const t=document.querySelector("#stm_pw_wardrobe_modal");t&&t.classList.contains("stm-embedded-wardrobe")&&(t.classList.add("st-pw-hidden"),t.remove())}async function Js(t=null){await ta({backgroundHooks:!1}),s.inlineOptions=null;const e=document.querySelector("#stm_pw_wardrobe_modal");e&&e.classList.contains("stm-embedded-wardrobe")&&(e.classList.remove("stm-embedded-wardrobe"),document.body.appendChild(e)),Ce(t)}async function Xs(t,e,a,r){typeof globalThis.PersonaWardrobe_interceptGeneration=="function"&&await globalThis.PersonaWardrobe_interceptGeneration(t,e,a,r)}export{Ke as clonePersonaVariant,ta as ensureBundledWardrobeInitialized,Ye as exportPersonaSharePack,Ca as importPersonaSharePackData,Ks as mountInlineWardrobe,zs as onActivate,Qs as onClean,Vs as onDisable,Js as openStandaloneWardrobeModal,Xs as runBundledWardrobeInterceptor,Ys as unmountInlineWardrobe};
