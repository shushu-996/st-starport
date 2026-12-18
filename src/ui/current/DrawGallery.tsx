import { SearchField } from '../SearchField';
import { useEffect, useMemo, useState } from 'preact/hooks';
import { buildZipArchive, normalizeLocalUserImageKey } from '../../core/illust';
import { sanitizeDownloadFileName } from '../../core/downloadName';
import { privateGalleryAddon } from '../../privateSlot';
import { ctx, currentCharacter, toast } from '../../st/st';
import { saveSingleBlob } from '../../st/saveFile';
import {
  addIllustrationToUserRotation, illustTick, setAllChatIllustrationsCollapsed, type ServerAlbumImageItem,
} from '../../tools/illust/engine';
import { MobileGalleryLightbox, galleryFileName } from '../MobileGalleryLightbox';
import { Toggle } from '../common';
import { DrawSheet } from './DrawSheet';
import { CurrentLine } from './Line';
import {
  ALL_SHOTS, LOOSE_SHOTS, albumGroups, collectCardArchives, combineCardImages, moveImages, shotKey,
  type AlbumGroups, type GalleryRow,
} from './galleryIndex';
import './drawGallery.css';

interface Props {
  current: GalleryRow[];
  busy: boolean;
  onDelete: (keys: Set<string>) => Promise<boolean | undefined>;
  onInspect: (url: string, name: string) => void;
  onJump: (floor: number) => void;
  album: {
    active: boolean; folders: string[]; folder: string; items: ServerAlbumImageItem[]; loading: boolean;
    show: (active: boolean) => void; change: (folder: string) => void; refresh: () => void;
  };
}

type Shot = { key: string; url: string; title: string; detail: string; row?: GalleryRow; deleteKey?: string };
type Sheet = 'groups' | 'move' | 'folder';

// 重绘切版本会换文件，灯箱跟的是这格生效插图；历史图和相册则严格跟各自文件。
const previewId = (shot: Shot) => shot.row && !shot.row.isHistory && !shot.row.archive
  ? 'active:' + shot.row.floor + ':' + shot.row.item.id : shot.key;

/** 逐张读取同源文件，浏览器只收到一个 ZIP，不重复弹下载确认。 */
async function downloadBatch(shots: Shot[]) {
  const files: { path: string; data: Uint8Array }[] = [];
  let size = 0;
  for (const shot of shots) {
    const url = new URL(shot.url, location.href);
    if (url.origin !== location.origin && url.protocol !== 'data:' && url.protocol !== 'blob:') {
      throw Error('选区含外部图片，请单独下载。');
    }
    const response = await fetch(url, { redirect: 'error' });
    if (!response.ok || !response.headers.get('Content-Type')?.startsWith('image/')) throw Error('有图片无法读取，请刷新后再试。');
    const data = new Uint8Array(await response.arrayBuffer());
    size += data.length;
    if (size > 64 * 1024 * 1024) throw Error('选中图片超过 64 MB，请分批下载。');
    const name = sanitizeDownloadFileName(galleryFileName(shot.url) || shot.title, 'png', '配图');
    files.push({ path: String(files.length + 1) + '-' + name, data });
  }
  await saveSingleBlob(new Blob([buildZipArchive(files) as BlobPart], { type: 'application/zip' }), '星绘配图.zip', 'zip');
}

