import { withGroupIndex, type ArchiveEntry } from '../core/archiveGroups';
import type { ExportFormat } from '../ui/exportFormat';
import {expandLegacyPaper} from '../look/legacyPaper';
/** Export saved Tavern themes only. No application, overrides, profile metadata or theme previews. */
import { sanitizeDownloadStem } from '../core/downloadName';
import { detectJson } from '../core/importKind';
import { buildZipArchive } from '../core/illust';
import type { StTheme } from '../look/look';
import { saveFiles, saveSingleBlob } from '../st/saveFile';
import { ctx, toast } from '../st/st';
import { currentAccount, directory, supportsNamedThemeQueue } from './lukerThemeBatch';

const singleLimit = 8 * 1024 * 1024;
const batchLimit = 64 * 1024 * 1024;
class ExportTooLarge extends Error {}
const readOnly: RequestInit = { credentials: 'same-origin', cache: 'no-store', redirect: 'error' };
async function read(path: string, init?: RequestInit) {
  const res = await fetch(path, { ...readOnly, ...init, signal: AbortSignal.timeout(30000) });
  if (res.status !== 200 || res.redirected) throw Error();
  const limit = path === '/api/settings/get' ? batchLimit : singleLimit;
  if (Number(res.headers.get('content-length')) > limit) throw new ExportTooLarge();
  return res;
}

function stem(name: string) {
  const safe = sanitizeDownloadStem(name.normalize('NFKC').replace(/[\u202a-\u202e\u2066-\u2069]/g, ''), '主题', 100);
  return /^(con|prn|aux|nul|com\d|lpt\d)(\.|$)/i.test(safe) ? '主题-' + safe : safe;
}

// Do not treat settings, account data or other resources as themes, even if
// a malformed theme includes a matching name. Never copy the parent response.
const privateField = /^(?:password|accessToken|refreshToken|authToken|authorization|cookie|apiKey|.*ApiKey|secret|secrets|secretKey|privateKey|credentials|powerUser|extensionSettings|settings|accountStorage|chat|chatHistory|chatMetadata|messages|themeOverrides|themeBindings|preview|previewImage|manualPreview|manualPreviewImage|prototype|constructor)$/i;
function unsafeField(key: string) {
  return privateField.test(key.replace(/[_ -]/g, '')) || key === '__proto__';
}
function encodeTheme(data: StTheme) {
  if (detectJson(data) !== 'theme') throw Error();
  if (typeof data.custom_css === 'string' && data.custom_css.length > singleLimit) throw new ExportTooLarge();
  if (typeof data.custom_css !== 'string' && typeof data.main_text_color !== 'string' && typeof data.blur_tint_color !== 'string') throw Error();
  if (data.custom_css != null && typeof data.custom_css !== 'string') throw Error();
  const json = JSON.stringify(data, (key, value) => {
    if (unsafeField(key)) throw Error();
    return value;
  }, 2);
  if (json.length > singleLimit) throw new ExportTooLarge();
  const bytes = new TextEncoder().encode(json);
  if (bytes.byteLength > singleLimit) throw new ExportTooLarge();
  return bytes;
}

async function portable(raw: unknown, name: string, builtin = false) {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) throw Error();
  const data = { ...raw } as StTheme;
  if (data.name !== name || data._summary || (data.builtin && !builtin)) throw Error();
  if (data.source != null && data.source !== (builtin ? 'builtin' : 'user')) throw Error();
  // Like Luker's independent snapshot, inline only an actual managed stylesheet.
  // Never follow CSS links, @imports or user-supplied paths during export.
  if (data.builtin_stylesheet) {
    const path = data.builtin_stylesheet;
    if (!builtin || typeof path !== 'string' || !/^css\/themes\/[\w.-]+\.css$/.test(path)) throw Error();
    const res = await read('/' + path);
    if (!/^text\/css\b/i.test(res.headers.get('content-type') || '')) throw Error();
    data.custom_css = await res.text();
    if (!data.custom_css.trim()) throw Error();
  }
  for (const field of ['_summary','source','builtin','builtin_stylesheet']) delete data[field];
  if(typeof data.custom_css==='string')data.custom_css=expandLegacyPaper(data.custom_css);
  return encodeTheme(data);
}

