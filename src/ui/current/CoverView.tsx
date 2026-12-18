import { useEffect, useRef, useState } from 'preact/hooks';
import { ctx, currentCharacter, toast } from '../../st/st';
import { listCurrentChatGalleryIllustrations, listServerFolderImages, listServerImageFolders } from '../../tools/illust/engine';
import { collectCardArchives } from './galleryIndex';
import { DrawSheet } from './DrawSheet';

function localImage(src: string) {
  try {
    const url = new URL(src, location.href);
    return url.origin === location.origin && /^https?:$/.test(url.protocol) || /^data:image\/(png|jpeg|webp|gif);base64,/i.test(src);
  } catch { return false; }
}

export function CoverView({ avatar, name, upload, rotate }: {
  avatar: string; name: string; upload: (file?: File) => void; rotate?: () => void;
}) {
  const [open, show] = useState(false);
  const [gallery, browse] = useState(false);
  const [folders, setFolders] = useState<string[]>([]);
  const [folder, select] = useState('');
  const [images, setImages] = useState<string[]>([]);
  const [preview, pick] = useState('');
  const [loading, load] = useState(false);
  const [busy, wait] = useState(false);
  const [notice, report] = useState('');
  const pending = useRef<AbortController>();
  useEffect(() => () => pending.current?.abort(), []);
  useEffect(() => {
    if (!gallery) return;
    let live = true;
    void listServerImageFolders().then(names => { if (live) setFolders(names); });
    return () => { live = false; };
  }, [gallery]);
  useEffect(() => {
    if (!gallery) return;
    const ac = new AbortController();
    load(true); report(''); setImages([]);
    void (async () => {
      const urls: string[] = [];
      try {
        if (folder) urls.push(...(await listServerFolderImages(folder)).map(x => x.url));
        else {
          const c = ctx();
          if (currentCharacter()?.avatar === avatar) urls.push(...listCurrentChatGalleryIllustrations().map(x => x.item.imageUrl));
          const res = await fetch('/api/characters/chats', {
            method: 'POST', headers: c.getRequestHeaders(), signal: ac.signal,
            body: JSON.stringify({ avatar_url: avatar, metadata: true }),
          });
          if (!res.ok) throw Error();
          const data = collectCardArchives(await res.json(), avatar, '', location.origin);
          urls.push(...data.rows.map(x => x.item.imageUrl));
        }
      } catch {
        if (!ac.signal.aborted) report('部分存档读取失败，可切换相册查看。');
      } finally {
        if (!ac.signal.aborted) { setImages([...new Set(urls.filter(localImage))]); load(false); }
      }
    })();
    return () => ac.abort();
  }, [avatar, gallery, folder]);
  const close = () => {
    pending.current?.abort(); wait(false); pick(''); browse(false); show(false);
  };
  async function apply() {
    if (busy || !preview) return;
    const ac = pending.current = new AbortController();
    wait(true);
    try {
      const res = await fetch(preview, { redirect: 'error', signal: ac.signal });
      const blob = await res.blob();
      if (!res.ok || !blob.size || !/^image\/(png|jpeg|gif|webp|avif|bmp)$/i.test(blob.type)) throw Error();
      if (ac.signal.aborted) return;
      if (currentCharacter()?.avatar !== avatar) { close(); toast('warning', '角色已切换，请重新选择封面'); return; }
      upload(new File([blob], 'cover.' + blob.type.slice(6), { type: blob.type }));
      close();
    } catch {
      if (!ac.signal.aborted) { wait(false); toast('warning', '图片读取失败，请重新选择'); }
    }
  }
  return <div class="stm-current-photo">
    <img src={'/characters/' + encodeURIComponent(avatar)} alt={name} />
    <div class="stm-cover-actions">
      <button type="button" onClick={() => show(true)}><i class="fa-solid fa-camera" /> 更换封面</button>
      {rotate && <button type="button" onClick={rotate}><i class="fa-solid fa-images" /> 头像轮换</button>}
    </div>
    {open && <DrawSheet title={preview ? '预览封面' : gallery ? '从画廊选择' : '更换封面'} onClose={close}>
      {!gallery ? <>
        <button data-stn-intent="upload" type="button" data-stn-part="option" class="stm-draw-option" onClick={() => { close(); upload(); }}><i class="fa-solid fa-arrow-up-from-bracket" /> 本地上传</button>
        <button type="button" data-stn-part="option" class="stm-draw-option" onClick={() => browse(true)}><i class="fa-regular fa-images" /> 从画廊选择</button>
      </> : <>
        <div hidden={!!preview} class="stm-cover-source">
          <select aria-label="画廊相册" value={folder} onChange={e => select(e.currentTarget.value)}>
            <option value="">本卡配图</option>
            {folders.map(f => <option key={f} value={f}>{f}</option>)}
          </select>
        </div>
        <div class="stm-current-sheet-body" hidden={!!preview}>
          {notice && <p>{notice}</p>}
          {loading ? <p>正在读取画廊…</p> : !images.length ? <p>暂无本地图片，试试其他相册。</p> :
            <div class="stm-cover-grid">{images.map((url,i) =>
              <button type="button" key={url} onClick={() => pick(url)}><img loading="lazy" src={url} alt={'预览图片 ' + (i+1)} /></button>
            )}</div>}
        </div>
        {preview && <>
          <img class="stm-cover-preview" src={preview} alt={name + '的新封面预览'} />
          <div class="stm-cover-actions">
            <button type="button" disabled={busy} onClick={apply}>{busy ? '读取中…' : '使用此图'}</button>
            <button type="button" disabled={busy} onClick={() => pick('')}>重新选择</button>
          </div>
        </>}
      </>}
    </DrawSheet>}
  </div>;
}
