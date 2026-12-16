import {ctx} from '../st/st';
import {supportsNamedThemeQueue} from './lukerThemeBatch';
import {fileKey,isTrtHost} from './trtThemeBatch';

export const isClassicThemeHost = () => !isTrtHost() && !supportsNamedThemeQueue();

// Standard SillyTavern exposes full documents in settings, but has no Luker
// account metadata, named theme queue or per-theme read endpoint.
export async function classicTheme(name:string):Promise<Record<string,unknown>|undefined>{
 const res=await fetch('/api/settings/get',{method:'POST',headers:ctx().getRequestHeaders(),body:'{}',
  credentials:'same-origin',cache:'no-store',redirect:'error',signal:AbortSignal.timeout(30000)});
 if(!res.ok)throw Error('无法读取酒馆主题列表');
 const {themes}=await res.json();
 if(!Array.isArray(themes))throw Error('无法读取酒馆主题列表');
 const matches=themes.filter(t=>typeof t?.name==='string'&&fileKey(t.name)===fileKey(name));
 if(matches.length>1)throw Error('有多个同名主题，请先整理主题库。');
 return matches[0];
}