async function reader() {
  const store = ctx().accountStorage;
  const sameSession = () => { if (ctx().accountStorage !== store) throw Error(); };
  if (supportsNamedThemeQueue()) {
    const account = await currentAccount();
    const live = await directory(account);
    return {
      async get(t: StTheme) {
        const name = t.name;
        const builtin = live.builtin.has(name);
        if (live.user.has(name) === builtin) throw Error();
        const source = builtin ? 'builtin' : 'user';
        if ((t.source && t.source !== source) || (t.builtin && !builtin)) throw Error();
        const q = new URLSearchParams({name, source, account});
        const doc = await (await read('/api/themes/get?' + q)).json();
        return portable(doc, name, builtin);
      },
      async check() { await currentAccount(account); sameSession(); },
    };
  }
  // TRT 2.5.1 / ordinary ST: full documents already shipped in the themes array.
  const response = await read('/api/settings/get', { method: 'POST', headers: ctx().getRequestHeaders(), body: '{}' });
  const {themes} = await response.json();
  if (!Array.isArray(themes)) throw Error();
  const docs = new Map<string, StTheme | null>();
  for (const doc of themes) {
    if (typeof doc?.name === 'string') docs.set(doc.name, docs.has(doc.name) ? null : doc);
  }
  return {
    async get(t: StTheme) {
      if (t.source === 'builtin' || t.builtin) throw Error();
      return portable(docs.get(t.name), t.name);
    },
    async check() { sameSession(); },
  };
}

let working = false;
export async function exportThemes(themes: readonly StTheme[], format?:ExportFormat, group?:(name:string)=>string) {
  const result = { exported: 0, skipped: [] as string[], cancelled: false };
  if (working || !themes.length) {
    result.cancelled = true;
    toast('info', working ? '正在准备主题文件，请稍候。' : '请先选择主题。');
    return result;
  }
  working = true;
  try {
    const chosen = themes.map(({name, source, builtin, _summary}) => ({name, source, builtin, _summary}));
    if (chosen.length >= 65535) throw new ExportTooLarge();
    const source = await reader();
    const files: ArchiveEntry[] = [];
    const names = new Set<string>();
    let cursor = 0;
    let total = 0;
    let tooLarge = false;
    // Bounded reads for Luker, with a stable position prefix in ZIP to avoid all
    // extraction collisions (case, whitespace, Unicode, punctuation, truncation).
    async function worker() {
      while (!tooLarge && cursor < chosen.length) {
        const i = cursor++;
        const t = chosen[i];
        if (!t.name?.trim() || names.has(t.name)) { result.skipped.push(t.name); continue; }
        names.add(t.name);
        try {
          const data = await source.get(t);
          if (tooLarge || total + data.byteLength > batchLimit) throw new ExportTooLarge();
          const prefix = chosen.length === 1 ? '' : String(i + 1).padStart(3, '0') + '-';
          const path = prefix + stem(t.name) + '.json';
          files[i] = { path, data, groups:group?.(t.name)?[group(t.name)]:[] };
          total += data.byteLength;
        } catch (e) {
          if (e instanceof ExportTooLarge) tooLarge = true;
          else result.skipped.push(t.name);
        }
      }
    }
    await Promise.all(Array.from({length: Math.min(4, chosen.length)}, worker));
    if (tooLarge) throw new ExportTooLarge();
    await source.check();
    const entries = files.filter(Boolean);
    if (!entries.length) {
      toast('warning', '没有读到完整主题，请检查同名项或刷新后重试。');
      return result;
    }
    if (format==='json' && chosen.length>1) {
      await saveFiles(entries.map(e=>new File([e.data as BlobPart],e.path,{type:'application/json'})));
    } else if (chosen.length === 1 && format!=='zip') {
      await saveSingleBlob(new Blob([entries[0].data as BlobPart], {type:'application/json'}), entries[0].path, 'json');
    } else {
      const zip = buildZipArchive(withGroupIndex(entries));
      await saveSingleBlob(new Blob([zip as BlobPart], {type:'application/zip'}), '酒馆主题-' + entries.length + '套.zip', 'zip');
    }
    result.exported = entries.length;
    const skipped = result.skipped.length ? '，跳过 ' + result.skipped.length + ' 套（同名、读取失败或内容异常）' : '';
    toast(skipped ? 'warning' : 'success', '已准备 ' + entries.length + ' 套主题' + skipped + '。' + (format==='zip' || (!format && chosen.length>1) ? '可直接导入 ZIP。' : ''));
  } catch (e) {
    toast('error', e instanceof ExportTooLarge ? '文件过大，未导出。单套上限 8 MB，总计 64 MB，请减少选择后重试。' : '未能导出主题，请确认账号和连接后重试。');
  } finally {
    working = false;
  }
  return result;
}
