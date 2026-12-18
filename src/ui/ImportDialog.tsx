import { groupsOf } from '../core/archiveGroups';
import { setSeries } from '../tools/sources';
import { setCardsFolderMembership } from '../tools/cards/charFolders';
import { expandArchives } from '../tools/batchArchive';
/**
 * 导入窗口。按用户看到它时依次想知道的事情排层级：
 * 1. 这是什么（真实名字 + 类型，角色卡带头像）——最醒目；
 * 2. 会不会导入（跳过的：提醒和「仍然导入」放在同一个提醒块里）；
 * 3. 和别的文件的关系（一起发布的世界书、预设、重复的 JSON 挂在那张卡下面）；
 * 4. 导入后做什么（勾选项）；
 * 5. 来源：作者、链接、备注——一次发布通常同一个作者和帖子，所以整批只填一次，默认收起；
 * 6. 文件名——最弱的一行小灰字。
 * 都不勾、不填，就是普通导入。
 */
import { characterMergeBody } from '../st/characterMerge';
import { LOOK_COPY } from './copy';
import { signal } from '@preact/signals';
import { useEffect, useMemo, useRef, useState } from 'preact/hooks';
import { normalizeUrl } from '../core/cards';
import { charaFileName, ctx, loaded, settings, stModule, toast } from '../st/st';
import { setStGlobalWorldBook } from '../st/worldInfoGlobal';
import { skipWorldPrompt, setCardTheme, setRecommendedPreset, switchPreset, updateRecord, worldNames, archiveVersion } from '../tools/cards/cards';
import { KIND_LABEL, KIND_TAB, markSameName, prepareImport, runImport, type ImportItem } from '../tools/importer';
import { updateSource } from '../tools/sources';
import { refreshStatus } from '../shell/EnvStatus';
import { importCharacterUrl, lastChatText, listCharacters } from '../shell/characters';
import { CheckRow } from './common';
import { TitleBar } from './TitleBar';
import { syncThemeCatalogue, useStTheme } from '../look/look';
import { setGlobalTab, sheetOpen } from './views';
import { importThScripts } from '../tools/scripts/th';
import { openNaiInspector } from '../tools/illust/naiInspect';
import {
  hasIncomingCustomBonusCategories,
  parseBonusLibraryBackup,
  suggestBonusImportCategoryName,
} from '../core/illust';
import { applySelectiveBonusLibraryImport, openBonusBoxDialog } from '../tools/illust/engine';
import { importModalActive } from './quickImport';

const draft = signal<ImportItem[] | null>(null);
/** The window is open on its first step: nothing picked yet. */
const picking = signal(false);
/** Files are being dragged over the first step's drop area. */
const over = signal(false);

/** 酒馆里已有的卡，最近聊过的在前。同名的几张用「11/18 添加 · 3 天前聊过」分清。 */
function existingCards(): { avatar: string; name: string; label: string }[] {
  return listCharacters().filter((c) => c.kind === 'character').sort((a, b) => b.lastChat - a.lastChat)
    .map((c) => ({ avatar: c.key.slice(2), name: c.name, label: [c.addedLabel, lastChatText(c.lastChat)].filter(Boolean).join(' · ') }));
}

const prepare = async (files: File[]) => markSameName(await prepareImport(files), existingCards());

/** Open the import window. With no files it starts on the drop area / file picker. */
export async function openImportImpl(files: File[] = []): Promise<void> {
  importModalActive.value = true;
  if (!files.length) { picking.value = true; return; }
  try { draft.value = await prepare(await expandArchives(files)); }
  catch {
    toast('warning','读取失败，请检查文件。支持未加密的单卷 ZIP、RAR，解压后最多 128 MB、1000 项。');
    picking.value = !draft.value;
    return;
  }
  picking.value = false;
}
export const openImport = openImportImpl;

/**
 * 确认这一步再加文件：和已有的合成一批重新认一遍（一起发布的关系要整批看），已经选好的不丢。
 * 同一个文件选两次只算一次。关系变了的文件（比如新加了一张卡）用新的建议。
 */
