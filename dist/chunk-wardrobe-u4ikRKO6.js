const J="st-persona-wardrobe",Ve="third-party/st-persona-wardrobe",Ea="1.8.0",Ae="st_pw_last_update_check_ts",te="st_pw_update_available_cache",Ta=new Set(["现代都市","西幻奇幻","赛博科幻","古风仙侠","无限流/规则","古风","现代","西幻","科幻","无限流"]),Ke=Object.freeze({enabled:!0,enhanceNativePersonaPanel:!0,takeoverChatPersonaSelector:!0,showTopbarButton:!1,showWandButton:!0,autoSwitchOnCharacterChat:!0,autoGroupSameName:!1,excludedAutoSameNames:[],autoCheckUpdate:!0,scanDepth:5,sortBy:"default",viewMode:"standard",collapsedSections:[],collapsedRightBlocks:[],groups:[],profiles:{},avatarUrlCache:{}}),Ce=6,s={initialized:!1,disposers:[],activeFilter:"all",collapsedSections:new Set,hydratedCollapsedFromSettings:!1,showLeftMoreTools:!1,expandedBoundCharsForAvatar:new Set,popupObserver:null,pendingNewChatPersonaChoice:null,lastLukerPromptedChatKey:"",batchAssignTarget:null,searchQuery:"",selectedAvatarId:null,multiSelectMode:!1,multiSelectedIds:new Set,lastMultiClickedAvatarId:"",expandedTraitIdx:null,showStatsDetail:!1,isScanningHistory:!1,scanProgressText:"",hasCompletedAutoStatsScan:!1,autoStatsScanTimerId:null,cachedHostCharacters:[],lastUserInteractionAt:Date.now(),useRawNativeLeftList:!1,diskAvatarSet:null,diskAvatarFetched:!1,personaThumbnailUnsupported:!1,avatarCacheBust:new Map,resolvedExternalAvatars:new Map,whitePlaceholderIds:new Set,isHarvestingAvatars:!1,hasCompletedFullHarvestThisSession:!1,harvestTimerId:null,avatarCacheSaveTimer:null,_probeCanvas:null,lastLeftRenderedHtml:"",lastRightRenderedHtml:"",lastModalRenderedHtml:"",inlineDetail:null,savedInlineListScrollTop:0,savedModalListScrollTop:0,savedModalDetailScrollTop:0,lastUsageDirty:!1,lastExcludedOrphanCount:0,lastMergedDuplicateCount:0,worldbookCache:new Map,lastPromptInjectedSummary:[],minimizedReturnPill:null,updateAvailable:!1,updateDismissedThisSession:!1,updateScopeGlobal:!1,isCheckingUpdate:!1,isUpdatingExtension:!1,updateCheckTimerId:null,hasShownAutoUpdateToast:!1,hostPersonasModule:null,hostWorldInfoModule:null,hostPopupModule:null};function Ie(){return!!(globalThis.__TAURITAVERN__||globalThis.__TAURITAVERN_MAIN_READY__||globalThis.__TAURI_RUNNING__||globalThis.__TAURI__)}async function Qe(){const t=globalThis.__TAURITAVERN__?.ready??globalThis.__TAURITAVERN_MAIN_READY__;if(t&&typeof t.then=="function")try{await Promise.race([t,new Promise(e=>setTimeout(e,8e3))])}catch(e){console.warn(`[${J}] 等待 TauriTavern 就绪返回告警:`,e)}}function N(){s.lastLeftRenderedHtml="",s.lastRightRenderedHtml="",s.lastModalRenderedHtml=""}async function ft(){try{const t=z(),e=typeof t.getRequestHeaders=="function"?{...t.getRequestHeaders({omitContentType:!0})}:{};delete e["Content-Type"],delete e["content-type"];const a=await fetch("/api/avatars/get",{method:"POST",headers:e});if(a.ok){const o=await a.json();if(Array.isArray(o))return s.diskAvatarSet=new Set(o.map(r=>String(r||"").trim()).filter(Boolean)),s.diskAvatarFetched=!0,s.diskAvatarSet}}catch(t){console.warn(`[${J}] 读取 /api/avatars/get 跳过:`,t)}return s.diskAvatarSet}function z(){const t=globalThis.SillyTavern?.getContext?.();if(!t)throw new Error(`[${J}] SillyTavern.getContext() 不可用`);return t}async function yt(){if(!s.hostPersonasModule)try{s.hostPersonasModule=await import("/scripts/personas.js")}catch{try{s.hostPersonasModule=await import("/scripts/personas.js")}catch{}}if(!s.hostWorldInfoModule)try{s.hostWorldInfoModule=await import("/scripts/world-info.js")}catch{try{s.hostWorldInfoModule=await import("/scripts/world-info.js")}catch{}}if(!s.hostPopupModule)try{s.hostPopupModule=await import("/scripts/popup.js")}catch{try{s.hostPopupModule=await import("/scripts/popup.js")}catch{}}}function C(t){const e=globalThis.SillyTavern?.libs?.DOMPurify;return e?.sanitize?e.sanitize(String(t??"")):String(t??"").replaceAll("&","&amp;").replaceAll("<","&lt;").replaceAll(">","&gt;").replaceAll('"',"&quot;").replaceAll("'","&#39;")}function y(t){return String(t??"").replaceAll("&","&amp;").replaceAll('"',"&quot;").replaceAll("'","&#39;").replaceAll("<","&lt;").replaceAll(">","&gt;")}function Je(){if(document.querySelector("dialog[open]:not([closing])"))return!0;const t=document.querySelector("#dialogue_popup");return!!(t&&ma(t))}async function fe(t,e="",{subtitle:a="",placeholder:o=""}={}){const r=y(t||""),i=a?y(a):null,c=String(e??"");try{const u=z(),m=u.Popup||s.hostPopupModule?.Popup;if(typeof m?.show?.input=="function"){const l=await m.show.input(r,i,c,{placeholder:o,rows:1});return l==null?null:String(l)}const p=u.callGenericPopup||s.hostPopupModule?.callGenericPopup,n=u.POPUP_TYPE?.INPUT??s.hostPopupModule?.POPUP_TYPE?.INPUT??2;if(typeof p=="function"){const l=i?`<h3>${r}</h3><div>${i}</div>`:r,d=await p(l,n,c,{placeholder:o,rows:1});return d===!1||d===null||d===void 0?null:String(d)}}catch(u){console.warn(`[${J}] Popup.show.input 降级:`,u)}return!Ie()&&typeof window.prompt=="function"?window.prompt(a?`${t}
${a}`:t,c):null}async function St(t,e=""){const a=y(t||""),o=e?y(e):null;try{const r=z(),i=r.Popup||s.hostPopupModule?.Popup;if(typeof i?.show?.confirm=="function")return!!await i.show.confirm(a,o);const c=r.callGenericPopup||s.hostPopupModule?.callGenericPopup,u=r.POPUP_TYPE?.CONFIRM??s.hostPopupModule?.POPUP_TYPE?.CONFIRM??1;if(typeof c=="function"){const m=o?`<h3>${a}</h3><div>${o}</div>`:a;return!!await c(m,u)}}catch(r){console.warn(`[${J}] Popup.show.confirm 降级:`,r)}return!Ie()&&typeof window.confirm=="function"?window.confirm(e?`${t}
${e}`:t):!1}function G(){const t=z();t.extensionSettings[J]||(t.extensionSettings[J]=structuredClone(Ke));const e=t.extensionSettings[J];for(const[a,o]of Object.entries(Ke))(!Object.hasOwn(e,a)||e[a]===void 0)&&(e[a]=structuredClone(o));if(Array.isArray(e.groups)||(e.groups=[]),Array.isArray(e.excludedAutoSameNames)||(e.excludedAutoSameNames=[]),e.autoGroupSameName=!!e.autoGroupSameName,Array.isArray(e.collapsedSections)||(e.collapsedSections=[]),Array.isArray(e.collapsedRightBlocks)||(e.collapsedRightBlocks=[]),["default","recent","duration","chats","fav","name"].includes(e.sortBy)||(e.sortBy="default"),["standard","compact","grid"].includes(e.viewMode)||(e.viewMode="standard"),s.hydratedCollapsedFromSettings||(s.collapsedSections=new Set(e.collapsedSections.map(a=>String(a||"").trim()).filter(Boolean)),s.hydratedCollapsedFromSettings=!0),(!e.profiles||typeof e.profiles!="object")&&(e.profiles={}),!e.avatarUrlCache||typeof e.avatarUrlCache!="object")e.avatarUrlCache={};else for(const[a,o]of Object.entries(e.avatarUrlCache))ut(o)&&delete e.avatarUrlCache[a];if(!e._cleanedLegacyPresetGroups){const a=new Set(Object.values(e.profiles).flatMap(o=>Array.isArray(o?.groups)?o.groups:[o?.group]).map(o=>String(o||"").trim()).filter(Boolean));e.groups=e.groups.filter(o=>!Ta.has(o)||a.has(o)),e._cleanedLegacyPresetGroups=!0}return e._migratedHideRedundantTopbar||(e.showTopbarButton=!1,e._migratedHideRedundantTopbar=!0),e._defaultCollapsedOtherCharsArchive||(e.collapsedSections.includes("other_chars_archive")||e.collapsedSections.push("other_chars_archive"),s.collapsedSections.add("other_chars_archive"),e._defaultCollapsedOtherCharsArchive=!0),e}function M(){try{z().saveSettingsDebounced?.()}catch(t){console.warn(`[${J}] saveSettingsDebounced 失败:`,t)}}const xa=["--st-pw-base-tint","--st-pw-chat-tint","--st-pw-text","--st-pw-em","--st-pw-accent","--st-pw-dialog-bg","--st-pw-card-bg","--st-pw-card-inner-bg","--st-pw-header-bg","--st-pw-parent-header-bg","--st-pw-subfolder-bg","--st-pw-input-bg","--st-pw-pill-bg","--st-pw-pill-active-bg","--st-pw-btn-bg","--st-pw-hover-bg","--st-pw-selected-bg","--st-pw-badge-bg","--st-pw-border","--st-pw-border-subtle","--st-pw-border-strong","--st-pw-shadow"];function Ye(t){const e=String(t||"").trim();if(!e||e==="transparent"||e==="none")return null;const a=e.match(/^rgba?\(\s*([\d.]+)\s*[, ]\s*([\d.]+)\s*[, ]\s*([\d.]+)(?:\s*[,/]\s*([\d.]+%?))?\s*\)$/i);if(a){const r=Math.max(0,Math.min(255,Math.round(Number(a[1])||0))),i=Math.max(0,Math.min(255,Math.round(Number(a[2])||0))),c=Math.max(0,Math.min(255,Math.round(Number(a[3])||0)));let u=1;if(a[4]!==void 0){const m=String(a[4]).trim();u=m.endsWith("%")?parseFloat(m)/100:parseFloat(m),Number.isNaN(u)&&(u=1)}return{r,g:i,b:c,a:Math.max(0,Math.min(1,u))}}const o=e.match(/^#([0-9a-f]{3,8})$/i);if(o){const r=o[1];if(r.length===3||r.length===4){const i=parseInt(r[0]+r[0],16),c=parseInt(r[1]+r[1],16),u=parseInt(r[2]+r[2],16),m=r.length===4?parseInt(r[3]+r[3],16)/255:1;return{r:i,g:c,b:u,a:m}}if(r.length===6||r.length===8){const i=parseInt(r.slice(0,2),16),c=parseInt(r.slice(2,4),16),u=parseInt(r.slice(4,6),16),m=r.length===8?parseInt(r.slice(6,8),16)/255:1;return{r:i,g:c,b:u,a:m}}}return null}function ee(t){if(!t)return .15;const e=a=>{const o=a/255;return o<=.03928?o/12.92:Math.pow((o+.055)/1.055,2.4)};return .2126*e(t.r)+.7152*e(t.g)+.0722*e(t.b)}function F(t,e,a=.5,o=1){const r=Math.max(0,Math.min(1,a)),i=1-r,c=Math.round(t.r*r+e.r*i),u=Math.round(t.g*r+e.g*i),m=Math.round(t.b*r+e.b*i);return o>=.999?`rgb(${c}, ${u}, ${m})`:`rgba(${c}, ${u}, ${m}, ${Number(o.toFixed(3))})`}function Le(){try{let t=function(E,I,P){const q=`${I}|${Object.values(P).join("|")}`;if(q!==T){T=q,E.getAttribute("data-st-pw-theme")!==I&&E.setAttribute("data-st-pw-theme",I);for(const[Y,X]of Object.entries(P))E.style.getPropertyValue(Y)!==X&&E.style.setProperty(Y,X)}};const e=document.documentElement;if(!e)return;const a=getComputedStyle(e),o=document.body?getComputedStyle(document.body):a,r=document.querySelector("#PersonaManagement")||document.querySelector(".drawer-content")||document.body,i=r?getComputedStyle(r):o;let c=null;try{c=z()?.powerUserSettings||globalThis.power_user||null}catch{c=globalThis.power_user||null}const u=(...E)=>{for(const I of E){const P=Ye(I);if(P&&P.a>.04)return P}return null},m=u(a.getPropertyValue("--SmartThemeBlurTintColor"),c?.blur_tint_color,i?.backgroundColor,a.getPropertyValue("--SmartThemeChatTintColor"),c?.chat_tint_color,o?.backgroundColor)||{r:28,g:30,b:38,a:.95},p=u(a.getPropertyValue("--SmartThemeChatTintColor"),c?.chat_tint_color,m)||m,n=u(a.getPropertyValue("--SmartThemeBodyColor"),c?.main_text_color,i?.color,o?.color)||{r:230,g:233,b:240,a:1},l=u(a.getPropertyValue("--SmartThemeEmColor"),c?.italics_text_color,n)||n,d=u(a.getPropertyValue("--SmartThemeQuoteColor"),c?.quote_text_color,a.getPropertyValue("--SmartThemeUnderlinedColor"),c?.underlined_text_color,a.getPropertyValue("--SmartThemeEmColor"),c?.italics_text_color)||{r:96,g:165,b:250,a:1},h=ee(m),w=ee(p),b=ee(n),g=h>.48||w>.52||b<.36,v=document.querySelector("#PersonaManagement select.text_pole:not(.st-pw-sort-select)")||document.querySelector("#persona_connections_filter")||document.querySelector("select.text_pole"),f=v?Ye(getComputedStyle(v).backgroundColor):null,_={r:255,g:255,b:255},$={r:30,g:41,b:59},k=d;let T="";if(g){const E=h>.42?m:{r:236,g:240,b:246},I=w>.45?p:E,P=ee(k)>.85?{r:Math.max(55,Math.min(165,E.r-75)),g:Math.max(70,Math.min(175,E.g-65)),b:Math.max(95,Math.min(195,E.b-45))}:k,q=f&&f.a>.15&&ee(f)>.55?F(f,_,.7,.94):F(_,I,.88,.94);t(e,"light",{"--st-pw-base-tint":F(E,_,.78,.96),"--st-pw-chat-tint":F(I,_,.82,.95),"--st-pw-text":F(n,$,.85,1),"--st-pw-em":F(l,P,.7,1),"--st-pw-accent":F(P,$,.88,1),"--st-pw-dialog-bg":F(E,_,.65,.97),"--st-pw-card-bg":F(_,E,.72,.86),"--st-pw-card-inner-bg":F(_,I,.82,.88),"--st-pw-header-bg":F(_,P,.84,.88),"--st-pw-parent-header-bg":F(_,P,.77,.92),"--st-pw-subfolder-bg":F(_,E,.8,.88),"--st-pw-input-bg":q,"--st-pw-pill-bg":F(_,P,.89,.88),"--st-pw-pill-active-bg":F(_,P,.73,.96),"--st-pw-btn-bg":F(_,E,.78,.9),"--st-pw-hover-bg":F(_,P,.82,.92),"--st-pw-selected-bg":F(_,P,.76,.95),"--st-pw-badge-bg":F(_,P,.83,.85),"--st-pw-border":F(P,n,.62,.25),"--st-pw-border-subtle":F(P,n,.55,.16),"--st-pw-border-strong":F(P,n,.75,.52),"--st-pw-shadow":"0 10px 30px rgba(15, 23, 42, 0.14)"})}else t(e,"dark",{"--st-pw-base-tint":F(m,k,.92,.96),"--st-pw-chat-tint":F(p,k,.92,.94),"--st-pw-text":F(n,_,.92,1),"--st-pw-em":F(l,k,.78,1),"--st-pw-accent":F(k,_,.9,1),"--st-pw-dialog-bg":F(m,k,.91,.97),"--st-pw-card-bg":F(p,k,.88,.72),"--st-pw-card-inner-bg":F(m,k,.92,.58),"--st-pw-header-bg":F(m,k,.82,.82),"--st-pw-parent-header-bg":F(m,k,.75,.88),"--st-pw-subfolder-bg":F(p,k,.9,.68),"--st-pw-input-bg":F(m,k,.92,.78),"--st-pw-pill-bg":F(p,k,.86,.76),"--st-pw-pill-active-bg":F(m,k,.68,.9),"--st-pw-btn-bg":F(p,k,.86,.78),"--st-pw-hover-bg":F(m,k,.76,.84),"--st-pw-selected-bg":F(m,k,.72,.88),"--st-pw-badge-bg":F(m,k,.74,.65),"--st-pw-border":F(k,_,.65,.24),"--st-pw-border-subtle":F(k,_,.55,.15),"--st-pw-border-strong":F(k,_,.8,.56),"--st-pw-shadow":"0 12px 38px rgba(0, 0, 0, 0.58)"})}catch(t){console.warn(`[${J}] 同步宿主主题配色跳过:`,t)}}function Pa(){try{lastAppliedPaletteSig="";const t=document.documentElement;if(!t)return;t.removeAttribute("data-st-pw-theme");for(const e of xa)t.style.removeProperty(e)}catch{}}function Ze(){Le();let t=0;const e=()=>{t||(t=window.setTimeout(()=>{t=0,Le()},180))},a=new MutationObserver(e);document.documentElement&&a.observe(document.documentElement,{attributes:!0,attributeFilter:["class","data-theme"]}),document.body&&a.observe(document.body,{attributes:!0,attributeFilter:["class"]}),s.disposers.push(()=>{t&&clearTimeout(t),a.disconnect()})}function It(t){const e=String(t??"").trim();if(!e)return"";const a=e.split("/").map(o=>o.trim()).filter(Boolean);return a.length===0?"":a.length===1?a[0]:`${a[0]}/${a.slice(1).join("·")}`}function at(t){const e=It(t),a=e.indexOf("/");return a>0&&a<e.length-1?{fullName:e,parent:e.slice(0,a),child:e.slice(a+1),isSubgroup:!0}:{fullName:e,parent:e,child:"",isSubgroup:!1}}function ae(t){const e=new Map;for(const r of t){const i=at(r.name);i.isSubgroup&&e.set(i.parent,(e.get(i.parent)||0)+1)}const a=[],o=new Map;for(const r of t){const i=at(r.name),c=(e.get(i.parent)||0)>0;if(!i.isSubgroup&&!c){a.push({kind:"leaf",key:r.name,sectionId:r.id,group:r,uniqueCount:r.members.length});continue}let u=o.get(i.parent);u||(u={kind:"parent",key:i.parent,parentName:i.parent,sectionId:`gparent:${i.parent}`,directGroup:null,children:[],uniqueMemberIds:new Set,uniqueCount:0},o.set(i.parent,u),a.push(u));for(const m of r.members)u.uniqueMemberIds.add(m.avatarId);u.uniqueCount=u.uniqueMemberIds.size,i.isSubgroup?u.children.push({childName:i.child,group:r}):u.directGroup=r}return a}function qa(t){const e=[],a=new Set,o=r=>{const i=at(r);!i.parent||a.has(i.parent)||(a.add(i.parent),e.push(i.parent))};for(const r of t?.groups||[])o(r);for(const r of Object.values(t?.profiles||{}))for(const i of rt(r))o(i);return e}function Ee(t){if(!(t instanceof Map)||t.size===0)return!1;const e=G(),a=i=>t.has(i)?t.get(i):i,o=[],r=new Set;for(const i of e.groups||[]){const c=It(a(i));c&&!r.has(c)&&(r.add(c),o.push(c))}for(const i of t.values()){const c=It(i);c&&!r.has(c)&&(r.add(c),o.push(c))}e.groups=o;for(const i of Object.values(e.profiles||{})){if(!i||typeof i!="object")continue;const c=rt(i);c.some(u=>t.has(u))&&Dt(i,c.map(a))}if(s.activeFilter.startsWith("group:")){const i=s.activeFilter.slice(6);if(t.has(i)){const c=It(t.get(i)),u=at(i),m=at(c);!u.isSubgroup&&m.isSubgroup?s.activeFilter=`gparent:${m.parent}`:c&&(s.activeFilter=`group:${c}`)}}for(const i of t.values()){const c=at(i);c.isSubgroup&&s.collapsedSections.delete(`gparent:${c.parent}`),c.fullName&&s.collapsedSections.delete(`group:${c.fullName}`)}return!0}function Xe(t,e=""){const a=[],o=new Set,r=i=>{const c=It(i);!c||o.has(c)||(o.add(c),a.push(c))};if(Array.isArray(t))for(const i of t)r(i);else typeof e=="string"&&e.trim()&&r(e);return a}function rt(t){return!t||typeof t!="object"?[]:Xe(t.groups,t.group)}function Dt(t,e){if(!t||typeof t!="object")return[];const a=Xe(Array.isArray(e)?e:[e]);return t.groups=a,t.group=a[0]||"",a}function Te(t,e){const a=String(e??"").trim();return a?rt(t).includes(a):!1}function zt(t,e){const a=String(e??"").trim();if(!a||!t)return rt(t);const o=rt(t);return o.includes(a)||o.push(a),Dt(t,o)}function se(t,e){const a=String(e??"").trim();if(!a||!t)return rt(t);const o=rt(t).filter(r=>r!==a);return Dt(t,o)}function ta(t,{excludeGroup:e="",maxVisible:a=1}={}){const o=rt(t),r=e?o.filter(m=>m!==e):o;if(r.length===0)return"";const i=r.slice(0,a),c=r.length-i.length,u=e?"也在:":"";return i.map(m=>`<span class="st-pw-tiny-tag" title="所属分组：${y(o.join(" / "))}">${u}${C(m)}</span>`).join("")+(c>0?`<span class="st-pw-tiny-tag" title="所属分组：${y(o.join(" / "))}">+${c}组</span>`:"")}function nt(t){const e=G();e.profiles[t]||(e.profiles[t]={favorite:!1,group:"",groups:[],tags:[],boundCharacters:[],note:"",extraWorldbooks:[],traits:[],presets:[],activePresetId:"",lastUsedAt:0,usageStats:{chats:{},extraLiveMs:0}});const a=e.profiles[t];return typeof a.favorite!="boolean"&&(a.favorite=!1),typeof a.group!="string"&&(a.group=""),Dt(a,Array.isArray(a.groups)?a.groups:a.group?[a.group]:[]),Array.isArray(a.tags)||(a.tags=[]),Array.isArray(a.boundCharacters)||(a.boundCharacters=[]),typeof a.note!="string"&&(a.note=""),Array.isArray(a.extraWorldbooks)||(a.extraWorldbooks=[]),Array.isArray(a.traits)||(a.traits=[]),Array.isArray(a.presets)||(a.presets=[]),typeof a.activePresetId!="string"&&(a.activePresetId=""),typeof a.lastUsedAt!="number"&&(a.lastUsedAt=0),(!a.usageStats||typeof a.usageStats!="object")&&(a.usageStats={chats:{},extraLiveMs:0}),(!a.usageStats.chats||typeof a.usageStats.chats!="object")&&(a.usageStats.chats={}),typeof a.usageStats.extraLiveMs!="number"&&(a.usageStats.extraLiveMs=0),a}function xe(t){const e=Math.max(0,Number(t)||0);return e<=0?"0分":e<6e4?"<1分":e<36e5?`${Math.round(e/6e4)}分`:`${(e/36e5).toFixed(1).replace(/\.0$/,"")}h`}function Pe(t){const e=Math.max(0,Number(t)||0);if(e<=0)return"0 分";if(e<6e4)return`${Math.max(1,Math.round(e/1e3))} 秒`;const a=Math.floor(e/6e4);if(a<60){const i=Math.round(e%6e4/1e3);return i>0?`${a} 分 ${i} 秒`:`${a} 分钟`}const o=Math.floor(a/60),r=a%60;return r>0?`${o} 小时 ${r} 分`:`${o} 小时`}function Ut(t){const e=nt(t),a=Object.values(e.usageStats?.chats||{}).filter(n=>n&&typeof n=="object"&&n.charName),o=new Map;let r=0,i=0,c=0,u=Math.max(0,Number(e.usageStats?.extraLiveMs)||0),m=0;for(const n of a){r++;const l=Math.max(0,Number(n.userMsgs)||0),d=Math.max(0,Number(n.aiMsgs)||0),h=Math.max(0,Number(n.durationMs)||0),w=Math.max(0,Number(n.lastChatAt)||0);i+=l,c+=d,u+=h,w>m&&(m=w);const b=String(n.charName).trim().toLowerCase();o.has(b)||o.set(b,{charName:n.charName,charAvatar:n.charAvatar||"",chatCount:0,userMsgs:0,aiMsgs:0,durationMs:0,lastChatAt:0});const g=o.get(b);g.chatCount++,g.userMsgs+=l,g.aiMsgs+=d,g.durationMs+=h,w>g.lastChatAt&&(g.lastChatAt=w)}const p=[...o.values()].sort((n,l)=>l.durationMs-n.durationMs||l.chatCount-n.chatCount);return{charCount:p.length,chatCount:r,userMsgs:i,aiMsgs:c,totalMsgs:i+c,durationMs:u,lastChatAt:m,byCharacter:p}}function gt(){try{const t=G();t.collapsedSections=[...s.collapsedSections],M()}catch{}}function kt(t){try{const e=G();return Array.isArray(e.collapsedRightBlocks)&&e.collapsedRightBlocks.includes(t)}catch{return!1}}function Ma(t){if(!t)return;const e=G();Array.isArray(e.collapsedRightBlocks)||(e.collapsedRightBlocks=[]);const a=e.collapsedRightBlocks.indexOf(t);a!==-1?e.collapsedRightBlocks.splice(a,1):e.collapsedRightBlocks.push(t),M(),N()}function lt(t,e="default"){if(!Array.isArray(t)||t.length<=1||!e||e==="default")return t;const a=new Map,o=r=>(a.has(r.avatarId)||a.set(r.avatarId,Ut(r.avatarId)),a.get(r.avatarId));return[...t].sort((r,i)=>{if(e==="fav"){const c=!!r.meta?.favorite,u=!!i.meta?.favorite;if(c!==u)return c?-1:1}else if(e==="recent"){const c=o(r),u=o(i),m=Math.max(Number(r.meta?.lastUsedAt)||0,c.lastChatAt||0,r.isActive?1:0),p=Math.max(Number(i.meta?.lastUsedAt)||0,u.lastChatAt||0,i.isActive?1:0);if(p!==m)return p-m}else if(e==="duration"){const c=o(r),u=o(i);if(u.durationMs!==c.durationMs)return u.durationMs-c.durationMs;if(u.chatCount!==c.chatCount)return u.chatCount-c.chatCount}else if(e==="chats"){const c=o(r),u=o(i);if(u.chatCount!==c.chatCount)return u.chatCount-c.chatCount;if(u.charCount!==c.charCount)return u.charCount-c.charCount;if(u.durationMs!==c.durationMs)return u.durationMs-c.durationMs}else if(e==="name")return String(r.name||"").localeCompare(String(i.name||""),"zh-CN",{numeric:!0,sensitivity:"base"});return 0})}function ea(t){const e=[...new Set((t.groups||[]).map(a=>It(a)).filter(Boolean))];for(const a of Object.values(t.profiles||{}))for(const o of rt(a))o&&!e.includes(o)&&e.push(o);return e}function Na(t,e){const a=It(t);if(!a)return;const o=G(),r=ea(o),i=at(a);if(i.isSubgroup){const c=[];for(let p=0;p<r.length;p++){const n=at(r[p]);n.isSubgroup&&n.parent===i.parent&&c.push(p)}const u=c.findIndex(p=>r[p]===a);if(u===-1)return;const m=c.map(p=>r[p]);if(e==="top"&&u>0)m.splice(u,1),m.unshift(a);else if(e==="up"&&u>0)[m[u-1],m[u]]=[m[u],m[u-1]];else if(e==="down"&&u<m.length-1)[m[u+1],m[u]]=[m[u],m[u+1]];else return;c.forEach((p,n)=>{r[p]=m[n]}),o.groups=r,N(),M(),U();return}aa(a,e)}function aa(t,e){const a=String(t||"").trim();if(!a)return;const o=G(),r=ea(o),i=[],c=new Map;for(const m of r){const p=at(m).parent;let n=c.get(p);n||(n={key:p,items:[]},c.set(p,n),i.push(n)),n.items.push(m)}const u=i.findIndex(m=>m.key===a);if(u!==-1){if(e==="top"&&u>0){const[m]=i.splice(u,1);i.unshift(m)}else if(e==="up"&&u>0)[i[u-1],i[u]]=[i[u],i[u-1]];else if(e==="down"&&u<i.length-1)[i[u+1],i[u]]=[i[u],i[u+1]];else return;o.groups=i.flatMap(m=>m.items),N(),M(),U()}}const sa=new Set(["","unused","system","assistant","{{user}}","<user>"]);function qe(t){if(t==null||t==="")return 0;if(typeof t=="number"&&Number.isFinite(t)&&t>0)return t<1e11?Math.round(t*1e3):t;const e=String(t).trim();if(!e)return 0;if(/^\d{10,13}$/.test(e)){const c=Number(e);if(Number.isFinite(c)&&c>0)return c<1e11?c*1e3:c}const a=Date.parse(e);if(Number.isFinite(a)&&a>0)return a;const o=e.replace(/(\d)(am|pm)\b/i,"$1 $2");if(o!==e){const c=Date.parse(o);if(Number.isFinite(c)&&c>0)return c}const r=e.match(/(\d{4})[-/](\d{1,2})[-/](\d{1,2})\s*@?\s*(\d{1,2})h\s*(\d{1,2})m(?:\s*(\d{1,2})s)?/i);if(r)return new Date(Number(r[1]),Number(r[2])-1,Number(r[3]),Number(r[4]),Number(r[5]),Number(r[6]||0)).getTime();const i=e.match(/(\d{4})年(\d{1,2})月(\d{1,2})日\s*(\d{1,2}):(\d{1,2})(?::(\d{1,2}))?/);return i?new Date(Number(i[1]),Number(i[2])-1,Number(i[3]),Number(i[4]),Number(i[5]),Number(i[6]||0)).getTime():0}function Me(t){let e=String(t||"").trim();if(!e)return"";e=e.replace(/\\/g,"/");const a=e.lastIndexOf("/");a!==-1&&(e=e.slice(a+1));const o=e.indexOf("?");o!==-1&&(e=e.slice(0,o));const r=e.indexOf("#");return r!==-1&&(e=e.slice(0,r)),e.trim()}function Ua(t){if(!t||typeof t=="boolean")return"";const e=String(t).trim();if(!e)return"";const a=e.toLowerCase();if(a==="false"||a==="true"||a==="null"||a==="undefined"||a==="unused")return"";if(e.includes("?"))try{const i=new URL(e,globalThis.location?.origin&&globalThis.location.origin!=="null"?globalThis.location.origin:"http://127.0.0.1/"),c=i.searchParams.get("file")||i.searchParams.get("avatar")||"";if(c.trim())return Me(c)}catch{}let o=e;try{o=decodeURIComponent(e)}catch{}const r=Me(o);return!r||r.toLowerCase()==="thumbnail"?"":r}function ja(t,e,a,o){const r=Ua(t)||Me(t);if(!r)return"";if(e.has(r))return r;const i=r.toLowerCase();if(a.has(i))return a.get(i);const c=i.replace(/\.(png|webp|jpg|jpeg|gif|avif)$/i,"");return c&&o.has(c)?o.get(c):""}function Ne({charName:t,charAvatar:e,chatId:a,headerObj:o,messages:r,allPersonas:i,fallbackAvatarId:c="",unattributedUserFallbackId:u=""}){if(!t||!a||!Array.isArray(r)||r.length===0)return!1;const m=new Map(i.map(j=>[j.avatarId,j])),p=new Map(i.map(j=>[j.avatarId.toLowerCase(),j.avatarId])),n=new Map;for(const j of i){const V=j.avatarId.toLowerCase().replace(/\.(png|webp|jpg|jpeg|gif|avif)$/i,"");V&&!n.has(V)&&n.set(V,j.avatarId)}const l=j=>ja(j,m,p,n),d=j=>{const V=String(j||"").trim().toLowerCase();if(!V||sa.has(V))return null;let ot=i.filter(st=>st.name.trim().toLowerCase()===V);return ot.length===0&&(ot=i.filter(st=>st.title&&st.title.trim().toLowerCase()===V)),ot.length===0?null:ot.length===1?ot[0].avatarId:(ot.find(st=>st.meta.boundCharacters.some(L=>L.toLowerCase()===t.toLowerCase()))||ot[0]).avatarId},h=l(c),w=l(u),b=o?.chat_metadata||{};let g="";const v=l(b?.luker_last_user_persona?.avatar),f=l(b?.persona||b?.user_avatar||b?.tainted_persona);v?g=v:f?g=f:b?.luker_last_user_persona?.name?g=d(b.luker_last_user_persona.name)||"":o?.user_name&&!sa.has(String(o.user_name).trim().toLowerCase())&&(g=d(o.user_name)||"");const _=[];let $=0,k=0,T=0,E=0;const I=new Map;for(const j of r){if(!j||typeof j!="object"||j.is_system)continue;const V=qe(j.send_date??j.timestamp??j.date);V>0&&(_.push(V),V>E&&(E=V));const ot=qe(j.gen_started??j.extra?.gen_started),st=qe(j.gen_finished??j.extra?.gen_finished);if(ot>0&&st>ot&&st-ot<6e5&&($+=st-ot),j.is_user){k++;let L=l(j.force_avatar)||l(j.extra?.persona||j.persona);!L&&j.name&&(L=d(j.name)||""),L||(L=g||h),L||(String(j.name||"").trim().toLowerCase()==="user"&&m.has("user-default.png")?L="user-default.png":w&&(L=w)),L&&m.has(L)&&I.set(L,(I.get(L)||0)+1)}else T++}if(I.size===0){const j=g||h;j&&m.has(j)&&(k>0||T>0)&&I.set(j,k)}if(I.size===0)return!1;_.sort((j,V)=>j-V);let P=0;if(_.length>=2){for(let j=1;j<_.length;j++){const V=_[j]-_[j-1];V>0&&(P+=V<=10*6e4?V:9e4)}P+=45e3}else(k>0||T>0)&&(P=k*6e4+T*2e4);const q=Math.max(P,$),Y=Math.max(1,[...I.values()].reduce((j,V)=>j+V,0)),X=`${e||t}::${a}`;let H=!1;for(const[j,V]of I.entries()){const ot=I.size===1?1:Math.max(.1,V/Y),st=nt(j),L=st.usageStats.chats[X],O=Math.round(q*ot),K=Math.round(T*ot),W=Math.max(L?.durationMs||0,O),_t=E||L?.lastChatAt||Date.now();(!L||L.userMsgs!==V||L.aiMsgs!==K||W-(L.durationMs||0)>=3e4||L.charName!==t)&&(H=!0),st.usageStats.chats[X]={charName:t,charAvatar:e||"",chatId:a,userMsgs:V,aiMsgs:K,durationMs:W,lastChatAt:_t}}return H}function ra(t){if(Array.isArray(t))return t;if(t&&typeof t=="object"){if(Array.isArray(t.messages))return t.messages;if(Array.isArray(t.chat))return t.chat}return[]}function Ft(){try{const t=z(),e=Array.isArray(t.chat)?t.chat:[];if(e.length===0)return;let a="",o="",r="";if(t.groupId){const p=(Array.isArray(t.groups)?t.groups:[]).find(l=>String(l?.id)===String(t.groupId));if(!p)return;const n=String(p.name||p.id||"").trim();if(!n)return;a=`${n} (群聊)`,o=String(p.avatar_url||`group:${p.id}`).trim(),r=String(p.chat_id||t.chatId||(typeof t.getCurrentChatId=="function"?t.getCurrentChatId():"")||"").replace(/\.jsonl$/i,"").trim()}else{const p=Lt();if(!p?.name)return;const n=(Array.isArray(t.characters)?t.characters:[])[p.index];a=p.name,o=p.avatar,r=String(t.chatId||n?.chat||(typeof t.getCurrentChatId=="function"?t.getCurrentChatId():"")||"").replace(/\.jsonl$/i,"").trim()}if(!r)return;const i=Z();if(i.length===0)return;const c=pt(),u=t.powerUserSettings||globalThis.power_user||{},m=c||u.default_persona||i[0]?.avatarId||"";Ne({charName:a,charAvatar:o,chatId:r,headerObj:{user_name:t.name1,chat_metadata:t.chatMetadata||globalThis.chat_metadata||{}},messages:e,allPersonas:i,fallbackAvatarId:c,unattributedUserFallbackId:m})&&(N(),M())}catch(t){console.warn(`[${J}] 记录当前聊天统计跳过:`,t)}}async function oa({silent:t=!1}={}){if(!s.isScanningHistory){s.isScanningHistory=!0,t||(s.scanProgressText="准备扫描…",N(),U());try{await ft();const e=z(),a=typeof e.getRequestHeaders=="function"?e.getRequestHeaders():{"Content-Type":"application/json"};let o=Array.isArray(e.characters)?e.characters:[];if(o.length>0)s.cachedHostCharacters=o;else try{const l=await fetch("/api/characters/all",{method:"POST",headers:a,body:JSON.stringify({})});if(l.ok){const d=await l.json();Array.isArray(d)&&d.length>0&&(o=d,s.cachedHostCharacters=d)}}catch{}const r=Array.isArray(e.groups)?e.groups:[],i=Z(),c=e.powerUserSettings||globalThis.power_user||{},u=pt(),m=c.default_persona||u||(i.length===1?i[0].avatarId:"");let p=0,n=0;for(let l=0;l<o.length;l++){const d=o[l],h=String(d?.name||"").trim(),w=String(d?.avatar||"").trim();if(!h||!w)continue;t||(s.scanProgressText=`扫描中 (${l+1}/${o.length})：${h}`,Ct({forceRight:!0}));let b=[];try{const _=await fetch("/api/characters/chats",{method:"POST",headers:a,body:JSON.stringify({avatar_url:w,ch_name:h,metadata:!0})});if(_.ok){const $=await _.json();b=Array.isArray($)?$:Object.values($||{})}}catch{}if(!Array.isArray(b)||b.length===0)continue;let g=!1;const v=i.filter(_=>_.meta.boundCharacters.some($=>$.toLowerCase()===h.toLowerCase())),f=v.length===1?v[0].avatarId:"";for(const _ of b){const $=String(_?.file_name||_?.file_id||"").trim();if(!$)continue;const k=$.replace(/\.jsonl$/i,"");try{const T=await fetch("/api/chats/get",{method:"POST",headers:a,body:JSON.stringify({ch_name:h,file_name:k,avatar_url:w,allow_not_found:!0})});if(!T.ok)continue;const E=ra(await T.json());if(!Array.isArray(E)||E.length===0)continue;const I=E[0],P=I&&typeof I=="object"&&!Object.hasOwn(I,"mes")&&(Object.hasOwn(I,"user_name")||Object.hasOwn(I,"chat_metadata")),q=P?{...I,chat_metadata:{..._?.chat_metadata||{},...I.chat_metadata||{}}}:{chat_metadata:_?.chat_metadata||{}},Y=P?E.slice(1):E;if(Y.length===0)continue;Ne({charName:h,charAvatar:w,chatId:k,headerObj:q,messages:Y,allPersonas:i,fallbackAvatarId:f,unattributedUserFallbackId:f||m})&&(n++,g=!0)}catch{}}g&&p++}for(let l=0;l<r.length;l++){const d=r[l],h=String(d?.name||d?.id||"").trim();if(!h)continue;const w=`${h} (群聊)`,b=String(d?.avatar_url||`group:${d.id}`).trim(),g=new Set;if(d?.chat_id&&g.add(String(d.chat_id).replace(/\.jsonl$/i,"").trim()),Array.isArray(d?.chats))for(const $ of d.chats){const k=String($||"").replace(/\.jsonl$/i,"").trim();k&&g.add(k)}if(g.size===0)continue;const v=i.filter($=>$.meta.boundCharacters.some(k=>k.toLowerCase()===h.toLowerCase())),f=v.length===1?v[0].avatarId:"";let _=!1;for(const $ of g)try{const k=await fetch("/api/chats/group/get",{method:"POST",headers:a,body:JSON.stringify({id:$,allow_not_found:!0})});if(!k.ok)continue;const T=ra(await k.json());if(!Array.isArray(T)||T.length===0)continue;const E=T[0],I=E&&typeof E=="object"&&!Object.hasOwn(E,"mes")&&(Object.hasOwn(E,"user_name")||Object.hasOwn(E,"chat_metadata")),P=I?E:{chat_metadata:{}},q=I?T.slice(1):T;if(q.length===0)continue;Ne({charName:w,charAvatar:b,chatId:$,headerObj:P,messages:q,allPersonas:i,fallbackAvatarId:f,unattributedUserFallbackId:f||m})&&(n++,_=!0)}catch{}_&&p++}if(Ft(),o.length>0||r.length>0){const l=G();l._autoScannedStatsVersion=2}M(),t||globalThis.toastr?.success?.(`历史统计回溯完成：共扫描识别 ${p} 个角色/群聊、${n} 个聊天档`)}catch(e){console.error(`[${J}] 历史聊天扫描异常:`,e),t||globalThis.toastr?.error?.(`扫描出错：${e.message}`)}finally{s.isScanningHistory=!1,s.scanProgressText="",N(),U()}}}function re(t=500){if(!(s.isScanningHistory||s.hasCompletedAutoStatsScan)){if(G()._autoScannedStatsVersion===2){s.hasCompletedAutoStatsScan=!0;return}s.autoStatsScanTimerId||(s.autoStatsScanTimerId=setTimeout(async()=>{if(s.autoStatsScanTimerId=null,!(s.isScanningHistory||s.hasCompletedAutoStatsScan))try{s.hasCompletedAutoStatsScan=!0,await oa({silent:!0})}catch{}},t))}}function oe(){try{const t=z(),e=Array.isArray(t.characters)&&t.characters.length>0?t.characters:s.cachedHostCharacters,a=t.characterId!==void 0&&t.characterId!==null?Number(t.characterId):-1,o=r=>r?typeof t.getThumbnailUrl=="function"?t.getThumbnailUrl("avatar",r):`/characters/${encodeURIComponent(r)}`:"";return e.map((r,i)=>({index:i,name:String(r?.name||"").trim(),avatar:String(r?.avatar||"").trim(),avatarUrl:o(r?.avatar),isCurrent:i===a&&Array.isArray(t.characters)&&t.characters.length>0})).filter(r=>r.name)}catch{return[]}}function Lt(){return oe().find(t=>t.isCurrent)||null}function Ue(){const t=new Set;try{const a=z();if(typeof a.getWorldInfoNames=="function")for(const o of a.getWorldInfoNames())typeof o=="string"&&o.trim()&&t.add(o.trim())}catch{}if(Array.isArray(s.hostWorldInfoModule?.world_names))for(const a of s.hostWorldInfoModule.world_names)typeof a=="string"&&a.trim()&&t.add(a.trim());if(Array.isArray(globalThis.world_names))for(const a of globalThis.world_names)typeof a=="string"&&a.trim()&&t.add(a.trim());const e=["#world_editor_select option","#persona_description_lorebook option","#character_world option"];for(const a of e)document.querySelectorAll(a).forEach(o=>{const r=(o.textContent||"").trim(),i=(o.value||"").trim();r&&!r.startsWith("---")&&!r.startsWith("Select")&&!r.includes("None")&&!r.includes("无")&&i!==""&&t.add(r)});return[...t].sort((a,o)=>a.localeCompare(o,"zh-CN"))}function pt(){if(typeof s.hostPersonasModule?.user_avatar=="string"&&s.hostPersonasModule.user_avatar.trim())return s.hostPersonasModule.user_avatar.trim();if(typeof globalThis.user_avatar=="string"&&globalThis.user_avatar.trim())return globalThis.user_avatar.trim();const t=document.querySelector("#user_avatar_block .avatar-container.selected[data-avatar-id]");if(t)return t.getAttribute("data-avatar-id")||"";try{const e=z(),a=e.powerUserSettings||globalThis.power_user;if(a?.chat_metadata?.persona)return a.chat_metadata.persona;if(e.chatMetadata?.persona)return e.chatMetadata.persona;if(a?.personas&&typeof a.personas=="object"){const o=Object.entries(a.personas),r=o.find(([c,u])=>{const m=a.persona_descriptions?.[c]?.description??"";return u===e.name1&&m===(a.persona_description??"")});if(r)return r[0];const i=o.find(([c,u])=>u===e.name1);if(i)return i[0]}if(a?.default_persona)return a.default_persona}catch{}return""}function Oa(){if(!s.personaThumbnailUnsupported)try{const t=document.querySelector("#user_avatar_block .avatar-container[data-avatar-id] img[src]")?.getAttribute("src")||"";t&&t.includes("User Avatars/")&&!t.includes("thumbnail")&&(s.personaThumbnailUnsupported=!0)}catch{}}function jt(t){const e=String(t||"").trim();if(!e)return"img/ai4.png";const a=s.avatarCacheBust.get(e);return`User Avatars/${encodeURIComponent(e)}${a?`?t=${a}`:""}`}function na(t){const e=String(t||"").trim();if(!e||e==="none")return"";const a=e.match(/url\((['"]?)(.*?)\1\)/i)?.[2]?.trim()||"";return ut(a)?"":a}function ut(t){const e=String(t||"").trim();return!!(!e||e.includes("R0lGODlhAQAB")||e.includes("R0lGODdhAQAB")||e.includes("iVBORw0KGgoAAAANSUhEUgAAAAEAAAAB")||e.startsWith("data:image/")&&e.length<240||e==="about:blank")}function je(t){if(!t||typeof t.getAttribute!="function")return"";for(const e of["data-src","data-lazy-src","data-original","data-url","data-echo","data- lazy"]){const a=String(t.getAttribute(e)||"").trim();if(a&&!ut(a))return a}return""}function ia(t){if(typeof t!="string")return!1;const e=t.trim();return!e||e.length>2e6||ut(e)?!1:e.startsWith("https://")||e.startsWith("http://")||e.startsWith("data:image/")||e.startsWith("blob:")||e.startsWith("/user/images/")||e.startsWith("user/images/")||e.startsWith("/assets/")||e.startsWith("assets/")?!0:/\.(png|webp|jpg|jpeg|gif|avif|svg)(\?.*)?$/i.test(e)}function Ot(t,e){const a=String(t||"").trim();if(!a||ut(a)||a.endsWith("img/ai4.png")||a==="img/ai4.png")return!1;if(a.startsWith("blob:")||a.startsWith("data:image/"))return!0;const o=String(e||"").trim(),r=encodeURIComponent(o);try{const i=new URL(a,globalThis.location?.href||"http://127.0.0.1/");if(!(!globalThis.location?.origin||globalThis.location.origin==="null"||i.origin===globalThis.location.origin))return!0;const c=i.pathname||"";if(c.endsWith("/thumbnail")&&i.searchParams.get("type")==="persona"){const u=i.searchParams.get("file")||"";return!!(o&&u&&u!==o)}return c.includes("/User%20Avatars/")||c.includes("/User Avatars/")?!!(o&&!c.endsWith(`/${r}`)&&!c.endsWith(`/${o}`)):!0}catch{return!a.includes("thumbnail?type=persona")&&!a.includes(`User Avatars/${r}`)&&!a.includes(`User Avatars/${o}`)}}function Ra(t){const e=String(t||"").trim();return!e||e.startsWith("blob:")||ut(e)?!1:e.startsWith("data:image/")?e.length<=48e3:!0}function Da(){s.avatarCacheSaveTimer&&clearTimeout(s.avatarCacheSaveTimer),s.avatarCacheSaveTimer=setTimeout(()=>{s.avatarCacheSaveTimer=null,M()},1500)}function Gt(t,e){const a=String(t||"").trim(),o=String(e||"").trim();if(!a||!o||ut(o))return!1;const r=s.resolvedExternalAvatars.get(a);s.resolvedExternalAvatars.set(a,o),s.whitePlaceholderIds.delete(a);try{const i=G();Ra(o)&&i.avatarUrlCache[a]!==o&&(i.avatarUrlCache[a]=o,Da())}catch{}if(r!==o){try{const i=globalThis.CSS?.escape?globalThis.CSS.escape(a):a.replaceAll('"','\\"');document.querySelectorAll(`#st_pw_inline_left_panel img[data-avatar-id="${i}"], #stm_pw_wardrobe_modal img[data-avatar-id="${i}"], #st_pw_native_persona_helper img[data-avatar-id="${i}"]`).forEach(c=>{c.getAttribute("src")!==o&&(c.dataset.triedExt="1",c.classList.remove("st-pw-placeholder-pending"),c.setAttribute("src",o))})}catch{}return!0}return!1}function ne(){let t=0;try{const e=z(),a=e.powerUserSettings||globalThis.power_user||{},o=a.personas&&typeof a.personas=="object"?a.personas:{},r=a.persona_descriptions&&typeof a.persona_descriptions=="object"?a.persona_descriptions:{},i=new Set([...Object.keys(o),...Object.keys(r),...s.diskAvatarSet instanceof Set?[...s.diskAvatarSet]:[]]);if(i.size===0)return 0;const c=p=>{if(ia(p))return p.trim();if(p&&typeof p=="object"&&!Array.isArray(p)){for(const n of["avatarUrl","avatar_url","cloudAvatar","cloud_avatar","customAvatar","custom_avatar","url","src","image","img","icon"])if(ia(p[n]))return p[n].trim()}return""};for(const p of i){const n=r[p];if(!n||typeof n!="object")continue;const l=c(n);l&&Ot(l,p)&&Gt(p,l)&&t++}const u=(p,n=0)=>{if(!p||typeof p!="object"||n>3)return;if(Array.isArray(p)){if(p.length>2e3)return;for(const d of p){if(!d||typeof d!="object")continue;const h=String(d.avatarId||d.avatar||d.id||d.key||d.file||"").trim();if(h&&i.has(h)){const w=c(d);w&&Ot(w,h)&&Gt(h,w)&&t++}}return}const l=Object.entries(p);if(!(l.length>3e3))for(const[d,h]of l){if(i.has(d)){const w=c(h);if(w&&Ot(w,d)){Gt(d,w)&&t++;continue}}h&&typeof h=="object"&&u(h,n+1)}},m=e.extensionSettings||{};for(const[p,n]of Object.entries(m))p===J||!n||typeof n!="object"||u(n,0);if(typeof globalThis.localStorage<"u")for(let p=0;p<globalThis.localStorage.length;p++){const n=globalThis.localStorage.key(p)||"";if(!/avatar|persona|tuchuang|cloud|img|pic|图床|头像|人设/i.test(n)||n.includes(J))continue;const l=globalThis.localStorage.getItem(n)||"";if(!(!l||l.length>2e6||l[0]!=="{"&&l[0]!=="["))try{u(JSON.parse(l),0)}catch{}}}catch{}return t}function la(t){try{if(!(t instanceof HTMLImageElement)||!t.complete)return!1;const e=t.naturalWidth||0,a=t.naturalHeight||0;if(e===0||a===0)return!1;if(e<=4&&a<=4)return!0;if(!s._probeCanvas&&typeof document.createElement=="function"){const d=document.createElement("canvas");typeof d.getContext=="function"&&(d.width=6,d.height=6,s._probeCanvas=d)}const o=s._probeCanvas?.getContext?.("2d",{willReadFrequently:!0});if(!o)return!1;o.clearRect(0,0,6,6),o.drawImage(t,0,0,6,6);const r=o.getImageData(0,0,6,6).data;let i=255,c=0,u=255,m=0,p=255,n=0,l=255;for(let d=0;d<r.length;d+=4){const h=r[d],w=r[d+1],b=r[d+2],g=r[d+3];h<i&&(i=h),h>c&&(c=h),w<u&&(u=w),w>m&&(m=w),b<p&&(p=b),b>n&&(n=b),g<l&&(l=g)}return l===0&&c===0&&m===0&&n===0||l>=240&&i>=235&&u>=235&&p>=235&&c-i<=6&&m-u<=6&&n-p<=6}catch{return!1}}function ie(){let t=0;try{const e=document.querySelector("#user_avatar_block");if(!e)return 0;e.querySelectorAll(".avatar-container[data-avatar-id]").forEach(a=>{const o=a.getAttribute("data-avatar-id")?.trim();if(!o)return;const r=a.querySelector(".avatar"),i=a.querySelectorAll("img");for(const c of i){const u=je(c),m=[u,c.getAttribute("src"),c.currentSrc];for(const n of m){const l=String(n||"").trim();if(!(!l||ut(l))&&Ot(l,o)){Gt(o,l)&&t++;return}}const p=String(u||c.currentSrc||c.getAttribute("src")||"").trim();if(p&&!ut(p)&&s.whitePlaceholderIds.has(o)&&(u||c.complete&&c.naturalWidth>4&&!la(c))){s.whitePlaceholderIds.delete(o),s.avatarCacheBust.set(o,Date.now()),Gt(o,`${p}${p.includes("?")?"&":"?"}t=${Date.now()}`),t++;return}}for(const c of[r,a]){if(!c)continue;const u=na(c.style?.backgroundImage);if(u&&Ot(u,o)){Gt(o,u)&&t++;return}}})}catch{}return t}function ge(t){t&&(t.classList?.remove?.("st-pw-left-taken","st-pw-harvesting-col"),Array.from(t.children||[]).forEach(e=>{!e||!e.style||e.dataset?.stPwHiddenNative==="1"&&(delete e.dataset.stPwHiddenNative,e.style.removeProperty?.("display"),e.style.removeProperty?.("position"),e.style.removeProperty?.("left"),e.style.removeProperty?.("top"),e.style.removeProperty?.("width"),e.style.removeProperty?.("height"),e.style.removeProperty?.("overflow"),e.style.removeProperty?.("opacity"),e.style.removeProperty?.("pointer-events"),e.style.removeProperty?.("clip-path"),e.style.removeProperty?.("z-index"))}))}function Oe(t){if(t){if(!G().enhanceNativePersonaPanel||s.useRawNativeLeftList){ge(t);return}t.classList?.add?.("st-pw-left-taken"),s.isHarvestingAvatars?t.classList?.add?.("st-pw-harvesting-col"):t.classList?.remove?.("st-pw-harvesting-col"),Array.from(t.children||[]).forEach(e=>{!e||!e.style||e.id==="st_pw_inline_left_panel"||e.id==="form_upload_avatar"||(e.dataset&&(e.dataset.stPwHiddenNative="1"),s.isHarvestingAvatars&&e.id==="user_avatar_block"?(e.style.removeProperty?.("display"),e.style.setProperty?.("position","fixed","important"),e.style.setProperty?.("left","0","important"),e.style.setProperty?.("top","0","important"),e.style.setProperty?.("width","1px","important"),e.style.setProperty?.("height","1px","important"),e.style.setProperty?.("overflow","hidden","important"),e.style.setProperty?.("opacity","0.0001","important"),e.style.setProperty?.("pointer-events","none","important"),e.style.setProperty?.("clip-path","inset(50%)","important"),e.style.setProperty?.("z-index","-9999","important")):e.style.setProperty?.("display","none","important"))})}}async function Re({manual:t=!1}={}){if(ne(),ie(),s.isHarvestingAvatars||!t&&s.hasCompletedFullHarvestThisSession&&s.whitePlaceholderIds.size===0)return;s.isHarvestingAvatars=!0,s.hasCompletedFullHarvestThisSession=!0;const e=s.resolvedExternalAvatars.size,a=document.querySelector("#PersonaManagement"),o=document.querySelector("#PersonaManagement .persona_management_left_column"),r=!!(a&&a.classList.contains("closedDrawer"));r&&a.classList.add("st-pw-harvesting-drawer"),Oe(o);try{await yt();const i=z().accountStorage||globalThis.localStorage,c="Personas_PerPage",u=i?.getItem?.(c)??null;if(!s.useRawNativeLeftList&&typeof s.hostPersonasModule?.getUserAvatars=="function")try{i?.setItem?.(c,"1000"),await s.hostPersonasModule.getUserAvatars(!0,pt())}catch(m){console.warn(`[${J}] 唤醒原生 getUserAvatars 采集跳过:`,m)}finally{u!=null?i?.setItem?.(c,String(u)):i?.removeItem?.(c)}for(const m of[120,450,1100,2400])await new Promise(p=>setTimeout(p,m)),ne(),ie()}finally{r&&a&&a.classList.remove("st-pw-harvesting-drawer"),s.isHarvestingAvatars=!1,Oe(o)}if(t){const i=Math.max(0,s.resolvedExternalAvatars.size-e);N(),U(),globalThis.toastr?.success?.(i>0?`已同步捕获 ${i} 个云端/美化头像（共缓存 ${s.resolvedExternalAvatars.size} 个）`:"已同步刷新人设与头像列表")}}function De(t=220){s.isHarvestingAvatars||s.hasCompletedFullHarvestThisSession||s.harvestTimerId||(s.harvestTimerId=setTimeout(()=>{s.harvestTimerId=null,Re({manual:!1})},t))}function Fa(){if(typeof MutationObserver>"u")return;const t=document.querySelector("#PersonaManagement");if(!t)return;let e=null;const a=()=>{e&&clearTimeout(e),e=setTimeout(()=>{e=null,ie()>0&&!s.hasCompletedFullHarvestThisSession&&De(180)},80)},o=new MutationObserver(r=>{let i=!1,c=!1;const u=document.querySelector("#user_avatar_block");for(const m of r)m.target===t&&m.attributeName==="class"?t.classList.contains("openDrawer")&&(i=!0):u&&(m.target===u||u.contains(m.target))&&(c=!0);i?(Ct(),a()):c&&a()});o.observe(t,{attributes:!0,attributeFilter:["class","src","style","data-src","data-lazy-src"],childList:!0,subtree:!0}),s.disposers.push(()=>{e&&clearTimeout(e),o.disconnect()})}function we(t){const e=String(t||"").trim();if(!e)return"img/ai4.png";Oa();const a=s.avatarCacheBust.get(e);if(!a){const o=s.resolvedExternalAvatars.get(e);if(o&&!ut(o))return o;try{const r=globalThis.CSS?.escape?globalThis.CSS.escape(e):e.replaceAll('"','\\"'),i=document.querySelector(`#user_avatar_block .avatar-container[data-avatar-id="${r}"]`);if(i){const c=i.querySelector("img"),u=je(c);if(u)return Ot(u,e)&&s.resolvedExternalAvatars.set(e,u),u;const m=c?.getAttribute("src")?.trim()||"";if(m&&!ut(m))return Ot(m,e)&&s.resolvedExternalAvatars.set(e,m),m;const p=na(i.querySelector(".avatar")?.style?.backgroundImage||i.style?.backgroundImage);if(p&&Ot(p,e))return s.resolvedExternalAvatars.set(e,p),p}}catch{}try{const r=G().avatarUrlCache?.[e];if(r&&!ut(r))return r}catch{}}if(!s.personaThumbnailUnsupported)try{const o=z();if(typeof o.getThumbnailUrl=="function"){const r=o.getThumbnailUrl("persona",e);return a?`${r}${r.includes("?")?"&":"?"}t=${a}`:r}}catch{}return jt(e)}function Rt(t){!t||t.dataset.avatarErrBound==="1"||(t.dataset.avatarErrBound="1",t.addEventListener("load",e=>{const a=e.target;if(!(a instanceof HTMLImageElement))return;const o=a.getAttribute("data-avatar-id");if(!o)return;const r=a.getAttribute("src")||"";if(r.endsWith("img/ai4.png")){a.classList.remove("st-pw-placeholder-pending");return}if(ut(r)){const i=je(a)||a.getAttribute("data-real-src")||"";if(i&&!ut(i)&&!a.dataset.restoredRealSrc){a.dataset.restoredRealSrc="1",a.classList.remove("b-lazy","lazyload"),a.classList.add("b-loaded","loaded"),a.setAttribute("data-loaded","true"),a.setAttribute("src",i);return}}if(la(a)){const i=s.resolvedExternalAvatars.get(o)||G().avatarUrlCache?.[o]||"";if(i&&i!==r&&!a.dataset.triedExt){a.dataset.triedExt="1",a.setAttribute("src",i);return}const c=a.getAttribute("data-fallback-src")||jt(o);if(!a.dataset.triedDirect&&r!==c&&r.includes("thumbnail")){a.dataset.triedDirect="1",a.setAttribute("src",c);return}a.classList.add("st-pw-placeholder-pending"),s.whitePlaceholderIds.add(o),De(150)}else a.classList.remove("st-pw-placeholder-pending"),s.whitePlaceholderIds.delete(o)},!0),t.addEventListener("error",e=>{const a=e.target;if(!(a instanceof HTMLImageElement))return;const o=a.getAttribute("data-avatar-id");if(!o)return;const r=a.getAttribute("src")||"",i=a.getAttribute("data-fallback-src")||jt(o);try{const c=G();c.avatarUrlCache?.[o]===r&&(delete c.avatarUrlCache[o],s.resolvedExternalAvatars.delete(o),s.hasCompletedFullHarvestThisSession=!1,De(250))}catch{}if(!a.dataset.triedDirect&&r!==i){a.dataset.triedDirect="1",r.includes("thumbnail")&&r.includes("persona")&&(s.personaThumbnailUnsupported=!0,document.querySelectorAll("img[data-avatar-id][data-fallback-src]").forEach(c=>{const u=c.getAttribute("src")||"",m=c.getAttribute("data-fallback-src")||"";c!==a&&!c.dataset.triedDirect&&m&&u.includes("thumbnail")&&u.includes("persona")&&(c.dataset.triedDirect="1",c.setAttribute("src",m))})),a.setAttribute("src",i);return}a.dataset.triedDefault||(a.dataset.triedDefault="1",a.classList.remove("st-pw-placeholder-pending"),a.setAttribute("src","img/ai4.png"))},!0))}async function Fe({targetAvatarId:t=""}={}){if(t){const a=document.querySelector("#avatar_upload_overwrite"),o=document.querySelector("#avatar_upload_file");if(a&&o){a.value=t,o.click();return}pt()!==t&&await de(t,{allowChatAutoLock:!1});const r=document.querySelector("#persona_set_image_button");if(r){r.click();return}return}const e=document.querySelector("#user_avatar_block .avatar_upload");if(e)e.click();else{const a=document.querySelector("#avatar_upload_overwrite");a&&(a.value=""),document.querySelector("#avatar_upload_file")?.click()}}function le(t){if(!t||typeof t!="object")return[];if(typeof s.hostPersonasModule?.getDedicatedPersonaEntriesFromCharacter=="function")try{const a=s.hostPersonasModule.getDedicatedPersonaEntriesFromCharacter(t);if(Array.isArray(a))return a}catch{}const e=t?.data?.extensions?.luker?.dedicated_personas;if(Array.isArray(e))return e;if(typeof t?.json_data=="string"&&t.json_data.trim())try{const a=JSON.parse(t.json_data)?.data?.extensions?.luker?.dedicated_personas;if(Array.isArray(a))return a}catch{}return[]}function Z(){let t=null;try{t=z()}catch{}const e=t?.powerUserSettings||globalThis.power_user||{},a=e.personas&&typeof e.personas=="object"?e.personas:{},o=e.persona_descriptions&&typeof e.persona_descriptions=="object"?e.persona_descriptions:{},r=Array.isArray(t?.characters)&&t.characters.length>0?t.characters:s.cachedHostCharacters,i=oe(),c=new Map(i.map(v=>[v.avatar,v])),u=new Map(i.map(v=>[v.name.toLowerCase(),v])),m=Array.isArray(t?.groups)?t.groups:[],p=new Map(m.map(v=>[String(v.id),String(v.name||v.id)])),n=pt(),l=new Map,d=s.diskAvatarFetched&&s.diskAvatarSet instanceof Set&&s.diskAvatarSet.size>0;let h=0,w=0;for(const[v,f]of Object.entries(a)){const _=String(v||"").trim();if(!_)continue;const $=_===n;if(d&&!s.diskAvatarSet.has(_)&&!$){h++;continue}const k=o[_]||{},T=String(k.lorebook||$&&e.persona_description_lorebook||""),E=Array.isArray(k.connections)?k.connections:[];l.set(_,{avatarId:_,name:String(f||_),description:String(k.description??($?e.persona_description??"":"")),lorebook:T,position:k.position,depth:k.depth,role:k.role,title:String(k.title??""),connections:E,lukerDedicatedChars:[],isLukerCharacterOnly:!1,avatarUrl:we(_),isActive:$})}const b=(v,f,_)=>{if(l.has(v))return l.get(v);const $=String(f||"").trim().toLowerCase(),k=String(_||"").trim();if(!$)return null;for(const T of l.values())if(T.name.trim().toLowerCase()===$&&T.description.trim()===k)return T;for(const T of l.values())if(T.name.trim().toLowerCase()===$&&(!k||!T.description.trim()))return T;return null};for(const v of r){const f=String(v?.name||"").trim(),_=String(v?.avatar||"").trim();if(!f)continue;const $=le(v);for(const k of $){const T=String(k?.avatar||"").trim(),E=String(k?.name||T).trim();if(!T&&!E)continue;const I=String(k?.description??""),P=!!(T&&T===n),q=b(T,E,I);if(q)q.avatarId!==T&&w++,q.lukerDedicatedChars.includes(f)||q.lukerDedicatedChars.push(f),!q.description&&I&&(q.description=I),!q.lorebook&&k.lorebook&&(q.lorebook=String(k.lorebook)),P&&(q.isActive=!0);else{const Y=T||`luker_dedicated__${f}__${E}.png`;if(d&&T&&!s.diskAvatarSet.has(T)&&!I.trim()&&!P){h++;continue}l.set(Y,{avatarId:Y,name:E||Y,description:String(I||(P?e.persona_description??"":"")),lorebook:String(k.lorebook||P&&e.persona_description_lorebook||""),position:k.position,depth:k.depth,role:k.role,title:String(k.title??""),connections:[],lukerDedicatedChars:[f],lukerCharacterAvatars:_?[_]:[],isLukerCharacterOnly:!0,avatarUrl:we(Y),isActive:P})}}}if(s.lastExcludedOrphanCount=h,s.lastMergedDuplicateCount=w,document.querySelectorAll("#user_avatar_block .avatar-container[data-avatar-id]").forEach(v=>{const f=v.getAttribute("data-avatar-id");if(!f)return;const _=v.querySelector(".ch_name")?.textContent?.trim()||v.getAttribute("title")||f,$=v.querySelector(".ch_description")?.textContent?.trim()||"",k=we(f),T=v.classList.contains("selected")||f===n,E=o[f]||{};if(!l.has(f))l.set(f,{avatarId:f,name:_,description:String(E.description??$),lorebook:String(E.lorebook??""),title:String(E.title??""),connections:Array.isArray(E.connections)?E.connections:[],lukerDedicatedChars:[],isLukerCharacterOnly:!1,avatarUrl:k,isActive:T});else{const I=l.get(f);T&&(I.isActive=!0),k&&(I.avatarUrl=k)}}),!(typeof s.hostPersonasModule?.getDedicatedPersonaEntriesFromCharacter=="function"||typeof s.hostPersonasModule?.setCharacterDedicatedPersonaEntries=="function")&&d){for(const v of s.diskAvatarSet)if(!l.has(v)){const f=o[v]||{},_=v==="user-default.png"||v===n&&t?.name1?String(t?.name1||"User"):v.replace(/\.(png|webp|jpg|jpeg|gif)$/i,"");l.set(v,{avatarId:v,name:String(a[v]||_),description:String(f.description??(v===n?e.persona_description??"":"")),lorebook:String(f.lorebook??(v===n?e.persona_description_lorebook??"":"")),title:String(f.title??""),connections:Array.isArray(f.connections)?f.connections:[],lukerDedicatedChars:[],isLukerCharacterOnly:!1,avatarUrl:we(v),isActive:v===n})}}const g=[...l.values()];for(const v of g){const f=nt(v.avatarId),_=new Set(f.boundCharacters.filter(Boolean));for(const $ of v.lukerDedicatedChars||[])$&&_.add($);for(const $ of v.connections)if($?.id){if($.type==="character"){const k=c.get($.id)?.name||String($.id).replace(/\.(png|webp|jpg|jpeg)$/i,"");k&&_.add(k)}else if($.type==="group"){const k=p.get(String($.id));k&&_.add(k)}}f.boundCharacters=[..._],v.meta=f,v.resolvedChars=f.boundCharacters.map($=>{const k=u.get($.toLowerCase());return{name:$,avatar:k?.avatar||"",avatarUrl:k?.avatarUrl||"",isCurrent:!!k?.isCurrent}})}return g}function He(t){return It(String(t||"").replaceAll("/","·"))}function ve(t){const e=new Map;for(const a of t||[]){const o=He(a?.name);if(!o)continue;const r=o.toLowerCase();e.has(r)||e.set(r,{name:o,keyLower:r,members:[]}),e.get(r).members.push(a)}return[...e.values()].filter(a=>a.members.length>=2).sort((a,o)=>o.members.length!==a.members.length?o.members.length-a.members.length:a.name.localeCompare(o.name,"zh-CN"))}function Ha(t){const e=G(),a=Array.isArray(t)?t:Z(),o=ve(a);if(o.length===0)return{groupCount:0,memberCount:0};const r=[...new Set(e.groups.filter(Boolean))];let i=0,c=0;for(const u of o){const m=r.find(n=>{const l=at(n);return n.toLowerCase()===u.keyLower||l.isSubgroup&&l.child.toLowerCase()===u.keyLower})||u.name;e.groups.includes(m)||e.groups.push(m),Array.isArray(e.excludedAutoSameNames)&&(e.excludedAutoSameNames=e.excludedAutoSameNames.filter(n=>String(n||"").trim().toLowerCase()!==u.keyLower));for(const n of u.members)zt(nt(n.avatarId),m),c++;s.collapsedSections.delete(`group:${m}`);const p=at(m);p.isSubgroup&&s.collapsedSections.delete(`gparent:${p.parent}`),i++}return gt(),N(),M(),{groupCount:i,memberCount:c}}function Vt(t){const e=G(),a=oe(),o=new Map(a.map(w=>[w.name.toLowerCase(),w])),r=Lt(),i=new Map;for(const w of t)for(const b of w.meta.boundCharacters){const g=String(b||"").trim();if(!g)continue;const v=g.toLowerCase();if(!i.has(v)){const f=o.get(v);i.set(v,{id:`char:${g}`,type:"character",name:f?.name||g,avatarUrl:f?.avatarUrl||"",isCurrentChar:!!(r&&r.name.toLowerCase()===v),members:[]})}i.get(v).members.push(w)}const c=[...i.values()].sort((w,b)=>w.isCurrentChar!==b.isCurrentChar?w.isCurrentChar?-1:1:b.members.length!==w.members.length?b.members.length-w.members.length:w.name.localeCompare(b.name,"zh-CN")),u=new Set(e.groups.filter(Boolean));for(const w of t)for(const b of rt(w.meta))u.add(b);const m=ve(t),p=new Map,n=new Map;if(e.autoGroupSameName&&m.length>0){const w=new Set((e.excludedAutoSameNames||[]).map(g=>String(g||"").trim().toLowerCase())),b=[...u];for(const g of m){const v=b.find(f=>{const _=at(f);return f.toLowerCase()===g.keyLower||_.isSubgroup&&_.child.toLowerCase()===g.keyLower});v?(p.set(g.keyLower,v),n.set(v,{bucket:g,isAutoOnly:!1})):w.has(g.keyLower)||(u.add(g.name),p.set(g.keyLower,g.name),n.set(g.name,{bucket:g,isAutoOnly:!0}))}}const l=new Set,d=[...u].map(w=>{const b=n.get(w)||null,g=t.filter(f=>{if(Te(f.meta,w))return!0;if(e.autoGroupSameName){const _=He(f.name).toLowerCase();if(_&&p.get(_)===w)return!0}return!1});for(const f of g)l.add(f.avatarId);const v=g.find(f=>f.isActive)||g[0]||null;return{id:`group:${w}`,type:"group",name:w,isSameNameGroup:!!b,isAutoSameNameOnly:!!b?.isAutoOnly,repAvatarUrl:b&&v?v.avatarUrl:"",members:g}}),h=t.filter(w=>w.meta.boundCharacters.length===0&&!l.has(w.avatarId));return{characterGroups:c,customGroups:d,ungroupedMembers:h,sameNameBuckets:m}}async function Et(t,e,{skipRefresh:a=!1}={}){const o=String(e||"").trim();if(!t||!o)return;const r=nt(t);r.boundCharacters.some(i=>i.toLowerCase()===o.toLowerCase())||r.boundCharacters.push(o);try{const i=z(),c=Array.isArray(i.characters)&&i.characters.length>0?i.characters:s.cachedHostCharacters,u=Lt()?.avatar||"",m=c.filter(l=>String(l?.name||"").trim().toLowerCase()===o.toLowerCase()).sort((l,d)=>l?.avatar===u?-1:d?.avatar===u?1:0),p=i.powerUserSettings||globalThis.power_user;if(p){p.persona_allow_multi_connections=!0;const l=document.querySelector("#persona_allow_multi_connections");l&&(l.checked=!0)}const n=typeof s.hostPersonasModule?.setCharacterDedicatedPersonaEntries=="function";for(const l of m)if(n)le(l).length>0&&Object.values(G().profiles||{}).filter(d=>Array.isArray(d?.boundCharacters)&&d.boundCharacters.some(h=>String(h||"").trim().toLowerCase()===o.toLowerCase())).length>=2&&await s.hostPersonasModule.setCharacterDedicatedPersonaEntries(l.avatar,[],{restoreRemovedToGlobal:!0});else if(l?.avatar&&p){p.persona_descriptions||(p.persona_descriptions={}),p.persona_descriptions[t]||(p.persona_descriptions[t]={description:"",position:0,depth:2,role:0,lorebook:"",title:"",connections:[]}),Array.isArray(p.persona_descriptions[t].connections)||(p.persona_descriptions[t].connections=[]);const d=p.persona_descriptions[t].connections;d.some(h=>h.type==="character"&&h.id===l.avatar)||d.push({type:"character",id:l.avatar})}a||(s.hostPersonasModule?.updatePersonaConnectionsAvatarList?.(),s.hostPersonasModule?.updatePersonaUIStates?.())}catch{}a||(N(),M(),U())}async function Kt(t,e,{skipRefresh:a=!1}={}){const o=String(e||"").trim();if(!t||!o)return;const r=nt(t);r.boundCharacters=r.boundCharacters.filter(i=>i.toLowerCase()!==o.toLowerCase());try{const i=z(),c=Array.isArray(i.characters)&&i.characters.length>0?i.characters:s.cachedHostCharacters,u=Lt()?.avatar||"",m=c.filter(n=>String(n?.name||"").trim().toLowerCase()===o.toLowerCase()).sort((n,l)=>n?.avatar===u?-1:l?.avatar===u?1:0),p=i.powerUserSettings||globalThis.power_user;for(const n of m){if(n?.avatar&&typeof s.hostPersonasModule?.setCharacterDedicatedPersonaEntries=="function"){const l=le(n),d=l.filter(h=>String(h?.avatar||"").trim()!==t);d.length!==l.length&&await s.hostPersonasModule.setCharacterDedicatedPersonaEntries(n.avatar,d,{restoreRemovedToGlobal:!0})}n?.avatar&&Array.isArray(p?.persona_descriptions?.[t]?.connections)&&(p.persona_descriptions[t].connections=p.persona_descriptions[t].connections.filter(l=>!(l.type==="character"&&l.id===n.avatar)))}a||(s.hostPersonasModule?.updatePersonaConnectionsAvatarList?.(),s.hostPersonasModule?.updatePersonaUIStates?.())}catch{}a||(N(),M(),U())}function Qt(){const t=new Set(Z().map(e=>e.avatarId));for(const e of[...s.multiSelectedIds])t.has(e)||s.multiSelectedIds.delete(e);return[...s.multiSelectedIds]}function ce(){const t=s.multiSelectedIds.size,e=t>0;document.querySelectorAll("#st_pw_inline_left_panel .st-pw-persona-item[data-avatar-id], #stm_pw_wardrobe_modal .st-pw-persona-item[data-avatar-id]").forEach(a=>{const o=a.getAttribute("data-avatar-id")||"",r=s.multiSelectedIds.has(o);a.classList.toggle("is-multi-checked",r);const i=a.querySelector(".st-pw-multi-check");i&&i.checked!==r&&(i.checked=r)}),document.querySelectorAll(".st-pw-multi-count-num").forEach(a=>{a.textContent=String(t)}),document.querySelectorAll(".st-pw-toggle-multi-btn").forEach(a=>{s.multiSelectMode?(a.classList.add("is-active-mode"),a.innerHTML=`<i class="fa-solid fa-check-double"></i> 完成${t>0?` (${t})`:""}`):(a.classList.remove("is-active-mode"),a.innerHTML='<i class="fa-regular fa-square-check"></i> 多选')}),document.querySelectorAll(".st-pw-multi-group-select, .st-pw-multi-char-select, .st-pw-multi-book-select, .st-pw-multi-fav-on, .st-pw-multi-fav-off, .st-pw-multi-export, .st-pw-multi-delete, .st-pw-multi-clear").forEach(a=>{a.disabled=!e})}async function Wa(t){const e=Qt();if(e.length===0)return;const a=G();if(t==="__new__"){xt({mode:"create_group",preselectedIds:e,onSaved:()=>{s.multiSelectedIds.clear(),U()}});return}if(t==="__ungroup__"){for(const r of e)Dt(nt(r),[]);s.multiSelectedIds.clear(),N(),M(),U(),globalThis.toastr?.success?.(`已清空 ${e.length} 个 User 的全部自定义分组`);return}if(String(t||"").startsWith("remove:")){const r=String(t).slice(7).trim();if(!r)return;for(const i of e)se(nt(i),r);s.multiSelectedIds.clear(),N(),M(),U(),globalThis.toastr?.success?.(`已将 ${e.length} 个 User 从分组「${r}」移出`);return}const o=String(t||"").replace(/^add:/,"").trim();if(o){a.groups.includes(o)||a.groups.push(o);for(const r of e)zt(nt(r),o);s.collapsedSections.delete(`group:${o}`),gt(),s.multiSelectedIds.clear(),N(),M(),U(),globalThis.toastr?.success?.(`已将 ${e.length} 个 User 加入分组「${o}」`)}}async function Ba(t){const e=Qt();if(e.length===0||!t)return;if(t==="__clear_all_chars__"){if(!await St("批量解绑角色卡",`确定清空所选 ${e.length} 个 User 身上的全部角色连线/绑定吗？`))return;const o=Z(),r=new Map(o.map(i=>[i.avatarId,i]));for(const i of e){const c=[...r.get(i)?.meta?.boundCharacters||[]];for(const m of c)await Kt(i,m,{skipRefresh:!0});const u=nt(i);u.boundCharacters=[];try{const m=z().powerUserSettings||globalThis.power_user;Array.isArray(m?.persona_descriptions?.[i]?.connections)&&(m.persona_descriptions[i].connections=[])}catch{}}s.hostPersonasModule?.updatePersonaConnectionsAvatarList?.(),s.hostPersonasModule?.updatePersonaUIStates?.(),s.multiSelectedIds.clear(),N(),M(),U(),globalThis.toastr?.success?.(`已清空 ${e.length} 个 User 的全部角色绑定`);return}let a=t;if(t==="__custom_char__"){const o=await fe("批量绑定到角色名","",{subtitle:`将选中的 ${e.length} 个 User 绑定到同一角色组`,placeholder:"输入角色名称…"});if(!o||!o.trim())return;a=o.trim()}await yt();for(const o of e)await Et(o,a,{skipRefresh:!0});s.hostPersonasModule?.updatePersonaConnectionsAvatarList?.(),s.hostPersonasModule?.updatePersonaUIStates?.(),s.collapsedSections.delete(`char:${a}`),gt(),s.multiSelectedIds.clear(),N(),M(),U(),globalThis.toastr?.success?.(`已将 ${e.length} 个 User 绑定到角色「${a}」`)}async function za(t){if(!t)return!1;const e=Z().find(r=>r.avatarId===t),a=[...e?.meta?.boundCharacters||[]];if(a.length===0||!await St("清空绑定角色卡",`确定清空「${e?.name||t}」绑定的全部 ${a.length} 张角色卡吗？`))return!1;await yt();for(const r of a)await Kt(t,r,{skipRefresh:!0});const o=nt(t);o.boundCharacters=[];try{const r=z().powerUserSettings||globalThis.power_user;Array.isArray(r?.persona_descriptions?.[t]?.connections)&&(r.persona_descriptions[t].connections=[])}catch{}return s.expandedBoundCharsForAvatar.delete(t),s.hostPersonasModule?.updatePersonaConnectionsAvatarList?.(),s.hostPersonasModule?.updatePersonaUIStates?.(),N(),M(),U(),globalThis.toastr?.success?.(`已清空「${e?.name||t}」的 ${a.length} 个角色绑定`),!0}async function Ga(t){const e=Qt();if(e.length===0||!t)return;const a=t==="__clear_book__"?"":String(t).trim();await yt();for(const o of e)await ye(o,{lorebook:a});N(),M(),U(),globalThis.toastr?.success?.(a?`已为 ${e.length} 个 User 批量绑定主世界书「${a}」`:`已解绑 ${e.length} 个 User 的主世界书`)}function ca(t){const e=Qt();if(e.length!==0){for(const a of e){const o=nt(a);o.favorite=!!t}N(),M(),U(),globalThis.toastr?.success?.(t?`已批量收藏 ${e.length} 个 User`:`已取消 ${e.length} 个 User 的收藏`)}}async function Va(){const t=Qt();if(t.length===0)return;const e=pt(),a=[],o=[];for(const h of t)h==="user-default.png"||h===e||h.startsWith("luker_dedicated__")?a.push(h):o.push(h);if(o.length===0){globalThis.toastr?.warning?.("当前正在使用的人设与系统默认人设受保护，不可在批量操作中直接删除");return}const r=Z(),i=new Map(r.map(h=>[h.avatarId,h.name])),c=o.slice(0,6).map(h=>i.get(h)||h).join("、"),u=a.length>0?`
（已自动跳过 ${a.length} 个当前使用中/默认保护人设）`:"";if(!await St(`批量删除 ${o.length} 个人设`,`确定永久删除「${c}${o.length>6?"…":""}」共 ${o.length} 个人设及其头像吗？此操作不可撤销！${u}`))return;const m=z(),p=typeof m.getRequestHeaders=="function"?m.getRequestHeaders():{"Content-Type":"application/json"},n=m.powerUserSettings||globalThis.power_user||{},l=G();let d=0;for(const h of o)try{(await fetch("/api/avatars/delete",{method:"POST",headers:p,body:JSON.stringify({avatar:h})})).ok&&(d++,n.personas&&delete n.personas[h],n.persona_descriptions&&delete n.persona_descriptions[h],n.default_persona===h&&(n.default_persona=null),delete l.profiles[h],l.avatarUrlCache&&delete l.avatarUrlCache[h],s.multiSelectedIds.delete(h))}catch(w){console.warn(`[${J}] 批量删除 ${h} 跳过:`,w)}await ft();try{await s.hostPersonasModule?.getUserAvatars?.(!0,pt())}catch{}N(),M(),U(),globalThis.toastr?.success?.(`已成功批量删除 ${d} 个人设${a.length?`（保留 ${a.length} 个受保护项）`:""}`)}async function de(t,{allowChatAutoLock:e=!1}={}){if(!t)return!1;await yt();const a=Z().find(g=>g.avatarId===t),o=()=>{try{const g=nt(t);g.lastUsedAt=Date.now(),M()}catch{}},r=z(),i=r?.powerUserSettings||globalThis.power_user,c=r?.chatMetadata||globalThis.chat_metadata,u=!e&&!!(c&&typeof c=="object"),m=u?Object.hasOwn(c,"persona"):!1,p=u?c.persona:void 0,n=u?Object.hasOwn(c,"last_user_persona"):!1,l=u&&c.last_user_persona?structuredClone(c.last_user_persona):void 0,d=u?Object.hasOwn(c,"luker_last_user_persona"):!1,h=u&&c.luker_last_user_persona?structuredClone(c.luker_last_user_persona):void 0,w=i?.persona_auto_lock,b=()=>{u&&(i&&(i.persona_auto_lock=w),c&&(m?c.persona=p:delete c.persona,n?c.last_user_persona=l:delete c.last_user_persona,d?c.luker_last_user_persona=h:delete c.luker_last_user_persona))};u&&i&&(i.persona_auto_lock=!1);try{if(typeof s.hostPersonasModule?.setUserAvatar=="function")return await s.hostPersonasModule.setUserAvatar(t,u?{syncChatPersona:!1}:void 0),b(),o(),globalThis.toastr?.success?.(`已切换：${a?.name||t}`),U(),!0;const g=CSS.escape?CSS.escape(t):t.replaceAll('"','\\"'),v=document.querySelector(`#user_avatar_block .avatar-container[data-avatar-id="${g}"]`);if(v)return v.click(),b(),o(),globalThis.toastr?.success?.(`已切换：${a?.name||t}`),U(),!0;try{if(typeof r.executeSlashCommandsWithOptions=="function")return await r.executeSlashCommandsWithOptions(`/persona-set mode=lookup "${t}"`),b(),o(),globalThis.toastr?.success?.(`已切换：${a?.name||t}`),U(),!0}catch(f){console.warn(`[${J}] /persona-set 切换失败:`,f)}}finally{b()}return!1}async function ye(t,{description:e,lorebook:a}){try{const o=z(),r=o.powerUserSettings||globalThis.power_user,i=t===pt(),c=!!(r?.personas&&Object.hasOwn(r.personas,t));if(r&&((c||!r.persona_descriptions?.[t])&&(r.persona_descriptions||(r.persona_descriptions={}),c&&!r.persona_descriptions[t]&&(r.persona_descriptions[t]={description:"",position:0,depth:2,role:0,lorebook:"",title:"",connections:[]})),e!==void 0&&(r.persona_descriptions?.[t]&&(r.persona_descriptions[t].description=e),i&&(r.persona_description=e)),a!==void 0&&(r.persona_descriptions?.[t]&&(r.persona_descriptions[t].lorebook=a),i&&(r.persona_description_lorebook=a))),typeof s.hostPersonasModule?.setCharacterDedicatedPersonaEntries=="function"){const u=Array.isArray(o.characters)?o.characters:[];for(const m of u){if(!m?.avatar)continue;const p=le(m),n=p.findIndex(l=>String(l?.avatar||"").trim()===t);if(n!==-1){const l=p.map((d,h)=>h!==n?d:{...d,...e!==void 0?{description:e}:{},...a!==void 0?{lorebook:a}:{}});await s.hostPersonasModule.setCharacterDedicatedPersonaEntries(m.avatar,l)}}}if(i){if(e!==void 0){const u=document.querySelector("#persona_description");u&&u.value!==e&&(u.value=e,u.dispatchEvent(new Event("input",{bubbles:!0})))}if(a!==void 0){const u=document.querySelector("#persona_lore_button");u&&u.classList.toggle("world_set",!!a);const m=document.querySelector("#persona_description_lorebook");m&&(m.value=a||"")}s.hostPersonasModule?.setPersonaDescription?.()}return M(),U(),!0}catch(o){return console.error(`[${J}] 更新 Persona 数据失败:`,o),!1}}async function da(t,e,a=null){const o=String(e||"").trim();if(!t||!o)return null;let r=t.description||"";if(t.isActive){const u=document.querySelector("#persona_description");u&&typeof u.value=="string"&&(r=u.value)}const i=t.lorebook||"",c={};if(i)try{const u=await pe(i);for(const[m,p]of Object.entries(u?.entries||{}))p&&typeof p=="object"&&(c[m]={disable:!!p.disable,constant:!!p.constant})}catch(u){console.warn(`[${J}] 快照读取主世界书条目状态跳过:`,u)}return{id:a||`preset_${Date.now()}_${Math.random().toString(36).slice(2,6)}`,name:o,updatedAt:Date.now(),description:r,lorebook:i,primaryEntryStates:c,extraWorldbooks:structuredClone(t.meta.extraWorldbooks||[]),traits:structuredClone(t.meta.traits||[])}}async function _e(t,e){if(!t)return!1;const a=nt(t.avatarId),o=a.presets.find(u=>u.id===e);if(!o)return!1;a.extraWorldbooks=structuredClone(o.extraWorldbooks||[]),a.traits=structuredClone(o.traits||[]),a.activePresetId=o.id;const r=o.lorebook!==void 0?o.lorebook:t.lorebook,i=o.description!==void 0?o.description:t.description;ye(t.avatarId,{description:i,lorebook:r});const c=o.primaryEntryStates;if(r&&c&&typeof c=="object"&&Object.keys(c).length>0)try{const u=await pe(r);let m=!1;for(const[p,n]of Object.entries(c))u?.entries?.[p]&&n&&(!!u.entries[p].disable!=!!n.disable&&(u.entries[p].disable=!!n.disable,m=!0),!!u.entries[p].constant!=!!n.constant&&(u.entries[p].constant=!!n.constant,m=!0));m&&await Tt(r,u)}catch(u){console.warn(`[${J}] 还原快照主世界书条目开关失败:`,u)}return M(),U(),globalThis.toastr?.success?.(`已切换至状态快照「${o.name}」`),!0}async function pa(t,{customName:e="",fromPreset:a=null}={}){if(!t)return null;await yt();const o=a?`${t.name} (${a.name})`:`${t.name} (变体)`,r=e||await fe("输入克隆出的新 User 变体名称",o,{subtitle:"将连同头像、世界书、随身设定与状态快照完整克隆"});if(!r||!r.trim())return null;const i=r.trim(),c=i.replace(/[^a-zA-Z0-9]/g,"").slice(0,20)||"variant",u=`${Date.now()}-${c}.png`,m=z(),p=m.powerUserSettings;try{let _=null;for(const $ of[t.avatarUrl,`/User Avatars/${encodeURIComponent(t.avatarId)}`,"/img/ai4.png"])if($)try{const k=await fetch($);if(k.ok){_=await k.blob();break}}catch{}if(_){const $=new File([_],"avatar.png",{type:_.type||"image/png"}),k=new FormData;k.append("avatar",$),k.append("overwrite_name",u);const T=typeof m.getRequestHeaders=="function"?{...m.getRequestHeaders({omitContentType:!0})}:{};delete T["Content-Type"],delete T["content-type"],await fetch("/api/avatars/upload",{method:"POST",headers:T,cache:"no-cache",body:k})}}catch(_){console.warn(`[${J}] 克隆头像上传警告（将继续写入人设记录）:`,_)}const n=a&&a.description!==void 0?a.description:t.description||"",l=a&&a.lorebook!==void 0?a.lorebook:t.lorebook||"",d=p?.persona_descriptions?.[t.avatarId]||{},h=d.position??0,w=d.depth??2,b=d.role??0;if(typeof s.hostPersonasModule?.initPersona=="function")try{await s.hostPersonasModule.initPersona(u,i,n,"",{position:h,depth:w,role:b,lorebook:l})}catch{}p&&(p.personas||(p.personas={}),p.persona_descriptions||(p.persona_descriptions={}),p.personas[u]=i,p.persona_descriptions[u]={description:n,position:h,depth:w,role:b,lorebook:l,title:"",connections:structuredClone(d.connections||[])});const g=G(),v=t.meta,f=rt(v);g.profiles[u]={favorite:!!v.favorite,group:f[0]||"",groups:[...f],tags:[...v.tags||[]],boundCharacters:[...v.boundCharacters||[]],note:v.note||"",extraWorldbooks:structuredClone(a?a.extraWorldbooks||[]:v.extraWorldbooks||[]),traits:structuredClone(a?a.traits||[]:v.traits||[]),presets:structuredClone(v.presets||[]),activePresetId:a?a.id:v.activePresetId||""};for(const _ of v.boundCharacters||[])await Et(u,_);M(),s.diskAvatarSet instanceof Set&&s.diskAvatarSet.add(u),await ft();try{await s.hostPersonasModule?.getUserAvatars?.(!0,u)}catch{}return s.selectedAvatarId=u,U(),globalThis.toastr?.success?.(`已完整克隆变体「${i}」`),u}function Ka(t,e){const a=typeof e=="string"?e:JSON.stringify(e,null,2),o=new Blob([a],{type:"application/json"}),r=URL.createObjectURL(o),i=document.createElement("a");i.href=r,i.download=t,i.style.display="none",document.body.appendChild(i),i.click(),i.remove(),setTimeout(()=>URL.revokeObjectURL(r),15e3)}function Qa(t){return new Promise((e,a)=>{if(typeof FileReader=="function"){const o=new FileReader;o.onload=()=>e(String(o.result||"")),o.onerror=()=>a(o.error||new Error("FileReader 读取失败")),o.readAsDataURL(t);return}t.arrayBuffer().then(o=>{const r=new Uint8Array(o);let i="";for(let u=0;u<r.length;u++)i+=String.fromCharCode(r[u]);const c=typeof btoa=="function"?btoa(i):globalThis.Buffer?.from(o).toString("base64")||"";e(`data:${t.type||"image/png"};base64,${c}`)}).catch(a)})}function Ja(t){const e=String(t||"").trim().match(/^data:([^;,]+)?(;base64)?,(.*)$/s);if(!e)return null;const a=e[1]||"image/png",o=!!e[2],r=e[3]||"";try{if(o){const i=typeof atob=="function"?atob(r):globalThis.Buffer?.from(r,"base64").toString("binary")||"",c=new Uint8Array(i.length);for(let u=0;u<i.length;u++)c[u]=i.charCodeAt(u);return new Blob([c],{type:a})}return new Blob([decodeURIComponent(r)],{type:a})}catch{return null}}async function Ya(t){const e=/^https?:\/\//i.test(String(t.avatarUrl||""))?String(t.avatarUrl):"";if(String(t.avatarUrl||"").startsWith("data:image/")&&!ut(t.avatarUrl))return{avatarDataUri:t.avatarUrl,externalAvatarUrl:e};const a=[`/User Avatars/${encodeURIComponent(t.avatarId)}`,t.avatarUrl].filter(Boolean);for(const o of a)try{const r=await fetch(o);if(!r.ok)continue;const i=await r.blob();if(!i||i.size<=68)continue;const c=await Qa(i);if(c&&!ut(c))return{avatarDataUri:c,externalAvatarUrl:e}}catch{}return{avatarDataUri:"",externalAvatarUrl:e}}async function ua(t){const e=(Array.isArray(t)?t:[t]).map(h=>String(h||"").trim()).filter(Boolean);if(e.length===0)return globalThis.toastr?.warning?.("请先选择要导出的 User 人设"),!1;const a=Z(),o=new Map(a.map(h=>[h.avatarId,h])),r=e.map(h=>o.get(h)).filter(Boolean);if(r.length===0)return globalThis.toastr?.warning?.("未找到要导出的 User 人设"),!1;const i=new Set;for(const h of r){h.lorebook&&i.add(h.lorebook);for(const w of h.meta?.extraWorldbooks||[])w?.name&&i.add(w.name);for(const w of h.meta?.presets||[])w?.lorebook&&i.add(w.lorebook)}let c=!1;if(i.size>0){const h=[...i].slice(0,3).join("、");c=await St("附带打包关联世界书？",`检测到所选人设关联了 ${i.size} 本世界书（${h}${i.size>3?"…":""}）。点「确定」将世界书条目一并打包方便好友导入；点「否/取消」仅导出人设与头像。`)}const u=z().powerUserSettings||globalThis.power_user||{},m=[];for(const h of r){let w=h.description||"";if(h.isActive){const f=document.querySelector("#persona_description");f&&typeof f.value=="string"&&(w=f.value)}const b=u.persona_descriptions?.[h.avatarId]||{},{avatarDataUri:g,externalAvatarUrl:v}=await Ya(h);m.push({name:h.name,originalAvatarId:h.avatarId,avatarDataUri:g,externalAvatarUrl:v,description:w,lorebook:h.lorebook||"",position:b.position??0,depth:b.depth??2,role:b.role??0,title:b.title??h.title??"",profile:{favorite:!!h.meta?.favorite,group:rt(h.meta)[0]||"",groups:[...rt(h.meta)],tags:[...h.meta?.tags||[]],note:h.meta?.note||"",extraWorldbooks:structuredClone(h.meta?.extraWorldbooks||[]),traits:structuredClone(h.meta?.traits||[]),presets:structuredClone(h.meta?.presets||[]),activePresetId:h.meta?.activePresetId||""}})}const p={};if(c)for(const h of i)try{const w=await pe(h);w&&typeof w=="object"&&(p[h]=w)}catch(w){console.warn(`[${J}] 导出分享包读取世界书「${h}」跳过:`,w)}const n={format:"st-persona-wardrobe-share-pack",version:1,exportedAt:new Date().toISOString(),personas:m,bundledWorldbooks:p},l=new Date().toISOString().slice(0,10);let d=`persona-share-pack-${m.length}items-${l}.json`;return m.length===1&&(d=`persona-share-${String(m[0].name||"user").replace(/[\\/:*?"<>|]/g,"_").trim().slice(0,32)||"user"}.json`),Ka(d,n),globalThis.toastr?.success?.(`已导出 ${m.length} 个人设分享包${Object.keys(p).length?`（含 ${Object.keys(p).length} 本世界书）`:""}`),!0}async function Za(t){if(!t||typeof t!="object")throw new Error("无效的 JSON 文件内容");if(!Array.isArray(t.personas)&&t.profiles&&typeof t.profiles=="object"){const m=G();return Array.isArray(t.groups)&&(m.groups=[...new Set([...m.groups,...t.groups])]),Object.assign(m.profiles,t.profiles),N(),M(),U(),globalThis.toastr?.success?.("检测到整库配置备份，已合并恢复分组与配置"),[]}if(!Array.isArray(t.personas)||t.personas.length===0)throw new Error("分享包中未找到有效的人设数据 (personas)");await yt();const e=z(),a=e.powerUserSettings||globalThis.power_user,o=G();let r=0;if(t.bundledWorldbooks&&typeof t.bundledWorldbooks=="object"){const m=new Set(Ue());for(const[p,n]of Object.entries(t.bundledWorldbooks)){const l=String(p||"").trim();if(!(!l||!n||typeof n!="object")&&!m.has(l))try{await Tt(l,n),m.add(l),r++}catch(d){console.warn(`[${J}] 导入附带世界书「${l}」跳过:`,d)}}}const i=[],c=Date.now();for(let m=0;m<t.personas.length;m++){const p=t.personas[m];if(!p||typeof p!="object")continue;const n=String(p.name||`导入人设_${m+1}`).trim()||`导入人设_${m+1}`,l=n.replace(/[^a-zA-Z0-9]/g,"").slice(0,18)||"persona",d=`${c+m}-${l}.png`;let h=p.avatarDataUri?Ja(p.avatarDataUri):null,w=!!(h&&h.size>68);if(!h)try{const E=await fetch("/img/ai4.png");E.ok&&(h=await E.blob())}catch{}if(h)try{const E=new File([h],"avatar.png",{type:h.type||"image/png"}),I=new FormData;I.append("avatar",E),I.append("overwrite_name",d);const P=typeof e.getRequestHeaders=="function"?{...e.getRequestHeaders({omitContentType:!0})}:{};delete P["Content-Type"],delete P["content-type"],await fetch("/api/avatars/upload",{method:"POST",headers:P,cache:"no-cache",body:I})}catch(E){console.warn(`[${J}] 导入人设头像上传告警 (${n}):`,E)}const b=String(p.description??""),g=String(p.lorebook??""),v=Number.isFinite(Number(p.position))?Number(p.position):0,f=Number.isFinite(Number(p.depth))?Number(p.depth):2,_=Number.isFinite(Number(p.role))?Number(p.role):0,$=String(p.title??"");if(typeof s.hostPersonasModule?.initPersona=="function")try{await s.hostPersonasModule.initPersona(d,n,b,$,{position:v,depth:f,role:_,lorebook:g})}catch{}a&&(a.personas||(a.personas={}),a.persona_descriptions||(a.persona_descriptions={}),a.personas[d]=n,a.persona_descriptions[d]={description:b,position:v,depth:f,role:_,lorebook:g,title:$,connections:[]});const k=p.profile&&typeof p.profile=="object"?p.profile:{},T=rt(k);for(const E of T)o.groups.includes(E)||o.groups.push(E),s.collapsedSections.delete(`group:${E}`);!w&&/^https?:\/\//i.test(String(p.externalAvatarUrl||""))&&(o.avatarUrlCache[d]=String(p.externalAvatarUrl)),o.profiles[d]={favorite:!!k.favorite,group:T[0]||"",groups:[...T],tags:Array.isArray(k.tags)?k.tags.map(E=>String(E).trim()).filter(Boolean):[],boundCharacters:[],note:String(k.note||""),extraWorldbooks:Array.isArray(k.extraWorldbooks)?structuredClone(k.extraWorldbooks):[],traits:Array.isArray(k.traits)?structuredClone(k.traits):[],presets:Array.isArray(k.presets)?structuredClone(k.presets):[],activePresetId:String(k.activePresetId||""),lastUsedAt:Date.now(),usageStats:{chats:{},extraLiveMs:0}},s.diskAvatarSet instanceof Set&&s.diskAvatarSet.add(d),i.push(d)}gt(),M(),await ft();const u=i[i.length-1]||"";if(u){try{await s.hostPersonasModule?.getUserAvatars?.(!0,pt()||u)}catch{}s.selectedAvatarId=u}return N(),U(),globalThis.toastr?.success?.(`成功导入 ${i.length} 个人设${r?`（自动补齐 ${r} 本世界书）`:""}`),i}function Xa(){let t=document.querySelector("#st_pw_share_pack_file_input");t||(t=document.createElement("input"),t.type="file",t.id="st_pw_share_pack_file_input",t.accept=".json,application/json",t.style.display="none",t.addEventListener("click",e=>e.stopPropagation()),t.addEventListener("change",async e=>{const a=e.target.files?.[0];if(a)try{const o=await a.text(),r=JSON.parse(o);await Za(r)}catch(o){globalThis.toastr?.error?.(`导入分享包失败：${o.message}`)}finally{t.value=""}}),document.body.appendChild(t)),t.click()}async function $e(t,{fromWardrobeModal:e=!1,uid:a=null}={}){const o=String(t||"").trim();if(!o)return globalThis.toastr?.warning?.("当前未绑定世界书"),!1;await yt();const r=a!=null&&String(a).trim()!=="";let i=!1,c=!1;if(r&&typeof globalThis.__TAURITAVERN__?.api?.worldInfo?.openEntry=="function")try{const u=Number.isFinite(Number(a))?Number(a):String(a).trim();(await globalThis.__TAURITAVERN__.api.worldInfo.openEntry({world:o,uid:u}))?.opened&&(i=!0,c=!0)}catch(u){console.warn(`[${J}] TauriTavern worldInfo.openEntry 降级:`,u)}if(!i&&typeof s.hostWorldInfoModule?.openWorldInfoEditor=="function")try{await s.hostWorldInfoModule.openWorldInfoEditor(o),i=!0}catch{}if(!i){const u=document.querySelector("#WorldInfo")||document.querySelector("#world_info");u&&!ma(u)&&(document.querySelector("#WIDrawerIcon")||document.querySelector("#WI_button .drawer-toggle")||document.querySelector("#WI_button"))?.click();try{const p=z();typeof p.reloadWorldInfoEditor=="function"&&p.reloadWorldInfoEditor(o,!0)}catch{}const m=document.querySelector("#world_editor_select");if(m){let p=null;for(const n of m.options){const l=(n.textContent||"").trim(),d=(n.value||"").trim();if(l===o||d===o){p=n.value;break}}p!==null&&(m.value=p,globalThis.jQuery?globalThis.jQuery(m).trigger("change"):m.dispatchEvent(new Event("change",{bubbles:!0})),i=!0)}}if(!i)return globalThis.toastr?.warning?.(`未找到世界书「${o}」`),!1;if(r&&!c){const u=String(a).trim();setTimeout(()=>{try{const m=CSS.escape?CSS.escape(u):u.replaceAll('"','\\"'),p=document.querySelector(`#world_popup_entries_list .world_entry[uid="${m}"], #world_popup_entries_list [uid="${m}"]`);p instanceof HTMLElement&&(p.scrollIntoView({behavior:"smooth",block:"center"}),p.style.outline="2px solid rgba(255, 215, 110, 0.75)",setTimeout(()=>{p.style.outline=""},1800))}catch{}},220)}if(e){const u=document.querySelector("#stm_pw_wardrobe_modal");u&&!u.classList.contains("st-pw-hidden")?(u.classList.add("st-pw-hidden"),We(o,{returnTo:"modal"})):We(o,{returnTo:"native"})}else We(o,{returnTo:"native"});return!0}function ma(t){if(!t)return!1;const e=window.getComputedStyle(t);return e.display!=="none"&&e.visibility!=="hidden"&&t.offsetHeight>0}function Ht(t){!t||t.dataset.backdropBound==="1"||(t.dataset.backdropBound="1",t.addEventListener("click",e=>{e.target===t&&!t.classList.contains("stm-embedded-wardrobe")&&t.classList.add("st-pw-hidden")}),t.addEventListener("mousedown",e=>{e.stopPropagation()}),t.addEventListener("touchstart",e=>{e.stopPropagation()},{passive:!0}))}function ha(){const t=["#st_pw_group_member_modal","#st_pw_chat_picker_modal","#st_pw_preview_modal","#st_pw_wb_inspector_modal","#stm_pw_wardrobe_modal"];for(const e of t){const a=document.querySelector(e);if(!(a&&e==="#stm_pw_wardrobe_modal"&&a.classList.contains("stm-embedded-wardrobe"))&&a&&!a.classList.contains("st-pw-hidden"))return a.classList.add("st-pw-hidden"),!0}return!1}function Jt({fromWandClick:t=!1}={}){if(Yt(),!t){const o=document.querySelector("#extensionsMenu"),r=document.querySelector("#extensionsMenuButton");o&&window.getComputedStyle(o).display!=="none"&&(r?r.click():o.style.display="none")}(!s.diskAvatarFetched||!s.diskAvatarSet||s.diskAvatarSet.size===0)&&ft().then(()=>{N(),U()});const e=document.querySelector("#PersonaManagement"),a=document.querySelector("#persona-management-button > .drawer-toggle")||document.querySelector("#persona-management-button .drawer-icon");return e&&a?(e.classList.contains("openDrawer")||a.click(),Ct(),!0):(Se(),!1)}function We(t,{returnTo:e="native"}={}){Yt();const a=document.createElement("div");a.id="st_pw_return_pill",a.className="menu_button st-pw-return-pill",a.innerHTML=`
    <span class="st-pw-return-pill-main" title="返回 User 人设栏目">
      <i class="fa-solid fa-arrow-left"></i>
      <span>返回人设管理 (${C(t)})</span>
    </span>
    <span class="st-pw-return-pill-close" title="关闭此悬浮按钮">
      <i class="fa-solid fa-xmark"></i>
    </span>
  `,a.querySelector(".st-pw-return-pill-main")?.addEventListener("click",o=>{o.stopPropagation(),Yt(),e==="modal"?Se():Jt()}),a.querySelector(".st-pw-return-pill-close")?.addEventListener("click",o=>{o.stopPropagation(),Yt()}),document.body.appendChild(a),s.minimizedReturnPill=a}function Yt(){s.minimizedReturnPill&&(s.minimizedReturnPill.remove(),s.minimizedReturnPill=null),document.querySelector("#st_pw_return_pill")?.remove()}async function pe(t){const e=String(t||"").trim();if(!e)throw new Error("世界书名称为空");const a=z();if(typeof a.loadWorldInfo=="function"){const c=await a.loadWorldInfo(e);if(c&&typeof c=="object")return(!c.entries||typeof c.entries!="object")&&(c.entries={}),s.worldbookCache.set(e,{fetchedAt:Date.now(),data:c}),c}const o=typeof a.getRequestHeaders=="function"?a.getRequestHeaders():{"Content-Type":"application/json"},r=await fetch("/api/worldinfo/get",{method:"POST",headers:o,body:JSON.stringify({name:e})});if(!r.ok)throw new Error(`读取世界书「${e}」失败 (HTTP ${r.status})`);const i=await r.json();if(!i||typeof i!="object")throw new Error(`世界书「${e}」返回格式无效`);return(!i.entries||typeof i.entries!="object")&&(i.entries={}),s.worldbookCache.set(e,{fetchedAt:Date.now(),data:i}),i}async function Tt(t,e){const a=String(t||"").trim();if(!a||!e)throw new Error("世界书名称或数据为空");const o=z();if(typeof o.saveWorldInfo=="function")return await o.saveWorldInfo(a,e,!0),s.worldbookCache.set(a,{fetchedAt:Date.now(),data:e}),o.reloadWorldInfoEditor?.(a,!1),!0;const r=typeof o.getRequestHeaders=="function"?o.getRequestHeaders():{"Content-Type":"application/json"},i=await fetch("/api/worldinfo/edit",{method:"POST",headers:r,body:JSON.stringify({name:a,data:e})});if(!i.ok)throw new Error(`保存世界书「${a}」失败 (HTTP ${i.status})`);s.worldbookCache.set(a,{fetchedAt:Date.now(),data:e});const c=document.querySelector("#world_editor_select");if(c){const u=c.options?.[c.selectedIndex];u&&(u.textContent.trim()===a||u.value===a)&&globalThis.jQuery?.(c).trigger("change")}return!0}async function ts(t){const e=String(t||"").trim();if(!e){globalThis.toastr?.warning?.("请先选择一本世界书");return}let a=document.querySelector("#st_pw_wb_inspector_modal");a||(a=document.createElement("div"),a.id="st_pw_wb_inspector_modal",a.className="st-pw-modal-backdrop",document.body.appendChild(a)),Ht(a),a.classList.remove("st-pw-hidden"),a.innerHTML=`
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
  `,a.querySelector(".st-pw-close-wb-modal")?.addEventListener("click",()=>{a.classList.add("st-pw-hidden")});try{const o=await pe(e);es(a,e,o)}catch(o){const r=a.querySelector(".st-pw-wb-body");r&&(r.innerHTML=`
        <div class="st-pw-error-box">
          <p>读取失败：${C(o.message)}</p>
          <button type="button" class="menu_button st-pw-fallback-jump-btn">
            在酒馆世界书编辑器中打开
          </button>
        </div>
      `,r.querySelector(".st-pw-fallback-jump-btn")?.addEventListener("click",()=>{a.classList.add("st-pw-hidden"),$e(e,{fromWardrobeModal:!0})}))}}function es(t,e,a){let o="",r="all",i=null;function c(){const m=a.entries||{};return Object.entries(m).map(([p,n])=>({_key:p,uid:n.uid??Number(p),comment:String(n.comment??""),keyList:Array.isArray(n.key)?n.key:[],content:String(n.content??""),constant:!!n.constant,disable:!!n.disable,order:Number(n.order??100),depth:Number(n.depth??4),raw:n})).sort((p,n)=>n.order-p.order||Number(p.uid)-Number(n.uid))}function u(){const m=c(),p=m.filter(f=>!f.disable).length,n=m.filter(f=>!f.disable&&f.constant).length,l=p-n,d=m.length-p,h=o.trim().toLowerCase(),w=m.filter(f=>r==="enabled"&&f.disable||r==="constant"&&(f.disable||!f.constant)||r==="keyword"&&(f.disable||f.constant)||r==="disabled"&&!f.disable?!1:h?f.comment.toLowerCase().includes(h)||f.keyList.join(", ").toLowerCase().includes(h)||f.content.toLowerCase().includes(h):!0);t.innerHTML=`
      <div class="st-pw-wb-dialog" role="dialog" aria-modal="true">
        <div class="st-pw-modal-header">
          <div class="st-pw-header-left">
            <span class="st-pw-modal-title">${C(e)}</span>
            <span class="st-pw-header-meta">${p} / ${m.length} 启用</span>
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
          <input type="search" class="text_pole st-pw-wb-search-input" placeholder="搜索标题、关键词或内容…" value="${y(o)}" />
          <div class="st-pw-wb-filter-tabs">
            <button type="button" class="st-pw-filter-pill ${r==="all"?"active":""}" data-filter="all">全部 (${m.length})</button>
            <button type="button" class="st-pw-filter-pill ${r==="constant"?"active":""}" data-filter="constant">常驻 (${n})</button>
            <button type="button" class="st-pw-filter-pill ${r==="keyword"?"active":""}" data-filter="keyword">关键词 (${l})</button>
            <button type="button" class="st-pw-filter-pill ${r==="disabled"?"active":""}" data-filter="disabled">停用 (${d})</button>
          </div>
          <div class="st-pw-wb-bulk-btns">
            <button type="button" class="menu_button st-pw-mini-btn st-pw-wb-enable-all">全开</button>
            <button type="button" class="menu_button st-pw-mini-btn st-pw-wb-disable-all">全关</button>
          </div>
        </div>

        <div class="st-pw-wb-list">
          ${w.length===0?'<div class="st-pw-empty-state">无匹配条目</div>':w.map(f=>{const _=i===String(f._key),$=f.constant?"is-constant":"is-keyword",k=f.constant?"常驻":"关键词",T=f.constant?"":f.keyList.length?f.keyList.join(", "):"未设关键词";return`
                      <div class="st-pw-wb-row ${f.disable?"is-disabled":""} ${_?"is-expanded":""}" data-entry-key="${y(f._key)}">
                        <div class="st-pw-wb-row-bar">
                          <input type="checkbox" class="st-pw-wb-toggle-enable" data-entry-key="${y(f._key)}" ${f.disable?"":"checked"} title="启用/停用" />
                          <button type="button" class="st-pw-mode-tag ${$} st-pw-wb-toggle-constant" data-entry-key="${y(f._key)}" title="点击切换常驻 / 关键词触发">
                            <span class="st-pw-dot"></span>${k}
                          </button>
                          <div class="st-pw-wb-row-title st-pw-wb-expand-trigger" data-entry-key="${y(f._key)}">
                            <span class="st-pw-entry-name">${C(f.comment||`(未命名 #${f.uid})`)}</span>
                            ${T?`<span class="st-pw-entry-keys">${C(T)}</span>`:""}
                          </div>
                          <span class="st-pw-entry-order" title="插入顺序 (Order)">#${f.order}</span>
                          <button type="button" class="st-pw-icon-btn st-pw-wb-jump-entry-btn" data-entry-uid="${y(f.uid??f._key)}" title="在酒馆世界书编辑器中定位此条目">
                            <i class="fa-solid fa-arrow-up-right-from-square"></i>
                          </button>
                          <button type="button" class="st-pw-icon-btn st-pw-wb-expand-trigger" data-entry-key="${y(f._key)}" title="展开/收起编辑">
                            <i class="fa-solid fa-chevron-${_?"up":"down"}"></i>
                          </button>
                        </div>
                        ${_?`
                              <div class="st-pw-wb-row-detail">
                                <div class="st-pw-wb-detail-grid">
                                  <div>
                                    <label>标题</label>
                                    <input type="text" class="text_pole st-pw-edit-comment" value="${y(f.comment)}" />
                                  </div>
                                  <div>
                                    <label>触发关键词（逗号分隔）</label>
                                    <input type="text" class="text_pole st-pw-edit-keys" value="${y(f.keyList.join(", "))}" placeholder="${f.constant?"当前为常驻模式，无需关键词":"输入触发词…"}" />
                                  </div>
                                  <div>
                                    <label>权重顺序 (Order)</label>
                                    <input type="number" class="text_pole st-pw-edit-order" value="${y(f.order)}" />
                                  </div>
                                </div>
                                <div class="st-pw-form-row">
                                  <label>内容 (${f.content.length} 字)</label>
                                  <textarea class="text_pole st-pw-edit-content" rows="6">${C(f.content)}</textarea>
                                </div>
                                <div class="st-pw-editor-footer">
                                  <button type="button" class="menu_button st-pw-delete-entry-btn" data-entry-key="${y(f._key)}">
                                    删除条目
                                  </button>
                                  <button type="button" class="menu_button st-pw-primary-btn st-pw-save-entry-btn" data-entry-key="${y(f._key)}">
                                    保存修改
                                  </button>
                                </div>
                              </div>
                            `:""}
                      </div>
                    `}).join("")}
        </div>
      </div>
    `,t.querySelector(".st-pw-close-wb-modal")?.addEventListener("click",()=>{t.classList.add("st-pw-hidden")}),t.querySelector(".st-pw-wb-jump-host-btn")?.addEventListener("click",()=>{t.classList.add("st-pw-hidden"),$e(e,{fromWardrobeModal:!0})});const b=t.querySelector(".st-pw-wb-search-input");let g=!1;const v=f=>{const _=f.selectionStart;u();const $=t.querySelector(".st-pw-wb-search-input");$&&($.focus({preventScroll:!0}),typeof _=="number"&&$.setSelectionRange(_,_))};b?.addEventListener("compositionstart",()=>{g=!0}),b?.addEventListener("compositionend",f=>{g=!1,o=f.target.value,v(f.target)}),b?.addEventListener("input",f=>{o=f.target.value,!(g||f.isComposing)&&v(f.target)}),t.querySelectorAll(".st-pw-filter-pill").forEach(f=>{f.addEventListener("click",()=>{r=f.getAttribute("data-filter")||"all",u()})}),t.querySelector(".st-pw-wb-add-entry-btn")?.addEventListener("click",async()=>{const f=Object.keys(a.entries||{}).map(Number).filter(Number.isFinite),_=f.length?Math.max(...f)+1:0,$=String(_);a.entries[$]={uid:_,key:[],keysecondary:[],comment:`新条目 #${_+1}`,content:"",constant:!0,vectorized:!1,selective:!0,selectiveLogic:0,addMemo:!0,order:100,position:0,disable:!1,excludeRecursion:!1,preventRecursion:!1,delayUntilRecursion:!1,probability:100,useProbability:!0,depth:4,group:"",groupOverride:!1,groupWeight:100,scanDepth:null,caseSensitive:null,matchWholeWords:null,useGroupScoring:null,automationId:"",role:null,sticky:0,cooldown:0,delay:0},i=$,r="all",await Tt(e,a),u()}),t.querySelector(".st-pw-wb-enable-all")?.addEventListener("click",async()=>{for(const f of w)a.entries?.[f._key]&&(a.entries[f._key].disable=!1);await Tt(e,a),u()}),t.querySelector(".st-pw-wb-disable-all")?.addEventListener("click",async()=>{for(const f of w)a.entries?.[f._key]&&(a.entries[f._key].disable=!0);await Tt(e,a),u()}),t.querySelectorAll(".st-pw-wb-toggle-enable").forEach(f=>{f.addEventListener("change",async _=>{const $=_.target.getAttribute("data-entry-key");$&&a.entries?.[$]&&(a.entries[$].disable=!_.target.checked,await Tt(e,a),u())})}),t.querySelectorAll(".st-pw-wb-toggle-constant").forEach(f=>{f.addEventListener("click",async _=>{_.stopPropagation();const $=f.getAttribute("data-entry-key");$&&a.entries?.[$]&&(a.entries[$].constant=!a.entries[$].constant,await Tt(e,a),u())})}),t.querySelectorAll(".st-pw-wb-jump-entry-btn").forEach(f=>{f.addEventListener("click",async _=>{_.stopPropagation();const $=f.getAttribute("data-entry-uid");t.classList.add("st-pw-hidden"),await $e(e,{fromWardrobeModal:!0,uid:$})})}),t.querySelectorAll(".st-pw-wb-expand-trigger").forEach(f=>{f.addEventListener("click",()=>{const _=f.getAttribute("data-entry-key");i=i===_?null:_,u()})}),t.querySelectorAll(".st-pw-save-entry-btn").forEach(f=>{f.addEventListener("click",async()=>{const _=f.getAttribute("data-entry-key"),$=f.closest(".st-pw-wb-row");if(!_||!$||!a.entries?.[_])return;const k=$.querySelector(".st-pw-edit-comment")?.value??"",T=$.querySelector(".st-pw-edit-keys")?.value??"",E=Number($.querySelector(".st-pw-edit-order")?.value??100),I=$.querySelector(".st-pw-edit-content")?.value??"";a.entries[_].comment=k.trim(),a.entries[_].key=T.split(/[,，]/).map(P=>P.trim()).filter(Boolean),Number.isFinite(E)&&(a.entries[_].order=E),a.entries[_].content=I,await Tt(e,a),globalThis.toastr?.success?.("已保存"),i=null,u()})}),t.querySelectorAll(".st-pw-delete-entry-btn").forEach(f=>{f.addEventListener("click",async()=>{const _=f.getAttribute("data-entry-key");if(!_||!a.entries?.[_])return;const $=a.entries[_].comment||`#${_}`;await St("删除世界书条目",`确定删除条目「${$}」吗？`)&&(delete a.entries[_],i=null,await Tt(e,a),u())})})}u()}async function ba(t=[]){const e=G();if(!e.enabled)return{blocks:[],summary:[]};const a=pt();if(!a)return{blocks:[],summary:[]};const o=nt(a),r=Math.max(1,Number(e.scanDepth)||5),i=t.filter(m=>m&&typeof m=="object"&&!m.is_system).slice(-r).map(m=>String(m?.mes??"")).join(`
`).toLowerCase(),c=[],u=[];for(const m of o.traits)if(!(!m||!m.enabled||!String(m.content||"").trim()))if(m.triggerMode==="keyword"){const p=String(m.keywords||"").split(/[,，]/).map(n=>n.trim().toLowerCase()).filter(Boolean).find(n=>i.includes(n));if(!p)continue;c.push(`[${m.title||"设定"}]
${m.content.trim()}`),u.push({type:"trait",title:m.title||"未命名设定",reason:`关键词: ${p}`})}else c.push(`[${m.title||"设定"}]
${m.content.trim()}`),u.push({type:"trait",title:m.title||"未命名设定",reason:"常驻"});for(const m of o.extraWorldbooks)if(!(!m||!m.enabled||!m.name))try{let p=s.worldbookCache.get(m.name)?.data;p||(p=await pe(m.name));const n=Object.values(p?.entries||{});for(const l of n)if(!(!l||l.disable||!String(l.content||"").trim()))if(l.constant)c.push(l.content.trim()),u.push({type:"worldbook",book:m.name,title:l.comment||`#${l.uid}`,reason:"常驻"});else{const d=(Array.isArray(l.key)?l.key:[]).map(h=>String(h||"").trim().toLowerCase()).filter(Boolean).find(h=>i.includes(h));d&&(c.push(l.content.trim()),u.push({type:"worldbook",book:m.name,title:l.comment||`#${l.uid}`,reason:`关键词: ${d}`}))}}catch(p){console.warn(`[${J}] 读取附加世界书「${m.name}」跳过:`,p)}return s.lastPromptInjectedSummary=u,{blocks:c,summary:u}}globalThis.PersonaWardrobe_interceptGeneration=async function(t,e,a,o){if(o!=="quiet")try{const{blocks:r}=await ba(Array.isArray(t)?t:[]);if(!r.length||!Array.isArray(t)||t.length===0)return;const i={is_user:!1,is_system:!1,name:"Persona Wardrobe",send_date:Date.now(),mes:r.join(`

`),extra:{isSmallSys:!0,source:J}},c=Math.max(0,t.length-1);t.splice(c,0,i)}catch(r){console.error(`[${J}] 生成拦截器执行异常:`,r)}};function Se(t=null){Yt();const e=document.querySelector("#extensionsMenu"),a=document.querySelector("#extensionsMenuButton");e&&window.getComputedStyle(e).display!=="none"&&(a?a.click():e.style.display="none"),(!s.diskAvatarFetched||!s.diskAvatarSet||s.diskAvatarSet.size===0)&&ft().then(()=>{N(),Wt({force:!0})});const o=Z(),r=pt();t?s.selectedAvatarId=t:(!s.selectedAvatarId||!o.some(c=>c.avatarId===s.selectedAvatarId))&&(s.selectedAvatarId=r||o[0]?.avatarId||null);let i=document.querySelector("#stm_pw_wardrobe_modal");i||(i=document.createElement("div"),i.id="stm_pw_wardrobe_modal",i.className="st-pw-modal-backdrop",document.body.appendChild(i)),Ht(i),Rt(i),i.classList.remove("st-pw-hidden"),Wt({force:!0})}function fa(t,e,a,o){if(!s.multiSelectMode)return"";const r=s.multiSelectedIds.size,i=r===0?"disabled":"";return`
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
          ${(t.groups||[]).map(c=>`<option value="add:${y(c)}">加入分组：${C(c)}</option>`).join("")}
          <option value="__new__">+ 新建分组并加入…</option>
          ${s.activeFilter.startsWith("group:")?`<option value="remove:${y(s.activeFilter.slice(6))}">— 从当前分组「${C(s.activeFilter.slice(6))}」移出 —</option>`:""}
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
          ${o.map(c=>`<option value="${y(c)}">设为主书：${C(c)}</option>`).join("")}
          <option value="__clear_book__">— 解绑主世界书 —</option>
        </select>

        <button type="button" class="menu_button st-pw-mini-btn st-pw-multi-fav-on" ${i} title="批量设为收藏">
          <i class="fa-solid fa-star"></i> 收藏
        </button>
        <button type="button" class="menu_button st-pw-mini-btn st-pw-multi-fav-off" ${i} title="批量取消收藏">
          <i class="fa-regular fa-star"></i> 取消收藏
        </button>
        <button type="button" class="menu_button st-pw-mini-btn st-pw-multi-export" ${i} title="将已勾选的多个 User（含头像、描述、随身设定、状态快照）一键打包导出为分享包">
          <i class="fa-solid fa-file-export"></i> 导出分享包
        </button>
        <button type="button" class="menu_button st-pw-mini-btn st-pw-multi-delete" ${i} title="批量删除已勾选人设（自动保护当前使用中人设与系统默认人设）">
          <i class="fa-solid fa-trash-can"></i> 删除
        </button>
      </div>
    </div>
  `}function At(t,e,{currentGroupName:a=""}={}){const o=!!s.multiSelectMode,r=o&&s.multiSelectedIds.has(t.avatarId),i=!o&&e===t.avatarId,c=t.meta.extraWorldbooks.filter(h=>h.enabled).length,u=t.meta.traits.filter(h=>h.enabled).length,m=Array.isArray(t.meta.presets)?t.meta.presets.length:0,p=Ut(t.avatarId),n=p.charCount>0||p.chatCount>0||p.durationMs>0,l=jt(t.avatarId),d=s.whitePlaceholderIds.has(t.avatarId)&&!s.resolvedExternalAvatars.has(t.avatarId)&&!G().avatarUrlCache?.[t.avatarId];return`
    <div class="st-pw-persona-item ${o?"is-multi-mode":""} ${r?"is-multi-checked":""} ${i?"is-selected":""} ${t.isActive?"is-active-user":""}" data-avatar-id="${y(t.avatarId)}">
      ${o?`<input type="checkbox" class="st-pw-multi-check" data-avatar-id="${y(t.avatarId)}" ${r?"checked":""} aria-label="勾选 ${y(t.name)}" />`:""}
      <img class="st-pw-item-avatar b-loaded loaded ${d?"st-pw-placeholder-pending":""}" src="${y(t.avatarUrl)}" data-real-src="${y(t.avatarUrl)}" data-no-lazy="1" data-loaded="true" data-avatar-id="${y(t.avatarId)}" data-fallback-src="${y(l)}" decoding="async" alt="" />
      <div class="st-pw-item-main">
        <div class="st-pw-item-title-line">
          <span class="st-pw-item-name" title="${y(t.name)}">${C(t.name)}</span>
          ${t.title?`<span class="st-pw-tiny-tag" title="人设称号/副标题：${y(t.title)}">${C(t.title)}</span>`:""}
          ${ta(t.meta,{excludeGroup:a,maxVisible:1})}
          ${t.isLukerCharacterOnly?'<span class="st-pw-tiny-tag" title="Luker 角色卡专属人设 (Character Only)">卡内专属</span>':""}
        </div>
        <div class="st-pw-item-sub-line">
          ${t.lorebook?`<span class="st-pw-item-book">${C(t.lorebook)}</span>`:'<span class="st-pw-muted">未绑书</span>'}
          ${c?`<span>+${c}书</span>`:""}
          ${u?`<span>· ${u}设定</span>`:""}
          ${m?`<span>· ${m}快照</span>`:""}
          ${(t.meta.boundCharacters?.length||0)===1?`<span title="绑定角色：${y(t.meta.boundCharacters[0])}">· 绑:${C(t.meta.boundCharacters[0])}</span>`:(t.meta.boundCharacters?.length||0)>=2?`<span title="${y(t.meta.boundCharacters.join(" / "))}">· 绑${t.meta.boundCharacters.length}卡</span>`:""}
          ${n?`<span class="st-pw-usage-badge" title="已聊 ${p.charCount} 个角色卡 · ${p.chatCount} 个聊天档 · 累计 ${Pe(p.durationMs)}">· ${p.charCount}角/${p.chatCount}档/${xe(p.durationMs)}</span>`:""}
        </div>
      </div>
      <div class="st-pw-item-actions">
        <button type="button" class="st-pw-fav-btn ${t.meta.favorite?"is-fav":""}" data-avatar-id="${y(t.avatarId)}" title="收藏">
          <i class="fa-${t.meta.favorite?"solid":"regular"} fa-star"></i>
        </button>
        ${t.isActive?'<span class="st-pw-active-label">当前</span>':o?"":`<button type="button" class="menu_button st-pw-mini-btn st-pw-use-persona-btn" data-avatar-id="${y(t.avatarId)}">使用</button>`}
      </div>
    </div>
  `}function mt(t,e){return e?[t.name,t.avatarId,t.description,t.lorebook,...rt(t.meta),t.meta.note,...t.meta.tags||[],...t.meta.boundCharacters||[],...(t.meta.extraWorldbooks||[]).map(a=>a.name),...(t.meta.traits||[]).map(a=>`${a.title} ${a.keywords}`)].join(" ").toLowerCase().includes(e):!0}function ga(t,e,a,o){const r=t.filter(h=>h.isLukerCharacterOnly).length,i=t.length-r,c=t.filter(h=>h.meta.favorite).length,u=t.filter(h=>{const w=Ut(h.avatarId);return w.chatCount>0||w.durationMs>0}).length,m=[];s.lastExcludedOrphanCount>0&&m.push(`已过滤 ${s.lastExcludedOrphanCount} 条无头像残留`),s.lastMergedDuplicateCount>0&&m.push(`已合并 ${s.lastMergedDuplicateCount} 条跨卡同名重复`);const p=e.find(h=>h.isCurrentChar)||null,n=e.filter(h=>!h.isCurrentChar),l=n.length>=2,d=s.activeFilter.startsWith("char:")&&(!p||s.activeFilter!==p.id);return`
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
      ${u>0?`
            <button type="button" class="st-pw-filter-pill ${s.activeFilter==="chatted"?"active":""}" data-filter="chatted" title="有过聊天档记录的 User">
              已聊过 (${u})
            </button>
          `:""}
      <button type="button" class="st-pw-filter-pill ${s.activeFilter==="fav"?"active":""}" data-filter="fav">
        收藏 (${c})
      </button>
      ${p?`
            <button type="button" class="st-pw-filter-pill ${s.activeFilter===p.id?"active":""}" data-filter="${y(p.id)}" title="当前打开角色绑定的 User">
              <i class="fa-solid fa-user-tag"></i> ${C(p.name)} (${p.members.length})
            </button>
          `:""}
      ${l?`
            <select class="text_pole st-pw-char-filter-select ${d?"is-active-select":""}" title="按绑定角色筛选 User（避免大量连线角色撑满屏幕）">
              <option value="all">按角色筛选 (${e.length})…</option>
              ${e.map(h=>`<option value="${y(h.id)}" ${s.activeFilter===h.id?"selected":""}>${h.isCurrentChar?"★ ":""}${C(h.name)} (${h.members.length})</option>`).join("")}
            </select>
          `:n.map(h=>`
                  <button type="button" class="st-pw-filter-pill ${s.activeFilter===h.id?"active":""}" data-filter="${y(h.id)}" title="角色绑定的 User 自动分组">
                    <i class="fa-solid fa-user-tag"></i> ${C(h.name)} (${h.members.length})
                  </button>
                `).join("")}
      ${(()=>{const h=ae(a),w=s.activeFilter.startsWith("group:")||s.activeFilter.startsWith("gparent:");return h.length<=3&&a.length<=4?h.map(b=>b.kind==="parent"?`
                  <button type="button" class="st-pw-filter-pill ${s.activeFilter===b.sectionId?"active":""}" data-filter="${y(b.sectionId)}" title="筛选大类「${y(b.parentName)}」及其全部子分组">
                    <i class="fa-regular fa-folder-open"></i> ${C(b.parentName)} (${b.uniqueCount})
                  </button>
                `:`
                  <button type="button" class="st-pw-filter-pill ${s.activeFilter===b.group.id?"active":""}" data-filter="${y(b.group.id)}">
                    ${C(b.group.name)} (${b.group.members.length})
                  </button>
                `).join(""):`
          <select class="text_pole st-pw-char-filter-select st-pw-group-filter-select ${w?"is-active-select":""}" title="按自定义大类或子分组筛选 User">
            <option value="all">按分组筛选 (${a.length})…</option>
            ${h.map(b=>{if(b.kind==="leaf")return`<option value="${y(b.group.id)}" ${s.activeFilter===b.group.id?"selected":""}>📁 ${C(b.group.name)} (${b.group.members.length})</option>`;const g=`<option value="${y(b.sectionId)}" ${s.activeFilter===b.sectionId?"selected":""}>📁 ${C(b.parentName)} · 全部 (${b.uniqueCount})</option>`,v=b.children.map(f=>`<option value="${y(f.group.id)}" ${s.activeFilter===f.group.id?"selected":""}>　├ 📂 ${C(f.childName)} (${f.group.members.length})</option>`).join("");return g+v}).join("")}
          </select>
        `})()}
      ${(e.length>0||a.length>0)&&o.length>0?`<button type="button" class="st-pw-filter-pill ${s.activeFilter==="ungrouped"?"active":""}" data-filter="ungrouped">未分组 (${o.length})</button>`:""}
    </div>
    ${m.length>0?`<div class="st-pw-dedup-notice">${C(m.join(" · "))}</div>`:""}
  `}function wa({mode:t="inline",searchId:e,charSelectId:a,targetPersona:o,hostChars:r,currentCharName:i,settings:c,sameNameBuckets:u=[]}){const m=t==="inline",p=m?"st-pw-inline-create-btn":"st-pw-modal-create-btn",n=m?"st-pw-inline-upload-btn":"st-pw-modal-upload-btn",l=m?"st-pw-inline-add-group-btn":"st-pw-add-group-btn",d=c.sortBy||"default",h=c.viewMode||"standard",w=Array.isArray(u)?u.length:0;return`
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
      <input type="text" id="${y(e)}" class="text_pole st-pw-sidebar-search" placeholder="搜索人设、分组、世界书…" value="${y(s.searchQuery)}" autocomplete="off" />
      <button type="button" class="menu_button st-pw-mini-btn st-pw-toggle-multi-btn ${s.multiSelectMode?"is-active-mode":""}" title="开启多选模式，批量移入分组、绑卡、绑世界书、导出分享包或删除">
        ${s.multiSelectMode?`完成${s.multiSelectedIds.size>0?` (${s.multiSelectedIds.size})`:""}`:"多选"}
      </button>
      <button type="button" class="menu_button st-pw-mini-btn st-pw-primary-btn ${p}" title="新建人设">
        + 新建
      </button>
      <button type="button" class="menu_button st-pw-mini-btn st-pw-toggle-more-tools-btn ${s.showLeftMoreTools?"is-active-mode":""}" title="更多工具（导入/导出、扫描聊天统计、同名成组、展开收起分组、更换头像等）">
        <i class="fa-solid fa-ellipsis"></i>
      </button>
    </div>

    ${s.showLeftMoreTools?`
          <div class="st-pw-left-more-drawer">
            <div class="st-pw-left-more-btns">
              <button type="button" class="menu_button st-pw-mini-btn ${n}" title="上传头像直接新建人设">
                <i class="fa-solid fa-image"></i> 头像新建
              </button>
              ${o?`
                    <button type="button" class="menu_button st-pw-mini-btn st-pw-change-avatar-btn" data-avatar-id="${y(o.avatarId)}" title="更换当前选中人设的头像">
                      <i class="fa-solid fa-camera-rotate"></i> 换头像
                    </button>
                    <button type="button" class="menu_button st-pw-mini-btn st-pw-export-persona-btn" data-avatar-id="${y(o.avatarId)}" title="将当前人设连同头像、描述、随身设定与快照导出为分享包">
                      <i class="fa-solid fa-file-export"></i> 导出当前
                    </button>
                  `:""}
              <button type="button" class="menu_button st-pw-mini-btn st-pw-import-share-pack-btn" title="导入单人设或多选人设分享包 (.json)">
                <i class="fa-solid fa-file-import"></i> 导入分享包
              </button>
              <button type="button" class="menu_button st-pw-mini-btn st-pw-scan-history-btn" ${s.isScanningHistory?"disabled":""} title="扫描全部历史聊天存档的使用时长与场次">
                <i class="fa-solid fa-${s.isScanningHistory?"spinner fa-spin":"chart-simple"}"></i> ${s.isScanningHistory?C(s.scanProgressText||"扫描中…"):"扫描统计"}
              </button>
              <button type="button" class="menu_button st-pw-mini-btn st-pw-toggle-samename-btn ${c.autoGroupSameName?"is-active-mode":""}" title="开启后，名字相同的多个人设（≥2 个同名）将自动归为一组">
                <i class="fa-solid fa-user-group"></i> 同名成组${w>0?` (${w})`:""}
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
                ${r.filter(b=>b.name!==i).map(b=>`<option value="${y(b.name)}">${C(b.name)}</option>`).join("")}
              </select>
            </div>
          </div>
        `:""}

    <div class="st-pw-list-prefs-bar">
      <select class="text_pole st-pw-sort-select" title="选择人设排序方式">
        <option value="default" ${d==="default"?"selected":""}>排序：默认</option>
        <option value="recent" ${d==="recent"?"selected":""}>排序：最近使用</option>
        <option value="duration" ${d==="duration"?"selected":""}>排序：聊天时长</option>
        <option value="chats" ${d==="chats"?"selected":""}>排序：聊天档数</option>
        <option value="fav" ${d==="fav"?"selected":""}>排序：收藏优先</option>
        <option value="name" ${d==="name"?"selected":""}>排序：名称 A-Z</option>
      </select>
      <div class="st-pw-view-seg" role="group" aria-label="列表视图切换">
        <button type="button" class="st-pw-view-seg-btn ${h==="standard"?"active":""}" data-view-mode="standard" title="标准卡片"><i class="fa-solid fa-bars"></i></button>
        <button type="button" class="st-pw-view-seg-btn ${h==="compact"?"active":""}" data-view-mode="compact" title="紧凑单行"><i class="fa-solid fa-grip-lines"></i></button>
        <button type="button" class="st-pw-view-seg-btn ${h==="grid"?"active":""}" data-view-mode="grid" title="头像宫格"><i class="fa-solid fa-border-all"></i></button>
      </div>
      <button type="button" class="menu_button st-pw-mini-btn ${l}" title="新建自定义分组">
        + 新建组
      </button>
    </div>
  `}function Wt({force:t=!1}={}){const e=document.querySelector("#stm_pw_wardrobe_modal");if(!e||e.classList.contains("st-pw-hidden")||!t&&document.activeElement&&e.contains(document.activeElement)&&(document.activeElement.tagName==="INPUT"||document.activeElement.tagName==="TEXTAREA"||document.activeElement.tagName==="SELECT")&&document.activeElement.type!=="checkbox")return;const a=G(),o=Z(),r=Ue(),i=oe(),c=Lt()?.name||"",{characterGroups:u,customGroups:m,ungroupedMembers:p,sameNameBuckets:n}=Vt(o),l=o.find(q=>q.isActive)||null,d=o.find(q=>q.avatarId===s.selectedAvatarId)||l||o[0]||null;if(d&&s.selectedAvatarId!==d.avatarId&&(s.selectedAvatarId=d.avatarId),s.activeFilter.startsWith("char:")&&!u.some(q=>q.id===s.activeFilter)&&(s.activeFilter="all"),s.activeFilter.startsWith("group:")&&!m.some(q=>q.id===s.activeFilter)&&(s.activeFilter="all"),s.activeFilter.startsWith("gparent:")){const q=s.activeFilter.slice(8);m.some(Y=>at(Y.name).parent===q)||(s.activeFilter="all")}const h=s.searchQuery.trim().toLowerCase(),w=l?l.meta:null,b=w?w.extraWorldbooks.filter(q=>q.enabled&&q.name):[],g=w?w.traits.filter(q=>q.enabled&&String(q.content||"").trim()):[],v=e.classList.contains("stm-embedded-wardrobe"),f=v?s.inlineDetail:null;if(f){const{avatarId:q,name:Y,title:X,avatarUrl:H}=d??{};f.select(d?{avatarId:q,name:Y,title:X,avatarUrl:H}:null)}const _=`
    <div class="st-pw-wardrobe-dialog" role="dialog" aria-modal="true">
      <div class="st-pw-modal-header">
        <div class="st-pw-header-left">
          ${v?"":'<span class="st-pw-modal-title">人设管理</span>'}
          <span class="st-pw-header-meta">当前生效：<strong>${C(l?l.name:"无")}</strong></span>
          ${l?.lorebook?`
                <span class="st-pw-header-divider">·</span>
                <span class="st-pw-header-meta">世界书：<strong>${C(l.lorebook)}</strong></span>
                <button type="button" class="menu_button st-pw-mini-btn st-pw-act-popup-book" data-book="${y(l.lorebook)}">条目</button>
                <button type="button" class="menu_button st-pw-mini-btn st-pw-act-jump-book" data-book="${y(l.lorebook)}">跳转</button>
              `:""}
          ${b.length||g.length?`<span class="st-pw-header-divider">·</span><span class="st-pw-header-meta">附加书 ${b.length} · 随身设定 ${g.length}</span>`:""}
        </div>
        <div class="st-pw-modal-header-actions">
          ${v?"":`
                <button type="button" class="menu_button st-pw-mini-btn st-pw-import-share-pack-btn" title="导入单人设或多选人设分享包 (.json)">
                  导入分享
                </button>
                <button type="button" class="menu_button st-pw-mini-btn st-pw-scan-history-btn" ${s.isScanningHistory?"disabled":""}>
                  ${s.isScanningHistory?C(s.scanProgressText||"扫描中…"):"扫描统计"}
                </button>
              `}
          <button type="button" class="menu_button st-pw-mini-btn st-pw-preview-active-prompt-btn">生效预览</button>
          <button type="button" class="menu_button st-pw-mini-btn st-pw-refresh-host-btn" title="同步列表"><i class="fa-solid fa-rotate"></i></button>
          <button type="button" class="menu_button st-pw-mini-btn st-pw-close-wardrobe-btn" title="关闭"><i class="fa-solid fa-xmark"></i> 关闭</button>
        </div>
      </div>

      <div class="st-pw-workbench">
        <aside class="st-pw-sidebar">
          ${wa({mode:"modal",searchId:"st_pw_search_input",charSelectId:"st_pw_create_char_group_select",targetPersona:d,hostChars:i,currentCharName:c,settings:a,sameNameBuckets:n})}

          ${ga(o,u,m,p)}
          ${fa(a,i,c,r)}

          <!-- 分组树列表：同一角色下绑的多个 User 自动归在一组，自定义组也自动归在一组 -->
          <div class="st-pw-persona-list is-view-${y(a.viewMode||"standard")}">
            ${ka(o,d?.avatarId,u,m,p,h)}
          </div>
        </aside>

        <main class="st-pw-detail-pane">
          ${d?f?"<div data-st-pw-inline-detail></div>":ss(d,r,i,c,a):'<div class="st-pw-empty-state">未选择 User</div>'}
        </main>
      </div>
    </div>
  `;if(e.childElementCount>0&&_===s.lastModalRenderedHtml)return;const $=e.querySelector(".st-pw-persona-list"),k=e.querySelector(".st-pw-detail-pane"),T=$?$.scrollTop:s.savedModalListScrollTop,E=k?k.scrollTop:s.savedModalDetailScrollTop;s.lastModalRenderedHtml=_,e.innerHTML=_,f&&e.querySelector("[data-st-pw-inline-detail]")?.append(f.element),Rt(e),Be(e,d,o);const I=e.querySelector(".st-pw-persona-list"),P=e.querySelector(".st-pw-detail-pane");I&&(I.scrollTop=T,I.addEventListener("scroll",()=>{s.savedModalListScrollTop=I.scrollTop},{passive:!0})),P&&(P.scrollTop=E,P.addEventListener("scroll",()=>{s.savedModalDetailScrollTop=P.scrollTop},{passive:!0}))}function va(t,e,a){return`
    <div class="st-pw-batch-box">
      <div class="st-pw-batch-head">
        <span>勾选要归入「<strong>${C(e)}</strong>」的 User：</span>
        <button type="button" class="st-pw-link-btn st-pw-close-batch">完成</button>
      </div>
      <div class="st-pw-batch-list">
        ${a.map(o=>{const r=t==="character"?o.meta.boundCharacters.some(i=>i.toLowerCase()===e.toLowerCase()):Te(o.meta,e);return`
              <label class="st-pw-batch-item">
                <input type="checkbox" class="st-pw-batch-check" data-target-type="${y(t)}" data-target-name="${y(e)}" data-avatar-id="${y(o.avatarId)}" ${r?"checked":""} />
                <span>${C(o.name)}</span>
              </label>
            `}).join("")}
      </div>
    </div>
  `}function ya(t,e){const a=rt(t?.meta),o=(e.groups||[]).filter(r=>!a.includes(r));return`
    <div class="st-pw-char-chips-row st-pw-group-chips-row">
      ${a.length===0?'<span class="st-pw-muted" style="font-size:0.82rem;">未加入自定义分组</span>':a.map(r=>`
                  <span class="st-pw-char-chip st-pw-group-chip">
                    <span class="st-pw-group-chip-jump" data-group="${y(r)}" title="点击在左侧筛选该分组下的所有 User"><i class="fa-regular fa-folder" style="opacity:0.75;margin-right:3px;"></i>${C(r)}</span>
                    <button type="button" class="st-pw-chip-remove st-pw-group-chip-remove" data-group="${y(r)}" title="从分组「${y(r)}」移出">×</button>
                  </span>
                `).join("")}
      <select id="st_pw_detail_group" class="text_pole st-pw-char-add-select" title="将此 User 加入自定义分组（支持同时属于多个分组）">
        <option value="">+ 加入自定义分组…</option>
        ${o.map(r=>`<option value="add:${y(r)}">加入分组：${C(r)}</option>`).join("")}
        <option value="__new__">+ 新建自定义分组…</option>
        ${a.length>=2?`<option value="__clear_all__">— 清空所属分组 (${a.length}) —</option>`:""}
      </select>
    </div>
  `}function xt({mode:t="create_group",targetName:e="",presetParent:a="",preselectedIds:o=[],draftParent:r=void 0,draftCustomParent:i="",draftGroupName:c=void 0,onSaved:u=null}={}){const m=G(),p=lt(Z(),m.sortBy||"default"),n=String(e||"").trim(),l=String(a||"").split("/")[0].trim(),d=t==="create_group",h=t==="edit_group",w=t==="edit_group_meta",b=t==="edit_character",g=d||h||w,v=at(n),f=qa(m).filter(S=>d?!0:v.isSubgroup||S!==n);l&&!f.includes(l)&&f.unshift(l),v.isSubgroup&&v.parent&&!f.includes(v.parent)&&f.unshift(v.parent);const _=r!==void 0?String(r):d?l:v.isSubgroup?v.parent:"",$=String(i||""),k=c!==void 0?String(c):d?"":v.isSubgroup?v.child:v.fullName,T=ve(p),E=new Set(o.filter(Boolean));if((h||w)&&n){const S=(v.isSubgroup?v.child:v.fullName).toLowerCase();for(const x of p)(Te(x.meta,n)||m.autoGroupSameName&&He(x.name).toLowerCase()===S)&&E.add(x.avatarId)}else if(b&&n){const S=n.toLowerCase();for(const x of p)x.meta.boundCharacters.some(Q=>Q.toLowerCase()===S)&&E.add(x.avatarId)}const I=new Set(E);let P="",q="all",Y="",X=[],H=document.querySelector("#st_pw_group_member_modal");H||(H=document.createElement("div"),H.id="st_pw_group_member_modal",H.className="st-pw-modal-backdrop st-pw-group-picker-backdrop",document.body.appendChild(H)),Ht(H),H.classList.remove("st-pw-hidden");const j=d?"新建分组并选择成员":w?`编辑分组「${n}」`:b?`管理角色「${n}」绑定的 User`:`编辑分组「${n}」与成员`,V=p.filter(S=>rt(S.meta).length===0).length,ot=p.filter(S=>S.meta.favorite).length,st=_==="__custom_parent__",L=!d&&v.isSubgroup?`上级大类：无（移出「${C(v.parent)}」，恢复为一级分组）`:"上级大类：无（作为一级独立分组）";H.innerHTML=`
    <div class="st-pw-group-picker-dialog ${w?"st-pw-gp-meta-only-dialog":""}" role="dialog" aria-modal="true" aria-label="${y(j)}">
      <div class="st-pw-modal-header">
        <div class="st-pw-header-left">
          <span class="st-pw-modal-title">${C(j)}</span>
        </div>
        <div class="st-pw-modal-header-actions">
          <button type="button" class="menu_button st-pw-mini-btn st-pw-gp-close-btn" title="关闭"><i class="fa-solid fa-xmark"></i> 关闭</button>
        </div>
      </div>

      <div class="st-pw-gp-controls">
        ${g?`
              <div class="st-pw-gp-name-wrap">
                <div class="st-pw-gp-field-head">
                  <span class="st-pw-gp-field-label">所属上级大类</span>
                  <button type="button" class="st-pw-link-btn st-pw-gp-quick-new-parent" title="创建一个新的上级大类文件夹并将当前分组放进去">+ 新建大类</button>
                </div>
                <div class="st-pw-gp-parent-row">
                  <select id="st_pw_gp_parent_select" class="text_pole st-pw-gp-parent-select" title="选择已有上级大类、新建上级大类，或设为一级独立分组">
                    <option value="" ${_?"":"selected"}>${L}</option>
                    ${f.map(S=>`<option value="${y(S)}" ${_===S?"selected":""}>📁 归入大类：${C(S)}</option>`).join("")}
                    <option value="__custom_parent__" ${st?"selected":""}>+ 新建上级大类…</option>
                  </select>
                  <input type="text" id="st_pw_gp_custom_parent" class="text_pole st-pw-gp-custom-parent ${st?"":"st-pw-hidden"}" placeholder="输入新大类名称（如：古风）…" value="${y($)}" autocomplete="off" />
                </div>
                <div class="st-pw-gp-field-head">
                  <span class="st-pw-gp-field-label">分组名称</span>
                  <span class="st-pw-gp-path-preview"></span>
                </div>
                <input type="text" id="st_pw_gp_group_name" class="text_pole st-pw-gp-name-input" placeholder="${_&&!st?`在「${y(_)}」下输入子分组名称…`:"输入组名（也可直接写 大类/子组，如：古风/仙侠）…"}" value="${y(k)}" autocomplete="off" />
                <div class="st-pw-gp-name-err st-pw-hidden">请先填写分组名称</div>
                ${!w&&T.length>0?`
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

        ${w?"":`
              <div class="st-pw-gp-search-row">
                <div class="st-pw-gp-search-input-wrap">
                  <i class="fa-solid fa-magnifying-glass st-pw-gp-search-icon"></i>
                  <input type="text" id="st_pw_gp_search" class="text_pole st-pw-gp-search-input" placeholder="搜索 User 名称、分组、标签、世界书或角色…" autocomplete="off" />
                  <button type="button" class="st-pw-gp-search-clear st-pw-hidden" title="清空搜索">×</button>
                </div>
              </div>

              <div class="st-pw-gp-toolbar-row">
                <div class="st-pw-group-tabs st-pw-gp-tabs">
                  <button type="button" class="st-pw-filter-pill active" data-gp-tab="all">全部 (${p.length})</button>
                  <button type="button" class="st-pw-filter-pill" data-gp-tab="checked">已选 (<span class="st-pw-gp-tab-checked-num">${I.size}</span>)</button>
                  <button type="button" class="st-pw-filter-pill" data-gp-tab="ungrouped">未分组 (${V})</button>
                  ${ot>0?`<button type="button" class="st-pw-filter-pill" data-gp-tab="fav">收藏 (${ot})</button>`:""}
                </div>
                <div class="st-pw-gp-batch-btns">
                  <button type="button" class="menu_button st-pw-mini-btn st-pw-gp-select-visible">全选当前</button>
                  <button type="button" class="menu_button st-pw-mini-btn st-pw-gp-clear-visible">取消当前</button>
                </div>
              </div>

              <div class="st-pw-gp-subhint">
                ${b?"默认多选：点击整行即可勾选/取消绑定到此角色（支持 Shift 连选）":"默认多选：点击整行即可勾选，同一个 User 可同时放进多个分组（不会从原分组移出）"}
              </div>
            `}
      </div>

      ${w?"":'<div class="st-pw-gp-list"></div>'}

      <div class="st-pw-gp-footer">
        ${w?`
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
  `;const O=H.querySelector(".st-pw-gp-list"),K=H.querySelector("#st_pw_gp_parent_select"),W=H.querySelector("#st_pw_gp_custom_parent"),_t=H.querySelector(".st-pw-gp-quick-new-parent"),wt=H.querySelector(".st-pw-gp-path-preview"),tt=H.querySelector("#st_pw_gp_group_name"),A=H.querySelector(".st-pw-gp-name-err"),R=H.querySelector("#st_pw_gp_search"),B=H.querySelector(".st-pw-gp-search-clear"),D=H.querySelector(".st-pw-gp-confirm-btn");function et(){if(!wt)return;let S="";K&&(K.value==="__custom_parent__"?S=String(W?.value||"").replaceAll("/","·").trim():S=String(K.value||"").trim());const x=String(tt?.value||"").trim();if(K?.value==="__custom_parent__"&&!S){wt.textContent=`待输入新大类名称 ▸ 📂 ${x.replaceAll("/","·")||"子分组"}`;return}if(S){wt.textContent=`保存后：📁 ${S} / 📂 ${x.replaceAll("/","·")||"子分组"}`;return}if(x.includes("/")){const Q=at(x);if(Q.isSubgroup){wt.textContent=`保存后：📁 ${Q.parent} / 📂 ${Q.child}`;return}}wt.textContent=`保存后：📁 ${x||"未命名"}（一级分组）`}K?.addEventListener("change",()=>{const S=K.value==="__custom_parent__";W?.classList.toggle("st-pw-hidden",!S),W?.classList.remove("st-pw-input-invalid"),A?.classList.add("st-pw-hidden"),et(),S?W?.focus():tt&&(tt.placeholder=K.value?`在「${K.value}」下输入子分组名称…`:"输入组名（也可直接写 大类/子组，如：古风/仙侠）…",tt.focus())}),_t?.addEventListener("click",()=>{K&&(K.value="__custom_parent__",W?.classList.remove("st-pw-hidden"),W?.classList.remove("st-pw-input-invalid"),et(),W?.focus())}),W?.addEventListener("input",()=>{W.classList.remove("st-pw-input-invalid"),A?.classList.add("st-pw-hidden"),et()}),W?.addEventListener("keydown",S=>{S.key==="Enter"&&(S.preventDefault(),tt&&!tt.value.trim()?tt.focus():D?.click())}),H.querySelectorAll(".st-pw-gp-samename-chip[data-samename]").forEach(S=>{S.addEventListener("click",()=>{const x=S.getAttribute("data-samename")||"";if(!x)return;const Q=T.find(ht=>ht.keyLower===x.toLowerCase());if(tt&&(tt.value=x,tt.classList.remove("st-pw-input-invalid"),A?.classList.add("st-pw-hidden"),et()),Q){I.clear();for(const ht of Q.members)I.add(ht.avatarId);dt()}})}),H.querySelector(".st-pw-gp-auto-all-samename")?.addEventListener("click",()=>{m.autoGroupSameName=!0;const{groupCount:S,memberCount:x}=Ha(p),Q=document.querySelector("#st_pw_auto_group_samename");Q&&(Q.checked=!0),qt(),U(),S>0&&globalThis.toastr?.success?.(`已按同名自动创建/归并 ${S} 个分组（共整理 ${x} 个同名 User）`)}),H.querySelector(".st-pw-gp-switch-members")?.addEventListener("click",()=>{xt({mode:"edit_group",targetName:n,draftParent:K?K.value:"",draftCustomParent:W?W.value:"",draftGroupName:tt?tt.value:k,onSaved:u})});function ct(){if(K?.value==="__custom_parent__"&&!String(W?.value||"").replaceAll("/","·").trim())return A&&(A.textContent="请先输入新上级大类名称（若不需要大类，可将下拉框切回「无」）",A.classList.remove("st-pw-hidden")),W?.classList.add("st-pw-input-invalid"),W?.focus(),globalThis.toastr?.warning?.("请先输入新上级大类名称"),null;const S=String(tt?.value||"").trim();if(!S)return A&&(A.textContent="请先填写分组名称",A.classList.remove("st-pw-hidden")),tt?.classList.add("st-pw-input-invalid"),tt?.focus(),globalThis.toastr?.warning?.("请先输入分组名称"),null;let x="";K&&(K.value==="__custom_parent__"?x=String(W?.value||"").replaceAll("/","·").trim():x=String(K.value||"").trim());const Q=x?`${x}/${S.replaceAll("/","·").trim()}`:S;return It(Q)||null}function it(){const S=P.trim().toLowerCase();return p.filter(x=>q==="checked"&&!I.has(x.avatarId)||q==="ungrouped"&&rt(x.meta).length>0||q==="fav"&&!x.meta.favorite?!1:mt(x,S))}function vt(){const S=I.size;H.querySelectorAll(".st-pw-gp-count-num, .st-pw-gp-tab-checked-num").forEach(x=>{x.textContent=String(S)}),H.querySelectorAll("[data-gp-tab]").forEach(x=>{x.classList.toggle("active",x.getAttribute("data-gp-tab")===q)}),D&&(d?D.innerHTML=S>0?`<i class="fa-solid fa-check"></i> 创建并加入 (${S})`:'<i class="fa-solid fa-folder-plus"></i> 创建空分组':w?D.innerHTML='<i class="fa-solid fa-check"></i> 保存修改':h?D.innerHTML=`<i class="fa-solid fa-check"></i> 保存修改 (${S})`:D.innerHTML=`<i class="fa-solid fa-check"></i> 保存成员 (${S})`)}function dt(){if(vt(),!O)return;const S=it();if(X=S.map(x=>x.avatarId),S.length===0){O.innerHTML=`<div class="st-pw-empty-state">${P.trim()?"没有匹配当前搜索词的 User，试试换个关键词":q==="checked"?"暂未勾选任何 User，切回「全部」点击任意行即可多选":"当前筛选下暂无 User"}</div>`;return}O.innerHTML=S.map(x=>{const Q=I.has(x.avatarId),ht=jt(x.avatarId),bt=rt(x.meta),$t=h&&n?bt.filter(be=>be!==n):bt,Mt=$t.slice(0,2),Nt=$t.length-Mt.length,Xt=Mt.map(be=>`<span class="st-pw-tiny-tag">${h?`也在:${C(be)}`:C(be)}</span>`).join("")+(Nt>0?`<span class="st-pw-tiny-tag" title="${y($t.join(" / "))}">+${Nt}组</span>`:""),Bt=x.meta.boundCharacters?.length||0,he=[];return he.push(x.lorebook?`<span class="st-pw-item-book">${C(x.lorebook)}</span>`:'<span class="st-pw-muted">未绑书</span>'),Bt>0&&he.push(`<span>· 绑${Bt}卡${Bt===1?`(${C(x.meta.boundCharacters[0])})`:""}</span>`),x.meta.tags?.length&&he.push(`<span class="st-pw-muted">· #${C(x.meta.tags.slice(0,2).join(" #"))}</span>`),`
          <div class="st-pw-gp-item ${Q?"is-checked":""}" data-avatar-id="${y(x.avatarId)}">
            <input type="checkbox" class="st-pw-gp-check" data-avatar-id="${y(x.avatarId)}" ${Q?"checked":""} aria-label="勾选 ${y(x.name)}" />
            <img class="st-pw-item-avatar st-pw-gp-avatar b-loaded loaded" src="${y(x.avatarUrl)}" data-real-src="${y(x.avatarUrl)}" data-no-lazy="1" data-loaded="true" data-avatar-id="${y(x.avatarId)}" data-fallback-src="${y(ht)}" decoding="async" alt="" />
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
        `}).join(""),Rt(O)}function Zt(S,x,Q=!1){if(!S||!O)return;const ht=typeof x=="boolean"?x:!I.has(S);if(Q&&Y&&Y!==S){const bt=X.indexOf(Y),$t=X.indexOf(S);if(bt!==-1&&$t!==-1){const[Mt,Nt]=bt<$t?[bt,$t]:[$t,bt];for(let Xt=Mt;Xt<=Nt;Xt++){const Bt=X[Xt];ht?I.add(Bt):I.delete(Bt)}}else ht?I.add(S):I.delete(S)}else ht?I.add(S):I.delete(S);if(Y=S,q==="checked"&&!ht){const bt=O.scrollTop;dt(),O.scrollTop=bt;return}O.querySelectorAll(".st-pw-gp-item").forEach(bt=>{const $t=bt.getAttribute("data-avatar-id"),Mt=I.has($t);bt.classList.toggle("is-checked",Mt);const Nt=bt.querySelector(".st-pw-gp-check");Nt&&Nt.checked!==Mt&&(Nt.checked=Mt)}),vt()}const qt=()=>{H.classList.add("st-pw-hidden")};H.querySelector(".st-pw-gp-close-btn")?.addEventListener("click",qt),H.querySelector(".st-pw-gp-cancel-btn")?.addEventListener("click",qt),tt?.addEventListener("input",()=>{A?.classList.add("st-pw-hidden"),tt.classList.remove("st-pw-input-invalid"),et()}),tt?.addEventListener("keydown",S=>{S.key==="Enter"&&(S.preventDefault(),d&&I.size===0&&R?R.focus():D?.click())});let ke=!1;R?.addEventListener("compositionstart",()=>{ke=!0}),R?.addEventListener("compositionend",S=>{ke=!1,P=S.target.value||"",B?.classList.toggle("st-pw-hidden",!P),O&&(O.scrollTop=0),dt()}),R?.addEventListener("input",S=>{P=S.target.value||"",B?.classList.toggle("st-pw-hidden",!P),!ke&&(O&&(O.scrollTop=0),dt())}),B?.addEventListener("click",()=>{P="",R&&(R.value="",R.focus()),B.classList.add("st-pw-hidden"),O&&(O.scrollTop=0),dt()}),H.querySelectorAll("[data-gp-tab]").forEach(S=>{S.addEventListener("click",()=>{const x=S.getAttribute("data-gp-tab")||"all";q!==x&&(q=x,O&&(O.scrollTop=0),dt())})}),H.querySelector(".st-pw-gp-select-visible")?.addEventListener("click",()=>{if(O){for(const S of X)I.add(S);O.querySelectorAll(".st-pw-gp-item").forEach(S=>{S.classList.add("is-checked");const x=S.querySelector(".st-pw-gp-check");x&&(x.checked=!0)}),vt()}}),H.querySelector(".st-pw-gp-clear-visible")?.addEventListener("click",()=>{if(O){for(const S of X)I.delete(S);if(q==="checked"){dt();return}O.querySelectorAll(".st-pw-gp-item").forEach(S=>{S.classList.remove("is-checked");const x=S.querySelector(".st-pw-gp-check");x&&(x.checked=!1)}),vt()}}),O?.addEventListener("click",S=>{const x=S.target.closest(".st-pw-gp-item");if(!x)return;const Q=x.getAttribute("data-avatar-id");Q&&(S.target.classList.contains("st-pw-gp-check")?Zt(Q,S.target.checked,!!S.shiftKey):(S.preventDefault(),Zt(Q,!I.has(Q),!!S.shiftKey)))}),D?.addEventListener("click",async()=>{if(d){const S=ct();if(!S)return;m.groups.includes(S)||m.groups.push(S);for(const Q of I)zt(nt(Q),S);const x=at(S);if(Array.isArray(m.excludedAutoSameNames)){const Q=new Set([S.toLowerCase(),(x.child||x.fullName).toLowerCase()]);m.excludedAutoSameNames=m.excludedAutoSameNames.filter(ht=>!Q.has(String(ht||"").trim().toLowerCase()))}s.batchAssignTarget=null,x.isSubgroup&&s.collapsedSections.delete(`gparent:${x.parent}`),s.collapsedSections.delete(`group:${S}`),gt(),N(),M(),qt(),U(),u?.(S,[...I]),globalThis.toastr?.success?.(I.size>0?`已创建分组「${S}」并加入 ${I.size} 个 User`:`已创建分组「${S}」`);return}if(w&&n){const S=ct();if(!S)return;if(S===n){qt();return}Ee(new Map([[n,S]]));const x=at(S);s.batchAssignTarget=null,gt(),N(),M(),qt(),U(),u?.(S,[...I]),globalThis.toastr?.success?.(!v.isSubgroup&&x.isSubgroup?`已将「${n}」归入大类「${x.parent}」`:v.isSubgroup&&!x.isSubgroup?`已将「${S}」移出大类，恢复为一级分组`:`已更新分组为「${S}」`);return}if(h&&n){const S=ct();if(!S)return;S!==n?Ee(new Map([[n,S]])):m.groups.includes(S)||m.groups.push(S);for(const Q of p){const ht=nt(Q.avatarId),bt=E.has(Q.avatarId);I.has(Q.avatarId)?zt(ht,S):(S===n||bt)&&se(ht,S)}const x=at(S);s.batchAssignTarget=null,x.isSubgroup&&s.collapsedSections.delete(`gparent:${x.parent}`),s.collapsedSections.delete(`group:${S}`),gt(),N(),M(),qt(),U(),u?.(S,[...I]),globalThis.toastr?.success?.(`已保存分组「${S}」（共 ${I.size} 人）`);return}if(b&&n){D.disabled=!0;for(const S of p){const x=E.has(S.avatarId),Q=I.has(S.avatarId);!x&&Q?await Et(S.avatarId,n,{skipRefresh:!0}):x&&!Q&&await Kt(S.avatarId,n,{skipRefresh:!0})}s.batchAssignTarget=null,s.collapsedSections.delete(`char:${n}`),gt(),N(),M(),qt(),U(),u?.(n,[...I]),globalThis.toastr?.success?.(`已更新角色「${n}」绑定的 User（共 ${I.size} 人）`)}}),et(),dt(),requestAnimationFrame(()=>{st&&W?W.focus({preventScroll:!0}):(d||w)&&tt?tt.focus({preventScroll:!0}):R&&R.focus({preventScroll:!0})})}function as(t){const e=String(t||"").trim();if(!e)return;const a=Z(),{customGroups:o}=Vt(a),r=new Map;for(const g of o){const v=at(g.name);v.isSubgroup&&r.set(v.parent,(r.get(v.parent)||0)+1)}const i=o.filter(g=>{const v=at(g.name);return v.isSubgroup&&v.parent===e}),c=o.filter(g=>!at(g.name).isSubgroup&&g.name!==e&&!(r.get(g.name)>0)),u=[...i.map(g=>({fullName:g.name,displayName:at(g.name).child,memberCount:g.members.length,wasChild:!0})),...c.map(g=>({fullName:g.name,displayName:g.name,memberCount:g.members.length,wasChild:!1}))],m=new Set(i.map(g=>g.name));let p=document.querySelector("#st_pw_group_member_modal");p||(p=document.createElement("div"),p.id="st_pw_group_member_modal",p.className="st-pw-modal-backdrop st-pw-group-picker-backdrop",document.body.appendChild(p)),Ht(p),p.classList.remove("st-pw-hidden");const n=`编辑大类文件夹「${e}」`;p.innerHTML=`
    <div class="st-pw-group-picker-dialog" role="dialog" aria-modal="true" aria-label="${y(n)}">
      <div class="st-pw-modal-header">
        <div class="st-pw-header-left">
          <span class="st-pw-modal-title">${C(n)}</span>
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
        ${u.length===0?'<div class="st-pw-empty-state">暂无可调整的子分组或独立分组</div>':u.map(g=>{const v=m.has(g.fullName);return`
                    <div class="st-pw-gp-item ${v?"is-checked":""}" data-folder-name="${y(g.fullName)}">
                      <input type="checkbox" class="st-pw-gp-check" data-folder-name="${y(g.fullName)}" ${v?"checked":""} />
                      <div class="st-pw-item-main">
                        <div class="st-pw-item-title-line">
                          <i class="fa-${g.wasChild?"solid fa-folder-tree":"regular fa-folder"}" style="opacity:0.8;"></i>
                          <span class="st-pw-item-name">${C(g.displayName)}</span>
                          <span class="st-pw-tiny-tag">${g.memberCount} 人</span>
                          <span class="st-pw-tiny-tag">${g.wasChild?"当前子组":"独立分组"}</span>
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
  `;const l=()=>p.classList.add("st-pw-hidden");p.querySelector(".st-pw-gp-close-btn")?.addEventListener("click",l),p.querySelector(".st-pw-gp-cancel-btn")?.addEventListener("click",l);const d=p.querySelector("#st_pw_parent_edit_name"),h=p.querySelector(".st-pw-gp-name-err"),w=p.querySelector(".st-pw-gp-list"),b=p.querySelector(".st-pw-gp-count-num");d?.addEventListener("input",()=>{d.classList.remove("st-pw-input-invalid"),h?.classList.add("st-pw-hidden")}),w?.addEventListener("click",g=>{const v=g.target.closest(".st-pw-gp-item");if(!v)return;const f=v.getAttribute("data-folder-name");if(!f)return;const _=g.target.classList.contains("st-pw-gp-check")?g.target.checked:!m.has(f);g.target.classList.contains("st-pw-gp-check")||g.preventDefault(),_?m.add(f):m.delete(f),v.classList.toggle("is-checked",_);const $=v.querySelector(".st-pw-gp-check");$&&($.checked=_),b&&(b.textContent=String(m.size))}),p.querySelector(".st-pw-gp-confirm-btn")?.addEventListener("click",()=>{const g=String(d?.value||"").replaceAll("/","·").trim();if(!g){h?.classList.remove("st-pw-hidden"),d?.classList.add("st-pw-input-invalid"),d?.focus(),globalThis.toastr?.warning?.("请填写大类名称");return}const v=new Map;if(g!==e){const f=G();((f.groups||[]).includes(e)||Object.values(f.profiles||{}).some(_=>rt(_).includes(e)))&&v.set(e,g)}for(const f of u){const _=m.has(f.fullName);if(f.wasChild){const $=_?`${g}/${f.displayName}`:f.displayName;$!==f.fullName&&v.set(f.fullName,$)}else _&&v.set(f.fullName,`${g}/${f.displayName}`)}v.size>0&&Ee(v),s.activeFilter===`gparent:${e}`&&(s.activeFilter=m.size>0?`gparent:${g}`:"all"),s.collapsedSections.delete(`gparent:${g}`),gt(),N(),M(),l(),U(),globalThis.toastr?.success?.(`已保存大类「${g}」（共 ${m.size} 个子分组）`)}),requestAnimationFrame(()=>{d?.focus({preventScroll:!0})})}function Pt(t,e,a=""){const o=kt(t);return`
    <button type="button" class="st-pw-right-block-toggle" data-block-id="${y(t)}" title="点击折叠或展开此栏（自动记住折叠状态）">
      <i class="fa-solid fa-chevron-${o?"right":"down"} st-pw-folder-arrow"></i>
      <span class="st-pw-block-title">${C(e)}</span>
      ${o&&a?`<span class="st-pw-block-summary-pill">${C(a)}</span>`:""}
    </button>
  `}function _a(t,e,a=""){const o=Array.isArray(t?.meta?.boundCharacters)?t.meta.boundCharacters:[],r=String(a||"").toLowerCase(),i=[...o].sort((n,l)=>{const d=r&&n.toLowerCase()===r,h=r&&l.toLowerCase()===r;return d!==h?d?-1:1:0}),c=i.length,u=s.expandedBoundCharsForAvatar.has(t.avatarId),m=c>Ce&&!u,p=m?i.slice(0,Ce):i;return`
    <div class="st-pw-char-chips-row">
      ${c===0?'<span class="st-pw-muted" style="font-size:0.82rem;">未绑定角色</span>':p.map(n=>`
                  <span class="st-pw-char-chip">
                    <span class="st-pw-char-chip-jump" data-char="${y(n)}" title="点击在左侧筛选该角色组下的所有 User">${C(n)}</span>
                    <button type="button" class="st-pw-chip-remove" data-char="${y(n)}" title="移出该角色组">×</button>
                  </span>
                `).join("")}
      ${c>Ce?`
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
        ${e.map(n=>`<option value="${y(n.name)}">${C(n.name)}</option>`).join("")}
        <option value="__custom__">手动输入角色名…</option>
      </select>
    </div>
  `}function $a(t){const e=Ut(t.avatarId),a=kt("right:stats"),o=`${e.charCount}角 · ${e.chatCount}档 · ${xe(e.durationMs)}`;return`
    <div class="st-pw-block ${a?"is-block-collapsed":""}">
      <div class="st-pw-block-header">
        ${Pt("right:stats","使用足迹统计",o)}
        <div class="st-pw-inline-header-btns">
          <button type="button" class="menu_button st-pw-mini-btn st-pw-scan-history-btn" ${s.isScanningHistory?"disabled":""} title="扫描酒馆内所有角色卡的历史聊天档，自动回溯统计每个 User 聊过的角色卡、档数与时长">
            <i class="fa-solid fa-${s.isScanningHistory?"spinner fa-spin":"chart-simple"}"></i>
            ${s.isScanningHistory?C(s.scanProgressText||"扫描中…"):"扫描历史档"}
          </button>
          ${!a&&e.byCharacter.length>0?`
                <button type="button" class="menu_button st-pw-mini-btn st-pw-toggle-stats-detail-btn">
                  ${s.showStatsDetail?"收起明细":"角色明细"}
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
                <strong class="st-pw-stat-val">${C(Pe(e.durationMs))}</strong>
              </div>
            </div>

            ${s.showStatsDetail&&e.byCharacter.length>0?`
                  <div class="st-pw-compact-rows">
                    ${e.byCharacter.map(r=>`
                          <div class="st-pw-compact-row">
                            <span class="st-pw-row-main-text"><strong>${C(r.charName)}</strong></span>
                            <span class="st-pw-muted" style="font-size:0.8rem;">${r.chatCount} 个档 · ${r.userMsgs+r.aiMsgs} 条消息 · ${C(Pe(r.durationMs))}</span>
                          </div>
                        `).join("")}
                  </div>
                `:""}
          `}
    </div>
  `}function Sa(t){const e=t.meta,a=Array.isArray(e.presets)?e.presets:[],o=kt("right:presets");return`
    <div class="st-pw-block ${o?"is-block-collapsed":""}">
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
      ${o?"":a.length===0?'<div class="st-pw-muted-hint">可保存多套「人设描述 + 主世界书条目开关 + 附加书 + 随身设定」状态快照（如日常态/战斗态/IF线），也可一键导出人设分享包发给好友。</div>':`
              <div class="st-pw-compact-rows">
                ${a.map(r=>{const i=e.activePresetId===r.id,c=Array.isArray(r.extraWorldbooks)?r.extraWorldbooks.filter(n=>n.enabled).length:0,u=Array.isArray(r.traits)?r.traits.filter(n=>n.enabled).length:0,m=r.primaryEntryStates&&typeof r.primaryEntryStates=="object"?Object.values(r.primaryEntryStates).filter(n=>n&&!n.disable).length:null,p=[r.lorebook?`${r.lorebook}${m!==null?`(${m}条开)`:""}`:"无主书"];return c&&p.push(`+${c}书`),u&&p.push(`${u}设定`),p.push(`${String(r.description||"").length}字`),`
                      <div class="st-pw-compact-row ${i?"is-active-preset":""}" data-preset-id="${y(r.id)}">
                        <span class="st-pw-mode-tag ${i?"is-constant":"is-keyword"} st-pw-apply-preset-btn" data-preset-id="${y(r.id)}" title="点击切换到此状态快照">
                          <span class="st-pw-dot"></span>${i?"当前快照":"快照"}
                        </span>
                        <span class="st-pw-row-main-text st-pw-apply-preset-btn" data-preset-id="${y(r.id)}" title="点击切换到此状态快照">
                          <strong>${C(r.name)}</strong>
                          <small class="st-pw-muted"> · ${C(p.join(" · "))}</small>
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
  `}function ss(t,e,a,o,r){const i=t.meta,c=['<option value="">— 未绑定 —</option>',...e.map(b=>`<option value="${y(b)}" ${t.lorebook===b?"selected":""}>${C(b)}</option>`)].join(""),u=o&&i.boundCharacters.some(b=>b.toLowerCase()===o.toLowerCase()),m=a.filter(b=>!i.boundCharacters.some(g=>g.toLowerCase()===b.name.toLowerCase())),p=kt("right:binding"),n=kt("right:worldbooks"),l=kt("right:traits"),d=kt("right:desc"),h=i.extraWorldbooks.filter(b=>b.enabled).length,w=i.traits.filter(b=>b.enabled).length;return`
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
          </div>
          <div class="st-pw-detail-meta-inputs">
            <input type="text" id="st_pw_detail_tags" class="text_pole" placeholder="标签 (逗号分隔)" value="${y(i.tags.join(", "))}" />
          </div>
          ${ya(t,r)}
        </div>
        <div>
          ${t.isActive?'<span class="st-pw-current-pill">当前使用中</span>':`<button type="button" class="menu_button st-pw-primary-btn st-pw-detail-switch-btn" data-avatar-id="${y(t.avatarId)}">切换为此 User</button>`}
        </div>
      </div>
    </div>

    <!-- 使用足迹统计 -->
    ${$a(t)}

    <!-- 绑定角色卡（绑在同一个角色卡下的多个 User 会自动在左侧归为一组） -->
    <div class="st-pw-block ${p?"is-block-collapsed":""}">
      <div class="st-pw-block-header">
        ${Pt("right:binding","绑定角色卡",`已绑 ${i.boundCharacters.length} 卡`)}
        ${o&&!u?`<button type="button" id="st_pw_bind_current_char_btn" class="menu_button st-pw-mini-btn" data-char="${y(o)}">+ 绑到当前角色「${C(o)}」</button>`:""}
      </div>
      ${p?"":_a(t,m,o)}
    </div>

    <!-- 变体克隆 & 状态快照预设 -->
    ${Sa(t)}

    <!-- 世界书绑定 -->
    <div class="st-pw-block ${n?"is-block-collapsed":""}">
      <div class="st-pw-block-header">
        ${Pt("right:worldbooks","世界书绑定",`${t.lorebook?`主:${t.lorebook}`:"未绑主书"}${h?` · +${h}书`:""}`)}
      </div>
      ${n?"":`
            <div class="st-pw-wb-bind-row">
              <span class="st-pw-field-label">主世界书</span>
              <select id="st_pw_primary_book_select" class="text_pole st-pw-flex-select">
                ${c}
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
                ${e.filter(b=>b!==t.lorebook&&!i.extraWorldbooks.some(g=>g.name===b)).map(b=>`<option value="${y(b)}">${C(b)}</option>`).join("")}
              </select>
              <button type="button" id="st_pw_add_extra_book_btn" class="menu_button">添加</button>
            </div>

            ${i.extraWorldbooks.length>0?`
                  <div class="st-pw-compact-rows">
                    ${i.extraWorldbooks.map((b,g)=>`
                          <div class="st-pw-compact-row ${b.enabled?"":"is-disabled"}" data-idx="${g}">
                            <input type="checkbox" class="st-pw-toggle-extra-book" data-idx="${g}" ${b.enabled?"checked":""} />
                            <span class="st-pw-row-main-text">${C(b.name)}</span>
                            <button type="button" class="menu_button st-pw-mini-btn st-pw-act-popup-book" data-book="${y(b.name)}">条目</button>
                            <button type="button" class="menu_button st-pw-mini-btn st-pw-act-jump-book" data-book="${y(b.name)}">跳转</button>
                            <button type="button" class="st-pw-icon-btn st-pw-remove-extra-book" data-idx="${g}" title="移除"><i class="fa-solid fa-xmark"></i></button>
                          </div>
                        `).join("")}
                  </div>
                `:""}
          `}
    </div>

    <!-- 随身设定 -->
    <div class="st-pw-block ${l?"is-block-collapsed":""}">
      <div class="st-pw-block-header">
        ${Pt("right:traits",`随身设定 (${w}/${i.traits.length})`,`${w}/${i.traits.length} 启用`)}
        ${l?"":'<button type="button" id="st_pw_add_trait_btn" class="menu_button st-pw-mini-btn">+ 添加设定</button>'}
      </div>
      ${l?"":i.traits.length===0?'<div class="st-pw-muted-hint">可添加随该 User 独立开关的补充设定片段（支持常驻或关键词触发）。</div>':`
              <div class="st-pw-compact-rows">
                ${i.traits.map((b,g)=>{const v=s.expandedTraitIdx===g,f=b.triggerMode==="keyword";return`
                      <div class="st-pw-trait-row ${b.enabled?"":"is-disabled"}" data-idx="${g}">
                        <div class="st-pw-compact-row">
                          <input type="checkbox" class="st-pw-trait-enable" data-idx="${g}" ${b.enabled?"checked":""} />
                          <button type="button" class="st-pw-mode-tag ${f?"is-keyword":"is-constant"} st-pw-trait-toggle-mode" data-idx="${g}" title="点击切换常驻 / 关键词">
                            <span class="st-pw-dot"></span>${f?"关键词":"常驻"}
                          </button>
                          <span class="st-pw-row-main-text st-pw-trait-expand" data-idx="${g}">
                            ${C(b.title||`设定 #${g+1}`)}
                            ${f&&b.keywords?`<small class="st-pw-muted"> (${C(b.keywords)})</small>`:""}
                          </span>
                          <button type="button" class="st-pw-icon-btn st-pw-trait-expand" data-idx="${g}">
                            <i class="fa-solid fa-chevron-${v?"up":"down"}"></i>
                          </button>
                          <button type="button" class="st-pw-icon-btn st-pw-trait-delete" data-idx="${g}" title="删除">
                            <i class="fa-solid fa-xmark"></i>
                          </button>
                        </div>
                        ${v?`
                              <div class="st-pw-trait-editor">
                                <div class="st-pw-form-grid">
                                  <input type="text" class="text_pole st-pw-trait-title" data-idx="${g}" placeholder="标题" value="${y(b.title)}" />
                                  <input type="text" class="text_pole st-pw-trait-keywords" data-idx="${g}" placeholder="触发关键词（逗号分隔，仅关键词模式生效）" value="${y(b.keywords||"")}" />
                                </div>
                                <textarea class="text_pole st-pw-trait-content" data-idx="${g}" rows="4" placeholder="设定内容…">${C(b.content||"")}</textarea>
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
                <textarea id="st_pw_private_note" class="text_pole" rows="6" placeholder="备注适用角色卡或剧情线…">${C(i.note)}</textarea>
              </div>
            </div>
          `}
    </div>
  `}function Be(t,e,a){const o=G(),r=()=>{Ct({forceRight:!0}),Wt({force:!0})};t.querySelector(".st-pw-close-wardrobe-btn")?.addEventListener("click",()=>{t.classList.add("st-pw-hidden")}),t.querySelectorAll(".st-pw-do-self-update-btn").forEach(n=>{n.addEventListener("click",async l=>{l.stopPropagation(),await hs()})}),t.querySelectorAll(".st-pw-dismiss-update-btn").forEach(n=>{n.addEventListener("click",l=>{l.stopPropagation(),s.updateDismissedThisSession=!0,N(),r()})}),t.querySelectorAll(".st-pw-manual-check-update-btn").forEach(n=>{n.addEventListener("click",async l=>{l.stopPropagation(),await ms({manual:!0})})}),t.querySelector(".st-pw-refresh-host-btn")?.addEventListener("click",async()=>{await ft(),await Re({manual:!0})}),t.querySelector(".st-pw-modal-create-btn")?.addEventListener("click",()=>{document.querySelector("#create_dummy_persona")?.click()}),t.querySelector(".st-pw-modal-upload-btn")?.addEventListener("click",async()=>{await Fe({targetAvatarId:""})}),t.querySelectorAll(".st-pw-toggle-more-tools-btn").forEach(n=>{n.addEventListener("click",l=>{l.stopPropagation(),s.showLeftMoreTools=!s.showLeftMoreTools,N(),r()})}),t.querySelectorAll(".st-pw-sort-select").forEach(n=>{n.addEventListener("change",l=>{o.sortBy=l.target.value||"default",l.target.blur?.(),M(),N(),r()})}),t.querySelectorAll(".st-pw-view-seg-btn[data-view-mode]").forEach(n=>{n.addEventListener("click",l=>{l.stopPropagation();const d=n.getAttribute("data-view-mode")||"standard";o.viewMode!==d&&(o.viewMode=d,M(),N(),r())})});const i=()=>{const{characterGroups:n,customGroups:l}=Vt(a||Z()),d=ae(l),h=[];for(const w of n)h.push(w.id);for(const w of l)h.push(w.id);for(const w of d)w.kind==="parent"&&h.push(w.sectionId);return h.push("other_chars_archive","multi_char_general","ungrouped"),h};t.querySelectorAll(".st-pw-quick-fold-toggle-btn").forEach(n=>{n.addEventListener("click",l=>{l.stopPropagation();const{customGroups:d}=Vt(a||Z());if([...ae(d).map(h=>h.sectionId),"ungrouped"].some(h=>!s.collapsedSections.has(h)))for(const h of i())s.collapsedSections.add(h);else s.collapsedSections.clear(),s.collapsedSections.add("other_chars_archive");gt(),N(),r()})}),t.querySelectorAll(".st-pw-toggle-samename-btn").forEach(n=>{n.addEventListener("click",l=>{l.stopPropagation(),o.autoGroupSameName=!o.autoGroupSameName,o.autoGroupSameName&&(o.excludedAutoSameNames=[]);const d=document.querySelector("#st_pw_auto_group_samename");d&&(d.checked=!!o.autoGroupSameName),M(),N(),r();const h=ve(a||Z());o.autoGroupSameName?globalThis.toastr?.success?.(h.length>0?`已开启「同名自动成组」：已自动将 ${h.length} 组同名 User 归入对应分组`:"已开启「同名自动成组」（当存在 ≥2 个同名 User 时将自动归为一组）"):globalThis.toastr?.info?.("已关闭「同名自动成组」（已手动保存的自定义分组仍保留）")})}),t.querySelectorAll(".st-pw-collapse-all-folders-btn").forEach(n=>{n.addEventListener("click",l=>{l.stopPropagation();for(const d of i())s.collapsedSections.add(d);gt(),N(),r()})}),t.querySelectorAll(".st-pw-expand-all-folders-btn").forEach(n=>{n.addEventListener("click",l=>{l.stopPropagation(),s.collapsedSections.clear(),gt(),N(),r()})}),t.querySelectorAll(".st-pw-sync-cloud-avatars-btn").forEach(n=>{n.addEventListener("click",async l=>{l.stopPropagation(),await ft(),await Re({manual:!0})})}),t.querySelectorAll(".st-pw-export-persona-btn").forEach(n=>{n.addEventListener("click",async l=>{l.stopPropagation();const d=n.getAttribute("data-avatar-id")||e?.avatarId||"";d&&await ua([d])})}),t.querySelectorAll(".st-pw-import-share-pack-btn").forEach(n=>{n.addEventListener("click",l=>{l.stopPropagation(),Xa()})}),t.querySelectorAll(".st-pw-right-block-toggle").forEach(n=>{n.addEventListener("click",l=>{l.stopPropagation();const d=n.getAttribute("data-block-id");d&&(Ma(d),r())})}),t.querySelectorAll(".st-pw-toggle-all-bound-chars").forEach(n=>{n.addEventListener("click",l=>{l.stopPropagation();const d=n.getAttribute("data-avatar-id")||e?.avatarId||"";d&&(s.expandedBoundCharsForAvatar.has(d)?s.expandedBoundCharsForAvatar.delete(d):s.expandedBoundCharsForAvatar.add(d),N(),r())})}),t.querySelectorAll(".st-pw-clear-persona-chars-btn").forEach(n=>{n.addEventListener("click",async l=>{l.stopPropagation();const d=n.getAttribute("data-avatar-id")||e?.avatarId||"";d&&await za(d)})}),t.querySelectorAll(".st-pw-change-avatar-btn").forEach(n=>{n.addEventListener("click",async l=>{l.stopPropagation();const d=n.getAttribute("data-avatar-id")||e?.avatarId||"";d&&await Fe({targetAvatarId:d})})}),t.querySelector(".st-pw-preview-active-prompt-btn")?.addEventListener("click",async()=>{await rs()});const c=t.querySelector("#st_pw_search_input");let u=!1;const m=n=>{const l=n.selectionStart;Wt({force:!0});const d=t.querySelector("#st_pw_search_input");d&&(d.focus({preventScroll:!0}),typeof l=="number"&&d.setSelectionRange(l,l))};if(c?.addEventListener("compositionstart",()=>{u=!0}),c?.addEventListener("compositionend",n=>{u=!1,s.searchQuery=n.target.value,m(n.target)}),c?.addEventListener("input",n=>{s.searchQuery=n.target.value,!(u||n.isComposing)&&m(n.target)}),t.querySelectorAll(".st-pw-filter-pill[data-filter]").forEach(n=>{n.addEventListener("click",()=>{s.activeFilter=n.getAttribute("data-filter")||"all",r()})}),t.querySelectorAll(".st-pw-char-filter-select").forEach(n=>{n.addEventListener("change",l=>{s.activeFilter=l.target.value||"all",l.target.blur?.(),r()})}),t.querySelectorAll(".st-pw-folder-toggle").forEach(n=>{n.addEventListener("click",()=>{const l=n.getAttribute("data-section-id");l&&(s.collapsedSections.has(l)?s.collapsedSections.delete(l):s.collapsedSections.add(l),gt(),r())})}),t.querySelector("#st_pw_create_char_group_select, #st_pw_inline_char_group_select")?.addEventListener("change",n=>{const l=n.target.value;n.target.value="",l&&xt({mode:"edit_character",targetName:l,preselectedIds:e?[e.avatarId]:[]})}),t.querySelectorAll(".st-pw-open-batch-char").forEach(n=>{n.addEventListener("click",l=>{l.stopPropagation();const d=n.getAttribute("data-char-name");d&&xt({mode:"edit_character",targetName:d})})}),t.querySelectorAll(".st-pw-open-batch-group").forEach(n=>{n.addEventListener("click",l=>{l.stopPropagation();const d=n.getAttribute("data-group-name");d&&xt({mode:"edit_group",targetName:d})})}),t.querySelectorAll(".st-pw-close-batch").forEach(n=>{n.addEventListener("click",()=>{s.batchAssignTarget=null,r()})}),t.querySelectorAll(".st-pw-batch-check").forEach(n=>{n.addEventListener("change",l=>{const d=l.target.getAttribute("data-target-type"),h=l.target.getAttribute("data-target-name"),w=l.target.getAttribute("data-avatar-id");if(!(!h||!w)){if(d==="character")l.target.checked?Et(w,h):Kt(w,h);else if(d==="group"){const b=nt(w);l.target.checked?zt(b,h):se(b,h),M(),r()}}})}),t.querySelector(".st-pw-add-group-btn, .st-pw-inline-add-group-btn")?.addEventListener("click",()=>{xt({mode:"create_group"})}),t.querySelectorAll(".st-pw-add-subgroup-btn").forEach(n=>{n.addEventListener("click",l=>{l.stopPropagation();const d=n.getAttribute("data-parent-name")||"";xt({mode:"create_group",presetParent:d})})}),t.querySelectorAll(".st-pw-move-parent-group-btn").forEach(n=>{n.addEventListener("click",l=>{l.stopPropagation();const d=n.getAttribute("data-parent-name"),h=n.getAttribute("data-move-dir");d&&h&&aa(d,l.shiftKey&&h==="up"?"top":h)})}),t.querySelectorAll(".st-pw-rename-parent-group-btn").forEach(n=>{n.addEventListener("click",l=>{l.stopPropagation();const d=n.getAttribute("data-parent-name");d&&as(d)})}),t.querySelectorAll(".st-pw-delete-parent-group-btn").forEach(n=>{n.addEventListener("click",async l=>{l.stopPropagation();const d=n.getAttribute("data-parent-name");if(!d||!await St(`删除大类文件夹「${d}」`,`将移除「${d}」及其下属全部子分组，组内 User 本身不会被删除（所属的其他分组不受影响）。`))return;const h=w=>at(w).parent===d;o.groups=(o.groups||[]).filter(w=>!h(w));for(const w of Object.values(o.profiles)){if(!w)continue;const b=rt(w);b.some(h)&&Dt(w,b.filter(g=>!h(g)))}(s.activeFilter===`gparent:${d}`||s.activeFilter===`group:${d}`||s.activeFilter.startsWith(`group:${d}/`))&&(s.activeFilter="all"),N(),M(),r()})}),t.querySelectorAll(".st-pw-move-group-btn").forEach(n=>{n.addEventListener("click",l=>{l.stopPropagation();const d=n.getAttribute("data-group-name"),h=n.getAttribute("data-move-dir");d&&h&&Na(d,l.shiftKey&&h==="up"?"top":h)})}),t.querySelectorAll(".st-pw-rename-group-btn").forEach(n=>{n.addEventListener("click",l=>{l.stopPropagation();const d=n.getAttribute("data-group-name");d&&xt({mode:"edit_group_meta",targetName:d})})}),t.querySelectorAll(".st-pw-delete-group-btn").forEach(n=>{n.addEventListener("click",async l=>{l.stopPropagation();const d=n.getAttribute("data-group-name");if(d&&await St(`删除自定义分组「${d}」`,"组内 User 本身不会被删除，仅从该分组移出（其他所属分组不受影响）。")){o.groups=o.groups.filter(h=>h!==d);for(const h of Object.values(o.profiles))h&&se(h,d);if(o.autoGroupSameName){Array.isArray(o.excludedAutoSameNames)||(o.excludedAutoSameNames=[]);const h=at(d);for(const w of[d.toLowerCase(),(h.child||h.fullName).toLowerCase()])w&&!o.excludedAutoSameNames.includes(w)&&o.excludedAutoSameNames.push(w)}s.activeFilter===`group:${d}`&&(s.activeFilter="all"),N(),M(),r()}})}),t.querySelectorAll(".st-pw-toggle-multi-btn").forEach(n=>{n.addEventListener("click",l=>{l.stopPropagation(),s.multiSelectMode=!s.multiSelectMode,s.multiSelectMode||(s.multiSelectedIds.clear(),s.lastMultiClickedAvatarId=""),N(),r()})}),t.querySelectorAll(".st-pw-multi-exit").forEach(n=>{n.addEventListener("click",l=>{l.stopPropagation(),s.multiSelectMode=!1,s.multiSelectedIds.clear(),s.lastMultiClickedAvatarId="",N(),r()})}),t.querySelectorAll(".st-pw-multi-select-visible").forEach(n=>{n.addEventListener("click",l=>{l.stopPropagation(),t.querySelectorAll(".st-pw-persona-list .st-pw-persona-item[data-avatar-id]").forEach(d=>{const h=d.getAttribute("data-avatar-id");h&&s.multiSelectedIds.add(h)}),ce()})}),t.querySelectorAll(".st-pw-multi-invert-visible").forEach(n=>{n.addEventListener("click",l=>{l.stopPropagation();const d=new Set;t.querySelectorAll(".st-pw-persona-list .st-pw-persona-item[data-avatar-id]").forEach(h=>{const w=h.getAttribute("data-avatar-id");!w||d.has(w)||(d.add(w),s.multiSelectedIds.has(w)?s.multiSelectedIds.delete(w):s.multiSelectedIds.add(w))}),ce()})}),t.querySelectorAll(".st-pw-multi-clear").forEach(n=>{n.addEventListener("click",l=>{l.stopPropagation(),s.multiSelectedIds.clear(),s.lastMultiClickedAvatarId="",ce()})}),t.querySelectorAll(".st-pw-multi-select-section").forEach(n=>{n.addEventListener("click",l=>{l.stopPropagation();const d=n.closest(".st-pw-folder-section");if(!d)return;const h=Array.from(d.querySelectorAll(".st-pw-persona-item[data-avatar-id]")).map(b=>b.getAttribute("data-avatar-id")).filter(Boolean);if(h.length===0)return;const w=h.every(b=>s.multiSelectedIds.has(b));for(const b of h)w?s.multiSelectedIds.delete(b):s.multiSelectedIds.add(b);ce()})}),t.querySelectorAll(".st-pw-multi-group-select").forEach(n=>{n.addEventListener("change",async l=>{const d=l.target.value;l.target.value="",l.target.blur?.(),d&&await Wa(d)})}),t.querySelectorAll(".st-pw-multi-char-select").forEach(n=>{n.addEventListener("change",async l=>{const d=l.target.value;l.target.value="",l.target.blur?.(),d&&await Ba(d)})}),t.querySelectorAll(".st-pw-multi-book-select").forEach(n=>{n.addEventListener("change",async l=>{const d=l.target.value;l.target.value="",l.target.blur?.(),d&&await Ga(d)})}),t.querySelectorAll(".st-pw-multi-fav-on").forEach(n=>{n.addEventListener("click",l=>{l.stopPropagation(),ca(!0)})}),t.querySelectorAll(".st-pw-multi-fav-off").forEach(n=>{n.addEventListener("click",l=>{l.stopPropagation(),ca(!1)})}),t.querySelectorAll(".st-pw-multi-export").forEach(n=>{n.addEventListener("click",async l=>{l.stopPropagation();const d=Qt();d.length>0&&await ua(d)})}),t.querySelectorAll(".st-pw-multi-delete").forEach(n=>{n.addEventListener("click",async l=>{l.stopPropagation(),await Va()})}),t.querySelectorAll(".st-pw-persona-item").forEach(n=>{n.addEventListener("click",l=>{if(l.target.closest(".st-pw-fav-btn")||l.target.closest(".st-pw-use-persona-btn"))return;const d=n.getAttribute("data-avatar-id");if(d){if(s.multiSelectMode){const h=!s.multiSelectedIds.has(d);if(l.shiftKey&&s.lastMultiClickedAvatarId&&s.lastMultiClickedAvatarId!==d){const w=Array.from(t.querySelectorAll(".st-pw-persona-list .st-pw-persona-item[data-avatar-id]")),b=w.findIndex(v=>v.getAttribute("data-avatar-id")===s.lastMultiClickedAvatarId),g=w.findIndex(v=>v.getAttribute("data-avatar-id")===d);if(b!==-1&&g!==-1){const[v,f]=b<g?[b,g]:[g,b];for(let _=v;_<=f;_++){const $=w[_].getAttribute("data-avatar-id");$&&(h?s.multiSelectedIds.add($):s.multiSelectedIds.delete($))}}}h?s.multiSelectedIds.add(d):s.multiSelectedIds.delete(d),s.lastMultiClickedAvatarId=d,ce();return}t.id==="stm_pw_wardrobe_modal"&&(s.selectedAvatarId=d,s.expandedTraitIdx=null,Wt())}})}),t.querySelectorAll(".st-pw-fav-btn").forEach(n=>{n.addEventListener("click",l=>{l.stopPropagation();const d=n.getAttribute("data-avatar-id");if(!d)return;const h=nt(d);h.favorite=!h.favorite,M(),r()})}),t.querySelectorAll(".st-pw-use-persona-btn, .st-pw-detail-switch-btn").forEach(n=>{n.addEventListener("click",async l=>{l.stopPropagation();const d=n.getAttribute("data-avatar-id");d&&(s.selectedAvatarId=d,await de(d))})}),t.querySelectorAll(".st-pw-act-jump-book").forEach(n=>{n.addEventListener("click",()=>{const l=n.getAttribute("data-book");$e(l,{fromWardrobeModal:!0})})}),t.querySelectorAll(".st-pw-act-popup-book").forEach(n=>{n.addEventListener("click",()=>{const l=n.getAttribute("data-book");ts(l)})}),!e)return;const p=e.meta;t.querySelector("#st_pw_detail_group")?.addEventListener("change",async n=>{const l=n.target,d=l.value;if(l.value="",!!d){if(d==="__new__"){xt({mode:"create_group",preselectedIds:[e.avatarId]});return}else if(d==="__clear_all__")Dt(p,[]);else{const h=d.replace(/^add:/,"").trim();if(!h)return;o.groups.includes(h)||o.groups.push(h),zt(p,h)}N(),M(),r()}}),t.querySelectorAll(".st-pw-group-chip-remove").forEach(n=>{n.addEventListener("click",l=>{l.stopPropagation();const d=n.getAttribute("data-group");d&&(se(p,d),N(),M(),r())})}),t.querySelectorAll(".st-pw-group-chip-jump").forEach(n=>{n.addEventListener("click",()=>{const l=n.getAttribute("data-group");l&&(s.activeFilter=`group:${l}`,s.collapsedSections.delete(`group:${l}`),gt(),r())})}),t.querySelector("#st_pw_detail_tags")?.addEventListener("change",n=>{p.tags=n.target.value.split(/[,，]/).map(l=>l.trim()).filter(Boolean),M(),r()}),t.querySelector("#st_pw_bind_current_char_btn")?.addEventListener("click",async n=>{const l=n.currentTarget.getAttribute("data-char");l&&await Et(e.avatarId,l)}),t.querySelector("#st_pw_bind_char_select")?.addEventListener("change",async n=>{const l=n.target;let d=l.value;d&&(d==="__custom__"&&(d=await fe("手动输入角色卡名称","",{placeholder:"输入要绑定的角色卡名称…"})||""),d.trim()?await Et(e.avatarId,d.trim()):l.value="")}),t.querySelectorAll(".st-pw-chip-remove").forEach(n=>{n.addEventListener("click",()=>{const l=n.getAttribute("data-char");l&&Kt(e.avatarId,l)})}),t.querySelectorAll(".st-pw-char-chip-jump").forEach(n=>{n.addEventListener("click",()=>{const l=n.getAttribute("data-char");l&&(s.activeFilter=`char:${l}`,r())})}),t.querySelector("#st_pw_primary_book_select")?.addEventListener("change",n=>{const l=n.target.value;ye(e.avatarId,{lorebook:l})}),t.querySelector("#st_pw_add_extra_book_btn")?.addEventListener("click",()=>{const n=t.querySelector("#st_pw_add_extra_book_select")?.value?.trim();n&&(p.extraWorldbooks.some(l=>l.name===n)||(p.extraWorldbooks.push({name:n,enabled:!0}),M(),r()))}),t.querySelectorAll(".st-pw-toggle-extra-book").forEach(n=>{n.addEventListener("change",l=>{const d=Number(l.target.getAttribute("data-idx"));p.extraWorldbooks[d]&&(p.extraWorldbooks[d].enabled=l.target.checked,M(),r())})}),t.querySelectorAll(".st-pw-remove-extra-book").forEach(n=>{n.addEventListener("click",()=>{const l=Number(n.getAttribute("data-idx"));p.extraWorldbooks.splice(l,1),M(),r()})}),t.querySelector("#st_pw_add_trait_btn")?.addEventListener("click",()=>{p.traits.push({id:`trait_${Date.now()}`,title:`设定 #${p.traits.length+1}`,content:"",enabled:!0,triggerMode:"always",keywords:""}),s.expandedTraitIdx=p.traits.length-1,M(),r()}),t.querySelectorAll(".st-pw-trait-enable").forEach(n=>{n.addEventListener("change",l=>{const d=Number(l.target.getAttribute("data-idx"));p.traits[d]&&(p.traits[d].enabled=l.target.checked,M(),r())})}),t.querySelectorAll(".st-pw-trait-toggle-mode").forEach(n=>{n.addEventListener("click",()=>{const l=Number(n.getAttribute("data-idx"));p.traits[l]&&(p.traits[l].triggerMode=p.traits[l].triggerMode==="keyword"?"always":"keyword",s.expandedTraitIdx=l,M(),r())})}),t.querySelectorAll(".st-pw-trait-expand").forEach(n=>{n.addEventListener("click",()=>{const l=Number(n.getAttribute("data-idx"));s.expandedTraitIdx=s.expandedTraitIdx===l?null:l,r()})}),t.querySelectorAll(".st-pw-trait-title").forEach(n=>{n.addEventListener("change",l=>{const d=Number(l.target.getAttribute("data-idx"));p.traits[d]&&(p.traits[d].title=l.target.value.trim(),M(),r())})}),t.querySelectorAll(".st-pw-trait-keywords").forEach(n=>{n.addEventListener("change",l=>{const d=Number(l.target.getAttribute("data-idx"));p.traits[d]&&(p.traits[d].keywords=l.target.value,M())})}),t.querySelectorAll(".st-pw-trait-content").forEach(n=>{n.addEventListener("change",l=>{const d=Number(l.target.getAttribute("data-idx"));p.traits[d]&&(p.traits[d].content=l.target.value,M())})}),t.querySelectorAll(".st-pw-trait-delete").forEach(n=>{n.addEventListener("click",()=>{const l=Number(n.getAttribute("data-idx"));p.traits.splice(l,1),s.expandedTraitIdx===l&&(s.expandedTraitIdx=null),M(),r()})}),t.querySelector("#st_pw_save_base_desc_btn")?.addEventListener("click",()=>{const n=t.querySelector("#st_pw_base_description")?.value??"",l=t.querySelector("#st_pw_private_note")?.value??"";p.note=l,ye(e.avatarId,{description:n}),globalThis.toastr?.success?.("已保存")}),t.querySelector("#st_pw_private_note")?.addEventListener("change",n=>{p.note=n.target.value,M()}),t.querySelector(".st-pw-save-preset-btn")?.addEventListener("click",async()=>{const n=`状态 #${(p.presets?.length||0)+1}`,l=await fe("保存状态快照预设",n,{subtitle:"例如：日常态 / 战斗态 / IF线"});if(!l||!l.trim())return;const d=await da(e,l.trim());d&&(p.presets.push(d),p.activePresetId=d.id,M(),r(),globalThis.toastr?.success?.(`已保存状态快照「${d.name}」`))}),t.querySelector(".st-pw-clone-variant-btn")?.addEventListener("click",async()=>{await pa(e)}),t.querySelectorAll(".st-pw-apply-preset-btn").forEach(n=>{n.addEventListener("click",async l=>{l.stopPropagation();const d=n.getAttribute("data-preset-id");d&&await _e(e,d)})}),t.querySelectorAll(".st-pw-overwrite-preset-btn").forEach(n=>{n.addEventListener("click",async l=>{l.stopPropagation();const d=n.getAttribute("data-preset-id"),h=p.presets.findIndex(g=>g.id===d);if(h===-1)return;const w=p.presets[h],b=await da(e,w.name,w.id);b&&(p.presets[h]=b,p.activePresetId=b.id,M(),r(),globalThis.toastr?.success?.(`已用当前状态更新快照「${b.name}」`))})}),t.querySelectorAll(".st-pw-preset-to-variant-btn").forEach(n=>{n.addEventListener("click",async l=>{l.stopPropagation();const d=n.getAttribute("data-preset-id"),h=p.presets.find(w=>w.id===d);h&&await pa(e,{fromPreset:h})})}),t.querySelectorAll(".st-pw-delete-preset-btn").forEach(n=>{n.addEventListener("click",async l=>{l.stopPropagation();const d=n.getAttribute("data-preset-id"),h=p.presets.find(w=>w.id===d);h&&await St("删除状态快照",`确定删除状态快照「${h.name}」吗？`)&&(p.presets=p.presets.filter(w=>w.id!==d),p.activePresetId===d&&(p.activePresetId=""),M(),r())})}),t.querySelectorAll(".st-pw-scan-history-btn").forEach(n=>{n.addEventListener("click",async l=>{l.stopPropagation(),await oa()})}),t.querySelectorAll(".st-pw-toggle-stats-detail-btn").forEach(n=>{n.addEventListener("click",l=>{l.stopPropagation(),s.showStatsDetail=!s.showStatsDetail,r()})}),t.querySelectorAll(".st-pw-reset-user-stats-btn").forEach(n=>{n.addEventListener("click",async l=>{l.stopPropagation(),await St("清空使用统计记录",`确定清空「${e.name}」的使用统计记录吗？`)&&(p.usageStats={chats:{},extraLiveMs:0},M(),r())})})}async function rs(){const t=Z().find(i=>i.isActive);let e=[];try{e=z().chat||[]}catch{}const{blocks:a,summary:o}=await ba(e);let r=document.querySelector("#st_pw_preview_modal");r||(r=document.createElement("div"),r.id="st_pw_preview_modal",r.className="st-pw-modal-backdrop",document.body.appendChild(r)),Ht(r),r.classList.remove("st-pw-hidden"),r.innerHTML=`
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
          <div class="st-pw-block-title">本轮命中的附加书与随身设定 (${o.length})</div>
          ${o.length===0?'<div class="st-pw-muted">无额外命中项</div>':`
                <ul class="st-pw-hit-list">
                  ${o.map(i=>`<li><strong>${C(i.book?`[${i.book}] ${i.title}`:i.title)}</strong> <span class="st-pw-muted">(${C(i.reason)})</span></li>`).join("")}
                </ul>
                <pre class="st-pw-code-preview">${C(a.join(`

`))}</pre>
              `}
        </div>
      </div>
    </div>
  `,r.querySelector(".st-pw-close-preview-btn")?.addEventListener("click",()=>{r.classList.add("st-pw-hidden")})}function ka(t,e,a,o,r,i){const c=G().sortBy||"default";if(s.activeFilter==="fav"){const b=lt(t.filter(g=>g.meta.favorite&&mt(g,i)),c);return b.length?`<div class="st-pw-flat-list-body">${b.map(g=>At(g,e)).join("")}</div>`:'<div class="st-pw-empty-state">暂无收藏的 User</div>'}if(s.activeFilter==="global"){const b=lt(t.filter(g=>!g.isLukerCharacterOnly&&mt(g,i)),c);return b.length?`<div class="st-pw-flat-list-body">${b.map(g=>At(g,e)).join("")}</div>`:'<div class="st-pw-empty-state">无匹配的全局人设</div>'}if(s.activeFilter==="dedicated"){const b=lt(t.filter(g=>g.isLukerCharacterOnly&&mt(g,i)),c);return b.length?`<div class="st-pw-flat-list-body">${b.map(g=>At(g,e)).join("")}</div>`:'<div class="st-pw-empty-state">无匹配的卡内专属人设</div>'}if(s.activeFilter==="chatted"){const b=lt(t.filter(g=>{const v=Ut(g.avatarId);return(v.chatCount>0||v.durationMs>0)&&mt(g,i)}),c);return b.length?`<div class="st-pw-flat-list-body">${b.map(g=>At(g,e)).join("")}</div>`:'<div class="st-pw-empty-state">暂无有聊天记录的 User，可点右侧「扫描历史档」回溯</div>'}const u=[],m=new Map;for(const b of a)if(!b.isCurrentChar&&b.members.length===1){const g=b.members[0].avatarId;m.set(g,(m.get(g)||0)+1)}const p=new Map,n=(b,{isNested:g=!1}={})=>{const v=s.batchAssignTarget?.type==="character"&&s.batchAssignTarget?.name.toLowerCase()===b.name.toLowerCase(),f=lt(b.members.filter($=>mt($,i)),c);if(i&&f.length===0)return"";const _=!i&&s.collapsedSections.has(b.id);return`
      <div class="st-pw-folder-section ${g?"st-pw-subfolder-section":""}" data-section-id="${y(b.id)}">
        <div class="st-pw-folder-header">
          <div class="st-pw-folder-title-wrap st-pw-folder-toggle" data-section-id="${y(b.id)}">
            <i class="fa-solid fa-chevron-${_?"right":"down"} st-pw-folder-arrow"></i>
            ${b.avatarUrl?`<img class="st-pw-folder-char-avatar" src="${y(b.avatarUrl)}" loading="lazy" decoding="async" alt="" onerror="this.style.display='none'" />`:'<i class="fa-solid fa-user-tag st-pw-folder-icon"></i>'}
            <span class="st-pw-folder-name">${C(b.name)}</span>
            <span class="st-pw-folder-count">${b.members.length}</span>
            ${b.isCurrentChar?'<span class="st-pw-tiny-tag">当前角色</span>':""}
          </div>
          <div class="st-pw-folder-actions">
            ${s.multiSelectMode&&!_&&f.length>0?'<button type="button" class="st-pw-link-btn st-pw-multi-select-section" title="全选或取消本组所有可见人设">全选本组</button>':""}
            <button type="button" class="st-pw-icon-btn st-pw-open-batch-char" data-char-name="${y(b.name)}" title="勾选/管理绑定到此角色下的多个 User">
              <i class="fa-solid fa-user-plus"></i>
            </button>
          </div>
        </div>
        ${v?va("character",b.name,t):""}
        ${_?"":`<div class="st-pw-folder-body">${f.length?f.map($=>At($,e)).join(""):'<div class="st-pw-muted-hint">无匹配项</div>'}</div>`}
      </div>
    `},l=[],d=new Set;let h=0;for(const b of a){if(s.activeFilter!=="all"&&s.activeFilter!==b.id)continue;if(s.activeFilter===b.id||b.isCurrentChar){const v=n(b,{isNested:!1});v&&u.push(v);continue}if(!(s.batchAssignTarget?.type==="character"&&s.batchAssignTarget?.name.toLowerCase()===b.name.toLowerCase())&&b.members.length===1&&(m.get(b.members[0].avatarId)||0)>=3){const v=b.members[0];p.set(v.avatarId,v);continue}const g=n(b,{isNested:!0});if(g){l.push(g),h++;for(const v of b.members)d.add(v.avatarId)}}if(s.activeFilter==="all"&&p.size>0){const b=lt([...p.values()].filter(g=>rt(g.meta).length===0&&mt(g,i)),c);if(b.length>0){const g=!i&&s.collapsedSections.has("multi_char_general");for(const v of b)d.add(v.avatarId);h++,l.push(`
        <div class="st-pw-folder-section st-pw-subfolder-section" data-section-id="multi_char_general">
          <div class="st-pw-folder-header">
            <div class="st-pw-folder-title-wrap st-pw-folder-toggle" data-section-id="multi_char_general">
              <i class="fa-solid fa-chevron-${g?"right":"down"} st-pw-folder-arrow"></i>
              <i class="fa-solid fa-users-gear st-pw-folder-icon"></i>
              <span class="st-pw-folder-name">多角色通用绑定</span>
              <span class="st-pw-folder-count">${b.length}</span>
            </div>
            ${s.multiSelectMode&&!g&&b.length>0?'<div class="st-pw-folder-actions"><button type="button" class="st-pw-link-btn st-pw-multi-select-section">全选本组</button></div>':""}
          </div>
          ${g?"":`<div class="st-pw-folder-body">${b.map(v=>At(v,e)).join("")}</div>`}
        </div>
      `)}}if(s.activeFilter==="all"&&l.length>0){const b=!i&&s.collapsedSections.has("other_chars_archive");u.push(`
      <div class="st-pw-folder-section st-pw-parent-folder-section st-pw-char-archive-section" data-section-id="other_chars_archive">
        <div class="st-pw-folder-header">
          <div class="st-pw-folder-title-wrap st-pw-folder-toggle" data-section-id="other_chars_archive">
            <i class="fa-solid fa-chevron-${b?"right":"down"} st-pw-folder-arrow"></i>
            <i class="fa-solid fa-masks-theater st-pw-folder-icon"></i>
            <span class="st-pw-folder-name">其他角色绑定</span>
            <span class="st-pw-folder-count">${d.size}</span>
            <span class="st-pw-tiny-tag">${h}组</span>
          </div>
        </div>
        ${b?"":`<div class="st-pw-subfolders-wrap">${l.join("")}</div>`}
      </div>
    `)}const w=(b,{displayTitle:g=b.name,isSubfolder:v=!1,idx:f=0,total:_=1,allowReorder:$=!1}={})=>{const k=lt(b.members.filter(I=>mt(I,i)),c);if(i&&k.length===0)return"";const T=!i&&s.collapsedSections.has(b.id),E=s.batchAssignTarget?.type==="group"&&s.batchAssignTarget?.name===b.name;return`
      <div class="st-pw-folder-section ${v?"st-pw-subfolder-section":""}" data-section-id="${y(b.id)}">
        <div class="st-pw-folder-header">
          <div class="st-pw-folder-title-wrap st-pw-folder-toggle" data-section-id="${y(b.id)}">
            <i class="fa-solid fa-chevron-${T?"right":"down"} st-pw-folder-arrow"></i>
            <i class="fa-${b.isSameNameGroup?"solid fa-user-group":v?"solid fa-folder-tree":"regular fa-folder"} st-pw-folder-icon"></i>
            <span class="st-pw-folder-name">${C(g)}</span>
            <span class="st-pw-folder-count">${b.members.length}</span>
            ${b.isSameNameGroup?'<span class="st-pw-tiny-tag st-pw-samename-tag" title="同名 User 自动聚合分组">同名</span>':""}
          </div>
          <div class="st-pw-folder-actions">
            ${s.multiSelectMode&&!T&&k.length>0?'<button type="button" class="st-pw-link-btn st-pw-multi-select-section" title="全选或取消本组所有可见人设">全选本组</button>':""}
            ${$&&f>1?`<button type="button" class="st-pw-icon-btn st-pw-move-group-btn" data-group-name="${y(b.name)}" data-move-dir="top" title="置顶此分组"><i class="fa-solid fa-angles-up"></i></button>`:""}
            ${$&&f>0?`<button type="button" class="st-pw-icon-btn st-pw-move-group-btn" data-group-name="${y(b.name)}" data-move-dir="up" title="上移分组"><i class="fa-solid fa-arrow-up"></i></button>`:""}
            ${$&&f<_-1?`<button type="button" class="st-pw-icon-btn st-pw-move-group-btn" data-group-name="${y(b.name)}" data-move-dir="down" title="下移分组"><i class="fa-solid fa-arrow-down"></i></button>`:""}
            <button type="button" class="st-pw-icon-btn st-pw-open-batch-group" data-group-name="${y(b.name)}" title="编辑分组（可设上级大类、改名、批量增减组员）">
              <i class="fa-solid fa-user-plus"></i>
            </button>
            <button type="button" class="st-pw-icon-btn st-pw-rename-group-btn" data-group-name="${y(b.name)}" title="编辑分组名称与所属上级大类">
              <i class="fa-solid fa-pen"></i>
            </button>
            <button type="button" class="st-pw-icon-btn st-pw-delete-group-btn" data-group-name="${y(b.name)}" title="删除分组">
              <i class="fa-solid fa-trash-can"></i>
            </button>
          </div>
        </div>
        ${E?va("group",b.name,t):""}
        ${T?"":`<div class="st-pw-folder-body">${k.length?k.map(I=>At(I,e,{currentGroupName:b.name})).join(""):'<div class="st-pw-muted-hint">组内暂无 User，点右上角小人图标可批量勾选加入</div>'}</div>`}
      </div>
    `};if(s.activeFilter.startsWith("group:")){const b=o.find(g=>g.id===s.activeFilter);if(b){const g=w(b,{displayTitle:b.name,isSubfolder:!1,allowReorder:!1});g&&u.push(g)}}else if(s.activeFilter==="all"||s.activeFilter.startsWith("gparent:")){const b=ae(o),g=s.activeFilter==="all"&&b.length>1;for(let v=0;v<b.length;v++){const f=b[v];if(s.activeFilter.startsWith("gparent:")&&s.activeFilter!==f.sectionId)continue;if(f.kind==="leaf"){const E=w(f.group,{displayTitle:f.group.name,isSubfolder:!1,idx:v,total:b.length,allowReorder:g});E&&u.push(E);continue}const _=f.directGroup?lt(f.directGroup.members.filter(E=>mt(E,i)),c):[],$=[],k=f.children.length>1;for(let E=0;E<f.children.length;E++){const I=f.children[E],P=w(I.group,{displayTitle:I.childName,isSubfolder:!0,idx:E,total:f.children.length,allowReorder:k});P&&$.push(P)}if(i&&_.length===0&&$.length===0)continue;const T=!i&&s.activeFilter!==f.sectionId&&s.collapsedSections.has(f.sectionId);u.push(`
        <div class="st-pw-folder-section st-pw-parent-folder-section" data-section-id="${y(f.sectionId)}">
          <div class="st-pw-folder-header st-pw-parent-folder-header">
            <div class="st-pw-folder-title-wrap st-pw-folder-toggle" data-section-id="${y(f.sectionId)}">
              <i class="fa-solid fa-chevron-${T?"right":"down"} st-pw-folder-arrow"></i>
              <i class="fa-regular fa-folder${T?"":"-open"} st-pw-folder-icon"></i>
              <span class="st-pw-folder-name">${C(f.parentName)}</span>
              <span class="st-pw-folder-count">${f.uniqueCount}</span>
              <span class="st-pw-tiny-tag">${f.children.length}子组</span>
            </div>
            <div class="st-pw-folder-actions">
              ${g&&v>1?`<button type="button" class="st-pw-icon-btn st-pw-move-parent-group-btn" data-parent-name="${y(f.parentName)}" data-move-dir="top" title="置顶此大类"><i class="fa-solid fa-angles-up"></i></button>`:""}
              ${g&&v>0?`<button type="button" class="st-pw-icon-btn st-pw-move-parent-group-btn" data-parent-name="${y(f.parentName)}" data-move-dir="up" title="上移大类"><i class="fa-solid fa-arrow-up"></i></button>`:""}
              ${g&&v<b.length-1?`<button type="button" class="st-pw-icon-btn st-pw-move-parent-group-btn" data-parent-name="${y(f.parentName)}" data-move-dir="down" title="下移大类"><i class="fa-solid fa-arrow-down"></i></button>`:""}
              <button type="button" class="st-pw-icon-btn st-pw-add-subgroup-btn" data-parent-name="${y(f.parentName)}" title="在「${y(f.parentName)}」下新建子分组">
                <i class="fa-solid fa-folder-plus"></i>
              </button>
              <button type="button" class="st-pw-icon-btn st-pw-rename-parent-group-btn" data-parent-name="${y(f.parentName)}" title="编辑大类「${y(f.parentName)}」（改名 / 批量勾选已有分组并入或移出）">
                <i class="fa-solid fa-pen"></i>
              </button>
              <button type="button" class="st-pw-icon-btn st-pw-delete-parent-group-btn" data-parent-name="${y(f.parentName)}" title="删除大类「${y(f.parentName)}」及其子分组">
                <i class="fa-solid fa-trash-can"></i>
              </button>
            </div>
          </div>
          ${T?"":`
                ${_.length>0?`<div class="st-pw-folder-body">${_.map(E=>At(E,e,{currentGroupName:f.parentName})).join("")}</div>`:""}
                <div class="st-pw-subfolders-wrap">${$.join("")}</div>
              `}
        </div>
      `)}}if(s.activeFilter==="all"||s.activeFilter==="ungrouped"){const b=lt(r.filter(g=>mt(g,i)),c);if(a.length===0&&o.length===0)return b.length?`<div class="st-pw-flat-list-body">${b.map(g=>At(g,e)).join("")}</div>`:'<div class="st-pw-empty-state">无匹配人设</div>';if(b.length>0||s.activeFilter==="ungrouped"){const g=s.collapsedSections.has("ungrouped");u.push(`
        <div class="st-pw-folder-section" data-section-id="ungrouped">
          <div class="st-pw-folder-header">
            <div class="st-pw-folder-title-wrap st-pw-folder-toggle" data-section-id="ungrouped">
              <i class="fa-solid fa-chevron-${g?"right":"down"} st-pw-folder-arrow"></i>
              <span class="st-pw-folder-name st-pw-muted">未分组</span>
              <span class="st-pw-folder-count">${b.length}</span>
            </div>
            ${s.multiSelectMode&&!g&&b.length>0?'<div class="st-pw-folder-actions"><button type="button" class="st-pw-link-btn st-pw-multi-select-section" title="一键全选未分组人设">全选本组</button></div>':""}
          </div>
          ${g?"":`<div class="st-pw-folder-body">${b.map(v=>At(v,e)).join("")}</div>`}
        </div>
      `)}}return u.length?u.join(""):'<div class="st-pw-empty-state">无匹配人设</div>'}function Ct({forceRight:t=!1}={}){const e=G(),a=document.querySelector("#PersonaManagement .persona_management_left_column"),o=document.querySelector("#st_pw_inline_left_panel"),r=document.querySelector("#st_pw_native_persona_helper");if(!e.enhanceNativePersonaPanel){ge(a),o?.remove(),r?.remove();return}const i=Z(),c=i.find(L=>L.isActive)||null,u=Ue(),m=oe(),p=Lt()?.name||"",{characterGroups:n,customGroups:l,ungroupedMembers:d,sameNameBuckets:h}=Vt(i);if(s.activeFilter.startsWith("char:")&&!n.some(L=>L.id===s.activeFilter)&&(s.activeFilter="all"),s.activeFilter.startsWith("group:")&&!l.some(L=>L.id===s.activeFilter)&&(s.activeFilter="all"),s.activeFilter.startsWith("gparent:")){const L=s.activeFilter.slice(8);l.some(O=>at(O.name).parent===L)||(s.activeFilter="all")}const w=c||i.find(L=>L.avatarId===s.selectedAvatarId)||i[0]||null;w&&!s.selectedAvatarId&&(s.selectedAvatarId=w.avatarId);const b=document.querySelector("#PersonaManagement"),g=document.querySelector("#PersonaManagement .persona_management_right_column");if(a){let L=o;if(L||(L=document.createElement("div"),L.id="st_pw_inline_left_panel",L.className="st-pw-inline-left-panel",a.insertBefore(L,a.firstChild)),Rt(L),!(!t&&document.activeElement&&L.contains(document.activeElement)&&document.activeElement.tagName==="SELECT"))if(s.useRawNativeLeftList){ge(a);const O=`
          <div class="st-pw-raw-mode-bar">
            <span class="st-pw-muted">当前为原生平铺列表</span>
            <button type="button" class="menu_button st-pw-mini-btn st-pw-toggle-raw-list-btn">
              <i class="fa-solid fa-folder-tree"></i> 切回分组接管视图
            </button>
          </div>
        `;(L.childElementCount===0||s.lastLeftRenderedHtml!==O)&&(s.lastLeftRenderedHtml=O,L.innerHTML=O,L.querySelector(".st-pw-toggle-raw-list-btn")?.addEventListener("click",()=>{s.useRawNativeLeftList=!1,Ct({forceRight:!0})}))}else{Oe(a);const O=s.searchQuery.trim().toLowerCase(),K=document.activeElement&&document.activeElement.id==="st_pw_inline_search_input",W=K?document.activeElement.selectionStart:null,_t=`
          ${wa({mode:"inline",searchId:"st_pw_inline_search_input",charSelectId:"st_pw_inline_char_group_select",targetPersona:w,hostChars:m,currentCharName:p,settings:e,sameNameBuckets:h})}

          ${ga(i,n,l,d)}
          ${fa(e,m,p,u)}

          <div class="st-pw-persona-list st-pw-inline-persona-list is-view-${y(e.viewMode||"standard")}">
            ${ka(i,w?.avatarId,n,l,d,O)}
          </div>
        `;if(L.childElementCount===0||_t!==s.lastLeftRenderedHtml){const wt=L.querySelector(".st-pw-inline-persona-list"),tt=wt?wt.scrollTop:s.savedInlineListScrollTop,A=b?b.scrollTop:0,R=a?a.scrollTop:0,B=L.offsetHeight;if(B>0&&(L.style.minHeight=`${B}px`),s.lastLeftRenderedHtml=_t,L.innerHTML=_t,K){const it=L.querySelector("#st_pw_inline_search_input");it&&(it.focus({preventScroll:!0}),typeof W=="number"&&it.setSelectionRange(W,W))}const D=L.querySelector("#st_pw_inline_search_input");let et=!1;D?.addEventListener("compositionstart",()=>{et=!0}),D?.addEventListener("compositionend",it=>{et=!1,s.searchQuery=it.target.value,s.savedInlineListScrollTop=0,Ct()}),D?.addEventListener("input",it=>{s.searchQuery=it.target.value,!(et||it.isComposing)&&(s.savedInlineListScrollTop=0,Ct())}),L.querySelector(".st-pw-inline-create-btn")?.addEventListener("click",()=>{document.querySelector("#create_dummy_persona")?.click()}),L.querySelector(".st-pw-inline-upload-btn")?.addEventListener("click",async()=>{await Fe({targetAvatarId:""})}),L.querySelector(".st-pw-toggle-raw-list-btn")?.addEventListener("click",async()=>{s.useRawNativeLeftList=!0,Ct({forceRight:!0});try{await s.hostPersonasModule?.getUserAvatars?.(!0,pt())}catch{}}),Be(L,w,i),L.querySelectorAll(".st-pw-persona-item").forEach(it=>{it.addEventListener("click",async vt=>{if(s.multiSelectMode||vt.target.closest(".st-pw-fav-btn")||vt.target.closest(".st-pw-use-persona-btn"))return;const dt=it.getAttribute("data-avatar-id");dt&&(s.selectedAvatarId=dt,s.expandedTraitIdx=null,await de(dt),U())})});const ct=L.querySelector(".st-pw-inline-persona-list");ct&&(ct.scrollTop=tt,ct.addEventListener("scroll",()=>{s.savedInlineListScrollTop=ct.scrollTop},{passive:!0})),a&&(a.scrollTop=R),b&&(b.scrollTop=A),requestAnimationFrame(()=>{L.style.minHeight="",ct&&Math.abs(ct.scrollTop-tt)>2&&(ct.scrollTop=tt),b&&Math.abs(b.scrollTop-A)>2&&(b.scrollTop=A)})}}}const v=document.querySelector("#persona_controls")||document.querySelector("#persona_description_lorebook")||document.querySelector("#persona_description");if(!v||!w)return;let f=r;if(f||(f=document.createElement("div"),f.id="st_pw_native_persona_helper",f.className="st-pw-inline-right-workbench"),f.className="st-pw-inline-right-workbench",v.id==="persona_description"?f.nextElementSibling!==v&&v.insertAdjacentElement("beforebegin",f):f.previousElementSibling!==v&&v.insertAdjacentElement("afterend",f),!t&&document.activeElement&&f.contains(document.activeElement)&&(document.activeElement.tagName==="INPUT"||document.activeElement.tagName==="TEXTAREA"||document.activeElement.tagName==="SELECT")&&document.activeElement.type!=="checkbox")return;const _=w.meta,$=w.lorebook||"",k=p&&_.boundCharacters.some(L=>L.toLowerCase()===p.toLowerCase()),T=m.filter(L=>!_.boundCharacters.some(O=>O.toLowerCase()===L.name.toLowerCase())),E=kt("right:binding"),I=kt("right:worldbooks"),P=kt("right:traits"),q=_.extraWorldbooks.filter(L=>L.enabled).length,Y=_.traits.filter(L=>L.enabled).length,X=rt(_),H=`${X.length===0?"未分组":X.length===1?`组:${X[0]}`:`${X.length}组:${X[0]}+`} · 绑${_.boundCharacters.length}卡`,j=`
    <!-- 0. 使用足迹统计（聊过几个角色卡 · 几个聊天档 · 聊了多久） -->
    ${$a(w)}

    <!-- 1. 分组、标签与角色分组绑定 -->
    <div class="st-pw-block ${E?"is-block-collapsed":""}">
      <div class="st-pw-block-header">
        ${Pt("right:binding","分组与绑定角色卡",H)}
        <div class="st-pw-inline-header-btns">
          ${!E&&p&&!k?`<button type="button" id="st_pw_bind_current_char_btn" class="menu_button st-pw-mini-btn" data-char="${y(p)}">+ 绑到当前角色「${C(p)}」</button>`:""}
          <button type="button" class="menu_button st-pw-mini-btn st-pw-preview-active-prompt-btn">生效预览</button>
          <button type="button" class="menu_button st-pw-mini-btn st-pw-native-wardrobe-btn" title="打开独立双栏大窗口">独立窗口</button>
        </div>
      </div>

      ${E?"":`
            <div class="st-pw-detail-meta-inputs">
              <input type="text" id="st_pw_detail_tags" class="text_pole" placeholder="标签 (逗号分隔)" value="${y(_.tags.join(", "))}" />
            </div>

            ${ya(w,e)}

            ${_a(w,T,p)}
          `}
    </div>

    <!-- 1.5 变体克隆 & 状态快照预设 -->
    ${Sa(w)}

    <!-- 2. 世界书绑定（主世界书 + 附加世界书） -->
    <div class="st-pw-block ${I?"is-block-collapsed":""}">
      <div class="st-pw-block-header">
        ${Pt("right:worldbooks","世界书绑定",`${$?`主:${$}`:"未绑主书"}${q?` · +${q}书`:""}`)}
      </div>
      ${I?"":`
            <div class="st-pw-wb-bind-row">
              <span class="st-pw-field-label">主世界书</span>
              <select id="st_pw_primary_book_select" class="text_pole st-pw-flex-select">
                <option value="">— 未绑定 —</option>
                ${u.map(L=>`<option value="${y(L)}" ${$===L?"selected":""}>${C(L)}</option>`).join("")}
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
                ${u.filter(L=>L!==$&&!_.extraWorldbooks.some(O=>O.name===L)).map(L=>`<option value="${y(L)}">${C(L)}</option>`).join("")}
              </select>
              <button type="button" id="st_pw_add_extra_book_btn" class="menu_button st-pw-mini-btn">添加</button>
            </div>

            ${_.extraWorldbooks.length>0?`
                  <div class="st-pw-compact-rows">
                    ${_.extraWorldbooks.map((L,O)=>`
                          <div class="st-pw-compact-row ${L.enabled?"":"is-disabled"}" data-idx="${O}">
                            <input type="checkbox" class="st-pw-toggle-extra-book" data-idx="${O}" ${L.enabled?"checked":""} />
                            <span class="st-pw-row-main-text">${C(L.name)}</span>
                            <button type="button" class="menu_button st-pw-mini-btn st-pw-act-popup-book" data-book="${y(L.name)}">条目</button>
                            <button type="button" class="menu_button st-pw-mini-btn st-pw-act-jump-book" data-book="${y(L.name)}">跳转</button>
                            <button type="button" class="st-pw-icon-btn st-pw-remove-extra-book" data-idx="${O}" title="移除"><i class="fa-solid fa-xmark"></i></button>
                          </div>
                        `).join("")}
                  </div>
                `:""}
          `}
    </div>

    <!-- 3. 随身设定 & 私密备注 -->
    <div class="st-pw-block ${P?"is-block-collapsed":""}">
      <div class="st-pw-block-header">
        ${Pt("right:traits",`随身设定 (${Y}/${_.traits.length})`,`${Y}/${_.traits.length} 启用${_.note?" · 有备注":""}`)}
        ${P?"":'<button type="button" id="st_pw_add_trait_btn" class="menu_button st-pw-mini-btn">+ 添加设定</button>'}
      </div>
      ${P?"":`
            ${_.traits.length===0?'<div class="st-pw-muted-hint">可添加随该 User 独立开关的补充设定片段（支持常驻或关键词触发）。</div>':`
                  <div class="st-pw-compact-rows">
                    ${_.traits.map((L,O)=>{const K=s.expandedTraitIdx===O,W=L.triggerMode==="keyword";return`
                          <div class="st-pw-trait-row ${L.enabled?"":"is-disabled"}" data-idx="${O}">
                            <div class="st-pw-compact-row">
                              <input type="checkbox" class="st-pw-trait-enable" data-idx="${O}" ${L.enabled?"checked":""} />
                              <button type="button" class="st-pw-mode-tag ${W?"is-keyword":"is-constant"} st-pw-trait-toggle-mode" data-idx="${O}" title="点击切换常驻 / 关键词">
                                <span class="st-pw-dot"></span>${W?"关键词":"常驻"}
                              </button>
                              <span class="st-pw-row-main-text st-pw-trait-expand" data-idx="${O}">
                                ${C(L.title||`设定 #${O+1}`)}
                                ${W&&L.keywords?`<small class="st-pw-muted"> (${C(L.keywords)})</small>`:""}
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
                                      <input type="text" class="text_pole st-pw-trait-title" data-idx="${O}" placeholder="标题" value="${y(L.title)}" />
                                      <input type="text" class="text_pole st-pw-trait-keywords" data-idx="${O}" placeholder="触发关键词（逗号分隔，仅关键词模式生效）" value="${y(L.keywords||"")}" />
                                    </div>
                                    <textarea class="text_pole st-pw-trait-content" data-idx="${O}" rows="4" placeholder="设定内容…">${C(L.content||"")}</textarea>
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
  `;if(f.childElementCount>0&&j===s.lastRightRenderedHtml)return;const V=b?b.scrollTop:0,ot=g?g.scrollTop:0,st=f.offsetHeight;st>0&&(f.style.minHeight=`${st}px`),s.lastRightRenderedHtml=j,f.innerHTML=j,Rt(f),f.querySelector(".st-pw-native-wardrobe-btn")?.addEventListener("click",()=>{Se(w.avatarId)}),Be(f,w,i),g&&(g.scrollTop=ot),b&&(b.scrollTop=V),requestAnimationFrame(()=>{f.style.minHeight="",b&&Math.abs(b.scrollTop-V)>2&&(b.scrollTop=V)})}function U(){Le();const t=Z().find(r=>r.isActive),e=document.querySelector("#st_pw_drawer_active_user"),a=document.querySelector("#st_pw_drawer_primary_book"),o=document.querySelector("#st_pw_drawer_extra_summary");if(e){const r=t?rt(t.meta):[];e.textContent=t?`${t.name}${r.length?` (${r.join(" / ")})`:""}`:"未检测到"}if(a&&(a.textContent=t?.lorebook||"未绑定"),o){const r=t?t.meta.extraWorldbooks.filter(c=>c.enabled).length:0,i=t?t.meta.traits.filter(c=>c.enabled).length:0;o.textContent=`${r} 附加书 · ${i} 随身设定`}Ct(),Wt()}function os(t,{isBoundToChar:e=!1,isHighlighted:a=!1,showUnlinkBtn:o=!1,selectedAvatarId:r=""}={}){const i=t.meta.extraWorldbooks.filter(d=>d.enabled).length,c=t.meta.traits.filter(d=>d.enabled).length,u=Array.isArray(t.meta.presets)?t.meta.presets:[],m=Ut(t.avatarId),p=m.charCount>0||m.chatCount>0||m.durationMs>0,n=jt(t.avatarId),l=r&&r===t.avatarId;return`
    <div class="st-pw-persona-item st-pw-picker-card ${l?"is-selected":""} ${t.isActive?"is-active-user":""}" data-avatar-id="${y(t.avatarId)}">
      <img class="st-pw-item-avatar b-loaded loaded" src="${y(t.avatarUrl)}" data-real-src="${y(t.avatarUrl)}" data-no-lazy="1" data-loaded="true" data-avatar-id="${y(t.avatarId)}" data-fallback-src="${y(n)}" decoding="async" alt="" />
      <div class="st-pw-item-main">
        <div class="st-pw-item-title-line">
          <span class="st-pw-item-name">${C(t.name)}</span>
          ${ta(t.meta)}
          ${a?'<span class="st-pw-tiny-tag st-pw-used-tag" title="本聊天档内曾使用过此 User">本档曾用</span>':""}
          ${t.isActive?'<span class="st-pw-tiny-tag">当前</span>':""}
        </div>
        <div class="st-pw-item-sub-line">
          ${t.lorebook?`<span class="st-pw-item-book">${C(t.lorebook)}</span>`:'<span class="st-pw-muted">未绑书</span>'}
          ${i?`<span>+${i}书</span>`:""}
          ${c?`<span>· ${c}设定</span>`:""}
          ${p?`<span class="st-pw-usage-badge">· ${m.charCount}角/${m.chatCount}档/${xe(m.durationMs)}</span>`:""}
          ${t.meta.note?`<span class="st-pw-muted">· ${C(t.meta.note)}</span>`:""}
        </div>
        ${u.length>0?`
              <div class="st-pw-picker-preset-row">
                ${u.map(d=>`
                      <button type="button" class="st-pw-picker-preset-pill ${t.meta.activePresetId===d.id?"is-active-preset":""}" data-avatar-id="${y(t.avatarId)}" data-preset-id="${y(d.id)}" title="选用此 User 并立即切换至状态快照「${y(d.name)}」">
                        <i class="fa-solid fa-bolt"></i> ${C(d.name)}
                      </button>
                    `).join("")}
              </div>
            `:""}
      </div>
      <div class="st-pw-item-actions">
        <button type="button" class="st-pw-fav-btn ${t.meta.favorite?"is-fav":""}" data-avatar-id="${y(t.avatarId)}" title="收藏">
          <i class="fa-${t.meta.favorite?"solid":"regular"} fa-star"></i>
        </button>
        ${o&&e?`
              <button type="button" class="st-pw-icon-btn st-pw-picker-unlink-one" data-avatar-id="${y(t.avatarId)}" title="从当前角色移出此绑定">
                <i class="fa-solid fa-link-slash"></i>
              </button>
            `:""}
        <button type="button" class="menu_button st-pw-mini-btn ${l?"st-pw-primary-btn":""} st-pw-picker-choose-btn" data-avatar-id="${y(t.avatarId)}">
          ${l?"✓ 已选":"选用"}
        </button>
      </div>
    </div>
  `}function ze(t,{title:e="选择本次聊天 User 人设",subtitle:a="",currentChar:o=null,connectedIds:r=[],highlightedIds:i=new Set,selectedAvatarId:c="",compactEmbed:u=!1,hasRemoveAllBtn:m=!1,onSelect:p=null,onKeepCurrent:n=null,onRemoveAll:l=null,onOpenWardrobe:d=null}={}){if(!t)return;const h=G(),w=String(o?.name||"").trim();let b="",g=!1,v=new Set(s.collapsedSections);const f=T=>{const E=new Set(r.filter(Boolean));if(w){const I=w.toLowerCase();for(const P of T)P.meta.boundCharacters.some(q=>q.toLowerCase()===I)&&E.add(P.avatarId)}return E},_=Z();let $=f(_).size>0?"char_bound":"all";function k(){const T=Z(),E=T.find(A=>A.isActive)||null,I=f(T),{customGroups:P}=Vt(T),q=h.sortBy||"default",Y=h.viewMode||"standard",X=b.trim().toLowerCase(),H=ae(P);$==="char_bound"&&I.size===0&&($="all"),$.startsWith("group:")&&!P.some(A=>A.id===$)&&($=I.size>0?"char_bound":"all"),$.startsWith("gparent:")&&!H.some(A=>A.kind==="parent"&&A.sectionId===$)&&($=I.size>0?"char_bound":"all");const j=T.filter(A=>A.meta.favorite).length,V=T.filter(A=>{const R=Ut(A.avatarId);return R.chatCount>0||R.durationMs>0}).length,ot=document.activeElement&&t.contains(document.activeElement)&&document.activeElement.classList.contains("st-pw-picker-search"),st=ot?document.activeElement.selectionStart:null,L=t.querySelector(".st-pw-picker-list"),O=L?L.scrollTop:0;let K="";const W=A=>os(A,{isBoundToChar:I.has(A.avatarId),isHighlighted:i.has(A.avatarId),showUnlinkBtn:!!w,selectedAvatarId:c});if($==="char_bound"){const A=lt(T.filter(R=>I.has(R.avatarId)&&mt(R,X)),q);K=A.length?`<div class="st-pw-flat-list-body">${A.map(W).join("")}</div>`:'<div class="st-pw-empty-state">无匹配的绑定人设，可切换上方「全部」或分组标签选用其他 User</div>'}else if($==="fav"){const A=lt(T.filter(R=>R.meta.favorite&&mt(R,X)),q);K=A.length?`<div class="st-pw-flat-list-body">${A.map(W).join("")}</div>`:'<div class="st-pw-empty-state">暂无收藏的 User</div>'}else if($==="chatted"){const A=lt(T.filter(R=>{const B=Ut(R.avatarId);return(B.chatCount>0||B.durationMs>0)&&mt(R,X)}),q);K=A.length?`<div class="st-pw-flat-list-body">${A.map(W).join("")}</div>`:'<div class="st-pw-empty-state">暂无有聊天记录的 User</div>'}else if($.startsWith("gparent:")){const A=$.slice(8),R=lt(T.filter(B=>rt(B.meta).some(D=>at(D).parent===A)&&mt(B,X)),q);K=R.length?`<div class="st-pw-flat-list-body">${R.map(W).join("")}</div>`:'<div class="st-pw-empty-state">该大类下无匹配 User</div>'}else if($.startsWith("group:")){const A=P.find(B=>B.id===$),R=lt((A?A.members:[]).filter(B=>mt(B,X)),q);K=R.length?`<div class="st-pw-flat-list-body">${R.map(W).join("")}</div>`:'<div class="st-pw-empty-state">该分组下无匹配 User</div>'}else if(!X&&P.length>0){const A=[];if(I.size>0&&w){const D=`picker_char:${w}`,et=v.has(D),ct=lt(T.filter(it=>I.has(it.avatarId)),q);A.push(`
            <div class="st-pw-folder-section" data-section-id="${y(D)}">
              <div class="st-pw-folder-header">
                <div class="st-pw-folder-title-wrap st-pw-picker-folder-toggle" data-section-id="${y(D)}">
                  <i class="fa-solid fa-chevron-${et?"right":"down"} st-pw-folder-arrow"></i>
                  <i class="fa-solid fa-user-tag st-pw-folder-icon"></i>
                  <span class="st-pw-folder-name">${C(w)}（当前角色绑定）</span>
                  <span class="st-pw-folder-count">${ct.length}</span>
                </div>
              </div>
              ${et?"":`<div class="st-pw-folder-body">${ct.map(W).join("")}</div>`}
            </div>
          `)}for(const D of H)if(D.kind==="leaf"){const et=D.group,ct=v.has(et.id),it=lt(et.members,q);if(it.length===0)continue;A.push(`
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
                ${ct?"":`<div class="st-pw-folder-body">${it.map(W).join("")}</div>`}
              </div>
            `)}else{if(D.uniqueCount===0)continue;const et=v.has(D.sectionId),ct=D.directGroup?lt(D.directGroup.members,q):[],it=D.children.map(vt=>{const dt=lt(vt.group.members,q);if(dt.length===0)return"";const Zt=v.has(vt.group.id);return`
                  <div class="st-pw-folder-section st-pw-subfolder-section" data-section-id="${y(vt.group.id)}">
                    <div class="st-pw-folder-header">
                      <div class="st-pw-folder-title-wrap st-pw-picker-folder-toggle" data-section-id="${y(vt.group.id)}">
                        <i class="fa-solid fa-chevron-${Zt?"right":"down"} st-pw-folder-arrow"></i>
                        <i class="fa-solid fa-folder-tree st-pw-folder-icon"></i>
                        <span class="st-pw-folder-name">${C(vt.childName)}</span>
                        <span class="st-pw-folder-count">${dt.length}</span>
                      </div>
                    </div>
                    ${Zt?"":`<div class="st-pw-folder-body">${dt.map(W).join("")}</div>`}
                  </div>
                `}).filter(Boolean).join("");A.push(`
              <div class="st-pw-folder-section st-pw-parent-folder-section" data-section-id="${y(D.sectionId)}">
                <div class="st-pw-folder-header st-pw-parent-folder-header">
                  <div class="st-pw-folder-title-wrap st-pw-picker-folder-toggle" data-section-id="${y(D.sectionId)}">
                    <i class="fa-solid fa-chevron-${et?"right":"down"} st-pw-folder-arrow"></i>
                    <i class="fa-regular fa-folder${et?"":"-open"} st-pw-folder-icon"></i>
                    <span class="st-pw-folder-name">${C(D.parentName)}</span>
                    <span class="st-pw-folder-count">${D.uniqueCount}</span>
                    <span class="st-pw-tiny-tag">${D.children.length}子组</span>
                  </div>
                </div>
                ${et?"":`
                      ${ct.length?`<div class="st-pw-folder-body">${ct.map(W).join("")}</div>`:""}
                      <div class="st-pw-subfolders-wrap">${it}</div>
                    `}
              </div>
            `)}const R=new Set(P.flatMap(D=>D.members.map(et=>et.avatarId))),B=lt(T.filter(D=>!R.has(D.avatarId)&&!I.has(D.avatarId)),q);if(B.length>0){const D=v.has("picker_ungrouped");A.push(`
            <div class="st-pw-folder-section" data-section-id="picker_ungrouped">
              <div class="st-pw-folder-header">
                <div class="st-pw-folder-title-wrap st-pw-picker-folder-toggle" data-section-id="picker_ungrouped">
                  <i class="fa-solid fa-chevron-${D?"right":"down"} st-pw-folder-arrow"></i>
                  <span class="st-pw-folder-name st-pw-muted">其他未分组</span>
                  <span class="st-pw-folder-count">${B.length}</span>
                </div>
              </div>
              ${D?"":`<div class="st-pw-folder-body">${B.map(W).join("")}</div>`}
            </div>
          `)}K=A.length?A.join(""):'<div class="st-pw-empty-state">暂无人设</div>'}else{const A=lt(T.filter(R=>mt(R,X)),q);K=A.length?`<div class="st-pw-flat-list-body">${A.map(W).join("")}</div>`:'<div class="st-pw-empty-state">无匹配人设</div>'}if(t.innerHTML=`
      <div class="st-pw-picker-wrap ${u?"is-compact-embed":""}">
        ${u?"":`
              <div class="st-pw-picker-header">
                <div class="st-pw-picker-title-group">
                  ${o?.avatarUrl?`<img class="st-pw-picker-char-avatar" src="${y(o.avatarUrl)}" alt="" onerror="this.style.display='none'" />`:'<i class="fa-solid fa-masks-theater st-pw-picker-icon"></i>'}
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
          <input type="text" class="text_pole st-pw-picker-search" placeholder="搜索 User、分组、标签、世界书…" value="${y(b)}" autocomplete="off" />
          <select class="text_pole st-pw-sort-select st-pw-picker-sort" title="排序方式">
            <option value="default" ${q==="default"?"selected":""}>排序：默认</option>
            <option value="recent" ${q==="recent"?"selected":""}>排序：最近使用</option>
            <option value="duration" ${q==="duration"?"selected":""}>排序：聊天时长</option>
            <option value="chats" ${q==="chats"?"selected":""}>排序：聊天档数</option>
            <option value="fav" ${q==="fav"?"selected":""}>排序：收藏优先</option>
            <option value="name" ${q==="name"?"selected":""}>排序：名称 A-Z</option>
          </select>
          <div class="st-pw-view-seg" role="group" aria-label="视图切换">
            <button type="button" class="st-pw-view-seg-btn ${Y==="standard"?"active":""}" data-view-mode="standard" title="标准双行视图"><i class="fa-solid fa-bars"></i></button>
            <button type="button" class="st-pw-view-seg-btn ${Y==="compact"?"active":""}" data-view-mode="compact" title="紧凑单行视图"><i class="fa-solid fa-grip-lines"></i></button>
            <button type="button" class="st-pw-view-seg-btn ${Y==="grid"?"active":""}" data-view-mode="grid" title="头像宫格视图"><i class="fa-solid fa-border-all"></i></button>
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
          ${V>0?`<button type="button" class="st-pw-filter-pill ${$==="chatted"?"active":""}" data-picker-tab="chatted">已聊过 (${V})</button>`:""}
          ${j>0?`<button type="button" class="st-pw-filter-pill ${$==="fav"?"active":""}" data-picker-tab="fav">收藏 (${j})</button>`:""}
          ${H.length<=3&&P.length<=4?H.map(A=>A.kind==="parent"?`
                        <button type="button" class="st-pw-filter-pill ${$===A.sectionId?"active":""}" data-picker-tab="${y(A.sectionId)}">
                          <i class="fa-regular fa-folder-open"></i> ${C(A.parentName)} (${A.uniqueCount})
                        </button>
                      `:`
                        <button type="button" class="st-pw-filter-pill ${$===A.group.id?"active":""}" data-picker-tab="${y(A.group.id)}">
                          ${C(A.group.name)} (${A.group.members.length})
                        </button>
                      `).join(""):`
                <select class="text_pole st-pw-char-filter-select st-pw-picker-group-select ${$.startsWith("group:")||$.startsWith("gparent:")?"is-active-select":""}">
                  <option value="all">按分组筛选 (${P.length})…</option>
                  ${H.map(A=>{if(A.kind==="leaf")return`<option value="${y(A.group.id)}" ${$===A.group.id?"selected":""}>📁 ${C(A.group.name)} (${A.group.members.length})</option>`;const R=`<option value="${y(A.sectionId)}" ${$===A.sectionId?"selected":""}>📁 ${C(A.parentName)} · 全部 (${A.uniqueCount})</option>`,B=A.children.map(D=>`<option value="${y(D.group.id)}" ${$===D.group.id?"selected":""}>　├ 📂 ${C(D.childName)} (${D.group.members.length})</option>`).join("");return R+B}).join("")}
                </select>
              `}
        </div>

        <div class="st-pw-persona-list st-pw-picker-list is-view-${y(Y)}">
          ${K}
        </div>

        <div class="st-pw-picker-footer">
          <div class="st-pw-picker-footer-left">
            ${w?`
                  <label class="st-pw-picker-bind-chk" title="勾选后，若从「全部」或其他分组选用了尚未绑定此角色的 User，会自动将其加入「${y(w)}」的角色组">
                    <input type="checkbox" class="st-pw-picker-auto-bind" ${g?"checked":""} />
                    <span>顺便绑到「${C(w)}」</span>
                  </label>
                `:""}
          </div>
          ${u?"":`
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
    `,Rt(t),ot){const A=t.querySelector(".st-pw-picker-search");A&&(A.focus({preventScroll:!0}),typeof st=="number"&&A.setSelectionRange(st,st))}const _t=t.querySelector(".st-pw-picker-list");_t&&O>0&&(_t.scrollTop=O);const wt=t.querySelector(".st-pw-picker-search");wt?.addEventListener("keydown",A=>{A.key==="Enter"&&(A.preventDefault(),A.stopPropagation())});let tt=!1;wt?.addEventListener("compositionstart",()=>{tt=!0}),wt?.addEventListener("compositionend",A=>{tt=!1,b=A.target.value,k()}),wt?.addEventListener("input",A=>{b=A.target.value,!(tt||A.isComposing)&&k()}),t.querySelector(".st-pw-picker-sort")?.addEventListener("change",A=>{h.sortBy=A.target.value||"default",A.target.blur?.(),M(),N(),k()}),t.querySelectorAll(".st-pw-view-seg-btn[data-view-mode]").forEach(A=>{A.addEventListener("click",R=>{R.stopPropagation(),h.viewMode=A.getAttribute("data-view-mode")||"standard",M(),N(),k()})}),t.querySelectorAll("[data-picker-tab]").forEach(A=>{A.addEventListener("click",R=>{R.stopPropagation(),$=A.getAttribute("data-picker-tab")||"all",k()})}),t.querySelector(".st-pw-picker-group-select")?.addEventListener("change",A=>{$=A.target.value||"all",A.target.blur?.(),k()}),t.querySelectorAll(".st-pw-picker-folder-toggle").forEach(A=>{A.addEventListener("click",R=>{R.stopPropagation();const B=A.getAttribute("data-section-id");B&&(v.has(B)?v.delete(B):v.add(B),k())})}),t.querySelector(".st-pw-picker-auto-bind")?.addEventListener("change",A=>{g=!!A.target.checked}),t.querySelectorAll(".st-pw-fav-btn").forEach(A=>{A.addEventListener("click",R=>{R.stopPropagation();const B=A.getAttribute("data-avatar-id");if(!B)return;const D=nt(B);D.favorite=!D.favorite,M(),N(),k()})}),t.querySelectorAll(".st-pw-picker-unlink-one").forEach(A=>{A.addEventListener("click",async R=>{R.stopPropagation();const B=A.getAttribute("data-avatar-id");!B||!w||(await Kt(B,w),k())})}),t.querySelectorAll(".st-pw-picker-preset-pill").forEach(A=>{A.addEventListener("click",async R=>{R.stopPropagation();const B=A.getAttribute("data-avatar-id"),D=A.getAttribute("data-preset-id")||"";B&&await p?.({avatarId:B,presetId:D,autoBind:g})})}),t.querySelectorAll(".st-pw-picker-card").forEach(A=>{A.addEventListener("click",async R=>{if(R.target.closest(".st-pw-fav-btn")||R.target.closest(".st-pw-picker-unlink-one")||R.target.closest(".st-pw-picker-preset-pill"))return;R.stopPropagation();const B=A.getAttribute("data-avatar-id");B&&await p?.({avatarId:B,presetId:"",autoBind:g})})}),t.querySelector(".st-pw-picker-keep-btn")?.addEventListener("click",A=>{A.stopPropagation(),n?.()}),t.querySelector(".st-pw-picker-remove-all-btn")?.addEventListener("click",A=>{A.stopPropagation(),l?.()}),t.querySelector(".st-pw-picker-open-wardrobe-btn")?.addEventListener("click",A=>{A.stopPropagation(),d?.()})}k()}async function ue({avatarId:t,presetId:e="",autoBind:a=!1,charName:o="",lockToChatIfEnabled:r=!0}={}){if(t){if(await yt(),a&&o&&await Et(t,o,{skipRefresh:!0}),await de(t,{allowChatAutoLock:r}),e){const i=Z().find(c=>c.avatarId===t);i&&await _e(i,e)}if(r)try{const i=z();typeof s.hostPersonasModule?.lockPersona=="function"?await s.hostPersonasModule.lockPersona("chat"):typeof s.hostPersonasModule?.setPersonaLockState=="function"?await s.hostPersonasModule.setPersonaLockState(!0,"chat"):i.chatMetadata&&typeof i.chatMetadata=="object"&&(i.chatMetadata.persona=t,i.saveMetadataDebounced?.()),i.chatMetadata&&typeof i.chatMetadata=="object"&&!i.chatMetadata.persona&&(i.chatMetadata.persona=t,i.saveMetadataDebounced?.())}catch{}N(),U()}}function me(t){let e=null,a,o=!1;try{e=z().powerUserSettings||globalThis.power_user,e&&e.default_persona&&(a=e.default_persona,o=!0,e.default_persona=null)}catch{}const r=()=>{o&&e&&!e.default_persona&&(e.default_persona=a)};try{const c=(z()?.Popup||s.hostPopupModule?.Popup)?.util?.popups?.find(u=>u?.dlg===t);if(c&&typeof c.complete=="function"){Promise.resolve(c.complete(null)).finally(()=>{setTimeout(r,35)});return}}catch{}const i=t.querySelector(".popup-button-ok");if(i)i.click();else try{t.close?.()}catch{}setTimeout(r,35)}function ns(t){if(!(t instanceof HTMLElement)||t.dataset.stPwTaken==="1"||!G().takeoverChatPersonaSelector)return;const e=t.querySelector(".popup-content"),a=e?.querySelector(".persona-list.avatars_inline");if(!e||!a)return;t.dataset.stPwTaken="1";const o=new Map,r=new Set;if(a.querySelectorAll('.avatar[data-type="persona"][data-pid]').forEach(n=>{const l=String(n.getAttribute("data-pid")||"").trim();l&&(o.set(l,n),n.classList.contains("is_active")&&r.add(l))}),s.pendingNewChatPersonaChoice&&s.pendingNewChatPersonaChoice.confirmed&&s.pendingNewChatPersonaChoice.suppressPopupUntil>Date.now()){const n=s.pendingNewChatPersonaChoice;n.consumedByPopup=!0,s.pendingNewChatPersonaChoice=null,t.style.display="none",t.style.opacity="0",t.style.pointerEvents="none",setTimeout(async()=>{n.autoBind&&n.charName&&await Et(n.avatarId,n.charName,{skipRefresh:!0});const l=o.get(n.avatarId);l?(l.click(),setTimeout(async()=>{if(nt(n.avatarId).lastUsedAt=Date.now(),n.presetId&&!n.appliedFallback){const d=Z().find(h=>h.avatarId===n.avatarId);d&&await _e(d,n.presetId)}M(),U()},50)):(me(t),n.appliedFallback||setTimeout(async()=>{await ue({avatarId:n.avatarId,presetId:n.presetId,autoBind:!1,charName:n.charName,lockToChatIfEnabled:!0})},40))},0);return}const i=Lt(),c=t.querySelector('.popup-controls .popup-button-custom[data-result="2"]'),u=e.querySelector("h3")?.textContent?.trim()||"";t.classList.add("st-pw-chat-picker-dialog"),Array.from(e.children).forEach(n=>{n instanceof HTMLElement&&(n.style.display="none")});const m=document.createElement("div");m.className="st-pw-chat-picker-host",m.addEventListener("mousedown",n=>n.stopPropagation()),m.addEventListener("touchstart",n=>n.stopPropagation(),{passive:!0}),e.appendChild(m);const p=i?.name?`为「${i.name}」选择聊天 User`:u||"选择聊天 User 人设";ze(m,{title:p,subtitle:o.size>0?`已关联 ${o.size} 套人设，也可切到全部分组任选`:"",currentChar:i,connectedIds:[...o.keys()],highlightedIds:r,hasRemoveAllBtn:!!c,onSelect:async({avatarId:n,presetId:l,autoBind:d})=>{d&&i?.name&&await Et(n,i.name,{skipRefresh:!0});const h=o.get(n);h?(h.click(),setTimeout(async()=>{try{if(nt(n).lastUsedAt=Date.now(),l){const w=Z().find(b=>b.avatarId===n);w&&await _e(w,l)}M(),U()}catch{}},60)):(me(t),setTimeout(async()=>{await ue({avatarId:n,presetId:l,autoBind:!1,charName:i?.name||"",lockToChatIfEnabled:!0})},40))},onKeepCurrent:()=>{me(t)},onRemoveAll:async()=>{if(i?.name){const n=i.name.toLowerCase();for(const l of Z())l.meta.boundCharacters.some(d=>d.toLowerCase()===n)&&(l.meta.boundCharacters=l.meta.boundCharacters.filter(d=>d.toLowerCase()!==n));M(),N()}c?c.click():me(t),setTimeout(()=>U(),50)},onOpenWardrobe:()=>{me(t),setTimeout(()=>Jt(),40)}})}function is(t){if(!(t instanceof HTMLElement)||t.dataset.stPwNewChatEnhanced==="1"||!G().takeoverChatPersonaSelector)return;const e=t.querySelector("#del_chat_checkbox"),a=t.querySelector(".popup-content");if(!e||!a)return;t.dataset.stPwNewChatEnhanced="1",s.pendingNewChatPersonaChoice=null;const o=Lt();let r=!1,i="",c="",u=!1;const m=document.createElement("div");m.className="st-pw-newchat-inline-box",m.addEventListener("mousedown",n=>n.stopPropagation()),m.addEventListener("touchstart",n=>n.stopPropagation(),{passive:!0}),a.appendChild(m),t.querySelector(".popup-button-ok")?.addEventListener("click",()=>{i&&(s.pendingNewChatPersonaChoice={avatarId:i,presetId:c,autoBind:u,charName:o?.name||"",confirmed:!0,consumedByPopup:!1,appliedFallback:!1,suppressPopupUntil:Date.now()+5e3})},!0),t.querySelector(".popup-button-cancel")?.addEventListener("click",()=>{s.pendingNewChatPersonaChoice=null}),t.addEventListener("cancel",()=>{s.pendingNewChatPersonaChoice=null});function p(){const n=Z(),l=n.find(b=>b.isActive)||n[0]||null,d=i&&n.find(b=>b.avatarId===i)||l,h=c&&d?(d.meta?.presets||[]).find(b=>b.id===c):null,w=o?.name?n.filter(b=>b.meta.boundCharacters.some(g=>g.toLowerCase()===o.name.toLowerCase())).length:0;if(t.classList.toggle("st-pw-newchat-expanded-dialog",r),m.innerHTML=`
      <div class="st-pw-newchat-bar ${i?"has-explicit-choice":""}">
        <div class="st-pw-newchat-cur">
          ${d?`<img class="st-pw-newchat-avatar b-loaded loaded" src="${y(d.avatarUrl)}" data-avatar-id="${y(d.avatarId)}" data-fallback-src="${y(jt(d.avatarId))}" alt="" />`:""}
          <div class="st-pw-newchat-info">
            <div class="st-pw-newchat-label">
              ${i?"已选新档 User：":"新聊天 User："}<strong>${C(d?.name||"默认")}</strong>
              ${h?`<span class="st-pw-tiny-tag">⚡ ${C(h.name)}</span>`:""}
            </div>
            <div class="st-pw-newchat-sub">
              ${!i&&w>=2?`该角色绑有 ${w} 套人设（点确定后将弹出人设选择，也可在此提前选定）`:d?.lorebook?`主世界书：${C(d.lorebook)}`:"可点右侧按分组切换新档人设"}
            </div>
          </div>
        </div>
        <button type="button" class="menu_button st-pw-mini-btn st-pw-newchat-toggle-btn">
          <i class="fa-solid fa-id-card-clip"></i> ${r?"收起列表 ▴":"按分组选人设 ▾"}
        </button>
      </div>
      ${r?'<div class="st-pw-newchat-picker-mount"></div>':""}
    `,Rt(m),m.querySelector(".st-pw-newchat-toggle-btn")?.addEventListener("click",b=>{b.stopPropagation(),r=!r,p()}),r){const b=m.querySelector(".st-pw-newchat-picker-mount");ze(b,{currentChar:o,selectedAvatarId:i||l?.avatarId||"",compactEmbed:!0,onSelect:async({avatarId:g,presetId:v,autoBind:f})=>{i=g,c=v||"",u=!!f,r=!1,p()}})}}p()}function ls(t,e=[]){let a=document.querySelector("#st_pw_chat_picker_modal");a||(a=document.createElement("div"),a.id="st_pw_chat_picker_modal",a.className="st-pw-modal-backdrop",document.body.appendChild(a)),Ht(a),a.classList.remove("st-pw-hidden"),a.innerHTML=`
    <div class="st-pw-wb-dialog st-pw-standalone-picker-dialog" role="dialog" aria-modal="true">
      <div class="st-pw-chat-picker-host"></div>
    </div>
  `;const o=a.querySelector(".st-pw-chat-picker-host");ze(o,{title:t?.name?`为「${t.name}」选择本次聊天 User`:"选择聊天 User 人设",subtitle:e.length>0?`检测到 ${e.length} 套关联人设`:"",currentChar:t,connectedIds:e.map(r=>r.avatarId),onSelect:async({avatarId:r,presetId:i,autoBind:c})=>{a.classList.add("st-pw-hidden"),await ue({avatarId:r,presetId:i,autoBind:c,charName:t?.name||"",lockToChatIfEnabled:!0})},onKeepCurrent:()=>{a.classList.add("st-pw-hidden")},onOpenWardrobe:()=>{a.classList.add("st-pw-hidden"),Jt()}})}function Aa(t){t instanceof HTMLElement&&t.matches?.("dialog.popup")&&(t.querySelector(".persona-list.avatars_inline")?ns(t):t.querySelector("#del_chat_checkbox")&&is(t))}function cs(){if(s.popupObserver||typeof MutationObserver!="function"||!document.body)return;try{document.querySelectorAll("dialog.popup").forEach(e=>Aa(e))}catch{}const t=new MutationObserver(e=>{for(const a of e)for(const o of a.addedNodes||[])o instanceof HTMLElement&&Aa(o)});try{t.observe(document.body,{childList:!0}),s.popupObserver=t,s.disposers.push(()=>{t.disconnect(),s.popupObserver=null})}catch{}}function ds(){Ft(),U();const t=G();if(s.pendingNewChatPersonaChoice&&s.pendingNewChatPersonaChoice.confirmed&&s.pendingNewChatPersonaChoice.suppressPopupUntil>Date.now()){const e=s.pendingNewChatPersonaChoice;setTimeout(async()=>{e.consumedByPopup||e.appliedFallback||(e.appliedFallback=!0,await ue({avatarId:e.avatarId,presetId:e.presetId,autoBind:e.autoBind,charName:e.charName,lockToChatIfEnabled:!0}))},320);return}try{const e=Lt();if(!e?.name)return;const a=Z().filter(o=>o.meta.boundCharacters.some(r=>r.toLowerCase()===e.name.toLowerCase()));if(typeof s.hostPersonasModule?.setCharacterDedicatedPersonaEntries=="function"&&a.length>=1){const o=z();if(a.length>=2&&e.avatar){const u=(o.characters||[]).find(m=>m?.avatar===e.avatar);u&&le(u).length>0&&s.hostPersonasModule.setCharacterDedicatedPersonaEntries(e.avatar,[],{restoreRemovedToGlobal:!0}).catch(()=>{})}const r=(Array.isArray(o.chat)?o.chat:[]).some(u=>u?.is_user),i=!!o.chatMetadata?.persona,c=`${e.avatar||e.name}::${o.chatId||""}`;if(!r&&!i&&s.lastLukerPromptedChatKey!==c){if(a.length>=2&&t.takeoverChatPersonaSelector){s.lastLukerPromptedChatKey=c,setTimeout(()=>{document.querySelector("dialog.st-pw-chat-picker-dialog[open]")||ls(e,a)},90);return}if(a.length===1&&t.autoSwitchOnCharacterChat){s.lastLukerPromptedChatKey=c,setTimeout(()=>{ue({avatarId:a[0].avatarId,charName:e.name,lockToChatIfEnabled:!0})},90);return}}}if(!t.autoSwitchOnCharacterChat)return;if(a.length>0&&!a.some(o=>o.isActive)){const o=a.map(r=>r.name).join(" / ");globalThis.toastr?.info?.(`当前角色「${e.name}」组内有 ${a.length} 套人设：${o}`)}}catch{}}function ps(){try{const t=z(),{SlashCommandParser:e,SlashCommand:a,SlashCommandArgument:o,ARGUMENT_TYPE:r}=t;if(!e?.addCommandObject||!a?.fromProps||e.commands?.pwardrobe)return;e.addCommandObject(a.fromProps({name:"pwardrobe",aliases:["userwardrobe"],callback:async(i,c)=>{const u=String(c??"").trim();if(!u)return Jt(),"";const m=Z().find(p=>p.name.toLowerCase()===u.toLowerCase()||p.avatarId.toLowerCase()===u.toLowerCase());return m?(await de(m.avatarId),m.name):(Jt(),"")},unnamedArgumentList:o?.fromProps?[o.fromProps({description:"User 名字（留空打开管理面板）",typeList:r?.STRING?[r.STRING]:["string"],isRequired:!1})]:[],helpString:"<div>打开 User 人设管理，或直接按名字切换当前 User。</div>"}))}catch(t){console.warn(`[${J}] 注册斜杠命令跳过:`,t)}}async function Ca(t){const e=String(t||"").trim();if(!e)return;const a=[`User Avatars/${encodeURIComponent(e)}`];try{const o=z();typeof o.getThumbnailUrl=="function"&&!s.personaThumbnailUnsupported&&a.push(o.getThumbnailUrl("persona",e))}catch{}await Promise.all(a.map(o=>fetch(o,{cache:"reload"}).catch(()=>{})))}function us(){const t="__TAURITAVERN_HANDLE_BACK__";if(globalThis[t]?._stPwWrapped||!Ie()&&typeof globalThis[t]!="function")return;const e=typeof globalThis[t]=="function"?globalThis[t]:null,a=()=>Je()?e?!!e():!1:ha()?!0:e?!!e():!1;a._stPwWrapped=!0,a._stPwPrev=e,globalThis[t]=a,s.disposers.push(()=>{globalThis[t]===a&&(e?globalThis[t]=e:delete globalThis[t])})}async function Ia(){try{const t=z(),e=typeof t.getRequestHeaders=="function"?t.getRequestHeaders():{},a=await fetch("/api/extensions/discover",{method:"GET",headers:e});if(!a.ok)return{found:!1,isGlobal:!1};const o=await a.json();if(!Array.isArray(o))return{found:!1,isGlobal:!1};const r=o.find(i=>i?.name===Ve||String(i?.name||"").endsWith(`/${J}`));return{found:!!r,isGlobal:r?.type==="global"}}catch{return{found:!1,isGlobal:!1}}}async function ms({manual:t=!1}={}){if(s.isCheckingUpdate||s.isUpdatingExtension)return!1;if(!t){if(!G().autoCheckUpdate)return!1;try{globalThis.sessionStorage?.getItem(te)==="1"&&(s.updateAvailable=!0,N(),U());const o=Number(globalThis.sessionStorage?.getItem(Ae)||0);if(o>0&&Date.now()-o<9e5)return s.updateAvailable}catch{}}s.isCheckingUpdate=!0,t&&(N(),U());const e=typeof AbortController<"u"?new AbortController:null,a=e?setTimeout(()=>e.abort(),12e3):null;try{const o=await Ia();s.updateScopeGlobal=o.isGlobal;const r=z(),i=typeof r.getRequestHeaders=="function"?r.getRequestHeaders():{"Content-Type":"application/json"},c=await fetch("/api/extensions/version",{method:"POST",headers:i,body:JSON.stringify({extensionName:J,global:o.isGlobal}),...e?{signal:e.signal}:{}});if(!c.ok)return t&&globalThis.toastr?.warning?.("无法连接更新检查接口，请确认酒馆网络通畅或在扩展管理中查看"),!1;const u=await c.json();try{globalThis.sessionStorage?.setItem(Ae,String(Date.now()))}catch{}if(!u?.remoteUrl){s.updateAvailable=!1;try{globalThis.sessionStorage?.removeItem(te)}catch{}return t&&globalThis.toastr?.info?.("当前为本地文件夹拷贝安装（未绑定 Git 仓库），如需在线一键更新建议通过仓库链接安装"),!1}if(u.isUpToDate===!1){s.updateAvailable=!0,t&&(s.updateDismissedThisSession=!1);try{globalThis.sessionStorage?.setItem(te,"1")}catch{}return(t||!s.hasShownAutoUpdateToast)&&(s.hasShownAutoUpdateToast=!0,globalThis.toastr?.info?.("检测到新版本可更新！打开人设栏点顶部「一键更新」即可直接升级。","User 人设管理 · 发现新版本 ✨",{timeOut:8500,onclick:()=>{Jt()}})),!0}s.updateAvailable=!1;try{globalThis.sessionStorage?.removeItem(te)}catch{}if(t){const m=u.currentCommitHash?` · ${String(u.currentCommitHash).slice(0,7)}`:"";globalThis.toastr?.success?.(`当前已是最新版本 (v${Ea}${m})`)}return!1}catch{return t&&globalThis.toastr?.warning?.("检查更新超时，请稍后再试或前往扩展管理手动更新"),!1}finally{a&&clearTimeout(a),s.isCheckingUpdate=!1,N(),U()}}async function hs(){if(s.isUpdatingExtension)return!1;s.isUpdatingExtension=!0,N(),U();try{const t=await Ia(),e=z(),a=typeof e.getRequestHeaders=="function"?e.getRequestHeaders():{"Content-Type":"application/json"},o=await fetch("/api/extensions/update",{method:"POST",headers:a,body:JSON.stringify({extensionName:J,global:t.isGlobal})});if(!o.ok){const r=await o.text().catch(()=>"");return globalThis.toastr?.error?.(`自动更新未完成：${r||o.statusText}（可前往酒馆扩展管理中手动更新）`),!1}s.updateAvailable=!1,s.updateDismissedThisSession=!1;try{globalThis.sessionStorage?.removeItem(te),globalThis.sessionStorage?.setItem(Ae,String(Date.now()))}catch{}return await Promise.all(["index.js","style.css","manifest.json"].map(r=>fetch(`/scripts/extensions/${Ve}/${r}`,{cache:"reload"}).catch(()=>{}))),s.isUpdatingExtension=!1,N(),U(),await St("更新已完成 ✨","User 人设管理已拉取最新版本并刷新缓存！现在立即重新加载页面使新功能生效吗？")?(M(),location.reload()):globalThis.toastr?.success?.("更新已完成，下次刷新页面后生效"),!0}catch(t){return globalThis.toastr?.error?.(`更新失败：${t?.message||t}`),!1}finally{s.isUpdatingExtension&&(s.isUpdatingExtension=!1,N(),U())}}async function La(){if(s.initialized)return;s.initialized=!0,Ze(),await Qe(),await yt(),await ft(),G(),ne(),ie(),ps(),Fa(),cs(),Ft(),U(),re(450),s.updateCheckTimerId&&clearTimeout(s.updateCheckTimerId),s.updateCheckTimerId=setTimeout(()=>{s.updateCheckTimerId=null},3200);const t=c=>{if(s.lastUserInteractionAt=Date.now(),c.key==="Escape"){if(Je())return;ha()&&c.stopPropagation()}};document.addEventListener("keydown",t),s.disposers.push(()=>document.removeEventListener("keydown",t));const e=()=>{s.lastUserInteractionAt=Date.now()};document.addEventListener("mousedown",e,{passive:!0}),document.addEventListener("touchstart",e,{passive:!0}),s.disposers.push(()=>{document.removeEventListener("mousedown",e),document.removeEventListener("touchstart",e)});const a=setInterval(()=>{try{if(document.hidden||Date.now()-s.lastUserInteractionAt>12e4)return;const c=z(),u=pt();if(!u)return;let m="",p="";if(c.groupId){const d=(Array.isArray(c.groups)?c.groups:[]).find(h=>String(h?.id)===String(c.groupId));if(!d)return;m=String(d.avatar_url||`group:${d.id}`).trim(),p=String(d.chat_id||c.chatId||(typeof c.getCurrentChatId=="function"?c.getCurrentChatId():"")||"active_group_chat").replace(/\.jsonl$/i,"").trim()}else{const d=c.characterId;if(d==null||Number(d)<0)return;const h=c.characters?.[d];if(!h?.avatar)return;m=String(h.avatar).trim(),p=String(h.chat||c.chatId||(typeof c.getCurrentChatId=="function"?c.getCurrentChatId():"")||"active_chat").replace(/\.jsonl$/i,"").trim()}if(!m||!p)return;const n=nt(u),l=`${m}::${p}`;n.usageStats.chats[l]?(n.usageStats.chats[l].durationMs=(Number(n.usageStats.chats[l].durationMs)||0)+15e3,n.usageStats.chats[l].lastActive=Date.now()):n.usageStats.extraLiveMs=(Number(n.usageStats.extraLiveMs)||0)+15e3,s.lastUsageDirty=!0}catch{}},15e3);s.disposers.push(()=>clearInterval(a));const o=()=>{document.hidden&&s.lastUsageDirty&&(s.lastUsageDirty=!1,M())};document.addEventListener("visibilitychange",o),s.disposers.push(()=>document.removeEventListener("visibilitychange",o));const r=c=>{const u=c.target;if(!(u instanceof HTMLInputElement)||u.id!=="avatar_upload_file"||!u.files||u.files.length===0)return;const m=document.querySelector("#avatar_upload_overwrite")?.value?.trim()||pt();for(const p of[700,2e3,4200])setTimeout(async()=>{const n=Date.now();m&&(s.avatarCacheBust.set(m,n),await Ca(m));const l=pt();l&&(s.avatarCacheBust.set(l,n),l!==m&&await Ca(l)),await ft(),N(),U()},p)};document.addEventListener("change",r,!0),s.disposers.push(()=>document.removeEventListener("change",r,!0));const i=document.querySelector("#persona-management-button > .drawer-toggle");if(i){const c=u=>{u?.target&&document.querySelector("#PersonaManagement")?.contains(u.target)||setTimeout(()=>{Ct(),re(120)},30)};i.addEventListener("click",c),s.disposers.push(()=>i.removeEventListener("click",c))}try{const c=z(),{eventSource:u}=c,m=c.eventTypes||c.event_types;if(u&&m){const p=(d,h)=>{d&&(u.on(d,h),s.disposers.push(()=>u.removeListener?.(d,h)))},n=async()=>{await Qe(),await yt(),us(),await ft(),ne(),ie(),N(),Ft(),U(),re(350)},l=()=>{s.lastUserInteractionAt=Date.now(),s.lastUsageDirty&&(s.lastUsageDirty=!1,M()),Ft(),U()};p(m.APP_READY,n),p(m.SETTINGS_LOADED_AFTER,n),p(m.EXTENSION_SETTINGS_LOADED,n),p(m.CHAT_LOADED,()=>{Ft(),U(),re(300)}),p(m.CHAT_CHANGED,()=>{s.lastUsageDirty&&(s.lastUsageDirty=!1,M()),ds(),re(300)}),p(m.MESSAGE_SENT,l),p(m.MESSAGE_RECEIVED,l),p(m.GENERATION_ENDED,l),p(m.SETTINGS_UPDATED,U),p(m.WORLDINFO_UPDATED,()=>{s.worldbookCache.clear(),U()}),p(m.PERSONA_CHANGED,()=>{Ft(),U()}),p(m.PERSONA_CREATED,async()=>{await ft(),N(),U()}),p(m.PERSONA_UPDATED,()=>{N(),U()}),p(m.PERSONA_RENAMED,()=>{N(),U()}),p(m.PERSONA_DELETED,async()=>{await ft(),N(),U()})}}catch(c){console.warn(`[${J}] 事件订阅警告:`,c)}}async function bs(){await La()}async function fs(){for(s.updateCheckTimerId&&(clearTimeout(s.updateCheckTimerId),s.updateCheckTimerId=null),s.harvestTimerId&&(clearTimeout(s.harvestTimerId),s.harvestTimerId=null),s.autoStatsScanTimerId&&(clearTimeout(s.autoStatsScanTimerId),s.autoStatsScanTimerId=null),s.avatarCacheSaveTimer&&(clearTimeout(s.avatarCacheSaveTimer),s.avatarCacheSaveTimer=null);s.disposers.length;){const t=s.disposers.pop();try{t?.()}catch{}}Yt(),Pa(),document.querySelector("#PersonaManagement")?.classList.remove("st-pw-harvesting-drawer"),ge(document.querySelector("#PersonaManagement .persona_management_left_column")),document.querySelector("#st_pw_inline_left_panel")?.remove(),document.querySelector("#st_pw_group_member_modal")?.remove(),document.querySelector("#st_pw_chat_picker_modal")?.remove(),document.querySelector("#stm_pw_wardrobe_modal")?.remove(),document.querySelector("#st_pw_wb_inspector_modal")?.remove(),document.querySelector("#st_pw_preview_modal")?.remove(),document.querySelector("#st_pw_native_persona_helper")?.remove(),document.querySelector("#st_pw_topbar_btn")?.remove(),document.querySelector("#st_pw_wand_btn")?.remove(),document.querySelector("#st_persona_wardrobe_settings")?.remove(),document.querySelector("#st_pw_share_pack_file_input")?.remove(),s.worldbookCache.clear(),s.initialized=!1}async function gs(){s.worldbookCache.clear()}async function Ge({backgroundHooks:t=!1}={}){s.initialized||(t?await La():(Ze(),await yt(),await ft(),G(),ne()))}async function ws(t,e=null,a=null){if(await Ge({backgroundHooks:!1}),!t.isConnected)return;s.inlineDetail=a;const o=Z(),r=pt();e?s.selectedAvatarId=e:(!s.selectedAvatarId||!o.some(c=>c.avatarId===s.selectedAvatarId))&&(s.selectedAvatarId=r||o[0]?.avatarId||null);let i=document.querySelector("#stm_pw_wardrobe_modal");i||(i=document.createElement("div"),i.id="stm_pw_wardrobe_modal"),i.className="st-pw-modal-backdrop stm-embedded-wardrobe",i.parentElement!==t&&(t.innerHTML="",t.appendChild(i)),Ht(i),Rt(i),i.classList.remove("st-pw-hidden"),N(),Wt({force:!0})}function vs(){s.inlineDetail=null;const t=document.querySelector("#stm_pw_wardrobe_modal");t&&t.classList.contains("stm-embedded-wardrobe")&&(t.classList.add("st-pw-hidden"),t.remove())}async function ys(t=null){await Ge({backgroundHooks:!1}),s.inlineDetail=null;const e=document.querySelector("#stm_pw_wardrobe_modal");e&&e.classList.contains("stm-embedded-wardrobe")&&(e.classList.remove("stm-embedded-wardrobe"),document.body.appendChild(e)),Se(t)}async function _s(t,e,a,o){typeof globalThis.PersonaWardrobe_interceptGeneration=="function"&&await globalThis.PersonaWardrobe_interceptGeneration(t,e,a,o)}export{Ge as ensureBundledWardrobeInitialized,ws as mountInlineWardrobe,bs as onActivate,gs as onClean,fs as onDisable,ys as openStandaloneWardrobeModal,_s as runBundledWardrobeInterceptor,vs as unmountInlineWardrobe};
