/**
 * 星绘通用插图画廊组件（聊天侧栏与全局「星绘 › ⑤ 插图画廊」共用）：
 * - 支持切换查看「当前对话插图」（按楼层倒序、支持一键定位楼层、全部隐藏/展开）与「全角色历史相册」（直接读取酒馆 `user/images/<角色>/` 目录）；
 * - 支持单张一键删除（同步从楼层移除并清理服务端磁盘图片文件，不留垃圾占空间）以及多选「批量删除」；
 * - 支持放大灯箱预览、解析 NAI 原图画师串、存为角色参考图、设为当前 User 头像与原图下载。
 */
import { GenerationRecord } from './GenerationRecord';
import { MobileGalleryLightbox, galleryFileName } from './MobileGalleryLightbox';
import { useTouchStudio } from './useStudioMobile';
import { useEffect, useLayoutEffect, useRef, useState } from 'preact/hooks';
import { DrawGallery } from './current/DrawGallery';
import { jumpToChatFloor } from '../tools/perfEngine';
import { useCardLocal } from './pages/CardLocalNav';
import { closePanel } from './Panel';
import { normalizeLocalUserImageKey, type MessageIllustration } from '../core/illust';
import { privateGalleryAddon } from '../privateSlot';
import { charsTick } from '../shell/characters';
import { confirmText, ctx, currentCharacter, toast, type Any } from '../st/st';
import {
  activeUserInfo,
  addIllustrationToUserRotation,
  backfillChatGalleryArchiveFromCurrentChat,
  bindImageAsCharacterRef,
  deleteServerImageByPath,
  illustTick,
  listCurrentChatGalleryIllustrations,
  listServerFolderImages,
  listServerImageFolders,
  reconcileMissingChatIllustrations,
  removeIllustrationAndFile,
  setAllChatIllustrationsCollapsed,
  setIllustrationAsCurrentUserAvatar,
  type ServerAlbumImageItem,
} from '../tools/illust/engine';
import { openIllustrationLightbox } from '../tools/illust/inlineMount';
import { openNaiInspector } from '../tools/illust/naiInspect';
import { downloadCleanImage, downloadOriginalImage } from '../tools/illust/cleanDownload';
import { Empty, ToolButton } from './common';
import { Section } from './pages/parts';
import { closeSheet } from './views';
import { MoreMenu, type MoreItem } from './Menu';
import { RosterGalleryCard, RosterGalleryTabs, type RosterTabChange } from './RosterGalleryStudio';

function downloadGalleryImage(url: string, name: string): void {
  downloadOriginalImage(url, name);
}

