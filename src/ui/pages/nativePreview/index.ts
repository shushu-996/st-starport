/// <reference types="vite/client" />
import type { StTheme } from '../../../look/look';
import { staticAssetUrl, maxImages } from './assets';
import { avatars } from './avatars';
import extraSymbols from './extraSymbols.css.txt?raw';
import license from './FA-LICENSE.txt?raw';

export const hasLens = (theme: StTheme) => theme.builtin_stylesheet === 'css/themes/lens.css';

const lensPalettes = {night:'夜空', mist:'晨雾', ink:'墨玉', paper:'素笺'} as const;
// Only metadata bundled with the selected theme; never read the user's saved mode.
export function lensPalette(t: StTheme) {
  const meta = t.palettes as {default?: unknown; auto?: {dark?: unknown; light?: unknown}} | undefined;
  const dark = typeof matchMedia !== 'function' || matchMedia('(prefers-color-scheme: dark)').matches;
  const value = meta?.default === 'auto' ? (dark ? meta.auto?.dark : meta.auto?.light) : meta?.default;
  const key = typeof value === 'string' && Object.hasOwn(lensPalettes,value) ? value as keyof typeof lensPalettes : 'night';
  return {key, label:lensPalettes[key]};
}

function bounded(value: unknown, fallback: number, min: number, max: number) {
  return typeof value === 'number' && Number.isFinite(value) ? Math.min(max, Math.max(min, value)) : fallback;
}

function classes(t: StTheme) {
  return [
    t.chat_display === 1 ? 'bubblechat' : t.chat_display === 2 ? 'documentstyle' : '',
    t.avatar_style === 1 ? 'big-avatars' : t.avatar_style === 2 ? 'square-avatars' : t.avatar_style === 3 ? 'rounded-avatars' : '',
    t.fast_ui_mode && 'no-blur', t.noShadows && 'noShadows', t.hideChatAvatars_enabled && 'hideChatAvatars',
    t.timestamps_enabled === false && 'no-timestamps', t.mesIDDisplay_enabled === false && 'no-mesIDDisplay',
    t.hotswap_enabled === false && 'no-hotswap', !t.timer_enabled && 'no-timer', !t.timestamp_model_icon && 'no-modelIcons',
    !t.message_token_count_enabled && 'no-tokenCount', t.expand_message_actions && 'expandMessageActions',
    t.show_swipe_num_all_messages && 'swipeAllMessages',
  ].filter(Boolean).join(' ');
}

// Both host excerpts contain the same seven synthetic messages. Native
// themes lay out whole cards via :empty, :has() and .last_mes. Populate
// the slots just as the host would, never from a real chat or theme text.
function sampleMessages(body:string, t:StTheme) {
  const rows=body.split('<div class="mes"');
  const tokens=[56,23,54,7,37,8,42];
  const seconds=['3.2','','2.8','','2.1','','2.4'];
  for (let i=1;i<rows.length;i++) {
    const last=i===rows.length-1;
    const bot=/^[^>]*is_user="false"/.test(rows[i]);
    let row=(last ? '<div class="mes last_mes last_swipe swipes_visible" swipeid="1"' : '<div class="mes" swipeid="0"')+rows[i];
    if (bot && t.timer_enabled===true && seconds[i-1]) {
      row=row.replace('<div class="mes_timer"></div>','<div class="mes_timer">'+seconds[i-1]+'s</div>');
    }
    if (t.message_token_count_enabled===true && tokens[i-1]) {
      row=row.replace('<div class="tokenCounterDisplay"></div>','<div class="tokenCounterDisplay">'+tokens[i-1]+'t</div>');
    }
    if (bot && (last || t.show_swipe_num_all_messages===true)) {
      row=row.replace('<div class="swipes-counter"></div>','<div class="swipes-counter">'+(last?'2\u200b/\u200b2':'1\u200b/\u200b1')+'</div>');
    }
    rows[i]=row;
  }
  return rows.join('');
}

