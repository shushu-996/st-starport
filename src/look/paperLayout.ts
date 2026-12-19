import { batch, computed, signal } from '@preact/signals';
import { readingInks, warmBlackInk, type ReadingInk } from '../core/readingPalette';
import { customPaperLayout } from './storePolicy';
import { legacyPreferences, oldPaperSheet } from './legacyPaper';
import { syncPaperImages } from './paperImages';

type Props = Pick<CSSStyleDeclaration,'getPropertyValue'>;
const toneIds = [...Object.keys(readingInks), 'warmblack'];
const validTone = (colors: object, value: unknown): value is string =>
  typeof value === 'string' && Object.hasOwn(colors,value);
const safeId = (value: string) => /^[a-z][a-z0-9-]{0,47}$/.test(value) ? value : '';
const read = (css: Props | null, key: string) => css?.getPropertyValue('--stn-' + key).trim() || '';
const layout = (value: string) => value === 'row' || value === 'stack' ? value : 'center';
export const headerLayouts = {center:'居中双行', row:'姓名日期同行', stack:'靠左双行'};
export const headerLayout = signal<keyof typeof headerLayouts>('center');
export const paperTone = signal('frost');
export const quietPaper = signal(false);
export const legacyPaperLoaded = signal(false);

// Optional capabilities have inert defaults. All art, text labels specific to
// a theme, and the colour relationships remain in the installed stylesheet.
export function describePaper(css: Props | null) {
  const get = (key: string) => read(css,key);
  const on = (key: string) => get(key) === 'on';
  const text = (key: string) => get(key).slice(0,120);
  const number = (key: string, min: number, max: number) => {
    const value = Number(get(key));
    return Number.isFinite(value) && value >= min && value <= max ? value : 0;
  };
  const name = text('palette-name');
  const id = safeId(get('paper-id'));
  const portraitLabel = id ? text('portrait-label') : '';
  const colors: Record<string,{label:string;paper:string;ink:string;accent:string;family:string;reading:ReadingInk}> = {};
  if (name) for (const tone of toneIds) {
    const prefix = 'tone-' + tone + '-';
    const color = (part: string) => {
      const value = get(prefix + part);
      return /^#[0-9a-f]{6}$/i.test(value) ? value : '';
    };
    // A theme must supply its own warm-black surface. Older packages keep
    // their original slots, including any custom name for twilight.
    if (tone === 'warmblack' && !color('paper')) continue;
    const fallback = tone === 'warmblack' ? warmBlackInk : readingInks[tone];
    colors[tone] = {
      label:text(prefix+'label').slice(0,12), paper:color('paper'), ink:color('ink'), accent:color('accent'), family:text(prefix+'ink-name'),
      reading:{body:color('body') || fallback.body, em:color('em') || fallback.em, quote:color('quote') || fallback.quote},
    };
  }
  return {
    id, name, colors, replyFooter:on('reply-footer'), replyTools:on('reply-tools'), turnSky:on('turn-sky'), desktopTurns:on('desktop-turns'), portraitLabel, portrait:portraitLabel ? id : '',
    defaultTone:validTone(colors,get('default-tone')) ? get('default-tone') : 'frost',
    shortcuts:get('shortcuts') !== 'native', stats:get('floor') !== 'native',
    reading:!!name && on('paper-reading'), followDayInks:on('follow-day-inks'), headers:on('header-layouts'),
    emptyStrip:get('side-strip') === 'empty', sideArt:on('side-art'), skipTint:get('shelf-tint') === 'none',
    companion:on('companion'), label:text('companion-label'), motion:[...text('companion-motion')].slice(0,12).join(''),
    placeholder:text('composer-placeholder'), notices:get('notice-art').split(/\s+/,16).filter(safeId),
    clock:get('thought') === 'clock', cycle:number('thought-cycle',100,60000) || 1000,
    chatSize:number('paper-chat-size',8,72), desktopSize:number('paper-desktop-size',8,72),
    floorLabel:text('floor-label'), floorDescription:text('floor-description'),
  };
}
export const paperProfile = signal(describePaper(null));
export const paperLayout = computed(() => customPaperLayout.value);
export const paperShortcuts = computed(() => paperLayout.value && paperProfile.value.shortcuts);
export const paperStats = computed(() => paperLayout.value && paperProfile.value.stats);
export const paperPalette = computed(() => paperProfile.value.name);
export const paperReading = computed(() => paperProfile.value.reading);
export const mountedPapers = computed(() => paperProfile.value.colors);

