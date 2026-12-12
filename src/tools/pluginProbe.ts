/**
 * 本地已装插件轻量文件探针（0 外部网络、0 AI Token）：
 * - 直接从酒馆本地静态目录 `/scripts/extensions/third-party/<id>/` 流式截取前几 KB 的 `README.md`、`style.css` 与入口 `.js`；
 * - 遇到体积数 MB 的打包脚本时读取前 64KB 后立即 `reader.cancel()` 截断流，毫秒级完成且不占内存；
 * - 结果在当前会话内存缓存，供「同类与冲突插件体检」与「已安装插件列表一句话自述」共享。
 */
import { signal } from '@preact/signals';
import {
  extractReadmeSummary,
  type ExtManifestLite,
  type InstalledExtEvidence,
} from '../core/pluginOverlap';
import { loaded } from '../st/st';
import { installedExtensions } from './cards/cards';

export interface ProbedPluginRecord {
  id: string;
  manifest: ExtManifestLite | null;
  readmeSummary: string;
  jsSnippet: string;
  cssSnippet: string;
}

const probeCache = new Map<string, ProbedPluginRecord>();
let probingPromise: Promise<void> | null = null;

export const pluginProbeTick = signal<number>(0);
export const pluginProbing = signal<boolean>(false);

function encodeRelPath(relPath: string): string {
  const clean = String(relPath || '')
    .split(/[?#]/, 1)[0]
    .replace(/^[./\\]+/, '');
  if (!clean) return '';
  return clean
    .split('/')
    .filter(Boolean)
    .map((seg) => encodeURIComponent(seg))
    .join('/');
}

async function fetchLocalHeadText(url: string, maxBytes: number): Promise<string> {
  const ctrl = new AbortController();
  const timer = window.setTimeout(() => ctrl.abort(), 3500);
  try {
    const res = await fetch(url, { signal: ctrl.signal, credentials: 'same-origin', priority: 'low' });
    if (!res.ok) return '';

    const reader = res.body?.getReader?.();
    if (!reader) {
      const full = await res.text();
      return full.slice(0, maxBytes);
    }

    const decoder = new TextDecoder('utf-8');
    let total = 0;
    let out = '';
    while (total < maxBytes) {
      const { done, value } = await reader.read();
      if (done || !value) break;
      total += value.byteLength;
      out += decoder.decode(value, { stream: true });
      if (total >= maxBytes) {
        try { await reader.cancel(); } catch { /* ignore */ }
        break;
      }
    }
    out += decoder.decode();
    return out.slice(0, maxBytes);
  } catch {
    return '';
  } finally {
    window.clearTimeout(timer);
  }
}

function readHostManifest(id: string): ExtManifestLite | null {
  try {
    const raw = loaded.extensions?.getExtensionManifest?.(`third-party/${id}`);
    if (raw && typeof raw === 'object') return raw as ExtManifestLite;
  } catch { /* ignore */ }
  return null;
}

async function probeSinglePlugin(id: string): Promise<ProbedPluginRecord> {
  const baseUrl = `/scripts/extensions/third-party/${encodeURIComponent(id)}`;
  let manifest = readHostManifest(id);
  if (!manifest) {
    const mTxt = await fetchLocalHeadText(`${baseUrl}/manifest.json`, 16 * 1024);
    if (mTxt) {
      try { manifest = JSON.parse(mTxt) as ExtManifestLite; } catch { /* ignore */ }
    }
  }

  const jsRel = encodeRelPath(manifest?.js || '');
  const cssRel = encodeRelPath(manifest?.css || '');

  const [readmeRaw, cssSnippet, jsSnippet] = await Promise.all([
    fetchLocalHeadText(`${baseUrl}/README.md`, 14 * 1024),
    cssRel ? fetchLocalHeadText(`${baseUrl}/${cssRel}`, 48 * 1024) : Promise.resolve(''),
    jsRel ? fetchLocalHeadText(`${baseUrl}/${jsRel}`, 64 * 1024) : Promise.resolve(''),
  ]);

  const readmeSummary = extractReadmeSummary(readmeRaw, manifest?.description);
  const rec: ProbedPluginRecord = {
    id,
    manifest,
    readmeSummary,
    jsSnippet,
    cssSnippet,
  };
  probeCache.set(id, rec);
  return rec;
}

export function ensurePluginsProbed(force = false): Promise<void> {
  if (force) {
    probeCache.clear();
    probingPromise = null;
  }
  if (probingPromise) return probingPromise;

  const list = installedExtensions();
  const todo = list.map((e) => e.id).filter((id) => force || !probeCache.has(id));
  if (todo.length === 0) return Promise.resolve();

  pluginProbing.value = true;
  // 每个插件至多同时读 3 个本地文件；不要和版本检查抢占所有连接。
  const concurrency = force ? 5 : 2;
  let cursor = 0;

  probingPromise = (async () => {
    try {
      const workers = Array.from({ length: Math.min(concurrency, todo.length) }, async () => {
        while (cursor < todo.length) {
          const id = todo[cursor++];
          await probeSinglePlugin(id);
        }
      });
      await Promise.all(workers);
    } finally {
      pluginProbing.value = false;
      probingPromise = null;
      pluginProbeTick.value++;
    }
  })();

  return probingPromise;
}

export function getProbedPluginSummary(id: string): string {
  const cached = probeCache.get(id);
  if (cached) return cached.readmeSummary;
  const m = readHostManifest(id);
  return extractReadmeSummary(undefined, m?.description);
}

export function collectInstalledPluginEvidence(): InstalledExtEvidence[] {
  return installedExtensions().map((ext) => {
    const probed = probeCache.get(ext.id);
    const manifest = probed?.manifest ?? readHostManifest(ext.id);
    return {
      id: ext.id,
      name: ext.name,
      enabled: ext.enabled,
      manifest,
      readmeSummary: probed?.readmeSummary ?? extractReadmeSummary(undefined, manifest?.description),
      jsSnippet: probed?.jsSnippet ?? '',
      cssSnippet: probed?.cssSnippet ?? '',
    };
  });
}