// CSS is the output of previewStyle, never theme.custom_css. Only constant
// import targets: a theme filename must never become a URL or module path.
export async function nativeDocument(t: StTheme, css: string, tab: number, trt: boolean, displayImages: readonly {url:string;slot:number}[] = [], chatPortrait?:()=>string|undefined) {
  const [host, lens] = await Promise.all([
    trt ? import('./trt') : import('./luker'),
    hasLens(t) ? import('./lens.css.txt?raw').then(m => m.default) : '',
  ]);
  // Some themes put artwork or captions on the collapsed reasoning header.
  // Give only the first synthetic assistant row that state. No chat data.
  let sample = sampleMessages(host.body,t);
  if (/\.mes_reasoning_(?:header(?:_block|_title)?|summary|details)::?(?:before|after)\b/.test(css)) {
    sample = sample.replace('<div class="mes"', '<div class="mes reasoning" data-reasoning-state="done"')
      .replace('<details class="mes_reasoning_details">', '<details class="mes_reasoning_details" data-state="done" data-has-content="true" inert>');
  }
  // Only the visible chat frame opts in, after module loading. Do not
  // replace portraits in the character picker or in any cached document.
  // Remote fallback art takes precedence: CSS selectors must not be able
  // to turn private portrait attributes into conditional network requests.
  const photo=tab===0 && displayImages.length===0 ? chatPortrait?.() : undefined;
  if (photo && photo.length<1800000 && /^data:image\/jpeg;base64,[a-zA-Z0-9+/]+={0,2}$/.test(photo)) {
    sample=sample.replaceAll('<div class="mesAvatarWrapper"><div class="avatar"><img src="__AVATAR0__">',
      '<div class="mesAvatarWrapper"><div class="avatar"><img src="'+photo+'">');
  }
  // The chat and composer share #sheld. Keep its structure for :has()
  // selectors, but never paint it behind a translucent drawer.
  if (tab===1 || tab===2) sample=sample.replace('<div id="sheld">','<div id="sheld" style="display:none!important" inert>');
  const body = sample.replace('__MODE__', classes(t))
    .replace('__INPUT__', t.compact_input_area ? 'compact' : '')
    .replaceAll('__LEFT__', tab === 1 ? 'open' : 'closed')
    .replaceAll('__RIGHT__', tab === 2 ? 'open' : 'closed')
    .replaceAll('__AVATAR0__', avatars[0]).replaceAll('__AVATAR1__', avatars[1]);
  // The bundled font subset lacks the native wand. Themes can replace it.
  const vars = ':where(#extensionsMenuButton)::before{content:"✧"}:root{--sheldWidth:' + bounded(t.chat_width, 50, 25, 100) + 'vw;--fontScale:'
    + bounded(t.font_scale, 1, .75, 1.55) + ';--blurStrength:' + bounded(t.blur_strength, 0, 0, 24)
    + ';--shadowWidth:' + bounded(t.shadow_width, 0, 0, 6) + '}';
  // Never populated for thumbnails. Only the isolated, credentialless
  // viewer may display these exact HTTPS image paths, not their CSS or JS.
  const direct=displayImages.slice(0,maxImages).filter(({url,slot})=>Number.isInteger(slot) && slot>=0 && slot<maxImages &&
    staticAssetUrl(url) && /\.(?:png|jpe?g|webp|gif)$/i.test(url));
  const allowed=direct.map(({url})=>' '+url).join('');
  if (direct.length) css+=':root{'+direct.map(({url,slot})=>'--stn-preview-img-'+slot+':url("'+url+'")').join(';')+'}';
  // Bundled drawer transitions can still fire during initial layout, even
  // with all author motion resolved. Freeze only this isolated document.
  css+='\n*,*::before,*::after{animation:none!important;transition:none!important}';
  const csp = "default-src 'none'; script-src 'none'; style-src 'unsafe-inline'; img-src data:"+allowed+"; font-src data:; connect-src 'none'; base-uri 'none'; object-src 'none'; frame-src 'none'; form-action 'none'";
  return '<!doctype html><html lang="zh-CN"' + (lens ? ' data-theme-palette="'+lensPalette(t).key+'"' : '') + '><head><meta charset="utf-8">'
    + '<meta http-equiv="Content-Security-Policy" content="' + csp + '"><meta name="referrer" content="no-referrer">'
    + '<meta name="viewport" content="width=device-width, initial-scale=1">'
    + '<style>/* ' + license + ' */\n' + host.css + extraSymbols + '\n' + vars + '\n' + lens + '</style>'
    + '<style>' + css.replaceAll('<', '\\3c ') + '</style></head>' + body + '</html>';
}