function set(root: HTMLElement, key: string, value?: string) {
  if (root.dataset[key] === value) return;
  if (value) root.dataset[key] = value;
  else delete root.dataset[key];
}
function storageKey(p: ReturnType<typeof describePaper>) {
  return 'st-starport.paper.' + (p.id ? 'id:' + p.id : p.name);
}
function applyPalette(root: HTMLElement, save = false) {
  const p = paperProfile.peek();
  const tone = paperTone.peek(), quiet = quietPaper.peek(), header = headerLayout.peek();
  set(root,'stnTone',p.name ? tone : undefined);
  set(root,'stnInk',p.colors[tone]?.family || undefined);
  set(root,'stnHeader',p.headers ? header : undefined);
  root.toggleAttribute?.('data-stn-quiet',!!p.name && quiet);
  if (save && (p.name || p.id)) try {
    root.ownerDocument.defaultView?.localStorage.setItem(storageKey(p),JSON.stringify({tone, quiet, header}));
  } catch { /* Session only. */ }
}
export function changePaperPalette(root: HTMLElement, tone: string, quiet: boolean, save = true) {
  if (!paperPalette.peek() || !validTone(paperProfile.peek().colors,tone)) return;
  batch(() => {
    paperTone.value = tone;
    quietPaper.value = quiet;
    applyPalette(root,save);
    syncPaperImages(root,getComputedStyle(root));
  });
}
export function setHeaderLayout(doc: Document, value: string) {
  if (!paperProfile.peek().headers) return;
  headerLayout.value = layout(value);
  applyPalette(doc.documentElement,true);
}

// Shared by the real host and the standalone preview. A stylesheet opts in
// explicitly. No theme name or store ID determines which layout is mounted.
export function syncCustomPaper(compact: boolean, root: HTMLElement, enabled = true) {
  const css = enabled && typeof getComputedStyle === 'function' ? getComputedStyle(root) : null;
  const paper = read(css,'template') === 'paper';
  const desktop = paper && !compact && read(css,'paper-desktop') === 'on';
  const active = paper && (compact || desktop);
  const style = active ? css : null;
  const shared = read(style,'controls') === 'shared';
  const dock = compact && read(style,'dock');
  const changed = paper !== (root.dataset.stnTemplate === 'paper');
  set(root,'stnTemplate',paper ? 'paper' : undefined);
  set(root,'stnControls',shared ? 'shared' : undefined);
  set(root,'stnFrames',shared ? 'shared' : undefined);
  set(root,'stnDock',dock === 'floating' || dock === 'framed' ? dock : undefined);
  set(root,'stnPresetIcons',read(style,'preset-icons') === 'font' ? 'font' : undefined);
  set(root,'stnUsageAlign',read(style,'usage-align') === 'text' ? 'text' : undefined);
  set(root,'stnFolderArt',read(style,'folder-art') === 'on' ? 'on' : undefined);
  root.ownerDocument?.body?.classList.toggle('stn-paper-desktop',desktop);
  const p = describePaper(style);
  const previous = paperProfile.peek();
  set(root,'stnPaperId',p.id || undefined);
  set(root,'stnSideArt',p.sideArt ? 'on' : undefined);
  batch(() => {
    legacyPaperLoaded.value = !!css && !paper && oldPaperSheet(css);
    customPaperLayout.value = active;
    // A repeated UI_THEME_CHANGED must not restart an in-flight companion.
    if (JSON.stringify(previous) !== JSON.stringify(p)) paperProfile.value = p;
    if (p.name !== previous.name || p.id !== previous.id || p.defaultTone !== previous.defaultTone ||
        !!p.colors.warmblack !== !!previous.colors.warmblack) {
      let saved;
      try {
        if (p.name || p.id) {
          const storage = root.ownerDocument.defaultView?.localStorage;
          saved = JSON.parse(storage?.getItem(storageKey(p)) || 'null') ?? legacyPreferences(p.id,storage);
        }
      } catch { /* Defaults for unavailable or malformed preferences. */ }
      paperTone.value = validTone(p.colors,saved?.tone) ? saved.tone : p.defaultTone;
      quietPaper.value = saved?.quiet === true;
      headerLayout.value = layout(saved?.header);
    }
    applyPalette(root);
    syncPaperImages(root,style);
  });
  if (changed) root.ownerDocument?.dispatchEvent(new Event('stn-template-change'));
  return paperProfile.peek();
}