async function addFiles(files: File[]): Promise<void> {
  try { files = await expandArchives(files); }
  catch { toast('warning','压缩包读取失败，请检查格式、大小及是否加密。'); return; }
  const old = draft.value ?? [];
  const same = (a: File, b: File) => a.name === b.name && a.size === b.size && a.lastModified === b.lastModified;
  const fresh = files.filter((f) => !old.some((it) => same(it.file, f)));
  if (!fresh.length) return;
  const prev = new Map(old.map((it) => [it.file, it]));
  draft.value = (await prepare([...old.map((it) => it.file), ...fresh])).map((it) => {
    const p = prev.get(it.file);
    if (!p) return it;
    return {
      ...it,
      ...(p.forTheme === it.forTheme ? { activate: p.activate } : {}),
      ...(p.dupOf === it.dupOf ? { skip: p.skip } : {}),
      ...(p.toCard !== undefined && it.toCard !== undefined ? { toCard: p.toCard } : {}),
      ...(p.sameName ? { replace: p.replace } : {}),
    };
  });
}

/** True while the import window is open (either step). */
export const importOpen = (): boolean => picking.value || !!draft.value;

export function closeImportImpl(): void {
  draft.value = null;
  picking.value = false;
  over.value = false;
  importModalActive.value = false;
}
export const closeImport = closeImportImpl;

export const IMPORT_ACCEPT = '.zip,.rar,.json,.settings,.lorebook,.png,.webp,.charx,.byaf,.yaml,.yml';
const canDrag = (): boolean => !window.matchMedia?.('(pointer: coarse)').matches;
const hasFiles = (e: DragEvent): boolean => [...(e.dataTransfer?.types ?? [])].includes('Files');

/**
 * Drops on the import window (and its backdrop) never reach ST's page-wide handler,
 * which would import everything as a character. First step: take the files. Second step: add them to the batch.
 */
const dropHandlers = {
  onDragOver: (e: DragEvent) => {
    if (!hasFiles(e)) return;
    e.preventDefault();
    e.stopPropagation();
    if (e.dataTransfer) e.dataTransfer.dropEffect = 'copy';
    if (picking.value) over.value = true;
  },
  onDragLeave: (e: DragEvent) => { if (!e.relatedTarget || !(e.currentTarget as Node).contains(e.relatedTarget as Node)) over.value = false; },
  onDrop: (e: DragEvent) => {
    if (!hasFiles(e)) return;
    e.preventDefault();
    e.stopPropagation();
    over.value = false;
    const files = [...(e.dataTransfer?.files ?? [])];
    void (picking.value ? openImport(files) : addFiles(files));
  },
};

const KINDS: { label: string; icon: string }[] = [
  { label: '角色卡', icon: 'fa-user' }, { label: 'User 人设', icon: 'fa-user-pen' }, { label: '预设', icon: 'fa-sliders' }, { label: '世界书', icon: 'fa-book' },
  { label: '正则', icon: 'fa-code' }, { label: '美化', icon: 'fa-palette' }, { label: '酒馆助手脚本', icon: 'fa-scroll' },
  { label: '番外词库', icon: 'fa-gift' }, { label: 'NAI 原图', icon: 'fa-wand-magic-sparkles' },
];

