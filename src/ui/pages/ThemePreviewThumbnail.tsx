import { createPortal } from 'preact/compat';
import type { ComponentChildren } from 'preact';
import { useEffect, useLayoutEffect, useRef, useState } from 'preact/hooks';
import './ThemePreviewImage.css';
import type { StTheme } from '../../look/look';
import { themeModsMap } from '../../tools/studio/themeStudio';
import { manualThumbPath, observeThumb, thumbOwner, sharpThemePreview, zoomReconciler } from '../../tools/themePreviewThumb';

interface Props { theme: StTheme; fallback?: ComponentChildren; manual?: string }
export function ThemePreviewThumbnail({theme, fallback, manual}: Props) {
  const ref = useRef<HTMLSpanElement>(null);
  const owner = thumbOwner(), mods = themeModsMap.value[theme.name]?.palette;
  const [image, setImage] = useState<{src:string; theme:StTheme; owner:string; mods:unknown; manual?:string; partial?:boolean; online?:boolean}>();
  useEffect(() => {
    const node = ref.current;
    if (!owner || !node || typeof IntersectionObserver === 'undefined') return;
    let disposed = false;
    let stop: (() => void) | undefined, url = '';
    const release = () => { if (url) URL.revokeObjectURL(url); url = ''; };
    const show = (blob?: Blob, partial?:boolean, online?:boolean) => {
      if (disposed || owner !== thumbOwner()) return;
      release();
      if (blob) url = URL.createObjectURL(blob);
      setImage(url ? {src:url, theme, owner, mods, manual, partial, online} : undefined);
    };
    const observer = new IntersectionObserver(([entry]) => {
      if (disposed || !entry?.isIntersecting || stop) return;
      observer.disconnect();
      if (!manual) {
        stop = observeThumb(theme, owner, show);
        return;
      }
      const path = manualThumbPath(manual);
      if (!path || owner !== thumbOwner()) return;
      const controller = new AbortController();
      stop = () => controller.abort();
      // Never follow a redirect or hand an untrusted image URL to the browser.
      void fetch(path, { mode:'same-origin', credentials:'same-origin', redirect:'error', signal:controller.signal })
        .then(async res => {
          if (!res.ok || Number(res.headers.get('content-length')) > 8 * 1024 * 1024) return;
          const blob = await res.blob();
          if (blob.size <= 8 * 1024 * 1024 && /^image\/(png|jpeg|gif|webp)$/.test(blob.type)) show(blob);
        }).catch(() => { /* Keep swatches if a manual image is unavailable. */ });
    });
    observer.observe(node);
    return () => { disposed = true; observer.disconnect(); stop?.(); release(); };
  }, [theme, owner, mods, manual]);
  const src = image && image.owner === owner && image.theme === theme && image.mods === mods && image.manual === manual ? image.src : '';
  return <span ref={ref} style={{ display:'inline-flex', flexShrink:0 }}>
    {src ? <PreviewImage theme={theme} manual={!!manual} src={src} partial={image?.partial} online={image?.online}>
      <img alt={manual ? '主题预览图' : '主题预览缩略图'} src={src} width={manual ? 39 : 30} height={manual ? 48 : 72} loading="lazy"
        style={{ width:manual ? 39 : 30, height:manual ? 48 : 72, objectFit:manual ? 'cover' : 'contain', borderRadius:6 }} onError={() => setImage(undefined)} />
    </PreviewImage> : fallback}
  </span>;
}

// NavRow is itself a button. Handle only the thumbnail, not the title or Apply.
// Reuse its existing local object URL, whose lifetime belongs to the row.
function PreviewImage({ theme, manual, src, partial, online, children }: { theme:StTheme; manual:boolean; src:string; partial?:boolean; online?:boolean; children:ComponentChildren }) {
  const name=theme.name;
  const [open, setOpen] = useState(false);
  const dialog = useRef<HTMLDialogElement>(null);
  useLayoutEffect(() => {
    if (!open || !dialog.current) return;
    const node = dialog.current;
    node.showModal();
    return () => { if (node.open) node.close(); };
  }, [open]);

  const [detail,setDetail]=useState<{url?:string; html?:string; message?:string}>();
  useLayoutEffect(()=>{
    if (!open || manual) return;
    const controller=new AbortController();
    const signal=controller.signal;
    let url='';
    const fallback=()=>setDetail({message:'高清图暂不可用，正在显示缩略图'});
    const timer=setTimeout(()=>{ controller.abort(); fallback(); },24000);
    setDetail({message:'正在加载…'});
    const repair=zoomReconciler(theme,signal);
    void sharpThemePreview(theme,signal,!!partial,!!online).then(async result=>{
      if (signal.aborted) return;
      if (!result) { fallback(); return; }
      if ('html' in result) {
        setDetail({html:result.html});
        return;
      }
      url=URL.createObjectURL(result.image);
      const img=new Image();
      img.src=url;
      await img.decode();
      if (!signal.aborted) {
        setDetail({url});
        void repair(result).catch(()=>{});
      }
    }).catch(()=>{if (!signal.aborted) fallback();}).finally(()=>clearTimeout(timer));
    return ()=>{
      clearTimeout(timer);
      controller.abort();
      setDetail(undefined);
      if (url) URL.revokeObjectURL(url);
    };
  // A repaired list image must not tear down the open zoom and request it again.
  },[open,manual,theme]);

  return <>
    <span class="stm-thumb-zoom" role="button" tabIndex={0} aria-haspopup="dialog" aria-label={`放大查看：${name}` } title="放大查看"
      onClick={e => { e.stopPropagation(); setOpen(true); }}
      onKeyDown={e => {
        if (e.key !== 'Enter' && e.key !== ' ') return;
        e.preventDefault(); e.stopPropagation();
        if (!e.repeat) setOpen(true);
      }}>
      {children}
    </span>
    {open && createPortal(
      <dialog data-stn-part="viewer" ref={dialog} data-stn-theme-preview="image" aria-label={`${name}的预览图`}
        onCancel={e => { e.preventDefault(); setOpen(false); }}
        onClick={e => { e.stopPropagation(); setOpen(false); }}>
        {!manual && detail?.html ? <OnlinePreview html={detail.html}/> :
        <img src={(!manual && detail?.url) || src} alt={`${name}的预览图`} draggable={false} />}
        {!manual && detail?.message && <span role="status">{detail.message}</span>}
        <button type="button" aria-label="关闭预览图" autoFocus>
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18" /></svg>
        </button>
      </dialog>, document.body)}
  </>;
}

// Set isolation before navigation. Never put the sample into the host DOM.
function OnlinePreview({html}:{html:string}) {
  const frame=useRef<HTMLIFrameElement>(null);
  useLayoutEffect(()=>{
    const node=frame.current as HTMLIFrameElement & {credentialless?:boolean};
    if (!node || !('credentialless' in node)) return;
    node.credentialless=true;
    node.srcdoc=html;
    return ()=>node.removeAttribute('srcdoc');
  },[html]);
  return <iframe ref={frame} sandbox="" referrerPolicy="no-referrer" title="主题预览"/>;
}
