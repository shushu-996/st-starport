import{c as ps,e as us}from"./chunk-batchArchive-viXd5y_3.js";import{g5 as ua,g6 as ms,g7 as bs,g8 as hs,t as Bt,g9 as ws,a8 as fs,ga as ma,gb as gs,gc as ba,gd as Qt,aA as vs,ge as ha,gf as ys,gg as $s}from"./chunk-index-s3WNGjBH.js";import{p as _s}from"./chunk-personaPack-ZEijYjIQ.js";function wa(t,e=[]){const a=new Set(t);return[...e.filter(s=>a.delete(s)),...a]}function Ss(t,e,a,s,o=""){if(e===a)return t;const r=p=>p.split("/")[0];if(o){const p=t.filter(b=>b!==o&&r(b)===o);if(!p.includes(e)||!p.includes(a))return t;const h=p.filter(b=>b!==e);h.splice(h.indexOf(a)+Number(s),0,e);let u=0;return t.map(b=>b!==o&&r(b)===o?h[u++]:b)}const i=new Map;for(const p of t){const h=r(p);i.has(h)||i.set(h,[]),i.get(h).push(p)}if(!i.has(e)||!i.has(a))return t;const c=[...i.keys()].filter(p=>p!==e);return c.splice(c.indexOf(a)+Number(s),0,e),c.flatMap(p=>i.get(p))}function ks(t){const e=t.slice(0,4096).replace(/<!--[^]*?(?:-->|$)|<(script|style)\b[^>]*>[^]*?(?:<\/\1\s*>|$)/gi," ").replace(/<\/?[\p{L}_][^<>]*>/gu," ").replace(/!?\[([^\]\n]*)\]\([^()\n]*\)/g,"$1").replace(/^[\t ]*(?:#{1,6}|[-*>])\s+|\*\*|__|~~|`/gm,"").replace(/\s+/g," ").trim(),a=Array.from(e);return a.length>64?a.slice(0,64).join("")+"…":e}const Re=12*1024**2,fa=64*1024**2,As=["image/png","image/jpeg","image/webp","image/gif"];function ga(t){const e=(a,s=0)=>a.every((o,r)=>t[s+r]===o);if(e([137,80,78,71,13,10,26,10]))return"image/png";if(e([255,216,255]))return"image/jpeg";if(e([71,73,70,56])&&(t[4]===55||t[4]===57)&&t[5]===97)return"image/gif";if(e([82,73,70,70])&&e([87,69,66,80],8))return"image/webp"}const va=t=>({name:typeof t.name=="string"&&t.name?t.name.slice(0,300):"头像",...t.original===!0?{original:!0}:{},...typeof t.sourceHash=="string"?{sourceHash:t.sourceHash.slice(0,512)}:{}}),ya=t=>({enabled:t.enabled===!0,interval:bs(typeof t.interval=="number"?t.interval:1),mode:t.mode==="random"?"random":"ordered"});function Cs(t=fetch){const e=[],a=new Map;let s=0;return{assets:e,async add(o){if(!o.images.length)return;const r=[];for(const i of o.images){const c=ua(i.path);if(!c)throw new Error("轮换池中有无法读取的图片地址");let p=a.get(c);if(p===void 0){const h=await t(c,{mode:"same-origin",redirect:"error"});if(!h.ok)throw new Error(`读不到轮换图片「${i.name}」`);const u=await h.blob();if(u.size>Re)throw new Error(`轮换图片「${i.name}」超过 12 MB`);const b=new Uint8Array(await u.arrayBuffer()),w=ga(b);if(!w)throw new Error(`轮换图片「${i.name}」不是支持的图片格式`);if(s+=Math.ceil(b.length/3)*4,s>fa)throw new Error("轮换图片打包后超过 64 MB，请分批导出");p=e.push(`data:${w};base64,${ms(b)}`)-1,a.set(c,p)}r.push({asset:p,...va({...i})})}return{...ya(o),images:r}}}}function Es(t){if(typeof t!="string"||t.length>Re*4/3+80)return;const e=t.indexOf(","),a=As.find(o=>t.slice(0,e)===`data:${o};base64`);if(!a)return;const s=t.slice(e+1);if(!(!s||s.length%4!==0||/[^A-Za-z0-9+/=]/.test(s)))try{const o=atob(s);if(o.length>Re)return;const r=Uint8Array.from(o,i=>i.charCodeAt(0));return ga(r)!==a?void 0:new File([r],"头像",{type:a})}catch{return}}function Ls(t,e){const a=new Map;let s=0;async function o(r){const i=Array.isArray(t)?t[r]:null;if(typeof i!="string"||s+i.length>fa)return;s+=i.length;const c=Es(i);if(c)try{return ua((await e(c)).path)}catch{return}}return async r=>{if(!r||typeof r!="object")return{skipped:0};const i=r;if(!Array.isArray(i.images))return{skipped:0};const c=[];for(const h of i.images){if(!h||typeof h!="object"||!Number.isSafeInteger(h.asset)||h.asset<0)continue;a.has(h.asset)||a.set(h.asset,o(h.asset));const u=await a.get(h.asset);u&&c.push({path:u,...va(h)})}const p=i.images.length-c.length;return c.length?{rotation:{...ya(i),images:c},skipped:p}:{skipped:p}}}const tt="st-persona-wardrobe",$a="third-party/st-persona-wardrobe",Is="1.8.0",xs=900*1e3,De="st_pw_last_update_check_ts",le="st_pw_update_available_cache",Ts=new Set(["现代都市","西幻奇幻","赛博科幻","古风仙侠","无限流/规则","古风","现代","西幻","科幻","无限流"]),_a=Object.freeze({enabled:!0,enhanceNativePersonaPanel:!0,takeoverChatPersonaSelector:!0,showTopbarButton:!1,showWandButton:!0,autoSwitchOnCharacterChat:!0,autoGroupSameName:!1,excludedAutoSameNames:[],autoCheckUpdate:!0,scanDepth:5,sortBy:"default",viewMode:"standard",collapsedSections:[],collapsedRightBlocks:[],groups:[],profiles:{},avatarUrlCache:{}}),We=6,n={initialized:!1,disposers:[],activeFilter:"all",collapsedSections:new Set,hydratedCollapsedFromSettings:!1,expandedBoundCharsForAvatar:new Set,popupObserver:null,pendingNewChatPersonaChoice:null,lastLukerPromptedChatKey:"",batchAssignTarget:null,searchQuery:"",selectedAvatarId:null,multiSelectMode:!1,multiSelectedIds:new Set,lastMultiClickedAvatarId:"",expandedTraitIdx:null,showStatsDetail:!1,isScanningHistory:!1,scanProgressText:"",wardrobeScanProgress:null,hasCompletedAutoStatsScan:!1,autoStatsScanTimerId:null,cachedHostCharacters:[],lastUserInteractionAt:Date.now(),useRawNativeLeftList:!1,diskAvatarSet:null,diskAvatarFetched:!1,personaThumbnailUnsupported:!1,avatarCacheBust:new Map,resolvedExternalAvatars:new Map,whitePlaceholderIds:new Set,isHarvestingAvatars:!1,hasCompletedFullHarvestThisSession:!1,harvestTimerId:null,avatarCacheSaveTimer:null,_probeCanvas:null,lastLeftRenderedHtml:"",lastRightRenderedHtml:"",lastModalRenderedHtml:"",inlineOptions:null,wardrobeDrafts:new Map,savedInlineListScrollTop:0,desktopSidebarWidth:0,editorResizeObserver:null,savedModalListScrollTop:0,savedModalDetailScrollTop:0,lastUsageDirty:!1,lastExcludedOrphanCount:0,lastMergedDuplicateCount:0,worldbookCache:new Map,lastPromptInjectedSummary:[],minimizedReturnPill:null,updateAvailable:!1,updateDismissedThisSession:!1,updateScopeGlobal:!1,isCheckingUpdate:!1,isUpdatingExtension:!1,updateCheckTimerId:null,hasShownAutoUpdateToast:!1,hostPersonasModule:null,hostWorldInfoModule:null,hostPopupModule:null};function qs(){return!!(globalThis.__TAURITAVERN__||globalThis.__TAURITAVERN_MAIN_READY__||globalThis.__TAURI_RUNNING__||globalThis.__TAURI__)}async function Sa(){const t=globalThis.__TAURITAVERN__?.ready??globalThis.__TAURITAVERN_MAIN_READY__;if(t&&typeof t.then=="function")try{await Promise.race([t,new Promise(e=>setTimeout(e,8e3))])}catch(e){console.warn(`[${tt}] 等待 TauriTavern 就绪返回告警:`,e)}}function D(){n.lastLeftRenderedHtml="",n.lastRightRenderedHtml="",n.lastModalRenderedHtml=""}async function gt(){try{const t=Q(),e=typeof t.getRequestHeaders=="function"?{...t.getRequestHeaders({omitContentType:!0})}:{};delete e["Content-Type"],delete e["content-type"];const a=await fetch("/api/avatars/get",{method:"POST",headers:e});if(a.ok){const s=await a.json();if(Array.isArray(s))return n.diskAvatarSet=new Set(s.map(o=>String(o||"").trim()).filter(Boolean)),n.diskAvatarFetched=!0,n.diskAvatarSet}}catch(t){console.warn(`[${tt}] 读取 /api/avatars/get 跳过:`,t)}return n.diskAvatarSet}function Q(){const t=globalThis.SillyTavern?.getContext?.();if(!t)throw new Error(`[${tt}] SillyTavern.getContext() 不可用`);return t}async function vt(){if(!n.hostPersonasModule)try{n.hostPersonasModule=await import("/scripts/personas.js")}catch{try{n.hostPersonasModule=await import("/scripts/personas.js")}catch{}}if(!n.hostWorldInfoModule)try{n.hostWorldInfoModule=await import("/scripts/world-info.js")}catch{try{n.hostWorldInfoModule=await import("/scripts/world-info.js")}catch{}}if(!n.hostPopupModule)try{n.hostPopupModule=await import("/scripts/popup.js")}catch{try{n.hostPopupModule=await import("/scripts/popup.js")}catch{}}}function q(t){const e=globalThis.SillyTavern?.libs?.DOMPurify;return e?.sanitize?e.sanitize(String(t??"")):String(t??"").replaceAll("&","&amp;").replaceAll("<","&lt;").replaceAll(">","&gt;").replaceAll('"',"&quot;").replaceAll("'","&#39;")}function g(t){return String(t??"").replaceAll("&","&amp;").replaceAll('"',"&quot;").replaceAll("'","&#39;").replaceAll("<","&lt;").replaceAll(">","&gt;")}function ka(){if(document.querySelector("dialog[open]:not([closing])"))return!0;const t=document.querySelector("#dialogue_popup");return!!(t&&Ba(t))}function ce(t,e="",{subtitle:a="",placeholder:s=""}={}){return fs(t,String(e??""),"确定",{subtitle:a,placeholder:s,trim:!1})}function _t(t,e=""){return vs(t,e,"确定")}function Z(){const t=Q();t.extensionSettings[tt]||(t.extensionSettings[tt]=structuredClone(_a));const e=t.extensionSettings[tt];for(const[a,s]of Object.entries(_a))(!Object.hasOwn(e,a)||e[a]===void 0)&&(e[a]=structuredClone(s));if(Array.isArray(e.groups)||(e.groups=[]),Array.isArray(e.excludedAutoSameNames)||(e.excludedAutoSameNames=[]),e.autoGroupSameName=!!e.autoGroupSameName,Array.isArray(e.collapsedSections)||(e.collapsedSections=[]),Array.isArray(e.collapsedRightBlocks)||(e.collapsedRightBlocks=[]),["default","recent","duration","chats","fav","name"].includes(e.sortBy)||(e.sortBy="default"),["standard","compact","grid"].includes(e.viewMode)||(e.viewMode="standard"),n.hydratedCollapsedFromSettings||(n.collapsedSections=new Set(e.collapsedSections.map(a=>String(a||"").trim()).filter(Boolean)),n.hydratedCollapsedFromSettings=!0),(!e.profiles||typeof e.profiles!="object")&&(e.profiles={}),!e.avatarUrlCache||typeof e.avatarUrlCache!="object")e.avatarUrlCache={};else for(const[a,s]of Object.entries(e.avatarUrlCache))ht(s)&&delete e.avatarUrlCache[a];if(!e._cleanedLegacyPresetGroups){const a=new Set(Object.values(e.profiles).flatMap(s=>Array.isArray(s?.groups)?s.groups:[s?.group]).map(s=>String(s||"").trim()).filter(Boolean));e.groups=e.groups.filter(s=>!Ts.has(s)||a.has(s)),e._cleanedLegacyPresetGroups=!0}return e._migratedHideRedundantTopbar||(e.showTopbarButton=!1,e._migratedHideRedundantTopbar=!0),e._defaultCollapsedOtherCharsArchive||(e.collapsedSections.includes("other_chars_archive")||e.collapsedSections.push("other_chars_archive"),n.collapsedSections.add("other_chars_archive"),e._defaultCollapsedOtherCharsArchive=!0),e}function R(){try{Q().saveSettingsDebounced?.()}catch(t){console.warn(`[${tt}] saveSettingsDebounced 失败:`,t)}}const Ps=["--st-pw-base-tint","--st-pw-chat-tint","--st-pw-text","--st-pw-em","--st-pw-accent","--st-pw-dialog-bg","--st-pw-card-bg","--st-pw-card-inner-bg","--st-pw-header-bg","--st-pw-parent-header-bg","--st-pw-subfolder-bg","--st-pw-input-bg","--st-pw-pill-bg","--st-pw-pill-active-bg","--st-pw-btn-bg","--st-pw-hover-bg","--st-pw-selected-bg","--st-pw-badge-bg","--st-pw-border","--st-pw-border-subtle","--st-pw-border-strong","--st-pw-shadow"];function Aa(t){const e=String(t||"").trim();if(!e||e==="transparent"||e==="none")return null;const a=e.match(/^rgba?\(\s*([\d.]+)\s*[, ]\s*([\d.]+)\s*[, ]\s*([\d.]+)(?:\s*[,/]\s*([\d.]+%?))?\s*\)$/i);if(a){const o=Math.max(0,Math.min(255,Math.round(Number(a[1])||0))),r=Math.max(0,Math.min(255,Math.round(Number(a[2])||0))),i=Math.max(0,Math.min(255,Math.round(Number(a[3])||0)));let c=1;if(a[4]!==void 0){const p=String(a[4]).trim();c=p.endsWith("%")?parseFloat(p)/100:parseFloat(p),Number.isNaN(c)&&(c=1)}return{r:o,g:r,b:i,a:Math.max(0,Math.min(1,c))}}const s=e.match(/^#([0-9a-f]{3,8})$/i);if(s){const o=s[1];if(o.length===3||o.length===4){const r=parseInt(o[0]+o[0],16),i=parseInt(o[1]+o[1],16),c=parseInt(o[2]+o[2],16),p=o.length===4?parseInt(o[3]+o[3],16)/255:1;return{r,g:i,b:c,a:p}}if(o.length===6||o.length===8){const r=parseInt(o.slice(0,2),16),i=parseInt(o.slice(2,4),16),c=parseInt(o.slice(4,6),16),p=o.length===8?parseInt(o.slice(6,8),16)/255:1;return{r,g:i,b:c,a:p}}}return null}function de(t){if(!t)return .15;const e=a=>{const s=a/255;return s<=.03928?s/12.92:Math.pow((s+.055)/1.055,2.4)};return .2126*e(t.r)+.7152*e(t.g)+.0722*e(t.b)}function G(t,e,a=.5,s=1){const o=Math.max(0,Math.min(1,a)),r=1-o,i=Math.round(t.r*o+e.r*r),c=Math.round(t.g*o+e.g*r),p=Math.round(t.b*o+e.b*r);return s>=.999?`rgb(${i}, ${c}, ${p})`:`rgba(${i}, ${c}, ${p}, ${Number(s.toFixed(3))})`}function Ae(){try{let t=function(l,d,m){const $=`${d}|${Object.values(m).join("|")}`;if($!==k){k=$,l.getAttribute("data-st-pw-theme")!==d&&l.setAttribute("data-st-pw-theme",d);for(const[T,P]of Object.entries(m))l.style.getPropertyValue(T)!==P&&l.style.setProperty(T,P)}};const e=document.documentElement;if(!e)return;const a=getComputedStyle(e),s=document.body?getComputedStyle(document.body):a,o=document.querySelector("#PersonaManagement")||document.querySelector(".drawer-content")||document.body,r=o?getComputedStyle(o):s;let i=null;try{i=Q()?.powerUserSettings||globalThis.power_user||null}catch{i=globalThis.power_user||null}const c=(...l)=>{for(const d of l){const m=Aa(d);if(m&&m.a>.04)return m}return null},p=c(a.getPropertyValue("--SmartThemeBlurTintColor"),i?.blur_tint_color,r?.backgroundColor,a.getPropertyValue("--SmartThemeChatTintColor"),i?.chat_tint_color,s?.backgroundColor)||{r:28,g:30,b:38,a:.95},h=c(a.getPropertyValue("--SmartThemeChatTintColor"),i?.chat_tint_color,p)||p,u=c(a.getPropertyValue("--SmartThemeBodyColor"),i?.main_text_color,r?.color,s?.color)||{r:230,g:233,b:240,a:1},b=c(a.getPropertyValue("--SmartThemeEmColor"),i?.italics_text_color,u)||u,w=c(a.getPropertyValue("--SmartThemeQuoteColor"),i?.quote_text_color,a.getPropertyValue("--SmartThemeUnderlinedColor"),i?.underlined_text_color,a.getPropertyValue("--SmartThemeEmColor"),i?.italics_text_color)||{r:96,g:165,b:250,a:1},v=de(p),f=de(h),C=de(u),y=v>.48||f>.52||C<.36,A=document.querySelector("#PersonaManagement select.text_pole:not(.st-pw-sort-select)")||document.querySelector("#persona_connections_filter")||document.querySelector("select.text_pole"),E=A?Aa(getComputedStyle(A).backgroundColor):null,S={r:255,g:255,b:255},L={r:30,g:41,b:59},_=w;let k="";if(y){const l=v>.42?p:{r:236,g:240,b:246},d=f>.45?h:l,m=de(_)>.85?{r:Math.max(55,Math.min(165,l.r-75)),g:Math.max(70,Math.min(175,l.g-65)),b:Math.max(95,Math.min(195,l.b-45))}:_,$=E&&E.a>.15&&de(E)>.55?G(E,S,.7,.94):G(S,d,.88,.94);t(e,"light",{"--st-pw-base-tint":G(l,S,.78,.96),"--st-pw-chat-tint":G(d,S,.82,.95),"--st-pw-text":G(u,L,.85,1),"--st-pw-em":G(b,m,.7,1),"--st-pw-accent":G(m,L,.88,1),"--st-pw-dialog-bg":G(l,S,.65,.97),"--st-pw-card-bg":G(S,l,.72,.86),"--st-pw-card-inner-bg":G(S,d,.82,.88),"--st-pw-header-bg":G(S,m,.84,.88),"--st-pw-parent-header-bg":G(S,m,.77,.92),"--st-pw-subfolder-bg":G(S,l,.8,.88),"--st-pw-input-bg":$,"--st-pw-pill-bg":G(S,m,.89,.88),"--st-pw-pill-active-bg":G(S,m,.73,.96),"--st-pw-btn-bg":G(S,l,.78,.9),"--st-pw-hover-bg":G(S,m,.82,.92),"--st-pw-selected-bg":G(S,m,.76,.95),"--st-pw-badge-bg":G(S,m,.83,.85),"--st-pw-border":G(m,u,.62,.25),"--st-pw-border-subtle":G(m,u,.55,.16),"--st-pw-border-strong":G(m,u,.75,.52),"--st-pw-shadow":"0 10px 30px rgba(15, 23, 42, 0.14)"})}else t(e,"dark",{"--st-pw-base-tint":G(p,_,.92,.96),"--st-pw-chat-tint":G(h,_,.92,.94),"--st-pw-text":G(u,S,.92,1),"--st-pw-em":G(b,_,.78,1),"--st-pw-accent":G(_,S,.9,1),"--st-pw-dialog-bg":G(p,_,.91,.97),"--st-pw-card-bg":G(h,_,.88,.72),"--st-pw-card-inner-bg":G(p,_,.92,.58),"--st-pw-header-bg":G(p,_,.82,.82),"--st-pw-parent-header-bg":G(p,_,.75,.88),"--st-pw-subfolder-bg":G(h,_,.9,.68),"--st-pw-input-bg":G(p,_,.92,.78),"--st-pw-pill-bg":G(h,_,.86,.76),"--st-pw-pill-active-bg":G(p,_,.68,.9),"--st-pw-btn-bg":G(h,_,.86,.78),"--st-pw-hover-bg":G(p,_,.76,.84),"--st-pw-selected-bg":G(p,_,.72,.88),"--st-pw-badge-bg":G(p,_,.74,.65),"--st-pw-border":G(_,S,.65,.24),"--st-pw-border-subtle":G(_,S,.55,.15),"--st-pw-border-strong":G(_,S,.8,.56),"--st-pw-shadow":"0 12px 38px rgba(0, 0, 0, 0.58)"})}catch(t){console.warn(`[${tt}] 同步宿主主题配色跳过:`,t)}}function Ms(){try{lastAppliedPaletteSig="";const t=document.documentElement;if(!t)return;t.removeAttribute("data-st-pw-theme");for(const e of Ps)t.style.removeProperty(e)}catch{}}function Ca(){Ae();let t=0;const e=()=>{t||(t=window.setTimeout(()=>{t=0,Ae()},180))},a=new MutationObserver(e);document.documentElement&&a.observe(document.documentElement,{attributes:!0,attributeFilter:["class","data-theme"]}),document.body&&a.observe(document.body,{attributes:!0,attributeFilter:["class"]}),n.disposers.push(()=>{t&&clearTimeout(t),a.disconnect()})}function Lt(t){const e=String(t??"").trim();if(!e)return"";const a=e.split("/").map(s=>s.trim()).filter(Boolean);return a.length===0?"":a.length===1?a[0]:`${a[0]}/${a.slice(1).join("·")}`}function nt(t){const e=Lt(t),a=e.indexOf("/");return a>0&&a<e.length-1?{fullName:e,parent:e.slice(0,a),child:e.slice(a+1),isSubgroup:!0}:{fullName:e,parent:e,child:"",isSubgroup:!1}}function Zt(t){const e=new Map;for(const o of t){const r=nt(o.name);r.isSubgroup&&e.set(r.parent,(e.get(r.parent)||0)+1)}const a=[],s=new Map;for(const o of t){const r=nt(o.name),i=(e.get(r.parent)||0)>0;if(!r.isSubgroup&&!i){a.push({kind:"leaf",key:o.name,sectionId:o.id,group:o,uniqueCount:o.members.length});continue}let c=s.get(r.parent);c||(c={kind:"parent",key:r.parent,parentName:r.parent,sectionId:`gparent:${r.parent}`,directGroup:null,children:[],uniqueMemberIds:new Set,uniqueCount:0},s.set(r.parent,c),a.push(c));for(const p of o.members)c.uniqueMemberIds.add(p.avatarId);c.uniqueCount=c.uniqueMemberIds.size,r.isSubgroup?c.children.push({childName:r.child,group:o}):c.directGroup=o}return a}function Ns(t){const e=[],a=new Set,s=o=>{const r=nt(o);!r.parent||a.has(r.parent)||(a.add(r.parent),e.push(r.parent))};for(const o of t?.groups||[])s(o);for(const o of Object.values(t?.profiles||{}))for(const r of ot(o))s(r);return e}function Fe(t){if(!(t instanceof Map)||t.size===0)return!1;const e=Z(),a=r=>t.has(r)?t.get(r):r,s=[],o=new Set;for(const r of e.groups||[]){const i=Lt(a(r));i&&!o.has(i)&&(o.add(i),s.push(i))}for(const r of t.values()){const i=Lt(r);i&&!o.has(i)&&(o.add(i),s.push(i))}e.groups=s;for(const r of Object.values(e.profiles||{})){if(!r||typeof r!="object")continue;const i=ot(r);i.some(c=>t.has(c))&&Ut(r,i.map(a))}if(n.activeFilter.startsWith("group:")){const r=n.activeFilter.slice(6);if(t.has(r)){const i=Lt(t.get(r)),c=nt(r),p=nt(i);!c.isSubgroup&&p.isSubgroup?n.activeFilter=`gparent:${p.parent}`:i&&(n.activeFilter=`group:${i}`)}}for(const r of t.values()){const i=nt(r);i.isSubgroup&&n.collapsedSections.delete(`gparent:${i.parent}`),i.fullName&&n.collapsedSections.delete(`group:${i.fullName}`)}return!0}function Ea(t,e=""){const a=[],s=new Set,o=r=>{const i=Lt(r);!i||s.has(i)||(s.add(i),a.push(i))};if(Array.isArray(t))for(const r of t)o(r);else typeof e=="string"&&e.trim()&&o(e);return a}function ot(t){return!t||typeof t!="object"?[]:Ea(t.groups,t.group)}function Ut(t,e){if(!t||typeof t!="object")return[];const a=Ea(Array.isArray(e)?e:[e]);return t.groups=a,t.group=a[0]||"",a}function He(t,e){const a=String(e??"").trim();return a?ot(t).includes(a):!1}function Yt(t,e){const a=String(e??"").trim();if(!a||!t)return ot(t);const s=ot(t);return s.includes(a)||s.push(a),Ut(t,s)}function pe(t,e){const a=String(e??"").trim();if(!a||!t)return ot(t);const s=ot(t).filter(o=>o!==a);return Ut(t,s)}function La(t,{excludeGroup:e="",maxVisible:a=1}={}){const s=ot(t),o=e?s.filter(p=>p!==e):s;if(o.length===0)return"";const r=o.slice(0,a),i=o.length-r.length,c=e?"也在:":"";return r.map(p=>`<span data-stn-part="badge" class="st-pw-tiny-tag" title="所属分组：${g(s.join(" / "))}">${c}${q(p)}</span>`).join("")+(i>0?`<span data-stn-part="badge" class="st-pw-tiny-tag" title="所属分组：${g(s.join(" / "))}">+${i}组</span>`:"")}function lt(t){const e=Z();e.profiles[t]||(e.profiles[t]={favorite:!1,group:"",groups:[],tags:[],boundCharacters:[],note:"",extraWorldbooks:[],traits:[],presets:[],activePresetId:"",lastUsedAt:0,usageStats:{chats:{},extraLiveMs:0}});const a=e.profiles[t];return typeof a.favorite!="boolean"&&(a.favorite=!1),typeof a.group!="string"&&(a.group=""),Ut(a,Array.isArray(a.groups)?a.groups:a.group?[a.group]:[]),Array.isArray(a.tags)||(a.tags=[]),Array.isArray(a.boundCharacters)||(a.boundCharacters=[]),typeof a.note!="string"&&(a.note=""),Array.isArray(a.extraWorldbooks)||(a.extraWorldbooks=[]),Array.isArray(a.traits)||(a.traits=[]),Array.isArray(a.presets)||(a.presets=[]),typeof a.activePresetId!="string"&&(a.activePresetId=""),typeof a.lastUsedAt!="number"&&(a.lastUsedAt=0),(!a.usageStats||typeof a.usageStats!="object")&&(a.usageStats={chats:{},extraLiveMs:0}),(!a.usageStats.chats||typeof a.usageStats.chats!="object")&&(a.usageStats.chats={}),typeof a.usageStats.extraLiveMs!="number"&&(a.usageStats.extraLiveMs=0),a}function Be(t){const e=Math.max(0,Number(t)||0);return e<=0?"0分":e<6e4?"<1分":e<36e5?`${Math.round(e/6e4)}分`:`${(e/36e5).toFixed(1).replace(/\.0$/,"")}h`}function ze(t){const e=Math.max(0,Number(t)||0);if(e<=0)return"0 分";if(e<6e4)return`${Math.max(1,Math.round(e/1e3))} 秒`;const a=Math.floor(e/6e4);if(a<60){const r=Math.round(e%6e4/1e3);return r>0?`${a} 分 ${r} 秒`:`${a} 分钟`}const s=Math.floor(a/60),o=a%60;return o>0?`${s} 小时 ${o} 分`:`${s} 小时`}function kt(t){const e=lt(t),a=Object.values(e.usageStats?.chats||{}).filter(u=>u&&typeof u=="object"&&u.charName),s=new Map;let o=0,r=0,i=0,c=Math.max(0,Number(e.usageStats?.extraLiveMs)||0),p=0;for(const u of a){o++;const b=Math.max(0,Number(u.userMsgs)||0),w=Math.max(0,Number(u.aiMsgs)||0),v=Math.max(0,Number(u.durationMs)||0),f=Math.max(0,Number(u.lastChatAt)||0);r+=b,i+=w,c+=v,f>p&&(p=f);const C=String(u.charName).trim().toLowerCase();s.has(C)||s.set(C,{charName:u.charName,charAvatar:u.charAvatar||"",chatCount:0,userMsgs:0,aiMsgs:0,durationMs:0,lastChatAt:0});const y=s.get(C);y.chatCount++,y.userMsgs+=b,y.aiMsgs+=w,y.durationMs+=v,f>y.lastChatAt&&(y.lastChatAt=f)}const h=[...s.values()].sort((u,b)=>b.durationMs-u.durationMs||b.chatCount-u.chatCount);return{charCount:h.length,chatCount:o,userMsgs:r,aiMsgs:i,totalMsgs:r+i,durationMs:c,lastChatAt:p,byCharacter:h}}function yt(){try{const t=Z();t.collapsedSections=[...n.collapsedSections],R()}catch{}}function Ot(t){try{const e=Z();return Array.isArray(e.collapsedRightBlocks)&&e.collapsedRightBlocks.includes(t)}catch{return!1}}function js(t){if(!t)return;const e=Z();Array.isArray(e.collapsedRightBlocks)||(e.collapsedRightBlocks=[]);const a=e.collapsedRightBlocks.indexOf(t);a!==-1?e.collapsedRightBlocks.splice(a,1):e.collapsedRightBlocks.push(t),R(),D()}function dt(t,e="default"){if(!Array.isArray(t)||t.length<=1||!e||e==="default")return t;const a=new Map,s=o=>(a.has(o.avatarId)||a.set(o.avatarId,kt(o.avatarId)),a.get(o.avatarId));return[...t].sort((o,r)=>{if(e==="fav"){const i=!!o.meta?.favorite,c=!!r.meta?.favorite;if(i!==c)return i?-1:1}else if(e==="recent"){const i=s(o),c=s(r),p=Math.max(Number(o.meta?.lastUsedAt)||0,i.lastChatAt||0,o.isActive?1:0),h=Math.max(Number(r.meta?.lastUsedAt)||0,c.lastChatAt||0,r.isActive?1:0);if(h!==p)return h-p}else if(e==="duration"){const i=s(o),c=s(r);if(c.durationMs!==i.durationMs)return c.durationMs-i.durationMs;if(c.chatCount!==i.chatCount)return c.chatCount-i.chatCount}else if(e==="chats"){const i=s(o),c=s(r);if(c.chatCount!==i.chatCount)return c.chatCount-i.chatCount;if(c.charCount!==i.charCount)return c.charCount-i.charCount;if(c.durationMs!==i.durationMs)return c.durationMs-i.durationMs}else if(e==="name")return String(o.name||"").localeCompare(String(r.name||""),"zh-CN",{numeric:!0,sensitivity:"base"});return 0})}function Ce(t,e=!1){const a=[...new Set((t.groups||[]).map(o=>Lt(o)).filter(Boolean))];for(const o of Object.values(t.profiles||{}))for(const r of ot(o))r&&!a.includes(r)&&a.push(r);if(!e)return a;const{customGroups:s}=Dt(et());return wa([...new Set([...a,...s.map(o=>o.name)])],Array.isArray(t.wardrobeGroupOrder)?t.wardrobeGroupOrder:[])}function Ge(t,e){const a=new Set(Ce(t));t.groups=e.filter(s=>a.has(s)),t.wardrobeGroupOrder=e,D(),R(),F()}function Us(t,e){const a=Lt(t);if(!a)return;const s=Z(),o=Ce(s,!0),r=nt(a);if(r.isSubgroup){const i=[];for(let h=0;h<o.length;h++){const u=nt(o[h]);u.isSubgroup&&u.parent===r.parent&&i.push(h)}const c=i.findIndex(h=>o[h]===a);if(c===-1)return;const p=i.map(h=>o[h]);if(e==="top"&&c>0)p.splice(c,1),p.unshift(a);else if(e==="up"&&c>0)[p[c-1],p[c]]=[p[c],p[c-1]];else if(e==="down"&&c<p.length-1)[p[c+1],p[c]]=[p[c],p[c+1]];else return;i.forEach((h,u)=>{o[h]=p[u]}),Ge(s,o);return}Ia(a,e)}function Ia(t,e){const a=String(t||"").trim();if(!a)return;const s=Z(),o=Ce(s,!0),r=[],i=new Map;for(const p of o){const h=nt(p).parent;let u=i.get(h);u||(u={key:h,items:[]},i.set(h,u),r.push(u)),u.items.push(p)}const c=r.findIndex(p=>p.key===a);if(c!==-1){if(e==="top"&&c>0){const[p]=r.splice(c,1);r.unshift(p)}else if(e==="up"&&c>0)[r[c-1],r[c]]=[r[c],r[c-1]];else if(e==="down"&&c<r.length-1)[r[c+1],r[c]]=[r[c],r[c+1]];else return;Ge(s,r.flatMap(p=>p.items))}}const xa=new Set(["","unused","system","assistant","{{user}}","<user>"]);function Ve(t){if(t==null||t==="")return 0;if(typeof t=="number"&&Number.isFinite(t)&&t>0)return t<1e11?Math.round(t*1e3):t;const e=String(t).trim();if(!e)return 0;if(/^\d{10,13}$/.test(e)){const i=Number(e);if(Number.isFinite(i)&&i>0)return i<1e11?i*1e3:i}const a=Date.parse(e);if(Number.isFinite(a)&&a>0)return a;const s=e.replace(/(\d)(am|pm)\b/i,"$1 $2");if(s!==e){const i=Date.parse(s);if(Number.isFinite(i)&&i>0)return i}const o=e.match(/(\d{4})[-/](\d{1,2})[-/](\d{1,2})\s*@?\s*(\d{1,2})h\s*(\d{1,2})m(?:\s*(\d{1,2})s)?/i);if(o)return new Date(Number(o[1]),Number(o[2])-1,Number(o[3]),Number(o[4]),Number(o[5]),Number(o[6]||0)).getTime();const r=e.match(/(\d{4})年(\d{1,2})月(\d{1,2})日\s*(\d{1,2}):(\d{1,2})(?::(\d{1,2}))?/);return r?new Date(Number(r[1]),Number(r[2])-1,Number(r[3]),Number(r[4]),Number(r[5]),Number(r[6]||0)).getTime():0}function Ke(t){let e=String(t||"").trim();if(!e)return"";e=e.replace(/\\/g,"/");const a=e.lastIndexOf("/");a!==-1&&(e=e.slice(a+1));const s=e.indexOf("?");s!==-1&&(e=e.slice(0,s));const o=e.indexOf("#");return o!==-1&&(e=e.slice(0,o)),e.trim()}function Os(t){if(!t||typeof t=="boolean")return"";const e=String(t).trim();if(!e)return"";const a=e.toLowerCase();if(a==="false"||a==="true"||a==="null"||a==="undefined"||a==="unused")return"";if(e.includes("?"))try{const r=new URL(e,globalThis.location?.origin&&globalThis.location.origin!=="null"?globalThis.location.origin:"http://127.0.0.1/"),i=r.searchParams.get("file")||r.searchParams.get("avatar")||"";if(i.trim())return Ke(i)}catch{}let s=e;try{s=decodeURIComponent(e)}catch{}const o=Ke(s);return!o||o.toLowerCase()==="thumbnail"?"":o}function Rs(t,e,a,s){const o=Os(t)||Ke(t);if(!o)return"";if(e.has(o))return o;const r=o.toLowerCase();if(a.has(r))return a.get(r);const i=r.replace(/\.(png|webp|jpg|jpeg|gif|avif)$/i,"");return i&&s.has(i)?s.get(i):""}function Je({charName:t,charAvatar:e,chatId:a,headerObj:s,messages:o,allPersonas:r,fallbackAvatarId:i="",unattributedUserFallbackId:c=""}){if(!t||!a||!Array.isArray(o)||o.length===0)return!1;const p=new Map(r.map(N=>[N.avatarId,N])),h=new Map(r.map(N=>[N.avatarId.toLowerCase(),N.avatarId])),u=new Map;for(const N of r){const W=N.avatarId.toLowerCase().replace(/\.(png|webp|jpg|jpeg|gif|avif)$/i,"");W&&!u.has(W)&&u.set(W,N.avatarId)}const b=N=>Rs(N,p,h,u),w=N=>{const W=String(N||"").trim().toLowerCase();if(!W||xa.has(W))return null;let B=r.filter(Y=>Y.name.trim().toLowerCase()===W);return B.length===0&&(B=r.filter(Y=>Y.title&&Y.title.trim().toLowerCase()===W)),B.length===0?null:B.length===1?B[0].avatarId:(B.find(Y=>Y.meta.boundCharacters.some(z=>z.toLowerCase()===t.toLowerCase()))||B[0]).avatarId},v=b(i),f=b(c),C=s?.chat_metadata||{};let y="";const A=b(C?.luker_last_user_persona?.avatar),E=b(C?.persona||C?.user_avatar||C?.tainted_persona);A?y=A:E?y=E:C?.luker_last_user_persona?.name?y=w(C.luker_last_user_persona.name)||"":s?.user_name&&!xa.has(String(s.user_name).trim().toLowerCase())&&(y=w(s.user_name)||"");const S=[];let L=0,_=0,k=0,l=0;const d=new Map;for(const N of o){if(!N||typeof N!="object"||N.is_system)continue;const W=Ve(N.send_date??N.timestamp??N.date);W>0&&(S.push(W),W>l&&(l=W));const B=Ve(N.gen_started??N.extra?.gen_started),Y=Ve(N.gen_finished??N.extra?.gen_finished);if(B>0&&Y>B&&Y-B<6e5&&(L+=Y-B),N.is_user){_++;let z=b(N.force_avatar)||b(N.extra?.persona||N.persona);!z&&N.name&&(z=w(N.name)||""),z||(z=y||v),z||(String(N.name||"").trim().toLowerCase()==="user"&&p.has("user-default.png")?z="user-default.png":f&&(z=f)),z&&p.has(z)&&d.set(z,(d.get(z)||0)+1)}else k++}if(d.size===0){const N=y||v;N&&p.has(N)&&(_>0||k>0)&&d.set(N,_)}if(d.size===0)return!1;S.sort((N,W)=>N-W);let m=0;if(S.length>=2){for(let N=1;N<S.length;N++){const W=S[N]-S[N-1];W>0&&(m+=W<=10*6e4?W:9e4)}m+=45e3}else(_>0||k>0)&&(m=_*6e4+k*2e4);const $=Math.max(m,L),T=Math.max(1,[...d.values()].reduce((N,W)=>N+W,0)),P=`${e||t}::${a}`;let j=!1;for(const[N,W]of d.entries()){const B=d.size===1?1:Math.max(.1,W/T),Y=lt(N),z=Y.usageStats.chats[P],I=Math.round($*B),O=Math.round(k*B),H=Math.max(z?.durationMs||0,I),V=l||z?.lastChatAt||Date.now();(!z||z.userMsgs!==W||z.aiMsgs!==O||H-(z.durationMs||0)>=3e4||z.charName!==t)&&(j=!0),Y.usageStats.chats[P]={charName:t,charAvatar:e||"",chatId:a,userMsgs:W,aiMsgs:O,durationMs:H,lastChatAt:V}}return j}function Ta(t){if(Array.isArray(t))return t;if(t&&typeof t=="object"){if(Array.isArray(t.messages))return t.messages;if(Array.isArray(t.chat))return t.chat}return[]}function zt(){try{const t=Q(),e=Array.isArray(t.chat)?t.chat:[];if(e.length===0)return;let a="",s="",o="";if(t.groupId){const h=(Array.isArray(t.groups)?t.groups:[]).find(b=>String(b?.id)===String(t.groupId));if(!h)return;const u=String(h.name||h.id||"").trim();if(!u)return;a=`${u} (群聊)`,s=String(h.avatar_url||`group:${h.id}`).trim(),o=String(h.chat_id||t.chatId||(typeof t.getCurrentChatId=="function"?t.getCurrentChatId():"")||"").replace(/\.jsonl$/i,"").trim()}else{const h=At();if(!h?.name)return;const u=(Array.isArray(t.characters)?t.characters:[])[h.index];a=h.name,s=h.avatar,o=String(t.chatId||u?.chat||(typeof t.getCurrentChatId=="function"?t.getCurrentChatId():"")||"").replace(/\.jsonl$/i,"").trim()}if(!o)return;const r=et();if(r.length===0)return;const i=bt(),c=t.powerUserSettings||globalThis.power_user||{},p=i||c.default_persona||r[0]?.avatarId||"";Je({charName:a,charAvatar:s,chatId:o,headerObj:{user_name:t.name1,chat_metadata:t.chatMetadata||globalThis.chat_metadata||{}},messages:e,allPersonas:r,fallbackAvatarId:i,unattributedUserFallbackId:p})&&(D(),R())}catch(t){console.warn(`[${tt}] 记录当前聊天统计跳过:`,t)}}function Qe(t=document.querySelector("#stm_pw_wardrobe_modal")){const e=t?.querySelector(".st-pw-scan-status");if(!e)return;const a=n.wardrobeScanProgress;e.hidden=!a,e.querySelector("[data-pw-scan-label]").textContent=a?.name?`正在扫描统计 · ${a.name}`:"正在扫描统计",e.querySelector("[data-pw-scan-count]").textContent=a?.total?`${a.current} / ${a.total}`:"";const s=e.querySelector("progress");a?.total?(s.max=a.total,s.value=a.current):s.removeAttribute("value"),t.querySelector(".st-pw-home-scan-btn").disabled=n.isScanningHistory,t.querySelector(".st-pw-scan-indicator").hidden=!a}function Ze(t,e,a){n.wardrobeScanProgress={current:t,total:e,name:a},Qe()}async function qa({silent:t=!1}={}){if(!n.isScanningHistory){n.isScanningHistory=!0,t||(n.scanProgressText="准备扫描…",Ze(0,0,""),D(),F());try{await gt();const e=Q(),a=typeof e.getRequestHeaders=="function"?e.getRequestHeaders():{"Content-Type":"application/json"};let s=Array.isArray(e.characters)?e.characters:[];if(s.length>0)n.cachedHostCharacters=s;else try{const w=await fetch("/api/characters/all",{method:"POST",headers:a,body:JSON.stringify({})});if(w.ok){const v=await w.json();Array.isArray(v)&&v.length>0&&(s=v,n.cachedHostCharacters=v)}}catch{}const o=Array.isArray(e.groups)?e.groups:[],r=et(),i=e.powerUserSettings||globalThis.power_user||{},c=bt(),p=i.default_persona||c||(r.length===1?r[0].avatarId:"");let h=0,u=0;const b=s.length+o.length;for(let w=0;w<s.length;w++){const v=s[w],f=String(v?.name||"").trim(),C=String(v?.avatar||"").trim();if(!f||!C)continue;t||(n.scanProgressText=`扫描中 (${w+1}/${b})：${f}`,Ze(w+1,b,f),Ft({forceRight:!0}));let y=[];try{const L=await fetch("/api/characters/chats",{method:"POST",headers:a,body:JSON.stringify({avatar_url:C,ch_name:f,metadata:!0})});if(L.ok){const _=await L.json();y=Array.isArray(_)?_:Object.values(_||{})}}catch{}if(!Array.isArray(y)||y.length===0)continue;let A=!1;const E=r.filter(L=>L.meta.boundCharacters.some(_=>_.toLowerCase()===f.toLowerCase())),S=E.length===1?E[0].avatarId:"";for(const L of y){const _=String(L?.file_name||L?.file_id||"").trim();if(!_)continue;const k=_.replace(/\.jsonl$/i,"");try{const l=await fetch("/api/chats/get",{method:"POST",headers:a,body:JSON.stringify({ch_name:f,file_name:k,avatar_url:C,allow_not_found:!0})});if(!l.ok)continue;const d=Ta(await l.json());if(!Array.isArray(d)||d.length===0)continue;const m=d[0],$=m&&typeof m=="object"&&!Object.hasOwn(m,"mes")&&(Object.hasOwn(m,"user_name")||Object.hasOwn(m,"chat_metadata")),T=$?{...m,chat_metadata:{...L?.chat_metadata||{},...m.chat_metadata||{}}}:{chat_metadata:L?.chat_metadata||{}},P=$?d.slice(1):d;if(P.length===0)continue;Je({charName:f,charAvatar:C,chatId:k,headerObj:T,messages:P,allPersonas:r,fallbackAvatarId:S,unattributedUserFallbackId:S||p})&&(u++,A=!0)}catch{}}A&&h++}for(let w=0;w<o.length;w++){const v=o[w],f=String(v?.name||v?.id||"").trim();if(!f)continue;const C=`${f} (群聊)`;t||Ze(s.length+w+1,b,C);const y=String(v?.avatar_url||`group:${v.id}`).trim(),A=new Set;if(v?.chat_id&&A.add(String(v.chat_id).replace(/\.jsonl$/i,"").trim()),Array.isArray(v?.chats))for(const _ of v.chats){const k=String(_||"").replace(/\.jsonl$/i,"").trim();k&&A.add(k)}if(A.size===0)continue;const E=r.filter(_=>_.meta.boundCharacters.some(k=>k.toLowerCase()===f.toLowerCase())),S=E.length===1?E[0].avatarId:"";let L=!1;for(const _ of A)try{const k=await fetch("/api/chats/group/get",{method:"POST",headers:a,body:JSON.stringify({id:_,allow_not_found:!0})});if(!k.ok)continue;const l=Ta(await k.json());if(!Array.isArray(l)||l.length===0)continue;const d=l[0],m=d&&typeof d=="object"&&!Object.hasOwn(d,"mes")&&(Object.hasOwn(d,"user_name")||Object.hasOwn(d,"chat_metadata")),$=m?d:{chat_metadata:{}},T=m?l.slice(1):l;if(T.length===0)continue;Je({charName:C,charAvatar:y,chatId:_,headerObj:$,messages:T,allPersonas:r,fallbackAvatarId:S,unattributedUserFallbackId:S||p})&&(u++,L=!0)}catch{}L&&h++}if(zt(),s.length>0||o.length>0){const w=Z();w._autoScannedStatsVersion=2}R(),t||globalThis.toastr?.success?.(`历史统计回溯完成：共扫描识别 ${h} 个角色/群聊、${u} 个聊天档`)}catch(e){console.error(`[${tt}] 历史聊天扫描异常:`,e),t||globalThis.toastr?.error?.(`扫描出错：${e.message}`)}finally{n.isScanningHistory=!1,n.scanProgressText="",n.wardrobeScanProgress=null,Qe(),D(),F()}}}function ue(t=500){if(!(n.isScanningHistory||n.hasCompletedAutoStatsScan)){if(Z()._autoScannedStatsVersion===2){n.hasCompletedAutoStatsScan=!0;return}n.autoStatsScanTimerId||(n.autoStatsScanTimerId=setTimeout(async()=>{if(n.autoStatsScanTimerId=null,!(n.isScanningHistory||n.hasCompletedAutoStatsScan))try{n.hasCompletedAutoStatsScan=!0,await qa({silent:!0})}catch{}},t))}}function Xt(){try{const t=Q(),e=Array.isArray(t.characters)&&t.characters.length>0?t.characters:n.cachedHostCharacters,a=t.characterId!==void 0&&t.characterId!==null?Number(t.characterId):-1,s=o=>o?typeof t.getThumbnailUrl=="function"?t.getThumbnailUrl("avatar",o):`/characters/${encodeURIComponent(o)}`:"";return e.map((o,r)=>({index:r,name:String(o?.name||"").trim(),avatar:String(o?.avatar||"").trim(),avatarUrl:s(o?.avatar),isCurrent:r===a&&Array.isArray(t.characters)&&t.characters.length>0})).filter(o=>o.name)}catch{return[]}}function At(){return Xt().find(t=>t.isCurrent)||null}function Ye(){const t=new Set;try{const a=Q();if(typeof a.getWorldInfoNames=="function")for(const s of a.getWorldInfoNames())typeof s=="string"&&s.trim()&&t.add(s.trim())}catch{}if(Array.isArray(n.hostWorldInfoModule?.world_names))for(const a of n.hostWorldInfoModule.world_names)typeof a=="string"&&a.trim()&&t.add(a.trim());if(Array.isArray(globalThis.world_names))for(const a of globalThis.world_names)typeof a=="string"&&a.trim()&&t.add(a.trim());const e=["#world_editor_select option","#persona_description_lorebook option","#character_world option"];for(const a of e)document.querySelectorAll(a).forEach(s=>{const o=(s.textContent||"").trim(),r=(s.value||"").trim();o&&!o.startsWith("---")&&!o.startsWith("Select")&&!o.includes("None")&&!o.includes("无")&&r!==""&&t.add(o)});return[...t].sort((a,s)=>a.localeCompare(s,"zh-CN"))}function bt(){if(typeof n.hostPersonasModule?.user_avatar=="string"&&n.hostPersonasModule.user_avatar.trim())return n.hostPersonasModule.user_avatar.trim();if(typeof globalThis.user_avatar=="string"&&globalThis.user_avatar.trim())return globalThis.user_avatar.trim();const t=document.querySelector("#user_avatar_block .avatar-container.selected[data-avatar-id]");if(t)return t.getAttribute("data-avatar-id")||"";try{const e=Q(),a=e.powerUserSettings||globalThis.power_user;if(a?.chat_metadata?.persona)return a.chat_metadata.persona;if(e.chatMetadata?.persona)return e.chatMetadata.persona;if(a?.personas&&typeof a.personas=="object"){const s=Object.entries(a.personas),o=s.find(([i,c])=>{const p=a.persona_descriptions?.[i]?.description??"";return c===e.name1&&p===(a.persona_description??"")});if(o)return o[0];const r=s.find(([i,c])=>c===e.name1);if(r)return r[0]}if(a?.default_persona)return a.default_persona}catch{}return""}function Ds(){if(!n.personaThumbnailUnsupported)try{const t=document.querySelector("#user_avatar_block .avatar-container[data-avatar-id] img[src]")?.getAttribute("src")||"";t&&t.includes("User Avatars/")&&!t.includes("thumbnail")&&(n.personaThumbnailUnsupported=!0)}catch{}}function Ct(t){const e=String(t||"").trim();if(!e)return"img/ai4.png";const a=n.avatarCacheBust.get(e);return`User Avatars/${encodeURIComponent(e)}${a?`?t=${a}`:""}`}function Pa(t){const e=String(t||"").trim();if(!e||e==="none")return"";const a=e.match(/url\((['"]?)(.*?)\1\)/i)?.[2]?.trim()||"";return ht(a)?"":a}function ht(t){const e=String(t||"").trim();return!!(!e||e.includes("R0lGODlhAQAB")||e.includes("R0lGODdhAQAB")||e.includes("iVBORw0KGgoAAAANSUhEUgAAAAEAAAAB")||e.startsWith("data:image/")&&e.length<240||e==="about:blank")}function Xe(t){if(!t||typeof t.getAttribute!="function")return"";for(const e of["data-src","data-lazy-src","data-original","data-url","data-echo","data- lazy"]){const a=String(t.getAttribute(e)||"").trim();if(a&&!ht(a))return a}return""}function Ma(t){if(typeof t!="string")return!1;const e=t.trim();return!e||e.length>2e6||ht(e)?!1:e.startsWith("https://")||e.startsWith("http://")||e.startsWith("data:image/")||e.startsWith("blob:")||e.startsWith("/user/images/")||e.startsWith("user/images/")||e.startsWith("/assets/")||e.startsWith("assets/")?!0:/\.(png|webp|jpg|jpeg|gif|avif|svg)(\?.*)?$/i.test(e)}function Rt(t,e){const a=String(t||"").trim();if(!a||ht(a)||a.endsWith("img/ai4.png")||a==="img/ai4.png")return!1;if(a.startsWith("blob:")||a.startsWith("data:image/"))return!0;const s=String(e||"").trim(),o=encodeURIComponent(s);try{const r=new URL(a,globalThis.location?.href||"http://127.0.0.1/");if(!(!globalThis.location?.origin||globalThis.location.origin==="null"||r.origin===globalThis.location.origin))return!0;const i=r.pathname||"";if(i.endsWith("/thumbnail")&&r.searchParams.get("type")==="persona"){const c=r.searchParams.get("file")||"";return!!(s&&c&&c!==s)}return i.includes("/User%20Avatars/")||i.includes("/User Avatars/")?!!(s&&!i.endsWith(`/${o}`)&&!i.endsWith(`/${s}`)):!0}catch{return!a.includes("thumbnail?type=persona")&&!a.includes(`User Avatars/${o}`)&&!a.includes(`User Avatars/${s}`)}}function Ws(t){const e=String(t||"").trim();return!e||e.startsWith("blob:")||ht(e)?!1:e.startsWith("data:image/")?e.length<=48e3:!0}function Fs(){n.avatarCacheSaveTimer&&clearTimeout(n.avatarCacheSaveTimer),n.avatarCacheSaveTimer=setTimeout(()=>{n.avatarCacheSaveTimer=null,R()},1500)}function te(t,e){const a=String(t||"").trim(),s=String(e||"").trim();if(!a||!s||ht(s))return!1;const o=n.resolvedExternalAvatars.get(a);n.resolvedExternalAvatars.set(a,s),n.whitePlaceholderIds.delete(a);try{const r=Z();Ws(s)&&r.avatarUrlCache[a]!==s&&(r.avatarUrlCache[a]=s,Fs())}catch{}if(o!==s){try{const r=globalThis.CSS?.escape?globalThis.CSS.escape(a):a.replaceAll('"','\\"');document.querySelectorAll(`#st_pw_inline_left_panel img[data-avatar-id="${r}"], #stm_pw_wardrobe_modal img[data-avatar-id="${r}"], #st_pw_native_persona_helper img[data-avatar-id="${r}"]`).forEach(i=>{i.getAttribute("src")!==s&&(i.dataset.triedExt="1",i.classList.remove("st-pw-placeholder-pending"),i.setAttribute("src",s))})}catch{}return!0}return!1}function me(){let t=0;try{const e=Q(),a=e.powerUserSettings||globalThis.power_user||{},s=a.personas&&typeof a.personas=="object"?a.personas:{},o=a.persona_descriptions&&typeof a.persona_descriptions=="object"?a.persona_descriptions:{},r=new Set([...Object.keys(s),...Object.keys(o),...n.diskAvatarSet instanceof Set?[...n.diskAvatarSet]:[]]);if(r.size===0)return 0;const i=h=>{if(Ma(h))return h.trim();if(h&&typeof h=="object"&&!Array.isArray(h)){for(const u of["avatarUrl","avatar_url","cloudAvatar","cloud_avatar","customAvatar","custom_avatar","url","src","image","img","icon"])if(Ma(h[u]))return h[u].trim()}return""};for(const h of r){const u=o[h];if(!u||typeof u!="object")continue;const b=i(u);b&&Rt(b,h)&&te(h,b)&&t++}const c=(h,u=0)=>{if(!h||typeof h!="object"||u>3)return;if(Array.isArray(h)){if(h.length>2e3)return;for(const w of h){if(!w||typeof w!="object")continue;const v=String(w.avatarId||w.avatar||w.id||w.key||w.file||"").trim();if(v&&r.has(v)){const f=i(w);f&&Rt(f,v)&&te(v,f)&&t++}}return}const b=Object.entries(h);if(!(b.length>3e3))for(const[w,v]of b){if(r.has(w)){const f=i(v);if(f&&Rt(f,w)){te(w,f)&&t++;continue}}v&&typeof v=="object"&&c(v,u+1)}},p=e.extensionSettings||{};for(const[h,u]of Object.entries(p))h===tt||!u||typeof u!="object"||c(u,0);if(typeof globalThis.localStorage<"u")for(let h=0;h<globalThis.localStorage.length;h++){const u=globalThis.localStorage.key(h)||"";if(!/avatar|persona|tuchuang|cloud|img|pic|图床|头像|人设/i.test(u)||u.includes(tt))continue;const b=globalThis.localStorage.getItem(u)||"";if(!(!b||b.length>2e6||b[0]!=="{"&&b[0]!=="["))try{c(JSON.parse(b),0)}catch{}}}catch{}return t}function Na(t){try{if(!(t instanceof HTMLImageElement)||!t.complete)return!1;const e=t.naturalWidth||0,a=t.naturalHeight||0;if(e===0||a===0)return!1;if(e<=4&&a<=4)return!0;if(!n._probeCanvas&&typeof document.createElement=="function"){const w=document.createElement("canvas");typeof w.getContext=="function"&&(w.width=6,w.height=6,n._probeCanvas=w)}const s=n._probeCanvas?.getContext?.("2d",{willReadFrequently:!0});if(!s)return!1;s.clearRect(0,0,6,6),s.drawImage(t,0,0,6,6);const o=s.getImageData(0,0,6,6).data;let r=255,i=0,c=255,p=0,h=255,u=0,b=255;for(let w=0;w<o.length;w+=4){const v=o[w],f=o[w+1],C=o[w+2],y=o[w+3];v<r&&(r=v),v>i&&(i=v),f<c&&(c=f),f>p&&(p=f),C<h&&(h=C),C>u&&(u=C),y<b&&(b=y)}return b===0&&i===0&&p===0&&u===0||b>=240&&r>=235&&c>=235&&h>=235&&i-r<=6&&p-c<=6&&u-h<=6}catch{return!1}}function be(){let t=0;try{const e=document.querySelector("#user_avatar_block");if(!e)return 0;e.querySelectorAll(".avatar-container[data-avatar-id]").forEach(a=>{const s=a.getAttribute("data-avatar-id")?.trim();if(!s)return;const o=a.querySelector(".avatar"),r=a.querySelectorAll("img");for(const i of r){const c=Xe(i),p=[c,i.getAttribute("src"),i.currentSrc];for(const u of p){const b=String(u||"").trim();if(!(!b||ht(b))&&Rt(b,s)){te(s,b)&&t++;return}}const h=String(c||i.currentSrc||i.getAttribute("src")||"").trim();if(h&&!ht(h)&&n.whitePlaceholderIds.has(s)&&(c||i.complete&&i.naturalWidth>4&&!Na(i))){n.whitePlaceholderIds.delete(s),n.avatarCacheBust.set(s,Date.now()),te(s,`${h}${h.includes("?")?"&":"?"}t=${Date.now()}`),t++;return}}for(const i of[o,a]){if(!i)continue;const c=Pa(i.style?.backgroundImage);if(c&&Rt(c,s)){te(s,c)&&t++;return}}})}catch{}return t}function Ee(t){t&&(t.classList?.remove?.("st-pw-left-taken","st-pw-harvesting-col"),Array.from(t.children||[]).forEach(e=>{!e||!e.style||e.dataset?.stPwHiddenNative==="1"&&(delete e.dataset.stPwHiddenNative,e.style.removeProperty?.("display"),e.style.removeProperty?.("position"),e.style.removeProperty?.("left"),e.style.removeProperty?.("top"),e.style.removeProperty?.("width"),e.style.removeProperty?.("height"),e.style.removeProperty?.("overflow"),e.style.removeProperty?.("opacity"),e.style.removeProperty?.("pointer-events"),e.style.removeProperty?.("clip-path"),e.style.removeProperty?.("z-index"))}))}function ta(t){if(t){if(!Z().enhanceNativePersonaPanel||n.useRawNativeLeftList){Ee(t);return}t.classList?.add?.("st-pw-left-taken"),n.isHarvestingAvatars?t.classList?.add?.("st-pw-harvesting-col"):t.classList?.remove?.("st-pw-harvesting-col"),Array.from(t.children||[]).forEach(e=>{!e||!e.style||e.id==="st_pw_inline_left_panel"||e.id==="form_upload_avatar"||(e.dataset&&(e.dataset.stPwHiddenNative="1"),n.isHarvestingAvatars&&e.id==="user_avatar_block"?(e.style.removeProperty?.("display"),e.style.setProperty?.("position","fixed","important"),e.style.setProperty?.("left","0","important"),e.style.setProperty?.("top","0","important"),e.style.setProperty?.("width","1px","important"),e.style.setProperty?.("height","1px","important"),e.style.setProperty?.("overflow","hidden","important"),e.style.setProperty?.("opacity","0.0001","important"),e.style.setProperty?.("pointer-events","none","important"),e.style.setProperty?.("clip-path","inset(50%)","important"),e.style.setProperty?.("z-index","-9999","important")):e.style.setProperty?.("display","none","important"))})}}async function ea({manual:t=!1}={}){if(me(),be(),n.isHarvestingAvatars||!t&&n.hasCompletedFullHarvestThisSession&&n.whitePlaceholderIds.size===0)return;n.isHarvestingAvatars=!0,n.hasCompletedFullHarvestThisSession=!0;const e=n.resolvedExternalAvatars.size,a=document.querySelector("#PersonaManagement"),s=document.querySelector("#PersonaManagement .persona_management_left_column"),o=!!(a&&a.classList.contains("closedDrawer"));o&&a.classList.add("st-pw-harvesting-drawer"),ta(s);try{await vt();const r=Q().accountStorage||globalThis.localStorage,i="Personas_PerPage",c=r?.getItem?.(i)??null;if(!n.useRawNativeLeftList&&typeof n.hostPersonasModule?.getUserAvatars=="function")try{r?.setItem?.(i,"1000"),await n.hostPersonasModule.getUserAvatars(!0,bt())}catch(p){console.warn(`[${tt}] 唤醒原生 getUserAvatars 采集跳过:`,p)}finally{c!=null?r?.setItem?.(i,String(c)):r?.removeItem?.(i)}for(const p of[120,450,1100,2400])await new Promise(h=>setTimeout(h,p)),me(),be()}finally{o&&a&&a.classList.remove("st-pw-harvesting-drawer"),n.isHarvestingAvatars=!1,ta(s)}if(t){const r=Math.max(0,n.resolvedExternalAvatars.size-e);D(),F(),globalThis.toastr?.success?.(r>0?`已同步捕获 ${r} 个云端/美化头像（共缓存 ${n.resolvedExternalAvatars.size} 个）`:"已同步刷新人设与头像列表")}}function aa(t=220){n.isHarvestingAvatars||n.hasCompletedFullHarvestThisSession||n.harvestTimerId||(n.harvestTimerId=setTimeout(()=>{n.harvestTimerId=null,ea({manual:!1})},t))}function Hs(){if(typeof MutationObserver>"u")return;const t=document.querySelector("#PersonaManagement");if(!t)return;let e=null;const a=()=>{e&&clearTimeout(e),e=setTimeout(()=>{e=null,be()>0&&!n.hasCompletedFullHarvestThisSession&&aa(180)},80)},s=new MutationObserver(o=>{let r=!1,i=!1;const c=document.querySelector("#user_avatar_block");for(const p of o)p.target===t&&p.attributeName==="class"?t.classList.contains("openDrawer")&&(r=!0):c&&(p.target===c||c.contains(p.target))&&(i=!0);r?(Ft(),a()):i&&a()});s.observe(t,{attributes:!0,attributeFilter:["class","src","style","data-src","data-lazy-src"],childList:!0,subtree:!0}),n.disposers.push(()=>{e&&clearTimeout(e),s.disconnect()})}function Le(t){const e=String(t||"").trim();if(!e)return"img/ai4.png";Ds();const a=n.avatarCacheBust.get(e);if(!a){const s=n.resolvedExternalAvatars.get(e);if(s&&!ht(s))return s;try{const o=globalThis.CSS?.escape?globalThis.CSS.escape(e):e.replaceAll('"','\\"'),r=document.querySelector(`#user_avatar_block .avatar-container[data-avatar-id="${o}"]`);if(r){const i=r.querySelector("img"),c=Xe(i);if(c)return Rt(c,e)&&n.resolvedExternalAvatars.set(e,c),c;const p=i?.getAttribute("src")?.trim()||"";if(p&&!ht(p))return Rt(p,e)&&n.resolvedExternalAvatars.set(e,p),p;const h=Pa(r.querySelector(".avatar")?.style?.backgroundImage||r.style?.backgroundImage);if(h&&Rt(h,e))return n.resolvedExternalAvatars.set(e,h),h}}catch{}try{const o=Z().avatarUrlCache?.[e];if(o&&!ht(o))return o}catch{}}if(!n.personaThumbnailUnsupported)try{const s=Q();if(typeof s.getThumbnailUrl=="function"){const o=s.getThumbnailUrl("persona",e);return a?`${o}${o.includes("?")?"&":"?"}t=${a}`:o}}catch{}return Ct(e)}function It(t){!t||t.dataset.avatarErrBound==="1"||(t.dataset.avatarErrBound="1",t.addEventListener("load",e=>{const a=e.target;if(!(a instanceof HTMLImageElement))return;const s=a.getAttribute("data-avatar-id");if(!s)return;const o=a.getAttribute("src")||"";if(o.endsWith("img/ai4.png")){a.classList.remove("st-pw-placeholder-pending");return}if(ht(o)){const r=Xe(a)||a.getAttribute("data-real-src")||"";if(r&&!ht(r)&&!a.dataset.restoredRealSrc){a.dataset.restoredRealSrc="1",a.classList.remove("b-lazy","lazyload"),a.classList.add("b-loaded","loaded"),a.setAttribute("data-loaded","true"),a.setAttribute("src",r);return}}if(Na(a)){const r=n.resolvedExternalAvatars.get(s)||Z().avatarUrlCache?.[s]||"";if(r&&r!==o&&!a.dataset.triedExt){a.dataset.triedExt="1",a.setAttribute("src",r);return}const i=a.getAttribute("data-fallback-src")||Ct(s);if(!a.dataset.triedDirect&&o!==i&&o.includes("thumbnail")){a.dataset.triedDirect="1",a.setAttribute("src",i);return}a.classList.add("st-pw-placeholder-pending"),n.whitePlaceholderIds.add(s),aa(150)}else a.classList.remove("st-pw-placeholder-pending"),n.whitePlaceholderIds.delete(s)},!0),t.addEventListener("error",e=>{const a=e.target;if(!(a instanceof HTMLImageElement))return;const s=a.getAttribute("data-avatar-id");if(!s)return;const o=a.getAttribute("src")||"",r=a.getAttribute("data-fallback-src")||Ct(s);try{const i=Z();i.avatarUrlCache?.[s]===o&&(delete i.avatarUrlCache[s],n.resolvedExternalAvatars.delete(s),n.hasCompletedFullHarvestThisSession=!1,aa(250))}catch{}if(!a.dataset.triedDirect&&o!==r){a.dataset.triedDirect="1",o.includes("thumbnail")&&o.includes("persona")&&(n.personaThumbnailUnsupported=!0,document.querySelectorAll("img[data-avatar-id][data-fallback-src]").forEach(i=>{const c=i.getAttribute("src")||"",p=i.getAttribute("data-fallback-src")||"";i!==a&&!i.dataset.triedDirect&&p&&c.includes("thumbnail")&&c.includes("persona")&&(i.dataset.triedDirect="1",i.setAttribute("src",p))})),a.setAttribute("src",r);return}a.dataset.triedDefault||(a.dataset.triedDefault="1",a.classList.remove("st-pw-placeholder-pending"),a.setAttribute("src","img/ai4.png"))},!0))}async function sa({targetAvatarId:t=""}={}){if(t){const a=document.querySelector("#avatar_upload_overwrite"),s=document.querySelector("#avatar_upload_file");if(a&&s){a.value=t,s.click();return}bt()!==t&&await fe(t,{allowChatAutoLock:!1});const o=document.querySelector("#persona_set_image_button");if(o){o.click();return}return}const e=document.querySelector("#user_avatar_block .avatar_upload");if(e)e.click();else{const a=document.querySelector("#avatar_upload_overwrite");a&&(a.value=""),document.querySelector("#avatar_upload_file")?.click()}}function he(t){if(!t||typeof t!="object")return[];if(typeof n.hostPersonasModule?.getDedicatedPersonaEntriesFromCharacter=="function")try{const a=n.hostPersonasModule.getDedicatedPersonaEntriesFromCharacter(t);if(Array.isArray(a))return a}catch{}const e=t?.data?.extensions?.luker?.dedicated_personas;if(Array.isArray(e))return e;if(typeof t?.json_data=="string"&&t.json_data.trim())try{const a=JSON.parse(t.json_data)?.data?.extensions?.luker?.dedicated_personas;if(Array.isArray(a))return a}catch{}return[]}function et(){let t=null;try{t=Q()}catch{}const e=t?.powerUserSettings||globalThis.power_user||{},a=e.personas&&typeof e.personas=="object"?e.personas:{},s=e.persona_descriptions&&typeof e.persona_descriptions=="object"?e.persona_descriptions:{},o=Array.isArray(t?.characters)&&t.characters.length>0?t.characters:n.cachedHostCharacters,r=Xt(),i=new Map(r.map(A=>[A.avatar,A])),c=new Map(r.map(A=>[A.name.toLowerCase(),A])),p=Array.isArray(t?.groups)?t.groups:[],h=new Map(p.map(A=>[String(A.id),String(A.name||A.id)])),u=bt(),b=new Map,w=n.diskAvatarFetched&&n.diskAvatarSet instanceof Set&&n.diskAvatarSet.size>0;let v=0,f=0;for(const[A,E]of Object.entries(a)){const S=String(A||"").trim();if(!S)continue;const L=S===u;if(w&&!n.diskAvatarSet.has(S)&&!L){v++;continue}const _=s[S]||{},k=String(_.lorebook||L&&e.persona_description_lorebook||""),l=Array.isArray(_.connections)?_.connections:[];b.set(S,{avatarId:S,name:String(E||S),description:String(_.description??(L?e.persona_description??"":"")),lorebook:k,position:_.position,depth:_.depth,role:_.role,title:String(_.title??""),connections:l,lukerDedicatedChars:[],isLukerCharacterOnly:!1,avatarUrl:Le(S),isActive:L})}const C=(A,E,S)=>{if(b.has(A))return b.get(A);const L=String(E||"").trim().toLowerCase(),_=String(S||"").trim();if(!L)return null;for(const k of b.values())if(k.name.trim().toLowerCase()===L&&k.description.trim()===_)return k;for(const k of b.values())if(k.name.trim().toLowerCase()===L&&(!_||!k.description.trim()))return k;return null};for(const A of o){const E=String(A?.name||"").trim(),S=String(A?.avatar||"").trim();if(!E)continue;const L=he(A);for(const _ of L){const k=String(_?.avatar||"").trim(),l=String(_?.name||k).trim();if(!k&&!l)continue;const d=String(_?.description??""),m=!!(k&&k===u),$=C(k,l,d);if($)$.avatarId!==k&&f++,$.lukerDedicatedChars.includes(E)||$.lukerDedicatedChars.push(E),!$.description&&d&&($.description=d),!$.lorebook&&_.lorebook&&($.lorebook=String(_.lorebook)),m&&($.isActive=!0);else{const T=k||`luker_dedicated__${E}__${l}.png`;if(w&&k&&!n.diskAvatarSet.has(k)&&!d.trim()&&!m){v++;continue}b.set(T,{avatarId:T,name:l||T,description:String(d||(m?e.persona_description??"":"")),lorebook:String(_.lorebook||m&&e.persona_description_lorebook||""),position:_.position,depth:_.depth,role:_.role,title:String(_.title??""),connections:[],lukerDedicatedChars:[E],lukerCharacterAvatars:S?[S]:[],isLukerCharacterOnly:!0,avatarUrl:Le(T),isActive:m})}}}if(n.lastExcludedOrphanCount=v,n.lastMergedDuplicateCount=f,document.querySelectorAll("#user_avatar_block .avatar-container[data-avatar-id]").forEach(A=>{const E=A.getAttribute("data-avatar-id");if(!E)return;const S=A.querySelector(".ch_name")?.textContent?.trim()||A.getAttribute("title")||E,L=A.querySelector(".ch_description")?.textContent?.trim()||"",_=Le(E),k=A.classList.contains("selected")||E===u,l=s[E]||{};if(!b.has(E))b.set(E,{avatarId:E,name:S,description:String(l.description??L),lorebook:String(l.lorebook??""),title:String(l.title??""),connections:Array.isArray(l.connections)?l.connections:[],lukerDedicatedChars:[],isLukerCharacterOnly:!1,avatarUrl:_,isActive:k});else{const d=b.get(E);k&&(d.isActive=!0),_&&(d.avatarUrl=_)}}),!(typeof n.hostPersonasModule?.getDedicatedPersonaEntriesFromCharacter=="function"||typeof n.hostPersonasModule?.setCharacterDedicatedPersonaEntries=="function")&&w){for(const A of n.diskAvatarSet)if(!b.has(A)){const E=s[A]||{},S=A==="user-default.png"||A===u&&t?.name1?String(t?.name1||"User"):A.replace(/\.(png|webp|jpg|jpeg|gif)$/i,"");b.set(A,{avatarId:A,name:String(a[A]||S),description:String(E.description??(A===u?e.persona_description??"":"")),lorebook:String(E.lorebook??(A===u?e.persona_description_lorebook??"":"")),title:String(E.title??""),connections:Array.isArray(E.connections)?E.connections:[],lukerDedicatedChars:[],isLukerCharacterOnly:!1,avatarUrl:Le(A),isActive:A===u})}}const y=[...b.values()];for(const A of y){const E=lt(A.avatarId),S=new Set(E.boundCharacters.filter(Boolean));for(const L of A.lukerDedicatedChars||[])L&&S.add(L);for(const L of A.connections)if(L?.id){if(L.type==="character"){const _=i.get(L.id)?.name||String(L.id).replace(/\.(png|webp|jpg|jpeg)$/i,"");_&&S.add(_)}else if(L.type==="group"){const _=h.get(String(L.id));_&&S.add(_)}}E.boundCharacters=[...S],A.meta=E,A.resolvedChars=E.boundCharacters.map(L=>{const _=c.get(L.toLowerCase());return{name:L,avatar:_?.avatar||"",avatarUrl:_?.avatarUrl||"",isCurrent:!!_?.isCurrent}})}return y}function ra(t){return Lt(String(t||"").replaceAll("/","·"))}function Ie(t){const e=new Map;for(const a of t||[]){const s=ra(a?.name);if(!s)continue;const o=s.toLowerCase();e.has(o)||e.set(o,{name:s,keyLower:o,members:[]}),e.get(o).members.push(a)}return[...e.values()].filter(a=>a.members.length>=2).sort((a,s)=>s.members.length!==a.members.length?s.members.length-a.members.length:a.name.localeCompare(s.name,"zh-CN"))}function Bs(t){const e=Z(),a=Array.isArray(t)?t:et(),s=Ie(a);if(s.length===0)return{groupCount:0,memberCount:0};const o=[...new Set(e.groups.filter(Boolean))];let r=0,i=0;for(const c of s){const p=o.find(u=>{const b=nt(u);return u.toLowerCase()===c.keyLower||b.isSubgroup&&b.child.toLowerCase()===c.keyLower})||c.name;e.groups.includes(p)||e.groups.push(p),Array.isArray(e.excludedAutoSameNames)&&(e.excludedAutoSameNames=e.excludedAutoSameNames.filter(u=>String(u||"").trim().toLowerCase()!==c.keyLower));for(const u of c.members)Yt(lt(u.avatarId),p),i++;n.collapsedSections.delete(`group:${p}`);const h=nt(p);h.isSubgroup&&n.collapsedSections.delete(`gparent:${h.parent}`),r++}return yt(),D(),R(),{groupCount:r,memberCount:i}}function Dt(t){const e=Z(),a=Xt(),s=new Map(a.map(f=>[f.name.toLowerCase(),f])),o=At(),r=new Map;for(const f of t)for(const C of f.meta.boundCharacters){const y=String(C||"").trim();if(!y)continue;const A=y.toLowerCase();if(!r.has(A)){const E=s.get(A);r.set(A,{id:`char:${y}`,type:"character",name:E?.name||y,avatarUrl:E?.avatarUrl||"",isCurrentChar:!!(o&&o.name.toLowerCase()===A),members:[]})}r.get(A).members.push(f)}const i=[...r.values()].sort((f,C)=>f.isCurrentChar!==C.isCurrentChar?f.isCurrentChar?-1:1:C.members.length!==f.members.length?C.members.length-f.members.length:f.name.localeCompare(C.name,"zh-CN")),c=new Set(e.groups.filter(Boolean));for(const f of t)for(const C of ot(f.meta))c.add(C);const p=Ie(t),h=new Map,u=new Map;if(e.autoGroupSameName&&p.length>0){const f=new Set((e.excludedAutoSameNames||[]).map(y=>String(y||"").trim().toLowerCase())),C=[...c];for(const y of p){const A=C.find(E=>{const S=nt(E);return E.toLowerCase()===y.keyLower||S.isSubgroup&&S.child.toLowerCase()===y.keyLower});A?(h.set(y.keyLower,A),u.set(A,{bucket:y,isAutoOnly:!1})):f.has(y.keyLower)||(c.add(y.name),h.set(y.keyLower,y.name),u.set(y.name,{bucket:y,isAutoOnly:!0}))}}const b=new Set,w=wa([...c],Array.isArray(e.wardrobeGroupOrder)?e.wardrobeGroupOrder:[]).map(f=>{const C=u.get(f)||null,y=t.filter(E=>{if(He(E.meta,f))return!0;if(e.autoGroupSameName){const S=ra(E.name).toLowerCase();if(S&&h.get(S)===f)return!0}return!1});for(const E of y)b.add(E.avatarId);const A=y.find(E=>E.isActive)||y[0]||null;return{id:`group:${f}`,type:"group",name:f,isSameNameGroup:!!C,isAutoSameNameOnly:!!C?.isAutoOnly,repAvatarUrl:C&&A?A.avatarUrl:"",members:y}}),v=t.filter(f=>f.meta.boundCharacters.length===0&&!b.has(f.avatarId));return{characterGroups:i,customGroups:w,ungroupedMembers:v,sameNameBuckets:p}}async function xt(t,e,{skipRefresh:a=!1}={}){const s=String(e||"").trim();if(!t||!s)return;const o=lt(t);o.boundCharacters.some(r=>r.toLowerCase()===s.toLowerCase())||o.boundCharacters.push(s);try{const r=Q(),i=Array.isArray(r.characters)&&r.characters.length>0?r.characters:n.cachedHostCharacters,c=At()?.avatar||"",p=i.filter(b=>String(b?.name||"").trim().toLowerCase()===s.toLowerCase()).sort((b,w)=>b?.avatar===c?-1:w?.avatar===c?1:0),h=r.powerUserSettings||globalThis.power_user;if(h){h.persona_allow_multi_connections=!0;const b=document.querySelector("#persona_allow_multi_connections");b&&(b.checked=!0)}const u=typeof n.hostPersonasModule?.setCharacterDedicatedPersonaEntries=="function";for(const b of p)if(u)he(b).length>0&&Object.values(Z().profiles||{}).filter(w=>Array.isArray(w?.boundCharacters)&&w.boundCharacters.some(v=>String(v||"").trim().toLowerCase()===s.toLowerCase())).length>=2&&await n.hostPersonasModule.setCharacterDedicatedPersonaEntries(b.avatar,[],{restoreRemovedToGlobal:!0});else if(b?.avatar&&h){h.persona_descriptions||(h.persona_descriptions={}),h.persona_descriptions[t]||(h.persona_descriptions[t]={description:"",position:0,depth:2,role:0,lorebook:"",title:"",connections:[]}),Array.isArray(h.persona_descriptions[t].connections)||(h.persona_descriptions[t].connections=[]);const w=h.persona_descriptions[t].connections;w.some(v=>v.type==="character"&&v.id===b.avatar)||w.push({type:"character",id:b.avatar})}a||(n.hostPersonasModule?.updatePersonaConnectionsAvatarList?.(),n.hostPersonasModule?.updatePersonaUIStates?.())}catch{}a||(D(),R(),F())}async function ee(t,e,{skipRefresh:a=!1}={}){const s=String(e||"").trim();if(!t||!s)return;const o=lt(t);o.boundCharacters=o.boundCharacters.filter(r=>r.toLowerCase()!==s.toLowerCase());try{const r=Q(),i=Array.isArray(r.characters)&&r.characters.length>0?r.characters:n.cachedHostCharacters,c=At()?.avatar||"",p=i.filter(u=>String(u?.name||"").trim().toLowerCase()===s.toLowerCase()).sort((u,b)=>u?.avatar===c?-1:b?.avatar===c?1:0),h=r.powerUserSettings||globalThis.power_user;for(const u of p){if(u?.avatar&&typeof n.hostPersonasModule?.setCharacterDedicatedPersonaEntries=="function"){const b=he(u),w=b.filter(v=>String(v?.avatar||"").trim()!==t);w.length!==b.length&&await n.hostPersonasModule.setCharacterDedicatedPersonaEntries(u.avatar,w,{restoreRemovedToGlobal:!0})}u?.avatar&&Array.isArray(h?.persona_descriptions?.[t]?.connections)&&(h.persona_descriptions[t].connections=h.persona_descriptions[t].connections.filter(b=>!(b.type==="character"&&b.id===u.avatar)))}a||(n.hostPersonasModule?.updatePersonaConnectionsAvatarList?.(),n.hostPersonasModule?.updatePersonaUIStates?.())}catch{}a||(D(),R(),F())}function Wt(){const t=new Set(et().map(e=>e.avatarId));for(const e of[...n.multiSelectedIds])t.has(e)||n.multiSelectedIds.delete(e);return[...n.multiSelectedIds]}function we(){const t=n.multiSelectedIds.size,e=t>0;document.querySelectorAll("#st_pw_inline_left_panel .st-pw-persona-item[data-avatar-id], #stm_pw_wardrobe_modal .st-pw-persona-item[data-avatar-id]").forEach(a=>{const s=a.getAttribute("data-avatar-id")||"",o=n.multiSelectedIds.has(s);a.classList.toggle("is-multi-checked",o);const r=a.querySelector(".st-pw-multi-check");r&&r.checked!==o&&(r.checked=o)}),document.querySelectorAll(".st-pw-multi-count-num").forEach(a=>{a.textContent=String(t)}),document.querySelectorAll(".st-pw-toggle-multi-btn").forEach(a=>{n.multiSelectMode?(a.classList.add("is-active-mode"),a.innerHTML=`<i class="fa-solid fa-check-double"></i> 完成${t>0?` (${t})`:""}`):(a.classList.remove("is-active-mode"),a.innerHTML='<i class="fa-solid fa-square-check"></i> 多选')}),document.querySelectorAll(".st-pw-multi-group-select, .st-pw-multi-char-select, .st-pw-multi-book-select, .st-pw-multi-fav-on, .st-pw-multi-fav-off, .st-pw-multi-export, .st-pw-multi-delete, .st-pw-multi-clear, [data-pw-needs-selection]").forEach(a=>{a.disabled=!e}),document.querySelectorAll("[data-pw-bulk-gate]").forEach(a=>a.setAttribute("aria-disabled",String(!e)))}async function ja(t){const e=Wt();if(e.length===0)return;const a=Z();if(t==="__new__"){Et({mode:"create_group",preselectedIds:e,onSaved:()=>{n.multiSelectedIds.clear(),F()}});return}if(t==="__ungroup__"){for(const o of e)Ut(lt(o),[]);n.multiSelectedIds.clear(),D(),R(),F(),globalThis.toastr?.success?.(`已清空 ${e.length} 个 User 的全部自定义分组`);return}if(String(t||"").startsWith("remove:")){const o=String(t).slice(7).trim();if(!o)return;for(const r of e)pe(lt(r),o);n.multiSelectedIds.clear(),D(),R(),F(),globalThis.toastr?.success?.(`已将 ${e.length} 个 User 从分组「${o}」移出`);return}const s=String(t||"").replace(/^add:/,"").trim();if(s){a.groups.includes(s)||a.groups.push(s);for(const o of e)Yt(lt(o),s);n.collapsedSections.delete(`group:${s}`),yt(),n.multiSelectedIds.clear(),D(),R(),F(),globalThis.toastr?.success?.(`已将 ${e.length} 个 User 加入分组「${s}」`)}}async function Ua(t){const e=Wt();if(e.length===0||!t)return;if(t==="__clear_all_chars__"){if(!await _t("批量解绑角色卡",`确定清空所选 ${e.length} 个 User 身上的全部角色连线/绑定吗？`))return;const s=et(),o=new Map(s.map(r=>[r.avatarId,r]));for(const r of e){const i=[...o.get(r)?.meta?.boundCharacters||[]];for(const p of i)await ee(r,p,{skipRefresh:!0});const c=lt(r);c.boundCharacters=[];try{const p=Q().powerUserSettings||globalThis.power_user;Array.isArray(p?.persona_descriptions?.[r]?.connections)&&(p.persona_descriptions[r].connections=[])}catch{}}n.hostPersonasModule?.updatePersonaConnectionsAvatarList?.(),n.hostPersonasModule?.updatePersonaUIStates?.(),n.multiSelectedIds.clear(),D(),R(),F(),globalThis.toastr?.success?.(`已清空 ${e.length} 个 User 的全部角色绑定`);return}let a=t;if(t==="__custom_char__"){const s=await ce("批量绑定到角色名","",{subtitle:`将选中的 ${e.length} 个 User 绑定到同一角色组`,placeholder:"输入角色名称…"});if(!s||!s.trim())return;a=s.trim()}await vt();for(const s of e)await xt(s,a,{skipRefresh:!0});n.hostPersonasModule?.updatePersonaConnectionsAvatarList?.(),n.hostPersonasModule?.updatePersonaUIStates?.(),n.collapsedSections.delete(`char:${a}`),yt(),n.multiSelectedIds.clear(),D(),R(),F(),globalThis.toastr?.success?.(`已将 ${e.length} 个 User 绑定到角色「${a}」`)}async function zs(t){if(!t)return!1;const e=et().find(o=>o.avatarId===t),a=[...e?.meta?.boundCharacters||[]];if(a.length===0||!await _t("清空绑定角色卡",`确定清空「${e?.name||t}」绑定的全部 ${a.length} 张角色卡吗？`))return!1;await vt();for(const o of a)await ee(t,o,{skipRefresh:!0});const s=lt(t);s.boundCharacters=[];try{const o=Q().powerUserSettings||globalThis.power_user;Array.isArray(o?.persona_descriptions?.[t]?.connections)&&(o.persona_descriptions[t].connections=[])}catch{}return n.expandedBoundCharsForAvatar.delete(t),n.hostPersonasModule?.updatePersonaConnectionsAvatarList?.(),n.hostPersonasModule?.updatePersonaUIStates?.(),D(),R(),F(),globalThis.toastr?.success?.(`已清空「${e?.name||t}」的 ${a.length} 个角色绑定`),!0}async function Oa(t){const e=Wt();if(e.length===0||!t)return;const a=t==="__clear_book__"?"":String(t).trim();await vt();for(const s of e)await xe(s,{lorebook:a},{deferCommit:!0});D(),R(),F(),globalThis.toastr?.success?.(a?`已为 ${e.length} 个 User 批量绑定主世界书「${a}」`:`已解绑 ${e.length} 个 User 的主世界书`)}function Ra(t){const e=Wt();if(e.length!==0){for(const a of e){const s=lt(a);s.favorite=!!t}D(),R(),F(),globalThis.toastr?.success?.(t?`已批量收藏 ${e.length} 个 User`:`已取消 ${e.length} 个 User 的收藏`)}}async function Da(t=null){const e=t?[t]:Wt();if(e.length===0)return;const a=bt(),s=[],o=[];for(const f of e)f==="user-default.png"||f===a||f.startsWith("luker_dedicated__")?s.push(f):o.push(f);if(o.length===0){globalThis.toastr?.warning?.("当前正在使用的人设与系统默认人设受保护，不可在批量操作中直接删除");return}const r=et(),i=new Map(r.map(f=>[f.avatarId,f.name])),c=o.slice(0,6).map(f=>i.get(f)||f).join("、"),p=s.length>0?`
（已自动跳过 ${s.length} 个当前使用中/默认保护人设）`:"";if(!await _t(t?"删除人设":`批量删除 ${o.length} 个人设`,`确定永久删除「${c}${o.length>6?"…":""}」共 ${o.length} 个人设及其头像吗？此操作不可撤销！${p}`))return;const h=Q(),u=typeof h.getRequestHeaders=="function"?h.getRequestHeaders():{"Content-Type":"application/json"},b=h.powerUserSettings||globalThis.power_user||{},w=Z();let v=0;for(const f of o)if(f!==bt())try{(await fetch("/api/avatars/delete",{method:"POST",headers:u,body:JSON.stringify({avatar:f})})).ok&&(v++,n.wardrobeDrafts.delete(f),b.personas&&delete b.personas[f],b.persona_descriptions&&delete b.persona_descriptions[f],b.default_persona===f&&(b.default_persona=null),delete w.profiles[f],w.avatarUrlCache&&delete w.avatarUrlCache[f],n.multiSelectedIds.delete(f))}catch(C){console.warn(`[${tt}] 批量删除 ${f} 跳过:`,C)}await gt();try{await n.hostPersonasModule?.getUserAvatars?.(!0,bt())}catch{}if(D(),R(),F(),v===0){globalThis.toastr?.warning?.("未删除任何人设，请确认它没有在使用中。");return}globalThis.toastr?.success?.(`已删除 ${v} 个人设${s.length?`（保留 ${s.length} 个受保护项）`:""}`)}async function fe(t,{allowChatAutoLock:e=!1,skipRefresh:a=!1}={}){if(!t)return!1;await vt();const s=et().find(A=>A.avatarId===t),o=()=>{try{const A=lt(t);A.lastUsedAt=Date.now(),R()}catch{}},r=Q(),i=r?.powerUserSettings||globalThis.power_user,c=r?.chatMetadata||globalThis.chat_metadata,p=!e&&!!(c&&typeof c=="object"),h=p?Object.hasOwn(c,"persona"):!1,u=p?c.persona:void 0,b=p?Object.hasOwn(c,"last_user_persona"):!1,w=p&&c.last_user_persona?structuredClone(c.last_user_persona):void 0,v=p?Object.hasOwn(c,"luker_last_user_persona"):!1,f=p&&c.luker_last_user_persona?structuredClone(c.luker_last_user_persona):void 0,C=i?.persona_auto_lock,y=()=>{p&&(i&&(i.persona_auto_lock=C),c&&(h?c.persona=u:delete c.persona,b?c.last_user_persona=w:delete c.last_user_persona,v?c.luker_last_user_persona=f:delete c.luker_last_user_persona))};p&&i&&(i.persona_auto_lock=!1);try{if(typeof n.hostPersonasModule?.setUserAvatar=="function")return await n.hostPersonasModule.setUserAvatar(t,p?{syncChatPersona:!1}:void 0),y(),o(),globalThis.toastr?.success?.(`已切换：${s?.name||t}`),a||F(),!0;const A=CSS.escape?CSS.escape(t):t.replaceAll('"','\\"'),E=document.querySelector(`#user_avatar_block .avatar-container[data-avatar-id="${A}"]`);if(E)return E.click(),y(),o(),globalThis.toastr?.success?.(`已切换：${s?.name||t}`),a||F(),!0;try{if(typeof r.executeSlashCommandsWithOptions=="function")return await r.executeSlashCommandsWithOptions(`/persona-set mode=lookup "${t}"`),y(),o(),globalThis.toastr?.success?.(`已切换：${s?.name||t}`),a||F(),!0}catch(S){console.warn(`[${tt}] /persona-set 切换失败:`,S)}}finally{y()}return!1}async function xe(t,{description:e,lorebook:a},{deferCommit:s=!1}={}){try{const o=Q(),r=o.powerUserSettings||globalThis.power_user,i=t===bt(),c=!!(r?.personas&&Object.hasOwn(r.personas,t));if(r&&((c||!r.persona_descriptions?.[t])&&(r.persona_descriptions||(r.persona_descriptions={}),c&&!r.persona_descriptions[t]&&(r.persona_descriptions[t]={description:"",position:0,depth:2,role:0,lorebook:"",title:"",connections:[]})),e!==void 0&&(r.persona_descriptions?.[t]&&(r.persona_descriptions[t].description=e),i&&(r.persona_description=e)),a!==void 0&&(r.persona_descriptions?.[t]&&(r.persona_descriptions[t].lorebook=a),i&&(r.persona_description_lorebook=a))),typeof n.hostPersonasModule?.setCharacterDedicatedPersonaEntries=="function"){const p=Array.isArray(o.characters)?o.characters:[];for(const h of p){if(!h?.avatar)continue;const u=he(h),b=u.findIndex(w=>String(w?.avatar||"").trim()===t);if(b!==-1){const w=u.map((v,f)=>f!==b?v:{...v,...e!==void 0?{description:e}:{},...a!==void 0?{lorebook:a}:{}});await n.hostPersonasModule.setCharacterDedicatedPersonaEntries(h.avatar,w)}}}if(i){if(e!==void 0){const p=document.querySelector("#persona_description");p&&p.value!==e&&(p.value=e,p.dispatchEvent(new Event("input",{bubbles:!0})))}if(a!==void 0){const p=document.querySelector("#persona_lore_button");p&&p.classList.toggle("world_set",!!a);const h=document.querySelector("#persona_description_lorebook");h&&(h.value=a||"")}n.hostPersonasModule?.setPersonaDescription?.()}return s||(R(),F()),!0}catch(o){return console.error(`[${tt}] 更新 Persona 数据失败:`,o),!1}}async function Wa(t,e,a=null){const s=String(e||"").trim();if(!t||!s)return null;let o=t.description||"";if(t.isActive){const c=document.querySelector("#persona_description");c&&typeof c.value=="string"&&(o=c.value)}const r=t.lorebook||"",i={};if(r)try{const c=await ge(r);for(const[p,h]of Object.entries(c?.entries||{}))h&&typeof h=="object"&&(i[p]={disable:!!h.disable,constant:!!h.constant})}catch(c){console.warn(`[${tt}] 快照读取主世界书条目状态跳过:`,c)}return{id:a||`preset_${Date.now()}_${Math.random().toString(36).slice(2,6)}`,name:s,updatedAt:Date.now(),description:o,lorebook:r,primaryEntryStates:i,extraWorldbooks:structuredClone(t.meta.extraWorldbooks||[]),traits:structuredClone(t.meta.traits||[])}}async function Te(t,e,{skipRefresh:a=!1}={}){if(!t)return!1;const s=lt(t.avatarId),o=s.presets.find(p=>p.id===e);if(!o)return!1;s.extraWorldbooks=structuredClone(o.extraWorldbooks||[]),s.traits=structuredClone(o.traits||[]),s.activePresetId=o.id;const r=o.lorebook!==void 0?o.lorebook:t.lorebook,i=o.description!==void 0?o.description:t.description;await xe(t.avatarId,{description:i,lorebook:r},{deferCommit:!0});const c=o.primaryEntryStates;if(r&&c&&typeof c=="object"&&Object.keys(c).length>0)try{const p=await ge(r);let h=!1;for(const[u,b]of Object.entries(c))p?.entries?.[u]&&b&&(!!p.entries[u].disable!=!!b.disable&&(p.entries[u].disable=!!b.disable,h=!0),!!p.entries[u].constant!=!!b.constant&&(p.entries[u].constant=!!b.constant,h=!0));h&&await Tt(r,p)}catch(p){console.warn(`[${tt}] 还原快照主世界书条目开关失败:`,p)}return R(),a||F(),globalThis.toastr?.success?.(`已切换至状态快照「${o.name}」`),!0}async function na(t,{customName:e="",fromPreset:a=null}={}){if(!t)return null;await vt();const s=a?`${t.name} (${a.name})`:`${t.name} (变体)`,o=e||await ce("输入克隆出的新 User 变体名称",s,{subtitle:"将连同头像、头像轮换、世界书、随身设定与状态快照完整克隆"});if(!o||!o.trim())return null;const r=o.trim(),i=r.replace(/[^a-zA-Z0-9]/g,"").slice(0,20)||"variant",c=`${Date.now()}-${i}.png`,p=Q(),h=p.powerUserSettings;try{let S=null;for(const L of[t.avatarUrl,`/User Avatars/${encodeURIComponent(t.avatarId)}`,"/img/ai4.png"])if(L)try{const _=await fetch(L);if(_.ok){S=await _.blob();break}}catch{}if(S){const L=new File([S],"avatar.png",{type:S.type||"image/png"}),_=new FormData;_.append("avatar",L),_.append("overwrite_name",c);const k=typeof p.getRequestHeaders=="function"?{...p.getRequestHeaders({omitContentType:!0})}:{};delete k["Content-Type"],delete k["content-type"],await fetch("/api/avatars/upload",{method:"POST",headers:k,cache:"no-cache",body:_})}}catch(S){console.warn(`[${tt}] 克隆头像上传警告（将继续写入人设记录）:`,S)}const u=a&&a.description!==void 0?a.description:t.description||"",b=a&&a.lorebook!==void 0?a.lorebook:t.lorebook||"",w=h?.persona_descriptions?.[t.avatarId]||{},v=w.position??0,f=w.depth??2,C=w.role??0;if(typeof n.hostPersonasModule?.initPersona=="function")try{await n.hostPersonasModule.initPersona(c,r,u,"",{position:v,depth:f,role:C,lorebook:b})}catch{}h&&(h.personas||(h.personas={}),h.persona_descriptions||(h.persona_descriptions={}),h.personas[c]=r,h.persona_descriptions[c]={description:u,position:v,depth:f,role:C,lorebook:b,title:"",connections:structuredClone(w.connections||[])});const y=Z(),A=t.meta,E=ot(A);y.profiles[c]={favorite:!!A.favorite,group:E[0]||"",groups:[...E],tags:[...A.tags||[]],boundCharacters:[...A.boundCharacters||[]],note:A.note||"",extraWorldbooks:structuredClone(a?a.extraWorldbooks||[]:A.extraWorldbooks||[]),traits:structuredClone(a?a.traits||[]:A.traits||[]),presets:structuredClone(A.presets||[]),activePresetId:a?a.id:A.activePresetId||""};for(const S of A.boundCharacters||[])await xt(c,S);hs(t.avatarId,c),R(),n.diskAvatarSet instanceof Set&&n.diskAvatarSet.add(c),await gt();try{await n.hostPersonasModule?.getUserAvatars?.(!0,c)}catch{}return n.selectedAvatarId=c,F(),globalThis.toastr?.success?.(`已完整克隆变体「${r}」`),c}function Gs(t){return new Promise((e,a)=>{if(typeof FileReader=="function"){const s=new FileReader;s.onload=()=>e(String(s.result||"")),s.onerror=()=>a(s.error||new Error("FileReader 读取失败")),s.readAsDataURL(t);return}t.arrayBuffer().then(s=>{const o=new Uint8Array(s);let r="";for(let c=0;c<o.length;c++)r+=String.fromCharCode(o[c]);const i=typeof btoa=="function"?btoa(r):globalThis.Buffer?.from(s).toString("base64")||"";e(`data:${t.type||"image/png"};base64,${i}`)}).catch(a)})}function Vs(t){const e=String(t||"").trim().match(/^data:([^;,]+)?(;base64)?,(.*)$/s);if(!e)return null;const a=e[1]||"image/png",s=!!e[2],o=e[3]||"";try{if(s){const r=typeof atob=="function"?atob(o):globalThis.Buffer?.from(o,"base64").toString("binary")||"",i=new Uint8Array(r.length);for(let c=0;c<r.length;c++)i[c]=r.charCodeAt(c);return new Blob([i],{type:a})}return new Blob([decodeURIComponent(o)],{type:a})}catch{return null}}async function Ks(t){const e=/^https?:\/\//i.test(String(t.avatarUrl||""))?String(t.avatarUrl):"";if(String(t.avatarUrl||"").startsWith("data:image/")&&!ht(t.avatarUrl))return{avatarDataUri:t.avatarUrl,externalAvatarUrl:e};const a=[`/User Avatars/${encodeURIComponent(t.avatarId)}`,t.avatarUrl].filter(Boolean);for(const s of a)try{const o=await fetch(s);if(!o.ok)continue;const r=await o.blob();if(!r||r.size<=68)continue;const i=await Gs(r);if(i&&!ht(i))return{avatarDataUri:i,externalAvatarUrl:e}}catch{}return{avatarDataUri:"",externalAvatarUrl:e}}function Js(t,e){if(document.querySelector("dialog.st-pw-share-options[open]"))return Promise.resolve(null);Ae();const a=document.createElement("dialog");return a.setAttribute("data-stn-part","dialog"),a.dataset.stnDialog="prompt",a.className="st-pw-share-options",a.setAttribute("aria-labelledby","st-pw-share-options-title"),a.innerHTML=`
    <form method="dialog">
      <h3 id="st-pw-share-options-title">导出人设分享包</h3>
      <p>人设和头像会照常导出。还想一起带走什么？</p>
      ${t?`<label><input data-stn-part="check" type="checkbox" name="worldbooks"><span>关联世界书 <small>${t} 本</small></span></label>`:""}
      ${e?`<label><input data-stn-part="check" type="checkbox" name="rotation"><span>头像轮换池 <small>${e} 张图片及轮换设置 · 文件会变大</small></span></label>`:""}
      <footer>
        <button type="button" class="menu_button st-pw-mini-btn" data-stn-action="secondary" autofocus>取消</button>
        <button data-stn-intent="export" type="submit" class="menu_button st-pw-mini-btn st-pw-primary-btn" data-stn-action="primary" value="export">导出</button>
      </footer>
    </form>`,document.body.append(a),new Promise(s=>{a.querySelector('button[type="button"]').addEventListener("click",()=>a.close()),a.addEventListener("close",()=>{const o=a.returnValue==="export"?{worldbooks:a.querySelector('input[name="worldbooks"]')?.checked===!0,rotation:a.querySelector('input[name="rotation"]')?.checked===!0}:null;a.remove(),s(o)},{once:!0});try{a.showModal()}catch{a.remove(),globalThis.toastr?.error?.("当前浏览器无法打开导出选项"),s(null)}})}async function qe(t,e=[]){try{return await Qs(t,e)}catch{return Bt("error","人设导出失败，请检查文件大小和头像。"),!1}}async function Qs(t,e){const a=(Array.isArray(t)?t:[t]).map(S=>String(S||"").trim()).filter(Boolean);if(a.length===0)return globalThis.toastr?.warning?.("请先选择要导出的 User 人设"),!1;const s=et(),o=new Map(s.map(S=>[S.avatarId,S])),r=a.map(S=>o.get(S)).filter(Boolean);if(r.length===0)return globalThis.toastr?.warning?.("未找到要导出的 User 人设"),!1;const i=await ps("人设",r.length);if(!i)return!1;const c=new Set;for(const S of r){S.lorebook&&c.add(S.lorebook);for(const L of S.meta?.extraWorldbooks||[])L?.name&&c.add(L.name);for(const L of S.meta?.presets||[])L?.lorebook&&c.add(L.lorebook)}const p=new Map(r.map(S=>[S.avatarId,ma({kind:"persona",id:S.avatarId})])),h=new Set([...p.values()].flatMap(S=>S.images.map(L=>L.path))).size,u=h?await Js(c.size,h):{rotation:!1,worldbooks:c.size>0&&await _t("附带打包关联世界书？",`所选人设关联了 ${c.size} 本世界书。点「确定」一并打包；点「取消」只导出人设和头像。`)};if(!u)return!1;const b=u.rotation?Cs():null,w=Q().powerUserSettings||globalThis.power_user||{},v=[];for(const S of r){let L=S.description||"";if(S.isActive){const $=document.querySelector("#persona_description");$&&typeof $.value=="string"&&(L=$.value)}const _=w.persona_descriptions?.[S.avatarId]||{},{avatarDataUri:k,externalAvatarUrl:l}=await Ks(S);let d;if(b)try{d=await b.add(p.get(S.avatarId))}catch($){return globalThis.toastr?.error?.(`没有导出分享包：${$.message}。也可以取消勾选头像轮换池再导出。`),!1}const m=[...new Set([...ot(S.meta),...e.filter($=>$.members.some(T=>T.avatarId===S.avatarId)).map($=>$.name)])];v.push({name:S.name,...d?{avatarRotation:d}:{},originalAvatarId:S.avatarId,avatarDataUri:k,externalAvatarUrl:l,description:L,lorebook:S.lorebook||"",position:_.position??0,depth:_.depth??2,role:_.role??0,title:_.title??S.title??"",profile:{favorite:!!S.meta?.favorite,group:m[0]||"",groups:m,tags:[...S.meta?.tags||[]],note:S.meta?.note||"",extraWorldbooks:structuredClone(S.meta?.extraWorldbooks||[]),traits:structuredClone(S.meta?.traits||[]),presets:structuredClone(S.meta?.presets||[]),activePresetId:S.meta?.activePresetId||""}})}const f={};if(u.worldbooks)for(const S of c)try{const L=await ge(S);L&&typeof L=="object"&&(f[S]=L)}catch(L){console.warn(`[${tt}] 导出分享包读取世界书「${S}」跳过:`,L)}const C={format:"st-persona-wardrobe-share-pack",version:1,exportedAt:new Date().toISOString(),personas:v,bundledWorldbooks:f,...b?.assets.length?{rotationImages:b.assets}:{}},y=new Date().toISOString().slice(0,10);let A=`persona-share-pack-${v.length}items-${y}.json`;v.length===1&&(A=`persona-share-${String(v[0].name||"user").replace(/[\\/:*?"<>|]/g,"_").trim().slice(0,32)||"user"}.json`);const E=new TextEncoder().encode(JSON.stringify(C,null,2));if(i==="zip"){if(E.length>128*1024*1024)throw Error("分享包超过 128 MB，请分批导出。");const S=gs([{path:A,data:E}]);await ba(new Blob([S],{type:"application/zip"}),A.replace(/\.json$/,".zip"),"zip")}else await ba(new Blob([E],{type:"application/json"}),A,"json");return globalThis.toastr?.success?.(`已导出 ${v.length} 个人设分享包${Object.keys(f).length?`（含 ${Object.keys(f).length} 本世界书）`:""}${b?.assets.length?`（含 ${b.assets.length} 张轮换图片）`:""}`),!0}async function Fa(t){if(!t||typeof t!="object")throw new Error("无效的 JSON 文件内容");if(!Array.isArray(t.personas)&&t.profiles&&typeof t.profiles=="object"){const b=Z();return Array.isArray(t.groups)&&(b.groups=[...new Set([...b.groups,...t.groups])]),Object.assign(b.profiles,t.profiles),D(),R(),F(),globalThis.toastr?.success?.("检测到整库配置备份，已合并恢复分组与配置"),[]}if(!Array.isArray(t.personas)||t.personas.length===0)throw new Error("分享包中未找到有效的人设数据 (personas)");await vt();const e=Q(),a=e.powerUserSettings||globalThis.power_user,s=Z();let o=0;if(t.bundledWorldbooks&&typeof t.bundledWorldbooks=="object"){const b=new Set(Ye());for(const[w,v]of Object.entries(t.bundledWorldbooks)){const f=String(w||"").trim();if(!(!f||!v||typeof v!="object")&&!b.has(f))try{await Tt(f,v),b.add(f),o++}catch(C){console.warn(`[${tt}] 导入附带世界书「${f}」跳过:`,C)}}}const r=Ls(t.rotationImages,$s);let i=0;const c=[];let p=0,h=Date.now();for(let b=0;b<t.personas.length;b++){const w=t.personas[b];if(!w||typeof w!="object")continue;const v=String(w.name||`导入人设_${b+1}`).trim()||`导入人设_${b+1}`,f=v.replace(/[^a-zA-Z0-9]/g,"").slice(0,18)||"persona";let C;do C=String(h++)+"-"+f+".png";while(Object.hasOwn(a?.personas??{},C)||n.diskAvatarSet?.has(C));let y=w.avatarDataUri?Vs(w.avatarDataUri):null,A=!!(y&&y.size>68);if(!y)try{const P=await fetch("/img/ai4.png");P.ok&&(y=await P.blob())}catch{}if(!y){p++;continue}try{const P=new File([y],"avatar.png",{type:y.type||"image/png"}),j=new FormData;j.append("avatar",P),j.append("overwrite_name",C);const N=typeof e.getRequestHeaders=="function"?{...e.getRequestHeaders({omitContentType:!0})}:{};if(delete N["Content-Type"],delete N["content-type"],!(await fetch("/api/avatars/upload",{method:"POST",headers:N,cache:"no-cache",body:j})).ok)throw Error("头像上传失败")}catch{p++;continue}const E=String(w.description??""),S=String(w.lorebook??""),L=Number.isFinite(Number(w.position))?Number(w.position):0,_=Number.isFinite(Number(w.depth))?Number(w.depth):2,k=Number.isFinite(Number(w.role))?Number(w.role):0,l=String(w.title??"");if(typeof n.hostPersonasModule?.initPersona=="function")try{await n.hostPersonasModule.initPersona(C,v,E,l,{position:L,depth:_,role:k,lorebook:S})}catch{}a&&(a.personas||(a.personas={}),a.persona_descriptions||(a.persona_descriptions={}),a.personas[C]=v,a.persona_descriptions[C]={description:E,position:L,depth:_,role:k,lorebook:S,title:l,connections:[]});const d=w.profile&&typeof w.profile=="object"?w.profile:{},m=ot(d);for(const P of m)s.groups.includes(P)||s.groups.push(P),n.collapsedSections.delete(`group:${P}`);!A&&/^https?:\/\//i.test(String(w.externalAvatarUrl||""))&&(s.avatarUrlCache[C]=String(w.externalAvatarUrl)),s.profiles[C]={favorite:!!d.favorite,group:m[0]||"",groups:[...m],tags:Array.isArray(d.tags)?d.tags.map(P=>String(P).trim()).filter(Boolean):[],boundCharacters:[],note:String(d.note||""),extraWorldbooks:Array.isArray(d.extraWorldbooks)?structuredClone(d.extraWorldbooks):[],traits:Array.isArray(d.traits)?structuredClone(d.traits):[],presets:Array.isArray(d.presets)?structuredClone(d.presets):[],activePresetId:String(d.activePresetId||""),lastUsedAt:Date.now(),usageStats:{chats:{},extraLiveMs:0}};const{rotation:$,skipped:T}=await r(w.avatarRotation);$&&ws({kind:"persona",id:C},$),i+=T,n.diskAvatarSet instanceof Set&&n.diskAvatarSet.add(C),c.push(C)}yt(),R(),await gt();const u=c[c.length-1]||"";if(u){try{await n.hostPersonasModule?.getUserAvatars?.(!0,bt()||u)}catch{}n.selectedAvatarId=u}return D(),F(),globalThis.toastr?.success?.(`成功导入 ${c.length} 个人设${o?`（自动补齐 ${o} 本世界书）`:""}`),p&&Bt("warning","有 "+p+" 个人设的头像上传失败，已跳过。"),i&&globalThis.toastr?.warning?.(`有 ${i} 张轮换图片无法恢复；人设和其他可用图片已导入。`),c}function Ha(t=""){let e=document.querySelector("#st_pw_share_pack_file_input");e||(e=document.createElement("input"),e.type="file",e.id="st_pw_share_pack_file_input",e.accept=".json,.zip,.rar,application/json",e.multiple=!0,e.style.display="none",e.addEventListener("click",a=>a.stopPropagation()),e.addEventListener("change",async a=>{const s=e.dataset.targetGroup,o=Array.from(a.target.files??[]);if(o.length)try{const r=[];for(const c of await us(o)){if(!/\.json$/i.test(c.name))continue;const p=JSON.parse((await c.text()).replace(/^\uFEFF/,"")),h=_s(p);if(h){if(s)for(const u of h.personas){const b=u.profile&&typeof u.profile=="object"?u.profile:{};Ut(b,[...ot(b),s]),u.profile=b}r.push(h)}else o.length===1&&/\.json$/i.test(o[0].name)&&p?.profiles&&r.push(p)}if(!r.length)throw Error("没有找到人设分享包或酒馆人设备份。");const i=r.reduce((c,p)=>c+(p.personas?.length??0),0);if(i&&!await _t("导入 User 人设","将新建 "+i+" 个人设，保留分享包里的分组，不覆盖已有同名人设。"))return;for(const c of r)await Fa(c)}catch(r){globalThis.toastr?.error?.(`导入分享包失败：${r.message}`)}finally{e.value=""}}),document.body.appendChild(e)),e.dataset.targetGroup=t,e.click()}async function Pe(t,{fromWardrobeModal:e=!1,uid:a=null}={}){const s=String(t||"").trim();if(!s)return globalThis.toastr?.warning?.("当前未绑定世界书"),!1;await vt();const o=a!=null&&String(a).trim()!=="";let r=!1,i=!1;if(o&&typeof globalThis.__TAURITAVERN__?.api?.worldInfo?.openEntry=="function")try{const c=Number.isFinite(Number(a))?Number(a):String(a).trim();(await globalThis.__TAURITAVERN__.api.worldInfo.openEntry({world:s,uid:c}))?.opened&&(r=!0,i=!0)}catch(c){console.warn(`[${tt}] TauriTavern worldInfo.openEntry 降级:`,c)}if(!r&&typeof n.hostWorldInfoModule?.openWorldInfoEditor=="function")try{await n.hostWorldInfoModule.openWorldInfoEditor(s),r=!0}catch{}if(!r){const c=document.querySelector("#WorldInfo")||document.querySelector("#world_info");c&&!Ba(c)&&(document.querySelector("#WIDrawerIcon")||document.querySelector("#WI_button .drawer-toggle")||document.querySelector("#WI_button"))?.click();try{const h=Q();typeof h.reloadWorldInfoEditor=="function"&&h.reloadWorldInfoEditor(s,!0)}catch{}const p=document.querySelector("#world_editor_select");if(p){let h=null;for(const u of p.options){const b=(u.textContent||"").trim(),w=(u.value||"").trim();if(b===s||w===s){h=u.value;break}}h!==null&&(p.value=h,globalThis.jQuery?globalThis.jQuery(p).trigger("change"):p.dispatchEvent(new Event("change",{bubbles:!0})),r=!0)}}if(!r)return globalThis.toastr?.warning?.(`未找到世界书「${s}」`),!1;if(o&&!i){const c=String(a).trim();setTimeout(()=>{try{const p=CSS.escape?CSS.escape(c):c.replaceAll('"','\\"'),h=document.querySelector(`#world_popup_entries_list .world_entry[uid="${p}"], #world_popup_entries_list [uid="${p}"]`);h instanceof HTMLElement&&(h.scrollIntoView({behavior:"smooth",block:"center"}),h.style.outline="2px solid rgba(255, 215, 110, 0.75)",setTimeout(()=>{h.style.outline=""},1800))}catch{}},220)}if(e){const c=document.querySelector("#stm_pw_wardrobe_modal");c&&!c.classList.contains("st-pw-hidden")?(c.classList.add("st-pw-hidden"),oa(s,{returnTo:"modal"})):oa(s,{returnTo:"native"})}else oa(s,{returnTo:"native"});return!0}function Ba(t){if(!t)return!1;const e=window.getComputedStyle(t);return e.display!=="none"&&e.visibility!=="hidden"&&t.offsetHeight>0}function Gt(t){!t||t.dataset.backdropBound==="1"||(t.dataset.backdropBound="1",t.addEventListener("click",e=>{e.target===t&&!t.classList.contains("stm-embedded-wardrobe")&&t.classList.add("st-pw-hidden")}),t.addEventListener("mousedown",e=>{e.stopPropagation()}),t.addEventListener("touchstart",e=>{e.stopPropagation()},{passive:!0}))}function za(){const t=["#st_pw_group_member_modal","#st_pw_chat_picker_modal","#st_pw_preview_modal","#st_pw_wb_inspector_modal","#stm_pw_wardrobe_modal"];for(const e of t){const a=document.querySelector(e);if(!(a&&e==="#stm_pw_wardrobe_modal"&&a.classList.contains("stm-embedded-wardrobe"))&&a&&!a.classList.contains("st-pw-hidden"))return a.classList.add("st-pw-hidden"),!0}return!1}function ae({fromWandClick:t=!1}={}){if(se(),!t){const s=document.querySelector("#extensionsMenu"),o=document.querySelector("#extensionsMenuButton");s&&window.getComputedStyle(s).display!=="none"&&(o?o.click():s.style.display="none")}(!n.diskAvatarFetched||!n.diskAvatarSet||n.diskAvatarSet.size===0)&&gt().then(()=>{D(),F()});const e=document.querySelector("#PersonaManagement"),a=document.querySelector("#persona-management-button > .drawer-toggle")||document.querySelector("#persona-management-button .drawer-icon");return e&&a?(e.classList.contains("openDrawer")||a.click(),Ft(),!0):(Me(),!1)}function oa(t,{returnTo:e="native"}={}){se();const a=document.createElement("div");a.dataset.stnPart="float-tools",a.id="st_pw_return_pill",a.className="menu_button st-pw-return-pill",a.innerHTML=`
    <span class="st-pw-return-pill-main" title="返回 User 人设栏目">
      <i class="fa-solid fa-arrow-left"></i>
      <span>返回人设管理 (${q(t)})</span>
    </span>
    <span class="st-pw-return-pill-close" title="关闭此悬浮按钮">
      <i class="fa-solid fa-xmark"></i>
    </span>
  `,a.querySelector(".st-pw-return-pill-main")?.addEventListener("click",s=>{s.stopPropagation(),se(),e==="modal"?Me():ae()}),a.querySelector(".st-pw-return-pill-close")?.addEventListener("click",s=>{s.stopPropagation(),se()}),document.body.appendChild(a),n.minimizedReturnPill=a}function se(){n.minimizedReturnPill&&(n.minimizedReturnPill.remove(),n.minimizedReturnPill=null),document.querySelector("#st_pw_return_pill")?.remove()}async function ge(t){const e=String(t||"").trim();if(!e)throw new Error("世界书名称为空");const a=Q();if(typeof a.loadWorldInfo=="function"){const i=await a.loadWorldInfo(e);if(i&&typeof i=="object")return(!i.entries||typeof i.entries!="object")&&(i.entries={}),n.worldbookCache.set(e,{fetchedAt:Date.now(),data:i}),i}const s=typeof a.getRequestHeaders=="function"?a.getRequestHeaders():{"Content-Type":"application/json"},o=await fetch("/api/worldinfo/get",{method:"POST",headers:s,body:JSON.stringify({name:e})});if(!o.ok)throw new Error(`读取世界书「${e}」失败 (HTTP ${o.status})`);const r=await o.json();if(!r||typeof r!="object")throw new Error(`世界书「${e}」返回格式无效`);return(!r.entries||typeof r.entries!="object")&&(r.entries={}),n.worldbookCache.set(e,{fetchedAt:Date.now(),data:r}),r}async function Tt(t,e){const a=String(t||"").trim();if(!a||!e)throw new Error("世界书名称或数据为空");const s=Q();if(typeof s.saveWorldInfo=="function")return await s.saveWorldInfo(a,e,!0),n.worldbookCache.set(a,{fetchedAt:Date.now(),data:e}),s.reloadWorldInfoEditor?.(a,!1),!0;const o=typeof s.getRequestHeaders=="function"?s.getRequestHeaders():{"Content-Type":"application/json"},r=await fetch("/api/worldinfo/edit",{method:"POST",headers:o,body:JSON.stringify({name:a,data:e})});if(!r.ok)throw new Error(`保存世界书「${a}」失败 (HTTP ${r.status})`);n.worldbookCache.set(a,{fetchedAt:Date.now(),data:e});const i=document.querySelector("#world_editor_select");if(i){const c=i.options?.[i.selectedIndex];c&&(c.textContent.trim()===a||c.value===a)&&globalThis.jQuery?.(i).trigger("change")}return!0}async function Zs(t){const e=String(t||"").trim();if(!e){globalThis.toastr?.warning?.("请先选择一本世界书");return}let a=document.querySelector("#st_pw_wb_inspector_modal");a||(a=document.createElement("div"),a.id="st_pw_wb_inspector_modal",a.dataset.stnPart="overlay",a.className="st-pw-modal-backdrop",document.body.appendChild(a)),ye(a),Gt(a),a.classList.remove("st-pw-hidden"),a.innerHTML=`
    <div data-stn-part="dialog" data-stn-dialog="picker" class="st-pw-wb-dialog" role="dialog" aria-modal="true">
      <div class="st-pw-modal-header">
        <div class="st-pw-header-left">
          <span class="st-pw-modal-title">${q(e)}</span>
          <span class="st-pw-header-meta">读取中…</span>
        </div>
        <div class="st-pw-modal-header-actions">
          <button data-stn-action="tool" type="button" class="menu_button st-pw-mini-btn st-pw-close-wb-modal" title="关闭"><i class="fa-solid fa-xmark"></i> 关闭</button>
        </div>
      </div>
      <div class="st-pw-wb-body st-pw-loading-state">
        正在加载「${q(e)}」…
      </div>
    </div>
  `,a.querySelector(".st-pw-close-wb-modal")?.addEventListener("click",()=>{a.classList.add("st-pw-hidden")});try{const s=await ge(e);Ys(a,e,s)}catch(s){const o=a.querySelector(".st-pw-wb-body");o&&(o.innerHTML=`
        <div class="st-pw-error-box">
          <p>读取失败：${q(s.message)}</p>
          <button type="button" data-stn-action="tool" class="menu_button st-pw-fallback-jump-btn">
            在酒馆世界书编辑器中打开
          </button>
        </div>
      `,o.querySelector(".st-pw-fallback-jump-btn")?.addEventListener("click",()=>{a.classList.add("st-pw-hidden"),Pe(e,{fromWardrobeModal:!0})}))}}function Ys(t,e,a){let s="",o="all",r=null;function i(){const u=a.entries||{};return Object.entries(u).map(([b,w])=>({_key:b,uid:w.uid??Number(b),comment:String(w.comment??""),keyList:Array.isArray(w.key)?w.key:[],content:String(w.content??""),constant:!!w.constant,disable:!!w.disable,order:Number(w.order??100),depth:Number(w.depth??4),raw:w})).sort((b,w)=>w.order-b.order||Number(b.uid)-Number(w.uid))}let c=[];function p(u=!1){const b=i(),w=b.filter(_=>!_.disable).length,v=b.filter(_=>!_.disable&&_.constant).length,f=w-v,C=b.length-w,y=s.trim().toLowerCase();c=b.filter(_=>o==="enabled"&&_.disable||o==="constant"&&(_.disable||!_.constant)||o==="keyword"&&(_.disable||_.constant)||o==="disabled"&&!_.disable?!1:y?_.comment.toLowerCase().includes(y)||_.keyList.join(", ").toLowerCase().includes(y)||_.content.toLowerCase().includes(y):!0);const A=`${c.length===0?'<div class="st-pw-empty-state">无匹配条目</div>':c.map(_=>{const k=r===String(_._key),l=_.constant?"is-constant":"is-keyword",d=_.constant?"常驻":"关键词",m=_.constant?"":_.keyList.length?_.keyList.join(", "):"未设关键词";return`
                      <div data-stn-part="subsection" class="st-pw-wb-row ${_.disable?"is-disabled":""} ${k?"is-expanded":""}" data-entry-key="${g(_._key)}">
                        <div class="st-pw-wb-row-bar">
                          <input data-stn-part="check" type="checkbox" class="st-pw-wb-toggle-enable" data-entry-key="${g(_._key)}" ${_.disable?"":"checked"} title="启用/停用" />
                          <button type="button" data-stn-action="choice" aria-pressed="${!!_.constant}" class="st-pw-mode-tag ${l} st-pw-wb-toggle-constant" data-entry-key="${g(_._key)}" title="点击切换常驻 / 关键词触发">
                            <span class="st-pw-dot"></span>${d}
                          </button>
                          <div class="st-pw-wb-row-title st-pw-wb-expand-trigger" data-entry-key="${g(_._key)}">
                            <span class="st-pw-entry-name">${q(_.comment||`(未命名 #${_.uid})`)}</span>
                            ${m?`<span class="st-pw-entry-keys">${q(m)}</span>`:""}
                          </div>
                          <span class="st-pw-entry-order" title="插入顺序 (Order)">#${_.order}</span>
                          <button type="button" class="st-pw-icon-btn st-pw-wb-jump-entry-btn" data-entry-uid="${g(_.uid??_._key)}" title="在酒馆世界书编辑器中定位此条目">
                            <i class="fa-solid fa-arrow-up-right-from-square"></i>
                          </button>
                          <button type="button" class="st-pw-icon-btn st-pw-wb-expand-trigger" data-entry-key="${g(_._key)}" title="展开/收起编辑">
                            <i class="fa-solid fa-chevron-${k?"up":"down"}"></i>
                          </button>
                        </div>
                        ${k?`
                              <div class="st-pw-wb-row-detail">
                                <div class="st-pw-wb-detail-grid">
                                  <div>
                                    <label>标题</label>
                                    <input type="text" class="text_pole st-pw-edit-comment" value="${g(_.comment)}" />
                                  </div>
                                  <div>
                                    <label>触发关键词（逗号分隔）</label>
                                    <input type="text" class="text_pole st-pw-edit-keys" value="${g(_.keyList.join(", "))}" placeholder="${_.constant?"当前为常驻模式，无需关键词":"输入触发词…"}" />
                                  </div>
                                  <div>
                                    <label>权重顺序 (Order)</label>
                                    <input type="number" class="text_pole st-pw-edit-order" value="${g(_.order)}" />
                                  </div>
                                </div>
                                <div class="st-pw-form-row">
                                  <label>内容 (${_.content.length} 字)</label>
                                  <textarea class="text_pole st-pw-edit-content" rows="6">${q(_.content)}</textarea>
                                </div>
                                <div class="st-pw-editor-footer">
                                  <button data-stn-intent="delete" type="button" class="menu_button st-pw-delete-entry-btn" data-entry-key="${g(_._key)}">
                                    删除条目
                                  </button>
                                  <button data-stn-intent="save" type="button" class="menu_button st-pw-primary-btn st-pw-save-entry-btn" data-entry-key="${g(_._key)}">
                                    保存修改
                                  </button>
                                </div>
                              </div>
                            `:""}
                      </div>
                    `}).join("")}`;if(u){const _=t.querySelector(".st-pw-wb-list");_.innerHTML=A,_.scrollTop=0,h();return}t.innerHTML=`
      <div data-stn-part="dialog" data-stn-dialog="picker" class="st-pw-wb-dialog" role="dialog" aria-modal="true">
        <div class="st-pw-modal-header">
          <div class="st-pw-header-left">
            <span class="st-pw-modal-title">${q(e)}</span>
            <span class="st-pw-header-meta">${w} / ${b.length} 启用</span>
          </div>
          <div class="st-pw-modal-header-actions">
            <button data-stn-action="tool" type="button" class="menu_button st-pw-mini-btn st-pw-wb-jump-host-btn" title="在酒馆原生世界书面板中打开">
              <i class="fa-solid fa-arrow-up-right-from-square"></i> 原生编辑器
            </button>
            <button data-stn-intent="create" type="button" class="menu_button st-pw-mini-btn st-pw-wb-add-entry-btn">
              <i class="fa-solid fa-plus"></i> 新建条目
            </button>
            <button data-stn-action="tool" type="button" class="menu_button st-pw-mini-btn st-pw-close-wb-modal" title="关闭">
              <i class="fa-solid fa-xmark"></i> 关闭
            </button>
          </div>
        </div>

        <div class="st-pw-wb-toolbar">
          <input data-stn-part="search" type="search" autocomplete="off" class="text_pole st-pw-wb-search-input st-pw-themed-search" placeholder="搜索标题、关键词或内容…" value="${g(s)}" />
          <div data-stn-part="segments" class="st-pw-wb-filter-tabs">
            <button type="button" class="st-pw-filter-pill ${o==="all"?"active":""}" data-filter="all">全部 (${b.length})</button>
            <button type="button" class="st-pw-filter-pill ${o==="constant"?"active":""}" data-filter="constant">常驻 (${v})</button>
            <button type="button" class="st-pw-filter-pill ${o==="keyword"?"active":""}" data-filter="keyword">关键词 (${f})</button>
            <button type="button" class="st-pw-filter-pill ${o==="disabled"?"active":""}" data-filter="disabled">停用 (${C})</button>
          </div>
          <div class="st-pw-wb-bulk-btns">
            <button data-stn-action="tool" type="button" class="menu_button st-pw-mini-btn st-pw-wb-enable-all">全开</button>
            <button data-stn-action="tool" type="button" class="menu_button st-pw-mini-btn st-pw-wb-disable-all">全关</button>
          </div>
        </div>

        <div class="st-pw-wb-list">
          ${A}
        </div>
      </div>
    `,t.querySelector(".st-pw-close-wb-modal")?.addEventListener("click",()=>{t.classList.add("st-pw-hidden")}),t.querySelector(".st-pw-wb-jump-host-btn")?.addEventListener("click",()=>{t.classList.add("st-pw-hidden"),Pe(e,{fromWardrobeModal:!0})});const E=t.querySelector(".st-pw-wb-search-input");let S=!1;const L=_=>{s!==_.value&&(s=_.value,p(!0))};E?.addEventListener("compositionstart",()=>{S=!0}),E?.addEventListener("compositionend",_=>{S=!1,L(_.target)}),E?.addEventListener("input",_=>{S||_.isComposing||L(_.target)}),t.querySelectorAll(".st-pw-filter-pill").forEach(_=>{_.addEventListener("click",()=>{o=_.getAttribute("data-filter")||"all",p()})}),t.querySelector(".st-pw-wb-add-entry-btn")?.addEventListener("click",async()=>{const _=Object.keys(a.entries||{}).map(Number).filter(Number.isFinite),k=_.length?Math.max(..._)+1:0,l=String(k);a.entries[l]={uid:k,key:[],keysecondary:[],comment:`新条目 #${k+1}`,content:"",constant:!0,vectorized:!1,selective:!0,selectiveLogic:0,addMemo:!0,order:100,position:0,disable:!1,excludeRecursion:!1,preventRecursion:!1,delayUntilRecursion:!1,probability:100,useProbability:!0,depth:4,group:"",groupOverride:!1,groupWeight:100,scanDepth:null,caseSensitive:null,matchWholeWords:null,useGroupScoring:null,automationId:"",role:null,sticky:0,cooldown:0,delay:0},r=l,o="all",await Tt(e,a),p()}),t.querySelector(".st-pw-wb-enable-all")?.addEventListener("click",async()=>{for(const _ of c)a.entries?.[_._key]&&(a.entries[_._key].disable=!1);await Tt(e,a),p()}),t.querySelector(".st-pw-wb-disable-all")?.addEventListener("click",async()=>{for(const _ of c)a.entries?.[_._key]&&(a.entries[_._key].disable=!0);await Tt(e,a),p()}),h()}function h(){t.querySelectorAll(".st-pw-wb-toggle-enable").forEach(u=>{u.addEventListener("change",async b=>{const w=b.target.getAttribute("data-entry-key");w&&a.entries?.[w]&&(a.entries[w].disable=!b.target.checked,await Tt(e,a),p())})}),t.querySelectorAll(".st-pw-wb-toggle-constant").forEach(u=>{u.addEventListener("click",async b=>{b.stopPropagation();const w=u.getAttribute("data-entry-key");w&&a.entries?.[w]&&(a.entries[w].constant=!a.entries[w].constant,await Tt(e,a),p())})}),t.querySelectorAll(".st-pw-wb-jump-entry-btn").forEach(u=>{u.addEventListener("click",async b=>{b.stopPropagation();const w=u.getAttribute("data-entry-uid");t.classList.add("st-pw-hidden"),await Pe(e,{fromWardrobeModal:!0,uid:w})})}),t.querySelectorAll(".st-pw-wb-expand-trigger").forEach(u=>{u.addEventListener("click",()=>{const b=u.getAttribute("data-entry-key");r=r===b?null:b,p()})}),t.querySelectorAll(".st-pw-save-entry-btn").forEach(u=>{u.addEventListener("click",async()=>{const b=u.getAttribute("data-entry-key"),w=u.closest(".st-pw-wb-row");if(!b||!w||!a.entries?.[b])return;const v=w.querySelector(".st-pw-edit-comment")?.value??"",f=w.querySelector(".st-pw-edit-keys")?.value??"",C=Number(w.querySelector(".st-pw-edit-order")?.value??100),y=w.querySelector(".st-pw-edit-content")?.value??"";a.entries[b].comment=v.trim(),a.entries[b].key=f.split(/[,，]/).map(A=>A.trim()).filter(Boolean),Number.isFinite(C)&&(a.entries[b].order=C),a.entries[b].content=y,await Tt(e,a),globalThis.toastr?.success?.("已保存"),r=null,p()})}),t.querySelectorAll(".st-pw-delete-entry-btn").forEach(u=>{u.addEventListener("click",async()=>{const b=u.getAttribute("data-entry-key");if(!b||!a.entries?.[b])return;const w=a.entries[b].comment||`#${b}`;await _t("删除世界书条目",`确定删除条目「${w}」吗？`)&&(delete a.entries[b],r=null,await Tt(e,a),p())})})}p()}async function Ga(t=[]){const e=Z();if(!e.enabled)return{blocks:[],summary:[]};const a=bt();if(!a)return{blocks:[],summary:[]};const s=lt(a),o=Math.max(1,Number(e.scanDepth)||5),r=t.filter(p=>p&&typeof p=="object"&&!p.is_system).slice(-o).map(p=>String(p?.mes??"")).join(`
`).toLowerCase(),i=[],c=[];for(const p of s.traits)if(!(!p||!p.enabled||!String(p.content||"").trim()))if(p.triggerMode==="keyword"){const h=String(p.keywords||"").split(/[,，]/).map(u=>u.trim().toLowerCase()).filter(Boolean).find(u=>r.includes(u));if(!h)continue;i.push(`[${p.title||"设定"}]
${p.content.trim()}`),c.push({type:"trait",title:p.title||"未命名设定",reason:`关键词: ${h}`})}else i.push(`[${p.title||"设定"}]
${p.content.trim()}`),c.push({type:"trait",title:p.title||"未命名设定",reason:"常驻"});for(const p of s.extraWorldbooks)if(!(!p||!p.enabled||!p.name))try{let h=n.worldbookCache.get(p.name)?.data;h||(h=await ge(p.name));const u=Object.values(h?.entries||{});for(const b of u)if(!(!b||b.disable||!String(b.content||"").trim()))if(b.constant)i.push(b.content.trim()),c.push({type:"worldbook",book:p.name,title:b.comment||`#${b.uid}`,reason:"常驻"});else{const w=(Array.isArray(b.key)?b.key:[]).map(v=>String(v||"").trim().toLowerCase()).filter(Boolean).find(v=>r.includes(v));w&&(i.push(b.content.trim()),c.push({type:"worldbook",book:p.name,title:b.comment||`#${b.uid}`,reason:`关键词: ${w}`}))}}catch(h){console.warn(`[${tt}] 读取附加世界书「${p.name}」跳过:`,h)}return n.lastPromptInjectedSummary=c,{blocks:i,summary:c}}globalThis.PersonaWardrobe_interceptGeneration=async function(t,e,a,s){if(s!=="quiet")try{const{blocks:o}=await Ga(Array.isArray(t)?t:[]);if(!o.length||!Array.isArray(t)||t.length===0)return;const r={is_user:!1,is_system:!1,name:"Persona Wardrobe",send_date:Date.now(),mes:o.join(`

`),extra:{isSmallSys:!0,source:tt}},i=Math.max(0,t.length-1);t.splice(i,0,r)}catch(o){console.error(`[${tt}] 生成拦截器执行异常:`,o)}};function Me(t=null){se();const e=document.querySelector("#extensionsMenu"),a=document.querySelector("#extensionsMenuButton");e&&window.getComputedStyle(e).display!=="none"&&(a?a.click():e.style.display="none"),(!n.diskAvatarFetched||!n.diskAvatarSet||n.diskAvatarSet.size===0)&&gt().then(()=>{D(),qt({force:!0})});const s=et(),o=bt();t?n.selectedAvatarId=t:(!n.selectedAvatarId||!s.some(i=>i.avatarId===n.selectedAvatarId))&&(n.selectedAvatarId=o||s[0]?.avatarId||null);let r=document.querySelector("#stm_pw_wardrobe_modal");r||(r=document.createElement("div"),r.id="stm_pw_wardrobe_modal",r.dataset.stnPart="overlay",r.className="st-pw-modal-backdrop",document.body.appendChild(r)),Gt(r),It(r),r.classList.remove("st-pw-hidden"),qt({force:!0})}function Xs(){return`<div class="st-pw-bulk-header">
    <span class="st-pw-multi-count" aria-live="polite">已选 <strong class="st-pw-multi-count-num">${n.multiSelectedIds.size}</strong> 项</span>
    <div class="st-pw-bulk-header-actions">
      <button type="button" class="st-pw-multi-select-visible" title="全选当前列表中的可见人设">全选</button>
      <button type="button" class="st-pw-multi-invert-visible" title="反选当前列表中的可见人设">反选</button>
      <button type="button" class="st-pw-multi-clear" ${n.multiSelectedIds.size?"":"disabled"}>清空</button>
      <button type="button" data-stn-action="tool" class="st-pw-multi-exit">完成</button>
    </div>
  </div><div class="st-pw-bulk-search">
    <input data-stn-part="search" type="text" id="st_pw_search_input" class="text_pole st-pw-sidebar-search st-pw-themed-search" aria-label="搜索要勾选的人设"
      placeholder="搜索要勾选的人设…" value="${g(n.searchQuery)}" autocomplete="off" />
  </div>`}function tr(t,e,a,s){const o=n.multiSelectedIds.size?"":"disabled",r=(w,v,f,C="")=>`<button type="button" class="${f}" ${C}><i class="fa-solid fa-${w}" aria-hidden="true"></i><span>${v}</span></button>`,i=(w,v)=>`<option value="${g(w)}">${q(v)}</option>`,c=(w,v,f)=>r(v,f,"st-pw-open-bulk-choice",`data-pw-bulk-choice="${w}" data-pw-needs-selection ${o}`),p=n.activeFilter.startsWith("group:")?n.activeFilter.slice(6):"",h=(t.groups||[]).map(w=>i("add:"+w,"加入分组："+w)).join("")+i("__new__","新建分组并加入")+(p?i("remove:"+p,"从当前分组移出"):"")+i("__ungroup__","清空所选的全部分组"),u=e.map(w=>i(w.name,w.name===a?"当前角色："+w.name:w.name)).join("")+i("__custom_char__","手动输入角色名")+i("__clear_all_chars__","清空所选的角色绑定"),b=s.map(w=>i(w,"设为主书："+w)).join("")+i("__clear_book__","解绑主世界书");return`<footer data-stn-part="action-dock" class="st-pw-bulk-footer" aria-label="批量操作">
    ${c("group","folder","分组")}
    ${c("character","link","绑卡")}
    ${r("file-export","导出","st-pw-multi-export",`data-stn-intent="export" ${o}`)}
    ${r("trash-can","删除","st-pw-multi-delete st-pw-danger",`data-stn-intent="delete" ${o}`)}
    <details class="st-pw-action-menu st-pw-quiet-menu st-pw-bulk-menu">
      <summary aria-label="更多"><i class="fa-solid fa-ellipsis" aria-hidden="true"></i><span>更多</span></summary>
      <div data-stn-part="menu" class="st-pw-action-menu-items"><span class="st-pw-menu-section">更多批量操作</span>
        ${c("book","book-open","批量设世界书")}
        ${r("star","批量收藏","st-pw-multi-fav-on",o)}
        ${r("star-half-stroke","批量取消收藏","st-pw-multi-fav-off",o)}
      </div>
    </details>
    <template data-pw-bulk-options="group">${h}</template>
    <template data-pw-bulk-options="character">${u}</template>
    <template data-pw-bulk-options="book">${b}</template>
  </footer>`}function Va(t,e,a,s){if(!n.multiSelectMode)return"";const o=n.multiSelectedIds.size,r=o===0?"disabled":"";return`
    <div class="st-pw-multi-bar">
      <div class="st-pw-multi-bar-top">
        <span class="st-pw-multi-count">已选 <strong class="st-pw-multi-count-num">${o}</strong> 项</span>
        <div class="st-pw-multi-quick-btns">
          <button data-stn-action="tool" type="button" class="menu_button st-pw-mini-btn st-pw-multi-select-visible" title="全选当前列表中的所有可见人设（配合搜索框使用更高效）">全选当前</button>
          <button data-stn-action="tool" type="button" class="menu_button st-pw-mini-btn st-pw-multi-invert-visible" title="反选当前列表中的可见人设">反选</button>
          <button data-stn-action="tool" type="button" class="menu_button st-pw-mini-btn st-pw-multi-clear" ${r}>清空</button>
          <button type="button" data-stn-action="tool" class="menu_button st-pw-mini-btn st-pw-multi-exit">退出</button>
        </div>
      </div>

      <div class="st-pw-multi-bar-actions">
        <select data-stn-part="field" class="text_pole st-pw-multi-select-ctrl st-pw-multi-group-select" ${r} title="将已勾选的 User 一次性批量加入或移出分组（支持同时属于多个分组）">
          <option value="">批量分组操作…</option>
          ${(t.groups||[]).map(i=>`<option value="add:${g(i)}">加入分组：${q(i)}</option>`).join("")}
          <option value="__new__">+ 新建分组并加入…</option>
          ${n.activeFilter.startsWith("group:")?`<option value="remove:${g(n.activeFilter.slice(6))}">— 从当前分组「${q(n.activeFilter.slice(6))}」移出 —</option>`:""}
          <option value="__ungroup__">— 清空所选的全部自定义分组 —</option>
        </select>

        <select data-stn-part="field" class="text_pole st-pw-multi-select-ctrl st-pw-multi-char-select" ${r} title="将已勾选的 User 一次性绑定到角色卡或清空绑定">
          <option value="">批量角色绑定…</option>
          ${a?`<option value="${g(a)}">★ 绑到当前：${q(a)}</option>`:""}
          ${e.filter(i=>i.name!==a).map(i=>`<option value="${g(i.name)}">绑到角色：${q(i.name)}</option>`).join("")}
          <option value="__custom_char__">+ 手动输入角色名绑定…</option>
          <option value="__clear_all_chars__">— 清空所选的全部角色绑定 —</option>
        </select>

        <select data-stn-part="field" class="text_pole st-pw-multi-select-ctrl st-pw-multi-book-select" ${r} title="为已勾选的 User 批量设置或解绑主世界书">
          <option value="">批量设世界书…</option>
          ${s.map(i=>`<option value="${g(i)}">设为主书：${q(i)}</option>`).join("")}
          <option value="__clear_book__">— 解绑主世界书 —</option>
        </select>

        <button data-stn-action="tool" type="button" class="menu_button st-pw-mini-btn st-pw-multi-fav-on" ${r} title="批量设为收藏">
          <i class="fa-solid fa-star"></i> 收藏
        </button>
        <button data-stn-action="tool" type="button" class="menu_button st-pw-mini-btn st-pw-multi-fav-off" ${r} title="批量取消收藏">
          <i class="fa-solid fa-star"></i> 取消收藏
        </button>
        <button data-stn-intent="export" type="button" class="menu_button st-pw-mini-btn st-pw-multi-export" ${r} title="将已勾选的多个 User（含头像、描述、随身设定、状态快照）一键打包导出为分享包">
          <i class="fa-solid fa-file-export"></i> 导出分享包
        </button>
        <button data-stn-intent="delete" type="button" class="menu_button st-pw-mini-btn st-pw-multi-delete" ${r} title="批量删除已勾选人设（自动保护当前使用中人设与系统默认人设）">
          <i class="fa-solid fa-trash-can"></i> 删除
        </button>
      </div>
    </div>
  `}function er(t,e,{currentGroupName:a="",rowTools:s=!1}={}){const o=!!n.multiSelectMode,r=o&&n.multiSelectedIds.has(t.avatarId),i=!o&&e===t.avatarId,c=t.meta.extraWorldbooks.filter(f=>f.enabled).length,p=t.meta.traits.filter(f=>f.enabled).length,h=Array.isArray(t.meta.presets)?t.meta.presets.length:0,u=kt(t.avatarId),b=u.charCount>0||u.chatCount>0||u.durationMs>0,w=Ct(t.avatarId),v=n.whitePlaceholderIds.has(t.avatarId)&&!n.resolvedExternalAvatars.has(t.avatarId)&&!Z().avatarUrlCache?.[t.avatarId];return`
    <div class="st-pw-persona-item ${o?"is-multi-mode":""} ${r?"is-multi-checked":""} ${i?"is-selected":""} ${t.isActive?"is-active-user":""}" data-avatar-id="${g(t.avatarId)}">
      ${o?`<input data-stn-part="check" type="checkbox" class="st-pw-multi-check" data-avatar-id="${g(t.avatarId)}" ${r?"checked":""} aria-label="勾选 ${g(t.name)}" />`:""}
      <img class="st-pw-item-avatar b-loaded loaded ${v?"st-pw-placeholder-pending":""}" src="${g(t.avatarUrl)}" data-real-src="${g(t.avatarUrl)}" data-no-lazy="1" data-loaded="true" data-avatar-id="${g(t.avatarId)}" data-fallback-src="${g(w)}" decoding="async" alt="" />
      <div class="st-pw-item-main">
        <div class="st-pw-item-title-line">
          <span class="st-pw-item-name" title="${g(t.name)}">${q(t.name)}</span>
          ${t.isActive&&s?'<span class="st-pw-row-current" style="display:var(--st-pw-row-tools,none)">使用中</span>':""}
          ${t.title?`<span data-stn-part="badge" class="st-pw-tiny-tag" title="人设称号/副标题：${g(t.title)}">${q(t.title)}</span>`:""}
          ${La(t.meta,{excludeGroup:a,maxVisible:1})}
          ${t.isLukerCharacterOnly?'<span data-stn-part="badge" class="st-pw-tiny-tag" title="Luker 角色卡专属人设 (Character Only)">卡内专属</span>':""}
        </div>
        <div class="st-pw-item-sub-line">
          ${t.lorebook?`<span class="st-pw-item-book">${q(t.lorebook)}</span>`:'<span class="st-pw-muted">未绑书</span>'}
          ${c?`<span>+${c}书</span>`:""}
          ${p?`<span>· ${p}设定</span>`:""}
          ${h?`<span>· ${h}快照</span>`:""}
          ${(t.meta.boundCharacters?.length||0)===1?`<span title="绑定角色：${g(t.meta.boundCharacters[0])}">· 绑:${q(t.meta.boundCharacters[0])}</span>`:(t.meta.boundCharacters?.length||0)>=2?`<span title="${g(t.meta.boundCharacters.join(" / "))}">· 绑${t.meta.boundCharacters.length}卡</span>`:""}
          ${b?`<span class="st-pw-usage-badge" title="已聊 ${u.charCount} 个角色卡 · ${u.chatCount} 个聊天档 · 累计 ${ze(u.durationMs)}">· ${u.charCount}角/${u.chatCount}档/${Be(u.durationMs)}</span>`:""}
        </div>
      </div>
      ${s?`<div class="st-pw-row-tools" style="display:var(--st-pw-row-tools,none)">
        <button type="button" class="st-pw-row-edit" aria-label="编辑人设：${g(t.name)}"><i class="fa-solid fa-pen" aria-hidden="true"></i></button>
        ${re("人设操作："+t.name,`
          <button type="button" class="st-pw-row-favorite"><i class="fa-solid fa-star" aria-hidden="true"></i><span>${t.meta.favorite?"取消收藏":"收藏人设"}</span></button>
          <button data-stn-intent="copy" type="button" class="st-pw-copy-persona-file" data-avatar-id="${g(t.avatarId)}"><i class="fa-solid fa-clipboard" aria-hidden="true"></i><span>复制文件名</span></button>
          <button type="button" class="st-pw-row-edit"><i class="fa-solid fa-pen" aria-hidden="true"></i><span>编辑人设</span></button>`)}
      </div>`:""}
      <div class="st-pw-item-actions">
        <button type="button" class="st-pw-fav-btn ${t.meta.favorite?"is-fav":""}" data-avatar-id="${g(t.avatarId)}" title="收藏">
          <i class="fa-${t.meta.favorite?"solid":"regular"} fa-star"></i>
        </button>
        ${t.isActive?'<span data-stn-part="badge" class="st-pw-active-label">当前</span>':o?"":`<button type="button" data-stn-action="tool" class="menu_button st-pw-mini-btn st-pw-use-persona-btn" data-avatar-id="${g(t.avatarId)}"><span style="display:var(--pw-use-original,inline)">使用</span><span style="display:var(--pw-use-switch,none)">切换</span></button>`}
      </div>
    </div>
  `}function wt(t,e){return e?[t.name,t.avatarId,t.description,t.lorebook,...ot(t.meta),t.meta.note,...t.meta.tags||[],...t.meta.boundCharacters||[],...(t.meta.extraWorldbooks||[]).map(a=>a.name),...(t.meta.traits||[]).map(a=>`${a.title} ${a.keywords}`)].join(" ").toLowerCase().includes(e):!0}function Ka(t,e,a,s,o=!1){const r=t.filter(f=>f.isLukerCharacterOnly).length,i=t.length-r,c=t.filter(f=>f.meta.favorite).length,p=t.filter(f=>{const C=kt(f.avatarId);return C.chatCount>0||C.durationMs>0}).length;if(o){const f=(C,y,A)=>`<button type="button" class="st-pw-filter-pill ${n.activeFilter===C?"active":""}"
      data-filter="${C}" aria-pressed="${n.activeFilter===C}"><span>${y}</span><small>${A}</small></button>`;return`<div data-stn-part="segments" class="st-pw-group-tabs st-pw-four-filters">
      ${f("all","全部",t.length)}
      ${f("global","全局",i)}
      ${f("dedicated","卡内专属",r)}
      ${f("chatted","已聊过",p)}
    </div>`}const h=[];n.lastExcludedOrphanCount>0&&h.push(`已过滤 ${n.lastExcludedOrphanCount} 条无头像残留`),n.lastMergedDuplicateCount>0&&h.push(`已合并 ${n.lastMergedDuplicateCount} 条跨卡同名重复`);const u=e.find(f=>f.isCurrentChar)||null,b=e.filter(f=>!f.isCurrentChar),w=b.length>=2,v=n.activeFilter.startsWith("char:")&&(!u||n.activeFilter!==u.id);return`
    <div data-stn-part="segments" class="st-pw-group-tabs">
      <button type="button" class="st-pw-filter-pill ${n.activeFilter==="all"?"active":""}" data-filter="all" title="所有去重后的真实人设总数">
        全部 (${t.length})
      </button>
      ${r>0?`
            <button type="button" class="st-pw-filter-pill ${n.activeFilter==="global"?"active":""}" data-filter="global" title="全局人设列表中的人设数量（与 Luker 原生全局列表一致）">
              全局 (${i})
            </button>
            <button type="button" class="st-pw-filter-pill ${n.activeFilter==="dedicated"?"active":""}" data-filter="dedicated" title="Luker 中设为 Character Only 仅保存在角色卡内部的人设">
              卡内专属 (${r})
            </button>
          `:""}
      ${p>0?`
            <button type="button" class="st-pw-filter-pill ${n.activeFilter==="chatted"?"active":""}" data-filter="chatted" title="有过聊天档记录的 User">
              已聊过 (${p})
            </button>
          `:""}
      <button type="button" class="st-pw-filter-pill ${n.activeFilter==="fav"?"active":""}" data-filter="fav">
        收藏 (${c})
      </button>
      ${u?`
            <button type="button" class="st-pw-filter-pill ${n.activeFilter===u.id?"active":""}" data-filter="${g(u.id)}" title="当前打开角色绑定的 User">
              <i class="fa-solid fa-user-tag"></i> ${q(u.name)} (${u.members.length})
            </button>
          `:""}
      ${w?`
            <select data-stn-part="filter" class="text_pole st-pw-char-filter-select ${v?"is-active-select":""}" title="按绑定角色筛选 User（避免大量连线角色撑满屏幕）">
              <option value="all">按角色筛选 (${e.length})…</option>
              ${e.map(f=>`<option value="${g(f.id)}" ${n.activeFilter===f.id?"selected":""}>${f.isCurrentChar?"★ ":""}${q(f.name)} (${f.members.length})</option>`).join("")}
            </select>
          `:b.map(f=>`
                  <button type="button" class="st-pw-filter-pill ${n.activeFilter===f.id?"active":""}" data-filter="${g(f.id)}" title="角色绑定的 User 自动分组">
                    <i class="fa-solid fa-user-tag"></i> ${q(f.name)} (${f.members.length})
                  </button>
                `).join("")}
      ${(()=>{const f=Zt(a),C=n.activeFilter.startsWith("group:")||n.activeFilter.startsWith("gparent:");return f.length<=3&&a.length<=4?f.map(y=>y.kind==="parent"?`
                  <button type="button" class="st-pw-filter-pill ${n.activeFilter===y.sectionId?"active":""}" data-filter="${g(y.sectionId)}" title="筛选大类「${g(y.parentName)}」及其全部子分组">
                    <i class="fa-solid fa-folder-open"></i> ${q(y.parentName)} (${y.uniqueCount})
                  </button>
                `:`
                  <button type="button" class="st-pw-filter-pill ${n.activeFilter===y.group.id?"active":""}" data-filter="${g(y.group.id)}">
                    ${q(y.group.name)} (${y.group.members.length})
                  </button>
                `).join(""):`
          <select data-stn-part="filter" class="text_pole st-pw-char-filter-select st-pw-group-filter-select ${C?"is-active-select":""}" title="按自定义大类或子分组筛选 User">
            <option value="all">按分组筛选 (${a.length})…</option>
            ${f.map(y=>{if(y.kind==="leaf")return`<option value="${g(y.group.id)}" ${n.activeFilter===y.group.id?"selected":""}>📁 ${q(y.group.name)} (${y.group.members.length})</option>`;const A=`<option value="${g(y.sectionId)}" ${n.activeFilter===y.sectionId?"selected":""}>📁 ${q(y.parentName)} · 全部 (${y.uniqueCount})</option>`,E=y.children.map(S=>`<option value="${g(S.group.id)}" ${n.activeFilter===S.group.id?"selected":""}>　├ 📂 ${q(S.childName)} (${S.group.members.length})</option>`).join("");return A+E}).join("")}
          </select>
        `})()}
      ${(e.length>0||a.length>0)&&s.length>0?`<button type="button" class="st-pw-filter-pill ${n.activeFilter==="ungrouped"?"active":""}" data-filter="ungrouped">未分组 (${s.length})</button>`:""}
    </div>
    ${h.length>0?`<div class="st-pw-dedup-notice">${q(h.join(" · "))}</div>`:""}
  `}function Ja(t,e,a,s){const o=s.find(r=>r.id===a)||s[0];return`<div class="st-pw-choice-field">
    <span class="st-pw-choice-label">${q(e)}</span>
    <button type="button" data-stn-part="filter" class="st-pw-picker-trigger st-pw-open-filter-picker"
      data-pw-filter-picker="${t}" data-pw-filter-selected="${g(o.id)}"
      aria-label="${g(e+"："+o.label)}" aria-haspopup="dialog">
      <span>${q(o.label)}</span><i class="fa-solid fa-chevron-right" aria-hidden="true"></i>
    </button>
    <template>${s.map(r=>`<option value="${g(r.id)}">${q(r.label)}</option>`).join("")}</template>
  </div>`}function ar(t,e,a,s){const o=n.activeFilter,r=!["all","global","dedicated","chatted"].includes(o),i=Zt(a),c=(u,b,w)=>`<button type="button" class="st-pw-filter-pill ${o===u?"active":""}"
    data-filter="${u}" aria-pressed="${o===u}">${b} (${w})</button>`,p=[{id:"all",label:`全部角色 (${e.length})`},...e.map(u=>({id:u.id,label:(u.isCurrentChar?"★ ":"")+u.name+" ("+u.members.length+")"}))],h=[{id:"all",label:`全部分组 (${a.length})`},...i.flatMap(u=>u.kind==="leaf"?[{id:u.group.id,label:u.group.name+" ("+u.uniqueCount+")"}]:[{id:u.sectionId,label:u.parentName+" · 全部 ("+u.uniqueCount+")"},...u.children.map(b=>({id:b.group.id,label:"　├ "+b.childName+" ("+b.group.members.length+")"}))])];return`<details class="st-pw-action-menu st-pw-quiet-menu st-pw-filter-menu ${r?"is-filtering":""}">
    <summary data-stn-part="filter" class="st-pw-quiet-icon st-pw-filter-trigger" aria-label="筛选"><i class="fa-solid fa-filter" aria-hidden="true"></i><span>筛选</span></summary>
    <div data-stn-part="menu" class="st-pw-action-menu-items st-pw-filter-card">
      <div class="st-pw-filter-heading"><strong>更多筛选</strong><button data-stn-intent="reset" type="button" class="st-pw-filter-pill st-pw-filter-reset" data-filter="all">重置</button></div>
      <div class="st-pw-filter-field"><span>快捷标签</span><div class="st-pw-filter-chips">
        ${c("fav",'<i class="fa-solid fa-star" aria-hidden="true"></i> 收藏',t.filter(u=>u.meta.favorite).length)}
        ${c("ungrouped","未分组",s.length)}
      </div></div>
      ${Ja("character","按角色筛选",o,p)}
      ${Ja("group","按分组筛选",o,h)}
    </div>
  </details>`}function re(t,e,a="",s=""){return`<details class="st-pw-action-menu st-pw-quiet-menu">
    <summary${s?` data-stn-intent="${s}"`:""} class="${a?"menu_button st-pw-mini-btn st-pw-primary-btn":"st-pw-quiet-icon"}" aria-label="${g(t)}" title="${g(t)}">${a||'<i class="fa-solid fa-ellipsis" aria-hidden="true"></i>'}</summary>
    <div data-stn-part="menu" class="st-pw-action-menu-items">${e}</div>
  </details>`}function sr(t,e){const a=Zt(t),s=a.find(c=>c.kind==="parent"&&c.parentName===e),o=(c,p,h,u,b,w)=>`<button data-stn-intent="move" data-stn-part="icon" type="button" class="st-pw-quiet-icon ${w?"st-pw-move-parent-group-btn":"st-pw-move-group-btn"}"
      ${w?"data-parent-name":"data-group-name"}="${g(c)}" data-move-dir="${p}"
      aria-label="${g(h+" "+c)}" title="${h}" ${b?"":"disabled"}><i class="fa-solid fa-${u}" aria-hidden="true"></i></button>`,r=({name:c,label:p,count:h,index:u,total:b,isTop:w,group:v,children:f})=>{const C=v?.isSameNameGroup?"fa-solid fa-user-group":"fa-regular fa-folder";return`<div data-stn-frame="none" class="st-pw-folder-section st-pw-reorder-unit" data-pw-order-name="${g(c)}">
      <div class="st-pw-folder-header">
        <button type="button" class="st-pw-folder-title-wrap st-pw-drag-group"
          title="拖动以调整顺序，也可用方向键" aria-label="${g("拖动 "+p)}">
          <span class="st-pw-drag-dots" aria-hidden="true">⠿</span><i class="${C} st-pw-folder-icon" aria-hidden="true"></i>
          <span class="st-pw-folder-name">${q(p)}</span>
          <span class="st-pw-folder-count">${h}</span>
          ${v?.isSameNameGroup?'<span data-stn-part="badge" class="st-pw-tiny-tag st-pw-samename-tag">同名</span>':""}
          ${f?`<span data-stn-part="badge" class="st-pw-tiny-tag">${f}子组</span>`:""}
        </button>
        <div class="st-pw-folder-actions st-pw-sort-arrows">
          ${o(c,"top","置顶","angles-up",u>0,w)}
          ${o(c,"up","上移","arrow-up",u>0,w)}
          ${o(c,"down","下移","arrow-down",u<b-1,w)}
        </div>
      </div>
    </div>`},i=s?s.children.map((c,p)=>r({name:c.group.name,label:c.childName,count:c.group.members.length,index:p,total:s.children.length,group:c.group,isTop:!1})):a.map((c,p)=>r({name:c.key,label:c.key,count:c.uniqueCount,index:p,total:a.length,group:c.kind==="leaf"?c.group:c.directGroup,children:c.children?.length,isTop:!0}));return`<section data-stn-frame="card" class="st-pw-reorder-body" aria-label="调整分组顺序" data-pw-order-parent="${g(s?.parentName||"")}">
    <header class="st-pw-reorder-head"><strong>${s?q(s.parentName)+" · 子组顺序":"调整分组顺序"}</strong>
      <button type="button" data-stn-action="primary" class="menu_button st-pw-mini-btn st-pw-primary-btn st-pw-finish-reorder">完成</button>
    </header>
    <div class="st-pw-reorder-rows">${i.join("")||'<p class="st-pw-muted-hint">还没有可调整的分组。</p>'}</div>
  </section>`}function rr(t){const e=t.querySelector(".st-pw-reorder-body"),a=e?.querySelector(".st-pw-reorder-rows");if(!a)return;const s=Array.from(a.children).filter(b=>b.hasAttribute("data-pw-order-name"));if(s.length<2)return;const o=e.dataset.pwOrderParent||"",r=(b,w,v)=>{const f=Z(),C=Ce(f,!0),y=Ss(C,b.dataset.pwOrderName,w.dataset.pwOrderName,v,o);y.length===C.length&&y.some((A,E)=>A!==C[E])&&Ge(f,y)};let i=null,c=0;const p=()=>{if(!i)return;const b=a.getBoundingClientRect();if(i.x<b.left-20||i.x>b.right+20||i.y<b.top-24||i.y>b.bottom+24){i.target?.removeAttribute("data-pw-drop"),i.target=null;return}const w=s.filter(y=>y!==i.source),v=w.find(y=>y.getBoundingClientRect().bottom>=i.y)||w.at(-1);if(!v)return;const f=v.getBoundingClientRect(),C=i.y>(f.top+f.bottom)/2;v!==i.target&&i.target?.removeAttribute("data-pw-drop"),i.target=v,i.after=C,v.dataset.pwDrop=C?"after":"before"},h=()=>{if(!i||!a.isConnected||!i.moved){c=0;return}const b=a.getBoundingClientRect();if(i.x>=b.left-20&&i.x<=b.right+20&&i.y>=b.top-24&&i.y<=b.bottom+24){const w=Math.min(48,b.height/4);i.y<b.top+w?a.scrollTop-=8:i.y>b.bottom-w&&(a.scrollTop+=8),p()}c=requestAnimationFrame(h)},u=(b,w)=>{if(!i||b.pointerId!==i.id)return;w&&i.moved&&p();const v=i;i=null,cancelAnimationFrame(c),c=0,v.source.classList.remove("is-group-dragging"),v.target?.removeAttribute("data-pw-drop"),w&&v.moved&&v.target&&r(v.source,v.target,v.after)};for(const[b,w]of s.entries()){const v=w.querySelector(".st-pw-drag-group");v.addEventListener("pointerdown",f=>{i||f.button!==0||!f.isPrimary||(v.setPointerCapture(f.pointerId),i={id:f.pointerId,source:w,initial:f.clientY,x:f.clientX,y:f.clientY,moved:!1,target:null})}),v.addEventListener("pointermove",f=>{!i||f.pointerId!==i.id||(i.x=f.clientX,i.y=f.clientY,!i.moved&&Math.abs(i.y-i.initial)>=5&&(i.moved=!0,w.classList.add("is-group-dragging"),c=requestAnimationFrame(h)),i.moved&&p())}),v.addEventListener("pointerup",f=>u(f,!0)),v.addEventListener("pointercancel",f=>u(f,!1)),v.addEventListener("lostpointercapture",f=>u(f,!1)),v.addEventListener("keydown",f=>{const C=f.key==="ArrowUp"?s[b-1]:f.key==="ArrowDown"?s[b+1]:null;C&&(f.preventDefault(),f.stopPropagation(),r(w,C,f.key==="ArrowDown"),Array.from(t.querySelectorAll("[data-pw-order-name]")).find(y=>y.dataset.pwOrderName===w.dataset.pwOrderName)?.querySelector(".st-pw-drag-group")?.focus({preventScroll:!0}))})}}function Qa(t,e,a=!1){const s=t.sortBy||"default",o=t.viewMode||"standard",r=[{id:"default",label:"默认排序"},{id:"recent",label:"最近使用"},{id:"duration",label:"聊天时长"},{id:"chats",label:"聊天档数"},{id:"fav",label:"收藏优先"},{id:"name",label:"名称 A-Z"}],i=`<details class="st-pw-action-menu st-pw-quiet-menu st-pw-inline-sort">
    <summary data-stn-part="filter" aria-label="人设排序">${q(r.find(c=>c.id===s)?.label||"默认排序")}<i class="fa-solid fa-chevron-down" aria-hidden="true"></i></summary>
    <div data-stn-part="menu" class="st-pw-action-menu-items">${r.map(c=>`<button data-stn-part="option" type="button" data-pw-sort-choice="${c.id}" aria-pressed="${c.id===s}">${c.label}</button>`).join("")}</div>
  </details>`;return`
    <div class="st-pw-list-prefs-bar" ${a?'data-stn-frame="head"':""}>
      ${a?i:`<select data-stn-part="filter" class="text_pole st-pw-sort-select" title="选择人设排序方式">
        <option value="default" ${s==="default"?"selected":""}>排序：默认</option>
        <option value="recent" ${s==="recent"?"selected":""}>排序：最近使用</option>
        <option value="duration" ${s==="duration"?"selected":""}>排序：聊天时长</option>
        <option value="chats" ${s==="chats"?"selected":""}>排序：聊天档数</option>
        <option value="fav" ${s==="fav"?"selected":""}>排序：收藏优先</option>
        <option value="name" ${s==="name"?"selected":""}>排序：名称 A-Z</option>
      </select>`}
      <div data-stn-part="segments" class="st-pw-view-seg" role="group" aria-label="列表视图切换">
        <button type="button" class="st-pw-view-seg-btn ${o==="standard"?"active":""}" data-view-mode="standard" title="标准卡片"><i class="fa-solid fa-bars"></i></button>
        <button type="button" class="st-pw-view-seg-btn ${o==="compact"?"active":""}" data-view-mode="compact" title="紧凑单行"><i class="fa-solid fa-grip-lines"></i></button>
        <button type="button" class="st-pw-view-seg-btn ${o==="grid"?"active":""}" data-view-mode="grid" title="头像宫格"><i class="fa-solid fa-border-all"></i></button>
      </div>
      <button data-stn-intent="create" type="button" class="menu_button st-pw-mini-btn ${e}" title="新建自定义分组">
        + 新建组
      </button>
    </div>
  `}function Za({mode:t="inline",compact:e=!1,customGroups:a=[],filterMenu:s="",searchId:o,charSelectId:r,hostChars:i,currentCharName:c,settings:p,sameNameBuckets:h=[]}){const u=t==="inline",b=u?"st-pw-inline-create-btn":"st-pw-modal-create-btn",w=u?"st-pw-inline-upload-btn":"st-pw-modal-upload-btn",v=u?"st-pw-inline-add-group-btn":"st-pw-add-group-btn";p.sortBy,p.viewMode;const f=Array.isArray(h)?h.length:0,C=`
    ${n.updateAvailable&&!n.updateDismissedThisSession?`
          <div class="st-pw-update-banner">
            <span class="st-pw-update-banner-text">
              <i class="fa-solid fa-bell"></i> 检测到 User 人设管理有新版本
            </span>
            <div class="st-pw-update-banner-actions">
              <button type="button" data-stn-action="primary" class="menu_button st-pw-mini-btn st-pw-primary-btn st-pw-do-self-update-btn" ${n.isUpdatingExtension?"disabled":""}>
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
      <input type="text" id="${g(o)}" data-stn-part="search" class="text_pole st-pw-sidebar-search st-pw-themed-search" placeholder="搜索人设、分组、世界书…" value="${g(n.searchQuery)}" autocomplete="off" />
      <button type="button" data-stn-action="choice" aria-pressed="${!!n.multiSelectMode}" class="menu_button st-pw-mini-btn st-pw-toggle-multi-btn ${n.multiSelectMode?"is-active-mode":""}" title="开启多选模式，批量移入分组、绑卡、绑世界书、导出分享包或删除">
        ${n.multiSelectMode?`完成${n.multiSelectedIds.size>0?` (${n.multiSelectedIds.size})`:""}`:"多选"}
      </button>
      <details class="st-pw-action-menu">
        <summary data-stn-intent="create" class="menu_button st-pw-mini-btn st-pw-primary-btn" title="新建人设">+ 新建</summary>
        <div data-stn-part="menu" class="st-pw-action-menu-items">
          <button data-stn-intent="create" data-stn-part="menu-item" type="button" class="menu_button st-pw-mini-btn ${b}">空白人设</button>
          <button data-stn-intent="create" data-stn-part="menu-item" type="button" class="menu_button st-pw-mini-btn ${w}">用头像新建</button>
        </div>
      </details>
      <button data-stn-intent="import" type="button" class="menu_button st-pw-mini-btn st-pw-import-share-pack-btn" title="导入人设分享包或酒馆人设备份，支持多选 JSON、ZIP、RAR">
        <i class="fa-solid fa-file-import" aria-hidden="true"></i> 导入
      </button>
    </div>

    <div class="st-pw-list-tools">
      <div class="st-pw-list-tools-buttons">
      <button data-stn-action="tool" type="button" class="menu_button st-pw-mini-btn st-pw-scan-history-btn" ${n.isScanningHistory?"disabled":""} title="扫描全部历史聊天存档的使用时长与场次">
        <i class="fa-solid fa-${n.isScanningHistory?"spinner fa-spin":"chart-simple"}"></i> ${n.isScanningHistory?q(n.scanProgressText||"扫描中…"):"扫描统计"}
      </button>
      <button type="button" data-stn-action="choice" aria-pressed="${!!p.autoGroupSameName}" class="menu_button st-pw-mini-btn st-pw-toggle-samename-btn ${p.autoGroupSameName?"is-active-mode":""}" title="开启后，名字相同的多个人设（≥2 个同名）将自动归为一组">
        <i class="fa-solid fa-user-group"></i> 同名成组${f>0?` (${f})`:""}
      </button>
      <button data-stn-action="tool" type="button" class="menu_button st-pw-mini-btn st-pw-fold-all-btn">全部收起</button>
      <button data-stn-intent="refresh" type="button" class="menu_button st-pw-mini-btn st-pw-sync-cloud-avatars-btn" title="同步刷新图床或云端头像缓存">
        刷新头像
      </button>
      ${u?`
            <button data-stn-action="tool" type="button" class="menu_button st-pw-mini-btn st-pw-toggle-raw-list-btn" title="切换到酒馆原生平铺列表">
              原生列表
            </button>
          `:""}
    </div>
    <div class="st-pw-sidebar-create-bar">
      <select data-stn-part="field" id="${g(r)}" class="text_pole st-pw-flex-select" title="选一个角色卡，把多个人设绑到它下面自动归为一组">
        <option value="">+ 按角色绑一组人设…</option>
        ${c?`<option value="${g(c)}">当前角色：${q(c)}</option>`:""}
        ${i.filter(L=>L.name!==c).map(L=>`<option value="${g(L.name)}">${q(L.name)}</option>`).join("")}
      </select>
    </div>
    </div>

    ${Qa(p,v)}
  `;if(!e)return C;const y=C.indexOf('<div class="st-pw-inline-left-top">'),A=document.createElement("template");A.innerHTML=C.slice(y);const E=L=>A.content.querySelector(L)?.outerHTML||"",S=L=>`<i class="fa-solid fa-${L}" aria-hidden="true"></i> `;return C.slice(0,y)+`<div data-stn-part="search-row" class="st-pw-compact-search">
      ${S("magnifying-glass")}${E(".st-pw-sidebar-search")}
      ${re("新建菜单",'<button type="button" data-stn-action="tool" class="st-pw-open-weaver-btn"><i class="fa-solid fa-wand-magic-sparkles" aria-hidden="true"></i><span>AI 编织人设 / NPC / 开场白</span></button>'+E("."+b)+E("."+w),"+ 新建","create")}
    </div>
    <div data-stn-part="tools" class="st-pw-home-quick-actions">
      ${E(".st-pw-import-share-pack-btn")}
      ${E(".st-pw-toggle-multi-btn").replace(`>
        `,`>
        `+S("square-check"))}
      ${s}
      <div class="st-pw-organize-wrap">${re("整理人设",`
        <span class="st-pw-menu-section">分组整理</span>
        <button type="button" class="st-pw-toggle-samename-btn ${p.autoGroupSameName?"is-active-mode":""}" aria-pressed="${!!p.autoGroupSameName}">
          ${S("user-group")}<span>同名成组</span>${f?`<small>${f}</small>`:""}
        </button>
        <button type="button" data-stn-part="field" class="st-pw-open-character-picker" ${i.length?"":"disabled"}>
          ${S("link")}<span>按角色绑一组人设</span>${S("chevron-right")}
        </button>
        <button type="button" class="st-pw-fold-all-btn">${S("arrows-up-down")}<span>全部收起</span></button>
        <button type="button" class="st-pw-open-reorder" ${a.length?"":"disabled"}>${S("sort")}<span>调整分组顺序</span></button>
        <span class="st-pw-menu-section">数据维护</span>
        <button type="button" data-stn-action="tool" class="st-pw-preview-active-prompt-btn">${S("eye")}<span>生效预览</span></button>
        <button type="button" class="st-pw-scan-history-btn st-pw-home-scan-btn" ${n.isScanningHistory?"disabled":""}>${S("chart-simple")}<span>扫描使用统计</span></button>
        <button data-stn-intent="refresh" type="button" class="st-pw-sync-cloud-avatars-btn">${S("rotate-right")}<span>刷新头像</span></button>
        <button type="button" data-stn-action="tool" class="st-pw-open-native-persona-btn">${S("arrow-up-right-from-square")}<span>酒馆原生人设面板</span></button>
      `)}<span class="st-pw-scan-indicator" aria-hidden="true" hidden></span></div>
    </div>`}function nr(t){if(!t)return'<div data-stn-frame="section" class="st-pw-active-banner">暂无生效人设，请从下方选择或新建</div>';const e=ha({kind:"persona",id:t.avatarId})||t.avatarUrl,a=ks(t.description)||"还没有人设描述，点此补充";return`<button type="button" data-stn-frame="section" class="st-pw-active-banner st-pw-active-persona-link" data-avatar-id="${g(t.avatarId)}"
      aria-label="编辑当前人设：${g(t.name)}" aria-describedby="st_pw_active_bio">
    <img class="st-pw-active-avatar b-loaded loaded" src="${g(e)}" alt="" decoding="async"
      data-no-lazy="1" data-loaded="true" data-real-src="${g(e)}" data-avatar-id="${g(t.avatarId)}"
      data-fallback-src="${g(Ct(t.avatarId))}" />
    <span class="st-pw-active-copy">
      <span class="st-pw-active-head"><strong>${g(t.name)}</strong>
        <span class="st-pw-active-status"><span class="st-pw-active-dot" aria-hidden="true"></span>当前生效</span>
      </span>
      <span id="st_pw_active_bio" class="st-pw-active-bio">${g(a)}</span>
    </span>
    <span class="st-pw-active-edit" aria-hidden="true">编辑
      <svg viewBox="0 0 12 12" width="12" height="12" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="m4 2 4 4-4 4"/></svg>
    </span>
  </button>`}function qt({force:t=!1,snapshot:e}={}){const a=document.querySelector("#stm_pw_wardrobe_modal");if(!a||a.classList.contains("st-pw-hidden")||!t&&document.activeElement&&a.contains(document.activeElement)&&(document.activeElement.tagName==="INPUT"||document.activeElement.tagName==="TEXTAREA"||document.activeElement.tagName==="SELECT")&&document.activeElement.type!=="checkbox")return;const s=Z(),o=e??et(),r=Ye(),i=Xt(),c=At()?.name||"",{characterGroups:p,customGroups:h,ungroupedMembers:u,sameNameBuckets:b}=Dt(o),w=o.find(I=>I.isActive)||null,v=o.find(I=>I.avatarId===n.selectedAvatarId)||w||o[0]||null;if(v&&n.selectedAvatarId!==v.avatarId&&(n.selectedAvatarId=v.avatarId),n.activeFilter.startsWith("char:")&&!p.some(I=>I.id===n.activeFilter)&&(n.activeFilter="all"),n.activeFilter.startsWith("group:")&&!h.some(I=>I.id===n.activeFilter)&&(n.activeFilter="all"),n.activeFilter.startsWith("gparent:")){const I=n.activeFilter.slice(8);h.some(O=>nt(O.name).parent===I)||(n.activeFilter="all")}const f=n.searchQuery.trim().toLowerCase(),C=w?w.meta:null,y=C?C.extraWorldbooks.filter(I=>I.enabled&&I.name):[],A=C?C.traits.filter(I=>I.enabled&&String(I.content||"").trim()):[],E=a.classList.contains("stm-embedded-wardrobe"),S=E&&n.multiSelectMode,L=E?n.inlineOptions:null,_=L?.detail,k=E&&!S&&(n.wardrobeDetailPage||!!_),l=E&&!S&&!_&&n.wardrobeReorderParent!==null;if(_){const{avatarId:I,name:O,title:H,avatarUrl:V}=v??{};_.select(v?{avatarId:I,name:O,title:H,avatarUrl:V}:null)}const d=E?Qa(s,"st-pw-add-group-btn",!0):"",m=E?`${nr(w)}
  ${w?.lorebook||y.length||A.length?`<div class="st-pw-active-extras">
    ${w?.lorebook?`<span>世界书：${q(w.lorebook)}</span>
      <button type="button" data-stn-action="tool" class="st-pw-act-popup-book" data-book="${g(w.lorebook)}">条目</button>
      <button type="button" data-stn-action="tool" class="st-pw-act-jump-book" data-book="${g(w.lorebook)}">跳转</button>`:""}
    ${y.length||A.length?`<span>附加书 ${y.length} · 随身设定 ${A.length}</span>`:""}
  </div>`:""}`:"",$=`
    <div data-stn-part="dialog" data-stn-frame="viewport" class="st-pw-wardrobe-dialog" role="dialog" aria-modal="true">
      ${E?"":`<div class="st-pw-modal-header">
        <div class="st-pw-header-left">
          ${E?"":'<span class="st-pw-modal-title">人设管理</span>'}
          <span class="st-pw-header-meta">当前生效：<strong>${q(w?w.name:"无")}</strong></span>
          ${w?.lorebook?`
                <span class="st-pw-header-divider">·</span>
                <span class="st-pw-header-meta">世界书：<strong>${q(w.lorebook)}</strong></span>
                <button type="button" data-stn-action="tool" class="menu_button st-pw-mini-btn st-pw-act-popup-book" data-book="${g(w.lorebook)}">条目</button>
                <button type="button" data-stn-action="tool" class="menu_button st-pw-mini-btn st-pw-act-jump-book" data-book="${g(w.lorebook)}">跳转</button>
              `:""}
          ${y.length||A.length?`<span class="st-pw-header-divider">·</span><span class="st-pw-header-meta">附加书 ${y.length} · 随身设定 ${A.length}</span>`:""}
        </div>
        <div class="st-pw-modal-header-actions">
          <button type="button" data-stn-action="tool" class="menu_button st-pw-mini-btn st-pw-preview-active-prompt-btn">生效预览</button>
          ${E?"":'<button data-stn-intent="refresh" data-stn-part="icon" type="button" class="menu_button st-pw-mini-btn st-pw-refresh-host-btn" title="同步列表"><i class="fa-solid fa-rotate"></i></button>'}
          <button data-stn-action="tool" type="button" class="menu_button st-pw-mini-btn st-pw-close-wardrobe-btn" title="关闭"><i class="fa-solid fa-xmark"></i> 关闭</button>
        </div>
      </div>`}

      <div class="st-pw-workbench ${S?"st-pw-bulk-mode":""} ${k?"st-pw-show-detail":"st-pw-show-list"}${_?" st-pw-external-detail":""}"${n.desktopSidebarWidth?` style="--st-pw-sidebar-w:${n.desktopSidebarWidth}px"`:""}>
        <aside class="st-pw-sidebar" tabindex="-1" aria-label="人设列表">
          ${S?Xs():`${E?'<div data-stn-frame="none" class="st-pw-wardrobe-home-card">'+m:""}
          ${Za({mode:"modal",compact:E,customGroups:h,filterMenu:E?ar(o,p,h,u):"",searchId:"st_pw_search_input",charSelectId:"st_pw_create_char_group_select",hostChars:i,currentCharName:c,settings:s,sameNameBuckets:b})}

          ${Ka(o,p,h,u,E)}
          ${E?`<div class="st-pw-scan-status" hidden>
            <div class="st-pw-scan-status-line"><i class="fa-solid fa-rotate-right" aria-hidden="true"></i>
              <span data-pw-scan-label role="status"></span><strong data-pw-scan-count></strong>
            </div><progress aria-label="扫描使用统计进度"></progress>
          </div></div>`:""}
          ${E&&!l?'<div class="st-pw-mobile-band" aria-hidden="true"></div>':""}
          ${l?"":d}
          ${l||E?"":Va(s,i,c,r)}`}

          <!-- 分组树列表：同一角色下绑的多个 User 自动归在一组，自定义组也自动归在一组 -->
          <div class="st-pw-persona-list is-view-${g(S?"standard":s.viewMode||"standard")}" ${l?"hidden":E?S?'data-stn-frame="card"':'data-stn-frame="body"':""}>
            ${la(o,v?.avatarId,p,h,u,f,E)}
          </div>
          ${l?sr(h,n.wardrobeReorderParent):""}
          ${S?tr(s,i,c,r):""}
        </aside>

        <div class="st-pw-column-resize" role="separator" aria-label="调整人设列表宽度" aria-orientation="vertical" tabindex="0"></div>
        <main class="st-pw-detail-pane">
          ${v?_?"<div data-st-pw-inline-detail></div>":ir(v,r,i,c,s,!!L?.openAvatarRotation,E):'<div class="st-pw-empty-state">未选择 User</div>'}
        </main>
      </div>
    </div>
  `;if(a.childElementCount>0&&$===n.lastModalRenderedHtml)return;const T=a.querySelector(".st-pw-persona-list"),P=a.querySelector(".st-pw-detail-pane"),j=T?.clientHeight?T.scrollTop:n.savedModalListScrollTop,N=a.querySelector(".st-pw-reorder-rows")?.scrollTop||0,W=P?P.scrollTop:n.savedModalDetailScrollTop;n.lastModalRenderedHtml=$,a.wardrobePopoverCleanup?.(),a.wardrobeCharacterPickerCleanup?.(),a.innerHTML=$,_&&a.querySelector("[data-st-pw-inline-detail]")?.append(_.element),It(a),Ne(a,v,o),rr(a),Qe(a),lr(a),v&&L?.openAvatarRotation&&a.querySelector(".st-pw-avatar-rotation-btn")?.addEventListener("click",()=>{const I=n.wardrobeDrafts.get(v.avatarId);if(I?.id===v.avatarId&&(I.desc!==I.saved.desc||I.note!==I.saved.note)){Bt("warning","人设有改动，请先保存再设置头像轮换。"),a.querySelector("#st_pw_save_base_desc_btn")?.focus({preventScroll:!0});return}L.openAvatarRotation(v.avatarId)});const B=a.querySelector(".st-pw-persona-list"),Y=a.querySelector(".st-pw-detail-pane"),z=a.querySelector(".st-pw-reorder-rows");z&&(z.scrollTop=N),B&&(B.clientHeight&&(B.scrollTop=j),B.addEventListener("scroll",()=>{n.savedModalListScrollTop=B.scrollTop},{passive:!0})),Y&&(Y.scrollTop=W,Y.addEventListener("scroll",()=>{n.savedModalDetailScrollTop=Y.scrollTop},{passive:!0}))}function Ya(t,e,a){return`
    <div class="st-pw-batch-box">
      <div class="st-pw-batch-head">
        <span>勾选要归入「<strong>${q(e)}</strong>」的 User：</span>
        <button type="button" class="st-pw-link-btn st-pw-close-batch">完成</button>
      </div>
      <div class="st-pw-batch-list">
        ${a.map(s=>{const o=t==="character"?s.meta.boundCharacters.some(r=>r.toLowerCase()===e.toLowerCase()):He(s.meta,e);return`
              <label class="st-pw-batch-item">
                <input data-stn-part="check" type="checkbox" class="st-pw-batch-check" data-target-type="${g(t)}" data-target-name="${g(e)}" data-avatar-id="${g(s.avatarId)}" ${o?"checked":""} />
                <span>${q(s.name)}</span>
              </label>
            `}).join("")}
      </div>
    </div>
  `}function ia(t,e,a=!1){const s=ot(t?.meta),o=(e.groups||[]).filter(r=>!s.includes(r));return`
    <div class="st-pw-char-chips-row st-pw-group-chips-row">
      ${s.length===0?a?"":'<span class="st-pw-muted" style="font-size:0.82rem;">未加入自定义分组</span>':s.map(r=>`
                  <span data-stn-part="badge" class="st-pw-char-chip st-pw-group-chip">
                    <span class="st-pw-group-chip-jump" data-group="${g(r)}" title="点击在左侧筛选该分组下的所有 User"><i class="fa-solid fa-folder" style="opacity:0.75;margin-right:3px;"></i>${q(r)}</span>
                    <button data-stn-intent="remove" data-stn-part="icon" type="button" class="st-pw-chip-remove st-pw-group-chip-remove" data-group="${g(r)}" title="从分组「${g(r)}」移出">×</button>
                  </span>
                `).join("")}
      ${a?`<button data-stn-intent="add" type="button" class="st-pw-persona-add st-pw-pick-detail-group" aria-label="添加分组">+ 分组</button>
        <template class="st-pw-detail-group-options">
          ${o.map(r=>`<option value="add:${g(r)}">${q(r)}</option>`).join("")}
          <option value="__new__">新建自定义分组</option>
          ${s.length>=2?'<option value="__clear_all__">清空所属分组</option>':""}
        </template>`:`<select data-stn-part="field" id="st_pw_detail_group" class="text_pole st-pw-char-add-select" title="将此 User 加入自定义分组（支持同时属于多个分组）">
        <option value="">+ 加入自定义分组…</option>
        ${o.map(r=>`<option value="add:${g(r)}">加入分组：${q(r)}</option>`).join("")}
        <option value="__new__">+ 新建自定义分组…</option>
        ${s.length>=2?`<option value="__clear_all__">— 清空所属分组 (${s.length}) —</option>`:""}
      </select>`}
    </div>
  `}function Et({mode:t="create_group",targetName:e="",presetParent:a="",preselectedIds:s=[],draftParent:o=void 0,draftCustomParent:r="",draftGroupName:i=void 0,onSaved:c=null}={}){const p=Z(),h=dt(et(),p.sortBy||"default"),u=String(e||"").trim(),b=String(a||"").split("/")[0].trim(),w=t==="create_group",v=t==="edit_group",f=t==="edit_group_meta",C=t==="edit_character",y=w||v||f,A=nt(u),E=Ns(p).filter(x=>w?!0:A.isSubgroup||x!==u);b&&!E.includes(b)&&E.unshift(b),A.isSubgroup&&A.parent&&!E.includes(A.parent)&&E.unshift(A.parent);const S=o!==void 0?String(o):w?b:A.isSubgroup?A.parent:"",L=String(r||""),_=i!==void 0?String(i):w?"":A.isSubgroup?A.child:A.fullName,k=Ie(h),l=new Set(s.filter(Boolean));if((v||f)&&u){const x=(A.isSubgroup?A.child:A.fullName).toLowerCase();for(const U of h)(He(U.meta,u)||p.autoGroupSameName&&ra(U.name).toLowerCase()===x)&&l.add(U.avatarId)}else if(C&&u){const x=u.toLowerCase();for(const U of h)U.meta.boundCharacters.some(K=>K.toLowerCase()===x)&&l.add(U.avatarId)}const d=new Set(l);let m="",$="all",T="",P=[],j=document.querySelector("#st_pw_group_member_modal");j||(j=document.createElement("div"),j.id="st_pw_group_member_modal",j.dataset.stnPart="overlay",j.className="st-pw-modal-backdrop st-pw-group-picker-backdrop",document.body.appendChild(j)),ye(j),j.style.setProperty("--pw-gp-open-height",Math.max(window.innerHeight,document.documentElement.clientHeight)+"px"),Gt(j),j.classList.remove("st-pw-hidden");const N=w?"新建分组":f?`编辑分组「${u}」`:C?`管理角色「${u}」绑定的 User`:`编辑分组「${u}」与成员`,W=h.filter(x=>ot(x.meta).length===0).length,B=h.filter(x=>x.meta.favorite).length,Y=S==="__custom_parent__",z=[{value:"",label:"无（一级分组）"},...E.map(x=>({value:x,label:x})),{value:"__custom_parent__",label:"新建上级大类…"}],I=z.find(x=>x.value===S)||z[0];j.innerHTML=`
    <div data-stn-part="dialog" data-stn-dialog="picker" class="st-pw-group-picker-dialog st-pw-gp-polished ${f?"st-pw-gp-meta-only-dialog":""}" role="dialog" aria-modal="true" aria-label="${g(N)}">
      <div class="st-pw-modal-header">
        <div class="st-pw-header-left">
          <span class="st-pw-modal-title">${q(N)}</span>
        </div>
        <div class="st-pw-modal-header-actions">
          <button data-stn-part="icon" type="button" class="st-pw-gp-close-btn" aria-label="关闭" title="关闭"><i class="fa-solid fa-xmark" aria-hidden="true"></i></button>
        </div>
      </div>

      <div class="st-pw-gp-main">
      <div class="st-pw-gp-controls">
        ${y?`
              <div class="st-pw-gp-name-wrap">
                <input type="text" id="st_pw_gp_group_name" class="text_pole st-pw-gp-name-input" aria-label="分组名称"
                  placeholder="输入分组名称（支持 大类/子组）" value="${g(_)}" autocomplete="off" />
                <div class="st-pw-gp-parent-row">
                  <span class="st-pw-gp-field-label">上级大类</span>
                  <select id="st_pw_gp_parent_select" hidden>
                    ${z.map(x=>`<option value="${g(x.value)}" ${x===I?"selected":""}>${q(x.label)}</option>`).join("")}
                  </select>
                  <button type="button" class="st-pw-gp-parent-trigger" aria-label="选择上级大类" aria-expanded="false"
                    aria-controls="st_pw_gp_parent_options"><span>${q(I.label)}</span><i class="fa-solid fa-chevron-down" aria-hidden="true"></i></button>
                  <button data-stn-intent="create" type="button" class="st-pw-link-btn st-pw-gp-quick-new-parent" title="创建新的上级大类">+ 新建大类</button>
                  <div data-stn-part="menu" id="st_pw_gp_parent_options" class="st-pw-gp-parent-options" hidden>
                    <input data-stn-part="search" type="search" class="st-pw-themed-search" aria-label="搜索上级大类" placeholder="搜索上级大类…" autocomplete="off">
                    <div class="st-pw-gp-parent-matches">
                      ${z.map(x=>`<button data-stn-part="option" type="button" data-pw-parent-value="${g(x.value)}"
                        aria-pressed="${x===I}">${q(x.label)}</button>`).join("")}
                      <div class="st-pw-gp-no-parent-match" role="status" hidden>没有匹配的大类</div>
                    </div>
                  </div>
                  <input type="text" id="st_pw_gp_custom_parent" class="text_pole st-pw-gp-custom-parent ${Y?"":"st-pw-hidden"}"
                    aria-label="新建上级大类名称" placeholder="输入新大类名称…" value="${g(L)}" autocomplete="off" />
                </div>
                <div class="st-pw-gp-name-err st-pw-hidden">请先填写分组名称</div>
                ${!f&&k.length>0?`
                      <div data-stn-frame="card" class="st-pw-gp-samename-bar">
                        <div class="st-pw-gp-samename-head">
                          <span><i class="fa-solid fa-user-group" aria-hidden="true"></i> 发现 ${k.length} 组同名人设</span>
                          <div class="st-pw-gp-samename-actions">
                            <button data-stn-intent="create" type="button" class="st-pw-link-btn st-pw-gp-auto-all-samename" title="按同名创建并保存所有分组">一键全建</button>
                            <button type="button" class="st-pw-gp-samename-toggle" aria-label="收起同名建议" aria-expanded="true" aria-controls="st_pw_gp_samename_chips">
                              <i class="fa-solid fa-chevron-up" aria-hidden="true"></i>
                            </button>
                          </div>
                        </div>
                        <div id="st_pw_gp_samename_chips" class="st-pw-gp-samename-chips ${k.length>4?"is-two-rows":""}">
                          ${k.map(x=>`
                                <button type="button" class="st-pw-filter-pill st-pw-gp-samename-chip" data-samename="${g(x.name)}" title="填入组名「${g(x.name)}」并自动勾选这 ${x.members.length} 个同名 User">
                                  ${q(x.name)} (${x.members.length})
                                </button>
                              `).join("")}
                        </div>
                      </div>
                    `:""}
              </div>
            `:""}

        ${f?"":`
              <div class="st-pw-gp-search-row">
                <div data-stn-part="search-box" class="st-pw-gp-search-input-wrap">
                  <i class="fa-solid fa-magnifying-glass st-pw-gp-search-icon"></i>
                  <input data-stn-part="search" type="text" id="st_pw_gp_search" class="text_pole st-pw-gp-search-input st-pw-themed-search" aria-label="搜索成员" placeholder="搜索成员名称、分组或标签…" autocomplete="off" />
                  <button data-stn-part="icon" type="button" class="st-pw-gp-search-clear st-pw-hidden" title="清空搜索">×</button>
                </div>
              </div>

              <div class="st-pw-gp-toolbar-row">
                <div data-stn-part="segments" class="st-pw-group-tabs st-pw-gp-tabs">
                  <button type="button" class="st-pw-filter-pill active" data-gp-tab="all">全部 ${h.length}</button>
                  <button type="button" class="st-pw-filter-pill" data-gp-tab="checked">已选 <span class="st-pw-gp-tab-checked-num">${d.size}</span></button>
                  <button type="button" class="st-pw-filter-pill" data-gp-tab="ungrouped">未分组 ${W}</button>
                  <button type="button" class="st-pw-filter-pill" data-gp-tab="fav">收藏 ${B}</button>
                </div>
                <button type="button" class="st-pw-link-btn st-pw-gp-select-visible" aria-pressed="false" title="只操作当前筛选结果">全选</button>
              </div>
            `}
      </div>

      ${f?"":'<div class="st-pw-gp-list"></div>'}
      </div>

      <div class="st-pw-gp-footer">
        ${f?`
              <button type="button" class="st-pw-link-btn st-pw-gp-switch-members" title="展开成员列表，顺便批量勾选或移出组内 User">
                <i class="fa-solid fa-user-plus"></i> 顺便增减组内 User (${d.size})
              </button>
            `:`<span class="st-pw-gp-selected-summary">已选 <strong class="st-pw-gp-count-num">${d.size}</strong> 人</span>`}
        <div class="st-pw-gp-footer-btns">
          <button data-stn-action="secondary" type="button" class="menu_button st-pw-gp-cancel-btn">取消</button>
          <button data-stn-intent="${w?"create":"save"}" type="button" class="menu_button st-pw-primary-btn st-pw-gp-confirm-btn"></button>
        </div>
      </div>
    </div>
  `;const O=j.querySelector(".st-pw-gp-list"),H=j.querySelector("#st_pw_gp_parent_select"),V=j.querySelector("#st_pw_gp_custom_parent"),ft=j.querySelector(".st-pw-gp-quick-new-parent"),rt=j.querySelector("#st_pw_gp_group_name"),ct=j.querySelector(".st-pw-gp-name-err"),M=j.querySelector("#st_pw_gp_search"),X=j.querySelector(".st-pw-gp-search-clear"),st=j.querySelector(".st-pw-gp-confirm-btn"),J=j.querySelector(".st-pw-gp-select-visible"),at=j.querySelector(".st-pw-gp-polished"),it=j.querySelector(".st-pw-gp-parent-trigger"),pt=j.querySelector(".st-pw-gp-parent-options"),$t=pt?.querySelector("input"),Ht=[...pt?.querySelectorAll("[data-pw-parent-value]")||[]],Vt=j.querySelector(".st-pw-gp-samename-toggle"),je=j.querySelector(".st-pw-gp-samename-chips");function cs(){if(!(!it||!H)){it.querySelector("span").textContent=H.selectedOptions[0]?.textContent||z[0].label;for(const x of Ht)x.setAttribute("aria-pressed",String(x.dataset.pwParentValue===H.value))}}function oe(x){if(!(!pt||!it)&&(pt.hidden=!x,it.setAttribute("aria-expanded",String(x)),x&&$t)){const U=it.closest(".st-pw-gp-parent-row").getBoundingClientRect(),K=it.getBoundingClientRect(),ut=at.querySelector(".st-pw-gp-main").getBoundingClientRect().bottom,mt=K.bottom+5;pt.style.setProperty("--pw-gp-choices-top",mt-U.top+"px"),pt.style.setProperty("--pw-gp-choices-room",Math.max(82,ut-mt-6)+"px"),$t.value="",$t.dispatchEvent(new Event("input"))}}it?.addEventListener("click",()=>oe(pt.hidden)),pt?.addEventListener("keydown",x=>{x.key!=="Escape"||x.isComposing||(x.preventDefault(),x.stopPropagation(),oe(!1),it.focus({preventScroll:!0}))}),at?.addEventListener("click",x=>{pt&&!pt.hidden&&!x.target.closest(".st-pw-gp-parent-row")&&oe(!1)}),Qt($t,()=>{const x=$t.value.trim().toLowerCase();let U=!1;for(const K of Ht)K.hidden=!K.textContent.toLowerCase().includes(x),K.hidden||(U=!0);pt.querySelector('[role="status"]').hidden=U,pt.querySelector(".st-pw-gp-parent-matches").scrollTop=0});for(const x of Ht)x.addEventListener("click",()=>{H.value=x.dataset.pwParentValue,oe(!1),H.dispatchEvent(new Event("change"))});Vt?.addEventListener("click",()=>{if(!je)return;const x=je.hidden=!je.hidden;Vt.setAttribute("aria-expanded",String(!x)),Vt.setAttribute("aria-label",x?"展开同名建议":"收起同名建议")}),H?.addEventListener("change",()=>{const x=H.value==="__custom_parent__";V?.classList.toggle("st-pw-hidden",!x),V?.classList.remove("st-pw-input-invalid"),ct?.classList.add("st-pw-hidden"),cs(),x?V?.focus():rt&&(rt.placeholder=H.value?`在「${H.value}」下输入子分组名称…`:"输入分组名称（支持 大类/子组）")}),ft?.addEventListener("click",()=>{H&&(H.value="__custom_parent__",oe(!1),H.dispatchEvent(new Event("change")))}),V?.addEventListener("input",()=>{V.classList.remove("st-pw-input-invalid"),ct?.classList.add("st-pw-hidden")}),V?.addEventListener("keydown",x=>{x.key==="Enter"&&(x.preventDefault(),rt&&!rt.value.trim()?rt.focus():st?.click())}),j.querySelectorAll(".st-pw-gp-samename-chip[data-samename]").forEach(x=>{x.addEventListener("click",()=>{const U=x.getAttribute("data-samename")||"";if(!U)return;const K=k.find(ut=>ut.keyLower===U.toLowerCase());if(rt&&(rt.value=U,rt.classList.remove("st-pw-input-invalid"),ct?.classList.add("st-pw-hidden")),K){d.clear();for(const ut of K.members)d.add(ut.avatarId);Kt()}})}),j.querySelector(".st-pw-gp-auto-all-samename")?.addEventListener("click",()=>{p.autoGroupSameName=!0;const{groupCount:x,memberCount:U}=Bs(h),K=document.querySelector("#st_pw_auto_group_samename");K&&(K.checked=!0),Mt(),F(),x>0&&globalThis.toastr?.success?.(`已按同名自动创建/归并 ${x} 个分组（共整理 ${U} 个同名 User）`)}),j.querySelector(".st-pw-gp-switch-members")?.addEventListener("click",()=>{Et({mode:"edit_group",targetName:u,draftParent:H?H.value:"",draftCustomParent:V?V.value:"",draftGroupName:rt?rt.value:_,onSaved:c})});function Ue(){if(H?.value==="__custom_parent__"&&!String(V?.value||"").replaceAll("/","·").trim())return ct&&(ct.textContent="请先输入新上级大类名称（若不需要大类，可将下拉框切回「无」）",ct.classList.remove("st-pw-hidden")),V?.classList.add("st-pw-input-invalid"),V?.focus(),globalThis.toastr?.warning?.("请先输入新上级大类名称"),null;const x=String(rt?.value||"").trim();if(!x)return ct&&(ct.textContent="请先填写分组名称",ct.classList.remove("st-pw-hidden")),rt?.classList.add("st-pw-input-invalid"),rt?.focus(),globalThis.toastr?.warning?.("请先输入分组名称"),null;let U="";H&&(H.value==="__custom_parent__"?U=String(V?.value||"").replaceAll("/","·").trim():U=String(H.value||"").trim());const K=U?`${U}/${x.replaceAll("/","·").trim()}`:x;return Lt(K)||null}function ds(){const x=m.trim().toLowerCase();return h.filter(U=>$==="checked"&&!d.has(U.avatarId)||$==="ungrouped"&&ot(U.meta).length>0||$==="fav"&&!U.meta.favorite?!1:wt(U,x))}function Oe(){const x=d.size;if(J){const U=P.length>0&&P.every(K=>d.has(K));J.disabled=!P.length,J.textContent=U?"取消全选":"全选",J.setAttribute("aria-pressed",String(U))}j.querySelectorAll(".st-pw-gp-count-num, .st-pw-gp-tab-checked-num").forEach(U=>{U.textContent=String(x)}),j.querySelectorAll("[data-gp-tab]").forEach(U=>{U.classList.toggle("active",U.getAttribute("data-gp-tab")===$)}),st&&(w?st.innerHTML=x>0?`创建分组（${x} 人）`:"创建空分组":f?st.innerHTML='<i class="fa-solid fa-check"></i> 保存修改':v?st.innerHTML=`<i class="fa-solid fa-check"></i> 保存修改 (${x})`:st.innerHTML=`<i class="fa-solid fa-check"></i> 保存成员 (${x})`)}function Kt(){const x=O?ds():[];if(P=x.map(U=>U.avatarId),Oe(),!!O){if(x.length===0){O.innerHTML=`<div class="st-pw-empty-state">${m.trim()?"没有匹配当前搜索词的 User，试试换个关键词":$==="checked"?"暂未勾选任何 User，切回「全部」点击任意行即可多选":"当前筛选下暂无 User"}</div>`;return}O.innerHTML=x.map(U=>{const K=d.has(U.avatarId),ut=Ct(U.avatarId),mt=ot(U.meta),St=v&&u?mt.filter(ke=>ke!==u):mt,Nt=St.slice(0,2),jt=St.length-Nt.length,ie=Nt.map(ke=>`<span data-stn-part="badge" class="st-pw-tiny-tag">${v?`也在:${q(ke)}`:q(ke)}</span>`).join("")+(jt>0?`<span data-stn-part="badge" class="st-pw-tiny-tag" title="${g(St.join(" / "))}">+${jt}组</span>`:""),Jt=U.meta.boundCharacters?.length||0,Se=[];return Se.push(U.lorebook?`<span class="st-pw-item-book">${q(U.lorebook)}</span>`:'<span class="st-pw-muted">未绑书</span>'),Jt>0&&Se.push(`<span>· 绑${Jt}卡${Jt===1?`(${q(U.meta.boundCharacters[0])})`:""}</span>`),U.meta.tags?.length&&Se.push(`<span class="st-pw-muted">· #${q(U.meta.tags.slice(0,2).join(" #"))}</span>`),`
          <div class="st-pw-gp-item ${K?"is-checked":""}" data-avatar-id="${g(U.avatarId)}">
            <input data-stn-part="check" type="checkbox" class="st-pw-gp-check" data-avatar-id="${g(U.avatarId)}" ${K?"checked":""} aria-label="勾选 ${g(U.name)}" />
            <img class="st-pw-item-avatar st-pw-gp-avatar b-loaded loaded" src="${g(U.avatarUrl)}" data-real-src="${g(U.avatarUrl)}" data-no-lazy="1" data-loaded="true" data-avatar-id="${g(U.avatarId)}" data-fallback-src="${g(ut)}" decoding="async" alt="" />
            <div class="st-pw-item-main">
              <div class="st-pw-item-title-line">
                <span class="st-pw-item-name">${q(U.name)}</span>
                ${U.isActive?'<span data-stn-part="badge" class="st-pw-tiny-tag">当前</span>':""}
                ${ie}
              </div>
              <div class="st-pw-item-sub-line">
                ${Se.join(" ")}
              </div>
            </div>
          </div>
        `}).join(""),It(O)}}function pa(x,U,K=!1){if(!x||!O)return;const ut=typeof U=="boolean"?U:!d.has(x);if(K&&T&&T!==x){const mt=P.indexOf(T),St=P.indexOf(x);if(mt!==-1&&St!==-1){const[Nt,jt]=mt<St?[mt,St]:[St,mt];for(let ie=Nt;ie<=jt;ie++){const Jt=P[ie];ut?d.add(Jt):d.delete(Jt)}}else ut?d.add(x):d.delete(x)}else ut?d.add(x):d.delete(x);if(T=x,$==="checked"&&!ut){const mt=O.scrollTop;Kt(),O.scrollTop=mt;return}O.querySelectorAll(".st-pw-gp-item").forEach(mt=>{const St=mt.getAttribute("data-avatar-id"),Nt=d.has(St);mt.classList.toggle("is-checked",Nt);const jt=mt.querySelector(".st-pw-gp-check");jt&&jt.checked!==Nt&&(jt.checked=Nt)}),Oe()}const Mt=()=>{j.classList.add("st-pw-hidden")};j.querySelector(".st-pw-gp-close-btn")?.addEventListener("click",Mt),j.querySelector(".st-pw-gp-cancel-btn")?.addEventListener("click",Mt),rt?.addEventListener("input",()=>{ct?.classList.add("st-pw-hidden"),rt.classList.remove("st-pw-input-invalid")}),rt?.addEventListener("keydown",x=>{x.isComposing||x.keyCode===229||x.key==="Enter"&&(x.preventDefault(),w&&d.size===0&&M?M.focus():st?.click())}),Qt(M,x=>{m=x,X?.classList.toggle("st-pw-hidden",!m),O&&(O.scrollTop=0),Kt()}),X?.addEventListener("click",()=>{M&&(M.value="",M.dispatchEvent(new Event("input")),M.focus())}),j.querySelectorAll("[data-gp-tab]").forEach(x=>{x.addEventListener("click",()=>{const U=x.getAttribute("data-gp-tab")||"all";$!==U&&($=U,O&&(O.scrollTop=0),Kt())})}),J?.addEventListener("click",()=>{const x=P.length>0&&P.every(U=>d.has(U));for(const U of P)x?d.delete(U):d.add(U);if($==="checked"&&x){Kt();return}O?.querySelectorAll(".st-pw-gp-item").forEach(U=>{const K=d.has(U.dataset.avatarId);U.classList.toggle("is-checked",K);const ut=U.querySelector(".st-pw-gp-check");ut&&(ut.checked=K)}),Oe()}),O?.addEventListener("click",x=>{const U=x.target.closest(".st-pw-gp-item");if(!U)return;const K=U.getAttribute("data-avatar-id");K&&(x.target.classList.contains("st-pw-gp-check")?pa(K,x.target.checked,!!x.shiftKey):(x.preventDefault(),pa(K,!d.has(K),!!x.shiftKey)))}),st?.addEventListener("click",async()=>{if(w){const x=Ue();if(!x)return;p.groups.includes(x)||p.groups.push(x);for(const K of d)Yt(lt(K),x);const U=nt(x);if(Array.isArray(p.excludedAutoSameNames)){const K=new Set([x.toLowerCase(),(U.child||U.fullName).toLowerCase()]);p.excludedAutoSameNames=p.excludedAutoSameNames.filter(ut=>!K.has(String(ut||"").trim().toLowerCase()))}n.batchAssignTarget=null,U.isSubgroup&&n.collapsedSections.delete(`gparent:${U.parent}`),n.collapsedSections.delete(`group:${x}`),yt(),D(),R(),Mt(),F(),c?.(x,[...d]),globalThis.toastr?.success?.(d.size>0?`已创建分组「${x}」并加入 ${d.size} 个 User`:`已创建分组「${x}」`);return}if(f&&u){const x=Ue();if(!x)return;if(x===u){Mt();return}Fe(new Map([[u,x]]));const U=nt(x);n.batchAssignTarget=null,yt(),D(),R(),Mt(),F(),c?.(x,[...d]),globalThis.toastr?.success?.(!A.isSubgroup&&U.isSubgroup?`已将「${u}」归入大类「${U.parent}」`:A.isSubgroup&&!U.isSubgroup?`已将「${x}」移出大类，恢复为一级分组`:`已更新分组为「${x}」`);return}if(v&&u){const x=Ue();if(!x)return;x!==u?Fe(new Map([[u,x]])):p.groups.includes(x)||p.groups.push(x);for(const K of h){const ut=lt(K.avatarId),mt=l.has(K.avatarId);d.has(K.avatarId)?Yt(ut,x):(x===u||mt)&&pe(ut,x)}const U=nt(x);n.batchAssignTarget=null,U.isSubgroup&&n.collapsedSections.delete(`gparent:${U.parent}`),n.collapsedSections.delete(`group:${x}`),yt(),D(),R(),Mt(),F(),c?.(x,[...d]),globalThis.toastr?.success?.(`已保存分组「${x}」（共 ${d.size} 人）`);return}if(C&&u){st.disabled=!0;for(const x of h){const U=l.has(x.avatarId),K=d.has(x.avatarId);!U&&K?await xt(x.avatarId,u,{skipRefresh:!0}):U&&!K&&await ee(x.avatarId,u,{skipRefresh:!0})}n.batchAssignTarget=null,n.collapsedSections.delete(`char:${u}`),yt(),D(),R(),Mt(),F(),c?.(u,[...d]),globalThis.toastr?.success?.(`已更新角色「${u}」绑定的 User（共 ${d.size} 人）`)}}),Kt(),requestAnimationFrame(()=>{if(!(!at?.isConnected||j.classList.contains("st-pw-hidden"))){if(matchMedia("(pointer: coarse)").matches){at.querySelector(".st-pw-gp-close-btn")?.focus({preventScroll:!0});return}Y&&V?V.focus({preventScroll:!0}):(w||f)&&rt?rt.focus({preventScroll:!0}):M&&M.focus({preventScroll:!0})}})}function or(t){const e=String(t||"").trim();if(!e)return;const a=et(),{customGroups:s}=Dt(a),o=new Map;for(const y of s){const A=nt(y.name);A.isSubgroup&&o.set(A.parent,(o.get(A.parent)||0)+1)}const r=s.filter(y=>{const A=nt(y.name);return A.isSubgroup&&A.parent===e}),i=s.filter(y=>!nt(y.name).isSubgroup&&y.name!==e&&!(o.get(y.name)>0)),c=[...r.map(y=>({fullName:y.name,displayName:nt(y.name).child,memberCount:y.members.length,wasChild:!0})),...i.map(y=>({fullName:y.name,displayName:y.name,memberCount:y.members.length,wasChild:!1}))],p=new Set(r.map(y=>y.name));let h=document.querySelector("#st_pw_group_member_modal");h||(h=document.createElement("div"),h.id="st_pw_group_member_modal",h.dataset.stnPart="overlay",h.className="st-pw-modal-backdrop st-pw-group-picker-backdrop",document.body.appendChild(h)),Gt(h),h.classList.remove("st-pw-hidden"),ye(h);const u=`编辑大类文件夹「${e}」`;h.innerHTML=`
    <div data-stn-part="dialog" data-stn-dialog="picker" class="st-pw-group-picker-dialog" role="dialog" aria-modal="true" aria-label="${g(u)}">
      <div class="st-pw-modal-header">
        <div class="st-pw-header-left">
          <span class="st-pw-modal-title">${q(u)}</span>
        </div>
        <div class="st-pw-modal-header-actions">
          <button data-stn-action="tool" type="button" class="menu_button st-pw-mini-btn st-pw-gp-close-btn" title="关闭"><i class="fa-solid fa-xmark"></i> 关闭</button>
        </div>
      </div>

      <div class="st-pw-gp-controls">
        <div class="st-pw-gp-name-wrap">
          <div class="st-pw-gp-field-head">
            <span class="st-pw-gp-field-label">大类文件夹名称</span>
          </div>
          <input type="text" id="st_pw_parent_edit_name" class="text_pole st-pw-gp-name-input" value="${g(e)}" placeholder="输入大类名称…" autocomplete="off" />
          <div class="st-pw-gp-name-err st-pw-hidden">请先填写大类名称</div>
        </div>
        <div class="st-pw-gp-subhint">
          勾选下方已有独立分组可一键并入此大类；取消勾选现有子分组可将其移回一级独立分组。
        </div>
      </div>

      <div class="st-pw-gp-list">
        ${c.length===0?'<div class="st-pw-empty-state">暂无可调整的子分组或独立分组</div>':c.map(y=>{const A=p.has(y.fullName);return`
                    <div data-stn-frame="card" class="st-pw-gp-item ${A?"is-checked":""}" data-folder-name="${g(y.fullName)}">
                      <input data-stn-part="check" type="checkbox" class="st-pw-gp-check" data-folder-name="${g(y.fullName)}" ${A?"checked":""} />
                      <div class="st-pw-item-main">
                        <div class="st-pw-item-title-line">
                          <i class="fa-${y.wasChild?"solid fa-folder-tree":"regular fa-folder"}" style="opacity:0.8;"></i>
                          <span class="st-pw-item-name">${q(y.displayName)}</span>
                          <span data-stn-part="badge" class="st-pw-tiny-tag">${y.memberCount} 人</span>
                          <span data-stn-part="badge" class="st-pw-tiny-tag">${y.wasChild?"当前子组":"独立分组"}</span>
                        </div>
                      </div>
                    </div>
                  `}).join("")}
      </div>

      <div class="st-pw-gp-footer">
        <span class="st-pw-gp-selected-summary">归入此大类：<strong class="st-pw-gp-count-num">${p.size}</strong> 个子分组</span>
        <div class="st-pw-gp-footer-btns">
          <button data-stn-action="secondary" type="button" class="menu_button st-pw-gp-cancel-btn">取消</button>
          <button data-stn-intent="save" type="button" class="menu_button st-pw-primary-btn st-pw-gp-confirm-btn"><i class="fa-solid fa-check"></i> 保存修改</button>
        </div>
      </div>
    </div>
  `;const b=()=>h.classList.add("st-pw-hidden");h.querySelector(".st-pw-gp-close-btn")?.addEventListener("click",b),h.querySelector(".st-pw-gp-cancel-btn")?.addEventListener("click",b);const w=h.querySelector("#st_pw_parent_edit_name"),v=h.querySelector(".st-pw-gp-name-err"),f=h.querySelector(".st-pw-gp-list"),C=h.querySelector(".st-pw-gp-count-num");w?.addEventListener("input",()=>{w.classList.remove("st-pw-input-invalid"),v?.classList.add("st-pw-hidden")}),f?.addEventListener("click",y=>{const A=y.target.closest(".st-pw-gp-item");if(!A)return;const E=A.getAttribute("data-folder-name");if(!E)return;const S=y.target.classList.contains("st-pw-gp-check")?y.target.checked:!p.has(E);y.target.classList.contains("st-pw-gp-check")||y.preventDefault(),S?p.add(E):p.delete(E),A.classList.toggle("is-checked",S);const L=A.querySelector(".st-pw-gp-check");L&&(L.checked=S),C&&(C.textContent=String(p.size))}),h.querySelector(".st-pw-gp-confirm-btn")?.addEventListener("click",()=>{const y=String(w?.value||"").replaceAll("/","·").trim();if(!y){v?.classList.remove("st-pw-hidden"),w?.classList.add("st-pw-input-invalid"),w?.focus(),globalThis.toastr?.warning?.("请填写大类名称");return}const A=new Map;if(y!==e){const E=Z();((E.groups||[]).includes(e)||Object.values(E.profiles||{}).some(S=>ot(S).includes(e)))&&A.set(e,y)}for(const E of c){const S=p.has(E.fullName);if(E.wasChild){const L=S?`${y}/${E.displayName}`:E.displayName;L!==E.fullName&&A.set(E.fullName,L)}else S&&A.set(E.fullName,`${y}/${E.displayName}`)}A.size>0&&Fe(A),n.activeFilter===`gparent:${e}`&&(n.activeFilter=p.size>0?`gparent:${y}`:"all"),n.collapsedSections.delete(`gparent:${y}`),yt(),D(),R(),b(),F(),globalThis.toastr?.success?.(`已保存大类「${y}」（共 ${p.size} 个子分组）`)}),requestAnimationFrame(()=>{w?.focus({preventScroll:!0})})}function Pt(t,e,a="",s=Ot(t)){return`
    <button type="button" data-stn-part="fold-trigger" class="st-pw-right-block-toggle" data-block-id="${g(t)}" aria-expanded="${!s}" title="点击折叠或展开此栏">
      <i class="fa-solid fa-chevron-${s?"right":"down"} st-pw-folder-arrow"></i>
      <span class="st-pw-block-title">${q(e)}</span>
      ${s&&a?`<span data-stn-part="badge" class="st-pw-block-summary-pill">${q(a)}</span>`:""}
    </button>
  `}function Xa(t,e,a="",s=!1){const o=Array.isArray(t?.meta?.boundCharacters)?t.meta.boundCharacters:[],r=String(a||"").toLowerCase(),i=[...o].sort((b,w)=>{const v=r&&b.toLowerCase()===r,f=r&&w.toLowerCase()===r;return v!==f?v?-1:1:0}),c=i.length,p=n.expandedBoundCharsForAvatar.has(t.avatarId),h=c>We&&!p,u=h?i.slice(0,We):i;return`
    <div class="st-pw-char-chips-row">
      ${c===0?'<span class="st-pw-muted" style="font-size:0.82rem;">未绑定角色</span>':u.map(b=>`
                  <span data-stn-part="badge" class="st-pw-char-chip">
                    <span class="st-pw-char-chip-jump" data-char="${g(b)}" title="点击在左侧筛选该角色组下的所有 User">${q(b)}</span>
                    <button data-stn-intent="remove" data-stn-part="icon" type="button" class="st-pw-chip-remove" data-char="${g(b)}" title="移出该角色组">×</button>
                  </span>
                `).join("")}
      ${c>We?`
            <button data-stn-action="tool" type="button" class="menu_button st-pw-mini-btn st-pw-toggle-all-bound-chars" data-avatar-id="${g(t.avatarId)}">
              ${h?`展开全部 ${c} 个 ▾`:`收起 (${c}) ▴`}
            </button>
          `:""}
      ${c>=2?`
            <button data-stn-action="tool" type="button" class="menu_button st-pw-mini-btn st-pw-clear-persona-chars-btn" data-avatar-id="${g(t.avatarId)}" title="一键清空此 User 绑定的全部角色卡">
              清空绑定 (${c})
            </button>
          `:""}
      ${s?`<button data-stn-intent="add" type="button" class="st-pw-pick-detail-character st-pw-picker-trigger" aria-label="选择角色卡加入该角色组"><span>+ 选择角色卡加入该角色组</span><i class="fa-solid fa-chevron-down" aria-hidden="true"></i></button>
        <template class="st-pw-detail-character-options">
          ${e.map(b=>`<option value="${g(b.name)}">${q(b.name)}</option>`).join("")}
          <option value="__custom__">手动输入角色名…</option>
        </template>`:`<select data-stn-part="field" id="st_pw_bind_char_select" class="text_pole st-pw-char-add-select">
        <option value="">+ 选择角色卡加入该角色组…</option>
        ${e.map(b=>`<option value="${g(b.name)}">${q(b.name)}</option>`).join("")}
        <option value="__custom__">手动输入角色名…</option>
      </select>`}
    </div>
  `}function ts(t,e=Ot("right:stats"),a=!1){const s=kt(t.avatarId),o=`${s.charCount}角 · ${s.chatCount}档 · ${Be(s.durationMs)}`;return`
    <div class="st-pw-block ${e?"is-block-collapsed":""}">
      <div class="st-pw-block-header">
        ${Pt("right:stats","使用足迹统计",o,e)}
        <div class="st-pw-inline-header-btns">

          ${!a&&!e&&s.byCharacter.length>0?`
                <button data-stn-action="tool" type="button" class="menu_button st-pw-mini-btn st-pw-toggle-stats-detail-btn">
                  ${n.showStatsDetail?"收起明细":"角色明细"}
                </button>
              `:""}
          ${!e&&(s.chatCount>0||s.durationMs>0)?`
                <button data-stn-intent="reset" type="button" class="menu_button st-pw-mini-btn st-pw-reset-user-stats-btn" title="清空此 User 的使用统计记录">
                  重置
                </button>
              `:""}
        </div>
      </div>

      ${e?"":`
            <div class="st-pw-stats-metrics-row">
              <div data-stn-part="subsection" class="st-pw-stat-cell">
                <span class="st-pw-stat-label">聊过角色卡</span>
                <strong class="st-pw-stat-val">${s.charCount} <small>个</small></strong>
              </div>
              <div data-stn-part="subsection" class="st-pw-stat-cell">
                <span class="st-pw-stat-label">聊天档数</span>
                <strong class="st-pw-stat-val">${s.chatCount} <small>个档</small></strong>
              </div>
              <div data-stn-part="subsection" class="st-pw-stat-cell">
                <span class="st-pw-stat-label">互动消息</span>
                <strong class="st-pw-stat-val">${s.totalMsgs} <small>条</small></strong>
              </div>
              <div data-stn-part="subsection" class="st-pw-stat-cell">
                <span class="st-pw-stat-label">累计聊天时长</span>
                <strong class="st-pw-stat-val">${q(ze(s.durationMs))}</strong>
              </div>
            </div>

            ${!a&&n.showStatsDetail&&s.byCharacter.length>0?`
                  <div class="st-pw-compact-rows">
                    ${s.byCharacter.map(r=>`
                          <div class="st-pw-compact-row">
                            <span class="st-pw-row-main-text"><strong>${q(r.charName)}</strong></span>
                            <span class="st-pw-muted" style="font-size:0.8rem;">${r.chatCount} 个档 · ${r.userMsgs+r.aiMsgs} 条消息 · ${q(ze(r.durationMs))}</span>
                          </div>
                        `).join("")}
                  </div>
                `:""}
          `}
    </div>
  `}function es(t,e=Ot("right:presets")){const a=t.meta,s=Array.isArray(a.presets)?a.presets:[];return`
    <div class="st-pw-block ${e?"is-block-collapsed":""}">
      <div class="st-pw-block-header">
        ${Pt("right:presets","变体与状态快照",`${s.length} 套快照`,e)}
        ${e?"":`        <div class="st-pw-inline-header-btns">
          <button data-stn-intent="save" type="button" class="menu_button st-pw-mini-btn st-pw-save-preset-btn" title="将当前人设描述、主世界书及条目开关、附加书与随身设定保存为一套状态快照">
            + 存快照
          </button>
          <button data-stn-intent="copy" type="button" class="menu_button st-pw-mini-btn st-pw-clone-variant-btn" title="完整克隆此 User（连带头像、描述、世界书、随身设定、所属角色组/自定义组及快照）">
            <i class="fa-solid fa-copy"></i> 克隆变体
          </button>
        </div>`}
      </div>
      ${e?"":s.length===0?'<div class="st-pw-muted-hint">可保存多套「人设描述 + 主世界书条目开关 + 附加书 + 随身设定」状态快照（如日常态/战斗态/IF线）。</div>':`
              <div class="st-pw-compact-rows">
                ${s.map(o=>{const r=a.activePresetId===o.id,i=Array.isArray(o.extraWorldbooks)?o.extraWorldbooks.filter(u=>u.enabled).length:0,c=Array.isArray(o.traits)?o.traits.filter(u=>u.enabled).length:0,p=o.primaryEntryStates&&typeof o.primaryEntryStates=="object"?Object.values(o.primaryEntryStates).filter(u=>u&&!u.disable).length:null,h=[o.lorebook?`${o.lorebook}${p!==null?`(${p}条开)`:""}`:"无主书"];return i&&h.push(`+${i}书`),c&&h.push(`${c}设定`),h.push(`${String(o.description||"").length}字`),`
                      <div class="st-pw-compact-row ${r?"is-active-preset":""}" data-preset-id="${g(o.id)}">
                        <span data-stn-action="choice" aria-current="${r}" class="st-pw-mode-tag ${r?"is-constant":"is-keyword"} st-pw-apply-preset-btn" data-preset-id="${g(o.id)}" title="点击切换到此状态快照">
                          <span class="st-pw-dot"></span>${r?"当前快照":"快照"}
                        </span>
                        <span class="st-pw-row-main-text st-pw-apply-preset-btn" data-preset-id="${g(o.id)}" title="点击切换到此状态快照">
                          <strong>${q(o.name)}</strong>
                          <small class="st-pw-muted"> · ${q(h.join(" · "))}</small>
                        </span>
                        <button data-stn-action="tool" type="button" class="menu_button st-pw-mini-btn st-pw-apply-preset-btn" data-preset-id="${g(o.id)}" title="一键恢复此快照的描述、世界书条目开关与随身设定">
                          切换
                        </button>
                        <button data-stn-intent="save" type="button" class="menu_button st-pw-mini-btn st-pw-overwrite-preset-btn" data-preset-id="${g(o.id)}" title="用当前最新状态覆盖更新此快照">
                          更新
                        </button>
                        <button data-stn-action="tool" type="button" class="menu_button st-pw-mini-btn st-pw-preset-to-variant-btn" data-preset-id="${g(o.id)}" title="将此快照直接派生为一个新的独立 User 人设">
                          派生User
                        </button>
                        <button data-stn-intent="delete" data-stn-part="icon" type="button" class="st-pw-icon-btn st-pw-delete-preset-btn" data-preset-id="${g(o.id)}" title="删除此快照">
                          <i class="fa-solid fa-xmark"></i>
                        </button>
                      </div>
                    `}).join("")}
              </div>
            `}
    </div>
  `}function as(t){return(t||[]).map(e=>`<span data-stn-part="badge" class="st-pw-persona-tag-chip">
    <span>${q(e)}</span><button data-stn-intent="remove" data-stn-part="icon" type="button" class="st-pw-remove-persona-tag" data-tag="${g(e)}"
      aria-label="${g("移除标签 "+e)}">×</button></span>`).join("")}function ir(t,e,a,s,o,r=!1,i=!1){const c=t.meta,p=['<option value="">— 未绑定 —</option>',...e.map(I=>`<option value="${g(I)}" ${t.lorebook===I?"selected":""}>${q(I)}</option>`)].join(""),h=s&&c.boundCharacters.some(I=>I.toLowerCase()===s.toLowerCase()),u=a.filter(I=>!c.boundCharacters.some(O=>O.toLowerCase()===I.name.toLowerCase())),b=I=>i?!n.wardrobeExpandedBlocks?.has(I):Ot(I),w=b("right:binding"),v=b("right:worldbooks"),f=b("right:traits"),C=Ot("right:desc"),y=c.extraWorldbooks.filter(I=>I.enabled).length,A=c.traits.filter(I=>I.enabled).length,E=i?n.wardrobeDrafts.get(t.avatarId):null,S=!!E?.noteTab,L=E?.desc??t.description??"",_=E?.note??c.note??"",k=`<section class="st-pw-profile-editor" data-persona="${g(t.avatarId)}">
    <div class="st-pw-profile-editor-top">
      <div data-stn-part="segments" class="st-pw-editor-tabs" role="group" aria-label="编辑内容">
        <button type="button" data-st-pw-editor-tab="description" aria-pressed="${!S}">人设描述</button>
        <button type="button" data-st-pw-editor-tab="note" aria-pressed="${S}">私密备注</button>
      </div>
      <div data-stn-part="tools" class="st-pw-editor-actions-inline">
        <button type="button" data-stn-action="tool" class="menu_button st-pw-mini-btn st-pw-open-weaver-btn" data-avatar-id="${g(t.avatarId)}" title="使用 AI 生成或润色此人设描述">AI 编织</button>
        <button data-stn-intent="save" type="button" id="st_pw_save_base_desc_btn" class="menu_button st-pw-mini-btn">保存</button>
      </div>
    </div>
    <textarea id="st_pw_base_description" class="text_pole" rows="6" aria-label="人设描述" placeholder="发送给 AI 的基础人设描述…" ${S?"hidden":""}>${q(L)}</textarea>
    <textarea id="st_pw_private_note" class="text_pole" rows="6" aria-label="私密备注" placeholder="仅自己可见，不发给 AI…" ${S?"":"hidden"}>${q(_)}</textarea>
  </section>`,l=i?kt(t.avatarId):null,d=`<img class="st-pw-detail-avatar b-loaded loaded" src="${g(t.avatarUrl)}" data-real-src="${g(t.avatarUrl)}" data-no-lazy="1" data-loaded="true" data-avatar-id="${g(t.avatarId)}" data-fallback-src="${g(Ct(t.avatarId))}" decoding="async" alt="" />`,m=`<button data-stn-intent="rename" data-stn-part="icon" type="button" class="st-pw-rename-persona-btn${i?" st-pw-quiet-icon":" menu_button"}"
    aria-label="重命名人设" title="重命名人设"><i class="fa-solid fa-pencil" aria-hidden="true"></i></button>`,$=t.isActive||t.avatarId==="user-default.png"||t.avatarId.startsWith("luker_dedicated__"),T=(I,O,H,V="",ft="")=>`<button type="button" class="${I}" ${V}${ft?` data-stn-intent="${ft}"`:' data-stn-action="tool"'}>
    <i class="fa-solid fa-${O}" aria-hidden="true"></i><span>${H}</span></button>`,P=T("st-pw-change-avatar-btn","camera","更换头像",`data-avatar-id="${g(t.avatarId)}"`),j=i&&r?ma({kind:"persona",id:t.avatarId}):null,N=Array.isArray(j?.images)&&j.images.length?`${j.enabled?"已开启":"未开启"} · ${j.images.length} 张`:"添加轮换头像",W=r?T("st-pw-avatar-rotation-btn","images","头像轮换",i?`title="${N}" aria-description="${N}"`:""):"",B=T("st-pw-export-persona-btn","file-export","导出人设",`data-avatar-id="${g(t.avatarId)}"`,"export")+T("st-pw-copy-persona-file","clipboard","复制文件名",`data-avatar-id="${g(t.avatarId)}"`,"copy")+T("st-pw-delete-persona-btn st-pw-danger","trash-can","删除人设",`data-avatar-id="${g(t.avatarId)}" ${$?'disabled title="当前使用中或受保护的人设不可删除"':""}`,"delete"),Y=t.isActive?'<span data-stn-part="badge" class="st-pw-current-pill">当前使用中</span>':`<button type="button" data-stn-action="primary" class="menu_button st-pw-primary-btn st-pw-detail-switch-btn" data-avatar-id="${g(t.avatarId)}">切换为此 User</button>`,z=`
    <div class="st-pw-profile-top">
      <div class="st-pw-persona-detail-nav">
        <button type="button" data-stn-action="tool" class="st-pw-detail-back"><i class="fa-solid fa-chevron-left" aria-hidden="true"></i> 人设衣柜</button>
        ${re("更多人设操作",P+B)}
      </div>
      <section class="st-pw-profile-hero">
        <div class="st-pw-avatar-stack">
          <button type="button" class="st-pw-change-avatar-btn st-pw-avatar-trigger st-pw-hero-avatar"
            data-avatar-id="${g(t.avatarId)}" aria-label="点击头像更换头像">
            ${d}<span data-stn-part="badge" class="st-pw-camera-mark" aria-hidden="true"><i class="fa-solid fa-camera"></i></span>
          </button>
          ${W}
        </div>
        <div class="st-pw-hero-info">
          <div class="st-pw-detail-name"><strong>${q(t.name)}</strong>${m}</div>
          <div class="st-pw-hero-statline">已绑 ${c.boundCharacters.length} 卡 · ${l?.charCount??0}角 / ${l?.chatCount??0}档</div>
          <div class="st-pw-hero-chips">
            ${ia(t,o,!0)}
            <div class="st-pw-persona-tag-list">${as(c.tags)}</div>
            <button data-stn-intent="add" type="button" class="st-pw-persona-add st-pw-persona-add-tag" aria-expanded="false">+ 标签</button>
          </div>
        </div>
        <input type="text" class="st-pw-persona-tag-input text_pole" hidden aria-label="添加标签" autocomplete="off"
          placeholder="输入标签，逗号分隔，如：古风，现代" />
        <div class="st-pw-hero-switch">${Y}</div>
      </section>
    </div>`;return`
    ${i?z:`
      <div class="st-pw-detail-top">
        <div class="st-pw-detail-user-row">
          ${d}
          <div class="st-pw-detail-user-info">
            <div class="st-pw-detail-name-line">
              <span class="st-pw-detail-name"><strong>${q(t.name)}</strong>${m}</span>
              <span class="st-pw-mono-id">${q(t.avatarId)}</span>
              ${P}${W}${B}
            </div>
            <div class="st-pw-detail-meta-inputs">
              <input type="text" id="st_pw_detail_tags" class="text_pole" placeholder="标签 (逗号分隔)" value="${g(c.tags.join(", "))}" />
            </div>
            ${ia(t,o)}
          </div>
          <div>${Y}</div>
        </div>
      </div>`}

    ${i?k+'<section data-stn-frame="card" class="st-pw-profile-settings">':""}

    <!-- 世界书绑定 -->
    <div class="st-pw-block st-pw-worldbook-block ${v?"is-block-collapsed":""}">
      <div class="st-pw-block-header">
        ${Pt("right:worldbooks","世界书绑定",`${t.lorebook?`主:${t.lorebook}`:"未绑主书"}${y?` · +${y}书`:""}`,v)}
      </div>
      ${v?"":`
            <div class="st-pw-wb-bind-row">
              <span class="st-pw-field-label">主世界书</span>
              ${i?`<button type="button" data-stn-part="field" class="st-pw-picker-trigger st-pw-open-book-choice" data-book-select="st_pw_primary_book_select" aria-label="选择主世界书"><span>${q(t.lorebook||"— 未绑定 —")}</span><i class="fa-solid fa-chevron-down" aria-hidden="true"></i></button>`:""}
              <select data-stn-part="field" id="st_pw_primary_book_select" class="text_pole st-pw-flex-select" ${i?"hidden":""}>
                ${p}
              </select>
              <button type="button" data-stn-action="tool" class="menu_button st-pw-act-popup-book" data-book="${g(t.lorebook)}" ${t.lorebook?"":"disabled"}>
                查看条目
              </button>
              <button type="button" data-stn-action="tool" class="menu_button st-pw-act-jump-book" data-book="${g(t.lorebook)}" ${t.lorebook?"":"disabled"}>
                跳转编辑器
              </button>
            </div>

            <div class="st-pw-wb-bind-row">
              <span class="st-pw-field-label">附加书</span>
              ${i?'<button data-stn-intent="add" type="button" class="st-pw-picker-trigger st-pw-open-book-choice" data-book-select="st_pw_add_extra_book_select" aria-label="选择附加世界书"><span>添加额外关联世界书…</span><i class="fa-solid fa-chevron-down" aria-hidden="true"></i></button>':""}
              <select data-stn-part="field" id="st_pw_add_extra_book_select" class="text_pole st-pw-flex-select" ${i?"hidden":""}>
                <option value="">添加额外关联世界书…</option>
                ${e.filter(I=>I!==t.lorebook&&!c.extraWorldbooks.some(O=>O.name===I)).map(I=>`<option value="${g(I)}">${q(I)}</option>`).join("")}
              </select>
              <button data-stn-intent="add" type="button" id="st_pw_add_extra_book_btn" class="menu_button">添加</button>
            </div>

            ${c.extraWorldbooks.length>0?`
                  <div class="st-pw-compact-rows">
                    ${c.extraWorldbooks.map((I,O)=>`
                          <div class="st-pw-compact-row ${I.enabled?"":"is-disabled"}" data-idx="${O}">
                            <input data-stn-part="check" type="checkbox" class="st-pw-toggle-extra-book" data-idx="${O}" ${I.enabled?"checked":""} />
                            <span class="st-pw-row-main-text">${q(I.name)}</span>
                            <button type="button" data-stn-action="tool" class="menu_button st-pw-mini-btn st-pw-act-popup-book" data-book="${g(I.name)}">条目</button>
                            <button type="button" data-stn-action="tool" class="menu_button st-pw-mini-btn st-pw-act-jump-book" data-book="${g(I.name)}">跳转</button>
                            <button data-stn-intent="remove" data-stn-part="icon" type="button" class="st-pw-icon-btn st-pw-remove-extra-book" data-idx="${O}" title="移除"><i class="fa-solid fa-xmark"></i></button>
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
        ${f?"":'<button data-stn-intent="add" type="button" id="st_pw_add_trait_btn" class="menu_button st-pw-mini-btn">+ 添加设定</button>'}
      </div>
      ${f?"":c.traits.length===0?'<div class="st-pw-muted-hint">可添加随该 User 独立开关的补充设定片段（支持常驻或关键词触发）。</div>':`
              <div class="st-pw-compact-rows">
                ${c.traits.map((I,O)=>{const H=n.expandedTraitIdx===O,V=I.triggerMode==="keyword";return`
                      <div class="st-pw-trait-row ${I.enabled?"":"is-disabled"}" data-idx="${O}">
                        <div class="st-pw-compact-row">
                          <input data-stn-part="check" type="checkbox" class="st-pw-trait-enable" data-idx="${O}" ${I.enabled?"checked":""} />
                          <button type="button" data-stn-action="choice" aria-pressed="${!V}" class="st-pw-mode-tag ${V?"is-keyword":"is-constant"} st-pw-trait-toggle-mode" data-idx="${O}" title="点击切换常驻 / 关键词">
                            <span class="st-pw-dot"></span>${V?"关键词":"常驻"}
                          </button>
                          <span class="st-pw-row-main-text st-pw-trait-expand" data-idx="${O}">
                            ${q(I.title||`设定 #${O+1}`)}
                            ${V&&I.keywords?`<small class="st-pw-muted"> (${q(I.keywords)})</small>`:""}
                          </span>
                          <button type="button" class="st-pw-icon-btn st-pw-trait-expand" data-idx="${O}">
                            <i class="fa-solid fa-chevron-${H?"up":"down"}"></i>
                          </button>
                          <button data-stn-intent="delete" data-stn-part="icon" type="button" class="st-pw-icon-btn st-pw-trait-delete" data-idx="${O}" title="删除">
                            <i class="fa-solid fa-xmark"></i>
                          </button>
                        </div>
                        ${H?`
                              <div class="st-pw-trait-editor">
                                <div class="st-pw-form-grid">
                                  <input type="text" class="text_pole st-pw-trait-title" data-idx="${O}" placeholder="标题" value="${g(I.title)}" />
                                  <input type="text" class="text_pole st-pw-trait-keywords" data-idx="${O}" placeholder="触发关键词（逗号分隔，仅关键词模式生效）" value="${g(I.keywords||"")}" />
                                </div>
                                <textarea class="text_pole st-pw-trait-content" data-idx="${O}" rows="4" placeholder="设定内容…">${q(I.content||"")}</textarea>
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
        ${Pt("right:binding","绑定角色卡",`已绑 ${c.boundCharacters.length} 卡`,w)}
        ${s&&!h&&(!i||!w)?`<button data-stn-intent="add" type="button" id="st_pw_bind_current_char_btn" class="menu_button st-pw-mini-btn" data-char="${g(s)}">+ 绑到当前角色「${q(s)}」</button>`:""}
      </div>
      ${w?"":Xa(t,u,s,i)}
    </div>

    <!-- 变体克隆 & 状态快照预设 -->
    ${es(t,b("right:presets"))}

    <!-- 使用足迹统计 -->
    ${ts(t,b("right:stats"),i)}
    ${i?"</section>":""}

    <!-- 独立衣柜保留原版描述编辑器 -->
    ${i?"":`<div class="st-pw-block ${C?"is-block-collapsed":""}">
      <div class="st-pw-block-header">
        ${Pt("right:desc","人设描述 & 备注",`描述 ${(t.description||"").length} 字`)}
        ${C?"":`<div class="st-pw-inline-header-btns"><button type="button" data-stn-action="tool" class="menu_button st-pw-mini-btn st-pw-open-weaver-btn" data-avatar-id="${g(t.avatarId)}" title="使用 AI 生成或润色此人设描述">AI 编织</button><button data-stn-intent="save" type="button" id="st_pw_save_base_desc_btn" class="menu_button st-pw-mini-btn">保存描述</button></div>`}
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
  `}function lr(t){if(n.editorResizeObserver?.disconnect(),n.editorResizeObserver=null,!t.closest(".stn-wardrobe-resizable")||!window.matchMedia("(min-width: 1001px) and (pointer: fine)").matches)return;const e=t.querySelector("#st_pw_base_description"),a=t.querySelector(".st-pw-detail-pane");if(!e||!a)return;let s=e.style.height;n.editorResizeObserver=new MutationObserver(()=>{const o=e.style.height;if(o===s)return;const r=parseFloat(s)||0;if(s=o,!(parseFloat(o)>r)||!e.isConnected)return;const i=Math.ceil(e.getBoundingClientRect().bottom-a.getBoundingClientRect().bottom+12);i>0&&e.dispatchEvent(new CustomEvent("stm:wardrobe-editor-grow",{bubbles:!0,detail:i}))}),n.editorResizeObserver.observe(e,{attributes:!0,attributeFilter:["style"]})}function ve(t){return Array.from(t||[],e=>({value:e.value,label:e.textContent.trim()}))}function ne(t,{title:e,search:a,choices:s,selected:o,returnFocus:r,onPick:i}){const c=t.querySelector("dialog.st-pw-character-picker");c?.close(),c?.remove();const p=document.createElement("dialog");p.setAttribute("data-stn-part","dialog"),p.dataset.stnDialog="picker",p.className="st-pw-character-picker",p.setAttribute("aria-label",e),p.innerHTML=`
    <div data-stn-part="titlebar" class="st-pw-character-picker-header">
      <strong>${q(e)}</strong>
      <button data-stn-part="icon" type="button" class="st-pw-quiet-icon" data-close aria-label="关闭" autofocus><i class="fa-solid fa-xmark" aria-hidden="true"></i></button>
    </div>
    <div class="st-pw-character-picker-search"><input data-stn-part="search" class="st-pw-themed-search" type="search" aria-label="${g(a)}" placeholder="${g(a)}…" autocomplete="off"></div>
    <div data-stn-part="options" class="st-pw-character-picker-list">
      ${s.map((y,A)=>`<button type="button" data-stn-part="option" aria-pressed="${y.value===o}" data-pw-choice-index="${A}" ${y.value===o?'aria-current="true"':""}>${q(y.label)}</button>`).join("")}
      <div class="st-pw-character-picker-empty" role="status" ${s.length?"hidden":""}>没有找到匹配项</div>
    </div>`,t.append(p);const h=p.querySelector(".st-pw-character-picker-list"),u=[...h.querySelectorAll("[data-pw-choice-index]")],b=s.map(y=>y.label.toLowerCase()),w=window.visualViewport;let v=!1;function f(){p.open&&(p.style.setProperty("--pw-picker-height",(w?.height||window.innerHeight)+"px"),p.style.setProperty("--pw-picker-top",(w?.offsetTop||0)+"px"))}const C=()=>{w?.removeEventListener("resize",f),w?.removeEventListener("scroll",f),t.wardrobeCharacterPickerCleanup===C&&(t.wardrobeCharacterPickerCleanup=null)};p.addEventListener("close",()=>{C(),p.remove(),v||r?.focus({preventScroll:!0})},{once:!0}),p.querySelector("[data-close]").addEventListener("click",()=>p.close()),p.addEventListener("click",y=>{y.target===p&&p.close()}),Qt(p.querySelector("input"),y=>{const A=y.trim().toLowerCase();let E=!1;u.forEach((S,L)=>{S.hidden=!b[L].includes(A),S.hidden||(E=!0)}),h.querySelector('[role="status"]').hidden=E,h.scrollTop=0}),h.addEventListener("click",y=>{const A=y.target.closest("[data-pw-choice-index]");A&&(v=!0,p.close(),i(s[Number(A.dataset.pwChoiceIndex)].value))}),p.showModal(),f(),w?.addEventListener("resize",f),w?.addEventListener("scroll",f),t.wardrobeCharacterPickerCleanup=C}function ye(t){const e=document.querySelector("#stm_pw_wardrobe_modal.stm-embedded-wardrobe");t.classList.toggle("st-pw-themed-aux",!!e);const a=e&&getComputedStyle(e);for(const s of["text","em","accent","dialog-bg","input-bg","border","border-subtle","border-strong","hover-bg","selected-bg"]){const o="--st-pw-"+s,r=a?.getPropertyValue(o).trim();r?t.style.setProperty(o,r):t.style.removeProperty(o)}}function ss(t){t.querySelectorAll(".st-pw-persona-item").forEach(e=>{e.addEventListener("click",async a=>{if(n.multiSelectMode||a.target.closest(".st-pw-fav-btn")||a.target.closest(".st-pw-use-persona-btn"))return;const s=e.getAttribute("data-avatar-id");s&&(n.selectedAvatarId=s,n.expandedTraitIdx=null,await fe(s))})})}function rs(t,e,a){const s=t.querySelector(".st-pw-persona-list");if(!s)return;const o=s.classList.contains("st-pw-inline-persona-list"),{characterGroups:r,customGroups:i,ungroupedMembers:c}=Dt(a);s.innerHTML=la(a,e?.avatarId,r,i,c,n.searchQuery.trim().toLowerCase(),t.classList.contains("stm-embedded-wardrobe")),s.scrollTop=0,o?n.lastLeftRenderedHtml="":n.lastModalRenderedHtml="",Ne(t,e,a,s),o&&ss(s)}function Ne(t,e,a,s=t){const o=Z(),r=()=>{Ft({forceRight:!0}),qt({force:!0})},i=l=>{if(!l)return;if(t.classList.contains("stm-embedded-wardrobe")){n.wardrobeDetailPage=!0,n.wardrobeListRow=l,n.wardrobeListScrollers=[];for(let m=t.parentElement;m&&m!==document.body;m=m.parentElement)/(auto|scroll)/.test(getComputedStyle(m).overflowY)&&n.wardrobeListScrollers.push([m,m.scrollTop])}n.selectedAvatarId=l,n.expandedTraitIdx=null,n.savedModalDetailScrollTop=0,t.querySelector(".st-pw-detail-pane")&&(t.querySelector(".st-pw-detail-pane").scrollTop=0),qt({force:!0});const d=t.querySelector(".st-pw-detail-back");d?.getClientRects().length&&(n.wardrobeListScrollers.forEach(([m])=>{m.scrollTop=0}),d.focus({preventScroll:!0}))};s.querySelector(".st-pw-active-persona-link")?.addEventListener("click",l=>i(l.currentTarget.dataset.avatarId)),s.querySelector(".st-pw-detail-back")?.addEventListener("click",()=>{n.wardrobeDetailPage=!1;const l=n.wardrobeDrafts.get(e?.avatarId);l&&l.desc===l.saved.desc&&l.note===l.saved.note&&n.wardrobeDrafts.delete(l.id),qt({force:!0}),n.wardrobeListScrollers?.forEach(([d,m])=>{d.isConnected&&(d.scrollTop=m)}),t.querySelector(".st-pw-sidebar")?.focus({preventScroll:!0})}),s.querySelectorAll(".st-pw-open-reorder").forEach(l=>{l.addEventListener("click",()=>{n.wardrobeReorderParent=l.dataset.orderParent||"",qt({force:!0}),t.querySelector(".st-pw-finish-reorder")?.focus({preventScroll:!0})})}),s.querySelector(".st-pw-finish-reorder")?.addEventListener("click",()=>{n.wardrobeReorderParent=null,qt({force:!0})});const c=s.querySelector(".st-pw-column-resize");if(c){const l=c.parentElement,d=l.querySelector(".st-pw-sidebar"),m=$=>{n.desktopSidebarWidth=Math.round(Math.max(260,Math.min(l.clientWidth-410,$))),l.style.setProperty("--st-pw-sidebar-w",`${n.desktopSidebarWidth}px`)};c.addEventListener("pointerdown",$=>{$.button===0&&($.preventDefault(),c.setPointerCapture($.pointerId))}),c.addEventListener("pointermove",$=>{c.hasPointerCapture($.pointerId)&&m($.clientX-l.getBoundingClientRect().left)}),c.addEventListener("keydown",$=>{["ArrowLeft","ArrowRight"].includes($.key)&&($.preventDefault(),m(d.clientWidth+($.key==="ArrowRight"?24:-24)))})}s.querySelector(".st-pw-close-wardrobe-btn")?.addEventListener("click",()=>{t.classList.add("st-pw-hidden")}),s.querySelectorAll(".st-pw-do-self-update-btn").forEach(l=>{l.addEventListener("click",async d=>{d.stopPropagation(),await vr()})}),s.querySelectorAll(".st-pw-dismiss-update-btn").forEach(l=>{l.addEventListener("click",d=>{d.stopPropagation(),n.updateDismissedThisSession=!0,D(),r()})}),s.querySelectorAll(".st-pw-manual-check-update-btn").forEach(l=>{l.addEventListener("click",async d=>{d.stopPropagation(),await gr({manual:!0})})}),s.querySelector(".st-pw-refresh-host-btn")?.addEventListener("click",async()=>{await gt(),await ea({manual:!0})}),s.querySelector(".st-pw-modal-create-btn")?.addEventListener("click",()=>{document.querySelector("#create_dummy_persona")?.click()}),s.querySelector(".st-pw-modal-upload-btn")?.addEventListener("click",async()=>{await sa({targetAvatarId:""})}),s.querySelectorAll(".st-pw-sort-select").forEach(l=>{l.addEventListener("change",d=>{o.sortBy=d.target.value||"default",d.target.blur?.(),R(),D(),r()})}),s.querySelectorAll(".st-pw-view-seg-btn[data-view-mode]").forEach(l=>{l.addEventListener("click",d=>{d.stopPropagation();const m=l.getAttribute("data-view-mode")||"standard";o.viewMode!==m&&(o.viewMode=m,R(),D(),r())})});const p=()=>{const{characterGroups:l,customGroups:d}=Dt(a||et()),m=Zt(d),$=[];for(const T of l)$.push(T.id);for(const T of d)$.push(T.id);for(const T of m)T.kind==="parent"&&$.push(T.sectionId);return $.push("other_chars_archive","multi_char_general","ungrouped"),$};s.querySelectorAll(".st-pw-toggle-samename-btn").forEach(l=>{l.addEventListener("click",d=>{d.stopPropagation(),o.autoGroupSameName=!o.autoGroupSameName,o.autoGroupSameName&&(o.excludedAutoSameNames=[]);const m=document.querySelector("#st_pw_auto_group_samename");m&&(m.checked=!!o.autoGroupSameName),R(),D(),r();const $=Ie(a||et());o.autoGroupSameName?globalThis.toastr?.success?.($.length>0?`已开启「同名自动成组」：已自动将 ${$.length} 组同名 User 归入对应分组`:"已开启「同名自动成组」（当存在 ≥2 个同名 User 时将自动归为一组）"):globalThis.toastr?.info?.("已关闭「同名自动成组」（已手动保存的自定义分组仍保留）")})});const h=t.querySelector(".st-pw-fold-all-btn");if(h){const l=t.classList.contains("stm-embedded-wardrobe"),d=[...t.querySelectorAll(".st-pw-persona-list .st-pw-folder-toggle")],m=p(),$=d.length?d.some(P=>!!P.querySelector(":scope > .fa-chevron-down")):l&&m.some(P=>!["other_chars_archive","multi_char_general","ungrouped"].includes(P)&&!n.collapsedSections.has(P)),T=h.querySelector("span")||h;T.textContent=$?"全部收起":"全部展开",h.disabled=!d.length&&(!l||m.length<=3),!l&&n.searchQuery.trim()&&(h.disabled=!0),h.onclick=P=>{P.stopPropagation(),l&&n.searchQuery.trim()&&(n.wardrobeSearchFolding=!0);for(const N of m)$?n.collapsedSections.add(N):n.collapsedSections.delete(N);yt(),D();const j=h.closest("details");j&&(j.open=!1),r()}}s.querySelectorAll(".st-pw-sync-cloud-avatars-btn").forEach(l=>{l.addEventListener("click",async d=>{d.stopPropagation();const m=l.closest("details");m&&(m.open=!1),await gt(),await ea({manual:!0})})}),s.querySelectorAll(".st-pw-open-native-persona-btn").forEach(l=>{l.addEventListener("click",d=>{d.stopPropagation();const m=l.closest("details");if(m&&(m.open=!1),typeof window.__starportOpenNativeDrawer=="function"){window.__starportOpenNativeDrawer("persona");return}const $=document.querySelector("#persona-management-button > .drawer-toggle");$&&(window.jQuery?window.jQuery($).trigger("click"):$.click())})}),s.querySelectorAll(".st-pw-action-menu").forEach(l=>{if(l.classList.contains("st-pw-quiet-menu")){const d=l.querySelector("summary"),m=l.querySelector(".st-pw-action-menu-items");if(m&&typeof m.showPopover=="function"){m.popover="auto",m.addEventListener("toggle",N=>{N.newState==="closed"&&l.open&&(l.open=!1)});const $=window.visualViewport,T=m.classList.contains("st-pw-filter-card"),P=()=>{if(!l.isConnected||!l.open||!m.matches(":popover-open"))return;const N=d.getBoundingClientRect(),W=t.querySelector(".st-pw-wardrobe-dialog").getBoundingClientRect(),B=$?.offsetTop||0,Y=B+($?.height||window.innerHeight),z=Math.max(8,W.left+6),I=Math.min(window.innerWidth-8,W.right-6);m.style.maxWidth=Math.max(100,I-z)+"px";const O=T?B+8:Math.max(B+6,W.top+2),H=Y-8,V=Math.max(0,H-N.bottom-4),ft=Math.max(0,N.top-O-4),rt=V<m.scrollHeight&&ft>V;m.style.maxHeight=Math.max(0,rt?ft:V)+"px";const ct=m.getBoundingClientRect();m.style.left=Math.max(z,Math.min(I-ct.width,N.right-ct.width))+"px",m.style.top=(rt?Math.max(O,N.top-ct.height-4):Math.max(O,N.bottom+4))+"px"},j=()=>{$?.removeEventListener("resize",P),$?.removeEventListener("scroll",P),window.removeEventListener("resize",P),t.wardrobePopoverCleanup===j&&(t.wardrobePopoverCleanup=null)};l.addEventListener("toggle",()=>{if(!l.isConnected)return j();if(!l.open)return m.matches(":popover-open")&&m.hidePopover(),j();t.wardrobePopoverCleanup?.(),m.showPopover(),P(),$?.addEventListener("resize",P),$?.addEventListener("scroll",P),window.addEventListener("resize",P),t.wardrobePopoverCleanup=j})}}l.addEventListener("focusout",d=>{d.relatedTarget&&!l.contains(d.relatedTarget)&&(l.open=!1)}),l.addEventListener("click",d=>{d.target.closest("button:not(:disabled)")&&(l.open=!1)}),l.addEventListener("keydown",d=>{d.key!=="Escape"||!l.open||(d.preventDefault(),l.open=!1,l.querySelector("summary")?.focus())})}),s.querySelectorAll(".st-pw-scan-history-btn").forEach(l=>{l.addEventListener("click",async d=>{d.stopPropagation();const m=l.closest("details");m&&(m.open=!1),await qa()})});const u=s.querySelector(".st-pw-rename-persona-btn");e&&u&&u.addEventListener("click",async()=>{u.disabled=!0;try{const l=(await ce("重命名人设",e.name))?.trim();if(!l||l===e.name)return;await ys(e.avatarId,l),Bt("success","已重命名人设")}catch(l){Bt("error",l instanceof Error?l.message:"人设改名失败，请重试。")}finally{u.disabled=!1,F()}}),s.querySelectorAll(".st-pw-delete-persona-btn").forEach(l=>{l.addEventListener("click",async()=>{const d=l.getAttribute("data-avatar-id");d&&await Da(d)})}),s.querySelectorAll(".st-pw-copy-persona-file").forEach(l=>{l.addEventListener("click",async()=>{try{await navigator.clipboard.writeText(l.dataset.avatarId),Bt("success","已复制头像文件名")}catch{Bt("warning","未能复制头像文件名")}})}),s.querySelectorAll(".st-pw-export-persona-btn").forEach(l=>{l.addEventListener("click",async d=>{d.stopPropagation();const m=l.getAttribute("data-avatar-id")||e?.avatarId||"";m&&await qe([m])})}),s.querySelectorAll("[data-pw-share-group]").forEach(l=>l.addEventListener("click",async d=>{d.stopPropagation();const m=l.dataset.pwShareGroup;if(!m)return;if(l.dataset.operation==="import"){Ha(m);return}const{customGroups:$}=Dt(et()),T=$.filter(j=>j.name===m||l.dataset.parent==="true"&&j.name.startsWith(m+"/")),P=[...new Set(T.flatMap(j=>j.members.map(N=>N.avatarId)))];await qe(P,T)})),s.querySelectorAll(".st-pw-import-share-pack-btn").forEach(l=>{l.addEventListener("click",d=>{d.stopPropagation(),Ha()})}),s.querySelectorAll(".st-pw-right-block-toggle").forEach(l=>{l.addEventListener("click",d=>{d.stopPropagation();const m=l.getAttribute("data-block-id");if(m){if(t.classList.contains("stm-embedded-wardrobe")){const $=n.wardrobeExpandedBlocks??=new Set;$.has(m)?$.delete(m):$.add(m)}else js(m);r()}})}),s.querySelectorAll(".st-pw-toggle-all-bound-chars").forEach(l=>{l.addEventListener("click",d=>{d.stopPropagation();const m=l.getAttribute("data-avatar-id")||e?.avatarId||"";m&&(n.expandedBoundCharsForAvatar.has(m)?n.expandedBoundCharsForAvatar.delete(m):n.expandedBoundCharsForAvatar.add(m),D(),r())})}),s.querySelectorAll(".st-pw-clear-persona-chars-btn").forEach(l=>{l.addEventListener("click",async d=>{d.stopPropagation();const m=l.getAttribute("data-avatar-id")||e?.avatarId||"";m&&await zs(m)})}),s.querySelectorAll(".st-pw-change-avatar-btn").forEach(l=>{l.addEventListener("click",async d=>{d.stopPropagation();const m=l.getAttribute("data-avatar-id")||e?.avatarId||"";m&&await sa({targetAvatarId:m})})}),s.querySelectorAll(".st-pw-open-weaver-btn").forEach(l=>{l.addEventListener("click",d=>{d.stopPropagation();const m=l.closest("details");m&&(m.open=!1);const $=l.getAttribute("data-avatar-id")||e?.avatarId||"";if(typeof n.inlineOptions?.openWeaver=="function"){n.inlineOptions.openWeaver($||void 0);return}const T=document.querySelector("#stm_pw_wardrobe_modal");T&&!T.classList.contains("stm-embedded-wardrobe")&&T.classList.add("st-pw-hidden"),window.dispatchEvent(new CustomEvent("stm:open-persona-weaver",{detail:{avatarId:$||void 0}}))})}),s.querySelector(".st-pw-preview-active-prompt-btn")?.addEventListener("click",l=>{const d=l.currentTarget;cr(d.closest("details")?.querySelector("summary")||d)});const b=s.querySelector("#st_pw_search_input");Qt(b,l=>{n.searchQuery=l,n.wardrobeSearchFolding=!1,rs(t,e,a)});const w=l=>{n.activeFilter=l||"all",r()};s.querySelectorAll(".st-pw-filter-pill[data-filter]").forEach(l=>{l.addEventListener("click",()=>w(l.dataset.filter))}),s.querySelectorAll("[data-pw-filter-picker]").forEach(l=>{l.addEventListener("click",()=>{const d=l.closest("details");d&&(d.open=!1);const m=l.dataset.pwFilterPicker==="character";ne(t,{title:m?"按角色筛选":"按分组筛选",search:m?"搜索角色":"搜索分组",choices:ve(l.nextElementSibling?.content.querySelectorAll("option")),selected:l.dataset.pwFilterSelected,returnFocus:d?.querySelector("summary"),onPick:w})})}),s.querySelectorAll(".st-pw-char-filter-select").forEach(l=>{l.addEventListener("change",d=>{n.activeFilter=d.target.value||"all",d.target.blur?.(),r()})}),s.querySelectorAll(".st-pw-folder-toggle").forEach(l=>{l.addEventListener("click",()=>{const d=l.getAttribute("data-section-id");d&&(n.collapsedSections.has(d)?n.collapsedSections.delete(d):n.collapsedSections.add(d),yt(),r())})}),s.querySelector("#st_pw_create_char_group_select, #st_pw_inline_char_group_select")?.addEventListener("change",l=>{const d=l.target.value;l.target.value="",d&&Et({mode:"edit_character",targetName:d,preselectedIds:e?[e.avatarId]:[]})}),s.querySelector(".st-pw-open-character-picker")?.addEventListener("click",l=>{const d=l.currentTarget.closest("details");d&&(d.open=!1);const m=At()?.name||"";ne(t,{title:"选择要绑定人设的角色",search:"搜索角色",returnFocus:d?.querySelector("summary"),choices:Xt().map($=>({value:$.name,label:$.name===m?"当前角色："+$.name:$.name})),onPick:$=>Et({mode:"edit_character",targetName:$,preselectedIds:e?[e.avatarId]:[]})})}),s.querySelectorAll("[data-pw-sort-choice]").forEach(l=>{l.addEventListener("click",()=>{o.sortBy=l.dataset.pwSortChoice||"default",R(),D(),r()})}),s.querySelectorAll(".st-pw-open-batch-char").forEach(l=>{l.addEventListener("click",d=>{d.stopPropagation();const m=l.getAttribute("data-char-name");m&&Et({mode:"edit_character",targetName:m})})}),s.querySelectorAll(".st-pw-open-batch-group").forEach(l=>{l.addEventListener("click",d=>{d.stopPropagation();const m=l.getAttribute("data-group-name");m&&Et({mode:"edit_group",targetName:m})})}),s.querySelectorAll(".st-pw-close-batch").forEach(l=>{l.addEventListener("click",()=>{n.batchAssignTarget=null,r()})}),s.querySelectorAll(".st-pw-batch-check").forEach(l=>{l.addEventListener("change",d=>{const m=d.target.getAttribute("data-target-type"),$=d.target.getAttribute("data-target-name"),T=d.target.getAttribute("data-avatar-id");if(!(!$||!T)){if(m==="character")d.target.checked?xt(T,$):ee(T,$);else if(m==="group"){const P=lt(T);d.target.checked?Yt(P,$):pe(P,$),R(),r()}}})}),s.querySelector(".st-pw-add-group-btn, .st-pw-inline-add-group-btn")?.addEventListener("click",()=>{Et({mode:"create_group"})}),s.querySelectorAll(".st-pw-add-subgroup-btn").forEach(l=>{l.addEventListener("click",d=>{d.stopPropagation();const m=l.getAttribute("data-parent-name")||"";Et({mode:"create_group",presetParent:m})})}),s.querySelectorAll(".st-pw-move-parent-group-btn").forEach(l=>{l.addEventListener("click",d=>{d.stopPropagation();const m=l.getAttribute("data-parent-name"),$=l.getAttribute("data-move-dir");m&&$&&Ia(m,d.shiftKey&&$==="up"?"top":$)})}),s.querySelectorAll(".st-pw-rename-parent-group-btn").forEach(l=>{l.addEventListener("click",d=>{d.stopPropagation();const m=l.getAttribute("data-parent-name");m&&or(m)})}),s.querySelectorAll(".st-pw-delete-parent-group-btn").forEach(l=>{l.addEventListener("click",async d=>{d.stopPropagation();const m=l.getAttribute("data-parent-name");if(!m||!await _t(`删除大类文件夹「${m}」`,`将移除「${m}」及其下属全部子分组，组内 User 本身不会被删除（所属的其他分组不受影响）。`))return;const $=T=>nt(T).parent===m;o.groups=(o.groups||[]).filter(T=>!$(T));for(const T of Object.values(o.profiles)){if(!T)continue;const P=ot(T);P.some($)&&Ut(T,P.filter(j=>!$(j)))}(n.activeFilter===`gparent:${m}`||n.activeFilter===`group:${m}`||n.activeFilter.startsWith(`group:${m}/`))&&(n.activeFilter="all"),D(),R(),r()})}),s.querySelectorAll(".st-pw-move-group-btn").forEach(l=>{l.addEventListener("click",d=>{d.stopPropagation();const m=l.getAttribute("data-group-name"),$=l.getAttribute("data-move-dir");m&&$&&Us(m,d.shiftKey&&$==="up"?"top":$)})}),s.querySelectorAll(".st-pw-rename-group-btn").forEach(l=>{l.addEventListener("click",d=>{d.stopPropagation();const m=l.getAttribute("data-group-name");m&&Et({mode:"edit_group_meta",targetName:m})})}),s.querySelectorAll(".st-pw-delete-group-btn").forEach(l=>{l.addEventListener("click",async d=>{d.stopPropagation();const m=l.getAttribute("data-group-name");if(m&&await _t(`删除自定义分组「${m}」`,"组内 User 本身不会被删除，仅从该分组移出（其他所属分组不受影响）。")){o.groups=o.groups.filter($=>$!==m);for(const $ of Object.values(o.profiles))$&&pe($,m);if(o.autoGroupSameName){Array.isArray(o.excludedAutoSameNames)||(o.excludedAutoSameNames=[]);const $=nt(m);for(const T of[m.toLowerCase(),($.child||$.fullName).toLowerCase()])T&&!o.excludedAutoSameNames.includes(T)&&o.excludedAutoSameNames.push(T)}n.activeFilter===`group:${m}`&&(n.activeFilter="all"),D(),R(),r()}})}),s.querySelectorAll(".st-pw-toggle-multi-btn").forEach(l=>{l.addEventListener("click",d=>{d.stopPropagation(),n.multiSelectMode=!n.multiSelectMode,n.multiSelectMode||(n.multiSelectedIds.clear(),n.lastMultiClickedAvatarId=""),D(),r()})}),s.querySelectorAll(".st-pw-multi-exit").forEach(l=>{l.addEventListener("click",d=>{d.stopPropagation(),n.multiSelectMode=!1,n.multiSelectedIds.clear(),n.lastMultiClickedAvatarId="",D(),r()})}),s.querySelectorAll(".st-pw-multi-select-visible").forEach(l=>{l.addEventListener("click",d=>{d.stopPropagation(),t.querySelectorAll(".st-pw-persona-list .st-pw-persona-item[data-avatar-id]").forEach(m=>{const $=m.getAttribute("data-avatar-id");$&&n.multiSelectedIds.add($)}),we()})}),s.querySelectorAll(".st-pw-multi-invert-visible").forEach(l=>{l.addEventListener("click",d=>{d.stopPropagation();const m=new Set;t.querySelectorAll(".st-pw-persona-list .st-pw-persona-item[data-avatar-id]").forEach($=>{const T=$.getAttribute("data-avatar-id");!T||m.has(T)||(m.add(T),n.multiSelectedIds.has(T)?n.multiSelectedIds.delete(T):n.multiSelectedIds.add(T))}),we()})}),s.querySelectorAll(".st-pw-multi-clear").forEach(l=>{l.addEventListener("click",d=>{d.stopPropagation(),n.multiSelectedIds.clear(),n.lastMultiClickedAvatarId="",we()})}),s.querySelectorAll(".st-pw-multi-select-section").forEach(l=>{l.addEventListener("click",d=>{d.stopPropagation();const m=l.closest(".st-pw-folder-section");if(!m)return;const $=Array.from(m.querySelectorAll(".st-pw-persona-item[data-avatar-id]")).map(P=>P.getAttribute("data-avatar-id")).filter(Boolean);if($.length===0)return;const T=$.every(P=>n.multiSelectedIds.has(P));for(const P of $)T?n.multiSelectedIds.delete(P):n.multiSelectedIds.add(P);we()})});const v={group:["批量分组","搜索分组",ja],character:["批量绑定角色","搜索角色卡",Ua],book:["批量设世界书","搜索世界书",Oa]};if(s.querySelectorAll("[data-pw-bulk-choice]").forEach(l=>{l.addEventListener("click",()=>{if(!Wt().length)return;const d=l.dataset.pwBulkChoice,[m,$,T]=v[d],P=l.closest("details");P&&(P.open=!1),ne(t,{title:m,search:$,returnFocus:P?.querySelector("summary")||l,choices:ve(t.querySelector(`[data-pw-bulk-options="${d}"]`)?.content.querySelectorAll("option")),onPick:j=>{Wt().length&&T(j)}})})}),s.querySelectorAll(".st-pw-multi-group-select").forEach(l=>{l.addEventListener("change",async d=>{const m=d.target.value;d.target.value="",d.target.blur?.(),m&&await ja(m)})}),s.querySelectorAll(".st-pw-multi-char-select").forEach(l=>{l.addEventListener("change",async d=>{const m=d.target.value;d.target.value="",d.target.blur?.(),m&&await Ua(m)})}),s.querySelectorAll(".st-pw-multi-book-select").forEach(l=>{l.addEventListener("change",async d=>{const m=d.target.value;d.target.value="",d.target.blur?.(),m&&await Oa(m)})}),s.querySelectorAll(".st-pw-multi-fav-on").forEach(l=>{l.addEventListener("click",d=>{d.stopPropagation(),Ra(!0)})}),s.querySelectorAll(".st-pw-multi-fav-off").forEach(l=>{l.addEventListener("click",d=>{d.stopPropagation(),Ra(!1)})}),s.querySelectorAll(".st-pw-multi-export").forEach(l=>{l.addEventListener("click",async d=>{d.stopPropagation();const m=Wt();m.length>0&&await qe(m)})}),s.querySelectorAll(".st-pw-multi-delete").forEach(l=>{l.addEventListener("click",async d=>{d.stopPropagation(),await Da()})}),s.querySelectorAll(".st-pw-persona-item").forEach(l=>{l.addEventListener("click",d=>{if(d.target.closest(".st-pw-row-tools")){d.target.closest(".st-pw-row-favorite")&&l.querySelector(".st-pw-fav-btn")?.click(),d.target.closest(".st-pw-row-edit")&&i(l.dataset.avatarId);return}if(d.target.closest(".st-pw-fav-btn")||d.target.closest(".st-pw-use-persona-btn"))return;const m=l.getAttribute("data-avatar-id");if(m){if(n.multiSelectMode){const $=!n.multiSelectedIds.has(m);if(d.shiftKey&&n.lastMultiClickedAvatarId&&n.lastMultiClickedAvatarId!==m){const T=Array.from(t.querySelectorAll(".st-pw-persona-list .st-pw-persona-item[data-avatar-id]")),P=T.findIndex(N=>N.getAttribute("data-avatar-id")===n.lastMultiClickedAvatarId),j=T.findIndex(N=>N.getAttribute("data-avatar-id")===m);if(P!==-1&&j!==-1){const[N,W]=P<j?[P,j]:[j,P];for(let B=N;B<=W;B++){const Y=T[B].getAttribute("data-avatar-id");Y&&($?n.multiSelectedIds.add(Y):n.multiSelectedIds.delete(Y))}}}$?n.multiSelectedIds.add(m):n.multiSelectedIds.delete(m),n.lastMultiClickedAvatarId=m,we();return}t.id==="stm_pw_wardrobe_modal"&&i(m)}})}),s.querySelectorAll(".st-pw-fav-btn").forEach(l=>{l.addEventListener("click",d=>{d.stopPropagation();const m=l.getAttribute("data-avatar-id");if(!m)return;const $=lt(m);$.favorite=!$.favorite,R(),r()})}),s.querySelectorAll(".st-pw-use-persona-btn, .st-pw-detail-switch-btn").forEach(l=>{l.addEventListener("click",async d=>{d.stopPropagation();const m=l.getAttribute("data-avatar-id");m&&(n.selectedAvatarId=m,await fe(m))})}),s.querySelectorAll(".st-pw-act-jump-book").forEach(l=>{l.addEventListener("click",()=>{const d=l.getAttribute("data-book");if(d&&t.classList.contains("stm-embedded-wardrobe")&&n.inlineOptions?.openWorldbook){n.inlineOptions.openWorldbook(d);return}Pe(d,{fromWardrobeModal:!0})})}),s.querySelectorAll(".st-pw-act-popup-book").forEach(l=>{l.addEventListener("click",()=>{const d=l.getAttribute("data-book");Zs(d)})}),s!==t||!e)return;const f=e.meta,C=l=>{if(l){if(l==="__new__"){Et({mode:"create_group",preselectedIds:[e.avatarId]});return}else if(l==="__clear_all__")Ut(f,[]);else{const d=l.replace(/^add:/,"").trim();if(!d)return;o.groups.includes(d)||o.groups.push(d),Yt(f,d)}D(),R(),r()}};t.querySelector("#st_pw_detail_group")?.addEventListener("change",l=>{const d=l.target.value;l.target.value="",C(d)}),t.querySelector(".st-pw-pick-detail-group")?.addEventListener("click",l=>{ne(t,{title:"添加人设分组",search:"搜索分组",returnFocus:l.currentTarget,choices:ve(t.querySelector(".st-pw-detail-group-options")?.content.querySelectorAll("option")),onPick:C})}),t.querySelectorAll(".st-pw-group-chip-remove").forEach(l=>{l.addEventListener("click",d=>{d.stopPropagation();const m=l.getAttribute("data-group");m&&(pe(f,m),D(),R(),r())})}),t.querySelectorAll(".st-pw-group-chip-jump").forEach(l=>{l.addEventListener("click",()=>{const d=l.getAttribute("data-group");d&&(n.activeFilter=`group:${d}`,n.collapsedSections.delete(`group:${d}`),yt(),r())})});const y=t.querySelector(".st-pw-persona-tag-input"),A=t.querySelector(".st-pw-persona-add-tag"),E=t.querySelector(".st-pw-persona-tag-list");if(y&&A&&E){let l;const d=()=>{E.innerHTML=as(f.tags)},m=($,T=!1)=>{if(y.hidden)return;clearTimeout(l);const P=y.value;y.value="",P.trim()&&(f.tags=[...new Set([...f.tags,...P.split(/[,，]/).map(N=>N.trim()).filter(Boolean)])],R(),D());const j=()=>{!y.isConnected||document.activeElement===y||(y.hidden=!0,A.setAttribute("aria-expanded","false"),d())};T?l=setTimeout(j,240):j()};A.addEventListener("click",()=>{clearTimeout(l),y.hidden=!1,A.setAttribute("aria-expanded","true"),y.focus()}),y.addEventListener("blur",()=>m(!0,!0)),y.addEventListener("keydown",$=>{$.isComposing||!["Enter","Escape"].includes($.key)||($.preventDefault(),$.stopPropagation(),$.key==="Escape"&&(y.value=""),y.blur())}),E.addEventListener("click",$=>{const T=$.target.closest(".st-pw-remove-persona-tag");T&&(f.tags=f.tags.filter(P=>P!==T.dataset.tag),R(),D(),d())})}t.querySelector("#st_pw_detail_tags")?.addEventListener("change",l=>{f.tags=l.target.value.split(/[,，]/).map(d=>d.trim()).filter(Boolean),R(),r()}),t.querySelector("#st_pw_bind_current_char_btn")?.addEventListener("click",async l=>{const d=l.currentTarget.getAttribute("data-char");d&&await xt(e.avatarId,d)});const S=async l=>{if(!l)return;const d=l==="__custom__"?await ce("手动输入角色卡名称","",{placeholder:"输入要绑定的角色卡名称…"})||"":l;d.trim()&&await xt(e.avatarId,d.trim())};t.querySelector("#st_pw_bind_char_select")?.addEventListener("change",l=>{const d=l.target.value;l.target.value="",S(d)}),t.querySelector(".st-pw-pick-detail-character")?.addEventListener("click",l=>{ne(t,{title:"选择角色卡加入该角色组",search:"搜索角色卡",returnFocus:l.currentTarget,choices:ve(t.querySelector(".st-pw-detail-character-options")?.content.querySelectorAll("option")),onPick:d=>void S(d)})}),t.querySelectorAll(".st-pw-chip-remove").forEach(l=>{l.addEventListener("click",()=>{const d=l.getAttribute("data-char");d&&ee(e.avatarId,d)})}),t.querySelectorAll(".st-pw-char-chip-jump").forEach(l=>{l.addEventListener("click",()=>{const d=l.getAttribute("data-char");d&&(n.activeFilter=`char:${d}`,r())})}),t.querySelectorAll(".st-pw-open-book-choice").forEach(l=>{l.addEventListener("click",()=>{const d=t.querySelector("#"+l.dataset.bookSelect);if(!d)return;const m=d.id==="st_pw_primary_book_select",$=ve(d.options).filter(T=>m||T.value);ne(t,{title:m?"选择主世界书":"选择附加世界书",search:"搜索世界书",choices:$,selected:d.value,returnFocus:l,onPick:T=>{d.value=T,l.querySelector("span").textContent=d.selectedOptions[0]?.textContent||"",d.dispatchEvent(new Event("change",{bubbles:!0}))}})})}),t.querySelector("#st_pw_primary_book_select")?.addEventListener("change",l=>{const d=l.target.value;xe(e.avatarId,{lorebook:d})}),t.querySelector("#st_pw_add_extra_book_btn")?.addEventListener("click",()=>{const l=t.querySelector("#st_pw_add_extra_book_select")?.value?.trim();l&&(f.extraWorldbooks.some(d=>d.name===l)||(f.extraWorldbooks.push({name:l,enabled:!0}),R(),r()))}),t.querySelectorAll(".st-pw-toggle-extra-book").forEach(l=>{l.addEventListener("change",d=>{const m=Number(d.target.getAttribute("data-idx"));f.extraWorldbooks[m]&&(f.extraWorldbooks[m].enabled=d.target.checked,R(),r())})}),t.querySelectorAll(".st-pw-remove-extra-book").forEach(l=>{l.addEventListener("click",()=>{const d=Number(l.getAttribute("data-idx"));f.extraWorldbooks.splice(d,1),R(),r()})}),t.querySelector("#st_pw_add_trait_btn")?.addEventListener("click",()=>{f.traits.push({id:`trait_${Date.now()}`,title:`设定 #${f.traits.length+1}`,content:"",enabled:!0,triggerMode:"always",keywords:""}),n.expandedTraitIdx=f.traits.length-1,R(),r()}),t.querySelectorAll(".st-pw-trait-enable").forEach(l=>{l.addEventListener("change",d=>{const m=Number(d.target.getAttribute("data-idx"));f.traits[m]&&(f.traits[m].enabled=d.target.checked,R(),r())})}),t.querySelectorAll(".st-pw-trait-toggle-mode").forEach(l=>{l.addEventListener("click",()=>{const d=Number(l.getAttribute("data-idx"));f.traits[d]&&(f.traits[d].triggerMode=f.traits[d].triggerMode==="keyword"?"always":"keyword",n.expandedTraitIdx=d,R(),r())})}),t.querySelectorAll(".st-pw-trait-expand").forEach(l=>{l.addEventListener("click",()=>{const d=Number(l.getAttribute("data-idx"));n.expandedTraitIdx=n.expandedTraitIdx===d?null:d,r()})}),t.querySelectorAll(".st-pw-trait-title").forEach(l=>{l.addEventListener("change",d=>{const m=Number(d.target.getAttribute("data-idx"));f.traits[m]&&(f.traits[m].title=d.target.value.trim(),R(),r())})}),t.querySelectorAll(".st-pw-trait-keywords").forEach(l=>{l.addEventListener("change",d=>{const m=Number(d.target.getAttribute("data-idx"));f.traits[m]&&(f.traits[m].keywords=d.target.value,R())})}),t.querySelectorAll(".st-pw-trait-content").forEach(l=>{l.addEventListener("change",d=>{const m=Number(d.target.getAttribute("data-idx"));f.traits[m]&&(f.traits[m].content=d.target.value,R())})}),t.querySelectorAll(".st-pw-trait-delete").forEach(l=>{l.addEventListener("click",()=>{const d=Number(l.getAttribute("data-idx"));f.traits.splice(d,1),n.expandedTraitIdx===d&&(n.expandedTraitIdx=null),R(),r()})});const L=t.querySelector(".st-pw-profile-editor"),_=t.querySelector("#st_pw_base_description"),k=t.querySelector("#st_pw_private_note");if(L&&_&&k){const l=n.wardrobeDrafts.get(e.avatarId)?.saved??{desc:_.value,note:k.value},d=()=>{t.classList.contains("stm-embedded-wardrobe")&&n.wardrobeDrafts.set(e.avatarId,{id:e.avatarId,saved:l,noteTab:_.hidden,desc:_.value,note:k.value})};L.querySelectorAll("[data-st-pw-editor-tab]").forEach(m=>{m.addEventListener("click",()=>{const $=m.dataset.stPwEditorTab==="note";_.hidden=$,k.hidden=!$,L.querySelectorAll("[data-st-pw-editor-tab]").forEach(T=>{T.setAttribute("aria-pressed",String(T===m))}),d()})}),_.addEventListener("input",d),k.addEventListener("input",d)}t.querySelector("#st_pw_save_base_desc_btn")?.addEventListener("click",async l=>{const d=t.querySelector("#st_pw_base_description")?.value??"",m=t.querySelector("#st_pw_private_note")?.value??"",$=l.currentTarget;$.disabled=!0;try{if(!await xe(e.avatarId,{description:d})){globalThis.toastr?.error?.("人设描述未保存，请重试");return}f.note=m,R();const T=n.wardrobeDrafts.get(e.avatarId);T&&Object.assign(T.saved,{desc:d,note:m}),globalThis.toastr?.success?.("已保存")}finally{$.disabled=!1}}),L||t.querySelector("#st_pw_private_note")?.addEventListener("change",l=>{f.note=l.target.value,R()}),t.querySelector(".st-pw-save-preset-btn")?.addEventListener("click",async()=>{const l=`状态 #${(f.presets?.length||0)+1}`,d=await ce("保存状态快照预设",l,{subtitle:"例如：日常态 / 战斗态 / IF线"});if(!d||!d.trim())return;const m=await Wa(e,d.trim());m&&(f.presets.push(m),f.activePresetId=m.id,R(),r(),globalThis.toastr?.success?.(`已保存状态快照「${m.name}」`))}),t.querySelector(".st-pw-clone-variant-btn")?.addEventListener("click",async()=>{await na(e)}),t.querySelectorAll(".st-pw-apply-preset-btn").forEach(l=>{l.addEventListener("click",async d=>{d.stopPropagation();const m=l.getAttribute("data-preset-id");m&&await Te(e,m)})}),t.querySelectorAll(".st-pw-overwrite-preset-btn").forEach(l=>{l.addEventListener("click",async d=>{d.stopPropagation();const m=l.getAttribute("data-preset-id"),$=f.presets.findIndex(j=>j.id===m);if($===-1)return;const T=f.presets[$],P=await Wa(e,T.name,T.id);P&&(f.presets[$]=P,f.activePresetId=P.id,R(),r(),globalThis.toastr?.success?.(`已用当前状态更新快照「${P.name}」`))})}),t.querySelectorAll(".st-pw-preset-to-variant-btn").forEach(l=>{l.addEventListener("click",async d=>{d.stopPropagation();const m=l.getAttribute("data-preset-id"),$=f.presets.find(T=>T.id===m);$&&await na(e,{fromPreset:$})})}),t.querySelectorAll(".st-pw-delete-preset-btn").forEach(l=>{l.addEventListener("click",async d=>{d.stopPropagation();const m=l.getAttribute("data-preset-id"),$=f.presets.find(T=>T.id===m);$&&await _t("删除状态快照",`确定删除状态快照「${$.name}」吗？`)&&(f.presets=f.presets.filter(T=>T.id!==m),f.activePresetId===m&&(f.activePresetId=""),R(),r())})}),t.querySelectorAll(".st-pw-toggle-stats-detail-btn").forEach(l=>{l.addEventListener("click",d=>{d.stopPropagation(),n.showStatsDetail=!n.showStatsDetail,r()})}),t.querySelectorAll(".st-pw-reset-user-stats-btn").forEach(l=>{l.addEventListener("click",async d=>{d.stopPropagation(),await _t("清空使用统计记录",`确定清空「${e.name}」的使用统计记录吗？`)&&(f.usageStats={chats:{},extraLiveMs:0},R(),r())})})}async function cr(t){const e=et().find(v=>v.isActive);let a=[];try{a=Q().chat||[]}catch{}const{blocks:s,summary:o}=await Ga(a);let r=document.querySelector("#st_pw_preview_modal");r||(r=document.createElement("div"),r.id="st_pw_preview_modal",r.dataset.stnPart="overlay",r.className="st-pw-modal-backdrop",document.body.appendChild(r)),ye(r),Gt(r),It(r);const i=e&&(ha({kind:"persona",id:e.avatarId})||e.avatarUrl),c=o.map((v,f)=>{const C=v.book?`${v.book} · ${v.title}`:"随身设定";return`<div class="st-pw-preview-hit">
      <div class="st-pw-preview-meta">
        <i aria-hidden="true" class="fa-solid fa-${v.book?"book":"bookmark"}"></i>
        <strong>${g(C)}</strong>
        <span>${g(v.reason)}</span>
      </div>
      <div class="st-pw-preview-text">${g(s[f])}</div>
    </div>`}).join("");r.innerHTML=`
    <div data-stn-part="dialog" data-stn-dialog="prompt" class="st-pw-preview-sheet" role="dialog" aria-modal="true" aria-labelledby="st_pw_preview_heading">
      <div class="st-pw-preview-head">
        ${i?`<img class="b-loaded loaded" src="${g(i)}" alt="" decoding="async"
          data-no-lazy="1" data-loaded="true" data-real-src="${g(i)}" data-avatar-id="${g(e.avatarId)}"
          data-fallback-src="${g(Ct(e.avatarId))}" />`:""}
        <div id="st_pw_preview_heading">
          <strong>当前生效预览</strong>
          <span title="${g(e?.name)}">${g(e?.name||"暂无生效人设")}</span>
        </div>
        <button type="button" class="st-pw-close-preview-btn" aria-label="关闭预览" title="关闭">
          <i class="fa-solid fa-xmark" aria-hidden="true"></i>
        </button>
      </div>
      <div data-stn-part="segments" class="st-pw-preview-tabs" role="tablist" aria-label="预览内容">
        <button type="button" role="tab" id="st_pw_desc_tab" aria-controls="st_pw_desc_panel" aria-selected="true">原生人设描述</button>
        <button type="button" role="tab" id="st_pw_hits_tab" aria-controls="st_pw_hits_panel" aria-selected="false" tabindex="-1">
          本轮命中 <span>${o.length}</span>
        </button>
      </div>
      <div role="tabpanel" tabindex="0" id="st_pw_desc_panel" aria-labelledby="st_pw_desc_tab">
        <div class="st-pw-preview-meta">
          <i class="fa-solid fa-book" aria-hidden="true"></i>
          主绑定世界书 <strong>${g(e?.lorebook||"未绑定")}</strong>
        </div>
        ${e?.description?`<div class="st-pw-preview-text">${g(e.description)}</div>`:'<div class="st-pw-preview-empty">暂无人设描述</div>'}
      </div>
      <div role="tabpanel" tabindex="0" id="st_pw_hits_panel" aria-labelledby="st_pw_hits_tab" hidden>
        ${c||'<div class="st-pw-preview-empty">本轮未命中附加书或随身设定</div>'}
      </div>
    </div>
  `;const p=r.querySelector(".st-pw-preview-sheet"),h=p.querySelector(".st-pw-close-preview-btn"),u=Array.from(p.querySelectorAll('[role="tab"]')),b=Array.from(p.querySelectorAll('[role="tabpanel"]')),w=v=>{u.forEach((f,C)=>{f.setAttribute("aria-selected",String(C===v)),f.tabIndex=C===v?0:-1,b[C].hidden=C!==v}),u[v].focus({preventScroll:!0})};u.forEach((v,f)=>v.addEventListener("click",()=>w(f))),h.addEventListener("click",()=>{r.classList.add("st-pw-hidden"),t?.focus({preventScroll:!0})}),p.addEventListener("keydown",v=>{if(v.key==="Escape")v.preventDefault(),v.stopPropagation(),h.click();else if(v.key==="Tab"){const f=b.find(C=>!C.hidden);v.shiftKey&&v.target===h?(v.preventDefault(),f.focus()):!v.shiftKey&&v.target===f&&(v.preventDefault(),h.focus())}else u.includes(v.target)&&["ArrowLeft","ArrowRight","Home","End"].includes(v.key)&&(v.preventDefault(),w(v.key==="Home"?0:v.key==="End"?1:1-u.indexOf(v.target)))}),r.classList.remove("st-pw-hidden"),u[0].focus({preventScroll:!0})}function la(t,e,a,s,o,r,i=!1){const{sortBy:c="default",viewMode:p="standard"}=Z(),h=i&&!n.multiSelectMode&&p==="standard",u=(k,l)=>er(k,e,{rowTools:h,...l});let b=n.activeFilter;const w=i?{global:k=>!k.isLukerCharacterOnly,dedicated:k=>k.isLukerCharacterOnly,fav:k=>k.meta.favorite,chatted:k=>{const l=kt(k.avatarId);return l.chatCount>0||l.durationMs>0}}[b]:null;if(w){t=t.filter(w);const k=new Set(t.map(m=>m.avatarId)),l=m=>k.has(m.avatarId),d=m=>m.map($=>({...$,members:$.members.filter(l)})).filter($=>$.members.length);a=d(a),s=d(s),o=o.filter(l),b="all"}const v=!r||i&&n.wardrobeSearchFolding;if(b==="fav"){const k=dt(t.filter(l=>l.meta.favorite&&wt(l,r)),c);return k.length?`<div class="st-pw-flat-list-body">${k.map(l=>u(l)).join("")}</div>`:'<div class="st-pw-empty-state">暂无收藏的 User</div>'}if(b==="global"){const k=dt(t.filter(l=>!l.isLukerCharacterOnly&&wt(l,r)),c);return k.length?`<div class="st-pw-flat-list-body">${k.map(l=>u(l)).join("")}</div>`:'<div class="st-pw-empty-state">无匹配的全局人设</div>'}if(b==="dedicated"){const k=dt(t.filter(l=>l.isLukerCharacterOnly&&wt(l,r)),c);return k.length?`<div class="st-pw-flat-list-body">${k.map(l=>u(l)).join("")}</div>`:'<div class="st-pw-empty-state">无匹配的卡内专属人设</div>'}if(b==="chatted"){const k=dt(t.filter(l=>{const d=kt(l.avatarId);return(d.chatCount>0||d.durationMs>0)&&wt(l,r)}),c);return k.length?`<div class="st-pw-flat-list-body">${k.map(l=>u(l)).join("")}</div>`:'<div class="st-pw-empty-state">暂无有聊天记录的 User，可在左侧列表工具点「扫描统计」回溯</div>'}const f=[],C=new Map;for(const k of a)if(!k.isCurrentChar&&k.members.length===1){const l=k.members[0].avatarId;C.set(l,(C.get(l)||0)+1)}const y=new Map,A=(k,{isNested:l=!1}={})=>{const d=n.batchAssignTarget?.type==="character"&&n.batchAssignTarget?.name.toLowerCase()===k.name.toLowerCase(),m=dt(k.members.filter(T=>wt(T,r)),c);if(r&&m.length===0)return"";const $=v&&n.collapsedSections.has(k.id);return`
      <div class="st-pw-folder-section ${l?"st-pw-subfolder-section":""}" data-section-id="${g(k.id)}">
        <div class="st-pw-folder-header">
          <div class="st-pw-folder-title-wrap st-pw-folder-toggle" data-section-id="${g(k.id)}">
            <i class="fa-solid fa-chevron-${$?"right":"down"} st-pw-folder-arrow"></i>
            ${k.avatarUrl?`<img class="st-pw-folder-char-avatar" src="${g(k.avatarUrl)}" loading="lazy" decoding="async" alt="" onerror="this.style.display='none'" />`:'<i class="fa-solid fa-user-tag st-pw-folder-icon"></i>'}
            <span class="st-pw-folder-name" title="${g(k.name)}">${q(k.name)}</span>
            <span class="st-pw-folder-count">${k.members.length}</span>
            ${k.isCurrentChar?'<span data-stn-part="badge" class="st-pw-tiny-tag">当前角色</span>':""}
          </div>
          <div class="st-pw-folder-actions">
            ${n.multiSelectMode&&!$&&m.length>0?'<button type="button" class="st-pw-link-btn st-pw-multi-select-section" title="全选或取消本组所有可见人设">全选本组</button>':""}
            <button type="button" class="st-pw-icon-btn st-pw-open-batch-char" data-char-name="${g(k.name)}" title="勾选/管理绑定到此角色下的多个 User">
              <i class="fa-solid fa-user-plus"></i>
            </button>
          </div>
        </div>
        ${d?Ya("character",k.name,t):""}
        ${$?"":`<div class="st-pw-folder-body">${m.length?m.map(T=>u(T)).join(""):'<div class="st-pw-muted-hint">无匹配项</div>'}</div>`}
      </div>
    `},E=[],S=new Set;let L=0;for(const k of a){if(b!=="all"&&b!==k.id)continue;if(b===k.id||k.isCurrentChar){const d=A(k,{isNested:!1});d&&f.push(d);continue}if(!(n.batchAssignTarget?.type==="character"&&n.batchAssignTarget?.name.toLowerCase()===k.name.toLowerCase())&&k.members.length===1&&(C.get(k.members[0].avatarId)||0)>=3){const d=k.members[0];y.set(d.avatarId,d);continue}const l=A(k,{isNested:!0});if(l){E.push(l),L++;for(const d of k.members)S.add(d.avatarId)}}if(b==="all"&&y.size>0){const k=dt([...y.values()].filter(l=>ot(l.meta).length===0&&wt(l,r)),c);if(k.length>0){const l=v&&n.collapsedSections.has("multi_char_general");for(const d of k)S.add(d.avatarId);L++,E.push(`
        <div class="st-pw-folder-section st-pw-subfolder-section" data-section-id="multi_char_general">
          <div class="st-pw-folder-header">
            <div class="st-pw-folder-title-wrap st-pw-folder-toggle" data-section-id="multi_char_general">
              <i class="fa-solid fa-chevron-${l?"right":"down"} st-pw-folder-arrow"></i>
              <i class="fa-solid fa-users-gear st-pw-folder-icon"></i>
              <span class="st-pw-folder-name">多角色通用绑定</span>
              <span class="st-pw-folder-count">${k.length}</span>
            </div>
            ${n.multiSelectMode&&!l&&k.length>0?'<div class="st-pw-folder-actions"><button type="button" class="st-pw-link-btn st-pw-multi-select-section">全选本组</button></div>':""}
          </div>
          ${l?"":`<div class="st-pw-folder-body">${k.map(d=>u(d)).join("")}</div>`}
        </div>
      `)}}if(b==="all"&&E.length>0){const k=v&&n.collapsedSections.has("other_chars_archive");f.push(`
      <div class="st-pw-folder-section st-pw-parent-folder-section st-pw-char-archive-section" data-section-id="other_chars_archive">
        <div class="st-pw-folder-header">
          <div class="st-pw-folder-title-wrap st-pw-folder-toggle" data-section-id="other_chars_archive">
            <i class="fa-solid fa-chevron-${k?"right":"down"} st-pw-folder-arrow"></i>
            <i class="fa-solid fa-masks-theater st-pw-folder-icon"></i>
            <span class="st-pw-folder-name">其他角色绑定</span>
            <span class="st-pw-folder-count">${S.size}</span>
            <span data-stn-part="badge" class="st-pw-tiny-tag">${L}组</span>
          </div>
        </div>
        ${k?"":`<div class="st-pw-subfolders-wrap">${E.join("")}</div>`}
      </div>
    `)}const _=(k,{displayTitle:l=k.name,isSubfolder:d=!1,idx:m=0,total:$=1,allowReorder:T=!1}={})=>{const P=dt(k.members.filter(W=>wt(W,r)),c);if(r&&P.length===0)return"";const j=v&&n.collapsedSections.has(k.id),N=n.batchAssignTarget?.type==="group"&&n.batchAssignTarget?.name===k.name;return`
      <div class="st-pw-folder-section ${d?"st-pw-subfolder-section":""}" data-section-id="${g(k.id)}">
        <div class="st-pw-folder-header">
          <div class="st-pw-folder-title-wrap st-pw-folder-toggle" data-section-id="${g(k.id)}">
            <i class="fa-solid fa-chevron-${j?"right":"down"} st-pw-folder-arrow"></i>
            <i class="fa-${k.isSameNameGroup?"solid fa-user-group":d?"solid fa-folder-tree":"regular fa-folder"} st-pw-folder-icon"></i>
            <span class="st-pw-folder-name" title="${g(l)}">${q(l)}</span>
            <span class="st-pw-folder-count">${k.members.length}</span>
            ${k.isSameNameGroup?'<span data-stn-part="badge" class="st-pw-tiny-tag st-pw-samename-tag" title="同名 User 自动聚合分组">同名</span>':""}
          </div>
          <div class="st-pw-folder-actions">
            ${n.multiSelectMode&&!j&&P.length>0?'<button type="button" class="st-pw-link-btn st-pw-multi-select-section" title="全选或取消本组所有可见人设">全选本组</button>':""}
            ${i&&!n.multiSelectMode&&!j?'<button data-stn-intent="refresh" type="button" class="st-pw-sync-cloud-avatars-btn st-pw-folder-refresh" style="display:var(--st-pw-folder-refresh,none)" title="同步刷新图床或云端头像缓存"><i class="fa-solid fa-rotate" aria-hidden="true"></i>刷新头像</button>':""}
            ${i&&n.multiSelectMode?"":i?re("分组操作："+l,`
                <button data-stn-intent="export" type="button" data-pw-share-group="${g(k.name)}" data-operation="export" data-parent="false"><i aria-hidden="true" class="fa-solid fa-file-export"></i><span>导出本组</span></button>
                <button data-stn-intent="import" type="button" data-pw-share-group="${g(k.name)}" data-operation="import" data-parent="false"><i aria-hidden="true" class="fa-solid fa-file-import"></i><span>导入到本组</span></button>
              <button type="button" class="st-pw-open-reorder" data-order-parent="${g(d?nt(k.name).parent:"")}"><i aria-hidden="true" class="fa-solid fa-arrows-up-down"></i><span>调整分组顺序</span></button>
              <button type="button" class="st-pw-move-group-btn" data-group-name="${g(k.name)}" data-move-dir="top"><i aria-hidden="true" class="fa-solid fa-angles-up"></i><span>置顶此分组</span></button>
              <button data-stn-intent="add" type="button" class="st-pw-open-batch-group" data-group-name="${g(k.name)}"><i aria-hidden="true" class="fa-solid fa-user-plus"></i><span>添加成员</span></button>
              <button data-stn-intent="rename" type="button" class="st-pw-rename-group-btn" data-group-name="${g(k.name)}"><i aria-hidden="true" class="fa-solid fa-pen"></i><span>重命名</span></button>
              <button data-stn-intent="delete" type="button" class="st-pw-delete-group-btn st-pw-danger" data-group-name="${g(k.name)}"><i aria-hidden="true" class="fa-solid fa-trash-can"></i><span>删除分组</span></button>`):`
            ${T&&m>1?`<button type="button" class="st-pw-icon-btn st-pw-move-group-btn" data-group-name="${g(k.name)}" data-move-dir="top" title="置顶此分组"><i class="fa-solid fa-angles-up"></i></button>`:""}
            ${T&&m>0?`<button data-stn-intent="move" data-stn-part="icon" type="button" class="st-pw-icon-btn st-pw-move-group-btn" data-group-name="${g(k.name)}" data-move-dir="up" title="上移分组"><i class="fa-solid fa-arrow-up"></i></button>`:""}
            ${T&&m<$-1?`<button data-stn-intent="move" data-stn-part="icon" type="button" class="st-pw-icon-btn st-pw-move-group-btn" data-group-name="${g(k.name)}" data-move-dir="down" title="下移分组"><i class="fa-solid fa-arrow-down"></i></button>`:""}
            <button type="button" class="st-pw-icon-btn st-pw-open-batch-group" data-group-name="${g(k.name)}" title="编辑分组（可设上级大类、改名、批量增减组员）">
              <i class="fa-solid fa-user-plus"></i>
            </button>
            <button type="button" class="st-pw-icon-btn st-pw-rename-group-btn" data-group-name="${g(k.name)}" title="编辑分组名称与所属上级大类">
              <i class="fa-solid fa-pen"></i>
            </button>
            <button data-stn-intent="delete" data-stn-part="icon" type="button" class="st-pw-icon-btn st-pw-delete-group-btn" data-group-name="${g(k.name)}" title="删除分组">
              <i class="fa-solid fa-trash-can"></i>
            </button>`}
          </div>
        </div>
        ${N?Ya("group",k.name,t):""}
        ${j?"":`<div class="st-pw-folder-body">${P.length?P.map(W=>u(W,{currentGroupName:k.name})).join(""):`<div class="st-pw-muted-hint">组内暂无 User，${i?"在分组菜单里添加成员":"点右上角小人图标可批量勾选加入"}</div>`}</div>`}
      </div>
    `};if(b.startsWith("group:")){const k=s.find(l=>l.id===b);if(k){const l=_(k,{displayTitle:k.name,isSubfolder:!1,allowReorder:!1});l&&f.push(l)}}else if(b==="all"||b.startsWith("gparent:")){const k=Zt(s),l=b==="all"&&k.length>1;for(let d=0;d<k.length;d++){const m=k[d];if(b.startsWith("gparent:")&&b!==m.sectionId)continue;if(m.kind==="leaf"){const N=_(m.group,{displayTitle:m.group.name,isSubfolder:!1,idx:d,total:k.length,allowReorder:l});N&&f.push(N);continue}const $=m.directGroup?dt(m.directGroup.members.filter(N=>wt(N,r)),c):[],T=[],P=m.children.length>1;for(let N=0;N<m.children.length;N++){const W=m.children[N],B=_(W.group,{displayTitle:W.childName,isSubfolder:!0,idx:N,total:m.children.length,allowReorder:P});B&&T.push(B)}if(r&&$.length===0&&T.length===0)continue;const j=v&&(i||b!==m.sectionId)&&n.collapsedSections.has(m.sectionId);f.push(`
        <div class="st-pw-folder-section st-pw-parent-folder-section" data-section-id="${g(m.sectionId)}">
          <div class="st-pw-folder-header st-pw-parent-folder-header">
            <div class="st-pw-folder-title-wrap st-pw-folder-toggle" data-section-id="${g(m.sectionId)}">
              <i class="fa-solid fa-chevron-${j?"right":"down"} st-pw-folder-arrow"></i>
              <i class="fa-solid fa-folder${j?"":"-open"} st-pw-folder-icon"></i>
              <span class="st-pw-folder-name">${q(m.parentName)}</span>
              <span class="st-pw-folder-count">${m.uniqueCount}</span>
              <span data-stn-part="badge" class="st-pw-tiny-tag">${m.children.length}子组</span>
            </div>
            <div class="st-pw-folder-actions">
              ${i&&n.multiSelectMode?"":i?re("分组操作："+m.parentName,`
                <button data-stn-intent="export" type="button" data-pw-share-group="${g(m.parentName)}" data-operation="export" data-parent="true"><i aria-hidden="true" class="fa-solid fa-file-export"></i><span>导出本组</span></button>
                <button type="button" class="st-pw-open-reorder"><i aria-hidden="true" class="fa-solid fa-arrows-up-down"></i><span>调整分组顺序</span></button>
                <button type="button" class="st-pw-open-reorder" data-order-parent="${g(m.parentName)}"><i aria-hidden="true" class="fa-solid fa-list-ol"></i><span>调整子组顺序</span></button>
                <button type="button" class="st-pw-move-parent-group-btn" data-parent-name="${g(m.parentName)}" data-move-dir="top"><i aria-hidden="true" class="fa-solid fa-angles-up"></i><span>置顶此大类</span></button>
                <button data-stn-intent="create" type="button" class="st-pw-add-subgroup-btn" data-parent-name="${g(m.parentName)}"><i aria-hidden="true" class="fa-solid fa-folder-plus"></i><span>新建子组</span></button>
                <button type="button" class="st-pw-rename-parent-group-btn" data-parent-name="${g(m.parentName)}"><i aria-hidden="true" class="fa-solid fa-pen"></i><span>编辑大类</span></button>
                <button data-stn-intent="delete" data-stn-part="icon" type="button" class="st-pw-delete-parent-group-btn st-pw-danger" data-parent-name="${g(m.parentName)}"><i aria-hidden="true" class="fa-solid fa-trash-can"></i><span>删除大类</span></button>`):`
              ${l&&d>1?`<button type="button" class="st-pw-icon-btn st-pw-move-parent-group-btn" data-parent-name="${g(m.parentName)}" data-move-dir="top" title="置顶此大类"><i class="fa-solid fa-angles-up"></i></button>`:""}
              ${l&&d>0?`<button data-stn-intent="move" data-stn-part="icon" type="button" class="st-pw-icon-btn st-pw-move-parent-group-btn" data-parent-name="${g(m.parentName)}" data-move-dir="up" title="上移大类"><i class="fa-solid fa-arrow-up"></i></button>`:""}
              ${l&&d<k.length-1?`<button data-stn-intent="move" data-stn-part="icon" type="button" class="st-pw-icon-btn st-pw-move-parent-group-btn" data-parent-name="${g(m.parentName)}" data-move-dir="down" title="下移大类"><i class="fa-solid fa-arrow-down"></i></button>`:""}
              <button data-stn-intent="create" data-stn-part="icon" type="button" class="st-pw-icon-btn st-pw-add-subgroup-btn" data-parent-name="${g(m.parentName)}" title="在「${g(m.parentName)}」下新建子分组">
                <i class="fa-solid fa-folder-plus"></i>
              </button>
              <button type="button" class="st-pw-icon-btn st-pw-rename-parent-group-btn" data-parent-name="${g(m.parentName)}" title="编辑大类「${g(m.parentName)}」（改名 / 批量勾选已有分组并入或移出）">
                <i class="fa-solid fa-pen"></i>
              </button>
              <button data-stn-intent="delete" data-stn-part="icon" type="button" class="st-pw-icon-btn st-pw-delete-parent-group-btn" data-parent-name="${g(m.parentName)}" title="删除大类「${g(m.parentName)}」及其子分组">
                <i class="fa-solid fa-trash-can"></i>
              </button>`}
            </div>
          </div>
          ${j?"":`
                ${$.length>0?`<div class="st-pw-folder-body">${$.map(N=>u(N,{currentGroupName:m.parentName})).join("")}</div>`:""}
                <div class="st-pw-subfolders-wrap">${T.join("")}</div>
              `}
        </div>
      `)}}if(b==="all"||b==="ungrouped"){const k=dt(o.filter(l=>wt(l,r)),c);if(a.length===0&&s.length===0)return k.length?`<div class="st-pw-flat-list-body">${k.map(l=>u(l)).join("")}</div>`:'<div class="st-pw-empty-state">无匹配人设</div>';if(k.length>0||b==="ungrouped"){const l=n.collapsedSections.has("ungrouped");f.push(`
        <div class="st-pw-folder-section" data-section-id="ungrouped">
          <div class="st-pw-folder-header">
            <div class="st-pw-folder-title-wrap st-pw-folder-toggle" data-section-id="ungrouped">
              <i class="fa-solid fa-chevron-${l?"right":"down"} st-pw-folder-arrow"></i>
              <span class="st-pw-folder-name st-pw-muted">未分组</span>
              <span class="st-pw-folder-count">${k.length}</span>
            </div>
            ${n.multiSelectMode&&!l&&k.length>0?'<div class="st-pw-folder-actions"><button type="button" class="st-pw-link-btn st-pw-multi-select-section" title="一键全选未分组人设">全选本组</button></div>':""}
          </div>
          ${l?"":`<div class="st-pw-folder-body">${k.map(d=>u(d)).join("")}</div>`}
        </div>
      `)}}return f.length?f.join(""):'<div class="st-pw-empty-state">无匹配人设</div>'}function Ft({forceRight:t=!1,snapshot:e}={}){const a=Z(),s=document.querySelector("#PersonaManagement .persona_management_left_column"),o=document.querySelector("#st_pw_inline_left_panel"),r=document.querySelector("#st_pw_native_persona_helper");if(!a.enhanceNativePersonaPanel){Ee(s),o?.remove(),r?.remove();return}const i=e??et(),c=i.find(I=>I.isActive)||null,p=Ye(),h=Xt(),u=At()?.name||"",{characterGroups:b,customGroups:w,ungroupedMembers:v,sameNameBuckets:f}=Dt(i);if(n.activeFilter.startsWith("char:")&&!b.some(I=>I.id===n.activeFilter)&&(n.activeFilter="all"),n.activeFilter.startsWith("group:")&&!w.some(I=>I.id===n.activeFilter)&&(n.activeFilter="all"),n.activeFilter.startsWith("gparent:")){const I=n.activeFilter.slice(8);w.some(O=>nt(O.name).parent===I)||(n.activeFilter="all")}const C=c||i.find(I=>I.avatarId===n.selectedAvatarId)||i[0]||null;C&&!n.selectedAvatarId&&(n.selectedAvatarId=C.avatarId);const y=document.querySelector("#PersonaManagement"),A=document.querySelector("#PersonaManagement .persona_management_right_column");if(s){let I=o;if(I||(I=document.createElement("div"),I.id="st_pw_inline_left_panel",I.className="st-pw-inline-left-panel",s.insertBefore(I,s.firstChild)),It(I),!(!t&&document.activeElement&&I.contains(document.activeElement)&&document.activeElement.tagName==="SELECT"))if(n.useRawNativeLeftList){Ee(s);const O=`
          <div class="st-pw-raw-mode-bar">
            <span class="st-pw-muted">当前为原生平铺列表</span>
            <button data-stn-action="tool" type="button" class="menu_button st-pw-mini-btn st-pw-toggle-raw-list-btn">
              <i class="fa-solid fa-folder-tree"></i> 切回分组接管视图
            </button>
          </div>
        `;(I.childElementCount===0||n.lastLeftRenderedHtml!==O)&&(n.lastLeftRenderedHtml=O,I.innerHTML=O,I.querySelector(".st-pw-toggle-raw-list-btn")?.addEventListener("click",()=>{n.useRawNativeLeftList=!1,Ft({forceRight:!0})}))}else{ta(s);const O=n.searchQuery.trim().toLowerCase(),H=document.activeElement&&document.activeElement.id==="st_pw_inline_search_input",V=H?document.activeElement.selectionStart:null,ft=`
          ${Za({mode:"inline",searchId:"st_pw_inline_search_input",charSelectId:"st_pw_inline_char_group_select",hostChars:h,currentCharName:u,settings:a,sameNameBuckets:f})}

          ${Ka(i,b,w,v)}
          ${Va(a,h,u,p)}

          <div class="st-pw-persona-list st-pw-inline-persona-list is-view-${g(a.viewMode||"standard")}">
            ${la(i,C?.avatarId,b,w,v,O)}
          </div>
        `;if(I.childElementCount===0||ft!==n.lastLeftRenderedHtml){const rt=I.querySelector(".st-pw-inline-persona-list"),ct=rt?rt.scrollTop:n.savedInlineListScrollTop,M=y?y.scrollTop:0,X=s?s.scrollTop:0,st=I.offsetHeight;if(st>0&&(I.style.minHeight=`${st}px`),n.lastLeftRenderedHtml=ft,I.innerHTML=ft,H){const it=I.querySelector("#st_pw_inline_search_input");it&&(it.focus({preventScroll:!0}),typeof V=="number"&&it.setSelectionRange(V,V))}const J=I.querySelector("#st_pw_inline_search_input");Qt(J,it=>{n.searchQuery=it,n.savedInlineListScrollTop=0,rs(I,C,i)}),I.querySelector(".st-pw-inline-create-btn")?.addEventListener("click",()=>{document.querySelector("#create_dummy_persona")?.click()}),I.querySelector(".st-pw-inline-upload-btn")?.addEventListener("click",async()=>{await sa({targetAvatarId:""})}),I.querySelector(".st-pw-toggle-raw-list-btn")?.addEventListener("click",async()=>{n.useRawNativeLeftList=!0,Ft({forceRight:!0});try{await n.hostPersonasModule?.getUserAvatars?.(!0,bt())}catch{}}),Ne(I,C,i),ss(I);const at=I.querySelector(".st-pw-inline-persona-list");at&&(at.scrollTop=ct,at.addEventListener("scroll",()=>{n.savedInlineListScrollTop=at.scrollTop},{passive:!0})),s&&(s.scrollTop=X),y&&(y.scrollTop=M),requestAnimationFrame(()=>{I.style.minHeight="",at&&Math.abs(at.scrollTop-ct)>2&&(at.scrollTop=ct),y&&Math.abs(y.scrollTop-M)>2&&(y.scrollTop=M)})}}}const E=document.querySelector("#persona_controls")||document.querySelector("#persona_description_lorebook")||document.querySelector("#persona_description");if(!E||!C)return;let S=r;if(S||(S=document.createElement("div"),S.id="st_pw_native_persona_helper",S.className="st-pw-inline-right-workbench"),S.className="st-pw-inline-right-workbench",E.id==="persona_description"?S.nextElementSibling!==E&&E.insertAdjacentElement("beforebegin",S):S.previousElementSibling!==E&&E.insertAdjacentElement("afterend",S),!t&&document.activeElement&&S.contains(document.activeElement)&&(document.activeElement.tagName==="INPUT"||document.activeElement.tagName==="TEXTAREA"||document.activeElement.tagName==="SELECT")&&document.activeElement.type!=="checkbox")return;const L=C.meta,_=C.lorebook||"",k=u&&L.boundCharacters.some(I=>I.toLowerCase()===u.toLowerCase()),l=h.filter(I=>!L.boundCharacters.some(O=>O.toLowerCase()===I.name.toLowerCase())),d=Ot("right:binding"),m=Ot("right:worldbooks"),$=Ot("right:traits"),T=L.extraWorldbooks.filter(I=>I.enabled).length,P=L.traits.filter(I=>I.enabled).length,j=ot(L),N=`${j.length===0?"未分组":j.length===1?`组:${j[0]}`:`${j.length}组:${j[0]}+`} · 绑${L.boundCharacters.length}卡`,W=`
    <!-- 0. 使用足迹统计（聊过几个角色卡 · 几个聊天档 · 聊了多久） -->
    ${ts(C)}

    <!-- 1. 分组、标签与角色分组绑定 -->
    <div class="st-pw-block ${d?"is-block-collapsed":""}">
      <div class="st-pw-block-header">
        ${Pt("right:binding","分组与绑定角色卡",N)}
        <div class="st-pw-inline-header-btns">
          ${!d&&u&&!k?`<button data-stn-intent="add" type="button" id="st_pw_bind_current_char_btn" class="menu_button st-pw-mini-btn" data-char="${g(u)}">+ 绑到当前角色「${q(u)}」</button>`:""}
          <button type="button" data-stn-action="tool" class="menu_button st-pw-mini-btn st-pw-open-weaver-btn" data-avatar-id="${g(C.avatarId)}" title="打开 AI 人设编织">AI 编织</button>
          <button type="button" data-stn-action="tool" class="menu_button st-pw-mini-btn st-pw-preview-active-prompt-btn">生效预览</button>
          <button data-stn-action="tool" type="button" class="menu_button st-pw-mini-btn st-pw-native-wardrobe-btn" title="在星港人设衣柜大工作台中打开">星港衣柜</button>
        </div>
      </div>

      ${d?"":`
            <div class="st-pw-detail-meta-inputs">
              <input type="text" id="st_pw_detail_tags" class="text_pole" placeholder="标签 (逗号分隔)" value="${g(L.tags.join(", "))}" />
            </div>

            ${ia(C,a)}

            ${Xa(C,l,u)}
          `}
    </div>

    <!-- 1.5 变体克隆 & 状态快照预设 -->
    ${es(C)}

    <!-- 2. 世界书绑定（主世界书 + 附加世界书） -->
    <div class="st-pw-block ${m?"is-block-collapsed":""}">
      <div class="st-pw-block-header">
        ${Pt("right:worldbooks","世界书绑定",`${_?`主:${_}`:"未绑主书"}${T?` · +${T}书`:""}`)}
      </div>
      ${m?"":`
            <div class="st-pw-wb-bind-row">
              <span class="st-pw-field-label">主世界书</span>
              <select data-stn-part="field" id="st_pw_primary_book_select" class="text_pole st-pw-flex-select">
                <option value="">— 未绑定 —</option>
                ${p.map(I=>`<option value="${g(I)}" ${_===I?"selected":""}>${q(I)}</option>`).join("")}
              </select>
              <button type="button" data-stn-action="tool" class="menu_button st-pw-mini-btn st-pw-act-popup-book" data-book="${g(_)}" ${_?"":"disabled"}>
                查看条目
              </button>
              <button type="button" data-stn-action="tool" class="menu_button st-pw-mini-btn st-pw-act-jump-book" data-book="${g(_)}" ${_?"":"disabled"}>
                跳转编辑器
              </button>
            </div>

            <div class="st-pw-wb-bind-row">
              <span class="st-pw-field-label">附加书</span>
              <select data-stn-part="field" id="st_pw_add_extra_book_select" class="text_pole st-pw-flex-select">
                <option value="">添加额外关联世界书…</option>
                ${p.filter(I=>I!==_&&!L.extraWorldbooks.some(O=>O.name===I)).map(I=>`<option value="${g(I)}">${q(I)}</option>`).join("")}
              </select>
              <button data-stn-intent="add" type="button" id="st_pw_add_extra_book_btn" class="menu_button st-pw-mini-btn">添加</button>
            </div>

            ${L.extraWorldbooks.length>0?`
                  <div class="st-pw-compact-rows">
                    ${L.extraWorldbooks.map((I,O)=>`
                          <div class="st-pw-compact-row ${I.enabled?"":"is-disabled"}" data-idx="${O}">
                            <input data-stn-part="check" type="checkbox" class="st-pw-toggle-extra-book" data-idx="${O}" ${I.enabled?"checked":""} />
                            <span class="st-pw-row-main-text">${q(I.name)}</span>
                            <button type="button" data-stn-action="tool" class="menu_button st-pw-mini-btn st-pw-act-popup-book" data-book="${g(I.name)}">条目</button>
                            <button type="button" data-stn-action="tool" class="menu_button st-pw-mini-btn st-pw-act-jump-book" data-book="${g(I.name)}">跳转</button>
                            <button data-stn-intent="remove" data-stn-part="icon" type="button" class="st-pw-icon-btn st-pw-remove-extra-book" data-idx="${O}" title="移除"><i class="fa-solid fa-xmark"></i></button>
                          </div>
                        `).join("")}
                  </div>
                `:""}
          `}
    </div>

    <!-- 3. 随身设定 & 私密备注 -->
    <div class="st-pw-block ${$?"is-block-collapsed":""}">
      <div class="st-pw-block-header">
        ${Pt("right:traits",`随身设定 (${P}/${L.traits.length})`,`${P}/${L.traits.length} 启用${L.note?" · 有备注":""}`)}
        ${$?"":'<button data-stn-intent="add" type="button" id="st_pw_add_trait_btn" class="menu_button st-pw-mini-btn">+ 添加设定</button>'}
      </div>
      ${$?"":`
            ${L.traits.length===0?'<div class="st-pw-muted-hint">可添加随该 User 独立开关的补充设定片段（支持常驻或关键词触发）。</div>':`
                  <div class="st-pw-compact-rows">
                    ${L.traits.map((I,O)=>{const H=n.expandedTraitIdx===O,V=I.triggerMode==="keyword";return`
                          <div class="st-pw-trait-row ${I.enabled?"":"is-disabled"}" data-idx="${O}">
                            <div class="st-pw-compact-row">
                              <input data-stn-part="check" type="checkbox" class="st-pw-trait-enable" data-idx="${O}" ${I.enabled?"checked":""} />
                              <button type="button" data-stn-action="choice" aria-pressed="${!V}" class="st-pw-mode-tag ${V?"is-keyword":"is-constant"} st-pw-trait-toggle-mode" data-idx="${O}" title="点击切换常驻 / 关键词">
                                <span class="st-pw-dot"></span>${V?"关键词":"常驻"}
                              </button>
                              <span class="st-pw-row-main-text st-pw-trait-expand" data-idx="${O}">
                                ${q(I.title||`设定 #${O+1}`)}
                                ${V&&I.keywords?`<small class="st-pw-muted"> (${q(I.keywords)})</small>`:""}
                              </span>
                              <button type="button" class="st-pw-icon-btn st-pw-trait-expand" data-idx="${O}">
                                <i class="fa-solid fa-chevron-${H?"up":"down"}"></i>
                              </button>
                              <button data-stn-intent="delete" data-stn-part="icon" type="button" class="st-pw-icon-btn st-pw-trait-delete" data-idx="${O}" title="删除">
                                <i class="fa-solid fa-xmark"></i>
                              </button>
                            </div>
                            ${H?`
                                  <div class="st-pw-trait-editor">
                                    <div class="st-pw-form-grid">
                                      <input type="text" class="text_pole st-pw-trait-title" data-idx="${O}" placeholder="标题" value="${g(I.title)}" />
                                      <input type="text" class="text_pole st-pw-trait-keywords" data-idx="${O}" placeholder="触发关键词（逗号分隔，仅关键词模式生效）" value="${g(I.keywords||"")}" />
                                    </div>
                                    <textarea class="text_pole st-pw-trait-content" data-idx="${O}" rows="4" placeholder="设定内容…">${q(I.content||"")}</textarea>
                                  </div>
                                `:""}
                          </div>
                        `}).join("")}
                  </div>
                `}
            <div class="st-pw-inline-note-row">
              <input type="text" id="st_pw_private_note" class="text_pole" placeholder="私密备注（仅自己可见，不发给 AI）…" value="${g(L.note)}" />
            </div>
          `}
    </div>
  `;if(S.childElementCount>0&&W===n.lastRightRenderedHtml)return;const B=y?y.scrollTop:0,Y=A?A.scrollTop:0,z=S.offsetHeight;z>0&&(S.style.minHeight=`${z}px`),n.lastRightRenderedHtml=W,S.innerHTML=W,It(S),S.querySelector(".st-pw-native-wardrobe-btn")?.addEventListener("click",()=>{const I=new CustomEvent("stm:open-starport-wardrobe",{cancelable:!0,detail:{avatarId:C.avatarId}});window.dispatchEvent(I)&&Me(C.avatarId)}),Ne(S,C,i),A&&(A.scrollTop=Y),y&&(y.scrollTop=B),requestAnimationFrame(()=>{S.style.minHeight="",y&&Math.abs(y.scrollTop-B)>2&&(y.scrollTop=B)})}function F(){Ae();const t=et(),e=t.find(r=>r.isActive),a=document.querySelector("#st_pw_drawer_active_user"),s=document.querySelector("#st_pw_drawer_primary_book"),o=document.querySelector("#st_pw_drawer_extra_summary");if(a){const r=e?ot(e.meta):[];a.textContent=e?`${e.name}${r.length?` (${r.join(" / ")})`:""}`:"未检测到"}if(s&&(s.textContent=e?.lorebook||"未绑定"),o){const r=e?e.meta.extraWorldbooks.filter(c=>c.enabled).length:0,i=e?e.meta.traits.filter(c=>c.enabled).length:0;o.textContent=`${r} 附加书 · ${i} 随身设定`}Ft({snapshot:t}),qt({snapshot:t})}function dr(t,{isBoundToChar:e=!1,isHighlighted:a=!1,showUnlinkBtn:s=!1,selectedAvatarId:o=""}={}){const r=t.meta.extraWorldbooks.filter(w=>w.enabled).length,i=t.meta.traits.filter(w=>w.enabled).length,c=Array.isArray(t.meta.presets)?t.meta.presets:[],p=kt(t.avatarId),h=p.charCount>0||p.chatCount>0||p.durationMs>0,u=Ct(t.avatarId),b=o&&o===t.avatarId;return`
    <div data-stn-frame="card" class="st-pw-persona-item st-pw-picker-card ${b?"is-selected":""} ${t.isActive?"is-active-user":""}" data-avatar-id="${g(t.avatarId)}">
      <img class="st-pw-item-avatar b-loaded loaded" src="${g(t.avatarUrl)}" data-real-src="${g(t.avatarUrl)}" data-no-lazy="1" data-loaded="true" data-avatar-id="${g(t.avatarId)}" data-fallback-src="${g(u)}" decoding="async" alt="" />
      <div class="st-pw-item-main">
        <div class="st-pw-item-title-line">
          <span class="st-pw-item-name">${q(t.name)}</span>
          ${La(t.meta)}
          ${a?'<span data-stn-part="badge" class="st-pw-tiny-tag st-pw-used-tag" title="本聊天档内曾使用过此 User">本档曾用</span>':""}
          ${t.isActive?'<span data-stn-part="badge" class="st-pw-tiny-tag">当前</span>':""}
        </div>
        <div class="st-pw-item-sub-line">
          ${t.lorebook?`<span class="st-pw-item-book">${q(t.lorebook)}</span>`:'<span class="st-pw-muted">未绑书</span>'}
          ${r?`<span>+${r}书</span>`:""}
          ${i?`<span>· ${i}设定</span>`:""}
          ${h?`<span class="st-pw-usage-badge">· ${p.charCount}角/${p.chatCount}档/${Be(p.durationMs)}</span>`:""}
          ${t.meta.note?`<span class="st-pw-muted">· ${q(t.meta.note)}</span>`:""}
        </div>
        ${c.length>0?`
              <div class="st-pw-picker-preset-row">
                ${c.map(w=>`
                      <button type="button" data-stn-action="choice" aria-pressed="${t.meta.activePresetId===w.id}" class="st-pw-picker-preset-pill ${t.meta.activePresetId===w.id?"is-active-preset":""}" data-avatar-id="${g(t.avatarId)}" data-preset-id="${g(w.id)}" title="选用此 User 并立即切换至状态快照「${g(w.name)}」">
                        <i class="fa-solid fa-bolt"></i> ${q(w.name)}
                      </button>
                    `).join("")}
              </div>
            `:""}
      </div>
      <div class="st-pw-item-actions">
        <button type="button" class="st-pw-fav-btn ${t.meta.favorite?"is-fav":""}" data-avatar-id="${g(t.avatarId)}" title="收藏">
          <i class="fa-${t.meta.favorite?"solid":"regular"} fa-star"></i>
        </button>
        ${s&&e?`
              <button type="button" data-stn-part="icon" data-stn-intent="remove" class="st-pw-icon-btn st-pw-picker-unlink-one" data-avatar-id="${g(t.avatarId)}" title="从当前角色移出此绑定">
                <i class="fa-solid fa-link-slash"></i>
              </button>
            `:""}
        <button type="button" data-stn-action="choice" aria-pressed="${b}" class="menu_button st-pw-mini-btn ${b?"st-pw-primary-btn":""} st-pw-picker-choose-btn" data-avatar-id="${g(t.avatarId)}">
          ${b?"✓ 已选":"选用"}
        </button>
      </div>
    </div>
  `}function ca(t,{title:e="选择本次聊天 User 人设",subtitle:a="",currentChar:s=null,connectedIds:o=[],highlightedIds:r=new Set,selectedAvatarId:i="",compactEmbed:c=!1,hasRemoveAllBtn:p=!1,onSelect:h=null,onKeepCurrent:u=null,onRemoveAll:b=null,onOpenWardrobe:w=null}={}){if(!t)return;const v=Z(),f=String(s?.name||"").trim();let C="",y=!1,A=new Set(n.collapsedSections);const E=l=>{const d=new Set(o.filter(Boolean));if(f){const m=f.toLowerCase();for(const $ of l)$.meta.boundCharacters.some(T=>T.toLowerCase()===m)&&d.add($.avatarId)}return d},S=et();let L=E(S).size>0?"char_bound":"all";function _(){t.querySelectorAll(".st-pw-picker-folder-toggle").forEach(l=>{l.addEventListener("click",d=>{d.stopPropagation();const m=l.getAttribute("data-section-id");m&&(A.has(m)?A.delete(m):A.add(m),k())})}),t.querySelectorAll(".st-pw-fav-btn").forEach(l=>{l.addEventListener("click",d=>{d.stopPropagation();const m=l.getAttribute("data-avatar-id");if(!m)return;const $=lt(m);$.favorite=!$.favorite,R(),D(),k()})}),t.querySelectorAll(".st-pw-picker-unlink-one").forEach(l=>{l.addEventListener("click",async d=>{d.stopPropagation();const m=l.getAttribute("data-avatar-id");!m||!f||(await ee(m,f),k())})}),t.querySelectorAll(".st-pw-picker-preset-pill").forEach(l=>{l.addEventListener("click",async d=>{d.stopPropagation();const m=l.getAttribute("data-avatar-id"),$=l.getAttribute("data-preset-id")||"";m&&await h?.({avatarId:m,presetId:$,autoBind:y})})}),t.querySelectorAll(".st-pw-picker-card").forEach(l=>{l.addEventListener("click",async d=>{if(d.target.closest(".st-pw-fav-btn")||d.target.closest(".st-pw-picker-unlink-one")||d.target.closest(".st-pw-picker-preset-pill"))return;d.stopPropagation();const m=l.getAttribute("data-avatar-id");m&&await h?.({avatarId:m,presetId:"",autoBind:y})})})}function k(l=!1){const d=et(),m=d.find(M=>M.isActive)||null,$=E(d),{customGroups:T}=Dt(d),P=v.sortBy||"default",j=v.viewMode||"standard",N=C.trim().toLowerCase(),W=Zt(T);L==="char_bound"&&$.size===0&&(L="all"),L.startsWith("group:")&&!T.some(M=>M.id===L)&&(L=$.size>0?"char_bound":"all"),L.startsWith("gparent:")&&!W.some(M=>M.kind==="parent"&&M.sectionId===L)&&(L=$.size>0?"char_bound":"all");const B=document.activeElement&&t.contains(document.activeElement)&&document.activeElement.classList.contains("st-pw-picker-search"),Y=B?document.activeElement.selectionStart:null,z=t.querySelector(".st-pw-picker-list"),I=z?z.scrollTop:0;let O="";const H=M=>dr(M,{isBoundToChar:$.has(M.avatarId),isHighlighted:r.has(M.avatarId),showUnlinkBtn:!!f,selectedAvatarId:i});if(L==="char_bound"){const M=dt(d.filter(X=>$.has(X.avatarId)&&wt(X,N)),P);O=M.length?`<div class="st-pw-flat-list-body">${M.map(H).join("")}</div>`:'<div class="st-pw-empty-state">无匹配的绑定人设，可切换上方「全部」或分组标签选用其他 User</div>'}else if(L==="fav"){const M=dt(d.filter(X=>X.meta.favorite&&wt(X,N)),P);O=M.length?`<div class="st-pw-flat-list-body">${M.map(H).join("")}</div>`:'<div class="st-pw-empty-state">暂无收藏的 User</div>'}else if(L==="chatted"){const M=dt(d.filter(X=>{const st=kt(X.avatarId);return(st.chatCount>0||st.durationMs>0)&&wt(X,N)}),P);O=M.length?`<div class="st-pw-flat-list-body">${M.map(H).join("")}</div>`:'<div class="st-pw-empty-state">暂无有聊天记录的 User</div>'}else if(L.startsWith("gparent:")){const M=L.slice(8),X=dt(d.filter(st=>ot(st.meta).some(J=>nt(J).parent===M)&&wt(st,N)),P);O=X.length?`<div class="st-pw-flat-list-body">${X.map(H).join("")}</div>`:'<div class="st-pw-empty-state">该大类下无匹配 User</div>'}else if(L.startsWith("group:")){const M=T.find(st=>st.id===L),X=dt((M?M.members:[]).filter(st=>wt(st,N)),P);O=X.length?`<div class="st-pw-flat-list-body">${X.map(H).join("")}</div>`:'<div class="st-pw-empty-state">该分组下无匹配 User</div>'}else if(!N&&T.length>0){const M=[];if($.size>0&&f){const J=`picker_char:${f}`,at=A.has(J),it=dt(d.filter(pt=>$.has(pt.avatarId)),P);M.push(`
            <div class="st-pw-folder-section" data-section-id="${g(J)}">
              <div class="st-pw-folder-header">
                <div class="st-pw-folder-title-wrap st-pw-picker-folder-toggle" data-section-id="${g(J)}">
                  <i class="fa-solid fa-chevron-${at?"right":"down"} st-pw-folder-arrow"></i>
                  <i class="fa-solid fa-user-tag st-pw-folder-icon"></i>
                  <span class="st-pw-folder-name">${q(f)}（当前角色绑定）</span>
                  <span class="st-pw-folder-count">${it.length}</span>
                </div>
              </div>
              ${at?"":`<div class="st-pw-folder-body">${it.map(H).join("")}</div>`}
            </div>
          `)}for(const J of W)if(J.kind==="leaf"){const at=J.group,it=A.has(at.id),pt=dt(at.members,P);if(pt.length===0)continue;M.push(`
              <div class="st-pw-folder-section" data-section-id="${g(at.id)}">
                <div class="st-pw-folder-header">
                  <div class="st-pw-folder-title-wrap st-pw-picker-folder-toggle" data-section-id="${g(at.id)}">
                    <i class="fa-solid fa-chevron-${it?"right":"down"} st-pw-folder-arrow"></i>
                    <i class="fa-${at.isSameNameGroup?"solid fa-user-group":"regular fa-folder"} st-pw-folder-icon"></i>
                    <span class="st-pw-folder-name">${q(at.name)}</span>
                    <span class="st-pw-folder-count">${pt.length}</span>
                    ${at.isSameNameGroup?'<span data-stn-part="badge" class="st-pw-tiny-tag st-pw-samename-tag">同名</span>':""}
                  </div>
                </div>
                ${it?"":`<div class="st-pw-folder-body">${pt.map(H).join("")}</div>`}
              </div>
            `)}else{if(J.uniqueCount===0)continue;const at=A.has(J.sectionId),it=J.directGroup?dt(J.directGroup.members,P):[],pt=J.children.map($t=>{const Ht=dt($t.group.members,P);if(Ht.length===0)return"";const Vt=A.has($t.group.id);return`
                  <div class="st-pw-folder-section st-pw-subfolder-section" data-section-id="${g($t.group.id)}">
                    <div class="st-pw-folder-header">
                      <div class="st-pw-folder-title-wrap st-pw-picker-folder-toggle" data-section-id="${g($t.group.id)}">
                        <i class="fa-solid fa-chevron-${Vt?"right":"down"} st-pw-folder-arrow"></i>
                        <i class="fa-solid fa-folder-tree st-pw-folder-icon"></i>
                        <span class="st-pw-folder-name">${q($t.childName)}</span>
                        <span class="st-pw-folder-count">${Ht.length}</span>
                      </div>
                    </div>
                    ${Vt?"":`<div class="st-pw-folder-body">${Ht.map(H).join("")}</div>`}
                  </div>
                `}).filter(Boolean).join("");M.push(`
              <div class="st-pw-folder-section st-pw-parent-folder-section" data-section-id="${g(J.sectionId)}">
                <div class="st-pw-folder-header st-pw-parent-folder-header">
                  <div class="st-pw-folder-title-wrap st-pw-picker-folder-toggle" data-section-id="${g(J.sectionId)}">
                    <i class="fa-solid fa-chevron-${at?"right":"down"} st-pw-folder-arrow"></i>
                    <i class="fa-solid fa-folder${at?"":"-open"} st-pw-folder-icon"></i>
                    <span class="st-pw-folder-name">${q(J.parentName)}</span>
                    <span class="st-pw-folder-count">${J.uniqueCount}</span>
                    <span data-stn-part="badge" class="st-pw-tiny-tag">${J.children.length}子组</span>
                  </div>
                </div>
                ${at?"":`
                      ${it.length?`<div class="st-pw-folder-body">${it.map(H).join("")}</div>`:""}
                      <div class="st-pw-subfolders-wrap">${pt}</div>
                    `}
              </div>
            `)}const X=new Set(T.flatMap(J=>J.members.map(at=>at.avatarId))),st=dt(d.filter(J=>!X.has(J.avatarId)&&!$.has(J.avatarId)),P);if(st.length>0){const J=A.has("picker_ungrouped");M.push(`
            <div class="st-pw-folder-section" data-section-id="picker_ungrouped">
              <div class="st-pw-folder-header">
                <div class="st-pw-folder-title-wrap st-pw-picker-folder-toggle" data-section-id="picker_ungrouped">
                  <i class="fa-solid fa-chevron-${J?"right":"down"} st-pw-folder-arrow"></i>
                  <span class="st-pw-folder-name st-pw-muted">其他未分组</span>
                  <span class="st-pw-folder-count">${st.length}</span>
                </div>
              </div>
              ${J?"":`<div class="st-pw-folder-body">${st.map(H).join("")}</div>`}
            </div>
          `)}O=M.length?M.join(""):'<div class="st-pw-empty-state">暂无人设</div>'}else{const M=dt(d.filter(X=>wt(X,N)),P);O=M.length?`<div class="st-pw-flat-list-body">${M.map(H).join("")}</div>`:'<div class="st-pw-empty-state">无匹配人设</div>'}if(l&&z){z.innerHTML=O,z.scrollTop=0,_();return}const V=d.filter(M=>M.meta.favorite).length,ft=d.filter(M=>{const X=kt(M.avatarId);return X.chatCount>0||X.durationMs>0}).length;if(t.innerHTML=`
      <div class="st-pw-picker-wrap ${c?"is-compact-embed":""}">
        ${c?"":`
              <div class="st-pw-picker-header">
                <div class="st-pw-picker-title-group">
                  ${s?.avatarUrl?`<img class="st-pw-picker-char-avatar" src="${g(s.avatarUrl)}" alt="" onerror="this.style.display='none'" />`:'<i class="fa-solid fa-masks-theater st-pw-picker-icon"></i>'}
                  <div class="st-pw-picker-titles">
                    <div class="st-pw-picker-main-title">${q(e)}</div>
                    <div class="st-pw-picker-sub-title">
                      ${a?`${q(a)} · `:""}当前使用：<strong>${q(m?.name||"无")}</strong>
                    </div>
                  </div>
                </div>
              </div>
            `}

        <div class="st-pw-picker-toolbar">
          <input data-stn-part="search" type="text" class="text_pole st-pw-picker-search st-pw-themed-search" placeholder="搜索 User、分组、标签、世界书…" value="${g(C)}" autocomplete="off" />
          <select data-stn-part="filter" class="text_pole st-pw-sort-select st-pw-picker-sort" title="排序方式">
            <option value="default" ${P==="default"?"selected":""}>排序：默认</option>
            <option value="recent" ${P==="recent"?"selected":""}>排序：最近使用</option>
            <option value="duration" ${P==="duration"?"selected":""}>排序：聊天时长</option>
            <option value="chats" ${P==="chats"?"selected":""}>排序：聊天档数</option>
            <option value="fav" ${P==="fav"?"selected":""}>排序：收藏优先</option>
            <option value="name" ${P==="name"?"selected":""}>排序：名称 A-Z</option>
          </select>
          <div data-stn-part="segments" class="st-pw-view-seg" role="group" aria-label="视图切换">
            <button type="button" class="st-pw-view-seg-btn ${j==="standard"?"active":""}" data-view-mode="standard" title="标准双行视图"><i class="fa-solid fa-bars"></i></button>
            <button type="button" class="st-pw-view-seg-btn ${j==="compact"?"active":""}" data-view-mode="compact" title="紧凑单行视图"><i class="fa-solid fa-grip-lines"></i></button>
            <button type="button" class="st-pw-view-seg-btn ${j==="grid"?"active":""}" data-view-mode="grid" title="头像宫格视图"><i class="fa-solid fa-border-all"></i></button>
          </div>
        </div>

        <div data-stn-part="segments" class="st-pw-group-tabs st-pw-picker-tabs">
          ${$.size>0?`
                <button type="button" class="st-pw-filter-pill ${L==="char_bound"?"active":""}" data-picker-tab="char_bound">
                  <i class="fa-solid fa-star"></i> 当前角色绑定 (${$.size})
                </button>
              `:""}
          <button type="button" class="st-pw-filter-pill ${L==="all"?"active":""}" data-picker-tab="all">
            全部 (${d.length})
          </button>
          ${ft>0?`<button type="button" class="st-pw-filter-pill ${L==="chatted"?"active":""}" data-picker-tab="chatted">已聊过 (${ft})</button>`:""}
          ${V>0?`<button type="button" class="st-pw-filter-pill ${L==="fav"?"active":""}" data-picker-tab="fav">收藏 (${V})</button>`:""}
          ${W.length<=3&&T.length<=4?W.map(M=>M.kind==="parent"?`
                        <button type="button" class="st-pw-filter-pill ${L===M.sectionId?"active":""}" data-picker-tab="${g(M.sectionId)}">
                          <i class="fa-solid fa-folder-open"></i> ${q(M.parentName)} (${M.uniqueCount})
                        </button>
                      `:`
                        <button type="button" class="st-pw-filter-pill ${L===M.group.id?"active":""}" data-picker-tab="${g(M.group.id)}">
                          ${q(M.group.name)} (${M.group.members.length})
                        </button>
                      `).join(""):`
                <select data-stn-part="filter" class="text_pole st-pw-char-filter-select st-pw-picker-group-select ${L.startsWith("group:")||L.startsWith("gparent:")?"is-active-select":""}">
                  <option value="all">按分组筛选 (${T.length})…</option>
                  ${W.map(M=>{if(M.kind==="leaf")return`<option value="${g(M.group.id)}" ${L===M.group.id?"selected":""}>📁 ${q(M.group.name)} (${M.group.members.length})</option>`;const X=`<option value="${g(M.sectionId)}" ${L===M.sectionId?"selected":""}>📁 ${q(M.parentName)} · 全部 (${M.uniqueCount})</option>`,st=M.children.map(J=>`<option value="${g(J.group.id)}" ${L===J.group.id?"selected":""}>　├ 📂 ${q(J.childName)} (${J.group.members.length})</option>`).join("");return X+st}).join("")}
                </select>
              `}
        </div>

        <div class="st-pw-persona-list st-pw-picker-list is-view-${g(j)}">
          ${O}
        </div>

        <div class="st-pw-picker-footer">
          <div class="st-pw-picker-footer-left">
            ${f?`
                  <label class="st-pw-picker-bind-chk" title="勾选后，若从「全部」或其他分组选用了尚未绑定此角色的 User，会自动将其加入「${g(f)}」的角色组">
                    <input data-stn-part="check" type="checkbox" class="st-pw-picker-auto-bind" ${y?"checked":""} />
                    <span>顺便绑到「${q(f)}」</span>
                  </label>
                `:""}
          </div>
          ${c?"":`
                <div class="st-pw-picker-footer-btns">
                  ${p&&$.size>0?'<button data-stn-action="tool" type="button" class="menu_button st-pw-mini-btn st-pw-picker-remove-all-btn">清空此卡绑定</button>':""}
                  <button data-stn-action="tool" type="button" class="menu_button st-pw-mini-btn st-pw-picker-open-wardrobe-btn">
                    <i class="fa-solid fa-id-card-clip"></i> 打开人设管理
                  </button>
                  <button type="button" data-stn-action="primary" class="menu_button st-pw-mini-btn st-pw-primary-btn st-pw-picker-keep-btn">
                    保持当前 (${q(m?.name||"不切换")})
                  </button>
                </div>
              `}
        </div>
      </div>
    `,It(t),B){const M=t.querySelector(".st-pw-picker-search");M&&(M.focus({preventScroll:!0}),typeof Y=="number"&&M.setSelectionRange(Y,Y))}const rt=t.querySelector(".st-pw-picker-list");rt&&I>0&&(rt.scrollTop=I);const ct=t.querySelector(".st-pw-picker-search");ct?.addEventListener("keydown",M=>{M.key==="Enter"&&(M.preventDefault(),M.stopPropagation())}),Qt(ct,M=>{C=M,k(!0)}),t.querySelector(".st-pw-picker-sort")?.addEventListener("change",M=>{v.sortBy=M.target.value||"default",M.target.blur?.(),R(),D(),k()}),t.querySelectorAll(".st-pw-view-seg-btn[data-view-mode]").forEach(M=>{M.addEventListener("click",X=>{X.stopPropagation(),v.viewMode=M.getAttribute("data-view-mode")||"standard",R(),D(),k()})}),t.querySelectorAll("[data-picker-tab]").forEach(M=>{M.addEventListener("click",X=>{X.stopPropagation(),L=M.getAttribute("data-picker-tab")||"all",k()})}),t.querySelector(".st-pw-picker-group-select")?.addEventListener("change",M=>{L=M.target.value||"all",M.target.blur?.(),k()}),t.querySelector(".st-pw-picker-auto-bind")?.addEventListener("change",M=>{y=!!M.target.checked}),_(),t.querySelector(".st-pw-picker-keep-btn")?.addEventListener("click",M=>{M.stopPropagation(),u?.()}),t.querySelector(".st-pw-picker-remove-all-btn")?.addEventListener("click",M=>{M.stopPropagation(),b?.()}),t.querySelector(".st-pw-picker-open-wardrobe-btn")?.addEventListener("click",M=>{M.stopPropagation(),w?.()})}k()}async function $e({avatarId:t,presetId:e="",autoBind:a=!1,charName:s="",lockToChatIfEnabled:o=!0}={}){if(t){if(await vt(),a&&s&&await xt(t,s,{skipRefresh:!0}),await fe(t,{allowChatAutoLock:o,skipRefresh:!0}),e){const r=et().find(i=>i.avatarId===t);r&&await Te(r,e,{skipRefresh:!0})}if(o)try{const r=Q();typeof n.hostPersonasModule?.lockPersona=="function"?await n.hostPersonasModule.lockPersona("chat"):typeof n.hostPersonasModule?.setPersonaLockState=="function"?await n.hostPersonasModule.setPersonaLockState(!0,"chat"):r.chatMetadata&&typeof r.chatMetadata=="object"&&(r.chatMetadata.persona=t,r.saveMetadataDebounced?.()),r.chatMetadata&&typeof r.chatMetadata=="object"&&!r.chatMetadata.persona&&(r.chatMetadata.persona=t,r.saveMetadataDebounced?.())}catch{}D(),F()}}function _e(t){let e=null,a,s=!1;try{e=Q().powerUserSettings||globalThis.power_user,e&&e.default_persona&&(a=e.default_persona,s=!0,e.default_persona=null)}catch{}const o=()=>{s&&e&&!e.default_persona&&(e.default_persona=a)};try{const i=(Q()?.Popup||n.hostPopupModule?.Popup)?.util?.popups?.find(c=>c?.dlg===t);if(i&&typeof i.complete=="function"){Promise.resolve(i.complete(null)).finally(()=>{setTimeout(o,35)});return}}catch{}const r=t.querySelector(".popup-button-ok");if(r)r.click();else try{t.close?.()}catch{}setTimeout(o,35)}function pr(t){if(!(t instanceof HTMLElement)||t.dataset.stPwTaken==="1"||!Z().takeoverChatPersonaSelector)return;const e=t.querySelector(".popup-content"),a=e?.querySelector(".persona-list.avatars_inline");if(!e||!a)return;t.dataset.stPwTaken="1";const s=new Map,o=new Set;if(a.querySelectorAll('.avatar[data-type="persona"][data-pid]').forEach(u=>{const b=String(u.getAttribute("data-pid")||"").trim();b&&(s.set(b,u),u.classList.contains("is_active")&&o.add(b))}),n.pendingNewChatPersonaChoice&&n.pendingNewChatPersonaChoice.confirmed&&n.pendingNewChatPersonaChoice.suppressPopupUntil>Date.now()){const u=n.pendingNewChatPersonaChoice;u.consumedByPopup=!0,n.pendingNewChatPersonaChoice=null,t.style.display="none",t.style.opacity="0",t.style.pointerEvents="none",setTimeout(async()=>{u.autoBind&&u.charName&&await xt(u.avatarId,u.charName,{skipRefresh:!0});const b=s.get(u.avatarId);b?(b.click(),setTimeout(async()=>{if(lt(u.avatarId).lastUsedAt=Date.now(),u.presetId&&!u.appliedFallback){const w=et().find(v=>v.avatarId===u.avatarId);w&&await Te(w,u.presetId,{skipRefresh:!0})}R(),F()},50)):(_e(t),u.appliedFallback||setTimeout(async()=>{await $e({avatarId:u.avatarId,presetId:u.presetId,autoBind:!1,charName:u.charName,lockToChatIfEnabled:!0})},40))},0);return}const r=At(),i=t.querySelector('.popup-controls .popup-button-custom[data-result="2"]'),c=e.querySelector("h3")?.textContent?.trim()||"";t.classList.add("st-pw-chat-picker-dialog"),Array.from(e.children).forEach(u=>{u instanceof HTMLElement&&(u.style.display="none")});const p=document.createElement("div");p.dataset.stnPart="panel",p.className="st-pw-chat-picker-host",p.addEventListener("mousedown",u=>u.stopPropagation()),p.addEventListener("touchstart",u=>u.stopPropagation(),{passive:!0}),e.appendChild(p);const h=r?.name?`为「${r.name}」选择聊天 User`:c||"选择聊天 User 人设";ca(p,{title:h,subtitle:s.size>0?`已关联 ${s.size} 套人设，也可切到全部分组任选`:"",currentChar:r,connectedIds:[...s.keys()],highlightedIds:o,hasRemoveAllBtn:!!i,onSelect:async({avatarId:u,presetId:b,autoBind:w})=>{w&&r?.name&&await xt(u,r.name,{skipRefresh:!0});const v=s.get(u);v?(v.click(),setTimeout(async()=>{try{if(lt(u).lastUsedAt=Date.now(),b){const f=et().find(C=>C.avatarId===u);f&&await Te(f,b,{skipRefresh:!0})}R(),F()}catch{}},60)):(_e(t),setTimeout(async()=>{await $e({avatarId:u,presetId:b,autoBind:!1,charName:r?.name||"",lockToChatIfEnabled:!0})},40))},onKeepCurrent:()=>{_e(t)},onRemoveAll:async()=>{if(r?.name){const u=r.name.toLowerCase();for(const b of et())b.meta.boundCharacters.some(w=>w.toLowerCase()===u)&&(b.meta.boundCharacters=b.meta.boundCharacters.filter(w=>w.toLowerCase()!==u));R(),D()}i?i.click():_e(t),setTimeout(()=>F(),50)},onOpenWardrobe:()=>{_e(t),setTimeout(()=>ae(),40)}})}function ur(t){if(!(t instanceof HTMLElement)||t.dataset.stPwNewChatEnhanced==="1"||!Z().takeoverChatPersonaSelector)return;const e=t.querySelector("#del_chat_checkbox"),a=t.querySelector(".popup-content");if(!e||!a)return;t.dataset.stPwNewChatEnhanced="1",n.pendingNewChatPersonaChoice=null;const s=At();let o=!1,r="",i="",c=!1;const p=document.createElement("div");p.className="st-pw-newchat-inline-box",p.addEventListener("mousedown",u=>u.stopPropagation()),p.addEventListener("touchstart",u=>u.stopPropagation(),{passive:!0}),a.appendChild(p),t.querySelector(".popup-button-ok")?.addEventListener("click",()=>{r&&(n.pendingNewChatPersonaChoice={avatarId:r,presetId:i,autoBind:c,charName:s?.name||"",confirmed:!0,consumedByPopup:!1,appliedFallback:!1,suppressPopupUntil:Date.now()+5e3})},!0),t.querySelector(".popup-button-cancel")?.addEventListener("click",()=>{n.pendingNewChatPersonaChoice=null}),t.addEventListener("cancel",()=>{n.pendingNewChatPersonaChoice=null});function h(){const u=et(),b=u.find(C=>C.isActive)||u[0]||null,w=r&&u.find(C=>C.avatarId===r)||b,v=i&&w?(w.meta?.presets||[]).find(C=>C.id===i):null,f=s?.name?u.filter(C=>C.meta.boundCharacters.some(y=>y.toLowerCase()===s.name.toLowerCase())).length:0;if(t.classList.toggle("st-pw-newchat-expanded-dialog",o),p.innerHTML=`
      <div class="st-pw-newchat-bar ${r?"has-explicit-choice":""}">
        <div class="st-pw-newchat-cur">
          ${w?`<img class="st-pw-newchat-avatar b-loaded loaded" src="${g(w.avatarUrl)}" data-avatar-id="${g(w.avatarId)}" data-fallback-src="${g(Ct(w.avatarId))}" alt="" />`:""}
          <div class="st-pw-newchat-info">
            <div class="st-pw-newchat-label">
              ${r?"已选新档 User：":"新聊天 User："}<strong>${q(w?.name||"默认")}</strong>
              ${v?`<span data-stn-part="badge" class="st-pw-tiny-tag">⚡ ${q(v.name)}</span>`:""}
            </div>
            <div class="st-pw-newchat-sub">
              ${!r&&f>=2?`该角色绑有 ${f} 套人设（点确定后将弹出人设选择，也可在此提前选定）`:w?.lorebook?`主世界书：${q(w.lorebook)}`:"可点右侧按分组切换新档人设"}
            </div>
          </div>
        </div>
        <button data-stn-action="tool" type="button" class="menu_button st-pw-mini-btn st-pw-newchat-toggle-btn">
          <i class="fa-solid fa-id-card-clip"></i> ${o?"收起列表 ▴":"按分组选人设 ▾"}
        </button>
      </div>
      ${o?'<div class="st-pw-newchat-picker-mount"></div>':""}
    `,It(p),p.querySelector(".st-pw-newchat-toggle-btn")?.addEventListener("click",C=>{C.stopPropagation(),o=!o,h()}),o){const C=p.querySelector(".st-pw-newchat-picker-mount");ca(C,{currentChar:s,selectedAvatarId:r||b?.avatarId||"",compactEmbed:!0,onSelect:async({avatarId:y,presetId:A,autoBind:E})=>{r=y,i=A||"",c=!!E,o=!1,h()}})}}h()}function mr(t,e=[]){let a=document.querySelector("#st_pw_chat_picker_modal");a||(a=document.createElement("div"),a.id="st_pw_chat_picker_modal",a.dataset.stnPart="overlay",a.className="st-pw-modal-backdrop",document.body.appendChild(a)),ye(a),Gt(a),a.classList.remove("st-pw-hidden"),a.innerHTML=`
    <div data-stn-part="dialog" data-stn-dialog="picker" class="st-pw-wb-dialog st-pw-standalone-picker-dialog" role="dialog" aria-modal="true">
      <div data-stn-part="panel" class="st-pw-chat-picker-host"></div>
    </div>
  `;const s=a.querySelector(".st-pw-chat-picker-host");ca(s,{title:t?.name?`为「${t.name}」选择本次聊天 User`:"选择聊天 User 人设",subtitle:e.length>0?`检测到 ${e.length} 套关联人设`:"",currentChar:t,connectedIds:e.map(o=>o.avatarId),onSelect:async({avatarId:o,presetId:r,autoBind:i})=>{a.classList.add("st-pw-hidden"),await $e({avatarId:o,presetId:r,autoBind:i,charName:t?.name||"",lockToChatIfEnabled:!0})},onKeepCurrent:()=>{a.classList.add("st-pw-hidden")},onOpenWardrobe:()=>{a.classList.add("st-pw-hidden"),ae()}})}function ns(t){t instanceof HTMLElement&&t.matches?.("dialog.popup")&&(t.querySelector(".persona-list.avatars_inline")?pr(t):t.querySelector("#del_chat_checkbox")&&ur(t))}function br(){if(n.popupObserver||typeof MutationObserver!="function"||!document.body)return;try{document.querySelectorAll("dialog.popup").forEach(e=>ns(e))}catch{}const t=new MutationObserver(e=>{for(const a of e)for(const s of a.addedNodes||[])s instanceof HTMLElement&&ns(s)});try{t.observe(document.body,{childList:!0}),n.popupObserver=t,n.disposers.push(()=>{t.disconnect(),n.popupObserver=null})}catch{}}function hr(){zt(),F();const t=Z();if(n.pendingNewChatPersonaChoice&&n.pendingNewChatPersonaChoice.confirmed&&n.pendingNewChatPersonaChoice.suppressPopupUntil>Date.now()){const e=n.pendingNewChatPersonaChoice;setTimeout(async()=>{e.consumedByPopup||e.appliedFallback||(e.appliedFallback=!0,await $e({avatarId:e.avatarId,presetId:e.presetId,autoBind:e.autoBind,charName:e.charName,lockToChatIfEnabled:!0}))},320);return}try{const e=At();if(!e?.name)return;const a=et().filter(s=>s.meta.boundCharacters.some(o=>o.toLowerCase()===e.name.toLowerCase()));if(typeof n.hostPersonasModule?.setCharacterDedicatedPersonaEntries=="function"&&a.length>=1){const s=Q();if(a.length>=2&&e.avatar){const c=(s.characters||[]).find(p=>p?.avatar===e.avatar);c&&he(c).length>0&&n.hostPersonasModule.setCharacterDedicatedPersonaEntries(e.avatar,[],{restoreRemovedToGlobal:!0}).catch(()=>{})}const o=(Array.isArray(s.chat)?s.chat:[]).some(c=>c?.is_user),r=!!s.chatMetadata?.persona,i=`${e.avatar||e.name}::${s.chatId||""}`;if(!o&&!r&&n.lastLukerPromptedChatKey!==i){if(a.length>=2&&t.takeoverChatPersonaSelector){n.lastLukerPromptedChatKey=i,setTimeout(()=>{document.querySelector("dialog.st-pw-chat-picker-dialog[open]")||mr(e,a)},90);return}if(a.length===1&&t.autoSwitchOnCharacterChat){n.lastLukerPromptedChatKey=i,setTimeout(()=>{$e({avatarId:a[0].avatarId,charName:e.name,lockToChatIfEnabled:!0})},90);return}}}if(!t.autoSwitchOnCharacterChat)return;if(a.length>0&&!a.some(s=>s.isActive)){const s=a.map(o=>o.name).join(" / ");globalThis.toastr?.info?.(`当前角色「${e.name}」组内有 ${a.length} 套人设：${s}`)}}catch{}}function wr(){try{const t=Q(),{SlashCommandParser:e,SlashCommand:a,SlashCommandArgument:s,ARGUMENT_TYPE:o}=t;if(!e?.addCommandObject||!a?.fromProps||e.commands?.pwardrobe)return;e.addCommandObject(a.fromProps({name:"pwardrobe",aliases:["userwardrobe"],callback:async(r,i)=>{const c=String(i??"").trim();if(!c)return ae(),"";const p=et().find(h=>h.name.toLowerCase()===c.toLowerCase()||h.avatarId.toLowerCase()===c.toLowerCase());return p?(await fe(p.avatarId),p.name):(ae(),"")},unnamedArgumentList:s?.fromProps?[s.fromProps({description:"User 名字（留空打开管理面板）",typeList:o?.STRING?[o.STRING]:["string"],isRequired:!1})]:[],helpString:"<div>打开 User 人设管理，或直接按名字切换当前 User。</div>"}))}catch(t){console.warn(`[${tt}] 注册斜杠命令跳过:`,t)}}async function os(t){const e=String(t||"").trim();if(!e)return;const a=[`User Avatars/${encodeURIComponent(e)}`];try{const s=Q();typeof s.getThumbnailUrl=="function"&&!n.personaThumbnailUnsupported&&a.push(s.getThumbnailUrl("persona",e))}catch{}await Promise.all(a.map(s=>fetch(s,{cache:"reload"}).catch(()=>{})))}function fr(){const t="__TAURITAVERN_HANDLE_BACK__";if(globalThis[t]?._stPwWrapped||!qs()&&typeof globalThis[t]!="function")return;const e=typeof globalThis[t]=="function"?globalThis[t]:null,a=()=>ka()?e?!!e():!1:za()?!0:e?!!e():!1;a._stPwWrapped=!0,a._stPwPrev=e,globalThis[t]=a,n.disposers.push(()=>{globalThis[t]===a&&(e?globalThis[t]=e:delete globalThis[t])})}async function is(){try{const t=Q(),e=typeof t.getRequestHeaders=="function"?t.getRequestHeaders():{},a=await fetch("/api/extensions/discover",{method:"GET",headers:e});if(!a.ok)return{found:!1,isGlobal:!1};const s=await a.json();if(!Array.isArray(s))return{found:!1,isGlobal:!1};const o=s.find(r=>r?.name===$a||String(r?.name||"").endsWith(`/${tt}`));return{found:!!o,isGlobal:o?.type==="global"}}catch{return{found:!1,isGlobal:!1}}}async function gr({manual:t=!1}={}){if(n.isCheckingUpdate||n.isUpdatingExtension)return!1;if(!t){if(!Z().autoCheckUpdate)return!1;try{globalThis.sessionStorage?.getItem(le)==="1"&&(n.updateAvailable=!0,D(),F());const s=Number(globalThis.sessionStorage?.getItem(De)||0);if(s>0&&Date.now()-s<xs)return n.updateAvailable}catch{}}n.isCheckingUpdate=!0,t&&(D(),F());const e=typeof AbortController<"u"?new AbortController:null,a=e?setTimeout(()=>e.abort(),12e3):null;try{const s=await is();n.updateScopeGlobal=s.isGlobal;const o=Q(),r=typeof o.getRequestHeaders=="function"?o.getRequestHeaders():{"Content-Type":"application/json"},i=await fetch("/api/extensions/version",{method:"POST",headers:r,body:JSON.stringify({extensionName:tt,global:s.isGlobal}),...e?{signal:e.signal}:{}});if(!i.ok)return t&&globalThis.toastr?.warning?.("无法连接更新检查接口，请确认酒馆网络通畅或在扩展管理中查看"),!1;const c=await i.json();try{globalThis.sessionStorage?.setItem(De,String(Date.now()))}catch{}if(!c?.remoteUrl){n.updateAvailable=!1;try{globalThis.sessionStorage?.removeItem(le)}catch{}return t&&globalThis.toastr?.info?.("当前为本地文件夹拷贝安装（未绑定 Git 仓库），如需在线一键更新建议通过仓库链接安装"),!1}if(c.isUpToDate===!1){n.updateAvailable=!0,t&&(n.updateDismissedThisSession=!1);try{globalThis.sessionStorage?.setItem(le,"1")}catch{}return(t||!n.hasShownAutoUpdateToast)&&(n.hasShownAutoUpdateToast=!0,globalThis.toastr?.info?.("检测到新版本可更新！打开人设栏点顶部「一键更新」即可直接升级。","User 人设管理 · 发现新版本 ✨",{timeOut:8500,onclick:()=>{ae()}})),!0}n.updateAvailable=!1;try{globalThis.sessionStorage?.removeItem(le)}catch{}if(t){const p=c.currentCommitHash?` · ${String(c.currentCommitHash).slice(0,7)}`:"";globalThis.toastr?.success?.(`当前已是最新版本 (v${Is}${p})`)}return!1}catch{return t&&globalThis.toastr?.warning?.("检查更新超时，请稍后再试或前往扩展管理手动更新"),!1}finally{a&&clearTimeout(a),n.isCheckingUpdate=!1,D(),F()}}async function vr(){if(n.isUpdatingExtension)return!1;n.isUpdatingExtension=!0,D(),F();try{const t=await is(),e=Q(),a=typeof e.getRequestHeaders=="function"?e.getRequestHeaders():{"Content-Type":"application/json"},s=await fetch("/api/extensions/update",{method:"POST",headers:a,body:JSON.stringify({extensionName:tt,global:t.isGlobal})});if(!s.ok){const o=await s.text().catch(()=>"");return globalThis.toastr?.error?.(`自动更新未完成：${o||s.statusText}（可前往酒馆扩展管理中手动更新）`),!1}n.updateAvailable=!1,n.updateDismissedThisSession=!1;try{globalThis.sessionStorage?.removeItem(le),globalThis.sessionStorage?.setItem(De,String(Date.now()))}catch{}return await Promise.all(["index.js","style.css","manifest.json"].map(o=>fetch(`/scripts/extensions/${$a}/${o}`,{cache:"reload"}).catch(()=>{}))),n.isUpdatingExtension=!1,D(),F(),await _t("更新已完成 ✨","User 人设管理已拉取最新版本并刷新缓存！现在立即重新加载页面使新功能生效吗？")?(R(),location.reload()):globalThis.toastr?.success?.("更新已完成，下次刷新页面后生效"),!0}catch(t){return globalThis.toastr?.error?.(`更新失败：${t?.message||t}`),!1}finally{n.isUpdatingExtension&&(n.isUpdatingExtension=!1,D(),F())}}async function ls(){if(n.initialized)return;n.initialized=!0,Ca(),await Sa(),await vt(),await gt(),Z(),me(),be(),wr(),Hs(),br(),zt(),F(),ue(450),n.updateCheckTimerId&&clearTimeout(n.updateCheckTimerId),n.updateCheckTimerId=setTimeout(()=>{n.updateCheckTimerId=null},3200);const t=i=>{if(n.lastUserInteractionAt=Date.now(),i.key==="Escape"){if(ka())return;za()&&i.stopPropagation()}};document.addEventListener("keydown",t),n.disposers.push(()=>document.removeEventListener("keydown",t));const e=()=>{n.lastUserInteractionAt=Date.now()};document.addEventListener("mousedown",e,{passive:!0}),document.addEventListener("touchstart",e,{passive:!0}),n.disposers.push(()=>{document.removeEventListener("mousedown",e),document.removeEventListener("touchstart",e)});const a=setInterval(()=>{try{if(document.hidden||Date.now()-n.lastUserInteractionAt>12e4)return;const i=Q(),c=bt();if(!c)return;let p="",h="";if(i.groupId){const w=(Array.isArray(i.groups)?i.groups:[]).find(v=>String(v?.id)===String(i.groupId));if(!w)return;p=String(w.avatar_url||`group:${w.id}`).trim(),h=String(w.chat_id||i.chatId||(typeof i.getCurrentChatId=="function"?i.getCurrentChatId():"")||"active_group_chat").replace(/\.jsonl$/i,"").trim()}else{const w=i.characterId;if(w==null||Number(w)<0)return;const v=i.characters?.[w];if(!v?.avatar)return;p=String(v.avatar).trim(),h=String(v.chat||i.chatId||(typeof i.getCurrentChatId=="function"?i.getCurrentChatId():"")||"active_chat").replace(/\.jsonl$/i,"").trim()}if(!p||!h)return;const u=lt(c),b=`${p}::${h}`;u.usageStats.chats[b]?(u.usageStats.chats[b].durationMs=(Number(u.usageStats.chats[b].durationMs)||0)+15e3,u.usageStats.chats[b].lastActive=Date.now()):u.usageStats.extraLiveMs=(Number(u.usageStats.extraLiveMs)||0)+15e3,n.lastUsageDirty=!0}catch{}},15e3);n.disposers.push(()=>clearInterval(a));const s=()=>{document.hidden&&n.lastUsageDirty&&(n.lastUsageDirty=!1,R())};document.addEventListener("visibilitychange",s),n.disposers.push(()=>document.removeEventListener("visibilitychange",s));const o=i=>{const c=i.target;if(!(c instanceof HTMLInputElement)||c.id!=="avatar_upload_file"||!c.files||c.files.length===0)return;const p=document.querySelector("#avatar_upload_overwrite")?.value?.trim()||bt();for(const h of[700,2e3,4200])setTimeout(async()=>{const u=Date.now();p&&(n.avatarCacheBust.set(p,u),await os(p));const b=bt();b&&(n.avatarCacheBust.set(b,u),b!==p&&await os(b)),await gt(),D(),F()},h)};document.addEventListener("change",o,!0),n.disposers.push(()=>document.removeEventListener("change",o,!0));const r=document.querySelector("#persona-management-button > .drawer-toggle");if(r){const i=c=>{c?.target&&document.querySelector("#PersonaManagement")?.contains(c.target)||setTimeout(()=>{Ft(),ue(120)},30)};r.addEventListener("click",i),n.disposers.push(()=>r.removeEventListener("click",i))}try{const i=Q(),{eventSource:c}=i,p=i.eventTypes||i.event_types;if(c&&p){const h=(v,f)=>{v&&(c.on(v,f),n.disposers.push(()=>c.removeListener?.(v,f)))},u=async()=>{await Sa(),await vt(),fr(),await gt(),me(),be(),D(),zt(),F(),ue(350)},b=()=>{n.lastUserInteractionAt=Date.now(),n.lastUsageDirty&&(n.lastUsageDirty=!1,R()),zt(),F()};h(p.APP_READY,u),h(p.SETTINGS_LOADED_AFTER,u),h(p.EXTENSION_SETTINGS_LOADED,u),h(p.CHAT_LOADED,()=>{zt(),F(),ue(300)}),h(p.CHAT_CHANGED,()=>{n.lastUsageDirty&&(n.lastUsageDirty=!1,R()),hr(),ue(300)}),h(p.MESSAGE_SENT,b),h(p.MESSAGE_RECEIVED,b),h(p.GENERATION_ENDED,b);let w=0;h(p.SETTINGS_UPDATED,()=>{w||(w=requestAnimationFrame(()=>{w=0,["#stm_pw_wardrobe_modal","#PersonaManagement","#st_pw_drawer_active_user"].some(v=>document.querySelector(v)?.getClientRects().length)&&F()}))}),n.disposers.push(()=>cancelAnimationFrame(w)),h(p.WORLDINFO_UPDATED,()=>{n.worldbookCache.clear(),F()}),h(p.PERSONA_CHANGED,()=>{zt(),F()}),h(p.PERSONA_CREATED,async()=>{await gt(),D(),F()}),h(p.PERSONA_UPDATED,()=>{D(),F()}),h(p.PERSONA_RENAMED,()=>{D(),F()}),h(p.PERSONA_DELETED,async()=>{await gt(),D(),F()})}}catch(i){console.warn(`[${tt}] 事件订阅警告:`,i)}}async function yr(){await ls()}async function $r(){for(n.updateCheckTimerId&&(clearTimeout(n.updateCheckTimerId),n.updateCheckTimerId=null),n.harvestTimerId&&(clearTimeout(n.harvestTimerId),n.harvestTimerId=null),n.autoStatsScanTimerId&&(clearTimeout(n.autoStatsScanTimerId),n.autoStatsScanTimerId=null),n.avatarCacheSaveTimer&&(clearTimeout(n.avatarCacheSaveTimer),n.avatarCacheSaveTimer=null);n.disposers.length;){const t=n.disposers.pop();try{t?.()}catch{}}se(),Ms(),document.querySelector("#PersonaManagement")?.classList.remove("st-pw-harvesting-drawer"),Ee(document.querySelector("#PersonaManagement .persona_management_left_column")),document.querySelector("#st_pw_inline_left_panel")?.remove(),document.querySelector("#st_pw_group_member_modal")?.remove(),document.querySelector("#st_pw_chat_picker_modal")?.remove(),document.querySelector("#stm_pw_wardrobe_modal")?.remove(),document.querySelector("#st_pw_wb_inspector_modal")?.remove(),document.querySelector("#st_pw_preview_modal")?.remove(),document.querySelector("#st_pw_native_persona_helper")?.remove(),document.querySelector("#st_pw_topbar_btn")?.remove(),document.querySelector("#st_pw_wand_btn")?.remove(),document.querySelector("#st_persona_wardrobe_settings")?.remove(),document.querySelector("#st_pw_share_pack_file_input")?.remove(),n.worldbookCache.clear(),n.initialized=!1}async function _r(){n.worldbookCache.clear()}async function da({backgroundHooks:t=!1}={}){n.initialized||(t?await ls():(Ca(),await vt(),await gt(),Z(),me()))}async function Sr(t,e={}){if(await da({backgroundHooks:!1}),!t.isConnected)return;n.inlineOptions=e;const{initialAvatarId:a}=e;n.wardrobeDetailPage=!!a,a&&(n.savedModalDetailScrollTop=0,n.multiSelectMode=!1,n.multiSelectedIds.clear(),n.wardrobeDrafts.clear()),n.wardrobeReorderParent=null,n.wardrobeListScrollers=[],n.wardrobeExpandedBlocks=new Set;const s=et(),o=bt();a?n.selectedAvatarId=a:(!n.selectedAvatarId||!s.some(i=>i.avatarId===n.selectedAvatarId))&&(n.selectedAvatarId=o||s[0]?.avatarId||null);let r=document.querySelector("#stm_pw_wardrobe_modal");r||(r=document.createElement("div"),r.id="stm_pw_wardrobe_modal"),r.dataset.stnPart="overlay",r.className="st-pw-modal-backdrop stm-embedded-wardrobe",r.parentElement!==t&&(t.innerHTML="",t.appendChild(r)),Gt(r),It(r),r.classList.remove("st-pw-hidden"),D(),qt({force:!0})}function kr(){for(const t of n.wardrobeDrafts.values())if(t.desc!==t.saved.desc||t.note!==t.saved.note)return!0;return!1}function Ar(){n.editorResizeObserver?.disconnect(),n.editorResizeObserver=null,n.inlineOptions=null,n.wardrobeListScrollers=[],n.wardrobeDrafts.clear();const t=document.querySelector("#stm_pw_wardrobe_modal");t&&t.classList.contains("stm-embedded-wardrobe")&&(t.wardrobePopoverCleanup?.(),t.wardrobeCharacterPickerCleanup?.(),t.classList.add("st-pw-hidden"),t.remove())}async function Cr(t=null){await da({backgroundHooks:!1}),n.inlineOptions=null;const e=document.querySelector("#stm_pw_wardrobe_modal");e&&e.classList.contains("stm-embedded-wardrobe")&&(e.classList.remove("stm-embedded-wardrobe"),document.body.appendChild(e)),Me(t)}async function Er(t,e,a,s){typeof globalThis.PersonaWardrobe_interceptGeneration=="function"&&await globalThis.PersonaWardrobe_interceptGeneration(t,e,a,s)}export{na as clonePersonaVariant,da as ensureBundledWardrobeInitialized,qe as exportPersonaSharePack,kr as hasInlineWardrobeDraft,Fa as importPersonaSharePackData,Sr as mountInlineWardrobe,yr as onActivate,_r as onClean,$r as onDisable,Cr as openStandaloneWardrobeModal,Er as runBundledWardrobeInterceptor,Ar as unmountInlineWardrobe};