/** First step: one big drop area that is also the file picker. */
function PickStep() {
  const ref = useRef<HTMLInputElement>(null);
  const drag = canDrag();
  const pick = () => ref.current?.click();
  return (
    <>
      <div data-stn-part="overlay" class="stn-sheet-backdrop stn-imp-backdrop" onMouseDown={closeImport} {...dropHandlers} />
      <section data-stn-part="dialog" data-stn-frame="viewport" class="stn-sheet stn-scope stn-imp stn-imp-pick" role="dialog" aria-label="导入文件" {...dropHandlers}>
        <TitleBar class="stn-sheet-bar" icon="fa-file-import" title="导入文件" onClose={closeImport} />
        <div class="stn-sheet-body">
          <div class={`stn-imp-drop ${over.value ? 'over' : ''}`} onClick={pick}>
            <i class="fa-solid fa-arrow-up-from-bracket stn-imp-drop-ico" />
            {drag && <b>{over.value ? '松开鼠标，开始导入' : '把文件拖到这里'}</b>}
            <button type="button" class="stn-btn stn-btn-primary" onClick={(e) => { e.stopPropagation(); pick(); }}>选择文件</button>
            <small>支持多选、ZIP 和 RAR。确认后才会导入。</small>
          </div>
          <div class="stn-imp-kinds">
            <span>支持</span>
            {KINDS.map((k) => <span key={k.label} class="stn-imp-kind"><i class={`fa-solid ${k.icon} fa-fw`} />{k.label}</span>)}
          </div>
          <input ref={ref} type="file" multiple accept={IMPORT_ACCEPT} style={{ display: 'none' }} onChange={(e) => {
            const input = e.currentTarget as HTMLInputElement;
            const files = [...(input.files ?? [])];
            input.value = '';
            void openImport(files);
          }} />
        </div>
        <footer class="stn-imp-foot">
          <button data-stn-intent="import" type="button" class="stn-linkbtn" onClick={() => { closeImport(); importCharacterUrl(); }}>
            <i class="fa-solid fa-link fa-fw" /> 从链接导入角色卡
          </button>
        </footer>
      </section>
    </>
  );
}

/** 确认这一步的「添加文件」：选完的文件并进这一批。电脑上也可以直接拖到窗口上。 */
function AddFiles({ disabled }: { disabled: boolean }) {
  const ref = useRef<HTMLInputElement>(null);
  return (
    <>
      <button data-stn-intent="add" type="button" class="stn-imp-add" disabled={disabled} onClick={() => ref.current?.click()}>
        <i class="fa-solid fa-plus fa-fw" /> 添加文件
      </button>
      <input ref={ref} type="file" multiple accept={IMPORT_ACCEPT} style={{ display: 'none' }} onChange={(e) => {
        const input = e.currentTarget as HTMLInputElement;
        const files = [...(input.files ?? [])];
        input.value = '';
        void addFiles(files);
      }} />
    </>
  );
}

const KIND_ICON: Record<ImportItem['kind'], string> = {
  persona: 'fa-user-pen',
  character: 'fa-user',
  preset: 'fa-sliders',
  world: 'fa-book',
  regex: 'fa-code',
  theme: 'fa-palette',
  script: 'fa-scroll',
  nai_image: 'fa-wand-magic-sparkles',
  bonus_library: 'fa-gift',
  unknown: 'fa-file-circle-question',
};

/** 「导入后」的选项。名字自己就说清楚，不靠上面的小标题。 */
const ACTIVATE: Partial<Record<ImportItem['kind'], { label: string; detail?: string }>> = {
  preset: { label: '导入后换成这个预设' },
  world: { label: '导入后作为全局世界书打开', detail: '对所有卡生效' },
  character: { label: '导入后打开这张卡' },
  theme: { label: '设为全局美化', detail: LOOK_COPY.importTurnsOff },
  script: { label: '导入后马上运行', detail: '所有聊天都会运行。不勾就先关着，以后在「全局工具箱 › 脚本」里打开' },
};

/** 第二层：类型 + 关键事实，一行。 */
function facts(it: ImportItem): string {
  const k = KIND_LABEL[it.kind];
  if(it.kind==='persona')return 'User 人设 · 新建 '+it.entries+' 个，保留衣柜分组';
  if(it.kind==='regex' && groupsOf(it.file).length)return '正则 · 导入全局，默认关闭';
  if (it.kind === 'character' && it.card) return [k, it.card.bookEntries ? `自带世界书 ${it.card.bookEntries} 条` : '', it.card.regexCount ? `自带正则 ${it.card.regexCount} 条` : ''].filter(Boolean).join(' · ');
  if (it.kind === 'nai_image' && it.naiMeta) {
    const m = it.naiMeta;
    const carrier = m.carrier === 'stealth-alpha' || m.carrier === 'stealth-rgb' ? '隐写水印已识别' : '';
    const parts = m.charPartitions.length ? `含 ${m.charPartitions.length} 个角色分区` : '';
    const dim = m.width && m.height ? `${m.width}×${m.height}` : '';
    return [k, m.inferredNaiModel || m.source || '', parts, dim, carrier].filter(Boolean).join(' · ');
  }
  if (it.kind === 'world' && it.entries !== undefined) return `${k} · ${it.entries} 条`;
  if (it.kind === 'regex') return `${k}${it.entries ? ` · ${it.entries} 条` : ''} · 导入时酒馆会问放到哪里`;
  if (it.kind === 'theme') return `${k} · 以后也能在「用户设置 › 界面主题」里换`;
  if (it.kind === 'script') return `${k}${it.entries ? ` · ${it.entries} 个` : ''} · 放进全局脚本`;
  if (it.kind === 'bonus_library') return `${k}${it.entries !== undefined ? ` · ${it.entries} 条特典` : ''} · 合入星绘番外盲盒词库（兼容冬雪版）`;
  return k;
}