export function DrawGallery({ current, busy, onDelete, onInspect, onJump, album }: Props) {
  const c = ctx();
  const card = currentCharacter();
  const avatar = c.groupId ? '' : String(card?.avatar || '');
  const chatId = String(c.getCurrentChatId?.() || c.chatId || '');
  const origin = location.origin;
  const storeKey = 'starmap.gallery.' + (c.groupId ? 'group:' + c.groupId : 'char:' + avatar);
  const [groups, setGroups] = useState<AlbumGroups>(() => {
    try { return albumGroups(JSON.parse(c.accountStorage.getItem(storeKey) || 'null')); }
    catch { return albumGroups(null); }
  });
  const [group, setGroup] = useState(ALL_SHOTS);
  const [sheet, setSheet] = useState<Sheet | null>(null);
  const [input, setInput] = useState('');
  const [query, setQuery] = useState('');
  const [batch, setBatch] = useState(false);
  const [selected, pick] = useState(new Set<string>());
  const [preview, setPreview] = useState('');
  const [packing, setPacking] = useState(false);
  const [wholeCard, setWholeCard] = useState(false);
  const [revision, reload] = useState(0);
  const [past, setPast] = useState<GalleryRow[]>([]);
  const [loading, setLoading] = useState(false);
  const [notice, setNotice] = useState('');
  const archiveOn = wholeCard && !album.active && !!avatar;
  const scope = album.active ? 'album' : archiveOn ? 'card' : 'chat';
  const privateAction = privateGalleryAddon.value;
  const locked = packing || busy;
  const retrieving = album.active ? album.loading : archiveOn && loading;

  // 宿主存档目录以 avatar 为键。只在主动点入「本卡全部」时取归档索引，
  // 不按显示名猜文件夹，也不逐份拉聊天全文。切卡/切档会重挂载整张配图页。
  useEffect(() => {
    if (!archiveOn) return;
    const ac = new AbortController();
    setLoading(true);
    setNotice('');
    setPast([]);
    void (async () => {
      const response = await fetch('/api/characters/chats', {
        method: 'POST', headers: ctx().getRequestHeaders(), signal: ac.signal,
        body: JSON.stringify({ avatar_url: avatar, metadata: true }),
      });
      if (!response.ok) throw Error();
      const data = collectCardArchives(await response.json(), avatar, chatId, origin);
      if (ac.signal.aborted) return;
      setPast(data.rows);
      setNotice(data.missing ? `${data.missing} 份存档没有配图索引。这里只显示当前聊天和已归档的本地图片。` :
        '含当前聊天和本卡其他存档已归档的本地图片。');
    })().catch(() => {
      if (!ac.signal.aborted) setNotice('本卡存档目录读取失败，暂时只显示当前聊天。');
    }).finally(() => { if (!ac.signal.aborted) setLoading(false); });
    return () => ac.abort();
  }, [archiveOn, avatar, chatId, revision]);

  const shots = useMemo<Shot[]>(() => album.active
    ? album.items.map(f => ({ key:f.relPath, deleteKey:f.relPath, url:f.url, title:f.fileName, detail:f.folder }))
    : (archiveOn ? combineCardImages(current, past, chatId, origin) : current).map(row => ({
        key: shotKey(row, chatId, origin), row,
        deleteKey: row.archive ? undefined : `${row.floor}::${row.item.id}::${row.item.imageUrl}`,
        url: row.item.imageUrl, title: row.item.plan?.captionZh || galleryFileName(row.item.imageUrl) || '剧情插图',
        detail: '#' + row.floor + (row.archive ? ' · ' + row.archive : row.isHistory ? ' · 历史' : ''),
      })), [album.active, album.items, archiveOn, current, past, chatId, origin]);
  const term = query.trim().toLowerCase();
  const visible = shots.filter(shot => {
    if (!album.active && group !== ALL_SHOTS && (groups.byImage[shot.key] || LOOSE_SHOTS) !== group) return false;
    if (!term) return true;
    if (/^#\d+$/.test(term) && shot.row) return shot.row.floor === Number(term.slice(1));
    const cast = shot.row?.item.plan?.presentCharacters;
    return [shot.title, shot.detail, galleryFileName(shot.url), Array.isArray(cast) ? cast.map(p => p?.name).join(' ') : '']
      .some(field => String(field ?? '').toLowerCase().includes(term));
  });
  const chosen = visible.filter(shot => selected.has(shot.key));
  const previewIndex = visible.findIndex(shot => previewId(shot) === preview);
  const active = visible[previewIndex];
  const previewRow = album.active && active
    ? current.find(row => normalizeLocalUserImageKey(row.item.imageUrl, origin) === active.key)
    : active?.row;
  const live = current.filter(row => !row.isHistory);
  const hidden = live.length > 0 && live.every(row => row.item.collapsed);

  const finish = () => { pick(new Set()); setBatch(false); };
  const openSheet = (which: Sheet) => { setInput(''); setSheet(which); };
  const applyGroup = (name: string, create = false) => {
    if (create && (!name || [ALL_SHOTS, LOOSE_SHOTS, ...groups.names].includes(name))) {
      toast('warning', name ? '分组已存在' : '请先填写分组名称');
      return;
    }
    const next = create ? { ...groups, names:[...groups.names,name] } : groups;
    const updated = sheet === 'move' ? moveImages(next, chosen.map(x => x.key), name) : next;
    if (updated !== groups) {
      try { c.accountStorage.setItem(storeKey, JSON.stringify(updated)); }
      catch { toast('error', '分组没有保存，请检查酒馆的账号存储。'); return; }
      setGroups(updated);
    }
    setGroup(name); setQuery(''); setSheet(null); finish();
  };
  const toggle = (key: string) => pick(prev => {
    const next = new Set(prev);
    if (!next.delete(key)) next.add(key);
    return next;
  });
  const remove = async (targets: Shot[]) => {
    if (targets.some(x => !x.deleteKey) || archiveOn) return;
    if (await onDelete(new Set(targets.map(x => x.deleteKey!)))) finish();
  };
  const zip = async () => {
    setPacking(true);
    try { await downloadBatch(chosen); }
    catch (error) { toast('warning', (error as Error).message); }
    finally { setPacking(false); }
  };

  return <div class="stm-dg">
    <div data-stn-part="segments" class="stm-dg-tabs" role="tablist" aria-label="画廊范围">
      {([['chat','当前聊天'],['card','本卡全部'],['album','全角色相册']] as const).map(([id,label]) =>
        (id !== 'card' || !!avatar) && <button type="button" key={id} role="tab" disabled={locked} aria-selected={id === scope}
          onClick={() => {
            if (scope === id) return;
            setWholeCard(id === 'card'); album.show(id === 'album'); setGroup(ALL_SHOTS); setQuery(''); finish();
          }}>{label}</button>)}
    </div>
    <div class="stm-current-box">
      {album.active ? <CurrentLine icon="folder" label="相册文件夹" value={album.folder || '请选择'}
        onClick={() => { if (!locked && album.folders.length) openSheet('folder'); }} /> :
        <CurrentLine icon="folder" label="分组" value={group} onClick={() => { if (!locked) openSheet('groups'); }} />}
      {!album.active && <div class="stm-dg-hide">
        <span>{archiveOn ? '隐藏当前聊天的正文配图' : '隐藏正文中的配图'}</span>
        <Toggle title="隐藏本次聊天正文中的配图" disabled={!live.length || locked} checked={hidden}
          onChange={value => setAllChatIllustrationsCollapsed(value)} />
      </div>}
    </div>
    {archiveOn && notice && <p class="stm-dg-note">{notice}</p>}
    <div class="stm-dg-tools">
      <strong>{retrieving ? '读取中…' : visible.length + ' 张图片'}</strong>
      {privateAction && <button type="button" onClick={privateAction.open}>{privateAction.label}</button>}
      <button data-stn-intent="refresh" type="button" disabled={locked || retrieving} onClick={() => {
        finish();
        if (album.active) album.refresh();
        else if (archiveOn) reload(revision + 1);
        else illustTick.value++;
      }}>刷新</button>
      <button type="button" disabled={locked || retrieving || !batch && !visible.length}
        onClick={() => batch ? finish() : setBatch(true)}>{batch ? '完成' : '多选'}</button>
    </div>
    {(shots.length > 0 || query) && <div data-stn-part="search-box" class="stm-current-search">
      <i class="fa-solid fa-magnifying-glass" aria-hidden="true" />
      <SearchField type="search" placeholder={album.active ? '搜索图片文件名' : '搜索标题、角色或 #楼号'} aria-label="搜索画廊图片"
        value={query} disabled={locked} onSearch={text => { setQuery(text); pick(new Set()); }} />
    </div>}
    {batch && <div class="stm-dg-actions">
      <button type="button" disabled={!visible.length || locked} onClick={() => pick(
        chosen.length === visible.length ? new Set() : new Set(visible.map(s => s.key)))}>
        {chosen.length > 0 && chosen.length === visible.length ? '取消全选' : '全选'} ({chosen.length})</button>
      {!album.active && <button type="button" disabled={locked || !chosen.length} onClick={() => openSheet('move')}>移动到分组</button>}
      <button data-stn-intent="download" type="button" disabled={locked || !chosen.length} onClick={zip}>{packing ? '打包中…' : '批量下载'}</button>
      {!archiveOn && <button data-stn-intent="delete" type="button" class="is-danger" disabled={locked || !chosen.length} onClick={() => remove(chosen)}>删除选中图片</button>}
    </div>}
    {album.active && album.loading ? null : !visible.length ? <p class="stm-dg-note" role="status">
      {query ? '没有匹配的图片' : retrieving ? '' : group !== ALL_SHOTS ? '分组为空。回到全部图片，多选后可移入这个分组。' : '这里还没有配图。'}
    </p> : <div class="stm-dg-grid">
      {visible.map(shot => <button type="button" key={shot.key} disabled={locked} aria-pressed={batch ? selected.has(shot.key) : undefined}
        aria-label={shot.detail + ' ' + shot.title} title={shot.detail + ' ' + shot.title}
        onClick={() => batch ? toggle(shot.key) : setPreview(previewId(shot))}>
        <img loading="lazy" alt="" src={shot.url} referrerPolicy="no-referrer" />
        <small>{shot.detail}</small>
        {batch && <i aria-hidden="true" class={selected.has(shot.key) ? 'fa-solid fa-circle-check' : 'fa-regular fa-circle'} />}
      </button>)}
    </div>}
    {sheet && <DrawSheet title={sheet === 'folder' ? '相册文件夹' : sheet === 'move' ? `移动 ${chosen.length} 张图片` : '选择画廊分组'}
      onClose={() => setSheet(null)}>
      <div class="stm-current-sheet-body">
        {sheet === 'folder' ? <>
          <div data-stn-part="search-box" class="stm-current-search">
            <SearchField type="search" value={input} placeholder="搜索相册文件夹" aria-label="搜索相册文件夹" onSearch={setInput} />
          </div>
          {album.folders.filter(f => f.toLowerCase().includes(input.trim().toLowerCase())).map(f =>
            <button data-stn-part="option" class="stm-draw-option" type="button" key={f} aria-pressed={f === album.folder}
              onClick={() => { finish(); setQuery(''); setSheet(null); album.change(f); }}>{f}</button>)}
        </> : <>
          {(sheet === 'groups' ? [ALL_SHOTS,LOOSE_SHOTS,...groups.names] : [LOOSE_SHOTS,...groups.names]).map(name =>
            <button type="button" key={name} data-stn-part="option" class="stm-draw-option" aria-pressed={sheet === 'groups' && name === group}
              onClick={() => applyGroup(name)}>{name}</button>)}
          <form class="stm-dg-add" onSubmit={event => { event.preventDefault(); applyGroup(input.trim(), true); }}>
            <input type="text" value={input} aria-label="新分组名称" placeholder="新分组名称" maxLength={45}
              onInput={e => setInput(e.currentTarget.value)} />
            <button data-stn-intent="create" type="submit" disabled={!input.trim()}>{sheet === 'move' ? '新建并移入' : '新建分组'}</button>
          </form>
        </>}
      </div>
    </DrawSheet>}
    {active && <MobileGalleryLightbox url={active.url} fileName={galleryFileName(active.url) || active.title}
      title={active.title} folder={active.detail} suggestedName={previewRow?.item.plan?.presentCharacters?.[0]?.name || (album.active ? album.folder : card?.name)}
      item={previewRow?.item} floor={previewRow?.floor} allowVersions={!album.active && !!previewRow && !previewRow.isHistory && !previewRow.archive}
      index={previewIndex} count={visible.length} onStep={i => setPreview(previewId(visible[i]))} onClose={() => setPreview('')}
      onInspect={() => onInspect(active.url, galleryFileName(active.url) || active.title)}
      onRotate={() => { void addIllustrationToUserRotation(active.url, active.title); }}
      onDelete={archiveOn ? undefined : () => { void remove([active]); }}
      onJump={previewRow && !previewRow.archive ? () => onJump(previewRow.floor) : undefined} />}
  </div>;
}
