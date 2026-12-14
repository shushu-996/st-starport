const images = import.meta.glob('./preview*.webp',{ eager:true, import:'default' }) as Record<string,string>;
export const thumbs = Object.fromEntries(Object.entries(images).map(([path,url])=>[Number(path.match(/\d+/)?.[0]),url]));
