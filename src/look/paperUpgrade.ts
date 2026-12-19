import { signal } from '@preact/signals';
import { ctx } from '../st/st';
import { appliedCardTheme } from './cardLook';
import { currentStTheme, themeTick } from './look';
import { blockedPaper } from './paperActivation';
import { legacyPaperId, legacyPaperName, needsPaperUpgrade } from './legacyPaper';
import { legacyPaperLoaded } from './paperLayout';
import { policyTick } from './storePolicy';
import { getShop } from './themePackages';
import { cssHash, label } from './shopUpdates';
import { loadThemeDocument, stThemes, syncThemeCatalogue } from './themeCatalog';
import { updateInstalledTheme } from './shopUpgrade';

export interface MigrationTarget {
  name: string;
  card: boolean;
  beforeActivation?: boolean;
  owner: unknown;
}

export function currentMigration(): MigrationTarget | null {
  void themeTick.value;
  void policyTick.value;
  if (!legacyPaperLoaded.value) return null;
  const card = appliedCardTheme.value;
  const name = card || currentStTheme();
  if (!legacyPaperName(name)) return null;
  if (!card) {
    const active = ctx().themes?.getActive?.();
    if (active && (active.name !== name || active.source === 'builtin')) return null;
  }
  return { name, card:!!card, owner:ctx().accountStorage ?? ctx().extensionSettings };
}
export function sameTarget(target: MigrationTarget, current = currentMigration()) {
  return !!current && current.name === target.name && current.card === target.card && current.owner === target.owner;
}

// Manual re-entry remains available even after choosing "later".
export const requestedMigration = signal<MigrationTarget | null>(null);
const shown = new WeakMap<object,Set<string>>();
function memory(t: MigrationTarget) {
  if (!t.owner || typeof t.owner !== 'object') return;
  if (!shown.has(t.owner)) shown.set(t.owner,new Set<string>());
  return shown.get(t.owner);
}
export function alreadyShown(t: MigrationTarget) {
  return memory(t)?.has(t.name) ?? false;
}
export function recordShown(t: MigrationTarget) {
  // In memory only. A new document must offer an unfinished upgrade again.
  if (sameTarget(t)) memory(t)?.add(t.name);
}

async function installedCss(name: string) {
  await syncThemeCatalogue();
  const row = stThemes.peek().find(r => r.name === name && r.source !== 'builtin' && !r.builtin);
  const doc = await loadThemeDocument(row);
  if (!doc || doc.name !== name || doc.builtin || typeof doc.custom_css !== 'string')
    throw Error('未能读取已安装的主题。请在主题库确认原版名称，或手动导入新版。');
  return doc.custom_css;
}

export type UpgradeResult = {modified: string} | {updated: true; reloadRequired?:boolean};

// Read nothing from the shop until the user chooses the upgrade. Unknown
// edits require a second decision bound to the exact local and remote hashes.
export async function migratePaper(target: MigrationTarget, confirmed?: string): Promise<UpgradeResult> {
  function guard() {
    const valid=target.beforeActivation
      ? blockedPaper.peek()===target && target.owner===(ctx().accountStorage??ctx().extensionSettings)
      : sameTarget(target);
    if (!valid) throw Error('主题或账号已切换，本次操作已停止。');
  }
  guard();
  const [shop,expected] = await Promise.all([getShop(),installedCss(target.name)]);
  guard();
  const theme = shop.find(t => t.paper && t.paperId === legacyPaperId() &&
    t.variants.some(v => label(t,v) === target.name));
  const variant = theme?.variants.find(v => label(theme,v) === target.name);
  if (!theme || !variant || !variant.version || Number(variant.version.split('.')[0]) < 2) throw Error('商店中没有同名的新版主题。请稍后重试，或在主题库导入新版。');
  if(target.beforeActivation&&!needsPaperUpgrade(expected,variant.version))throw Error('这份主题已变更，请重新选择。');
  const hash = await cssHash(theme.id,expected);
  guard();
  if (hash === variant.cssSha256) throw Error('已安装新版。请重新启用该主题或刷新页面。');
  const pair = hash + ':' + variant.cssSha256;
  if (!variant.previous?.includes(hash) && confirmed !== pair) return {modified:pair};
  const reloadRequired = await updateInstalledTheme({theme,variant,expected,backup:false,guard});
  return {updated:true,reloadRequired};
}
