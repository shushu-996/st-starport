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
  const css = ':root{'+vars+';'+extra+';--mainFontSize:'+15*scale+'px;--avatar-base-border-radius-round:'+(theme.avatar_style === 1 ? '5px' : theme.avatar_style === 2 ? '0px' : theme.avatar_style === 3 ? '10px' : '50%')+'}'+rules+(overrides.length?':root{'+overrides.join(';')+'}':'');
  return {palette,css,hasPalette,hasStyle:matched||rules.length>0,custom:!!custom||!!theme.builtin_stylesheet, cssApplied:!!rules};
}
