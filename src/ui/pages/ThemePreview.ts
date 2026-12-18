import {closeOnChatChange,visiblePortrait} from './nativePreview/chatPortrait';
import {preparePreview} from './nativePreview/prepare';
import type {StTheme} from '../../look/look';
import {isTrtHost} from '../../tools/trtThemeBatch';
import {previewPictures} from './nativePreview/assets';
import {thumbOwner,cacheThemePreview} from '../../tools/themePreviewThumb';
import {previewStyle,previewSurface,type PreviewPalette} from './ThemePreviewStyle';
import {hasLens, nativeDocument} from './nativePreview';

const heads = ['聊天','预设','角色选择'];
export function openThemePreview(theme:StTheme, mods:Partial<PreviewPalette>|undefined, onClose:()=>void, displayedHosts:readonly string[]) {
  const trt = isTrtHost();
  const pictures=previewPictures(thumbOwner());
  const controller = new AbortController();
  let pending:ReturnType<typeof preparePreview>|undefined;
  let local:ReturnType<typeof preparePreview>|undefined;
  let draftTimer:ReturnType<typeof setTimeout>|undefined;
  const dialog = document.createElement('dialog');
  dialog.setAttribute('data-stn-part', 'viewer');
  dialog.dataset.stnThemePreview = '';
  dialog.setAttribute('aria-label','主题预览');
  dialog.style.cssText = 'position:fixed!important;inset:0!important;margin:auto!important;padding:0!important;border:0!important;width:min(100vw,1000px)!important;max-width:100vw!important;height:100dvh!important;max-height:100dvh!important;overflow:hidden!important;z-index:2147483647!important;background:#182535!important;transform:none!important';
  const host=document.createElement('div');
  host.style.cssText='all:initial!important;display:block!important;height:100%!important';
  dialog.append(host);
  const root=host.attachShadow({mode:'open'});
  root.innerHTML=`<style>
    *{box-sizing:border-box}section{display:flex;flex-direction:column;height:100%;background:var(--paper,#182535);color:var(--ink,#f1f5fc);font:14px/1.5 system-ui,sans-serif;padding-top:env(safe-area-inset-top)}
    header{display:grid;grid-template-columns:58px minmax(0,1fr) 58px;align-items:center;padding:5px 12px;gap:5px}
    button{background:none;border:none;font:inherit;color:inherit;cursor:pointer;padding:0;min-height:38px}
    b{overflow:hidden;white-space:nowrap;text-overflow:ellipsis;text-align:center;font-size:16px}
    header button{text-align:left}header span{text-align:right;font-size:12px;color:var(--quiet,#b7c7d8)}nav{display:flex;padding:3px;border-radius:12px;margin:0 12px 10px;background:var(--track,#0003)}
    nav button{flex:1;border-radius:9px;min-height:34px}button[aria-pressed=true]{font-weight:600;background:var(--surface,#40556e)}
    iframe{display:block;border:0;flex:1;width:100%;min-height:0}
    section>p{flex:1;display:grid;place-items:center;text-align:center;margin:0 14px}footer{height:env(safe-area-inset-bottom)}
  </style><section><header><button type="button" aria-label="返回主题详情">‹ 返回</button><b></b><span>仅预览</span></header><nav aria-label="预览场景"></nav><p role="status"></p><footer></footer></section>`;
  const section=root.querySelector('section')!, footer=root.querySelector('footer')!, nav=root.querySelector('nav')!;
  // The preview belongs to the selected theme, not the user's active one.
  function paint(palette:PreviewPalette) {
    const surface=previewSurface(palette);
    for (const [key,value] of Object.entries(surface)) section.style.setProperty('--'+key,value);
    dialog.style.setProperty('background',surface.paper,'important');
  }
  paint(previewStyle({...theme,custom_css:''},mods).palette);
  root.querySelector('b')!.textContent=theme.name+' · 预览';
  const back=root.querySelector('button')!;
  const status=root.querySelector('p')!;
  const lens = hasLens(theme);
  let closed=false, cached=false, revision=0;
  const releaseFrame=()=>{
    const frame=section.querySelector('iframe');
    if (!frame) return;
    frame.onload=null;
    frame.remove();
    frame.removeAttribute('srcdoc');
  };
  const close=()=>{
    if (closed) return;
    closed=true;
    clearTimeout(draftTimer);
    controller.abort();
    releaseFrame();
    if (dialog.open && dialog.close) dialog.close();
    dialog.remove();
    onClose();
  };
  closeOnChatChange(close,controller.signal);
  back.onclick=close;
  dialog.addEventListener('cancel',e=>{e.preventDefault();close()});
  dialog.addEventListener('close',close);
  dialog.addEventListener('keydown',e=>{if(e.key==='Escape'){e.preventDefault();close();}e.stopPropagation()});
  dialog.addEventListener('click',e=>{e.stopPropagation(); if(e.target===dialog)close()});
  async function show(tab:number) {
    clearTimeout(draftTimer);
    const pass = ++revision;
    for (const [i,b] of Array.from(nav.querySelectorAll('button')).entries()) b.setAttribute('aria-pressed',String(i===tab));
    releaseFrame();
    const frame = document.createElement('iframe');
    frame.setAttribute('sandbox','');
    status.style.display='grid';
    status.textContent='正在加载…';
    frame.referrerPolicy='no-referrer';
    frame.title='酒馆示例 · '+heads[tab];
    if (!('srcdoc' in frame) || !('sandbox' in frame)) {
      status.textContent='当前浏览器不支持隔离预览。';
      return;
    }
    // Never leave the screen blank for a slow gallery. Only the final
    // document is eligible for caching. A tab switch or close retires both.
    let finished=false;
    const current=()=>!closed && pass===revision && dialog.isConnected;
    const isolated=frame as HTMLIFrameElement & {credentialless?:boolean};
    if ('credentialless' in frame) isolated.credentialless=true;
    if (displayedHosts.length) draftTimer=setTimeout(async()=>{
      if (finished || !current()) return;
      try {
        const draft=await (local ??= preparePreview(theme,mods,controller.signal,displayedHosts,'draft',pictures));
        if (!draft || finished || !current() || !draft.hasStyle) return;
        const html=await nativeDocument(theme,draft.css,tab,trt);
        if (finished || !current()) return;
        const interim=frame.cloneNode(false) as HTMLIFrameElement;
        interim.srcdoc=html;
        section.insertBefore(interim,footer);
        status.style.display='none';
      } catch { /* Continue with the final document. */ }
    },600);
    const style=await (pending ??= preparePreview(theme,mods,controller.signal,displayedHosts,'viewer',pictures));
    finished=true;
    if (!style || !current()) return;
    clearTimeout(draftTimer);
    paint(style.palette);
    if (!lens && (!style.hasStyle || (style.custom && !style.cssApplied))) {
      releaseFrame();
      status.style.display='grid';
      status.textContent=style.custom?'未能载入这套美化的样式。':'未读到可预览的主题数据。';
      return;
    }
    let html: string;
    try { html=await nativeDocument(theme,style.css,tab,trt,isolated.credentialless ? style.displayImages : [],
      ()=>closed || pass!==revision || !dialog.isConnected ? undefined : visiblePortrait()); }
    catch {
      if (current()) {
        releaseFrame();
        status.style.display='grid';
        status.textContent='未能载入酒馆示例，点上方标签重试。';
      }
      return;
    }
    if (!current()) return;
    releaseFrame();
    try {
      frame.srcdoc=html;
      section.insertBefore(frame,footer);
      status.style.display='none';
      // The static capture only needs the prepared CSS. Waiting for the
      // viewer load event would let one slow decoration prevent all saving.
      if (!cached) {
        cached=true;
        void cacheThemePreview(theme,style.palette,controller.signal,displayedHosts,style).catch(()=>undefined);
      }
    } catch { status.style.display='grid'; status.textContent='无法打开隔离预览。'; }
  }
  heads.forEach((label,i)=>{
    const b=document.createElement('button'); b.type='button'; b.textContent=label;
    b.onclick=()=>show(i);
    nav.append(b);
  });
  document.body.append(dialog);
  try { if (dialog.showModal) dialog.showModal(); else dialog.setAttribute('open',''); show(0); back.focus(); }
  catch (error) { close(); throw error; }
  return close;
}
