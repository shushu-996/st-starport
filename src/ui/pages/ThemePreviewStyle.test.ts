import {afterEach, describe,it,expect,vi} from 'vitest';
import {literalColor,previewStyle} from './ThemePreviewStyle';
import {previewDocument} from './ThemePreviewScenes';
import {hasIntroCandidate,hasSnapshotPortrait,previewCssLimit,staticDeclaration} from './ThemePreviewCss';

// Node has no browser CSS parser. Exercise serialization with parsed CSSOM
// entries, including shorthand var() and nested conditional rules.
function rule(selectorText:string, entries:Record<string,string>) {
  const style=Object.assign(Object.keys(entries),{
    getPropertyValue:(key:string)=>entries[key]??'', getPropertyPriority:(key:string)=>key==='background'?'important':'',
  });
  return {type:1,selectorText,style};
}
function fixture(...rules:unknown[]) {
  const parse=vi.fn();
  vi.stubGlobal('CSSStyleSheet',class {cssRules=rules;replaceSync(css:string){ parse(css); }});
  return parse;
}
afterEach(()=>vi.unstubAllGlobals());
describe('isolated theme sample',()=>{
  it('keeps author selectors, variables, media, gradients and studio overrides',()=>{
    const parse=fixture(rule(':root',{'--paper':'#fdf7ee','--SmartThemeBodyColor':'#eee','--SmartThemeEmColor':'rgb(1, 2, 3)'}),
      rule('#chat .mes[is_user="false"] > .mes_block',{'background':'var(--paper)','padding':'8px 12px','opacity':'0.9'}),
      {type:4,conditionText:'(max-width: 640px)',cssRules:[rule('.mes_text::before',{content:'"✦"','background-image':'linear-gradient(red, blue)'})]});
    const r=previewStyle({name:'海',main_text_color:'#333',custom_css:'fixture'},{mainText:'#abc'});
    expect(parse).toHaveBeenCalledWith('fixture');
    expect(r.palette.mainText).toBe('#abc'); expect(r.palette.italicsText).toBe('rgb(1, 2, 3)');
    expect(r.css).toContain('background:var(--paper)!important;padding:8px 12px;opacity:0.9');
    expect(r.css).toContain('@media (max-width: 640px){.mes_text::before{content:"✦";background-image:linear-gradient(red, blue)');
    expect(r.css.endsWith(':root{--SmartThemeBodyColor:#abc!important}')).toBe(true);
  });
  it('never forwards imports, fonts, markup or outside resources',()=>{
    fixture({type:3},{type:5},rule('body',{'background-image':'url(https://example.invalid)','--image':'image-set("outside" 1x)',content:'"</style>"'}));
    const r=previewStyle({name:'x',main_text_color:'red;other',custom_css:'fixture'});
    expect(r.hasStyle).toBe(false); expect(r.css).not.toMatch(/outside|invalid|url|@import|<\/style>/);
    expect(literalColor('var(--x)')).toBeUndefined();
    expect(literalColor('rgba(5,6,7,.5)')).toBe('rgba(5,6,7,.5)');
    expect(staticDeclaration('content','attr(title)')).toBe(false);
  });
  it('accepts only checked, size-bounded inline photos',()=>{
    const png='url("data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNk+A8AAQUBAScY42YAAAAASUVORK5CYII=")';
    fixture(rule('#bg1',{'background-image':png}),rule('#chat',{'background-image':'url(data:image/jpeg;base64,AAAA)'}),rule('.mes',{'background-image':'url(data:image/svg+xml;base64,AAAA)'}));
    const r=previewStyle({name:'x',custom_css:'fixture'});
    expect(r.css).toContain(png);
    expect(r.css).not.toMatch(/svg|jpeg/);
  });
  it('limits input and reports missing or unsupported styles honestly',()=>{
    const parse=fixture();
    const r=previewStyle({name:'x',custom_css:'x'.repeat(700000)});
    expect(parse.mock.calls[0][0].length).toBe(previewCssLimit);
    expect(r.cssApplied).toBe(false);
    expect(previewStyle({name:'x',builtin_stylesheet:'css/themes/lens.css'}).custom).toBe(true);
  });
  it('uses a scriptless native document for both hosts and no source names',()=>{
    const theme={name:'not-a-host-record',chat_display:1,user_mes_blur_tint_color:'#def'};
    const s=previewStyle(theme);
    for (const trt of [true,false]) {
      const chat=previewDocument(theme,s.css,0,trt);
      expect(chat).toContain('class="bubblechat"');
      expect(chat).toContain('--SmartThemeUserMesBlurTintColor:#def');
      expect(chat).toContain('id="nonQRFormItems"');
      expect(chat).toContain('class="mes_block"');
      expect(chat).not.toContain(theme.name);
      expect(chat).not.toContain('<script');
      expect(chat).toContain("default-src 'none'");
      expect(previewDocument(theme,s.css,1,trt)).toContain('id="settings_preset_openai"');
      const chars=previewDocument(theme,s.css,2,trt);
      expect(chars).toContain('id="rm_print_characters_block"');
      expect(chars.includes('tt-control-shell')).toBe(trt);
    }
  });
});

