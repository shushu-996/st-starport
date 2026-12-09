import{bs as Ye,bt as Oa,bu as Wa,bv as Da,bw as Fa,bx as Ha,by as Ba,t as Xe,bz as za}from"./chunk-index-DT2yZdrX.js";const Le=12*1024**2,Ze=64*1024**2,Ga=["image/png","image/jpeg","image/webp","image/gif"];function ta(t){const e=(a,n=0)=>a.every((r,i)=>t[n+i]===r);if(e([137,80,78,71,13,10,26,10]))return"image/png";if(e([255,216,255]))return"image/jpeg";if(e([71,73,70,56])&&(t[4]===55||t[4]===57)&&t[5]===97)return"image/gif";if(e([82,73,70,70])&&e([87,69,66,80],8))return"image/webp"}const ea=t=>({name:typeof t.name=="string"&&t.name?t.name.slice(0,300):"头像",...t.original===!0?{original:!0}:{},...typeof t.sourceHash=="string"?{sourceHash:t.sourceHash.slice(0,512)}:{}}),aa=t=>({enabled:t.enabled===!0,interval:Wa(typeof t.interval=="number"?t.interval:1),mode:t.mode==="random"?"random":"ordered"});function Va(t=fetch){const e=[],a=new Map;let n=0;return{assets:e,async add(r){if(!r.images.length)return;const i=[];for(const d of r.images){const p=Ye(d.path);if(!p)throw new Error("轮换池中有无法读取的图片地址");let u=a.get(p);if(u===void 0){const b=await t(p,{mode:"same-origin",redirect:"error"});if(!b.ok)throw new Error(`读不到轮换图片「${d.name}」`);const h=await b.blob();if(h.size>Le)throw new Error(`轮换图片「${d.name}」超过 12 MB`);const f=new Uint8Array(await h.arrayBuffer()),w=ta(f);if(!w)throw new Error(`轮换图片「${d.name}」不是支持的图片格式`);if(n+=Math.ceil(f.length/3)*4,n>Ze)throw new Error("轮换图片打包后超过 64 MB，请分批导出");u=e.push(`data:${w};base64,${Oa(f)}`)-1,a.set(p,u)}i.push({asset:u,...ea({...d})})}return{...aa(r),images:i}}}}function Qa(t){if(typeof t!="string"||t.length>Le*4/3+80)return;const e=t.indexOf(","),a=Ga.find(r=>t.slice(0,e)===`data:${r};base64`);if(!a)return;const n=t.slice(e+1);if(!(!n||n.length%4!==0||/[^A-Za-z0-9+/=]/.test(n)))try{const r=atob(n);if(r.length>Le)return;const i=Uint8Array.from(r,d=>d.charCodeAt(0));return ta(i)!==a?void 0:new File([i],"头像",{type:a})}catch{return}}function Ja(t,e){const a=new Map;let n=0;async function r(i){const d=Array.isArray(t)?t[i]:null;if(typeof d!="string"||n+d.length>Ze)return;n+=d.length;const p=Qa(d);if(p)try{return Ye((await e(p)).path)}catch{return}}return async i=>{if(!i||typeof i!="object")return{skipped:0};const d=i;if(!Array.isArray(d.images))return{skipped:0};const p=[];for(const b of d.images){if(!b||typeof b!="object"||!Number.isSafeInteger(b.asset)||b.asset<0)continue;a.has(b.asset)||a.set(b.asset,r(b.asset));const h=await a.get(b.asset);h&&p.push({path:h,...ea(b)})}const u=d.images.length-p.length;return p.length?{rotation:{...aa(d),images:p},skipped:u}:{skipped:u}}}const Z="st-persona-wardrobe",sa="third-party/st-persona-wardrobe",Ka="1.8.0",Ya=900*1e3,Ie="st_pw_last_update_check_ts",Zt="st_pw_update_available_cache",Xa=new Set(["现代都市","西幻奇幻","赛博科幻","古风仙侠","无限流/规则","古风","现代","西幻","科幻","无限流"]),ra=Object.freeze({enabled:!0,enhanceNativePersonaPanel:!0,takeoverChatPersonaSelector:!0,showTopbarButton:!1,showWandButton:!0,autoSwitchOnCharacterChat:!0,autoGroupSameName:!1,excludedAutoSameNames:[],autoCheckUpdate:!0,scanDepth:5,sortBy:"default",viewMode:"standard",collapsedSections:[],collapsedRightBlocks:[],groups:[],profiles:{},avatarUrlCache:{}}),Ee=6,s={initialized:!1,disposers:[],activeFilter:"all",collapsedSections:new Set,hydratedCollapsedFromSettings:!1,expandedBoundCharsForAvatar:new Set,popupObserver:null,pendingNewChatPersonaChoice:null,lastLukerPromptedChatKey:"",batchAssignTarget:null,searchQuery:"",selectedAvatarId:null,multiSelectMode:!1,multiSelectedIds:new Set,lastMultiClickedAvatarId:"",expandedTraitIdx:null,showStatsDetail:!1,isScanningHistory:!1,scanProgressText:"",hasCompletedAutoStatsScan:!1,autoStatsScanTimerId:null,cachedHostCharacters:[],lastUserInteractionAt:Date.now(),useRawNativeLeftList:!1,diskAvatarSet:null,diskAvatarFetched:!1,personaThumbnailUnsupported:!1,avatarCacheBust:new Map,resolvedExternalAvatars:new Map,whitePlaceholderIds:new Set,isHarvestingAvatars:!1,hasCompletedFullHarvestThisSession:!1,harvestTimerId:null,avatarCacheSaveTimer:null,_probeCanvas:null,lastLeftRenderedHtml:"",lastRightRenderedHtml:"",lastModalRenderedHtml:"",inlineOptions:null,savedInlineListScrollTop:0,desktopSidebarWidth:0,editorResizeObserver:null,savedModalListScrollTop:0,savedModalDetailScrollTop:0,lastUsageDirty:!1,lastExcludedOrphanCount:0,lastMergedDuplicateCount:0,worldbookCache:new Map,lastPromptInjectedSummary:[],minimizedReturnPill:null,updateAvailable:!1,updateDismissedThisSession:!1,updateScopeGlobal:!1,isCheckingUpdate:!1,isUpdatingExtension:!1,updateCheckTimerId:null,hasShownAutoUpdateToast:!1,hostPersonasModule:null,hostWorldInfoModule:null,hostPopupModule:null};function xe(){return!!(globalThis.__TAURITAVERN__||globalThis.__TAURITAVERN_MAIN_READY__||globalThis.__TAURI_RUNNING__||globalThis.__TAURI__)}async function na(){const t=globalThis.__TAURITAVERN__?.ready??globalThis.__TAURITAVERN_MAIN_READY__;if(t&&typeof t.then=="function")try{await Promise.race([t,new Promise(e=>setTimeout(e,8e3))])}catch(e){console.warn(`[${Z}] 等待 TauriTavern 就绪返回告警:`,e)}}function U(){s.lastLeftRenderedHtml="",s.lastRightRenderedHtml="",s.lastModalRenderedHtml=""}async function ft(){try{const t=V(),e=typeof t.getRequestHeaders=="function"?{...t.getRequestHeaders({omitContentType:!0})}:{};delete e["Content-Type"],delete e["content-type"];const a=await fetch("/api/avatars/get",{method:"POST",headers:e});if(a.ok){const n=await a.json();if(Array.isArray(n))return s.diskAvatarSet=new Set(n.map(r=>String(r||"").trim()).filter(Boolean)),s.diskAvatarFetched=!0,s.diskAvatarSet}}catch(t){console.warn(`[${Z}] 读取 /api/avatars/get 跳过:`,t)}return s.diskAvatarSet}function V(){const t=globalThis.SillyTavern?.getContext?.();if(!t)throw new Error(`[${Z}] SillyTavern.getContext() 不可用`);return t}async function vt(){if(!s.hostPersonasModule)try{s.hostPersonasModule=await import("/scripts/personas.js")}catch{try{s.hostPersonasModule=await import("/scripts/personas.js")}catch{}}if(!s.hostWorldInfoModule)try{s.hostWorldInfoModule=await import("/scripts/world-info.js")}catch{try{s.hostWorldInfoModule=await import("/scripts/world-info.js")}catch{}}if(!s.hostPopupModule)try{s.hostPopupModule=await import("/scripts/popup.js")}catch{try{s.hostPopupModule=await import("/scripts/popup.js")}catch{}}}function I(t){const e=globalThis.SillyTavern?.libs?.DOMPurify;return e?.sanitize?e.sanitize(String(t??"")):String(t??"").replaceAll("&","&amp;").replaceAll("<","&lt;").replaceAll(">","&gt;").replaceAll('"',"&quot;").replaceAll("'","&#39;")}function v(t){return String(t??"").replaceAll("&","&amp;").replaceAll('"',"&quot;").replaceAll("'","&#39;").replaceAll("<","&lt;").replaceAll(">","&gt;")}function oa(){if(document.querySelector("dialog[open]:not([closing])"))return!0;const t=document.querySelector("#dialogue_popup");return!!(t&&Sa(t))}async function te(t,e="",{subtitle:a="",placeholder:n=""}={}){const r=v(t||""),i=a?v(a):null,d=String(e??"");try{const p=V(),u=p.Popup||s.hostPopupModule?.Popup;if(typeof u?.show?.input=="function"){const f=await u.show.input(r,i,d,{placeholder:n,rows:1});return f==null?null:String(f)}const b=p.callGenericPopup||s.hostPopupModule?.callGenericPopup,h=p.POPUP_TYPE?.INPUT??s.hostPopupModule?.POPUP_TYPE?.INPUT??2;if(typeof b=="function"){const f=i?`<h3>${r}</h3><div>${i}</div>`:r,w=await b(f,h,d,{placeholder:n,rows:1});return w===!1||w===null||w===void 0?null:String(w)}}catch(p){console.warn(`[${Z}] Popup.show.input 降级:`,p)}return!xe()&&typeof window.prompt=="function"?window.prompt(a?`${t}
${a}`:t,d):null}async function St(t,e=""){const a=v(t||""),n=e?v(e):null;try{const r=V(),i=r.Popup||s.hostPopupModule?.Popup;if(typeof i?.show?.confirm=="function")return!!await i.show.confirm(a,n);const d=r.callGenericPopup||s.hostPopupModule?.callGenericPopup,p=r.POPUP_TYPE?.CONFIRM??s.hostPopupModule?.POPUP_TYPE?.CONFIRM??1;if(typeof d=="function"){const u=n?`<h3>${a}</h3><div>${n}</div>`:a;return!!await d(u,p)}}catch(r){console.warn(`[${Z}] Popup.show.confirm 降级:`,r)}return!xe()&&typeof window.confirm=="function"?window.confirm(e?`${t}
${e}`:t):!1}function K(){const t=V();t.extensionSettings[Z]||(t.extensionSettings[Z]=structuredClone(ra));const e=t.extensionSettings[Z];for(const[a,n]of Object.entries(ra))(!Object.hasOwn(e,a)||e[a]===void 0)&&(e[a]=structuredClone(n));if(Array.isArray(e.groups)||(e.groups=[]),Array.isArray(e.excludedAutoSameNames)||(e.excludedAutoSameNames=[]),e.autoGroupSameName=!!e.autoGroupSameName,Array.isArray(e.collapsedSections)||(e.collapsedSections=[]),Array.isArray(e.collapsedRightBlocks)||(e.collapsedRightBlocks=[]),["default","recent","duration","chats","fav","name"].includes(e.sortBy)||(e.sortBy="default"),["standard","compact","grid"].includes(e.viewMode)||(e.viewMode="standard"),s.hydratedCollapsedFromSettings||(s.collapsedSections=new Set(e.collapsedSections.map(a=>String(a||"").trim()).filter(Boolean)),s.hydratedCollapsedFromSettings=!0),(!e.profiles||typeof e.profiles!="object")&&(e.profiles={}),!e.avatarUrlCache||typeof e.avatarUrlCache!="object")e.avatarUrlCache={};else for(const[a,n]of Object.entries(e.avatarUrlCache))ut(n)&&delete e.avatarUrlCache[a];if(!e._cleanedLegacyPresetGroups){const a=new Set(Object.values(e.profiles).flatMap(n=>Array.isArray(n?.groups)?n.groups:[n?.group]).map(n=>String(n||"").trim()).filter(Boolean));e.groups=e.groups.filter(n=>!Xa.has(n)||a.has(n)),e._cleanedLegacyPresetGroups=!0}return e._migratedHideRedundantTopbar||(e.showTopbarButton=!1,e._migratedHideRedundantTopbar=!0),e._defaultCollapsedOtherCharsArchive||(e.collapsedSections.includes("other_chars_archive")||e.collapsedSections.push("other_chars_archive"),s.collapsedSections.add("other_chars_archive"),e._defaultCollapsedOtherCharsArchive=!0),e}function M(){try{V().saveSettingsDebounced?.()}catch(t){console.warn(`[${Z}] saveSettingsDebounced 失败:`,t)}}const Za=["--st-pw-base-tint","--st-pw-chat-tint","--st-pw-text","--st-pw-em","--st-pw-accent","--st-pw-dialog-bg","--st-pw-card-bg","--st-pw-card-inner-bg","--st-pw-header-bg","--st-pw-parent-header-bg","--st-pw-subfolder-bg","--st-pw-input-bg","--st-pw-pill-bg","--st-pw-pill-active-bg","--st-pw-btn-bg","--st-pw-hover-bg","--st-pw-selected-bg","--st-pw-badge-bg","--st-pw-border","--st-pw-border-subtle","--st-pw-border-strong","--st-pw-shadow"];function ia(t){const e=String(t||"").trim();if(!e||e==="transparent"||e==="none")return null;const a=e.match(/^rgba?\(\s*([\d.]+)\s*[, ]\s*([\d.]+)\s*[, ]\s*([\d.]+)(?:\s*[,/]\s*([\d.]+%?))?\s*\)$/i);if(a){const r=Math.max(0,Math.min(255,Math.round(Number(a[1])||0))),i=Math.max(0,Math.min(255,Math.round(Number(a[2])||0))),d=Math.max(0,Math.min(255,Math.round(Number(a[3])||0)));let p=1;if(a[4]!==void 0){const u=String(a[4]).trim();p=u.endsWith("%")?parseFloat(u)/100:parseFloat(u),Number.isNaN(p)&&(p=1)}return{r,g:i,b:d,a:Math.max(0,Math.min(1,p))}}const n=e.match(/^#([0-9a-f]{3,8})$/i);if(n){const r=n[1];if(r.length===3||r.length===4){const i=parseInt(r[0]+r[0],16),d=parseInt(r[1]+r[1],16),p=parseInt(r[2]+r[2],16),u=r.length===4?parseInt(r[3]+r[3],16)/255:1;return{r:i,g:d,b:p,a:u}}if(r.length===6||r.length===8){const i=parseInt(r.slice(0,2),16),d=parseInt(r.slice(2,4),16),p=parseInt(r.slice(4,6),16),u=r.length===8?parseInt(r.slice(6,8),16)/255:1;return{r:i,g:d,b:p,a:u}}}return null}function ee(t){if(!t)return .15;const e=a=>{const n=a/255;return n<=.03928?n/12.92:Math.pow((n+.055)/1.055,2.4)};return .2126*e(t.r)+.7152*e(t.g)+.0722*e(t.b)}function H(t,e,a=.5,n=1){const r=Math.max(0,Math.min(1,a)),i=1-r,d=Math.round(t.r*r+e.r*i),p=Math.round(t.g*r+e.g*i),u=Math.round(t.b*r+e.b*i);return n>=.999?`rgb(${d}, ${p}, ${u})`:`rgba(${d}, ${p}, ${u}, ${Number(n.toFixed(3))})`}function ge(){try{let t=function(x,L,C){const P=`${L}|${Object.values(C).join("|")}`;if(P!==E){E=P,x.getAttribute("data-st-pw-theme")!==L&&x.setAttribute("data-st-pw-theme",L);for(const[F,Q]of Object.entries(C))x.style.getPropertyValue(F)!==Q&&x.style.setProperty(F,Q)}};const e=document.documentElement;if(!e)return;const a=getComputedStyle(e),n=document.body?getComputedStyle(document.body):a,r=document.querySelector("#PersonaManagement")||document.querySelector(".drawer-content")||document.body,i=r?getComputedStyle(r):n;let d=null;try{d=V()?.powerUserSettings||globalThis.power_user||null}catch{d=globalThis.power_user||null}const p=(...x)=>{for(const L of x){const C=ia(L);if(C&&C.a>.04)return C}return null},u=p(a.getPropertyValue("--SmartThemeBlurTintColor"),d?.blur_tint_color,i?.backgroundColor,a.getPropertyValue("--SmartThemeChatTintColor"),d?.chat_tint_color,n?.backgroundColor)||{r:28,g:30,b:38,a:.95},b=p(a.getPropertyValue("--SmartThemeChatTintColor"),d?.chat_tint_color,u)||u,h=p(a.getPropertyValue("--SmartThemeBodyColor"),d?.main_text_color,i?.color,n?.color)||{r:230,g:233,b:240,a:1},f=p(a.getPropertyValue("--SmartThemeEmColor"),d?.italics_text_color,h)||h,w=p(a.getPropertyValue("--SmartThemeQuoteColor"),d?.quote_text_color,a.getPropertyValue("--SmartThemeUnderlinedColor"),d?.underlined_text_color,a.getPropertyValue("--SmartThemeEmColor"),d?.italics_text_color)||{r:96,g:165,b:250,a:1},$=ee(u),y=ee(b),S=ee(h),o=$>.48||y>.52||S<.36,l=document.querySelector("#PersonaManagement select.text_pole:not(.st-pw-sort-select)")||document.querySelector("#persona_connections_filter")||document.querySelector("select.text_pole"),c=l?ia(getComputedStyle(l).backgroundColor):null,m={r:255,g:255,b:255},g={r:30,g:41,b:59},_=w;let E="";if(o){const x=$>.42?u:{r:236,g:240,b:246},L=y>.45?b:x,C=ee(_)>.85?{r:Math.max(55,Math.min(165,x.r-75)),g:Math.max(70,Math.min(175,x.g-65)),b:Math.max(95,Math.min(195,x.b-45))}:_,P=c&&c.a>.15&&ee(c)>.55?H(c,m,.7,.94):H(m,L,.88,.94);t(e,"light",{"--st-pw-base-tint":H(x,m,.78,.96),"--st-pw-chat-tint":H(L,m,.82,.95),"--st-pw-text":H(h,g,.85,1),"--st-pw-em":H(f,C,.7,1),"--st-pw-accent":H(C,g,.88,1),"--st-pw-dialog-bg":H(x,m,.65,.97),"--st-pw-card-bg":H(m,x,.72,.86),"--st-pw-card-inner-bg":H(m,L,.82,.88),"--st-pw-header-bg":H(m,C,.84,.88),"--st-pw-parent-header-bg":H(m,C,.77,.92),"--st-pw-subfolder-bg":H(m,x,.8,.88),"--st-pw-input-bg":P,"--st-pw-pill-bg":H(m,C,.89,.88),"--st-pw-pill-active-bg":H(m,C,.73,.96),"--st-pw-btn-bg":H(m,x,.78,.9),"--st-pw-hover-bg":H(m,C,.82,.92),"--st-pw-selected-bg":H(m,C,.76,.95),"--st-pw-badge-bg":H(m,C,.83,.85),"--st-pw-border":H(C,h,.62,.25),"--st-pw-border-subtle":H(C,h,.55,.16),"--st-pw-border-strong":H(C,h,.75,.52),"--st-pw-shadow":"0 10px 30px rgba(15, 23, 42, 0.14)"})}else t(e,"dark",{"--st-pw-base-tint":H(u,_,.92,.96),"--st-pw-chat-tint":H(b,_,.92,.94),"--st-pw-text":H(h,m,.92,1),"--st-pw-em":H(f,_,.78,1),"--st-pw-accent":H(_,m,.9,1),"--st-pw-dialog-bg":H(u,_,.91,.97),"--st-pw-card-bg":H(b,_,.88,.72),"--st-pw-card-inner-bg":H(u,_,.92,.58),"--st-pw-header-bg":H(u,_,.82,.82),"--st-pw-parent-header-bg":H(u,_,.75,.88),"--st-pw-subfolder-bg":H(b,_,.9,.68),"--st-pw-input-bg":H(u,_,.92,.78),"--st-pw-pill-bg":H(b,_,.86,.76),"--st-pw-pill-active-bg":H(u,_,.68,.9),"--st-pw-btn-bg":H(b,_,.86,.78),"--st-pw-hover-bg":H(u,_,.76,.84),"--st-pw-selected-bg":H(u,_,.72,.88),"--st-pw-badge-bg":H(u,_,.74,.65),"--st-pw-border":H(_,m,.65,.24),"--st-pw-border-subtle":H(_,m,.55,.15),"--st-pw-border-strong":H(_,m,.8,.56),"--st-pw-shadow":"0 12px 38px rgba(0, 0, 0, 0.58)"})}catch(t){console.warn(`[${Z}] 同步宿主主题配色跳过:`,t)}}function ts(){try{lastAppliedPaletteSig="";const t=document.documentElement;if(!t)return;t.removeAttribute("data-st-pw-theme");for(const e of Za)t.style.removeProperty(e)}catch{}}function la(){ge();let t=0;const e=()=>{t||(t=window.setTimeout(()=>{t=0,ge()},180))},a=new MutationObserver(e);document.documentElement&&a.observe(document.documentElement,{attributes:!0,attributeFilter:["class","data-theme"]}),document.body&&a.observe(document.body,{attributes:!0,attributeFilter:["class"]}),s.disposers.push(()=>{t&&clearTimeout(t),a.disconnect()})}function Lt(t){const e=String(t??"").trim();if(!e)return"";const a=e.split("/").map(n=>n.trim()).filter(Boolean);return a.length===0?"":a.length===1?a[0]:`${a[0]}/${a.slice(1).join("·")}`}function rt(t){const e=Lt(t),a=e.indexOf("/");return a>0&&a<e.length-1?{fullName:e,parent:e.slice(0,a),child:e.slice(a+1),isSubgroup:!0}:{fullName:e,parent:e,child:"",isSubgroup:!1}}function ae(t){const e=new Map;for(const r of t){const i=rt(r.name);i.isSubgroup&&e.set(i.parent,(e.get(i.parent)||0)+1)}const a=[],n=new Map;for(const r of t){const i=rt(r.name),d=(e.get(i.parent)||0)>0;if(!i.isSubgroup&&!d){a.push({kind:"leaf",key:r.name,sectionId:r.id,group:r,uniqueCount:r.members.length});continue}let p=n.get(i.parent);p||(p={kind:"parent",key:i.parent,parentName:i.parent,sectionId:`gparent:${i.parent}`,directGroup:null,children:[],uniqueMemberIds:new Set,uniqueCount:0},n.set(i.parent,p),a.push(p));for(const u of r.members)p.uniqueMemberIds.add(u.avatarId);p.uniqueCount=p.uniqueMemberIds.size,i.isSubgroup?p.children.push({childName:i.child,group:r}):p.directGroup=r}return a}function es(t){const e=[],a=new Set,n=r=>{const i=rt(r);!i.parent||a.has(i.parent)||(a.add(i.parent),e.push(i.parent))};for(const r of t?.groups||[])n(r);for(const r of Object.values(t?.profiles||{}))for(const i of nt(r))n(i);return e}function Te(t){if(!(t instanceof Map)||t.size===0)return!1;const e=K(),a=i=>t.has(i)?t.get(i):i,n=[],r=new Set;for(const i of e.groups||[]){const d=Lt(a(i));d&&!r.has(d)&&(r.add(d),n.push(d))}for(const i of t.values()){const d=Lt(i);d&&!r.has(d)&&(r.add(d),n.push(d))}e.groups=n;for(const i of Object.values(e.profiles||{})){if(!i||typeof i!="object")continue;const d=nt(i);d.some(p=>t.has(p))&&Dt(i,d.map(a))}if(s.activeFilter.startsWith("group:")){const i=s.activeFilter.slice(6);if(t.has(i)){const d=Lt(t.get(i)),p=rt(i),u=rt(d);!p.isSubgroup&&u.isSubgroup?s.activeFilter=`gparent:${u.parent}`:d&&(s.activeFilter=`group:${d}`)}}for(const i of t.values()){const d=rt(i);d.isSubgroup&&s.collapsedSections.delete(`gparent:${d.parent}`),d.fullName&&s.collapsedSections.delete(`group:${d.fullName}`)}return!0}function ca(t,e=""){const a=[],n=new Set,r=i=>{const d=Lt(i);!d||n.has(d)||(n.add(d),a.push(d))};if(Array.isArray(t))for(const i of t)r(i);else typeof e=="string"&&e.trim()&&r(e);return a}function nt(t){return!t||typeof t!="object"?[]:ca(t.groups,t.group)}function Dt(t,e){if(!t||typeof t!="object")return[];const a=ca(Array.isArray(e)?e:[e]);return t.groups=a,t.group=a[0]||"",a}function Pe(t,e){const a=String(e??"").trim();return a?nt(t).includes(a):!1}function zt(t,e){const a=String(e??"").trim();if(!a||!t)return nt(t);const n=nt(t);return n.includes(a)||n.push(a),Dt(t,n)}function se(t,e){const a=String(e??"").trim();if(!a||!t)return nt(t);const n=nt(t).filter(r=>r!==a);return Dt(t,n)}function da(t,{excludeGroup:e="",maxVisible:a=1}={}){const n=nt(t),r=e?n.filter(u=>u!==e):n;if(r.length===0)return"";const i=r.slice(0,a),d=r.length-i.length,p=e?"也在:":"";return i.map(u=>`<span class="st-pw-tiny-tag" title="所属分组：${v(n.join(" / "))}">${p}${I(u)}</span>`).join("")+(d>0?`<span class="st-pw-tiny-tag" title="所属分组：${v(n.join(" / "))}">+${d}组</span>`:"")}function ot(t){const e=K();e.profiles[t]||(e.profiles[t]={favorite:!1,group:"",groups:[],tags:[],boundCharacters:[],note:"",extraWorldbooks:[],traits:[],presets:[],activePresetId:"",lastUsedAt:0,usageStats:{chats:{},extraLiveMs:0}});const a=e.profiles[t];return typeof a.favorite!="boolean"&&(a.favorite=!1),typeof a.group!="string"&&(a.group=""),Dt(a,Array.isArray(a.groups)?a.groups:a.group?[a.group]:[]),Array.isArray(a.tags)||(a.tags=[]),Array.isArray(a.boundCharacters)||(a.boundCharacters=[]),typeof a.note!="string"&&(a.note=""),Array.isArray(a.extraWorldbooks)||(a.extraWorldbooks=[]),Array.isArray(a.traits)||(a.traits=[]),Array.isArray(a.presets)||(a.presets=[]),typeof a.activePresetId!="string"&&(a.activePresetId=""),typeof a.lastUsedAt!="number"&&(a.lastUsedAt=0),(!a.usageStats||typeof a.usageStats!="object")&&(a.usageStats={chats:{},extraLiveMs:0}),(!a.usageStats.chats||typeof a.usageStats.chats!="object")&&(a.usageStats.chats={}),typeof a.usageStats.extraLiveMs!="number"&&(a.usageStats.extraLiveMs=0),a}function qe(t){const e=Math.max(0,Number(t)||0);return e<=0?"0分":e<6e4?"<1分":e<36e5?`${Math.round(e/6e4)}分`:`${(e/36e5).toFixed(1).replace(/\.0$/,"")}h`}function Me(t){const e=Math.max(0,Number(t)||0);if(e<=0)return"0 分";if(e<6e4)return`${Math.max(1,Math.round(e/1e3))} 秒`;const a=Math.floor(e/6e4);if(a<60){const i=Math.round(e%6e4/1e3);return i>0?`${a} 分 ${i} 秒`:`${a} 分钟`}const n=Math.floor(a/60),r=a%60;return r>0?`${n} 小时 ${r} 分`:`${n} 小时`}function Ut(t){const e=ot(t),a=Object.values(e.usageStats?.chats||{}).filter(h=>h&&typeof h=="object"&&h.charName),n=new Map;let r=0,i=0,d=0,p=Math.max(0,Number(e.usageStats?.extraLiveMs)||0),u=0;for(const h of a){r++;const f=Math.max(0,Number(h.userMsgs)||0),w=Math.max(0,Number(h.aiMsgs)||0),$=Math.max(0,Number(h.durationMs)||0),y=Math.max(0,Number(h.lastChatAt)||0);i+=f,d+=w,p+=$,y>u&&(u=y);const S=String(h.charName).trim().toLowerCase();n.has(S)||n.set(S,{charName:h.charName,charAvatar:h.charAvatar||"",chatCount:0,userMsgs:0,aiMsgs:0,durationMs:0,lastChatAt:0});const o=n.get(S);o.chatCount++,o.userMsgs+=f,o.aiMsgs+=w,o.durationMs+=$,y>o.lastChatAt&&(o.lastChatAt=y)}const b=[...n.values()].sort((h,f)=>f.durationMs-h.durationMs||f.chatCount-h.chatCount);return{charCount:b.length,chatCount:r,userMsgs:i,aiMsgs:d,totalMsgs:i+d,durationMs:p,lastChatAt:u,byCharacter:b}}function yt(){try{const t=K();t.collapsedSections=[...s.collapsedSections],M()}catch{}}function jt(t){try{const e=K();return Array.isArray(e.collapsedRightBlocks)&&e.collapsedRightBlocks.includes(t)}catch{return!1}}function as(t){if(!t)return;const e=K();Array.isArray(e.collapsedRightBlocks)||(e.collapsedRightBlocks=[]);const a=e.collapsedRightBlocks.indexOf(t);a!==-1?e.collapsedRightBlocks.splice(a,1):e.collapsedRightBlocks.push(t),M(),U()}function lt(t,e="default"){if(!Array.isArray(t)||t.length<=1||!e||e==="default")return t;const a=new Map,n=r=>(a.has(r.avatarId)||a.set(r.avatarId,Ut(r.avatarId)),a.get(r.avatarId));return[...t].sort((r,i)=>{if(e==="fav"){const d=!!r.meta?.favorite,p=!!i.meta?.favorite;if(d!==p)return d?-1:1}else if(e==="recent"){const d=n(r),p=n(i),u=Math.max(Number(r.meta?.lastUsedAt)||0,d.lastChatAt||0,r.isActive?1:0),b=Math.max(Number(i.meta?.lastUsedAt)||0,p.lastChatAt||0,i.isActive?1:0);if(b!==u)return b-u}else if(e==="duration"){const d=n(r),p=n(i);if(p.durationMs!==d.durationMs)return p.durationMs-d.durationMs;if(p.chatCount!==d.chatCount)return p.chatCount-d.chatCount}else if(e==="chats"){const d=n(r),p=n(i);if(p.chatCount!==d.chatCount)return p.chatCount-d.chatCount;if(p.charCount!==d.charCount)return p.charCount-d.charCount;if(p.durationMs!==d.durationMs)return p.durationMs-d.durationMs}else if(e==="name")return String(r.name||"").localeCompare(String(i.name||""),"zh-CN",{numeric:!0,sensitivity:"base"});return 0})}function pa(t){const e=[...new Set((t.groups||[]).map(a=>Lt(a)).filter(Boolean))];for(const a of Object.values(t.profiles||{}))for(const n of nt(a))n&&!e.includes(n)&&e.push(n);return e}function ss(t,e){const a=Lt(t);if(!a)return;const n=K(),r=pa(n),i=rt(a);if(i.isSubgroup){const d=[];for(let b=0;b<r.length;b++){const h=rt(r[b]);h.isSubgroup&&h.parent===i.parent&&d.push(b)}const p=d.findIndex(b=>r[b]===a);if(p===-1)return;const u=d.map(b=>r[b]);if(e==="top"&&p>0)u.splice(p,1),u.unshift(a);else if(e==="up"&&p>0)[u[p-1],u[p]]=[u[p],u[p-1]];else if(e==="down"&&p<u.length-1)[u[p+1],u[p]]=[u[p],u[p+1]];else return;d.forEach((b,h)=>{r[b]=u[h]}),n.groups=r,U(),M(),j();return}ua(a,e)}function ua(t,e){const a=String(t||"").trim();if(!a)return;const n=K(),r=pa(n),i=[],d=new Map;for(const u of r){const b=rt(u).parent;let h=d.get(b);h||(h={key:b,items:[]},d.set(b,h),i.push(h)),h.items.push(u)}const p=i.findIndex(u=>u.key===a);if(p!==-1){if(e==="top"&&p>0){const[u]=i.splice(p,1);i.unshift(u)}else if(e==="up"&&p>0)[i[p-1],i[p]]=[i[p],i[p-1]];else if(e==="down"&&p<i.length-1)[i[p+1],i[p]]=[i[p],i[p+1]];else return;n.groups=i.flatMap(u=>u.items),U(),M(),j()}}const ma=new Set(["","unused","system","assistant","{{user}}","<user>"]);function Ne(t){if(t==null||t==="")return 0;if(typeof t=="number"&&Number.isFinite(t)&&t>0)return t<1e11?Math.round(t*1e3):t;const e=String(t).trim();if(!e)return 0;if(/^\d{10,13}$/.test(e)){const d=Number(e);if(Number.isFinite(d)&&d>0)return d<1e11?d*1e3:d}const a=Date.parse(e);if(Number.isFinite(a)&&a>0)return a;const n=e.replace(/(\d)(am|pm)\b/i,"$1 $2");if(n!==e){const d=Date.parse(n);if(Number.isFinite(d)&&d>0)return d}const r=e.match(/(\d{4})[-/](\d{1,2})[-/](\d{1,2})\s*@?\s*(\d{1,2})h\s*(\d{1,2})m(?:\s*(\d{1,2})s)?/i);if(r)return new Date(Number(r[1]),Number(r[2])-1,Number(r[3]),Number(r[4]),Number(r[5]),Number(r[6]||0)).getTime();const i=e.match(/(\d{4})年(\d{1,2})月(\d{1,2})日\s*(\d{1,2}):(\d{1,2})(?::(\d{1,2}))?/);return i?new Date(Number(i[1]),Number(i[2])-1,Number(i[3]),Number(i[4]),Number(i[5]),Number(i[6]||0)).getTime():0}function Ue(t){let e=String(t||"").trim();if(!e)return"";e=e.replace(/\\/g,"/");const a=e.lastIndexOf("/");a!==-1&&(e=e.slice(a+1));const n=e.indexOf("?");n!==-1&&(e=e.slice(0,n));const r=e.indexOf("#");return r!==-1&&(e=e.slice(0,r)),e.trim()}function rs(t){if(!t||typeof t=="boolean")return"";const e=String(t).trim();if(!e)return"";const a=e.toLowerCase();if(a==="false"||a==="true"||a==="null"||a==="undefined"||a==="unused")return"";if(e.includes("?"))try{const i=new URL(e,globalThis.location?.origin&&globalThis.location.origin!=="null"?globalThis.location.origin:"http://127.0.0.1/"),d=i.searchParams.get("file")||i.searchParams.get("avatar")||"";if(d.trim())return Ue(d)}catch{}let n=e;try{n=decodeURIComponent(e)}catch{}const r=Ue(n);return!r||r.toLowerCase()==="thumbnail"?"":r}function ns(t,e,a,n){const r=rs(t)||Ue(t);if(!r)return"";if(e.has(r))return r;const i=r.toLowerCase();if(a.has(i))return a.get(i);const d=i.replace(/\.(png|webp|jpg|jpeg|gif|avif)$/i,"");return d&&n.has(d)?n.get(d):""}function je({charName:t,charAvatar:e,chatId:a,headerObj:n,messages:r,allPersonas:i,fallbackAvatarId:d="",unattributedUserFallbackId:p=""}){if(!t||!a||!Array.isArray(r)||r.length===0)return!1;const u=new Map(i.map(N=>[N.avatarId,N])),b=new Map(i.map(N=>[N.avatarId.toLowerCase(),N.avatarId])),h=new Map;for(const N of i){const J=N.avatarId.toLowerCase().replace(/\.(png|webp|jpg|jpeg|gif|avif)$/i,"");J&&!h.has(J)&&h.set(J,N.avatarId)}const f=N=>ns(N,u,b,h),w=N=>{const J=String(N||"").trim().toLowerCase();if(!J||ma.has(J))return null;let B=i.filter(tt=>tt.name.trim().toLowerCase()===J);return B.length===0&&(B=i.filter(tt=>tt.title&&tt.title.trim().toLowerCase()===J)),B.length===0?null:B.length===1?B[0].avatarId:(B.find(tt=>tt.meta.boundCharacters.some(T=>T.toLowerCase()===t.toLowerCase()))||B[0]).avatarId},$=f(d),y=f(p),S=n?.chat_metadata||{};let o="";const l=f(S?.luker_last_user_persona?.avatar),c=f(S?.persona||S?.user_avatar||S?.tainted_persona);l?o=l:c?o=c:S?.luker_last_user_persona?.name?o=w(S.luker_last_user_persona.name)||"":n?.user_name&&!ma.has(String(n.user_name).trim().toLowerCase())&&(o=w(n.user_name)||"");const m=[];let g=0,_=0,E=0,x=0;const L=new Map;for(const N of r){if(!N||typeof N!="object"||N.is_system)continue;const J=Ne(N.send_date??N.timestamp??N.date);J>0&&(m.push(J),J>x&&(x=J));const B=Ne(N.gen_started??N.extra?.gen_started),tt=Ne(N.gen_finished??N.extra?.gen_finished);if(B>0&&tt>B&&tt-B<6e5&&(g+=tt-B),N.is_user){_++;let T=f(N.force_avatar)||f(N.extra?.persona||N.persona);!T&&N.name&&(T=w(N.name)||""),T||(T=o||$),T||(String(N.name||"").trim().toLowerCase()==="user"&&u.has("user-default.png")?T="user-default.png":y&&(T=y)),T&&u.has(T)&&L.set(T,(L.get(T)||0)+1)}else E++}if(L.size===0){const N=o||$;N&&u.has(N)&&(_>0||E>0)&&L.set(N,_)}if(L.size===0)return!1;m.sort((N,J)=>N-J);let C=0;if(m.length>=2){for(let N=1;N<m.length;N++){const J=m[N]-m[N-1];J>0&&(C+=J<=10*6e4?J:9e4)}C+=45e3}else(_>0||E>0)&&(C=_*6e4+E*2e4);const P=Math.max(C,g),F=Math.max(1,[...L.values()].reduce((N,J)=>N+J,0)),Q=`${e||t}::${a}`;let W=!1;for(const[N,J]of L.entries()){const B=L.size===1?1:Math.max(.1,J/F),tt=ot(N),T=tt.usageStats.chats[Q],R=Math.round(P*B),Y=Math.round(E*B),z=Math.max(T?.durationMs||0,R),$t=x||T?.lastChatAt||Date.now();(!T||T.userMsgs!==J||T.aiMsgs!==Y||z-(T.durationMs||0)>=3e4||T.charName!==t)&&(W=!0),tt.usageStats.chats[Q]={charName:t,charAvatar:e||"",chatId:a,userMsgs:J,aiMsgs:Y,durationMs:z,lastChatAt:$t}}return W}function ba(t){if(Array.isArray(t))return t;if(t&&typeof t=="object"){if(Array.isArray(t.messages))return t.messages;if(Array.isArray(t.chat))return t.chat}return[]}function Ft(){try{const t=V(),e=Array.isArray(t.chat)?t.chat:[];if(e.length===0)return;let a="",n="",r="";if(t.groupId){const b=(Array.isArray(t.groups)?t.groups:[]).find(f=>String(f?.id)===String(t.groupId));if(!b)return;const h=String(b.name||b.id||"").trim();if(!h)return;a=`${h} (群聊)`,n=String(b.avatar_url||`group:${b.id}`).trim(),r=String(b.chat_id||t.chatId||(typeof t.getCurrentChatId=="function"?t.getCurrentChatId():"")||"").replace(/\.jsonl$/i,"").trim()}else{const b=It();if(!b?.name)return;const h=(Array.isArray(t.characters)?t.characters:[])[b.index];a=b.name,n=b.avatar,r=String(t.chatId||h?.chat||(typeof t.getCurrentChatId=="function"?t.getCurrentChatId():"")||"").replace(/\.jsonl$/i,"").trim()}if(!r)return;const i=at();if(i.length===0)return;const d=dt(),p=t.powerUserSettings||globalThis.power_user||{},u=d||p.default_persona||i[0]?.avatarId||"";je({charName:a,charAvatar:n,chatId:r,headerObj:{user_name:t.name1,chat_metadata:t.chatMetadata||globalThis.chat_metadata||{}},messages:e,allPersonas:i,fallbackAvatarId:d,unattributedUserFallbackId:u})&&(U(),M())}catch(t){console.warn(`[${Z}] 记录当前聊天统计跳过:`,t)}}async function ha({silent:t=!1}={}){if(!s.isScanningHistory){s.isScanningHistory=!0,t||(s.scanProgressText="准备扫描…",U(),j());try{await ft();const e=V(),a=typeof e.getRequestHeaders=="function"?e.getRequestHeaders():{"Content-Type":"application/json"};let n=Array.isArray(e.characters)?e.characters:[];if(n.length>0)s.cachedHostCharacters=n;else try{const f=await fetch("/api/characters/all",{method:"POST",headers:a,body:JSON.stringify({})});if(f.ok){const w=await f.json();Array.isArray(w)&&w.length>0&&(n=w,s.cachedHostCharacters=w)}}catch{}const r=Array.isArray(e.groups)?e.groups:[],i=at(),d=e.powerUserSettings||globalThis.power_user||{},p=dt(),u=d.default_persona||p||(i.length===1?i[0].avatarId:"");let b=0,h=0;for(let f=0;f<n.length;f++){const w=n[f],$=String(w?.name||"").trim(),y=String(w?.avatar||"").trim();if(!$||!y)continue;t||(s.scanProgressText=`扫描中 (${f+1}/${n.length})：${$}`,Ct({forceRight:!0}));let S=[];try{const m=await fetch("/api/characters/chats",{method:"POST",headers:a,body:JSON.stringify({avatar_url:y,ch_name:$,metadata:!0})});if(m.ok){const g=await m.json();S=Array.isArray(g)?g:Object.values(g||{})}}catch{}if(!Array.isArray(S)||S.length===0)continue;let o=!1;const l=i.filter(m=>m.meta.boundCharacters.some(g=>g.toLowerCase()===$.toLowerCase())),c=l.length===1?l[0].avatarId:"";for(const m of S){const g=String(m?.file_name||m?.file_id||"").trim();if(!g)continue;const _=g.replace(/\.jsonl$/i,"");try{const E=await fetch("/api/chats/get",{method:"POST",headers:a,body:JSON.stringify({ch_name:$,file_name:_,avatar_url:y,allow_not_found:!0})});if(!E.ok)continue;const x=ba(await E.json());if(!Array.isArray(x)||x.length===0)continue;const L=x[0],C=L&&typeof L=="object"&&!Object.hasOwn(L,"mes")&&(Object.hasOwn(L,"user_name")||Object.hasOwn(L,"chat_metadata")),P=C?{...L,chat_metadata:{...m?.chat_metadata||{},...L.chat_metadata||{}}}:{chat_metadata:m?.chat_metadata||{}},F=C?x.slice(1):x;if(F.length===0)continue;je({charName:$,charAvatar:y,chatId:_,headerObj:P,messages:F,allPersonas:i,fallbackAvatarId:c,unattributedUserFallbackId:c||u})&&(h++,o=!0)}catch{}}o&&b++}for(let f=0;f<r.length;f++){const w=r[f],$=String(w?.name||w?.id||"").trim();if(!$)continue;const y=`${$} (群聊)`,S=String(w?.avatar_url||`group:${w.id}`).trim(),o=new Set;if(w?.chat_id&&o.add(String(w.chat_id).replace(/\.jsonl$/i,"").trim()),Array.isArray(w?.chats))for(const g of w.chats){const _=String(g||"").replace(/\.jsonl$/i,"").trim();_&&o.add(_)}if(o.size===0)continue;const l=i.filter(g=>g.meta.boundCharacters.some(_=>_.toLowerCase()===$.toLowerCase())),c=l.length===1?l[0].avatarId:"";let m=!1;for(const g of o)try{const _=await fetch("/api/chats/group/get",{method:"POST",headers:a,body:JSON.stringify({id:g,allow_not_found:!0})});if(!_.ok)continue;const E=ba(await _.json());if(!Array.isArray(E)||E.length===0)continue;const x=E[0],L=x&&typeof x=="object"&&!Object.hasOwn(x,"mes")&&(Object.hasOwn(x,"user_name")||Object.hasOwn(x,"chat_metadata")),C=L?x:{chat_metadata:{}},P=L?E.slice(1):E;if(P.length===0)continue;je({charName:y,charAvatar:S,chatId:g,headerObj:C,messages:P,allPersonas:i,fallbackAvatarId:c,unattributedUserFallbackId:c||u})&&(h++,m=!0)}catch{}m&&b++}if(Ft(),n.length>0||r.length>0){const f=K();f._autoScannedStatsVersion=2}M(),t||globalThis.toastr?.success?.(`历史统计回溯完成：共扫描识别 ${b} 个角色/群聊、${h} 个聊天档`)}catch(e){console.error(`[${Z}] 历史聊天扫描异常:`,e),t||globalThis.toastr?.error?.(`扫描出错：${e.message}`)}finally{s.isScanningHistory=!1,s.scanProgressText="",U(),j()}}}function re(t=500){if(!(s.isScanningHistory||s.hasCompletedAutoStatsScan)){if(K()._autoScannedStatsVersion===2){s.hasCompletedAutoStatsScan=!0;return}s.autoStatsScanTimerId||(s.autoStatsScanTimerId=setTimeout(async()=>{if(s.autoStatsScanTimerId=null,!(s.isScanningHistory||s.hasCompletedAutoStatsScan))try{s.hasCompletedAutoStatsScan=!0,await ha({silent:!0})}catch{}},t))}}function ne(){try{const t=V(),e=Array.isArray(t.characters)&&t.characters.length>0?t.characters:s.cachedHostCharacters,a=t.characterId!==void 0&&t.characterId!==null?Number(t.characterId):-1,n=r=>r?typeof t.getThumbnailUrl=="function"?t.getThumbnailUrl("avatar",r):`/characters/${encodeURIComponent(r)}`:"";return e.map((r,i)=>({index:i,name:String(r?.name||"").trim(),avatar:String(r?.avatar||"").trim(),avatarUrl:n(r?.avatar),isCurrent:i===a&&Array.isArray(t.characters)&&t.characters.length>0})).filter(r=>r.name)}catch{return[]}}function It(){return ne().find(t=>t.isCurrent)||null}function Re(){const t=new Set;try{const a=V();if(typeof a.getWorldInfoNames=="function")for(const n of a.getWorldInfoNames())typeof n=="string"&&n.trim()&&t.add(n.trim())}catch{}if(Array.isArray(s.hostWorldInfoModule?.world_names))for(const a of s.hostWorldInfoModule.world_names)typeof a=="string"&&a.trim()&&t.add(a.trim());if(Array.isArray(globalThis.world_names))for(const a of globalThis.world_names)typeof a=="string"&&a.trim()&&t.add(a.trim());const e=["#world_editor_select option","#persona_description_lorebook option","#character_world option"];for(const a of e)document.querySelectorAll(a).forEach(n=>{const r=(n.textContent||"").trim(),i=(n.value||"").trim();r&&!r.startsWith("---")&&!r.startsWith("Select")&&!r.includes("None")&&!r.includes("无")&&i!==""&&t.add(r)});return[...t].sort((a,n)=>a.localeCompare(n,"zh-CN"))}function dt(){if(typeof s.hostPersonasModule?.user_avatar=="string"&&s.hostPersonasModule.user_avatar.trim())return s.hostPersonasModule.user_avatar.trim();if(typeof globalThis.user_avatar=="string"&&globalThis.user_avatar.trim())return globalThis.user_avatar.trim();const t=document.querySelector("#user_avatar_block .avatar-container.selected[data-avatar-id]");if(t)return t.getAttribute("data-avatar-id")||"";try{const e=V(),a=e.powerUserSettings||globalThis.power_user;if(a?.chat_metadata?.persona)return a.chat_metadata.persona;if(e.chatMetadata?.persona)return e.chatMetadata.persona;if(a?.personas&&typeof a.personas=="object"){const n=Object.entries(a.personas),r=n.find(([d,p])=>{const u=a.persona_descriptions?.[d]?.description??"";return p===e.name1&&u===(a.persona_description??"")});if(r)return r[0];const i=n.find(([d,p])=>p===e.name1);if(i)return i[0]}if(a?.default_persona)return a.default_persona}catch{}return""}function os(){if(!s.personaThumbnailUnsupported)try{const t=document.querySelector("#user_avatar_block .avatar-container[data-avatar-id] img[src]")?.getAttribute("src")||"";t&&t.includes("User Avatars/")&&!t.includes("thumbnail")&&(s.personaThumbnailUnsupported=!0)}catch{}}function Rt(t){const e=String(t||"").trim();if(!e)return"img/ai4.png";const a=s.avatarCacheBust.get(e);return`User Avatars/${encodeURIComponent(e)}${a?`?t=${a}`:""}`}function fa(t){const e=String(t||"").trim();if(!e||e==="none")return"";const a=e.match(/url\((['"]?)(.*?)\1\)/i)?.[2]?.trim()||"";return ut(a)?"":a}function ut(t){const e=String(t||"").trim();return!!(!e||e.includes("R0lGODlhAQAB")||e.includes("R0lGODdhAQAB")||e.includes("iVBORw0KGgoAAAANSUhEUgAAAAEAAAAB")||e.startsWith("data:image/")&&e.length<240||e==="about:blank")}function Oe(t){if(!t||typeof t.getAttribute!="function")return"";for(const e of["data-src","data-lazy-src","data-original","data-url","data-echo","data- lazy"]){const a=String(t.getAttribute(e)||"").trim();if(a&&!ut(a))return a}return""}function wa(t){if(typeof t!="string")return!1;const e=t.trim();return!e||e.length>2e6||ut(e)?!1:e.startsWith("https://")||e.startsWith("http://")||e.startsWith("data:image/")||e.startsWith("blob:")||e.startsWith("/user/images/")||e.startsWith("user/images/")||e.startsWith("/assets/")||e.startsWith("assets/")?!0:/\.(png|webp|jpg|jpeg|gif|avif|svg)(\?.*)?$/i.test(e)}function Ot(t,e){const a=String(t||"").trim();if(!a||ut(a)||a.endsWith("img/ai4.png")||a==="img/ai4.png")return!1;if(a.startsWith("blob:")||a.startsWith("data:image/"))return!0;const n=String(e||"").trim(),r=encodeURIComponent(n);try{const i=new URL(a,globalThis.location?.href||"http://127.0.0.1/");if(!(!globalThis.location?.origin||globalThis.location.origin==="null"||i.origin===globalThis.location.origin))return!0;const d=i.pathname||"";if(d.endsWith("/thumbnail")&&i.searchParams.get("type")==="persona"){const p=i.searchParams.get("file")||"";return!!(n&&p&&p!==n)}return d.includes("/User%20Avatars/")||d.includes("/User Avatars/")?!!(n&&!d.endsWith(`/${r}`)&&!d.endsWith(`/${n}`)):!0}catch{return!a.includes("thumbnail?type=persona")&&!a.includes(`User Avatars/${r}`)&&!a.includes(`User Avatars/${n}`)}}function is(t){const e=String(t||"").trim();return!e||e.startsWith("blob:")||ut(e)?!1:e.startsWith("data:image/")?e.length<=48e3:!0}function ls(){s.avatarCacheSaveTimer&&clearTimeout(s.avatarCacheSaveTimer),s.avatarCacheSaveTimer=setTimeout(()=>{s.avatarCacheSaveTimer=null,M()},1500)}function Gt(t,e){const a=String(t||"").trim(),n=String(e||"").trim();if(!a||!n||ut(n))return!1;const r=s.resolvedExternalAvatars.get(a);s.resolvedExternalAvatars.set(a,n),s.whitePlaceholderIds.delete(a);try{const i=K();is(n)&&i.avatarUrlCache[a]!==n&&(i.avatarUrlCache[a]=n,ls())}catch{}if(r!==n){try{const i=globalThis.CSS?.escape?globalThis.CSS.escape(a):a.replaceAll('"','\\"');document.querySelectorAll(`#st_pw_inline_left_panel img[data-avatar-id="${i}"], #stm_pw_wardrobe_modal img[data-avatar-id="${i}"], #st_pw_native_persona_helper img[data-avatar-id="${i}"]`).forEach(d=>{d.getAttribute("src")!==n&&(d.dataset.triedExt="1",d.classList.remove("st-pw-placeholder-pending"),d.setAttribute("src",n))})}catch{}return!0}return!1}function oe(){let t=0;try{const e=V(),a=e.powerUserSettings||globalThis.power_user||{},n=a.personas&&typeof a.personas=="object"?a.personas:{},r=a.persona_descriptions&&typeof a.persona_descriptions=="object"?a.persona_descriptions:{},i=new Set([...Object.keys(n),...Object.keys(r),...s.diskAvatarSet instanceof Set?[...s.diskAvatarSet]:[]]);if(i.size===0)return 0;const d=b=>{if(wa(b))return b.trim();if(b&&typeof b=="object"&&!Array.isArray(b)){for(const h of["avatarUrl","avatar_url","cloudAvatar","cloud_avatar","customAvatar","custom_avatar","url","src","image","img","icon"])if(wa(b[h]))return b[h].trim()}return""};for(const b of i){const h=r[b];if(!h||typeof h!="object")continue;const f=d(h);f&&Ot(f,b)&&Gt(b,f)&&t++}const p=(b,h=0)=>{if(!b||typeof b!="object"||h>3)return;if(Array.isArray(b)){if(b.length>2e3)return;for(const w of b){if(!w||typeof w!="object")continue;const $=String(w.avatarId||w.avatar||w.id||w.key||w.file||"").trim();if($&&i.has($)){const y=d(w);y&&Ot(y,$)&&Gt($,y)&&t++}}return}const f=Object.entries(b);if(!(f.length>3e3))for(const[w,$]of f){if(i.has(w)){const y=d($);if(y&&Ot(y,w)){Gt(w,y)&&t++;continue}}$&&typeof $=="object"&&p($,h+1)}},u=e.extensionSettings||{};for(const[b,h]of Object.entries(u))b===Z||!h||typeof h!="object"||p(h,0);if(typeof globalThis.localStorage<"u")for(let b=0;b<globalThis.localStorage.length;b++){const h=globalThis.localStorage.key(b)||"";if(!/avatar|persona|tuchuang|cloud|img|pic|图床|头像|人设/i.test(h)||h.includes(Z))continue;const f=globalThis.localStorage.getItem(h)||"";if(!(!f||f.length>2e6||f[0]!=="{"&&f[0]!=="["))try{p(JSON.parse(f),0)}catch{}}}catch{}return t}function ga(t){try{if(!(t instanceof HTMLImageElement)||!t.complete)return!1;const e=t.naturalWidth||0,a=t.naturalHeight||0;if(e===0||a===0)return!1;if(e<=4&&a<=4)return!0;if(!s._probeCanvas&&typeof document.createElement=="function"){const w=document.createElement("canvas");typeof w.getContext=="function"&&(w.width=6,w.height=6,s._probeCanvas=w)}const n=s._probeCanvas?.getContext?.("2d",{willReadFrequently:!0});if(!n)return!1;n.clearRect(0,0,6,6),n.drawImage(t,0,0,6,6);const r=n.getImageData(0,0,6,6).data;let i=255,d=0,p=255,u=0,b=255,h=0,f=255;for(let w=0;w<r.length;w+=4){const $=r[w],y=r[w+1],S=r[w+2],o=r[w+3];$<i&&(i=$),$>d&&(d=$),y<p&&(p=y),y>u&&(u=y),S<b&&(b=S),S>h&&(h=S),o<f&&(f=o)}return f===0&&d===0&&u===0&&h===0||f>=240&&i>=235&&p>=235&&b>=235&&d-i<=6&&u-p<=6&&h-b<=6}catch{return!1}}function ie(){let t=0;try{const e=document.querySelector("#user_avatar_block");if(!e)return 0;e.querySelectorAll(".avatar-container[data-avatar-id]").forEach(a=>{const n=a.getAttribute("data-avatar-id")?.trim();if(!n)return;const r=a.querySelector(".avatar"),i=a.querySelectorAll("img");for(const d of i){const p=Oe(d),u=[p,d.getAttribute("src"),d.currentSrc];for(const h of u){const f=String(h||"").trim();if(!(!f||ut(f))&&Ot(f,n)){Gt(n,f)&&t++;return}}const b=String(p||d.currentSrc||d.getAttribute("src")||"").trim();if(b&&!ut(b)&&s.whitePlaceholderIds.has(n)&&(p||d.complete&&d.naturalWidth>4&&!ga(d))){s.whitePlaceholderIds.delete(n),s.avatarCacheBust.set(n,Date.now()),Gt(n,`${b}${b.includes("?")?"&":"?"}t=${Date.now()}`),t++;return}}for(const d of[r,a]){if(!d)continue;const p=fa(d.style?.backgroundImage);if(p&&Ot(p,n)){Gt(n,p)&&t++;return}}})}catch{}return t}function ve(t){t&&(t.classList?.remove?.("st-pw-left-taken","st-pw-harvesting-col"),Array.from(t.children||[]).forEach(e=>{!e||!e.style||e.dataset?.stPwHiddenNative==="1"&&(delete e.dataset.stPwHiddenNative,e.style.removeProperty?.("display"),e.style.removeProperty?.("position"),e.style.removeProperty?.("left"),e.style.removeProperty?.("top"),e.style.removeProperty?.("width"),e.style.removeProperty?.("height"),e.style.removeProperty?.("overflow"),e.style.removeProperty?.("opacity"),e.style.removeProperty?.("pointer-events"),e.style.removeProperty?.("clip-path"),e.style.removeProperty?.("z-index"))}))}function We(t){if(t){if(!K().enhanceNativePersonaPanel||s.useRawNativeLeftList){ve(t);return}t.classList?.add?.("st-pw-left-taken"),s.isHarvestingAvatars?t.classList?.add?.("st-pw-harvesting-col"):t.classList?.remove?.("st-pw-harvesting-col"),Array.from(t.children||[]).forEach(e=>{!e||!e.style||e.id==="st_pw_inline_left_panel"||e.id==="form_upload_avatar"||(e.dataset&&(e.dataset.stPwHiddenNative="1"),s.isHarvestingAvatars&&e.id==="user_avatar_block"?(e.style.removeProperty?.("display"),e.style.setProperty?.("position","fixed","important"),e.style.setProperty?.("left","0","important"),e.style.setProperty?.("top","0","important"),e.style.setProperty?.("width","1px","important"),e.style.setProperty?.("height","1px","important"),e.style.setProperty?.("overflow","hidden","important"),e.style.setProperty?.("opacity","0.0001","important"),e.style.setProperty?.("pointer-events","none","important"),e.style.setProperty?.("clip-path","inset(50%)","important"),e.style.setProperty?.("z-index","-9999","important")):e.style.setProperty?.("display","none","important"))})}}async function De({manual:t=!1}={}){if(oe(),ie(),s.isHarvestingAvatars||!t&&s.hasCompletedFullHarvestThisSession&&s.whitePlaceholderIds.size===0)return;s.isHarvestingAvatars=!0,s.hasCompletedFullHarvestThisSession=!0;const e=s.resolvedExternalAvatars.size,a=document.querySelector("#PersonaManagement"),n=document.querySelector("#PersonaManagement .persona_management_left_column"),r=!!(a&&a.classList.contains("closedDrawer"));r&&a.classList.add("st-pw-harvesting-drawer"),We(n);try{await vt();const i=V().accountStorage||globalThis.localStorage,d="Personas_PerPage",p=i?.getItem?.(d)??null;if(!s.useRawNativeLeftList&&typeof s.hostPersonasModule?.getUserAvatars=="function")try{i?.setItem?.(d,"1000"),await s.hostPersonasModule.getUserAvatars(!0,dt())}catch(u){console.warn(`[${Z}] 唤醒原生 getUserAvatars 采集跳过:`,u)}finally{p!=null?i?.setItem?.(d,String(p)):i?.removeItem?.(d)}for(const u of[120,450,1100,2400])await new Promise(b=>setTimeout(b,u)),oe(),ie()}finally{r&&a&&a.classList.remove("st-pw-harvesting-drawer"),s.isHarvestingAvatars=!1,We(n)}if(t){const i=Math.max(0,s.resolvedExternalAvatars.size-e);U(),j(),globalThis.toastr?.success?.(i>0?`已同步捕获 ${i} 个云端/美化头像（共缓存 ${s.resolvedExternalAvatars.size} 个）`:"已同步刷新人设与头像列表")}}function Fe(t=220){s.isHarvestingAvatars||s.hasCompletedFullHarvestThisSession||s.harvestTimerId||(s.harvestTimerId=setTimeout(()=>{s.harvestTimerId=null,De({manual:!1})},t))}function cs(){if(typeof MutationObserver>"u")return;const t=document.querySelector("#PersonaManagement");if(!t)return;let e=null;const a=()=>{e&&clearTimeout(e),e=setTimeout(()=>{e=null,ie()>0&&!s.hasCompletedFullHarvestThisSession&&Fe(180)},80)},n=new MutationObserver(r=>{let i=!1,d=!1;const p=document.querySelector("#user_avatar_block");for(const u of r)u.target===t&&u.attributeName==="class"?t.classList.contains("openDrawer")&&(i=!0):p&&(u.target===p||p.contains(u.target))&&(d=!0);i?(Ct(),a()):d&&a()});n.observe(t,{attributes:!0,attributeFilter:["class","src","style","data-src","data-lazy-src"],childList:!0,subtree:!0}),s.disposers.push(()=>{e&&clearTimeout(e),n.disconnect()})}function ye(t){const e=String(t||"").trim();if(!e)return"img/ai4.png";os();const a=s.avatarCacheBust.get(e);if(!a){const n=s.resolvedExternalAvatars.get(e);if(n&&!ut(n))return n;try{const r=globalThis.CSS?.escape?globalThis.CSS.escape(e):e.replaceAll('"','\\"'),i=document.querySelector(`#user_avatar_block .avatar-container[data-avatar-id="${r}"]`);if(i){const d=i.querySelector("img"),p=Oe(d);if(p)return Ot(p,e)&&s.resolvedExternalAvatars.set(e,p),p;const u=d?.getAttribute("src")?.trim()||"";if(u&&!ut(u))return Ot(u,e)&&s.resolvedExternalAvatars.set(e,u),u;const b=fa(i.querySelector(".avatar")?.style?.backgroundImage||i.style?.backgroundImage);if(b&&Ot(b,e))return s.resolvedExternalAvatars.set(e,b),b}}catch{}try{const r=K().avatarUrlCache?.[e];if(r&&!ut(r))return r}catch{}}if(!s.personaThumbnailUnsupported)try{const n=V();if(typeof n.getThumbnailUrl=="function"){const r=n.getThumbnailUrl("persona",e);return a?`${r}${r.includes("?")?"&":"?"}t=${a}`:r}}catch{}return Rt(e)}function Wt(t){!t||t.dataset.avatarErrBound==="1"||(t.dataset.avatarErrBound="1",t.addEventListener("load",e=>{const a=e.target;if(!(a instanceof HTMLImageElement))return;const n=a.getAttribute("data-avatar-id");if(!n)return;const r=a.getAttribute("src")||"";if(r.endsWith("img/ai4.png")){a.classList.remove("st-pw-placeholder-pending");return}if(ut(r)){const i=Oe(a)||a.getAttribute("data-real-src")||"";if(i&&!ut(i)&&!a.dataset.restoredRealSrc){a.dataset.restoredRealSrc="1",a.classList.remove("b-lazy","lazyload"),a.classList.add("b-loaded","loaded"),a.setAttribute("data-loaded","true"),a.setAttribute("src",i);return}}if(ga(a)){const i=s.resolvedExternalAvatars.get(n)||K().avatarUrlCache?.[n]||"";if(i&&i!==r&&!a.dataset.triedExt){a.dataset.triedExt="1",a.setAttribute("src",i);return}const d=a.getAttribute("data-fallback-src")||Rt(n);if(!a.dataset.triedDirect&&r!==d&&r.includes("thumbnail")){a.dataset.triedDirect="1",a.setAttribute("src",d);return}a.classList.add("st-pw-placeholder-pending"),s.whitePlaceholderIds.add(n),Fe(150)}else a.classList.remove("st-pw-placeholder-pending"),s.whitePlaceholderIds.delete(n)},!0),t.addEventListener("error",e=>{const a=e.target;if(!(a instanceof HTMLImageElement))return;const n=a.getAttribute("data-avatar-id");if(!n)return;const r=a.getAttribute("src")||"",i=a.getAttribute("data-fallback-src")||Rt(n);try{const d=K();d.avatarUrlCache?.[n]===r&&(delete d.avatarUrlCache[n],s.resolvedExternalAvatars.delete(n),s.hasCompletedFullHarvestThisSession=!1,Fe(250))}catch{}if(!a.dataset.triedDirect&&r!==i){a.dataset.triedDirect="1",r.includes("thumbnail")&&r.includes("persona")&&(s.personaThumbnailUnsupported=!0,document.querySelectorAll("img[data-avatar-id][data-fallback-src]").forEach(d=>{const p=d.getAttribute("src")||"",u=d.getAttribute("data-fallback-src")||"";d!==a&&!d.dataset.triedDirect&&u&&p.includes("thumbnail")&&p.includes("persona")&&(d.dataset.triedDirect="1",d.setAttribute("src",u))})),a.setAttribute("src",i);return}a.dataset.triedDefault||(a.dataset.triedDefault="1",a.classList.remove("st-pw-placeholder-pending"),a.setAttribute("src","img/ai4.png"))},!0))}async function He({targetAvatarId:t=""}={}){if(t){const a=document.querySelector("#avatar_upload_overwrite"),n=document.querySelector("#avatar_upload_file");if(a&&n){a.value=t,n.click();return}dt()!==t&&await pe(t,{allowChatAutoLock:!1});const r=document.querySelector("#persona_set_image_button");if(r){r.click();return}return}const e=document.querySelector("#user_avatar_block .avatar_upload");if(e)e.click();else{const a=document.querySelector("#avatar_upload_overwrite");a&&(a.value=""),document.querySelector("#avatar_upload_file")?.click()}}function le(t){if(!t||typeof t!="object")return[];if(typeof s.hostPersonasModule?.getDedicatedPersonaEntriesFromCharacter=="function")try{const a=s.hostPersonasModule.getDedicatedPersonaEntriesFromCharacter(t);if(Array.isArray(a))return a}catch{}const e=t?.data?.extensions?.luker?.dedicated_personas;if(Array.isArray(e))return e;if(typeof t?.json_data=="string"&&t.json_data.trim())try{const a=JSON.parse(t.json_data)?.data?.extensions?.luker?.dedicated_personas;if(Array.isArray(a))return a}catch{}return[]}function at(){let t=null;try{t=V()}catch{}const e=t?.powerUserSettings||globalThis.power_user||{},a=e.personas&&typeof e.personas=="object"?e.personas:{},n=e.persona_descriptions&&typeof e.persona_descriptions=="object"?e.persona_descriptions:{},r=Array.isArray(t?.characters)&&t.characters.length>0?t.characters:s.cachedHostCharacters,i=ne(),d=new Map(i.map(l=>[l.avatar,l])),p=new Map(i.map(l=>[l.name.toLowerCase(),l])),u=Array.isArray(t?.groups)?t.groups:[],b=new Map(u.map(l=>[String(l.id),String(l.name||l.id)])),h=dt(),f=new Map,w=s.diskAvatarFetched&&s.diskAvatarSet instanceof Set&&s.diskAvatarSet.size>0;let $=0,y=0;for(const[l,c]of Object.entries(a)){const m=String(l||"").trim();if(!m)continue;const g=m===h;if(w&&!s.diskAvatarSet.has(m)&&!g){$++;continue}const _=n[m]||{},E=String(_.lorebook||g&&e.persona_description_lorebook||""),x=Array.isArray(_.connections)?_.connections:[];f.set(m,{avatarId:m,name:String(c||m),description:String(_.description??(g?e.persona_description??"":"")),lorebook:E,position:_.position,depth:_.depth,role:_.role,title:String(_.title??""),connections:x,lukerDedicatedChars:[],isLukerCharacterOnly:!1,avatarUrl:ye(m),isActive:g})}const S=(l,c,m)=>{if(f.has(l))return f.get(l);const g=String(c||"").trim().toLowerCase(),_=String(m||"").trim();if(!g)return null;for(const E of f.values())if(E.name.trim().toLowerCase()===g&&E.description.trim()===_)return E;for(const E of f.values())if(E.name.trim().toLowerCase()===g&&(!_||!E.description.trim()))return E;return null};for(const l of r){const c=String(l?.name||"").trim(),m=String(l?.avatar||"").trim();if(!c)continue;const g=le(l);for(const _ of g){const E=String(_?.avatar||"").trim(),x=String(_?.name||E).trim();if(!E&&!x)continue;const L=String(_?.description??""),C=!!(E&&E===h),P=S(E,x,L);if(P)P.avatarId!==E&&y++,P.lukerDedicatedChars.includes(c)||P.lukerDedicatedChars.push(c),!P.description&&L&&(P.description=L),!P.lorebook&&_.lorebook&&(P.lorebook=String(_.lorebook)),C&&(P.isActive=!0);else{const F=E||`luker_dedicated__${c}__${x}.png`;if(w&&E&&!s.diskAvatarSet.has(E)&&!L.trim()&&!C){$++;continue}f.set(F,{avatarId:F,name:x||F,description:String(L||(C?e.persona_description??"":"")),lorebook:String(_.lorebook||C&&e.persona_description_lorebook||""),position:_.position,depth:_.depth,role:_.role,title:String(_.title??""),connections:[],lukerDedicatedChars:[c],lukerCharacterAvatars:m?[m]:[],isLukerCharacterOnly:!0,avatarUrl:ye(F),isActive:C})}}}if(s.lastExcludedOrphanCount=$,s.lastMergedDuplicateCount=y,document.querySelectorAll("#user_avatar_block .avatar-container[data-avatar-id]").forEach(l=>{const c=l.getAttribute("data-avatar-id");if(!c)return;const m=l.querySelector(".ch_name")?.textContent?.trim()||l.getAttribute("title")||c,g=l.querySelector(".ch_description")?.textContent?.trim()||"",_=ye(c),E=l.classList.contains("selected")||c===h,x=n[c]||{};if(!f.has(c))f.set(c,{avatarId:c,name:m,description:String(x.description??g),lorebook:String(x.lorebook??""),title:String(x.title??""),connections:Array.isArray(x.connections)?x.connections:[],lukerDedicatedChars:[],isLukerCharacterOnly:!1,avatarUrl:_,isActive:E});else{const L=f.get(c);E&&(L.isActive=!0),_&&(L.avatarUrl=_)}}),!(typeof s.hostPersonasModule?.getDedicatedPersonaEntriesFromCharacter=="function"||typeof s.hostPersonasModule?.setCharacterDedicatedPersonaEntries=="function")&&w){for(const l of s.diskAvatarSet)if(!f.has(l)){const c=n[l]||{},m=l==="user-default.png"||l===h&&t?.name1?String(t?.name1||"User"):l.replace(/\.(png|webp|jpg|jpeg|gif)$/i,"");f.set(l,{avatarId:l,name:String(a[l]||m),description:String(c.description??(l===h?e.persona_description??"":"")),lorebook:String(c.lorebook??(l===h?e.persona_description_lorebook??"":"")),title:String(c.title??""),connections:Array.isArray(c.connections)?c.connections:[],lukerDedicatedChars:[],isLukerCharacterOnly:!1,avatarUrl:ye(l),isActive:l===h})}}const o=[...f.values()];for(const l of o){const c=ot(l.avatarId),m=new Set(c.boundCharacters.filter(Boolean));for(const g of l.lukerDedicatedChars||[])g&&m.add(g);for(const g of l.connections)if(g?.id){if(g.type==="character"){const _=d.get(g.id)?.name||String(g.id).replace(/\.(png|webp|jpg|jpeg)$/i,"");_&&m.add(_)}else if(g.type==="group"){const _=b.get(String(g.id));_&&m.add(_)}}c.boundCharacters=[...m],l.meta=c,l.resolvedChars=c.boundCharacters.map(g=>{const _=p.get(g.toLowerCase());return{name:g,avatar:_?.avatar||"",avatarUrl:_?.avatarUrl||"",isCurrent:!!_?.isCurrent}})}return o}function Be(t){return Lt(String(t||"").replaceAll("/","·"))}function $e(t){const e=new Map;for(const a of t||[]){const n=Be(a?.name);if(!n)continue;const r=n.toLowerCase();e.has(r)||e.set(r,{name:n,keyLower:r,members:[]}),e.get(r).members.push(a)}return[...e.values()].filter(a=>a.members.length>=2).sort((a,n)=>n.members.length!==a.members.length?n.members.length-a.members.length:a.name.localeCompare(n.name,"zh-CN"))}function ds(t){const e=K(),a=Array.isArray(t)?t:at(),n=$e(a);if(n.length===0)return{groupCount:0,memberCount:0};const r=[...new Set(e.groups.filter(Boolean))];let i=0,d=0;for(const p of n){const u=r.find(h=>{const f=rt(h);return h.toLowerCase()===p.keyLower||f.isSubgroup&&f.child.toLowerCase()===p.keyLower})||p.name;e.groups.includes(u)||e.groups.push(u),Array.isArray(e.excludedAutoSameNames)&&(e.excludedAutoSameNames=e.excludedAutoSameNames.filter(h=>String(h||"").trim().toLowerCase()!==p.keyLower));for(const h of p.members)zt(ot(h.avatarId),u),d++;s.collapsedSections.delete(`group:${u}`);const b=rt(u);b.isSubgroup&&s.collapsedSections.delete(`gparent:${b.parent}`),i++}return yt(),U(),M(),{groupCount:i,memberCount:d}}function ce(t){const e=K(),a=ne(),n=new Map(a.map(y=>[y.name.toLowerCase(),y])),r=It(),i=new Map;for(const y of t)for(const S of y.meta.boundCharacters){const o=String(S||"").trim();if(!o)continue;const l=o.toLowerCase();if(!i.has(l)){const c=n.get(l);i.set(l,{id:`char:${o}`,type:"character",name:c?.name||o,avatarUrl:c?.avatarUrl||"",isCurrentChar:!!(r&&r.name.toLowerCase()===l),members:[]})}i.get(l).members.push(y)}const d=[...i.values()].sort((y,S)=>y.isCurrentChar!==S.isCurrentChar?y.isCurrentChar?-1:1:S.members.length!==y.members.length?S.members.length-y.members.length:y.name.localeCompare(S.name,"zh-CN")),p=new Set(e.groups.filter(Boolean));for(const y of t)for(const S of nt(y.meta))p.add(S);const u=$e(t),b=new Map,h=new Map;if(e.autoGroupSameName&&u.length>0){const y=new Set((e.excludedAutoSameNames||[]).map(o=>String(o||"").trim().toLowerCase())),S=[...p];for(const o of u){const l=S.find(c=>{const m=rt(c);return c.toLowerCase()===o.keyLower||m.isSubgroup&&m.child.toLowerCase()===o.keyLower});l?(b.set(o.keyLower,l),h.set(l,{bucket:o,isAutoOnly:!1})):y.has(o.keyLower)||(p.add(o.name),b.set(o.keyLower,o.name),h.set(o.name,{bucket:o,isAutoOnly:!0}))}}const f=new Set,w=[...p].map(y=>{const S=h.get(y)||null,o=t.filter(c=>{if(Pe(c.meta,y))return!0;if(e.autoGroupSameName){const m=Be(c.name).toLowerCase();if(m&&b.get(m)===y)return!0}return!1});for(const c of o)f.add(c.avatarId);const l=o.find(c=>c.isActive)||o[0]||null;return{id:`group:${y}`,type:"group",name:y,isSameNameGroup:!!S,isAutoSameNameOnly:!!S?.isAutoOnly,repAvatarUrl:S&&l?l.avatarUrl:"",members:o}}),$=t.filter(y=>y.meta.boundCharacters.length===0&&!f.has(y.avatarId));return{characterGroups:d,customGroups:w,ungroupedMembers:$,sameNameBuckets:u}}async function Et(t,e,{skipRefresh:a=!1}={}){const n=String(e||"").trim();if(!t||!n)return;const r=ot(t);r.boundCharacters.some(i=>i.toLowerCase()===n.toLowerCase())||r.boundCharacters.push(n);try{const i=V(),d=Array.isArray(i.characters)&&i.characters.length>0?i.characters:s.cachedHostCharacters,p=It()?.avatar||"",u=d.filter(f=>String(f?.name||"").trim().toLowerCase()===n.toLowerCase()).sort((f,w)=>f?.avatar===p?-1:w?.avatar===p?1:0),b=i.powerUserSettings||globalThis.power_user;if(b){b.persona_allow_multi_connections=!0;const f=document.querySelector("#persona_allow_multi_connections");f&&(f.checked=!0)}const h=typeof s.hostPersonasModule?.setCharacterDedicatedPersonaEntries=="function";for(const f of u)if(h)le(f).length>0&&Object.values(K().profiles||{}).filter(w=>Array.isArray(w?.boundCharacters)&&w.boundCharacters.some($=>String($||"").trim().toLowerCase()===n.toLowerCase())).length>=2&&await s.hostPersonasModule.setCharacterDedicatedPersonaEntries(f.avatar,[],{restoreRemovedToGlobal:!0});else if(f?.avatar&&b){b.persona_descriptions||(b.persona_descriptions={}),b.persona_descriptions[t]||(b.persona_descriptions[t]={description:"",position:0,depth:2,role:0,lorebook:"",title:"",connections:[]}),Array.isArray(b.persona_descriptions[t].connections)||(b.persona_descriptions[t].connections=[]);const w=b.persona_descriptions[t].connections;w.some($=>$.type==="character"&&$.id===f.avatar)||w.push({type:"character",id:f.avatar})}a||(s.hostPersonasModule?.updatePersonaConnectionsAvatarList?.(),s.hostPersonasModule?.updatePersonaUIStates?.())}catch{}a||(U(),M(),j())}async function Vt(t,e,{skipRefresh:a=!1}={}){const n=String(e||"").trim();if(!t||!n)return;const r=ot(t);r.boundCharacters=r.boundCharacters.filter(i=>i.toLowerCase()!==n.toLowerCase());try{const i=V(),d=Array.isArray(i.characters)&&i.characters.length>0?i.characters:s.cachedHostCharacters,p=It()?.avatar||"",u=d.filter(h=>String(h?.name||"").trim().toLowerCase()===n.toLowerCase()).sort((h,f)=>h?.avatar===p?-1:f?.avatar===p?1:0),b=i.powerUserSettings||globalThis.power_user;for(const h of u){if(h?.avatar&&typeof s.hostPersonasModule?.setCharacterDedicatedPersonaEntries=="function"){const f=le(h),w=f.filter($=>String($?.avatar||"").trim()!==t);w.length!==f.length&&await s.hostPersonasModule.setCharacterDedicatedPersonaEntries(h.avatar,w,{restoreRemovedToGlobal:!0})}h?.avatar&&Array.isArray(b?.persona_descriptions?.[t]?.connections)&&(b.persona_descriptions[t].connections=b.persona_descriptions[t].connections.filter(f=>!(f.type==="character"&&f.id===h.avatar)))}a||(s.hostPersonasModule?.updatePersonaConnectionsAvatarList?.(),s.hostPersonasModule?.updatePersonaUIStates?.())}catch{}a||(U(),M(),j())}function Qt(){const t=new Set(at().map(e=>e.avatarId));for(const e of[...s.multiSelectedIds])t.has(e)||s.multiSelectedIds.delete(e);return[...s.multiSelectedIds]}function de(){const t=s.multiSelectedIds.size,e=t>0;document.querySelectorAll("#st_pw_inline_left_panel .st-pw-persona-item[data-avatar-id], #stm_pw_wardrobe_modal .st-pw-persona-item[data-avatar-id]").forEach(a=>{const n=a.getAttribute("data-avatar-id")||"",r=s.multiSelectedIds.has(n);a.classList.toggle("is-multi-checked",r);const i=a.querySelector(".st-pw-multi-check");i&&i.checked!==r&&(i.checked=r)}),document.querySelectorAll(".st-pw-multi-count-num").forEach(a=>{a.textContent=String(t)}),document.querySelectorAll(".st-pw-toggle-multi-btn").forEach(a=>{s.multiSelectMode?(a.classList.add("is-active-mode"),a.innerHTML=`<i class="fa-solid fa-check-double"></i> 完成${t>0?` (${t})`:""}`):(a.classList.remove("is-active-mode"),a.innerHTML='<i class="fa-solid fa-square-check"></i> 多选')}),document.querySelectorAll(".st-pw-multi-group-select, .st-pw-multi-char-select, .st-pw-multi-book-select, .st-pw-multi-fav-on, .st-pw-multi-fav-off, .st-pw-multi-export, .st-pw-multi-delete, .st-pw-multi-clear").forEach(a=>{a.disabled=!e})}async function ps(t){const e=Qt();if(e.length===0)return;const a=K();if(t==="__new__"){Tt({mode:"create_group",preselectedIds:e,onSaved:()=>{s.multiSelectedIds.clear(),j()}});return}if(t==="__ungroup__"){for(const r of e)Dt(ot(r),[]);s.multiSelectedIds.clear(),U(),M(),j(),globalThis.toastr?.success?.(`已清空 ${e.length} 个 User 的全部自定义分组`);return}if(String(t||"").startsWith("remove:")){const r=String(t).slice(7).trim();if(!r)return;for(const i of e)se(ot(i),r);s.multiSelectedIds.clear(),U(),M(),j(),globalThis.toastr?.success?.(`已将 ${e.length} 个 User 从分组「${r}」移出`);return}const n=String(t||"").replace(/^add:/,"").trim();if(n){a.groups.includes(n)||a.groups.push(n);for(const r of e)zt(ot(r),n);s.collapsedSections.delete(`group:${n}`),yt(),s.multiSelectedIds.clear(),U(),M(),j(),globalThis.toastr?.success?.(`已将 ${e.length} 个 User 加入分组「${n}」`)}}async function us(t){const e=Qt();if(e.length===0||!t)return;if(t==="__clear_all_chars__"){if(!await St("批量解绑角色卡",`确定清空所选 ${e.length} 个 User 身上的全部角色连线/绑定吗？`))return;const n=at(),r=new Map(n.map(i=>[i.avatarId,i]));for(const i of e){const d=[...r.get(i)?.meta?.boundCharacters||[]];for(const u of d)await Vt(i,u,{skipRefresh:!0});const p=ot(i);p.boundCharacters=[];try{const u=V().powerUserSettings||globalThis.power_user;Array.isArray(u?.persona_descriptions?.[i]?.connections)&&(u.persona_descriptions[i].connections=[])}catch{}}s.hostPersonasModule?.updatePersonaConnectionsAvatarList?.(),s.hostPersonasModule?.updatePersonaUIStates?.(),s.multiSelectedIds.clear(),U(),M(),j(),globalThis.toastr?.success?.(`已清空 ${e.length} 个 User 的全部角色绑定`);return}let a=t;if(t==="__custom_char__"){const n=await te("批量绑定到角色名","",{subtitle:`将选中的 ${e.length} 个 User 绑定到同一角色组`,placeholder:"输入角色名称…"});if(!n||!n.trim())return;a=n.trim()}await vt();for(const n of e)await Et(n,a,{skipRefresh:!0});s.hostPersonasModule?.updatePersonaConnectionsAvatarList?.(),s.hostPersonasModule?.updatePersonaUIStates?.(),s.collapsedSections.delete(`char:${a}`),yt(),s.multiSelectedIds.clear(),U(),M(),j(),globalThis.toastr?.success?.(`已将 ${e.length} 个 User 绑定到角色「${a}」`)}async function ms(t){if(!t)return!1;const e=at().find(r=>r.avatarId===t),a=[...e?.meta?.boundCharacters||[]];if(a.length===0||!await St("清空绑定角色卡",`确定清空「${e?.name||t}」绑定的全部 ${a.length} 张角色卡吗？`))return!1;await vt();for(const r of a)await Vt(t,r,{skipRefresh:!0});const n=ot(t);n.boundCharacters=[];try{const r=V().powerUserSettings||globalThis.power_user;Array.isArray(r?.persona_descriptions?.[t]?.connections)&&(r.persona_descriptions[t].connections=[])}catch{}return s.expandedBoundCharsForAvatar.delete(t),s.hostPersonasModule?.updatePersonaConnectionsAvatarList?.(),s.hostPersonasModule?.updatePersonaUIStates?.(),U(),M(),j(),globalThis.toastr?.success?.(`已清空「${e?.name||t}」的 ${a.length} 个角色绑定`),!0}async function bs(t){const e=Qt();if(e.length===0||!t)return;const a=t==="__clear_book__"?"":String(t).trim();await vt();for(const n of e)await _e(n,{lorebook:a});U(),M(),j(),globalThis.toastr?.success?.(a?`已为 ${e.length} 个 User 批量绑定主世界书「${a}」`:`已解绑 ${e.length} 个 User 的主世界书`)}function va(t){const e=Qt();if(e.length!==0){for(const a of e){const n=ot(a);n.favorite=!!t}U(),M(),j(),globalThis.toastr?.success?.(t?`已批量收藏 ${e.length} 个 User`:`已取消 ${e.length} 个 User 的收藏`)}}async function ya(t=null){const e=t?[t]:Qt();if(e.length===0)return;const a=dt(),n=[],r=[];for(const y of e)y==="user-default.png"||y===a||y.startsWith("luker_dedicated__")?n.push(y):r.push(y);if(r.length===0){globalThis.toastr?.warning?.("当前正在使用的人设与系统默认人设受保护，不可在批量操作中直接删除");return}const i=at(),d=new Map(i.map(y=>[y.avatarId,y.name])),p=r.slice(0,6).map(y=>d.get(y)||y).join("、"),u=n.length>0?`
（已自动跳过 ${n.length} 个当前使用中/默认保护人设）`:"";if(!await St(t?"删除人设":`批量删除 ${r.length} 个人设`,`确定永久删除「${p}${r.length>6?"…":""}」共 ${r.length} 个人设及其头像吗？此操作不可撤销！${u}`))return;const b=V(),h=typeof b.getRequestHeaders=="function"?b.getRequestHeaders():{"Content-Type":"application/json"},f=b.powerUserSettings||globalThis.power_user||{},w=K();let $=0;for(const y of r)if(y!==dt())try{(await fetch("/api/avatars/delete",{method:"POST",headers:h,body:JSON.stringify({avatar:y})})).ok&&($++,f.personas&&delete f.personas[y],f.persona_descriptions&&delete f.persona_descriptions[y],f.default_persona===y&&(f.default_persona=null),delete w.profiles[y],w.avatarUrlCache&&delete w.avatarUrlCache[y],s.multiSelectedIds.delete(y))}catch(S){console.warn(`[${Z}] 批量删除 ${y} 跳过:`,S)}await ft();try{await s.hostPersonasModule?.getUserAvatars?.(!0,dt())}catch{}if(U(),M(),j(),$===0){globalThis.toastr?.warning?.("未删除任何人设，请确认它没有在使用中。");return}globalThis.toastr?.success?.(`已删除 ${$} 个人设${n.length?`（保留 ${n.length} 个受保护项）`:""}`)}async function pe(t,{allowChatAutoLock:e=!1}={}){if(!t)return!1;await vt();const a=at().find(o=>o.avatarId===t),n=()=>{try{const o=ot(t);o.lastUsedAt=Date.now(),M()}catch{}},r=V(),i=r?.powerUserSettings||globalThis.power_user,d=r?.chatMetadata||globalThis.chat_metadata,p=!e&&!!(d&&typeof d=="object"),u=p?Object.hasOwn(d,"persona"):!1,b=p?d.persona:void 0,h=p?Object.hasOwn(d,"last_user_persona"):!1,f=p&&d.last_user_persona?structuredClone(d.last_user_persona):void 0,w=p?Object.hasOwn(d,"luker_last_user_persona"):!1,$=p&&d.luker_last_user_persona?structuredClone(d.luker_last_user_persona):void 0,y=i?.persona_auto_lock,S=()=>{p&&(i&&(i.persona_auto_lock=y),d&&(u?d.persona=b:delete d.persona,h?d.last_user_persona=f:delete d.last_user_persona,w?d.luker_last_user_persona=$:delete d.luker_last_user_persona))};p&&i&&(i.persona_auto_lock=!1);try{if(typeof s.hostPersonasModule?.setUserAvatar=="function")return await s.hostPersonasModule.setUserAvatar(t,p?{syncChatPersona:!1}:void 0),S(),n(),globalThis.toastr?.success?.(`已切换：${a?.name||t}`),j(),!0;const o=CSS.escape?CSS.escape(t):t.replaceAll('"','\\"'),l=document.querySelector(`#user_avatar_block .avatar-container[data-avatar-id="${o}"]`);if(l)return l.click(),S(),n(),globalThis.toastr?.success?.(`已切换：${a?.name||t}`),j(),!0;try{if(typeof r.executeSlashCommandsWithOptions=="function")return await r.executeSlashCommandsWithOptions(`/persona-set mode=lookup "${t}"`),S(),n(),globalThis.toastr?.success?.(`已切换：${a?.name||t}`),j(),!0}catch(c){console.warn(`[${Z}] /persona-set 切换失败:`,c)}}finally{S()}return!1}async function _e(t,{description:e,lorebook:a}){try{const n=V(),r=n.powerUserSettings||globalThis.power_user,i=t===dt(),d=!!(r?.personas&&Object.hasOwn(r.personas,t));if(r&&((d||!r.persona_descriptions?.[t])&&(r.persona_descriptions||(r.persona_descriptions={}),d&&!r.persona_descriptions[t]&&(r.persona_descriptions[t]={description:"",position:0,depth:2,role:0,lorebook:"",title:"",connections:[]})),e!==void 0&&(r.persona_descriptions?.[t]&&(r.persona_descriptions[t].description=e),i&&(r.persona_description=e)),a!==void 0&&(r.persona_descriptions?.[t]&&(r.persona_descriptions[t].lorebook=a),i&&(r.persona_description_lorebook=a))),typeof s.hostPersonasModule?.setCharacterDedicatedPersonaEntries=="function"){const p=Array.isArray(n.characters)?n.characters:[];for(const u of p){if(!u?.avatar)continue;const b=le(u),h=b.findIndex(f=>String(f?.avatar||"").trim()===t);if(h!==-1){const f=b.map((w,$)=>$!==h?w:{...w,...e!==void 0?{description:e}:{},...a!==void 0?{lorebook:a}:{}});await s.hostPersonasModule.setCharacterDedicatedPersonaEntries(u.avatar,f)}}}if(i){if(e!==void 0){const p=document.querySelector("#persona_description");p&&p.value!==e&&(p.value=e,p.dispatchEvent(new Event("input",{bubbles:!0})))}if(a!==void 0){const p=document.querySelector("#persona_lore_button");p&&p.classList.toggle("world_set",!!a);const u=document.querySelector("#persona_description_lorebook");u&&(u.value=a||"")}s.hostPersonasModule?.setPersonaDescription?.()}return M(),j(),!0}catch(n){return console.error(`[${Z}] 更新 Persona 数据失败:`,n),!1}}async function $a(t,e,a=null){const n=String(e||"").trim();if(!t||!n)return null;let r=t.description||"";if(t.isActive){const p=document.querySelector("#persona_description");p&&typeof p.value=="string"&&(r=p.value)}const i=t.lorebook||"",d={};if(i)try{const p=await ue(i);for(const[u,b]of Object.entries(p?.entries||{}))b&&typeof b=="object"&&(d[u]={disable:!!b.disable,constant:!!b.constant})}catch(p){console.warn(`[${Z}] 快照读取主世界书条目状态跳过:`,p)}return{id:a||`preset_${Date.now()}_${Math.random().toString(36).slice(2,6)}`,name:n,updatedAt:Date.now(),description:r,lorebook:i,primaryEntryStates:d,extraWorldbooks:structuredClone(t.meta.extraWorldbooks||[]),traits:structuredClone(t.meta.traits||[])}}async function Se(t,e){if(!t)return!1;const a=ot(t.avatarId),n=a.presets.find(p=>p.id===e);if(!n)return!1;a.extraWorldbooks=structuredClone(n.extraWorldbooks||[]),a.traits=structuredClone(n.traits||[]),a.activePresetId=n.id;const r=n.lorebook!==void 0?n.lorebook:t.lorebook,i=n.description!==void 0?n.description:t.description;_e(t.avatarId,{description:i,lorebook:r});const d=n.primaryEntryStates;if(r&&d&&typeof d=="object"&&Object.keys(d).length>0)try{const p=await ue(r);let u=!1;for(const[b,h]of Object.entries(d))p?.entries?.[b]&&h&&(!!p.entries[b].disable!=!!h.disable&&(p.entries[b].disable=!!h.disable,u=!0),!!p.entries[b].constant!=!!h.constant&&(p.entries[b].constant=!!h.constant,u=!0));u&&await xt(r,p)}catch(p){console.warn(`[${Z}] 还原快照主世界书条目开关失败:`,p)}return M(),j(),globalThis.toastr?.success?.(`已切换至状态快照「${n.name}」`),!0}async function ze(t,{customName:e="",fromPreset:a=null}={}){if(!t)return null;await vt();const n=a?`${t.name} (${a.name})`:`${t.name} (变体)`,r=e||await te("输入克隆出的新 User 变体名称",n,{subtitle:"将连同头像、头像轮换、世界书、随身设定与状态快照完整克隆"});if(!r||!r.trim())return null;const i=r.trim(),d=i.replace(/[^a-zA-Z0-9]/g,"").slice(0,20)||"variant",p=`${Date.now()}-${d}.png`,u=V(),b=u.powerUserSettings;try{let m=null;for(const g of[t.avatarUrl,`/User Avatars/${encodeURIComponent(t.avatarId)}`,"/img/ai4.png"])if(g)try{const _=await fetch(g);if(_.ok){m=await _.blob();break}}catch{}if(m){const g=new File([m],"avatar.png",{type:m.type||"image/png"}),_=new FormData;_.append("avatar",g),_.append("overwrite_name",p);const E=typeof u.getRequestHeaders=="function"?{...u.getRequestHeaders({omitContentType:!0})}:{};delete E["Content-Type"],delete E["content-type"],await fetch("/api/avatars/upload",{method:"POST",headers:E,cache:"no-cache",body:_})}}catch(m){console.warn(`[${Z}] 克隆头像上传警告（将继续写入人设记录）:`,m)}const h=a&&a.description!==void 0?a.description:t.description||"",f=a&&a.lorebook!==void 0?a.lorebook:t.lorebook||"",w=b?.persona_descriptions?.[t.avatarId]||{},$=w.position??0,y=w.depth??2,S=w.role??0;if(typeof s.hostPersonasModule?.initPersona=="function")try{await s.hostPersonasModule.initPersona(p,i,h,"",{position:$,depth:y,role:S,lorebook:f})}catch{}b&&(b.personas||(b.personas={}),b.persona_descriptions||(b.persona_descriptions={}),b.personas[p]=i,b.persona_descriptions[p]={description:h,position:$,depth:y,role:S,lorebook:f,title:"",connections:structuredClone(w.connections||[])});const o=K(),l=t.meta,c=nt(l);o.profiles[p]={favorite:!!l.favorite,group:c[0]||"",groups:[...c],tags:[...l.tags||[]],boundCharacters:[...l.boundCharacters||[]],note:l.note||"",extraWorldbooks:structuredClone(a?a.extraWorldbooks||[]:l.extraWorldbooks||[]),traits:structuredClone(a?a.traits||[]:l.traits||[]),presets:structuredClone(l.presets||[]),activePresetId:a?a.id:l.activePresetId||""};for(const m of l.boundCharacters||[])await Et(p,m);Da(t.avatarId,p),M(),s.diskAvatarSet instanceof Set&&s.diskAvatarSet.add(p),await ft();try{await s.hostPersonasModule?.getUserAvatars?.(!0,p)}catch{}return s.selectedAvatarId=p,j(),globalThis.toastr?.success?.(`已完整克隆变体「${i}」`),p}function hs(t,e){const a=typeof e=="string"?e:JSON.stringify(e,null,2),n=new Blob([a],{type:"application/json"}),r=URL.createObjectURL(n),i=document.createElement("a");i.href=r,i.download=t,i.style.display="none",document.body.appendChild(i),i.click(),i.remove(),setTimeout(()=>URL.revokeObjectURL(r),3e5)}function fs(t){return new Promise((e,a)=>{if(typeof FileReader=="function"){const n=new FileReader;n.onload=()=>e(String(n.result||"")),n.onerror=()=>a(n.error||new Error("FileReader 读取失败")),n.readAsDataURL(t);return}t.arrayBuffer().then(n=>{const r=new Uint8Array(n);let i="";for(let p=0;p<r.length;p++)i+=String.fromCharCode(r[p]);const d=typeof btoa=="function"?btoa(i):globalThis.Buffer?.from(n).toString("base64")||"";e(`data:${t.type||"image/png"};base64,${d}`)}).catch(a)})}function ws(t){const e=String(t||"").trim().match(/^data:([^;,]+)?(;base64)?,(.*)$/s);if(!e)return null;const a=e[1]||"image/png",n=!!e[2],r=e[3]||"";try{if(n){const i=typeof atob=="function"?atob(r):globalThis.Buffer?.from(r,"base64").toString("binary")||"",d=new Uint8Array(i.length);for(let p=0;p<i.length;p++)d[p]=i.charCodeAt(p);return new Blob([d],{type:a})}return new Blob([decodeURIComponent(r)],{type:a})}catch{return null}}async function gs(t){const e=/^https?:\/\//i.test(String(t.avatarUrl||""))?String(t.avatarUrl):"";if(String(t.avatarUrl||"").startsWith("data:image/")&&!ut(t.avatarUrl))return{avatarDataUri:t.avatarUrl,externalAvatarUrl:e};const a=[`/User Avatars/${encodeURIComponent(t.avatarId)}`,t.avatarUrl].filter(Boolean);for(const n of a)try{const r=await fetch(n);if(!r.ok)continue;const i=await r.blob();if(!i||i.size<=68)continue;const d=await fs(i);if(d&&!ut(d))return{avatarDataUri:d,externalAvatarUrl:e}}catch{}return{avatarDataUri:"",externalAvatarUrl:e}}function vs(t,e){if(document.querySelector("dialog.st-pw-share-options[open]"))return Promise.resolve(null);ge();const a=document.createElement("dialog");return a.className="st-pw-share-options",a.setAttribute("aria-labelledby","st-pw-share-options-title"),a.innerHTML=`
    <form method="dialog">
      <h3 id="st-pw-share-options-title">导出人设分享包</h3>
      <p>人设和头像会照常导出。还想一起带走什么？</p>
      ${t?`<label><input type="checkbox" name="worldbooks"><span>关联世界书 <small>${t} 本</small></span></label>`:""}
      ${e?`<label><input type="checkbox" name="rotation"><span>头像轮换池 <small>${e} 张图片及轮换设置 · 文件会变大</small></span></label>`:""}
      <footer>
        <button type="button" class="menu_button st-pw-mini-btn" autofocus>取消</button>
        <button type="submit" class="menu_button st-pw-mini-btn st-pw-primary-btn" value="export">导出</button>
      </footer>
    </form>`,document.body.append(a),new Promise(n=>{a.querySelector('button[type="button"]').addEventListener("click",()=>a.close()),a.addEventListener("close",()=>{const r=a.returnValue==="export"?{worldbooks:a.querySelector('input[name="worldbooks"]')?.checked===!0,rotation:a.querySelector('input[name="rotation"]')?.checked===!0}:null;a.remove(),n(r)},{once:!0});try{a.showModal()}catch{a.remove(),globalThis.toastr?.error?.("当前浏览器无法打开导出选项"),n(null)}})}async function Ge(t){const e=(Array.isArray(t)?t:[t]).map(o=>String(o||"").trim()).filter(Boolean);if(e.length===0)return globalThis.toastr?.warning?.("请先选择要导出的 User 人设"),!1;const a=at(),n=new Map(a.map(o=>[o.avatarId,o])),r=e.map(o=>n.get(o)).filter(Boolean);if(r.length===0)return globalThis.toastr?.warning?.("未找到要导出的 User 人设"),!1;const i=new Set;for(const o of r){o.lorebook&&i.add(o.lorebook);for(const l of o.meta?.extraWorldbooks||[])l?.name&&i.add(l.name);for(const l of o.meta?.presets||[])l?.lorebook&&i.add(l.lorebook)}const d=new Map(r.map(o=>[o.avatarId,Fa({kind:"persona",id:o.avatarId})])),p=new Set([...d.values()].flatMap(o=>o.images.map(l=>l.path))).size,u=p?await vs(i.size,p):{rotation:!1,worldbooks:i.size>0&&await St("附带打包关联世界书？",`所选人设关联了 ${i.size} 本世界书。点「确定」一并打包；点「取消」只导出人设和头像。`)};if(!u)return!1;const b=u.rotation?Va():null,h=V().powerUserSettings||globalThis.power_user||{},f=[];for(const o of r){let l=o.description||"";if(o.isActive){const E=document.querySelector("#persona_description");E&&typeof E.value=="string"&&(l=E.value)}const c=h.persona_descriptions?.[o.avatarId]||{},{avatarDataUri:m,externalAvatarUrl:g}=await gs(o);let _;if(b)try{_=await b.add(d.get(o.avatarId))}catch(E){return globalThis.toastr?.error?.(`没有导出分享包：${E.message}。也可以取消勾选头像轮换池再导出。`),!1}f.push({name:o.name,..._?{avatarRotation:_}:{},originalAvatarId:o.avatarId,avatarDataUri:m,externalAvatarUrl:g,description:l,lorebook:o.lorebook||"",position:c.position??0,depth:c.depth??2,role:c.role??0,title:c.title??o.title??"",profile:{favorite:!!o.meta?.favorite,group:nt(o.meta)[0]||"",groups:[...nt(o.meta)],tags:[...o.meta?.tags||[]],note:o.meta?.note||"",extraWorldbooks:structuredClone(o.meta?.extraWorldbooks||[]),traits:structuredClone(o.meta?.traits||[]),presets:structuredClone(o.meta?.presets||[]),activePresetId:o.meta?.activePresetId||""}})}const w={};if(u.worldbooks)for(const o of i)try{const l=await ue(o);l&&typeof l=="object"&&(w[o]=l)}catch(l){console.warn(`[${Z}] 导出分享包读取世界书「${o}」跳过:`,l)}const $={format:"st-persona-wardrobe-share-pack",version:1,exportedAt:new Date().toISOString(),personas:f,bundledWorldbooks:w,...b?.assets.length?{rotationImages:b.assets}:{}},y=new Date().toISOString().slice(0,10);let S=`persona-share-pack-${f.length}items-${y}.json`;return f.length===1&&(S=`persona-share-${String(f[0].name||"user").replace(/[\\/:*?"<>|]/g,"_").trim().slice(0,32)||"user"}.json`),hs(S,$),globalThis.toastr?.success?.(`已导出 ${f.length} 个人设分享包${Object.keys(w).length?`（含 ${Object.keys(w).length} 本世界书）`:""}${b?.assets.length?`（含 ${b.assets.length} 张轮换图片）`:""}`),!0}async function _a(t){if(!t||typeof t!="object")throw new Error("无效的 JSON 文件内容");if(!Array.isArray(t.personas)&&t.profiles&&typeof t.profiles=="object"){const h=K();return Array.isArray(t.groups)&&(h.groups=[...new Set([...h.groups,...t.groups])]),Object.assign(h.profiles,t.profiles),U(),M(),j(),globalThis.toastr?.success?.("检测到整库配置备份，已合并恢复分组与配置"),[]}if(!Array.isArray(t.personas)||t.personas.length===0)throw new Error("分享包中未找到有效的人设数据 (personas)");await vt();const e=V(),a=e.powerUserSettings||globalThis.power_user,n=K();let r=0;if(t.bundledWorldbooks&&typeof t.bundledWorldbooks=="object"){const h=new Set(Re());for(const[f,w]of Object.entries(t.bundledWorldbooks)){const $=String(f||"").trim();if(!(!$||!w||typeof w!="object")&&!h.has($))try{await xt($,w),h.add($),r++}catch(y){console.warn(`[${Z}] 导入附带世界书「${$}」跳过:`,y)}}}const i=Ja(t.rotationImages,za);let d=0;const p=[],u=Date.now();for(let h=0;h<t.personas.length;h++){const f=t.personas[h];if(!f||typeof f!="object")continue;const w=String(f.name||`导入人设_${h+1}`).trim()||`导入人设_${h+1}`,$=w.replace(/[^a-zA-Z0-9]/g,"").slice(0,18)||"persona",y=`${u+h}-${$}.png`;let S=f.avatarDataUri?ws(f.avatarDataUri):null,o=!!(S&&S.size>68);if(!S)try{const F=await fetch("/img/ai4.png");F.ok&&(S=await F.blob())}catch{}if(S)try{const F=new File([S],"avatar.png",{type:S.type||"image/png"}),Q=new FormData;Q.append("avatar",F),Q.append("overwrite_name",y);const W=typeof e.getRequestHeaders=="function"?{...e.getRequestHeaders({omitContentType:!0})}:{};delete W["Content-Type"],delete W["content-type"],await fetch("/api/avatars/upload",{method:"POST",headers:W,cache:"no-cache",body:Q})}catch(F){console.warn(`[${Z}] 导入人设头像上传告警 (${w}):`,F)}const l=String(f.description??""),c=String(f.lorebook??""),m=Number.isFinite(Number(f.position))?Number(f.position):0,g=Number.isFinite(Number(f.depth))?Number(f.depth):2,_=Number.isFinite(Number(f.role))?Number(f.role):0,E=String(f.title??"");if(typeof s.hostPersonasModule?.initPersona=="function")try{await s.hostPersonasModule.initPersona(y,w,l,E,{position:m,depth:g,role:_,lorebook:c})}catch{}a&&(a.personas||(a.personas={}),a.persona_descriptions||(a.persona_descriptions={}),a.personas[y]=w,a.persona_descriptions[y]={description:l,position:m,depth:g,role:_,lorebook:c,title:E,connections:[]});const x=f.profile&&typeof f.profile=="object"?f.profile:{},L=nt(x);for(const F of L)n.groups.includes(F)||n.groups.push(F),s.collapsedSections.delete(`group:${F}`);!o&&/^https?:\/\//i.test(String(f.externalAvatarUrl||""))&&(n.avatarUrlCache[y]=String(f.externalAvatarUrl)),n.profiles[y]={favorite:!!x.favorite,group:L[0]||"",groups:[...L],tags:Array.isArray(x.tags)?x.tags.map(F=>String(F).trim()).filter(Boolean):[],boundCharacters:[],note:String(x.note||""),extraWorldbooks:Array.isArray(x.extraWorldbooks)?structuredClone(x.extraWorldbooks):[],traits:Array.isArray(x.traits)?structuredClone(x.traits):[],presets:Array.isArray(x.presets)?structuredClone(x.presets):[],activePresetId:String(x.activePresetId||""),lastUsedAt:Date.now(),usageStats:{chats:{},extraLiveMs:0}};const{rotation:C,skipped:P}=await i(f.avatarRotation);C&&Ha({kind:"persona",id:y},C),d+=P,s.diskAvatarSet instanceof Set&&s.diskAvatarSet.add(y),p.push(y)}yt(),M(),await ft();const b=p[p.length-1]||"";if(b){try{await s.hostPersonasModule?.getUserAvatars?.(!0,dt()||b)}catch{}s.selectedAvatarId=b}return U(),j(),globalThis.toastr?.success?.(`成功导入 ${p.length} 个人设${r?`（自动补齐 ${r} 本世界书）`:""}`),d&&globalThis.toastr?.warning?.(`有 ${d} 张轮换图片无法恢复；人设和其他可用图片已导入。`),p}function ys(){let t=document.querySelector("#st_pw_share_pack_file_input");t||(t=document.createElement("input"),t.type="file",t.id="st_pw_share_pack_file_input",t.accept=".json,application/json",t.style.display="none",t.addEventListener("click",e=>e.stopPropagation()),t.addEventListener("change",async e=>{const a=e.target.files?.[0];if(a)try{const n=await a.text(),r=JSON.parse(n);await _a(r)}catch(n){globalThis.toastr?.error?.(`导入分享包失败：${n.message}`)}finally{t.value=""}}),document.body.appendChild(t)),t.click()}async function ke(t,{fromWardrobeModal:e=!1,uid:a=null}={}){const n=String(t||"").trim();if(!n)return globalThis.toastr?.warning?.("当前未绑定世界书"),!1;await vt();const r=a!=null&&String(a).trim()!=="";let i=!1,d=!1;if(r&&typeof globalThis.__TAURITAVERN__?.api?.worldInfo?.openEntry=="function")try{const p=Number.isFinite(Number(a))?Number(a):String(a).trim();(await globalThis.__TAURITAVERN__.api.worldInfo.openEntry({world:n,uid:p}))?.opened&&(i=!0,d=!0)}catch(p){console.warn(`[${Z}] TauriTavern worldInfo.openEntry 降级:`,p)}if(!i&&typeof s.hostWorldInfoModule?.openWorldInfoEditor=="function")try{await s.hostWorldInfoModule.openWorldInfoEditor(n),i=!0}catch{}if(!i){const p=document.querySelector("#WorldInfo")||document.querySelector("#world_info");p&&!Sa(p)&&(document.querySelector("#WIDrawerIcon")||document.querySelector("#WI_button .drawer-toggle")||document.querySelector("#WI_button"))?.click();try{const b=V();typeof b.reloadWorldInfoEditor=="function"&&b.reloadWorldInfoEditor(n,!0)}catch{}const u=document.querySelector("#world_editor_select");if(u){let b=null;for(const h of u.options){const f=(h.textContent||"").trim(),w=(h.value||"").trim();if(f===n||w===n){b=h.value;break}}b!==null&&(u.value=b,globalThis.jQuery?globalThis.jQuery(u).trigger("change"):u.dispatchEvent(new Event("change",{bubbles:!0})),i=!0)}}if(!i)return globalThis.toastr?.warning?.(`未找到世界书「${n}」`),!1;if(r&&!d){const p=String(a).trim();setTimeout(()=>{try{const u=CSS.escape?CSS.escape(p):p.replaceAll('"','\\"'),b=document.querySelector(`#world_popup_entries_list .world_entry[uid="${u}"], #world_popup_entries_list [uid="${u}"]`);b instanceof HTMLElement&&(b.scrollIntoView({behavior:"smooth",block:"center"}),b.style.outline="2px solid rgba(255, 215, 110, 0.75)",setTimeout(()=>{b.style.outline=""},1800))}catch{}},220)}if(e){const p=document.querySelector("#stm_pw_wardrobe_modal");p&&!p.classList.contains("st-pw-hidden")?(p.classList.add("st-pw-hidden"),Ve(n,{returnTo:"modal"})):Ve(n,{returnTo:"native"})}else Ve(n,{returnTo:"native"});return!0}function Sa(t){if(!t)return!1;const e=window.getComputedStyle(t);return e.display!=="none"&&e.visibility!=="hidden"&&t.offsetHeight>0}function Ht(t){!t||t.dataset.backdropBound==="1"||(t.dataset.backdropBound="1",t.addEventListener("click",e=>{e.target===t&&!t.classList.contains("stm-embedded-wardrobe")&&t.classList.add("st-pw-hidden")}),t.addEventListener("mousedown",e=>{e.stopPropagation()}),t.addEventListener("touchstart",e=>{e.stopPropagation()},{passive:!0}))}function ka(){const t=["#st_pw_group_member_modal","#st_pw_chat_picker_modal","#st_pw_preview_modal","#st_pw_wb_inspector_modal","#stm_pw_wardrobe_modal"];for(const e of t){const a=document.querySelector(e);if(!(a&&e==="#stm_pw_wardrobe_modal"&&a.classList.contains("stm-embedded-wardrobe"))&&a&&!a.classList.contains("st-pw-hidden"))return a.classList.add("st-pw-hidden"),!0}return!1}function Jt({fromWandClick:t=!1}={}){if(Kt(),!t){const n=document.querySelector("#extensionsMenu"),r=document.querySelector("#extensionsMenuButton");n&&window.getComputedStyle(n).display!=="none"&&(r?r.click():n.style.display="none")}(!s.diskAvatarFetched||!s.diskAvatarSet||s.diskAvatarSet.size===0)&&ft().then(()=>{U(),j()});const e=document.querySelector("#PersonaManagement"),a=document.querySelector("#persona-management-button > .drawer-toggle")||document.querySelector("#persona-management-button .drawer-icon");return e&&a?(e.classList.contains("openDrawer")||a.click(),Ct(),!0):(Ae(),!1)}function Ve(t,{returnTo:e="native"}={}){Kt();const a=document.createElement("div");a.id="st_pw_return_pill",a.className="menu_button st-pw-return-pill",a.innerHTML=`
    <span class="st-pw-return-pill-main" title="返回 User 人设栏目">
      <i class="fa-solid fa-arrow-left"></i>
      <span>返回人设管理 (${I(t)})</span>
    </span>
    <span class="st-pw-return-pill-close" title="关闭此悬浮按钮">
      <i class="fa-solid fa-xmark"></i>
    </span>
  `,a.querySelector(".st-pw-return-pill-main")?.addEventListener("click",n=>{n.stopPropagation(),Kt(),e==="modal"?Ae():Jt()}),a.querySelector(".st-pw-return-pill-close")?.addEventListener("click",n=>{n.stopPropagation(),Kt()}),document.body.appendChild(a),s.minimizedReturnPill=a}function Kt(){s.minimizedReturnPill&&(s.minimizedReturnPill.remove(),s.minimizedReturnPill=null),document.querySelector("#st_pw_return_pill")?.remove()}async function ue(t){const e=String(t||"").trim();if(!e)throw new Error("世界书名称为空");const a=V();if(typeof a.loadWorldInfo=="function"){const d=await a.loadWorldInfo(e);if(d&&typeof d=="object")return(!d.entries||typeof d.entries!="object")&&(d.entries={}),s.worldbookCache.set(e,{fetchedAt:Date.now(),data:d}),d}const n=typeof a.getRequestHeaders=="function"?a.getRequestHeaders():{"Content-Type":"application/json"},r=await fetch("/api/worldinfo/get",{method:"POST",headers:n,body:JSON.stringify({name:e})});if(!r.ok)throw new Error(`读取世界书「${e}」失败 (HTTP ${r.status})`);const i=await r.json();if(!i||typeof i!="object")throw new Error(`世界书「${e}」返回格式无效`);return(!i.entries||typeof i.entries!="object")&&(i.entries={}),s.worldbookCache.set(e,{fetchedAt:Date.now(),data:i}),i}async function xt(t,e){const a=String(t||"").trim();if(!a||!e)throw new Error("世界书名称或数据为空");const n=V();if(typeof n.saveWorldInfo=="function")return await n.saveWorldInfo(a,e,!0),s.worldbookCache.set(a,{fetchedAt:Date.now(),data:e}),n.reloadWorldInfoEditor?.(a,!1),!0;const r=typeof n.getRequestHeaders=="function"?n.getRequestHeaders():{"Content-Type":"application/json"},i=await fetch("/api/worldinfo/edit",{method:"POST",headers:r,body:JSON.stringify({name:a,data:e})});if(!i.ok)throw new Error(`保存世界书「${a}」失败 (HTTP ${i.status})`);s.worldbookCache.set(a,{fetchedAt:Date.now(),data:e});const d=document.querySelector("#world_editor_select");if(d){const p=d.options?.[d.selectedIndex];p&&(p.textContent.trim()===a||p.value===a)&&globalThis.jQuery?.(d).trigger("change")}return!0}async function $s(t){const e=String(t||"").trim();if(!e){globalThis.toastr?.warning?.("请先选择一本世界书");return}let a=document.querySelector("#st_pw_wb_inspector_modal");a||(a=document.createElement("div"),a.id="st_pw_wb_inspector_modal",a.className="st-pw-modal-backdrop",document.body.appendChild(a)),Ht(a),a.classList.remove("st-pw-hidden"),a.innerHTML=`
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
  `,a.querySelector(".st-pw-close-wb-modal")?.addEventListener("click",()=>{a.classList.add("st-pw-hidden")});try{const n=await ue(e);_s(a,e,n)}catch(n){const r=a.querySelector(".st-pw-wb-body");r&&(r.innerHTML=`
        <div class="st-pw-error-box">
          <p>读取失败：${I(n.message)}</p>
          <button type="button" class="menu_button st-pw-fallback-jump-btn">
            在酒馆世界书编辑器中打开
          </button>
        </div>
      `,r.querySelector(".st-pw-fallback-jump-btn")?.addEventListener("click",()=>{a.classList.add("st-pw-hidden"),ke(e,{fromWardrobeModal:!0})}))}}function _s(t,e,a){let n="",r="all",i=null;function d(){const u=a.entries||{};return Object.entries(u).map(([b,h])=>({_key:b,uid:h.uid??Number(b),comment:String(h.comment??""),keyList:Array.isArray(h.key)?h.key:[],content:String(h.content??""),constant:!!h.constant,disable:!!h.disable,order:Number(h.order??100),depth:Number(h.depth??4),raw:h})).sort((b,h)=>h.order-b.order||Number(b.uid)-Number(h.uid))}function p(){const u=d(),b=u.filter(c=>!c.disable).length,h=u.filter(c=>!c.disable&&c.constant).length,f=b-h,w=u.length-b,$=n.trim().toLowerCase(),y=u.filter(c=>r==="enabled"&&c.disable||r==="constant"&&(c.disable||!c.constant)||r==="keyword"&&(c.disable||c.constant)||r==="disabled"&&!c.disable?!1:$?c.comment.toLowerCase().includes($)||c.keyList.join(", ").toLowerCase().includes($)||c.content.toLowerCase().includes($):!0);t.innerHTML=`
      <div class="st-pw-wb-dialog" role="dialog" aria-modal="true">
        <div class="st-pw-modal-header">
          <div class="st-pw-header-left">
            <span class="st-pw-modal-title">${I(e)}</span>
            <span class="st-pw-header-meta">${b} / ${u.length} 启用</span>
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
          <input type="search" class="text_pole st-pw-wb-search-input" placeholder="搜索标题、关键词或内容…" value="${v(n)}" />
          <div class="st-pw-wb-filter-tabs">
            <button type="button" class="st-pw-filter-pill ${r==="all"?"active":""}" data-filter="all">全部 (${u.length})</button>
            <button type="button" class="st-pw-filter-pill ${r==="constant"?"active":""}" data-filter="constant">常驻 (${h})</button>
            <button type="button" class="st-pw-filter-pill ${r==="keyword"?"active":""}" data-filter="keyword">关键词 (${f})</button>
            <button type="button" class="st-pw-filter-pill ${r==="disabled"?"active":""}" data-filter="disabled">停用 (${w})</button>
          </div>
          <div class="st-pw-wb-bulk-btns">
            <button type="button" class="menu_button st-pw-mini-btn st-pw-wb-enable-all">全开</button>
            <button type="button" class="menu_button st-pw-mini-btn st-pw-wb-disable-all">全关</button>
          </div>
        </div>

        <div class="st-pw-wb-list">
          ${y.length===0?'<div class="st-pw-empty-state">无匹配条目</div>':y.map(c=>{const m=i===String(c._key),g=c.constant?"is-constant":"is-keyword",_=c.constant?"常驻":"关键词",E=c.constant?"":c.keyList.length?c.keyList.join(", "):"未设关键词";return`
                      <div class="st-pw-wb-row ${c.disable?"is-disabled":""} ${m?"is-expanded":""}" data-entry-key="${v(c._key)}">
                        <div class="st-pw-wb-row-bar">
                          <input type="checkbox" class="st-pw-wb-toggle-enable" data-entry-key="${v(c._key)}" ${c.disable?"":"checked"} title="启用/停用" />
                          <button type="button" class="st-pw-mode-tag ${g} st-pw-wb-toggle-constant" data-entry-key="${v(c._key)}" title="点击切换常驻 / 关键词触发">
                            <span class="st-pw-dot"></span>${_}
                          </button>
                          <div class="st-pw-wb-row-title st-pw-wb-expand-trigger" data-entry-key="${v(c._key)}">
                            <span class="st-pw-entry-name">${I(c.comment||`(未命名 #${c.uid})`)}</span>
                            ${E?`<span class="st-pw-entry-keys">${I(E)}</span>`:""}
                          </div>
                          <span class="st-pw-entry-order" title="插入顺序 (Order)">#${c.order}</span>
                          <button type="button" class="st-pw-icon-btn st-pw-wb-jump-entry-btn" data-entry-uid="${v(c.uid??c._key)}" title="在酒馆世界书编辑器中定位此条目">
                            <i class="fa-solid fa-arrow-up-right-from-square"></i>
                          </button>
                          <button type="button" class="st-pw-icon-btn st-pw-wb-expand-trigger" data-entry-key="${v(c._key)}" title="展开/收起编辑">
                            <i class="fa-solid fa-chevron-${m?"up":"down"}"></i>
                          </button>
                        </div>
                        ${m?`
                              <div class="st-pw-wb-row-detail">
                                <div class="st-pw-wb-detail-grid">
                                  <div>
                                    <label>标题</label>
                                    <input type="text" class="text_pole st-pw-edit-comment" value="${v(c.comment)}" />
                                  </div>
                                  <div>
                                    <label>触发关键词（逗号分隔）</label>
                                    <input type="text" class="text_pole st-pw-edit-keys" value="${v(c.keyList.join(", "))}" placeholder="${c.constant?"当前为常驻模式，无需关键词":"输入触发词…"}" />
                                  </div>
                                  <div>
                                    <label>权重顺序 (Order)</label>
                                    <input type="number" class="text_pole st-pw-edit-order" value="${v(c.order)}" />
                                  </div>
                                </div>
                                <div class="st-pw-form-row">
                                  <label>内容 (${c.content.length} 字)</label>
                                  <textarea class="text_pole st-pw-edit-content" rows="6">${I(c.content)}</textarea>
                                </div>
                                <div class="st-pw-editor-footer">
                                  <button type="button" class="menu_button st-pw-delete-entry-btn" data-entry-key="${v(c._key)}">
                                    删除条目
                                  </button>
                                  <button type="button" class="menu_button st-pw-primary-btn st-pw-save-entry-btn" data-entry-key="${v(c._key)}">
                                    保存修改
                                  </button>
                                </div>
                              </div>
                            `:""}
                      </div>
                    `}).join("")}
        </div>
      </div>
    `,t.querySelector(".st-pw-close-wb-modal")?.addEventListener("click",()=>{t.classList.add("st-pw-hidden")}),t.querySelector(".st-pw-wb-jump-host-btn")?.addEventListener("click",()=>{t.classList.add("st-pw-hidden"),ke(e,{fromWardrobeModal:!0})});const S=t.querySelector(".st-pw-wb-search-input");let o=!1;const l=c=>{const m=c.selectionStart;p();const g=t.querySelector(".st-pw-wb-search-input");g&&(g.focus({preventScroll:!0}),typeof m=="number"&&g.setSelectionRange(m,m))};S?.addEventListener("compositionstart",()=>{o=!0}),S?.addEventListener("compositionend",c=>{o=!1,n=c.target.value,l(c.target)}),S?.addEventListener("input",c=>{n=c.target.value,!(o||c.isComposing)&&l(c.target)}),t.querySelectorAll(".st-pw-filter-pill").forEach(c=>{c.addEventListener("click",()=>{r=c.getAttribute("data-filter")||"all",p()})}),t.querySelector(".st-pw-wb-add-entry-btn")?.addEventListener("click",async()=>{const c=Object.keys(a.entries||{}).map(Number).filter(Number.isFinite),m=c.length?Math.max(...c)+1:0,g=String(m);a.entries[g]={uid:m,key:[],keysecondary:[],comment:`新条目 #${m+1}`,content:"",constant:!0,vectorized:!1,selective:!0,selectiveLogic:0,addMemo:!0,order:100,position:0,disable:!1,excludeRecursion:!1,preventRecursion:!1,delayUntilRecursion:!1,probability:100,useProbability:!0,depth:4,group:"",groupOverride:!1,groupWeight:100,scanDepth:null,caseSensitive:null,matchWholeWords:null,useGroupScoring:null,automationId:"",role:null,sticky:0,cooldown:0,delay:0},i=g,r="all",await xt(e,a),p()}),t.querySelector(".st-pw-wb-enable-all")?.addEventListener("click",async()=>{for(const c of y)a.entries?.[c._key]&&(a.entries[c._key].disable=!1);await xt(e,a),p()}),t.querySelector(".st-pw-wb-disable-all")?.addEventListener("click",async()=>{for(const c of y)a.entries?.[c._key]&&(a.entries[c._key].disable=!0);await xt(e,a),p()}),t.querySelectorAll(".st-pw-wb-toggle-enable").forEach(c=>{c.addEventListener("change",async m=>{const g=m.target.getAttribute("data-entry-key");g&&a.entries?.[g]&&(a.entries[g].disable=!m.target.checked,await xt(e,a),p())})}),t.querySelectorAll(".st-pw-wb-toggle-constant").forEach(c=>{c.addEventListener("click",async m=>{m.stopPropagation();const g=c.getAttribute("data-entry-key");g&&a.entries?.[g]&&(a.entries[g].constant=!a.entries[g].constant,await xt(e,a),p())})}),t.querySelectorAll(".st-pw-wb-jump-entry-btn").forEach(c=>{c.addEventListener("click",async m=>{m.stopPropagation();const g=c.getAttribute("data-entry-uid");t.classList.add("st-pw-hidden"),await ke(e,{fromWardrobeModal:!0,uid:g})})}),t.querySelectorAll(".st-pw-wb-expand-trigger").forEach(c=>{c.addEventListener("click",()=>{const m=c.getAttribute("data-entry-key");i=i===m?null:m,p()})}),t.querySelectorAll(".st-pw-save-entry-btn").forEach(c=>{c.addEventListener("click",async()=>{const m=c.getAttribute("data-entry-key"),g=c.closest(".st-pw-wb-row");if(!m||!g||!a.entries?.[m])return;const _=g.querySelector(".st-pw-edit-comment")?.value??"",E=g.querySelector(".st-pw-edit-keys")?.value??"",x=Number(g.querySelector(".st-pw-edit-order")?.value??100),L=g.querySelector(".st-pw-edit-content")?.value??"";a.entries[m].comment=_.trim(),a.entries[m].key=E.split(/[,，]/).map(C=>C.trim()).filter(Boolean),Number.isFinite(x)&&(a.entries[m].order=x),a.entries[m].content=L,await xt(e,a),globalThis.toastr?.success?.("已保存"),i=null,p()})}),t.querySelectorAll(".st-pw-delete-entry-btn").forEach(c=>{c.addEventListener("click",async()=>{const m=c.getAttribute("data-entry-key");if(!m||!a.entries?.[m])return;const g=a.entries[m].comment||`#${m}`;await St("删除世界书条目",`确定删除条目「${g}」吗？`)&&(delete a.entries[m],i=null,await xt(e,a),p())})})}p()}async function Aa(t=[]){const e=K();if(!e.enabled)return{blocks:[],summary:[]};const a=dt();if(!a)return{blocks:[],summary:[]};const n=ot(a),r=Math.max(1,Number(e.scanDepth)||5),i=t.filter(u=>u&&typeof u=="object"&&!u.is_system).slice(-r).map(u=>String(u?.mes??"")).join(`
`).toLowerCase(),d=[],p=[];for(const u of n.traits)if(!(!u||!u.enabled||!String(u.content||"").trim()))if(u.triggerMode==="keyword"){const b=String(u.keywords||"").split(/[,，]/).map(h=>h.trim().toLowerCase()).filter(Boolean).find(h=>i.includes(h));if(!b)continue;d.push(`[${u.title||"设定"}]
${u.content.trim()}`),p.push({type:"trait",title:u.title||"未命名设定",reason:`关键词: ${b}`})}else d.push(`[${u.title||"设定"}]
${u.content.trim()}`),p.push({type:"trait",title:u.title||"未命名设定",reason:"常驻"});for(const u of n.extraWorldbooks)if(!(!u||!u.enabled||!u.name))try{let b=s.worldbookCache.get(u.name)?.data;b||(b=await ue(u.name));const h=Object.values(b?.entries||{});for(const f of h)if(!(!f||f.disable||!String(f.content||"").trim()))if(f.constant)d.push(f.content.trim()),p.push({type:"worldbook",book:u.name,title:f.comment||`#${f.uid}`,reason:"常驻"});else{const w=(Array.isArray(f.key)?f.key:[]).map($=>String($||"").trim().toLowerCase()).filter(Boolean).find($=>i.includes($));w&&(d.push(f.content.trim()),p.push({type:"worldbook",book:u.name,title:f.comment||`#${f.uid}`,reason:`关键词: ${w}`}))}}catch(b){console.warn(`[${Z}] 读取附加世界书「${u.name}」跳过:`,b)}return s.lastPromptInjectedSummary=p,{blocks:d,summary:p}}globalThis.PersonaWardrobe_interceptGeneration=async function(t,e,a,n){if(n!=="quiet")try{const{blocks:r}=await Aa(Array.isArray(t)?t:[]);if(!r.length||!Array.isArray(t)||t.length===0)return;const i={is_user:!1,is_system:!1,name:"Persona Wardrobe",send_date:Date.now(),mes:r.join(`

`),extra:{isSmallSys:!0,source:Z}},d=Math.max(0,t.length-1);t.splice(d,0,i)}catch(r){console.error(`[${Z}] 生成拦截器执行异常:`,r)}};function Ae(t=null){Kt();const e=document.querySelector("#extensionsMenu"),a=document.querySelector("#extensionsMenuButton");e&&window.getComputedStyle(e).display!=="none"&&(a?a.click():e.style.display="none"),(!s.diskAvatarFetched||!s.diskAvatarSet||s.diskAvatarSet.size===0)&&ft().then(()=>{U(),At({force:!0})});const n=at(),r=dt();t?s.selectedAvatarId=t:(!s.selectedAvatarId||!n.some(d=>d.avatarId===s.selectedAvatarId))&&(s.selectedAvatarId=r||n[0]?.avatarId||null);let i=document.querySelector("#stm_pw_wardrobe_modal");i||(i=document.createElement("div"),i.id="stm_pw_wardrobe_modal",i.className="st-pw-modal-backdrop",document.body.appendChild(i)),Ht(i),Wt(i),i.classList.remove("st-pw-hidden"),At({force:!0})}function Ca(t,e,a,n){if(!s.multiSelectMode)return"";const r=s.multiSelectedIds.size,i=r===0?"disabled":"";return`
    <div class="st-pw-multi-bar">
      <div class="st-pw-multi-bar-top">
        <span class="st-pw-multi-count">已选 <strong class="st-pw-multi-count-num">${r}</strong> 项</span>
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
          ${(t.groups||[]).map(d=>`<option value="add:${v(d)}">加入分组：${I(d)}</option>`).join("")}
          <option value="__new__">+ 新建分组并加入…</option>
          ${s.activeFilter.startsWith("group:")?`<option value="remove:${v(s.activeFilter.slice(6))}">— 从当前分组「${I(s.activeFilter.slice(6))}」移出 —</option>`:""}
          <option value="__ungroup__">— 清空所选的全部自定义分组 —</option>
        </select>

        <select class="text_pole st-pw-multi-select-ctrl st-pw-multi-char-select" ${i} title="将已勾选的 User 一次性绑定到角色卡或清空绑定">
          <option value="">批量角色绑定…</option>
          ${a?`<option value="${v(a)}">★ 绑到当前：${I(a)}</option>`:""}
          ${e.filter(d=>d.name!==a).map(d=>`<option value="${v(d.name)}">绑到角色：${I(d.name)}</option>`).join("")}
          <option value="__custom_char__">+ 手动输入角色名绑定…</option>
          <option value="__clear_all_chars__">— 清空所选的全部角色绑定 —</option>
        </select>

        <select class="text_pole st-pw-multi-select-ctrl st-pw-multi-book-select" ${i} title="为已勾选的 User 批量设置或解绑主世界书">
          <option value="">批量设世界书…</option>
          ${n.map(d=>`<option value="${v(d)}">设为主书：${I(d)}</option>`).join("")}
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
  `}function kt(t,e,{currentGroupName:a=""}={}){const n=!!s.multiSelectMode,r=n&&s.multiSelectedIds.has(t.avatarId),i=!n&&e===t.avatarId,d=t.meta.extraWorldbooks.filter($=>$.enabled).length,p=t.meta.traits.filter($=>$.enabled).length,u=Array.isArray(t.meta.presets)?t.meta.presets.length:0,b=Ut(t.avatarId),h=b.charCount>0||b.chatCount>0||b.durationMs>0,f=Rt(t.avatarId),w=s.whitePlaceholderIds.has(t.avatarId)&&!s.resolvedExternalAvatars.has(t.avatarId)&&!K().avatarUrlCache?.[t.avatarId];return`
    <div class="st-pw-persona-item ${n?"is-multi-mode":""} ${r?"is-multi-checked":""} ${i?"is-selected":""} ${t.isActive?"is-active-user":""}" data-avatar-id="${v(t.avatarId)}">
      ${n?`<input type="checkbox" class="st-pw-multi-check" data-avatar-id="${v(t.avatarId)}" ${r?"checked":""} aria-label="勾选 ${v(t.name)}" />`:""}
      <img class="st-pw-item-avatar b-loaded loaded ${w?"st-pw-placeholder-pending":""}" src="${v(t.avatarUrl)}" data-real-src="${v(t.avatarUrl)}" data-no-lazy="1" data-loaded="true" data-avatar-id="${v(t.avatarId)}" data-fallback-src="${v(f)}" decoding="async" alt="" />
      <div class="st-pw-item-main">
        <div class="st-pw-item-title-line">
          <span class="st-pw-item-name" title="${v(t.name)}">${I(t.name)}</span>
          ${t.title?`<span class="st-pw-tiny-tag" title="人设称号/副标题：${v(t.title)}">${I(t.title)}</span>`:""}
          ${da(t.meta,{excludeGroup:a,maxVisible:1})}
          ${t.isLukerCharacterOnly?'<span class="st-pw-tiny-tag" title="Luker 角色卡专属人设 (Character Only)">卡内专属</span>':""}
        </div>
        <div class="st-pw-item-sub-line">
          ${t.lorebook?`<span class="st-pw-item-book">${I(t.lorebook)}</span>`:'<span class="st-pw-muted">未绑书</span>'}
          ${d?`<span>+${d}书</span>`:""}
          ${p?`<span>· ${p}设定</span>`:""}
          ${u?`<span>· ${u}快照</span>`:""}
          ${(t.meta.boundCharacters?.length||0)===1?`<span title="绑定角色：${v(t.meta.boundCharacters[0])}">· 绑:${I(t.meta.boundCharacters[0])}</span>`:(t.meta.boundCharacters?.length||0)>=2?`<span title="${v(t.meta.boundCharacters.join(" / "))}">· 绑${t.meta.boundCharacters.length}卡</span>`:""}
          ${h?`<span class="st-pw-usage-badge" title="已聊 ${b.charCount} 个角色卡 · ${b.chatCount} 个聊天档 · 累计 ${Me(b.durationMs)}">· ${b.charCount}角/${b.chatCount}档/${qe(b.durationMs)}</span>`:""}
        </div>
      </div>
      <div class="st-pw-item-actions">
        <button type="button" class="st-pw-fav-btn ${t.meta.favorite?"is-fav":""}" data-avatar-id="${v(t.avatarId)}" title="收藏">
          <i class="fa-${t.meta.favorite?"solid":"regular"} fa-star"></i>
        </button>
        ${t.isActive?'<span class="st-pw-active-label">当前</span>':n?"":`<button type="button" class="menu_button st-pw-mini-btn st-pw-use-persona-btn" data-avatar-id="${v(t.avatarId)}">使用</button>`}
      </div>
    </div>
  `}function mt(t,e){return e?[t.name,t.avatarId,t.description,t.lorebook,...nt(t.meta),t.meta.note,...t.meta.tags||[],...t.meta.boundCharacters||[],...(t.meta.extraWorldbooks||[]).map(a=>a.name),...(t.meta.traits||[]).map(a=>`${a.title} ${a.keywords}`)].join(" ").toLowerCase().includes(e):!0}function La(t,e,a,n){const r=t.filter($=>$.isLukerCharacterOnly).length,i=t.length-r,d=t.filter($=>$.meta.favorite).length,p=t.filter($=>{const y=Ut($.avatarId);return y.chatCount>0||y.durationMs>0}).length,u=[];s.lastExcludedOrphanCount>0&&u.push(`已过滤 ${s.lastExcludedOrphanCount} 条无头像残留`),s.lastMergedDuplicateCount>0&&u.push(`已合并 ${s.lastMergedDuplicateCount} 条跨卡同名重复`);const b=e.find($=>$.isCurrentChar)||null,h=e.filter($=>!$.isCurrentChar),f=h.length>=2,w=s.activeFilter.startsWith("char:")&&(!b||s.activeFilter!==b.id);return`
    <div class="st-pw-group-tabs">
      <button type="button" class="st-pw-filter-pill ${s.activeFilter==="all"?"active":""}" data-filter="all" title="所有去重后的真实人设总数">
        全部 (${t.length})
      </button>
      ${r>0?`
            <button type="button" class="st-pw-filter-pill ${s.activeFilter==="global"?"active":""}" data-filter="global" title="全局人设列表中的人设数量（与 Luker 原生全局列表一致）">
              全局 (${i})
            </button>
            <button type="button" class="st-pw-filter-pill ${s.activeFilter==="dedicated"?"active":""}" data-filter="dedicated" title="Luker 中设为 Character Only 仅保存在角色卡内部的人设">
              卡内专属 (${r})
            </button>
          `:""}
      ${p>0?`
            <button type="button" class="st-pw-filter-pill ${s.activeFilter==="chatted"?"active":""}" data-filter="chatted" title="有过聊天档记录的 User">
              已聊过 (${p})
            </button>
          `:""}
      <button type="button" class="st-pw-filter-pill ${s.activeFilter==="fav"?"active":""}" data-filter="fav">
        收藏 (${d})
      </button>
      ${b?`
            <button type="button" class="st-pw-filter-pill ${s.activeFilter===b.id?"active":""}" data-filter="${v(b.id)}" title="当前打开角色绑定的 User">
              <i class="fa-solid fa-user-tag"></i> ${I(b.name)} (${b.members.length})
            </button>
          `:""}
      ${f?`
            <select class="text_pole st-pw-char-filter-select ${w?"is-active-select":""}" title="按绑定角色筛选 User（避免大量连线角色撑满屏幕）">
              <option value="all">按角色筛选 (${e.length})…</option>
              ${e.map($=>`<option value="${v($.id)}" ${s.activeFilter===$.id?"selected":""}>${$.isCurrentChar?"★ ":""}${I($.name)} (${$.members.length})</option>`).join("")}
            </select>
          `:h.map($=>`
                  <button type="button" class="st-pw-filter-pill ${s.activeFilter===$.id?"active":""}" data-filter="${v($.id)}" title="角色绑定的 User 自动分组">
                    <i class="fa-solid fa-user-tag"></i> ${I($.name)} (${$.members.length})
                  </button>
                `).join("")}
      ${(()=>{const $=ae(a),y=s.activeFilter.startsWith("group:")||s.activeFilter.startsWith("gparent:");return $.length<=3&&a.length<=4?$.map(S=>S.kind==="parent"?`
                  <button type="button" class="st-pw-filter-pill ${s.activeFilter===S.sectionId?"active":""}" data-filter="${v(S.sectionId)}" title="筛选大类「${v(S.parentName)}」及其全部子分组">
                    <i class="fa-solid fa-folder-open"></i> ${I(S.parentName)} (${S.uniqueCount})
                  </button>
                `:`
                  <button type="button" class="st-pw-filter-pill ${s.activeFilter===S.group.id?"active":""}" data-filter="${v(S.group.id)}">
                    ${I(S.group.name)} (${S.group.members.length})
                  </button>
                `).join(""):`
          <select class="text_pole st-pw-char-filter-select st-pw-group-filter-select ${y?"is-active-select":""}" title="按自定义大类或子分组筛选 User">
            <option value="all">按分组筛选 (${a.length})…</option>
            ${$.map(S=>{if(S.kind==="leaf")return`<option value="${v(S.group.id)}" ${s.activeFilter===S.group.id?"selected":""}>📁 ${I(S.group.name)} (${S.group.members.length})</option>`;const o=`<option value="${v(S.sectionId)}" ${s.activeFilter===S.sectionId?"selected":""}>📁 ${I(S.parentName)} · 全部 (${S.uniqueCount})</option>`,l=S.children.map(c=>`<option value="${v(c.group.id)}" ${s.activeFilter===c.group.id?"selected":""}>　├ 📂 ${I(c.childName)} (${c.group.members.length})</option>`).join("");return o+l}).join("")}
          </select>
        `})()}
      ${(e.length>0||a.length>0)&&n.length>0?`<button type="button" class="st-pw-filter-pill ${s.activeFilter==="ungrouped"?"active":""}" data-filter="ungrouped">未分组 (${n.length})</button>`:""}
    </div>
    ${u.length>0?`<div class="st-pw-dedup-notice">${I(u.join(" · "))}</div>`:""}
  `}function me(t,e,a=""){return`<details class="st-pw-action-menu st-pw-quiet-menu">
    <summary class="${a?"menu_button st-pw-mini-btn st-pw-primary-btn":"st-pw-quiet-icon"}" aria-label="${v(t)}" title="${v(t)}">${a||'<i class="fa-solid fa-ellipsis" aria-hidden="true"></i>'}</summary>
    <div class="st-pw-action-menu-items">${e}</div>
  </details>`}function Ss(t,e){const a=ae(t),n=(p,u,b,h,f,w=!1)=>`<button type="button" class="st-pw-quiet-icon ${w?"st-pw-move-parent-group-btn":"st-pw-move-group-btn"}"
      ${w?"data-parent-name":"data-group-name"}="${v(p)}" data-move-dir="${u}"
      aria-label="${v(h+" "+p)}" title="${v(h)}" ${f?"":"disabled"}>${b}</button>`,r=(p,u,b,h,f,w=!1)=>`<div class="st-pw-reorder-row">
      <span class="st-pw-reorder-name">${I(u)} <small>${b}</small></span>
      <span class="st-pw-reorder-buttons">
        ${n(p,"top","⇈","置顶",h>0,w)}
        ${n(p,"up","↑","上移",h>0,w)}
        ${n(p,"down","↓","下移",h<f-1,w)}
      </span>
    </div>`,i=a.find(p=>p.kind==="parent"&&p.parentName===e),d=p=>`<div class="st-pw-reorder-nested">${p.children.map((u,b)=>r(u.group.name,u.childName,u.group.members.length,b,p.children.length)).join("")}</div>`;return`<section class="st-pw-reorder-body" aria-label="调整分组顺序">
    <div class="st-pw-reorder-head"><strong>${i?I(i.parentName)+" · 子组顺序":"调整分组顺序"}</strong>
      <button type="button" class="menu_button st-pw-mini-btn st-pw-primary-btn st-pw-finish-reorder">完成</button>
    </div>
    <div class="st-pw-reorder-rows">${i?d(i):a.map((p,u)=>p.kind==="leaf"?r(p.group.name,p.group.name,p.group.members.length,u,a.length,!0):r(p.parentName,p.parentName,p.uniqueCount,u,a.length,!0)+d(p)).join("")||'<p class="st-pw-muted-hint">还没有可调整的自定义分组。</p>'}</div>
  </section>`}function Ia({mode:t="inline",compact:e=!1,customGroups:a=[],searchId:n,charSelectId:r,hostChars:i,currentCharName:d,settings:p,sameNameBuckets:u=[]}){const b=t==="inline",h=b?"st-pw-inline-create-btn":"st-pw-modal-create-btn",f=b?"st-pw-inline-upload-btn":"st-pw-modal-upload-btn",w=b?"st-pw-inline-add-group-btn":"st-pw-add-group-btn",$=p.sortBy||"default",y=p.viewMode||"standard",S=Array.isArray(u)?u.length:0,o=`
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
      <input type="text" id="${v(n)}" class="text_pole st-pw-sidebar-search" placeholder="搜索人设、分组、世界书…" value="${v(s.searchQuery)}" autocomplete="off" />
      <button type="button" class="menu_button st-pw-mini-btn st-pw-toggle-multi-btn ${s.multiSelectMode?"is-active-mode":""}" title="开启多选模式，批量移入分组、绑卡、绑世界书、导出分享包或删除">
        ${s.multiSelectMode?`完成${s.multiSelectedIds.size>0?` (${s.multiSelectedIds.size})`:""}`:"多选"}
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
      <button type="button" class="menu_button st-pw-mini-btn st-pw-scan-history-btn" ${s.isScanningHistory?"disabled":""} title="扫描全部历史聊天存档的使用时长与场次">
        <i class="fa-solid fa-${s.isScanningHistory?"spinner fa-spin":"chart-simple"}"></i> ${s.isScanningHistory?I(s.scanProgressText||"扫描中…"):"扫描统计"}
      </button>
      <button type="button" class="menu_button st-pw-mini-btn st-pw-toggle-samename-btn ${p.autoGroupSameName?"is-active-mode":""}" title="开启后，名字相同的多个人设（≥2 个同名）将自动归为一组">
        <i class="fa-solid fa-user-group"></i> 同名成组${S>0?` (${S})`:""}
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
      <select id="${v(r)}" class="text_pole st-pw-flex-select" title="选一个角色卡，把多个人设绑到它下面自动归为一组">
        <option value="">+ 按角色绑一组人设…</option>
        ${d?`<option value="${v(d)}">当前角色：${I(d)}</option>`:""}
        ${i.filter(g=>g.name!==d).map(g=>`<option value="${v(g.name)}">${I(g.name)}</option>`).join("")}
      </select>
    </div>
    </div>

    <div class="st-pw-list-prefs-bar">
      <select class="text_pole st-pw-sort-select" title="选择人设排序方式">
        <option value="default" ${$==="default"?"selected":""}>排序：默认</option>
        <option value="recent" ${$==="recent"?"selected":""}>排序：最近使用</option>
        <option value="duration" ${$==="duration"?"selected":""}>排序：聊天时长</option>
        <option value="chats" ${$==="chats"?"selected":""}>排序：聊天档数</option>
        <option value="fav" ${$==="fav"?"selected":""}>排序：收藏优先</option>
        <option value="name" ${$==="name"?"selected":""}>排序：名称 A-Z</option>
      </select>
      <div class="st-pw-view-seg" role="group" aria-label="列表视图切换">
        <button type="button" class="st-pw-view-seg-btn ${y==="standard"?"active":""}" data-view-mode="standard" title="标准卡片"><i class="fa-solid fa-bars"></i></button>
        <button type="button" class="st-pw-view-seg-btn ${y==="compact"?"active":""}" data-view-mode="compact" title="紧凑单行"><i class="fa-solid fa-grip-lines"></i></button>
        <button type="button" class="st-pw-view-seg-btn ${y==="grid"?"active":""}" data-view-mode="grid" title="头像宫格"><i class="fa-solid fa-border-all"></i></button>
      </div>
      <button type="button" class="menu_button st-pw-mini-btn ${w}" title="新建自定义分组">
        + 新建组
      </button>
    </div>
  `;if(!e)return o;const l=o.indexOf('<div class="st-pw-inline-left-top">'),c=document.createElement("template");c.innerHTML=o.slice(l);const m=g=>c.content.querySelector(g)?.outerHTML||"";return o.slice(0,l)+`<div class="st-pw-list-head-primary">
      ${me("新建菜单",m("."+h)+m("."+f)+m(".st-pw-import-share-pack-btn")+m("."+w),'+ 新建 <i class="fa-solid fa-chevron-down" aria-hidden="true"></i>')}
    </div>
    <div class="st-pw-compact-search">
      ${m(".st-pw-sidebar-search")}
      ${m(".st-pw-toggle-multi-btn")}
      ${me("整理人设",m(".st-pw-fold-all-btn")+m(".st-pw-sync-cloud-avatars-btn")+m(".st-pw-toggle-samename-btn")+m(".st-pw-scan-history-btn")+m(".st-pw-sidebar-create-bar")+`<button type="button" class="st-pw-open-reorder" ${a.length?"":"disabled"}>调整分组顺序</button>`+m(".st-pw-sort-select")+m(".st-pw-view-seg"))}
    </div>`}function At({force:t=!1}={}){const e=document.querySelector("#stm_pw_wardrobe_modal");if(!e||e.classList.contains("st-pw-hidden")||!t&&document.activeElement&&e.contains(document.activeElement)&&(document.activeElement.tagName==="INPUT"||document.activeElement.tagName==="TEXTAREA"||document.activeElement.tagName==="SELECT")&&document.activeElement.type!=="checkbox")return;const a=K(),n=at(),r=Re(),i=ne(),d=It()?.name||"",{characterGroups:p,customGroups:u,ungroupedMembers:b,sameNameBuckets:h}=ce(n),f=n.find(B=>B.isActive)||null,w=n.find(B=>B.avatarId===s.selectedAvatarId)||f||n[0]||null;if(w&&s.selectedAvatarId!==w.avatarId&&(s.selectedAvatarId=w.avatarId),s.activeFilter.startsWith("char:")&&!p.some(B=>B.id===s.activeFilter)&&(s.activeFilter="all"),s.activeFilter.startsWith("group:")&&!u.some(B=>B.id===s.activeFilter)&&(s.activeFilter="all"),s.activeFilter.startsWith("gparent:")){const B=s.activeFilter.slice(8);u.some(tt=>rt(tt.name).parent===B)||(s.activeFilter="all")}const $=s.searchQuery.trim().toLowerCase(),y=f?f.meta:null,S=y?y.extraWorldbooks.filter(B=>B.enabled&&B.name):[],o=y?y.traits.filter(B=>B.enabled&&String(B.content||"").trim()):[],l=e.classList.contains("stm-embedded-wardrobe"),c=l?s.inlineOptions:null,m=c?.detail,g=l&&(s.wardrobeDetailPage||!!m),_=l&&!m&&s.wardrobeReorderParent!==null;if(m){const{avatarId:B,name:tt,title:T,avatarUrl:R}=w??{};m.select(w?{avatarId:B,name:tt,title:T,avatarUrl:R}:null)}const E=`
    <div class="st-pw-wardrobe-dialog" role="dialog" aria-modal="true">
      <div class="st-pw-modal-header">
        <div class="st-pw-header-left">
          ${l?"":'<span class="st-pw-modal-title">人设管理</span>'}
          <span class="st-pw-header-meta">当前生效：<strong>${I(f?f.name:"无")}</strong></span>
          ${f?.lorebook?`
                <span class="st-pw-header-divider">·</span>
                <span class="st-pw-header-meta">世界书：<strong>${I(f.lorebook)}</strong></span>
                <button type="button" class="menu_button st-pw-mini-btn st-pw-act-popup-book" data-book="${v(f.lorebook)}">条目</button>
                <button type="button" class="menu_button st-pw-mini-btn st-pw-act-jump-book" data-book="${v(f.lorebook)}">跳转</button>
              `:""}
          ${S.length||o.length?`<span class="st-pw-header-divider">·</span><span class="st-pw-header-meta">附加书 ${S.length} · 随身设定 ${o.length}</span>`:""}
        </div>
        <div class="st-pw-modal-header-actions">
          <button type="button" class="menu_button st-pw-mini-btn st-pw-preview-active-prompt-btn">生效预览</button>
          ${l?"":'<button type="button" class="menu_button st-pw-mini-btn st-pw-refresh-host-btn" title="同步列表"><i class="fa-solid fa-rotate"></i></button>'}
          <button type="button" class="menu_button st-pw-mini-btn st-pw-close-wardrobe-btn" title="关闭"><i class="fa-solid fa-xmark"></i> 关闭</button>
        </div>
      </div>

      <div class="st-pw-workbench ${g?"st-pw-show-detail":"st-pw-show-list"}${m?" st-pw-external-detail":""}"${s.desktopSidebarWidth?` style="--st-pw-sidebar-w:${s.desktopSidebarWidth}px"`:""}>
        <aside class="st-pw-sidebar" tabindex="-1" aria-label="人设列表">
          ${Ia({mode:"modal",compact:l,customGroups:u,searchId:"st_pw_search_input",charSelectId:"st_pw_create_char_group_select",hostChars:i,currentCharName:d,settings:a,sameNameBuckets:h})}

          ${La(n,p,u,b)}
          ${_?"":Ca(a,i,d,r)}

          <!-- 分组树列表：同一角色下绑的多个 User 自动归在一组，自定义组也自动归在一组 -->
          <div class="st-pw-persona-list is-view-${v(a.viewMode||"standard")}" ${_?"hidden":""}>
            ${Ma(n,w?.avatarId,p,u,b,$,l)}
          </div>
          ${_?Ss(u,s.wardrobeReorderParent):""}
        </aside>

        <div class="st-pw-column-resize" role="separator" aria-label="调整人设列表宽度" aria-orientation="vertical" tabindex="0"></div>
        <main class="st-pw-detail-pane">
          ${l&&!m?'<button type="button" class="st-pw-detail-back"><i class="fa-solid fa-chevron-left" aria-hidden="true"></i> 人设衣柜</button>':""}
          ${w?m?"<div data-st-pw-inline-detail></div>":As(w,r,i,d,a,!!c?.openAvatarRotation,l):'<div class="st-pw-empty-state">未选择 User</div>'}
        </main>
      </div>
    </div>
  `;if(e.childElementCount>0&&E===s.lastModalRenderedHtml)return;const x=e.querySelector(".st-pw-persona-list"),L=e.querySelector(".st-pw-detail-pane"),C=x?.clientHeight?x.scrollTop:s.savedModalListScrollTop,P=e.querySelector(".st-pw-reorder-body")?.scrollTop||0,F=L?L.scrollTop:s.savedModalDetailScrollTop;s.lastModalRenderedHtml=E,e.innerHTML=E,m&&e.querySelector("[data-st-pw-inline-detail]")?.append(m.element);const Q=e.querySelector(".st-pw-list-head-primary");Q&&e.querySelector(".st-pw-modal-header-actions")?.append(Q),Wt(e),Qe(e,w,n),Cs(e),w&&c?.openAvatarRotation&&e.querySelector(".st-pw-avatar-rotation-btn")?.addEventListener("click",()=>c.openAvatarRotation(w.avatarId));const W=e.querySelector(".st-pw-persona-list"),N=e.querySelector(".st-pw-detail-pane"),J=e.querySelector(".st-pw-reorder-body");J&&(J.scrollTop=P),W&&(W.clientHeight&&(W.scrollTop=C),W.addEventListener("scroll",()=>{s.savedModalListScrollTop=W.scrollTop},{passive:!0})),N&&(N.scrollTop=F,N.addEventListener("scroll",()=>{s.savedModalDetailScrollTop=N.scrollTop},{passive:!0}))}function Ea(t,e,a){return`
    <div class="st-pw-batch-box">
      <div class="st-pw-batch-head">
        <span>勾选要归入「<strong>${I(e)}</strong>」的 User：</span>
        <button type="button" class="st-pw-link-btn st-pw-close-batch">完成</button>
      </div>
      <div class="st-pw-batch-list">
        ${a.map(n=>{const r=t==="character"?n.meta.boundCharacters.some(i=>i.toLowerCase()===e.toLowerCase()):Pe(n.meta,e);return`
              <label class="st-pw-batch-item">
                <input type="checkbox" class="st-pw-batch-check" data-target-type="${v(t)}" data-target-name="${v(e)}" data-avatar-id="${v(n.avatarId)}" ${r?"checked":""} />
                <span>${I(n.name)}</span>
              </label>
            `}).join("")}
      </div>
    </div>
  `}function xa(t,e){const a=nt(t?.meta),n=(e.groups||[]).filter(r=>!a.includes(r));return`
    <div class="st-pw-char-chips-row st-pw-group-chips-row">
      ${a.length===0?'<span class="st-pw-muted" style="font-size:0.82rem;">未加入自定义分组</span>':a.map(r=>`
                  <span class="st-pw-char-chip st-pw-group-chip">
                    <span class="st-pw-group-chip-jump" data-group="${v(r)}" title="点击在左侧筛选该分组下的所有 User"><i class="fa-solid fa-folder" style="opacity:0.75;margin-right:3px;"></i>${I(r)}</span>
                    <button type="button" class="st-pw-chip-remove st-pw-group-chip-remove" data-group="${v(r)}" title="从分组「${v(r)}」移出">×</button>
                  </span>
                `).join("")}
      <select id="st_pw_detail_group" class="text_pole st-pw-char-add-select" title="将此 User 加入自定义分组（支持同时属于多个分组）">
        <option value="">+ 加入自定义分组…</option>
        ${n.map(r=>`<option value="add:${v(r)}">加入分组：${I(r)}</option>`).join("")}
        <option value="__new__">+ 新建自定义分组…</option>
        ${a.length>=2?`<option value="__clear_all__">— 清空所属分组 (${a.length}) —</option>`:""}
      </select>
    </div>
  `}function Tt({mode:t="create_group",targetName:e="",presetParent:a="",preselectedIds:n=[],draftParent:r=void 0,draftCustomParent:i="",draftGroupName:d=void 0,onSaved:p=null}={}){const u=K(),b=lt(at(),u.sortBy||"default"),h=String(e||"").trim(),f=String(a||"").split("/")[0].trim(),w=t==="create_group",$=t==="edit_group",y=t==="edit_group_meta",S=t==="edit_character",o=w||$||y,l=rt(h),c=es(u).filter(k=>w?!0:l.isSubgroup||k!==h);f&&!c.includes(f)&&c.unshift(f),l.isSubgroup&&l.parent&&!c.includes(l.parent)&&c.unshift(l.parent);const m=r!==void 0?String(r):w?f:l.isSubgroup?l.parent:"",g=String(i||""),_=d!==void 0?String(d):w?"":l.isSubgroup?l.child:l.fullName,E=$e(b),x=new Set(n.filter(Boolean));if(($||y)&&h){const k=(l.isSubgroup?l.child:l.fullName).toLowerCase();for(const q of b)(Pe(q.meta,h)||u.autoGroupSameName&&Be(q.name).toLowerCase()===k)&&x.add(q.avatarId)}else if(S&&h){const k=h.toLowerCase();for(const q of b)q.meta.boundCharacters.some(X=>X.toLowerCase()===k)&&x.add(q.avatarId)}const L=new Set(x);let C="",P="all",F="",Q=[],W=document.querySelector("#st_pw_group_member_modal");W||(W=document.createElement("div"),W.id="st_pw_group_member_modal",W.className="st-pw-modal-backdrop st-pw-group-picker-backdrop",document.body.appendChild(W)),Ht(W),W.classList.remove("st-pw-hidden");const N=w?"新建分组并选择成员":y?`编辑分组「${h}」`:S?`管理角色「${h}」绑定的 User`:`编辑分组「${h}」与成员`,J=b.filter(k=>nt(k.meta).length===0).length,B=b.filter(k=>k.meta.favorite).length,tt=m==="__custom_parent__",T=!w&&l.isSubgroup?`上级大类：无（移出「${I(l.parent)}」，恢复为一级分组）`:"上级大类：无（作为一级独立分组）";W.innerHTML=`
    <div class="st-pw-group-picker-dialog ${y?"st-pw-gp-meta-only-dialog":""}" role="dialog" aria-modal="true" aria-label="${v(N)}">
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
                    <option value="" ${m?"":"selected"}>${T}</option>
                    ${c.map(k=>`<option value="${v(k)}" ${m===k?"selected":""}>📁 归入大类：${I(k)}</option>`).join("")}
                    <option value="__custom_parent__" ${tt?"selected":""}>+ 新建上级大类…</option>
                  </select>
                  <input type="text" id="st_pw_gp_custom_parent" class="text_pole st-pw-gp-custom-parent ${tt?"":"st-pw-hidden"}" placeholder="输入新大类名称（如：古风）…" value="${v(g)}" autocomplete="off" />
                </div>
                <div class="st-pw-gp-field-head">
                  <span class="st-pw-gp-field-label">分组名称</span>
                  <span class="st-pw-gp-path-preview"></span>
                </div>
                <input type="text" id="st_pw_gp_group_name" class="text_pole st-pw-gp-name-input" placeholder="${m&&!tt?`在「${v(m)}」下输入子分组名称…`:"输入组名（也可直接写 大类/子组，如：古风/仙侠）…"}" value="${v(_)}" autocomplete="off" />
                <div class="st-pw-gp-name-err st-pw-hidden">请先填写分组名称</div>
                ${!y&&E.length>0?`
                      <div class="st-pw-gp-samename-bar">
                        <div class="st-pw-gp-samename-head">
                          <span><i class="fa-solid fa-user-group"></i> 发现同名 User（点名字一键填组名并勾选全部同名成员）：</span>
                          <button type="button" class="st-pw-link-btn st-pw-gp-auto-all-samename" title="将所有 ≥2 个同名的 User 直接按名字各自创建并保存为分组">一键全部按同名建组 (${E.length}组)</button>
                        </div>
                        <div class="st-pw-gp-samename-chips">
                          ${E.map(k=>`
                                <button type="button" class="st-pw-filter-pill st-pw-gp-samename-chip" data-samename="${v(k.name)}" title="填入组名「${v(k.name)}」并自动勾选这 ${k.members.length} 个同名 User">
                                  ${I(k.name)} (${k.members.length})
                                </button>
                              `).join("")}
                        </div>
                      </div>
                    `:""}
              </div>
            `:""}

        ${y?"":`
              <div class="st-pw-gp-search-row">
                <div class="st-pw-gp-search-input-wrap">
                  <i class="fa-solid fa-magnifying-glass st-pw-gp-search-icon"></i>
                  <input type="text" id="st_pw_gp_search" class="text_pole st-pw-gp-search-input" placeholder="搜索 User 名称、分组、标签、世界书或角色…" autocomplete="off" />
                  <button type="button" class="st-pw-gp-search-clear st-pw-hidden" title="清空搜索">×</button>
                </div>
              </div>

              <div class="st-pw-gp-toolbar-row">
                <div class="st-pw-group-tabs st-pw-gp-tabs">
                  <button type="button" class="st-pw-filter-pill active" data-gp-tab="all">全部 (${b.length})</button>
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
                ${S?"默认多选：点击整行即可勾选/取消绑定到此角色（支持 Shift 连选）":"默认多选：点击整行即可勾选，同一个 User 可同时放进多个分组（不会从原分组移出）"}
              </div>
            `}
      </div>

      ${y?"":'<div class="st-pw-gp-list"></div>'}

      <div class="st-pw-gp-footer">
        ${y?`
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
  `;const R=W.querySelector(".st-pw-gp-list"),Y=W.querySelector("#st_pw_gp_parent_select"),z=W.querySelector("#st_pw_gp_custom_parent"),$t=W.querySelector(".st-pw-gp-quick-new-parent"),wt=W.querySelector(".st-pw-gp-path-preview"),et=W.querySelector("#st_pw_gp_group_name"),A=W.querySelector(".st-pw-gp-name-err"),O=W.querySelector("#st_pw_gp_search"),G=W.querySelector(".st-pw-gp-search-clear"),D=W.querySelector(".st-pw-gp-confirm-btn");function st(){if(!wt)return;let k="";Y&&(Y.value==="__custom_parent__"?k=String(z?.value||"").replaceAll("/","·").trim():k=String(Y.value||"").trim());const q=String(et?.value||"").trim();if(Y?.value==="__custom_parent__"&&!k){wt.textContent=`待输入新大类名称 ▸ 📂 ${q.replaceAll("/","·")||"子分组"}`;return}if(k){wt.textContent=`保存后：📁 ${k} / 📂 ${q.replaceAll("/","·")||"子分组"}`;return}if(q.includes("/")){const X=rt(q);if(X.isSubgroup){wt.textContent=`保存后：📁 ${X.parent} / 📂 ${X.child}`;return}}wt.textContent=`保存后：📁 ${q||"未命名"}（一级分组）`}Y?.addEventListener("change",()=>{const k=Y.value==="__custom_parent__";z?.classList.toggle("st-pw-hidden",!k),z?.classList.remove("st-pw-input-invalid"),A?.classList.add("st-pw-hidden"),st(),k?z?.focus():et&&(et.placeholder=Y.value?`在「${Y.value}」下输入子分组名称…`:"输入组名（也可直接写 大类/子组，如：古风/仙侠）…",et.focus())}),$t?.addEventListener("click",()=>{Y&&(Y.value="__custom_parent__",z?.classList.remove("st-pw-hidden"),z?.classList.remove("st-pw-input-invalid"),st(),z?.focus())}),z?.addEventListener("input",()=>{z.classList.remove("st-pw-input-invalid"),A?.classList.add("st-pw-hidden"),st()}),z?.addEventListener("keydown",k=>{k.key==="Enter"&&(k.preventDefault(),et&&!et.value.trim()?et.focus():D?.click())}),W.querySelectorAll(".st-pw-gp-samename-chip[data-samename]").forEach(k=>{k.addEventListener("click",()=>{const q=k.getAttribute("data-samename")||"";if(!q)return;const X=E.find(bt=>bt.keyLower===q.toLowerCase());if(et&&(et.value=q,et.classList.remove("st-pw-input-invalid"),A?.classList.add("st-pw-hidden"),st()),X){L.clear();for(const bt of X.members)L.add(bt.avatarId);pt()}})}),W.querySelector(".st-pw-gp-auto-all-samename")?.addEventListener("click",()=>{u.autoGroupSameName=!0;const{groupCount:k,memberCount:q}=ds(b),X=document.querySelector("#st_pw_auto_group_samename");X&&(X.checked=!0),qt(),j(),k>0&&globalThis.toastr?.success?.(`已按同名自动创建/归并 ${k} 个分组（共整理 ${q} 个同名 User）`)}),W.querySelector(".st-pw-gp-switch-members")?.addEventListener("click",()=>{Tt({mode:"edit_group",targetName:h,draftParent:Y?Y.value:"",draftCustomParent:z?z.value:"",draftGroupName:et?et.value:_,onSaved:p})});function ct(){if(Y?.value==="__custom_parent__"&&!String(z?.value||"").replaceAll("/","·").trim())return A&&(A.textContent="请先输入新上级大类名称（若不需要大类，可将下拉框切回「无」）",A.classList.remove("st-pw-hidden")),z?.classList.add("st-pw-input-invalid"),z?.focus(),globalThis.toastr?.warning?.("请先输入新上级大类名称"),null;const k=String(et?.value||"").trim();if(!k)return A&&(A.textContent="请先填写分组名称",A.classList.remove("st-pw-hidden")),et?.classList.add("st-pw-input-invalid"),et?.focus(),globalThis.toastr?.warning?.("请先输入分组名称"),null;let q="";Y&&(Y.value==="__custom_parent__"?q=String(z?.value||"").replaceAll("/","·").trim():q=String(Y.value||"").trim());const X=q?`${q}/${k.replaceAll("/","·").trim()}`:k;return Lt(X)||null}function it(){const k=C.trim().toLowerCase();return b.filter(q=>P==="checked"&&!L.has(q.avatarId)||P==="ungrouped"&&nt(q.meta).length>0||P==="fav"&&!q.meta.favorite?!1:mt(q,k))}function gt(){const k=L.size;W.querySelectorAll(".st-pw-gp-count-num, .st-pw-gp-tab-checked-num").forEach(q=>{q.textContent=String(k)}),W.querySelectorAll("[data-gp-tab]").forEach(q=>{q.classList.toggle("active",q.getAttribute("data-gp-tab")===P)}),D&&(w?D.innerHTML=k>0?`<i class="fa-solid fa-check"></i> 创建并加入 (${k})`:'<i class="fa-solid fa-folder-plus"></i> 创建空分组':y?D.innerHTML='<i class="fa-solid fa-check"></i> 保存修改':$?D.innerHTML=`<i class="fa-solid fa-check"></i> 保存修改 (${k})`:D.innerHTML=`<i class="fa-solid fa-check"></i> 保存成员 (${k})`)}function pt(){if(gt(),!R)return;const k=it();if(Q=k.map(q=>q.avatarId),k.length===0){R.innerHTML=`<div class="st-pw-empty-state">${C.trim()?"没有匹配当前搜索词的 User，试试换个关键词":P==="checked"?"暂未勾选任何 User，切回「全部」点击任意行即可多选":"当前筛选下暂无 User"}</div>`;return}R.innerHTML=k.map(q=>{const X=L.has(q.avatarId),bt=Rt(q.avatarId),ht=nt(q.meta),_t=$&&h?ht.filter(we=>we!==h):ht,Mt=_t.slice(0,2),Nt=_t.length-Mt.length,Xt=Mt.map(we=>`<span class="st-pw-tiny-tag">${$?`也在:${I(we)}`:I(we)}</span>`).join("")+(Nt>0?`<span class="st-pw-tiny-tag" title="${v(_t.join(" / "))}">+${Nt}组</span>`:""),Bt=q.meta.boundCharacters?.length||0,fe=[];return fe.push(q.lorebook?`<span class="st-pw-item-book">${I(q.lorebook)}</span>`:'<span class="st-pw-muted">未绑书</span>'),Bt>0&&fe.push(`<span>· 绑${Bt}卡${Bt===1?`(${I(q.meta.boundCharacters[0])})`:""}</span>`),q.meta.tags?.length&&fe.push(`<span class="st-pw-muted">· #${I(q.meta.tags.slice(0,2).join(" #"))}</span>`),`
          <div class="st-pw-gp-item ${X?"is-checked":""}" data-avatar-id="${v(q.avatarId)}">
            <input type="checkbox" class="st-pw-gp-check" data-avatar-id="${v(q.avatarId)}" ${X?"checked":""} aria-label="勾选 ${v(q.name)}" />
            <img class="st-pw-item-avatar st-pw-gp-avatar b-loaded loaded" src="${v(q.avatarUrl)}" data-real-src="${v(q.avatarUrl)}" data-no-lazy="1" data-loaded="true" data-avatar-id="${v(q.avatarId)}" data-fallback-src="${v(bt)}" decoding="async" alt="" />
            <div class="st-pw-item-main">
              <div class="st-pw-item-title-line">
                <span class="st-pw-item-name">${I(q.name)}</span>
                ${q.isActive?'<span class="st-pw-tiny-tag">当前</span>':""}
                ${Xt}
              </div>
              <div class="st-pw-item-sub-line">
                ${fe.join(" ")}
              </div>
            </div>
          </div>
        `}).join(""),Wt(R)}function Yt(k,q,X=!1){if(!k||!R)return;const bt=typeof q=="boolean"?q:!L.has(k);if(X&&F&&F!==k){const ht=Q.indexOf(F),_t=Q.indexOf(k);if(ht!==-1&&_t!==-1){const[Mt,Nt]=ht<_t?[ht,_t]:[_t,ht];for(let Xt=Mt;Xt<=Nt;Xt++){const Bt=Q[Xt];bt?L.add(Bt):L.delete(Bt)}}else bt?L.add(k):L.delete(k)}else bt?L.add(k):L.delete(k);if(F=k,P==="checked"&&!bt){const ht=R.scrollTop;pt(),R.scrollTop=ht;return}R.querySelectorAll(".st-pw-gp-item").forEach(ht=>{const _t=ht.getAttribute("data-avatar-id"),Mt=L.has(_t);ht.classList.toggle("is-checked",Mt);const Nt=ht.querySelector(".st-pw-gp-check");Nt&&Nt.checked!==Mt&&(Nt.checked=Mt)}),gt()}const qt=()=>{W.classList.add("st-pw-hidden")};W.querySelector(".st-pw-gp-close-btn")?.addEventListener("click",qt),W.querySelector(".st-pw-gp-cancel-btn")?.addEventListener("click",qt),et?.addEventListener("input",()=>{A?.classList.add("st-pw-hidden"),et.classList.remove("st-pw-input-invalid"),st()}),et?.addEventListener("keydown",k=>{k.key==="Enter"&&(k.preventDefault(),w&&L.size===0&&O?O.focus():D?.click())});let Ce=!1;O?.addEventListener("compositionstart",()=>{Ce=!0}),O?.addEventListener("compositionend",k=>{Ce=!1,C=k.target.value||"",G?.classList.toggle("st-pw-hidden",!C),R&&(R.scrollTop=0),pt()}),O?.addEventListener("input",k=>{C=k.target.value||"",G?.classList.toggle("st-pw-hidden",!C),!Ce&&(R&&(R.scrollTop=0),pt())}),G?.addEventListener("click",()=>{C="",O&&(O.value="",O.focus()),G.classList.add("st-pw-hidden"),R&&(R.scrollTop=0),pt()}),W.querySelectorAll("[data-gp-tab]").forEach(k=>{k.addEventListener("click",()=>{const q=k.getAttribute("data-gp-tab")||"all";P!==q&&(P=q,R&&(R.scrollTop=0),pt())})}),W.querySelector(".st-pw-gp-select-visible")?.addEventListener("click",()=>{if(R){for(const k of Q)L.add(k);R.querySelectorAll(".st-pw-gp-item").forEach(k=>{k.classList.add("is-checked");const q=k.querySelector(".st-pw-gp-check");q&&(q.checked=!0)}),gt()}}),W.querySelector(".st-pw-gp-clear-visible")?.addEventListener("click",()=>{if(R){for(const k of Q)L.delete(k);if(P==="checked"){pt();return}R.querySelectorAll(".st-pw-gp-item").forEach(k=>{k.classList.remove("is-checked");const q=k.querySelector(".st-pw-gp-check");q&&(q.checked=!1)}),gt()}}),R?.addEventListener("click",k=>{const q=k.target.closest(".st-pw-gp-item");if(!q)return;const X=q.getAttribute("data-avatar-id");X&&(k.target.classList.contains("st-pw-gp-check")?Yt(X,k.target.checked,!!k.shiftKey):(k.preventDefault(),Yt(X,!L.has(X),!!k.shiftKey)))}),D?.addEventListener("click",async()=>{if(w){const k=ct();if(!k)return;u.groups.includes(k)||u.groups.push(k);for(const X of L)zt(ot(X),k);const q=rt(k);if(Array.isArray(u.excludedAutoSameNames)){const X=new Set([k.toLowerCase(),(q.child||q.fullName).toLowerCase()]);u.excludedAutoSameNames=u.excludedAutoSameNames.filter(bt=>!X.has(String(bt||"").trim().toLowerCase()))}s.batchAssignTarget=null,q.isSubgroup&&s.collapsedSections.delete(`gparent:${q.parent}`),s.collapsedSections.delete(`group:${k}`),yt(),U(),M(),qt(),j(),p?.(k,[...L]),globalThis.toastr?.success?.(L.size>0?`已创建分组「${k}」并加入 ${L.size} 个 User`:`已创建分组「${k}」`);return}if(y&&h){const k=ct();if(!k)return;if(k===h){qt();return}Te(new Map([[h,k]]));const q=rt(k);s.batchAssignTarget=null,yt(),U(),M(),qt(),j(),p?.(k,[...L]),globalThis.toastr?.success?.(!l.isSubgroup&&q.isSubgroup?`已将「${h}」归入大类「${q.parent}」`:l.isSubgroup&&!q.isSubgroup?`已将「${k}」移出大类，恢复为一级分组`:`已更新分组为「${k}」`);return}if($&&h){const k=ct();if(!k)return;k!==h?Te(new Map([[h,k]])):u.groups.includes(k)||u.groups.push(k);for(const X of b){const bt=ot(X.avatarId),ht=x.has(X.avatarId);L.has(X.avatarId)?zt(bt,k):(k===h||ht)&&se(bt,k)}const q=rt(k);s.batchAssignTarget=null,q.isSubgroup&&s.collapsedSections.delete(`gparent:${q.parent}`),s.collapsedSections.delete(`group:${k}`),yt(),U(),M(),qt(),j(),p?.(k,[...L]),globalThis.toastr?.success?.(`已保存分组「${k}」（共 ${L.size} 人）`);return}if(S&&h){D.disabled=!0;for(const k of b){const q=x.has(k.avatarId),X=L.has(k.avatarId);!q&&X?await Et(k.avatarId,h,{skipRefresh:!0}):q&&!X&&await Vt(k.avatarId,h,{skipRefresh:!0})}s.batchAssignTarget=null,s.collapsedSections.delete(`char:${h}`),yt(),U(),M(),qt(),j(),p?.(h,[...L]),globalThis.toastr?.success?.(`已更新角色「${h}」绑定的 User（共 ${L.size} 人）`)}}),st(),pt(),requestAnimationFrame(()=>{tt&&z?z.focus({preventScroll:!0}):(w||y)&&et?et.focus({preventScroll:!0}):O&&O.focus({preventScroll:!0})})}function ks(t){const e=String(t||"").trim();if(!e)return;const a=at(),{customGroups:n}=ce(a),r=new Map;for(const o of n){const l=rt(o.name);l.isSubgroup&&r.set(l.parent,(r.get(l.parent)||0)+1)}const i=n.filter(o=>{const l=rt(o.name);return l.isSubgroup&&l.parent===e}),d=n.filter(o=>!rt(o.name).isSubgroup&&o.name!==e&&!(r.get(o.name)>0)),p=[...i.map(o=>({fullName:o.name,displayName:rt(o.name).child,memberCount:o.members.length,wasChild:!0})),...d.map(o=>({fullName:o.name,displayName:o.name,memberCount:o.members.length,wasChild:!1}))],u=new Set(i.map(o=>o.name));let b=document.querySelector("#st_pw_group_member_modal");b||(b=document.createElement("div"),b.id="st_pw_group_member_modal",b.className="st-pw-modal-backdrop st-pw-group-picker-backdrop",document.body.appendChild(b)),Ht(b),b.classList.remove("st-pw-hidden");const h=`编辑大类文件夹「${e}」`;b.innerHTML=`
    <div class="st-pw-group-picker-dialog" role="dialog" aria-modal="true" aria-label="${v(h)}">
      <div class="st-pw-modal-header">
        <div class="st-pw-header-left">
          <span class="st-pw-modal-title">${I(h)}</span>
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
          <input type="text" id="st_pw_parent_edit_name" class="text_pole st-pw-gp-name-input" value="${v(e)}" placeholder="输入大类名称…" autocomplete="off" />
          <div class="st-pw-gp-name-err st-pw-hidden">请先填写大类名称</div>
        </div>
        <div class="st-pw-gp-subhint">
          勾选下方已有独立分组可一键并入此大类；取消勾选现有子分组可将其移回一级独立分组。
        </div>
      </div>

      <div class="st-pw-gp-list">
        ${p.length===0?'<div class="st-pw-empty-state">暂无可调整的子分组或独立分组</div>':p.map(o=>{const l=u.has(o.fullName);return`
                    <div class="st-pw-gp-item ${l?"is-checked":""}" data-folder-name="${v(o.fullName)}">
                      <input type="checkbox" class="st-pw-gp-check" data-folder-name="${v(o.fullName)}" ${l?"checked":""} />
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
  `;const f=()=>b.classList.add("st-pw-hidden");b.querySelector(".st-pw-gp-close-btn")?.addEventListener("click",f),b.querySelector(".st-pw-gp-cancel-btn")?.addEventListener("click",f);const w=b.querySelector("#st_pw_parent_edit_name"),$=b.querySelector(".st-pw-gp-name-err"),y=b.querySelector(".st-pw-gp-list"),S=b.querySelector(".st-pw-gp-count-num");w?.addEventListener("input",()=>{w.classList.remove("st-pw-input-invalid"),$?.classList.add("st-pw-hidden")}),y?.addEventListener("click",o=>{const l=o.target.closest(".st-pw-gp-item");if(!l)return;const c=l.getAttribute("data-folder-name");if(!c)return;const m=o.target.classList.contains("st-pw-gp-check")?o.target.checked:!u.has(c);o.target.classList.contains("st-pw-gp-check")||o.preventDefault(),m?u.add(c):u.delete(c),l.classList.toggle("is-checked",m);const g=l.querySelector(".st-pw-gp-check");g&&(g.checked=m),S&&(S.textContent=String(u.size))}),b.querySelector(".st-pw-gp-confirm-btn")?.addEventListener("click",()=>{const o=String(w?.value||"").replaceAll("/","·").trim();if(!o){$?.classList.remove("st-pw-hidden"),w?.classList.add("st-pw-input-invalid"),w?.focus(),globalThis.toastr?.warning?.("请填写大类名称");return}const l=new Map;if(o!==e){const c=K();((c.groups||[]).includes(e)||Object.values(c.profiles||{}).some(m=>nt(m).includes(e)))&&l.set(e,o)}for(const c of p){const m=u.has(c.fullName);if(c.wasChild){const g=m?`${o}/${c.displayName}`:c.displayName;g!==c.fullName&&l.set(c.fullName,g)}else m&&l.set(c.fullName,`${o}/${c.displayName}`)}l.size>0&&Te(l),s.activeFilter===`gparent:${e}`&&(s.activeFilter=u.size>0?`gparent:${o}`:"all"),s.collapsedSections.delete(`gparent:${o}`),yt(),U(),M(),f(),j(),globalThis.toastr?.success?.(`已保存大类「${o}」（共 ${u.size} 个子分组）`)}),requestAnimationFrame(()=>{w?.focus({preventScroll:!0})})}function Pt(t,e,a=""){const n=jt(t);return`
    <button type="button" class="st-pw-right-block-toggle" data-block-id="${v(t)}" title="点击折叠或展开此栏（自动记住折叠状态）">
      <i class="fa-solid fa-chevron-${n?"right":"down"} st-pw-folder-arrow"></i>
      <span class="st-pw-block-title">${I(e)}</span>
      ${n&&a?`<span class="st-pw-block-summary-pill">${I(a)}</span>`:""}
    </button>
  `}function Ta(t,e,a=""){const n=Array.isArray(t?.meta?.boundCharacters)?t.meta.boundCharacters:[],r=String(a||"").toLowerCase(),i=[...n].sort((h,f)=>{const w=r&&h.toLowerCase()===r,$=r&&f.toLowerCase()===r;return w!==$?w?-1:1:0}),d=i.length,p=s.expandedBoundCharsForAvatar.has(t.avatarId),u=d>Ee&&!p,b=u?i.slice(0,Ee):i;return`
    <div class="st-pw-char-chips-row">
      ${d===0?'<span class="st-pw-muted" style="font-size:0.82rem;">未绑定角色</span>':b.map(h=>`
                  <span class="st-pw-char-chip">
                    <span class="st-pw-char-chip-jump" data-char="${v(h)}" title="点击在左侧筛选该角色组下的所有 User">${I(h)}</span>
                    <button type="button" class="st-pw-chip-remove" data-char="${v(h)}" title="移出该角色组">×</button>
                  </span>
                `).join("")}
      ${d>Ee?`
            <button type="button" class="menu_button st-pw-mini-btn st-pw-toggle-all-bound-chars" data-avatar-id="${v(t.avatarId)}">
              ${u?`展开全部 ${d} 个 ▾`:`收起 (${d}) ▴`}
            </button>
          `:""}
      ${d>=2?`
            <button type="button" class="menu_button st-pw-mini-btn st-pw-clear-persona-chars-btn" data-avatar-id="${v(t.avatarId)}" title="一键清空此 User 绑定的全部角色卡">
              清空绑定 (${d})
            </button>
          `:""}
      <select id="st_pw_bind_char_select" class="text_pole st-pw-char-add-select">
        <option value="">+ 选择角色卡加入该角色组…</option>
        ${e.map(h=>`<option value="${v(h.name)}">${I(h.name)}</option>`).join("")}
        <option value="__custom__">手动输入角色名…</option>
      </select>
    </div>
  `}function Pa(t,e=jt("right:stats")){const a=Ut(t.avatarId),n=`${a.charCount}角 · ${a.chatCount}档 · ${qe(a.durationMs)}`;return`
    <div class="st-pw-block ${e?"is-block-collapsed":""}">
      <div class="st-pw-block-header">
        ${Pt("right:stats","使用足迹统计",n)}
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
                <strong class="st-pw-stat-val">${I(Me(a.durationMs))}</strong>
              </div>
            </div>

            ${s.showStatsDetail&&a.byCharacter.length>0?`
                  <div class="st-pw-compact-rows">
                    ${a.byCharacter.map(r=>`
                          <div class="st-pw-compact-row">
                            <span class="st-pw-row-main-text"><strong>${I(r.charName)}</strong></span>
                            <span class="st-pw-muted" style="font-size:0.8rem;">${r.chatCount} 个档 · ${r.userMsgs+r.aiMsgs} 条消息 · ${I(Me(r.durationMs))}</span>
                          </div>
                        `).join("")}
                  </div>
                `:""}
          `}
    </div>
  `}function qa(t,e=jt("right:presets")){const a=t.meta,n=Array.isArray(a.presets)?a.presets:[];return`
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
                ${n.map(r=>{const i=a.activePresetId===r.id,d=Array.isArray(r.extraWorldbooks)?r.extraWorldbooks.filter(h=>h.enabled).length:0,p=Array.isArray(r.traits)?r.traits.filter(h=>h.enabled).length:0,u=r.primaryEntryStates&&typeof r.primaryEntryStates=="object"?Object.values(r.primaryEntryStates).filter(h=>h&&!h.disable).length:null,b=[r.lorebook?`${r.lorebook}${u!==null?`(${u}条开)`:""}`:"无主书"];return d&&b.push(`+${d}书`),p&&b.push(`${p}设定`),b.push(`${String(r.description||"").length}字`),`
                      <div class="st-pw-compact-row ${i?"is-active-preset":""}" data-preset-id="${v(r.id)}">
                        <span class="st-pw-mode-tag ${i?"is-constant":"is-keyword"} st-pw-apply-preset-btn" data-preset-id="${v(r.id)}" title="点击切换到此状态快照">
                          <span class="st-pw-dot"></span>${i?"当前快照":"快照"}
                        </span>
                        <span class="st-pw-row-main-text st-pw-apply-preset-btn" data-preset-id="${v(r.id)}" title="点击切换到此状态快照">
                          <strong>${I(r.name)}</strong>
                          <small class="st-pw-muted"> · ${I(b.join(" · "))}</small>
                        </span>
                        <button type="button" class="menu_button st-pw-mini-btn st-pw-apply-preset-btn" data-preset-id="${v(r.id)}" title="一键恢复此快照的描述、世界书条目开关与随身设定">
                          切换
                        </button>
                        <button type="button" class="menu_button st-pw-mini-btn st-pw-overwrite-preset-btn" data-preset-id="${v(r.id)}" title="用当前最新状态覆盖更新此快照">
                          更新
                        </button>
                        <button type="button" class="menu_button st-pw-mini-btn st-pw-preset-to-variant-btn" data-preset-id="${v(r.id)}" title="将此快照直接派生为一个新的独立 User 人设">
                          派生User
                        </button>
                        <button type="button" class="st-pw-icon-btn st-pw-delete-preset-btn" data-preset-id="${v(r.id)}" title="删除此快照">
                          <i class="fa-solid fa-xmark"></i>
                        </button>
                      </div>
                    `}).join("")}
              </div>
            `}
    </div>
  `}function As(t,e,a,n,r,i=!1,d=!1){const p=t.meta,u=['<option value="">— 未绑定 —</option>',...e.map(C=>`<option value="${v(C)}" ${t.lorebook===C?"selected":""}>${I(C)}</option>`)].join(""),b=n&&p.boundCharacters.some(C=>C.toLowerCase()===n.toLowerCase()),h=a.filter(C=>!p.boundCharacters.some(P=>P.toLowerCase()===C.name.toLowerCase())),f=C=>d?!s.wardrobeExpandedBlocks?.has(C):jt(C),w=f("right:binding"),$=f("right:worldbooks"),y=f("right:traits"),S=jt("right:desc"),o=p.extraWorldbooks.filter(C=>C.enabled).length,l=p.traits.filter(C=>C.enabled).length,c=d&&s.wardrobeDraft?.id===t.avatarId?s.wardrobeDraft:null,m=!!c?.noteTab,g=c?.desc??t.description??"",_=c?.note??p.note??"",E=`<section class="st-pw-profile-editor" data-persona="${v(t.avatarId)}">
    <div class="st-pw-profile-editor-top">
      <div class="st-pw-editor-tabs" role="group" aria-label="编辑内容">
        <button type="button" data-st-pw-editor-tab="description" aria-pressed="${!m}">人设描述</button>
        <button type="button" data-st-pw-editor-tab="note" aria-pressed="${m}">私密备注</button>
      </div>
      <button type="button" id="st_pw_save_base_desc_btn" class="menu_button st-pw-mini-btn">保存</button>
    </div>
    <textarea id="st_pw_base_description" class="text_pole" rows="6" aria-label="人设描述" placeholder="发送给 AI 的基础人设描述…" ${m?"hidden":""}>${I(g)}</textarea>
    <textarea id="st_pw_private_note" class="text_pole" rows="6" aria-label="私密备注" placeholder="仅自己可见，不发给 AI…" ${m?"":"hidden"}>${I(_)}</textarea>
  </section>`,x=d?`<button type="button" class="st-pw-change-avatar-btn st-pw-avatar-trigger" data-avatar-id="${v(t.avatarId)}" title="点击更换头像" aria-label="更换头像">`:"",L=i?'<button type="button" class="menu_button st-pw-mini-btn st-pw-avatar-rotation-btn"><i class="fa-solid fa-images" aria-hidden="true"></i> 头像轮换</button>':"";return`
    <div class="st-pw-detail-top">
      <div class="st-pw-detail-user-row">
        ${d?'<div class="st-pw-avatar-stack">':""}${x}<img class="st-pw-detail-avatar b-loaded loaded" src="${v(t.avatarUrl)}" data-real-src="${v(t.avatarUrl)}" data-no-lazy="1" data-loaded="true" data-avatar-id="${v(t.avatarId)}" data-fallback-src="${v(Rt(t.avatarId))}" decoding="async" alt="" />${d?"</button>"+L+"</div>":""}
        <div class="st-pw-detail-user-info">
          <div class="st-pw-detail-name-line">
            <span class="st-pw-detail-name">
              <strong>${I(t.name)}</strong>
              <button type="button" class="st-pw-icon-btn st-pw-rename-persona-btn" title="重命名人设" aria-label="重命名人设">
                <i class="fa-solid fa-pencil" aria-hidden="true"></i>
              </button>
            </span>
            <span class="st-pw-mono-id">${I(t.avatarId)}</span>
            ${d?"":`<button type="button" class="menu_button st-pw-mini-btn st-pw-change-avatar-btn" data-avatar-id="${v(t.avatarId)}" title="直接上传更换该 User 的头像">
              <i class="fa-solid fa-image"></i> 换头像
            </button>`}
            ${d?"":L}
            ${(C=>d?me("更多人设操作",C):C)(`<button type="button" class="menu_button st-pw-mini-btn st-pw-export-persona-btn" data-avatar-id="${v(t.avatarId)}" title="导出这个人设的分享包">
              <i class="fa-solid fa-file-export" aria-hidden="true"></i> 导出人设
            </button>
            <button type="button" class="menu_button st-pw-mini-btn st-pw-delete-persona-btn" data-avatar-id="${v(t.avatarId)}" ${t.isActive||t.avatarId==="user-default.png"||t.avatarId.startsWith("luker_dedicated__")?'disabled title="当前使用中或受保护的人设不可删除"':'title="删除此人设（需确认）"'}>
              <i class="fa-solid fa-trash-can" aria-hidden="true"></i> 删除人设
            </button>`)}
          </div>
          <div class="st-pw-detail-meta-inputs">
            <input type="text" id="st_pw_detail_tags" class="text_pole" placeholder="标签 (逗号分隔)" value="${v(p.tags.join(", "))}" />
          </div>
          ${xa(t,r)}
        </div>
        <div>
          ${t.isActive?'<span class="st-pw-current-pill">当前使用中</span>':`<button type="button" class="menu_button st-pw-primary-btn st-pw-detail-switch-btn" data-avatar-id="${v(t.avatarId)}">切换为此 User</button>`}
        </div>
      </div>
    </div>

    ${d?E:""}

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
              <button type="button" class="menu_button st-pw-act-popup-book" data-book="${v(t.lorebook)}" ${t.lorebook?"":"disabled"}>
                查看条目
              </button>
              <button type="button" class="menu_button st-pw-act-jump-book" data-book="${v(t.lorebook)}" ${t.lorebook?"":"disabled"}>
                跳转编辑器
              </button>
            </div>

            <div class="st-pw-wb-bind-row">
              <span class="st-pw-field-label">附加书</span>
              <select id="st_pw_add_extra_book_select" class="text_pole st-pw-flex-select">
                <option value="">添加额外关联世界书…</option>
                ${e.filter(C=>C!==t.lorebook&&!p.extraWorldbooks.some(P=>P.name===C)).map(C=>`<option value="${v(C)}">${I(C)}</option>`).join("")}
              </select>
              <button type="button" id="st_pw_add_extra_book_btn" class="menu_button">添加</button>
            </div>

            ${p.extraWorldbooks.length>0?`
                  <div class="st-pw-compact-rows">
                    ${p.extraWorldbooks.map((C,P)=>`
                          <div class="st-pw-compact-row ${C.enabled?"":"is-disabled"}" data-idx="${P}">
                            <input type="checkbox" class="st-pw-toggle-extra-book" data-idx="${P}" ${C.enabled?"checked":""} />
                            <span class="st-pw-row-main-text">${I(C.name)}</span>
                            <button type="button" class="menu_button st-pw-mini-btn st-pw-act-popup-book" data-book="${v(C.name)}">条目</button>
                            <button type="button" class="menu_button st-pw-mini-btn st-pw-act-jump-book" data-book="${v(C.name)}">跳转</button>
                            <button type="button" class="st-pw-icon-btn st-pw-remove-extra-book" data-idx="${P}" title="移除"><i class="fa-solid fa-xmark"></i></button>
                          </div>
                        `).join("")}
                  </div>
                `:""}
          `}
    </div>

    <!-- 随身设定 -->
    <div class="st-pw-block ${y?"is-block-collapsed":""}">
      <div class="st-pw-block-header">
        ${Pt("right:traits",`随身设定 (${l}/${p.traits.length})`,`${l}/${p.traits.length} 启用`)}
        ${y?"":'<button type="button" id="st_pw_add_trait_btn" class="menu_button st-pw-mini-btn">+ 添加设定</button>'}
      </div>
      ${y?"":p.traits.length===0?'<div class="st-pw-muted-hint">可添加随该 User 独立开关的补充设定片段（支持常驻或关键词触发）。</div>':`
              <div class="st-pw-compact-rows">
                ${p.traits.map((C,P)=>{const F=s.expandedTraitIdx===P,Q=C.triggerMode==="keyword";return`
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
                                  <input type="text" class="text_pole st-pw-trait-title" data-idx="${P}" placeholder="标题" value="${v(C.title)}" />
                                  <input type="text" class="text_pole st-pw-trait-keywords" data-idx="${P}" placeholder="触发关键词（逗号分隔，仅关键词模式生效）" value="${v(C.keywords||"")}" />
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
        ${n&&!b&&(!d||!w)?`<button type="button" id="st_pw_bind_current_char_btn" class="menu_button st-pw-mini-btn" data-char="${v(n)}">+ 绑到当前角色「${I(n)}」</button>`:""}
      </div>
      ${w?"":Ta(t,h,n)}
    </div>

    <!-- 变体克隆 & 状态快照预设 -->
    ${qa(t,f("right:presets"))}

    <!-- 使用足迹统计 -->
    ${Pa(t,f("right:stats"))}

    <!-- 独立衣柜保留原版描述编辑器 -->
    ${d?"":`<div class="st-pw-block ${S?"is-block-collapsed":""}">
      <div class="st-pw-block-header">
        ${Pt("right:desc","人设描述 & 备注",`描述 ${(t.description||"").length} 字`)}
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
  `}function Cs(t){if(s.editorResizeObserver?.disconnect(),s.editorResizeObserver=null,!t.closest(".stn-wardrobe-resizable")||!window.matchMedia("(min-width: 1001px) and (pointer: fine)").matches)return;const e=t.querySelector("#st_pw_base_description"),a=t.querySelector(".st-pw-detail-pane");if(!e||!a)return;let n=e.style.height;s.editorResizeObserver=new MutationObserver(()=>{const r=e.style.height;if(r===n)return;const i=parseFloat(n)||0;if(n=r,!(parseFloat(r)>i)||!e.isConnected)return;const d=Math.ceil(e.getBoundingClientRect().bottom-a.getBoundingClientRect().bottom+12);d>0&&e.dispatchEvent(new CustomEvent("stm:wardrobe-editor-grow",{bubbles:!0,detail:d}))}),s.editorResizeObserver.observe(e,{attributes:!0,attributeFilter:["style"]})}function Qe(t,e,a){const n=K(),r=()=>{Ct({forceRight:!0}),At({force:!0})};t.querySelector(".st-pw-detail-back")?.addEventListener("click",()=>{s.wardrobeDetailPage=!1,s.wardrobeDraft&&s.wardrobeDraft.desc===e?.description&&s.wardrobeDraft.note===(e?.meta.note||"")&&(s.wardrobeDraft=null),At({force:!0}),s.wardrobeListScrollers?.forEach(([o,l])=>{o.isConnected&&(o.scrollTop=l)}),t.querySelector(".st-pw-sidebar")?.focus({preventScroll:!0})}),t.querySelectorAll(".st-pw-open-reorder").forEach(o=>{o.addEventListener("click",()=>{s.wardrobeReorderParent=o.dataset.orderParent||"",At({force:!0}),t.querySelector(".st-pw-finish-reorder")?.focus({preventScroll:!0})})}),t.querySelector(".st-pw-finish-reorder")?.addEventListener("click",()=>{s.wardrobeReorderParent=null,At({force:!0})});const i=t.querySelector(".st-pw-column-resize");if(i){const o=i.parentElement,l=o.querySelector(".st-pw-sidebar"),c=m=>{s.desktopSidebarWidth=Math.round(Math.max(260,Math.min(o.clientWidth-410,m))),o.style.setProperty("--st-pw-sidebar-w",`${s.desktopSidebarWidth}px`)};i.addEventListener("pointerdown",m=>{m.button===0&&(m.preventDefault(),i.setPointerCapture(m.pointerId))}),i.addEventListener("pointermove",m=>{i.hasPointerCapture(m.pointerId)&&c(m.clientX-o.getBoundingClientRect().left)}),i.addEventListener("keydown",m=>{["ArrowLeft","ArrowRight"].includes(m.key)&&(m.preventDefault(),c(l.clientWidth+(m.key==="ArrowRight"?24:-24)))})}t.querySelector(".st-pw-close-wardrobe-btn")?.addEventListener("click",()=>{t.classList.add("st-pw-hidden")}),t.querySelectorAll(".st-pw-do-self-update-btn").forEach(o=>{o.addEventListener("click",async l=>{l.stopPropagation(),await js()})}),t.querySelectorAll(".st-pw-dismiss-update-btn").forEach(o=>{o.addEventListener("click",l=>{l.stopPropagation(),s.updateDismissedThisSession=!0,U(),r()})}),t.querySelectorAll(".st-pw-manual-check-update-btn").forEach(o=>{o.addEventListener("click",async l=>{l.stopPropagation(),await Us({manual:!0})})}),t.querySelector(".st-pw-refresh-host-btn")?.addEventListener("click",async()=>{await ft(),await De({manual:!0})}),t.querySelector(".st-pw-modal-create-btn")?.addEventListener("click",()=>{document.querySelector("#create_dummy_persona")?.click()}),t.querySelector(".st-pw-modal-upload-btn")?.addEventListener("click",async()=>{await He({targetAvatarId:""})}),t.querySelectorAll(".st-pw-sort-select").forEach(o=>{o.addEventListener("change",l=>{n.sortBy=l.target.value||"default",l.target.blur?.(),M(),U(),r()})}),t.querySelectorAll(".st-pw-view-seg-btn[data-view-mode]").forEach(o=>{o.addEventListener("click",l=>{l.stopPropagation();const c=o.getAttribute("data-view-mode")||"standard";n.viewMode!==c&&(n.viewMode=c,M(),U(),r())})});const d=()=>{const{characterGroups:o,customGroups:l}=ce(a||at()),c=ae(l),m=[];for(const g of o)m.push(g.id);for(const g of l)m.push(g.id);for(const g of c)g.kind==="parent"&&m.push(g.sectionId);return m.push("other_chars_archive","multi_char_general","ungrouped"),m};t.querySelectorAll(".st-pw-toggle-samename-btn").forEach(o=>{o.addEventListener("click",l=>{l.stopPropagation(),n.autoGroupSameName=!n.autoGroupSameName,n.autoGroupSameName&&(n.excludedAutoSameNames=[]);const c=document.querySelector("#st_pw_auto_group_samename");c&&(c.checked=!!n.autoGroupSameName),M(),U(),r();const m=$e(a||at());n.autoGroupSameName?globalThis.toastr?.success?.(m.length>0?`已开启「同名自动成组」：已自动将 ${m.length} 组同名 User 归入对应分组`:"已开启「同名自动成组」（当存在 ≥2 个同名 User 时将自动归为一组）"):globalThis.toastr?.info?.("已关闭「同名自动成组」（已手动保存的自定义分组仍保留）")})});const p=t.querySelector(".st-pw-fold-all-btn");if(p){const o=!!t.querySelector(".st-pw-folder-toggle > .fa-chevron-down"),l=!!t.querySelector(".st-pw-folder-toggle");p.textContent=o?"全部收起":"全部展开",p.disabled=!l||!!String(s.searchQuery||"").trim(),p.addEventListener("click",c=>{c.stopPropagation();for(const m of d())o?s.collapsedSections.add(m):s.collapsedSections.delete(m);yt(),U(),r()})}t.querySelectorAll(".st-pw-sync-cloud-avatars-btn").forEach(o=>{o.addEventListener("click",async l=>{l.stopPropagation(),await ft(),await De({manual:!0})})}),t.querySelectorAll(".st-pw-action-menu").forEach(o=>{if(o.classList.contains("st-pw-quiet-menu")){const l=o.querySelector("summary"),c=o.querySelector(".st-pw-action-menu-items");c&&typeof c.showPopover=="function"&&(c.popover="auto",c.addEventListener("toggle",m=>{m.newState==="closed"&&o.open&&(o.open=!1)}),o.addEventListener("toggle",()=>{if(!o.isConnected)return;if(!o.open){c.matches(":popover-open")&&c.hidePopover();return}c.showPopover();const m=l.getBoundingClientRect(),g=t.querySelector(".st-pw-wardrobe-dialog").getBoundingClientRect(),_=Math.max(8,g.left+6),E=Math.min(window.innerWidth-8,g.right-6);c.style.maxWidth=Math.max(100,E-_)+"px";const x=window.innerHeight-m.bottom-10,L=m.top-10,C=x<c.scrollHeight&&L>x;c.style.maxHeight=Math.max(48,C?L:x)+"px";const P=c.getBoundingClientRect();c.style.left=Math.max(_,Math.min(E-P.width,m.right-P.width))+"px",c.style.top=(C?Math.max(6,m.top-P.height-4):m.bottom+4)+"px"}))}o.addEventListener("focusout",l=>{l.relatedTarget&&!o.contains(l.relatedTarget)&&(o.open=!1)}),o.addEventListener("click",l=>{l.target.closest("button:not(:disabled)")&&(o.open=!1)}),o.addEventListener("keydown",l=>{l.key!=="Escape"||!o.open||(l.preventDefault(),o.open=!1,o.querySelector("summary")?.focus())})});const u=t.querySelector(".st-pw-rename-persona-btn");e&&u&&u.addEventListener("click",async()=>{u.disabled=!0;try{const o=(await te("重命名人设",e.name))?.trim();if(!o||o===e.name)return;await Ba(e.avatarId,o),Xe("success","已重命名人设")}catch(o){Xe("error",o instanceof Error?o.message:"人设改名失败，请重试。")}finally{u.disabled=!1,j()}}),t.querySelectorAll(".st-pw-delete-persona-btn").forEach(o=>{o.addEventListener("click",async()=>{const l=o.getAttribute("data-avatar-id");l&&await ya(l)})}),t.querySelectorAll(".st-pw-export-persona-btn").forEach(o=>{o.addEventListener("click",async l=>{l.stopPropagation();const c=o.getAttribute("data-avatar-id")||e?.avatarId||"";c&&await Ge([c])})}),t.querySelectorAll(".st-pw-import-share-pack-btn").forEach(o=>{o.addEventListener("click",l=>{l.stopPropagation(),ys()})}),t.querySelectorAll(".st-pw-right-block-toggle").forEach(o=>{o.addEventListener("click",l=>{l.stopPropagation();const c=o.getAttribute("data-block-id");if(c){if(t.classList.contains("stm-embedded-wardrobe")){const m=s.wardrobeExpandedBlocks??=new Set;m.has(c)?m.delete(c):m.add(c)}else as(c);r()}})}),t.querySelectorAll(".st-pw-toggle-all-bound-chars").forEach(o=>{o.addEventListener("click",l=>{l.stopPropagation();const c=o.getAttribute("data-avatar-id")||e?.avatarId||"";c&&(s.expandedBoundCharsForAvatar.has(c)?s.expandedBoundCharsForAvatar.delete(c):s.expandedBoundCharsForAvatar.add(c),U(),r())})}),t.querySelectorAll(".st-pw-clear-persona-chars-btn").forEach(o=>{o.addEventListener("click",async l=>{l.stopPropagation();const c=o.getAttribute("data-avatar-id")||e?.avatarId||"";c&&await ms(c)})}),t.querySelectorAll(".st-pw-change-avatar-btn").forEach(o=>{o.addEventListener("click",async l=>{l.stopPropagation();const c=o.getAttribute("data-avatar-id")||e?.avatarId||"";c&&await He({targetAvatarId:c})})}),t.querySelector(".st-pw-preview-active-prompt-btn")?.addEventListener("click",async()=>{await Ls()});const b=t.querySelector("#st_pw_search_input");let h=!1;const f=o=>{const l=o.selectionStart;At({force:!0});const c=t.querySelector("#st_pw_search_input");c&&(c.focus({preventScroll:!0}),typeof l=="number"&&c.setSelectionRange(l,l))};if(b?.addEventListener("compositionstart",()=>{h=!0}),b?.addEventListener("compositionend",o=>{h=!1,s.searchQuery=o.target.value,f(o.target)}),b?.addEventListener("input",o=>{s.searchQuery=o.target.value,!(h||o.isComposing)&&f(o.target)}),t.querySelectorAll(".st-pw-filter-pill[data-filter]").forEach(o=>{o.addEventListener("click",()=>{s.activeFilter=o.getAttribute("data-filter")||"all",r()})}),t.querySelectorAll(".st-pw-char-filter-select").forEach(o=>{o.addEventListener("change",l=>{s.activeFilter=l.target.value||"all",l.target.blur?.(),r()})}),t.querySelectorAll(".st-pw-folder-toggle").forEach(o=>{o.addEventListener("click",()=>{const l=o.getAttribute("data-section-id");l&&(s.collapsedSections.has(l)?s.collapsedSections.delete(l):s.collapsedSections.add(l),yt(),r())})}),t.querySelector("#st_pw_create_char_group_select, #st_pw_inline_char_group_select")?.addEventListener("change",o=>{const l=o.target.value;o.target.value="",l&&Tt({mode:"edit_character",targetName:l,preselectedIds:e?[e.avatarId]:[]})}),t.querySelectorAll(".st-pw-open-batch-char").forEach(o=>{o.addEventListener("click",l=>{l.stopPropagation();const c=o.getAttribute("data-char-name");c&&Tt({mode:"edit_character",targetName:c})})}),t.querySelectorAll(".st-pw-open-batch-group").forEach(o=>{o.addEventListener("click",l=>{l.stopPropagation();const c=o.getAttribute("data-group-name");c&&Tt({mode:"edit_group",targetName:c})})}),t.querySelectorAll(".st-pw-close-batch").forEach(o=>{o.addEventListener("click",()=>{s.batchAssignTarget=null,r()})}),t.querySelectorAll(".st-pw-batch-check").forEach(o=>{o.addEventListener("change",l=>{const c=l.target.getAttribute("data-target-type"),m=l.target.getAttribute("data-target-name"),g=l.target.getAttribute("data-avatar-id");if(!(!m||!g)){if(c==="character")l.target.checked?Et(g,m):Vt(g,m);else if(c==="group"){const _=ot(g);l.target.checked?zt(_,m):se(_,m),M(),r()}}})}),t.querySelector(".st-pw-add-group-btn, .st-pw-inline-add-group-btn")?.addEventListener("click",()=>{Tt({mode:"create_group"})}),t.querySelectorAll(".st-pw-add-subgroup-btn").forEach(o=>{o.addEventListener("click",l=>{l.stopPropagation();const c=o.getAttribute("data-parent-name")||"";Tt({mode:"create_group",presetParent:c})})}),t.querySelectorAll(".st-pw-move-parent-group-btn").forEach(o=>{o.addEventListener("click",l=>{l.stopPropagation();const c=o.getAttribute("data-parent-name"),m=o.getAttribute("data-move-dir");c&&m&&ua(c,l.shiftKey&&m==="up"?"top":m)})}),t.querySelectorAll(".st-pw-rename-parent-group-btn").forEach(o=>{o.addEventListener("click",l=>{l.stopPropagation();const c=o.getAttribute("data-parent-name");c&&ks(c)})}),t.querySelectorAll(".st-pw-delete-parent-group-btn").forEach(o=>{o.addEventListener("click",async l=>{l.stopPropagation();const c=o.getAttribute("data-parent-name");if(!c||!await St(`删除大类文件夹「${c}」`,`将移除「${c}」及其下属全部子分组，组内 User 本身不会被删除（所属的其他分组不受影响）。`))return;const m=g=>rt(g).parent===c;n.groups=(n.groups||[]).filter(g=>!m(g));for(const g of Object.values(n.profiles)){if(!g)continue;const _=nt(g);_.some(m)&&Dt(g,_.filter(E=>!m(E)))}(s.activeFilter===`gparent:${c}`||s.activeFilter===`group:${c}`||s.activeFilter.startsWith(`group:${c}/`))&&(s.activeFilter="all"),U(),M(),r()})}),t.querySelectorAll(".st-pw-move-group-btn").forEach(o=>{o.addEventListener("click",l=>{l.stopPropagation();const c=o.getAttribute("data-group-name"),m=o.getAttribute("data-move-dir");c&&m&&ss(c,l.shiftKey&&m==="up"?"top":m)})}),t.querySelectorAll(".st-pw-rename-group-btn").forEach(o=>{o.addEventListener("click",l=>{l.stopPropagation();const c=o.getAttribute("data-group-name");c&&Tt({mode:"edit_group_meta",targetName:c})})}),t.querySelectorAll(".st-pw-delete-group-btn").forEach(o=>{o.addEventListener("click",async l=>{l.stopPropagation();const c=o.getAttribute("data-group-name");if(c&&await St(`删除自定义分组「${c}」`,"组内 User 本身不会被删除，仅从该分组移出（其他所属分组不受影响）。")){n.groups=n.groups.filter(m=>m!==c);for(const m of Object.values(n.profiles))m&&se(m,c);if(n.autoGroupSameName){Array.isArray(n.excludedAutoSameNames)||(n.excludedAutoSameNames=[]);const m=rt(c);for(const g of[c.toLowerCase(),(m.child||m.fullName).toLowerCase()])g&&!n.excludedAutoSameNames.includes(g)&&n.excludedAutoSameNames.push(g)}s.activeFilter===`group:${c}`&&(s.activeFilter="all"),U(),M(),r()}})}),t.querySelectorAll(".st-pw-toggle-multi-btn").forEach(o=>{o.addEventListener("click",l=>{l.stopPropagation(),s.multiSelectMode=!s.multiSelectMode,s.multiSelectMode||(s.multiSelectedIds.clear(),s.lastMultiClickedAvatarId=""),U(),r()})}),t.querySelectorAll(".st-pw-multi-exit").forEach(o=>{o.addEventListener("click",l=>{l.stopPropagation(),s.multiSelectMode=!1,s.multiSelectedIds.clear(),s.lastMultiClickedAvatarId="",U(),r()})}),t.querySelectorAll(".st-pw-multi-select-visible").forEach(o=>{o.addEventListener("click",l=>{l.stopPropagation(),t.querySelectorAll(".st-pw-persona-list .st-pw-persona-item[data-avatar-id]").forEach(c=>{const m=c.getAttribute("data-avatar-id");m&&s.multiSelectedIds.add(m)}),de()})}),t.querySelectorAll(".st-pw-multi-invert-visible").forEach(o=>{o.addEventListener("click",l=>{l.stopPropagation();const c=new Set;t.querySelectorAll(".st-pw-persona-list .st-pw-persona-item[data-avatar-id]").forEach(m=>{const g=m.getAttribute("data-avatar-id");!g||c.has(g)||(c.add(g),s.multiSelectedIds.has(g)?s.multiSelectedIds.delete(g):s.multiSelectedIds.add(g))}),de()})}),t.querySelectorAll(".st-pw-multi-clear").forEach(o=>{o.addEventListener("click",l=>{l.stopPropagation(),s.multiSelectedIds.clear(),s.lastMultiClickedAvatarId="",de()})}),t.querySelectorAll(".st-pw-multi-select-section").forEach(o=>{o.addEventListener("click",l=>{l.stopPropagation();const c=o.closest(".st-pw-folder-section");if(!c)return;const m=Array.from(c.querySelectorAll(".st-pw-persona-item[data-avatar-id]")).map(_=>_.getAttribute("data-avatar-id")).filter(Boolean);if(m.length===0)return;const g=m.every(_=>s.multiSelectedIds.has(_));for(const _ of m)g?s.multiSelectedIds.delete(_):s.multiSelectedIds.add(_);de()})}),t.querySelectorAll(".st-pw-multi-group-select").forEach(o=>{o.addEventListener("change",async l=>{const c=l.target.value;l.target.value="",l.target.blur?.(),c&&await ps(c)})}),t.querySelectorAll(".st-pw-multi-char-select").forEach(o=>{o.addEventListener("change",async l=>{const c=l.target.value;l.target.value="",l.target.blur?.(),c&&await us(c)})}),t.querySelectorAll(".st-pw-multi-book-select").forEach(o=>{o.addEventListener("change",async l=>{const c=l.target.value;l.target.value="",l.target.blur?.(),c&&await bs(c)})}),t.querySelectorAll(".st-pw-multi-fav-on").forEach(o=>{o.addEventListener("click",l=>{l.stopPropagation(),va(!0)})}),t.querySelectorAll(".st-pw-multi-fav-off").forEach(o=>{o.addEventListener("click",l=>{l.stopPropagation(),va(!1)})}),t.querySelectorAll(".st-pw-multi-export").forEach(o=>{o.addEventListener("click",async l=>{l.stopPropagation();const c=Qt();c.length>0&&await Ge(c)})}),t.querySelectorAll(".st-pw-multi-delete").forEach(o=>{o.addEventListener("click",async l=>{l.stopPropagation(),await ya()})}),t.querySelectorAll(".st-pw-persona-item").forEach(o=>{o.addEventListener("click",l=>{if(l.target.closest(".st-pw-fav-btn")||l.target.closest(".st-pw-use-persona-btn"))return;const c=o.getAttribute("data-avatar-id");if(c){if(s.multiSelectMode){const m=!s.multiSelectedIds.has(c);if(l.shiftKey&&s.lastMultiClickedAvatarId&&s.lastMultiClickedAvatarId!==c){const g=Array.from(t.querySelectorAll(".st-pw-persona-list .st-pw-persona-item[data-avatar-id]")),_=g.findIndex(x=>x.getAttribute("data-avatar-id")===s.lastMultiClickedAvatarId),E=g.findIndex(x=>x.getAttribute("data-avatar-id")===c);if(_!==-1&&E!==-1){const[x,L]=_<E?[_,E]:[E,_];for(let C=x;C<=L;C++){const P=g[C].getAttribute("data-avatar-id");P&&(m?s.multiSelectedIds.add(P):s.multiSelectedIds.delete(P))}}}m?s.multiSelectedIds.add(c):s.multiSelectedIds.delete(c),s.lastMultiClickedAvatarId=c,de();return}if(t.id==="stm_pw_wardrobe_modal"){if(t.classList.contains("stm-embedded-wardrobe")){s.wardrobeDetailPage=!0,s.wardrobeListRow=c,s.wardrobeListScrollers=[];for(let g=t.parentElement;g&&g!==document.body;g=g.parentElement)/(auto|scroll)/.test(getComputedStyle(g).overflowY)&&s.wardrobeListScrollers.push([g,g.scrollTop])}s.selectedAvatarId=c,s.expandedTraitIdx=null,s.savedModalDetailScrollTop=0,t.querySelector(".st-pw-detail-pane")&&(t.querySelector(".st-pw-detail-pane").scrollTop=0),At({force:!0});const m=t.querySelector(".st-pw-detail-back");m?.getClientRects().length&&(s.wardrobeListScrollers.forEach(([g])=>{g.scrollTop=0}),m.focus({preventScroll:!0}))}}})}),t.querySelectorAll(".st-pw-fav-btn").forEach(o=>{o.addEventListener("click",l=>{l.stopPropagation();const c=o.getAttribute("data-avatar-id");if(!c)return;const m=ot(c);m.favorite=!m.favorite,M(),r()})}),t.querySelectorAll(".st-pw-use-persona-btn, .st-pw-detail-switch-btn").forEach(o=>{o.addEventListener("click",async l=>{l.stopPropagation();const c=o.getAttribute("data-avatar-id");c&&(s.selectedAvatarId=c,await pe(c))})}),t.querySelectorAll(".st-pw-act-jump-book").forEach(o=>{o.addEventListener("click",()=>{const l=o.getAttribute("data-book");ke(l,{fromWardrobeModal:!0})})}),t.querySelectorAll(".st-pw-act-popup-book").forEach(o=>{o.addEventListener("click",()=>{const l=o.getAttribute("data-book");$s(l)})}),!e)return;const w=e.meta;t.querySelector("#st_pw_detail_group")?.addEventListener("change",async o=>{const l=o.target,c=l.value;if(l.value="",!!c){if(c==="__new__"){Tt({mode:"create_group",preselectedIds:[e.avatarId]});return}else if(c==="__clear_all__")Dt(w,[]);else{const m=c.replace(/^add:/,"").trim();if(!m)return;n.groups.includes(m)||n.groups.push(m),zt(w,m)}U(),M(),r()}}),t.querySelectorAll(".st-pw-group-chip-remove").forEach(o=>{o.addEventListener("click",l=>{l.stopPropagation();const c=o.getAttribute("data-group");c&&(se(w,c),U(),M(),r())})}),t.querySelectorAll(".st-pw-group-chip-jump").forEach(o=>{o.addEventListener("click",()=>{const l=o.getAttribute("data-group");l&&(s.activeFilter=`group:${l}`,s.collapsedSections.delete(`group:${l}`),yt(),r())})}),t.querySelector("#st_pw_detail_tags")?.addEventListener("change",o=>{w.tags=o.target.value.split(/[,，]/).map(l=>l.trim()).filter(Boolean),M(),r()}),t.querySelector("#st_pw_bind_current_char_btn")?.addEventListener("click",async o=>{const l=o.currentTarget.getAttribute("data-char");l&&await Et(e.avatarId,l)}),t.querySelector("#st_pw_bind_char_select")?.addEventListener("change",async o=>{const l=o.target;let c=l.value;c&&(c==="__custom__"&&(c=await te("手动输入角色卡名称","",{placeholder:"输入要绑定的角色卡名称…"})||""),c.trim()?await Et(e.avatarId,c.trim()):l.value="")}),t.querySelectorAll(".st-pw-chip-remove").forEach(o=>{o.addEventListener("click",()=>{const l=o.getAttribute("data-char");l&&Vt(e.avatarId,l)})}),t.querySelectorAll(".st-pw-char-chip-jump").forEach(o=>{o.addEventListener("click",()=>{const l=o.getAttribute("data-char");l&&(s.activeFilter=`char:${l}`,r())})}),t.querySelector("#st_pw_primary_book_select")?.addEventListener("change",o=>{const l=o.target.value;_e(e.avatarId,{lorebook:l})}),t.querySelector("#st_pw_add_extra_book_btn")?.addEventListener("click",()=>{const o=t.querySelector("#st_pw_add_extra_book_select")?.value?.trim();o&&(w.extraWorldbooks.some(l=>l.name===o)||(w.extraWorldbooks.push({name:o,enabled:!0}),M(),r()))}),t.querySelectorAll(".st-pw-toggle-extra-book").forEach(o=>{o.addEventListener("change",l=>{const c=Number(l.target.getAttribute("data-idx"));w.extraWorldbooks[c]&&(w.extraWorldbooks[c].enabled=l.target.checked,M(),r())})}),t.querySelectorAll(".st-pw-remove-extra-book").forEach(o=>{o.addEventListener("click",()=>{const l=Number(o.getAttribute("data-idx"));w.extraWorldbooks.splice(l,1),M(),r()})}),t.querySelector("#st_pw_add_trait_btn")?.addEventListener("click",()=>{w.traits.push({id:`trait_${Date.now()}`,title:`设定 #${w.traits.length+1}`,content:"",enabled:!0,triggerMode:"always",keywords:""}),s.expandedTraitIdx=w.traits.length-1,M(),r()}),t.querySelectorAll(".st-pw-trait-enable").forEach(o=>{o.addEventListener("change",l=>{const c=Number(l.target.getAttribute("data-idx"));w.traits[c]&&(w.traits[c].enabled=l.target.checked,M(),r())})}),t.querySelectorAll(".st-pw-trait-toggle-mode").forEach(o=>{o.addEventListener("click",()=>{const l=Number(o.getAttribute("data-idx"));w.traits[l]&&(w.traits[l].triggerMode=w.traits[l].triggerMode==="keyword"?"always":"keyword",s.expandedTraitIdx=l,M(),r())})}),t.querySelectorAll(".st-pw-trait-expand").forEach(o=>{o.addEventListener("click",()=>{const l=Number(o.getAttribute("data-idx"));s.expandedTraitIdx=s.expandedTraitIdx===l?null:l,r()})}),t.querySelectorAll(".st-pw-trait-title").forEach(o=>{o.addEventListener("change",l=>{const c=Number(l.target.getAttribute("data-idx"));w.traits[c]&&(w.traits[c].title=l.target.value.trim(),M(),r())})}),t.querySelectorAll(".st-pw-trait-keywords").forEach(o=>{o.addEventListener("change",l=>{const c=Number(l.target.getAttribute("data-idx"));w.traits[c]&&(w.traits[c].keywords=l.target.value,M())})}),t.querySelectorAll(".st-pw-trait-content").forEach(o=>{o.addEventListener("change",l=>{const c=Number(l.target.getAttribute("data-idx"));w.traits[c]&&(w.traits[c].content=l.target.value,M())})}),t.querySelectorAll(".st-pw-trait-delete").forEach(o=>{o.addEventListener("click",()=>{const l=Number(o.getAttribute("data-idx"));w.traits.splice(l,1),s.expandedTraitIdx===l&&(s.expandedTraitIdx=null),M(),r()})});const $=t.querySelector(".st-pw-profile-editor"),y=t.querySelector("#st_pw_base_description"),S=t.querySelector("#st_pw_private_note");if($&&y&&S){const o=()=>{s.wardrobeDraft={id:e.avatarId,noteTab:y.hidden,desc:y.value,note:S.value}};$.querySelectorAll("[data-st-pw-editor-tab]").forEach(l=>{l.addEventListener("click",()=>{const c=l.dataset.stPwEditorTab==="note";y.hidden=c,S.hidden=!c,$.querySelectorAll("[data-st-pw-editor-tab]").forEach(m=>{m.setAttribute("aria-pressed",String(m===l))}),o()})}),y.addEventListener("input",o),S.addEventListener("input",o)}t.querySelector("#st_pw_save_base_desc_btn")?.addEventListener("click",async o=>{const l=t.querySelector("#st_pw_base_description")?.value??"",c=t.querySelector("#st_pw_private_note")?.value??"",m=o.currentTarget;m.disabled=!0;try{if(!await _e(e.avatarId,{description:l})){globalThis.toastr?.error?.("人设描述未保存，请重试");return}w.note=c,M(),globalThis.toastr?.success?.("已保存")}finally{m.disabled=!1}}),$||t.querySelector("#st_pw_private_note")?.addEventListener("change",o=>{w.note=o.target.value,M()}),t.querySelector(".st-pw-save-preset-btn")?.addEventListener("click",async()=>{const o=`状态 #${(w.presets?.length||0)+1}`,l=await te("保存状态快照预设",o,{subtitle:"例如：日常态 / 战斗态 / IF线"});if(!l||!l.trim())return;const c=await $a(e,l.trim());c&&(w.presets.push(c),w.activePresetId=c.id,M(),r(),globalThis.toastr?.success?.(`已保存状态快照「${c.name}」`))}),t.querySelector(".st-pw-clone-variant-btn")?.addEventListener("click",async()=>{await ze(e)}),t.querySelectorAll(".st-pw-apply-preset-btn").forEach(o=>{o.addEventListener("click",async l=>{l.stopPropagation();const c=o.getAttribute("data-preset-id");c&&await Se(e,c)})}),t.querySelectorAll(".st-pw-overwrite-preset-btn").forEach(o=>{o.addEventListener("click",async l=>{l.stopPropagation();const c=o.getAttribute("data-preset-id"),m=w.presets.findIndex(E=>E.id===c);if(m===-1)return;const g=w.presets[m],_=await $a(e,g.name,g.id);_&&(w.presets[m]=_,w.activePresetId=_.id,M(),r(),globalThis.toastr?.success?.(`已用当前状态更新快照「${_.name}」`))})}),t.querySelectorAll(".st-pw-preset-to-variant-btn").forEach(o=>{o.addEventListener("click",async l=>{l.stopPropagation();const c=o.getAttribute("data-preset-id"),m=w.presets.find(g=>g.id===c);m&&await ze(e,{fromPreset:m})})}),t.querySelectorAll(".st-pw-delete-preset-btn").forEach(o=>{o.addEventListener("click",async l=>{l.stopPropagation();const c=o.getAttribute("data-preset-id"),m=w.presets.find(g=>g.id===c);m&&await St("删除状态快照",`确定删除状态快照「${m.name}」吗？`)&&(w.presets=w.presets.filter(g=>g.id!==c),w.activePresetId===c&&(w.activePresetId=""),M(),r())})}),t.querySelectorAll(".st-pw-scan-history-btn").forEach(o=>{o.addEventListener("click",async l=>{l.stopPropagation(),await ha()})}),t.querySelectorAll(".st-pw-toggle-stats-detail-btn").forEach(o=>{o.addEventListener("click",l=>{l.stopPropagation(),s.showStatsDetail=!s.showStatsDetail,r()})}),t.querySelectorAll(".st-pw-reset-user-stats-btn").forEach(o=>{o.addEventListener("click",async l=>{l.stopPropagation(),await St("清空使用统计记录",`确定清空「${e.name}」的使用统计记录吗？`)&&(w.usageStats={chats:{},extraLiveMs:0},M(),r())})})}async function Ls(){const t=at().find(i=>i.isActive);let e=[];try{e=V().chat||[]}catch{}const{blocks:a,summary:n}=await Aa(e);let r=document.querySelector("#st_pw_preview_modal");r||(r=document.createElement("div"),r.id="st_pw_preview_modal",r.className="st-pw-modal-backdrop",document.body.appendChild(r)),Ht(r),r.classList.remove("st-pw-hidden"),r.innerHTML=`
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
  `,r.querySelector(".st-pw-close-preview-btn")?.addEventListener("click",()=>{r.classList.add("st-pw-hidden")})}function Ma(t,e,a,n,r,i,d=!1){const p=K().sortBy||"default";if(s.activeFilter==="fav"){const o=lt(t.filter(l=>l.meta.favorite&&mt(l,i)),p);return o.length?`<div class="st-pw-flat-list-body">${o.map(l=>kt(l,e)).join("")}</div>`:'<div class="st-pw-empty-state">暂无收藏的 User</div>'}if(s.activeFilter==="global"){const o=lt(t.filter(l=>!l.isLukerCharacterOnly&&mt(l,i)),p);return o.length?`<div class="st-pw-flat-list-body">${o.map(l=>kt(l,e)).join("")}</div>`:'<div class="st-pw-empty-state">无匹配的全局人设</div>'}if(s.activeFilter==="dedicated"){const o=lt(t.filter(l=>l.isLukerCharacterOnly&&mt(l,i)),p);return o.length?`<div class="st-pw-flat-list-body">${o.map(l=>kt(l,e)).join("")}</div>`:'<div class="st-pw-empty-state">无匹配的卡内专属人设</div>'}if(s.activeFilter==="chatted"){const o=lt(t.filter(l=>{const c=Ut(l.avatarId);return(c.chatCount>0||c.durationMs>0)&&mt(l,i)}),p);return o.length?`<div class="st-pw-flat-list-body">${o.map(l=>kt(l,e)).join("")}</div>`:'<div class="st-pw-empty-state">暂无有聊天记录的 User，可在左侧列表工具点「扫描统计」回溯</div>'}const u=[],b=new Map;for(const o of a)if(!o.isCurrentChar&&o.members.length===1){const l=o.members[0].avatarId;b.set(l,(b.get(l)||0)+1)}const h=new Map,f=(o,{isNested:l=!1}={})=>{const c=s.batchAssignTarget?.type==="character"&&s.batchAssignTarget?.name.toLowerCase()===o.name.toLowerCase(),m=lt(o.members.filter(_=>mt(_,i)),p);if(i&&m.length===0)return"";const g=!i&&s.collapsedSections.has(o.id);return`
      <div class="st-pw-folder-section ${l?"st-pw-subfolder-section":""}" data-section-id="${v(o.id)}">
        <div class="st-pw-folder-header">
          <div class="st-pw-folder-title-wrap st-pw-folder-toggle" data-section-id="${v(o.id)}">
            <i class="fa-solid fa-chevron-${g?"right":"down"} st-pw-folder-arrow"></i>
            ${o.avatarUrl?`<img class="st-pw-folder-char-avatar" src="${v(o.avatarUrl)}" loading="lazy" decoding="async" alt="" onerror="this.style.display='none'" />`:'<i class="fa-solid fa-user-tag st-pw-folder-icon"></i>'}
            <span class="st-pw-folder-name" title="${v(o.name)}">${I(o.name)}</span>
            <span class="st-pw-folder-count">${o.members.length}</span>
            ${o.isCurrentChar?'<span class="st-pw-tiny-tag">当前角色</span>':""}
          </div>
          <div class="st-pw-folder-actions">
            ${s.multiSelectMode&&!g&&m.length>0?'<button type="button" class="st-pw-link-btn st-pw-multi-select-section" title="全选或取消本组所有可见人设">全选本组</button>':""}
            <button type="button" class="st-pw-icon-btn st-pw-open-batch-char" data-char-name="${v(o.name)}" title="勾选/管理绑定到此角色下的多个 User">
              <i class="fa-solid fa-user-plus"></i>
            </button>
          </div>
        </div>
        ${c?Ea("character",o.name,t):""}
        ${g?"":`<div class="st-pw-folder-body">${m.length?m.map(_=>kt(_,e)).join(""):'<div class="st-pw-muted-hint">无匹配项</div>'}</div>`}
      </div>
    `},w=[],$=new Set;let y=0;for(const o of a){if(s.activeFilter!=="all"&&s.activeFilter!==o.id)continue;if(s.activeFilter===o.id||o.isCurrentChar){const c=f(o,{isNested:!1});c&&u.push(c);continue}if(!(s.batchAssignTarget?.type==="character"&&s.batchAssignTarget?.name.toLowerCase()===o.name.toLowerCase())&&o.members.length===1&&(b.get(o.members[0].avatarId)||0)>=3){const c=o.members[0];h.set(c.avatarId,c);continue}const l=f(o,{isNested:!0});if(l){w.push(l),y++;for(const c of o.members)$.add(c.avatarId)}}if(s.activeFilter==="all"&&h.size>0){const o=lt([...h.values()].filter(l=>nt(l.meta).length===0&&mt(l,i)),p);if(o.length>0){const l=!i&&s.collapsedSections.has("multi_char_general");for(const c of o)$.add(c.avatarId);y++,w.push(`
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
          ${l?"":`<div class="st-pw-folder-body">${o.map(c=>kt(c,e)).join("")}</div>`}
        </div>
      `)}}if(s.activeFilter==="all"&&w.length>0){const o=!i&&s.collapsedSections.has("other_chars_archive");u.push(`
      <div class="st-pw-folder-section st-pw-parent-folder-section st-pw-char-archive-section" data-section-id="other_chars_archive">
        <div class="st-pw-folder-header">
          <div class="st-pw-folder-title-wrap st-pw-folder-toggle" data-section-id="other_chars_archive">
            <i class="fa-solid fa-chevron-${o?"right":"down"} st-pw-folder-arrow"></i>
            <i class="fa-solid fa-masks-theater st-pw-folder-icon"></i>
            <span class="st-pw-folder-name">其他角色绑定</span>
            <span class="st-pw-folder-count">${$.size}</span>
            <span class="st-pw-tiny-tag">${y}组</span>
          </div>
        </div>
        ${o?"":`<div class="st-pw-subfolders-wrap">${w.join("")}</div>`}
      </div>
    `)}const S=(o,{displayTitle:l=o.name,isSubfolder:c=!1,idx:m=0,total:g=1,allowReorder:_=!1}={})=>{const E=lt(o.members.filter(C=>mt(C,i)),p);if(i&&E.length===0)return"";const x=!i&&s.collapsedSections.has(o.id),L=s.batchAssignTarget?.type==="group"&&s.batchAssignTarget?.name===o.name;return`
      <div class="st-pw-folder-section ${c?"st-pw-subfolder-section":""}" data-section-id="${v(o.id)}">
        <div class="st-pw-folder-header">
          <div class="st-pw-folder-title-wrap st-pw-folder-toggle" data-section-id="${v(o.id)}">
            <i class="fa-solid fa-chevron-${x?"right":"down"} st-pw-folder-arrow"></i>
            <i class="fa-${o.isSameNameGroup?"solid fa-user-group":c?"solid fa-folder-tree":"regular fa-folder"} st-pw-folder-icon"></i>
            <span class="st-pw-folder-name" title="${v(l)}">${I(l)}</span>
            <span class="st-pw-folder-count">${o.members.length}</span>
            ${o.isSameNameGroup?'<span class="st-pw-tiny-tag st-pw-samename-tag" title="同名 User 自动聚合分组">同名</span>':""}
          </div>
          <div class="st-pw-folder-actions">
            ${s.multiSelectMode&&!x&&E.length>0?'<button type="button" class="st-pw-link-btn st-pw-multi-select-section" title="全选或取消本组所有可见人设">全选本组</button>':""}
            ${d?me("分组操作："+l,`
              <button type="button" class="st-pw-open-reorder" data-order-parent="${v(c?rt(o.name).parent:"")}">调整分组顺序</button>
              <button type="button" class="st-pw-move-group-btn" data-group-name="${v(o.name)}" data-move-dir="top">置顶此分组</button>
              <button type="button" class="st-pw-open-batch-group" data-group-name="${v(o.name)}">添加成员</button>
              <button type="button" class="st-pw-rename-group-btn" data-group-name="${v(o.name)}">重命名</button>
              <button type="button" class="st-pw-delete-group-btn st-pw-danger" data-group-name="${v(o.name)}">删除分组</button>`):`
            ${_&&m>1?`<button type="button" class="st-pw-icon-btn st-pw-move-group-btn" data-group-name="${v(o.name)}" data-move-dir="top" title="置顶此分组"><i class="fa-solid fa-angles-up"></i></button>`:""}
            ${_&&m>0?`<button type="button" class="st-pw-icon-btn st-pw-move-group-btn" data-group-name="${v(o.name)}" data-move-dir="up" title="上移分组"><i class="fa-solid fa-arrow-up"></i></button>`:""}
            ${_&&m<g-1?`<button type="button" class="st-pw-icon-btn st-pw-move-group-btn" data-group-name="${v(o.name)}" data-move-dir="down" title="下移分组"><i class="fa-solid fa-arrow-down"></i></button>`:""}
            <button type="button" class="st-pw-icon-btn st-pw-open-batch-group" data-group-name="${v(o.name)}" title="编辑分组（可设上级大类、改名、批量增减组员）">
              <i class="fa-solid fa-user-plus"></i>
            </button>
            <button type="button" class="st-pw-icon-btn st-pw-rename-group-btn" data-group-name="${v(o.name)}" title="编辑分组名称与所属上级大类">
              <i class="fa-solid fa-pen"></i>
            </button>
            <button type="button" class="st-pw-icon-btn st-pw-delete-group-btn" data-group-name="${v(o.name)}" title="删除分组">
              <i class="fa-solid fa-trash-can"></i>
            </button>`}
          </div>
        </div>
        ${L?Ea("group",o.name,t):""}
        ${x?"":`<div class="st-pw-folder-body">${E.length?E.map(C=>kt(C,e,{currentGroupName:o.name})).join(""):`<div class="st-pw-muted-hint">组内暂无 User，${d?"在分组菜单里添加成员":"点右上角小人图标可批量勾选加入"}</div>`}</div>`}
      </div>
    `};if(s.activeFilter.startsWith("group:")){const o=n.find(l=>l.id===s.activeFilter);if(o){const l=S(o,{displayTitle:o.name,isSubfolder:!1,allowReorder:!1});l&&u.push(l)}}else if(s.activeFilter==="all"||s.activeFilter.startsWith("gparent:")){const o=ae(n),l=s.activeFilter==="all"&&o.length>1;for(let c=0;c<o.length;c++){const m=o[c];if(s.activeFilter.startsWith("gparent:")&&s.activeFilter!==m.sectionId)continue;if(m.kind==="leaf"){const L=S(m.group,{displayTitle:m.group.name,isSubfolder:!1,idx:c,total:o.length,allowReorder:l});L&&u.push(L);continue}const g=m.directGroup?lt(m.directGroup.members.filter(L=>mt(L,i)),p):[],_=[],E=m.children.length>1;for(let L=0;L<m.children.length;L++){const C=m.children[L],P=S(C.group,{displayTitle:C.childName,isSubfolder:!0,idx:L,total:m.children.length,allowReorder:E});P&&_.push(P)}if(i&&g.length===0&&_.length===0)continue;const x=!i&&s.activeFilter!==m.sectionId&&s.collapsedSections.has(m.sectionId);u.push(`
        <div class="st-pw-folder-section st-pw-parent-folder-section" data-section-id="${v(m.sectionId)}">
          <div class="st-pw-folder-header st-pw-parent-folder-header">
            <div class="st-pw-folder-title-wrap st-pw-folder-toggle" data-section-id="${v(m.sectionId)}">
              <i class="fa-solid fa-chevron-${x?"right":"down"} st-pw-folder-arrow"></i>
              <i class="fa-solid fa-folder${x?"":"-open"} st-pw-folder-icon"></i>
              <span class="st-pw-folder-name">${I(m.parentName)}</span>
              <span class="st-pw-folder-count">${m.uniqueCount}</span>
              <span class="st-pw-tiny-tag">${m.children.length}子组</span>
            </div>
            <div class="st-pw-folder-actions">
              ${d?me("分组操作："+m.parentName,`
                <button type="button" class="st-pw-open-reorder">调整分组顺序</button>
                <button type="button" class="st-pw-move-parent-group-btn" data-parent-name="${v(m.parentName)}" data-move-dir="top">置顶此大类</button>
                <button type="button" class="st-pw-add-subgroup-btn" data-parent-name="${v(m.parentName)}">新建子组</button>
                <button type="button" class="st-pw-rename-parent-group-btn" data-parent-name="${v(m.parentName)}">编辑大类</button>
                <button type="button" class="st-pw-delete-parent-group-btn st-pw-danger" data-parent-name="${v(m.parentName)}">删除大类</button>`):`
              ${l&&c>1?`<button type="button" class="st-pw-icon-btn st-pw-move-parent-group-btn" data-parent-name="${v(m.parentName)}" data-move-dir="top" title="置顶此大类"><i class="fa-solid fa-angles-up"></i></button>`:""}
              ${l&&c>0?`<button type="button" class="st-pw-icon-btn st-pw-move-parent-group-btn" data-parent-name="${v(m.parentName)}" data-move-dir="up" title="上移大类"><i class="fa-solid fa-arrow-up"></i></button>`:""}
              ${l&&c<o.length-1?`<button type="button" class="st-pw-icon-btn st-pw-move-parent-group-btn" data-parent-name="${v(m.parentName)}" data-move-dir="down" title="下移大类"><i class="fa-solid fa-arrow-down"></i></button>`:""}
              <button type="button" class="st-pw-icon-btn st-pw-add-subgroup-btn" data-parent-name="${v(m.parentName)}" title="在「${v(m.parentName)}」下新建子分组">
                <i class="fa-solid fa-folder-plus"></i>
              </button>
              <button type="button" class="st-pw-icon-btn st-pw-rename-parent-group-btn" data-parent-name="${v(m.parentName)}" title="编辑大类「${v(m.parentName)}」（改名 / 批量勾选已有分组并入或移出）">
                <i class="fa-solid fa-pen"></i>
              </button>
              <button type="button" class="st-pw-icon-btn st-pw-delete-parent-group-btn" data-parent-name="${v(m.parentName)}" title="删除大类「${v(m.parentName)}」及其子分组">
                <i class="fa-solid fa-trash-can"></i>
              </button>`}
            </div>
          </div>
          ${x?"":`
                ${g.length>0?`<div class="st-pw-folder-body">${g.map(L=>kt(L,e,{currentGroupName:m.parentName})).join("")}</div>`:""}
                <div class="st-pw-subfolders-wrap">${_.join("")}</div>
              `}
        </div>
      `)}}if(s.activeFilter==="all"||s.activeFilter==="ungrouped"){const o=lt(r.filter(l=>mt(l,i)),p);if(a.length===0&&n.length===0)return o.length?`<div class="st-pw-flat-list-body">${o.map(l=>kt(l,e)).join("")}</div>`:'<div class="st-pw-empty-state">无匹配人设</div>';if(o.length>0||s.activeFilter==="ungrouped"){const l=s.collapsedSections.has("ungrouped");u.push(`
        <div class="st-pw-folder-section" data-section-id="ungrouped">
          <div class="st-pw-folder-header">
            <div class="st-pw-folder-title-wrap st-pw-folder-toggle" data-section-id="ungrouped">
              <i class="fa-solid fa-chevron-${l?"right":"down"} st-pw-folder-arrow"></i>
              <span class="st-pw-folder-name st-pw-muted">未分组</span>
              <span class="st-pw-folder-count">${o.length}</span>
            </div>
            ${s.multiSelectMode&&!l&&o.length>0?'<div class="st-pw-folder-actions"><button type="button" class="st-pw-link-btn st-pw-multi-select-section" title="一键全选未分组人设">全选本组</button></div>':""}
          </div>
          ${l?"":`<div class="st-pw-folder-body">${o.map(c=>kt(c,e)).join("")}</div>`}
        </div>
      `)}}return u.length?u.join(""):'<div class="st-pw-empty-state">无匹配人设</div>'}function Ct({forceRight:t=!1}={}){const e=K(),a=document.querySelector("#PersonaManagement .persona_management_left_column"),n=document.querySelector("#st_pw_inline_left_panel"),r=document.querySelector("#st_pw_native_persona_helper");if(!e.enhanceNativePersonaPanel){ve(a),n?.remove(),r?.remove();return}const i=at(),d=i.find(T=>T.isActive)||null,p=Re(),u=ne(),b=It()?.name||"",{characterGroups:h,customGroups:f,ungroupedMembers:w,sameNameBuckets:$}=ce(i);if(s.activeFilter.startsWith("char:")&&!h.some(T=>T.id===s.activeFilter)&&(s.activeFilter="all"),s.activeFilter.startsWith("group:")&&!f.some(T=>T.id===s.activeFilter)&&(s.activeFilter="all"),s.activeFilter.startsWith("gparent:")){const T=s.activeFilter.slice(8);f.some(R=>rt(R.name).parent===T)||(s.activeFilter="all")}const y=d||i.find(T=>T.avatarId===s.selectedAvatarId)||i[0]||null;y&&!s.selectedAvatarId&&(s.selectedAvatarId=y.avatarId);const S=document.querySelector("#PersonaManagement"),o=document.querySelector("#PersonaManagement .persona_management_right_column");if(a){let T=n;if(T||(T=document.createElement("div"),T.id="st_pw_inline_left_panel",T.className="st-pw-inline-left-panel",a.insertBefore(T,a.firstChild)),Wt(T),!(!t&&document.activeElement&&T.contains(document.activeElement)&&document.activeElement.tagName==="SELECT"))if(s.useRawNativeLeftList){ve(a);const R=`
          <div class="st-pw-raw-mode-bar">
            <span class="st-pw-muted">当前为原生平铺列表</span>
            <button type="button" class="menu_button st-pw-mini-btn st-pw-toggle-raw-list-btn">
              <i class="fa-solid fa-folder-tree"></i> 切回分组接管视图
            </button>
          </div>
        `;(T.childElementCount===0||s.lastLeftRenderedHtml!==R)&&(s.lastLeftRenderedHtml=R,T.innerHTML=R,T.querySelector(".st-pw-toggle-raw-list-btn")?.addEventListener("click",()=>{s.useRawNativeLeftList=!1,Ct({forceRight:!0})}))}else{We(a);const R=s.searchQuery.trim().toLowerCase(),Y=document.activeElement&&document.activeElement.id==="st_pw_inline_search_input",z=Y?document.activeElement.selectionStart:null,$t=`
          ${Ia({mode:"inline",searchId:"st_pw_inline_search_input",charSelectId:"st_pw_inline_char_group_select",hostChars:u,currentCharName:b,settings:e,sameNameBuckets:$})}

          ${La(i,h,f,w)}
          ${Ca(e,u,b,p)}

          <div class="st-pw-persona-list st-pw-inline-persona-list is-view-${v(e.viewMode||"standard")}">
            ${Ma(i,y?.avatarId,h,f,w,R)}
          </div>
        `;if(T.childElementCount===0||$t!==s.lastLeftRenderedHtml){const wt=T.querySelector(".st-pw-inline-persona-list"),et=wt?wt.scrollTop:s.savedInlineListScrollTop,A=S?S.scrollTop:0,O=a?a.scrollTop:0,G=T.offsetHeight;if(G>0&&(T.style.minHeight=`${G}px`),s.lastLeftRenderedHtml=$t,T.innerHTML=$t,Y){const it=T.querySelector("#st_pw_inline_search_input");it&&(it.focus({preventScroll:!0}),typeof z=="number"&&it.setSelectionRange(z,z))}const D=T.querySelector("#st_pw_inline_search_input");let st=!1;D?.addEventListener("compositionstart",()=>{st=!0}),D?.addEventListener("compositionend",it=>{st=!1,s.searchQuery=it.target.value,s.savedInlineListScrollTop=0,Ct()}),D?.addEventListener("input",it=>{s.searchQuery=it.target.value,!(st||it.isComposing)&&(s.savedInlineListScrollTop=0,Ct())}),T.querySelector(".st-pw-inline-create-btn")?.addEventListener("click",()=>{document.querySelector("#create_dummy_persona")?.click()}),T.querySelector(".st-pw-inline-upload-btn")?.addEventListener("click",async()=>{await He({targetAvatarId:""})}),T.querySelector(".st-pw-toggle-raw-list-btn")?.addEventListener("click",async()=>{s.useRawNativeLeftList=!0,Ct({forceRight:!0});try{await s.hostPersonasModule?.getUserAvatars?.(!0,dt())}catch{}}),Qe(T,y,i),T.querySelectorAll(".st-pw-persona-item").forEach(it=>{it.addEventListener("click",async gt=>{if(s.multiSelectMode||gt.target.closest(".st-pw-fav-btn")||gt.target.closest(".st-pw-use-persona-btn"))return;const pt=it.getAttribute("data-avatar-id");pt&&(s.selectedAvatarId=pt,s.expandedTraitIdx=null,await pe(pt),j())})});const ct=T.querySelector(".st-pw-inline-persona-list");ct&&(ct.scrollTop=et,ct.addEventListener("scroll",()=>{s.savedInlineListScrollTop=ct.scrollTop},{passive:!0})),a&&(a.scrollTop=O),S&&(S.scrollTop=A),requestAnimationFrame(()=>{T.style.minHeight="",ct&&Math.abs(ct.scrollTop-et)>2&&(ct.scrollTop=et),S&&Math.abs(S.scrollTop-A)>2&&(S.scrollTop=A)})}}}const l=document.querySelector("#persona_controls")||document.querySelector("#persona_description_lorebook")||document.querySelector("#persona_description");if(!l||!y)return;let c=r;if(c||(c=document.createElement("div"),c.id="st_pw_native_persona_helper",c.className="st-pw-inline-right-workbench"),c.className="st-pw-inline-right-workbench",l.id==="persona_description"?c.nextElementSibling!==l&&l.insertAdjacentElement("beforebegin",c):c.previousElementSibling!==l&&l.insertAdjacentElement("afterend",c),!t&&document.activeElement&&c.contains(document.activeElement)&&(document.activeElement.tagName==="INPUT"||document.activeElement.tagName==="TEXTAREA"||document.activeElement.tagName==="SELECT")&&document.activeElement.type!=="checkbox")return;const m=y.meta,g=y.lorebook||"",_=b&&m.boundCharacters.some(T=>T.toLowerCase()===b.toLowerCase()),E=u.filter(T=>!m.boundCharacters.some(R=>R.toLowerCase()===T.name.toLowerCase())),x=jt("right:binding"),L=jt("right:worldbooks"),C=jt("right:traits"),P=m.extraWorldbooks.filter(T=>T.enabled).length,F=m.traits.filter(T=>T.enabled).length,Q=nt(m),W=`${Q.length===0?"未分组":Q.length===1?`组:${Q[0]}`:`${Q.length}组:${Q[0]}+`} · 绑${m.boundCharacters.length}卡`,N=`
    <!-- 0. 使用足迹统计（聊过几个角色卡 · 几个聊天档 · 聊了多久） -->
    ${Pa(y)}

    <!-- 1. 分组、标签与角色分组绑定 -->
    <div class="st-pw-block ${x?"is-block-collapsed":""}">
      <div class="st-pw-block-header">
        ${Pt("right:binding","分组与绑定角色卡",W)}
        <div class="st-pw-inline-header-btns">
          ${!x&&b&&!_?`<button type="button" id="st_pw_bind_current_char_btn" class="menu_button st-pw-mini-btn" data-char="${v(b)}">+ 绑到当前角色「${I(b)}」</button>`:""}
          <button type="button" class="menu_button st-pw-mini-btn st-pw-preview-active-prompt-btn">生效预览</button>
          <button type="button" class="menu_button st-pw-mini-btn st-pw-native-wardrobe-btn" title="打开独立双栏大窗口">独立窗口</button>
        </div>
      </div>

      ${x?"":`
            <div class="st-pw-detail-meta-inputs">
              <input type="text" id="st_pw_detail_tags" class="text_pole" placeholder="标签 (逗号分隔)" value="${v(m.tags.join(", "))}" />
            </div>

            ${xa(y,e)}

            ${Ta(y,E,b)}
          `}
    </div>

    <!-- 1.5 变体克隆 & 状态快照预设 -->
    ${qa(y)}

    <!-- 2. 世界书绑定（主世界书 + 附加世界书） -->
    <div class="st-pw-block ${L?"is-block-collapsed":""}">
      <div class="st-pw-block-header">
        ${Pt("right:worldbooks","世界书绑定",`${g?`主:${g}`:"未绑主书"}${P?` · +${P}书`:""}`)}
      </div>
      ${L?"":`
            <div class="st-pw-wb-bind-row">
              <span class="st-pw-field-label">主世界书</span>
              <select id="st_pw_primary_book_select" class="text_pole st-pw-flex-select">
                <option value="">— 未绑定 —</option>
                ${p.map(T=>`<option value="${v(T)}" ${g===T?"selected":""}>${I(T)}</option>`).join("")}
              </select>
              <button type="button" class="menu_button st-pw-mini-btn st-pw-act-popup-book" data-book="${v(g)}" ${g?"":"disabled"}>
                查看条目
              </button>
              <button type="button" class="menu_button st-pw-mini-btn st-pw-act-jump-book" data-book="${v(g)}" ${g?"":"disabled"}>
                跳转编辑器
              </button>
            </div>

            <div class="st-pw-wb-bind-row">
              <span class="st-pw-field-label">附加书</span>
              <select id="st_pw_add_extra_book_select" class="text_pole st-pw-flex-select">
                <option value="">添加额外关联世界书…</option>
                ${p.filter(T=>T!==g&&!m.extraWorldbooks.some(R=>R.name===T)).map(T=>`<option value="${v(T)}">${I(T)}</option>`).join("")}
              </select>
              <button type="button" id="st_pw_add_extra_book_btn" class="menu_button st-pw-mini-btn">添加</button>
            </div>

            ${m.extraWorldbooks.length>0?`
                  <div class="st-pw-compact-rows">
                    ${m.extraWorldbooks.map((T,R)=>`
                          <div class="st-pw-compact-row ${T.enabled?"":"is-disabled"}" data-idx="${R}">
                            <input type="checkbox" class="st-pw-toggle-extra-book" data-idx="${R}" ${T.enabled?"checked":""} />
                            <span class="st-pw-row-main-text">${I(T.name)}</span>
                            <button type="button" class="menu_button st-pw-mini-btn st-pw-act-popup-book" data-book="${v(T.name)}">条目</button>
                            <button type="button" class="menu_button st-pw-mini-btn st-pw-act-jump-book" data-book="${v(T.name)}">跳转</button>
                            <button type="button" class="st-pw-icon-btn st-pw-remove-extra-book" data-idx="${R}" title="移除"><i class="fa-solid fa-xmark"></i></button>
                          </div>
                        `).join("")}
                  </div>
                `:""}
          `}
    </div>

    <!-- 3. 随身设定 & 私密备注 -->
    <div class="st-pw-block ${C?"is-block-collapsed":""}">
      <div class="st-pw-block-header">
        ${Pt("right:traits",`随身设定 (${F}/${m.traits.length})`,`${F}/${m.traits.length} 启用${m.note?" · 有备注":""}`)}
        ${C?"":'<button type="button" id="st_pw_add_trait_btn" class="menu_button st-pw-mini-btn">+ 添加设定</button>'}
      </div>
      ${C?"":`
            ${m.traits.length===0?'<div class="st-pw-muted-hint">可添加随该 User 独立开关的补充设定片段（支持常驻或关键词触发）。</div>':`
                  <div class="st-pw-compact-rows">
                    ${m.traits.map((T,R)=>{const Y=s.expandedTraitIdx===R,z=T.triggerMode==="keyword";return`
                          <div class="st-pw-trait-row ${T.enabled?"":"is-disabled"}" data-idx="${R}">
                            <div class="st-pw-compact-row">
                              <input type="checkbox" class="st-pw-trait-enable" data-idx="${R}" ${T.enabled?"checked":""} />
                              <button type="button" class="st-pw-mode-tag ${z?"is-keyword":"is-constant"} st-pw-trait-toggle-mode" data-idx="${R}" title="点击切换常驻 / 关键词">
                                <span class="st-pw-dot"></span>${z?"关键词":"常驻"}
                              </button>
                              <span class="st-pw-row-main-text st-pw-trait-expand" data-idx="${R}">
                                ${I(T.title||`设定 #${R+1}`)}
                                ${z&&T.keywords?`<small class="st-pw-muted"> (${I(T.keywords)})</small>`:""}
                              </span>
                              <button type="button" class="st-pw-icon-btn st-pw-trait-expand" data-idx="${R}">
                                <i class="fa-solid fa-chevron-${Y?"up":"down"}"></i>
                              </button>
                              <button type="button" class="st-pw-icon-btn st-pw-trait-delete" data-idx="${R}" title="删除">
                                <i class="fa-solid fa-xmark"></i>
                              </button>
                            </div>
                            ${Y?`
                                  <div class="st-pw-trait-editor">
                                    <div class="st-pw-form-grid">
                                      <input type="text" class="text_pole st-pw-trait-title" data-idx="${R}" placeholder="标题" value="${v(T.title)}" />
                                      <input type="text" class="text_pole st-pw-trait-keywords" data-idx="${R}" placeholder="触发关键词（逗号分隔，仅关键词模式生效）" value="${v(T.keywords||"")}" />
                                    </div>
                                    <textarea class="text_pole st-pw-trait-content" data-idx="${R}" rows="4" placeholder="设定内容…">${I(T.content||"")}</textarea>
                                  </div>
                                `:""}
                          </div>
                        `}).join("")}
                  </div>
                `}
            <div class="st-pw-inline-note-row">
              <input type="text" id="st_pw_private_note" class="text_pole" placeholder="私密备注（仅自己可见，不发给 AI）…" value="${v(m.note)}" />
            </div>
          `}
    </div>
  `;if(c.childElementCount>0&&N===s.lastRightRenderedHtml)return;const J=S?S.scrollTop:0,B=o?o.scrollTop:0,tt=c.offsetHeight;tt>0&&(c.style.minHeight=`${tt}px`),s.lastRightRenderedHtml=N,c.innerHTML=N,Wt(c),c.querySelector(".st-pw-native-wardrobe-btn")?.addEventListener("click",()=>{Ae(y.avatarId)}),Qe(c,y,i),o&&(o.scrollTop=B),S&&(S.scrollTop=J),requestAnimationFrame(()=>{c.style.minHeight="",S&&Math.abs(S.scrollTop-J)>2&&(S.scrollTop=J)})}function j(){ge();const t=at().find(r=>r.isActive),e=document.querySelector("#st_pw_drawer_active_user"),a=document.querySelector("#st_pw_drawer_primary_book"),n=document.querySelector("#st_pw_drawer_extra_summary");if(e){const r=t?nt(t.meta):[];e.textContent=t?`${t.name}${r.length?` (${r.join(" / ")})`:""}`:"未检测到"}if(a&&(a.textContent=t?.lorebook||"未绑定"),n){const r=t?t.meta.extraWorldbooks.filter(d=>d.enabled).length:0,i=t?t.meta.traits.filter(d=>d.enabled).length:0;n.textContent=`${r} 附加书 · ${i} 随身设定`}Ct(),At()}function Is(t,{isBoundToChar:e=!1,isHighlighted:a=!1,showUnlinkBtn:n=!1,selectedAvatarId:r=""}={}){const i=t.meta.extraWorldbooks.filter(w=>w.enabled).length,d=t.meta.traits.filter(w=>w.enabled).length,p=Array.isArray(t.meta.presets)?t.meta.presets:[],u=Ut(t.avatarId),b=u.charCount>0||u.chatCount>0||u.durationMs>0,h=Rt(t.avatarId),f=r&&r===t.avatarId;return`
    <div class="st-pw-persona-item st-pw-picker-card ${f?"is-selected":""} ${t.isActive?"is-active-user":""}" data-avatar-id="${v(t.avatarId)}">
      <img class="st-pw-item-avatar b-loaded loaded" src="${v(t.avatarUrl)}" data-real-src="${v(t.avatarUrl)}" data-no-lazy="1" data-loaded="true" data-avatar-id="${v(t.avatarId)}" data-fallback-src="${v(h)}" decoding="async" alt="" />
      <div class="st-pw-item-main">
        <div class="st-pw-item-title-line">
          <span class="st-pw-item-name">${I(t.name)}</span>
          ${da(t.meta)}
          ${a?'<span class="st-pw-tiny-tag st-pw-used-tag" title="本聊天档内曾使用过此 User">本档曾用</span>':""}
          ${t.isActive?'<span class="st-pw-tiny-tag">当前</span>':""}
        </div>
        <div class="st-pw-item-sub-line">
          ${t.lorebook?`<span class="st-pw-item-book">${I(t.lorebook)}</span>`:'<span class="st-pw-muted">未绑书</span>'}
          ${i?`<span>+${i}书</span>`:""}
          ${d?`<span>· ${d}设定</span>`:""}
          ${b?`<span class="st-pw-usage-badge">· ${u.charCount}角/${u.chatCount}档/${qe(u.durationMs)}</span>`:""}
          ${t.meta.note?`<span class="st-pw-muted">· ${I(t.meta.note)}</span>`:""}
        </div>
        ${p.length>0?`
              <div class="st-pw-picker-preset-row">
                ${p.map(w=>`
                      <button type="button" class="st-pw-picker-preset-pill ${t.meta.activePresetId===w.id?"is-active-preset":""}" data-avatar-id="${v(t.avatarId)}" data-preset-id="${v(w.id)}" title="选用此 User 并立即切换至状态快照「${v(w.name)}」">
                        <i class="fa-solid fa-bolt"></i> ${I(w.name)}
                      </button>
                    `).join("")}
              </div>
            `:""}
      </div>
      <div class="st-pw-item-actions">
        <button type="button" class="st-pw-fav-btn ${t.meta.favorite?"is-fav":""}" data-avatar-id="${v(t.avatarId)}" title="收藏">
          <i class="fa-${t.meta.favorite?"solid":"regular"} fa-star"></i>
        </button>
        ${n&&e?`
              <button type="button" class="st-pw-icon-btn st-pw-picker-unlink-one" data-avatar-id="${v(t.avatarId)}" title="从当前角色移出此绑定">
                <i class="fa-solid fa-link-slash"></i>
              </button>
            `:""}
        <button type="button" class="menu_button st-pw-mini-btn ${f?"st-pw-primary-btn":""} st-pw-picker-choose-btn" data-avatar-id="${v(t.avatarId)}">
          ${f?"✓ 已选":"选用"}
        </button>
      </div>
    </div>
  `}function Je(t,{title:e="选择本次聊天 User 人设",subtitle:a="",currentChar:n=null,connectedIds:r=[],highlightedIds:i=new Set,selectedAvatarId:d="",compactEmbed:p=!1,hasRemoveAllBtn:u=!1,onSelect:b=null,onKeepCurrent:h=null,onRemoveAll:f=null,onOpenWardrobe:w=null}={}){if(!t)return;const $=K(),y=String(n?.name||"").trim();let S="",o=!1,l=new Set(s.collapsedSections);const c=E=>{const x=new Set(r.filter(Boolean));if(y){const L=y.toLowerCase();for(const C of E)C.meta.boundCharacters.some(P=>P.toLowerCase()===L)&&x.add(C.avatarId)}return x},m=at();let g=c(m).size>0?"char_bound":"all";function _(){const E=at(),x=E.find(A=>A.isActive)||null,L=c(E),{customGroups:C}=ce(E),P=$.sortBy||"default",F=$.viewMode||"standard",Q=S.trim().toLowerCase(),W=ae(C);g==="char_bound"&&L.size===0&&(g="all"),g.startsWith("group:")&&!C.some(A=>A.id===g)&&(g=L.size>0?"char_bound":"all"),g.startsWith("gparent:")&&!W.some(A=>A.kind==="parent"&&A.sectionId===g)&&(g=L.size>0?"char_bound":"all");const N=E.filter(A=>A.meta.favorite).length,J=E.filter(A=>{const O=Ut(A.avatarId);return O.chatCount>0||O.durationMs>0}).length,B=document.activeElement&&t.contains(document.activeElement)&&document.activeElement.classList.contains("st-pw-picker-search"),tt=B?document.activeElement.selectionStart:null,T=t.querySelector(".st-pw-picker-list"),R=T?T.scrollTop:0;let Y="";const z=A=>Is(A,{isBoundToChar:L.has(A.avatarId),isHighlighted:i.has(A.avatarId),showUnlinkBtn:!!y,selectedAvatarId:d});if(g==="char_bound"){const A=lt(E.filter(O=>L.has(O.avatarId)&&mt(O,Q)),P);Y=A.length?`<div class="st-pw-flat-list-body">${A.map(z).join("")}</div>`:'<div class="st-pw-empty-state">无匹配的绑定人设，可切换上方「全部」或分组标签选用其他 User</div>'}else if(g==="fav"){const A=lt(E.filter(O=>O.meta.favorite&&mt(O,Q)),P);Y=A.length?`<div class="st-pw-flat-list-body">${A.map(z).join("")}</div>`:'<div class="st-pw-empty-state">暂无收藏的 User</div>'}else if(g==="chatted"){const A=lt(E.filter(O=>{const G=Ut(O.avatarId);return(G.chatCount>0||G.durationMs>0)&&mt(O,Q)}),P);Y=A.length?`<div class="st-pw-flat-list-body">${A.map(z).join("")}</div>`:'<div class="st-pw-empty-state">暂无有聊天记录的 User</div>'}else if(g.startsWith("gparent:")){const A=g.slice(8),O=lt(E.filter(G=>nt(G.meta).some(D=>rt(D).parent===A)&&mt(G,Q)),P);Y=O.length?`<div class="st-pw-flat-list-body">${O.map(z).join("")}</div>`:'<div class="st-pw-empty-state">该大类下无匹配 User</div>'}else if(g.startsWith("group:")){const A=C.find(G=>G.id===g),O=lt((A?A.members:[]).filter(G=>mt(G,Q)),P);Y=O.length?`<div class="st-pw-flat-list-body">${O.map(z).join("")}</div>`:'<div class="st-pw-empty-state">该分组下无匹配 User</div>'}else if(!Q&&C.length>0){const A=[];if(L.size>0&&y){const D=`picker_char:${y}`,st=l.has(D),ct=lt(E.filter(it=>L.has(it.avatarId)),P);A.push(`
            <div class="st-pw-folder-section" data-section-id="${v(D)}">
              <div class="st-pw-folder-header">
                <div class="st-pw-folder-title-wrap st-pw-picker-folder-toggle" data-section-id="${v(D)}">
                  <i class="fa-solid fa-chevron-${st?"right":"down"} st-pw-folder-arrow"></i>
                  <i class="fa-solid fa-user-tag st-pw-folder-icon"></i>
                  <span class="st-pw-folder-name">${I(y)}（当前角色绑定）</span>
                  <span class="st-pw-folder-count">${ct.length}</span>
                </div>
              </div>
              ${st?"":`<div class="st-pw-folder-body">${ct.map(z).join("")}</div>`}
            </div>
          `)}for(const D of W)if(D.kind==="leaf"){const st=D.group,ct=l.has(st.id),it=lt(st.members,P);if(it.length===0)continue;A.push(`
              <div class="st-pw-folder-section" data-section-id="${v(st.id)}">
                <div class="st-pw-folder-header">
                  <div class="st-pw-folder-title-wrap st-pw-picker-folder-toggle" data-section-id="${v(st.id)}">
                    <i class="fa-solid fa-chevron-${ct?"right":"down"} st-pw-folder-arrow"></i>
                    <i class="fa-${st.isSameNameGroup?"solid fa-user-group":"regular fa-folder"} st-pw-folder-icon"></i>
                    <span class="st-pw-folder-name">${I(st.name)}</span>
                    <span class="st-pw-folder-count">${it.length}</span>
                    ${st.isSameNameGroup?'<span class="st-pw-tiny-tag st-pw-samename-tag">同名</span>':""}
                  </div>
                </div>
                ${ct?"":`<div class="st-pw-folder-body">${it.map(z).join("")}</div>`}
              </div>
            `)}else{if(D.uniqueCount===0)continue;const st=l.has(D.sectionId),ct=D.directGroup?lt(D.directGroup.members,P):[],it=D.children.map(gt=>{const pt=lt(gt.group.members,P);if(pt.length===0)return"";const Yt=l.has(gt.group.id);return`
                  <div class="st-pw-folder-section st-pw-subfolder-section" data-section-id="${v(gt.group.id)}">
                    <div class="st-pw-folder-header">
                      <div class="st-pw-folder-title-wrap st-pw-picker-folder-toggle" data-section-id="${v(gt.group.id)}">
                        <i class="fa-solid fa-chevron-${Yt?"right":"down"} st-pw-folder-arrow"></i>
                        <i class="fa-solid fa-folder-tree st-pw-folder-icon"></i>
                        <span class="st-pw-folder-name">${I(gt.childName)}</span>
                        <span class="st-pw-folder-count">${pt.length}</span>
                      </div>
                    </div>
                    ${Yt?"":`<div class="st-pw-folder-body">${pt.map(z).join("")}</div>`}
                  </div>
                `}).filter(Boolean).join("");A.push(`
              <div class="st-pw-folder-section st-pw-parent-folder-section" data-section-id="${v(D.sectionId)}">
                <div class="st-pw-folder-header st-pw-parent-folder-header">
                  <div class="st-pw-folder-title-wrap st-pw-picker-folder-toggle" data-section-id="${v(D.sectionId)}">
                    <i class="fa-solid fa-chevron-${st?"right":"down"} st-pw-folder-arrow"></i>
                    <i class="fa-solid fa-folder${st?"":"-open"} st-pw-folder-icon"></i>
                    <span class="st-pw-folder-name">${I(D.parentName)}</span>
                    <span class="st-pw-folder-count">${D.uniqueCount}</span>
                    <span class="st-pw-tiny-tag">${D.children.length}子组</span>
                  </div>
                </div>
                ${st?"":`
                      ${ct.length?`<div class="st-pw-folder-body">${ct.map(z).join("")}</div>`:""}
                      <div class="st-pw-subfolders-wrap">${it}</div>
                    `}
              </div>
            `)}const O=new Set(C.flatMap(D=>D.members.map(st=>st.avatarId))),G=lt(E.filter(D=>!O.has(D.avatarId)&&!L.has(D.avatarId)),P);if(G.length>0){const D=l.has("picker_ungrouped");A.push(`
            <div class="st-pw-folder-section" data-section-id="picker_ungrouped">
              <div class="st-pw-folder-header">
                <div class="st-pw-folder-title-wrap st-pw-picker-folder-toggle" data-section-id="picker_ungrouped">
                  <i class="fa-solid fa-chevron-${D?"right":"down"} st-pw-folder-arrow"></i>
                  <span class="st-pw-folder-name st-pw-muted">其他未分组</span>
                  <span class="st-pw-folder-count">${G.length}</span>
                </div>
              </div>
              ${D?"":`<div class="st-pw-folder-body">${G.map(z).join("")}</div>`}
            </div>
          `)}Y=A.length?A.join(""):'<div class="st-pw-empty-state">暂无人设</div>'}else{const A=lt(E.filter(O=>mt(O,Q)),P);Y=A.length?`<div class="st-pw-flat-list-body">${A.map(z).join("")}</div>`:'<div class="st-pw-empty-state">无匹配人设</div>'}if(t.innerHTML=`
      <div class="st-pw-picker-wrap ${p?"is-compact-embed":""}">
        ${p?"":`
              <div class="st-pw-picker-header">
                <div class="st-pw-picker-title-group">
                  ${n?.avatarUrl?`<img class="st-pw-picker-char-avatar" src="${v(n.avatarUrl)}" alt="" onerror="this.style.display='none'" />`:'<i class="fa-solid fa-masks-theater st-pw-picker-icon"></i>'}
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
          <input type="text" class="text_pole st-pw-picker-search" placeholder="搜索 User、分组、标签、世界书…" value="${v(S)}" autocomplete="off" />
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
                <button type="button" class="st-pw-filter-pill ${g==="char_bound"?"active":""}" data-picker-tab="char_bound">
                  <i class="fa-solid fa-star"></i> 当前角色绑定 (${L.size})
                </button>
              `:""}
          <button type="button" class="st-pw-filter-pill ${g==="all"?"active":""}" data-picker-tab="all">
            全部 (${E.length})
          </button>
          ${J>0?`<button type="button" class="st-pw-filter-pill ${g==="chatted"?"active":""}" data-picker-tab="chatted">已聊过 (${J})</button>`:""}
          ${N>0?`<button type="button" class="st-pw-filter-pill ${g==="fav"?"active":""}" data-picker-tab="fav">收藏 (${N})</button>`:""}
          ${W.length<=3&&C.length<=4?W.map(A=>A.kind==="parent"?`
                        <button type="button" class="st-pw-filter-pill ${g===A.sectionId?"active":""}" data-picker-tab="${v(A.sectionId)}">
                          <i class="fa-solid fa-folder-open"></i> ${I(A.parentName)} (${A.uniqueCount})
                        </button>
                      `:`
                        <button type="button" class="st-pw-filter-pill ${g===A.group.id?"active":""}" data-picker-tab="${v(A.group.id)}">
                          ${I(A.group.name)} (${A.group.members.length})
                        </button>
                      `).join(""):`
                <select class="text_pole st-pw-char-filter-select st-pw-picker-group-select ${g.startsWith("group:")||g.startsWith("gparent:")?"is-active-select":""}">
                  <option value="all">按分组筛选 (${C.length})…</option>
                  ${W.map(A=>{if(A.kind==="leaf")return`<option value="${v(A.group.id)}" ${g===A.group.id?"selected":""}>📁 ${I(A.group.name)} (${A.group.members.length})</option>`;const O=`<option value="${v(A.sectionId)}" ${g===A.sectionId?"selected":""}>📁 ${I(A.parentName)} · 全部 (${A.uniqueCount})</option>`,G=A.children.map(D=>`<option value="${v(D.group.id)}" ${g===D.group.id?"selected":""}>　├ 📂 ${I(D.childName)} (${D.group.members.length})</option>`).join("");return O+G}).join("")}
                </select>
              `}
        </div>

        <div class="st-pw-persona-list st-pw-picker-list is-view-${v(F)}">
          ${Y}
        </div>

        <div class="st-pw-picker-footer">
          <div class="st-pw-picker-footer-left">
            ${y?`
                  <label class="st-pw-picker-bind-chk" title="勾选后，若从「全部」或其他分组选用了尚未绑定此角色的 User，会自动将其加入「${v(y)}」的角色组">
                    <input type="checkbox" class="st-pw-picker-auto-bind" ${o?"checked":""} />
                    <span>顺便绑到「${I(y)}」</span>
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
    `,Wt(t),B){const A=t.querySelector(".st-pw-picker-search");A&&(A.focus({preventScroll:!0}),typeof tt=="number"&&A.setSelectionRange(tt,tt))}const $t=t.querySelector(".st-pw-picker-list");$t&&R>0&&($t.scrollTop=R);const wt=t.querySelector(".st-pw-picker-search");wt?.addEventListener("keydown",A=>{A.key==="Enter"&&(A.preventDefault(),A.stopPropagation())});let et=!1;wt?.addEventListener("compositionstart",()=>{et=!0}),wt?.addEventListener("compositionend",A=>{et=!1,S=A.target.value,_()}),wt?.addEventListener("input",A=>{S=A.target.value,!(et||A.isComposing)&&_()}),t.querySelector(".st-pw-picker-sort")?.addEventListener("change",A=>{$.sortBy=A.target.value||"default",A.target.blur?.(),M(),U(),_()}),t.querySelectorAll(".st-pw-view-seg-btn[data-view-mode]").forEach(A=>{A.addEventListener("click",O=>{O.stopPropagation(),$.viewMode=A.getAttribute("data-view-mode")||"standard",M(),U(),_()})}),t.querySelectorAll("[data-picker-tab]").forEach(A=>{A.addEventListener("click",O=>{O.stopPropagation(),g=A.getAttribute("data-picker-tab")||"all",_()})}),t.querySelector(".st-pw-picker-group-select")?.addEventListener("change",A=>{g=A.target.value||"all",A.target.blur?.(),_()}),t.querySelectorAll(".st-pw-picker-folder-toggle").forEach(A=>{A.addEventListener("click",O=>{O.stopPropagation();const G=A.getAttribute("data-section-id");G&&(l.has(G)?l.delete(G):l.add(G),_())})}),t.querySelector(".st-pw-picker-auto-bind")?.addEventListener("change",A=>{o=!!A.target.checked}),t.querySelectorAll(".st-pw-fav-btn").forEach(A=>{A.addEventListener("click",O=>{O.stopPropagation();const G=A.getAttribute("data-avatar-id");if(!G)return;const D=ot(G);D.favorite=!D.favorite,M(),U(),_()})}),t.querySelectorAll(".st-pw-picker-unlink-one").forEach(A=>{A.addEventListener("click",async O=>{O.stopPropagation();const G=A.getAttribute("data-avatar-id");!G||!y||(await Vt(G,y),_())})}),t.querySelectorAll(".st-pw-picker-preset-pill").forEach(A=>{A.addEventListener("click",async O=>{O.stopPropagation();const G=A.getAttribute("data-avatar-id"),D=A.getAttribute("data-preset-id")||"";G&&await b?.({avatarId:G,presetId:D,autoBind:o})})}),t.querySelectorAll(".st-pw-picker-card").forEach(A=>{A.addEventListener("click",async O=>{if(O.target.closest(".st-pw-fav-btn")||O.target.closest(".st-pw-picker-unlink-one")||O.target.closest(".st-pw-picker-preset-pill"))return;O.stopPropagation();const G=A.getAttribute("data-avatar-id");G&&await b?.({avatarId:G,presetId:"",autoBind:o})})}),t.querySelector(".st-pw-picker-keep-btn")?.addEventListener("click",A=>{A.stopPropagation(),h?.()}),t.querySelector(".st-pw-picker-remove-all-btn")?.addEventListener("click",A=>{A.stopPropagation(),f?.()}),t.querySelector(".st-pw-picker-open-wardrobe-btn")?.addEventListener("click",A=>{A.stopPropagation(),w?.()})}_()}async function be({avatarId:t,presetId:e="",autoBind:a=!1,charName:n="",lockToChatIfEnabled:r=!0}={}){if(t){if(await vt(),a&&n&&await Et(t,n,{skipRefresh:!0}),await pe(t,{allowChatAutoLock:r}),e){const i=at().find(d=>d.avatarId===t);i&&await Se(i,e)}if(r)try{const i=V();typeof s.hostPersonasModule?.lockPersona=="function"?await s.hostPersonasModule.lockPersona("chat"):typeof s.hostPersonasModule?.setPersonaLockState=="function"?await s.hostPersonasModule.setPersonaLockState(!0,"chat"):i.chatMetadata&&typeof i.chatMetadata=="object"&&(i.chatMetadata.persona=t,i.saveMetadataDebounced?.()),i.chatMetadata&&typeof i.chatMetadata=="object"&&!i.chatMetadata.persona&&(i.chatMetadata.persona=t,i.saveMetadataDebounced?.())}catch{}U(),j()}}function he(t){let e=null,a,n=!1;try{e=V().powerUserSettings||globalThis.power_user,e&&e.default_persona&&(a=e.default_persona,n=!0,e.default_persona=null)}catch{}const r=()=>{n&&e&&!e.default_persona&&(e.default_persona=a)};try{const d=(V()?.Popup||s.hostPopupModule?.Popup)?.util?.popups?.find(p=>p?.dlg===t);if(d&&typeof d.complete=="function"){Promise.resolve(d.complete(null)).finally(()=>{setTimeout(r,35)});return}}catch{}const i=t.querySelector(".popup-button-ok");if(i)i.click();else try{t.close?.()}catch{}setTimeout(r,35)}function Es(t){if(!(t instanceof HTMLElement)||t.dataset.stPwTaken==="1"||!K().takeoverChatPersonaSelector)return;const e=t.querySelector(".popup-content"),a=e?.querySelector(".persona-list.avatars_inline");if(!e||!a)return;t.dataset.stPwTaken="1";const n=new Map,r=new Set;if(a.querySelectorAll('.avatar[data-type="persona"][data-pid]').forEach(h=>{const f=String(h.getAttribute("data-pid")||"").trim();f&&(n.set(f,h),h.classList.contains("is_active")&&r.add(f))}),s.pendingNewChatPersonaChoice&&s.pendingNewChatPersonaChoice.confirmed&&s.pendingNewChatPersonaChoice.suppressPopupUntil>Date.now()){const h=s.pendingNewChatPersonaChoice;h.consumedByPopup=!0,s.pendingNewChatPersonaChoice=null,t.style.display="none",t.style.opacity="0",t.style.pointerEvents="none",setTimeout(async()=>{h.autoBind&&h.charName&&await Et(h.avatarId,h.charName,{skipRefresh:!0});const f=n.get(h.avatarId);f?(f.click(),setTimeout(async()=>{if(ot(h.avatarId).lastUsedAt=Date.now(),h.presetId&&!h.appliedFallback){const w=at().find($=>$.avatarId===h.avatarId);w&&await Se(w,h.presetId)}M(),j()},50)):(he(t),h.appliedFallback||setTimeout(async()=>{await be({avatarId:h.avatarId,presetId:h.presetId,autoBind:!1,charName:h.charName,lockToChatIfEnabled:!0})},40))},0);return}const i=It(),d=t.querySelector('.popup-controls .popup-button-custom[data-result="2"]'),p=e.querySelector("h3")?.textContent?.trim()||"";t.classList.add("st-pw-chat-picker-dialog"),Array.from(e.children).forEach(h=>{h instanceof HTMLElement&&(h.style.display="none")});const u=document.createElement("div");u.className="st-pw-chat-picker-host",u.addEventListener("mousedown",h=>h.stopPropagation()),u.addEventListener("touchstart",h=>h.stopPropagation(),{passive:!0}),e.appendChild(u);const b=i?.name?`为「${i.name}」选择聊天 User`:p||"选择聊天 User 人设";Je(u,{title:b,subtitle:n.size>0?`已关联 ${n.size} 套人设，也可切到全部分组任选`:"",currentChar:i,connectedIds:[...n.keys()],highlightedIds:r,hasRemoveAllBtn:!!d,onSelect:async({avatarId:h,presetId:f,autoBind:w})=>{w&&i?.name&&await Et(h,i.name,{skipRefresh:!0});const $=n.get(h);$?($.click(),setTimeout(async()=>{try{if(ot(h).lastUsedAt=Date.now(),f){const y=at().find(S=>S.avatarId===h);y&&await Se(y,f)}M(),j()}catch{}},60)):(he(t),setTimeout(async()=>{await be({avatarId:h,presetId:f,autoBind:!1,charName:i?.name||"",lockToChatIfEnabled:!0})},40))},onKeepCurrent:()=>{he(t)},onRemoveAll:async()=>{if(i?.name){const h=i.name.toLowerCase();for(const f of at())f.meta.boundCharacters.some(w=>w.toLowerCase()===h)&&(f.meta.boundCharacters=f.meta.boundCharacters.filter(w=>w.toLowerCase()!==h));M(),U()}d?d.click():he(t),setTimeout(()=>j(),50)},onOpenWardrobe:()=>{he(t),setTimeout(()=>Jt(),40)}})}function xs(t){if(!(t instanceof HTMLElement)||t.dataset.stPwNewChatEnhanced==="1"||!K().takeoverChatPersonaSelector)return;const e=t.querySelector("#del_chat_checkbox"),a=t.querySelector(".popup-content");if(!e||!a)return;t.dataset.stPwNewChatEnhanced="1",s.pendingNewChatPersonaChoice=null;const n=It();let r=!1,i="",d="",p=!1;const u=document.createElement("div");u.className="st-pw-newchat-inline-box",u.addEventListener("mousedown",h=>h.stopPropagation()),u.addEventListener("touchstart",h=>h.stopPropagation(),{passive:!0}),a.appendChild(u),t.querySelector(".popup-button-ok")?.addEventListener("click",()=>{i&&(s.pendingNewChatPersonaChoice={avatarId:i,presetId:d,autoBind:p,charName:n?.name||"",confirmed:!0,consumedByPopup:!1,appliedFallback:!1,suppressPopupUntil:Date.now()+5e3})},!0),t.querySelector(".popup-button-cancel")?.addEventListener("click",()=>{s.pendingNewChatPersonaChoice=null}),t.addEventListener("cancel",()=>{s.pendingNewChatPersonaChoice=null});function b(){const h=at(),f=h.find(S=>S.isActive)||h[0]||null,w=i&&h.find(S=>S.avatarId===i)||f,$=d&&w?(w.meta?.presets||[]).find(S=>S.id===d):null,y=n?.name?h.filter(S=>S.meta.boundCharacters.some(o=>o.toLowerCase()===n.name.toLowerCase())).length:0;if(t.classList.toggle("st-pw-newchat-expanded-dialog",r),u.innerHTML=`
      <div class="st-pw-newchat-bar ${i?"has-explicit-choice":""}">
        <div class="st-pw-newchat-cur">
          ${w?`<img class="st-pw-newchat-avatar b-loaded loaded" src="${v(w.avatarUrl)}" data-avatar-id="${v(w.avatarId)}" data-fallback-src="${v(Rt(w.avatarId))}" alt="" />`:""}
          <div class="st-pw-newchat-info">
            <div class="st-pw-newchat-label">
              ${i?"已选新档 User：":"新聊天 User："}<strong>${I(w?.name||"默认")}</strong>
              ${$?`<span class="st-pw-tiny-tag">⚡ ${I($.name)}</span>`:""}
            </div>
            <div class="st-pw-newchat-sub">
              ${!i&&y>=2?`该角色绑有 ${y} 套人设（点确定后将弹出人设选择，也可在此提前选定）`:w?.lorebook?`主世界书：${I(w.lorebook)}`:"可点右侧按分组切换新档人设"}
            </div>
          </div>
        </div>
        <button type="button" class="menu_button st-pw-mini-btn st-pw-newchat-toggle-btn">
          <i class="fa-solid fa-id-card-clip"></i> ${r?"收起列表 ▴":"按分组选人设 ▾"}
        </button>
      </div>
      ${r?'<div class="st-pw-newchat-picker-mount"></div>':""}
    `,Wt(u),u.querySelector(".st-pw-newchat-toggle-btn")?.addEventListener("click",S=>{S.stopPropagation(),r=!r,b()}),r){const S=u.querySelector(".st-pw-newchat-picker-mount");Je(S,{currentChar:n,selectedAvatarId:i||f?.avatarId||"",compactEmbed:!0,onSelect:async({avatarId:o,presetId:l,autoBind:c})=>{i=o,d=l||"",p=!!c,r=!1,b()}})}}b()}function Ts(t,e=[]){let a=document.querySelector("#st_pw_chat_picker_modal");a||(a=document.createElement("div"),a.id="st_pw_chat_picker_modal",a.className="st-pw-modal-backdrop",document.body.appendChild(a)),Ht(a),a.classList.remove("st-pw-hidden"),a.innerHTML=`
    <div class="st-pw-wb-dialog st-pw-standalone-picker-dialog" role="dialog" aria-modal="true">
      <div class="st-pw-chat-picker-host"></div>
    </div>
  `;const n=a.querySelector(".st-pw-chat-picker-host");Je(n,{title:t?.name?`为「${t.name}」选择本次聊天 User`:"选择聊天 User 人设",subtitle:e.length>0?`检测到 ${e.length} 套关联人设`:"",currentChar:t,connectedIds:e.map(r=>r.avatarId),onSelect:async({avatarId:r,presetId:i,autoBind:d})=>{a.classList.add("st-pw-hidden"),await be({avatarId:r,presetId:i,autoBind:d,charName:t?.name||"",lockToChatIfEnabled:!0})},onKeepCurrent:()=>{a.classList.add("st-pw-hidden")},onOpenWardrobe:()=>{a.classList.add("st-pw-hidden"),Jt()}})}function Na(t){t instanceof HTMLElement&&t.matches?.("dialog.popup")&&(t.querySelector(".persona-list.avatars_inline")?Es(t):t.querySelector("#del_chat_checkbox")&&xs(t))}function Ps(){if(s.popupObserver||typeof MutationObserver!="function"||!document.body)return;try{document.querySelectorAll("dialog.popup").forEach(e=>Na(e))}catch{}const t=new MutationObserver(e=>{for(const a of e)for(const n of a.addedNodes||[])n instanceof HTMLElement&&Na(n)});try{t.observe(document.body,{childList:!0}),s.popupObserver=t,s.disposers.push(()=>{t.disconnect(),s.popupObserver=null})}catch{}}function qs(){Ft(),j();const t=K();if(s.pendingNewChatPersonaChoice&&s.pendingNewChatPersonaChoice.confirmed&&s.pendingNewChatPersonaChoice.suppressPopupUntil>Date.now()){const e=s.pendingNewChatPersonaChoice;setTimeout(async()=>{e.consumedByPopup||e.appliedFallback||(e.appliedFallback=!0,await be({avatarId:e.avatarId,presetId:e.presetId,autoBind:e.autoBind,charName:e.charName,lockToChatIfEnabled:!0}))},320);return}try{const e=It();if(!e?.name)return;const a=at().filter(n=>n.meta.boundCharacters.some(r=>r.toLowerCase()===e.name.toLowerCase()));if(typeof s.hostPersonasModule?.setCharacterDedicatedPersonaEntries=="function"&&a.length>=1){const n=V();if(a.length>=2&&e.avatar){const p=(n.characters||[]).find(u=>u?.avatar===e.avatar);p&&le(p).length>0&&s.hostPersonasModule.setCharacterDedicatedPersonaEntries(e.avatar,[],{restoreRemovedToGlobal:!0}).catch(()=>{})}const r=(Array.isArray(n.chat)?n.chat:[]).some(p=>p?.is_user),i=!!n.chatMetadata?.persona,d=`${e.avatar||e.name}::${n.chatId||""}`;if(!r&&!i&&s.lastLukerPromptedChatKey!==d){if(a.length>=2&&t.takeoverChatPersonaSelector){s.lastLukerPromptedChatKey=d,setTimeout(()=>{document.querySelector("dialog.st-pw-chat-picker-dialog[open]")||Ts(e,a)},90);return}if(a.length===1&&t.autoSwitchOnCharacterChat){s.lastLukerPromptedChatKey=d,setTimeout(()=>{be({avatarId:a[0].avatarId,charName:e.name,lockToChatIfEnabled:!0})},90);return}}}if(!t.autoSwitchOnCharacterChat)return;if(a.length>0&&!a.some(n=>n.isActive)){const n=a.map(r=>r.name).join(" / ");globalThis.toastr?.info?.(`当前角色「${e.name}」组内有 ${a.length} 套人设：${n}`)}}catch{}}function Ms(){try{const t=V(),{SlashCommandParser:e,SlashCommand:a,SlashCommandArgument:n,ARGUMENT_TYPE:r}=t;if(!e?.addCommandObject||!a?.fromProps||e.commands?.pwardrobe)return;e.addCommandObject(a.fromProps({name:"pwardrobe",aliases:["userwardrobe"],callback:async(i,d)=>{const p=String(d??"").trim();if(!p)return Jt(),"";const u=at().find(b=>b.name.toLowerCase()===p.toLowerCase()||b.avatarId.toLowerCase()===p.toLowerCase());return u?(await pe(u.avatarId),u.name):(Jt(),"")},unnamedArgumentList:n?.fromProps?[n.fromProps({description:"User 名字（留空打开管理面板）",typeList:r?.STRING?[r.STRING]:["string"],isRequired:!1})]:[],helpString:"<div>打开 User 人设管理，或直接按名字切换当前 User。</div>"}))}catch(t){console.warn(`[${Z}] 注册斜杠命令跳过:`,t)}}async function Ua(t){const e=String(t||"").trim();if(!e)return;const a=[`User Avatars/${encodeURIComponent(e)}`];try{const n=V();typeof n.getThumbnailUrl=="function"&&!s.personaThumbnailUnsupported&&a.push(n.getThumbnailUrl("persona",e))}catch{}await Promise.all(a.map(n=>fetch(n,{cache:"reload"}).catch(()=>{})))}function Ns(){const t="__TAURITAVERN_HANDLE_BACK__";if(globalThis[t]?._stPwWrapped||!xe()&&typeof globalThis[t]!="function")return;const e=typeof globalThis[t]=="function"?globalThis[t]:null,a=()=>oa()?e?!!e():!1:ka()?!0:e?!!e():!1;a._stPwWrapped=!0,a._stPwPrev=e,globalThis[t]=a,s.disposers.push(()=>{globalThis[t]===a&&(e?globalThis[t]=e:delete globalThis[t])})}async function ja(){try{const t=V(),e=typeof t.getRequestHeaders=="function"?t.getRequestHeaders():{},a=await fetch("/api/extensions/discover",{method:"GET",headers:e});if(!a.ok)return{found:!1,isGlobal:!1};const n=await a.json();if(!Array.isArray(n))return{found:!1,isGlobal:!1};const r=n.find(i=>i?.name===sa||String(i?.name||"").endsWith(`/${Z}`));return{found:!!r,isGlobal:r?.type==="global"}}catch{return{found:!1,isGlobal:!1}}}async function Us({manual:t=!1}={}){if(s.isCheckingUpdate||s.isUpdatingExtension)return!1;if(!t){if(!K().autoCheckUpdate)return!1;try{globalThis.sessionStorage?.getItem(Zt)==="1"&&(s.updateAvailable=!0,U(),j());const n=Number(globalThis.sessionStorage?.getItem(Ie)||0);if(n>0&&Date.now()-n<Ya)return s.updateAvailable}catch{}}s.isCheckingUpdate=!0,t&&(U(),j());const e=typeof AbortController<"u"?new AbortController:null,a=e?setTimeout(()=>e.abort(),12e3):null;try{const n=await ja();s.updateScopeGlobal=n.isGlobal;const r=V(),i=typeof r.getRequestHeaders=="function"?r.getRequestHeaders():{"Content-Type":"application/json"},d=await fetch("/api/extensions/version",{method:"POST",headers:i,body:JSON.stringify({extensionName:Z,global:n.isGlobal}),...e?{signal:e.signal}:{}});if(!d.ok)return t&&globalThis.toastr?.warning?.("无法连接更新检查接口，请确认酒馆网络通畅或在扩展管理中查看"),!1;const p=await d.json();try{globalThis.sessionStorage?.setItem(Ie,String(Date.now()))}catch{}if(!p?.remoteUrl){s.updateAvailable=!1;try{globalThis.sessionStorage?.removeItem(Zt)}catch{}return t&&globalThis.toastr?.info?.("当前为本地文件夹拷贝安装（未绑定 Git 仓库），如需在线一键更新建议通过仓库链接安装"),!1}if(p.isUpToDate===!1){s.updateAvailable=!0,t&&(s.updateDismissedThisSession=!1);try{globalThis.sessionStorage?.setItem(Zt,"1")}catch{}return(t||!s.hasShownAutoUpdateToast)&&(s.hasShownAutoUpdateToast=!0,globalThis.toastr?.info?.("检测到新版本可更新！打开人设栏点顶部「一键更新」即可直接升级。","User 人设管理 · 发现新版本 ✨",{timeOut:8500,onclick:()=>{Jt()}})),!0}s.updateAvailable=!1;try{globalThis.sessionStorage?.removeItem(Zt)}catch{}if(t){const u=p.currentCommitHash?` · ${String(p.currentCommitHash).slice(0,7)}`:"";globalThis.toastr?.success?.(`当前已是最新版本 (v${Ka}${u})`)}return!1}catch{return t&&globalThis.toastr?.warning?.("检查更新超时，请稍后再试或前往扩展管理手动更新"),!1}finally{a&&clearTimeout(a),s.isCheckingUpdate=!1,U(),j()}}async function js(){if(s.isUpdatingExtension)return!1;s.isUpdatingExtension=!0,U(),j();try{const t=await ja(),e=V(),a=typeof e.getRequestHeaders=="function"?e.getRequestHeaders():{"Content-Type":"application/json"},n=await fetch("/api/extensions/update",{method:"POST",headers:a,body:JSON.stringify({extensionName:Z,global:t.isGlobal})});if(!n.ok){const r=await n.text().catch(()=>"");return globalThis.toastr?.error?.(`自动更新未完成：${r||n.statusText}（可前往酒馆扩展管理中手动更新）`),!1}s.updateAvailable=!1,s.updateDismissedThisSession=!1;try{globalThis.sessionStorage?.removeItem(Zt),globalThis.sessionStorage?.setItem(Ie,String(Date.now()))}catch{}return await Promise.all(["index.js","style.css","manifest.json"].map(r=>fetch(`/scripts/extensions/${sa}/${r}`,{cache:"reload"}).catch(()=>{}))),s.isUpdatingExtension=!1,U(),j(),await St("更新已完成 ✨","User 人设管理已拉取最新版本并刷新缓存！现在立即重新加载页面使新功能生效吗？")?(M(),location.reload()):globalThis.toastr?.success?.("更新已完成，下次刷新页面后生效"),!0}catch(t){return globalThis.toastr?.error?.(`更新失败：${t?.message||t}`),!1}finally{s.isUpdatingExtension&&(s.isUpdatingExtension=!1,U(),j())}}async function Ra(){if(s.initialized)return;s.initialized=!0,la(),await na(),await vt(),await ft(),K(),oe(),ie(),Ms(),cs(),Ps(),Ft(),j(),re(450),s.updateCheckTimerId&&clearTimeout(s.updateCheckTimerId),s.updateCheckTimerId=setTimeout(()=>{s.updateCheckTimerId=null},3200);const t=d=>{if(s.lastUserInteractionAt=Date.now(),d.key==="Escape"){if(oa())return;ka()&&d.stopPropagation()}};document.addEventListener("keydown",t),s.disposers.push(()=>document.removeEventListener("keydown",t));const e=()=>{s.lastUserInteractionAt=Date.now()};document.addEventListener("mousedown",e,{passive:!0}),document.addEventListener("touchstart",e,{passive:!0}),s.disposers.push(()=>{document.removeEventListener("mousedown",e),document.removeEventListener("touchstart",e)});const a=setInterval(()=>{try{if(document.hidden||Date.now()-s.lastUserInteractionAt>12e4)return;const d=V(),p=dt();if(!p)return;let u="",b="";if(d.groupId){const w=(Array.isArray(d.groups)?d.groups:[]).find($=>String($?.id)===String(d.groupId));if(!w)return;u=String(w.avatar_url||`group:${w.id}`).trim(),b=String(w.chat_id||d.chatId||(typeof d.getCurrentChatId=="function"?d.getCurrentChatId():"")||"active_group_chat").replace(/\.jsonl$/i,"").trim()}else{const w=d.characterId;if(w==null||Number(w)<0)return;const $=d.characters?.[w];if(!$?.avatar)return;u=String($.avatar).trim(),b=String($.chat||d.chatId||(typeof d.getCurrentChatId=="function"?d.getCurrentChatId():"")||"active_chat").replace(/\.jsonl$/i,"").trim()}if(!u||!b)return;const h=ot(p),f=`${u}::${b}`;h.usageStats.chats[f]?(h.usageStats.chats[f].durationMs=(Number(h.usageStats.chats[f].durationMs)||0)+15e3,h.usageStats.chats[f].lastActive=Date.now()):h.usageStats.extraLiveMs=(Number(h.usageStats.extraLiveMs)||0)+15e3,s.lastUsageDirty=!0}catch{}},15e3);s.disposers.push(()=>clearInterval(a));const n=()=>{document.hidden&&s.lastUsageDirty&&(s.lastUsageDirty=!1,M())};document.addEventListener("visibilitychange",n),s.disposers.push(()=>document.removeEventListener("visibilitychange",n));const r=d=>{const p=d.target;if(!(p instanceof HTMLInputElement)||p.id!=="avatar_upload_file"||!p.files||p.files.length===0)return;const u=document.querySelector("#avatar_upload_overwrite")?.value?.trim()||dt();for(const b of[700,2e3,4200])setTimeout(async()=>{const h=Date.now();u&&(s.avatarCacheBust.set(u,h),await Ua(u));const f=dt();f&&(s.avatarCacheBust.set(f,h),f!==u&&await Ua(f)),await ft(),U(),j()},b)};document.addEventListener("change",r,!0),s.disposers.push(()=>document.removeEventListener("change",r,!0));const i=document.querySelector("#persona-management-button > .drawer-toggle");if(i){const d=p=>{p?.target&&document.querySelector("#PersonaManagement")?.contains(p.target)||setTimeout(()=>{Ct(),re(120)},30)};i.addEventListener("click",d),s.disposers.push(()=>i.removeEventListener("click",d))}try{const d=V(),{eventSource:p}=d,u=d.eventTypes||d.event_types;if(p&&u){const b=(w,$)=>{w&&(p.on(w,$),s.disposers.push(()=>p.removeListener?.(w,$)))},h=async()=>{await na(),await vt(),Ns(),await ft(),oe(),ie(),U(),Ft(),j(),re(350)},f=()=>{s.lastUserInteractionAt=Date.now(),s.lastUsageDirty&&(s.lastUsageDirty=!1,M()),Ft(),j()};b(u.APP_READY,h),b(u.SETTINGS_LOADED_AFTER,h),b(u.EXTENSION_SETTINGS_LOADED,h),b(u.CHAT_LOADED,()=>{Ft(),j(),re(300)}),b(u.CHAT_CHANGED,()=>{s.lastUsageDirty&&(s.lastUsageDirty=!1,M()),qs(),re(300)}),b(u.MESSAGE_SENT,f),b(u.MESSAGE_RECEIVED,f),b(u.GENERATION_ENDED,f),b(u.SETTINGS_UPDATED,j),b(u.WORLDINFO_UPDATED,()=>{s.worldbookCache.clear(),j()}),b(u.PERSONA_CHANGED,()=>{Ft(),j()}),b(u.PERSONA_CREATED,async()=>{await ft(),U(),j()}),b(u.PERSONA_UPDATED,()=>{U(),j()}),b(u.PERSONA_RENAMED,()=>{U(),j()}),b(u.PERSONA_DELETED,async()=>{await ft(),U(),j()})}}catch(d){console.warn(`[${Z}] 事件订阅警告:`,d)}}async function Rs(){await Ra()}async function Os(){for(s.updateCheckTimerId&&(clearTimeout(s.updateCheckTimerId),s.updateCheckTimerId=null),s.harvestTimerId&&(clearTimeout(s.harvestTimerId),s.harvestTimerId=null),s.autoStatsScanTimerId&&(clearTimeout(s.autoStatsScanTimerId),s.autoStatsScanTimerId=null),s.avatarCacheSaveTimer&&(clearTimeout(s.avatarCacheSaveTimer),s.avatarCacheSaveTimer=null);s.disposers.length;){const t=s.disposers.pop();try{t?.()}catch{}}Kt(),ts(),document.querySelector("#PersonaManagement")?.classList.remove("st-pw-harvesting-drawer"),ve(document.querySelector("#PersonaManagement .persona_management_left_column")),document.querySelector("#st_pw_inline_left_panel")?.remove(),document.querySelector("#st_pw_group_member_modal")?.remove(),document.querySelector("#st_pw_chat_picker_modal")?.remove(),document.querySelector("#stm_pw_wardrobe_modal")?.remove(),document.querySelector("#st_pw_wb_inspector_modal")?.remove(),document.querySelector("#st_pw_preview_modal")?.remove(),document.querySelector("#st_pw_native_persona_helper")?.remove(),document.querySelector("#st_pw_topbar_btn")?.remove(),document.querySelector("#st_pw_wand_btn")?.remove(),document.querySelector("#st_persona_wardrobe_settings")?.remove(),document.querySelector("#st_pw_share_pack_file_input")?.remove(),s.worldbookCache.clear(),s.initialized=!1}async function Ws(){s.worldbookCache.clear()}async function Ke({backgroundHooks:t=!1}={}){s.initialized||(t?await Ra():(la(),await vt(),await ft(),K(),oe()))}async function Ds(t,e={}){if(await Ke({backgroundHooks:!1}),!t.isConnected)return;s.inlineOptions=e;const{initialAvatarId:a}=e;s.wardrobeDetailPage=!!a,s.wardrobeReorderParent=null,s.wardrobeListScrollers=[],s.wardrobeExpandedBlocks=new Set;const n=at(),r=dt();a?s.selectedAvatarId=a:(!s.selectedAvatarId||!n.some(d=>d.avatarId===s.selectedAvatarId))&&(s.selectedAvatarId=r||n[0]?.avatarId||null);let i=document.querySelector("#stm_pw_wardrobe_modal");i||(i=document.createElement("div"),i.id="stm_pw_wardrobe_modal"),i.className="st-pw-modal-backdrop stm-embedded-wardrobe",i.parentElement!==t&&(t.innerHTML="",t.appendChild(i)),Ht(i),Wt(i),i.classList.remove("st-pw-hidden"),U(),At({force:!0})}function Fs(){s.editorResizeObserver?.disconnect(),s.editorResizeObserver=null,s.inlineOptions=null,s.wardrobeListScrollers=[],s.wardrobeDraft=null;const t=document.querySelector("#stm_pw_wardrobe_modal");t&&t.classList.contains("stm-embedded-wardrobe")&&(t.classList.add("st-pw-hidden"),t.remove())}async function Hs(t=null){await Ke({backgroundHooks:!1}),s.inlineOptions=null;const e=document.querySelector("#stm_pw_wardrobe_modal");e&&e.classList.contains("stm-embedded-wardrobe")&&(e.classList.remove("stm-embedded-wardrobe"),document.body.appendChild(e)),Ae(t)}async function Bs(t,e,a,n){typeof globalThis.PersonaWardrobe_interceptGeneration=="function"&&await globalThis.PersonaWardrobe_interceptGeneration(t,e,a,n)}export{ze as clonePersonaVariant,Ke as ensureBundledWardrobeInitialized,Ge as exportPersonaSharePack,_a as importPersonaSharePackData,Ds as mountInlineWardrobe,Rs as onActivate,Ws as onClean,Os as onDisable,Hs as openStandaloneWardrobeModal,Bs as runBundledWardrobeInterceptor,Fs as unmountInlineWardrobe};
