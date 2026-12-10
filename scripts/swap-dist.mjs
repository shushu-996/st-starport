// 开发时酒馆直接读 dist/（扩展文件夹连到这个仓库）。npm run build 先把整套写进 dist-new/，
// 写完再用这个脚本一个个换进 dist/，并同步生成带版本号的入口文件名（entry-<ver>.js / style-<ver>.css）写回 manifest.json：
// 即使反代对 .js/.css 设置了 max-age / stale-while-revalidate 强缓存，不缓存的 manifest.json 也会让新版本首刷即生效。
import { copyFileSync, existsSync, mkdirSync, readFileSync, readdirSync, renameSync, rmSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const OUT = 'dist';
const TMP = 'dist-new';
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

const pkg = JSON.parse(readFileSync('package.json', 'utf8'));
const ver = String(process.env.STARMAP_PUBLIC_VERSION || pkg.version || '0.0.0').trim();
const manifestPath = 'manifest.json';
const manifest = existsSync(manifestPath) ? JSON.parse(readFileSync(manifestPath, 'utf8')) : null;
const testInstall = manifest && (/-test\./.test(String(manifest.version)) || /测试/.test(String(manifest.display_name)));
if (testInstall && !/^\d+\.\d+\.\d+-test\.\d+$/.test(ver)) {
  throw new Error('Test builds need a unique version: npm run build:test -- <version>-test.<number>');
}
if (testInstall && ver === manifest.version && existsSync(join(OUT, `entry-${ver}.js`))) {
  throw new Error(`Test version ${ver} already exists. Use a new number to avoid stale browser assets.`);
}
const versionedJs = `entry-${ver}.js`;
const versionedCss = `style-${ver}.css`;

if (existsSync(join(TMP, 'index.js'))) {
  copyFileSync(join(TMP, 'index.js'), join(TMP, versionedJs));
}
if (existsSync(join(TMP, 'style.css'))) {
  copyFileSync(join(TMP, 'style.css'), join(TMP, versionedCss));
}

const files = readdirSync(TMP);
mkdirSync(OUT, { recursive: true });
for (const f of files) {
  // 酒馆正在读这个文件时 Windows 不让替换，等一下再试
  for (let i = 0; ; i++) {
    try { renameSync(join(TMP, f), join(OUT, f)); break; } catch (e) { if (i >= 20) throw e; await sleep(100); }
  }
}
for (const f of existsSync(OUT) ? readdirSync(OUT) : []) if (!files.includes(f)) rmSync(join(OUT, f), { recursive: true });
rmSync(TMP, { recursive: true });

if (manifest) {
  manifest.version = ver;
  manifest.js = `dist/${versionedJs}`;
  manifest.css = `dist/${versionedCss}`;
  writeFileSync(manifestPath, `${JSON.stringify(manifest, null, 2)}\n`, 'utf8');
}
