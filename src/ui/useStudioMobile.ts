import { useEffect, useState } from 'preact/hooks';

export function useStudioMobile() {
  return useMediaLayout('(max-width: 899px)');
}

// Preserve the touch controls (and unsaved drafts) across tablet rotation.
// Deliberately independent of the panel and chat gesture breakpoint.
export function useTouchStudio() {
  return useMediaLayout('(max-width: 899px), (pointer: coarse) and (hover: none)');
}

function useMediaLayout(query: string) {
  const [media] = useState(() => window.matchMedia(query));
  const [mobile, setMobile] = useState(media.matches);
  useEffect(() => {
    const sync = () => setMobile(media.matches);
    media.addEventListener('change', sync);
    return () => media.removeEventListener('change', sync);
  }, [media]);
  return mobile;
}