it('retains a gradient variable beneath background-clip text without passing URLs',()=>{
  const parse=fixture(rule('.drawer-icon::before',{
    'background-image':'url("data:,stn-gradient-ink")','background-clip':'text',color:'transparent',
  }));
  const r=previewStyle({name:'demo',custom_css:':root{--ink:linear-gradient(red,blue)}.drawer-icon::before{background:var(--ink);background-clip:text}'});
  expect(parse.mock.calls[0][0]).toContain('data:,stn-gradient-ink');
  expect(r.css).toContain('background-image:var(--ink);background-clip:text');
  expect(r.css).not.toContain('data:,stn-gradient');
});

it('maps only the legacy background icon, and defers to modern selectors',()=>{
  fixture(rule('#logo_block .drawer-icon::before',{color:'red'}),rule('#logo_block .other',{color:'blue'}));
  const theme={name:'demo',custom_css:'#logo_block .drawer-icon::before{color:red}'};
  const sample=previewStyle(theme).css;
  expect(sample).toContain('#backgrounds-button .drawer-icon::before{color:red');
  expect(sample).toContain('#logo_block .other{color:blue');
  expect(theme.custom_css).toContain('#logo_block');
  const modern=previewStyle({...theme,custom_css:theme.custom_css+'#backgrounds-button .drawer-icon{color:blue}'}).css;
  expect(modern).not.toContain('#backgrounds-button .drawer-icon::before{color:red');
});

it('keeps container-relative layouts and nested rules inside the local scene',()=>{
  class Container {conditionText='chat (max-width: 510px)'; cssRules=[rule('.mes',{width:'24cqw'})];}
  vi.stubGlobal('CSSContainerRule',Container);
  fixture(rule('#chat',{'container-name':'chat','container-type':'inline-size'}),new Container(),
    {...new Container(),conditionText:'bad { url(https://external.invalid)'});
  const r=previewStyle({name:'test',custom_css:'fixture'});
  expect(r.css).toContain('#chat{container-name:chat;container-type:inline-size;');
  expect(r.css).toContain('@container chat (max-width: 510px){.mes{width:24cqw;');
  expect(r.css).not.toContain('external.invalid');
});

it('restores bundled media glyphs without retaining arbitrary private icons',()=>{
  fixture(rule('.music::before',{content:'"\uf048"'}),rule('.send::before',{content:'"\uf04b"'}),
    rule('.unknown::before',{content:'"\ueac4"'}));
  const r=previewStyle({name:'test',custom_css:'fixture'});
  expect(r.css).toContain('content:"\uf048";font-family:"StarPort Symbols"!important');
  expect(r.css).toContain('content:"\uf04b";font-family:"StarPort Symbols"!important');
  expect(r.css).not.toContain('\ueac4');
});

