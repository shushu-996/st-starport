import{bs as ea,bt as za,bu as Ga,bv as Va,bw as Ja,bx as Qa,by as Ya,t as aa,bz as Ka}from"./chunk-index-mTMSL8tP.js";function sa(t,e=[]){const a=new Set(t);return[...e.filter(s=>a.delete(s)),...a]}function Za(t,e,a,s,r=""){if(e===a)return t;const o=u=>u.split("/")[0];if(r){const u=t.filter(f=>f!==r&&o(f)===r);if(!u.includes(e)||!u.includes(a))return t;const h=u.filter(f=>f!==e);h.splice(h.indexOf(a)+Number(s),0,e);let b=0;return t.map(f=>f!==r&&o(f)===r?h[b++]:f)}const l=new Map;for(const u of t){const h=o(u);l.has(h)||l.set(h,[]),l.get(h).push(u)}if(!l.has(e)||!l.has(a))return t;const c=[...l.keys()].filter(u=>u!==e);return c.splice(c.indexOf(a)+Number(s),0,e),c.flatMap(u=>l.get(u))}const Ie=12*1024**2,ra=64*1024**2,Xa=["image/png","image/jpeg","image/webp","image/gif"];function na(t){const e=(a,s=0)=>a.every((r,o)=>t[s+o]===r);if(e([137,80,78,71,13,10,26,10]))return"image/png";if(e([255,216,255]))return"image/jpeg";if(e([71,73,70,56])&&(t[4]===55||t[4]===57)&&t[5]===97)return"image/gif";if(e([82,73,70,70])&&e([87,69,66,80],8))return"image/webp"}const oa=t=>({name:typeof t.name=="string"&&t.name?t.name.slice(0,300):"头像",...t.original===!0?{original:!0}:{},...typeof t.sourceHash=="string"?{sourceHash:t.sourceHash.slice(0,512)}:{}}),ia=t=>({enabled:t.enabled===!0,interval:Ga(typeof t.interval=="number"?t.interval:1),mode:t.mode==="random"?"random":"ordered"});function ts(t=fetch){const e=[],a=new Map;let s=0;return{assets:e,async add(r){if(!r.images.length)return;const o=[];for(const l of r.images){const c=ea(l.path);if(!c)throw new Error("轮换池中有无法读取的图片地址");let u=a.get(c);if(u===void 0){const h=await t(c,{mode:"same-origin",redirect:"error"});if(!h.ok)throw new Error(`读不到轮换图片「${l.name}」`);const b=await h.blob();if(b.size>Ie)throw new Error(`轮换图片「${l.name}」超过 12 MB`);const f=new Uint8Array(await b.arrayBuffer()),g=na(f);if(!g)throw new Error(`轮换图片「${l.name}」不是支持的图片格式`);if(s+=Math.ceil(f.length/3)*4,s>ra)throw new Error("轮换图片打包后超过 64 MB，请分批导出");u=e.push(`data:${g};base64,${za(f)}`)-1,a.set(c,u)}o.push({asset:u,...oa({...l})})}return{...ia(r),images:o}}}}function es(t){if(typeof t!="string"||t.length>Ie*4/3+80)return;const e=t.indexOf(","),a=Xa.find(r=>t.slice(0,e)===`data:${r};base64`);if(!a)return;const s=t.slice(e+1);if(!(!s||s.length%4!==0||/[^A-Za-z0-9+/=]/.test(s)))try{const r=atob(s);if(r.length>Ie)return;const o=Uint8Array.from(r,l=>l.charCodeAt(0));return na(o)!==a?void 0:new File([o],"头像",{type:a})}catch{return}}function as(t,e){const a=new Map;let s=0;async function r(o){const l=Array.isArray(t)?t[o]:null;if(typeof l!="string"||s+l.length>ra)return;s+=l.length;const c=es(l);if(c)try{return ea((await e(c)).path)}catch{return}}return async o=>{if(!o||typeof o!="object")return{skipped:0};const l=o;if(!Array.isArray(l.images))return{skipped:0};const c=[];for(const h of l.images){if(!h||typeof h!="object"||!Number.isSafeInteger(h.asset)||h.asset<0)continue;a.has(h.asset)||a.set(h.asset,r(h.asset));const b=await a.get(h.asset);b&&c.push({path:b,...oa(h)})}const u=l.images.length-c.length;return c.length?{rotation:{...ia(l),images:c},skipped:u}:{skipped:u}}}const X="st-persona-wardrobe",la="third-party/st-persona-wardrobe",ss="1.8.0",rs=900*1e3,Le="st_pw_last_update_check_ts",ee="st_pw_update_available_cache",ns=new Set(["现代都市","西幻奇幻","赛博科幻","古风仙侠","无限流/规则","古风","现代","西幻","科幻","无限流"]),ca=Object.freeze({enabled:!0,enhanceNativePersonaPanel:!0,takeoverChatPersonaSelector:!0,showTopbarButton:!1,showWandButton:!0,autoSwitchOnCharacterChat:!0,autoGroupSameName:!1,excludedAutoSameNames:[],autoCheckUpdate:!0,scanDepth:5,sortBy:"default",viewMode:"standard",collapsedSections:[],collapsedRightBlocks:[],groups:[],profiles:{},avatarUrlCache:{}}),xe=6,n={initialized:!1,disposers:[],activeFilter:"all",collapsedSections:new Set,hydratedCollapsedFromSettings:!1,expandedBoundCharsForAvatar:new Set,popupObserver:null,pendingNewChatPersonaChoice:null,lastLukerPromptedChatKey:"",batchAssignTarget:null,searchQuery:"",selectedAvatarId:null,multiSelectMode:!1,multiSelectedIds:new Set,lastMultiClickedAvatarId:"",expandedTraitIdx:null,showStatsDetail:!1,isScanningHistory:!1,scanProgressText:"",wardrobeScanProgress:null,hasCompletedAutoStatsScan:!1,autoStatsScanTimerId:null,cachedHostCharacters:[],lastUserInteractionAt:Date.now(),useRawNativeLeftList:!1,diskAvatarSet:null,diskAvatarFetched:!1,personaThumbnailUnsupported:!1,avatarCacheBust:new Map,resolvedExternalAvatars:new Map,whitePlaceholderIds:new Set,isHarvestingAvatars:!1,hasCompletedFullHarvestThisSession:!1,harvestTimerId:null,avatarCacheSaveTimer:null,_probeCanvas:null,lastLeftRenderedHtml:"",lastRightRenderedHtml:"",lastModalRenderedHtml:"",inlineOptions:null,savedInlineListScrollTop:0,desktopSidebarWidth:0,editorResizeObserver:null,savedModalListScrollTop:0,savedModalDetailScrollTop:0,lastUsageDirty:!1,lastExcludedOrphanCount:0,lastMergedDuplicateCount:0,worldbookCache:new Map,lastPromptInjectedSummary:[],minimizedReturnPill:null,updateAvailable:!1,updateDismissedThisSession:!1,updateScopeGlobal:!1,isCheckingUpdate:!1,isUpdatingExtension:!1,updateCheckTimerId:null,hasShownAutoUpdateToast:!1,hostPersonasModule:null,hostWorldInfoModule:null,hostPopupModule:null};function Te(){return!!(globalThis.__TAURITAVERN__||globalThis.__TAURITAVERN_MAIN_READY__||globalThis.__TAURI_RUNNING__||globalThis.__TAURI__)}async function da(){const t=globalThis.__TAURITAVERN__?.ready??globalThis.__TAURITAVERN_MAIN_READY__;if(t&&typeof t.then=="function")try{await Promise.race([t,new Promise(e=>setTimeout(e,8e3))])}catch(e){console.warn(`[${X}] 等待 TauriTavern 就绪返回告警:`,e)}}function j(){n.lastLeftRenderedHtml="",n.lastRightRenderedHtml="",n.lastModalRenderedHtml=""}async function ft(){try{const t=Q(),e=typeof t.getRequestHeaders=="function"?{...t.getRequestHeaders({omitContentType:!0})}:{};delete e["Content-Type"],delete e["content-type"];const a=await fetch("/api/avatars/get",{method:"POST",headers:e});if(a.ok){const s=await a.json();if(Array.isArray(s))return n.diskAvatarSet=new Set(s.map(r=>String(r||"").trim()).filter(Boolean)),n.diskAvatarFetched=!0,n.diskAvatarSet}}catch(t){console.warn(`[${X}] 读取 /api/avatars/get 跳过:`,t)}return n.diskAvatarSet}function Q(){const t=globalThis.SillyTavern?.getContext?.();if(!t)throw new Error(`[${X}] SillyTavern.getContext() 不可用`);return t}async function vt(){if(!n.hostPersonasModule)try{n.hostPersonasModule=await import("/scripts/personas.js")}catch{try{n.hostPersonasModule=await import("/scripts/personas.js")}catch{}}if(!n.hostWorldInfoModule)try{n.hostWorldInfoModule=await import("/scripts/world-info.js")}catch{try{n.hostWorldInfoModule=await import("/scripts/world-info.js")}catch{}}if(!n.hostPopupModule)try{n.hostPopupModule=await import("/scripts/popup.js")}catch{try{n.hostPopupModule=await import("/scripts/popup.js")}catch{}}}function L(t){const e=globalThis.SillyTavern?.libs?.DOMPurify;return e?.sanitize?e.sanitize(String(t??"")):String(t??"").replaceAll("&","&amp;").replaceAll("<","&lt;").replaceAll(">","&gt;").replaceAll('"',"&quot;").replaceAll("'","&#39;")}function y(t){return String(t??"").replaceAll("&","&amp;").replaceAll('"',"&quot;").replaceAll("'","&#39;").replaceAll("<","&lt;").replaceAll(">","&gt;")}function pa(){if(document.querySelector("dialog[open]:not([closing])"))return!0;const t=document.querySelector("#dialogue_popup");return!!(t&&Ea(t))}async function ae(t,e="",{subtitle:a="",placeholder:s=""}={}){const r=y(t||""),o=a?y(a):null,l=String(e??"");try{const c=Q(),u=c.Popup||n.hostPopupModule?.Popup;if(typeof u?.show?.input=="function"){const f=await u.show.input(r,o,l,{placeholder:s,rows:1});return f==null?null:String(f)}const h=c.callGenericPopup||n.hostPopupModule?.callGenericPopup,b=c.POPUP_TYPE?.INPUT??n.hostPopupModule?.POPUP_TYPE?.INPUT??2;if(typeof h=="function"){const f=o?`<h3>${r}</h3><div>${o}</div>`:r,g=await h(f,b,l,{placeholder:s,rows:1});return g===!1||g===null||g===void 0?null:String(g)}}catch(c){console.warn(`[${X}] Popup.show.input 降级:`,c)}return!Te()&&typeof window.prompt=="function"?window.prompt(a?`${t}
${a}`:t,l):null}async function St(t,e=""){const a=y(t||""),s=e?y(e):null;try{const r=Q(),o=r.Popup||n.hostPopupModule?.Popup;if(typeof o?.show?.confirm=="function")return!!await o.show.confirm(a,s);const l=r.callGenericPopup||n.hostPopupModule?.callGenericPopup,c=r.POPUP_TYPE?.CONFIRM??n.hostPopupModule?.POPUP_TYPE?.CONFIRM??1;if(typeof l=="function"){const u=s?`<h3>${a}</h3><div>${s}</div>`:a;return!!await l(u,c)}}catch(r){console.warn(`[${X}] Popup.show.confirm 降级:`,r)}return!Te()&&typeof window.confirm=="function"?window.confirm(e?`${t}
${e}`:t):!1}function Y(){const t=Q();t.extensionSettings[X]||(t.extensionSettings[X]=structuredClone(ca));const e=t.extensionSettings[X];for(const[a,s]of Object.entries(ca))(!Object.hasOwn(e,a)||e[a]===void 0)&&(e[a]=structuredClone(s));if(Array.isArray(e.groups)||(e.groups=[]),Array.isArray(e.excludedAutoSameNames)||(e.excludedAutoSameNames=[]),e.autoGroupSameName=!!e.autoGroupSameName,Array.isArray(e.collapsedSections)||(e.collapsedSections=[]),Array.isArray(e.collapsedRightBlocks)||(e.collapsedRightBlocks=[]),["default","recent","duration","chats","fav","name"].includes(e.sortBy)||(e.sortBy="default"),["standard","compact","grid"].includes(e.viewMode)||(e.viewMode="standard"),n.hydratedCollapsedFromSettings||(n.collapsedSections=new Set(e.collapsedSections.map(a=>String(a||"").trim()).filter(Boolean)),n.hydratedCollapsedFromSettings=!0),(!e.profiles||typeof e.profiles!="object")&&(e.profiles={}),!e.avatarUrlCache||typeof e.avatarUrlCache!="object")e.avatarUrlCache={};else for(const[a,s]of Object.entries(e.avatarUrlCache))ut(s)&&delete e.avatarUrlCache[a];if(!e._cleanedLegacyPresetGroups){const a=new Set(Object.values(e.profiles).flatMap(s=>Array.isArray(s?.groups)?s.groups:[s?.group]).map(s=>String(s||"").trim()).filter(Boolean));e.groups=e.groups.filter(s=>!ns.has(s)||a.has(s)),e._cleanedLegacyPresetGroups=!0}return e._migratedHideRedundantTopbar||(e.showTopbarButton=!1,e._migratedHideRedundantTopbar=!0),e._defaultCollapsedOtherCharsArchive||(e.collapsedSections.includes("other_chars_archive")||e.collapsedSections.push("other_chars_archive"),n.collapsedSections.add("other_chars_archive"),e._defaultCollapsedOtherCharsArchive=!0),e}function M(){try{Q().saveSettingsDebounced?.()}catch(t){console.warn(`[${X}] saveSettingsDebounced 失败:`,t)}}const os=["--st-pw-base-tint","--st-pw-chat-tint","--st-pw-text","--st-pw-em","--st-pw-accent","--st-pw-dialog-bg","--st-pw-card-bg","--st-pw-card-inner-bg","--st-pw-header-bg","--st-pw-parent-header-bg","--st-pw-subfolder-bg","--st-pw-input-bg","--st-pw-pill-bg","--st-pw-pill-active-bg","--st-pw-btn-bg","--st-pw-hover-bg","--st-pw-selected-bg","--st-pw-badge-bg","--st-pw-border","--st-pw-border-subtle","--st-pw-border-strong","--st-pw-shadow"];function ua(t){const e=String(t||"").trim();if(!e||e==="transparent"||e==="none")return null;const a=e.match(/^rgba?\(\s*([\d.]+)\s*[, ]\s*([\d.]+)\s*[, ]\s*([\d.]+)(?:\s*[,/]\s*([\d.]+%?))?\s*\)$/i);if(a){const r=Math.max(0,Math.min(255,Math.round(Number(a[1])||0))),o=Math.max(0,Math.min(255,Math.round(Number(a[2])||0))),l=Math.max(0,Math.min(255,Math.round(Number(a[3])||0)));let c=1;if(a[4]!==void 0){const u=String(a[4]).trim();c=u.endsWith("%")?parseFloat(u)/100:parseFloat(u),Number.isNaN(c)&&(c=1)}return{r,g:o,b:l,a:Math.max(0,Math.min(1,c))}}const s=e.match(/^#([0-9a-f]{3,8})$/i);if(s){const r=s[1];if(r.length===3||r.length===4){const o=parseInt(r[0]+r[0],16),l=parseInt(r[1]+r[1],16),c=parseInt(r[2]+r[2],16),u=r.length===4?parseInt(r[3]+r[3],16)/255:1;return{r:o,g:l,b:c,a:u}}if(r.length===6||r.length===8){const o=parseInt(r.slice(0,2),16),l=parseInt(r.slice(2,4),16),c=parseInt(r.slice(4,6),16),u=r.length===8?parseInt(r.slice(6,8),16)/255:1;return{r:o,g:l,b:c,a:u}}}return null}function se(t){if(!t)return .15;const e=a=>{const s=a/255;return s<=.03928?s/12.92:Math.pow((s+.055)/1.055,2.4)};return .2126*e(t.r)+.7152*e(t.g)+.0722*e(t.b)}function G(t,e,a=.5,s=1){const r=Math.max(0,Math.min(1,a)),o=1-r,l=Math.round(t.r*r+e.r*o),c=Math.round(t.g*r+e.g*o),u=Math.round(t.b*r+e.b*o);return s>=.999?`rgb(${l}, ${c}, ${u})`:`rgba(${l}, ${c}, ${u}, ${Number(s.toFixed(3))})`}function ge(){try{let t=function(x,I,C){const P=`${I}|${Object.values(C).join("|")}`;if(P!==S){S=P,x.getAttribute("data-st-pw-theme")!==I&&x.setAttribute("data-st-pw-theme",I);for(const[U,F]of Object.entries(C))x.style.getPropertyValue(U)!==F&&x.style.setProperty(U,F)}};const e=document.documentElement;if(!e)return;const a=getComputedStyle(e),s=document.body?getComputedStyle(document.body):a,r=document.querySelector("#PersonaManagement")||document.querySelector(".drawer-content")||document.body,o=r?getComputedStyle(r):s;let l=null;try{l=Q()?.powerUserSettings||globalThis.power_user||null}catch{l=globalThis.power_user||null}const c=(...x)=>{for(const I of x){const C=ua(I);if(C&&C.a>.04)return C}return null},u=c(a.getPropertyValue("--SmartThemeBlurTintColor"),l?.blur_tint_color,o?.backgroundColor,a.getPropertyValue("--SmartThemeChatTintColor"),l?.chat_tint_color,s?.backgroundColor)||{r:28,g:30,b:38,a:.95},h=c(a.getPropertyValue("--SmartThemeChatTintColor"),l?.chat_tint_color,u)||u,b=c(a.getPropertyValue("--SmartThemeBodyColor"),l?.main_text_color,o?.color,s?.color)||{r:230,g:233,b:240,a:1},f=c(a.getPropertyValue("--SmartThemeEmColor"),l?.italics_text_color,b)||b,g=c(a.getPropertyValue("--SmartThemeQuoteColor"),l?.quote_text_color,a.getPropertyValue("--SmartThemeUnderlinedColor"),l?.underlined_text_color,a.getPropertyValue("--SmartThemeEmColor"),l?.italics_text_color)||{r:96,g:165,b:250,a:1},_=se(u),v=se(h),k=se(b),i=_>.48||v>.52||k<.36,d=document.querySelector("#PersonaManagement select.text_pole:not(.st-pw-sort-select)")||document.querySelector("#persona_connections_filter")||document.querySelector("select.text_pole"),p=d?ua(getComputedStyle(d).backgroundColor):null,m={r:255,g:255,b:255},w={r:30,g:41,b:59},$=g;let S="";if(i){const x=_>.42?u:{r:236,g:240,b:246},I=v>.45?h:x,C=se($)>.85?{r:Math.max(55,Math.min(165,x.r-75)),g:Math.max(70,Math.min(175,x.g-65)),b:Math.max(95,Math.min(195,x.b-45))}:$,P=p&&p.a>.15&&se(p)>.55?G(p,m,.7,.94):G(m,I,.88,.94);t(e,"light",{"--st-pw-base-tint":G(x,m,.78,.96),"--st-pw-chat-tint":G(I,m,.82,.95),"--st-pw-text":G(b,w,.85,1),"--st-pw-em":G(f,C,.7,1),"--st-pw-accent":G(C,w,.88,1),"--st-pw-dialog-bg":G(x,m,.65,.97),"--st-pw-card-bg":G(m,x,.72,.86),"--st-pw-card-inner-bg":G(m,I,.82,.88),"--st-pw-header-bg":G(m,C,.84,.88),"--st-pw-parent-header-bg":G(m,C,.77,.92),"--st-pw-subfolder-bg":G(m,x,.8,.88),"--st-pw-input-bg":P,"--st-pw-pill-bg":G(m,C,.89,.88),"--st-pw-pill-active-bg":G(m,C,.73,.96),"--st-pw-btn-bg":G(m,x,.78,.9),"--st-pw-hover-bg":G(m,C,.82,.92),"--st-pw-selected-bg":G(m,C,.76,.95),"--st-pw-badge-bg":G(m,C,.83,.85),"--st-pw-border":G(C,b,.62,.25),"--st-pw-border-subtle":G(C,b,.55,.16),"--st-pw-border-strong":G(C,b,.75,.52),"--st-pw-shadow":"0 10px 30px rgba(15, 23, 42, 0.14)"})}else t(e,"dark",{"--st-pw-base-tint":G(u,$,.92,.96),"--st-pw-chat-tint":G(h,$,.92,.94),"--st-pw-text":G(b,m,.92,1),"--st-pw-em":G(f,$,.78,1),"--st-pw-accent":G($,m,.9,1),"--st-pw-dialog-bg":G(u,$,.91,.97),"--st-pw-card-bg":G(h,$,.88,.72),"--st-pw-card-inner-bg":G(u,$,.92,.58),"--st-pw-header-bg":G(u,$,.82,.82),"--st-pw-parent-header-bg":G(u,$,.75,.88),"--st-pw-subfolder-bg":G(h,$,.9,.68),"--st-pw-input-bg":G(u,$,.92,.78),"--st-pw-pill-bg":G(h,$,.86,.76),"--st-pw-pill-active-bg":G(u,$,.68,.9),"--st-pw-btn-bg":G(h,$,.86,.78),"--st-pw-hover-bg":G(u,$,.76,.84),"--st-pw-selected-bg":G(u,$,.72,.88),"--st-pw-badge-bg":G(u,$,.74,.65),"--st-pw-border":G($,m,.65,.24),"--st-pw-border-subtle":G($,m,.55,.15),"--st-pw-border-strong":G($,m,.8,.56),"--st-pw-shadow":"0 12px 38px rgba(0, 0, 0, 0.58)"})}catch(t){console.warn(`[${X}] 同步宿主主题配色跳过:`,t)}}function is(){try{lastAppliedPaletteSig="";const t=document.documentElement;if(!t)return;t.removeAttribute("data-st-pw-theme");for(const e of os)t.style.removeProperty(e)}catch{}}function ma(){ge();let t=0;const e=()=>{t||(t=window.setTimeout(()=>{t=0,ge()},180))},a=new MutationObserver(e);document.documentElement&&a.observe(document.documentElement,{attributes:!0,attributeFilter:["class","data-theme"]}),document.body&&a.observe(document.body,{attributes:!0,attributeFilter:["class"]}),n.disposers.push(()=>{t&&clearTimeout(t),a.disconnect()})}function It(t){const e=String(t??"").trim();if(!e)return"";const a=e.split("/").map(s=>s.trim()).filter(Boolean);return a.length===0?"":a.length===1?a[0]:`${a[0]}/${a.slice(1).join("·")}`}function st(t){const e=It(t),a=e.indexOf("/");return a>0&&a<e.length-1?{fullName:e,parent:e.slice(0,a),child:e.slice(a+1),isSubgroup:!0}:{fullName:e,parent:e,child:"",isSubgroup:!1}}function zt(t){const e=new Map;for(const r of t){const o=st(r.name);o.isSubgroup&&e.set(o.parent,(e.get(o.parent)||0)+1)}const a=[],s=new Map;for(const r of t){const o=st(r.name),l=(e.get(o.parent)||0)>0;if(!o.isSubgroup&&!l){a.push({kind:"leaf",key:r.name,sectionId:r.id,group:r,uniqueCount:r.members.length});continue}let c=s.get(o.parent);c||(c={kind:"parent",key:o.parent,parentName:o.parent,sectionId:`gparent:${o.parent}`,directGroup:null,children:[],uniqueMemberIds:new Set,uniqueCount:0},s.set(o.parent,c),a.push(c));for(const u of r.members)c.uniqueMemberIds.add(u.avatarId);c.uniqueCount=c.uniqueMemberIds.size,o.isSubgroup?c.children.push({childName:o.child,group:r}):c.directGroup=r}return a}function ls(t){const e=[],a=new Set,s=r=>{const o=st(r);!o.parent||a.has(o.parent)||(a.add(o.parent),e.push(o.parent))};for(const r of t?.groups||[])s(r);for(const r of Object.values(t?.profiles||{}))for(const o of nt(r))s(o);return e}function Pe(t){if(!(t instanceof Map)||t.size===0)return!1;const e=Y(),a=o=>t.has(o)?t.get(o):o,s=[],r=new Set;for(const o of e.groups||[]){const l=It(a(o));l&&!r.has(l)&&(r.add(l),s.push(l))}for(const o of t.values()){const l=It(o);l&&!r.has(l)&&(r.add(l),s.push(l))}e.groups=s;for(const o of Object.values(e.profiles||{})){if(!o||typeof o!="object")continue;const l=nt(o);l.some(c=>t.has(c))&&Wt(o,l.map(a))}if(n.activeFilter.startsWith("group:")){const o=n.activeFilter.slice(6);if(t.has(o)){const l=It(t.get(o)),c=st(o),u=st(l);!c.isSubgroup&&u.isSubgroup?n.activeFilter=`gparent:${u.parent}`:l&&(n.activeFilter=`group:${l}`)}}for(const o of t.values()){const l=st(o);l.isSubgroup&&n.collapsedSections.delete(`gparent:${l.parent}`),l.fullName&&n.collapsedSections.delete(`group:${l.fullName}`)}return!0}function ba(t,e=""){const a=[],s=new Set,r=o=>{const l=It(o);!l||s.has(l)||(s.add(l),a.push(l))};if(Array.isArray(t))for(const o of t)r(o);else typeof e=="string"&&e.trim()&&r(e);return a}function nt(t){return!t||typeof t!="object"?[]:ba(t.groups,t.group)}function Wt(t,e){if(!t||typeof t!="object")return[];const a=ba(Array.isArray(e)?e:[e]);return t.groups=a,t.group=a[0]||"",a}function qe(t,e){const a=String(e??"").trim();return a?nt(t).includes(a):!1}function Gt(t,e){const a=String(e??"").trim();if(!a||!t)return nt(t);const s=nt(t);return s.includes(a)||s.push(a),Wt(t,s)}function re(t,e){const a=String(e??"").trim();if(!a||!t)return nt(t);const s=nt(t).filter(r=>r!==a);return Wt(t,s)}function ha(t,{excludeGroup:e="",maxVisible:a=1}={}){const s=nt(t),r=e?s.filter(u=>u!==e):s;if(r.length===0)return"";const o=r.slice(0,a),l=r.length-o.length,c=e?"也在:":"";return o.map(u=>`<span class="st-pw-tiny-tag" title="所属分组：${y(s.join(" / "))}">${c}${L(u)}</span>`).join("")+(l>0?`<span class="st-pw-tiny-tag" title="所属分组：${y(s.join(" / "))}">+${l}组</span>`:"")}function ot(t){const e=Y();e.profiles[t]||(e.profiles[t]={favorite:!1,group:"",groups:[],tags:[],boundCharacters:[],note:"",extraWorldbooks:[],traits:[],presets:[],activePresetId:"",lastUsedAt:0,usageStats:{chats:{},extraLiveMs:0}});const a=e.profiles[t];return typeof a.favorite!="boolean"&&(a.favorite=!1),typeof a.group!="string"&&(a.group=""),Wt(a,Array.isArray(a.groups)?a.groups:a.group?[a.group]:[]),Array.isArray(a.tags)||(a.tags=[]),Array.isArray(a.boundCharacters)||(a.boundCharacters=[]),typeof a.note!="string"&&(a.note=""),Array.isArray(a.extraWorldbooks)||(a.extraWorldbooks=[]),Array.isArray(a.traits)||(a.traits=[]),Array.isArray(a.presets)||(a.presets=[]),typeof a.activePresetId!="string"&&(a.activePresetId=""),typeof a.lastUsedAt!="number"&&(a.lastUsedAt=0),(!a.usageStats||typeof a.usageStats!="object")&&(a.usageStats={chats:{},extraLiveMs:0}),(!a.usageStats.chats||typeof a.usageStats.chats!="object")&&(a.usageStats.chats={}),typeof a.usageStats.extraLiveMs!="number"&&(a.usageStats.extraLiveMs=0),a}function Me(t){const e=Math.max(0,Number(t)||0);return e<=0?"0分":e<6e4?"<1分":e<36e5?`${Math.round(e/6e4)}分`:`${(e/36e5).toFixed(1).replace(/\.0$/,"")}h`}function Ne(t){const e=Math.max(0,Number(t)||0);if(e<=0)return"0 分";if(e<6e4)return`${Math.max(1,Math.round(e/1e3))} 秒`;const a=Math.floor(e/6e4);if(a<60){const o=Math.round(e%6e4/1e3);return o>0?`${a} 分 ${o} 秒`:`${a} 分钟`}const s=Math.floor(a/60),r=a%60;return r>0?`${s} 小时 ${r} 分`:`${s} 小时`}function Lt(t){const e=ot(t),a=Object.values(e.usageStats?.chats||{}).filter(b=>b&&typeof b=="object"&&b.charName),s=new Map;let r=0,o=0,l=0,c=Math.max(0,Number(e.usageStats?.extraLiveMs)||0),u=0;for(const b of a){r++;const f=Math.max(0,Number(b.userMsgs)||0),g=Math.max(0,Number(b.aiMsgs)||0),_=Math.max(0,Number(b.durationMs)||0),v=Math.max(0,Number(b.lastChatAt)||0);o+=f,l+=g,c+=_,v>u&&(u=v);const k=String(b.charName).trim().toLowerCase();s.has(k)||s.set(k,{charName:b.charName,charAvatar:b.charAvatar||"",chatCount:0,userMsgs:0,aiMsgs:0,durationMs:0,lastChatAt:0});const i=s.get(k);i.chatCount++,i.userMsgs+=f,i.aiMsgs+=g,i.durationMs+=_,v>i.lastChatAt&&(i.lastChatAt=v)}const h=[...s.values()].sort((b,f)=>f.durationMs-b.durationMs||f.chatCount-b.chatCount);return{charCount:h.length,chatCount:r,userMsgs:o,aiMsgs:l,totalMsgs:o+l,durationMs:c,lastChatAt:u,byCharacter:h}}function yt(){try{const t=Y();t.collapsedSections=[...n.collapsedSections],M()}catch{}}function jt(t){try{const e=Y();return Array.isArray(e.collapsedRightBlocks)&&e.collapsedRightBlocks.includes(t)}catch{return!1}}function cs(t){if(!t)return;const e=Y();Array.isArray(e.collapsedRightBlocks)||(e.collapsedRightBlocks=[]);const a=e.collapsedRightBlocks.indexOf(t);a!==-1?e.collapsedRightBlocks.splice(a,1):e.collapsedRightBlocks.push(t),M(),j()}function lt(t,e="default"){if(!Array.isArray(t)||t.length<=1||!e||e==="default")return t;const a=new Map,s=r=>(a.has(r.avatarId)||a.set(r.avatarId,Lt(r.avatarId)),a.get(r.avatarId));return[...t].sort((r,o)=>{if(e==="fav"){const l=!!r.meta?.favorite,c=!!o.meta?.favorite;if(l!==c)return l?-1:1}else if(e==="recent"){const l=s(r),c=s(o),u=Math.max(Number(r.meta?.lastUsedAt)||0,l.lastChatAt||0,r.isActive?1:0),h=Math.max(Number(o.meta?.lastUsedAt)||0,c.lastChatAt||0,o.isActive?1:0);if(h!==u)return h-u}else if(e==="duration"){const l=s(r),c=s(o);if(c.durationMs!==l.durationMs)return c.durationMs-l.durationMs;if(c.chatCount!==l.chatCount)return c.chatCount-l.chatCount}else if(e==="chats"){const l=s(r),c=s(o);if(c.chatCount!==l.chatCount)return c.chatCount-l.chatCount;if(c.charCount!==l.charCount)return c.charCount-l.charCount;if(c.durationMs!==l.durationMs)return c.durationMs-l.durationMs}else if(e==="name")return String(r.name||"").localeCompare(String(o.name||""),"zh-CN",{numeric:!0,sensitivity:"base"});return 0})}function ve(t,e=!1){const a=[...new Set((t.groups||[]).map(r=>It(r)).filter(Boolean))];for(const r of Object.values(t.profiles||{}))for(const o of nt(r))o&&!a.includes(o)&&a.push(o);if(!e)return a;const{customGroups:s}=Jt(tt());return sa([...new Set([...a,...s.map(r=>r.name)])],Array.isArray(t.wardrobeGroupOrder)?t.wardrobeGroupOrder:[])}function Ue(t,e){const a=new Set(ve(t));t.groups=e.filter(s=>a.has(s)),t.wardrobeGroupOrder=e,j(),M(),R()}function ds(t,e){const a=It(t);if(!a)return;const s=Y(),r=ve(s,!0),o=st(a);if(o.isSubgroup){const l=[];for(let h=0;h<r.length;h++){const b=st(r[h]);b.isSubgroup&&b.parent===o.parent&&l.push(h)}const c=l.findIndex(h=>r[h]===a);if(c===-1)return;const u=l.map(h=>r[h]);if(e==="top"&&c>0)u.splice(c,1),u.unshift(a);else if(e==="up"&&c>0)[u[c-1],u[c]]=[u[c],u[c-1]];else if(e==="down"&&c<u.length-1)[u[c+1],u[c]]=[u[c],u[c+1]];else return;l.forEach((h,b)=>{r[h]=u[b]}),Ue(s,r);return}fa(a,e)}function fa(t,e){const a=String(t||"").trim();if(!a)return;const s=Y(),r=ve(s,!0),o=[],l=new Map;for(const u of r){const h=st(u).parent;let b=l.get(h);b||(b={key:h,items:[]},l.set(h,b),o.push(b)),b.items.push(u)}const c=o.findIndex(u=>u.key===a);if(c!==-1){if(e==="top"&&c>0){const[u]=o.splice(c,1);o.unshift(u)}else if(e==="up"&&c>0)[o[c-1],o[c]]=[o[c],o[c-1]];else if(e==="down"&&c<o.length-1)[o[c+1],o[c]]=[o[c],o[c+1]];else return;Ue(s,o.flatMap(u=>u.items))}}const wa=new Set(["","unused","system","assistant","{{user}}","<user>"]);function je(t){if(t==null||t==="")return 0;if(typeof t=="number"&&Number.isFinite(t)&&t>0)return t<1e11?Math.round(t*1e3):t;const e=String(t).trim();if(!e)return 0;if(/^\d{10,13}$/.test(e)){const l=Number(e);if(Number.isFinite(l)&&l>0)return l<1e11?l*1e3:l}const a=Date.parse(e);if(Number.isFinite(a)&&a>0)return a;const s=e.replace(/(\d)(am|pm)\b/i,"$1 $2");if(s!==e){const l=Date.parse(s);if(Number.isFinite(l)&&l>0)return l}const r=e.match(/(\d{4})[-/](\d{1,2})[-/](\d{1,2})\s*@?\s*(\d{1,2})h\s*(\d{1,2})m(?:\s*(\d{1,2})s)?/i);if(r)return new Date(Number(r[1]),Number(r[2])-1,Number(r[3]),Number(r[4]),Number(r[5]),Number(r[6]||0)).getTime();const o=e.match(/(\d{4})年(\d{1,2})月(\d{1,2})日\s*(\d{1,2}):(\d{1,2})(?::(\d{1,2}))?/);return o?new Date(Number(o[1]),Number(o[2])-1,Number(o[3]),Number(o[4]),Number(o[5]),Number(o[6]||0)).getTime():0}function Oe(t){let e=String(t||"").trim();if(!e)return"";e=e.replace(/\\/g,"/");const a=e.lastIndexOf("/");a!==-1&&(e=e.slice(a+1));const s=e.indexOf("?");s!==-1&&(e=e.slice(0,s));const r=e.indexOf("#");return r!==-1&&(e=e.slice(0,r)),e.trim()}function ps(t){if(!t||typeof t=="boolean")return"";const e=String(t).trim();if(!e)return"";const a=e.toLowerCase();if(a==="false"||a==="true"||a==="null"||a==="undefined"||a==="unused")return"";if(e.includes("?"))try{const o=new URL(e,globalThis.location?.origin&&globalThis.location.origin!=="null"?globalThis.location.origin:"http://127.0.0.1/"),l=o.searchParams.get("file")||o.searchParams.get("avatar")||"";if(l.trim())return Oe(l)}catch{}let s=e;try{s=decodeURIComponent(e)}catch{}const r=Oe(s);return!r||r.toLowerCase()==="thumbnail"?"":r}function us(t,e,a,s){const r=ps(t)||Oe(t);if(!r)return"";if(e.has(r))return r;const o=r.toLowerCase();if(a.has(o))return a.get(o);const l=o.replace(/\.(png|webp|jpg|jpeg|gif|avif)$/i,"");return l&&s.has(l)?s.get(l):""}function Re({charName:t,charAvatar:e,chatId:a,headerObj:s,messages:r,allPersonas:o,fallbackAvatarId:l="",unattributedUserFallbackId:c=""}){if(!t||!a||!Array.isArray(r)||r.length===0)return!1;const u=new Map(o.map(N=>[N.avatarId,N])),h=new Map(o.map(N=>[N.avatarId.toLowerCase(),N.avatarId])),b=new Map;for(const N of o){const B=N.avatarId.toLowerCase().replace(/\.(png|webp|jpg|jpeg|gif|avif)$/i,"");B&&!b.has(B)&&b.set(B,N.avatarId)}const f=N=>us(N,u,h,b),g=N=>{const B=String(N||"").trim().toLowerCase();if(!B||wa.has(B))return null;let rt=o.filter(z=>z.name.trim().toLowerCase()===B);return rt.length===0&&(rt=o.filter(z=>z.title&&z.title.trim().toLowerCase()===B)),rt.length===0?null:rt.length===1?rt[0].avatarId:(rt.find(z=>z.meta.boundCharacters.some(T=>T.toLowerCase()===t.toLowerCase()))||rt[0]).avatarId},_=f(l),v=f(c),k=s?.chat_metadata||{};let i="";const d=f(k?.luker_last_user_persona?.avatar),p=f(k?.persona||k?.user_avatar||k?.tainted_persona);d?i=d:p?i=p:k?.luker_last_user_persona?.name?i=g(k.luker_last_user_persona.name)||"":s?.user_name&&!wa.has(String(s.user_name).trim().toLowerCase())&&(i=g(s.user_name)||"");const m=[];let w=0,$=0,S=0,x=0;const I=new Map;for(const N of r){if(!N||typeof N!="object"||N.is_system)continue;const B=je(N.send_date??N.timestamp??N.date);B>0&&(m.push(B),B>x&&(x=B));const rt=je(N.gen_started??N.extra?.gen_started),z=je(N.gen_finished??N.extra?.gen_finished);if(rt>0&&z>rt&&z-rt<6e5&&(w+=z-rt),N.is_user){$++;let T=f(N.force_avatar)||f(N.extra?.persona||N.persona);!T&&N.name&&(T=g(N.name)||""),T||(T=i||_),T||(String(N.name||"").trim().toLowerCase()==="user"&&u.has("user-default.png")?T="user-default.png":v&&(T=v)),T&&u.has(T)&&I.set(T,(I.get(T)||0)+1)}else S++}if(I.size===0){const N=i||_;N&&u.has(N)&&($>0||S>0)&&I.set(N,$)}if(I.size===0)return!1;m.sort((N,B)=>N-B);let C=0;if(m.length>=2){for(let N=1;N<m.length;N++){const B=m[N]-m[N-1];B>0&&(C+=B<=10*6e4?B:9e4)}C+=45e3}else($>0||S>0)&&(C=$*6e4+S*2e4);const P=Math.max(C,w),U=Math.max(1,[...I.values()].reduce((N,B)=>N+B,0)),F=`${e||t}::${a}`;let W=!1;for(const[N,B]of I.entries()){const rt=I.size===1?1:Math.max(.1,B/U),z=ot(N),T=z.usageStats.chats[F],O=Math.round(P*rt),K=Math.round(S*rt),V=Math.max(T?.durationMs||0,O),$t=x||T?.lastChatAt||Date.now();(!T||T.userMsgs!==B||T.aiMsgs!==K||V-(T.durationMs||0)>=3e4||T.charName!==t)&&(W=!0),z.usageStats.chats[F]={charName:t,charAvatar:e||"",chatId:a,userMsgs:B,aiMsgs:K,durationMs:V,lastChatAt:$t}}return W}function ga(t){if(Array.isArray(t))return t;if(t&&typeof t=="object"){if(Array.isArray(t.messages))return t.messages;if(Array.isArray(t.chat))return t.chat}return[]}function Ft(){try{const t=Q(),e=Array.isArray(t.chat)?t.chat:[];if(e.length===0)return;let a="",s="",r="";if(t.groupId){const h=(Array.isArray(t.groups)?t.groups:[]).find(f=>String(f?.id)===String(t.groupId));if(!h)return;const b=String(h.name||h.id||"").trim();if(!b)return;a=`${b} (群聊)`,s=String(h.avatar_url||`group:${h.id}`).trim(),r=String(h.chat_id||t.chatId||(typeof t.getCurrentChatId=="function"?t.getCurrentChatId():"")||"").replace(/\.jsonl$/i,"").trim()}else{const h=xt();if(!h?.name)return;const b=(Array.isArray(t.characters)?t.characters:[])[h.index];a=h.name,s=h.avatar,r=String(t.chatId||b?.chat||(typeof t.getCurrentChatId=="function"?t.getCurrentChatId():"")||"").replace(/\.jsonl$/i,"").trim()}if(!r)return;const o=tt();if(o.length===0)return;const l=dt(),c=t.powerUserSettings||globalThis.power_user||{},u=l||c.default_persona||o[0]?.avatarId||"";Re({charName:a,charAvatar:s,chatId:r,headerObj:{user_name:t.name1,chat_metadata:t.chatMetadata||globalThis.chat_metadata||{}},messages:e,allPersonas:o,fallbackAvatarId:l,unattributedUserFallbackId:u})&&(j(),M())}catch(t){console.warn(`[${X}] 记录当前聊天统计跳过:`,t)}}function De(t=document.querySelector("#stm_pw_wardrobe_modal")){const e=t?.querySelector(".st-pw-scan-status");if(!e)return;const a=n.wardrobeScanProgress;e.hidden=!a,e.querySelector("[data-pw-scan-label]").textContent=a?.name?`正在扫描统计 · ${a.name}`:"正在扫描统计",e.querySelector("[data-pw-scan-count]").textContent=a?.total?`${a.current} / ${a.total}`:"";const s=e.querySelector("progress");a?.total?(s.max=a.total,s.value=a.current):s.removeAttribute("value"),t.querySelector(".st-pw-home-scan-btn").disabled=n.isScanningHistory,t.querySelector(".st-pw-scan-indicator").hidden=!a}function We(t,e,a){n.wardrobeScanProgress={current:t,total:e,name:a},De()}async function va({silent:t=!1}={}){if(!n.isScanningHistory){n.isScanningHistory=!0,t||(n.scanProgressText="准备扫描…",We(0,0,""),j(),R());try{await ft();const e=Q(),a=typeof e.getRequestHeaders=="function"?e.getRequestHeaders():{"Content-Type":"application/json"};let s=Array.isArray(e.characters)?e.characters:[];if(s.length>0)n.cachedHostCharacters=s;else try{const g=await fetch("/api/characters/all",{method:"POST",headers:a,body:JSON.stringify({})});if(g.ok){const _=await g.json();Array.isArray(_)&&_.length>0&&(s=_,n.cachedHostCharacters=_)}}catch{}const r=Array.isArray(e.groups)?e.groups:[],o=tt(),l=e.powerUserSettings||globalThis.power_user||{},c=dt(),u=l.default_persona||c||(o.length===1?o[0].avatarId:"");let h=0,b=0;const f=s.length+r.length;for(let g=0;g<s.length;g++){const _=s[g],v=String(_?.name||"").trim(),k=String(_?.avatar||"").trim();if(!v||!k)continue;t||(n.scanProgressText=`扫描中 (${g+1}/${f})：${v}`,We(g+1,f,v),Et({forceRight:!0}));let i=[];try{const w=await fetch("/api/characters/chats",{method:"POST",headers:a,body:JSON.stringify({avatar_url:k,ch_name:v,metadata:!0})});if(w.ok){const $=await w.json();i=Array.isArray($)?$:Object.values($||{})}}catch{}if(!Array.isArray(i)||i.length===0)continue;let d=!1;const p=o.filter(w=>w.meta.boundCharacters.some($=>$.toLowerCase()===v.toLowerCase())),m=p.length===1?p[0].avatarId:"";for(const w of i){const $=String(w?.file_name||w?.file_id||"").trim();if(!$)continue;const S=$.replace(/\.jsonl$/i,"");try{const x=await fetch("/api/chats/get",{method:"POST",headers:a,body:JSON.stringify({ch_name:v,file_name:S,avatar_url:k,allow_not_found:!0})});if(!x.ok)continue;const I=ga(await x.json());if(!Array.isArray(I)||I.length===0)continue;const C=I[0],P=C&&typeof C=="object"&&!Object.hasOwn(C,"mes")&&(Object.hasOwn(C,"user_name")||Object.hasOwn(C,"chat_metadata")),U=P?{...C,chat_metadata:{...w?.chat_metadata||{},...C.chat_metadata||{}}}:{chat_metadata:w?.chat_metadata||{}},F=P?I.slice(1):I;if(F.length===0)continue;Re({charName:v,charAvatar:k,chatId:S,headerObj:U,messages:F,allPersonas:o,fallbackAvatarId:m,unattributedUserFallbackId:m||u})&&(b++,d=!0)}catch{}}d&&h++}for(let g=0;g<r.length;g++){const _=r[g],v=String(_?.name||_?.id||"").trim();if(!v)continue;const k=`${v} (群聊)`;t||We(s.length+g+1,f,k);const i=String(_?.avatar_url||`group:${_.id}`).trim(),d=new Set;if(_?.chat_id&&d.add(String(_.chat_id).replace(/\.jsonl$/i,"").trim()),Array.isArray(_?.chats))for(const $ of _.chats){const S=String($||"").replace(/\.jsonl$/i,"").trim();S&&d.add(S)}if(d.size===0)continue;const p=o.filter($=>$.meta.boundCharacters.some(S=>S.toLowerCase()===v.toLowerCase())),m=p.length===1?p[0].avatarId:"";let w=!1;for(const $ of d)try{const S=await fetch("/api/chats/group/get",{method:"POST",headers:a,body:JSON.stringify({id:$,allow_not_found:!0})});if(!S.ok)continue;const x=ga(await S.json());if(!Array.isArray(x)||x.length===0)continue;const I=x[0],C=I&&typeof I=="object"&&!Object.hasOwn(I,"mes")&&(Object.hasOwn(I,"user_name")||Object.hasOwn(I,"chat_metadata")),P=C?I:{chat_metadata:{}},U=C?x.slice(1):x;if(U.length===0)continue;Re({charName:k,charAvatar:i,chatId:$,headerObj:P,messages:U,allPersonas:o,fallbackAvatarId:m,unattributedUserFallbackId:m||u})&&(b++,w=!0)}catch{}w&&h++}if(Ft(),s.length>0||r.length>0){const g=Y();g._autoScannedStatsVersion=2}M(),t||globalThis.toastr?.success?.(`历史统计回溯完成：共扫描识别 ${h} 个角色/群聊、${b} 个聊天档`)}catch(e){console.error(`[${X}] 历史聊天扫描异常:`,e),t||globalThis.toastr?.error?.(`扫描出错：${e.message}`)}finally{n.isScanningHistory=!1,n.scanProgressText="",n.wardrobeScanProgress=null,De(),j(),R()}}}function ne(t=500){if(!(n.isScanningHistory||n.hasCompletedAutoStatsScan)){if(Y()._autoScannedStatsVersion===2){n.hasCompletedAutoStatsScan=!0;return}n.autoStatsScanTimerId||(n.autoStatsScanTimerId=setTimeout(async()=>{if(n.autoStatsScanTimerId=null,!(n.isScanningHistory||n.hasCompletedAutoStatsScan))try{n.hasCompletedAutoStatsScan=!0,await va({silent:!0})}catch{}},t))}}function oe(){try{const t=Q(),e=Array.isArray(t.characters)&&t.characters.length>0?t.characters:n.cachedHostCharacters,a=t.characterId!==void 0&&t.characterId!==null?Number(t.characterId):-1,s=r=>r?typeof t.getThumbnailUrl=="function"?t.getThumbnailUrl("avatar",r):`/characters/${encodeURIComponent(r)}`:"";return e.map((r,o)=>({index:o,name:String(r?.name||"").trim(),avatar:String(r?.avatar||"").trim(),avatarUrl:s(r?.avatar),isCurrent:o===a&&Array.isArray(t.characters)&&t.characters.length>0})).filter(r=>r.name)}catch{return[]}}function xt(){return oe().find(t=>t.isCurrent)||null}function Fe(){const t=new Set;try{const a=Q();if(typeof a.getWorldInfoNames=="function")for(const s of a.getWorldInfoNames())typeof s=="string"&&s.trim()&&t.add(s.trim())}catch{}if(Array.isArray(n.hostWorldInfoModule?.world_names))for(const a of n.hostWorldInfoModule.world_names)typeof a=="string"&&a.trim()&&t.add(a.trim());if(Array.isArray(globalThis.world_names))for(const a of globalThis.world_names)typeof a=="string"&&a.trim()&&t.add(a.trim());const e=["#world_editor_select option","#persona_description_lorebook option","#character_world option"];for(const a of e)document.querySelectorAll(a).forEach(s=>{const r=(s.textContent||"").trim(),o=(s.value||"").trim();r&&!r.startsWith("---")&&!r.startsWith("Select")&&!r.includes("None")&&!r.includes("无")&&o!==""&&t.add(r)});return[...t].sort((a,s)=>a.localeCompare(s,"zh-CN"))}function dt(){if(typeof n.hostPersonasModule?.user_avatar=="string"&&n.hostPersonasModule.user_avatar.trim())return n.hostPersonasModule.user_avatar.trim();if(typeof globalThis.user_avatar=="string"&&globalThis.user_avatar.trim())return globalThis.user_avatar.trim();const t=document.querySelector("#user_avatar_block .avatar-container.selected[data-avatar-id]");if(t)return t.getAttribute("data-avatar-id")||"";try{const e=Q(),a=e.powerUserSettings||globalThis.power_user;if(a?.chat_metadata?.persona)return a.chat_metadata.persona;if(e.chatMetadata?.persona)return e.chatMetadata.persona;if(a?.personas&&typeof a.personas=="object"){const s=Object.entries(a.personas),r=s.find(([l,c])=>{const u=a.persona_descriptions?.[l]?.description??"";return c===e.name1&&u===(a.persona_description??"")});if(r)return r[0];const o=s.find(([l,c])=>c===e.name1);if(o)return o[0]}if(a?.default_persona)return a.default_persona}catch{}return""}function ms(){if(!n.personaThumbnailUnsupported)try{const t=document.querySelector("#user_avatar_block .avatar-container[data-avatar-id] img[src]")?.getAttribute("src")||"";t&&t.includes("User Avatars/")&&!t.includes("thumbnail")&&(n.personaThumbnailUnsupported=!0)}catch{}}function Ot(t){const e=String(t||"").trim();if(!e)return"img/ai4.png";const a=n.avatarCacheBust.get(e);return`User Avatars/${encodeURIComponent(e)}${a?`?t=${a}`:""}`}function ya(t){const e=String(t||"").trim();if(!e||e==="none")return"";const a=e.match(/url\((['"]?)(.*?)\1\)/i)?.[2]?.trim()||"";return ut(a)?"":a}function ut(t){const e=String(t||"").trim();return!!(!e||e.includes("R0lGODlhAQAB")||e.includes("R0lGODdhAQAB")||e.includes("iVBORw0KGgoAAAANSUhEUgAAAAEAAAAB")||e.startsWith("data:image/")&&e.length<240||e==="about:blank")}function He(t){if(!t||typeof t.getAttribute!="function")return"";for(const e of["data-src","data-lazy-src","data-original","data-url","data-echo","data- lazy"]){const a=String(t.getAttribute(e)||"").trim();if(a&&!ut(a))return a}return""}function $a(t){if(typeof t!="string")return!1;const e=t.trim();return!e||e.length>2e6||ut(e)?!1:e.startsWith("https://")||e.startsWith("http://")||e.startsWith("data:image/")||e.startsWith("blob:")||e.startsWith("/user/images/")||e.startsWith("user/images/")||e.startsWith("/assets/")||e.startsWith("assets/")?!0:/\.(png|webp|jpg|jpeg|gif|avif|svg)(\?.*)?$/i.test(e)}function Rt(t,e){const a=String(t||"").trim();if(!a||ut(a)||a.endsWith("img/ai4.png")||a==="img/ai4.png")return!1;if(a.startsWith("blob:")||a.startsWith("data:image/"))return!0;const s=String(e||"").trim(),r=encodeURIComponent(s);try{const o=new URL(a,globalThis.location?.href||"http://127.0.0.1/");if(!(!globalThis.location?.origin||globalThis.location.origin==="null"||o.origin===globalThis.location.origin))return!0;const l=o.pathname||"";if(l.endsWith("/thumbnail")&&o.searchParams.get("type")==="persona"){const c=o.searchParams.get("file")||"";return!!(s&&c&&c!==s)}return l.includes("/User%20Avatars/")||l.includes("/User Avatars/")?!!(s&&!l.endsWith(`/${r}`)&&!l.endsWith(`/${s}`)):!0}catch{return!a.includes("thumbnail?type=persona")&&!a.includes(`User Avatars/${r}`)&&!a.includes(`User Avatars/${s}`)}}function bs(t){const e=String(t||"").trim();return!e||e.startsWith("blob:")||ut(e)?!1:e.startsWith("data:image/")?e.length<=48e3:!0}function hs(){n.avatarCacheSaveTimer&&clearTimeout(n.avatarCacheSaveTimer),n.avatarCacheSaveTimer=setTimeout(()=>{n.avatarCacheSaveTimer=null,M()},1500)}function Vt(t,e){const a=String(t||"").trim(),s=String(e||"").trim();if(!a||!s||ut(s))return!1;const r=n.resolvedExternalAvatars.get(a);n.resolvedExternalAvatars.set(a,s),n.whitePlaceholderIds.delete(a);try{const o=Y();bs(s)&&o.avatarUrlCache[a]!==s&&(o.avatarUrlCache[a]=s,hs())}catch{}if(r!==s){try{const o=globalThis.CSS?.escape?globalThis.CSS.escape(a):a.replaceAll('"','\\"');document.querySelectorAll(`#st_pw_inline_left_panel img[data-avatar-id="${o}"], #stm_pw_wardrobe_modal img[data-avatar-id="${o}"], #st_pw_native_persona_helper img[data-avatar-id="${o}"]`).forEach(l=>{l.getAttribute("src")!==s&&(l.dataset.triedExt="1",l.classList.remove("st-pw-placeholder-pending"),l.setAttribute("src",s))})}catch{}return!0}return!1}function ie(){let t=0;try{const e=Q(),a=e.powerUserSettings||globalThis.power_user||{},s=a.personas&&typeof a.personas=="object"?a.personas:{},r=a.persona_descriptions&&typeof a.persona_descriptions=="object"?a.persona_descriptions:{},o=new Set([...Object.keys(s),...Object.keys(r),...n.diskAvatarSet instanceof Set?[...n.diskAvatarSet]:[]]);if(o.size===0)return 0;const l=h=>{if($a(h))return h.trim();if(h&&typeof h=="object"&&!Array.isArray(h)){for(const b of["avatarUrl","avatar_url","cloudAvatar","cloud_avatar","customAvatar","custom_avatar","url","src","image","img","icon"])if($a(h[b]))return h[b].trim()}return""};for(const h of o){const b=r[h];if(!b||typeof b!="object")continue;const f=l(b);f&&Rt(f,h)&&Vt(h,f)&&t++}const c=(h,b=0)=>{if(!h||typeof h!="object"||b>3)return;if(Array.isArray(h)){if(h.length>2e3)return;for(const g of h){if(!g||typeof g!="object")continue;const _=String(g.avatarId||g.avatar||g.id||g.key||g.file||"").trim();if(_&&o.has(_)){const v=l(g);v&&Rt(v,_)&&Vt(_,v)&&t++}}return}const f=Object.entries(h);if(!(f.length>3e3))for(const[g,_]of f){if(o.has(g)){const v=l(_);if(v&&Rt(v,g)){Vt(g,v)&&t++;continue}}_&&typeof _=="object"&&c(_,b+1)}},u=e.extensionSettings||{};for(const[h,b]of Object.entries(u))h===X||!b||typeof b!="object"||c(b,0);if(typeof globalThis.localStorage<"u")for(let h=0;h<globalThis.localStorage.length;h++){const b=globalThis.localStorage.key(h)||"";if(!/avatar|persona|tuchuang|cloud|img|pic|图床|头像|人设/i.test(b)||b.includes(X))continue;const f=globalThis.localStorage.getItem(b)||"";if(!(!f||f.length>2e6||f[0]!=="{"&&f[0]!=="["))try{c(JSON.parse(f),0)}catch{}}}catch{}return t}function _a(t){try{if(!(t instanceof HTMLImageElement)||!t.complete)return!1;const e=t.naturalWidth||0,a=t.naturalHeight||0;if(e===0||a===0)return!1;if(e<=4&&a<=4)return!0;if(!n._probeCanvas&&typeof document.createElement=="function"){const g=document.createElement("canvas");typeof g.getContext=="function"&&(g.width=6,g.height=6,n._probeCanvas=g)}const s=n._probeCanvas?.getContext?.("2d",{willReadFrequently:!0});if(!s)return!1;s.clearRect(0,0,6,6),s.drawImage(t,0,0,6,6);const r=s.getImageData(0,0,6,6).data;let o=255,l=0,c=255,u=0,h=255,b=0,f=255;for(let g=0;g<r.length;g+=4){const _=r[g],v=r[g+1],k=r[g+2],i=r[g+3];_<o&&(o=_),_>l&&(l=_),v<c&&(c=v),v>u&&(u=v),k<h&&(h=k),k>b&&(b=k),i<f&&(f=i)}return f===0&&l===0&&u===0&&b===0||f>=240&&o>=235&&c>=235&&h>=235&&l-o<=6&&u-c<=6&&b-h<=6}catch{return!1}}function le(){let t=0;try{const e=document.querySelector("#user_avatar_block");if(!e)return 0;e.querySelectorAll(".avatar-container[data-avatar-id]").forEach(a=>{const s=a.getAttribute("data-avatar-id")?.trim();if(!s)return;const r=a.querySelector(".avatar"),o=a.querySelectorAll("img");for(const l of o){const c=He(l),u=[c,l.getAttribute("src"),l.currentSrc];for(const b of u){const f=String(b||"").trim();if(!(!f||ut(f))&&Rt(f,s)){Vt(s,f)&&t++;return}}const h=String(c||l.currentSrc||l.getAttribute("src")||"").trim();if(h&&!ut(h)&&n.whitePlaceholderIds.has(s)&&(c||l.complete&&l.naturalWidth>4&&!_a(l))){n.whitePlaceholderIds.delete(s),n.avatarCacheBust.set(s,Date.now()),Vt(s,`${h}${h.includes("?")?"&":"?"}t=${Date.now()}`),t++;return}}for(const l of[r,a]){if(!l)continue;const c=ya(l.style?.backgroundImage);if(c&&Rt(c,s)){Vt(s,c)&&t++;return}}})}catch{}return t}function ye(t){t&&(t.classList?.remove?.("st-pw-left-taken","st-pw-harvesting-col"),Array.from(t.children||[]).forEach(e=>{!e||!e.style||e.dataset?.stPwHiddenNative==="1"&&(delete e.dataset.stPwHiddenNative,e.style.removeProperty?.("display"),e.style.removeProperty?.("position"),e.style.removeProperty?.("left"),e.style.removeProperty?.("top"),e.style.removeProperty?.("width"),e.style.removeProperty?.("height"),e.style.removeProperty?.("overflow"),e.style.removeProperty?.("opacity"),e.style.removeProperty?.("pointer-events"),e.style.removeProperty?.("clip-path"),e.style.removeProperty?.("z-index"))}))}function Be(t){if(t){if(!Y().enhanceNativePersonaPanel||n.useRawNativeLeftList){ye(t);return}t.classList?.add?.("st-pw-left-taken"),n.isHarvestingAvatars?t.classList?.add?.("st-pw-harvesting-col"):t.classList?.remove?.("st-pw-harvesting-col"),Array.from(t.children||[]).forEach(e=>{!e||!e.style||e.id==="st_pw_inline_left_panel"||e.id==="form_upload_avatar"||(e.dataset&&(e.dataset.stPwHiddenNative="1"),n.isHarvestingAvatars&&e.id==="user_avatar_block"?(e.style.removeProperty?.("display"),e.style.setProperty?.("position","fixed","important"),e.style.setProperty?.("left","0","important"),e.style.setProperty?.("top","0","important"),e.style.setProperty?.("width","1px","important"),e.style.setProperty?.("height","1px","important"),e.style.setProperty?.("overflow","hidden","important"),e.style.setProperty?.("opacity","0.0001","important"),e.style.setProperty?.("pointer-events","none","important"),e.style.setProperty?.("clip-path","inset(50%)","important"),e.style.setProperty?.("z-index","-9999","important")):e.style.setProperty?.("display","none","important"))})}}async function ze({manual:t=!1}={}){if(ie(),le(),n.isHarvestingAvatars||!t&&n.hasCompletedFullHarvestThisSession&&n.whitePlaceholderIds.size===0)return;n.isHarvestingAvatars=!0,n.hasCompletedFullHarvestThisSession=!0;const e=n.resolvedExternalAvatars.size,a=document.querySelector("#PersonaManagement"),s=document.querySelector("#PersonaManagement .persona_management_left_column"),r=!!(a&&a.classList.contains("closedDrawer"));r&&a.classList.add("st-pw-harvesting-drawer"),Be(s);try{await vt();const o=Q().accountStorage||globalThis.localStorage,l="Personas_PerPage",c=o?.getItem?.(l)??null;if(!n.useRawNativeLeftList&&typeof n.hostPersonasModule?.getUserAvatars=="function")try{o?.setItem?.(l,"1000"),await n.hostPersonasModule.getUserAvatars(!0,dt())}catch(u){console.warn(`[${X}] 唤醒原生 getUserAvatars 采集跳过:`,u)}finally{c!=null?o?.setItem?.(l,String(c)):o?.removeItem?.(l)}for(const u of[120,450,1100,2400])await new Promise(h=>setTimeout(h,u)),ie(),le()}finally{r&&a&&a.classList.remove("st-pw-harvesting-drawer"),n.isHarvestingAvatars=!1,Be(s)}if(t){const o=Math.max(0,n.resolvedExternalAvatars.size-e);j(),R(),globalThis.toastr?.success?.(o>0?`已同步捕获 ${o} 个云端/美化头像（共缓存 ${n.resolvedExternalAvatars.size} 个）`:"已同步刷新人设与头像列表")}}function Ge(t=220){n.isHarvestingAvatars||n.hasCompletedFullHarvestThisSession||n.harvestTimerId||(n.harvestTimerId=setTimeout(()=>{n.harvestTimerId=null,ze({manual:!1})},t))}function fs(){if(typeof MutationObserver>"u")return;const t=document.querySelector("#PersonaManagement");if(!t)return;let e=null;const a=()=>{e&&clearTimeout(e),e=setTimeout(()=>{e=null,le()>0&&!n.hasCompletedFullHarvestThisSession&&Ge(180)},80)},s=new MutationObserver(r=>{let o=!1,l=!1;const c=document.querySelector("#user_avatar_block");for(const u of r)u.target===t&&u.attributeName==="class"?t.classList.contains("openDrawer")&&(o=!0):c&&(u.target===c||c.contains(u.target))&&(l=!0);o?(Et(),a()):l&&a()});s.observe(t,{attributes:!0,attributeFilter:["class","src","style","data-src","data-lazy-src"],childList:!0,subtree:!0}),n.disposers.push(()=>{e&&clearTimeout(e),s.disconnect()})}function $e(t){const e=String(t||"").trim();if(!e)return"img/ai4.png";ms();const a=n.avatarCacheBust.get(e);if(!a){const s=n.resolvedExternalAvatars.get(e);if(s&&!ut(s))return s;try{const r=globalThis.CSS?.escape?globalThis.CSS.escape(e):e.replaceAll('"','\\"'),o=document.querySelector(`#user_avatar_block .avatar-container[data-avatar-id="${r}"]`);if(o){const l=o.querySelector("img"),c=He(l);if(c)return Rt(c,e)&&n.resolvedExternalAvatars.set(e,c),c;const u=l?.getAttribute("src")?.trim()||"";if(u&&!ut(u))return Rt(u,e)&&n.resolvedExternalAvatars.set(e,u),u;const h=ya(o.querySelector(".avatar")?.style?.backgroundImage||o.style?.backgroundImage);if(h&&Rt(h,e))return n.resolvedExternalAvatars.set(e,h),h}}catch{}try{const r=Y().avatarUrlCache?.[e];if(r&&!ut(r))return r}catch{}}if(!n.personaThumbnailUnsupported)try{const s=Q();if(typeof s.getThumbnailUrl=="function"){const r=s.getThumbnailUrl("persona",e);return a?`${r}${r.includes("?")?"&":"?"}t=${a}`:r}}catch{}return Ot(e)}function Dt(t){!t||t.dataset.avatarErrBound==="1"||(t.dataset.avatarErrBound="1",t.addEventListener("load",e=>{const a=e.target;if(!(a instanceof HTMLImageElement))return;const s=a.getAttribute("data-avatar-id");if(!s)return;const r=a.getAttribute("src")||"";if(r.endsWith("img/ai4.png")){a.classList.remove("st-pw-placeholder-pending");return}if(ut(r)){const o=He(a)||a.getAttribute("data-real-src")||"";if(o&&!ut(o)&&!a.dataset.restoredRealSrc){a.dataset.restoredRealSrc="1",a.classList.remove("b-lazy","lazyload"),a.classList.add("b-loaded","loaded"),a.setAttribute("data-loaded","true"),a.setAttribute("src",o);return}}if(_a(a)){const o=n.resolvedExternalAvatars.get(s)||Y().avatarUrlCache?.[s]||"";if(o&&o!==r&&!a.dataset.triedExt){a.dataset.triedExt="1",a.setAttribute("src",o);return}const l=a.getAttribute("data-fallback-src")||Ot(s);if(!a.dataset.triedDirect&&r!==l&&r.includes("thumbnail")){a.dataset.triedDirect="1",a.setAttribute("src",l);return}a.classList.add("st-pw-placeholder-pending"),n.whitePlaceholderIds.add(s),Ge(150)}else a.classList.remove("st-pw-placeholder-pending"),n.whitePlaceholderIds.delete(s)},!0),t.addEventListener("error",e=>{const a=e.target;if(!(a instanceof HTMLImageElement))return;const s=a.getAttribute("data-avatar-id");if(!s)return;const r=a.getAttribute("src")||"",o=a.getAttribute("data-fallback-src")||Ot(s);try{const l=Y();l.avatarUrlCache?.[s]===r&&(delete l.avatarUrlCache[s],n.resolvedExternalAvatars.delete(s),n.hasCompletedFullHarvestThisSession=!1,Ge(250))}catch{}if(!a.dataset.triedDirect&&r!==o){a.dataset.triedDirect="1",r.includes("thumbnail")&&r.includes("persona")&&(n.personaThumbnailUnsupported=!0,document.querySelectorAll("img[data-avatar-id][data-fallback-src]").forEach(l=>{const c=l.getAttribute("src")||"",u=l.getAttribute("data-fallback-src")||"";l!==a&&!l.dataset.triedDirect&&u&&c.includes("thumbnail")&&c.includes("persona")&&(l.dataset.triedDirect="1",l.setAttribute("src",u))})),a.setAttribute("src",o);return}a.dataset.triedDefault||(a.dataset.triedDefault="1",a.classList.remove("st-pw-placeholder-pending"),a.setAttribute("src","img/ai4.png"))},!0))}async function Ve({targetAvatarId:t=""}={}){if(t){const a=document.querySelector("#avatar_upload_overwrite"),s=document.querySelector("#avatar_upload_file");if(a&&s){a.value=t,s.click();return}dt()!==t&&await pe(t,{allowChatAutoLock:!1});const r=document.querySelector("#persona_set_image_button");if(r){r.click();return}return}const e=document.querySelector("#user_avatar_block .avatar_upload");if(e)e.click();else{const a=document.querySelector("#avatar_upload_overwrite");a&&(a.value=""),document.querySelector("#avatar_upload_file")?.click()}}function ce(t){if(!t||typeof t!="object")return[];if(typeof n.hostPersonasModule?.getDedicatedPersonaEntriesFromCharacter=="function")try{const a=n.hostPersonasModule.getDedicatedPersonaEntriesFromCharacter(t);if(Array.isArray(a))return a}catch{}const e=t?.data?.extensions?.luker?.dedicated_personas;if(Array.isArray(e))return e;if(typeof t?.json_data=="string"&&t.json_data.trim())try{const a=JSON.parse(t.json_data)?.data?.extensions?.luker?.dedicated_personas;if(Array.isArray(a))return a}catch{}return[]}function tt(){let t=null;try{t=Q()}catch{}const e=t?.powerUserSettings||globalThis.power_user||{},a=e.personas&&typeof e.personas=="object"?e.personas:{},s=e.persona_descriptions&&typeof e.persona_descriptions=="object"?e.persona_descriptions:{},r=Array.isArray(t?.characters)&&t.characters.length>0?t.characters:n.cachedHostCharacters,o=oe(),l=new Map(o.map(d=>[d.avatar,d])),c=new Map(o.map(d=>[d.name.toLowerCase(),d])),u=Array.isArray(t?.groups)?t.groups:[],h=new Map(u.map(d=>[String(d.id),String(d.name||d.id)])),b=dt(),f=new Map,g=n.diskAvatarFetched&&n.diskAvatarSet instanceof Set&&n.diskAvatarSet.size>0;let _=0,v=0;for(const[d,p]of Object.entries(a)){const m=String(d||"").trim();if(!m)continue;const w=m===b;if(g&&!n.diskAvatarSet.has(m)&&!w){_++;continue}const $=s[m]||{},S=String($.lorebook||w&&e.persona_description_lorebook||""),x=Array.isArray($.connections)?$.connections:[];f.set(m,{avatarId:m,name:String(p||m),description:String($.description??(w?e.persona_description??"":"")),lorebook:S,position:$.position,depth:$.depth,role:$.role,title:String($.title??""),connections:x,lukerDedicatedChars:[],isLukerCharacterOnly:!1,avatarUrl:$e(m),isActive:w})}const k=(d,p,m)=>{if(f.has(d))return f.get(d);const w=String(p||"").trim().toLowerCase(),$=String(m||"").trim();if(!w)return null;for(const S of f.values())if(S.name.trim().toLowerCase()===w&&S.description.trim()===$)return S;for(const S of f.values())if(S.name.trim().toLowerCase()===w&&(!$||!S.description.trim()))return S;return null};for(const d of r){const p=String(d?.name||"").trim(),m=String(d?.avatar||"").trim();if(!p)continue;const w=ce(d);for(const $ of w){const S=String($?.avatar||"").trim(),x=String($?.name||S).trim();if(!S&&!x)continue;const I=String($?.description??""),C=!!(S&&S===b),P=k(S,x,I);if(P)P.avatarId!==S&&v++,P.lukerDedicatedChars.includes(p)||P.lukerDedicatedChars.push(p),!P.description&&I&&(P.description=I),!P.lorebook&&$.lorebook&&(P.lorebook=String($.lorebook)),C&&(P.isActive=!0);else{const U=S||`luker_dedicated__${p}__${x}.png`;if(g&&S&&!n.diskAvatarSet.has(S)&&!I.trim()&&!C){_++;continue}f.set(U,{avatarId:U,name:x||U,description:String(I||(C?e.persona_description??"":"")),lorebook:String($.lorebook||C&&e.persona_description_lorebook||""),position:$.position,depth:$.depth,role:$.role,title:String($.title??""),connections:[],lukerDedicatedChars:[p],lukerCharacterAvatars:m?[m]:[],isLukerCharacterOnly:!0,avatarUrl:$e(U),isActive:C})}}}if(n.lastExcludedOrphanCount=_,n.lastMergedDuplicateCount=v,document.querySelectorAll("#user_avatar_block .avatar-container[data-avatar-id]").forEach(d=>{const p=d.getAttribute("data-avatar-id");if(!p)return;const m=d.querySelector(".ch_name")?.textContent?.trim()||d.getAttribute("title")||p,w=d.querySelector(".ch_description")?.textContent?.trim()||"",$=$e(p),S=d.classList.contains("selected")||p===b,x=s[p]||{};if(!f.has(p))f.set(p,{avatarId:p,name:m,description:String(x.description??w),lorebook:String(x.lorebook??""),title:String(x.title??""),connections:Array.isArray(x.connections)?x.connections:[],lukerDedicatedChars:[],isLukerCharacterOnly:!1,avatarUrl:$,isActive:S});else{const I=f.get(p);S&&(I.isActive=!0),$&&(I.avatarUrl=$)}}),!(typeof n.hostPersonasModule?.getDedicatedPersonaEntriesFromCharacter=="function"||typeof n.hostPersonasModule?.setCharacterDedicatedPersonaEntries=="function")&&g){for(const d of n.diskAvatarSet)if(!f.has(d)){const p=s[d]||{},m=d==="user-default.png"||d===b&&t?.name1?String(t?.name1||"User"):d.replace(/\.(png|webp|jpg|jpeg|gif)$/i,"");f.set(d,{avatarId:d,name:String(a[d]||m),description:String(p.description??(d===b?e.persona_description??"":"")),lorebook:String(p.lorebook??(d===b?e.persona_description_lorebook??"":"")),title:String(p.title??""),connections:Array.isArray(p.connections)?p.connections:[],lukerDedicatedChars:[],isLukerCharacterOnly:!1,avatarUrl:$e(d),isActive:d===b})}}const i=[...f.values()];for(const d of i){const p=ot(d.avatarId),m=new Set(p.boundCharacters.filter(Boolean));for(const w of d.lukerDedicatedChars||[])w&&m.add(w);for(const w of d.connections)if(w?.id){if(w.type==="character"){const $=l.get(w.id)?.name||String(w.id).replace(/\.(png|webp|jpg|jpeg)$/i,"");$&&m.add($)}else if(w.type==="group"){const $=h.get(String(w.id));$&&m.add($)}}p.boundCharacters=[...m],d.meta=p,d.resolvedChars=p.boundCharacters.map(w=>{const $=c.get(w.toLowerCase());return{name:w,avatar:$?.avatar||"",avatarUrl:$?.avatarUrl||"",isCurrent:!!$?.isCurrent}})}return i}function Je(t){return It(String(t||"").replaceAll("/","·"))}function _e(t){const e=new Map;for(const a of t||[]){const s=Je(a?.name);if(!s)continue;const r=s.toLowerCase();e.has(r)||e.set(r,{name:s,keyLower:r,members:[]}),e.get(r).members.push(a)}return[...e.values()].filter(a=>a.members.length>=2).sort((a,s)=>s.members.length!==a.members.length?s.members.length-a.members.length:a.name.localeCompare(s.name,"zh-CN"))}function ws(t){const e=Y(),a=Array.isArray(t)?t:tt(),s=_e(a);if(s.length===0)return{groupCount:0,memberCount:0};const r=[...new Set(e.groups.filter(Boolean))];let o=0,l=0;for(const c of s){const u=r.find(b=>{const f=st(b);return b.toLowerCase()===c.keyLower||f.isSubgroup&&f.child.toLowerCase()===c.keyLower})||c.name;e.groups.includes(u)||e.groups.push(u),Array.isArray(e.excludedAutoSameNames)&&(e.excludedAutoSameNames=e.excludedAutoSameNames.filter(b=>String(b||"").trim().toLowerCase()!==c.keyLower));for(const b of c.members)Gt(ot(b.avatarId),u),l++;n.collapsedSections.delete(`group:${u}`);const h=st(u);h.isSubgroup&&n.collapsedSections.delete(`gparent:${h.parent}`),o++}return yt(),j(),M(),{groupCount:o,memberCount:l}}function Jt(t){const e=Y(),a=oe(),s=new Map(a.map(v=>[v.name.toLowerCase(),v])),r=xt(),o=new Map;for(const v of t)for(const k of v.meta.boundCharacters){const i=String(k||"").trim();if(!i)continue;const d=i.toLowerCase();if(!o.has(d)){const p=s.get(d);o.set(d,{id:`char:${i}`,type:"character",name:p?.name||i,avatarUrl:p?.avatarUrl||"",isCurrentChar:!!(r&&r.name.toLowerCase()===d),members:[]})}o.get(d).members.push(v)}const l=[...o.values()].sort((v,k)=>v.isCurrentChar!==k.isCurrentChar?v.isCurrentChar?-1:1:k.members.length!==v.members.length?k.members.length-v.members.length:v.name.localeCompare(k.name,"zh-CN")),c=new Set(e.groups.filter(Boolean));for(const v of t)for(const k of nt(v.meta))c.add(k);const u=_e(t),h=new Map,b=new Map;if(e.autoGroupSameName&&u.length>0){const v=new Set((e.excludedAutoSameNames||[]).map(i=>String(i||"").trim().toLowerCase())),k=[...c];for(const i of u){const d=k.find(p=>{const m=st(p);return p.toLowerCase()===i.keyLower||m.isSubgroup&&m.child.toLowerCase()===i.keyLower});d?(h.set(i.keyLower,d),b.set(d,{bucket:i,isAutoOnly:!1})):v.has(i.keyLower)||(c.add(i.name),h.set(i.keyLower,i.name),b.set(i.name,{bucket:i,isAutoOnly:!0}))}}const f=new Set,g=sa([...c],Array.isArray(e.wardrobeGroupOrder)?e.wardrobeGroupOrder:[]).map(v=>{const k=b.get(v)||null,i=t.filter(p=>{if(qe(p.meta,v))return!0;if(e.autoGroupSameName){const m=Je(p.name).toLowerCase();if(m&&h.get(m)===v)return!0}return!1});for(const p of i)f.add(p.avatarId);const d=i.find(p=>p.isActive)||i[0]||null;return{id:`group:${v}`,type:"group",name:v,isSameNameGroup:!!k,isAutoSameNameOnly:!!k?.isAutoOnly,repAvatarUrl:k&&d?d.avatarUrl:"",members:i}}),_=t.filter(v=>v.meta.boundCharacters.length===0&&!f.has(v.avatarId));return{characterGroups:l,customGroups:g,ungroupedMembers:_,sameNameBuckets:u}}async function Tt(t,e,{skipRefresh:a=!1}={}){const s=String(e||"").trim();if(!t||!s)return;const r=ot(t);r.boundCharacters.some(o=>o.toLowerCase()===s.toLowerCase())||r.boundCharacters.push(s);try{const o=Q(),l=Array.isArray(o.characters)&&o.characters.length>0?o.characters:n.cachedHostCharacters,c=xt()?.avatar||"",u=l.filter(f=>String(f?.name||"").trim().toLowerCase()===s.toLowerCase()).sort((f,g)=>f?.avatar===c?-1:g?.avatar===c?1:0),h=o.powerUserSettings||globalThis.power_user;if(h){h.persona_allow_multi_connections=!0;const f=document.querySelector("#persona_allow_multi_connections");f&&(f.checked=!0)}const b=typeof n.hostPersonasModule?.setCharacterDedicatedPersonaEntries=="function";for(const f of u)if(b)ce(f).length>0&&Object.values(Y().profiles||{}).filter(g=>Array.isArray(g?.boundCharacters)&&g.boundCharacters.some(_=>String(_||"").trim().toLowerCase()===s.toLowerCase())).length>=2&&await n.hostPersonasModule.setCharacterDedicatedPersonaEntries(f.avatar,[],{restoreRemovedToGlobal:!0});else if(f?.avatar&&h){h.persona_descriptions||(h.persona_descriptions={}),h.persona_descriptions[t]||(h.persona_descriptions[t]={description:"",position:0,depth:2,role:0,lorebook:"",title:"",connections:[]}),Array.isArray(h.persona_descriptions[t].connections)||(h.persona_descriptions[t].connections=[]);const g=h.persona_descriptions[t].connections;g.some(_=>_.type==="character"&&_.id===f.avatar)||g.push({type:"character",id:f.avatar})}a||(n.hostPersonasModule?.updatePersonaConnectionsAvatarList?.(),n.hostPersonasModule?.updatePersonaUIStates?.())}catch{}a||(j(),M(),R())}async function Qt(t,e,{skipRefresh:a=!1}={}){const s=String(e||"").trim();if(!t||!s)return;const r=ot(t);r.boundCharacters=r.boundCharacters.filter(o=>o.toLowerCase()!==s.toLowerCase());try{const o=Q(),l=Array.isArray(o.characters)&&o.characters.length>0?o.characters:n.cachedHostCharacters,c=xt()?.avatar||"",u=l.filter(b=>String(b?.name||"").trim().toLowerCase()===s.toLowerCase()).sort((b,f)=>b?.avatar===c?-1:f?.avatar===c?1:0),h=o.powerUserSettings||globalThis.power_user;for(const b of u){if(b?.avatar&&typeof n.hostPersonasModule?.setCharacterDedicatedPersonaEntries=="function"){const f=ce(b),g=f.filter(_=>String(_?.avatar||"").trim()!==t);g.length!==f.length&&await n.hostPersonasModule.setCharacterDedicatedPersonaEntries(b.avatar,g,{restoreRemovedToGlobal:!0})}b?.avatar&&Array.isArray(h?.persona_descriptions?.[t]?.connections)&&(h.persona_descriptions[t].connections=h.persona_descriptions[t].connections.filter(f=>!(f.type==="character"&&f.id===b.avatar)))}a||(n.hostPersonasModule?.updatePersonaConnectionsAvatarList?.(),n.hostPersonasModule?.updatePersonaUIStates?.())}catch{}a||(j(),M(),R())}function Yt(){const t=new Set(tt().map(e=>e.avatarId));for(const e of[...n.multiSelectedIds])t.has(e)||n.multiSelectedIds.delete(e);return[...n.multiSelectedIds]}function de(){const t=n.multiSelectedIds.size,e=t>0;document.querySelectorAll("#st_pw_inline_left_panel .st-pw-persona-item[data-avatar-id], #stm_pw_wardrobe_modal .st-pw-persona-item[data-avatar-id]").forEach(a=>{const s=a.getAttribute("data-avatar-id")||"",r=n.multiSelectedIds.has(s);a.classList.toggle("is-multi-checked",r);const o=a.querySelector(".st-pw-multi-check");o&&o.checked!==r&&(o.checked=r)}),document.querySelectorAll(".st-pw-multi-count-num").forEach(a=>{a.textContent=String(t)}),document.querySelectorAll(".st-pw-toggle-multi-btn").forEach(a=>{n.multiSelectMode?(a.classList.add("is-active-mode"),a.innerHTML=`<i class="fa-solid fa-check-double"></i> 完成${t>0?` (${t})`:""}`):(a.classList.remove("is-active-mode"),a.innerHTML='<i class="fa-solid fa-square-check"></i> 多选')}),document.querySelectorAll(".st-pw-multi-group-select, .st-pw-multi-char-select, .st-pw-multi-book-select, .st-pw-multi-fav-on, .st-pw-multi-fav-off, .st-pw-multi-export, .st-pw-multi-delete, .st-pw-multi-clear").forEach(a=>{a.disabled=!e})}async function gs(t){const e=Yt();if(e.length===0)return;const a=Y();if(t==="__new__"){Ct({mode:"create_group",preselectedIds:e,onSaved:()=>{n.multiSelectedIds.clear(),R()}});return}if(t==="__ungroup__"){for(const r of e)Wt(ot(r),[]);n.multiSelectedIds.clear(),j(),M(),R(),globalThis.toastr?.success?.(`已清空 ${e.length} 个 User 的全部自定义分组`);return}if(String(t||"").startsWith("remove:")){const r=String(t).slice(7).trim();if(!r)return;for(const o of e)re(ot(o),r);n.multiSelectedIds.clear(),j(),M(),R(),globalThis.toastr?.success?.(`已将 ${e.length} 个 User 从分组「${r}」移出`);return}const s=String(t||"").replace(/^add:/,"").trim();if(s){a.groups.includes(s)||a.groups.push(s);for(const r of e)Gt(ot(r),s);n.collapsedSections.delete(`group:${s}`),yt(),n.multiSelectedIds.clear(),j(),M(),R(),globalThis.toastr?.success?.(`已将 ${e.length} 个 User 加入分组「${s}」`)}}async function vs(t){const e=Yt();if(e.length===0||!t)return;if(t==="__clear_all_chars__"){if(!await St("批量解绑角色卡",`确定清空所选 ${e.length} 个 User 身上的全部角色连线/绑定吗？`))return;const s=tt(),r=new Map(s.map(o=>[o.avatarId,o]));for(const o of e){const l=[...r.get(o)?.meta?.boundCharacters||[]];for(const u of l)await Qt(o,u,{skipRefresh:!0});const c=ot(o);c.boundCharacters=[];try{const u=Q().powerUserSettings||globalThis.power_user;Array.isArray(u?.persona_descriptions?.[o]?.connections)&&(u.persona_descriptions[o].connections=[])}catch{}}n.hostPersonasModule?.updatePersonaConnectionsAvatarList?.(),n.hostPersonasModule?.updatePersonaUIStates?.(),n.multiSelectedIds.clear(),j(),M(),R(),globalThis.toastr?.success?.(`已清空 ${e.length} 个 User 的全部角色绑定`);return}let a=t;if(t==="__custom_char__"){const s=await ae("批量绑定到角色名","",{subtitle:`将选中的 ${e.length} 个 User 绑定到同一角色组`,placeholder:"输入角色名称…"});if(!s||!s.trim())return;a=s.trim()}await vt();for(const s of e)await Tt(s,a,{skipRefresh:!0});n.hostPersonasModule?.updatePersonaConnectionsAvatarList?.(),n.hostPersonasModule?.updatePersonaUIStates?.(),n.collapsedSections.delete(`char:${a}`),yt(),n.multiSelectedIds.clear(),j(),M(),R(),globalThis.toastr?.success?.(`已将 ${e.length} 个 User 绑定到角色「${a}」`)}async function ys(t){if(!t)return!1;const e=tt().find(r=>r.avatarId===t),a=[...e?.meta?.boundCharacters||[]];if(a.length===0||!await St("清空绑定角色卡",`确定清空「${e?.name||t}」绑定的全部 ${a.length} 张角色卡吗？`))return!1;await vt();for(const r of a)await Qt(t,r,{skipRefresh:!0});const s=ot(t);s.boundCharacters=[];try{const r=Q().powerUserSettings||globalThis.power_user;Array.isArray(r?.persona_descriptions?.[t]?.connections)&&(r.persona_descriptions[t].connections=[])}catch{}return n.expandedBoundCharsForAvatar.delete(t),n.hostPersonasModule?.updatePersonaConnectionsAvatarList?.(),n.hostPersonasModule?.updatePersonaUIStates?.(),j(),M(),R(),globalThis.toastr?.success?.(`已清空「${e?.name||t}」的 ${a.length} 个角色绑定`),!0}async function $s(t){const e=Yt();if(e.length===0||!t)return;const a=t==="__clear_book__"?"":String(t).trim();await vt();for(const s of e)await Se(s,{lorebook:a});j(),M(),R(),globalThis.toastr?.success?.(a?`已为 ${e.length} 个 User 批量绑定主世界书「${a}」`:`已解绑 ${e.length} 个 User 的主世界书`)}function Sa(t){const e=Yt();if(e.length!==0){for(const a of e){const s=ot(a);s.favorite=!!t}j(),M(),R(),globalThis.toastr?.success?.(t?`已批量收藏 ${e.length} 个 User`:`已取消 ${e.length} 个 User 的收藏`)}}async function ka(t=null){const e=t?[t]:Yt();if(e.length===0)return;const a=dt(),s=[],r=[];for(const v of e)v==="user-default.png"||v===a||v.startsWith("luker_dedicated__")?s.push(v):r.push(v);if(r.length===0){globalThis.toastr?.warning?.("当前正在使用的人设与系统默认人设受保护，不可在批量操作中直接删除");return}const o=tt(),l=new Map(o.map(v=>[v.avatarId,v.name])),c=r.slice(0,6).map(v=>l.get(v)||v).join("、"),u=s.length>0?`
（已自动跳过 ${s.length} 个当前使用中/默认保护人设）`:"";if(!await St(t?"删除人设":`批量删除 ${r.length} 个人设`,`确定永久删除「${c}${r.length>6?"…":""}」共 ${r.length} 个人设及其头像吗？此操作不可撤销！${u}`))return;const h=Q(),b=typeof h.getRequestHeaders=="function"?h.getRequestHeaders():{"Content-Type":"application/json"},f=h.powerUserSettings||globalThis.power_user||{},g=Y();let _=0;for(const v of r)if(v!==dt())try{(await fetch("/api/avatars/delete",{method:"POST",headers:b,body:JSON.stringify({avatar:v})})).ok&&(_++,f.personas&&delete f.personas[v],f.persona_descriptions&&delete f.persona_descriptions[v],f.default_persona===v&&(f.default_persona=null),delete g.profiles[v],g.avatarUrlCache&&delete g.avatarUrlCache[v],n.multiSelectedIds.delete(v))}catch(k){console.warn(`[${X}] 批量删除 ${v} 跳过:`,k)}await ft();try{await n.hostPersonasModule?.getUserAvatars?.(!0,dt())}catch{}if(j(),M(),R(),_===0){globalThis.toastr?.warning?.("未删除任何人设，请确认它没有在使用中。");return}globalThis.toastr?.success?.(`已删除 ${_} 个人设${s.length?`（保留 ${s.length} 个受保护项）`:""}`)}async function pe(t,{allowChatAutoLock:e=!1}={}){if(!t)return!1;await vt();const a=tt().find(i=>i.avatarId===t),s=()=>{try{const i=ot(t);i.lastUsedAt=Date.now(),M()}catch{}},r=Q(),o=r?.powerUserSettings||globalThis.power_user,l=r?.chatMetadata||globalThis.chat_metadata,c=!e&&!!(l&&typeof l=="object"),u=c?Object.hasOwn(l,"persona"):!1,h=c?l.persona:void 0,b=c?Object.hasOwn(l,"last_user_persona"):!1,f=c&&l.last_user_persona?structuredClone(l.last_user_persona):void 0,g=c?Object.hasOwn(l,"luker_last_user_persona"):!1,_=c&&l.luker_last_user_persona?structuredClone(l.luker_last_user_persona):void 0,v=o?.persona_auto_lock,k=()=>{c&&(o&&(o.persona_auto_lock=v),l&&(u?l.persona=h:delete l.persona,b?l.last_user_persona=f:delete l.last_user_persona,g?l.luker_last_user_persona=_:delete l.luker_last_user_persona))};c&&o&&(o.persona_auto_lock=!1);try{if(typeof n.hostPersonasModule?.setUserAvatar=="function")return await n.hostPersonasModule.setUserAvatar(t,c?{syncChatPersona:!1}:void 0),k(),s(),globalThis.toastr?.success?.(`已切换：${a?.name||t}`),R(),!0;const i=CSS.escape?CSS.escape(t):t.replaceAll('"','\\"'),d=document.querySelector(`#user_avatar_block .avatar-container[data-avatar-id="${i}"]`);if(d)return d.click(),k(),s(),globalThis.toastr?.success?.(`已切换：${a?.name||t}`),R(),!0;try{if(typeof r.executeSlashCommandsWithOptions=="function")return await r.executeSlashCommandsWithOptions(`/persona-set mode=lookup "${t}"`),k(),s(),globalThis.toastr?.success?.(`已切换：${a?.name||t}`),R(),!0}catch(p){console.warn(`[${X}] /persona-set 切换失败:`,p)}}finally{k()}return!1}async function Se(t,{description:e,lorebook:a}){try{const s=Q(),r=s.powerUserSettings||globalThis.power_user,o=t===dt(),l=!!(r?.personas&&Object.hasOwn(r.personas,t));if(r&&((l||!r.persona_descriptions?.[t])&&(r.persona_descriptions||(r.persona_descriptions={}),l&&!r.persona_descriptions[t]&&(r.persona_descriptions[t]={description:"",position:0,depth:2,role:0,lorebook:"",title:"",connections:[]})),e!==void 0&&(r.persona_descriptions?.[t]&&(r.persona_descriptions[t].description=e),o&&(r.persona_description=e)),a!==void 0&&(r.persona_descriptions?.[t]&&(r.persona_descriptions[t].lorebook=a),o&&(r.persona_description_lorebook=a))),typeof n.hostPersonasModule?.setCharacterDedicatedPersonaEntries=="function"){const c=Array.isArray(s.characters)?s.characters:[];for(const u of c){if(!u?.avatar)continue;const h=ce(u),b=h.findIndex(f=>String(f?.avatar||"").trim()===t);if(b!==-1){const f=h.map((g,_)=>_!==b?g:{...g,...e!==void 0?{description:e}:{},...a!==void 0?{lorebook:a}:{}});await n.hostPersonasModule.setCharacterDedicatedPersonaEntries(u.avatar,f)}}}if(o){if(e!==void 0){const c=document.querySelector("#persona_description");c&&c.value!==e&&(c.value=e,c.dispatchEvent(new Event("input",{bubbles:!0})))}if(a!==void 0){const c=document.querySelector("#persona_lore_button");c&&c.classList.toggle("world_set",!!a);const u=document.querySelector("#persona_description_lorebook");u&&(u.value=a||"")}n.hostPersonasModule?.setPersonaDescription?.()}return M(),R(),!0}catch(s){return console.error(`[${X}] 更新 Persona 数据失败:`,s),!1}}async function Aa(t,e,a=null){const s=String(e||"").trim();if(!t||!s)return null;let r=t.description||"";if(t.isActive){const c=document.querySelector("#persona_description");c&&typeof c.value=="string"&&(r=c.value)}const o=t.lorebook||"",l={};if(o)try{const c=await ue(o);for(const[u,h]of Object.entries(c?.entries||{}))h&&typeof h=="object"&&(l[u]={disable:!!h.disable,constant:!!h.constant})}catch(c){console.warn(`[${X}] 快照读取主世界书条目状态跳过:`,c)}return{id:a||`preset_${Date.now()}_${Math.random().toString(36).slice(2,6)}`,name:s,updatedAt:Date.now(),description:r,lorebook:o,primaryEntryStates:l,extraWorldbooks:structuredClone(t.meta.extraWorldbooks||[]),traits:structuredClone(t.meta.traits||[])}}async function ke(t,e){if(!t)return!1;const a=ot(t.avatarId),s=a.presets.find(c=>c.id===e);if(!s)return!1;a.extraWorldbooks=structuredClone(s.extraWorldbooks||[]),a.traits=structuredClone(s.traits||[]),a.activePresetId=s.id;const r=s.lorebook!==void 0?s.lorebook:t.lorebook,o=s.description!==void 0?s.description:t.description;Se(t.avatarId,{description:o,lorebook:r});const l=s.primaryEntryStates;if(r&&l&&typeof l=="object"&&Object.keys(l).length>0)try{const c=await ue(r);let u=!1;for(const[h,b]of Object.entries(l))c?.entries?.[h]&&b&&(!!c.entries[h].disable!=!!b.disable&&(c.entries[h].disable=!!b.disable,u=!0),!!c.entries[h].constant!=!!b.constant&&(c.entries[h].constant=!!b.constant,u=!0));u&&await Pt(r,c)}catch(c){console.warn(`[${X}] 还原快照主世界书条目开关失败:`,c)}return M(),R(),globalThis.toastr?.success?.(`已切换至状态快照「${s.name}」`),!0}async function Qe(t,{customName:e="",fromPreset:a=null}={}){if(!t)return null;await vt();const s=a?`${t.name} (${a.name})`:`${t.name} (变体)`,r=e||await ae("输入克隆出的新 User 变体名称",s,{subtitle:"将连同头像、头像轮换、世界书、随身设定与状态快照完整克隆"});if(!r||!r.trim())return null;const o=r.trim(),l=o.replace(/[^a-zA-Z0-9]/g,"").slice(0,20)||"variant",c=`${Date.now()}-${l}.png`,u=Q(),h=u.powerUserSettings;try{let m=null;for(const w of[t.avatarUrl,`/User Avatars/${encodeURIComponent(t.avatarId)}`,"/img/ai4.png"])if(w)try{const $=await fetch(w);if($.ok){m=await $.blob();break}}catch{}if(m){const w=new File([m],"avatar.png",{type:m.type||"image/png"}),$=new FormData;$.append("avatar",w),$.append("overwrite_name",c);const S=typeof u.getRequestHeaders=="function"?{...u.getRequestHeaders({omitContentType:!0})}:{};delete S["Content-Type"],delete S["content-type"],await fetch("/api/avatars/upload",{method:"POST",headers:S,cache:"no-cache",body:$})}}catch(m){console.warn(`[${X}] 克隆头像上传警告（将继续写入人设记录）:`,m)}const b=a&&a.description!==void 0?a.description:t.description||"",f=a&&a.lorebook!==void 0?a.lorebook:t.lorebook||"",g=h?.persona_descriptions?.[t.avatarId]||{},_=g.position??0,v=g.depth??2,k=g.role??0;if(typeof n.hostPersonasModule?.initPersona=="function")try{await n.hostPersonasModule.initPersona(c,o,b,"",{position:_,depth:v,role:k,lorebook:f})}catch{}h&&(h.personas||(h.personas={}),h.persona_descriptions||(h.persona_descriptions={}),h.personas[c]=o,h.persona_descriptions[c]={description:b,position:_,depth:v,role:k,lorebook:f,title:"",connections:structuredClone(g.connections||[])});const i=Y(),d=t.meta,p=nt(d);i.profiles[c]={favorite:!!d.favorite,group:p[0]||"",groups:[...p],tags:[...d.tags||[]],boundCharacters:[...d.boundCharacters||[]],note:d.note||"",extraWorldbooks:structuredClone(a?a.extraWorldbooks||[]:d.extraWorldbooks||[]),traits:structuredClone(a?a.traits||[]:d.traits||[]),presets:structuredClone(d.presets||[]),activePresetId:a?a.id:d.activePresetId||""};for(const m of d.boundCharacters||[])await Tt(c,m);Va(t.avatarId,c),M(),n.diskAvatarSet instanceof Set&&n.diskAvatarSet.add(c),await ft();try{await n.hostPersonasModule?.getUserAvatars?.(!0,c)}catch{}return n.selectedAvatarId=c,R(),globalThis.toastr?.success?.(`已完整克隆变体「${o}」`),c}function _s(t,e){const a=typeof e=="string"?e:JSON.stringify(e,null,2),s=new Blob([a],{type:"application/json"}),r=URL.createObjectURL(s),o=document.createElement("a");o.href=r,o.download=t,o.style.display="none",document.body.appendChild(o),o.click(),o.remove(),setTimeout(()=>URL.revokeObjectURL(r),3e5)}function Ss(t){return new Promise((e,a)=>{if(typeof FileReader=="function"){const s=new FileReader;s.onload=()=>e(String(s.result||"")),s.onerror=()=>a(s.error||new Error("FileReader 读取失败")),s.readAsDataURL(t);return}t.arrayBuffer().then(s=>{const r=new Uint8Array(s);let o="";for(let c=0;c<r.length;c++)o+=String.fromCharCode(r[c]);const l=typeof btoa=="function"?btoa(o):globalThis.Buffer?.from(s).toString("base64")||"";e(`data:${t.type||"image/png"};base64,${l}`)}).catch(a)})}function ks(t){const e=String(t||"").trim().match(/^data:([^;,]+)?(;base64)?,(.*)$/s);if(!e)return null;const a=e[1]||"image/png",s=!!e[2],r=e[3]||"";try{if(s){const o=typeof atob=="function"?atob(r):globalThis.Buffer?.from(r,"base64").toString("binary")||"",l=new Uint8Array(o.length);for(let c=0;c<o.length;c++)l[c]=o.charCodeAt(c);return new Blob([l],{type:a})}return new Blob([decodeURIComponent(r)],{type:a})}catch{return null}}async function As(t){const e=/^https?:\/\//i.test(String(t.avatarUrl||""))?String(t.avatarUrl):"";if(String(t.avatarUrl||"").startsWith("data:image/")&&!ut(t.avatarUrl))return{avatarDataUri:t.avatarUrl,externalAvatarUrl:e};const a=[`/User Avatars/${encodeURIComponent(t.avatarId)}`,t.avatarUrl].filter(Boolean);for(const s of a)try{const r=await fetch(s);if(!r.ok)continue;const o=await r.blob();if(!o||o.size<=68)continue;const l=await Ss(o);if(l&&!ut(l))return{avatarDataUri:l,externalAvatarUrl:e}}catch{}return{avatarDataUri:"",externalAvatarUrl:e}}function Cs(t,e){if(document.querySelector("dialog.st-pw-share-options[open]"))return Promise.resolve(null);ge();const a=document.createElement("dialog");return a.className="st-pw-share-options",a.setAttribute("aria-labelledby","st-pw-share-options-title"),a.innerHTML=`
    <form method="dialog">
      <h3 id="st-pw-share-options-title">导出人设分享包</h3>
      <p>人设和头像会照常导出。还想一起带走什么？</p>
      ${t?`<label><input type="checkbox" name="worldbooks"><span>关联世界书 <small>${t} 本</small></span></label>`:""}
      ${e?`<label><input type="checkbox" name="rotation"><span>头像轮换池 <small>${e} 张图片及轮换设置 · 文件会变大</small></span></label>`:""}
      <footer>
        <button type="button" class="menu_button st-pw-mini-btn" autofocus>取消</button>
        <button type="submit" class="menu_button st-pw-mini-btn st-pw-primary-btn" value="export">导出</button>
      </footer>
    </form>`,document.body.append(a),new Promise(s=>{a.querySelector('button[type="button"]').addEventListener("click",()=>a.close()),a.addEventListener("close",()=>{const r=a.returnValue==="export"?{worldbooks:a.querySelector('input[name="worldbooks"]')?.checked===!0,rotation:a.querySelector('input[name="rotation"]')?.checked===!0}:null;a.remove(),s(r)},{once:!0});try{a.showModal()}catch{a.remove(),globalThis.toastr?.error?.("当前浏览器无法打开导出选项"),s(null)}})}async function Ye(t){const e=(Array.isArray(t)?t:[t]).map(i=>String(i||"").trim()).filter(Boolean);if(e.length===0)return globalThis.toastr?.warning?.("请先选择要导出的 User 人设"),!1;const a=tt(),s=new Map(a.map(i=>[i.avatarId,i])),r=e.map(i=>s.get(i)).filter(Boolean);if(r.length===0)return globalThis.toastr?.warning?.("未找到要导出的 User 人设"),!1;const o=new Set;for(const i of r){i.lorebook&&o.add(i.lorebook);for(const d of i.meta?.extraWorldbooks||[])d?.name&&o.add(d.name);for(const d of i.meta?.presets||[])d?.lorebook&&o.add(d.lorebook)}const l=new Map(r.map(i=>[i.avatarId,Ja({kind:"persona",id:i.avatarId})])),c=new Set([...l.values()].flatMap(i=>i.images.map(d=>d.path))).size,u=c?await Cs(o.size,c):{rotation:!1,worldbooks:o.size>0&&await St("附带打包关联世界书？",`所选人设关联了 ${o.size} 本世界书。点「确定」一并打包；点「取消」只导出人设和头像。`)};if(!u)return!1;const h=u.rotation?ts():null,b=Q().powerUserSettings||globalThis.power_user||{},f=[];for(const i of r){let d=i.description||"";if(i.isActive){const S=document.querySelector("#persona_description");S&&typeof S.value=="string"&&(d=S.value)}const p=b.persona_descriptions?.[i.avatarId]||{},{avatarDataUri:m,externalAvatarUrl:w}=await As(i);let $;if(h)try{$=await h.add(l.get(i.avatarId))}catch(S){return globalThis.toastr?.error?.(`没有导出分享包：${S.message}。也可以取消勾选头像轮换池再导出。`),!1}f.push({name:i.name,...$?{avatarRotation:$}:{},originalAvatarId:i.avatarId,avatarDataUri:m,externalAvatarUrl:w,description:d,lorebook:i.lorebook||"",position:p.position??0,depth:p.depth??2,role:p.role??0,title:p.title??i.title??"",profile:{favorite:!!i.meta?.favorite,group:nt(i.meta)[0]||"",groups:[...nt(i.meta)],tags:[...i.meta?.tags||[]],note:i.meta?.note||"",extraWorldbooks:structuredClone(i.meta?.extraWorldbooks||[]),traits:structuredClone(i.meta?.traits||[]),presets:structuredClone(i.meta?.presets||[]),activePresetId:i.meta?.activePresetId||""}})}const g={};if(u.worldbooks)for(const i of o)try{const d=await ue(i);d&&typeof d=="object"&&(g[i]=d)}catch(d){console.warn(`[${X}] 导出分享包读取世界书「${i}」跳过:`,d)}const _={format:"st-persona-wardrobe-share-pack",version:1,exportedAt:new Date().toISOString(),personas:f,bundledWorldbooks:g,...h?.assets.length?{rotationImages:h.assets}:{}},v=new Date().toISOString().slice(0,10);let k=`persona-share-pack-${f.length}items-${v}.json`;return f.length===1&&(k=`persona-share-${String(f[0].name||"user").replace(/[\\/:*?"<>|]/g,"_").trim().slice(0,32)||"user"}.json`),_s(k,_),globalThis.toastr?.success?.(`已导出 ${f.length} 个人设分享包${Object.keys(g).length?`（含 ${Object.keys(g).length} 本世界书）`:""}${h?.assets.length?`（含 ${h.assets.length} 张轮换图片）`:""}`),!0}async function Ca(t){if(!t||typeof t!="object")throw new Error("无效的 JSON 文件内容");if(!Array.isArray(t.personas)&&t.profiles&&typeof t.profiles=="object"){const b=Y();return Array.isArray(t.groups)&&(b.groups=[...new Set([...b.groups,...t.groups])]),Object.assign(b.profiles,t.profiles),j(),M(),R(),globalThis.toastr?.success?.("检测到整库配置备份，已合并恢复分组与配置"),[]}if(!Array.isArray(t.personas)||t.personas.length===0)throw new Error("分享包中未找到有效的人设数据 (personas)");await vt();const e=Q(),a=e.powerUserSettings||globalThis.power_user,s=Y();let r=0;if(t.bundledWorldbooks&&typeof t.bundledWorldbooks=="object"){const b=new Set(Fe());for(const[f,g]of Object.entries(t.bundledWorldbooks)){const _=String(f||"").trim();if(!(!_||!g||typeof g!="object")&&!b.has(_))try{await Pt(_,g),b.add(_),r++}catch(v){console.warn(`[${X}] 导入附带世界书「${_}」跳过:`,v)}}}const o=as(t.rotationImages,Ka);let l=0;const c=[],u=Date.now();for(let b=0;b<t.personas.length;b++){const f=t.personas[b];if(!f||typeof f!="object")continue;const g=String(f.name||`导入人设_${b+1}`).trim()||`导入人设_${b+1}`,_=g.replace(/[^a-zA-Z0-9]/g,"").slice(0,18)||"persona",v=`${u+b}-${_}.png`;let k=f.avatarDataUri?ks(f.avatarDataUri):null,i=!!(k&&k.size>68);if(!k)try{const U=await fetch("/img/ai4.png");U.ok&&(k=await U.blob())}catch{}if(k)try{const U=new File([k],"avatar.png",{type:k.type||"image/png"}),F=new FormData;F.append("avatar",U),F.append("overwrite_name",v);const W=typeof e.getRequestHeaders=="function"?{...e.getRequestHeaders({omitContentType:!0})}:{};delete W["Content-Type"],delete W["content-type"],await fetch("/api/avatars/upload",{method:"POST",headers:W,cache:"no-cache",body:F})}catch(U){console.warn(`[${X}] 导入人设头像上传告警 (${g}):`,U)}const d=String(f.description??""),p=String(f.lorebook??""),m=Number.isFinite(Number(f.position))?Number(f.position):0,w=Number.isFinite(Number(f.depth))?Number(f.depth):2,$=Number.isFinite(Number(f.role))?Number(f.role):0,S=String(f.title??"");if(typeof n.hostPersonasModule?.initPersona=="function")try{await n.hostPersonasModule.initPersona(v,g,d,S,{position:m,depth:w,role:$,lorebook:p})}catch{}a&&(a.personas||(a.personas={}),a.persona_descriptions||(a.persona_descriptions={}),a.personas[v]=g,a.persona_descriptions[v]={description:d,position:m,depth:w,role:$,lorebook:p,title:S,connections:[]});const x=f.profile&&typeof f.profile=="object"?f.profile:{},I=nt(x);for(const U of I)s.groups.includes(U)||s.groups.push(U),n.collapsedSections.delete(`group:${U}`);!i&&/^https?:\/\//i.test(String(f.externalAvatarUrl||""))&&(s.avatarUrlCache[v]=String(f.externalAvatarUrl)),s.profiles[v]={favorite:!!x.favorite,group:I[0]||"",groups:[...I],tags:Array.isArray(x.tags)?x.tags.map(U=>String(U).trim()).filter(Boolean):[],boundCharacters:[],note:String(x.note||""),extraWorldbooks:Array.isArray(x.extraWorldbooks)?structuredClone(x.extraWorldbooks):[],traits:Array.isArray(x.traits)?structuredClone(x.traits):[],presets:Array.isArray(x.presets)?structuredClone(x.presets):[],activePresetId:String(x.activePresetId||""),lastUsedAt:Date.now(),usageStats:{chats:{},extraLiveMs:0}};const{rotation:C,skipped:P}=await o(f.avatarRotation);C&&Qa({kind:"persona",id:v},C),l+=P,n.diskAvatarSet instanceof Set&&n.diskAvatarSet.add(v),c.push(v)}yt(),M(),await ft();const h=c[c.length-1]||"";if(h){try{await n.hostPersonasModule?.getUserAvatars?.(!0,dt()||h)}catch{}n.selectedAvatarId=h}return j(),R(),globalThis.toastr?.success?.(`成功导入 ${c.length} 个人设${r?`（自动补齐 ${r} 本世界书）`:""}`),l&&globalThis.toastr?.warning?.(`有 ${l} 张轮换图片无法恢复；人设和其他可用图片已导入。`),c}function Es(){let t=document.querySelector("#st_pw_share_pack_file_input");t||(t=document.createElement("input"),t.type="file",t.id="st_pw_share_pack_file_input",t.accept=".json,application/json",t.style.display="none",t.addEventListener("click",e=>e.stopPropagation()),t.addEventListener("change",async e=>{const a=e.target.files?.[0];if(a)try{const s=await a.text(),r=JSON.parse(s);await Ca(r)}catch(s){globalThis.toastr?.error?.(`导入分享包失败：${s.message}`)}finally{t.value=""}}),document.body.appendChild(t)),t.click()}async function Ae(t,{fromWardrobeModal:e=!1,uid:a=null}={}){const s=String(t||"").trim();if(!s)return globalThis.toastr?.warning?.("当前未绑定世界书"),!1;await vt();const r=a!=null&&String(a).trim()!=="";let o=!1,l=!1;if(r&&typeof globalThis.__TAURITAVERN__?.api?.worldInfo?.openEntry=="function")try{const c=Number.isFinite(Number(a))?Number(a):String(a).trim();(await globalThis.__TAURITAVERN__.api.worldInfo.openEntry({world:s,uid:c}))?.opened&&(o=!0,l=!0)}catch(c){console.warn(`[${X}] TauriTavern worldInfo.openEntry 降级:`,c)}if(!o&&typeof n.hostWorldInfoModule?.openWorldInfoEditor=="function")try{await n.hostWorldInfoModule.openWorldInfoEditor(s),o=!0}catch{}if(!o){const c=document.querySelector("#WorldInfo")||document.querySelector("#world_info");c&&!Ea(c)&&(document.querySelector("#WIDrawerIcon")||document.querySelector("#WI_button .drawer-toggle")||document.querySelector("#WI_button"))?.click();try{const h=Q();typeof h.reloadWorldInfoEditor=="function"&&h.reloadWorldInfoEditor(s,!0)}catch{}const u=document.querySelector("#world_editor_select");if(u){let h=null;for(const b of u.options){const f=(b.textContent||"").trim(),g=(b.value||"").trim();if(f===s||g===s){h=b.value;break}}h!==null&&(u.value=h,globalThis.jQuery?globalThis.jQuery(u).trigger("change"):u.dispatchEvent(new Event("change",{bubbles:!0})),o=!0)}}if(!o)return globalThis.toastr?.warning?.(`未找到世界书「${s}」`),!1;if(r&&!l){const c=String(a).trim();setTimeout(()=>{try{const u=CSS.escape?CSS.escape(c):c.replaceAll('"','\\"'),h=document.querySelector(`#world_popup_entries_list .world_entry[uid="${u}"], #world_popup_entries_list [uid="${u}"]`);h instanceof HTMLElement&&(h.scrollIntoView({behavior:"smooth",block:"center"}),h.style.outline="2px solid rgba(255, 215, 110, 0.75)",setTimeout(()=>{h.style.outline=""},1800))}catch{}},220)}if(e){const c=document.querySelector("#stm_pw_wardrobe_modal");c&&!c.classList.contains("st-pw-hidden")?(c.classList.add("st-pw-hidden"),Ke(s,{returnTo:"modal"})):Ke(s,{returnTo:"native"})}else Ke(s,{returnTo:"native"});return!0}function Ea(t){if(!t)return!1;const e=window.getComputedStyle(t);return e.display!=="none"&&e.visibility!=="hidden"&&t.offsetHeight>0}function Ht(t){!t||t.dataset.backdropBound==="1"||(t.dataset.backdropBound="1",t.addEventListener("click",e=>{e.target===t&&!t.classList.contains("stm-embedded-wardrobe")&&t.classList.add("st-pw-hidden")}),t.addEventListener("mousedown",e=>{e.stopPropagation()}),t.addEventListener("touchstart",e=>{e.stopPropagation()},{passive:!0}))}function Ia(){const t=["#st_pw_group_member_modal","#st_pw_chat_picker_modal","#st_pw_preview_modal","#st_pw_wb_inspector_modal","#stm_pw_wardrobe_modal"];for(const e of t){const a=document.querySelector(e);if(!(a&&e==="#stm_pw_wardrobe_modal"&&a.classList.contains("stm-embedded-wardrobe"))&&a&&!a.classList.contains("st-pw-hidden"))return a.classList.add("st-pw-hidden"),!0}return!1}function Kt({fromWandClick:t=!1}={}){if(Zt(),!t){const s=document.querySelector("#extensionsMenu"),r=document.querySelector("#extensionsMenuButton");s&&window.getComputedStyle(s).display!=="none"&&(r?r.click():s.style.display="none")}(!n.diskAvatarFetched||!n.diskAvatarSet||n.diskAvatarSet.size===0)&&ft().then(()=>{j(),R()});const e=document.querySelector("#PersonaManagement"),a=document.querySelector("#persona-management-button > .drawer-toggle")||document.querySelector("#persona-management-button .drawer-icon");return e&&a?(e.classList.contains("openDrawer")||a.click(),Et(),!0):(Ce(),!1)}function Ke(t,{returnTo:e="native"}={}){Zt();const a=document.createElement("div");a.id="st_pw_return_pill",a.className="menu_button st-pw-return-pill",a.innerHTML=`
    <span class="st-pw-return-pill-main" title="返回 User 人设栏目">
      <i class="fa-solid fa-arrow-left"></i>
      <span>返回人设管理 (${L(t)})</span>
    </span>
    <span class="st-pw-return-pill-close" title="关闭此悬浮按钮">
      <i class="fa-solid fa-xmark"></i>
    </span>
  `,a.querySelector(".st-pw-return-pill-main")?.addEventListener("click",s=>{s.stopPropagation(),Zt(),e==="modal"?Ce():Kt()}),a.querySelector(".st-pw-return-pill-close")?.addEventListener("click",s=>{s.stopPropagation(),Zt()}),document.body.appendChild(a),n.minimizedReturnPill=a}function Zt(){n.minimizedReturnPill&&(n.minimizedReturnPill.remove(),n.minimizedReturnPill=null),document.querySelector("#st_pw_return_pill")?.remove()}async function ue(t){const e=String(t||"").trim();if(!e)throw new Error("世界书名称为空");const a=Q();if(typeof a.loadWorldInfo=="function"){const l=await a.loadWorldInfo(e);if(l&&typeof l=="object")return(!l.entries||typeof l.entries!="object")&&(l.entries={}),n.worldbookCache.set(e,{fetchedAt:Date.now(),data:l}),l}const s=typeof a.getRequestHeaders=="function"?a.getRequestHeaders():{"Content-Type":"application/json"},r=await fetch("/api/worldinfo/get",{method:"POST",headers:s,body:JSON.stringify({name:e})});if(!r.ok)throw new Error(`读取世界书「${e}」失败 (HTTP ${r.status})`);const o=await r.json();if(!o||typeof o!="object")throw new Error(`世界书「${e}」返回格式无效`);return(!o.entries||typeof o.entries!="object")&&(o.entries={}),n.worldbookCache.set(e,{fetchedAt:Date.now(),data:o}),o}async function Pt(t,e){const a=String(t||"").trim();if(!a||!e)throw new Error("世界书名称或数据为空");const s=Q();if(typeof s.saveWorldInfo=="function")return await s.saveWorldInfo(a,e,!0),n.worldbookCache.set(a,{fetchedAt:Date.now(),data:e}),s.reloadWorldInfoEditor?.(a,!1),!0;const r=typeof s.getRequestHeaders=="function"?s.getRequestHeaders():{"Content-Type":"application/json"},o=await fetch("/api/worldinfo/edit",{method:"POST",headers:r,body:JSON.stringify({name:a,data:e})});if(!o.ok)throw new Error(`保存世界书「${a}」失败 (HTTP ${o.status})`);n.worldbookCache.set(a,{fetchedAt:Date.now(),data:e});const l=document.querySelector("#world_editor_select");if(l){const c=l.options?.[l.selectedIndex];c&&(c.textContent.trim()===a||c.value===a)&&globalThis.jQuery?.(l).trigger("change")}return!0}async function Is(t){const e=String(t||"").trim();if(!e){globalThis.toastr?.warning?.("请先选择一本世界书");return}let a=document.querySelector("#st_pw_wb_inspector_modal");a||(a=document.createElement("div"),a.id="st_pw_wb_inspector_modal",a.className="st-pw-modal-backdrop",document.body.appendChild(a)),Ht(a),a.classList.remove("st-pw-hidden"),a.innerHTML=`
    <div class="st-pw-wb-dialog" role="dialog" aria-modal="true">
      <div class="st-pw-modal-header">
        <div class="st-pw-header-left">
          <span class="st-pw-modal-title">${L(e)}</span>
          <span class="st-pw-header-meta">读取中…</span>
        </div>
        <div class="st-pw-modal-header-actions">
          <button type="button" class="menu_button st-pw-mini-btn st-pw-close-wb-modal" title="关闭"><i class="fa-solid fa-xmark"></i> 关闭</button>
        </div>
      </div>
      <div class="st-pw-wb-body st-pw-loading-state">
        正在加载「${L(e)}」…
      </div>
    </div>
  `,a.querySelector(".st-pw-close-wb-modal")?.addEventListener("click",()=>{a.classList.add("st-pw-hidden")});try{const s=await ue(e);Ls(a,e,s)}catch(s){const r=a.querySelector(".st-pw-wb-body");r&&(r.innerHTML=`
        <div class="st-pw-error-box">
          <p>读取失败：${L(s.message)}</p>
          <button type="button" class="menu_button st-pw-fallback-jump-btn">
            在酒馆世界书编辑器中打开
          </button>
        </div>
      `,r.querySelector(".st-pw-fallback-jump-btn")?.addEventListener("click",()=>{a.classList.add("st-pw-hidden"),Ae(e,{fromWardrobeModal:!0})}))}}function Ls(t,e,a){let s="",r="all",o=null;function l(){const u=a.entries||{};return Object.entries(u).map(([h,b])=>({_key:h,uid:b.uid??Number(h),comment:String(b.comment??""),keyList:Array.isArray(b.key)?b.key:[],content:String(b.content??""),constant:!!b.constant,disable:!!b.disable,order:Number(b.order??100),depth:Number(b.depth??4),raw:b})).sort((h,b)=>b.order-h.order||Number(h.uid)-Number(b.uid))}function c(){const u=l(),h=u.filter(p=>!p.disable).length,b=u.filter(p=>!p.disable&&p.constant).length,f=h-b,g=u.length-h,_=s.trim().toLowerCase(),v=u.filter(p=>r==="enabled"&&p.disable||r==="constant"&&(p.disable||!p.constant)||r==="keyword"&&(p.disable||p.constant)||r==="disabled"&&!p.disable?!1:_?p.comment.toLowerCase().includes(_)||p.keyList.join(", ").toLowerCase().includes(_)||p.content.toLowerCase().includes(_):!0);t.innerHTML=`
      <div class="st-pw-wb-dialog" role="dialog" aria-modal="true">
        <div class="st-pw-modal-header">
          <div class="st-pw-header-left">
            <span class="st-pw-modal-title">${L(e)}</span>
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
          <input type="search" class="text_pole st-pw-wb-search-input" placeholder="搜索标题、关键词或内容…" value="${y(s)}" />
          <div class="st-pw-wb-filter-tabs">
            <button type="button" class="st-pw-filter-pill ${r==="all"?"active":""}" data-filter="all">全部 (${u.length})</button>
            <button type="button" class="st-pw-filter-pill ${r==="constant"?"active":""}" data-filter="constant">常驻 (${b})</button>
            <button type="button" class="st-pw-filter-pill ${r==="keyword"?"active":""}" data-filter="keyword">关键词 (${f})</button>
            <button type="button" class="st-pw-filter-pill ${r==="disabled"?"active":""}" data-filter="disabled">停用 (${g})</button>
          </div>
          <div class="st-pw-wb-bulk-btns">
            <button type="button" class="menu_button st-pw-mini-btn st-pw-wb-enable-all">全开</button>
            <button type="button" class="menu_button st-pw-mini-btn st-pw-wb-disable-all">全关</button>
          </div>
        </div>

        <div class="st-pw-wb-list">
          ${v.length===0?'<div class="st-pw-empty-state">无匹配条目</div>':v.map(p=>{const m=o===String(p._key),w=p.constant?"is-constant":"is-keyword",$=p.constant?"常驻":"关键词",S=p.constant?"":p.keyList.length?p.keyList.join(", "):"未设关键词";return`
                      <div class="st-pw-wb-row ${p.disable?"is-disabled":""} ${m?"is-expanded":""}" data-entry-key="${y(p._key)}">
                        <div class="st-pw-wb-row-bar">
                          <input type="checkbox" class="st-pw-wb-toggle-enable" data-entry-key="${y(p._key)}" ${p.disable?"":"checked"} title="启用/停用" />
                          <button type="button" class="st-pw-mode-tag ${w} st-pw-wb-toggle-constant" data-entry-key="${y(p._key)}" title="点击切换常驻 / 关键词触发">
                            <span class="st-pw-dot"></span>${$}
                          </button>
                          <div class="st-pw-wb-row-title st-pw-wb-expand-trigger" data-entry-key="${y(p._key)}">
                            <span class="st-pw-entry-name">${L(p.comment||`(未命名 #${p.uid})`)}</span>
                            ${S?`<span class="st-pw-entry-keys">${L(S)}</span>`:""}
                          </div>
                          <span class="st-pw-entry-order" title="插入顺序 (Order)">#${p.order}</span>
                          <button type="button" class="st-pw-icon-btn st-pw-wb-jump-entry-btn" data-entry-uid="${y(p.uid??p._key)}" title="在酒馆世界书编辑器中定位此条目">
                            <i class="fa-solid fa-arrow-up-right-from-square"></i>
                          </button>
                          <button type="button" class="st-pw-icon-btn st-pw-wb-expand-trigger" data-entry-key="${y(p._key)}" title="展开/收起编辑">
                            <i class="fa-solid fa-chevron-${m?"up":"down"}"></i>
                          </button>
                        </div>
                        ${m?`
                              <div class="st-pw-wb-row-detail">
                                <div class="st-pw-wb-detail-grid">
                                  <div>
                                    <label>标题</label>
                                    <input type="text" class="text_pole st-pw-edit-comment" value="${y(p.comment)}" />
                                  </div>
                                  <div>
                                    <label>触发关键词（逗号分隔）</label>
                                    <input type="text" class="text_pole st-pw-edit-keys" value="${y(p.keyList.join(", "))}" placeholder="${p.constant?"当前为常驻模式，无需关键词":"输入触发词…"}" />
                                  </div>
                                  <div>
                                    <label>权重顺序 (Order)</label>
                                    <input type="number" class="text_pole st-pw-edit-order" value="${y(p.order)}" />
                                  </div>
                                </div>
                                <div class="st-pw-form-row">
                                  <label>内容 (${p.content.length} 字)</label>
                                  <textarea class="text_pole st-pw-edit-content" rows="6">${L(p.content)}</textarea>
                                </div>
                                <div class="st-pw-editor-footer">
                                  <button type="button" class="menu_button st-pw-delete-entry-btn" data-entry-key="${y(p._key)}">
                                    删除条目
                                  </button>
                                  <button type="button" class="menu_button st-pw-primary-btn st-pw-save-entry-btn" data-entry-key="${y(p._key)}">
                                    保存修改
                                  </button>
                                </div>
                              </div>
                            `:""}
                      </div>
                    `}).join("")}
        </div>
      </div>
    `,t.querySelector(".st-pw-close-wb-modal")?.addEventListener("click",()=>{t.classList.add("st-pw-hidden")}),t.querySelector(".st-pw-wb-jump-host-btn")?.addEventListener("click",()=>{t.classList.add("st-pw-hidden"),Ae(e,{fromWardrobeModal:!0})});const k=t.querySelector(".st-pw-wb-search-input");let i=!1;const d=p=>{const m=p.selectionStart;c();const w=t.querySelector(".st-pw-wb-search-input");w&&(w.focus({preventScroll:!0}),typeof m=="number"&&w.setSelectionRange(m,m))};k?.addEventListener("compositionstart",()=>{i=!0}),k?.addEventListener("compositionend",p=>{i=!1,s=p.target.value,d(p.target)}),k?.addEventListener("input",p=>{s=p.target.value,!(i||p.isComposing)&&d(p.target)}),t.querySelectorAll(".st-pw-filter-pill").forEach(p=>{p.addEventListener("click",()=>{r=p.getAttribute("data-filter")||"all",c()})}),t.querySelector(".st-pw-wb-add-entry-btn")?.addEventListener("click",async()=>{const p=Object.keys(a.entries||{}).map(Number).filter(Number.isFinite),m=p.length?Math.max(...p)+1:0,w=String(m);a.entries[w]={uid:m,key:[],keysecondary:[],comment:`新条目 #${m+1}`,content:"",constant:!0,vectorized:!1,selective:!0,selectiveLogic:0,addMemo:!0,order:100,position:0,disable:!1,excludeRecursion:!1,preventRecursion:!1,delayUntilRecursion:!1,probability:100,useProbability:!0,depth:4,group:"",groupOverride:!1,groupWeight:100,scanDepth:null,caseSensitive:null,matchWholeWords:null,useGroupScoring:null,automationId:"",role:null,sticky:0,cooldown:0,delay:0},o=w,r="all",await Pt(e,a),c()}),t.querySelector(".st-pw-wb-enable-all")?.addEventListener("click",async()=>{for(const p of v)a.entries?.[p._key]&&(a.entries[p._key].disable=!1);await Pt(e,a),c()}),t.querySelector(".st-pw-wb-disable-all")?.addEventListener("click",async()=>{for(const p of v)a.entries?.[p._key]&&(a.entries[p._key].disable=!0);await Pt(e,a),c()}),t.querySelectorAll(".st-pw-wb-toggle-enable").forEach(p=>{p.addEventListener("change",async m=>{const w=m.target.getAttribute("data-entry-key");w&&a.entries?.[w]&&(a.entries[w].disable=!m.target.checked,await Pt(e,a),c())})}),t.querySelectorAll(".st-pw-wb-toggle-constant").forEach(p=>{p.addEventListener("click",async m=>{m.stopPropagation();const w=p.getAttribute("data-entry-key");w&&a.entries?.[w]&&(a.entries[w].constant=!a.entries[w].constant,await Pt(e,a),c())})}),t.querySelectorAll(".st-pw-wb-jump-entry-btn").forEach(p=>{p.addEventListener("click",async m=>{m.stopPropagation();const w=p.getAttribute("data-entry-uid");t.classList.add("st-pw-hidden"),await Ae(e,{fromWardrobeModal:!0,uid:w})})}),t.querySelectorAll(".st-pw-wb-expand-trigger").forEach(p=>{p.addEventListener("click",()=>{const m=p.getAttribute("data-entry-key");o=o===m?null:m,c()})}),t.querySelectorAll(".st-pw-save-entry-btn").forEach(p=>{p.addEventListener("click",async()=>{const m=p.getAttribute("data-entry-key"),w=p.closest(".st-pw-wb-row");if(!m||!w||!a.entries?.[m])return;const $=w.querySelector(".st-pw-edit-comment")?.value??"",S=w.querySelector(".st-pw-edit-keys")?.value??"",x=Number(w.querySelector(".st-pw-edit-order")?.value??100),I=w.querySelector(".st-pw-edit-content")?.value??"";a.entries[m].comment=$.trim(),a.entries[m].key=S.split(/[,，]/).map(C=>C.trim()).filter(Boolean),Number.isFinite(x)&&(a.entries[m].order=x),a.entries[m].content=I,await Pt(e,a),globalThis.toastr?.success?.("已保存"),o=null,c()})}),t.querySelectorAll(".st-pw-delete-entry-btn").forEach(p=>{p.addEventListener("click",async()=>{const m=p.getAttribute("data-entry-key");if(!m||!a.entries?.[m])return;const w=a.entries[m].comment||`#${m}`;await St("删除世界书条目",`确定删除条目「${w}」吗？`)&&(delete a.entries[m],o=null,await Pt(e,a),c())})})}c()}async function La(t=[]){const e=Y();if(!e.enabled)return{blocks:[],summary:[]};const a=dt();if(!a)return{blocks:[],summary:[]};const s=ot(a),r=Math.max(1,Number(e.scanDepth)||5),o=t.filter(u=>u&&typeof u=="object"&&!u.is_system).slice(-r).map(u=>String(u?.mes??"")).join(`
`).toLowerCase(),l=[],c=[];for(const u of s.traits)if(!(!u||!u.enabled||!String(u.content||"").trim()))if(u.triggerMode==="keyword"){const h=String(u.keywords||"").split(/[,，]/).map(b=>b.trim().toLowerCase()).filter(Boolean).find(b=>o.includes(b));if(!h)continue;l.push(`[${u.title||"设定"}]
${u.content.trim()}`),c.push({type:"trait",title:u.title||"未命名设定",reason:`关键词: ${h}`})}else l.push(`[${u.title||"设定"}]
${u.content.trim()}`),c.push({type:"trait",title:u.title||"未命名设定",reason:"常驻"});for(const u of s.extraWorldbooks)if(!(!u||!u.enabled||!u.name))try{let h=n.worldbookCache.get(u.name)?.data;h||(h=await ue(u.name));const b=Object.values(h?.entries||{});for(const f of b)if(!(!f||f.disable||!String(f.content||"").trim()))if(f.constant)l.push(f.content.trim()),c.push({type:"worldbook",book:u.name,title:f.comment||`#${f.uid}`,reason:"常驻"});else{const g=(Array.isArray(f.key)?f.key:[]).map(_=>String(_||"").trim().toLowerCase()).filter(Boolean).find(_=>o.includes(_));g&&(l.push(f.content.trim()),c.push({type:"worldbook",book:u.name,title:f.comment||`#${f.uid}`,reason:`关键词: ${g}`}))}}catch(h){console.warn(`[${X}] 读取附加世界书「${u.name}」跳过:`,h)}return n.lastPromptInjectedSummary=c,{blocks:l,summary:c}}globalThis.PersonaWardrobe_interceptGeneration=async function(t,e,a,s){if(s!=="quiet")try{const{blocks:r}=await La(Array.isArray(t)?t:[]);if(!r.length||!Array.isArray(t)||t.length===0)return;const o={is_user:!1,is_system:!1,name:"Persona Wardrobe",send_date:Date.now(),mes:r.join(`

`),extra:{isSmallSys:!0,source:X}},l=Math.max(0,t.length-1);t.splice(l,0,o)}catch(r){console.error(`[${X}] 生成拦截器执行异常:`,r)}};function Ce(t=null){Zt();const e=document.querySelector("#extensionsMenu"),a=document.querySelector("#extensionsMenuButton");e&&window.getComputedStyle(e).display!=="none"&&(a?a.click():e.style.display="none"),(!n.diskAvatarFetched||!n.diskAvatarSet||n.diskAvatarSet.size===0)&&ft().then(()=>{j(),At({force:!0})});const s=tt(),r=dt();t?n.selectedAvatarId=t:(!n.selectedAvatarId||!s.some(l=>l.avatarId===n.selectedAvatarId))&&(n.selectedAvatarId=r||s[0]?.avatarId||null);let o=document.querySelector("#stm_pw_wardrobe_modal");o||(o=document.createElement("div"),o.id="stm_pw_wardrobe_modal",o.className="st-pw-modal-backdrop",document.body.appendChild(o)),Ht(o),Dt(o),o.classList.remove("st-pw-hidden"),At({force:!0})}function xa(t,e,a,s){if(!n.multiSelectMode)return"";const r=n.multiSelectedIds.size,o=r===0?"disabled":"";return`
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
          ${(t.groups||[]).map(l=>`<option value="add:${y(l)}">加入分组：${L(l)}</option>`).join("")}
          <option value="__new__">+ 新建分组并加入…</option>
          ${n.activeFilter.startsWith("group:")?`<option value="remove:${y(n.activeFilter.slice(6))}">— 从当前分组「${L(n.activeFilter.slice(6))}」移出 —</option>`:""}
          <option value="__ungroup__">— 清空所选的全部自定义分组 —</option>
        </select>

        <select class="text_pole st-pw-multi-select-ctrl st-pw-multi-char-select" ${o} title="将已勾选的 User 一次性绑定到角色卡或清空绑定">
          <option value="">批量角色绑定…</option>
          ${a?`<option value="${y(a)}">★ 绑到当前：${L(a)}</option>`:""}
          ${e.filter(l=>l.name!==a).map(l=>`<option value="${y(l.name)}">绑到角色：${L(l.name)}</option>`).join("")}
          <option value="__custom_char__">+ 手动输入角色名绑定…</option>
          <option value="__clear_all_chars__">— 清空所选的全部角色绑定 —</option>
        </select>

        <select class="text_pole st-pw-multi-select-ctrl st-pw-multi-book-select" ${o} title="为已勾选的 User 批量设置或解绑主世界书">
          <option value="">批量设世界书…</option>
          ${s.map(l=>`<option value="${y(l)}">设为主书：${L(l)}</option>`).join("")}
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
  `}function kt(t,e,{currentGroupName:a=""}={}){const s=!!n.multiSelectMode,r=s&&n.multiSelectedIds.has(t.avatarId),o=!s&&e===t.avatarId,l=t.meta.extraWorldbooks.filter(_=>_.enabled).length,c=t.meta.traits.filter(_=>_.enabled).length,u=Array.isArray(t.meta.presets)?t.meta.presets.length:0,h=Lt(t.avatarId),b=h.charCount>0||h.chatCount>0||h.durationMs>0,f=Ot(t.avatarId),g=n.whitePlaceholderIds.has(t.avatarId)&&!n.resolvedExternalAvatars.has(t.avatarId)&&!Y().avatarUrlCache?.[t.avatarId];return`
    <div class="st-pw-persona-item ${s?"is-multi-mode":""} ${r?"is-multi-checked":""} ${o?"is-selected":""} ${t.isActive?"is-active-user":""}" data-avatar-id="${y(t.avatarId)}">
      ${s?`<input type="checkbox" class="st-pw-multi-check" data-avatar-id="${y(t.avatarId)}" ${r?"checked":""} aria-label="勾选 ${y(t.name)}" />`:""}
      <img class="st-pw-item-avatar b-loaded loaded ${g?"st-pw-placeholder-pending":""}" src="${y(t.avatarUrl)}" data-real-src="${y(t.avatarUrl)}" data-no-lazy="1" data-loaded="true" data-avatar-id="${y(t.avatarId)}" data-fallback-src="${y(f)}" decoding="async" alt="" />
      <div class="st-pw-item-main">
        <div class="st-pw-item-title-line">
          <span class="st-pw-item-name" title="${y(t.name)}">${L(t.name)}</span>
          ${t.title?`<span class="st-pw-tiny-tag" title="人设称号/副标题：${y(t.title)}">${L(t.title)}</span>`:""}
          ${ha(t.meta,{excludeGroup:a,maxVisible:1})}
          ${t.isLukerCharacterOnly?'<span class="st-pw-tiny-tag" title="Luker 角色卡专属人设 (Character Only)">卡内专属</span>':""}
        </div>
        <div class="st-pw-item-sub-line">
          ${t.lorebook?`<span class="st-pw-item-book">${L(t.lorebook)}</span>`:'<span class="st-pw-muted">未绑书</span>'}
          ${l?`<span>+${l}书</span>`:""}
          ${c?`<span>· ${c}设定</span>`:""}
          ${u?`<span>· ${u}快照</span>`:""}
          ${(t.meta.boundCharacters?.length||0)===1?`<span title="绑定角色：${y(t.meta.boundCharacters[0])}">· 绑:${L(t.meta.boundCharacters[0])}</span>`:(t.meta.boundCharacters?.length||0)>=2?`<span title="${y(t.meta.boundCharacters.join(" / "))}">· 绑${t.meta.boundCharacters.length}卡</span>`:""}
          ${b?`<span class="st-pw-usage-badge" title="已聊 ${h.charCount} 个角色卡 · ${h.chatCount} 个聊天档 · 累计 ${Ne(h.durationMs)}">· ${h.charCount}角/${h.chatCount}档/${Me(h.durationMs)}</span>`:""}
        </div>
      </div>
      <div class="st-pw-item-actions">
        <button type="button" class="st-pw-fav-btn ${t.meta.favorite?"is-fav":""}" data-avatar-id="${y(t.avatarId)}" title="收藏">
          <i class="fa-${t.meta.favorite?"solid":"regular"} fa-star"></i>
        </button>
        ${t.isActive?'<span class="st-pw-active-label">当前</span>':s?"":`<button type="button" class="menu_button st-pw-mini-btn st-pw-use-persona-btn" data-avatar-id="${y(t.avatarId)}">使用</button>`}
      </div>
    </div>
  `}function mt(t,e){return e?[t.name,t.avatarId,t.description,t.lorebook,...nt(t.meta),t.meta.note,...t.meta.tags||[],...t.meta.boundCharacters||[],...(t.meta.extraWorldbooks||[]).map(a=>a.name),...(t.meta.traits||[]).map(a=>`${a.title} ${a.keywords}`)].join(" ").toLowerCase().includes(e):!0}function Ta(t,e,a,s,r=!1){const o=t.filter(v=>v.isLukerCharacterOnly).length,l=t.length-o,c=t.filter(v=>v.meta.favorite).length,u=t.filter(v=>{const k=Lt(v.avatarId);return k.chatCount>0||k.durationMs>0}).length;if(r){const v=(k,i,d)=>`<button type="button" class="st-pw-filter-pill ${n.activeFilter===k?"active":""}"
      data-filter="${k}" aria-pressed="${n.activeFilter===k}"><span>${i}</span><small>${d}</small></button>`;return`<div class="st-pw-group-tabs st-pw-four-filters">
      ${v("all","全部",t.length)}
      ${v("global","全局",l)}
      ${v("dedicated","卡内专属",o)}
      ${v("chatted","已聊过",u)}
    </div>`}const h=[];n.lastExcludedOrphanCount>0&&h.push(`已过滤 ${n.lastExcludedOrphanCount} 条无头像残留`),n.lastMergedDuplicateCount>0&&h.push(`已合并 ${n.lastMergedDuplicateCount} 条跨卡同名重复`);const b=e.find(v=>v.isCurrentChar)||null,f=e.filter(v=>!v.isCurrentChar),g=f.length>=2,_=n.activeFilter.startsWith("char:")&&(!b||n.activeFilter!==b.id);return`
    <div class="st-pw-group-tabs">
      <button type="button" class="st-pw-filter-pill ${n.activeFilter==="all"?"active":""}" data-filter="all" title="所有去重后的真实人设总数">
        全部 (${t.length})
      </button>
      ${o>0?`
            <button type="button" class="st-pw-filter-pill ${n.activeFilter==="global"?"active":""}" data-filter="global" title="全局人设列表中的人设数量（与 Luker 原生全局列表一致）">
              全局 (${l})
            </button>
            <button type="button" class="st-pw-filter-pill ${n.activeFilter==="dedicated"?"active":""}" data-filter="dedicated" title="Luker 中设为 Character Only 仅保存在角色卡内部的人设">
              卡内专属 (${o})
            </button>
          `:""}
      ${u>0?`
            <button type="button" class="st-pw-filter-pill ${n.activeFilter==="chatted"?"active":""}" data-filter="chatted" title="有过聊天档记录的 User">
              已聊过 (${u})
            </button>
          `:""}
      <button type="button" class="st-pw-filter-pill ${n.activeFilter==="fav"?"active":""}" data-filter="fav">
        收藏 (${c})
      </button>
      ${b?`
            <button type="button" class="st-pw-filter-pill ${n.activeFilter===b.id?"active":""}" data-filter="${y(b.id)}" title="当前打开角色绑定的 User">
              <i class="fa-solid fa-user-tag"></i> ${L(b.name)} (${b.members.length})
            </button>
          `:""}
      ${g?`
            <select class="text_pole st-pw-char-filter-select ${_?"is-active-select":""}" title="按绑定角色筛选 User（避免大量连线角色撑满屏幕）">
              <option value="all">按角色筛选 (${e.length})…</option>
              ${e.map(v=>`<option value="${y(v.id)}" ${n.activeFilter===v.id?"selected":""}>${v.isCurrentChar?"★ ":""}${L(v.name)} (${v.members.length})</option>`).join("")}
            </select>
          `:f.map(v=>`
                  <button type="button" class="st-pw-filter-pill ${n.activeFilter===v.id?"active":""}" data-filter="${y(v.id)}" title="角色绑定的 User 自动分组">
                    <i class="fa-solid fa-user-tag"></i> ${L(v.name)} (${v.members.length})
                  </button>
                `).join("")}
      ${(()=>{const v=zt(a),k=n.activeFilter.startsWith("group:")||n.activeFilter.startsWith("gparent:");return v.length<=3&&a.length<=4?v.map(i=>i.kind==="parent"?`
                  <button type="button" class="st-pw-filter-pill ${n.activeFilter===i.sectionId?"active":""}" data-filter="${y(i.sectionId)}" title="筛选大类「${y(i.parentName)}」及其全部子分组">
                    <i class="fa-solid fa-folder-open"></i> ${L(i.parentName)} (${i.uniqueCount})
                  </button>
                `:`
                  <button type="button" class="st-pw-filter-pill ${n.activeFilter===i.group.id?"active":""}" data-filter="${y(i.group.id)}">
                    ${L(i.group.name)} (${i.group.members.length})
                  </button>
                `).join(""):`
          <select class="text_pole st-pw-char-filter-select st-pw-group-filter-select ${k?"is-active-select":""}" title="按自定义大类或子分组筛选 User">
            <option value="all">按分组筛选 (${a.length})…</option>
            ${v.map(i=>{if(i.kind==="leaf")return`<option value="${y(i.group.id)}" ${n.activeFilter===i.group.id?"selected":""}>📁 ${L(i.group.name)} (${i.group.members.length})</option>`;const d=`<option value="${y(i.sectionId)}" ${n.activeFilter===i.sectionId?"selected":""}>📁 ${L(i.parentName)} · 全部 (${i.uniqueCount})</option>`,p=i.children.map(m=>`<option value="${y(m.group.id)}" ${n.activeFilter===m.group.id?"selected":""}>　├ 📂 ${L(m.childName)} (${m.group.members.length})</option>`).join("");return d+p}).join("")}
          </select>
        `})()}
      ${(e.length>0||a.length>0)&&s.length>0?`<button type="button" class="st-pw-filter-pill ${n.activeFilter==="ungrouped"?"active":""}" data-filter="ungrouped">未分组 (${s.length})</button>`:""}
    </div>
    ${h.length>0?`<div class="st-pw-dedup-notice">${L(h.join(" · "))}</div>`:""}
  `}function Pa(t,e,a,s,{searchable:r=!1,hideFieldLabel:o=!1}={}){const l=a.find(c=>c.id===e)||a[0];return`<div class="st-pw-choice-field">
    ${o?"":`<span class="st-pw-choice-label">${L(t)}</span>`}
    <details class="st-pw-choice">
      <summary aria-label="${y(t+"："+l.label)}">
        <span>${L(l.label)}</span><i class="fa-solid fa-chevron-down" aria-hidden="true"></i>
      </summary>
      <div class="st-pw-choice-list">
        ${r&&a.length>6?`<input class="st-pw-choice-search" type="search" aria-label="${y(t+"的选项")}" placeholder="搜索选项…" autocomplete="off">`:""}
        ${a.map(c=>`<button type="button" ${s}="${y(c.id)}"
          aria-pressed="${c===l}">${L(c.label)}</button>`).join("")}
      </div>
    </details>
  </div>`}function xs(t,e,a,s){const r=n.activeFilter,o=!["all","global","dedicated","chatted"].includes(r),l=zt(a),c=(b,f,g)=>`<button type="button" class="st-pw-filter-pill ${r===b?"active":""}"
    data-filter="${b}" aria-pressed="${r===b}">${f} (${g})</button>`,u=[{id:"all",label:`全部角色 (${e.length})`},...e.map(b=>({id:b.id,label:(b.isCurrentChar?"★ ":"")+b.name+" ("+b.members.length+")"}))],h=[{id:"all",label:`全部分组 (${a.length})`},...l.flatMap(b=>b.kind==="leaf"?[{id:b.group.id,label:b.group.name+" ("+b.uniqueCount+")"}]:[{id:b.sectionId,label:b.parentName+" · 全部 ("+b.uniqueCount+")"},...b.children.map(f=>({id:f.group.id,label:"　├ "+f.childName+" ("+f.group.members.length+")"}))])];return`<details class="st-pw-action-menu st-pw-quiet-menu st-pw-filter-menu ${o?"is-filtering":""}">
    <summary class="st-pw-quiet-icon st-pw-filter-trigger" aria-label="筛选"><i class="fa-solid fa-filter" aria-hidden="true"></i><span>筛选</span></summary>
    <div class="st-pw-action-menu-items st-pw-filter-card">
      <div class="st-pw-filter-heading"><strong>更多筛选</strong><button type="button" class="st-pw-filter-pill st-pw-filter-reset" data-filter="all">重置</button></div>
      <div class="st-pw-filter-field"><span>快捷标签</span><div class="st-pw-filter-chips">
        ${c("fav",'<i class="fa-solid fa-star" aria-hidden="true"></i> 收藏',t.filter(b=>b.meta.favorite).length)}
        ${c("ungrouped","未分组",s.length)}
      </div></div>
      ${Pa("按角色筛选",r,u,"data-pw-filter-choice",{searchable:!0})}
      ${Pa("按分组筛选",r,h,"data-pw-filter-choice",{searchable:!0})}
    </div>
  </details>`}function me(t,e,a=""){return`<details class="st-pw-action-menu st-pw-quiet-menu">
    <summary class="${a?"menu_button st-pw-mini-btn st-pw-primary-btn":"st-pw-quiet-icon"}" aria-label="${y(t)}" title="${y(t)}">${a||'<i class="fa-solid fa-ellipsis" aria-hidden="true"></i>'}</summary>
    <div class="st-pw-action-menu-items">${e}</div>
  </details>`}function Ts(t,e){const a=zt(t),s=a.find(c=>c.kind==="parent"&&c.parentName===e),r=(c,u,h,b,f,g)=>`<button type="button" class="st-pw-quiet-icon ${g?"st-pw-move-parent-group-btn":"st-pw-move-group-btn"}"
      ${g?"data-parent-name":"data-group-name"}="${y(c)}" data-move-dir="${u}"
      aria-label="${y(h+" "+c)}" title="${h}" ${f?"":"disabled"}><i class="fa-solid fa-${b}" aria-hidden="true"></i></button>`,o=({name:c,label:u,count:h,index:b,total:f,isTop:g,group:_,children:v})=>{const k=_?.isSameNameGroup?"fa-solid fa-user-group":"fa-regular fa-folder";return`<div class="st-pw-folder-section st-pw-reorder-unit" data-pw-order-name="${y(c)}">
      <div class="st-pw-folder-header">
        <button type="button" class="st-pw-folder-title-wrap st-pw-drag-group"
          title="拖动以调整顺序，也可用方向键" aria-label="${y("拖动 "+u)}">
          <span class="st-pw-drag-dots" aria-hidden="true">⠿</span><i class="${k} st-pw-folder-icon" aria-hidden="true"></i>
          <span class="st-pw-folder-name">${L(u)}</span>
          <span class="st-pw-folder-count">${h}</span>
          ${_?.isSameNameGroup?'<span class="st-pw-tiny-tag st-pw-samename-tag">同名</span>':""}
          ${v?`<span class="st-pw-tiny-tag">${v}子组</span>`:""}
        </button>
        <div class="st-pw-folder-actions st-pw-sort-arrows">
          ${r(c,"top","置顶","angles-up",b>0,g)}
          ${r(c,"up","上移","arrow-up",b>0,g)}
          ${r(c,"down","下移","arrow-down",b<f-1,g)}
        </div>
      </div>
    </div>`},l=s?s.children.map((c,u)=>o({name:c.group.name,label:c.childName,count:c.group.members.length,index:u,total:s.children.length,group:c.group,isTop:!1})):a.map((c,u)=>o({name:c.key,label:c.key,count:c.uniqueCount,index:u,total:a.length,group:c.kind==="leaf"?c.group:c.directGroup,children:c.children?.length,isTop:!0}));return`<section class="st-pw-reorder-body" aria-label="调整分组顺序" data-pw-order-parent="${y(s?.parentName||"")}">
    <header class="st-pw-reorder-head"><strong>${s?L(s.parentName)+" · 子组顺序":"调整分组顺序"}</strong>
      <button type="button" class="menu_button st-pw-mini-btn st-pw-primary-btn st-pw-finish-reorder">完成</button>
    </header>
    <div class="st-pw-reorder-rows">${l.join("")||'<p class="st-pw-muted-hint">还没有可调整的分组。</p>'}</div>
  </section>`}function Ps(t){const e=t.querySelector(".st-pw-reorder-body"),a=e?.querySelector(".st-pw-reorder-rows");if(!a)return;const s=Array.from(a.children).filter(f=>f.hasAttribute("data-pw-order-name"));if(s.length<2)return;const r=e.dataset.pwOrderParent||"",o=(f,g,_)=>{const v=Y(),k=ve(v,!0),i=Za(k,f.dataset.pwOrderName,g.dataset.pwOrderName,_,r);i.length===k.length&&i.some((d,p)=>d!==k[p])&&Ue(v,i)};let l=null,c=0;const u=()=>{if(!l)return;const f=a.getBoundingClientRect();if(l.x<f.left-20||l.x>f.right+20||l.y<f.top-24||l.y>f.bottom+24){l.target?.removeAttribute("data-pw-drop"),l.target=null;return}const g=s.filter(i=>i!==l.source),_=g.find(i=>i.getBoundingClientRect().bottom>=l.y)||g.at(-1);if(!_)return;const v=_.getBoundingClientRect(),k=l.y>(v.top+v.bottom)/2;_!==l.target&&l.target?.removeAttribute("data-pw-drop"),l.target=_,l.after=k,_.dataset.pwDrop=k?"after":"before"},h=()=>{if(!l||!a.isConnected||!l.moved){c=0;return}const f=a.getBoundingClientRect();if(l.x>=f.left-20&&l.x<=f.right+20&&l.y>=f.top-24&&l.y<=f.bottom+24){const g=Math.min(48,f.height/4);l.y<f.top+g?a.scrollTop-=8:l.y>f.bottom-g&&(a.scrollTop+=8),u()}c=requestAnimationFrame(h)},b=(f,g)=>{if(!l||f.pointerId!==l.id)return;g&&l.moved&&u();const _=l;l=null,cancelAnimationFrame(c),c=0,_.source.classList.remove("is-group-dragging"),_.target?.removeAttribute("data-pw-drop"),g&&_.moved&&_.target&&o(_.source,_.target,_.after)};for(const[f,g]of s.entries()){const _=g.querySelector(".st-pw-drag-group");_.addEventListener("pointerdown",v=>{l||v.button!==0||!v.isPrimary||(_.setPointerCapture(v.pointerId),l={id:v.pointerId,source:g,initial:v.clientY,x:v.clientX,y:v.clientY,moved:!1,target:null})}),_.addEventListener("pointermove",v=>{!l||v.pointerId!==l.id||(l.x=v.clientX,l.y=v.clientY,!l.moved&&Math.abs(l.y-l.initial)>=5&&(l.moved=!0,g.classList.add("is-group-dragging"),c=requestAnimationFrame(h)),l.moved&&u())}),_.addEventListener("pointerup",v=>b(v,!0)),_.addEventListener("pointercancel",v=>b(v,!1)),_.addEventListener("lostpointercapture",v=>b(v,!1)),_.addEventListener("keydown",v=>{const k=v.key==="ArrowUp"?s[f-1]:v.key==="ArrowDown"?s[f+1]:null;k&&(v.preventDefault(),v.stopPropagation(),o(g,k,v.key==="ArrowDown"),Array.from(t.querySelectorAll("[data-pw-order-name]")).find(i=>i.dataset.pwOrderName===g.dataset.pwOrderName)?.querySelector(".st-pw-drag-group")?.focus({preventScroll:!0}))})}}function qa(t,e,a=!1){const s=t.sortBy||"default",r=t.viewMode||"standard",o=[{id:"default",label:"默认排序"},{id:"recent",label:"最近使用"},{id:"duration",label:"聊天时长"},{id:"chats",label:"聊天档数"},{id:"fav",label:"收藏优先"},{id:"name",label:"名称 A-Z"}],l=`<details class="st-pw-action-menu st-pw-quiet-menu st-pw-inline-sort">
    <summary aria-label="人设排序">${L(o.find(c=>c.id===s)?.label||"默认排序")}<i class="fa-solid fa-chevron-down" aria-hidden="true"></i></summary>
    <div class="st-pw-action-menu-items">${o.map(c=>`<button type="button" data-pw-sort-choice="${c.id}" aria-pressed="${c.id===s}">${c.label}</button>`).join("")}</div>
  </details>`;return`
    <div class="st-pw-list-prefs-bar">
      ${a?l:`<select class="text_pole st-pw-sort-select" title="选择人设排序方式">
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
  `}function Ma({mode:t="inline",compact:e=!1,customGroups:a=[],filterMenu:s="",searchId:r,charSelectId:o,hostChars:l,currentCharName:c,settings:u,sameNameBuckets:h=[]}){const b=t==="inline",f=b?"st-pw-inline-create-btn":"st-pw-modal-create-btn",g=b?"st-pw-inline-upload-btn":"st-pw-modal-upload-btn",_=b?"st-pw-inline-add-group-btn":"st-pw-add-group-btn";u.sortBy,u.viewMode;const v=Array.isArray(h)?h.length:0,k=`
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
      <input type="text" id="${y(r)}" class="text_pole st-pw-sidebar-search" placeholder="搜索人设、分组、世界书…" value="${y(n.searchQuery)}" autocomplete="off" />
      <button type="button" class="menu_button st-pw-mini-btn st-pw-toggle-multi-btn ${n.multiSelectMode?"is-active-mode":""}" title="开启多选模式，批量移入分组、绑卡、绑世界书、导出分享包或删除">
        ${n.multiSelectMode?`完成${n.multiSelectedIds.size>0?` (${n.multiSelectedIds.size})`:""}`:"多选"}
      </button>
      <details class="st-pw-action-menu">
        <summary class="menu_button st-pw-mini-btn st-pw-primary-btn" title="新建人设">+ 新建</summary>
        <div class="st-pw-action-menu-items">
          <button type="button" class="menu_button st-pw-mini-btn ${f}">空白人设</button>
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
        <i class="fa-solid fa-${n.isScanningHistory?"spinner fa-spin":"chart-simple"}"></i> ${n.isScanningHistory?L(n.scanProgressText||"扫描中…"):"扫描统计"}
      </button>
      <button type="button" class="menu_button st-pw-mini-btn st-pw-toggle-samename-btn ${u.autoGroupSameName?"is-active-mode":""}" title="开启后，名字相同的多个人设（≥2 个同名）将自动归为一组">
        <i class="fa-solid fa-user-group"></i> 同名成组${v>0?` (${v})`:""}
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
      <select id="${y(o)}" class="text_pole st-pw-flex-select" title="选一个角色卡，把多个人设绑到它下面自动归为一组">
        <option value="">+ 按角色绑一组人设…</option>
        ${c?`<option value="${y(c)}">当前角色：${L(c)}</option>`:""}
        ${l.filter(w=>w.name!==c).map(w=>`<option value="${y(w.name)}">${L(w.name)}</option>`).join("")}
      </select>
    </div>
    </div>

    ${qa(u,_)}
  `;if(!e)return k;const i=k.indexOf('<div class="st-pw-inline-left-top">'),d=document.createElement("template");d.innerHTML=k.slice(i);const p=w=>d.content.querySelector(w)?.outerHTML||"",m=w=>`<i class="fa-solid fa-${w}" aria-hidden="true"></i> `;return k.slice(0,i)+`<div class="st-pw-compact-search">
      ${m("magnifying-glass")}${p(".st-pw-sidebar-search")}
      ${me("新建菜单",p("."+f)+p("."+g),"+ 新建")}
    </div>
    <div class="st-pw-home-quick-actions">
      ${p(".st-pw-import-share-pack-btn")}
      ${p(".st-pw-toggle-multi-btn").replace(`>
        `,`>
        `+m("square-check"))}
      ${s}
      <div class="st-pw-organize-wrap">${me("整理人设",`
        <span class="st-pw-menu-section">分组整理</span>
        <button type="button" class="st-pw-toggle-samename-btn ${u.autoGroupSameName?"is-active-mode":""}" aria-pressed="${!!u.autoGroupSameName}">
          ${m("user-group")}<span>同名成组</span>${v?`<small>${v}</small>`:""}
        </button>
        <details class="st-pw-choice st-pw-organize-by-character">
          <summary>${m("link")}<span>按角色绑一组人设</span>${m("chevron-right")}</summary>
          <div class="st-pw-choice-list">${l.length?l.map(w=>`<button type="button" data-pw-bind-char="${y(w.name)}">${L(w.name===c?"当前角色："+w.name:w.name)}</button>`).join(""):'<span class="st-pw-choice-empty">暂无角色</span>'}</div>
        </details>
        <button type="button" class="st-pw-fold-all-btn">${m("arrows-up-down")}<span>全部收起</span></button>
        <button type="button" class="st-pw-open-reorder" ${a.length?"":"disabled"}>${m("sort")}<span>调整分组顺序</span></button>
        <span class="st-pw-menu-section">数据维护</span>
        <button type="button" class="st-pw-scan-history-btn st-pw-home-scan-btn" ${n.isScanningHistory?"disabled":""}>${m("chart-simple")}<span>扫描使用统计</span></button>
        <button type="button" class="st-pw-sync-cloud-avatars-btn">${m("rotate-right")}<span>刷新头像</span></button>
      `)}<span class="st-pw-scan-indicator" aria-hidden="true" hidden></span></div>
    </div>`}function At({force:t=!1}={}){const e=document.querySelector("#stm_pw_wardrobe_modal");if(!e||e.classList.contains("st-pw-hidden")||!t&&document.activeElement&&e.contains(document.activeElement)&&(document.activeElement.tagName==="INPUT"||document.activeElement.tagName==="TEXTAREA"||document.activeElement.tagName==="SELECT")&&document.activeElement.type!=="checkbox")return;const a=Y(),s=tt(),r=Fe(),o=oe(),l=xt()?.name||"",{characterGroups:c,customGroups:u,ungroupedMembers:h,sameNameBuckets:b}=Jt(s),f=s.find(z=>z.isActive)||null,g=s.find(z=>z.avatarId===n.selectedAvatarId)||f||s[0]||null;if(g&&n.selectedAvatarId!==g.avatarId&&(n.selectedAvatarId=g.avatarId),n.activeFilter.startsWith("char:")&&!c.some(z=>z.id===n.activeFilter)&&(n.activeFilter="all"),n.activeFilter.startsWith("group:")&&!u.some(z=>z.id===n.activeFilter)&&(n.activeFilter="all"),n.activeFilter.startsWith("gparent:")){const z=n.activeFilter.slice(8);u.some(T=>st(T.name).parent===z)||(n.activeFilter="all")}const _=n.searchQuery.trim().toLowerCase(),v=f?f.meta:null,k=v?v.extraWorldbooks.filter(z=>z.enabled&&z.name):[],i=v?v.traits.filter(z=>z.enabled&&String(z.content||"").trim()):[],d=e.classList.contains("stm-embedded-wardrobe"),p=d?n.inlineOptions:null,m=p?.detail,w=d&&(n.wardrobeDetailPage||!!m),$=d&&!m&&n.wardrobeReorderParent!==null;if(m){const{avatarId:z,name:T,title:O,avatarUrl:K}=g??{};m.select(g?{avatarId:z,name:T,title:O,avatarUrl:K}:null)}const S=d?qa(a,"st-pw-add-group-btn",!0):"",x=d?`<div class="st-pw-active-banner">
    <span class="st-pw-active-dot" aria-hidden="true"></span>
    <strong title="${y(f?.name||"无")}">${L(f?.name||"无")}</strong>
    <span class="st-pw-active-label">当前生效</span>
    <button type="button" class="st-pw-preview-active-prompt-btn" aria-label="生效预览">预览 <i class="fa-solid fa-chevron-right" aria-hidden="true"></i></button>
  </div>
  ${f?.lorebook||k.length||i.length?`<div class="st-pw-active-extras">
    ${f?.lorebook?`<span>世界书：${L(f.lorebook)}</span>
      <button type="button" class="st-pw-act-popup-book" data-book="${y(f.lorebook)}">条目</button>
      <button type="button" class="st-pw-act-jump-book" data-book="${y(f.lorebook)}">跳转</button>`:""}
    ${k.length||i.length?`<span>附加书 ${k.length} · 随身设定 ${i.length}</span>`:""}
  </div>`:""}`:"",I=`
    <div class="st-pw-wardrobe-dialog" role="dialog" aria-modal="true">
      ${d?"":`<div class="st-pw-modal-header">
        <div class="st-pw-header-left">
          ${d?"":'<span class="st-pw-modal-title">人设管理</span>'}
          <span class="st-pw-header-meta">当前生效：<strong>${L(f?f.name:"无")}</strong></span>
          ${f?.lorebook?`
                <span class="st-pw-header-divider">·</span>
                <span class="st-pw-header-meta">世界书：<strong>${L(f.lorebook)}</strong></span>
                <button type="button" class="menu_button st-pw-mini-btn st-pw-act-popup-book" data-book="${y(f.lorebook)}">条目</button>
                <button type="button" class="menu_button st-pw-mini-btn st-pw-act-jump-book" data-book="${y(f.lorebook)}">跳转</button>
              `:""}
          ${k.length||i.length?`<span class="st-pw-header-divider">·</span><span class="st-pw-header-meta">附加书 ${k.length} · 随身设定 ${i.length}</span>`:""}
        </div>
        <div class="st-pw-modal-header-actions">
          <button type="button" class="menu_button st-pw-mini-btn st-pw-preview-active-prompt-btn">生效预览</button>
          ${d?"":'<button type="button" class="menu_button st-pw-mini-btn st-pw-refresh-host-btn" title="同步列表"><i class="fa-solid fa-rotate"></i></button>'}
          <button type="button" class="menu_button st-pw-mini-btn st-pw-close-wardrobe-btn" title="关闭"><i class="fa-solid fa-xmark"></i> 关闭</button>
        </div>
      </div>`}

      <div class="st-pw-workbench ${w?"st-pw-show-detail":"st-pw-show-list"}${m?" st-pw-external-detail":""}"${n.desktopSidebarWidth?` style="--st-pw-sidebar-w:${n.desktopSidebarWidth}px"`:""}>
        <aside class="st-pw-sidebar" tabindex="-1" aria-label="人设列表">
          ${d?'<div class="st-pw-wardrobe-home-card">'+x:""}
          ${Ma({mode:"modal",compact:d,customGroups:u,filterMenu:d?xs(s,c,u,h):"",searchId:"st_pw_search_input",charSelectId:"st_pw_create_char_group_select",hostChars:o,currentCharName:l,settings:a,sameNameBuckets:b})}

          ${Ta(s,c,u,h,d)}
          ${d?`<div class="st-pw-scan-status" hidden>
            <div class="st-pw-scan-status-line"><i class="fa-solid fa-rotate-right" aria-hidden="true"></i>
              <span data-pw-scan-label role="status"></span><strong data-pw-scan-count></strong>
            </div><progress aria-label="扫描使用统计进度"></progress>
          </div></div>`:""}
          ${$?"":S}
          ${$?"":xa(a,o,l,r)}

          <!-- 分组树列表：同一角色下绑的多个 User 自动归在一组，自定义组也自动归在一组 -->
          <div class="st-pw-persona-list is-view-${y(a.viewMode||"standard")}" ${$?"hidden":""}>
            ${Da(s,g?.avatarId,c,u,h,_,d)}
          </div>
          ${$?Ts(u,n.wardrobeReorderParent):""}
        </aside>

        <div class="st-pw-column-resize" role="separator" aria-label="调整人设列表宽度" aria-orientation="vertical" tabindex="0"></div>
        <main class="st-pw-detail-pane">
          ${d&&!m?'<button type="button" class="st-pw-detail-back"><i class="fa-solid fa-chevron-left" aria-hidden="true"></i> 人设衣柜</button>':""}
          ${g?m?"<div data-st-pw-inline-detail></div>":Ms(g,r,o,l,a,!!p?.openAvatarRotation,d):'<div class="st-pw-empty-state">未选择 User</div>'}
        </main>
      </div>
    </div>
  `;if(e.childElementCount>0&&I===n.lastModalRenderedHtml)return;const C=e.querySelector(".st-pw-persona-list"),P=e.querySelector(".st-pw-detail-pane"),U=C?.clientHeight?C.scrollTop:n.savedModalListScrollTop,F=e.querySelector(".st-pw-reorder-rows")?.scrollTop||0,W=P?P.scrollTop:n.savedModalDetailScrollTop;n.lastModalRenderedHtml=I,e.wardrobePopoverCleanup?.(),e.innerHTML=I,m&&e.querySelector("[data-st-pw-inline-detail]")?.append(m.element),Dt(e),Ze(e,g,s),Ps(e),De(e),Ns(e),g&&p?.openAvatarRotation&&e.querySelector(".st-pw-avatar-rotation-btn")?.addEventListener("click",()=>p.openAvatarRotation(g.avatarId));const N=e.querySelector(".st-pw-persona-list"),B=e.querySelector(".st-pw-detail-pane"),rt=e.querySelector(".st-pw-reorder-rows");rt&&(rt.scrollTop=F),N&&(N.clientHeight&&(N.scrollTop=U),N.addEventListener("scroll",()=>{n.savedModalListScrollTop=N.scrollTop},{passive:!0})),B&&(B.scrollTop=W,B.addEventListener("scroll",()=>{n.savedModalDetailScrollTop=B.scrollTop},{passive:!0}))}function Na(t,e,a){return`
    <div class="st-pw-batch-box">
      <div class="st-pw-batch-head">
        <span>勾选要归入「<strong>${L(e)}</strong>」的 User：</span>
        <button type="button" class="st-pw-link-btn st-pw-close-batch">完成</button>
      </div>
      <div class="st-pw-batch-list">
        ${a.map(s=>{const r=t==="character"?s.meta.boundCharacters.some(o=>o.toLowerCase()===e.toLowerCase()):qe(s.meta,e);return`
              <label class="st-pw-batch-item">
                <input type="checkbox" class="st-pw-batch-check" data-target-type="${y(t)}" data-target-name="${y(e)}" data-avatar-id="${y(s.avatarId)}" ${r?"checked":""} />
                <span>${L(s.name)}</span>
              </label>
            `}).join("")}
      </div>
    </div>
  `}function Ua(t,e){const a=nt(t?.meta),s=(e.groups||[]).filter(r=>!a.includes(r));return`
    <div class="st-pw-char-chips-row st-pw-group-chips-row">
      ${a.length===0?'<span class="st-pw-muted" style="font-size:0.82rem;">未加入自定义分组</span>':a.map(r=>`
                  <span class="st-pw-char-chip st-pw-group-chip">
                    <span class="st-pw-group-chip-jump" data-group="${y(r)}" title="点击在左侧筛选该分组下的所有 User"><i class="fa-solid fa-folder" style="opacity:0.75;margin-right:3px;"></i>${L(r)}</span>
                    <button type="button" class="st-pw-chip-remove st-pw-group-chip-remove" data-group="${y(r)}" title="从分组「${y(r)}」移出">×</button>
                  </span>
                `).join("")}
      <select id="st_pw_detail_group" class="text_pole st-pw-char-add-select" title="将此 User 加入自定义分组（支持同时属于多个分组）">
        <option value="">+ 加入自定义分组…</option>
        ${s.map(r=>`<option value="add:${y(r)}">加入分组：${L(r)}</option>`).join("")}
        <option value="__new__">+ 新建自定义分组…</option>
        ${a.length>=2?`<option value="__clear_all__">— 清空所属分组 (${a.length}) —</option>`:""}
      </select>
    </div>
  `}function Ct({mode:t="create_group",targetName:e="",presetParent:a="",preselectedIds:s=[],draftParent:r=void 0,draftCustomParent:o="",draftGroupName:l=void 0,onSaved:c=null}={}){const u=Y(),h=lt(tt(),u.sortBy||"default"),b=String(e||"").trim(),f=String(a||"").split("/")[0].trim(),g=t==="create_group",_=t==="edit_group",v=t==="edit_group_meta",k=t==="edit_character",i=g||_||v,d=st(b),p=ls(u).filter(A=>g?!0:d.isSubgroup||A!==b);f&&!p.includes(f)&&p.unshift(f),d.isSubgroup&&d.parent&&!p.includes(d.parent)&&p.unshift(d.parent);const m=r!==void 0?String(r):g?f:d.isSubgroup?d.parent:"",w=String(o||""),$=l!==void 0?String(l):g?"":d.isSubgroup?d.child:d.fullName,S=_e(h),x=new Set(s.filter(Boolean));if((_||v)&&b){const A=(d.isSubgroup?d.child:d.fullName).toLowerCase();for(const q of h)(qe(q.meta,b)||u.autoGroupSameName&&Je(q.name).toLowerCase()===A)&&x.add(q.avatarId)}else if(k&&b){const A=b.toLowerCase();for(const q of h)q.meta.boundCharacters.some(Z=>Z.toLowerCase()===A)&&x.add(q.avatarId)}const I=new Set(x);let C="",P="all",U="",F=[],W=document.querySelector("#st_pw_group_member_modal");W||(W=document.createElement("div"),W.id="st_pw_group_member_modal",W.className="st-pw-modal-backdrop st-pw-group-picker-backdrop",document.body.appendChild(W)),Ht(W),W.classList.remove("st-pw-hidden");const N=g?"新建分组并选择成员":v?`编辑分组「${b}」`:k?`管理角色「${b}」绑定的 User`:`编辑分组「${b}」与成员`,B=h.filter(A=>nt(A.meta).length===0).length,rt=h.filter(A=>A.meta.favorite).length,z=m==="__custom_parent__",T=!g&&d.isSubgroup?`上级大类：无（移出「${L(d.parent)}」，恢复为一级分组）`:"上级大类：无（作为一级独立分组）";W.innerHTML=`
    <div class="st-pw-group-picker-dialog ${v?"st-pw-gp-meta-only-dialog":""}" role="dialog" aria-modal="true" aria-label="${y(N)}">
      <div class="st-pw-modal-header">
        <div class="st-pw-header-left">
          <span class="st-pw-modal-title">${L(N)}</span>
        </div>
        <div class="st-pw-modal-header-actions">
          <button type="button" class="menu_button st-pw-mini-btn st-pw-gp-close-btn" title="关闭"><i class="fa-solid fa-xmark"></i> 关闭</button>
        </div>
      </div>

      <div class="st-pw-gp-controls">
        ${i?`
              <div class="st-pw-gp-name-wrap">
                <div class="st-pw-gp-field-head">
                  <span class="st-pw-gp-field-label">所属上级大类</span>
                  <button type="button" class="st-pw-link-btn st-pw-gp-quick-new-parent" title="创建一个新的上级大类文件夹并将当前分组放进去">+ 新建大类</button>
                </div>
                <div class="st-pw-gp-parent-row">
                  <select id="st_pw_gp_parent_select" class="text_pole st-pw-gp-parent-select" title="选择已有上级大类、新建上级大类，或设为一级独立分组">
                    <option value="" ${m?"":"selected"}>${T}</option>
                    ${p.map(A=>`<option value="${y(A)}" ${m===A?"selected":""}>📁 归入大类：${L(A)}</option>`).join("")}
                    <option value="__custom_parent__" ${z?"selected":""}>+ 新建上级大类…</option>
                  </select>
                  <input type="text" id="st_pw_gp_custom_parent" class="text_pole st-pw-gp-custom-parent ${z?"":"st-pw-hidden"}" placeholder="输入新大类名称（如：古风）…" value="${y(w)}" autocomplete="off" />
                </div>
                <div class="st-pw-gp-field-head">
                  <span class="st-pw-gp-field-label">分组名称</span>
                  <span class="st-pw-gp-path-preview"></span>
                </div>
                <input type="text" id="st_pw_gp_group_name" class="text_pole st-pw-gp-name-input" placeholder="${m&&!z?`在「${y(m)}」下输入子分组名称…`:"输入组名（也可直接写 大类/子组，如：古风/仙侠）…"}" value="${y($)}" autocomplete="off" />
                <div class="st-pw-gp-name-err st-pw-hidden">请先填写分组名称</div>
                ${!v&&S.length>0?`
                      <div class="st-pw-gp-samename-bar">
                        <div class="st-pw-gp-samename-head">
                          <span><i class="fa-solid fa-user-group"></i> 发现同名 User（点名字一键填组名并勾选全部同名成员）：</span>
                          <button type="button" class="st-pw-link-btn st-pw-gp-auto-all-samename" title="将所有 ≥2 个同名的 User 直接按名字各自创建并保存为分组">一键全部按同名建组 (${S.length}组)</button>
                        </div>
                        <div class="st-pw-gp-samename-chips">
                          ${S.map(A=>`
                                <button type="button" class="st-pw-filter-pill st-pw-gp-samename-chip" data-samename="${y(A.name)}" title="填入组名「${y(A.name)}」并自动勾选这 ${A.members.length} 个同名 User">
                                  ${L(A.name)} (${A.members.length})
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
                  <button type="button" class="st-pw-filter-pill active" data-gp-tab="all">全部 (${h.length})</button>
                  <button type="button" class="st-pw-filter-pill" data-gp-tab="checked">已选 (<span class="st-pw-gp-tab-checked-num">${I.size}</span>)</button>
                  <button type="button" class="st-pw-filter-pill" data-gp-tab="ungrouped">未分组 (${B})</button>
                  ${rt>0?`<button type="button" class="st-pw-filter-pill" data-gp-tab="fav">收藏 (${rt})</button>`:""}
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
  `;const O=W.querySelector(".st-pw-gp-list"),K=W.querySelector("#st_pw_gp_parent_select"),V=W.querySelector("#st_pw_gp_custom_parent"),$t=W.querySelector(".st-pw-gp-quick-new-parent"),wt=W.querySelector(".st-pw-gp-path-preview"),et=W.querySelector("#st_pw_gp_group_name"),E=W.querySelector(".st-pw-gp-name-err"),D=W.querySelector("#st_pw_gp_search"),J=W.querySelector(".st-pw-gp-search-clear"),H=W.querySelector(".st-pw-gp-confirm-btn");function at(){if(!wt)return;let A="";K&&(K.value==="__custom_parent__"?A=String(V?.value||"").replaceAll("/","·").trim():A=String(K.value||"").trim());const q=String(et?.value||"").trim();if(K?.value==="__custom_parent__"&&!A){wt.textContent=`待输入新大类名称 ▸ 📂 ${q.replaceAll("/","·")||"子分组"}`;return}if(A){wt.textContent=`保存后：📁 ${A} / 📂 ${q.replaceAll("/","·")||"子分组"}`;return}if(q.includes("/")){const Z=st(q);if(Z.isSubgroup){wt.textContent=`保存后：📁 ${Z.parent} / 📂 ${Z.child}`;return}}wt.textContent=`保存后：📁 ${q||"未命名"}（一级分组）`}K?.addEventListener("change",()=>{const A=K.value==="__custom_parent__";V?.classList.toggle("st-pw-hidden",!A),V?.classList.remove("st-pw-input-invalid"),E?.classList.add("st-pw-hidden"),at(),A?V?.focus():et&&(et.placeholder=K.value?`在「${K.value}」下输入子分组名称…`:"输入组名（也可直接写 大类/子组，如：古风/仙侠）…",et.focus())}),$t?.addEventListener("click",()=>{K&&(K.value="__custom_parent__",V?.classList.remove("st-pw-hidden"),V?.classList.remove("st-pw-input-invalid"),at(),V?.focus())}),V?.addEventListener("input",()=>{V.classList.remove("st-pw-input-invalid"),E?.classList.add("st-pw-hidden"),at()}),V?.addEventListener("keydown",A=>{A.key==="Enter"&&(A.preventDefault(),et&&!et.value.trim()?et.focus():H?.click())}),W.querySelectorAll(".st-pw-gp-samename-chip[data-samename]").forEach(A=>{A.addEventListener("click",()=>{const q=A.getAttribute("data-samename")||"";if(!q)return;const Z=S.find(bt=>bt.keyLower===q.toLowerCase());if(et&&(et.value=q,et.classList.remove("st-pw-input-invalid"),E?.classList.add("st-pw-hidden"),at()),Z){I.clear();for(const bt of Z.members)I.add(bt.avatarId);pt()}})}),W.querySelector(".st-pw-gp-auto-all-samename")?.addEventListener("click",()=>{u.autoGroupSameName=!0;const{groupCount:A,memberCount:q}=ws(h),Z=document.querySelector("#st_pw_auto_group_samename");Z&&(Z.checked=!0),Mt(),R(),A>0&&globalThis.toastr?.success?.(`已按同名自动创建/归并 ${A} 个分组（共整理 ${q} 个同名 User）`)}),W.querySelector(".st-pw-gp-switch-members")?.addEventListener("click",()=>{Ct({mode:"edit_group",targetName:b,draftParent:K?K.value:"",draftCustomParent:V?V.value:"",draftGroupName:et?et.value:$,onSaved:c})});function ct(){if(K?.value==="__custom_parent__"&&!String(V?.value||"").replaceAll("/","·").trim())return E&&(E.textContent="请先输入新上级大类名称（若不需要大类，可将下拉框切回「无」）",E.classList.remove("st-pw-hidden")),V?.classList.add("st-pw-input-invalid"),V?.focus(),globalThis.toastr?.warning?.("请先输入新上级大类名称"),null;const A=String(et?.value||"").trim();if(!A)return E&&(E.textContent="请先填写分组名称",E.classList.remove("st-pw-hidden")),et?.classList.add("st-pw-input-invalid"),et?.focus(),globalThis.toastr?.warning?.("请先输入分组名称"),null;let q="";K&&(K.value==="__custom_parent__"?q=String(V?.value||"").replaceAll("/","·").trim():q=String(K.value||"").trim());const Z=q?`${q}/${A.replaceAll("/","·").trim()}`:A;return It(Z)||null}function it(){const A=C.trim().toLowerCase();return h.filter(q=>P==="checked"&&!I.has(q.avatarId)||P==="ungrouped"&&nt(q.meta).length>0||P==="fav"&&!q.meta.favorite?!1:mt(q,A))}function gt(){const A=I.size;W.querySelectorAll(".st-pw-gp-count-num, .st-pw-gp-tab-checked-num").forEach(q=>{q.textContent=String(A)}),W.querySelectorAll("[data-gp-tab]").forEach(q=>{q.classList.toggle("active",q.getAttribute("data-gp-tab")===P)}),H&&(g?H.innerHTML=A>0?`<i class="fa-solid fa-check"></i> 创建并加入 (${A})`:'<i class="fa-solid fa-folder-plus"></i> 创建空分组':v?H.innerHTML='<i class="fa-solid fa-check"></i> 保存修改':_?H.innerHTML=`<i class="fa-solid fa-check"></i> 保存修改 (${A})`:H.innerHTML=`<i class="fa-solid fa-check"></i> 保存成员 (${A})`)}function pt(){if(gt(),!O)return;const A=it();if(F=A.map(q=>q.avatarId),A.length===0){O.innerHTML=`<div class="st-pw-empty-state">${C.trim()?"没有匹配当前搜索词的 User，试试换个关键词":P==="checked"?"暂未勾选任何 User，切回「全部」点击任意行即可多选":"当前筛选下暂无 User"}</div>`;return}O.innerHTML=A.map(q=>{const Z=I.has(q.avatarId),bt=Ot(q.avatarId),ht=nt(q.meta),_t=_&&b?ht.filter(we=>we!==b):ht,Nt=_t.slice(0,2),Ut=_t.length-Nt.length,te=Nt.map(we=>`<span class="st-pw-tiny-tag">${_?`也在:${L(we)}`:L(we)}</span>`).join("")+(Ut>0?`<span class="st-pw-tiny-tag" title="${y(_t.join(" / "))}">+${Ut}组</span>`:""),Bt=q.meta.boundCharacters?.length||0,fe=[];return fe.push(q.lorebook?`<span class="st-pw-item-book">${L(q.lorebook)}</span>`:'<span class="st-pw-muted">未绑书</span>'),Bt>0&&fe.push(`<span>· 绑${Bt}卡${Bt===1?`(${L(q.meta.boundCharacters[0])})`:""}</span>`),q.meta.tags?.length&&fe.push(`<span class="st-pw-muted">· #${L(q.meta.tags.slice(0,2).join(" #"))}</span>`),`
          <div class="st-pw-gp-item ${Z?"is-checked":""}" data-avatar-id="${y(q.avatarId)}">
            <input type="checkbox" class="st-pw-gp-check" data-avatar-id="${y(q.avatarId)}" ${Z?"checked":""} aria-label="勾选 ${y(q.name)}" />
            <img class="st-pw-item-avatar st-pw-gp-avatar b-loaded loaded" src="${y(q.avatarUrl)}" data-real-src="${y(q.avatarUrl)}" data-no-lazy="1" data-loaded="true" data-avatar-id="${y(q.avatarId)}" data-fallback-src="${y(bt)}" decoding="async" alt="" />
            <div class="st-pw-item-main">
              <div class="st-pw-item-title-line">
                <span class="st-pw-item-name">${L(q.name)}</span>
                ${q.isActive?'<span class="st-pw-tiny-tag">当前</span>':""}
                ${te}
              </div>
              <div class="st-pw-item-sub-line">
                ${fe.join(" ")}
              </div>
            </div>
          </div>
        `}).join(""),Dt(O)}function Xt(A,q,Z=!1){if(!A||!O)return;const bt=typeof q=="boolean"?q:!I.has(A);if(Z&&U&&U!==A){const ht=F.indexOf(U),_t=F.indexOf(A);if(ht!==-1&&_t!==-1){const[Nt,Ut]=ht<_t?[ht,_t]:[_t,ht];for(let te=Nt;te<=Ut;te++){const Bt=F[te];bt?I.add(Bt):I.delete(Bt)}}else bt?I.add(A):I.delete(A)}else bt?I.add(A):I.delete(A);if(U=A,P==="checked"&&!bt){const ht=O.scrollTop;pt(),O.scrollTop=ht;return}O.querySelectorAll(".st-pw-gp-item").forEach(ht=>{const _t=ht.getAttribute("data-avatar-id"),Nt=I.has(_t);ht.classList.toggle("is-checked",Nt);const Ut=ht.querySelector(".st-pw-gp-check");Ut&&Ut.checked!==Nt&&(Ut.checked=Nt)}),gt()}const Mt=()=>{W.classList.add("st-pw-hidden")};W.querySelector(".st-pw-gp-close-btn")?.addEventListener("click",Mt),W.querySelector(".st-pw-gp-cancel-btn")?.addEventListener("click",Mt),et?.addEventListener("input",()=>{E?.classList.add("st-pw-hidden"),et.classList.remove("st-pw-input-invalid"),at()}),et?.addEventListener("keydown",A=>{A.key==="Enter"&&(A.preventDefault(),g&&I.size===0&&D?D.focus():H?.click())});let Ee=!1;D?.addEventListener("compositionstart",()=>{Ee=!0}),D?.addEventListener("compositionend",A=>{Ee=!1,C=A.target.value||"",J?.classList.toggle("st-pw-hidden",!C),O&&(O.scrollTop=0),pt()}),D?.addEventListener("input",A=>{C=A.target.value||"",J?.classList.toggle("st-pw-hidden",!C),!Ee&&(O&&(O.scrollTop=0),pt())}),J?.addEventListener("click",()=>{C="",D&&(D.value="",D.focus()),J.classList.add("st-pw-hidden"),O&&(O.scrollTop=0),pt()}),W.querySelectorAll("[data-gp-tab]").forEach(A=>{A.addEventListener("click",()=>{const q=A.getAttribute("data-gp-tab")||"all";P!==q&&(P=q,O&&(O.scrollTop=0),pt())})}),W.querySelector(".st-pw-gp-select-visible")?.addEventListener("click",()=>{if(O){for(const A of F)I.add(A);O.querySelectorAll(".st-pw-gp-item").forEach(A=>{A.classList.add("is-checked");const q=A.querySelector(".st-pw-gp-check");q&&(q.checked=!0)}),gt()}}),W.querySelector(".st-pw-gp-clear-visible")?.addEventListener("click",()=>{if(O){for(const A of F)I.delete(A);if(P==="checked"){pt();return}O.querySelectorAll(".st-pw-gp-item").forEach(A=>{A.classList.remove("is-checked");const q=A.querySelector(".st-pw-gp-check");q&&(q.checked=!1)}),gt()}}),O?.addEventListener("click",A=>{const q=A.target.closest(".st-pw-gp-item");if(!q)return;const Z=q.getAttribute("data-avatar-id");Z&&(A.target.classList.contains("st-pw-gp-check")?Xt(Z,A.target.checked,!!A.shiftKey):(A.preventDefault(),Xt(Z,!I.has(Z),!!A.shiftKey)))}),H?.addEventListener("click",async()=>{if(g){const A=ct();if(!A)return;u.groups.includes(A)||u.groups.push(A);for(const Z of I)Gt(ot(Z),A);const q=st(A);if(Array.isArray(u.excludedAutoSameNames)){const Z=new Set([A.toLowerCase(),(q.child||q.fullName).toLowerCase()]);u.excludedAutoSameNames=u.excludedAutoSameNames.filter(bt=>!Z.has(String(bt||"").trim().toLowerCase()))}n.batchAssignTarget=null,q.isSubgroup&&n.collapsedSections.delete(`gparent:${q.parent}`),n.collapsedSections.delete(`group:${A}`),yt(),j(),M(),Mt(),R(),c?.(A,[...I]),globalThis.toastr?.success?.(I.size>0?`已创建分组「${A}」并加入 ${I.size} 个 User`:`已创建分组「${A}」`);return}if(v&&b){const A=ct();if(!A)return;if(A===b){Mt();return}Pe(new Map([[b,A]]));const q=st(A);n.batchAssignTarget=null,yt(),j(),M(),Mt(),R(),c?.(A,[...I]),globalThis.toastr?.success?.(!d.isSubgroup&&q.isSubgroup?`已将「${b}」归入大类「${q.parent}」`:d.isSubgroup&&!q.isSubgroup?`已将「${A}」移出大类，恢复为一级分组`:`已更新分组为「${A}」`);return}if(_&&b){const A=ct();if(!A)return;A!==b?Pe(new Map([[b,A]])):u.groups.includes(A)||u.groups.push(A);for(const Z of h){const bt=ot(Z.avatarId),ht=x.has(Z.avatarId);I.has(Z.avatarId)?Gt(bt,A):(A===b||ht)&&re(bt,A)}const q=st(A);n.batchAssignTarget=null,q.isSubgroup&&n.collapsedSections.delete(`gparent:${q.parent}`),n.collapsedSections.delete(`group:${A}`),yt(),j(),M(),Mt(),R(),c?.(A,[...I]),globalThis.toastr?.success?.(`已保存分组「${A}」（共 ${I.size} 人）`);return}if(k&&b){H.disabled=!0;for(const A of h){const q=x.has(A.avatarId),Z=I.has(A.avatarId);!q&&Z?await Tt(A.avatarId,b,{skipRefresh:!0}):q&&!Z&&await Qt(A.avatarId,b,{skipRefresh:!0})}n.batchAssignTarget=null,n.collapsedSections.delete(`char:${b}`),yt(),j(),M(),Mt(),R(),c?.(b,[...I]),globalThis.toastr?.success?.(`已更新角色「${b}」绑定的 User（共 ${I.size} 人）`)}}),at(),pt(),requestAnimationFrame(()=>{z&&V?V.focus({preventScroll:!0}):(g||v)&&et?et.focus({preventScroll:!0}):D&&D.focus({preventScroll:!0})})}function qs(t){const e=String(t||"").trim();if(!e)return;const a=tt(),{customGroups:s}=Jt(a),r=new Map;for(const i of s){const d=st(i.name);d.isSubgroup&&r.set(d.parent,(r.get(d.parent)||0)+1)}const o=s.filter(i=>{const d=st(i.name);return d.isSubgroup&&d.parent===e}),l=s.filter(i=>!st(i.name).isSubgroup&&i.name!==e&&!(r.get(i.name)>0)),c=[...o.map(i=>({fullName:i.name,displayName:st(i.name).child,memberCount:i.members.length,wasChild:!0})),...l.map(i=>({fullName:i.name,displayName:i.name,memberCount:i.members.length,wasChild:!1}))],u=new Set(o.map(i=>i.name));let h=document.querySelector("#st_pw_group_member_modal");h||(h=document.createElement("div"),h.id="st_pw_group_member_modal",h.className="st-pw-modal-backdrop st-pw-group-picker-backdrop",document.body.appendChild(h)),Ht(h),h.classList.remove("st-pw-hidden");const b=`编辑大类文件夹「${e}」`;h.innerHTML=`
    <div class="st-pw-group-picker-dialog" role="dialog" aria-modal="true" aria-label="${y(b)}">
      <div class="st-pw-modal-header">
        <div class="st-pw-header-left">
          <span class="st-pw-modal-title">${L(b)}</span>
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
        ${c.length===0?'<div class="st-pw-empty-state">暂无可调整的子分组或独立分组</div>':c.map(i=>{const d=u.has(i.fullName);return`
                    <div class="st-pw-gp-item ${d?"is-checked":""}" data-folder-name="${y(i.fullName)}">
                      <input type="checkbox" class="st-pw-gp-check" data-folder-name="${y(i.fullName)}" ${d?"checked":""} />
                      <div class="st-pw-item-main">
                        <div class="st-pw-item-title-line">
                          <i class="fa-${i.wasChild?"solid fa-folder-tree":"regular fa-folder"}" style="opacity:0.8;"></i>
                          <span class="st-pw-item-name">${L(i.displayName)}</span>
                          <span class="st-pw-tiny-tag">${i.memberCount} 人</span>
                          <span class="st-pw-tiny-tag">${i.wasChild?"当前子组":"独立分组"}</span>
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
  `;const f=()=>h.classList.add("st-pw-hidden");h.querySelector(".st-pw-gp-close-btn")?.addEventListener("click",f),h.querySelector(".st-pw-gp-cancel-btn")?.addEventListener("click",f);const g=h.querySelector("#st_pw_parent_edit_name"),_=h.querySelector(".st-pw-gp-name-err"),v=h.querySelector(".st-pw-gp-list"),k=h.querySelector(".st-pw-gp-count-num");g?.addEventListener("input",()=>{g.classList.remove("st-pw-input-invalid"),_?.classList.add("st-pw-hidden")}),v?.addEventListener("click",i=>{const d=i.target.closest(".st-pw-gp-item");if(!d)return;const p=d.getAttribute("data-folder-name");if(!p)return;const m=i.target.classList.contains("st-pw-gp-check")?i.target.checked:!u.has(p);i.target.classList.contains("st-pw-gp-check")||i.preventDefault(),m?u.add(p):u.delete(p),d.classList.toggle("is-checked",m);const w=d.querySelector(".st-pw-gp-check");w&&(w.checked=m),k&&(k.textContent=String(u.size))}),h.querySelector(".st-pw-gp-confirm-btn")?.addEventListener("click",()=>{const i=String(g?.value||"").replaceAll("/","·").trim();if(!i){_?.classList.remove("st-pw-hidden"),g?.classList.add("st-pw-input-invalid"),g?.focus(),globalThis.toastr?.warning?.("请填写大类名称");return}const d=new Map;if(i!==e){const p=Y();((p.groups||[]).includes(e)||Object.values(p.profiles||{}).some(m=>nt(m).includes(e)))&&d.set(e,i)}for(const p of c){const m=u.has(p.fullName);if(p.wasChild){const w=m?`${i}/${p.displayName}`:p.displayName;w!==p.fullName&&d.set(p.fullName,w)}else m&&d.set(p.fullName,`${i}/${p.displayName}`)}d.size>0&&Pe(d),n.activeFilter===`gparent:${e}`&&(n.activeFilter=u.size>0?`gparent:${i}`:"all"),n.collapsedSections.delete(`gparent:${i}`),yt(),j(),M(),f(),R(),globalThis.toastr?.success?.(`已保存大类「${i}」（共 ${u.size} 个子分组）`)}),requestAnimationFrame(()=>{g?.focus({preventScroll:!0})})}function qt(t,e,a=""){const s=jt(t);return`
    <button type="button" class="st-pw-right-block-toggle" data-block-id="${y(t)}" title="点击折叠或展开此栏（自动记住折叠状态）">
      <i class="fa-solid fa-chevron-${s?"right":"down"} st-pw-folder-arrow"></i>
      <span class="st-pw-block-title">${L(e)}</span>
      ${s&&a?`<span class="st-pw-block-summary-pill">${L(a)}</span>`:""}
    </button>
  `}function ja(t,e,a=""){const s=Array.isArray(t?.meta?.boundCharacters)?t.meta.boundCharacters:[],r=String(a||"").toLowerCase(),o=[...s].sort((b,f)=>{const g=r&&b.toLowerCase()===r,_=r&&f.toLowerCase()===r;return g!==_?g?-1:1:0}),l=o.length,c=n.expandedBoundCharsForAvatar.has(t.avatarId),u=l>xe&&!c,h=u?o.slice(0,xe):o;return`
    <div class="st-pw-char-chips-row">
      ${l===0?'<span class="st-pw-muted" style="font-size:0.82rem;">未绑定角色</span>':h.map(b=>`
                  <span class="st-pw-char-chip">
                    <span class="st-pw-char-chip-jump" data-char="${y(b)}" title="点击在左侧筛选该角色组下的所有 User">${L(b)}</span>
                    <button type="button" class="st-pw-chip-remove" data-char="${y(b)}" title="移出该角色组">×</button>
                  </span>
                `).join("")}
      ${l>xe?`
            <button type="button" class="menu_button st-pw-mini-btn st-pw-toggle-all-bound-chars" data-avatar-id="${y(t.avatarId)}">
              ${u?`展开全部 ${l} 个 ▾`:`收起 (${l}) ▴`}
            </button>
          `:""}
      ${l>=2?`
            <button type="button" class="menu_button st-pw-mini-btn st-pw-clear-persona-chars-btn" data-avatar-id="${y(t.avatarId)}" title="一键清空此 User 绑定的全部角色卡">
              清空绑定 (${l})
            </button>
          `:""}
      <select id="st_pw_bind_char_select" class="text_pole st-pw-char-add-select">
        <option value="">+ 选择角色卡加入该角色组…</option>
        ${e.map(b=>`<option value="${y(b.name)}">${L(b.name)}</option>`).join("")}
        <option value="__custom__">手动输入角色名…</option>
      </select>
    </div>
  `}function Oa(t,e=jt("right:stats")){const a=Lt(t.avatarId),s=`${a.charCount}角 · ${a.chatCount}档 · ${Me(a.durationMs)}`;return`
    <div class="st-pw-block ${e?"is-block-collapsed":""}">
      <div class="st-pw-block-header">
        ${qt("right:stats","使用足迹统计",s)}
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
                <strong class="st-pw-stat-val">${L(Ne(a.durationMs))}</strong>
              </div>
            </div>

            ${n.showStatsDetail&&a.byCharacter.length>0?`
                  <div class="st-pw-compact-rows">
                    ${a.byCharacter.map(r=>`
                          <div class="st-pw-compact-row">
                            <span class="st-pw-row-main-text"><strong>${L(r.charName)}</strong></span>
                            <span class="st-pw-muted" style="font-size:0.8rem;">${r.chatCount} 个档 · ${r.userMsgs+r.aiMsgs} 条消息 · ${L(Ne(r.durationMs))}</span>
                          </div>
                        `).join("")}
                  </div>
                `:""}
          `}
    </div>
  `}function Ra(t,e=jt("right:presets")){const a=t.meta,s=Array.isArray(a.presets)?a.presets:[];return`
    <div class="st-pw-block ${e?"is-block-collapsed":""}">
      <div class="st-pw-block-header">
        ${qt("right:presets",`变体与状态快照 (${s.length})`,`${s.length} 套快照`)}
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
                ${s.map(r=>{const o=a.activePresetId===r.id,l=Array.isArray(r.extraWorldbooks)?r.extraWorldbooks.filter(b=>b.enabled).length:0,c=Array.isArray(r.traits)?r.traits.filter(b=>b.enabled).length:0,u=r.primaryEntryStates&&typeof r.primaryEntryStates=="object"?Object.values(r.primaryEntryStates).filter(b=>b&&!b.disable).length:null,h=[r.lorebook?`${r.lorebook}${u!==null?`(${u}条开)`:""}`:"无主书"];return l&&h.push(`+${l}书`),c&&h.push(`${c}设定`),h.push(`${String(r.description||"").length}字`),`
                      <div class="st-pw-compact-row ${o?"is-active-preset":""}" data-preset-id="${y(r.id)}">
                        <span class="st-pw-mode-tag ${o?"is-constant":"is-keyword"} st-pw-apply-preset-btn" data-preset-id="${y(r.id)}" title="点击切换到此状态快照">
                          <span class="st-pw-dot"></span>${o?"当前快照":"快照"}
                        </span>
                        <span class="st-pw-row-main-text st-pw-apply-preset-btn" data-preset-id="${y(r.id)}" title="点击切换到此状态快照">
                          <strong>${L(r.name)}</strong>
                          <small class="st-pw-muted"> · ${L(h.join(" · "))}</small>
                        </span>
                        <button type="button" class="menu_button st-pw-mini-btn st-pw-apply-preset-btn" data-preset-id="${y(r.id)}" title="一键恢复此快照的描述、世界书条目开关与随身设定">
                          切换
                        </button>
                        <button type="button" class="menu_button st-pw-mini-btn st-pw-overwrite-preset-btn" data-preset-id="${y(r.id)}" title="用当前最新状态覆盖更新此快照">
                          更新
                        </button>
                        <button type="button" class="menu_button st-pw-mini-btn st-pw-preset-to-variant-btn" data-preset-id="${y(r.id)}" title="将此快照直接派生为一个新的独立 User 人设">
                          派生User
                        </button>
                        <button type="button" class="st-pw-icon-btn st-pw-delete-preset-btn" data-preset-id="${y(r.id)}" title="删除此快照">
                          <i class="fa-solid fa-xmark"></i>
                        </button>
                      </div>
                    `}).join("")}
              </div>
            `}
    </div>
  `}function Ms(t,e,a,s,r,o=!1,l=!1){const c=t.meta,u=['<option value="">— 未绑定 —</option>',...e.map(C=>`<option value="${y(C)}" ${t.lorebook===C?"selected":""}>${L(C)}</option>`)].join(""),h=s&&c.boundCharacters.some(C=>C.toLowerCase()===s.toLowerCase()),b=a.filter(C=>!c.boundCharacters.some(P=>P.toLowerCase()===C.name.toLowerCase())),f=C=>l?!n.wardrobeExpandedBlocks?.has(C):jt(C),g=f("right:binding"),_=f("right:worldbooks"),v=f("right:traits"),k=jt("right:desc"),i=c.extraWorldbooks.filter(C=>C.enabled).length,d=c.traits.filter(C=>C.enabled).length,p=l&&n.wardrobeDraft?.id===t.avatarId?n.wardrobeDraft:null,m=!!p?.noteTab,w=p?.desc??t.description??"",$=p?.note??c.note??"",S=`<section class="st-pw-profile-editor" data-persona="${y(t.avatarId)}">
    <div class="st-pw-profile-editor-top">
      <div class="st-pw-editor-tabs" role="group" aria-label="编辑内容">
        <button type="button" data-st-pw-editor-tab="description" aria-pressed="${!m}">人设描述</button>
        <button type="button" data-st-pw-editor-tab="note" aria-pressed="${m}">私密备注</button>
      </div>
      <button type="button" id="st_pw_save_base_desc_btn" class="menu_button st-pw-mini-btn">保存</button>
    </div>
    <textarea id="st_pw_base_description" class="text_pole" rows="6" aria-label="人设描述" placeholder="发送给 AI 的基础人设描述…" ${m?"hidden":""}>${L(w)}</textarea>
    <textarea id="st_pw_private_note" class="text_pole" rows="6" aria-label="私密备注" placeholder="仅自己可见，不发给 AI…" ${m?"":"hidden"}>${L($)}</textarea>
  </section>`,x=l?`<button type="button" class="st-pw-change-avatar-btn st-pw-avatar-trigger" data-avatar-id="${y(t.avatarId)}" title="点击更换头像" aria-label="更换头像">`:"",I=o?'<button type="button" class="menu_button st-pw-mini-btn st-pw-avatar-rotation-btn"><i class="fa-solid fa-images" aria-hidden="true"></i> 头像轮换</button>':"";return`
    <div class="st-pw-detail-top">
      <div class="st-pw-detail-user-row">
        ${l?'<div class="st-pw-avatar-stack">':""}${x}<img class="st-pw-detail-avatar b-loaded loaded" src="${y(t.avatarUrl)}" data-real-src="${y(t.avatarUrl)}" data-no-lazy="1" data-loaded="true" data-avatar-id="${y(t.avatarId)}" data-fallback-src="${y(Ot(t.avatarId))}" decoding="async" alt="" />${l?"</button>"+I+"</div>":""}
        <div class="st-pw-detail-user-info">
          <div class="st-pw-detail-name-line">
            <span class="st-pw-detail-name">
              <strong>${L(t.name)}</strong>
              <button type="button" class="st-pw-icon-btn st-pw-rename-persona-btn" title="重命名人设" aria-label="重命名人设">
                <i class="fa-solid fa-pencil" aria-hidden="true"></i>
              </button>
            </span>
            <span class="st-pw-mono-id">${L(t.avatarId)}</span>
            ${l?"":`<button type="button" class="menu_button st-pw-mini-btn st-pw-change-avatar-btn" data-avatar-id="${y(t.avatarId)}" title="直接上传更换该 User 的头像">
              <i class="fa-solid fa-image"></i> 换头像
            </button>`}
            ${l?"":I}
            ${(C=>l?me("更多人设操作",C):C)(`<button type="button" class="menu_button st-pw-mini-btn st-pw-export-persona-btn" data-avatar-id="${y(t.avatarId)}" title="导出这个人设的分享包">
              <i class="fa-solid fa-file-export" aria-hidden="true"></i> 导出人设
            </button>
            <button type="button" class="menu_button st-pw-mini-btn st-pw-delete-persona-btn" data-avatar-id="${y(t.avatarId)}" ${t.isActive||t.avatarId==="user-default.png"||t.avatarId.startsWith("luker_dedicated__")?'disabled title="当前使用中或受保护的人设不可删除"':'title="删除此人设（需确认）"'}>
              <i class="fa-solid fa-trash-can" aria-hidden="true"></i> 删除人设
            </button>`)}
          </div>
          <div class="st-pw-detail-meta-inputs">
            <input type="text" id="st_pw_detail_tags" class="text_pole" placeholder="标签 (逗号分隔)" value="${y(c.tags.join(", "))}" />
          </div>
          ${Ua(t,r)}
        </div>
        <div>
          ${t.isActive?'<span class="st-pw-current-pill">当前使用中</span>':`<button type="button" class="menu_button st-pw-primary-btn st-pw-detail-switch-btn" data-avatar-id="${y(t.avatarId)}">切换为此 User</button>`}
        </div>
      </div>
    </div>

    ${l?S:""}

    <!-- 世界书绑定 -->
    <div class="st-pw-block ${_?"is-block-collapsed":""}">
      <div class="st-pw-block-header">
        ${qt("right:worldbooks","世界书绑定",`${t.lorebook?`主:${t.lorebook}`:"未绑主书"}${i?` · +${i}书`:""}`)}
      </div>
      ${_?"":`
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
                ${e.filter(C=>C!==t.lorebook&&!c.extraWorldbooks.some(P=>P.name===C)).map(C=>`<option value="${y(C)}">${L(C)}</option>`).join("")}
              </select>
              <button type="button" id="st_pw_add_extra_book_btn" class="menu_button">添加</button>
            </div>

            ${c.extraWorldbooks.length>0?`
                  <div class="st-pw-compact-rows">
                    ${c.extraWorldbooks.map((C,P)=>`
                          <div class="st-pw-compact-row ${C.enabled?"":"is-disabled"}" data-idx="${P}">
                            <input type="checkbox" class="st-pw-toggle-extra-book" data-idx="${P}" ${C.enabled?"checked":""} />
                            <span class="st-pw-row-main-text">${L(C.name)}</span>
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
    <div class="st-pw-block ${v?"is-block-collapsed":""}">
      <div class="st-pw-block-header">
        ${qt("right:traits",`随身设定 (${d}/${c.traits.length})`,`${d}/${c.traits.length} 启用`)}
        ${v?"":'<button type="button" id="st_pw_add_trait_btn" class="menu_button st-pw-mini-btn">+ 添加设定</button>'}
      </div>
      ${v?"":c.traits.length===0?'<div class="st-pw-muted-hint">可添加随该 User 独立开关的补充设定片段（支持常驻或关键词触发）。</div>':`
              <div class="st-pw-compact-rows">
                ${c.traits.map((C,P)=>{const U=n.expandedTraitIdx===P,F=C.triggerMode==="keyword";return`
                      <div class="st-pw-trait-row ${C.enabled?"":"is-disabled"}" data-idx="${P}">
                        <div class="st-pw-compact-row">
                          <input type="checkbox" class="st-pw-trait-enable" data-idx="${P}" ${C.enabled?"checked":""} />
                          <button type="button" class="st-pw-mode-tag ${F?"is-keyword":"is-constant"} st-pw-trait-toggle-mode" data-idx="${P}" title="点击切换常驻 / 关键词">
                            <span class="st-pw-dot"></span>${F?"关键词":"常驻"}
                          </button>
                          <span class="st-pw-row-main-text st-pw-trait-expand" data-idx="${P}">
                            ${L(C.title||`设定 #${P+1}`)}
                            ${F&&C.keywords?`<small class="st-pw-muted"> (${L(C.keywords)})</small>`:""}
                          </span>
                          <button type="button" class="st-pw-icon-btn st-pw-trait-expand" data-idx="${P}">
                            <i class="fa-solid fa-chevron-${U?"up":"down"}"></i>
                          </button>
                          <button type="button" class="st-pw-icon-btn st-pw-trait-delete" data-idx="${P}" title="删除">
                            <i class="fa-solid fa-xmark"></i>
                          </button>
                        </div>
                        ${U?`
                              <div class="st-pw-trait-editor">
                                <div class="st-pw-form-grid">
                                  <input type="text" class="text_pole st-pw-trait-title" data-idx="${P}" placeholder="标题" value="${y(C.title)}" />
                                  <input type="text" class="text_pole st-pw-trait-keywords" data-idx="${P}" placeholder="触发关键词（逗号分隔，仅关键词模式生效）" value="${y(C.keywords||"")}" />
                                </div>
                                <textarea class="text_pole st-pw-trait-content" data-idx="${P}" rows="4" placeholder="设定内容…">${L(C.content||"")}</textarea>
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
        ${qt("right:binding","绑定角色卡",`已绑 ${c.boundCharacters.length} 卡`)}
        ${s&&!h&&(!l||!g)?`<button type="button" id="st_pw_bind_current_char_btn" class="menu_button st-pw-mini-btn" data-char="${y(s)}">+ 绑到当前角色「${L(s)}」</button>`:""}
      </div>
      ${g?"":ja(t,b,s)}
    </div>

    <!-- 变体克隆 & 状态快照预设 -->
    ${Ra(t,f("right:presets"))}

    <!-- 使用足迹统计 -->
    ${Oa(t,f("right:stats"))}

    <!-- 独立衣柜保留原版描述编辑器 -->
    ${l?"":`<div class="st-pw-block ${k?"is-block-collapsed":""}">
      <div class="st-pw-block-header">
        ${qt("right:desc","人设描述 & 备注",`描述 ${(t.description||"").length} 字`)}
        ${k?"":'<button type="button" id="st_pw_save_base_desc_btn" class="menu_button st-pw-mini-btn">保存描述</button>'}
      </div>
      ${k?"":`
            <div class="st-pw-form-grid">
              <div>
                <label class="st-pw-sub-label">原生人设描述 (Persona Description)</label>
                <textarea id="st_pw_base_description" class="text_pole" rows="6" placeholder="发送给 AI 的基础人设描述…">${L(t.description)}</textarea>
              </div>
              <div>
                <label class="st-pw-sub-label">私密备注（仅自己可见，不发给 AI）</label>
                <textarea id="st_pw_private_note" class="text_pole" rows="6" placeholder="备注适用角色卡或剧情线…">${L(c.note)}</textarea>
              </div>
            </div>
          `}
    </div>`}
  `}function Ns(t){if(n.editorResizeObserver?.disconnect(),n.editorResizeObserver=null,!t.closest(".stn-wardrobe-resizable")||!window.matchMedia("(min-width: 1001px) and (pointer: fine)").matches)return;const e=t.querySelector("#st_pw_base_description"),a=t.querySelector(".st-pw-detail-pane");if(!e||!a)return;let s=e.style.height;n.editorResizeObserver=new MutationObserver(()=>{const r=e.style.height;if(r===s)return;const o=parseFloat(s)||0;if(s=r,!(parseFloat(r)>o)||!e.isConnected)return;const l=Math.ceil(e.getBoundingClientRect().bottom-a.getBoundingClientRect().bottom+12);l>0&&e.dispatchEvent(new CustomEvent("stm:wardrobe-editor-grow",{bubbles:!0,detail:l}))}),n.editorResizeObserver.observe(e,{attributes:!0,attributeFilter:["style"]})}function Ze(t,e,a){const s=Y(),r=()=>{Et({forceRight:!0}),At({force:!0})};t.querySelector(".st-pw-detail-back")?.addEventListener("click",()=>{n.wardrobeDetailPage=!1,n.wardrobeDraft&&n.wardrobeDraft.desc===e?.description&&n.wardrobeDraft.note===(e?.meta.note||"")&&(n.wardrobeDraft=null),At({force:!0}),n.wardrobeListScrollers?.forEach(([i,d])=>{i.isConnected&&(i.scrollTop=d)}),t.querySelector(".st-pw-sidebar")?.focus({preventScroll:!0})}),t.querySelectorAll(".st-pw-open-reorder").forEach(i=>{i.addEventListener("click",()=>{n.wardrobeReorderParent=i.dataset.orderParent||"",At({force:!0}),t.querySelector(".st-pw-finish-reorder")?.focus({preventScroll:!0})})}),t.querySelector(".st-pw-finish-reorder")?.addEventListener("click",()=>{n.wardrobeReorderParent=null,At({force:!0})});const o=t.querySelector(".st-pw-column-resize");if(o){const i=o.parentElement,d=i.querySelector(".st-pw-sidebar"),p=m=>{n.desktopSidebarWidth=Math.round(Math.max(260,Math.min(i.clientWidth-410,m))),i.style.setProperty("--st-pw-sidebar-w",`${n.desktopSidebarWidth}px`)};o.addEventListener("pointerdown",m=>{m.button===0&&(m.preventDefault(),o.setPointerCapture(m.pointerId))}),o.addEventListener("pointermove",m=>{o.hasPointerCapture(m.pointerId)&&p(m.clientX-i.getBoundingClientRect().left)}),o.addEventListener("keydown",m=>{["ArrowLeft","ArrowRight"].includes(m.key)&&(m.preventDefault(),p(d.clientWidth+(m.key==="ArrowRight"?24:-24)))})}t.querySelector(".st-pw-close-wardrobe-btn")?.addEventListener("click",()=>{t.classList.add("st-pw-hidden")}),t.querySelectorAll(".st-pw-do-self-update-btn").forEach(i=>{i.addEventListener("click",async d=>{d.stopPropagation(),await Gs()})}),t.querySelectorAll(".st-pw-dismiss-update-btn").forEach(i=>{i.addEventListener("click",d=>{d.stopPropagation(),n.updateDismissedThisSession=!0,j(),r()})}),t.querySelectorAll(".st-pw-manual-check-update-btn").forEach(i=>{i.addEventListener("click",async d=>{d.stopPropagation(),await zs({manual:!0})})}),t.querySelector(".st-pw-refresh-host-btn")?.addEventListener("click",async()=>{await ft(),await ze({manual:!0})}),t.querySelector(".st-pw-modal-create-btn")?.addEventListener("click",()=>{document.querySelector("#create_dummy_persona")?.click()}),t.querySelector(".st-pw-modal-upload-btn")?.addEventListener("click",async()=>{await Ve({targetAvatarId:""})}),t.querySelectorAll(".st-pw-sort-select").forEach(i=>{i.addEventListener("change",d=>{s.sortBy=d.target.value||"default",d.target.blur?.(),M(),j(),r()})}),t.querySelectorAll(".st-pw-view-seg-btn[data-view-mode]").forEach(i=>{i.addEventListener("click",d=>{d.stopPropagation();const p=i.getAttribute("data-view-mode")||"standard";s.viewMode!==p&&(s.viewMode=p,M(),j(),r())})});const l=()=>{const{characterGroups:i,customGroups:d}=Jt(a||tt()),p=zt(d),m=[];for(const w of i)m.push(w.id);for(const w of d)m.push(w.id);for(const w of p)w.kind==="parent"&&m.push(w.sectionId);return m.push("other_chars_archive","multi_char_general","ungrouped"),m};t.querySelectorAll(".st-pw-toggle-samename-btn").forEach(i=>{i.addEventListener("click",d=>{d.stopPropagation(),s.autoGroupSameName=!s.autoGroupSameName,s.autoGroupSameName&&(s.excludedAutoSameNames=[]);const p=document.querySelector("#st_pw_auto_group_samename");p&&(p.checked=!!s.autoGroupSameName),M(),j(),r();const m=_e(a||tt());s.autoGroupSameName?globalThis.toastr?.success?.(m.length>0?`已开启「同名自动成组」：已自动将 ${m.length} 组同名 User 归入对应分组`:"已开启「同名自动成组」（当存在 ≥2 个同名 User 时将自动归为一组）"):globalThis.toastr?.info?.("已关闭「同名自动成组」（已手动保存的自定义分组仍保留）")})});const c=t.querySelector(".st-pw-fold-all-btn");if(c){const i=t.classList.contains("stm-embedded-wardrobe"),d=[...t.querySelectorAll(".st-pw-persona-list .st-pw-folder-toggle")],p=l(),m=d.length?d.some($=>!!$.querySelector(":scope > .fa-chevron-down")):i&&p.some($=>!["other_chars_archive","multi_char_general","ungrouped"].includes($)&&!n.collapsedSections.has($)),w=c.querySelector("span")||c;w.textContent=m?"全部收起":"全部展开",c.disabled=!d.length&&(!i||p.length<=3),!i&&n.searchQuery.trim()&&(c.disabled=!0),c.addEventListener("click",$=>{$.stopPropagation(),i&&n.searchQuery.trim()&&(n.wardrobeSearchFolding=!0);for(const S of p)m?n.collapsedSections.add(S):n.collapsedSections.delete(S);if(yt(),j(),r(),i){const S=t.querySelector(".st-pw-fold-all-btn")?.closest("details");S&&(S.open=!0)}})}t.querySelectorAll(".st-pw-sync-cloud-avatars-btn").forEach(i=>{i.addEventListener("click",async d=>{d.stopPropagation(),await ft(),await ze({manual:!0})})}),t.querySelectorAll(".st-pw-action-menu").forEach(i=>{if(i.classList.contains("st-pw-quiet-menu")){const d=i.querySelector("summary"),p=i.querySelector(".st-pw-action-menu-items");if(p&&typeof p.showPopover=="function"){p.popover="auto",p.addEventListener("toggle",S=>{S.newState==="closed"&&i.open&&(i.open=!1)});const m=window.visualViewport,w=()=>{if(!i.isConnected||!i.open||!p.matches(":popover-open"))return;const S=d.getBoundingClientRect(),x=t.querySelector(".st-pw-wardrobe-dialog").getBoundingClientRect(),I=m?.offsetTop||0,C=I+(m?.height||window.innerHeight),P=Math.max(8,x.left+6),U=Math.min(window.innerWidth-8,x.right-6);p.style.maxWidth=Math.max(100,U-P)+"px";const F=C-S.bottom-10,W=S.top-Math.max(I,x.top)-10,N=F<p.scrollHeight&&W>F;p.style.maxHeight=Math.max(48,N?W:F)+"px";const B=p.getBoundingClientRect();p.style.left=Math.max(P,Math.min(U-B.width,S.right-B.width))+"px",p.style.top=(N?Math.max(I+6,x.top+2,S.top-B.height-4):S.bottom+4)+"px"},$=()=>{m?.removeEventListener("resize",w),m?.removeEventListener("scroll",w),window.removeEventListener("resize",w),t.wardrobePopoverCleanup===$&&(t.wardrobePopoverCleanup=null)};i.addEventListener("toggle",()=>{if(!i.isConnected)return $();if(!i.open)return p.matches(":popover-open")&&p.hidePopover(),$();t.wardrobePopoverCleanup?.(),p.showPopover(),w(),m?.addEventListener("resize",w),m?.addEventListener("scroll",w),window.addEventListener("resize",w),t.wardrobePopoverCleanup=$})}}i.addEventListener("focusout",d=>{d.relatedTarget&&!i.contains(d.relatedTarget)&&(i.open=!1)}),i.addEventListener("click",d=>{d.target.closest("button:not(:disabled)")&&(i.open=!1)}),i.addEventListener("keydown",d=>{d.key!=="Escape"||!i.open||(d.preventDefault(),i.open=!1,i.querySelector("summary")?.focus())})}),t.querySelectorAll(".st-pw-scan-history-btn").forEach(i=>{i.addEventListener("click",async d=>{d.stopPropagation();const p=i.closest("details");p&&(p.open=!1),await va()})});const u=t.querySelector(".st-pw-rename-persona-btn");e&&u&&u.addEventListener("click",async()=>{u.disabled=!0;try{const i=(await ae("重命名人设",e.name))?.trim();if(!i||i===e.name)return;await Ya(e.avatarId,i),aa("success","已重命名人设")}catch(i){aa("error",i instanceof Error?i.message:"人设改名失败，请重试。")}finally{u.disabled=!1,R()}}),t.querySelectorAll(".st-pw-delete-persona-btn").forEach(i=>{i.addEventListener("click",async()=>{const d=i.getAttribute("data-avatar-id");d&&await ka(d)})}),t.querySelectorAll(".st-pw-export-persona-btn").forEach(i=>{i.addEventListener("click",async d=>{d.stopPropagation();const p=i.getAttribute("data-avatar-id")||e?.avatarId||"";p&&await Ye([p])})}),t.querySelectorAll(".st-pw-import-share-pack-btn").forEach(i=>{i.addEventListener("click",d=>{d.stopPropagation(),Es()})}),t.querySelectorAll(".st-pw-right-block-toggle").forEach(i=>{i.addEventListener("click",d=>{d.stopPropagation();const p=i.getAttribute("data-block-id");if(p){if(t.classList.contains("stm-embedded-wardrobe")){const m=n.wardrobeExpandedBlocks??=new Set;m.has(p)?m.delete(p):m.add(p)}else cs(p);r()}})}),t.querySelectorAll(".st-pw-toggle-all-bound-chars").forEach(i=>{i.addEventListener("click",d=>{d.stopPropagation();const p=i.getAttribute("data-avatar-id")||e?.avatarId||"";p&&(n.expandedBoundCharsForAvatar.has(p)?n.expandedBoundCharsForAvatar.delete(p):n.expandedBoundCharsForAvatar.add(p),j(),r())})}),t.querySelectorAll(".st-pw-clear-persona-chars-btn").forEach(i=>{i.addEventListener("click",async d=>{d.stopPropagation();const p=i.getAttribute("data-avatar-id")||e?.avatarId||"";p&&await ys(p)})}),t.querySelectorAll(".st-pw-change-avatar-btn").forEach(i=>{i.addEventListener("click",async d=>{d.stopPropagation();const p=i.getAttribute("data-avatar-id")||e?.avatarId||"";p&&await Ve({targetAvatarId:p})})}),t.querySelector(".st-pw-preview-active-prompt-btn")?.addEventListener("click",async()=>{await Us()});const h=t.querySelector("#st_pw_search_input");let b=!1;const f=i=>{const d=i.selectionStart;At({force:!0});const p=t.querySelector("#st_pw_search_input");p&&(p.focus({preventScroll:!0}),typeof d=="number"&&p.setSelectionRange(d,d))};if(h?.addEventListener("compositionstart",()=>{b=!0}),h?.addEventListener("compositionend",i=>{b=!1,n.searchQuery=i.target.value,f(i.target)}),h?.addEventListener("input",i=>{n.searchQuery=i.target.value,!(b||i.isComposing)&&(n.wardrobeSearchFolding=!1,f(i.target))}),t.querySelectorAll(".st-pw-filter-pill[data-filter], [data-pw-filter-choice]").forEach(i=>{i.addEventListener("click",()=>{n.activeFilter=i.dataset.pwFilterChoice||i.dataset.filter||"all",r()})}),t.querySelectorAll(".st-pw-char-filter-select").forEach(i=>{i.addEventListener("change",d=>{n.activeFilter=d.target.value||"all",d.target.blur?.(),r()})}),t.querySelectorAll(".st-pw-folder-toggle").forEach(i=>{i.addEventListener("click",()=>{const d=i.getAttribute("data-section-id");d&&(n.collapsedSections.has(d)?n.collapsedSections.delete(d):n.collapsedSections.add(d),yt(),r())})}),t.querySelector("#st_pw_create_char_group_select, #st_pw_inline_char_group_select")?.addEventListener("change",i=>{const d=i.target.value;i.target.value="",d&&Ct({mode:"edit_character",targetName:d,preselectedIds:e?[e.avatarId]:[]})}),t.querySelectorAll("[data-pw-bind-char]").forEach(i=>{i.addEventListener("click",()=>{Ct({mode:"edit_character",targetName:i.dataset.pwBindChar,preselectedIds:e?[e.avatarId]:[]})})}),t.querySelectorAll("[data-pw-sort-choice]").forEach(i=>{i.addEventListener("click",()=>{s.sortBy=i.dataset.pwSortChoice||"default",M(),j(),r()})}),t.querySelectorAll(".st-pw-choice-search").forEach(i=>{i.addEventListener("input",()=>{const d=i.value.trim().toLowerCase();i.parentElement.querySelectorAll("button").forEach(p=>{p.hidden=!p.textContent.toLowerCase().includes(d)})})}),t.querySelectorAll(".st-pw-choice").forEach(i=>{i.addEventListener("toggle",()=>{i.open&&i.closest(".st-pw-action-menu-items")?.querySelectorAll(".st-pw-choice[open]").forEach(d=>{d!==i&&(d.open=!1)})})}),t.querySelectorAll(".st-pw-open-batch-char").forEach(i=>{i.addEventListener("click",d=>{d.stopPropagation();const p=i.getAttribute("data-char-name");p&&Ct({mode:"edit_character",targetName:p})})}),t.querySelectorAll(".st-pw-open-batch-group").forEach(i=>{i.addEventListener("click",d=>{d.stopPropagation();const p=i.getAttribute("data-group-name");p&&Ct({mode:"edit_group",targetName:p})})}),t.querySelectorAll(".st-pw-close-batch").forEach(i=>{i.addEventListener("click",()=>{n.batchAssignTarget=null,r()})}),t.querySelectorAll(".st-pw-batch-check").forEach(i=>{i.addEventListener("change",d=>{const p=d.target.getAttribute("data-target-type"),m=d.target.getAttribute("data-target-name"),w=d.target.getAttribute("data-avatar-id");if(!(!m||!w)){if(p==="character")d.target.checked?Tt(w,m):Qt(w,m);else if(p==="group"){const $=ot(w);d.target.checked?Gt($,m):re($,m),M(),r()}}})}),t.querySelector(".st-pw-add-group-btn, .st-pw-inline-add-group-btn")?.addEventListener("click",()=>{Ct({mode:"create_group"})}),t.querySelectorAll(".st-pw-add-subgroup-btn").forEach(i=>{i.addEventListener("click",d=>{d.stopPropagation();const p=i.getAttribute("data-parent-name")||"";Ct({mode:"create_group",presetParent:p})})}),t.querySelectorAll(".st-pw-move-parent-group-btn").forEach(i=>{i.addEventListener("click",d=>{d.stopPropagation();const p=i.getAttribute("data-parent-name"),m=i.getAttribute("data-move-dir");p&&m&&fa(p,d.shiftKey&&m==="up"?"top":m)})}),t.querySelectorAll(".st-pw-rename-parent-group-btn").forEach(i=>{i.addEventListener("click",d=>{d.stopPropagation();const p=i.getAttribute("data-parent-name");p&&qs(p)})}),t.querySelectorAll(".st-pw-delete-parent-group-btn").forEach(i=>{i.addEventListener("click",async d=>{d.stopPropagation();const p=i.getAttribute("data-parent-name");if(!p||!await St(`删除大类文件夹「${p}」`,`将移除「${p}」及其下属全部子分组，组内 User 本身不会被删除（所属的其他分组不受影响）。`))return;const m=w=>st(w).parent===p;s.groups=(s.groups||[]).filter(w=>!m(w));for(const w of Object.values(s.profiles)){if(!w)continue;const $=nt(w);$.some(m)&&Wt(w,$.filter(S=>!m(S)))}(n.activeFilter===`gparent:${p}`||n.activeFilter===`group:${p}`||n.activeFilter.startsWith(`group:${p}/`))&&(n.activeFilter="all"),j(),M(),r()})}),t.querySelectorAll(".st-pw-move-group-btn").forEach(i=>{i.addEventListener("click",d=>{d.stopPropagation();const p=i.getAttribute("data-group-name"),m=i.getAttribute("data-move-dir");p&&m&&ds(p,d.shiftKey&&m==="up"?"top":m)})}),t.querySelectorAll(".st-pw-rename-group-btn").forEach(i=>{i.addEventListener("click",d=>{d.stopPropagation();const p=i.getAttribute("data-group-name");p&&Ct({mode:"edit_group_meta",targetName:p})})}),t.querySelectorAll(".st-pw-delete-group-btn").forEach(i=>{i.addEventListener("click",async d=>{d.stopPropagation();const p=i.getAttribute("data-group-name");if(p&&await St(`删除自定义分组「${p}」`,"组内 User 本身不会被删除，仅从该分组移出（其他所属分组不受影响）。")){s.groups=s.groups.filter(m=>m!==p);for(const m of Object.values(s.profiles))m&&re(m,p);if(s.autoGroupSameName){Array.isArray(s.excludedAutoSameNames)||(s.excludedAutoSameNames=[]);const m=st(p);for(const w of[p.toLowerCase(),(m.child||m.fullName).toLowerCase()])w&&!s.excludedAutoSameNames.includes(w)&&s.excludedAutoSameNames.push(w)}n.activeFilter===`group:${p}`&&(n.activeFilter="all"),j(),M(),r()}})}),t.querySelectorAll(".st-pw-toggle-multi-btn").forEach(i=>{i.addEventListener("click",d=>{d.stopPropagation(),n.multiSelectMode=!n.multiSelectMode,n.multiSelectMode||(n.multiSelectedIds.clear(),n.lastMultiClickedAvatarId=""),j(),r()})}),t.querySelectorAll(".st-pw-multi-exit").forEach(i=>{i.addEventListener("click",d=>{d.stopPropagation(),n.multiSelectMode=!1,n.multiSelectedIds.clear(),n.lastMultiClickedAvatarId="",j(),r()})}),t.querySelectorAll(".st-pw-multi-select-visible").forEach(i=>{i.addEventListener("click",d=>{d.stopPropagation(),t.querySelectorAll(".st-pw-persona-list .st-pw-persona-item[data-avatar-id]").forEach(p=>{const m=p.getAttribute("data-avatar-id");m&&n.multiSelectedIds.add(m)}),de()})}),t.querySelectorAll(".st-pw-multi-invert-visible").forEach(i=>{i.addEventListener("click",d=>{d.stopPropagation();const p=new Set;t.querySelectorAll(".st-pw-persona-list .st-pw-persona-item[data-avatar-id]").forEach(m=>{const w=m.getAttribute("data-avatar-id");!w||p.has(w)||(p.add(w),n.multiSelectedIds.has(w)?n.multiSelectedIds.delete(w):n.multiSelectedIds.add(w))}),de()})}),t.querySelectorAll(".st-pw-multi-clear").forEach(i=>{i.addEventListener("click",d=>{d.stopPropagation(),n.multiSelectedIds.clear(),n.lastMultiClickedAvatarId="",de()})}),t.querySelectorAll(".st-pw-multi-select-section").forEach(i=>{i.addEventListener("click",d=>{d.stopPropagation();const p=i.closest(".st-pw-folder-section");if(!p)return;const m=Array.from(p.querySelectorAll(".st-pw-persona-item[data-avatar-id]")).map($=>$.getAttribute("data-avatar-id")).filter(Boolean);if(m.length===0)return;const w=m.every($=>n.multiSelectedIds.has($));for(const $ of m)w?n.multiSelectedIds.delete($):n.multiSelectedIds.add($);de()})}),t.querySelectorAll(".st-pw-multi-group-select").forEach(i=>{i.addEventListener("change",async d=>{const p=d.target.value;d.target.value="",d.target.blur?.(),p&&await gs(p)})}),t.querySelectorAll(".st-pw-multi-char-select").forEach(i=>{i.addEventListener("change",async d=>{const p=d.target.value;d.target.value="",d.target.blur?.(),p&&await vs(p)})}),t.querySelectorAll(".st-pw-multi-book-select").forEach(i=>{i.addEventListener("change",async d=>{const p=d.target.value;d.target.value="",d.target.blur?.(),p&&await $s(p)})}),t.querySelectorAll(".st-pw-multi-fav-on").forEach(i=>{i.addEventListener("click",d=>{d.stopPropagation(),Sa(!0)})}),t.querySelectorAll(".st-pw-multi-fav-off").forEach(i=>{i.addEventListener("click",d=>{d.stopPropagation(),Sa(!1)})}),t.querySelectorAll(".st-pw-multi-export").forEach(i=>{i.addEventListener("click",async d=>{d.stopPropagation();const p=Yt();p.length>0&&await Ye(p)})}),t.querySelectorAll(".st-pw-multi-delete").forEach(i=>{i.addEventListener("click",async d=>{d.stopPropagation(),await ka()})}),t.querySelectorAll(".st-pw-persona-item").forEach(i=>{i.addEventListener("click",d=>{if(d.target.closest(".st-pw-fav-btn")||d.target.closest(".st-pw-use-persona-btn"))return;const p=i.getAttribute("data-avatar-id");if(p){if(n.multiSelectMode){const m=!n.multiSelectedIds.has(p);if(d.shiftKey&&n.lastMultiClickedAvatarId&&n.lastMultiClickedAvatarId!==p){const w=Array.from(t.querySelectorAll(".st-pw-persona-list .st-pw-persona-item[data-avatar-id]")),$=w.findIndex(x=>x.getAttribute("data-avatar-id")===n.lastMultiClickedAvatarId),S=w.findIndex(x=>x.getAttribute("data-avatar-id")===p);if($!==-1&&S!==-1){const[x,I]=$<S?[$,S]:[S,$];for(let C=x;C<=I;C++){const P=w[C].getAttribute("data-avatar-id");P&&(m?n.multiSelectedIds.add(P):n.multiSelectedIds.delete(P))}}}m?n.multiSelectedIds.add(p):n.multiSelectedIds.delete(p),n.lastMultiClickedAvatarId=p,de();return}if(t.id==="stm_pw_wardrobe_modal"){if(t.classList.contains("stm-embedded-wardrobe")){n.wardrobeDetailPage=!0,n.wardrobeListRow=p,n.wardrobeListScrollers=[];for(let w=t.parentElement;w&&w!==document.body;w=w.parentElement)/(auto|scroll)/.test(getComputedStyle(w).overflowY)&&n.wardrobeListScrollers.push([w,w.scrollTop])}n.selectedAvatarId=p,n.expandedTraitIdx=null,n.savedModalDetailScrollTop=0,t.querySelector(".st-pw-detail-pane")&&(t.querySelector(".st-pw-detail-pane").scrollTop=0),At({force:!0});const m=t.querySelector(".st-pw-detail-back");m?.getClientRects().length&&(n.wardrobeListScrollers.forEach(([w])=>{w.scrollTop=0}),m.focus({preventScroll:!0}))}}})}),t.querySelectorAll(".st-pw-fav-btn").forEach(i=>{i.addEventListener("click",d=>{d.stopPropagation();const p=i.getAttribute("data-avatar-id");if(!p)return;const m=ot(p);m.favorite=!m.favorite,M(),r()})}),t.querySelectorAll(".st-pw-use-persona-btn, .st-pw-detail-switch-btn").forEach(i=>{i.addEventListener("click",async d=>{d.stopPropagation();const p=i.getAttribute("data-avatar-id");p&&(n.selectedAvatarId=p,await pe(p))})}),t.querySelectorAll(".st-pw-act-jump-book").forEach(i=>{i.addEventListener("click",()=>{const d=i.getAttribute("data-book");Ae(d,{fromWardrobeModal:!0})})}),t.querySelectorAll(".st-pw-act-popup-book").forEach(i=>{i.addEventListener("click",()=>{const d=i.getAttribute("data-book");Is(d)})}),!e)return;const g=e.meta;t.querySelector("#st_pw_detail_group")?.addEventListener("change",async i=>{const d=i.target,p=d.value;if(d.value="",!!p){if(p==="__new__"){Ct({mode:"create_group",preselectedIds:[e.avatarId]});return}else if(p==="__clear_all__")Wt(g,[]);else{const m=p.replace(/^add:/,"").trim();if(!m)return;s.groups.includes(m)||s.groups.push(m),Gt(g,m)}j(),M(),r()}}),t.querySelectorAll(".st-pw-group-chip-remove").forEach(i=>{i.addEventListener("click",d=>{d.stopPropagation();const p=i.getAttribute("data-group");p&&(re(g,p),j(),M(),r())})}),t.querySelectorAll(".st-pw-group-chip-jump").forEach(i=>{i.addEventListener("click",()=>{const d=i.getAttribute("data-group");d&&(n.activeFilter=`group:${d}`,n.collapsedSections.delete(`group:${d}`),yt(),r())})}),t.querySelector("#st_pw_detail_tags")?.addEventListener("change",i=>{g.tags=i.target.value.split(/[,，]/).map(d=>d.trim()).filter(Boolean),M(),r()}),t.querySelector("#st_pw_bind_current_char_btn")?.addEventListener("click",async i=>{const d=i.currentTarget.getAttribute("data-char");d&&await Tt(e.avatarId,d)}),t.querySelector("#st_pw_bind_char_select")?.addEventListener("change",async i=>{const d=i.target;let p=d.value;p&&(p==="__custom__"&&(p=await ae("手动输入角色卡名称","",{placeholder:"输入要绑定的角色卡名称…"})||""),p.trim()?await Tt(e.avatarId,p.trim()):d.value="")}),t.querySelectorAll(".st-pw-chip-remove").forEach(i=>{i.addEventListener("click",()=>{const d=i.getAttribute("data-char");d&&Qt(e.avatarId,d)})}),t.querySelectorAll(".st-pw-char-chip-jump").forEach(i=>{i.addEventListener("click",()=>{const d=i.getAttribute("data-char");d&&(n.activeFilter=`char:${d}`,r())})}),t.querySelector("#st_pw_primary_book_select")?.addEventListener("change",i=>{const d=i.target.value;Se(e.avatarId,{lorebook:d})}),t.querySelector("#st_pw_add_extra_book_btn")?.addEventListener("click",()=>{const i=t.querySelector("#st_pw_add_extra_book_select")?.value?.trim();i&&(g.extraWorldbooks.some(d=>d.name===i)||(g.extraWorldbooks.push({name:i,enabled:!0}),M(),r()))}),t.querySelectorAll(".st-pw-toggle-extra-book").forEach(i=>{i.addEventListener("change",d=>{const p=Number(d.target.getAttribute("data-idx"));g.extraWorldbooks[p]&&(g.extraWorldbooks[p].enabled=d.target.checked,M(),r())})}),t.querySelectorAll(".st-pw-remove-extra-book").forEach(i=>{i.addEventListener("click",()=>{const d=Number(i.getAttribute("data-idx"));g.extraWorldbooks.splice(d,1),M(),r()})}),t.querySelector("#st_pw_add_trait_btn")?.addEventListener("click",()=>{g.traits.push({id:`trait_${Date.now()}`,title:`设定 #${g.traits.length+1}`,content:"",enabled:!0,triggerMode:"always",keywords:""}),n.expandedTraitIdx=g.traits.length-1,M(),r()}),t.querySelectorAll(".st-pw-trait-enable").forEach(i=>{i.addEventListener("change",d=>{const p=Number(d.target.getAttribute("data-idx"));g.traits[p]&&(g.traits[p].enabled=d.target.checked,M(),r())})}),t.querySelectorAll(".st-pw-trait-toggle-mode").forEach(i=>{i.addEventListener("click",()=>{const d=Number(i.getAttribute("data-idx"));g.traits[d]&&(g.traits[d].triggerMode=g.traits[d].triggerMode==="keyword"?"always":"keyword",n.expandedTraitIdx=d,M(),r())})}),t.querySelectorAll(".st-pw-trait-expand").forEach(i=>{i.addEventListener("click",()=>{const d=Number(i.getAttribute("data-idx"));n.expandedTraitIdx=n.expandedTraitIdx===d?null:d,r()})}),t.querySelectorAll(".st-pw-trait-title").forEach(i=>{i.addEventListener("change",d=>{const p=Number(d.target.getAttribute("data-idx"));g.traits[p]&&(g.traits[p].title=d.target.value.trim(),M(),r())})}),t.querySelectorAll(".st-pw-trait-keywords").forEach(i=>{i.addEventListener("change",d=>{const p=Number(d.target.getAttribute("data-idx"));g.traits[p]&&(g.traits[p].keywords=d.target.value,M())})}),t.querySelectorAll(".st-pw-trait-content").forEach(i=>{i.addEventListener("change",d=>{const p=Number(d.target.getAttribute("data-idx"));g.traits[p]&&(g.traits[p].content=d.target.value,M())})}),t.querySelectorAll(".st-pw-trait-delete").forEach(i=>{i.addEventListener("click",()=>{const d=Number(i.getAttribute("data-idx"));g.traits.splice(d,1),n.expandedTraitIdx===d&&(n.expandedTraitIdx=null),M(),r()})});const _=t.querySelector(".st-pw-profile-editor"),v=t.querySelector("#st_pw_base_description"),k=t.querySelector("#st_pw_private_note");if(_&&v&&k){const i=()=>{n.wardrobeDraft={id:e.avatarId,noteTab:v.hidden,desc:v.value,note:k.value}};_.querySelectorAll("[data-st-pw-editor-tab]").forEach(d=>{d.addEventListener("click",()=>{const p=d.dataset.stPwEditorTab==="note";v.hidden=p,k.hidden=!p,_.querySelectorAll("[data-st-pw-editor-tab]").forEach(m=>{m.setAttribute("aria-pressed",String(m===d))}),i()})}),v.addEventListener("input",i),k.addEventListener("input",i)}t.querySelector("#st_pw_save_base_desc_btn")?.addEventListener("click",async i=>{const d=t.querySelector("#st_pw_base_description")?.value??"",p=t.querySelector("#st_pw_private_note")?.value??"",m=i.currentTarget;m.disabled=!0;try{if(!await Se(e.avatarId,{description:d})){globalThis.toastr?.error?.("人设描述未保存，请重试");return}g.note=p,M(),globalThis.toastr?.success?.("已保存")}finally{m.disabled=!1}}),_||t.querySelector("#st_pw_private_note")?.addEventListener("change",i=>{g.note=i.target.value,M()}),t.querySelector(".st-pw-save-preset-btn")?.addEventListener("click",async()=>{const i=`状态 #${(g.presets?.length||0)+1}`,d=await ae("保存状态快照预设",i,{subtitle:"例如：日常态 / 战斗态 / IF线"});if(!d||!d.trim())return;const p=await Aa(e,d.trim());p&&(g.presets.push(p),g.activePresetId=p.id,M(),r(),globalThis.toastr?.success?.(`已保存状态快照「${p.name}」`))}),t.querySelector(".st-pw-clone-variant-btn")?.addEventListener("click",async()=>{await Qe(e)}),t.querySelectorAll(".st-pw-apply-preset-btn").forEach(i=>{i.addEventListener("click",async d=>{d.stopPropagation();const p=i.getAttribute("data-preset-id");p&&await ke(e,p)})}),t.querySelectorAll(".st-pw-overwrite-preset-btn").forEach(i=>{i.addEventListener("click",async d=>{d.stopPropagation();const p=i.getAttribute("data-preset-id"),m=g.presets.findIndex(S=>S.id===p);if(m===-1)return;const w=g.presets[m],$=await Aa(e,w.name,w.id);$&&(g.presets[m]=$,g.activePresetId=$.id,M(),r(),globalThis.toastr?.success?.(`已用当前状态更新快照「${$.name}」`))})}),t.querySelectorAll(".st-pw-preset-to-variant-btn").forEach(i=>{i.addEventListener("click",async d=>{d.stopPropagation();const p=i.getAttribute("data-preset-id"),m=g.presets.find(w=>w.id===p);m&&await Qe(e,{fromPreset:m})})}),t.querySelectorAll(".st-pw-delete-preset-btn").forEach(i=>{i.addEventListener("click",async d=>{d.stopPropagation();const p=i.getAttribute("data-preset-id"),m=g.presets.find(w=>w.id===p);m&&await St("删除状态快照",`确定删除状态快照「${m.name}」吗？`)&&(g.presets=g.presets.filter(w=>w.id!==p),g.activePresetId===p&&(g.activePresetId=""),M(),r())})}),t.querySelectorAll(".st-pw-toggle-stats-detail-btn").forEach(i=>{i.addEventListener("click",d=>{d.stopPropagation(),n.showStatsDetail=!n.showStatsDetail,r()})}),t.querySelectorAll(".st-pw-reset-user-stats-btn").forEach(i=>{i.addEventListener("click",async d=>{d.stopPropagation(),await St("清空使用统计记录",`确定清空「${e.name}」的使用统计记录吗？`)&&(g.usageStats={chats:{},extraLiveMs:0},M(),r())})})}async function Us(){const t=tt().find(o=>o.isActive);let e=[];try{e=Q().chat||[]}catch{}const{blocks:a,summary:s}=await La(e);let r=document.querySelector("#st_pw_preview_modal");r||(r=document.createElement("div"),r.id="st_pw_preview_modal",r.className="st-pw-modal-backdrop",document.body.appendChild(r)),Ht(r),r.classList.remove("st-pw-hidden"),r.innerHTML=`
    <div class="st-pw-wb-dialog" role="dialog" aria-modal="true">
      <div class="st-pw-modal-header">
        <div class="st-pw-header-left">
          <span class="st-pw-modal-title">当前生效预览：${L(t?.name||"无")}</span>
        </div>
        <div class="st-pw-modal-header-actions">
          <button type="button" class="menu_button st-pw-mini-btn st-pw-close-preview-btn" title="关闭"><i class="fa-solid fa-xmark"></i> 关闭</button>
        </div>
      </div>
      <div class="st-pw-wb-body">
        <div class="st-pw-block">
          <div class="st-pw-block-title">原生人设描述</div>
          <pre class="st-pw-code-preview">${L(t?.description||"（空）")}</pre>
        </div>
        <div class="st-pw-block">
          <div class="st-pw-block-title">主绑定世界书</div>
          <div>${t?.lorebook?L(t.lorebook):"未绑定"}</div>
        </div>
        <div class="st-pw-block">
          <div class="st-pw-block-title">本轮命中的附加书与随身设定 (${s.length})</div>
          ${s.length===0?'<div class="st-pw-muted">无额外命中项</div>':`
                <ul class="st-pw-hit-list">
                  ${s.map(o=>`<li><strong>${L(o.book?`[${o.book}] ${o.title}`:o.title)}</strong> <span class="st-pw-muted">(${L(o.reason)})</span></li>`).join("")}
                </ul>
                <pre class="st-pw-code-preview">${L(a.join(`

`))}</pre>
              `}
        </div>
      </div>
    </div>
  `,r.querySelector(".st-pw-close-preview-btn")?.addEventListener("click",()=>{r.classList.add("st-pw-hidden")})}function Da(t,e,a,s,r,o,l=!1){const c=Y().sortBy||"default";let u=n.activeFilter;const h=l?{global:m=>!m.isLukerCharacterOnly,dedicated:m=>m.isLukerCharacterOnly,fav:m=>m.meta.favorite,chatted:m=>{const w=Lt(m.avatarId);return w.chatCount>0||w.durationMs>0}}[u]:null;if(h){t=t.filter(h);const m=new Set(t.map(S=>S.avatarId)),w=S=>m.has(S.avatarId),$=S=>S.map(x=>({...x,members:x.members.filter(w)})).filter(x=>x.members.length);a=$(a),s=$(s),r=r.filter(w),u="all"}const b=!o||l&&n.wardrobeSearchFolding;if(u==="fav"){const m=lt(t.filter(w=>w.meta.favorite&&mt(w,o)),c);return m.length?`<div class="st-pw-flat-list-body">${m.map(w=>kt(w,e)).join("")}</div>`:'<div class="st-pw-empty-state">暂无收藏的 User</div>'}if(u==="global"){const m=lt(t.filter(w=>!w.isLukerCharacterOnly&&mt(w,o)),c);return m.length?`<div class="st-pw-flat-list-body">${m.map(w=>kt(w,e)).join("")}</div>`:'<div class="st-pw-empty-state">无匹配的全局人设</div>'}if(u==="dedicated"){const m=lt(t.filter(w=>w.isLukerCharacterOnly&&mt(w,o)),c);return m.length?`<div class="st-pw-flat-list-body">${m.map(w=>kt(w,e)).join("")}</div>`:'<div class="st-pw-empty-state">无匹配的卡内专属人设</div>'}if(u==="chatted"){const m=lt(t.filter(w=>{const $=Lt(w.avatarId);return($.chatCount>0||$.durationMs>0)&&mt(w,o)}),c);return m.length?`<div class="st-pw-flat-list-body">${m.map(w=>kt(w,e)).join("")}</div>`:'<div class="st-pw-empty-state">暂无有聊天记录的 User，可在左侧列表工具点「扫描统计」回溯</div>'}const f=[],g=new Map;for(const m of a)if(!m.isCurrentChar&&m.members.length===1){const w=m.members[0].avatarId;g.set(w,(g.get(w)||0)+1)}const _=new Map,v=(m,{isNested:w=!1}={})=>{const $=n.batchAssignTarget?.type==="character"&&n.batchAssignTarget?.name.toLowerCase()===m.name.toLowerCase(),S=lt(m.members.filter(I=>mt(I,o)),c);if(o&&S.length===0)return"";const x=b&&n.collapsedSections.has(m.id);return`
      <div class="st-pw-folder-section ${w?"st-pw-subfolder-section":""}" data-section-id="${y(m.id)}">
        <div class="st-pw-folder-header">
          <div class="st-pw-folder-title-wrap st-pw-folder-toggle" data-section-id="${y(m.id)}">
            <i class="fa-solid fa-chevron-${x?"right":"down"} st-pw-folder-arrow"></i>
            ${m.avatarUrl?`<img class="st-pw-folder-char-avatar" src="${y(m.avatarUrl)}" loading="lazy" decoding="async" alt="" onerror="this.style.display='none'" />`:'<i class="fa-solid fa-user-tag st-pw-folder-icon"></i>'}
            <span class="st-pw-folder-name" title="${y(m.name)}">${L(m.name)}</span>
            <span class="st-pw-folder-count">${m.members.length}</span>
            ${m.isCurrentChar?'<span class="st-pw-tiny-tag">当前角色</span>':""}
          </div>
          <div class="st-pw-folder-actions">
            ${n.multiSelectMode&&!x&&S.length>0?'<button type="button" class="st-pw-link-btn st-pw-multi-select-section" title="全选或取消本组所有可见人设">全选本组</button>':""}
            <button type="button" class="st-pw-icon-btn st-pw-open-batch-char" data-char-name="${y(m.name)}" title="勾选/管理绑定到此角色下的多个 User">
              <i class="fa-solid fa-user-plus"></i>
            </button>
          </div>
        </div>
        ${$?Na("character",m.name,t):""}
        ${x?"":`<div class="st-pw-folder-body">${S.length?S.map(I=>kt(I,e)).join(""):'<div class="st-pw-muted-hint">无匹配项</div>'}</div>`}
      </div>
    `},k=[],i=new Set;let d=0;for(const m of a){if(u!=="all"&&u!==m.id)continue;if(u===m.id||m.isCurrentChar){const $=v(m,{isNested:!1});$&&f.push($);continue}if(!(n.batchAssignTarget?.type==="character"&&n.batchAssignTarget?.name.toLowerCase()===m.name.toLowerCase())&&m.members.length===1&&(g.get(m.members[0].avatarId)||0)>=3){const $=m.members[0];_.set($.avatarId,$);continue}const w=v(m,{isNested:!0});if(w){k.push(w),d++;for(const $ of m.members)i.add($.avatarId)}}if(u==="all"&&_.size>0){const m=lt([..._.values()].filter(w=>nt(w.meta).length===0&&mt(w,o)),c);if(m.length>0){const w=b&&n.collapsedSections.has("multi_char_general");for(const $ of m)i.add($.avatarId);d++,k.push(`
        <div class="st-pw-folder-section st-pw-subfolder-section" data-section-id="multi_char_general">
          <div class="st-pw-folder-header">
            <div class="st-pw-folder-title-wrap st-pw-folder-toggle" data-section-id="multi_char_general">
              <i class="fa-solid fa-chevron-${w?"right":"down"} st-pw-folder-arrow"></i>
              <i class="fa-solid fa-users-gear st-pw-folder-icon"></i>
              <span class="st-pw-folder-name">多角色通用绑定</span>
              <span class="st-pw-folder-count">${m.length}</span>
            </div>
            ${n.multiSelectMode&&!w&&m.length>0?'<div class="st-pw-folder-actions"><button type="button" class="st-pw-link-btn st-pw-multi-select-section">全选本组</button></div>':""}
          </div>
          ${w?"":`<div class="st-pw-folder-body">${m.map($=>kt($,e)).join("")}</div>`}
        </div>
      `)}}if(u==="all"&&k.length>0){const m=b&&n.collapsedSections.has("other_chars_archive");f.push(`
      <div class="st-pw-folder-section st-pw-parent-folder-section st-pw-char-archive-section" data-section-id="other_chars_archive">
        <div class="st-pw-folder-header">
          <div class="st-pw-folder-title-wrap st-pw-folder-toggle" data-section-id="other_chars_archive">
            <i class="fa-solid fa-chevron-${m?"right":"down"} st-pw-folder-arrow"></i>
            <i class="fa-solid fa-masks-theater st-pw-folder-icon"></i>
            <span class="st-pw-folder-name">其他角色绑定</span>
            <span class="st-pw-folder-count">${i.size}</span>
            <span class="st-pw-tiny-tag">${d}组</span>
          </div>
        </div>
        ${m?"":`<div class="st-pw-subfolders-wrap">${k.join("")}</div>`}
      </div>
    `)}const p=(m,{displayTitle:w=m.name,isSubfolder:$=!1,idx:S=0,total:x=1,allowReorder:I=!1}={})=>{const C=lt(m.members.filter(F=>mt(F,o)),c);if(o&&C.length===0)return"";const P=b&&n.collapsedSections.has(m.id),U=n.batchAssignTarget?.type==="group"&&n.batchAssignTarget?.name===m.name;return`
      <div class="st-pw-folder-section ${$?"st-pw-subfolder-section":""}" data-section-id="${y(m.id)}">
        <div class="st-pw-folder-header">
          <div class="st-pw-folder-title-wrap st-pw-folder-toggle" data-section-id="${y(m.id)}">
            <i class="fa-solid fa-chevron-${P?"right":"down"} st-pw-folder-arrow"></i>
            <i class="fa-${m.isSameNameGroup?"solid fa-user-group":$?"solid fa-folder-tree":"regular fa-folder"} st-pw-folder-icon"></i>
            <span class="st-pw-folder-name" title="${y(w)}">${L(w)}</span>
            <span class="st-pw-folder-count">${m.members.length}</span>
            ${m.isSameNameGroup?'<span class="st-pw-tiny-tag st-pw-samename-tag" title="同名 User 自动聚合分组">同名</span>':""}
          </div>
          <div class="st-pw-folder-actions">
            ${n.multiSelectMode&&!P&&C.length>0?'<button type="button" class="st-pw-link-btn st-pw-multi-select-section" title="全选或取消本组所有可见人设">全选本组</button>':""}
            ${l?me("分组操作："+w,`
              <button type="button" class="st-pw-open-reorder" data-order-parent="${y($?st(m.name).parent:"")}"><i aria-hidden="true" class="fa-solid fa-arrows-up-down"></i><span>调整分组顺序</span></button>
              <button type="button" class="st-pw-move-group-btn" data-group-name="${y(m.name)}" data-move-dir="top"><i aria-hidden="true" class="fa-solid fa-angles-up"></i><span>置顶此分组</span></button>
              <button type="button" class="st-pw-open-batch-group" data-group-name="${y(m.name)}"><i aria-hidden="true" class="fa-solid fa-user-plus"></i><span>添加成员</span></button>
              <button type="button" class="st-pw-rename-group-btn" data-group-name="${y(m.name)}"><i aria-hidden="true" class="fa-solid fa-pen"></i><span>重命名</span></button>
              <button type="button" class="st-pw-delete-group-btn st-pw-danger" data-group-name="${y(m.name)}"><i aria-hidden="true" class="fa-solid fa-trash-can"></i><span>删除分组</span></button>`):`
            ${I&&S>1?`<button type="button" class="st-pw-icon-btn st-pw-move-group-btn" data-group-name="${y(m.name)}" data-move-dir="top" title="置顶此分组"><i class="fa-solid fa-angles-up"></i></button>`:""}
            ${I&&S>0?`<button type="button" class="st-pw-icon-btn st-pw-move-group-btn" data-group-name="${y(m.name)}" data-move-dir="up" title="上移分组"><i class="fa-solid fa-arrow-up"></i></button>`:""}
            ${I&&S<x-1?`<button type="button" class="st-pw-icon-btn st-pw-move-group-btn" data-group-name="${y(m.name)}" data-move-dir="down" title="下移分组"><i class="fa-solid fa-arrow-down"></i></button>`:""}
            <button type="button" class="st-pw-icon-btn st-pw-open-batch-group" data-group-name="${y(m.name)}" title="编辑分组（可设上级大类、改名、批量增减组员）">
              <i class="fa-solid fa-user-plus"></i>
            </button>
            <button type="button" class="st-pw-icon-btn st-pw-rename-group-btn" data-group-name="${y(m.name)}" title="编辑分组名称与所属上级大类">
              <i class="fa-solid fa-pen"></i>
            </button>
            <button type="button" class="st-pw-icon-btn st-pw-delete-group-btn" data-group-name="${y(m.name)}" title="删除分组">
              <i class="fa-solid fa-trash-can"></i>
            </button>`}
          </div>
        </div>
        ${U?Na("group",m.name,t):""}
        ${P?"":`<div class="st-pw-folder-body">${C.length?C.map(F=>kt(F,e,{currentGroupName:m.name})).join(""):`<div class="st-pw-muted-hint">组内暂无 User，${l?"在分组菜单里添加成员":"点右上角小人图标可批量勾选加入"}</div>`}</div>`}
      </div>
    `};if(u.startsWith("group:")){const m=s.find(w=>w.id===u);if(m){const w=p(m,{displayTitle:m.name,isSubfolder:!1,allowReorder:!1});w&&f.push(w)}}else if(u==="all"||u.startsWith("gparent:")){const m=zt(s),w=u==="all"&&m.length>1;for(let $=0;$<m.length;$++){const S=m[$];if(u.startsWith("gparent:")&&u!==S.sectionId)continue;if(S.kind==="leaf"){const U=p(S.group,{displayTitle:S.group.name,isSubfolder:!1,idx:$,total:m.length,allowReorder:w});U&&f.push(U);continue}const x=S.directGroup?lt(S.directGroup.members.filter(U=>mt(U,o)),c):[],I=[],C=S.children.length>1;for(let U=0;U<S.children.length;U++){const F=S.children[U],W=p(F.group,{displayTitle:F.childName,isSubfolder:!0,idx:U,total:S.children.length,allowReorder:C});W&&I.push(W)}if(o&&x.length===0&&I.length===0)continue;const P=b&&(l||u!==S.sectionId)&&n.collapsedSections.has(S.sectionId);f.push(`
        <div class="st-pw-folder-section st-pw-parent-folder-section" data-section-id="${y(S.sectionId)}">
          <div class="st-pw-folder-header st-pw-parent-folder-header">
            <div class="st-pw-folder-title-wrap st-pw-folder-toggle" data-section-id="${y(S.sectionId)}">
              <i class="fa-solid fa-chevron-${P?"right":"down"} st-pw-folder-arrow"></i>
              <i class="fa-solid fa-folder${P?"":"-open"} st-pw-folder-icon"></i>
              <span class="st-pw-folder-name">${L(S.parentName)}</span>
              <span class="st-pw-folder-count">${S.uniqueCount}</span>
              <span class="st-pw-tiny-tag">${S.children.length}子组</span>
            </div>
            <div class="st-pw-folder-actions">
              ${l?me("分组操作："+S.parentName,`
                <button type="button" class="st-pw-open-reorder"><i aria-hidden="true" class="fa-solid fa-arrows-up-down"></i><span>调整分组顺序</span></button>
                <button type="button" class="st-pw-open-reorder" data-order-parent="${y(S.parentName)}"><i aria-hidden="true" class="fa-solid fa-list-ol"></i><span>调整子组顺序</span></button>
                <button type="button" class="st-pw-move-parent-group-btn" data-parent-name="${y(S.parentName)}" data-move-dir="top"><i aria-hidden="true" class="fa-solid fa-angles-up"></i><span>置顶此大类</span></button>
                <button type="button" class="st-pw-add-subgroup-btn" data-parent-name="${y(S.parentName)}"><i aria-hidden="true" class="fa-solid fa-folder-plus"></i><span>新建子组</span></button>
                <button type="button" class="st-pw-rename-parent-group-btn" data-parent-name="${y(S.parentName)}"><i aria-hidden="true" class="fa-solid fa-pen"></i><span>编辑大类</span></button>
                <button type="button" class="st-pw-delete-parent-group-btn st-pw-danger" data-parent-name="${y(S.parentName)}"><i aria-hidden="true" class="fa-solid fa-trash-can"></i><span>删除大类</span></button>`):`
              ${w&&$>1?`<button type="button" class="st-pw-icon-btn st-pw-move-parent-group-btn" data-parent-name="${y(S.parentName)}" data-move-dir="top" title="置顶此大类"><i class="fa-solid fa-angles-up"></i></button>`:""}
              ${w&&$>0?`<button type="button" class="st-pw-icon-btn st-pw-move-parent-group-btn" data-parent-name="${y(S.parentName)}" data-move-dir="up" title="上移大类"><i class="fa-solid fa-arrow-up"></i></button>`:""}
              ${w&&$<m.length-1?`<button type="button" class="st-pw-icon-btn st-pw-move-parent-group-btn" data-parent-name="${y(S.parentName)}" data-move-dir="down" title="下移大类"><i class="fa-solid fa-arrow-down"></i></button>`:""}
              <button type="button" class="st-pw-icon-btn st-pw-add-subgroup-btn" data-parent-name="${y(S.parentName)}" title="在「${y(S.parentName)}」下新建子分组">
                <i class="fa-solid fa-folder-plus"></i>
              </button>
              <button type="button" class="st-pw-icon-btn st-pw-rename-parent-group-btn" data-parent-name="${y(S.parentName)}" title="编辑大类「${y(S.parentName)}」（改名 / 批量勾选已有分组并入或移出）">
                <i class="fa-solid fa-pen"></i>
              </button>
              <button type="button" class="st-pw-icon-btn st-pw-delete-parent-group-btn" data-parent-name="${y(S.parentName)}" title="删除大类「${y(S.parentName)}」及其子分组">
                <i class="fa-solid fa-trash-can"></i>
              </button>`}
            </div>
          </div>
          ${P?"":`
                ${x.length>0?`<div class="st-pw-folder-body">${x.map(U=>kt(U,e,{currentGroupName:S.parentName})).join("")}</div>`:""}
                <div class="st-pw-subfolders-wrap">${I.join("")}</div>
              `}
        </div>
      `)}}if(u==="all"||u==="ungrouped"){const m=lt(r.filter(w=>mt(w,o)),c);if(a.length===0&&s.length===0)return m.length?`<div class="st-pw-flat-list-body">${m.map(w=>kt(w,e)).join("")}</div>`:'<div class="st-pw-empty-state">无匹配人设</div>';if(m.length>0||u==="ungrouped"){const w=n.collapsedSections.has("ungrouped");f.push(`
        <div class="st-pw-folder-section" data-section-id="ungrouped">
          <div class="st-pw-folder-header">
            <div class="st-pw-folder-title-wrap st-pw-folder-toggle" data-section-id="ungrouped">
              <i class="fa-solid fa-chevron-${w?"right":"down"} st-pw-folder-arrow"></i>
              <span class="st-pw-folder-name st-pw-muted">未分组</span>
              <span class="st-pw-folder-count">${m.length}</span>
            </div>
            ${n.multiSelectMode&&!w&&m.length>0?'<div class="st-pw-folder-actions"><button type="button" class="st-pw-link-btn st-pw-multi-select-section" title="一键全选未分组人设">全选本组</button></div>':""}
          </div>
          ${w?"":`<div class="st-pw-folder-body">${m.map($=>kt($,e)).join("")}</div>`}
        </div>
      `)}}return f.length?f.join(""):'<div class="st-pw-empty-state">无匹配人设</div>'}function Et({forceRight:t=!1}={}){const e=Y(),a=document.querySelector("#PersonaManagement .persona_management_left_column"),s=document.querySelector("#st_pw_inline_left_panel"),r=document.querySelector("#st_pw_native_persona_helper");if(!e.enhanceNativePersonaPanel){ye(a),s?.remove(),r?.remove();return}const o=tt(),l=o.find(T=>T.isActive)||null,c=Fe(),u=oe(),h=xt()?.name||"",{characterGroups:b,customGroups:f,ungroupedMembers:g,sameNameBuckets:_}=Jt(o);if(n.activeFilter.startsWith("char:")&&!b.some(T=>T.id===n.activeFilter)&&(n.activeFilter="all"),n.activeFilter.startsWith("group:")&&!f.some(T=>T.id===n.activeFilter)&&(n.activeFilter="all"),n.activeFilter.startsWith("gparent:")){const T=n.activeFilter.slice(8);f.some(O=>st(O.name).parent===T)||(n.activeFilter="all")}const v=l||o.find(T=>T.avatarId===n.selectedAvatarId)||o[0]||null;v&&!n.selectedAvatarId&&(n.selectedAvatarId=v.avatarId);const k=document.querySelector("#PersonaManagement"),i=document.querySelector("#PersonaManagement .persona_management_right_column");if(a){let T=s;if(T||(T=document.createElement("div"),T.id="st_pw_inline_left_panel",T.className="st-pw-inline-left-panel",a.insertBefore(T,a.firstChild)),Dt(T),!(!t&&document.activeElement&&T.contains(document.activeElement)&&document.activeElement.tagName==="SELECT"))if(n.useRawNativeLeftList){ye(a);const O=`
          <div class="st-pw-raw-mode-bar">
            <span class="st-pw-muted">当前为原生平铺列表</span>
            <button type="button" class="menu_button st-pw-mini-btn st-pw-toggle-raw-list-btn">
              <i class="fa-solid fa-folder-tree"></i> 切回分组接管视图
            </button>
          </div>
        `;(T.childElementCount===0||n.lastLeftRenderedHtml!==O)&&(n.lastLeftRenderedHtml=O,T.innerHTML=O,T.querySelector(".st-pw-toggle-raw-list-btn")?.addEventListener("click",()=>{n.useRawNativeLeftList=!1,Et({forceRight:!0})}))}else{Be(a);const O=n.searchQuery.trim().toLowerCase(),K=document.activeElement&&document.activeElement.id==="st_pw_inline_search_input",V=K?document.activeElement.selectionStart:null,$t=`
          ${Ma({mode:"inline",searchId:"st_pw_inline_search_input",charSelectId:"st_pw_inline_char_group_select",hostChars:u,currentCharName:h,settings:e,sameNameBuckets:_})}

          ${Ta(o,b,f,g)}
          ${xa(e,u,h,c)}

          <div class="st-pw-persona-list st-pw-inline-persona-list is-view-${y(e.viewMode||"standard")}">
            ${Da(o,v?.avatarId,b,f,g,O)}
          </div>
        `;if(T.childElementCount===0||$t!==n.lastLeftRenderedHtml){const wt=T.querySelector(".st-pw-inline-persona-list"),et=wt?wt.scrollTop:n.savedInlineListScrollTop,E=k?k.scrollTop:0,D=a?a.scrollTop:0,J=T.offsetHeight;if(J>0&&(T.style.minHeight=`${J}px`),n.lastLeftRenderedHtml=$t,T.innerHTML=$t,K){const it=T.querySelector("#st_pw_inline_search_input");it&&(it.focus({preventScroll:!0}),typeof V=="number"&&it.setSelectionRange(V,V))}const H=T.querySelector("#st_pw_inline_search_input");let at=!1;H?.addEventListener("compositionstart",()=>{at=!0}),H?.addEventListener("compositionend",it=>{at=!1,n.searchQuery=it.target.value,n.savedInlineListScrollTop=0,Et()}),H?.addEventListener("input",it=>{n.searchQuery=it.target.value,!(at||it.isComposing)&&(n.savedInlineListScrollTop=0,Et())}),T.querySelector(".st-pw-inline-create-btn")?.addEventListener("click",()=>{document.querySelector("#create_dummy_persona")?.click()}),T.querySelector(".st-pw-inline-upload-btn")?.addEventListener("click",async()=>{await Ve({targetAvatarId:""})}),T.querySelector(".st-pw-toggle-raw-list-btn")?.addEventListener("click",async()=>{n.useRawNativeLeftList=!0,Et({forceRight:!0});try{await n.hostPersonasModule?.getUserAvatars?.(!0,dt())}catch{}}),Ze(T,v,o),T.querySelectorAll(".st-pw-persona-item").forEach(it=>{it.addEventListener("click",async gt=>{if(n.multiSelectMode||gt.target.closest(".st-pw-fav-btn")||gt.target.closest(".st-pw-use-persona-btn"))return;const pt=it.getAttribute("data-avatar-id");pt&&(n.selectedAvatarId=pt,n.expandedTraitIdx=null,await pe(pt),R())})});const ct=T.querySelector(".st-pw-inline-persona-list");ct&&(ct.scrollTop=et,ct.addEventListener("scroll",()=>{n.savedInlineListScrollTop=ct.scrollTop},{passive:!0})),a&&(a.scrollTop=D),k&&(k.scrollTop=E),requestAnimationFrame(()=>{T.style.minHeight="",ct&&Math.abs(ct.scrollTop-et)>2&&(ct.scrollTop=et),k&&Math.abs(k.scrollTop-E)>2&&(k.scrollTop=E)})}}}const d=document.querySelector("#persona_controls")||document.querySelector("#persona_description_lorebook")||document.querySelector("#persona_description");if(!d||!v)return;let p=r;if(p||(p=document.createElement("div"),p.id="st_pw_native_persona_helper",p.className="st-pw-inline-right-workbench"),p.className="st-pw-inline-right-workbench",d.id==="persona_description"?p.nextElementSibling!==d&&d.insertAdjacentElement("beforebegin",p):p.previousElementSibling!==d&&d.insertAdjacentElement("afterend",p),!t&&document.activeElement&&p.contains(document.activeElement)&&(document.activeElement.tagName==="INPUT"||document.activeElement.tagName==="TEXTAREA"||document.activeElement.tagName==="SELECT")&&document.activeElement.type!=="checkbox")return;const m=v.meta,w=v.lorebook||"",$=h&&m.boundCharacters.some(T=>T.toLowerCase()===h.toLowerCase()),S=u.filter(T=>!m.boundCharacters.some(O=>O.toLowerCase()===T.name.toLowerCase())),x=jt("right:binding"),I=jt("right:worldbooks"),C=jt("right:traits"),P=m.extraWorldbooks.filter(T=>T.enabled).length,U=m.traits.filter(T=>T.enabled).length,F=nt(m),W=`${F.length===0?"未分组":F.length===1?`组:${F[0]}`:`${F.length}组:${F[0]}+`} · 绑${m.boundCharacters.length}卡`,N=`
    <!-- 0. 使用足迹统计（聊过几个角色卡 · 几个聊天档 · 聊了多久） -->
    ${Oa(v)}

    <!-- 1. 分组、标签与角色分组绑定 -->
    <div class="st-pw-block ${x?"is-block-collapsed":""}">
      <div class="st-pw-block-header">
        ${qt("right:binding","分组与绑定角色卡",W)}
        <div class="st-pw-inline-header-btns">
          ${!x&&h&&!$?`<button type="button" id="st_pw_bind_current_char_btn" class="menu_button st-pw-mini-btn" data-char="${y(h)}">+ 绑到当前角色「${L(h)}」</button>`:""}
          <button type="button" class="menu_button st-pw-mini-btn st-pw-preview-active-prompt-btn">生效预览</button>
          <button type="button" class="menu_button st-pw-mini-btn st-pw-native-wardrobe-btn" title="打开独立双栏大窗口">独立窗口</button>
        </div>
      </div>

      ${x?"":`
            <div class="st-pw-detail-meta-inputs">
              <input type="text" id="st_pw_detail_tags" class="text_pole" placeholder="标签 (逗号分隔)" value="${y(m.tags.join(", "))}" />
            </div>

            ${Ua(v,e)}

            ${ja(v,S,h)}
          `}
    </div>

    <!-- 1.5 变体克隆 & 状态快照预设 -->
    ${Ra(v)}

    <!-- 2. 世界书绑定（主世界书 + 附加世界书） -->
    <div class="st-pw-block ${I?"is-block-collapsed":""}">
      <div class="st-pw-block-header">
        ${qt("right:worldbooks","世界书绑定",`${w?`主:${w}`:"未绑主书"}${P?` · +${P}书`:""}`)}
      </div>
      ${I?"":`
            <div class="st-pw-wb-bind-row">
              <span class="st-pw-field-label">主世界书</span>
              <select id="st_pw_primary_book_select" class="text_pole st-pw-flex-select">
                <option value="">— 未绑定 —</option>
                ${c.map(T=>`<option value="${y(T)}" ${w===T?"selected":""}>${L(T)}</option>`).join("")}
              </select>
              <button type="button" class="menu_button st-pw-mini-btn st-pw-act-popup-book" data-book="${y(w)}" ${w?"":"disabled"}>
                查看条目
              </button>
              <button type="button" class="menu_button st-pw-mini-btn st-pw-act-jump-book" data-book="${y(w)}" ${w?"":"disabled"}>
                跳转编辑器
              </button>
            </div>

            <div class="st-pw-wb-bind-row">
              <span class="st-pw-field-label">附加书</span>
              <select id="st_pw_add_extra_book_select" class="text_pole st-pw-flex-select">
                <option value="">添加额外关联世界书…</option>
                ${c.filter(T=>T!==w&&!m.extraWorldbooks.some(O=>O.name===T)).map(T=>`<option value="${y(T)}">${L(T)}</option>`).join("")}
              </select>
              <button type="button" id="st_pw_add_extra_book_btn" class="menu_button st-pw-mini-btn">添加</button>
            </div>

            ${m.extraWorldbooks.length>0?`
                  <div class="st-pw-compact-rows">
                    ${m.extraWorldbooks.map((T,O)=>`
                          <div class="st-pw-compact-row ${T.enabled?"":"is-disabled"}" data-idx="${O}">
                            <input type="checkbox" class="st-pw-toggle-extra-book" data-idx="${O}" ${T.enabled?"checked":""} />
                            <span class="st-pw-row-main-text">${L(T.name)}</span>
                            <button type="button" class="menu_button st-pw-mini-btn st-pw-act-popup-book" data-book="${y(T.name)}">条目</button>
                            <button type="button" class="menu_button st-pw-mini-btn st-pw-act-jump-book" data-book="${y(T.name)}">跳转</button>
                            <button type="button" class="st-pw-icon-btn st-pw-remove-extra-book" data-idx="${O}" title="移除"><i class="fa-solid fa-xmark"></i></button>
                          </div>
                        `).join("")}
                  </div>
                `:""}
          `}
    </div>

    <!-- 3. 随身设定 & 私密备注 -->
    <div class="st-pw-block ${C?"is-block-collapsed":""}">
      <div class="st-pw-block-header">
        ${qt("right:traits",`随身设定 (${U}/${m.traits.length})`,`${U}/${m.traits.length} 启用${m.note?" · 有备注":""}`)}
        ${C?"":'<button type="button" id="st_pw_add_trait_btn" class="menu_button st-pw-mini-btn">+ 添加设定</button>'}
      </div>
      ${C?"":`
            ${m.traits.length===0?'<div class="st-pw-muted-hint">可添加随该 User 独立开关的补充设定片段（支持常驻或关键词触发）。</div>':`
                  <div class="st-pw-compact-rows">
                    ${m.traits.map((T,O)=>{const K=n.expandedTraitIdx===O,V=T.triggerMode==="keyword";return`
                          <div class="st-pw-trait-row ${T.enabled?"":"is-disabled"}" data-idx="${O}">
                            <div class="st-pw-compact-row">
                              <input type="checkbox" class="st-pw-trait-enable" data-idx="${O}" ${T.enabled?"checked":""} />
                              <button type="button" class="st-pw-mode-tag ${V?"is-keyword":"is-constant"} st-pw-trait-toggle-mode" data-idx="${O}" title="点击切换常驻 / 关键词">
                                <span class="st-pw-dot"></span>${V?"关键词":"常驻"}
                              </button>
                              <span class="st-pw-row-main-text st-pw-trait-expand" data-idx="${O}">
                                ${L(T.title||`设定 #${O+1}`)}
                                ${V&&T.keywords?`<small class="st-pw-muted"> (${L(T.keywords)})</small>`:""}
                              </span>
                              <button type="button" class="st-pw-icon-btn st-pw-trait-expand" data-idx="${O}">
                                <i class="fa-solid fa-chevron-${K?"up":"down"}"></i>
                              </button>
                              <button type="button" class="st-pw-icon-btn st-pw-trait-delete" data-idx="${O}" title="删除">
                                <i class="fa-solid fa-xmark"></i>
                              </button>
                            </div>
                            ${K?`
                                  <div class="st-pw-trait-editor">
                                    <div class="st-pw-form-grid">
                                      <input type="text" class="text_pole st-pw-trait-title" data-idx="${O}" placeholder="标题" value="${y(T.title)}" />
                                      <input type="text" class="text_pole st-pw-trait-keywords" data-idx="${O}" placeholder="触发关键词（逗号分隔，仅关键词模式生效）" value="${y(T.keywords||"")}" />
                                    </div>
                                    <textarea class="text_pole st-pw-trait-content" data-idx="${O}" rows="4" placeholder="设定内容…">${L(T.content||"")}</textarea>
                                  </div>
                                `:""}
                          </div>
                        `}).join("")}
                  </div>
                `}
            <div class="st-pw-inline-note-row">
              <input type="text" id="st_pw_private_note" class="text_pole" placeholder="私密备注（仅自己可见，不发给 AI）…" value="${y(m.note)}" />
            </div>
          `}
    </div>
  `;if(p.childElementCount>0&&N===n.lastRightRenderedHtml)return;const B=k?k.scrollTop:0,rt=i?i.scrollTop:0,z=p.offsetHeight;z>0&&(p.style.minHeight=`${z}px`),n.lastRightRenderedHtml=N,p.innerHTML=N,Dt(p),p.querySelector(".st-pw-native-wardrobe-btn")?.addEventListener("click",()=>{Ce(v.avatarId)}),Ze(p,v,o),i&&(i.scrollTop=rt),k&&(k.scrollTop=B),requestAnimationFrame(()=>{p.style.minHeight="",k&&Math.abs(k.scrollTop-B)>2&&(k.scrollTop=B)})}function R(){ge();const t=tt().find(r=>r.isActive),e=document.querySelector("#st_pw_drawer_active_user"),a=document.querySelector("#st_pw_drawer_primary_book"),s=document.querySelector("#st_pw_drawer_extra_summary");if(e){const r=t?nt(t.meta):[];e.textContent=t?`${t.name}${r.length?` (${r.join(" / ")})`:""}`:"未检测到"}if(a&&(a.textContent=t?.lorebook||"未绑定"),s){const r=t?t.meta.extraWorldbooks.filter(l=>l.enabled).length:0,o=t?t.meta.traits.filter(l=>l.enabled).length:0;s.textContent=`${r} 附加书 · ${o} 随身设定`}Et(),At()}function js(t,{isBoundToChar:e=!1,isHighlighted:a=!1,showUnlinkBtn:s=!1,selectedAvatarId:r=""}={}){const o=t.meta.extraWorldbooks.filter(g=>g.enabled).length,l=t.meta.traits.filter(g=>g.enabled).length,c=Array.isArray(t.meta.presets)?t.meta.presets:[],u=Lt(t.avatarId),h=u.charCount>0||u.chatCount>0||u.durationMs>0,b=Ot(t.avatarId),f=r&&r===t.avatarId;return`
    <div class="st-pw-persona-item st-pw-picker-card ${f?"is-selected":""} ${t.isActive?"is-active-user":""}" data-avatar-id="${y(t.avatarId)}">
      <img class="st-pw-item-avatar b-loaded loaded" src="${y(t.avatarUrl)}" data-real-src="${y(t.avatarUrl)}" data-no-lazy="1" data-loaded="true" data-avatar-id="${y(t.avatarId)}" data-fallback-src="${y(b)}" decoding="async" alt="" />
      <div class="st-pw-item-main">
        <div class="st-pw-item-title-line">
          <span class="st-pw-item-name">${L(t.name)}</span>
          ${ha(t.meta)}
          ${a?'<span class="st-pw-tiny-tag st-pw-used-tag" title="本聊天档内曾使用过此 User">本档曾用</span>':""}
          ${t.isActive?'<span class="st-pw-tiny-tag">当前</span>':""}
        </div>
        <div class="st-pw-item-sub-line">
          ${t.lorebook?`<span class="st-pw-item-book">${L(t.lorebook)}</span>`:'<span class="st-pw-muted">未绑书</span>'}
          ${o?`<span>+${o}书</span>`:""}
          ${l?`<span>· ${l}设定</span>`:""}
          ${h?`<span class="st-pw-usage-badge">· ${u.charCount}角/${u.chatCount}档/${Me(u.durationMs)}</span>`:""}
          ${t.meta.note?`<span class="st-pw-muted">· ${L(t.meta.note)}</span>`:""}
        </div>
        ${c.length>0?`
              <div class="st-pw-picker-preset-row">
                ${c.map(g=>`
                      <button type="button" class="st-pw-picker-preset-pill ${t.meta.activePresetId===g.id?"is-active-preset":""}" data-avatar-id="${y(t.avatarId)}" data-preset-id="${y(g.id)}" title="选用此 User 并立即切换至状态快照「${y(g.name)}」">
                        <i class="fa-solid fa-bolt"></i> ${L(g.name)}
                      </button>
                    `).join("")}
              </div>
            `:""}
      </div>
      <div class="st-pw-item-actions">
        <button type="button" class="st-pw-fav-btn ${t.meta.favorite?"is-fav":""}" data-avatar-id="${y(t.avatarId)}" title="收藏">
          <i class="fa-${t.meta.favorite?"solid":"regular"} fa-star"></i>
        </button>
        ${s&&e?`
              <button type="button" class="st-pw-icon-btn st-pw-picker-unlink-one" data-avatar-id="${y(t.avatarId)}" title="从当前角色移出此绑定">
                <i class="fa-solid fa-link-slash"></i>
              </button>
            `:""}
        <button type="button" class="menu_button st-pw-mini-btn ${f?"st-pw-primary-btn":""} st-pw-picker-choose-btn" data-avatar-id="${y(t.avatarId)}">
          ${f?"✓ 已选":"选用"}
        </button>
      </div>
    </div>
  `}function Xe(t,{title:e="选择本次聊天 User 人设",subtitle:a="",currentChar:s=null,connectedIds:r=[],highlightedIds:o=new Set,selectedAvatarId:l="",compactEmbed:c=!1,hasRemoveAllBtn:u=!1,onSelect:h=null,onKeepCurrent:b=null,onRemoveAll:f=null,onOpenWardrobe:g=null}={}){if(!t)return;const _=Y(),v=String(s?.name||"").trim();let k="",i=!1,d=new Set(n.collapsedSections);const p=S=>{const x=new Set(r.filter(Boolean));if(v){const I=v.toLowerCase();for(const C of S)C.meta.boundCharacters.some(P=>P.toLowerCase()===I)&&x.add(C.avatarId)}return x},m=tt();let w=p(m).size>0?"char_bound":"all";function $(){const S=tt(),x=S.find(E=>E.isActive)||null,I=p(S),{customGroups:C}=Jt(S),P=_.sortBy||"default",U=_.viewMode||"standard",F=k.trim().toLowerCase(),W=zt(C);w==="char_bound"&&I.size===0&&(w="all"),w.startsWith("group:")&&!C.some(E=>E.id===w)&&(w=I.size>0?"char_bound":"all"),w.startsWith("gparent:")&&!W.some(E=>E.kind==="parent"&&E.sectionId===w)&&(w=I.size>0?"char_bound":"all");const N=S.filter(E=>E.meta.favorite).length,B=S.filter(E=>{const D=Lt(E.avatarId);return D.chatCount>0||D.durationMs>0}).length,rt=document.activeElement&&t.contains(document.activeElement)&&document.activeElement.classList.contains("st-pw-picker-search"),z=rt?document.activeElement.selectionStart:null,T=t.querySelector(".st-pw-picker-list"),O=T?T.scrollTop:0;let K="";const V=E=>js(E,{isBoundToChar:I.has(E.avatarId),isHighlighted:o.has(E.avatarId),showUnlinkBtn:!!v,selectedAvatarId:l});if(w==="char_bound"){const E=lt(S.filter(D=>I.has(D.avatarId)&&mt(D,F)),P);K=E.length?`<div class="st-pw-flat-list-body">${E.map(V).join("")}</div>`:'<div class="st-pw-empty-state">无匹配的绑定人设，可切换上方「全部」或分组标签选用其他 User</div>'}else if(w==="fav"){const E=lt(S.filter(D=>D.meta.favorite&&mt(D,F)),P);K=E.length?`<div class="st-pw-flat-list-body">${E.map(V).join("")}</div>`:'<div class="st-pw-empty-state">暂无收藏的 User</div>'}else if(w==="chatted"){const E=lt(S.filter(D=>{const J=Lt(D.avatarId);return(J.chatCount>0||J.durationMs>0)&&mt(D,F)}),P);K=E.length?`<div class="st-pw-flat-list-body">${E.map(V).join("")}</div>`:'<div class="st-pw-empty-state">暂无有聊天记录的 User</div>'}else if(w.startsWith("gparent:")){const E=w.slice(8),D=lt(S.filter(J=>nt(J.meta).some(H=>st(H).parent===E)&&mt(J,F)),P);K=D.length?`<div class="st-pw-flat-list-body">${D.map(V).join("")}</div>`:'<div class="st-pw-empty-state">该大类下无匹配 User</div>'}else if(w.startsWith("group:")){const E=C.find(J=>J.id===w),D=lt((E?E.members:[]).filter(J=>mt(J,F)),P);K=D.length?`<div class="st-pw-flat-list-body">${D.map(V).join("")}</div>`:'<div class="st-pw-empty-state">该分组下无匹配 User</div>'}else if(!F&&C.length>0){const E=[];if(I.size>0&&v){const H=`picker_char:${v}`,at=d.has(H),ct=lt(S.filter(it=>I.has(it.avatarId)),P);E.push(`
            <div class="st-pw-folder-section" data-section-id="${y(H)}">
              <div class="st-pw-folder-header">
                <div class="st-pw-folder-title-wrap st-pw-picker-folder-toggle" data-section-id="${y(H)}">
                  <i class="fa-solid fa-chevron-${at?"right":"down"} st-pw-folder-arrow"></i>
                  <i class="fa-solid fa-user-tag st-pw-folder-icon"></i>
                  <span class="st-pw-folder-name">${L(v)}（当前角色绑定）</span>
                  <span class="st-pw-folder-count">${ct.length}</span>
                </div>
              </div>
              ${at?"":`<div class="st-pw-folder-body">${ct.map(V).join("")}</div>`}
            </div>
          `)}for(const H of W)if(H.kind==="leaf"){const at=H.group,ct=d.has(at.id),it=lt(at.members,P);if(it.length===0)continue;E.push(`
              <div class="st-pw-folder-section" data-section-id="${y(at.id)}">
                <div class="st-pw-folder-header">
                  <div class="st-pw-folder-title-wrap st-pw-picker-folder-toggle" data-section-id="${y(at.id)}">
                    <i class="fa-solid fa-chevron-${ct?"right":"down"} st-pw-folder-arrow"></i>
                    <i class="fa-${at.isSameNameGroup?"solid fa-user-group":"regular fa-folder"} st-pw-folder-icon"></i>
                    <span class="st-pw-folder-name">${L(at.name)}</span>
                    <span class="st-pw-folder-count">${it.length}</span>
                    ${at.isSameNameGroup?'<span class="st-pw-tiny-tag st-pw-samename-tag">同名</span>':""}
                  </div>
                </div>
                ${ct?"":`<div class="st-pw-folder-body">${it.map(V).join("")}</div>`}
              </div>
            `)}else{if(H.uniqueCount===0)continue;const at=d.has(H.sectionId),ct=H.directGroup?lt(H.directGroup.members,P):[],it=H.children.map(gt=>{const pt=lt(gt.group.members,P);if(pt.length===0)return"";const Xt=d.has(gt.group.id);return`
                  <div class="st-pw-folder-section st-pw-subfolder-section" data-section-id="${y(gt.group.id)}">
                    <div class="st-pw-folder-header">
                      <div class="st-pw-folder-title-wrap st-pw-picker-folder-toggle" data-section-id="${y(gt.group.id)}">
                        <i class="fa-solid fa-chevron-${Xt?"right":"down"} st-pw-folder-arrow"></i>
                        <i class="fa-solid fa-folder-tree st-pw-folder-icon"></i>
                        <span class="st-pw-folder-name">${L(gt.childName)}</span>
                        <span class="st-pw-folder-count">${pt.length}</span>
                      </div>
                    </div>
                    ${Xt?"":`<div class="st-pw-folder-body">${pt.map(V).join("")}</div>`}
                  </div>
                `}).filter(Boolean).join("");E.push(`
              <div class="st-pw-folder-section st-pw-parent-folder-section" data-section-id="${y(H.sectionId)}">
                <div class="st-pw-folder-header st-pw-parent-folder-header">
                  <div class="st-pw-folder-title-wrap st-pw-picker-folder-toggle" data-section-id="${y(H.sectionId)}">
                    <i class="fa-solid fa-chevron-${at?"right":"down"} st-pw-folder-arrow"></i>
                    <i class="fa-solid fa-folder${at?"":"-open"} st-pw-folder-icon"></i>
                    <span class="st-pw-folder-name">${L(H.parentName)}</span>
                    <span class="st-pw-folder-count">${H.uniqueCount}</span>
                    <span class="st-pw-tiny-tag">${H.children.length}子组</span>
                  </div>
                </div>
                ${at?"":`
                      ${ct.length?`<div class="st-pw-folder-body">${ct.map(V).join("")}</div>`:""}
                      <div class="st-pw-subfolders-wrap">${it}</div>
                    `}
              </div>
            `)}const D=new Set(C.flatMap(H=>H.members.map(at=>at.avatarId))),J=lt(S.filter(H=>!D.has(H.avatarId)&&!I.has(H.avatarId)),P);if(J.length>0){const H=d.has("picker_ungrouped");E.push(`
            <div class="st-pw-folder-section" data-section-id="picker_ungrouped">
              <div class="st-pw-folder-header">
                <div class="st-pw-folder-title-wrap st-pw-picker-folder-toggle" data-section-id="picker_ungrouped">
                  <i class="fa-solid fa-chevron-${H?"right":"down"} st-pw-folder-arrow"></i>
                  <span class="st-pw-folder-name st-pw-muted">其他未分组</span>
                  <span class="st-pw-folder-count">${J.length}</span>
                </div>
              </div>
              ${H?"":`<div class="st-pw-folder-body">${J.map(V).join("")}</div>`}
            </div>
          `)}K=E.length?E.join(""):'<div class="st-pw-empty-state">暂无人设</div>'}else{const E=lt(S.filter(D=>mt(D,F)),P);K=E.length?`<div class="st-pw-flat-list-body">${E.map(V).join("")}</div>`:'<div class="st-pw-empty-state">无匹配人设</div>'}if(t.innerHTML=`
      <div class="st-pw-picker-wrap ${c?"is-compact-embed":""}">
        ${c?"":`
              <div class="st-pw-picker-header">
                <div class="st-pw-picker-title-group">
                  ${s?.avatarUrl?`<img class="st-pw-picker-char-avatar" src="${y(s.avatarUrl)}" alt="" onerror="this.style.display='none'" />`:'<i class="fa-solid fa-masks-theater st-pw-picker-icon"></i>'}
                  <div class="st-pw-picker-titles">
                    <div class="st-pw-picker-main-title">${L(e)}</div>
                    <div class="st-pw-picker-sub-title">
                      ${a?`${L(a)} · `:""}当前使用：<strong>${L(x?.name||"无")}</strong>
                    </div>
                  </div>
                </div>
              </div>
            `}

        <div class="st-pw-picker-toolbar">
          <input type="text" class="text_pole st-pw-picker-search" placeholder="搜索 User、分组、标签、世界书…" value="${y(k)}" autocomplete="off" />
          <select class="text_pole st-pw-sort-select st-pw-picker-sort" title="排序方式">
            <option value="default" ${P==="default"?"selected":""}>排序：默认</option>
            <option value="recent" ${P==="recent"?"selected":""}>排序：最近使用</option>
            <option value="duration" ${P==="duration"?"selected":""}>排序：聊天时长</option>
            <option value="chats" ${P==="chats"?"selected":""}>排序：聊天档数</option>
            <option value="fav" ${P==="fav"?"selected":""}>排序：收藏优先</option>
            <option value="name" ${P==="name"?"selected":""}>排序：名称 A-Z</option>
          </select>
          <div class="st-pw-view-seg" role="group" aria-label="视图切换">
            <button type="button" class="st-pw-view-seg-btn ${U==="standard"?"active":""}" data-view-mode="standard" title="标准双行视图"><i class="fa-solid fa-bars"></i></button>
            <button type="button" class="st-pw-view-seg-btn ${U==="compact"?"active":""}" data-view-mode="compact" title="紧凑单行视图"><i class="fa-solid fa-grip-lines"></i></button>
            <button type="button" class="st-pw-view-seg-btn ${U==="grid"?"active":""}" data-view-mode="grid" title="头像宫格视图"><i class="fa-solid fa-border-all"></i></button>
          </div>
        </div>

        <div class="st-pw-group-tabs st-pw-picker-tabs">
          ${I.size>0?`
                <button type="button" class="st-pw-filter-pill ${w==="char_bound"?"active":""}" data-picker-tab="char_bound">
                  <i class="fa-solid fa-star"></i> 当前角色绑定 (${I.size})
                </button>
              `:""}
          <button type="button" class="st-pw-filter-pill ${w==="all"?"active":""}" data-picker-tab="all">
            全部 (${S.length})
          </button>
          ${B>0?`<button type="button" class="st-pw-filter-pill ${w==="chatted"?"active":""}" data-picker-tab="chatted">已聊过 (${B})</button>`:""}
          ${N>0?`<button type="button" class="st-pw-filter-pill ${w==="fav"?"active":""}" data-picker-tab="fav">收藏 (${N})</button>`:""}
          ${W.length<=3&&C.length<=4?W.map(E=>E.kind==="parent"?`
                        <button type="button" class="st-pw-filter-pill ${w===E.sectionId?"active":""}" data-picker-tab="${y(E.sectionId)}">
                          <i class="fa-solid fa-folder-open"></i> ${L(E.parentName)} (${E.uniqueCount})
                        </button>
                      `:`
                        <button type="button" class="st-pw-filter-pill ${w===E.group.id?"active":""}" data-picker-tab="${y(E.group.id)}">
                          ${L(E.group.name)} (${E.group.members.length})
                        </button>
                      `).join(""):`
                <select class="text_pole st-pw-char-filter-select st-pw-picker-group-select ${w.startsWith("group:")||w.startsWith("gparent:")?"is-active-select":""}">
                  <option value="all">按分组筛选 (${C.length})…</option>
                  ${W.map(E=>{if(E.kind==="leaf")return`<option value="${y(E.group.id)}" ${w===E.group.id?"selected":""}>📁 ${L(E.group.name)} (${E.group.members.length})</option>`;const D=`<option value="${y(E.sectionId)}" ${w===E.sectionId?"selected":""}>📁 ${L(E.parentName)} · 全部 (${E.uniqueCount})</option>`,J=E.children.map(H=>`<option value="${y(H.group.id)}" ${w===H.group.id?"selected":""}>　├ 📂 ${L(H.childName)} (${H.group.members.length})</option>`).join("");return D+J}).join("")}
                </select>
              `}
        </div>

        <div class="st-pw-persona-list st-pw-picker-list is-view-${y(U)}">
          ${K}
        </div>

        <div class="st-pw-picker-footer">
          <div class="st-pw-picker-footer-left">
            ${v?`
                  <label class="st-pw-picker-bind-chk" title="勾选后，若从「全部」或其他分组选用了尚未绑定此角色的 User，会自动将其加入「${y(v)}」的角色组">
                    <input type="checkbox" class="st-pw-picker-auto-bind" ${i?"checked":""} />
                    <span>顺便绑到「${L(v)}」</span>
                  </label>
                `:""}
          </div>
          ${c?"":`
                <div class="st-pw-picker-footer-btns">
                  ${u&&I.size>0?'<button type="button" class="menu_button st-pw-mini-btn st-pw-picker-remove-all-btn">清空此卡绑定</button>':""}
                  <button type="button" class="menu_button st-pw-mini-btn st-pw-picker-open-wardrobe-btn">
                    <i class="fa-solid fa-id-card-clip"></i> 打开人设管理
                  </button>
                  <button type="button" class="menu_button st-pw-mini-btn st-pw-primary-btn st-pw-picker-keep-btn">
                    保持当前 (${L(x?.name||"不切换")})
                  </button>
                </div>
              `}
        </div>
      </div>
    `,Dt(t),rt){const E=t.querySelector(".st-pw-picker-search");E&&(E.focus({preventScroll:!0}),typeof z=="number"&&E.setSelectionRange(z,z))}const $t=t.querySelector(".st-pw-picker-list");$t&&O>0&&($t.scrollTop=O);const wt=t.querySelector(".st-pw-picker-search");wt?.addEventListener("keydown",E=>{E.key==="Enter"&&(E.preventDefault(),E.stopPropagation())});let et=!1;wt?.addEventListener("compositionstart",()=>{et=!0}),wt?.addEventListener("compositionend",E=>{et=!1,k=E.target.value,$()}),wt?.addEventListener("input",E=>{k=E.target.value,!(et||E.isComposing)&&$()}),t.querySelector(".st-pw-picker-sort")?.addEventListener("change",E=>{_.sortBy=E.target.value||"default",E.target.blur?.(),M(),j(),$()}),t.querySelectorAll(".st-pw-view-seg-btn[data-view-mode]").forEach(E=>{E.addEventListener("click",D=>{D.stopPropagation(),_.viewMode=E.getAttribute("data-view-mode")||"standard",M(),j(),$()})}),t.querySelectorAll("[data-picker-tab]").forEach(E=>{E.addEventListener("click",D=>{D.stopPropagation(),w=E.getAttribute("data-picker-tab")||"all",$()})}),t.querySelector(".st-pw-picker-group-select")?.addEventListener("change",E=>{w=E.target.value||"all",E.target.blur?.(),$()}),t.querySelectorAll(".st-pw-picker-folder-toggle").forEach(E=>{E.addEventListener("click",D=>{D.stopPropagation();const J=E.getAttribute("data-section-id");J&&(d.has(J)?d.delete(J):d.add(J),$())})}),t.querySelector(".st-pw-picker-auto-bind")?.addEventListener("change",E=>{i=!!E.target.checked}),t.querySelectorAll(".st-pw-fav-btn").forEach(E=>{E.addEventListener("click",D=>{D.stopPropagation();const J=E.getAttribute("data-avatar-id");if(!J)return;const H=ot(J);H.favorite=!H.favorite,M(),j(),$()})}),t.querySelectorAll(".st-pw-picker-unlink-one").forEach(E=>{E.addEventListener("click",async D=>{D.stopPropagation();const J=E.getAttribute("data-avatar-id");!J||!v||(await Qt(J,v),$())})}),t.querySelectorAll(".st-pw-picker-preset-pill").forEach(E=>{E.addEventListener("click",async D=>{D.stopPropagation();const J=E.getAttribute("data-avatar-id"),H=E.getAttribute("data-preset-id")||"";J&&await h?.({avatarId:J,presetId:H,autoBind:i})})}),t.querySelectorAll(".st-pw-picker-card").forEach(E=>{E.addEventListener("click",async D=>{if(D.target.closest(".st-pw-fav-btn")||D.target.closest(".st-pw-picker-unlink-one")||D.target.closest(".st-pw-picker-preset-pill"))return;D.stopPropagation();const J=E.getAttribute("data-avatar-id");J&&await h?.({avatarId:J,presetId:"",autoBind:i})})}),t.querySelector(".st-pw-picker-keep-btn")?.addEventListener("click",E=>{E.stopPropagation(),b?.()}),t.querySelector(".st-pw-picker-remove-all-btn")?.addEventListener("click",E=>{E.stopPropagation(),f?.()}),t.querySelector(".st-pw-picker-open-wardrobe-btn")?.addEventListener("click",E=>{E.stopPropagation(),g?.()})}$()}async function be({avatarId:t,presetId:e="",autoBind:a=!1,charName:s="",lockToChatIfEnabled:r=!0}={}){if(t){if(await vt(),a&&s&&await Tt(t,s,{skipRefresh:!0}),await pe(t,{allowChatAutoLock:r}),e){const o=tt().find(l=>l.avatarId===t);o&&await ke(o,e)}if(r)try{const o=Q();typeof n.hostPersonasModule?.lockPersona=="function"?await n.hostPersonasModule.lockPersona("chat"):typeof n.hostPersonasModule?.setPersonaLockState=="function"?await n.hostPersonasModule.setPersonaLockState(!0,"chat"):o.chatMetadata&&typeof o.chatMetadata=="object"&&(o.chatMetadata.persona=t,o.saveMetadataDebounced?.()),o.chatMetadata&&typeof o.chatMetadata=="object"&&!o.chatMetadata.persona&&(o.chatMetadata.persona=t,o.saveMetadataDebounced?.())}catch{}j(),R()}}function he(t){let e=null,a,s=!1;try{e=Q().powerUserSettings||globalThis.power_user,e&&e.default_persona&&(a=e.default_persona,s=!0,e.default_persona=null)}catch{}const r=()=>{s&&e&&!e.default_persona&&(e.default_persona=a)};try{const l=(Q()?.Popup||n.hostPopupModule?.Popup)?.util?.popups?.find(c=>c?.dlg===t);if(l&&typeof l.complete=="function"){Promise.resolve(l.complete(null)).finally(()=>{setTimeout(r,35)});return}}catch{}const o=t.querySelector(".popup-button-ok");if(o)o.click();else try{t.close?.()}catch{}setTimeout(r,35)}function Os(t){if(!(t instanceof HTMLElement)||t.dataset.stPwTaken==="1"||!Y().takeoverChatPersonaSelector)return;const e=t.querySelector(".popup-content"),a=e?.querySelector(".persona-list.avatars_inline");if(!e||!a)return;t.dataset.stPwTaken="1";const s=new Map,r=new Set;if(a.querySelectorAll('.avatar[data-type="persona"][data-pid]').forEach(b=>{const f=String(b.getAttribute("data-pid")||"").trim();f&&(s.set(f,b),b.classList.contains("is_active")&&r.add(f))}),n.pendingNewChatPersonaChoice&&n.pendingNewChatPersonaChoice.confirmed&&n.pendingNewChatPersonaChoice.suppressPopupUntil>Date.now()){const b=n.pendingNewChatPersonaChoice;b.consumedByPopup=!0,n.pendingNewChatPersonaChoice=null,t.style.display="none",t.style.opacity="0",t.style.pointerEvents="none",setTimeout(async()=>{b.autoBind&&b.charName&&await Tt(b.avatarId,b.charName,{skipRefresh:!0});const f=s.get(b.avatarId);f?(f.click(),setTimeout(async()=>{if(ot(b.avatarId).lastUsedAt=Date.now(),b.presetId&&!b.appliedFallback){const g=tt().find(_=>_.avatarId===b.avatarId);g&&await ke(g,b.presetId)}M(),R()},50)):(he(t),b.appliedFallback||setTimeout(async()=>{await be({avatarId:b.avatarId,presetId:b.presetId,autoBind:!1,charName:b.charName,lockToChatIfEnabled:!0})},40))},0);return}const o=xt(),l=t.querySelector('.popup-controls .popup-button-custom[data-result="2"]'),c=e.querySelector("h3")?.textContent?.trim()||"";t.classList.add("st-pw-chat-picker-dialog"),Array.from(e.children).forEach(b=>{b instanceof HTMLElement&&(b.style.display="none")});const u=document.createElement("div");u.className="st-pw-chat-picker-host",u.addEventListener("mousedown",b=>b.stopPropagation()),u.addEventListener("touchstart",b=>b.stopPropagation(),{passive:!0}),e.appendChild(u);const h=o?.name?`为「${o.name}」选择聊天 User`:c||"选择聊天 User 人设";Xe(u,{title:h,subtitle:s.size>0?`已关联 ${s.size} 套人设，也可切到全部分组任选`:"",currentChar:o,connectedIds:[...s.keys()],highlightedIds:r,hasRemoveAllBtn:!!l,onSelect:async({avatarId:b,presetId:f,autoBind:g})=>{g&&o?.name&&await Tt(b,o.name,{skipRefresh:!0});const _=s.get(b);_?(_.click(),setTimeout(async()=>{try{if(ot(b).lastUsedAt=Date.now(),f){const v=tt().find(k=>k.avatarId===b);v&&await ke(v,f)}M(),R()}catch{}},60)):(he(t),setTimeout(async()=>{await be({avatarId:b,presetId:f,autoBind:!1,charName:o?.name||"",lockToChatIfEnabled:!0})},40))},onKeepCurrent:()=>{he(t)},onRemoveAll:async()=>{if(o?.name){const b=o.name.toLowerCase();for(const f of tt())f.meta.boundCharacters.some(g=>g.toLowerCase()===b)&&(f.meta.boundCharacters=f.meta.boundCharacters.filter(g=>g.toLowerCase()!==b));M(),j()}l?l.click():he(t),setTimeout(()=>R(),50)},onOpenWardrobe:()=>{he(t),setTimeout(()=>Kt(),40)}})}function Rs(t){if(!(t instanceof HTMLElement)||t.dataset.stPwNewChatEnhanced==="1"||!Y().takeoverChatPersonaSelector)return;const e=t.querySelector("#del_chat_checkbox"),a=t.querySelector(".popup-content");if(!e||!a)return;t.dataset.stPwNewChatEnhanced="1",n.pendingNewChatPersonaChoice=null;const s=xt();let r=!1,o="",l="",c=!1;const u=document.createElement("div");u.className="st-pw-newchat-inline-box",u.addEventListener("mousedown",b=>b.stopPropagation()),u.addEventListener("touchstart",b=>b.stopPropagation(),{passive:!0}),a.appendChild(u),t.querySelector(".popup-button-ok")?.addEventListener("click",()=>{o&&(n.pendingNewChatPersonaChoice={avatarId:o,presetId:l,autoBind:c,charName:s?.name||"",confirmed:!0,consumedByPopup:!1,appliedFallback:!1,suppressPopupUntil:Date.now()+5e3})},!0),t.querySelector(".popup-button-cancel")?.addEventListener("click",()=>{n.pendingNewChatPersonaChoice=null}),t.addEventListener("cancel",()=>{n.pendingNewChatPersonaChoice=null});function h(){const b=tt(),f=b.find(k=>k.isActive)||b[0]||null,g=o&&b.find(k=>k.avatarId===o)||f,_=l&&g?(g.meta?.presets||[]).find(k=>k.id===l):null,v=s?.name?b.filter(k=>k.meta.boundCharacters.some(i=>i.toLowerCase()===s.name.toLowerCase())).length:0;if(t.classList.toggle("st-pw-newchat-expanded-dialog",r),u.innerHTML=`
      <div class="st-pw-newchat-bar ${o?"has-explicit-choice":""}">
        <div class="st-pw-newchat-cur">
          ${g?`<img class="st-pw-newchat-avatar b-loaded loaded" src="${y(g.avatarUrl)}" data-avatar-id="${y(g.avatarId)}" data-fallback-src="${y(Ot(g.avatarId))}" alt="" />`:""}
          <div class="st-pw-newchat-info">
            <div class="st-pw-newchat-label">
              ${o?"已选新档 User：":"新聊天 User："}<strong>${L(g?.name||"默认")}</strong>
              ${_?`<span class="st-pw-tiny-tag">⚡ ${L(_.name)}</span>`:""}
            </div>
            <div class="st-pw-newchat-sub">
              ${!o&&v>=2?`该角色绑有 ${v} 套人设（点确定后将弹出人设选择，也可在此提前选定）`:g?.lorebook?`主世界书：${L(g.lorebook)}`:"可点右侧按分组切换新档人设"}
            </div>
          </div>
        </div>
        <button type="button" class="menu_button st-pw-mini-btn st-pw-newchat-toggle-btn">
          <i class="fa-solid fa-id-card-clip"></i> ${r?"收起列表 ▴":"按分组选人设 ▾"}
        </button>
      </div>
      ${r?'<div class="st-pw-newchat-picker-mount"></div>':""}
    `,Dt(u),u.querySelector(".st-pw-newchat-toggle-btn")?.addEventListener("click",k=>{k.stopPropagation(),r=!r,h()}),r){const k=u.querySelector(".st-pw-newchat-picker-mount");Xe(k,{currentChar:s,selectedAvatarId:o||f?.avatarId||"",compactEmbed:!0,onSelect:async({avatarId:i,presetId:d,autoBind:p})=>{o=i,l=d||"",c=!!p,r=!1,h()}})}}h()}function Ds(t,e=[]){let a=document.querySelector("#st_pw_chat_picker_modal");a||(a=document.createElement("div"),a.id="st_pw_chat_picker_modal",a.className="st-pw-modal-backdrop",document.body.appendChild(a)),Ht(a),a.classList.remove("st-pw-hidden"),a.innerHTML=`
    <div class="st-pw-wb-dialog st-pw-standalone-picker-dialog" role="dialog" aria-modal="true">
      <div class="st-pw-chat-picker-host"></div>
    </div>
  `;const s=a.querySelector(".st-pw-chat-picker-host");Xe(s,{title:t?.name?`为「${t.name}」选择本次聊天 User`:"选择聊天 User 人设",subtitle:e.length>0?`检测到 ${e.length} 套关联人设`:"",currentChar:t,connectedIds:e.map(r=>r.avatarId),onSelect:async({avatarId:r,presetId:o,autoBind:l})=>{a.classList.add("st-pw-hidden"),await be({avatarId:r,presetId:o,autoBind:l,charName:t?.name||"",lockToChatIfEnabled:!0})},onKeepCurrent:()=>{a.classList.add("st-pw-hidden")},onOpenWardrobe:()=>{a.classList.add("st-pw-hidden"),Kt()}})}function Wa(t){t instanceof HTMLElement&&t.matches?.("dialog.popup")&&(t.querySelector(".persona-list.avatars_inline")?Os(t):t.querySelector("#del_chat_checkbox")&&Rs(t))}function Ws(){if(n.popupObserver||typeof MutationObserver!="function"||!document.body)return;try{document.querySelectorAll("dialog.popup").forEach(e=>Wa(e))}catch{}const t=new MutationObserver(e=>{for(const a of e)for(const s of a.addedNodes||[])s instanceof HTMLElement&&Wa(s)});try{t.observe(document.body,{childList:!0}),n.popupObserver=t,n.disposers.push(()=>{t.disconnect(),n.popupObserver=null})}catch{}}function Fs(){Ft(),R();const t=Y();if(n.pendingNewChatPersonaChoice&&n.pendingNewChatPersonaChoice.confirmed&&n.pendingNewChatPersonaChoice.suppressPopupUntil>Date.now()){const e=n.pendingNewChatPersonaChoice;setTimeout(async()=>{e.consumedByPopup||e.appliedFallback||(e.appliedFallback=!0,await be({avatarId:e.avatarId,presetId:e.presetId,autoBind:e.autoBind,charName:e.charName,lockToChatIfEnabled:!0}))},320);return}try{const e=xt();if(!e?.name)return;const a=tt().filter(s=>s.meta.boundCharacters.some(r=>r.toLowerCase()===e.name.toLowerCase()));if(typeof n.hostPersonasModule?.setCharacterDedicatedPersonaEntries=="function"&&a.length>=1){const s=Q();if(a.length>=2&&e.avatar){const c=(s.characters||[]).find(u=>u?.avatar===e.avatar);c&&ce(c).length>0&&n.hostPersonasModule.setCharacterDedicatedPersonaEntries(e.avatar,[],{restoreRemovedToGlobal:!0}).catch(()=>{})}const r=(Array.isArray(s.chat)?s.chat:[]).some(c=>c?.is_user),o=!!s.chatMetadata?.persona,l=`${e.avatar||e.name}::${s.chatId||""}`;if(!r&&!o&&n.lastLukerPromptedChatKey!==l){if(a.length>=2&&t.takeoverChatPersonaSelector){n.lastLukerPromptedChatKey=l,setTimeout(()=>{document.querySelector("dialog.st-pw-chat-picker-dialog[open]")||Ds(e,a)},90);return}if(a.length===1&&t.autoSwitchOnCharacterChat){n.lastLukerPromptedChatKey=l,setTimeout(()=>{be({avatarId:a[0].avatarId,charName:e.name,lockToChatIfEnabled:!0})},90);return}}}if(!t.autoSwitchOnCharacterChat)return;if(a.length>0&&!a.some(s=>s.isActive)){const s=a.map(r=>r.name).join(" / ");globalThis.toastr?.info?.(`当前角色「${e.name}」组内有 ${a.length} 套人设：${s}`)}}catch{}}function Hs(){try{const t=Q(),{SlashCommandParser:e,SlashCommand:a,SlashCommandArgument:s,ARGUMENT_TYPE:r}=t;if(!e?.addCommandObject||!a?.fromProps||e.commands?.pwardrobe)return;e.addCommandObject(a.fromProps({name:"pwardrobe",aliases:["userwardrobe"],callback:async(o,l)=>{const c=String(l??"").trim();if(!c)return Kt(),"";const u=tt().find(h=>h.name.toLowerCase()===c.toLowerCase()||h.avatarId.toLowerCase()===c.toLowerCase());return u?(await pe(u.avatarId),u.name):(Kt(),"")},unnamedArgumentList:s?.fromProps?[s.fromProps({description:"User 名字（留空打开管理面板）",typeList:r?.STRING?[r.STRING]:["string"],isRequired:!1})]:[],helpString:"<div>打开 User 人设管理，或直接按名字切换当前 User。</div>"}))}catch(t){console.warn(`[${X}] 注册斜杠命令跳过:`,t)}}async function Fa(t){const e=String(t||"").trim();if(!e)return;const a=[`User Avatars/${encodeURIComponent(e)}`];try{const s=Q();typeof s.getThumbnailUrl=="function"&&!n.personaThumbnailUnsupported&&a.push(s.getThumbnailUrl("persona",e))}catch{}await Promise.all(a.map(s=>fetch(s,{cache:"reload"}).catch(()=>{})))}function Bs(){const t="__TAURITAVERN_HANDLE_BACK__";if(globalThis[t]?._stPwWrapped||!Te()&&typeof globalThis[t]!="function")return;const e=typeof globalThis[t]=="function"?globalThis[t]:null,a=()=>pa()?e?!!e():!1:Ia()?!0:e?!!e():!1;a._stPwWrapped=!0,a._stPwPrev=e,globalThis[t]=a,n.disposers.push(()=>{globalThis[t]===a&&(e?globalThis[t]=e:delete globalThis[t])})}async function Ha(){try{const t=Q(),e=typeof t.getRequestHeaders=="function"?t.getRequestHeaders():{},a=await fetch("/api/extensions/discover",{method:"GET",headers:e});if(!a.ok)return{found:!1,isGlobal:!1};const s=await a.json();if(!Array.isArray(s))return{found:!1,isGlobal:!1};const r=s.find(o=>o?.name===la||String(o?.name||"").endsWith(`/${X}`));return{found:!!r,isGlobal:r?.type==="global"}}catch{return{found:!1,isGlobal:!1}}}async function zs({manual:t=!1}={}){if(n.isCheckingUpdate||n.isUpdatingExtension)return!1;if(!t){if(!Y().autoCheckUpdate)return!1;try{globalThis.sessionStorage?.getItem(ee)==="1"&&(n.updateAvailable=!0,j(),R());const s=Number(globalThis.sessionStorage?.getItem(Le)||0);if(s>0&&Date.now()-s<rs)return n.updateAvailable}catch{}}n.isCheckingUpdate=!0,t&&(j(),R());const e=typeof AbortController<"u"?new AbortController:null,a=e?setTimeout(()=>e.abort(),12e3):null;try{const s=await Ha();n.updateScopeGlobal=s.isGlobal;const r=Q(),o=typeof r.getRequestHeaders=="function"?r.getRequestHeaders():{"Content-Type":"application/json"},l=await fetch("/api/extensions/version",{method:"POST",headers:o,body:JSON.stringify({extensionName:X,global:s.isGlobal}),...e?{signal:e.signal}:{}});if(!l.ok)return t&&globalThis.toastr?.warning?.("无法连接更新检查接口，请确认酒馆网络通畅或在扩展管理中查看"),!1;const c=await l.json();try{globalThis.sessionStorage?.setItem(Le,String(Date.now()))}catch{}if(!c?.remoteUrl){n.updateAvailable=!1;try{globalThis.sessionStorage?.removeItem(ee)}catch{}return t&&globalThis.toastr?.info?.("当前为本地文件夹拷贝安装（未绑定 Git 仓库），如需在线一键更新建议通过仓库链接安装"),!1}if(c.isUpToDate===!1){n.updateAvailable=!0,t&&(n.updateDismissedThisSession=!1);try{globalThis.sessionStorage?.setItem(ee,"1")}catch{}return(t||!n.hasShownAutoUpdateToast)&&(n.hasShownAutoUpdateToast=!0,globalThis.toastr?.info?.("检测到新版本可更新！打开人设栏点顶部「一键更新」即可直接升级。","User 人设管理 · 发现新版本 ✨",{timeOut:8500,onclick:()=>{Kt()}})),!0}n.updateAvailable=!1;try{globalThis.sessionStorage?.removeItem(ee)}catch{}if(t){const u=c.currentCommitHash?` · ${String(c.currentCommitHash).slice(0,7)}`:"";globalThis.toastr?.success?.(`当前已是最新版本 (v${ss}${u})`)}return!1}catch{return t&&globalThis.toastr?.warning?.("检查更新超时，请稍后再试或前往扩展管理手动更新"),!1}finally{a&&clearTimeout(a),n.isCheckingUpdate=!1,j(),R()}}async function Gs(){if(n.isUpdatingExtension)return!1;n.isUpdatingExtension=!0,j(),R();try{const t=await Ha(),e=Q(),a=typeof e.getRequestHeaders=="function"?e.getRequestHeaders():{"Content-Type":"application/json"},s=await fetch("/api/extensions/update",{method:"POST",headers:a,body:JSON.stringify({extensionName:X,global:t.isGlobal})});if(!s.ok){const r=await s.text().catch(()=>"");return globalThis.toastr?.error?.(`自动更新未完成：${r||s.statusText}（可前往酒馆扩展管理中手动更新）`),!1}n.updateAvailable=!1,n.updateDismissedThisSession=!1;try{globalThis.sessionStorage?.removeItem(ee),globalThis.sessionStorage?.setItem(Le,String(Date.now()))}catch{}return await Promise.all(["index.js","style.css","manifest.json"].map(r=>fetch(`/scripts/extensions/${la}/${r}`,{cache:"reload"}).catch(()=>{}))),n.isUpdatingExtension=!1,j(),R(),await St("更新已完成 ✨","User 人设管理已拉取最新版本并刷新缓存！现在立即重新加载页面使新功能生效吗？")?(M(),location.reload()):globalThis.toastr?.success?.("更新已完成，下次刷新页面后生效"),!0}catch(t){return globalThis.toastr?.error?.(`更新失败：${t?.message||t}`),!1}finally{n.isUpdatingExtension&&(n.isUpdatingExtension=!1,j(),R())}}async function Ba(){if(n.initialized)return;n.initialized=!0,ma(),await da(),await vt(),await ft(),Y(),ie(),le(),Hs(),fs(),Ws(),Ft(),R(),ne(450),n.updateCheckTimerId&&clearTimeout(n.updateCheckTimerId),n.updateCheckTimerId=setTimeout(()=>{n.updateCheckTimerId=null},3200);const t=l=>{if(n.lastUserInteractionAt=Date.now(),l.key==="Escape"){if(pa())return;Ia()&&l.stopPropagation()}};document.addEventListener("keydown",t),n.disposers.push(()=>document.removeEventListener("keydown",t));const e=()=>{n.lastUserInteractionAt=Date.now()};document.addEventListener("mousedown",e,{passive:!0}),document.addEventListener("touchstart",e,{passive:!0}),n.disposers.push(()=>{document.removeEventListener("mousedown",e),document.removeEventListener("touchstart",e)});const a=setInterval(()=>{try{if(document.hidden||Date.now()-n.lastUserInteractionAt>12e4)return;const l=Q(),c=dt();if(!c)return;let u="",h="";if(l.groupId){const g=(Array.isArray(l.groups)?l.groups:[]).find(_=>String(_?.id)===String(l.groupId));if(!g)return;u=String(g.avatar_url||`group:${g.id}`).trim(),h=String(g.chat_id||l.chatId||(typeof l.getCurrentChatId=="function"?l.getCurrentChatId():"")||"active_group_chat").replace(/\.jsonl$/i,"").trim()}else{const g=l.characterId;if(g==null||Number(g)<0)return;const _=l.characters?.[g];if(!_?.avatar)return;u=String(_.avatar).trim(),h=String(_.chat||l.chatId||(typeof l.getCurrentChatId=="function"?l.getCurrentChatId():"")||"active_chat").replace(/\.jsonl$/i,"").trim()}if(!u||!h)return;const b=ot(c),f=`${u}::${h}`;b.usageStats.chats[f]?(b.usageStats.chats[f].durationMs=(Number(b.usageStats.chats[f].durationMs)||0)+15e3,b.usageStats.chats[f].lastActive=Date.now()):b.usageStats.extraLiveMs=(Number(b.usageStats.extraLiveMs)||0)+15e3,n.lastUsageDirty=!0}catch{}},15e3);n.disposers.push(()=>clearInterval(a));const s=()=>{document.hidden&&n.lastUsageDirty&&(n.lastUsageDirty=!1,M())};document.addEventListener("visibilitychange",s),n.disposers.push(()=>document.removeEventListener("visibilitychange",s));const r=l=>{const c=l.target;if(!(c instanceof HTMLInputElement)||c.id!=="avatar_upload_file"||!c.files||c.files.length===0)return;const u=document.querySelector("#avatar_upload_overwrite")?.value?.trim()||dt();for(const h of[700,2e3,4200])setTimeout(async()=>{const b=Date.now();u&&(n.avatarCacheBust.set(u,b),await Fa(u));const f=dt();f&&(n.avatarCacheBust.set(f,b),f!==u&&await Fa(f)),await ft(),j(),R()},h)};document.addEventListener("change",r,!0),n.disposers.push(()=>document.removeEventListener("change",r,!0));const o=document.querySelector("#persona-management-button > .drawer-toggle");if(o){const l=c=>{c?.target&&document.querySelector("#PersonaManagement")?.contains(c.target)||setTimeout(()=>{Et(),ne(120)},30)};o.addEventListener("click",l),n.disposers.push(()=>o.removeEventListener("click",l))}try{const l=Q(),{eventSource:c}=l,u=l.eventTypes||l.event_types;if(c&&u){const h=(g,_)=>{g&&(c.on(g,_),n.disposers.push(()=>c.removeListener?.(g,_)))},b=async()=>{await da(),await vt(),Bs(),await ft(),ie(),le(),j(),Ft(),R(),ne(350)},f=()=>{n.lastUserInteractionAt=Date.now(),n.lastUsageDirty&&(n.lastUsageDirty=!1,M()),Ft(),R()};h(u.APP_READY,b),h(u.SETTINGS_LOADED_AFTER,b),h(u.EXTENSION_SETTINGS_LOADED,b),h(u.CHAT_LOADED,()=>{Ft(),R(),ne(300)}),h(u.CHAT_CHANGED,()=>{n.lastUsageDirty&&(n.lastUsageDirty=!1,M()),Fs(),ne(300)}),h(u.MESSAGE_SENT,f),h(u.MESSAGE_RECEIVED,f),h(u.GENERATION_ENDED,f),h(u.SETTINGS_UPDATED,R),h(u.WORLDINFO_UPDATED,()=>{n.worldbookCache.clear(),R()}),h(u.PERSONA_CHANGED,()=>{Ft(),R()}),h(u.PERSONA_CREATED,async()=>{await ft(),j(),R()}),h(u.PERSONA_UPDATED,()=>{j(),R()}),h(u.PERSONA_RENAMED,()=>{j(),R()}),h(u.PERSONA_DELETED,async()=>{await ft(),j(),R()})}}catch(l){console.warn(`[${X}] 事件订阅警告:`,l)}}async function Vs(){await Ba()}async function Js(){for(n.updateCheckTimerId&&(clearTimeout(n.updateCheckTimerId),n.updateCheckTimerId=null),n.harvestTimerId&&(clearTimeout(n.harvestTimerId),n.harvestTimerId=null),n.autoStatsScanTimerId&&(clearTimeout(n.autoStatsScanTimerId),n.autoStatsScanTimerId=null),n.avatarCacheSaveTimer&&(clearTimeout(n.avatarCacheSaveTimer),n.avatarCacheSaveTimer=null);n.disposers.length;){const t=n.disposers.pop();try{t?.()}catch{}}Zt(),is(),document.querySelector("#PersonaManagement")?.classList.remove("st-pw-harvesting-drawer"),ye(document.querySelector("#PersonaManagement .persona_management_left_column")),document.querySelector("#st_pw_inline_left_panel")?.remove(),document.querySelector("#st_pw_group_member_modal")?.remove(),document.querySelector("#st_pw_chat_picker_modal")?.remove(),document.querySelector("#stm_pw_wardrobe_modal")?.remove(),document.querySelector("#st_pw_wb_inspector_modal")?.remove(),document.querySelector("#st_pw_preview_modal")?.remove(),document.querySelector("#st_pw_native_persona_helper")?.remove(),document.querySelector("#st_pw_topbar_btn")?.remove(),document.querySelector("#st_pw_wand_btn")?.remove(),document.querySelector("#st_persona_wardrobe_settings")?.remove(),document.querySelector("#st_pw_share_pack_file_input")?.remove(),n.worldbookCache.clear(),n.initialized=!1}async function Qs(){n.worldbookCache.clear()}async function ta({backgroundHooks:t=!1}={}){n.initialized||(t?await Ba():(ma(),await vt(),await ft(),Y(),ie()))}async function Ys(t,e={}){if(await ta({backgroundHooks:!1}),!t.isConnected)return;n.inlineOptions=e;const{initialAvatarId:a}=e;n.wardrobeDetailPage=!!a,n.wardrobeReorderParent=null,n.wardrobeListScrollers=[],n.wardrobeExpandedBlocks=new Set;const s=tt(),r=dt();a?n.selectedAvatarId=a:(!n.selectedAvatarId||!s.some(l=>l.avatarId===n.selectedAvatarId))&&(n.selectedAvatarId=r||s[0]?.avatarId||null);let o=document.querySelector("#stm_pw_wardrobe_modal");o||(o=document.createElement("div"),o.id="stm_pw_wardrobe_modal"),o.className="st-pw-modal-backdrop stm-embedded-wardrobe",o.parentElement!==t&&(t.innerHTML="",t.appendChild(o)),Ht(o),Dt(o),o.classList.remove("st-pw-hidden"),j(),At({force:!0})}function Ks(){n.editorResizeObserver?.disconnect(),n.editorResizeObserver=null,n.inlineOptions=null,n.wardrobeListScrollers=[],n.wardrobeDraft=null;const t=document.querySelector("#stm_pw_wardrobe_modal");t&&t.classList.contains("stm-embedded-wardrobe")&&(t.wardrobePopoverCleanup?.(),t.classList.add("st-pw-hidden"),t.remove())}async function Zs(t=null){await ta({backgroundHooks:!1}),n.inlineOptions=null;const e=document.querySelector("#stm_pw_wardrobe_modal");e&&e.classList.contains("stm-embedded-wardrobe")&&(e.classList.remove("stm-embedded-wardrobe"),document.body.appendChild(e)),Ce(t)}async function Xs(t,e,a,s){typeof globalThis.PersonaWardrobe_interceptGeneration=="function"&&await globalThis.PersonaWardrobe_interceptGeneration(t,e,a,s)}export{Qe as clonePersonaVariant,ta as ensureBundledWardrobeInitialized,Ye as exportPersonaSharePack,Ca as importPersonaSharePackData,Ys as mountInlineWardrobe,Vs as onActivate,Qs as onClean,Js as onDisable,Zs as openStandaloneWardrobeModal,Xs as runBundledWardrobeInterceptor,Ks as unmountInlineWardrobe};
