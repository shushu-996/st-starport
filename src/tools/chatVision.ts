import { shellActive } from '../ui/views';
/**
 * 聊天输入栏「防 413 智能压图 + 多模态识图防呆守护 + 表情包快捷发图与缩略图预览」：
 * - 粘贴截图、从快捷回复弹窗选图或使用酒馆原生附件时，自动压缩大图；
 * - 多模态模型未启用 `media_inlining` 时提醒；纯文本模型（如 DeepSeek R1/V3）不盲目强开并温和提醒防 400；
 * - 在 `#file_form` 实时展示小缩略图预览，支持不打字直接点发送键纯发表情包，零侵入 `#send_textarea` 高度。
 */
import { signal } from '@preact/signals';
import {
  ANIMATED_GIF_WARN_BYTES,
  classifyModelVisionSupport,
  compressChatImageFile,
  formatFileBytes,
} from '../core/chatVision';
import { currentModel } from './model';
import { ctx, saveSettings, settings, toast } from '../st/st';

const VISION_STYLE_ID = 'stm-chat-vision-style';

export const chatVisionOn = signal<boolean>(true);

const processedFiles = new WeakSet<File>();
const activePreviewUrls = new Set<string>();
let hiddenPicker: HTMLInputElement | null = null;
let inliningNotified = false;
let textOnlyWarnedModel = '';
let busyCompressing = false;

export function setChatVisionEnabled(on: boolean): void {
  chatVisionOn.value = on;
  if (!on) resetAttachments();
  settings().chatVisionEnabled = on;
  saveSettings();
}

function ensureVisionCss(): void {
  let el = document.getElementById(VISION_STYLE_ID) as HTMLStyleElement | null;
  if (!el) {
    el = document.createElement('style');
    el.id = VISION_STYLE_ID;
    document.head.appendChild(el);
  }
  el.textContent = `
#file_form .stm-attached-thumbs {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  margin-right: 8px;
  vertical-align: middle;
}
#file_form .stm-attached-thumb {
  width: 32px;
  height: 32px;
  border-radius: 6px;
  object-fit: cover;
  border: 1px solid rgba(255, 255, 255, 0.22);
  box-shadow: 0 2px 6px rgba(0, 0, 0, 0.22);
  background: rgba(0, 0, 0, 0.18);
}
`;
}

function clearPreviewThumbs(): void {
  for (const u of activePreviewUrls) {
    try { URL.revokeObjectURL(u); } catch { /* ignore */ }
  }
  activePreviewUrls.clear();
  document.querySelectorAll('#file_form .stm-attached-thumbs').forEach((n) => n.remove());
}

function renderPreviewThumbs(files: File[]): void {
  clearPreviewThumbs();
  const images = files.filter((f) => String(f?.type || '').toLowerCase().startsWith('image/'));
  if (!images.length) return;
  const attached = document.querySelector('#file_form .file_attached');
  if (!attached) return;

  const wrap = document.createElement('span');
  wrap.className = 'stm-attached-thumbs';
  for (const imgFile of images.slice(0, 4)) {
    try {
      const url = URL.createObjectURL(imgFile);
      activePreviewUrls.add(url);
      const img = document.createElement('img');
      img.className = 'stm-attached-thumb';
      img.src = url;
      img.alt = imgFile.name || '预览';
      img.decoding = 'async';
      wrap.appendChild(img);
    } catch { /* ignore */ }
  }
  if (wrap.childElementCount > 0) {
    attached.prepend(wrap);
  }
}

/** 只提示模型能力，不改动用户的 API 或预设。 */
function guardMediaInliningForCurrentModel(): void {
  const c = ctx();
  const oai = c?.chatCompletionSettings as Record<string, unknown> | undefined;
  if (!oai || typeof oai !== 'object') return;

  const cur = currentModel();
  const modelName = String(cur?.model || '').trim();
  const support = classifyModelVisionSupport(modelName);

  if (support === 'text-only') {
    if (textOnlyWarnedModel !== modelName) {
      textOnlyWarnedModel = modelName;
      toast(
        'warning',
        `当前模型「${modelName}」为纯文本模型，可能无法直接识别图片；若发送报 400 错误，建议切换 Claude / Gemini / GPT 等多模态模型。`,
      );
    }
    return;
  }

  if (support === 'supported' && oai.media_inlining === false && !inliningNotified) {
    inliningNotified = true;
    toast('info', '酒馆的内联媒体已关闭，如需模型识图，请在 API 设置中开启。');
  }
}

