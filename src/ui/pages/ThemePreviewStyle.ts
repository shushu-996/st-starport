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
const selectors = new Set([
  'body','#sheld','#chat','#chat .mes','.mes','.mes_block','.mes_text','.mes_text p','.mes_text em','.mes_text i','.mes_text q',
  '.mes[is_user="true"]','.mes[is_user="false"]','.mes[is_user="true"] .mes_text','.mes[is_user="false"] .mes_text',
  '.mesAvatarWrapper','.mes_buttons','.ch_name','.name_text','.timestamp','.avatar','.avatar img','.mes .avatar',
  '#top-bar','#top-settings-holder','.drawer-content','#form_sheld','#send_form','#send_textarea','#send_but','#options_button',
  '#left-nav-panel','#right-nav-panel','#openai_api-presets','#settings_preset_openai','#range_block_openai','.range-block',
  '.inline-drawer-header','.menu_button','.text_pole','select','textarea','input','.character_select','.character_select .avatar',
  '#rm_characters_block','#rm_print_characters_block','#character_search_bar','.character_name_block','.ch_description','.tag',
]);
const numeric = {
  'font-size':[10,28], 'border-radius':[0,80], padding:[0,32], 'letter-spacing':[0,4],
} as const;
function safeDecl(key:string, val:string) {
  if (['color','background','background-color','border-color'].includes(key)) {
    const c = /^var\(--SmartTheme(?:BlurTint|ChatTint|Body|Em|Quote|UserMesBlurTint|BotMesBlurTint|Underline|Shadow|Border)Color\)$/.test(val) ? val : literalColor(val);
    if (c) return (key === 'background' ? 'background-color' : key) + ':' + c;
  }
  if (Object.hasOwn(numeric,key) && /^\d{1,2}(?:\.\d{1,2})?px$/.test(val)) {
    const [min,max] = numeric[key as keyof typeof numeric];
    if (parseFloat(val) >= min && parseFloat(val) <= max) return key + ':' + val;
  }
  if (key === 'font-weight' && /^(?:[1-9]00|normal|bold)$/.test(val)) return key + ':' + val;
  if (key === 'line-height' && /^(?:1(?:\.\d{1,2})?|2(?:\.[0-5])?)$/.test(val)) return key + ':' + val;
  if (key === 'font-style' && /^(?:normal|italic)$/.test(val)) return key + ':' + val;
  return '';
}
export function previewStyle(theme:StTheme, mod?:Partial<PreviewPalette>) {
  const palette = {} as PreviewPalette;
  const custom = typeof theme.custom_css === 'string' ? theme.custom_css.slice(0,196608).trim() : '';
  let matched = false;
  for (const k of keys) {
    const raw = literalColor(theme[fields[k][0]]);
    if (raw) matched = true;
    palette[k] = raw ?? fields[k][2];
  }
  // Fixed budgets: large base64 files must not become a second theme loader.
  const rules: string[] = [];
  const cssColors = new Map<string,string>();
  const sections = custom.split('*/',1200).map(s=>s.split('/*',1)[0]).join(' ').split('}',1200);
  for (const section of sections) {
    const idx = section.lastIndexOf('{');
    if (idx < 0 || section.length > 4096) continue;
    const targets = section.slice(0,idx).split(',',10).map(s=>s.trim().replace(/\[is_user='(true|false)'\]/g,'[is_user="$1"]'));
    const accepted = targets.filter(s=>selectors.has(s));
    const root = targets.some(s=>s===':root'||s==='html'||s==='body');
    if (!root && !accepted.length) continue;
    const declarations:string[]=[];
    for (const part of section.slice(idx+1).split(';',64)) {
      const colon = part.indexOf(':');
      if (colon < 1) continue;
      const key = part.slice(0,colon).trim(), value = part.slice(colon+1).trim().replace(/!important$/i,'').trim();
      if (root && /^--SmartTheme(?:UserMesBlurTint|BotMesBlurTint|Underline|Shadow|Border)Color$/.test(key)) {
        const color = literalColor(value);
        if (color) cssColors.set(key,color);
        continue;
      }
      const variable = root && keys.find(k=>fields[k][1] === key);
      if (variable) {
        const color = literalColor(value);
        if (color) { palette[variable]=color; matched=true; }
      } else if (accepted.length) {
        const decl = safeDecl(key,value);
        if (decl) declarations.push(decl+'!important');
      }
    }
    if (declarations.length) rules.push(accepted.join(',')+'{'+declarations.join(';')+'}');
    if (rules.length >= 160) break;
  }
  for (const k of keys) {
    const override = literalColor(mod?.[k]);
    if (override) { palette[k] = override; matched = true; }
  }
  const hasPalette = matched;
  const extra = [
    ['border_color','Border','color-mix(in srgb,var(--SmartThemeBodyColor) 18%,transparent)'],
    ['underline_text_color','Underline','var(--SmartThemeBodyColor)'],
    ['user_mes_blur_tint_color','UserMesBlurTint','transparent'],
    ['bot_mes_blur_tint_color','BotMesBlurTint','transparent'],
    ['shadow_color','Shadow','transparent'],
  ].map(([field,id,fallback])=>{
    const value = cssColors.get('--SmartTheme'+id+'Color') ?? literalColor(theme[field]);
    if (value) matched = true;
    return '--SmartTheme'+id+'Color:'+(value ?? fallback);
  }).join(';');
  const vars = keys.map(k=>fields[k][1]+':'+palette[k]).join(';');
  const scale = typeof theme.font_scale === 'number' && Number.isFinite(theme.font_scale) ? Math.max(.75,Math.min(1.55,theme.font_scale)) : 1;
  const css = ':root{'+vars+';'+extra+';--mainFontSize:'+15*scale+'px;--avatar-base-border-radius-round:'+(theme.avatar_style === 1 ? '5px' : theme.avatar_style === 2 ? '0px' : theme.avatar_style === 3 ? '10px' : '50%')+'}'+rules.join('');
  return {palette,css,hasPalette,hasStyle:matched||rules.length>0,custom:!!custom};
}
