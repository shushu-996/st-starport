import {expect,it} from 'vitest';
import {smoothPaper,setSmoothPaper,clearPaper,loadPaper,paperId,papers,paintBrush,noteArt,accentArt,shelfGrid,cottonGrain,setPaper} from './fufuPalette';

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
  const loop=decodeURIComponent(style.get('--ff-paper-loop')!);
  expect(loop).toContain('stroke="'+p.accent+'"');
  expect(loop).toContain('M37 24 Q41.1');
  expect(loop+decodeURIComponent(ball)).not.toContain('<animate');
  for(const key of ['string','paw','heart','options','extensions','keyboard','clear','folder','pin','check']){
   expect(decodeURIComponent(style.get('--ff-paper-'+key)!)).toContain('stroke="'+p.ink+'"');
  }
  for(const key of ['checked','tick']){
   expect(decodeURIComponent(style.get('--ff-paper-'+key)!)).toContain('stroke="'+p.accent+'"');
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

it('keeps five original ink drawings and tints each extra paper with its own pen',()=>{
 const raw='url("data:image/svg+xml;base64,'+btoa('<svg><path stroke="#365982" d="M1 1L3 3"/></svg>')+'")';
 for(const part of ['chalk','quietframe','inkframe','line'] as const){
  const paths=Object.keys(papers).map(id=>noteArt(raw,id,part)).filter(Boolean);
  expect(new Set(paths).size).toBe(7);
  for(const painted of paths){
   const svg=atob(painted.split(',')[1].slice(0,-2));
   expect(svg).toContain('d="M1 1L3 3"');
   expect(svg).not.toContain('#365982');
  }
 }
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

it('recolours borrowed outlines while keeping paper and star colours',()=>{
 const svg='<svg><path stroke="#2c604d" fill="#ffdf8a"/><path fill="#fffaf2"/></svg>';
 const raw='url("data:image/svg+xml;base64,'+btoa(svg)+'")';
 const tinted=atob(accentArt(raw,'warm').split(',')[1].slice(0,-2));
 expect(tinted).toBe(svg.replace('#2c604d',papers.warm.ink));
 expect(accentArt(raw,'sage')).toBe('');
 expect(accentArt('none','warm')).toBe('');
 expect(accentArt(raw,'__proto__')).toBe('');
});

it('keeps the shelf grid inside the original edge and leaves custom art alone',()=>{
 const raw=(fill:string)=>'url("data:image/svg+xml;base64,'+btoa('<svg viewBox="0 0 345 80"><g stroke="none"><path d="M1 1L2 4" fill="'+fill+'"/></g></svg>')+'")';
 const paper=shelfGrid(raw('#fffaf1'),'warm');
 const svg=atob(paper.split(',')[1].slice(0,-2));
 expect(svg).toContain('d="M1 1L2 4" fill="url(#ff-grid)"');
 expect(svg).toContain(papers.warm.accent);
 expect(shelfGrid(paper,'warm')).toBe('');
 expect(shelfGrid(raw('#ab1212'),'warm')).toBe('');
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

it('keeps smooth mode local across inks and remounts, and restores decorations on opt-out',()=>{
 const {doc}=fixture();
 loadPaper(doc);
 expect(smoothPaper.value).toBe(false);
 setSmoothPaper(doc,true);
 setPaper(doc,'dark');
 expect(doc.documentElement.dataset.fufuSmooth).toBe('on');
 clearPaper(doc);
 expect(doc.documentElement.dataset.fufuSmooth).toBeUndefined();
 loadPaper(doc);
 expect(smoothPaper.value).toBe(true);
 expect(paperId.value).toBe('dark');
 setSmoothPaper(doc,false);
 loadPaper(doc);
 expect(doc.documentElement.dataset.fufuSmooth).toBeUndefined();
 expect(smoothPaper.value).toBe(false);
});
