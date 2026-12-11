/**
 * 这个聊天的背景：读出现在用的是哪张、有没有「锁定到这个聊天」。
 * 不另存任何东西：锁用的是酒馆自己的（存在聊天的 chat_metadata.custom_background 里，和背景面板上的锁是同一个），
 * 锁 / 解锁走酒馆的 /lockbg、/unlockbg 命令。
 */
import { signal } from '@preact/signals';
import { ctx, currentCharacter, runSlash, stModule, type Any } from '../st/st';

/** 背景换了、锁了、解锁了：酒馆都会改 #bg1 的行内样式，看着它就知道要重画。 */
export const bgTick = signal(0);
let watching = false;
function watch(): void {
  if (watching) return;
  const el = document.getElementById('bg1');
  if (!el) return;
  watching = true;
  let lastBgImg = el.style.backgroundImage;
  new MutationObserver(() => {
    const nextBgImg = el.style.backgroundImage;
    if (nextBgImg !== lastBgImg) {
      lastBgImg = nextBgImg;
      bgTick.value++;
    }
  }).observe(el, { attributes: true, attributeFilter: ['style'] });
}

export interface ChatBg {
  /** 酒馆写在 #bg1 上的 url(...)，没有背景时是 '' */
  url: string;
  /** 从 url(...) 中解出的原始资源路径（如 backgrounds/xxx.jpg 或 user/images/...） */
  path: string;
  /** 给人看的名字（文件名去掉扩展名） */
  name: string;
  /** 缩略图地址 */
  thumb: string;
  /** 锁定在这个聊天上 */
  locked: boolean;
}