function isCancelled(epoch: number, input: HTMLInputElement | null, chat: string): boolean {
  return epoch !== attachmentEpoch || !shellActive.peek() || !chatVisionOn.peek() ||
    input !== document.getElementById('file_form_input') || attachmentChat() !== chat;
}

function attachmentChat(): string {
  const c = ctx();
  return JSON.stringify([c.groupId,c.characterId,c.getCurrentChatId?.() ?? c.chatId]);
}

let attachmentEpoch = 0;
function resetAttachments() {
  attachmentEpoch++;
  busyCompressing = false;
  clearPreviewThumbs();
}

function isSameFile(a: File, b: File): boolean {
  return a.name === b.name && a.size === b.size && a.lastModified === b.lastModified;
}

function writeFilesToHostInput(files: File[]): void {
  const fileInput = document.getElementById('file_form_input') as HTMLInputElement | null;
  const fileForm = document.getElementById('file_form');
  if (!fileInput) return;

  if (typeof DataTransfer === 'function') {
    const dt = new DataTransfer();
    for (const f of files) {
      processedFiles.add(f);
      dt.items.add(f);
    }
    fileInput.files = dt.files;
  }

  if (fileForm && files.length > 0) {
    fileForm.classList.remove('displayNone');
    const nameEl = fileForm.querySelector('.file_name') as HTMLElement | null;
    const sizeEl = fileForm.querySelector('.file_size') as HTMLElement | null;
    const totalBytes = files.reduce((sum, f) => sum + Number(f.size || 0), 0);
    if (nameEl) {
      nameEl.textContent = files.length === 1 ? files[0].name : `已附加 ${files.length} 个文件`;
      nameEl.title = files.map((f) => f.name).join('\n');
    }
    if (sizeEl) {
      sizeEl.textContent = formatFileBytes(totalBytes);
      sizeEl.title = String(totalBytes);
    }
  }
  renderPreviewThumbs(files);
}

async function processAndAttachImages(incoming: File[], mode: 'append' | 'replace'): Promise<void> {
  if (!incoming.length || !shellActive.peek() || !chatVisionOn.peek()) return;
  if (busyCompressing) { toast('info', '正在处理上一批图片，请稍候'); return; }
  const epoch = ++attachmentEpoch;
  const chat = attachmentChat();
  const input = document.getElementById('file_form_input') as HTMLInputElement | null;
  if (!input) return;
  const initialFiles = Array.from(input.files ?? []);
  busyCompressing = true;

  try {
    const isMobile = window.innerWidth <= 900 || /Android|iPhone|iPad|Mobile/i.test(navigator.userAgent);
    const out: File[] = [];
    let savedTotal = 0;

    for (const raw of incoming) {
      const mime = String(raw.type || '').toLowerCase();
      if (!mime.startsWith('image/')) {
        processedFiles.add(raw);
        out.push(raw);
        continue;
      }
      if (mime === 'image/gif' && raw.size > ANIMATED_GIF_WARN_BYTES) {
        toast('info', '这张 GIF 动图体积较大（超 4MB），若反代站报 413 可改发静态表情包或截图');
      }
      const res = await compressChatImageFile(raw, { isMobile });
      if (isCancelled(epoch, input, chat)) return;
      processedFiles.add(res.file);
      if (res.compressed && res.origBytes > res.newBytes) {
        savedTotal += res.origBytes - res.newBytes;
      }
      out.push(res.file);
    }

    if (isCancelled(epoch, input, chat) || input.files?.length !== initialFiles.length ||
        initialFiles.some((f, i) => input.files?.[i] !== f)) return;
    guardMediaInliningForCurrentModel();

    const fileInput = document.getElementById('file_form_input') as HTMLInputElement | null;
    const existing = mode === 'append' && fileInput?.files ? Array.from(fileInput.files) : [];
    const merged = [...existing];
    for (const f of out) {
      if (!merged.some((prev) => isSameFile(prev, f))) merged.push(f);
    }

    writeFilesToHostInput(merged);

    if (savedTotal >= 120 * 1024) {
      toast('info', `已自动无感压缩大图（省下 ${formatFileBytes(savedTotal)}，防反代 413 报错）`);
    }
  } finally {
    if (epoch === attachmentEpoch) busyCompressing = false;
  }
}

