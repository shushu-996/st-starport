import {describe,it,expect} from 'vitest';
import {literalColor,previewStyle} from './ThemePreviewStyle';
describe('isolated theme sample',()=>{
  it('reads a subset of native fields and CSS, preferring studio overrides',()=>{
    const r=previewStyle({name:'海',main_text_color:'#333',custom_css:':root{--SmartThemeBodyColor:#eee;--SmartThemeEmColor:rgb(1, 2, 3)}.mes_text q {color:#fed; font-size:16px;}'},{mainText:'#abc'});
    expect(r.palette.mainText).toBe('#abc'); expect(r.palette.italicsText).toBe('rgb(1, 2, 3)');
    expect(r.css).toContain('.mes_text q{color:#fed!important;font-size:16px!important}');
  });
  it('does not pass through resource references, raw selectors or arbitrary text',()=>{
    const r=previewStyle({name:'x',main_text_color:'red;other',custom_css:'@import "external"; .mes_text{background:url(external);display:none}.avatar{padding:90px}.unknown{color:#eef}'});
    expect(r.hasStyle).toBe(false); expect(r.css).not.toMatch(/external|display|unknown|url|@import|90px/);
    expect(literalColor('var(--x)')).toBeUndefined(); expect(literalColor('rgba(5,6,7,.5)')).toBe('rgba(5,6,7,.5)');
  });
  it('limits work and displays missing styles honestly',()=>{
    expect(previewStyle({name:'x',custom_css:' '.repeat(300000)+'not supported'}).hasStyle).toBe(false);
    expect(previewStyle({name:'x',custom_css:'x'.repeat(300000)+'}.mes {padding: 2px}'}).hasStyle).toBe(false);
  });
});

import {previewDocument} from './ThemePreviewScenes';
describe('native-only HTML scenes', () => {
  const theme = {name:'not-a-host-record',chat_display:1,custom_css:'/* colors */ :root{--SmartThemeUserMesBlurTintColor:#def} .mes_text {color:var(--SmartThemeBodyColor)}'};
  const s = previewStyle(theme);
  it('uses the same scriptless document for both hosts and no source names',()=>{
    for (const trt of [true,false]) {
      const chat=previewDocument(theme,s.css,0,trt);
      expect(chat).toContain('class="bubblechat"');
      expect(chat).toContain('--SmartThemeUserMesBlurTintColor:#def');
      expect(chat).toContain('color:var(--SmartThemeBodyColor)!important');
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