/** 安全提取 CSS url(...) 内的路径，兼容文件名带空格或括号如 room (night).jpg。 */
export function extractCssUrlPath(cssVal: string): string {
  const m = String(cssVal ?? '').match(/url\(\s*(?:"([^"]+)"|'([^']+)'|([^)"']+))\s*\)/i);
  return (m?.[1] || m?.[2] || m?.[3] || '').trim();
}

export function currentChatBg(): ChatBg {
  watch();
  void bgTick.value;
  const c = ctx();
  const lockedUrl: string = c.chatMetadata?.custom_background ?? '';
  const url = lockedUrl || document.getElementById('bg1')?.style.backgroundImage || '';
  const path = extractCssUrlPath(url);
  let file = path.split('/').pop() ?? '';
  try { file = decodeURIComponent(file); } catch { /* keep raw */ }
  const sys = path.match(/^\/?backgrounds\/(.+)$/);
  let sysName = sys ? sys[1] : '';
  if (sysName) { try { sysName = decodeURIComponent(sysName); } catch { /* keep raw */ } }
  const thumb = sys ? (c.getThumbnailUrl?.('bg', sysName) ?? path) : path;
  return { url, path, name: file.replace(/\.[^.]+$/, ''), thumb, locked: !!lockedUrl };
}

/** 酒馆里的背景图（文件名）。只读一次，换背景面板里上传了新的，下次打开角色档案时会重读。 */
export const bgFiles = signal<string[]>([]);
let loading = false;
export async function loadBgFiles(force = false): Promise<void> {
  if (loading && !force) return;
  loading = true;
  try {
    const res = await fetch('/api/backgrounds/all', { method: 'POST', headers: ctx().getRequestHeaders(), body: '{}' });
    if (!res.ok) return;
    const j = await res.json();
    const list: unknown[] = Array.isArray(j?.images) ? j.images : Array.isArray(j) ? j : [];
    bgFiles.value = list
      .map((x) => (typeof x === 'string' ? x : String((x as { filename?: string })?.filename ?? '')))
      .filter((f) => Boolean(f) && f !== '__transparent.png');
  } catch { /* 读不到就只显示现在这张 */ } finally {
    loading = false;
  }
}

/** 锁定的是这个存档自己上传的背景（不在背景库里），下拉框里单独一项。 */
export const CUSTOM_BG = '__stn_custom__';
/** 用这张卡的头像（卡的原图）当背景：直接指向酒馆里的卡图，不复制、不进背景库。 */
export const AVATAR_BG = '__stn_avatar__';

/** 这个存档上传过的背景（酒馆背景面板「本聊天」标签里的，和工具箱「上传图片…」传的）：user/images/… 路径。 */
export function chatUploads(): string[] {
  void bgTick.value;
  const list = ctx().chatMetadata?.chat_backgrounds;
  // 酒馆存的路径有的带开头的 /（/user/images/…），统一去掉
  return Array.isArray(list) ? list.map((p) => String(p).replace(/^\/+/, '')).filter((p) => p.startsWith('user/images/')) : [];
}

/**
 * 现在锁定的是哪个：没锁是 ''；卡图是 AVATAR_BG；这个存档上传的图是它的 user/images/… 路径；
 * 背景库里的是文件名；别的（认不出的地址）是 CUSTOM_BG。
 */
export function lockedFile(): string {
  void bgTick.value;
  const u: string = ctx().chatMetadata?.custom_background ?? '';
  if (!u) return '';
  const inner = extractCssUrlPath(u).replace(/^\/+/, '');
  if (!inner) return '';
  if (inner.startsWith('characters/')) return AVATAR_BG;
  if (inner.startsWith('user/images/')) {
    try { return decodeURIComponent(inner); } catch { return inner; }
  }
  if (inner.startsWith('backgrounds/')) {
    const rest = inner.slice('backgrounds/'.length);
    try { return decodeURIComponent(rest); } catch { return rest; }
  }
  return CUSTOM_BG;
}

/**
 * 这个存档用哪张背景（null = 跟着全局背景）。
 * 和酒馆背景面板里「先锁定、再点图」一样：只改这个聊天，不改全局背景，所以别的存档、别的卡不受影响。
 */
export async function setChatBg(file: string | null): Promise<void> {
  const c = ctx();
  if (!file) { await runSlash('/unlockbg'); bgTick.value++; return; }
  if (file === CUSTOM_BG) return;
  const avatar: string | undefined = currentCharacter()?.avatar;
  if (file === AVATAR_BG && !avatar) return;
  const url = file === AVATAR_BG ? `url("characters/${encodeURIComponent(avatar!)}")`
    : file.startsWith('user/images/') ? `url("${file}")`
      : `url("backgrounds/${encodeURIComponent(file)}")`;
  if (!c.chatMetadata) return;
  c.chatMetadata.custom_background = url;
  c.saveMetadataDebounced?.();
  const bg = document.getElementById('bg1');
  if (bg) bg.style.backgroundImage = url;
  bgTick.value++;
}

/**
 * 给这个存档上传一张背景并马上换上。和酒馆背景面板「本聊天」标签里上传一样：
 * 存到 user/images/卡名/，记进这个聊天的背景列表，不进全局背景库，别的存档不受影响。
 */
export async function uploadChatBg(file: File): Promise<void> {
  const c = ctx();
  if (!c.getCurrentChatId?.() || !c.chatMetadata) return;
  const ext = (file.name.split('.').pop() || file.type.split('/')[1] || 'png').toLowerCase();
  const data = await new Promise<string>((ok, fail) => { const r = new FileReader(); r.onload = () => ok(String(r.result).split(',')[1] ?? ''); r.onerror = () => fail(r.error); r.readAsDataURL(file); });
  const owner = c.groupId ? String(c.groupId) : String(currentCharacter()?.name ?? 'chat');
  const d = new Date();
  const p = (n: number) => String(n).padStart(2, '0');
  const stamp = `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}@${p(d.getHours())}h${p(d.getMinutes())}m${p(d.getSeconds())}s`;
  const res = await fetch('/api/images/upload', { method: 'POST', headers: c.getRequestHeaders(), body: JSON.stringify({ image: data, format: ext, ch_name: owner, filename: `${owner}_${stamp}` }) });
  if (!res.ok) throw new Error(`错误 ${res.status}`);
  const path = String((await res.json())?.path ?? '').replace(/\\/g, '/').replace(/^\/+/, '');
  if (!path) throw new Error('没有返回路径');
  const list: string[] = Array.isArray(c.chatMetadata.chat_backgrounds) ? c.chatMetadata.chat_backgrounds : [];
  c.chatMetadata.chat_backgrounds = [...list, path];
  await setChatBg(path);
}

// ------------------------------------------------ 全局背景与铺放方式 ---

export type BgFittingMode = 'classic' | 'cover' | 'contain' | 'stretch' | 'center';
export const TRANSPARENT_BG = '__transparent.png';

export const globalBgName = signal<string>('');
export const bgFittingMode = signal<BgFittingMode>('classic');

export async function syncGlobalBgState(): Promise<void> {
  watch();
  try {
    const mod: Any = await stModule('/scripts/backgrounds.js');
    const bs = mod?.background_settings;
    if (bs && typeof bs === 'object') {
      globalBgName.value = String(bs.name || '');
      const fit = String(bs.fitting || 'classic') as BgFittingMode;
      bgFittingMode.value = fit;
      return;
    }
  } catch { /* fallback below */ }

  const fitEl = document.getElementById('background_fitting') as HTMLSelectElement | null;
  if (fitEl?.value) bgFittingMode.value = fitEl.value as BgFittingMode;

  const selThumb = document.querySelector<HTMLElement>('.bg_example.selected-background');
  const fromDom = selThumb?.getAttribute('bgfile') ?? '';
  if (fromDom) {
    globalBgName.value = fromDom;
    return;
  }
  if (!ctx().chatMetadata?.custom_background) {
    const raw = extractCssUrlPath(document.getElementById('bg1')?.style.backgroundImage || '').replace(/^\/+/, '');
    if (raw.startsWith('backgrounds/')) {
      try { globalBgName.value = decodeURIComponent(raw.slice('backgrounds/'.length)); } catch { globalBgName.value = raw.slice('backgrounds/'.length); }
    }
  }
}

export async function setGlobalBg(filename: string | null): Promise<void> {
  const target = !filename || filename === TRANSPARENT_BG ? TRANSPARENT_BG : filename;
  const url = `url("backgrounds/${encodeURIComponent(target)}")`;
  try {
    const mod: Any = await stModule('/scripts/backgrounds.js');
    if (mod?.background_settings) {
      mod.background_settings.name = target;
      mod.background_settings.url = url;
    }
  } catch { /* ignore */ }

  if (!ctx().chatMetadata?.custom_background) {
    const bg = document.getElementById('bg1');
    if (bg) bg.style.backgroundImage = url;
  }
  globalBgName.value = target;
  ctx().saveSettingsDebounced?.();
  bgTick.value++;
}

export async function setBgFitting(fitting: BgFittingMode): Promise<void> {
  bgFittingMode.value = fitting;
  const $ = window.jQuery;
  if ($ && $('#background_fitting').length) {
    $('#background_fitting').val(fitting).trigger('input');
  } else {
    const bg = document.getElementById('bg1');
    if (bg) {
      for (const opt of ['cover', 'contain', 'stretch', 'center']) {
        bg.classList.toggle(opt, opt === fitting);
      }
    }
    try {
      const mod: Any = await stModule('/scripts/backgrounds.js');
      if (mod?.background_settings) mod.background_settings.fitting = fitting;
    } catch { /* ignore */ }
    ctx().saveSettingsDebounced?.();
  }
  bgTick.value++;
}

export async function uploadGlobalBg(file: File): Promise<string> {
  const c = ctx();
  const formData = new FormData();
  formData.append('avatar', file);
  const headers = typeof c.getRequestHeaders === 'function'
    ? c.getRequestHeaders({ omitContentType: true })
    : {};
  const res = await fetch('/api/backgrounds/upload', {
    method: 'POST',
    headers,
    body: formData,
    cache: 'no-cache',
  });
  if (!res.ok) throw new Error(`上传失败 (${res.status})`);
  const savedName = (await res.text()).trim();
  if (!savedName) throw new Error('服务端未返回背景文件名');
  await setGlobalBg(savedName);
  await loadBgFiles(true);
  return savedName;
}

export async function deleteGlobalBg(filename: string): Promise<void> {
  const c = ctx();
  const res = await fetch('/api/backgrounds/delete', {
    method: 'POST',
    headers: c.getRequestHeaders(),
    body: JSON.stringify({ bg: filename }),
  });
  if (!res.ok) throw new Error(`删除失败 (${res.status})`);
  if (globalBgName.value === filename) {
    await setGlobalBg(TRANSPARENT_BG);
  }
  if (lockedFile() === filename) {
    await setChatBg(null);
  }
  await loadBgFiles(true);
  bgTick.value++;
}
