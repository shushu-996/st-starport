import type { ComponentChildren } from 'preact';
import { useEffect, useRef, useState } from 'preact/hooks';
import type { StTheme } from '../../look/look';
import { themeModsMap } from '../../tools/studio/themeStudio';
import { manualThumbPath, observeThumb, thumbOwner } from '../../tools/themePreviewThumb';

interface Props { theme: StTheme; fallback?: ComponentChildren; manual?: string }
export function ThemePreviewThumbnail({theme, fallback, manual}: Props) {
  const ref = useRef<HTMLSpanElement>(null);
  const owner = thumbOwner(), mods = themeModsMap.value[theme.name]?.palette;
  const [image, setImage] = useState<{src:string; theme:StTheme; owner:string; mods:unknown; manual?:string}>();
  useEffect(() => {
    const node = ref.current;
    if (!owner || !node || typeof IntersectionObserver === 'undefined') return;
    let disposed = false;
    let stop: (() => void) | undefined, url = '';
    const release = () => { if (url) URL.revokeObjectURL(url); url = ''; };
    const show = (blob?: Blob) => {
      if (disposed || owner !== thumbOwner()) return;
      release();
      if (blob) url = URL.createObjectURL(blob);
      setImage(url ? {src:url, theme, owner, mods, manual} : undefined);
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
    {src ? <span style={{ display:'inline-flex', position:'relative', borderRadius:6, overflow:'hidden' }}>
      <img alt={manual ? '主题预览图' : '样式示意'} src={src} width={manual ? 39 : 46} height={48} loading="lazy"
        style={{ width:manual ? 39 : 46, height:48, objectFit:'cover', borderRadius:6 }} onError={() => setImage(undefined)} />
      {!manual && <span aria-hidden="true" style={{ position:'absolute', inset:'auto 0 0', textAlign:'center',
        background:'rgba(0,0,0,.76)', color:'#fff', font:'500 10px/15px system-ui,sans-serif', whiteSpace:'nowrap', letterSpacing:0 }}>
        样式示意
      </span>}
    </span> : fallback}
  </span>;
}
