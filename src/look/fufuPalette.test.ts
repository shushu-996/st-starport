import {expect,it} from 'vitest';
import {clearPaper,loadPaper,paperId,papers,paintBrush,noteArt,cottonGrain,setPaper} from './fufuPalette';

function fixture(){
 const storage=new Map<string,string>(),style=new Map<string,string>();
 const doc={documentElement:{dataset:{},style:{setProperty:style.set.bind(style),removeProperty:style.delete.bind(style)}},
  defaultView:{localStorage:{setItem:storage.set.bind(storage),getItem:storage.get.bind(storage)}}} as unknown as Document;
 return {storage,style,doc};
}
it('round-trips all twelve papers, clearing only mounted values on exit',()=>{
 const {doc,style}=fixture();
 const paints=new Set<string>(),balls=new Set<string>();
 for(const [id,p] of Object.entries(papers)){
  setPaper(doc,id);
  clearPaper(doc);
  expect(style.size).toBe(0);
  expect(doc.documentElement.dataset.fufuPaper).toBeUndefined();
  loadPaper(doc);
  expect(paperId.value).toBe(id);
  expect(style.get('--ff-paper-ink')).toBe(p.ink);
  expect(decodeURIComponent(style.get('--ff-paper-search')!)).toContain('stroke="'+p.ink+'"');
  expect(decodeURIComponent(style.get('--ff-paper-lens')!)).toContain('stroke="'+p.ink+'"');
  const ball=style.get('--ff-paper-ball')!;
  expect(ball).toContain('fufuYarn.webp');
  balls.add(ball);
  for(const key of ['string','paw','heart']){
   expect(decodeURIComponent(style.get('--ff-paper-'+key)!)).toContain('stroke="'+p.ink+'"');
  }
  const brush=paintBrush('url(data:image/webp;base64,QUJD)',id);
  expect(brush).toContain('data:image/webp;base64,QUJD');
  paints.add(brush);
 }
 expect(paints.size).toBe(12);
 expect(balls.size).toBe(12);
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

it('reuses the paper edge geometry, changing only the palette',()=>{
 const svg='<svg><path stroke="#93add0" d="M1 1L3 3"/></svg>';
 const raw='url("data:image/svg+xml;base64,'+btoa(svg)+'")';
 const colors=new Set<string>();
 for(const key of Object.keys(papers)){
  const value=noteArt(raw,key,'looseleaf');
  const painted=atob(value.split(',')[1].slice(0,-2));
  expect(painted).toContain('d="M1 1L3 3"');
  colors.add(painted);
 }
 expect(colors.size).toBe(12);
 expect(noteArt('none','sage','punch')).toBe('');
});

it('keeps both pen lines of the action strip without its old solid night fill',()=>{
 const raw='url("data:image/svg+xml;base64,'+btoa('<svg><path fill="#25334c" stroke="#bed8fa"/><path fill="none" stroke="#bed8fa"/></svg>')+'")';
 for(const id of Object.keys(papers)){
  const edge=atob(noteArt(raw,id,'strip').split(',')[1].slice(0,-2));
  expect(edge.match(/fill="none"/g)).toHaveLength(2);
  expect(edge.match(/stroke="#/g)).toHaveLength(2);
  expect(edge).not.toContain('#25334c');
 }
});

it('uses the same packaged cotton in both modes with opposite ink polarity',()=>{
 const raw='url("data:image/webp;base64,QUJD")';
 const day=cottonGrain(raw,false),night=cottonGrain(raw,true);
 for(const grain of [day,night]){
  expect(grain).toContain('data:image/webp;base64,QUJD');
  expect(grain).not.toContain('COTTON');
 }
 expect(day).not.toBe(night);
 expect(cottonGrain('none',false)).toBe('');
});
