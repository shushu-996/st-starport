import {previewCssLimit,staticThemeCss} from './ThemePreviewCss';
import type { StTheme } from '../../look/look';

// Never attach the source stylesheet to any document. Only narrowly recognised literal
// values are carried across into the static, script-free examples.
const fields = {
  blurTint:['blur_tint_color','--SmartThemeBlurTintColor','#1b3147'],
  chatTint:['chat_tint_color','--SmartThemeChatTintColor','#15283a'],
  mainText:['main_text_color','--SmartThemeBodyColor','#e7edef'],
  italicsText:['italics_text_color','--SmartThemeEmColor','#a9c1cf'],
  quoteText:['quote_text_color','--SmartThemeQuoteColor','#f4ce90'],
} as const;
export type PreviewPalette = Record<keyof typeof fields, string>;
const keys = Object.keys(fields) as (keyof PreviewPalette)[];
export function literalColor(raw: unknown): string | undefined {
  if (typeof raw !== 'string' || raw.length > 90) return;
  const s = raw.trim();
  if (!/^(?:#(?:[a-f0-9]{3,4}|[a-f0-9]{6}|[a-f0-9]{8})|(?:rgb|hsl)a?\([0-9.%+\s,/-]{3,70}\)|[a-z]{3,24})$/i.test(s)) return;
  if (/^(?:inherit|initial|unset|revert|currentcolor)$/i.test(s)) return;
  if (typeof CSS !== 'undefined') return CSS.supports('color', s) ? s : undefined;
  return /^(?:#|(?:rgb|hsl)a?\(|white$|black$|red$|blue$|transparent$)/i.test(s) ? s : undefined;
}
export function previewStyle(theme:StTheme, mod?:Partial<PreviewPalette>) {
  const palette = {} as PreviewPalette;
  const custom = typeof theme.custom_css === 'string' ? theme.custom_css.slice(0,previewCssLimit).trim() : '';
  const {css:rules, colors} = staticThemeCss(custom);
  let matched = false;
  const overrides:string[]=[];
  for (const k of keys) {
    const [field,variable,fallback]=fields[k];
    const override=literalColor(mod?.[k]);
    const raw = override ?? literalColor(colors.get(variable)) ?? literalColor(theme[field]);
    if (override) overrides.push(variable+':'+override+'!important');
    if (raw) matched = true;
    palette[k] = raw ?? fallback;
  }
  const hasPalette = matched;
  const extra = [
    ['border_color','Border','color-mix(in srgb,var(--SmartThemeBodyColor) 18%,transparent)'],
    ['underline_text_color','Underline','var(--SmartThemeBodyColor)'],
    ['user_mes_blur_tint_color','UserMesBlurTint','transparent'],
    ['bot_mes_blur_tint_color','BotMesBlurTint','transparent'],
    ['shadow_color','Shadow','transparent'],
  ].map(([field,id,fallback])=>{
    const value = literalColor(colors.get('--SmartTheme'+id+'Color')) ?? literalColor(theme[field]);
    if (value) matched = true;
    return '--SmartTheme'+id+'Color:'+(value ?? fallback);
  }).join(';');
  const vars = keys.map(k=>fields[k][1]+':'+palette[k]).join(';');
  const scale = typeof theme.font_scale === 'number' && Number.isFinite(theme.font_scale) ? Math.max(.75,Math.min(1.55,theme.font_scale)) : 1;
  const css = ':where(html){background-color:'+previewSurface(palette).paper+'}:root{'+vars+';'+extra+';--mainFontSize:'+15*scale+'px;--avatar-base-border-radius-round:'+(theme.avatar_style === 1 ? '5px' : theme.avatar_style === 2 ? '0px' : theme.avatar_style === 3 ? '10px' : '50%')+'}'+rules+(overrides.length?':root{'+overrides.join(';')+'}':'');
  return {palette,css,hasPalette,hasStyle:matched||rules.length>0,custom:!!custom||!!theme.builtin_stylesheet, cssApplied:!!rules};
}

// An opaque backing for transparent Tavern themes. No host CSS/DOM samples,
// wallpapers or account data: resolve only the selected theme's literal tints.
export function previewSurface(p:PreviewPalette) {
  const ctx=typeof document==='undefined' ? null : document.createElement('canvas').getContext('2d');
  const pixel=(s:string, fallback:number[])=>{
    if (!ctx || !literalColor(s)) return fallback;
    ctx.clearRect(0,0,1,1);ctx.fillStyle=s;ctx.fillRect(0,0,1,1);
    return Array.from(ctx.getImageData(0,0,1,1).data);
  };
  const mix=(base:number[],tint:number[],a:number)=>base.slice(0,3).map((c,i)=>Math.round(c*(1-a)+tint[i]*a));
  const color=(v:number[])=>'rgb('+v.slice(0,3).join(',')+')';
  const lum=(v:number[])=>v.slice(0,3).reduce((sum,c,i)=>{
    const n=c/255;
    return sum+[.2126,.7152,.0722][i]*(n<=.04045?n/12.92:Math.pow((n+.055)/1.055,2.4));
  },0);
  const white=[255,255,255],black=[20,22,26];
  const ink=pixel(p.mainText,[235,235,235,255]);
  const blur=pixel(p.blurTint,[0,0,0,0]),chat=pixel(p.chatTint,[0,0,0,0]);
  const backing=lum(ink)<.18?white:black;
  const paper=mix(mix(backing,chat,chat[3]/255),blur,blur[3]/255);
  const dark=lum(paper)<.18;
  const contrast=(v:number[])=> (Math.max(lum(paper),lum(v))+.05)/(Math.min(lum(paper),lum(v))+.05);
  const text=ink[3]>0 && contrast(ink)>=4.5 ? ink : dark?white:[0,0,0];
  const quiet=mix(paper,text,.83);
  return {paper:color(paper),ink:color(text),quiet:color(contrast(quiet)>=4.5?quiet:text),
    track:color(mix(paper,text,.13)),surface:color(mix(paper,dark?black:white,.6))};
}
