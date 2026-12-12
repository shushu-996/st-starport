import { createPortal } from 'preact/compat';
import { useEffect, useLayoutEffect, useRef, useState } from 'preact/hooks';
import { formatNaiSpendShort, type MessageIllustration } from '../core/illust';
import { bindImageAsCharacterRef, setIllustrationAsCurrentUserAvatar, switchIllustrationVersion } from '../tools/illust/engine';
import { downloadCleanImage, downloadOriginalImage } from '../tools/illust/cleanDownload';
import { inspectImageBlob } from '../tools/illust/naiInspect';
import { copyTextToClipboard } from '../tools/notebook';
import './illustMobileSheet.css';
import './illustEditorGalleryMobile.css';

export function galleryFileName(url: string): string {
  try {
    const source = new URL(url, location.href);
    if (/^https?:$/.test(source.protocol)) return decodeURIComponent(source.pathname.split('/').pop() || '');
  } catch { /* 短地址、损坏的转义或 data URL 不用作文件名 */ }
  return '';
}

/** 只在用户点开时读取本地原图元数据，不请求生图/识图模型。切图卸载旧图的请求与复制状态。 */
function PromptView({ url, item }: { url: string; item?: MessageIllustration }) {
  const [prompt, setPrompt] = useState<string | null>(item?.assembled?.fullPrompt || item?.assembled?.basePrompt || null);
  const [copied, setCopied] = useState(false);
  useEffect(() => {
    if (prompt !== null) return;
    const controller = new AbortController();
    const read = async () => {
      if (new URL(url, location.href).origin !== location.origin) return '';
      const response = await fetch(url, { signal: controller.signal });
      if (!response.ok) return '';
      const parsed = await inspectImageBlob(await response.blob());
      return parsed?.fullPrompt || parsed?.basePrompt || '';
    };
    void read().catch(() => '').then(value => {
      if (!controller.signal.aborted) setPrompt(value);
    });
    return () => controller.abort();
  }, [url, prompt]);
  const spend = item?.naiSpend;
  return <div class="sp-lb-prompt">
    <div class="sp-im-between">
      <b>生图提示词</b>
      {prompt && <button type="button" class="sp-im-link" onClick={async () => setCopied(await copyTextToClipboard(prompt))}>
        {copied ? '已复制' : '复制'}
      </button>}
    </div>
    <div>{prompt === null ? '正在读取原图参数…' : prompt || '没有找到这张图的提示词。'}</div>
    {item && <small>{item.backend} · {item.model} · {item.width}×{item.height} · Seed {item.seed}
      {spend && ` · ⚡ ${formatNaiSpendShort(spend)}（剩 ${spend.remainingAnlas.toLocaleString('zh-CN')} Anlas${spend.remainingBatteryPercent !== null ? ` / 电量 ${spend.remainingBatteryPercent}%` : ''}）`}
    </small>}
  </div>;
}

interface GalleryPreviewProps {
  url: string;
  fileName: string;
  title: string;
  folder: string;
  suggestedName?: string;
  item?: MessageIllustration;
  floor?: number;
  allowVersions?: boolean;
  index: number;
  count: number;
  onStep: (index: number) => void;
  onClose: () => void;
  onInspect: () => void;
  onDelete?: () => void;
  onRotate?: () => void;
  onJump?: () => void;
}