it('uses only known bundled glyphs for a combined toolbar decoration',()=>{
  const pair='"\uf002\u00a0\u00a0\u00a0\u00a0\uf142"';
  fixture(rule('body::after',{content:pair}));
  expect(previewStyle({name:'demo',custom_css:'fixture'}).css).toContain('content:'+pair+';font-family:"StarPort Symbols"!important');
  for (const value of ['"\uf002 \ueac4"','"\uf002 x\uf142"','"\uf002\uf002\uf002\uf002\uf002"','"\uf002" url(x)']) {
    expect(staticDeclaration('content',value)).toBe(false);
  }
});

it('retains safe-area inset dimensions but does not allow arbitrary environment data',()=>{
  expect(staticDeclaration('height','calc(100dvh - var(--bar, 45px) + env(safe-area-inset-bottom, 0px))')).toBe(true);
  expect(staticDeclaration('padding-top','env(safe-area-inset-top)')).toBe(true);
  for (const value of ['env(custom)','env(safe-area-inset-top, url(x))','env(safe-area-inset-left, var(--x))',
    'env(safe-area-inset-top) env(untrusted)','unsafe-env(safe-area-inset-left)']) {
    expect(staticDeclaration('padding',value)).toBe(false);
  }
});

it('resolves author icon families against the local subset, including grouped rules',()=>{
  fixture(rule('.controls::before, .tool::before',{'font-family':'"Font Awesome 6 Free", sans-serif'}),
    rule('.tool::before',{content:'"\uf025"'}),rule('.book::before',{content:'"\uf518"'}),
    rule('.ink::before',{content:'"\uf56b"'}));
  const r=previewStyle({name:'test',custom_css:'fixture'});
  expect(r.css).toContain('font-family:"StarPort Symbols", sans-serif');
  for (const glyph of ['\uf025','\uf518','\uf56b']) expect(r.css).toContain('content:"'+glyph+'"');
});

it('recovers pending mask and layered position shorthands from CSSOM',()=>{
  const style=Object.assign(['mask-image','background-position-x'],{
    getPropertyValue:(key:string)=>key==='mask'?'var(--ink) center / contain no-repeat':
      key==='background-position'?'5px 9px, var(--offset) center':'',
    getPropertyPriority:()=>'',
  });
  fixture({type:1,selectorText:'.tool::before',style});
  const sample=previewStyle({name:'demo',custom_css:'test'}).css;
  expect(sample).toContain('mask:var(--ink) center / contain no-repeat');
  expect(sample).toContain('background-position:5px 9px, var(--offset) center');
});

it('skips a full-screen fading intro but keeps persistent artwork and buttons',()=>{
  const props={position:'fixed',width:'100vw',height:'100vh','animation-name':'intro','animation-fill-mode':'forwards'};
  fixture(rule('html::after',props),rule('.decoration',{...props,'animation-iteration-count':'infinite'}),
    rule('.button',{...props,width:'20px'}),{type:7,name:'intro',cssRules:[{keyText:'100%',style:rule('',{opacity:'0'}).style}]});
  const source='html::after{position:fixed;animation:intro 1s forwards}@keyframes intro{to{opacity:0}}';
  const {css}=previewStyle({name:'scene',custom_css:source});
  expect(css).toMatch(/html::after[{][^}]*display:none!important/);
  expect(css.match(/display:none!important/g)).toHaveLength(1);
});

it('opens the sample directly, including a delayed slide-out and separate fade-in',()=>{
  fixture(rule('html::before',{position:'absolute',transform:'translateY(0)','animation-name':'move','animation-fill-mode':'both'}),
    rule('#chat',{visibility:'hidden',opacity:'0',filter:'blur(8px)','animation-name':'open','animation-fill-mode':'forwards'}),
    {type:7,name:'move',cssRules:[{keyText:'100%',style:rule('',{transform:'translateY(-110vh)'}).style}]},
    {type:7,name:'open',cssRules:[{keyText:'to',style:rule('',{visibility:'visible',opacity:'1',filter:'none','background-image':'url(https://outside.invalid)'}).style}]});
  const source='#chat{animation:open 10s 20s forwards}@keyframes open{to{opacity:1}}';
  const {css}=previewStyle({name:'not a theme name',custom_css:source});
  expect(css).toContain('transform:translateY(-110vh)');
  expect(css).toContain('visibility:visible;opacity:1;filter:none');
  expect(css).not.toMatch(/@keyframes|animation:|outside\.invalid/);
});