/** 角色卡 PNG 与 NAI 原图的缩略图。 */
function useThumb(it: ImportItem): string | null {
  const url = useMemo(
    () => ((it.kind === 'character' && /\.png$/i.test(it.file.name)) || it.kind === 'nai_image' ? URL.createObjectURL(it.file) : null),
    [it.file, it.kind],
  );
  useEffect(() => () => { if (url) URL.revokeObjectURL(url); }, [url]);
  return url;
}

function Item({ it, onChange, cardName, nested, children }: {
  it: ImportItem;
  onChange: (patch: Partial<ImportItem>) => void;
  cardName?: string;
  nested?: boolean;
  children?: preact.ComponentChildren;
}) {
  const thumb = useThumb(it);
  const unknown = it.kind === 'unknown';
  const act = !it.skip && !unknown
    ? (it.forTheme ? { label: '导入后马上运行', detail: `「${it.forTheme}」要靠它才完整。用别的美化时它不起作用` } : ACTIVATE[it.kind])
    : undefined;
  const bindWorld = !it.skip && it.kind === 'world' && it.toCard !== undefined && !!cardName;
  const bindPreset = !it.skip && it.kind === 'preset' && it.toCard !== undefined && !!cardName;
  const bindTheme = !it.skip && it.kind === 'theme' && it.toCard !== undefined && !!cardName;
  const off = it.skip || unknown;
  // 被认成重复、默认不导入的：最不需要操作，收成一行提醒
  if (it.dupOf && it.skip) {
    return (
      <div class={`stn-imp-item compact ${nested ? 'nested' : ''}`}>
        <div class="stn-imp-alert">
          <i class="fa-solid fa-circle-exclamation" />
          <div>
            <p>不导入 {it.file.name}</p>
            <small>{it.note}</small>
            <CheckRow label="仍然导入" checked={false} onChange={(v) => onChange({ skip: !v })} />
          </div>
        </div>
      </div>
    );
  }
  return (
    <div class={`stn-imp-item ${nested ? 'nested' : ''} ${off ? 'off' : ''}`}>
      <div class="stn-imp-top">
        {thumb ? <img class="stn-imp-thumb" src={thumb} alt="" /> : <span class="stn-imp-ico"><i class={`fa-solid ${KIND_ICON[it.kind]}`} /></span>}
        <div class="stn-imp-id">
          <div class="stn-imp-title">{unknown ? it.file.name : it.title}</div>
          <div class="stn-imp-facts">{facts(it)}</div>
          {!!groupsOf(it.file).length && <div class="stn-imp-file">恢复分组 · {groupsOf(it.file).join('、')}</div>}
          {!unknown && it.file.name !== it.title && <div class="stn-imp-file">{it.file.name}</div>}
        </div>
      </div>

      {/* 不导入的：原因和「仍然导入」是一件事，放在同一个提醒块里 */}
      {unknown && <div class="stn-imp-alert"><i class="fa-solid fa-circle-exclamation" /><div><p>{it.note || '认不出是什么文件，会跳过。'}</p>{!it.note && <small>支持预设、世界书、正则、角色卡、User 人设、美化和酒馆助手脚本。</small>}</div></div>}
      {it.dupOf && (
        <div class={`stn-imp-alert ${it.skip ? '' : 'resolved'}`}>
          <i class="fa-solid fa-circle-exclamation" />
          <div>
            <p>{it.skip ? '不会导入' : '会照样导入'}</p>
            <small>{it.note}</small>
            <CheckRow label="仍然导入" checked={!it.skip} onChange={(v) => onChange({ skip: !v })} />
          </div>
        </div>
      )}

      {!it.skip && it.sameName && <SameName it={it} onChange={onChange} />}

      {(bindWorld || bindPreset || bindTheme || act || it.kind === 'nai_image' || it.kind === 'bonus_library') && (
        <div class="stn-imp-actions">
          {it.kind === 'nai_image' && (
            <button
              type="button"
              class="stn-btn stn-btn-small stn-btn-primary"
              onClick={() => {
                const targetFile = it.file;
                closeImport();
                void openNaiInspector({ blob: targetFile, fileName: targetFile.name });
              }}
            >
              <i class="fa-solid fa-wand-magic-sparkles" /> 打开 NAI 原图解析台（提取画师串 / 人物外貌 / 参数）
            </button>
          )}
          {it.kind === 'bonus_library' && (
            <button
              type="button"
              class="stn-btn stn-btn-small"
              onClick={() => {
                const targetFile = it.file;
                closeImport();
                openBonusBoxDialog(undefined, 'library', targetFile);
              }}
            >
              <i class="fa-solid fa-swatchbook" /> 打开番外工坊逐条勾选 / 设置分类策略
            </button>
          )}
          {bindWorld && <CheckRow label={`绑到「${cardName}」上`} detail={it.note || undefined} checked={!!it.toCard} onChange={(v) => onChange({ toCard: v })} />}
          {bindPreset && <CheckRow label={`设为「${cardName}」专用的预设`} detail="进这张卡时换成它" checked={!!it.toCard} onChange={(v) => onChange({ toCard: v })} />}
          {bindTheme && <CheckRow label={`设为「${cardName}」的美化`} detail="和这张卡聊天时，整个界面换成它" checked={!!it.toCard} onChange={(v) => onChange({ toCard: v })} />}
          {act && <CheckRow label={act.label} detail={act.detail} checked={it.activate} onChange={(v) => onChange({ activate: v })} />}
        </div>
      )}
      {children}
    </div>
  );
}

