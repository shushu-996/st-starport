import { useEffect, useState } from 'preact/hooks';

export function useStudioMobile() {
  const [media] = useState(() => window.matchMedia('(max-width: 899px)'));
  const [mobile, setMobile] = useState(media.matches);
  useEffect(() => {
    const sync = () => setMobile(media.matches);
    media.addEventListener('change', sync);
    return () => media.removeEventListener('change', sync);
  }, [media]);
  return mobile;
}
