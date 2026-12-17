import { personaPack } from '../core/personaPack';
import { groupsOf } from '../core/archiveGroups';
/**
 * 全局工具箱的快速导入：拖进来或选几个文件，自动认出是预设、世界书、正则还是角色卡，
 * 聊天预设通过酒馆的预设管理器保存，只有勾选启用时才切换。
 * 插件用 Git 链接安装，走酒馆自己的安装流程（会先弹酒馆的第三方插件提醒）。
 */
import { importChatPreset } from './importChatPreset';
import { ctx, loaded, toast } from '../st/st';
import { refreshEnv } from './env/env';
import type { GlobalTab } from '../ui/views';

import { detectJson, scriptWaitsForTheme, type ImportKind } from '../core/importKind';
import { cardFromPng, looksLikeCardBook, summarizeCard, worldEntryCount, worldEntryPrints, type CardSummary } from '../core/cardFile';
import {
  listBonusBackupSelectableItems,
  parseBonusLibraryBackup,
  suggestBonusImportCategoryName,
} from '../core/illustBonus';
import type { ParsedAiImageMeta } from '../core/naiMeta';
import { inspectImageBlob } from './illust/naiInspect';
export type { ImportKind };

export const KIND_LABEL: Record<ImportKind, string> = {
  persona: 'User 人设',
  preset: '预设',
  world: '世界书',
  regex: '正则',
  character: '角色卡',
  theme: '美化',
  script: '酒馆助手脚本',
  nai_image: 'NAI 原图',
  bonus_library: '星绘番外词库',
  unknown: '认不出的文件',
};

export const KIND_TAB: Partial<Record<ImportKind, GlobalTab>> = { persona:'personas', preset: 'presets', world: 'worlds', regex: 'regex', theme: 'looks', script: 'scripts' };

/** What a file is, from its extension and (for JSON) its shape. */
export async function detectKind(file: File): Promise<ImportKind> {
  const name = file.name.toLowerCase();
  if (/\.(png|charx|byaf|ya?ml)$/.test(name)) return 'character';
  if (name.endsWith('.webp')) return 'nai_image';
  if (name.endsWith('.lorebook')) return 'world';
  if (!/\.(json|settings)$/.test(name)) return 'unknown';
  let j: unknown;
  try { j = JSON.parse(await file.text()); } catch { return 'unknown'; }
  return detectJson(j);
}

function feed(inputId: string, files: File[], event: 'change' | 'input'): boolean {
  const input = document.getElementById(inputId) as HTMLInputElement | null;
  if (!input) return false;
  const dt = new DataTransfer();
  for (const f of files) dt.items.add(f);
  input.files = dt.files;
  input.dispatchEvent(new Event(event, { bubbles: true }));
  return true;
}

const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));

/** Install a plugin from its Git link through ST's own installer. */
export async function installPlugin(url: string): Promise<boolean> {
  const fn = loaded.extensions?.installExtension;
  if (!fn) { toast('error', '插件没有安装。这个版本的酒馆不支持从这里装，请在「扩展 › 安装扩展程序」里装。', '安装插件'); return false; }
  const ok = await fn(url.trim(), false);
  return ok !== false;
}

// ------------------------------------------------------ import dialog ---
// 导入前先问一遍：要不要设成现在在用的、有没有作者链接和备注。

