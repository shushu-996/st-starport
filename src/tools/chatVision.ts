/**
 * 聊天输入栏「防 413 智能压图 + 多模态识图防呆守护 + 表情包快捷发图与缩略图预览」：
 * - 粘贴截图、点输入栏旁快捷发图图标、或走酒馆原生「附加文件」选图，均自动将超大图无感瘦身；
 * - 多模态模型被旧预设关掉 `media_inlining` 时自动开启；纯文本模型（如 DeepSeek R1/V3）不盲目强开并温和提醒防 400；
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
const VISION_BTN_ID = 'stm_chat_vision_btn';

export const chatVisionOn = signal<boolean>(true);
export const chatVisionQuickBtnOn = signal<boolean>(true);

const processedFiles = new WeakSet<File>();
const activePreviewUrls = new Set<string>();
let hiddenPicker: HTMLInputElement | null = null;
let inliningNotified = false;
let textOnlyWarnedModel = '';
let busyCompressing = false;

export function setChatVisionEnabled(on: boolean): void {
  chatVisionOn.value = on;
  settings().chatVisionEnabled = on;
  saveSettings();
  syncQuickVisionButton();
}

export function setChatVisionQuickBtnEnabled(on: boolean): void {
  chatVisionQuickBtnOn.value = on;
  settings().chatVisionQuickBtn = on;
  saveSettings();
  syncQuickVisionButton();
}

function ensureVisionCss(): void {
  let el = document.getElementById(VISION_STYLE_ID) as HTMLStyleElement | null;
  if (!el) {
    el = document.createElement('style');
    el.id = VISION_STYLE_ID;
    document.head.appendChild(el);
  }
  el.textContent = `
#${VISION_BTN_ID} {
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  opacity: 0.72;
  transition: opacity 0.16s ease, color 0.16s ease, transform 0.16s ease;
}
#${VISION_BTN_ID}:hover {
  opacity: 1;
}
#${VISION_BTN_ID}.has-attachment {
  color: var(--stnd-accent, #6b9eff) !important;
  opacity: 1;
}
#${VISION_BTN_ID}.is-busy {
  opacity: 0.45;
  pointer-events: none;
}
#${VISION_BTN_ID}[hidden] {
  display: none !important;
}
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
  document.getElementById(VISION_BTN_ID)?.classList.remove('has-attachment');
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
  document.getElementById(VISION_BTN_ID)?.classList.add('has-attachment');
}

/**
 * 智能检查并按模型能力开启酒馆 `media_inlining`（发送内联媒体）：
 * - 支持识图的模型：若被旧预设关闭，自动打开并保存；
 * - 明确纯文本模型（如 DeepSeek R1/V3）：不乱改开关，弹一次防 400 温馨提示。
 */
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

  let changed = false;
  if (oai.media_inlining !== true) {
    oai.media_inlining = true;
    changed = true;
  }
  const checkbox = document.getElementById('openai_media_inlining') as HTMLInputElement | null;
  if (checkbox && !checkbox.checked) {
    checkbox.checked = true;
    changed = true;
    checkbox.dispatchEvent(new Event('input', { bubbles: true }));
    checkbox.dispatchEvent(new Event('change', { bubbles: true }));
  }
  if (changed) {
    c.saveSettingsDebounced?.();
    if (!inliningNotified) {
      inliningNotified = true;
      toast('info', '已自动开启「模型内联识图」，可直接发送图片或表情包给角色');
    }
  }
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
  if (busyCompressing || !incoming.length) return;
  const btn = document.getElementById(VISION_BTN_ID);
  busyCompressing = true;
  btn?.classList.add('is-busy');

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
      processedFiles.add(res.file);
      if (res.compressed && res.origBytes > res.newBytes) {
        savedTotal += res.origBytes - res.newBytes;
      }
      out.push(res.file);
    }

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
    busyCompressing = false;
    btn?.classList.remove('is-busy');
  }
}

export function syncQuickVisionButton(): void {
  const rightForm = document.getElementById('rightSendForm');
  if (!rightForm) return;

  let btn = document.getElementById(VISION_BTN_ID) as HTMLDivElement | null;
  const wantShow = chatVisionOn.value && chatVisionQuickBtnOn.value;
  if (!wantShow) {
    if (btn) btn.hidden = true;
    return;
  }

  if (!btn) {
    btn = document.createElement('div');
    btn.id = VISION_BTN_ID;
    btn.className = 'fa-solid fa-image interactable';
    btn.title = '发送图片 / 表情包（自动防 413 压图与开启模型识图）';
    btn.setAttribute('role', 'button');
    btn.setAttribute('aria-label', '发送图片或表情包');
    btn.tabIndex = 0;
    const openPicker = () => {
      if (!hiddenPicker) {
        hiddenPicker = document.createElement('input');
        hiddenPicker.type = 'file';
        hiddenPicker.accept = 'image/*';
        hiddenPicker.multiple = true;
        hiddenPicker.hidden = true;
        hiddenPicker.addEventListener('change', () => {
          const picked = hiddenPicker?.files ? Array.from(hiddenPicker.files) : [];
          if (hiddenPicker) hiddenPicker.value = '';
          if (picked.length > 0) void processAndAttachImages(picked, 'append');
        });
        document.body.appendChild(hiddenPicker);
      }
      hiddenPicker.click();
    };
    btn.addEventListener('click', openPicker);
    btn.addEventListener('keydown', (ev) => {
      if (ev.key === 'Enter' || ev.key === ' ') {
        ev.preventDefault();
        openPicker();
      }
    });
    const sendBut = document.getElementById('send_but');
    if (sendBut && sendBut.parentElement === rightForm) {
      rightForm.insertBefore(btn, sendBut);
    } else {
      rightForm.appendChild(btn);
    }
  }
  btn.hidden = false;
}

export function installChatVision(): void {
  const s = settings();
  chatVisionOn.value = s.chatVisionEnabled !== false;
  chatVisionQuickBtnOn.value = s.chatVisionQuickBtn !== false;

  ensureVisionCss();
  syncQuickVisionButton();

  // 1. 拦截输入框粘贴截图/表情包，先压图再挂入附件栏（防止酒馆原样上传数 MB 截图炸 413）
  document.addEventListener(
    'paste',
    (ev: ClipboardEvent) => {
      if (!chatVisionOn.value) return;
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
      if (!chatVisionOn.value || busyCompressing) return;
      const target = ev.target as HTMLInputElement | null;
      if (!target || target.id !== 'file_form_input') return;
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
      clearPreviewThumbs();
    }
  });

  const es = ctx().eventSource;
  const et = ctx().eventTypes;
  if (es && et) {
    if (et.APP_READY) es.on(et.APP_READY, syncQuickVisionButton);
    if (et.MESSAGE_SENT) es.on(et.MESSAGE_SENT, clearPreviewThumbs);
    if (et.CHAT_CHANGED) es.on(et.CHAT_CHANGED, clearPreviewThumbs);
  }
}
