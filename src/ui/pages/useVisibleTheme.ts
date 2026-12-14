import { useEffect, useRef } from 'preact/hooks';
import type { StTheme } from '../../look/look';
import { loadThemeDocument, themeDocument } from '../../look/themeCatalog';

// Wait until scrolling settles before requesting a visible theme's full CSS.
export function useVisibleTheme(row: StTheme) {
  const ref = useRef<HTMLSpanElement>(null);
  const doc = themeDocument(row);
  useEffect(() => {
    if (doc || !row.source || !ref.current) return;
    const load = () => { void loadThemeDocument(row); };
    if (typeof IntersectionObserver === 'undefined') { load(); return; }
    let timer: ReturnType<typeof setTimeout>;
    const observer = new IntersectionObserver(entries => {
      clearTimeout(timer);
      if (entries[entries.length - 1]?.isIntersecting) timer = setTimeout(load, 100);
    });
    observer.observe(ref.current);
    return () => { clearTimeout(timer); observer.disconnect(); };
  }, [row, doc]);
  return { ref, doc };
}