export interface ImportItem {
  file: File;
  kind: ImportKind;
  /** What to call it: the card's name, the preset / worldbook name it will get, the theme's name. */
  title: string;
  /** After import: switch to this preset / turn this book on globally / open this card. */
  activate: boolean;
  author: string;
  linkLabel: string;
  url: string;
  notes: string;
  /** Character cards: what is inside (name, built-in book, regex). */
  card?: CardSummary;
  /** Worldbooks: how many entries. */
  entries?: number;
  /** Worldbooks: fingerprints of the entries (to tell the card's own book from an extra one). */
  prints?: string[];
  /** Left out unless the user ticks it back on (e.g. the JSON copy of a PNG card). */
  skip?: boolean;
  /** Why it was left out (when skipped), or a detail for binding it to the card. */
  note?: string;
  /** Left out because it repeats this (a file name or the card name). */
  dupOf?: string;
  /** 美化: its custom CSS. Script: all its code. Used to pair a script with the 美化 it was made for. */
  code?: string;
  /** Script: made for this 美化 in the same batch (it only works while that 美化 is on), so it is on by default. */
  forTheme?: string;
  /** Worldbook: bind to the card imported in the same batch. Preset: make it that card's recommended preset. Theme: that card's 美化. */
  toCard?: boolean;
  /** Character cards: cards already in ST with the same name, most recently chatted first. `label` tells them apart. */
  sameName?: { avatar: string; label: string }[];
  /** Character cards: update this card in ST with the file (ST's own Replace: chats stay). Empty: add a new card. */
  replace?: string;
  /** NovelAI / AI 生图原图：识别到的画师串、角色分区与采样参数。 */
  naiMeta?: ParsedAiImageMeta;
}

/** 酒馆里已经有同名的卡：默认更新最近聊过的那张（聊天记录都在它上面）。`existing` 要按最近聊天排好。 */
export function markSameName(items: ImportItem[], existing: { avatar: string; name: string; label: string }[]): ImportItem[] {
  for (const it of items) {
    if (it.kind !== 'character' || !it.card) continue;
    const same = existing.filter((e) => e.name === it.card!.name).map(({ avatar, label }) => ({ avatar, label }));
    if (!same.length) continue;
    it.sameName = same;
    it.replace = same[0].avatar;
  }
  return items;
}

export async function prepareImport(files: File[]): Promise<ImportItem[]> {
  const out: ImportItem[] = [];
  for (const file of files) {
    const it: ImportItem = { file, kind: await detectKind(file), title: baseName(file), activate: false, author: '', linkLabel: '', url: '', notes: '' };
    try {
      if (it.kind === 'character') {
        const png = /.png$/i.test(file.name);
        const data = png ? cardFromPng(new Uint8Array(await file.arrayBuffer())) : /.json$/i.test(file.name) ? JSON.parse(await file.text()) : null;
        // 普通图片（没有角色卡数据）：进一步检测是否为带画师串/隐写水印的 NovelAI 原图
        if (png && data === null) {
          const nai = await inspectImageBlob(file).catch(() => null);
          if (nai) {
            it.kind = 'nai_image';
            it.naiMeta = nai;
          } else {
            it.kind = 'unknown';
            it.note = '这张图片里没有角色卡或 NAI 生图信息，会跳过。';
          }
        } else {
          it.card = summarizeCard(data) ?? undefined;
          if (it.card) it.title = it.card.name;
        }
      } else if (it.kind === 'nai_image') {
        const nai = await inspectImageBlob(file).catch(() => null);
        if (nai) {
          it.naiMeta = nai;
        } else {
          it.kind = 'unknown';
          it.note = '这张图片里未检测到 NovelAI 生图信息，会跳过。';
        }
      }
      if (it.kind === 'persona') {
        const people=personaPack(JSON.parse(await file.text()))?.personas ?? [];
        it.entries=people.length;
        if(people.length===1)it.title=String(people[0].name);
      }
      if (it.kind === 'world') { const j = JSON.parse(await file.text()); it.entries = worldEntryCount(j); it.prints = worldEntryPrints(j); }
      if (it.kind === 'theme') { const j = JSON.parse(await file.text()); it.title = String(j.name ?? it.title); it.code = String(j.custom_css ?? ''); }
      if (it.kind === 'script') {
        const j = JSON.parse(await file.text());
        const list = Array.isArray(j) ? j : [j];
        if (list.length === 1 && typeof list[0]?.name === 'string') it.title = list[0].name.trim() || it.title;
        const n = list.reduce((k: number, x: { scripts?: unknown[] }) => k + (Array.isArray(x?.scripts) ? x.scripts.length : 1), 0);
        if (n > 1) it.entries = n;
        const code = (x: { content?: unknown; scripts?: unknown[] }): string => [typeof x?.content === 'string' ? x.content : '', ...(Array.isArray(x?.scripts) ? x.scripts.map((y) => code(y as never)) : [])].join('\n');
        it.code = list.map(code).join('\n');
      }
      if (it.kind === 'regex') {
        const j = JSON.parse(await file.text());
        const list = Array.isArray(j) ? j : [j];
        if (list.length === 1 && list[0]?.scriptName) it.title = String(list[0].scriptName);
        else if (list.length > 1) it.entries = list.length;
      }
      if (it.kind === 'bonus_library') {
        const parsed = parseBonusLibraryBackup(await file.text());
        const selectable = listBonusBackupSelectableItems(parsed);
        it.entries = selectable.length;
        const suggested = suggestBonusImportCategoryName(file.name);
        it.title = suggested === '导入特典合集' ? '番外特典盲盒词库' : suggested;
      }
    } catch { /* unreadable: import as-is */ }
    out.push(it);
  }
  pairScripts(out);
  return relate(out);
}

