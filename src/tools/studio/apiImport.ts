import { ctx } from '../../st/st';
import { getApiSourceMeta, inferApiGroup, isHttpApiUrl, type ApiVaultEntry } from './apiVault';

const URL = /https?:\/\/[^\s"'<>，。；）)]+/i;
const MODEL = /\b(?:claude-|gemini-|deepseek-|gpt-|grok-|o[134]-|qwen)[\w.\/-]+\b/i;
const LABELLED_MODEL = /(?:推荐模型|默认模型|模型(?:[ \t]*(?:id|名称))?|model(?:[ \t]*id)?)[ \t]*[:：=][ \t]*([\w.:/-]+)/i;

export function parseApiPaste(raw: string): Partial<ApiVaultEntry> {
  const url = (raw.match(URL)?.[0] ?? '').replace(/[.,;，。；]+$/, '');
  const labelled = raw.match(/(?:api[ _-]*key|access[ _-]*key|secret|password|密码|密钥|\bkey|\btoken|令牌)[ \t]*[:：=][ \t]*(?:Bearer[ \t]+)?([^\s"'<>，。；）)]+)/i)?.[1];
  const prefixed = raw.match(/\b(?:sk-[\w.-]{12,}|AIza[\w-]{20,}|gsk_[\w-]{16,}|xai-[\w-]{16,}|ak-[\w-]{16,}|Bearer[ \t]+[\w.=+/-]{12,})/i)?.[0];
  const model = raw.match(LABELLED_MODEL)?.[1] || raw.match(MODEL)?.[0] || '';
  const bare = raw.replace(new RegExp(URL.source, 'gi'), '').split(/[\s,，;；"']+/).find(
    (token) => token !== model && /^[\w.=+/-]{18,}$/.test(token) && /[a-z]/i.test(token) && /\d/.test(token) && !MODEL.test(token),
  );
  const apiKey = ((labelled && !URL.test(labelled) ? labelled : '') || prefixed || bare || '')
    .replace(/^Bearer[ \t]+/i, '').replace(/[.,;，。；]+$/, '');
  const host = isHttpApiUrl(url) ? new globalThis.URL(url).hostname.toLowerCase() : '';
  const source = ({
    'api.openai.com': 'openai', 'api.anthropic.com': 'claude',
    'generativelanguage.googleapis.com': 'makersuite', 'api.deepseek.com': 'deepseek',
    'api.x.ai': 'xai', 'openrouter.ai': 'openrouter', 'api.siliconflow.cn': 'siliconflow',
  } as Record<string, string>)[host] || 'custom';
  const label = raw.match(/(?:站点|名称|名字|渠道|name)[ \t]*[:：=][ \t]*([^\r\n]{1,28})/i)?.[1]?.trim();
  const cleanLine = raw.split(/\r?\n/).map((line) => line.trim()).find((line) =>
    line.length > 0 && line.length <= 28 && !URL.test(line) && !(apiKey && line.includes(apiKey))
    && !(model && line.includes(model)) && !/^(?:api|地址|接口|base|模型|model|密钥|key)/i.test(line),
  );
  const name = (label && !(apiKey && label.includes(apiKey)) ? label : '') || cleanLine?.replace(/^[【[「]|[】\]」]$/g, '') || host;
  if (!url && !apiKey && !model) return {};
  return {
    ...(name ? { name } : {}), ...(url ? { url, source } : {}), ...(apiKey ? { apiKey } : {}),
    ...(model ? { model } : {}), group: inferApiGroup(source, model, name),
  };
}

export interface ScannedApi extends Pick<ApiVaultEntry, 'name' | 'url' | 'apiKey' | 'model' | 'source' | 'group'> {
  id: string;
  plugin: string;
}

const NORMALIZED_URL = /(?:api(?:base)?url|(?:base|endpoint|proxy|server)url|endpoint|url|接口地址|反代地址|api地址)$/i;
const NORMALIZED_KEY = /(?:apikey|proxy(?:password|accesskey)|access(?:token|key)|secret(?:key)?|密钥|key)$/i;
const NORMALIZED_MODEL = /(?:model(?:name|id)?|模型(?:名称)?)$/i;

export function scanPluginApis(knownOnly = false): ScannedApi[] {
  const found: ScannedApi[] = [];
  const seen = new WeakSet<object>();
  const candidates = new Set<string>();
  const ignored = new Set(['connectionManager', 'starmap_api_connections_v5']);
  function visit(value: unknown, plugin: string): void {
    if (!value || typeof value !== 'object' || seen.has(value)) return;
    seen.add(value);
    let fields: [string, unknown][];
    try { fields = Object.entries(value); } catch { return; }
    const strings = fields.filter((field): field is [string, string] => typeof field[1] === 'string')
      .map(([key, raw]) => [key.replace(/[ _-]/g, '').toLowerCase(), raw.trim()] as const);
    const keys = strings.filter(([key, val]) => NORMALIZED_KEY.test(key)
      && val && !/^\*+|^https?:\/\//i.test(val) && !/secretid$/i.test(key));
    const urls = strings.filter(([key, val]) => NORMALIZED_URL.test(key) && isHttpApiUrl(val)
      && !/(?:\/audio\/|image|\/embeddings(?:\/|$)|\/rerank(?:\/|$))/i.test(new globalThis.URL(val).pathname));
    for (const [field, url] of urls) {
      const prefix = field.replace(NORMALIZED_URL, '');
      const matching = keys.find(([key]) => key.replace(NORMALIZED_KEY, '') === prefix);
      const apiKey = matching?.[1] ?? (keys.length === 1 && urls.length === 1 ? keys[0][1] : '');
      if (!apiKey) continue;
      const model = strings.find(([key]) => NORMALIZED_MODEL.test(key) && key.replace(NORMALIZED_MODEL, '') === prefix)?.[1]
        ?? strings.find(([key]) => NORMALIZED_MODEL.test(key))?.[1] ?? '';
      if (/^(nai|novelai|tts|voice|image|embedding|rerank)/i.test(prefix)
        || /(?:embed(?:ding)?s?|rerank(?:er)?|nai-diffusion)(?:[-_/.]|$)/i.test(model)) continue;
      const fingerprint = JSON.stringify([url.replace(/\/+$/, ''), model, apiKey]);
      if (candidates.has(fingerprint)) continue;
      candidates.add(fingerprint);
      const name = strings.find(([key]) => /^(name|title|名称)$/.test(key))?.[1] || new globalThis.URL(url).hostname;
      found.push({ id: `scan-${found.length}`, name, url, apiKey, model, plugin, source: 'custom', group: inferApiGroup('custom', model, name) });
    }
    for (const [name, child] of fields) {
      if (/^(tts|voice|audio|images?|embedding|rerank|backup|snapshots)/i.test(name)) continue;
      visit(child, plugin);
    }
  }
  const c = ctx();
  for (const [plugin, value] of Object.entries(c.extensionSettings ?? {})) {
    if (knownOnly && plugin !== 'starmap_tools' && !/mvu|magvar/i.test(plugin)) continue;
    if (ignored.has(plugin) || /^(acu(?:_|$)|autocardupdater|shujuku)/i.test(plugin)) continue;
    if (knownOnly && plugin === 'starmap_tools') {
      visit((value as {illust?: unknown} | null)?.illust, '星绘');
      continue;
    }
    visit(value, /mvu|magvar/i.test(plugin) ? 'MVU' : plugin === 'starmap_tools' ? '星港' : plugin);
  }
  visit(c.chatCompletionSettings?.proxies, '酒馆反代');
  return found;
}

export function apiAddressLabel(entry: Pick<ApiVaultEntry, 'url' | 'source' | 'mode'>): string {
  const url = entry.url.replace(/^https?:\/\//, '');
  return [getApiSourceMeta(entry.source, entry.mode).label, url].filter(Boolean).join(' · ');
}
