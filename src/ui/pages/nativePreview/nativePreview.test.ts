import {describe,expect,it} from 'vitest';
import {nativeDocument} from './index';
import {previewStyle} from '../ThemePreviewStyle';
import {staticDeclaration} from '../ThemePreviewCss';

describe('offline host samples', () => {
  for (const trt of [false,true]) {
    it('reflects native generated/user/last-row states on '+(trt?'TRT':'Luker'),async()=>{
      const t={name:'sample',timer_enabled:true,message_token_count_enabled:true,show_swipe_num_all_messages:true};
      const sample=await nativeDocument(t,'',0,trt);
      expect(sample.match(/class="mes_timer">\d+\.\ds</g)).toHaveLength(4);
      expect(sample.match(/class="tokenCounterDisplay">\d+t</g)).toHaveLength(7);
      expect(sample.match(/class="swipes-counter">1\u200b\/\u200b1</g)).toHaveLength(3);
      expect(sample.match(/class="mes last_mes last_swipe swipes_visible" swipeid="1"[^>]*mesid="6" is_user="false"/g)).toHaveLength(1);
      expect(sample).toMatch(/mesid="1" is_user="true"[^>]*>.*?class="mes_timer"><\/div>/);
      for (const theme of [{name:'plain'},{...t,timer_enabled:false,message_token_count_enabled:false,show_swipe_num_all_messages:false}]) {
        const off=await nativeDocument(theme,'',0,trt);
        expect(off).not.toMatch(/class="(?:mes_timer|tokenCounterDisplay)">\d/);
        expect(off.match(/class="swipes-counter">\d/g)).toHaveLength(1);
        expect(off).toContain('class="swipes-counter">2\u200b/\u200b2<');
      }
    });
    it('shows just one closed synthetic header for decorated themes on '+(trt?'TRT':'Luker'),async()=>{
      const t={name:'sample'};
      const page=await nativeDocument(t,'.mes_reasoning_header::after{content:var(--caption)}',0,trt);
      expect(page.match(/class="mes reasoning"/g)).toHaveLength(1);
      expect(page).toMatch(/class="mes reasoning"[^>]*mesid="0" is_user="false"/);
      expect(page.match(/<details class="mes_reasoning_details" data-state="done" data-has-content="true" inert>/g)).toHaveLength(1);
      expect(await nativeDocument(t,'.mes_reasoning_header{color:red}',0,trt)).not.toContain('class="mes reasoning"');
    });
    it('keeps authentic ' + (trt?'TRT':'Luker') + ' controls and isolates the fixtures',async()=>{
      const theme={name:'private-title',custom_css:'@import "https://excluded.invalid";',chat_display:1, avatar_style:3,
        builtin_stylesheet:'css/themes/lens.css',main_text_color:'#d3d3d3',secret:'private-value'};
      const {css}=previewStyle(theme);
      for (const tab of [0,1,2]) {
        const page=await nativeDocument(theme,css,tab,trt);
        expect(page).toContain('data-theme-palette="night"');
        expect(page).toContain('--lt-radius:');
        expect(page).toContain('bubblechat rounded-avatars');
        expect(page).toContain('*,*::before,*::after{animation:none!important;transition:none!important}');
        expect(page).toContain("default-src 'none'");
        expect(page).toContain("connect-src 'none'");
        expect(page).toContain("script-src 'none'");
        expect(page).toContain('data:font/woff2;base64,');
        expect(page).not.toMatch(/<(?:script|iframe|link|form|object|embed|base)\b|\son\w+=|\shref=|@import|private-title|private-value|excluded\.invalid/i);
        expect(page).not.toMatch(/url\((?!data:font\/woff2;)/i);
        expect(page).not.toMatch(/__(?:RIGHT|LEFT|MODE|INPUT|AVATAR\d)__/);
        expect(page).toContain('id="sheld"');
        expect(page.includes('id="sheld" style="display:none!important" inert')).toBe(tab!==0);
        expect(page).toContain('id="settings_preset_openai"');
        expect(page).toContain('id="rm_print_characters_block"');
        expect(page.includes('tt-control-shell interactable character_select')).toBe(trt);
        expect(page).toMatch(new RegExp('id="left-nav-panel" class="[^"]*'+(tab===1?'open':'closed')+'Drawer'));
        expect(page).toMatch(new RegExp('id="right-nav-panel" class="[^"]*'+(tab===2?'open':'closed')+'Drawer'));
      }
    });
  }
  it('only writes known palette IDs from the bundled Lens metadata',async()=>{
    const t={name:'sample',builtin_stylesheet:'css/themes/lens.css'};
    expect(await nativeDocument({...t,palettes:{default:'paper'}},'',0,false)).toContain('data-theme-palette="paper"');
    expect(await nativeDocument({...t,palettes:{default:'auto',auto:{dark:'ink'}}},'',0,false)).toContain('data-theme-palette="ink"');
    expect(await nativeDocument({...t,palettes:{default:'invalid-value'}},'',0,false)).not.toContain('invalid-value');
  });
  it('does not resolve an unrecognized author URL or inject runtime options',async()=>{
    const page=await nativeDocument({name:'x',builtin_stylesheet:'https://excluded.invalid/lens.css',chat_width:'private-value'},'',0,false);
    expect(page).not.toContain('excluded.invalid');
    expect(page).not.toContain('private-value');
    expect(page).not.toContain('--lt-radius:');
    expect(page).toContain('--sheldWidth:50vw');
  });
});

it('accepts only LF escapes in whole quoted captions, never other escapes or resources',()=>{
  for (const key of ['content','--caption']) {
    for (const s of ['"昼\\a夜"',"'one\\A two'",'"A\\00000AB"']) expect(staticDeclaration(key,s)).toBe(true);
    for (const s of ['"a\\ab"','"\\61"','"\\a \\00"','"\\a" "b"','"\\a \\22"','"\\a </style>"','"\\a url(x)"',
      '"\\a https://test.invalid"','"\\a /*comment*/"','\\a unquoted','"\\a '+'a'.repeat(512)+'"']) {
      expect(staticDeclaration(key,s)).toBe(false);
    }
  }
  expect(staticDeclaration('background','"a\\a b"')).toBe(false);
});

it('limits display-only CSP exceptions to exact HTTPS raster paths and keeps snapshots local',async()=>{
  const t={name:'demo'},url='https://img.example.org/frame.png';
  const viewer=await nativeDocument(t,'',0,false,[{url,slot:0},{url:url+'?q=1',slot:1},{url:'https://other.example.org/art.svg',slot:2}]);
  expect(viewer).toContain('img-src data: '+url+';');
  expect(viewer).toContain('content="no-referrer"');
  expect(viewer).toContain("script-src 'none'");
  expect(viewer).toContain("connect-src 'none'");
  expect(viewer).not.toMatch(/\?q=1|other\.example/);
  expect(await nativeDocument(t,'',0,false)).not.toContain(url);
});

it('uses host composer selectors and only synthetic floor attributes for captions',async()=>{
  for (const trt of [false,true]) {
    const html=await nativeDocument({name:'test'},'',0,trt);
    expect(html).toContain('placeholder="输入想发送的消息，或输入 /? 获取帮助"');
    expect(html.match(/id="extensionsMenuButton"/g)).toHaveLength(1);
  }
  expect(staticDeclaration('content','var(--prefix) attr(mesid) var(--suffix)')).toBe(true);
  for (const v of ['attr(src)','attr(mesid url)','attr(mesid) attr(title)','attr(mesid, url(x))']) {
    expect(staticDeclaration('content',v)).toBe(false);
  }
  expect(staticDeclaration('--caption','attr(mesid)')).toBe(false);
});
