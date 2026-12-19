import {afterEach,expect,it,vi} from 'vitest';
import {readingInks} from '../core/readingPalette';
import {changePaperPalette,describePaper,headerLayout,paperProfile,paperTone,quietPaper,setHeaderLayout,syncCustomPaper} from './paperLayout';
import {resolvePaperImages} from './paperImages';
import {expandLegacyPaper} from './legacyPaper';

afterEach(()=>vi.unstubAllGlobals());
const sheet=(vars:Record<string,string>)=>({getPropertyValue:(key:string)=>vars[key]||''});
it('migrates older local preferences only for their owner and retains all twelve tones across a remount',()=>{
 const vars: Record<string,string>={'--stn-template':'paper','--stn-paper-id':'fufu','--stn-palette-name':'name','--stn-header-layouts':'on'};
 const storage=new Map([['st-starport.ff.ink','松叶绿'],['st-starport.ff.ink.header.v2','stack'],['st-starport.ff.ink.smooth','1']]);
 const doc={documentElement:{dataset:{},toggleAttribute:vi.fn()},dispatchEvent:vi.fn(),defaultView:{localStorage:{getItem:storage.get.bind(storage),setItem:storage.set.bind(storage)}}} as unknown as Document;
 const root=doc.documentElement;
 Object.assign(root,{ownerDocument:doc});
 vi.stubGlobal('getComputedStyle',()=>sheet(vars));
 const mount=()=>syncCustomPaper(true,root);
 const clear=()=>syncCustomPaper(false,root,false);
 mount();
 expect([paperTone.value,headerLayout.value,quietPaper.value]).toEqual(['sage','stack',true]);
 setHeaderLayout(doc,'row');
 for(const id of Object.keys(readingInks)){
  changePaperPalette(root,id,true);
  clear();
  expect(root.dataset).toEqual({});
  mount();
  expect([paperTone.value,headerLayout.value,quietPaper.value]).toEqual([id,'row',true]);
 }
 vars['--stn-paper-id']='another';
 mount();
 expect([paperTone.value,headerLayout.value,quietPaper.value]).toEqual(['frost','center',false]);
 expect(storage.get('st-starport.ff.ink')).toBe('松叶绿');
 clear();
 expect(paperProfile.value.name).toBe('');
});
it('bounds optional fields and accepts only declared colours',()=>{
 const p=describePaper(sheet({'--stn-paper-id':'x"]','--stn-palette-name':'paper','--stn-default-tone':'constructor',
   '--stn-tone-warm-paper':'#abcdef','--stn-tone-warm-body':'#444455','--stn-tone-sage-ink':'red" onload="x','--stn-thought-cycle':'Infinity',
   '--stn-notice-art':'item foo$ bar','--stn-portrait-label':'preview'}));
 expect(p.colors.warm.paper).toBe('#abcdef');
 expect(p.colors.warm.reading.body).toBe('#444455');
 expect(p.colors.warm.reading.quote).toBe(readingInks.warm.quote);
 expect(p.colors.sage.ink).toBe('');
 expect(p.defaultTone).toBe('frost');
 expect(p.notices).toEqual(['item','bar']);
 expect(p.portrait).toBe('');
 expect(p.cycle).toBe(1000);
});
it('accepts one local raster inside each SVG image, rejecting malformed templates, network and CSS escapes',()=>{
 const raw='data:image/webp;base64,QUJD';
 const wrap='"data:image/svg+xml,%3Csvg%3E__STN_IMAGE__%3C%2Fsvg%3E"';
 const apply=(w:string,img:string)=>resolvePaperImages(sheet({'--stn-image-keys':'sample','--stn-source-sample':img,'--stn-wrap-sample':w}));
 expect(apply(wrap,'url("'+raw+'")').get('--stn-painted-sample')).toBe('url('+wrap.replace('__STN_IMAGE__',raw)+')');
 for(const bad of ['url(https://example.org/p.png)','url(javascript:void)','url("'+raw+'") ,url(x)'])expect(apply(wrap,bad).size).toBe(0);
 for(const bad of [wrap+wrap,wrap.replace('__STN_IMAGE__','x'),wrap.replace('%3C','\\"'),'"data:image/svg+xml,<svg>__STN_IMAGE__"'])
  expect(apply(bad,'url('+raw+')').size).toBe(0);
});
it('exports pre-v2 compressed CSS losslessly and leaves a modern stylesheet alone',()=>{
 const raw='data:image/webp;base64,QUJD';
 const common=':root{--fv-cat:url('+raw+');}';
 const stored=common+'a{--ff-tint-cat:"data:image/svg+xml,%3Csvg__FF_IMAGE__%3E";}:root{--ff-asset-keys:cat;}';
 expect(expandLegacyPaper(stored)).toBe(common+'a{--fv-cat:url("data:image/svg+xml,%3Csvg'+raw+'%3E");}');
 expect(expandLegacyPaper(common)).toBe(common);
});

