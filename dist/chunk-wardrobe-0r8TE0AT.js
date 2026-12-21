import{p as xt,g as at,M as lt,a as G,b as K,c as qt,s as j,d as o,r as _t,e as W,i as O,f as ht,h as yt,j as ue,k as ma,l as X,m as It,n as Dt,o as be,q as ga,t as fa,u as xe,v as qe,w as Ct,x as V,y as C,z as m,A as ee,B as va,C as Ie,D as Ht,E as zt,F as Tt,G as ct,H as dt,I as Ce,J as we,K as Bt,L as rt,N as St,O as Te,P as me,Q as ha,R as Ne,S as Me,T as Pe,U as ya,V as $a,W as ae,X as je,Y as ka,Z as Nt,_ as _a,$ as Sa,a0 as Aa,a1 as Ea}from"./chunk-wardrobeRuntime-BZpV5DHm.js";import{a2 as La,a3 as xa,a4 as qa,a5 as Ia}from"./chunk-wardrobeRuntime-BZpV5DHm.js";import{c as Ca,e as Ta}from"./chunk-batchArchive-DhRtFA28.js";import{w7 as Ue,w8 as Na,kU as Ma,w9 as Pa,t as At,kW as ja,ab as Ua,kT as Fe,jN as Fa,ed as Oe,aD as Oa,wa as Re,tJ as Ra,wb as se,wc as Wa}from"./chunk-index-DsBQO1NH.js";import{p as Da}from"./chunk-personaPack-ZEijYjIQ.js";function Ha(t){const r=t.slice(0,4096).replace(/<!--[^]*?(?:-->|$)|<(script|style)\b[^>]*>[^]*?(?:<\/\1\s*>|$)/gi," ").replace(/<\/?[\p{L}_][^<>]*>/gu," ").replace(/!?\[([^\]\n]*)\]\([^()\n]*\)/g,"$1").replace(/^[\t ]*(?:#{1,6}|[-*>])\s+|\*\*|__|~~|`/gm,"").replace(/\s+/g," ").trim(),a=Array.from(r);return a.length>64?a.slice(0,64).join("")+"…":r}const ge=12*1024**2,We=64*1024**2,za=["image/png","image/jpeg","image/webp","image/gif"];function De(t){const r=(a,s=0)=>a.every((c,i)=>t[s+i]===c);if(r([137,80,78,71,13,10,26,10]))return"image/png";if(r([255,216,255]))return"image/jpeg";if(r([71,73,70,56])&&(t[4]===55||t[4]===57)&&t[5]===97)return"image/gif";if(r([82,73,70,70])&&r([87,69,66,80],8))return"image/webp"}const He=t=>({name:typeof t.name=="string"&&t.name?t.name.slice(0,300):"头像",...t.original===!0?{original:!0}:{},...typeof t.sourceHash=="string"?{sourceHash:t.sourceHash.slice(0,512)}:{}}),ze=t=>({enabled:t.enabled===!0,interval:Ma(typeof t.interval=="number"?t.interval:1),mode:t.mode==="random"?"random":"ordered"});function Ba(t=fetch){const r=[],a=new Map;let s=0;return{assets:r,async add(c){if(!c.images.length)return;const i=[];for(const p of c.images){const d=Ue(p.path);if(!d)throw new Error("轮换池中有无法读取的图片地址");let g=a.get(d);if(g===void 0){const h=await t(d,{mode:"same-origin",redirect:"error"});if(!h.ok)throw new Error(`读不到轮换图片「${p.name}」`);const w=await h.blob();if(w.size>ge)throw new Error(`轮换图片「${p.name}」超过 12 MB`);const f=new Uint8Array(await w.arrayBuffer()),b=De(f);if(!b)throw new Error(`轮换图片「${p.name}」不是支持的图片格式`);if(s+=Math.ceil(f.length/3)*4,s>We)throw new Error("轮换图片打包后超过 64 MB，请分批导出");g=r.push(`data:${b};base64,${Na(f)}`)-1,a.set(d,g)}i.push({asset:g,...He({...p})})}return{...ze(c),images:i}}}}function Ga(t){if(typeof t!="string"||t.length>ge*4/3+80)return;const r=t.indexOf(","),a=za.find(c=>t.slice(0,r)===`data:${c};base64`);if(!a)return;const s=t.slice(r+1);if(!(!s||s.length%4!==0||/[^A-Za-z0-9+/=]/.test(s)))try{const c=atob(s);if(c.length>ge)return;const i=Uint8Array.from(c,p=>p.charCodeAt(0));return De(i)!==a?void 0:new File([i],"头像",{type:a})}catch{return}}function Va(t,r){const a=new Map;let s=0;async function c(i){const p=Array.isArray(t)?t[i]:null;if(typeof p!="string"||s+p.length>We)return;s+=p.length;const d=Ga(p);if(d)try{return Ue((await r(d)).path)}catch{return}}return async i=>{if(!i||typeof i!="object")return{skipped:0};const p=i;if(!Array.isArray(p.images))return{skipped:0};const d=[];for(const h of p.images){if(!h||typeof h!="object"||!Number.isSafeInteger(h.asset)||h.asset<0)continue;a.has(h.asset)||a.set(h.asset,c(h.asset));const w=await a.get(h.asset);w&&d.push({path:w,...He(h)})}const g=p.images.length-d.length;return d.length?{rotation:{...ze(p),images:d},skipped:g}:{skipped:g}}}const Be="third-party/st-persona-wardrobe",Qa="1.8.0",Ja=900*1e3,fe="st_pw_last_update_check_ts",Gt="st_pw_update_available_cache",ve=6;function Vt(t,r="",{subtitle:a="",placeholder:s=""}={}){return Ua(t,String(r??""),"确定",{subtitle:a,placeholder:s,trim:!1})}function ot(t,r=""){return Oa(t,r,"确定")}function Za(t){const r=[],a=new Set,s=c=>{const i=V(c);!i.parent||a.has(i.parent)||(a.add(i.parent),r.push(i.parent))};for(const c of t?.groups||[])s(c);for(const c of Object.values(t?.profiles||{}))for(const i of K(c))s(i);return r}function he(t){if(!(t instanceof Map)||t.size===0)return!1;const r=G(),a=i=>t.has(i)?t.get(i):i,s=[],c=new Set;for(const i of r.groups||[]){const p=Nt(a(i));p&&!c.has(p)&&(c.add(p),s.push(p))}for(const i of t.values()){const p=Nt(i);p&&!c.has(p)&&(c.add(p),s.push(p))}r.groups=s;for(const i of Object.values(r.profiles||{})){if(!i||typeof i!="object")continue;const p=K(i);p.some(d=>t.has(d))&&St(i,p.map(a))}if(o.activeFilter.startsWith("group:")){const i=o.activeFilter.slice(6);if(t.has(i)){const p=Nt(t.get(i)),d=V(i),g=V(p);!d.isSubgroup&&g.isSubgroup?o.activeFilter=`gparent:${g.parent}`:p&&(o.activeFilter=`group:${p}`)}}for(const i of t.values()){const p=V(i);p.isSubgroup&&o.collapsedSections.delete(`gparent:${p.parent}`),p.fullName&&o.collapsedSections.delete(`group:${p.fullName}`)}return!0}function Mt(t,r){const a=String(r??"").trim();if(!a||!t)return K(t);const s=K(t);return s.includes(a)||s.push(a),St(t,s)}function Qt(t,r){const a=String(r??"").trim();if(!a||!t)return K(t);const s=K(t).filter(c=>c!==a);return St(t,s)}function ye(t){const r=Math.max(0,Number(t)||0);if(r<=0)return"0 分";if(r<6e4)return`${Math.max(1,Math.round(r/1e3))} 秒`;const a=Math.floor(r/6e4);if(a<60){const i=Math.round(r%6e4/1e3);return i>0?`${a} 分 ${i} 秒`:`${a} 分钟`}const s=Math.floor(a/60),c=a%60;return c>0?`${s} 小时 ${c} 分`:`${s} 小时`}function nt(){try{const t=G();t.collapsedSections=[...o.collapsedSections],j()}catch{}}function Jt(t){try{const r=G();return Array.isArray(r.collapsedRightBlocks)&&r.collapsedRightBlocks.includes(t)}catch{return!1}}function Ka(t){if(!t)return;const r=G();Array.isArray(r.collapsedRightBlocks)||(r.collapsedRightBlocks=[]);const a=r.collapsedRightBlocks.indexOf(t);a!==-1?r.collapsedRightBlocks.splice(a,1):r.collapsedRightBlocks.push(t),j(),O()}function ne(t,r=!1){const a=[...new Set((t.groups||[]).map(c=>Nt(c)).filter(Boolean))];for(const c of Object.values(t.profiles||{}))for(const i of K(c))i&&!a.includes(i)&&a.push(i);if(!r)return a;const{customGroups:s}=Ct(X());return Ea([...new Set([...a,...s.map(c=>c.name)])],Array.isArray(t.wardrobeGroupOrder)?t.wardrobeGroupOrder:[])}function $e(t,r){const a=new Set(ne(t));t.groups=r.filter(s=>a.has(s)),t.wardrobeGroupOrder=r,O(),j(),W()}function Xa(t,r){const a=Nt(t);if(!a)return;const s=G(),c=ne(s,!0),i=V(a);if(i.isSubgroup){const p=[];for(let h=0;h<c.length;h++){const w=V(c[h]);w.isSubgroup&&w.parent===i.parent&&p.push(h)}const d=p.findIndex(h=>c[h]===a);if(d===-1)return;const g=p.map(h=>c[h]);if(r==="top"&&d>0)g.splice(d,1),g.unshift(a);else if(r==="up"&&d>0)[g[d-1],g[d]]=[g[d],g[d-1]];else if(r==="down"&&d<g.length-1)[g[d+1],g[d]]=[g[d],g[d+1]];else return;p.forEach((h,w)=>{c[h]=g[w]}),$e(s,c);return}Ge(a,r)}function Ge(t,r){const a=String(t||"").trim();if(!a)return;const s=G(),c=ne(s,!0),i=[],p=new Map;for(const g of c){const h=V(g).parent;let w=p.get(h);w||(w={key:h,items:[]},p.set(h,w),i.push(w)),w.items.push(g)}const d=i.findIndex(g=>g.key===a);if(d!==-1){if(r==="top"&&d>0){const[g]=i.splice(d,1);i.unshift(g)}else if(r==="up"&&d>0)[i[d-1],i[d]]=[i[d],i[d-1]];else if(r==="down"&&d<i.length-1)[i[d+1],i[d]]=[i[d],i[d+1]];else return;$e(s,i.flatMap(g=>g.items))}}function Ve(t){if(Array.isArray(t))return t;if(t&&typeof t=="object"){if(Array.isArray(t.messages))return t.messages;if(Array.isArray(t.chat))return t.chat}return[]}function ke(t=document.querySelector("#stm_pw_wardrobe_modal")){const r=t?.querySelector(".st-pw-scan-status");if(!r)return;const a=o.wardrobeScanProgress;r.hidden=!a,r.querySelector("[data-pw-scan-label]").textContent=a?.name?`正在扫描统计 · ${a.name}`:"正在扫描统计",r.querySelector("[data-pw-scan-count]").textContent=a?.total?`${a.current} / ${a.total}`:"";const s=r.querySelector("progress");a?.total?(s.max=a.total,s.value=a.current):s.removeAttribute("value"),t.querySelector(".st-pw-home-scan-btn").disabled=o.isScanningHistory,t.querySelector(".st-pw-scan-indicator").hidden=!a}function _e(t,r,a){o.wardrobeScanProgress={current:t,total:r,name:a},ke()}async function Ya({silent:t=!1}={}){if(!o.isScanningHistory){o.isScanningHistory=!0,t||(o.scanProgressText="准备扫描…",_e(0,0,""),O(),W());try{await _t();const r=at(),a=typeof r.getRequestHeaders=="function"?r.getRequestHeaders():{"Content-Type":"application/json"};let s=Array.isArray(r.characters)?r.characters:[];if(s.length>0)o.cachedHostCharacters=s;else try{const b=await fetch("/api/characters/all",{method:"POST",headers:a,body:JSON.stringify({})});if(b.ok){const y=await b.json();Array.isArray(y)&&y.length>0&&(s=y,o.cachedHostCharacters=y)}}catch{}const c=Array.isArray(r.groups)?r.groups:[],i=X(),p=r.powerUserSettings||globalThis.power_user||{},d=yt(),g=p.default_persona||d||(i.length===1?i[0].avatarId:"");let h=0,w=0;const f=s.length+c.length;for(let b=0;b<s.length;b++){const y=s[b],u=String(y?.name||"").trim(),x=String(y?.avatar||"").trim();if(!u||!x)continue;t||(o.scanProgressText=`扫描中 (${b+1}/${f})：${u}`,_e(b+1,f,u));let $=[];try{const P=await fetch("/api/characters/chats",{method:"POST",headers:a,body:JSON.stringify({avatar_url:x,ch_name:u,metadata:!0})});if(P.ok){const S=await P.json();$=Array.isArray(S)?S:Object.values(S||{})}}catch{}if(!Array.isArray($)||$.length===0)continue;let A=!1;const q=i.filter(P=>P.meta.boundCharacters.some(S=>S.toLowerCase()===u.toLowerCase())),L=q.length===1?q[0].avatarId:"";for(const P of $){const S=String(P?.file_name||P?.file_id||"").trim();if(!S)continue;const k=S.replace(/\.jsonl$/i,"");try{const e=await fetch("/api/chats/get",{method:"POST",headers:a,body:JSON.stringify({ch_name:u,file_name:k,avatar_url:x,allow_not_found:!0})});if(!e.ok)continue;const n=Ve(await e.json());if(!Array.isArray(n)||n.length===0)continue;const l=n[0],v=l&&typeof l=="object"&&!Object.hasOwn(l,"mes")&&(Object.hasOwn(l,"user_name")||Object.hasOwn(l,"chat_metadata")),E=v?{...l,chat_metadata:{...P?.chat_metadata||{},...l.chat_metadata||{}}}:{chat_metadata:P?.chat_metadata||{}},T=v?n.slice(1):n;if(T.length===0)continue;Pe({charName:u,charAvatar:x,chatId:k,headerObj:E,messages:T,allPersonas:i,fallbackAvatarId:L,unattributedUserFallbackId:L||g})&&(w++,A=!0)}catch{}}A&&h++}for(let b=0;b<c.length;b++){const y=c[b],u=String(y?.name||y?.id||"").trim();if(!u)continue;const x=`${u} (群聊)`;t||_e(s.length+b+1,f,x);const $=String(y?.avatar_url||`group:${y.id}`).trim(),A=new Set;if(y?.chat_id&&A.add(String(y.chat_id).replace(/\.jsonl$/i,"").trim()),Array.isArray(y?.chats))for(const S of y.chats){const k=String(S||"").replace(/\.jsonl$/i,"").trim();k&&A.add(k)}if(A.size===0)continue;const q=i.filter(S=>S.meta.boundCharacters.some(k=>k.toLowerCase()===u.toLowerCase())),L=q.length===1?q[0].avatarId:"";let P=!1;for(const S of A)try{const k=await fetch("/api/chats/group/get",{method:"POST",headers:a,body:JSON.stringify({id:S,allow_not_found:!0})});if(!k.ok)continue;const e=Ve(await k.json());if(!Array.isArray(e)||e.length===0)continue;const n=e[0],l=n&&typeof n=="object"&&!Object.hasOwn(n,"mes")&&(Object.hasOwn(n,"user_name")||Object.hasOwn(n,"chat_metadata")),v=l?n:{chat_metadata:{}},E=l?e.slice(1):e;if(E.length===0)continue;Pe({charName:x,charAvatar:$,chatId:S,headerObj:v,messages:E,allPersonas:i,fallbackAvatarId:L,unattributedUserFallbackId:L||g})&&(w++,P=!0)}catch{}P&&h++}if(ya(),s.length>0||c.length>0){const b=G();b._autoScannedStatsVersion=2}j(),t||globalThis.toastr?.success?.(`历史统计回溯完成：共扫描识别 ${h} 个角色/群聊、${w} 个聊天档`)}catch(r){console.error(`[${lt}] 历史聊天扫描异常:`,r),t||globalThis.toastr?.error?.(`扫描出错：${r.message}`)}finally{o.isScanningHistory=!1,o.scanProgressText="",o.wardrobeScanProgress=null,ke(),O(),W()}}}function Qe(){const t=new Set;try{const a=at();if(typeof a.getWorldInfoNames=="function")for(const s of a.getWorldInfoNames())typeof s=="string"&&s.trim()&&t.add(s.trim())}catch{}if(Array.isArray(o.hostWorldInfoModule?.world_names))for(const a of o.hostWorldInfoModule.world_names)typeof a=="string"&&a.trim()&&t.add(a.trim());if(Array.isArray(globalThis.world_names))for(const a of globalThis.world_names)typeof a=="string"&&a.trim()&&t.add(a.trim());const r=["#world_editor_select option","#persona_description_lorebook option","#character_world option"];for(const a of r)document.querySelectorAll(a).forEach(s=>{const c=(s.textContent||"").trim(),i=(s.value||"").trim();c&&!c.startsWith("---")&&!c.startsWith("Select")&&!c.includes("None")&&!c.includes("无")&&i!==""&&t.add(c)});return[...t].sort((a,s)=>a.localeCompare(s,"zh-CN"))}async function Je({targetAvatarId:t=""}={}){if(t){const a=document.querySelector("#avatar_upload_overwrite"),s=document.querySelector("#avatar_upload_file");if(a&&s){a.value=t,s.click();return}yt()!==t&&await Te(t,{allowChatAutoLock:!1});const c=document.querySelector("#persona_set_image_button");if(c){c.click();return}return}const r=document.querySelector("#user_avatar_block .avatar_upload");if(r)r.click();else{const a=document.querySelector("#avatar_upload_overwrite");a&&(a.value=""),document.querySelector("#avatar_upload_file")?.click()}}function ts(t){const r=G(),a=Array.isArray(t)?t:X(),s=we(a);if(s.length===0)return{groupCount:0,memberCount:0};const c=[...new Set(r.groups.filter(Boolean))];let i=0,p=0;for(const d of s){const g=c.find(w=>{const f=V(w);return w.toLowerCase()===d.keyLower||f.isSubgroup&&f.child.toLowerCase()===d.keyLower})||d.name;r.groups.includes(g)||r.groups.push(g),Array.isArray(r.excludedAutoSameNames)&&(r.excludedAutoSameNames=r.excludedAutoSameNames.filter(w=>String(w||"").trim().toLowerCase()!==d.keyLower));for(const w of d.members)Mt(rt(w.avatarId),g),p++;o.collapsedSections.delete(`group:${g}`);const h=V(g);h.isSubgroup&&o.collapsedSections.delete(`gparent:${h.parent}`),i++}return nt(),O(),j(),{groupCount:i,memberCount:p}}function $t(){const t=new Set(X().map(r=>r.avatarId));for(const r of[...o.multiSelectedIds])t.has(r)||o.multiSelectedIds.delete(r);return[...o.multiSelectedIds]}function Zt(){const t=o.multiSelectedIds.size,r=t>0;document.querySelectorAll("#stm_pw_wardrobe_modal .st-pw-persona-item[data-avatar-id]").forEach(a=>{const s=a.getAttribute("data-avatar-id")||"",c=o.multiSelectedIds.has(s);a.classList.toggle("is-multi-checked",c);const i=a.querySelector(".st-pw-multi-check");i&&i.checked!==c&&(i.checked=c)}),document.querySelectorAll(".st-pw-multi-count-num").forEach(a=>{a.textContent=String(t)}),document.querySelectorAll(".st-pw-toggle-multi-btn").forEach(a=>{o.multiSelectMode?(a.classList.add("is-active-mode"),a.innerHTML=`<i class="fa-solid fa-check-double"></i> 完成${t>0?` (${t})`:""}`):(a.classList.remove("is-active-mode"),a.innerHTML='<i class="fa-solid fa-square-check"></i> 多选')}),document.querySelectorAll(".st-pw-multi-group-select, .st-pw-multi-char-select, .st-pw-multi-book-select, .st-pw-multi-fav-on, .st-pw-multi-fav-off, .st-pw-multi-export, .st-pw-multi-delete, .st-pw-multi-clear, [data-pw-needs-selection]").forEach(a=>{a.disabled=!r}),document.querySelectorAll("[data-pw-bulk-gate]").forEach(a=>a.setAttribute("aria-disabled",String(!r)))}async function Ze(t){const r=$t();if(r.length===0)return;const a=G();if(t==="__new__"){pt({mode:"create_group",preselectedIds:r,onSaved:()=>{o.multiSelectedIds.clear(),W()}});return}if(t==="__ungroup__"){for(const c of r)St(rt(c),[]);o.multiSelectedIds.clear(),O(),j(),W(),globalThis.toastr?.success?.(`已清空 ${r.length} 个 User 的全部自定义分组`);return}if(String(t||"").startsWith("remove:")){const c=String(t).slice(7).trim();if(!c)return;for(const i of r)Qt(rt(i),c);o.multiSelectedIds.clear(),O(),j(),W(),globalThis.toastr?.success?.(`已将 ${r.length} 个 User 从分组「${c}」移出`);return}const s=String(t||"").replace(/^add:/,"").trim();if(s){a.groups.includes(s)||a.groups.push(s);for(const c of r)Mt(rt(c),s);o.collapsedSections.delete(`group:${s}`),nt(),o.multiSelectedIds.clear(),O(),j(),W(),globalThis.toastr?.success?.(`已将 ${r.length} 个 User 加入分组「${s}」`)}}async function Ke(t){const r=$t();if(r.length===0||!t)return;if(t==="__clear_all_chars__"){if(!await ot("批量解绑角色卡",`确定清空所选 ${r.length} 个 User 身上的全部角色连线/绑定吗？`))return;const s=X(),c=new Map(s.map(i=>[i.avatarId,i]));for(const i of r){const p=[...c.get(i)?.meta?.boundCharacters||[]];for(const g of p)await Bt(i,g,{skipRefresh:!0});const d=rt(i);d.boundCharacters=[];try{const g=at().powerUserSettings||globalThis.power_user;Array.isArray(g?.persona_descriptions?.[i]?.connections)&&(g.persona_descriptions[i].connections=[])}catch{}}o.hostPersonasModule?.updatePersonaConnectionsAvatarList?.(),o.hostPersonasModule?.updatePersonaUIStates?.(),o.multiSelectedIds.clear(),O(),j(),W(),globalThis.toastr?.success?.(`已清空 ${r.length} 个 User 的全部角色绑定`);return}let a=t;if(t==="__custom_char__"){const s=await Vt("批量绑定到角色名","",{subtitle:`将选中的 ${r.length} 个 User 绑定到同一角色组`,placeholder:"输入角色名称…"});if(!s||!s.trim())return;a=s.trim()}await xt();for(const s of r)await qt(s,a,{skipRefresh:!0});o.hostPersonasModule?.updatePersonaConnectionsAvatarList?.(),o.hostPersonasModule?.updatePersonaUIStates?.(),o.collapsedSections.delete(`char:${a}`),nt(),o.multiSelectedIds.clear(),O(),j(),W(),globalThis.toastr?.success?.(`已将 ${r.length} 个 User 绑定到角色「${a}」`)}async function es(t){if(!t)return!1;const r=X().find(c=>c.avatarId===t),a=[...r?.meta?.boundCharacters||[]];if(a.length===0||!await ot("清空绑定角色卡",`确定清空「${r?.name||t}」绑定的全部 ${a.length} 张角色卡吗？`))return!1;await xt();for(const c of a)await Bt(t,c,{skipRefresh:!0});const s=rt(t);s.boundCharacters=[];try{const c=at().powerUserSettings||globalThis.power_user;Array.isArray(c?.persona_descriptions?.[t]?.connections)&&(c.persona_descriptions[t].connections=[])}catch{}return o.expandedBoundCharsForAvatar.delete(t),o.hostPersonasModule?.updatePersonaConnectionsAvatarList?.(),o.hostPersonasModule?.updatePersonaUIStates?.(),O(),j(),W(),globalThis.toastr?.success?.(`已清空「${r?.name||t}」的 ${a.length} 个角色绑定`),!0}async function Xe(t){const r=$t();if(r.length===0||!t)return;const a=t==="__clear_book__"?"":String(t).trim();await xt();for(const s of r)await me(s,{lorebook:a},{deferCommit:!0});O(),j(),W(),globalThis.toastr?.success?.(a?`已为 ${r.length} 个 User 批量绑定主世界书「${a}」`:`已解绑 ${r.length} 个 User 的主世界书`)}function Ye(t){const r=$t();if(r.length!==0){for(const a of r){const s=rt(a);s.favorite=!!t}O(),j(),W(),globalThis.toastr?.success?.(t?`已批量收藏 ${r.length} 个 User`:`已取消 ${r.length} 个 User 的收藏`)}}async function ta(t=null){const r=t?[t]:$t();if(r.length===0)return;const a=yt(),s=[],c=[];for(const u of r)u==="user-default.png"||u===a||u.startsWith("luker_dedicated__")?s.push(u):c.push(u);if(c.length===0){globalThis.toastr?.warning?.("当前正在使用的人设与系统默认人设受保护，不可在批量操作中直接删除");return}const i=X(),p=new Map(i.map(u=>[u.avatarId,u.name])),d=c.slice(0,6).map(u=>p.get(u)||u).join("、"),g=s.length>0?`
（已自动跳过 ${s.length} 个当前使用中/默认保护人设）`:"";if(!await ot(t?"删除人设":`批量删除 ${c.length} 个人设`,`确定永久删除「${d}${c.length>6?"…":""}」共 ${c.length} 个人设及其头像吗？此操作不可撤销！${g}`))return;const h=at(),w=typeof h.getRequestHeaders=="function"?h.getRequestHeaders():{"Content-Type":"application/json"},f=h.powerUserSettings||globalThis.power_user||{},b=G();let y=0;for(const u of c)if(u!==yt())try{(await fetch("/api/avatars/delete",{method:"POST",headers:w,body:JSON.stringify({avatar:u})})).ok&&(y++,o.wardrobeDrafts.delete(u),f.personas&&delete f.personas[u],f.persona_descriptions&&delete f.persona_descriptions[u],f.default_persona===u&&(f.default_persona=null),delete b.profiles[u],b.avatarUrlCache&&delete b.avatarUrlCache[u],o.multiSelectedIds.delete(u))}catch(x){console.warn(`[${lt}] 批量删除 ${u} 跳过:`,x)}await _t();try{await o.hostPersonasModule?.getUserAvatars?.(!0,yt())}catch{}if(O(),j(),W(),y===0){globalThis.toastr?.warning?.("未删除任何人设，请确认它没有在使用中。");return}globalThis.toastr?.success?.(`已删除 ${y} 个人设${s.length?`（保留 ${s.length} 个受保护项）`:""}`)}async function ea(t,r,a=null){const s=String(r||"").trim();if(!t||!s)return null;let c=t.description||"";if(t.isActive){const d=document.querySelector("#persona_description");d&&typeof d.value=="string"&&(c=d.value)}const i=t.lorebook||"",p={};if(i)try{const d=await be(i);for(const[g,h]of Object.entries(d?.entries||{}))h&&typeof h=="object"&&(p[g]={disable:!!h.disable,constant:!!h.constant})}catch(d){console.warn(`[${lt}] 快照读取主世界书条目状态跳过:`,d)}return{id:a||`preset_${Date.now()}_${Math.random().toString(36).slice(2,6)}`,name:s,updatedAt:Date.now(),description:c,lorebook:i,primaryEntryStates:p,extraWorldbooks:structuredClone(t.meta.extraWorldbooks||[]),traits:structuredClone(t.meta.traits||[])}}async function Se(t,{customName:r="",fromPreset:a=null}={}){if(!t)return null;await xt();const s=a?`${t.name} (${a.name})`:`${t.name} (变体)`,c=r||await Vt("输入克隆出的新 User 变体名称",s,{subtitle:"将连同头像、头像轮换、世界书、随身设定与状态快照完整克隆"});if(!c||!c.trim())return null;const i=c.trim(),p=i.replace(/[^a-zA-Z0-9]/g,"").slice(0,20)||"variant",d=`${Date.now()}-${p}.png`,g=at(),h=g.powerUserSettings;try{let L=null;for(const P of[t.avatarUrl,`/User Avatars/${encodeURIComponent(t.avatarId)}`,"/img/ai4.png"])if(P)try{const S=await fetch(P);if(S.ok){L=await S.blob();break}}catch{}if(L){const P=new File([L],"avatar.png",{type:L.type||"image/png"}),S=new FormData;S.append("avatar",P),S.append("overwrite_name",d);const k=typeof g.getRequestHeaders=="function"?{...g.getRequestHeaders({omitContentType:!0})}:{};delete k["Content-Type"],delete k["content-type"],await fetch("/api/avatars/upload",{method:"POST",headers:k,cache:"no-cache",body:S})}}catch(L){console.warn(`[${lt}] 克隆头像上传警告（将继续写入人设记录）:`,L)}const w=a&&a.description!==void 0?a.description:t.description||"",f=a&&a.lorebook!==void 0?a.lorebook:t.lorebook||"",b=h?.persona_descriptions?.[t.avatarId]||{},y=b.position??0,u=b.depth??2,x=b.role??0;if(typeof o.hostPersonasModule?.initPersona=="function")try{await o.hostPersonasModule.initPersona(d,i,w,"",{position:y,depth:u,role:x,lorebook:f})}catch{}h&&(h.personas||(h.personas={}),h.persona_descriptions||(h.persona_descriptions={}),h.personas[d]=i,h.persona_descriptions[d]={description:w,position:y,depth:u,role:x,lorebook:f,title:"",connections:structuredClone(b.connections||[])});const $=G(),A=t.meta,q=K(A);$.profiles[d]={favorite:!!A.favorite,group:q[0]||"",groups:[...q],tags:[...A.tags||[]],boundCharacters:[...A.boundCharacters||[]],note:A.note||"",extraWorldbooks:structuredClone(a?a.extraWorldbooks||[]:A.extraWorldbooks||[]),traits:structuredClone(a?a.traits||[]:A.traits||[]),presets:structuredClone(A.presets||[]),activePresetId:a?a.id:A.activePresetId||""};for(const L of A.boundCharacters||[])await qt(d,L);Pa(t.avatarId,d),j(),o.diskAvatarSet instanceof Set&&o.diskAvatarSet.add(d),await _t();try{await o.hostPersonasModule?.getUserAvatars?.(!0,d)}catch{}return o.selectedAvatarId=d,W(),globalThis.toastr?.success?.(`已完整克隆变体「${i}」`),d}function as(t){return new Promise((r,a)=>{if(typeof FileReader=="function"){const s=new FileReader;s.onload=()=>r(String(s.result||"")),s.onerror=()=>a(s.error||new Error("FileReader 读取失败")),s.readAsDataURL(t);return}t.arrayBuffer().then(s=>{const c=new Uint8Array(s);let i="";for(let d=0;d<c.length;d++)i+=String.fromCharCode(c[d]);const p=typeof btoa=="function"?btoa(i):globalThis.Buffer?.from(s).toString("base64")||"";r(`data:${t.type||"image/png"};base64,${p}`)}).catch(a)})}function ss(t){const r=String(t||"").trim().match(/^data:([^;,]+)?(;base64)?,(.*)$/s);if(!r)return null;const a=r[1]||"image/png",s=!!r[2],c=r[3]||"";try{if(s){const i=typeof atob=="function"?atob(c):globalThis.Buffer?.from(c,"base64").toString("binary")||"",p=new Uint8Array(i.length);for(let d=0;d<i.length;d++)p[d]=i.charCodeAt(d);return new Blob([p],{type:a})}return new Blob([decodeURIComponent(c)],{type:a})}catch{return null}}async function ns(t){const r=/^https?:\/\//i.test(String(t.avatarUrl||""))?String(t.avatarUrl):"";if(String(t.avatarUrl||"").startsWith("data:image/")&&!Ie(t.avatarUrl))return{avatarDataUri:t.avatarUrl,externalAvatarUrl:r};const a=[`/User Avatars/${encodeURIComponent(t.avatarId)}`,t.avatarUrl].filter(Boolean);for(const s of a)try{const c=await fetch(s);if(!c.ok)continue;const i=await c.blob();if(!i||i.size<=68)continue;const p=await as(i);if(p&&!Ie(p))return{avatarDataUri:p,externalAvatarUrl:r}}catch{}return{avatarDataUri:"",externalAvatarUrl:r}}function rs(t,r){if(document.querySelector("dialog.st-pw-share-options[open]"))return Promise.resolve(null);va();const a=document.createElement("dialog");return a.setAttribute("data-stn-part","dialog"),a.dataset.stnDialog="prompt",a.className="st-pw-share-options",a.setAttribute("aria-labelledby","st-pw-share-options-title"),a.innerHTML=`
    <form method="dialog">
      <h3 id="st-pw-share-options-title">导出人设分享包</h3>
      <p>人设和头像会照常导出。还想一起带走什么？</p>
      ${t?`<label><input data-stn-part="check" type="checkbox" name="worldbooks"><span>关联世界书 <small>${t} 本</small></span></label>`:""}
      ${r?`<label><input data-stn-part="check" type="checkbox" name="rotation"><span>头像轮换池 <small>${r} 张图片及轮换设置 · 文件会变大</small></span></label>`:""}
      <footer>
        <button type="button" class="menu_button st-pw-mini-btn" data-stn-action="secondary" autofocus>取消</button>
        <button data-stn-intent="export" type="submit" class="menu_button st-pw-mini-btn st-pw-primary-btn" data-stn-action="primary" value="export">导出</button>
      </footer>
    </form>`,document.body.append(a),new Promise(s=>{a.querySelector('button[type="button"]').addEventListener("click",()=>a.close()),a.addEventListener("close",()=>{const c=a.returnValue==="export"?{worldbooks:a.querySelector('input[name="worldbooks"]')?.checked===!0,rotation:a.querySelector('input[name="rotation"]')?.checked===!0}:null;a.remove(),s(c)},{once:!0});try{a.showModal()}catch{a.remove(),globalThis.toastr?.error?.("当前浏览器无法打开导出选项"),s(null)}})}async function re(t,r=[]){try{return await os(t,r)}catch{return At("error","人设导出失败，请检查文件大小和头像。"),!1}}async function os(t,r){const a=(Array.isArray(t)?t:[t]).map(L=>String(L||"").trim()).filter(Boolean);if(a.length===0)return globalThis.toastr?.warning?.("请先选择要导出的 User 人设"),!1;const s=X(),c=new Map(s.map(L=>[L.avatarId,L])),i=a.map(L=>c.get(L)).filter(Boolean);if(i.length===0)return globalThis.toastr?.warning?.("未找到要导出的 User 人设"),!1;const p=await Ca("人设",i.length);if(!p)return!1;const d=new Set;for(const L of i){L.lorebook&&d.add(L.lorebook);for(const P of L.meta?.extraWorldbooks||[])P?.name&&d.add(P.name);for(const P of L.meta?.presets||[])P?.lorebook&&d.add(P.lorebook)}const g=new Map(i.map(L=>[L.avatarId,Fe({kind:"persona",id:L.avatarId})])),h=new Set([...g.values()].flatMap(L=>L.images.map(P=>P.path))).size,w=h?await rs(d.size,h):{rotation:!1,worldbooks:d.size>0&&await ot("附带打包关联世界书？",`所选人设关联了 ${d.size} 本世界书。点「确定」一并打包；点「取消」只导出人设和头像。`)};if(!w)return!1;const f=w.rotation?Ba():null,b=at().powerUserSettings||globalThis.power_user||{},y=[];for(const L of i){let P=L.description||"";if(L.isActive){const v=document.querySelector("#persona_description");v&&typeof v.value=="string"&&(P=v.value)}const S=b.persona_descriptions?.[L.avatarId]||{},{avatarDataUri:k,externalAvatarUrl:e}=await ns(L);let n;if(f)try{n=await f.add(g.get(L.avatarId))}catch(v){return globalThis.toastr?.error?.(`没有导出分享包：${v.message}。也可以取消勾选头像轮换池再导出。`),!1}const l=[...new Set([...K(L.meta),...r.filter(v=>v.members.some(E=>E.avatarId===L.avatarId)).map(v=>v.name)])];y.push({name:L.name,...n?{avatarRotation:n}:{},originalAvatarId:L.avatarId,avatarDataUri:k,externalAvatarUrl:e,description:P,lorebook:L.lorebook||"",position:S.position??0,depth:S.depth??2,role:S.role??0,title:S.title??L.title??"",profile:{favorite:!!L.meta?.favorite,group:l[0]||"",groups:l,tags:[...L.meta?.tags||[]],note:L.meta?.note||"",extraWorldbooks:structuredClone(L.meta?.extraWorldbooks||[]),traits:structuredClone(L.meta?.traits||[]),presets:structuredClone(L.meta?.presets||[]),activePresetId:L.meta?.activePresetId||""}})}const u={};if(w.worldbooks)for(const L of d)try{const P=await be(L);P&&typeof P=="object"&&(u[L]=P)}catch(P){console.warn(`[${lt}] 导出分享包读取世界书「${L}」跳过:`,P)}const x={format:"st-persona-wardrobe-share-pack",version:1,exportedAt:new Date().toISOString(),personas:y,bundledWorldbooks:u,...f?.assets.length?{rotationImages:f.assets}:{}},$=new Date().toISOString().slice(0,10);let A=`persona-share-pack-${y.length}items-${$}.json`;y.length===1&&(A=`persona-share-${String(y[0].name||"user").replace(/[\\/:*?"<>|]/g,"_").trim().slice(0,32)||"user"}.json`);const q=new TextEncoder().encode(JSON.stringify(x,null,2));if(p==="zip"){if(q.length>128*1024*1024)throw Error("分享包超过 128 MB，请分批导出。");const L=Fa([{path:A,data:q}]);await Oe(new Blob([L],{type:"application/zip"}),A.replace(/\.json$/,".zip"),"zip")}else await Oe(new Blob([q],{type:"application/json"}),A,"json");return globalThis.toastr?.success?.(`已导出 ${y.length} 个人设分享包${Object.keys(u).length?`（含 ${Object.keys(u).length} 本世界书）`:""}${f?.assets.length?`（含 ${f.assets.length} 张轮换图片）`:""}`),!0}async function aa(t){if(!t||typeof t!="object")throw new Error("无效的 JSON 文件内容");if(!Array.isArray(t.personas)&&t.profiles&&typeof t.profiles=="object"){const f=G();return Array.isArray(t.groups)&&(f.groups=[...new Set([...f.groups,...t.groups])]),Object.assign(f.profiles,t.profiles),O(),j(),W(),globalThis.toastr?.success?.("检测到整库配置备份，已合并恢复分组与配置"),[]}if(!Array.isArray(t.personas)||t.personas.length===0)throw new Error("分享包中未找到有效的人设数据 (personas)");await xt();const r=at(),a=r.powerUserSettings||globalThis.power_user,s=G();let c=0;if(t.bundledWorldbooks&&typeof t.bundledWorldbooks=="object"){const f=new Set(Qe());for(const[b,y]of Object.entries(t.bundledWorldbooks)){const u=String(b||"").trim();if(!(!u||!y||typeof y!="object")&&!f.has(u))try{await ht(u,y),f.add(u),c++}catch(x){console.warn(`[${lt}] 导入附带世界书「${u}」跳过:`,x)}}}const i=Va(t.rotationImages,Wa);let p=0;const d=[];let g=0,h=Date.now();for(let f=0;f<t.personas.length;f++){const b=t.personas[f];if(!b||typeof b!="object")continue;const y=String(b.name||`导入人设_${f+1}`).trim()||`导入人设_${f+1}`,u=y.replace(/[^a-zA-Z0-9]/g,"").slice(0,18)||"persona";let x;do x=String(h++)+"-"+u+".png";while(Object.hasOwn(a?.personas??{},x)||o.diskAvatarSet?.has(x));let $=b.avatarDataUri?ss(b.avatarDataUri):null,A=!!($&&$.size>68);if(!$)try{const T=await fetch("/img/ai4.png");T.ok&&($=await T.blob())}catch{}if(!$){g++;continue}try{const T=new File([$],"avatar.png",{type:$.type||"image/png"}),N=new FormData;N.append("avatar",T),N.append("overwrite_name",x);const U=typeof r.getRequestHeaders=="function"?{...r.getRequestHeaders({omitContentType:!0})}:{};if(delete U["Content-Type"],delete U["content-type"],!(await fetch("/api/avatars/upload",{method:"POST",headers:U,cache:"no-cache",body:N})).ok)throw Error("头像上传失败")}catch{g++;continue}const q=String(b.description??""),L=String(b.lorebook??""),P=Number.isFinite(Number(b.position))?Number(b.position):0,S=Number.isFinite(Number(b.depth))?Number(b.depth):2,k=Number.isFinite(Number(b.role))?Number(b.role):0,e=String(b.title??"");if(typeof o.hostPersonasModule?.initPersona=="function")try{await o.hostPersonasModule.initPersona(x,y,q,e,{position:P,depth:S,role:k,lorebook:L})}catch{}a&&(a.personas||(a.personas={}),a.persona_descriptions||(a.persona_descriptions={}),a.personas[x]=y,a.persona_descriptions[x]={description:q,position:P,depth:S,role:k,lorebook:L,title:e,connections:[]});const n=b.profile&&typeof b.profile=="object"?b.profile:{},l=K(n);for(const T of l)s.groups.includes(T)||s.groups.push(T),o.collapsedSections.delete(`group:${T}`);!A&&/^https?:\/\//i.test(String(b.externalAvatarUrl||""))&&(s.avatarUrlCache[x]=String(b.externalAvatarUrl)),s.profiles[x]={favorite:!!n.favorite,group:l[0]||"",groups:[...l],tags:Array.isArray(n.tags)?n.tags.map(T=>String(T).trim()).filter(Boolean):[],boundCharacters:[],note:String(n.note||""),extraWorldbooks:Array.isArray(n.extraWorldbooks)?structuredClone(n.extraWorldbooks):[],traits:Array.isArray(n.traits)?structuredClone(n.traits):[],presets:Array.isArray(n.presets)?structuredClone(n.presets):[],activePresetId:String(n.activePresetId||""),lastUsedAt:Date.now(),usageStats:{chats:{},extraLiveMs:0}};const{rotation:v,skipped:E}=await i(b.avatarRotation);v&&ja({kind:"persona",id:x},v),p+=E,o.diskAvatarSet instanceof Set&&o.diskAvatarSet.add(x),d.push(x)}nt(),j(),await _t();const w=d[d.length-1]||"";if(w){try{await o.hostPersonasModule?.getUserAvatars?.(!0,yt()||w)}catch{}o.selectedAvatarId=w}return O(),W(),globalThis.toastr?.success?.(`成功导入 ${d.length} 个人设${c?`（自动补齐 ${c} 本世界书）`:""}`),g&&At("warning","有 "+g+" 个人设的头像上传失败，已跳过。"),p&&globalThis.toastr?.warning?.(`有 ${p} 张轮换图片无法恢复；人设和其他可用图片已导入。`),d}function sa(t=""){let r=document.querySelector("#st_pw_share_pack_file_input");r||(r=document.createElement("input"),r.type="file",r.id="st_pw_share_pack_file_input",r.accept=".json,.zip,.rar,application/json",r.multiple=!0,r.style.display="none",r.addEventListener("click",a=>a.stopPropagation()),r.addEventListener("change",async a=>{const s=r.dataset.targetGroup,c=Array.from(a.target.files??[]);if(c.length)try{const i=[];for(const d of await Ta(c)){if(!/\.json$/i.test(d.name))continue;const g=JSON.parse((await d.text()).replace(/^\uFEFF/,"")),h=Da(g);if(h){if(s)for(const w of h.personas){const f=w.profile&&typeof w.profile=="object"?w.profile:{};St(f,[...K(f),s]),w.profile=f}i.push(h)}else c.length===1&&/\.json$/i.test(c[0].name)&&g?.profiles&&i.push(g)}if(!i.length)throw Error("没有找到人设分享包或酒馆人设备份。");const p=i.reduce((d,g)=>d+(g.personas?.length??0),0);if(p&&!await ot("导入 User 人设","将新建 "+p+" 个人设，保留分享包里的分组，不覆盖已有同名人设。"))return;for(const d of i)await aa(d)}catch(i){globalThis.toastr?.error?.(`导入分享包失败：${i.message}`)}finally{r.value=""}}),document.body.appendChild(r)),r.dataset.targetGroup=t,r.click()}async function oe(t,{fromWardrobeModal:r=!1,uid:a=null}={}){const s=String(t||"").trim();if(!s)return globalThis.toastr?.warning?.("当前未绑定世界书"),!1;await xt();const c=a!=null&&String(a).trim()!=="";let i=!1,p=!1;if(c&&typeof globalThis.__TAURITAVERN__?.api?.worldInfo?.openEntry=="function")try{const d=Number.isFinite(Number(a))?Number(a):String(a).trim();(await globalThis.__TAURITAVERN__.api.worldInfo.openEntry({world:s,uid:d}))?.opened&&(i=!0,p=!0)}catch(d){console.warn(`[${lt}] TauriTavern worldInfo.openEntry 降级:`,d)}if(!i&&typeof o.hostWorldInfoModule?.openWorldInfoEditor=="function")try{await o.hostWorldInfoModule.openWorldInfoEditor(s),i=!0}catch{}if(!i){const d=document.querySelector("#WorldInfo")||document.querySelector("#world_info");d&&!_a(d)&&(document.querySelector("#WIDrawerIcon")||document.querySelector("#WI_button .drawer-toggle")||document.querySelector("#WI_button"))?.click();try{const h=at();typeof h.reloadWorldInfoEditor=="function"&&h.reloadWorldInfoEditor(s,!0)}catch{}const g=document.querySelector("#world_editor_select");if(g){let h=null;for(const w of g.options){const f=(w.textContent||"").trim(),b=(w.value||"").trim();if(f===s||b===s){h=w.value;break}}h!==null&&(g.value=h,globalThis.jQuery?globalThis.jQuery(g).trigger("change"):g.dispatchEvent(new Event("change",{bubbles:!0})),i=!0)}}if(!i)return globalThis.toastr?.warning?.(`未找到世界书「${s}」`),!1;if(c&&!p){const d=String(a).trim();setTimeout(()=>{try{const g=CSS.escape?CSS.escape(d):d.replaceAll('"','\\"'),h=document.querySelector(`#world_popup_entries_list .world_entry[uid="${g}"], #world_popup_entries_list [uid="${g}"]`);h instanceof HTMLElement&&(h.scrollIntoView({behavior:"smooth",block:"center"}),h.style.outline="2px solid rgba(255, 215, 110, 0.75)",setTimeout(()=>{h.style.outline=""},1800))}catch{}},220)}if(r){const d=document.querySelector("#stm_pw_wardrobe_modal");d&&!d.classList.contains("st-pw-hidden")?(d.classList.add("st-pw-hidden"),Ae(s,{returnTo:"modal"})):Ae(s,{returnTo:"native"})}else Ae(s,{returnTo:"native"});return!0}function Ae(t,{returnTo:r="native"}={}){ee();const a=document.createElement("div");a.dataset.stnPart="float-tools",a.id="st_pw_return_pill",a.className="menu_button st-pw-return-pill",a.innerHTML=`
    <span class="st-pw-return-pill-main" title="返回 User 人设栏目">
      <i class="fa-solid fa-arrow-left"></i>
      <span>返回人设管理 (${C(t)})</span>
    </span>
    <span class="st-pw-return-pill-close" title="关闭此悬浮按钮">
      <i class="fa-solid fa-xmark"></i>
    </span>
  `,a.querySelector(".st-pw-return-pill-main")?.addEventListener("click",s=>{s.stopPropagation(),ee(),r==="modal"?na():Me()}),a.querySelector(".st-pw-return-pill-close")?.addEventListener("click",s=>{s.stopPropagation(),ee()}),document.body.appendChild(a),o.minimizedReturnPill=a}async function is(t){const r=String(t||"").trim();if(!r){globalThis.toastr?.warning?.("请先选择一本世界书");return}let a=document.querySelector("#st_pw_wb_inspector_modal");a||(a=document.createElement("div"),a.id="st_pw_wb_inspector_modal",a.dataset.stnPart="overlay",a.className="st-pw-modal-backdrop",document.body.appendChild(a)),ae(a),It(a),a.classList.remove("st-pw-hidden"),a.innerHTML=`
    <div data-stn-part="dialog" data-stn-dialog="picker" class="st-pw-wb-dialog" role="dialog" aria-modal="true">
      <div class="st-pw-modal-header">
        <div class="st-pw-header-left">
          <span class="st-pw-modal-title">${C(r)}</span>
          <span class="st-pw-header-meta">读取中…</span>
        </div>
        <div class="st-pw-modal-header-actions">
          <button data-stn-action="tool" type="button" class="menu_button st-pw-mini-btn st-pw-close-wb-modal" title="关闭"><i class="fa-solid fa-xmark"></i> 关闭</button>
        </div>
      </div>
      <div class="st-pw-wb-body st-pw-loading-state">
        正在加载「${C(r)}」…
      </div>
    </div>
  `,a.querySelector(".st-pw-close-wb-modal")?.addEventListener("click",()=>{a.classList.add("st-pw-hidden")});try{const s=await be(r);ls(a,r,s)}catch(s){const c=a.querySelector(".st-pw-wb-body");c&&(c.innerHTML=`
        <div class="st-pw-error-box">
          <p>读取失败：${C(s.message)}</p>
          <button type="button" data-stn-action="tool" class="menu_button st-pw-fallback-jump-btn">
            在酒馆世界书编辑器中打开
          </button>
        </div>
      `,c.querySelector(".st-pw-fallback-jump-btn")?.addEventListener("click",()=>{a.classList.add("st-pw-hidden"),oe(r,{fromWardrobeModal:!0})}))}}function ls(t,r,a){let s="",c="all",i=null;function p(){const w=a.entries||{};return Object.entries(w).map(([f,b])=>({_key:f,uid:b.uid??Number(f),comment:String(b.comment??""),keyList:Array.isArray(b.key)?b.key:[],content:String(b.content??""),constant:!!b.constant,disable:!!b.disable,order:Number(b.order??100),depth:Number(b.depth??4),raw:b})).sort((f,b)=>b.order-f.order||Number(f.uid)-Number(b.uid))}let d=[];function g(w=!1){const f=p(),b=f.filter(S=>!S.disable).length,y=f.filter(S=>!S.disable&&S.constant).length,u=b-y,x=f.length-b,$=s.trim().toLowerCase();d=f.filter(S=>c==="enabled"&&S.disable||c==="constant"&&(S.disable||!S.constant)||c==="keyword"&&(S.disable||S.constant)||c==="disabled"&&!S.disable?!1:$?S.comment.toLowerCase().includes($)||S.keyList.join(", ").toLowerCase().includes($)||S.content.toLowerCase().includes($):!0);const A=`${d.length===0?'<div class="st-pw-empty-state">无匹配条目</div>':d.map(S=>{const k=i===String(S._key),e=S.constant?"is-constant":"is-keyword",n=S.constant?"常驻":"关键词",l=S.constant?"":S.keyList.length?S.keyList.join(", "):"未设关键词";return`
                      <div data-stn-part="subsection" class="st-pw-wb-row ${S.disable?"is-disabled":""} ${k?"is-expanded":""}" data-entry-key="${m(S._key)}">
                        <div class="st-pw-wb-row-bar">
                          <input data-stn-part="check" type="checkbox" class="st-pw-wb-toggle-enable" data-entry-key="${m(S._key)}" ${S.disable?"":"checked"} title="启用/停用" />
                          <button type="button" data-stn-action="choice" aria-pressed="${!!S.constant}" class="st-pw-mode-tag ${e} st-pw-wb-toggle-constant" data-entry-key="${m(S._key)}" title="点击切换常驻 / 关键词触发">
                            <span class="st-pw-dot"></span>${n}
                          </button>
                          <div class="st-pw-wb-row-title st-pw-wb-expand-trigger" data-entry-key="${m(S._key)}">
                            <span class="st-pw-entry-name">${C(S.comment||`(未命名 #${S.uid})`)}</span>
                            ${l?`<span class="st-pw-entry-keys">${C(l)}</span>`:""}
                          </div>
                          <span class="st-pw-entry-order" title="插入顺序 (Order)">#${S.order}</span>
                          <button type="button" class="st-pw-icon-btn st-pw-wb-jump-entry-btn" data-entry-uid="${m(S.uid??S._key)}" title="在酒馆世界书编辑器中定位此条目">
                            <i class="fa-solid fa-arrow-up-right-from-square"></i>
                          </button>
                          <button type="button" class="st-pw-icon-btn st-pw-wb-expand-trigger" data-entry-key="${m(S._key)}" title="展开/收起编辑">
                            <i class="fa-solid fa-chevron-${k?"up":"down"}"></i>
                          </button>
                        </div>
                        ${k?`
                              <div class="st-pw-wb-row-detail">
                                <div class="st-pw-wb-detail-grid">
                                  <div>
                                    <label>标题</label>
                                    <input type="text" class="text_pole st-pw-edit-comment" value="${m(S.comment)}" />
                                  </div>
                                  <div>
                                    <label>触发关键词（逗号分隔）</label>
                                    <input type="text" class="text_pole st-pw-edit-keys" value="${m(S.keyList.join(", "))}" placeholder="${S.constant?"当前为常驻模式，无需关键词":"输入触发词…"}" />
                                  </div>
                                  <div>
                                    <label>权重顺序 (Order)</label>
                                    <input type="number" class="text_pole st-pw-edit-order" value="${m(S.order)}" />
                                  </div>
                                </div>
                                <div class="st-pw-form-row">
                                  <label>内容 (${S.content.length} 字)</label>
                                  <textarea class="text_pole st-pw-edit-content" rows="6">${C(S.content)}</textarea>
                                </div>
                                <div class="st-pw-editor-footer">
                                  <button data-stn-intent="delete" type="button" class="menu_button st-pw-delete-entry-btn" data-entry-key="${m(S._key)}">
                                    删除条目
                                  </button>
                                  <button data-stn-intent="save" type="button" class="menu_button st-pw-primary-btn st-pw-save-entry-btn" data-entry-key="${m(S._key)}">
                                    保存修改
                                  </button>
                                </div>
                              </div>
                            `:""}
                      </div>
                    `}).join("")}`;if(w){const S=t.querySelector(".st-pw-wb-list");S.innerHTML=A,S.scrollTop=0,h();return}t.innerHTML=`
      <div data-stn-part="dialog" data-stn-dialog="picker" class="st-pw-wb-dialog" role="dialog" aria-modal="true">
        <div class="st-pw-modal-header">
          <div class="st-pw-header-left">
            <span class="st-pw-modal-title">${C(r)}</span>
            <span class="st-pw-header-meta">${b} / ${f.length} 启用</span>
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
          <input data-stn-part="search" type="search" autocomplete="off" class="text_pole st-pw-wb-search-input st-pw-themed-search" placeholder="搜索标题、关键词或内容…" value="${m(s)}" />
          <div data-stn-part="segments" class="st-pw-wb-filter-tabs">
            <button type="button" class="st-pw-filter-pill ${c==="all"?"active":""}" data-filter="all">全部 (${f.length})</button>
            <button type="button" class="st-pw-filter-pill ${c==="constant"?"active":""}" data-filter="constant">常驻 (${y})</button>
            <button type="button" class="st-pw-filter-pill ${c==="keyword"?"active":""}" data-filter="keyword">关键词 (${u})</button>
            <button type="button" class="st-pw-filter-pill ${c==="disabled"?"active":""}" data-filter="disabled">停用 (${x})</button>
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
    `,t.querySelector(".st-pw-close-wb-modal")?.addEventListener("click",()=>{t.classList.add("st-pw-hidden")}),t.querySelector(".st-pw-wb-jump-host-btn")?.addEventListener("click",()=>{t.classList.add("st-pw-hidden"),oe(r,{fromWardrobeModal:!0})});const q=t.querySelector(".st-pw-wb-search-input");let L=!1;const P=S=>{s!==S.value&&(s=S.value,g(!0))};q?.addEventListener("compositionstart",()=>{L=!0}),q?.addEventListener("compositionend",S=>{L=!1,P(S.target)}),q?.addEventListener("input",S=>{L||S.isComposing||P(S.target)}),t.querySelectorAll(".st-pw-filter-pill").forEach(S=>{S.addEventListener("click",()=>{c=S.getAttribute("data-filter")||"all",g()})}),t.querySelector(".st-pw-wb-add-entry-btn")?.addEventListener("click",async()=>{const S=Object.keys(a.entries||{}).map(Number).filter(Number.isFinite),k=S.length?Math.max(...S)+1:0,e=String(k);a.entries[e]={uid:k,key:[],keysecondary:[],comment:`新条目 #${k+1}`,content:"",constant:!0,vectorized:!1,selective:!0,selectiveLogic:0,addMemo:!0,order:100,position:0,disable:!1,excludeRecursion:!1,preventRecursion:!1,delayUntilRecursion:!1,probability:100,useProbability:!0,depth:4,group:"",groupOverride:!1,groupWeight:100,scanDepth:null,caseSensitive:null,matchWholeWords:null,useGroupScoring:null,automationId:"",role:null,sticky:0,cooldown:0,delay:0},i=e,c="all",await ht(r,a),g()}),t.querySelector(".st-pw-wb-enable-all")?.addEventListener("click",async()=>{for(const S of d)a.entries?.[S._key]&&(a.entries[S._key].disable=!1);await ht(r,a),g()}),t.querySelector(".st-pw-wb-disable-all")?.addEventListener("click",async()=>{for(const S of d)a.entries?.[S._key]&&(a.entries[S._key].disable=!0);await ht(r,a),g()}),h()}function h(){t.querySelectorAll(".st-pw-wb-toggle-enable").forEach(w=>{w.addEventListener("change",async f=>{const b=f.target.getAttribute("data-entry-key");b&&a.entries?.[b]&&(a.entries[b].disable=!f.target.checked,await ht(r,a),g())})}),t.querySelectorAll(".st-pw-wb-toggle-constant").forEach(w=>{w.addEventListener("click",async f=>{f.stopPropagation();const b=w.getAttribute("data-entry-key");b&&a.entries?.[b]&&(a.entries[b].constant=!a.entries[b].constant,await ht(r,a),g())})}),t.querySelectorAll(".st-pw-wb-jump-entry-btn").forEach(w=>{w.addEventListener("click",async f=>{f.stopPropagation();const b=w.getAttribute("data-entry-uid");t.classList.add("st-pw-hidden"),await oe(r,{fromWardrobeModal:!0,uid:b})})}),t.querySelectorAll(".st-pw-wb-expand-trigger").forEach(w=>{w.addEventListener("click",()=>{const f=w.getAttribute("data-entry-key");i=i===f?null:f,g()})}),t.querySelectorAll(".st-pw-save-entry-btn").forEach(w=>{w.addEventListener("click",async()=>{const f=w.getAttribute("data-entry-key"),b=w.closest(".st-pw-wb-row");if(!f||!b||!a.entries?.[f])return;const y=b.querySelector(".st-pw-edit-comment")?.value??"",u=b.querySelector(".st-pw-edit-keys")?.value??"",x=Number(b.querySelector(".st-pw-edit-order")?.value??100),$=b.querySelector(".st-pw-edit-content")?.value??"";a.entries[f].comment=y.trim(),a.entries[f].key=u.split(/[,，]/).map(A=>A.trim()).filter(Boolean),Number.isFinite(x)&&(a.entries[f].order=x),a.entries[f].content=$,await ht(r,a),globalThis.toastr?.success?.("已保存"),i=null,g()})}),t.querySelectorAll(".st-pw-delete-entry-btn").forEach(w=>{w.addEventListener("click",async()=>{const f=w.getAttribute("data-entry-key");if(!f||!a.entries?.[f])return;const b=a.entries[f].comment||`#${f}`;await ot("删除世界书条目",`确定删除条目「${b}」吗？`)&&(delete a.entries[f],i=null,await ht(r,a),g())})})}g()}function na(t=null){ee();const r=document.querySelector("#extensionsMenu"),a=document.querySelector("#extensionsMenuButton");r&&window.getComputedStyle(r).display!=="none"&&(a?a.click():r.style.display="none"),(!o.diskAvatarFetched||!o.diskAvatarSet||o.diskAvatarSet.size===0)&&_t().then(()=>{O(),wt({force:!0})});const s=X(),c=yt();t?o.selectedAvatarId=t:(!o.selectedAvatarId||!s.some(p=>p.avatarId===o.selectedAvatarId))&&(o.selectedAvatarId=c||s[0]?.avatarId||null);let i=document.querySelector("#stm_pw_wardrobe_modal");i||(i=document.createElement("div"),i.id="stm_pw_wardrobe_modal",i.dataset.stnPart="overlay",i.className="st-pw-modal-backdrop",document.body.appendChild(i)),It(i),Dt(i),i.classList.remove("st-pw-hidden"),wt({force:!0,snapshot:s})}function cs(){return`<div class="st-pw-bulk-header">
    <span class="st-pw-multi-count" aria-live="polite">已选 <strong class="st-pw-multi-count-num">${o.multiSelectedIds.size}</strong> 项</span>
    <div class="st-pw-bulk-header-actions">
      <button type="button" class="st-pw-multi-select-visible" title="全选当前列表中的可见人设">全选</button>
      <button type="button" class="st-pw-multi-invert-visible" title="反选当前列表中的可见人设">反选</button>
      <button type="button" class="st-pw-multi-clear" ${o.multiSelectedIds.size?"":"disabled"}>清空</button>
      <button type="button" data-stn-action="tool" class="st-pw-multi-exit">完成</button>
    </div>
  </div><div class="st-pw-bulk-search">
    <input data-stn-part="search" type="text" id="st_pw_search_input" class="text_pole st-pw-sidebar-search st-pw-themed-search" aria-label="搜索要勾选的人设"
      placeholder="搜索要勾选的人设…" value="${m(o.searchQuery)}" autocomplete="off" />
  </div>`}function ds(t,r,a,s){const c=o.multiSelectedIds.size?"":"disabled",i=(b,y,u,x="")=>`<button type="button" class="${u}" ${x}><i class="fa-solid fa-${b}" aria-hidden="true"></i><span>${y}</span></button>`,p=(b,y)=>`<option value="${m(b)}">${C(y)}</option>`,d=(b,y,u)=>i(y,u,"st-pw-open-bulk-choice",`data-pw-bulk-choice="${b}" data-pw-needs-selection ${c}`),g=o.activeFilter.startsWith("group:")?o.activeFilter.slice(6):"",h=(t.groups||[]).map(b=>p("add:"+b,"加入分组："+b)).join("")+p("__new__","新建分组并加入")+(g?p("remove:"+g,"从当前分组移出"):"")+p("__ungroup__","清空所选的全部分组"),w=r.map(b=>p(b.name,b.name===a?"当前角色："+b.name:b.name)).join("")+p("__custom_char__","手动输入角色名")+p("__clear_all_chars__","清空所选的角色绑定"),f=s.map(b=>p(b,"设为主书："+b)).join("")+p("__clear_book__","解绑主世界书");return`<footer data-stn-part="action-dock" class="st-pw-bulk-footer" aria-label="批量操作">
    ${d("group","folder","分组")}
    ${d("character","link","绑卡")}
    ${i("file-export","导出","st-pw-multi-export",`data-stn-intent="export" ${c}`)}
    ${i("trash-can","删除","st-pw-multi-delete st-pw-danger",`data-stn-intent="delete" ${c}`)}
    <details class="st-pw-action-menu st-pw-quiet-menu st-pw-bulk-menu">
      <summary aria-label="更多"><i class="fa-solid fa-ellipsis" aria-hidden="true"></i><span>更多</span></summary>
      <div data-stn-part="menu" class="st-pw-action-menu-items"><span class="st-pw-menu-section">更多批量操作</span>
        ${d("book","book-open","批量设世界书")}
        ${i("star","批量收藏","st-pw-multi-fav-on",c)}
        ${i("star-half-stroke","批量取消收藏","st-pw-multi-fav-off",c)}
      </div>
    </details>
    <template data-pw-bulk-options="group">${h}</template>
    <template data-pw-bulk-options="character">${w}</template>
    <template data-pw-bulk-options="book">${f}</template>
  </footer>`}function ps(t,r,a,s){if(!o.multiSelectMode)return"";const c=o.multiSelectedIds.size,i=c===0?"disabled":"";return`
    <div class="st-pw-multi-bar">
      <div class="st-pw-multi-bar-top">
        <span class="st-pw-multi-count">已选 <strong class="st-pw-multi-count-num">${c}</strong> 项</span>
        <div class="st-pw-multi-quick-btns">
          <button data-stn-action="tool" type="button" class="menu_button st-pw-mini-btn st-pw-multi-select-visible" title="全选当前列表中的所有可见人设（配合搜索框使用更高效）">全选当前</button>
          <button data-stn-action="tool" type="button" class="menu_button st-pw-mini-btn st-pw-multi-invert-visible" title="反选当前列表中的可见人设">反选</button>
          <button data-stn-action="tool" type="button" class="menu_button st-pw-mini-btn st-pw-multi-clear" ${i}>清空</button>
          <button type="button" data-stn-action="tool" class="menu_button st-pw-mini-btn st-pw-multi-exit">退出</button>
        </div>
      </div>

      <div class="st-pw-multi-bar-actions">
        <select data-stn-part="field" class="text_pole st-pw-multi-select-ctrl st-pw-multi-group-select" ${i} title="将已勾选的 User 一次性批量加入或移出分组（支持同时属于多个分组）">
          <option value="">批量分组操作…</option>
          ${(t.groups||[]).map(p=>`<option value="add:${m(p)}">加入分组：${C(p)}</option>`).join("")}
          <option value="__new__">+ 新建分组并加入…</option>
          ${o.activeFilter.startsWith("group:")?`<option value="remove:${m(o.activeFilter.slice(6))}">— 从当前分组「${C(o.activeFilter.slice(6))}」移出 —</option>`:""}
          <option value="__ungroup__">— 清空所选的全部自定义分组 —</option>
        </select>

        <select data-stn-part="field" class="text_pole st-pw-multi-select-ctrl st-pw-multi-char-select" ${i} title="将已勾选的 User 一次性绑定到角色卡或清空绑定">
          <option value="">批量角色绑定…</option>
          ${a?`<option value="${m(a)}">★ 绑到当前：${C(a)}</option>`:""}
          ${r.filter(p=>p.name!==a).map(p=>`<option value="${m(p.name)}">绑到角色：${C(p.name)}</option>`).join("")}
          <option value="__custom_char__">+ 手动输入角色名绑定…</option>
          <option value="__clear_all_chars__">— 清空所选的全部角色绑定 —</option>
        </select>

        <select data-stn-part="field" class="text_pole st-pw-multi-select-ctrl st-pw-multi-book-select" ${i} title="为已勾选的 User 批量设置或解绑主世界书">
          <option value="">批量设世界书…</option>
          ${s.map(p=>`<option value="${m(p)}">设为主书：${C(p)}</option>`).join("")}
          <option value="__clear_book__">— 解绑主世界书 —</option>
        </select>

        <button data-stn-action="tool" type="button" class="menu_button st-pw-mini-btn st-pw-multi-fav-on" ${i} title="批量设为收藏">
          <i class="fa-solid fa-star"></i> 收藏
        </button>
        <button data-stn-action="tool" type="button" class="menu_button st-pw-mini-btn st-pw-multi-fav-off" ${i} title="批量取消收藏">
          <i class="fa-solid fa-star"></i> 取消收藏
        </button>
        <button data-stn-intent="export" type="button" class="menu_button st-pw-mini-btn st-pw-multi-export" ${i} title="将已勾选的多个 User（含头像、描述、随身设定、状态快照）一键打包导出为分享包">
          <i class="fa-solid fa-file-export"></i> 导出分享包
        </button>
        <button data-stn-intent="delete" type="button" class="menu_button st-pw-mini-btn st-pw-multi-delete" ${i} title="批量删除已勾选人设（自动保护当前使用中人设与系统默认人设）">
          <i class="fa-solid fa-trash-can"></i> 删除
        </button>
      </div>
    </div>
  `}function us(t,r,{currentGroupName:a="",rowTools:s=!1}={}){const c=!!o.multiSelectMode,i=c&&o.multiSelectedIds.has(t.avatarId),p=!c&&r===t.avatarId,d=t.meta.extraWorldbooks.filter(u=>u.enabled).length,g=t.meta.traits.filter(u=>u.enabled).length,h=Array.isArray(t.meta.presets)?t.meta.presets.length:0,w=Tt(t.avatarId),f=w.charCount>0||w.chatCount>0||w.durationMs>0,b=Ht(t.avatarId),y=o.whitePlaceholderIds.has(t.avatarId)&&!o.resolvedExternalAvatars.has(t.avatarId)&&!G().avatarUrlCache?.[t.avatarId];return`
    <div class="st-pw-persona-item ${c?"is-multi-mode":""} ${i?"is-multi-checked":""} ${p?"is-selected":""} ${t.isActive?"is-active-user":""}" data-avatar-id="${m(t.avatarId)}">
      ${c?`<input data-stn-part="check" type="checkbox" class="st-pw-multi-check" data-avatar-id="${m(t.avatarId)}" ${i?"checked":""} aria-label="勾选 ${m(t.name)}" />`:""}
      <img class="st-pw-item-avatar b-loaded loaded ${y?"st-pw-placeholder-pending":""}" src="${m(t.avatarUrl)}" data-real-src="${m(t.avatarUrl)}" data-no-lazy="1" data-loaded="true" data-avatar-id="${m(t.avatarId)}" data-fallback-src="${m(b)}" decoding="async" alt="" />
      <div class="st-pw-item-main">
        <div class="st-pw-item-title-line">
          <span class="st-pw-item-name" title="${m(t.name)}">${C(t.name)}</span>
          ${t.isActive&&s?'<span class="st-pw-row-current" style="display:var(--st-pw-row-tools,none)">使用中</span>':""}
          ${t.title?`<span data-stn-part="badge" class="st-pw-tiny-tag" title="人设称号/副标题：${m(t.title)}">${C(t.title)}</span>`:""}
          ${Aa(t.meta,{excludeGroup:a,maxVisible:1})}
          ${t.isLukerCharacterOnly?'<span data-stn-part="badge" class="st-pw-tiny-tag" title="Luker 角色卡专属人设 (Character Only)">卡内专属</span>':""}
        </div>
        <div class="st-pw-item-sub-line">
          ${t.lorebook?`<span class="st-pw-item-book">${C(t.lorebook)}</span>`:'<span class="st-pw-muted">未绑书</span>'}
          ${d?`<span>+${d}书</span>`:""}
          ${g?`<span>· ${g}设定</span>`:""}
          ${h?`<span>· ${h}快照</span>`:""}
          ${(t.meta.boundCharacters?.length||0)===1?`<span title="绑定角色：${m(t.meta.boundCharacters[0])}">· 绑:${C(t.meta.boundCharacters[0])}</span>`:(t.meta.boundCharacters?.length||0)>=2?`<span title="${m(t.meta.boundCharacters.join(" / "))}">· 绑${t.meta.boundCharacters.length}卡</span>`:""}
          ${f?`<span class="st-pw-usage-badge" title="已聊 ${w.charCount} 个角色卡 · ${w.chatCount} 个聊天档 · 累计 ${ye(w.durationMs)}">· ${w.charCount}角/${w.chatCount}档/${Ne(w.durationMs)}</span>`:""}
        </div>
      </div>
      ${s?`<div class="st-pw-row-tools" style="display:var(--st-pw-row-tools,none)">
        <button type="button" class="st-pw-row-edit" aria-label="编辑人设：${m(t.name)}"><i class="fa-solid fa-pen" aria-hidden="true"></i></button>
        ${Pt("人设操作："+t.name,`
          <button type="button" class="st-pw-row-favorite"><i class="fa-solid fa-star" aria-hidden="true"></i><span>${t.meta.favorite?"取消收藏":"收藏人设"}</span></button>
          <button data-stn-intent="copy" type="button" class="st-pw-copy-persona-file" data-avatar-id="${m(t.avatarId)}"><i class="fa-solid fa-clipboard" aria-hidden="true"></i><span>复制文件名</span></button>
          <button type="button" class="st-pw-row-edit"><i class="fa-solid fa-pen" aria-hidden="true"></i><span>编辑人设</span></button>`)}
      </div>`:""}
      <div class="st-pw-item-actions">
        <button type="button" class="st-pw-fav-btn ${t.meta.favorite?"is-fav":""}" data-avatar-id="${m(t.avatarId)}" title="收藏">
          <i class="fa-${t.meta.favorite?"solid":"regular"} fa-star"></i>
        </button>
        ${t.isActive?'<span data-stn-part="badge" class="st-pw-active-label">当前</span>':c?"":`<button type="button" data-stn-action="tool" class="menu_button st-pw-mini-btn st-pw-use-persona-btn" data-avatar-id="${m(t.avatarId)}"><span style="display:var(--pw-use-original,inline)">使用</span><span style="display:var(--pw-use-switch,none)">切换</span></button>`}
      </div>
    </div>
  `}function bs(t,r,a,s,c=!1){const i=t.filter(u=>u.isLukerCharacterOnly).length,p=t.length-i,d=t.filter(u=>u.meta.favorite).length,g=t.filter(u=>{const x=Tt(u.avatarId);return x.chatCount>0||x.durationMs>0}).length;if(c){const u=(x,$,A)=>`<button type="button" class="st-pw-filter-pill ${o.activeFilter===x?"active":""}"
      data-filter="${x}" aria-pressed="${o.activeFilter===x}"><span>${$}</span><small>${A}</small></button>`;return`<div data-stn-part="segments" class="st-pw-group-tabs st-pw-four-filters">
      ${u("all","全部",t.length)}
      ${u("global","全局",p)}
      ${u("dedicated","卡内专属",i)}
      ${u("chatted","已聊过",g)}
    </div>`}const h=[];o.lastExcludedOrphanCount>0&&h.push(`已过滤 ${o.lastExcludedOrphanCount} 条无头像残留`),o.lastMergedDuplicateCount>0&&h.push(`已合并 ${o.lastMergedDuplicateCount} 条跨卡同名重复`);const w=r.find(u=>u.isCurrentChar)||null,f=r.filter(u=>!u.isCurrentChar),b=f.length>=2,y=o.activeFilter.startsWith("char:")&&(!w||o.activeFilter!==w.id);return`
    <div data-stn-part="segments" class="st-pw-group-tabs">
      <button type="button" class="st-pw-filter-pill ${o.activeFilter==="all"?"active":""}" data-filter="all" title="所有去重后的真实人设总数">
        全部 (${t.length})
      </button>
      ${i>0?`
            <button type="button" class="st-pw-filter-pill ${o.activeFilter==="global"?"active":""}" data-filter="global" title="全局人设列表中的人设数量（与 Luker 原生全局列表一致）">
              全局 (${p})
            </button>
            <button type="button" class="st-pw-filter-pill ${o.activeFilter==="dedicated"?"active":""}" data-filter="dedicated" title="Luker 中设为 Character Only 仅保存在角色卡内部的人设">
              卡内专属 (${i})
            </button>
          `:""}
      ${g>0?`
            <button type="button" class="st-pw-filter-pill ${o.activeFilter==="chatted"?"active":""}" data-filter="chatted" title="有过聊天档记录的 User">
              已聊过 (${g})
            </button>
          `:""}
      <button type="button" class="st-pw-filter-pill ${o.activeFilter==="fav"?"active":""}" data-filter="fav">
        收藏 (${d})
      </button>
      ${w?`
            <button type="button" class="st-pw-filter-pill ${o.activeFilter===w.id?"active":""}" data-filter="${m(w.id)}" title="当前打开角色绑定的 User">
              <i class="fa-solid fa-user-tag"></i> ${C(w.name)} (${w.members.length})
            </button>
          `:""}
      ${b?`
            <select data-stn-part="filter" class="text_pole st-pw-char-filter-select ${y?"is-active-select":""}" title="按绑定角色筛选 User（避免大量连线角色撑满屏幕）">
              <option value="all">按角色筛选 (${r.length})…</option>
              ${r.map(u=>`<option value="${m(u.id)}" ${o.activeFilter===u.id?"selected":""}>${u.isCurrentChar?"★ ":""}${C(u.name)} (${u.members.length})</option>`).join("")}
            </select>
          `:f.map(u=>`
                  <button type="button" class="st-pw-filter-pill ${o.activeFilter===u.id?"active":""}" data-filter="${m(u.id)}" title="角色绑定的 User 自动分组">
                    <i class="fa-solid fa-user-tag"></i> ${C(u.name)} (${u.members.length})
                  </button>
                `).join("")}
      ${(()=>{const u=zt(a),x=o.activeFilter.startsWith("group:")||o.activeFilter.startsWith("gparent:");return u.length<=3&&a.length<=4?u.map($=>$.kind==="parent"?`
                  <button type="button" class="st-pw-filter-pill ${o.activeFilter===$.sectionId?"active":""}" data-filter="${m($.sectionId)}" title="筛选大类「${m($.parentName)}」及其全部子分组">
                    <i class="fa-solid fa-folder-open"></i> ${C($.parentName)} (${$.uniqueCount})
                  </button>
                `:`
                  <button type="button" class="st-pw-filter-pill ${o.activeFilter===$.group.id?"active":""}" data-filter="${m($.group.id)}">
                    ${C($.group.name)} (${$.group.members.length})
                  </button>
                `).join(""):`
          <select data-stn-part="filter" class="text_pole st-pw-char-filter-select st-pw-group-filter-select ${x?"is-active-select":""}" title="按自定义大类或子分组筛选 User">
            <option value="all">按分组筛选 (${a.length})…</option>
            ${u.map($=>{if($.kind==="leaf")return`<option value="${m($.group.id)}" ${o.activeFilter===$.group.id?"selected":""}>📁 ${C($.group.name)} (${$.group.members.length})</option>`;const A=`<option value="${m($.sectionId)}" ${o.activeFilter===$.sectionId?"selected":""}>📁 ${C($.parentName)} · 全部 (${$.uniqueCount})</option>`,q=$.children.map(L=>`<option value="${m(L.group.id)}" ${o.activeFilter===L.group.id?"selected":""}>　├ 📂 ${C(L.childName)} (${L.group.members.length})</option>`).join("");return A+q}).join("")}
          </select>
        `})()}
      ${(r.length>0||a.length>0)&&s.length>0?`<button type="button" class="st-pw-filter-pill ${o.activeFilter==="ungrouped"?"active":""}" data-filter="ungrouped">未分组 (${s.length})</button>`:""}
    </div>
    ${h.length>0?`<div class="st-pw-dedup-notice">${C(h.join(" · "))}</div>`:""}
  `}function ra(t,r,a,s){const c=s.find(i=>i.id===a)||s[0];return`<div class="st-pw-choice-field">
    <span class="st-pw-choice-label">${C(r)}</span>
    <button type="button" data-stn-part="filter" class="st-pw-picker-trigger st-pw-open-filter-picker"
      data-pw-filter-picker="${t}" data-pw-filter-selected="${m(c.id)}"
      aria-label="${m(r+"："+c.label)}" aria-haspopup="dialog">
      <span>${C(c.label)}</span><i class="fa-solid fa-chevron-right" aria-hidden="true"></i>
    </button>
    <template>${s.map(i=>`<option value="${m(i.id)}">${C(i.label)}</option>`).join("")}</template>
  </div>`}function ws(t,r,a,s){const c=o.activeFilter,i=!["all","global","dedicated","chatted"].includes(c),p=zt(a),d=(w,f,b)=>`<button type="button" class="st-pw-filter-pill ${c===w?"active":""}"
    data-filter="${w}" aria-pressed="${c===w}">${f} (${b})</button>`,g=[{id:"all",label:`全部角色 (${r.length})`},...r.map(w=>({id:w.id,label:(w.isCurrentChar?"★ ":"")+w.name+" ("+w.members.length+")"}))],h=[{id:"all",label:`全部分组 (${a.length})`},...p.flatMap(w=>w.kind==="leaf"?[{id:w.group.id,label:w.group.name+" ("+w.uniqueCount+")"}]:[{id:w.sectionId,label:w.parentName+" · 全部 ("+w.uniqueCount+")"},...w.children.map(f=>({id:f.group.id,label:"　├ "+f.childName+" ("+f.group.members.length+")"}))])];return`<details class="st-pw-action-menu st-pw-quiet-menu st-pw-filter-menu ${i?"is-filtering":""}">
    <summary data-stn-part="filter" class="st-pw-quiet-icon st-pw-filter-trigger" aria-label="筛选"><i class="fa-solid fa-filter" aria-hidden="true"></i><span>筛选</span></summary>
    <div data-stn-part="menu" class="st-pw-action-menu-items st-pw-filter-card">
      <div class="st-pw-filter-heading"><strong>更多筛选</strong><button data-stn-intent="reset" type="button" class="st-pw-filter-pill st-pw-filter-reset" data-filter="all">重置</button></div>
      <div class="st-pw-filter-field"><span>快捷标签</span><div class="st-pw-filter-chips">
        ${d("fav",'<i class="fa-solid fa-star" aria-hidden="true"></i> 收藏',t.filter(w=>w.meta.favorite).length)}
        ${d("ungrouped","未分组",s.length)}
      </div></div>
      ${ra("character","按角色筛选",c,g)}
      ${ra("group","按分组筛选",c,h)}
    </div>
  </details>`}function Pt(t,r,a="",s=""){return`<details class="st-pw-action-menu st-pw-quiet-menu">
    <summary${s?` data-stn-intent="${s}"`:""} class="${a?"menu_button st-pw-mini-btn st-pw-primary-btn":"st-pw-quiet-icon"}" aria-label="${m(t)}" title="${m(t)}">${a||'<i class="fa-solid fa-ellipsis" aria-hidden="true"></i>'}</summary>
    <div data-stn-part="menu" class="st-pw-action-menu-items">${r}</div>
  </details>`}function ms(t,r){const a=zt(t),s=a.find(d=>d.kind==="parent"&&d.parentName===r),c=(d,g,h,w,f,b)=>`<button data-stn-intent="move" data-stn-part="icon" type="button" class="st-pw-quiet-icon ${b?"st-pw-move-parent-group-btn":"st-pw-move-group-btn"}"
      ${b?"data-parent-name":"data-group-name"}="${m(d)}" data-move-dir="${g}"
      aria-label="${m(h+" "+d)}" title="${h}" ${f?"":"disabled"}><i class="fa-solid fa-${w}" aria-hidden="true"></i></button>`,i=({name:d,label:g,count:h,index:w,total:f,isTop:b,group:y,children:u})=>{const x=y?.isSameNameGroup?"fa-solid fa-user-group":"fa-regular fa-folder";return`<div data-stn-frame="none" class="st-pw-folder-section st-pw-reorder-unit" data-pw-order-name="${m(d)}">
      <div class="st-pw-folder-header">
        <button type="button" class="st-pw-folder-title-wrap st-pw-drag-group"
          title="拖动以调整顺序，也可用方向键" aria-label="${m("拖动 "+g)}">
          <span class="st-pw-drag-dots" aria-hidden="true">⠿</span><i class="${x} st-pw-folder-icon" aria-hidden="true"></i>
          <span class="st-pw-folder-name">${C(g)}</span>
          <span class="st-pw-folder-count">${h}</span>
          ${y?.isSameNameGroup?'<span data-stn-part="badge" class="st-pw-tiny-tag st-pw-samename-tag">同名</span>':""}
          ${u?`<span data-stn-part="badge" class="st-pw-tiny-tag">${u}子组</span>`:""}
        </button>
        <div class="st-pw-folder-actions st-pw-sort-arrows">
          ${c(d,"top","置顶","angles-up",w>0,b)}
          ${c(d,"up","上移","arrow-up",w>0,b)}
          ${c(d,"down","下移","arrow-down",w<f-1,b)}
        </div>
      </div>
    </div>`},p=s?s.children.map((d,g)=>i({name:d.group.name,label:d.childName,count:d.group.members.length,index:g,total:s.children.length,group:d.group,isTop:!1})):a.map((d,g)=>i({name:d.key,label:d.key,count:d.uniqueCount,index:g,total:a.length,group:d.kind==="leaf"?d.group:d.directGroup,children:d.children?.length,isTop:!0}));return`<section data-stn-frame="card" class="st-pw-reorder-body" aria-label="调整分组顺序" data-pw-order-parent="${m(s?.parentName||"")}">
    <header class="st-pw-reorder-head"><strong>${s?C(s.parentName)+" · 子组顺序":"调整分组顺序"}</strong>
      <button type="button" data-stn-action="primary" class="menu_button st-pw-mini-btn st-pw-primary-btn st-pw-finish-reorder">完成</button>
    </header>
    <div class="st-pw-reorder-rows">${p.join("")||'<p class="st-pw-muted-hint">还没有可调整的分组。</p>'}</div>
  </section>`}function gs(t){const r=t.querySelector(".st-pw-reorder-body"),a=r?.querySelector(".st-pw-reorder-rows");if(!a)return;const s=Array.from(a.children).filter(f=>f.hasAttribute("data-pw-order-name"));if(s.length<2)return;const c=r.dataset.pwOrderParent||"",i=(f,b,y)=>{const u=G(),x=ne(u,!0),$=Sa(x,f.dataset.pwOrderName,b.dataset.pwOrderName,y,c);$.length===x.length&&$.some((A,q)=>A!==x[q])&&$e(u,$)};let p=null,d=0;const g=()=>{if(!p)return;const f=a.getBoundingClientRect();if(p.x<f.left-20||p.x>f.right+20||p.y<f.top-24||p.y>f.bottom+24){p.target?.removeAttribute("data-pw-drop"),p.target=null;return}const b=s.filter($=>$!==p.source),y=b.find($=>$.getBoundingClientRect().bottom>=p.y)||b.at(-1);if(!y)return;const u=y.getBoundingClientRect(),x=p.y>(u.top+u.bottom)/2;y!==p.target&&p.target?.removeAttribute("data-pw-drop"),p.target=y,p.after=x,y.dataset.pwDrop=x?"after":"before"},h=()=>{if(!p||!a.isConnected||!p.moved){d=0;return}const f=a.getBoundingClientRect();if(p.x>=f.left-20&&p.x<=f.right+20&&p.y>=f.top-24&&p.y<=f.bottom+24){const b=Math.min(48,f.height/4);p.y<f.top+b?a.scrollTop-=8:p.y>f.bottom-b&&(a.scrollTop+=8),g()}d=requestAnimationFrame(h)},w=(f,b)=>{if(!p||f.pointerId!==p.id)return;b&&p.moved&&g();const y=p;p=null,cancelAnimationFrame(d),d=0,y.source.classList.remove("is-group-dragging"),y.target?.removeAttribute("data-pw-drop"),b&&y.moved&&y.target&&i(y.source,y.target,y.after)};for(const[f,b]of s.entries()){const y=b.querySelector(".st-pw-drag-group");y.addEventListener("pointerdown",u=>{p||u.button!==0||!u.isPrimary||(y.setPointerCapture(u.pointerId),p={id:u.pointerId,source:b,initial:u.clientY,x:u.clientX,y:u.clientY,moved:!1,target:null})}),y.addEventListener("pointermove",u=>{!p||u.pointerId!==p.id||(p.x=u.clientX,p.y=u.clientY,!p.moved&&Math.abs(p.y-p.initial)>=5&&(p.moved=!0,b.classList.add("is-group-dragging"),d=requestAnimationFrame(h)),p.moved&&g())}),y.addEventListener("pointerup",u=>w(u,!0)),y.addEventListener("pointercancel",u=>w(u,!1)),y.addEventListener("lostpointercapture",u=>w(u,!1)),y.addEventListener("keydown",u=>{const x=u.key==="ArrowUp"?s[f-1]:u.key==="ArrowDown"?s[f+1]:null;x&&(u.preventDefault(),u.stopPropagation(),i(b,x,u.key==="ArrowDown"),Array.from(t.querySelectorAll("[data-pw-order-name]")).find($=>$.dataset.pwOrderName===b.dataset.pwOrderName)?.querySelector(".st-pw-drag-group")?.focus({preventScroll:!0}))})}}function oa(t,r,a=!1){const s=t.sortBy||"default",c=t.viewMode||"standard",i=[{id:"default",label:"默认排序"},{id:"recent",label:"最近使用"},{id:"duration",label:"聊天时长"},{id:"chats",label:"聊天档数"},{id:"fav",label:"收藏优先"},{id:"name",label:"名称 A-Z"}],p=`<details class="st-pw-action-menu st-pw-quiet-menu st-pw-inline-sort">
    <summary data-stn-part="filter" aria-label="人设排序">${C(i.find(d=>d.id===s)?.label||"默认排序")}<i class="fa-solid fa-chevron-down" aria-hidden="true"></i></summary>
    <div data-stn-part="menu" class="st-pw-action-menu-items">${i.map(d=>`<button data-stn-part="option" type="button" data-pw-sort-choice="${d.id}" aria-pressed="${d.id===s}">${d.label}</button>`).join("")}</div>
  </details>`;return`
    <div class="st-pw-list-prefs-bar" ${a?'data-stn-frame="head"':""}>
      ${a?p:`<select data-stn-part="filter" class="text_pole st-pw-sort-select" title="选择人设排序方式">
        <option value="default" ${s==="default"?"selected":""}>排序：默认</option>
        <option value="recent" ${s==="recent"?"selected":""}>排序：最近使用</option>
        <option value="duration" ${s==="duration"?"selected":""}>排序：聊天时长</option>
        <option value="chats" ${s==="chats"?"selected":""}>排序：聊天档数</option>
        <option value="fav" ${s==="fav"?"selected":""}>排序：收藏优先</option>
        <option value="name" ${s==="name"?"selected":""}>排序：名称 A-Z</option>
      </select>`}
      <div data-stn-part="segments" class="st-pw-view-seg" role="group" aria-label="列表视图切换">
        <button type="button" class="st-pw-view-seg-btn ${c==="standard"?"active":""}" data-view-mode="standard" title="标准卡片"><i class="fa-solid fa-bars"></i></button>
        <button type="button" class="st-pw-view-seg-btn ${c==="compact"?"active":""}" data-view-mode="compact" title="紧凑单行"><i class="fa-solid fa-grip-lines"></i></button>
        <button type="button" class="st-pw-view-seg-btn ${c==="grid"?"active":""}" data-view-mode="grid" title="头像宫格"><i class="fa-solid fa-border-all"></i></button>
      </div>
      <button data-stn-intent="create" type="button" class="menu_button st-pw-mini-btn ${r}" title="新建自定义分组">
        + 新建组
      </button>
    </div>
  `}function fs({compact:t=!1,customGroups:r=[],filterMenu:a="",searchId:s,charSelectId:c,hostChars:i,currentCharName:p,settings:d,sameNameBuckets:g=[]}){const h="st-pw-modal-create-btn",w="st-pw-modal-upload-btn",f="st-pw-add-group-btn";d.sortBy,d.viewMode;const b=Array.isArray(g)?g.length:0,y=`
    ${o.updateAvailable&&!o.updateDismissedThisSession?`
          <div class="st-pw-update-banner">
            <span class="st-pw-update-banner-text">
              <i class="fa-solid fa-bell"></i> 检测到 User 人设管理有新版本
            </span>
            <div class="st-pw-update-banner-actions">
              <button type="button" data-stn-action="primary" class="menu_button st-pw-mini-btn st-pw-primary-btn st-pw-do-self-update-btn" ${o.isUpdatingExtension?"disabled":""}>
                <i class="fa-solid fa-${o.isUpdatingExtension?"spinner fa-spin":"cloud-arrow-down"}"></i>
                ${o.isUpdatingExtension?"更新中…":"一键更新"}
              </button>
              <button type="button" class="st-pw-icon-btn st-pw-dismiss-update-btn" title="本次会话隐藏此更新条">
                <i class="fa-solid fa-xmark"></i>
              </button>
            </div>
          </div>
        `:""}
    <div class="st-pw-inline-left-top">
      <input type="text" id="${m(s)}" data-stn-part="search" class="text_pole st-pw-sidebar-search st-pw-themed-search" placeholder="搜索人设、分组、世界书…" value="${m(o.searchQuery)}" autocomplete="off" />
      <button type="button" data-stn-action="choice" aria-pressed="${!!o.multiSelectMode}" class="menu_button st-pw-mini-btn st-pw-toggle-multi-btn ${o.multiSelectMode?"is-active-mode":""}" title="开启多选模式，批量移入分组、绑卡、绑世界书、导出分享包或删除">
        ${o.multiSelectMode?`完成${o.multiSelectedIds.size>0?` (${o.multiSelectedIds.size})`:""}`:"多选"}
      </button>
      <details class="st-pw-action-menu">
        <summary data-stn-intent="create" class="menu_button st-pw-mini-btn st-pw-primary-btn" title="新建人设">+ 新建</summary>
        <div data-stn-part="menu" class="st-pw-action-menu-items">
          <button data-stn-intent="create" data-stn-part="menu-item" type="button" class="menu_button st-pw-mini-btn ${h}">空白人设</button>
          <button data-stn-intent="create" data-stn-part="menu-item" type="button" class="menu_button st-pw-mini-btn ${w}">用头像新建</button>
        </div>
      </details>
      <button data-stn-intent="import" type="button" class="menu_button st-pw-mini-btn st-pw-import-share-pack-btn" title="导入人设分享包或酒馆人设备份，支持多选 JSON、ZIP、RAR">
        <i class="fa-solid fa-file-import" aria-hidden="true"></i> 导入
      </button>
    </div>

    <div class="st-pw-list-tools">
      <div class="st-pw-list-tools-buttons">
      <button data-stn-action="tool" type="button" class="menu_button st-pw-mini-btn st-pw-scan-history-btn" ${o.isScanningHistory?"disabled":""} title="扫描全部历史聊天存档的使用时长与场次">
        <i class="fa-solid fa-${o.isScanningHistory?"spinner fa-spin":"chart-simple"}"></i> ${o.isScanningHistory?C(o.scanProgressText||"扫描中…"):"扫描统计"}
      </button>
      <button type="button" data-stn-action="choice" aria-pressed="${!!d.autoGroupSameName}" class="menu_button st-pw-mini-btn st-pw-toggle-samename-btn ${d.autoGroupSameName?"is-active-mode":""}" title="开启后，名字相同的多个人设（≥2 个同名）将自动归为一组">
        <i class="fa-solid fa-user-group"></i> 同名成组${b>0?` (${b})`:""}
      </button>
      <button data-stn-action="tool" type="button" class="menu_button st-pw-mini-btn st-pw-fold-all-btn">全部收起</button>
      <button data-stn-intent="refresh" type="button" class="menu_button st-pw-mini-btn st-pw-sync-cloud-avatars-btn" title="同步刷新图床或云端头像缓存">
        刷新头像
      </button>
    </div>
    <div class="st-pw-sidebar-create-bar">
      <select data-stn-part="field" id="${m(c)}" class="text_pole st-pw-flex-select" title="选一个角色卡，把多个人设绑到它下面自动归为一组">
        <option value="">+ 按角色绑一组人设…</option>
        ${p?`<option value="${m(p)}">当前角色：${C(p)}</option>`:""}
        ${i.filter(q=>q.name!==p).map(q=>`<option value="${m(q.name)}">${C(q.name)}</option>`).join("")}
      </select>
    </div>
    </div>

    ${oa(d,f)}
  `;if(!t)return y;const u=y.indexOf('<div class="st-pw-inline-left-top">'),x=document.createElement("template");x.innerHTML=y.slice(u);const $=q=>x.content.querySelector(q)?.outerHTML||"",A=q=>`<i class="fa-solid fa-${q}" aria-hidden="true"></i> `;return y.slice(0,u)+`<div data-stn-part="search-row" class="st-pw-compact-search">
      ${A("magnifying-glass")}${$(".st-pw-sidebar-search")}
      ${Pt("新建菜单",'<button type="button" data-stn-action="tool" class="st-pw-open-weaver-btn"><i class="fa-solid fa-wand-magic-sparkles" aria-hidden="true"></i><span>AI 编织人设 / NPC / 开场白</span></button>'+$("."+h)+$("."+w),"+ 新建","create")}
    </div>
    <div data-stn-part="tools" class="st-pw-home-quick-actions">
      ${$(".st-pw-import-share-pack-btn")}
      ${$(".st-pw-toggle-multi-btn").replace(`>
        `,`>
        `+A("square-check"))}
      ${a}
      <div class="st-pw-organize-wrap">${Pt("整理人设",`
        <span class="st-pw-menu-section">分组整理</span>
        <button type="button" class="st-pw-toggle-samename-btn ${d.autoGroupSameName?"is-active-mode":""}" aria-pressed="${!!d.autoGroupSameName}">
          ${A("user-group")}<span>同名成组</span>${b?`<small>${b}</small>`:""}
        </button>
        <button type="button" data-stn-part="field" class="st-pw-open-character-picker" ${i.length?"":"disabled"}>
          ${A("link")}<span>按角色绑一组人设</span>${A("chevron-right")}
        </button>
        <button type="button" class="st-pw-fold-all-btn">${A("arrows-up-down")}<span>全部收起</span></button>
        <button type="button" class="st-pw-open-reorder" ${r.length?"":"disabled"}>${A("sort")}<span>调整分组顺序</span></button>
        <span class="st-pw-menu-section">数据维护</span>
        <button type="button" data-stn-action="tool" class="st-pw-preview-active-prompt-btn">${A("eye")}<span>生效预览</span></button>
        <button type="button" class="st-pw-scan-history-btn st-pw-home-scan-btn" ${o.isScanningHistory?"disabled":""}>${A("chart-simple")}<span>扫描使用统计</span></button>
        <button data-stn-intent="refresh" type="button" class="st-pw-sync-cloud-avatars-btn">${A("rotate-right")}<span>刷新头像</span></button>
        <button type="button" data-stn-action="tool" class="st-pw-open-native-persona-btn">${A("arrow-up-right-from-square")}<span>酒馆原生人设面板</span></button>
      `)}<span class="st-pw-scan-indicator" aria-hidden="true" hidden></span></div>
    </div>`}function vs(t){if(!t)return'<div data-stn-frame="section" class="st-pw-active-banner">暂无生效人设，请从下方选择或新建</div>';const r=Re({kind:"persona",id:t.avatarId})||t.avatarUrl,a=Ha(t.description)||"还没有人设描述，点此补充";return`<button type="button" data-stn-frame="section" class="st-pw-active-banner st-pw-active-persona-link" data-avatar-id="${m(t.avatarId)}"
      aria-label="编辑当前人设：${m(t.name)}" aria-describedby="st_pw_active_bio">
    <img class="st-pw-active-avatar b-loaded loaded" src="${m(r)}" alt="" decoding="async"
      data-no-lazy="1" data-loaded="true" data-real-src="${m(r)}" data-avatar-id="${m(t.avatarId)}"
      data-fallback-src="${m(Ht(t.avatarId))}" />
    <span class="st-pw-active-copy">
      <span class="st-pw-active-head"><strong>${m(t.name)}</strong>
        <span class="st-pw-active-status"><span class="st-pw-active-dot" aria-hidden="true"></span>当前生效</span>
      </span>
      <span id="st_pw_active_bio" class="st-pw-active-bio">${m(a)}</span>
    </span>
    <span class="st-pw-active-edit" aria-hidden="true">编辑
      <svg viewBox="0 0 12 12" width="12" height="12" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="m4 2 4 4-4 4"/></svg>
    </span>
  </button>`}function wt({force:t=!1,snapshot:r}={}){const a=document.querySelector("#stm_pw_wardrobe_modal");if(!a||a.classList.contains("st-pw-hidden")||!t&&document.activeElement&&a.contains(document.activeElement)&&(document.activeElement.tagName==="INPUT"||document.activeElement.tagName==="TEXTAREA"||document.activeElement.tagName==="SELECT")&&document.activeElement.type!=="checkbox")return;const s=G(),c=r??X();ga.set(a,c);const i=Qe(),p=fa.get(c)??xe(),d=qe()?.name||"",{characterGroups:g,customGroups:h,ungroupedMembers:w,sameNameBuckets:f}=Ct(c,p),b=c.find(M=>M.isActive)||null,y=c.find(M=>M.avatarId===o.selectedAvatarId)||b||c[0]||null;if(y&&o.selectedAvatarId!==y.avatarId&&(o.selectedAvatarId=y.avatarId),o.activeFilter.startsWith("char:")&&!g.some(M=>M.id===o.activeFilter)&&(o.activeFilter="all"),o.activeFilter.startsWith("group:")&&!h.some(M=>M.id===o.activeFilter)&&(o.activeFilter="all"),o.activeFilter.startsWith("gparent:")){const M=o.activeFilter.slice(8);h.some(F=>V(F.name).parent===M)||(o.activeFilter="all")}const u=o.searchQuery.trim().toLowerCase(),x=b?b.meta:null,$=x?x.extraWorldbooks.filter(M=>M.enabled&&M.name):[],A=x?x.traits.filter(M=>M.enabled&&String(M.content||"").trim()):[],q=a.classList.contains("stm-embedded-wardrobe"),L=q&&o.multiSelectMode,P=q?o.inlineOptions:null,S=P?.detail,k=q&&!L&&(o.wardrobeDetailPage||!!S),e=q&&!L&&!S&&o.wardrobeReorderParent!==null;if(S){const{avatarId:M,name:F,title:D,avatarUrl:H}=y??{};S.select(y?{avatarId:M,name:F,title:D,avatarUrl:H}:null)}const n=q?oa(s,"st-pw-add-group-btn",!0):"",l=q?`${vs(b)}
  ${b?.lorebook||$.length||A.length?`<div class="st-pw-active-extras">
    ${b?.lorebook?`<span>世界书：${C(b.lorebook)}</span>
      <button type="button" data-stn-action="tool" class="st-pw-act-popup-book" data-book="${m(b.lorebook)}">条目</button>
      <button type="button" data-stn-action="tool" class="st-pw-act-jump-book" data-book="${m(b.lorebook)}">跳转</button>`:""}
    ${$.length||A.length?`<span>附加书 ${$.length} · 随身设定 ${A.length}</span>`:""}
  </div>`:""}`:"",v=`
    <div data-stn-part="dialog" data-stn-frame="viewport" class="st-pw-wardrobe-dialog" role="dialog" aria-modal="true">
      ${q?"":`<div class="st-pw-modal-header">
        <div class="st-pw-header-left">
          ${q?"":'<span class="st-pw-modal-title">人设管理</span>'}
          <span class="st-pw-header-meta">当前生效：<strong>${C(b?b.name:"无")}</strong></span>
          ${b?.lorebook?`
                <span class="st-pw-header-divider">·</span>
                <span class="st-pw-header-meta">世界书：<strong>${C(b.lorebook)}</strong></span>
                <button type="button" data-stn-action="tool" class="menu_button st-pw-mini-btn st-pw-act-popup-book" data-book="${m(b.lorebook)}">条目</button>
                <button type="button" data-stn-action="tool" class="menu_button st-pw-mini-btn st-pw-act-jump-book" data-book="${m(b.lorebook)}">跳转</button>
              `:""}
          ${$.length||A.length?`<span class="st-pw-header-divider">·</span><span class="st-pw-header-meta">附加书 ${$.length} · 随身设定 ${A.length}</span>`:""}
        </div>
        <div class="st-pw-modal-header-actions">
          <button type="button" data-stn-action="tool" class="menu_button st-pw-mini-btn st-pw-preview-active-prompt-btn">生效预览</button>
          ${q?"":'<button data-stn-intent="refresh" data-stn-part="icon" type="button" class="menu_button st-pw-mini-btn st-pw-refresh-host-btn" title="同步列表"><i class="fa-solid fa-rotate"></i></button>'}
          <button data-stn-action="tool" type="button" class="menu_button st-pw-mini-btn st-pw-close-wardrobe-btn" title="关闭"><i class="fa-solid fa-xmark"></i> 关闭</button>
        </div>
      </div>`}

      <div class="st-pw-workbench ${L?"st-pw-bulk-mode":""} ${k?"st-pw-show-detail":"st-pw-show-list"}${S?" st-pw-external-detail":""}"${o.desktopSidebarWidth?` style="--st-pw-sidebar-w:${o.desktopSidebarWidth}px"`:""}>
        <aside class="st-pw-sidebar" tabindex="-1" aria-label="人设列表">
          ${L?cs():`${q?'<div data-stn-frame="none" class="st-pw-wardrobe-home-card">'+l:""}
          ${fs({compact:q,customGroups:h,filterMenu:q?ws(c,g,h,w):"",searchId:"st_pw_search_input",charSelectId:"st_pw_create_char_group_select",hostChars:p,currentCharName:d,settings:s,sameNameBuckets:f})}

          ${bs(c,g,h,w,q)}
          ${q?`<div class="st-pw-scan-status" hidden>
            <div class="st-pw-scan-status-line"><i class="fa-solid fa-rotate-right" aria-hidden="true"></i>
              <span data-pw-scan-label role="status"></span><strong data-pw-scan-count></strong>
            </div><progress aria-label="扫描使用统计进度"></progress>
          </div></div>`:""}
          ${q&&!e?'<div class="st-pw-mobile-band" aria-hidden="true"></div>':""}
          ${e?"":n}
          ${e||q?"":ps(s,p,d,i)}`}

          <!-- 分组树列表：同一角色下绑的多个 User 自动归在一组，自定义组也自动归在一组 -->
          <div class="st-pw-persona-list is-view-${m(L?"standard":s.viewMode||"standard")}" ${e?"hidden":q?L?'data-stn-frame="card"':'data-stn-frame="body"':""}>
            ${pa(c,y?.avatarId,g,h,w,u,q)}
          </div>
          ${e?ms(h,o.wardrobeReorderParent):""}
          ${L?ds(s,p,d,i):""}
        </aside>

        <div class="st-pw-column-resize" role="separator" aria-label="调整人设列表宽度" aria-orientation="vertical" tabindex="0"></div>
        <main class="st-pw-detail-pane">
          ${y?S?"<div data-st-pw-inline-detail></div>":_s(y,i,p,d,s,!!P?.openAvatarRotation,q):'<div class="st-pw-empty-state">未选择 User</div>'}
        </main>
      </div>
    </div>
  `;if(a.childElementCount>0&&v===o.lastModalRenderedHtml)return;const E=a.querySelector(".st-pw-persona-list"),T=a.querySelector(".st-pw-detail-pane"),N=E?.clientHeight?E.scrollTop:o.savedModalListScrollTop,U=a.querySelector(".st-pw-reorder-rows")?.scrollTop||0,J=T?T.scrollTop:o.savedModalDetailScrollTop;o.lastModalRenderedHtml=v,a.wardrobePopoverCleanup?.(),a.wardrobeCharacterPickerCleanup?.(),a.innerHTML=v,S&&a.querySelector("[data-st-pw-inline-detail]")?.append(S.element),Dt(a),da(a,y,c),gs(a),ke(a),Ss(a),y&&P?.openAvatarRotation&&a.querySelector(".st-pw-avatar-rotation-btn")?.addEventListener("click",()=>{const M=o.wardrobeDrafts.get(y.avatarId);if(M?.id===y.avatarId&&(M.desc!==M.saved.desc||M.note!==M.saved.note)){At("warning","人设有改动，请先保存再设置头像轮换。"),a.querySelector("#st_pw_save_base_desc_btn")?.focus({preventScroll:!0});return}P.openAvatarRotation(y.avatarId)});const z=a.querySelector(".st-pw-persona-list"),Y=a.querySelector(".st-pw-detail-pane"),et=a.querySelector(".st-pw-reorder-rows");et&&(et.scrollTop=U),z&&(z.clientHeight&&(z.scrollTop=N),z.addEventListener("scroll",()=>{o.savedModalListScrollTop=z.scrollTop},{passive:!0})),Y&&(Y.scrollTop=J,Y.addEventListener("scroll",()=>{o.savedModalDetailScrollTop=Y.scrollTop},{passive:!0}))}function ia(t,r,a){return`
    <div class="st-pw-batch-box">
      <div class="st-pw-batch-head">
        <span>勾选要归入「<strong>${C(r)}</strong>」的 User：</span>
        <button type="button" class="st-pw-link-btn st-pw-close-batch">完成</button>
      </div>
      <div class="st-pw-batch-list">
        ${a.map(s=>{const c=t==="character"?s.meta.boundCharacters.some(i=>i.toLowerCase()===r.toLowerCase()):je(s.meta,r);return`
              <label class="st-pw-batch-item">
                <input data-stn-part="check" type="checkbox" class="st-pw-batch-check" data-target-type="${m(t)}" data-target-name="${m(r)}" data-avatar-id="${m(s.avatarId)}" ${c?"checked":""} />
                <span>${C(s.name)}</span>
              </label>
            `}).join("")}
      </div>
    </div>
  `}function la(t,r,a=!1){const s=K(t?.meta),c=(r.groups||[]).filter(i=>!s.includes(i));return`
    <div class="st-pw-char-chips-row st-pw-group-chips-row">
      ${s.length===0?a?"":'<span class="st-pw-muted" style="font-size:0.82rem;">未加入自定义分组</span>':s.map(i=>`
                  <span data-stn-part="badge" class="st-pw-char-chip st-pw-group-chip">
                    <span class="st-pw-group-chip-jump" data-group="${m(i)}" title="点击在左侧筛选该分组下的所有 User"><i class="fa-solid fa-folder" style="opacity:0.75;margin-right:3px;"></i>${C(i)}</span>
                    <button data-stn-intent="remove" data-stn-part="icon" type="button" class="st-pw-chip-remove st-pw-group-chip-remove" data-group="${m(i)}" title="从分组「${m(i)}」移出">×</button>
                  </span>
                `).join("")}
      ${a?`<button data-stn-intent="add" type="button" class="st-pw-persona-add st-pw-pick-detail-group" aria-label="添加分组">+ 分组</button>
        <template class="st-pw-detail-group-options">
          ${c.map(i=>`<option value="add:${m(i)}">${C(i)}</option>`).join("")}
          <option value="__new__">新建自定义分组</option>
          ${s.length>=2?'<option value="__clear_all__">清空所属分组</option>':""}
        </template>`:`<select data-stn-part="field" id="st_pw_detail_group" class="text_pole st-pw-char-add-select" title="将此 User 加入自定义分组（支持同时属于多个分组）">
        <option value="">+ 加入自定义分组…</option>
        ${c.map(i=>`<option value="add:${m(i)}">加入分组：${C(i)}</option>`).join("")}
        <option value="__new__">+ 新建自定义分组…</option>
        ${s.length>=2?`<option value="__clear_all__">— 清空所属分组 (${s.length}) —</option>`:""}
      </select>`}
    </div>
  `}function pt({mode:t="create_group",targetName:r="",presetParent:a="",preselectedIds:s=[],draftParent:c=void 0,draftCustomParent:i="",draftGroupName:p=void 0,onSaved:d=null}={}){const g=G(),h=ct(X(),g.sortBy||"default"),w=String(r||"").trim(),f=String(a||"").split("/")[0].trim(),b=t==="create_group",y=t==="edit_group",u=t==="edit_group_meta",x=t==="edit_character",$=b||y||u,A=V(w),q=Za(g).filter(_=>b?!0:A.isSubgroup||_!==w);f&&!q.includes(f)&&q.unshift(f),A.isSubgroup&&A.parent&&!q.includes(A.parent)&&q.unshift(A.parent);const L=c!==void 0?String(c):b?f:A.isSubgroup?A.parent:"",P=String(i||""),S=p!==void 0?String(p):b?"":A.isSubgroup?A.child:A.fullName,k=we(h),e=new Set(s.filter(Boolean));if((y||u)&&w){const _=(A.isSubgroup?A.child:A.fullName).toLowerCase();for(const I of h)(je(I.meta,w)||g.autoGroupSameName&&ka(I.name).toLowerCase()===_)&&e.add(I.avatarId)}else if(x&&w){const _=w.toLowerCase();for(const I of h)I.meta.boundCharacters.some(R=>R.toLowerCase()===_)&&e.add(I.avatarId)}const n=new Set(e);let l="",v="all",E="",T=[],N=document.querySelector("#st_pw_group_member_modal");N||(N=document.createElement("div"),N.id="st_pw_group_member_modal",N.dataset.stnPart="overlay",N.className="st-pw-modal-backdrop st-pw-group-picker-backdrop",document.body.appendChild(N)),ae(N),N.style.setProperty("--pw-gp-open-height",Math.max(window.innerHeight,document.documentElement.clientHeight)+"px"),It(N),N.classList.remove("st-pw-hidden");const U=b?"新建分组":u?`编辑分组「${w}」`:x?`管理角色「${w}」绑定的 User`:`编辑分组「${w}」与成员`,J=h.filter(_=>K(_.meta).length===0).length,z=h.filter(_=>_.meta.favorite).length,Y=L==="__custom_parent__",et=[{value:"",label:"无（一级分组）"},...q.map(_=>({value:_,label:_})),{value:"__custom_parent__",label:"新建上级大类…"}],M=et.find(_=>_.value===L)||et[0];N.innerHTML=`
    <div data-stn-part="dialog" data-stn-dialog="picker" class="st-pw-group-picker-dialog st-pw-gp-polished ${u?"st-pw-gp-meta-only-dialog":""}" role="dialog" aria-modal="true" aria-label="${m(U)}">
      <div class="st-pw-modal-header">
        <div class="st-pw-header-left">
          <span class="st-pw-modal-title">${C(U)}</span>
        </div>
        <div class="st-pw-modal-header-actions">
          <button data-stn-part="icon" type="button" class="st-pw-gp-close-btn" aria-label="关闭" title="关闭"><i class="fa-solid fa-xmark" aria-hidden="true"></i></button>
        </div>
      </div>

      <div class="st-pw-gp-main">
      <div class="st-pw-gp-controls">
        ${$?`
              <div class="st-pw-gp-name-wrap">
                <input type="text" id="st_pw_gp_group_name" class="text_pole st-pw-gp-name-input" aria-label="分组名称"
                  placeholder="输入分组名称（支持 大类/子组）" value="${m(S)}" autocomplete="off" />
                <div class="st-pw-gp-parent-row">
                  <span class="st-pw-gp-field-label">上级大类</span>
                  <select id="st_pw_gp_parent_select" hidden>
                    ${et.map(_=>`<option value="${m(_.value)}" ${_===M?"selected":""}>${C(_.label)}</option>`).join("")}
                  </select>
                  <button type="button" class="st-pw-gp-parent-trigger" aria-label="选择上级大类" aria-expanded="false"
                    aria-controls="st_pw_gp_parent_options"><span>${C(M.label)}</span><i class="fa-solid fa-chevron-down" aria-hidden="true"></i></button>
                  <button data-stn-intent="create" type="button" class="st-pw-link-btn st-pw-gp-quick-new-parent" title="创建新的上级大类">+ 新建大类</button>
                  <div data-stn-part="menu" id="st_pw_gp_parent_options" class="st-pw-gp-parent-options" hidden>
                    <input data-stn-part="search" type="search" class="st-pw-themed-search" aria-label="搜索上级大类" placeholder="搜索上级大类…" autocomplete="off">
                    <div class="st-pw-gp-parent-matches">
                      ${et.map(_=>`<button data-stn-part="option" type="button" data-pw-parent-value="${m(_.value)}"
                        aria-pressed="${_===M}">${C(_.label)}</button>`).join("")}
                      <div class="st-pw-gp-no-parent-match" role="status" hidden>没有匹配的大类</div>
                    </div>
                  </div>
                  <input type="text" id="st_pw_gp_custom_parent" class="text_pole st-pw-gp-custom-parent ${Y?"":"st-pw-hidden"}"
                    aria-label="新建上级大类名称" placeholder="输入新大类名称…" value="${m(P)}" autocomplete="off" />
                </div>
                <div class="st-pw-gp-name-err st-pw-hidden">请先填写分组名称</div>
                ${!u&&k.length>0?`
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
                          ${k.map(_=>`
                                <button type="button" class="st-pw-filter-pill st-pw-gp-samename-chip" data-samename="${m(_.name)}" title="填入组名「${m(_.name)}」并自动勾选这 ${_.members.length} 个同名 User">
                                  ${C(_.name)} (${_.members.length})
                                </button>
                              `).join("")}
                        </div>
                      </div>
                    `:""}
              </div>
            `:""}

        ${u?"":`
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
                  <button type="button" class="st-pw-filter-pill" data-gp-tab="checked">已选 <span class="st-pw-gp-tab-checked-num">${n.size}</span></button>
                  <button type="button" class="st-pw-filter-pill" data-gp-tab="ungrouped">未分组 ${J}</button>
                  <button type="button" class="st-pw-filter-pill" data-gp-tab="fav">收藏 ${z}</button>
                </div>
                <button type="button" class="st-pw-link-btn st-pw-gp-select-visible" aria-pressed="false" title="只操作当前筛选结果">全选</button>
              </div>
            `}
      </div>

      ${u?"":'<div class="st-pw-gp-list"></div>'}
      </div>

      <div class="st-pw-gp-footer">
        ${u?`
              <button type="button" class="st-pw-link-btn st-pw-gp-switch-members" title="展开成员列表，顺便批量勾选或移出组内 User">
                <i class="fa-solid fa-user-plus"></i> 顺便增减组内 User (${n.size})
              </button>
            `:`<span class="st-pw-gp-selected-summary">已选 <strong class="st-pw-gp-count-num">${n.size}</strong> 人</span>`}
        <div class="st-pw-gp-footer-btns">
          <button data-stn-action="secondary" type="button" class="menu_button st-pw-gp-cancel-btn">取消</button>
          <button data-stn-intent="${b?"create":"save"}" type="button" class="menu_button st-pw-primary-btn st-pw-gp-confirm-btn"></button>
        </div>
      </div>
    </div>
  `;const F=N.querySelector(".st-pw-gp-list"),D=N.querySelector("#st_pw_gp_parent_select"),H=N.querySelector("#st_pw_gp_custom_parent"),kt=N.querySelector(".st-pw-gp-quick-new-parent"),B=N.querySelector("#st_pw_gp_group_name"),tt=N.querySelector(".st-pw-gp-name-err"),ut=N.querySelector("#st_pw_gp_search"),Ee=N.querySelector(".st-pw-gp-search-clear"),bt=N.querySelector(".st-pw-gp-confirm-btn"),Ft=N.querySelector(".st-pw-gp-select-visible"),Xt=N.querySelector(".st-pw-gp-polished"),mt=N.querySelector(".st-pw-gp-parent-trigger"),st=N.querySelector(".st-pw-gp-parent-options"),Ot=st?.querySelector("input"),ie=[...st?.querySelectorAll("[data-pw-parent-value]")||[]],le=N.querySelector(".st-pw-gp-samename-toggle"),ce=N.querySelector(".st-pw-gp-samename-chips");function ba(){if(!(!mt||!D)){mt.querySelector("span").textContent=D.selectedOptions[0]?.textContent||et[0].label;for(const _ of ie)_.setAttribute("aria-pressed",String(_.dataset.pwParentValue===D.value))}}function Rt(_){if(!(!st||!mt)&&(st.hidden=!_,mt.setAttribute("aria-expanded",String(_)),_&&Ot)){const I=mt.closest(".st-pw-gp-parent-row").getBoundingClientRect(),R=mt.getBoundingClientRect(),Q=Xt.querySelector(".st-pw-gp-main").getBoundingClientRect().bottom,Z=R.bottom+5;st.style.setProperty("--pw-gp-choices-top",Z-I.top+"px"),st.style.setProperty("--pw-gp-choices-room",Math.max(82,Q-Z-6)+"px"),Ot.value="",Ot.dispatchEvent(new Event("input"))}}mt?.addEventListener("click",()=>Rt(st.hidden)),st?.addEventListener("keydown",_=>{_.key!=="Escape"||_.isComposing||(_.preventDefault(),_.stopPropagation(),Rt(!1),mt.focus({preventScroll:!0}))}),Xt?.addEventListener("click",_=>{st&&!st.hidden&&!_.target.closest(".st-pw-gp-parent-row")&&Rt(!1)}),se(Ot,()=>{const _=Ot.value.trim().toLowerCase();let I=!1;for(const R of ie)R.hidden=!R.textContent.toLowerCase().includes(_),R.hidden||(I=!0);st.querySelector('[role="status"]').hidden=I,st.querySelector(".st-pw-gp-parent-matches").scrollTop=0});for(const _ of ie)_.addEventListener("click",()=>{D.value=_.dataset.pwParentValue,Rt(!1),D.dispatchEvent(new Event("change"))});le?.addEventListener("click",()=>{if(!ce)return;const _=ce.hidden=!ce.hidden;le.setAttribute("aria-expanded",String(!_)),le.setAttribute("aria-label",_?"展开同名建议":"收起同名建议")}),D?.addEventListener("change",()=>{const _=D.value==="__custom_parent__";H?.classList.toggle("st-pw-hidden",!_),H?.classList.remove("st-pw-input-invalid"),tt?.classList.add("st-pw-hidden"),ba(),_?H?.focus():B&&(B.placeholder=D.value?`在「${D.value}」下输入子分组名称…`:"输入分组名称（支持 大类/子组）")}),kt?.addEventListener("click",()=>{D&&(D.value="__custom_parent__",Rt(!1),D.dispatchEvent(new Event("change")))}),H?.addEventListener("input",()=>{H.classList.remove("st-pw-input-invalid"),tt?.classList.add("st-pw-hidden")}),H?.addEventListener("keydown",_=>{_.key==="Enter"&&(_.preventDefault(),B&&!B.value.trim()?B.focus():bt?.click())}),N.querySelectorAll(".st-pw-gp-samename-chip[data-samename]").forEach(_=>{_.addEventListener("click",()=>{const I=_.getAttribute("data-samename")||"";if(!I)return;const R=k.find(Q=>Q.keyLower===I.toLowerCase());if(B&&(B.value=I,B.classList.remove("st-pw-input-invalid"),tt?.classList.add("st-pw-hidden")),R){n.clear();for(const Q of R.members)n.add(Q.avatarId);Et()}})}),N.querySelector(".st-pw-gp-auto-all-samename")?.addEventListener("click",()=>{g.autoGroupSameName=!0;const{groupCount:_,memberCount:I}=ts(h),R=document.querySelector("#st_pw_auto_group_samename");R&&(R.checked=!0),gt(),W(),_>0&&globalThis.toastr?.success?.(`已按同名自动创建/归并 ${_} 个分组（共整理 ${I} 个同名 User）`)}),N.querySelector(".st-pw-gp-switch-members")?.addEventListener("click",()=>{pt({mode:"edit_group",targetName:w,draftParent:D?D.value:"",draftCustomParent:H?H.value:"",draftGroupName:B?B.value:S,onSaved:d})});function de(){if(D?.value==="__custom_parent__"&&!String(H?.value||"").replaceAll("/","·").trim())return tt&&(tt.textContent="请先输入新上级大类名称（若不需要大类，可将下拉框切回「无」）",tt.classList.remove("st-pw-hidden")),H?.classList.add("st-pw-input-invalid"),H?.focus(),globalThis.toastr?.warning?.("请先输入新上级大类名称"),null;const _=String(B?.value||"").trim();if(!_)return tt&&(tt.textContent="请先填写分组名称",tt.classList.remove("st-pw-hidden")),B?.classList.add("st-pw-input-invalid"),B?.focus(),globalThis.toastr?.warning?.("请先输入分组名称"),null;let I="";D&&(D.value==="__custom_parent__"?I=String(H?.value||"").replaceAll("/","·").trim():I=String(D.value||"").trim());const R=I?`${I}/${_.replaceAll("/","·").trim()}`:_;return Nt(R)||null}function wa(){const _=l.trim().toLowerCase();return h.filter(I=>v==="checked"&&!n.has(I.avatarId)||v==="ungrouped"&&K(I.meta).length>0||v==="fav"&&!I.meta.favorite?!1:dt(I,_))}function pe(){const _=n.size;if(Ft){const I=T.length>0&&T.every(R=>n.has(R));Ft.disabled=!T.length,Ft.textContent=I?"取消全选":"全选",Ft.setAttribute("aria-pressed",String(I))}N.querySelectorAll(".st-pw-gp-count-num, .st-pw-gp-tab-checked-num").forEach(I=>{I.textContent=String(_)}),N.querySelectorAll("[data-gp-tab]").forEach(I=>{I.classList.toggle("active",I.getAttribute("data-gp-tab")===v)}),bt&&(b?bt.innerHTML=_>0?`创建分组（${_} 人）`:"创建空分组":u?bt.innerHTML='<i class="fa-solid fa-check"></i> 保存修改':y?bt.innerHTML=`<i class="fa-solid fa-check"></i> 保存修改 (${_})`:bt.innerHTML=`<i class="fa-solid fa-check"></i> 保存成员 (${_})`)}function Et(){const _=F?wa():[];if(T=_.map(I=>I.avatarId),pe(),!!F){if(_.length===0){F.innerHTML=`<div class="st-pw-empty-state">${l.trim()?"没有匹配当前搜索词的 User，试试换个关键词":v==="checked"?"暂未勾选任何 User，切回「全部」点击任意行即可多选":"当前筛选下暂无 User"}</div>`;return}F.innerHTML=_.map(I=>{const R=n.has(I.avatarId),Q=Ht(I.avatarId),Z=K(I.meta),it=y&&w?Z.filter(te=>te!==w):Z,ft=it.slice(0,2),vt=it.length-ft.length,Wt=ft.map(te=>`<span data-stn-part="badge" class="st-pw-tiny-tag">${y?`也在:${C(te)}`:C(te)}</span>`).join("")+(vt>0?`<span data-stn-part="badge" class="st-pw-tiny-tag" title="${m(it.join(" / "))}">+${vt}组</span>`:""),Lt=I.meta.boundCharacters?.length||0,Yt=[];return Yt.push(I.lorebook?`<span class="st-pw-item-book">${C(I.lorebook)}</span>`:'<span class="st-pw-muted">未绑书</span>'),Lt>0&&Yt.push(`<span>· 绑${Lt}卡${Lt===1?`(${C(I.meta.boundCharacters[0])})`:""}</span>`),I.meta.tags?.length&&Yt.push(`<span class="st-pw-muted">· #${C(I.meta.tags.slice(0,2).join(" #"))}</span>`),`
          <div class="st-pw-gp-item ${R?"is-checked":""}" data-avatar-id="${m(I.avatarId)}">
            <input data-stn-part="check" type="checkbox" class="st-pw-gp-check" data-avatar-id="${m(I.avatarId)}" ${R?"checked":""} aria-label="勾选 ${m(I.name)}" />
            <img class="st-pw-item-avatar st-pw-gp-avatar b-loaded loaded" src="${m(I.avatarUrl)}" data-real-src="${m(I.avatarUrl)}" data-no-lazy="1" data-loaded="true" data-avatar-id="${m(I.avatarId)}" data-fallback-src="${m(Q)}" decoding="async" alt="" />
            <div class="st-pw-item-main">
              <div class="st-pw-item-title-line">
                <span class="st-pw-item-name">${C(I.name)}</span>
                ${I.isActive?'<span data-stn-part="badge" class="st-pw-tiny-tag">当前</span>':""}
                ${Wt}
              </div>
              <div class="st-pw-item-sub-line">
                ${Yt.join(" ")}
              </div>
            </div>
          </div>
        `}).join(""),Dt(F)}}function Le(_,I,R=!1){if(!_||!F)return;const Q=typeof I=="boolean"?I:!n.has(_);if(R&&E&&E!==_){const Z=T.indexOf(E),it=T.indexOf(_);if(Z!==-1&&it!==-1){const[ft,vt]=Z<it?[Z,it]:[it,Z];for(let Wt=ft;Wt<=vt;Wt++){const Lt=T[Wt];Q?n.add(Lt):n.delete(Lt)}}else Q?n.add(_):n.delete(_)}else Q?n.add(_):n.delete(_);if(E=_,v==="checked"&&!Q){const Z=F.scrollTop;Et(),F.scrollTop=Z;return}F.querySelectorAll(".st-pw-gp-item").forEach(Z=>{const it=Z.getAttribute("data-avatar-id"),ft=n.has(it);Z.classList.toggle("is-checked",ft);const vt=Z.querySelector(".st-pw-gp-check");vt&&vt.checked!==ft&&(vt.checked=ft)}),pe()}const gt=()=>{N.classList.add("st-pw-hidden")};N.querySelector(".st-pw-gp-close-btn")?.addEventListener("click",gt),N.querySelector(".st-pw-gp-cancel-btn")?.addEventListener("click",gt),B?.addEventListener("input",()=>{tt?.classList.add("st-pw-hidden"),B.classList.remove("st-pw-input-invalid")}),B?.addEventListener("keydown",_=>{_.isComposing||_.keyCode===229||_.key==="Enter"&&(_.preventDefault(),b&&n.size===0&&ut?ut.focus():bt?.click())}),se(ut,_=>{l=_,Ee?.classList.toggle("st-pw-hidden",!l),F&&(F.scrollTop=0),Et()}),Ee?.addEventListener("click",()=>{ut&&(ut.value="",ut.dispatchEvent(new Event("input")),ut.focus())}),N.querySelectorAll("[data-gp-tab]").forEach(_=>{_.addEventListener("click",()=>{const I=_.getAttribute("data-gp-tab")||"all";v!==I&&(v=I,F&&(F.scrollTop=0),Et())})}),Ft?.addEventListener("click",()=>{const _=T.length>0&&T.every(I=>n.has(I));for(const I of T)_?n.delete(I):n.add(I);if(v==="checked"&&_){Et();return}F?.querySelectorAll(".st-pw-gp-item").forEach(I=>{const R=n.has(I.dataset.avatarId);I.classList.toggle("is-checked",R);const Q=I.querySelector(".st-pw-gp-check");Q&&(Q.checked=R)}),pe()}),F?.addEventListener("click",_=>{const I=_.target.closest(".st-pw-gp-item");if(!I)return;const R=I.getAttribute("data-avatar-id");R&&(_.target.classList.contains("st-pw-gp-check")?Le(R,_.target.checked,!!_.shiftKey):(_.preventDefault(),Le(R,!n.has(R),!!_.shiftKey)))}),bt?.addEventListener("click",async()=>{if(b){const _=de();if(!_)return;g.groups.includes(_)||g.groups.push(_);for(const R of n)Mt(rt(R),_);const I=V(_);if(Array.isArray(g.excludedAutoSameNames)){const R=new Set([_.toLowerCase(),(I.child||I.fullName).toLowerCase()]);g.excludedAutoSameNames=g.excludedAutoSameNames.filter(Q=>!R.has(String(Q||"").trim().toLowerCase()))}o.batchAssignTarget=null,I.isSubgroup&&o.collapsedSections.delete(`gparent:${I.parent}`),o.collapsedSections.delete(`group:${_}`),nt(),O(),j(),gt(),W(),d?.(_,[...n]),globalThis.toastr?.success?.(n.size>0?`已创建分组「${_}」并加入 ${n.size} 个 User`:`已创建分组「${_}」`);return}if(u&&w){const _=de();if(!_)return;if(_===w){gt();return}he(new Map([[w,_]]));const I=V(_);o.batchAssignTarget=null,nt(),O(),j(),gt(),W(),d?.(_,[...n]),globalThis.toastr?.success?.(!A.isSubgroup&&I.isSubgroup?`已将「${w}」归入大类「${I.parent}」`:A.isSubgroup&&!I.isSubgroup?`已将「${_}」移出大类，恢复为一级分组`:`已更新分组为「${_}」`);return}if(y&&w){const _=de();if(!_)return;_!==w?he(new Map([[w,_]])):g.groups.includes(_)||g.groups.push(_);for(const R of h){const Q=rt(R.avatarId),Z=e.has(R.avatarId);n.has(R.avatarId)?Mt(Q,_):(_===w||Z)&&Qt(Q,_)}const I=V(_);o.batchAssignTarget=null,I.isSubgroup&&o.collapsedSections.delete(`gparent:${I.parent}`),o.collapsedSections.delete(`group:${_}`),nt(),O(),j(),gt(),W(),d?.(_,[...n]),globalThis.toastr?.success?.(`已保存分组「${_}」（共 ${n.size} 人）`);return}if(x&&w){bt.disabled=!0;for(const _ of h){const I=e.has(_.avatarId),R=n.has(_.avatarId);!I&&R?await qt(_.avatarId,w,{skipRefresh:!0}):I&&!R&&await Bt(_.avatarId,w,{skipRefresh:!0})}o.batchAssignTarget=null,o.collapsedSections.delete(`char:${w}`),nt(),O(),j(),gt(),W(),d?.(w,[...n]),globalThis.toastr?.success?.(`已更新角色「${w}」绑定的 User（共 ${n.size} 人）`)}}),Et(),requestAnimationFrame(()=>{if(!(!Xt?.isConnected||N.classList.contains("st-pw-hidden"))){if(matchMedia("(pointer: coarse)").matches){Xt.querySelector(".st-pw-gp-close-btn")?.focus({preventScroll:!0});return}Y&&H?H.focus({preventScroll:!0}):(b||u)&&B?B.focus({preventScroll:!0}):ut&&ut.focus({preventScroll:!0})}})}function hs(t){const r=String(t||"").trim();if(!r)return;const a=X(),{customGroups:s}=Ct(a),c=new Map;for(const $ of s){const A=V($.name);A.isSubgroup&&c.set(A.parent,(c.get(A.parent)||0)+1)}const i=s.filter($=>{const A=V($.name);return A.isSubgroup&&A.parent===r}),p=s.filter($=>!V($.name).isSubgroup&&$.name!==r&&!(c.get($.name)>0)),d=[...i.map($=>({fullName:$.name,displayName:V($.name).child,memberCount:$.members.length,wasChild:!0})),...p.map($=>({fullName:$.name,displayName:$.name,memberCount:$.members.length,wasChild:!1}))],g=new Set(i.map($=>$.name));let h=document.querySelector("#st_pw_group_member_modal");h||(h=document.createElement("div"),h.id="st_pw_group_member_modal",h.dataset.stnPart="overlay",h.className="st-pw-modal-backdrop st-pw-group-picker-backdrop",document.body.appendChild(h)),It(h),h.classList.remove("st-pw-hidden"),ae(h);const w=`编辑大类文件夹「${r}」`;h.innerHTML=`
    <div data-stn-part="dialog" data-stn-dialog="picker" class="st-pw-group-picker-dialog" role="dialog" aria-modal="true" aria-label="${m(w)}">
      <div class="st-pw-modal-header">
        <div class="st-pw-header-left">
          <span class="st-pw-modal-title">${C(w)}</span>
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
          <input type="text" id="st_pw_parent_edit_name" class="text_pole st-pw-gp-name-input" value="${m(r)}" placeholder="输入大类名称…" autocomplete="off" />
          <div class="st-pw-gp-name-err st-pw-hidden">请先填写大类名称</div>
        </div>
        <div class="st-pw-gp-subhint">
          勾选下方已有独立分组可一键并入此大类；取消勾选现有子分组可将其移回一级独立分组。
        </div>
      </div>

      <div class="st-pw-gp-list">
        ${d.length===0?'<div class="st-pw-empty-state">暂无可调整的子分组或独立分组</div>':d.map($=>{const A=g.has($.fullName);return`
                    <div data-stn-frame="card" class="st-pw-gp-item ${A?"is-checked":""}" data-folder-name="${m($.fullName)}">
                      <input data-stn-part="check" type="checkbox" class="st-pw-gp-check" data-folder-name="${m($.fullName)}" ${A?"checked":""} />
                      <div class="st-pw-item-main">
                        <div class="st-pw-item-title-line">
                          <i class="fa-${$.wasChild?"solid fa-folder-tree":"regular fa-folder"}" style="opacity:0.8;"></i>
                          <span class="st-pw-item-name">${C($.displayName)}</span>
                          <span data-stn-part="badge" class="st-pw-tiny-tag">${$.memberCount} 人</span>
                          <span data-stn-part="badge" class="st-pw-tiny-tag">${$.wasChild?"当前子组":"独立分组"}</span>
                        </div>
                      </div>
                    </div>
                  `}).join("")}
      </div>

      <div class="st-pw-gp-footer">
        <span class="st-pw-gp-selected-summary">归入此大类：<strong class="st-pw-gp-count-num">${g.size}</strong> 个子分组</span>
        <div class="st-pw-gp-footer-btns">
          <button data-stn-action="secondary" type="button" class="menu_button st-pw-gp-cancel-btn">取消</button>
          <button data-stn-intent="save" type="button" class="menu_button st-pw-primary-btn st-pw-gp-confirm-btn"><i class="fa-solid fa-check"></i> 保存修改</button>
        </div>
      </div>
    </div>
  `;const f=()=>h.classList.add("st-pw-hidden");h.querySelector(".st-pw-gp-close-btn")?.addEventListener("click",f),h.querySelector(".st-pw-gp-cancel-btn")?.addEventListener("click",f);const b=h.querySelector("#st_pw_parent_edit_name"),y=h.querySelector(".st-pw-gp-name-err"),u=h.querySelector(".st-pw-gp-list"),x=h.querySelector(".st-pw-gp-count-num");b?.addEventListener("input",()=>{b.classList.remove("st-pw-input-invalid"),y?.classList.add("st-pw-hidden")}),u?.addEventListener("click",$=>{const A=$.target.closest(".st-pw-gp-item");if(!A)return;const q=A.getAttribute("data-folder-name");if(!q)return;const L=$.target.classList.contains("st-pw-gp-check")?$.target.checked:!g.has(q);$.target.classList.contains("st-pw-gp-check")||$.preventDefault(),L?g.add(q):g.delete(q),A.classList.toggle("is-checked",L);const P=A.querySelector(".st-pw-gp-check");P&&(P.checked=L),x&&(x.textContent=String(g.size))}),h.querySelector(".st-pw-gp-confirm-btn")?.addEventListener("click",()=>{const $=String(b?.value||"").replaceAll("/","·").trim();if(!$){y?.classList.remove("st-pw-hidden"),b?.classList.add("st-pw-input-invalid"),b?.focus(),globalThis.toastr?.warning?.("请填写大类名称");return}const A=new Map;if($!==r){const q=G();((q.groups||[]).includes(r)||Object.values(q.profiles||{}).some(L=>K(L).includes(r)))&&A.set(r,$)}for(const q of d){const L=g.has(q.fullName);if(q.wasChild){const P=L?`${$}/${q.displayName}`:q.displayName;P!==q.fullName&&A.set(q.fullName,P)}else L&&A.set(q.fullName,`${$}/${q.displayName}`)}A.size>0&&he(A),o.activeFilter===`gparent:${r}`&&(o.activeFilter=g.size>0?`gparent:${$}`:"all"),o.collapsedSections.delete(`gparent:${$}`),nt(),O(),j(),f(),W(),globalThis.toastr?.success?.(`已保存大类「${$}」（共 ${g.size} 个子分组）`)}),requestAnimationFrame(()=>{b?.focus({preventScroll:!0})})}function jt(t,r,a="",s=Jt(t)){return`
    <button type="button" data-stn-part="fold-trigger" class="st-pw-right-block-toggle" data-block-id="${m(t)}" aria-expanded="${!s}" title="点击折叠或展开此栏">
      <i class="fa-solid fa-chevron-${s?"right":"down"} st-pw-folder-arrow"></i>
      <span class="st-pw-block-title">${C(r)}</span>
      ${s&&a?`<span data-stn-part="badge" class="st-pw-block-summary-pill">${C(a)}</span>`:""}
    </button>
  `}function ys(t,r,a="",s=!1){const c=Array.isArray(t?.meta?.boundCharacters)?t.meta.boundCharacters:[],i=String(a||"").toLowerCase(),p=[...c].sort((f,b)=>{const y=i&&f.toLowerCase()===i,u=i&&b.toLowerCase()===i;return y!==u?y?-1:1:0}),d=p.length,g=o.expandedBoundCharsForAvatar.has(t.avatarId),h=d>ve&&!g,w=h?p.slice(0,ve):p;return`
    <div class="st-pw-char-chips-row">
      ${d===0?'<span class="st-pw-muted" style="font-size:0.82rem;">未绑定角色</span>':w.map(f=>`
                  <span data-stn-part="badge" class="st-pw-char-chip">
                    <span class="st-pw-char-chip-jump" data-char="${m(f)}" title="点击在左侧筛选该角色组下的所有 User">${C(f)}</span>
                    <button data-stn-intent="remove" data-stn-part="icon" type="button" class="st-pw-chip-remove" data-char="${m(f)}" title="移出该角色组">×</button>
                  </span>
                `).join("")}
      ${d>ve?`
            <button data-stn-action="tool" type="button" class="menu_button st-pw-mini-btn st-pw-toggle-all-bound-chars" data-avatar-id="${m(t.avatarId)}">
              ${h?`展开全部 ${d} 个 ▾`:`收起 (${d}) ▴`}
            </button>
          `:""}
      ${d>=2?`
            <button data-stn-action="tool" type="button" class="menu_button st-pw-mini-btn st-pw-clear-persona-chars-btn" data-avatar-id="${m(t.avatarId)}" title="一键清空此 User 绑定的全部角色卡">
              清空绑定 (${d})
            </button>
          `:""}
      ${s?`<button data-stn-intent="add" type="button" class="st-pw-pick-detail-character st-pw-picker-trigger" aria-label="选择角色卡加入该角色组"><span>+ 选择角色卡加入该角色组</span><i class="fa-solid fa-chevron-down" aria-hidden="true"></i></button>
        <template class="st-pw-detail-character-options">
          ${r.map(f=>`<option value="${m(f.name)}">${C(f.name)}</option>`).join("")}
          <option value="__custom__">手动输入角色名…</option>
        </template>`:`<select data-stn-part="field" id="st_pw_bind_char_select" class="text_pole st-pw-char-add-select">
        <option value="">+ 选择角色卡加入该角色组…</option>
        ${r.map(f=>`<option value="${m(f.name)}">${C(f.name)}</option>`).join("")}
        <option value="__custom__">手动输入角色名…</option>
      </select>`}
    </div>
  `}function $s(t,r=Jt("right:stats"),a=!1){const s=Tt(t.avatarId),c=`${s.charCount}角 · ${s.chatCount}档 · ${Ne(s.durationMs)}`;return`
    <div class="st-pw-block ${r?"is-block-collapsed":""}">
      <div class="st-pw-block-header">
        ${jt("right:stats","使用足迹统计",c,r)}
        <div class="st-pw-inline-header-btns">

          ${!a&&!r&&s.byCharacter.length>0?`
                <button data-stn-action="tool" type="button" class="menu_button st-pw-mini-btn st-pw-toggle-stats-detail-btn">
                  ${o.showStatsDetail?"收起明细":"角色明细"}
                </button>
              `:""}
          ${!r&&(s.chatCount>0||s.durationMs>0)?`
                <button data-stn-intent="reset" type="button" class="menu_button st-pw-mini-btn st-pw-reset-user-stats-btn" title="清空此 User 的使用统计记录">
                  重置
                </button>
              `:""}
        </div>
      </div>

      ${r?"":`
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
                <strong class="st-pw-stat-val">${C(ye(s.durationMs))}</strong>
              </div>
            </div>

            ${!a&&o.showStatsDetail&&s.byCharacter.length>0?`
                  <div class="st-pw-compact-rows">
                    ${s.byCharacter.map(i=>`
                          <div class="st-pw-compact-row">
                            <span class="st-pw-row-main-text"><strong>${C(i.charName)}</strong></span>
                            <span class="st-pw-muted" style="font-size:0.8rem;">${i.chatCount} 个档 · ${i.userMsgs+i.aiMsgs} 条消息 · ${C(ye(i.durationMs))}</span>
                          </div>
                        `).join("")}
                  </div>
                `:""}
          `}
    </div>
  `}function ks(t,r=Jt("right:presets")){const a=t.meta,s=Array.isArray(a.presets)?a.presets:[];return`
    <div class="st-pw-block ${r?"is-block-collapsed":""}">
      <div class="st-pw-block-header">
        ${jt("right:presets","变体与状态快照",`${s.length} 套快照`,r)}
        ${r?"":`        <div class="st-pw-inline-header-btns">
          <button data-stn-intent="save" type="button" class="menu_button st-pw-mini-btn st-pw-save-preset-btn" title="将当前人设描述、主世界书及条目开关、附加书与随身设定保存为一套状态快照">
            + 存快照
          </button>
          <button data-stn-intent="copy" type="button" class="menu_button st-pw-mini-btn st-pw-clone-variant-btn" title="完整克隆此 User（连带头像、描述、世界书、随身设定、所属角色组/自定义组及快照）">
            <i class="fa-solid fa-copy"></i> 克隆变体
          </button>
        </div>`}
      </div>
      ${r?"":s.length===0?'<div class="st-pw-muted-hint">可保存多套「人设描述 + 主世界书条目开关 + 附加书 + 随身设定」状态快照（如日常态/战斗态/IF线）。</div>':`
              <div class="st-pw-compact-rows">
                ${s.map(c=>{const i=a.activePresetId===c.id,p=Array.isArray(c.extraWorldbooks)?c.extraWorldbooks.filter(w=>w.enabled).length:0,d=Array.isArray(c.traits)?c.traits.filter(w=>w.enabled).length:0,g=c.primaryEntryStates&&typeof c.primaryEntryStates=="object"?Object.values(c.primaryEntryStates).filter(w=>w&&!w.disable).length:null,h=[c.lorebook?`${c.lorebook}${g!==null?`(${g}条开)`:""}`:"无主书"];return p&&h.push(`+${p}书`),d&&h.push(`${d}设定`),h.push(`${String(c.description||"").length}字`),`
                      <div class="st-pw-compact-row ${i?"is-active-preset":""}" data-preset-id="${m(c.id)}">
                        <span data-stn-action="choice" aria-current="${i}" class="st-pw-mode-tag ${i?"is-constant":"is-keyword"} st-pw-apply-preset-btn" data-preset-id="${m(c.id)}" title="点击切换到此状态快照">
                          <span class="st-pw-dot"></span>${i?"当前快照":"快照"}
                        </span>
                        <span class="st-pw-row-main-text st-pw-apply-preset-btn" data-preset-id="${m(c.id)}" title="点击切换到此状态快照">
                          <strong>${C(c.name)}</strong>
                          <small class="st-pw-muted"> · ${C(h.join(" · "))}</small>
                        </span>
                        <button data-stn-action="tool" type="button" class="menu_button st-pw-mini-btn st-pw-apply-preset-btn" data-preset-id="${m(c.id)}" title="一键恢复此快照的描述、世界书条目开关与随身设定">
                          切换
                        </button>
                        <button data-stn-intent="save" type="button" class="menu_button st-pw-mini-btn st-pw-overwrite-preset-btn" data-preset-id="${m(c.id)}" title="用当前最新状态覆盖更新此快照">
                          更新
                        </button>
                        <button data-stn-action="tool" type="button" class="menu_button st-pw-mini-btn st-pw-preset-to-variant-btn" data-preset-id="${m(c.id)}" title="将此快照直接派生为一个新的独立 User 人设">
                          派生User
                        </button>
                        <button data-stn-intent="delete" data-stn-part="icon" type="button" class="st-pw-icon-btn st-pw-delete-preset-btn" data-preset-id="${m(c.id)}" title="删除此快照">
                          <i class="fa-solid fa-xmark"></i>
                        </button>
                      </div>
                    `}).join("")}
              </div>
            `}
    </div>
  `}function ca(t){return(t||[]).map(r=>`<span data-stn-part="badge" class="st-pw-persona-tag-chip">
    <span>${C(r)}</span><button data-stn-intent="remove" data-stn-part="icon" type="button" class="st-pw-remove-persona-tag" data-tag="${m(r)}"
      aria-label="${m("移除标签 "+r)}">×</button></span>`).join("")}function _s(t,r,a,s,c,i=!1,p=!1){const d=t.meta,g=['<option value="">— 未绑定 —</option>',...r.map(M=>`<option value="${m(M)}" ${t.lorebook===M?"selected":""}>${C(M)}</option>`)].join(""),h=s&&d.boundCharacters.some(M=>M.toLowerCase()===s.toLowerCase()),w=a.filter(M=>!d.boundCharacters.some(F=>F.toLowerCase()===M.name.toLowerCase())),f=M=>p?!o.wardrobeExpandedBlocks?.has(M):Jt(M),b=f("right:binding"),y=f("right:worldbooks"),u=f("right:traits"),x=Jt("right:desc"),$=d.extraWorldbooks.filter(M=>M.enabled).length,A=d.traits.filter(M=>M.enabled).length,q=p?o.wardrobeDrafts.get(t.avatarId):null,L=!!q?.noteTab,P=q?.desc??t.description??"",S=q?.note??d.note??"",k=`<section class="st-pw-profile-editor" data-persona="${m(t.avatarId)}">
    <div class="st-pw-profile-editor-top">
      <div data-stn-part="segments" class="st-pw-editor-tabs" role="group" aria-label="编辑内容">
        <button type="button" data-st-pw-editor-tab="description" aria-pressed="${!L}">人设描述</button>
        <button type="button" data-st-pw-editor-tab="note" aria-pressed="${L}">私密备注</button>
      </div>
      <div data-stn-part="tools" class="st-pw-editor-actions-inline">
        <button type="button" data-stn-action="tool" class="menu_button st-pw-mini-btn st-pw-open-weaver-btn" data-avatar-id="${m(t.avatarId)}" title="使用 AI 生成或润色此人设描述">AI 编织</button>
        <button data-stn-intent="save" type="button" id="st_pw_save_base_desc_btn" class="menu_button st-pw-mini-btn">保存</button>
      </div>
    </div>
    <textarea id="st_pw_base_description" class="text_pole" rows="6" aria-label="人设描述" placeholder="发送给 AI 的基础人设描述…" ${L?"hidden":""}>${C(P)}</textarea>
    <textarea id="st_pw_private_note" class="text_pole" rows="6" aria-label="私密备注" placeholder="仅自己可见，不发给 AI…" ${L?"":"hidden"}>${C(S)}</textarea>
  </section>`,e=p?Tt(t.avatarId):null,n=`<img class="st-pw-detail-avatar b-loaded loaded" src="${m(t.avatarUrl)}" data-real-src="${m(t.avatarUrl)}" data-no-lazy="1" data-loaded="true" data-avatar-id="${m(t.avatarId)}" data-fallback-src="${m(Ht(t.avatarId))}" decoding="async" alt="" />`,l=`<button data-stn-intent="rename" data-stn-part="icon" type="button" class="st-pw-rename-persona-btn${p?" st-pw-quiet-icon":" menu_button"}"
    aria-label="重命名人设" title="重命名人设"><i class="fa-solid fa-pencil" aria-hidden="true"></i></button>`,v=t.isActive||t.avatarId==="user-default.png"||t.avatarId.startsWith("luker_dedicated__"),E=(M,F,D,H="",kt="")=>`<button type="button" class="${M}" ${H}${kt?` data-stn-intent="${kt}"`:' data-stn-action="tool"'}>
    <i class="fa-solid fa-${F}" aria-hidden="true"></i><span>${D}</span></button>`,T=E("st-pw-change-avatar-btn","camera","更换头像",`data-avatar-id="${m(t.avatarId)}"`),N=p&&i?Fe({kind:"persona",id:t.avatarId}):null,U=Array.isArray(N?.images)&&N.images.length?`${N.enabled?"已开启":"未开启"} · ${N.images.length} 张`:"添加轮换头像",J=i?E("st-pw-avatar-rotation-btn","images","头像轮换",p?`title="${U}" aria-description="${U}"`:""):"",z=E("st-pw-export-persona-btn","file-export","导出人设",`data-avatar-id="${m(t.avatarId)}"`,"export")+E("st-pw-copy-persona-file","clipboard","复制文件名",`data-avatar-id="${m(t.avatarId)}"`,"copy")+E("st-pw-delete-persona-btn st-pw-danger","trash-can","删除人设",`data-avatar-id="${m(t.avatarId)}" ${v?'disabled title="当前使用中或受保护的人设不可删除"':""}`,"delete"),Y=t.isActive?'<span data-stn-part="badge" class="st-pw-current-pill">当前使用中</span>':`<button type="button" data-stn-action="primary" class="menu_button st-pw-primary-btn st-pw-detail-switch-btn" data-avatar-id="${m(t.avatarId)}">切换为此 User</button>`,et=`
    <div class="st-pw-profile-top">
      <div class="st-pw-persona-detail-nav">
        <button type="button" data-stn-action="tool" class="st-pw-detail-back"><i class="fa-solid fa-chevron-left" aria-hidden="true"></i> 人设衣柜</button>
        ${Pt("更多人设操作",T+z)}
      </div>
      <section class="st-pw-profile-hero">
        <div class="st-pw-avatar-stack">
          <button type="button" class="st-pw-change-avatar-btn st-pw-avatar-trigger st-pw-hero-avatar"
            data-avatar-id="${m(t.avatarId)}" aria-label="点击头像更换头像">
            ${n}<span data-stn-part="badge" class="st-pw-camera-mark" aria-hidden="true"><i class="fa-solid fa-camera"></i></span>
          </button>
          ${J}
        </div>
        <div class="st-pw-hero-info">
          <div class="st-pw-detail-name"><strong>${C(t.name)}</strong>${l}</div>
          <div class="st-pw-hero-statline">已绑 ${d.boundCharacters.length} 卡 · ${e?.charCount??0}角 / ${e?.chatCount??0}档</div>
          <div class="st-pw-hero-chips">
            ${la(t,c,!0)}
            <div class="st-pw-persona-tag-list">${ca(d.tags)}</div>
            <button data-stn-intent="add" type="button" class="st-pw-persona-add st-pw-persona-add-tag" aria-expanded="false">+ 标签</button>
          </div>
        </div>
        <input type="text" class="st-pw-persona-tag-input text_pole" hidden aria-label="添加标签" autocomplete="off"
          placeholder="输入标签，逗号分隔，如：古风，现代" />
        <div class="st-pw-hero-switch">${Y}</div>
      </section>
    </div>`;return`
    ${p?et:`
      <div class="st-pw-detail-top">
        <div class="st-pw-detail-user-row">
          ${n}
          <div class="st-pw-detail-user-info">
            <div class="st-pw-detail-name-line">
              <span class="st-pw-detail-name"><strong>${C(t.name)}</strong>${l}</span>
              <span class="st-pw-mono-id">${C(t.avatarId)}</span>
              ${T}${J}${z}
            </div>
            <div class="st-pw-detail-meta-inputs">
              <input type="text" id="st_pw_detail_tags" class="text_pole" placeholder="标签 (逗号分隔)" value="${m(d.tags.join(", "))}" />
            </div>
            ${la(t,c)}
          </div>
          <div>${Y}</div>
        </div>
      </div>`}

    ${p?k+'<section data-stn-frame="card" class="st-pw-profile-settings">':""}

    <!-- 世界书绑定 -->
    <div class="st-pw-block st-pw-worldbook-block ${y?"is-block-collapsed":""}">
      <div class="st-pw-block-header">
        ${jt("right:worldbooks","世界书绑定",`${t.lorebook?`主:${t.lorebook}`:"未绑主书"}${$?` · +${$}书`:""}`,y)}
      </div>
      ${y?"":`
            <div class="st-pw-wb-bind-row">
              <span class="st-pw-field-label">主世界书</span>
              ${p?`<button type="button" data-stn-part="field" class="st-pw-picker-trigger st-pw-open-book-choice" data-book-select="st_pw_primary_book_select" aria-label="选择主世界书"><span>${C(t.lorebook||"— 未绑定 —")}</span><i class="fa-solid fa-chevron-down" aria-hidden="true"></i></button>`:""}
              <select data-stn-part="field" id="st_pw_primary_book_select" class="text_pole st-pw-flex-select" ${p?"hidden":""}>
                ${g}
              </select>
              <button type="button" data-stn-action="tool" class="menu_button st-pw-act-popup-book" data-book="${m(t.lorebook)}" ${t.lorebook?"":"disabled"}>
                查看条目
              </button>
              <button type="button" data-stn-action="tool" class="menu_button st-pw-act-jump-book" data-book="${m(t.lorebook)}" ${t.lorebook?"":"disabled"}>
                跳转编辑器
              </button>
            </div>

            <div class="st-pw-wb-bind-row">
              <span class="st-pw-field-label">附加书</span>
              ${p?'<button data-stn-intent="add" type="button" class="st-pw-picker-trigger st-pw-open-book-choice" data-book-select="st_pw_add_extra_book_select" aria-label="选择附加世界书"><span>添加额外关联世界书…</span><i class="fa-solid fa-chevron-down" aria-hidden="true"></i></button>':""}
              <select data-stn-part="field" id="st_pw_add_extra_book_select" class="text_pole st-pw-flex-select" ${p?"hidden":""}>
                <option value="">添加额外关联世界书…</option>
                ${r.filter(M=>M!==t.lorebook&&!d.extraWorldbooks.some(F=>F.name===M)).map(M=>`<option value="${m(M)}">${C(M)}</option>`).join("")}
              </select>
              <button data-stn-intent="add" type="button" id="st_pw_add_extra_book_btn" class="menu_button">添加</button>
            </div>

            ${d.extraWorldbooks.length>0?`
                  <div class="st-pw-compact-rows">
                    ${d.extraWorldbooks.map((M,F)=>`
                          <div class="st-pw-compact-row ${M.enabled?"":"is-disabled"}" data-idx="${F}">
                            <input data-stn-part="check" type="checkbox" class="st-pw-toggle-extra-book" data-idx="${F}" ${M.enabled?"checked":""} />
                            <span class="st-pw-row-main-text">${C(M.name)}</span>
                            <button type="button" data-stn-action="tool" class="menu_button st-pw-mini-btn st-pw-act-popup-book" data-book="${m(M.name)}">条目</button>
                            <button type="button" data-stn-action="tool" class="menu_button st-pw-mini-btn st-pw-act-jump-book" data-book="${m(M.name)}">跳转</button>
                            <button data-stn-intent="remove" data-stn-part="icon" type="button" class="st-pw-icon-btn st-pw-remove-extra-book" data-idx="${F}" title="移除"><i class="fa-solid fa-xmark"></i></button>
                          </div>
                        `).join("")}
                  </div>
                `:""}
          `}
    </div>

    <!-- 随身设定 -->
    <div class="st-pw-block ${u?"is-block-collapsed":""}">
      <div class="st-pw-block-header">
        ${jt("right:traits","随身设定",`${A} / ${d.traits.length} 启用`,u)}
        ${u?"":'<button data-stn-intent="add" type="button" id="st_pw_add_trait_btn" class="menu_button st-pw-mini-btn">+ 添加设定</button>'}
      </div>
      ${u?"":d.traits.length===0?'<div class="st-pw-muted-hint">可添加随该 User 独立开关的补充设定片段（支持常驻或关键词触发）。</div>':`
              <div class="st-pw-compact-rows">
                ${d.traits.map((M,F)=>{const D=o.expandedTraitIdx===F,H=M.triggerMode==="keyword";return`
                      <div class="st-pw-trait-row ${M.enabled?"":"is-disabled"}" data-idx="${F}">
                        <div class="st-pw-compact-row">
                          <input data-stn-part="check" type="checkbox" class="st-pw-trait-enable" data-idx="${F}" ${M.enabled?"checked":""} />
                          <button type="button" data-stn-action="choice" aria-pressed="${!H}" class="st-pw-mode-tag ${H?"is-keyword":"is-constant"} st-pw-trait-toggle-mode" data-idx="${F}" title="点击切换常驻 / 关键词">
                            <span class="st-pw-dot"></span>${H?"关键词":"常驻"}
                          </button>
                          <span class="st-pw-row-main-text st-pw-trait-expand" data-idx="${F}">
                            ${C(M.title||`设定 #${F+1}`)}
                            ${H&&M.keywords?`<small class="st-pw-muted"> (${C(M.keywords)})</small>`:""}
                          </span>
                          <button type="button" class="st-pw-icon-btn st-pw-trait-expand" data-idx="${F}">
                            <i class="fa-solid fa-chevron-${D?"up":"down"}"></i>
                          </button>
                          <button data-stn-intent="delete" data-stn-part="icon" type="button" class="st-pw-icon-btn st-pw-trait-delete" data-idx="${F}" title="删除">
                            <i class="fa-solid fa-xmark"></i>
                          </button>
                        </div>
                        ${D?`
                              <div class="st-pw-trait-editor">
                                <div class="st-pw-form-grid">
                                  <input type="text" class="text_pole st-pw-trait-title" data-idx="${F}" placeholder="标题" value="${m(M.title)}" />
                                  <input type="text" class="text_pole st-pw-trait-keywords" data-idx="${F}" placeholder="触发关键词（逗号分隔，仅关键词模式生效）" value="${m(M.keywords||"")}" />
                                </div>
                                <textarea class="text_pole st-pw-trait-content" data-idx="${F}" rows="4" placeholder="设定内容…">${C(M.content||"")}</textarea>
                              </div>
                            `:""}
                      </div>
                    `}).join("")}
              </div>
            `}
    </div>

    <!-- 绑定角色卡（绑在同一个角色卡下的多个 User 会自动在左侧归为一组） -->
    <div class="st-pw-block ${b?"is-block-collapsed":""}">
      <div class="st-pw-block-header">
        ${jt("right:binding","绑定角色卡",`已绑 ${d.boundCharacters.length} 卡`,b)}
        ${s&&!h&&(!p||!b)?`<button data-stn-intent="add" type="button" id="st_pw_bind_current_char_btn" class="menu_button st-pw-mini-btn" data-char="${m(s)}">+ 绑到当前角色「${C(s)}」</button>`:""}
      </div>
      ${b?"":ys(t,w,s,p)}
    </div>

    <!-- 变体克隆 & 状态快照预设 -->
    ${ks(t,f("right:presets"))}

    <!-- 使用足迹统计 -->
    ${$s(t,f("right:stats"),p)}
    ${p?"</section>":""}

    <!-- 独立衣柜保留原版描述编辑器 -->
    ${p?"":`<div class="st-pw-block ${x?"is-block-collapsed":""}">
      <div class="st-pw-block-header">
        ${jt("right:desc","人设描述 & 备注",`描述 ${(t.description||"").length} 字`)}
        ${x?"":`<div class="st-pw-inline-header-btns"><button type="button" data-stn-action="tool" class="menu_button st-pw-mini-btn st-pw-open-weaver-btn" data-avatar-id="${m(t.avatarId)}" title="使用 AI 生成或润色此人设描述">AI 编织</button><button data-stn-intent="save" type="button" id="st_pw_save_base_desc_btn" class="menu_button st-pw-mini-btn">保存描述</button></div>`}
      </div>
      ${x?"":`
            <div class="st-pw-form-grid">
              <div>
                <label class="st-pw-sub-label">原生人设描述 (Persona Description)</label>
                <textarea id="st_pw_base_description" class="text_pole" rows="6" placeholder="发送给 AI 的基础人设描述…">${C(t.description)}</textarea>
              </div>
              <div>
                <label class="st-pw-sub-label">私密备注（仅自己可见，不发给 AI）</label>
                <textarea id="st_pw_private_note" class="text_pole" rows="6" placeholder="备注适用角色卡或剧情线…">${C(d.note)}</textarea>
              </div>
            </div>
          `}
    </div>`}
  `}function Ss(t){if(o.editorResizeObserver?.disconnect(),o.editorResizeObserver=null,!t.closest(".stn-wardrobe-resizable")||!window.matchMedia("(min-width: 1001px) and (pointer: fine)").matches)return;const r=t.querySelector("#st_pw_base_description"),a=t.querySelector(".st-pw-detail-pane");if(!r||!a)return;let s=r.style.height;o.editorResizeObserver=new MutationObserver(()=>{const c=r.style.height;if(c===s)return;const i=parseFloat(s)||0;if(s=c,!(parseFloat(c)>i)||!r.isConnected)return;const p=Math.ceil(r.getBoundingClientRect().bottom-a.getBoundingClientRect().bottom+12);p>0&&r.dispatchEvent(new CustomEvent("stm:wardrobe-editor-grow",{bubbles:!0,detail:p}))}),o.editorResizeObserver.observe(r,{attributes:!0,attributeFilter:["style"]})}function Kt(t){return Array.from(t||[],r=>({value:r.value,label:r.textContent.trim()}))}function Ut(t,{title:r,search:a,choices:s,selected:c,returnFocus:i,onPick:p}){const d=t.querySelector("dialog.st-pw-character-picker");d?.close(),d?.remove();const g=document.createElement("dialog");g.setAttribute("data-stn-part","dialog"),g.dataset.stnDialog="picker",g.className="st-pw-character-picker",g.setAttribute("aria-label",r),g.innerHTML=`
    <div data-stn-part="titlebar" class="st-pw-character-picker-header">
      <strong>${C(r)}</strong>
      <button data-stn-part="icon" type="button" class="st-pw-quiet-icon" data-close aria-label="关闭" autofocus><i class="fa-solid fa-xmark" aria-hidden="true"></i></button>
    </div>
    <div class="st-pw-character-picker-search"><input data-stn-part="search" class="st-pw-themed-search" type="search" aria-label="${m(a)}" placeholder="${m(a)}…" autocomplete="off"></div>
    <div data-stn-part="options" class="st-pw-character-picker-list">
      ${s.map(($,A)=>`<button type="button" data-stn-part="option" aria-pressed="${$.value===c}" data-pw-choice-index="${A}" ${$.value===c?'aria-current="true"':""}>${C($.label)}</button>`).join("")}
      <div class="st-pw-character-picker-empty" role="status" ${s.length?"hidden":""}>没有找到匹配项</div>
    </div>`,t.append(g);const h=g.querySelector(".st-pw-character-picker-list"),w=[...h.querySelectorAll("[data-pw-choice-index]")],f=s.map($=>$.label.toLowerCase()),b=window.visualViewport;let y=!1;function u(){g.open&&(g.style.setProperty("--pw-picker-height",(b?.height||window.innerHeight)+"px"),g.style.setProperty("--pw-picker-top",(b?.offsetTop||0)+"px"))}const x=()=>{b?.removeEventListener("resize",u),b?.removeEventListener("scroll",u),t.wardrobeCharacterPickerCleanup===x&&(t.wardrobeCharacterPickerCleanup=null)};g.addEventListener("close",()=>{x(),g.remove(),y||i?.focus({preventScroll:!0})},{once:!0}),g.querySelector("[data-close]").addEventListener("click",()=>g.close()),g.addEventListener("click",$=>{$.target===g&&g.close()}),se(g.querySelector("input"),$=>{const A=$.trim().toLowerCase();let q=!1;w.forEach((L,P)=>{L.hidden=!f[P].includes(A),L.hidden||(q=!0)}),h.querySelector('[role="status"]').hidden=q,h.scrollTop=0}),h.addEventListener("click",$=>{const A=$.target.closest("[data-pw-choice-index]");A&&(y=!0,g.close(),p(s[Number(A.dataset.pwChoiceIndex)].value))}),g.showModal(),u(),b?.addEventListener("resize",u),b?.addEventListener("scroll",u),t.wardrobeCharacterPickerCleanup=x}function As(t,r,a){const s=t.querySelector(".st-pw-persona-list");if(!s)return;const{characterGroups:c,customGroups:i,ungroupedMembers:p}=Ct(a);s.innerHTML=pa(a,r?.avatarId,c,i,p,o.searchQuery.trim().toLowerCase(),t.classList.contains("stm-embedded-wardrobe")),s.scrollTop=0,o.lastModalRenderedHtml="",da(t,r,a,s)}function da(t,r,a,s=t){const c=G(),i=()=>{wt({force:!0})},p=e=>{if(!e)return;if(t.classList.contains("stm-embedded-wardrobe")){o.wardrobeDetailPage=!0,o.wardrobeListRow=e,o.wardrobeListScrollers=[];for(let l=t.parentElement;l&&l!==document.body;l=l.parentElement)/(auto|scroll)/.test(getComputedStyle(l).overflowY)&&o.wardrobeListScrollers.push([l,l.scrollTop])}o.selectedAvatarId=e,o.expandedTraitIdx=null,o.savedModalDetailScrollTop=0,t.querySelector(".st-pw-detail-pane")&&(t.querySelector(".st-pw-detail-pane").scrollTop=0),wt({force:!0});const n=t.querySelector(".st-pw-detail-back");n?.getClientRects().length&&(o.wardrobeListScrollers.forEach(([l])=>{l.scrollTop=0}),n.focus({preventScroll:!0}))};s.querySelector(".st-pw-active-persona-link")?.addEventListener("click",e=>p(e.currentTarget.dataset.avatarId)),s.querySelector(".st-pw-detail-back")?.addEventListener("click",()=>{o.wardrobeDetailPage=!1;const e=o.wardrobeDrafts.get(r?.avatarId);e&&e.desc===e.saved.desc&&e.note===e.saved.note&&o.wardrobeDrafts.delete(e.id),wt({force:!0}),o.wardrobeListScrollers?.forEach(([n,l])=>{n.isConnected&&(n.scrollTop=l)}),t.querySelector(".st-pw-sidebar")?.focus({preventScroll:!0})}),s.querySelectorAll(".st-pw-open-reorder").forEach(e=>{e.addEventListener("click",()=>{o.wardrobeReorderParent=e.dataset.orderParent||"",wt({force:!0}),t.querySelector(".st-pw-finish-reorder")?.focus({preventScroll:!0})})}),s.querySelector(".st-pw-finish-reorder")?.addEventListener("click",()=>{o.wardrobeReorderParent=null,wt({force:!0})});const d=s.querySelector(".st-pw-column-resize");if(d){const e=d.parentElement,n=e.querySelector(".st-pw-sidebar"),l=v=>{o.desktopSidebarWidth=Math.round(Math.max(260,Math.min(e.clientWidth-410,v))),e.style.setProperty("--st-pw-sidebar-w",`${o.desktopSidebarWidth}px`)};d.addEventListener("pointerdown",v=>{v.button===0&&(v.preventDefault(),d.setPointerCapture(v.pointerId))}),d.addEventListener("pointermove",v=>{d.hasPointerCapture(v.pointerId)&&l(v.clientX-e.getBoundingClientRect().left)}),d.addEventListener("keydown",v=>{["ArrowLeft","ArrowRight"].includes(v.key)&&(v.preventDefault(),l(n.clientWidth+(v.key==="ArrowRight"?24:-24)))})}s.querySelector(".st-pw-close-wardrobe-btn")?.addEventListener("click",()=>{t.classList.add("st-pw-hidden")}),s.querySelectorAll(".st-pw-do-self-update-btn").forEach(e=>{e.addEventListener("click",async n=>{n.stopPropagation(),await xs()})}),s.querySelectorAll(".st-pw-dismiss-update-btn").forEach(e=>{e.addEventListener("click",n=>{n.stopPropagation(),o.updateDismissedThisSession=!0,O(),i()})}),s.querySelectorAll(".st-pw-manual-check-update-btn").forEach(e=>{e.addEventListener("click",async n=>{n.stopPropagation(),await Ls({manual:!0})})}),s.querySelector(".st-pw-refresh-host-btn")?.addEventListener("click",async()=>{await _t(),await Ce({manual:!0})}),s.querySelector(".st-pw-modal-create-btn")?.addEventListener("click",()=>{document.querySelector("#create_dummy_persona")?.click()}),s.querySelector(".st-pw-modal-upload-btn")?.addEventListener("click",async()=>{await Je({targetAvatarId:""})}),s.querySelectorAll(".st-pw-sort-select").forEach(e=>{e.addEventListener("change",n=>{c.sortBy=n.target.value||"default",n.target.blur?.(),j(),O(),i()})}),s.querySelectorAll(".st-pw-view-seg-btn[data-view-mode]").forEach(e=>{e.addEventListener("click",n=>{n.stopPropagation();const l=e.getAttribute("data-view-mode")||"standard";c.viewMode!==l&&(c.viewMode=l,j(),O(),i())})});const g=()=>{const{characterGroups:e,customGroups:n}=Ct(a||X()),l=zt(n),v=[];for(const E of e)v.push(E.id);for(const E of n)v.push(E.id);for(const E of l)E.kind==="parent"&&v.push(E.sectionId);return v.push("other_chars_archive","multi_char_general","ungrouped"),v};s.querySelectorAll(".st-pw-toggle-samename-btn").forEach(e=>{e.addEventListener("click",n=>{n.stopPropagation(),c.autoGroupSameName=!c.autoGroupSameName,c.autoGroupSameName&&(c.excludedAutoSameNames=[]);const l=document.querySelector("#st_pw_auto_group_samename");l&&(l.checked=!!c.autoGroupSameName),j(),O(),i();const v=we(a||X());c.autoGroupSameName?globalThis.toastr?.success?.(v.length>0?`已开启「同名自动成组」：已自动将 ${v.length} 组同名 User 归入对应分组`:"已开启「同名自动成组」（当存在 ≥2 个同名 User 时将自动归为一组）"):globalThis.toastr?.info?.("已关闭「同名自动成组」（已手动保存的自定义分组仍保留）")})});const h=t.querySelector(".st-pw-fold-all-btn");if(h){const e=t.classList.contains("stm-embedded-wardrobe"),n=[...t.querySelectorAll(".st-pw-persona-list .st-pw-folder-toggle")],l=g(),v=n.length?n.some(T=>!!T.querySelector(":scope > .fa-chevron-down")):e&&l.some(T=>!["other_chars_archive","multi_char_general","ungrouped"].includes(T)&&!o.collapsedSections.has(T)),E=h.querySelector("span")||h;E.textContent=v?"全部收起":"全部展开",h.disabled=!n.length&&(!e||l.length<=3),!e&&o.searchQuery.trim()&&(h.disabled=!0),h.onclick=T=>{T.stopPropagation(),e&&o.searchQuery.trim()&&(o.wardrobeSearchFolding=!0);for(const U of l)v?o.collapsedSections.add(U):o.collapsedSections.delete(U);nt(),O();const N=h.closest("details");N&&(N.open=!1),i()}}s.querySelectorAll(".st-pw-sync-cloud-avatars-btn").forEach(e=>{e.addEventListener("click",async n=>{n.stopPropagation();const l=e.closest("details");l&&(l.open=!1),await _t(),await Ce({manual:!0})})}),s.querySelectorAll(".st-pw-open-native-persona-btn").forEach(e=>{e.addEventListener("click",n=>{n.stopPropagation();const l=e.closest("details");if(l&&(l.open=!1),typeof window.__starportOpenNativeDrawer=="function"){window.__starportOpenNativeDrawer("persona");return}const v=document.querySelector("#persona-management-button > .drawer-toggle");v&&(window.jQuery?window.jQuery(v).trigger("click"):v.click())})}),s.querySelectorAll(".st-pw-action-menu").forEach(e=>{if(e.classList.contains("st-pw-quiet-menu")){const n=e.querySelector("summary"),l=e.querySelector(".st-pw-action-menu-items");if(l&&typeof l.showPopover=="function"){l.popover="auto",l.addEventListener("toggle",U=>{U.newState==="closed"&&e.open&&(e.open=!1)});const v=window.visualViewport,E=l.classList.contains("st-pw-filter-card"),T=()=>{if(!e.isConnected||!e.open||!l.matches(":popover-open"))return;const U=n.getBoundingClientRect(),J=t.querySelector(".st-pw-wardrobe-dialog").getBoundingClientRect(),z=v?.offsetTop||0,Y=z+(v?.height||window.innerHeight),et=Math.max(8,J.left+6),M=Math.min(window.innerWidth-8,J.right-6);l.style.maxWidth=Math.max(100,M-et)+"px";const F=E?z+8:Math.max(z+6,J.top+2),D=Y-8,H=Math.max(0,D-U.bottom-4),kt=Math.max(0,U.top-F-4),B=H<l.scrollHeight&&kt>H;l.style.maxHeight=Math.max(0,B?kt:H)+"px";const tt=l.getBoundingClientRect();l.style.left=Math.max(et,Math.min(M-tt.width,U.right-tt.width))+"px",l.style.top=(B?Math.max(F,U.top-tt.height-4):Math.max(F,U.bottom+4))+"px"},N=()=>{v?.removeEventListener("resize",T),v?.removeEventListener("scroll",T),window.removeEventListener("resize",T),t.wardrobePopoverCleanup===N&&(t.wardrobePopoverCleanup=null)};e.addEventListener("toggle",()=>{if(!e.isConnected)return N();if(!e.open)return l.matches(":popover-open")&&l.hidePopover(),N();t.wardrobePopoverCleanup?.(),l.showPopover(),T(),v?.addEventListener("resize",T),v?.addEventListener("scroll",T),window.addEventListener("resize",T),t.wardrobePopoverCleanup=N})}}e.addEventListener("focusout",n=>{n.relatedTarget&&!e.contains(n.relatedTarget)&&(e.open=!1)}),e.addEventListener("click",n=>{n.target.closest("button:not(:disabled)")&&(e.open=!1)}),e.addEventListener("keydown",n=>{n.key!=="Escape"||!e.open||(n.preventDefault(),e.open=!1,e.querySelector("summary")?.focus())})}),s.querySelectorAll(".st-pw-scan-history-btn").forEach(e=>{e.addEventListener("click",async n=>{n.stopPropagation();const l=e.closest("details");l&&(l.open=!1),await Ya()})});const w=s.querySelector(".st-pw-rename-persona-btn");r&&w&&w.addEventListener("click",async()=>{w.disabled=!0;try{const e=(await Vt("重命名人设",r.name))?.trim();if(!e||e===r.name)return;await Ra(r.avatarId,e),At("success","已重命名人设")}catch(e){At("error",e instanceof Error?e.message:"人设改名失败，请重试。")}finally{w.disabled=!1,W()}}),s.querySelectorAll(".st-pw-delete-persona-btn").forEach(e=>{e.addEventListener("click",async()=>{const n=e.getAttribute("data-avatar-id");n&&await ta(n)})}),s.querySelectorAll(".st-pw-copy-persona-file").forEach(e=>{e.addEventListener("click",async()=>{try{await navigator.clipboard.writeText(e.dataset.avatarId),At("success","已复制头像文件名")}catch{At("warning","未能复制头像文件名")}})}),s.querySelectorAll(".st-pw-export-persona-btn").forEach(e=>{e.addEventListener("click",async n=>{n.stopPropagation();const l=e.getAttribute("data-avatar-id")||r?.avatarId||"";l&&await re([l])})}),s.querySelectorAll("[data-pw-share-group]").forEach(e=>e.addEventListener("click",async n=>{n.stopPropagation();const l=e.dataset.pwShareGroup;if(!l)return;if(e.dataset.operation==="import"){sa(l);return}const{customGroups:v}=Ct(X()),E=v.filter(N=>N.name===l||e.dataset.parent==="true"&&N.name.startsWith(l+"/")),T=[...new Set(E.flatMap(N=>N.members.map(U=>U.avatarId)))];await re(T,E)})),s.querySelectorAll(".st-pw-import-share-pack-btn").forEach(e=>{e.addEventListener("click",n=>{n.stopPropagation(),sa()})}),s.querySelectorAll(".st-pw-right-block-toggle").forEach(e=>{e.addEventListener("click",n=>{n.stopPropagation();const l=e.getAttribute("data-block-id");if(l){if(t.classList.contains("stm-embedded-wardrobe")){const v=o.wardrobeExpandedBlocks??=new Set;v.has(l)?v.delete(l):v.add(l)}else Ka(l);i()}})}),s.querySelectorAll(".st-pw-toggle-all-bound-chars").forEach(e=>{e.addEventListener("click",n=>{n.stopPropagation();const l=e.getAttribute("data-avatar-id")||r?.avatarId||"";l&&(o.expandedBoundCharsForAvatar.has(l)?o.expandedBoundCharsForAvatar.delete(l):o.expandedBoundCharsForAvatar.add(l),O(),i())})}),s.querySelectorAll(".st-pw-clear-persona-chars-btn").forEach(e=>{e.addEventListener("click",async n=>{n.stopPropagation();const l=e.getAttribute("data-avatar-id")||r?.avatarId||"";l&&await es(l)})}),s.querySelectorAll(".st-pw-change-avatar-btn").forEach(e=>{e.addEventListener("click",async n=>{n.stopPropagation();const l=e.getAttribute("data-avatar-id")||r?.avatarId||"";l&&await Je({targetAvatarId:l})})}),s.querySelectorAll(".st-pw-open-weaver-btn").forEach(e=>{e.addEventListener("click",n=>{n.stopPropagation();const l=e.closest("details");l&&(l.open=!1);const v=e.getAttribute("data-avatar-id")||r?.avatarId||"";if(typeof o.inlineOptions?.openWeaver=="function"){o.inlineOptions.openWeaver(v||void 0);return}const E=document.querySelector("#stm_pw_wardrobe_modal");E&&!E.classList.contains("stm-embedded-wardrobe")&&E.classList.add("st-pw-hidden"),window.dispatchEvent(new CustomEvent("stm:open-persona-weaver",{detail:{avatarId:v||void 0}}))})}),s.querySelector(".st-pw-preview-active-prompt-btn")?.addEventListener("click",e=>{const n=e.currentTarget;Es(n.closest("details")?.querySelector("summary")||n)});const f=s.querySelector("#st_pw_search_input");se(f,e=>{o.searchQuery=e,o.wardrobeSearchFolding=!1,As(t,r,a)});const b=e=>{o.activeFilter=e||"all",i()};s.querySelectorAll(".st-pw-filter-pill[data-filter]").forEach(e=>{e.addEventListener("click",()=>b(e.dataset.filter))}),s.querySelectorAll("[data-pw-filter-picker]").forEach(e=>{e.addEventListener("click",()=>{const n=e.closest("details");n&&(n.open=!1);const l=e.dataset.pwFilterPicker==="character";Ut(t,{title:l?"按角色筛选":"按分组筛选",search:l?"搜索角色":"搜索分组",choices:Kt(e.nextElementSibling?.content.querySelectorAll("option")),selected:e.dataset.pwFilterSelected,returnFocus:n?.querySelector("summary"),onPick:b})})}),s.querySelectorAll(".st-pw-char-filter-select").forEach(e=>{e.addEventListener("change",n=>{o.activeFilter=n.target.value||"all",n.target.blur?.(),i()})}),s.querySelectorAll(".st-pw-folder-toggle").forEach(e=>{e.addEventListener("click",()=>{const n=e.getAttribute("data-section-id");n&&(o.collapsedSections.has(n)?o.collapsedSections.delete(n):o.collapsedSections.add(n),nt(),i())})}),s.querySelector("#st_pw_create_char_group_select")?.addEventListener("change",e=>{const n=e.target.value;e.target.value="",n&&pt({mode:"edit_character",targetName:n,preselectedIds:r?[r.avatarId]:[]})}),s.querySelector(".st-pw-open-character-picker")?.addEventListener("click",e=>{const n=e.currentTarget.closest("details");n&&(n.open=!1);const l=qe()?.name||"";Ut(t,{title:"选择要绑定人设的角色",search:"搜索角色",returnFocus:n?.querySelector("summary"),choices:xe().map(v=>({value:v.name,label:v.name===l?"当前角色："+v.name:v.name})),onPick:v=>pt({mode:"edit_character",targetName:v,preselectedIds:r?[r.avatarId]:[]})})}),s.querySelectorAll("[data-pw-sort-choice]").forEach(e=>{e.addEventListener("click",()=>{c.sortBy=e.dataset.pwSortChoice||"default",j(),O(),i()})}),s.querySelectorAll(".st-pw-open-batch-char").forEach(e=>{e.addEventListener("click",n=>{n.stopPropagation();const l=e.getAttribute("data-char-name");l&&pt({mode:"edit_character",targetName:l})})}),s.querySelectorAll(".st-pw-open-batch-group").forEach(e=>{e.addEventListener("click",n=>{n.stopPropagation();const l=e.getAttribute("data-group-name");l&&pt({mode:"edit_group",targetName:l})})}),s.querySelectorAll(".st-pw-close-batch").forEach(e=>{e.addEventListener("click",()=>{o.batchAssignTarget=null,i()})}),s.querySelectorAll(".st-pw-batch-check").forEach(e=>{e.addEventListener("change",n=>{const l=n.target.getAttribute("data-target-type"),v=n.target.getAttribute("data-target-name"),E=n.target.getAttribute("data-avatar-id");if(!(!v||!E)){if(l==="character")n.target.checked?qt(E,v):Bt(E,v);else if(l==="group"){const T=rt(E);n.target.checked?Mt(T,v):Qt(T,v),j(),i()}}})}),s.querySelector(".st-pw-add-group-btn")?.addEventListener("click",()=>{pt({mode:"create_group"})}),s.querySelectorAll(".st-pw-add-subgroup-btn").forEach(e=>{e.addEventListener("click",n=>{n.stopPropagation();const l=e.getAttribute("data-parent-name")||"";pt({mode:"create_group",presetParent:l})})}),s.querySelectorAll(".st-pw-move-parent-group-btn").forEach(e=>{e.addEventListener("click",n=>{n.stopPropagation();const l=e.getAttribute("data-parent-name"),v=e.getAttribute("data-move-dir");l&&v&&Ge(l,n.shiftKey&&v==="up"?"top":v)})}),s.querySelectorAll(".st-pw-rename-parent-group-btn").forEach(e=>{e.addEventListener("click",n=>{n.stopPropagation();const l=e.getAttribute("data-parent-name");l&&hs(l)})}),s.querySelectorAll(".st-pw-delete-parent-group-btn").forEach(e=>{e.addEventListener("click",async n=>{n.stopPropagation();const l=e.getAttribute("data-parent-name");if(!l||!await ot(`删除大类文件夹「${l}」`,`将移除「${l}」及其下属全部子分组，组内 User 本身不会被删除（所属的其他分组不受影响）。`))return;const v=E=>V(E).parent===l;c.groups=(c.groups||[]).filter(E=>!v(E));for(const E of Object.values(c.profiles)){if(!E)continue;const T=K(E);T.some(v)&&St(E,T.filter(N=>!v(N)))}(o.activeFilter===`gparent:${l}`||o.activeFilter===`group:${l}`||o.activeFilter.startsWith(`group:${l}/`))&&(o.activeFilter="all"),O(),j(),i()})}),s.querySelectorAll(".st-pw-move-group-btn").forEach(e=>{e.addEventListener("click",n=>{n.stopPropagation();const l=e.getAttribute("data-group-name"),v=e.getAttribute("data-move-dir");l&&v&&Xa(l,n.shiftKey&&v==="up"?"top":v)})}),s.querySelectorAll(".st-pw-rename-group-btn").forEach(e=>{e.addEventListener("click",n=>{n.stopPropagation();const l=e.getAttribute("data-group-name");l&&pt({mode:"edit_group_meta",targetName:l})})}),s.querySelectorAll(".st-pw-delete-group-btn").forEach(e=>{e.addEventListener("click",async n=>{n.stopPropagation();const l=e.getAttribute("data-group-name");if(l&&await ot(`删除自定义分组「${l}」`,"组内 User 本身不会被删除，仅从该分组移出（其他所属分组不受影响）。")){c.groups=c.groups.filter(v=>v!==l);for(const v of Object.values(c.profiles))v&&Qt(v,l);if(c.autoGroupSameName){Array.isArray(c.excludedAutoSameNames)||(c.excludedAutoSameNames=[]);const v=V(l);for(const E of[l.toLowerCase(),(v.child||v.fullName).toLowerCase()])E&&!c.excludedAutoSameNames.includes(E)&&c.excludedAutoSameNames.push(E)}o.activeFilter===`group:${l}`&&(o.activeFilter="all"),O(),j(),i()}})}),s.querySelectorAll(".st-pw-toggle-multi-btn").forEach(e=>{e.addEventListener("click",n=>{n.stopPropagation(),o.multiSelectMode=!o.multiSelectMode,o.multiSelectMode||(o.multiSelectedIds.clear(),o.lastMultiClickedAvatarId=""),O(),i()})}),s.querySelectorAll(".st-pw-multi-exit").forEach(e=>{e.addEventListener("click",n=>{n.stopPropagation(),o.multiSelectMode=!1,o.multiSelectedIds.clear(),o.lastMultiClickedAvatarId="",O(),i()})}),s.querySelectorAll(".st-pw-multi-select-visible").forEach(e=>{e.addEventListener("click",n=>{n.stopPropagation(),t.querySelectorAll(".st-pw-persona-list .st-pw-persona-item[data-avatar-id]").forEach(l=>{const v=l.getAttribute("data-avatar-id");v&&o.multiSelectedIds.add(v)}),Zt()})}),s.querySelectorAll(".st-pw-multi-invert-visible").forEach(e=>{e.addEventListener("click",n=>{n.stopPropagation();const l=new Set;t.querySelectorAll(".st-pw-persona-list .st-pw-persona-item[data-avatar-id]").forEach(v=>{const E=v.getAttribute("data-avatar-id");!E||l.has(E)||(l.add(E),o.multiSelectedIds.has(E)?o.multiSelectedIds.delete(E):o.multiSelectedIds.add(E))}),Zt()})}),s.querySelectorAll(".st-pw-multi-clear").forEach(e=>{e.addEventListener("click",n=>{n.stopPropagation(),o.multiSelectedIds.clear(),o.lastMultiClickedAvatarId="",Zt()})}),s.querySelectorAll(".st-pw-multi-select-section").forEach(e=>{e.addEventListener("click",n=>{n.stopPropagation();const l=e.closest(".st-pw-folder-section");if(!l)return;const v=Array.from(l.querySelectorAll(".st-pw-persona-item[data-avatar-id]")).map(T=>T.getAttribute("data-avatar-id")).filter(Boolean);if(v.length===0)return;const E=v.every(T=>o.multiSelectedIds.has(T));for(const T of v)E?o.multiSelectedIds.delete(T):o.multiSelectedIds.add(T);Zt()})});const y={group:["批量分组","搜索分组",Ze],character:["批量绑定角色","搜索角色卡",Ke],book:["批量设世界书","搜索世界书",Xe]};if(s.querySelectorAll("[data-pw-bulk-choice]").forEach(e=>{e.addEventListener("click",()=>{if(!$t().length)return;const n=e.dataset.pwBulkChoice,[l,v,E]=y[n],T=e.closest("details");T&&(T.open=!1),Ut(t,{title:l,search:v,returnFocus:T?.querySelector("summary")||e,choices:Kt(t.querySelector(`[data-pw-bulk-options="${n}"]`)?.content.querySelectorAll("option")),onPick:N=>{$t().length&&E(N)}})})}),s.querySelectorAll(".st-pw-multi-group-select").forEach(e=>{e.addEventListener("change",async n=>{const l=n.target.value;n.target.value="",n.target.blur?.(),l&&await Ze(l)})}),s.querySelectorAll(".st-pw-multi-char-select").forEach(e=>{e.addEventListener("change",async n=>{const l=n.target.value;n.target.value="",n.target.blur?.(),l&&await Ke(l)})}),s.querySelectorAll(".st-pw-multi-book-select").forEach(e=>{e.addEventListener("change",async n=>{const l=n.target.value;n.target.value="",n.target.blur?.(),l&&await Xe(l)})}),s.querySelectorAll(".st-pw-multi-fav-on").forEach(e=>{e.addEventListener("click",n=>{n.stopPropagation(),Ye(!0)})}),s.querySelectorAll(".st-pw-multi-fav-off").forEach(e=>{e.addEventListener("click",n=>{n.stopPropagation(),Ye(!1)})}),s.querySelectorAll(".st-pw-multi-export").forEach(e=>{e.addEventListener("click",async n=>{n.stopPropagation();const l=$t();l.length>0&&await re(l)})}),s.querySelectorAll(".st-pw-multi-delete").forEach(e=>{e.addEventListener("click",async n=>{n.stopPropagation(),await ta()})}),s.querySelectorAll(".st-pw-persona-item").forEach(e=>{e.addEventListener("click",n=>{if(n.target.closest(".st-pw-row-tools")){n.target.closest(".st-pw-row-favorite")&&e.querySelector(".st-pw-fav-btn")?.click(),n.target.closest(".st-pw-row-edit")&&p(e.dataset.avatarId);return}if(n.target.closest(".st-pw-fav-btn")||n.target.closest(".st-pw-use-persona-btn"))return;const l=e.getAttribute("data-avatar-id");if(l){if(o.multiSelectMode){const v=!o.multiSelectedIds.has(l);if(n.shiftKey&&o.lastMultiClickedAvatarId&&o.lastMultiClickedAvatarId!==l){const E=Array.from(t.querySelectorAll(".st-pw-persona-list .st-pw-persona-item[data-avatar-id]")),T=E.findIndex(U=>U.getAttribute("data-avatar-id")===o.lastMultiClickedAvatarId),N=E.findIndex(U=>U.getAttribute("data-avatar-id")===l);if(T!==-1&&N!==-1){const[U,J]=T<N?[T,N]:[N,T];for(let z=U;z<=J;z++){const Y=E[z].getAttribute("data-avatar-id");Y&&(v?o.multiSelectedIds.add(Y):o.multiSelectedIds.delete(Y))}}}v?o.multiSelectedIds.add(l):o.multiSelectedIds.delete(l),o.lastMultiClickedAvatarId=l,Zt();return}t.id==="stm_pw_wardrobe_modal"&&p(l)}})}),s.querySelectorAll(".st-pw-fav-btn").forEach(e=>{e.addEventListener("click",n=>{n.stopPropagation();const l=e.getAttribute("data-avatar-id");if(!l)return;const v=rt(l);v.favorite=!v.favorite,j(),i()})}),s.querySelectorAll(".st-pw-use-persona-btn, .st-pw-detail-switch-btn").forEach(e=>{e.addEventListener("click",async n=>{n.stopPropagation();const l=e.getAttribute("data-avatar-id");l&&(o.selectedAvatarId=l,await Te(l))})}),s.querySelectorAll(".st-pw-act-jump-book").forEach(e=>{e.addEventListener("click",()=>{const n=e.getAttribute("data-book");if(n&&t.classList.contains("stm-embedded-wardrobe")&&o.inlineOptions?.openWorldbook){o.inlineOptions.openWorldbook(n);return}oe(n,{fromWardrobeModal:!0})})}),s.querySelectorAll(".st-pw-act-popup-book").forEach(e=>{e.addEventListener("click",()=>{const n=e.getAttribute("data-book");is(n)})}),s!==t||!r)return;const u=r.meta,x=e=>{if(e){if(e==="__new__"){pt({mode:"create_group",preselectedIds:[r.avatarId]});return}else if(e==="__clear_all__")St(u,[]);else{const n=e.replace(/^add:/,"").trim();if(!n)return;c.groups.includes(n)||c.groups.push(n),Mt(u,n)}O(),j(),i()}};t.querySelector("#st_pw_detail_group")?.addEventListener("change",e=>{const n=e.target.value;e.target.value="",x(n)}),t.querySelector(".st-pw-pick-detail-group")?.addEventListener("click",e=>{Ut(t,{title:"添加人设分组",search:"搜索分组",returnFocus:e.currentTarget,choices:Kt(t.querySelector(".st-pw-detail-group-options")?.content.querySelectorAll("option")),onPick:x})}),t.querySelectorAll(".st-pw-group-chip-remove").forEach(e=>{e.addEventListener("click",n=>{n.stopPropagation();const l=e.getAttribute("data-group");l&&(Qt(u,l),O(),j(),i())})}),t.querySelectorAll(".st-pw-group-chip-jump").forEach(e=>{e.addEventListener("click",()=>{const n=e.getAttribute("data-group");n&&(o.activeFilter=`group:${n}`,o.collapsedSections.delete(`group:${n}`),nt(),i())})});const $=t.querySelector(".st-pw-persona-tag-input"),A=t.querySelector(".st-pw-persona-add-tag"),q=t.querySelector(".st-pw-persona-tag-list");if($&&A&&q){let e;const n=()=>{q.innerHTML=ca(u.tags)},l=(v,E=!1)=>{if($.hidden)return;clearTimeout(e);const T=$.value;$.value="",T.trim()&&(u.tags=[...new Set([...u.tags,...T.split(/[,，]/).map(U=>U.trim()).filter(Boolean)])],j(),O());const N=()=>{!$.isConnected||document.activeElement===$||($.hidden=!0,A.setAttribute("aria-expanded","false"),n())};E?e=setTimeout(N,240):N()};A.addEventListener("click",()=>{clearTimeout(e),$.hidden=!1,A.setAttribute("aria-expanded","true"),$.focus()}),$.addEventListener("blur",()=>l(!0,!0)),$.addEventListener("keydown",v=>{v.isComposing||!["Enter","Escape"].includes(v.key)||(v.preventDefault(),v.stopPropagation(),v.key==="Escape"&&($.value=""),$.blur())}),q.addEventListener("click",v=>{const E=v.target.closest(".st-pw-remove-persona-tag");E&&(u.tags=u.tags.filter(T=>T!==E.dataset.tag),j(),O(),n())})}t.querySelector("#st_pw_detail_tags")?.addEventListener("change",e=>{u.tags=e.target.value.split(/[,，]/).map(n=>n.trim()).filter(Boolean),j(),i()}),t.querySelector("#st_pw_bind_current_char_btn")?.addEventListener("click",async e=>{const n=e.currentTarget.getAttribute("data-char");n&&await qt(r.avatarId,n)});const L=async e=>{if(!e)return;const n=e==="__custom__"?await Vt("手动输入角色卡名称","",{placeholder:"输入要绑定的角色卡名称…"})||"":e;n.trim()&&await qt(r.avatarId,n.trim())};t.querySelector("#st_pw_bind_char_select")?.addEventListener("change",e=>{const n=e.target.value;e.target.value="",L(n)}),t.querySelector(".st-pw-pick-detail-character")?.addEventListener("click",e=>{Ut(t,{title:"选择角色卡加入该角色组",search:"搜索角色卡",returnFocus:e.currentTarget,choices:Kt(t.querySelector(".st-pw-detail-character-options")?.content.querySelectorAll("option")),onPick:n=>void L(n)})}),t.querySelectorAll(".st-pw-chip-remove").forEach(e=>{e.addEventListener("click",()=>{const n=e.getAttribute("data-char");n&&Bt(r.avatarId,n)})}),t.querySelectorAll(".st-pw-char-chip-jump").forEach(e=>{e.addEventListener("click",()=>{const n=e.getAttribute("data-char");n&&(o.activeFilter=`char:${n}`,i())})}),t.querySelectorAll(".st-pw-open-book-choice").forEach(e=>{e.addEventListener("click",()=>{const n=t.querySelector("#"+e.dataset.bookSelect);if(!n)return;const l=n.id==="st_pw_primary_book_select",v=Kt(n.options).filter(E=>l||E.value);Ut(t,{title:l?"选择主世界书":"选择附加世界书",search:"搜索世界书",choices:v,selected:n.value,returnFocus:e,onPick:E=>{n.value=E,e.querySelector("span").textContent=n.selectedOptions[0]?.textContent||"",n.dispatchEvent(new Event("change",{bubbles:!0}))}})})}),t.querySelector("#st_pw_primary_book_select")?.addEventListener("change",e=>{const n=e.target.value;me(r.avatarId,{lorebook:n})}),t.querySelector("#st_pw_add_extra_book_btn")?.addEventListener("click",()=>{const e=t.querySelector("#st_pw_add_extra_book_select")?.value?.trim();e&&(u.extraWorldbooks.some(n=>n.name===e)||(u.extraWorldbooks.push({name:e,enabled:!0}),j(),i()))}),t.querySelectorAll(".st-pw-toggle-extra-book").forEach(e=>{e.addEventListener("change",n=>{const l=Number(n.target.getAttribute("data-idx"));u.extraWorldbooks[l]&&(u.extraWorldbooks[l].enabled=n.target.checked,j(),i())})}),t.querySelectorAll(".st-pw-remove-extra-book").forEach(e=>{e.addEventListener("click",()=>{const n=Number(e.getAttribute("data-idx"));u.extraWorldbooks.splice(n,1),j(),i()})}),t.querySelector("#st_pw_add_trait_btn")?.addEventListener("click",()=>{u.traits.push({id:`trait_${Date.now()}`,title:`设定 #${u.traits.length+1}`,content:"",enabled:!0,triggerMode:"always",keywords:""}),o.expandedTraitIdx=u.traits.length-1,j(),i()}),t.querySelectorAll(".st-pw-trait-enable").forEach(e=>{e.addEventListener("change",n=>{const l=Number(n.target.getAttribute("data-idx"));u.traits[l]&&(u.traits[l].enabled=n.target.checked,j(),i())})}),t.querySelectorAll(".st-pw-trait-toggle-mode").forEach(e=>{e.addEventListener("click",()=>{const n=Number(e.getAttribute("data-idx"));u.traits[n]&&(u.traits[n].triggerMode=u.traits[n].triggerMode==="keyword"?"always":"keyword",o.expandedTraitIdx=n,j(),i())})}),t.querySelectorAll(".st-pw-trait-expand").forEach(e=>{e.addEventListener("click",()=>{const n=Number(e.getAttribute("data-idx"));o.expandedTraitIdx=o.expandedTraitIdx===n?null:n,i()})}),t.querySelectorAll(".st-pw-trait-title").forEach(e=>{e.addEventListener("change",n=>{const l=Number(n.target.getAttribute("data-idx"));u.traits[l]&&(u.traits[l].title=n.target.value.trim(),j(),i())})}),t.querySelectorAll(".st-pw-trait-keywords").forEach(e=>{e.addEventListener("change",n=>{const l=Number(n.target.getAttribute("data-idx"));u.traits[l]&&(u.traits[l].keywords=n.target.value,j())})}),t.querySelectorAll(".st-pw-trait-content").forEach(e=>{e.addEventListener("change",n=>{const l=Number(n.target.getAttribute("data-idx"));u.traits[l]&&(u.traits[l].content=n.target.value,j())})}),t.querySelectorAll(".st-pw-trait-delete").forEach(e=>{e.addEventListener("click",()=>{const n=Number(e.getAttribute("data-idx"));u.traits.splice(n,1),o.expandedTraitIdx===n&&(o.expandedTraitIdx=null),j(),i()})});const P=t.querySelector(".st-pw-profile-editor"),S=t.querySelector("#st_pw_base_description"),k=t.querySelector("#st_pw_private_note");if(P&&S&&k){const e=o.wardrobeDrafts.get(r.avatarId)?.saved??{desc:S.value,note:k.value},n=()=>{t.classList.contains("stm-embedded-wardrobe")&&o.wardrobeDrafts.set(r.avatarId,{id:r.avatarId,saved:e,noteTab:S.hidden,desc:S.value,note:k.value})};P.querySelectorAll("[data-st-pw-editor-tab]").forEach(l=>{l.addEventListener("click",()=>{const v=l.dataset.stPwEditorTab==="note";S.hidden=v,k.hidden=!v,P.querySelectorAll("[data-st-pw-editor-tab]").forEach(E=>{E.setAttribute("aria-pressed",String(E===l))}),n()})}),S.addEventListener("input",n),k.addEventListener("input",n)}t.querySelector("#st_pw_save_base_desc_btn")?.addEventListener("click",async e=>{const n=t.querySelector("#st_pw_base_description")?.value??"",l=t.querySelector("#st_pw_private_note")?.value??"",v=e.currentTarget;v.disabled=!0;try{if(!await me(r.avatarId,{description:n})){globalThis.toastr?.error?.("人设描述未保存，请重试");return}u.note=l,j();const E=o.wardrobeDrafts.get(r.avatarId);E&&Object.assign(E.saved,{desc:n,note:l}),globalThis.toastr?.success?.("已保存")}finally{v.disabled=!1}}),P||t.querySelector("#st_pw_private_note")?.addEventListener("change",e=>{u.note=e.target.value,j()}),t.querySelector(".st-pw-save-preset-btn")?.addEventListener("click",async()=>{const e=`状态 #${(u.presets?.length||0)+1}`,n=await Vt("保存状态快照预设",e,{subtitle:"例如：日常态 / 战斗态 / IF线"});if(!n||!n.trim())return;const l=await ea(r,n.trim());l&&(u.presets.push(l),u.activePresetId=l.id,j(),i(),globalThis.toastr?.success?.(`已保存状态快照「${l.name}」`))}),t.querySelector(".st-pw-clone-variant-btn")?.addEventListener("click",async()=>{await Se(r)}),t.querySelectorAll(".st-pw-apply-preset-btn").forEach(e=>{e.addEventListener("click",async n=>{n.stopPropagation();const l=e.getAttribute("data-preset-id");l&&await ha(r,l)})}),t.querySelectorAll(".st-pw-overwrite-preset-btn").forEach(e=>{e.addEventListener("click",async n=>{n.stopPropagation();const l=e.getAttribute("data-preset-id"),v=u.presets.findIndex(N=>N.id===l);if(v===-1)return;const E=u.presets[v],T=await ea(r,E.name,E.id);T&&(u.presets[v]=T,u.activePresetId=T.id,j(),i(),globalThis.toastr?.success?.(`已用当前状态更新快照「${T.name}」`))})}),t.querySelectorAll(".st-pw-preset-to-variant-btn").forEach(e=>{e.addEventListener("click",async n=>{n.stopPropagation();const l=e.getAttribute("data-preset-id"),v=u.presets.find(E=>E.id===l);v&&await Se(r,{fromPreset:v})})}),t.querySelectorAll(".st-pw-delete-preset-btn").forEach(e=>{e.addEventListener("click",async n=>{n.stopPropagation();const l=e.getAttribute("data-preset-id"),v=u.presets.find(E=>E.id===l);v&&await ot("删除状态快照",`确定删除状态快照「${v.name}」吗？`)&&(u.presets=u.presets.filter(E=>E.id!==l),u.activePresetId===l&&(u.activePresetId=""),j(),i())})}),t.querySelectorAll(".st-pw-toggle-stats-detail-btn").forEach(e=>{e.addEventListener("click",n=>{n.stopPropagation(),o.showStatsDetail=!o.showStatsDetail,i()})}),t.querySelectorAll(".st-pw-reset-user-stats-btn").forEach(e=>{e.addEventListener("click",async n=>{n.stopPropagation(),await ot("清空使用统计记录",`确定清空「${r.name}」的使用统计记录吗？`)&&(u.usageStats={chats:{},extraLiveMs:0},j(),i())})})}async function Es(t){const r=X().find(y=>y.isActive);let a=[];try{a=at().chat||[]}catch{}const{blocks:s,summary:c}=await $a(a);let i=document.querySelector("#st_pw_preview_modal");i||(i=document.createElement("div"),i.id="st_pw_preview_modal",i.dataset.stnPart="overlay",i.className="st-pw-modal-backdrop",document.body.appendChild(i)),ae(i),It(i),Dt(i);const p=r&&(Re({kind:"persona",id:r.avatarId})||r.avatarUrl),d=c.map((y,u)=>{const x=y.book?`${y.book} · ${y.title}`:"随身设定";return`<div class="st-pw-preview-hit">
      <div class="st-pw-preview-meta">
        <i aria-hidden="true" class="fa-solid fa-${y.book?"book":"bookmark"}"></i>
        <strong>${m(x)}</strong>
        <span>${m(y.reason)}</span>
      </div>
      <div class="st-pw-preview-text">${m(s[u])}</div>
    </div>`}).join("");i.innerHTML=`
    <div data-stn-part="dialog" data-stn-dialog="prompt" class="st-pw-preview-sheet" role="dialog" aria-modal="true" aria-labelledby="st_pw_preview_heading">
      <div class="st-pw-preview-head">
        ${p?`<img class="b-loaded loaded" src="${m(p)}" alt="" decoding="async"
          data-no-lazy="1" data-loaded="true" data-real-src="${m(p)}" data-avatar-id="${m(r.avatarId)}"
          data-fallback-src="${m(Ht(r.avatarId))}" />`:""}
        <div id="st_pw_preview_heading">
          <strong>当前生效预览</strong>
          <span title="${m(r?.name)}">${m(r?.name||"暂无生效人设")}</span>
        </div>
        <button type="button" class="st-pw-close-preview-btn" aria-label="关闭预览" title="关闭">
          <i class="fa-solid fa-xmark" aria-hidden="true"></i>
        </button>
      </div>
      <div data-stn-part="segments" class="st-pw-preview-tabs" role="tablist" aria-label="预览内容">
        <button type="button" role="tab" id="st_pw_desc_tab" aria-controls="st_pw_desc_panel" aria-selected="true">原生人设描述</button>
        <button type="button" role="tab" id="st_pw_hits_tab" aria-controls="st_pw_hits_panel" aria-selected="false" tabindex="-1">
          本轮命中 <span>${c.length}</span>
        </button>
      </div>
      <div role="tabpanel" tabindex="0" id="st_pw_desc_panel" aria-labelledby="st_pw_desc_tab">
        <div class="st-pw-preview-meta">
          <i class="fa-solid fa-book" aria-hidden="true"></i>
          主绑定世界书 <strong>${m(r?.lorebook||"未绑定")}</strong>
        </div>
        ${r?.description?`<div class="st-pw-preview-text">${m(r.description)}</div>`:'<div class="st-pw-preview-empty">暂无人设描述</div>'}
      </div>
      <div role="tabpanel" tabindex="0" id="st_pw_hits_panel" aria-labelledby="st_pw_hits_tab" hidden>
        ${d||'<div class="st-pw-preview-empty">本轮未命中附加书或随身设定</div>'}
      </div>
    </div>
  `;const g=i.querySelector(".st-pw-preview-sheet"),h=g.querySelector(".st-pw-close-preview-btn"),w=Array.from(g.querySelectorAll('[role="tab"]')),f=Array.from(g.querySelectorAll('[role="tabpanel"]')),b=y=>{w.forEach((u,x)=>{u.setAttribute("aria-selected",String(x===y)),u.tabIndex=x===y?0:-1,f[x].hidden=x!==y}),w[y].focus({preventScroll:!0})};w.forEach((y,u)=>y.addEventListener("click",()=>b(u))),h.addEventListener("click",()=>{i.classList.add("st-pw-hidden"),t?.focus({preventScroll:!0})}),g.addEventListener("keydown",y=>{if(y.key==="Escape")y.preventDefault(),y.stopPropagation(),h.click();else if(y.key==="Tab"){const u=f.find(x=>!x.hidden);y.shiftKey&&y.target===h?(y.preventDefault(),u.focus()):!y.shiftKey&&y.target===u&&(y.preventDefault(),h.focus())}else w.includes(y.target)&&["ArrowLeft","ArrowRight","Home","End"].includes(y.key)&&(y.preventDefault(),b(y.key==="Home"?0:y.key==="End"?1:1-w.indexOf(y.target)))}),i.classList.remove("st-pw-hidden"),w[0].focus({preventScroll:!0})}function pa(t,r,a,s,c,i,p=!1){const{sortBy:d="default",viewMode:g="standard"}=G(),h=p&&!o.multiSelectMode&&g==="standard",w=(k,e)=>us(k,r,{rowTools:h,...e});let f=o.activeFilter;const b=p?{global:k=>!k.isLukerCharacterOnly,dedicated:k=>k.isLukerCharacterOnly,fav:k=>k.meta.favorite,chatted:k=>{const e=Tt(k.avatarId);return e.chatCount>0||e.durationMs>0}}[f]:null;if(b){t=t.filter(b);const k=new Set(t.map(l=>l.avatarId)),e=l=>k.has(l.avatarId),n=l=>l.map(v=>({...v,members:v.members.filter(e)})).filter(v=>v.members.length);a=n(a),s=n(s),c=c.filter(e),f="all"}const y=!i||p&&o.wardrobeSearchFolding;if(f==="fav"){const k=ct(t.filter(e=>e.meta.favorite&&dt(e,i)),d);return k.length?`<div class="st-pw-flat-list-body">${k.map(e=>w(e)).join("")}</div>`:'<div class="st-pw-empty-state">暂无收藏的 User</div>'}if(f==="global"){const k=ct(t.filter(e=>!e.isLukerCharacterOnly&&dt(e,i)),d);return k.length?`<div class="st-pw-flat-list-body">${k.map(e=>w(e)).join("")}</div>`:'<div class="st-pw-empty-state">无匹配的全局人设</div>'}if(f==="dedicated"){const k=ct(t.filter(e=>e.isLukerCharacterOnly&&dt(e,i)),d);return k.length?`<div class="st-pw-flat-list-body">${k.map(e=>w(e)).join("")}</div>`:'<div class="st-pw-empty-state">无匹配的卡内专属人设</div>'}if(f==="chatted"){const k=ct(t.filter(e=>{const n=Tt(e.avatarId);return(n.chatCount>0||n.durationMs>0)&&dt(e,i)}),d);return k.length?`<div class="st-pw-flat-list-body">${k.map(e=>w(e)).join("")}</div>`:'<div class="st-pw-empty-state">暂无有聊天记录的 User，可在左侧列表工具点「扫描统计」回溯</div>'}const u=[],x=new Map;for(const k of a)if(!k.isCurrentChar&&k.members.length===1){const e=k.members[0].avatarId;x.set(e,(x.get(e)||0)+1)}const $=new Map,A=(k,{isNested:e=!1}={})=>{const n=o.batchAssignTarget?.type==="character"&&o.batchAssignTarget?.name.toLowerCase()===k.name.toLowerCase(),l=ct(k.members.filter(E=>dt(E,i)),d);if(i&&l.length===0)return"";const v=y&&o.collapsedSections.has(k.id);return`
      <div class="st-pw-folder-section ${e?"st-pw-subfolder-section":""}" data-section-id="${m(k.id)}">
        <div class="st-pw-folder-header">
          <div class="st-pw-folder-title-wrap st-pw-folder-toggle" data-section-id="${m(k.id)}">
            <i class="fa-solid fa-chevron-${v?"right":"down"} st-pw-folder-arrow"></i>
            ${k.avatarUrl?`<img class="st-pw-folder-char-avatar" src="${m(k.avatarUrl)}" loading="lazy" decoding="async" alt="" onerror="this.style.display='none'" />`:'<i class="fa-solid fa-user-tag st-pw-folder-icon"></i>'}
            <span class="st-pw-folder-name" title="${m(k.name)}">${C(k.name)}</span>
            <span class="st-pw-folder-count">${k.members.length}</span>
            ${k.isCurrentChar?'<span data-stn-part="badge" class="st-pw-tiny-tag">当前角色</span>':""}
          </div>
          <div class="st-pw-folder-actions">
            ${o.multiSelectMode&&!v&&l.length>0?'<button type="button" class="st-pw-link-btn st-pw-multi-select-section" title="全选或取消本组所有可见人设">全选本组</button>':""}
            <button type="button" class="st-pw-icon-btn st-pw-open-batch-char" data-char-name="${m(k.name)}" title="勾选/管理绑定到此角色下的多个 User">
              <i class="fa-solid fa-user-plus"></i>
            </button>
          </div>
        </div>
        ${n?ia("character",k.name,t):""}
        ${v?"":`<div class="st-pw-folder-body">${l.length?l.map(E=>w(E)).join(""):'<div class="st-pw-muted-hint">无匹配项</div>'}</div>`}
      </div>
    `},q=[],L=new Set;let P=0;for(const k of a){if(f!=="all"&&f!==k.id)continue;if(f===k.id||k.isCurrentChar){const n=A(k,{isNested:!1});n&&u.push(n);continue}if(!(o.batchAssignTarget?.type==="character"&&o.batchAssignTarget?.name.toLowerCase()===k.name.toLowerCase())&&k.members.length===1&&(x.get(k.members[0].avatarId)||0)>=3){const n=k.members[0];$.set(n.avatarId,n);continue}const e=A(k,{isNested:!0});if(e){q.push(e),P++;for(const n of k.members)L.add(n.avatarId)}}if(f==="all"&&$.size>0){const k=ct([...$.values()].filter(e=>K(e.meta).length===0&&dt(e,i)),d);if(k.length>0){const e=y&&o.collapsedSections.has("multi_char_general");for(const n of k)L.add(n.avatarId);P++,q.push(`
        <div class="st-pw-folder-section st-pw-subfolder-section" data-section-id="multi_char_general">
          <div class="st-pw-folder-header">
            <div class="st-pw-folder-title-wrap st-pw-folder-toggle" data-section-id="multi_char_general">
              <i class="fa-solid fa-chevron-${e?"right":"down"} st-pw-folder-arrow"></i>
              <i class="fa-solid fa-users-gear st-pw-folder-icon"></i>
              <span class="st-pw-folder-name">多角色通用绑定</span>
              <span class="st-pw-folder-count">${k.length}</span>
            </div>
            ${o.multiSelectMode&&!e&&k.length>0?'<div class="st-pw-folder-actions"><button type="button" class="st-pw-link-btn st-pw-multi-select-section">全选本组</button></div>':""}
          </div>
          ${e?"":`<div class="st-pw-folder-body">${k.map(n=>w(n)).join("")}</div>`}
        </div>
      `)}}if(f==="all"&&q.length>0){const k=y&&o.collapsedSections.has("other_chars_archive");u.push(`
      <div class="st-pw-folder-section st-pw-parent-folder-section st-pw-char-archive-section" data-section-id="other_chars_archive">
        <div class="st-pw-folder-header">
          <div class="st-pw-folder-title-wrap st-pw-folder-toggle" data-section-id="other_chars_archive">
            <i class="fa-solid fa-chevron-${k?"right":"down"} st-pw-folder-arrow"></i>
            <i class="fa-solid fa-masks-theater st-pw-folder-icon"></i>
            <span class="st-pw-folder-name">其他角色绑定</span>
            <span class="st-pw-folder-count">${L.size}</span>
            <span data-stn-part="badge" class="st-pw-tiny-tag">${P}组</span>
          </div>
        </div>
        ${k?"":`<div class="st-pw-subfolders-wrap">${q.join("")}</div>`}
      </div>
    `)}const S=(k,{displayTitle:e=k.name,isSubfolder:n=!1,idx:l=0,total:v=1,allowReorder:E=!1}={})=>{const T=ct(k.members.filter(J=>dt(J,i)),d);if(i&&T.length===0)return"";const N=y&&o.collapsedSections.has(k.id),U=o.batchAssignTarget?.type==="group"&&o.batchAssignTarget?.name===k.name;return`
      <div class="st-pw-folder-section ${n?"st-pw-subfolder-section":""}" data-section-id="${m(k.id)}">
        <div class="st-pw-folder-header">
          <div class="st-pw-folder-title-wrap st-pw-folder-toggle" data-section-id="${m(k.id)}">
            <i class="fa-solid fa-chevron-${N?"right":"down"} st-pw-folder-arrow"></i>
            <i class="fa-${k.isSameNameGroup?"solid fa-user-group":n?"solid fa-folder-tree":"regular fa-folder"} st-pw-folder-icon"></i>
            <span class="st-pw-folder-name" title="${m(e)}">${C(e)}</span>
            <span class="st-pw-folder-count">${k.members.length}</span>
            ${k.isSameNameGroup?'<span data-stn-part="badge" class="st-pw-tiny-tag st-pw-samename-tag" title="同名 User 自动聚合分组">同名</span>':""}
          </div>
          <div class="st-pw-folder-actions">
            ${o.multiSelectMode&&!N&&T.length>0?'<button type="button" class="st-pw-link-btn st-pw-multi-select-section" title="全选或取消本组所有可见人设">全选本组</button>':""}
            ${p&&!o.multiSelectMode&&!N?'<button data-stn-intent="refresh" type="button" class="st-pw-sync-cloud-avatars-btn st-pw-folder-refresh" style="display:var(--st-pw-folder-refresh,none)" title="同步刷新图床或云端头像缓存"><i class="fa-solid fa-rotate" aria-hidden="true"></i>刷新头像</button>':""}
            ${p&&o.multiSelectMode?"":p?Pt("分组操作："+e,`
                <button data-stn-intent="export" type="button" data-pw-share-group="${m(k.name)}" data-operation="export" data-parent="false"><i aria-hidden="true" class="fa-solid fa-file-export"></i><span>导出本组</span></button>
                <button data-stn-intent="import" type="button" data-pw-share-group="${m(k.name)}" data-operation="import" data-parent="false"><i aria-hidden="true" class="fa-solid fa-file-import"></i><span>导入到本组</span></button>
              <button type="button" class="st-pw-open-reorder" data-order-parent="${m(n?V(k.name).parent:"")}"><i aria-hidden="true" class="fa-solid fa-arrows-up-down"></i><span>调整分组顺序</span></button>
              <button type="button" class="st-pw-move-group-btn" data-group-name="${m(k.name)}" data-move-dir="top"><i aria-hidden="true" class="fa-solid fa-angles-up"></i><span>置顶此分组</span></button>
              <button data-stn-intent="add" type="button" class="st-pw-open-batch-group" data-group-name="${m(k.name)}"><i aria-hidden="true" class="fa-solid fa-user-plus"></i><span>添加成员</span></button>
              <button data-stn-intent="rename" type="button" class="st-pw-rename-group-btn" data-group-name="${m(k.name)}"><i aria-hidden="true" class="fa-solid fa-pen"></i><span>重命名</span></button>
              <button data-stn-intent="delete" type="button" class="st-pw-delete-group-btn st-pw-danger" data-group-name="${m(k.name)}"><i aria-hidden="true" class="fa-solid fa-trash-can"></i><span>删除分组</span></button>`):`
            ${E&&l>1?`<button type="button" class="st-pw-icon-btn st-pw-move-group-btn" data-group-name="${m(k.name)}" data-move-dir="top" title="置顶此分组"><i class="fa-solid fa-angles-up"></i></button>`:""}
            ${E&&l>0?`<button data-stn-intent="move" data-stn-part="icon" type="button" class="st-pw-icon-btn st-pw-move-group-btn" data-group-name="${m(k.name)}" data-move-dir="up" title="上移分组"><i class="fa-solid fa-arrow-up"></i></button>`:""}
            ${E&&l<v-1?`<button data-stn-intent="move" data-stn-part="icon" type="button" class="st-pw-icon-btn st-pw-move-group-btn" data-group-name="${m(k.name)}" data-move-dir="down" title="下移分组"><i class="fa-solid fa-arrow-down"></i></button>`:""}
            <button type="button" class="st-pw-icon-btn st-pw-open-batch-group" data-group-name="${m(k.name)}" title="编辑分组（可设上级大类、改名、批量增减组员）">
              <i class="fa-solid fa-user-plus"></i>
            </button>
            <button type="button" class="st-pw-icon-btn st-pw-rename-group-btn" data-group-name="${m(k.name)}" title="编辑分组名称与所属上级大类">
              <i class="fa-solid fa-pen"></i>
            </button>
            <button data-stn-intent="delete" data-stn-part="icon" type="button" class="st-pw-icon-btn st-pw-delete-group-btn" data-group-name="${m(k.name)}" title="删除分组">
              <i class="fa-solid fa-trash-can"></i>
            </button>`}
          </div>
        </div>
        ${U?ia("group",k.name,t):""}
        ${N?"":`<div class="st-pw-folder-body">${T.length?T.map(J=>w(J,{currentGroupName:k.name})).join(""):`<div class="st-pw-muted-hint">组内暂无 User，${p?"在分组菜单里添加成员":"点右上角小人图标可批量勾选加入"}</div>`}</div>`}
      </div>
    `};if(f.startsWith("group:")){const k=s.find(e=>e.id===f);if(k){const e=S(k,{displayTitle:k.name,isSubfolder:!1,allowReorder:!1});e&&u.push(e)}}else if(f==="all"||f.startsWith("gparent:")){const k=zt(s),e=f==="all"&&k.length>1;for(let n=0;n<k.length;n++){const l=k[n];if(f.startsWith("gparent:")&&f!==l.sectionId)continue;if(l.kind==="leaf"){const U=S(l.group,{displayTitle:l.group.name,isSubfolder:!1,idx:n,total:k.length,allowReorder:e});U&&u.push(U);continue}const v=l.directGroup?ct(l.directGroup.members.filter(U=>dt(U,i)),d):[],E=[],T=l.children.length>1;for(let U=0;U<l.children.length;U++){const J=l.children[U],z=S(J.group,{displayTitle:J.childName,isSubfolder:!0,idx:U,total:l.children.length,allowReorder:T});z&&E.push(z)}if(i&&v.length===0&&E.length===0)continue;const N=y&&(p||f!==l.sectionId)&&o.collapsedSections.has(l.sectionId);u.push(`
        <div class="st-pw-folder-section st-pw-parent-folder-section" data-section-id="${m(l.sectionId)}">
          <div class="st-pw-folder-header st-pw-parent-folder-header">
            <div class="st-pw-folder-title-wrap st-pw-folder-toggle" data-section-id="${m(l.sectionId)}">
              <i class="fa-solid fa-chevron-${N?"right":"down"} st-pw-folder-arrow"></i>
              <i class="fa-solid fa-folder${N?"":"-open"} st-pw-folder-icon"></i>
              <span class="st-pw-folder-name">${C(l.parentName)}</span>
              <span class="st-pw-folder-count">${l.uniqueCount}</span>
              <span data-stn-part="badge" class="st-pw-tiny-tag">${l.children.length}子组</span>
            </div>
            <div class="st-pw-folder-actions">
              ${p&&o.multiSelectMode?"":p?Pt("分组操作："+l.parentName,`
                <button data-stn-intent="export" type="button" data-pw-share-group="${m(l.parentName)}" data-operation="export" data-parent="true"><i aria-hidden="true" class="fa-solid fa-file-export"></i><span>导出本组</span></button>
                <button type="button" class="st-pw-open-reorder"><i aria-hidden="true" class="fa-solid fa-arrows-up-down"></i><span>调整分组顺序</span></button>
                <button type="button" class="st-pw-open-reorder" data-order-parent="${m(l.parentName)}"><i aria-hidden="true" class="fa-solid fa-list-ol"></i><span>调整子组顺序</span></button>
                <button type="button" class="st-pw-move-parent-group-btn" data-parent-name="${m(l.parentName)}" data-move-dir="top"><i aria-hidden="true" class="fa-solid fa-angles-up"></i><span>置顶此大类</span></button>
                <button data-stn-intent="create" type="button" class="st-pw-add-subgroup-btn" data-parent-name="${m(l.parentName)}"><i aria-hidden="true" class="fa-solid fa-folder-plus"></i><span>新建子组</span></button>
                <button type="button" class="st-pw-rename-parent-group-btn" data-parent-name="${m(l.parentName)}"><i aria-hidden="true" class="fa-solid fa-pen"></i><span>编辑大类</span></button>
                <button data-stn-intent="delete" data-stn-part="icon" type="button" class="st-pw-delete-parent-group-btn st-pw-danger" data-parent-name="${m(l.parentName)}"><i aria-hidden="true" class="fa-solid fa-trash-can"></i><span>删除大类</span></button>`):`
              ${e&&n>1?`<button type="button" class="st-pw-icon-btn st-pw-move-parent-group-btn" data-parent-name="${m(l.parentName)}" data-move-dir="top" title="置顶此大类"><i class="fa-solid fa-angles-up"></i></button>`:""}
              ${e&&n>0?`<button data-stn-intent="move" data-stn-part="icon" type="button" class="st-pw-icon-btn st-pw-move-parent-group-btn" data-parent-name="${m(l.parentName)}" data-move-dir="up" title="上移大类"><i class="fa-solid fa-arrow-up"></i></button>`:""}
              ${e&&n<k.length-1?`<button data-stn-intent="move" data-stn-part="icon" type="button" class="st-pw-icon-btn st-pw-move-parent-group-btn" data-parent-name="${m(l.parentName)}" data-move-dir="down" title="下移大类"><i class="fa-solid fa-arrow-down"></i></button>`:""}
              <button data-stn-intent="create" data-stn-part="icon" type="button" class="st-pw-icon-btn st-pw-add-subgroup-btn" data-parent-name="${m(l.parentName)}" title="在「${m(l.parentName)}」下新建子分组">
                <i class="fa-solid fa-folder-plus"></i>
              </button>
              <button type="button" class="st-pw-icon-btn st-pw-rename-parent-group-btn" data-parent-name="${m(l.parentName)}" title="编辑大类「${m(l.parentName)}」（改名 / 批量勾选已有分组并入或移出）">
                <i class="fa-solid fa-pen"></i>
              </button>
              <button data-stn-intent="delete" data-stn-part="icon" type="button" class="st-pw-icon-btn st-pw-delete-parent-group-btn" data-parent-name="${m(l.parentName)}" title="删除大类「${m(l.parentName)}」及其子分组">
                <i class="fa-solid fa-trash-can"></i>
              </button>`}
            </div>
          </div>
          ${N?"":`
                ${v.length>0?`<div class="st-pw-folder-body">${v.map(U=>w(U,{currentGroupName:l.parentName})).join("")}</div>`:""}
                <div class="st-pw-subfolders-wrap">${E.join("")}</div>
              `}
        </div>
      `)}}if(f==="all"||f==="ungrouped"){const k=ct(c.filter(e=>dt(e,i)),d);if(a.length===0&&s.length===0)return k.length?`<div class="st-pw-flat-list-body">${k.map(e=>w(e)).join("")}</div>`:'<div class="st-pw-empty-state">无匹配人设</div>';if(k.length>0||f==="ungrouped"){const e=o.collapsedSections.has("ungrouped");u.push(`
        <div class="st-pw-folder-section" data-section-id="ungrouped">
          <div class="st-pw-folder-header">
            <div class="st-pw-folder-title-wrap st-pw-folder-toggle" data-section-id="ungrouped">
              <i class="fa-solid fa-chevron-${e?"right":"down"} st-pw-folder-arrow"></i>
              <span class="st-pw-folder-name st-pw-muted">未分组</span>
              <span class="st-pw-folder-count">${k.length}</span>
            </div>
            ${o.multiSelectMode&&!e&&k.length>0?'<div class="st-pw-folder-actions"><button type="button" class="st-pw-link-btn st-pw-multi-select-section" title="一键全选未分组人设">全选本组</button></div>':""}
          </div>
          ${e?"":`<div class="st-pw-folder-body">${k.map(n=>w(n)).join("")}</div>`}
        </div>
      `)}}return u.length?u.join(""):'<div class="st-pw-empty-state">无匹配人设</div>'}async function ua(){try{const t=at(),r=typeof t.getRequestHeaders=="function"?t.getRequestHeaders():{},a=await fetch("/api/extensions/discover",{method:"GET",headers:r});if(!a.ok)return{found:!1,isGlobal:!1};const s=await a.json();if(!Array.isArray(s))return{found:!1,isGlobal:!1};const c=s.find(i=>i?.name===Be||String(i?.name||"").endsWith(`/${lt}`));return{found:!!c,isGlobal:c?.type==="global"}}catch{return{found:!1,isGlobal:!1}}}async function Ls({manual:t=!1}={}){if(o.isCheckingUpdate||o.isUpdatingExtension)return!1;if(!t){if(!G().autoCheckUpdate)return!1;try{globalThis.sessionStorage?.getItem(Gt)==="1"&&(o.updateAvailable=!0,O(),W());const s=Number(globalThis.sessionStorage?.getItem(fe)||0);if(s>0&&Date.now()-s<Ja)return o.updateAvailable}catch{}}o.isCheckingUpdate=!0,t&&(O(),W());const r=typeof AbortController<"u"?new AbortController:null,a=r?setTimeout(()=>r.abort(),12e3):null;try{const s=await ua();o.updateScopeGlobal=s.isGlobal;const c=at(),i=typeof c.getRequestHeaders=="function"?c.getRequestHeaders():{"Content-Type":"application/json"},p=await fetch("/api/extensions/version",{method:"POST",headers:i,body:JSON.stringify({extensionName:lt,global:s.isGlobal}),...r?{signal:r.signal}:{}});if(!p.ok)return t&&globalThis.toastr?.warning?.("无法连接更新检查接口，请确认酒馆网络通畅或在扩展管理中查看"),!1;const d=await p.json();try{globalThis.sessionStorage?.setItem(fe,String(Date.now()))}catch{}if(!d?.remoteUrl){o.updateAvailable=!1;try{globalThis.sessionStorage?.removeItem(Gt)}catch{}return t&&globalThis.toastr?.info?.("当前为本地文件夹拷贝安装（未绑定 Git 仓库），如需在线一键更新建议通过仓库链接安装"),!1}if(d.isUpToDate===!1){o.updateAvailable=!0,t&&(o.updateDismissedThisSession=!1);try{globalThis.sessionStorage?.setItem(Gt,"1")}catch{}return(t||!o.hasShownAutoUpdateToast)&&(o.hasShownAutoUpdateToast=!0,globalThis.toastr?.info?.("检测到新版本可更新！打开人设栏点顶部「一键更新」即可直接升级。","User 人设管理 · 发现新版本 ✨",{timeOut:8500,onclick:()=>{Me()}})),!0}o.updateAvailable=!1;try{globalThis.sessionStorage?.removeItem(Gt)}catch{}if(t){const g=d.currentCommitHash?` · ${String(d.currentCommitHash).slice(0,7)}`:"";globalThis.toastr?.success?.(`当前已是最新版本 (v${Qa}${g})`)}return!1}catch{return t&&globalThis.toastr?.warning?.("检查更新超时，请稍后再试或前往扩展管理手动更新"),!1}finally{a&&clearTimeout(a),o.isCheckingUpdate=!1,O(),W()}}async function xs(){if(o.isUpdatingExtension)return!1;o.isUpdatingExtension=!0,O(),W();try{const t=await ua(),r=at(),a=typeof r.getRequestHeaders=="function"?r.getRequestHeaders():{"Content-Type":"application/json"},s=await fetch("/api/extensions/update",{method:"POST",headers:a,body:JSON.stringify({extensionName:lt,global:t.isGlobal})});if(!s.ok){const c=await s.text().catch(()=>"");return globalThis.toastr?.error?.(`自动更新未完成：${c||s.statusText}（可前往酒馆扩展管理中手动更新）`),!1}o.updateAvailable=!1,o.updateDismissedThisSession=!1;try{globalThis.sessionStorage?.removeItem(Gt),globalThis.sessionStorage?.setItem(fe,String(Date.now()))}catch{}return await Promise.all(["index.js","style.css","manifest.json"].map(c=>fetch(`/scripts/extensions/${Be}/${c}`,{cache:"reload"}).catch(()=>{}))),o.isUpdatingExtension=!1,O(),W(),await ot("更新已完成 ✨","User 人设管理已拉取最新版本并刷新缓存！现在立即重新加载页面使新功能生效吗？")?(j(),location.reload()):globalThis.toastr?.success?.("更新已完成，下次刷新页面后生效"),!0}catch(t){return globalThis.toastr?.error?.(`更新失败：${t?.message||t}`),!1}finally{o.isUpdatingExtension&&(o.isUpdatingExtension=!1,O(),W())}}async function qs(t,r={}){if(await ue({backgroundHooks:!1}),!t.isConnected)return;ma(),o.inlineOptions=r;const{initialAvatarId:a}=r;o.wardrobeDetailPage=!!a,a&&(o.savedModalDetailScrollTop=0,o.multiSelectMode=!1,o.multiSelectedIds.clear(),o.wardrobeDrafts.clear()),o.wardrobeReorderParent=null,o.wardrobeListScrollers=[],o.wardrobeExpandedBlocks=new Set;const s=X(),c=yt();a?o.selectedAvatarId=a:(!o.selectedAvatarId||!s.some(p=>p.avatarId===o.selectedAvatarId))&&(o.selectedAvatarId=c||s[0]?.avatarId||null);let i=document.querySelector("#stm_pw_wardrobe_modal");i||(i=document.createElement("div"),i.id="stm_pw_wardrobe_modal"),i.dataset.stnPart="overlay",i.className="st-pw-modal-backdrop stm-embedded-wardrobe",i.parentElement!==t&&(t.innerHTML="",t.appendChild(i)),It(i),Dt(i),i.classList.remove("st-pw-hidden"),O(),wt({force:!0,snapshot:s})}function Is(){for(const t of o.wardrobeDrafts.values())if(t.desc!==t.saved.desc||t.note!==t.saved.note)return!0;return!1}function Cs(){o.editorResizeObserver?.disconnect(),o.editorResizeObserver=null,o.inlineOptions=null,o.wardrobeListScrollers=[],o.wardrobeDrafts.clear();const t=document.querySelector("#stm_pw_wardrobe_modal");t&&t.classList.contains("stm-embedded-wardrobe")&&(t.wardrobePopoverCleanup?.(),t.wardrobeCharacterPickerCleanup?.(),t.classList.add("st-pw-hidden"),t.remove())}async function Ts(t=null){await ue({backgroundHooks:!1}),o.inlineOptions=null;const r=document.querySelector("#stm_pw_wardrobe_modal");r&&r.classList.contains("stm-embedded-wardrobe")&&(r.classList.remove("stm-embedded-wardrobe"),document.body.appendChild(r)),na(t)}o.renderWorkbench=wt;export{Se as clonePersonaVariant,ue as ensureBundledWardrobeInitialized,re as exportPersonaSharePack,Is as hasInlineWardrobeDraft,aa as importPersonaSharePackData,qs as mountInlineWardrobe,La as onActivate,xa as onClean,qa as onDisable,Ts as openStandaloneWardrobeModal,Ia as runBundledWardrobeInterceptor,Cs as unmountInlineWardrobe};