/** 和美化一起来、只在那套美化下起作用的脚本：默认导入后就运行，不然美化只有一半。 */
function pairScripts(items: ImportItem[]): void {
  const themes = items.filter((i) => i.kind === 'theme' && i.code);
  for (const it of items) {
    if (it.kind !== 'script' || !it.code) continue;
    const t = themes.find((x) => scriptWaitsForTheme(it.code!, x.code!));
    if (t) { it.forTheme = t.title; it.activate = true; }
  }
}

/**
 * Files released together: a PNG and a JSON of the same card are one card (keep the PNG, it has
 * the avatar); a worldbook next to a single card is either the book the card already carries
 * (no need to import it) or one to bind to it; a preset next to it can become its recommended preset.
 */
export function relate(items: ImportItem[]): ImportItem[] {
  const byName = new Map<string, ImportItem[]>();
  for (const it of items) if (it.kind === 'character' && it.card) byName.set(it.card.name, [...(byName.get(it.card.name) ?? []), it]);
  for (const [name, group] of byName) {
    if (group.length < 2) continue;
    const keep = group.find((g) => /.png$/i.test(g.file.name)) ?? group[0];
    for (const g of group) if (g !== keep) { g.skip = true; g.dupOf = keep.file.name; g.note = `这和「${keep.file.name}」是同一张卡（${name}）。导入 PNG 就够了，它带头像。`; }
  }
  const cards = items.filter((i) => i.kind === 'character' && !i.skip);
  if (cards.length !== 1 || !cards[0].card) return items;
  const card = cards[0].card;
  for (const it of items) {
    if (it.kind === 'world') {
      if (looksLikeCardBook(card, baseName(it.file), it.entries ?? 0, it.prints)) {
        it.skip = true;
        it.dupOf = card.name;
        it.note = `这就是「${card.name}」自带的那本世界书，导入卡时会一起导入（卡里 ${card.bookEntries} 条，这个文件 ${it.entries ?? '?'} 条）。`;
      } else {
        it.toCard = true;
        it.note = card.bookEntries ? '这张卡已经自带一本世界书，这本会作为附加世界书绑上。' : '';
      }
    }
    if (it.kind === 'preset') it.toCard = true;
    if (it.kind === 'theme') it.toCard = true;
  }
  return items;
}

const baseName = (f: File) => f.name.replace(/\.[^/.]+$/, '');

async function waitFor(ok: () => boolean, ms: number): Promise<boolean> {
  for (const t0 = Date.now(); Date.now() - t0 < ms; await wait(100)) if (ok()) return true;
  return ok();
}

/** Wait until `get()` returns a list containing something not in `before` (or `fallback`). */
async function waitForNew(get: () => string[], before: Set<string>, fallback: string, ms = 8000): Promise<string | null> {
  const t0 = Date.now();
  while (Date.now() - t0 < ms) {
    const fresh = get().find((n) => !before.has(n));
    if (fresh) return fresh;
    await wait(300);
  }
  // Overwrote an existing one with the same name.
  return get().includes(fallback) ? fallback : null;
}

