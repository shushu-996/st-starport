// TauriTavern 2.5.1: a single local user, plain #themes options and full
// documents in /settings/get. The native theme array is private: never fake
// a switch, rewrite settings, remove options or silently reload the page.
import { ctx } from '../st/st';
import { confirmThemeDelete } from './themeDeleteConfirm';
import { ThemeBatchError, type ThemeCopy, type ThemeResult } from './lukerThemeBatch';

type Dict = Record<string, unknown>;
const host = () => (window as Window & { __TAURITAVERN__?: { abiVersion?: number } }).__TAURITAVERN__;
export const isTrtHost = () => typeof window !== 'undefined' && Boolean(host());
export const builtins = ['Azure', 'Cappuccino', 'Celestial Macaron', 'Dark Lite', 'Dark V 1.0', 'Default (Dark) 1.7.1', 'Default (Light) 1.7.1'];
const invalid = () => new ThemeBatchError('无法核实 TRT 的主题、绑定或存档，请先保存设置并刷新酒馆');
const changed = () => new ThemeBatchError('酒馆或主题已变化，请刷新后重新选择');
function dict(v: unknown): Dict {
  if (!v || typeof v !== 'object' || Array.isArray(v)) throw invalid();
  return v as Dict;
}
function nameOf(v: unknown): string {
  if (typeof v !== 'string' || !v.trim()) throw invalid();
  return v;
}