/** 工作台和侧栏画廊共用；左右翻页仅切换查看的图片，绝不替换聊天楼层的重绘版本。 */
export function MobileGalleryLightbox({
  url, fileName, title, folder, suggestedName, item, floor, allowVersions, index, count,
  onStep, onClose, onInspect, onDelete, onRotate, onJump,
}: GalleryPreviewProps) {
  const ref = useRef<HTMLDialogElement>(null);
  const [showPrompt, setShowPrompt] = useState(false);
  const versionCount = item?.versions?.length || 1;
  const step = (delta: number) => {
    if (count < 2) return;
    setShowPrompt(false);
    onStep((index + delta + count) % count);
  };
  const leave = (action: () => void) => {
    // 解析台、原生确认框和头像裁切器必须在灯箱退出顶层以后打开。
    ref.current?.close();
    onClose();
    action();
  };
  useLayoutEffect(() => {
    const dialog = ref.current;
    dialog?.showModal();
    return () => dialog?.close();
  }, []);
  return createPortal(
    <dialog class="stn-scope sp-im-sheet sp-rg-lightbox" aria-label={title} ref={ref}
      onCancel={e => { e.preventDefault(); onClose(); }}
      onKeyDown={e => {
        if (e.key === 'Escape') e.stopPropagation();
        if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
          e.stopPropagation();
          e.preventDefault();
          step(e.key === 'ArrowLeft' ? -1 : 1);
        }
      }}>
      <header class="sp-lb-top">
        <span>{index + 1} / {count}</span>
        <strong>{title}</strong>
        <button type="button" aria-label="关闭大图预览" onClick={onClose}>✕</button>
      </header>
      <div class="sp-lb-stage">
        <img src={url} alt={title} referrerPolicy="no-referrer" />
        <div class="sp-lb-badges">
          {floor !== undefined && <span>#{floor}</span>}
          {item && Number.isFinite(item.seed) && <span>Seed {item.seed}</span>}
        </div>
        {count > 1 && <>
          <button type="button" class="sp-lb-prev" aria-label="上一张" onClick={() => step(-1)}>‹</button>
          <button type="button" class="sp-lb-next" aria-label="下一张" onClick={() => step(1)}>›</button>
        </>}
        {allowVersions && item && floor !== undefined && versionCount > 1 &&
          <div class="sp-lb-versions" role="group" aria-label="切换重绘版本">
            <button type="button" aria-label="上一版" onClick={() => switchIllustrationVersion(floor, item.id, -1)}>‹</button>
            版本 {(item.activeVersionIndex ?? versionCount - 1) + 1} / {versionCount}
            <button type="button" aria-label="下一版" onClick={() => switchIllustrationVersion(floor, item.id, 1)}>›</button>
          </div>}
      </div>
      <footer class="sp-lb-dock">
        <div class="sp-im-between">
          <div class="sp-lb-meta"><strong>{folder}</strong><small class="sp-im-hint">{fileName}</small></div>
          <button class="sp-im-link" type="button" aria-expanded={showPrompt} onClick={() => setShowPrompt(!showPrompt)}>
            {showPrompt ? '收起提示词 ▴' : '查看提示词 ▾'}
          </button>
        </div>
        {showPrompt && <PromptView key={url} url={url} item={item} />}
        <div class="sp-im-grid">
          <button class="sp-im-btn primary" type="button" onClick={() => { void downloadCleanImage(url, fileName); }}>去元下载（无水印）</button>
          <button class="sp-im-btn" type="button" onClick={() => downloadOriginalImage(url, fileName)}>下载原图</button>
        </div>
        <div class="sp-im-grid sp-lb-secondary">
          <button class="sp-im-btn tint" type="button" onClick={() => leave(onInspect)}>NAI 识图</button>
          <button class="sp-im-btn" type="button" onClick={() => leave(() => { void bindImageAsCharacterRef(url, suggestedName); })}>存为参考图</button>
          <button class="sp-im-btn" type="button" title="设为当前 User 头像" onClick={() => leave(() => { void setIllustrationAsCurrentUserAvatar(url); })}>设为头像</button>
        </div>
        <div class="sp-im-between">
          {onJump && <button class="sp-im-link" type="button" onClick={() => leave(onJump)}>定位到所在楼层 ›</button>}
          {onRotate && <button class="sp-im-link" type="button" onClick={() => leave(onRotate)}>加入头像轮换池</button>}
          {onDelete && <button class="sp-im-link danger" type="button" onClick={() => leave(onDelete)}>删除此图</button>}
        </div>
      </footer>
    </dialog>, document.body,
  );
}
