import { spawnSync } from 'node:child_process';

// Keep the scanner (and TypeScript's parser) out of the extension bundle.
// Run on every build, including rebuilds in watch mode, before writing output.
export function controlGate() {
  let root;
  return {
    name: 'starport-shared-controls',
    apply: 'build',
    enforce: 'pre',
    configResolved(config) { root = config.root; },
    buildStart() {
      const result = spawnSync(process.execPath, ['scripts/theme-lab/check-controls.cjs'], {
        cwd: root, stdio: 'inherit',
      });
      if (result.error) throw result.error;
      if (result.status !== 0) this.error('星港公共控件检查失败，请查看上方的文件和行号。');
    },
  };
}
