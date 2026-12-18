/**
 * 星航台 › 「许愿池」页签（位于「备份」之后）：
 * - 供公开版与私享版玩家直接提交功能许愿、界面改进建议与 Bug 报错；
 * - 支持上传多张截图、拖拽选图或在输入框内直接 `Ctrl+V` 粘贴剪贴板截图（前端自动无损缩放压成轻量 WebP）；
 * - 草稿自动保存在本地（切出去截屏再回来不丢文字），投递后写入作者私有归档库 `wishes/` 目录。
 */
import { createPortal } from 'preact/compat';
import { useEffect, useRef, useState } from 'preact/hooks';
import {
  getWishCategoryMeta,
  MAX_WISH_CONTENT_LEN,
  MAX_WISH_IMAGES,
  MAX_WISH_TITLE_LEN,
  WISH_CATEGORIES,
  type WishCategory,
  type WishImagePayload,
  type WishSubmissionPayload,
} from '../../core/wishPool';
import { IS_PRIVATE_EDITION } from '../../privateSlot';
import { APP_NAME, confirmText, settings, toast } from '../../st/st';
import {
  clearWishHistory,
  collectSafeWishClientEnv,
  compressWishImageFile,
  exportWishAsOfflineZipDownload,
  getEffectiveWishEndpoint,
  readWishDraft,
  readWishHistory,
  setCustomWishEndpoint,
  submitWishToCloud,
  testWishEndpointHealth,
  wishHistoryTick,
  writeWishDraft,
} from '../../tools/wishPool';
import { Tag, Toggle } from '../common';
import { Section } from './parts';

interface AttachedWishImage extends WishImagePayload {
  localId: string;
  previewDataUrl: string;
}

