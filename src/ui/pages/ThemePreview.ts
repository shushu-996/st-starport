import {previewCssLimit} from './ThemePreviewCss';
import {inlineOrnaments} from './nativePreview/ornaments';
import {loadPreviewAssets} from './nativePreview/assets';
import type {StTheme} from '../../look/look';
import {isTrtHost} from '../../tools/trtThemeBatch';
import {cacheThemePreview} from '../../tools/themePreviewThumb';
import {previewStyle, type PreviewPalette} from './ThemePreviewStyle';
import {hasLens, lensPalette, nativeDocument} from './nativePreview';

const heads = ['聊天','预设','角色选择'];
export function openThemePreview(theme:StTheme, mods:Partial<PreviewPalette>|undefined, onClose:()=>void, displayedHosts:readonly string[]) {
  const trt = isTrtHost();
  const controller = new AbortController();
  // One bounded load per open, shared by tab switches. Never called by the
  // list or batch thumbnails. Only local resources survive into srcdoc.
  async function prepare() {
    const source=typeof theme.custom_css==='string' ? theme.custom_css.slice(0,previewCssLimit) : '';
    try {
      const assets=await loadPreviewAssets(source,controller.signal,displayedHosts);
      if (controller.signal.aborted) return;
      const art=await inlineOrnaments(assets.css,controller.signal);
      if (controller.signal.aborted) return;
      const style=previewStyle({...theme,custom_css:art.css},mods);
      return {...style, custom:!!source.trim() || style.custom, css:art.styles+assets.fonts+style.css,
        partial:!!(assets.skipped || art.skipped), remote:assets.loaded>0};
    } catch {
      if (!controller.signal.aborted) return {...previewStyle(theme,mods),partial:true,remote:false};
    }
  }
  let pending:ReturnType<typeof prepare>|undefined;
  const dialog = document.createElement('dialog');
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
    section>p{flex:1;display:grid;place-items:center;text-align:center;margin:0 14px}footer{padding:7px 10px calc(7px + env(safe-area-inset-bottom));text-align:center;font-size:12px;color:var(--quiet,#c1d2e4)}
  </style><section><header><button type="button" aria-label="返回主题详情">‹ 返回</button><b></b><span>仅预览</span></header><nav aria-label="预览场景"></nav><p role="status"></p><footer></footer></section>`;
  const section=root.querySelector('section')!, footer=root.querySelector('footer')!, nav=root.querySelector('nav')!;
  // The native sample may include low-contrast / transparent colors. Keep navigation
  // independent of it, inheriting the user's active StarPort palette when available.
  const active = getComputedStyle(document.documentElement);
  for (const [token, source] of [['--paper','--stnd-bg2'],['--ink','--stnd-text1'],['--quiet','--stnd-text2'],['--surface','--stnd-bg3'],['--track','--stnd-bg1']]) {
    const value = active.getPropertyValue(source).trim();
    if (value && CSS.supports('color', value)) section.style.setProperty(token, value);
  }
  root.querySelector('b')!.textContent=theme.name+' · 预览';
  const back=root.querySelector('button')!;
  const status=root.querySelector('p')!;
  const lens = hasLens(theme);
  let closed=false, cached=false, revision=0;
  const close=()=>{
    if (closed) return;
    closed=true;
    controller.abort();
    if (dialog.open && dialog.close) dialog.close();
    dialog.remove();
    onClose();
  };
  back.onclick=close;
  dialog.addEventListener('cancel',e=>{e.preventDefault();close()});
  dialog.addEventListener('close',close);
  dialog.addEventListener('keydown',e=>{if(e.key==='Escape'){e.preventDefault();close();}e.stopPropagation()});
  dialog.addEventListener('click',e=>{e.stopPropagation(); if(e.target===dialog)close()});
  async function show(tab:number) {
    const pass = ++revision;
    for (const [i,b] of Array.from(nav.querySelectorAll('button')).entries()) b.setAttribute('aria-pressed',String(i===tab));
    section.querySelector('iframe')?.remove();
    const frame = document.createElement('iframe');
    frame.setAttribute('sandbox','');
    status.style.display='grid';
    status.textContent='正在加载主题素材…';
    frame.referrerPolicy='no-referrer';
    frame.title='酒馆示例 · '+heads[tab];
    footer.textContent='静态示例 · 仅加载主题图片与字体，不切换当前主题';
    if (!('srcdoc' in frame) || !('sandbox' in frame)) {
      status.textContent='当前浏览器不支持隔离预览。';
      return;
    }
    const style=await (pending ??= prepare());
    if (!style || closed || pass!==revision || !dialog.isConnected) return;
    const detail=style.partial?'部分素材未载入':style.remote?'已加载主题素材':'不切换当前主题';
    footer.textContent='静态示例 · '+(lens?'Lens '+lensPalette(theme).label+'配色 · ':'')+detail;
    if (!lens && (!style.hasStyle || (style.custom && !style.cssApplied))) {
      status.textContent=style.custom?'未能载入这套美化的样式。':'未读到可预览的主题数据。';
      return;
    }
    let html: string;
    try { html=await nativeDocument(theme,style.css,tab,trt); }
    catch {
      if (!closed && pass===revision) status.textContent='未能载入酒馆示例，点上方标签重试。';
      return;
    }
    if (closed || pass!==revision || !dialog.isConnected) return;
    frame.onload=()=>{
      if (closed || pass!==revision || !frame.isConnected) return;
      status.style.display='none';
      if (cached || !style.hasStyle) return;
      cached=true;
      requestAnimationFrame(()=>{if (!closed) void cacheThemePreview(theme,style.palette).catch(()=>{});});
    };
    try {
      frame.srcdoc=html;
      section.insertBefore(frame,footer);
    } catch { status.textContent='无法打开隔离预览。'; }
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