export function openImagePicker(): void {
  if (!chatVisionOn.value) {
    document.getElementById('file_form_input')!.click();
    return;
  }
  if (busyCompressing) return toast('info', '正在处理上一批图片，请稍候');
  if (!hiddenPicker) {
    const picker = document.createElement('input');
    picker.type = 'file';
    picker.accept = 'image/*';
    picker.multiple = true;
    picker.hidden = true;
    picker.addEventListener('change', () => {
      if (picker.dataset.epoch !== String(attachmentEpoch) || picker.dataset.chat !== attachmentChat()) {
        picker.value = '';
        return;
      }
      const picked = Array.from(picker.files!);
      picker.value = '';
      if (picked.length) void processAndAttachImages(picked, 'append');
    });
    document.body.appendChild(picker);
    hiddenPicker = picker;
  }
  hiddenPicker.dataset.epoch = String(attachmentEpoch);
  hiddenPicker.dataset.chat = attachmentChat();
  hiddenPicker.click();
}

export function installChatVision(): void {
  const s = settings();
  chatVisionOn.value = s.chatVisionEnabled !== false;

  shellActive.subscribe(on => {
    if (on) ensureVisionCss();
    else { resetAttachments(); document.getElementById(VISION_STYLE_ID)?.remove(); }
  });

  // 1. 拦截输入框粘贴截图/表情包，先压图再挂入附件栏（防止酒馆原样上传数 MB 截图炸 413）
  document.addEventListener(
    'paste',
    (ev: ClipboardEvent) => {
      if (!shellActive.peek() || !chatVisionOn.value) return;
      const target = ev.target as HTMLElement | null;
      if (!target || target.id !== 'send_textarea') return;
      const files = ev.clipboardData?.files ? Array.from(ev.clipboardData.files) : [];
      if (!files.length) return;
      const allImages = files.every((f) => String(f.type || '').toLowerCase().startsWith('image/'));
      if (!allImages) return;

      ev.preventDefault();
      ev.stopPropagation();
      ev.stopImmediatePropagation();
      void processAndAttachImages(files, 'append');
    },
    true,
  );

  // 2. 兼容酒馆原生「附加文件」入口：若选入了未压缩的大图同样自动压图并补齐缩略图预览
  document.addEventListener(
    'change',
    (ev: Event) => {
      if (!shellActive.peek() || !chatVisionOn.value) return;
      const target = ev.target as HTMLInputElement | null;
      if (!target || target.id !== 'file_form_input') return;
      if (busyCompressing) resetAttachments();
      const files = target.files ? Array.from(target.files) : [];
      if (!files.length) {
        clearPreviewThumbs();
        return;
      }
      const hasUnprocessedImage = files.some(
        (f) => !processedFiles.has(f) && String(f.type || '').toLowerCase().startsWith('image/'),
      );
      if (!hasUnprocessedImage) {
        renderPreviewThumbs(files);
        return;
      }
      void processAndAttachImages(files, 'replace');
    },
    true,
  );

  // 3. 发送完成或点 × 清空附件栏时，同步回收缩略图预览 URL
  document.addEventListener('reset', (ev: Event) => {
    if ((ev.target as HTMLElement | null)?.id === 'file_form') {
      resetAttachments();
    }
  });

  const es = ctx().eventSource;
  const et = ctx().eventTypes;
  if (es && et) {
    if (et.MESSAGE_SENT) es.on(et.MESSAGE_SENT, resetAttachments);
    if (et.CHAT_CHANGED) es.on(et.CHAT_CHANGED, resetAttachments);
  }
}
