/** 星绘手机卡片共用的线性图标；不依赖宿主的字体图标。 */
const shapes = {
  angle: <path d="m9 5 7 7-7 7" />,
  image: <><rect x="3" y="4" width="18" height="16" rx="3"/><circle cx="8" cy="9" r="1.4"/><path d="m4 18 5-5 3 3 4-5 5 6"/></>,
  import: <path d="M12 3v12m-4.5-4.5L12 15l4.5-4.5M4 14v4a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-4"/>,
  export: <path d="M12 15V3m-4.5 4.5L12 3l4.5 4.5M4 14v4a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-4"/>,
  zoom: <path d="M14 4h6v6M4 14v6h6M20 4l-6.5 6.5M4 20l6.5-6.5"/>,
  star: <path fill="currentColor" d="m12 3 2.8 5.8 6.2.9-4.5 4.4 1.1 6.3-5.6-3-5.6 3 1.1-6.3L3 9.7l6.2-.9L12 3Z"/>,
  'close-emotion': <><path d="M2 12S6 5 12 5s10 7 10 7-4 7-10 7S2 12 2 12Z"/><circle cx="12" cy="12" r="3"/></>,
  'cinematic-wide': <><rect x="2" y="5" width="20" height="14" rx="2.5"/><path d="M3 9h18M3 15h18"/></>,
  'intimate-tension': <path d="M12 20c-1-1.4-9-6.1-9-11a5 5 0 0 1 9-3 5 5 0 0 1 9 3c0 4.9-8 9.6-9 11Z"/>,
  'ancient-guard': <path d="M12 2v2M5 9c2 0 5-2 7-5 2 3 5 5 7 5H5ZM3 14c3 0 5-2 6-5m6 0c1 3 3 5 6 5H3Zm3 0v6m12-6v6M4 20h16m-10 0v-4h4v4"/>,
  plus: <path d="M5 12h14M12 5v14"/>,
  minus: <path d="M5 12h14"/>,
};

export function IllustStudioIcon({name, size = 16}: {name: string; size?: number}) {
  const shape = shapes[name as keyof typeof shapes];
  return shape ? <svg viewBox="0 0 24 24" width={size} height={size} aria-hidden="true" fill="none"
    stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round">{shape}</svg> : null;
}
