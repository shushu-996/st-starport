import {expect,it} from 'vitest';
import {clearPaper,loadPaper,paperId,papers,paintBrush,setPaper} from './fufuPalette';

function fixture(){
 const storage=new Map<string,string>(),style=new Map<string,string>();
 const doc={documentElement:{dataset:{},style:{setProperty:style.set.bind(style),removeProperty:style.delete.bind(style)}},
  defaultView:{localStorage:{setItem:storage.set.bind(storage),getItem:storage.get.bind(storage)}}} as unknown as Document;
 return {storage,style,doc};
}
it('round-trips all twelve papers, clearing only mounted values on exit',()=>{
 const {doc,style}=fixture();
 const paints=new Set<string>();
 for(const [id,p] of Object.entries(papers)){
  setPaper(doc,id);
  clearPaper(doc);
  expect(style.size).toBe(0);
  expect(doc.documentElement.dataset.fufuPaper).toBeUndefined();
  loadPaper(doc);
  expect(paperId.value).toBe(id);
  expect(style.get('--ff-paper-ink')).toBe(p.ink);
  const brush=paintBrush('url(data:image/webp;base64,QUJD)',id);
  expect(brush).toContain('data:image/webp;base64,QUJD');
  paints.add(brush);
 }
 expect(paints.size).toBe(12);
});
it('migrates the five-ink setting, retaining header choices and rejecting unknown papers',()=>{
 const {doc,storage}=fixture();
 storage.set('st-starport.ff.ink','松叶绿');
 storage.set('st-starport.ff.ink.header.v2','stack');
 loadPaper(doc);
 expect(paperId.value).toBe('sage');
 expect(doc.documentElement.dataset.fufuHeader).toBe('stack');
 setPaper(doc,'constructor');
 expect(paperId.value).toBe('seasalt');
});