// Reject names rewritten by TRT's sanitize_filename(name + ".json"), and
// compare all original names using a conservative cross-platform key.
export function fileKey(name: string) {
  const file = (name + '.json').replace(/[/?<>\x00-\x1F\x80-\x9F\\:*|"]/g, '');
  return file.normalize('NFKC').toUpperCase().toLowerCase();
}
export function normalName(name: string) {
  return name === name.trim() && !/[/?<>\x00-\x1F\x80-\x9F\\:*|"\u202a-\u202e\u2066-\u2069]/.test(name)
    && !/^(?:con|prn|aux|nul|com\d|lpt\d)(?:\.|$)/i.test(name)
    && new TextEncoder().encode(name + '.json').length <= 255;
}
function protect(set: Set<string>, v: unknown) {
  if (v !== undefined && v !== '') set.add(fileKey(nameOf(v)));
}
function protectSettings(set: Set<string>, power: Dict, sp: Dict) {
  set.add(fileKey(nameOf(power.theme)));
  set.add(fileKey(nameOf(power.theme_fallback)));
  const bindings = dict(power.theme_bindings);
  for (const group of [bindings.characters, bindings.groups, sp.cardThemes ?? {}]) {
    for (const theme of Object.values(dict(group))) protect(set, theme);
  }
  for (const card of Object.values(dict(sp.profiles))) protect(set, dict(card).theme);
  for (const look of Object.values(dict(sp.lookProfiles))) protect(set, dict(look).stTheme);
}
async function post(path: string, body: object = {}) {
  const response = await fetch(path, {
    method: 'POST', headers: ctx().getRequestHeaders(), credentials: 'same-origin',
    cache: 'no-store', redirect: 'error', signal: AbortSignal.timeout(30000), body: JSON.stringify(body),
  });
  if (response.status !== 200 || response.redirected) throw invalid();
  return dict(await response.json());
}

export function begin() {
  const abi = host();
  const { powerUserSettings, accountStorage, chatMetadata, extensionSettings } = ctx();
  const sp = dict(extensionSettings?.starmap_tools);
  const select = document.querySelector<HTMLSelectElement>('#themes');
  const chat = ctx().getCurrentChatId?.();
  if (abi?.abiVersion !== 2 || !select || !powerUserSettings || !chatMetadata || !accountStorage || typeof ctx().getCurrentChatId !== 'function') throw invalid();
  const options = select.options;
  const active = nameOf(powerUserSettings.theme);
  let revision = '';
  function check() {
    const now = ctx();
    if (host() !== abi || now.accountStorage !== accountStorage || now.powerUserSettings !== powerUserSettings ||
      now.extensionSettings?.starmap_tools !== sp || now.getCurrentChatId?.() !== chat ||
      now.chatMetadata !== chatMetadata || now.powerUserSettings.theme !== active ||
      document.querySelector('#themes') !== select || select?.value !== active) throw changed();
  }
  async function read() {
    check();
    const data = await post('/api/settings/get');
    check();
    const rev = dict(data.tauritavern_settings_revision);
    const signature = nameOf(rev.hash_algorithm) + ':' + nameOf(rev.settings_hash);
    if (revision && revision !== signature) throw changed();
    revision = signature;
    if (data.enable_accounts !== false || typeof data.settings !== 'string' || !Array.isArray(data.themes)) throw invalid();
    const settings = dict(JSON.parse(data.settings));
    const extensions = dict(settings.extension_settings);
    // Older saves omit fields that TRT / StarPort initialise on load. Apply
    // their documented *absent* defaults only; never fix partial or null maps.
    const saved: Dict = { profiles: {}, lookProfiles: {}, themeInfo: {},
      ...(Object.hasOwn(extensions, 'starmap_tools') ? dict(extensions.starmap_tools) : {}) };
    const docs = new Map<string, Dict>();
    const duplicates = new Set<string>();
    for (const raw of data.themes) {
      const doc = dict(raw);
      const n = nameOf(doc.name);
      const key = fileKey(n);
      if (docs.has(key)) duplicates.add(key);
      docs.set(key, doc);
    }
    const rawPower = dict(settings.power_user);
    const power = { theme_fallback: rawPower.theme, theme_bindings: { characters: {}, groups: {} }, ...rawPower };
    const protectedKeys = new Set(builtins.map(fileKey));
    protectSettings(protectedKeys, power, saved);
    function inspect(name: string): string {
      check();
      const key = fileKey(name);
      const doc = docs.get(key);
      const keys = new Set(protectedKeys);
      protectSettings(keys, dict(powerUserSettings), sp);
      protect(keys, dict(chatMetadata).theme);
      const scripts = dict(JSON.parse(localStorage.getItem('stm-theme-script-binds-v1') ?? '{}'));
      for (const [theme, ids] of Object.entries(scripts)) {
        if (!Array.isArray(ids)) throw invalid();
        if (ids.length) protect(keys, theme);
      }
      if (keys.has(key)) return '内置、当前、备用或已有绑定';
      if (!normalName(name) || duplicates.has(key) || !doc || doc.name !== name) return '名称冲突、文件名不安全或已不存在';
      const matches = Array.from(options).filter(o => fileKey(o.value) === key);
      if (matches.length !== 1 || matches[0].value !== name || matches[0].disabled || matches[0].dataset.themeSource) return '主题列表无法唯一匹配';
      const imported = (store: Dict) => {
        const info = dict(store.themeInfo);
        return Object.hasOwn(info, name) ? dict(info[name]).importedAt : undefined;
      };
      const at = imported(sp);
      if (typeof at !== 'number' || !Number.isSafeInteger(at) || at <= 0 || at !== imported(saved) ||
          doc.builtin || doc._summary || (doc.source != null && doc.source !== 'user')) return '没有可核实的星港导入记录，请在酒馆原生界面处理';
      if (typeof doc.custom_css !== 'string' && typeof doc.main_text_color !== 'string') return '未取得完整的主题文档';
      return '';
    }
    return { docs, inspect };
  }
  return { read, check };
}

export async function runTrtThemeBatch(
  names: string[], backup: (copies: ThemeCopy[]) => Promise<string>, protectedNames: string[] = [],
): Promise<ThemeResult | null> {
  const out: ThemeResult = { skipped: new Map(), failed: new Map(), removed: [], copies: [], file: '' };
  const { skipped, failed, copies } = out;
  const session = begin();
  const start = await session.read().catch(() => { throw invalid(); });
  for (const n of protectedNames) skipped.set(n, '正在使用或酒馆内置');
  for (const name of new Set(names)) {
    if (skipped.has(name)) continue;
    const reason = start.inspect(name);
    if (reason) skipped.set(name, reason);
    else copies.push({ name, data: start.docs.get(fileKey(name))! });
  }
  if (!copies.length) return out;
  if (!await confirmThemeDelete(copies.map(c => c.name), 'legacy', skipped.size)) return null;

  const verify = async (items: ThemeCopy[]) => {
    const fresh = await session.read();
    for (const { name, data } of items) {
      if (fresh.inspect(name) || JSON.stringify(fresh.docs.get(fileKey(name))) !== JSON.stringify(data)) throw changed();
    }
    return fresh;
  };
  await verify(copies).catch(() => { throw changed(); });
  session.check();
  try {
    out.file = await backup(copies);
    if (!out.file || !/^[\w.-]+\.json$/.test(out.file)) throw invalid();
    session.check();
    const url = '/user/files/' + out.file;
    if ((await post('/api/files/verify', { urls: [url] }))[url] !== true) throw invalid();
    const r = await fetch(url, { credentials: 'same-origin', redirect: 'error', cache: 'no-store', signal: AbortSignal.timeout(30000) });
    if (!r.ok || r.redirected) throw invalid();
    const saved = dict(await r.json());
    if (saved.stnDeleted !== 'theme' || JSON.stringify(saved.items) !== JSON.stringify(copies)) throw invalid();
  } catch { throw new ThemeBatchError('无法核实酒馆里的完整备份，请检查文件权限和空间'); }

  const written: string[] = [];
  for (const [i, copy] of copies.entries()) {
    const { name } = copy;
    try {
      const fresh = await verify([copy]);
      // No await between the last live check and dispatch.
      if (fresh.inspect(name)) throw changed();
    } catch {
      for (const rest of copies.slice(i)) skipped.set(rest.name, '主题、绑定或存档无法复核，已停止');
      break;
    }
    try {
      if ((await post('/api/themes/delete', { name })).ok !== true) throw invalid();
      written.push(name);
    } catch {
      failed.set(name, '删除结果未知，请刷新核对');
      for (const rest of copies.slice(i + 1)) skipped.set(rest.name, '前一项未获确认，已停止');
      break; // Never retry an ambiguous write.
    }
  }
  if (written.length) {
    const end = await session.read().catch(() => null);
    for (const n of written) {
      if (!end || end.docs.has(fileKey(n))) failed.set(n, '无法确认已删除，请刷新核对');
      else out.removed.push(n);
    }
  }
  return out;
}