/** 酒馆里已经有同名的卡：默认更新它（聊天记录都保留），不勾就另存一张。有好几张同名的，选更新哪一张。 */
function SameName({ it, onChange }: { it: ImportItem; onChange: (patch: Partial<ImportItem>) => void }) {
  const list = it.sameName!;
  return (
    <div class="stn-imp-alert">
      <i class="fa-solid fa-circle-exclamation" />
      <div>
        <p>酒馆里已经有「{it.card?.name}」了</p>
        <CheckRow label="更新原来那张卡" detail="聊天记录都保留。你在酒馆里改过的卡内容会被新卡盖掉。不勾就另存一张。"
          checked={!!it.replace} onChange={(v) => onChange({ replace: v ? list[0].avatar : '' })} />
        {it.replace && list.length > 1 && (
          <select data-stn-part="field" class="text_pole stn-input stn-imp-which" aria-label="更新哪一张" value={it.replace} onChange={(e) => onChange({ replace: (e.currentTarget as HTMLSelectElement).value })}>
            {list.map((c) => <option key={c.avatar} value={c.avatar}>{c.label || c.avatar}</option>)}
          </select>
        )}
      </div>
    </div>
  );
}

interface Source { author: string; linkLabel: string; url: string; notes: string }
const NO_SOURCE: Source = { author: '', linkLabel: '', url: '', notes: '' };