it('opts into reply footers and palette labels without changing other papers',()=>{
 const paper=describePaper(sheet({'--stn-palette-name':'Demo','--stn-tone-dark-label':'深夜','--stn-reply-footer':'on'}));
 expect(paper.replyFooter).toBe(true);
 expect(paper.colors.dark.label).toBe('深夜');
 expect(describePaper(null).replyFooter).toBe(false);
});

it('keeps desktop turns opt-in even when a theme uses mobile reply tools',()=>{
 const flags={'--stn-reply-tools':'on','--stn-turn-sky':'on'};
 expect(describePaper(sheet(flags)).desktopTurns).toBe(false);
 expect(describePaper(sheet({...flags,'--stn-desktop-turns':'on'})).desktopTurns).toBe(true);
 expect(describePaper(null).desktopTurns).toBe(false);
});

it('adds an optional warm black paper without losing twilight or selecting it on old packages',()=>{
 const vars:Record<string,string>={'--stn-template':'paper','--stn-paper-id':'sample','--stn-palette-name':'Night',
   '--stn-paper-desktop':'on','--stn-default-tone':'twilight','--stn-tone-warmblack-paper':'bogus'};
 const store=new Map<string,string>();
 const root={dataset:{},toggleAttribute:vi.fn(),ownerDocument:{body:{classList:{toggle:vi.fn()}},dispatchEvent:vi.fn(),
   defaultView:{localStorage:{getItem:store.get.bind(store),setItem:store.set.bind(store)}}}} as unknown as HTMLElement;
 vi.stubGlobal('getComputedStyle',()=>sheet(vars));
 expect(Object.keys(syncCustomPaper(false,root).colors)).toEqual(Object.keys(readingInks));
 changePaperPalette(root,'warmblack',false);
 expect(root.dataset.stnTone).toBe('twilight');
 vars['--stn-tone-warmblack-paper']='#1d1a18';
 vars['--stn-tone-warmblack-ink-name']='test-night';
 const current=syncCustomPaper(true,root);
 expect(current.colors.warmblack.reading.body).toBe('#f2e9db');
 expect(current.colors.twilight.reading).toEqual(readingInks.twilight);
 changePaperPalette(root,'warmblack',true);
 expect(root.dataset.stnInk).toBe('test-night');
 syncCustomPaper(false,root,false);
 syncCustomPaper(false,root);
 expect([paperTone.value,quietPaper.value]).toEqual(['warmblack',true]);
 delete vars['--stn-tone-warmblack-paper'];
 syncCustomPaper(false,root);
 expect(root.dataset.stnTone).toBe('twilight');
 expect(root.dataset.stnInk).toBeUndefined();
 changePaperPalette(root,'constructor',false);
 expect(paperTone.value).toBe('twilight');
 syncCustomPaper(false,root,false);
});
