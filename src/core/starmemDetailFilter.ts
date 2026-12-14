/** Locate complete native details blocks, never rendering user-supplied markup. */
const MAX_BODY = 512 * 1024;
const MAX_TITLE = 120;
const MAX_RULES = 60;
const TAG = /<!--[\s\S]*?(?:-->|$)|<(\/?)([a-z][\w:-]*)(?=[\s/>])(?:[^<>"']|"[^"]*"|'[^']*')*>/gi;
const CODE = /^[ \t]{0,3}(\x60{3,}|~{3,})[^\r\n]*(?:\r?\n|$)|(\x60+)[^\r\n]*?\2/gm;
const OPAQUE = new Set(['code','pre','script','style','textarea','template']);
const ENTITIES: Record<string,string> = {amp:'&',lt:'<',gt:'>',apos:"'",quot:'"',nbsp:' '};

function normalizeTitle(title: string): string {
  return title.normalize('NFC').replace(/\s+/gu, ' ').trim();
}
function titleText(raw: string): string {
  return normalizeTitle(raw.replace(TAG,'').replace(/&(#x[\da-f]+|#\d+|[a-z]+);/gi,(whole, entity: string)=>{
    const e = entity.toLowerCase();
    if (!e.startsWith('#')) return Object.hasOwn(ENTITIES,e) ? ENTITIES[e]! : whole;
    const value = e.startsWith('#x') ? Number.parseInt(e.slice(2),16) : Number.parseInt(e.slice(1),10);
    return value>0 && value<0x110000 && !(value>=0xd800 && value<=0xdfff) ? String.fromCodePoint(value) : whole;
  }));
}

export function parseStarMemDetailTitles(raw: string | null | undefined): string[] {
  return [...new Set(String(raw ?? '').slice(0, MAX_RULES * (MAX_TITLE+1)).split(/\r?\n/).map(normalizeTitle)
    .filter(s=>s.length>0 && s.length<=MAX_TITLE))].slice(0,MAX_RULES);
}

type DetailBlock = { start: number; end: number; title: string };
type Open = { start: number; body: number; summary?: number; title?: string; invalid?: boolean };

function codeRanges(src: string): Array<[number,number]> {
  const out: Array<[number,number]> = [];
  const matcher = new RegExp(CODE);
  for (let m; (m=matcher.exec(src));) {
    const fence = m[1];
    if (fence) {
      const close = new RegExp('^[ \\t]{0,3}'+fence[0]+'{'+fence.length+',}[ \\t]*(?:\\r?\\n|$)','gm');
      close.lastIndex=matcher.lastIndex;
      const end=close.exec(src);
      matcher.lastIndex=end ? close.lastIndex : src.length;
    }
    out.push([m.index,matcher.lastIndex]);
  }
  return out;
}

function findBlocks(src: string): DetailBlock[] {
  if (src.length>MAX_BODY || !/<details(?=[\s>])/i.test(src)) return [];
  const ranges=codeRanges(src);
  let protectedIndex=0, opaque='';
  const stack:Open[] = [], out:DetailBlock[] = [];
  for (const m of src.matchAll(TAG)) {
    const index=m.index!, end=index+m[0].length;
    while (ranges[protectedIndex] && index>=ranges[protectedIndex]![1]) protectedIndex++;
    if (ranges[protectedIndex] && index>=ranges[protectedIndex]![0]) continue;
    if (!m[2]) continue;
    const tag=m[2].toLowerCase(), closing=Boolean(m[1]), selfClosing=/\/\s*>$/.test(m[0]);
    if (opaque) {
      if (closing && tag===opaque) opaque='';
      continue;
    }
    if (!closing && !selfClosing && OPAQUE.has(tag)) {opaque=tag;continue;}
    const frame=stack[stack.length-1];
    if (tag==='details') {
      if (closing) {
        const closed=stack.pop();
        if (closed?.title && !closed.invalid) out.push({start:closed.start,end,title:closed.title});
      } else if (!selfClosing) {
        if (frame?.summary!==undefined) frame.invalid=true;
        stack.push({start:index,body:end});
      }
    } else if (tag==='summary' && frame && !selfClosing) {
      if (!closing && frame.summary!==undefined) frame.invalid=true;
      else if (!closing && frame.title===undefined && !src.slice(frame.body,index).replace(/<!--[\s\S]*?-->/g,'').trim()) {
        frame.summary=end;
      } else if (closing && frame.summary!==undefined) {
        const title=titleText(src.slice(frame.summary,index));
        frame.title=title.length<=MAX_TITLE?title:'';
        frame.summary=undefined;
      }
    }
  }
  return out.sort((a,b)=>a.start-b.start || b.end-a.end);
}

export function detectStarMemDetailTitles(raw: string): string[] {
  const titles=findBlocks(raw).map(b=>b.title);
  return [...new Set(titles)].slice(0,MAX_RULES);
}

export function stripStarMemDetailsByTitle(src: string, rawTitles?: string): string {
  const titles=new Set(parseStarMemDetailTitles(rawTitles));
  if (!titles.size) return src;
  let current=0, out='';
  for (const block of findBlocks(src)) {
    if (block.start<current || !titles.has(block.title)) continue;
    out+=src.slice(current,block.start);
    // Preserve a word boundary where an inline fold sat between paragraphs.
    out+='\n';
    current=block.end;
  }
  return current ? out+src.slice(current) : src;
}
