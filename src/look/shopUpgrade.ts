import { ctx } from '../st/st';
import { replaceShopCss } from '../tools/shopReplace';
import { backupKey, shopSnapshot } from './shopSnapshot';
import { getPackage, PAPER_VERSION, type Listing, type Pack } from './themePackages';
import { label, remember } from './shopUpdates';
import { loadThemes } from './themeCatalog';

export function checkVersion(theme: Listing) {
  if (theme.requiresPaperVersion && theme.requiresPaperVersion > PAPER_VERSION)
    throw Error('这版主题需要新版星港，请先更新插件。');
}

interface UpgradeRequest {
  theme: Listing;
  variant: Pack;
  expected: string;
  backup: boolean;
  rollbackHash?: string;
  guard: () => void;
  onDispatch?: () => void;
  notice?: (message:string) => void;
}

// Both shop and migration use the same integrity, backup, concurrency and
// account checks. Only the named theme's CSS is replaced. No delete/import.
export async function updateInstalledTheme(req: UpgradeRequest) {
  const {theme, variant, expected, backup, rollbackHash, guard} = req;
  const name = label(theme,variant);
  const owner = ctx().accountStorage;
  guard();
  if (!rollbackHash) checkVersion(theme);
  const key = rollbackHash || backup ? await backupKey(name,!rollbackHash) : '';
  guard();
  if (!rollbackHash && backup && !key) throw Error('本机无法保留旧版，更新已暂停。');
  let css: string;
  if (rollbackHash) {
    const copy = await shopSnapshot(key);
    if (!copy || copy.target !== rollbackHash) throw Error('这台设备上没有可回退的版本');
    css = copy.css;
  } else {
    css = await getPackage(variant,req.notice);
    req.notice?.('校验通过，正在保存主题…');
  }
  guard();
  req.onDispatch?.();
  const reloadRequired = await replaceShopCss(name,expected,css,guard,!rollbackHash && backup ? {key,target:variant.cssSha256} : undefined);
  // A successful save can immediately deactivate the legacy skin. Only check
  // account ownership here, as the presentation has already changed.
  if (ctx().accountStorage !== owner) throw Error('账号已变化，请重新打开商店核对。');
  if (!rollbackHash) remember(theme,variant);
  req.notice?.('已保存，正在核对安装版本…');
  await loadThemes(true);
  return reloadRequired;
}
