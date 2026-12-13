import { createPortal } from 'preact/compat';
import type { ComponentChildren } from 'preact';
import { useEffect, useLayoutEffect, useRef, useState } from 'preact/hooks';
import './ThemePreviewImage.css';
import type { StTheme } from '../../look/look';
import { themeModsMap } from '../../tools/studio/themeStudio';
import { manualThumbPath, observeThumb, thumbOwner } from '../../tools/themePreviewThumb';

interface Props { theme: StTheme; fallback?: ComponentChildren; manual?: string }
export function ThemePreviewThumbnail({theme, fallback, manual}: Props) {
  const ref = useRef<HTMLSpanElement>(null);
  const owner = thumbOwner(), mods = themeModsMap.value[theme.name]?.palette;
  const [image, setImage] = useState<{src:string; theme:StTheme; owner:string; mods:unknown; manual?:string; partial?:boolean}>();
  useEffect(() => {
    const node = ref.current;
    if (!owner || !node || typeof IntersectionObserver === 'undefined') return;
    let disposed = false;
    let stop: (() => void) | undefined, url = '';
    const release = () => { if (url) URL.revokeObjectURL(url); url = ''; };
    const show = (blob?: Blob, partial?:boolean) => {
      if (disposed || owner !== thumbOwner()) return;
      release();
      if (blob) url = URL.createObjectURL(blob);
      setImage(url ? {src:url, theme, owner, mods, manual, partial} : undefined);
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
    {src ? <PreviewImage name={theme.name} src={src} partial={image?.partial}>
      <img alt={manual ? '主题预览图' : '主题预览缩略图'} src={src} width={manual ? 39 : 30} height={manual ? 48 : 72} loading="lazy"
        style={{ width:manual ? 39 : 30, height:manual ? 48 : 72, objectFit:manual ? 'cover' : 'contain', borderRadius:6 }} onError={() => setImage(undefined)} />
    </PreviewImage> : fallback}
  </span>;
}

// NavRow is itself a button. Handle only the thumbnail, not the title or Apply.
// Reuse its existing local object URL, whose lifetime belongs to the row.
function PreviewImage({ name, src, partial, children }: { name:string; src:string; partial?:boolean; children:ComponentChildren }) {
  const [open, setOpen] = useState(false);
  const dialog = useRef<HTMLDialogElement>(null);
  useLayoutEffect(() => {
    if (!open || !dialog.current) return;
    const node = dialog.current;
    node.showModal();
    return () => { if (node.open) node.close(); };
  }, [open]);

  return <>
    <span class="stm-thumb-zoom" role="button" tabIndex={0} aria-haspopup="dialog" aria-label={`放大查看：${name}`}
      onClick={e => { e.stopPropagation(); setOpen(true); }}
      onKeyDown={e => {
        if (e.key !== 'Enter' && e.key !== ' ') return;
        e.preventDefault(); e.stopPropagation();
        if (!e.repeat) setOpen(true);
      }}>
      {children}
    </span>
    {open && createPortal(
      <dialog ref={dialog} data-stn-theme-preview="image" aria-label={`${name}的预览图`}
        onCancel={e => { e.preventDefault(); setOpen(false); }}
        onClick={e => { e.stopPropagation(); setOpen(false); }}>
        <img src={src} alt={`${name}的预览图`} draggable={false} />
        {partial && <span>部分素材未载入</span>}
        <button type="button" aria-label="关闭预览图" autoFocus>
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18" /></svg>
        </button>
      </dialog>, document.body)}
  </>;
}