it('uses each animation’s own direction and fill, retaining base styles for loops and non-filling clips',()=>{
  fixture(rule('#chat',{opacity:'0','animation-name':'enter, blur, rotate, glow, vanish','animation-fill-mode':'forwards, both, none, forwards, forwards',
    'animation-direction':'reverse, alternate, normal','animation-iteration-count':'1, 2, 1, infinite, 1'}),
    {type:7,name:'enter',cssRules:[{keyText:'0%',style:rule('',{opacity:'1'}).style},{keyText:'100%',style:rule('',{opacity:'0'}).style}]},
    {type:7,name:'blur',cssRules:[{keyText:'from',style:rule('',{filter:'none'}).style}]},
    {type:7,name:'rotate',cssRules:[{keyText:'to',style:rule('',{rotate:'45deg'}).style}]},
    {type:7,name:'glow',cssRules:[{keyText:'to',style:rule('',{opacity:'0'}).style}]},
    {type:7,name:'vanish',cssRules:[{keyText:'to',style:rule('',{filter:'url(https://outside.invalid)'}).style}]});
  const {css}=previewStyle({name:'demo',custom_css:'#chat{animation:enter 1s forwards}@keyframes enter{from{opacity:1}}'});
  expect(css).toContain('#chat{opacity:0;opacity:1;filter:none;');
  expect(css).not.toMatch(/45deg|outside\.invalid|display:none/);
});

it('does not expire ordinary themes or looping decorations on their own',()=>{
  const motion='@keyframes decoration{to{opacity:0}}';
  expect(hasIntroCandidate('body{color:red}')).toBe(false);
  expect(hasIntroCandidate(motion+'.badge{clear:both;animation:decoration 2s infinite}')).toBe(false);
  expect(hasIntroCandidate(motion+'.badge{animation:decoration 2s infinite both}')).toBe(false);
  expect(hasIntroCandidate(motion+'.badge{animation:decoration 2s both}')).toBe(true);
  expect(hasIntroCandidate(motion+'.badge{animation-name:decoration;animation-fill-mode:forwards}')).toBe(true);
});

it('pins only ratio-based portrait cards to the SVG snapshot viewport, following the mobile width',()=>{
  const selector='#chat .mes[is_system="false"] > .mesAvatarWrapper > .avatar';
  const base=selector+'{width:min(280px, 64vw);height:auto;aspect-ratio:2 / 3;}';
  const source=base+'@media (max-width:700px){'+selector+'{width:min(210px,48vw)}}';
  fixture(rule(selector,{width:'min(280px, 64vw)',height:'auto','aspect-ratio':'2 / 3'}),
    {type:4,conditionText:'(max-width: 700px)',cssRules:[rule(selector,{width:'min(210px, 48vw)'})]});
  expect(hasSnapshotPortrait(source)).toBe(true);
  const {css}=previewStyle({name:'demo',custom_css:source});
  expect(css).toContain(base);
  expect(css).toContain(':where(svg:root) '+selector+'{width:min(210px, calc(48 * var(--stn-snapshot-vw)));height:calc(min(210px, calc(48 * var(--stn-snapshot-vw))) * 3 / 2)}');
  for (const other of [base.replace('height:auto','height:120px'),base.replace('64vw','64%'),base.replace('#chat','#gallery'),base.replace('2 / 3','auto')]) {
    expect(hasSnapshotPortrait(other)).toBe(false);
    expect(previewStyle({name:'demo',custom_css:other}).css).not.toContain('--stn-snapshot-vw');
  }
});
