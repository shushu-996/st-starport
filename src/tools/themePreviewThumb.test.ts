import { describe, expect, it, vi, afterEach } from 'vitest';

const host = vi.hoisted(() => ({ currentUser:null as null | {handle:string}, accountsEnabled:true }));
vi.mock('../st/st', () => ({ctx: () => host}));
vi.mock('./sources', () => ({sourceFor: () => ({preview:'manual.png'})}));
vi.mock('./studio/themeStudio', () => ({themeModsMap:{peek:()=>({})}}));
import { manualThumbPath, generateThemeThumbnails, thumbOwner, thumbRevision, type ThumbnailProgress } from './themePreviewThumb';

describe('local preview thumbnail', () => {
  afterEach(() => { vi.unstubAllGlobals(); host.currentUser=null; host.accountsEnabled=true; });
  it('does not share a namespace between accounts, origins or an unknown host account', () => {
    vi.stubGlobal('window',{}); vi.stubGlobal('location',{origin:'https://example.test'});
    expect(thumbOwner()).toBe('');
    host.currentUser={handle:'a'}; const a=thumbOwner(); expect(a).not.toBe('');
    host.currentUser={handle:'b'}; expect(thumbOwner()).not.toBe(a);
    host.currentUser={handle:'a'}; vi.stubGlobal('location',{origin:'https://another.test'});
    expect(thumbOwner()).not.toBe(a);
    host.currentUser=null; host.accountsEnabled=false; expect(thumbOwner()).not.toBe('');
  });
  it('only accepts locally uploaded StarPort preview file paths', () => {
    const path='/user/files/stn-look-preview-m4a8r5x8.webp';
    expect(manualThumbPath(path)).toBe(path);
    for (const invalid of ['https://example.test'+path,'/'+path,path+'?url=abc',path+'.svg','/user/files/other.png','/user/files/../x.png']) {
      expect(manualThumbPath(invalid)).toBe('');
    }
  });
  it('invalidates same-length edits and palette changes without retaining raw CSS', () => {
    const theme={ name:'A', custom_css:'body{color:#123456}', main_text_color:'#eee' };
    const rev=thumbRevision(theme, undefined);
    expect(rev).not.toContain('body');
    expect(thumbRevision({...theme, custom_css:'body{color:#654321}'},undefined)).not.toBe(rev);
    expect(thumbRevision({...theme, main_text_color:'#fff'},undefined)).not.toBe(rev);
    expect(thumbRevision(theme, {chatTint:'#fff'})).not.toBe(rev);
  });
  it('expires old gallery previews by resolved path, not by theme name or a global version bump',()=>{
    const item={name:'海边散步',custom_css:'body{background:url(https://i.mji.rip/2024/03/09/'+'a'.repeat(32)+'.jpg)}'};
    const previousHash=(css:string)=>{
      let hash=2166136261;
      for (let i=0;i<css.length;i++) hash=Math.imul(hash^css.charCodeAt(i),16777619);
      return hash;
    };
    const rev=thumbRevision(item,undefined);
    expect(JSON.parse(rev)[1]).not.toBe(previousHash(item.custom_css));
    expect(rev).toBe(thumbRevision({...item,custom_css:item.custom_css.replace('i.mji.rip','i.mij.rip')},undefined));
    expect(item.custom_css).toContain('i.mji.rip');
    const unrelated=item.custom_css.replace('i.mji.rip','cdn.example.org');
    expect(JSON.parse(thumbRevision({...item,custom_css:unrelated},undefined)).slice(0,2))
      .toEqual(['native-chat-150x360-assets-v7',previousHash(unrelated)]);
  });
  it('invalidates legacy thumbnails and edits beyond the legacy CSS window', () => {
    const css = ' '.repeat(200000) + '#chat{color:';
    const rev = (color:string) => thumbRevision({name:'A',custom_css:css+color+'}'}, undefined);
    expect(['chat-156x192-v2','chat-390x480-css-v3','native-chat-assets-v4']).not.toContain(JSON.parse(rev('red'))[0]);
    expect(rev('red')).not.toBe(rev('tan'));
    const sameLength = '/*' + 'x'.repeat(210000) + '*/';
    expect(thumbRevision({name:'A',custom_css:sameLength+'body{color:red}'}, undefined))
      .not.toBe(thumbRevision({name:'A',custom_css:sameLength+'body{color:tan}'}, undefined));
  });
  it('tracks host chat layout and avatar flags', () => {
    const rev = thumbRevision({name:'A'}, undefined);
    for (const key of ['hideChatAvatars_enabled','mesIDDisplay_enabled','timestamps_enabled',
      'compact_input_area','noShadows','fast_ui_mode','builtin_stylesheet','chat_width','blur_strength','hotswap_enabled','timer_enabled','show_swipe_num_all_messages']) {
      expect(thumbRevision({name:'A',[key]:true}, undefined)).not.toBe(rev);
    }
  });
  it('skips a manual cover without opening IndexedDB or rendering, and stops between items', async () => {
    vi.stubGlobal('window',{}); vi.stubGlobal('location',{origin:'https://example.test'});
    host.currentUser={handle:'a'};
    const getPalette=vi.fn(), control=new AbortController(), states:ThumbnailProgress[]=[];
    await generateThemeThumbnails([{name:'A'},{name:'B'}],getPalette,control.signal,state=>{
      states.push(state);
      if (state.done===1) control.abort();
    }, []);
    expect(getPalette).not.toHaveBeenCalled();
    expect(states).toEqual([{done:0,total:2,generated:0,partial:0,skipped:0,failed:0},{done:1,total:2,generated:0,partial:0,skipped:1,failed:0}]);
  });
});