/** `failed`：酒馆已经说了没导入成功（它自己弹了提示），不用再问。 */
export interface ImportDone { item: ImportItem; name: string | null; failed?: boolean }

/**
 * 交给酒馆导入，同时拿到它发给服务器的那个导入请求的回复（读不懂算 `{ error: true }`）。
 * 酒馆收到文件后会马上发这个请求；没抓到（以后的酒馆改了顺序）返回 undefined，调用方照旧等列表里出现新的。
 */
async function importReply(url: RegExp, start: () => void): Promise<unknown> {
  const orig = window.fetch;
  let reply: Promise<unknown> | undefined;
  window.fetch = (input: RequestInfo | URL, init?: RequestInit) => {
    const res = orig(input, init);
    const href = typeof input === 'string' ? input : input instanceof URL ? input.href : input.url;
    if (!reply && url.test(href)) reply = res.then((r) => (r.ok ? r.clone().json() : { error: true })).catch(() => ({ error: true }));
    return res;
  };
  try { start(); } finally { window.fetch = orig; }
  return reply;
}

/**
 * Import with ST's own importers, then apply the extra choices. `hooks` keeps this module free of
 * UI / cards imports (they are passed in by the dialog).
 */
export async function runImport(items: ImportItem[], hooks: {
  worldNames: () => string[];
  characterAvatars: () => string[];
  switchPreset: (n: string) => Promise<unknown>;
  setWorldGlobal: (n: string) => Promise<void>;
  openCharacter: (avatar: string) => Promise<void>;
  saveSource: (kind: 'preset' | 'world' | 'theme', name: string, rec: { author: string; links: { label: string; url: string }[]; notes: string }) => void;
  saveCardRecord: (avatar: string, rec: { links: { label: string; url: string }[]; notes: string }) => void;
  /** `extra`: the card already carries a book, so add this one as an extra book. */
  bindWorld: (avatar: string, world: string, extra: boolean) => Promise<void>;
  setCardPreset: (avatar: string, preset: string) => void;
  /** 卡的美化：和这张卡聊天时整个界面换成它 */
  setCardTheme: (avatar: string, theme: string) => void;
  /**
   * 卡里自带世界书时：告诉酒馆打开这张卡时别弹英文的「要不要导入」。
   * 和酒馆一样，世界书在打开这张卡时才导入：由换卡时的自动导入来做（设置里「自动导入卡里自带的世界书」）。
   */
  skipWorldPrompt?: (avatar: string) => void;
  normalizeUrl: (s: string) => string;
  onThemeImported?: (name: string, importedAt: number) => void;
  /** Switch ST's UI theme to this one (and turn the toolbox's own look off). */
  useTheme: (name: string) => Promise<void>;
  /** 用这个文件更新酒馆里已有的卡 `avatar`（酒馆的替换角色卡）。等酒馆把角色列表也刷新完才返回。 */
  replaceCharacter: (file: File, avatar: string) => Promise<void>;
  /** 酒馆助手脚本：放进全局脚本。`run`：导入后马上运行。返回脚本名，没导进去返回 null。 */
  importScript: (data: unknown, run: boolean) => Promise<string | null>;
  /** 星绘番外特典词库（含冬雪版画集特典备份）：合并入番外词库，返回导入标题。 */
  importBonusLibrary?: (file: File) => Promise<string | null>;
}): Promise<ImportDone[]> {
  const done: ImportDone[] = [];
  items = items.filter((i) => !i.skip);
  const toCardWorlds: string[] = [];
  let toCardPreset = '';
  let toCardTheme = '';
  const linksOf = (it: ImportItem) => { const u = hooks.normalizeUrl(it.url); return u ? [{ label: it.linkLabel.trim() || '链接', url: u }] : []; };
  const hasExtra = (it: ImportItem) => !!(it.author.trim() || linksOf(it).length || it.notes.trim());

  for (const it of items.filter((i) => i.kind === 'world')) {
    const before = new Set(hooks.worldNames());
    try {
      if(!loaded.worldInfo?.importWorldInfo)throw Error('酒馆世界书接口不可用');
      if(await loaded.worldInfo.importWorldInfo(it.file)===false){
        done.push({item:it,name:null,failed:true});
        continue;
      }
    } catch (e) { done.push({item:it,name:null,failed:true}); toast('error', `没能导入世界书「${it.file.name}」。这个文件可能坏了，或者不是酒馆的世界书。（${(e as Error).message}）`, '导入'); continue; }
    const name = await waitForNew(hooks.worldNames, before, baseName(it.file), 3000);
    if (name && hasExtra(it)) hooks.saveSource('world', name, { author: it.author.trim(), links: linksOf(it), notes: it.notes.trim() });
    if (name && it.activate) await hooks.setWorldGlobal(name);
    if (name && it.toCard) toCardWorlds.push(name);
    done.push({ item: it, name });
  }
  for (const it of items.filter((i) => i.kind === 'preset')) {
    const name = baseName(it.file);
    try {
      if (!await importChatPreset(ctx(), name, JSON.parse(await it.file.text()))) {
        done.push({ item: it, name: null });
        continue;
      }
    } catch (error) {
      toast('error', '预设「' + name + '」导入失败：' + String(error), '导入');
      done.push({ item: it, name: null, failed: true });
      continue;
    }
    if (name && hasExtra(it)) hooks.saveSource('preset', name, { author: it.author.trim(), links: linksOf(it), notes: it.notes.trim() });
    if (name && it.activate) await hooks.switchPreset(name);
    if (name && it.toCard) toCardPreset = name;
    done.push({ item: it, name });
  }
  for (const it of items.filter((i) => i.kind === 'theme')) {
    let name = '';
    try { name = String(JSON.parse(await it.file.text()).name ?? '').trim(); } catch { /* unreadable */ }
    const has = () => !!name && Array.from(document.querySelector<HTMLSelectElement>('#themes')?.options ?? [])
      .some(o => (o.dataset.themeName || o.value) === name);
    if (has()) { toast('warning', `美化「${name}」没有导入，因为已经有一个同名的。要更新的话，先在「用户设置 › 界面主题」里删掉旧的。`, '导入'); done.push({ item: it, name: null }); continue; }
    if (!feed('ui_preset_import_file', [it.file], 'change')) { toast('error', `美化「${name || it.file.name}」没有导入。请切回原版界面，在「用户设置 › 界面主题」里导入。`, '导入'); break; }
    const t0 = Date.now();
    while (!has() && Date.now() - t0 < 15000) await wait(300);
    const imported = has();
    if (imported) hooks.onThemeImported?.(name, Date.now());
    if (imported && hasExtra(it)) hooks.saveSource('theme', name, { author: it.author.trim(), links: linksOf(it), notes: it.notes.trim() });
    if (imported && it.activate) await hooks.useTheme(name);
    if (imported && it.toCard) toCardTheme = name;
    done.push({ item: it, name: imported ? name : null });
  }
  for (const it of items.filter((i) => i.kind === 'script')) {
    let name: string | null = null;
    try { name = await hooks.importScript(JSON.parse(await it.file.text()), it.activate); } catch (e) { toast('error', `没能导入脚本「${it.file.name}」。这个文件可能坏了，或者不是酒馆助手的脚本。（${(e as Error).message}）`, '导入'); }
    done.push({ item: it, name });
  }
  for (const it of items.filter((i) => i.kind === 'bonus_library')) {
    let name: string | null = null;
    try {
      name = hooks.importBonusLibrary ? await hooks.importBonusLibrary(it.file) : it.title;
    } catch (e) {
      toast('error', `没能导入番外特典词库「${it.file.name}」：${(e as Error).message}`, '导入');
      done.push({ item: it, name: null, failed: true });
      continue;
    }
    done.push({ item: it, name });
  }
  for(const it of items.filter(i=>i.kind==='persona')){
    try {
      const pack=personaPack(JSON.parse(await it.file.text()));
      if(!pack)throw Error();
      const wardrobe=await import('../bundled/wardrobe');
      await wardrobe.ensureBundledWardrobeInitialized();
      const ids=await wardrobe.importPersonaSharePackData(pack);
      done.push({item:it,name:ids.length?it.title:null,failed:!ids.length});
    } catch {
      toast('error','人设导入失败，请检查分享包和头像。');
      done.push({item:it,name:null,failed:true});
    }
  }
  const grouped = items.filter(i=>i.kind==='regex' && groupsOf(i.file).length);
  if(grouped.length){
    try {
      const {readRuleFiles}=await import('../core/ruleImport');
      const hub=await import('./studio/regexHub');
      const rows=await readRuleFiles(grouped.map(it=>it.file),'正则');
      const added=hub.importedRegexes(rows,'global');
      const base=(await hub.loadAllScopedRegexes()).filter(x=>x.scope==='global');
      if(!await hub.saveScopedRegexes('global',[...base,...added],{redraw:false}))throw Error();
      hub.setRegexGroupsBatch(added.map((it,i)=>({id:it.id,group:groupsOf(rows[i])[0]})));
      for(const it of grouped)done.push({item:it,name:it.title});
    }catch{
      toast('error','分组正则导入失败，请在正则页检查。');
      for(const it of grouped)done.push({item:it,name:null,failed:true});
    }
  }
  const rx = items.filter((i) => i.kind === 'regex' && !groupsOf(i.file).length);
  if (rx.length) { feed('import_regex_file', rx.map((i) => i.file), 'change'); for (const it of rx) done.push({ item: it, name: baseName(it.file) }); }
  // Character cards one at a time, so each new card can be matched to its file.
  let lastCard: string | null = null;
  for (const it of items.filter((i) => i.kind === 'character')) {
    const before = new Set(hooks.characterAvatars());
    // 更新已有的卡：用酒馆自己的「替换角色卡」，文件名不变，聊天记录还在
    let replacing: Promise<unknown> | undefined;
    const reply = await importReply(/\/api\/characters\/import(?:[?#]|$)/, () => {
      if (it.replace) replacing = hooks.replaceCharacter(it.file, it.replace);
      else feed('character_import_file', [it.file], 'change');
    });
    if (replacing) {
      try { await replacing; } catch (e) { toast('error', `没能更新「${it.title}」。请刷新页面再试一次。（${(e as Error).message}）`, '导入'); done.push({ item: it, name: null, failed: true }); continue; }
    }
    const file = (reply as { file_name?: unknown } | undefined)?.file_name;
    // 酒馆说没导入成功：它已经提示过了，接着导下一个
    if (reply !== undefined && typeof file !== 'string') { done.push({ item: it, name: null, failed: true }); continue; }
    const avatar = reply === undefined
      ? await waitForNew(hooks.characterAvatars, before, '', 15000)
      : await waitFor(() => hooks.characterAvatars().includes(`${file}.png`), 15000) ? `${file}.png` : null;
    if (avatar && (linksOf(it).length || it.notes.trim())) hooks.saveCardRecord(avatar, { links: linksOf(it), notes: it.notes.trim() });
    if (avatar && it.activate) lastCard = avatar;
    // 一起发布的世界书 / 预设：绑到这张卡上
    if (avatar) {
      if (it.card?.bookEntries) hooks.skipWorldPrompt?.(avatar);
      for (const w of toCardWorlds) await hooks.bindWorld(avatar, w, !!it.card?.bookEntries);
      if (toCardPreset) hooks.setCardPreset(avatar, toCardPreset);
      if (toCardTheme) hooks.setCardTheme(avatar, toCardTheme);
    }
    done.push({ item: it, name: avatar });
  }
  // 不等卡打开：卡一进列表就算导完（和酒馆自己导入一样），导入窗口马上关
  if (lastCard) void hooks.openCharacter(lastCard);
  setTimeout(() => refreshEnv(), 1500);
  return done;
}