function SourceFields({ src, set, count }: { src: Source; set: (s: Source) => void; count: number }) {
  const [open, setOpen] = useState(false);
  const bad = src.url.trim() && !normalizeUrl(src.url);
  if (!open) return <button type="button" class="stn-linkbtn stn-imp-more" onClick={() => setOpen(true)}>＋ 记下作者、链接和备注（选填）</button>;
  return (
    <div class="stn-imp-source">
      <div class="stn-imp-source-head">
        <b>来源</b>
        <small>{count > 1 ? `会记在这次导入的 ${count} 个东西上，以后在全局工具箱和角色档案里能看到` : '以后在全局工具箱和角色档案里能看到'}</small>
      </div>
      <div class="stn-form-row"><small class="stn-muted stn-source-k">作者</small><input data-stn-part="field" class="text_pole stn-input" placeholder="作者名字" value={src.author} onInput={(e) => set({ ...src, author: (e.currentTarget as HTMLInputElement).value })} /></div>
      <div class="stn-form-row">
        <input data-stn-part="field" class="text_pole stn-input stn-w-label" placeholder="名称，如：发布帖" value={src.linkLabel} onInput={(e) => set({ ...src, linkLabel: (e.currentTarget as HTMLInputElement).value })} />
        <input data-stn-part="field" class="text_pole stn-input" placeholder="链接，比如 discord.com/channels/…" value={src.url} onInput={(e) => set({ ...src, url: (e.currentTarget as HTMLInputElement).value })} />
      </div>
      {bad && <small class="stn-warn-text">这不像一个网址。</small>}
      <textarea data-stn-part="field" class="text_pole stn-textarea" rows={2} placeholder="备注：推荐设置、这一版改了什么、怎么用" value={src.notes} onInput={(e) => set({ ...src, notes: (e.currentTarget as HTMLTextAreaElement).value })} />
    </div>
  );
}

