// Keep the desktop workspace on fine-pointer computers. A wide touch tablet
// uses the same tools in both orientations when the paper template is active.
export const PAPER_MEDIA = '(max-width: 1000px), (max-width: 1440px) and (pointer: coarse)';
const STANDARD_MEDIA = '(max-width: 1000px)';
export function compactViewport() {
  if (typeof window === 'undefined') return false;
  const paper = typeof document !== 'undefined' && document.documentElement?.dataset?.stnTemplate === 'paper';
  return window.matchMedia?.(paper ? PAPER_MEDIA : STANDARD_MEDIA).matches ?? (window.innerWidth || 1280) <= 1000;
}

/** Watch the active breakpoint only. Rebind once when the template changes. */
export function watchCompactViewport(change: () => void) {
  let query: MediaQueryList | undefined;
  function bind() {
    query?.removeEventListener?.('change', change);
    query = window.matchMedia?.(document.documentElement.dataset.stnTemplate === 'paper' ? PAPER_MEDIA : STANDARD_MEDIA);
    query?.addEventListener?.('change', change);
  }
  const onTemplate = () => { bind(); change(); };
  bind();
  document.addEventListener('stn-template-change', onTemplate);
  return () => {
    query?.removeEventListener?.('change', change);
    document.removeEventListener('stn-template-change', onTemplate);
  };
}