export function IllustGalleryPanel({ mode, onStudioTab }: { mode: 'chat' | 'global'; onStudioTab?: RosterTabChange }) {
  const mobile = useTouchStudio();
  const [previewChatKey, setPreviewChatKey] = useState<{floor: number; id: string; historyUrl?: string} | null>(null);
  const [collapsed, setCollapsed] = useState(false);
  void illustTick.value;
  void charsTick.value;
  const c = ctx();
  const char = currentCharacter();
  const drawer = !!useCardLocal() && !!(char || c.groupId);
  const user = activeUserInfo();
  const privAddon = privateGalleryAddon.value;

  const chatItems = listCurrentChatGalleryIllustrations();
  const reversedChatItems = chatItems.slice().reverse();

  useEffect(() => {
    backfillChatGalleryArchiveFromCurrentChat();
  }, [c.chatId]);

  const [sourceTab, setSourceTab] = useState<'chat' | 'album'>(() =>
    mode === 'global' && !char && !c.groupId ? 'album' : 'chat',
  );
  const [folders, setFolders] = useState<string[]>([]);
  const [activeFolder, setActiveFolder] = useState<string>('');
  const [albumItems, setAlbumItems] = useState<ServerAlbumImageItem[]>([]);
  const [loadingAlbum, setLoadingAlbum] = useState(() =>
    mode === 'global' && !char && !c.groupId,
  );

  const [selecting, setSelecting] = useState(false);
  const [pickedKeys, setPickedKeys] = useState<Set<string>>(new Set());
  const [deletingBusy, setDeletingBusy] = useState(false);
  const [previewAlbumUrl, setPreviewAlbumUrl] = useState<ServerAlbumImageItem | null>(null);

  // 刷新文件夹与直接切换共用一个序号：慢返回的 A 不得再覆盖 B 的列表或选区。
  const albumVersion = useRef(0);
  const loadAlbum = async (folder?: string) => {
    const ticket = ++albumVersion.current;
    setLoadingAlbum(true);
    setPreviewAlbumUrl(null);
    setAlbumItems([]);
    setPickedKeys(new Set());
    setSelecting(false);
    try {
      if (folder === undefined) {
        const list = await listServerImageFolders();
        if (ticket !== albumVersion.current) return;
        setFolders(list);
        const owner = c.groupId ? String(c.groupId) : String(char?.name ?? '').trim();
        folder = list.includes(activeFolder) ? activeFolder : list.includes(owner) ? owner : (list[0] ?? '');
      }
      setActiveFolder(folder);
      const imgs = folder ? await listServerFolderImages(folder) : [];
      if (ticket === albumVersion.current) setAlbumItems(imgs.filter(x => x.folder === folder));
    } finally {
      if (ticket === albumVersion.current) setLoadingAlbum(false);
    }
  };

  useLayoutEffect(() => {
    setSelecting(false);
    setPickedKeys(new Set());
    if (sourceTab === 'album') void loadAlbum();
    return () => { albumVersion.current++; };
  }, [sourceTab, char?.avatar, c.chatId]);

  const mounted = useRef(true);
  useLayoutEffect(() => {
    mounted.current = true;
    return () => { mounted.current = false; };
  }, []);
  const jumpToFloor = async (floor: number) => {
    if (mode === 'global' && !drawer) closeSheet();
    // 复用剧情目录逐页加载尚未挂载的旧楼。没有定位成功时保留画廊，方便重试。
    if (!await jumpToChatFloor(floor).catch(() => false)) {
      toast('warning', `未能定位到第 #${floor} 楼`);
      return;
    }
    if (drawer && mobile && mounted.current) closePanel();
  };

  const togglePick = (key: string) => {
    setPickedKeys((prev) => {
      const next = new Set(prev);
      if (next.has(key)) next.delete(key);
      else next.add(key);
      return next;
    });
  };

  const handleDeleteSingleChatItem = async (floor: number, item: MessageIllustration) => {
    if (deletingBusy) return;
    const ok = await confirmText(
      `删除第 #${floor} 楼插图？`,
      `将从第 #${floor} 楼移除「${item.plan.captionZh || '剧情插图'}」并清理原图文件。`,
      '删除',
    );
    if (!ok) return;
    setDeletingBusy(true);
    try {
      await removeIllustrationAndFile(floor, item.id, { deleteDiskFile: true, imageUrl: item.imageUrl });
      toast('info', '已删除该插图');
    } finally {
      setDeletingBusy(false);
    }
  };

  const handleDeleteSingleAlbumItem = async (item: ServerAlbumImageItem) => {
    if (deletingBusy || loadingAlbum || item.folder !== activeFolder) return;
    const ticket = albumVersion.current;
    const ok = await confirmText(
      '彻底删除相册原图？',
      `确定从「${item.folder}」相册删除文件 ${item.fileName} 吗？若当前对话引用了该图也会一并移除。`,
      '删除原图',
    );
    if (!ok || ticket !== albumVersion.current) return;
    setDeletingBusy(true);
    try {
      const done = await deleteServerImageByPath(item.relPath);
      if (done) {
        setAlbumItems((prev) => prev.filter((x) => x.relPath !== item.relPath));
        toast('info', '已删除原图文件');
      } else {
        toast('error', '删除失败，请检查文件权限或刷新后重试');
      }
    } finally {
      setDeletingBusy(false);
    }
  };

  // 避免确认对话框期间切到其他卡或存档，仍按同一楼号修改新聊天。
  const handleBatchDelete = async (keys = pickedKeys) => {
    if (deletingBusy || keys.size === 0) return;
    const count = keys.size;
    const ticket = albumVersion.current;
    const targets = albumItems.filter(x => x.folder === activeFolder && keys.has(x.relPath));
    if (sourceTab === 'album' && (loadingAlbum || targets.length !== count)) return;
    const chatId = c.getCurrentChatId?.() || c.chatId;
    const avatar = char?.avatar;
    const group = c.groupId;
    const unchanged = () => {
      const now = ctx();
      return mounted.current && ticket === albumVersion.current && (now.getCurrentChatId?.() || now.chatId) === chatId &&
        now.groupId === group && currentCharacter()?.avatar === avatar;
    };
    const ok = await confirmText(
      count === 1 ? '删除这张图片？' : `批量删除 ${count} 张图片？`,
      sourceTab === 'chat'
        ? `将从当前对话楼层中移除选中的 ${count} 张插图并同步清理磁盘原图文件。`
        : `将从「${activeFolder}」相册彻底删除选中的 ${count} 张图片文件。`,
      `删除 ${count} 张`,
    );
    if (!ok || !unchanged()) return;

    setDeletingBusy(true);
    try {
      if (sourceTab === 'chat') {
        for (const { floor, item } of reversedChatItems) {
          const k = `${floor}::${item.id}::${item.imageUrl}`;
          if (keys.has(k)) {
            if (!unchanged()) return;
            await removeIllustrationAndFile(floor, item.id, { deleteDiskFile: true, imageUrl: item.imageUrl });
          }
        }
      } else {
        const removed = new Set<string>();
        for (const t of targets) {
          if (!unchanged()) return;
          if (await deleteServerImageByPath(t.relPath)) removed.add(t.relPath);
        }
        if (!unchanged()) return;
        setAlbumItems(prev => prev.filter(x => !removed.has(x.relPath)));
        setPickedKeys(prev => new Set([...prev].filter(key => !removed.has(key))));
        if (removed.size !== targets.length) {
          toast('warning', `已删除 ${removed.size} 张，另有 ${targets.length - removed.size} 张删除失败`);
          return;
        }
      }
      setPickedKeys(new Set());
      setSelecting(false);
      toast('success', `已删除 ${count} 张图片`);
      return true;
    } finally {
      setDeletingBusy(false);
    }
  };

  const onInspectUrl = async (url: string, name: string) => {
    try {
      const res = await fetch(url, { cache: 'no-cache' });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const blob = await res.blob();
      await openNaiInspector({ blob, fileName: /\.(png|webp)$/i.test(name) ? name : `${name}.png` });
    } catch (e) {
      toast('error', `无法读取原图元数据：${(e as Error).message}`);
    }
  };

  const totalCurrentKeys = sourceTab === 'chat'
    ? reversedChatItems.map(({ floor, item }) => `${floor}::${item.id}::${item.imageUrl}`)
    : albumItems.map((x) => x.relPath);
  const allPicked = totalCurrentKeys.length > 0 && totalCurrentKeys.every((k) => pickedKeys.has(k));

  const previewChat = (floor: number, item: MessageIllustration, isHistory: boolean) => {
    if (!mobile) return openIllustrationLightbox(item, isHistory ? undefined : floor);
    setPreviewChatKey({ floor, id: item.id, historyUrl: isHistory ? item.imageUrl : undefined });
  };
  const closePreview = () => { setPreviewChatKey(null); setPreviewAlbumUrl(null); };
  const albumKey = previewAlbumUrl && normalizeLocalUserImageKey(previewAlbumUrl.url, location.origin);
  const linked = previewAlbumUrl && reversedChatItems.find(row => row.item.imageUrl === previewAlbumUrl.url ||
    (albumKey && normalizeLocalUserImageKey(row.item.imageUrl, location.origin) === albumKey));
  const mobilePreview = (() => {
    if (!mobile) return null;
    if (previewAlbumUrl && sourceTab === 'album') {
      const index = albumItems.findIndex(x => x.relPath === previewAlbumUrl.relPath);
      if (index < 0) return null;
      const { fileName, folder, url } = previewAlbumUrl;
      return <MobileGalleryLightbox url={url} fileName={fileName} folder={folder} title={fileName}
        suggestedName={folder} index={index} count={albumItems.length} item={linked?.item} floor={linked?.floor}
        onStep={i => setPreviewAlbumUrl(albumItems[i])} onClose={closePreview}
        onInspect={() => { void onInspectUrl(url, fileName); }}
        onDelete={() => { void handleDeleteSingleAlbumItem(previewAlbumUrl); }}
        onJump={linked ? () => jumpToFloor(linked.floor) : undefined} />;
    }
    if (!previewChatKey || sourceTab !== 'chat') return null;
    const index = reversedChatItems.findIndex(({ floor, item, isHistory }) =>
      floor === previewChatKey.floor && item.id === previewChatKey.id &&
      (previewChatKey.historyUrl ? item.imageUrl === previewChatKey.historyUrl : !isHistory));
    if (index < 0) return null;
    const { floor, item, isHistory } = reversedChatItems[index];
    const title = item.plan.captionZh || '剧情插图';
    const name = item.plan.presentCharacters?.[0]?.name || char?.name;
    const fileName = galleryFileName(item.imageUrl) || title;
    return <MobileGalleryLightbox url={item.imageUrl} fileName={fileName} folder={`${name || '#' + floor} · 当前对话${isHistory ? ' · 历史' : ''}`}
      title={`#${floor} ${title}`} suggestedName={name} index={index} count={reversedChatItems.length}
      item={item} floor={floor} allowVersions={!isHistory}
      onStep={i => { const row = reversedChatItems[i]; previewChat(row.floor, row.item, row.isHistory); }}
      onClose={closePreview} onInspect={() => { void onInspectUrl(item.imageUrl, fileName); }}
      onDelete={() => { void handleDeleteSingleChatItem(floor, item); }} onJump={() => jumpToFloor(floor)} />;
  })();

  const albumPreview = !mobile && previewAlbumUrl && (
        <div data-stn-part="viewer"
          class="stm-lightbox stn-scope"
          role="dialog"
          aria-modal="true"
          aria-label={previewAlbumUrl.fileName}
          onClick={() => setPreviewAlbumUrl(null)}
        >
          <div class="stm-lightbox-inner" onClick={(e) => e.stopPropagation()}>
            <div class="stm-lightbox-stage">
              <img src={previewAlbumUrl.url} alt={previewAlbumUrl.fileName} />
              <button
                type="button"
                class="stm-lightbox-close"
                aria-label="关闭大图预览"
                onClick={() => setPreviewAlbumUrl(null)}
              >
                <i class="fa-solid fa-xmark" />
              </button>
            </div>
            <div class="stm-lightbox-foot">
              <div class="stm-lightbox-meta">
                <b>{previewAlbumUrl.folder}</b>
                <small>{previewAlbumUrl.fileName}</small>
              </div>
              <div class="stm-lightbox-btns">
                <GenerationRecord key={previewAlbumUrl.url} url={previewAlbumUrl.url} item={linked?.item} />
                <button
                  type="button"
                  class="stn-btn stn-btn-small"
                  onClick={() => {
                    const { url, fileName } = previewAlbumUrl;
                    void onInspectUrl(url, fileName);
                  }}
                >
                  <i class="fa-solid fa-wand-magic-sparkles" /> 解析参数
                </button>
                <button
                  type="button"
                  class="stn-btn stn-btn-small"
                  onClick={() => { void setIllustrationAsCurrentUserAvatar(previewAlbumUrl.url); }}
                >
                  <i class="fa-solid fa-user-check" /> 设为 User 头像
                </button>
                <button data-stn-intent="download"
                  type="button"
                  class="stn-btn stn-btn-small"
                  title="抹除文件头块与透明通道/RGB隐写水印，导出安全晒图用纯净 PNG"
                  onClick={() => { void downloadCleanImage(previewAlbumUrl.url, previewAlbumUrl.fileName); }}
                >
                  <i class="fa-solid fa-shield-halved" /> 去元下载
                </button>
                <button data-stn-intent="download"
                  type="button"
                  class="stn-btn stn-btn-small"
                  onClick={() => downloadGalleryImage(previewAlbumUrl.url, previewAlbumUrl.fileName)}
                >
                  <i class="fa-solid fa-download" /> 下载原图
                </button>
                <button data-stn-intent="delete"
                  type="button"
                  class="stn-btn stn-btn-small stm-stop-btn"
                  onClick={() => {
                    const target = previewAlbumUrl;
                    setPreviewAlbumUrl(null);
                    void handleDeleteSingleAlbumItem(target);
                  }}
                >
                  <i class="fa-solid fa-trash-can" /> 删除此图
                </button>
              </div>
            </div>
          </div>
        </div>
      );

  if (drawer) return <>
    {onStudioTab && <RosterGalleryTabs tab="gallery" count={chatItems.length} onChange={onStudioTab} />}
    <DrawGallery key={JSON.stringify([char?.avatar, c.groupId, c.getCurrentChatId?.(), c.chatId])}
      current={reversedChatItems} busy={deletingBusy} onDelete={handleBatchDelete}
      onInspect={onInspectUrl} onJump={jumpToFloor}
      album={{ active: sourceTab === 'album', folders, folder: activeFolder, items: albumItems, loading: loadingAlbum,
        show: active => setSourceTab(active ? 'album' : 'chat'), change: loadAlbum,
        refresh: () => loadAlbum() }}
    />
  </>;

  if (onStudioTab) {
    const loading = sourceTab === 'album' && loadingAlbum;
    const toggleAllChat = (hide: boolean) => {
      const n = setAllChatIllustrationsCollapsed(hide);
      toast('info', `已${hide ? '隐藏收起' : '展开'}本存档 ${n} 张插图`);
    };
    const renderTile = (key: string, url: string, title: string, subtitle: string, actions: MoreItem[],
      open: () => void, floorLabel?: string) => {
      const picked = pickedKeys.has(key);
      return (
        <div key={key} data-stn-frame="none" class={`stm-gallery-item sp-rg-tile${picked ? ' is-picked' : ''}`}>
          <button data-stn-part="artwork" type="button" class="sp-rg-art" aria-pressed={selecting ? picked : undefined}
            onClick={() => selecting ? togglePick(key) : open()} disabled={deletingBusy}>
            <img src={url} alt="" loading="lazy" referrerPolicy="no-referrer"
              onError={floorLabel ? () => { void reconcileMissingChatIllustrations([url]); } : undefined} />
            {selecting ? <span class="sp-rg-check">{picked ? '✓' : ''}</span> : floorLabel && <span>{floorLabel}</span>}
            <b>{title}</b><small>{subtitle}</small>
          </button>
          {!selecting && !deletingBusy && <MoreMenu title={title} items={actions}>···</MoreMenu>}
        </div>
      );
    };

    return <>
      <RosterGalleryTabs tab="gallery" count={chatItems.length} onChange={onStudioTab} />
      <RosterGalleryCard title="插图画廊" collapsed={collapsed} onToggle={() => setCollapsed(!collapsed)}
        summary={loading ? '读取中…' : `${totalCurrentKeys.length} 张插图`}
        actions={<>
          {sourceTab === 'chat' && !selecting && chatItems.length > 0 &&
            <MoreMenu title="对话插图" items={[
              { icon: 'fa-eye-slash', text: '全部隐藏', onClick: () => toggleAllChat(true) },
              { icon: 'fa-eye', text: '全部展开', onClick: () => toggleAllChat(false) },
            ]}>···</MoreMenu>}
          <ToolButton class={`sp-rg-action${selecting ? ' is-danger' : ''}`}
            disabled={deletingBusy || loading || (!selecting && !totalCurrentKeys.length)}
            onClick={() => { setSelecting(!selecting); setPickedKeys(new Set()); }}>
            {selecting ? '完成' : '批量删图'}
          </ToolButton>
        </>}>
        <div data-stn-part="segments" class="sp-rg-tabs is-inner" role="tablist" aria-label="画廊范围">
          <button type="button" role="tab" aria-selected={sourceTab === 'chat'} disabled={deletingBusy}
            onClick={() => setSourceTab('chat')}>当前对话</button>
          <button type="button" role="tab" aria-selected={sourceTab === 'album'} disabled={deletingBusy}
            onClick={() => setSourceTab('album')}>全角色相册</button>
        </div>
        {sourceTab === 'album' && <div class="sp-rg-line">
          {folders.length > 0 && <select data-stn-part="filter" class="sp-rg-query" aria-label="切换角色相册文件夹"
            value={activeFolder} disabled={loadingAlbum || deletingBusy}
            onChange={e => { void loadAlbum(e.currentTarget.value); }}>
            {folders.map(f => <option key={f} value={f}>{f}</option>)}
          </select>}
          <button data-stn-intent="refresh" type="button" class="sp-rg-action" disabled={loadingAlbum || deletingBusy}
            onClick={() => { void loadAlbum(); }}>刷新相册</button>
        </div>}
        {selecting && <div data-stn-part="tools" data-stn-frame="none" class="sp-rg-batch">
          <b>已勾选 {pickedKeys.size} 张插图</b>
          <ToolButton class="sp-rg-action" disabled={deletingBusy}
            onClick={() => setPickedKeys(allPicked ? new Set() : new Set(totalCurrentKeys))}>
            {allPicked ? '取消全选' : '全选'}
          </ToolButton>
          <button data-stn-intent="delete" type="button" class="sp-rg-action is-danger" disabled={deletingBusy || !pickedKeys.size}
            onClick={() => { void handleBatchDelete(); }}>{deletingBusy ? '删除中…' : '确认删除'}</button>
        </div>}
        {loading ? <small class="sp-rg-note">正在读取相册目录…</small> : totalCurrentKeys.length === 0 ?
          <small class="sp-rg-note">{sourceTab === 'chat' ? '当前对话还没有插图，可在全角色相册查看历史插图。' : '暂无已保存的角色插图。'}</small>
          : <div class="stm-gallery-grid sp-rg-gallery">
            {sourceTab === 'chat' ? reversedChatItems.map(({ floor, item, isHistory }) => {
              const title = item.plan.captionZh || '剧情插图';
              const name = item.plan.presentCharacters?.[0]?.name || char?.name;
              return renderTile(`${floor}::${item.id}::${item.imageUrl}`, item.imageUrl, title,
                [name, item.model || item.backend].filter(Boolean).join(' · '), [
                  { icon: 'fa-location-dot', text: `定位到 #${floor} 楼`, onClick: () => jumpToFloor(floor) },
                  { icon: 'fa-id-card', text: '存为角色参考图', onClick: () => { void bindImageAsCharacterRef(item.imageUrl, name); } },
                  { icon: 'fa-user-check', text: '设为当前 User 头像', onClick: () => { void setIllustrationAsCurrentUserAvatar(item.imageUrl); } },
                  { icon: 'fa-images', text: '加入头像轮换池', onClick: () => { void addIllustrationToUserRotation(item.imageUrl, item.plan.captionZh); } },
                  { icon: 'fa-shield-halved', intent: 'download' as const, text: '去元下载', onClick: () => { void downloadCleanImage(item.imageUrl, title); } },
                  { icon: 'fa-download', intent: 'download' as const, text: '下载原图', onClick: () => downloadOriginalImage(item.imageUrl, title) },
                  { icon: 'fa-trash-can', danger: true, intent: 'delete' as const, text: '删除此图', onClick: () => { void handleDeleteSingleChatItem(floor, item); } },
                ], () => previewChat(floor, item, isHistory), `#${floor}${isHistory ? ' · 历史' : ''}`);
            }) : albumItems.map(item => renderTile(item.relPath, item.url, item.fileName, item.folder, [
              { icon: 'fa-wand-magic-sparkles', text: '解析参数', onClick: () => { void onInspectUrl(item.url, item.fileName); } },
              { icon: 'fa-id-card', text: '存为角色参考图', onClick: () => { void bindImageAsCharacterRef(item.url, item.folder); } },
              { icon: 'fa-images', text: '加入头像轮换池', onClick: () => { void addIllustrationToUserRotation(item.url, item.fileName); } },
              { icon: 'fa-shield-halved', intent: 'download' as const, text: '去元下载', onClick: () => { void downloadCleanImage(item.url, item.fileName); } },
              { icon: 'fa-download', intent: 'download' as const, text: '下载原图', onClick: () => downloadGalleryImage(item.url, item.fileName) },
              { icon: 'fa-trash-can', danger: true, intent: 'delete' as const, text: '删除原图', onClick: () => { void handleDeleteSingleAlbumItem(item); } },
            ], () => setPreviewAlbumUrl(item)))}
          </div>}
      </RosterGalleryCard>
      {mobilePreview}
    </>;
  }

  return (
    <div class="stm-gallery-panel">
      <div class="stm-gallery-source-bar">
        <div data-stn-part="segments" class="stm-style-view-seg" role="tablist" aria-label="画廊范围">
          <button
            type="button"
            role="tab"
            aria-selected={sourceTab === 'chat'}
            class={sourceTab === 'chat' ? 'active' : ''}
            onClick={() => setSourceTab('chat')}
          >
            <i class="fa-solid fa-comments" /> 当前对话 ({chatItems.length})
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={sourceTab === 'album'}
            class={sourceTab === 'album' ? 'active' : ''}
            onClick={() => setSourceTab('album')}
          >
            <i class="fa-solid fa-folder-open" /> 全角色相册
          </button>
        </div>

        <div class="stm-sec-act-group">
          {privAddon && mode === 'chat' && (
            <button
              type="button"
              class="stn-btn stn-btn-small stn-btn-primary"
              title={privAddon.title || privAddon.label}
              onClick={() => privAddon.open()}
            >
              <i class={`fa-solid ${privAddon.icon || 'fa-images'}`} /> {privAddon.label}
            </button>
          )}
          {totalCurrentKeys.length > 0 && !selecting && (
            <button
              type="button"
              class="stn-btn stn-btn-small"
              onClick={() => {
                setSelecting(true);
                setPickedKeys(new Set());
              }}
            >
              <i class="fa-solid fa-square-check" /> 批量删图
            </button>
          )}
          {selecting && (
            <>
              <button
                type="button"
                class="stn-linkbtn"
                onClick={() => setPickedKeys(allPicked ? new Set() : new Set(totalCurrentKeys))}
              >
                {allPicked ? '取消全选' : '全选'}
              </button>
              <button data-stn-intent="delete"
                type="button"
                class="stn-btn stn-btn-small stm-stop-btn"
                disabled={pickedKeys.size === 0 || deletingBusy}
                onClick={() => { void handleBatchDelete(); }}
              >
                <i class="fa-solid fa-trash-can" /> {deletingBusy ? '删除中…' : `删除 (${pickedKeys.size})`}
              </button>
              <button
                type="button"
                class="stn-btn stn-btn-small stn-btn-quiet"
                onClick={() => {
                  setSelecting(false);
                  setPickedKeys(new Set());
                }}
              >
                完成
              </button>
            </>
          )}
        </div>
      </div>

      {sourceTab === 'chat' && (
        <Section
          title={`本存档插图 (${chatItems.length})`}
          actions={
            chatItems.length > 0 && !selecting ? (
              <span class="stm-sec-act-group">
                <button
                  type="button"
                  class="stn-btn stn-btn-small stn-btn-quiet"
                  title="一键将正文中所有插图收起为折叠细条（防窥省屏）"
                  onClick={() => {
                    const n = setAllChatIllustrationsCollapsed(true);
                    toast('info', `已隐藏收起本存档 ${n} 张插图`);
                  }}
                >
                  全部隐藏
                </button>
                <button
                  type="button"
                  class="stn-btn stn-btn-small stn-btn-quiet"
                  title="一键展开正文中所有已隐藏的插图"
                  onClick={() => {
                    const n = setAllChatIllustrationsCollapsed(false);
                    toast('info', `已展开本存档 ${n} 张插图`);
                  }}
                >
                  全部展开
                </button>
              </span>
            ) : undefined
          }
        >
          {reversedChatItems.length === 0 ? (
            <Empty>
              当前对话还没有插图。可以在聊天楼层右上角点「🎨」、双击/框选段落生图，或切换到上方「全角色相册」查看以前生成过的历史插图。
            </Empty>
          ) : (
            <div class={`stm-gallery-grid ${mode === 'global' ? 'is-wide' : ''}`}>
              {reversedChatItems.map(({ floor, item, isHistory }) => {
                const pickKey = `${floor}::${item.id}::${item.imageUrl}`;
                const isPicked = pickedKeys.has(pickKey);
                return (
                  <div key={pickKey} class={`stm-gallery-item ${isPicked ? 'is-picked' : ''}`}>
                    <div class="stm-gallery-thumb-wrap">
                      <button
                        type="button"
                        class="stm-gallery-thumb"
                        onClick={() => {
                          if (selecting) togglePick(pickKey);
                          else previewChat(floor, item, isHistory);
                        }}
                        title={selecting ? '点击勾选/取消' : '点击放大查看原图'}
                      >
                        <img
                          src={item.imageUrl}
                          alt={item.plan.captionZh}
                          loading="lazy"
                          referrerPolicy="no-referrer"
                          onError={() => {
                            void reconcileMissingChatIllustrations([item.imageUrl]);
                          }}
                        />
                        <span class="stm-gallery-floor" title={isHistory ? `第 #${floor} 楼历史生成插图` : `第 #${floor} 楼当前插图`}>
                          #{floor}{isHistory ? ' · 历史' : ''}
                        </span>
                      </button>
                      {selecting ? (
                        <button
                          type="button"
                          class={`stm-gallery-check ${isPicked ? 'on' : ''}`}
                          aria-label="选择此图"
                          onClick={() => togglePick(pickKey)}
                        >
                          {isPicked ? <i class="fa-solid fa-square-check" /> : <span class="stm-hollow-sq" aria-hidden="true" />}
                        </button>
                      ) : (
                        <button data-stn-intent="delete"
                          type="button"
                          class="stm-gallery-del-orb"
                          title="删除这张插图（从楼层移除并清理原图）"
                          aria-label="删除此插图"
                          disabled={deletingBusy}
                          onClick={(e) => {
                            e.stopPropagation();
                            void handleDeleteSingleChatItem(floor, item);
                          }}
                        >
                          <i class="fa-solid fa-trash-can" />
                        </button>
                      )}
                    </div>
                    <div class="stm-gallery-foot">
                      <span class="stm-gallery-cap" title={item.plan.captionZh}>{item.plan.captionZh || '剧情插图'}</span>
                      <div class="stm-gallery-btns">
                        <button type="button" class="stn-linkbtn" onClick={() => jumpToFloor(floor)} title="定位到所在楼层">定位</button>
                        <button data-stn-intent="save"
                          type="button"
                          class="stn-linkbtn"
                          onClick={() => { void bindImageAsCharacterRef(item.imageUrl, item.plan.presentCharacters?.[0]?.name || char?.name); }}
                          title="将这张插图存为角色参考图"
                        >
                          存角色
                        </button>
                        <button
                          type="button"
                          class="stn-linkbtn"
                          onClick={() => { void setIllustrationAsCurrentUserAvatar(item.imageUrl); }}
                          title={`设为「${user.name}」的头像`}
                        >
                          设头像
                        </button>
                        <button data-stn-intent="add"
                          type="button"
                          class="stn-linkbtn"
                          title={`加入「${user.name}」的头像轮换池，不替换头像`}
                          onClick={() => { void addIllustrationToUserRotation(item.imageUrl, item.plan.captionZh); }}
                        >
                          加轮换池
                        </button>
                        <button data-stn-intent="download"
                          type="button"
                          class="stn-linkbtn"
                          title="剥离文件头与隐写水印，下载纯净无元图"
                          onClick={() => { void downloadCleanImage(item.imageUrl, item.plan.captionZh || 'illust'); }}
                        >
                          去元
                        </button>
                        <button data-stn-intent="download"
                          type="button"
                          class="stn-linkbtn"
                          title="下载保存原图（含参数）"
                          onClick={() => downloadOriginalImage(item.imageUrl, item.plan.captionZh || 'illust')}
                        >
                          下载
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </Section>
      )}

      {sourceTab === 'album' && (
        <Section
          title={`角色历史生图相册${activeFolder ? ` · ${activeFolder} (${albumItems.length})` : ''}`}
          actions={
            <span class="stm-sec-act-group">
              {folders.length > 0 && (
                <select
                  class="text_pole stn-select stm-album-folder-pick"
                  aria-label="切换角色相册文件夹"
                  value={activeFolder}
                  onChange={(e) => { void loadAlbum((e.currentTarget as HTMLSelectElement).value); }}
                >
                  {folders.map((f) => (
                    <option key={f} value={f}>{f}</option>
                  ))}
                </select>
              )}
              <button data-stn-intent="refresh" data-stn-part="icon"
                type="button"
                class="stn-btn stn-btn-small stn-btn-quiet"
                disabled={loadingAlbum}
                onClick={() => { void loadAlbum(); }}
                title="重新扫描服务端相册目录"
              >
                <i class={`fa-solid fa-rotate ${loadingAlbum ? 'fa-spin' : ''}`} />
              </button>
            </span>
          }
        >
          {loadingAlbum ? (
            <div class="stm-gallery-loading">正在读取相册目录…</div>
          ) : folders.length === 0 || albumItems.length === 0 ? (
            <Empty>还没有找到已保存的角色插图文件。</Empty>
          ) : (
            <div class={`stm-gallery-grid ${mode === 'global' ? 'is-wide' : ''}`}>
              {albumItems.map((item) => {
                const isPicked = pickedKeys.has(item.relPath);
                return (
                  <div key={item.relPath} class={`stm-gallery-item ${isPicked ? 'is-picked' : ''}`}>
                    <div class="stm-gallery-thumb-wrap">
                      <button
                        type="button"
                        class="stm-gallery-thumb"
                        onClick={() => {
                          if (selecting) togglePick(item.relPath);
                          else setPreviewAlbumUrl(item);
                        }}
                        title={selecting ? '点击勾选/取消' : '点击放大查看原图'}
                      >
                        <img src={item.url} alt={item.fileName} loading="lazy" />
                      </button>
                      {selecting ? (
                        <button
                          type="button"
                          class={`stm-gallery-check ${isPicked ? 'on' : ''}`}
                          aria-label="选择此图"
                          onClick={() => togglePick(item.relPath)}
                        >
                          {isPicked ? <i class="fa-solid fa-square-check" /> : <span class="stm-hollow-sq" aria-hidden="true" />}
                        </button>
                      ) : (
                        <button data-stn-intent="delete"
                          type="button"
                          class="stm-gallery-del-orb"
                          title="彻底删除这张原图文件"
                          aria-label="删除原图"
                          disabled={deletingBusy}
                          onClick={(e) => {
                            e.stopPropagation();
                            void handleDeleteSingleAlbumItem(item);
                          }}
                        >
                          <i class="fa-solid fa-trash-can" />
                        </button>
                      )}
                    </div>
                    <div class="stm-gallery-foot">
                      <span class="stm-gallery-cap" title={item.fileName}>{item.fileName}</span>
                      <div class="stm-gallery-btns">
                        <button
                          type="button"
                          class="stn-linkbtn"
                          onClick={() => { void onInspectUrl(item.url, item.fileName); }}
                          title="解析 NAI 原图画师串与参数"
                        >
                          解析
                        </button>
                        <button
                          type="button"
                          class="stn-linkbtn"
                          onClick={() => { void bindImageAsCharacterRef(item.url, activeFolder); }}
                          title="设为角色参考图"
                        >
                          存角色
                        </button>
                        <button data-stn-intent="download"
                          type="button"
                          class="stn-linkbtn"
                          onClick={() => { void downloadCleanImage(item.url, item.fileName); }}
                          title="剥离文件头与隐写水印，下载纯净无元图"
                        >
                          去元
                        </button>
                        <button data-stn-intent="download"
                          type="button"
                          class="stn-linkbtn"
                          onClick={() => downloadGalleryImage(item.url, item.fileName)}
                          title="下载保存原图"
                        >
                          下载
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </Section>
      )}

      {mobilePreview || albumPreview}
    </div>
  );
}