export default ImportDialog;
export function ImportDialog() {
  const items = draft.value;
  const [busy, setBusy] = useState(false);
  const [src, setSrc] = useState<Source>(NO_SOURCE);
  useEffect(() => { if (!items) setSrc(NO_SOURCE); }, [items]);
  const open = !!items || picking.value;
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape' && !busy && !document.querySelector('dialog[open]')) closeImport(); };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [open, busy]);
  if (picking.value) return <PickStep />;
  if (!items) return null;
  const usable = items.filter((i) => i.kind !== 'unknown' && i.kind !== 'nai_image' && !i.skip);
  const naiItems = items.filter((i) => i.kind === 'nai_image' && !i.skip);
  const theCard = items.filter((i) => i.kind === 'character' && !i.skip);
  const cardName = theCard.length === 1 ? theCard[0].card?.name : undefined;
  const set = (it: ImportItem, patch: Partial<ImportItem>) => { draft.value = items.map((x) => (x === it ? { ...x, ...patch } : x)); };
  // 一起发布的：一张卡 + 和它有关的文件（绑上去的世界书 / 预设、重复的 JSON、卡里自带的那本世界书）
  const main = theCard.length === 1 && theCard[0].card ? theCard[0] : null;
  const related = (it: ImportItem) => it !== main && (it.toCard !== undefined || (!!it.dupOf && (it.kind === 'character' ? it.card?.name === main?.card?.name : true)));
  const companions = main ? items.filter(related).sort((a, b) => Number(!!a.skip) - Number(!!b.skip)) : [];
  const others = items.filter((it) => it !== main && !companions.includes(it));
  const withSource = usable.filter((i) => i.kind === 'preset' || i.kind === 'world' || i.kind === 'character' || i.kind === 'theme').length;

  const go = async () => {
    setBusy(true);
    try {
      const script = usable.some((i) => i.replace) ? await stModule('/script.js') : null;
      const done = await runImport(usable.map((it) => ({ ...it, ...src })), {
        worldNames,
        characterAvatars: () => (ctx().characters ?? []).map((c: { avatar: string }) => c.avatar),
        switchPreset,
        setWorldGlobal: async (n) => { await setStGlobalWorldBook(n, true); },
        openCharacter: async (avatar) => { const i = (ctx().characters ?? []).findIndex((c: { avatar: string }) => c.avatar === avatar); if (i >= 0) await ctx().selectCharacterById(i); },
        onThemeImported: (name, importedAt) => updateSource('theme', name, { importedAt }),
        saveSource: (kind, name, rec) => updateSource(kind, name, { author: rec.author, links: rec.links, notes: rec.notes }),
        saveCardRecord: (avatar, rec) => {
          const ch = (ctx().characters ?? []).find((c: { avatar: string }) => c.avatar === avatar);
          updateRecord(avatar, ch?.name ?? avatar, { links: rec.links, notes: rec.notes });
        },
        normalizeUrl,
        bindWorld: async (avatar, world, extra) => {
          const chars = ctx().characters ?? [];
          const chid = chars.findIndex((c: { avatar: string }) => c.avatar === avatar);
          if (chid < 0) return;
          if (!extra && !chars[chid].data?.extensions?.world) { await ctx().writeExtensionField(chid, 'world', world); return; }
          // 卡已经有主世界书：作为附加世界书绑上（酒馆存在 world_info.charLore 里）
          const wi = loaded.worldInfo?.world_info;
          if (!wi) return;
          const file = charaFileName(avatar);
          const lore = (wi.charLore ??= []);
          let e = lore.find((x: { name: string }) => x.name === file);
          if (!e) { e = { name: file, extraBooks: [] }; lore.push(e); }
          if (!e.extraBooks.includes(world)) e.extraBooks.push(world);
          ctx().saveSettingsDebounced();
        },
        useTheme: useStTheme,
        importScript: importThScripts,
        importBonusLibrary: async (file) => {
          const parsed = parseBonusLibraryBackup(await file.text());
          const suggested = suggestBonusImportCategoryName(file.name);
          const res = applySelectiveBonusLibraryImport(parsed, {
            mode: 'merge',
            dupStrategy: 'overwrite',
            categoryStrategy: hasIncomingCustomBonusCategories(parsed) ? 'single' : 'keep',
            singleCategoryName: suggested,
          });
          toast(
            'success',
            `番外特典词库导入完成：新增 ${res.added} 条、覆盖 ${res.overwritten} 条${res.createdCategories ? `（归入分类「${suggested}」）` : ''}`,
          );
          return suggested;
        },
        // 不能先 await：酒馆要在这一步里马上发出导入请求，工具箱才拿得到它的回复
        replaceCharacter: (file, avatar) => {
          if (typeof script?.processDroppedFiles !== 'function') return Promise.reject(new Error('没找到酒馆的替换角色卡功能'));
          const c = ctx();
          const old = (c.characters ?? []).find((x: { avatar: string }) => x.avatar === avatar);
          // 新卡文件会把「上次打开的聊天」换成一段不存在的新聊天、把置顶换成卡作者的，这两样是玩家自己的，换完写回去
          const keep = { chat: old?.chat, fav: old?.fav, data: { extensions: { fav: old?.data?.extensions?.fav ?? old?.fav } } };
          // 正在聊的就是这张卡：和酒馆自己替换卡一样，换完重新打开这段聊天
          const open = c.characters?.[c.characterId]?.avatar === avatar ? c.characters[c.characterId].chat : null;
          return script.processDroppedFiles([file], new Map([[file, avatar]])).then(async () => {
            if (keep.chat) {
              const res = await fetch('/api/characters/merge-attributes', { method: 'POST', headers: c.getRequestHeaders(), body: characterMergeBody(avatar, keep.data, { fav: keep.fav }, keep.chat) });
              const now = (ctx().characters ?? []).find((x: { avatar: string }) => x.avatar === avatar);
              if (res.ok && now) { now.chat = keep.chat; now.fav = keep.fav; now.data ??= {}; now.data.extensions = { ...now.data.extensions, fav: keep.data.extensions.fav }; }
            }
            if (open && typeof script.openCharacterChat === 'function') await script.openCharacterChat(open);
          });
        },
        skipWorldPrompt: settings().autoImportWorld ? skipWorldPrompt : undefined,
        setCardTheme: (avatar, theme) => {
          const ch = (ctx().characters ?? []).find((c: { avatar: string }) => c.avatar === avatar);
          setCardTheme(avatar, ch?.name ?? avatar, theme);
        },
        setCardPreset: (avatar, preset) => {
          const ch = (ctx().characters ?? []).find((c: { avatar: string }) => c.avatar === avatar);
          setRecommendedPreset(avatar, ch?.name ?? avatar, preset);
        },
      });
      for(const {item,name,failed} of done){
        if(!name || failed || ['__proto__','prototype','constructor'].includes(name))continue;
        const groups=groupsOf(item.file);
        if(!groups.length)continue;
        if(item.kind==='character')for(const group of groups)setCardsFolderMembership([name],group,true);
        if(item.kind==='preset'||item.kind==='world'||item.kind==='theme')setSeries(item.kind,[name],groups[0]);
      }
      const missed = done.filter((d) => !d.name && !d.failed && d.item.kind !== 'regex');
      // 导卡时酒馆不问玩家，等不到多半是列表刷新慢或正在回复；导预设时酒馆会问，可能点了取消
      const names = (kind: (k: string) => boolean) => missed.filter((d) => kind(d.item.kind)).map((d) => `「${d.item.title}」`).join('、');
      const cards = names((k) => k === 'character');
      const presets = names((k) => k === 'preset');
      const others = names((k) => k !== 'character' && k !== 'preset');
      if (cards) toast('warning', `角色列表里还没有${cards}。请刷新页面再找。还是没有的话，等 AI 回复完，再导入一次。`, '卡可能没导进来');
      if (presets) toast('warning', `${presets}没有导入。你可能在酒馆的提示里点了取消。要用这个预设，请再导入一次。`, '预设没导进来');
      if (others) toast('warning', `列表里还没有${others}。请刷新页面再找。还是没有的话，再导入一次。`, '可能没导进来');
      const tabs = [...new Set(usable.map((i) => KIND_TAB[i.kind]).filter(Boolean))];
      if (tabs.length === 1 && sheetOpen.value) setGlobalTab(tabs[0]!);
      archiveVersion.value++;
      if (usable.some((i) => i.kind === 'theme')) void syncThemeCatalogue();
      refreshStatus();
      closeImport();
    } finally {
      setBusy(false);
    }
  };

  return (
    <>
      <div data-stn-part="overlay" class="stn-sheet-backdrop stn-imp-backdrop" onMouseDown={() => { if (!busy) closeImport(); }} {...dropHandlers} />
      <section data-stn-part="dialog" data-stn-frame="viewport" class="stn-sheet stn-scope stn-imp" role="dialog" aria-label="导入" {...dropHandlers}>
        <TitleBar class="stn-sheet-bar" icon="fa-file-import" title={`导入 ${items.length} 个文件`} closeLabel="取消" disabled={busy} onClose={closeImport} />
        <div class="stn-sheet-body">
          {main && (
            <Item it={main} onChange={(p) => set(main, p)}>
              {companions.length > 0 && (
                <div class="stn-imp-group">
                  <div class="stn-imp-group-title">一起发布的 {companions.length} 个文件</div>
                  {companions.map((it) => <Item key={it.file.name} it={it} nested cardName={cardName} onChange={(p) => set(it, p)} />)}
                </div>
              )}
            </Item>
          )}
          {others.map((it) => <Item key={it.file.name} it={it} cardName={cardName} onChange={(p) => set(it, p)} />)}
          <AddFiles disabled={busy} />
          {withSource > 0 && <SourceFields src={src} set={setSrc} count={withSource} />}
        </div>
        <footer class="stn-imp-foot">
          <small class="stn-muted">
            {!usable.length && naiItems.length > 0
              ? '检测到 NovelAI 生图原图：可一键提取画师串预设、角色外貌锚点或同步采样参数。'
              : '用的是酒馆自己的导入。预设、世界书重名时，酒馆会问要不要覆盖。'}
          </small>
          <button type="button" class="stn-btn" disabled={busy} onClick={closeImport}>取消</button>
          {!usable.length && naiItems.length > 0 ? (
            <button
              type="button"
              class="stn-btn stn-btn-primary"
              onClick={() => {
                const first = naiItems[0].file;
                closeImport();
                void openNaiInspector({ blob: first, fileName: first.name });
              }}
            >
              解析这张 NAI 原图
            </button>
          ) : (
            <button data-stn-intent="import" type="button" class="stn-btn stn-btn-primary" disabled={busy || !usable.length} onClick={go}>{busy ? '正在导入…' : `导入 ${usable.length} 个`}</button>
          )}
        </footer>
      </section>
    </>
  );
}