function formatBytesShort(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(0)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

function formatLocalTime(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso;
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

export function WishPoolPage() {
  void wishHistoryTick.value;
  const initialDraft = useRef(readWishDraft()).current;

  const [category, setCategory] = useState<WishCategory>(initialDraft.category);
  const [title, setTitle] = useState(initialDraft.title);
  const [content, setContent] = useState(initialDraft.content);
  const [author, setAuthor] = useState(initialDraft.author);
  const [contact, setContact] = useState(initialDraft.contact);
  const [includeEnv, setIncludeEnv] = useState(initialDraft.includeEnv);
  const [images, setImages] = useState<AttachedWishImage[]>([]);
  const [compressing, setCompressing] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [dragOver, setDragOver] = useState(false);
  const [previewImg, setPreviewImg] = useState<AttachedWishImage | null>(null);
  const [lastReceipt, setLastReceipt] = useState<{ wishId: string; title: string } | null>(null);

  // 仅作者私有版可见的调试中转地址覆盖框（公开版物理摇树剔除，玩家零配置即点即投）
  const [devEndpointInput, setDevEndpointInput] = useState(() => settings().wishEndpointUrl ?? '');
  const [testingEndpoint, setTestingEndpoint] = useState(false);

  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    writeWishDraft({ category, title, content, author, contact, includeEnv });
  }, [category, title, content, author, contact, includeEnv]);

  const catMeta = getWishCategoryMeta(category);
  const history = readWishHistory();
  const hasEffectiveEndpoint = Boolean(getEffectiveWishEndpoint());

  const handleAddFiles = async (fileList: FileList | File[]) => {
    const incoming = Array.from(fileList).filter((f) => f.type.startsWith('image/'));
    if (!incoming.length) {
      toast('warning', '请选择 PNG / JPG / WebP / GIF 格式的图片');
      return;
    }
    const remain = MAX_WISH_IMAGES - images.length;
    if (remain <= 0) {
      toast('info', `单次最多附带 ${MAX_WISH_IMAGES} 张截图`);
      return;
    }
    const slice = incoming.slice(0, remain);
    if (incoming.length > remain) {
      toast('info', `最多附带 ${MAX_WISH_IMAGES} 张图，已为你选取前 ${remain} 张`);
    }

    setCompressing(true);
    try {
      const added: AttachedWishImage[] = [];
      for (const file of slice) {
        const compressed = await compressWishImageFile(file);
        added.push({
          ...compressed,
          localId: `wimg_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
        });
      }
      setImages((prev) => [...prev, ...added]);
    } catch (e) {
      toast('error', (e as Error).message || '图片处理失败');
    } finally {
      setCompressing(false);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  const onPasteCapture = (e: ClipboardEvent) => {
    const items = e.clipboardData?.items;
    if (!items) return;
    const imgFiles: File[] = [];
    for (const item of Array.from(items)) {
      if (item.kind === 'file' && item.type.startsWith('image/')) {
        const f = item.getAsFile();
        if (f) imgFiles.push(f);
      }
    }
    if (imgFiles.length > 0) {
      e.preventDefault();
      void handleAddFiles(imgFiles);
      toast('info', `已从剪贴板粘贴 ${imgFiles.length} 张截图`);
    }
  };

  const buildPayload = (): WishSubmissionPayload => ({
    category,
    title: title.trim(),
    content: content.trim(),
    author: author.trim(),
    contact: contact.trim(),
    images: images.map(({ name, mime, base64, width, height, sizeBytes }) => ({
      name,
      mime,
      base64,
      width,
      height,
      sizeBytes,
    })),
    ...(includeEnv ? { clientEnv: collectSafeWishClientEnv() } : {}),
  });

  const resetFormAfterSend = (sentTitle: string, wishId: string) => {
    setTitle('');
    setContent('');
    setImages([]);
    setLastReceipt({ wishId, title: sentTitle });
  };

  const onSubmitCloud = async () => {
    if (submitting || compressing) return;
    const payload = buildPayload();
    if (!payload.content && payload.images.length === 0) {
      toast('warning', '请先写点内容或附上一张截图再投递哦');
      return;
    }
    setSubmitting(true);
    setLastReceipt(null);
    try {
      const res = await submitWishToCloud(payload);
      toast('success', '已送达星港许愿池，感谢你的反馈！', APP_NAME);
      resetFormAfterSend(payload.title || payload.content.slice(0, 24) || catMeta.label, res.wishId);
    } catch (e) {
      toast('error', (e as Error).message || '投递失败，请稍后重试', `${APP_NAME} · 许愿池`, { timeOut: 8000 });
    } finally {
      setSubmitting(false);
    }
  };

  const onExportZip = () => {
    try {
      const payload = buildPayload();
      const res = exportWishAsOfflineZipDownload(payload);
      toast('success', `已打包下载「${res.zipFileName}」`);
    } catch (e) {
      toast('warning', (e as Error).message);
    }
  };

  return (
    <div class="stn-page stm-wish-page" onPaste={onPasteCapture}>
      {lastReceipt && (
        <div data-stn-frame="card" class="stm-wish-receipt" role="status">
          <div>
            <i class="fa-solid fa-circle-check" /> <b>已成功投递到许愿池！</b>
            <span>「{lastReceipt.title}」· 编号 #{lastReceipt.wishId.slice(-6)}</span>
          </div>
          <button type="button" class="stn-linkbtn" onClick={() => setLastReceipt(null)}>收起</button>
        </div>
      )}

      <div class="stm-wish-compose" data-stn-bookmark="current">
        <div class="stm-wish-cats" role="radiogroup" aria-label="反馈类型">
          {WISH_CATEGORIES.map((c) => {
            const active = category === c.id;
            return (
              <button
                key={c.id}
                type="button"
                role="radio"
                aria-checked={active} title={c.label}
                class={`stm-wish-cat-btn ${active ? 'active' : ''}`}
                onClick={() => setCategory(c.id)}
              >
                <i class={`fa-solid ${c.icon}`} aria-hidden="true" />
                <span>{c.shortTag}</span>
              </button>
            );
          })}
        </div>

        <label class="stn-field">
          <span class="stn-field-head">
            <span class="stn-field-label">标题</span>
            <small class="stn-field-hint">选填，留空取正文首句</small>
          </span>
          <input
            class="text_pole"
            maxLength={MAX_WISH_TITLE_LEN}
            placeholder="例如：希望世界书支持按标签批量开关"
            value={title}
            onInput={(e) => setTitle((e.currentTarget as HTMLInputElement).value)}
          />
        </label>

        <label class="stn-field">
          <span class="stn-field-head">
            <span class="stn-field-label">正文</span>
            <small class="stn-field-hint">{content.length} / {MAX_WISH_CONTENT_LEN}</small>
          </span>
          <textarea
            class="text_pole stm-wish-textarea"
            rows={5}
            maxLength={MAX_WISH_CONTENT_LEN}
            placeholder={catMeta.placeholder}
            value={content}
            onInput={(e) => setContent((e.currentTarget as HTMLTextAreaElement).value)}
          />
        </label>

        <div
          class={`stm-wish-dropzone ${dragOver ? 'is-dragover' : ''}`}
          onDragOver={(e) => {
            e.preventDefault();
            setDragOver(true);
          }}
          onDragLeave={() => setDragOver(false)}
          onDrop={(e) => {
            e.preventDefault();
            setDragOver(false);
            if (e.dataTransfer?.files?.length) {
              void handleAddFiles(e.dataTransfer.files);
            }
          }}
        >
          <div class="stm-wish-drop-head">
            <span>
              <i class="fa-solid fa-images" /> 截图（{images.length} / {MAX_WISH_IMAGES}）
              <small class="stn-muted">支持粘贴或拖入图片，自动压缩</small>
            </span>
            <button data-stn-intent="add"
              type="button"
              class="stn-btn stn-btn-small"
              disabled={compressing || images.length >= MAX_WISH_IMAGES}
              onClick={() => fileInputRef.current?.click()}
            >
              <i class={`fa-solid ${compressing ? 'fa-spinner fa-spin' : 'fa-plus'}`} />{' '}
              {compressing ? '压缩中…' : '添加图片'}
            </button>
            <input
              ref={fileInputRef}
              type="file"
              accept="image/png,image/jpeg,image/webp,image/gif"
              multiple
              style={{ display: 'none' }}
              onChange={(e) => {
                const files = (e.currentTarget as HTMLInputElement).files;
                if (files?.length) void handleAddFiles(files);
              }}
            />
          </div>

          {images.length > 0 && (
            <div class="stm-wish-img-grid">
              {images.map((img, idx) => (
                <div key={img.localId} data-stn-part="artwork" class="stm-wish-img-card">
                  <button
                    type="button"
                    class="stm-wish-img-thumb"
                    title="点击放大查看"
                    onClick={() => setPreviewImg(img)}
                  >
                    <img src={img.previewDataUrl} alt={`附图 ${idx + 1}`} />
                  </button>
                  <div class="stm-wish-img-bar">
                    <small>
                      图 {idx + 1} · {formatBytesShort(img.sizeBytes)}
                    </small>
                    <button data-stn-intent="remove" data-stn-part="icon"
                      type="button"
                      class="stm-wish-img-del"
                      title="移除这张图"
                      aria-label={`移除附图 ${idx + 1}`}
                      onClick={() => setImages((prev) => prev.filter((x) => x.localId !== img.localId))}
                    >
                      <i class="fa-solid fa-xmark" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        <details class="stm-wish-contact">
          <summary>署名与联系方式 <small>{author || contact ? '已填写' : '选填，可匿名'}</small></summary>
          <div class="stm-illust-editor-grid">
          <label class="stn-field">
            <span class="stn-field-head">
              <span class="stn-field-label">你的称呼（选填）</span>
              <small class="stn-field-hint">可留空匿名</small>
            </span>
            <input
              class="text_pole"
              maxLength={40}
              placeholder="匿名旅人"
              value={author}
              onInput={(e) => setAuthor((e.currentTarget as HTMLInputElement).value)}
            />
          </label>
          <label class="stn-field">
            <span class="stn-field-head">
              <span class="stn-field-label">回访联系方式（选填）</span>
              <small class="stn-field-hint">仅作者私有可见</small>
            </span>
            <input
              class="text_pole"
              maxLength={60}
              placeholder="如需后续沟通可填昵称 / 联络号"
              value={contact}
              onInput={(e) => setContact((e.currentTarget as HTMLInputElement).value)}
            />
          </label>
        </div>

        </details>
        <div class="stn-switch-row">
          <div class="stn-switch-text">
            <span>附带基础环境信息</span>
            <small>仅发送版本号、屏幕尺寸和浏览器类型</small>
          </div>
          <Toggle checked={includeEnv} onChange={setIncludeEnv} />
        </div>

        <small class="stm-wish-note"><i class="fa-solid fa-pen-to-square" /> 草稿自动保存在本机，投递后作者可见</small>
        <div class="stm-wish-submit-bar">
          <button
            type="button"
            class="stn-btn stn-btn-primary stm-wish-submit-btn"
            disabled={submitting || compressing || (!content.trim() && images.length === 0)}
            onClick={() => { void onSubmitCloud(); }}
          >
            <i class={`fa-solid ${submitting ? 'fa-spinner fa-spin' : 'fa-paper-plane'}`} />{' '}
            {submitting ? '正在投递至许愿池…' : '投递到许愿池'}
          </button>
          <button data-stn-intent="export"
            type="button"
            class="stn-btn stn-btn-small"
            disabled={submitting || compressing || (!content.trim() && images.length === 0)}
            title="将本次图文打包为本地 .zip 存档（遇到网络受限时可离线留存发给作者）"
            onClick={onExportZip}
          >
            <i class="fa-solid fa-file-zipper" /> 存为 ZIP
          </button>
        </div>
      </div>

      {history.length > 0 && (
        <Section
          title={`我的本机投递记录 (${history.length})`}
          actions={
            <button data-stn-intent="delete"
              type="button"
              class="stn-linkbtn"
              onClick={() => {
                void (async () => {
                  if (await confirmText('清空本机记录', '仅清除当前浏览器记住的投递历史，已送达作者许愿池的内容不受影响。', '清空')) {
                    clearWishHistory();
                  }
                })();
              }}
            >
              清空记录
            </button>
          }
        >
          <div class="stm-wish-history">
            {history.map((h) => {
              const meta = getWishCategoryMeta(h.category);
              return (
                <div key={h.id} class="stm-wish-hist-row">
                  <div class="stm-wish-hist-main">
                    <Tag tone={h.category === 'bug' ? 'warn' : 'accent'}>{meta.shortTag}</Tag>
                    <b>{h.title}</b>
                    {h.imageCount > 0 && (
                      <small class="stm-wish-hist-imgs">
                        <i class="fa-solid fa-image" /> {h.imageCount}
                      </small>
                    )}
                  </div>
                  <small class="stn-muted">
                    {h.mode === 'zip' ? '本地包' : '已投递'} · {formatLocalTime(h.createdAt)}
                  </small>
                </div>
              );
            })}
          </div>
        </Section>
      )}

      {IS_PRIVATE_EDITION && (
        <details class="stm-fold">
          <summary>
            <span class="stm-fold-lead">
              <i class="fa-solid fa-chevron-right stm-fold-chev" /> 开发者投递网关调试（仅私有版可见）
            </span>
            <span class="stm-fold-meta">{hasEffectiveEndpoint ? '已就绪' : '待填 Worker 地址'}</span>
          </summary>
          <div class="stm-fold-body">
            <label class="stn-field">
              <span class="stn-field-head">
                <span class="stn-field-label">Cloudflare Worker 地址覆盖</span>
                <small class="stn-field-hint">公开版默认走内置 DEFAULT_WISH_ENDPOINT</small>
              </span>
              <div class="stn-form-row">
                <input
                  class="text_pole stn-input"
                  placeholder="https://starport-wishes.<你的子域名>.workers.dev"
                  value={devEndpointInput}
                  onInput={(e) => setDevEndpointInput((e.currentTarget as HTMLInputElement).value)}
                />
                <button data-stn-intent="save"
                  type="button"
                  class="stn-btn stn-btn-small stn-btn-primary"
                  onClick={() => {
                    try {
                      const saved = setCustomWishEndpoint(devEndpointInput);
                      setDevEndpointInput(saved);
                      toast('success', saved ? `已保存调试接口：${saved}` : '已恢复使用内置默认地址');
                    } catch (e) {
                      toast('error', (e as Error).message);
                    }
                  }}
                >
                  保存
                </button>
                <button data-stn-intent="check"
                  type="button"
                  class="stn-btn stn-btn-small"
                  disabled={testingEndpoint}
                  onClick={() => {
                    setTestingEndpoint(true);
                    void testWishEndpointHealth(devEndpointInput || undefined)
                      .then((msg) => toast('success', msg))
                      .catch((e) => toast('error', (e as Error).message))
                      .finally(() => setTestingEndpoint(false));
                  }}
                >
                  {testingEndpoint ? '检测中…' : '测试连通'}
                </button>
              </div>
            </label>
          </div>
        </details>
      )}

      {previewImg &&
        createPortal(
          <div data-stn-part="viewer"
            class="stm-lightbox stn-scope"
            role="dialog"
            aria-modal="true"
            aria-label="预览截图"
            onClick={() => setPreviewImg(null)}
          >
            <div class="stm-lightbox-inner" onClick={(e) => e.stopPropagation()}>
              <div class="stm-lightbox-stage">
                <img src={previewImg.previewDataUrl} alt={previewImg.name} />
                <button
                  type="button"
                  class="stm-lightbox-close"
                  aria-label="关闭预览"
                  onClick={() => setPreviewImg(null)}
                >
                  <i class="fa-solid fa-xmark" />
                </button>
              </div>
            </div>
          </div>,
          document.body,
        )}
    </div>
  );
}
