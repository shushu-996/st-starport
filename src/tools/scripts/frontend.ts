/**
 * 猜一个酒馆助手脚本会不会在屏幕上画东西（悬浮窗、面板、悬浮按钮）——列表里标「可能有前端」，
 * 玩家想找屏幕上多出来的东西时，先看这几个。
 *
 * 只是读代码猜：代码里有「固定在屏幕上」的样式，或者直接往酒馆页面里加东西，就算可能有。
 * 脚本只写一句 import 网上的文件时，把那个文件下载下来一起看（结果记在本机，7 天后重新看）。
 * 只弹酒馆自带弹窗、只弹提示的（比如 MVU）不算。
 */
import { signal } from '@preact/signals';
import { getCompatStorage } from '../../core/legacyCompat';

const SIGNS = [
  /position\s*:\s*['"]?fixed/i,
  /\$\(\s*['"`]body['"`]\s*\)|appendTo\(\s*['"`]body|document\.body\.(append|appendChild|insertAdjacent)/,
  /(window\.)?parent\.document|top\.document/,
];
const URL_RE = /https?:\/\/[^'"`\s)]+/g;
const JS_EXTENSION = /\.m?js\b/;
const KEY = 'stn_script_ui_v1';
export const frontendTick = signal(0);
const TTL = 7 * 24 * 3600 * 1000;

const looks = (code: string) => SIGNS.some((re) => re.test(code));

let remote: Record<string, [boolean, number]> | null = null;
function store(): Record<string, [boolean, number]> {
  if (!remote) {
    try { remote = JSON.parse(getCompatStorage(KEY) || '{}') ?? {}; } catch { remote = {}; }
  }
  return remote!;
}
function save() {
  try { localStorage.setItem(KEY, JSON.stringify(store())); } catch { /* 存不了就下次再下载 */ }
}

const queue: string[] = [];
const loading = new Set<string>();
let running = 0;
let bumpTimer = 0;

function scheduleBump() {
  if (bumpTimer) return;
  bumpTimer = window.setTimeout(() => {
    bumpTimer = 0;
    save();
    frontendTick.value++;
  }, 120);
}

function pump() {
  while (running < 2 && queue.length) {
    const url = queue.shift()!;
    running++;
    const signal = typeof AbortSignal !== 'undefined' && 'timeout' in AbortSignal ? AbortSignal.timeout(4000) : undefined;
    fetch(url, { signal })
      .then((r) => (r.ok ? r.text() : Promise.reject(new Error(String(r.status)))))
      .then((code) => {
        store()[url] = [looks(code.slice(0, 65536)), Date.now()];
        scheduleBump();
      })
      .catch(() => {
        // 下载失败或跨域超时也记入本地缓存，避免每次重绘无限死循环重拉导致卡顿
        store()[url] = [false, Date.now()];
        scheduleBump();
      })
      .finally(() => { running--; loading.delete(url); pump(); });
  }
}

interface FrontendHint {
  head: string;
  inline: boolean;
  urls: string[];
}
const hints = new Map<string, FrontendHint>();

function inspect(id: string, head: string): FrontendHint {
  const previous = hints.get(id);
  if (previous?.head === head) return previous;
  const hint = { head, inline: looks(head), urls: [] as string[] };
  if (!hint.inline) {
    // Consume each URL token once. Running a lazy .js search from every "http"
    // in a long token can otherwise repeatedly scan the same long suffix.
    for (const [token] of head.matchAll(URL_RE)) {
      const extension = JS_EXTENSION.exec(token);
      if (!extension) continue;
      const url = token.slice(0, extension.index + extension[0].length);
      if (!hint.urls.includes(url)) hint.urls.push(url);
      if (hint.urls.length === 3) break;
    }
  }
  if (hints.size >= 128) {
    const oldest = hints.keys().next().value;
    if (oldest !== undefined) hints.delete(oldest);
  }
  hints.set(id, hint);
  return hint;
}

/** true = 可能有前端；false = 看不出；null = 还在下载它引用的文件。 */
export function guessFrontend(id: string, content: string): boolean | null {
  const hint = inspect(id, content.slice(0, 65536));
  if (hint.inline) return true;
  let pending = false;
  for (const url of hint.urls) {
    const hit = store()[url];
    if (hit && Date.now() - hit[1] < TTL) { if (hit[0]) return true; continue; }
    pending = true;
    if (!loading.has(url)) { loading.add(url); queue.push(url); }
  }
  if (pending) pump();
  return pending ? null : false;
}
