import type { StTheme } from '../look/look';
import type { ThumbnailProgress } from './themePreviewThumb';

// One small journal per account and entry point. A reload never restarts
// network traffic. Only the explicit Continue action consumes this state.
// Store no CSS, theme names, URLs, image data or third-party error strings.
export function batchJournal(owner:string, selected:boolean, ids:readonly string[]) {
  const key='StarPortPreviewBatch:1:'+JSON.stringify([owner,selected]);
  const signature=ids.join(',');
  function restore(themes:readonly StTheme[]) {
    if (!owner || !ids.length || themes.length!==ids.length) return;
    try {
      const value=JSON.parse(localStorage.getItem(key) || 'null');
      if (!value || value.signature!==signature) return;
      const {retry,problems,counts}=value;
      const indices=(list:unknown,limit:number):list is number[]=>Array.isArray(list) && list.length<=limit &&
        new Set(list).size===list.length && list.every(i=>Number.isInteger(i) && i>=0 && i<limit);
      if (retry!==undefined && !indices(retry,themes.length)) return;
      const items:readonly StTheme[]=retry ? retry.map((i:number)=>themes[i]) : themes;
      if (!Array.isArray(counts) || counts.length!==8 ||
          counts.some(n=>!Number.isInteger(n) || n<0 || n>items.length)) return;
      const [done,generated,partial,skipped,failed,synced,hdSaved,localOnly]=counts;
      if (done>=items.length || generated+partial+skipped+failed!==done || !indices(problems,done)) return;
      const progress:ThumbnailProgress={total:items.length,done,generated,partial,skipped,failed,synced,hdSaved,localOnly,
        problems:problems.map(index=>({index,name:items[index].name,reason:'可重试'}))};
      return {progress,retry:retry as number[]|undefined};
    } catch { /* Storage is optional; the next run still skips saved images. */ }
  }
  function save(p:ThumbnailProgress,retry?:number[]) {
    if (!owner || !ids.length) return;
    try {
      if (p.done===p.total) { localStorage.removeItem(key); return; }
      const counts=[p.done,p.generated,p.partial,p.skipped,p.failed,p.synced??0,p.hdSaved??0,p.localOnly??0];
      localStorage.setItem(key, JSON.stringify({signature,retry,counts,problems:p.problems?.map(x=>x.index)??[]}));
    } catch { /* Storage denied/full: continue in memory. */ }
  }
  return {restore,save};
}
